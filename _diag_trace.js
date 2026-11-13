/**
 * 语义层结构诊断。只读，不改任何数据。
 *
 * 目的：不靠人工翻 974 条义原，让数据自己说出薄弱面在哪。
 *   看四件事：层级有多深、分叉有多密、field 覆盖多少、trace 靠哪条规则撑。
 */
import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';

const sl = createSemanticLayer();
const I = createInferencer({ sl });
const S = sl.sememes;
const keys = Object.keys(S).filter(k => S[k]);
const N = keys.length;

const zh = k => (S[k] && S[k].zh) || String(k).split('|')[1] || k;
const pct = (a, b) => b ? (a * 100 / b).toFixed(1) + '%' : '-';

// ---------- 1. up 出度 ----------
const outDeg = { 0: 0, 1: 0, 2: 0, '3+': 0 };
for (const k of keys) {
  const u = (S[k].up || []).filter(x => S[x]);
  const n = u.length;
  if (n === 0) outDeg[0]++;
  else if (n === 1) outDeg[1]++;
  else if (n === 2) outDeg[2]++;
  else outDeg['3+']++;
}

// ---------- 2. 深度（记忆化，防环） ----------
const memo = new Map(), computing = new Set();
function depth(k) {
  if (memo.has(k)) return memo.get(k);
  if (computing.has(k)) return 0;
  computing.add(k);
  let d = 0;
  for (const u of (S[k].up || [])) if (S[u]) d = Math.max(d, depth(u));
  computing.delete(k);
  const r = d + 1;
  memo.set(k, r);
  return r;
}
const depths = keys.map(k => [k, depth(k)]);
const dHist = {};
for (const [, d] of depths) dHist[d] = (dHist[d] || 0) + 1;
depths.sort((a, b) => b[1] - a[1]);

// ---------- 3. 子节点（入度） ----------
const kids = new Map();
for (const k of keys) for (const u of (S[k].up || [])) {
  if (!S[u]) continue;
  kids.set(u, (kids.get(u) || 0) + 1);
}
const leaves = keys.filter(k => !kids.has(k));

// ---------- 4. field / 别名 / stages ----------
const withField = keys.filter(k => (S[k].field || []).length);
const withAlias = keys.filter(k => (S[k].alias) || (S[k].dialect && Object.keys(S[k].dialect || {}).length));
const withStages = keys.filter(k => (S[k].stages || []).length);

// ---------- 5. 抽样跑 trace（300 个，含最深的一批） ----------
const sample = new Set();
for (let i = 0; i < 300; i++) sample.add(keys[(i * 7919) % N]);
for (const [k] of depths.slice(0, 60)) sample.add(k);

const ruleCount = { R0: 0, R1: 0, R2: 0, R3: 0, R4: 0 };
let stepTotal = 0, pairTotal = 0, pairFail = 0;
const r2Pairs = [];   // 靠领域归属当上下位用的，这才是要盯的
const deepPairs = []; // 步数特别多的

for (const a of sample) {
  const ancs = (sl.sememeAncestors(a) || []).filter(x => x !== a && S[x]);
  for (const b of ancs) {
    const tr = [];
    const ok = I.reasoner.isA(a, b, tr);
    pairTotal++;
    if (!ok) { pairFail++; continue; }
    for (const s of tr) ruleCount[s.rule] = (ruleCount[s.rule] || 0) + 1;
    stepTotal += tr.length;
    if (tr.some(s => s.rule === 'R2')) r2Pairs.push([a, b, tr]);
    if (tr.length >= 8) deepPairs.push([a, b, tr.length]);
  }
  // field 单独看：它进不进 R2
  for (const f of (S[a].field || [])) {
    if (!S[f]) continue;
    const tr = [];
    if (I.reasoner.isA(a, f, tr) && tr.some(s => s.rule === 'R2')) {
      ruleCount.R2++;
      r2Pairs.push([a, f, tr]);
    }
  }
}

// ---------- 输出 ----------
console.log(`=== 语义层结构诊断 ===`);
console.log(`义原总数 ${N}`);
console.log();
console.log(`--- up 出度 ---`);
for (const [k, v] of Object.entries(outDeg)) console.log(`  up=${k}  ${v}  (${pct(v, N)})`);
console.log();
console.log(`--- 深度分布（到最远祖先几步）---`);
const dks = Object.keys(dHist).map(Number).sort((a, b) => a - b);
for (const d of dks) console.log(`  ${d} 步  ${dHist[d]}  (${pct(dHist[d], N)})`);
const maxD = Math.max(...dks);
const avgD = (depths.reduce((s, [, d]) => s + d, 0) / N).toFixed(2);
console.log(`  平均 ${avgD}，最深 ${maxD}`);
console.log();
console.log(`--- 分叉 ---`);
console.log(`  叶子（无子节点）${leaves.length}  (${pct(leaves.length, N)})`);
const topKids = [...kids.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
console.log(`  子节点最多：` + topKids.map(([k, n]) => `${zh(k)}(${n})`).join('  '));
console.log();
console.log(`--- 补充字段 ---`);
console.log(`  有 field（学科归属）${withField.length}  (${pct(withField.length, N)})`);
console.log(`  有别名/dialect       ${withAlias.length}  (${pct(withAlias.length, N)})`);
console.log(`  有 stages（过程环节）${withStages.length}`);
console.log();
console.log(`--- 最深 12 条链 ---`);
for (const [k, d] of depths.slice(0, 12)) console.log(`  ${zh(k)}  ${d} 步`);
console.log();
console.log(`--- trace 抽样（${sample.size} 个义原 / ${pairTotal} 对）---`);
const rt = Object.values(ruleCount).reduce((a, b) => a + b, 0) || 1;
for (const r of ['R0', 'R1', 'R2', 'R3', 'R4']) {
  console.log(`  ${r}  ${ruleCount[r]} 步  (${pct(ruleCount[r], rt)})`);
}
console.log(`  平均每条链 ${(stepTotal / (pairTotal - pairFail || 1)).toFixed(2)} 步，判否 ${pairFail}`);
console.log();
console.log(`--- 靠 R2（领域归属）冒充上下位的 ${r2Pairs.length} 对，前 12 ---`);
for (const [a, b] of r2Pairs.slice(0, 12)) console.log(`  ${zh(a)} › ${zh(b)}`);
console.log();
console.log(`--- 链长 ≥8 步的 ${deepPairs.length} 对，前 12 ---`);
for (const [a, b, n] of deepPairs.slice(0, 12)) console.log(`  ${zh(a)} › ${zh(b)}  ${n} 步`);
