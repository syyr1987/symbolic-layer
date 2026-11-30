/**
 * 复数域 —— 高中必修第二册第七章。
 *
 * ══════════ 为什么单独开一个文件，不塞进根式域 ══════════
 *
 * 主人 11-25 问了一句：「负底数开方，平方等于负数那不是虚数吗？虚数高中也提了一下的」。
 *   那句话戳的是上一轮的判断——当时说「物理抛错那条是对的」，把 √(−4) 一律归成
 *   「符号搞反了」。实际上 √(−4) = 2i 不是错误，是答案，而且是必修二第七章整章的内容。
 *
 * 但复数不能硬塞进 school_trig 的 R：R 表示 (Σ coef·√k·π^p)/den，是**实数**，
 *   里面没有 i 的位置。硬塞的话每个 R 都要多一个虚部字段，所有 rAdd/rMul/rDiv
 *   都要跟着改，而它们被全库 500+ 出口调用 —— 为了 3 条复数义原去动 500 条的地基，
 *   风险和收益完全不成比例。
 *
 * 所以复数是**包在根式域外面的壳**：{ re, im } 两个分量各是一个 R。
 *   加减乘除全落到 R 的运算上，根式域一个字节都不用改；
 *   而 (1+√2i)(1−√2i) = 3 这种中间结果依然精确，因为两个分量本身是精确的。
 *
 * ══════════ 范围：只做必修二第七章 ══════════
 *
 *   7.1 复数的概念     i² = −1、代数形式 a+bi、实部虚部、复数相等
 *                      共轭复数、模 |z| = √(a²+b²)
 *   7.2 复数的四则运算 加减乘除（除法 = 分母实数化）、i 的幂周期 4
 *   7.3* 三角表示      r(cosθ+isinθ)、辐角 arg z、乘除的几何意义、棣莫弗定理
 *
 * ── 7.3 带星号，为什么还是做了 ──
 * 人教A版这一节标题印成「7.3* 复数的三角表示」，正文写「标有 * 的内容为选学内容，
 *   不作考试要求」。选学不是理科专属 —— 2019 课标之后高中已经不分文理，
 *   选学就是「有兴趣可以读，高考不直接考」。
 *
 * 但选学不等于没用：辐角那套思想在复数乘除的几何意义和最值问题里经常出现，
 *   2020 北京卷、2023 北京卷都用过。主人 11-25 说「做吧」。
 *
 * 判据仍然是「卷面上会不会要一个复数答案」：
 *   要 → 算出精确形式；不要但概念在教材里 → 至少留得下表示。
 *
 * 不做复平面画图（那是几何不是计算），不做 1 的 n 次方根（「探究与发现」栏目，
 *   选学里的选学，真撞上再说）。
 */
import {
  R, rAdd, rSub, rMul, rDiv, rNeg, rStr, rToNum, sqrtRat,
} from './school_trig.js';

/** 实数 0，省得到处写 R([{ coef: 0, k: 1 }])。 */
const ZERO = () => R([{ coef: 0, k: 1 }]);

/** 复数。re / im 都是根式对象 R —— 精确性直接继承根式域，
 *  (1+√2i) 这种写法不用另设一套表示。 */
export const C = (re, im) => ({ re: re || ZERO(), im: im || ZERO() });

/** 实数 a 包成复数 a+0i。 */
export const cReal = (a) => C(a, ZERO());

/** 虚数单位 i = 0+1i。 */
export const I = () => C(ZERO(), R([{ coef: 1, k: 1 }]));

/** 虚部为 0 —— 判「这个复数其实是实数」。比较用数值，
 *  不比较字符串：1/2 和 2/4 是同一个数但串不同。 */
export const cIsReal = (z) => Math.abs(rToNum(z.im)) < 1e-12;

export const cAdd = (a, b) => C(rAdd(a.re, b.re), rAdd(a.im, b.im));
export const cSub = (a, b) => C(rSub(a.re, b.re), rSub(a.im, b.im));
export const cNeg = (z) => C(rNeg(z.re), rNeg(z.im));

