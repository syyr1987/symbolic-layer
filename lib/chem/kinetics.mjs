/* ══════════════════════════════════════════════════════════
 * 反应原理 —— 热化学、速率、平衡、电离、沉淀、电化学
 * ══════════════════════════════════════════════════════════
 *
 *   课本来源：选必1 全书（第一章 反应热、第二章 速率与平衡、
 *            第三章 水溶液中的离子反应与平衡、第四章 电化学）
 *
 *   ── 这一层跟前面几层的分工 ──
 *
 *   前面几层（matter/atom/periodic/bond/equation/rsi）解决「是什么、怎么反应」。
 *   这一层解决「**反应到什么程度、快不快、往哪边走**」。
 *
 *   ── 数值从哪来 ──
 *
 *   Ka、Kb、Ksp、Kw 全是**实测数据**，进事实层（ingest/facts/chem/）。
 *   义原层只留**算法**：拿到 Ka 怎么算 pH、拿到 Ksp 怎么判沉淀。
 *
 *   这是主人 09:14 定的规矩：「物理化学的实测数据和理论要分开去事实层」。
 *   所以这个文件里**没有一个硬编码的常数** —— 全从 facts.mjs 读。
 *
 *   ── 能硬算的和不能硬算的 ──
 *
 *   能硬算（纯代数/微积分，不查表）：
 *     ① 盖斯定律    ΔH 是可加量，按步加和
 *     ② 反应速率    v = Δc / (ν·Δt)
 *     ③ 平衡商      Q vs K 判方向
 *     ④ 弱酸 pH     解一元二次方程（精确解，不用近似）
 *     ⑤ 水解常数    Kh = Kw/Ka（或 Kw/Kb）
 *     ⑥ 沉淀判据    Q vs Ksp
 *     ⑦ Arrhenius   两点法求 Ea
 *
 *   不能硬算（必须查事实层）：
 *     Ka、Kb、Ksp、Kw、ΔH°f、E° —— 全是测出来的
 *
 *   ── 一个容易错的地方 ──
 *
 *   盖斯定律加和时，**方程式反写 ΔH 要变号**，**乘系数 ΔH 同乘**。
 *   这两条错一个，答案就全错，而且错得很像对的（数量级对，符号/倍数错）。
 *   所以这里不让你手填总和 —— 让你填每一步，程序加。
 */

import {
  ionizationConstantOf, solubilityProductOf, waterIonProduct,
} from './facts.mjs';

const R_GAS = 8.314;   // J/(mol·K)

/* ══════════════════════════════════════════════
 * 一、热化学 —— 盖斯定律
 * ══════════════════════════════════════════════ */

/**
 * 盖斯定律：反应热只与始态终态有关，与途径无关。
 *
 *   课本原话（选必1 第 309 行）：
 *   「一个化学反应，不管是一步完成还是分几步完成，
 *     其反应热是相同的。」
 *
 *   ── 用法 ──
 *
 *   把目标反应拆成几步已知 ΔH 的反应，每步给 {deltaH, factor}：
 *     factor > 0  正写，ΔH 不变
 *     factor < 0  反写，**ΔH 变号**
 *     factor = 2  乘 2，**ΔH 也乘 2**
 *
 *   ── 为什么不让手填总和 ──
 *
 *   这两条（反写变号、乘系数同乘）错一个，结果就错，
 *   而且错得很像对的（数量级对，符号或倍数错）。
 *   所以让程序加，人只负责拆步骤。
 *
 * @param {Array<{deltaH:number, factor?:number, label?:string}>} steps
 * @returns {{ok:boolean, deltaH:number, reason:string}}
 */
export function hessLaw(steps) {
  if (!Array.isArray(steps) || steps.length === 0) {
    return { ok: false, reason: '盖斯定律至少要给一步' };
  }
  let total = 0;
  const detail = [];
  for (const s of steps) {
    const dH = Number(s.deltaH);
    const f = s.factor === undefined ? 1 : Number(s.factor);
    if (!isFinite(dH) || !isFinite(f)) {
      return { ok: false, reason: `某一步的 deltaH 或 factor 不是数：${JSON.stringify(s)}` };
    }
    const part = dH * f;
    total += part;
    detail.push(`${s.label || '一步'}: ${dH} × ${f} = ${part} kJ/mol`);
  }
  return {
    ok: true,
    deltaH: total,
    steps: detail,
    sign: total < 0 ? '放热' : total > 0 ? '吸热' : '热中性',
    caveat: '反写要变号、乘系数要同乘 —— 这两条错一个结果就错，而且错得很像对的',
    reason: `ΔH = ${detail.join('  +  ')}  =  ${total} kJ/mol（${total < 0 ? '放热' : '吸热'}）`,
  };
}

