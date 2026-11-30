// 物理 九年级全一册 第十九章 生活用电 测试层
import * as M from './phys_9_u19.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';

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

// ═════════ 板块 0：导出清单与函数类型 ═════════

const ALL = Object.keys(M);
eq(ALL.length, 78, '导出总数');
const FNS = ALL.filter((k) => typeof M[k] === 'function');
const OBJS = ALL.filter((k) => typeof M[k] !== 'function');
eq(FNS.length, 32, '函数个数');
eq(OBJS.length, 46, '非函数个数');

const COVER = [
  M.layerOf, M.overloadOf, M.shortCircuitOf, M.shockBodyOf, M.shockFactorOf, M.voltageLevelOf,
  M.shockTypeOf, M.shockRescueOf, M.highVoltageOf, M.lightningOf, M.lightningProtectOf,
  M.fuseDemoOf, M.fuseOf, M.breakerOf, M.testPenOf, M.testPenResistorOf, M.testPenTypeOf,
  M.switchPositionOf, M.socketOf, M.leakageOf, M.homePartsOf, M.branchBoxOf, M.branchExampleOf,
  M.designStepOf, M.surveyTableOf, M.branchTableOf, M.wireChoiceOf, M.safetyRuleOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 32, '覆盖率锚点 32 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO,
  M.OVERLOAD, M.SHORT_CIRCUIT, M.SHOCK_BODY, M.SHOCK_FACTORS, M.VOLTAGE_LEVELS,
  M.SHOCK_TYPES, M.SHOCK_RESCUE, M.HIGH_VOLTAGE, M.LIGHTNING, M.LIGHTNING_PROTECT,
  M.FUSE_DEMO, M.FUSE, M.BREAKER, M.TEST_PEN, M.TEST_PEN_RESISTOR, M.TEST_PEN_TYPES,
  M.SWITCH_POSITION, M.SOCKET_3HOLE, M.LEAKAGE_PROTECTOR, M.HOME_CIRCUIT_PARTS,
  M.BRANCH_BOX, M.BRANCH_EXAMPLE,
  M.DESIGN_STEPS, M.SURVEY_TABLE, M.BRANCH_TABLE, M.WIRE_CHOICE, M.SAFETY_RULES,
  M.S1_EXERCISES, M.S2_EXERCISES, M.REVIEW_EXERCISES,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_HAZARD, M.TRAPS_PROTECT, M.TRAPS_DESIGN, M.TRAPS,
];
eq(COVER_OBJ.length, 46, '对象覆盖率锚点 46 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF');

// ═════════ 板块 1：章扉页与骨架 ═════════

objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note',
  ['人教版', '九年级全一册', '第十九章', '生活用电', '19.1 安全用电', '19.2 家庭电路的基本组成', '19.3', '跨学科实践']);
eq(M.UNIT_OPENING.page_start, 127, 'UNIT_OPENING 起始书页');
eq(M.UNIT_OPENING.page_end, 146, 'UNIT_OPENING 结束书页');
eq(M.UNIT_OPENING.sections.length, 3, 'UNIT_OPENING 节数');
has(M.UNIT_OPENING.note, '三节', 'UNIT_OPENING 说明三节');
has(M.UNIT_OPENING.note, '旧版', 'UNIT_OPENING 说明与旧版差异');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note',
  ['危险从哪来', '用什么装置', '按自家的用电需求', '总功率过大', '短路', '触电', '熔断器', '空气开关', '测电笔', '保护线', '漏电保护器', '分支回路']);
eq(M.UNIT_SKELETON.sections.length, 3, 'UNIT_SKELETON 节数');
has(M.UNIT_SKELETON.note, '19.1 独立成层', 'UNIT_SKELETON 说明 19.1');
has(M.UNIT_SKELETON.note, '19.2 独立成层', 'UNIT_SKELETON 说明 19.2');
has(M.UNIT_SKELETON.note, '19.3 独立成层', 'UNIT_SKELETON 说明 19.3');
has(M.UNIT_SKELETON.note, '零件与整机', 'UNIT_SKELETON 说明 19.3 与 19.2 关系');

objOf('CONCEPT_MAP', 'center,branches,note', ['生活用电', '隐患层', '防护层', '设计层']);
eq(M.CONCEPT_MAP.branches.length, 3, 'CONCEPT_MAP 分支数');
has(M.CONCEPT_MAP.branches[0], '总功率过大', 'CONCEPT_MAP 分支0 含总功率过大');
has(M.CONCEPT_MAP.branches[0], '短路', 'CONCEPT_MAP 分支0 含短路');
has(M.CONCEPT_MAP.branches[1], '测电笔', 'CONCEPT_MAP 分支1 含测电笔');
has(M.CONCEPT_MAP.branches[1], '漏电保护器', 'CONCEPT_MAP 分支1 含漏电保护器');
has(M.CONCEPT_MAP.branches[2], '调查', 'CONCEPT_MAP 分支2 含调查');
has(M.CONCEPT_MAP.note, '诊断', 'CONCEPT_MAP 说明含诊断');

objOf('S1_INTRO', 'no,title,question,answer,moral', ['19.1', '安全用电']);
eq(M.S1_INTRO.no, '19.1', 'S1_INTRO 节号');
has(M.S1_INTRO.answer, '总功率过大', 'S1_INTRO 答案含总功率过大');
has(M.S1_INTRO.answer, '短路', 'S1_INTRO 答案含短路');
has(M.S1_INTRO.answer, '触电', 'S1_INTRO 答案含触电');
has(M.S1_INTRO.moral, '危险从哪来', 'S1_INTRO 立意');

objOf('S2_INTRO', 'no,title,question,answer,moral', ['19.2', '家庭电路的基本组成']);
eq(M.S2_INTRO.no, '19.2', 'S2_INTRO 节号');
has(M.S2_INTRO.answer, '熔断器', 'S2_INTRO 答案含熔断器');
has(M.S2_INTRO.answer, '测电笔', 'S2_INTRO 答案含测电笔');
has(M.S2_INTRO.answer, '漏电保护器', 'S2_INTRO 答案含漏电保护器');
has(M.S2_INTRO.moral, '没有万能的防护', 'S2_INTRO 立意');