/** 共轭：实部不变，虚部取负。z·z̄ = |z|² 是它唯一的用处，
 *  也是复数除法能把分母变实数的原因。 */
export const cConj = (z) => C(z.re, rNeg(z.im));

/** 乘法：(a+bi)(c+di) = (ac − bd) + (ad + bc)i。
 *  记住这个展开不需要背 —— i² = −1 代进去就是它。 */
export const cMul = (a, b) => C(
  rSub(rMul(a.re, b.re), rMul(a.im, b.im)),
  rAdd(rMul(a.re, b.im), rMul(a.im, b.re)),
);

/** 单项根式开方。sqrtRat 只认单项，这里先把项合并成一项。
 *  模的平方 a²+b² 恰好总是单项（两个平方和，k 都是 1），所以够用。 */
function sqrtOfR(x) {
  if (x.terms.length !== 1) return null;
  return sqrtRat(x);
}

/** 模 |z| = √(a²+b²)。3+4i 的模是 5，不是 5.0000 —— 精确域里能给根式就给根式。 */
export function cAbs(z) {
  const sq = rAdd(rMul(z.re, z.re), rMul(z.im, z.im));
  const s = sqrtOfR(sq);
  if (!s) return null;   // |1+i| 是 √2 能算；|1+√2i| 是 √3 能算；算不出的老实返回 null
  return s;
}

/** 模的平方 |z|² = a²+b²，永远是实数，不用开方。 */
export const cAbsSq = (z) => rAdd(rMul(z.re, z.re), rMul(z.im, z.im));

/** 除法：(a+bi)/(c+di) = (a+bi)(c−di) / (c²+d²)。
 *  ── 为什么必须乘共轭 ──
 *  分母带 i 不是「最简形式」，卷面不收。乘共轭把分母变成 c²+d²（实数），
 *  这是复数除法唯一的标准做法，也是「分母实数化」这个说法的来源。
 *  ── 返回 null 的情况 ──
 *  根式域里 1/(3+√2) 这类除出来不闭合，rDiv 会返回 null。
 *  这里原样透传 null，让调用方决定报错还是保留分式 —— 不在这里偷偷转小数。 */
export function cDiv(a, b) {
  const d = cAbsSq(b);                     // 分母的模方，实数
  if (Math.abs(rToNum(d)) < 1e-12) return null;   // 除以 0
  const n = cMul(a, cConj(b));
  const re = rDiv(n.re, d);
  const im = rDiv(n.im, d);
  if (!re || !im) return null;
  return C(re, im);
}

/** 负实数开方 → 纯虚数。√(−4) = 2i。
 *
 *  这就是主人问的那一条。上一轮把 √(−4) 判成「符号搞反了」是判错，
 *  按 R-C28 该报疑；而在这里，报疑之后要给得出答案 —— 2i 就是答案。
 *
 *  返回 null 表示「这个数的平方根在根式域里写不出来」（比如 √(−π)），
 *  调用方该退回报疑，不是当它等于 0。 */
export function cSqrtNegative(r) {
  if (rToNum(r) >= 0) return null;         // 不是负数，别走这条
  const s = sqrtOfR(rNeg(r));
  if (!s) return null;
  return C(ZERO(), s);
}

/** i 的整数次幂。周期 4：i¹=i、i²=−1、i³=−i、i⁴=1。
 *  必修二 7.2 明确要掌握，考试里常和 (1+i)^n 一起出。 */
export function iPow(n) {
  const k = ((n % 4) + 4) % 4;
  switch (k) {
    case 0: return cReal(R([{ coef: 1, k: 1 }]));
    case 1: return I();
    case 2: return cReal(R([{ coef: -1, k: 1 }]));
    default: return cNeg(I());
  }
}

