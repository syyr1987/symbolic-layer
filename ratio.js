// 小数不是新数，是整数除以 base 的幂。
//
//   0.5   就是 5 ÷ 10
//   12.34 就是 1234 ÷ 100
//
// 所以小数点不是特殊符号，是负指数位的写法：
//   12.34 = 1×10¹ + 2×10⁰ + 3×10⁻¹ + 4×10⁻²
// 二进制里 0.1 就是 1/2 —— 同一个规则，换了个基数。
//
// 于是「小数」这个概念消失了：它只是分数的一种写法，
//   而分数是两个整数之比。整数怎么算，arithmetic_ops 已经解决了。
//
// 顺带解释了浮点误差：0.1 在二进制里除不尽（1/10 = 0.0001100110011…循环），
//   所以计算机存不下精确的 0.1。这里用分数，没有这个问题。

import * as A from './arithmetic_ops.js';

const { num, str: nstr, add, mul, divmod, abs, neg, isZero, cmp, fromValue } = A;

const ONE = base => num('1', base);
const ZERO = base => num('0', base);

/** base 的 k 次方。乘法的重复，不是查表 */
function powBase(base, k) {
  let r = ONE(base);
  const b = fromValue(base, base);
  for (let i = 0; i < k; i++) r = mul(r, b);
  return r;
}

/** 最大公约数。欧几里得 —— 除法是重复减法，arithmetic_ops 里已经有了 */
function gcd(a, b) {
  let x = abs(a), y = abs(b);
  let guard = 0;
  while (!isZero(y) && guard++ < 10000) {
    const r = abs(divmod(x, y).r);
    x = y;
    y = r;
  }
  return x;
}

/** 约分。分数必须是最简形式，否则 2/4 和 1/2 会被当成两个不同的东西 */
function reduce(r) {
  const { n, d, base } = r;
  if (isZero(n)) return { n: ZERO(base), d: ONE(base), base };
  const g = gcd(n, d);
  const one = ONE(base);
  if (A.eq(g, one)) return { n, d, base };
  return { n: divmod(n, g).qn, d: divmod(d, g).qn, base };
}

/* ---------------- 解析：小数 → 分数 ---------------- */

/**
 * "12.34" → 1234/100 → 617/50
 * 小数点右边的位数，就是分母上 base 的几次方。
 */
export function parse(s, base = 10) {
  let t = String(s).trim().toUpperCase();
  let negv = false;
  if (t[0] === '-') { negv = true; t = t.slice(1); }
  else if (t[0] === '+') t = t.slice(1);
  if (t.includes('/')) {
    // 直接写成分数也行：3/4
    const [a, b] = t.split('/');
    const r = reduce({ n: num(a, base), d: num(b, base), base });
    return negv ? { n: neg(r.n), d: r.d, base } : r;
  }
  const parts = t.split('.');
  if (parts.length > 2) throw new Error(`「${s}」里不止一个小数点`);
  const ip = parts[0] || '0';
  const fp = parts[1] || '';
  const n = num(ip + fp, base);
  const d = powBase(base, fp.length);
  const r = reduce({ n, d, base });
  return negv ? { n: neg(r.n), d: r.d, base } : r;
}

/* ---------------- 输出：分数 → 小数 ---------------- */

/**
 * 分母是 base 的幂，就写成小数；不是，就写成分数。
 *   1/2 写成 0.5，1/3 写不成有限小数 —— 那就老实写 1/3。
 *   这不是「算不出来」，是十进制根本写不下它。
 */
