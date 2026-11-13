import { createInferencer } from './infer.js';
const I = createInferencer();
const S = ['她有一辆黄瓜', '桌上有一根纸', '他有一块水', '她有一朵木头', '他喝了一辆水',
  '他有一辆车', '桌上有一叠纸', '他把黄瓜切成三片'];
for (const s of S) {
  const r = I.judgeWithChain(s);
  const q = r && r.qty;
  console.log(`\n${s}   → ${q && q.ok}`);
  for (const l of (q && q.chain) || []) console.log('   ' + l);
}
