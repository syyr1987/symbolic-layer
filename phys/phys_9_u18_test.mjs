// 第十八章 电功率 测试层
import * as M from './phys_9_u18.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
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

// ═════════ 板块 0：导出清单 ═════════
const NEXP = 80;
const NFN = 32;
eq(Object.keys(M).length, NEXP, '导出总数');
const fns = Object.keys(M).filter((k) => typeof M[k] === 'function');
eq(fns.length, NFN, '函数个数');
eq(NEXP - NFN, 48, '非函数导出数');

const COVER = [M.layerOf, M.energyDefineOf, M.energyUnitOf, M.energyMeterOf, M.electricWorkOf, M.workFactorsOf,
  M.workFormulaOf, M.powerDefineOf, M.powerUnitOf, M.powerScaleOf, M.powerFormulaOf, M.bulbDemoOf,
  M.ratedValueOf, M.voltageEffectOf, M.powerExampleOf, M.powerMeasureOf, M.savePowerOf, M.heatEffectOf,
  M.heatResistanceExpOf, M.heatCurrentExpOf, M.jouleLawOf, M.jouleDeriveOf, M.wireElementOf,
  M.heatLessWorkOf, M.jouleExampleOf, M.jouleParadoxOf, M.heatUseOf, M.heatPreventOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER.length, NFN, '覆盖率锚点 32 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.ELECTRIC_ENERGY, M.ENERGY_UNIT, M.ENERGY_METER, M.ELECTRIC_WORK, M.WORK_FACTORS, M.WORK_FORMULA,
  M.POWER_DEFINE, M.POWER_UNIT, M.POWER_SCALE, M.POWER_FORMULA, M.BULB_DEMO, M.RATED_VALUE,
  M.VOLTAGE_EFFECT, M.POWER_EXAMPLE, M.POWER_MEASURE, M.SAVE_POWER,
  M.HEAT_EFFECT, M.HEAT_RESISTANCE_EXP, M.HEAT_CURRENT_EXP, M.JOULE_LAW, M.JOULE_DERIVE,
  M.WIRE_VS_ELEMENT, M.HEAT_LESS_THAN_WORK, M.JOULE_EXAMPLE, M.JOULE_PARADOX, M.HEAT_USE, M.HEAT_PREVENT,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S4_EXERCISES, M.REVIEW_EXERCISES,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_ENERGY, M.TRAPS_POWER, M.TRAPS_HEAT, M.TRAPS];
eq(COVER_OBJ.length, 48, '对象覆盖率锚点 48 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

eq(M.Q4F.join(','), Q4K, 'Q4F');
eq(M.LFF.join(','), LFK, 'LFF');
eq(M.TF.join(','), TK, 'TF');
eq(M.NMF.join(','), NK, 'NMF');
arr(M.S1_EXERCISES, 'S1_EXERCISES');
arr(M.S2_EXERCISES, 'S2_EXERCISES');
arr(M.S4_EXERCISES, 'S4_EXERCISES');
arr(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES');
arr(M.TERM_LIST, 'TERM_LIST');
arr(M.NUM_LIST, 'NUM_LIST');
arr(M.TRAPS_ENERGY, 'TRAPS_ENERGY');
arr(M.TRAPS_POWER, 'TRAPS_POWER');
arr(M.TRAPS_HEAT, 'TRAPS_HEAT');
arr(M.TRAPS, 'TRAPS');
eq(M.S1_EXERCISES.length, 4, 'S1 题数');
eq(M.S2_EXERCISES.length, 6, 'S2 题数');
eq(M.S4_EXERCISES.length, 7, 'S4 题数');
eq(M.REVIEW_EXERCISES.length, 8, '复习题数');
eq(M.TERM_LIST.length, 28, 'TERM_LIST 条数');
eq(M.NUM_LIST.length, 83, 'NUM_LIST 条数');
eq(M.TRAPS.length, 100, 'TRAPS 条数');

// ═════════ 板块 1：章级 ═════════
objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note',
  ['九年级全一册', '第十八章', '电功率', '111', '126']);
eq(M.UNIT_OPENING.sections.length, 4, 'UNIT_OPENING 节数');
has(M.UNIT_OPENING.sections.join('|'), '18.1 电能 电功', '节 18.1');
has(M.UNIT_OPENING.sections.join('|'), '18.2 电功率', '节 18.2');
has(M.UNIT_OPENING.sections.join('|'), '18.3 跨学科实践', '节 18.3');
has(M.UNIT_OPENING.sections.join('|'), '18.4 焦耳定律', '节 18.4');
has(M.UNIT_OPENING.note, '没有单独设', '章扉页注明无独立测量节');
eq(M.UNIT_OPENING.page_start, 111, '章起始页');
eq(M.UNIT_OPENING.page_end, 126, '章结束页');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note',
  ['电能层', '功率层', '电热层', 'W = UIt', 'P = W/t = UI', 'Q = I²Rt', 'Q < W']);
