/** 三角板块：求值、恒等变换、解三角形、图象性质。
 *
 *  为什么单独一个文件：这四块共享同一张东西 —— **特殊角的精确值**。
 *  求值要用它，恒等变换要用它（sin2α 算出来得印成 √3/2 不是 0.866），
 *  解三角形要用它（cosA=1/2 要认成 A=60°），图象性质也要用它（对称轴位置是 π/2+kπ）。
 *  共享一张表，就放一个文件。
 *
 *  和 solve.js 的分工：solve.js 管「解方程 sin(x)=1/2」，
 *  这里管「sin(π/6) 等于多少」「a=2,b=3,C=60° 求 c」。
 *  一个是求解集，一个是求数值 —— 输入输出都不一样。
 */

import { ratOf } from './solve.js';
import { exactStr as baseExactStr, radStr } from './exact_num.js';
import { makeLawSet } from './sememe_law.js';

/* ══════════ 判断三角形形状 ══════════ */

/** 「在三角形ABC中，acosB=bcosA，判断三角形形状」
 *
 *  做法：正弦定理把边换成角（a=2R sinA，2R 两边约掉），
 *  再把等式挪成 F(A,B)=0，然后数值比 F 和 sin(A-B) ——
 *  比值在多点上是常数，就说明 F ∝ sin(A-B)，于是 sin(A-B)=0，A=B。
 *
 *  为什么不符号推导：化简要一整套三角恒等变换的规则，写全了是另一个引擎；
 *  而「F 是不是 sin(A-B) 的常数倍」用几个点就能验，
 *  而且验错了会立刻露（比值不恒定），不会静默给个错答案。
 */
const SHAPE_SIDE = { a: 'A', b: 'B', c: 'C' };
const SHAPE_FN = { sin: Math.sin, cos: Math.cos, tan: Math.tan };

function triangleShape(text) {
  const t = String(text).replace(/\s+/g, '');
  if (!/三角形形状|判断.{0,6}形状|是什么三角形|什么三角形/.test(t)) return null;

  // 只认「一边×一角 = 一边×一角」这一族 —— 题面里最常见的写法。
  //   更复杂的（三项、带平方）暂时认不出，返回 null 让它落到报缺，
  //   不能硬套这一条把别的题答成等腰。
  const m = /([abc])(sin|cos|tan)([ABC])=([abc])(sin|cos|tan)([ABC])/.exec(t);
  if (!m) return null;
  const [, s1, f1, a1, s2, f2, a2] = m;
  if (!SHAPE_FN[f1] || !SHAPE_FN[f2]) return null;

  const L = lawOf('trig_sum_sin');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「正弦和角公式」这条法则，推不出 sin(A-B) 这一步' };
  }

  // a → sinA，b → sinB，c → sinC（2R 已约掉）。
  //   左边：边 s1 换成 sin(对应角)，乘上角 a1 的三角函数；
  //   右边同理。两边相减就是 F(A,B,C)。
  const pick = (m, A, B, C) => ({ A, B, C })[m];
  const L1 = (A, B, C) => Math.sin(pick(SHAPE_SIDE[s1], A, B, C)) * SHAPE_FN[f1](pick(a1, A, B, C));
  const L2 = (A, B, C) => Math.sin(pick(SHAPE_SIDE[s2], A, B, C)) * SHAPE_FN[f2](pick(a2, A, B, C));
  const D = (A, B, C) => L1(A, B, C) - L2(A, B, C);

  // 判据不是「F 是不是 k·sin(A-B)」那一条 —— 那只能认 cos 型。
  //   asinA=bsinB 推出来是 sin²A=sin²B，比 sin(A-B) 多一个 sin(A+B) 因子，
  //   比值就不恒定了。所以换成直接试：把「两边相等」代进去，看等式是不是恒成立。
  //   A=B 时恒成立 → A=B 是一个解 → 等腰。这个判据对三种相等（A=B、B=C、A=C）都适用。
  const near0 = v => Math.abs(v) < 1e-9;
  const T = [[0.4, 2.0], [0.8, 1.4], [1.0, 0.9], [0.7, 1.8], [1.2, 0.6]];

  // 先排除「对任何三角形都成立」的恒等式 —— 那种推不出形状。
  const alwaysZero = T.every(([x, y]) => near0(D(x, y, 3 - x - y)))
    && near0(D(0.9, 1.1, 1.14));
  if (alwaysZero) return null;

  const isoAB = T.every(([A, C]) => near0(D(A, A, C)));
  const isoBC = T.every(([A, B]) => near0(D(A, B, B)));
  const isoAC = T.every(([A, B]) => near0(D(A, B, A)));
  const R = [0.3, 0.5, 0.8, 1.0];
  const rightA = R.every(B => near0(D(Math.PI / 2, B, Math.PI / 2 - B)));
  const rightB = R.every(A => near0(D(A, Math.PI / 2, Math.PI / 2 - A)));
  const rightC = R.every(A => near0(D(A, Math.PI / 2 - A, Math.PI / 2)));

  const isIso = isoAB || isoBC || isoAC;
  const isRight = rightA || rightB || rightC;
  if (!isIso && !isRight) return null;

  const eqStr = `${s1}${f1}${a1} = ${s2}${f2}${a2}`;
  const why = lawWhy('trig_sum_sin');
  const base = `由正弦定理 a = 2R sinA、b = 2R sinB、c = 2R sinC，代入 ${eqStr}，`
    + `两边约去 2R，得到一个只含角的等式。`;

  let concl, detail;
  if (isIso && isRight) {
    concl = '等腰三角形或直角三角形';
    detail = `把「两边相等」代进去：${isoAB ? 'A = B' : isoBC ? 'B = C' : 'A = C'} 时等式恒成立，`
      + `所以等腰是一个解；再把「一个角是直角」代进去，直角也成立。`
      + `两族都满足，所以是等腰三角形或直角三角形 —— 这里不能只报一个，漏掉一族就少了一半答案。`;
  } else if (isIso) {
    const which = isoAB ? `${a1} = ${a2}` : isoBC ? 'B = C' : 'A = C';
    concl = '等腰三角形';
    detail = `把「两边相等」代进去，${which} 时等式恒成立；`
      + `反过来取一组三边不等的角，等式就不成立。所以只能是 ${which}，两边相等，是等腰三角形。`;
  } else {
    concl = '直角三角形';
    detail = `把「有一个角是直角」代进去，等式恒成立；取一组三个角都不是直角的，等式不成立。`
      + `所以是直角三角形。`;
  }

  return { ok: true, kind: '三角形形状', shape: concl,
    text: base + detail + (why ? `（依据：${why}）` : '') };
}

/* ══════════ 零、义原法则 ══════════ */

// 三角恒等变换的公式不存在本文件里，存在义原库 core/sememes.json。
//   本文件只做三件事：查表、把占位符绑到实际符号、代入算值。
//
//   这么做的理由不是「整洁」，是「依据链」。原来写 `sin2α = 2sinαcosα`，
//   那个式子是一个字符串字面量 —— 它能印出来，但说不清它凭什么成立。
//   放进义原库之后，它带着 from 字段指回「和角公式」，和角公式再指回「三角恒等式」，
//   整条链子可以印给用户看。
//
//   代价：查不到法则就真的算不出来。这是有意的 ——
//   兜底最贵的代价不是代码量，是它让「义原没接上」和「义原接上了但算错」变成同一件事。