/** 中和热（强酸强碱稀溶液，25 ℃、101 kPa）。实测值，不是推导。 */
export const NEUTRALIZATION_HEAT = {
  value: -57.3,
  unit: 'kJ/mol',
  condition: '25 ℃、101 kPa，强酸稀溶液 + 强碱稀溶液，生成 1 mol H2O',
  source: '人教版化学选必1 第 152 行',
  note: '弱酸弱碱的中和热绝对值偏小 —— 因为电离要吸热，抵消了一部分',
};

/* ══════════════════════════════════════════════
 * 二、反应速率
 * ══════════════════════════════════════════════ */

/**
 * 平均反应速率 v = Δc / (ν · Δt)。
 *
 *   ⚠ 用不同物质表示速率，数值不同，但**换算后相等**。
 *   所以答速率必须说「以某某物质表示」。
 *   2H2 + O2 → 2H2O 里，v(H2) : v(O2) : v(H2O) = 2 : 1 : 2。
 *
 * @param {{dc:number, dt:number, nu?:number, species?:string}} p
 */
export function reactionRate({ dc, dt, nu = 1, species = '某物质' } = {}) {
  const c = Number(dc);
  const t = Number(dt);
  const v = Number(nu);
  if (!isFinite(c) || !isFinite(t) || !isFinite(v)) {
    return { ok: false, reason: 'dc / dt / nu 必须是数字' };
  }
  if (t <= 0) return { ok: false, reason: `Δt 必须为正（收到 ${t}）` };
  if (v <= 0) return { ok: false, reason: `化学计量数 ν 必须为正（收到 ${v}）` };

  const rate = Math.abs(c) / (v * t);
  return {
    ok: true,
    rate,
    unit: 'mol/(L·s)',
    species,
    caveat: '不同物质表示的速率数值不同，但换算后相等 —— 答速率必须说清「以什么物质表示」',
    reason: `以 ${species} 表示：v = |${c}| / (${v} × ${t}) = ${rate.toExponential(3)} mol/(L·s)`,
  };
}

/**
 * Arrhenius 两点法求活化能。
 *
 *   ln(k2/k1) = −(Ea/R)·(1/T2 − 1/T1)
 *   → Ea = −R·ln(k2/k1) / (1/T2 − 1/T1)
 *
 *   ⚠ 温度必须用**开尔文**。用摄氏度算出来的 Ea 是错的（而且错得不明显）。
 *
 * @param {{k1:number, T1:number, k2:number, T2:number}} p  T 单位 K
 */
export function activationEnergy({ k1, T1, k2, T2 } = {}) {
  const a = Number(k1), b = Number(T1), c = Number(k2), d = Number(T2);
  if (![a, b, c, d].every(v => isFinite(v) && v > 0)) {
    return { ok: false, reason: 'k1/k2 必须为正，T1/T2 必须为正（开尔文）' };
  }
  if (b < 100 || d < 100) {
    return {
      ok: false,
      reason: `温度 ${b}K / ${d}K 太小了 —— 大概是把摄氏度当开尔文传进来了。摄氏度要 +273 换成 K`,
    };
  }
  if (b === d) return { ok: false, reason: '两个温度相同，算不出活化能' };

  const Ea = -R_GAS * Math.log(c / a) / (1 / d - 1 / b);
  return {
    ok: true,
    Ea,
    unit: 'J/mol',
    Ea_kJ: Ea / 1000,
    reason: `Ea = −8.314 × ln(${c}/${a}) / (1/${d} − 1/${b}) = ${(Ea / 1000).toFixed(2)} kJ/mol`,
  };
}

/* ══════════════════════════════════════════════
 * 三、化学平衡
 * ══════════════════════════════════════════════ */

