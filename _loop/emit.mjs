/**
 * 关系 → 义原结构 → 和手工义原对照。
 *
 * 自动提取的关键不是起名字，是长出结构：
 *   教材说「三角形三个内角的和等于180」，机器要能拆出
 *   {关系:等式, 主体:三角形, 属性:角, 运算:和, 值:180}。
 *   这个结构就是义原的骨架，名字（ang_tri_sum 还是 tri_ang_sum）是次要的。
 *
 * 对照用标签集而不是字符串：
 *   手工义原的谓词名 ang_tri_sum 拆成 {ang, tri, sum}，
 *   自动抽的结构也映射成 {ang, tri, sum}，两个集合比 Jaccard。
 *   名字起得不一样不影响判断，只要骨架里的概念对得上。
 */
import fs from 'node:fs';

const ext = JSON.parse(fs.readFileSync(new URL('./extract.json', import.meta.url), 'utf8'));
const sem = JSON.parse(fs.readFileSync(new URL('../core/sememes.json', import.meta.url), 'utf8'));
const E = sem.entries;

/** 概念词 → 标签集。标签是义原名的碎片，不是新造的名字。 */
const TAG = {
  三角形: ['tri'], 直角三角形: ['right', 'tri'], 等腰三角形: ['iso', 'tri'],
  全等三角形: ['congruent', 'tri'], 四边形: ['quad'],
  角: ['ang'], 内角: ['ang'], 锐角: ['acute', 'ang'], 钝角: ['obtuse', 'ang'],
  底角: ['base', 'ang'], 顶角: ['apex', 'ang'], 夹角: ['inc', 'ang'],
  对应角: ['corr', 'ang'], 直角: ['right', 'ang'],
  边: ['side'], 两边: ['side'], 三边: ['side'], 第三边: ['side'],
  直角边: ['leg'], 斜边: ['hypo'], 底边: ['base'], 对应边: ['corr', 'side'],
  和: ['sum'], 平方: ['sq'], 平方和: ['sq', 'sum'],
  等于: ['eq'], 相等: ['eq'], 互余: ['comp2'], 互补: ['comp2'],
  大于: ['gt'], 小于: ['lt'], 全等: ['congruent'], 重合: ['coincide'],
  平行: ['para'], 垂直: ['perp'],
};

const FUNC = new Set(['的', '个', '条', '两', '三', '有', '这个', '它们', '分别',
  '互相', '等于', '大于', '小于', '满足', '叫做', '称为', '如果', '那么', '且', '则',
  '所', '由', '不', '在', '同一', '长', '是', '一个', '两个', '它们']);
const OPS = new Set(['和', '差', '积', '商', '平方', '立方', '倍', '平方和']);

function cnNum(w) {
  // 单位先剥掉：一百八十度 里的「度」不是数量的一部分。
  //   逐字累加而不是正则拆百位十位 —— 「一百八十」中间夹着十位，
  //   正则要写三段捕获，漏一段就得出 100（一百八十 少了个八十）。
  w = String(w).replace(/[度°米厘分秒]$/, '');
  const D = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  let n = 0, cur = 0;
  for (const ch of w) {
    if (D[ch] !== undefined) cur = D[ch];
    else if (ch === '十') { n += (cur || 1) * 10; cur = 0; }
    else if (ch === '百') { n += (cur || 1) * 100; cur = 0; }
    else return null;
  }
  return n + cur;
}

function topic(toks) {
  // 取最后一个「的」：定义句里常有两个（「三条线段…所组成的图形」），
  //   取第一个会把中心词「图形」连同整个条件一起丢到 post 里。
  const of = toks.lastIndexOf('的');
  const pre = (of > 0 ? toks.slice(0, of) : toks).filter(w => !FUNC.has(w));
  const post = of > 0 ? toks.slice(of + 1).filter(w => !FUNC.has(w)) : [];
  const postIsOp = post.length > 0 && post.every(w => OPS.has(w));
  return {
    subj: pre[0] || null,
    attr: pre.length > 1 ? pre[pre.length - 1] : (postIsOp ? null : (post[post.length - 1] || null)),
    op: postIsOp ? post.join('') : '',
    words: pre,
  };
}

const tagsOf = (...ws) => [...new Set(ws.filter(Boolean).flatMap(w => TAG[w] || []))];

// ── 手工义原的标签集：谓词名拆开 + zh 里出现过的概念词
const manual = [];
for (const [k, v] of Object.entries(E)) {
  if (!v || typeof v !== 'object') continue;
  // 有的法则只有 form 没有 concludes（三角形三边关系就是这样：a+b>c 是三条不等式，
  //   写不成一个谓词）。只看 concludes 会把它们整个漏掉，对照集就少了一半。
  if (!v.concludes && !v.form) continue;
  const t = new Set();
  const preds = String(v.concludes || '').match(/[a-z][a-z_0-9]*/g) || [];
  for (const p of preds) for (const frag of p.split('_')) t.add(frag);
  // zh 和 form 都要扫：勾股定理的谓词叫 sq，光拆名字只有 {sq}，
  //   可它的 form 写着「是直角、长度平方是」，那些才是它真正在说的概念。
  const text = `${v.zh || ''} ${v.form || ''}`;
  for (const w of Object.keys(TAG)) if (text.includes(w)) for (const x of TAG[w]) t.add(x);
  manual.push({ k, zh: v.zh, tags: t, concludes: v.concludes, form: v.form });
}

