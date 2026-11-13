import fs from 'node:fs';
import { proveSolid } from './solid_prove.js';
import { harvestSolid, formatProposal, formatGapReport } from './rsi.js';

const sememes = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;

const CASES = [
  '三棱锥 P-ABC 中，E、F 分别是 AB、AC 的中点，求证 EF ∥ 平面 PBC',
  '四棱锥 P-ABCD 中，PA ⊥ 平面 ABCD，E、F 分别是 AB、AD 的中点，求证 EF ∥ 平面 PBD',
  '正方体 ABCD-A1B1C1D1 中，求证 AC ⊥ 平面 BB1D1D',
  '正方体 ABCD-A1B1C1D1 中，求证 AC1 ⊥ 平面 A1BD',
];

for (const text of CASES) {
  console.log('\n' + '='.repeat(70));
  console.log(text);
  console.log('='.repeat(70));
  const t0 = Date.now();
  const res = proveSolid(text, sememes, { maxDepth: 8 });
  const ms = Date.now() - t0;
  if (res.ok) {
    console.log(res.text);
    console.log(`\n[${ms}ms  ${res.steps.length} 步]`);
    const cands = harvestSolid(res);
    if (cands.length) console.log(formatProposal(cands));
    else console.log('\n这次证明全走义原库里已有的定理，没有需要沉淀的新东西。');
  } else {
    console.log(formatGapReport(res));
    console.log(`\n[${ms}ms]`);
  }
}