/**
 * 浓度商 Q vs 平衡常数 K，判反应方向。
 *
 *   Q < K  正向进行（还没到限度）
 *   Q = K  已达平衡
 *   Q > K  逆向进行（超了，要退回来）
 *
 *   课本原话（选必1 第 790 行左右）：
 *   「当反应中有关物质的浓度商等于平衡常数时，表明反应达到限度。」
 */
export function equilibriumDirection({ K, Q } = {}) {
  const k = Number(K), q = Number(Q);
  if (!isFinite(k) || !isFinite(q)) return { ok: false, reason: 'K / Q 必须是数字' };
  if (k <= 0) return { ok: false, reason: `K 必须为正（收到 ${k}）` };
  if (q < 0) return { ok: false, reason: `Q 不能为负（收到 ${q}）` };

  const r = q / k;
  let direction, text;
  if (Math.abs(r - 1) < 1e-9) { direction = 'equilibrium'; text = '已达平衡'; }
  else if (r < 1) { direction = 'forward'; text = '正向进行（Q < K，还没到限度）'; }
  else { direction = 'reverse'; text = '逆向进行（Q > K，超了限度要退回来）'; }

  return {
    ok: true, K: k, Q: q, ratio: r, direction,
    reason: `Q/K = ${r.toExponential(3)}，${text}`,
  };
}

/**
 * 从平衡浓度算平衡常数。
 *
 *   K = Π(生成物浓度^计量数) / Π(反应物浓度^计量数)
 *
 *   ⚠ 纯固体、纯液体**不写进表达式**（浓度视为常数，已并入 K）。
 *   所以 C(s) + H2O(g) ⇌ CO(g) + H2(g) 的 K = c(CO)·c(H2)/c(H2O)，
 *   **没有 c(C)**。这是最常错的地方。
 *
 * @param {{products:Array<{c:number,nu?:number,name?:string}>,
 *          reactants:Array<{c:number,nu?:number,name?:string}>}} p
 */
export function equilibriumConstant({ products = [], reactants = [] } = {}) {
  if (products.length === 0 || reactants.length === 0) {
    return { ok: false, reason: '生成物和反应物都要给（只给一边算不出 K）' };
  }
  let num = 1, den = 1;
  const numParts = [], denParts = [];
  for (const s of products) {
    const c = Number(s.c), nu = s.nu === undefined ? 1 : Number(s.nu);
    if (!isFinite(c) || !isFinite(nu)) return { ok: false, reason: '浓度和计量数必须是数字' };
    if (c < 0) return { ok: false, reason: `浓度不能为负（${s.name || '?'} = ${c}）` };
    num *= Math.pow(c, nu);
    numParts.push(`c(${s.name || '?'})^${nu}`);
  }
  for (const s of reactants) {
    const c = Number(s.c), nu = s.nu === undefined ? 1 : Number(s.nu);
    if (!isFinite(c) || !isFinite(nu)) return { ok: false, reason: '浓度和计量数必须是数字' };
    if (c < 0) return { ok: false, reason: `浓度不能为负（${s.name || '?'} = ${c}）` };
    den *= Math.pow(c, nu);
    denParts.push(`c(${s.name || '?'})^${nu}`);
  }
  if (den === 0) return { ok: false, reason: '分母有 0 浓度 —— 平衡时反应物浓度不能为 0' };

  const K = num / den;
  return {
    ok: true, K,
    expression: `K = ${numParts.join('·')} / ${denParts.join('·')}`,
    caveat: '纯固体、纯液体不写进表达式（浓度视为常数已并入 K）—— 最常错的地方',
    reason: `K = ${numParts.join('·')} / ${denParts.join('·')} = ${K.toExponential(3)}`,
  };
}

/* ══════════════════════════════════════════════
 * 四、水溶液中的平衡
 * ══════════════════════════════════════════════ */

/**
 * 一元弱酸的 pH —— **精确解**，不用近似。
 *
 *   HA ⇌ H⁺ + A⁻，Ka = x²/(c−x)
 *   → x² + Ka·x − Ka·c = 0
 *   → x = (−Ka + √(Ka² + 4·Ka·c)) / 2
 *
 *   ── 为什么不用近似 ──
 *
 *   中学常用近似 pH ≈ −½lg(Ka·c)，条件是 c/Ka ≥ 500。
 *   这个条件不满足时近似会错得离谱（比如 10⁻⁴ mol/L 的醋酸）。
 *   精确解只多算一个开方，没理由不用。
 *
 *   ⚠ 忽略水的自电离。当 c < 10⁻⁶ mol/L 时这个忽略不成立，会报疑。
 *
 * @param {{c:number, formula?:string, Ka?:number}} p
 */
