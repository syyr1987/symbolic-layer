import fs from 'fs';
import { sl } from './event.js';
const paras = JSON.parse(fs.readFileSync('/tmp/p003.json', 'utf8'));
const freq = new Map();
let n1 = 0, n2 = 0, n3 = 0, tot = 0;
for (const p of paras) {
  for (const t of sl.tokenize(p)) {
    tot++; freq.set(t, (freq.get(t) || 0) + 1);
    if (t.length === 1) n1++; else if (t.length === 2) n2++; else n3++;
  }
}
console.log(`总词 ${tot}　单字 ${n1}(${(n1/tot*100).toFixed(0)}%)　双字 ${n2}(${(n2/tot*100).toFixed(0)}%)　3字+ ${n3}(${(n3/tot*100).toFixed(0)}%)`);
const singles = [...freq.entries()].filter(([w]) => w.length === 1).sort((a,b)=>b[1]-a[1]);
console.log(`\n单字共 ${singles.length} 种：`);
console.log(singles.map(([w,c])=>`${w}${c}`).join(' '));
const longs = [...freq.entries()].filter(([w]) => w.length >= 3).sort((a,b)=>b[1]-a[1]);
console.log(`\n3字以上共 ${longs.length} 种：`);
console.log(longs.map(([w,c])=>`${w}${c}`).join(' '));
