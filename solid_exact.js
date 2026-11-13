/**
 * 立体几何的精确向量运算。
 *
 * 为什么要有这一层：
 *   solid_prove.js 的判据原来用浮点 + 1e-9 容差。容差是「我算不准，所以允许差一点」。
 *   要去掉容差，唯一的办法是算得准 —— 坐标不能是 float。
 *   2D 的 geometry_exact.js 早就这么做了（field.js 的 a+b√n），3D 一直拖着用浮点。
 *   这一层补的就是 3D 那一半。
 *
 * 数域边界（和 field.js 一致，不夸大）：
 *   一个坐标系只能有一个 n。√2 和 √3 同时出现表示不了。
 *   正方体不需要根号 —— 坐标是整数，长度平方是有理数，整数域就够。
 *   底面菱形 ∠BAD = 60° 只需要 √3。
 *   真要两个根号同时出现，那是四次域，另一个量级的事，这里不做，也不假装能做。
 *
 * 双轨单逻辑：
 *   整数坐标走原生 number（快，精确）；
 *   带根号的坐标走 field 的 a+b√n（慢，精确）。
 *   判定函数只有一套，靠 addN / subN / mulN / isZeroN 做多态分发 ——
 *   不是两条路径，是两个数域跑同一套逻辑。
 *
 * 不猜：
 *   传浮点坐标会直接抛错。1.732 到底是不是 √3，只有调用者知道，这里不替它决定。
 *   要精确值就传字符串："√3"、"1/2√3"、"3/2"、"2"。
 *
 * 判相等用精确，比大小用近似 —— 这条边界和 geometry_exact.js 一样，不是妥协：
 *   相等问的是「是不是同一个数」，有确定答案；
 *   大小问的是「谁在前面」，两个数挨得足够近时，问的人自己也不知道要几位。
 */

import * as D from './field.js';
import { F } from './algebra_ops.js';

/** 这个模块用到的概念 —— 见 algebra_ops.js 里 CAPABILITY 的说明 */
export const CONCEPTS = ['点积', '叉积', '长度平方', '平行', '垂直', '数域'];

/* ---------------- 数：整数或 field 的 a+b√n ---------------- */

export const isF = x => typeof x === 'object' && x !== null && 'a' in x && 'b' in x && 'n' in x;

/**
 * 任意坐标分量 → 精确数。
 *   整数直接转有理数；字符串走 field 的 parse；浮点直接拒绝。
 */
export function toNum(x) {
  if (isF(x)) return x;
  if (typeof x === 'number') {
    if (!Number.isInteger(x)) {
      throw new Error(`坐标 ${x} 不是整数 —— 精确计算要传字符串（"√3"、"1/2√3"、"3/2"），这里不猜它是不是某个根号`);
    }
    return D.rat(F(x));
  }
  return D.parse(String(x));
}

/**
 * 这个值能不能用原生 number 算。
 *
 * 只有「整数」可以。字符串一律走 field —— 字符串表达的是精确值
 * （"√3"、"1/2√3"、"3/2"），即使 "3/2" 本身是分数也走 field：
 *   走原生 number 就要写 1.5，1.5 是浮点，浮点就回到容差那条老路。
 * 判据写成「不是整数就走 field」，而不是「是不是 field 对象就走 field」——
 * 后者会漏掉字符串：两个字符串相加会变成 '1/2' + '√3' 这种字符串拼接。
 */
const needF = x => isF(x) || typeof x === 'string' || (typeof x === 'number' && !Number.isInteger(x));

/** 近似值。只给 atan2 排序、比大小用，不给判定用。 */
export const toFloat = x => (typeof x === 'number' ? x : D.approx(toNum(x)));

export const addN = (x, y) => (needF(x) || needF(y) ? D.add(toNum(x), toNum(y)) : x + y);
export const subN = (x, y) => (needF(x) || needF(y) ? D.sub(toNum(x), toNum(y)) : x - y);
export const mulN = (x, y) => (needF(x) || needF(y) ? D.mul(toNum(x), toNum(y)) : x * y);

/** 判零。精确 —— 没有「接近 0」 */
export const isZeroN = x => (needF(x) ? D.isZero(toNum(x)) : x === 0);

/** 判相等。两边都精确，就是精确相等。 */
export const eqNum = (x, y) => (needF(x) || needF(y) ? isZeroN(subN(x, y)) : x === y);

/* ---------------- 三个向量运算 ---------------- */

export const vadd = (u, v) => [addN(u[0], v[0]), addN(u[1], v[1]), addN(u[2], v[2])];
export const vsub = (u, v) => [subN(u[0], v[0]), subN(u[1], v[1]), subN(u[2], v[2])];

export const vdot = (u, v) =>
  addN(addN(mulN(u[0], v[0]), mulN(u[1], v[1])), mulN(u[2], v[2]));

export const vcross = (u, v) => [
  subN(mulN(u[1], v[2]), mulN(u[2], v[1])),
  subN(mulN(u[2], v[0]), mulN(u[0], v[2])),
  subN(mulN(u[0], v[1]), mulN(u[1], v[0])),
];

export const isZeroVec = v => isZeroN(v[0]) && isZeroN(v[1]) && isZeroN(v[2]);

/** 长度的平方。比长度好用 —— 不用开方，永远在域里。 */
export const vlenSq = u => vdot(u, u);

/* ---------------- 三个判据 ---------------- */

/**
 * 平行：叉积为零向量。
 *   不用「点积除以模长」那套 —— 除一次就出根号，出根号就得带容差。
 *   叉积是齐次的，除不除模长不影响判零。
 */
export const sameDir = (u, v) => isZeroVec(vcross(u, v));

/** 垂直：点积为零。同样不需要归一化。 */
export const perp = (u, v) => isZeroN(vdot(u, v));

/** 等长：长度平方相等。不开方，所以还是精确的。 */
export const eqLen = (u, v) => eqNum(vlenSq(u), vlenSq(v));

/* ---------------- 点 ---------------- */

/** 造一个点。分量可以是整数、字符串（"√3"）、或 field 数。 */
export const P3 = (x, y, z) => [toNum(x), toNum(y), toNum(z)];

/** 点的方向向量：v - u */
export const dirOf = (u, v) => vsub(v, u);

/** 写成人话，调试用 */
/**
 * 转成可读字符串。整数原样，field 值化成 "√3"、"3/2" 这种。
 * 给「要把值写进事实文本」的地方用 —— sq 的第三参就是。
 */
export const strN = x => (isF(x) ? D.str(x) : String(x));

export const str3 = p => `(${p.map(strN).join(', ')})`;