// 查询器是共用的 —— 三角、数列、解析几何各写一份就成了补记二十三说的「四处重复」。
//   各板块的差别只有 for_calc 的前缀，所以工厂收前缀。
//   这里保留同名导出，是为了不动调用方：school.js 转发的是 setSememes，回归里用的是 lawOf。
const LAW = makeLawSet(['trig_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

/** 一条法则印成「式子（依据：…）」。查不到就返回 null，让调用方走 not_implemented。 */
function lawLine(forCalc, bind, suffix) {
  const t = lawText(forCalc, bind);
  if (!t) return null;
  const why = lawWhy(forCalc);
  return `${t}${suffix ? ' = ' + suffix : ''}${why ? `（依据：${why}）` : ''}`;
}

/* ══════════ 一、特殊角的精确值 ══════════ */

/** 数值 → 精确写法。查表带容差，因为 Math.sqrt 出来的浮点不会完全相等。
 *
 *  这张表是三角板块的地基。没有它，sin(π/3) 会答成 0.8660254，
 *  而高考答案写的是 √3/2 —— 差一个「精确形式」。
 *  这条判据和 solve.js 里「asin(3/5) 不折成 0.6435」是同一条：
 *  **能写成根号和分数的，就不该写成小数。**
 */
const EXACT_TABLE = [
  [0, '0'],
  [1, '1'], [-1, '-1'],
  [0.5, '1/2'], [-0.5, '-1/2'],
  [2, '2'], [-2, '-2'],
  [Math.SQRT2 / 2, 'sqrt(2)/2'], [-Math.SQRT2 / 2, '-sqrt(2)/2'],
  [Math.sqrt(3) / 2, 'sqrt(3)/2'], [-Math.sqrt(3) / 2, '-sqrt(3)/2'],
  [Math.sqrt(3), 'sqrt(3)'], [-Math.sqrt(3), '-sqrt(3)'],
  [Math.sqrt(3) / 3, 'sqrt(3)/3'], [-Math.sqrt(3) / 3, '-sqrt(3)/3'],
  [Math.sqrt(2), 'sqrt(2)'], [-Math.sqrt(2), '-sqrt(2)'],
];

/** 把数值印成精确串。查不到就退回小数（四位）。 */
/** 数值印成精确形式。
 *  降级顺序和根号化简都在 exact_num.js 里 —— 立体几何、解三角形、二倍角
 *  都要印根号，各写一份迟早出现两种写法。这里只负责把三角的特殊角表塞进去。
 */
export function exactStr(v) {
  return baseExactStr(v, EXACT_TABLE);
}

/** 特殊角表：度数 → {sin, cos, tan} 的精确串。
 *  只列 0~90 的基准角，其余象限靠符号推 —— 表越小越不容易写错。
 */
const BASE_DEG = [0, 30, 45, 60, 90];

/** 度数归一到 [0, 360)，再折到基准角 + 象限符号。 */
function trigExact(fn, deg) {
  let d = ((deg % 360) + 360) % 360;
  // tan 在 90 / 270 不存在
  if (fn === 'tan' && (Math.abs(d - 90) < 1e-9 || Math.abs(d - 270) < 1e-9)) return '不存在';

  // 折到 0~90：用「180 - d」「d - 180」「360 - d」
  let base, signSin = 1, signCos = 1, signTan = 1;
  if (d <= 90) { base = d; }
  else if (d <= 180) { base = 180 - d; signCos = -1; signTan = -1; }
  else if (d <= 270) { base = d - 180; signSin = -1; signCos = -1; signTan = 1; }
  else { base = 360 - d; signSin = -1; signTan = -1; }

  if (!BASE_DEG.some(b => Math.abs(b - base) < 1e-9)) return null;

  const rad = base * Math.PI / 180;
  const raw = fn === 'sin' ? Math.sin(rad) : fn === 'cos' ? Math.cos(rad) : Math.tan(rad);
  const sign = fn === 'sin' ? signSin : fn === 'cos' ? signCos : signTan;
  const s = exactStr(raw);
  if (s === '0') return '0';
  if (sign > 0) return s;
  return s.startsWith('-') ? s.slice(1) : '-' + s;
}

/* ── 根式算术 ──
 *  为什么要在三角里写这个：sin75° 的精确值是 (sqrt(6)+sqrt(2))/4。
 *  只算数值会得到 0.965926，而卷面答案是根式 —— 「能写根号的不写小数」这条
 *  在这里不是洁癖，是答案对不对的问题。
 *
 *  一个数表示成 Σ coef_i·sqrt(k_i) 再整体除以 den。
 *  特殊角的三角函数值全是这个形状（sqrt(3)/2、1/2、sqrt(2)），
 *  和角公式只做乘加除，乘加除都在这套结构里封闭 —— 所以不用上 CAS。
 */
export function simpK(k) {
  let out = 1, r = Math.round(k);
  for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { out *= i; r /= i * i; }
  return { out, k: r };
}
export function R(terms, den = 1) { return { terms, den }; }

/* ══════════ 有理数层 ══════════
 *
 * 为什么放在根式层里而不是度量层：根式对象的系数和分母都是有理数，
 *   √(a/b) 要在这里算。它是根式域的一部分，不是几何的东西。
 *   度量层（measure.js）只是第一个用户，不该独占它。
 *
 * 这一层不做符号推导，只把「值」本身表示精确。分数只在这里出现，
 *   出了这一层就是整数或根式串。√(a/b) = √(ab)/b，分母有理化，
 *   全程整数运算，一步浮点都没有。
 */

const gcdOf = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };

/** 有理数 { num, den }，已约分，den > 0。 */
export function rat(num, den = 1) {
  if (!den) return null;
  if (den < 0) { num = -num; den = -den; }
  const g = gcdOf(num, den);
  return { num: num / g, den: den / g };
}
export const ratAdd = (x, y) => rat(x.num * y.den + y.num * x.den, x.den * y.den);
export const ratSub = (x, y) => rat(x.num * y.den - y.num * x.den, x.den * y.den);
export const ratMul = (x, y) => rat(x.num * y.num, x.den * y.den);
export const ratEq = (x, y) => x.num === y.num && x.den === y.den;
export const ratToNum = x => x.num / x.den;
export function ratStr(x) {
  if (!x) return null;
  return x.den === 1 ? String(x.num) : `${x.num}/${x.den}`;
}

/** "3" / "3/4" / "-2/3" → 有理数。解析不了返回 null（不静默变 NaN）。 */
export function parseRat(s) {
  const t = String(s).trim();
  let m = /^(-?\d+)\s*\/\s*(\d+)$/.exec(t);
  if (m) return rat(Number(m[1]), Number(m[2]));
  m = /^(-?\d+)$/.exec(t);
  if (m) return rat(Number(m[1]));
  return null;
}

/** 根式对象 → 浮点。只在必须求度数、比大小、判符号时用，算完就扔。 */
export function rToNum(A) {
  if (!A) return null;
  if (!A.den) return null;
  let s = 0;
  for (const t of A.terms) s += t.coef * Math.sqrt(t.k);
  return s / A.den;
}

/** √x 的根式对象，x 是有理数。√(a/b) = √(ab)/b。 */
export function sqrtRat(x) {
  if (!x || x.num < 0) return null;
  if (x.num === 0) return R([{ coef: 0, k: 1 }]);
  const s = simpK(x.num * x.den);
  return R([{ coef: s.out, k: s.k }], x.den);
}
export function rMerge(list, den) {
  const m = new Map();
  for (const t of list) { if (!t.coef) continue; m.set(t.k, (m.get(t.k) || 0) + t.coef); }
  const terms = [...m.entries()].filter(([, c]) => Math.abs(c) > 1e-12)
    .map(([k, coef]) => ({ coef, k })).sort((a, b) => a.k - b.k);
  return { terms: terms.length ? terms : [{ coef: 0, k: 1 }], den };
}
export function rMul(A, B) {
  const list = [];
  for (const a of A.terms) for (const b of B.terms) {
    const s = simpK(a.k * b.k);
    list.push({ coef: a.coef * b.coef * s.out, k: s.k });
  }
  return rMerge(list, A.den * B.den);
}
export function rAdd(A, B) {
  const list = [];
  for (const a of A.terms) list.push({ coef: a.coef * B.den, k: a.k });
  for (const b of B.terms) list.push({ coef: b.coef * A.den, k: b.k });
  return rMerge(list, A.den * B.den);
}
export const rNeg = A => ({ terms: A.terms.map(t => ({ coef: -t.coef, k: t.k })), den: A.den });
export const rSub = (A, B) => rAdd(A, rNeg(B));
/** 分母有理化：单项根式直接乘，两项乘共轭。
 *  两项的情形是 tan 才碰得到的 —— (1+sqrt(3)/3)/(1-sqrt(3)/3) 要化成 2+sqrt(3)，
 *  不有理化就印成 (3+sqrt(3))/(3-sqrt(3))，看着像没算完。 */
export function rDiv(A, B) {
  if (B.terms.length === 1) {
    const t = B.terms[0];
    if (t.k === 1) return rMul(A, R([{ coef: B.den, k: 1 }], t.coef));
    return rMul(A, R([{ coef: B.den, k: t.k }], t.coef * t.k));
  }
  const [t1, t2] = B.terms;
  const intT = t1.k === 1 ? t1 : t2.k === 1 ? t2 : null;
  const radT = t1.k === 1 ? t2 : t2.k === 1 ? t1 : null;
  if (!intT || !radT) return null;
  const cj = R([{ coef: intT.coef, k: 1 }, { coef: -radT.coef, k: radT.k }], B.den);
  const den = rMul(B, cj);
  if (den.terms.length !== 1) return null;
  return rDiv(rMul(A, cj), den);
}
const gcd2 = (a, b) => (b ? gcd2(b, a % b) : a);
/** 印成精确串。先整体放大成整数再约分 ——
 *  系数只可能是 1/2、1/4 这种二进制精确分数，放大后一定整。 */
export function rStr(A) {
  const all = [...A.terms.map(t => t.coef), A.den];
  let L = 1;
  for (const x of all) {
    let d = 1;
    while (Math.abs(x * d - Math.round(x * d)) > 1e-9 && d < 1e9) d *= 10;
    L = L / gcd2(L, d) * d;
  }
  const cs = A.terms.map(t => ({ coef: Math.round(t.coef * L), k: t.k }));
  let den = Math.round(A.den * L);
  // 从 |den| 起算 —— rDiv 会产出负分母（-6），拿负数去求 gcd 会得负数，
  //   后面 g > 1 判不成立，于是 -4/-6 印成 -4/6 不约分。
  //   数值上等价，但闭包是字符串集合、unify 是精确匹配：-4/6 和 -2/3 是两个
  //   不同的串，对不上就是推不出。所以这里必须从正数起算。
  let g = Math.abs(den);
  for (const t of cs) g = gcd2(g, Math.abs(t.coef));
  if (g > 1) { den /= g; for (const t of cs) t.coef /= g; }
  if (den < 0) { den = -den; for (const t of cs) t.coef = -t.coef; }

  const live = cs.filter(t => t.coef);
  if (!live.length) return '0';
  // 单项不带系数 1 也不带多余括号：sqrt(6)/4 不写成 (sqrt(6))/4
  const termStr = t => {
    const c = Math.abs(t.coef);
    const rad = t.k === 1 ? '' : `sqrt(${t.k})`;
    if (rad === '') return String(c);
    return (c === 1 ? '' : String(c)) + rad;
  };
  if (live.length === 1) {
    const t = live[0];
    const sg = t.coef < 0 ? '-' : '';
    return den === 1 ? sg + termStr(t) : `${sg}${termStr(t)}/${den}`;
  }
  const num = live.map((t, i) => {
    const body = termStr(t);
    if (i === 0) return (t.coef < 0 ? '-' : '') + body;
    return (t.coef < 0 ? '-' : '+') + body;
  }).join('');
  return den === 1 ? `(${num})` : `(${num})/${den}`;
}

/**
 * 根式串 → R 对象。rStr 的反函数。
 *
 * 为什么需要它：sq 存的是「距离的平方」，值是有理数就够了。
 *   len 存的是距离本身 —— 卷面上写 √2，事实里也写 √2，不平方。
 *   要把这种值读回来参与运算，就得先把 "sqrt(3)/2" 解析成 R。
 *
 * 只认 rStr 自己写得出的形状：整数、"a/b"、"sqrt(k)"、"c*sqrt(k)"、
 *   "c*sqrt(k)/d"、以及这些项用 +- 连起来再除以 d。别的形状返回 null，
 *   不猜 —— 解析错一次，后面整条链都是错的，而且不报错。
 */
export function parseR(src) {
  const s = String(src).replace(/\s+/g, '');
  if (!s) return null;
  // 分母只认末尾的 /数字。rStr 只会写出这一种分母。
  let body = s, den = 1;
  const md = /^(.*)\/(\d+)$/.exec(s);
  if (md) { body = md[1]; den = Number(md[2]); if (!den) return null; }
  // 多项式形式 rStr 会整体加括号：(1+sqrt(3))、(-1+sqrt(3))/2。去掉一层。
  if (body.startsWith('(') && body.endsWith(')')) body = body.slice(1, -1);
  // 末尾挂着的 +- 是断句不是符号 —— "sqrt(2)+" 不该被当成合法的 sqrt(2)。
  if (!body || body.endsWith('+') || body.endsWith('-')) return null;
  const terms = [];
  let i = 0, sign = 1;
  while (i < body.length) {
    if (body[i] === '+') { sign = 1; i++; continue; }
    if (body[i] === '-') { sign = -1; i++; continue; }
    let j = i;
    while (j < body.length && body[j] !== '+' && body[j] !== '-') j++;
    const tok = body.slice(i, j);
    if (!tok) return null;
    i = j;
    // rStr 写系数时不带星号（2sqrt(2)），手写时可能带（2*sqrt(2)），两种都认。
    let m = /^(\d+)\*?sqrt\((\d+)\)$/.exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: Number(m[2]) }); continue; }
    m = /^sqrt\((\d+)\)$/.exec(tok);
    if (m) { terms.push({ coef: sign, k: Number(m[1]) }); continue; }
    m = /^(\d+)$/.exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: 1 }); continue; }
    return null;
  }
  if (!terms.length) return null;
  return rMerge(terms, den);
}

