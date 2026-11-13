import fs from 'fs';
import { lawsFrom } from './prove.js';
const J = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const arr = Array.isArray(J.entries)? J.entries : Object.values(J.entries);
const laws = lawsFrom(arr, ['solid_']);
const zero = laws.filter(l => !l.premises.length);
for (const l of zero) {
  console.log(l.zh, '| applies_to =', JSON.stringify(l.applies_to), '| key =', l.key);
}
// 看一条正常法则的 applies_to
const norm = laws.filter(l=>l.premises.length).slice(0,3);
for (const l of norm) console.log('  普通:', l.zh, JSON.stringify(l.applies_to));
// 原始条目长啥样
const raw = arr.filter(e => /正方形对角线/.test(JSON.stringify(e)));
console.log('\n原始条目:', JSON.stringify(raw[0], null, 1).slice(0,800));
