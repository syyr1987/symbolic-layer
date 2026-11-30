// 反解要的是解方程，不是猜。
//
// 上一版用「候选枚举 + 精确验根」—— 把 1、2、√2、√3/3 这些常见值挨个代进去试。
//   能跑通 18 题，但那是回避问题：条件本身就是一个方程，直接解出来才对。
//   而且枚举的边界是硬的：答案落在集合外就解不出来（√15/5 这种根本不在表里）。
//
// 这里的做法：把条件展开成关于参数的**多项式**，代入已知参数得到一元二次方程，
//   再用求根公式精确求解。判别式开方也在精确域里做 —— 开不尽就如实报，不退回浮点。
//
// 为什么只做到二次：坐标是参数的一次式（点 (a,b,0) 这种），
//   点积是两个一次式相乘再相加，最高二次。再高说明参数进了坐标的非线性位置
//   （比如「P 到 A 的距离是 a」约束下 P 的坐标），那是另一个量级。
//
// 参数名不写死。四棱锥是 a/b/h，正方体只有一个 a，圆柱是 r/h ——
//   调用方声明自己的参数名，这里不关心叫什么。

import { F } from './algebra_ops.js';
import { num, rat, add, sub, mul, div, isZero, isNeg, squareFree, ZERO, ONE } from './field.js';

const F0 = F(0), F1 = F(1);
const neg = x => num(F(-x.a.n, x.a.d), F(-x.b.n, x.b.d), x.n);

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

/** 有理数开方，结果必须还是有理数 —— 开不尽就返回 null（不是近似值） */
function ratSqrt(f) {
  if (f.n < 0) return null;
  const sn = intSqrt(f.n), sd = intSqrt(f.d);
  if (sn === null || sd === null) return null;
  return F(sn, sd);
}

/* ══════════ 单项式 ══════════ */

/**
 * 单项式的规范键：参数名排序后用 * 连接，重复的写成 a^2。
 *
 * 排序是为了「同一个单项式只有一种写法」—— a*b 和 b*a 必须是同一个键，
 *   否则同类项合并不上，多项式系数会散成好几份。
 */
function monoKey(names) {
  const s = names.filter(Boolean).sort();
  const out = [];
  for (let i = 0; i < s.length;) {
    let j = i;
    while (j < s.length && s[j] === s[i]) j++;
    const k = j - i;
    out.push(k === 1 ? s[i] : `${s[i]}^${k}`);
    i = j;
  }
  return out.join('*');
}

/** 键 → 参数名数组（a^2 → ['a','a']） */
function partsOf(k) {
  if (k === '') return [];
  const out = [];
  for (const s of k.split('*')) {
    const m = /^(.+)\^(\d+)$/.exec(s);
    if (m) for (let i = 0; i < Number(m[2]); i++) out.push(m[1]);
    else out.push(s);
  }
  return out;
}

/* ══════════ 一次式 ══════════
 *   { coefs: { a: 数, b: 数 }, c: 数 }   表示 Σ coefs[k]·k + c
 *
 * 为什么用这个而不是直接给点坐标：点的坐标本来就是「a 的一次式」——
 *   (a, b, 0) 的 x 是 1·a + 0，y 是 1·b + 0。把这一步显式表示出来，
 *   后面向量相减、点积相乘就都是机械操作，不用为每个几何体手推公式。
 */

/* ── 给 evalExprPoly 用的几个小工具 ──
 *   求值器那边不该知道「数域对象长什么样」，这类转换留在本模块，
 *   换数域时只改这里。
 */
export const ZERO_FIELD = () => ZERO;
export const NEG_ONE = () => neg(ONE);
export const ONE_OVER = (v) => div(ONE, v);
/** 数域对象 → 整数；不是整数返回 null。 */
export const constToInt = (v) => (v.b.n === 0 && v.a.d === 1 ? v.a.n : null);
/** 整数 → 数域对象。 */
export const intToField = (n) => num(F(n), F(0), 1);

export const CONST = (v) => ({ coefs: {}, c: v });
export const PARAM = (name) => ({ coefs: { [name]: ONE }, c: ZERO });

