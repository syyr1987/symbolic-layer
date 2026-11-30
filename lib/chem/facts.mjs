/* ══════════════════════════════════════════════════════════
 * 化学事实层读取器
 * ══════════════════════════════════════════════════════════
 *
 *   主人 2026-11-25 定：
 *   「物理化学的实测数据和理论要分开去事实层……理论概念义原要被联系
 *     实测事实层校验，发生冲突要实测事实不变概念义原受质疑报警」
 *
 *   ── 为什么必须分 ──
 *
 *   物理的常数是硬的（光速 c、普朗克 h），化学的不一样 ——
 *   化学的「实测值」几乎全部**带条件**：
 *
 *     原子半径 0.186 nm  →  这是**金属半径**，固态、相邻核间距的一半。
 *                            换成共价半径是 0.154 nm，差 20%。
 *     溶解度「NaCl 溶」   →  室温。80 ℃ 时溶解度涨 10%。
 *     AlCl₃ 熔点 192 ℃   →  常压。加压会变。
 *
 *   所以化学的事实层，**光存数值是不够的**。不存条件的数值，换个场景就是错的。
 *   这一层每条数据都必须带：
 *     condition  —— 什么条件下测的
 *     source     —— 谁测的（课本原文 / 外部手册 / 推导）
 *     uncertainty —— 误差多大（或者课本没给）
 *
 *   ── 与义原层的分工 ──
 *
 *   事实层：可以被质疑「测错了」，但不能被理论推翻。
 *   义原层：可以被质疑「推错了」，改的是义原不是数据。
 *
 *   冲突时（verify.mjs 处理）：事实不变 → 义原标 disputed 报警。
 *   除非事实层来源本身不可靠（source_tier 是外部手册而非课本原文），
 *   那才反过来查事实。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FACTS_DIR = path.join(HERE, '..', '..', 'ingest', 'facts', 'chem');

let _cache = null;

/** 懒加载全部事实层文件。失败时报清楚缺哪个文件，不静默降级。 */
export function factsCtx() {
  if (_cache) return _cache;
  if (!fs.existsSync(FACTS_DIR)) {
    throw new Error(`事实层目录不存在：${FACTS_DIR}`);
  }
  const names = [
    'atomic_mass', 'atomic_radius', 'activity_order',
    'solubility', 'indicators', 'melting_point',
    /* 选必1 反应原理的三张实测表（2026-11-25 补） */
    'ionization_constant', 'solubility_product', 'water_ion_product',
  ];
  const out = { _dir: FACTS_DIR };
  for (const n of names) {
    const p = path.join(FACTS_DIR, `${n}.json`);
    if (!fs.existsSync(p)) throw new Error(`事实层缺文件：${p}`);
    out[n] = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  const ip = path.join(FACTS_DIR, 'index.json');
  out.index = fs.existsSync(ip) ? JSON.parse(fs.readFileSync(ip, 'utf8')) : { files: [] };
  _cache = out;
  return out;
}

/** 测试用：清缓存。 */
export function _clearFactsCache() { _cache = null; }

/* ─────────────────────────────────────────────
 * 一、相对原子质量
 * ───────────────────────────────────────────── */

/**
 * 取相对原子质量，带区间处理。
 *
 *   10 个元素（H、Li、B、C、N、O、Si、S、Cl、Tl）的原子量**不是一个数**，
 *   是一个区间 —— 因为不同来源的同位素丰度不同（附录Ⅵ 注 4 明文）。
 *
 *   所以这里返回 {value, range, isRange, ...}：
 *   - 非区间元素：value = 精确值，range = null
 *   - 区间元素：  value = 区间中点（**只是权宜**），range = [a, b]，isRange = true
 *
 *   拿中点算摩尔质量时必须知道自己在取中点，不能假装这是唯一答案。
 */
export function atomicMassOf(sym) {
  const s = String(sym).trim();
  const F = factsCtx();
  const am = F.atomic_mass;
  const ranges = am._range_elements || {};

  if (ranges[s]) {
    const [a, b] = ranges[s];
    return {
      ok: true, symbol: s,
      value: (a + b) / 2,
      range: [a, b], isRange: true,
      unit: '1（相对原子质量，无量纲）',
      condition: am._condition,
      source: am._source,
      reason: `${s} 的相对原子质量是区间 [${a}, ${b}]（同位素丰度变化），取中点 ${((a + b) / 2).toFixed(6)} 只是权宜`,
    };
  }

  const v = (am.values || {})[s];
  if (typeof v !== 'number') {
    return { ok: false, reason: `事实层没有「${s}」的相对原子质量（附录Ⅵ 覆盖 ${am._count} 个元素）` };
  }
  return {
    ok: true, symbol: s,
    value: v, range: null, isRange: false,
    unit: '1（相对原子质量，无量纲）',
    condition: am._condition,
    source: am._source,
    reason: `${s} 的相对原子质量 = ${v}（附录Ⅵ IUPAC 2009 标准值）`,
  };
}

/* ─────────────────────────────────────────────
 * 二、原子半径
 * ───────────────────────────────────────────── */

/**
 * 取原子半径。
 *
 *   **必须同时返回半径类型和条件。** 光返回 0.186 是没用的 ——
 *   别处的「Na 半径 0.154」也对，那是共价半径。不标类型就没法比。
 */
export function radiusOf(sym) {
  const s = String(sym).trim();
  const R = factsCtx().atomic_radius;
  const rec = (R.values || {})[s];
  if (!rec) {
    return {
      ok: false,
      reason: `事实层没有「${s}」的原子半径。课本图 4-7 只给了碱金属五个（${Object.keys(R.values).join('/')}），其余报缺 —— 不拿外部数据填（R-C30）`,
    };
  }
  return {
    ok: true, symbol: s,
    value: rec.value, unit: rec.unit,
    radiusType: R._radiusType,
    definition: R._definition,
    condition: R._condition,
    measurement: R._measurement,
    uncertainty: R._uncertainty,
    source: R._source,
    reason: `${s} 的${R._radiusType} = ${rec.value} ${rec.unit}（${R._condition}）`,
  };
}

/** 课本覆盖了半径的元素清单 —— 校验器要用它决定验哪些。 */
export function radiusCoverage() {
  return Object.keys(factsCtx().atomic_radius.values || {});
}

/* ─────────────────────────────────────────────
 * 三、金属活动性顺序
 * ───────────────────────────────────────────── */

export function activityOrder() {
  const A = factsCtx().activity_order;
  return {
    order: A._order,
    condition: A._condition,
    source: A._source,
    omittedLi: A._omitted_li,
    reason: `金属活动性顺序（${A._condition}）：${A._order.join(' > ')}`,
  };
}

export function electrodePotentialOf(sym) {
  const s = String(sym).trim();
  const A = factsCtx().activity_order;
  const v = (A._electrode_potential || {})[s];
  if (typeof v !== 'number') {
    return { ok: false, reason: `标准电极电势表里没有「${s}」` };
  }
  return {
    ok: true, symbol: s, value: v, unit: 'V',
    condition: A._condition,
    source: A._electrode_source,
    reason: `${s} 的标准电极电势 E° = ${v} V（${A._condition}）`,
  };
}

/* ─────────────────────────────────────────────
 * 四、溶解性
 * ───────────────────────────────────────────── */

/**
 * 溶解性表（事实层）。
 *
 *   名字跟义原层的 `solubilityTable()` 区分开 —— 那个是**按行展开的展示结构**，
 *   这个是**原始 70 格 + 条件**。两个都在是对的：一个给人看，一个给代码用。
 *   但数据只有一份，就是 ingest/facts/chem/solubility.json。
 */
export function factSolubility() {
  const S = factsCtx().solubility;
  return {
    CATIONS: S.CATIONS, ANIONS: S.ANIONS, values: S.values,
    condition: S._condition,
    source: S._source,
    uncertainty: S._uncertainty_note,
    reason: `溶解性表 ${S.CATIONS.length}×${S.ANIONS.length}=${S.CATIONS.length * S.ANIONS.length} 格（${S._condition}）`,
  };
}

/* ─────────────────────────────────────────────
 * 五、指示剂
 * ───────────────────────────────────────────── */

export function indicators() {
  const I = factsCtx().indicators;
  return { values: I.values, condition: I._condition, source: I._source, caveat: I._caveat };
}

/* ─────────────────────────────────────────────
 * 六、熔沸点
 * ───────────────────────────────────────────── */

export function meltingPointOf(formula) {
  const f = String(formula).trim().replace(/\s/g, '');
  const M = factsCtx().melting_point;
  const rec = (M.values || {})[f];
  if (!rec) {
    return { ok: false, reason: `事实层没有「${f}」的熔沸点` };
  }
  return {
    ok: true, formula: f,
    mp: rec.mp, bp: rec.bp, sublimes: rec.sublimes, unit: rec.unit,
    verdict: rec.verdict, why: rec.why,
    condition: M._condition,
    source: M._source,
    sourceTier: 'external_handbook',
    reason: `${f} 熔点 ${rec.mp} ${rec.unit}、沸点 ${rec.bp} ${rec.unit}（${M._condition}）→ ${rec.verdict}：${rec.why}`,
  };
}

/* ─────────────────────────────────────────────
 * 七、事实层自检
 * ───────────────────────────────────────────── */

/**
 * 事实层自检 —— 查「该带的条件/来源有没有带」。
 *
 *   这一层最容易出的问题是**悄悄丢条件**：
 *   写数据时手一滑只存了数值，条件留在了注释里，注释一改就没了。
 *   所以每次启动都扫一遍，缺条件的直接报出来。
 */
/* ══════════════════════════════════════════════
 * 电离常数 / 溶度积 / 水的离子积
 * ══════════════════════════════════════════════
 *
 *   这三张表都是**实测**（电导率法、pH 法、溶解度换算），不是推导。
 *   条件全部是 25 ℃ —— 温度一变就不成立：
 *     Kw 在 100 ℃ 是 25 ℃ 的 55 倍；
 *     Ka 随温度变化小但存在；
 *     Ksp 随温度变化明显（多数随温度升高而增大）。
 */

/**
 * 弱酸 / 弱碱的电离常数。
 *   多元酸返回 {Ka1, Ka2, Ka3}，缺哪级就报缺。
 *   **比较强弱只能用 Ka1 比** —— 拿 H2CO3 的 Ka2 去跟 HClO 的 Ka1 比是错的。
 */
export function ionizationConstantOf(formula) {
  const s = String(formula).trim();
  const T = factsCtx().ionization_constant;
  const rec = (T.values || {})[s];
  if (!rec) {
    return {
      ok: false,
      reason: `事实层没有「${s}」的电离常数（附录Ⅱ 覆盖 ${T._count} 种弱电解质：${Object.keys(T.values).join('/')}）`,
    };
  }
  const isBase = rec.Kb !== undefined;
  const ks = isBase ? [rec.Kb] : [rec.Ka1, rec.Ka2, rec.Ka3].filter(v => v !== undefined);
  if (ks.length === 0) {
    return { ok: false, reason: `事实层里「${s}」没有 Ka/Kb 数值` };
  }
  const main = isBase ? rec.Kb : rec.Ka1;
  return {
    ok: true,
    formula: s,
    kind: isBase ? 'Kb' : 'Ka',
    Ka1: rec.Ka1, Ka2: rec.Ka2, Ka3: rec.Ka3, Kb: rec.Kb,
    main,
    levels: ks.length,
    type: rec.type,
    note: rec.note,
    condition: T._condition,
    source: T._source,
    reason: `${s} 是${rec.type}，${isBase ? 'Kb' : 'Ka1'} = ${main.toExponential(2)}（${T._condition}）`,
  };
}

/**
 * 难溶电解质的溶度积。
 *
 *   ⚠ **不同类型不能直接比 Ksp**。要换成溶解度 s 再比：
 *     AB 型   (AgCl)    s = √Ksp
 *     AB₂ 型  (Mg(OH)₂) s = ∛(Ksp/4)
 *     AB₃ 型  (Fe(OH)₃) s = ∜(Ksp/27)
 *   AgCl Ksp=1.8×10⁻¹⁰ → s≈1.3×10⁻⁵ mol/L
 *   Ag₂S Ksp=6.3×10⁻⁵⁰ → s≈1.2×10⁻¹⁷ mol/L（比 AgCl 小 12 个数量级）
 */
export function solubilityProductOf(formula) {
  const s = String(formula).trim();
  const T = factsCtx().solubility_product;
  const rec = (T.values || {})[s];
  if (!rec) {
    return {
      ok: false,
      reason: `事实层没有「${s}」的溶度积（附录Ⅲ 覆盖 ${T._count} 种难溶电解质）`,
    };
  }
  let s_mol = null;
  const { type, Ksp } = rec;
  if (type === 'AB') s_mol = Math.sqrt(Ksp);
  else if (type === 'A2B' || type === 'AB2') s_mol = Math.cbrt(Ksp / 4);
  else if (type === 'AB3') s_mol = Math.pow(Ksp / 27, 1 / 4);

  return {
    ok: true,
    formula: s,
    Ksp,
    type,
    ions: rec.ions,
    solubility: s_mol,
    condition: T._condition,
    source: T._source,
    caveat: '不同类型不能直接比 Ksp —— 要换成溶解度 s 再比',
    reason: `${s}（${type}型）Ksp = ${Ksp.toExponential(2)}，折算溶解度 s ≈ ${s_mol ? s_mol.toExponential(2) : '?'} mol/L（${T._condition}）`,
  };
}

/** 水的离子积。不给温度默认 25 ℃。 */
export function waterIonProduct(t = 25) {
  const T = factsCtx().water_ion_product;
  const rec = (T.values || {})[String(t)];
  if (!rec) {
    const avail = Object.keys(T.values).filter(k => !k.startsWith('_')).join('/');
    return { ok: false, reason: `事实层没有 ${t} ℃ 的 Kw（表里只有 ${avail} 这几档）` };
  }
  const Kw = rec.Kw;
  const neutralPh = -Math.log10(Math.sqrt(Kw));
  return {
    ok: true,
    temperature: t,
    Kw,
    neutralPh,
    condition: `纯水 / 稀溶液，${t} ℃`,
    source: T._source,
    note: rec.note,
    caveat: '水的电离是吸热过程，升温 Kw 增大 —— 所以「中性」的 pH 不是永远等于 7',
    reason: `${t} ℃ 时 Kw = ${Kw.toExponential(2)}，中性 pH = ${neutralPh.toFixed(2)}`,
  };
}

export function auditFacts() {
  const F = factsCtx();
  const problems = [];
  const files = [
    ['atomic_mass', '相对原子质量'],
    ['atomic_radius', '原子半径'],
    ['activity_order', '活动性顺序'],
    ['solubility', '溶解性'],
    ['indicators', '指示剂'],
    ['melting_point', '熔沸点'],
    ['ionization_constant', '电离常数'],
    ['solubility_product', '溶度积'],
    ['water_ion_product', '水的离子积'],
  ];

  for (const [key, label] of files) {
    const obj = F[key];
    if (!obj) { problems.push(`${label}：文件缺失`); continue; }
    /* 条件字段：不同文件用的键名不同（_condition / _radiusType / _range_note 等），
     * 所以检查「有没有任何一个 _ 开头的说明字段」，而不是死磕某一个键名。 */
    const meta = Object.keys(obj).filter(k => k.startsWith('_'));
    if (meta.length < 3) {
      problems.push(`${label}：元信息字段只有 ${meta.length} 个（${meta.join('/')}），至少要来源 + 条件 + 说明`);
    }
    if (!obj._source && !obj._electrode_source) {
      problems.push(`${label}：缺 _source`);
    }
    if (!obj._condition && !obj._radiusType && !obj._range_note) {
      problems.push(`${label}：缺条件字段（_condition / _radiusType / _range_note 至少一个）`);
    }
  }

  return {
    ok: problems.length === 0,
    problems,
    fileCount: Object.keys(F).filter(k => !k.startsWith('_') && k !== 'index').length,
    reason: problems.length === 0
      ? `事实层自检通过：${files.length} 个文件，条件/来源字段齐全`
      : `事实层自检发现 ${problems.length} 个问题：${problems.join('；')}`,
  };
}
