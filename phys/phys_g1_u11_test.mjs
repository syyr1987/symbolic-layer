// 物理事实层测试 · 必修3 第十一章 电路及其应用
import * as M from './phys_g1_u11.mjs';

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
const Q4E = '对象,依据,要点,注意,说明';

const ALL_TRAPS = [...M.TRAPS_ELECTRIC, ...M.TRAPS_RESISTANCE, ...M.TRAPS_CIRCUIT];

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
  'ACCUMULATION_METHOD', 'AMMETER_CONNECTION', 'AMMETER_CONVERT', 'BATTERY_CAPACITY',
  'CHAPTER_SUMMARY', 'CONCEPT_MAP', 'CROSS_LAYER', 'CURRENT_DEF',
  'CURRENT_DIRECTION', 'CURRENT_MICRO', 'CURRENT_UNIT', 'DIGITAL_MULTIMETER',
  'DRIFT_SPEED', 'EXERCISES_111', 'EXERCISES_112', 'EXERCISES_113',
  'EXERCISES_114', 'EXERCISES_115', 'EXERCISES_REVIEW_A', 'EXERCISES_REVIEW_B',
  'FAULT_DETECTION', 'FIELD_SETUP_SPEED', 'GALVANOMETER', 'LAYERS',
  'LFF', 'MEASURE_CURRENT', 'MEASURE_RESISTANCE', 'MEASURE_VOLTAGE',
  'METER_CONVERT_EXAMPLE', 'METER_SCALE_MULTIPLE', 'MICROMETER', 'MICROMETER_PRINCIPLE',
  'MICROMETER_READING', 'MULTIMETER', 'MULTIMETER_DIAL', 'MULTIMETER_PREP',
  'MULTIMETER_RULES', 'NMF', 'NONLINEAR_ELEMENT', 'NUM_LIST',
  'OHM_ZERO', 'PARALLEL_CURRENT', 'PARALLEL_RESISTANCE', 'PARALLEL_VOLTAGE',
  'POWER_SOURCE', 'Q4F', 'RESISTANCE', 'RESISTANCE_LAW',
  'RESISTANCE_LAW_EXPERIMENT', 'RESISTIVITY', 'RESISTIVITY_MEASURE', 'RESISTIVITY_TABLE',
  'RESISTIVITY_TEMP', 'ROUTES', 'S1_INTRO', 'S2_INTRO',
  'S3_INTRO', 'S4_INTRO', 'S5_INTRO', 'SERIES_CURRENT',
  'SERIES_DIVIDER', 'SERIES_RESISTANCE', 'SERIES_VOLTAGE', 'STEADY_CURRENT',
  'STEADY_FIELD', 'SUPERCONDUCTOR', 'TERM_LIST', 'TF',
  'TOOL_CHOICE', 'TRAPS_CIRCUIT', 'TRAPS_ELECTRIC', 'TRAPS_RESISTANCE',
  'UI_IMAGE', 'UNIT_OPENING', 'UNIT_SKELETON', 'VERNIER_CALIPER',
  'VERNIER_PRINCIPLE', 'VERNIER_READING', 'VI_CHARACTERISTIC', 'VOLTAGE_DIVIDER',
  'VOLTMETER_CONVERT',
];
const EXPECT_FN = [
  'accumulationMethodOf', 'ammeterConnectionOf', 'ammeterConvertOf', 'batteryCapacityOf',
  'chapterSummaryOf', 'crossLayerObjectOf', 'crossLayerOf', 'currentDefOf',
  'currentDirectionOf', 'currentMicroOf', 'currentUnitOf', 'digitalMultimeterOf',
  'driftSpeedOf', 'exerciseOf', 'faultDetectionOf', 'fieldSetupSpeedOf',
  'galvanometerOf', 'layerOf', 'measureCurrentOf', 'measureResistanceOf',
  'measureVoltageOf', 'meterConvertExampleOf', 'meterScaleMultipleOf', 'micrometerOf',
  'micrometerPrincipleOf', 'micrometerReadingOf', 'multimeterDialOf', 'multimeterOf',
  'multimeterPrepOf', 'multimeterRulesOf', 'nonlinearElementOf', 'numberOf',
  'ohmZeroOf', 'parallelCurrentOf', 'parallelResistanceOf', 'parallelVoltageOf',
  'powerSourceOf', 'resistanceLawExperimentOf', 'resistanceLawOf', 'resistanceOf',
  'resistivityMeasureOf', 'resistivityOf', 'resistivityTableOf', 'resistivityTempOf',
  'seriesCurrentOf', 'seriesDividerOf', 'seriesResistanceOf', 'seriesVoltageOf',
  'steadyCurrentOf', 'steadyFieldOf', 'superconductorOf', 'termOf',
  'toolChoiceOf', 'trapOf', 'uiImageOf', 'vernierCaliperOf',
  'vernierPrincipleOf', 'vernierReadingOf', 'viCharacteristicOf', 'voltageDividerOf',
  'voltmeterConvertOf',
];
const COVER = [
  M.accumulationMethodOf, M.ammeterConnectionOf, M.ammeterConvertOf,
  M.batteryCapacityOf, M.chapterSummaryOf, M.crossLayerObjectOf,
  M.crossLayerOf, M.currentDefOf, M.currentDirectionOf,
  M.currentMicroOf, M.currentUnitOf, M.digitalMultimeterOf,
  M.driftSpeedOf, M.exerciseOf, M.faultDetectionOf,
  M.fieldSetupSpeedOf, M.galvanometerOf, M.layerOf,
  M.measureCurrentOf, M.measureResistanceOf, M.measureVoltageOf,
  M.meterConvertExampleOf, M.meterScaleMultipleOf, M.micrometerOf,
  M.micrometerPrincipleOf, M.micrometerReadingOf, M.multimeterDialOf,
  M.multimeterOf, M.multimeterPrepOf, M.multimeterRulesOf,
  M.nonlinearElementOf, M.numberOf, M.ohmZeroOf,
  M.parallelCurrentOf, M.parallelResistanceOf, M.parallelVoltageOf,
  M.powerSourceOf, M.resistanceLawExperimentOf, M.resistanceLawOf,
  M.resistanceOf, M.resistivityMeasureOf, M.resistivityOf,
  M.resistivityTableOf, M.resistivityTempOf, M.seriesCurrentOf,
  M.seriesDividerOf, M.seriesResistanceOf, M.seriesVoltageOf,
  M.steadyCurrentOf, M.steadyFieldOf, M.superconductorOf,
  M.termOf, M.toolChoiceOf, M.trapOf,
  M.uiImageOf, M.vernierCaliperOf, M.vernierPrincipleOf,
  M.vernierReadingOf, M.viCharacteristicOf, M.voltageDividerOf,
  M.voltmeterConvertOf,
];
const COVER_OBJ = [
  M.ACCUMULATION_METHOD, M.AMMETER_CONNECTION, M.AMMETER_CONVERT,
  M.BATTERY_CAPACITY, M.CHAPTER_SUMMARY, M.CONCEPT_MAP,
  M.CROSS_LAYER, M.CURRENT_DEF, M.CURRENT_DIRECTION,
  M.CURRENT_MICRO, M.CURRENT_UNIT, M.DIGITAL_MULTIMETER,
  M.DRIFT_SPEED, M.EXERCISES_111, M.EXERCISES_112,
  M.EXERCISES_113, M.EXERCISES_114, M.EXERCISES_115,
  M.EXERCISES_REVIEW_A, M.EXERCISES_REVIEW_B, M.FAULT_DETECTION,
  M.FIELD_SETUP_SPEED, M.GALVANOMETER, M.LAYERS,
  M.LFF, M.MEASURE_CURRENT, M.MEASURE_RESISTANCE,
  M.MEASURE_VOLTAGE, M.METER_CONVERT_EXAMPLE, M.METER_SCALE_MULTIPLE,
  M.MICROMETER, M.MICROMETER_PRINCIPLE, M.MICROMETER_READING,
  M.MULTIMETER, M.MULTIMETER_DIAL, M.MULTIMETER_PREP,
  M.MULTIMETER_RULES, M.NMF, M.NONLINEAR_ELEMENT,
  M.NUM_LIST, M.OHM_ZERO, M.PARALLEL_CURRENT,
  M.PARALLEL_RESISTANCE, M.PARALLEL_VOLTAGE, M.POWER_SOURCE,
  M.Q4F, M.RESISTANCE, M.RESISTANCE_LAW,
  M.RESISTANCE_LAW_EXPERIMENT, M.RESISTIVITY, M.RESISTIVITY_MEASURE,
  M.RESISTIVITY_TABLE, M.RESISTIVITY_TEMP, M.S1_INTRO,
  M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.S5_INTRO, M.SERIES_CURRENT, M.SERIES_DIVIDER,
  M.SERIES_RESISTANCE, M.SERIES_VOLTAGE, M.STEADY_CURRENT,
  M.STEADY_FIELD, M.SUPERCONDUCTOR, M.TERM_LIST,
  M.TF, M.TOOL_CHOICE, M.TRAPS_CIRCUIT,
  M.TRAPS_ELECTRIC, M.TRAPS_RESISTANCE, M.UI_IMAGE,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.VERNIER_CALIPER,
  M.VERNIER_PRINCIPLE, M.VERNIER_READING, M.VI_CHARACTERISTIC,
  M.VOLTAGE_DIVIDER, M.VOLTMETER_CONVERT,
  M.ROUTES,
];

