import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { factsFromShape } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = factsFromShape('cube');
const laws = lawsFrom(SEM,['solid_']).filter(l=>!l.applies_to||l.applies_to==='cube');
for (const n of [3000, 20000, 50000, 200000]) {
  const t0 = Date.now();
  const r = prove('perp_lp(AC, BB1D1D)', facts, laws, { maxNodes: n });
  console.log('maxNodes', n, '=>', r.ok, (Date.now()-t0)+'ms');
}
