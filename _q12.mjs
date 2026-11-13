import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
const sl = createSemanticLayer();
const I = createInferencer({ sl });
for (const w of ['磨损','物理过程','物理','过程','社会过程']) {
  const r = sl.lookup(w);
  console.log(w, '→', JSON.stringify((r.sememes||[])));
}
console.log('chain 磨损', (sl.sememeChain('wear_and_tear|磨损')||[]).join(' › '));
console.log('S 磨损', JSON.stringify(sl.sememes['wear_and_tear|磨损']));
for (const q of ['磨损是物理过程','磨损是社会过程','物质磨损是磨损','精神磨损是磨损']) {
  const r = I.judgeWithChain(q);
  console.log(String(r.ok).padEnd(6), q, '|', r.say);
}
