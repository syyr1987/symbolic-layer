// 人教版物理 九年级全一册 第十六章 电压 电阻 —— 测试层
import * as M from './phys_9_u16.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

const q4 = (fn, q, o, kws) => {
  const r = M[fn](q);
  ok(r != null, fn + '(' + q + ') 非空');
  eq(keysOf(r), Q4K, fn + '(' + q + ') 字段');
  if (r) { eq(r['对象'], o, fn + '(' + q + ') 对象'); for (const k of kws) has(JSON.stringify(r), k, fn + '(' + q + ') 含'); }
};
const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  ok(r != null && !!r['说明'], fn + '(' + q + ') 返回说明');
  eq(keysOf(r), Q4E, fn + '(' + q + ') 字段');
  if (r) has(r['说明'], hintSub, fn + '(' + q + ') 说明含');
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  ok(r != null, 'layerOf(' + q + ') 非空');
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 字段');
  if (r) { eq(r['层'], layer, 'layerOf(' + q + ') 层'); for (const k of kws) has(JSON.stringify(r), k, 'layerOf(' + q + ') 含'); }
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  ok(r != null && !!r['说明'], 'layerOf(' + q + ') 返回说明');
  eq(keysOf(r), LFE, 'layerOf(' + q + ') 字段');
  if (r) has(r['说明'], hintSub, 'layerOf(' + q + ') 说明含');
};
const objOf = (name, fields, kws) => {
  const o = M[name];
  ok(o != null && typeof o === 'object', name + ' 存在');
  eq(keysOf(o), fields, name + ' 字段');
  const txt = JSON.stringify(o);
  for (const k of kws) has(txt, k, name + ' 含');
};
const fnObj = (fn, q, fields, kws) => {
  const r = M[fn](q);
  ok(r != null, fn + '(' + q + ') 非空');
  eq(keysOf(r), fields, fn + '(' + q + ') 字段');
  const txt = JSON.stringify(r);
  for (const k of kws) has(txt, k, fn + '(' + q + ') 含');
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  ok(r != null && !!r['说明'], fn + '(' + q + ') 返回说明');
  eq(keysOf(r), fields + ',说明', fn + '(' + q + ') 字段');
  if (r) has(r['说明'], hintSub, fn + '(' + q + ') 说明含');
};
const fnNull = (fn) => {
  for (const e of ['', null, undefined, '   ', '\t\n']) eq(M[fn](e), null, fn + ' 空输入 ' + JSON.stringify(e));
};

