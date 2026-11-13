import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const cache = new Map();
for (const g of ['perp_ll(AC1, BD)','perp_ll(AC1, BA1)','perp_lp(BD, ACC1A1)','perp_lp(BA1, ADB1C1)','in(BD, BDA1)','in(BA1, BDA1)','meet(BD, BA1)']) {
  const t=Date.now();
  const r = prove(g, facts, laws, { maxDepth: 6, maxNodes: 200000, invalid, cache });
  console.log(g, Date.now()-t+'ms', r.ok ? r.steps.length+'步' : '失败');
  if (r.ok) console.log('   ', r.steps.map(s=>s.goal).join(' → '));
}
