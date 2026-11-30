// 物理事实层测试 · 必修3 第十章 静电场中的能量
import * as M from './phys_g1_u10.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';
const Q4K = '对象,依据,要点,注意';

const ALL_TRAPS = [...M.TRAPS_ENERGY, ...M.TRAPS_POTENTIAL, ...M.TRAPS_APPLY];

const lf = (q, layer, kq, kj, kb) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 字段集`);
  eq(r && r['层'], layer, `layerOf(${q}) 层`);
  for (const k of kq) has(r && r['核心问题'], k, `layerOf(${q}).核心问题`);
  for (const k of kj) has(r && r['判据'], k, `layerOf(${q}).判据`);
  for (const k of kb) has(r && r['边界'], k, `layerOf(${q}).边界`);
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 未命中字段集`);
  for (const f of ['层', '核心问题', '判据', '边界']) eq(r && r[f], null, `layerOf(${q}).${f} null`);
  has(r && r['说明'], hintSub, `layerOf(${q}).说明`);
};
const objOf = (name, fields, kws) => {
  const o = M[name];
  ok(o != null, `${name} 存在`);
  eq(keysOf(o), fields, `${name} 字段集`);
  const filled = (x) => (typeof x === 'string' ? x.length > 0 : Array.isArray(x) ? x.length > 0 : typeof x === 'number');
  for (const f of fields.split(',')) ok(filled(o && o[f]), `${name}.${f} 非空`);
  for (const [f, k] of kws) has(o && o[f], k, `${name}.${f} 含 ${k}`);
};
const fnObj = (fn, q, fields, kws) => {
  const r = M[fn](q);
  eq(keysOf(r), fields, `${fn}(${q}) 字段集`);
  const filled = (x) => (typeof x === 'string' ? x.length > 0 : Array.isArray(x) ? x.length > 0 : typeof x === 'number');
  for (const f of fields.split(',')) ok(filled(r && r[f]), `${fn}(${q}).${f} 非空`);
  for (const [f, k] of kws) has(r && r[f], k, `${fn}(${q}).${f} 含 ${k}`);
  return r;
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), fields + ',说明', `${fn}(${q}) 未命中字段集`);
  for (const f of fields.split(',')) eq(r && r[f], null, `${fn}(${q}).${f} null`);
  has(r && r['说明'], hintSub, `${fn}(${q}).说明`);
};
const fnNull = (fn) => {
  eq(M[fn](''), null, `${fn} 空串 null`);
  eq(M[fn](null), null, `${fn} null`);
  eq(M[fn](undefined), null, `${fn} undefined`);
  eq(M[fn]('   '), null, `${fn} 纯空白`);
};
const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} ${n} 题`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 字段集`);
    eq(e.no, i + 1, `${name}[${i}] 题号连续`);
    nonEmpty(e.question, `${name}[${i}] 题干非空`);
    nonEmpty(e.answer, `${name}[${i}] 答案非空`);
    nonEmpty(e.keyPoint, `${name}[${i}] 要点非空`);
    ok(/[。？]$/.test(e.question), `${name}[${i}] 题干带句末标点`);
  }
};

// ── 0. 导出清单与函数类型 ──
const EXPECT_OBJ = [
  'Q4F', 'LFF', 'TF', 'NMF',
  'UNIT_OPENING', 'LAYERS', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO', 'S5_INTRO',
  'WORK_PATH_INDEPENDENT', 'WORK_CALC_UNIFORM', 'ELECTRIC_POTENTIAL_ENERGY', 'WORK_EP_RELATION',
  'ZERO_POTENTIAL_ENERGY', 'EP_SHARED', 'ELECTRIC_POTENTIAL', 'POTENTIAL_UNIT',
  'POTENTIAL_DECREASE_ALONG_LINE', 'POTENTIAL_SCALAR_ZERO',
  'POTENTIAL_DIFFERENCE', 'POTENTIAL_DIFFERENCE_SIGN', 'WORK_POTENTIAL_RELATION',
  'POTENTIAL_MORE_IMPORTANT', 'EQUIPOTENTIAL_SURFACE', 'EQUIPOTENTIAL_PERP',
  'EQUIPOTENTIAL_EXAMPLES', 'U_E_RELATION', 'E_U_D', 'UNIT_VM_NC', 'EQUIPOTENTIAL_DENSITY',
  'CAPACITOR', 'CAPACITOR_CHARGE_DISCHARGE', 'CAPACITOR_ENERGY_CONVERT', 'CAPACITANCE',
  'CAPACITANCE_UNIT', 'BREAKDOWN_VOLTAGE', 'PARALLEL_PLATE_CAP', 'DIELECTRIC',
  'CAPACITOR_TYPES', 'SUPER_CAPACITOR', 'PARTICLE_ACCELERATION', 'ACCELERATION_METHODS',
  'PARTICLE_DEFLECTION', 'DEFLECTION_FORMULA', 'LINEAR_ACCELERATOR', 'OSCILLOSCOPE', 'VAN_DE_GRAAFF',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'S5_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST', 'TRAPS_ENERGY', 'TRAPS_POTENTIAL', 'TRAPS_APPLY', 'ROUTES',
];
const EXPECT_FN = [
  'workPathIndependentOf', 'workCalcUniformOf', 'electricPotentialEnergyOf', 'workEpRelationOf',
  'zeroPotentialEnergyOf', 'epSharedOf', 'electricPotentialOf', 'potentialUnitOf',
  'potentialDecreaseAlongLineOf', 'potentialScalarZeroOf',
  'potentialDifferenceOf', 'potentialDifferenceSignOf', 'workPotentialRelationOf',
  'potentialMoreImportantOf', 'equipotentialSurfaceOf', 'equipotentialPerpOf',
  'equipotentialExamplesOf', 'uERelationOf', 'eUDOf', 'unitVmNcOf', 'equipotentialDensityOf',
  'capacitorOf', 'capacitorChargeDischargeOf', 'capacitorEnergyConvertOf', 'capacitanceOf',
  'capacitanceUnitOf', 'breakdownVoltageOf', 'parallelPlateCapOf', 'dielectricOf',
  'capacitorTypesOf', 'superCapacitorOf', 'particleAccelerationOf', 'accelerationMethodsOf',
  'particleDeflectionOf', 'deflectionFormulaOf', 'linearAcceleratorOf', 'oscilloscopeOf', 'vanDeGraaffOf',
  'crossLayerObjectOf', 'chapterSummaryOf',
  'layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];
const COVER = [
  M.workPathIndependentOf, M.workCalcUniformOf, M.electricPotentialEnergyOf, M.workEpRelationOf,
  M.zeroPotentialEnergyOf, M.epSharedOf, M.electricPotentialOf, M.potentialUnitOf,
  M.potentialDecreaseAlongLineOf, M.potentialScalarZeroOf,
  M.potentialDifferenceOf, M.potentialDifferenceSignOf, M.workPotentialRelationOf,
  M.potentialMoreImportantOf, M.equipotentialSurfaceOf, M.equipotentialPerpOf,
  M.equipotentialExamplesOf, M.uERelationOf, M.eUDOf, M.unitVmNcOf, M.equipotentialDensityOf,
  M.capacitorOf, M.capacitorChargeDischargeOf, M.capacitorEnergyConvertOf, M.capacitanceOf,
  M.capacitanceUnitOf, M.breakdownVoltageOf, M.parallelPlateCapOf, M.dielectricOf,
  M.capacitorTypesOf, M.superCapacitorOf, M.particleAccelerationOf, M.accelerationMethodsOf,
  M.particleDeflectionOf, M.deflectionFormulaOf, M.linearAcceleratorOf, M.oscilloscopeOf, M.vanDeGraaffOf,
  M.crossLayerObjectOf, M.chapterSummaryOf,
  M.layerOf, M.crossLayerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.LAYERS, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.WORK_PATH_INDEPENDENT, M.WORK_CALC_UNIFORM, M.ELECTRIC_POTENTIAL_ENERGY, M.WORK_EP_RELATION,
  M.ZERO_POTENTIAL_ENERGY, M.EP_SHARED, M.ELECTRIC_POTENTIAL, M.POTENTIAL_UNIT,
  M.POTENTIAL_DECREASE_ALONG_LINE, M.POTENTIAL_SCALAR_ZERO,
  M.POTENTIAL_DIFFERENCE, M.POTENTIAL_DIFFERENCE_SIGN, M.WORK_POTENTIAL_RELATION,
  M.POTENTIAL_MORE_IMPORTANT, M.EQUIPOTENTIAL_SURFACE, M.EQUIPOTENTIAL_PERP,
  M.EQUIPOTENTIAL_EXAMPLES, M.U_E_RELATION, M.E_U_D, M.UNIT_VM_NC, M.EQUIPOTENTIAL_DENSITY,
  M.CAPACITOR, M.CAPACITOR_CHARGE_DISCHARGE, M.CAPACITOR_ENERGY_CONVERT, M.CAPACITANCE,
  M.CAPACITANCE_UNIT, M.BREAKDOWN_VOLTAGE, M.PARALLEL_PLATE_CAP, M.DIELECTRIC,
  M.CAPACITOR_TYPES, M.SUPER_CAPACITOR, M.PARTICLE_ACCELERATION, M.ACCELERATION_METHODS,
  M.PARTICLE_DEFLECTION, M.DEFLECTION_FORMULA, M.LINEAR_ACCELERATOR, M.OSCILLOSCOPE, M.VAN_DE_GRAAFF,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_ENERGY, M.TRAPS_POTENTIAL, M.TRAPS_APPLY,
];

eq(Object.keys(M).length, 112, '导出总数 112');
eq(EXPECT_OBJ.length, 66, 'EXPECT_OBJ 66 项');
eq(EXPECT_FN.length, 46, 'EXPECT_FN 46 项');
eq(COVER.length, 46, 'COVER 46 项');
eq(COVER_OBJ.length, 65, 'COVER_OBJ 65 项');
for (const k of EXPECT_OBJ) ok(M[k] !== undefined && typeof M[k] !== 'function', `导出 ${k} 存在且非函数`);
for (const k of EXPECT_FN) ok(typeof M[k] === 'function', `导出 ${k} 是函数`);
for (const f of COVER) ok(typeof f === 'function', 'COVER 项是函数');
for (const o of COVER_OBJ) ok(o !== undefined, 'COVER_OBJ 项存在');
const fnNames = Object.keys(M).filter((k) => typeof M[k] === 'function');
eq(fnNames.length, 46, '实测函数 46 个');
for (const k of fnNames) ok(EXPECT_FN.includes(k), `实测函数 ${k} 在清单内`);
const objNames = Object.keys(M).filter((k) => typeof M[k] !== 'function');
eq(objNames.length, 66, '实测非函数 66 个');
for (const k of objNames) ok(EXPECT_OBJ.includes(k), `实测非函数 ${k} 在清单内`);

// 四字段常量内容
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');
for (const f of M.Q4F) nonEmpty(f, `Q4F 项 ${f}`);
for (const f of M.LFF) nonEmpty(f, `LFF 项 ${f}`);
for (const f of M.TF) nonEmpty(f, `TF 项 ${f}`);
for (const f of M.NMF) nonEmpty(f, `NMF 项 ${f}`);

// ROUTES 路由表自检：同一个词不能归属两个对象，否则又退化成短词抢长词
eq(M.ROUTES.length, 40, 'ROUTES 40 项');
{
  const own = new Map();
  for (const r of M.ROUTES) {
    ok(typeof r.key === 'string' && r.key.length > 0, `ROUTES ${r.key} key 非空`);
    ok(typeof r.name === 'string' && r.name.length > 0, `ROUTES ${r.key} name 非空`);
    arr(r.terms, `ROUTES ${r.key} terms 非空`);
    for (const t of r.terms) {
      const tt = String(t).replace(/\s/g, '');
      if (!own.has(tt)) own.set(tt, []);
      own.get(tt).push(r.key);
    }
  }
  const dup = [...own.entries()].filter(([, ks]) => new Set(ks).size > 1);
  eq(dup.length, 0, 'ROUTES 零重复归属');
  ok(own.size >= 150, `ROUTES 词总数 ${own.size} >= 150`);
}
// ── 1. 章扉页与骨架 ──
objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文出处,章引言,核心问题,学习路径', [
  ['章号', '第十章'], ['章名', '静电场中的能量'], ['书页', '26-51'], ['引文出处', '梅达瓦'],
  ['引文', '科学是可以解答的艺术'], ['章引言', '10²'], ['章引言', '10³'], ['章引言', '10⁷'],
  ['核心问题', '电势差'], ['核心问题', '电容器'], ['核心问题', '偏转'], ['学习路径', '电势能'],
]);
eq(M.UNIT_OPENING['节数'], 5, 'UNIT_OPENING 节数 5');

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '能量层'], ['三层划分', '电势层'], ['三层划分', '应用层'],
  ['合并依据', '10.2'], ['合并依据', '10.3'], ['合并依据', '10.4'], ['合并依据', '10.5'],
  ['单一判据', '能量层'], ['单一判据', '等势面'], ['单一判据', '电容器'],
  ['节次归属', '10.1'], ['节次归属', '10.5'], ['边界', '静电场'],
]);

objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '电势'], ['上游', '路径无关'], ['上游', '电势能'],
  ['下游', '等势面'], ['下游', '电容'], ['关键量', 'Ep'], ['关键量', 'φ'], ['关键量', 'U'], ['关键量', 'C'],
]);

// 三层定义
eq(M.LAYERS.length, 3, 'LAYERS 3 层');
for (let i = 0; i < M.LAYERS.length; i++) eq(keysOf(M.LAYERS[i]), LFK, `LAYERS[${i}] 字段集`);
eq(M.LAYERS[0]['层'], '能量层', 'LAYERS[0] 层名');
eq(M.LAYERS[1]['层'], '电势层', 'LAYERS[1] 层名');
eq(M.LAYERS[2]['层'], '应用层', 'LAYERS[2] 层名');
for (const l of M.LAYERS) {
  for (const f of ['层', '核心问题', '判据', '边界']) nonEmpty(l[f], `LAYERS ${l['层']}.${f}`);
}
has(M.LAYERS[0]['核心问题'], '静电力做功', 'LAYERS[0].核心问题');
has(M.LAYERS[0]['判据'], '电势能', 'LAYERS[0].判据');
has(M.LAYERS[1]['核心问题'], '等势面', 'LAYERS[1].核心问题');
has(M.LAYERS[1]['判据'], '电势差', 'LAYERS[1].判据');
has(M.LAYERS[2]['核心问题'], '电容器', 'LAYERS[2].核心问题');
has(M.LAYERS[2]['判据'], '偏转', 'LAYERS[2].判据');

// 层查询：按层名精确命中
lf('能量层', '能量层', ['静电力做功', '这个能量怎么定义'], ['电势能', '电势'], ['能量']);
lf('电势层', '电势层', ['电势差', '等势面'], ['电势差', '等势面'], ['电势']);
lf('应用层', '应用层', ['电容器', '偏转'], ['电容', '偏转'], ['器件']);
// 层查询：按判据关键词
lf('电势能', '能量层', [], ['电势能'], ['能量']);
lf('静电力做功', '能量层', [], ['做功'], ['能量']);
lf('沿电场线方向电势降低', '能量层', [], ['电势'], []);
lf('电势差', '电势层', ['等势面'], ['电势差'], ['电势']);
lf('等势面', '电势层', ['等势面'], ['等势面'], ['电势']);
lf('U＝Ed', '电势层', [], ['U＝Ed'], []);
lf('1 V/m ＝ 1 N/C', '电势层', [], ['V/m'], []);
lf('电容', '应用层', ['电容器'], ['电容'], ['器件']);
lf('电容器充电', '应用层', ['电容器'], ['电容'], ['器件']);
lf('偏转', '应用层', ['偏转'], ['偏转'], ['器件']);
lf('示波管', '应用层', [], ['示波管'], []);
lf('带电粒子的加速', '应用层', [], ['加速'], []);
lfe('今天天气怎么样', '没有命中任何一层');
fnNull('layerOf');

// 贯通对象
objOf('CROSS_LAYER', Q4K, [['对象', '三层'], ['依据', '10.1'], ['要点', '电势层'], ['要点', '应用层']]);
objOf('CHAPTER_SUMMARY', Q4K, [['对象', '本章'], ['依据', '电势能'], ['要点', '电势'], ['要点', '偏转']]);
eq(M.crossLayerOf('三层怎么串'), M.CROSS_LAYER, 'crossLayerOf 三层怎么串');
eq(M.crossLayerOf('三层的关系'), M.CROSS_LAYER, 'crossLayerOf 三层的关系');
eq(M.crossLayerOf('跨层'), M.CROSS_LAYER, 'crossLayerOf 跨层');
eq(M.crossLayerOf('本章主线'), M.CHAPTER_SUMMARY, 'crossLayerOf 本章主线');
eq(M.crossLayerOf('本章总结'), M.CHAPTER_SUMMARY, 'crossLayerOf 本章总结');
fnEmpty('crossLayerOf', '电容是什么', Q4K, '三层');
fnNull('crossLayerOf');

