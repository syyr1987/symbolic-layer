import fs from 'fs';
import { prove, renderProof, lawsFrom } from './prove.js';

const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
console.log('可用知识节点：', laws.length, '条');
for (const l of laws) console.log('  -', l.zh, '=>', l.concludes);

const facts = [
  'perp_lp(BB1, ABCD)',
  'in(AC, ABCD)',
  'perp_ll(AC, BD)',
  'meet(BD, BB1)',
  'in(BD, BB1D1D)',
  'in(BB1, BB1D1D)',
];

console.log('\n=== 证：AC ⊥ 平面 BB1D1D');
const r = prove('perp_lp(AC, BB1D1D)', facts, laws);
console.log(renderProof(r));
console.log('\nsteps:', r.steps?.length);

console.log('\n=== 证不出来时说什么');
const r2 = prove('perp_pp(ABB1A1, CDD1C1)', facts, laws);
console.log(renderProof(r2));
