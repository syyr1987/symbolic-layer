import fs from 'fs';
import { prove, lawsFrom, renderProof } from './prove.js';
import { factsFromShape } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = factsFromShape('cube');
const laws = lawsFrom(SEM,['solid_']).filter(l=>!l.applies_to||l.applies_to==='cube');
for (const g of ['perp_ll(AC, BB1)','perp_ll(AC, BD)','perp_lp(BB1, ABCD)','in(AC, ABCD)','meet(BD, BB1)','in(BD, BB1D1D)','in(BB1, BB1D1D)']) {
  const r = prove(g, facts, laws, { maxNodes: 50000 });
  console.log(g, '=>', r.ok);
}
console.log('\n--- 只留 6 条事实，证 perp_lp(AC, BB1D1D)');
const six = ['perp_lp(BB1, ABCD)','in(AC, ABCD)','perp_ll(AC, BD)','meet(BD, BB1)','in(BD, BB1D1D)','in(BB1, BB1D1D)'];
console.log(prove('perp_lp(AC, BB1D1D)', six, laws, {maxNodes:50000}).ok);
