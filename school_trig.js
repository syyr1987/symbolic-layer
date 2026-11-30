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
import { calcLaw } from './sememe_calc.js';
import { forwardOnce } from './refute.js';
import { lawsFrom } from './prove.js';
import { setSememes as setInferSememes, withBuildFns, clean, acosDeg, asinDeg } from './sememe_infer.js';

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

/** 取义原里的公式算一次。
 *
 *  缺义原、缺 calc 都直接抛 —— 和 school_line / school_prob / school_seq / school_solid
 *  是同一个约定：查不到就是查不到，不许兜底。
 *  兜底最贵的代价不是代码量，是它让「义原没接上」和「义原接上了但算错」变成同一件事。
 *
 *  这一层只算被指定的那条公式，不判断该用哪条 —— 判题型是理解层的事，留在外面。
 */
function calc(id, bind) {
  const L = lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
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
/* 特殊角的精确三角函数值，返回根式串（"1/2" / "sqrt(3)/2"）。
 * 导出是给 build_fns.js 的公式求值用的 —— 义原里记的公式 `a*b*sin(rad(C))/2`
 *   要真算出来，sin 那一步必须走这里，不能落到 Math.sin 变成小数。
 *   2026-11-16 导出。 */
export function trigExact(fn, deg) {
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
  // 上界护栏：试除法是 O(√k)。
  //   饱和推理（refute.js 的 forwardOnce）会把公式反复平方/乘方，
  //   数值能炸到 3.25e30 —— 那时循环要跑 1.8e15 次，一道「解三角形」卡 43 秒，
  //   看着像死循环，其实在老老实实试除。
  //   超过 1e12 就不化简：√k 印成 sqrt(大数) 是丑，但拖住整道题是废。
  //   正常题目 k 都在几百以内，这条永远不命中。
  if (!Number.isFinite(r) || r > 1e12) return { out: 1, k: r };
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

/** 有理数 —— **返回根式对象**（k = 1 的单项）。
 *
 *  以前它返回 `{ num, den }`，和根式对象 `{ terms, den }` 是两个类型。
 *  两者都有 `den` 字段，长得像，混用时 `A.terms` 是 undefined ——
 *  要么抛 TypeError（多半被上层的 catch 吞掉），要么算出 NaN，
 *  都**不会报「你传错类型了」**。
 *
 *  这个坑踩了三次，一次比一次隐蔽：
 *    · 第九批  `sub` 写成 `rAdd(A, rMul(rat(-1), B))` —— sub 永远返回 null
 *    · 第十批  幂运算的累乘子写成 `rat(1)` —— 同上，`^` 一直没生效
 *    · 第十一批 `build_fns` 的 `sqrtR` 里 `rDiv(rat(c), rat(d))` ——
 *              `sqrt('sqrt(4)')` 静默 null（纯数字那条支路能走，所以一直没发现）
 *
 *  2026-11-16 主人点名「rat() 类型统一」。库里只留**一种**数值对象 `{ terms, den }`，
 *  有理数是它 k = 1 的特例。少一个类型，就少一个能传错的地方。
 *
 *  代价是 `rat(3, 4)` 读起来不再像「3 除以 4」，但调用方本来就按「这是个数」想，
 *  不按「这是个分数结构」想 —— 谁要拿分子分母自己去 `terms[0].coef` 和 `den` 取。
 */
export function rat(num, den = 1) {
  if (!den) return null;
  if (den < 0) { num = -num; den = -den; }
  const g = gcdOf(num, den);
  return { terms: [{ coef: num / g, k: 1 }], den: den / g };
}
/** 有理数加减乘。名字留着，因为调用方按「我有两个有理数」来想；
 *  底下直接走根式域的运算 —— 有理数是它的子集，没必要维护两套。 */
export const ratAdd = (x, y) => rAdd(x, y);
export const ratSub = (x, y) => rSub(x, y);
export const ratMul = (x, y) => rMul(x, y);
/** 判等。根式对象没有唯一写法（3/4 和 6/8 是同一个数），比规范化后的串最稳。 */
export const ratEq = (x, y) => !!x && !!y && rStr(x) === rStr(y);
export const ratToNum = x => rToNum(x);
export function ratStr(x) {
  if (!x) return null;
  return rStr(x);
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
  // p 是 π 的指数（见 rMerge 注释）。缺省当 0，老对象不用改。
  // Number(t.coef)：coef 可能是 BigInt（大整数乘法升上去的），转浮点在这里是允许的 ——
  //   rToNum 的语义就是「要浮点」，精确值请走 rStr 或 exactInt。
  for (const t of A.terms) s += Number(t.coef) * Math.sqrt(t.k) * Math.pow(Math.PI, t.p || 0);
  return s / A.den;
}

/** √x 的根式对象，x 是有理数（根式对象形态）。√(a/b) = √(ab)/b。
 *
 *  只开「域内开得出」的：单项、k = 1、系数和分母都是整数。
 *  开不出返回 null，**不退回小数** —— 精确值归这一层，小数是 measure 层的事。
 */
export function sqrtRat(x) {
  if (!x || !x.terms || x.terms.length !== 1) return null;
  const t = x.terms[0];
  if (t.k !== 1) return null;                        // 已经带根号，开不回去
  if (t.p) return null;                              // √π 是超越数，开不出来
  const num = t.coef, den = x.den;
  if (!Number.isInteger(num) || !Number.isInteger(den)) return null;
  if (num < 0) return null;                          // 负数不开
  if (num === 0) return R([{ coef: 0, k: 1 }]);
  const s = simpK(num * den);
  return R([{ coef: s.out, k: s.k }], den);
}
/* ══════════ π 为什么进这一层 ══════════
 *
 * 根式对象原来只能表示 (Σ coef·√k)/den。π 进不来，于是所有带 π 的公式
 *   （2πr、πr²、4πR²、2π√(L/g)、π/6）在精确域里一律算不出，只能退回浮点。
 *   全库 61 条 calc 出口卡在这 —— 圆柱体积、侧面积、球的表面积、圆锥母线……
 *   几何和物理里最常用的一批公式，全被强制变成 6.2832r。
 *
 * 表示法是给每项加一个 p = π 的指数：
 *   { coef, k, p }  表示  coef · √k · π^p
 *   p = 0 就是原来的根式项，缺省当 0 —— 老对象一个都不用改。
 *
 * ── 为什么 p 只在整数上闭合 ──
 * π 是超越数，π²、π³ 是独立的超越数，跟 π 不能合并；但 2π 和 3π 能合并成 5π。
 *   所以 p 相同才是同类项 —— 这一条把「加减」和「乘除」的边界划清楚了：
 *     2π + 3π = 5π        ✓ 同类项
 *     2π + 2              ✗ 不是同类项，保留两项（2 + 2π 是合法值）
 *     2π · 3π = 6π²       ✓ p 相加
 *     6π² / 2π = 3π       ✓ p 相减
 *     2 / π               ✓ p 相减为负 —— 1/π 就是 π 的 −1 次幂，在域里
 *
 *   负 p 原来是硬边界（「1/π 不在这个域里」）。11-25 放开了：
 *   主人说「顺手把 1/π² 的负 p 补上，那个是域内扩展，不用新壳」。
 *   确实不用新壳 —— p 本来就是整数，让它能取负值而已，rMerge/rMul/rAdd
 *   全都不用改（它们只做整数加减）。
 *
 *   放开之后 1/π² · π² = 1 能约掉，这在电场、单摆、量子这些公式里真会碰到。
 */
/** 整数最大公约数。用于 rMerge 约分。 */
function gcdInt(a, b) {
  a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b));
  while (b) { const t = a % b; a = b; b = t; }
  return a;
}

