/**
 * 化学统一入口：一条链从「物质」走到「配平」
 *
 * ══ 四层，每层都从下面一层算出来 ══
 *
 *   matter.mjs    物质由什么构成      物质 = 分子 | 原子 | 离子
 *        ↓
 *   atom.mjs      原子由什么构成      原子 = 原子核(质子+中子) + 核外电子
 *        ↓                             最外层电子数 → 化合价 → 离子
 *   naming.mjs    化学式 ←→ 名称      化合价 + 代数和为 0 → 化学式
 *        ↓
 *   equation.mjs  方程式配平          原子不可分 → 每种原子个数守恒
 *        ↓
 *   rsi.mjs       自己找缺口          课本里每个化学式都该能算，算不了就是缺口
 *
 * ══ 为什么这个顺序不能反 ══
 *
 *   先有 equation 再补 matter，配平就只是「外部检验规则」；
 *   先有 matter 再写 equation，配平是「原子不可分」这条义原的定理。
 *   定理能往下推，检验规则只能一条条加。
 */

export * as matter from './matter.mjs';
export * as atom from './atom.mjs';
export * as naming from './naming.mjs';
export * as equation from './equation.mjs';
export * as rsi from './rsi.mjs';

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { learnMatter, RELATIONS as MATTER_RELATIONS } from './matter.mjs';
import { learnAtom, RELATIONS as ATOM_RELATIONS, lanthanideValence, valenceScope, octetBoundFromShell } from './atom.mjs';
import { learnChapter } from './harvest.mjs';
import { rsiCycle } from './rsi.mjs';

/* 九下四模块：金属活动性顺序、溶解性表、复分解条件、pH。
 *
 *   这四个跟前面四层（matter/atom/naming/equation）性质不同：
 *   前面四层是**从课本正文抽**出来的（抽多少算多少，抽不到报缺），
 *   这四个是**静态规则**——一条序关系、一张 70 格表、三条判据、一条 pH 轴。
 *   课本给的就是完整的，没有「这册没讲」的问题，所以不参与 learnAll 的 ok 判据，
 *   也不进跨册 base（每册都能直接用）。
 *
 *   单独 import 是为了 index 能一处导出全部化学能力，
 *   调用方不用记模块名。 */
import {
  ACTIVITY_ORDER, ACTIVITY_SOURCE, activityIndex, activityCompare,
  canDisplaceHydrogen, canDisplaceMetal, canReactWithDiluteAcid,
  activityLevel, activitySeries,
} from './activity.mjs';
import {
  SOLUBILITY, SOLUBILITY_SOURCE, CATIONS, ANIONS,
  solubility, isPrecipitate, isSlightlySoluble, isVolatile, isWater, solubilityTable,
} from './solubility.mjs';
import {
  splitIonic, productCondition, canMetathesis, isAcidBaseSalt,
} from './metathesis.mjs';
import {
  phClass, phCompare, indicatorColor, phFromIndicatorColor, INDICATORS, readPhPaper,
} from './ph.mjs';

/* 必修1 第一章第三节：氧化还原反应。
 *
 *   性质跟九下四模块一样 —— **静态规则**，不从课本正文抽，
 *   所以不参与 learnAll 的 ok 判据。
 *   但它跟那四个有一个区别：它的地基是**化合价**，
 *   而化合价是 learnAll 从课本抽出来的（表4-2 + flow 原文）。
 *   也就是说 redox 模块「能用」，前提是那一层抽到了价 ——
 *   抽不到时 valenceInFormula 会报缺，不会瞎猜。 */
import {
  valenceInFormula, analyzeRedox, ROLE,
  COMMON_OXIDANTS, COMMON_REDUCTANTS, isCommonOxidant, isCommonReductant,
} from './redox.mjs';

/* 必修1 第一章第二节：离子反应。
 *
 *   这一块跟九下的复用最深 —— 「易溶于水」直接查溶解性表 70 格，
 *   「生成沉淀/气体/水」就是 metathesis.mjs 那三条判据。
 *   所以本模块真正新增的只有一件事：**拆谁不拆谁**。
 *
 *   静态规则，不进 ok 判据。 */
import {
  shouldSplit, isElectrolyte, ionize, ionCharge,
  ionPairCoexist, ionsCoexist, toIonicEquation,
  STRONG_ACIDS, STRONG_BASES, WEAK_ACIDS, WEAK_BASES, GASES, EXTRA_SOLUBLE_SALTS,
} from './ionic.mjs';

/* 必修1 第二章第三节：物质的量。
 *
 *   这一块跟前两个不一样 —— 氧化还原和离子反应是**判定**（是/不是、拆/不拆），
 *   物质的量是**换算**（n 是宏观与微观的桥，五个出入口）。
 *   所以它不产出「结论」，产出「数值」。
 *
 *   两条跟课本对齐的硬约束：
 *   ① 摩尔质量默认用**课本正文的整数近似**（Na 23、Cl₂ 71），
 *      不是附录Ⅵ 的 IUPAC 精确值（Na 22.98976928）。
 *      理由见 mole.mjs 头部：例题 1 的答案 0.25 是按 106 算的。
 *      要精确值就显式传 { precision: 'appendix' }。
 *   ② 气体摩尔体积**必须指定状态**，且拒绝非气体 ——
 *      课本第 4155 行：「气体摩尔体积的数值不是固定不变的，
 *      它取决于气体所处的温度和压强。」 */
import {
  NA, VM_STP, VM_25C,
  molarMassOf, molesFromMass, molesFromParticles, molesFromGasVolume, molesFromConcentration,
  massFromMoles, particlesFromMoles, gasVolumeFromMoles, concentrationFromMoles,
  dilute, ionCount, molesOfIon, particlesOfIon, stoich,
} from './mole.mjs';