eq(M.UNIT_SKELETON.sections.length, 3, '骨架三层');
has(M.UNIT_SKELETON.singleCriterion, '消耗了多少电能', '单一判据第一问');
has(M.UNIT_SKELETON.singleCriterion, '消耗得多快', '单一判据第二问');
has(M.UNIT_SKELETON.singleCriterion, '什么形式的能', '单一判据第三问');
has(M.UNIT_SKELETON.singleCriterion, '3.6×10⁶', '单一判据含换算');
has(M.UNIT_SKELETON.singleCriterion, '额定值', '单一判据含额定值');
has(M.UNIT_SKELETON.singleCriterion, 'Q < W', '单一判据含 Q < W');
has(M.UNIT_SKELETON.note, '18.3', '骨架说明含 18.3 合并理由');
has(M.UNIT_SKELETON.note, '判据换了对象', '骨架说明含 18.4 独立理由');

objOf('CONCEPT_MAP', 'center,branches,note', ['电功率', '电能层', '功率层', '电热层']);
eq(M.CONCEPT_MAP.center, '电功率', '概念图中心');
eq(M.CONCEPT_MAP.branches.length, 3, '概念图分支数');
has(M.CONCEPT_MAP.note, 'P 大', '概念图说明含功率与产热的区别');

for (const [name, no, title] of [['S1_INTRO', '18.1', '电能 电功'], ['S2_INTRO', '18.2', '电功率'], ['S3_INTRO', '18.3', '跨学科实践'], ['S4_INTRO', '18.4', '焦耳定律']]) {
  objOf(name, 'no,title,question,answer,moral', [no]);
  eq(M[name].no, no, name + ' 编号');
  has(M[name].title, title, name + ' 标题');
  nonEmpty(M[name].question, name + ' 问题');
  nonEmpty(M[name].answer, name + ' 回答');
  nonEmpty(M[name].moral, name + ' 要义');
}
has(M.S1_INTRO.answer, '3.6×10⁶ J', 'S1 回答含换算');
has(M.S2_INTRO.answer, 'P = W/t', 'S2 回答含 P = W/t');
has(M.S2_INTRO.answer, '额定功率', 'S2 回答含额定功率');
has(M.S3_INTRO.answer, '铭牌', 'S3 回答含铭牌');
has(M.S4_INTRO.answer, 'I²Rt', 'S4 回答含 Q = I²Rt');

// ═════════ 板块 2：电能层 ═════════
objOf('ELECTRIC_ENERGY', 'define,examples,unit,note', ['用电器把电能转化成', '千瓦时']);
eq(M.ELECTRIC_ENERGY.examples.length, 3, '电能例子数');
has(M.ELECTRIC_ENERGY.examples[0], '光能', '电能例子一含光能');
has(M.ELECTRIC_ENERGY.examples[1], '动能', '电能例子二含动能');
has(M.ELECTRIC_ENERGY.examples[2], '内能', '电能例子三含内能');
has(M.ELECTRIC_ENERGY.unit, '度', '电能单位含度');
has(M.ELECTRIC_ENERGY.unit, 'kW·h', '电能单位含符号');

objOf('ENERGY_UNIT', 'base,relation,why,note', ['焦耳', '3.6×10⁶ J', '3 600 s']);
has(M.ENERGY_UNIT.relation, '1×10³ W', '换算含 10³ W');
has(M.ENERGY_UNIT.relation, '3 600 s', '换算含 3 600 s');
has(M.ENERGY_UNIT.note, '3 600 倍', '换算注意含 3 600 倍');

objOf('ENERGY_METER', 'function,read,example,note', ['消耗的电能', '两次示数之差', '3 246.8', '3 265.4', '18.6']);
has(M.ENERGY_METER.read, '起始', '读数含起始');
has(M.ENERGY_METER.read, '结束', '读数含结束');
has(M.ENERGY_METER.note, '略去小数', '读数注意含略去小数');

objOf('ELECTRIC_WORK', 'define,relation,examples,note', ['电流做功的过程', '电功']);
eq(M.ELECTRIC_WORK.examples.length, 2, '电功例子数');
has(M.ELECTRIC_WORK.examples[0], '电动机', '电功例子一含电动机');
has(M.ELECTRIC_WORK.examples[1], '电热取暖器', '电功例子二含电热取暖器');
has(M.ELECTRIC_WORK.note, '同一个数', '电功注意含同一个数');

objOf('WORK_FACTORS', 'time,current,voltage,note', ['通电时间', '电流', '电压']);
has(M.WORK_FACTORS.time, '越长', '时间因素');
has(M.WORK_FACTORS.current, '越大', '电流因素');
has(M.WORK_FACTORS.voltage, '越高', '电压因素');
has(M.WORK_FACTORS.note, '说不清', '因素注意含说不清');

objOf('WORK_FORMULA', 'formula,unit,meaning,note', ['W = U I t', '1 J', '1 V', '1 A', '1 s']);
has(M.WORK_FORMULA.unit, '1 V', '公式单位含 1 V');
has(M.WORK_FORMULA.unit, '1 A', '公式单位含 1 A');
has(M.WORK_FORMULA.note, 'P = UI', '公式注意含 P = UI');
has(M.WORK_FORMULA.note, 'Q = W', '公式注意含 Q = W');

// ═════════ 板块 3：功率层 ═════════
objOf('POWER_DEFINE', 'define,formula,unit,note', ['快慢', 'P = W / t', '瓦特']);
has(M.POWER_DEFINE.formula, '所用的时间', '定义式含所用的时间');
has(M.POWER_DEFINE.note, '机械功率', '定义注意含机械功率');