/** 一次式相加（sign = -1 就是相减） */
export function linAdd(u, v, sign = 1) {
  const coefs = { ...u.coefs };
  for (const [k, c] of Object.entries(v.coefs)) {
    const t = sign === 1 ? c : neg(c);
    coefs[k] = coefs[k] ? add(coefs[k], t) : t;
  }
  return { coefs, c: sign === 1 ? add(u.c, v.c) : sub(u.c, v.c) };
}

export const linSub = (u, v) => linAdd(u, v, -1);

/** 一次式乘常数 */
export function linScale(u, k) {
  const coefs = {};
  for (const [n, c] of Object.entries(u.coefs)) {
    const t = mul(c, k);
    if (!isZero(t)) coefs[n] = t;
  }
  return { coefs, c: mul(u.c, k) };
}

/** 一次式 × 一次式 → 多项式（二次） */
export function linMul(u, v) {
  const terms = {};
  const put = (k, c) => {
    if (isZero(c)) return;
    terms[k] = terms[k] ? add(terms[k], c) : c;
  };
  for (const [k1, c1] of Object.entries(u.coefs)) {
    for (const [k2, c2] of Object.entries(v.coefs)) put(monoKey([k1, k2]), mul(c1, c2));
    put(k1, mul(c1, v.c));
  }
  for (const [k2, c2] of Object.entries(v.coefs)) put(k2, mul(u.c, c2));
  put('', mul(u.c, v.c));
  return terms;
}

/* ══════════ 多项式 ══════════
 *   { '': 数, 'a': 数, 'a^2': 数, 'a*b': 数, ... }
 *   常数项的键是空串。
 */

/* 一次式和多项式是两种结构：{coefs, c} 和 {'': 数, 'a': 数}。
 * 混用不会报类型错，只会让 polyAdd 把 coefs 当成一个单项式去乘 —— 结果是个看着像数的垃圾。
 * 所以两边各给一个显式转换，调用方必须写明「我现在交出去的是什么」。 */

export const polyConst = (v) => (isZero(v) ? {} : { '': v });

export function linToPoly(u) {
  const out = {};
  for (const [k, c] of Object.entries(u.coefs)) if (!isZero(c)) out[k] = c;
  if (!isZero(u.c)) out[''] = u.c;
  return out;
}

export function polyAdd(p, q, sign = 1) {
  const out = { ...p };
  for (const [k, c] of Object.entries(q)) {
    const t = sign === 1 ? c : neg(c);
    out[k] = out[k] ? add(out[k], t) : t;
  }
  for (const k of Object.keys(out)) if (isZero(out[k])) delete out[k];
  return out;
}

export const polySub = (p, q) => polyAdd(p, q, -1);

/** 多项式 × 多项式。次数可能升到 4，实际用不到那么高 —— 但通用版不设上限更好，省得每个场景再补一个。 */
export function polyMulPoly(p, q) {
  const out = {};
  const put = (k, c) => {
    if (isZero(c)) return;
    out[k] = out[k] ? add(out[k], c) : c;
  };
  for (const [m1, c1] of Object.entries(p)) {
    for (const [m2, c2] of Object.entries(q)) {
      put(monoKey([...partsOf(m1), ...partsOf(m2)]), mul(c1, c2));
    }
  }
  return out;
}

export function polyScale(p, k) {
  const out = {};
  for (const [m, c] of Object.entries(p)) {
    const t = mul(c, k);
    if (!isZero(t)) out[m] = t;
  }
  return out;
}

/** 点积：两个「向量」（每个分量是一次式）→ 多项式 */
export function dotOf(u, v) {
  let acc = {};
  for (let i = 0; i < u.length; i++) acc = polyAdd(acc, linMul(u[i], v[i]));
  return acc;
}

/**
 * 代入参数值。assign 里没有的参数原样留着。
 *   这是反解的关键一步：已知 a=1、h=1，代进去就只剩 b 的一元方程了。
 */
export function polyEval(p, assign) {
  const out = {};
  const put = (k, c) => {
    if (isZero(c)) return;
    out[k] = out[k] ? add(out[k], c) : c;
  };
  for (const [m, c] of Object.entries(p)) {
    let coef = c;
    const rest = [];
    for (const name of partsOf(m)) {
      if (name in assign) coef = mul(coef, assign[name]);
      else rest.push(name);
    }
    put(monoKey(rest), coef);
  }
  return out;
}

