import { fieldToR } from './sememe_calc.js';
import { rToNum, rStr } from './school_trig.js';
import { num, F, str } from './field.js';

let pass = 0, fail = 0;
const ok = (n, c, e = '') => { console.log(`  ${c ? '✓' : '✗'} ${n}${e ? '  ' + e : ''}`); c ? pass++ : fail++; };

const cases = [
  [num(F(3), F(0), 1), 3, '整数 3'],
  [num(F(1, 2), F(0), 1), 0.5, '分数 1/2'],
  [num(F(0), F(1), 2), Math.SQRT2, '√2'],
  [num(F(0), F(1, 2), 2), Math.SQRT1_2, '√2/2'],
  [num(F(0), F(1, 3), 3), Math.sqrt(3) / 3, '√3/3'],
  [num(F(3), F(2), 2), 3 + 2 * Math.SQRT2, '3+2√2'],
  [num(F(-1, 2), F(0), 1), -0.5, '-1/2'],
];
for (const [x, want, name] of cases) {
  const r = fieldToR(x);
  const got = rToNum(r);
  ok(name, r && Math.abs(got - want) < 1e-12, `${str(x)} → ${rStr(r)} = ${got}`);
}
console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
