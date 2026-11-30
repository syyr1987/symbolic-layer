// 人教版物理 九年级全一册 第十五章 电流和电路 —— 测试层
import * as M from './phys_9_u15.mjs';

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
  eq(keysOf(r), Q4K, `${fn}(${q}) 四字段`);
  if (r) {
    if (o) eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const [f, sub] of kws) has(r[f], sub, `${fn}(${q}) ${f}`);
  }
};
const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4E, `${fn}(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `${fn}(${q}) 说明`);
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 四字段`);
  if (r) {
    has(r.层, layer, `layerOf(${q}) 层`);
    for (const [f, sub] of kws) has(r[f], sub, `layerOf(${q}) ${f}`);
  }
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `layerOf(${q}) 说明`);
};
const objOf = (name, fields, kws) => {
  const v = M[name];
  ok(v && typeof v === 'object' && !Array.isArray(v), `${name} 是对象`);
  eq(keysOf(v), fields, `${name} 字段集合`);
  for (const [f, sub] of kws) has(v[f], sub, `${name}.${f}`);
};

// ================= 板块 0：导出清单与函数类型 =================
const EXPORTS = Object.keys(M);
eq(EXPORTS.length, 92, '导出总数 92');

const FIELDS4 = ['Q4F', 'LFF', 'TF', 'NMF'];
for (const f of FIELDS4) {
  arr(M[f], `${f} 是数组`);
  eq(M[f].length, 4, `${f} 四字段`);
  for (const x of M[f]) nonEmpty(x, `${f} 字段名`);
}
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

const ARRS = [
  ['S1_EXERCISES', 6], ['S2_EXERCISES', 5], ['S3_EXERCISES', 7], ['S4_EXERCISES', 7],
  ['S5_EXERCISES', 5], ['REVIEW_EXERCISES', 9],
  ['TERM_LIST', 32], ['NUM_LIST', 49],
  ['TRAPS', 100], ['TRAPS_CHARGE', 34], ['TRAPS_CIRCUIT', 33], ['TRAPS_CURRENT', 33],
];
for (const [name, len] of ARRS) {
  arr(M[name], `${name} 是数组`);
  eq(M[name].length, len, `${name} 长度 ${len}`);
}

const FNS = [
  'layerOf', 'frictionOf', 'chargeInteractOf', 'twoChargesOf', 'chargeAmountOf', 'electroscopeOf',
  'atomOf', 'atomFigureOf', 'frictionReasonOf', 'staticUseOf',
  'currentDefineOf', 'currentDirOf', 'ledOf', 'conductorOf', 'insulatorOf', 'circuitPartsOf',
  'circuitDiagramOf', 'circuitStateOf', 'shortDemoOf', 'seriesOf', 'parallelOf', 'switchExpOf', 'lifeCircuitOf',
  'currentUnitOf', 'currentTableOf', 'ammeterOf', 'ammeterConnectOf', 'ammeterReadOf', 'ammeterExpOf',
  'ecgOf', 'seriesCurrentOf', 'parallelCurrentOf', 'scientistOf',
  'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];
eq(FNS.length, 37, '函数清单 37 个');
for (const f of FNS) eq(typeof M[f], 'function', `${f} 是函数`);
eq(EXPORTS.length, FIELDS4.length + ARRS.length + FNS.length + 39, '导出 = 4 字段 + 12 数组 + 37 函数 + 39 对象');

// 覆盖率锚点：q4/qe/lf 以字符串传函数名，正则需显式 M.xxx 引用
const COVER = [
  M.layerOf, M.frictionOf, M.chargeInteractOf, M.twoChargesOf, M.chargeAmountOf, M.electroscopeOf,
  M.atomOf, M.atomFigureOf, M.frictionReasonOf, M.staticUseOf,
  M.currentDefineOf, M.currentDirOf, M.ledOf, M.conductorOf, M.insulatorOf, M.circuitPartsOf,
  M.circuitDiagramOf, M.circuitStateOf, M.shortDemoOf, M.seriesOf, M.parallelOf, M.switchExpOf, M.lifeCircuitOf,
  M.currentUnitOf, M.currentTableOf, M.ammeterOf, M.ammeterConnectOf, M.ammeterReadOf, M.ammeterExpOf,
  M.ecgOf, M.seriesCurrentOf, M.parallelCurrentOf, M.scientistOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 37, '覆盖率锚点 37 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

// 对象覆盖率锚点：objOf / INTROS / EXS 以字符串名遍历常量，正则需显式 M.xxx 引用
const COVER_OBJ = [
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.REVIEW_EXERCISES,
  M.ATOM_STRUCTURE, M.STATIC_USE, M.CIRCUIT_DIAGRAM, M.SHORT_DEMO, M.SERIES_DEFINE, M.AMMETER_EXP, M.ECG,
];
eq(COVER_OBJ.length, 18, '对象覆盖率锚点 18 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ================= 板块 1：章扉页与骨架 =================
objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note', [
  ['book', '人教版物理'], ['chapter', '第十五章'], ['title', '电流和电路'], ['intro', '电路板'],
]);
eq(M.UNIT_OPENING.sections.length, 5, 'UNIT_OPENING 五节');
eq(M.UNIT_OPENING.sections.map((s) => s.no).join(','), '15.1,15.2,15.3,15.4,15.5', 'UNIT_OPENING 节号');
eq(M.UNIT_OPENING.sections.map((s) => s.page).join(','), '40,44,50,55,60', 'UNIT_OPENING 书页');
eq(M.UNIT_OPENING.page_start, 39, 'UNIT_OPENING 起始书页 39');
eq(M.UNIT_OPENING.page_end, 66, 'UNIT_OPENING 结束书页 66');
for (const s of M.UNIT_OPENING.sections) {
  nonEmpty(s.title, `第 ${s.no} 节标题`);
  ok(s.page > 39 && s.page < 66, `第 ${s.no} 节书页在章内`);
}
has(M.UNIT_OPENING.sections[4].title, '串、并联电路中电流的规律', '15.5 节名含顿号');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note', [
  ['chain', '电荷'], ['singleCriterion', '电流有多大'], ['note', '两节合并'],
]);
eq(M.UNIT_SKELETON.sections.length, 3, 'UNIT_SKELETON 三层');
eq(M.UNIT_SKELETON.sections.map((s) => s.层).join(','), '电荷层,电路层,电流层', '三层名称');
has(M.UNIT_SKELETON.sections[0].节, '15.1', '电荷层对应 15.1');
has(M.UNIT_SKELETON.sections[1].节, '15.3', '电路层含 15.3');
has(M.UNIT_SKELETON.sections[2].节, '15.5', '电流层含 15.5');
has(M.UNIT_SKELETON.singleCriterion, '电荷从哪来到哪去', '单一判据第一问');
has(M.UNIT_SKELETON.singleCriterion, '电流有几条路', '单一判据第二问');
has(M.UNIT_SKELETON.note, '一节独立 + 两节合并 + 两节合并', '骨架说明的合并方式');