eq(Object.keys(M).length, 142, '导出总数 142');
eq(EXPECT_OBJ.length, 81, 'EXPECT_OBJ 81 项');
eq(EXPECT_FN.length, 61, 'EXPECT_FN 61 项');
eq(COVER.length, 61, 'COVER 61 项');
eq(COVER_OBJ.length, 81, 'COVER_OBJ 81 项');
for (const k of EXPECT_OBJ) ok(M[k] !== undefined && typeof M[k] !== 'function', `导出 ${k} 存在且非函数`);
for (const k of EXPECT_FN) ok(typeof M[k] === 'function', `导出 ${k} 是函数`);
for (const f of COVER) ok(typeof f === 'function', 'COVER 项是函数');
for (const o of COVER_OBJ) ok(o !== undefined, 'COVER_OBJ 项存在');
const fnNames = Object.keys(M).filter((k) => typeof M[k] === 'function');
eq(fnNames.length, 61, '实测函数 61 个');
for (const k of fnNames) ok(EXPECT_FN.includes(k), `实测函数 ${k} 在清单内`);
const objNames = Object.keys(M).filter((k) => typeof M[k] !== 'function');
eq(objNames.length, 81, '实测非函数 81 个');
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
eq(M.ROUTES.length, 55, 'ROUTES 55 项');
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
  eq(own.size, 229, `ROUTES 词总数 ${own.size} === 229`);
}

// 每个 route 的 name 必须能作为自己的合法 term 命中自己（不能靠别人家的词）
for (const r of M.ROUTES) {
  const self = r.terms.map((t) => String(t).replace(/\s/g, ''));
  const nm = String(r.name).replace(/\s/g, '');
  ok(self.some((t) => nm.includes(t)), `ROUTES ${r.key} 的 name 含自己的某个 term`);
}

// ── 1. 章扉页与骨架 ──
objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文出处,章引言,核心问题,学习路径', [
  ['章号', '第十一章'], ['章名', '电路及其应用'], ['书页', '53-77'],
  ['节数', 5], ['引文', '电学已经改变了我们的生活方式'], ['引文出处', '塞格雷'],
  ['章引言', '手电筒中的小灯泡却能持续发光'], ['核心问题', '电流有多大'],
  ['学习路径', '多用电表'],
]);

eq(M.LAYERS.length, 3, 'LAYERS 三层');
const LAYER_NAMES = ['电流层', '电阻层', '电路层'];
M.LAYERS.forEach((l, i) => {
  eq(keysOf(l), LFK, `LAYERS[${i}] 字段集`);
  eq(l['层'], LAYER_NAMES[i], `LAYERS[${i}] 层名`);
  for (const f of ['核心问题', '判据', '边界']) nonEmpty(l[f], `LAYERS[${i}].${f} 非空`);
});
has(M.LAYERS[0]['核心问题'], '电流有多大', 'LAYERS[0].核心问题');
has(M.LAYERS[0]['判据'], 'q/t', 'LAYERS[0].判据 含 q/t');
has(M.LAYERS[0]['判据'], 'neSv', 'LAYERS[0].判据 含 neSv');
has(M.LAYERS[0]['边界'], '不管导体对电流的阻碍', 'LAYERS[0].边界');
has(M.LAYERS[1]['核心问题'], '阻碍有多大', 'LAYERS[1].核心问题');
has(M.LAYERS[1]['判据'], '电阻定律', 'LAYERS[1].判据 含 电阻定律');
has(M.LAYERS[1]['判据'], '游标卡尺', 'LAYERS[1].判据 含 游标卡尺');
has(M.LAYERS[1]['边界'], '不管多个电阻怎么组合', 'LAYERS[1].边界');
has(M.LAYERS[2]['核心问题'], '等效', 'LAYERS[2].核心问题');
has(M.LAYERS[2]['判据'], '串联', 'LAYERS[2].判据 含 串联');
has(M.LAYERS[2]['判据'], '多用电表', 'LAYERS[2].判据 含 多用电表');
has(M.LAYERS[2]['边界'], '不再重新定义电流和电阻', 'LAYERS[2].边界');

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '11.1'], ['合并依据', '11.3'], ['单一判据', '三问'],
  ['节次归属', '11.4'], ['边界', '第十二章'],
]);
has(M.UNIT_SKELETON['三层划分'], '电阻层', 'UNIT_SKELETON.三层划分 含 电阻层');
has(M.UNIT_SKELETON['合并依据'], '怎么测出一根导线的电阻率', 'UNIT_SKELETON.合并依据');
has(M.UNIT_SKELETON['边界'], '电动机', 'UNIT_SKELETON.边界 含 电动机');

objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '电阻'], ['上游', '电源'], ['下游', '多用电表'], ['关键量', '电阻率'],
]);
has(M.CONCEPT_MAP['关键量'], 'Ω·m', 'CONCEPT_MAP.关键量 含 Ω·m');

// 各节节首问题
objOf('S1_INTRO', Q4K, [['对象', '11.1'], ['依据', '持续发光'], ['要点', '为什么能持续'], ['注意', '瞬间']]);
objOf('S2_INTRO', Q4K, [['对象', '11.2'], ['依据', '定量关系'], ['要点', '电阻'], ['注意', '定性']]);
objOf('S3_INTRO', Q4K, [['对象', '11.3'], ['依据', '电阻率'], ['要点', '螺旋测微器'], ['注意', '倒过来']]);
objOf('S4_INTRO', Q4K, [['对象', '11.4'], ['依据', 'R1、R2'], ['要点', '等效'], ['注意', '分到多少']]);
objOf('S5_INTRO', Q4K, [['对象', '11.5'], ['依据', '多用电表'], ['要点', '选择开关'], ['注意', '读数规则']]);

// ── 2. 电流层（11.1）──
objOf('POWER_SOURCE', Q4K, [
  ['对象', '电源'], ['依据', '瞬间'], ['依据', '电极'], ['依据', '搬运'],
  ['要点', '维持'], ['要点', '电势差'], ['注意', '电子'],
]);
objOf('STEADY_FIELD', Q4K, [
  ['对象', '恒定电场'], ['依据', '稳定'], ['依据', 'steady electric field'],
  ['要点', '静电场'], ['要点', '电势差'], ['注意', '在运动'],
]);
objOf('STEADY_CURRENT', Q4K, [
  ['对象', '恒定电流'], ['依据', '电流表的示数'], ['依据', 'steady current'],
  ['要点', '缺一不可'], ['注意', '碰撞'],
]);
objOf('CURRENT_DEF', Q4K, [
  ['对象', '电流'], ['依据', 'I ＝ q/t'], ['依据', '横截面'],
  ['要点', '比值定义'], ['注意', '某一横截面'], ['注意', '时间间隔'],
]);
objOf('CURRENT_DIRECTION', Q4K, [
  ['对象', '电流的方向'], ['依据', '正电荷定向移动的方向'], ['依据', '相反'],
  ['注意', '标量'], ['注意', '平行四边形'],
]);
objOf('CURRENT_UNIT', Q4K, [
  ['对象', '电流的单位'], ['依据', '安培'], ['依据', '1 C ＝ 1 A·s'],
  ['依据', 'mA'], ['依据', 'μA'], ['要点', '基本单位'], ['注意', '导出'],
]);
objOf('CURRENT_MICRO', Q4K, [
  ['对象', '电流的微观解释'], ['依据', 'I ＝ neSv'], ['依据', '数密度'],
  ['要点', '横截面积'], ['注意', '热运动'], ['注意', '载流子'],
]);
objOf('DRIFT_SPEED', Q4K, [
  ['对象', '两种速率'], ['依据', '10⁵ m/s'], ['依据', '10⁻⁴ m/s'],
  ['要点', '10⁹'], ['注意', '电场建立'],
]);
objOf('FIELD_SETUP_SPEED', Q4K, [
  ['对象', '闭合开关'], ['依据', '光速'], ['要点', '同时性'], ['注意', 'v'],
]);
objOf('BATTERY_CAPACITY', Q4K, [
  ['对象', '电池的容量'], ['依据', 'A·h'], ['依据', 'mA·h'],
  ['要点', '电荷量'], ['注意', '3600 C'],
]);

// 11.1 习题
checkEx(M.EXERCISES_111, 'EXERCISES_111', 3);
has(M.EXERCISES_111[0].answer, '1.6×10⁻⁴', '11.1-1 答案含 1.6×10⁻⁴');
has(M.EXERCISES_111[0].answer, '1.0×10¹⁵', '11.1-1 答案含 1.0×10¹⁵');
has(M.EXERCISES_111[1].answer, '0.3 A', '11.1-2 答案含 0.3 A');
has(M.EXERCISES_111[2].answer, '7.6×10⁻³', '11.1-3 答案含 7.6×10⁻³');
has(M.EXERCISES_111[2].answer, '31', '11.1-3 答案含 31 倍');
has(M.EXERCISES_111[2].keyPoint, 'A·h', '11.1-3 要点含 A·h');
// ── 3. 电阻层（11.2 + 11.3）──
objOf('RESISTANCE', Q4K, [
  ['对象', '电阻'], ['依据', 'R ＝ U/I'], ['依据', '过原点的直线'],
  ['依据', '阻碍作用'], ['要点', '比值'], ['要点', '无关'],
  ['注意', '定义式不是决定式'],
]);
objOf('UI_IMAGE', Q4K, [
  ['对象', 'U-I'], ['依据', '过原点的直线'], ['依据', '斜率'],
  ['要点', '1/R'], ['注意', 'I-U'],
]);
objOf('RESISTANCE_LAW_EXPERIMENT', Q4K, [
  ['对象', '研究导体电阻'], ['依据', '11.2-2'], ['依据', '串联'],
  ['依据', '电压之比'], ['要点', '控制变量'], ['注意', '并联'],
]);
objOf('RESISTANCE_LAW', Q4K, [
  ['对象', '电阻定律'], ['依据', 'l/S'], ['依据', '正比'], ['依据', '反比'],
  ['要点', '材料'], ['注意', '决定式'],
]);
objOf('RESISTIVITY', Q4K, [
  ['对象', '电阻率'], ['要点', 'Ω·m'], ['依据', '表征'],
  ['要点', '材料'], ['注意', '不是电阻'],
]);
objOf('RESISTIVITY_TABLE', Q4K, [
  ['对象', '电阻率'], ['依据', '1.6×10⁻⁸'], ['依据', '2.9×10⁻⁸'],
  ['依据', '1.0×10⁻⁶'], ['注意', '20 ℃'], ['要点', '合金'], ['注意', '温度'],
]);
objOf('RESISTIVITY_TEMP', Q4K, [
  ['对象', '电阻率与温度'], ['依据', '酒精灯'], ['依据', '变暗'],
  ['要点', '增大'], ['要点', '标准电阻'], ['注意', '半导体'],
]);
objOf('SUPERCONDUCTOR', Q4K, [
  ['对象', '超导'], ['依据', '23.2 K'], ['依据', '44 K'], ['依据', '90 K'],
  ['依据', '赵忠贤'], ['要点', '临界温度'], ['注意', '0'],
]);
objOf('VI_CHARACTERISTIC', Q4K, [
  ['对象', '伏安特性曲线'], ['依据', '横坐标表示电压'], ['依据', '线性元件'],
  ['要点', '过原点的直线'], ['注意', '1/R'],
]);
objOf('NONLINEAR_ELEMENT', Q4K, [
  ['对象', '非线性元件'], ['依据', '气态导体'], ['依据', '半导体'],
  ['要点', '电解质溶液'], ['注意', '不成正比'],
]);