// ── 2. 五节引入 ──
eq(keysOf(M.S1_INTRO), '节号,节名,书页,核心问题,问题情境,重力类比,沿直线做功,沿折线做功,沿曲线做功,路径无关,推广,电势能,电势能变化,零势能,零势能位置,无限远,电势能共有,电势引入,比值定值,电势定义,电势单位,沿场线降低,零电势点,标量,大地为零,注意', 'S1_INTRO 键集');
eq(M.S1_INTRO['节号'], '10.1', 'S1_INTRO 节号');
eq(M.S1_INTRO['节名'], '电势能和电势', 'S1_INTRO 节名');
eq(M.S1_INTRO['书页'], '26-30', 'S1_INTRO 书页');
has(M.S1_INTRO['问题情境'], '动能定理', 'S1_INTRO 问题情境');
has(M.S1_INTRO['重力类比'], '重力做功', 'S1_INTRO 重力类比');
has(M.S1_INTRO['沿直线做功'], 'qE AM', 'S1_INTRO 沿直线做功');
has(M.S1_INTRO['沿折线做功'], 'WAM', 'S1_INTRO 沿折线做功');
has(M.S1_INTRO['沿曲线做功'], '无数小段', 'S1_INTRO 沿曲线做功');
has(M.S1_INTRO['路径无关'], '与电荷经过的路径无关', 'S1_INTRO 路径无关');
has(M.S1_INTRO['推广'], '非匀强电场', 'S1_INTRO 推广');
has(M.S1_INTRO['电势能'], 'Ep', 'S1_INTRO 电势能');
has(M.S1_INTRO['电势能变化'], 'EpA － EpB', 'S1_INTRO 电势能变化');
has(M.S1_INTRO['零势能'], '零', 'S1_INTRO 零势能');
has(M.S1_INTRO['无限远'], '无限远', 'S1_INTRO 无限远');
has(M.S1_INTRO['电势能共有'], '共有', 'S1_INTRO 电势能共有');
has(M.S1_INTRO['比值定值'], '几倍', 'S1_INTRO 比值定值');
has(M.S1_INTRO['电势定义'], 'Ep/q', 'S1_INTRO 电势定义');
has(M.S1_INTRO['电势单位'], '伏特', 'S1_INTRO 电势单位');
has(M.S1_INTRO['沿场线降低'], '降低', 'S1_INTRO 沿场线降低');
has(M.S1_INTRO['标量'], '标量', 'S1_INTRO 标量');
has(M.S1_INTRO['大地为零'], '大地', 'S1_INTRO 大地为零');
for (const [f, v] of Object.entries(M.S1_INTRO)) nonEmpty(v, `S1_INTRO.${f}`);

eq(keysOf(M.S2_INTRO), '节号,节名,书页,核心问题,问题情境,差值不变,电势差定义,反向表示,正负,功与电势差,电势差更重要,例题数据,例题电势高低,例题电势差,例题做功,等势面,等势面与电场线,反证法,几种等势面,注意', 'S2_INTRO 键集');
eq(M.S2_INTRO['节号'], '10.2', 'S2_INTRO 节号');
eq(M.S2_INTRO['节名'], '电势差', 'S2_INTRO 节名');
has(M.S2_INTRO['差值不变'], '不变', 'S2_INTRO 差值不变');
has(M.S2_INTRO['电势差定义'], 'φA － φB', 'S2_INTRO 电势差定义');
has(M.S2_INTRO['反向表示'], 'UAB ＝ －UBA', 'S2_INTRO 反向表示');
has(M.S2_INTRO['功与电势差'], 'qUAB', 'S2_INTRO 功与电势差');
has(M.S2_INTRO['电势差更重要'], '更重要', 'S2_INTRO 电势差更重要');
has(M.S2_INTRO['等势面'], '电势相同', 'S2_INTRO 等势面');
has(M.S2_INTRO['等势面与电场线'], '垂直', 'S2_INTRO 等势面与电场线');
has(M.S2_INTRO['反证法'], '反证', 'S2_INTRO 反证法');
has(M.S2_INTRO['几种等势面'], '图 10.2-3', 'S2_INTRO 几种等势面');
for (const [f, v] of Object.entries(M.S2_INTRO)) nonEmpty(v, `S2_INTRO.${f}`);

eq(keysOf(M.S3_INTRO), '节号,节名,书页,核心问题,问题情境,两条描述,两种算法,U_Ed,不在同一条场线,E_U_d,单位等价,疏密对应,例题数据,例题静电力,例题速度,例题距离加倍,电压决定动能,只要电压一定,思考,注意', 'S3_INTRO 键集');
eq(M.S3_INTRO['节号'], '10.3', 'S3_INTRO 节号');
eq(M.S3_INTRO['节名'], '电势差与电场强度的关系', 'S3_INTRO 节名');
has(M.S3_INTRO['两种算法'], 'qUAB', 'S3_INTRO 两种算法');
has(M.S3_INTRO['U_Ed'], '沿电场方向的距离的乘积', 'S3_INTRO U_Ed');
has(M.S3_INTRO['不在同一条场线'], '沿电场方向', 'S3_INTRO 不在同一条场线');
has(M.S3_INTRO['E_U_d'], 'E ＝ UAB/d', 'S3_INTRO E_U_d');
has(M.S3_INTRO['单位等价'], 'N/C', 'S3_INTRO 单位等价');
has(M.S3_INTRO['疏密对应'], '密', 'S3_INTRO 疏密对应');
has(M.S3_INTRO['电压决定动能'], '电势差', 'S3_INTRO 电压决定动能');
for (const [f, v] of Object.entries(M.S3_INTRO)) nonEmpty(v, `S3_INTRO.${f}`);

eq(keysOf(M.S4_INTRO), '节号,节名,书页,核心问题,问题情境,电容器,实验电路,充电,放电,能量转化,传感器实验,电荷量与电压,并联演示,正比关系,电容定义,电容意义,电容单位,击穿电压,静电计,探究实验,实验结论,真空公式,介质公式,固定电容器,可变电容器,超级电容器,注意', 'S4_INTRO 键集');
eq(M.S4_INTRO['节号'], '10.4', 'S4_INTRO 节号');
eq(M.S4_INTRO['节名'], '电容器的电容', 'S4_INTRO 节名');
has(M.S4_INTRO['电容器'], '绝缘物质', 'S4_INTRO 电容器');
has(M.S4_INTRO['充电'], '正极', 'S4_INTRO 充电');
has(M.S4_INTRO['放电'], '中和', 'S4_INTRO 放电');
has(M.S4_INTRO['能量转化'], '储存在电容器中', 'S4_INTRO 能量转化');
has(M.S4_INTRO['正比关系'], '之比是不变的', 'S4_INTRO 正比关系');
has(M.S4_INTRO['电容定义'], 'C ＝ Q/U', 'S4_INTRO 电容定义');
has(M.S4_INTRO['电容单位'], '法拉', 'S4_INTRO 电容单位');
has(M.S4_INTRO['击穿电压'], '击穿', 'S4_INTRO 击穿电压');
has(M.S4_INTRO['真空公式'], '4πkd', 'S4_INTRO 真空公式');
has(M.S4_INTRO['介质公式'], 'εr', 'S4_INTRO 介质公式');
has(M.S4_INTRO['固定电容器'], '固定', 'S4_INTRO 固定电容器');
has(M.S4_INTRO['可变电容器'], '动片', 'S4_INTRO 可变电容器');
has(M.S4_INTRO['超级电容器'], '超级电容器', 'S4_INTRO 超级电容器');
for (const [f, v] of Object.entries(M.S4_INTRO)) nonEmpty(v, `S4_INTRO.${f}`);

