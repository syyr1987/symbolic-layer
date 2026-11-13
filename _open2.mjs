import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
const QS = [
  // 辩题但没数据
  '房价为什么高', '学历为什么贬值', '贫富差距为什么会扩大',
  // 有数据的辩题变体
  '失业为什么存在', '危机为什么发生', '为什么会有经济危机',
  // 组成/创造/解读 —— 这些能说话
  '国家由什么组成', '政府是国家的一部分', '公司由部门和员工组成',
  '员工是劳动力的出卖者', '利润是剩余价值的转化形式', '商品由劳动创造',
  // 事件
  '人在北京会面了朋友', '工人生产了商品',
  // 属性
  '铁有金属光泽', '铁比铅硬',
];
for (const q of QS) {
  let r;
  try { r = I.judgeWithChain(q); } catch (e) { console.log(`✗ ${q}\n   ERR ${e.message}\n`); continue; }
  console.log(`${q}\n   ok=${r && r.ok}  pred=${r && r.pred}  →  ${(r && r.say) || '（说不出话）'}\n`);
}