/* 必修1 第四章 第二、三节：元素周期律 + 化学键。
 *
 *   这两块是**同一条链的两端**：
 *   周期律讲「原子结构怎么决定性质」，化学键讲「原子怎么结合成物质」。
 *   中间那条因果链是共用的 ——
 *
 *     电子层数 / 最外层电子数 → 原子半径 → 失/得电子能力 → 金属性/非金属性
 *                                                                  ↓
 *                                                    能不能成离子键
 *
 *   所以两个模块放在一起接：periodic.mjs 给「谁更活泼」，
 *   bond.mjs 用这个判「成什么键」。但实际实现里 bond 没直接调 metallicTrend ——
 *   因为判离子/共价只要「是不是金属 + 是不是非金属」这一步，
 *   再细的活泼性差异（K 比 Na 更活泼）不影响键型。
 *
 *   ── 两条数据约束 ──
 *   ① 主族清单做全 44 个（周期表结构有唯一权威全集，R-C30）
 *   ② 原子半径只做碱金属五个（课本图 4-7 就给了这些，其余报缺）
 */
import {
  positionOf, atomicRadius, metallicTrend,
  maxPositiveValence, minNegativeValence, valenceRuleCheck,
  MAIN_GROUP, GROUP_LABELS, ATOMIC_RADIUS, ATOMIC_RADIUS_SOURCE,
} from './periodic.mjs';
import {
  BOND, bondTypeIn, bondPolarity, isIonicCompound, isCovalentCompound,
  isMetal, isNonmetal, POLYATOMIC_IONS, CHEMICAL_BOND_CRITERIA,
} from './bond.mjs';
/* ── 事实层 + 校验层（2026-11-25 主人定）──
 *
 *   实测数据搬出义原层，进 ingest/facts/chem/：
 *     原子量、原子半径、活动性顺序、溶解性、指示剂、熔沸点
 *   每条都带 condition / source / uncertainty —— 化学的实测值几乎全部带条件，
 *   不存条件的数值换个场景就是错的。
 *
 *   校验层 verify.mjs 拿事实验义原，冲突时：
 *     事实可靠 → 义原标 disputed 报警，事实不改
 *     事实来自外部手册 → 先查事实
 *     两边都对但量的是两件事 → 标「两种尺子」，不算冲突
 */
import {
  factsCtx, _clearFactsCache, auditFacts,
  atomicMassOf, radiusOf, radiusCoverage,
  activityOrder, electrodePotentialOf,
  factSolubility, indicators, meltingPointOf,
  ionizationConstantOf, solubilityProductOf, waterIonProduct,
} from './facts.mjs';
import {
  verifyAll, verifyAtomicMass, verifyRadiusMonotonic, verifyValence,
  verifyBondType, verifyActivityVsPeriodic, DISPOSITION,
} from './verify.mjs';
/* ── 有机层（2026-11-25 补）──
 *
 *   必修2 第七章（表 7-2 官能团表）+ 选必3 第一~三章（同分异构、烃、烃的衍生物）。
 *
 *   跟无机最不一样的地方：无机「一个分子式对应一个物质」，
 *   有机「一个分子式对应多个物质」（C₅H₁₂ 有三个）。所以这层的核心
 *   不是「这个物质是什么」，是「这个分子式能是什么」。
 *
 *   能硬算的只有不饱和度 DoU = (2C+2+N−H−X)/2 —— 纯代数。
 *   同分异构体数目存表不硬算（碳链异构是组合数学，不是化学义原）。 */
import {
  FUNCTIONAL_GROUP, degreeOfUnsaturation, parseOrganicFormula,
  classifyOrganic, ALKANE_ISOMER_COUNT, alkaneIsomers,
  REACTION_TYPE, organicReactionType, carbonValenceCheck,
} from './organic.mjs';
/* ── 反应原理层（2026-11-25 补）──
 *
 *   选必1 全书。前面几层解决「是什么、怎么反应」，
 *   这一层解决「**反应到什么程度、快不快、往哪边走**」。
 *
 *   Ka / Kb / Ksp / Kw 全是**实测**，进事实层（ingest/facts/chem/）；
 *   这个文件里只有算法 —— 一个硬编码常数都没有。
 *   这是主人 09:14 定的规矩：实测数据和理论分开，理论拿实测校验。 */
import {
  hessLaw, NEUTRALIZATION_HEAT, reactionRate, activationEnergy,
  equilibriumDirection, equilibriumConstant,
  phOfWeakAcid, phOfWeakBase, hydrolysisConstant,
  precipitationCheck, solubilityFromKsp,
  cellType, electrodePolarity,
  KINETICS_SOURCE, KINETICS_CAPABILITIES,
} from './kinetics.mjs';
/* ── 物质结构层（2026-11-25 补）──
 *
 *   选必2 全书。atom.mjs 已解决「电子怎么排」，这一层解决
 *   「排完之后**分子长什么样、晶体长什么样**」。
 *
 *   电子排布 → 杂化 → 空间构型 → 分子间作用力 → 晶体类型 → 晶胞
 *   这是一条因果链，不是并列关系。 */
import {
  SUBSHELL_CAPACITY, shellCapacity, LIGAND_ELECTRONS,
  lonePairCount, hybridizationOf,
  CRYSTAL_TYPE, crystalTypeOf,
  HYDROGEN_BOND, canFormHydrogenBond,
  UNIT_CELL, atomsPerCell, crystalDensity,
  parseComplex,
  STRUCTURE_SOURCE, STRUCTURE_CAPABILITIES,
} from './structure.mjs';
import { CHEM_STRUCT_FNS } from './registry.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* 模块里的 key 是 camelCase（threeParticles），库里的 id 是 snake_case（chem_three_particles）。
 *   两边各用各的习惯没问题，但必须有一张显式映射 —— 靠字符串规则去猜
 *   （驼峰转下划线）会在 atomSmallest / atomIndivisible 这种同义不同名的地方猜错。
 *
 *   注意 atomSmallest 和 atomIndivisible 指向同一条：matter.mjs 和 atom.mjs
 *   各写了一次「原子不可分」。这不是两个知识，是同一条在两个层的入口 ——
 *   进库时合成了一条，这里如实映射，不硬造第二个 id。 */
const KEY_MAP = {
  threeParticles: 'chem_three_particles',
  microMacro: 'chem_micro_macro',
  moleculeSmallest: 'chem_molecule_smallest',
  atomSmallest: 'chem_atom_indivisible',
  atomIndivisible: 'chem_atom_indivisible',
  moleculeFromAtoms: 'chem_molecule_from_atoms',
  particlesMove: 'chem_particles_move',
  symbolMeans: 'chem_symbol_means',
  formulaMeans: 'chem_formula_means',
  valenceToFormula: 'chem_valence_to_formula',
  chargeEqual: 'chem_charge_equal',
  massApprox: 'chem_mass_approx',
  outerShell: 'chem_outer_shell',
  stableShell: 'chem_stable_shell',
};

