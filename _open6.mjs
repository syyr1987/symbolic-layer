import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer(); const I = createInferencer({ sl });
const QS = ['什么是剩余价值','什么是生产资料','什么是剥削','什么是阶级','什么是货币形式','什么是劳动产品',
 '价格是什么','利润是啥','什么是生产关系','什么是生产力','什么是固定资本','什么是经济危机',
 '什么是光合作用','什么是DNA复制','什么是华北','什么是铁','什么是狗','什么是水解反应'];
for (const q of QS) { const r = I.judgeWithChain(q) || {}; console.log(`${q}\n  ${r.say || '（空）'}\n`); }