export function str(r, base = 10) {
  const { n, d } = r;
  if (isZero(n)) return '0';
  const sign = n.neg ? '-' : '';
  const N = abs(n), D = abs(d);
  const one = ONE(base);
  const b = fromValue(base, base);

  // 先问一句：这个分母能不能扩成 base 的幂？
  //   能 → 有有限小数写法（1/5 扩成 2/10，就是 0.2）
  //   不能 → 这个进制根本写不下它（1/3 在十进制里永远写不完）
  // 判据是「分母的质因数是否都在 base 的质因数里」，用 gcd 反复除就能验完。
  let d2 = D, guard = 0;
  while (!A.eq(d2, one) && guard++ < 200) {
    const g = gcd(d2, b);
    if (A.eq(g, one)) return `${sign}${nstr(N)}/${nstr(D)}`;
    d2 = divmod(d2, g).qn;
  }

  // 找最小的 k 使 D 整除 base^k。找到了，分子分母同乘 base^k/D，
  //   就变成「一个整数 ÷ base^k」—— 小数点往前挪 k 位，就是答案。
  let k = 0, pw = one;
  while (k <= 128) {
    const dm = divmod(pw, D);
    if (isZero(dm.r)) {
      const scaled = mul(N, dm.qn);
      let ds = nstr(scaled);
      while (ds.length <= k) ds = '0' + ds;
      const ip = ds.slice(0, ds.length - k) || '0';
      const fp = k > 0 ? ds.slice(ds.length - k) : '';
      return sign + ip + (fp ? '.' + fp : '');
    }
    pw = mul(pw, b);
    k++;
  }
  return `${sign}${nstr(N)}/${nstr(D)}`;
}

/* ---------------- 运算：全是整数运算 ---------------- */

export const addR = (a, b) => reduce({ n: add(mul(a.n, b.d), mul(b.n, a.d)), d: mul(a.d, b.d), base: a.base });
export const subR = (a, b) => reduce({ n: add(mul(a.n, b.d), neg(mul(b.n, a.d))), d: mul(a.d, b.d), base: a.base });
export const mulR = (a, b) => reduce({ n: mul(a.n, b.n), d: mul(a.d, b.d), base: a.base });
export function divR(a, b) {
  if (isZero(b.n)) throw new Error('不能除以 0');
  return reduce({ n: mul(a.n, b.d), d: mul(a.d, b.n), base: a.base });
}
export const eqR = (a, b) => A.eq(mul(a.n, b.d), mul(b.n, a.d));
export const negR = r => ({ n: neg(r.n), d: r.d, base: r.base });

/* ---------------- 说给人听 ---------------- */

export function explainFrac(expr, base = 10) {
  const m = String(expr).replace(/\s+/g, '').match(/^(-?[\dA-Z.]+)\s*([+\-×÷*/])\s*(-?[\dA-Z.]+)$/);
  if (!m) throw new Error(`「${expr}」不是一个二元算式`);
  const [, as, op, bs] = m;
  const a = parse(as, base), b = parse(bs, base);
  const pick = { '+': addR, '-': subR, '×': mulR, '*': mulR, '÷': divR, '/': divR }[op];
  if (!pick) throw new Error(`不认识的运算符「${op}」`);
  const r = pick(a, b);
  const show = x => {
    const s = str(x, base);
    return s.includes('/') ? `${s}（写不成有限小数，因为分母里有 ${base} 除不尽的因数）` : s;
  };
  return [
    `${as} ${op} ${bs}   （${base} 进制）`,
    '',
    `  ${as} = ${nstr(a.n)}/${nstr(a.d)}${as.includes('.') ? `   （小数点右边 ${as.split('.')[1].length} 位 → 分母是 ${base} 的 ${as.split('.')[1].length} 次方）` : ''}`,
    `  ${bs} = ${nstr(b.n)}/${nstr(b.d)}${bs.includes('.') ? `   （小数点右边 ${bs.split('.')[1].length} 位 → 分母是 ${base} 的 ${bs.split('.')[1].length} 次方）` : ''}`,
    '',
    `  按整数算：分子 ${nstr(a.n)}·${nstr(b.d)} ${op} ${nstr(b.n)}·${nstr(a.d)}，分母 ${nstr(a.d)}·${nstr(b.d)}`,
    `  → ${nstr(r.n)}/${nstr(r.d)}`,
    `  → ${show(r)}`,
  ].join('\n');
}
