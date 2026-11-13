import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute, renderRefute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);

// 一批「明显不成立」的目标
const cases = [
  'perp_lp(BC, ABCD)',        // 线在底面内
  'perp_lp(AB, ABCD)',        // 同上
  'perp_lp(AC1, DAA1D1)',     // 体对角线不垂直这个面
  'perp_lp(AC, DAA1D1)',      // 面对角线不垂直
  'perp_lp(BB1, BCC1B1)',     // 侧棱在侧面内
  'perp_ll(AB, AB)',          // 自己跟自己
  'perp_ll(AB, CD)',          // 对棱平行，不垂直
  'perp_pp(ABCD, A1B1C1D1)',  // 对面平行，不垂直
  'perp_lp(AA1, ABCD)',       // 这条是成立的，应当证不出伪
];
for (const g of cases) {
  const t = Date.now();
  const p = prove(g, facts, laws, { maxDepth: 5, maxNodes: 3000, invalid });
  const r = p.ok ? null : refute(g, facts, laws, { rounds: 1 });
  const ms = Date.now() - t;
  if (p.ok) console.log(`✓ ${g}  证出 ${p.steps.length} 步  ${ms}ms`);
  else if (r.refuted) console.log(`✗ ${g}  证伪  ${ms}ms  —— ${r.why}`);
  else console.log(`? ${g}  证不出也证不伪  ${ms}ms`);
}
