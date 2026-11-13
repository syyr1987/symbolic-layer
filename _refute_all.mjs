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
const t0=Date.now();
const proven=[], refuted=[], unknown=[];
for (const l of lines) for (const p of planes) {
  const g=`perp_lp(${l}, ${p})`;
  if (invalid(g)) continue;
  const pr=prove(g, facts, laws, {maxDepth:5, maxNodes:3000, cache, invalid});
  if (pr.ok) { proven.push(g); continue; }
  const rf=refute(g, facts, laws, {rounds:3});
  if (rf.refuted) refuted.push({g, why:rf.why, r:rf.rounds});
  else unknown.push(g);
}
const ms=Date.now()-t0;
// 正确性：成立的目标跑证伪，一个都不能被证伪
let bad=0; const badList=[];
for (const g of proven) {
  const rf=refute(g, facts, laws, {rounds:3});
  if (rf.refuted) { bad++; badList.push(`${g} ← ${rf.why}`); }
}
const out = {
  total: proven.length+refuted.length+unknown.length,
  proven: proven.length, refuted: refuted.length, unknown: unknown.length,
  sound_bad: bad, ms,
};
console.log(JSON.stringify(out,null,1));
if (bad) console.log('误判:\n'+badList.join('\n'));
fs.writeFileSync('/tmp/refute_all.json', JSON.stringify({...out, badList, proven, refuted, unknown}, null, 1));
console.log('样本证伪理由:');
for (const x of refuted.slice(0,6)) console.log(`  ${x.g}  (${x.r}轮)  ${x.why}`);
console.log('不知道的样例:', unknown.slice(0,10).join('  '));