objOf('CONCEPT_MAP', 'center,branches,note', [
  ['center', '电流和电路'], ['note', '三层是递进的'],
]);
eq(M.CONCEPT_MAP.branches.length, 3, 'CONCEPT_MAP 三分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.层).join(','), '电荷层,电路层,电流层', 'CONCEPT_MAP 分支名');
has(M.CONCEPT_MAP.branches[0].内容, '摩擦起电', '电荷层内容含摩擦起电');
has(M.CONCEPT_MAP.branches[1].内容, '通路断路短路', '电路层内容含三种状态');
has(M.CONCEPT_MAP.branches[2].内容, '电流表', '电流层内容含电流表');

const INTROS = [
  ['S1_INTRO', '15.1', '两种电荷', '梳子'],
  ['S2_INTRO', '15.2', '电流和电路', '验电器'],
  ['S3_INTRO', '15.3', '串联电路和并联电路', '几种接法'],
  ['S4_INTRO', '15.4', '电流的测量', '测量电流'],
  ['S5_INTRO', '15.5', '串、并联电路中电流的规律', '各个位置'],
];
for (const [name, no, title, sub] of INTROS) {
  objOf(name, 'no,title,question,answer,moral', [['no', no], ['title', title]]);
  has(M[name].question, sub, `${name}.question 含「${sub}」`);
  str(M[name].answer, `${name}.answer`);
  str(M[name].moral, `${name}.moral`);
}
has(M.S5_INTRO.answer, '干路中的电流等于各支路中的电流之和', 'S5_INTRO 答案含并联规律');
has(M.S4_INTRO.answer, '串联', 'S4_INTRO 答案含串联');
has(M.S3_INTRO.answer, '两种', 'S3_INTRO 答案是两种接法');

// ================= 板块 2：电荷层 15.1 =================
objOf('FRICTION_CHARGE', 'define,phenomena,essence,keyPoint', [
  ['define', '用摩擦的方法使物体带电'], ['essence', '带了电'], ['keyPoint', '入口现象'],
]);
eq(M.FRICTION_CHARGE.phenomena.length, 2, 'FRICTION_CHARGE 两个现象');
has(M.FRICTION_CHARGE.phenomena[0], '梳子', '现象一含梳子');
has(M.FRICTION_CHARGE.phenomena[1], '气球', '现象二含气球');

objOf('CHARGE_INTERACT', 'steps,result,further,conclusion,keyPoint', [
  ['result', '相互排斥'], ['further', '或者与'], ['conclusion', '同种电荷互相排斥，异种电荷互相吸引'],
]);
eq(M.CHARGE_INTERACT.steps.length, 2, 'CHARGE_INTERACT 两步');
has(M.CHARGE_INTERACT.steps[0], '玻璃棒', '第一步含玻璃棒');
has(M.CHARGE_INTERACT.steps[1], '橡胶棒', '第二步含橡胶棒');
has(M.CHARGE_INTERACT.result, '相互吸引', '结果含相互吸引');

objOf('TWO_CHARGES', 'statement,positive,negative,keyPoint', [
  ['statement', '只有两种电荷'], ['positive', '丝绸摩擦过的玻璃棒'], ['negative', '毛皮摩擦过的橡胶棒'],
]);
has(M.TWO_CHARGES.keyPoint, '人为规定', 'TWO_CHARGES 强调人为规定');

objOf('CHARGE_AMOUNT', 'define,unit,example,keyPoint', [
  ['define', '电荷的多少'], ['unit', '库仑'], ['example', '10⁻⁷ C'],
]);
has(M.CHARGE_AMOUNT.unit, 'C', '电荷量单位符号 C');

objOf('ELECTROSCOPE', 'structure,principle,usage,keyPoint', [
  ['principle', '互相排斥而张开'], ['usage', '检验物体是否带电'], ['keyPoint', '不是'],
]);
eq(M.ELECTROSCOPE.structure.length, 4, 'ELECTROSCOPE 四个部件');
has(M.ELECTROSCOPE.structure.join(','), '金属球', '验电器含金属球');
has(M.ELECTROSCOPE.structure.join(','), '金属箔', '验电器含金属箔');

objOf('ATOM_STRUCTURE', 'nucleus,electron,electronCharge,neutral,keyPoint', [
  ['nucleus', '带正电'], ['electron', '最小负电荷'], ['electronCharge', '1.6×10⁻¹⁹ C'], ['neutral', '不显电性'],
]);

objOf('HYDROGEN_HELIUM', 'hydrogen,helium,figure,keyPoint', [
  ['hydrogen', '1 个电子'], ['helium', '2 个电子'], ['figure', '图 15.1-4'],
]);
has(M.HYDROGEN_HELIUM.hydrogen, '1 个正电荷', '氢原子核带 1 个正电荷');
has(M.HYDROGEN_HELIUM.helium, '2 个正电荷', '氦原子核带 2 个正电荷');

objOf('FRICTION_REASON', 'cause,transfer,result,essence,other,keyPoint', [
  ['cause', '束缚电子'], ['transfer', '转移到另一个物体'], ['result', '等量的负电'], ['essence', '并不是创造了电荷'],
]);
has(M.FRICTION_REASON.result, '带正电', '失电子带正电');
has(M.FRICTION_REASON.other, '其他使物体带电的方式', '摩擦起电不是唯一方式');

objOf('STATIC_USE', 'harm,use1,use2,keyPoint', [
  ['harm', '静电释放器'], ['use1', '静电拖把'], ['use2', '静电喷漆'], ['keyPoint', '同一条'],
]);

// ================= 板块 3：电路层 15.2 + 15.3 =================
objOf('CURRENT_DEFINE', 'define,analogy,carrier,condition,keyPoint', [
  ['define', '电荷的定向移动形成电流'], ['analogy', '水流'], ['carrier', '正电荷'], ['condition', '闭合的电路'],
]);
has(M.CURRENT_DEFINE.carrier, '负电荷', '载流子可以是负电荷');
has(M.CURRENT_DEFINE.keyPoint, '定向', '电流定义的关键词之一');

objOf('CURRENT_DIRECTION', 'rule,outside,history,keyPoint', [
  ['rule', '正电荷定向移动的方向'], ['outside', '正极'], ['history', '19 世纪'],
]);
has(M.CURRENT_DIRECTION.outside, '负极', '外部电流流回负极');
has(M.CURRENT_DIRECTION.keyPoint, '约定', '电流方向是约定');

objOf('LED_DEMO', 'pins,conduction,property,usage,keyPoint', [
  ['pins', '较长'], ['conduction', '发光'], ['property', '单向导电性'], ['usage', '判断'],
]);
has(M.LED_DEMO.pins, '较短', '短脚为负极');
has(M.LED_DEMO.conduction, '不会发光', '反接不发光');

objOf('CONDUCTOR', 'define,examples,freeElectron,experiment,keyPoint', [
  ['define', '容易导电'], ['freeElectron', '自由电子'], ['experiment', '橡皮筋'], ['keyPoint', '自由移动的电荷'],
]);
eq(M.CONDUCTOR.examples.length, 5, 'CONDUCTOR 五个例子');
has(M.CONDUCTOR.examples.join(','), '食盐水溶液', '导体例子含食盐水溶液');
has(M.CONDUCTOR.examples.join(','), '石墨', '导体例子含石墨');

objOf('INSULATOR', 'define,examples,keyPoint,compare', [
  ['define', '不容易导电'], ['keyPoint', '不是绝对不导电'], ['compare', '没有绝对的界限'],
]);
eq(M.INSULATOR.examples.length, 3, 'INSULATOR 三个例子');
eq(M.INSULATOR.examples.join(','), '橡胶,玻璃,塑料', '绝缘体例子');

objOf('CIRCUIT_PARTS', 'power,appliance,composition,condition,otherPower,keyPoint', [
  ['power', '提供电能'], ['appliance', '消耗电能'], ['composition', '导线'], ['condition', '闭合'], ['otherPower', '发电机'],
]);
has(M.CIRCUIT_PARTS.composition, '开关', '电路组成含开关');

objOf('CIRCUIT_DIAGRAM', 'why,define,essence,standard,keyPoint', [
  ['why', '符号'], ['define', '用符号表示电路连接'], ['essence', '抽象'], ['standard', 'GB/T 4728'],
]);

objOf('CIRCUIT_STATE', 'path,open,shortPower,shortAppliance,keyPoint', [
  ['path', '通路'], ['open', '断路'], ['shortPower', '电源被短路'], ['shortAppliance', '被短路，不能工作'],
]);
has(M.CIRCUIT_STATE.shortPower, '不允许', '电源短路是不允许的');
has(M.CIRCUIT_STATE.open, '不会有电流', '断路无电流');

objOf('SHORT_DEMO', 'setup,operation,phenomenon,reason,keyPoint', [
  ['setup', '图 15.2-8'], ['operation', '两端'], ['phenomenon', '熄灭'], ['reason', '绕过'],
]);

objOf('SERIES_DEFINE', 'define,figure,current,keyPoint', [
  ['define', '依次相连'], ['figure', '图 15.3-1'], ['current', '各处的电流都相等'], ['keyPoint', '首尾相接'],
]);

objOf('PARALLEL_DEFINE', 'define,mainBranch,branch,figure,keyPoint', [
  ['define', '两端分别连在一起'], ['mainBranch', '干路'], ['branch', '支路'], ['figure', '图 15.3-2'],
]);
has(M.PARALLEL_DEFINE.keyPoint, '几条路径', '串并联唯一判据');

objOf('SWITCH_EXP', 'question,steps,result,safety,keyPoint', [
  ['question', '开关的位置'], ['result', '支路开关只能控制其所在支路'], ['safety', '确认电路连接无误'],
]);
eq(M.SWITCH_EXP.steps.length, 3, 'SWITCH_EXP 三步');
has(M.SWITCH_EXP.result, '开关位置的改变并不影响', '串联开关位置不影响控制作用');

objOf('LIFE_CIRCUIT', 'statement,home,toy,keyPoint', [
  ['statement', '组合而成'], ['home', '并联'], ['toy', '小电动机'],
]);
has(M.LIFE_CIRCUIT.home, '电灯', '家庭电路含电灯');
has(M.LIFE_CIRCUIT.keyPoint, '互不影响', '并联的理由是互不影响');

// ================= 板块 4：电流层 15.4 + 15.5 =================
objOf('CURRENT_UNIT', 'symbol,unit,small,convert,example,keyPoint', [
  ['symbol', 'I'], ['unit', '安培'], ['small', '毫安'], ['convert', '10⁻³'], ['example', '电子表'],
]);
has(M.CURRENT_UNIT.convert, 'μA', '换算含微安');
has(M.CURRENT_UNIT.small, 'μA', '小单位含微安');

objOf('CURRENT_TABLE', 'title,source,columns,rows,note,keyPoint', [
  ['title', '表 15.4-1'], ['source', '书页 55'], ['note', '数量级'],
]);
eq(M.CURRENT_TABLE.columns.length, 2, 'CURRENT_TABLE 两列');
eq(M.CURRENT_TABLE.columns.join(','), '种类,电流', 'CURRENT_TABLE 列名');
eq(M.CURRENT_TABLE.rows.length, 6, 'CURRENT_TABLE 六行');
eq(M.CURRENT_TABLE.rows.map((r) => r.种类).join(','), '手机,电视机,电饭锅,笔记本电脑,电动汽车充电,雷电', 'CURRENT_TABLE 六种设备');
eq(M.CURRENT_TABLE.rows.map((r) => r.电流).join('|'), '50~100 mA|0.2~1.4 A|2.3~4.6 A|3.5~5.3 A|10~400 A|可达 2×10⁵ A', 'CURRENT_TABLE 六个数值');
has(M.CURRENT_TABLE.keyPoint, '可达', '雷电那行带可达');

objOf('AMMETER', 'ranges,terminals,grid,division,keyPoint', [
  ['ranges', '0~0.6 A'], ['grid', '30 个小格'], ['division', '0.02 A'], ['keyPoint', '差五倍'],
]);
eq(M.AMMETER.terminals.join(','), '-,0.6,3', 'AMMETER 三个接线柱');
has(M.AMMETER.ranges, '0~3 A', '大量程 0~3 A');
has(M.AMMETER.ranges, '下排', '小量程读下排');
has(M.AMMETER.ranges, '上排', '大量程读上排');
has(M.AMMETER.division, '0.1 A', '大量程分度 0.1 A');

objOf('AMMETER_CONNECT', 'rule1,rule2,rule3,rule4,testTouch,keyPoint', [
  ['rule1', '串联'], ['rule2', '正号'], ['rule3', '测量范围'], ['rule4', '不允许'], ['testTouch', '试触'],
]);
has(M.AMMETER_CONNECT.rule2, '负号', '电流从负接线柱流出');
has(M.AMMETER_CONNECT.rule4, '电源的两极', '不允许直接接电源两极');

objOf('AMMETER_READ', 'step1,step2,step3,example,question,answer,keyPoint', [
  ['step1', '测量范围'], ['step2', '分度值'], ['step3', '小格'], ['example', '0.1 A'], ['answer', '0.02 A'],
]);
has(M.AMMETER_READ.question, '0~0.6 A', '读数示例问小量程分度');
has(M.AMMETER_READ.keyPoint, '分度值乘以格数', '读数本质是分度值乘格数');

objOf('AMMETER_EXP', 'setup,change,result,caution,keyPoint', [
  ['setup', '图 15.4-6'], ['change', '改变电流表在电路中的位置'], ['result', '示数相同'], ['caution', '尽快断开'],
]);

objOf('ECG', 'statement,example,usage,keyPoint', [
  ['statement', '生物体内也有电流'], ['example', '心电图'], ['usage', '心脏的工作是否正常'],
]);

objOf('SERIES_CURRENT_EXP', 'idea,steps,table,conclusion,keyPoint', [
  ['idea', 'A、B、C 三点'], ['conclusion', '电流处处相等'], ['keyPoint', '规格不同'],
]);
eq(M.SERIES_CURRENT_EXP.steps.length, 4, 'SERIES_CURRENT_EXP 四步');
eq(M.SERIES_CURRENT_EXP.table.columns.join(','), '小灯泡规格,A点电流IA / A,B点电流IB / A,C点电流IC / A', '串联实验表列名');

objOf('PARALLEL_CURRENT_EXP', 'idea,steps,table,conclusion,keyPoint', [
  ['idea', '图 15.5-3'], ['conclusion', '干路中的电流等于各支路中的电流之和'], ['keyPoint', '干路'],
]);
eq(M.PARALLEL_CURRENT_EXP.steps.length, 4, 'PARALLEL_CURRENT_EXP 四步');
eq(M.PARALLEL_CURRENT_EXP.table.columns.join(','), '小灯泡规格,A点电流IA / A,B点电流IB / A,C点电流IC / A', '并联实验表列名');

// ================= 板块 5：习题六数组 =================
const EXS = [
  ['S1_EXERCISES', 6, ['梳子', '丙物体带正电荷', '金属锡的原子核', '毛皮', '吸管', '塑料细条']],
  ['S2_EXERCISES', 5, ['电风扇', '电子门铃', '手电筒', '小电动机', '短路']],
  ['S3_EXERCISES', 7, ['路灯', '两个开关', '实物', '电路图', '前、后两个门', '声敏', '防盗']],
  ['S4_EXERCISES', 7, ['0.25 A', '图 15.4-8', '图 15.4-9', '0.1 ~ 0.3 A', '图 15.4-11', '图 15.4-12', 'L2 的电流']],
  ['S5_EXERCISES', 5, ['图 15.5-4', '图 15.5-5', '图 15.5-6', '图 15.5-7', '图 15.5-8']],
  ['REVIEW_EXERCISES', 9, ['干毛巾', '水分子', '转向', '两名管理员', '吸尘器', '防倾斜', '图 15-2', 'B 处的电流', '图 15-4']],
];
for (const [name, len, subs] of EXS) {
  const a = M[name];
  eq(a.length, len, `${name} 共 ${len} 题`);
  eq(a.map((e) => e.no).join(','), Array.from({ length: len }, (_, i) => i + 1).join(','), `${name} 题号连续`);
  for (const e of a) {
    eq(keysOf(e), 'no,question,answer,keyPoint', `${name} 第 ${e.no} 题字段`);
    eq(typeof e.no, 'number', `${name} 第 ${e.no} 题号是数字`);
    str(e.question, `${name} 第 ${e.no} 题题干`);
    str(e.answer, `${name} 第 ${e.no} 题答案`);
    str(e.keyPoint, `${name} 第 ${e.no} 题要点`);
    ok(e.question !== e.answer, `${name} 第 ${e.no} 题题干与答案不同`);
  }
  for (let i = 0; i < subs.length; i++) has(a[i].question, subs[i], `${name} 第 ${i + 1} 题题干含「${subs[i]}」`);
}

// ================= 板块 6：查询函数 =================
const fnObj = (fn, q, fields, kws) => {
  const r = M[fn](q);
  eq(keysOf(r), fields, `${fn}(${q}) 字段`);
  for (const [f, sub] of kws) has(r[f], sub, `${fn}(${q}) ${f}`);
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), fields + ',说明', `${fn}(${q}) 含说明字段`);
  if (r) has(r.说明, hintSub, `${fn}(${q}) 说明`);
};
const fnNull = (fn) => {
  eq(M[fn](''), null, `${fn}('') 返回 null`);
  eq(M[fn](null), null, `${fn}(null) 返回 null`);
  eq(M[fn](undefined), null, `${fn}(undefined) 返回 null`);
  eq(M[fn]('   '), null, `${fn}('   ') 返回 null`);
};

