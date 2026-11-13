import { askSolid } from './school_solid.js';
const qs = [
  '正方体ABCD-A1B1C1D1中，证明AC1垂直于平面BDA1',
  '求证：A1B1⊥AD',
  '证明平面AB1D1平行于平面BC1D',
  '正方体ABCD-A1B1C1D1中，求证：BD1⊥平面AB1C',
];
for (const q of qs) {
  const r = askSolid(q);
  console.log(`【${q}】`);
  console.log(r.ok ? r.text.split('\n').slice(0,4).join('\n') : `  ✗ ${r.reason}`);
  console.log('');
}
