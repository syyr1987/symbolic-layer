/**
 * phys_8b_u9_test.mjs —— 八下第九章「压强」测试层
 *
 * 八板块结构（与第一至八章一致）：
 *   0 导出清单与函数类型
 *   1 章扉页与骨架
 *   2 9.1 压强
 *   3 9.2 液体的压强
 *   4 9.3 大气压强
 *   5 9.4 跨学科实践 + 9.5 流体压强与流速 + 复习与提高
 *   6 查询函数（21 个）
 *   7 TRAPS 全量校验（100 条）
 *   8 汇总
 *
 * 运行：node phys_8b_u9_test.mjs
 */

import * as M from './phys_8b_u9.mjs';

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
const TK = '术语,定义,要点,注意';
const NMK = '对象,数值,含义,注意';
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
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `layerOf(${q}) 说明`);
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 四字段`);
  if (r) {
    has(r.层, layer, `layerOf(${q}) 层`);
    for (const [f, sub] of kws) has(r[f], sub, `layerOf(${q}) ${f}`);
  }
};

// ============ 板块 0 导出清单与函数类型 ============
console.log('== 板块 0 导出清单与函数类型 ==');

const OBJS = [
  'UNIT_OPENING', 'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO', 'S5_INTRO',
  'PRESSURE_DEMO', 'PRESSURE_DEF', 'PRESSURE_CHANGE',
  'LIQUID_PHENOMENA', 'LIQUID_FACTORS', 'LIQUID_EXPERIMENT', 'LIQUID_FORMULA', 'LIQUID_EXAMPLE',
  'CONNECTED_VESSEL', 'SHIP_LOCK',
  'ATMO_EXIST', 'ATMO_MEASURE', 'ATMO_STANDARD', 'BAROMETER', 'ATMO_HEIGHT', 'BOILING_POINT',
  'PUMP', 'PUMP_MAKE',
  'FLOW_RULE', 'WING_LIFT', 'FLOW_SENSOR',
  'UNIT_SKELETON', 'CONCEPT_MAP',
];
const ARRS = {
  S1_EXERCISES: 6, S2_EXERCISES: 6, S3_EXERCISES: 4, S4_EXERCISES: 3, S5_EXERCISES: 4,
  REVIEW_EXERCISES: 9, TERM_LIST: 27, NUM_LIST: 68,
  TRAPS: 100, TRAPS_PRESSURE: 34, TRAPS_STATIC: 43, TRAPS_FLOW: 23,
};
const COVER_FNS = [
  'layerOf', 'pressureOf', 'pressureDemoOf', 'liquidOf', 'liquidExpOf', 'liquidFormulaOf',
  'connectedOf', 'shipLockOf', 'atmoOf', 'atmoMeasureOf', 'barometerOf', 'atmoHeightOf',
  'boilingOf', 'pumpOf', 'flowOf', 'wingOf', 'scientistOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

eq(Object.keys(M).length, 66, '导出总数');
eq(OBJS.length, 29, '对象常量个数');
eq(OBJS.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k])).length, 29, '29 个对象常量全部存在且为对象');
for (const k of OBJS) arr(Object.keys(M[k]), `${k} 有字段`);

for (const [k, n] of Object.entries(ARRS)) {
  arr(M[k], `${k} 非空`);
  eq(M[k].length, n, `${k} 长度`);
}

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

eq(COVER_FNS.length, 21, 'COVER_FNS 个数');
eq(COVER_FNS.filter((f) => typeof M[f] === 'function').length, 21, '21 个查询函数全部存在且为函数');
eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 21, '函数总数');

// ============ 板块 1 章扉页与骨架 ============
console.log('== 板块 1 章扉页与骨架 ==');

const UO = M.UNIT_OPENING;
eq(keysOf(UO), 'book,chapter,title,intro,sections,page_start,page_end,note', 'UNIT_OPENING 字段');
eq(UO.book, '人教版物理八年级下册', 'UNIT_OPENING 册别');
eq(UO.chapter, '第九章', 'UNIT_OPENING 章号');
eq(UO.title, '压强', 'UNIT_OPENING 章名');
has(UO.intro, '奋斗者', 'UNIT_OPENING 引言含奋斗者号');
has(UO.intro, '2 000 个人', 'UNIT_OPENING 引言含 2000 人');
eq(UO.page_start, 39, 'UNIT_OPENING 起始书页');
eq(UO.page_end, 62, 'UNIT_OPENING 结束书页');
eq(UO.sections.length, 5, 'UNIT_OPENING 五节');
eq(UO.sections.map((x) => x.no).join(','), '9.1,9.2,9.3,9.4,9.5', 'UNIT_OPENING 节号序列');
eq(UO.sections[0].layer, '压强层', 'UNIT_OPENING 9.1 归压强层');
eq(UO.sections[1].layer, '静流体层', 'UNIT_OPENING 9.2 归静流体层');
eq(UO.sections[2].layer, '静流体层', 'UNIT_OPENING 9.3 归静流体层');
eq(UO.sections[3].layer, '静流体层', 'UNIT_OPENING 9.4 归静流体层');
eq(UO.sections[4].layer, '动流体层', 'UNIT_OPENING 9.5 归动流体层');
has(UO.sections[3].title, '抽水机', 'UNIT_OPENING 9.4 是跨学科实践');
has(UO.note, '跨学科实践', 'UNIT_OPENING 备注说明 9.4 性质');
has(UO.note, '反转', 'UNIT_OPENING 备注点出 9.5 是反转');

const US = M.UNIT_SKELETON;
eq(keysOf(US), 'chain,sections,singleCriterion,note', 'UNIT_SKELETON 字段');
has(US.chain, 'p=F/S', 'UNIT_SKELETON 链条含 p=F/S');
has(US.chain, 'p=ρgh', 'UNIT_SKELETON 链条含 p=ρgh');
has(US.chain, '760', 'UNIT_SKELETON 链条含 760 mm');
has(US.chain, '抽水机', 'UNIT_SKELETON 链条含抽水机');
has(US.chain, '流速越大压强越小', 'UNIT_SKELETON 链条末端是流速判据');
eq(US.sections.length, 5, 'UNIT_SKELETON 五节');
has(US.singleCriterion, '谁在压', 'UNIT_SKELETON 单一判据含谁在压');
has(US.singleCriterion, 'p=F/S', 'UNIT_SKELETON 单一判据含 p=F/S');
has(US.singleCriterion, 'p=ρgh', 'UNIT_SKELETON 单一判据含 p=ρgh');
has(US.singleCriterion, '流速越大的地方压强越小', 'UNIT_SKELETON 单一判据含流速判据');
has(US.note, '它们都是流体静止时的压强', 'UNIT_SKELETON 备注引教材原句');
has(US.note, '唯一把判据反转', 'UNIT_SKELETON 备注说明 9.5 独立成层理由');

const CM = M.CONCEPT_MAP;
eq(keysOf(CM), 'center,branches,note', 'CONCEPT_MAP 字段');
eq(CM.center, '压强', 'CONCEPT_MAP 中心');
eq(CM.branches.length, 3, 'CONCEPT_MAP 三分支');
has(CM.branches[0].name, '压强层', 'CONCEPT_MAP 分支1 是压强层');
has(CM.branches[1].name, '静流体层', 'CONCEPT_MAP 分支2 是静流体层');
has(CM.branches[2].name, '动流体层', 'CONCEPT_MAP 分支3 是动流体层');
arr(CM.branches[0].items, 'CONCEPT_MAP 分支1 有 items');
arr(CM.branches[1].items, 'CONCEPT_MAP 分支2 有 items');
arr(CM.branches[2].items, 'CONCEPT_MAP 分支3 有 items');
has(CM.branches[1].items.join(','), '连通器', 'CONCEPT_MAP 静流体层含连通器');
has(CM.branches[1].items.join(','), '托里拆利实验', 'CONCEPT_MAP 静流体层含托里拆利');
has(CM.branches[1].items.join(','), '活塞式抽水机', 'CONCEPT_MAP 静流体层含抽水机');
has(CM.branches[2].items.join(','), '机翼升力', 'CONCEPT_MAP 动流体层含机翼升力');
has(CM.note, '相反', 'CONCEPT_MAP 备注说明判据相反');

const INTROS = [
  ['S1_INTRO', '9.1', '压强', 'question', '雪', 'views', '北极熊'],
  ['S2_INTRO', '9.2', '液体的压强', 'question', '冰', 'phenomena', '喷泉'],
  ['S3_INTRO', '9.3', '大气压强', 'question', '流动', 'evidence', '吸盘'],
  ['S5_INTRO', '9.5', '流体压强与流速的关系', 'question', '纸条', 'discover', '流体'],
];
for (const [k, no, title, qf, qsub, sf, ssub] of INTROS) {
  const v = M[k];
  eq(v.no, no, `${k} 节号`);
  eq(v.title, title, `${k} 节名`);
  has(v[qf], qsub, `${k} 问题`);
  has(v[sf], ssub, `${k} ${sf}`);
  str(v.moral, `${k} moral`);
}
const S4 = M.S4_INTRO;
eq(S4.no, '9.4', 'S4_INTRO 节号');
has(S4.title, '抽水机', 'S4_INTRO 节名含抽水机');
has(S4.project, '活塞式抽水机', 'S4_INTRO 项目含活塞式抽水机');
eq(S4.tasks.length, 3, 'S4_INTRO 三项任务');
has(S4.tasks[0], '结构', 'S4_INTRO 任务1 了解结构');
has(S4.tasks[1], '设计', 'S4_INTRO 任务2 设计');
has(S4.tasks[2], '制作', 'S4_INTRO 任务3 制作');
str(S4.moral, 'S4_INTRO moral');
has(M.S5_INTRO.discover, '它们都是流体静止时的压强', 'S5_INTRO 含全章分水岭原句');
has(M.S1_INTRO.moral, '受力面积', 'S1_INTRO moral 点出受力面积');
has(M.S3_INTRO.moral, '看不见', 'S3_INTRO moral 点出空气看不见');

// ============ 板块 2 9.1 压强 ============
console.log('== 板块 2 9.1 压强 ==');

const PD = M.PRESSURE_DEMO;
eq(keysOf(PD), 'name,setup,variable,result,conclusion,keyPoint', 'PRESSURE_DEMO 字段');
has(PD.name, '海绵', 'PRESSURE_DEMO 名含海绵');
has(PD.setup, '9.1-3', 'PRESSURE_DEMO 装置引图号');
has(PD.setup, '钩码', 'PRESSURE_DEMO 装置含钩码');
has(PD.variable, '甲与乙', 'PRESSURE_DEMO 变量甲对乙');
has(PD.variable, '乙与丙', 'PRESSURE_DEMO 变量乙对丙');
has(PD.variable, '受力面积相同', 'PRESSURE_DEMO 变量甲对乙控制面积');
has(PD.variable, '压力相同', 'PRESSURE_DEMO 变量乙对丙控制压力');
has(PD.result, '压力越大', 'PRESSURE_DEMO 结果含压力越大');
has(PD.result, '受力面积越小', 'PRESSURE_DEMO 结果含面积越小');
has(PD.conclusion, '受力面积有关', 'PRESSURE_DEMO 结论含面积有关');
has(PD.keyPoint, '两组对照', 'PRESSURE_DEMO 要点点出两组对照');

const PDEF = M.PRESSURE_DEF;
eq(keysOf(PDEF), 'define,formula,unit,pascal,example,keyPoint', 'PRESSURE_DEF 字段');
has(PDEF.define, '受力面积之比', 'PRESSURE_DEF 定义含面积之比');
has(PDEF.define, '压强', 'PRESSURE_DEF 定义含压强');
has(PDEF.formula, 'p = F/S', 'PRESSURE_DEF 公式');
has(PDEF.unit, '牛每平方米', 'PRESSURE_DEF 单位');
has(PDEF.pascal, '帕斯卡', 'PRESSURE_DEF 帕斯卡');
has(PDEF.pascal, '1 Pa = 1 N/m²', 'PRESSURE_DEF 帕的换算');
eq(keysOf(PDEF.example), 'question,solve,answer,keyPoint', 'PRESSURE_DEF.example 字段');
has(PDEF.example.question, '3 N', '例题含 3 N');
has(PDEF.example.question, '5×10⁻² m²', '例题含 5×10⁻² m²');
has(PDEF.example.solve, '60 Pa', '例题解答含 60 Pa');
has(PDEF.example.solve, 'F = G', '例题解答用二力平衡');
has(PDEF.example.answer, '60 Pa', '例题答案 60 Pa');
has(PDEF.example.keyPoint, '二力平衡', '例题要点点出二力平衡');
has(PDEF.keyPoint, '比值', 'PRESSURE_DEF 要点点出比值');

const PC = M.PRESSURE_CHANGE;
eq(keysOf(PC), 'rule,increase,decrease,limit,keyPoint', 'PRESSURE_CHANGE 字段');
has(PC.rule, '增大压力', 'PRESSURE_CHANGE 规则含增大压力');
has(PC.rule, '减小受力面积', 'PRESSURE_CHANGE 规则含减小面积');
has(PC.increase, '篆刻刀', 'PRESSURE_CHANGE 增大压强举例篆刻刀');
has(PC.increase, '破窗锤', 'PRESSURE_CHANGE 增大压强举例破窗锤');
has(PC.decrease, '枕木', 'PRESSURE_CHANGE 减小压强举例枕木');
has(PC.decrease, '履带', 'PRESSURE_CHANGE 减小压强举例履带');
has(PC.limit, '限度', 'PRESSURE_CHANGE 限度');
has(PC.limit, '轴重', 'PRESSURE_CHANGE 限度含轴重');
has(PC.limit, '平板货车', 'PRESSURE_CHANGE 限度含平板货车');
has(PC.keyPoint, '受力面积', 'PRESSURE_CHANGE 要点点出受力面积');

const S1 = M.S1_EXERCISES;
const S1ANS = [
  ['9.1-1', '小格', '500 N'],
  ['9.1-2', '2.5×10⁵ Pa', '4×10⁸ Pa'],
  ['9.1-3', '磨', '背带'],
  ['9.1-4', '脚掌', '压强'],
  ['9.1-5', '1 920', '1.92×10⁴ N'],
  ['9.1-6', '书包', '680 N'],
];
for (let i = 0; i < S1.length; i++) {
  const e = S1[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S1_EXERCISES[${i}] 字段`);
  eq(e.no, S1ANS[i][0], `S1_EXERCISES[${i}] 题号`);
  str(e.question, `S1_EXERCISES[${i}] question`);
  has(e.answer, S1ANS[i][1], `S1_EXERCISES[${i}] answer 含 ${S1ANS[i][1]}`);
  has(e.answer, S1ANS[i][2], `S1_EXERCISES[${i}] answer 含 ${S1ANS[i][2]}`);
  str(e.keyPoint, `S1_EXERCISES[${i}] keyPoint`);
}
has(S1[1].question, '5×10⁻⁴ cm²', '9.1-2 图钉尖面积是 5×10⁻⁴ cm²');
has(S1[1].answer, '1 600', '9.1-2 压强差 1600 倍');
has(S1[4].answer, '0.7056', '9.1-5 两条履带总面积 0.7056 m²');
has(S1[4].answer, '2.7×10⁴ Pa', '9.1-5 压强约 2.7×10⁴ Pa');
has(S1[4].keyPoint, '乘 2', '9.1-5 要点提醒每条履带要乘 2');

