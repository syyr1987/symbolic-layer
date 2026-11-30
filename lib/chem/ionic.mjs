/* 离子反应 —— 人教版化学必修1 第一章 第二节
 *
 *   课本给了三个定义，正好构成一条判定链：
 *
 *   ① 电解质（第 1473-1474 行）：
 *      「这种在水溶液里或熔融状态下能够导电的化合物叫做电解质。」
 *      三个条件缺一不可：是**化合物**（铜丝石墨不算）、水溶液**或**熔融、
 *      **能导电**。所以干燥 NaCl 固体不导电但它是电解质（离子不能自由移动）。
 *
 *   ② 离子方程式（第 1665-1673 行）：
 *      「用实际参加反应的离子符号来表示反应的式子叫做离子方程式。」
 *      书写关键在「拆谁不拆谁」：
 *      「把易溶于水且易电离的物质（如强酸、强碱和大部分可溶性盐）写成离子形式，
 *        难溶的物质、气体和水等仍用化学式表示。」
 *
 *   ③ 发生条件（第 1710-1714 行）：
 *      「这类离子反应发生的条件就是复分解反应发生的条件，
 *        即生成沉淀、放出气体或生成水。只要具备上述条件之一，反应就能发生。」
 *      —— 这一条**完全复用九下的 metathesis.mjs**，不重写。
 *
 *   所以本模块的重心是 ②：**拆谁不拆谁**。
 *   判据不是清单，是「易溶 + 易电离」两个属性的交叉：
 *     易电离 = 强酸/强碱/可溶性盐（弱酸弱碱不完全电离，不拆）
 *     易溶   = 查九下的溶解性表（70 格，已做全）
 */

import { parseFormula, parseEquation } from './equation.mjs';
import { splitIonic } from './metathesis.mjs';
import { solubility, CATIONS, ANIONS } from './solubility.mjs';

/* ══════════════════════════════════════════════════════════
 * 一、电解质
 * ══════════════════════════════════════════════════════════ */

/* 课本第 1479-1480 行明文的电解质举例：
 *   「HCl、H2SO4、NaOH、Ca(OH)2、NaCl、KNO3 等都是电解质。」
 * 「等」是举例，不是全集 —— 所以下面靠**类别**判，不靠清单。 */

/** 强酸：水溶液中完全电离，拆。 */
export const STRONG_ACIDS = ['HCl', 'H2SO4', 'HNO3', 'HBr', 'HI', 'HClO4'];

/** 强碱：水溶液中完全电离，拆。
 *   Ca(OH)2 微溶但它是强碱，课本第 1479 行明文列它为电解质。 */
export const STRONG_BASES = ['NaOH', 'KOH', 'Ba(OH)2', 'Ca(OH)2'];

/* 弱电解质：水溶液中**部分**电离，按课本规则「仍用化学式表示」，不拆。
 *   课本必修1 没系统列弱电解质（那是选必1 的内容），
 *   但「易电离」这个判据本身要求排除它们 —— 否则 CH3COOH 会被拆成
 *   H+ + CH3COO-，而它其实大部分以分子存在。 */
export const WEAK_ACIDS = ['CH3COOH', 'H2CO3', 'H2SO3', 'HClO', 'HF', 'H2S', 'H2SiO3', 'H3PO4'];
export const WEAK_BASES = ['NH3·H2O', 'NH3', 'Cu(OH)2', 'Fe(OH)2', 'Fe(OH)3', 'Mg(OH)2', 'Al(OH)3', 'Zn(OH)2'];

/* 有机酸盐：溶解性表（附录Ⅰ）里没有 CH3COO⁻ 这一列。
 *   这里只收必修阶段确实会出现的几个（醋酸钠/钾/铵），**不是全集** ——
 *   等做必修2 有机化合物时再系统补。 */
export const EXTRA_SOLUBLE_SALTS = ['CH3COONa', 'CH3COOK', 'CH3COONH4', 'HCOONa'];

/** 常见气体 —— 不拆。 */
export const GASES = ['H2', 'O2', 'N2', 'Cl2', 'CO2', 'SO2', 'NH3', 'NO', 'NO2', 'H2S', 'HCl', 'CH4', 'C2H4'];

