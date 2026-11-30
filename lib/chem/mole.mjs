/* 物质的量 —— 人教版化学必修1 第二章 第三节
 *
 *   课本给的是**五条换算关系**，全部围绕同一个中枢量 n：
 *
 *     n = N / N_A        （粒子数 → 物质的量）        第 3890-3893 行
 *     n = m / M          （质量   → 物质的量）        第 4034-4037 行
 *     V_m = V / n        （气体体积 ↔ 物质的量）      第 4137-4140 行
 *     c_B = n_B / V      （溶液浓度 ↔ 物质的量）      第 4176-4177 行
 *     c(浓)·V(浓) = c(稀)·V(稀)  （稀释前后溶质物质的量不变）  第 4328 行
 *
 *   为什么这五条能合成一个模块：它们**不是五条独立知识**，
 *   是同一个东西「n 是宏观与微观的桥」的五个出入口。
 *   写成五个独立函数、每个都带一句「记住这个公式」，
 *   跟写「O2 是氧化剂」一样，换一道题就得重新背。
 *   这里只做一件事：**给任意一个入口的量，算出 n，再给任意一个出口，算出那个量**。
 *
 *   三条硬约束（都是课本自己强调的，不是我们加的）：
 *
 *   ① 摩尔质量的数值 = 相对分子质量（第 3998-4005 行）：
 *      「1 mol 任何粒子或物质的质量以克为单位时，
 *        其数值都与该粒子的相对原子质量或相对分子质量相等。」
 *      → 所以 M 不查表，由相对原子质量**算**出来（molarMass 已有）。
 *
 *   ② 气体摩尔体积**只对气体成立**，而且**随温压变**（第 4155 行）：
 *      「气体摩尔体积的数值不是固定不变的，它取决于气体所处的温度和压强。」
 *      标准状况（0 ℃、101 kPa）22.4 L/mol；25 ℃、101 kPa 是 24.5 L/mol。
 *      → 所以这个函数**必须显式指定状态**，且拒绝非气体。
 *
 *   ③ 物质的量浓度的 V 是**溶液体积**，不是溶剂体积（第 4174 行）：
 *      「物质的量浓度表示单位体积的**溶液**里所含溶质 B 的物质的量」
 *      课本练习第 3 题 B 项就是拿这个设坑：
 *      「80 g NaOH 溶解在 1 L 水中，所得溶液中溶质的物质的量浓度为 2 mol/L」——错。
 *      → 参数名一律叫 V_solution，注释里写死。
 */

import { parseFormula, molarMass } from './equation.mjs';
import { chemCtx } from './registry.mjs';

/* ══════════════════════════════════════════════════════════
 * 常数
 * ══════════════════════════════════════════════════════════ */

/** 阿伏加德罗常数。课本第 3886 行：「约为 6.02×10²³」。 */
export const NA = 6.02e23;

/** 标准状况（0 ℃、101 kPa）气体摩尔体积，L/mol。课本第 4143 行。 */
export const VM_STP = 22.4;

/** 25 ℃、101 kPa 气体摩尔体积，L/mol。课本第 4144 行。 */
export const VM_25C = 24.5;

/* 气体清单：用来守「气体摩尔体积只对气体成立」这条。
 *   不追求全集 —— 判不出的（比如新物质）报缺，不默认当气体。
 *   宁可报缺也不猜：把固体体积当气体体积算，结果会差三个数量级。 */
const GAS_SET = new Set([
  'H2', 'O2', 'N2', 'Cl2', 'F2', 'CO2', 'SO2', 'SO3', 'NH3',
  'NO', 'NO2', 'N2O', 'H2S', 'HCl', 'HF', 'CH4', 'C2H4', 'C2H2', 'C3H8', 'CO',
]);

