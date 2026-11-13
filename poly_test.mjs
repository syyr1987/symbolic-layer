/**
 * poly.js 的验证 —— 通解能不能真的算出来。
 *
 * 验的不是「多项式加法写对了没有」，是那个更关键的问题：
 *   把边长换成符号之后，判据算出来的是不是零多项式。
 *   零多项式 = 对任意边长成立，这就是通解。
 *
 * 每个用例都带一个反例 —— 只验「能算出 0」不够，算什么都算 0 也能通过。
 * 反例证明的是「不该为零的时候它没为零」。
 */

import * as P from './poly.js';
import * as D from './field.js';
import { F } from './algebra_ops.js';

const { varOf, zero, constant, add, sub, mul, pow, str, isZeroP, subst } = P;

let pass = 0, fail = 0;
const eq = (name, got, want) => {
  const ok = String(got) === String(want);
  console.log(`  ${ok ? '✓' : '✗'} ${name}: ${got}${ok ? '' : '　期望 ' + want}`);
  ok ? pass++ : fail++;
};

const vars = ['a', 'b', 'h'];
const Z = () => zero(vars);
const A = varOf('a', vars);
const B = varOf('b', vars);
const H = varOf('h', vars);
const rat = (n, d = 1) => D.rat(F(n, d));

/** 点 = 三个多项式；向量运算全部在多项式环里 */
const V = (x, y, z) => [x, y, z];
const d = (u, v) => u.map((x, i) => sub(v[i], x));
const dot = (u, v) => add(add(mul(u[0], v[0]), mul(u[1], v[1])), mul(u[2], v[2]));
const cross = (u, v) => [
  sub(mul(u[1], v[2]), mul(u[2], v[1])),
  sub(mul(u[2], v[0]), mul(u[0], v[2])),
  sub(mul(u[0], v[1]), mul(u[1], v[0])),
];
const isZeroVec = w => w.every(isZeroP);
const sameDir = (u, v) => isZeroVec(cross(u, v));
const perp = (u, v) => isZeroP(dot(u, v));

console.log('--- 环运算 ---');
eq('a + a', str(add(A, A)), '2*a');
eq('a * a', str(mul(A, A)), 'a^2');
eq('a^2 - a^2', str(sub(mul(A, A), mul(A, A))), '0');
eq('(a+b)^2', str(pow(add(A, B), 2)), 'a^2 + 2*ab + b^2');
eq('a - b 非零', isZeroP(sub(A, B)), false);
eq('a - a 为零', isZeroP(sub(A, A)), true);
eq('零多项式乘任何东西还是零', str(mul(Z(), A)), '0');

// ─────────────────────────────────────────────
// 正方体，棱长 a
//   A(0,0,0) B(a,0,0) C(a,a,0) D(0,a,0) A1(0,0,a)
// ─────────────────────────────────────────────
console.log('\n--- 正方体（棱长 a）：判据应该恒成立 ---');
const cA = V(Z(), Z(), Z());
const cB = V(A, Z(), Z());
const cC = V(A, A, Z());
const cD = V(Z(), A, Z());
const cA1 = V(Z(), Z(), A);

eq('AC · BD　（面对角线互相垂直）', str(dot(d(cA, cC), d(cB, cD))), '0');
eq('AB ∥ DC　（对边平行）', sameDir(d(cA, cB), d(cD, cC)), true);
eq('AB ⊥ AD　（邻边垂直）', perp(d(cA, cB), d(cA, cD)), true);
eq('A1C · BD　（体对角线与底面对角线垂直）', str(dot(d(cA1, cC), d(cB, cD))), '0');

console.log('\n--- 同一个正方体，不该成立的必须不为零 ---');
eq('AC ⊥ A1B　（不垂直）', perp(d(cA, cC), d(cA1, cB)), false);
eq('AC · A1B 的值', str(dot(d(cA, cC), d(cA1, cB))), 'a^2');
eq('AB ∥ AD　（不平行）', sameDir(d(cA, cB), d(cA, cD)), false);

// ─────────────────────────────────────────────
// 长方体 a×b×c —— 通解应该带条件，不是恒等式
// ─────────────────────────────────────────────
console.log('\n--- 长方体（a×b）：通解带条件 ---');
const rA = V(Z(), Z(), Z());
const rB = V(A, Z(), Z());
const rC = V(A, B, Z());
const rD = V(Z(), B, Z());

const diag = dot(d(rA, rC), d(rB, rD));
eq('AC · BD 通解', str(diag), '-a^2 + b^2');
eq('  代入 a=b=1（正方形底面）', D.str(subst(diag, { a: rat(1), b: rat(1) })), '0');
eq('  代入 a=2,b=1', D.str(subst(diag, { a: rat(2), b: rat(1) })), '-3');
eq('  漏给变量必须报错', (() => {
  try { subst(diag, { a: rat(1) }); return '没报错'; } catch { return '报错'; }
})(), '报错');

// ─────────────────────────────────────────────
// 正四棱锥：底边 a、高 h
//   底面正方形，P 在中心正上方
// ─────────────────────────────────────────────
console.log('\n--- 正四棱锥（底边 a、高 h）---');
const half = constant(rat(1, 2), vars);
const pA = V(Z(), Z(), Z());
const pB = V(A, Z(), Z());
const pC = V(A, A, Z());
const pD = V(Z(), A, Z());
const pP = V(mul(half, A), mul(half, A), H);
const PO = d(V(mul(half, A), mul(half, A), Z()), pP);

eq('PO 通解', str(PO[2]), 'h');
eq('PO ⊥ AB　（高垂直底边）', perp(PO, d(pA, pB)), true);
eq('PO ⊥ AD　（高垂直另一条底边）', perp(PO, d(pA, pD)), true);
eq('PA ⊥ AB　（侧棱不垂直底边）', perp(d(pP, pA), d(pA, pB)), false);

console.log(`\n通过 ${pass}，失败 ${fail}`);
if (fail) process.exit(1);