objOf('S3_INTRO', 'no,title,question,answer,moral', ['19.3', '跨学科实践', '设计']);
eq(M.S3_INTRO.no, '19.3', 'S3_INTRO 节号');
has(M.S3_INTRO.answer, '分支回路', 'S3_INTRO 答案含分支回路');
has(M.S3_INTRO.answer, '调查', 'S3_INTRO 答案含调查');
has(M.S3_INTRO.moral, '需求', 'S3_INTRO 立意');

// ═════════ 板块 2：隐患层 10 对象 ═════════

objOf('OVERLOAD', 'define,formula,why,examples,result,note',
  ['并联', '220 V', 'P = UI', 'I = P / U', '总功率', '线路故障', '火灾']);
arr(M.OVERLOAD.examples, 'OVERLOAD.examples');
ok(M.OVERLOAD.examples.length >= 2, 'OVERLOAD.examples 至少 2 条');
has(M.OVERLOAD.formula, 'U = 220 V 一定', 'OVERLOAD.formula 含电压一定');
has(M.OVERLOAD.why, '随着用电器数量的增加而变大', 'OVERLOAD.why 含数量增加');
has(M.OVERLOAD.note, '之和', 'OVERLOAD.note 说明看的是功率之和');

objOf('SHORT_CIRCUIT', 'define,causes,result,difference,note',
  ['相线和中性线', '不经过用电器', '绝缘皮', '进水', '大量的热', '火灾']);
arr(M.SHORT_CIRCUIT.causes, 'SHORT_CIRCUIT.causes');
eq(M.SHORT_CIRCUIT.causes.length, 4, 'SHORT_CIRCUIT 成因 4 条');
has(M.SHORT_CIRCUIT.causes[0], '改装电路', 'SHORT_CIRCUIT 成因0');
has(M.SHORT_CIRCUIT.causes[3], '进水', 'SHORT_CIRCUIT 成因3');
has(M.SHORT_CIRCUIT.difference, '几乎没有电阻', 'SHORT_CIRCUIT.difference 含几乎没有电阻');
has(M.SHORT_CIRCUIT.note, '直接通路', 'SHORT_CIRCUIT.note 说明判据');

objOf('SHOCK_BODY', 'body,resistance,wet,condition,note',
  ['人体是导体', '10³ ~ 10⁵ Ω', '潮湿', '闭合电路']);
has(M.SHOCK_BODY.resistance, '干燥', 'SHOCK_BODY.resistance 说明干燥前提');
has(M.SHOCK_BODY.wet, '大幅降低', 'SHOCK_BODY.wet 含大幅降低');
has(M.SHOCK_BODY.note, '两个数量级', 'SHOCK_BODY.note 说明数量级');

objOf('SHOCK_FACTORS', 'current,duration,voltage,lowVoltage,note',
  ['电流的大小', '持续时间', '电压越高', '1.5 V']);
has(M.SHOCK_FACTORS.note, '真正伤人的是电流', 'SHOCK_FACTORS.note 含真正伤人的是电流');

objOf('VOLTAGE_LEVELS', 'home,industry,transmission,safe,note',
  ['220 V', '380 V', '10 ~ 1 100 kV', '安全范围']);
has(M.VOLTAGE_LEVELS.transmission, 'kV', 'VOLTAGE_LEVELS 输电线路单位是 kV');
has(M.VOLTAGE_LEVELS.note, '1 100 kV = 1.1×10⁶ V', 'VOLTAGE_LEVELS.note 含换算');

objOf('SHOCK_TYPES', 'low1,low2,common,note',
  ['相线', '中性线', '大地', '闭合电路']);
has(M.SHOCK_TYPES.low1, '图 19.1-5 甲', 'SHOCK_TYPES.low1 标注图甲');
has(M.SHOCK_TYPES.low2, '图 19.1-5 乙', 'SHOCK_TYPES.low2 标注图乙');
has(M.SHOCK_TYPES.common, '闭合电路的一部分', 'SHOCK_TYPES.common 含闭合电路的一部分');
has(M.SHOCK_TYPES.note, '绝缘', 'SHOCK_TYPES.note 提到绝缘');

objOf('SHOCK_RESCUE', 'forbidden,action,after,why,note',
  ['千万不要用手去拉', '切断电源', '急救', '医务人员']);
has(M.SHOCK_RESCUE.why, '施救者', 'SHOCK_RESCUE.why 含施救者');
has(M.SHOCK_RESCUE.note, '先断电', 'SHOCK_RESCUE.note 含先断电');

objOf('HIGH_VOLTAGE', 'arc,step,avoid,escape,note',
  ['电弧触电', '跨步电压', '高压带电体', '单脚跳']);
has(M.HIGH_VOLTAGE.step, '一条腿', 'HIGH_VOLTAGE.step 含一条腿');
has(M.HIGH_VOLTAGE.escape, '双脚并拢', 'HIGH_VOLTAGE.escape 含双脚并拢');
has(M.HIGH_VOLTAGE.note, '不需要直接接触', 'HIGH_VOLTAGE.note 说明不需要直接接触');

objOf('LIGHTNING', 'nature,voltage,current,harm,note',
  ['放电现象', '几亿伏', '二十万安', '人体']);
has(M.LIGHTNING.note, '18.2', 'LIGHTNING.note 关联第十八章雷电题');

objOf('LIGHTNING_PROTECT', 'principle,rod,tower,outdoor,note',
  ['低电阻的通道', '避雷针', '金属线', '雷电天气']);
has(M.LIGHTNING_PROTECT.tower, '最上面的两条导线', 'LIGHTNING_PROTECT.tower 含最上面的两条导线');
has(M.LIGHTNING_PROTECT.outdoor, '大树下', 'LIGHTNING_PROTECT.outdoor 含大树下');
has(M.LIGHTNING_PROTECT.note, '两条路', 'LIGHTNING_PROTECT.note 含两条路');

// ═════════ 板块 3：防护层 12 对象 ═════════

objOf('FUSE_DEMO', 'title,setup,steps,phenomenon,conclusion,note',
  ['铅锑合金丝', '铜丝', '滑动变阻器', '熔断']);
