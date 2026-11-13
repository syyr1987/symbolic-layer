import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
for (const k of ['medical|医','sport|体育','police|警','education|教育','politics|政']) {
  const v = sl.sememes[k];
  console.log(k, '->', JSON.stringify((v.up||[]).map(x=>sl.label(x))), v.patched?'[patched]':'');
}
console.log('---');
console.log('医 的祖先链:', sl.sememeAncestors('medical|医').map(x=>sl.label(x)).join(' > '));
console.log('体育 的祖先链:', sl.sememeAncestors('sport|体育').map(x=>sl.label(x)).join(' > '));
