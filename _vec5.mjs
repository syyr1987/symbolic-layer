/**
 * G 组 —— 向量能不能当「法则索引」？
 *
 * 前一轮的判据选错了：共现次数反映的是「这个图形里用得多不多」，不是「法则像不像」。
 *   正方体里「线面垂直判定」用了 216 次，那是正方体有很多线垂直于面 —— 图形的性质，不是法则的性质。
 *
 * 索引该测的是：给定目标命题 P，把「真正能推出 P 的法则」排到前面了吗？
 *   ground truth 来自 proofMap（闭包里每条结论是谁推出来的）—— 客观，不是我标的。
 *
 * 关键对照：如果「规则匹配」就能做到，向量没有额外价值。
 *   所以三组一起跑：
 *     G1 向量 top-k
 *     G2 规则：结论谓词相同
 *     G3 规则：结论谓词 + 参数类型相同
 *   G1 明显强于 G3 才算向量真有用。
 */

import fs from 'fs';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const arr = Array.isArray(SEM.entries) ? SEM.entries : Object.values(SEM.entries);
const CL = JSON.parse(fs.readFileSync(new URL('./core/closure.json', import.meta.url), 'utf8'));

const PRED_ARGS = {
  perp_ll: ['L','L'], para_ll: ['L','L'], meet: ['L','L'], share_vertex: ['L','L'],
  perp_lp: ['L','P'], para_lp: ['L','P'], in: ['L','P'], not_in: ['L','P'],
  perp_pp: ['P','P'], para_pp: ['P','P'],
  meet_planes: ['P','P','L'],
  point_in: ['PT','P'], midpoint: ['PT','L'], equal: ['?','?'],
};
const PRED_SEM = {
  perp_ll: '垂直', perp_lp: '垂直', perp_pp: '垂直',
  para_ll: '平行', para_lp: '平行', para_pp: '平行',
  in: '包含', not_in: '包含', point_in: '包含',
  meet: '相交', meet_planes: '相交',
  midpoint: '中点', share_vertex: '共用', equal: '相等',
};

function split(f) {
  const m = /^([a-z_]+)\((.+)\)$/.exec(String(f).trim());
  return m ? { pred: m[1], args: m[2].split(',').map(s => s.trim()) } : null;
}

const laws = arr.filter(e => e.concludes && Array.isArray(e.premises) && e.premises.length);
const lawNames = laws.map(e => e.zh);
console.log(`法则 ${laws.length} 条`);

// ── 法则向量 ──
function encodeLaw(e) {
  const dims = [];
  const add = (n, v = 1) => dims.push([n, v]);
  const c = split(e.concludes);
  const prems = (e.premises || []).map(split).filter(Boolean);
  add(`结论:${c.pred}`);
  const at = PRED_ARGS[c.pred] || [];
  add(`参数1:${at[0] || '-'}`);
  add(`参数2:${at[1] || '-'}`);
  add(`前提数:${Math.min(prems.length, 5)}`);
  const cnt = {};
  for (const p of prems) cnt[p.pred] = (cnt[p.pred] || 0) + 1;
  for (const [k, v] of Object.entries(cnt)) add(`用到:${k}`, v / Math.max(prems.length, 1));
  add(`自指:${cnt[c.pred] ? '是' : '否'}`);
  add(`图形:${e.applies_to || '通用'}`);
  if (PRED_SEM[c.pred]) add(`语义:${PRED_SEM[c.pred]}`, 2);
  const seen = new Set();
  for (const p of prems) {
    const s = PRED_SEM[p.pred];
    if (s && !seen.has(s)) { add(`语义:${s}`, 1); seen.add(s); }
  }
  return dims;
}

// ── 命题向量 ──
function argType(s) {
  const m = String(s).match(/[A-Z]\d?/g) || [];
  if (m.length === 1) return 'PT';
  if (m.length === 2) return 'L';
  if (m.length >= 3) return 'P';
  return '-';
}
function encodeProp(f) {
  const c = split(f);
  if (!c) return null;
  const dims = [];
  dims.push([`结论:${c.pred}`, 1]);
  const at = c.args.map(argType);
  dims.push([`参数1:${at[0] || '-'}`, 1]);
  dims.push([`参数2:${at[1] || '-'}`, 1]);
  if (PRED_SEM[c.pred]) dims.push([`语义:${PRED_SEM[c.pred]}`, 2]);
  return dims;
}