has(M.FUSE_DEMO.title, '金属丝会熔断吗', 'FUSE_DEMO 标题');
has(M.FUSE_DEMO.setup, 'A、B', 'FUSE_DEMO 装置含 A、B');
has(M.FUSE_DEMO.setup, 'C、D', 'FUSE_DEMO 装置含 C、D');
has(M.FUSE_DEMO.conclusion, '电阻比铜丝大得多', 'FUSE_DEMO 结论含电阻大');
has(M.FUSE_DEMO.conclusion, '熔点比铜丝低得多', 'FUSE_DEMO 结论含熔点低');
has(M.FUSE_DEMO.note, '两个差别', 'FUSE_DEMO.note 含两个差别');

objOf('FUSE', 'material,rated,normal,fusing,application,note',
  ['铅锑合金', '保险丝', '额定电流', '熔断电流', '高低压配电系统']);
has(M.FUSE.fusing, '达到或超过熔断电流', 'FUSE.fusing 含达到或超过熔断电流');
has(M.FUSE.note, '不能选得太小', 'FUSE.note 含选型两端');

objOf('BREAKER', 'name,where,action,reset,compare,note',
  ['低压断路器', '空气开关', '跳闸', '自动断开']);
has(M.BREAKER.compare, '必须换新的保险丝', 'BREAKER.compare 与保险丝对比');
has(M.BREAKER.note, '跳闸只是结果', 'BREAKER.note 含跳闸只是结果');

objOf('TEST_PEN', 'structure,principle,steps,live,neutral,note',
  ['笔尖', '电阻器', '氖管', '弹簧', '金属笔卡', '稀薄的氖气']);
has(M.TEST_PEN.steps, '手指按住金属笔卡', 'TEST_PEN.steps 含手指按住金属笔卡');
has(M.TEST_PEN.steps, '不能碰到笔尖', 'TEST_PEN.steps 含不能碰到笔尖');
has(M.TEST_PEN.live, '流入大地', 'TEST_PEN.live 含流入大地');
has(M.TEST_PEN.neutral, '不会发光', 'TEST_PEN.neutral 含不会发光');

objOf('TEST_PEN_RESISTOR', 'value,why,effect,calc,note',
  ['一百万欧姆', '电阻很大', '没有感觉']);
has(M.TEST_PEN_RESISTOR.calc, '2.2×10⁻⁴ A', 'TEST_PEN_RESISTOR.calc 含电流值');
has(M.TEST_PEN_RESISTOR.note, '唯一原因', 'TEST_PEN_RESISTOR.note 含唯一原因');

objOf('TEST_PEN_TYPES', 'screwdriver,led,other,caution,note',
  ['螺丝刀', '金属帽', 'LED', '数显', '外壳是否带电']);
has(M.TEST_PEN_TYPES.caution, '不可接触笔尖', 'TEST_PEN_TYPES.caution 含不可接触笔尖');

objOf('SWITCH_POSITION', 'twoWays,correct,why,wrong,note',
  ['相线', '中性线', '开关', '灯座']);
has(M.SWITCH_POSITION.correct, '相线和电灯之间', 'SWITCH_POSITION.correct 含相线和电灯之间');
has(M.SWITCH_POSITION.why, '断开开关后', 'SWITCH_POSITION.why 含断开开关后');
has(M.SWITCH_POSITION.note, '断开开关后', 'SWITCH_POSITION.note 含判断标准');

objOf('SOCKET_3HOLE', 'holes,plug,effect,longer,note',
  ['三孔插座', '保护线', 'PE', '地线', '三脚插头', '金属外壳']);
has(M.SOCKET_3HOLE.longer, '比另外两脚长', 'SOCKET_3HOLE.longer 含比另外两脚长');
has(M.SOCKET_3HOLE.note, '不能接反', 'SOCKET_3HOLE.note 含不能接反');

objOf('LEAKAGE_PROTECTOR', 'what,action,case1,case2,note',
  ['漏电保护器', '断路器', '切断电路']);
has(M.LEAKAGE_PROTECTOR.case1, '保护线', 'LEAKAGE_PROTECTOR.case1 含保护线');
has(M.LEAKAGE_PROTECTOR.case2, '流入大地', 'LEAKAGE_PROTECTOR.case2 含流入大地');
has(M.LEAKAGE_PROTECTOR.note, '导走', 'LEAKAGE_PROTECTOR.note 含导走');

objOf('HOME_CIRCUIT_PARTS', 'parts,order,meter,mainSwitch,voltage,note',
  ['进户线', '电能表', '总开关', '插座', '用电器', '导线']);
arr(M.HOME_CIRCUIT_PARTS.parts, 'HOME_CIRCUIT_PARTS.parts');
eq(M.HOME_CIRCUIT_PARTS.parts.length, 6, 'HOME_CIRCUIT_PARTS 6 项');
has(M.HOME_CIRCUIT_PARTS.order, '首先接到电能表', 'HOME_CIRCUIT_PARTS.order 含首先接到电能表');
has(M.HOME_CIRCUIT_PARTS.mainSwitch, '室内全部电路与外面的输电线分离', 'HOME_CIRCUIT_PARTS.mainSwitch 含分离');
has(M.HOME_CIRCUIT_PARTS.voltage, '相线', 'HOME_CIRCUIT_PARTS.voltage 含相线');
has(M.HOME_CIRCUIT_PARTS.voltage, '中性线', 'HOME_CIRCUIT_PARTS.voltage 含中性线');

objOf('BRANCH_BOX', 'what,how,benefit,note',
  ['配电箱', '分支回路', '互不影响']);
has(M.BRANCH_BOX.note, '隔离故障', 'BRANCH_BOX.note 含隔离故障');

objOf('BRANCH_EXAMPLE', 'count,detail,switch,effect,more,note',
  ['三条分支回路', '照明', '插座', '空调', '空气开关', '漏电保护器']);
has(M.BRANCH_EXAMPLE.detail, '用电时间较长', 'BRANCH_EXAMPLE.detail 含用电时间较长');
has(M.BRANCH_EXAMPLE.effect, '不会受到影响', 'BRANCH_EXAMPLE.effect 含不会受到影响');
has(M.BRANCH_EXAMPLE.note, '不是房间数量', 'BRANCH_EXAMPLE.note 含不是房间数量');

// ═════════ 板块 4：设计层 5 对象 ═════════

