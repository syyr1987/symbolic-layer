import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
import { buildGraph } from './chain.js';
const sl = createSemanticLayer();
const I  = createInferencer();
const G  = buildGraph(sl);
const r = I.judgeWithChain('如果土地不是私有的，地租会存在吗');
const cf = r && r.cfRes;
console.log('kind =', cf.kind, '| roots =', cf.roots);
for (const a of (cf.alive||[])) {
  console.log('\n源头', a.root, '→ 地租 的路径：');
  for (const step of a.path) console.log('  ', JSON.stringify(step));
}
