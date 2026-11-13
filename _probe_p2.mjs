import fs from 'fs';
import { prove, renderProof, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
const facts = [
  'perp_lp(BB1, ABCD)',
  'in(AC, ABCD)',
  'perp_ll(AC, BD)',
  'meet(BD, BB1)',
  'in(BD, BB1D1D)',
  'in(BB1, BB1D1D)',
];
for (const g of ['perp_ll(AC, BB1)', 'perp_ll(AC, BD)', 'in(AC, ABCD)', 'perp_lp(AC, ABCD)']) {
  const r = prove(g, facts, laws);
  console.log('---', g, '=>', r.ok ? 'OK' : 'NO');
  if (r.ok) console.log(renderProof(r));
}