objOf('DESIGN_STEPS', 'step1,step2,step3,factors,tip,note',
  ['调查', '分支回路', '选型', '铭牌']);
has(M.DESIGN_STEPS.step1, '功率', 'DESIGN_STEPS.step1 含功率');
has(M.DESIGN_STEPS.step3, '相互匹配', 'DESIGN_STEPS.step3 含相互匹配');
has(M.DESIGN_STEPS.tip, '独立的分支回路', 'DESIGN_STEPS.tip 含独立的分支回路');
has(M.DESIGN_STEPS.note, '不能跳', 'DESIGN_STEPS.note 含不能跳');

objOf('SURVEY_TABLE', 'title,columns,rows,note',
  ['表 19.3-1', '家用电器', '功率', '数量', '洗衣机', '电冰箱']);
arr(M.SURVEY_TABLE.columns, 'SURVEY_TABLE.columns');
eq(M.SURVEY_TABLE.columns.length, 3, 'SURVEY_TABLE 3 列');
eq(M.SURVEY_TABLE.columns.join(','), '家用电器,功率/kW,数量', 'SURVEY_TABLE 列名');
has(M.SURVEY_TABLE.note, 'kW', 'SURVEY_TABLE.note 含 kW');

objOf('BRANCH_TABLE', 'title,columns,rows,note',
  ['表 19.3-2', '分支回路', '用电器及数量', '总功率', '照明', '空调']);
arr(M.BRANCH_TABLE.rows, 'BRANCH_TABLE.rows');
eq(M.BRANCH_TABLE.rows.length, 4, 'BRANCH_TABLE 4 行');
has(M.BRANCH_TABLE.note, '留白', 'BRANCH_TABLE.note 含留白');

objOf('WIRE_CHOICE', 'rule,thicker,notBest,other,note',
  ['横截面积', '安全电流', '导线', '成本']);
has(M.WIRE_CHOICE.notBest, '不是横截面积越大越好', 'WIRE_CHOICE.notBest 含不是越大越好');
has(M.WIRE_CHOICE.note, '安全载流量', 'WIRE_CHOICE.note 含安全载流量');
has(M.WIRE_CHOICE.note, '19.1', 'WIRE_CHOICE.note 关联 19.1 练习');

objOf('SAFETY_RULES', 'rules,idea,note', ['大功率用电器', '低压带电体', '高压带电体', '绝缘层', '使用寿命']);
arr(M.SAFETY_RULES.rules, 'SAFETY_RULES.rules');
eq(M.SAFETY_RULES.rules.length, 5, 'SAFETY_RULES 5 条');
has(M.SAFETY_RULES.rules[0], '不同时使用', 'SAFETY_RULES 第1条');
has(M.SAFETY_RULES.rules[1], '不靠近高压带电体', 'SAFETY_RULES 第2条');
has(M.SAFETY_RULES.rules[2], '断开电源开关', 'SAFETY_RULES 第3条');
has(M.SAFETY_RULES.rules[3], '不弄湿', 'SAFETY_RULES 第4条');
has(M.SAFETY_RULES.rules[4], '及时更换', 'SAFETY_RULES 第5条');
has(M.SAFETY_RULES.idea, '安全用电意识', 'SAFETY_RULES.idea 含安全用电意识');
has(M.SAFETY_RULES.note, '浓缩', 'SAFETY_RULES.note 含浓缩');

// ═════════ 板块 5：习题 3 组 19 题 ═════════

