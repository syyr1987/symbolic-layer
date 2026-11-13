import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const base = solidFacts('cube');
const invalid = makeInvalid(base);
// 把两条中间结论当成已知事实喂进去
const facts = [...base, 'perp_ll(AC1, BD)', 'perp_ll(AC1, BA1)'];
for (const g of ['perp_lp(AC1, BDA1)']) {
  const t=Date.now();
  const r = prove(g, facts, laws, { maxDepth: 6, maxNodes: 20000, invalid });
  console.log(g, Date.now()-t+'ms', r.ok ? r.steps.length+'步' : '失败');
  if (r.ok) console.log('   ', r.steps.map(s=>s.goal).join(' → '));
}