objOf('POWER_UNIT', 'base,big,small,note', ['瓦特', '千瓦', '毫瓦', '10³']);
has(M.POWER_UNIT.big, '1 kW = 10³ W', '千瓦换算');
has(M.POWER_UNIT.small, '1 W = 10³ mW', '毫瓦换算');

objOf('POWER_SCALE', 'big,fan,home,led,note', ['1 万千瓦', '1.5 万千瓦', '30 W', '33 W', '38 W', '50 mW']);
has(M.POWER_SCALE.big, '复兴号', '量级含复兴号');
has(M.POWER_SCALE.big, '太湖之光', '量级含太湖之光');
has(M.POWER_SCALE.home, '100~200 W', '量级含 100~200 W');
has(M.POWER_SCALE.home, '1 000~3 000 W', '量级含 1 000~3 000 W');
has(M.POWER_SCALE.note, '上千瓦', '量级注意含上千瓦');

objOf('POWER_FORMULA', 'derive,formula,kwh,note', ['W = Pt', 'W = UIt', 'P = U I', '1 kW·h']);
has(M.POWER_FORMULA.derive, '变形', '推导含变形');
has(M.POWER_FORMULA.derive, '代入', '推导含代入');
has(M.POWER_FORMULA.kwh, '1 h', '千瓦时由来含 1 h');
has(M.POWER_FORMULA.note, 'P = W/t', '公式注意含 P = W/t');

objOf('BULB_DEMO', 'setup,steps,phenomenon,conclusion,note', ['2.5 V', '滑动变阻器', '亮度']);
has(M.BULB_DEMO.steps, '等于', '步骤含等于');
has(M.BULB_DEMO.steps, '低于', '步骤含低于');
has(M.BULB_DEMO.steps, '略高于', '步骤含略高于');
has(M.BULB_DEMO.conclusion, '不能泛泛地说', '结论含不能泛泛地说');
has(M.BULB_DEMO.conclusion, '指明电压', '结论含指明电压');

objOf('RATED_VALUE', 'ratedVoltage,ratedPower,nameplate,example,note', ['正常工作时的电压', '220 V 500 W', '电熨斗']);
has(M.RATED_VALUE.ratedPower, '额定电压下工作', '额定功率定义');
has(M.RATED_VALUE.note, '配在一起', '额定值注意含配在一起');

objOf('VOLTAGE_EFFECT', 'normal,low,high,solution,note', ['额定电压下', '偏低', '偏高', '稳压器']);
has(M.VOLTAGE_EFFECT.low, '不能正常工作', '偏低后果');
has(M.VOLTAGE_EFFECT.high, '损坏', '偏高后果');
has(M.VOLTAGE_EFFECT.note, '两个方向', '电压注意含两个方向');

objOf('POWER_EXAMPLE', 'given,solve1,solve2,note', ['1 800 W', '4 min', '4.32×10⁵ J', '8.2 A']);
has(M.POWER_EXAMPLE.given, '220 V', '例题已知含 220 V');
has(M.POWER_EXAMPLE.solve1, '240 s', '例题解一含 240 s');
has(M.POWER_EXAMPLE.solve2, 'P/U', '例题解二含 P/U');
has(M.POWER_EXAMPLE.note, '240 s', '例题注意含 240 s');

objOf('POWER_MEASURE', 'direct,indirect,instrument,note', ['电力监测仪', 'P = UI']);
has(M.POWER_MEASURE.indirect, '电压', '间接测量含电压');
has(M.POWER_MEASURE.indirect, '电流', '间接测量含电流');
has(M.POWER_MEASURE.note, '两条路', '测量注意含两条路');

objOf('SAVE_POWER', 'tasks,method1,method2,method3,advice,note', ['电能表', '铭牌', '电力监测仪', '随手关灯']);
eq(M.SAVE_POWER.tasks.length, 4, '节电四任务');
has(M.SAVE_POWER.tasks[0], '调查', '任务一调查');
has(M.SAVE_POWER.tasks[1], '耗电', '任务二耗电');
has(M.SAVE_POWER.tasks[2], '建议', '任务三建议');
has(M.SAVE_POWER.tasks[3], '评估', '任务四评估');
has(M.SAVE_POWER.advice, '空调', '建议含空调');
has(M.SAVE_POWER.note, '功率 × 时间', '节电注意含功率乘时间');

// ═════════ 板块 4：电热层 ═════════
objOf('HEAT_EFFECT', 'define,phenomenon,question,note', ['电能转化成内能', '电炉丝', '导线']);
has(M.HEAT_EFFECT.define, '热效应', '热效应定义');
has(M.HEAT_EFFECT.phenomenon, '热得发红', '现象含热得发红');
has(M.HEAT_EFFECT.question, '为什么', '问题含为什么');

objOf('HEAT_RESISTANCE_EXP', 'setup,variable,phenomenon,conclusion,note', ['U 形管', '串联', '电阻越大']);
has(M.HEAT_RESISTANCE_EXP.setup, '密封', '装置含密封');
has(M.HEAT_RESISTANCE_EXP.conclusion, '电流相同', '结论含电流相同');
has(M.HEAT_RESISTANCE_EXP.conclusion, '通电时间相同', '结论含通电时间相同');
has(M.HEAT_RESISTANCE_EXP.note, '控制变量', '电阻演示注意含控制变量');

