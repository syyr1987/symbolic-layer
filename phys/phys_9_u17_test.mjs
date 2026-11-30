import * as M from './phys_9_u17.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';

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

// ═════════════ 板块 0 导出清单与函数类型 ═════════════
const NEXP = 79;
const NFN = 33;
eq(Object.keys(M).length, NEXP, '导出总数');
const fns = Object.keys(M).filter((k) => typeof M[k] === 'function');
eq(fns.length, NFN, '函数个数');

eq(M.Q4F.join(','), Q4K, 'Q4F 字段常量');
eq(M.LFF.join(','), LFK, 'LFF 字段常量');
eq(M.TF.join(','), TK, 'TF 字段常量');
eq(M.NMF.join(','), NK, 'NMF 字段常量');

eq(M.S1_EXERCISES.length, 6, 'S1_EXERCISES 长度');
eq(M.S2_EXERCISES.length, 6, 'S2_EXERCISES 长度');
eq(M.S3_EXERCISES.length, 4, 'S3_EXERCISES 长度');
eq(M.S4_EXERCISES.length, 4, 'S4_EXERCISES 长度');
eq(M.REVIEW_EXERCISES.length, 10, 'REVIEW_EXERCISES 长度');
eq(M.TERM_LIST.length, 28, 'TERM_LIST 长度');
eq(M.NUM_LIST.length, 70, 'NUM_LIST 长度');
eq(M.TRAPS_LAW.length, 34, 'TRAPS_LAW 长度');
eq(M.TRAPS_MEASURE.length, 33, 'TRAPS_MEASURE 长度');
eq(M.TRAPS_COMBO.length, 33, 'TRAPS_COMBO 长度');
eq(M.TRAPS.length, 100, 'TRAPS 长度');

const COVER = [M.layerOf, M.ohmLawOf, M.ohmHistoryOf, M.voltageCurrentExpOf, M.currentResistanceExpOf, M.iuImageOf,
  M.ohmExampleOf, M.alcoholTesterOf, M.ohmMisuseOf, M.formulaFormOf, M.measureMethodOf, M.measureCircuitOf,
  M.measureStepsOf, M.bulbResistanceOf, M.multimeterOf, M.multimeterTableOf, M.errorControlOf, M.sameObjectOf,
  M.seriesOhmOf, M.parallelOhmOf, M.ohmExample1Of, M.ohmExample2Of, M.seriesDeriveOf, M.parallelDeriveOf,
  M.meterDangerOf, M.seriesSumOf, M.parallelSumOf, M.controlVariableOf, M.scientistOf, M.exerciseOf,
  M.termOf, M.numberOf, M.trapOf];
eq(COVER.length, NFN, '覆盖率锚点 33 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.OHM_LAW, M.OHM_HISTORY, M.VOLTAGE_CURRENT_EXP, M.CURRENT_RESISTANCE_EXP, M.IU_IMAGE, M.OHM_EXAMPLE,
  M.ALCOHOL_TESTER, M.OHM_MISUSE, M.FORMULA_FORM, M.MEASURE_METHOD, M.MEASURE_CIRCUIT, M.MEASURE_STEPS,
  M.BULB_RESISTANCE, M.MULTIMETER, M.MULTIMETER_TABLE, M.SAME_OBJECT, M.SERIES_OHM, M.PARALLEL_OHM,
  M.OHM_EXAMPLE1, M.OHM_EXAMPLE2, M.SERIES_DERIVE, M.PARALLEL_DERIVE, M.METER_DANGER, M.ERROR_CONTROL,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.REVIEW_EXERCISES,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_LAW, M.TRAPS_MEASURE, M.TRAPS_COMBO, M.TRAPS];
eq(COVER_OBJ.length, 46, '对象覆盖率锚点 46 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ═════════════ 板块 1 章扉页与骨架 ═════════════
objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note',
  ['人教版', '九年级全一册', '第十七章', '欧姆定律', '17.1', '17.2', '17.3', '17.4', 'I = U/R']);
eq(M.UNIT_OPENING.page_start, 93, '本章起始书页');
eq(M.UNIT_OPENING.page_end, 110, '本章结束书页');
eq(M.UNIT_OPENING.sections.length, 4, '本章四节');
has(M.UNIT_OPENING.sections[0], '电流与电压、电阻的关系', '第一节标题');
has(M.UNIT_OPENING.sections[3], '串、并联电路中的应用', '第四节标题');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note',
  ['规律层', '测量层', '组合层', '17.1', '17.2', '17.3', '17.4', '同一个研究对象']);
eq(M.UNIT_SKELETON.sections.length, 3, '三层各一行');
has(M.UNIT_SKELETON.chain, '规律层（17.1 + 17.2）', '链条起点');
has(M.UNIT_SKELETON.chain, '组合层（17.4）', '链条终点');
has(M.UNIT_SKELETON.singleCriterion, '同一个研究对象', '单一判据含同一研究对象');
has(M.UNIT_SKELETON.singleCriterion, 'I = U/R', '单一判据含公式');
has(M.UNIT_SKELETON.note, '17.3 独立成层', '分层依据含测量层独立');
has(M.UNIT_SKELETON.note, '研究对象从一个导体变成两个导体', '分层依据含组合层理由');