/**
 * 对账：模块里声明的义原，符号系统里是不是都有。
 *
 * 为什么需要这一步：化学第一版只活在 lib/chem 的 RELATIONS 数组里 —— 能算，
 * 但在 sememes.json 里没有身份：查不到、挂不上 up、不进 world 索引。
 * 那就是「义原层要能算」的反面：算在，义原不在。
 *
 * 这个函数是那道闸：模块里有、库里没有 = 漏注册；库里有、模块里没有 = 库被手改过。
 * 两种都报，不静默。
 */
export function verifySememes(sememePath) {
  const P = sememePath || path.join(HERE, '..', '..', 'core', 'sememes.json');
  if (!fs.existsSync(P)) return { ok: false, reason: `找不到义原库 ${P}` };

  const E = JSON.parse(fs.readFileSync(P, 'utf8')).entries;
  const inLib = new Set(
    Object.keys(E).filter(k => k.startsWith('chem_')).map(k => k.split('|')[0]),
  );
  const mapped = new Set(Object.values(KEY_MAP));

  /* 模块里的义原：matter 9 条 + atom 5 条，其中「原子不可分」两边各写了一次，
   *   按 key 去重后是 13 条唯一义原（+ naming 的「名字读式」= 14 条进库）。 */
  const inModule = new Map();
  for (const r of [...MATTER_RELATIONS, ...ATOM_RELATIONS]) {
    if (!inModule.has(r.key)) inModule.set(r.key, r);
  }

  const missing = [...inModule.keys()]
    .filter(k => !KEY_MAP[k] || !inLib.has(KEY_MAP[k]));
  /* 对账范围只算**结构算子义原**（带 def 的）。
   *   纯概念（分子定义、粒子运动）和解释链（chem_why_*）本来就不在模块里 ——
   *   它们没有代码，只有知识。算成「库里有、模块没有」是把「不需要代码」
   *   误判成「漏了代码」，对账就会一直红着，最后被人关掉。 */
  const extra = [...inLib].filter((k) => {
    if (mapped.has(k) || k === 'chem_name_to_formula') return false;
    const key = Object.keys(E).find(x => x.startsWith(k + '|'));
    return !!E[key]?.def;
  });

  const rows = [];
  for (const [k, r] of inModule) {
    const id = KEY_MAP[k];
    const key = id ? Object.keys(E).find(x => x.startsWith(id + '|')) : null;
    const e = key ? E[key] : null;
    rows.push({
      key: k, name: r.name,
      inLib: !!e,
      hasDef: !!e?.def,
      hasUp: !!e?.up?.length,
      hasAnchors: !!e?.anchors?.length,
      calcFn: e?.def?.fn || null,
    });
  }

  return {
    ok: missing.length === 0 && extra.length === 0,
    moduleCount: inModule.size,
    libCount: inLib.size,
    missing, extra, rows,
    structFns: CHEM_STRUCT_FNS.length,
  };
}

/**
 * 把 naming 返回的 whyRef 指针，解成那条义原的 explain 块。
 *
 * 为什么要单独一个函数，不直接塞进 calc 的返回里：
 *   指针和内容是两件事。算的时候只需要知道「为什么有得查」，不需要读到正文；
 *   真有人问「为什么」，才来这里取。取不到就明说取不到 —— 不编一段理由顶上。
 *
 * 这个函数**不在计算路径上**（calcLaw / calcStruct 都不调它），
 *   它读的是知识文件，不参与任何数值运算。R-C25 的落点。
 *
 * @param {string} whyRef  形如 'chem_why_fe_valence|铁为什么有正二和正三价'
 * @returns {{ok:boolean, id?:string, zh?:string, chain?:string[], body?:string, stopsAt?:string, srcNote?:string, reason?:string}}
 */
export function explainWhy(whyRef, sememePath) {
  if (!whyRef) return { ok: false, reason: '没有 whyRef 指针 —— 这个价态没有解释链（单价元素或未收录）' };
  const P = sememePath || path.join(HERE, '..', '..', 'core', 'sememes.json');
  if (!fs.existsSync(P)) return { ok: false, reason: `找不到义原库 ${P}` };

  const E = JSON.parse(fs.readFileSync(P, 'utf8')).entries;
  const id = String(whyRef).split('|')[0];
  const key = Object.keys(E).find(k => k.split('|')[0] === id);
  if (!key) return { ok: false, reason: `义原库里没有 ${id}（指针悬空）` };

  const e = E[key];
  if (!e.explain?.body) return { ok: false, reason: `${id} 在库里，但没有 explain.body` };

  return {
    ok: true,
    id,
    zh: key.split('|')[1],
    chain: e.explain.chain || [],
    body: e.explain.body,
    stopsAt: e.explain.stops_at,
    srcNote: e.explain.src_note,
  };
}

/**
 * 一次学完整本课本。
 *
 * @param {string} layoutText  pdftotext -layout 抽出的全文
 * @param {{base?: object}} opts  base = 前面几册的 learnAll 结果（跨册累积）
 * @returns 四层的学习结果 + RSI 缺口报告
 */
