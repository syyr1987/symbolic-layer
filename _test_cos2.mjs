import { P, cos2ByPoints, angEqByCos2, resolveThirdSq, lenSq, psub } from './geometry_exact.js';
import { str, eq, rat, F, div } from './field.js';

const R = n => rat(F(n));
let pass = 0, fail = 0;
const chk = (n, ok, x = '') => { if (ok) { pass++; console.log(`  ✓ ${n}${x ? '  ' + x : ''}`); } else { fail++; console.log(`  ✗ ${n}${x ? '  ' + x : ''}`); } };
const sq = (X, Y) => lenSq(psub(X, Y));

console.log('── 三个点直接算 ──');
const A = P(0, 0), B = P(3, 4), C = P(3, 0);          // 3-4-5
chk('3-4-5  sqAB=25 sqBC=16 sqAC=9', str(sq(A, B)) === '25' && str(sq(B, C)) === '16' && str(sq(A, C)) === '9');
chk('cos²∠ABC = 16/25', str(cos2ByPoints(A, B, C)) === '16/25', str(cos2ByPoints(A, B, C)));
chk('cos²∠BAC = 9/25', str(cos2ByPoints(B, A, C)) === '9/25', str(cos2ByPoints(B, A, C)));
chk('cos²∠BCA = 0（直角）', str(cos2ByPoints(B, C, A)) === '0', str(cos2ByPoints(B, C, A)));

console.log('\n── 等腰：顶点 A(5,4)，底 B(0,0) C(10,0) ──');
const A2 = P(5, 4), B2 = P(0, 0), C2 = P(10, 0);
chk('AB²=AC²', eq(sq(A2, B2), sq(A2, C2)), `${str(sq(A2, B2))} vs ${str(sq(A2, C2))}`);
chk('⟹ ∠B=∠C', angEqByCos2(A2, B2, C2, A2, C2, B2),
  `cos²∠B=${str(cos2ByPoints(A2, B2, C2))} cos²∠C=${str(cos2ByPoints(A2, C2, B2))}`);
const C3 = P(11, 0);
chk('非等腰 ⟹ ∠B≠∠C', !angEqByCos2(A2, B2, C2, A2, C3, B2), `cos²∠C'=${str(cos2ByPoints(A2, C3, B2))}`);

console.log('\n── 反解：sqAB=25 sqBC=16 cos²=16/25 ──');
const roots = resolveThirdSq(R(25), R(16), div(R(16), R(25)));
chk('两个根 {9, 73}', roots.map(x => str(x)).sort((a, b) => Number(a) - Number(b)).join(',') === '9,73',
  roots.map(x => str(x)).join(' 或 '));
chk('根 9 代回去，cos² 仍是 16/25', str(cos2ByPoints(P(0, 0), P(3, 4), P(3, 0))) === '16/25');

console.log(`\n${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
