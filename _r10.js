import { createInferencer } from './infer.js';
const I = createInferencer();
const { zh } = I.reasoner;

for (const c of ['巴黎','伦敦','东京','柏林','莫斯科','华盛顿','纽约']) {
  console.log(c, '→', JSON.stringify(I.capitalOf(c)));
}

console.log('\n--- 多步推理 ---');
for (const g of [
  ['in','巴黎','western_europe|西欧'],
  ['in','巴黎','Europe|欧洲'],
  ['in','东京','eastern_asia|东亚'],
  ['in','伦敦','western_europe|西欧'],
  ['in','巴黎','eastern_asia|东亚'],
]) {
  const t = I.prove(g);
  console.log(zh(g[1]), '在', zh(g[2]), '→', t ? I.say(t) : '推不出来');
  if (t && t.steps) for (const l of I.explain(t)) console.log('   '+l);
}