// ============ 板块 3 9.2 液体的压强 ============
console.log('== 板块 3 9.2 液体的压强 ==');

const LP = M.LIQUID_PHENOMENA;
eq(keysOf(LP), 'side,bottom,up,flow,keyPoint', 'LIQUID_PHENOMENA 字段');
has(LP.side, '侧壁', 'LIQUID_PHENOMENA 侧壁');
has(LP.bottom, '底部', 'LIQUID_PHENOMENA 底部');
has(LP.up, '向上', 'LIQUID_PHENOMENA 向上');
has(LP.flow, '各个方向', 'LIQUID_PHENOMENA 各方向');
has(LP.flow, '流动性', 'LIQUID_PHENOMENA 流动性');
has(LP.keyPoint, '能流动', 'LIQUID_PHENOMENA 要点点出能流动');

const LF2 = M.LIQUID_FACTORS;
eq(keysOf(LF2), 'depth,density,keyPoint', 'LIQUID_FACTORS 字段');
has(LF2.depth, '深度', 'LIQUID_FACTORS 深度');
has(LF2.depth, '射得越来越近', 'LIQUID_FACTORS 深度现象');
has(LF2.density, '密度', 'LIQUID_FACTORS 密度');
has(LF2.density, '酒精', 'LIQUID_FACTORS 密度现象含酒精');
has(LF2.keyPoint, '猜想', 'LIQUID_FACTORS 要点点出猜想来源');

