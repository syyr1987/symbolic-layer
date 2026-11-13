import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = solidFacts('cube');
const laws = lawsFrom(SEM, ['solid_']).filter(l=>l.premises.length>0).filter(l=>l.key!=='rule_line_in_face|线在面内');
for (const g of ['perp_lp(AB, DAA1D1)','perp_lp(AC, BB1D1D)','perp_lp(A1D1, ABB1A1)']) {
  const t0=Date.now();
  const r = prove(g, facts, laws, { maxDepth: 6, maxNodes: 3000 });
  console.log(`\n${g}  ${Date.now()-t0}ms  ${r.ok?r.steps.length+'步':'失败'}`);
  if (r.ok) console.log(r.steps.map((s,i)=>`${i+1}. ${s.goal}  ← ${s.by}`).join('\n'));
}