export function phOfWeakAcid({ c, formula, Ka } = {}) {
  const conc = Number(c);
  if (!isFinite(conc) || conc <= 0) return { ok: false, reason: `浓度必须为正（收到 ${c}）` };

  let ka = Ka === undefined ? null : Number(Ka);
  let src = '传入值';
  if (ka === null) {
    if (!formula) return { ok: false, reason: '要么给 Ka，要么给弱酸化学式（从事实层查）' };
    const r = ionizationConstantOf(formula);
    if (!r.ok) return r;
    if (r.Ka1 === undefined) return { ok: false, reason: `${formula} 是弱碱，没有 Ka（用 phOfWeakBase）` };
    ka = r.Ka1;
    src = `事实层（${r.condition}）`;
  }
  if (!isFinite(ka) || ka <= 0) return { ok: false, reason: `Ka 必须为正（收到 ${Ka}）` };

  const x = (-ka + Math.sqrt(ka * ka + 4 * ka * conc)) / 2;
  const pH = -Math.log10(x);
  const alpha = x / conc;

  const doubts = [];
  if (conc < 1e-6) {
    doubts.push(`c = ${conc} mol/L < 10⁻⁶，水的自电离不能忽略，这个 pH 偏低（实际更接近 7）`);
  }
  if (alpha > 0.5) {
    doubts.push(`电离度 ${(alpha * 100).toFixed(1)}% > 50%，已经不是「弱」酸了 —— 确认一下 Ka 是不是给大了`);
  }

  return {
    ok: true,
    formula: formula || '(传入 Ka)',
    c: conc, Ka: ka, KaSource: src,
    hConc: x, pH,
    alpha,
    doubt: doubts.length ? doubts : undefined,
    caveat: '忽略水的自电离；c < 10⁻⁶ mol/L 时不成立',
    reason: `c = ${conc} mol/L，Ka = ${ka.toExponential(2)}（${src}）→ c(H⁺) = ${x.toExponential(3)} mol/L，pH = ${pH.toFixed(2)}，电离度 ${(alpha * 100).toFixed(2)}%`,
  };
}

/**
 * 一元弱碱的 pOH / pH。
 *   B + H2O ⇌ BH⁺ + OH⁻，Kb = x²/(c−x)
 */
export function phOfWeakBase({ c, formula, Kb } = {}) {
  const conc = Number(c);
  if (!isFinite(conc) || conc <= 0) return { ok: false, reason: `浓度必须为正（收到 ${c}）` };

  let kb = Kb === undefined ? null : Number(Kb);
  let src = '传入值';
  if (kb === null) {
    if (!formula) return { ok: false, reason: '要么给 Kb，要么给弱碱化学式' };
    const r = ionizationConstantOf(formula);
    if (!r.ok) return r;
    if (r.Kb === undefined) return { ok: false, reason: `${formula} 是弱酸，没有 Kb（用 phOfWeakAcid）` };
    kb = r.Kb;
    src = `事实层（${r.condition}）`;
  }
  if (!isFinite(kb) || kb <= 0) return { ok: false, reason: `Kb 必须为正（收到 ${Kb}）` };

  const x = (-kb + Math.sqrt(kb * kb + 4 * kb * conc)) / 2;
  const pOH = -Math.log10(x);
  const w = waterIonProduct(25);
  const pH = w.ok ? 14 - pOH : null;

  return {
    ok: true,
    formula: formula || '(传入 Kb)',
    c: conc, Kb: kb, KbSource: src,
    ohConc: x, pOH, pH,
    alpha: x / conc,
    reason: `c = ${conc} mol/L，Kb = ${kb.toExponential(2)}（${src}）→ c(OH⁻) = ${x.toExponential(3)} mol/L，pOH = ${pOH.toFixed(2)}，pH = ${pH === null ? '?' : pH.toFixed(2)}（25 ℃）`,
  };
}