/** 印成卷面写法：2i、−2i、i、1+2i、1−2i、4。
 *  ── 几个约定 ──
 *    · 虚部为 0 就只印实部（复数域里的 4 和实数 4 是同一个东西，别印成 4+0i）
 *    · 虚部为 1 不印系数（印 i 不印 1i）
 *    · 虚部写在后面，负号并进中间（1−2i 不写 1+−2i）
 *    · 根式照旧写 sqrt(2)，和 school_trig 的 rStr 保持同一套写法 */
export function cStr(z) {
  const reZero = Math.abs(rToNum(z.re)) < 1e-12;
  const imZero = Math.abs(rToNum(z.im)) < 1e-12;
  if (imZero) return rStr(z.re);
  const negIm = rToNum(z.im) < 0;
  const imBody = negIm ? rStr(rNeg(z.im)) : rStr(z.im);
  /* ── 虚部系数怎么跟 i 拼，判据是「会不会读串」──
   *
   * 直接拼的（没歧义）：
   *   2i、sqrt(2)i、pi i 之外的都是
   *
   * 要处理的两种：
   *   ① 系数以 i 结尾（2πi、√2πi）：rStr(2π) 给 '2pi'，拼 i 变成 '2pii'，
   *      读起来像另一个东西 → 加星号 '2pi*i'
   *   ② 系数带分母（1/2、sqrt(2)/2）：'1/2i' 会被读成 1/(2i) 而不是 (1/2)i。
   *      卷面上写 1/2 i 是分开的，串里没有空格，所以只能加括号 → '(1/2)i'
   *
   * 以 ')' 结尾的不用管：'sqrt(2)i' 括号已经把系数界住了。 */
  let body = imBody;
  if (/i$/.test(body)) body = body + '*';
  else if (body.includes('/') && !body.endsWith(')')) body = `(${body})`;
  const imPart = (body === '1' ? '' : body) + 'i';
  if (reZero) return (negIm ? '-' : '') + imPart;
  return rStr(z.re) + (negIm ? '-' : '+') + imPart;
}

/* ══════════ 7.3 复数的三角表示 ══════════
 *
 * z = r(cos θ + i sin θ)，r = |z| 是模，θ 是辐角。
 *
 * ── 为什么要有这个形式 ──
 * 代数形式擅长加减，三角形式擅长乘除和乘方：
 *   (r₁(cosθ₁+isinθ₁))·(r₂(cosθ₂+isinθ₂)) = r₁r₂(cos(θ₁+θ₂)+isin(θ₁+θ₂))
 *   模相乘、辐角相加 —— 几何上就是「把向量转 θ₂ 角，再把长度拉 r₂ 倍」。
 * 代数形式算 (1+i)^8 要展开八次，三角形式一步：模 2^8 开方、辐角 8·π/4 = 2π。
 *
 * ── 辐角的主值范围是 [0, 2π) ──
 * 不是 (−π, π]。人教A版正文明确写「我们规定在 0 ≤ θ < 2π 范围内的辐角 θ 的值
 *   为辐角的主值」。这一点跟大学复变函数的 Arg ∈ (−π, π] 不一样，
 *   按教材来 —— 我们是给高中生解题用的。
 *
 * ── 特殊角才给精确值，其余返回 null ──
 * arg(1+i) = π/4 是精确的；arg(1+2i) = arctan 2 没有初等精确值。
 *   前者给 R（π 的分数倍），后者返回 null，让上层保留成 atan2 惰性节点 ——
 *   按主人 11-25 的判据「解题不需要算尽，取表示精确」，不转小数。
 */

/** π 的分数倍。π/4、3π/4、11π/6 都这么造。 */
const piFrac = (num, den) => rDiv(
  R([{ coef: num, k: 1, p: 1 }]),
  R([{ coef: den, k: 1 }]),
);

/** 判断两个根式对象是不是同一个数。特殊角识别是有限离散判定，用容差没问题。 */
const sameR = (x, y) => Math.abs(rToNum(rSub(x, y))) < 1e-9;