const LE = M.LIQUID_EXPERIMENT;
eq(keysOf(LE), 'name,device,steps,conclusion,keyPoint', 'LIQUID_EXPERIMENT 字段');
has(LE.name, '探究液体压强', 'LIQUID_EXPERIMENT 名');
has(LE.device, '橡皮膜', 'LIQUID_EXPERIMENT 装置含橡皮膜');
has(LE.device, 'U 形管', 'LIQUID_EXPERIMENT 装置含 U 形管');
has(LE.device, '高度差', 'LIQUID_EXPERIMENT 装置含高度差');
eq(LE.steps.length, 3, 'LIQUID_EXPERIMENT 三步');
has(LE.steps[0], '各个方向', 'LIQUID_EXPERIMENT 步骤1 查方向');
has(LE.steps[1], '深度', 'LIQUID_EXPERIMENT 步骤2 查深度');
has(LE.steps[2], '密度', 'LIQUID_EXPERIMENT 步骤3 查密度');
has(LE.conclusion, '同一深度', 'LIQUID_EXPERIMENT 结论同深度');
has(LE.conclusion, '深度越大，压强越大', 'LIQUID_EXPERIMENT 结论深度');
has(LE.conclusion, '密度越大，压强越大', 'LIQUID_EXPERIMENT 结论密度');
has(LE.keyPoint, '控制变量', 'LIQUID_EXPERIMENT 要点点出控制变量');

const LFo = M.LIQUID_FORMULA;
eq(keysOf(LFo), 'derive,result,method,note,keyPoint', 'LIQUID_FORMULA 字段');
has(LFo.derive, '液柱', 'LIQUID_FORMULA 推导含液柱');
has(LFo.derive, 'V = Sh', 'LIQUID_FORMULA 推导含 V=Sh');
has(LFo.derive, 'ρShg', 'LIQUID_FORMULA 推导含 ρShg');
has(LFo.result, 'p = ρgh', 'LIQUID_FORMULA 结果');
has(LFo.method, '演绎推理', 'LIQUID_FORMULA 方法');
has(LFo.note, 'kg/m³', 'LIQUID_FORMULA 单位要求密度');
has(LFo.note, '单位要用 m', 'LIQUID_FORMULA 单位要求深度');
has(LFo.keyPoint, '静止', 'LIQUID_FORMULA 要点点出静止前提');

const LEx = M.LIQUID_EXAMPLE;
eq(keysOf(LEx), 'question,solve,answer,keyPoint', 'LIQUID_EXAMPLE 字段');
has(LEx.question, '万米深海', 'LIQUID_EXAMPLE 题干');
has(LEx.solve, '10⁸ Pa', 'LIQUID_EXAMPLE 解答含 10⁸ Pa');
has(LEx.solve, '1.2×10⁶ N', 'LIQUID_EXAMPLE 解答含 1.2×10⁶ N');
has(LEx.answer, '2 000 个人', 'LIQUID_EXAMPLE 答案含 2000 人');
has(LEx.keyPoint, 'p=F/S 的反用', 'LIQUID_EXAMPLE 要点点出反用');

const CV = M.CONNECTED_VESSEL;
eq(keysOf(CV), 'define,rule,proof,life,keyPoint', 'CONNECTED_VESSEL 字段');
has(CV.define, '上端开口', 'CONNECTED_VESSEL 定义上端开口');
has(CV.define, '下端连通', 'CONNECTED_VESSEL 定义下端连通');
has(CV.rule, '高度总是相同的', 'CONNECTED_VESSEL 规则液面相平');
has(CV.rule, '相同的液体', 'CONNECTED_VESSEL 规则前提同种液体');
has(CV.rule, '不流动', 'CONNECTED_VESSEL 规则前提静止');
has(CV.proof, '二力平衡', 'CONNECTED_VESSEL 证明用二力平衡');
has(CV.proof, 'ρgh1S', 'CONNECTED_VESSEL 证明含 ρgh1S');
has(CV.life, '茶壶', 'CONNECTED_VESSEL 生活茶壶');
has(CV.life, '存水弯', 'CONNECTED_VESSEL 生活存水弯');
has(CV.keyPoint, '不是规定', 'CONNECTED_VESSEL 要点点出不是规定');

const SL = M.SHIP_LOCK;
eq(keysOf(SL), 'name,size,structure,steps,keyPoint', 'SHIP_LOCK 字段');
has(SL.name, '三峡船闸', 'SHIP_LOCK 名');
has(SL.name, '人造连通器', 'SHIP_LOCK 名点出人造连通器');
has(SL.size, '113 m', 'SHIP_LOCK 规模含 113 m');
has(SL.size, '1 621 m', 'SHIP_LOCK 规模含 1621 m');
has(SL.size, '5 个闸室', 'SHIP_LOCK 规模含 5 个闸室');
has(SL.size, '3 m 厚', 'SHIP_LOCK 规模含门厚 3 m');
has(SL.structure, '闸室', 'SHIP_LOCK 结构含闸室');
has(SL.structure, '阀门', 'SHIP_LOCK 结构含阀门');
eq(SL.steps.length, 4, 'SHIP_LOCK 四步');
has(SL.steps[0], '连通器', 'SHIP_LOCK 步骤1 造连通器');
has(SL.steps[0], '相平', 'SHIP_LOCK 步骤1 液面相平');
has(SL.steps[3], '驶向下游', 'SHIP_LOCK 步骤4 驶向下游');
has(SL.keyPoint, '连通器液面相平', 'SHIP_LOCK 要点点出唯一依据');