/** 特殊角的根式值。只列 0~90 五个基准角，其余象限靠符号推。 */
const RAD_BASE = {
  0: { sin: R([{ coef: 0, k: 1 }]), cos: R([{ coef: 1, k: 1 }]), tan: R([{ coef: 0, k: 1 }]) },
  30: { sin: R([{ coef: 1, k: 1 }], 2), cos: R([{ coef: 1, k: 3 }], 2), tan: R([{ coef: 1, k: 3 }], 3) },
  45: { sin: R([{ coef: 1, k: 2 }], 2), cos: R([{ coef: 1, k: 2 }], 2), tan: R([{ coef: 1, k: 1 }]) },
  60: { sin: R([{ coef: 1, k: 3 }], 2), cos: R([{ coef: 1, k: 1 }], 2), tan: R([{ coef: 1, k: 3 }]) },
  90: { sin: R([{ coef: 1, k: 1 }]), cos: R([{ coef: 0, k: 1 }]), tan: null },
};
function specialRad(fn, deg) {
  let d = ((deg % 360) + 360) % 360;
  if (fn === 'tan' && (Math.abs(d - 90) < 1e-9 || Math.abs(d - 270) < 1e-9)) return null;
  let base, sg = 1;
  if (d <= 90) base = d;
  else if (d <= 180) { base = 180 - d; sg = fn === 'sin' ? 1 : -1; }
  else if (d <= 270) { base = d - 180; sg = fn === 'sin' ? -1 : fn === 'cos' ? -1 : 1; }
  else { base = 360 - d; sg = fn === 'sin' ? -1 : fn === 'cos' ? 1 : -1; }
  const hit = RAD_BASE[base];
  if (!hit || !hit[fn]) return null;
  return sg > 0 ? hit[fn] : rNeg(hit[fn]);
}

/** 非特殊角：拆成两个特殊角的和或差，走和角公式。
 *  75°=45°+30°、15°=45°-30°、105°=60°+45° —— 拆法不唯一，取第一个可行的。
 *  这是高考里「求 sin75°」的标准解法，不是数值近似。 */
function sumAngleRad(fn, deg) {
  const SP = [0, 30, 45, 60, 90, 120, 135, 150, 180, 210, 225, 240, 270, 300, 315, 330];
  const near = x => SP.some(v => Math.abs(v - x) < 1e-9);
  let pick = null;
  for (const a of SP) {
    if (near(deg - a)) { pick = { a, b: deg - a, op: '+' }; break; }
  }
  if (!pick) for (const a of SP) {
    if (near(deg + a)) { pick = { a: deg + a, b: a, op: '-' }; break; }
  }
  if (!pick) return null;
  const { a, b, op } = pick;
  const sa = specialRad('sin', a), ca = specialRad('cos', a);
  const sb = specialRad('sin', b), cb = specialRad('cos', b);
  if (!sa || !ca || !sb || !cb) return null;

  let val = null;
  if (fn === 'sin') {
    const p1 = rMul(sa, cb), p2 = rMul(ca, sb);
    val = op === '+' ? rAdd(p1, p2) : rSub(p1, p2);
  } else if (fn === 'cos') {
    const p1 = rMul(ca, cb), p2 = rMul(sa, sb);
    val = op === '+' ? rSub(p1, p2) : rAdd(p1, p2);
  } else {
    const ta = rDiv(sa, ca), tb = rDiv(sb, cb);
    if (!ta || !tb) return null;
    const num = op === '+' ? rAdd(ta, tb) : rSub(ta, tb);
    const den = op === '+' ? rSub(R([{ coef: 1, k: 1 }]), rMul(ta, tb))
                           : rAdd(R([{ coef: 1, k: 1 }]), rMul(ta, tb));
    val = rDiv(num, den);
  }
  if (!val) return null;
  const expr = `${fn}(${deg}°) = ${fn}(${a}°${op}${b}°)`;
  return { rad: val, expr, a, b, op };
}

/* ══════════ 二、角度解析 ══════════ */

/** 把各种角度写法折成度数。
 *  认：30°、30度、π/6、pi/6、-π/4、2π/3、0.5π
 *  不认就返回 NaN —— 宁可报「认不出这个角」，也不猜。
 */
export function parseAngle(src) {
  let s = String(src).trim()
    .replace(/π/g, 'pi').replace(/√\s*(\d+)/g, 'sqrt($1)').replace(/√/g, 'sqrt')
    .replace(/（/g, '(').replace(/）/g, ')').replace(/×/g, '*').replace(/÷/g, '/')
    .replace(/\s+/g, '');
  // 前导 + 号：「+π/3」这种从「ωx+φ」里切出来的偏移量天生带一个加号。
  //   不去掉的话，下面的分数正则 /^(-?\d*\.?\d*)/ 匹配不上 +，直接 NaN。
  if (s.startsWith('+')) s = s.slice(1);
  if (!s) return NaN;

  // 度数：30°、30度、30deg
  let m = /^(-?[\d.]+)\s*(?:°|度|deg)$/.exec(s);
  if (m) return Number(m[1]);

  // 弧度：带 pi 的算成 π 的倍数，不带 pi 的当成纯弧度值
  if (/pi/.test(s)) {
    const coef = s.replace(/pi/g, '');
    let k;
    if (coef === '' ) k = 1;
    else if (coef === '-') k = -1;
    else {
      // 形如 "2/3" 或 "2" 或 "0.5"
      const cm = /^(-?\d*\.?\d*)\/?(\d*\.?\d*)$/.exec(coef);
      if (!cm) return NaN;
      const a = cm[1] === '' || cm[1] === '-' ? (cm[1] === '-' ? -1 : 1) : Number(cm[1]);
      const b = cm[2] === '' ? 1 : Number(cm[2]);
      if (!isFinite(a) || !isFinite(b) || b === 0) return NaN;
      k = a / b;
    }
    return k * 180;
  }

  // 纯数字：默认当弧度（数学里 sin(1) 就是 1 弧度），但要避免把 30 当弧度
  //   —— 30 弧度 ≈ 1719°，明显不是题面想要的。所以超过 2π 的数字按度数处理。
  const n = Number(s);
  if (!isFinite(n)) return NaN;
  return Math.abs(n) > 2 * Math.PI + 1e-9 ? n : n * 180 / Math.PI;
}

/* ══════════ 三、求值 ══════════ */

/** 「sin(π/6)」「cos 60°」「tan(π/4) 的值」→ 精确值。
 *  多个函数并列时逐个答（「sin30°+cos60°」这种先不支持，那是表达式求值）。
 */
function evalTrig(text) {
  const hits = [];
  const re = /\b(sin|cos|tan)\s*[（(]?\s*([^，,。？?）)]+?)\s*[）)]?\s*(?:的值|等于多少|是多少|$|，|,|。|\+|-)/g;
  let m;
  while ((m = re.exec(text))) {
    const fn = m[1], argRaw = m[2].trim();
    // 参数里不能再有函数名，否则是嵌套（sin(cos x)），这一层不做
    if (/sin|cos|tan/.test(argRaw)) continue;
    const deg = parseAngle(argRaw);
    if (!isFinite(deg)) continue;
    let v = trigExact(fn, deg);
    let detail = '';
    // 非特殊角：拆成两个特殊角的和或差，走和角公式。
    //   75°、15°、105° 这些高考常考的角都在这一支 —— 直接给小数是不合格的，
    //   卷面答案要的是 (sqrt(6)+sqrt(2))/4 这种精确形式。
    if (v === null) {
      const sum = sumAngleRad(fn, deg);
      if (!sum) continue;
      v = rStr(sum.rad);
      detail = `${sum.expr}，按和角公式展开 = ${v}`;
    }
    hits.push({ fn, deg, argRaw, value: v, detail });
  }
  if (!hits.length) return null;

  // 只问一个就只答一个
  if (hits.length === 1) {
    const h = hits[0];
    return {
      ok: true, kind: '三角求值', value: h.value,
      text: h.detail
        ? `${h.detail} ≈ ${Math.round((h.fn === 'sin' ? Math.sin(h.deg * Math.PI / 180) : h.fn === 'cos' ? Math.cos(h.deg * Math.PI / 180) : Math.tan(h.deg * Math.PI / 180)) * 1e6) / 1e6}`
        : `${h.fn}(${h.argRaw}) = ${h.value}`,
    };
  }
  return {
    ok: true, kind: '三角求值',
    text: hits.map(h => `${h.fn}(${h.argRaw}) = ${h.value}`).join('，'),
    value: hits.map(h => h.value),
  };
}

/* ══════════ 四、恒等变换 ══════════ */

/** 从题面里抠「sinα = 3/5」这样的已知，返回 {fn, name, value}。 */
/** 「3/5」这种分数不能直接 Number —— Number('3/5') 是 NaN，
 *  于是「已知 sinα=3/5，求 sin2α」会静默地什么都算不出来。 */
function numOf(str) {
  const t = String(str).trim();
  const m = /^(-?\d*\.?\d*)\/(\d*\.?\d*)$/.exec(t);
  if (m) {
    const a = m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : Number(m[1]);
    const b = m[2] === '' ? 1 : Number(m[2]);
    return b ? a / b : NaN;
  }
  const v = Number(t);
  return isFinite(v) ? v : NaN;
}

function pickKnown(text) {
  const out = [];
  const re = /\b(sin|cos|tan)\s*([a-zA-Zαβθ])\s*=\s*(-?[\d./]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const v = numOf(m[3]);
    if (isFinite(v)) out.push({ fn: m[1], name: m[2], value: v });
  }
  return out;
}

/** 二倍角：已知 sinα / cosα / tanα 求 sin2α、cos2α、tan2α。
 *
 *  三条公式各挑最省事的那一支：
 *    cos2α = 1 - 2sin²α   已知 sin 时用（一步）
 *          = 2cos²α - 1   已知 cos 时用（一步）
 *          = cos²α - sin²α 两个都知道时用
 *  挑错支不影响结果，但多算一步就多一次出错的机会。
 */
/** 同角关系求值：已知一个三角函数值，求另一个。
 *
 *  这是三角里最容易被「取正根」糊过去的地方。sin^2+cos^2=1 只能定绝对值，
 *  符号由象限决定 —— 不给象限就是两支，不能默认取正。
 *  给了象限就唯一，这时必须把「为什么是这个号」说出来，否则和猜没区别。
 */
const QUAD_SIGN = { 1: { sin: 1, cos: 1, tan: 1 }, 2: { sin: 1, cos: -1, tan: -1 },
                    3: { sin: -1, cos: -1, tan: 1 }, 4: { sin: -1, cos: 1, tan: -1 } };

