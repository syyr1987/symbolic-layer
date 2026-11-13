import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
for (const q of ['人是动物','狗是动物','磨损是物理过程','失业是社会实体','商品是物','货币是物','公司是组织','铁是物','劳动产品是物']) {
  const r = I.judgeWithChain(q);
  console.log(String(r.ok).padEnd(6), q.padEnd(12), r.say);
}