for (const f of FNS) fnNull(f);

// layerOf
lf('摩擦起电', '电荷层', [['核心问题', '电荷从哪来'], ['判据', '电子的转移'], ['边界', '还没有电流']]);
lf('电荷量', '电荷层', [['核心问题', '怎么量']]);
lf('验电器', '电荷层', [['判据', '电子的转移']]);
lf('串联电路', '电路层', [['核心问题', '电路长什么样'], ['判据', '几条路径'], ['边界', '不讲电流大小的测量']]);
lf('电流的方向', '电路层', [['判据', '闭合']]);
lf('短路', '电路层', [['核心问题', '电路长什么样']]);
lf('电流表读数', '电流层', [['核心问题', '电流有多大'], ['判据', '哪个量程'], ['边界', '不再讲电路怎么搭']]);
lf('量程', '电流层', [['判据', '哪一排刻度']]);
lf('毫安', '电流层', [['核心问题', '电流有多大']]);
lf('串联电路中电流处处相等', '电流层', [['判据', '哪个量程']]);
lfe('量子纠缠与超导磁悬浮', '三层');
lfe('电压', '三层');

// 电荷层九函数
fnObj('frictionOf', '摩擦起电', 'define,phenomena,essence,keyPoint', [['define', '用摩擦的方法'], ['essence', '带了电']]);
fnObj('frictionOf', '相互摩擦', 'define,phenomena,essence,keyPoint', [['keyPoint', '入口现象']]);
fnEmpty('frictionOf', '量子纠缠与超导磁悬浮', 'define,phenomena,essence,keyPoint', '电子从一个物体转移到另一个物体');