objOf('VERNIER_CALIPER', Q4K, [
  ['对象', '游标卡尺的结构'], ['依据', '外测量爪'], ['依据', '内测量爪'],
  ['依据', '主尺'], ['依据', '紧固螺钉'], ['注意', '内径'],
]);
objOf('VERNIER_PRINCIPLE', Q4K, [
  ['对象', '游标卡尺的原理'], ['依据', '0.9 mm'], ['依据', '0.1 mm'],
  ['依据', '0.05 mm'], ['依据', '0.02 mm'], ['要点', '10 分度'], ['注意', '不是'],
]);
objOf('VERNIER_READING', Q4K, [
  ['对象', '游标卡尺的读数'], ['依据', '23 mm'], ['依据', '0.7 mm'],
  ['依据', '23.7 mm'], ['要点', '主尺读数'], ['注意', '估读'],
]);
objOf('MICROMETER', Q4K, [
  ['对象', '螺旋测微器的结构'], ['依据', '测砧'], ['依据', '测微螺杆'],
  ['依据', '固定刻度'], ['依据', '可动刻度'], ['依据', '微调旋钮'], ['要点', '锁紧'],
]);
objOf('MICROMETER_PRINCIPLE', Q4K, [
  ['对象', '螺旋测微器的原理'], ['依据', '螺距'], ['依据', '0.5 mm'],
  ['依据', '50'], ['依据', '0.01 mm'], ['要点', '千分尺'], ['注意', '一圈'],
]);
objOf('MICROMETER_READING', Q4K, [
  ['对象', '螺旋测微器的读数'], ['依据', '6.5 mm'], ['依据', '0.225 mm'],
  ['依据', '6.725 mm'], ['要点', '半毫米'], ['注意', '估读'],
]);
objOf('RESISTIVITY_MEASURE', Q4K, [
  ['对象', '电阻率的测量'], ['依据', 'πd²R/(4l)'], ['依据', '有效长度'],
  ['要点', '螺旋测微器'], ['依据', '三个'], ['注意', '有效'],
]);
objOf('AMMETER_CONNECTION', Q4K, [
  ['对象', '电流表的内接与外接'], ['依据', '内接'], ['依据', '外接'],
  ['要点', '偏大'], ['要点', '偏小'], ['注意', '大电阻用内接'],
]);
objOf('ACCUMULATION_METHOD', Q4K, [
  ['对象', '累积法'], ['依据', '缠绕'], ['依据', '圈数'],
  ['依据', '总宽度'], ['注意', '圈数加一'],
]);
objOf('TOOL_CHOICE', Q4K, [
  ['对象', '测量工具的选择'], ['依据', '方便'], ['依据', '误差'],
  ['要点', '累积法'], ['注意', '精度'],
]);

checkEx(M.EXERCISES_112, 'EXERCISES_112', 7);
has(M.EXERCISES_112[0].answer, '1.10', '11.2-1 答案含 1.10');
has(M.EXERCISES_112[0].answer, '0.271', '11.2-1 答案含 0.271');
has(M.EXERCISES_112[0].answer, '报疑', '11.2-1 B、C 报疑');
has(M.EXERCISES_112[0].keyPoint, '斜率', '11.2-1 要点含 斜率');
has(M.EXERCISES_112[1].answer, '12 Ω', '11.2-2 答案含 12 Ω');
has(M.EXERCISES_112[1].answer, '0.14%', '11.2-2 答案含 0.14%');
has(M.EXERCISES_112[2].answer, '0.213', '11.2-3 答案含 0.213');
has(M.EXERCISES_112[2].answer, '1.5 V', '11.2-3 答案含 1.5 V');
has(M.EXERCISES_112[2].keyPoint, '50 m', '11.2-3 要点含 50 m');
has(M.EXERCISES_112[3].answer, '5.7×10⁻⁶', '11.2-4 答案含 5.7×10⁻⁶');
has(M.EXERCISES_112[3].answer, '2.8', '11.2-4 答案含 2.8 mV');
has(M.EXERCISES_112[4].answer, '16R/9', '11.2-5 答案含 16R/9');
has(M.EXERCISES_112[4].keyPoint, '体积不变', '11.2-5 要点含 体积不变');
has(M.EXERCISES_112[5].answer, 'Rbc/a', '11.2-6 答案含 Rbc/a');
has(M.EXERCISES_112[5].answer, 'Rc²/a²', '11.2-6 答案含 Rc²/a²');
has(M.EXERCISES_112[6].answer, '脂肪', '11.2-7 答案含 脂肪');
has(M.EXERCISES_112[6].answer, '潮湿', '11.2-7 答案含 潮湿');