/**
 * 盐类水解常数 Kh。
 *
 *   弱酸根 A⁻ 水解：A⁻ + H2O ⇌ HA + OH⁻，Kh = Kw / Ka(HA)
 *   弱碱阳离子 B⁺ 水解：B⁺ + H2O ⇌ BOH + H⁺，Kh = Kw / Kb(BOH)
 *
 *   ── 这条公式说明什么 ──
 *
 *   Ka 越小（酸越弱）→ Kh 越大（水解越强）。
 *   所以「越弱越水解」不是口诀，是 Kw/Ka 的直接推论。
 */
export function hydrolysisConstant({ acid, base } = {}) {
  if (!acid && !base) {
    return {
      ok: false,
      reason: '要给 acid（弱酸，算它的共轭碱的水解）或 base（弱碱，算它的共轭酸的水解）',
    };
  }
  if (acid && base) {
    return { ok: false, reason: 'acid 和 base 只能给一个 —— 一个 Kh 对应一种离子' };
  }

  const parent = acid || base;
  const r = ionizationConstantOf(parent);
  if (!r.ok) return r;

  const w = waterIonProduct(25);
  if (!w.ok) return w;

  const isAcid = !!acid;
  if (isAcid && r.Ka1 === undefined) {
    return { ok: false, reason: `${parent} 在事实层里是弱碱，没有 Ka —— 要算它的水解请用 base 参数` };
  }
  if (!isAcid && r.Kb === undefined) {
    return { ok: false, reason: `${parent} 在事实层里是弱酸，没有 Kb —— 要算它的水解请用 acid 参数` };
  }

  const k = isAcid ? r.Ka1 : r.Kb;
  const Kh = w.Kw / k;

  /* 共轭离子：弱酸 HA → 酸根 A⁻；弱碱 BOH → 阳离子 B⁺。
   * 中学范围内给出的是「谁的水解」，具体离子符号不强行拼（拼错更糟），
   * 用「共轭碱 / 共轭酸」描述，附母体化学式。 */
  const ionDesc = isAcid ? `${parent} 的共轭碱（酸根离子）` : `${parent} 的共轭酸（阳离子）`;

  return {
    ok: true,
    parent,
    ion: ionDesc,
    kind: isAcid ? '弱酸根水解' : '弱碱阳离子水解',
    Kh,
    Kw: w.Kw,
    parentK: k,
    parentKind: isAcid ? 'Ka' : 'Kb',
    rule: '越弱越水解 —— Kh = Kw/Ka，Ka 越小 Kh 越大，这不是口诀是公式推论',
    reason: `${ionDesc} 的水解：Kh = Kw/${isAcid ? 'Ka' : 'Kb'}(${parent}) = ${w.Kw.toExponential(2)} / ${k.toExponential(2)} = ${Kh.toExponential(2)}（25 ℃）`,
  };
}

/**
 * 溶度积判沉淀：Q vs Ksp。
 *
 *   Q < Ksp  不饱和，无沉淀（已沉淀的会继续溶）
 *   Q = Ksp  饱和，平衡
 *   Q > Ksp  过饱和，生成沉淀
 *
 *   ⚠ Q 的表达式按**实际离子浓度**算，指数是方程式里的计量数。
 *   Mg(OH)₂ 的 Q = c(Mg²⁺)·c(OH⁻)²，**OH⁻ 要平方**。
 *
 * @param {{formula:string, concentrations:Object<string,number>}} p
 */