fnObj('chargeInteractOf', '同种电荷相互排斥', 'steps,result,further,conclusion,keyPoint', [['conclusion', '同种电荷互相排斥']]);
fnObj('chargeInteractOf', '异种电荷相互吸引', 'steps,result,further,conclusion,keyPoint', [['result', '相互吸引']]);
fnEmpty('chargeInteractOf', '量子纠缠与超导磁悬浮', 'steps,result,further,conclusion,keyPoint', '同种电荷相互排斥');

fnObj('twoChargesOf', '两种电荷', 'statement,positive,negative,keyPoint', [['statement', '只有两种电荷']]);
fnObj('twoChargesOf', '用丝绸摩擦过的玻璃棒', 'statement,positive,negative,keyPoint', [['positive', '丝绸']]);
fnObj('twoChargesOf', '毛皮', 'statement,positive,negative,keyPoint', [['negative', '毛皮']]);
fnEmpty('twoChargesOf', '量子纠缠与超导磁悬浮', 'statement,positive,negative,keyPoint', '两种电荷');

fnObj('chargeAmountOf', '电荷量', 'define,unit,example,keyPoint', [['define', '电荷的多少'], ['unit', '库仑']]);
fnObj('chargeAmountOf', '库仑', 'define,unit,example,keyPoint', [['unit', 'C']]);
fnObj('chargeAmountOf', '元电荷', 'define,unit,example,keyPoint', [['keyPoint', '1.6×10⁻¹⁹ C']]);
fnEmpty('chargeAmountOf', '量子纠缠与超导磁悬浮', 'define,unit,example,keyPoint', '电荷的多少');