objOf('CONCEPT_MAP', 'center,branches,note', ['欧姆定律', '规律层', '测量层', '组合层']);
eq(M.CONCEPT_MAP.center, '欧姆定律', '概念图中心');
eq(M.CONCEPT_MAP.branches.length, 3, '概念图三条分支');
has(M.CONCEPT_MAP.branches[0], 'I = U/R', '分支一含公式');
has(M.CONCEPT_MAP.branches[1], '伏安法', '分支二含伏安法');
has(M.CONCEPT_MAP.branches[2], '同一研究对象', '分支三含同一研究对象');

objOf('S1_INTRO', 'no,title,question,answer,moral', ['17.1', '电流与电压、电阻的关系', '成正比', '成反比', '控制变量法']);
eq(M.S1_INTRO.no, '17.1', 'S1 节号');
objOf('S2_INTRO', 'no,title,question,answer,moral', ['17.2', '欧姆定律', 'I = U/R', '普遍规律']);
eq(M.S2_INTRO.no, '17.2', 'S2 节号');
objOf('S3_INTRO', 'no,title,question,answer,moral', ['17.3', '电阻的测量', '伏安法', 'R = U/I']);
eq(M.S3_INTRO.no, '17.3', 'S3 节号');
objOf('S4_INTRO', 'no,title,question,answer,moral', ['17.4', '串、并联电路中的应用', '同一个研究对象']);
eq(M.S4_INTRO.no, '17.4', 'S4 节号');

// ═════════════ 板块 2 规律层 ═════════════
objOf('OHM_LAW', 'statement,formula,units,note,keyPoint',
  ['导体中的电流', '跟导体两端的电压成正比', '跟导体的电阻成反比', 'I = U / R', '伏特', '欧姆', '安培', '大多数导体']);
has(M.OHM_LAW.statement, '跟导体两端的电压成正比', '定律原文含电压正比');
has(M.OHM_LAW.statement, '跟导体的电阻成反比', '定律原文含电阻反比');
eq(M.OHM_LAW.formula, 'I = U / R', '定律公式');
has(M.OHM_LAW.note, '不是对一切导体都成立', '定律适用范围');

objOf('OHM_HISTORY', 'scientist,nationality,years,book,figure,keyPoint',
  ['欧姆', '德国物理学家', '1789—1854', 'Ohm', '图 17.2-1', '19 世纪 20 年代']);
eq(M.OHM_HISTORY.scientist, '欧姆', '科学家姓名');
eq(M.OHM_HISTORY.years, '1789—1854', '生卒年');
has(M.OHM_HISTORY.keyPoint, '为了纪念他', '命名由来');

objOf('VOLTAGE_CURRENT_EXP', 'idea,setup,steps,conclusion,keyPoint',
  ['电阻不变', '只改变电压', '滑动变阻器', '成正比', 'I-U 坐标系']);
eq(M.VOLTAGE_CURRENT_EXP.steps.length, 4, '实验一步骤四步');
has(M.VOLTAGE_CURRENT_EXP.conclusion, '大量实验表明', '实验一结论原文前缀');
has(M.VOLTAGE_CURRENT_EXP.conclusion, '通过导体的电流与导体两端的电压成正比', '实验一结论');

objOf('CURRENT_RESISTANCE_EXP', 'idea,setup,steps,conclusion,keyPoint',
  ['电压不变', '不同阻值', '滑动变阻器', '成反比']);
eq(M.CURRENT_RESISTANCE_EXP.steps.length, 4, '实验二步骤四步');
has(M.CURRENT_RESISTANCE_EXP.conclusion, '通过导体的电流与导体的电阻成反比', '实验二结论');
has(M.CURRENT_RESISTANCE_EXP.keyPoint, '控制变量法', '实验二要点含控制变量法');

objOf('IU_IMAGE', 'axis,reading,example,keyPoint',
  ['横轴是电压', '纵轴是电流', '过原点的直线', '15 Ω', '斜率等于 1/R']);
has(M.IU_IMAGE.example, '3 V', '图像例子含 3 V');
has(M.IU_IMAGE.example, '0.2 A', '图像例子含 0.2 A');
has(M.IU_IMAGE.keyPoint, '不是 R', '要点强调斜率不是 R');

objOf('OHM_EXAMPLE', 'given,solve1,solve2,keyPoint', ['6 V', '0.3 A', '20 Ω', '2 倍']);
has(M.OHM_EXAMPLE.solve1, '20 Ω', '例题第一问答案');
has(M.OHM_EXAMPLE.solve2, '2 倍', '例题第二问答案');

objOf('ALCOHOL_TESTER', 'principle,sensor,chain,keyPoint',
  ['酒精气体传感器', '气敏电阻', '阻值随酒精气体浓度的变化而变化', '串联电路']);
has(M.ALCOHOL_TESTER.chain, '酒精浓度变', '链条起点');
has(M.ALCOHOL_TESTER.chain, '测试仪显示出浓度', '链条终点');

objOf('OHM_MISUSE', 'claim,wrong,right,keyPoint',
  ['R = U/I', '这种说法不对', '导体本身的一种性质', '计算式', '决定式']);
has(M.OHM_MISUSE.claim, '跟它两端的电压成正比', '错误说法含电压正比');
has(M.OHM_MISUSE.right, '材料、长度、横截面积', '正确说法含决定因素');

