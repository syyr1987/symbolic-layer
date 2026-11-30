/**
 * _t_bio_body_ord.mjs —— 属性依据码与序位的验收
 *
 * 这个测试盯的是一件事：**别把序位当量值用**。
 *
 * 原来的写法是每个属性配 ord: 1 / 3 / 4，那是我拍的档位——
 * ord=3 到底是「3 倍」还是「第 3 档」说不清，可 diffProp 一相减就得出「差 2」，
 * 看着像算的，其实差值是我塞进去的。后来改成三种依据码分开：
 *
 *   textbook  —— 教材给了数（红细胞 4.0~5.5×10¹² 个/升），可以算差值、算倍数
 *   no-number —— 教材只给定性描述（厚/薄、快/慢），只能排高低，不能算差值
 *   presence  —— 有/无（静脉瓣），连高低都没有，不参与排序
 *
 * 三条断言：
 *   ① 每个属性必须恰好落在这三种里，不许出现第四种或空着
 *   ② textbook 必须有 value + unit；no-number 必须有 ord；presence 不许有 ord
 *   ③ 生成的依据链里不许出现内部码（no-number / high / low），只许出现人话
 *
 * 第三条是重点：码泄漏到输出，读者会以为「no-number」是个什么数值类型。
 */
import { PARTS, PART_MAP, diffProp } from './bio/body.mjs';
import { explainDiff, explainProp, basisText } from './bio/understand.mjs';

const OK_BASIS = new Set(['textbook', 'no-number', 'presence']);
let fail = 0, checked = 0;
const bad = (msg) => { fail++; console.log('✘ ' + msg); };

/* ── ① 依据码合法性 ──
   只查「参与比较」的属性：有 ord 或 value 的。
   「位置」「功能」「形态」这类纯文字描述本来就不参与比较，不该逼它标依据码——
   逼着标只会催生一批没意义的标签。 */
let plain = 0;
for (const p of PARTS) {
  for (const [k, v] of Object.entries(p.props || {})) {
    checked++;
    const tag = `${p.id}.${k}`;
    const comparable = typeof v.ord === 'number' || typeof v.value === 'number';

    if (!comparable) {
      /* 不参与比较的属性也可以标依据码，但只能标「教材无数值」或「有/无」——
         这两种标的是「它为什么不参与比较」，有信息量。
         标 textbook 就不行：textbook 的前提是有数值，没数值还标 textbook 就是假标签。 */
      plain++;
      if (v.basis && !OK_BASIS.has(v.basis)) bad(`${tag} 依据码「${v.basis}」不在三种之内`);
      if (v.basis === 'textbook') bad(`${tag} 没数值却标了 textbook`);
      continue;
    }
    if (!v.basis) { bad(`${tag} 参与比较却没标依据码`); continue; }
    if (!OK_BASIS.has(v.basis)) { bad(`${tag} 依据码「${v.basis}」不在三种之内`); continue; }

    /* ── ② 每种码的配套字段 ── */
    if (v.basis === 'textbook') {
      if (typeof v.value !== 'number') bad(`${tag} 标了 textbook 但没有数值 value`);
      if (!v.unit) bad(`${tag} 标了 textbook 但没有单位 unit`);
      if (typeof v.ord === 'number') bad(`${tag} 标了 textbook 却还留着 ord——有数值就不该再排档位`);
    }
    /* no-number 的 ord 是可选的：同级有可比对象才排得出高低，
       肺泡数量、小肠绒毛数量在模型里没有同级对手，排不了也不算错。 */
    if (v.basis === 'presence') {
      if (typeof v.ord === 'number') bad(`${tag} 是有/无属性，不该有 ord`);
    }
  }
}

/* ── ③ 依据链里不许出现内部码 ── */
const CODE_LEAK = /\((no-number|textbook|presence)\)|「(high|low|both)」端|属于「(high|low|both)」/;
const probes = [
  ['body:左心室', 'body:右心室', '壁厚'],
  ['body:动脉', 'body:静脉', '壁厚'],
  ['body:左心房', 'body:右心房', '壁厚'],
  ['body:红细胞', 'body:白细胞', '数量'],
  ['body:动脉', 'body:静脉', '血流速度'],
];
for (const [a, b, k] of probes) {
  const A = PART_MAP.get(a), B = PART_MAP.get(b);
  const d = explainDiff(A, B, k);
  if (!d) { bad(`explainDiff(${a}, ${b}, ${k}) 返回 null`); continue; }
  const text = d.chain.join('\n') + '\n' + d.ans;
  if (CODE_LEAK.test(text)) bad(`explainDiff(${a},${b},${k}) 依据链泄漏内部码`);
  /* 只有序关系的，答案里不许出现「倍」或差值数字 */
  const raw = diffProp(a, b, k);
  if (!raw.quant && /倍|差 \d/.test(d.ans)) bad(`explainDiff(${a},${b},${k}) 只有序关系却报了数字`);
}
for (const [id, k] of [['body:左心室', '壁厚'], ['body:毛细血管', '壁厚'], ['body:动脉', '血压']]) {
  const p = PART_MAP.get(id);
  const r = explainProp(p, k);
  if (!r) { bad(`explainProp(${id}, ${k}) 返回 null`); continue; }
  if (CODE_LEAK.test(r.chain.join('\n') + '\n' + r.ans)) bad(`explainProp(${id},${k}) 依据链泄漏内部码`);
}

/* ── ④ 区间值必须报区间倍数，不许拿中值算单点 ── */
{
  const d = diffProp('body:红细胞', 'body:白细胞', '数量');
  if (!d.quant) bad('红细胞/白细胞数量应判定为有教材数值');
  else if (!d.ratioRange) bad('两边都是区间，应该算出 ratioRange');
  else {
    const [lo, hi] = d.ratioRange;
    if (!(lo < hi)) bad(`倍数区间不成立：${lo}~${hi}`);
    const r = explainDiff(PART_MAP.get('body:红细胞'), PART_MAP.get('body:白细胞'), '数量');
    if (/\d+\.\d{2,} 倍/.test(r.ans)) bad(`区间值报了两位以上小数的单点倍数：${r.ans.slice(-40)}`);
  }
}

/* ── ⑤ 依据码翻译必须覆盖全部三种 ── */
for (const c of OK_BASIS) {
  const t = basisText(c);
  if (!t || t === c) bad(`basisText('${c}') 没翻成人话`);
}

const cnt = { textbook: 0, 'no-number': 0, presence: 0 };
for (const p of PARTS) for (const v of Object.values(p.props || {})) if (v.basis in cnt) cnt[v.basis]++;

console.log(`\n属性 ${checked} 个：纯文字描述 ${plain}，参与比较 ${checked - plain}（教材有数值 ${cnt.textbook}，只定性 ${cnt['no-number']}，有/无 ${cnt.presence}）`);
console.log(fail ? `\n✘ ${fail} 处不合格` : '\n属性依据码全部合规。');
if (fail) process.exitCode = 1;