fnObj('electroscopeOf', '验电器', 'structure,principle,usage,keyPoint', [['usage', '检验物体是否带电']]);
fnObj('electroscopeOf', '金属箔张开', 'structure,principle,usage,keyPoint', [['principle', '互相排斥']]);
fnEmpty('electroscopeOf', '量子纠缠与超导磁悬浮', 'structure,principle,usage,keyPoint', '金属球');

fnObj('atomOf', '原子核', 'nucleus,electron,electronCharge,neutral,keyPoint', [['nucleus', '带正电']]);
fnObj('atomOf', '质子', 'nucleus,electron,electronCharge,neutral,keyPoint', [['neutral', '不显电性']]);
fnEmpty('atomOf', '量子纠缠与超导磁悬浮', 'nucleus,electron,electronCharge,neutral,keyPoint', '质子和中子');

fnObj('atomFigureOf', '氢原子', 'hydrogen,helium,figure,keyPoint', [['hydrogen', '1 个电子']]);
fnObj('atomFigureOf', '核式结构', 'hydrogen,helium,figure,keyPoint', [['helium', '2 个电子']]);
fnEmpty('atomFigureOf', '量子纠缠与超导磁悬浮', 'hydrogen,helium,figure,keyPoint', '氢原子和氦原子');

fnObj('frictionReasonOf', '摩擦起电的原因', 'cause,transfer,result,essence,other,keyPoint', [['cause', '束缚电子']]);
fnObj('frictionReasonOf', '原子核束缚', 'cause,transfer,result,essence,other,keyPoint', [['essence', '并不是创造了电荷']]);
fnEmpty('frictionReasonOf', '量子纠缠与超导磁悬浮', 'cause,transfer,result,essence,other,keyPoint', '束缚电子');