function quadrantOf(text) {
  if (/第二象限/.test(text)) return 2;
  if (/第三象限/.test(text)) return 3;
  if (/第四象限/.test(text)) return 4;
  if (/第一象限|锐角/.test(text)) return 1;
  return 0;
}

function sameAngle(text) {
  const known = pickKnown(text);
  if (known.length !== 1) return null;      // 给了两个以上就不是「同角求另一个」
  const k = known[0];
  const name = k.name;
  const flat = text.replace(/\s+/g, '');

  // 问的是哪个：求 cosα / 求 tanα / 求 sinα
  const wants = {};
  for (const fn of ['sin', 'cos', 'tan']) {
    wants[fn] = new RegExp(`求\\s*${fn}\\s*[a-zA-Zαβθ]|${fn}\\s*${name}\\s*的值`).test(flat);
  }
  if (wants[k.fn]) wants[k.fn] = false;     // 问的就是已知的那个，不重复答
  if (!wants.sin && !wants.cos && !wants.tan) return null;

  const L = lawOf('trig_pythagorean');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「同角三角函数平方关系」这条法则，算不出来' };
  }
  const why = lawWhy('trig_pythagorean');
  const q = quadrantOf(text);
  const sign = q ? QUAD_SIGN[q] : null;
  const qTxt = q ? `α 在${['', '第一', '第二', '第三', '第四'][q]}象限` : '';

  // 先算出 sin、cos、tan 三者的绝对值
  let av = { sin: null, cos: null, tan: null };
  const v = k.value;
  if (k.fn === 'sin') {
    if (Math.abs(v) > 1 + 1e-9) return { ok: false, kind: '缺条件', reason: `sin${name} = ${v} 超出了 [-1, 1]，这样的角不存在` };
    av.sin = Math.abs(v); av.cos = Math.sqrt(Math.max(0, 1 - v * v));
    av.tan = av.cos < 1e-12 ? null : av.sin / av.cos;
  } else if (k.fn === 'cos') {
    if (Math.abs(v) > 1 + 1e-9) return { ok: false, kind: '缺条件', reason: `cos${name} = ${v} 超出了 [-1, 1]，这样的角不存在` };
    av.cos = Math.abs(v); av.sin = Math.sqrt(Math.max(0, 1 - v * v));
    av.tan = av.cos < 1e-12 ? null : av.sin / av.cos;
  } else {
    av.tan = Math.abs(v); av.cos = 1 / Math.sqrt(1 + v * v); av.sin = av.tan * av.cos;
  }

  const parts = [];
  const vals = {};
  for (const fn of ['sin', 'cos', 'tan']) {
    if (!wants[fn]) continue;
    if (av[fn] === null) { parts.push(`${fn}${name} 不存在（分母为 0）`); continue; }
    if (!sign) {
      // 没给象限：两个号都要给，不能默认取正。
      vals[fn] = [av[fn], -av[fn]];
      parts.push(`${fn}${name} = ±${exactStr(av[fn])}`);
      continue;
    }
    const sgn = sign[fn];
    const sv = sgn > 0 ? av[fn] : -av[fn];
    vals[fn] = sv;
    parts.push(`${fn}${name} = ${exactStr(sv)}`);
  }

  const notes = [];
  if (k.fn === 'sin') notes.push(`由 sin²${name} + cos²${name} = 1 得 |cos${name}| = ${exactStr(av.cos)}`);
  else if (k.fn === 'cos') notes.push(`由 sin²${name} + cos²${name} = 1 得 |sin${name}| = ${exactStr(av.sin)}`);
  else notes.push(`由 1 + tan²${name} = 1/cos²${name} 得 |cos${name}| = ${exactStr(av.cos)}`);
  if (q) notes.push(`${qTxt}，符号按「一全正、二正弦、三正切、四余弦」定`);
  else notes.push(`题面没给${name}的象限 —— 平方关系只能定绝对值，符号定不了，所以答案是两支。`
    + `补一句「${name} 在第几象限」就能唯一确定`);
  if (why) notes.push(`依据：${why}`);
  return { ok: true, kind: '同角关系', values: vals, text: parts.join('；') + `（${notes.join('；')}）` };
}