eq(keysOf(M.S5_INTRO), '节号,节名,书页,核心问题,问题情境,两种思路,加速条件,加速器装置,加速器分析,加速器解,偏转,偏转例题数据,偏转加速度,偏转位移,偏转角,示波管,示波管原理,起电机结构,起电机原理,电压上限,加速管,放射治疗,注意', 'S5_INTRO 键集');
eq(M.S5_INTRO['节号'], '10.5', 'S5_INTRO 节号');
eq(M.S5_INTRO['节名'], '带电粒子在电场中的运动', 'S5_INTRO 节名');
has(M.S5_INTRO['两种思路'], '牛顿第二定律', 'S5_INTRO 两种思路');
has(M.S5_INTRO['加速条件'], '速度方向与电场强度', 'S5_INTRO 加速条件');
has(M.S5_INTRO['加速器装置'], '圆筒', 'S5_INTRO 加速器装置');
has(M.S5_INTRO['加速器分析'], '半个周期', 'S5_INTRO 加速器分析');
has(M.S5_INTRO['偏转'], '垂直', 'S5_INTRO 偏转');
has(M.S5_INTRO['偏转加速度'], 'eU', 'S5_INTRO 偏转加速度');
has(M.S5_INTRO['偏转位移'], 'y', 'S5_INTRO 偏转位移');
has(M.S5_INTRO['偏转角'], 'tan', 'S5_INTRO 偏转角');
has(M.S5_INTRO['示波管'], '电子枪', 'S5_INTRO 示波管');
has(M.S5_INTRO['示波管原理'], '扫描', 'S5_INTRO 示波管原理');
has(M.S5_INTRO['起电机结构'], '传送带', 'S5_INTRO 起电机结构');
has(M.S5_INTRO['起电机原理'], '尖端放电', 'S5_INTRO 起电机原理');
has(M.S5_INTRO['电压上限'], '放电', 'S5_INTRO 电压上限');
has(M.S5_INTRO['加速管'], '真空', 'S5_INTRO 加速管');
for (const [f, v] of Object.entries(M.S5_INTRO)) nonEmpty(v, `S5_INTRO.${f}`);
// ── 3. 第一层：能量层（10.1）──
objOf('WORK_PATH_INDEPENDENT', Q4K, [
  ['对象', '路径无关'], ['依据', 'qE AM'], ['依据', '任意曲线'],
  ['要点', '与电荷经过的路径无关'], ['要点', '起始位置和终止位置'], ['注意', '非匀强电场'],
]);
objOf('WORK_CALC_UNIFORM', Q4K, [
  ['对象', '静电力做功'], ['依据', '恒力'], ['要点', 'AM'], ['要点', '不做功'], ['注意', '投影'],
]);
objOf('ELECTRIC_POTENTIAL_ENERGY', Q4K, [
  ['对象', '电势能'], ['依据', 'Ep'], ['要点', '正功'], ['要点', '负功'], ['注意', '相对的'],
]);
objOf('WORK_EP_RELATION', Q4K, [
  ['对象', '静电力做功'], ['依据', 'WAB'], ['要点', '减少量'], ['注意', '初减末'],
]);
objOf('ZERO_POTENTIAL_ENERGY', Q4K, [
  ['对象', '零势能'], ['依据', '变化量'], ['要点', '无限远'], ['要点', '大地'], ['注意', '任选'],
]);
objOf('EP_SHARED', Q4K, [
  ['对象', '共有'], ['依据', '重力势能'], ['要点', '不属于单个电荷'], ['注意', '单独所有'],
]);
objOf('ELECTRIC_POTENTIAL', Q4K, [
  ['对象', '电势'], ['依据', '电荷量之比'], ['要点', 'φ'], ['注意', '无关'],
]);
objOf('POTENTIAL_UNIT', Q4K, [
  ['对象', '单位'], ['依据', '伏特'], ['要点', '1 V ＝ 1 J/C'], ['注意', '定义式'],
]);
objOf('POTENTIAL_DECREASE_ALONG_LINE', Q4K, [
  ['对象', '沿电场线'], ['依据', '逐渐减少'], ['要点', '逐渐降低'], ['注意', '负电荷'],
]);
objOf('POTENTIAL_SCALAR_ZERO', Q4K, [
  ['对象', '标量'], ['依据', '零电势'], ['要点', '正负'], ['要点', '标量'], ['注意', '方向'],
]);

// 能量层 10 个对象正查
fnObj('workPathIndependentOf', '静电力做功与路径无关', Q4K, [['要点', '路径无关']]);
fnObj('workCalcUniformOf', '静电力做功的计算', Q4K, [['要点', 'AM']]);
fnObj('electricPotentialEnergyOf', '电势能', Q4K, [['对象', '电势能']]);
fnObj('workEpRelationOf', '静电力做功与电势能变化的关系', Q4K, [['要点', '减少量']]);
fnObj('zeroPotentialEnergyOf', '零势能位置', Q4K, [['要点', '无限远']]);
fnObj('epSharedOf', '电势能共有', Q4K, [['要点', '共有']]);
fnObj('electricPotentialOf', '电势', Q4K, [['对象', '电势']]);
fnObj('potentialUnitOf', '电势的单位', Q4K, [['要点', '1 V ＝ 1 J/C']]);
fnObj('potentialDecreaseAlongLineOf', '沿电场线方向电势降低', Q4K, [['要点', '逐渐降低']]);
fnObj('potentialScalarZeroOf', '电势是标量', Q4K, [['要点', '标量']]);

// 能量层 10 个对象反查 EMPTY
fnEmpty('workPathIndependentOf', '电容是什么', Q4K, '问的是');
fnEmpty('workCalcUniformOf', '电势差', Q4K, '问的是');
fnEmpty('electricPotentialEnergyOf', '电势差', Q4K, '问的是');
fnEmpty('workEpRelationOf', '电容', Q4K, '问的是');
fnEmpty('zeroPotentialEnergyOf', '电容', Q4K, '问的是');
fnEmpty('epSharedOf', '电容', Q4K, '问的是');
fnEmpty('electricPotentialOf', '电容', Q4K, '问的是');
fnEmpty('potentialUnitOf', '电容', Q4K, '问的是');
fnEmpty('potentialDecreaseAlongLineOf', '电容', Q4K, '问的是');
fnEmpty('potentialScalarZeroOf', '电容', Q4K, '问的是');

// 空输入三态
for (const f of ['workPathIndependentOf', 'workCalcUniformOf', 'electricPotentialEnergyOf', 'workEpRelationOf',
  'zeroPotentialEnergyOf', 'epSharedOf', 'electricPotentialOf', 'potentialUnitOf',
  'potentialDecreaseAlongLineOf', 'potentialScalarZeroOf']) fnNull(f);