export function learnAll(layoutText, { base = null, stage = 'junior', rawText = null } = {}) {
  /* 跨册累积：七册是一个库。第二册起传 base = 上一册的 learnAll 返回，
   *   义原关系、相对原子质量表都从 base 继承，不每册从零重建。
   *   不传 base 就是单册模式。 */
  const M = learnMatter(layoutText, { base: base?.matter });
  const A = learnAtom(layoutText, { base: base?.atom, stage });
  const E = learnChapter(layoutText);
  const R = rsiCycle(layoutText, { base, stage, rawText });

  const layers = [
    { name: '物质构成', module: 'matter.mjs',
      relations: M.stats.relationsFound, total: M.stats.relationsTotal,
      ok: M.stats.relationsFound === M.stats.relationsTotal },
    { name: '原子结构', module: 'atom.mjs',
      relations: A.stats.relationsFound, total: A.stats.relationsTotal,
      ok: A.stats.relationsFound === A.stats.relationsTotal },
    { name: '化学式', module: 'naming.mjs',
      relations: null, total: null,
      ok: true },
    { name: '方程式', module: 'equation.mjs',
      relations: null, total: null,
      ok: true },
  ];

  const V = verifySememes();

  /* 九下四模块的能力摘要 —— 只报「有什么」，数据在各自模块里，不重复搬。
   *   不进 ok 判据：它们是静态规则，不是从这册正文抽出来的，
   *   拿「这册有没有讲到」去卡它没有意义。 */
  const junior3 = {
    activity: { order: ACTIVITY_ORDER, count: ACTIVITY_ORDER.length, source: ACTIVITY_SOURCE },
    solubility: {
      cations: CATIONS.length, anions: ANIONS.length,
      cells: CATIONS.length * ANIONS.length,
      filled: Object.values(SOLUBILITY).reduce((n, row) => n + Object.keys(row).length, 0),
      source: SOLUBILITY_SOURCE,
    },
    metathesis: { conditions: ['沉淀', '气体', '水'], source: '人教版化学九下 第十一单元 课题1（复分解反应发生的条件）' },
    ph: { range: [0, 14], indicators: Object.keys(INDICATORS), source: '人教版化学九下 第十单元 课题1/课题2' },
  };

  /* 必修1 氧化还原的能力摘要。
   *   跟 junior3 一样是静态规则，不进 ok 判据。
   *   但这里多报一项 valenceSource —— 因为 redox 能不能用，
   *   取决于上面 R（rsi）抽到了多少元素的化合价。 */
  const senior1 = {
    redox: {
      layers: ['得氧失氧（宏观）', '化合价升降（宏观）', '电子转移（微观）'],
      roleTable: ROLE,
      commonOxidants: COMMON_OXIDANTS,
      commonReductants: COMMON_REDUCTANTS,
      valenceSource: {
        elements: R.stats.elements,
        note: '化合价从表4-2 + flow 原文抽；抽不到的 valenceInFormula 会报缺，不猜',
      },
      source: '人教版化学必修1 第一章 第三节 氧化还原反应',
    },
    periodic: {
      chain: [
        '电子层数增多 / 最外层电子数减少',
        '→ 原子半径增大 / 减小',
        '→ 原子核对最外层电子引力减弱 / 增强',
        '→ 失电子能力增强 / 减弱',
        '→ 金属性增强 / 减弱',
      ],
      trends: {
        sameGroup: '从上到下：电子层数增多 → 半径增大 → 金属性增强（第 7336-7339 行）',
        samePeriod: '从左到右：核电荷增加、层数不变 → 半径减小 → 金属性减弱（第 8585-8592 行）',
      },
      valenceRule: '主族最高正价 = 族序数；非金属 |正价| + |负价| = 8（第 8477-8497 行，**只做自检，不反推**）',
      mainGroupCount: Object.keys(MAIN_GROUP).length,
      radiusSource: ATOMIC_RADIUS_SOURCE,
      note: '跨主族跨周期（如 Na vs Fe）课本没给判据，报缺',
      source: '人教版化学必修1 第四章 第二节 元素周期律',
    },
    facts: {
      layer: '事实层（ingest/facts/chem/）—— 只记实测，不记推导',
      rule: '每条数据必须带 condition + source + uncertainty；没有条件的数据视为无效',
      why: '化学的实测值几乎全部条件依赖：金属半径 vs 共价半径差 20%，20℃ vs 80℃ 溶解度差几倍',
      files: [
        'atomic_mass.json      相对原子质量（104 个，IUPAC 2009，10 个是区间）',
        'atomic_radius.json    原子半径（5 个，金属半径，固态）',
        'activity_order.json   活动性顺序（15 个，标准电极电势）',
        'solubility.json       溶解性表（70 格，室温）',
        'indicators.json       指示剂变色范围（2 个）',
        'melting_point.json    熔沸点（10 个，外部手册不是课本）',
      ],
      sourceTiers: {
        课本原文: '权威，冲突时义原让步',
        外部手册: '冲突时先查事实',
        derived: '从反应推的，不是测的（如 H⁺ 行的 OH⁻ 格）',
      },
      source: 'ingest/facts/chem/index.json',
    },
    organic: {
      what: '有机化合物 —— 官能团、同分异构、反应类型',
      source: '必修2 第七章（表 7-2）+ 选必3 第一~三章',
      why: '无机一个分子式对一个物质；有机一个分子式对多个物质（C5H12 有三个），核心是「这个分子式能是什么」',
      computable: [
        'degreeOfUnsaturation(分子式)   DoU = (2C+2+N−H−X)/2，纯代数',
        'classifyOrganic(结构简式)       从片段判官能团（判序：长优先，COOH 不会被判成醇）',
        'organicReactionType({反应物,产物,产物种类数})  看 DoU 变化 + 产物种类，不看反应名字',
        'carbonValenceCheck(分子式)      碳的四价约束（剩余键数必须为偶）',
      ],
      notComputable: [
        'alkaneIsomers(n)  同分异构体数目只存表（C1~C10），不硬算 —— 碳链异构是组合数学（Pólya 计数），不是化学义原',
      ],
      functionalGroups: '烷烃(无) / 烯烃(C=C) / 炔烃(C#C) / 卤代烃(-X) / 醇(-OH) / 醛(-CHO) / 羧酸(-COOH) / 酯(-COO-)',
      caveats: [
        'DoU 只说明有几个不饱和单元，不区分双键和环 —— 苯的 DoU=4 可能是三双键+一环，也可能是四双键链',
        '官能团识别是字符串匹配不是结构解析，多官能团报「检出多个」不硬选一个',
        '同分异构体数目只算碳链异构，不含位置异构、官能团异构、立体异构',
      ],
    },
    kinetics: {
      what: '反应原理 —— 热化学、速率、平衡、电离、沉淀、电化学',
      source: '选必1 全书（热化学/速率与平衡/水溶液离子平衡/电化学）',
      why: '前面几层解决「是什么、怎么反应」，这一层解决「反应到什么程度、快不快、往哪边走」',
      computable: [
        'hessLaw(steps)                   盖斯定律加和（反写变号、乘系数同乘由程序处理）',
        'reactionRate({dc,dt,nu,species})  v = Δc/(ν·Δt)',
        'activationEnergy({k1,T1,k2,T2})  Arrhenius 两点法求 Ea（温度必须开尔文）',
        'equilibriumDirection({K,Q})      Q vs K 判正/逆/平衡',
        'equilibriumConstant({products,reactants})  从平衡浓度算 K',
        'phOfWeakAcid({c,formula})        精确解一元二次方程，不用近似',
        'phOfWeakBase({c,formula})        弱碱 pOH/pH',
        'hydrolysisConstant({acid|base})  Kh = Kw/Ka，「越弱越水解」是公式推论',
        'precipitationCheck({formula,concentrations})  Q vs Ksp 判沉淀',
        'solubilityFromKsp({formula})     由 Ksp 反算纯水溶解度',
        'cellType({externalPower,spontaneousRedox})   原电池/电解池',
        'electrodePolarity({anodeCandidate,cathodeCandidate,activityOrder})  判正负极',
      ],
      notComputable: [
        'Ka / Kb / Ksp / Kw / ΔH°f / E° 全是**实测**，从事实层读，义原层不硬编码',
        '标准电极电势 E° 课本附录未收，事实层没有 → 判正负极只能用金属活动性（带「两种尺子」caveat）',
      ],
      factsUsed: ['ionization_constant', 'solubility_product', 'water_ion_product'],
      caveats: [
        '盖斯定律反写要变号、乘系数要同乘 —— 错一个结果就错，而且错得很像对的（数量级对，符号/倍数错）',
        '弱酸 pH 用精确解不用近似：近似（pH≈−½lg(Ka·c)）要求 c/Ka ≥ 500，1e-4 mol/L 醋酸时差 0.09',
        '中性 pH 不是永远等于 7：Kw 随温度变，100 ℃ 时中性 pH ≈ 6.13',
        '不同类型不能直接比 Ksp（AgCl 是 AB 型要开方，Ag₂S 是 A₂B 型要开三次方）—— 要换成溶解度 s 再比',
        '活动性判正负极 vs 电极电势判正负极是两种尺子：Li 活动性最强但 E° 比 K 还负（水合能大），两个都对',
      ],
    },
    structure: {
      what: '物质结构与性质 —— 杂化、VSEPR、晶体、晶胞、配合物',
      source: '选必2 全书（原子结构/分子结构/晶体结构）',
      why: 'atom 解决「电子怎么排」，这一层解决「分子长什么样、晶体长什么样」—— 电子排布→杂化→构型→作用力→晶体→晶胞是一条因果链',
      computable: [
        'shellCapacity(n)                 第 n 能层 2n² 个电子（s2 p6 d10 f14）',
        'lonePairCount({center,ligands,charge})  孤对 = (a−x·b)/2，阴离子加电荷阳离子减',
        'hybridizationOf({center,ligands,charge})  价层电子对数 → sp/sp2/sp3 + 构型 + 键角',
        'crystalTypeOf(化学式)             按微粒+作用力判晶体类型（判据不是查表）',
        'canFormHydrogenBond(结构简式)     判能不能形成氢键（X—H，X 限 N/O/F）',
        'atomsPerCell({corners,edges,faces,inside})  顶点1/8 棱1/4 面心1/2 体内1',
        'crystalDensity({n,M,a_pm})        ρ = n·M/(N_A·a³)',
        'parseComplex(配合物化学式)         中心离子/配体/配位数/配位原子',
      ],
      notComputable: [
        '具体物质实际是哪种晶体 —— 要看 X 射线衍射实验，这里只给判据',
        '分子内氢键 vs 分子间氢键 —— 要看几何位置，字符串判不了（邻硝基苯酚 vs 对位）',
        'EDTA 这类多齿配体的配位数 —— 一个配体占多个配位数，中学不要求',
      ],
      caveats: [
        '**VSEPR 电子对构型 ≠ 分子空间构型**：H₂O 电子对是正四面体，分子是 V 形（2 对孤对看不见）',
        '**键角不是理想角**：孤对排斥大，CH₄ 109°28′ → NH₃ 107° → H₂O 104.5°',
        '**配位数 ≠ 配体数**：中学配体都是单齿所以相等；EDTA 一个配体占 6 个配位数',
        '**CN⁻ 是碳配位不是氮配位**：C 端有孤对，虽然 N 电负性更大',
        '**晶体判据有例外**：AlCl₃/BeCl₂ 按组成是离子晶体但实际是共价（阳离子极化）；石墨是混合型（层内共价+层间范德华）塞不进四分类',
        '**晶胞密度 a 必须用 pm**：1 pm = 1e-10 cm，直接当代进去差 10³⁰ 倍',
      ],
    },
    verify: {
      what: '拿事实层验义原层，冲突时事实不变、义原受质疑报警',
      checks: [
        'atomicMass          义原的课本整数近似 vs 事实层精确值（差 ≤ 0.5 算纯取整）',
        'radiusMonotonic     义原「同主族半径递增」 vs 事实层 5 个碱金属数值',
        'valence             义原算的最高正价 vs 课本归纳的 valenceBySym（带 inferred:true）',
        'bondType            义原判的键型 vs 事实层熔沸点',
        'activityVsPeriodic  活动性顺序 vs 周期律（只比同周期，同主族是两种尺子）',
      ],
      dispositions: {
        DOUBT_SEMEME: '事实可靠 → 义原标 disputed 报警，事实不改',
        DOUBT_FACT: '事实来自外部手册 → 先查事实',
        TWO_YARDSTICKS: '两边都对但量的不是同一件事 → 标注，不算冲突',
      },
      coverageGapNote: 'valenceBySym 带 inferred:true，是从课本化合物反推的 —— 「课本表里没有」≠「化学上不存在」，记 coverageGap 不算冲突（O 的 +2、Br/I 的 +7 就是这样）',
      source: 'lib/chem/verify.mjs',
    },
    bond: {
      definitions: {
        chemicalBond: '相邻的原子之间强烈的相互作用（第 8956-8959 行）',
        ionicBond: '带相反电荷离子之间的相互作用（第 8785-8788 行）',
        covalentBond: '原子间通过共用电子对所形成的相互作用（第 8853-8854 行）',
      },
      polarityRule: '两端同种原子 → 非极性；不同种原子 → 极性（第 8944-8955 行）',
      ionicRule: '通常活泼金属与活泼非金属形成离子化合物（第 8801-8805 行）',
      caveat: '离子化合物里**可以同时有共价键** —— NaOH、ZnSO₄ 都是（第 8797-8799 行）',
      exceptions: 'AlCl₃/BeCl₂/SnCl₄ 等由金属+非金属组成但是共价化合物，报缺不硬判',
      source: '人教版化学必修1 第四章 第三节 化学键',
    },
    mole: {
      formulas: [
        'n = N / N_A        粒子数 → 物质的量（第 3890-3893 行）',
        'n = m / M          质量   → 物质的量（第 4034-4037 行）',
        'V_m = V / n        气体体积 ↔ 物质的量（第 4137-4140 行）',
        'c_B = n_B / V      溶液浓度 ↔ 物质的量（第 4176-4177 行）',
        'c(浓)·V(浓) = c(稀)·V(稀)   稀释前后 n 守恒（第 4328 行）',
      ],
      constants: { NA, VM_STP, VM_25C },
      precisionNote: '摩尔质量默认取课本正文整数近似（Na 23 / Cl₂ 71）；附录Ⅵ IUPAC 精确值需显式 { precision: "appendix" }',
      guards: [
        '气体摩尔体积只对气体成立，非气体报缺',
        'V_m 随温压变，必须指定状态（stp / 25C / 自定义 Vm）',
        '物质的量浓度的 V 是**溶液**体积，不是溶剂体积（第 4174 行）',
      ],
      source: '人教版化学必修1 第二章 第三节 物质的量',
    },
    ionic: {
      rule: '易溶于水且易电离的物质写离子形式；难溶物、气体、水写化学式',
      conditions: ['沉淀', '气体', '水'],
      strongAcids: STRONG_ACIDS,
      strongBases: STRONG_BASES,
      reuses: ['溶解性表 70 格（九下）', 'canMetathesis 三条件（九下）'],
      source: '人教版化学必修1 第一章 第二节 离子反应',
    },
  };

  return {
    ok: layers.every(l => l.ok) && R.stats.failed === 0 && V.ok,
    layers,
    matter: M,
    atom: A,
    equation: E,
    rsi: R,
    junior3,
    senior1,
    sememes: V,
    summary: {
      relations: M.stats.relationsFound + A.stats.relationsFound,
      relationsTotal: M.stats.relationsTotal + A.stats.relationsTotal,
      elements: R.stats.elements,
      formulasProbed: R.stats.formulas,
      formulasSolved: R.stats.solved,
      gaps: R.stats.failed,
      sememesInLib: V.libCount,
      sememesMissing: V.missing.length,
      structFns: V.structFns,
    },
  };
}

