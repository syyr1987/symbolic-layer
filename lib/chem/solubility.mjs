/**
 * 化学第九下模块二：部分酸、碱和盐的溶解性表（室温）
 *
 * ══ 这张表为什么可以硬编码，跟表4-2 化合价不一样 ══
 *
 *   R-C30 的判据是「这张表有没有唯一权威全集」。
 *
 *   表4-2 化合价：没有。各版本收的元素不同（有的收了碘有的没收），
 *     同一元素在初中/高中要求也不一样 → 只能照课本抽、缺的报缺。
 *
 *   附录Ⅰ 溶解性表：有。它是**闭合的 14×5 网格**，
 *     14 个阳离子 × 5 个阴离子 = 70 格，课本一次给全，没有「以后还会补」的余地。
 *     这种情况下照原文录成数据是对的 —— 不全反而破坏规律（R-C30 原话）。
 *
 *   所以这里把 70 格全录下来，逐格注明来源，不做任何「推断补格」。
 *   唯一一格课本没有明文的是 H⁺/OH⁻（生成水），单独标注 derived。
 *
 *   出处：人教版 义务教育教科书·化学 九年级下册
 *         附录Ⅰ 部分酸、碱和盐的溶解性表（室温），第 114 页
 */

/* ── 数据来源改成事实层 ──
 *
 *   主人 2026-11-25 定：实测数据去事实层，义原层不存。
 *   溶解性表是**实测**（实验积累，没有可用的理论预测方法 ——
 *   同族元素溶解度不成规律：AgCl 不溶但 AgNO₃ 溶，BaSO₄ 不溶但 BaCl₂ 溶），
 *   所以 70 格数据在 ingest/facts/chem/solubility.json，这个文件只留判据和函数。
 *
 *   为什么溶解性表可以「全做」而化合价不行（R-C30）：
 *     溶解性表是**闭合的 14×5 网格**，课本一次给全，没有「以后还会补」的余地；
 *     化合价没有唯一权威全集，各版本收的元素不同 → 只能抽样报缺。
 */
import { factSolubility } from './facts.mjs';

/* 表头（阴离子 / 阳离子）和 70 格数据都从事实层读。
 *   这里给个空兜底 —— 事实层不可用时，solubility() 会全部报缺，
 *   而不是拿一份过期的硬编码表顶上（那样错了也没人知道）。 */
let _S = null;
function _table() {
  if (_S) return _S;
  try { _S = factSolubility(); } catch { _S = { CATIONS: [], ANIONS: [], values: {} }; }
  return _S;
}

/** 阴离子（按课本表头顺序） */
export const ANIONS = (() => _table().ANIONS)();

/** 阳离子（按课本表格行顺序） */
export const CATIONS = (() => _table().CATIONS)();

/**
 * 70 格溶解性。
 *   取值：'溶' / '不' / '微' / '溶、挥' / '挥' / '—' / '水'（唯一 derived 格）
 *   '—' 课本说明：「那种物质不存在或遇到水就分解了」
 *
 *   ⚠ 这是**室温**下的表。温度一变就不成立 —— 化学的实测数据几乎全部条件依赖，
 *   所以事实层里这一条带的是 `_condition: "室温（课本未标注具体温度）"`。
 */
export const SOLUBILITY = (() => _table().values)();

/** 唯一一格不是课本明文的位置 */
const DERIVED = new Set(['H|OH']);

export const SOLUBILITY_SOURCE = '人教版化学九下 附录Ⅰ 部分酸、碱和盐的溶解性表（室温）';

/** 课本对表值的说明，原文照录 */
export const SOLUBILITY_NOTE =
  '「溶」表示那种物质可溶于水，「不」表示不溶于水，「微」表示微溶于水，'
  + '「挥」表示挥发性，「—」表示那种物质不存在或遇到水就分解了。';

/**
 * 查一格溶解性。
 * @param {string} cation  阳离子符号：H / NH4 / K / Na / Ba / Ca / Mg / Al / Mn / Zn / Fe2 / Fe3 / Cu / Ag
 * @param {string} anion   阴离子符号：OH / NO3 / Cl / SO4 / CO3
 * @returns {{value:string|null, derived:boolean, reason:string}}
 */
export function solubility(cation, anion) {
  const row = SOLUBILITY[cation];
  if (!row) return { value: null, derived: false, reason: `「${cation}」不在溶解性表的阳离子里（表只收了 14 种）` };
  if (!(anion in row)) return { value: null, derived: false, reason: `「${anion}」不在溶解性表的阴离子里（表只收了 5 种）` };
  return {
    value: row[anion],
    derived: DERIVED.has(`${cation}|${anion}`),
    reason: DERIVED.has(`${cation}|${anion}`)
      ? '课本这一格是空的；H⁺ 与 OH⁻ 结合生成水，按中和反应补'
      : `课本原文：${cation}${anion} = ${row[anion]}`,
  };
}

/**
 * 是不是沉淀（不溶于水）。
 *   '微' 不算沉淀 —— 课本在复分解条件里用的是「有沉淀生成」，
 *   微溶物在中学阶段按「可能沉淀」处理，要看清浓度，不直接判沉淀。
 *   所以这里只把 '不' 判成沉淀，'微' 单独返回，让调用方决定。
 */
export function isPrecipitate(cation, anion) {
  const r = solubility(cation, anion);
  if (r.value === null) return null;
  return r.value === '不';
}

/** '微' 单独问 —— 微溶物是中学最容易出错的一类 */
export function isSlightlySoluble(cation, anion) {
  const r = solubility(cation, anion);
  if (r.value === null) return null;
  return r.value === '微';
}

/** 是不是气体/挥发性物质（NH3·H2O、H2CO3 这类） */
export function isVolatile(cation, anion) {
  const r = solubility(cation, anion);
  if (r.value === null) return null;
  return r.value.includes('挥');
}

/** 生成水（唯一一格：H⁺ + OH⁻） */
export function isWater(cation, anion) {
  const r = solubility(cation, anion);
  return r.value === '水';
}

/** 整表导出，给上层做展示或探测用 */
export function solubilityTable() {
  return CATIONS.map((c) => ({
    cation: c,
    cells: ANIONS.map((a) => ({ anion: a, ...solubility(c, a) })),
  }));
}