checkEx(M.EXERCISES_113, 'EXERCISES_113', 3);
has(M.EXERCISES_113[0].answer, '13.5 mm', '11.3-1 游标卡尺 13.5 mm');
has(M.EXERCISES_113[0].answer, '3.275 mm', '11.3-1 螺旋测微器 3.275 mm');
has(M.EXERCISES_113[0].answer, '0.5 mm', '11.3-1 游标读数 0.5 mm');
has(M.EXERCISES_113[0].answer, '0.275 mm', '11.3-1 可动刻度 0.275 mm');
has(M.EXERCISES_113[1].answer, '偏大', '11.3-2 电导率偏大');
has(M.EXERCISES_113[1].answer, '伏安法', '11.3-2 用伏安法');
has(M.EXERCISES_113[2].answer, '1.3 V', '11.3-3 U ＝ 1.3 V');
has(M.EXERCISES_113[2].answer, '0.31 A', '11.3-3 I ＝ 0.31 A');
has(M.EXERCISES_113[2].answer, '2.2×10⁻⁶', '11.3-3 ρ ＝ 2.2×10⁻⁶');
has(M.EXERCISES_113[2].answer, '3.17×10⁻⁷', '11.3-3 S ＝ 3.17×10⁻⁷');
// ── 4. 电路层（11.4 + 11.5 + 贯通）──
objOf('SERIES_CURRENT', Q4K, [
  ['对象', '串联电路中的电流'], ['依据', '11.4-1'], ['依据', '电荷量必然相等'],
  ['要点', '处处相等'], ['注意', '电容器'],
]);
objOf('PARALLEL_CURRENT', Q4K, [
  ['对象', '并联电路中的电流'], ['依据', '11.4-2'], ['依据', '之和'],
  ['要点', '之和'], ['注意', '平均'],
]);
objOf('SERIES_VOLTAGE', Q4K, [
  ['对象', '串联电路中的电压'], ['依据', '电势差'], ['依据', 'U03'],
  ['要点', '之和'], ['注意', '标量'],
]);
objOf('PARALLEL_VOLTAGE', Q4K, [
  ['对象', '并联电路中的电压'], ['依据', '11.4-2'], ['依据', '相同的电势'],
  ['要点', '相等'], ['注意', '导线'],
]);
objOf('SERIES_RESISTANCE', Q4K, [
  ['对象', '串联电路中的电阻'], ['依据', 'R ＝ R1 ＋ R2'], ['依据', 'n 个电阻'],
  ['要点', '大于任何一个'], ['注意', '最大分电阻'],
]);
objOf('PARALLEL_RESISTANCE', Q4K, [
  ['对象', '并联电路中的电阻'], ['依据', '1/R1'], ['依据', '倒数'],
  ['要点', 'R1R2/(R1 ＋ R2)'], ['注意', '直接相加'],
]);
objOf('VOLTAGE_DIVIDER', Q4K, [
  ['对象', '分压电路'], ['依据', '11.4-9'], ['依据', '0 和 U 之间'],
  ['要点', '滑片'], ['注意', '限流'],
]);
objOf('SERIES_DIVIDER', Q4K, [
  ['对象', '串联分压与并联分流'], ['依据', 'U1/U ＝ R1/(R1 ＋ R2)'], ['依据', '反比'],
  ['要点', '正比'], ['注意', '记反'],
]);

objOf('GALVANOMETER', Q4K, [
  ['对象', '表头'], ['依据', 'Ug ＝ IgRg'], ['依据', '满偏电流'], ['依据', '内阻'],
  ['要点', '三个参数'], ['注意', '独立'],
]);
objOf('VOLTMETER_CONVERT', Q4K, [
  ['对象', '改装成电压表'], ['依据', '串联'], ['依据', '分压电阻'],
  ['要点', 'U/Ig'], ['要点', 'RV'], ['注意', '不是并联'],
]);
objOf('AMMETER_CONVERT', Q4K, [
  ['对象', '改装成电流表'], ['依据', '并联'], ['依据', '分流电阻'],
  ['要点', 'IgRg/(I － Ig)'], ['要点', 'RA'], ['注意', '越小'],
]);
objOf('METER_CONVERT_EXAMPLE', Q4K, [
  ['对象', '表头改装例题'], ['依据', '30 Ω'], ['依据', '1 mA'], ['依据', '0.6 A'],
  ['依据', '5×10⁻²'], ['依据', '0.599'],
]);
objOf('METER_SCALE_MULTIPLE', Q4K, [
  ['对象', '多量程电表'], ['依据', '11.4-11'], ['依据', '11.4-12'],
  ['依据', '0〜100 V'], ['要点', '串联'], ['要点', '并联'], ['注意', '端点'],
]);

objOf('MULTIMETER', Q4K, [
  ['对象', '多用电表'], ['依据', '多功能仪表'], ['依据', '交流电压'],
  ['要点', '电阻'], ['注意', '选择开关'],
]);
objOf('MULTIMETER_DIAL', Q4K, [
  ['对象', '表盘'], ['依据', '三条刻度线'], ['依据', '11.5-1'],
  ['依据', '指针定位螺丝'], ['依据', '欧姆调零旋钮'],
  ['要点', '不均匀'], ['注意', '反向'],
]);
objOf('MULTIMETER_PREP', Q4K, [
  ['对象', '使用前的调整'], ['依据', '指针定位螺丝'], ['依据', 'OFF'],
  ['要点', '机械调零'], ['注意', '欧姆调零'],
]);
objOf('MEASURE_VOLTAGE', Q4K, [
  ['对象', '测量电压'], ['依据', '11.5-2'], ['依据', '红表笔'], ['依据', '量程'],
  ['要点', '并联'], ['注意', '反偏'],
]);
objOf('MEASURE_CURRENT', Q4K, [
  ['对象', '测量电流'], ['依据', '11.5-3'], ['依据', '串联'], ['依据', '红表笔流入'],
  ['要点', '断开'], ['注意', '短路'],
]);
objOf('MEASURE_RESISTANCE', Q4K, [
  ['对象', '测量电阻'], ['依据', '中间区域'], ['依据', '倍率'],
  ['要点', '乘倍率'], ['注意', '换挡'],
]);
objOf('OHM_ZERO', Q4K, [
  ['对象', '欧姆调零'], ['依据', '两支表笔直接接触'], ['依据', '欧姆调零旋钮'],
  ['要点', '右端'], ['注意', '换挡必重调'],
]);
objOf('MULTIMETER_RULES', Q4K, [
  ['对象', '使用规范'], ['依据', 'OFF'], ['依据', '红表笔'],
  ['要点', '五条规范'], ['注意', '交流电压最高挡'],
]);
objOf('DIGITAL_MULTIMETER', Q4K, [
  ['对象', '数字式多用电表'], ['依据', '11.5-4'], ['依据', '数字形式'],
  ['要点', '估读'], ['注意', '量程'],
]);
objOf('FAULT_DETECTION', Q4K, [
  ['对象', '检测电路故障'], ['依据', '2.5 V'], ['依据', '串联电路'],
  ['要点', '接近电源电压'], ['注意', '不是'],
]);

objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层'], ['依据', '11.1'], ['依据', '11.5'],
  ['要点', '链'], ['注意', '电阻率'],
]);
objOf('CHAPTER_SUMMARY', Q4K, [
  ['对象', '主线'], ['依据', 'I ＝ q/t'], ['依据', '多用电表'],
  ['要点', '主线'], ['注意', '第十二章'],
]);

