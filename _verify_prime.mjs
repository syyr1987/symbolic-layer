import { createSemanticLayer } from './loader.js';
import { createReasoner } from './reason.js';
import { buildGraph, branchOf } from './chain.js';

const sl = createSemanticLayer();
const R = createReasoner();
const G = buildGraph(sl);
const S = sl.sememes, ML = sl.mathLineage;

console.log('=== 分词 ===');
for (const w of ['素数','质数','合数','素数属于哪个数学分支']) {
  const a = R.analyze(w);
  console.log(' ', w, '→', ((a&&a.words)||[]).map(x=>x.pick).filter(Boolean).join(','));
}

const math = Object.keys(S).filter(k => {
  let c=k, seen=new Set();
  while (c && !seen.has(c)) { seen.add(c); if (c==='math_object|数学对象') return true;
    const u=S[c]&&S[c].up; c = Array.isArray(u)?u[0]:(u||null); }
  return false;
});
console.log('\n=== branchOf 全量 ===');
let ok=0, bad=[];
for (const k of math) {
  if (k==='math_object|数学对象') continue;
  const b = branchOf(G, k, { sememes:S, mathLineage:ML });
  if (b) ok++; else bad.push(k);
}
console.log(`math 节点 ${math.length} | 分科 ${Object.values(ML.nodes).filter(v=>v.kind==='branch').length}`);
console.log(`branchOf 走通 ${ok} | 走不通 ${bad.length}`);
if (bad.length) console.log(bad.map(x=>'  '+x).join('\n'));
