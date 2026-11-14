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
import * as P from './poly.js';
import * as PF from './poly_field.js';
import { F } from './algebra_ops.js';

/** 这个模块用到的概念 —— 见 algebra_ops.js 里 CAPABILITY 的说明 */
export const CONCEPTS = ['点积', '叉积', '长度平方', '平行', '垂直', '数域'];

/* ---------------- 数：整数或 field 的 a+b√n ---------------- */

/**
 * field 的数：{ a: F, b: F, n }。
 *
 * 必须看 a 的结构才能和 poly_field 的数区分开 —— 两者都是 {a, b, n}，
 *   只看这三个键会把 PF 认成 F，然后 D.add 拿多项式的 a 当有理数用，
 *   算出来是 NaN 或者一个沉默的错值。
 *   F 是 {n, d}（分子分母），poly 是 {vars, terms}（变量表和项表）。
 */
export const isF = x => typeof x === 'object' && x !== null && 'a' in x && 'b' in x && 'n' in x
  && typeof x.a === 'object' && x.a !== null && 'n' in x.a && 'd' in x.a;

/** poly_field 的数：{ a: poly, b: poly, n }。符号系数 + 根号。 */
export const isPF = x => typeof x === 'object' && x !== null && 'a' in x && 'b' in x && 'n' in x
  && typeof x.a === 'object' && x.a !== null && 'terms' in x.a;

/**
 * 任意坐标分量 → 精确数。
 *   整数直接转有理数；字符串走 field 的 parse；浮点直接拒绝。
 */
export function toNum(x) {
  if (isF(x)) return x;
  if (isPF(x)) throw new Error('这是符号数（多项式），不能当数值用 —— 要数值先 subst 代入');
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
const needF = x => isF(x) || isPF(x) || typeof x === 'string' || (typeof x === 'number' && !Number.isInteger(x));

/** 把任意值提升成 poly_field 的数 —— 一旦有一个操作数是符号，整条运算就进符号域。 */
export function toPF(x) {
  if (isPF(x)) return x;
  return { a: P.constant(toNum(x), []), b: P.zero([]), n: 1 };
}

/**
 * 近似值。只给 atan2 排序、比大小用，不给判定用。
 *
 * 符号数没有确定的近似值 —— 但环序排序只关心顺序，不关心具体多少。
 *   把所有变量都代 1，得到一个和真实几何同序的代表值。
 *   这是排序，不是判定：判定走 isZeroN，那里不接受近似。
 */
export const toFloat = x => {
  if (typeof x === 'number') return x;
  if (isPF(x)) {
    const vars = x.a.vars || [];
    const env = Object.fromEntries(vars.map(v => [v, D.rat(F(1))]));
    return D.approx(PF.subst(x, env));
  }
  return D.approx(toNum(x));
};

export const addN = (x, y) => {
  if (isPF(x) || isPF(y)) return PF.add(toPF(x), toPF(y));
  if (needF(x) || needF(y)) return D.add(toNum(x), toNum(y));
  return x + y;
};

export const subN = (x, y) => {
  if (isPF(x) || isPF(y)) return PF.sub(toPF(x), toPF(y));
  if (needF(x) || needF(y)) return D.sub(toNum(x), toNum(y));
  return x - y;
};

export const mulN = (x, y) => {
  if (isPF(x) || isPF(y)) return PF.mul(toPF(x), toPF(y));
  if (needF(x) || needF(y)) return D.mul(toNum(x), toNum(y));
  return x * y;
};

/** 判零。精确 —— 没有「接近 0」。符号数判零就是「系数全零」。 */
export const isZeroN = x => {
  if (isPF(x)) return PF.isZero(x);
  return needF(x) ? D.isZero(toNum(x)) : x === 0;
};

/** 判相等。两边都精确，就是精确相等。 */
export const eqNum = (x, y) => {
  if (isPF(x) || isPF(y)) return PF.eq(toPF(x), toPF(y));
  return needF(x) || needF(y) ? isZeroN(subN(x, y)) : x === y;
};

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
export const strN = x => (isF(x) ? D.str(x) : isPF(x) ? PF.str(x) : String(x));

export const str3 = p => `(${p.map(strN).join(', ')})`;