export function rMerge(list, den) {
  const m = new Map();
  for (const t of list) {
    if (!t.coef) continue;
    const p = t.p || 0;
    const key = `${t.k}|${p}`;
    const cur = m.get(key);
    if (cur === undefined) m.set(key, t.coef);
    else if (typeof cur === 'bigint' || typeof t.coef === 'bigint') m.set(key, BigInt(cur) + BigInt(t.coef));
    else m.set(key, cur + t.coef);
  }
  const terms = [...m.entries()]
    .filter(([, c]) => (typeof c === 'bigint' ? c !== 0n : Math.abs(c) > 1e-12))
    .map(([key, coef]) => {
      const [k, p] = key.split("|").map(Number);
      return { coef, k, p };
    })
    // 排序先按 π 指数、再按根号里的数 —— 纯数字项排在 π 项前面（2 + 3π），
    //   和教材写法一致；同 p 时按 k 排，和原来一样。
    .sort((a, b) => (a.p - b.p) || (a.k - b.k));
  /* ── 约分。这一步不是优化，是正确性 ──
   *
   * 踩过的坑（11-25 做 n 次单位根时炸出来的）：
   *   (√3/2 + 1/2 i)^12 本该等于 1，循环乘到第 9 步算出 0+0i，coef 变成 NaN。
   *
   * 根因：den 从来没约过。cMul 一次是
   *   re = rSub(rMul(a.re,b.re), rMul(a.im,b.im))
   *   rMul 让 den = a.den·b.den，rSub 再通分让 den = (a.den·b.den)²
   * —— 一次复数乘法 den 就平方一次。从 2 起：2 → 16 → 1024 → 4194304 → 7e13
   *   → 2e28 → 3.5e57 → 1e115 → 2e230 → 溢出成 Infinity，coef 乘出 NaN。
   * 八次就爆，因为它是平方级不是线性级。
   *
   * rMerge 是所有运算的唯一出口（rAdd/rSub/rMul/rDiv 都走它），
   *   所以约分放这里，一次修好全部。
   *
   * 只在 den 是正整数、coef 都是整数时约 —— 浮点值约不了，硬约会改数。 */
  let d = den;
  if (Number.isFinite(d) && d > 1 && Number.isInteger(d)) {
    let g = d;
    for (const t of terms) {
      if (!Number.isFinite(t.coef) || !Number.isInteger(t.coef)) { g = 1; break; }
      g = gcdInt(g, t.coef);
      if (g === 1) break;
    }
    if (g > 1) {
      d = d / g;
      for (const t of terms) t.coef = t.coef / g;
    }
  }
  return { terms: terms.length ? terms : [{ coef: 0, k: 1, p: 0 }], den: d };
}
/** 系数相乘，整数溢出时升到 BigInt。
 *
 *  Number 只能精确到 2^53 ≈ 9.0e15，而「大模数下的模幂」天天要算 1e9 × 1e9 = 1e18 ——
 *  用 Number 算会静默丢低位。快速幂 a^b mod 1e9+7 就是这么算错的：
 *  中间态 1000000006² 应该是 1000000012000000036，Number 给 1000000012000000000，
 *  末三位没了，取模结果整片偏。
 *
 *  只在「两侧都是安全整数、乘积不是安全整数」时才升 BigInt —— 平时一分钱不多花。
 *  升上去之后 coef 的类型变成 bigint，下游（rMerge / rToNum / rStr）都做了兼容。 */
const mulCoef = (x, y) => {
  if (typeof x === 'bigint' || typeof y === 'bigint') return BigInt(x) * BigInt(y);
  /* 分数系数走浮点 —— 它本来就是个近似值（0.5 精确，1/3 不精确），
   *   升 BigInt 没有意义，也没法升。 */
  if (!Number.isInteger(x) || !Number.isInteger(y)) return x * y;
  /* 整数：两侧都在安全范围、且乘积也在 → 直接用 Number，一分钱不多花。 */
  if (Number.isSafeInteger(x) && Number.isSafeInteger(y)) {
    const r = x * y;
    if (Number.isSafeInteger(r)) return r;
  }
  /* 到这里有两种情况，都得升 BigInt：
   *   ① 乘积超安全整数（9e15）—— 直接用 Number 乘会丢低位；
   *   ② 有一侧**已经**超安全整数（比如 1e18 连乘到 1e21）。
   *   第 ② 种以前漏了：只判乘积，结果 1e18 * 1000 走 Number 分支，
   *   1e21 附近 Number 的间隔是 131072，末几位全错。
   *   sum(k^7, k=1..1000) 就差 1 —— 不报错、只错值。 */
  return BigInt(x) * BigInt(y);
};

export function rMul(A, B) {
  const list = [];
  for (const a of A.terms) for (const b of B.terms) {
    const s = simpK(a.k * b.k);
    // π 的指数相加：2π · 3π = 6π²。√k 那边照旧走 simpK（√2·√2 = 2）。
    list.push({ coef: mulCoef(a.coef, mulCoef(b.coef, s.out)), k: s.k, p: (a.p || 0) + (b.p || 0) });
  }
  return rMerge(list, A.den * B.den);
}
// 通分之后每一项都要把 p 抄过来。漏 p 的话 2π+3π 会算成 2+3=5，
//   和 rStr 里那个 cs 是同一个坑 —— 重建项时只想着 coef 和 k。
export function rAdd(A, B) {
  /* 通分乘 den 也走 mulCoef —— coef 可能是 BigInt（大整数乘法升上去的），
   *   BigInt * Number 在 JS 里直接抛错，不抛的话也得先统一类型。 */
  const list = [];
  for (const a of A.terms) list.push({ coef: mulCoef(a.coef, B.den), k: a.k, p: a.p || 0 });
  for (const b of B.terms) list.push({ coef: mulCoef(b.coef, A.den), k: b.k, p: b.p || 0 });
  return rMerge(list, A.den * B.den);
}
// 取负只翻系数，k 和 p 都要原样带着 —— 漏掉 p 的话 -2π 会变成 -2，
//   一个符号错就整条式子错，而且数值上「看着差不多」，不会报错。
export const rNeg = A => ({ terms: A.terms.map(t => ({ coef: -t.coef, k: t.k, p: t.p || 0 })), den: A.den });
export const rSub = (A, B) => rAdd(A, rNeg(B));
/** 分母有理化：单项根式直接乘，两项乘共轭。
 *  两项的情形是 tan 才碰得到的 —— (1+sqrt(3)/3)/(1-sqrt(3)/3) 要化成 2+sqrt(3)，
 *  不有理化就印成 (3+sqrt(3))/(3-sqrt(3))，看着像没算完。 */
/** 一个根式对象里所有非零项的 π 指数是否一致。一致返回那个指数，混杂返回 null。 */
const commonP = X => {
  const ps = new Set(X.terms.filter(t => t.coef).map(t => t.p || 0));
  if (ps.size === 0) return 0;
  return ps.size === 1 ? [...ps][0] : null;
};
/** 把整个对象的 π 指数统一换成 p。 */
const withP = (X, p) => ({ terms: X.terms.map(t => ({ coef: t.coef, k: t.k, p })), den: X.den });

/** 除法。π 指数先整体相减，剩下的纯根式部分交给 rDivCore 做分母有理化。
 *
 *  ── 为什么必须先剥 π ──
 *  原来的 rDiv 只会「乘倒数 + 分母有理化」，它不认 π。B 里带 π 时，
 *  乘倒数会算出 1/π —— 那是 π 的负幂，不在这个域里。
 *  与其让它在 rDivCore 里绕出一堆错值，不如在这里就判掉：
 *    · A、B 各自的 π 指数必须一致（2πr 可以，2+2π 不行 —— 混杂就没有公因子可提）
 *    · 相减为负就不闭合（2/π 报算不出，绝不偷偷给 0.6366）
 *
 *  ── 这个「先判后算」的代价 ──
 *  (2 + 2π)/2 这种会被判成混杂而算不出，其实能算成 1+π。
 *  但这类式子在实际公式里不出现 —— 分子分母的 π 都是整体因子（2πr、πr²、π/6）。
 *  真要支持，得做多项式除法，那是另一个量级的东西，等真撞上再说。
 */
export function rDiv(A, B) {
  const pa = commonP(A), pb = commonP(B);
  if (pa === null || pb === null) return null;      // π 指数混杂，没有公因子
  /* dp 可以是负的：1/π² 就是 p = −2。以前这里 return null，把「域里没有负幂」
   *   当成了边界；11-25 放开了，因为 p 本来就是整数，取负不改变任何一条运算规则
   *   （rMerge 只比 p 相等，rMul 只做 p 相加，都不关心正负）。
   *   放开之后 1/π² · π² 能约成 1，这类约分在电场、单摆里真会碰到。 */
  const dp = pa - pb;
  const q = rDivCore(withP(A, 0), withP(B, 0));
  return q ? withP(q, dp) : null;
}