/**
 * 这个物质在离子方程式里拆不拆成离子。
 *
 * 返回 { ok, split, kind, reason }
 *   ok=false 表示判不出来（既不在强电解质也不在弱/难溶清单，且不是盐），
 *   这时报缺，不猜 —— 猜错会把整个离子方程式写歪。
 */
export function shouldSplit(formula) {
  const f = String(formula).trim().replace(/\s/g, '');

  // ① 水
  if (f === 'H2O') return { ok: true, split: false, kind: '水', reason: '水是弱电解质，写化学式' };

  // ② 单质
  const pf = parseFormula(f);
  if (pf.ok && Object.keys(pf.counts).length === 1) {
    return { ok: true, split: false, kind: '单质', reason: '单质不电离' };
  }

  /* ③ 弱电解质
   *   H₂CO₃ 单独说：它不拆是对的，但理由不是「部分电离」而是
   *   **它在水中根本不稳定**，实际以 H₂O + CO₂ 存在。
   *   课本练习第 3 题 D 项「CaCO₃ + 2H⁺ = Ca²⁺ + H₂CO₃」正是拿这个设的坑 ——
   *   所以 reason 必须点出「应写成 H₂O + CO₂」，调用方才能判这道题错在哪。 */
  if (f === 'H2CO3') {
    return {
      ok: true, split: false, kind: '碳酸（分解）',
      reason: 'H₂CO₃ 在水中不稳定，实际存在形式是 H₂O + CO₂，不能写成 H₂CO₃',
    };
  }
  if (WEAK_ACIDS.includes(f)) return { ok: true, split: false, kind: '弱酸', reason: '弱酸部分电离，写化学式' };
  if (WEAK_BASES.includes(f)) return { ok: true, split: false, kind: '弱碱', reason: '弱碱部分电离，写化学式' };

  // ④ 气体（HCl 例外：作为酸时拆，这里按溶液默认处理）
  if (GASES.includes(f) && f !== 'HCl') {
    return { ok: true, split: false, kind: '气体', reason: '气体写化学式' };
  }

  /* 氧化物：不拆。
   *   课本第 1671-1673 行说「难溶的物质……仍用化学式表示」，
   *   MgO、CuO、Fe₂O₃、Al₂O₃ 都难溶，所以写化学式。
   *
   *   **判据必须用「恰好两种元素且含氧」，不能用「以 O 结尾」** ——
   *   我第一版写的是正则 `/^(?:[A-Z][a-z]?\d*)+O\d*$/`，
   *   结果 H₂SO₄、CuSO₄ 全被吞成「氧化物」，于是 CuO + H₂SO₄ 那条
   *   一个离子都没拆，输出等于输入。这类错最阴 —— 不报错，只是答案悄悄错了。
   *   所以改用 parseFormula 拿真实元素组成来判。
   *
   *   边界：Na₂O、CaO 遇水先生成碱，严格说在水溶液里以离子存在；
   *   但中学离子方程式题里它们基本不出现（出现时按碱写），
   *   所以这里统一按「氧化物不拆」处理，边界留在注释里。 */
  const pfOx = parseFormula(f);
  if (pfOx.ok && Object.keys(pfOx.counts).length === 2 && pfOx.counts.O) {
    return { ok: true, split: false, kind: '氧化物', reason: '氧化物写化学式' };
  }

  // ④' 有机酸盐（溶解性表没这一列，单列）
  if (EXTRA_SOLUBLE_SALTS.includes(f)) {
    return { ok: true, split: true, kind: '可溶性盐', reason: `${f} 是可溶性有机酸盐，拆成离子` };
  }

  // ⑤ 强酸
  if (STRONG_ACIDS.includes(f)) return { ok: true, split: true, kind: '强酸', reason: '强酸完全电离' };

  // ⑥ 强碱
  if (STRONG_BASES.includes(f)) return { ok: true, split: true, kind: '强碱', reason: '强碱完全电离' };

  /* ⑦ 盐：靠溶解性表判「易溶」。
   *   课本说的是「易溶于水且易电离」—— 盐都易电离（离子化合物），
   *   所以只需判易溶：溶解性表判 '溶' 就拆，'不'/'微'/'—' 都不拆。
   *   微溶按不拆处理：Ca(OH)2 例外已在上面的强碱清单里单独放行。 */
  const sp = splitIonic(f);
  if (sp.ok) {
    const ck = sp.cation.sym === 'Fe'
      ? (sp.cation.charge === 3 ? 'Fe3' : sp.cation.charge === 2 ? 'Fe2' : 'Fe')
      : sp.cation.sym;
    const ak = sp.anion.sym;
    const sol = solubility(ck, ak);
    if (sol.value === '溶') {
      return { ok: true, split: true, kind: '可溶性盐', reason: `${f} 可溶，拆成离子` };
    }
    if (sol.value === '溶、挥') {
      return { ok: true, split: true, kind: '可溶性盐', reason: `${f} 可溶且易挥发，拆成离子` };
    }
    return {
      ok: true, split: false,
      kind: sol.value === '—' ? '不存在或遇水分解' : `难溶（${sol.value}）`,
      reason: `${f} 在溶解性表里是「${sol.value}」，按课本「难溶的物质仍用化学式表示」`,
    };
  }

  /* ⑧ 判不出 */
  return {
    ok: false,
    reason: `「${f}」判不出是强电解质、弱电解质还是难溶物 —— 不在强酸强碱清单，也拆不出离子结构`,
  };
}