const checkEx = (list, tag, expectLen) => {
  arr(list, tag + ' 非空');
  eq(list.length, expectLen, tag + ' 题数');
  const seen = new Set();
  for (const e of list) {
    eq(keysOf(e), EXK, tag + '-' + e.no + ' 字段');
    ok(typeof e.no === 'number', tag + '-' + e.no + ' no 是数字');
    ok(!seen.has(e.no), tag + ' 题号重复 ' + e.no);
    seen.add(e.no);
    nonEmpty(e.question, tag + '-' + e.no + ' question');
    nonEmpty(e.answer, tag + '-' + e.no + ' answer');
    nonEmpty(e.keyPoint, tag + '-' + e.no + ' keyPoint');
    ok(e.question.trim().length === e.question.length, tag + '-' + e.no + ' question 首尾空白');
    ok(e.answer.trim().length === e.answer.length, tag + '-' + e.no + ' answer 首尾空白');
    ok(e.keyPoint.trim().length === e.keyPoint.length, tag + '-' + e.no + ' keyPoint 首尾空白');
  }
  for (let i = 0; i < expectLen; i++) ok(seen.has(i + 1), tag + ' 缺题号 ' + (i + 1));
};

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 6);
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 6);
checkEx(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES', 7);

const S1 = (n) => M.S1_EXERCISES.find((e) => e.no === n);
has(S1(1).answer, '总功率过大', '19.1-1 答案含总功率过大');
has(S1(1).answer, '短路', '19.1-1 答案含短路');
has(S1(1).answer, '金属线', '19.1-1 答案含金属线');
has(S1(2).answer, '额定功率', '19.1-2 答案含额定功率');
has(S1(3).answer, '50 A', '19.1-3 答案含 50 A');
has(S1(3).answer, '10 mm²', '19.1-3 答案选 10 mm²');
has(S1(3).answer, '47 A', '19.1-3 答案提到 47 A');
has(S1(4).answer, '接触电阻', '19.1-4 答案含接触电阻');
has(S1(5).answer, '闭合电路的一部分', '19.1-5 答案含闭合电路的一部分');
has(S1(6).answer, '不靠近高压带电体', '19.1-6 答案含不靠近高压带电体');

const S2 = (n) => M.S2_EXERCISES.find((e) => e.no === n);
has(S2(1).answer, 'I²Rt', '19.2-1 答案含 I²Rt');
has(S2(1).answer, '熔点', '19.2-1 答案含熔点');
has(S2(2).answer, '塑料笔杆', '19.2-2 答案含塑料笔杆');
has(S2(2).answer, '金属笔卡', '19.2-2 答案含金属笔卡');
has(S2(2).answer, '相线', '19.2-2 答案含相线');
has(S2(3).answer, '2.2×10⁻⁴ A', '19.2-3 答案含 2.2×10⁻⁴ A');
has(S2(3).answer, '10⁴ Ω', '19.2-3 答案含人体电阻 10⁴ Ω');
has(S2(3).answer, '500', '19.2-3 答案含 500');
has(S2(4).answer, '开关', '19.2-4 答案含开关');
has(S2(4).answer, '保护线', '19.2-4 答案含保护线');
has(S2(5).answer, '灯座', '19.2-5 答案含灯座');
has(S2(6).answer, '更长', '19.2-6 答案含更长');

const RV = (n) => M.REVIEW_EXERCISES.find((e) => e.no === n);
has(RV(1).answer, '并联', '复习-1 答案含并联');
has(RV(1).answer, '干路', '复习-1 答案含干路');
has(RV(2).answer, '乙同学', '复习-2 答案含乙同学');
has(RV(2).answer, '中性线', '复习-2 答案含中性线');
has(RV(3).answer, '短路', '复习-3 答案含短路');
has(RV(3).answer, '总功率过大', '复习-3 答案含总功率过大');
has(RV(3).answer, '不会导致跳闸', '复习-3 答案说明接触不良不跳闸');
has(RV(4).answer, '构成闭合电路', '复习-4 答案含构成闭合电路');
has(RV(5).answer, '切断电源', '复习-5 答案含切断电源');
has(RV(5).answer, '干粉', '复习-5 答案含干粉');
has(RV(6).answer, '6 Ω', '复习-6 答案含 6 Ω');
has(RV(6).answer, '0.4 Ω', '复习-6 答案含 0.4 Ω');
has(RV(6).answer, '15 km', '复习-6 答案含 15 km');
has(RV(6).answer, '1.5×10⁴ m', '复习-6 答案含 1.5×10⁴ m');
has(RV(7).answer, '开放', '复习-7 答案标注开放题');

// ═════════ 板块 6：查询函数 ═════════

fnNull('layerOf');
fnNull('overloadOf');
fnNull('shortCircuitOf');
fnNull('shockBodyOf');
fnNull('shockFactorOf');
fnNull('voltageLevelOf');
fnNull('shockTypeOf');
fnNull('shockRescueOf');
fnNull('highVoltageOf');
fnNull('lightningOf');
fnNull('lightningProtectOf');
fnNull('fuseDemoOf');
fnNull('fuseOf');
fnNull('breakerOf');
fnNull('testPenOf');
fnNull('testPenResistorOf');
fnNull('testPenTypeOf');
fnNull('switchPositionOf');
fnNull('socketOf');
fnNull('leakageOf');
fnNull('homePartsOf');
fnNull('branchBoxOf');
fnNull('branchExampleOf');
fnNull('designStepOf');
fnNull('surveyTableOf');
fnNull('branchTableOf');
fnNull('wireChoiceOf');
fnNull('safetyRuleOf');
fnNull('exerciseOf');
fnNull('termOf');
fnNull('numberOf');
fnNull('trapOf');

// layerOf
lf('总功率过大', '隐患层', ['I = P/U', '短路', '触电']);
lf('短路', '隐患层', ['相线与中性线', '总功率过大']);
lf('人体电阻', '隐患层', ['闭合电路的一部分', '总功率过大']);
lf('跨步电压', '隐患层', ['触电', '只诊断危险']);
lf('雷电', '隐患层', ['危险从哪来', '短路']);
lf('家庭电路的电压', '隐患层', ['危险从哪来', 'I = P/U']);
lf('保险丝', '防护层', ['熔断器', '空气开关', '测电笔', '漏电保护器', '分支回路']);
lf('空气开关', '防护层', ['熔断器']);
lf('测电笔', '防护层', ['熔断器']);
lf('测电笔里的电阻器', '防护层', ['熔断器']);
lf('三孔插座', '防护层', ['保护线', '漏电保护器']);
lf('漏电保护器', '防护层', ['保护线']);
lf('分支回路', '防护层', ['熔断器']);
lf('导线横截面积怎么选', '设计层', ['调查', '选型', '相互匹配']);
lf('安全用电原则', '设计层', ['调查', '分支回路']);
lf('怎么设计家庭电路', '设计层', ['调查', '选型']);
lf('安全载流量', '设计层', ['调查']);
lfe('量子纠缠与暗物质', '总功率过大');

// 对象函数正向 + EMPTY
fnObj('overloadOf', '总功率过大', 'define,formula,why,examples,result,note', ['I = P / U', '总功率']);
fnObj('overloadOf', '为什么同时用很多用电器电流会变大', 'define,formula,why,examples,result,note', ['并联']);
fnEmpty('overloadOf', '量子纠缠与暗物质', 'define,formula,why,examples,result,note', '总功率');

fnObj('shortCircuitOf', '短路', 'define,causes,result,difference,note', ['相线和中性线', '绝缘皮']);
fnObj('shortCircuitOf', '短路的原因有哪些', 'define,causes,result,difference,note', ['进水']);
fnEmpty('shortCircuitOf', '量子纠缠与暗物质', 'define,causes,result,difference,note', '短路');

fnObj('shockBodyOf', '人体是导体吗', 'body,resistance,wet,condition,note', ['10³ ~ 10⁵ Ω']);
fnObj('shockBodyOf', '皮肤电阻多大', 'body,resistance,wet,condition,note', ['潮湿']);
fnEmpty('shockBodyOf', '量子纠缠与暗物质', 'body,resistance,wet,condition,note', '人体');

fnObj('shockFactorOf', '触电伤害程度与什么有关', 'current,duration,voltage,lowVoltage,note', ['持续时间']);
fnObj('shockFactorOf', '为什么干电池不伤人', 'current,duration,voltage,lowVoltage,note', ['1.5 V']);
fnEmpty('shockFactorOf', '量子纠缠与暗物质', 'current,duration,voltage,lowVoltage,note', '伤害程度');

fnObj('voltageLevelOf', '家庭电路的电压是多少', 'home,industry,transmission,safe,note', ['220 V']);
fnObj('voltageLevelOf', '输电线路电压', 'home,industry,transmission,safe,note', ['1 100 kV']);
fnEmpty('voltageLevelOf', '量子纠缠与暗物质', 'home,industry,transmission,safe,note', '家庭电路电压');

fnObj('shockTypeOf', '低压触电有几种', 'low1,low2,common,note', ['图 19.1-5']);
fnObj('shockTypeOf', '一手相线一手中性线', 'low1,low2,common,note', ['闭合电路']);
fnEmpty('shockTypeOf', '量子纠缠与暗物质', 'low1,low2,common,note', '低压触电');

fnObj('shockRescueOf', '有人触电怎么办', 'forbidden,action,after,why,note', ['切断电源']);
fnObj('shockRescueOf', '为什么不能拉触电的人', 'forbidden,action,after,why,note', ['施救者']);
fnEmpty('shockRescueOf', '量子纠缠与暗物质', 'forbidden,action,after,why,note', '触电');

fnObj('highVoltageOf', '跨步电压', 'arc,step,avoid,escape,note', ['一条腿']);
fnObj('highVoltageOf', '电弧触电是什么', 'arc,step,avoid,escape,note', ['电场']);
fnEmpty('highVoltageOf', '量子纠缠与暗物质', 'arc,step,avoid,escape,note', '高压触电');

fnObj('lightningOf', '雷电是什么', 'nature,voltage,current,harm,note', ['放电现象']);
fnObj('lightningOf', '打雷', 'nature,voltage,current,harm,note', ['几亿伏']);
fnEmpty('lightningOf', '量子纠缠与暗物质', 'nature,voltage,current,harm,note', '雷电');

fnObj('lightningProtectOf', '避雷针的原理', 'principle,rod,tower,outdoor,note', ['低电阻的通道']);
fnObj('lightningProtectOf', '雷雨天能打伞吗', 'principle,rod,tower,outdoor,note', ['大树下']);
fnEmpty('lightningProtectOf', '量子纠缠与暗物质', 'principle,rod,tower,outdoor,note', '防雷');

fnObj('fuseDemoOf', '铅锑合金丝为什么熔断', 'title,setup,steps,phenomenon,conclusion,note', ['铜丝']);
fnObj('fuseDemoOf', '铜丝为什么不熔断', 'title,setup,steps,phenomenon,conclusion,note', ['熔点']);
fnEmpty('fuseDemoOf', '量子纠缠与暗物质', 'title,setup,steps,phenomenon,conclusion,note', '铅锑合金丝');

fnObj('fuseOf', '保险丝', 'material,rated,normal,fusing,application,note', ['熔断电流']);
fnObj('fuseOf', '额定电流和熔断电流', 'material,rated,normal,fusing,application,note', ['熔断器']);
fnEmpty('fuseOf', '量子纠缠与暗物质', 'material,rated,normal,fusing,application,note', '保险丝');

fnObj('breakerOf', '空气开关', 'name,where,action,reset,compare,note', ['跳闸']);
fnObj('breakerOf', '跳闸了怎么办', 'name,where,action,reset,compare,note', ['低压断路器']);
fnEmpty('breakerOf', '量子纠缠与暗物质', 'name,where,action,reset,compare,note', '空气开关');

fnObj('testPenOf', '测电笔怎么用', 'structure,principle,steps,live,neutral,note', ['金属笔卡']);
fnObj('testPenOf', '氖管为什么会亮', 'structure,principle,steps,live,neutral,note', ['氖气']);
fnEmpty('testPenOf', '量子纠缠与暗物质', 'structure,principle,steps,live,neutral,note', '测电笔');

fnObj('testPenResistorOf', '测电笔里的电阻器有多大', 'value,why,effect,calc,note', ['一百万欧姆']);
fnObj('testPenResistorOf', '测电笔为什么不伤人', 'value,why,effect,calc,note', ['没有感觉']);
fnEmpty('testPenResistorOf', '量子纠缠与暗物质', 'value,why,effect,calc,note', '电阻器');

fnObj('testPenTypeOf', '螺丝刀式测电笔', 'screwdriver,led,other,caution,note', ['金属帽']);
fnObj('testPenTypeOf', '数显测电笔', 'screwdriver,led,other,caution,note', ['LED']);
fnEmpty('testPenTypeOf', '量子纠缠与暗物质', 'screwdriver,led,other,caution,note', '测电笔');

fnObj('switchPositionOf', '开关接在相线还是中性线', 'twoWays,correct,why,wrong,note', ['相线和电灯之间']);
fnObj('switchPositionOf', '灯座为什么会带电', 'twoWays,correct,why,wrong,note', ['断开开关']);
fnEmpty('switchPositionOf', '量子纠缠与暗物质', 'twoWays,correct,why,wrong,note', '开关');

fnObj('socketOf', '三孔插座第三个孔接什么', 'holes,plug,effect,longer,note', ['保护线']);
fnObj('socketOf', '三脚插头哪一脚接外壳', 'holes,plug,effect,longer,note', ['金属外壳']);
fnEmpty('socketOf', '量子纠缠与暗物质', 'holes,plug,effect,longer,note', '三孔插座');

fnObj('leakageOf', '漏电保护器', 'what,action,case1,case2,note', ['切断电路']);
fnObj('leakageOf', '漏电怎么办', 'what,action,case1,case2,note', ['断路器']);
fnEmpty('leakageOf', '量子纠缠与暗物质', 'what,action,case1,case2,note', '漏电保护器');

fnObj('homePartsOf', '家庭电路由哪几部分组成', 'parts,order,meter,mainSwitch,voltage,note', ['进户线', '电能表']);
fnObj('homePartsOf', '电能表和总开关谁在前', 'parts,order,meter,mainSwitch,voltage,note', ['首先接到电能表']);
fnEmpty('homePartsOf', '量子纠缠与暗物质', 'parts,order,meter,mainSwitch,voltage,note', '家庭电路由哪几部分组成');

fnObj('branchBoxOf', '配电箱', 'what,how,benefit,note', ['分支回路']);
fnObj('branchBoxOf', '分支回路有什么好处', 'what,how,benefit,note', ['互不影响']);
fnEmpty('branchBoxOf', '量子纠缠与暗物质', 'what,how,benefit,note', '配电箱');

fnObj('branchExampleOf', '三条分支回路', 'count,detail,switch,effect,more,note', ['空调']);
fnObj('branchExampleOf', '为什么空调要单独一条回路', 'count,detail,switch,effect,more,note', ['用电时间较长']);
fnEmpty('branchExampleOf', '量子纠缠与暗物质', 'count,detail,switch,effect,more,note', '19.2-11');

fnObj('designStepOf', '设计家庭电路的步骤', 'step1,step2,step3,factors,tip,note', ['调查', '选型']);
fnObj('designStepOf', '设计要考虑哪些因素', 'step1,step2,step3,factors,tip,note', ['分支回路']);
fnEmpty('designStepOf', '量子纠缠与暗物质', 'step1,step2,step3,factors,tip,note', '设计');

fnObj('surveyTableOf', '用电器调查细目表', 'title,columns,rows,note', ['家用电器']);
fnObj('surveyTableOf', '表 19.3-1', 'title,columns,rows,note', ['功率/kW']);
fnEmpty('surveyTableOf', '量子纠缠与暗物质', 'title,columns,rows,note', '调查细目表');

fnObj('branchTableOf', '表 19.3-2', 'title,columns,rows,note', ['分支回路', '总功率']);
fnObj('branchTableOf', '分支回路设计示例', 'title,columns,rows,note', ['空调分支回路']);
fnEmpty('branchTableOf', '量子纠缠与暗物质', 'title,columns,rows,note', '分支回路设计示例');

fnObj('wireChoiceOf', '导线怎么选', 'rule,thicker,notBest,other,note', ['横截面积']);
fnObj('wireChoiceOf', '横截面积越大越好吗', 'rule,thicker,notBest,other,note', ['不是横截面积越大越好']);
fnEmpty('wireChoiceOf', '量子纠缠与暗物质', 'rule,thicker,notBest,other,note', '导线');

fnObj('safetyRuleOf', '安全用电原则', 'rules,idea,note', ['大功率用电器']);
fnObj('safetyRuleOf', '日常生活怎么安全用电', 'rules,idea,note', ['安全用电意识']);
fnEmpty('safetyRuleOf', '量子纠缠与暗物质', 'rules,idea,note', '安全用电原则');

// exerciseOf
eq(M.exerciseOf('19.1-1').no, 1, 'exerciseOf 19.1-1');
eq(M.exerciseOf('19.1-6').no, 6, 'exerciseOf 19.1-6');
eq(M.exerciseOf('19.2-3').no, 3, 'exerciseOf 19.2-3');
eq(M.exerciseOf('19.2-6').no, 6, 'exerciseOf 19.2-6');
eq(M.exerciseOf('复习-7').no, 7, 'exerciseOf 复习-7');
eq(M.exerciseOf('19.16').no, 6, 'exerciseOf 无横线 19.16');
eq(M.exerciseOf('复习7').no, 7, 'exerciseOf 无横线 复习7');
eq(keysOf(M.exerciseOf('19.1-1')), EXK, 'exerciseOf 返回字段');
fnEmpty('exerciseOf', '19.1-99', 'no,question,answer,keyPoint', '19.1-3');
fnEmpty('exerciseOf', '19.3-1', 'no,question,answer,keyPoint', '19.1-3');
fnEmpty('exerciseOf', '量子纠缠与暗物质', 'no,question,answer,keyPoint', '复习-8');
eq(M.exerciseOf('电焊机').no, 3, 'exerciseOf 关键词命中 19.1-3');
has(M.exerciseOf('电焊机').question, '电焊机', 'exerciseOf 关键词命中题干');
eq(M.exerciseOf('接线板').no, 2, 'exerciseOf 关键词先命中 19.1-2');

// termOf 全量
for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  ok(r != null, 'termOf(' + t['术语'] + ') 非空');
  if (r) eq(keysOf(r), TK, 'termOf(' + t['术语'] + ') 字段');
  if (r) eq(r['术语'], t['术语'], 'termOf(' + t['术语'] + ') 命中');
}
eq(M.TERM_LIST.length, 37, 'TERM_LIST 条数');
eq(M.termOf('相线')['术语'], '相线', 'termOf 相线');
eq(M.termOf('中性线')['术语'], '中性线', 'termOf 中性线');
eq(M.termOf('保护线')['术语'], '保护线', 'termOf 保护线');
eq(M.termOf('漏电保护器')['术语'], '漏电保护器', 'termOf 漏电保护器');
eq(M.termOf('量子纠缠与暗物质'), null, 'termOf 未匹配 null');
for (const t of M.TERM_LIST) { nonEmpty(t['定义'], 'TERM ' + t['术语'] + ' 定义'); nonEmpty(t['要点'], 'TERM ' + t['术语'] + ' 要点'); nonEmpty(t['注意'], 'TERM ' + t['术语'] + ' 注意'); }