/* ══════════════════════════════════════════════════════════
 * 摩尔质量
 * ══════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════
 * 两套相对原子质量 —— 课本自己给了两种
 * ══════════════════════════════════════════════════════════
 *
 *   **附录Ⅵ**（第 11029 行起）给的是 IUPAC 2009 标准值：
 *     Na  22.989 769 28(2)
 *     Cl  [35.446; 35.457]
 *     C   [12.009 6; 12.011 6]
 *     O   [15.999 03; 15.999 77]
 *     Cu  63.546(3)      Zn 65.38(2)      Fe 55.845(2)
 *
 *   **正文**（第 4008-4011 行 + 图 2-21）用的却是整数：
 *     「Na 的摩尔质量是 23 g/mol；KCl 是 74.5 g/mol；
 *       Cl₂ 是 71 g/mol；Na₂CO₃ 是 106 g/mol」
 *     图 2-21「物质的量为 1 mol 的几种物质」：18 g H₂O、32 g S、
 *     63.5 g Cu、27 g Al、65 g Zn、58.5 g NaCl、56 g Fe、342 g 蔗糖。
 *
 *   同一本课本两种写法，不是矛盾 —— 附录是**参考数据**，
 *   正文是**算题用的**。例题 1「26.5 g Na₂CO₃ → 0.25 mol」用的就是 106，
 *   换成附录值 105.986 会得 0.25003，虽然四舍五入还是 0.25，
 *   但学生按课本抄的 106 对不上「我算出来的 M」时会以为自己做错了。
 *
 *   所以这里**两套都留着，默认用正文那套**：
 *     precision: 'textbook'（默认）→ 课本正文的整数近似
 *     precision: 'appendix'        → 附录Ⅵ 的 IUPAC 标准值
 *
 *   'textbook' 表里哪些是**课本正文直接给的**、哪些是**从附录四舍五入推的**，
 *   逐条标出来了 —— 不混着说。这是 R-C30 的要求：
 *   照课本抽的就说是抽的，推的就说是推的，不能糊成一片。
 */
/* ── 这张表跟事实层的关系 ──
 *
 *   事实层（ingest/facts/chem/atomic_mass.json）存的是 IUPAC 精确值。
 *   这张表存的是**课本正文的整数近似** —— 它不是「另一批数据」，
 *   是同一批数据的取整。verify.mjs 的 verifyAtomicMass 会逐个验：
 *   每个元素的 |精确值 − 课本整数| 必须 ≤ 0.5，超出就是两批数据打架。
 *
 *   所以这张表留在义原层是对的：它记的不是「世界是什么样」，
 *   是「课本怎么教的」。前者进事实层，后者是判断。 */
const TEXTBOOK_AR = {
  /* ── 课本正文直接给出的（第 4008-4011 行 + 图 2-21，11 个）──
   *   H=1 由 H₂O=18 反推；O=16 由 H₂O=18 反推；C=12 由 Na₂CO₃=106 反推；
   *   Cl=35.5 由 KCl=74.5 反推；其余图 2-21 直接写。
   *   全 11 个互相自洽，没有一条需要外部数据。 */
  H: 1, C: 12, O: 16,
  Na: 23, S: 32, Cl: 35.5, Cu: 63.5, Al: 27, Zn: 65, Fe: 56,
  /* 图 2-21 里 342 g 蔗糖 C₁₂H₂₂O₁₁ 只用到 H/C/O，不引入新元素 */

  /* ── 由附录Ⅵ 四舍五入推的（11 个）──
   *   判据：跟上面那批的**精度习惯**一致 —— 一般取整，
   *   只有课本明文用 .5 的（Cl、Cu）保留一位小数。
   *   N 14.0067→14、F 18.9984→19、Mg 24.305→24、Si 28.085→28、
   *   P 30.9738→31、K 39.0983→39、Ca 40.078→40、Mn 54.938→55、
   *   Br 79.904→80、Ag 107.868→108、I 126.904→127、Ba 137.327→137 */
  N: 14, F: 19, Mg: 24, Si: 28, P: 31, K: 39, Ca: 40,
  Mn: 55, Br: 80, Ag: 108, I: 127, Ba: 137,
};

/** 取原子量表。 */
function _table(opts) {
  if (opts && opts.atomTable) return opts.atomTable;
  if (opts && opts.precision === 'appendix') {
    try { return chemCtx().masses || {}; } catch { return {}; }
  }
  return TEXTBOOK_AR;
}

