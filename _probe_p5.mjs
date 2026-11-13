import fs from 'fs';
import { prove, renderProof, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);

const base = [
  'perp_lp(BB1, ABCD)','in(AC, ABCD)','perp_ll(AC, BD)','meet(BD, BB1)',
  'in(BD, BB1D1D)','in(BB1, BB1D1D)',
];

const cases = [
  ['AC ⊥ 平面 BB1D1D', 'perp_lp(AC, BB1D1D)', base],
  ['平面 ABB1A1 ⊥ 平面 ABCD', 'perp_pp(ABB1A1, ABCD)',
   [...base, 'in(BB1, ABB1A1)']],
  ['AC ⊥ BD', 'perp_ll(AC, BD)', base],
  ['AC ⊥ BB1（要先证线面垂直）', 'perp_ll(AC, BB1)', base],
  ['AA1 ∥ CC1（平行传递）', 'para_ll(AA1, CC1)',
   [...base, 'para_ll(AA1, BB1)', 'para_ll(BB1, CC1)']],
  ['AC ⊥ 平面 BDD1B1 —— 但缺 BB1 ⊂ 平面，应失败', 'perp_lp(AC, BDD1B1)', base],
];

for (const [name, goal, facts] of cases) {
  const r = prove(goal, facts, laws);
  console.log(`\n### ${name}`);
  console.log(r.ok ? renderProof(r) : `证不出来 —— ${r.reason}`);
}
