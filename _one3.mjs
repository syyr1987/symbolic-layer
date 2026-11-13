import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = solidFacts('cube');
const laws = lawsFrom(SEM, ['solid_']).filter(l=>l.premises.length>0).filter(l=>l.key!=='rule_line_in_face|线在面内');
for (const g of ['perp_pp(ABCD, BCC1B1)','perp_pp(ABCD, CDD1C1)','perp_pp(ABCD, ABB1A1)']) {
  for (const nodes of [1500, 5000, 20000]) {
    const t0=Date.now();
    const r = prove(g, facts, laws, { maxDepth: 5, maxNodes: nodes });
    console.log(`${g}  nodes=${nodes}  ${Date.now()-t0}ms  ${r.ok?r.steps.length+'步':'失败'}`);
    if (r.ok) { console.log('   ' + r.steps.map(s=>s.goal).join(' → ')); break; }
  }
}
