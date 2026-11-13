import fs from 'fs';
import { lawsFrom } from './prove.js';
const J = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const arr = Array.isArray(J.entries)? J.entries : Object.values(J.entries);
const laws = lawsFrom(arr, ['solid_']);
console.log('结论是 para_lp 的法则：');
for (const l of laws.filter(x => /^para_lp\(/.test(x.concludes))) {
  console.log(`  ${l.zh}\n    ${l.concludes} <= ${JSON.stringify(l.premises)}  applies_to=${l.applies_to} strict=${l.strict_premises} only_concrete=${l.only_concrete}`);
}
