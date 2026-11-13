import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
const qs = [
  '商品是物','商品是劳动产品','商品是概念','商品是东西','商品不是物',
  '资本是物','资本是概念','资本是关系',
  '工资是钱','工资是概念','工资是工钱','工资不是钱',
  '货币是物','货币是概念','货币是货币形式','货币是金银',
  '商品是商品形式','商品形式是概念',
  '机器是资本','金是货币','虚构商品是商品','商品是使用价值的承担者',
  '商品由劳动创造','商品由机器创造','工资是劳动价格','价格是概念',
];
for (const q of qs) {
  let r;
  try { r = I.judgeWithChain(q); } catch (e) { console.log(q, 'ERR', e.message); continue; }
  console.log(String(r.ok).padEnd(6), q.padEnd(16), (r.say||'').slice(0, 70));
}
