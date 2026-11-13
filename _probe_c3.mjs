import fs from 'fs';
import { proveSolid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const qs = [
  '三棱锥 P-ABC 中，E、F 分别是 AB、AC 的中点，求证 EF ∥ 平面 PBC',
  '三棱锥 P-ABC 中，PA ⊥ 平面 ABC，E、F 分别是 AB、AC 的中点，求证 EF ⊥ PA',
  '四棱锥 P-ABCD 中，PA ⊥ 平面 ABCD，E、F 分别是 AB、AD 的中点，求证 EF ∥ 平面 PBD',
  '三棱锥 P-ABC 中，E 是 AB 的中点，F 是 AC 的中点，求证 EF ∥ BC',
];
for (const q of qs) {
  const t0 = Date.now();
  const r = proveSolid(q, SEM);
  console.log('\n### ' + q + `  ${Date.now()-t0}ms`);
  console.log(r.ok ? r.text : `【证不出】${r.reason || ''}`);
}
