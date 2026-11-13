/* 从定义出发能不能真推一遍 —— 原型验证，先不动主引擎 */
import { parse, show, simp } from './calculus.js';

const binom = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - i + 1) / i; return Math.round(r); };

/** (a+b)^n 的二项式展开，返回 [[coef, aPow, bPow], ...] */
function expandPow(n) {
  const out = [];
  for (let k = 0; k <= n; k++) out.push([binom(n, k), n - k, k]);
  return out;
}

/** 把 [[coef,aPow,bPow]] 印成人话 */
function fmt(terms) {
  const parts = [];
  for (const [c, a, b] of terms) {
    if (c === 0) continue;
    const s = [];
    if (a) s.push(a === 1 ? 'x' : `x^${a}`);
    if (b) s.push(b === 1 ? 'h' : `h^${b}`);
    const body = s.length ? s.join('*') : '1';
    parts.push((c === 1 && s.length) ? body : `${c}*${body}`);
  }
  return parts.join(' + ') || '0';
}

function provePower(n) {
  console.log(`\n═══ 证明 (x^${n})' = ${n}*x^${n - 1} ═══\n`);
  console.log('  定义：f\'(x) = lim[h→0] (f(x+h) - f(x)) / h');
  console.log(`  代入：= lim[h→0] ((x+h)^${n} - x^${n}) / h`);

  // 第 1 步：二项式展开
  const ex = expandPow(n);
  console.log(`\n  【一】二项式展开 (x+h)^${n}`);
  console.log(`    = ${fmt(ex)}`);
  console.log(`      依据：二项式定理  C(${n},k)·x^(${n}-k)·h^k`);

  // 第 2 步：减掉 x^n
  console.log(`\n  【二】减去 x^${n}`);
  const ex2 = ex.filter(([, , b]) => b > 0);   // k=0 那项就是 x^n，减掉了
  console.log(`    = ${fmt(ex2)}`);
  console.log(`      依据：k=0 项就是 x^${n}，与减数相消`);

  // 第 3 步：除以 h
  console.log(`\n  【三】除以 h`);
  const ex3 = ex2.map(([c, a, b]) => [c, a, b - 1]);
  console.log(`    = ${fmt(ex3)}`);
  console.log(`      依据：h 的幂次各降一（h≠0 时可约）`);

  // 第 4 步：取极限 h→0
  console.log(`\n  【四】取极限 h→0`);
  const ex4 = ex3.filter(([, , b]) => b === 0);
  console.log(`    = ${fmt(ex4)}`);
  console.log(`      依据：含 h 的项全部趋于 0，只剩常数项`);

  console.log(`\n  ∴ (x^${n})' = ${fmt(ex4)}\n`);
}

provePower(2);
provePower(3);
