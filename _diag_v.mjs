import { solidFacts } from './solid_prove.js';
import fs from 'fs';
import { lawsFrom } from './prove.js';

const J = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const arr = Array.isArray(J.entries)? J.entries : Object.values(J.entries);
const laws = lawsFrom(arr, ['solid_']);

const axioms = laws.filter(l => !l.premises.length && !/\?/.test(l.concludes));
console.log('零前提且无变量的法则：', axioms.length);
for (const a of axioms) console.log('  ', a.zh || a.key, '→', a.concludes);

for (const k of ['cube','cuboid']) {
  const b = solidFacts(k);
  console.log(`\n${k} base ${b.length} 条`);
  console.log('  有 perp_ll(AC, BD) ?', b.includes('perp_ll(AC, BD)'));
  console.log('  有 para_ll(AB1, DC1) ?', b.includes('para_ll(AB1, DC1)'));
  console.log('  有 para_ll(AB, DC) ?', b.includes('para_ll(AB, DC)'));
  const paras = b.filter(f=>f.startsWith('para_ll'));
  console.log('  para_ll 条数:', paras.length, paras.slice(0,12));
  const perps = b.filter(f=>f.startsWith('perp_ll'));
  console.log('  perp_ll 条数:', perps.length, perps.slice(0,8));
}