/** 是不是电解质 —— 只看必要条件，判不了的报缺。
 *
 *   课本定义三个条件：化合物、水溶液或熔融、能导电。
 *   前两个可以判（单质不是化合物），第三个**需要实验数据**，
 *   中学范围内靠类别：强酸强碱盐都是，弱酸弱碱也是（部分电离也算电解质），
 *   非电解质（蔗糖、酒精、CO2、SO2）不是。
 *
 *   这里只做**能确定的两端**，中间报缺：
 *     单质/混合物 → 一定不是
 *     强酸/强碱/盐/弱酸/弱碱 → 是
 *     其余 → 报缺（需要电离数据） */
export function isElectrolyte(formula) {
  const f = String(formula).trim().replace(/\s/g, '');

  const pf = parseFormula(f);
  if (pf.ok && Object.keys(pf.counts).length === 1) {
    return { ok: true, isElectrolyte: false, reason: '单质不是化合物，一定不是电解质' };
  }

  if (STRONG_ACIDS.includes(f) || WEAK_ACIDS.includes(f)) {
    return { ok: true, isElectrolyte: true, reason: '酸（能电离出 H⁺）' };
  }
  if (STRONG_BASES.includes(f) || WEAK_BASES.includes(f)) {
    return { ok: true, isElectrolyte: true, reason: '碱（能电离出 OH⁻）' };
  }

  const sp = splitIonic(f);
  if (sp.ok) {
    return { ok: true, isElectrolyte: true, reason: '盐（离子化合物，熔融或溶于水都能导电）' };
  }

  /* 氧化物（CO2、SO2、CaO 等）分两种情况：
   *   CO2、SO2 水溶液导电是因为生成了 H2CO3/H2SO3，**不是自身电离** → 非电解质
   *   CaO、Na2O 熔融态能导电（离子化合物）→ 电解质
   *   课本必修1 没明说，这里报缺，交给调用方判断。 */
  return {
    ok: false,
    reason: `「${f}」不在酸碱盐范围内，是不是电解质需要看它自身能否电离 —— 报缺`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 二、离子共存
 * ══════════════════════════════════════════════════════════ */

/* 离子符号 → 溶解性表键名。
 *
 *   **这不是化学规则表，是符号翻译表** —— 化学规律在 solubility.mjs 里，
 *   这里只负责把「Ba2+」这种写法认出来，对应到表里的 'Ba'。
 *
 *   为什么不能靠正则猜：`CO32-` 到底是 `CO3` 带 2- 还是 `CO32` 带 1-，
 *   字符串层面是歧义的（贪婪匹配会把电荷数字吃进元素部分）；
 *   而 `Fe2+` / `Fe3+` 的键名本身就把电荷编码进去了（'Fe2' / 'Fe3'）。
 *   与其写一堆特判，不如把这 14 + 5 条翻译显式列出来 —— 表就 19 行，
 *   一眼能数完，出错也一眼能看出来。
 *
 *   验证：全 14 个阳离子 × 5 个阴离子的标准写法都能翻，见 _t_chem_ionic.mjs。 */
/* 每条带三个字段：[溶解性表键名, 电荷]。
 *   电荷必须跟键名一起存 —— 因为 `SO42-` 这个符号里，
 *   「4」是元素下标、「2」是电荷，**字符串层面分不开**
 *   （正则贪婪匹配会把 42 一起吃掉，算出 -42 这种荒唐电荷）。
 *   所以电荷不靠解析，靠这张表反查。 */
const CATION_OF = {
  'H+': ['H', 1], 'NH4+': ['NH4', 1],
  'K+': ['K', 1], 'Na+': ['Na', 1], 'Ag+': ['Ag', 1],
  'Ba2+': ['Ba', 2], 'Ca2+': ['Ca', 2], 'Mg2+': ['Mg', 2],
  'Mn2+': ['Mn', 2], 'Zn2+': ['Zn', 2], 'Cu2+': ['Cu', 2], 'Fe2+': ['Fe2', 2],
  'Al3+': ['Al', 3], 'Fe3+': ['Fe3', 3],
};

const ANION_OF = {
  'OH-': ['OH', -1], 'NO3-': ['NO3', -1], 'Cl-': ['Cl', -1],
  'SO42-': ['SO4', -2], 'CO32-': ['CO3', -2],
  /* HCO3- 不在溶解性表的 5 列里（附录Ⅰ 没这一列），
   * 但离子共存题里极常见（NaHCO3 溶液），单独认出来，
   * 判产物时另行处理（H+ + HCO3- → H2O + CO2↑）。 */
  'HCO3-': ['HCO3', -1],
};

/* 溶解性表之外的离子：电荷单独存。
 *   不并进 ANION_OF，是因为并进去以后 anionKey 会返回一个
 *   溶解性表里根本没有的键名，solubility() 拿到不存在的格子 ——
 *   那种「静默返回 —」比报缺更坏。 */
const EXTRA_CHARGE = { 'CH3COO-': -1, 'HCOO-': -1 };

/** 离子符号 → 电荷（认不出返回 null，不返回 0 —— 0 会被误当成「中性分子，电荷守恒」）。 */
export function ionCharge(ion) {
  const s = String(ion).trim();
  const c = CATION_OF[s] || ANION_OF[s];
  if (c) return c[1];
  return EXTRA_CHARGE[s] !== undefined ? EXTRA_CHARGE[s] : null;
}

function cationKey(ion) { const c = CATION_OF[String(ion).trim()]; return c ? c[0] : null; }
function anionKey(ion) { const c = ANION_OF[String(ion).trim()]; return c ? c[0] : null; }

const CATION_SET = new Set(CATIONS);
const ANION_SET = new Set(ANIONS);

/**
 * 两个离子能不能大量共存。
 *
 * 判据（课本第 1710-1714 行）：「生成沉淀、放出气体或生成水」之一就反应。
 *   阳 + 阳 → 不反应（同号电荷）
 *   阴 + 阴 → 不反应
 *   阳 + 阴 → 查产物：
 *     H⁺ + OH⁻        → H₂O
 *     H⁺ + CO₃²⁻      → H₂O + CO₂↑
 *     H⁺ + HCO₃⁻      → H₂O + CO₂↑
 *     NH₄⁺ + OH⁻      → NH₃·H₂O（弱碱，算反应）
 *     其余阳 + 阴     → 查溶解性表，'不' 就是沉淀
 *
 * 返回 { ok, coexist, product, kind, reason }
 */
export function ionPairCoexist(a, b) {
  const sa = String(a).trim();
  const sb = String(b).trim();

  const aIsCation = sa.endsWith('+');
  const bIsCation = sb.endsWith('+');
  if (aIsCation === bIsCation) {
    return { ok: true, coexist: true, kind: '同号', reason: '同号离子之间不反应，可以共存' };
  }

  const cat = aIsCation ? sa : sb;
  const an = aIsCation ? sb : sa;
  const ck = cationKey(cat);
  const ak = anionKey(an);

  // 特例：H⁺ + OH⁻ → 水
  if (ck === 'H' && ak === 'OH') {
    return { ok: true, coexist: false, kind: '水', product: 'H2O', reason: 'H⁺ + OH⁻ = H₂O' };
  }
  // H⁺ + CO₃²⁻ → CO₂
  if (ck === 'H' && ak === 'CO3') {
    return { ok: true, coexist: false, kind: '气体', product: 'CO2', reason: '2H⁺ + CO₃²⁻ = H₂O + CO₂↑' };
  }
  /* 弱酸根 + H⁺ → 弱酸（弱酸不拆，所以这算「生成了弱电解质」，
   *   跟生成水一样属于复分解能发生的条件之一）。 */
  const WEAK_ANION = { 'CH3COO-': 'CH3COOH', 'HCOO-': 'HCOOH' };
  if (ck === 'H' && WEAK_ANION[an]) {
    return {
      ok: true, coexist: false, kind: '弱酸',
      product: WEAK_ANION[an],
      reason: `H⁺ + ${an} = ${WEAK_ANION[an]}（弱酸，不拆）`,
    };
  }

  // H⁺ + HCO₃⁻ → CO₂
  if (ck === 'H' && ak === 'HCO3') {
    return { ok: true, coexist: false, kind: '气体', product: 'CO2', reason: 'H⁺ + HCO₃⁻ = H₂O + CO₂↑' };
  }
  // NH₄⁺ + OH⁻ → NH₃·H₂O（弱碱）
  if (ck === 'NH4' && ak === 'OH') {
    return { ok: true, coexist: false, kind: '弱碱', product: 'NH3·H2O', reason: 'NH₄⁺ + OH⁻ = NH₃·H₂O' };
  }
  // HCO₃⁻ 与其余阳离子：溶解性表没有这一列，报缺（不猜）
  if (ak === 'HCO3') {
    return {
      ok: false,
      reason: `溶解性表（附录Ⅰ）没有 HCO₃⁻ 这一列。化学上碳酸氢盐一般都溶（NaHCO₃、Ca(HCO₃)₂ 都可溶），但课本没给这一列，按 R-C30 报缺，不硬判`,
    };
  }

  if (!ck || !ak) {
    return {
      ok: false,
      reason: `认不出「${cat}」或「${an}」是哪一对阴阳离子（只支持溶解性表里那 14 × 5 对）`,
    };
  }

  const sol = solubility(ck, ak);
  if (sol.value === '不') {
    return {
      ok: true, coexist: false, kind: '沉淀',
      product: `${ck} 与 ${ak} 的难溶物`,
      reason: `${ck} 与 ${ak} 生成难溶物（溶解性表：不）`,
    };
  }
  if (sol.value === '—') {
    return {
      ok: true, coexist: false, kind: '不存在',
      reason: `${ck} 与 ${ak} 的组合不存在或遇水分解（溶解性表：—）`,
    };
  }
  return {
    ok: true, coexist: true, kind: sol.value === '微' ? '微溶' : '可溶',
    reason: `溶解性表：${sol.value}，不生成沉淀`,
  };
}

/**
 * 一组离子能否大量共存。
 *
 * 返回 { ok, coexist, conflicts: [{a, b, ...}], reason }
 */
export function ionsCoexist(ions) {
  const list = ions.map(x => String(x).trim());
  const conflicts = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length; j++) {
      const r = ionPairCoexist(list[i], list[j]);
      if (!r.ok) {
        return { ok: false, reason: `判不了 ${list[i]} 和 ${list[j]}：${r.reason}` };
      }
      if (!r.coexist) conflicts.push({ a: list[i], b: list[j], ...r });
    }
  }
  return {
    ok: true,
    coexist: conflicts.length === 0,
    conflicts,
    reason: conflicts.length
      ? conflicts.map(c => `${c.a} 与 ${c.b}：${c.reason}`).join('；')
      : '两两之间都不生成沉淀/气体/水，可以大量共存',
  };
}

