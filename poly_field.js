/**
 * 带根号的多项式 —— 让「a√3/2」这种坐标能表示。
 *
 * 为什么要有这一层：
 *   poly.js 支持 Q[a,b,c]，但系数是有理数。菱形底（∠BAD = 60°）的坐标是
 *   (3a/2, a√3/2) —— 符号 a 乘根号 √3，一个数里同时有符号和根号。
 *   poly.js 装不下：它的系数必须是具体的数。
 *
 *   这一层把系数从「有理数」换成「多项式」：
 *     数 = A + B√n     A、B 是 poly.js 的多项式，n 是无平方因子正整数
 *   于是 a√3/2 = 0 + (a/2)·√3，B 就是多项式 a/2。
 *
 * 结构是嵌套的，不是平行的：
 *   field.js     数 = a + b√n     a、b 是 F（有理数）
 *   poly_field   数 = A + B√n     A、B 是 poly（多项式）
 *   上面那层多出来的自由度，正是「系数可以是符号」。
 *
 * 数域边界（和 field.js 同一条，不因为多了一层就放宽）：
 *   一个数里只能有一个 n。√2 和 √3 同时出现要四次域，这里不做。
 *   区别在于：现在 n 是跟着每个数走的，不同 n 的数相遇会抛错，
 *   而不是悄悄算错。菱形只需要 √3，够用。
 *
 * 为什么不需要除法：
 *   判定全是齐次的（点积、叉积判零），乘法就够了。
 *   除法要分母有理化，有理化要判分母是否为零 —— 那是另一个话题，
 *   等真需要求长度、求角度数值时再说，不提前造。
 */

import * as P from './poly.js';
import * as D from './field.js';
import { F } from './algebra_ops.js';

export const CONCEPTS = ['二次扩域', '符号系数', '根号', '零判定'];

const F0 = F(0), F1 = F(1);

const isPF = x => typeof x === 'object' && x !== null && 'a' in x && 'b' in x && 'n' in x
  && typeof x.a === 'object' && x.a !== null && 'terms' in x.a;

/** 零。n=1 表示不带根号。 */
export const zero = (vars = []) => ({ a: P.zero(vars), b: P.zero(vars), n: 1 });

/** 有理数常数。 */
export const constPF = (c, vars = []) => ({ a: P.constant(c, vars), b: P.zero(vars), n: 1 });

/** 单个符号变量，如 varPF('a', ['a','b']) → a */
export const varPF = (name, vars) => ({ a: P.varOf(name, vars), b: P.zero(vars), n: 1 });

/** √n 本身。 */
export const radPF = (n, vars = []) => ({ a: P.zero(vars), b: P.constant(D.rat(F1), vars), n });

/** 符号 × √n，如 symRad('a', 3) → a√3 */
export const symRad = (name, n, vars) => ({ a: P.zero(vars), b: P.varOf(name, vars), n });

/**
 * 域对齐 —— 同一个数里只能有一个 n。
 *   不同 n 直接抛错，不尝试合并。√2 + √3 表示不了就是表示不了，
 *   硬凑一个近似值会把「精确」这件事整个废掉。
 */
function align(x, y) {
  if (x.n === y.n) return [x, y];
  if (x.n === 1) {
    return [{ a: x.a, b: x.b, n: y.n }, y];
  }
  if (y.n === 1) {
    return [x, { a: y.a, b: y.b, n: x.n }];
  }
  throw new Error(`不同的域：√${x.n} 和 √${y.n} 不能直接算 —— 一个数只能有一个 n`);
}

export function add(x, y) {
  const [a, b] = align(x, y);
  return { a: P.add(a.a, b.a), b: P.add(a.b, b.b), n: a.n };
}

export function sub(x, y) {
  const [a, b] = align(x, y);
  return { a: P.sub(a.a, b.a), b: P.sub(a.b, b.b), n: a.n };
}

export function neg(x) {
  return { a: P.neg(x.a), b: P.neg(x.b), n: x.n };
}

/**
 * (A1 + B1√n)(A2 + B2√n) = (A1A2 + n·B1B2) + (A1B2 + A2B1)√n
 *   中间那个 n·B1B2 就是 √n·√n = n 落下来的地方 ——
 *   菱形对角线垂直能算出零，全靠这一步把 (a√3/2)² 变成 3a²/4。
 */
export function mul(x, y) {
  const [a, b] = align(x, y);
  const n = a.n;
  const ac = P.mul(a.a, b.a);
  const bd = P.scale(P.mul(a.b, b.b), D.rat(F(n)));
  const ad = P.mul(a.a, b.b);
  const cb = P.mul(b.a, a.b);
  return { a: P.add(ac, bd), b: P.add(ad, cb), n };
}

/** 判零 —— 精确。A 和 B 都是零多项式才算零。 */
export const isZero = x => P.isZeroP(x.a) && P.isZeroP(x.b);

export function eq(x, y) {
  return isZero(sub(x, y));
}

export const scale = (x, c) => ({ a: P.scale(x.a, c), b: P.scale(x.b, c), n: x.n });

/**
 * 代入数值 —— 通解算完之后那一步，可选。
 *   变量代入的是 field.js 的值（可以有根号），最后落回 field 的数。
 */
export function subst(x, env) {
  const A = P.subst(x.a, env);
  const B = P.subst(x.b, env);
  if (x.n === 1 || D.isZero(B)) return A;
  return D.add(A, D.mul(B, D.rad(x.n)));
}

/** 这个数带不带根号 —— 只影响怎么显示，不影响判定。 */
export const hasRad = x => x.n !== 1 && !P.isZeroP(x.b);

const needParen = s => / \+ | - /.test(s);

export function str(x) {
  if (isZero(x)) return '0';
  const A = P.isZeroP(x.a) ? '' : P.str(x.a);
  if (!hasRad(x)) return A || '0';

  const Bs = P.str(x.b);
  const body = Bs === '1' ? '' : Bs === '-1' ? '-' : (needParen(Bs) ? `(${Bs})` : Bs) + '*';
  const radPart = `${body}√${x.n}`;

  if (!A) return radPart;
  if (Bs.startsWith('-') || Bs === '-1') return `${A} - ${radPart.slice(1)}`;
  return `${A} + ${radPart}`;
}

export const strOf = (x, name = '') => (name ? `${name} = ${str(x)}` : str(x));