objOf('HEAT_CURRENT_EXP', 'setup,variable,phenomenon,conclusion,note', ['并联', '电流越大']);
has(M.HEAT_CURRENT_EXP.note, '分流', '电流演示注意含分流');
has(M.HEAT_CURRENT_EXP.conclusion, '电阻相同', '结论含电阻相同');
has(M.HEAT_CURRENT_EXP.conclusion, '通电时间相同', '结论含通电时间相同');
has(M.HEAT_CURRENT_EXP.note, '不是被研究的对象', '电流演示注意含非研究对象');

objOf('JOULE_LAW', 'person,content,formula,note', ['焦耳', '1818', '1889', '1840', '二次方', 'Q = I²Rt']);
has(M.JOULE_LAW.person, '英国', '焦耳身份含英国');
has(M.JOULE_LAW.content, '成正比', '定律内容含成正比');
has(M.JOULE_LAW.note, '二次方', '定律注意含二次方');

objOf('JOULE_DERIVE', 'premise,step,conclusion,note', ['全部转化为内能', 'U = IR', 'Q = I²Rt']);
has(M.JOULE_DERIVE.premise, '等于消耗的电能', '前提含等于消耗的电能');
has(M.JOULE_DERIVE.step, 'W = UIt', '步骤含 W = UIt');
has(M.JOULE_DERIVE.conclusion, '一致', '结论含一致');
has(M.JOULE_DERIVE.note, '电动机', '推导注意含电动机');

objOf('WIRE_VS_ELEMENT', 'current,resistance,result,note', ['串联', '百分之几欧姆', '几十欧姆', '热得发红']);
has(M.WIRE_VS_ELEMENT.current, '电流相同', '电流条件');
has(M.WIRE_VS_ELEMENT.result, 'Q = I²Rt', '结果含 Q = I²Rt');
has(M.WIRE_VS_ELEMENT.note, '数量级', '导线注意含数量级');

objOf('HEAT_LESS_THAN_WORK', 'statement,example,relation,note', ['大于', '电动机', 'Q < W']);
has(M.HEAT_LESS_THAN_WORK.statement, '没有全部转化为内能', '陈述含没有全部转化为内能');
has(M.HEAT_LESS_THAN_WORK.example, '机械能', '例子含机械能');
has(M.HEAT_LESS_THAN_WORK.note, 'Q = W', '注意含 Q = W');

objOf('JOULE_EXAMPLE', 'given,solve1,solve2,note', ['R1', 'R2', 'R3', 'R4', 'U²t/R']);
has(M.JOULE_EXAMPLE.given, '串联', '已知含串联');
has(M.JOULE_EXAMPLE.given, '并联', '已知含并联');
has(M.JOULE_EXAMPLE.solve1, '正比', '解一含正比');
has(M.JOULE_EXAMPLE.solve2, '反比', '解二含反比');
has(M.JOULE_EXAMPLE.note, '不变量', '例题注意含不变量');

objOf('JOULE_PARADOX', 'question,resolution,key,note', ['额定电压相同', '矛盾']);
has(M.JOULE_PARADOX.question, '电阻越小', '问题含电阻越小');
has(M.JOULE_PARADOX.resolution, 'U²t/R', '解答含 U²t/R');
has(M.JOULE_PARADOX.resolution, 'I²Rt', '解答含 I²Rt');
has(M.JOULE_PARADOX.key, '电流相同还是电压相同', '关键含电流相同还是电压相同');

objOf('HEAT_USE', 'principle,examples,benefit,note', ['热效应', '电热水器', '电饭锅', '电熨斗']);
eq(M.HEAT_USE.examples.length, 4, '电热利用例子数');
has(M.HEAT_USE.examples[3], '孵化器', '例子四含孵化器');
has(M.HEAT_USE.note, 'Q = W', '利用注意含 Q = W');

objOf('HEAT_PREVENT', 'reason,examples,principle,note', ['使用寿命', '风扇', '散热']);
eq(M.HEAT_PREVENT.examples.length, 3, '散热例子数');
has(M.HEAT_PREVENT.examples[1], '石墨', '例子二含石墨');
has(M.HEAT_PREVENT.examples[2], '服务器', '例子三含服务器');
has(M.HEAT_PREVENT.note, '导出去', '散热注意含导出去');

// ═════════ 板块 5：习题 ═════════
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
checkEx(M.S1_EXERCISES, '18.1', 4);
checkEx(M.S2_EXERCISES, '18.2', 6);
checkEx(M.S4_EXERCISES, '18.4', 7);
checkEx(M.REVIEW_EXERCISES, '复习', 8);

const exHas = (list, i, sub, tag) => has(list[i].answer, sub, tag + ' 第 ' + (i + 1) + ' 题答案含');
const qHas = (list, i, sub, tag) => has(list[i].question, sub, tag + ' 第 ' + (i + 1) + ' 题题干含');