fnObj('staticUseOf', '静电的危害', 'harm,use1,use2,keyPoint', [['harm', '静电释放器']]);
fnObj('staticUseOf', '静电除尘', 'harm,use1,use2,keyPoint', [['keyPoint', '同一条']]);
fnEmpty('staticUseOf', '量子纠缠与超导磁悬浮', 'harm,use1,use2,keyPoint', '静电');

// 电路层十三函数
fnObj('currentDefineOf', '电荷的定向移动形成电流', 'define,analogy,carrier,condition,keyPoint', [['define', '定向移动']]);
fnObj('currentDefineOf', '电流的定义', 'define,analogy,carrier,condition,keyPoint', [['condition', '闭合的电路']]);
fnEmpty('currentDefineOf', '量子纠缠与超导磁悬浮', 'define,analogy,carrier,condition,keyPoint', '定向移动');

fnObj('currentDirOf', '电流的方向', 'rule,outside,history,keyPoint', [['rule', '正电荷定向移动的方向']]);
fnObj('currentDirOf', '电流从正极流出', 'rule,outside,history,keyPoint', [['outside', '负极']]);
fnEmpty('currentDirOf', '量子纠缠与超导磁悬浮', 'rule,outside,history,keyPoint', '正极流出');

fnObj('ledOf', '发光二极管', 'pins,conduction,property,usage,keyPoint', [['property', '单向导电性']]);
fnObj('ledOf', '长脚', 'pins,conduction,property,usage,keyPoint', [['pins', '较长']]);
fnEmpty('ledOf', '量子纠缠与超导磁悬浮', 'pins,conduction,property,usage,keyPoint', '长脚流入');

fnObj('conductorOf', '导体', 'define,examples,freeElectron,experiment,keyPoint', [['define', '容易导电']]);
fnObj('conductorOf', '自由电子', 'define,examples,freeElectron,experiment,keyPoint', [['freeElectron', '自由电子']]);
fnEmpty('conductorOf', '量子纠缠与超导磁悬浮', 'define,examples,freeElectron,experiment,keyPoint', '自由电子导电');

fnObj('insulatorOf', '绝缘体', 'define,examples,keyPoint,compare', [['define', '不容易导电']]);
fnObj('insulatorOf', '橡胶', 'define,examples,keyPoint,compare', [['compare', '没有绝对的界限']]);
fnEmpty('insulatorOf', '量子纠缠与超导磁悬浮', 'define,examples,keyPoint,compare', '不是绝对不导电');

fnObj('circuitPartsOf', '电路的组成', 'power,appliance,composition,condition,otherPower,keyPoint', [['composition', '导线']]);
fnObj('circuitPartsOf', '电源', 'power,appliance,composition,condition,otherPower,keyPoint', [['power', '提供电能']]);
fnObj('circuitPartsOf', '导线', 'power,appliance,composition,condition,otherPower,keyPoint', [['condition', '闭合']]);
fnEmpty('circuitPartsOf', '量子纠缠与超导磁悬浮', 'power,appliance,composition,condition,otherPower,keyPoint', '四部分组成');

fnObj('circuitDiagramOf', '电路图', 'why,define,essence,standard,keyPoint', [['define', '用符号表示电路连接']]);
fnObj('circuitDiagramOf', '元件符号', 'why,define,essence,standard,keyPoint', [['essence', '抽象']]);
fnEmpty('circuitDiagramOf', '量子纠缠与超导磁悬浮', 'why,define,essence,standard,keyPoint', '统一规定的符号');

fnObj('circuitStateOf', '通路', 'path,open,shortPower,shortAppliance,keyPoint', [['path', '通路']]);
fnObj('circuitStateOf', '断路', 'path,open,shortPower,shortAppliance,keyPoint', [['open', '不会有电流']]);
fnObj('circuitStateOf', '开路', 'path,open,shortPower,shortAppliance,keyPoint', [['open', '断路']]);
fnEmpty('circuitStateOf', '量子纠缠与超导磁悬浮', 'path,open,shortPower,shortAppliance,keyPoint', '三种状态');

fnObj('shortDemoOf', '短路', 'setup,operation,phenomenon,reason,keyPoint', [['phenomenon', '熄灭']]);
fnEmpty('shortDemoOf', '量子纠缠与超导磁悬浮', 'setup,operation,phenomenon,reason,keyPoint', '烧坏电源');

fnObj('seriesOf', '串联', 'define,figure,current,keyPoint', [['define', '依次相连']]);
fnEmpty('seriesOf', '量子纠缠与超导磁悬浮', 'define,figure,current,keyPoint', '一条电流路径');

fnObj('parallelOf', '并联', 'define,mainBranch,branch,figure,keyPoint', [['mainBranch', '干路']]);
fnEmpty('parallelOf', '量子纠缠与超导磁悬浮', 'define,mainBranch,branch,figure,keyPoint', '干路和支路');

fnObj('switchExpOf', '开关的位置', 'question,steps,result,safety,keyPoint', [['result', '支路开关']]);
fnObj('switchExpOf', '开关控制', 'question,steps,result,safety,keyPoint', [['safety', '确认电路连接无误']]);
fnEmpty('switchExpOf', '量子纠缠与超导磁悬浮', 'question,steps,result,safety,keyPoint', '干路开关控制全部');

fnObj('lifeCircuitOf', '生活中的电路', 'statement,home,toy,keyPoint', [['home', '并联']]);
fnObj('lifeCircuitOf', '手电筒', 'statement,home,toy,keyPoint', [['toy', '小电动机']]);
fnEmpty('lifeCircuitOf', '量子纠缠与超导磁悬浮', 'statement,home,toy,keyPoint', '有没有分支');

