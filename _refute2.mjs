import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);

const cases = ['perp_lp(AC1, DAA1D1)','perp_lp(AC, DAA1D1)','perp_ll(AB, CD)','perp_pp(ABCD, A1B1C1D1)'];
for (const g of cases) {
  let t = Date.now();
  const r = refute(g, facts, laws, { rounds: 1 });
  console.log(`${g}  refute 单独耗时 ${Date.now()-t}ms  → ${r.refuted ? '证伪' : '未证伪'}`);
}