checkEx(M.EXERCISES_114, 'EXERCISES_114', 5);
has(M.EXERCISES_114[0].answer, '范围是 0', '11.4-1 范围从 0 起');
has(M.EXERCISES_114[0].keyPoint, '分压接法', '11.4-1 要点含 分压接法');
has(M.EXERCISES_114[1].answer, 'R1/(R1＋R2)', '11.4-2 分压比');
has(M.EXERCISES_114[1].answer, '从 0 连续变到 U', '11.4-2 输出可到 0');
has(M.EXERCISES_114[2].answer, '80.4', '11.4-3 甲外接 80.4 Ω');
has(M.EXERCISES_114[2].answer, '87.5', '11.4-3 乙内接 87.5 Ω');
has(M.EXERCISES_114[2].answer, '乙', '11.4-3 结论选乙');
has(M.EXERCISES_114[3].answer, '9 500 Ω', '11.4-4 R1 ＝ 9 500 Ω');
has(M.EXERCISES_114[3].answer, '90 000 Ω', '11.4-4 R2 ＝ 90 000 Ω');
has(M.EXERCISES_114[4].answer, '0.408', '11.4-5 R1 ＝ 0.408 Ω');
has(M.EXERCISES_114[4].answer, '3.673', '11.4-5 R2 ＝ 3.673 Ω');

checkEx(M.EXERCISES_115, 'EXERCISES_115', 5);
has(M.EXERCISES_115[0].answer, '16 V', '11.5-1 ①约 16 V');
has(M.EXERCISES_115[0].answer, '10 mA', '11.5-1 ②10 mA 量程');
has(M.EXERCISES_115[0].answer, '×100', '11.5-1 ③×100 倍率');
has(M.EXERCISES_115[0].answer, '4.0 Ω', '11.5-1 ④约 4.0 Ω');
has(M.EXERCISES_115[1].answer, 'D、B、E', '11.5-2 步骤 D、B、E');
has(M.EXERCISES_115[2].answer, '红表笔', '11.5-3 红表笔接高电势');
has(M.EXERCISES_115[3].answer, '交流电压最高挡', '11.5-4 交流电压最高挡');
has(M.EXERCISES_115[4].answer, '接近电源电压', '11.5-5 断路判据');
// ── 5. 复习题 + TERM_LIST + NUM_LIST ──
checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 8);
has(M.EXERCISES_REVIEW_A[0].answer, '9.95', 'A-1 R总 ≈ 9.95 Ω');
has(M.EXERCISES_REVIEW_A[0].answer, '1.0 A', 'A-1 I ≈ 1.0 A');
has(M.EXERCISES_REVIEW_A[1].answer, '变暗', 'A-2 灯变暗');
has(M.EXERCISES_REVIEW_A[2].answer, '0.020', 'A-3 铜 0.020 Ω');
has(M.EXERCISES_REVIEW_A[2].answer, '2.9 Ω', 'A-3 铝 2.9 Ω');
has(M.EXERCISES_REVIEW_A[3].answer, '增大', 'A-4 等效电阻增大');
has(M.EXERCISES_REVIEW_A[4].answer, '40 Ω', 'A-5(1) 40 Ω');
has(M.EXERCISES_REVIEW_A[4].answer, '80 V', 'A-5(2) 80 V');
has(M.EXERCISES_REVIEW_A[5].answer, '×1', 'A-6(2) ×1');
has(M.EXERCISES_REVIEW_A[5].answer, '17.5 Ω', 'A-6(4) 约 17.5 Ω');
has(M.EXERCISES_REVIEW_A[6].answer, '2.5 V', 'A-7(2) 2.5 V 挡打表');
has(M.EXERCISES_REVIEW_A[6].answer, '0.5 A', 'A-7(2) 0.5 A 挡短路');
has(M.EXERCISES_REVIEW_A[7].answer, '串联', 'A-8 电压表串联');
has(M.EXERCISES_REVIEW_A[7].answer, '6 V', 'A-8 改用 6 V');

checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 6);
has(M.EXERCISES_REVIEW_B[0].answer, 'I ＝ qv', 'B-1 I ＝ qv');
has(M.EXERCISES_REVIEW_B[0].answer, '相反', 'B-1 方向与运动方向相反');
has(M.EXERCISES_REVIEW_B[1].answer, '210 Ω', 'B-2 甲内接 210 Ω');
has(M.EXERCISES_REVIEW_B[1].answer, '182', 'B-2 乙外接 182 Ω');
has(M.EXERCISES_REVIEW_B[1].answer, '内接', 'B-2 应选内接');
has(M.EXERCISES_REVIEW_B[2].answer, '分压接法', 'B-3(1) 分压接法');
has(M.EXERCISES_REVIEW_B[2].answer, 'A 端', 'B-3(2) 滑片置 A 端');
has(M.EXERCISES_REVIEW_B[2].answer, '5.6 Ω', 'B-3(3) 约 5.6 Ω');
has(M.EXERCISES_REVIEW_B[3].answer, '1 Ω', 'B-4 r ＝ 1 Ω');
has(M.EXERCISES_REVIEW_B[3].answer, '2.5 Ω', 'B-4 R13 ＝ 2.5 Ω');
has(M.EXERCISES_REVIEW_B[4].answer, '4.21', 'B-5 甲 R1 ≈ 4.21 Ω');
has(M.EXERCISES_REVIEW_B[4].answer, '37.9', 'B-5 甲 R2 ≈ 37.9 Ω');
has(M.EXERCISES_REVIEW_B[4].answer, '4.02', 'B-5 乙 R1 ≈ 4.02 Ω');
has(M.EXERCISES_REVIEW_B[4].answer, '42.1', 'B-5 乙 R2 ≈ 42.1 Ω');
has(M.EXERCISES_REVIEW_B[5].answer, '黑表笔', 'B-6(1) 黑表笔接 A');
has(M.EXERCISES_REVIEW_B[5].answer, '接近电源电压', 'B-6(2) 断路判据');

eq(M.TERM_LIST.length, 53, 'TERM_LIST 53 条');
{
  const seen = new Set();
  for (let i = 0; i < M.TERM_LIST.length; i++) {
    const t = M.TERM_LIST[i];
    eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
    nonEmpty(t['术语'], `TERM_LIST[${i}] 术语非空`);
    nonEmpty(t['定义'], `TERM_LIST[${i}] 定义非空`);
    nonEmpty(t['要点'], `TERM_LIST[${i}] 要点非空`);
    nonEmpty(t['注意'], `TERM_LIST[${i}] 注意非空`);
    ok(!seen.has(t['术语']), `TERM_LIST[${i}] 术语唯一`);
    seen.add(t['术语']);
  }
}
const TERM_NAMES = M.TERM_LIST.map((t) => t['术语']);
for (const nm of ['电源', '电流', '电阻', '电阻率', '电阻定律', '欧姆定律', '串联', '并联',
  '表头', '多用电表', '欧姆调零', '机械调零', '游标卡尺', '螺旋测微器', '伏安特性曲线', '超导现象']) {
  ok(TERM_NAMES.includes(nm), `TERM_LIST 含「${nm}」`);
}