const S2 = M.S2_EXERCISES;
const S2ANS = [
  ['9.2-1', '向内凹', '深度'],
  ['9.2-2', '隔板', '深度'],
  ['9.2-3', '1.75×10⁶ Pa', '175 m'],
  ['9.2-4', '底面积', '液面更高'],
  ['9.2-5', '连通器', '臭气'],
  ['9.2-6', '连通器', '水平'],
];
for (let i = 0; i < S2.length; i++) {
  const e = S2[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S2_EXERCISES[${i}] 字段`);
  eq(e.no, S2ANS[i][0], `S2_EXERCISES[${i}] 题号`);
  str(e.question, `S2_EXERCISES[${i}] question`);
  has(e.answer, S2ANS[i][1], `S2_EXERCISES[${i}] answer 含 ${S2ANS[i][1]}`);
  has(e.answer, S2ANS[i][2], `S2_EXERCISES[${i}] answer 含 ${S2ANS[i][2]}`);
  str(e.keyPoint, `S2_EXERCISES[${i}] keyPoint`);
}
has(S2[2].question, '185 m', '9.2-3 坝高 185 m');
has(S2[2].answer, '175 m', '9.2-3 答案用 175 m 代入');
has(S2[2].keyPoint, '不是坝高', '9.2-3 要点提醒不是坝高');

// ============ 板块 4 9.3 大气压强 ============
console.log('== 板块 4 9.3 大气压强 ==');

const AE = M.ATMO_EXIST;
eq(keysOf(AE), 'evidence1,evidence2,proof,keyPoint', 'ATMO_EXIST 字段');
has(AE.evidence1, '吸盘', 'ATMO_EXIST 证据1 吸盘');
has(AE.evidence1, '9.3-1', 'ATMO_EXIST 证据1 引图号');
has(AE.evidence2, '硬纸片', 'ATMO_EXIST 证据2 硬纸片');
has(AE.evidence2, '大气向上压', 'ATMO_EXIST 证据2 大气向上压');
has(AE.proof, '扎一个小孔', 'ATMO_EXIST 反证扎孔');
has(AE.proof, '内外大气压强相等', 'ATMO_EXIST 反证内外相等');
has(AE.keyPoint, '一通一断', 'ATMO_EXIST 要点点出一通一断');

const AM = M.ATMO_MEASURE;
eq(keysOf(AM), 'name,steps,tilt,principle,keyPoint', 'ATMO_MEASURE 字段');
has(AM.name, '托里拆利', 'ATMO_MEASURE 名含托里拆利');
has(AM.steps, '1 m', 'ATMO_MEASURE 步骤管长 1 m');
has(AM.steps, '760 mm', 'ATMO_MEASURE 步骤高度差 760 mm');
has(AM.steps, '水银槽', 'ATMO_MEASURE 步骤水银槽');
has(AM.tilt, '高度差不发生变化', 'ATMO_MEASURE 倾斜高度差不变');
has(AM.principle, '真空', 'ATMO_MEASURE 原理上方真空');
has(AM.principle, '等于这段水银柱产生的压强', 'ATMO_MEASURE 原理数值相等');
has(AM.keyPoint, '不是管子的长度', 'ATMO_MEASURE 要点点出与管长无关');

const AS = M.ATMO_STANDARD;
eq(keysOf(AS), 'value,rough,who,keyPoint', 'ATMO_STANDARD 字段');
has(AS.value, '1.013×10⁵ Pa', 'ATMO_STANDARD 数值');
has(AS.value, '13.6×10³ kg/m³', 'ATMO_STANDARD 水银密度');
has(AS.value, '0.76 m', 'ATMO_STANDARD 柱高 0.76 m');
has(AS.rough, '1×10⁵ Pa', 'ATMO_STANDARD 粗略取值');
has(AS.who, '托里拆利', 'ATMO_STANDARD 人物');
has(AS.who, '意大利', 'ATMO_STANDARD 国籍');
has(AS.who, 'p0', 'ATMO_STANDARD 符号 p0');
has(AS.keyPoint, '换算结果', 'ATMO_STANDARD 要点点出换算是换算结果');

const BA = M.BAROMETER;
eq(keysOf(BA), 'mercury,metal,keyPoint', 'BAROMETER 字段');
has(BA.mercury, '刻度尺', 'BAROMETER 水银式含刻度尺');
has(BA.mercury, '水银柱的高度', 'BAROMETER 水银式读高度');
has(BA.metal, '金属盒', 'BAROMETER 金属盒式');
has(BA.metal, '无液气压计', 'BAROMETER 金属盒别名');
has(BA.metal, '波纹状真空金属盒', 'BAROMETER 金属盒结构');
has(BA.keyPoint, '界面', 'BAROMETER 要点点出界面');

const AH = M.ATMO_HEIGHT;
eq(keysOf(AH), 'experiment,result,rule,keyPoint', 'ATMO_HEIGHT 字段');
has(AH.experiment, '塑料管', 'ATMO_HEIGHT 装置含塑料管');
has(AH.experiment, '电梯', 'ATMO_HEIGHT 装置用电梯');
has(AH.experiment, '3 cm', 'ATMO_HEIGHT 水柱升 3 cm');
has(AH.result, '大气压在逐渐减小', 'ATMO_HEIGHT 结果大气压减小');
has(AH.rule, '3 000 m', 'ATMO_HEIGHT 规律适用范围');
has(AH.rule, '10 m', 'ATMO_HEIGHT 规律每 10 m');
has(AH.rule, '100 Pa', 'ATMO_HEIGHT 规律减小 100 Pa');
has(AH.keyPoint, '托里拆利管', 'ATMO_HEIGHT 要点类比托里拆利管');

const BP = M.BOILING_POINT;
eq(keysOf(BP), 'standard,plateau,post,keyPoint', 'BOILING_POINT 字段');
has(BP.standard, '100 °C', 'BOILING_POINT 标准沸点 100 °C');
has(BP.standard, '大气压的减小', 'BOILING_POINT 标准气压减小沸点降低');
has(BP.plateau, '90 °C', 'BOILING_POINT 青藏高原低于 90 °C');
has(BP.post, '85 °C', 'BOILING_POINT 哨所不足 85 °C');
has(BP.post, '压力锅', 'BOILING_POINT 哨所用压力锅');
has(BP.keyPoint, '饱和蒸气压', 'BOILING_POINT 要点点出饱和蒸气压');

const S3 = M.S3_EXERCISES;
const S3ANS = [
  ['9.3-1', '扎一个小孔', '大气压'],
  ['9.3-2', '不会影响', '空气'],
  ['9.3-3', '5.3×10³ N', '横截面积'],
  ['9.3-4', '4.5×10⁶ N', '下表面'],
];
for (let i = 0; i < S3.length; i++) {
  const e = S3[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S3_EXERCISES[${i}] 字段`);
  eq(e.no, S3ANS[i][0], `S3_EXERCISES[${i}] 题号`);
  str(e.question, `S3_EXERCISES[${i}] question`);
  has(e.answer, S3ANS[i][1], `S3_EXERCISES[${i}] answer 含 ${S3ANS[i][1]}`);
  has(e.answer, S3ANS[i][2], `S3_EXERCISES[${i}] answer 含 ${S3ANS[i][2]}`);
  str(e.keyPoint, `S3_EXERCISES[${i}] keyPoint`);
}
has(S3[2].question, '26 cm', '9.3-3 压力锅直径 26 cm');
has(S3[3].question, '45 m²', '9.3-4 屋顶 45 m²');

// ============ 板块 5 9.4 + 9.5 + 复习与提高 ============
console.log('== 板块 5 9.4 + 9.5 + 复习与提高 ==');

const PU = M.PUMP;
eq(keysOf(PU), 'name,structure,principle,steps,keyPoint', 'PUMP 字段');
eq(PU.name, '活塞式抽水机', 'PUMP 名');
has(PU.structure, 'A、B', 'PUMP 结构含 A、B 两阀门');
has(PU.structure, '只能向上开启', 'PUMP 结构阀门只向上开');
has(PU.principle, '阀门 A 受到大气压的作用而关闭', 'PUMP 原理提活塞关 A');
has(PU.principle, '推开阀门 B', 'PUMP 原理开 B');
has(PU.principle, '冲开阀门 A', 'PUMP 原理压活塞开 A');
has(PU.steps, '连续不断地流出', 'PUMP 步骤连续出水');
has(PU.keyPoint, '不产生任何向上的力', 'PUMP 要点点出不产生力');

const PM = M.PUMP_MAKE;
eq(keysOf(PM), 'materials,steps,keyPoint', 'PUMP_MAKE 字段');
has(PM.materials, '洗涤液', 'PUMP_MAKE 材料洗涤液瓶');
has(PM.materials, '玻璃球', 'PUMP_MAKE 材料玻璃球');
has(PM.materials, '橡皮膏', 'PUMP_MAKE 材料橡皮膏');
eq(PM.steps.length, 8, 'PUMP_MAKE 八步');
has(PM.steps[0], '瓶底', 'PUMP_MAKE 步骤1 剪瓶底');
has(PM.steps[4], '孔 A', 'PUMP_MAKE 步骤5 打孔 A');
has(PM.steps[6], '玻璃球', 'PUMP_MAKE 步骤7 玻璃球做阀门');
has(PM.steps[7], '浸入水中', 'PUMP_MAKE 步骤8 浸入水中');
has(PM.keyPoint, '相反', 'PUMP_MAKE 要点两阀门开向相反');

const FR = M.FLOW_RULE;
eq(keysOf(FR), 'paper,paper2,conclusion,keyPoint', 'FLOW_RULE 字段');
has(FR.paper, '纸条', 'FLOW_RULE 纸条实验');
has(FR.paper, '向上运动', 'FLOW_RULE 纸条向上');
has(FR.paper, '上方气压变小', 'FLOW_RULE 纸条上方气压变小');
has(FR.paper2, '两张纸', 'FLOW_RULE 两张纸');
has(FR.paper2, '向中间靠拢', 'FLOW_RULE 两纸靠拢');
has(FR.conclusion, '流速越大的位置', 'FLOW_RULE 结论流速越大');
has(FR.conclusion, '压强越小', 'FLOW_RULE 结论压强越小');
has(FR.keyPoint, '用形变反推压强', 'FLOW_RULE 要点点出反推');