/* ══════════════════════════════════════════════════════════
 * 三、电离方程式
 * ══════════════════════════════════════════════════════════ */

/**
 * 写电离方程式。课本第 1593 行给的例子：
 *   NaCl = Na⁺ + Cl⁻
 *   H₂SO₄ = 2H⁺ + SO₄²⁻
 *
 * 只处理「一个阳离子 + 一个阴离子」的简单酸碱盐，复杂的报缺。
 */
export function ionize(formula) {
  const f = String(formula).trim().replace(/\s/g, '');

  // 强酸：H 全给阳离子
  if (STRONG_ACIDS.includes(f)) {
    const pf = parseFormula(f);
    if (!pf.ok) return { ok: false, reason: `${f} 解析失败` };
    const nH = pf.counts.H || 0;
    const rest = { ...pf.counts };
    delete rest.H;
    const anionSym = Object.entries(rest).map(([e, n]) => `${e}${n > 1 ? n : ''}`).join('');
    const charge = -nH;
    return {
      ok: true,
      equation: `${f} = ${nH > 1 ? nH : ''}H+ + ${anionSym}${Math.abs(charge) > 1 ? Math.abs(charge) : ''}-`,
      cation: { sym: 'H', n: nH, charge: 1 },
      anion: { sym: anionSym, n: 1, charge },
    };
  }

  // 强碱
  if (STRONG_BASES.includes(f)) {
    const sp = splitIonic(f);
    if (!sp.ok) return { ok: false, reason: `${f} 拆不开` };
    const nOH = sp.anion.n;
    return {
      ok: true,
      equation: `${f} = ${sp.cation.sym}${sp.cation.charge > 1 ? sp.cation.charge : ''}+ + ${nOH > 1 ? nOH : ''}OH-`,
      cation: sp.cation,
      anion: sp.anion,
    };
  }

  /* 有机酸盐：溶解性表拆不出来（没有 CH3COO⁻ 这一列），
   * 但结构简单 —— 金属/铵根 + 有机酸根，各自电荷由电中性定。 */
  const ORG_SALT = {
    CH3COONa:   { cat: ['Na', 1],   an: ['CH3COO', -1] },
    CH3COOK:    { cat: ['K', 1],    an: ['CH3COO', -1] },
    CH3COONH4:  { cat: ['NH4', 1],  an: ['CH3COO', -1] },
    HCOONa:     { cat: ['Na', 1],   an: ['HCOO', -1] },
  };
  if (ORG_SALT[f]) {
    const o = ORG_SALT[f];
    const [cs, cq] = o.cat, [as, aq] = o.an;
    return {
      ok: true,
      equation: `${f} = ${cs}${cq > 1 ? cq : ''}+ + ${as}${Math.abs(aq) > 1 ? Math.abs(aq) : ''}-`,
      cation: { sym: cs, n: 1, charge: cq },
      anion: { sym: as, n: 1, charge: aq },
    };
  }

  // 盐
  const sp = splitIonic(f);
  if (!sp.ok) return { ok: false, reason: `${f} 拆不出「一种阳离子 + 一种阴离子」的结构` };
  const cPart = `${sp.cation.sym}${sp.cation.charge > 1 ? sp.cation.charge : ''}+`;
  const aPart = `${sp.anion.sym}${Math.abs(sp.anion.charge) > 1 ? Math.abs(sp.anion.charge) : ''}-`;
  return {
    ok: true,
    equation: `${f} = ${sp.cation.n > 1 ? sp.cation.n : ''}${cPart} + ${sp.anion.n > 1 ? sp.anion.n : ''}${aPart}`,
    cation: sp.cation,
    anion: sp.anion,
  };
}

