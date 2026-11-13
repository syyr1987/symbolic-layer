import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
const QS = [
  // 定义
  '什么是商品', '商品是什么', '商品是什么意思', '工资指什么', '什么是资本',
  // 用途
  '商品有什么用', '货币有什么用', '机器有什么用',
  // 区别
  '商品和货币有什么区别', '资本和资金有什么区别', '工资和利润有什么区别',
  // 来源
  '价值从哪来', '剩余价值从哪来', '商品怎么变成货币', '谁创造价值',
  // 为什么
  '失业为什么会存在', '经济危机为什么会来', '为什么工人穷', '机器为什么不创造价值',
  '商品为什么是劳动产品', '资本为什么不是物',
  // 关系
  '机器和资本是什么关系', '商品和劳动是什么关系',
  // 反事实
  '如果没有货币会怎样', '没有剩余价值会怎样',
  // 评价
  '资本是好是坏', '剥削是好事还是坏事', '全球化利还是弊',
  // 列举
  '商品有哪些', '资本有哪些种类',
];
for (const q of QS) {
  let r;
  try { r = I.judgeWithChain(q); } catch (e) { console.log(`✗ ${q}\n   ERR ${e.message}\n`); continue; }
  const say = r && r.say ? r.say : '（说不出话）';
  console.log(`${q}\n   ok=${r && r.ok}  pred=${r && r.pred}  →  ${say}\n`);
}