function sim(a, b) {
  let dot = 0, na = 0, nb = 0;
  const bm = new Map(b);
  for (const [k, v] of a) { na += v * v; const w = bm.get(k); if (w) dot += v * w; }
  for (const [, v] of b) nb += v * v;
  return (!na || !nb) ? 0 : dot / Math.sqrt(na * nb);
}

const lawVecs = laws.map(encodeLaw);
const idxOf = Object.fromEntries(lawNames.map((n, i) => [n, i]));

// ── 收集测试集：结论 f，它的 proof law ──
const tests = [];
for (const kind of ['cube', 'cuboid']) {
  const pm = CL[kind]?.proofMap || {};
  for (const [f, pr] of Object.entries(pm)) {
    if (!pr || !pr.law || !(pr.law in idxOf)) continue;
    const pv = encodeProp(f);
    if (!pv) continue;
    tests.push({ f, law: pr.law, pv, kind });
  }
}
console.log(`测试命题 ${tests.length} 条（来自闭包 proofMap）\n`);

const K = [1, 3, 5];
const res = { G1: {}, G2: {}, G3: {} };
for (const k of K) { res.G1[k] = 0; res.G2[k] = 0; res.G3[k] = 0; }
let mrr1 = 0, mrr2 = 0, mrr3 = 0;

for (const t of tests) {
  const truth = idxOf[t.law];

  // G1 向量排名
  const ranked = lawVecs.map((v, i) => ({ i, s: sim(t.pv, v) })).sort((a, b) => b.s - a.s);
  const rank1 = ranked.findIndex(r => r.i === truth) + 1;
  mrr1 += 1 / rank1;
  for (const k of K) if (rank1 <= k) res.G1[k]++;

  // G2 规则：结论谓词相同（同分按顺序）
  const cp = split(t.f).pred;
  const cand2 = lawNames.map((n, i) => ({ i, ok: split(laws[i].concludes).pred === cp }))
                         .filter(x => x.ok).map(x => x.i);
  const rank2 = cand2.indexOf(truth) + 1;
  if (rank2 > 0) { mrr2 += 1 / rank2; for (const k of K) if (rank2 <= k) res.G2[k]++; }

  // G3 规则：结论谓词 + 参数类型都相同
  const at = split(t.f).args.map(argType);
  const cand3 = lawNames.map((n, i) => {
    const c = split(laws[i].concludes);
    const la = (PRED_ARGS[c.pred] || []);
    return { i, ok: c.pred === cp && la[0] === at[0] && la[1] === at[1] };
  }).filter(x => x.ok).map(x => x.i);
  const rank3 = cand3.indexOf(truth) + 1;
  if (rank3 > 0) { mrr3 += 1 / rank3; for (const k of K) if (rank3 <= k) res.G3[k]++; }
}

const N = tests.length;
const pct = v => (v / N * 100).toFixed(1) + '%';
console.log('=== 命中率（能否把真正能推出它的法则排到前面）===');
console.log(`                    top-1     top-3     top-5     MRR`);
for (const [g, name] of [['G1','向量排序     '],['G2','规则:同谓词   '],['G3','规则:谓词+参数']]) {
  const mrr = g === 'G1' ? mrr1 : g === 'G2' ? mrr2 : mrr3;
  console.log(`${name}  ${pct(res[g][1]).padStart(7)}  ${pct(res[g][3]).padStart(7)}  ${pct(res[g][5]).padStart(7)}  ${(mrr/N).toFixed(3)}`);
}
console.log(`\n随机基线 top-1 = ${(100/laws.length).toFixed(1)}%（${laws.length} 条法则里瞎猜）`);

console.log('\n=== 判读 ===');
const g1 = res.G1[1]/N, g3 = res.G3[1]/N;
if (g1 - g3 > 0.1) console.log('  向量明显强于规则 → 有额外信息，能当索引');
else if (g1 >= g3 - 0.02) console.log('  向量 ≈ 规则 → 向量没带来超出规则的信息，用规则更省');
else console.log('  ⚠ 向量比规则还差 → 结构维度在干扰，别用向量');