/* ══════════════════════════════════════════════════════════
 * 四、离子方程式（四步法）
 * ══════════════════════════════════════════════════════════ */

/**
 * 把化学方程式改写成离子方程式。课本第 1667-1679 行给的四步：
 *   （1）写出化学方程式
 *   （2）易溶且易电离的写离子形式，难溶/气体/水仍写化学式
 *   （3）删去两边不参加反应的离子，化为最简
 *   （4）检查原子个数和电荷总数
 *
 * 返回 { ok, ionic, cancelled, steps, reason }
 */
export function toIonicEquation(equation) {
  const eq = parseEquation(equation);
  if (!eq.ok) return { ok: false, reason: `式子解析失败：${equation}` };

  /* 第（2）步：拆 */
  const expand = (side) => {
    const out = [];
    for (const item of side) {
      const d = shouldSplit(item.formula);
      if (!d.ok) {
        return { ok: false, reason: `「${item.formula}」判不出拆不拆：${d.reason}` };
      }
      if (!d.split) {
        out.push({ key: item.formula, coef: item.coef, kind: 'formula', src: item.formula });
        continue;
      }
      const io = ionize(item.formula);
      if (!io.ok) {
        return { ok: false, reason: `「${item.formula}」要拆但拆不开：${io.reason}` };
      }
      if (io.cation.n * item.coef) {
        out.push({
          key: `${io.cation.sym}${io.cation.charge > 1 ? io.cation.charge : ''}+`,
          coef: io.cation.n * item.coef, kind: 'ion', src: item.formula,
        });
      }
      out.push({
        key: `${io.anion.sym}${Math.abs(io.anion.charge) > 1 ? Math.abs(io.anion.charge) : ''}-`,
        coef: io.anion.n * item.coef, kind: 'ion', src: item.formula,
      });
    }
    return { ok: true, items: out };
  };

  const L = expand(eq.left);
  if (!L.ok) return L;
  const R = expand(eq.right);
  if (!R.ok) return R;

  /* 第（3）步：消去两边相同的离子 */
  const bagL = new Map(), bagR = new Map();
  const add = (m, k, n) => m.set(k, (m.get(k) || 0) + n);
  for (const x of L.items) add(bagL, x.key, x.coef);
  for (const x of R.items) add(bagR, x.key, x.coef);

  const cancelled = [];
  const keepL = new Map(), keepR = new Map();
  for (const [k, n] of bagL) {
    const other = bagR.get(k) || 0;
    const cut = Math.min(n, other);
    if (cut > 0) cancelled.push({ ion: k, n: cut });
    if (n - cut > 0) keepL.set(k, n - cut);
  }
  for (const [k, n] of bagR) {
    const other = bagL.get(k) || 0;
    const cut = Math.min(n, other);
    if (n - cut > 0) keepR.set(k, n - cut);
  }

  /* 第（3）步后半：化为最简（所有系数除以最大公约数） */
  const all = [...keepL.values(), ...keepR.values()];
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const g = all.length ? all.reduce((a, b) => gcd(a, b)) : 1;

  /* 项的**顺序按符号字典序**，与课本的书写习惯可能不同 —— 化学上完全等价。
   *
   *   为什么不模仿课本顺序：课本本身没有严格规则。
   *   同一个「Na₂SO₄ + BaCl₂」，剩余离子按原方程式顺序是 SO₄²⁻ 在前，
   *   课本却写 Ba²⁺ + SO₄²⁻；而「Zn + H₂SO₄」课本又把单质 Zn 写前面。
   *   想同时对上这两条就得给每个物质编「课本顺序权重」—— 那是把排版习惯
   *   当化学规则，换一道没见过的题必然崩。
   *   所以这里只保证「项对了、系数对了、电荷平了」，顺序交给显示层。
   *   测试用规范化比较（_t_chem_ionic.mjs 的 norm()），不比字符串。 */
  const fmt = (m) => [...m.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([k, n]) => `${n / g > 1 ? n / g : ''}${k}`)
    .join(' + ');

  const ionic = `${fmt(keepL)} = ${fmt(keepR)}`;

  /* 第（4）步：电荷检查 —— 两边总电荷必须相等。
   *
   *   化学式（BaSO4、H2O 这种没拆的）电荷按 0 算，这是对的 ——
   *   分子整体电中性。
   *   但**认不出的离子符号不能当 0**：那会把「拼错的离子」伪装成
   *   「电荷守恒」，最危险。所以 ionCharge 返回 null 时直接报缺。 */
  const chargeOf = (k) => {
    const q = ionCharge(k);
    return q === null ? 0 : q;   // 化学式（无 +/- 结尾）走这里，按中性
  };
  const unknownIon = [...keepL.keys(), ...keepR.keys()].find(
    k => /[+-]$/.test(k) && ionCharge(k) === null,
  );
  if (unknownIon) {
    return { ok: false, reason: `消去后还剩「${unknownIon}」，但认不出它的电荷 —— 报缺，不硬算` };
  }
  const qL = [...keepL.entries()].reduce((a, [k, n]) => a + chargeOf(k) * (n / g), 0);
  const qR = [...keepR.entries()].reduce((a, [k, n]) => a + chargeOf(k) * (n / g), 0);

  return {
    ok: true,
    ionic,
    cancelled,
    charge: { left: qL, right: qR, balanced: qL === qR },
    steps: {
      化学方程式: equation,
      拆后左边: fmt(bagL),
      拆后右边: fmt(bagR),
      消去: cancelled.map(c => `${c.n}${c.ion}`),
    },
    reason: qL === qR
      ? `两边电荷都是 ${qL}，守恒`
      : `两边电荷不等（左 ${qL}、右 ${qR}）—— 方程式本身可能没配平，或某个物质拆错了`,
  };
}
