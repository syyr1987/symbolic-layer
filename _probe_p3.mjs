import fs from 'fs';
import { prove, renderProof, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
const facts = [
  'perp_lp(BB1, ABCD)','in(AC, ABCD)','perp_ll(AC, BD)','meet(BD, BB1)',
  'in(BD, BB1D1D)','in(BB1, BB1D1D)',
];
for (const d of [5,6,8,12]) {
  const r = prove('perp_lp(AC, BB1D1D)', facts, laws, { maxDepth: d });
  console.log('maxDepth', d, '=>', r.ok ? 'OK' : 'NO', r.ok ? '' : r.reason);
  if (r.ok) { console.log(renderProof(r)); break; }
}
