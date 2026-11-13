// 数学分科谱系验证：spawns 边能不能把 11 个分科串成一张网。
// 只读 json 走图，不接引擎 —— 先确认数据立得住，再谈要不要接进 chain.js。
import fs from 'fs';
const D = JSON.parse(fs.readFileSync('./core/math_lineage.json', 'utf8'));
const N = D.nodes, L = D.links;

const zh = k => (N[k] && N[k].cn) || k.split('|')[1] || k;
const kindOf = k => (N[k] && N[k].kind) || (k.includes('|') ? 'ext' : '?');
const SPAWN = L.filter(l => l.rel === 'spawns');
const RESHAPE = L.filter(l => l.rel === 'reshapes');

const fwd = new Map(), back = new Map();
for (const k of Object.keys(N)) { fwd.set(k, []); back.set(k, []); }
for (const l of SPAWN) {
  if (!fwd.has(l.from)) fwd.set(l.from, []);
  if (!back.has(l.to)) back.set(l.to, []);
  fwd.get(l.from).push(l);
  back.get(l.to).push(l);
}

console.log('节点', Object.keys(N).length, '| spawns', SPAWN.length, '| reshapes', RESHAPE.length);
const byKind = {};
for (const k of Object.keys(N)) byKind[kindOf(k)] = (byKind[kindOf(k)] || 0) + 1;
console.log('节点类型', JSON.stringify(byKind));

// 1. 环检测（只走 spawns）
let cyc = [];
const state = new Map();
function dfs(n, st) {
  state.set(n, 1); st.push(n);
  for (const l of (fwd.get(n) || [])) {
    const s = state.get(l.to) || 0;
    if (s === 1) cyc.push([...st.slice(st.indexOf(l.to)), l.to].map(zh).join(' → '));
    else if (s === 0) dfs(l.to, st);
  }
  state.set(n, 2); st.pop();
}
for (const k of Object.keys(N)) if (!state.get(k)) dfs(k, []);
console.log('\n环:', cyc.length ? cyc : '无');

// 2. 孤立节点（两个方向都没边）
const iso = Object.keys(N).filter(k => !fwd.get(k).length && !back.get(k).length);
console.log('孤立节点:', iso.length ? iso.map(zh) : '无');

// 3. 每个分科往上溯到根。路径按「根 → … → 自己」输出。
const BRANCHES = Object.keys(N).filter(k => kindOf(k) === 'branch');
function roots(n, seen = new Set(), depth = 0) {
  const ps = (back.get(n) || []).filter(l => !seen.has(l.from));
  if (!ps.length || depth > 12) return [[n]];
  const out = [];
  for (const l of ps) {
    for (const p of roots(l.from, new Set([...seen, n]), depth + 1)) out.push([...p, n]);
  }
  return out;
}

console.log('\n=== 各分科的来路（根 → … → 自己）===');
for (const b of BRANCHES) {
  const rs = roots(b);
  const uniq = [...new Set(rs.map(p => p.map(zh).join(' → ')))];
  console.log(`\n${zh(b)}  (${uniq.length} 条来路)`);
  for (const v of uniq) console.log('   ', v);
}

// 4. 连通分量（spawns 无向）
const par = new Map(Object.keys(N).map(k => [k, k]));
const find = x => (par.get(x) === x ? x : (par.set(x, find(par.get(x))), par.get(x)));
for (const l of SPAWN) { const a = find(l.from), b = find(l.to); if (a !== b) par.set(a, b); }
const comp = {};
for (const k of Object.keys(N)) { const r = find(k); (comp[r] = comp[r] || []).push(zh(k)); }
const cs = Object.values(comp);
console.log('\n连通分量:', cs.length);
for (const c of cs) console.log('  ', c.join('、'));

// 5. 入度出度，看有没有断头
console.log('\n=== 重塑边（不进溯源）===');
for (const l of RESHAPE) console.log('  ', zh(l.from), '重塑', zh(l.to));
