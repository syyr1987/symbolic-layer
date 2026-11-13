import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const all = sl.sememes || {};
const bad = [];
const chain = k => (sl.sememeChain ? sl.sememeChain(k) : []) || [];
for (const [k, v] of Object.entries(all)) {
  if (!v || v.layer !== 'concept') continue;
  const c = chain(k);
  if (!c.length) continue;
  if (c.includes('concept|概念')) continue;
  if (!c.includes('entity|实体')) continue;
  bad.push([k, (v.up || []).join('+')]);
}
console.log('跨层挂父 concept->entity 共', bad.length);
for (const [k, up] of bad) console.log(' ', k, '<-', up);
