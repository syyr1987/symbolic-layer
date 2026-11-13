import fs from 'fs';
import { proveSolid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const qs = [
  '三棱锥 P-ABC 中，PA ⊥ 平面 ABC，AB ⊥ BC，求证 BC ⊥ 平面 PAB',
  '三棱锥 P-ABC 中，PA ⊥ 平面 ABC，求证 BC ⊥ PA',
  '四棱锥 P-ABCD 中，PA ⊥ 平面 ABCD，求证 BD ⊥ 平面 PAC',
  '四棱锥 P-ABCD 中，PA ⊥ 平面 ABCD，求证 平面 PAB ⊥ 平面 ABCD',
];
for (const q of qs) {
  const t0 = Date.now();
  const r = proveSolid(q, SEM);
  console.log('\n### ' + q + `  ${Date.now()-t0}ms`);
  console.log(r.ok ? r.text : `【证不出】${r.reason || ''}`);
}
