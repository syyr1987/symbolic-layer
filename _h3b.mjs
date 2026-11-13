import fs from 'fs';
import { sl } from './event.js';
const paras = JSON.parse(fs.readFileSync('/tmp/p003.json', 'utf8'));
const pick = [0, 3, 4, 7, 9];
for (const i of pick) {
  const p = paras[i];
  console.log(`\n【段${i + 1}】${p.slice(0, 50)}...`);
  const toks = sl.tokenize(p);
  const out = toks.map(t => {
    const r = sl.lookup(t);
    const sem = r && r.sememes ? r.sememes[0] : '—';
    const tag = r ? (r.source === 'skeleton' ? '*' : '') : '?';
    return `${t}[${sem}${tag}]`;
  });
  console.log(out.join(' '));
}
