// 物理测试层 · 必修3 第十二章 电能 能量守恒定律
// 对应事实层 phys_g1_u12.mjs（1090 行 / 125 导出 = 54 函数 + 71 常量）

import * as M from './phys_g1_u12.mjs';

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

const ALL_TRAPS = [...M.TRAPS_ELECTRIC, ...M.TRAPS_CIRCUIT, ...M.TRAPS_ENERGY];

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

// ── 板块 0：导出清单与函数类型 ──

const EXPECT_FN = [
  'energyConversionOf', 'currentWorkNatureOf', 'electricWorkOf', 'electricPowerOf', 'jouleLawOf',
  'heatPowerOf', 'motorEnergyOf', 'motorExampleOf', 'chargingBatteryOf', 'pureVsNonpureOf', 's1IntroOf',
  'closedCircuitOf', 'nonElectrostaticOf', 'emfOf', 'emfMeaningOf', 'closedOhmLawOf', 'emfDecomposeOf',
  'terminalVoltageOf', 'uiGraphClosedOf', 'openCircuitOf', 'shortCircuitOf', 'ohmmeterOf',
  'measureEmfOf', 'measureDataOf', 'measureOldBatteryOf', 'fruitBatteryOf', 'measureNoAmmeterOf',
  's2IntroOf', 's3IntroOf', 'measurePrincipleOf', 'measureAverageOf', 'measureAxisOf', 'measureShortCurrentOf',
  'energyConservationOf', 'energyDirectionOf', 'energyDissipationOf', 'energyQualityOf',
  'fossilEnergyOf', 'renewableOf', 'solarEnergyOf', 'hydroPowerOf', 'windPowerOf',
  'nuclearFissionOf', 'nuclearFusionOf', 'energyHistoryOf', 'energyPollutionOf', 'sustainableOf', 's4IntroOf',
  'layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

const EXPECT_OBJ = [
  'Q4F', 'LFF', 'TF', 'NMF',
  'UNIT_OPENING', 'LAYERS', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'ENERGY_CONVERSION', 'CURRENT_WORK_NATURE', 'ELECTRIC_WORK', 'ELECTRIC_POWER', 'JOULE_LAW',
  'HEAT_POWER', 'MOTOR_ENERGY', 'MOTOR_EXAMPLE', 'CHARGING_BATTERY', 'PURE_VS_NONPURE', 'S1_INTRO',
  'CLOSED_CIRCUIT', 'NON_ELECTROSTATIC', 'EMF', 'EMF_MEANING', 'CLOSED_OHM_LAW', 'EMF_DECOMPOSE',
  'TERMINAL_VOLTAGE', 'UI_GRAPH_CLOSED', 'OPEN_CIRCUIT', 'SHORT_CIRCUIT', 'OHMMETER',
  'MEASURE_EMF', 'MEASURE_DATA', 'MEASURE_OLD_BATTERY', 'FRUIT_BATTERY', 'MEASURE_NO_AMMETER',
  'S2_INTRO', 'S3_INTRO', 'MEASURE_PRINCIPLE', 'MEASURE_AVERAGE', 'MEASURE_AXIS', 'MEASURE_SHORT_CURRENT',
  'ENERGY_CONSERVATION', 'ENERGY_DIRECTION', 'ENERGY_DISSIPATION', 'ENERGY_QUALITY',
  'FOSSIL_ENERGY', 'RENEWABLE', 'SOLAR_ENERGY', 'HYDRO_POWER', 'WIND_POWER',
  'NUCLEAR_FISSION', 'NUCLEAR_FUSION', 'ENERGY_HISTORY', 'ENERGY_POLLUTION', 'SUSTAINABLE', 'S4_INTRO',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'EXERCISES_121', 'EXERCISES_122', 'EXERCISES_123', 'EXERCISES_124',
  'EXERCISES_REVIEW_A', 'EXERCISES_REVIEW_B',
  'TERM_LIST', 'NUM_LIST', 'TRAPS_ELECTRIC', 'TRAPS_CIRCUIT', 'TRAPS_ENERGY',
  'ROUTES', 'HINT',
];

const allKeys = Object.keys(M).sort();
eq(allKeys.length, EXPECT_FN.length + EXPECT_OBJ.length, '导出总数');
for (const n of EXPECT_FN) {
  ok(allKeys.includes(n), `导出缺函数 ${n}`);
  eq(typeof M[n], 'function', `${n} 是函数`);
}
for (const n of EXPECT_OBJ) {
  ok(allKeys.includes(n), `导出缺常量 ${n}`);
  ok(typeof M[n] !== 'function', `${n} 是常量`);
}

// 四字段常量内容
eq(M.Q4F.join(','), Q4K, 'Q4F 内容');
eq(M.LFF.join(','), LFK, 'LFF 内容');
eq(M.TF.join(','), TK, 'TF 内容');
eq(M.NMF.join(','), NK, 'NMF 内容');
eq(M.Q4F.length, 4, 'Q4F 四项');
eq(M.LFF.length, 4, 'LFF 四项');
eq(M.TF.length, 4, 'TF 四项');
eq(M.NMF.length, 4, 'NMF 四项');

// COVER 函数锚点：54 个函数全部被真实调用
const COVER = [
  M.energyConversionOf, M.currentWorkNatureOf, M.electricWorkOf, M.electricPowerOf, M.jouleLawOf,
  M.heatPowerOf, M.motorEnergyOf, M.motorExampleOf, M.chargingBatteryOf, M.pureVsNonpureOf, M.s1IntroOf,
  M.closedCircuitOf, M.nonElectrostaticOf, M.emfOf, M.emfMeaningOf, M.closedOhmLawOf, M.emfDecomposeOf,
  M.terminalVoltageOf, M.uiGraphClosedOf, M.openCircuitOf, M.shortCircuitOf, M.ohmmeterOf,
  M.measureEmfOf, M.measureDataOf, M.measureOldBatteryOf, M.fruitBatteryOf, M.measureNoAmmeterOf,
  M.s2IntroOf, M.s3IntroOf, M.measurePrincipleOf, M.measureAverageOf, M.measureAxisOf, M.measureShortCurrentOf,
  M.energyConservationOf, M.energyDirectionOf, M.energyDissipationOf, M.energyQualityOf,
  M.fossilEnergyOf, M.renewableOf, M.solarEnergyOf, M.hydroPowerOf, M.windPowerOf,
  M.nuclearFissionOf, M.nuclearFusionOf, M.energyHistoryOf, M.energyPollutionOf, M.sustainableOf, M.s4IntroOf,
  M.layerOf, M.crossLayerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 54, 'COVER 锚点数');
for (let i = 0; i < COVER.length; i++) eq(typeof COVER[i], 'function', `COVER[${i}] 是函数`);

// COVER_OBJ 对象锚点：48 个 Q4 对象 + 2 个贯通对象
const COVER_OBJ = [
  M.ENERGY_CONVERSION, M.CURRENT_WORK_NATURE, M.ELECTRIC_WORK, M.ELECTRIC_POWER, M.JOULE_LAW,
  M.HEAT_POWER, M.MOTOR_ENERGY, M.MOTOR_EXAMPLE, M.CHARGING_BATTERY, M.PURE_VS_NONPURE, M.S1_INTRO,
  M.CLOSED_CIRCUIT, M.NON_ELECTROSTATIC, M.EMF, M.EMF_MEANING, M.CLOSED_OHM_LAW, M.EMF_DECOMPOSE,
  M.TERMINAL_VOLTAGE, M.UI_GRAPH_CLOSED, M.OPEN_CIRCUIT, M.SHORT_CIRCUIT, M.OHMMETER,
  M.MEASURE_EMF, M.MEASURE_DATA, M.MEASURE_OLD_BATTERY, M.FRUIT_BATTERY, M.MEASURE_NO_AMMETER,
  M.S2_INTRO, M.S3_INTRO, M.MEASURE_PRINCIPLE, M.MEASURE_AVERAGE, M.MEASURE_AXIS, M.MEASURE_SHORT_CURRENT,
  M.ENERGY_CONSERVATION, M.ENERGY_DIRECTION, M.ENERGY_DISSIPATION, M.ENERGY_QUALITY,
  M.FOSSIL_ENERGY, M.RENEWABLE, M.SOLAR_ENERGY, M.HYDRO_POWER, M.WIND_POWER,
  M.NUCLEAR_FISSION, M.NUCLEAR_FUSION, M.ENERGY_HISTORY, M.ENERGY_POLLUTION, M.SUSTAINABLE, M.S4_INTRO,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
];
eq(COVER_OBJ.length, 50, 'COVER_OBJ 锚点数');
for (let i = 0; i < COVER_OBJ.length; i++) eq(keysOf(COVER_OBJ[i]), Q4K, `COVER_OBJ[${i}] 字段集`);

// ── 板块 1：章扉页与骨架 ──

objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文出处,章引言,核心问题,学习路径', [
  ['章号', '第十二章'],
  ['章名', '电能'],
  ['章名', '能量守恒定律'],
  ['书页', '78-103'],
  ['引文', '竭泽而渔'],
  ['引文出处', '吕氏春秋'],
  ['章引言', '内能可以转化成电能'],
  ['章引言', '为什么我们还要节约能源'],
  ['核心问题', '这段电路电流做了多少功'],
  ['核心问题', '整个闭合电路的电流'],
  ['核心问题', '能量总量变不变'],
  ['学习路径', 'W ＝ UIt'],
  ['学习路径', '电动势'],
  ['学习路径', '能量耗散'],
]);
eq(M.UNIT_OPENING['节数'], 4, 'UNIT_OPENING 四节');
eq(typeof M.UNIT_OPENING['节数'], 'number', 'UNIT_OPENING 节数是数字');

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '电功层'],
  ['三层划分', '闭合层'],
  ['三层划分', '守恒层'],
  ['三层划分', '12.1'],
  ['三层划分', '12.2'],
  ['三层划分', '12.3'],
  ['三层划分', '12.4'],
  ['合并依据', '12.2'],
  ['合并依据', '12.3'],
  ['合并依据', '测量手段'],
  ['合并依据', '尺度'],
  ['单一判据', '三问'],
  ['单一判据', '这段电路电流做了多少功'],
  ['单一判据', '电动势'],
  ['单一判据', '能量总量'],
  ['节次归属', '12.1 独立'],
  ['节次归属', '12.2 与 12.3 合并'],
  ['节次归属', '12.4 独立'],
  ['边界', '恒定电流'],
  ['边界', '不涉及交流电'],
  ['边界', '热力学第二定律'],
]);

objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '能量转化与守恒'],
  ['上游', '电功率'],
  ['上游', '焦耳定律'],
  ['上游', '非纯电阻'],
  ['下游', '电动势'],
  ['下游', '闭合电路欧姆定律'],
  ['下游', '能量守恒定律'],
  ['下游', '可持续发展'],
  ['关键量', '电功'],
  ['关键量', '电动势'],
  ['关键量', '内阻'],
  ['关键量', '路端电压'],
]);

ok(M.CONCEPT_MAP != null, 'CONCEPT_MAP 存在');
ok(M.UNIT_SKELETON != null, 'UNIT_SKELETON 存在');
ok(M.UNIT_OPENING != null, 'UNIT_OPENING 存在');

// ── 三层 ──

arr(M.LAYERS, 'LAYERS');
eq(M.LAYERS.length, 3, 'LAYERS 三层');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS 项字段集（${l['层']}）`);

lf('电功层', '电功层', ['电流做了多少功', '这些功变成了什么'], ['电功', '电功率', '焦耳定律', '发热功率', '非纯电阻', '电动机'], ['一段电路', '不追问', '整个回路']);
lf('电功率', '电功层', ['电流做了多少功'], ['电功', '焦耳定律'], ['一段电路']);
lf('焦耳定律', '电功层', ['这些功变成了什么'], ['Q＝I²Rt', '发热功率'], ['一段电路']);
lf('电动机', '电功层', ['这些功变成了什么'], ['非纯电阻', '机械功率'], ['一段电路']);
lf('电饭锅', '电功层', ['这段电路'], ['加热状态', '保温状态'], ['一段电路']);

lf('闭合层', '闭合层', ['整个闭合电路', '路端电压'], ['闭合电路', '电动势', '非静电力', '内阻', '路端电压', '短路', '电阻表'], ['电源内部', '不再单独讨论']);
lf('电动势', '闭合层', ['整个闭合电路'], ['电动势', '非静电力', 'E＝W/q'], ['电源内部']);
lf('内阻', '闭合层', ['整个闭合电路'], ['内阻'], ['电源内部']);
lf('路端电压', '闭合层', ['路端电压'], ['路端电压', 'U＝E－Ir'], ['电源内部']);
lf('电阻表', '闭合层', ['整个闭合电路'], ['电阻表', '欧姆表'], ['电源内部']);
lf('水果电池', '闭合层', ['整个闭合电路'], ['水果电池'], ['电源内部']);
lf('电阻箱', '闭合层', ['整个闭合电路'], ['电阻箱'], ['电源内部']);

lf('守恒层', '守恒层', ['能量总量变不变', '转化往哪个方向走', '为什么还要节约'], ['能量守恒定律', '方向性', '不可逆', '能量耗散', '品质', '化石能源', '可再生能源', '可持续发展'], ['只管能量', '不再回到具体电路']);
lf('能量守恒定律', '守恒层', ['能量总量'], ['能量守恒定律'], ['只管能量']);
lf('能量耗散', '守恒层', ['为什么还要节约'], ['能量耗散', '品质'], ['只管能量']);
lf('化石能源', '守恒层', ['转化往哪个方向走'], ['化石能源', '可再生能源'], ['只管能量']);
lf('可持续发展', '守恒层', ['为什么还要节约'], ['可持续发展'], ['只管能量']);
lf('温室效应', '守恒层', ['转化往哪个方向走'], ['温室效应'], ['只管能量']);
lf('新能源汽车', '守恒层', ['为什么还要节约'], ['新能源汽车'], ['只管能量']);

lfe('光合作用', '没有命中任何一层');
lfe('牛顿第二定律', '没有命中任何一层');
fnNull('layerOf');

// ── 四节导语 ──

objOf('S1_INTRO', Q4K, [
  ['对象', '12.1'],
  ['对象', '电路中的能量转化'],
  ['依据', '电热水壶'],
  ['依据', '电动机'],
  ['依据', '蓄电池充电'],
  ['要点', 'W ＝ UIt'],
  ['要点', 'P ＝ UI'],
  ['注意', '全部变成热'],
  ['注意', '分水岭'],
]);

objOf('S2_INTRO', Q4K, [
  ['对象', '12.2'],
  ['对象', '闭合电路的欧姆定律'],
  ['依据', '并联的小灯泡'],
  ['依据', '暗'],
  ['要点', '非静电力'],
  ['要点', '电动势'],
  ['要点', 'I ＝ E/(R＋r)'],
  ['注意', '电源内部'],
  ['注意', '内阻'],
  ['注意', '路端电压'],
]);

objOf('S3_INTRO', Q4K, [
  ['对象', '12.3'],
  ['对象', '电池电动势和内阻的测量'],
  ['依据', '电动势和内阻都是电源的重要参数'],
  ['依据', '多种方法'],
  ['要点', '电压表'],
  ['要点', '电流表'],
  ['要点', '滑动变阻器'],
  ['注意', '12.2'],
  ['注意', '不引入新的物理量'],
]);

objOf('S4_INTRO', Q4K, [
  ['对象', '12.4'],
  ['对象', '能源与可持续发展'],
  ['依据', '章首问题'],
  ['依据', '节约能源'],
  ['要点', '能量守恒定律'],
  ['要点', '能量耗散'],
  ['要点', '方向性'],
  ['要点', '可持续发展'],
  ['注意', '不再回到具体电路'],
  ['注意', '自然界整体'],
]);

// ── 板块 2：电功层 ──

objOf('ENERGY_CONVERSION', Q4K, [
  ['对象', '用电器的能量转化'],
  ['依据', '电热水壶'],
  ['依据', '内能'],
  ['要点', '电动机'],
  ['要点', '机械能'],
  ['注意', '蓄电池充电'],
  ['注意', '化学能'],
  ['注意', '电流做功'],
]);

objOf('CURRENT_WORK_NATURE', Q4K, [
  ['对象', '电流做功的实质'],
  ['依据', '恒定电场'],
  ['依据', '静电力'],
  ['要点', '定向移动'],
  ['注意', '电势能减少'],
  ['注意', '其他形式的能增加'],
]);

objOf('ELECTRIC_WORK', Q4K, [
  ['对象', '电功'],
  ['依据', 'UIt'],
  ['要点', '电压'],
  ['要点', '电流'],
  ['要点', '通电时间'],
  ['注意', '电荷量'],
  ['注意', '任一截面'],
]);

objOf('ELECTRIC_POWER', Q4K, [
  ['对象', '电功率'],
  ['依据', 'W/t'],
  ['依据', 'UI'],
  ['要点', '通电时间之比'],
  ['注意', '焦耳'],
  ['注意', '瓦特'],
  ['注意', '之比'],
]);

objOf('JOULE_LAW', Q4K, [
  ['对象', '焦耳定律'],
  ['依据', 'I²Rt'],
  ['要点', '二次方成正比'],
  ['要点', '电阻'],
  ['要点', '通电时间成正比'],
  ['注意', '焦耳'],
  ['注意', '实验'],
  ['注意', '纯电阻'],
]);

objOf('HEAT_POWER', Q4K, [
  ['对象', '发热功率'],
  ['依据', 'I²R'],
  ['要点', '发热的功率'],
  ['注意', 'W ＝ Q'],
  ['注意', '全部变成热'],
]);

objOf('MOTOR_ENERGY', Q4K, [
  ['对象', '电动机的能量分配'],
  ['依据', 'P机'],
  ['依据', 'P损'],
  ['要点', 'UI'],
  ['要点', 'I²R'],
  ['注意', '摩擦'],
  ['注意', '空气阻力'],
  ['注意', '线圈发热'],
]);

objOf('MOTOR_EXAMPLE', Q4K, [
  ['对象', '电动机功率例题'],
  ['依据', '6 Ω'],
  ['依据', '220 V'],
  ['依据', '5 A'],
  ['要点', '150 W'],
  ['注意', '1 100 W'],
  ['注意', '950 W'],
]);

objOf('CHARGING_BATTERY', Q4K, [
  ['对象', '正在充电的电池'],
  ['依据', '化学能'],
  ['要点', '内能'],
  ['注意', '非纯电阻'],
  ['注意', '输入功率'],
  ['注意', '发热功率'],
]);

objOf('PURE_VS_NONPURE', Q4K, [
  ['对象', '纯电阻电路与非纯电阻电路'],
  ['依据', 'W ＝ Q'],
  ['依据', 'I²Rt'],
  ['要点', 'W ＞ Q'],
  ['要点', 'P电 ＝ UI'],
  ['要点', 'P热 ＝ I²R'],
  ['注意', '电流做的功是否全部变成热'],
  ['注意', '电热水器'],
  ['注意', '电动机'],
]);

// 电功层 route 三态
fnObj('electricWorkOf', '电功', Q4K, [['对象', '电功'], ['依据', 'UIt']]);
fnObj('jouleLawOf', '焦耳定律', Q4K, [['对象', '焦耳定律'], ['依据', 'I²Rt']]);
fnObj('electricPowerOf', '电功率', Q4K, [['对象', '电功率']]);
fnObj('heatPowerOf', '发热功率', Q4K, [['对象', '发热功率']]);
fnObj('motorEnergyOf', '电动机的能量分配', Q4K, [['对象', '电动机的能量分配']]);
fnObj('motorExampleOf', '电动机功率例题', Q4K, [['对象', '电动机功率例题']]);
fnObj('chargingBatteryOf', '正在充电的电池', Q4K, [['对象', '正在充电的电池']]);
fnObj('pureVsNonpureOf', '纯电阻电路与非纯电阻电路', Q4K, [['对象', '纯电阻电路与非纯电阻电路']]);
fnObj('energyConversionOf', '用电器的能量转化', Q4K, [['对象', '用电器的能量转化']]);
fnObj('currentWorkNatureOf', '电流做功的实质', Q4K, [['对象', '电流做功的实质']]);
fnObj('s1IntroOf', '电路中的能量转化', Q4K, [['对象', '12.1']]);

fnEmpty('electricWorkOf', '闭合电路', Q4K, '问的是');
fnEmpty('jouleLawOf', '光合作用', Q4K, '没有命中');
fnEmpty('electricPowerOf', '光合作用', Q4K, '没有命中');
fnEmpty('heatPowerOf', '光合作用', Q4K, '没有命中');
fnEmpty('motorEnergyOf', '光合作用', Q4K, '没有命中');
fnEmpty('motorExampleOf', '光合作用', Q4K, '没有命中');
fnEmpty('chargingBatteryOf', '光合作用', Q4K, '没有命中');
fnEmpty('pureVsNonpureOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyConversionOf', '光合作用', Q4K, '没有命中');
fnEmpty('currentWorkNatureOf', '光合作用', Q4K, '没有命中');
fnEmpty('s1IntroOf', '光合作用', Q4K, '没有命中');
for (const fn of ['electricWorkOf', 'jouleLawOf', 'electricPowerOf', 'heatPowerOf', 'motorEnergyOf', 'motorExampleOf', 'chargingBatteryOf', 'pureVsNonpureOf', 'energyConversionOf', 'currentWorkNatureOf', 's1IntroOf']) fnNull(fn);

// 12.1 四题
checkEx(M.EXERCISES_121, 'EXERCISES_121', 4);
has(M.EXERCISES_121[0].answer, '正比', '12.1-1 串联正比');
has(M.EXERCISES_121[0].answer, '反比', '12.1-1 并联反比');
has(M.EXERCISES_121[1].answer, '加热', '12.1-2 加热状态');
has(M.EXERCISES_121[1].answer, '保温', '12.1-2 保温状态');
has(M.EXERCISES_121[1].answer, '1 : 1', '12.1-2 比值');
has(M.EXERCISES_121[1].answer, '短路', '12.1-2 S 接通短路 R1');
has(M.EXERCISES_121[2].answer, 'RD', '12.1-3 RD');
has(M.EXERCISES_121[2].answer, '25 Ω', '12.1-3 25 欧');
has(M.EXERCISES_121[2].answer, '50 Ω', '12.1-3 50 欧');
ok(M.EXERCISES_121[2].answer.indexOf('RD ＞ RA ＞ RC ＞ RB') >= 0, '12.1-3 排序正确');
has(M.EXERCISES_121[3].answer, '165 V', '12.1-4 UA');
has(M.EXERCISES_121[3].answer, '908 W', '12.1-4 PA');
has(M.EXERCISES_121[3].answer, '644 W', '12.1-4 并联后 PA');
has(M.EXERCISES_121[3].answer, '483 W', '12.1-4 并联后 PB');
has(M.EXERCISES_121[3].keyPoint, '两条输电线', '12.1-4 要点提两条输电线');

// ── 板块 3：闭合层 ──

objOf('CLOSED_CIRCUIT', Q4K, [
  ['对象', '闭合电路'],
  ['依据', '导线'],
  ['依据', '电源'],
  ['依据', '用电器'],
  ['要点', '外电路'],
  ['要点', '内电路'],
  ['注意', '内阻'],
  ['注意', '串联'],
]);

objOf('NON_ELECTROSTATIC', Q4K, [
  ['依据', '正电荷'],
  ['依据', '负极'],
  ['依据', '正极'],
  ['依据', '静电力方向相反'],
  ['要点', '化学作用'],
  ['要点', '电磁作用'],
  ['注意', '非静电力做功'],
  ['注意', '电势能'],
]);

objOf('EMF', Q4K, [
  ['对象', '电动势'],
  ['依据', 'W/q'],
  ['要点', '非静电力所做的功'],
  ['要点', '电荷量之比'],
  ['注意', '伏特'],
  ['注意', '跟外电路无关'],
  ['注意', '体积'],
]);

objOf('EMF_MEANING', Q4K, [
  ['对象', '电动势的数值意义'],
  ['依据', '1 C'],
  ['依据', '负极'],
  ['依据', '正极'],
  ['要点', '本领'],
  ['注意', '电场强度'],
]);

objOf('CLOSED_OHM_LAW', Q4K, [
  ['对象', '闭合电路的欧姆定律'],
  ['依据', 'I ＝ E/(R＋r)'],
  ['要点', '成正比'],
  ['要点', '成反比'],
  ['注意', '能量守恒'],
  ['注意', '不是部分电路欧姆定律的推广'],
]);

objOf('EMF_DECOMPOSE', Q4K, [
  ['对象', '电动势的分解'],
  ['依据', 'U外'],
  ['依据', 'U内'],
  ['要点', 'IR'],
  ['要点', 'Ir'],
  ['注意', '电势降落之和'],
]);

objOf('TERMINAL_VOLTAGE', Q4K, [
  ['对象', '路端电压'],
  ['依据', 'U ＝ E － Ir'],
  ['要点', '外电阻 R 减小'],
  ['要点', '电流 I 增大'],
  ['要点', '路端电压 U 减小'],
  ['注意', '负载'],
  ['注意', '外电路的电势降落'],
]);

objOf('UI_GRAPH_CLOSED', Q4K, [
  ['对象', '闭合电路的 U-I 图像'],
  ['依据', '直线'],
  ['要点', '纵轴截距'],
  ['要点', '电动势'],
  ['要点', '斜率绝对值'],
  ['要点', '内阻'],
  ['注意', '断路'],
  ['注意', '短路电流'],
]);

objOf('OPEN_CIRCUIT', Q4K, [
  ['对象', '断路'],
  ['依据', '外电路断开'],
  ['依据', '电流 I 为 0'],
  ['要点', 'U ＝ E'],
  ['注意', '测量电源的电动势'],
]);

objOf('SHORT_CIRCUIT', Q4K, [
  ['对象', '电源短路'],
  ['依据', 'R ＝ 0'],
  ['依据', 'I ＝ E/r'],
  ['要点', '内阻 r 很小'],
  ['要点', '铅蓄电池'],
  ['要点', '干电池'],
  ['注意', '烧坏电源'],
  ['注意', '火灾'],
  ['注意', '绝对不允许'],
]);

objOf('OHMMETER', Q4K, [
  ['对象', '电阻表的原理'],
  ['依据', 'Ig'],
  ['依据', 'RΩ'],
  ['依据', 'Rx'],
  ['要点', 'Rg'],
  ['要点', '总电阻'],
  ['注意', '一一对应'],
  ['注意', '刻度不均匀'],
]);

objOf('MEASURE_EMF', Q4K, [
  ['对象', '测量电动势和内阻的思路'],
  ['依据', 'E ＝ U ＋ Ir'],
  ['依据', '两组 U、I'],
  ['要点', '电压表'],
  ['要点', '电流表'],
  ['要点', '滑动变阻器'],
  ['注意', '误差'],
  ['注意', 'U-I 图像'],
]);

objOf('MEASURE_DATA', Q4K, [
  ['对象', 'U-I 图像处理实验数据'],
  ['依据', '纵轴取 U'],
  ['依据', '横轴取 I'],
  ['要点', '交点'],
  ['要点', '电动势'],
  ['要点', '斜率绝对值'],
  ['注意', '电压轴起点'],
  ['注意', '不从 0 开始'],
]);

objOf('MEASURE_OLD_BATTERY', Q4K, [
  ['对象', '参考案例一'],
  ['依据', '滑动变阻器'],
  ['依据', '多组 U 和 I'],
  ['要点', 'U-I 图像'],
  ['注意', '干电池'],
  ['注意', '内阻'],
]);

objOf('FRUIT_BATTERY', Q4K, [
  ['对象', '参考案例二'],
  ['依据', '铜片'],
  ['依据', '锌片'],
  ['依据', '梨'],
  ['依据', '正极'],
  ['依据', '负极'],
  ['要点', '电阻箱'],
  ['注意', '内阻'],
  ['注意', '迅速'],
]);

objOf('MEASURE_NO_AMMETER', Q4K, [
  ['对象', '无电流表时的测法'],
  ['依据', '电阻箱'],
  ['依据', '电压表'],
  ['要点', 'I ＝ U/R'],
  ['要点', 'U-I 图像'],
  ['注意', '电阻箱两端电压'],
  ['注意', '路端电压'],
]);

objOf('MEASURE_PRINCIPLE', Q4K, [
  ['对象', '实验原理与器材'],
  ['依据', 'E ＝ U ＋ Ir'],
  ['要点', '两组数据'],
  ['注意', '电压表'],
  ['注意', '电流表'],
  ['注意', '滑动变阻器'],
  ['注意', '并联'],
  ['注意', '干路'],
]);

objOf('MEASURE_AVERAGE', Q4K, [
  ['对象', '多组联立求平均'],
  ['依据', '若干组联立方程'],
  ['要点', '平均值'],
  ['注意', '误差'],
  ['注意', '多次测量'],
]);

objOf('MEASURE_AXIS', Q4K, [
  ['对象', '坐标轴起点的调整'],
  ['依据', '很小区域'],
  ['依据', '电压轴'],
  ['依据', '起点'],
  ['要点', '分散'],
  ['注意', '物理意义不变'],
  ['注意', '截距'],
]);

objOf('MEASURE_SHORT_CURRENT', Q4K, [
  ['对象', '由直线求短路电流'],
  ['依据', 'U 轴交点'],
  ['依据', '电源电动势'],
  ['要点', '短路电流'],
  ['要点', 'I短'],
  ['注意', 'r ＝ E/I短'],
  ['注意', '斜率'],
]);

// 闭合层 route 三态
fnObj('closedCircuitOf', '闭合电路', Q4K, [['对象', '闭合电路']]);
fnObj('nonElectrostaticOf', '非静电力', Q4K, [['对象', '非静电力']]);
fnObj('emfOf', '电动势', Q4K, [['对象', '电动势'], ['依据', 'W/q']]);
fnObj('emfMeaningOf', '电动势的数值意义', Q4K, [['对象', '电动势的数值意义']]);
fnObj('closedOhmLawOf', '闭合电路的欧姆定律', Q4K, [['对象', '闭合电路的欧姆定律']]);
fnObj('emfDecomposeOf', '电动势的分解', Q4K, [['对象', '电动势的分解']]);
fnObj('terminalVoltageOf', '路端电压与负载的关系', Q4K, [['对象', '路端电压']]);
fnObj('uiGraphClosedOf', '闭合电路的 U-I 图像', Q4K, [['对象', '闭合电路的 U-I 图像']]);
fnObj('openCircuitOf', '断路', Q4K, [['对象', '断路']]);
fnObj('shortCircuitOf', '电源短路', Q4K, [['对象', '电源短路']]);
fnObj('ohmmeterOf', '电阻表的原理', Q4K, [['对象', '电阻表的原理']]);
fnObj('measureEmfOf', '测量电动势和内阻的思路', Q4K, [['对象', '测量电动势和内阻的思路']]);
fnObj('measureDataOf', 'U-I 图像处理实验数据', Q4K, [['对象', 'U-I 图像处理实验数据']]);
fnObj('measureOldBatteryOf', '参考案例一：测干电池', Q4K, [['对象', '参考案例一']]);
fnObj('fruitBatteryOf', '参考案例二：测水果电池', Q4K, [['对象', '参考案例二']]);
fnObj('measureNoAmmeterOf', '无电流表时的测法', Q4K, [['对象', '无电流表时的测法']]);
fnObj('measurePrincipleOf', '实验原理与器材', Q4K, [['对象', '实验原理与器材']]);
fnObj('measureAverageOf', '多组联立求平均', Q4K, [['对象', '多组联立求平均']]);
fnObj('measureAxisOf', '坐标轴起点的调整', Q4K, [['对象', '坐标轴起点的调整']]);
fnObj('measureShortCurrentOf', '由直线求短路电流', Q4K, [['对象', '由直线求短路电流']]);
fnObj('s2IntroOf', '12.2 闭合电路的欧姆定律', Q4K, [['对象', '12.2']]);
fnObj('s3IntroOf', '电池电动势和内阻的测量', Q4K, [['对象', '12.3']]);

fnEmpty('closedCircuitOf', '光合作用', Q4K, '没有命中');
fnEmpty('nonElectrostaticOf', '光合作用', Q4K, '没有命中');
fnEmpty('emfOf', '光合作用', Q4K, '没有命中');
fnEmpty('emfMeaningOf', '光合作用', Q4K, '没有命中');
fnEmpty('closedOhmLawOf', '光合作用', Q4K, '没有命中');
fnEmpty('emfDecomposeOf', '光合作用', Q4K, '没有命中');
fnEmpty('terminalVoltageOf', '光合作用', Q4K, '没有命中');
fnEmpty('uiGraphClosedOf', '光合作用', Q4K, '没有命中');
fnEmpty('openCircuitOf', '光合作用', Q4K, '没有命中');
fnEmpty('shortCircuitOf', '光合作用', Q4K, '没有命中');
fnEmpty('ohmmeterOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureEmfOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureDataOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureOldBatteryOf', '光合作用', Q4K, '没有命中');
fnEmpty('fruitBatteryOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureNoAmmeterOf', '光合作用', Q4K, '没有命中');
fnEmpty('measurePrincipleOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureAverageOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureAxisOf', '光合作用', Q4K, '没有命中');
fnEmpty('measureShortCurrentOf', '光合作用', Q4K, '没有命中');
fnEmpty('s2IntroOf', '光合作用', Q4K, '没有命中');
fnEmpty('s3IntroOf', '光合作用', Q4K, '没有命中');
for (const fn of ['closedCircuitOf', 'nonElectrostaticOf', 'emfOf', 'emfMeaningOf', 'closedOhmLawOf', 'emfDecomposeOf', 'terminalVoltageOf', 'uiGraphClosedOf', 'openCircuitOf', 'shortCircuitOf', 'ohmmeterOf', 'measureEmfOf', 'measureDataOf', 'measureOldBatteryOf', 'fruitBatteryOf', 'measureNoAmmeterOf', 'measurePrincipleOf', 'measureAverageOf', 'measureAxisOf', 'measureShortCurrentOf', 's2IntroOf', 's3IntroOf']) fnNull(fn);

// 12.2 七题
checkEx(M.EXERCISES_122, 'EXERCISES_122', 7);
has(M.EXERCISES_122[0].answer, 'V·A', '12.2-1 单位 V·A');
has(M.EXERCISES_122[0].answer, '电源的总功率', '12.2-1 总功率');
has(M.EXERCISES_122[1].answer, '1.6 Ω', '12.2-2 每节内阻');
has(M.EXERCISES_122[1].keyPoint, '别漏乘 2', '12.2-2 要点提乘 2');
has(M.EXERCISES_122[2].answer, '16.7 A', '12.2-3 短路电流');
has(M.EXERCISES_122[3].answer, '0.5 Ω', '12.2-4 内阻');
has(M.EXERCISES_122[3].answer, '3.7 V', '12.2-4 并联路端电压');
has(M.EXERCISES_122[3].answer, '4.3 V', '12.2-4 串联路端电压');
has(M.EXERCISES_122[4].answer, '5 节', '12.2-5 最少节数');
has(M.EXERCISES_122[4].answer, '10 Ω', '12.2-5 分压电阻');
has(M.EXERCISES_122[5].answer, '并联', '12.2-6 并联');
has(M.EXERCISES_122[5].answer, 'Ir 增大', '12.2-6 内压降增大');
has(M.EXERCISES_122[5].answer, '路端电压减小', '12.2-6 路端电压减小');
has(M.EXERCISES_122[6].answer, '37 W·h', '12.2-7 额定能量');
has(M.EXERCISES_122[6].answer, '可以带上飞机', '12.2-7 结论');

// 12.3 三题
checkEx(M.EXERCISES_123, 'EXERCISES_123', 3);
has(M.EXERCISES_123[0].answer, '2.0 V', '12.3-1 电动势约值');
has(M.EXERCISES_123[0].answer, '0.08 Ω', '12.3-1 内阻约值');
has(M.EXERCISES_123[0].answer, '作图拟合', '12.3-1 注明作图拟合');
has(M.EXERCISES_123[1].answer, '电阻箱', '12.3-2 电阻箱');
has(M.EXERCISES_123[1].answer, 'I ＝ U/R', '12.3-2 电流由 U/R 反算');
has(M.EXERCISES_123[1].keyPoint, '改接在电阻箱两端', '12.3-2 要点改接');
has(M.EXERCISES_123[2].answer, '0.828', '12.3-3 第一组电压');
has(M.EXERCISES_123[2].answer, '220 μA', '12.3-3 最大电流');
has(M.EXERCISES_123[2].answer, '0.95 V', '12.3-3 电动势约值');
has(M.EXERCISES_123[2].answer, '1.2×10³ Ω', '12.3-3 内阻约值');
has(M.EXERCISES_123[2].keyPoint, '减去 Rg', '12.3-3 要点减电流表内阻');

// ── 板块 4：守恒层 + 贯通 ──

objOf('ENERGY_CONSERVATION', Q4K, [
  ['对象', '能量守恒定律'],
  ['依据', '凭空产生'],
  ['依据', '凭空消失'],
  ['依据', '转化'],
  ['依据', '转移'],
  ['要点', 'law of energy conservation'],
  ['注意', '机械能守恒定律'],
  ['注意', '闭合电路'],
]);

objOf('ENERGY_DIRECTION', Q4K, [
  ['对象', '方向性'],
  ['依据', '热现象'],
  ['依据', '不可逆'],
  ['要点', '自发发生'],
  ['注意', '热量'],
  ['注意', '重新利用'],
]);

objOf('ENERGY_DISSIPATION', Q4K, [
  ['对象', '能量的耗散'],
  ['依据', '燃料燃烧'],
  ['依据', '环境的内能'],
  ['依据', '很难再收集'],
  ['要点', '能量的耗散'],
  ['注意', '方向性'],
]);

objOf('ENERGY_QUALITY', Q4K, [
  ['对象', '能量的品质'],
  ['依据', '数量上虽未减少'],
  ['依据', '品质上降低'],
  ['要点', '便于利用'],
  ['要点', '不便于利用'],
  ['注意', '能源危机'],
  ['注意', '节约能源'],
]);

objOf('FOSSIL_ENERGY', Q4K, [
  ['依据', '煤炭'],
  ['依据', '石油'],
  ['依据', '天然气'],
  ['依据', '化石能源'],
  ['要点', '不可再生能源'],
  ['注意', '古代植物和动物'],
]);

objOf('RENEWABLE', Q4K, [
  ['对象', '可再生能源'],
  ['依据', '水能'],
  ['依据', '风能'],
  ['依据', '可以再生'],
  ['要点', '太阳能'],
  ['注意', '有条件的'],
  ['注意', '有代价的'],
]);

objOf('SOLAR_ENERGY', Q4K, [
  ['对象', '太阳能的转化链'],
  ['依据', '水能'],
  ['依据', '风能'],
  ['依据', '电能'],
  ['依据', '化学能'],
  ['要点', '蒸发形成云'],
  ['要点', '光合作用'],
  ['注意', '太阳能电池'],
  ['注意', '影响很小'],
]);

objOf('HYDRO_POWER', Q4K, [
  ['对象', '水力发电'],
  ['依据', '可再生能源'],
  ['依据', '水电站'],
  ['要点', '火电'],
  ['要点', '成本低'],
  ['注意', '3×10⁸ kW'],
  ['注意', '四分之一'],
]);

objOf('WIND_POWER', Q4K, [
  ['对象', '风能发电'],
  ['依据', '风车田'],
  ['要点', '西北'],
  ['要点', '华北'],
  ['要点', '华东'],
  ['要点', '西南'],
  ['注意', '全球第一'],
]);

objOf('NUCLEAR_FISSION', Q4K, [
  ['对象', '核裂变发电'],
  ['依据', '质量较大的原子核'],
  ['依据', '裂变'],
  ['要点', '可控核裂变'],
  ['要点', '核电站'],
  ['注意', '核废料'],
  ['注意', '放射性'],
]);

objOf('NUCLEAR_FUSION', Q4K, [
  ['对象', '核聚变'],
  ['依据', '质量较小的原子核'],
  ['依据', '聚合'],
  ['要点', '产能效率'],
  ['要点', '核废料'],
  ['注意', '21 世纪中叶'],
]);

objOf('ENERGY_HISTORY', Q4K, [
  ['对象', '三个时期'],
  ['依据', '柴薪时期'],
  ['依据', '煤炭时期'],
  ['依据', '石油时期'],
  ['要点', '火的使用'],
  ['要点', '蒸汽机'],
  ['注意', '多能源结构'],
]);

objOf('ENERGY_POLLUTION', Q4K, [
  ['依据', '二氧化碳'],
  ['依据', '温室效应'],
  ['依据', '二氧化硫'],
  ['依据', '酸雨'],
  ['要点', '氮的氧化物'],
  ['要点', '光化学烟雾'],
  ['注意', '浮尘'],
  ['注意', '海平面上升'],
]);

objOf('SUSTAINABLE', Q4K, [
  ['对象', '可持续发展'],
  ['依据', '当代人的需求'],
  ['依据', '子孙后代'],
  ['要点', '节能'],
  ['要点', '可再生能源'],
  ['注意', '能源安全观'],
  ['注意', '生态文明'],
]);

objOf('S4_INTRO', Q4K, [
  ['对象', '12.4'],
  ['依据', '章首问题'],
  ['要点', '能量守恒定律'],
  ['要点', '能量耗散'],
  ['要点', '可持续发展'],
  ['注意', '不再回到具体电路'],
]);

// 守恒层 route 三态
fnObj('energyConservationOf', '能量守恒定律', Q4K, [['对象', '能量守恒定律']]);
fnObj('energyDirectionOf', '能量转移或转化的方向性', Q4K, [['对象', '方向性']]);
fnObj('energyDissipationOf', '能量的耗散', Q4K, [['对象', '能量的耗散']]);
fnObj('energyQualityOf', '能量的品质', Q4K, [['对象', '能量的品质']]);
fnObj('fossilEnergyOf', '化石能源与不可再生能源', Q4K, [['依据', '化石能源']]);
fnObj('renewableOf', '可再生能源', Q4K, [['对象', '可再生能源']]);
fnObj('solarEnergyOf', '太阳能的转化链', Q4K, [['对象', '太阳能的转化链']]);
fnObj('hydroPowerOf', '水力发电', Q4K, [['对象', '水力发电']]);
fnObj('windPowerOf', '风能发电', Q4K, [['对象', '风能发电']]);
fnObj('nuclearFissionOf', '核裂变发电', Q4K, [['对象', '核裂变发电']]);
fnObj('nuclearFusionOf', '核聚变', Q4K, [['对象', '核聚变']]);
fnObj('energyHistoryOf', '人类利用能源的三个时期', Q4K, [['对象', '三个时期']]);
fnObj('energyPollutionOf', '化石能源带来的环境问题', Q4K, [['依据', '温室效应']]);
fnObj('sustainableOf', '可持续发展', Q4K, [['对象', '可持续发展']]);
fnObj('s4IntroOf', '能源与可持续发展', Q4K, [['对象', '12.4']]);

fnEmpty('energyConservationOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyDirectionOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyDissipationOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyQualityOf', '光合作用', Q4K, '没有命中');
fnEmpty('fossilEnergyOf', '光合作用', Q4K, '没有命中');
fnEmpty('renewableOf', '光合作用', Q4K, '没有命中');
fnEmpty('solarEnergyOf', '光合作用', Q4K, '没有命中');
fnEmpty('hydroPowerOf', '光合作用', Q4K, '没有命中');
fnEmpty('windPowerOf', '光合作用', Q4K, '没有命中');
fnEmpty('nuclearFissionOf', '光合作用', Q4K, '没有命中');
fnEmpty('nuclearFusionOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyHistoryOf', '光合作用', Q4K, '没有命中');
fnEmpty('energyPollutionOf', '光合作用', Q4K, '没有命中');
fnEmpty('sustainableOf', '光合作用', Q4K, '没有命中');
fnEmpty('s4IntroOf', '光合作用', Q4K, '没有命中');
for (const fn of ['energyConservationOf', 'energyDirectionOf', 'energyDissipationOf', 'energyQualityOf', 'fossilEnergyOf', 'renewableOf', 'solarEnergyOf', 'hydroPowerOf', 'windPowerOf', 'nuclearFissionOf', 'nuclearFusionOf', 'energyHistoryOf', 'energyPollutionOf', 'sustainableOf', 's4IntroOf']) fnNull(fn);

// 12.4 六题
checkEx(M.EXERCISES_124, 'EXERCISES_124', 6);
has(M.EXERCISES_124[0].answer, '不可逆', '12.4-1 不可逆');
has(M.EXERCISES_124[0].answer, '品质上降低', '12.4-1 品质降低');
has(M.EXERCISES_124[1].answer, '电能转化为光能', '12.4-2 电灯');
has(M.EXERCISES_124[1].keyPoint, '开放题', '12.4-2 标开放');
has(M.EXERCISES_124[2].answer, '3.3 m', '12.4-3 最大上升高度');
has(M.EXERCISES_124[2].answer, '5.1 m/s', '12.4-3 站台速度');
has(M.EXERCISES_124[2].answer, '储能', '12.4-3 设计意图');
has(M.EXERCISES_124[3].answer, '7.1×10⁵ W', '12.4-4 风功率');
has(M.EXERCISES_124[3].answer, '1.4×10⁵ W', '12.4-4 电功率');
has(M.EXERCISES_124[3].keyPoint, 'v³', '12.4-4 要点提 v³');
has(M.EXERCISES_124[4].answer, '8.1×10⁶ J', '12.4-5 可利用太阳能');
has(M.EXERCISES_124[4].keyPoint, '14 400 s', '12.4-5 要点换秒');
has(M.EXERCISES_124[5].answer, '9×10⁹ W', '12.4-6 发电功率');
has(M.EXERCISES_124[5].answer, 'ρQ', '12.4-6 质量流量');
has(M.EXERCISES_124[5].keyPoint, '开放', '12.4-6 第 (2) 问开放');

// 贯通对象
has(M.CROSS_LAYER['依据'], '电功层', 'CROSS_LAYER 依据提电功层');
has(M.CROSS_LAYER['依据'], '闭合层', 'CROSS_LAYER 依据提闭合层');
has(M.CROSS_LAYER['依据'], '守恒层', 'CROSS_LAYER 依据提守恒层');
has(M.CROSS_LAYER['要点'], '逐级放大', 'CROSS_LAYER 要点逐级放大');
has(M.CROSS_LAYER['注意'], '判据的尺度', 'CROSS_LAYER 注意判据尺度');
has(M.CHAPTER_SUMMARY['依据'], '电流做功', 'CHAPTER_SUMMARY 依据电流做功');
has(M.CHAPTER_SUMMARY['依据'], '闭合电路', 'CHAPTER_SUMMARY 依据闭合电路');
has(M.CHAPTER_SUMMARY['依据'], '能量守恒', 'CHAPTER_SUMMARY 依据能量守恒');
has(M.CHAPTER_SUMMARY['要点'], '节约', 'CHAPTER_SUMMARY 要点节约');

fnObj('crossLayerOf', '三层怎么串起来', Q4K, [['对象', '本章三层怎么串起来']]);
fnObj('crossLayerOf', '本章主线', Q4K, [['对象', '本章主线']]);
fnEmpty('crossLayerOf', '光合作用', Q4K, '三层');
fnNull('crossLayerOf');

// ── 板块 5：复习题 + TERM_LIST + NUM_LIST ──

checkEx(M.EXERCISES_REVIEW_A, 'EXERCISES_REVIEW_A', 7);
has(M.EXERCISES_REVIEW_A[0].answer, '33 J', 'A-1 关屏每张');
has(M.EXERCISES_REVIEW_A[0].answer, '89 J', 'A-1 开屏每张');
has(M.EXERCISES_REVIEW_A[0].answer, '1.3×10⁴ J', 'A-1 总电能');
has(M.EXERCISES_REVIEW_A[1].answer, '56%', 'A-2 效率');
has(M.EXERCISES_REVIEW_A[1].answer, '6.72×10⁵ J', 'A-2 水吸热');
has(M.EXERCISES_REVIEW_A[2].answer, '36 mW', 'A-3 黄光功率');
has(M.EXERCISES_REVIEW_A[2].answer, '2 240 W', 'A-3 广告牌总功率');
has(M.EXERCISES_REVIEW_A[2].keyPoint, '1.4 V', 'A-3 要点用红光电压');
has(M.EXERCISES_REVIEW_A[3].answer, '1.2 A', 'A-4 工作点电流');
has(M.EXERCISES_REVIEW_A[3].answer, '3.6 V', 'A-4 工作点电压');
has(M.EXERCISES_REVIEW_A[3].answer, '4.32 W', 'A-4 输出功率');
has(M.EXERCISES_REVIEW_A[3].answer, '2 : 3', 'A-4 功率比');
has(M.EXERCISES_REVIEW_A[3].keyPoint, 'r : R', 'A-4 要点功率比等于电阻比');
has(M.EXERCISES_REVIEW_A[4].answer, '10 W', 'A-5 机械功率');
has(M.EXERCISES_REVIEW_A[4].answer, '2 A', 'A-5 电动机电流');
has(M.EXERCISES_REVIEW_A[4].keyPoint, '非纯电阻', 'A-5 要点非纯电阻');
has(M.EXERCISES_REVIEW_A[5].answer, '585 W', 'A-6 十盏总功率');
has(M.EXERCISES_REVIEW_A[5].answer, '5.3 V', 'A-6 十盏线损电压');
has(M.EXERCISES_REVIEW_A[5].answer, '14 W', 'A-6 十盏线损功率');
has(M.EXERCISES_REVIEW_A[5].answer, '1.14×10³ W', 'A-6 二十盏总功率');
has(M.EXERCISES_REVIEW_A[5].keyPoint, '2r', 'A-6 要点两条线相加');
has(M.EXERCISES_REVIEW_A[6].answer, '斜率 20', 'A-7 a 斜率');
has(M.EXERCISES_REVIEW_A[6].answer, '3.3', 'A-7 b 斜率');
has(M.EXERCISES_REVIEW_A[6].answer, '－5', 'A-7 AB 斜率');
has(M.EXERCISES_REVIEW_A[6].answer, '2.5 V', 'A-7 截距电动势');
has(M.EXERCISES_REVIEW_A[6].keyPoint, 'AB 的斜率绝对值', 'A-7 要点读 R2');

checkEx(M.EXERCISES_REVIEW_B, 'EXERCISES_REVIEW_B', 5);
has(M.EXERCISES_REVIEW_B[0].answer, 'U 增大', 'B-1 电压增大');
has(M.EXERCISES_REVIEW_B[0].answer, 'I1 减小', 'B-1 I1 减小');
has(M.EXERCISES_REVIEW_B[0].answer, 'P 增大', 'B-1 总功率增大');
has(M.EXERCISES_REVIEW_B[0].keyPoint, '干路电流恒定', 'B-1 要点前提');
has(M.EXERCISES_REVIEW_B[1].answer, '45 W', 'B-2 车灯功率减少');
has(M.EXERCISES_REVIEW_B[1].answer, '9.5 V', 'B-2 启动瞬间路端电压');
has(M.EXERCISES_REVIEW_B[1].keyPoint, 'U²/RL', 'B-2 要点车灯电阻不变');
has(M.EXERCISES_REVIEW_B[2].answer, '742 V', 'B-3 首尾输出电压');
has(M.EXERCISES_REVIEW_B[2].answer, '750 V', 'B-3 每行电动势');
has(M.EXERCISES_REVIEW_B[2].answer, '1 250 Ω', 'B-3 每行内阻');
has(M.EXERCISES_REVIEW_B[2].keyPoint, '并联只降内阻不升压', 'B-3 要点并联合成');
has(M.EXERCISES_REVIEW_B[3].answer, 'R2 ＝ 0', 'B-4 第 (1) 问');
has(M.EXERCISES_REVIEW_B[3].answer, '2.5 Ω', 'B-4 第 (2) 问');
has(M.EXERCISES_REVIEW_B[3].answer, '1.5 Ω', 'B-4 第 (3) 问');
has(M.EXERCISES_REVIEW_B[3].keyPoint, '三个不同的等效对象', 'B-4 要点三个最大');
has(M.EXERCISES_REVIEW_B[4].answer, '0.85 V', 'B-5 电动势约值');
has(M.EXERCISES_REVIEW_B[4].answer, '8.4×10² Ω', 'B-5 内阻约值');
has(M.EXERCISES_REVIEW_B[4].answer, '0.9', 'B-5 第一组电流');
has(M.EXERCISES_REVIEW_B[4].keyPoint, '无穷大', 'B-5 要点电压表内阻无穷大');

// ── 术语表 43 条 ──
eq(M.TERM_LIST.length, 43, 'TERM_LIST 43 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `术语「${t['术语']}」字段集`);
  nonEmpty(t['术语'], '术语名非空');
  nonEmpty(t['定义'], `术语「${t['术语']}」定义非空`);
  nonEmpty(t['要点'], `术语「${t['术语']}」要点非空`);
  nonEmpty(t['注意'], `术语「${t['术语']}」注意非空`);
}
const termNames = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(termNames).size, 43, '术语名不重复');
for (const n of ['电功', '电功率', '焦耳定律', '发热功率', '纯电阻电路', '非纯电阻电路', '闭合电路', '电动势', '内阻', '闭合电路欧姆定律', '路端电压', '断路', '短路', '电阻表', '能量守恒定律', '能量的耗散', '能量的品质', '化石能源', '可再生能源', '太阳能', '水能', '风能', '核裂变', '核聚变', '温室效应', '酸雨', '光化学烟雾', '可持续发展']) {
  ok(termNames.includes(n), `术语表含「${n}」`);
}
has(M.TERM_LIST.find((t) => t['术语'] === '电功')['定义'], 'UIt', '电功定义含 UIt');
has(M.TERM_LIST.find((t) => t['术语'] === '焦耳定律')['定义'], 'I²Rt', '焦耳定律定义含 I²Rt');
has(M.TERM_LIST.find((t) => t['术语'] === '电动势')['定义'], 'W/q', '电动势定义含 W/q');
has(M.TERM_LIST.find((t) => t['术语'] === '路端电压')['定义'], 'Ir', '路端电压定义含 Ir');
has(M.TERM_LIST.find((t) => t['术语'] === '能量守恒定律')['定义'], '总量保持不变', '能量守恒定义');

// ── 数值表 37 条 ──
eq(M.NUM_LIST.length, 37, 'NUM_LIST 37 条');
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, `数值「${n['对象']}」字段集`);
  nonEmpty(n['对象'], '数值对象名非空');
  nonEmpty(n['数值'], `数值「${n['对象']}」数值非空`);
  nonEmpty(n['含义'], `数值「${n['对象']}」含义非空`);
  nonEmpty(n['注意'], `数值「${n['对象']}」注意非空`);
  ok(!/^[0-9]/.test(n['对象']), `数值对象名「${n['对象']}」不能以数字开头`);
}
const numNames = M.NUM_LIST.map((n) => n['对象']);
eq(new Set(numNames).size, 37, '数值对象名不重复');
const numVals = M.NUM_LIST.map((n) => n['数值']);
for (const v of ['1 J', '1 W', '3.85 V', '0.23 Ω', '1.5 V', '12.5 V', '0.05 Ω', '160 W·h', '80 km/h', '70 kW', '13% 左右', '100 m', '1.0×10⁴ m³/s', '90%', '700 J/(m²·s)', '1.3 kg/m³', '4.2×10³ J/(kg·℃)', '140 行', '5 000 个', '0.15 V', '0.25 Ω', '800 Ω', '100 Ω', '20 mA']) {
  ok(numVals.includes(v), `数值表含「${v}」`);
}
has(M.NUM_LIST.find((n) => n['对象'] === '干电池的电动势')['数值'], '1.5 V', '干电池电动势 1.5 V');
has(M.NUM_LIST.find((n) => n['对象'] === '汽车蓄电池的内阻')['数值'], '0.05 Ω', '汽车内阻 0.05 Ω');
has(M.NUM_LIST.find((n) => n['对象'] === '橙汁电池实验电流表的内阻')['数值'], '100 Ω', '橙汁实验电流表 100 Ω');

// ── 板块 6：查询函数逐分支 ──

// exerciseOf：题号正则分支
eq(M.exerciseOf('12.1-1'), M.EXERCISES_121[0], 'exerciseOf 12.1-1');
eq(M.exerciseOf('12.1-4'), M.EXERCISES_121[3], 'exerciseOf 12.1-4');
eq(M.exerciseOf('12.2-1'), M.EXERCISES_122[0], 'exerciseOf 12.2-1');
eq(M.exerciseOf('12.2-7'), M.EXERCISES_122[6], 'exerciseOf 12.2-7');
eq(M.exerciseOf('12.3-1'), M.EXERCISES_123[0], 'exerciseOf 12.3-1');
eq(M.exerciseOf('12.3-3'), M.EXERCISES_123[2], 'exerciseOf 12.3-3');
eq(M.exerciseOf('12.4-1'), M.EXERCISES_124[0], 'exerciseOf 12.4-1');
eq(M.exerciseOf('12.4-6'), M.EXERCISES_124[5], 'exerciseOf 12.4-6');
eq(M.exerciseOf('A组1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf A组1');
eq(M.exerciseOf('A组7'), M.EXERCISES_REVIEW_A[6], 'exerciseOf A组7');
eq(M.exerciseOf('A-1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf A-1');
eq(M.exerciseOf('A-7'), M.EXERCISES_REVIEW_A[6], 'exerciseOf A-7');
eq(M.exerciseOf('A1'), M.EXERCISES_REVIEW_A[0], 'exerciseOf A1');
eq(M.exerciseOf('B组1'), M.EXERCISES_REVIEW_B[0], 'exerciseOf B组1');
eq(M.exerciseOf('B-3'), M.EXERCISES_REVIEW_B[2], 'exerciseOf B-3');
eq(M.exerciseOf('B5'), M.EXERCISES_REVIEW_B[4], 'exerciseOf B5');
eq(M.exerciseOf('12.1－1'), M.EXERCISES_121[0], 'exerciseOf 全角连字符');
eq(M.exerciseOf('12.2—3'), M.EXERCISES_122[2], 'exerciseOf 长破折号');
eq(M.exerciseOf('12.1 - 1'), M.EXERCISES_121[0], 'exerciseOf 带空格');

// exerciseOf：题干精确分支
for (const g of [M.EXERCISES_121, M.EXERCISES_122, M.EXERCISES_123, M.EXERCISES_124, M.EXERCISES_REVIEW_A, M.EXERCISES_REVIEW_B]) {
  for (const e of g) eq(M.exerciseOf(e.question), e, `exerciseOf 题干精确「${e.question.slice(0, 10)}…」`);
}

// exerciseOf：题干包含分支
has(M.exerciseOf(M.EXERCISES_122[0].question + '请回答').answer, 'V·A', 'exerciseOf 查询含题干');

// exerciseOf：EMPTY 分支
ok(M.exerciseOf('12.1-5')['说明'] != null, 'exerciseOf 12.1 越界 EMPTY');
ok(M.exerciseOf('12.2-8')['说明'] != null, 'exerciseOf 12.2 越界 EMPTY');
ok(M.exerciseOf('12.3-4')['说明'] != null, 'exerciseOf 12.3 越界 EMPTY');
ok(M.exerciseOf('12.4-7')['说明'] != null, 'exerciseOf 12.4 越界 EMPTY');
ok(M.exerciseOf('A组8')['说明'] != null, 'exerciseOf A 组越界 EMPTY');
ok(M.exerciseOf('B组6')['说明'] != null, 'exerciseOf B 组越界 EMPTY');
ok(M.exerciseOf('12.9-1')['说明'] != null, 'exerciseOf 节号不存在 EMPTY');
ok(M.exerciseOf('光合作用')['说明'] != null, 'exerciseOf 无题 EMPTY');
has(M.exerciseOf('12.1-5')['说明'], '没有第 5 题', 'exerciseOf 越界说明');
has(M.exerciseOf('光合作用')['说明'], '12.1-1', 'exerciseOf 未命中说明给格式提示');
fnNull('exerciseOf');

// termOf：精确 / 查询含术语 / 术语含查询 / null
for (const t of M.TERM_LIST) {
  eq(M.termOf(t['术语']), t, `termOf 精确「${t['术语']}」`);
  eq(M.termOf(`什么是${t['术语']}`), t, `termOf 查询含术语「${t['术语']}」`);
}
ok(M.termOf('电') !== null, 'termOf 术语含查询非 null');
ok(M.termOf('电')['术语'].indexOf('电') >= 0, 'termOf 术语含查询结果含查询字');
eq(M.termOf('光合作用'), null, 'termOf 无命中 null');
eq(M.termOf('量子纠缠'), null, 'termOf 量子纠缠 null');
fnNull('termOf');

// numberOf：五级
for (const n of M.NUM_LIST) {
  eq(M.numberOf(n['对象']), n, `numberOf 一级对象精确「${n['对象']}」`);
  eq(M.numberOf(`${n['对象']}是多少`), n, `numberOf 四级查询含对象「${n['对象']}」`);
}
eq(M.numberOf('干电池'), M.NUM_LIST.find((n) => n['对象'].indexOf('干电池') >= 0), 'numberOf 二级对象含查询');
eq(M.numberOf('1 J'), M.NUM_LIST.find((n) => n['数值'] === '1 J'), 'numberOf 三级数值精确');
eq(M.numberOf('1 J'), M.NUM_LIST.find((n) => n['数值'] === '1 J'), 'numberOf 三级数值精确复核');
eq(M.numberOf('1.5'), M.NUM_LIST.find((n) => n['数值'].includes('1.5')), 'numberOf 五级数值含查询');
eq(M.numberOf('光合作用'), null, 'numberOf 无命中 null');
eq(M.numberOf('量子纠缠'), null, 'numberOf 量子纠缠 null');
fnNull('numberOf');

// trapOf：五级
for (const t of ALL_TRAPS) eq(M.trapOf(t.q), t, `trapOf 精确「${t.q.slice(0, 10)}…」`);
eq(M.trapOf('对')['a'], '对', 'trapOf 对');
eq(M.trapOf('错')['a'], '错', 'trapOf 错');
ok(M.trapOf('电动机') !== null, 'trapOf 题干含查询非 null');
ok(M.trapOf('电动机')['q'].indexOf('电动机') >= 0, 'trapOf 题干含查询结果含查询字');
eq(M.trapOf('光合作用'), null, 'trapOf 无命中 null');
eq(M.trapOf('量子纠缠'), null, 'trapOf 量子纠缠 null');
fnNull('trapOf');

// ROUTES / HINT 全量校验
eq(M.ROUTES.length, 48, 'ROUTES 48 条');
eq(new Set(M.ROUTES.map((r) => r.key)).size, 48, 'ROUTES key 唯一');
eq(new Set(M.ROUTES.map((r) => r.name)).size, 48, 'ROUTES name 唯一');
let nTerms = 0;
for (const r of M.ROUTES) {
  nonEmpty(r.key, 'ROUTES key 非空');
  nonEmpty(r.name, `ROUTES「${r.key}」name 非空`);
  arr(r.terms, `ROUTES「${r.key}」terms`);
  arr(r.res, `ROUTES「${r.key}」res`);
  nTerms += r.terms.length;
  for (const re of r.res) ok(re instanceof RegExp, `ROUTES「${r.key}」res 是正则`);
  const fn = M[r.key.toLowerCase().replace(/_([a-z])/g, (m, c) => c.toUpperCase()) + 'Of'];
  eq(typeof fn, 'function', `ROUTES「${r.key}」有对应函数`);
  ok(fn(r.name) != null && fn(r.name)['说明'] === undefined, `ROUTES「${r.key}」name 能命中自己`);
}
eq(nTerms, 99, 'ROUTES 词数 99');
eq(Object.keys(M.HINT).length, 48, 'HINT 48 条');
for (const r of M.ROUTES) nonEmpty(M.HINT[r.key], `HINT「${r.key}」非空`);
for (const k of Object.keys(M.HINT)) ok(M.ROUTES.some((r) => r.key === k), `HINT 键「${k}」有对应 route`);

// 三态一致性：所有 route 函数在空输入下都返回 null
for (const fn of EXPECT_FN) fnNull(fn);

// ── 板块 7：TRAPS 全量校验 ──

const GROUPS = [
  ['TRAPS_ELECTRIC', M.TRAPS_ELECTRIC, 15],
  ['TRAPS_CIRCUIT', M.TRAPS_CIRCUIT, 22],
  ['TRAPS_ENERGY', M.TRAPS_ENERGY, 16],
];

for (const [name, list, n] of GROUPS) {
  eq(list.length, n, `${name} ${n} 条`);
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
    nonEmpty(t.q, `${name}[${i}] 题干非空`);
    ok(t.a === '对' || t.a === '错', `${name}[${i}] 答案只对或错`);
    eq(t.ok, t.a === '对', `${name}[${i}] ok 与 a 一致`);
    nonEmpty(t.why, `${name}[${i}] 理由非空`);
    ok(!/[。？]$/.test(t.q), `${name}[${i}] 判断题题干不带句末标点`);
    ok(t.why !== t.q, `${name}[${i}] 理由与题干不同`);
  }
}

eq(ALL_TRAPS.length, 53, '三组合计 53 条');
eq(new Set(ALL_TRAPS.map((t) => t.q)).size, 53, '判断题题干全局唯一');
eq(new Set(ALL_TRAPS.map((t) => t.why)).size, 53, '判断题理由全局唯一');

const yes = ALL_TRAPS.filter((t) => t.a === '对').length;
const no = ALL_TRAPS.filter((t) => t.a === '错').length;
eq(yes, 27, '「对」27 条');
eq(no, 26, '「错」26 条');
ok(yes >= 8, '「对」不少于 8 条');
ok(no >= 8, '「错」不少于 8 条');
ok(Math.abs(yes - no) <= 5, '对错数量均衡（差不超过 5）');

// 三层各覆盖
ok(M.TRAPS_ELECTRIC.some((t) => t.a === '对'), '电功层有「对」');
ok(M.TRAPS_ELECTRIC.some((t) => t.a === '错'), '电功层有「错」');
ok(M.TRAPS_CIRCUIT.some((t) => t.a === '对'), '闭合层有「对」');
ok(M.TRAPS_CIRCUIT.some((t) => t.a === '错'), '闭合层有「错」');
ok(M.TRAPS_ENERGY.some((t) => t.a === '对'), '守恒层有「对」');
ok(M.TRAPS_ENERGY.some((t) => t.a === '错'), '守恒层有「错」');

// 关键判断题抽查
const find = (kw) => ALL_TRAPS.find((t) => t.q.indexOf(kw) >= 0);
eq(find('W ＝ UIt 只适用于纯电阻电路')['a'], '错', 'W ＝ UIt 适用范围判断题');
eq(find('焦耳定律 Q ＝ I²Rt 适用于任何电路')['a'], '错', '焦耳定律适用范围判断题');
eq(find('电动势就是电源两端的电压')['a'], '错', '电动势与路端电压判断题');
eq(find('闭合电路 U-I 图像的斜率绝对值等于外电阻')['a'], '错', 'U-I 图像斜率判断题');
eq(find('电阻表的刻度盘上电阻值的刻度是均匀的')['a'], '错', '电阻表刻度判断题');
eq(find('既然能量守恒，就不需要节约能源')['a'], '错', '能量守恒与节能判断题');
eq(find('二氧化碳是有毒气体，是酸雨的主要成因')['a'], '错', '二氧化碳与酸雨判断题');
eq(find('核裂变是质量较小的原子核聚合成较重原子核的过程')['a'], '错', '裂变与聚变判断题');
eq(find('两条输电线在计算总电阻时只需算一条')['a'], '错', '输电线总电阻判断题');
eq(find('电流做功的实质是导体中的恒定电场对自由电荷的静电力在做功')['a'], '对', '电流做功实质判断题');
eq(find('断路时路端电压等于电源电动势')['a'], '对', '断路判断题');
eq(find('n 个相同电池并联时，电池组的电动势等于一个支路的电动势')['a'], '对', '电池并联电动势判断题');
eq(find('水能和风能归根结底来源于太阳能')['a'], '对', '可再生能源来源判断题');
eq(find('新能源汽车只包括纯电动汽车')['a'], '错', '新能源汽车范围判断题');

// ── 板块 8：汇总 ──

console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  fails.forEach((x) => console.log('✗ ' + x));
  process.exit(1);
}
console.log('全部通过 ✔');