/** 复数的辐角主值，范围 [0, 2π)。特殊角返回 R，其余返回 null。
 *
 *  ── 怎么判特殊角 ──
 *  第一象限的基准角 θ₀ 满足 tan θ₀ = |b|/|a|。教材里出现的只有三种：
 *    tan θ₀ = 1    等价于 a² = b²   → θ₀ = π/4
 *    tan θ₀ = √3/3 等价于 a² = 3b²  → θ₀ = π/6
 *    tan θ₀ = √3   等价于 b² = 3a²  → θ₀ = π/3
 *  用平方比，不开方 —— 开方会引入根式比较，平方比只用乘法和减法。
 *
 *  ── 象限怎么搬 ──
 *    I   → θ₀            IV → 2π − θ₀
 *    II  → π − θ₀        III → π + θ₀
 *  这样出来的角天然落在 [0, 2π) 里，不用再归一化。 */
export function cArg(z) {
  const reZero = Math.abs(rToNum(z.re)) < 1e-12;
  const imZero = Math.abs(rToNum(z.im)) < 1e-12;
  if (reZero && imZero) return null;         // 0 的辐角是任意的，教材不讨论

  const reNeg = rToNum(z.re) < 0;
  const imNeg = rToNum(z.im) < 0;

  // 轴上：正实轴 0、正虚轴 π/2、负实轴 π、负虚轴 3π/2
  if (imZero) return reNeg ? piFrac(1, 1) : R([{ coef: 0, k: 1 }]);
  if (reZero) return imNeg ? piFrac(3, 2) : piFrac(1, 2);

  const a2 = rMul(z.re, z.re);
  const b2 = rMul(z.im, z.im);
  const three = R([{ coef: 3, k: 1 }]);
  let base = null;
  if (sameR(a2, b2)) base = piFrac(1, 4);
  else if (sameR(a2, rMul(three, b2))) base = piFrac(1, 6);
  else if (sameR(b2, rMul(three, a2))) base = piFrac(1, 3);
  if (!base) return null;                    // 非特殊角，交给上层保留 atan2

  if (!reNeg && !imNeg) return base;                      // I
  if (reNeg && !imNeg) return rSub(piFrac(1, 1), base);   // II
  if (reNeg && imNeg) return rAdd(piFrac(1, 1), base);    // III
  return rSub(piFrac(2, 1), base);                        // IV
}

/* ── 特殊角的 cos 和 sin ──
 *
 * 三角形式转代数形式要算 r·cosθ 和 r·sinθ，这两个值必须精确。
 * 表里只放 16 个角（0 到 11π/6，步长 π/6），就是教材特殊角全集。
 *
 * 为什么不复用 sememe_calc 里的 sin/cos：那个文件 import 了 exact_value，
 *   exact_value 又 import 了 complex —— 从这里反向 import 会成环。
 *   16 项的表重写一遍比拆依赖便宜。
 */
const ONE_R = () => R([{ coef: 1, k: 1 }]);
const NEG_ONE_R = () => R([{ coef: -1, k: 1 }]);
const HALF_R = () => rDiv(ONE_R(), R([{ coef: 2, k: 1 }]));
const S2_R = () => rDiv(R([{ coef: 1, k: 2 }]), R([{ coef: 2, k: 1 }]));   // √2/2
const S3_R = () => rDiv(R([{ coef: 1, k: 3 }]), R([{ coef: 2, k: 1 }]));   // √3/2