// 电流层九函数 + 科学家
fnObj('currentUnitOf', '电流的单位', 'symbol,unit,small,convert,example,keyPoint', [['unit', '安培']]);
fnObj('currentUnitOf', '毫安', 'symbol,unit,small,convert,example,keyPoint', [['convert', '10⁻³']]);
fnEmpty('currentUnitOf', '量子纠缠与超导磁悬浮', 'symbol,unit,small,convert,example,keyPoint', '1000 mA');

fnObj('currentTableOf', '常见的电流', 'title,source,columns,rows,note,keyPoint', [['title', '表 15.4-1']]);
fnObj('currentTableOf', '雷电', 'title,source,columns,rows,note,keyPoint', [['keyPoint', '可达']]);
fnEmpty('currentTableOf', '量子纠缠与超导磁悬浮', 'title,source,columns,rows,note,keyPoint', '2×10⁵ A');

fnObj('ammeterOf', '电流表', 'ranges,terminals,grid,division,keyPoint', [['ranges', '0~0.6 A']]);
fnObj('ammeterOf', '接线柱', 'ranges,terminals,grid,division,keyPoint', [['division', '0.02 A']]);
fnEmpty('ammeterOf', '量子纠缠与超导磁悬浮', 'ranges,terminals,grid,division,keyPoint', '30 个小格');

fnObj('ammeterConnectOf', '电流表接法', 'rule1,rule2,rule3,rule4,testTouch,keyPoint', [['rule1', '串联']]);
fnObj('ammeterConnectOf', '正接线柱', 'rule1,rule2,rule3,rule4,testTouch,keyPoint', [['rule2', '正号']]);
fnObj('ammeterConnectOf', '试触', 'rule1,rule2,rule3,rule4,testTouch,keyPoint', [['testTouch', '迅速断开']]);
fnEmpty('ammeterConnectOf', '量子纠缠与超导磁悬浮', 'rule1,rule2,rule3,rule4,testTouch,keyPoint', '正进负出');

fnObj('ammeterReadOf', '读数', 'step1,step2,step3,example,question,answer,keyPoint', [['step1', '测量范围']]);
fnObj('ammeterReadOf', '示数', 'step1,step2,step3,example,question,answer,keyPoint', [['step3', '小格']]);
fnEmpty('ammeterReadOf', '量子纠缠与超导磁悬浮', 'step1,step2,step3,example,question,answer,keyPoint', '分度值数小格');

fnObj('ammeterExpOf', '用电流表测量', 'setup,change,result,caution,keyPoint', [['result', '示数相同']]);
fnObj('ammeterExpOf', '改变电流表的位置', 'setup,change,result,caution,keyPoint', [['caution', '尽快断开']]);
fnEmpty('ammeterExpOf', '量子纠缠与超导磁悬浮', 'setup,change,result,caution,keyPoint', '示数不变');

fnObj('ecgOf', '心电图', 'statement,example,usage,keyPoint', [['statement', '生物体内也有电流']]);
fnEmpty('ecgOf', '量子纠缠与超导磁悬浮', 'statement,example,usage,keyPoint', '心脏的电活动');

fnObj('seriesCurrentOf', '串联电路中各处电流', 'idea,steps,table,conclusion,keyPoint', [['conclusion', '电流处处相等']]);
fnObj('seriesCurrentOf', '电流处处相等', 'idea,steps,table,conclusion,keyPoint', [['keyPoint', '规格不同']]);
fnEmpty('seriesCurrentOf', '量子纠缠与超导磁悬浮', 'idea,steps,table,conclusion,keyPoint', '串联电路中电流处处相等');

fnObj('parallelCurrentOf', '并联电路中干路电流', 'idea,steps,table,conclusion,keyPoint', [['conclusion', '干路中的电流等于各支路中的电流之和']]);
fnObj('parallelCurrentOf', '电流之和', 'idea,steps,table,conclusion,keyPoint', [['keyPoint', '干路']]);
fnEmpty('parallelCurrentOf', '量子纠缠与超导磁悬浮', 'idea,steps,table,conclusion,keyPoint', '干路电流等于各支路电流之和');

q4('scientistOf', '安培', '安培', [['依据', '安培'], ['要点', 'A'], ['注意', '伏特']]);
q4('scientistOf', '科学家', '安培', [['依据', '安培']]);
qe('scientistOf', '量子纠缠与超导磁悬浮', '安培');

// exerciseOf
const exOf = (q, sec, no, sub) => {
  const r = M.exerciseOf(q);
  eq(keysOf(r), '节,题号,题干,答案,要点', `exerciseOf(${q}) 五字段`);
  if (r) {
    eq(r.节, sec, `exerciseOf(${q}) 节`);
    eq(r.题号, no, `exerciseOf(${q}) 题号`);
    has(r.题干, sub, `exerciseOf(${q}) 题干`);
    str(r.答案, `exerciseOf(${q}) 答案`);
    str(r.要点, `exerciseOf(${q}) 要点`);
  }
};
exOf('15.1 第 1 题', '15.1', 1, '梳子');
exOf('15.1第2题', '15.1', 2, '丙');
exOf('15.2 第 1 题', '15.2', 1, '电风扇');
exOf('15.3 第 1 题', '15.3', 1, '路灯');
exOf('15.4 第 2 题', '15.4', 2, '图 15.4-8');
exOf('15.4 第 3 题', '15.4', 3, '图 15.4-9');
exOf('15.5 第 2 题', '15.5', 2, '图 15.5-5');
exOf('15.5 第 5 题', '15.5', 5, '图 15.5-8');
exOf('复习 第 9 题', '复习', 9, '图 15-4');
exOf('复习与提高 第 1 题', '复习', 1, '干毛巾');
eq(keysOf(M.exerciseOf('量子纠缠与超导磁悬浮')), '节,题号,题干,答案,要点,说明', 'exerciseOf 未匹配五字段加说明');
has(M.exerciseOf('15.4 第 99 题').说明, '15.1 第 1 题', 'exerciseOf 题号越界给格式提示');
has(M.exerciseOf('乱写').说明, '15.1 第 1 题', 'exerciseOf 无节号给格式提示');

