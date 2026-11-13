import { createInferencer } from './infer.js';
const I = createInferencer();
const Qs = ['三角形是什么','什么是椭圆','正方形是什么','什么是周长','负数是什么','什么是对数','张量是什么','曲线是什么','圆锥曲线是什么','线段是什么'];
for (const q of Qs) {
  const r = I.judgeWithChain(q);
  console.log('Q:', q);
  console.log('  pred=', r && r.pred, '|', String((r&&r.say)||'').replace(/\n/g,' / ').slice(0,140));
}