/* ── 这张表必须惰性构造，不能写成模块顶层的常量 ──
 *
 * 踩过的坑：第一版写成 `const TRIG_TABLE = [...]`，import 直接崩：
 *   ReferenceError: Cannot access 'commonP' before initialization
 *
 * 根因是一条循环依赖链：
 *   complex.js → school_trig.js → sememe_calc.js → exact_value.js → complex.js
 * （school_trig 要 calcLaw，exact_value 要 cReal/cMul 那批）
 *
 * ESM 遇到环会给正在加载的模块一个「未完成」的引用。complex.js 被 exact_value
 *   拉起来的时候，school_trig 才执行到一半 —— 顶层那些 const（commonP 在 402 行）
 *   还没初始化。此时 complex.js 的顶层代码一调 rDiv，rDiv 里一读 commonP 就 TDZ。
 *
 * 以前没炸是因为 complex.js 顶层从来没有立即求值的代码。加这张表就炸了。
 * 所以规矩是：complex.js 顶层不许有求值，要算的东西全放到函数里，第一次用时才算。
 * 这张表就是按这个规矩写的 —— 表是惰性建的，只建一次。 */
let TRIG_TABLE = null;

/** [π 的倍数, cos, sin] —— 倍数用 [分子, 分母] 写，方便和 piFrac 对上。 */
function trigTable() {
  if (TRIG_TABLE) return TRIG_TABLE;
  TRIG_TABLE = [
    [[0, 1], ONE_R(), ZERO()],
    [[1, 6], S3_R(), HALF_R()],
    [[1, 4], S2_R(), S2_R()],
    [[1, 3], HALF_R(), S3_R()],
    [[1, 2], ZERO(), ONE_R()],
    [[2, 3], rNeg(HALF_R()), S3_R()],
    [[3, 4], rNeg(S2_R()), S2_R()],
    [[5, 6], rNeg(S3_R()), HALF_R()],
    [[1, 1], NEG_ONE_R(), ZERO()],
    [[7, 6], rNeg(S3_R()), rNeg(HALF_R())],
    [[5, 4], rNeg(S2_R()), rNeg(S2_R())],
    [[4, 3], rNeg(HALF_R()), rNeg(S3_R())],
    [[3, 2], ZERO(), NEG_ONE_R()],
    [[5, 3], HALF_R(), rNeg(S3_R())],
    [[7, 4], S2_R(), rNeg(S2_R())],
    [[11, 6], S3_R(), rNeg(HALF_R())],
  ];
  return TRIG_TABLE;
}

/** 从一个根式对象里读出「π 的几倍」。读不出来返回 null。
 *  θ 必须是 π 的整数或分数倍，即 terms 只有一项且 p = 1。 */
function piMultiple(t) {
  if (!t || !Array.isArray(t.terms)) return null;
  /* 0 要单独认：rDiv 会把零项合并掉，0·π 算完是个空 terms 的对象，
   *   按下面的结构检查会判成「不是 π 的倍数」。但 0 就是 0·π，
   *   cos 0 = 1、sin 0 = 0 都是精确值，不能漏。 */
  if (Math.abs(rToNum(t)) < 1e-12) return 0;
  if (t.terms.length !== 1) return null;
  const term = t.terms[0];
  if (term.k !== 1 || (term.p || 0) !== 1) return null;
  return term.coef / t.den;
}

/** θ 是特殊角时返回 { cos, sin }，否则 null。 */
function trigValue(theta) {
  const mult = piMultiple(theta);
  if (mult === null) return null;
  for (const [[num, den], cos, sin] of trigTable()) {
    if (Math.abs(mult - num / den) < 1e-9) return { cos, sin };
  }
  return null;
}

/** 复数的三角形式 r(cosθ+isinθ)。算不出来返回 null。
 *
 *  返回三样：r（模）、arg（辐角主值）、str（印成卷面写法）。
 *  印法跟教材一致：√2(cos π/4 + i sin π/4) —— 这里写成
 *  sqrt(2)(cos(pi/4)+isin(pi/4))，和 rStr 同一套串。 */
export function cTrigForm(z) {
  const r = cAbs(z);
  const arg = cArg(z);
  if (!r || !arg) return null;
  const a = rStr(arg);
  /* 模是 1 时不印系数：教材写 cos θ + i sin θ，不写 1(cos θ + i sin θ)。 */
  const head = Math.abs(rToNum(r) - 1) < 1e-12 ? "" : rStr(r);
  return { r, arg, str: `${head}(cos(${a})+isin(${a}))` };
}