qHas(M.S1_EXERCISES, 0, '781.51', '18.1');
qHas(M.S1_EXERCISES, 0, '823.31', '18.1');
exHas(M.S1_EXERCISES, 0, '41.8', '18.1');
exHas(M.S1_EXERCISES, 0, '0.6', '18.1');
qHas(M.S1_EXERCISES, 1, '2.5 V', '18.1');
exHas(M.S1_EXERCISES, 1, '90 J', '18.1');
exHas(M.S1_EXERCISES, 1, '120 s', '18.1');
qHas(M.S1_EXERCISES, 2, '4 600', '18.1');
exHas(M.S1_EXERCISES, 2, '6.1×10⁴ J', '18.1');
exHas(M.S1_EXERCISES, 2, '4.6 A', '18.1');
qHas(M.S1_EXERCISES, 3, '0.04 A', '18.1');
exHas(M.S1_EXERCISES, 3, '1.584×10⁴ J', '18.1');
exHas(M.S1_EXERCISES, 3, '1 800 s', '18.1');

qHas(M.S2_EXERCISES, 0, '1.5 L', '18.2');
exHas(M.S2_EXERCISES, 0, '乙', '18.2');
exHas(M.S2_EXERCISES, 0, '0.25 L', '18.2');
exHas(M.S2_EXERCISES, 0, '0.3 L', '18.2');
qHas(M.S2_EXERCISES, 1, '20 W', '18.2');
exHas(M.S2_EXERCISES, 1, '50 h', '18.2');
exHas(M.S2_EXERCISES, 1, '0.02 kW', '18.2');
qHas(M.S2_EXERCISES, 2, '1 000 W', '18.2');
exHas(M.S2_EXERCISES, 2, '4.5 A', '18.2');
qHas(M.S2_EXERCISES, 3, '2 850 W', '18.2');
qHas(M.S2_EXERCISES, 3, '150 W', '18.2');
exHas(M.S2_EXERCISES, 3, '1.755×10⁶ J', '18.2');
exHas(M.S2_EXERCISES, 3, '0.49 kW·h', '18.2');
qHas(M.S2_EXERCISES, 4, '800 W', '18.2');
exHas(M.S2_EXERCISES, 4, '60.5 Ω', '18.2');
exHas(M.S2_EXERCISES, 4, '661 W', '18.2');
qHas(M.S2_EXERCISES, 5, '2×10⁴ A', '18.2');
qHas(M.S2_EXERCISES, 5, '10⁶ V', '18.2');
exHas(M.S2_EXERCISES, 5, '2×10¹⁰ W', '18.2');
exHas(M.S2_EXERCISES, 5, '2×10⁷ kW', '18.2');
exHas(M.S2_EXERCISES, 5, '2×10⁷ J', '18.2');

qHas(M.S4_EXERCISES, 0, '2 Ω', '18.4');
exHas(M.S4_EXERCISES, 0, '480 J', '18.4');
exHas(M.S4_EXERCISES, 0, '60 s', '18.4');
qHas(M.S4_EXERCISES, 1, '450 W', '18.4');
exHas(M.S4_EXERCISES, 1, '2.7×10⁴ J', '18.4');
qHas(M.S4_EXERCISES, 2, '1 210', '18.4');
exHas(M.S4_EXERCISES, 2, '40 W', '18.4');
exHas(M.S4_EXERCISES, 2, '2.4×10⁴ J', '18.4');
qHas(M.S4_EXERCISES, 3, '6.6×10⁴ J', '18.4');
exHas(M.S4_EXERCISES, 3, '1 100 W', '18.4');
exHas(M.S4_EXERCISES, 3, '44 Ω', '18.4');
qHas(M.S4_EXERCISES, 4, '1 L', '18.4');
exHas(M.S4_EXERCISES, 4, '3.36×10⁵ J', '18.4');
exHas(M.S4_EXERCISES, 4, '336 s', '18.4');
exHas(M.S4_EXERCISES, 5, '电热水器', '18.4');
exHas(M.S4_EXERCISES, 5, '风扇', '18.4');
qHas(M.S4_EXERCISES, 6, '拧在一起', '18.4');
exHas(M.S4_EXERCISES, 6, 'Q = I²Rt', '18.4');
exHas(M.S4_EXERCISES, 6, '电流相同', '18.4');

qHas(M.REVIEW_EXERCISES, 0, '380 V', '复习');
exHas(M.REVIEW_EXERCISES, 0, '4.788×10⁴ J', '复习');
exHas(M.REVIEW_EXERCISES, 0, '机械能', '复习');
qHas(M.REVIEW_EXERCISES, 1, '40 W', '复习');
qHas(M.REVIEW_EXERCISES, 1, '18 W', '复习');
exHas(M.REVIEW_EXERCISES, 1, '3.212×10⁴ W·h', '复习');
exHas(M.REVIEW_EXERCISES, 1, '32 kW·h', '复习');
qHas(M.REVIEW_EXERCISES, 2, '4 000', '复习');
exHas(M.REVIEW_EXERCISES, 2, '5 328 J', '复习');
exHas(M.REVIEW_EXERCISES, 2, '60', '复习');
qHas(M.REVIEW_EXERCISES, 3, '18-1', '复习');
exHas(M.REVIEW_EXERCISES, 3, '6 W·h', '复习');
exHas(M.REVIEW_EXERCISES, 3, '2.4 W', '复习');
qHas(M.REVIEW_EXERCISES, 4, '6 V 0.5 A', '复习');
exHas(M.REVIEW_EXERCISES, 4, '12 Ω', '复习');
exHas(M.REVIEW_EXERCISES, 4, '0.48 W', '复习');
exHas(M.REVIEW_EXERCISES, 4, '3 W', '复习');
qHas(M.REVIEW_EXERCISES, 5, '1 100 W', '复习');
qHas(M.REVIEW_EXERCISES, 5, '2.75 W', '复习');
exHas(M.REVIEW_EXERCISES, 5, '44 Ω', '复习');
exHas(M.REVIEW_EXERCISES, 5, '0.25 A', '复习');
exHas(M.REVIEW_EXERCISES, 5, '55 W', '复习');
qHas(M.REVIEW_EXERCISES, 6, '3.8 V', '复习');
exHas(M.REVIEW_EXERCISES, 6, '0.32 A', '复习');
exHas(M.REVIEW_EXERCISES, 6, '0.6 A', '复习');
qHas(M.REVIEW_EXERCISES, 7, '20 000', '复习');
exHas(M.REVIEW_EXERCISES, 7, '74 W·h', '复习');
exHas(M.REVIEW_EXERCISES, 7, '5.76×10⁴ kg', '复习');