/** 一句话说明每层能算什么 —— 给调用方看的 */
export const CAPABILITIES = {
  matter: [
    'classifyMatter(化学式) → 由分子/原子/离子构成',
    'moleculeAtoms(化学式) → 一个分子由几个原子构成',
    'symbolMeaning(元素符号) → 宏观/微观双重含义',
    'formulaFromValence(正价, 负价) → 化学式（课本例题算法）',
  ],
  atom: [
    'harvestAtomShells(全文) → 18 个元素的电子层分布',
    'aufbauShells(元素或Z) → 任意元素的电子层分布（构造原理 + 20 条例外，全 118 号）',
    'valenceScope(元素) → 八隅体常态范围管不管得到（先判学科边界；50 主族管得到，68 非主族管不到）',
    'lanthanideValence(元素) → 镧系 15 个元素的化合价，从 4f 电子数算（基准 +3，变价看 4f⁰/4f⁷/4f¹⁴；Pr 报疑）',
    'octetBoundFromShell(元素) → 八隅体给的常态范围（不是化合价，只能报疑）',
    'reconcileValence(壳层, 价表) → 表4-2 的价态 vs 八隅体常态范围对账（同源检查，界外只报疑）',
    'ionFromShell(元素) → 离子及质子/电子数',
    'formulaMicro(化学式) → 质子总数、相对分子质量',
  ],
  equation: [
    'parseEquation(式子) → 左右两边',
    'checkBalance(式子) → 是否配平',
    'solveBalance(式子) → 自动配平',
    'stoichiometry(式子) → 质量关系',
  ],
  rsi: [
    'rsiCycle(全文) → 探测集 + 缺口报告',
    'inferValenceFromFormulas(化学式集) → 从代数和反推化合价',
  ],
  junior3: [
    'canDisplaceHydrogen(金属) → 能否置换出酸中的氢（依据 2）',
    'canDisplaceMetal(金属A, 金属B) → A 能否把 B 从盐溶液置换出来（依据 3）',
    'activityCompare(A, B) → 活动性强弱',
    'solubility(阳离子, 阴离子) → 溶/不/微/溶、挥/—（附录Ⅰ 70 格）',
    'canMetathesis(化合物1, 化合物2) → 能否发生复分解（沉淀/气体/水三条件）',
    'splitIonic(化学式) → 阳离子 + 阴离子（电荷由电中性算）',
    'phClass(pH) → 酸性/中性/碱性',
    'indicatorColor(指示剂, pH) → 石蕊/酚酞的颜色',
    'phFromIndicatorColor(指示剂, 颜色) → 反推酸碱性（无色档给候选不硬判）',
  ],
  redox: [
    'valenceInFormula(化学式, 元素) → 该元素在式中的价（多价返回数组，混合价态给候选）',
    'analyzeRedox(化学方程式) → 是否氧化还原 + 变价明细 + 氧化剂/还原剂 + 电子数自检',
    'ROLE → 课本那张四行对照表（电子/化合价/本身/反应）',
    'isCommonOxidant / isCommonReductant → 课本举例的常用清单（只做速认，不做判定）',
  ],
  periodic: [
    'positionOf(元素符号) → 周期、族、最外层电子数（副族族序数报缺，不猜）',
    'atomicRadius(元素符号) → 原子半径 nm（课本只有碱金属五个，其余报缺）',
    'metallicTrend(元素A, 元素B) → 金属性递变 + **每一步推导链**（同主族/同周期；跨区报缺）',
    'maxPositiveValence(元素符号) → 最高正价（= 族序数；F 无正价、O 特殊说明）',
    'minNegativeValence(元素符号) → 最低负价（= 最外层 − 8）',
    'valenceRuleCheck(元素符号) → |正价| + |负价| 是否 = 8（自检用，不反推）',
    'MAIN_GROUP → 44 个主族元素的族归属',
  ],
  facts: [
    'factsCtx() → 事实层全部数据（6 个文件 + index）',
    'auditFacts() → 自检：每条数据有没有带 condition/source/uncertainty',
    'atomicMassOf(元素) → 相对原子质量（区间元素返回 range + 中点 + isRange）',
    'radiusOf(元素) → 原子半径，**带半径类型和条件**（金属半径/固态）',
    'radiusCoverage() → 课本覆盖了半径的元素清单（5 个）',
    'activityOrder() → 活动性顺序 + 条件 + 「为什么没有 Li」的说明',
    'electrodePotentialOf(元素) → 标准电极电势 E°',
    'factSolubility() → 溶解性表 70 格 + 温度条件（义原层的 solubilityTable() 是展开版）',
    'indicators() → 指示剂颜色 + 变色区间',
    'meltingPointOf(化学式) → 熔沸点 + 键型判据',
  ],
  verify: [
    'verifyAll(impls) → 跑全部 5 类校验，返回 conflicts（每条带 disposition）',
    'verifyAtomicMass(课本整数表) → 验义原的取整是否只是取整',
    'verifyRadiusMonotonic() → 验义原「同主族半径递增」与事实数值是否一致',
    'verifyValence(maxPosFn, chemCtxFn) → 验化合价，区分「覆盖缺失」和「真矛盾」',
    'verifyBondType(bondTypeInFn) → 验键型判定与熔沸点是否一致',
    'verifyActivityVsPeriodic(metallicTrendFn) → 验活动性顺序与周期律（只比同周期）',
    'DISPOSITION → 三种处置：DOUBT_SEMEME / DOUBT_FACT / TWO_YARDSTICKS',
  ],
  organic: [
    'FUNCTIONAL_GROUP → 八类有机化合物的官能团表（必修2 表 7-2）',
    'degreeOfUnsaturation(分子式) → 不饱和度 DoU = (2C+2+N−H−X)/2（能区分饱和/双键/三键/环）',
    'parseOrganicFormula(分子式) → 解析 C/H/O/N/X 个数（重复单元括号报缺）',
    'classifyOrganic(结构简式) → 判官能团和类别（判序长优先；多官能团报「检出多个」）',
    'ALKANE_ISOMER_COUNT / alkaneIsomers(碳数) → 烷烃碳链异构体数目（C1~C10，超出报缺）',
    'REACTION_TYPE → 四类基本有机反应（加成/取代/消去/加聚）的判据',
    'organicReactionType({reactant,product,productKinds}) → 按 DoU 变化 + 产物种类判反应类型',
    'carbonValenceCheck(分子式) → 碳的四价约束（剩余键数为奇即不合法）',
  ],
  kinetics: [
    'hessLaw(steps) → 盖斯定律加和（反写变号、乘系数同乘由程序处理，不手填总和）',
    'NEUTRALIZATION_HEAT → 中和热 −57.3 kJ/mol（实测值，带 25 ℃ 条件）',
    'reactionRate({dc,dt,nu,species}) → v = Δc/(ν·Δt)',
    'activationEnergy({k1,T1,k2,T2}) → Arrhenius 两点法求 Ea（传摄氏会报错并提示）',
    'equilibriumDirection({K,Q}) → Q vs K 判正/逆/平衡',
    'equilibriumConstant({products,reactants}) → 从平衡浓度算 K（纯固纯液不进表达式）',
    'phOfWeakAcid({c,formula|Ka}) → 精确解一元二次方程（近似在 c/Ka<500 时失效）',
    'phOfWeakBase({c,formula|Kb}) → 弱碱 pOH/pH',
    'hydrolysisConstant({acid|base}) → 共轭离子水解常数 Kh = Kw/Ka（越弱越水解是公式推论）',
    'precipitationCheck({formula,concentrations}) → Q vs Ksp 判沉淀（指数是计量数，OH⁻ 要平方/立方）',
    'solubilityFromKsp({formula}) → 由 Ksp 反算纯水溶解度',
    'cellType({externalPower,spontaneousRedox}) → 原电池/电解池（唯一硬判据是有没有外接电源）',
    'electrodePolarity({anodeCandidate,cathodeCandidate,activityOrder}) → 用金属活动性判正负极（带「两种尺子」caveat）',
  ],
  structure: [
    'SUBSHELL_CAPACITY / shellCapacity(n) → 能级容纳 s2/p6/d10/f14、第 n 层 2n²',
    'lonePairCount({center,ligands,charge}) → 孤对电子数 (a−x·b)/2',
    'hybridizationOf({center,ligands,charge}) → 杂化 + VSEPR 构型 + 分子实际构型 + 实际键角',
    'CRYSTAL_TYPE → 四类晶体（构成微粒/作用力/性质/例子）',
    'crystalTypeOf(化学式) → 判晶体类型（金属+非金属→离子；全非金属→分子；带例外提示）',
    'HYDROGEN_BOND → 氢键 X—H···Y（X/Y 限 N/O/F）+ 三个反常后果',
    'canFormHydrogenBond(结构简式) → 判能不能形成氢键（三种写法都认：—OH / HO— / H2O）',
    'UNIT_CELL → 简单/体心/面心立方的原子数、配位数、空间利用率',
    'atomsPerCell({corners,edges,faces,inside}) → 顶点1/8 棱1/4 面心1/2 体内1',
    'crystalDensity({n,M,a_pm}) → ρ = n·M/(N_A·a³)（a 用 pm）',
    'parseComplex(配合物) → 中心离子/配体/配位数/配位原子（CN⁻ 是 C 配位）',
  ],
  bond: [
    'bondTypeIn(化学式) → 这个物质里有哪些键（离子键 / 极性 / 非极性）+ 各自理由',
    'bondPolarity(原子A, 原子B) → 极性还是非极性（只看两端是否同种原子）',
    'isIonicCompound / isCovalentCompound(化学式) → 化合物类型',
    'isMetal / isNonmetal(元素符号) → 是不是金属（B 按非金属处理）',
    'POLYATOMIC_IONS → 多原子离子团（内部必有共价键）',
    'CHEMICAL_BOND_CRITERIA → 化学键定义的三要素（相邻/原子之间/强烈）',
  ],
  mole: [
    'molarMassOf(化学式, {precision}) → 摩尔质量（默认课本正文整数近似；precision:"appendix" 取附录Ⅵ 精确值）',
    'molesFromMass / massFromMoles → n = m/M 及反向',
    'molesFromParticles / particlesFromMoles → n = N/N_A 及反向',
    'molesFromGasVolume / gasVolumeFromMoles → n = V/V_m 及反向（必须指定状态，非气体报缺）',
    'molesFromConcentration / concentrationFromMoles → n = c·V(溶液) 及反向',
    'dilute({c1,V1,c2,V2}) → 稀释定律，给三求一',
    'ionCount / molesOfIon / particlesOfIon → 一个化学式里某元素的个数、物质的量、粒子数',
    'stoich(方程式, 已知物, 待求物, n) → 系数比换算（第 5743-5744 行）',
    'NA / VM_STP / VM_25C → 三个常量',
  ],
  ionic: [
    'shouldSplit(化学式) → 离子方程式里拆不拆（强酸/强碱/可溶盐拆；难溶/气体/水/弱电解质/氧化物/单质不拆）',
    'isElectrolyte(化学式) → 是不是电解质（单质必不是；酸碱盐必是；氧化物报缺）',
    'ionize(化学式) → 电离方程式（NaCl = Na⁺ + Cl⁻）',
    'ionCharge(离子符号) → 电荷（认不出返回 null，不返回 0）',
    'ionPairCoexist(离子A, 离子B) → 两个离子能否大量共存',
    'ionsCoexist([离子...]) → 一组离子能否大量共存 + 冲突明细',
    'toIonicEquation(化学方程式) → 离子方程式（四步法）+ 消去的旁观离子 + 电荷自检',
  ],
};