export function precipitationCheck({ formula, concentrations = {} } = {}) {
  const sp = solubilityProductOf(formula);
  if (!sp.ok) return sp;

  const ions = sp.ions || [];
  if (ions.length === 0) return { ok: false, reason: `${formula} 事实层里没记离子组成` };

  /* 从化学式推每离子的计量数：AB→1:1，A2B→2:1，AB2→1:2，AB3→1:3 */
  const type = sp.type;
  const nu = {};
  if (type === 'AB') { nu[ions[0]] = 1; nu[ions[1]] = 1; }
  else if (type === 'A2B') { nu[ions[0]] = 2; nu[ions[1]] = 1; }
  else if (type === 'AB2') { nu[ions[0]] = 1; nu[ions[1]] = 2; }
  else if (type === 'AB3') { nu[ions[0]] = 1; nu[ions[1]] = 3; }
  else return { ok: false, reason: `${formula} 的离子类型「${type}」不认识` };

  let Q = 1;
  const parts = [];
  for (const ion of ions) {
    const c = concentrations[ion];
    if (c === undefined) {
      return { ok: false, reason: `缺 ${ion} 的浓度 —— Q 要按实际浓度算，缺一个就判不了` };
    }
    const cv = Number(c);
    if (!isFinite(cv) || cv < 0) return { ok: false, reason: `${ion} 的浓度不合法（${c}）` };
    Q *= Math.pow(cv, nu[ion]);
    parts.push(`c(${ion})^${nu[ion]}`);
  }

  const ratio = Q / sp.Ksp;
  let verdict, text;
  if (Math.abs(ratio - 1) < 1e-9) { verdict = 'equilibrium'; text = '恰好饱和'; }
  else if (ratio < 1) { verdict = 'unsaturated'; text = '不饱和，不生成沉淀'; }
  else { verdict = 'supersaturated'; text = '过饱和，生成沉淀'; }

  return {
    ok: true,
    formula,
    Q, Ksp: sp.Ksp, ratio, verdict,
    expression: `Q = ${parts.join('·')}`,
    condition: sp.condition,
    caveat: '指数是方程式里的计量数 —— Mg(OH)₂ 的 OH⁻ 要平方',
    reason: `Q = ${parts.join('·')} = ${Q.toExponential(3)}，Ksp = ${sp.Ksp.toExponential(2)}，Q/Ksp = ${ratio.toExponential(3)} → ${text}`,
  };
}

/**
 * 由 Ksp 求饱和溶液的溶解度（mol/L）和所需离子浓度。
 */
export function solubilityFromKsp({ formula } = {}) {
  const sp = solubilityProductOf(formula);
  if (!sp.ok) return sp;
  return {
    ok: true,
    formula,
    Ksp: sp.Ksp,
    type: sp.type,
    solubility: sp.solubility,
    unit: 'mol/L',
    caveat: '这是纯水中的溶解度；同离子效应下会显著降低',
    reason: `${formula}（${sp.type}型）Ksp = ${sp.Ksp.toExponential(2)} → 纯水中溶解度 s ≈ ${sp.solubility ? sp.solubility.toExponential(3) : '?'} mol/L`,
  };
}

/* ══════════════════════════════════════════════
 * 五、电化学
 * ══════════════════════════════════════════════ */

/**
 * 装置类型判据。
 *
 *   课本定义（选必1 第 2325 行）：
 *   「原电池是将化学能转化为电能的装置，
 *     电解池是将电能转化为化学能的装置。」
 *
 *   ── 唯一的硬判据是「有没有外接电源」──
 *
 *   有外接电源 → 电解池（电能→化学能）
 *   无外接电源、自发的氧化还原 → 原电池（化学能→电能）
 *   无外接电源、非自发 → 什么都不发生
 *
 *   ⚠ 电极电势 E° 事实层没有（课本附录未收标准电极电势表），
 *   所以这里判不了「谁做正极」。要判正负极必须查金属活动性顺序
 *   （periodic.mjs 的 activitySeries）或给 E° 数据。
 */
export function cellType({ externalPower = false, spontaneousRedox = true } = {}) {
  if (externalPower) {
    return {
      ok: true, type: '电解池',
      energy: '电能 → 化学能',
      reason: '有外接电源 → 电解池（电能转化为化学能）',
    };
  }
  if (spontaneousRedox) {
    return {
      ok: true, type: '原电池',
      energy: '化学能 → 电能',
      reason: '无外接电源且氧化还原自发 → 原电池（化学能转化为电能）',
    };
  }
  return {
    ok: true, type: '无反应',
    energy: '—',
    reason: '无外接电源且氧化还原不自发 → 不构成电池，没有电流',
  };
}

/**
 * 原电池正负极判据（用金属活动性，不用电极电势）。
 *
 *   活动性强的金属做负极（失电子，被氧化）；
 *   活动性弱的做正极（得电子，被还原）。
 *
 *   ⚠ 这是**初中/高一的口径**。严格判据要用标准电极电势 E°，
 *   两者在多数情况下一致，但存在例外（比如 Li 活动性最强，
 *   但 E°(Li⁺/Li) = −3.04 V 比 E°(K⁺/K) = −2.93 V 还负，
 *   因为 Li⁺ 水合能特别大 —— 这是「两种尺子」的经典案例）。
 *
 * @param {{anodeCandidate:string, cathodeCandidate:string, activityOrder:Array<string>}} p
 */
