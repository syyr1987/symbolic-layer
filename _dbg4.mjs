import fs from 'fs';
import { lawsFrom, varsOf } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { forwardOnce } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
let cur = solidFacts('cube');
for (const l of laws) if (!l.premises.length && !varsOf(l.concludes).length) cur.push(l.concludes);
cur.push('perp_lp(A1B1, AB1D1)');
const origin = new Map();
const added = forwardOnce(cur, laws, 400, origin);
cur=[...cur,...added];
for (const g of ['perp_lp(AB, AB1D1)','perp_lp(C1D1, AB1D1)','para_ll(B1C1, B1D1)']) {
  console.log(g, '←', origin.get(g) || '(来自 facts 或假设)');
}
console.log('\nAB1D1 相关 perp_lp:', cur.filter(x=>/^perp_lp\([^,]+, AB1D1\)$/.test(x)));
console.log('\nAB ⊥ 哪些线（面内候选）:');
for (const l of ['AB1','AD1','B1D1']) console.log('  perp_ll(AB, '+l+'):', cur.includes('perp_ll(AB, '+l+')')||cur.includes('perp_ll('+l+', AB)'));
