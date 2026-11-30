import { proveSolid } from './solid_prove.js';

const QS = [
  '在正方体 ABCD-A1B1C1D1 中，E 为棱 BB1 的中点，求异面直线 AE 与 CD1 所成角',
  '在正方体 ABCD-A1B1C1D1 中，求直线 AB1 与 BC1 所成角',
  '在四棱锥 P-ABCD 中，E 为 PA 的中点，求 BE 与 PC 所成角',
];
for (const q of QS) {
  const r = proveSolid(q, {});
  console.log(`题: ${q.slice(0, 40)}...`);
  console.log(`  ok=${r.ok} kind=${r.kind}`);
  console.log(`  ${r.text || r.reason}`);
  console.log('');
}