eq(M.NUM_LIST.length, 32, 'NUM_LIST 32 条');
{
  const seen = new Set();
  for (let i = 0; i < M.NUM_LIST.length; i++) {
    const n = M.NUM_LIST[i];
    eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
    nonEmpty(n['对象'], `NUM_LIST[${i}] 对象非空`);
    nonEmpty(n['数值'], `NUM_LIST[${i}] 数值非空`);
    nonEmpty(n['含义'], `NUM_LIST[${i}] 含义非空`);
    nonEmpty(n['注意'], `NUM_LIST[${i}] 注意非空`);
    ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数字开头`);
    ok(!seen.has(n['对象']), `NUM_LIST[${i}] 对象名唯一`);
    seen.add(n['对象']);
  }
}
const NUM_NAMES = M.NUM_LIST.map((n) => n['对象']);
for (const nm of ['铜的电阻率', '铝的电阻率', '螺旋测微器精度', '游标卡尺 10 分度精度', '超导临界温度（1986 年前）']) {
  ok(NUM_NAMES.includes(nm), `NUM_LIST 含「${nm}」`);
}
// ── 6. 查询函数 ──
// 6.1 layerOf
fnNull('layerOf');
lf('电流层', '电流层', ['电流有多大'], ['q/t', 'neSv'], ['阻碍']);
lf('电阻层', '电阻层', ['阻碍'], ['游标卡尺', '螺旋测微器', 'Ω·m'], ['组合']);
lf('电路层', '电路层', ['等效'], ['多用电表', '欧姆调零', '选择开关'], ['重新定义']);
lf('电源', '电流层', ['电流'], ['q/t'], ['阻碍']);
lf('电阻率', '电阻层', ['阻碍'], ['电阻率'], ['组合']);
lf('串联', '电路层', ['等效'], ['串联'], ['重新定义']);
lf('电压表', '电路层', ['等效'], ['电压表'], ['重新定义']);
lf('电阻', '电阻层', ['阻碍'], ['电阻'], ['组合']);
lf('电流', '电流层', ['电流'], ['电流'], ['阻碍']);
lfe('随便', '没有命中任何一层的判据');

// 6.2 crossLayerOf
fnNull('crossLayerOf');
fnObj('crossLayerOf', '三层怎么串', Q4K, [['对象', '三层'], ['要点', '链'], ['注意', '电阻率']]);
fnObj('crossLayerOf', '本章主线', Q4K, [['对象', '主线'], ['依据', 'I ＝ q/t'], ['注意', '第十二章']]);
fnEmpty('crossLayerOf', '随便', Q4K, '问的不是三层关系');

// 6.3 exerciseOf
fnNull('exerciseOf');
fnObj('exerciseOf', '11.1-1', EXK, [['answer', '1.6×10⁻⁴']]);
fnObj('exerciseOf', '11.2-5', EXK, [['answer', '16R/9']]);
fnObj('exerciseOf', '11.3-1', EXK, [['answer', '3.275 mm']]);
fnObj('exerciseOf', '11.4-4', EXK, [['answer', '90 000 Ω']]);
fnObj('exerciseOf', '11.5-5', EXK, [['answer', '接近电源电压']]);
fnObj('exerciseOf', 'A-6', EXK, [['answer', '17.5 Ω']]);
fnObj('exerciseOf', 'B-3', EXK, [['answer', '5.6 Ω']]);
fnObj('exerciseOf', '鸟两爪', EXK, [['answer', '5.7×10⁻⁶']]);
fnObj('exerciseOf', '脂肪测量仪', EXK, [['answer', '脂肪']]);
eq(M.exerciseOf('11.2-5').no, 5, 'exerciseOf(11.2-5).no === 5');
eq(M.exerciseOf('A-6').no, 6, 'exerciseOf(A-6).no === 6');
fnEmpty('exerciseOf', '11.1-9', EXK, '没有命中任何一道练习');
fnEmpty('exerciseOf', '随便', EXK, '没有命中任何一道练习');

// 6.4 termOf
fnNull('termOf');
eq(M.termOf('电阻率') && M.termOf('电阻率')['术语'], '电阻率', 'termOf 精确 电阻率');
eq(M.termOf('导体的电阻率与温度') && M.termOf('导体的电阻率与温度')['术语'], '电阻率', 'termOf 长词优先 电阻率');
eq(M.termOf('伏安特性曲线的斜率') && M.termOf('伏安特性曲线的斜率')['术语'], '伏安特性曲线', 'termOf 长词优先 伏安特性曲线');
eq(M.termOf('螺旋测微器的读数') && M.termOf('螺旋测微器的读数')['术语'], '螺旋测微器', 'termOf 长词优先 螺旋测微器');
eq(M.termOf('伏安') && M.termOf('伏安')['术语'], '伏安特性曲线', 'termOf 术语包含查询');
eq(M.termOf('随便'), null, 'termOf 未命中 null');

// 6.5 numberOf
fnNull('numberOf');
eq(M.numberOf('铜的电阻率') && M.numberOf('铜的电阻率')['数值'], '1.7×10⁻⁸ Ω·m', 'numberOf 对象精确');
eq(M.numberOf('铝') && M.numberOf('铝')['数值'], '2.9×10⁻⁸ Ω·m', 'numberOf 对象包含查询');
eq(M.numberOf('0.5 mm') && M.numberOf('0.5 mm')['数值'], '0.5 mm', 'numberOf 数值精确');
eq(M.numberOf('铜的电阻率表') && M.numberOf('铜的电阻率表')['数值'], '1.7×10⁻⁸ Ω·m', 'numberOf 查询包含对象');
eq(M.numberOf('0.01') && M.numberOf('0.01')['数值'], '0.01 mm', 'numberOf 数值包含查询');
eq(M.numberOf('随便'), null, 'numberOf 未命中 null');

// 6.6 trapOf
fnNull('trapOf');
eq(M.trapOf('对') && M.trapOf('对')['a'], '对', 'trapOf 对');
eq(M.trapOf('错') && M.trapOf('错')['a'], '错', 'trapOf 错');
eq(M.trapOf(ALL_TRAPS[0]['q']) && M.trapOf(ALL_TRAPS[0]['q'])['q'], ALL_TRAPS[0]['q'], 'trapOf 题干精确');
eq(M.trapOf(ALL_TRAPS[0]['q'].slice(0, 8)) && M.trapOf(ALL_TRAPS[0]['q'].slice(0, 8))['q'], ALL_TRAPS[0]['q'], 'trapOf 查询包含题干');
eq(M.trapOf('随便'), null, 'trapOf 未命中 null');

// 6.7 55 个 route 函数：正向用自己 name 查自己、反查用别人的词查自己
const ROUTE_FN = {
  POWER_SOURCE: 'powerSourceOf', STEADY_FIELD: 'steadyFieldOf', STEADY_CURRENT: 'steadyCurrentOf',
  CURRENT_DEF: 'currentDefOf', CURRENT_DIRECTION: 'currentDirectionOf', CURRENT_UNIT: 'currentUnitOf',
  CURRENT_MICRO: 'currentMicroOf', DRIFT_SPEED: 'driftSpeedOf', FIELD_SETUP_SPEED: 'fieldSetupSpeedOf',
  BATTERY_CAPACITY: 'batteryCapacityOf',
  RESISTANCE: 'resistanceOf', UI_IMAGE: 'uiImageOf',
  RESISTANCE_LAW_EXPERIMENT: 'resistanceLawExperimentOf', RESISTANCE_LAW: 'resistanceLawOf',
  RESISTIVITY: 'resistivityOf', RESISTIVITY_TABLE: 'resistivityTableOf',
  RESISTIVITY_TEMP: 'resistivityTempOf', SUPERCONDUCTOR: 'superconductorOf',
  VI_CHARACTERISTIC: 'viCharacteristicOf', NONLINEAR_ELEMENT: 'nonlinearElementOf',
  VERNIER_CALIPER: 'vernierCaliperOf', VERNIER_PRINCIPLE: 'vernierPrincipleOf',
  VERNIER_READING: 'vernierReadingOf', MICROMETER: 'micrometerOf',
  MICROMETER_PRINCIPLE: 'micrometerPrincipleOf', MICROMETER_READING: 'micrometerReadingOf',
  RESISTIVITY_MEASURE: 'resistivityMeasureOf', AMMETER_CONNECTION: 'ammeterConnectionOf',
  ACCUMULATION_METHOD: 'accumulationMethodOf', TOOL_CHOICE: 'toolChoiceOf',
  SERIES_CURRENT: 'seriesCurrentOf', PARALLEL_CURRENT: 'parallelCurrentOf',
  SERIES_VOLTAGE: 'seriesVoltageOf', PARALLEL_VOLTAGE: 'parallelVoltageOf',
  SERIES_RESISTANCE: 'seriesResistanceOf', PARALLEL_RESISTANCE: 'parallelResistanceOf',
  VOLTAGE_DIVIDER: 'voltageDividerOf', SERIES_DIVIDER: 'seriesDividerOf',
  GALVANOMETER: 'galvanometerOf', VOLTMETER_CONVERT: 'voltmeterConvertOf',
  AMMETER_CONVERT: 'ammeterConvertOf', METER_CONVERT_EXAMPLE: 'meterConvertExampleOf',
  METER_SCALE_MULTIPLE: 'meterScaleMultipleOf',
  MULTIMETER: 'multimeterOf', MULTIMETER_DIAL: 'multimeterDialOf',
  MULTIMETER_PREP: 'multimeterPrepOf', MEASURE_VOLTAGE: 'measureVoltageOf',
  MEASURE_CURRENT: 'measureCurrentOf', MEASURE_RESISTANCE: 'measureResistanceOf',
  OHM_ZERO: 'ohmZeroOf', MULTIMETER_RULES: 'multimeterRulesOf',
  DIGITAL_MULTIMETER: 'digitalMultimeterOf', FAULT_DETECTION: 'faultDetectionOf',
  CROSS_LAYER: 'crossLayerObjectOf', CHAPTER_SUMMARY: 'chapterSummaryOf',
};
eq(Object.keys(ROUTE_FN).length, 55, 'ROUTE_FN 55 项');
for (const r of M.ROUTES) {
  const fn = ROUTE_FN[r.key];
  ok(typeof M[fn] === 'function', `route 函数 ${fn} 存在`);
  const o = M[fn](r.name);
  eq(keysOf(o), Q4K, `${fn}(${r.name}) 命中自己`);
  if (r.key !== 'MULTIMETER') fnEmpty(fn, '多用电表', Q4K, '问的是「多用电表」');
  fnNull(fn);
}
// ── 7. TRAPS 全量校验 ──
eq(M.TRAPS_ELECTRIC.length, 15, 'TRAPS_ELECTRIC 15 条');
eq(M.TRAPS_RESISTANCE.length, 17, 'TRAPS_RESISTANCE 17 条');
eq(M.TRAPS_CIRCUIT.length, 18, 'TRAPS_CIRCUIT 18 条');
eq(ALL_TRAPS.length, 50, 'TRAPS 合计 50 条');
{
  const seen = new Set();
  for (let i = 0; i < ALL_TRAPS.length; i++) {
    const t = ALL_TRAPS[i];
    eq(keysOf(t), TPK, `TRAPS[${i}] 字段集`);
    nonEmpty(t['q'], `TRAPS[${i}] 题干非空`);
    nonEmpty(t['why'], `TRAPS[${i}] 解析非空`);
    ok(t['a'] === '对' || t['a'] === '错', `TRAPS[${i}] a 只能是 对/错`);
    eq(t['ok'], t['a'] === '对', `TRAPS[${i}] ok 与 a 一致`);
    ok(!seen.has(t['q']), `TRAPS[${i}] 题干唯一`);
    seen.add(t['q']);
  }
}
for (const nm of ['TRAPS_ELECTRIC', 'TRAPS_RESISTANCE', 'TRAPS_CIRCUIT']) {
  const list = M[nm];
  ok(list.some((t) => t['a'] === '对'), `${nm} 含正向条目`);
  ok(list.some((t) => t['a'] === '错'), `${nm} 含否定条目`);
}
eq(ALL_TRAPS.filter((t) => t['a'] === '对').length, 8, 'TRAPS 正向 8 条');
eq(ALL_TRAPS.filter((t) => t['a'] === '错').length, 42, 'TRAPS 否定 42 条');
eq(M.trapOf('对')['ok'], true, 'trapOf(对).ok === true');
eq(M.trapOf('错')['ok'], false, 'trapOf(错).ok === false');

// ── 8. 汇总 ──
if (fails.length) {
  console.log(`\n失败 ${fails.length} 项：`);
  for (const f of fails) console.log('  ✗ ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
