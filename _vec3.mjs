/**
 * E 组 —— 只补一条「谓词语义极性」映射，能不能补上结构维度的盲区
 *
 * 上一轮发现：结构字段（concludes / premises / applies_to）能聚出 94.7%，
 *   但分不出「垂直」和「平行」—— 它们的谓词模式长得一模一样。
 *
 * 这里不手工标义原，只按**谓词名**加一层语义。
 *   成本是 13 行映射，不是 3597 条标注 —— 这个差别是这条路能不能落地的关键。
 *   谓词名本来就带语义（perp=垂直，para=平行），只是没被编码进去。
 */

import fs from 'fs';

const J = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(J.entries) ? J.entries : Object.values(J.entries);

const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'],
  equal: ['?','?'],
};

/** 谓词 → 语义极性。全表就这 13 行，不是逐条标义原。 */
const PRED_SEM = {
  perp_ll: '垂直', perp_lp: '垂直', perp_pp: '垂直',
  para_ll: '平行', para_lp: '平行', para_pp: '平行',
  in: '包含', not_in: '包含', point_in: '包含',
  meet: '相交', meet_planes: '相交',
  midpoint: '中点', share_vertex: '共用', equal: '相等',
};

function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  if (!m) return null;
  return { pred: m[1], args: m[2].split(',').map(s => s.trim()) };
}

const THEME_OF = {
  '线面垂直判定': ['垂直','判定'], '面面垂直判定': ['垂直','判定'],
  '线面平行判定': ['平行','判定'], '面面平行判定': ['平行','判定'],
  '线面平行性质': ['平行','性质'],
  '正方形对角线互相垂直': ['垂直','结构事实'], '正方体侧棱垂直底面': ['垂直','结构事实'],
  '正方体对棱平行': ['平行','结构事实'], '正方体相邻面垂直': ['垂直','结构事实'],
  '线面垂直推线线垂直': ['垂直','性质'], '平行传递': ['平行','传递'],
  '一垂则全垂': ['垂直','平行','性质'], '线在面内': ['平面内'],
  '平行线一垂则面垂': ['垂直','平行'],
  '面面平行性质': ['平行','性质'], '面面平行推线面平行': ['平行','性质'],
  '三角形中位线定理': ['平行','平面内'], '面面垂直性质': ['垂直','性质'],
  '垂直于同一平面的两直线平行': ['垂直','平行'],
  '同一条线垂直于两个平面则两平面平行': ['垂直','平行'],
  '球的体积': ['度量'], '球的表面积': ['度量'],
  '二面角': ['度量'], '线面角': ['度量'], '异面直线所成角': ['度量'],
};

const laws = arr.filter(e => THEME_OF[e.zh]);

/** mode: 'struct' | 'struct+sem' | 'full' */
function encode(e, mode) {
  const dims = [];
  const add = (n, v = 1) => dims.push([n, v]);
  const c = e.concludes ? split(e.concludes) : null;
  const prems = (e.premises || []).map(split).filter(Boolean);

  add(`结论:${c ? c.pred : 'none'}`);
  const at = c ? (PRED_ARGS[c.pred] || []) : [];
  add(`参数1:${at[0] || '-'}`);
  add(`参数2:${at[1] || '-'}`);
  const n = prems.length;
  add(`前提数:${n >= 5 ? '5+' : n}`);
  const cnt = {};
  for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(n, 1));
  add(`自指:${c && cnt[c.pred] ? '是' : '否'}`);
  add(`图形:${e.applies_to || '通用'}`);
  if (e.only_concrete) add('仅具体');
  if (e.strict_premises) add('有严格前提');

  // ── 谓词语义极性 ──
  //   结论的语义权重 2（结论是什么关系，这条法则就是关于什么的）
  //   前提的语义权重 1（前提里的关系是手段，不是主题）
  if (mode !== 'struct') {
    if (c && PRED_SEM[c.pred]) add(`语义:${PRED_SEM[c.pred]}`, 2);
    const seen = new Set();
    for (const p of prems) {
      const s = PRED_SEM[p.pred];
      if (s && !seen.has(s)) { add(`语义:${s}`, 1); seen.add(s); }
    }
  }

  if (mode === 'full') for (const t of (THEME_OF[e.zh] || [])) add(`主题:${t}`, 3);
  return dims;
}

function sim(a, b) {
  let dot = 0, na = 0, nb = 0;
  const bm = new Map(b);
  for (const [k, v] of a) { na += v * v; const w = bm.get(k); if (w) dot += v * w; }
  for (const [, v] of b) nb += v * v;
  return (!na || !nb) ? 0 : dot / Math.sqrt(na * nb);
}

const themesOf = e => new Set(THEME_OF[e.zh] || []);
const predsOf = e => {
  const s = new Set();
  if (e.concludes) { const c = split(e.concludes); if (c) s.add(c.pred); }
  for (const p of (e.premises || []).map(split)) if (p) s.add(p.pred);
  return s;
};

function run(mode, label, verbose) {
  const vecs = laws.map(e => encode(e, mode));
  let strict = 0, loose = 0, total = 0;
  const bad = [];
  for (let i = 0; i < laws.length; i++) {
    const ranked = [];
    for (let j = 0; j < laws.length; j++) if (i !== j) ranked.push({ j, s: sim(vecs[i], vecs[j]) });
    ranked.sort((x, y) => y.s - x.s);
    for (const t of ranked.slice(0, 3)) {
      const A = laws[i], B = laws[t.j];
      const th = [...themesOf(A)].filter(x => themesOf(B).has(x));
      const pa = predsOf(A), pb = predsOf(B);
      const chain = (A.concludes && split(A.concludes) && pb.has(split(A.concludes).pred))
                 || (B.concludes && split(B.concludes) && pa.has(split(B.concludes).pred));
      const ok = th.length > 0 || chain;
      total++;
      if (ok) loose++;
      if (ok && t.s >= 0.5) strict++;
      else bad.push(`${A.zh} → ${B.zh}  s=${t.s.toFixed(3)} ${ok ? '(对但太远)' : '(错)'}`);
    }
  }
  console.log(`【${label}】严格 ${strict}/${total} = ${(strict/total*100).toFixed(1)}%`);
  if (verbose) for (const b of bad) console.log('   ' + b);
  return strict / total;
}

console.log(`样本 ${laws.length} 条，top-3\n`);
run('struct',    'B 只有结构字段', true);
run('struct+sem','E 结构 + 谓词语义极性', true);
run('full',      'A 结构 + 语义 + 人工主题', false);

// ── 随机基线：不算相似度，直接随机抓 3 个 ──
let rnd = 0, rtot = 0;
for (let trial = 0; trial < 2000; trial++) {
  for (let i = 0; i < laws.length; i++) {
    const pool = laws.map((_, k) => k).filter(k => k !== i);
    for (let pick = 0; pick < 3; pick++) {
      const j = pool[Math.floor(Math.random() * pool.length)];
      const A = laws[i], B = laws[j];
      const th = [...themesOf(A)].filter(x => themesOf(B).has(x));
      const pa = predsOf(A), pb = predsOf(B);
      const chain = (A.concludes && split(A.concludes) && pb.has(split(A.concludes).pred))
                 || (B.concludes && split(B.concludes) && pa.has(split(B.concludes).pred));
      rtot++; if (th.length || chain) rnd++;
    }
  }
}
console.log(`\n【基线 纯随机】${(rnd/rtot*100).toFixed(1)}%　← 判据本身有多松，看这个`);