/** 三角形式 → 代数形式：r(cosθ+isinθ) = r·cosθ + i·r·sinθ。
 *
 *  θ 不是特殊角时返回 null —— 那时候 cos θ 本身就没有精确形式，
 *  该保留成 cos(θ) 的惰性节点，由上层处理。 */
export function cFromTrig(r, theta) {
  const tv = trigValue(theta);
  if (!tv) return null;
  return C(rMul(r, tv.cos), rMul(r, tv.sin));
}

/** 复数乘方的三角表示（棣莫弗定理）：
 *    (r(cosθ+isinθ))^n = r^n (cos nθ + i sin nθ)
 *
 *  ── 为什么内部还是循环乘，不真按 r^n、nθ 算 ──
 *  两种算法结果必然相同（这就是棣莫弗定理的内容）。选循环乘是因为：
 *    ① 不用先算辐角 —— 非特殊角也能算，(1+2i)^3 直接出，不用过 atan
 *    ② 每一步都能就地判域，不会因为中间量掉出根式域而整条算废
 *  教材里这条法则的价值是「一步出、看得出几何意义」，不是「换一种算法」。
 *  真要讲几何意义，那是复平面上的旋转加伸缩，属于讲法不属于算法。 */
export function cPowTrig(z, n) {
  /* 指数从义原层过来时是 R（比如 n(2) 这种根式对象），从代码里直接调时是数字。
   *   两种都收 —— 不统一成一种是因为义原层的参数全是 R，改那边要动 bind 逻辑。 */
  const k = typeof n === "number" ? n : rToNum(n);
  if (!Number.isInteger(k)) return null;
  let out = cReal(ONE_R());
  for (let i = 0; i < Math.abs(k); i++) out = cMul(out, z);
  if (k >= 0) return out;
  return cDiv(cReal(ONE_R()), out);
}

/* ══════════ 二次方程的复根 ══════════
 *
 * 这条接的是「报疑」之后的那一步。
 *
 * 原来判别式 Δ < 0 时，求根公式算到 sqrt(−44) 就抛错，报「实数范围内没有实值」。
 *   那句话本身没错，但它只说了「算不出来」，没说「答案是什么」——
 *   而答案是有的：一对共轭复根。
 *
 * 主人 11-25 点过：「负底数开方，平方等于负数那不是虚数吗」。
 *   这一节就是把那句话落到可执行的层面。
 *
 * 输出形状：{ kind, roots }。kind 分三种，调用方按 kind 决定怎么说：
 *   'two-real'  两个不同实根
 *   'double'    一个重根
 *   'complex'   一对共轭复根 —— 复根成对出现，不是巧合，是实系数方程的必然
 */

/** 解 ax²+bx+c=0。a ≠ 0。
 *  全部走精确域：x = (−b ± √Δ)/(2a)，Δ 用 rSub/rMul 算，根用 sqrtOfR 开。 */
export function solveQuadratic(a, b, c) {
  const A = a, B = b, Cc = c;
  if (Math.abs(rToNum(A)) < 1e-12) {
    throw new Error('二次项系数 a 不能是 0 —— 那不是二次方程，是一次的');
  }
  const delta = rSub(rMul(B, B), rMul(rMul(rReal(4), A), Cc));
  const dv = rToNum(delta);
  const twoA = rMul(rReal(2), A);
  const negB = rNeg(B);

  if (Math.abs(dv) < 1e-12) {
    const x = rDiv(negB, twoA);
    if (!x) throw new Error('重根算不出来（根式域不闭合）');
    return { kind: 'double', delta, roots: [cReal(x)] };
  }

  if (dv > 0) {
    const s = sqrtOfR(delta);
    if (!s) throw new Error(`判别式 Δ = ${rStr(delta)} 开不出根式 —— 根在实数域里，但表示不成根式`);
    const x1 = rDiv(rAdd(negB, s), twoA);
    const x2 = rDiv(rSub(negB, s), twoA);
    if (!x1 || !x2) throw new Error('判别式为正但根式域不闭合（除不尽）');
    return { kind: 'two-real', delta, roots: [cReal(x1), cReal(x2)] };
  }

  // Δ < 0：√Δ = i·√|Δ|。实部 −b/(2a) 共用，虚部 ±√|Δ|/(2a)。
  const s = sqrtOfR(rNeg(delta));
  if (!s) throw new Error(`判别式 Δ = ${rStr(delta)} 的绝对值开不出根式 —— 复根也写不成根式形式`);
  const re = rDiv(negB, twoA);
  const im = rDiv(s, twoA);
  if (!re || !im) throw new Error('判别式为负但根式域不闭合（除不尽）');
  return { kind: 'complex', delta, roots: [C(re, im), C(re, rNeg(im))] };
}