// numberOf 全量
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  ok(r != null, 'numberOf(' + n.对象 + ') 非空');
  if (r) eq(keysOf(r), NK, 'numberOf(' + n.对象 + ') 字段');
  if (r) eq(r.对象, n.对象, 'numberOf(' + n.对象 + ') 命中');
  const r2 = M.numberOf(n.数值);
  ok(r2 != null, 'numberOf 数值自命中 ' + n.数值);
}
eq(M.NUM_LIST.length, 45, 'NUM_LIST 条数');
eq(M.numberOf('家庭电路的电压')['数值'], '220 V', 'numberOf 家庭电路的电压');
eq(M.numberOf('220 V')['对象'], '家庭电路的电压', 'numberOf 220 V 反查');
eq(M.numberOf('量子纠缠与暗物质'), null, 'numberOf 未匹配 null');
for (const n of M.NUM_LIST) { nonEmpty(n.含义, 'NUM ' + n.对象 + ' 含义'); nonEmpty(n.注意, 'NUM ' + n.对象 + ' 注意'); }

// ═════════ 板块 7：TRAPS 全量校验 ═════════

const checkTrap = (t, tag) => {
  eq(keysOf(t), TPK, tag + ' 字段集');
  ok(t.a === '对' || t.a === '错', tag + ' a 只能是 对/错');
  ok(typeof t.why === 'string' && t.why.length >= 6, tag + ' why 少于 6 字符');
  eq(t.ok, t.a === '对', tag + ' ok 与 a 不一致');
  ok(typeof t.q === 'string' && t.q.length > 4, tag + ' 题干过短');
  ok(!t.q.includes("'") && !t.q.includes('\\'), tag + ' 题干含单引号或反斜杠');
  ok(!t.why.includes("'") && !t.why.includes('\\'), tag + ' why 含单引号或反斜杠');
  ok(t.q.endsWith('。'), tag + ' 题干未以句号结尾');
  ok(typeof t.ok === 'boolean', tag + ' ok 不是布尔');
  ok(t.q.trim().length === t.q.length, tag + ' 题干首尾有空白');
  nonEmpty(t.why, tag + ' why');
  ok(t.why.trim().length === t.why.length, tag + ' why 首尾有空白');
};
M.TRAPS_HAZARD.forEach((t, i) => checkTrap(t, 'TRAPS_HAZARD[' + i + ']'));
M.TRAPS_PROTECT.forEach((t, i) => checkTrap(t, 'TRAPS_PROTECT[' + i + ']'));
M.TRAPS_DESIGN.forEach((t, i) => checkTrap(t, 'TRAPS_DESIGN[' + i + ']'));

