import { createSemanticLayer } from './loader.js';
import { buildGraph, branchOf } from './chain.js';
const sl = createSemanticLayer();
const G = buildGraph(sl);
const S = sl.sememes, ML = sl.mathLineage;

// 数学语义候选：zh/en 命中数学词，或 note 提到数学
const KW = /数学|数论|代数|几何|拓扑|概率|统计|微积分|分析|方程|函数|矩阵|向量|群|环|域|集合|逻辑|图论|整数|实数|复数|有理数|质数|合数|素数|整除|同余|素数|极限|导数|积分|微分|曲线|曲面|空间|维度/;
const cand = Object.keys(S).filter(k => {
  const e = S[k] || {};
  return KW.test(e.zh || '') || KW.test(e.en || '') || KW.test(e.note || '');
});
let ok = 0, bad = [];
for (const k of cand) {
  if (k === 'math_object|数学对象') continue;
  const b = branchOf(G, k, { sememes: S, mathLineage: ML });
  if (b) ok++; else bad.push(k);
}
console.log(`候选 ${cand.length} | 走通 ${ok} | 走不通 ${bad.length}`);
console.log('\n走不通的（按 up 判断是否属数系链）:');
for (const k of bad) {
  const up = (S[k] && S[k].up) || [];
  console.log(`  ${k}  up=${JSON.stringify(up)}  zh=${S[k]&&S[k].zh}`);
}
