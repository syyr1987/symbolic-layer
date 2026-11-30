// 几何要精确，算数得先能表示无理数。
//
// 上一轮菱形判不出来，我查完说「是测试坐标写了 1.732，√3 的截断值」——
//   这话对，但把问题推给了用户：用这个系统的人，凭什么要先知道该写多少位小数？
//
// 容差 EPS 是「我算不准，所以允许差一点」。
//   要让容差消失，唯一的办法是算得准。算得准的前提是：坐标不能是 float。
//
// 可坐标常常是无理数（√3、√2），arithmetic_ops 只有有理数。差的就是这一层。
//
// 数 = a + b√n
//   a, b 是有理数（分子/分母整数对，走 algebra_ops 的 F）
//   n 是无平方因子的正整数；n = 1 表示「没有根号」，这时 b 恒为 0
//
// 加：(a1+a2) + (b1+b2)√n
// 乘：(a1+b1√n)(a2+b2√n) = (a1a2 + b1b2·n) + (a1b2 + a2b1)√n
// 除：上下同乘 (a2-b2√n)，分母变成 a2² - b2²·n（有理数）
// 判零：a = 0 且 b = 0        ← 精确，不是「接近 0」
//
// 边界（诚实说）：一个坐标系只能有一个 n。
//   √2 和 √3 同时出现就表示不了 —— 那要四次域 a+b√2+c√3+d√6，另一个量级。
//   这里不做，也不假装能做。

import { F, fStr } from './algebra_ops.js';
import { squareFree } from './exact_num.js';

const F0 = F(0), F1 = F(1);
const addF = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const subF = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const mulF = (a, b) => F(a.n * b.n, a.d * b.d);
const divF = (a, b) => (b.n === 0 ? (() => { throw new Error('不能除以 0'); })() : F(a.n * b.d, a.d * b.n));
const negF = a => F(-a.n, a.d);
const isZeroF = a => a.n === 0;

/** 整数平方根，开不尽返回 null */
function intSqrt(n) {
  if (n < 0) return null;
  let lo = 0, hi = n;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (mid * mid === n) return mid;
    if (mid * mid < n) lo = mid + 1; else hi = mid - 1;
  }
  return null;
}

// 去平方因子这件事原来在这里有一份、quadratic.js 有一份、school_solid.js 和
//   school_trig.js 又各写了一份。四份一模一样，改一处漏三处。
//   现在统一在 exact_num.js，这里只 re-export 保持对外接口不变。
export { squareFree } from './exact_num.js';

/** 有理数 → 域里的数（n = 1，无根号） */
/** 这个模块用到的概念 —— 见 algebra_ops.js 里的说明 */
export const CONCEPTS = ['数域', '根号', '有理化', '无理数', '有理数'];

export function rat(v) {
  return { a: v, b: F0, n: 1 };
}

/**
 * a + b√n。n 会先化简：√8 = 2√2，所以 1·√8 会变成 2·√2。
 * 化简是为了「同一个数只有一种写法」—— 否则判相等就没意义了。
 */
export function num(a, b = F0, n = 1) {
  if (isZeroF(b)) return { a, b: F0, n: 1 };
  const { out, inner } = squareFree(n);
  const nb = mulF(b, F(out));
  // 根号被完全提出（√4 = 2、√9 = 3）时，inner 是 1 —— 这时已经**没有根号**了。
  //   不折进整数部分的话会得到 0 + 2√1 这种表示：数值看着对，但它和真正的 2
  //   相加时会被 align 当成「2√n」去对齐，变成 2 + 2√n。那不是印法问题，是数值错。
  if (inner === 1) return { a: addF(a, nb), b: F0, n: 1 };
  return { a, b: nb, n: inner };
}

/** 纯根号：√n */
export function rad(n) {
  const { out, inner } = squareFree(n);
  return num(F0, F(out), inner);
}

export const ZERO = rat(F0);
export const ONE = rat(F1);

/**
 * 把两个数拉到同一个域里。
 *   有理数是「无根号」的，它能进任何域 —— 2 在 √3 域里就是 2 + 0√3。
 *   只有两个不同的根号（√2 和 √3）才真的进不去，那要四次域，这里不做。
 */
function align(x, y) {
  if (x.n === y.n) return [x, y];
  if (x.n === 1) return [{ a: x.a, b: F0, n: y.n }, y];
  if (y.n === 1) return [x, { a: y.a, b: F0, n: x.n }];
  throw new Error(`不同的域：√${x.n} 和 √${y.n} 不能直接算 —— 一个坐标系只能有一个 n`);
}
const sameField = (x, y) => align(x, y);

export function add(x0, y0) {
  const [x, y] = align(x0, y0);
  return num(addF(x.a, y.a), addF(x.b, y.b), x.n);
}
export function sub(x0, y0) {
  const [x, y] = align(x0, y0);
  return num(subF(x.a, y.a), subF(x.b, y.b), x.n);
}
export function neg(x) { return num(negF(x.a), negF(x.b), x.n); }

export function mul(x0, y0) {
  const [x, y] = align(x0, y0);
  const n = x.n;
  const a = addF(mulF(x.a, y.a), mulF(mulF(x.b, y.b), rat(F(n)).a));
  const b = addF(mulF(x.a, y.b), mulF(x.b, y.a));
  return num(a, b, n);
}

