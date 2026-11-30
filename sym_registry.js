/**
 * 符号注册表 —— 让「a^2」这种字符串能被算回来。
 *
 * 为什么需要它：
 *   事实是字符串（sq(A, B, 1)），闭包靠字符串统一。通解要把 1 换成 a^2，
 *   于是 sq 的第三参变成 "a^2"、"2*a^2" 这种。
 *   勾股定理要用 add(?v1, ?v2) 把它们加起来 —— 字符串怎么加？
 *
 *   两条路：
 *     一、写一个字符串解析器，把 "a^2 + 1/2*a^2" 反解析成多项式。
 *        能做，但 "a - b" 里的减号和 "-a" 的负号长得一样，边界一堆。
 *     二、生成的时候顺手登记，用的时候查表。
 *
 *   选二。字符串是系统自己写出来的，写的时候就知道它对应哪个多项式，
 *   没必要再从字符串反推。反推的唯一理由是「事实是外部给的」——
 *   而事实不是，是 structureFacts 生成的。
 *
 *   查不到就抛错，不猜。"a^2" 可能是 a 的平方，也可能是某个我没见过的记号，
 *   猜错一次，后面整条链都是错的，而且不会报错。
 */

import * as P from './poly.js';
import * as PF from './poly_field.js';
import * as D from './field.js';
import { F } from './algebra_ops.js';

const table = new Map();

/** 登记一个数，返回它的规范写法。同一个值永远得到同一个字符串。 */
export function reg(x) {
  const s = PF.str(x);
  if (!table.has(s)) table.set(s, x);
  return s;
}

/** 查一个字符串对应的数。查不到就抛，不猜。 */
export function get(s) {
  const hit = table.get(s);
  if (hit) return hit;

  // 纯数字（整数、分数、带根号）—— 事实里本来就有 sq(A, B, 1) 这种，
  //   它们是手写的常量，没经过 reg，但也确实是有确定含义的。
  try {
    const d = D.parse(String(s));
    return { a: P.constant(d, []), b: P.zero([]), n: 1 };
  } catch {
    throw new Error(`符号「${s}」没有登记过 —— 不猜它是什么意思`);
  }
}

export function has(s) {
  return table.has(s) || (() => { try { D.parse(String(s)); return true; } catch { return false; } })();
}

/** 符号加法 —— 勾股定理的 add(?v1, ?v2) 走这里。 */
export function addSym(a, b) {
  return reg(PF.add(get(a), get(b)));
}

export function mulSym(a, b) {
  return reg(PF.mul(get(a), get(b)));
}

/** 符号减法 —— 「同角正余弦平方和为一」的 ratio_sub(1, ?s1) 走这里。
 *
 *  为什么需要一个专门的减法，而不是让义原的 build 写 "1 - ?s1"：
 *    forwardOnce 解析 build 的正则是 /^([a-z_][a-z0-9_]*)\(([^()]*)\)$/，
 *    只认「函数名(参数)」这一种形状，表达式一律解析失败 —— 而失败是静默的，
 *    法则直接跳过，不报错。所以 1 减 x 必须有个名字。
 */
export function subSym(a, b) {
  return reg(PF.sub(get(a), get(b)));
}

/** 符号判等 —— 两个写法不同但值相同的表达式（a^2 和 1*a^2）要认出来。 */
export function eqSym(a, b) {
  return PF.eq(get(a), get(b));
}

/** 只给测试用：清空登记表。 */
export function clear() {
  table.clear();
}

export function size() {
  return table.size;
}
