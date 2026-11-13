import { sl } from './event.js';
for (const w of process.argv.slice(2)) {
  const r = sl.lookup(w);
  if (!r || !r.sememes || !r.sememes.length) { console.log(`${w}  ∅  (source=${r && r.source})`); continue; }
  console.log(`${w}  ${r.sememes.join(' / ')}   [${r.source}]`);
}
