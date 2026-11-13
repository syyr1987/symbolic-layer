import fs from 'fs';
import { proveSolid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const qs = [
  '正方体 ABCD-A1B1C1D1，求证 平面 A1B1C1D1 ∥ 平面 ABCD',
  '正方体 ABCD-A1B1C1D1，求证 平面 ABB1A1 ∥ 平面 CDD1C1',
  '正方体 ABCD-A1B1C1D1，求证 平面 ACC1A1 ⊥ 平面 BB1D1D',
  '长方体 ABCD-A1B1C1D1，求证 平面 A1B1C1D1 ∥ 平面 ABCD',
];
for (const q of qs) {
  const t0 = Date.now();
  const r = proveSolid(q, SEM);
  console.log('\n### ' + q + `  ${Date.now()-t0}ms`);
  console.log(r.ok ? r.text : `【证不出】${r.reason || ''}`);
}