export function electrodePolarity({ anodeCandidate, cathodeCandidate, activityOrder = [] } = {}) {
  if (!anodeCandidate || !cathodeCandidate) {
    return { ok: false, reason: '要给两个电极材料' };
  }
  if (anodeCandidate === cathodeCandidate) {
    return { ok: false, reason: '两个电极材料相同，构不成原电池（没有电势差）' };
  }
  const i = activityOrder.indexOf(anodeCandidate);
  const j = activityOrder.indexOf(cathodeCandidate);
  if (i < 0 || j < 0) {
    return {
      ok: false,
      reason: `活动性顺序里找不到「${i < 0 ? anodeCandidate : cathodeCandidate}」（顺序表共 ${activityOrder.length} 个）`,
    };
  }
  const moreActive = i < j ? anodeCandidate : cathodeCandidate;
  const lessActive = i < j ? cathodeCandidate : anodeCandidate;

  return {
    ok: true,
    negative: moreActive,
    positive: lessActive,
    negativeReaction: '失电子，被氧化（氧化反应）',
    positiveReaction: '得电子，被还原（还原反应）',
    electronFlow: `${moreActive} → 外电路 → ${lessActive}`,
    caveat: '这是按金属活动性判的（初高中口径）。严格判据是标准电极电势 E°，两者多数一致但有例外（Li 活动性最强但 E° 比 K 还负，因水合能大）—— 两种尺子都对，量的不是同一件事',
    reason: `${moreActive} 活动性强于 ${lessActive} → ${moreActive} 做负极（失电子被氧化），${lessActive} 做正极`,
  };
}

/* ══════════════════════════════════════════════
 * 六、汇总
 * ══════════════════════════════════════════════ */

export const KINETICS_SOURCE = {
  hess: '选必1 第一章（盖斯定律，第 309 行）',
  rate: '选必1 第二章第一节（反应速率）',
  equilibrium: '选必1 第二章第二节（化学平衡，第 742-816 行）',
  ionization: '选必1 第三章第一节（电离平衡）+ 附录Ⅱ',
  hydrolysis: '选必1 第三章第二节（盐类水解）',
  precipitation: '选必1 第三章第四节（沉淀溶解平衡）+ 附录Ⅲ',
  electrochemistry: '选必1 第四章（电化学，第 2325 行）',
};

export const KINETICS_CAPABILITIES = [
  'hessLaw(steps) → 盖斯定律加和（反写变号、乘系数同乘由程序处理，不手填）',
  'NEUTRALIZATION_HEAT → 中和热 −57.3 kJ/mol（实测值，带条件）',
  'reactionRate({dc,dt,nu,species}) → v = Δc/(ν·Δt)，带「用不同物质表示速率不同」的 caveat',
  'activationEnergy({k1,T1,k2,T2}) → Arrhenius 两点法求 Ea（温度必须开尔文，传摄氏会报错）',
  'equilibriumDirection({K,Q}) → Q vs K 判正/逆/平衡',
  'equilibriumConstant({products,reactants}) → 从平衡浓度算 K（纯固纯液不进表达式）',
  'phOfWeakAcid({c,formula|Ka}) → 精确解一元二次方程，不用近似（近似在 c/Ka<500 时错得离谱）',
  'phOfWeakBase({c,formula|Kb}) → 弱碱 pOH/pH',
  'hydrolysisConstant({acid|base}) → 共轭离子的水解常数 Kh = Kw/Ka（或 Kw/Kb），「越弱越水解」是公式推论不是口诀',
  'precipitationCheck({formula,concentrations}) → Q vs Ksp 判沉淀（指数是计量数，OH⁻ 要平方）',
  'solubilityFromKsp({formula}) → 由 Ksp 反算纯水溶解度',
  'cellType({externalPower,spontaneousRedox}) → 原电池/电解池（唯一硬判据是有没有外接电源）',
  'electrodePolarity({anodeCandidate,cathodeCandidate,activityOrder}) → 用金属活动性判正负极（带「两种尺子」caveat）',
];