objOf('FORMULA_FORM', 'forms,use1,use2,use3,keyPoint',
  ['I = U / R', 'U = I R', 'R = U / I', '求电流', '求电压', '求电阻']);
eq(M.FORMULA_FORM.forms.length, 3, '三种形式');
has(M.FORMULA_FORM.use3, '计算式不是决定式', '求电阻形式强调计算式');

// ═════════════ 板块 3 测量层 ═════════════
objOf('MEASURE_METHOD', 'name,principle,alias,keyPoint',
  ['伏安法', '测量电阻器两端的电压和通过的电流', '间接地测量', '欧姆定律反过来用']);
eq(M.MEASURE_METHOD.name, '伏安法', '测量方法名称');
has(M.MEASURE_METHOD.alias, '简称为伏安法', '方法简称');

objOf('MEASURE_CIRCUIT', 'setup,role,steps,keyPoint',
  ['电压表并联在待测电阻器两端', '电流表串联', '滑动变阻器', '多次测量']);
eq(M.MEASURE_CIRCUIT.steps.length, 4, '电路与操作四步');
has(M.MEASURE_CIRCUIT.role, '改变待测电阻器两端的电压', '变阻器作用');
has(M.MEASURE_CIRCUIT.keyPoint, '双重身份', '要点含双重身份');

objOf('MEASURE_STEPS', 'steps,table,keyPoint',
  ['图 17.3-2', '电流最小', '多测几组', '平均值', '减小误差']);
eq(M.MEASURE_STEPS.steps.length, 4, '测量步骤四步');
has(M.MEASURE_STEPS.table, '电压 U/V', '表格含电压列');
has(M.MEASURE_STEPS.table, '电流 I/A', '表格含电流列');
has(M.MEASURE_STEPS.table, '电阻 R/Ω', '表格含电阻列');

objOf('BULB_RESISTANCE', 'phenomenon,data,conclusion,keyPoint',
  ['每次算出的电阻不相同', '灯丝温度', '8.9 Ω', '2.0 Ω', '不能求平均值']);
has(M.BULB_RESISTANCE.conclusion, '随温度的升高而增大', '结论含温度正相关');
has(M.BULB_RESISTANCE.data, '2.5 V 时 8.9 Ω', '数据含 2.5 V 8.9 Ω');
has(M.BULB_RESISTANCE.data, '0.1 V 时 2.0 Ω', '数据含 0.1 V 2.0 Ω');

objOf('MULTIMETER', 'define,functions,ranges,use,keyPoint',
  ['数字直接显示', '直流电压', '交流电压', '电阻', '电容', '1 000 V']);
eq(M.MULTIMETER.functions.length, 6, '多用表六项功能');
has(M.MULTIMETER.ranges, '200 Ω 到 20 MΩ', '电阻挡范围');
has(M.MULTIMETER.ranges, '200 mV、2 V、20 V、200 V、1 000 V', '直流电压五挡');

objOf('MULTIMETER_TABLE', 'title,columns,rows,note,keyPoint',
  ['数字多用表的一些参数', '基本功能', '测量挡位', '750 V', '1 000 V', '六挡']);
eq(M.MULTIMETER_TABLE.columns.join(','), '基本功能,测量挡位', '参数表两列');
eq(M.MULTIMETER_TABLE.rows.length, 6, '参数表六行');
eq(M.MULTIMETER_TABLE.rows[0]['基本功能'], '直流电压', '第一行是直流电压');
eq(M.MULTIMETER_TABLE.rows[1]['基本功能'], '交流电压', '第二行是交流电压');
eq(M.MULTIMETER_TABLE.rows[4]['基本功能'], '电阻', '第五行是电阻');
has(M.MULTIMETER_TABLE.rows[4]['测量挡位'], '20 MΩ', '电阻挡最高 20 MΩ');
has(M.MULTIMETER_TABLE.note, '相邻挡位相差十倍', '表注含十倍关系');

// ═════════════ 板块 4 组合层 ═════════════
objOf('SAME_OBJECT', 'statement,why,how,keyPoint',
  ['同一个研究对象', '串、并联电路中的电流关系、电压关系', '不能和欧姆定律混在一起用', '不是就不能直接相除']);
has(M.SAME_OBJECT.statement, '对同一个研究对象而言的', '判据原文');
has(M.SAME_OBJECT.how, '再以该导体为研究对象', '方法点拨第二种路径');

objOf('SERIES_OHM', 'rule,example,steps,keyPoint',
  ['各处的电流相等', '总电压等于各部分电压之和', '总电阻等于各电阻之和', '2.5 Ω', '电流相同']);
eq(M.SERIES_OHM.steps.length, 4, '串联应用四步');
has(M.SERIES_OHM.example, '16 V', '串联例子含 16 V');
has(M.SERIES_OHM.example, '2.5 Ω', '串联例子含 2.5 Ω');

objOf('PARALLEL_OHM', 'rule,example,steps,keyPoint',
  ['各支路两端的电压相等', '干路电流等于各支路电流之和', '40 Ω', '电压相同']);
eq(M.PARALLEL_OHM.steps.length, 4, '并联应用四步');
has(M.PARALLEL_OHM.example, '1.2 A', '并联例子含 1.2 A');
has(M.PARALLEL_OHM.example, '0.3 A', '并联例子含 0.3 A');