// termOf / numberOf / trapOf
eq(keysOf(M.termOf('摩擦起电')), '术语,定义,要点,注意', 'termOf 四字段');
eq(M.termOf('摩擦起电').术语, '摩擦起电', 'termOf 精确命中');
eq(M.termOf('电流表').术语, '电流表', 'termOf 命中电流表');
eq(M.termOf('干路').术语, '干路', 'termOf 命中两字术语干路');
eq(M.termOf('支路').术语, '支路', 'termOf 命中两字术语支路');
eq(M.termOf('不存在的术语xyz'), null, 'termOf 未匹配返回 null');
for (const t of M.TERM_LIST) eq(M.termOf(t.术语).术语, t.术语, `termOf 全量回查 ${t.术语}`);
eq(M.numberOf('电子的电荷量').数值, '1.6×10⁻¹⁹ C', 'numberOf 命中电子电荷量');
eq(M.numberOf('手机工作时的电流').数值, '50~100 mA', 'numberOf 命中手机电流');
eq(M.numberOf('0.3 A') !== null, true, 'numberOf 可按数值反查');
eq(M.numberOf('不存在的数值xyz'), null, 'numberOf 未匹配返回 null');
for (const n of M.NUM_LIST) eq(M.numberOf(n.对象).对象, n.对象, `numberOf 全量回查 ${n.对象}`);
eq(M.trapOf('摩擦起电的实质是电子从一个物体转移到另一个物体').ok, true, 'trapOf 精确命中真命题');
eq(M.trapOf('短路就是电路断开了').ok, false, 'trapOf 精确命中假命题');
for (const t of M.TRAPS) eq(M.trapOf(t.q).q, t.q, `trapOf 自命中 ${t.q.slice(0, 12)}`);

// ================= 板块 7：TRAPS 全量校验 =================
const NQ = (q) => String(q).replace(/\s/g, '');
const seen = new Set();
for (const t of M.TRAPS) {
  eq(keysOf(t), 'q,a,why,ok', `TRAPS「${String(t.q).slice(0, 10)}」四字段`);
  ok(t.a === '对' || t.a === '错', `TRAPS「${String(t.q).slice(0, 10)}」a 只能是 对/错`);
  eq(t.ok, t.a === '对', `TRAPS「${String(t.q).slice(0, 10)}」ok 与 a 一致`);
  str(t.q, `TRAPS「${String(t.q).slice(0, 10)}」题干`);
  ok(String(t.why).length >= 6, `TRAPS「${String(t.q).slice(0, 10)}」why ≥ 6 字符`);
  ok(!String(t.q).includes("'"), `TRAPS「${String(t.q).slice(0, 10)}」题干无单引号`);
  ok(!String(t.q).includes('\\'), `TRAPS「${String(t.q).slice(0, 10)}」题干无反斜杠`);
  ok(!String(t.why).includes("'"), `TRAPS「${String(t.q).slice(0, 10)}」why 无单引号`);
  ok(!String(t.why).includes('\\'), `TRAPS「${String(t.q).slice(0, 10)}」why 无反斜杠`);
  const nq = NQ(t.q);
  ok(!seen.has(nq), `TRAPS 题干唯一「${String(t.q).slice(0, 10)}」`);
  seen.add(nq);
  const hit = M.trapOf(t.q);
  ok(hit && NQ(hit.q) === nq, `TRAPS 自命中「${String(t.q).slice(0, 10)}」`);
}
eq(M.TRAPS.length, 100, 'TRAPS 合计 100 条');
eq(M.TRAPS.filter((t) => t.ok).length, 70, 'TRAPS 对 70 条');
eq(M.TRAPS.filter((t) => !t.ok).length, 30, 'TRAPS 错 30 条');
eq(M.TRAPS_CHARGE.length + M.TRAPS_CIRCUIT.length + M.TRAPS_CURRENT.length, 100, '三组合计 100 条');
eq(M.TRAPS_CHARGE.filter((t) => t.ok).length, 24, '电荷层 24 对 10 错');
eq(M.TRAPS_CHARGE.filter((t) => !t.ok).length, 10, '电荷层 10 错');
eq(M.TRAPS_CIRCUIT.filter((t) => t.ok).length, 23, '电路层 23 对 10 错');
eq(M.TRAPS_CIRCUIT.filter((t) => !t.ok).length, 10, '电路层 10 错');
eq(M.TRAPS_CURRENT.filter((t) => t.ok).length, 23, '电流层 23 对 10 错');
eq(M.TRAPS_CURRENT.filter((t) => !t.ok).length, 10, '电流层 10 错');
eq(M.TRAPS[0].q, M.TRAPS_CHARGE[0].q, 'TRAPS 首条来自电荷组');
eq(M.TRAPS[100 - 1].q, M.TRAPS_CURRENT[33 - 1].q, 'TRAPS 末条来自电流组');

// 跨组去重（三组之间也不能重）
const seen2 = new Set();
for (const grp of [M.TRAPS_CHARGE, M.TRAPS_CIRCUIT, M.TRAPS_CURRENT]) {
  for (const t of grp) {
    const nq = NQ(t.q);
    ok(!seen2.has(nq), `三组内题干唯一「${String(t.q).slice(0, 10)}」`);
    seen2.add(nq);
  }
}
eq(seen2.size, 100, '三组去重后仍是 100 条');

// ================= 板块 8：汇总 =================
if (fails.length) {
  console.log(fails.slice(0, 60).join('\n'));
  console.log(`\n共 ${fails.length} 条失败`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