// ═════════ 板块 6：查询函数 ═════════
lf('电能表', '电能层', ['W = UIt', '3.6×10⁶ J', '多少和计量']);
lf('千瓦时', '电能层', ['W = UIt']);
lf('电功', '电能层', ['W = UIt']);
lf('电功率', '功率层', ['P = W/t = UI', '额定值', '实际值']);
lf('额定功率', '功率层', ['P = W/t = UI']);
lf('节电', '功率层', ['P = W/t = UI']);
lf('焦耳定律', '电热层', ['Q = I²Rt', 'Q = W', 'Q < W']);
lf('热效应', '电热层', ['Q = I²Rt']);
lf('散热', '电热层', ['Q = I²Rt']);
lf('电热水器', '电热层', ['Q = I²Rt']);
lfe('量子纠缠与暗物质', '电能、电功、电能表');
fnNull('layerOf');

const D = {
  energyDefineOf: ['define,examples,unit,note', ['什么是电能', '电能是'], ['用电器把电能转化成', '千瓦时']],
  energyUnitOf: ['base,relation,why,note', ['换算', '3.6'], ['3.6×10⁶ J', '焦耳']],
  energyMeterOf: ['function,read,example,note', ['怎么读数', '电能表'], ['两次示数之差', '18.6']],
  electricWorkOf: ['define,relation,examples,note', ['电功是什么', '关系'], ['电流做功的过程', '电功']],
  workFactorsOf: ['time,current,voltage,note', ['哪些因素', '电压'], ['通电时间', '电压']],
  workFormulaOf: ['formula,unit,meaning,note', ['公式', '1J'], ['W = U I t', '1 J']],
  powerDefineOf: ['define,formula,unit,note', ['电功率是什么', 'P=W'], ['快慢', '瓦特']],
  powerUnitOf: ['base,big,small,note', ['单位', '毫瓦'], ['瓦特', '10³']],
  powerScaleOf: ['big,fan,home,led,note', ['量级', '空调'], ['1 万千瓦', '50 mW']],
  powerFormulaOf: ['derive,formula,kwh,note', ['P=UI', '公式'], ['P = U I', '1 kW·h']],
  bulbDemoOf: ['setup,steps,phenomenon,conclusion,note', ['小灯泡', '不同电压'], ['2.5 V', '亮度']],
  ratedValueOf: ['ratedVoltage,ratedPower,nameplate,example,note', ['额定电压', '正常工作'], ['额定电压', '220 V 500 W']],
  voltageEffectOf: ['normal,low,high,solution,note', ['偏低', '实际电压'], ['偏低', '稳压器']],
  powerExampleOf: ['given,solve1,solve2,note', ['例题', '烧水'], ['1 800 W', '8.2 A']],
  powerMeasureOf: ['direct,indirect,instrument,note', ['电力监测仪', '电压表'], ['电力监测仪', 'P = UI']],
  savePowerOf: ['tasks,method1,method2,method3,advice,note', ['节约用电', '家庭用电'], ['电能表', '随手关灯']],
  heatEffectOf: ['define,phenomenon,question,note', ['热效应', '电炉丝'], ['电能转化成内能', '热得发红']],
  heatResistanceExpOf: ['setup,variable,phenomenon,conclusion,note', ['电阻', '第一个演示'], ['U 形管', '电阻越大']],
  heatCurrentExpOf: ['setup,variable,phenomenon,conclusion,note', ['电流', '第二个演示'], ['并联', '电流越大']],
  jouleLawOf: ['person,content,formula,note', ['焦耳定律', '1840'], ['二次方', 'Q = I²Rt']],
  jouleDeriveOf: ['premise,step,conclusion,note', ['推导', '前提'], ['全部转化为内能', 'Q = I²Rt']],
  wireElementOf: ['current,resistance,result,note', ['电炉丝', '几十欧姆'], ['串联', '热得发红']],
  heatLessWorkOf: ['statement,example,relation,note', ['Q<W', '电动机'], ['大于', 'Q < W']],
  jouleExampleOf: ['given,solve1,solve2,note', ['串联', '谁放热多'], ['R1', 'U²t/R']],
  jouleParadoxOf: ['question,resolution,key,note', ['矛盾', '想想议议'], ['额定电压相同', 'U²t/R']],
  heatUseOf: ['principle,examples,benefit,note', ['利用', '电饭锅'], ['热效应', '电热水器']],
  heatPreventOf: ['reason,examples,principle,note', ['散热', '风扇'], ['使用寿命', '散热']],
};
for (const [f, [fields, q1, kws]] of Object.entries(D)) {
  for (const q of q1) fnObj(f, q, fields, kws);
  fnEmpty(f, '量子纠缠与暗物质', fields, '可问');
  fnNull(f);
}

