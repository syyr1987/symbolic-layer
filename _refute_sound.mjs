import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const L=new Set(), P=new Set();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m){L.add(m[1]);P.add(m[2]);} }
const lines=[...L].sort(), planes=[...P].sort();
const cache=new Map();
const proven=[];
for (const l of lines) for (const p of planes) {
  const g=`perp_lp(${l}, ${p})`;
  if (invalid(g)) continue;
  const r=prove(g, facts, laws, {maxDepth:5, maxNodes:3000, cache, invalid});
  if (r.ok) proven.push(g);
}
console.log(`成立的 ${proven.length} 个，逐个跑证伪（必须全部 refuted:false）`);
let bad=0;
for (const g of proven) {
  const r=refute(g, facts, laws, {rounds:3});
  if (r.refuted) { bad++; console.log(`  ✗ 误判！${g} 被证伪 —— ${r.why}`); }
}
console.log(bad===0 ? `全部正确，无误判` : `误判 ${bad} 个`);
fs.writeFileSync('/tmp/proven_perp_lp.txt', proven.join('\n'));