const jac = (A, B) => {
  const inter = [...A].filter(x => B.has(x)).length;
  const uni = new Set([...A, ...B]).size;
  return uni ? inter / uni : 0;
};

const out = [];
for (const e of ext) {
  if (!e.句式) continue;
  const S = e.槽位;
  let c = null;

  if (e.句式 === 'EQ_SUM' || e.句式 === 'EQ_PLAIN') {
    const L = topic(S.左), R = topic(S.右);
    const v = cnNum(S.右.join('')) ?? null;
    c = { 关系: 'eq', 主体: L.subj, 属性: L.attr, 运算: L.op,
          值: v, 右: R.attr || R.subj };
  } else if (e.句式 === 'COMP2') {
    const L = topic(S.对象);
    c = { 关系: 'comp2', 主体: S.载体[0], 属性: L.attr || L.subj };
  } else if (e.句式 === 'INEQ') {
    const L = topic(S.左), R = topic(S.右);
    c = { 关系: S.关系 === '大于' ? 'gt' : 'lt', 主体: L.subj, 属性: L.attr, 运算: L.op, 对比: R.attr || R.subj };
  } else if (e.句式 === 'DEF_CALLED') {
    const C = topic(S.条件);
    c = { 关系: 'def', 名称: S.名称.join(''), 条件词: C.words, 条件属性: C.attr || C.subj };
  } else if (e.句式 === 'EQ_SAME') {
    const L = topic(S.属性);
    c = { 关系: 'eq', 主体: S.主体[0], 属性: L.attr || L.subj };
  } else if (e.句式 === 'CONGRUENT') {
    const C = topic(S.条件);
    c = { 关系: 'congruent', 主体: '三角形', 条件词: C.words };
  } else if (e.句式 === 'COINCIDE') {
    const objs = S.对象们.filter(w => !FUNC.has(w) && !['等腰三角形', '顶角'].includes(w));
    c = { 关系: 'coincide', 主体: S.载体[0], 对象们: [...new Set(objs)] };
  } else if (e.句式 === 'IMPLY') {
    const A = topic(S.前件), B = topic(S.后件);
    c = { 关系: 'imply', 前件主体: A.subj, 前件属性: A.attr, 后件: B.attr || B.subj };
  }
  if (!c) continue;

  const autoTags = tagsOf(c.主体, c.属性, c.运算, c.对比, c.条件属性, c.前件主体, c.前件属性, c.后件, c.右, c.关系, ...(c.条件词 || []));
  for (const o of (c.对象们 || [])) autoTags.push(...(TAG[o] || []));
  const ts = new Set(autoTags);

  // 关系类型是硬门槛：教材说的是「全等判定」，就不能匹配到「三角形面积」——
  //   两者都含 三角形/两边/夹角，标签重叠度很高，但说的根本不是一回事。
  //   标签相似度只用来在同类里排序，不能跨类比。
  const REL_OK = {
    congruent: m => /congruent/.test(String(m.concludes || '')),
    comp2: m => /comp/.test(String(m.concludes || '')),
    gt: m => /[<>]/.test(String(m.form || '')),
    lt: m => /[<>]/.test(String(m.form || '')),
    eq: m => (/sq/.test(String(m.form || '')) ? /sq/.test(String(m.concludes || '')) : (/=/.test(String(m.form || '')) || /eq|sq|sum|len/.test(String(m.concludes || '')))),
    def: m => !m.concludes,
    coincide: m => /coincide|midpoint|perp|bisect/.test(String(m.concludes || '')),
    imply: m => !!m.concludes,
  };
  const ok = REL_OK[c.关系] || (() => true);
  const scored = manual.filter(ok).map(m => ({ ...m, s: jac(ts, m.tags) }))
    .filter(m => m.s > 0)
    .sort((a, b) => b.s - a.s).slice(0, 2);

  out.push({ 原文: e.原文, 句式: e.句式, 结构: c, 标签: [...ts], 对照: scored.map(m => ({ 义原: m.k, 相似度: +m.s.toFixed(2) })) });

  console.log(`[${c.关系}] ${e.原文}`);
  console.log(`     结构 ${JSON.stringify(c)}`);
  console.log(`     标签 {${[...ts].join(',')}}`);
  console.log(`     ${scored.length ? scored.map(m => `${m.k} (${m.s.toFixed(2)})`).join('   |   ') : '（义原库无对应）'}\n`);
}

const matched = out.filter(o => o.对照.length && o.对照[0].相似度 >= 0.5).length;
console.log(`═══ 强匹配（Jaccard ≥ 0.5）：${matched}/${out.length}`);
fs.writeFileSync(new URL('./candidates.json', import.meta.url), JSON.stringify(out, null, 1));