export function div(x0, y0) {
  const [x, y] = align(x0, y0);
  if (isZero(y)) throw new Error('不能除以 0');
  const n = x.n;
  // 分母有理化：上下同乘 (a2 - b2√n)，分母变成 a2² - b2²·n
  const den = subF(mulF(y.a, y.a), mulF(mulF(y.b, y.b), rat(F(n)).a));
  if (isZeroF(den)) throw new Error('分母有理化后是 0');
  const a = divF(subF(mulF(x.a, y.a), mulF(mulF(x.b, y.b), rat(F(n)).a)), den);
  const b = divF(subF(mulF(x.b, y.a), mulF(x.a, y.b)), den);
  return num(a, b, n);
}

/** 判零。精确 —— a 和 b 都是 0 才是 0，没有「接近」 */
export function isZero(x) { return isZeroF(x.a) && isZeroF(x.b); }
export function eq(x, y) {
  // 不同域的两个数一定不等（√2 ≠ √3，也 ≠ 任何有理数），不用强行拉到一起
  if (x.n !== y.n && x.n !== 1 && y.n !== 1) return false;
  return isZero(sub(x, y));
}
export const isNeg = x => approx(x) < 0;
export const isPos = x => approx(x) > 0;

/**
 * 近似值。只用于「比大小」，不用于「判相等」。
 *   这不是妥协 —— 判相等和比大小本来就不是一回事：
 *     相等是「是不是同一个数」，有确定答案；
 *     大小是「谁在前面」，两个数挨得足够近时，问的人自己也不知道要几位。
 */
export function approx(x) {
  return x.a.n / x.a.d + (x.b.n / x.b.d) * Math.sqrt(x.n);
}

/** 写成人话：3、√2、-√3、1+√2、(1+√2)/2 */
export function str(x) {
  if (isZeroF(x.b)) return fStr(x.a);
  const radPart = () => {
    if (x.n === 1) return '';
    const one = x.b.n === 1 && x.b.d === 1;
    const negOne = x.b.n === -1 && x.b.d === 1;
    if (one) return '√' + x.n;
    if (negOne) return '-√' + x.n;
    if (x.b.d === 1) return `${x.b.n}√${x.n}`;
    // 系数是 ±1 时不要印出 1 —— "-1√2/2" 既不规范，parse 也读不回来。
    //   符号必须留着：str 是给人看的，-√2/2 和 √2/2 是两个不同的数。
    const sign = x.b.n < 0 ? '-' : '';
    const coef = Math.abs(x.b.n) === 1 ? '' : String(Math.abs(x.b.n));
    return `${sign}${coef}√${x.n}/${x.b.d}`;
  };
  if (isZeroF(x.a)) return radPart();
  const bNeg = x.b.n < 0;
  const body = bNeg ? radPart().replace(/^-/, '') : radPart();
  return `${fStr(x.a)} ${bNeg ? '-' : '+'} ${body}`;
}

/** 解析 "1.732"、"√3"、"1+√3"、"1-√3"、"√2/2"、"2√3/3" 这类写法。
 *
 *  这里有个必须守住的性质：parse(str(x)) 要和 x 是同一个数。
 *   str() 印出来的形状有四种 —— √3、2√3、√2/2、2√3/3，外加 1±√3 这种带整数部分的。
 *   原来只认 c√n（而且不认减号、不认 √n/d），于是 str 印出来的东西自己读不回来。
 *   这在单个模块里看不出问题，一跨模块传坐标就断 —— 而且报的是「解析不了」，看不出源头。
 */
export function parse(s, n = 1) {
  // 内部空格先去掉 —— str() 印 1-√3 时是带空格的 "1 - √3"。
  const t = String(s).replace(/\s+/g, '');
  if (/^[-\d./]+$/.test(t)) return rat(parseF(t));
  // a ± b√n（b 只会是 1 —— str 印这一支时系数必然省掉了）：
  //   "1+√3" 里的 1 是**整数部分**，不是 √3 的系数。
  //   原来把它当系数吃进 num(F0, c, n)，1+√3 就退化成 √3 了。
  const m0 = t.match(/^(-?[\d./]*)([+-])√(\d+)$/);
  if (m0) {
    const a = m0[1] === '' || m0[1] === '-' ? F0 : parseF(m0[1]);
    const b = m0[2] === '-' ? F(-1) : F1;
    return num(a, b, Number(m0[3]));
  }
  // c√n：c 可以是分数（1/2√3）、整数（2√3），也可以省掉（√3）或只带负号（-√3）
  const m = t.match(/^(-?[\d./]*)√(\d+)$/);
  if (m) {
    const c = m[1] === '' ? F1 : m[1] === '-' ? F(-1) : parseF(m[1]);
    return num(F0, c, Number(m[2]));
  }
  // √n/d、b√n/d —— 同一个数的另一种写法（1/2√2 印成 √2/2）。两种都得认。
  const m2 = t.match(/^(-?)(?:(\d+))?√(\d+)\/(\d+)$/);
  if (m2) {
    const sign = m2[1] === '-' ? -1 : 1;
    const coef = m2[2] ? Number(m2[2]) : 1;
    return num(F0, F(sign * coef, Number(m2[4])), Number(m2[3]));
  }
  throw new Error(`「${s}」解析不了`);
}

function parseF(t) {
  if (t.includes('/')) { const [x, y] = t.split('/'); return F(Number(x), Number(y)); }
  if (t.includes('.')) { const [ip, fp = ''] = t.split('.'); return F(Number((ip || '0') + fp), Math.pow(10, fp.length)); }
  return F(Number(t));
}

export { F, fStr };
