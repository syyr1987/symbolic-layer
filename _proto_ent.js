/**
 * 个体构造原型 v3：状态是因，量词是果
 *
 * 因果方向（v2 搞反了，这里是修正）：
 *   输入侧  量词是线索 → 反推个体此刻处于什么状态
 *   输出侧  状态已经定了 → 量词必须跟着状态走，填错就是说错了状态
 *
 * 「一辆黄瓜」不是语法错误，是非常规表达 —— 做成玩具车形状的黄瓜可以说，
 * 但需要语境撑着。所以判定分三档：常规 / 非常规（需语境）/ 不可判。
 */
import fs from 'fs';
import { fileURLToPath } from 'url';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const clf = JSON.parse(fs.readFileSync(DIR + 'core/clf_sememes.json', 'utf8')).entries;
const dimExt = JSON.parse(fs.readFileSync(DIR + 'lexicon/dim_ext.json', 'utf8')).entries;
const senses = JSON.parse(fs.readFileSync(DIR + 'lexicon/senses_zh.json', 'utf8')).entries;

let seq = 0;
const newId = () => 'e' + (++seq);

const conceptDim = (w) => {
  const d = dimExt[w]?.dim ?? null;
  if (!d) return null;
  return Array.isArray(d) ? d : [d];
};
const cdText = (w) => { const d = conceptDim(w); return d ? d.join('/') : '—'; };

/* ══════════════════ 输入侧：量词 → 状态 ══════════════════ */

/** 概念 × 量词 → 个体。量词在这里是线索，不是决定项。 */
function make(word, clfWord, opts = {}) {
  const c = clf[clfWord];
  if (!c) throw new Error('没有这个量词的义原: ' + clfWord);
  const cd = conceptDim(word);
  const kd = c.dim;
  return {
    id: opts.id ?? newId(),
    type: word,
    cdim: cd,
    // 个体维度优先取量词给的；量词不标维度（个/只/辆）就继承概念典型维度
    dim: kd ?? (cd ? cd[0] : null),
    state: opts.state ?? c.state,
    from: opts.from ?? null,
    op: opts.op ?? null,
  };
}

/**
 * 专一量词：只量一类东西，未命中说明需要语境。
 * 不是判死 —— 「一辆黄瓜」在玩具车语境下成立。
 */
const STRICT_CLF = new Set([
  '辆', '匹', '艘', '顶', '座', '封', '副', '剂', '味', '轮', '尊', '幢',
  '帖', '服', '弯', '爿', '方', '令', '刀', '贯', '吊', '墩', '阙',
  '羽', '尾', '头', '峰', '瓣', '朵', '枚', '堂', '起',
]);

/**
 * 搭配判定，三档：
 *   true       常规 —— 维度一致，或维度冲突但量词本来就改形态
 *   'unusual'  非常规 —— 语义上要额外语境撑，抖机灵/修辞可以说
 *   null       不判 —— 两侧都没信息
 */
function check(word, clfWord) {
  const c = clf[clfWord];
  if (!c) return { ok: null, why: '无量词义原' };
  const cd = conceptDim(word);
  const kd = c.dim;

  if (cd && kd) {
    if (cd.includes(kd)) return { ok: true, why: '维度一致' };
    if (c.state === 'whole') {
      return { ok: 'unusual', why: `非常规：整体量词要 ${kd}，此词是 ${cd.join('/')}，需语境` };
    }
    return { ok: true, why: `状态变化：${c.state} ${cd.join('/')}→${kd}` };
  }

  const s = senses[word];
  if (s && c.class && c.class.length) {
    const sem = new Set(s.flatMap((x) => x.sem));
    const hit = c.class.filter((k) => sem.has(k));
    if (hit.length) return { ok: true, why: `义原命中 ${hit.join(',')}` };
    if (STRICT_CLF.has(clfWord)) {
      return { ok: 'unusual', why: `非常规：${clfWord}常量 ${c.class.join('/')}，此词不是，需语境` };
    }
    return { ok: null, why: '泛量词未命中（不判）' };
  }
  if (STRICT_CLF.has(clfWord)) {
    return { ok: 'unusual', why: `非常规：${clfWord}常量一类，此词无义原信息，需语境` };
  }
  return { ok: null, why: '无信息' };
}

/* ══════════════════ 输出侧：状态 → 量词 ══════════════════ */

/** 反向索引：(dim, state) → 候选量词 */
const BY_STATE = new Map();
for (const [w, c] of Object.entries(clf)) {
  const k = `${c.dim ?? '-'}|${c.state}`;
  if (!BY_STATE.has(k)) BY_STATE.set(k, []);
  BY_STATE.get(k).push(w);
}