// ========== 板块 0 导出清单与函数类型 ==========
const KEYS = Object.keys(M);
eq(KEYS.length, 79, '导出总数 79');

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是数组');
eq(M.Q4F.join(','), Q4K, 'Q4F 内容');
eq(M.LFF.join(','), LFK, 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

const OBJS = ['UNIT_OPENING','UNIT_SKELETON','CONCEPT_MAP','S1_INTRO','S2_INTRO','S3_INTRO','S4_INTRO','S5_INTRO',
'VOLTAGE_DEFINE','VOLTAGE_UNIT','VOLTAGE_TABLE','VOLTMETER','VOLTMETER_RULE','VOLTMETER_READ','VOLTMETER_EXP',
'SERIES_VOLTAGE_EXP','BATTERY_PACK','PARALLEL_VOLTAGE_EXP','RESISTANCE_DEFINE','RESISTANCE_UNIT','RESISTANCE_SCALE',
'RESISTOR','RESISTANCE_FACTOR','CONDUCT_RANK','SEMICONDUCTOR','SUPERCONDUCT','RHEOSTAT_DEFINE','RHEOSTAT_USE',
'RHEOSTAT_OBSERVE','RHEOSTAT_EXP','POTENTIOMETER','DIGITAL_POT','LAMP_PROJECT'];
eq(OBJS.length, 33, '对象常量 33 个');
for (const n of OBJS) ok(M[n] != null && typeof M[n] === 'object', n + ' 存在');
for (const n of OBJS) eq(M[n]['说明'], undefined, n + ' 不含说明键');

const ARRS = ['S1_EXERCISES','S2_EXERCISES','S3_EXERCISES','S4_EXERCISES','REVIEW_EXERCISES','TERM_LIST','NUM_LIST','TRAPS_VOLTAGE','TRAPS_RESISTANCE','TRAPS_RHEOSTAT','TRAPS'];
eq(ARRS.length, 11, '数组常量 11 个');
for (const n of ARRS) arr(M[n], n);

eq(M.S1_EXERCISES.length, 4, '16.1 习题 4 题');
eq(M.S2_EXERCISES.length, 7, '16.2 习题 7 题');
eq(M.S3_EXERCISES.length, 4, '16.3 习题 4 题');
eq(M.S4_EXERCISES.length, 7, '16.4 习题 7 题');
eq(M.REVIEW_EXERCISES.length, 9, '复习与提高 9 题');
eq(M.S1_EXERCISES.length + M.S2_EXERCISES.length + M.S3_EXERCISES.length + M.S4_EXERCISES.length + M.REVIEW_EXERCISES.length, 31, '全章习题 31 题');
eq(M.TERM_LIST.length, 28, '术语 28 条');
eq(M.NUM_LIST.length, 54, '数值 54 条');
eq(M.TRAPS_VOLTAGE.length, 34, '电压层辨析 34 条');
eq(M.TRAPS_RESISTANCE.length, 33, '电阻层辨析 33 条');
eq(M.TRAPS_RHEOSTAT.length, 33, '变阻层辨析 33 条');
eq(M.TRAPS.length, 100, '辨析合计 100 条');

const FNS = ['layerOf','voltageDefineOf','voltageUnitOf','voltageTableOf','voltmeterOf','voltmeterRuleOf','voltmeterReadOf',
'voltmeterExpOf','seriesVoltageOf','batteryPackOf','parallelVoltageOf','resistanceOf','resistanceUnitOf','resistanceScaleOf',
'resistorOf','resistanceFactorOf','conductRankOf','semiconductorOf','superconductorOf','rheostatOf','rheostatUseOf',
'rheostatObserveOf','rheostatExpOf','potentiometerOf','digitalPotOf','lampProjectOf','scientistOf','exerciseOf',
'termOf','numberOf','trapOf'];
eq(FNS.length, 31, '查询函数 31 个');
for (const f of FNS) eq(typeof M[f], 'function', f + ' 是函数');
eq(KEYS.filter((k) => typeof M[k] === 'function').length, 31, '函数总数 31');

const COVER = [M.layerOf, M.voltageDefineOf, M.voltageUnitOf, M.voltageTableOf, M.voltmeterOf, M.voltmeterRuleOf,
  M.voltmeterReadOf, M.voltmeterExpOf, M.seriesVoltageOf, M.batteryPackOf, M.parallelVoltageOf, M.resistanceOf,
  M.resistanceUnitOf, M.resistanceScaleOf, M.resistorOf, M.resistanceFactorOf, M.conductRankOf, M.semiconductorOf,
  M.superconductorOf, M.rheostatOf, M.rheostatUseOf, M.rheostatObserveOf, M.rheostatExpOf, M.potentiometerOf,
  M.digitalPotOf, M.lampProjectOf, M.scientistOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER.length, 31, '覆盖率锚点 31 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.VOLTAGE_DEFINE, M.VOLTAGE_UNIT, M.VOLTAGE_TABLE, M.VOLTMETER, M.VOLTMETER_RULE, M.VOLTMETER_READ, M.VOLTMETER_EXP,
  M.SERIES_VOLTAGE_EXP, M.BATTERY_PACK, M.PARALLEL_VOLTAGE_EXP, M.RESISTANCE_DEFINE, M.RESISTANCE_UNIT, M.RESISTANCE_SCALE,
  M.RESISTOR, M.RESISTANCE_FACTOR, M.CONDUCT_RANK, M.SEMICONDUCTOR, M.SUPERCONDUCT, M.RHEOSTAT_DEFINE, M.RHEOSTAT_USE,
  M.RHEOSTAT_OBSERVE, M.RHEOSTAT_EXP, M.POTENTIOMETER, M.DIGITAL_POT, M.LAMP_PROJECT,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.REVIEW_EXERCISES, M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_VOLTAGE, M.TRAPS_RESISTANCE, M.TRAPS_RHEOSTAT, M.TRAPS, M.Q4F, M.LFF, M.TF, M.NMF];
eq(COVER_OBJ.length, 48, '对象覆盖率锚点 48 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ========== 板块 1 章扉页与骨架 ==========
objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note',
  ['人教版物理', '九年级全一册', '第十六章', '电压 电阻', '特高压', '昌吉', '古泉']);
eq(M.UNIT_OPENING.page_start, 66, '章起始书页 66');
eq(M.UNIT_OPENING.page_end, 92, '章结束书页 92');
eq(M.UNIT_OPENING.sections.length, 5, '本章五节');
eq(M.UNIT_OPENING.sections[0], '第1节 电压', '第一节名');
eq(M.UNIT_OPENING.sections[1], '第2节 串、并联电路中电压的规律', '第二节名');
eq(M.UNIT_OPENING.sections[2], '第3节 电阻', '第三节名');
eq(M.UNIT_OPENING.sections[3], '第4节 变阻器', '第四节名');
eq(M.UNIT_OPENING.sections[4], '第5节 跨学科实践：制作简易调光台灯', '第五节名');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note', ['电压层', '电阻层', '变阻层', '推电荷', '阻电流']);
eq(M.UNIT_SKELETON.sections.length, 3, '三层');
eq(M.UNIT_SKELETON.sections[0]['层'], '电压层', '第一层是电压层');
eq(M.UNIT_SKELETON.sections[0]['节'], '16.1 + 16.2', '电压层节次');
eq(M.UNIT_SKELETON.sections[1]['层'], '电阻层', '第二层是电阻层');
eq(M.UNIT_SKELETON.sections[1]['节'], '16.3', '电阻层节次');
eq(M.UNIT_SKELETON.sections[2]['层'], '变阻层', '第三层是变阻层');
eq(M.UNIT_SKELETON.sections[2]['节'], '16.4 + 16.5', '变阻层节次');
has(M.UNIT_SKELETON.singleCriterion, '推电荷', '单一判据含推电荷');
has(M.UNIT_SKELETON.singleCriterion, '阻电流', '单一判据含阻电流');
has(M.UNIT_SKELETON.singleCriterion, '怎么测量', '单一判据含怎么测量');

objOf('CONCEPT_MAP', 'center,branches,note', ['电压', '电阻', '变阻器']);
eq(M.CONCEPT_MAP.center, '电压 电阻', '概念图中心');
eq(M.CONCEPT_MAP.branches.length, 3, '概念图三分支');
eq(M.CONCEPT_MAP.branches[0]['名'], '电压', '第一分支是电压');
eq(M.CONCEPT_MAP.branches[1]['名'], '电阻', '第二分支是电阻');
eq(M.CONCEPT_MAP.branches[2]['名'], '变阻器', '第三分支是变阻器');

objOf('S1_INTRO', 'no,title,question,answer,moral', ['电压', '水压', '电源']);
eq(M.S1_INTRO.no, '16.1', 'S1_INTRO 节号');
eq(M.S1_INTRO.title, '电压', 'S1_INTRO 标题');
has(M.S1_INTRO.question, '电源', 'S1 问题含电源');
has(M.S1_INTRO.answer, '水位差', 'S1 答案含水位差');
has(M.S1_INTRO.answer, '抽水机', 'S1 答案含抽水机');
has(M.S1_INTRO.moral, '类比', 'S1 立意含类比');

objOf('S2_INTRO', 'no,title,question,answer,moral', ['串联', '并联', '电压']);
eq(M.S2_INTRO.no, '16.2', 'S2_INTRO 节号');
has(M.S2_INTRO.title, '串、并联电路中电压的规律', 'S2 标题');
has(M.S2_INTRO.answer, '之和', 'S2 答案含之和');
has(M.S2_INTRO.answer, '相等', 'S2 答案含相等');

objOf('S3_INTRO', 'no,title,question,answer,moral', ['电阻', '铁', '铜']);
eq(M.S3_INTRO.no, '16.3', 'S3_INTRO 节号');
eq(M.S3_INTRO.title, '电阻', 'S3 标题');
has(M.S3_INTRO.question, '铁', 'S3 问题含铁');
has(M.S3_INTRO.answer, '近 6 倍', 'S3 答案含近 6 倍');

objOf('S4_INTRO', 'no,title,question,answer,moral', ['变阻器', '铅笔芯', '亮度']);
eq(M.S4_INTRO.no, '16.4', 'S4_INTRO 节号');
eq(M.S4_INTRO.title, '变阻器', 'S4 标题');
has(M.S4_INTRO.answer, '越短', 'S4 答案含越短');
has(M.S4_INTRO.answer, '越亮', 'S4 答案含越亮');

objOf('S5_INTRO', 'no,title,question,answer,moral', ['调光台灯', '电压', '亮度']);
eq(M.S5_INTRO.no, '16.5', 'S5_INTRO 节号');
has(M.S5_INTRO.title, '制作简易调光台灯', 'S5 标题');
has(M.S5_INTRO.answer, '变阻器', 'S5 答案含变阻器');
has(M.S5_INTRO.answer, '灯泡两端的电压', 'S5 答案含灯泡两端的电压');

// ========== 板块 2 电压层（16.1 + 16.2）==========
objOf('VOLTAGE_DEFINE', 'define,analogy,source,unit,keyPoint', ['电压', '电流', '水压', '伏特']);
has(M.VOLTAGE_DEFINE.define, '电压', '电压定义含电压');
has(M.VOLTAGE_DEFINE.define, '电流', '电压定义含电流');
has(M.VOLTAGE_DEFINE.analogy, '水位高于', '类比含水位高于');
has(M.VOLTAGE_DEFINE.analogy, '抽水机', '类比含抽水机');
has(M.VOLTAGE_DEFINE.source, '电源', '电源含电源');
has(M.VOLTAGE_DEFINE.unit, '伏特', '单位含伏特');
has(M.VOLTAGE_DEFINE.unit, 'V', '单位含 V');
has(M.VOLTAGE_DEFINE.keyPoint, '不是电流', '要点含不是电流');

objOf('VOLTAGE_UNIT', 'symbol,unit,small,convert,example,keyPoint', ['U', 'V', 'kV', 'mV']);
eq(M.VOLTAGE_UNIT.symbol, 'U', '电压字母 U');
has(M.VOLTAGE_UNIT.unit, '伏特', '单位名伏特');
has(M.VOLTAGE_UNIT.convert, '1 000', '换算含 1 000');
has(M.VOLTAGE_UNIT.convert, '0.001', '换算含 0.001');
has(M.VOLTAGE_UNIT.convert, '10³', '换算含 10³');
has(M.VOLTAGE_UNIT.convert, '10⁻³', '换算含 10⁻³');
has(M.VOLTAGE_UNIT.keyPoint, '千伏', '要点含千伏');

objOf('VOLTAGE_TABLE', 'title,source,columns,rows,note,keyPoint', ['表 16.1-1', '常见的电压']);
has(M.VOLTAGE_TABLE.title, '常见的电压', '表名含常见的电压');
eq(M.VOLTAGE_TABLE.rows.length, 8, '电压表 8 项');
eq(M.VOLTAGE_TABLE.columns.length, 2, '电压表两列');
eq(M.VOLTAGE_TABLE.rows[0]['种类'], '常用干电池', '第1行种类');
eq(M.VOLTAGE_TABLE.rows[0]['电压'], '1.5 V', '第1行电压');
eq(M.VOLTAGE_TABLE.rows[1]['种类'], '电子手表用氧化银电池', '第2行种类');
eq(M.VOLTAGE_TABLE.rows[2]['种类'], '铅蓄电池', '第3行种类');
eq(M.VOLTAGE_TABLE.rows[2]['电压'], '2 V', '第3行电压');
eq(M.VOLTAGE_TABLE.rows[3]['种类'], '特高压输电', '第4行种类');
has(M.VOLTAGE_TABLE.rows[3]['电压'], '1 000 kV', '第4行电压含 1 000 kV');
eq(M.VOLTAGE_TABLE.rows[4]['种类'], '手机电池', '第5行种类');
eq(M.VOLTAGE_TABLE.rows[4]['电压'], '3.7 V', '第5行电压');
eq(M.VOLTAGE_TABLE.rows[5]['种类'], '我国的家庭电路', '第6行种类');
eq(M.VOLTAGE_TABLE.rows[5]['电压'], '220 V', '第6行电压');
eq(M.VOLTAGE_TABLE.rows[6]['种类'], '大型发电机', '第7行种类');
eq(M.VOLTAGE_TABLE.rows[6]['电压'], '6.3~18 kV', '第7行电压');
eq(M.VOLTAGE_TABLE.rows[7]['种类'], '闪电时云层间', '第8行种类');
has(M.VOLTAGE_TABLE.rows[7]['电压'], '10⁶', '第8行电压含 10⁶');
has(M.VOLTAGE_TABLE.keyPoint, '家庭电路', '表要点含家庭电路');

objOf('VOLTMETER', 'ranges,terminals,grid,division,keyPoint', ['0~3 V', '0~15 V', '三十小格']);
eq(M.VOLTMETER.terminals.length, 3, '电压表三个接线柱');
eq(M.VOLTMETER.terminals[0]['标号'], '-', '第一柱是负柱');
eq(M.VOLTMETER.terminals[1]['标号'], '3', '第二柱是 3');
eq(M.VOLTMETER.terminals[2]['标号'], '15', '第三柱是 15');
has(M.VOLTMETER.grid, '三十', '格数含三十');
has(M.VOLTMETER.division, '0.1 V', '分度值含 0.1 V');
has(M.VOLTMETER.division, '0.5 V', '分度值含 0.5 V');
has(M.VOLTMETER.keyPoint, '五倍', '要点含量程差五倍');

objOf('VOLTMETER_RULE', 'rule1,rule2,rule3,rule4,keyPoint', ['并联', '负极', '最大测量值', '15 V']);
has(M.VOLTMETER_RULE.rule1, '并联', '第1条含并联');
has(M.VOLTMETER_RULE.rule2, '负极', '第2条含负极');
has(M.VOLTMETER_RULE.rule2, '正极', '第2条含正极');
has(M.VOLTMETER_RULE.rule3, '最大测量值', '第3条含最大测量值');
has(M.VOLTMETER_RULE.rule4, '15 V', '第4条含 15 V');
has(M.VOLTMETER_RULE.rule4, '3 V', '第4条含 3 V');
has(M.VOLTMETER_RULE.keyPoint, '正进负出', '要点含正进负出');
has(M.VOLTMETER_RULE.keyPoint, '串联', '要点含串联对比');

objOf('VOLTMETER_READ', 'step1,step2,step3,example,question,answer,keyPoint', ['量程', '分度值', '格数']);
has(M.VOLTMETER_READ.step1, '量程', '第一步定量程');
has(M.VOLTMETER_READ.step2, '分度值', '第二步定分度值');
has(M.VOLTMETER_READ.step3, '格', '第三步数格');
has(M.VOLTMETER_READ.answer, '2 V', '读图答案含 2 V');
has(M.VOLTMETER_READ.answer, '10 V', '读图答案含 10 V');
has(M.VOLTMETER_READ.keyPoint, '差五倍', '要点含差五倍');

objOf('VOLTMETER_EXP', 'setup,result,conclusion,keyPoint', ['小灯泡', '电源', '相等']);
has(M.VOLTMETER_EXP.setup, '小灯泡', '装置含小灯泡');
has(M.VOLTMETER_EXP.result, '相同', '现象含相同');
has(M.VOLTMETER_EXP.conclusion, '相等', '结论含相等');
has(M.VOLTMETER_EXP.conclusion, '只有一个用电器', '结论含只有一个用电器');

objOf('SERIES_VOLTAGE_EXP', 'idea,steps,conclusion,keyPoint', ['UAB', 'UBC', 'UAC', '之和']);
has(M.SERIES_VOLTAGE_EXP.idea, '串联', '思路含串联');
eq(M.SERIES_VOLTAGE_EXP.steps.length, 4, '串联实验四步');
has(M.SERIES_VOLTAGE_EXP.steps[0], '电路图', '第一步含电路图');
has(M.SERIES_VOLTAGE_EXP.steps[1], '规格', '第二步含规格');
has(M.SERIES_VOLTAGE_EXP.steps[2], 'A', '第三步含 A');
has(M.SERIES_VOLTAGE_EXP.conclusion, '之和', '结论含之和');
has(M.SERIES_VOLTAGE_EXP.conclusion, '电源两端的电压', '结论含电源两端的电压');

objOf('BATTERY_PACK', 'statement,demo,conclusion,keyPoint', ['串联', '之和']);
has(M.BATTERY_PACK.statement, '串联', '陈述含串联');
has(M.BATTERY_PACK.conclusion, '之和', '结论含之和');
has(M.BATTERY_PACK.keyPoint, '电池组', '要点含电池组');

objOf('PARALLEL_VOLTAGE_EXP', 'idea,steps,conclusion,keyPoint', ['并联', '支路', '相等']);
has(M.PARALLEL_VOLTAGE_EXP.idea, '并联', '思路含并联');
eq(M.PARALLEL_VOLTAGE_EXP.steps.length, 4, '并联实验四步');
has(M.PARALLEL_VOLTAGE_EXP.conclusion, '相等', '结论含相等');
has(M.PARALLEL_VOLTAGE_EXP.conclusion, '支路', '结论含支路');

const EXK = 'no,question,answer,keyPoint';
for (const [nm, list] of [['S1_EXERCISES', M.S1_EXERCISES], ['S2_EXERCISES', M.S2_EXERCISES], ['S3_EXERCISES', M.S3_EXERCISES], ['S4_EXERCISES', M.S4_EXERCISES], ['REVIEW_EXERCISES', M.REVIEW_EXERCISES]]) {
  list.forEach((e, i) => {
    eq(keysOf(e), EXK, nm + ' 第' + (i + 1) + '题字段');
    eq(e.no, i + 1, nm + ' 第' + (i + 1) + '题题号');
    str(e.question, nm + ' 第' + (i + 1) + '题题干');
    nonEmpty(e.answer, nm + ' 第' + (i + 1) + '题答案');
    str(e.keyPoint, nm + ' 第' + (i + 1) + '题要点');
  });
}

has(M.S1_EXERCISES[0].answer, '0.3 V', '16.1 第1题答案含 0.3 V');
has(M.S1_EXERCISES[0].answer, '铜片', '16.1 第1题答案含铜片');
has(M.S1_EXERCISES[1].answer, '并联', '16.1 第2题答案含并联');
has(M.S1_EXERCISES[2].answer, '12.5 V', '16.1 第3题答案含 12.5 V');
has(M.S1_EXERCISES[2].answer, '1 V', '16.1 第3题答案含 1 V');
has(M.S1_EXERCISES[3].answer, '电压表', '16.1 第4题答案含电压表');
has(M.S1_EXERCISES[3].answer, 'L1', '16.1 第4题答案含 L1');
has(M.S1_EXERCISES[3].answer, 'L2', '16.1 第4题答案含 L2');

has(M.S2_EXERCISES[0].answer, '不能', '16.2 第1题答案含不能');
has(M.S2_EXERCISES[1].answer, '4 节', '16.2 第2题答案含 4 节');
has(M.S2_EXERCISES[1].answer, '3 块', '16.2 第2题答案含 3 块');
has(M.S2_EXERCISES[2].answer, '3.6 V', '16.2 第3题答案含 3.6 V');
has(M.S2_EXERCISES[4].answer, '2.5 V', '16.2 第5题答案含 2.5 V');
has(M.S2_EXERCISES[4].answer, '6.3 V', '16.2 第5题答案含 6.3 V');
has(M.S2_EXERCISES[6].answer, '3 V', '16.2 第7题答案含 3 V');
has(M.S2_EXERCISES[6].answer, '0 V', '16.2 第7题答案含 0 V');

has(M.S3_EXERCISES[0].answer, '24 kΩ', '16.3 第1题答案含 24 kΩ');
has(M.S3_EXERCISES[0].answer, '0.024 MΩ', '16.3 第1题答案含 0.024 MΩ');
has(M.S3_EXERCISES[1].answer, '电流', '16.3 第2题答案含电流');
has(M.S3_EXERCISES[2].answer, 'B、D、E', '16.3 第3题答案含 B、D、E');
has(M.S3_EXERCISES[3].answer, 'B 的电阻大', '16.3 第4题答案含 B 的电阻大');

has(M.S4_EXERCISES[0].answer, '电阻丝', '16.4 第1题答案含电阻丝');
has(M.S4_EXERCISES[1].answer, '一上一下', '16.4 第2题答案含一上一下');
has(M.S4_EXERCISES[2].answer, '不能', '16.4 第3题答案含不能');
has(M.S4_EXERCISES[3].answer, '甲和丙', '16.4 第4题答案含甲和丙');
has(M.S4_EXERCISES[4].answer, '接触不良', '16.4 第5题答案含接触不良');
has(M.S4_EXERCISES[5].answer, '1735 Ω', '16.4 第6题答案含 1735 Ω');
has(M.S4_EXERCISES[5].answer, '805 Ω', '16.4 第6题答案含 805 Ω');
has(M.S4_EXERCISES[5].answer, '9999 Ω', '16.4 第6题答案含 9999 Ω');
has(M.S4_EXERCISES[6].answer, '越多', '16.4 第7题答案含越多');

has(M.REVIEW_EXERCISES[0].answer, '220 V', '复习第1题答案含 220 V');
has(M.REVIEW_EXERCISES[1].answer, '1.8 V', '复习第2题答案含 1.8 V');
has(M.REVIEW_EXERCISES[2].answer, '2.1 V', '复习第3题答案含 2.1 V');
has(M.REVIEW_EXERCISES[3].answer, '电流表', '复习第4题答案含电流表');
has(M.REVIEW_EXERCISES[4].answer, '电源电压', '复习第5题答案含电源电压');
has(M.REVIEW_EXERCISES[5].answer, '变大', '复习第6题答案含变大');
has(M.REVIEW_EXERCISES[6].answer, '导体和绝缘体之间没有绝对的界限', '复习第7题答案含界限');
has(M.REVIEW_EXERCISES[7].answer, '减小', '复习第8题答案含减小');
has(M.REVIEW_EXERCISES[8].answer, '横截面积都是 0.4', '复习第9题答案含横截面积都是 0.4');

// ========== 板块 3 电阻层（16.3）==========
objOf('RESISTANCE_DEFINE', 'define,symbol,unit,meaning,keyPoint', ['阻碍作用', 'R', '欧姆', 'Ω']);
has(M.RESISTANCE_DEFINE.define, '阻碍作用', '电阻定义含阻碍作用');
has(M.RESISTANCE_DEFINE.symbol, 'R', '电阻字母 R');
has(M.RESISTANCE_DEFINE.unit, '欧姆', '电阻单位含欧姆');
has(M.RESISTANCE_DEFINE.unit, 'Ω', '电阻单位含 Ω');
has(M.RESISTANCE_DEFINE.meaning, '电流', '意义含电流');

objOf('RESISTANCE_UNIT', 'unit,big1,big2,convert,example,keyPoint', ['1 000', '1 000 000']);
has(M.RESISTANCE_UNIT.convert, '1 000 Ω', '换算含 1 000 Ω');
has(M.RESISTANCE_UNIT.convert, '1 000 000 Ω', '换算含 1 000 000 Ω');
has(M.RESISTANCE_UNIT.convert, '10³', '换算含 10³');
has(M.RESISTANCE_UNIT.convert, '10⁶', '换算含 10⁶');
has(M.RESISTANCE_UNIT.example, '24', '例子含 24');

objOf('RESISTANCE_SCALE', 'bulb,stove,wire,keyPoint', ['几欧姆到十几欧姆', '几十欧姆', '百分之几欧姆']);
has(M.RESISTANCE_SCALE.bulb, '几欧姆到十几欧姆', '灯丝阻值');
has(M.RESISTANCE_SCALE.stove, '几十欧姆', '电炉丝阻值');
has(M.RESISTANCE_SCALE.wire, '百分之几欧姆', '铜导线阻值');
has(M.RESISTANCE_SCALE.keyPoint, '略去不计', '要点含略去不计');

objOf('RESISTOR', 'define,alias,symbol,usage,keyPoint', ['电阻器', '定值电阻', '长方形']);
has(M.RESISTOR.alias, '定值电阻', '别名含定值电阻');
has(M.RESISTOR.symbol, '长方形', '符号含长方形');

objOf('RESISTANCE_FACTOR', 'statement,length,area,material,conclusion,keyPoint', ['材料', '长度', '横截面积']);
has(M.RESISTANCE_FACTOR.statement, '导体本身', '陈述含导体本身');
has(M.RESISTANCE_FACTOR.length, '较长', '长度含较长');
has(M.RESISTANCE_FACTOR.area, '较小', '横截面积含较小');
has(M.RESISTANCE_FACTOR.material, '材料', '材料含材料');
has(M.RESISTANCE_FACTOR.conclusion, '材料', '结论含材料');
has(M.RESISTANCE_FACTOR.conclusion, '横截面积', '结论含横截面积');

objOf('CONDUCT_RANK', 'statement,order,note,keyPoint', ['导电性能', '银', '陶瓷']);
eq(M.CONDUCT_RANK.order.length, 19, '导电排序 19 种材料');
eq(M.CONDUCT_RANK.order[0], '银', '第一是银');
eq(M.CONDUCT_RANK.order[1], '铜', '第二是铜');
eq(M.CONDUCT_RANK.order[4], '铁', '第五是铁');
eq(M.CONDUCT_RANK.order[11], '锗', '第十二是锗');
eq(M.CONDUCT_RANK.order[12], '硅', '第十三是硅');
eq(M.CONDUCT_RANK.order[18], '陶瓷', '第十九是陶瓷');
has(M.CONDUCT_RANK.note, '铜的导电性能优于铁', '注含铜优于铁');
has(M.CONDUCT_RANK.note, '半导体', '注含半导体');

objOf('SEMICONDUCTOR', 'define,examples,influence,use,chip,keyPoint', ['锗', '硅', '芯片']);
has(M.SEMICONDUCTOR.examples, '锗', '例子含锗');
has(M.SEMICONDUCTOR.examples, '硅', '例子含硅');
has(M.SEMICONDUCTOR.influence, '温度', '影响因素含温度');
has(M.SEMICONDUCTOR.use, '二极管', '用途含二极管');
has(M.SEMICONDUCTOR.chip, '集成电路', '芯片含集成电路');

objOf('SUPERCONDUCT', 'discover,define,features,temp,china,use,keyPoint', ['昂内斯', '零电阻', '赵忠贤', '朱经武']);
has(M.SUPERCONDUCT.discover, '昂内斯', '发现者含昂内斯');
has(M.SUPERCONDUCT.define, '电阻突然变为零', '定义含电阻突然变为零');
has(M.SUPERCONDUCT.features, '完全抗磁性', '特性含完全抗磁性');
has(M.SUPERCONDUCT.temp, '-250.15', '温度含 -250.15');
has(M.SUPERCONDUCT.temp, '35 K', '温度含 35 K');
has(M.SUPERCONDUCT.china, '赵忠贤', '中国含赵忠贤');
has(M.SUPERCONDUCT.china, '朱经武', '中国含朱经武');
has(M.SUPERCONDUCT.china, '90 K', '中国含 90 K');
has(M.SUPERCONDUCT.china, '55 K', '中国含 55 K');
has(M.SUPERCONDUCT.use, '磁悬浮', '应用含磁悬浮');

// ========== 板块 4 变阻层（16.4 + 16.5）==========
objOf('RHEOSTAT_DEFINE', 'define,structure,terminals,principle,symbol,keyPoint', ['变阻器', '绝缘层', '滑片', '接线柱']);
has(M.RHEOSTAT_DEFINE.structure, '绝缘层', '结构含绝缘层');
has(M.RHEOSTAT_DEFINE.structure, '绝缘管', '结构含绝缘管');
eq(M.RHEOSTAT_DEFINE.terminals.length, 4, '四个接线柱');
eq(M.RHEOSTAT_DEFINE.terminals[0]['标号'], 'A', '第一柱是 A');
eq(M.RHEOSTAT_DEFINE.terminals[1]['标号'], 'B', '第二柱是 B');
eq(M.RHEOSTAT_DEFINE.terminals[2]['标号'], 'C', '第三柱是 C');
eq(M.RHEOSTAT_DEFINE.terminals[3]['标号'], 'D', '第四柱是 D');
has(M.RHEOSTAT_DEFINE.principle, '长度', '原理含长度');
has(M.RHEOSTAT_DEFINE.symbol, '长方形', '符号含长方形');

objOf('RHEOSTAT_USE', 'rule,before,maxCurrent,function,keyPoint', ['串联', '最大', '最大电流']);
has(M.RHEOSTAT_USE.rule, '串联', '规则含串联');
has(M.RHEOSTAT_USE.before, '最大', '使用前含最大');
has(M.RHEOSTAT_USE.maxCurrent, '烧坏', '最大电流含烧坏');
has(M.RHEOSTAT_USE.function, '电流', '作用含电流');

objOf('RHEOSTAT_OBSERVE', 'q1,a1,q2,a2,q3,a3,q4,a4,keyPoint', ['刮去', '不变', '很小']);
has(M.RHEOSTAT_OBSERVE.q1, '刮去', '问题1含刮去');
has(M.RHEOSTAT_OBSERVE.a1, '绝缘层', '答案1含绝缘层');
has(M.RHEOSTAT_OBSERVE.q2, '不变', '问题2含不变');
has(M.RHEOSTAT_OBSERVE.a2, 'A', '答案2含 A');
has(M.RHEOSTAT_OBSERVE.q3, '很小', '问题3含很小');
has(M.RHEOSTAT_OBSERVE.a3, '金属杆', '答案3含金属杆');
has(M.RHEOSTAT_OBSERVE.q4, '改变', '问题4含改变');
has(M.RHEOSTAT_OBSERVE.a4, '电阻随滑片位置改变', '答案4含电阻随滑片位置改变');

objOf('RHEOSTAT_EXP', 'connect,brightness,control,keyPoint', ['串联', '亮度', '定值电阻']);
has(M.RHEOSTAT_EXP.brightness, '变亮', '实验含变亮');
has(M.RHEOSTAT_EXP.control, '定值电阻', '控制含定值电阻');
has(M.RHEOSTAT_EXP.control, '整数倍', '控制含整数倍');

objOf('POTENTIOMETER', 'define,structure,use,keyPoint', ['电位器', '旋钮', '音量']);
has(M.POTENTIOMETER.define, '电位器', '定义含电位器');
has(M.POTENTIOMETER.structure, '旋钮', '结构含旋钮');
has(M.POTENTIOMETER.use, '音量', '用途含音量');

objOf('DIGITAL_POT', 'define,advantage,use,keyPoint', ['数字电位器', '数字信号', '程序']);
has(M.DIGITAL_POT.define, '数字信号', '定义含数字信号');
has(M.DIGITAL_POT.advantage, '寿命长', '优点含寿命长');
has(M.DIGITAL_POT.advantage, '噪声小', '优点含噪声小');
has(M.DIGITAL_POT.use, '智能', '用途含智能');

objOf('LAMP_PROJECT', 'propose,analysis,design,make,show,keyPoint', ['调光台灯', '灯罩', '支架']);
has(M.LAMP_PROJECT.propose, '刺眼', '提出含刺眼');
has(M.LAMP_PROJECT.analysis, '光源', '分析含光源');
has(M.LAMP_PROJECT.design, '变阻器', '设计含变阻器');
has(M.LAMP_PROJECT.design, '灯罩', '设计含灯罩');
has(M.LAMP_PROJECT.design, '灯罩', '设计含灯罩');
has(M.LAMP_PROJECT.make, '电位器', '制作含电位器');
has(M.LAMP_PROJECT.show, '改进', '展示含改进');

// ========== 板块 5 术语表与数值表 ==========
const TFK = '术语,定义,要点,注意';
const NMFK = '对象,数值,含义,注意';
const TERM_NAMES = ['滑动变阻器','数字电位器','串联电池组','并联电路电压规律','串联电路电压规律','滑动变阻器接线规则',
'电压表量程选择','控制变量法','导电性能','电阻器','电压表','电位器','变阻器','半导体','超导现象','超导体','绝缘体',
'分度值','伏特','千欧','兆欧','千伏','毫伏','量程','欧姆','导体','电压','电阻'];
eq(TERM_NAMES.length, 28, '术语名表 28 条');
M.TERM_LIST.forEach((t, i) => {
  eq(keysOf(t), TFK, 'TERM_LIST 第' + (i + 1) + '条字段');
  eq(t['术语'], TERM_NAMES[i], 'TERM_LIST 第' + (i + 1) + '条术语名');
  str(t['定义'], 'TERM_LIST 第' + (i + 1) + '条定义');
  nonEmpty(t['要点'], 'TERM_LIST 第' + (i + 1) + '条要点');
  nonEmpty(t['注意'], 'TERM_LIST 第' + (i + 1) + '条注意');
});
eq(M.TERM_LIST[M.TERM_LIST.length - 1]['术语'], '电阻', '最后一条是电阻');
eq(M.TERM_LIST[M.TERM_LIST.length - 2]['术语'], '电压', '倒数第二条是电压');
eq(M.TERM_LIST[M.TERM_LIST.length - 3]['术语'], '导体', '倒数第三条是导体');
has(M.TERM_LIST[0]['定义'], '变阻器', '滑动变阻器定义含变阻器');
has(M.TERM_LIST[3]['定义'], '相等', '并联电压规律定义含相等');
has(M.TERM_LIST[4]['定义'], '之和', '串联电压规律定义含之和');
has(M.TERM_LIST[7]['定义'], '只改变一个因素', '控制变量法定义含只改变一个因素');
has(M.TERM_LIST[14]['定义'], '临界温度', '超导现象定义含临界温度');
has(M.TERM_LIST[17]['定义'], '每一小格', '分度值定义含每一小格');
has(M.TERM_LIST[24]['定义'], '电阻的单位', '欧姆定义含电阻的单位');
has(M.TERM_LIST[27]['注意'], '导体本身', '电阻注意含导体本身');

const NUM_EXPECT = [
  ['一节干电池的电压', '1.5 V'],
  ['手机电池的电压', '3.7 V'],
  ['电子手表用氧化银电池的电压', '1.5 V'],
  ['铅蓄电池的电压', '2 V'],
  ['我国家庭电路的电压', '220 V'],
  ['大型发电机的电压', '6.3~18 kV'],
  ['特高压输电的电压', '1 000 kV 及以上'],
  ['闪电时云层间的电压', '可达 10⁶ V'],
  ['1 kV 换算成伏', '1 000 V'],
  ['1 mV 换算成伏', '0.001 V'],
  ['1 kΩ 换算成欧', '1 000 Ω'],
  ['1 MΩ 换算成欧', '1 000 000 Ω'],
  ['电压表 0~3 V 量程的分度值', '0.1 V'],
  ['电压表 0~15 V 量程的分度值', '0.5 V'],
  ['电压表两个量程的格数', '30 小格'],
  ['图 16.1-4 接「-」和「3」的读数', '2 V'],
  ['图 16.1-4 接「-」和「15」的读数', '10 V'],
  ['图 16.1-9 甲的示数', '12.5 V'],
  ['图 16.1-9 乙的示数', '1 V'],
  ['图 16.1-7 盐水电池的电压', '约 0.3 V'],
  ['图 16.1-7 盐水电池的正极', '铜片'],
  ['只有一个用电器时用电器两端电压与电源电压的关系', '相等'],
  ['图 16.2-6 甲 V1 的示数', '6 V'],
  ['图 16.2-6 甲 V2 的示数', '2.4 V'],
  ['图 16.2-6 甲 L1 两端的电压', '3.6 V'],
  ['图 16.2-8 甲 V1 的示数', '2.5 V'],
  ['图 16.2-8 甲 V2 的示数', '2.5 V'],
  ['图 16.2-8 乙 V 的示数', '6.3 V'],
  ['图 16.2-9 的 Ubc', '3 V'],
  ['图 16.2-9 的 Uea', '3 V'],
  ['图 16.2-9 的 Uac', '3 V'],
  ['图 16.2-9 的 Uce', '0 V'],
  ['6 V 用电器需干电池的节数', '4 节'],
  ['6 V 用电器需铅蓄电池的块数', '3 块'],
  ['实验室小灯泡灯丝的电阻', '几欧姆到十几欧姆'],
  ['电炉丝的电阻', '几十欧姆'],
  ['长 1 m 横截面积 1 mm² 家用铜导线的电阻', '百分之几欧姆'],
  ['天然橡胶棒电阻是相同尺寸铁棒的倍数', '2×10¹⁶ 倍'],
  ['铁丝电阻是相同尺寸铜丝的倍数', '近 6 倍'],
  ['图 16.4-11 丙电阻箱的示数', '1 735 Ω'],
  ['图 16.4-11 丁电阻箱的示数', '805 Ω'],
  ['图 16.4-11 电阻箱的最大电阻', '9 999 Ω'],
  ['24 000 Ω 换算成 kΩ', '24 kΩ'],
  ['24 000 Ω 换算成 MΩ', '0.024 MΩ'],
  ['图 16-2 电压表的示数', '1.2 V'],
  ['图 16-2 中 L1 两端的电压', '1.8 V'],
  ['图 16-2 中开关断开后电压表的示数', '0 V'],
  ['图 16-3 丙电压表的示数', '2.4 V'],
  ['金属和合金出现超导现象的临界温度', '低于 -250.15 ℃'],
  ['1986 年瑞士科学家发现铜氧化物超导的临界温度', '35 K'],
  ['1987 年中外科学家发现钇钡铜氧系材料的临界温度', '超过 90 K'],
  ['2008 年中国科学家铁基超导体的最高临界温度纪录', '55 K'],
  ['图 16.3-5 导电性能排序中材料的种数', '19 种'],
  ['表 16.3-1 中导体的个数', '7 个'],
];
eq(NUM_EXPECT.length, 54, '数值表 54 条');
const NUM_NAMES = new Set();
M.NUM_LIST.forEach((n, i) => {
  eq(keysOf(n), NMFK, 'NUM_LIST 第' + (i + 1) + '条字段');
  eq(n['对象'], NUM_EXPECT[i][0], 'NUM_LIST 第' + (i + 1) + '条对象名');
  eq(n['数值'], NUM_EXPECT[i][1], 'NUM_LIST 第' + (i + 1) + '条数值');
  str(n['含义'], 'NUM_LIST 第' + (i + 1) + '条含义');
  nonEmpty(n['注意'], 'NUM_LIST 第' + (i + 1) + '条注意');
  NUM_NAMES.add(n['对象']);
});
eq(NUM_NAMES.size, 54, 'NUM_LIST 对象名零重名');

// ========== 板块 6 查询函数 ==========
// layerOf
fnNull('layerOf');
lf('滑动变阻器', '变阻层', ['16.4 + 16.5', '长度']);
lf('电压', '电压层', ['16.1 + 16.2', '串联分压', '并联等压']);
lf('电阻', '电阻层', ['16.3', '材料', '横截面积']);
lf('电位器', '变阻层', ['连续可调']);
lf('电压表', '电压层', ['怎么测']);
lf('半导体', '电阻层', ['由什么决定']);
lfe('量子纠缠', '这一章只分三层');

// voltageDefineOf
fnNull('voltageDefineOf');
fnObj('voltageDefineOf', '水压', 'define,analogy,source,unit,keyPoint', ['水位高于', '抽水机']);
fnObj('voltageDefineOf', '电源', 'define,analogy,source,unit,keyPoint', ['提供电压']);
fnObj('voltageDefineOf', '形成电流', 'define,analogy,source,unit,keyPoint', ['原因']);
fnObj('voltageDefineOf', '电压是什么', 'define,analogy,source,unit,keyPoint', ['定向移动']);
fnEmpty('voltageDefineOf', '量子纠缠', 'define,analogy,source,unit,keyPoint', '电压');

// voltageUnitOf
fnNull('voltageUnitOf');
fnObj('voltageUnitOf', '伏特', 'symbol,unit,small,convert,example,keyPoint', ['U', '伏特']);
fnObj('voltageUnitOf', '千伏', 'symbol,unit,small,convert,example,keyPoint', ['10³', '毫伏']);
fnObj('voltageUnitOf', '举例', 'symbol,unit,small,convert,example,keyPoint', ['干电池', '家庭电路']);
fnEmpty('voltageUnitOf', '量子纠缠', 'symbol,unit,small,convert,example,keyPoint', '伏特');

// voltageTableOf
fnNull('voltageTableOf');
fnObj('voltageTableOf', '常用干电池', '种类,电压,出处,提示', ['1.5 V']);
fnObj('voltageTableOf', '干电池', '种类,电压,出处,提示', ['1.5 V']);
fnObj('voltageTableOf', '我想查常用干电池', '种类,电压,出处,提示', ['1.5 V']);
fnObj('voltageTableOf', '1.5V', '种类,电压,出处,提示', ['1.5 V']);
fnObj('voltageTableOf', '家庭电路', '种类,电压,出处,提示', ['220 V']);
fnEmpty('voltageTableOf', '量子纠缠', '种类,电压,出处,提示', '表 16.1-1');

// voltmeterOf
fnNull('voltmeterOf');
fnObj('voltmeterOf', '接线柱', 'ranges,terminals,grid,division,keyPoint', ['公共接线柱', '0~3 V']);
fnObj('voltmeterOf', '量程', 'ranges,terminals,grid,division,keyPoint', ['0~15 V', '分度值']);
fnObj('voltmeterOf', '结构', 'ranges,terminals,grid,division,keyPoint', ['三十小格']);
fnObj('voltmeterOf', '电压表', 'ranges,terminals,grid,division,keyPoint', ['五倍']);
fnEmpty('voltmeterOf', '量子纠缠', 'ranges,terminals,grid,division,keyPoint', '0~3 V');

// voltmeterRuleOf
fnNull('voltmeterRuleOf');
fnObj('voltmeterRuleOf', '并联', '条号,内容,要点,注意', ['并联', '电流表']);
eq(M.voltmeterRuleOf('并联')['条号'], 1, 'voltmeterRuleOf(并联) 条号 1');
fnObj('voltmeterRuleOf', '正负', '条号,内容,要点,注意', ['正进负出']);
eq(M.voltmeterRuleOf('正负')['条号'], 2, 'voltmeterRuleOf(正负) 条号 2');
fnObj('voltmeterRuleOf', '量程', '条号,内容,要点,注意', ['不超量程']);
eq(M.voltmeterRuleOf('量程')['条号'], 3, 'voltmeterRuleOf(量程) 条号 3');
fnObj('voltmeterRuleOf', '试触', '条号,内容,要点,注意', ['先大后小']);
eq(M.voltmeterRuleOf('试触')['条号'], 4, 'voltmeterRuleOf(试触) 条号 4');
fnObj('voltmeterRuleOf', '说明书', '条号,内容,要点,注意', ['并联', '正极', '15 V']);
eq(M.voltmeterRuleOf('说明书')['条号'], 0, 'voltmeterRuleOf(说明书) 条号 0');
fnEmpty('voltmeterRuleOf', '量子纠缠', '条号,内容,要点,注意', '并联');

// voltmeterReadOf
fnNull('voltmeterReadOf');
fnObj('voltmeterReadOf', '读数', 'step1,step2,step3,example,question,answer,keyPoint', ['量程', '分度值', '格数']);
fnObj('voltmeterReadOf', '16.1-4', 'step1,step2,step3,example,question,answer,keyPoint', ['2 V', '10 V']);
fnObj('voltmeterReadOf', '分度值', 'step1,step2,step3,example,question,answer,keyPoint', ['0.1 V', '0.5 V']);
fnEmpty('voltmeterReadOf', '量子纠缠', 'step1,step2,step3,example,question,answer,keyPoint', '量程');

// voltmeterExpOf
fnNull('voltmeterExpOf');
fnObj('voltmeterExpOf', '只有一个用电器', 'setup,result,conclusion,keyPoint', ['相等', '16.1-5']);
fnObj('voltmeterExpOf', '实验', 'setup,result,conclusion,keyPoint', ['小灯泡']);
fnObj('voltmeterExpOf', '结论', 'setup,result,conclusion,keyPoint', ['相等']);
fnEmpty('voltmeterExpOf', '量子纠缠', 'setup,result,conclusion,keyPoint', '电压表');

// seriesVoltageOf
fnNull('seriesVoltageOf');
fnObj('seriesVoltageOf', '串联', 'idea,steps,conclusion,keyPoint', ['UAB', 'UBC', 'UAC']);
fnObj('seriesVoltageOf', 'UAC', 'idea,steps,conclusion,keyPoint', ['之和']);
fnObj('seriesVoltageOf', '规律', 'idea,steps,conclusion,keyPoint', ['之和']);
fnObj('seriesVoltageOf', '实验', 'idea,steps,conclusion,keyPoint', ['电路图']);
eq(M.seriesVoltageOf('串联')['steps'].length, 4, 'seriesVoltageOf 四步');
fnEmpty('seriesVoltageOf', '量子纠缠', 'idea,steps,conclusion,keyPoint', '串联');

// batteryPackOf
fnNull('batteryPackOf');
fnObj('batteryPackOf', '电池组', 'statement,demo,conclusion,keyPoint', ['串联', '之和']);
fnObj('batteryPackOf', '干电池', 'statement,demo,conclusion,keyPoint', ['负极']);
fnEmpty('batteryPackOf', '量子纠缠', 'statement,demo,conclusion,keyPoint', '电池组');

// parallelVoltageOf
fnNull('parallelVoltageOf');
fnObj('parallelVoltageOf', '并联', 'idea,steps,conclusion,keyPoint', ['支路', '相等']);
fnObj('parallelVoltageOf', '支路', 'idea,steps,conclusion,keyPoint', ['相等']);
fnObj('parallelVoltageOf', '规律', 'idea,steps,conclusion,keyPoint', ['U1 = U2 = U']);
eq(M.parallelVoltageOf('并联')['steps'].length, 4, 'parallelVoltageOf 四步');
fnEmpty('parallelVoltageOf', '量子纠缠', 'idea,steps,conclusion,keyPoint', '并联');

// resistanceOf
fnNull('resistanceOf');
fnObj('resistanceOf', '阻碍作用', 'define,symbol,unit,meaning,keyPoint', ['阻碍作用', 'R']);
fnObj('resistanceOf', '符号', 'define,symbol,unit,meaning,keyPoint', ['R']);
fnObj('resistanceOf', '电阻', 'define,symbol,unit,meaning,keyPoint', ['欧姆']);
fnEmpty('resistanceOf', '量子纠缠', 'define,symbol,unit,meaning,keyPoint', '阻碍作用');

// resistanceUnitOf
fnNull('resistanceUnitOf');
fnObj('resistanceUnitOf', '单位', 'unit,big1,big2,convert,example,keyPoint', ['欧姆', 'Ω']);
fnObj('resistanceUnitOf', '换算', 'unit,big1,big2,convert,example,keyPoint', ['10³', '10⁶']);
fnObj('resistanceUnitOf', '24000', 'unit,big1,big2,convert,example,keyPoint', ['0.024 MΩ']);
ok(!!M.resistanceUnitOf('欧姆定律')['说明'], 'resistanceUnitOf(欧姆定律) 不跨章泄漏');
fnEmpty('resistanceUnitOf', '量子纠缠', 'unit,big1,big2,convert,example,keyPoint', '欧姆');

// resistanceScaleOf
fnNull('resistanceScaleOf');
fnObj('resistanceScaleOf', '灯丝', '对象,电阻,出处,提示', ['几欧姆到十几欧姆']);
fnObj('resistanceScaleOf', '电炉丝', '对象,电阻,出处,提示', ['几十欧姆']);
fnObj('resistanceScaleOf', '铜导线', '对象,电阻,出处,提示', ['百分之几欧姆']);
fnObj('resistanceScaleOf', '典型', '对象,电阻,出处,提示', ['三类典型阻值']);
fnEmpty('resistanceScaleOf', '量子纠缠', '对象,电阻,出处,提示', '三类典型阻值');

// resistorOf
fnNull('resistorOf');
fnObj('resistorOf', '电阻器', 'define,alias,symbol,usage,keyPoint', ['定值电阻', '长方形']);
fnObj('resistorOf', '长方形', 'define,alias,symbol,usage,keyPoint', ['长方形']);
fnObj('resistorOf', '元件', 'define,alias,symbol,usage,keyPoint', ['电阻器']);
fnEmpty('resistorOf', '量子纠缠', 'define,alias,symbol,usage,keyPoint', '电阻器');

// resistanceFactorOf
fnNull('resistanceFactorOf');
fnObj('resistanceFactorOf', '长度', '因素,结论,依据,注意', ['较长', '电阻越大']);
eq(M.resistanceFactorOf('长度')['因素'], '长度', 'resistanceFactorOf(长度) 因素');
fnObj('resistanceFactorOf', '横截面积', '因素,结论,依据,注意', ['较小', '电阻越大']);
eq(M.resistanceFactorOf('横截面积')['因素'], '横截面积', 'resistanceFactorOf(横截面积) 因素');
fnObj('resistanceFactorOf', '材料', '因素,结论,依据,注意', ['2×10¹⁶', '近 6 倍']);
fnObj('resistanceFactorOf', '决定', '因素,结论,依据,注意', ['材料、长度、横截面积']);
fnEmpty('resistanceFactorOf', '量子纠缠', '因素,结论,依据,注意', '材料');

// conductRankOf
fnNull('conductRankOf');
fnObj('conductRankOf', '铜', '材料,排名,类别,提示', ['导体']);
eq(M.conductRankOf('铜')['排名'], 2, 'conductRankOf(铜) 排名 2');
fnObj('conductRankOf', '酸溶', '材料,排名,类别,提示', ['酸溶液']);
eq(M.conductRankOf('酸溶')['排名'], 7, 'conductRankOf(酸溶) 排名 7');
fnObj('conductRankOf', '我想知道陶瓷怎么样', '材料,排名,类别,提示', ['陶瓷', '绝缘体']);
eq(M.conductRankOf('我想知道陶瓷怎么样')['排名'], 19, 'conductRankOf(陶瓷) 排名 19');
fnObj('conductRankOf', '排序', '材料,排名,类别,提示', ['全部十九种']);
eq(M.conductRankOf('排序')['排名'], 0, 'conductRankOf(排序) 排名 0');
fnEmpty('conductRankOf', '量子纠缠', '材料,排名,类别,提示', '十九种');

// semiconductorOf
fnNull('semiconductorOf');
fnObj('semiconductorOf', '半导体', 'define,examples,influence,use,chip,keyPoint', ['锗', '硅']);
fnObj('semiconductorOf', '锗', 'define,examples,influence,use,chip,keyPoint', ['锗、硅']);
fnObj('semiconductorOf', '芯片', 'define,examples,influence,use,chip,keyPoint', ['集成电路']);
fnEmpty('semiconductorOf', '量子纠缠', 'define,examples,influence,use,chip,keyPoint', '半导体');

// superconductorOf
fnNull('superconductorOf');
fnObj('superconductorOf', '超导', 'discover,define,features,temp,china,use,keyPoint', ['昂内斯', '零电阻']);
fnObj('superconductorOf', '昂内斯', 'discover,define,features,temp,china,use,keyPoint', ['荷兰']);
fnObj('superconductorOf', '磁悬浮', 'discover,define,features,temp,china,use,keyPoint', ['超导磁悬浮列车']);
fnEmpty('superconductorOf', '量子纠缠', 'discover,define,features,temp,china,use,keyPoint', '超导');

// rheostatOf
fnNull('rheostatOf');
fnObj('rheostatOf', '结构', 'define,structure,terminals,principle,symbol,keyPoint', ['绝缘层', '绝缘管']);
fnObj('rheostatOf', '原理', 'define,structure,terminals,principle,symbol,keyPoint', ['长度']);
fnObj('rheostatOf', '变阻器', 'define,structure,terminals,principle,symbol,keyPoint', ['滑动变阻器']);
eq(M.rheostatOf('结构')['terminals'].length, 4, 'rheostatOf 四个接线柱');
fnEmpty('rheostatOf', '量子纠缠', 'define,structure,terminals,principle,symbol,keyPoint', '变阻器');

// rheostatUseOf
fnNull('rheostatUseOf');
fnObj('rheostatUseOf', '串联', 'rule,before,maxCurrent,function,keyPoint', ['串联']);
fnObj('rheostatUseOf', '使用前', 'rule,before,maxCurrent,function,keyPoint', ['最大']);
fnObj('rheostatUseOf', '最大电流', 'rule,before,maxCurrent,function,keyPoint', ['烧坏']);
fnObj('rheostatUseOf', '作用', 'rule,before,maxCurrent,function,keyPoint', ['电流']);
fnEmpty('rheostatUseOf', '量子纠缠', 'rule,before,maxCurrent,function,keyPoint', '串联');

// rheostatObserveOf
fnNull('rheostatObserveOf');
fnObj('rheostatObserveOf', '刮去', '问题,答案,要点,注意', ['绝缘层']);
fnObj('rheostatObserveOf', '电阻不变', '问题,答案,要点,注意', ['A 与 B']);
fnObj('rheostatObserveOf', '电阻很小', '问题,答案,要点,注意', ['C 与 D']);
fnObj('rheostatObserveOf', '随着改变', '问题,答案,要点,注意', ['电阻随滑片位置改变']);
fnObj('rheostatObserveOf', '四个问题', '问题,答案,要点,注意', ['金属杆']);
fnEmpty('rheostatObserveOf', '量子纠缠', '问题,答案,要点,注意', '刮去');

// rheostatExpOf
fnNull('rheostatExpOf');
fnObj('rheostatExpOf', '亮度', 'connect,brightness,control,keyPoint', ['变亮', '阻值最大处']);
fnObj('rheostatExpOf', '定值电阻', 'connect,brightness,control,keyPoint', ['整数倍']);
fnObj('rheostatExpOf', '实验', 'connect,brightness,control,keyPoint', ['16.4-3']);
fnEmpty('rheostatExpOf', '量子纠缠', 'connect,brightness,control,keyPoint', '变阻器');

// potentiometerOf
fnNull('potentiometerOf');
fnObj('potentiometerOf', '电位器', 'define,structure,use,keyPoint', ['音量']);
fnObj('potentiometerOf', '音量', 'define,structure,use,keyPoint', ['旋钮']);
fnEmpty('potentiometerOf', '量子纠缠', 'define,structure,use,keyPoint', '电位器');

// digitalPotOf
fnNull('digitalPotOf');
fnObj('digitalPotOf', '数字电位器', 'define,advantage,use,keyPoint', ['数字信号', '集成电路']);
fnObj('digitalPotOf', '数字信号', 'define,advantage,use,keyPoint', ['寿命长']);
fnEmpty('digitalPotOf', '量子纠缠', 'define,advantage,use,keyPoint', '数字电位器');

// lampProjectOf
fnNull('lampProjectOf');
fnObj('lampProjectOf', '台灯', 'propose,analysis,design,make,show,keyPoint', ['刺眼', '变阻器']);
fnObj('lampProjectOf', '项目', 'propose,analysis,design,make,show,keyPoint', ['光源']);
fnObj('lampProjectOf', '支架', 'propose,analysis,design,make,show,keyPoint', ['灯罩']);
fnEmpty('lampProjectOf', '量子纠缠', 'propose,analysis,design,make,show,keyPoint', '调光台灯');

// scientistOf
fnNull('scientistOf');
fnObj('scientistOf', '昂内斯', '姓名,贡献,时间,提示', ['荷兰', '超导现象']);
fnObj('scientistOf', '赵忠', '姓名,贡献,时间,提示', ['赵忠贤', '55 K']);
fnObj('scientistOf', '朱经武的贡献', '姓名,贡献,时间,提示', ['朱经武', '90 K']);
fnObj('scientistOf', '谁发现了超导', '姓名,贡献,时间,提示', ['昂内斯']);
fnEmpty('scientistOf', '量子纠缠', '姓名,贡献,时间,提示', '昂内斯');

// exerciseOf
fnNull('exerciseOf');
fnObj('exerciseOf', '16.1第1题', '题号,题目,答案,要点', ['16.1 第1题', '0.3 V']);
fnObj('exerciseOf', '16.2第1题', '题号,题目,答案,要点', ['16.2 第1题']);
fnObj('exerciseOf', '16.3第1题', '题号,题目,答案,要点', ['16.3 第1题', '24 kΩ']);
fnObj('exerciseOf', '16.4第1题', '题号,题目,答案,要点', ['16.4 第1题']);
fnObj('exerciseOf', '复习与提高第1题', '题号,题目,答案,要点', ['复习与提高 第1题', '220 V']);
fnObj('exerciseOf', '16.2第7题', '题号,题目,答案,要点', ['16.2 第7题']);
fnObj('exerciseOf', '复习与提高第9题', '题号,题目,答案,要点', ['复习与提高 第9题']);
fnEmpty('exerciseOf', '16.5', '题号,题目,答案,要点', '16.5 是跨学科实践');
fnEmpty('exerciseOf', '16.1', '题号,题目,答案,要点', '请给出题号');
fnEmpty('exerciseOf', '16.1第9题', '题号,题目,答案,要点', '题号超出范围');
fnEmpty('exerciseOf', '量子纠缠', '题号,题目,答案,要点', '本章习题分五处');

// termOf
fnNull('termOf');
fnObj('termOf', '电压', '术语,定义,要点,注意', ['电压', '伏特']);
fnObj('termOf', '滑动变阻器', '术语,定义,要点,注意', ['滑动变阻器', '绝缘管']);
fnObj('termOf', '半导', '术语,定义,要点,注意', ['半导体', '锗、硅']);
fnObj('termOf', '我想知道电压的事', '术语,定义,要点,注意', ['电压']);
eq(M.termOf('量子纠缠'), null, 'termOf 未匹配返回 null');

// numberOf
fnNull('numberOf');
fnObj('numberOf', '一节干电池的电压', '对象,数值,含义,注意', ['1.5 V']);
fnObj('numberOf', '干电池的电压', '对象,数值,含义,注意', ['1.5 V']);
fnObj('numberOf', '1.5 V', '对象,数值,含义,注意', ['一节干电池的电压']);
fnObj('numberOf', '我想查一节干电池的电压', '对象,数值,含义,注意', ['1.5 V']);
fnObj('numberOf', '图 16.4-11 丙电阻箱的示数', '对象,数值,含义,注意', ['1 735 Ω']);
fnObj('numberOf', '6 V 用电器需干电池的节数', '对象,数值,含义,注意', ['4 节']);
fnObj('numberOf', '我国家庭电路的电压', '对象,数值,含义,注意', ['220 V']);
eq(M.numberOf('量子纠缠'), null, 'numberOf 未匹配返回 null');

// trapOf
fnNull('trapOf');
const t1 = M.trapOf('有电压就一定有电流');
ok(t1 != null, 'trapOf(有电压就一定有电流) 非空');
eq(keysOf(t1), 'q,a,why,ok', 'trapOf 字段');
eq(t1['a'], '错', 'trapOf(有电压) 答案错');
eq(t1['ok'], false, 'trapOf(有电压) ok false');
const t2 = M.trapOf('有电压就一定');
ok(t2 != null && t2['q'] === t1['q'], 'trapOf 二级包含匹配');
const t3 = M.trapOf('超导体的电阻很小，但不为零');
ok(t3 != null && t3['a'] === '错', 'trapOf(超导) 答案错');
const t4 = M.trapOf('电压表使用时必须串联在电路中');
ok(t4 != null && t4['a'] === '错', 'trapOf(电压表串联) 答案错');
eq(M.trapOf('量子纠缠'), null, 'trapOf 未匹配返回 null');

// ========== 板块 7 辨析题库全量校验 ==========
const TTK = 'q,a,why,ok';
const seen = new Set();
const checkTrap = (t, label) => {
  eq(keysOf(t), TTK, label + ' 字段');
  ok(typeof t.q === 'string' && t.q.length > 0, label + ' 题干非空');
  ok(t.a === '对' || t.a === '错', label + ' 答案只能是 对 或 错');
  ok(typeof t.why === 'string' && t.why.length >= 6, label + ' why 至少 6 字符');
  eq(t.ok, t.a === '对', label + ' ok 与 a 一致');
  ok(!t.q.includes("'"), label + ' 题干不含单引号');
  ok(!t.why.includes("'"), label + ' why 不含单引号');
  ok(!t.q.includes('\\'), label + ' 题干不含反斜杠');
  ok(!t.why.includes('\\'), label + ' why 不含反斜杠');
  const key = t.q.replace(/\s/g, '');
  ok(!seen.has(key), label + ' 题干不重复（跨组）');
  seen.add(key);
  const self = M.trapOf(t.q);
  ok(self != null && self.q === t.q, label + ' trapOf 自命中');
};
M.TRAPS_VOLTAGE.forEach((t, i) => checkTrap(t, 'TRAPS_VOLTAGE 第' + (i + 1) + '条'));
M.TRAPS_RESISTANCE.forEach((t, i) => checkTrap(t, 'TRAPS_RESISTANCE 第' + (i + 1) + '条'));
M.TRAPS_RHEOSTAT.forEach((t, i) => checkTrap(t, 'TRAPS_RHEOSTAT 第' + (i + 1) + '条'));
eq(seen.size, 100, '题干唯一 100 条');

const cntRight = (list) => list.filter((t) => t.a === '对').length;
eq(cntRight(M.TRAPS_VOLTAGE), 24, '电压层 34 条中 24 对');
eq(cntRight(M.TRAPS_RESISTANCE), 23, '电阻层 33 条中 23 对');
eq(cntRight(M.TRAPS_RHEOSTAT), 23, '变阻层 33 条中 23 对');
eq(cntRight(M.TRAPS), 70, '合计 70 对');
eq(M.TRAPS.filter((t) => t.a === '错').length, 30, '合计 30 错');
eq(M.TRAPS.length, M.TRAPS_VOLTAGE.length + M.TRAPS_RESISTANCE.length + M.TRAPS_RHEOSTAT.length, '三组合并长度一致');
eq(M.TRAPS[0], M.TRAPS_VOLTAGE[0], '合并首条来自电压层');
eq(M.TRAPS[M.TRAPS.length - 1], M.TRAPS_RHEOSTAT[M.TRAPS_RHEOSTAT.length - 1], '合并末条来自变阻层');
for (const t of M.TRAPS) ok(t.why.length >= 6, '合并后 why 长度复查');

// ========== 板块 8 汇总 ==========
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  fails.slice(0, 60).forEach((f) => console.log('  - ' + f));
  process.exit(1);
}
console.log('全部通过 ✔');
