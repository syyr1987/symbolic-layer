import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer(); const I = createInferencer({ sl });
for (const q of ['机器为什么不创造价值','如果没有货币会怎样','商品怎么变成货币','谁创造价值','资本和资金有什么区别','工资和利润有什么区别','商品有哪些']) {
  const r = I.judgeWithChain(q);
  console.log(q, '→', JSON.stringify(r && r.say) || r && r.why || 'null');
}
console.log('--- askKind ---');
for (const q of ['什么是商品','商品是什么','工资指什么','商品有什么用','商品和货币有什么区别','价值从哪来','机器和资本是什么关系','如果没有货币会怎样','资本是好是坏','商品有哪些','谁创造价值','商品怎么变成货币']) {
  console.log(q.padEnd(14), JSON.stringify(sl.askKind(q)));
}