const NW = (q) => String(q).replace(/\s/g, '');
const seenQ = new Set();
for (const t of M.TRAPS) {
  const k = NW(t.q);
  ok(!seenQ.has(k), 'TRAPS 题干重复 ' + t.q.slice(0, 20));
  seenQ.add(k);
}
eq(M.TRAPS.length, M.TRAPS_HAZARD.length + M.TRAPS_PROTECT.length + M.TRAPS_DESIGN.length, 'TRAPS 合并长度');
eq(M.TRAPS_HAZARD.length, 33, 'TRAPS_HAZARD 条数');
eq(M.TRAPS_PROTECT.length, 34, 'TRAPS_PROTECT 条数');
eq(M.TRAPS_DESIGN.length, 33, 'TRAPS_DESIGN 条数');
eq(M.TRAPS.length, 100, 'TRAPS 总条数');

const cnt = (list, v) => list.filter((t) => t.a === v).length;
eq(cnt(M.TRAPS_HAZARD, '对'), 23, 'TRAPS_HAZARD 对数');
eq(cnt(M.TRAPS_HAZARD, '错'), 10, 'TRAPS_HAZARD 错数');
eq(cnt(M.TRAPS_PROTECT, '对'), 24, 'TRAPS_PROTECT 对数');
eq(cnt(M.TRAPS_PROTECT, '错'), 10, 'TRAPS_PROTECT 错数');
eq(cnt(M.TRAPS_DESIGN, '对'), 23, 'TRAPS_DESIGN 对数');
eq(cnt(M.TRAPS_DESIGN, '错'), 10, 'TRAPS_DESIGN 错数');
eq(cnt(M.TRAPS, '对'), 70, 'TRAPS 总对数');
eq(cnt(M.TRAPS, '错'), 30, 'TRAPS 总错数');
eq(M.TRAPS.filter((t) => t.ok === true).length, 70, 'TRAPS ok 为 true 的条数');

