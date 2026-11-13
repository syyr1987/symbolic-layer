import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const show = k => {
  const v = sl.sememes[k];
  if (!v) return console.log(k, '（不存在）');
  console.log(k.padEnd(16), '→', sl.sememeAncestors(k).map(x=>sl.label(x)).join(' > '));
};
for (const k of ['bone|骨','arm|臂','viscera|脏','heart|心','head|头','eye|眼','limb|肢','nerve|络','hand|手','foot|脚','BodyFluid|体液','embryo|胚','physiology|生理学','body|身体','organ|器官']) show(k);
console.log('---');
for (const w of ['骨','脚','手','心','血']) {
  const hits = Object.keys(sl.sememes).filter(k => sl.sememes[k].zh === w);
  for (const k of hits) console.log('词「'+w+'」挂', k, '链:', sl.sememeAncestors(k).map(x=>sl.label(x)).join(' > '));
}