/**
 * 状态定了，量词必须跟着走。
 * 黄瓜整根（linear/whole）不能说「一片」，切了（planar/split）不能说「一根」。
 */
function pickClf(dim, state) {
  return BY_STATE.get(`${dim ?? '-'}|${state}`) ?? [];
}

/** 状态转移：分裂，新身份 */
const split = (e, dim, state, op, n = 2) =>
  Array.from({ length: n }, () => ({
    id: newId(), type: e.type, cdim: e.cdim, dim, state, from: e.id, op,
  }));

/** 状态转移：变形，同一身份 */
const deform = (e, dim, op) => ({ ...e, dim: dim ?? e.dim, state: 'deform', op });

const show = (e) =>
  `${e.id} ${e.type} 概念=${e.cdim ? e.cdim.join('/') : '—'} 个体=${e.dim ?? '—'} ${e.state}` +
  (e.from ? ` from=${e.from}` : '') + (e.op ? ` op=${e.op}` : '');

/* ══════════════════ 演示 ══════════════════ */

console.log('=== 输入侧：量词 → 反推状态 ===');
const cuke = make('黄瓜', '根');
console.log('  一根黄瓜  ', show(cuke), '  → 量词「根」说：完整、线状');
const slice = make('黄瓜', '片');
console.log('  一片黄瓜  ', show(slice), '  → 量词「片」说：已切开、面状');

console.log('\n=== 输出侧：状态 → 必须选什么量词 ===');
console.log('  整根（linear/whole）  可选：' + pickClf('linear|线', 'whole').join(' '));
console.log('  切薄片（planar/split）可选：' + pickClf('planar|面', 'split').join(' '));
console.log('  切块（cubic/split）   可选：' + pickClf('cubic|体', 'split').join(' '));
console.log('  切粒（dot/split）     可选：' + pickClf('dot|点', 'split').join(' '));
console.log('  撞变形（cubic/deform）可选：' + pickClf('cubic|体', 'deform').join(' '));
console.log('  聚成堆（cubic/aggregate）可选：' + pickClf('cubic|体', 'aggregate').join(' '));

console.log('\n=== 状态变化 → 量词跟着变 ===');
const p1 = split(cuke, 'planar|面', 'split', 'cut|切削', 3);
console.log(`  一根黄瓜 ${show(cuke)}`);
for (const s of p1) console.log(`    → ${show(s)}   该说「一${pickClf(s.dim, s.state)[0]}黄瓜」`);
const seg = split(cuke, 'linear|线', 'split', 'cut|切削', 2);
for (const s of seg) console.log(`    → ${show(s)}   该说「一${pickClf(s.dim, s.state)[0]}黄瓜」`);

const car = make('车', '辆');
console.log(`\n  一辆车   ${show(car)}`);
const wreck = deform(car, 'cubic|体', 'AlterForm|变形状');
console.log(`    → ${show(wreck)}   该说「一${pickClf(wreck.dim, wreck.state)[0]}车」`);

console.log('\n=== 搭配判定（三档）===');
const cases = [
  ['黄瓜', '根'], ['黄瓜', '片'], ['黄瓜', '块'], ['黄瓜', '辆'], ['黄瓜', '个'],
  ['线', '根'], ['纸', '片'], ['纸', '张'], ['纸', '根'],
  ['管子', '根'], ['笔', '支'], ['车', '辆'], ['车', '坨'], ['车', '根'],
  ['米', '粒'], ['苹果', '个'], ['桌子', '张'], ['石头', '块'], ['石头', '片'],
  ['水', '滴'], ['布', '匹'], ['马', '匹'], ['马', '辆'], ['车', '匹'],
  ['花', '朵'], ['花', '支'], ['书', '本'], ['船', '艘'], ['山', '座'],
  ['帽子', '顶'], ['信', '封'], ['药', '剂'], ['纸', '刀'],
];
let ok = 0, un = 0, nk = 0;
for (const [w, c] of cases) {
  const r = check(w, c);
  const cd = cdText(w), kd = clf[c]?.dim;
  const tag = r.ok === true ? '✓' : r.ok === 'unusual' ? '△' : '·';
  if (r.ok === true) ok++; else if (r.ok === 'unusual') un++; else nk++;
  console.log(`  ${tag} 一${c}${w}`.padEnd(12) + ` 概念=${cd.padEnd(15)} 量词=${(kd ?? '—').padEnd(11)} ${r.why}`);
}
console.log(`\n  常规 ${ok} / 非常规 ${un} / 不判 ${nk}`);