objOf('OHM_EXAMPLE1', 'given,steps,answer,keyPoint',
  ['18 V', '图 17.4-2', '0.9 A', '20 Ω', '2.5 Ω', '串联电流相等']);
eq(M.OHM_EXAMPLE1.steps.length, 4, '例题 1 四步');
has(M.OHM_EXAMPLE1.answer, 'R1 = 20 Ω', '例题 1 答案 R1');
has(M.OHM_EXAMPLE1.answer, 'R2 = 2.5 Ω', '例题 1 答案 R2');

objOf('OHM_EXAMPLE2', 'given,steps,answer,keyPoint',
  ['10 Ω', '1.2 A', '1.5 A', '12 V', '40 Ω', '并联']);
eq(M.OHM_EXAMPLE2.steps.length, 4, '例题 2 四步');
has(M.OHM_EXAMPLE2.answer, 'U1 = 12 V', '例题 2 答案 U1');
has(M.OHM_EXAMPLE2.answer, 'R2 = 40 Ω', '例题 2 答案 R2');

objOf('SERIES_DERIVE', 'conclusion,derive,keyPoint',
  ['导体两端的电压与它们的电阻成正比', 'I1 = I2 = I', 'U1 / U2 = R1 / R2', '串联分压']);
has(M.SERIES_DERIVE.derive, '两式相除', '推导过程含相除');

objOf('PARALLEL_DERIVE', 'conclusion,derive,keyPoint',
  ['通过导体的电流与它们的电阻成反比', 'U1 = U2 = U', 'I1 / I2 = R2 / R1', '并联分流']);
has(M.PARALLEL_DERIVE.derive, '两式相除', '推导过程含相除');

objOf('METER_DANGER', 'current_meter,voltage_meter,consequence,keyPoint',
  ['电流表的电阻非常小', '电压表的电阻非常大', '短路', '烧坏电流表和电源', '不能工作']);
has(M.METER_DANGER.consequence, '接近电源电压', '后果含接近电源电压');
has(M.METER_DANGER.keyPoint, '不是读数不准', '要点强调不是读数不准');

objOf('ERROR_CONTROL', 'method1,method2,why,keyPoint',
  ['多次测量取平均值', '图像法', '偶然误差', '小灯泡电阻随温度变']);
has(M.ERROR_CONTROL.method2, '斜率', '图像法含斜率');
has(M.ERROR_CONTROL.keyPoint, '都不适用', '要点含小灯泡不适用');

// ═════════════ 板块 5 习题数组 ═════════════
const checkEx = (list, tag, want) => {
  eq(list.length, want, tag + ' 题数');
  list.forEach((e, i) => {
    eq(keysOf(e), EXK, tag + ' 第 ' + (i + 1) + ' 题字段');
    eq(e.no, i + 1, tag + ' 第 ' + (i + 1) + ' 题号');
    nonEmpty(e.question, tag + ' 第 ' + (i + 1) + ' 题题干');
    nonEmpty(e.answer, tag + ' 第 ' + (i + 1) + ' 题答案');
    nonEmpty(e.keyPoint, tag + ' 第 ' + (i + 1) + ' 题要点');
    ok(e.question.length > 10, tag + ' 第 ' + (i + 1) + ' 题题干过短');
    ok(e.answer.length > 5, tag + ' 第 ' + (i + 1) + ' 题答案过短');
  });
};
checkEx(M.S1_EXERCISES, '17.1', 6);
checkEx(M.S2_EXERCISES, '17.2', 6);
checkEx(M.S3_EXERCISES, '17.3', 4);
checkEx(M.S4_EXERCISES, '17.4', 4);
checkEx(M.REVIEW_EXERCISES, '复习', 10);

has(M.S1_EXERCISES[0].answer, '移动滑片', '17.1-1 答含移动滑片');
has(M.S1_EXERCISES[1].answer, '第 4 组', '17.1-2 答含第 4 组');
has(M.S1_EXERCISES[1].answer, '4 Ω', '17.1-2 答含 4 Ω');
has(M.S1_EXERCISES[2].answer, '电压表', '17.1-3 答含电压表');
has(M.S1_EXERCISES[3].answer, '保持同一个定值电阻不变', '17.1-4 答含保持电阻不变');
has(M.S1_EXERCISES[4].answer, '0.2 A', '17.1-5 答含 0.2 A');
has(M.S1_EXERCISES[4].answer, '15 V', '17.1-5 答含 15 V');
has(M.S1_EXERCISES[5].answer, '导体 C', '17.1-6 答含导体 C');

has(M.S2_EXERCISES[0].answer, '2.75 A', '17.2-1 答含 2.75 A');
has(M.S2_EXERCISES[1].answer, '2 V', '17.2-2 答含 2 V');
has(M.S2_EXERCISES[2].answer, '8.3 Ω', '17.2-3 答含 8.3 Ω');
has(M.S2_EXERCISES[3].answer, '15 Ω', '17.2-4 答含 15 Ω');
has(M.S2_EXERCISES[4].answer, '2 V', '17.2-5 答含 2 V');
has(M.S2_EXERCISES[5].answer, '不对', '17.2-6 答含不对');