/**
 * 按一个参数拆成 A·x² + B·x + C。A / B / C 还是多项式（其余参数若未代入就留在里面）。
 *   调用方一般先 polyEval 代掉已知参数，这时三个都是数。
 */
export function polyIn(p, param) {
  const A = {}, B = {}, C = {};
  const put = (bag, k, c) => {
    if (isZero(c)) return;
    bag[k] = bag[k] ? add(bag[k], c) : c;
  };
  for (const [m, c] of Object.entries(p)) {
    const ps = partsOf(m);
    const deg = ps.filter(x => x === param).length;
    const rest = monoKey(ps.filter(x => x !== param));
    if (deg === 2) put(A, rest, c);
    else if (deg === 1) put(B, rest, c);
    else put(C, rest, c);
  }
  return { A, B, C };
}

/* ══════════ 单变量：次数、取系数、长除法 ══════════
 *
 * 为什么需要这一组：
 *
 *   反解角度时，投影带分母 |e|²，投影后的 u、v 各带一个 |e|² 因子，
 *   算出来的 calc_eq 整体乘了 |e|² 的幂，次数从 4 虚高到 8。
 *   多项式不会自己约 —— 得手动除。
 *
 *   这里只做单变量：调用方先把已知参数代掉（polyEval），只留一个未知量。
 *   多变量的约分是另一个量级（要 Gröbner 基），不做，也不假装能做。
 */

/** p 里变量 v 的最高次。v 之外还有别的参数时不管 —— 那是调用方该先代入的。 */
export function degIn(p, v) {
  let d = 0;
  for (const m of Object.keys(p)) {
    const n = partsOf(m).filter((x) => x === v).length;
    if (n > d) d = n;
  }
  return d;
}

/**
 * p 里 v 的 k 次项系数。
 *
 * 剩下别的参数就抛错，不静默留着 —— 留着会让长除法把「a·b²」当成「b²」，
 *   商算出来少一个 a，看着像数，其实是错的。
 */
export function coefIn(p, v, k) {
  let acc = ZERO;
  for (const [m, c] of Object.entries(p)) {
    const ps = partsOf(m);
    if (ps.filter((x) => x === v).length !== k) continue;
    const rest = ps.filter((x) => x !== v);
    if (rest.length) {
      throw new Error(`单变量运算里还剩别的参数 ${[...new Set(rest)].join('、')} —— 先用 polyEval 代掉`);
    }
    acc = add(acc, c);
  }
  return acc;
}

/** 按变量 v 收集全部次数的系数：{ 0: 数, 2: 数, 4: 数 }。缺的次不出现。 */
export function polyInAll(p, v) {
  const out = {};
  const d = degIn(p, v);
  for (let k = 0; k <= d; k++) {
    const c = coefIn(p, v, k);
    if (!isZero(c)) out[k] = c;
  }
  return out;
}

/**
 * 单变量多项式长除法：p ÷ q，除不尽返回 null。
 *
 * 除不尽返回 null 而不是「带余数的商」—— 调用方的意图都是「能不能约」，
 *   给个带余的商等于把判断推给调用方，而调用方多半会忘。
 */
export function polyDivExact(p, q, v) {
  const dq = degIn(q, v);
  if (dq === 0) throw new Error('除式是常数 —— 那不是约分，是缩放');
  const lq = coefIn(q, v, dq);
  let rem = { ...p };
  let out = {};
  let guard = 0;
  for (;;) {
    const dp = degIn(rem, v);
    if (dp < dq) break;
    if (++guard > 500) throw new Error('多项式除法没收敛 —— 除式或被除式有问题');
    const c = div(coefIn(rem, v, dp), lq);
    const k = dp - dq;
    const term = {};
    term[monoKey(Array(k).fill(v))] = c;
    out = polyAdd(out, term);
    rem = polySub(rem, polyMulPoly(term, q));
  }
  for (const c of Object.values(rem)) if (!isZero(c)) return null;
  return out;
}

/** 多项式是不是一个数（只剩常数项） */
export function asConst(p) {
  const ks = Object.keys(p);
  if (ks.length === 0) return ZERO;
  if (ks.length === 1 && ks[0] === '') return p[''];
  return null;
}

/* ══════════ 精确开方 ══════════ */

