/** 精确数的印法：根号、π 的倍数、分数。
 *
 *  这个模块存在的理由：同一套「提出平方因子」的算法，在四个文件里各写了一遍。
 *    field.js      squareFree(n)    → { out, inner }
 *    quadratic.js  simplifyRad(n)   → { out, inner }   逐字相同
 *    school_solid.js  radStr(coef)  → "2sqrt(3)"
 *    school_trig.js   sqrtStr(v)    → "2sqrt(3)"       逐字相同
 *  四份实现的好处是各改各的互不影响，坏处是「√8 = 2√2」这条判据有四份拷贝 ——
 *  哪天要改成「根号里带分数时怎么印」，得改四遍，漏一处就出现两种写法。
 *
 *  所以这里只留一份地基 squareFree，其余全是它的包装。
 *  下面每个函数都遵守同一条判据：**能写成根号和分数的，就不写成小数。**
 *  小数只是它的近似值，不是它的答案。
 */

import { fmtNum, ratOf } from './solve.js';

/* ══════════ 一、地基 ══════════ */

export const gcdInt = (a, b) => (b ? gcdInt(b, a % b) : Math.abs(a));

/** 把 n 里的平方因子提到根号外面：8 → { out: 2, inner: 2 }，即 √8 = 2√2。
 *
 *  为什么要提：不提的话同一个数有无穷多种写法（√8、2√2、√32/2），
 *  既没法比大小，也没法判相等。提出来的过程是唯一的，所以写法也唯一。
 */
export function squareFree(n) {
  let out = 1, inner = Math.abs(n);
  for (let i = 2; i * i <= inner; i++) {
    while (inner % (i * i) === 0) { inner = inner / (i * i); out = out * i; }
  }
  return { out, inner };
}

/* ══════════ 二、带根号 ══════════ */

/** 数值印成带根号的形式：√3、2√2/3、sqrt(7)、sqrt(3)/2。
 *
 *  做法：先把 coef² 认成有理数 p/q，于是 coef = √(pq)/q，
 *  再从 √(pq) 里提出平方因子。这样 √48 出 4√3，而不是 sqrt(48)。
 *
 *  认不出有理数（比如 0.1234567）就退回 fmtNum —— 不是所有数都有根号写法，
 *  硬凑一个出来比给小数更误导。
 */
export function radStr(coef) {
  if (!isFinite(coef)) return String(coef);
  if (Math.abs(coef - Math.round(coef)) < 1e-10) return String(Math.round(coef));
  const r = ratOf(coef * coef, 4000);
  // 认不出根号就四位小数。不给更多位 —— 精确答案已经在别处给过了，
  //   这里只承担量级感，印得越长越像精确值。
  if (!r || r.n <= 0) return String(Number(coef.toFixed(4)));

  // coef = ±√(n/d) = ±√(n·d)/d
  const { out, inner } = squareFree(Math.abs(r.n) * r.d);
  let den = r.d;
  const g = gcdInt(out, den);
  const o = out / g;
  den /= g;

  const sign = coef < 0 ? '-' : '';
  if (inner === 1) return den === 1 ? `${sign}${o}` : `${sign}${o}/${den}`;
  const head = o === 1 ? '' : String(o);
  return den === 1 ? `${sign}${head}sqrt(${inner})` : `${sign}${head}sqrt(${inner})/${den}`;
}

/* ══════════ 三、带 π ══════════ */

/** 系数 × π 印成人话：π、(4/3)π、-2π。
 *
 *  立体几何和三角的答案天生带 π，折成小数就把「这是 π 的倍数」这条信息扔了 ——
 *  和「特殊角要写 π/6 不写 0.5236」是同一条判据。
 */
export function piStr(coef) {
  if (Math.abs(coef) < 1e-12) return '0';
  const r = ratOf(coef, 360);
  if (!r) return `${fmtNum(coef)}π`;
  const { n, d } = r;
  const sign = n < 0 ? '-' : '';
  const an = Math.abs(n);
  if (d === 1) return an === 1 ? `${sign}π` : `${sign}${an}π`;
  // 分数系数加括号：(4/3)π 不会被读成 4/(3π)
  return `${sign}(${an}/${d})π`;
}

/** 系数 × π，系数本身可能带根号。
 *
 *  外接球体积是 (4/3)·π·R³，而 R 往往带根号（正方体 R = √3a/2），
 *  于是 R³ 也带根号 —— 这时候 piStr 认不出有理数，会退化成 fmtNum 的长小数。
 *  例：正方体棱长 3 的外接球体积，系数是 81√3/2，piStr 印成 70.1481…π。
 *
 *  判据用严格容差而不是 ratOf —— ratOf 的分母上限是 360，逼近一个无理数时
 *  可能返回一个分母很大的近似分数（70.148 凑成 25253/360），那个分数比根号难懂得多。
 */
export function piCoefStr(coef) {
  if (Math.abs(coef) < 1e-12) return '0';
  const k = coef * 360;
  if (Math.abs(k - Math.round(k)) < 1e-9) return piStr(coef);
  return `(${radStr(coef)})π`;
}

/* ══════════ 四、通用降级 ══════════ */

/** 数值印成精确形式，逐级降：
 *    ① 整数
 *    ② extraTable（调用方给的专属表，比如三角的特殊角值）
 *    ③ 有理数（0.96 → 24/25）
 *    ④ 根号（2.6458 → sqrt(7)）
 *    ⑤ 四位小数
 *
 *  ③ 在 ④ 前面是有讲究的：sqrt(7) 的小数近似也可能凑出一个分母很大的分数
 *  （0.9999… 凑成 9999/10000），那个分数比根号难懂得多。
 *  先认有理数，等于先排除「这本来就是两个整数相除」这种情况。
 */
export function exactStr(v, extraTable) {
  if (!isFinite(v)) return String(v);
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v));
  if (extraTable) {
    for (const [k, s] of extraTable) if (Math.abs(v - k) < 1e-9) return s;
  }
  const r = ratOf(v, 100);
  if (r && r.d !== 1) return `${r.n}/${r.d}`;
  return radStr(v);
}