has(M.S3_EXERCISES[0].answer, '0.4 A', '17.3-1 答含 0.4 A');
has(M.S3_EXERCISES[0].answer, '2.4 V', '17.3-1 答含 2.4 V');
has(M.S3_EXERCISES[0].answer, '6 Ω', '17.3-1 答含 6 Ω');
has(M.S3_EXERCISES[1].answer, '三处错误', '17.3-2 答含三处错误');
has(M.S3_EXERCISES[2].answer, '8.9 Ω', '17.3-3 答含 8.9 Ω');
has(M.S3_EXERCISES[2].answer, '2.0 Ω', '17.3-3 答含 2.0 Ω');
has(M.S3_EXERCISES[3].answer, '10 Ω', '17.3-4 答含 10 Ω');

has(M.S4_EXERCISES[0].answer, '6 V', '17.4-1 答含 6 V');
has(M.S4_EXERCISES[1].answer, '120 Ω', '17.4-2 答含 120 Ω');
has(M.S4_EXERCISES[1].answer, '0.5 A', '17.4-2 答含 0.5 A');
has(M.S4_EXERCISES[2].answer, '60 Ω', '17.4-3 答含 60 Ω');
has(M.S4_EXERCISES[3].answer, '16 Ω', '17.4-4 答含 16 Ω');

has(M.REVIEW_EXERCISES[0].answer, '约为 5 Ω', '复习 1 答含约为 5 Ω');
has(M.REVIEW_EXERCISES[0].answer, '10 Ω', '复习 1 答含 10 Ω');
has(M.REVIEW_EXERCISES[1].answer, '过坐标原点', '复习 2 答含过坐标原点');
has(M.REVIEW_EXERCISES[2].answer, '2.4 V', '复习 3 答含 2.4 V');
has(M.REVIEW_EXERCISES[2].answer, '2.0 V', '复习 3 答含 2.0 V');
has(M.REVIEW_EXERCISES[3].answer, '50 Ω', '复习 4 答含 50 Ω');
has(M.REVIEW_EXERCISES[4].answer, '15 Ω', '复习 5 答含 15 Ω');
has(M.REVIEW_EXERCISES[4].answer, '0.12 A', '复习 5 答含 0.12 A');
has(M.REVIEW_EXERCISES[5].answer, '242 Ω', '复习 6 答含 242 Ω');
has(M.REVIEW_EXERCISES[6].answer, '3 V', '复习 7 答含 3 V');
has(M.REVIEW_EXERCISES[6].answer, '1.7 Ω', '复习 7 答含 1.7 Ω');
has(M.REVIEW_EXERCISES[7].answer, '21 800 Ω', '复习 8 答含 21 800 Ω');
has(M.REVIEW_EXERCISES[8].answer, 'U1/U2 = R1/R2', '复习 9 答含串联比例');
has(M.REVIEW_EXERCISES[8].answer, 'I1/I2 = R2/R1', '复习 9 答含并联比例');
has(M.REVIEW_EXERCISES[9].answer, '短路', '复习 10 答含短路');

// ═════════════ 板块 6 查询函数 ═════════════
for (const f of fns) fnNull(f);

lf('规律层', '规律层', ['成正比', '成反比', 'I = U/R']);
lf('17.1', '规律层', ['电阻一定', '电压一定']);
lf('欧姆定律', '规律层', ['定量关系', 'I = U/R']);
lf('测量层', '测量层', ['R = U/I', '平均值', '图像法']);
lf('17.3', '测量层', ['只处理一个待测电阻的阻值怎么测出来']);
lf('伏安法', '测量层', ['测量', '误差']);
lf('组合层', '组合层', ['同一个研究对象', '串、并联']);
lf('17.4', '组合层', ['串联电路', '并联电路']);
lf('欧姆定律在串、并联电路中的应用', '组合层', ['研究对象']);
lf('同一个研究对象', '组合层', ['归到', '再用欧姆定律']);
lfe('量子纠缠与暗物质', '规律层');
lfe('力的合成', '本章分三层');

q4('ohmLawOf', '欧姆定律', '欧姆定律', ['导体中的电流', '跟导体两端的电压成正比', '跟导体的电阻成反比', 'I = U/R', '大多数导体']);
q4('ohmLawOf', 'I = U/R', '欧姆定律', ['I = U/R']);
qe('ohmLawOf', '量子纠缠与暗物质', '欧姆定律');

q4('ohmHistoryOf', '德国物理学家', '欧姆', ['1789—1854', '德国物理学家', '19 世纪 20 年代', '图 17.2-1']);
q4('ohmHistoryOf', '欧姆', '欧姆', ['德国物理学家']);
qe('ohmHistoryOf', '量子纠缠与暗物质', '欧姆');

q4('voltageCurrentExpOf', '电阻一定', '探究电流与电压的关系', ['成正比', '滑动变阻器', 'I-U 图像', '控制变量']);
q4('voltageCurrentExpOf', '电流与电压的关系', '探究电流与电压的关系', ['成正比']);
qe('voltageCurrentExpOf', '量子纠缠与暗物质', '电阻一定');

q4('currentResistanceExpOf', '电压一定', '探究电流与电阻的关系', ['成反比', '不同阻值', '调回原来的值']);
q4('currentResistanceExpOf', '换用不同阻值的电阻', '探究电流与电阻的关系', ['成反比']);
qe('currentResistanceExpOf', '量子纠缠与暗物质', '电压一定');

