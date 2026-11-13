import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const s='按规定接受更高的爵位；';
const toks = sl.tokenize(s);
console.log('tokens:', toks.map(t=>JSON.stringify(t)).join(' '));
for (const t of toks) {
  const r = sl.sensesOf(t) || [];
  console.log(`  ${t.padEnd(4)} 义项${r.length} 动${r.filter(x=>x.pos==='verb').length} 名${r.filter(x=>x.pos==='noun').length}`);
}