/* ══════════ n 次单位根 ══════════
 *
 * x^n = 1 的全部根。几何上是复平面单位圆的 n 等分点：
 *   第 k 个根是 cos(2kπ/n) + i sin(2kπ/n)，k = 0, 1, …, n−1。
 *   第一个根永远是 1，其余关于实轴对称（因为 1 是实数，剩下的复根必成共轭对）。
 *
 * ── 为什么这个必须做 ──
 * 主人 11-25 点过：「多解是常态，少写还得扣分」。
 *   这句话把判据说清了。原来我写的是「卷面上会不会要一个复数答案」——
 *   这个说法把复数当成稀罕东西了，实际高中数学的默认要求是「解要写全」：
 *   题目没限定实数域，x³ = 1 的根就不止 1，还有 ω = −1/2+√3/2 i 和 ω² = −1/2−√3/2 i。
 *   只写 1 就是漏解，扣分。
 *
 *   所以判据改成：**题目没限定实数域时，解必须写全到复数域。**
 *   复数不是「顺便支持一下」，是标准答案的一部分。
 *
 * ── 写不成根式就抛错，不给半套 ──
 * n = 5、7、9、11 这类，根落在 72°、360/7° 这种角上，cos 没有初等根式表示。
 *   这时候整组报错，让上层知道「这组解写不成根式形式」。
 *
 *   为什么是抛错不是 return null —— 主人 11-25 定的：
 *     「没出问题就不要写限制呀这和没限制有区别吗？奥卡姆剃刀如无必要勿增实体」
 *   return null 是静默失败：上层拿到 null 不知道怎么处理，可能就当没事过去了，
 *     看起来像「没有单位根」，实际是「有，但写不出」。那是骗人。
 *     抛错才是报疑（R-C28：报疑 > 否决 > 判错）。
 *
 *   只给 1、剩下几个说算不出 —— 比不给更糟：看起来给全了，其实是残缺的。
 */
export function cRootsOfUnity(n) {
  /* 次数从义原层过来时是 R（n(3) 这种根式对象），从代码里直接调时是数字。
   *   跟 cPowTrig 同一个处理 —— 不统一成一种是因为义原层的参数全是 R。 */
  const deg = typeof n === "number" ? n : rToNum(n);
  if (!Number.isInteger(deg) || deg < 1) {
    throw new Error(`n 次单位根要求 n 是正整数，给的是 ${deg}`);
  }
  const out = [];
  for (let k = 0; k < deg; k++) {
    const tv = trigValue(piFrac(2 * k, deg));
    /* 缺一项就整组不给。部分结果比没有结果更危险 —— 它看起来是完整的。 */
    if (!tv) throw new Error(`x^${deg} = 1 的第 ${k + 1} 个根落在 ${360 * k / deg}°，cos 没有初等根式表示 —— 这组解写不成根式形式`);
    out.push(C(tv.cos, tv.sin));
  }
  return out;
}

/** 整数包成根式对象，省得每处写 R([{coef:n,k:1}])。 */
function rReal(n) {
  return R([{ coef: n, k: 1 }]);
}