const WL = M.WING_LIFT;
eq(keysOf(WL), 'shape,speed,pressure,result,keyPoint', 'WING_LIFT 字段');
has(WL.shape, '上表面弯曲', 'WING_LIFT 形状上凸');
has(WL.shape, '下表面比较平', 'WING_LIFT 形状下平');
has(WL.speed, '上方气流的速度较大', 'WING_LIFT 上方速度快');
has(WL.speed, '下方气流的速度较小', 'WING_LIFT 下方速度慢');
has(WL.pressure, '上表面的压强较小', 'WING_LIFT 上方压强小');
has(WL.pressure, '下表面的压强较大', 'WING_LIFT 下方压强大');
has(WL.result, '压力差', 'WING_LIFT 结果压力差');
has(WL.result, '升力', 'WING_LIFT 结果升力');
has(WL.result, '飞行姿态', 'WING_LIFT 结果飞行姿态');
has(WL.keyPoint, '四步', 'WING_LIFT 要点点出四步链');

const FS = M.FLOW_SENSOR;
eq(keysOf(FS), 'name,setup,principle,keyPoint', 'FLOW_SENSOR 字段');
has(FS.name, '传感器', 'FLOW_SENSOR 名含传感器');
has(FS.setup, '抽气机', 'FLOW_SENSOR 装置抽气机');
has(FS.setup, '细管内气体的流速', 'FLOW_SENSOR 装置细管流速大');
has(FS.setup, '三个气体压强传感器', 'FLOW_SENSOR 三个传感器');
has(FS.principle, '流速大的地方压强小', 'FLOW_SENSOR 原理');
has(FS.keyPoint, '管径', 'FLOW_SENSOR 要点点出改管径');

const S4E = M.S4_EXERCISES;
const S4ANS = [['9.4-1', '密封', '阀门'], ['9.4-2', '大气压', '10.1 m'], ['9.4-3', '密封', '橡胶圈']];
for (let i = 0; i < S4E.length; i++) {
  const e = S4E[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S4_EXERCISES[${i}] 字段`);
  eq(e.no, S4ANS[i][0], `S4_EXERCISES[${i}] 题号`);
  str(e.question, `S4_EXERCISES[${i}] question`);
  has(e.answer, S4ANS[i][1], `S4_EXERCISES[${i}] answer 含 ${S4ANS[i][1]}`);
  has(e.answer, S4ANS[i][2], `S4_EXERCISES[${i}] answer 含 ${S4ANS[i][2]}`);
  str(e.keyPoint, `S4_EXERCISES[${i}] keyPoint`);
}
has(S4E[1].answer, '大气压', '9.4-2 最大高度由大气压决定');

const S5 = M.S5_EXERCISES;
const S5ANS = [
  ['9.5-1', '流速大', '压强小'],
  ['9.5-2', '两船之间', '压强'],
  ['9.5-3', '安全线', '压强'],
  ['9.5-4', '吸管 A', '压强'],
];
for (let i = 0; i < S5.length; i++) {
  const e = S5[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S5_EXERCISES[${i}] 字段`);
  eq(e.no, S5ANS[i][0], `S5_EXERCISES[${i}] 题号`);
  str(e.question, `S5_EXERCISES[${i}] question`);
  has(e.answer, S5ANS[i][1], `S5_EXERCISES[${i}] answer 含 ${S5ANS[i][1]}`);
  has(e.answer, S5ANS[i][2], `S5_EXERCISES[${i}] answer 含 ${S5ANS[i][2]}`);
  str(e.keyPoint, `S5_EXERCISES[${i}] keyPoint`);
}
has(S5[0].question, '窗帘', '9.5-1 题干含窗帘');
has(S5[1].question, '奥林匹克号', '9.5-2 题干含奥林匹克号');
has(S5[2].question, '高铁', '9.5-3 题干含高铁');
has(S5[3].question, '吸管', '9.5-4 题干含吸管');

const RV = M.REVIEW_EXERCISES;
const RVANS = [
  ['复习-1', '手指', '压力大小相等'],
  ['复习-2', '质量', 'S'],
  ['复习-3', 'ρgh', '密度'],
  ['复习-4', '600 Pa', '2 000 Pa'],
  ['复习-5', '受力面积', '压强'],
  ['复习-6', '倒立', '深度'],
  ['复习-7', '同一水平面', '连通器'],
  ['复习-8', '大气压', '小孔'],
  ['复习-9', '1.1×10⁴', '压力'],
];
for (let i = 0; i < RV.length; i++) {
  const e = RV[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `REVIEW_EXERCISES[${i}] 字段`);
  eq(e.no, RVANS[i][0], `REVIEW_EXERCISES[${i}] 题号`);
  str(e.question, `REVIEW_EXERCISES[${i}] question`);
  has(e.answer, RVANS[i][1], `REVIEW_EXERCISES[${i}] answer 含 ${RVANS[i][1]}`);
  has(e.answer, RVANS[i][2], `REVIEW_EXERCISES[${i}] answer 含 ${RVANS[i][2]}`);
  str(e.keyPoint, `REVIEW_EXERCISES[${i}] keyPoint`);
}
has(RV[3].question, '340 g', '复习-4 杯质量 340 g');
has(RV[3].question, '28 cm²', '复习-4 底面积 28 cm²');
has(RV[3].question, '220 g', '复习-4 水质量 220 g');
has(RV[3].question, '6 cm', '复习-4 水深 6 cm');
has(RV[3].keyPoint, '看深度', '复习-4 要点点出两个压强看的东西不同');
has(RV[8].question, '1.1 m', '复习-9 水深 1.1 m');
has(RV[8].answer, '1.1×10⁴ N', '复习-9 压力 1.1×10⁴ N');

// ============ 板块 6 查询函数 ============
console.log('== 板块 6 查询函数 ==');

// --- layerOf ---
lf('动流体层', '动流体层', [['核心问题', '流速'], ['判据', '压强越小'], ['边界', '静止']]);
lf('9.5', '动流体层', [['判据', '相反']]);
lf('流速', '动流体层', [['核心问题', '压强']]);
lf('升力', '动流体层', [['判据', '压强越小']]);
lf('机翼', '动流体层', [['边界', '静止流体']]);
lf('流体压强与流速', '动流体层', [['核心问题', '流速']]);
lf('静流体层', '静流体层', [['核心问题', '静止'], ['判据', '水银柱'], ['边界', '一动']]);
lf('液体压强', '静流体层', [['核心问题', '静止不动']]);
lf('液体内部', '静流体层', [['判据', 'ρgh']]);
lf('大气压', '静流体层', [['判据', '水银柱']]);
lf('连通器', '静流体层', [['边界', '流体一动']]);
lf('托里拆利', '静流体层', [['核心问题', '压强由什么决定']]);
lf('抽水机', '静流体层', [['边界', '静止的流体']]);
lf('船闸', '静流体层', [['判据', 'ρgh']]);
lf('气压计', '静流体层', [['核心问题', '静止不动']]);
lf('9.2', '静流体层', [['判据', '密度和深度']]);
lf('9.3', '静流体层', [['边界', '换成动流体层']]);
lf('9.4', '静流体层', [['核心问题', '静止不动的时候']]);
lf('压强层', '压强层', [['核心问题', '作用效果'], ['判据', 'F/S'], ['边界', '固体压固体']]);
lf('压强', '压强层', [['判据', '受力面积']]);
lf('压力作用效果', '压强层', [['核心问题', '跟什么有关']]);
lf('帕斯卡', '压强层', [['判据', '压力除以受力面积']]);
lf('增大压强', '压强层', [['边界', '液体和气体']]);
lf('减小压强', '压强层', [['核心问题', '用一个量']]);
lf('9.1', '压强层', [['判据', '压力越大']]);
lf('本章', '三层', [['核心问题', '五节'], ['判据', '9.5'], ['边界', '静流体层']]);
lf('全章', '三层', [['判据', '9.1 抽出压强']]);
lf('三层', '三层', [['边界', '唯一反转判据']]);
lf('划分', '三层', [['核心问题', '怎么串起来']]);
lf('这一章', '三层', [['判据', '9.4']]);
lf('这一节', '三层', [['边界', '9.2、9.3、9.4']]);
lf('整章', '三层', [['核心问题', '整章五节']]);
lfe('浮力', '三层划分');
lfe('质量与密度', '三层划分');
lfe('欧姆定律', '三层划分');

