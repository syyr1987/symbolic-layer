import { createSemanticLayer } from './loader.js';
import { buildGraph, branchOf } from './chain.js';
import fs from 'fs';
const sl = createSemanticLayer();
const G = buildGraph(sl);
const S = sl.sememes, ML = sl.mathLineage;

// 判据换成「能不能爬到 math_object」—— 这才是数学义原的真边界，
//   比关键词靠谱：需求曲线/巴尔干半岛根本爬不到 math_object。
const toMath = k => {
  let c = k, seen = new Set();
  while (c && !seen.has(c)) {
    seen.add(c);
    if (c === 'math_object|数学对象') return true;
    const u = S[c] && S[c].up;
    c = Array.isArray(u) ? u[0] : u;
  }
  return false;
};
const math = Object.keys(S).filter(k => k !== 'math_object|数学对象' && toMath(k));

let ok = 0, bad = [];
for (const k of math) {
  const b = branchOf(G, k, { sememes: S, mathLineage: ML });
  if (b) ok++; else bad.push(k);
}
console.log(`能爬到 math_object 的节点 ${math.length}`);
console.log(`branchOf 走通 ${ok} | 走不通 ${bad.length}\n`);
fs.writeFileSync('/tmp/gap2.txt', bad.map(k => `${k}\tup=${JSON.stringify(S[k]&&S[k].up)}\tzh=${S[k]&&S[k].zh}\tnote=${(S[k]&&S[k].note)||''}`).join('\n'));
for (const k of bad) console.log(`  ${k}\tup=${JSON.stringify(S[k]&&S[k].up)}\tzh=${S[k]&&S[k].zh}`);