/**
 * √x，x 是精确数 a + b√n。开不尽返回 null —— 不退回浮点。
 *
 * 分两种情况：
 *   ① b = 0：x 是有理数 p/q，√(p/q) = √(pq)/q。pq 提出平方因子后剩下的是无平方因子数。
 *   ② b ≠ 0：要解 √(p+q√n) = u + v√n，即 u²+v²n = p、2uv = q。
 *      由两式消 v 得 u² = (p ± √(p²-q²n)) / 2 —— 所以要求 √(p²-q²n) 是有理数。
 *      这仍然是一个「能不能开出来」的判定，不是近似。
 */
export function sqrtExact(x) {
  // x.b 是 F（有理数分子分母），不是数域对象 —— 这里不能过 isZero。
  if (x.b.n === 0) {
    const p = x.a.n, q = x.a.d;
    if (p < 0) return null;
    if (p === 0) return ZERO;
    const { out, inner } = squareFree(p * q);
    // √(p/q) = √(pq)/q = out·√inner / q
    return num(F0, F(out, q), inner);
  }
  const n = x.n, p = x.a, q = x.b;
  // p² - q²n，在有理数里算
  const m = F(p.n * p.n * q.d * q.d - q.n * q.n * p.d * p.d * n, p.d * p.d * q.d * q.d);
  if (m.n < 0) return null;
  const sm = ratSqrt(m);
  if (!sm) return null;
  // u² = (p ± sm)/2，两个都试 —— 哪个能开出有理数就用哪个
  for (const sgn of [1, -1]) {
    const u2 = F(p.n * sm.d * 2 + sgn * sm.n * p.d * 2, p.d * sm.d * 4);
    if (u2.n < 0) continue;
    const u = ratSqrt(u2);
    if (!u) continue;
    if (u.n === 0) continue;              // u=0 时 2uv=q 要求 q=0，可 q≠0
    const v = F(q.n * u.d, q.d * u.n * 2);
    return num(u, v, n);
  }
  return null;
}

/* ══════════ 一元二次求根 ══════════ */

/**
 * A·x² + B·x + C = 0，A/B/C 是精确数。
 *
 * 返回：
 *   数组（0 个 = 无实根，1 个 = 重根，2 个 = 两根）
 *   null = 判别式开不尽，解不在这套数域里
 *
 * 为什么要区分 [] 和 null：前者是「确实没有」，后者是「我算不出来」。
 *   混在一起会把能力边界说成数学结论。
 */
export function solveQuad(A, B, C) {
  // 返回 { status, roots }。status 四种必须分开：
  //   'ok'        正常，roots 里是根（可能一个）
  //   'no-root'   方程无实根 —— 这是数学结论
  //   'always'    恒等式，任何值都满足 —— 这不是「解不出来」，是条件本身没有约束
  //   'unsolvable' 判别式开不尽，解不在这套数域里 —— 这是能力边界
  // 上一版把 'always' 和 'unsolvable' 都返回 null，于是「PB⊥AD 恒成立」被报成
  //   「判别式开不尽」。那是把「你的条件没约束」说成「我算不出来」，两种错差得远。
  if (isZero(A)) {
    if (isZero(B)) return { status: isZero(C) ? 'always' : 'no-root', roots: [] };
    return { status: 'ok', roots: [div(neg(C), B)] };
  }
  const D = sub(mul(B, B), mul(rat(F(4)), mul(A, C)));
  if (isZero(D)) return { status: 'ok', roots: [div(neg(B), mul(rat(F(2)), A))] };
  if (isNeg(D)) return { status: 'no-root', roots: [] };
  const s = sqrtExact(D);
  if (!s) return { status: 'unsolvable', roots: [] };
  const twoA = mul(rat(F(2)), A);
  return { status: 'ok', roots: [div(sub(neg(B), s), twoA), div(add(neg(B), s), twoA)] };
}

/** 去掉重复根（数值意义上去重 —— 2 和 4/2 是同一个解） */
export function dedupe(roots) {
  const out = [];
  for (const r of roots) {
    if (!out.some(x => isZero(sub(x, r)))) out.push(r);
  }
  return out;
}

export function polyStr(p) {
  const ks = Object.keys(p);
  if (!ks.length) return '0';
  return ks.map(k => `${k || '常数'}·${p[k].a.n}/${p[k].a.d}${p[k].b.n ? `+${p[k].b.n}√${p[k].n}` : ''}`).join(' + ');
}