function doubleAngle(text) {
  const known = pickKnown(text);
  if (!known.length) return null;
  const name = known[0].name;
  const s = known.find(k => k.fn === 'sin');
  const c = known.find(k => k.fn === 'cos');
  const t = known.find(k => k.fn === 'tan');

  const wants = {
    sin2: /sin\s*2\s*[a-zA-Zαβθ]|sin2/.test(text.replace(/\s/g, '')) || /求\s*sin2/.test(text),
    cos2: /cos\s*2\s*[a-zA-Zαβθ]|cos2/.test(text.replace(/\s/g, '')) || /求\s*cos2/.test(text),
    tan2: /tan\s*2\s*[a-zA-Zαβθ]|tan2/.test(text.replace(/\s/g, '')) || /求\s*tan2/.test(text),
  };
  if (!wants.sin2 && !wants.cos2 && !wants.tan2) return null;

  const parts = [];
  const vals = {};
  // 记下实际用的是哪几条法则 —— 依据链必须跟着实际走的那一支印，
  //   不能按「理论上该用哪条」印。已知余弦却印「余弦二倍角（已知正弦）」，比不印还糟。
  let usedLaw = '';
  let usedUniversal = false;

  // 公式全部从义原库取，本文件不再写死任何一条。
  //   取不到就是义原没接上，必须报错 —— 不许退回硬编码，
  //   不然「义原没接上」和「义原接上了但算错」会变成同一件事。
  const missing = [];
  const useLaw = (forCalc, bind) => {
    const t = lawText(forCalc, bind);
    if (!t) missing.push(forCalc);
    return t;
  };

  if (wants.sin2) {
    // 只知道一个三角函数值时，另一个靠平方关系补。
    let sv = s ? s.value : null, cv = c ? c.value : null;
    if (sv === null && cv !== null) sv = Math.sqrt(Math.max(0, 1 - cv * cv));
    if (cv === null && sv !== null) cv = Math.sqrt(Math.max(0, 1 - sv * sv));
    // 只给了 tanα：走万能公式，不必先求 sin、cos。
    //   这不是抄近路 —— 1+t² 恒正，开方那一步被消掉了，所以不用判象限，
    //   答案也不会漏掉正负两支。硬走平方关系反而会丢一半答案。
    if (sv === null && cv === null && t) {
      const v = 2 * t.value / (1 + t.value * t.value);
      // 只查存在性，不印义原里那条完整 form —— 那条把 sin2/cos2/tan2 三支写在一起，
      //   印出来会把答案挤到一长串公式后面。这里只印真正用到的那一支。
      if (!lawText('trig_universal', { u: name })) missing.push('trig_universal');
      else {
        vals.sin2 = v;
        parts.push(`sin2${name} = 2tan${name}/(1+tan²${name}) = 2×${exactStr(t.value)}/(1+${exactStr(t.value * t.value)}) = ${exactStr(v)}`);
        usedLaw = usedLaw || 'trig_universal';
        usedUniversal = true;
      }
    }
    if (sv !== null && cv !== null) {
      const v = 2 * sv * cv;
      const f = useLaw('trig_double_sin', { u: name });
      if (f) { vals.sin2 = v; parts.push(`${f} = ${exactStr(v)}`); usedLaw = usedLaw || 'trig_double_sin'; }
    }
  }
  if (wants.cos2) {
    let v = null, law = '';
    // 三支公式挑最省事的那一支 —— 给了 sin 用 1-2sin²，给了 cos 用 2cos²-1。
    //   挑错支不影响结果，但多算一步就多一次出错的机会。
    if (s) { v = 1 - 2 * s.value * s.value; law = 'trig_double_cos_sin'; }
    else if (c) { v = 2 * c.value * c.value - 1; law = 'trig_double_cos_cos'; }
    else if (t) { v = (1 - t.value * t.value) / (1 + t.value * t.value); law = 'trig_double_cos_tan'; }
    if (v !== null) {
      const f = useLaw(law, { u: name });
      if (f) { vals.cos2 = v; parts.push(`${f} = ${exactStr(v)}`); usedLaw = usedLaw || law; }
    }
  }
  if (wants.tan2 && t) {
    const v = 2 * t.value / (1 - t.value * t.value);
    const f = useLaw('trig_double_tan', { u: name });
    if (f) { vals.tan2 = v; parts.push(`${f} = ${exactStr(v)}`); usedLaw = usedLaw || 'trig_double_tan'; }
  }
  if (missing.length) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺这几条三角法则：${missing.join('、')}。公式没有备份，缺了就算不出来` };
  }
  if (!parts.length) return null;

  // 平方关系只能给绝对值，符号取决于象限。这一点必须说出来 ——
  //   不说的话「sinα=3/5 求 sin2α」会被当成唯一答案，而实际有正负两支。
  const notes = [];
  // 万能公式那一支不用判象限 —— 分母 1+t² 恒正，开方被消掉了。
  //   这里要分开，不然会把「平方关系取正根」的警告贴到不需要它的答案上。
  if ((!s || !c) && wants.sin2 && !usedUniversal) {
    notes.push(`只给了一个三角函数值，另一个按平方关系取正根；若${name}在第二、四象限，sin2${name} 取负`);
  }
  // 依据链只印一次，印在最前面那条法则上 —— 三条公式的上游是同一条和角公式，
  //   每条后面都挂一遍「← 和角公式 ← 三角恒等式」会把答案挤没了。
  const why = usedLaw ? lawWhy(usedLaw) : '';
  if (why) notes.push(`依据：${why}`);
  return {
    ok: true, kind: '二倍角', values: vals,
    text: parts.join('；') + (notes.length ? `（${notes.join('；')}）` : ''),
  };
}

/** 辅助角：a·sinx + b·cosx = √(a²+b²)·sin(x+φ)，其中 tanφ = b/a。
 *
 *  这是三角里唯一一个「合并」型变换 —— 别的公式都是拆，只有它是并。
 *  并完才能求周期、最值、单调区间，所以它常是解题的第一步。
 */
/** 系数解析：空、负号、小数、sqrt(n) 都认。
 *  三角题里的系数八成带根号（sinx + √3cosx 是最典型的一个），
 *  只认 [\d.] 会让最常见的那个例子一个都命不中。 */
function coefNum(str) {
  if (str === '' || str === '+') return 1;
  if (str === '-') return -1;
  const m = /^(-?\d*\.?\d*)\*?sqrt\((\d+)\)$/.exec(str);
  if (m) {
    const k = m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : Number(m[1]);
    return k * Math.sqrt(Number(m[2]));
  }
  const v = Number(str);
  return isFinite(v) ? v : NaN;
}

function auxAngle(text) {
  const s = text.replace(/\s+/g, '').replace(/π/g, 'pi')
    .replace(/√\s*(\d+)/g, 'sqrt($1)').replace(/√/g, 'sqrt');
  const m = /(-?[\d.]*(?:sqrt\(\d+\))?)\*?sin\s*([a-zA-Z])\s*([+-])\s*(-?[\d.]*(?:sqrt\(\d+\))?)\*?cos\s*\2/.exec(s);
  if (!m) return null;
  const a = coefNum(m[1]);
  const b = (m[3] === '-' ? -1 : 1) * Math.abs(coefNum(m[4]));
  const R = Math.sqrt(a * a + b * b);
  const phi = Math.atan2(b, a);   // 用 atan2 而不是 atan：atan 丢象限

  // φ 印成 π 的有理倍。tanφ = b/a，常见的是 π/6、π/4、π/3。
  const phiDeg = phi * 180 / Math.PI;
  const degStr = Math.abs(phiDeg - Math.round(phiDeg)) < 1e-9 ? `${Math.round(phiDeg)}°` : null;
  const piStr = (() => {
    const k = phi / Math.PI;
    for (const [v, str] of [[1 / 6, 'pi/6'], [1 / 4, 'pi/4'], [1 / 3, 'pi/3'], [1 / 2, 'pi/2'],
                            [-1 / 6, '-pi/6'], [-1 / 4, '-pi/4'], [-1 / 3, '-pi/3'], [-1 / 2, '-pi/2'],
                            [2 / 3, '2pi/3'], [3 / 4, '3pi/4'], [5 / 6, '5pi/6']]) {
      if (Math.abs(k - v) < 1e-9) return str;
    }
    return null;
  })();

  // 义原库里必须有这条法则。查不到就算不出来 —— 不许退回硬编码。
  //
  //   这里没有把公式做成纯文本模板去代入，因为「√(a²+b²)」代入 a=√3 之后
  //   会变成 sqrt(sqrt(3)^2+...)，比不代入还难读。文本模板适合印「公式原型」，
  //   不适合做符号运算 —— 那是 calculus.js 的 AST 引擎该干的事。
  //   所以公式结构留在代码里，义原库负责「这条法则存在」和「依据链」。
  const L = lawOf('trig_aux_angle');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里没有「辅助角公式」这条法则，合成算不出来' };
  }

  const Rs = exactStr(R);
  const phiTxt = piStr ? (piStr.startsWith('-') ? ` - ${piStr.slice(1)}` : ` + ${piStr}`)
                       : (phiDeg >= 0 ? ` + ${Math.round(phiDeg * 100) / 100}°` : ` - ${Math.abs(Math.round(phiDeg * 100) / 100)}°`);
  // 左边保留用户的原式（只去空格），不做重印 ——
  //   重印会把 √3 变成 sqrt(3)，用户会以为「我输的和它算的不是一个式子」。
  const lhs = m[0];
  const why = lawWhy('trig_aux_angle');
  return {
    ok: true, kind: '辅助角', R, phi, phiDeg, lawKey: L.key,
    text: `${lhs} = ${Rs}·sin(${m[2]}${phiTxt})`
      + (degStr ? `，φ = ${degStr}` : '')
      + (why ? `（依据：${why}）` : ''),
  };
}

/* ══════════ 四·五、恒等变形（降幂 / 半角 / 积化和差 / 和差化积） ══════════ */

/** 这四条和「二倍角」不是同一类问题。
 *
 *  二倍角是「已知一个三角函数值，求另一个值」—— 是算。
 *  这四条是「把一个式子换成另一个形状」—— 是变形。
 *  变形本身不是答案，它的价值在于换完之后能算、能比、能判符号。
 *  所以入口分开：doubleAngle 管算，identTransform 管变。
 *
 *  公式全在义原库里，这里只做三件事：认出题型、查表、代入算值。
 */

/** α 的象限 → α/2 的符号。
 *
 *  这里有一条比背口诀可靠的事实：α ∈ (0, 2π) 时 α/2 ∈ (0, π)，
 *  所以 **sin(α/2) 恒非负**，永远不需要选负号。
 *  真正需要判号的只有 cos(α/2) 和 tan(α/2)：
 *    α 在第一、二象限 → α/2 ∈ (0, π/2) → 都为正
 *    α 在第三、四象限 → α/2 ∈ (π/2, π) → 都为负
 *  也就是说，它们只看 α 的「上半 / 下半」，不看左右。
 */
function pickQuadrant(text) {
  if (/锐角|第一象限/.test(text)) return { q: 1, label: 'α 为锐角（第一象限）' };
  if (/第二象限/.test(text)) return { q: 2, label: 'α 在第二象限' };
  if (/第三象限/.test(text)) return { q: 3, label: 'α 在第三象限' };
  if (/第四象限/.test(text)) return { q: 4, label: 'α 在第四象限' };
  return null;
}

/** 半角：已知 cosα，求 sin(α/2) / cos(α/2) / tan(α/2)。
 *
 *  三条都从余弦降幂反解出来：
 *    sin²(α/2) = (1 - cosα)/2    cos²(α/2) = (1 + cosα)/2
 *  正负号不能丢，也不能自己定 —— 见 pickQuadrant 的说明。
 *  题面没给象限时只答 sin，其余明确说「缺象限判不了号」。
 */
function halfAngle(text) {
  const m = /(sin|cos|tan)\s*[（(]?\s*([a-zA-Zαβθ])\s*\/\s*2\s*[）)]?/.exec(text);
  if (!m) return null;
  const fn = m[1], name = m[2];
  const known = pickKnown(text).find(k => k.name === name && k.fn === 'cos');
  if (!known) return null;

  const L_SIN = lawOf('trig_half_sin'), L_COS = lawOf('trig_half_cos');
  if (!L_SIN || !L_COS) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺${!L_SIN ? '正弦半角' : ''}${!L_SIN && !L_COS ? '、' : ''}${!L_COS ? '余弦半角' : ''}，半角算不出来` };
  }

  const cv = known.value;
  const quad = pickQuadrant(text);
  const sinV = Math.sqrt(Math.max(0, (1 - cv) / 2));
  const cosMag = Math.sqrt(Math.max(0, (1 + cv) / 2));
  // α 在一二象限 → cos(α/2) 正；三四象限 → 负。没给象限就判不了。
  const cosSign = quad ? (quad.q <= 2 ? 1 : -1) : 0;
  const cosV = cosSign * cosMag;

  const half = `(${name}/2)`;
  const cvS = exactStr(cv);
  const parts = [];

  if (fn === 'sin') {
    const f = lawText('trig_half_sin', { u: name });
    parts.push(`${f.replace('sin²' + name, `sin²${half}`)} = sqrt((1 - ${cvS})/2) = ${radStr(sinV)}`);
  } else if (fn === 'cos') {
    if (!cosSign) {
      return { ok: false, kind: '缺条件',
        reason: `cos${half} 的号判不了 —— 需要知道 ${name} 在哪一象限。`
          + `α 在一二象限取正，三四象限取负；不说象限，答案就是两支` };
    }
    parts.push(`cos${half} = ${cosSign > 0 ? '' : '-'}sqrt((1 + ${cvS})/2) = ${radStr(cosV)}`);
  } else {
    if (!cosSign) {
      return { ok: false, kind: '缺条件',
        reason: `tan${half} 的号判不了 —— 需要知道 ${name} 在哪一象限` };
    }
    parts.push(`tan${half} = ${cosSign > 0 ? '' : '-'}sqrt((1 - ${cvS})/(1 + ${cvS})) = ${radStr(cosV === 0 ? NaN : sinV / cosV)}`);
  }

  const notes = [];
  // 这条只在问 sin 时说 —— 问 cos 的时候「sin 恒非负」是句无关的话，
  //   而「cos 取正还是取负」才是答案的关键。
  if (fn === 'sin') notes.push(`sin${half} 恒非负 —— ${name} 在 (0, 2π) 内时 ${name}/2 落在 (0, π)，正弦在这一段不出负值`);
  else if (quad) notes.push(quad.label + '，' + (cosSign > 0 ? `cos${half} 取正` : `cos${half} 取负`));
  const why = lawWhy(fn === 'sin' ? 'trig_half_sin' : 'trig_half_cos');
  if (why) notes.push(`依据：${why}`);
  return { ok: true, kind: '半角', value: fn === 'sin' ? sinV : cosV,
    text: parts.join('；') + `（${notes.join('；')}）` };
}

/** 降幂：sin²α / cos²α 换成含 cos2α 的一次式，或者直接求值。
 *
 *  降幂公式的用途不是「化简好看」，是**把次数降下来才能积分**。
 *  中学阶段它主要出现在「求 sin²α + sinαcosα 的值」这类题里 ——
 *  平方项和乘积项都得先降成 2α 的一次式，式子才能合并。
 */