q4('iuImageOf', 'I-U图像', 'I-U 图像', ['横轴', '纵轴', '过原点的直线', '斜率', '电阻的倒数']);
q4('iuImageOf', '斜率', 'I-U 图像', ['电阻的倒数']);
qe('iuImageOf', '量子纠缠与暗物质', 'I-U');

q4('ohmExampleOf', '17.2例题', '17.2 例题', ['6 V', '0.3 A', '20 Ω', '2 倍']);
q4('ohmExampleOf', '6 V 0.3 A', '17.2 例题', ['20 Ω']);
qe('ohmExampleOf', '量子纠缠与暗物质', '例题');

q4('alcoholTesterOf', '酒精测试仪', '酒精测试仪', ['气敏电阻', '阻值随酒精气体浓度的变化而变化', '串联电路']);
q4('alcoholTesterOf', '气敏电阻', '酒精测试仪', ['传感器']);
qe('alcoholTesterOf', '量子纠缠与暗物质', '酒精');

q4('ohmMisuseOf', 'R=U/I', 'R = U/I 的错误理解', ['计算式', '决定式', '材料、长度、横截面积', '不能说电阻跟电压成正比']);
q4('ohmMisuseOf', '电阻跟电压成正比', 'R = U/I 的错误理解', ['不能']);
qe('ohmMisuseOf', '量子纠缠与暗物质', 'R = U/I');

q4('formulaFormOf', '变形', '欧姆定律的三种形式', ['I = U/R', 'U = IR', 'R = U/I', '求电流', '求电压', '求电阻']);
q4('formulaFormOf', 'U=IR', '欧姆定律的三种形式', ['求电压']);
qe('formulaFormOf', '量子纠缠与暗物质', '变形');

q4('measureMethodOf', '伏安法', '伏安法', ['间接地测量', 'R = U/I', '平均值', '图像']);
q4('measureMethodOf', '测量电阻的方法', '伏安法', ['伏安法']);
qe('measureMethodOf', '量子纠缠与暗物质', '伏安法');

q4('measureCircuitOf', '伏安法测电阻的电路', '伏安法测电阻的电路', ['电压表并联在待测电阻两端', '开关串联', '滑动变阻器', '量程', '正负接线柱']);
q4('measureCircuitOf', '接线', '伏安法测电阻的电路', ['一上一下']);
qe('measureCircuitOf', '量子纠缠与暗物质', '电路');

q4('measureStepsOf', '实验过程', '伏安法测电阻的实验过程', ['按图接线', '滑片', '多测几组', '平均值']);
q4('measureStepsOf', '步骤', '伏安法测电阻的实验过程', ['四步']);
qe('measureStepsOf', '量子纠缠与暗物质', '步骤');

q4('bulbResistanceOf', '小灯泡的电阻', '小灯泡的电阻', ['每次算出的电阻不相同', '灯丝温度', '不能求平均值']);
q4('bulbResistanceOf', '灯丝温度', '小灯泡的电阻', ['增大']);
qe('bulbResistanceOf', '量子纠缠与暗物质', '小灯泡');

q4('multimeterOf', '数字多用表', '数字多用表', ['数字直接显示', '交直流电压', '电容', '1 000 V', '750 V']);
q4('multimeterOf', '万用表', '数字多用表', ['挡位']);
qe('multimeterOf', '量子纠缠与暗物质', '多用表');

q4('multimeterTableOf', '基本功能', '数字多用表的参数', ['200 mV', '1 000 V', '750 V', '20 MΩ', '六挡']);
q4('multimeterTableOf', '参数', '数字多用表的参数', ['挡位']);
qe('multimeterTableOf', '量子纠缠与暗物质', '参数');

q4('errorControlOf', '多次测量取平均值', '减小测量误差的办法', ['改变待测电阻两端的电压', '图像', '小灯泡']);
q4('errorControlOf', '误差', '减小测量误差的办法', ['前提']);
qe('errorControlOf', '量子纠缠与暗物质', '误差');

q4('sameObjectOf', '同一个研究对象', '同一个研究对象', ['对同一个研究对象而言的', '串、并联电路中的电流关系、电压关系', '不能和欧姆定律混在一起用']);
q4('sameObjectOf', '方法点拨', '同一个研究对象', ['不是就不能直接相除']);
qe('sameObjectOf', '量子纠缠与暗物质', '研究对象');

q4('seriesOhmOf', '欧姆定律在串联电路中的应用', '欧姆定律在串联电路中的应用', ['电流处处相等', '总电压等于各部分电压之和', '总电阻等于各电阻之和', '电阻大的那个分到的电压多']);
q4('seriesOhmOf', '串联电路的应用', '欧姆定律在串联电路中的应用', ['电阻大的那个分到的电压多']);
qe('seriesOhmOf', '量子纠缠与暗物质', '串联');

q4('parallelOhmOf', '欧姆定律在并联电路中的应用', '欧姆定律在并联电路中的应用', ['各支路两端的电压相等', '干路电流等于各支路电流之和', '电压相同']);
q4('parallelOhmOf', '并联电路的应用', '欧姆定律在并联电路中的应用', ['电阻大的支路电流小']);
qe('parallelOhmOf', '量子纠缠与暗物质', '并联');

q4('ohmExample1Of', '例题1', '17.4 例题 1', ['18 V', '16 V', '0.9 A', '20 Ω', '2.5 Ω']);
q4('ohmExample1Of', '2.5 Ω', '17.4 例题 1', ['R2']);
qe('ohmExample1Of', '量子纠缠与暗物质', '例题 1');

