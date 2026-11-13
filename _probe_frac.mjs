import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = await createSemanticLayer();
const I = createInferencer({ sl });
for (const w of ['分数','分母','分子','有理数']) {
  const p = I.reasoner.pick(w);
  console.log('pick', w, '→', p && p.id, '|', p && p.why);
}
for (const q of ['分数是什么','分母是什么','分子是什么','1/x 的定义域是什么']) {
  const a = I.judgeWithChain(q) || {};
  console.log('\n===', q, '\n', (a.say||'').slice(0,180));
}