function powerReduce(text) {
  const m = /(sin|cos)\s*(?:²|\^2|\*\*2)\s*([a-zA-Zαβθ])/.exec(text);
  if (!m) return null;
  const fn = m[1], name = m[2];
  if (!/降幂|的值|求/.test(text)) return null;

  const known = pickKnown(text);
  const s = known.find(k => k.name === name && k.fn === 'sin');
  const c = known.find(k => k.name === name && k.fn === 'cos');
  if (!s && !c) return null;

  // sin²α = (1 - cos2α)/2，cos²α = (1 + cos2α)/2。
  //   cos2α 用另一条二倍角现算，不额外引公式。
  let cos2 = null, src = '';
  if (c) { cos2 = 2 * c.value * c.value - 1; src = `cos2${name} = 2cos²${name} - 1 = ${exactStr(cos2)}`; }
  else if (s) { cos2 = 1 - 2 * s.value * s.value; src = `cos2${name} = 1 - 2sin²${name} = ${exactStr(cos2)}`; }

  const lawKey = fn === 'sin' ? 'trig_reduce_sin' : 'trig_reduce_cos';
  const L = lawOf(lawKey);
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺「${fn === 'sin' ? '正弦' : '余弦'}降幂」，降幂算不出来` };
  }

  const v = fn === 'sin' ? (1 - cos2) / 2 : (1 + cos2) / 2;
  const sign = fn === 'sin' ? '-' : '+';
  const why = lawWhy(lawKey);
  return {
    ok: true, kind: '降幂', value: v,
    text: `${fn}²${name} = (1 ${sign} cos2${name})/2，先算 ${src}，代入得 ${exactStr(v)}`
      + (why ? `（依据：${why}）` : ''),
  };
}

/** 从「sin75°」这种写法里抠出函数名和度数。特殊角表外也认 —— 积化和差
 *  本来就是用来处理非特殊角的，认不出 75° 这条公式就没用了。
 */
function pickTrigTerm(str) {
  const m = /^(sin|cos|tan)\s*([^()（）]+?)\s*$/.exec(String(str).trim());
  if (!m) return null;
  const deg = parseAngle(m[2]);
  if (!isFinite(deg)) return null;
  return { fn: m[1], deg, argRaw: m[2].trim() };
}

/** 积化和差：sinαcosβ 这类乘积换成和差。
 *
 *  为什么要换：乘积判断不了符号，和差可以。所以它在解三角不等式、
 *  判断单调性时出现。数值上乘积直接乘也行，但那样得不出「等于 sin90°+sin60° 的一半」
 *  这种能继续化简的形式。
 */
function productToSum(text) {
  // sin75°cos15° / sin75°·cos15° / cos75°cos15°
  const re = /(sin|cos)\s*([0-9.]+\s*(?:°|度)|pi\/\d+)\s*[·*×]?\s*(sin|cos)\s*([0-9.]+\s*(?:°|度)|pi\/\d+)/;
  const m = re.exec(text);
  if (!m) return null;
  const a = pickTrigTerm(`${m[1]}${m[2]}`), b = pickTrigTerm(`${m[3]}${m[4]}`);
  if (!a || !b) return null;

  // 库里的 for_calc 是短名（sc / cc / ss），不是 sin_cos 这种长名。
  const key = a.fn === 'sin' && b.fn === 'cos' ? 'trig_prod_sum_sc'
    : a.fn === 'cos' && b.fn === 'cos' ? 'trig_prod_sum_cc'
    : a.fn === 'sin' && b.fn === 'sin' ? 'trig_prod_sum_ss' : null;
  if (!key) return null;
  const L = lawOf(key);
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺这条积化和差法则（${a.fn}×${b.fn}），算不出来` };
  }

  const u = a.deg, v = b.deg;
  // 三条的展开各不相同，但形状一样：「两个和差角的三角函数之和 / 2」。
  //   项和符号直接从公式本身来，不在代码里另抄一份 —— 抄一份就多一处会写错的地方。
  //   注意 cc 是 (cos(u-v) + cos(u+v))，差角在前；ss 是 (cos(u-v) - cos(u+v))，也是差角在前。
  //   这两条如果按「和在前」写，sin75cos15 会算成 (sin90+sin60)/2 之外的错值。
  let terms;
  if (key === 'trig_prod_sum_sc') terms = [[u + v, 1, 'sin'], [u - v, 1, 'sin']];
  else if (key === 'trig_prod_sum_cc') terms = [[u - v, 1, 'cos'], [u + v, 1, 'cos']];
  else terms = [[u - v, 1, 'cos'], [u + v, -1, 'cos']];

  const vals = terms.map(([d, sg, fn]) => {
    const e = trigExact(fn, d);
    const num = fn === 'sin' ? Math.sin(d * Math.PI / 180) : Math.cos(d * Math.PI / 180);
    return { d, sg, fn, exact: e, num: sg * num };
  });
  const total = vals.reduce((acc, t) => acc + t.num, 0) / 2;

  // 公式原型从义原库取，代入 u/v 得左式；右边按项逐个印。
  const proto = lawText(key, { u: a.argRaw, v: b.argRaw }) || `${m[0]} = (…)/2`;
  const rhs = vals.map((t, i) => {
    const sign = i === 0 ? '' : (t.sg > 0 ? ' + ' : ' - ');
    const mag = t.exact !== null ? t.exact : radStr(Math.abs(t.num));
    // 符号只出现一次：要么在项前面，要么并进值里。两边都写就成了「+ sin(x) = + 1」。
    // 0 不加负号 —— 「-0」不是数学写法，是浮点的痕迹。
    const body = (t.sg < 0 && mag !== '0') ? (mag.startsWith('-') ? mag.slice(1) : '-' + mag) : mag;
    return `${sign}${t.fn}(${t.d}°) = ${body}`;
  }).join('');

  const why = lawWhy(key);
  return {
    ok: true, kind: '积化和差', value: total,
    text: `${proto} = (${rhs})/2 = ${exactStr(total)}`
      + (why ? `（依据：${why}）` : ''),
  };
}

/** 和差化积：sinα ± sinβ 换成乘积。
 *
 *  和积化和差是一对反向操作。判断用哪个看题面要什么：
 *  要「化简成积」就用这条，要「拆成和」就用上一条。
 */
