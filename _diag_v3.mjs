import fs from 'fs';
import { lawsFrom, varsOf } from './prove.js';
const J = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const arr = Array.isArray(J.entries)? J.entries : Object.values(J.entries);
const laws = lawsFrom(arr, ['solid_']);
const zero = laws.filter(l => !l.premises.length);
console.log('零前提法则共', zero.length);
for (const l of zero) console.log(`  [${varsOf(l.concludes).length ? '有变量' : '无变量'}] ${l.zh} → ${l.concludes}`);