/* ══════════════════════════════════════════════════════════
 * 九下四模块统一出口
 *
 *   调用方从 index 拿全部化学能力，不用记「哪个函数在哪个文件」。
 *   显式列出而不写 export *，是为了让「这个库里到底有什么」一眼可数。
 * ══════════════════════════════════════════════════════════ */

export {
  // 金属活动性顺序
  ACTIVITY_ORDER, ACTIVITY_SOURCE, activityIndex, activityCompare,
  canDisplaceHydrogen, canDisplaceMetal, canReactWithDiluteAcid,
  activityLevel, activitySeries,
  // 溶解性表
  SOLUBILITY, SOLUBILITY_SOURCE, CATIONS, ANIONS,
  solubility, isPrecipitate, isSlightlySoluble, isVolatile, isWater, solubilityTable,
  // 复分解条件
  splitIonic, productCondition, canMetathesis, isAcidBaseSalt,
  // pH 与指示剂
  phClass, phCompare, indicatorColor, phFromIndicatorColor, INDICATORS, readPhPaper,
  // 氧化还原（必修1）
  valenceInFormula, analyzeRedox, ROLE,
  COMMON_OXIDANTS, COMMON_REDUCTANTS, isCommonOxidant, isCommonReductant,
  // 离子反应（必修1）
  shouldSplit, isElectrolyte, ionize, ionCharge,
  ionPairCoexist, ionsCoexist, toIonicEquation,
  STRONG_ACIDS, STRONG_BASES, WEAK_ACIDS, WEAK_BASES, GASES, EXTRA_SOLUBLE_SALTS,
  // 物质的量（必修1）
  NA, VM_STP, VM_25C,
  molarMassOf, molesFromMass, molesFromParticles, molesFromGasVolume, molesFromConcentration,
  massFromMoles, particlesFromMoles, gasVolumeFromMoles, concentrationFromMoles,
  dilute, ionCount, molesOfIon, particlesOfIon, stoich,
  // 元素周期律（必修1）
  positionOf, atomicRadius, metallicTrend,
  maxPositiveValence, minNegativeValence, valenceRuleCheck,
  MAIN_GROUP, GROUP_LABELS, ATOMIC_RADIUS, ATOMIC_RADIUS_SOURCE,
  // 镧系价态法则（2026-11-25）：规律不在最外层，在 4f
  lanthanideValence, valenceScope, octetBoundFromShell,
  // 化学键（必修1）
  BOND, bondTypeIn, bondPolarity, isIonicCompound, isCovalentCompound,
  isMetal, isNonmetal, POLYATOMIC_IONS, CHEMICAL_BOND_CRITERIA,
  // 事实层（实测数据，2026-11-25）
  factsCtx, auditFacts, atomicMassOf, radiusOf, radiusCoverage,
  activityOrder, electrodePotentialOf, factSolubility, indicators, meltingPointOf,
  // 校验层（义原 vs 事实）
  verifyAll, verifyAtomicMass, verifyRadiusMonotonic, verifyValence,
  verifyBondType, verifyActivityVsPeriodic, DISPOSITION,
  // 有机层（必修2 + 选必3，2026-11-25）
  FUNCTIONAL_GROUP, degreeOfUnsaturation, parseOrganicFormula,
  classifyOrganic, ALKANE_ISOMER_COUNT, alkaneIsomers,
  REACTION_TYPE, organicReactionType, carbonValenceCheck,
  // 反应原理层（选必1，2026-11-25）
  hessLaw, NEUTRALIZATION_HEAT, reactionRate, activationEnergy,
  equilibriumDirection, equilibriumConstant,
  phOfWeakAcid, phOfWeakBase, hydrolysisConstant,
  precipitationCheck, solubilityFromKsp,
  cellType, electrodePolarity,
  KINETICS_SOURCE, KINETICS_CAPABILITIES,
  // 事实层新增（选必1 附录Ⅱ/Ⅲ + 表3-1）
  ionizationConstantOf, solubilityProductOf, waterIonProduct,
  // 物质结构层（选必2，2026-11-25）
  SUBSHELL_CAPACITY, shellCapacity, LIGAND_ELECTRONS,
  lonePairCount, hybridizationOf,
  CRYSTAL_TYPE, crystalTypeOf,
  HYDROGEN_BOND, canFormHydrogenBond,
  UNIT_CELL, atomsPerCell, crystalDensity,
  parseComplex, STRUCTURE_SOURCE, STRUCTURE_CAPABILITIES,
};