// --- pressureOf ---
q4('pressureOf', '海绵', '压力作用效果演示', [['依据', '小桌'], ['要点', '受力面积'], ['注意', '两组对照']]);
q4('pressureOf', '压力作用效果', '压力作用效果演示', [['依据', '9.1-3']]);
q4('pressureOf', '小桌', '压力作用效果演示', [['依据', '钩码']]);
q4('pressureOf', '形变', '压力作用效果演示', [['要点', '受力面积有关']]);
q4('pressureOf', '演示', '压力作用效果演示', [['注意', '两个变量']]);
q4('pressureOf', '增大压强', '增大与减小压强', [['依据', '增大压力'], ['要点', '篆刻刀'], ['注意', '受力面积']]);
q4('pressureOf', '减小压强', '增大与减小压强', [['要点', '枕木']]);
q4('pressureOf', '超载', '增大与减小压强', [['依据', '减小压力']]);
q4('pressureOf', '履带', '增大与减小压强', [['要点', '履带']]);
q4('pressureOf', '轴重', '增大与减小压强', [['依据', '受力面积']]);
q4('pressureOf', '压强', '压强', [['依据', '受力面积之比'], ['要点', '帕斯卡'], ['注意', '比值']]);
q4('pressureOf', '压强的定义', '压强', [['依据', 'p = F/S']]);
q4('pressureOf', '压强公式', '压强', [['要点', '牛每平方米']]);
q4('pressureOf', '压强单位', '压强', [['要点', '1 Pa = 1 N/m²']]);
q4('pressureOf', '帕斯卡', '压强', [['依据', '压强']]);
q4('pressureOf', '怎么算压强', '压强', [['注意', '不是压力本身']]);
qe('pressureOf', '浮力', '压强本身');
qe('pressureOf', '密度公式', '压强本身');
qe('pressureOf', '欧姆定律', '压强本身');

// --- pressureDemoOf ---
q4('pressureDemoOf', '变量控制', '压力作用效果演示的变量控制', [['依据', '甲与乙'], ['要点', '乙与丙'], ['注意', '两组对照']]);
q4('pressureDemoOf', '海绵', '压力作用效果演示', [['依据', '小桌'], ['要点', '压力越大']]);
q4('pressureDemoOf', '甲乙丙', '压力作用效果演示', [['依据', '9.1-3']]);
q4('pressureDemoOf', '实验', '压力作用效果演示', [['要点', '受力面积越小']]);
qe('pressureDemoOf', '浮力', '海绵和小桌');

// --- liquidOf ---
q4('liquidOf', '各个方向', '液体压强的特点', [['依据', '侧壁'], ['要点', '流动性'], ['注意', '能流动']]);
q4('liquidOf', '侧壁', '液体压强的特点', [['依据', '喷出']]);
q4('liquidOf', '喷泉', '液体压强的特点', [['依据', '向上']]);
q4('liquidOf', '液体压强', '液体压强的特点', [['依据', '底部'], ['要点', '各个方向']]);
q4('liquidOf', '液体压强跟什么有关', '液体压强的影响因素猜想', [['依据', '深度'], ['要点', '密度'], ['注意', '现象']]);
q4('liquidOf', '深度', '液体压强的影响因素猜想', [['依据', '射得越来越近']]);
q4('liquidOf', '液体密度', '液体压强的影响因素猜想', [['依据', '酒精']]);
q4('liquidOf', '猜想', '液体压强的影响因素猜想', [['注意', '不能凭印象']]);
qe('liquidOf', '浮力', '液体压强的特点');
qe('liquidOf', '质量与密度', '液体压强的特点');

// --- liquidExpOf ---
q4('liquidExpOf', '压强计', '液体压强实验的装置', [['依据', '橡皮膜'], ['要点', '高度差'], ['注意', '不是液面高度']]);
q4('liquidExpOf', 'U形管', '液体压强实验的装置', [['依据', '空金属盒']]);
q4('liquidExpOf', '探头', '液体压强实验的装置', [['要点', '高度差']]);
q4('liquidExpOf', '实验步骤', '液体压强实验的步骤', [['依据', '各个方向'], ['要点', '三步'], ['注意', '控制变量']]);
q4('liquidExpOf', '实验结论', '液体压强实验的结论', [['依据', '同一深度'], ['要点', '密度'], ['注意', '深度相同']]);
q4('liquidExpOf', '液体压强实验', '实验：探究液体压强与哪些因素有关', [['依据', '压强计'], ['要点', '深度越大']]);
q4('liquidExpOf', '探究', '实验：探究液体压强与哪些因素有关', [['注意', '三步']]);
qe('liquidExpOf', '浮力', '压强计');

// --- liquidFormulaOf ---
q4('liquidFormulaOf', '推导', '液体压强公式的推导', [['依据', '液柱'], ['要点', 'p = ρgh'], ['注意', '静止']]);
q4('liquidFormulaOf', '液柱', '液体压强公式的推导', [['依据', 'ρShg']]);
q4('liquidFormulaOf', '演绎推理', '液体压强公式的推理方法', [['依据', '一般性'], ['要点', '演绎推理'], ['注意', '前提']]);
q4('liquidFormulaOf', '方法', '液体压强公式的推理方法', [['依据', '个别性']]);
q4('liquidFormulaOf', '单位要求', '液体压强公式的单位要求', [['依据', 'kg/m³'], ['要点', 'Pa'], ['注意', '量纲']]);
q4('liquidFormulaOf', '注意换算', '液体压强公式的单位要求', [['依据', '深度 h']]);
q4('liquidFormulaOf', 'p=ρgh', '液体压强公式', [['依据', 'p = ρgh'], ['要点', '受力面积无关'], ['注意', '静止']]);
q4('liquidFormulaOf', '液体压强公式', '液体压强公式', [['要点', 'ρgh']]);
qe('liquidFormulaOf', '浮力', 'p=ρgh');
qe('liquidFormulaOf', '密度公式', 'p=ρgh');

// --- connectedOf ---
q4('connectedOf', '连通器原理', '连通器的原理', [['依据', '二力平衡'], ['要点', '高度'], ['注意', '算出来的']]);
q4('connectedOf', '为什么液面相平', '连通器的原理', [['依据', 'ρgh1S']]);
q4('connectedOf', '证明', '连通器的原理', [['要点', '高度总是相同']]);
q4('connectedOf', '茶壶', '生活中的连通器', [['依据', '壶嘴'], ['要点', '存水弯'], ['注意', '水封住']]);
q4('connectedOf', '存水弯', '生活中的连通器', [['依据', '下水道']]);
q4('connectedOf', '连通器', '连通器', [['依据', '上端开口'], ['要点', '高度总是相同'], ['注意', '两个前提']]);
q4('connectedOf', '什么是连通器', '连通器', [['依据', '下端连通']]);
qe('connectedOf', '浮力', '连通器');

// --- shipLockOf ---
q4('shipLockOf', '船闸多大', '三峡船闸的规模', [['依据', '113 m'], ['要点', '5 个闸室'], ['注意', '分级消化']]);
q4('shipLockOf', '船闸结构', '三峡船闸的结构', [['依据', '闸室'], ['要点', '阀门'], ['注意', '四步']]);
q4('shipLockOf', '船闸怎么过船', '三峡船闸的工作过程', [['依据', '连通器'], ['要点', '相平'], ['注意', '造一个连通器']]);
q4('shipLockOf', '113米', '三峡船闸的规模', [['依据', '1 621 m']]);
q4('shipLockOf', '船闸', '三峡船闸', [['依据', '三峡船闸'], ['要点', '闸室'], ['注意', '连通器']]);
qe('shipLockOf', '浮力', '三峡船闸');

