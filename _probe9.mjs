import { createSemanticLayer } from './loader.js';
import { frameOf, pickArg, keysOf } from './relation.js';
const sl = createSemanticLayer();
for (const [v,o] of [['治','罪'],['看','书'],['推','行'],['治','军'],['吃','饭']]) {
  const r = pickArg(v,o);
  const f = frameOf(v);
  console.log(`${v}+${o}  pick=${r.ok?r.best.role:'✗'} sem=${r.ok?r.best.sem:'-'}  frame=[${f.length?Object.keys(f[0].slots).join(','):'空'}]`);
}
console.log('--- 整词 ---');
for (const w of ['治罪','看书','推行','治病']) {
  const s = sl.sensesOf(w)||[];
  console.log(`${w} 义项${s.length} 动${s.filter(x=>x.pos==='verb').length} 名${s.filter(x=>x.pos==='noun').length} keys=${keysOf(w).join(',')}`);
}