function rDivCore(A, B) {
  if (B.terms.length === 1) {
    const t = B.terms[0];
    if (t.k === 1) return rMul(A, R([{ coef: B.den, k: 1 }], t.coef));
    return rMul(A, R([{ coef: B.den, k: t.k }], mulCoef(t.coef, t.k)));
  }
  const [t1, t2] = B.terms;
  const intT = t1.k === 1 ? t1 : t2.k === 1 ? t2 : null;
  const radT = t1.k === 1 ? t2 : t2.k === 1 ? t1 : null;
  if (!intT || !radT) return null;
  const cj = R([{ coef: intT.coef, k: 1 }, { coef: -radT.coef, k: radT.k }], B.den);
  const den = rMul(B, cj);
  if (den.terms.length !== 1) return null;
  return rDivCore(rMul(A, cj), den);
}
const gcd2 = (a, b) => (b ? gcd2(b, a % b) : a);
/** 印成精确串。先整体放大成整数再约分 ——
 *  系数只可能是 1/2、1/4 这种二进制精确分数，放大后一定整。 */
export function rStr(A) {
  /* 大整数快路径：coef 是 BigInt 时，整条化简链（找公共分母 L、gcd、约分）
   *   全是按 Number 写的，硬塞进去只会崩。而大整数只可能来自「整数 × 整数」，
   *   形态必然是单项 k=1、den=1 —— 直接印就行，没有约分可做。 */
  const big = A.terms.filter(t => typeof t.coef === 'bigint');
  if (big.length) {
    if (A.den !== 1 || A.terms.length !== 1 || A.terms[0].k !== 1 || (A.terms[0].p || 0) !== 0) {
      throw new Error('rStr：带 BigInt 系数的根式只支持单项整数形态');
    }
    return String(A.terms[0].coef);
  }
  const all = [...A.terms.map(t => t.coef), A.den];
  let L = 1;
  for (const x of all) {
    let d = 1;
    while (Math.abs(x * d - Math.round(x * d)) > 1e-9 && d < 1e9) d *= 10;
    L = L / gcd2(L, d) * d;
  }
  // p 必须带过来 —— 这一行只重建 coef 和 k，漏掉 p 的话整个 π 就静默消失了：
  //   2π 印成 2、π² 印成 1，数值差 3 倍多，而 rStr 不报错、调用方看不出来。
  //   这不是理论问题，是改 π 那次真踩到的 —— 所有 π 测试全变成整数，才对出来是这一行。
  const cs = A.terms.map(t => ({ coef: Math.round(t.coef * L), k: t.k, p: t.p || 0 }));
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
    const p = t.p || 0;
    /* π 的负幂搬到分母：1/pi、2/pi、sqrt(2)/pi^2。
     *   为什么不印 pi^-2：卷面不写负指数，学生看到 pi^-2 要脑内换一次。
     *   为什么不印成整个式子除 pi^k：多个项 p 不同时没法统一到一个分母
     *   （1/pi + 1/pi^2 通分要动每一项的系数，那是化简不是印法）。
     *   所以按项搬到分母，parseR 那边按 token 认回来。 */
    if (p < 0) {
      const dpart = p === -1 ? 'pi' : `pi^${-p}`;
      const num = (c === 1 ? '' : String(c)) + rad;   // 分子只剩系数和根号
      return `${num || '1'}/${dpart}`;
    }
    // π 写在根号后面：2sqrt(2)pi、pi、pi^2。和 parseR 的读法对称。
    const pi = p === 0 ? '' : (p === 1 ? 'pi' : `pi^${p}`);
    const body = rad + pi;
    if (body === '') return String(c);
    return (c === 1 ? '' : String(c)) + body;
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
  /* 分母只认末尾的 /数字，而且 body 里不能再有 '/'。
   *   收紧到 [^/]* 是因为负 p 放开之后会写出 sqrt(2)/pi^2 这种串 ——
   *   老正则 (.*)\/(\d+)$ 会把 sqrt(2)/pi^2 抢成 body='sqrt(2)/pi^'、den=2，
   *   然后 body 里那个孤零零的 '/' 让 token 解析失败，整串读不回来。 */
  let body = s, den = 1;
  const md = /^([^/]*)\/(\d+)$/.exec(s);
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
    // π 挂在根号后面（2sqrt(2)pi、pi^2），所以根号那两条正则多一个可选的 π 尾巴。
    //
    // PI 里为什么要把 pi 本身也括成一个组：
    //   原来只括指数 (?:\^([0-9]+))?，于是「没写 pi」和「写了 pi 但没写指数」
    //   两种情况都是 undefined，分不出来。sqrt(2)pi 会被当成 sqrt(2)，π 静默丢掉。
    //   多括一层 (pi)，有值就说明 π 在场，指数缺省按 1 算。
    const PI = '(?:\\*?(pi)(?:\\^([0-9]+))?)?';
    const END = '$';
    let m = new RegExp('^(\\d+)\\*?sqrt\\((\\d+)\\)' + PI + END).exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: Number(m[2]), p: m[3] ? Number(m[4] || 1) : 0 }); continue; }
    m = new RegExp('^sqrt\\((\\d+)\\)' + PI + END).exec(tok);
    if (m) { terms.push({ coef: sign, k: Number(m[1]), p: m[2] ? Number(m[3] || 1) : 0 }); continue; }
    // 纯 π 项：pi、2pi、3*pi^2。系数 1 时 rStr 不写出来，手写时可能写。
    m = /^(\d+)\*?pi(?:\^([0-9]+))?$/.exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: 1, p: Number(m[2] || 1) }); continue; }
    m = /^pi(?:\^([0-9]+))?$/.exec(tok);
    if (m) { terms.push({ coef: sign, k: 1, p: Number(m[1] || 1) }); continue; }
    /* π 的负幂 —— 分母是 pi 或 pi^k。三条对应 rStr 印出来的三种写法：
     *   1/pi、2/pi、sqrt(2)/pi^2。
     *   顺序不能反：带系数的要在「不带系数」前面，否则 2/pi 会被当成 2 后面的 /pi 读错。 */
    m = /^(\d+)\*?sqrt\((\d+)\)\/pi(?:\^(\d+))?$/.exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: Number(m[2]), p: -Number(m[3] || 1) }); continue; }
    m = /^sqrt\((\d+)\)\/pi(?:\^(\d+))?$/.exec(tok);
    if (m) { terms.push({ coef: sign, k: Number(m[1]), p: -Number(m[2] || 1) }); continue; }
    m = /^(\d+)\/pi(?:\^(\d+))?$/.exec(tok);
    if (m) { terms.push({ coef: sign * Number(m[1]), k: 1, p: -Number(m[2] || 1) }); continue; }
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
  //   先截出「求」后面那一段再看里面有哪些函数名 —— 原来的正则要求每个函数名前面
  //   都带一个「求」，「求cosα和tanα」里的 tan 前面是「和」，于是被漏掉，
  //   只答了 cos。卷面上「求…和…」是常态，不能只认第一个。
  const askPart = (flat.match(/求[^，,。；]*/) || [''])[0];
  const wants = {};
  for (const fn of ['sin', 'cos', 'tan']) {
    wants[fn] = new RegExp(`${fn}\\s*[a-zA-Zαβθ]`).test(askPart)
      || new RegExp(`求\\s*${fn}`).test(flat)
      || new RegExp(`${fn}\\s*${name}\\s*的值`).test(flat);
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

  // 先算出 sin、cos、tan 三者的绝对值。
  //   2026-11-17：这三行原来是手写的 —— sqrt(1-v²) 抄了两遍、1/sqrt(1+t²) 抄一遍，
  //   而义原 pythagorean_identity 里两支 calc 都写着，一次都没被调过。
  //   抄出来的那份一直在跑，义原那份从建好那天起就是摆设 —— 这叫「义原被绕过」。
  //   还有第三处 av.sin/av.cos 是商数关系，义原库里根本没这条 —— 这叫「知识倒流」：
  //   义原不全，逼得执行器补公式。两种病处方不同：前一种删代码，后一种补义原。
  //   现在三处全走义原，一个数都不在这里算。
  let av = { sin: null, cos: null, tan: null };
  const v = k.value;
  if (k.fn === 'sin') {
    if (Math.abs(v) > 1 + 1e-9) return { ok: false, kind: '缺条件', reason: `sin${name} = ${v} 超出了 [-1, 1]，这样的角不存在` };
    av.sin = Math.abs(v);
    av.cos = calc('trig_pythagorean', { s: av.sin, c: 0 }).cos;
    if (av.cos < 1e-12) av.tan = null;
    else av.tan = calc('trig_quotient', { s: av.sin, c: av.cos }).tan;
  } else if (k.fn === 'cos') {
    if (Math.abs(v) > 1 + 1e-9) return { ok: false, kind: '缺条件', reason: `cos${name} = ${v} 超出了 [-1, 1]，这样的角不存在` };
    av.cos = Math.abs(v);
    av.sin = calc('trig_pythagorean', { s: 0, c: av.cos }).sin;
    if (av.cos < 1e-12) av.tan = null;
    else av.tan = calc('trig_quotient', { s: av.sin, c: av.cos }).tan;
  } else {
    av.tan = Math.abs(v);
    const tc = calc('trig_tan_to_sin_cos', { t: av.tan });
    av.cos = tc.cos; av.sin = tc.sin;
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
    // 平方关系 sin²u+cos²u=1 在义原里。取正根不是公式，是解形式 ——
    //   符号取决于象限，那件事在下面的 notes 里说，不在公式里。
    //   Math.min(1,…) 是浮点保护：|cos| 算出来 1.0000000001 时 sqrt 会抛负数错，
    //   那不是知识问题，是误差问题。
    if (sv === null && cv !== null) sv = calc('trig_pythagorean', { s: 0, c: Math.min(1, Math.abs(cv)) }).sin;
    if (cv === null && sv !== null) cv = calc('trig_pythagorean', { s: Math.min(1, Math.abs(sv)), c: 0 }).cos;
    // 只给了 tanα：走万能公式，不必先求 sin、cos。
    //   这不是抄近路 —— 1+t² 恒正，开方那一步被消掉了，所以不用判象限，
    //   答案也不会漏掉正负两支。硬走平方关系反而会丢一半答案。
    if (sv === null && cv === null && t) {
      // 万能公式三支都在义原里，这里只取 sin2 那一支。
      const v = calc('trig_universal', { t: t.value }).sin2;
      // 公式骨架从义原的 forms.sin2 取，不再在这里重写 2tanα/(1+tan²α)。
      //   2026-11-17：原来这行是手写的 —— lawText 调了，但只用它判断「义原在不在」，
      //   返回值直接丢掉，然后自己把公式抄了一遍。义原里有 form，执行器又有一份，
      //   改义原这边不会动 —— 这就是「知识型代码」最典型的形态：
      //   抄的时候答案是对的，所以永远不会报错，只有改义原时才发现没反应。
      //   现在只把 t 的值注进去，结构一个字都不在代码里。
      const f = lawText('trig_universal', { u: name }, 'sin2');
      if (!f) missing.push('trig_universal');
      else {
        vals.sin2 = v;
        parts.push(`${f}（t = ${exactStr(t.value)}）= ${exactStr(v)}`);
        usedLaw = usedLaw || 'trig_universal';
        usedUniversal = true;
      }
    }
    if (sv !== null && cv !== null) {
      const v = calc('trig_double_sin', { s: sv, c: cv });
      const f = useLaw('trig_double_sin', { u: name });
      if (f) { vals.sin2 = v; parts.push(`${f} = ${exactStr(v)}`); usedLaw = usedLaw || 'trig_double_sin'; }
    }
  }
  if (wants.cos2) {
    let v = null, law = '';
    // 三支公式挑最省事的那一支 —— 给了 sin 用 1-2sin²，给了 cos 用 2cos²-1。
    //   挑错支不影响结果，但多算一步就多一次出错的机会。
    if (s) { v = calc('trig_double_cos_sin', { s: s.value }); law = 'trig_double_cos_sin'; }
    else if (c) { v = calc('trig_double_cos_cos', { c: c.value }); law = 'trig_double_cos_cos'; }
    else if (t) { v = calc('trig_double_cos_tan', { t: t.value }); law = 'trig_double_cos_tan'; }
    if (v !== null) {
      const f = useLaw(law, { u: name });
      if (f) { vals.cos2 = v; parts.push(`${f} = ${exactStr(v)}`); usedLaw = usedLaw || law; }
    }
  }
  if (wants.tan2 && t) {
    const v = calc('trig_double_tan', { t: t.value });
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
  // R = √(a²+b²)、φ = atan2(b,a) —— 合成振幅和相位都在义原里。
  //   用 atan2 不用 atan：atan 丢象限，sinx-√3cosx 的 φ 会算成 +π/3。
  const { R, phi } = calc('trig_aux_angle', { a, b });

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
  // 半角三条都在义原里。calc 只给大小 —— 正负号由象限定，那是解形式不是公式。
  //   夹到 [-1,1] 是浮点保护：cos 算出来 1.0000000001 时 sqrt 会抛负数错。
  const cvC = Math.min(1, Math.max(-1, cv));
  const sinV = calc('trig_half_sin', { c: cvC });
  const cosMag = calc('trig_half_cos', { c: cvC });
  // α 在一二象限 → cos(α/2) 正；三四象限 → 负。没给象限就判不了。
  const cosSign = quad ? (quad.q <= 2 ? 1 : -1) : 0;
  const cosV = cosSign * cosMag;

  const half = `(${name}/2)`;
  const cvS = exactStr(cv);
  const parts = [];

  if (fn === 'sin') {
    // 公式骨架从义原取（forms.pos），只把 cosα 的值注进去。
    //   2026-11-17：原来 lawText 调了却只当「义原在不在」的探针，返回值拿去 replace，
    //   而 replace 的目标 'sin²α' 在 form 里根本不存在 —— 于是公式印了两遍：
    //   一遍是义原那条（带 ±，没代入），一遍是手写的（代入了）。
    //   这是「印法抄公式」最典型的形态：算走义原、印抄代码，抄的时候答案是对的，
    //   只有改义原时才发现印出来那截没跟着动。
    const f = lawText('trig_half_sin', { u: name, C: cvS }, 'pos');
    parts.push(`${f} = ${radStr(sinV)}`);
  } else if (fn === 'cos') {
    if (!cosSign) {
      return { ok: false, kind: '缺条件',
        reason: `cos${half} 的号判不了 —— 需要知道 ${name} 在哪一象限。`
          + `α 在一二象限取正，三四象限取负；不说象限，答案就是两支` };
    }
    // 正负号是象限判断（执行器的活），公式骨架和号位都在义原里 ——
    //   forms.pos / forms.neg 两支只差一个负号，选哪支由 cosSign 定。
    const f = lawText('trig_half_cos', { u: name, C: cvS }, cosSign > 0 ? 'pos' : 'neg');
    parts.push(`${f} = ${radStr(cosV)}`);
  } else {
    if (!cosSign) {
      return { ok: false, kind: '缺条件',
        reason: `tan${half} 的号判不了 —— 需要知道 ${name} 在哪一象限` };
    }
    // tan(α/2) = √((1-cosα)/(1+cosα))，义原只给大小。
    //   cosα=-1 时 α=π，tan(π/2) 不存在 —— 那个分支在外面判，公式不管「存不存在」。
    const tanMag = Math.abs(cvC + 1) < 1e-12 ? NaN : calc('trig_half_tan', { c: cvC });
    const f = lawText('trig_half_tan', { u: name, C: cvS }, cosSign > 0 ? 'pos' : 'neg');
    parts.push(`${f} = ${radStr(cosSign * tanMag)}`);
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
  // cos2α 用二倍角现算，走的是同一批义原，不额外引一条公式。
  if (c) { cos2 = calc('trig_double_cos_cos', { c: c.value }); src = `cos2${name} = 2cos²${name} - 1 = ${exactStr(cos2)}`; }
  else if (s) { cos2 = calc('trig_double_cos_sin', { s: s.value }); src = `cos2${name} = 1 - 2sin²${name} = ${exactStr(cos2)}`; }

  const lawKey = fn === 'sin' ? 'trig_reduce_sin' : 'trig_reduce_cos';
  const L = lawOf(lawKey);
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺「${fn === 'sin' ? '正弦' : '余弦'}降幂」，降幂算不出来` };
  }

  // 降幂本体：sin²α=(1-cos2α)/2、cos²α=(1+cos2α)/2。公式在义原里，这里只挑支。
  const v = fn === 'sin' ? calc('trig_reduce_sin', { c2: cos2 }) : calc('trig_reduce_cos', { c2: cos2 });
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

/* ══════════ 解三角形：推理机驱动 ══════════
 *
 * 这一段原来是一串 if —— 先试「两边夹角」，再试「两角一边」，再试「三边」，
 * 每个分支里写死公式和印法。加一条定理就要加一个分支。
 *
 * 现在改成：把题目翻成事实，交给推理机，它自己决定用哪条定理、算出什么。
 * 加一条定理 = 库里加一条义原（带 premises / concludes / build），这里一行不动。
 *
 * 判据是实测过的：加「外接圆半径」那条义原，7 个 js 文件 md5 全没变，
 * 引擎立刻能答 R = a/(2sinA)。
 *
 * 分界线还是那条：引擎只做确定性推理。
 *   已知两边夹一角，第三边唯一 —— 能推。
 *   已知两边和一边对角，另一角可能两个解 —— 那是解形式不是公式，留在外面判。
 */

/** 三角形 ABC 的符号 ↔ 几何对象。这是定义不是知识 ——
 *  a 就是 BC 边，A 就是 ∠BAC。换一套符号体系要改这里，
 *  但那改的是「这套题怎么说话」，不是「三角形有什么定理」。 */
const TRI_SIDE = { a: ['B', 'C'], b: ['A', 'C'], c: ['A', 'B'] };
const TRI_ANG = { A: ['B', 'A', 'C'], B: ['A', 'B', 'C'], C: ['A', 'C', 'B'] };
const TRI_SIDE_OF_ANG = { A: 'a', B: 'b', C: 'c' };   // 角的对边
const TRI_ANG_OF_SIDE = { a: 'A', b: 'B', c: 'C' };   // 边的对角

const sideOfPoints = (p, q) =>
  Object.keys(TRI_SIDE).find(k => {
    const [x, y] = TRI_SIDE[k];
    return (x === p && y === q) || (x === q && y === p);
  }) || null;

const angOfPoints = (p, q, r) =>
  Object.keys(TRI_ANG).find(k => {
    const [x, y, z] = TRI_ANG[k];
    return x === p && y === q && z === r;
  }) || null;

/** 推理机用的法则集。只建一次 —— 3835 条义原扫一遍不便宜，而且它是只读的。 */
let _TRI_LAWS = null;
let _TRI_SEM = null;
function triLaws() {
  const sem = getSememes();
  if (!sem) throw new Error('义原库没注入，解三角形起不来');
  // 换过库就重建 —— 同一个进程里先跑 A 库再跑 B 库是很常见的（测试、对比实验）。
  if (_TRI_LAWS && _TRI_SEM === sem) return _TRI_LAWS;
  setInferSememes(sem);
  _ZH_IDX = null;
  _TRI_SEM = sem;
  // lawsFrom(['trig_']) 会把 about 指 base 层的几何法则一起带进来
  //   （「线在面内」的 ?ab = line_of(?p,?q) 那批），所以注入的必须是合并表 ——
  //   withBuildFns 不传第二参时，默认就是 INFER_FNS 并上 solid_prove 注册过来的
  //   BUILD_FNS。这批几何法则在三角题里前提不满足、本来也不触发，
  //   但函数得在，否则校验当场抛、运行也静默跳过，两边对不上。
  _TRI_LAWS = withBuildFns(lawsFrom(sem, ['trig_']));
  return _TRI_LAWS;
}

/** 中文名 → 义原。印依据的时候要用 —— 推理机记的是中文名，公式在义原里。 */
let _ZH_IDX = null;
function lawByZh(zh) {
  if (!_ZH_IDX) {
    _ZH_IDX = new Map();
    for (const v of Object.values(getSememes() || {})) {
      if (v && v.zh && v.for_calc) _ZH_IDX.set(v.zh, v);
    }
  }
  return _ZH_IDX.get(zh) || null;
}

/** 把 form 里的符号代成值，得到一个能印的式子。
 *
 *  不用 lawText —— 它为了好看会把 `2*a*b` 收成 `2ab`、把 `^2` 换成 `²`，
 *  代入之后就成了 `223cosC`，读起来像两百二十三。
 *  印式子要的是「能看出哪一步代了什么」，所以乘号留着，上标不换。
 */
function substForm(form, bind) {
  if (!form) return null;
  let s = String(form);
  const keys = Object.keys(bind).filter(k => bind[k] != null).sort((x, y) => y.length - x.length);
  for (const k of keys) {
    // 先吃占位符 {t}，再吃裸符号 —— form 里是 c^2 = a^2 + ...，print_form 里是 {t} = ...
    s = s.replace(new RegExp(`\\{${k}\\}`, 'g'), String(bind[k]));
    s = s.replace(new RegExp(`\\b${k}\\b`, 'g'), String(bind[k]));
  }
  s = s.replace(/\{([A-Za-z0-9_]+)\}/g, '$1');                     // 没给值的占位符留名字，不留花括号
  s = s.replace(/\b(sin|cos|tan)\(([A-Za-z0-9]+)\)/g, '$1$2');   // cos(C) → cosC
  return s;
}

/** 剥掉式子左边的「= 结果」部分，只留右边。`c^2 = ...` → `...` */
function rhsOf(body, headPat) {
  if (!body) return null;
  const re = new RegExp('^\\s*' + headPat + '\\s*=\\s*');
  return re.test(body) ? body.replace(re, '') : body;
}

/** sides/angles → 事实。
 *
 *  已知边同时给 len 和 sq：余弦定理求角要平方，正弦定理求边要长度，
 *  两条路都得能走。多给一条 sq 不会推错，只是省一次开方。
 *  平方过 clean —— 2.8284271247461903² 出来是 7.999999999999998。 */
function triFacts(sides, angles) {
  const f = ['tri(A,B,C)'];
  for (const [s, v] of Object.entries(sides)) {
    const [p, q] = TRI_SIDE[s];
    // 两个方向都写。推理机的 byPred 索引不自动补反向（withSym 只在结论和公理上用），
    //   而余弦定理的前提是 sq(?p,?r) sq(?p,?q) sq(?q,?r) —— 顶点落在第一个参数位上。
    //   只写一个方向的话，三边求角只推得出一个角，另两个角的顶点位置对不上。
    f.push(`len(${p},${q},${v})`, `len(${q},${p},${v})`);
    f.push(`sq(${p},${q},${clean(v * v)})`, `sq(${q},${p},${clean(v * v)})`);
  }
  for (const [a, v] of Object.entries(angles)) {
    const [p, q, r] = TRI_ANG[a];
    f.push(`ang(${p},${q},${r},${v})`);
  }
  return f;
}

/** 从闭包回填 sides / angles。已经有值的跳过 —— 题目给的是准的，推出来的是算的。 */
function backfillTri(closure, work, wa) {
  const num = '(-?[\\d.]+(?:e-?\\d+)?)';
  for (const f of closure) {
    let m;
    if ((m = new RegExp(`^sq\\(([A-C]),([A-C]),${num}\\)$`).exec(f))) {
      const sym = sideOfPoints(m[1], m[2]);
      if (sym && work[sym] === undefined) work[sym] = Math.sqrt(Number(m[3]));
    } else if ((m = new RegExp(`^len\\(([A-C]),([A-C]),${num}\\)$`).exec(f))) {
      const sym = sideOfPoints(m[1], m[2]);
      if (sym && work[sym] === undefined) work[sym] = Number(m[3]);
    } else if ((m = new RegExp(`^ang\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(f))) {
      const sym = angOfPoints(m[1], m[2], m[3]);
      if (sym && wa[sym] === undefined) wa[sym] = Number(m[4]);
    } else if ((m = new RegExp(`^cos\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(f))) {
      // 义原给余弦不给角度 —— cosA=1/2 所以 A=60° 是解不是公式，反余弦在这一层做。
      const sym = angOfPoints(m[1], m[2], m[3]);
      if (sym && wa[sym] === undefined) wa[sym] = acosDeg(Number(m[4]));
    } else if ((m = new RegExp(`^sin\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(f))) {
      const sym = angOfPoints(m[1], m[2], m[3]);
      if (sym && wa[sym] === undefined) wa[sym] = asinDeg(Number(m[4]));
    }
  }
}