// ── 能量层习题（10.1）──
checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 7);
has(M.S1_EXERCISES[0].answer, '1.2×10⁻⁷ J', 'S1-1 答案 WAB');
has(M.S1_EXERCISES[0].answer, '1.44×10⁻⁷ J', 'S1-1 答案 WBC');
has(M.S1_EXERCISES[0].answer, '2.64×10⁻⁷ J', 'S1-1 答案 WABC');
has(M.S1_EXERCISES[0].keyPoint, '路径无关', 'S1-1 要点');
has(M.S1_EXERCISES[1].answer, '15 V', 'S1-2 答案 φA');
has(M.S1_EXERCISES[1].answer, '－3×10⁻⁹ J', 'S1-2 答案 Ep2');
has(M.S1_EXERCISES[1].keyPoint, '换一个电荷后电势仍是', 'S1-2 要点');
has(M.S1_EXERCISES[2].answer, 'φA > φB', 'S1-3 第 1 问');
has(M.S1_EXERCISES[2].answer, 'φC < φD', 'S1-3 第 2 问');
has(M.S1_EXERCISES[2].answer, 'φF > φE', 'S1-3 第 3 问');
has(M.S1_EXERCISES[3].answer, 'M 点电势高', 'S1-4 答案');
has(M.S1_EXERCISES[4].answer, '－40 V', 'S1-5 答案 φA');
has(M.S1_EXERCISES[4].answer, '－30 V', 'S1-5 答案 φB');
has(M.S1_EXERCISES[4].keyPoint, '－W/q', 'S1-5 要点');
has(M.S1_EXERCISES[5].answer, '－20 V', 'S1-6 答案 φA');
has(M.S1_EXERCISES[5].answer, '－5×10⁻⁸ J', 'S1-6 答案 WAB');
has(M.S1_EXERCISES[6].answer, '一直增大', 'S1-7 答案');
eq(M.exerciseOf('10.1-1'), M.S1_EXERCISES[0], 'exerciseOf 10.1-1');
eq(M.exerciseOf('10.1-7'), M.S1_EXERCISES[6], 'exerciseOf 10.1-7');
eq(M.exerciseOf('10.1-5'), M.S1_EXERCISES[4], 'exerciseOf 10.1-5');
// ── 4. 第二层：电势层（10.2 + 10.3）──
objOf('POTENTIAL_DIFFERENCE', Q4K, [
  ['对象', '电势差'], ['依据', 'φA － φB'], ['要点', '与零电势点'], ['要点', '路径'], ['注意', 'UBA'],
]);
objOf('POTENTIAL_DIFFERENCE_SIGN', Q4K, [
  ['对象', '正负'], ['依据', 'UAB'], ['要点', '高于'], ['要点', '互为相反数'], ['注意', 'UBA'],
]);
objOf('WORK_POTENTIAL_RELATION', Q4K, [
  ['对象', '静电力做功'], ['依据', 'qUAB'], ['要点', '乘积'], ['注意', '正负号'],
]);
objOf('POTENTIAL_MORE_IMPORTANT', Q4K, [
  ['对象', '更重要'], ['依据', '电势差'], ['要点', '基本量'], ['注意', '不是否定'],
]);
objOf('EQUIPOTENTIAL_SURFACE', Q4K, [
  ['对象', '等势面'], ['依据', '电势相同'], ['要点', '不做功'], ['注意', '剖面线'],
]);
objOf('EQUIPOTENTIAL_PERP', Q4K, [
  ['对象', '垂直'], ['依据', '矛盾'], ['要点', '处处垂直'], ['要点', '电势高'], ['注意', '反证法'],
]);
objOf('EQUIPOTENTIAL_EXAMPLES', Q4K, [
  ['对象', '等势面'], ['依据', '图 10.2-3'], ['依据', '平行'], ['要点', '越密'], ['注意', '相邻'],
]);
objOf('U_E_RELATION', Q4K, [
  ['对象', 'U ＝ Ed'], ['依据', 'qUAB'], ['依据', 'qEd'], ['要点', '沿电场方向'], ['注意', '匀强电场'],
]);
objOf('E_U_D', Q4K, [
  ['对象', 'E ＝ U/d'], ['依据', '单位距离'], ['要点', '降低'], ['注意', '矢量'],
]);
objOf('UNIT_VM_NC', Q4K, [
  ['对象', '1 V/m'], ['依据', 'V/m'], ['依据', 'N/C'], ['要点', '互换'], ['注意', '定义式'],
]);
objOf('EQUIPOTENTIAL_DENSITY', Q4K, [
  ['对象', '等势线'], ['依据', '较密'], ['要点', '电场强度越大'], ['注意', '前提'],
]);

// 电势层 11 个对象正查
fnObj('potentialDifferenceOf', '电势差', Q4K, [['要点', '与零电势点']]);
fnObj('potentialDifferenceSignOf', '电势差的正负', Q4K, [['要点', '互为相反数']]);
fnObj('workPotentialRelationOf', '静电力做功与电势差的关系', Q4K, [['要点', '乘积']]);
fnObj('potentialMoreImportantOf', '电势差比电势更重要', Q4K, [['对象', '更重要']]);
fnObj('equipotentialSurfaceOf', '等势面', Q4K, [['要点', '不做功']]);
fnObj('equipotentialPerpOf', '等势面与电场线垂直', Q4K, [['要点', '处处垂直']]);
fnObj('equipotentialExamplesOf', '几种电场的等势面', Q4K, [['依据', '图 10.2-3']]);
fnObj('uERelationOf', 'U＝Ed', Q4K, [['要点', '沿电场方向']]);
fnObj('eUDOf', 'E＝U/d', Q4K, [['对象', 'E ＝ U/d']]);
fnObj('unitVmNcOf', '1 V/m ＝ 1 N/C', Q4K, [['要点', '互换']]);
fnObj('equipotentialDensityOf', '等势线疏密', Q4K, [['要点', '电场强度越大']]);

// 电势层 11 个对象反查 EMPTY
fnEmpty('potentialDifferenceOf', '电容是什么', Q4K, '问的是');
fnEmpty('potentialDifferenceSignOf', '电容', Q4K, '问的是');
fnEmpty('workPotentialRelationOf', '电容', Q4K, '问的是');
fnEmpty('potentialMoreImportantOf', '电容', Q4K, '问的是');
fnEmpty('equipotentialSurfaceOf', '电容', Q4K, '问的是');
fnEmpty('equipotentialPerpOf', '电容', Q4K, '问的是');
fnEmpty('equipotentialExamplesOf', '电容', Q4K, '问的是');
fnEmpty('uERelationOf', '电容', Q4K, '问的是');
fnEmpty('eUDOf', '电容', Q4K, '问的是');
fnEmpty('unitVmNcOf', '电容', Q4K, '问的是');
fnEmpty('equipotentialDensityOf', '电容', Q4K, '问的是');

for (const f of ['potentialDifferenceOf', 'potentialDifferenceSignOf', 'workPotentialRelationOf',
  'potentialMoreImportantOf', 'equipotentialSurfaceOf', 'equipotentialPerpOf',
  'equipotentialExamplesOf', 'uERelationOf', 'eUDOf', 'unitVmNcOf', 'equipotentialDensityOf']) fnNull(f);

// ── 电势层习题（10.2）──
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 6);
has(M.S2_EXERCISES[0].answer, '－4×10⁻⁸ J', 'S2-1 答案 WAB');
has(M.S2_EXERCISES[0].keyPoint, '负功', 'S2-1 要点');
has(M.S2_EXERCISES[1].answer, '1.6×10⁻¹⁹ J', 'S2-2 答案 1 eV');
has(M.S2_EXERCISES[2].answer, 'A 点电势高', 'S2-3 第 1 问');
has(M.S2_EXERCISES[2].answer, '做正功', 'S2-3 第 2 问');
has(M.S2_EXERCISES[2].answer, 'UBA 为负值', 'S2-3 第 3 问');
has(M.S2_EXERCISES[3].answer, '不能相交', 'S2-4 答案');
has(M.S2_EXERCISES[3].keyPoint, '单值', 'S2-4 要点');
has(M.S2_EXERCISES[4].answer, '10 V 等势面指向 6 V 等势面', 'S2-5 第 1 问');
has(M.S2_EXERCISES[4].answer, 'UAB ＝ 0', 'S2-5 第 2 问');
has(M.S2_EXERCISES[4].answer, '4 J', 'S2-5 第 3 问');
has(M.S2_EXERCISES[5].answer, '等势线', 'S2-6 答案');
has(M.S2_EXERCISES[5].keyPoint, '等势线', 'S2-6 要点');
eq(M.exerciseOf('10.2-1'), M.S2_EXERCISES[0], 'exerciseOf 10.2-1');
eq(M.exerciseOf('10.2-6'), M.S2_EXERCISES[5], 'exerciseOf 10.2-6');

