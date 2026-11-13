import fs from 'fs';
import { proveSolid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;

const qs = [
  '正方体 ABCD-A1B1C1D1 中，求证 AC ⊥ 平面 BB1D1D',
  '正方体 ABCD-A1B1C1D1，证明 A1C1 ⊥ 平面 BB1D1D',
  '正方体 ABCD-A1B1C1D1，求证 AB ∥ 平面 A1B1C1D1',
  '正方体 ABCD-A1B1C1D1，求证 平面 ABB1A1 ⊥ 平面 ABCD',
  '正方体 ABCD-A1B1C1D1，求证 AC ⊥ BD',
  '正方体 ABCD-A1B1C1D1，求证 AA1 ∥ CC1',
  '正方体 ABCD-A1B1C1D1，求证 AC ⊥ 平面 ABB1A1',
  '长方体 ABCD-A1B1C1D1，求证 AC ⊥ BD',
];
for (const q of qs) {
  const r = proveSolid(q, SEM);
  console.log('\n### ' + q);
  console.log(r.ok ? r.text : (r.refuted ? `【不成立】${r.why}` : `【证不出】${r.reason || '知识网络连不出这条链'}`));
}
