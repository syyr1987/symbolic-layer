import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
for (const q of ['工钱是货币','生产资料是资本','生产资料是物','机器是物','工钱是工资','商品形式是商品','工资是可变资本','货币是价值尺度','商品是价值','资本是价值','货币是钱财','机器是生产资料']) {
  const r = I.judgeWithChain(q);
  console.log(String(r.ok).padEnd(6), q.padEnd(12), r.say);
}