q4('ohmExample2Of', '例题2', '17.4 例题 2', ['10 Ω', '1.2 A', '1.5 A', '12 V', '40 Ω']);
q4('ohmExample2Of', '40 Ω', '17.4 例题 2', ['R2']);
qe('ohmExample2Of', '量子纠缠与暗物质', '例题 2');

q4('seriesDeriveOf', '串联分压', '串联分压的推导', ['I1 = I2 = I', 'U1/U2 = R1/R2', '成正比', '电流相同']);
q4('seriesDeriveOf', '电压与电阻成正比', '串联分压的推导', ['U1/U2']);
qe('seriesDeriveOf', '量子纠缠与暗物质', '串联');

q4('parallelDeriveOf', '并联分流', '并联分流的推导', ['U1 = U2 = U', 'I1/I2 = R2/R1', '成反比', '电压相同']);
q4('parallelDeriveOf', '电流与电阻成反比', '并联分流的推导', ['I1/I2']);
qe('parallelDeriveOf', '量子纠缠与暗物质', '并联');

q4('meterDangerOf', '电表接错', '电表接错的后果', ['电流表的电阻非常小', '电压表的电阻非常大', '短路', '烧坏电流表和电源', '接近电源电压']);
q4('meterDangerOf', '电流表并联', '电表接错的后果', ['短路']);
q4('meterDangerOf', '电压表串联', '电表接错的后果', ['不能工作']);
qe('meterDangerOf', '量子纠缠与暗物质', '电表');

q4('seriesSumOf', '串联电路的总电阻', '串联电路的总电阻', ['R总 = R1 + R2', '接长', '比其中任何一个分电阻都大']);
q4('seriesSumOf', '总电阻 串联', '串联电路的总电阻', ['电阻之和']);
qe('seriesSumOf', '量子纠缠与暗物质', '总电阻');

q4('parallelSumOf', '并联电路的总电阻', '并联电路的总电阻', ['1/R总 = 1/R1 + 1/R2', '加粗', '比任何一条支路的电阻都小']);
q4('parallelSumOf', '并联 倒数', '并联电路的总电阻', ['倒数']);
qe('parallelSumOf', '量子纠缠与暗物质', '总电阻');

q4('controlVariableOf', '控制变量法', '控制变量法', ['固定', '只让一个量变化', '调回原来的值']);
q4('controlVariableOf', '保持电压不变', '控制变量法', ['固定']);
qe('controlVariableOf', '量子纠缠与暗物质', '控制变量');

q4('scientistOf', '科学家', '欧姆', ['1789—1854', '德国物理学家', '19 世纪 20 年代', '欧姆定律']);
q4('scientistOf', '物理学家', '欧姆', ['德国']);
qe('scientistOf', '量子纠缠与暗物质', '科学家');

// exerciseOf
const ex = (q, tag, no, sub) => {
  const r = M.exerciseOf(q);
  ok(r != null, 'exerciseOf(' + q + ') 非空');
  eq(keysOf(r), EXK, 'exerciseOf(' + q + ') 字段');
  if (r) { eq(r.no, no, 'exerciseOf(' + q + ') 题号'); has(r.answer, sub, 'exerciseOf(' + q + ') 答案含'); }
};
ex('17.1-1', '17.1', 1, '移动滑片');
ex('17.1-6', '17.1', 6, '导体 C');
ex('17.2-1', '17.2', 1, '2.75 A');
ex('17.2-6', '17.2', 6, '不对');
ex('17.3-1', '17.3', 1, '6 Ω');
ex('17.3-4', '17.3', 4, '10 Ω');
ex('17.4-1', '17.4', 1, '6 V');
ex('17.4-4', '17.4', 4, '16 Ω');
ex('复习-1', '复习', 1, '约为 5 Ω');
ex('复习-10', '复习', 10, '短路');
fnEmpty('exerciseOf', '17.1-99', EXK, '17.1-3');
fnEmpty('exerciseOf', '复习-88', EXK, '17.1-3');
ex('滑动变阻器的优点', '', 1, '移动滑片');
ex('天然气泄漏检测仪', '', 4, '50 Ω');
fnEmpty('exerciseOf', '量子纠缠与暗物质', EXK, '17.1-3');

// termOf 全量正查 + 反查
eq(M.TERM_LIST.length, 28, 'TERM_LIST 28 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, '术语 ' + t['术语'] + ' 字段');
  nonEmpty(t['术语'], '术语名');
  nonEmpty(t['定义'], '术语 ' + t['术语'] + ' 定义');
  nonEmpty(t['要点'], '术语 ' + t['术语'] + ' 要点');
  nonEmpty(t['注意'], '术语 ' + t['术语'] + ' 注意');
  const r = M.termOf(t['术语']);
  ok(r != null, 'termOf(' + t['术语'] + ') 未命中');
  if (r) eq(r['术语'], t['术语'], 'termOf(' + t['术语'] + ') 精确命中');
}
eq(M.termOf('欧姆定律')['术语'], '欧姆定律', 'termOf 一级精确');
eq(M.termOf('定律')['术语'], '欧姆定律', 'termOf 二级包含');
eq(M.termOf('这段话讲的是欧姆定律')['术语'], '欧姆定律', 'termOf 三级被包含');
eq(M.termOf('量子纠缠与暗物质'), null, 'termOf 未匹配为 null');

