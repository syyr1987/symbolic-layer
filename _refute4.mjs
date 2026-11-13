import fs from 'fs';
import { lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const cases = [
  'perp_lp(A1B1, AB1D1)','perp_lp(A1B1, ACD1)','perp_lp(A1C1, AB1D1)',
  'perp_lp(AB, AB1D1)','perp_lp(AB, ACB1)','perp_lp(A1B1, BDA1)',
];
for (const g of cases) {
  const t=Date.now();
  const r = refute(g, facts, laws, { rounds: 3 });
  console.log(`${g}  ${Date.now()-t}ms  ${r.refuted?'证伪: '+r.why:'未证伪'}`);
}