// --- atmoOf ---
q4('atmoOf', '吸盘', '大气压强的存在', [['依据', '硬纸片'], ['要点', '扎一个小孔'], ['注意', '一通一断']]);
q4('atmoOf', '怎么证明大气压', '大气压强的存在', [['依据', '吸附']]);
q4('atmoOf', '铁桶', '铁桶被压扁的实验', [['依据', '浇上冷水'], ['要点', '压扁'], ['注意', '形变']]);
q4('atmoOf', '浇冷水', '铁桶被压扁的实验', [['依据', '沸腾']]);
q4('atmoOf', '大气压', '大气压强', [['依据', '吸盘'], ['要点', '大量实验'], ['注意', '造一个里面没有空气的空间']]);
qe('atmoOf', '浮力', '大气压强的存在');

// --- atmoMeasureOf ---
q4('atmoMeasureOf', '真空', '托里拆利实验的原理', [['依据', '真空'], ['要点', '水银柱产生的压强'], ['注意', '不是管子的长度']]);
q4('atmoMeasureOf', '为什么', '托里拆利实验的原理', [['依据', '大气压支持']]);
q4('atmoMeasureOf', '标准大气压', '标准大气压', [['依据', '1.013×10⁵ Pa'], ['要点', '1×10⁵ Pa'], ['注意', '换算结果']]);
q4('atmoMeasureOf', '托里拆利', '托里拆利实验', [['依据', '760 mm'], ['要点', '高度差不发生变化'], ['注意', '不是管子的长度']]);
q4('atmoMeasureOf', '倾斜', '托里拆利实验', [['依据', '1 m']]);
q4('atmoMeasureOf', '大气压怎么测', '托里拆利实验', [['要点', '倾斜']]);
qe('atmoMeasureOf', '浮力', '托里拆利实验');

// --- barometerOf ---
q4('barometerOf', '金属盒', '金属盒气压计', [['依据', '波纹状真空金属盒'], ['要点', '指针'], ['注意', '界面']]);
q4('barometerOf', '无液气压计', '金属盒气压计', [['依据', '形变']]);
q4('barometerOf', '水银气压计', '水银气压计', [['依据', '刻度尺'], ['要点', '水银柱高度'], ['注意', '携带不便']]);
q4('barometerOf', '气压计', '气压计', [['依据', '水银'], ['要点', '金属盒'], ['注意', '位移']]);
qe('barometerOf', '浮力', '气压计');

// --- atmoHeightOf ---
q4('atmoHeightOf', '每升高10米', '大气压随高度变化的规律', [['依据', '3 000 m'], ['要点', '100 Pa'], ['注意', '平均值']]);
q4('atmoHeightOf', '3000米', '大气压随高度变化的规律', [['依据', '3 000 m']]);
q4('atmoHeightOf', '海拔', '大气压随高度变化', [['依据', '塑料管'], ['要点', '逐渐减小'], ['注意', '托里拆利管']]);
q4('atmoHeightOf', '电梯实验', '大气压随高度变化', [['依据', '3 cm']]);
qe('atmoHeightOf', '浮力', '高度');
qe('atmoHeightOf', '透镜成像规律', '高度');

// --- boilingOf ---
q4('boilingOf', '沸点', '沸点与大气压', [['依据', '100 °C'], ['要点', '90 °C'], ['注意', '饱和蒸气压']]);
q4('boilingOf', '压力锅', '沸点与大气压', [['依据', '100 °C']]);
q4('boilingOf', '高原煮不熟', '沸点与大气压', [['要点', '压力锅']]);
qe('boilingOf', '浮力', '沸点');

// --- pumpOf ---
q4('pumpOf', '最大高度', '活塞式抽水机能提升的最大高度', [['依据', '10.1 m'], ['要点', '大气压决定'], ['注意', '密封不严']]);
q4('pumpOf', '抽水机制作', '简易活塞式抽水机的制作', [['依据', '洗涤液'], ['要点', '瓶底'], ['注意', '相反']]);
q4('pumpOf', '抽水机原理', '活塞式抽水机的工作原理', [['依据', '阀门 A'], ['要点', '只能向上开启'], ['注意', '不产生任何向上的力']]);
q4('pumpOf', '阀门', '活塞式抽水机的工作原理', [['依据', '推开阀门 B']]);
q4('pumpOf', '抽水机', '活塞式抽水机', [['依据', '活塞'], ['要点', '两个只能向上开启的阀门'], ['注意', '大气压']]);
qe('pumpOf', '浮力', '活塞式抽水机');

// --- flowOf ---
q4('flowOf', '流速越大压强越小', '流体压强与流速的关系', [['依据', '流速越大的位置'], ['要点', '压强越小'], ['注意', '反转']]);
q4('flowOf', '结论', '流体压强与流速的关系', [['依据', '气体和液体']]);
q4('flowOf', '传感器', '用传感器研究气体压强与流速的关系', [['依据', '塑料管'], ['要点', '流速大的地方压强小'], ['注意', '管径']]);
q4('flowOf', '抽气机', '用传感器研究气体压强与流速的关系', [['依据', '三个气体压强传感器']]);
q4('flowOf', '什么是流体', '流体', [['依据', '流动性'], ['要点', '共同点'], ['注意', '静止时的压强']]);
q4('flowOf', '纸条', '流体压强与流速的小实验', [['依据', '两张纸'], ['要点', '流速越大'], ['注意', '用形变反推压强']]);
q4('flowOf', '两张纸', '流体压强与流速的小实验', [['依据', '向中间靠拢']]);
q4('flowOf', '流体', '流体压强与流速的关系', [['依据', '压强越小'], ['要点', '气体和液体'], ['注意', '反转']]);
qe('flowOf', '浮力', '流速跟压强');
qe('flowOf', '透镜成像规律', '流速跟压强');

// --- wingOf ---
q4('wingOf', '机翼', '飞机升力的产生', [['依据', '上表面弯曲'], ['要点', '压力差'], ['注意', '四步']]);
q4('wingOf', '飞机为什么能飞', '飞机升力的产生', [['依据', '下方气流的速度较小']]);
q4('wingOf', '升力', '飞机升力的产生', [['要点', '升力']]);
qe('wingOf', '浮力', '飞机升力');

// --- scientistOf ---
q4('scientistOf', '托里拆利', '托里拆利', [['依据', '760 mm'], ['要点', '水银柱的压强'], ['注意', '换成一个能直接量的长度']]);
q4('scientistOf', '帕斯卡', '帕斯卡', [['依据', '1 Pa = 1 N/m²'], ['要点', '帕斯卡'], ['注意', '很小的单位']]);
q4('scientistOf', '黄旭华', '黄旭华', [['依据', '300 m'], ['要点', '下潜越深'], ['注意', '深海压强']]);
q4('scientistOf', '谢宝金', '谢宝金', [['依据', '68 kg'], ['要点', '680 N'], ['注意', '增大受力面积']]);
q4('scientistOf', '马德堡', '马德堡半球实验', [['依据', '1654'], ['要点', '很大'], ['注意', '抽气是关键']]);
qe('scientistOf', '亚里士多德', '本章出现的人物');
qe('scientistOf', '浮力', '本章出现的人物');

// --- exerciseOf ---
q4('exerciseOf', '9.1练习', '9.1 练习与应用', [['依据', '6 题'], ['要点', '9.1-1'], ['注意', 'S1_EXERCISES']]);
q4('exerciseOf', '9.2练习', '9.2 练习与应用', [['依据', '6 题'], ['要点', '9.2-1']]);
q4('exerciseOf', '9.3练习', '9.3 练习与应用', [['依据', '4 题'], ['要点', '9.3-1']]);
q4('exerciseOf', '9.4展示交流', '9.4 展示交流', [['依据', '3 题'], ['要点', '9.4-1']]);
q4('exerciseOf', '9.5练习', '9.5 练习与应用', [['依据', '4 题'], ['要点', '9.5-1']]);
q4('exerciseOf', '复习与提高', '复习与提高', [['依据', '9 题'], ['要点', '复习-1']]);
q4('exerciseOf', '全部习题', '本章全部习题', [['依据', '32 题'], ['要点', '复习-9'], ['注意', '展示交流']]);
q4('exerciseOf', '题目', '本章全部习题', [['依据', '32 题']]);
q4('exerciseOf', '练习', '本章全部习题', [['要点', '9.1-1']]);
qe('exerciseOf', '问题', '本章习题');
qe('exerciseOf', '浮力', '本章习题');