// exerciseOf
const ex = (q, no, sub) => {
  const r = M.exerciseOf(q);
  ok(r != null, 'exerciseOf(' + q + ') 非空');
  eq(keysOf(r), EXK, 'exerciseOf(' + q + ') 字段');
  if (r) { eq(r.no, no, 'exerciseOf(' + q + ') 题号'); has(r.answer, sub, 'exerciseOf(' + q + ') 答案含'); }
};
ex('18.1-1', 1, '41.8');
ex('18.1-2', 2, '90 J');
ex('18.1-3', 3, '4.6 A');
ex('18.1-4', 4, '1 800 s');
ex('18.2-1', 1, '乙');
ex('18.2-2', 2, '50 h');
ex('18.2-3', 3, '4.5 A');
ex('18.2-4', 4, '1.755×10⁶ J');
ex('18.2-5', 5, '60.5 Ω');
ex('18.2-6', 6, '2×10¹⁰ W');
ex('18.4-1', 1, '480 J');
ex('18.4-2', 2, '2.7×10⁴ J');
ex('18.4-3', 3, '40 W');
ex('18.4-4', 4, '44 Ω');
ex('18.4-5', 5, '336 s');
ex('18.4-6', 6, '风扇');
ex('18.4-7', 7, 'Q = I²Rt');
ex('复习-1', 1, '机械能');
ex('复习-2', 2, '32 kW·h');
ex('复习-3', 3, '5 328 J');
ex('复习-4', 4, '2.4 W');
ex('复习-5', 5, '0.48 W');
ex('复习-6', 6, '55 W');
ex('复习-7', 7, '0.32 A');
ex('复习-8', 8, '74 W·h');
fnEmpty('exerciseOf', '18.1-99', EXK, '18.1-3');
fnEmpty('exerciseOf', '18.3-1', EXK, '18.1-3');
fnEmpty('exerciseOf', '复习-88', EXK, '18.1-3');
const exk = M.exerciseOf('电能表');
ok(exk != null && !exk['说明'], 'exerciseOf(电能表) 关键词命中');
eq(exk.no, 1, 'exerciseOf(电能表) 命中 18.1 第 1 题');
fnNull('exerciseOf');

// termOf
for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  ok(r != null, 'termOf(' + t['术语'] + ') 非空');
  eq(keysOf(r), TK, 'termOf(' + t['术语'] + ') 字段');
  if (r) eq(r['术语'], t['术语'], 'termOf(' + t['术语'] + ') 术语');
}
eq(M.termOf('量子纠缠与暗物质'), null, 'termOf 未匹配 null');
eq(M.termOf(''), null, 'termOf 空输入 null');
eq(M.termOf(null), null, 'termOf null 输入');
fnNull('termOf');
has(M.termOf('千瓦时')['定义'], 'kW·h', 'termOf(千瓦时) 定义含符号');
has(M.termOf('焦耳定律')['定义'], 'Q = I²Rt', 'termOf(焦耳定律) 定义含公式');
has(M.termOf('电流的热效应')['定义'], '内能', 'termOf(电流的热效应) 定义含内能');

// numberOf
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n['对象']);
  ok(r != null, 'numberOf(' + n['对象'] + ') 非空');
  eq(keysOf(r), NK, 'numberOf(' + n['对象'] + ') 字段');
  if (r) eq(r['对象'], n['对象'], 'numberOf(' + n['对象'] + ') 对象');
}
eq(M.numberOf('量子纠缠与暗物质'), null, 'numberOf 未匹配 null');
eq(M.numberOf(''), null, 'numberOf 空输入 null');
fnNull('numberOf');
has(JSON.stringify(M.numberOf('雷电电流')), '2×10⁴ A', 'numberOf(雷电电流)');
has(JSON.stringify(M.numberOf('雷电电压')), '10⁶ V', 'numberOf(雷电电压)');
has(JSON.stringify(M.numberOf('焦耳确定热量关系年份')), '1840', 'numberOf(焦耳年份)');
has(JSON.stringify(M.numberOf('3.6×10⁶ J')), '3.6×10⁶ J', 'numberOf 按数值查');
has(JSON.stringify(M.numberOf('2×10⁴ A')), '雷电', 'numberOf 按数值查雷电电流');

// ═════════ 板块 7：TRAPS ═════════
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
M.TRAPS_ENERGY.forEach((t, i) => checkTrap(t, 'TRAPS_ENERGY[' + i + ']'));
M.TRAPS_POWER.forEach((t, i) => checkTrap(t, 'TRAPS_POWER[' + i + ']'));
M.TRAPS_HEAT.forEach((t, i) => checkTrap(t, 'TRAPS_HEAT[' + i + ']'));

