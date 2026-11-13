import { createReasoner } from './reason.js';
const R = createReasoner();

const CASES = [
  ['他打了球', 'beat|打', 'SportTool|运动器材'],
  ['他打了水', 'TakeOutOfWater|捞起', 'water|水'],
  ['他打了人', 'beat|打', 'homo_sapiens|人'],
  ['他打了一封信', 'compile|编辑', 'letter|信件'],
  ['他打了电话', 'send|发送', 'symbol|符号'],
  ['他打了鱼', 'catch|捉住', 'fish|鱼'],
  ['他打了柴', 'gather|采集', 'tree|树'],
  ['他打了井', 'dig|挖掘', 'part|部件'],
];

let pass = 0, fail = 0;
for (const [s, wantV, wantO] of CASES) {
  const e = R.judgeEvent(s);
  const v = e ? e.V : null;
  const o = e ? (e.parts.patient && e.parts.patient.id) : null;
  const ok = v === wantV && o === wantO;
  console.log(`${ok ? '✓' : '✗'} ${s}  →  ${v || 'null'} + ${o || 'null'}`);
  if (!ok) console.log(`    期望 ${wantV} + ${wantO}`);
  ok ? pass++ : fail++;
}
console.log(`\n${pass} 过 / ${fail} 挂`);