// --- termOf 全量 ---
eq(M.TERM_LIST.length, 27, 'TERM_LIST 27 条');
for (const t of M.TERM_LIST) {
  const r = M.termOf(t.术语);
  eq(keysOf(r), TK, `termOf(${t.术语}) 四字段`);
  if (r) eq(r.术语, t.术语, `termOf(${t.术语}) 精确命中`);
  str(t.定义, `TERM ${t.术语} 定义`);
  str(t.要点, `TERM ${t.术语} 要点`);
  str(t.注意, `TERM ${t.术语} 注意`);
}
eq(M.termOf(''), null, 'termOf 空串返回 null');
eq(M.termOf(null), null, 'termOf null 返回 null');
eq(M.termOf('   '), null, 'termOf 纯空白返回 null');
eq(M.termOf('量子纠缠'), null, 'termOf 未匹配返回 null');
eq(M.termOf('船闸').术语, '船闸', 'termOf 短术语船闸精确命中');
eq(M.termOf('压强').术语, '压强', 'termOf 压强精确命中');
eq(M.termOf('深度').术语, '深度', 'termOf 深度精确命中');
eq(M.termOf('沸点').术语, '沸点', 'termOf 沸点精确命中');

// --- numberOf 全量 ---
eq(M.NUM_LIST.length, 68, 'NUM_LIST 68 条');
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  eq(keysOf(r), NMK, `numberOf(${n.对象}) 四字段`);
  if (r) eq(r.对象, n.对象, `numberOf(${n.对象}) 精确命中`);
  nonEmpty(n.数值, `NUM ${n.对象} 数值`);
  str(n.含义, `NUM ${n.对象} 含义`);
  str(n.注意, `NUM ${n.对象} 注意`);
}
let numBack = 0;
for (const n of M.NUM_LIST) {
  if (M.numberOf(n.数值)) numBack++;
}
eq(numBack, 68, 'NUM_LIST 68 条数值反查全部命中');
eq(M.numberOf(''), null, 'numberOf 空串返回 null');
eq(M.numberOf(null), null, 'numberOf null 返回 null');
eq(M.numberOf('   '), null, 'numberOf 纯空白返回 null');
eq(M.numberOf('量子纠缠'), null, 'numberOf 未匹配返回 null');
eq(M.numberOf('图钉尖的面积').数值, '5×10⁻⁴ cm²', 'numberOf 图钉尖面积');
eq(M.numberOf('标准大气压的数值').数值, '1.013×10⁵ Pa', 'numberOf 标准大气压');
eq(M.numberOf('水银的密度').数值, '13.6×10³ kg/m³', 'numberOf 水银密度');
eq(M.numberOf('水的沸点').数值, '100 °C', 'numberOf 水的沸点');

// ============ 板块 7 TRAPS 全量校验 ============
console.log('== 板块 7 TRAPS 全量校验 ==');

const T = M.TRAPS;
eq(T.length, 100, 'TRAPS 总数');
eq(M.TRAPS_PRESSURE.length, 34, 'TRAPS_PRESSURE 条数');
eq(M.TRAPS_STATIC.length, 43, 'TRAPS_STATIC 条数');
eq(M.TRAPS_FLOW.length, 23, 'TRAPS_FLOW 条数');
eq(M.TRAPS_PRESSURE.length + M.TRAPS_STATIC.length + M.TRAPS_FLOW.length, 100, '三组合计 100 条');
eq(M.TRAPS_PRESSURE.filter((t) => t.ok).length, 24, 'TRAPS_PRESSURE 对 24');
eq(M.TRAPS_PRESSURE.filter((t) => !t.ok).length, 10, 'TRAPS_PRESSURE 错 10');
eq(M.TRAPS_STATIC.filter((t) => t.ok).length, 30, 'TRAPS_STATIC 对 30');
eq(M.TRAPS_STATIC.filter((t) => !t.ok).length, 13, 'TRAPS_STATIC 错 13');
eq(M.TRAPS_FLOW.filter((t) => t.ok).length, 16, 'TRAPS_FLOW 对 16');
eq(M.TRAPS_FLOW.filter((t) => !t.ok).length, 7, 'TRAPS_FLOW 错 7');
eq(T.filter((t) => t.ok).length, 70, 'TRAPS 合计对 70');
eq(T.filter((t) => !t.ok).length, 30, 'TRAPS 合计错 30');

const norm = (x) => String(x == null ? '' : x).replace(/\s/g, '');
const seen = new Set();
let dup = 0;
for (let i = 0; i < T.length; i++) {
  const t = T[i];
  const p = `TRAPS[${i}]`;
  eq(keysOf(t), 'q,a,why,ok', `${p} 字段集合`);
  ok(typeof t.q === 'string' && t.q.length > 0, `${p} q 非空字符串`);
  ok(t.a === '对' || t.a === '错', `${p} a 只能是 对/错（实际 ${t.a}）`);
  ok(typeof t.ok === 'boolean', `${p} ok 是布尔`);
  eq(t.ok, t.a === '对', `${p} ok 与 a 一致`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${p} why 长度 ≥ 6`);
  ok(!t.q.includes("'"), `${p} q 不含单引号`);
  ok(!t.why.includes("'"), `${p} why 不含单引号`);
  ok(!t.q.includes('\\'), `${p} q 不含反斜杠`);
  ok(!t.why.includes('\\'), `${p} why 不含反斜杠`);
  const k = norm(t.q);
  if (seen.has(k)) dup++;
  seen.add(k);
  const r = M.trapOf(t.q);
  ok(r !== null && norm(r.q) === k, `${p} trapOf 自命中`);
  if (r) eq(r.a, t.a, `${p} 自命中答案一致`);
}
eq(dup, 0, '题干去空白后无重复');
eq(seen.size, 100, '题干唯一 100 条');

eq(M.trapOf(''), null, 'trapOf 空串返回 null');
eq(M.trapOf(null), null, 'trapOf null 返回 null');
eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
eq(M.trapOf('量子纠缠'), null, 'trapOf 未匹配返回 null');
ok(M.trapOf('压强就是压力') !== null, 'trapOf 短语部分匹配命中');
ok(M.trapOf(T[0].q.slice(0, 4)) !== null, 'trapOf 题干前缀命中');
ok(M.trapOf(T[0].q + '这是补充说明') !== null, 'trapOf 题干被包含命中');
eq(keysOf(M.trapOf(T[0].q)), 'q,a,why,ok', 'trapOf 返回四字段');

// 三组覆盖关键陷阱点
const TQ = T.map((t) => norm(t.q)).join('|');
for (const kw of ['压强就是压力', '单位是牛', '铺枕木', '只有向下', '跟容器底面积有关', '船闸是利用液体压强', '倾斜后水银柱的高度差会变大', '上方有空氣', '随着海拔升高，大气压会增大', '水的沸点会升高', '流速越大的位置，压强越大', '流体就是指液体', '与大气压无关', '站台边缘的空气压强会变大']) {
  has(TQ, norm(kw), `TRAPS 覆盖陷阱「${kw}」`);
}

// 覆盖率锚点：显式以 M.xxx 字面量引用，供覆盖率校验脚本识别（q4/qe 用字符串调用，正则抓不到）
const COVER_ANCHORS = [
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.pressureOf, M.pressureDemoOf, M.liquidOf, M.liquidExpOf, M.liquidFormulaOf,
  M.connectedOf, M.shipLockOf, M.atmoOf, M.atmoMeasureOf, M.barometerOf,
  M.atmoHeightOf, M.boilingOf, M.pumpOf, M.flowOf, M.wingOf, M.scientistOf, M.exerciseOf,
];
eq(COVER_ANCHORS.length, 22, '覆盖率锚点 22 项');
ok(COVER_ANCHORS.every((x) => x !== undefined && x !== null), '覆盖率锚点全部存在');

// ============ 板块 8 汇总 ============
console.log('== 板块 8 汇总 ==');

const total = pass + fails.length;
if (fails.length) {
  console.log('');
  for (const f of fails) console.log('FAIL: ' + f);
  console.log('');
  console.log(`${pass} / ${total} 通过，${fails.length} 条失败`);
  process.exit(1);
} else {
  console.log(`${pass} / ${total} 通过`);
  console.log('全部通过 ✔');
}