const NW = (q) => String(q).replace(/\s/g, '');
const seenQ = new Set();
for (const t of M.TRAPS) {
  const k = NW(t.q);
  ok(!seenQ.has(k), 'TRAPS 题干重复 ' + t.q.slice(0, 20));
  seenQ.add(k);
}
eq(M.TRAPS.length, M.TRAPS_ENERGY.length + M.TRAPS_POWER.length + M.TRAPS_HEAT.length, 'TRAPS 合并长度');
eq(M.TRAPS_ENERGY.length, 33, 'TRAPS_ENERGY 条数');
eq(M.TRAPS_POWER.length, 34, 'TRAPS_POWER 条数');
eq(M.TRAPS_HEAT.length, 33, 'TRAPS_HEAT 条数');

const cnt = (list, v) => list.filter((t) => t.a === v).length;
eq(cnt(M.TRAPS_ENERGY, '对'), 23, 'TRAPS_ENERGY 对数');
eq(cnt(M.TRAPS_ENERGY, '错'), 10, 'TRAPS_ENERGY 错数');
eq(cnt(M.TRAPS_POWER, '对'), 24, 'TRAPS_POWER 对数');
eq(cnt(M.TRAPS_POWER, '错'), 10, 'TRAPS_POWER 错数');
eq(cnt(M.TRAPS_HEAT, '对'), 23, 'TRAPS_HEAT 对数');
eq(cnt(M.TRAPS_HEAT, '错'), 10, 'TRAPS_HEAT 错数');
eq(cnt(M.TRAPS, '对'), 70, 'TRAPS 总对数');
eq(cnt(M.TRAPS, '错'), 30, 'TRAPS 总错数');
eq(M.TRAPS.filter((t) => t.ok === true).length, 70, 'TRAPS ok 为 true 的条数');

// trapOf 三级匹配
for (const t of M.TRAPS) {
  const r = M.trapOf(t.q);
  ok(r != null, 'trapOf 自命中 ' + t.q.slice(0, 16));
  if (r) eq(r.q, t.q, 'trapOf 自命中题干 ' + t.q.slice(0, 16));
}
eq(M.trapOf('量子纠缠与暗物质'), null, 'trapOf 未匹配 null');
eq(M.trapOf(''), null, 'trapOf 空输入 null');
fnNull('trapOf');
const t2 = M.trapOf('电能表两次示数之差');
ok(t2 != null, 'trapOf 二级包含匹配');
has(t2.q, '两次示数之差', 'trapOf 二级命中题干');
const t3 = M.trapOf('注意：电能表两次示数之差就是这段时间内消耗的电能。');
ok(t3 != null, 'trapOf 三级包含匹配');
has(t3.q, '两次示数之差', 'trapOf 三级命中题干');

// 关键陷阱内容校验
const findTrap = (sub) => M.TRAPS.find((t) => t.q.includes(sub));
has(findTrap('跟电流成正比').why, '二次方', '陷阱「跟电流成正比」why 指出二次方');
has(findTrap('跟电阻成反比').why, '成正比', '陷阱「跟电阻成反比」why 指出成正比');
has(findTrap('Q = IUt').why, 'I²Rt', '陷阱「Q = IUt」why 指出正确式子');
has(findTrap('电能全部变成了内能').why, '机械能', '陷阱「电能全部变内能」why 指出机械能');
has(findTrap('电阻越大，单位时间内产生的热量一定越多').why, '电压相同', '陷阱「电阻大产热多」why 指出前提');
has(findTrap('电炉丝比导线热是因为通过电炉丝的电流更大').why, '串联', '陷阱「电炉丝电流大」why 指出串联');
has(findTrap('并联电路中电阻大的支路产生的热量多').why, '电压相同', '陷阱「并联电阻大产热多」why 指出电压相同');
has(findTrap('散热可以消除电流的热效应').why, '导走', '陷阱「散热消除热效应」why 指出只是导走');
has(findTrap('额定功率越大，用电器的电阻一定越大').why, '越小', '陷阱「额定功率大电阻大」why 指出反而越小');
has(findTrap('电功率是表示电流做功多少的物理量').why, '快慢', '陷阱「电功率表示做功多少」why 指出快慢');
has(findTrap('度是功率的单位').why, '电能', '陷阱「度是功率单位」why 指出是电能单位');
has(findTrap('电能表两次示数相加').why, '相减', '陷阱「示数相加」why 指出相减');
has(findTrap('1 kW·h 等于 3.6×10³ J').why, '3.6×10⁶', '陷阱「3.6×10³」why 指出正确值');
has(findTrap('mA·h 是电荷量').why, '电压', '陷阱「mA·h 是电能」why 指出还要乘电压');
has(findTrap('电流做功的过程就是电能全部变成内能').why, '机械能', '陷阱「做功即全变内能」why 指出其他形式');
has(findTrap('只要知道通电时间就能算出').why, '电压', '陷阱「只知时间」why 指出还要电压电流');

// ═════════ 板块 8：汇总 ═════════
if (fails.length) {
  for (const f of fails.slice(0, 40)) console.log('✘ ' + f);
  if (fails.length > 40) console.log('... 还有 ' + (fails.length - 40) + ' 条');
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
