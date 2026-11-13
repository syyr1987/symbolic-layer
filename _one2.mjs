import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = solidFacts('cube');
const base = lawsFrom(SEM, ['solid_']).filter(l=>l.premises.length>0).filter(l=>l.key!=='rule_line_in_face|线在面内');
for (const [tag, laws] of [['含 ppp_lp', base], ['去掉 ppp_lp', base.filter(l=>!l.key.includes('ppp_lp'))]]) {
  const t0=Date.now();
  const r = prove('perp_lp(AB, DAA1D1)', facts, laws, { maxDepth: 6, maxNodes: 5000 });
  console.log(`${tag}: ${Date.now()-t0}ms  ${r.ok?r.steps.length+'步':'失败'}`);
  if (r.ok) console.log('  ' + r.steps.map(s=>s.goal).join(' → '));
}