for (const t of M.TRAPS) {
  const r = M.trapOf(t.q);
  ok(r != null, 'trapOf 自命中 ' + t.q.slice(0, 16));
  if (r) eq(r.q, t.q, 'trapOf 自命中题干 ' + t.q.slice(0, 16));
}
eq(M.trapOf('量子纠缠与暗物质'), null, 'trapOf 未匹配 null');
eq(M.trapOf(''), null, 'trapOf 空输入 null');
fnNull('trapOf');
const t2 = M.trapOf('短路时电路中的电流比正常工作时略大一些');
ok(t2 != null, 'trapOf 二级包含匹配');
has(t2.q, '短路时电路中的电流', 'trapOf 二级命中题干');
const t3 = M.trapOf('注意：短路时电路中的电流比正常工作时略大一些。');
ok(t3 != null, 'trapOf 三级包含匹配');
has(t3.q, '略大一些', 'trapOf 三级命中题干');

const findTrap = (sub) => M.TRAPS.find((t) => t.q.includes(sub));
has(findTrap('只要每个用电器的功率都不大').why, '之和', '陷阱「功率都不大」why 指出之和');
has(findTrap('人体是绝缘体').why, '导体', '陷阱「人体是绝缘体」why 指出导体');
has(findTrap('皮肤潮湿时电阻会变大').why, '降低', '陷阱「潮湿电阻变大」why 指出降低');
has(findTrap('只取决于加在人体两端的电压').why, '持续时间', '陷阱「只看电压」why 指出持续时间');
has(findTrap('立即用手把他拉开').why, '闭合电路', '陷阱「用手拉开」why 指出闭合电路');
has(findTrap('高压触电一定需要人体直接接触').why, '电弧', '陷阱「高压必接触」why 指出电弧触电');
has(findTrap('保险丝熔断后可以用铜丝代替').why, '熔点', '陷阱「铜丝代替保险丝」why 指出熔点');
has(findTrap('空气开关跳闸后可以直接重新合上').why, '原因', '陷阱「跳闸直接合上」why 指出找原因');
has(findTrap('手不能接触笔尾的金属笔卡').why, '回路', '陷阱「不碰笔卡」why 指出回路');
has(findTrap('第三个孔是接中性线的').why, '保护线', '陷阱「第三孔接中性线」why 指出保护线');
has(findTrap('接保护线的脚最短').why, '最长', '陷阱「接地脚最短」why 指出最长');
has(findTrap('电能表应装在总开关之后').why, '之前', '陷阱「电能表在后」why 指出之前');
has(findTrap('横截面积越大越好').why, '成本', '陷阱「越粗越好」why 指出成本');
has(findTrap('照明和插座可以放在同一条分支回路上').why, '漏电保护器', '陷阱「照明插座同一回路」why 指出漏电保护器');
has(findTrap('只要装了保险装置').why, '电流过大', '陷阱「装了保险装置就安全」why 指出防的是电流过大');
has(findTrap('功率的单位是瓦').why, 'kW', '陷阱「功率单位是瓦」why 指出 kW');

// ═════════ 板块 8：汇总 ═════════

if (fails.length) {
  for (const f of fails.slice(0, 40)) console.log('✘ ' + f);
  if (fails.length > 40) console.log('... 还有 ' + (fails.length - 40) + ' 条');
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
