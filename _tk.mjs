import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const QS = ['什么是商品','商品是什么','商品是什么意思','工资指什么','商品有什么用','商品和货币有什么区别',
  '价值从哪来','机器和资本是什么关系','如果没有货币会怎样','资本是好是坏','商品有哪些','资本有哪些种类',
  '机器为什么不创造价值','贫富差距为什么会扩大','失业为什么会存在','商品为什么是劳动产品'];
for (const q of QS) console.log(q.padEnd(14), '→', JSON.stringify(sl.tokenize(q)));