function sumToProduct(text) {
  const re = /(sin|cos)\s*([0-9.]+\s*(?:°|度)|pi\/\d+)\s*([+\-])\s*(sin|cos)\s*([0-9.]+\s*(?:°|度)|pi\/\d+)/;
  const m = re.exec(text);
  if (!m) return null;
  const a = pickTrigTerm(`${m[1]}${m[2]}`), b = pickTrigTerm(`${m[4]}${m[5]}`);
  if (!a || !b) return null;
  if (a.fn !== b.fn) return null;  // 一正一余是积化和差的活，不是这条

  const isSin = a.fn === 'sin', plus = m[3] === '+';
  const key = isSin ? (plus ? 'eq_trig_sum_to_product_sin_p' : 'eq_trig_sum_to_product_sin_m')
    : (plus ? 'eq_trig_sum_to_product_cos_p' : 'eq_trig_sum_to_product_cos_m');
  const L = lawOf(key);
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺这条和差化积法则（${a.fn}${m[3]}${b.fn}），算不出来` };
  }

  const u = a.deg, v = b.deg;
  const halfSum = (u + v) / 2, halfDiff = (u - v) / 2;
  // 四条写出来长短不一，但其实是同一个形状：
  //   sin u + sin v =  2·sin((u+v)/2)·cos((u-v)/2)
  //   sin u - sin v =  2·cos((u+v)/2)·sin((u-v)/2)
  //   cos u + cos v =  2·cos((u+v)/2)·cos((u-v)/2)
  //   cos u - cos v = -2·sin((u+v)/2)·sin((u-v)/2)
  //   一律是 coef · f1(halfSum) · f2(halfDiff)，只有 coef 和两个函数名在变。
  //   按这个形状写，就不会出现「sin 差那支把参数顺序搞反」这种错 ——
  //   第一版正是这么错的：算成 cos(30°)sin(45°) = √6/2，正确答案是 √2/2。
  const coef = (isSin || plus) ? 2 : -2;
  const f1 = isSin ? (plus ? 'sin' : 'cos') : (plus ? 'cos' : 'sin');
  const f2 = isSin ? (plus ? 'cos' : 'sin') : (plus ? 'cos' : 'sin');
  const order = [f1, f2];
  const args = [halfSum, halfDiff];

  const e1 = trigExact(order[0], args[0]), e2 = trigExact(order[1], args[1]);
  const n1 = order[0] === 'sin' ? Math.sin(args[0] * Math.PI / 180) : Math.cos(args[0] * Math.PI / 180);
  const n2 = order[1] === 'sin' ? Math.sin(args[1] * Math.PI / 180) : Math.cos(args[1] * Math.PI / 180);
  const total = coef * n1 * n2;

  const p1 = e1 !== null ? e1 : radStr(n1);
  const p2 = e2 !== null ? e2 : radStr(n2);
  const why = lawWhy(key);
  return {
    ok: true, kind: '和差化积', value: total,
    text: `${m[0]} = ${coef}·${order[0]}(${radToNice(args[0] * Math.PI / 180)})·${order[1]}(${radToNice(args[1] * Math.PI / 180)})`
      + ` = ${coef}·(${p1})·(${p2}) = ${radStr(total)}`
      + (why ? `（依据：${why}）` : ''),
  };
}

/** 恒等变形的总入口。顺序：半角 → 降幂 → 和差化积 → 积化和差。
 *
 *  顺序有讲究：
 *    半角最具体（题面里写着 α/2），先认；
 *    降幂次之（要 sin² 这种明确写法）；
 *    和差化积 / 积化和差处理的是具体角度的式子，互斥，先后无所谓。
 */
function identTransform(text) {
  return halfAngle(text) || powerReduce(text) || sumToProduct(text) || productToSum(text) || null;
}

/* ══════════ 五、解三角形 ══════════ */

/** 从题面抠「a=2」「b=3」「A=60°」「C=π/3」这样的边角已知。
 *  大写是角，小写是边 —— 这个区分是解三角形的全部约定，不能搞混。
 */
/** 边长解析：认 2、1.5、3/4、sqrt(3)、√3、2sqrt(3)。
 *  只写 Number(raw) 会让「a=2,b=√3,A=60°」整题静默失效 —— 题面里一个边认不出来，
 *  三条已知就只剩两条，解三角形直接判「条件不够」。根号边长是高考里的常态写法。 */
function parseSideVal(raw) {
  const t = String(raw).trim().replace(/√\s*(\d+)/g, 'sqrt($1)');
  let m = /^(\d+(?:\.\d+)?)?\*?sqrt\((\d+(?:\.\d+)?)\)$/.exec(t);
  if (m) return (m[1] ? Number(m[1]) : 1) * Math.sqrt(Number(m[2]));
  m = /^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/.exec(t);
  if (m) return Number(m[1]) / Number(m[2]);
  const v = Number(t);
  return isFinite(v) ? v : NaN;
}

function pickTriangle(text) {
  const sides = {}, angles = {};
  const re = /\b([aAcCbB])\s*=\s*([^，,。；;\s]+)/g;
  let m;
  while ((m = re.exec(text))) {
    const k = m[1], raw = m[2];
    if (/^[A-Z]$/.test(k)) {
      const d = parseAngle(raw);
      if (isFinite(d)) angles[k] = d;
    } else {
      const v = parseSideVal(raw);
      if (isFinite(v)) sides[k] = v;
    }
  }
  return { sides, angles };
}

/** 余弦定理求第三边：c² = a² + b² - 2ab·cosC */
function solveTriangle(text) {
  const { sides, angles } = pickTriangle(text);
  const sn = Object.keys(sides).length, an = Object.keys(angles).length;
  if (sn + an < 3) return null;

  const S = ['a', 'b', 'c'], A = ['A', 'B', 'C'];
  const out = [];
  let work = { ...sides };
  let wa = { ...angles };

  // 问哪个答哪个。中间步骤该算还得算，但不该印出来 ——
  //   「a=2，b=3，C=60°，求 c」只问 c，把 A、B 一起答出来是噪音，
  //   而且那两个角是近似的（40.89°），混在精确的 sqrt(7) 旁边更显得脏。
  const wants = new Set();
  for (const mm of text.matchAll(/求\s*(?:边|角)?\s*([abcABC])(?![a-zA-Z])/g)) wants.add(mm[1]);
  const wantArea = /面积/.test(text);

  // 解三角形的全部工具就是这三条。缺一条就算不出来 —— 不许退回硬编码。
  const L_SIN = lawOf('trig_law_sines'), L_COS = lawOf('trig_law_cosines'), L_AREA = lawOf('trig_area_sas');
  if (!L_SIN || !L_COS) {
    const miss = [!L_SIN && '正弦定理', !L_COS && '余弦定理'].filter(Boolean);
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺${miss.join('、')}，解三角形算不出来` };
  }

  // ① 两边夹角 → 第三边（余弦定理）
  for (const [p, q, r] of [['a', 'b', 'C'], ['b', 'c', 'A'], ['a', 'c', 'B']]) {
    if (work[p] !== undefined && work[q] !== undefined && wa[r] !== undefined && work[r === 'C' ? 'c' : r === 'A' ? 'a' : 'b'] === undefined) {
      const target = r === 'C' ? 'c' : r === 'A' ? 'a' : 'b';
      const cosv = Math.cos(wa[r] * Math.PI / 180);
      const v2 = work[p] ** 2 + work[q] ** 2 - 2 * work[p] * work[q] * cosv;
      if (v2 <= 0) continue;
      const v = Math.sqrt(v2);
      work[target] = v;
      out.push({ sym: target, law: 'cos',
        text: `${target} = sqrt(${work[p]}^2 + ${work[q]}^2 - 2*${work[p]}*${work[q]}*cos${r}) = ${exactStr(v)}` });
    }
  }

  // ② 两角一边 → 另一边（正弦定理）。先补第三角。
  if (an >= 2) {
    const known = Object.keys(wa);
    const missing = A.find(x => wa[x] === undefined);
    if (missing) {
      wa[missing] = 180 - known.reduce((s, k) => s + wa[k], 0);
      out.push({ sym: missing, text: `${missing} = 180° - ${known.map(k => wa[k] + '°').join(' - ')} = ${wa[missing]}°` });
    }
    // 已知一边，其余边按正弦定理
    const sideKnown = Object.keys(work)[0];
    if (sideKnown) {
      const angOf = { a: 'A', b: 'B', c: 'C' }[sideKnown];
      for (const sd of S) {
        if (work[sd] !== undefined) continue;
        const an2 = { a: 'A', b: 'B', c: 'C' }[sd];
        if (wa[an2] === undefined) continue;
        const v = work[sideKnown] * Math.sin(wa[an2] * Math.PI / 180) / Math.sin(wa[angOf] * Math.PI / 180);
        work[sd] = v;
        out.push({ sym: sd, law: 'sin',
          text: `${sd} = ${sideKnown}·sin${an2}/sin${angOf} = ${exactStr(v)}` });
      }
    }
  }

  // ③ 三边 → 求角（余弦定理反用）
  if (Object.keys(work).length === 3) {
    for (const [ang, p, q, r] of [['A', 'b', 'c', 'a'], ['B', 'a', 'c', 'b'], ['C', 'a', 'b', 'c']]) {
      if (wa[ang] !== undefined) continue;
      const cosv = (work[p] ** 2 + work[q] ** 2 - work[r] ** 2) / (2 * work[p] * work[q]);
      if (Math.abs(cosv) > 1 + 1e-9) continue;
      const deg = Math.acos(Math.max(-1, Math.min(1, cosv))) * 180 / Math.PI;
      wa[ang] = deg;
      out.push({ sym: ang, law: 'cos',
        text: `cos${ang} = (${p}^2 + ${q}^2 - ${r}^2)/(2*${p}*${q}) = ${exactStr(cosv)}，${ang} = ${Math.round(deg * 100) / 100}°` });
    }
  }

  // ④ 面积 S = ½ab·sinC
  if (/面积/.test(text)) {
    for (const [p, q, ang] of [['a', 'b', 'C'], ['b', 'c', 'A'], ['a', 'c', 'B']]) {
      if (work[p] !== undefined && work[q] !== undefined && wa[ang] !== undefined) {
        const S2 = 0.5 * work[p] * work[q] * Math.sin(wa[ang] * Math.PI / 180);
        out.push({ sym: 'S', law: L_AREA ? 'area' : null,
          text: `S = 1/2·${p}·${q}·sin${ang} = ${exactStr(S2)}` });
        break;
      }
    }
  }

  // ⑤ 两边一对角：正弦定理的多解情形。
  //   这是解三角形里唯一会出「0 个解 / 1 个解 / 2 个解」的地方 ——
  //   sinB 算出来是正的，但 B 可能是锐角也可能是钝角，两个都要验 A+B<180°。
  //   直接给一个解是不对的，因为题目常问「有几个解」或者「B 是多少」。
  if (!out.length && sn === 2 && an === 1) {
    const angK = Object.keys(angles)[0];
    const oppK = { A: 'a', B: 'b', C: 'c' }[angK];
    const otherK = Object.keys(sides).find(k => k !== oppK);
    if (otherK && sides[oppK]) {
      const sinv = sides[otherK] * Math.sin(angles[angK] * Math.PI / 180) / sides[oppK];
      const otherAng = { a: 'A', b: 'B', c: 'C' }[otherK];
      if (sinv > 1 + 1e-9) {
        out.push({ sym: otherAng, law: 'sin', text: `sin${otherAng} = ${otherK}·sin${angK}/${oppK} = ${exactStr(sinv)} > 1，无解` });
      } else {
        const b1 = Math.asin(Math.min(1, sinv)) * 180 / Math.PI;
        const b2 = 180 - b1;
        const ok1 = angles[angK] + b1 < 180 - 1e-9;
        const ok2 = Math.abs(b1 - b2) > 1e-9 && angles[angK] + b2 < 180 - 1e-9;
        const sols = [];
        if (ok1) sols.push(Math.round(b1 * 100) / 100);
        if (ok2) sols.push(Math.round(b2 * 100) / 100);
        const detail = `sin${otherAng} = ${otherK}·sin${angK}/${oppK} = ${exactStr(sinv)}`;
        if (!sols.length) {
          out.push({ sym: otherAng, law: 'sin', text: `${detail}，${angK}+${otherAng} > 180°，无解` });
        } else if (sols.length === 1) {
          // sin 值等于 1 时 b1 和 b2 是同一个角（都是 90°），没有「另一支」可提。
          //   这时说「另一支被舍掉」是假话 —— 本来就只有一支。
          const other = Math.abs(b1 - b2) > 1e-9
            ? `（另一支 ${Math.round(b2 * 100) / 100}° 使 ${angK}+${otherAng} > 180°，舍）`
            : `（sin${otherAng} = 1，${otherAng} 只能是 90°，只有这一支）`;
          out.push({ sym: otherAng, law: 'sin', text: `${detail}，${otherAng} = ${sols[0]}°${other}` });
        } else {
          out.push({ sym: otherAng, law: 'sin', text: `${detail}，${otherAng} = ${sols[0]}° 或 ${sols[1]}°（两解都满足 ${angK}+${otherAng} < 180°）` });
        }
      }
    }
  }

  if (!out.length) return null;
  // 有明确问句就只留被问的那几行；什么都没问（比如「解这个三角形」）就全给。
  let keep = out;
  if (wants.size || wantArea) {
    const filtered = out.filter(o => wants.has(o.sym) || (wantArea && o.sym === 'S'));
    if (filtered.length) keep = filtered;
  }
  // 依据按实际用到的定理印，同一个定理只印一次。
  //   面积那条只在有面积公式时才算依据 —— 缺了它面积照样能算（½ab·sinC 写在代码里），
  //   但那句话就少一条出处，不如不提。
  const usedLaws = [...new Set(keep.map(o => o.law).filter(Boolean))];
  const whys = usedLaws.map(l => lawWhy(l === 'sin' ? 'trig_law_sines' : l === 'cos' ? 'trig_law_cosines' : 'trig_area_sas')).filter(Boolean);
  const whyStr = whys.length ? `（依据：${whys.join('；')}）` : '';
  return { ok: true, kind: '解三角形', text: keep.map(o => o.text).join('；') + whyStr, sides: work, angles: wa };
}

/* ══════════ 六、图象性质 ══════════ */

/** 解析 y = A·sin(ωx + φ)。
 *
 *  只认一个三角函数的简单形式。复合的（sin²x、|sinx|、sinx+cosx）不在这里做 ——
 *  sinx+cosx 要先走辅助角合并，sin²x 要先降幂，那是另一条路。
 */
function parseSinusoid(text) {
  // 不把 π 换成 pi —— 换了之后下面的 [a-zA-Z] 会匹配到 "pi" 里的 p，
  //   sin(π/6) 就被认成 sin(1·p)，然后当成函数图象题去算周期。
  //   π 不是拉丁字母，留着它反而干净：真变量是 x/t，π 自然被排除。
  const s = text.replace(/\s+/g, '').replace(/²/g, '^2');
  // 不能用 \b：「y=2cos(2x)」里 2 和 c 都是 \w，中间没有词边界，
  //   \b(sin|cos|tan) 会整个匹配不上，然后这条题静默落到「落不到任何一条路上」。
  //   用负向后顾排除 asin/acos/atan 就够了。
  const m = /(?<![a-zA-Z])(sin|cos|tan)\s*[（(]([^）)]*)[）)]/.exec(s);
  if (!m) return null;
  const fn = m[1], inner = m[2];

  // ω：变量前面的系数
  const xm = /(-?\d*\.?\d*)\*?([a-zA-Z])/.exec(inner);
  if (!xm) return null;
  const wRaw = xm[1];
  const w = wRaw === '' || wRaw === '-' ? (wRaw === '-' ? -1 : 1) : Number(wRaw);
  if (!isFinite(w) || w === 0) return null;

  // φ：剩下的部分
  const restRaw = (inner.slice(0, xm.index) + inner.slice(xm.index + xm[0].length)).trim();
  let phi = 0;
  if (restRaw && restRaw !== '+') {
    const body = restRaw.replace(/^\+/, '');
    // 用角度解析拿数值：pi/3 → 60°
    const deg = parseAngle(body);
    if (isFinite(deg)) phi = deg * Math.PI / 180;
  }

  // A：sin 前面的系数
  let A = 1;
  const am = /(-?\d*\.?\d*)\*?(?:sin|cos|tan)\s*[（(]/.exec(s);
  if (am) {
    const aRaw = am[1];
    if (aRaw !== '' && aRaw !== '-' && aRaw !== '+') A = Number(aRaw);
    else if (aRaw === '-') A = -1;
  }
  return { fn, A, w, phi, varName: xm[2] };
}

/** 把弧度印成 π 的有理倍，认不出就印度数。
 *  用有理数通式而不是枚举表 —— 表只认得 6/4/3 这几个分母，
 *  而对称轴和单调区间的位置会跑到 12 上（-5π/12 是 2sin(2x+π/3) 的单调递增起点）。
 *  枚举表漏掉一个分母，就会在那个位置印出「-75°」，和旁边的 pi 混在一起，很割裂。
 */
function radToNice(rad) {
  if (Math.abs(rad) < 1e-12) return '0';
  const r = ratOf(rad / Math.PI, 24);
  if (r) {
    const { n, d } = r;
    const sign = n < 0 ? '-' : '';
    const an = Math.abs(n);
    if (d === 1) return an === 1 ? `${sign}pi` : `${sign}${an}pi`;
    return `${sign}${an === 1 ? 'pi' : `${an}pi`}/${d}`;
  }
  const deg = rad * 180 / Math.PI;
  return `${Math.round(deg * 100) / 100}°`;
}

