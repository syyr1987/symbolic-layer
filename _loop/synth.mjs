/**
 * 结构 → 义原条目。闭环的最后一环。
 *
 * 前面抽出来的是「这条教材句在说什么」，这里把它写成义原库认的格式：
 *   premises（要什么前提）、concludes（能推出什么）、form（人读的写法）。
 *
 * 谓词不是硬编码每句话，是从标签拼：
 *   有 tri 就加 tri(?p,?q,?r) 前提；
 *   关系是 comp2 且涉及 ang，结论就是 ang_comp2(?p,?q,?r)；
 *   关系是 eq 且涉及 sq，结论就是 sq(?p,?q,?v)。
 *   拼出来的名字和手工义原不一定逐字相同（ang_tri_sum vs tri_ang_sum），
 *   但结构一样，这正是「自动提取」该有的样子 —— 先有骨架，名字后归一。
 */
import fs from 'node:fs';

const cands = JSON.parse(fs.readFileSync(new URL('./candidates.json', import.meta.url), 'utf8'));
const sem = JSON.parse(fs.readFileSync(new URL('../core/sememes.json', import.meta.url), 'utf8'));
const E = sem.entries;

const has = (t, ...xs) => xs.every(x => t.has(x));
const any = (t, ...xs) => xs.some(x => t.has(x));

function synth(c, tagList) {
  const t = new Set(tagList || []);
  const P = [];
  const K = [];
  let form = '';

  if (c.关系 === 'eq' && has(t, 'ang', 'sum') && c.值 != null) {
    if (t.has('tri')) P.push('tri(?p,?q,?r)');
    K.push('ang_tri_sum(?p,?q,?r)');
    form = '∠P + ∠Q + ∠R = ' + c.值;
  } else if (c.关系 === 'eq' && has(t, 'sq') && has(t, 'leg', 'hypo')) {
    P.push('ang_right(?q,?p,?r)', 'sq(?p,?q,?v1)', 'sq(?p,?r,?v2)');
    K.push('sq(?q,?r,?v3)');
    form = 'PQ² + PR² = QR²';
  } else if (c.关系 === 'comp2' && t.has('ang')) {
    P.push('ang_right(?q,?p,?r)');
    K.push('ang_comp2(?p,?q,?r)');
    form = '∠P + ∠R = 90°';
  } else if (c.关系 === 'gt' && has(t, 'tri', 'side')) {
    P.push('tri(?p,?q,?r)');
    K.push('tri_ineq(?p,?q,?r)');
    form = 'PQ + QR > PR';
  } else if (c.关系 === 'congruent') {
    // 全等判定必须按条件分成 SSS / SAS —— 原来三种判定都只写两条 sq，
    //   生成出来的 premises 一模一样，于是 SAS 那条在库里撞上了 plane_congruent_sss，
    //   被判成「已覆盖」。那不是覆盖，是两条不同的判定被压成了同一条。
    const cond = (c.条件词 || []).join('');
    if (/三边|三条边/.test(cond)) {
      P.push('sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
             'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2)',
             'sq(?p,?r, ?v3)', 'sq(?s,?u, ?v3)');
      K.push('congruent_tri(?p,?q,?r, ?s,?t,?u)');
      form = 'PQ=ST，QR=TU，PR=SU  =>  两三角形全等（SSS）';
    } else if (/夹角/.test(cond)) {
      P.push('sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
             'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2)',
             'ang_eq(?p,?q,?r, ?s,?t,?u)');
      K.push('congruent_tri(?p,?q,?r, ?s,?t,?u)');
      form = 'PQ=ST，QR=TU，∠Q=∠T  =>  两三角形全等（SAS）';
    } else {
      P.push('sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)');
      K.push('congruent_tri(?p,?q,?r, ?s,?t,?u)');
      form = cond + '  =>  两三角形全等';
    }
  } else if (c.关系 === 'eq' && t.has('congruent')) {
    // 写成 sq 而不是 eq_side：库里的全等性质就是这么写的
    //   （plane_congruent_prop_side 的 concludes 是 sq(?p,?q,?v)）。
    //   自造一个 eq_side 谓词，等于让新抽的条目在库里找不到兄弟 ——
    //   明明有这条性质，却因为谓词名不同被判成「真空缺」。
    P.push('congruent_tri(?p,?q,?r, ?s,?t,?u)', 'sq(?s,?t, ?v)');
    K.push('sq(?p,?q, ?v)');
    form = '△PQR ≌ △STU  =>  PQ = ST';
  } else if (c.关系 === 'coincide' && t.has('iso')) {
    P.push('isosceles_tri(?p,?q,?r)');
    K.push('coincide_line(?p,?q,?r)');
    form = '顶角平分线、底边中线、底边高重合';
  } else if (c.关系 === 'imply') {
    P.push('sq(?p,?q,?v1)', 'sq(?p,?r,?v2)', 'sq(?q,?r,?v3)');
    K.push('ang_right(?q,?p,?r)');
    form = 'PQ² + PR² = QR²  =>  ∠QPR = 90°';
  } else if (c.关系 === 'def') {
    return { kind: 'def', zh: c.名称, premises: [], concludes: null,
             form: `${(c.条件词 || []).join('')}  =>  叫做${c.名称}` };
  } else {
    return null;
  }
  return { kind: 'law', premises: P, concludes: K.join(' & '), form };
}

