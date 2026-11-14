/**
 * poly_field.js 的验证 —— 菱形底能不能出通解。
 *
 * 这一层存在的唯一理由：菱形 ABCD（∠BAD = 60°，边长 a）的坐标是
 * (3a/2, a√3/2) —— 符号和根号在同一个数里。poly.js 装不下，field.js 也装不下。
 *
 * 关键用例是 AC ⊥ BD：菱形对角线互相垂直，对任意边长成立。
 * 算出来必须是零多项式，不是「代入 a=1 之后恰好为零」。
 */

import * as PF from './poly_field.js';
import * as P from './poly.js';
import * as D from './field.js';
import { F } from './algebra_ops.js';

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const ok = String(got) === String(want);
  console.log(`  ${ok ? '✓' : '✗'} ${name}: ${got}${ok ? '' : '　期望 ' + want}`);
  ok ? pass++ : fail++;
};

const vars = ['a', 'h'];
const rat = (n, d = 1) => D.rat(F(n, d));
const Z = () => PF.zero(vars);
const A = PF.varPF('a', vars);
const H = PF.varPF('h', vars);
const k = (n, d = 1) => PF.constPF(rat(n, d), vars);
/** a·√n */
const aRad = n => PF.symRad('a', n, vars);
/** (c)·a·√n */
const caRad = (c, d, n) => PF.scale(aRad(n), rat(c, d));

const V = (x, y, z) => [x, y, z];
const d = (u, v) => u.map((x, i) => PF.sub(v[i], x));
const dot = (u, v) => PF.add(PF.add(PF.mul(u[0], v[0]), PF.mul(u[1], v[1])), PF.mul(u[2], v[2]));
const cross = (u, v) => [
  PF.sub(PF.mul(u[1], v[2]), PF.mul(u[2], v[1])),
  PF.sub(PF.mul(u[2], v[0]), PF.mul(u[0], v[2])),
  PF.sub(PF.mul(u[0], v[1]), PF.mul(u[1], v[0])),
];
const isZeroVec = w => w.every(PF.isZero);
const perp = (u, v) => PF.isZero(dot(u, v));
const sameDir = (u, v) => isZeroVec(cross(u, v));

console.log('--- 显示 ---');
eq('a√3/2', PF.str(caRad(1, 2, 3)), '1/2*a*√3');
eq('0', PF.str(Z()), '0');
eq('a', PF.str(A), 'a');
eq('√3', PF.str(PF.radPF(3, vars)), '√3');
eq('a + √3', PF.str(PF.add(A, PF.radPF(3, vars))), 'a + √3');
eq('a - √3', PF.str(PF.sub(A, PF.radPF(3, vars))), 'a - √3');

console.log('\n--- 扩域运算 ---');
eq('√3 · √3 = 3', PF.str(PF.mul(PF.radPF(3, vars), PF.radPF(3, vars))), '3');
eq('(a√3)² = 3a²', PF.str(PF.mul(aRad(3), aRad(3))), '3*a^2');
eq('a√3 + a√3 = 2a√3', PF.str(PF.add(aRad(3), aRad(3))), '2*a*√3');
eq('a√3 - a√3 = 0', PF.str(PF.sub(aRad(3), aRad(3))), '0');
eq('√2 和 √3 相加要报错', (() => {
  try { PF.add(PF.radPF(2, vars), PF.radPF(3, vars)); return '没报错'; } catch { return '报错'; }
})(), '报错');

// ─────────────────────────────────────────────
// 菱形 ABCD，∠BAD = 60°，边长 a，P 在中心正上方 h
//   A(0,0,0)  B(a,0,0)  C(3a/2, a√3/2, 0)  D(a/2, a√3/2, 0)
//   O(3a/4, a√3/4, 0)   P(3a/4, a√3/4, h)
// ─────────────────────────────────────────────
console.log('\n--- 菱形底四棱锥（∠BAD=60°，边长 a，高 h）---');
const rA = V(Z(), Z(), Z());
const rB = V(A, Z(), Z());
const rC = V(PF.mul(k(3, 2), A), caRad(1, 2, 3), Z());
const rD = V(PF.mul(k(1, 2), A), caRad(1, 2, 3), Z());
const rO = V(PF.mul(k(3, 4), A), caRad(1, 4, 3), Z());
const rP = V(PF.mul(k(3, 4), A), caRad(1, 4, 3), H);

eq('C 点 x 坐标', PF.str(rC[0]), '3/2*a');
eq('C 点 y 坐标', PF.str(rC[1]), '1/2*a*√3');

const AC = d(rA, rC), BD = d(rB, rD);
const AB = d(rA, rB), BC = d(rB, rC), DC = d(rD, rC);
const PO = d(rO, rP);

eq('AC · BD　（菱形对角线垂直，通解）', PF.str(dot(AC, BD)), '0');
eq('AC 是零向量？', isZeroVec(AC), false);
eq('AB ∥ DC　（对边平行）', sameDir(AB, DC), true);
eq('AB ⊥ BC　（相邻边不垂直）', perp(AB, BC), false);
eq('AB · BC 的值', PF.str(dot(AB, BC)), '1/2*a^2');

eq('PO 通解', PF.str(PO[2]), 'h');
eq('PO ⊥ AB　（高垂直底边）', perp(PO, AB), true);
eq('PO ⊥ AD　（高垂直另一条底边）', perp(PO, d(rA, rD)), true);
eq('PA ⊥ AB　（侧棱不垂直底边）', perp(d(rP, rA), AB), false);

console.log('\n--- 代入数值（通解之后的可选步骤）---');
const diag = dot(AC, BD);
eq('  对角线点积代入 a=1', D.str(PF.subst(diag, { a: rat(1) })), '0');
eq('  AB·BC 代入 a=1', D.str(PF.subst(dot(AB, BC), { a: rat(1) })), '1/2');
eq('  AB·BC 代入 a=2', D.str(PF.subst(dot(AB, BC), { a: rat(2) })), '2');
eq('  PO 代入 h=2', D.str(PF.subst(PO[2], { h: rat(2) })), '2');

console.log(`\n通过 ${pass}，失败 ${fail}`);
if (fail) process.exit(1);