/** 前提里的数值按符号位摆好，供 lawText 代入。
 *
 *  「已知 a、b、夹角」求 c 的时候，印出来是 c = sqrt(2^2 + 3^2 - 2·2·3·cosC) ——
 *  a、b 代了值，夹角保留符号 C 不代。这是人的写法：角写符号，边长写数。
 *  所以夹角位传的是顶点名，不是度数。 */
function bindOfPremises(premises) {
  const bind = {};
  for (const p of premises) {
    let m;
    if ((m = /^len\(([A-C]),([A-C]),(-?[\d.]+(?:e-?\d+)?)\)$/.exec(p))) {
      const s = sideOfPoints(m[1], m[2]);
      if (s) bind[s] = Number(m[3]);
    } else if ((m = /^ang\(([A-C]),([A-C]),([A-C]),(-?[\d.]+(?:e-?\d+)?)\)$/.exec(p))) {
      const a = angOfPoints(m[1], m[2], m[3]);
      if (a) bind[a] = a;   // 角保留符号
    }
  }
  return bind;
}

/** 一条结论印成一行。按谓词类型走通用印法，不 per-义原写模板。
 *
 *  平方 → 开方印（义原返回平方不返回边长，因为平方精确）
 *  余弦 → 反三角印（义原返回余弦不返回角度，因为角度是解）
 *  长度、角、面积 → 直接印
 */
