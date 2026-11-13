import fs from 'fs';
import { sl } from './event.js';

const paras = JSON.parse(fs.readFileSync('/tmp/p003.json', 'utf8'));
let tot = 0, hit = 0;
const none = new Map();
const bySrc = new Map();

for (const p of paras) {
  const toks = sl.tokenize(p);
  for (const t of toks) {
    tot++;
    const r = sl.lookup(t);
    const ok = r && r.sememes && r.sememes.length;
    if (ok) {
      hit++;
      bySrc.set(r.source, (bySrc.get(r.source) || 0) + 1);
    } else {
      none.set(t, (none.get(t) || 0) + 1);
    }
  }
}
console.log(`词数 ${tot}　挂上义原 ${hit}　覆盖率 ${(hit / tot * 100).toFixed(1)}%`);
console.log('来源分布', [...bySrc.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8));
console.log(`\n挂不上的词 ${none.size} 种 / ${[...none.values()].reduce((a, b) => a + b, 0)} 次`);
console.log([...none.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([w, c]) => `${w}×${c}`).join('  '));