/**
 * 缺口判定 —— 这套闭环真正该问的问题。
 *
 * 抽出来的条目和已有的对上，不等于这条知识已经被机器掌握。
 * 但「掌握」有两把尺子，我一开始只拿了一把：
 *
 *   ① calc 路径 —— calcLaw 给输入算输出。已知两直角边求斜边平方，走这条。
 *   ② 推导路径 —— prove.js 拿 premises 匹配事实、推出 concludes。几何证明走这条。
 *
 * 勾股定理没有 calc，可它靠 ② 在正方体闭包里推了 32 条 sq 事实，值就是 2 和 3。
 * 我拿 ① 的标准去量它，把它判成「有声明算不了」—— 量错了尺子。
 *
 * 两条都走不通，才是真的只有声明：
 *   covered   有 calc，或者进得了闭包（concludes + premises + for_calc 齐）
 *   decl_only 有结论但两条路都进不去 —— 只能当文档读
 *   missing   义原库根本没有这条
 *   def_only  概念条目有，定义条件没写
 */
const GAP_LABEL = {
  covered: '✓ 已覆盖', decl_only: '△ 只有声明',
  missing: '★ 真空缺', def_only: '★ 定义缺失',
};

// 谓词名直接取，不做同义归一。
//   我原来把 eq_side 归到 sq，理由是「PQ=ST 和 PQ²=ST² 在长度非负时等价」。
//   数学上没错，但归一之后「全等三角形对应边相等」去找 eq_side 的兄弟，
//   撞上了 rule_sq_sym（两点距离平方与顺序无关），判成已覆盖。
//   等价的是「值」，不是「法则」：一条讲全等的性质，一条讲距离的对称性。
const predOf = x => {
  const m = /([a-z][a-z_0-9]*)\s*\(/.exec(String(x || ''));
  return m ? m[1] : '';
};

// 概念名 → 它对应的谓词。定义句抽出来只有「什么条件 => 叫做 X」，
//   要判它缺不缺，得看库里有没有一条法则能推出 X 的那个谓词。
const DEF_PRED = {
  三角形: 'tri', 直角三角形: 'right_tri', 等腰三角形: 'isosceles_tri',
  等边三角形: 'equilateral_tri', 全等三角形: 'congruent_tri',
  四边形: 'quad', 平行四边形: 'para_quad', 矩形: 'rect_quad', 菱形: 'rhombus_quad',
};

// 这些谓词是几何题的起点，题面直接给，不需要定义法则去推它。
//   「已知三角形 ABC」—— tri 就是原话，再补一条「三点不共线 => tri」
//   只是把外部输入从 tri 挪到 not_collinear，净收益为零。
const ATOMIC = new Set(['tri', 'quad', 'collinear', 'intersect', 'on_circle',
                        'central_ang', 'inscribed_ang', 'sq', 'ang_right', 'midpoint']);

function gapOf(rec, dup) {
  if (!rec.concludes) {
    const p = DEF_PRED[rec.zh] || '';
    if (!p) return { 状态: 'def_only', 说明: '定义句抽出来了，但不知道对应哪个谓词，判不了库里有没有' };
    const has = Object.entries(E).find(([, v]) =>
      v && typeof v === 'object' && predOf(v.concludes) === p);
    if (has) return { 状态: 'covered', 说明: `${has[0]}（定义法则在库）` };
    if (ATOMIC.has(p)) return { 状态: 'covered', 说明: `${p} 是原子谓词，题面直接给，不需要定义法则` };
    return { 状态: 'def_only', 说明: `没有能推出 ${p} 的法则 —— 这个概念在库里只是名词` };
  }

  // 两条执行路径，任一条通就算掌握。
  const canCalc = v => !!(v && v.calc);
  const canDerive = v => !!(v && v.concludes && Array.isArray(v.premises)
                            && v.premises.length && v.for_calc);
  const how = v => [canCalc(v) && 'calc 可算', canDerive(v) && '推导可推']
    .filter(Boolean).join(' + ');

  const probe = dup ? E[dup[0]] : null;
  if (probe) {
    if (canCalc(probe) || canDerive(probe))
      return { 状态: 'covered', 说明: `${dup[0]}（${how(probe)}）` };
    return { 状态: 'decl_only', 说明: `已有 ${dup[0]}，但没 calc 也进不了闭包 —— 只能当声明读` };
  }
  // 退一步：按主谓词找，能对上说明只是参数写法不同。
  const p = predOf(rec.concludes);
  const loose = Object.entries(E).find(([, v]) =>
    v && typeof v === 'object' && predOf(v.concludes) === p && p);
  if (!loose) return { 状态: 'missing', 说明: '义原库没有这条法则 —— 教材有，库里没有' };
  if (canCalc(loose[1]) || canDerive(loose[1]))
    return { 状态: 'covered', 说明: `${loose[0]}（结论写法不同，但${how(loose[1])}）` };
  return { 状态: 'decl_only', 说明: `已有 ${loose[0]}，只声明不执行` };
}

const out = [];
for (const o of cands) {
  const s = synth(o.结构, o.标签);
  if (!s) continue;
  // 按结论谓词比对，不按 form 字符串 ——
  //   form 是给人看的，同一条法则不同人写出来字面差很多（勾股定理的 form
  //   手工写「∠QPR 是直角，PQ 长度平方是 a…」，这里只写 PQ²+PR²=QR²）。
  //   但 concludes 是机器认的那一份，逐字相同就是同一条。
  // concludes 相同还不够 —— SSS 和 SAS 的结论都是 congruent_tri，
  //   真正区分它们的是 premises。只比结论会把两种判定压成一条。
  const norm = x => String(x || '').replace(/\s/g, '');
  const key = r => norm(r.concludes) + '|' + (r.premises || []).map(norm).sort().join(',');
  const dup = Object.entries(E).find(([, v]) =>
    v && typeof v === 'object' && v.concludes && key(v) === key(s));
  const rec = {
    zh: s.zh || (o.结构.主体 ? `${o.结构.主体}${o.结构.属性 || ''}${o.结构.运算 || ''}` : o.原文.slice(0, 8)),
    premises: s.premises,
    concludes: s.concludes,
    form: s.form,
    src: 'textbook_auto',
    _原文: o.原文,
    _已有: dup ? dup[0] : null,
    _对照: o.对照,
  };
  rec.缺口 = gapOf(rec, dup);
  out.push(rec);
  console.log(`【${s.kind}】${rec.zh}   ${GAP_LABEL[rec.缺口.状态]}`);
  console.log(`   premises  ${JSON.stringify(rec.premises)}`);
  console.log(`   concludes ${rec.concludes}`);
  console.log(`   form      ${rec.form}`);
  console.log(`   ${rec.缺口.说明}\n`);
}

fs.writeFileSync(new URL('./new_sememes.json', import.meta.url), JSON.stringify(out, null, 1));
const tally = {};
for (const x of out) tally[x.缺口.状态] = (tally[x.缺口.状态] || 0) + 1;
console.log(`生成 ${out.length} 条`);
for (const [k, v] of Object.entries(tally)) console.log(`  ${GAP_LABEL[k]}  ${v} 条`);