/**
 * 摩尔质量（g/mol）。
 *
 *   不是查表 —— 课本第 3998-4005 行说它的**数值等于相对分子质量**，
 *   所以由相对原子质量算出来。这样 Cl 是 35.5 还是 35.45 取决于附录Ⅱ，
 *   换一版教材跟着变，不会出现「代码里写死 35.5」这种对不上的情况。
 */
export function molarMassOf(formula, opts) {
  const table = _table(opts);
  const r = molarMass(formula, table);
  if (!r.ok) return r;
  const precision = opts?.precision === 'appendix' ? 'appendix' : 'textbook';
  return {
    ok: true, value: r.value, unit: 'g/mol', parts: r.parts,
    formula: typeof formula === 'string' ? formula : null,
    precision,
    reason: `${formula} 的摩尔质量 = ${r.value} g/mol（${precision === 'appendix' ? '附录Ⅵ IUPAC 标准值' : '课本正文整数近似'}）`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 五个出入口 —— 全部围绕 n
 * ══════════════════════════════════════════════════════════ */

/**
 * 质量 → 物质的量：n = m / M。
 *   mass 单位 g。
 *   课本例题 1：26.5 g Na₂CO₃ → 0.25 mol（M = 106）
 */
export function molesFromMass(mass, formula, opts) {
  const M = molarMassOf(formula, opts);
  if (!M.ok) return M;
  if (!(mass > 0)) return { ok: false, reason: `质量必须是正数，收到 ${mass}` };
  return {
    ok: true, n: mass / M.value, unit: 'mol',
    M: M.value, mass,
    reason: `n = m/M = ${mass} g ÷ ${M.value} g/mol = ${mass / M.value} mol`,
  };
}

/**
 * 粒子数 → 物质的量：n = N / N_A。
 */
export function molesFromParticles(N) {
  if (!(N >= 0)) return { ok: false, reason: `粒子数必须非负，收到 ${N}` };
  return {
    ok: true, n: N / NA, unit: 'mol',
    reason: `n = N/N_A = ${N} ÷ ${NA} = ${N / NA} mol`,
  };
}

/**
 * 气体体积 → 物质的量：n = V / V_m。
 *
 *   V 单位 L。**只对气体成立**，而且 V_m 随温压变：
 *     opts.state = 'stp'    → 0 ℃、101 kPa，22.4 L/mol（默认）
 *     opts.state = '25C'    → 25 ℃、101 kPa，24.5 L/mol
 *     opts.Vm = 具体数值     → 自己给
 *
 *   传了 opts.formula 就检查是不是气体；不是就报缺 ——
 *   把固体体积套气体摩尔体积会差三个数量级，这种错必须挡住。
 */
export function molesFromGasVolume(V, opts = {}) {
  if (!(V >= 0)) return { ok: false, reason: `体积必须非负，收到 ${V}` };

  if (opts.formula) {
    const f = String(opts.formula).trim().replace(/\s/g, '');
    if (!GAS_SET.has(f)) {
      return {
        ok: false,
        reason: `「${f}」不在气体清单里 —— 气体摩尔体积只对气体成立，不能套在固体/液体上`,
      };
    }
  }

  let Vm = opts.Vm;
  let stateName = '自定义';
  if (Vm == null) {
    if (opts.state === '25C') { Vm = VM_25C; stateName = '25 ℃、101 kPa'; }
    else { Vm = VM_STP; stateName = '标准状况（0 ℃、101 kPa）'; }
  }
  if (!(Vm > 0)) return { ok: false, reason: `气体摩尔体积必须为正，收到 ${Vm}` };

  return {
    ok: true, n: V / Vm, unit: 'mol', Vm, state: stateName,
    reason: `n = V/V_m = ${V} L ÷ ${Vm} L/mol = ${V / Vm} mol（${stateName}）`,
  };
}

/**
 * 浓度 → 物质的量：n = c · V。
 *
 *   **V_solution 是溶液体积，不是溶剂体积**（课本第 4174 行）。
 *   参数名就叫 V_solution，防止调用方顺手把「加了 1 L 水」传进来。
 *   V 单位 L；如果手里是 mL，先除 1000。
 */
export function molesFromConcentration(c, V_solution) {
  if (!(c >= 0)) return { ok: false, reason: `浓度必须非负，收到 ${c}` };
  if (!(V_solution >= 0)) return { ok: false, reason: `溶液体积必须非负，收到 ${V_solution}` };
  return {
    ok: true, n: c * V_solution, unit: 'mol',
    reason: `n = c·V(溶液) = ${c} mol/L × ${V_solution} L = ${c * V_solution} mol`,
  };
}

/* ── 反向出口 ── */

/** 物质的量 → 质量：m = n · M。 */
export function massFromMoles(n, formula, opts) {
  const M = molarMassOf(formula, opts);
  if (!M.ok) return M;
  if (!(n >= 0)) return { ok: false, reason: `物质的量必须非负，收到 ${n}` };
  return {
    ok: true, mass: n * M.value, unit: 'g', M: M.value,
    reason: `m = n·M = ${n} mol × ${M.value} g/mol = ${n * M.value} g`,
  };
}

/** 物质的量 → 粒子数：N = n · N_A。 */
export function particlesFromMoles(n) {
  if (!(n >= 0)) return { ok: false, reason: `物质的量必须非负，收到 ${n}` };
  return {
    ok: true, N: n * NA, unit: '个',
    reason: `N = n·N_A = ${n} mol × ${NA} = ${n * NA}`,
  };
}

/** 物质的量 → 气体体积：V = n · V_m。 */
export function gasVolumeFromMoles(n, opts = {}) {
  if (!(n >= 0)) return { ok: false, reason: `物质的量必须非负，收到 ${n}` };
  if (opts.formula) {
    const f = String(opts.formula).trim().replace(/\s/g, '');
    if (!GAS_SET.has(f)) return { ok: false, reason: `「${f}」不是气体，不能用气体摩尔体积` };
  }
  let Vm = opts.Vm;
  let stateName = '自定义';
  if (Vm == null) {
    if (opts.state === '25C') { Vm = VM_25C; stateName = '25 ℃、101 kPa'; }
    else { Vm = VM_STP; stateName = '标准状况（0 ℃、101 kPa）'; }
  }
  return {
    ok: true, V: n * Vm, unit: 'L', Vm, state: stateName,
    reason: `V = n·V_m = ${n} mol × ${Vm} L/mol = ${n * Vm} L（${stateName}）`,
  };
}

/** 物质的量 → 浓度：c = n / V(溶液)。 */
export function concentrationFromMoles(n, V_solution) {
  if (!(n >= 0)) return { ok: false, reason: `物质的量必须非负，收到 ${n}` };
  if (!(V_solution > 0)) return { ok: false, reason: `溶液体积必须为正，收到 ${V_solution}` };
  return {
    ok: true, c: n / V_solution, unit: 'mol/L',
    reason: `c = n/V(溶液) = ${n} mol ÷ ${V_solution} L = ${n / V_solution} mol/L`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 稀释定律
 * ══════════════════════════════════════════════════════════ */

/**
 * 稀释：c(浓)·V(浓) = c(稀)·V(稀)。课本第 4328 行。
 *
 *   依据是第 4330-4331 行：「在稀释浓溶液时，溶液的体积虽然发生了变化，
 *   但溶液中溶质的物质的量不变。即在溶液稀释前后，溶液中溶质的物质的量相等。」
 *   → 所以这不是一条新公式，是「n 守恒」的直接推论。
 *
 *   给三求一，四个字段填三个。
 */
export function dilute({ c1, V1, c2, V2 } = {}) {
  const given = [c1, V1, c2, V2].filter(x => x != null).length;
  if (given !== 3) {
    return { ok: false, reason: `稀释定律要四个量里给三个，现在给了 ${given} 个` };
  }
  const n1 = c1 != null && V1 != null ? c1 * V1 : null;
  const n2 = c2 != null && V2 != null ? c2 * V2 : null;
  const k = n1 != null ? n1 : n2;

  if (c1 == null) {
    if (!(V1 > 0)) return { ok: false, reason: 'V1 必须为正' };
    return { ok: true, c1: k / V1, unit: 'mol/L', n: k, reason: `c(浓) = n/V1 = ${k} ÷ ${V1} = ${k / V1} mol/L` };
  }
  if (V1 == null) {
    if (!(c1 > 0)) return { ok: false, reason: 'c1 必须为正' };
    return { ok: true, V1: k / c1, unit: 'L', n: k, reason: `V(浓) = n/c1 = ${k} ÷ ${c1} = ${k / c1} L` };
  }
  if (c2 == null) {
    if (!(V2 > 0)) return { ok: false, reason: 'V2 必须为正' };
    return { ok: true, c2: k / V2, unit: 'mol/L', n: k, reason: `c(稀) = n/V2 = ${k} ÷ ${V2} = ${k / V2} mol/L` };
  }
  if (!(c2 > 0)) return { ok: false, reason: 'c2 必须为正' };
  return { ok: true, V2: k / c2, unit: 'L', n: k, reason: `V(稀) = n/c2 = ${k} ÷ ${c2} = ${k / c2} L` };
}

/* ══════════════════════════════════════════════════════════
 * 离子计数
 * ══════════════════════════════════════════════════════════ */

/**
 * 一个化学式里有几个某元素/离子。
 *   课本练习第 1 题：「0.5 mol Na₂SO₄ 中含有 Na⁺ 的数目约为多少」
 *   → 0.5 × 2 × 6.02×10²³ = 6.02×10²³
 *
 *   不查表 —— 数就写在化学式里（Na2SO4 的 2 就是 2 个 Na）。
 */
export function ionCount(formula, elem) {
  const p = parseFormula(String(formula));
  if (!p.ok) return { ok: false, reason: p.reason };
  const n = p.counts[elem];
  if (n == null) return { ok: false, reason: `「${formula}」里没有 ${elem}` };
  return { ok: true, count: n, reason: `「${formula}」里 ${elem} 有 ${n} 个` };
}

/** 由化合物的物质的量算某离子的物质的量：n(离子) = n(化合物) × 个数。 */
export function molesOfIon(n_compound, formula, elem) {
  const c = ionCount(formula, elem);
  if (!c.ok) return c;
  return {
    ok: true, n: n_compound * c.count, unit: 'mol',
    reason: `n(${elem}) = ${n_compound} mol × ${c.count} = ${n_compound * c.count} mol`,
  };
}

/** 由化合物的物质的量算某离子的粒子数。 */
export function particlesOfIon(n_compound, formula, elem) {
  const m = molesOfIon(n_compound, formula, elem);
  if (!m.ok) return m;
  return {
    ok: true, N: m.n * NA, unit: '个',
    reason: `N = ${m.n} mol × ${NA} = ${m.n * NA}`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 化学方程式中的计量
 * ══════════════════════════════════════════════════════════ */

/**
 * 方程式中各物质的物质的量之比 = 系数比。
 *
 *   课本第 5743-5744 行：「比等于各物质的物质的量之比。
 *   因此，物质的量（n）、摩尔质量（M）、物质的量浓度（c）
 *   和气体摩尔体积（V_m）」串起来了。
 *
 *   给已知物质的 n，按系数比求其他物质的 n。
 */
export function stoich(eq, from, to, n_from) {
  if (!eq || !eq.ok) return { ok: false, reason: '需要 parseEquation 成功的结果' };
  const find = (side, formula) => {
    const hit = side.find(x => x.formula === formula);
    return hit ? hit.coef : null;
  };
  const a = find(eq.left, from) ?? find(eq.right, from);
  const b = find(eq.left, to) ?? find(eq.right, to);
  if (a == null) return { ok: false, reason: `方程式里没有「${from}」` };
  if (b == null) return { ok: false, reason: `方程式里没有「${to}」` };
  return {
    ok: true, n: n_from * b / a, unit: 'mol',
    ratio: `${from}:${to} = ${a}:${b}`,
    reason: `n(${to}) = n(${from}) × ${b}/${a} = ${n_from} × ${b}/${a} = ${n_from * b / a} mol`,
  };
}