function printOne(goal, rec, work, wa) {
  const num = '(-?[\\d.]+(?:e-?\\d+)?)';
  const bind = bindOfPremises(rec.premises || []);
  const L = lawByZh(rec.law);
  const body = L ? substForm(L.print_form || L.form, bind) : null;
  let m;

  if ((m = new RegExp(`^sq\\(([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const sym = sideOfPoints(m[1], m[2]);
    if (!sym) return null;
    const v2 = Number(m[3]);
    if (!(v2 > 0)) return null;
    const v = Math.sqrt(v2);
    // 公式右边从 form 代入得到；平方根这一步是义原没做的（它只给平方）。
    // c^2 = 2^2 + 3^2 - ...  →  2^2 + 3^2 - ...（目标边可能不是 c，所以按符号名剥）
    const rhs = rhsOf(body, `[a-zA-Z]\\^?2?`);
    return { sym, law: 'cos',
      text: rhs ? `${sym} = sqrt(${rhs}) = ${exactStr(v)}` : `${sym} = ${exactStr(v)}` };
  }

  if ((m = new RegExp(`^len\\(([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const sym = sideOfPoints(m[1], m[2]);
    if (!sym) return null;
    const v = Number(m[3]);
    // 正弦定理求边：{t} 目标边，{T} 它的对角，{o1} 已知的那条边，{A1} 那条边的对角。
    //   已知边从 premises 里认 —— 前提里除目标边外只有一条 len。
    const T = TRI_ANG_OF_SIDE[sym];
    let o1 = null;
    for (const pr of rec.premises || []) {
      const lm = new RegExp(`^len\\(([A-C]),([A-C]),${num}\\)$`).exec(pr);
      if (lm) {
        const os = sideOfPoints(lm[1], lm[2]);
        if (os && os !== sym) { o1 = os; break; }
      }
    }
    const A1 = o1 ? TRI_ANG_OF_SIDE[o1] : null;
    const body2 = (L && o1) ? substForm(L.print_form || L.form, { t: sym, T, o1, A1 }) : null;
    const rhs = rhsOf(body2, sym);
    return { sym, law: 'sin',
      text: rhs ? `${sym} = ${rhs} = ${exactStr(v)}` : `${sym} = ${exactStr(v)}` };
  }

  if ((m = new RegExp(`^ang\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const sym = angOfPoints(m[1], m[2], m[3]);
    if (!sym) return null;
    const v = Number(m[4]);
    return { sym, law: null, text: `${sym} = ${Math.round(v * 100) / 100}°` };
  }

  if ((m = new RegExp(`^cos\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const sym = angOfPoints(m[1], m[2], m[3]);
    if (!sym) return null;
    const c = Number(m[4]);
    const deg = acosDeg(c);
    // 余弦定理求角：{T} 目标角，{t} 它的对边，{o1}{o2} 另两边。
    //   三边求角时式子保留 a/b/c 符号不代值 —— 代了也看不出「哪条边减哪条」。
    const t = TRI_SIDE_OF_ANG[sym];
    const others = Object.keys(TRI_SIDE).filter(k => k !== t);
    const body2 = L ? substForm(L.print_form || L.form, { T: sym, t, o1: others[0], o2: others[1] }) : null;
    const rhs = rhsOf(body2, `cos${sym}`);
    return { sym, law: 'cos',
      text: rhs ? `cos${sym} = ${rhs} = ${exactStr(c)}，${sym} = ${Math.round(deg * 100) / 100}°`
                : `cos${sym} = ${exactStr(c)}，${sym} = ${Math.round(deg * 100) / 100}°` };
  }

  if ((m = new RegExp(`^area\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const v = Number(m[4]);
    return { sym: 'S', law: 'area', text: `S = ${exactStr(v)}` };
  }

  // 外接圆半径：正弦定理 a/sinA = 2R 的移项。
  //   义原 trig_circumradius 一直推得出来（premises 是「一条边 + 它的对角」），
  //   但 printOne 原来不认这个 goal —— 推出来了、印不出来、被 `if (line)` 跳过。
  //   于是 out 是空的，而 wants 也是空的（「求外接圆半径」不在白名单里），
  //   两个空撞上「什么都没问就全给」，就把面积、c、cosB、B、cosC 全塞了出来。
  //   「求外接圆半径」答非所问的完整链路就是这样：知识在、推理在，只差一层印。
  //
  //   印出「外接圆半径」四个字而不只印 R ——
  //   问句核对（school.js 的 auditAsk）靠答案里有没有「外接」认这一问答没答，
  //   只印 R 会被判成没答，白做。
  if ((m = new RegExp(`^circumradius\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const v = Number(m[4]);
    if (!(v > 0)) return null;
    // 式子不代边长 —— a/(2sinA) 是通用结构，代进去只剩「3/(2sinA)」这种一次性数字。
    //   和面积那条同一个理由：公式印的是「怎么算」，不是「这次算成了什么」。
    const bb = { ...bind };
    for (const k of ['a', 'b', 'c', 'A', 'B', 'C']) if (typeof bb[k] === 'number') delete bb[k];
    const f = L ? substForm(L.print_form || L.form, bb) : null;
    const rhs = rhsOf(f, 'R');
    return { sym: 'R', law: (L && L.for_calc) || 'circumradius',
      text: rhs ? `外接圆半径 R = ${rhs} = ${exactStr(v)}` : `外接圆半径 R = ${exactStr(v)}` };
  }

  // 内切圆半径：r = S/p，p 是半周长，所以 r = 2S/(a+b+c)。
  //   和外接圆半径不同，这条不是「义原一直在只差印」—— inradius 在库里原来出现 0 次，
  //   是真缺知识，义原 trig_inradius 是这次新建的。这里补的是第二道关。
  //   premises 用「面积 + 三边」而不是「面积 + 半周长」：
  //   半周长不是系统里的事实，三边是（sq 经 sq_len 换乘得到 len）。
  //   三条边写 len(?p,?q) / len(?q,?r) / len(?p,?r)，不走环向 len(?r,?p) ——
  //   sq_len 只产出单向 len，环向那条会匹配不上（实测踩过）。
  if ((m = new RegExp(`^inradius\\(([A-C]),([A-C]),([A-C]),${num}\\)$`).exec(goal))) {
    const v = Number(m[4]);
    if (!(v > 0)) return null;
    const bb = { ...bind };
    for (const k of ['a', 'b', 'c', 'A', 'B', 'C', 'S']) if (typeof bb[k] === 'number') delete bb[k];
    const f = L ? substForm(L.print_form || L.form, bb) : null;
    const rhs = rhsOf(f, 'r');
    return { sym: 'r', law: (L && L.for_calc) || 'inradius',
      text: rhs ? `内切圆半径 r = ${rhs} = ${exactStr(v)}` : `内切圆半径 r = ${exactStr(v)}` };
  }

  return null;
}

function solveTriangle(text) {
  const { sides, angles } = pickTriangle(text);
  const sn = Object.keys(sides).length, an = Object.keys(angles).length;
  if (sn + an < 3) return null;

  // 问哪个答哪个。中间步骤该算还得算，但不该印出来 ——
  //   「a=2，b=3，C=60°，求 c」只问 c，把 A、B 一起答出来是噪音，
  //   而且那两个角是近似的（40.89°），混在精确的 sqrt(7) 旁边更显得脏。
  const wants = new Set();
  for (const mm of text.matchAll(/求\s*(?:边|角)?\s*([abcABC])(?![a-zA-Z])/g)) wants.add(mm[1]);
  const wantArea = /面积/.test(text);
  // 外接圆半径和面积一样，不是 a/b/c/A/B/C 里的符号，得单独认。
  //   而且只认「求 …」后面的宾语 —— 「外接圆半径为 R，求 c」里那是**给定条件**，
  //   按整条题面判会把 R 也印出来，可问的是 c。
  //   （问句核对 auditAsk 踩的是同一个坑，解法也一样：看问句，不看全条。）
  const askObjs = [...text.matchAll(/求\s*([^，,。；;？?、]{1,15})/g)].map(m => m[1]).join('|');
  const wantR = /外接圆/.test(askObjs);
  // 内切圆半径同理，但要和外接圆分开 —— 两个都带「圆」，不能用同一个正则。
  //   名字取 wantRin 而不是 wantr：和 wantR 只差大小写，改的时候一眼看过去分不清。
  const wantRin = /内切圆/.test(askObjs);

  const laws = triLaws();
  if (!laws.length) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里没有带 premises/concludes 的三角法则，解三角形算不出来' };
  }

  // ① 题目翻成事实  ② 引擎自己决定用哪条定理、算出什么
  const facts = triFacts(sides, angles);
  const proof = new Map();
  // 一轮推不完：算出第三边之后，三边才齐，才能反推角。
  // 推到不动为止 —— 三角的链子最长三步（边→边→角），12 轮是余量不是上限。
  let closure = facts.slice();
  for (let round = 0; round < 12; round++) {
    const added = forwardOnce(closure, laws, 800, null, proof);
    if (!added.length) break;
    closure = closure.concat(added);
  }

  // ③ 回填 —— 引擎推出来的量回到 a/b/c/A/B/C 这套符号上
  const work = { ...sides };
  const wa = { ...angles };
  backfillTri(closure, work, wa);

  // ④ 印。只印被问的；什么都没问就全给。
  const out = [];
  for (const [goal, rec] of proof) {
    const line = printOne(goal, rec, work, wa);
    if (line) out.push(line);
  }

  // ⑤ 两边一对角：正弦定理的多解情形。
  //   这是解三角形里唯一会出「0 个解 / 1 个解 / 2 个解」的地方 ——
  //   sinB 算出来是正的，但 B 可能是锐角也可能是钝角，两个都要验 A+B<180°。
  //   引擎给的是 sinB 这一个数，两支是解形式，不是公式，所以在这里判。
  if (sn === 2 && an === 1) {
    const angK = Object.keys(angles)[0];
    const oppK = { A: 'a', B: 'b', C: 'c' }[angK];
    const otherK = Object.keys(sides).find(k => k !== oppK);
    const sinGoal = [...proof.keys()].find(g => /^sin\(/.test(g));
    if (otherK && sinGoal) {
      const sm = /^sin\(([A-C]),([A-C]),([A-C]),(-?[\d.]+)\)$/.exec(sinGoal);
      const otherAng = sm ? angOfPoints(sm[1], sm[2], sm[3]) : null;
      const sinv = sm ? Number(sm[4]) : NaN;
      if (otherAng) {
        // 多解那条印法要盖掉 printOne 的单解版本 —— 单解说「B = 48.59°」是错的，还有一支。
        for (let i = out.length - 1; i >= 0; i--) if (out[i].sym === otherAng) out.splice(i, 1);
        const detail = `sin${otherAng} = ${otherK}·sin${angK}/${oppK} = ${exactStr(sinv)}`;
        if (sinv > 1 + 1e-9) {
          out.push({ sym: otherAng, law: 'sin', text: `${detail} > 1，无解` });
        } else {
          const b1 = asinDeg(Math.min(1, sinv));
          const b2 = 180 - b1;
          const ok1 = angles[angK] + b1 < 180 - 1e-9;
          const ok2 = Math.abs(b1 - b2) > 1e-9 && angles[angK] + b2 < 180 - 1e-9;
          const sols = [];
          if (ok1) sols.push(Math.round(b1 * 100) / 100);
          if (ok2) sols.push(Math.round(b2 * 100) / 100);
          if (!sols.length) {
            out.push({ sym: otherAng, law: 'sin', text: `${detail}，${angK}+${otherAng} > 180°，无解` });
          } else if (sols.length === 1) {
            const other = Math.abs(b1 - b2) > 1e-9
              ? `（另一支 ${Math.round(b2 * 100) / 100}° 使 ${angK}+${otherAng} > 180°，舍）`
              : `（sin${otherAng} = 1，${otherAng} 只能是 90°，只有这一支）`;
            out.push({ sym: otherAng, law: 'sin', text: `${detail}，${otherAng} = ${sols[0]}°${other}` });
          } else {
            out.push({ sym: otherAng, law: 'sin', text: `${detail}，${otherAng} = ${sols[0]}° 或 ${sols[1]}°（两解都满足 ${angK}+${otherAng} < 180°）` });
            // 两支都成立时不写回 angles —— 写一支进去等于告诉下游「B 就是这个数」。
            delete wa[otherAng];
          }
        }
      }
    }
  }

  // ⑥ 面积：引擎推的是面积，但问「面积」才印。
  if (wantArea) {
    const areaGoal = [...proof.keys()].find(g => /^area\(/.test(g));
    if (areaGoal) {
      const am = /^area\(([A-C]),([A-C]),([A-C]),(-?[\d.]+)\)$/.exec(areaGoal);
      if (am) {
        const rec = proof.get(areaGoal);
        const bind = bindOfPremises(rec.premises || []);
        // 面积的式子不代边长 —— ½ab·sinC 是个通用结构，代进去只剩一堆数字。
        for (const k of ['a', 'b', 'c']) if (typeof bind[k] === 'number') delete bind[k];
        const L = lawByZh(rec.law);
        const body = L ? substForm(L.print_form || L.form, bind) : null;
        const rhs = rhsOf(body, 'S');
        for (let i = out.length - 1; i >= 0; i--) if (out[i].sym === 'S') out.splice(i, 1);
        out.push({ sym: 'S', law: (L && L.for_calc) || 'area',
          text: rhs ? `S = ${rhs} = ${exactStr(Number(am[4]))}` : `S = ${exactStr(Number(am[4]))}` });
      }
    }
  }

  // 同一个量可能有多条路径推出来 —— 余弦定理和正弦定理都能算 c，
  //   外接圆半径三个角各能算一次，数值都一样。印一遍就够：
  //   三条一样的 c 不是「更严谨」，是噪音。
  //   保留第一条：余弦定理那条带完整式子，比正弦定理的比值形式信息多。
  {
    const seen = new Set();
    for (let i = 0; i < out.length; i++) {
      if (seen.has(out[i].sym)) { out.splice(i, 1); i--; } else seen.add(out[i].sym);
    }
  }

  if (!out.length) return null;
  // 有明确问句就只留被问的那几行；什么都没问（比如「解这个三角形」）就全给。
  let keep = out;
  if (wants.size || wantArea || wantR || wantRin) {
    const filtered = out.filter(o =>
      wants.has(o.sym) || (wantArea && o.sym === 'S') || (wantR && o.sym === 'R')
      || (wantRin && o.sym === 'r'));
    if (filtered.length) keep = filtered;
  }
  const usedLaws = [...new Set(keep.map(o => o.law).filter(Boolean))];
  const whys = usedLaws.map(l =>
    lawWhy(l === 'sin' ? 'trig_law_sines'
        : l === 'cos' ? 'trig_law_cosines'
        : l === 'area' ? 'trig_area_sas'
        : l)   // 已经是 for_calc 名的直接用（海伦公式、外接圆半径…）
  ).filter(Boolean);
  const whyStr = whys.length ? `（依据：${whys.join('；')}）` : '';
  const ordered = (obj, keys) => {
    const r = {};
    for (const k of keys) if (obj[k] !== undefined) r[k] = obj[k];
    return r;
  };
  return { ok: true, kind: '解三角形', text: keep.map(o => o.text).join('；') + whyStr,
           sides: ordered(work, ['a', 'b', 'c']), angles: ordered(wa, ['A', 'B', 'C']) };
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
  //   2026-11-17：加「最大值 / 最小值」—— 三角图象的最值同样是图象性质，
  //   它的答案只由振幅 A 决定（|A| 和 -|A|），跟 ω、φ 无关，正是这类题的考点。
  if (!/周期|振幅|相位|初相|对称轴|对称中心|单调|最大值|最小值|最值/.test(text)) return null;

  // 图象性质这五条也进义原库了。缺哪条就算不出哪条 —— 不许退回硬编码。
  //   注意这里判的是「能不能算」，不是「该不该走这条路」：上面那行正则管后者，
  //   它挡的是「题面里出现 sin 但问的是极限/最值」这类误入，跟公式无关。
  const L_PERIOD = lawOf('trig_period'), L_AMP = lawOf('trig_amplitude');
  const L_AXIS = lawOf('trig_axis'), L_CENTER = lawOf('trig_center'), L_MONO = lawOf('trig_monotone');
  const L_TPERIOD = lawOf('trig_tan_period'), L_TCENTER = lawOf('trig_tan_center');
  const L_MAX = lawOf('trig_max'), L_MIN = lawOf('trig_min');
  const miss = [];
  if (!L_PERIOD) miss.push('正弦型函数周期');
  if (!L_AMP) miss.push('正弦型函数振幅');
  if (!L_AXIS) miss.push('正弦型函数对称轴');
  if (!L_CENTER) miss.push('正弦型函数对称中心');
  if (!L_MONO) miss.push('正弦型函数单调区间');
  if (!L_TPERIOD) miss.push('正切型函数周期');
  if (!L_TCENTER) miss.push('正切型函数对称中心');
  if (!L_MAX) miss.push('正弦型函数最大值');
  if (!L_MIN) miss.push('正弦型函数最小值');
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
  // 周期、振幅都在义原里。周期义原只给 π 的系数（2/|ω| 或 1/|ω|），π 在这一层乘 ——
  //   乘进去就是无限小数，卷面上的 2pi 就还原不回来了。
  //   tan 的周期是 π 不是 2π，所以是两条义原，不共用一条。
  // 周期义原已统一成 solve 形态（def.kind='solve'），solution 写成 ?T == 2*pi/abs(?w)。
  //   pi 在义原里就是符号 pi，算出来已经是数值 —— 这一层不再乘 Math.PI。
  //   原来「义原只给 π 的系数，π 在这一层乘」的做法，是把 π 当成了外部约定，
  //   而 π 本来就是这条知识的一部分。
  const period = isTan ? calc('trig_tan_period', { w }) : calc('trig_period', { w });
  const amp = calc('trig_amplitude', { A });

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
  const wantMax = /最大值|最大是|最大值为/.test(text);
  const wantMin = /最小值|最小是|最小值为/.test(text);
  const anySpecific = wantPeriod || wantAmp || wantAxis || wantCenter || wantMono
    || wantMax || wantMin;

  // 闭区间上的最值不是整条曲线的最值 —— 要比端点，是另一类题。
  //   「sin x 在 [0,pi/2] 上的最大值」问的是闭区间上的，答成 |A| 就是答非所问。
  //   这类题高中数学里很常见，不能顺手用 |A| 糊过去，所以明确报缺。
  if ((wantMax || wantMin) && /在\s*[\[\(（]|区间/.test(text)) {
    return { ok: false, kind: 'not_implemented',
      reason: '闭区间上的最值要跟端点比较，不是只看振幅 |A| —— 这类题还没接' };
  }

  if (wantAmp) { parts.push(`振幅 ${exactStr(amp)}`); usedLaw.push('trig_amplitude'); }
  // 最值同样从义原读。|A| 和 -|A| 是两条义原，不是一条写两遍 —— 两个不同的量。
  if (wantMax) { parts.push(`最大值 ${exactStr(calc('trig_max', { A }))}`); usedLaw.push('trig_max'); }
  if (wantMin) { parts.push(`最小值 ${exactStr(calc('trig_min', { A }))}`); usedLaw.push('trig_min'); }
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
      // 对称轴、对称中心的公式都从义原读，这一层不再重写一遍。
      //   义原里 sin 和 cos 共用一条（`?b + ?k*pi`），差别只在 ?b：
      //   对称轴看「函数取 ±1 处」（sin: π/2，cos: 0），
      //   对称中心看「函数取 0 处」（sin: 0，cos: π/2）。
      //   以前这两条是手写的 —— 义原里有 def 却没人读，同一份知识存了两份。
      //   两份迟早会分叉，而且分叉出来的答案看着还是「像的」：
      //   cos 的对称轴按 sin 的式子算，位置刚好差半个周期，不验不会发现。
      //   现在改义原，答案跟着变；这就是「义原层要能算」的验收点。
      if (wantAxis) {
        const b = fn === 'sin' ? Math.PI / 2 : 0;
        const ax = calc('trig_axis', { w, p: phi, b });
        const k0 = ax.find(x => x.k === 0), k1 = ax.find(x => x.k === 1);
        parts.push(`对称轴 x = ${plusK(k0.v[0], radToNice(Math.abs(k1.v[0] - k0.v[0])))}，k∈Z`);
        usedLaw.push('trig_axis');
      }
      if (wantCenter) {
        const b = fn === 'sin' ? 0 : Math.PI / 2;
        const ct = calc('trig_center', { w, p: phi, b });
        const k0 = ct.find(x => x.k === 0), k1 = ct.find(x => x.k === 1);
        parts.push(`对称中心 (${plusK(k0.v[0], radToNice(Math.abs(k1.v[0] - k0.v[0])))}, 0)，k∈Z`);
        usedLaw.push('trig_center');
      }
    }
  }

  if (wantMono) {
    usedLaw.push('trig_monotone');
    if (isTan) {
      // tan 没有单调区间义原。它的区间是**开**的（(−π/2+kπ, π/2+kπ)），
      //   而 sin 那条是闭区间 —— shape 字段要再加一个开/闭，等真需要时再加。
      //   这里先报缺，不手写：手写就是「计算层长在外面」，和这次要修的是同一个病。
      parts.push('tan 的单调区间义原还没建');
    } else if (fn !== 'sin') {
      // cos 的单调区间也没有义原。原先这里用 lo=-π / hi=0 硬套 sin 的式子，
      //   算出来的区间对 cos 是对的 —— 但那是对的巧合，不是义原给的。
      //   库里没有就报缺，不靠巧合答对。
      parts.push(`${fn} 的单调区间义原还没建`);
    } else {
      // 从义原读：义原给 [下界, 上界]，ω<0 的互换已在 calcSolve 用 min/max 兜住。
      //   这里只管印 —— 表现层的事留在表现层。
      const iv = calc('trig_monotone', { w, p: phi });
      const k0 = iv.find(x => x.k === 0);
      const k1 = iv.find(x => x.k === 1);
      const step = radToNice(2 * Math.PI / Math.abs(w));
      parts.push(`单调递增区间 [${plusK(k0.lo, step)}, ${plusK(k0.hi, step)}]，k∈Z`);
      // 减区间 = 增区间右端 → 下一个周期的增区间左端。
      //   原来写 x2 + period（右端 + 一个整周期），多算了半个周期：
      //   sin(2x+π/6) 的减区间是 [π/6, 2π/3]，原算法给出 [π/6, 7π/6]。
      //   回归没抓到，因为 194 条里没有一条验单调区间。
      parts.push(`单调递减区间 [${plusK(k0.hi, step)}, ${plusK(k1.lo, step)}]，k∈Z`);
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

/* ══════════ probeAll：观察用，不是产品路径 ══════════
 *
 * 为什么单独一个函数、不改 askTrig：askTrig 是「先到先得」，跑完就返回，
 *   后面的 handler 根本没被调用过。想知道一道题有几条路能接、接出来分别是什么，
 *   只能绕过 first-match 把每条都跑一遍。
 *
 * 零行为变化：askTrig 一个字没动，这只是多了一个导出。
 *   观察完可以直接删掉这个函数，不留痕迹。
 *
 * 注意：这里按「不看准入条件、直接调」的方式跑。真实调度里有些 handler
 *   前面挂着准入正则（比如立体几何的 proveText 只在出现「证明」时才调），
 *   所以 probeAll 报「它接了」不等于「真实路径上它会接」—— 它只说明
 *   「如果让它接，它会给出这个答案」。这正是观察多解需要的信息。
 */
export function probeAll(raw) {
  const text = String(raw).trim();
  const HS = [
    ['triangleShape', triangleShape], ['sinusoidProps', sinusoidProps], ['solveTriangle', solveTriangle],
    ['auxAngle', auxAngle], ['identTransform', identTransform], ['doubleAngle', doubleAngle],
    ['sameAngle', sameAngle], ['evalTrig', evalTrig], ['halfAngle', halfAngle],
    ['powerReduce', powerReduce], ['productToSum', productToSum], ['sumToProduct', sumToProduct],
  ];
  const out = [];
  for (const [id, fn] of HS) {
    let r;
    try { r = fn(text); }
    catch (e) { r = { ok: false, kind: 'throw', reason: String(e && e.message || e) }; }
    // 这个板块的准入还内联在 askTrig 的 if 链里，probeAll 拿不到 ——
    //   gated 恒 true 表示「没有可判的准入」，不代表「真实路径一定放行」。
    out.push({ id, gated: true, r });
  }
  return out;
}
