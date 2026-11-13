import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.premises.length>0).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
for (const g of ['perp_lp(AB, DAA1D1)','perp_pp(ABB1A1, DAA1D1)','perp_pp(CDD1C1, DAA1D1)','perp_pp(ABCD, BCC1B1)']) {
  const t=Date.now();
  const r = prove(g, facts, laws, { maxDepth: 5, maxNodes: 5000, invalid });
  console.log(g, Date.now()-t+'ms', r.ok ? r.steps.length+'步' : '失败');
  if (r.ok) console.log('   ', r.steps.map(s=>s.goal).join(' → '));
}