/** 图象性质：周期、振幅、相位、对称轴、对称中心、单调区间。
 *
 *  tan 是例外：周期是 π 不是 2π，没有对称轴只有对称中心，单调区间是开的。
 *  ——「tan 的周期也按 2π/ω 算」是这类题最常见的错，因为它看起来太像了。
 */
function sinusoidProps(text) {
  // 不是见到 sin 就当图象题。反例一抓一把：
  //   「x趋于0时 sin(x)/x 的极限」—— 问极限
  //   「f(x)=5cos(x)-cos(5x) 的极值」—— 问极值
  //   「sin x 在 [0,pi/2] 上的最大值」—— 问最值
  //   三条里都有 sin(x)，但它们跟周期振幅没关系。答了就是答非所问。
  //   判据：题面里必须有图象性质的词。没有就不进这条路。
  if (!/周期|振幅|相位|初相|对称轴|对称中心|单调/.test(text)) return null;

  // 图象性质这五条也进义原库了。缺哪条就算不出哪条 —— 不许退回硬编码。
  //   注意这里判的是「能不能算」，不是「该不该走这条路」：上面那行正则管后者，
  //   它挡的是「题面里出现 sin 但问的是极限/最值」这类误入，跟公式无关。
  const L_PERIOD = lawOf('trig_period'), L_AMP = lawOf('trig_amplitude');
  const L_AXIS = lawOf('trig_axis'), L_CENTER = lawOf('trig_center'), L_MONO = lawOf('trig_monotone');
  const L_TPERIOD = lawOf('trig_tan_period'), L_TCENTER = lawOf('trig_tan_center');
  const miss = [];
  if (!L_PERIOD) miss.push('正弦型函数周期');
  if (!L_AMP) miss.push('正弦型函数振幅');
  if (!L_AXIS) miss.push('正弦型函数对称轴');
  if (!L_CENTER) miss.push('正弦型函数对称中心');
  if (!L_MONO) miss.push('正弦型函数单调区间');
  if (!L_TPERIOD) miss.push('正切型函数周期');
  if (!L_TCENTER) miss.push('正切型函数对称中心');
  if (miss.length) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺这几条图象性质法则：${miss.join('、')}。公式没有备份，缺了就算不出来` };
  }

  let p = parseSinusoid(text);
  if (!p) {
    // 「a sinx + b cosx」不是 y=A·sin(ωx+φ) 的形状，但它能被辅助角化成那个形状。
    //   不先化简的话，「y=sinx+√3cosx 的振幅和周期」会一路落到 auxAngle，
    //   只答出相位，振幅和周期被漏掉 —— 而题目问的正是这两项。
    //   辅助角在这里是中间步骤，不是答案。
    const aux = auxAngle(text);
    if (aux && aux.ok) p = { fn: 'sin', A: aux.R, w: 1, phi: aux.phi, varName: 'x' };
  }
  if (!p) return null;
  const { fn, A, w, phi, varName: v } = p;

  const isTan = fn === 'tan';
  const period = isTan ? Math.PI / Math.abs(w) : 2 * Math.PI / Math.abs(w);
  const amp = Math.abs(A);

  const parts = [];
  const out = { ok: true, kind: '图象性质', A, w, phi, period, amp };
  // 依据链跟着实际印出来的项走 —— 只问了周期就不该挂对称轴的依据。
  const usedLaw = [];

  // 只问一项就只答一项
  const wantPeriod = /周期/.test(text);
  const wantAmp = /振幅/.test(text);
  const wantAxis = /对称轴/.test(text);
  const wantCenter = /对称中心/.test(text);
  const wantMono = /单调/.test(text);
  const anySpecific = wantPeriod || wantAmp || wantAxis || wantCenter || wantMono;

  if (wantAmp) { parts.push(`振幅 ${exactStr(amp)}`); usedLaw.push('trig_amplitude'); }
  if (wantPeriod || !anySpecific) {
    parts.push(`最小正周期 T = ${isTan ? 'pi' : '2pi'}/|${w}| = ${radToNice(period)}`);
    usedLaw.push(isTan ? 'trig_tan_period' : 'trig_period');
  }

  if (wantAxis || wantCenter) {
    if (isTan) {
      // tan 没有对称轴 —— 它的图象是无限条平行的分支，找不到一条能翻折重合的竖线。
      if (wantAxis) { parts.push('tan 没有对称轴'); usedLaw.push('trig_axis'); }
      if (wantCenter) {
        usedLaw.push('trig_tan_center');
        // tan(u) 的对称中心是 u = kπ/2 的点，所以 x = -φ/ω + k·π/(2ω)。
        //   原来只给了 k=0 那一个点（π/4），把「对称中心」当成了「一个对称中心」。
        const stepT = radToNice(Math.PI / (2 * Math.abs(w)));
        parts.push(`对称中心 (${plusK(-phi / w, stepT)}, 0)，k∈Z`);
      }
    } else {
      // sin 的对称轴：ωx+φ = π/2 + kπ
      //   cos 的对称轴：ωx+φ = kπ
      const baseA = fn === 'sin' ? Math.PI / 2 : 0;
      if (wantAxis) {
        const x0 = (baseA - phi) / w;
        parts.push(`对称轴 x = ${plusK(x0, radToNice(Math.PI / Math.abs(w)))}，k∈Z`);
        usedLaw.push('trig_axis');
      }
      if (wantCenter) {
        usedLaw.push('trig_center');
        // 对称中心在零点：sin 是 kπ，cos 是 π/2 + kπ
        const baseC = fn === 'sin' ? 0 : Math.PI / 2;
        const x0 = (baseC - phi) / w;
        parts.push(`对称中心 (${plusK(x0, radToNice(Math.PI / Math.abs(w)))}, 0)，k∈Z`);
      }
    }
  }

  if (wantMono) {
    usedLaw.push('trig_monotone');
    if (isTan) {
      // tan 在每个周期内单调递增，区间开
      const x0 = (-Math.PI / 2 - phi) / w;
      parts.push(`单调递增区间 (${radToNice(x0)} + k*${radToNice(Math.PI / Math.abs(w))}, ${radToNice(x0 + period)} + k*${radToNice(Math.PI / Math.abs(w))})，k∈Z`);
    } else {
      // 单调递增：ωx+φ ∈ [-π/2+2kπ, π/2+2kπ]（sin）；cos 是 [-π+2kπ, 2kπ]
      const lo = fn === 'sin' ? -Math.PI / 2 : -Math.PI;
      const hi = fn === 'sin' ? Math.PI / 2 : 0;
      const a1 = (lo - phi) / w, a2 = (hi - phi) / w;
      const [x1, x2] = w > 0 ? [a1, a2] : [a2, a1];
      const step = radToNice(2 * Math.PI / Math.abs(w));
      parts.push(`单调递增区间 [${plusK(x1, step)}, ${plusK(x2, step)}]，k∈Z`);
      parts.push(`单调递减区间 [${plusK(x2, step)}, ${plusK(x2 + period, step)}]，k∈Z`);
    }
  }

  if (!parts.length) return null;
  // 依据只印一次，同一条法则不重复印 —— 单调那条同时给出增和减两个区间，
  //   挂两遍「正弦型函数单调区间」只会把答案挤短。
  const whys = [...new Set(usedLaw)].map(k => lawWhy(k)).filter(Boolean);
  out.laws = [...new Set(usedLaw)];
  out.text = parts.join('；') + (whys.length ? `（依据：${whys.join('；')}）` : '');
  return out;
}

/** 「0 + k*pi」印成「k*pi」—— 前面那个 0 是算出来的，不是题目的一部分。 */
function plusK(x, step) {
  const xs = radToNice(x);
  return xs === '0' ? `k*${step}` : `${xs} + k*${step}`;
}

/* ══════════ 七、入口 ══════════ */

export function askTrig(raw) {
  const text = String(raw).trim();

  // 顺序：图象性质 → 解三角形 → 恒等变换 → 求值
  //   从「最具体」到「最泛」。求值那条最宽松（只要出现 sin(...) 就可能命中），
  //   放最后，不然「y=2sin(2x+π/3) 的周期」会被当成求值先截走。
  // 判断形状要最先判 —— 「acosB=bcosA」里没有任何边长数值，
  //   落到 solveTriangle 会报「题面里没有能算的东西」，而题问的是形状不是长度。
  let r = triangleShape(text);
  if (r) return r;

  r = sinusoidProps(text);
  if (r) return r;

  r = solveTriangle(text);
  if (r) return r;

  r = auxAngle(text);
  if (r) return r;

  // 恒等变形要在二倍角之前 —— 「求 sin(α/2)」里那个 sin 会被二倍角的正则
  //   误认为「求 sin2α」的变体吗？不会，但「求 sin²α」里的 sin 会。
  //   变形题问的是形状，二倍角问的是值，先变形更安全。
  r = identTransform(text);
  if (r) return r;

  r = doubleAngle(text);
  if (r) return r;

  // 同角关系要在求值之前 —— 「求 cosα」里那个 cos 会被 evalTrig 的正则抓到，
  //   但 α 不是角度数，parseAngle 会给 NaN，于是静默跳过、什么都不答。
  //   放在这里才能明确说「已知一个求另一个」。
  r = sameAngle(text);
  if (r) return r;

  r = evalTrig(text);
  if (r) return r;

  // 到了这里说明认得出是三角题但落不到任何一条路上。
  //   分开说，别含糊：用户要知道是「我表达得不对」还是「你还没做」。
  if (/sin|cos|tan|正弦|余弦|正切/.test(text)) {
    // 万能公式是真的没做 —— 它和别的公式不同，是把 tan(α/2) 当成万能钥匙去换掉 sin/cos，
    //   义原库里还没有这条，所以这里如实报缺。
    if (/万能公式/.test(text)) {
      return { ok: false, kind: 'not_implemented',
        reason: '万能公式还没做（它能做，只是义原库里还没有这条法则）。'
          + '目前能做的是求值、二倍角、半角、降幂、积化和差、和差化积、辅助角、解三角形、图象性质' };
    }
    if (/恒等|证明/.test(text)) {
      return { ok: false, kind: 'not_implemented',
        reason: '三角恒等式的证明还没做 —— 能算值、能变形，但还不能「从左边推到右边」' };
    }
    return { ok: false, kind: 'not_implemented',
      reason: '认出是三角题，但落不到求值 / 二倍角 / 半角 / 降幂 / 积化和差 / 和差化积 / 辅助角 / 解三角形 / 图象性质任何一条路上。'
        + '如果是求具体数值，请把角写成 π/6 或 30° 这种形式；如果是解三角形，请给三条已知边角' };
  }
  return null;
}
