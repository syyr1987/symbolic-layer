import { createSemanticLayer } from './loader.js';
import { buildGraph, branchOf } from './chain.js';
const sl = createSemanticLayer();
const G = buildGraph(sl);
const S = sl.sememes, ML = sl.mathLineage;
const toMath = k => { let c=k,seen=new Set(); while(c&&!seen.has(c)){seen.add(c); if(c==='math_object|数学对象')return true; const u=S[c]&&S[c].up; c=Array.isArray(u)?u[0]:u;} return false; };
const KW = /数学|数论|代数|几何|拓扑|概率|统计|微积分|方程|函数|矩阵|向量|群|环|域|集合|逻辑|图论|整数|实数|复数|有理数|质数|合数|素数|整除|同余|极限|导数|积分|微分|曲线|曲面|多面体|平行|垂直|角|圆|三角形|四边形|映射|未知数|运算/;
const cand = Object.keys(S).filter(k => {
  if (k === 'math_object|数学对象' || toMath(k)) return false;
  const e = S[k] || {};
  return KW.test(e.zh||'') || KW.test(e.en||'') || KW.test(e.note||'');
});
const bad = cand.filter(k => !branchOf(G, k, {sememes:S, mathLineage:ML}));
console.log('候选', cand.length, '走不通', bad.length);
for (const k of bad) console.log(`${k}\t|${S[k].zh}\t|up=${JSON.stringify(S[k].up)}\t|${(S[k].note||'').slice(0,40)}`);
