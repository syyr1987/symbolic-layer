import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
for (const w of ['骨','臂','脏','脑','心','血']) {
  const ss = sl.sememesOfText ? null : null;
  const hits = Object.keys(sl.sememes).filter(k => sl.sememes[k].zh === w);
  for (const k of hits) {
    console.log(w, '(', k, ') 祖先链:', sl.sememeAncestors(k).map(x=>sl.label(x)).join(' > '));
  }
}
console.log('---');
console.log('身体 up:', (sl.sememes['body|身体'].up||[]).map(x=>sl.label(x)));
console.log('器官 up:', (sl.sememes['organ|器官'].up||[]).map(x=>sl.label(x)));
console.log('部件 up:', (sl.sememes['part|部件'].up||[]).map(x=>sl.label(x)));
console.log('外观 up:', (sl.sememes['Appearance|外观'].up||[]).map(x=>sl.label(x)));
