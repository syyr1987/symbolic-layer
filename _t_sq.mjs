import { createInferencer } from './infer.js';
const I = createInferencer();
for (const q of ['正方形是菱形','正方形是矩形','正方形是平行四边形','正方形是四边形']) {
  const r = I.judgeWithChain(q);
  console.log(q, '→', String((r&&r.say)||'').replace(/\n/g,' ').slice(0,90));
}
