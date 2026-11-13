import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const targets = JSON.parse(fs.readFileSync('/tmp/refute_all.json','utf8')).unknown
  .filter(g => ['perp_lp(AC1, BDA1)','perp_lp(BD1, ACB1)','perp_lp(CA1, AB1D1)','perp_lp(DB1, ACD1)'].includes(g));
for (const g of targets) {
  for (const [d, n] of [[6,8000],[7,20000]]) {
    const t=Date.now();
    const r=prove(g, facts, laws, {maxDepth:d, maxNodes:n, invalid});
    console.log(`${g}  d=${d} n=${n}  ${Date.now()-t}ms  ${r.ok?r.steps.length+'步 ✓':'失败'}`);
    if (r.ok) break;
  }
}