// numberOf 全量正查
eq(M.NUM_LIST.length, 70, 'NUM_LIST 70 条');
const numNames = new Set();
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, '数值 ' + n['对象'] + ' 字段');
  nonEmpty(n['对象'], '数值对象名');
  nonEmpty(n['数值'], '数值 ' + n['对象']);
  nonEmpty(n['含义'], '数值 ' + n['对象'] + ' 含义');
  nonEmpty(n['注意'], '数值 ' + n['对象'] + ' 注意');
  ok(!numNames.has(n['对象']), '数值对象重名 ' + n['对象']);
  numNames.add(n['对象']);
  const r = M.numberOf(n['对象']);
  ok(r != null, 'numberOf(' + n['对象'] + ') 未命中');
  if (r) eq(r['对象'], n['对象'], 'numberOf(' + n['对象'] + ') 精确命中');
}
eq(M.numberOf('图 17.1-9 中定值电阻的阻值')['数值'], '15 Ω', 'numberOf 一级精确');
eq(M.numberOf('定值电阻的阻值')['数值'], '15 Ω', 'numberOf 二级对象包含');
eq(M.numberOf('15 Ω')['数值'], '15 Ω', 'numberOf 三级数值精确');
eq(M.numberOf('这段话说的是图 17.1-9 中定值电阻的阻值这件事')['数值'], '15 Ω', 'numberOf 四级输入包含');
eq(M.numberOf('15')['数值'], '15 Ω', 'numberOf 五级数值包含');
eq(M.numberOf('量子纠缠与暗物质'), null, 'numberOf 未匹配为 null');

// trapOf 全量自命中 + 三级
for (const t of M.TRAPS) {
  const r = M.trapOf(t.q);
  ok(r != null, 'trapOf 自命中失败 ' + t.q.slice(0, 20));
  if (r) eq(r.q, t.q, 'trapOf 自命中题干 ' + t.q.slice(0, 20));
}
eq(M.trapOf('串联电路中电流处处相等。').q, '串联电路中电流处处相等。', 'trapOf 一级精确');
ok(M.trapOf('串联电路中电流') != null, 'trapOf 二级包含');
eq(M.trapOf('前面一段话串联电路中电流处处相等。后面还有字').q, '串联电路中电流处处相等。', 'trapOf 三级被包含');
eq(M.trapOf('量子纠缠与暗物质'), null, 'trapOf 未匹配为 null');

// ═════════════ 板块 7 TRAPS 全量校验 ═════════════
const checkTrap = (t, tag) => {
  eq(keysOf(t), TPK, tag + ' 字段集');
  ok(t.a === '对' || t.a === '错', tag + ' a 只能是 对/错');
  ok(typeof t.why === 'string' && t.why.length >= 6, tag + ' why 少于 6 字符');
  eq(t.ok, t.a === '对', tag + ' ok 与 a 不一致');
  ok(typeof t.q === 'string' && t.q.length > 4, tag + ' 题干过短');
  ok(!t.q.includes("'") && !t.q.includes('\\'), tag + ' 题干含单引号或反斜杠');
  ok(!t.why.includes("'") && !t.why.includes('\\'), tag + ' why 含单引号或反斜杠');
};
M.TRAPS_LAW.forEach((t, i) => checkTrap(t, 'TRAPS_LAW[' + i + ']'));
M.TRAPS_MEASURE.forEach((t, i) => checkTrap(t, 'TRAPS_MEASURE[' + i + ']'));
M.TRAPS_COMBO.forEach((t, i) => checkTrap(t, 'TRAPS_COMBO[' + i + ']'));

const NW = (q) => String(q).replace(/\s/g, '');
const seenQ = new Set();
for (const t of M.TRAPS) {
  const k = NW(t.q);
  ok(!seenQ.has(k), 'TRAPS 题干重复 ' + t.q.slice(0, 20));
  seenQ.add(k);
}
eq(M.TRAPS.length, M.TRAPS_LAW.length + M.TRAPS_MEASURE.length + M.TRAPS_COMBO.length, 'TRAPS 合并长度');

const cnt = (list, v) => list.filter((t) => t.a === v).length;
eq(cnt(M.TRAPS_LAW, '对'), 24, 'TRAPS_LAW 对数');
eq(cnt(M.TRAPS_LAW, '错'), 10, 'TRAPS_LAW 错数');
eq(cnt(M.TRAPS_MEASURE, '对'), 23, 'TRAPS_MEASURE 对数');
eq(cnt(M.TRAPS_MEASURE, '错'), 10, 'TRAPS_MEASURE 错数');
eq(cnt(M.TRAPS_COMBO, '对'), 23, 'TRAPS_COMBO 对数');
eq(cnt(M.TRAPS_COMBO, '错'), 10, 'TRAPS_COMBO 错数');
eq(cnt(M.TRAPS, '对'), 70, 'TRAPS 总对数');
eq(cnt(M.TRAPS, '错'), 30, 'TRAPS 总错数');
eq(M.TRAPS.filter((t) => t.ok === true).length, 70, 'TRAPS ok 为 true 的条数');

// ═════════════ 板块 8 汇总 ═════════════
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  ✘ ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