// ── 电势层习题（10.3）──
checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 3);
has(M.S3_EXERCISES[0].answer, '3×10⁶ V/m', 'S3-1 答案');
has(M.S3_EXERCISES[0].keyPoint, '击穿', 'S3-1 要点');
has(M.S3_EXERCISES[1].answer, '－1000 V', 'S3-2 答案 UCD');
has(M.S3_EXERCISES[1].answer, '600 V', 'S3-2 答案 φC');
has(M.S3_EXERCISES[1].answer, '1600 V', 'S3-2 答案 φD');
has(M.S3_EXERCISES[1].keyPoint, '接地', 'S3-2 要点');
has(M.S3_EXERCISES[2].answer, '等高线密集', 'S3-3 第 1 问');
has(M.S3_EXERCISES[2].answer, 'E ＝ U/d', 'S3-3 第 2 问');
has(M.S3_EXERCISES[2].keyPoint, '类比', 'S3-3 要点');
eq(M.exerciseOf('10.3-1'), M.S3_EXERCISES[0], 'exerciseOf 10.3-1');
eq(M.exerciseOf('10.3-3'), M.S3_EXERCISES[2], 'exerciseOf 10.3-3');
// ── 5. 第三层：应用层（10.4 + 10.5）──
objOf('CAPACITOR', Q4K, [
  ['对象', '电容器'], ['依据', '两个'], ['要点', '绝缘'], ['要点', '储存电荷'], ['注意', '相距很近'],
]);
objOf('CAPACITOR_CHARGE_DISCHARGE', Q4K, [
  ['对象', '充电'], ['依据', '正极'], ['要点', '等量异种'], ['注意', '电流为零'],
]);
objOf('CAPACITOR_ENERGY_CONVERT', Q4K, [
  ['对象', '能量转化'], ['依据', '储存在电容器中'], ['要点', '储存'], ['注意', '电场能'],
]);
objOf('CAPACITANCE', Q4K, [
  ['对象', '电容'], ['依据', 'Q/U'], ['要点', '1 V'], ['注意', '无关'],
]);
objOf('CAPACITANCE_UNIT', Q4K, [
  ['对象', '单位'], ['依据', '法拉'], ['要点', '1 F ＝ 1 C/V'], ['要点', '10⁻⁶'], ['注意', '换算'],
]);
objOf('BREAKDOWN_VOLTAGE', Q4K, [
  ['对象', '击穿电压'], ['依据', '击穿'], ['要点', '额定电压'], ['注意', '外壳'],
]);
objOf('PARALLEL_PLATE_CAP', Q4K, [
  ['对象', '平行板电容器'], ['依据', '正对面积 S'], ['要点', '反比'], ['要点', '电介质'], ['注意', '保持'],
]);
objOf('DIELECTRIC', Q4K, [
  ['对象', '相对介电常数'], ['依据', 'εr'], ['要点', '倍数'], ['注意', '没有单位'],
]);
objOf('CAPACITOR_TYPES', Q4K, [
  ['对象', '固定电容器'], ['依据', '电介质'], ['要点', '可变电容器'], ['要点', '正对面积'], ['注意', '正负极不能接反'],
]);
objOf('SUPER_CAPACITOR', Q4K, [
  ['对象', '超级电容器'], ['依据', '容量'], ['要点', '充电'], ['要点', '功率'], ['注意', '不是电池'],
]);
objOf('PARTICLE_ACCELERATION', Q4K, [
  ['对象', '加速'], ['依据', 'qU'], ['要点', '动能'], ['注意', '初速为零'],
]);
objOf('ACCELERATION_METHODS', Q4K, [
  ['对象', '两种思路'], ['依据', '动能定理'], ['要点', '牛顿第二定律'], ['注意', '一致'],
]);
objOf('PARTICLE_DEFLECTION', Q4K, [
  ['对象', '带电粒子'], ['依据', '垂直'], ['要点', '匀速直线'], ['要点', '抛物线'], ['注意', '同一个时间'],
]);
objOf('DEFLECTION_FORMULA', Q4K, [
  ['对象', '偏转位移'], ['依据', 'y ＝'], ['要点', '偏转角'], ['注意', '平方'],
]);
objOf('LINEAR_ACCELERATOR', Q4K, [
  ['对象', '直线加速器'], ['依据', '圆筒'], ['要点', '匀速'], ['要点', '平方根'], ['注意', '半个周期'],
]);
objOf('OSCILLOSCOPE', Q4K, [
  ['对象', '示波管'], ['依据', '电子枪'], ['要点', '荧光屏'], ['要点', '扫描'], ['注意', '周期'],
]);
objOf('VAN_DE_GRAAFF', Q4K, [
  ['对象', '范德格拉夫'], ['依据', '传送带'], ['要点', '外表面'], ['要点', '加速管'], ['注意', '外表面'],
]);

// 应用层 17 个对象正查
fnObj('capacitorOf', '电容器', Q4K, [['要点', '储存电荷']]);
fnObj('capacitorChargeDischargeOf', '电容器的充电与放电', Q4K, [['要点', '等量异种']]);
fnObj('capacitorEnergyConvertOf', '电容器充放电中的能量转化', Q4K, [['对象', '能量转化']]);
fnObj('capacitanceOf', '电容', Q4K, [['要点', '1 V']]);
fnObj('capacitanceUnitOf', '电容的单位', Q4K, [['要点', '1 F ＝ 1 C/V']]);
fnObj('breakdownVoltageOf', '击穿电压', Q4K, [['要点', '额定电压']]);
fnObj('parallelPlateCapOf', '平行板电容器的电容', Q4K, [['要点', '反比']]);
fnObj('dielectricOf', '电介质', Q4K, [['要点', '倍数']]);
fnObj('capacitorTypesOf', '固定电容器', Q4K, [['要点', '可变电容器']]);
fnObj('superCapacitorOf', '超级电容器', Q4K, [['要点', '充电']]);
fnObj('particleAccelerationOf', '带电粒子在电场中的加速', Q4K, [['要点', '动能']]);
fnObj('accelerationMethodsOf', '加速问题的两种思路', Q4K, [['要点', '牛顿第二定律']]);
fnObj('particleDeflectionOf', '带电粒子在电场中的偏转', Q4K, [['要点', '抛物线']]);
fnObj('deflectionFormulaOf', '偏转位移', Q4K, [['要点', '偏转角']]);
fnObj('linearAcceleratorOf', '直线加速器', Q4K, [['要点', '平方根']]);
fnObj('oscilloscopeOf', '示波管', Q4K, [['要点', '荧光屏']]);
fnObj('vanDeGraaffOf', '范德格拉夫起电机', Q4K, [['要点', '外表面']]);

// 应用层 17 个对象反查 EMPTY
for (const f of ['capacitorOf', 'capacitorChargeDischargeOf', 'capacitorEnergyConvertOf', 'capacitanceOf',
  'capacitanceUnitOf', 'breakdownVoltageOf', 'parallelPlateCapOf', 'dielectricOf', 'capacitorTypesOf',
  'superCapacitorOf', 'particleAccelerationOf', 'accelerationMethodsOf', 'particleDeflectionOf',
  'deflectionFormulaOf', 'linearAcceleratorOf', 'oscilloscopeOf', 'vanDeGraaffOf']) {
  fnEmpty(f, '静电力做功与路径无关', Q4K, '问的是');
  fnNull(f);
}

// ── 应用层习题（10.4）──
checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 4);
has(M.S4_EXERCISES[0].answer, '放电', 'S4-1 答案 放电');
has(M.S4_EXERCISES[0].answer, '充电', 'S4-1 答案 充电');
has(M.S4_EXERCISES[1].answer, 'B 图', 'S4-2 答案 B 图');
has(M.S4_EXERCISES[1].answer, 'C 图', 'S4-2 答案 C 图');
has(M.S4_EXERCISES[1].keyPoint, '无关', 'S4-2 要点');
has(M.S4_EXERCISES[2].answer, '1.5×10⁻⁴ F', 'S4-3 答案 C');
has(M.S4_EXERCISES[2].answer, '3×10⁻⁴ C', 'S4-3 答案 Q′');
has(M.S4_EXERCISES[2].keyPoint, '不随电压改变', 'S4-3 要点');
has(M.S4_EXERCISES[3].answer, '0.06 C', 'S4-4 答案');
eq(M.exerciseOf('10.4-1'), M.S4_EXERCISES[0], 'exerciseOf 10.4-1');
eq(M.exerciseOf('10.4-4'), M.S4_EXERCISES[3], 'exerciseOf 10.4-4');

// ── 应用层习题（10.5）──
checkEx(M.S5_EXERCISES, 'S5_EXERCISES', 6);
has(M.S5_EXERCISES[0].answer, '180 eV', 'S5-1 答案 Ek');
has(M.S5_EXERCISES[0].answer, '2.88×10⁻¹⁷ J', 'S5-1 答案 焦耳');
has(M.S5_EXERCISES[0].keyPoint, '动能定理', 'S5-1 要点');
has(M.S5_EXERCISES[1].answer, '12.5 eV', 'S5-2 答案 Ekmax');
has(M.S5_EXERCISES[1].answer, '2.1×10⁶ m/s', 'S5-2 答案 vmax');
has(M.S5_EXERCISES[2].answer, '1836', 'S5-3 答案 比值');
has(M.S5_EXERCISES[2].keyPoint, '偏转角', 'S5-3 要点');
has(M.S5_EXERCISES[3].answer, '不会分离', 'S5-4 答案');
has(M.S5_EXERCISES[3].keyPoint, '无关', 'S5-4 要点');
has(M.S5_EXERCISES[4].answer, '1.9×10⁷ m/s', 'S5-5 答案 v0');
has(M.S5_EXERCISES[4].answer, '3.2×10⁻⁹ s', 'S5-5 答案 t');
has(M.S5_EXERCISES[4].answer, '2.8×10⁶ m/s', 'S5-5 答案 vy');
has(M.S5_EXERCISES[5].answer, '1.25×10¹³ m/s²', 'S5-6 答案 a');
has(M.S5_EXERCISES[5].answer, '1.3×10⁵ V/m', 'S5-6 答案 E');
eq(M.exerciseOf('10.5-1'), M.S5_EXERCISES[0], 'exerciseOf 10.5-1');
eq(M.exerciseOf('10.5-6'), M.S5_EXERCISES[5], 'exerciseOf 10.5-6');

// ── 贯通两个对象 ──
objOf('CROSS_LAYER', Q4K, [['对象', '三层'], ['依据', '能量'], ['要点', '链'], ['要点', '应用层']]);
objOf('CHAPTER_SUMMARY', Q4K, [['对象', '主线'], ['依据', '电势能'], ['要点', '主线']]);
fnObj('crossLayerObjectOf', '三层怎么串起来', Q4K, [['对象', '三层']]);
fnObj('chapterSummaryOf', '本章主线', Q4K, [['对象', '主线']]);
// ── 6. 复习题 ──
checkEx(M.REVIEW_A, 'REVIEW_A', 5);
has(M.REVIEW_A[0].answer, '15 eV', 'REVIEW_A-1 答案 功');
has(M.REVIEW_A[0].answer, '2.4×10⁻¹⁸ J', 'REVIEW_A-1 答案 焦耳');
has(M.REVIEW_A[0].answer, 'EA > EB', 'REVIEW_A-1 答案 场强比较');
has(M.REVIEW_A[1].answer, '不存在', 'REVIEW_A-2 答案');
has(M.REVIEW_A[1].keyPoint, '疏密', 'REVIEW_A-2 要点');
has(M.REVIEW_A[2].answer, 'φA < φB', 'REVIEW_A-3 答案 电势高低');
has(M.REVIEW_A[2].answer, 'EpA > EpB', 'REVIEW_A-3 答案 电势能');
has(M.REVIEW_A[2].answer, 'EA > EB', 'REVIEW_A-3 答案 场强');
has(M.REVIEW_A[3].answer, '12 V', 'REVIEW_A-4 答案 UAC');
has(M.REVIEW_A[3].answer, '1.92×10⁻⁵ J', 'REVIEW_A-4 答案 电势能减少');
has(M.REVIEW_A[4].answer, '1.5×10⁻¹⁰ F', 'REVIEW_A-5 答案 电容');
has(M.REVIEW_A[4].answer, '400 V', 'REVIEW_A-5 答案 电压');
has(M.REVIEW_A[4].answer, '4×10⁵ V/m', 'REVIEW_A-5 答案 场强');

checkEx(M.REVIEW_B, 'REVIEW_B', 4);
has(M.REVIEW_B[0].answer, '一直增大', 'REVIEW_B-1 答案 场强');
has(M.REVIEW_B[0].answer, '零电势线', 'REVIEW_B-1 答案 电势');
has(M.REVIEW_B[1].answer, '√(2eUh/(md))', 'REVIEW_B-2 答案 v0');
has(M.REVIEW_B[1].keyPoint, '比例', 'REVIEW_B-2 要点');
has(M.REVIEW_B[2].answer, '＝ 4 V', 'REVIEW_B-3 答案 UAB');
has(M.REVIEW_B[2].answer, '＝ －2 V', 'REVIEW_B-3 答案 UBC');
has(M.REVIEW_B[3].answer, '反向', 'REVIEW_B-4 答案 电流方向');
has(M.REVIEW_B[3].answer, '指数', 'REVIEW_B-4 答案 衰减');

eq(M.exerciseOf('A-5'), M.REVIEW_A[4], 'exerciseOf A-5');
eq(M.exerciseOf('B-4'), M.REVIEW_B[3], 'exerciseOf B-4');
eq(M.exerciseOf('A组5'), M.REVIEW_A[4], 'exerciseOf A组5');
eq(M.exerciseOf('B组4'), M.REVIEW_B[3], 'exerciseOf B组4');

// ── 7. TERM_LIST 全量 ──
eq(M.TERM_LIST.length, 41, 'TERM_LIST 41 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM[${i}] 字段集`);
  nonEmpty(t['术语'], `TERM[${i}] 术语非空`);
  nonEmpty(t['定义'], `TERM[${i}] 定义非空`);
  nonEmpty(t['要点'], `TERM[${i}] 要点非空`);
  nonEmpty(t['注意'], `TERM[${i}] 注意非空`);
  eq(M.termOf(t['术语']), t, `termOf 精确 ${t['术语']}`);
  eq(M.termOf(t['术语'] + '是什么'), t, `termOf 子串 ${t['术语']}`);
}
const termNames = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(termNames).size, 41, 'TERM 术语唯一');
has(termNames.join('|'), '电势能|电势|电势差', 'TERM 前三项顺序');
ok(termNames.includes('等势面') && termNames.includes('等势线'), 'TERM 含等势面与等势线');
ok(termNames.includes('超级电容器'), 'TERM 含超级电容器');
ok(termNames.includes('范德格拉夫起电机'), 'TERM 含范德格拉夫起电机');
ok(termNames.includes('电子伏特'), 'TERM 含电子伏特');

// ── 8. NUM_LIST 全量 ──
eq(M.NUM_LIST.length, 58, 'NUM_LIST 58 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM[${i}] 字段集`);
  nonEmpty(n['对象'], `NUM[${i}] 对象非空`);
  nonEmpty(n['数值'], `NUM[${i}] 数值非空`);
  nonEmpty(n['含义'], `NUM[${i}] 含义非空`);
  nonEmpty(n['注意'], `NUM[${i}] 注意非空`);
  ok(!/^[0-9]/.test(n['对象']), `NUM[${i}] 对象名不以数字开头`);
  eq(M.numberOf(n['对象']), n, `numberOf 精确 ${n['对象']}`);
}
const numNames = M.NUM_LIST.map((n) => n['对象']);
eq(new Set(numNames).size, 58, 'NUM 对象名唯一');
// ── 9. 40 个 route 函数：每个 term 全量正查 + 空输入 ──
{
  const camel = (key) => {
    if (key === 'CROSS_LAYER') return 'crossLayerObjectOf';
    return key.toLowerCase().replace(/_([a-z])/g, (m, c) => c.toUpperCase()) + 'Of';
  };
  const fnOf = {};
  for (const k of EXPECT_FN) if (!['layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'].includes(k)) fnOf[k] = M[k];
  eq(Object.keys(fnOf).length, 40, 'route 函数 40 个');
  for (const r of M.ROUTES) {
    const fnName = camel(r.key);
    ok(typeof fnOf[fnName] === 'function', `route ${r.key} 对应函数 ${fnName} 存在`);
    if (typeof fnOf[fnName] !== 'function') continue;
    eq(keysOf(fnOf[fnName](r.name)), Q4K, `route ${r.key} 按 name 命中自己`);
    for (const t of r.terms) {
      const v = fnOf[fnName](t);
      ok(v && !v['说明'], `route ${r.key} term「${t}」命中自己`);
      if (v && !v['说明']) eq(keysOf(v), Q4K, `route ${r.key} term「${t}」字段集`);
    }
    // 空输入三态
    eq(fnOf[fnName](''), null, `route ${r.key} 空串 null`);
    eq(fnOf[fnName](null), null, `route ${r.key} null`);
    eq(fnOf[fnName](undefined), null, `route ${r.key} undefined`);
    eq(fnOf[fnName]('   '), null, `route ${r.key} 纯空白`);
    // 未命中
    const miss = fnOf[fnName]('今天天气怎么样');
    ok(miss && miss['说明'] && keysOf(miss) === Q4K + ',说明', `route ${r.key} 未命中返 EMPTY`);
    ok(miss['对象'] === null && miss['依据'] === null && miss['要点'] === null && miss['注意'] === null, `route ${r.key} EMPTY 四字段全 null`);
    has(miss['说明'], '没有命中', `route ${r.key} 未命中说明文案`);
  }
}

// ── 10. layerOf 分支 ──
lf('能量层', '能量层', [], ['电势能'], ['能量']);
lf('电势层', '电势层', ['电势差'], ['等势面'], ['电势']);
lf('应用层', '应用层', ['电容器'], ['电容'], ['器件']);
lf('电场中两点间的电势差', '电势层', [], ['电势差'], []);
lf('等势面越密场强越大', '电势层', [], ['等势面'], []);
lf('U＝Ed 的适用条件', '电势层', [], [], []);
lf('1 V/m 等于多少 N/C', '电势层', [], [], []);
lf('电容器的电容', '应用层', [], ['电容'], []);
lf('带电粒子在电场中加速', '应用层', [], [], []);
lf('示波管为什么需要扫描电压', '应用层', [], [], []);
lf('静电力做功与路径无关', '能量层', [], ['电势能'], []);
lf('电势能与电荷量之比', '能量层', [], ['电势'], []);
lf('零势能位置怎么选', '能量层', [], [], []);
lf('电势差与零电势点无关', '电势层', [], ['电势差'], []);
lfe('今天天气怎么样', '没有命中任何一层');
fnNull('layerOf');

// ── 11. crossLayerOf 分支 ──
eq(M.crossLayerOf('三层怎么串起来'), M.CROSS_LAYER, 'crossLayerOf 三层');
eq(M.crossLayerOf('本章主线'), M.CHAPTER_SUMMARY, 'crossLayerOf 主线');
eq(M.crossLayerOf('本章讲了什么'), M.CHAPTER_SUMMARY, 'crossLayerOf 本章讲了什么');
fnEmpty('crossLayerOf', '电势差', Q4K, '问的不是三层关系');
fnNull('crossLayerOf');

// ── 12. exerciseOf 分支 ──
eq(M.exerciseOf('10.1-1'), M.S1_EXERCISES[0], 'exerciseOf 10.1-1');
eq(M.exerciseOf('10.1-7'), M.S1_EXERCISES[6], 'exerciseOf 10.1-7');
eq(M.exerciseOf('10.2-3'), M.S2_EXERCISES[2], 'exerciseOf 10.2-3');
eq(M.exerciseOf('10.3-2'), M.S3_EXERCISES[1], 'exerciseOf 10.3-2');
eq(M.exerciseOf('10.4-2'), M.S4_EXERCISES[1], 'exerciseOf 10.4-2');
eq(M.exerciseOf('10.5-4'), M.S5_EXERCISES[3], 'exerciseOf 10.5-4');
eq(M.exerciseOf('A-1'), M.REVIEW_A[0], 'exerciseOf A-1');
eq(M.exerciseOf('B-1'), M.REVIEW_B[0], 'exerciseOf B-1');
eq(M.exerciseOf('10.1－1'), M.S1_EXERCISES[0], 'exerciseOf 全角连字符');
for (const list of [M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.REVIEW_A, M.REVIEW_B]) {
  for (const e of list) eq(M.exerciseOf(e.question), e, `exerciseOf 题干 ${e.question.slice(0, 14)}`);
}
fnEmpty('exerciseOf', '今天天气怎么样', EXK, '没有命中任何一道练习');
fnNull('exerciseOf');

// ── 13. termOf 三级匹配 ──
for (const t of M.TERM_LIST) eq(M.termOf(t['术语']), t, `termOf 精确 ${t['术语']}`);
eq(M.termOf('电容'), M.TERM_LIST[14], 'termOf 电容不抢电容器');
eq(M.termOf('电容器'), M.TERM_LIST[8], 'termOf 电容器');
eq(M.termOf('电势'), M.TERM_LIST[1], 'termOf 电势不抢电势能');
eq(M.termOf('电势差'), M.TERM_LIST[2], 'termOf 电势差');
eq(M.termOf('什么是电势差'), M.TERM_LIST[2], 'termOf 含术语');
eq(M.termOf('电势'), M.TERM_LIST[1], 'termOf 电势再确认');
eq(M.termOf('电容器是什么'), M.TERM_LIST[8], 'termOf 含电容器');
eq(M.termOf('范德格拉夫'), M.TERM_LIST[36], 'termOf 术语含查询');
eq(M.termOf('电子伏'), M.TERM_LIST[40], 'termOf 术语含查询 2');
eq(M.termOf('今天天气怎么样'), null, 'termOf 未命中 null');
fnNull('termOf');

// ── 14. numberOf 五级匹配 ──
for (const n of M.NUM_LIST) eq(M.numberOf(n['对象']), n, `numberOf 精确 ${n['对象']}`);
eq(M.numberOf('1 V ＝ 1 J/C'), M.NUM_LIST[0], 'numberOf 按数值精确');
eq(M.numberOf('1 eV ＝ 1.6×10⁻¹⁹ J'), M.NUM_LIST[5], 'numberOf 按数值精确 2');
eq(M.numberOf('元电荷'), M.NUM_LIST[6], 'numberOf 元电荷');
eq(M.numberOf('电子的质量'), M.NUM_LIST[7], 'numberOf 电子质量');
eq(M.numberOf('例题 10.2 的 UAB'), M.NUM_LIST[10], 'numberOf 例题 UAB');
eq(M.numberOf('练习 10.5 第 6 题的加速度'), M.NUM_LIST[46], 'numberOf 练习加速度');
eq(M.numberOf('复习 A 组第 5 题的场强'), M.NUM_LIST[52], 'numberOf 复习场强');
eq(M.numberOf('今天天气怎么样'), null, 'numberOf 未命中 null');
fnNull('numberOf');

// ── 15. trapOf 五级匹配 ──
for (const t of ALL_TRAPS) {
  eq(M.trapOf(t.q), t, `trapOf 精确 ${t.q.slice(0, 16)}`);
}
ok(M.trapOf('对') !== null, 'trapOf 对');
eq(M.trapOf('对').a, '对', 'trapOf 对 返回 a=对');
ok(M.trapOf('错') !== null, 'trapOf 错');
eq(M.trapOf('错').a, '错', 'trapOf 错 返回 a=错');
eq(M.trapOf('今天天气怎么样'), null, 'trapOf 未命中 null');
fnNull('trapOf');
// ── 16. TRAPS 三组全量 ──
{
  const groups = [
    ['TRAPS_ENERGY', M.TRAPS_ENERGY, 13, 5, 8],
    ['TRAPS_POTENTIAL', M.TRAPS_POTENTIAL, 12, 6, 6],
    ['TRAPS_APPLY', M.TRAPS_APPLY, 11, 4, 7],
  ];
  for (const [name, list, n, yes, no] of groups) {
    eq(list.length, n, `${name} ${n} 条`);
    eq(list.filter((t) => t.a === '对').length, yes, `${name} 对 ${yes} 条`);
    eq(list.filter((t) => t.a === '错').length, no, `${name} 错 ${no} 条`);
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
      nonEmpty(t.q, `${name}[${i}] 题干非空`);
      nonEmpty(t.why, `${name}[${i}] 解析非空`);
      ok(t.a === '对' || t.a === '错', `${name}[${i}] 答案是对或错`);
      eq(t.ok, t.a === '对', `${name}[${i}] ok 与 a 一致`);
    }
  }
  eq(ALL_TRAPS.length, 36, 'TRAPS 合并 36 条');
  eq(ALL_TRAPS.length, M.TRAPS_ENERGY.length + M.TRAPS_POTENTIAL.length + M.TRAPS_APPLY.length, 'TRAPS 合并条数自洽');
  eq(ALL_TRAPS.filter((t) => t.a === '对').length, 15, 'TRAPS 对 15 条');
  eq(ALL_TRAPS.filter((t) => t.a === '错').length, 21, 'TRAPS 错 21 条');
  const qs = ALL_TRAPS.map((t) => t.q);
  eq(new Set(qs).size, 36, 'TRAPS 题干唯一');
}

// ── 17. 五个 INTRO 的节号与节名 ──
eq(M.S1_INTRO['节号'], '10.1', 'S1_INTRO 节号');
eq(M.S1_INTRO['节名'], '电势能和电势', 'S1_INTRO 节名');
eq(M.S2_INTRO['节号'], '10.2', 'S2_INTRO 节号');
eq(M.S2_INTRO['节名'], '电势差', 'S2_INTRO 节名');
eq(M.S3_INTRO['节号'], '10.3', 'S3_INTRO 节号');
eq(M.S3_INTRO['节名'], '电势差与电场强度的关系', 'S3_INTRO 节名');
eq(M.S4_INTRO['节号'], '10.4', 'S4_INTRO 节号');
eq(M.S4_INTRO['节名'], '电容器的电容', 'S4_INTRO 节名');
eq(M.S5_INTRO['节号'], '10.5', 'S5_INTRO 节号');
eq(M.S5_INTRO['节名'], '带电粒子在电场中的运动', 'S5_INTRO 节名');

// ── 18. 汇总 ──
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails) console.log('✗ ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
