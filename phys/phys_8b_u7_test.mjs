/**
 * phys_8b_u7_test.mjs —— 八下第七章「力」测试层
 * 8 个板块：导出清单 / 章扉页骨架 / 7.1 力 / 7.2 弹力 / 7.3 重力 / 材料与太空 / 查询函数 / TRAPS 全量
 */

import * as M from './phys_8b_u7.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const TK = '术语,定义,要点,注意';
const NMK = '对象,数值,含义,注意';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

// ---------- 板块 0：导出清单与函数类型 ----------
console.log('=== 板块 0：导出清单与函数类型');
eq(Object.keys(M).length, 55, '导出总数');

const FNS = [
  ['layerOf', '三层划分'],
  ['forceOf', '力的概念'],
  ['effectOf', '作用效果'],
  ['elementOf', '三要素与示意图'],
  ['mutualOf', '相互性'],
  ['elasticOf', '弹性与弹力'],
  ['gaugeOf', '弹簧测力计'],
  ['gravityOf', '重力'],
  ['materialOf', '材料力学性能'],
  ['historyOf', '航天史'],
  ['formulaOf', '公式'],
  ['experimentOf', '实验'],
  ['exerciseOf', '习题'],
  ['termOf', '术语'],
  ['numberOf', '数值'],
  ['trapOf', '判断题'],
];
for (const [f, n] of FNS) eq(typeof M[f], 'function', `导出函数 ${f}（${n}）`);

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 字段');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 字段');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 字段');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 字段');

const OBJS = ['UNIT_OPENING', 'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'FORCE_DEF', 'FORCE_EFFECT',
  'FORCE_ELEMENTS', 'FORCE_DIAGRAM', 'FORCE_MUTUAL', 'ELASTIC', 'ELASTIC_FORCE', 'SPRING_RULE',
  'GAUGE_USE', 'GAUGE_TYPES', 'MATERIAL_PROPERTY', 'GRAVITY_DEF', 'GRAVITY_EXPERIMENT',
  'GRAVITY_FORMULA', 'GRAVITY_EXAMPLE', 'GRAVITY_DIRECTION', 'GRAVITY_CENTER',
  'UNIVERSAL_GRAVITATION', 'SPACE_HISTORY', 'UNIT_SKELETON', 'CONCEPT_MAP'];
eq(OBJS.length, 25, '对象常量应有 25 个');
for (const k of OBJS) ok(M[k] && typeof M[k] === 'object', `对象常量 ${k} 存在`);

eq(M.S1_EXERCISES.length, 5, 'S1_EXERCISES 题数');
eq(M.S2_EXERCISES.length, 4, 'S2_EXERCISES 题数');
eq(M.S3_EXERCISES.length, 5, 'S3_EXERCISES 题数');
eq(M.REVIEW_EXERCISES.length, 5, 'REVIEW_EXERCISES 题数');
eq(M.S1_EXERCISES.length + M.S2_EXERCISES.length + M.S3_EXERCISES.length + M.REVIEW_EXERCISES.length, 19, '本章习题总题数');
eq(M.TERM_LIST.length, 25, 'TERM_LIST 条数');
eq(M.NUM_LIST.length, 59, 'NUM_LIST 条数');
eq(M.TRAPS.length, 100, 'TRAPS 总条数');
eq(M.TRAPS_FORCE.length, 34, 'TRAPS_FORCE 条数');
eq(M.TRAPS_ELASTIC.length, 33, 'TRAPS_ELASTIC 条数');
eq(M.TRAPS_GRAVITY.length, 33, 'TRAPS_GRAVITY 条数');

// 覆盖率锚点：显式引用每个导出函数，保证重构后不会漏测
const COVER_FNS = [M.layerOf, M.forceOf, M.effectOf, M.elementOf, M.mutualOf, M.elasticOf,
  M.gaugeOf, M.gravityOf, M.materialOf, M.historyOf, M.formulaOf, M.experimentOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER_FNS.length, 16, '函数字面量覆盖 16 个');
for (const f of COVER_FNS) eq(typeof f, 'function', '字面量函数可调用');

// ---------- 板块 1：章扉页与骨架 ----------
console.log('=== 板块 1：章扉页与骨架');
eq(M.UNIT_OPENING.book, '人教版物理 八年级下册', 'UNIT_OPENING book');
eq(M.UNIT_OPENING.chapter, '第七章', 'UNIT_OPENING chapter');
eq(M.UNIT_OPENING.title, '力', 'UNIT_OPENING title');
has(M.UNIT_OPENING.intro.hook, '攀岩', 'UNIT_OPENING hook 含攀岩');
has(M.UNIT_OPENING.intro.hook, '岩壁芭蕾', 'UNIT_OPENING hook 含岩壁芭蕾');
has(M.UNIT_OPENING.intro.question, '竹篙', 'UNIT_OPENING question 含竹篙');
has(M.UNIT_OPENING.intro.question, '竹排', 'UNIT_OPENING question 含竹排');
eq(M.UNIT_OPENING.sections.length, 3, 'UNIT_OPENING 节数');
eq(M.UNIT_OPENING.sections[0], '第1节 力', '第一节标题');
eq(M.UNIT_OPENING.sections[1], '第2节 弹力', '第二节标题');
eq(M.UNIT_OPENING.sections[2], '第3节 重力', '第三节标题');
eq(M.UNIT_OPENING.page_start, 1, '章起始书页');
eq(M.UNIT_OPENING.page_end, 17, '章结束书页');

has(M.UNIT_SKELETON.chain, '弹力', 'UNIT_SKELETON chain 含弹力');
has(M.UNIT_SKELETON.chain, '重力', 'UNIT_SKELETON chain 含重力');
eq(M.UNIT_SKELETON.sections.length, 3, 'UNIT_SKELETON 节数');
eq(M.UNIT_SKELETON.sections[0].no, '7.1', 'SKELETON 第一节编号');
eq(M.UNIT_SKELETON.sections[0].layer, '作用层', 'SKELETON 第一节层名');
eq(M.UNIT_SKELETON.sections[1].no, '7.2', 'SKELETON 第二节编号');
eq(M.UNIT_SKELETON.sections[1].layer, '弹力层', 'SKELETON 第二节层名');
eq(M.UNIT_SKELETON.sections[2].no, '7.3', 'SKELETON 第三节编号');
eq(M.UNIT_SKELETON.sections[2].layer, '重力层', 'SKELETON 第三节层名');
has(M.UNIT_SKELETON.sections[0].core, '牛顿', 'SKELETON 第一节 core 含牛顿');
has(M.UNIT_SKELETON.sections[0].core, '三要素', 'SKELETON 第一节 core 含三要素');
has(M.UNIT_SKELETON.sections[1].core, '弹性限度', 'SKELETON 第二节 core 含弹性限度');
has(M.UNIT_SKELETON.sections[1].core, '弹簧测力计', 'SKELETON 第二节 core 含弹簧测力计');
has(M.UNIT_SKELETON.sections[2].core, 'G=mg', 'SKELETON 第三节 core 含 G=mg');
has(M.UNIT_SKELETON.sections[2].core, '重心', 'SKELETON 第三节 core 含重心');
has(M.UNIT_SKELETON.singleCriterion, '四问', 'SKELETON 单一判据含四问');
has(M.UNIT_SKELETON.singleCriterion, '施力物体', 'SKELETON 单一判据含施力物体');
has(M.UNIT_SKELETON.singleCriterion, '运动状态', 'SKELETON 单一判据含运动状态');
has(M.UNIT_SKELETON.note, '章后小结', 'SKELETON note 说明无章后小结');
has(M.UNIT_SKELETON.note, '二力合成', 'SKELETON note 说明无二力合成');

eq(M.CONCEPT_MAP.center, '力', 'CONCEPT_MAP 中心');
eq(M.CONCEPT_MAP.branches.length, 9, 'CONCEPT_MAP 分支数');
const MAPN = [5, 5, 6, 5, 5, 6, 8, 6, 6];
for (let i = 0; i < MAPN.length; i++) {
  eq(M.CONCEPT_MAP.branches[i].children.length, MAPN[i], `CONCEPT_MAP 第 ${i + 1} 分支子项数`);
  arr(M.CONCEPT_MAP.branches[i].children, `CONCEPT_MAP 第 ${i + 1} 分支 children`);
}
eq(M.CONCEPT_MAP.branches[0].name, '力是什么', 'CONCEPT_MAP 分支 1 名');
eq(M.CONCEPT_MAP.branches[6].name, '重力', 'CONCEPT_MAP 分支 7 名');
has(M.CONCEPT_MAP.branches[6].children.join(''), 'G=mg', 'CONCEPT_MAP 重力分支含 G=mg');

for (let i = 0; i < 3; i++) {
  const s = [M.S1_INTRO, M.S2_INTRO, M.S3_INTRO][i];
  ok(typeof s.no === 'string' && s.no.length > 0, `S${i + 1}_INTRO no 非空`);
  ok(typeof s.title === 'string' && s.title.length > 0, `S${i + 1}_INTRO title 非空`);
  str(s.question, `S${i + 1}_INTRO question`);
  str(s.moral, `S${i + 1}_INTRO moral`);
}
eq(M.S1_INTRO.no, '7.1', 'S1_INTRO no');
eq(M.S2_INTRO.no, '7.2', 'S2_INTRO no');
eq(M.S3_INTRO.no, '7.3', 'S3_INTRO no');
eq(M.S1_INTRO.title, '力', 'S1_INTRO title');
eq(M.S2_INTRO.title, '弹力', 'S2_INTRO title');
eq(M.S3_INTRO.title, '重力', 'S3_INTRO title');
has(M.S2_INTRO.question, '撑竿', 'S2_INTRO question 含撑竿');
has(M.S3_INTRO.question, '渔网', 'S3_INTRO question 含渔网');

// ---------- 板块 2：7.1 力 ----------
console.log('=== 板块 2：7.1 力');
eq(keysOf(M.FORCE_DEF), 'define,generalize,twoBodies,symbol,unit,unitSense,examples,keyPoint', 'FORCE_DEF 字段');
has(M.FORCE_DEF.define, '物体对物体的作用', 'FORCE_DEF define 含物体对物体的作用');
has(M.FORCE_DEF.generalize, '推', 'FORCE_DEF generalize 含推');
has(M.FORCE_DEF.generalize, '吸引', 'FORCE_DEF generalize 含吸引');
has(M.FORCE_DEF.twoBodies, '施力物体', 'FORCE_DEF twoBodies 含施力物体');
has(M.FORCE_DEF.twoBodies, '受力物体', 'FORCE_DEF twoBodies 含受力物体');
eq(M.FORCE_DEF.symbol, 'F', 'FORCE_DEF symbol');
has(M.FORCE_DEF.unit, '牛顿', 'FORCE_DEF unit 含牛顿');
has(M.FORCE_DEF.unit, 'N', 'FORCE_DEF unit 含 N');
has(M.FORCE_DEF.unitSense, '两枚鸡蛋', 'FORCE_DEF unitSense 含两枚鸡蛋');
has(M.FORCE_DEF.unitSense, '1 N', 'FORCE_DEF unitSense 含 1 N');
has(M.FORCE_DEF.examples, '人推车', 'FORCE_DEF examples 含人推车');
has(M.FORCE_DEF.keyPoint, '不能脱离物体', 'FORCE_DEF keyPoint 含不能脱离物体');

eq(keysOf(M.FORCE_EFFECT), 'deform,motionStateDef,motionState,demo,demoMeaning,keyPoint', 'FORCE_EFFECT 字段');
has(M.FORCE_EFFECT.deform, '形变', 'FORCE_EFFECT deform 含形变');
has(M.FORCE_EFFECT.deform, '橡皮泥', 'FORCE_EFFECT deform 含橡皮泥');
has(M.FORCE_EFFECT.motionStateDef, '由静止开始运动', 'FORCE_EFFECT motionStateDef 含由静止开始运动');
has(M.FORCE_EFFECT.motionStateDef, '快慢', 'FORCE_EFFECT motionStateDef 含快慢');
has(M.FORCE_EFFECT.motionState, '运动状态', 'FORCE_EFFECT motionState 含运动状态');
has(M.FORCE_EFFECT.demo, '磁体', 'FORCE_EFFECT demo 含磁体');
has(M.FORCE_EFFECT.demo, '拐弯', 'FORCE_EFFECT demo 含拐弯');
has(M.FORCE_EFFECT.demoMeaning, '运动状态', 'FORCE_EFFECT demoMeaning 含运动状态');
has(M.FORCE_EFFECT.keyPoint, '两种', 'FORCE_EFFECT keyPoint 含两种');

eq(keysOf(M.FORCE_ELEMENTS), 'three,size,direction,point,keyPoint', 'FORCE_ELEMENTS 字段');
has(M.FORCE_ELEMENTS.three, '大小、方向、作用点', 'FORCE_ELEMENTS three 含三要素');
has(M.FORCE_ELEMENTS.size, '弹簧', 'FORCE_ELEMENTS size 含弹簧');
has(M.FORCE_ELEMENTS.direction, '踢足球', 'FORCE_ELEMENTS direction 含踢足球');
has(M.FORCE_ELEMENTS.point, '门轴', 'FORCE_ELEMENTS point 含门轴');
has(M.FORCE_ELEMENTS.point, 'A、B、C', 'FORCE_ELEMENTS point 含 A、B、C');
has(M.FORCE_ELEMENTS.keyPoint, '任何一个', 'FORCE_ELEMENTS keyPoint 含任何一个');

eq(keysOf(M.FORCE_DIAGRAM), 'how,scale,value,covers,example,keyPoint', 'FORCE_DIAGRAM 字段');
has(M.FORCE_DIAGRAM.how, '带箭头的线段', 'FORCE_DIAGRAM how 含带箭头的线段');
has(M.FORCE_DIAGRAM.how, '作用点', 'FORCE_DIAGRAM how 含作用点');
has(M.FORCE_DIAGRAM.scale, '力越大', 'FORCE_DIAGRAM scale 含力越大');
has(M.FORCE_DIAGRAM.value, '数值和单位', 'FORCE_DIAGRAM value 含数值和单位');
has(M.FORCE_DIAGRAM.covers, '大小、方向、作用点', 'FORCE_DIAGRAM covers 含三要素');
has(M.FORCE_DIAGRAM.example, '100 N', 'FORCE_DIAGRAM example 含 100 N');
has(M.FORCE_DIAGRAM.keyPoint, '三样', 'FORCE_DIAGRAM keyPoint 含三样');

eq(keysOf(M.FORCE_MUTUAL), 'example,carDemo,wallDemo,rolesSwap,law,keyPoint', 'FORCE_MUTUAL 字段');
has(M.FORCE_MUTUAL.example, '桶', 'FORCE_MUTUAL example 含桶');
has(M.FORCE_MUTUAL.carDemo, '甲、乙两辆小车', 'FORCE_MUTUAL carDemo 含甲乙两辆小车');
has(M.FORCE_MUTUAL.carDemo, '相反的方向', 'FORCE_MUTUAL carDemo 含相反的方向');
has(M.FORCE_MUTUAL.wallDemo, '旱冰鞋', 'FORCE_MUTUAL wallDemo 含旱冰鞋');
has(M.FORCE_MUTUAL.rolesSwap, '施力物体', 'FORCE_MUTUAL rolesSwap 含施力物体');
has(M.FORCE_MUTUAL.law, '相互的', 'FORCE_MUTUAL law 含相互的');
has(M.FORCE_MUTUAL.keyPoint, '不能相互抵消', 'FORCE_MUTUAL keyPoint 含不能相互抵消');

for (let i = 0; i < M.S1_EXERCISES.length; i++) {
  const e = M.S1_EXERCISES[i];
  eq(e.no, i + 1, `S1 第 ${i + 1} 题编号`);
  str(e.text, `S1 第 ${i + 1} 题 text`);
  str(e.answer, `S1 第 ${i + 1} 题 answer`);
}
has(M.S1_EXERCISES[0].text, '施力物体', 'S1 第 1 题含施力物体');
has(M.S1_EXERCISES[1].text, '形变', 'S1 第 2 题含形变');
has(M.S1_EXERCISES[2].text, '方向', 'S1 第 3 题含方向');
has(M.S1_EXERCISES[3].text, '4 N', 'S1 第 4 题含 4 N');
has(M.S1_EXERCISES[3].text, '75 N', 'S1 第 4 题含 75 N');
has(M.S1_EXERCISES[4].text, '小船', 'S1 第 5 题含小船');

// ---------- 板块 3：7.2 弹力 ----------
console.log('=== 板块 3：7.2 弹力');
eq(keysOf(M.ELASTIC), 'elastic,elasticLimit,example,keyPoint', 'ELASTIC 字段');
has(M.ELASTIC.elastic, '弹性', 'ELASTIC elastic 含弹性');
has(M.ELASTIC.elastic, '恢复原来的形状', 'ELASTIC elastic 含恢复原来的形状');
has(M.ELASTIC.elasticLimit, '不能恢复原来的形状', 'ELASTIC elasticLimit 含不能恢复');
has(M.ELASTIC.elasticLimit, '损坏弹簧', 'ELASTIC elasticLimit 含损坏弹簧');
has(M.ELASTIC.example, '撑竿', 'ELASTIC example 含撑竿');
has(M.ELASTIC.example, '橡皮筋', 'ELASTIC example 含橡皮筋');
has(M.ELASTIC.keyPoint, '永久变形', 'ELASTIC keyPoint 含永久变形');

eq(keysOf(M.ELASTIC_FORCE), 'define,examples,keyPoint', 'ELASTIC_FORCE 字段');
has(M.ELASTIC_FORCE.define, '弹力', 'ELASTIC_FORCE define 含弹力');
has(M.ELASTIC_FORCE.define, '恢复原状', 'ELASTIC_FORCE define 含恢复原状');
has(M.ELASTIC_FORCE.examples, '支持力', 'ELASTIC_FORCE examples 含支持力');
has(M.ELASTIC_FORCE.examples, '压力', 'ELASTIC_FORCE examples 含压力');
has(M.ELASTIC_FORCE.keyPoint, '接触', 'ELASTIC_FORCE keyPoint 含接触');
has(M.ELASTIC_FORCE.keyPoint, '形变', 'ELASTIC_FORCE keyPoint 含形变');

eq(keysOf(M.SPRING_RULE), 'law,device,define,keyPoint', 'SPRING_RULE 字段');
has(M.SPRING_RULE.law, '弹性限度', 'SPRING_RULE law 含弹性限度');
has(M.SPRING_RULE.law, '伸长量', 'SPRING_RULE law 含伸长量');
has(M.SPRING_RULE.device, '弹簧测力计', 'SPRING_RULE device 含弹簧测力计');
has(M.SPRING_RULE.define, '测力计', 'SPRING_RULE define 含测力计');
has(M.SPRING_RULE.keyPoint, '伸长量', 'SPRING_RULE keyPoint 含伸长量');

eq(keysOf(M.GAUGE_USE), 'range,steps,keyPoint', 'GAUGE_USE 字段');
has(M.GAUGE_USE.range, '测量范围', 'GAUGE_USE range 含测量范围');
has(M.GAUGE_USE.range, '最大测量值', 'GAUGE_USE range 含最大测量值');
eq(M.GAUGE_USE.steps.length, 5, 'GAUGE_USE 实验步数');
has(M.GAUGE_USE.steps[0], '测量范围', 'GAUGE_USE 第 1 步含测量范围');
has(M.GAUGE_USE.steps[1], '零刻度线', 'GAUGE_USE 第 2 步含零刻度线');
has(M.GAUGE_USE.steps[2], '1 N、3 N、5 N', 'GAUGE_USE 第 3 步含 1/3/5 N');
has(M.GAUGE_USE.steps[3], '文具袋', 'GAUGE_USE 第 4 步含文具袋');
has(M.GAUGE_USE.steps[4], '操作要求', 'GAUGE_USE 第 5 步含操作要求');
has(M.GAUGE_USE.keyPoint, '量程', 'GAUGE_USE keyPoint 含量程');

eq(keysOf(M.GAUGE_TYPES), 'spring,other,keyPoint', 'GAUGE_TYPES 字段');
has(M.GAUGE_TYPES.spring, '圆筒形', 'GAUGE_TYPES spring 含圆筒形');
has(M.GAUGE_TYPES.other, '指针式', 'GAUGE_TYPES other 含指针式');
has(M.GAUGE_TYPES.other, '数显式', 'GAUGE_TYPES other 含数显式');
has(M.GAUGE_TYPES.keyPoint, '正比', 'GAUGE_TYPES keyPoint 含正比');

for (let i = 0; i < M.S2_EXERCISES.length; i++) {
  const e = M.S2_EXERCISES[i];
  eq(e.no, i + 1, `S2 第 ${i + 1} 题编号`);
  str(e.text, `S2 第 ${i + 1} 题 text`);
  str(e.answer, `S2 第 ${i + 1} 题 answer`);
}
has(M.S2_EXERCISES[0].text, '弹力', 'S2 第 1 题含弹力');
has(M.S2_EXERCISES[1].text, '水平方向', 'S2 第 2 题含水平方向');
has(M.S2_EXERCISES[2].text, '示数', 'S2 第 3 题含示数');
has(M.S2_EXERCISES[3].text, '玻璃瓶', 'S2 第 4 题含玻璃瓶');

// ---------- 板块 4：7.3 重力 ----------
console.log('=== 板块 4：7.3 重力');
eq(keysOf(M.GRAVITY_DEF), 'define,scope,examples,keyPoint', 'GRAVITY_DEF 字段');
has(M.GRAVITY_DEF.define, '地球的吸引', 'GRAVITY_DEF define 含地球的吸引');
has(M.GRAVITY_DEF.define, 'G', 'GRAVITY_DEF define 含 G');
has(M.GRAVITY_DEF.scope, '所有物体', 'GRAVITY_DEF scope 含所有物体');
has(M.GRAVITY_DEF.examples, '溪水', 'GRAVITY_DEF examples 含溪水');
has(M.GRAVITY_DEF.examples, '石块', 'GRAVITY_DEF examples 含石块');
has(M.GRAVITY_DEF.keyPoint, '施力物体是地球', 'GRAVITY_DEF keyPoint 含施力物体是地球');

eq(keysOf(M.GRAVITY_EXPERIMENT), 'idea,process,table,graph,conclusion,keyPoint', 'GRAVITY_EXPERIMENT 字段');
has(M.GRAVITY_EXPERIMENT.idea, '弹簧测力计', 'GRAVITY_EXPERIMENT idea 含弹簧测力计');
has(M.GRAVITY_EXPERIMENT.idea, '静止', 'GRAVITY_EXPERIMENT idea 含静止');
has(M.GRAVITY_EXPERIMENT.process, '钩码', 'GRAVITY_EXPERIMENT process 含钩码');
eq(M.GRAVITY_EXPERIMENT.table.表头.length, 7, '实验记录表表头 7 项');
eq(M.GRAVITY_EXPERIMENT.table.表头[0], '序号', '实验记录表第一列表头');
eq(M.GRAVITY_EXPERIMENT.table.行.length, 2, '实验记录表 2 行');
eq(M.GRAVITY_EXPERIMENT.table.行[0], '质量 m/kg', '实验记录表第 1 行');
eq(M.GRAVITY_EXPERIMENT.table.行[1], '重力 G/N', '实验记录表第 2 行');
has(M.GRAVITY_EXPERIMENT.graph, '横坐标', 'GRAVITY_EXPERIMENT graph 含横坐标');
has(M.GRAVITY_EXPERIMENT.conclusion, '正比', 'GRAVITY_EXPERIMENT conclusion 含正比');
has(M.GRAVITY_EXPERIMENT.keyPoint, '静止', 'GRAVITY_EXPERIMENT keyPoint 含静止');

eq(keysOf(M.GRAVITY_FORMULA), 'law,formula,relation,gUnit,gValue,rough,keyPoint', 'GRAVITY_FORMULA 字段');
has(M.GRAVITY_FORMULA.law, '正比', 'GRAVITY_FORMULA law 含正比');
eq(M.GRAVITY_FORMULA.formula, 'G = mg', 'GRAVITY_FORMULA formula');
has(M.GRAVITY_FORMULA.relation, 'g = G/m', 'GRAVITY_FORMULA relation 含 g=G/m');
has(M.GRAVITY_FORMULA.gUnit, 'N/kg', 'GRAVITY_FORMULA gUnit 含 N/kg');
eq(M.GRAVITY_FORMULA.gValue, 'g = 9.8 N/kg', 'GRAVITY_FORMULA gValue');
has(M.GRAVITY_FORMULA.rough, '10 N/kg', 'GRAVITY_FORMULA rough 含 10 N/kg');
has(M.GRAVITY_FORMULA.keyPoint, '位置', 'GRAVITY_FORMULA keyPoint 含位置');

eq(keysOf(M.GRAVITY_EXAMPLE), 'question,solve,answer,keyPoint', 'GRAVITY_EXAMPLE 字段');
has(M.GRAVITY_EXAMPLE.question, '0.25 kg', 'GRAVITY_EXAMPLE question 含 0.25 kg');
has(M.GRAVITY_EXAMPLE.question, '450 N', 'GRAVITY_EXAMPLE question 含 450 N');
has(M.GRAVITY_EXAMPLE.solve, '2.5 N', 'GRAVITY_EXAMPLE solve 含 2.5 N');
has(M.GRAVITY_EXAMPLE.solve, '45 kg', 'GRAVITY_EXAMPLE solve 含 45 kg');
has(M.GRAVITY_EXAMPLE.answer, '2.5 N', 'GRAVITY_EXAMPLE answer 含 2.5 N');
has(M.GRAVITY_EXAMPLE.keyPoint, '除法', 'GRAVITY_EXAMPLE keyPoint 含除法');

eq(keysOf(M.GRAVITY_DIRECTION), 'how,plumb,keyPoint', 'GRAVITY_DIRECTION 字段');
has(M.GRAVITY_DIRECTION.how, '竖直向下', 'GRAVITY_DIRECTION how 含竖直向下');
has(M.GRAVITY_DIRECTION.how, '细线', 'GRAVITY_DIRECTION how 含细线');
has(M.GRAVITY_DIRECTION.plumb, '铅垂线', 'GRAVITY_DIRECTION plumb 含铅垂线');
has(M.GRAVITY_DIRECTION.keyPoint, '垂直向下', 'GRAVITY_DIRECTION keyPoint 含垂直向下');

eq(keysOf(M.GRAVITY_CENTER), 'define,rule,examples,draw,keyPoint', 'GRAVITY_CENTER 字段');
has(M.GRAVITY_CENTER.define, '重心', 'GRAVITY_CENTER define 含重心');
has(M.GRAVITY_CENTER.rule, '几何中心', 'GRAVITY_CENTER rule 含几何中心');
has(M.GRAVITY_CENTER.rule, '质量分布均匀', 'GRAVITY_CENTER rule 含质量分布均匀');
has(M.GRAVITY_CENTER.examples, '对角线', 'GRAVITY_CENTER examples 含对角线');
has(M.GRAVITY_CENTER.examples, '球心', 'GRAVITY_CENTER examples 含球心');
has(M.GRAVITY_CENTER.examples, '中点', 'GRAVITY_CENTER examples 含中点');
has(M.GRAVITY_CENTER.draw, '重心', 'GRAVITY_CENTER draw 含重心');
has(M.GRAVITY_CENTER.keyPoint, '圆环', 'GRAVITY_CENTER keyPoint 含圆环');

eq(keysOf(M.UNIVERSAL_GRAVITATION), 'define,meaning,keyPoint', 'UNIVERSAL_GRAVITATION 字段');
has(M.UNIVERSAL_GRAVITATION.define, '万有引力', 'UNIVERSAL_GRAVITATION define 含万有引力');
has(M.UNIVERSAL_GRAVITATION.define, '牛顿', 'UNIVERSAL_GRAVITATION define 含牛顿');
has(M.UNIVERSAL_GRAVITATION.meaning, '水向低处流', 'UNIVERSAL_GRAVITATION meaning 含水向低处流');
has(M.UNIVERSAL_GRAVITATION.keyPoint, '苹果', 'UNIVERSAL_GRAVITATION keyPoint 含苹果');

for (let i = 0; i < M.S3_EXERCISES.length; i++) {
  const e = M.S3_EXERCISES[i];
  eq(e.no, i + 1, `S3 第 ${i + 1} 题编号`);
  str(e.text, `S3 第 ${i + 1} 题 text`);
  str(e.answer, `S3 第 ${i + 1} 题 answer`);
}
has(M.S3_EXERCISES[0].text, '铅球', 'S3 第 1 题含铅球');
has(M.S3_EXERCISES[1].text, '图像', 'S3 第 2 题含图像');
has(M.S3_EXERCISES[2].text, '1 731 g', 'S3 第 3 题含 1 731 g');
has(M.S3_EXERCISES[2].answer, '1/6', 'S3 第 3 题 answer 含 1/6');
has(M.S3_EXERCISES[3].text, '15 t', 'S3 第 4 题含 15 t');
has(M.S3_EXERCISES[3].answer, '1.5', 'S3 第 4 题 answer 含 1.5');
has(M.S3_EXERCISES[4].text, '铅垂线', 'S3 第 5 题含铅垂线');

for (let i = 0; i < M.REVIEW_EXERCISES.length; i++) {
  const e = M.REVIEW_EXERCISES[i];
  eq(e.no, i + 1, `复习第 ${i + 1} 题编号`);
  str(e.text, `复习第 ${i + 1} 题 text`);
  str(e.answer, `复习第 ${i + 1} 题 answer`);
}
has(M.REVIEW_EXERCISES[0].text, '施力物体', '复习第 1 题含施力物体');
has(M.REVIEW_EXERCISES[1].text, '钢尺', '复习第 2 题含钢尺');
has(M.REVIEW_EXERCISES[2].text, '橡皮', '复习第 3 题含橡皮');
has(M.REVIEW_EXERCISES[3].text, '足球', '复习第 4 题含足球');
has(M.REVIEW_EXERCISES[4].text, '红旗渠', '复习第 5 题含红旗渠');
has(M.REVIEW_EXERCISES[4].text, '1 500 km', '复习第 5 题含 1 500 km');

// ---------- 板块 5：材料与太空 ----------
console.log('=== 板块 5：材料与太空');
eq(keysOf(M.MATERIAL_PROPERTY), 'elastic,plastic,brittle,feynman,newMaterial,keyPoint', 'MATERIAL_PROPERTY 字段');
has(M.MATERIAL_PROPERTY.elastic, '弹性、塑性、脆性', 'MATERIAL_PROPERTY elastic 含三项');
has(M.MATERIAL_PROPERTY.plastic, '塑性形变', 'MATERIAL_PROPERTY plastic 含塑性形变');
has(M.MATERIAL_PROPERTY.plastic, '不能自动地恢复', 'MATERIAL_PROPERTY plastic 含不能自动恢复');
has(M.MATERIAL_PROPERTY.brittle, '饼干', 'MATERIAL_PROPERTY brittle 含饼干');
has(M.MATERIAL_PROPERTY.brittle, '突然断裂', 'MATERIAL_PROPERTY brittle 含突然断裂');
has(M.MATERIAL_PROPERTY.feynman, '1986 年 1 月 28 日', 'MATERIAL_PROPERTY feynman 含日期');
has(M.MATERIAL_PROPERTY.feynman, '费曼', 'MATERIAL_PROPERTY feynman 含费曼');
has(M.MATERIAL_PROPERTY.feynman, '环形圈', 'MATERIAL_PROPERTY feynman 含环形圈');
has(M.MATERIAL_PROPERTY.newMaterial, '碳纤维', 'MATERIAL_PROPERTY newMaterial 含碳纤维');
has(M.MATERIAL_PROPERTY.newMaterial, '形状记忆', 'MATERIAL_PROPERTY newMaterial 含形状记忆');
has(M.MATERIAL_PROPERTY.keyPoint, '温度', 'MATERIAL_PROPERTY keyPoint 含温度');

eq(keysOf(M.SPACE_HISTORY), 'soviet,gagarin,apollo,chinaRank,china,station,quote,keyPoint', 'SPACE_HISTORY 字段');
has(M.SPACE_HISTORY.soviet, '1957 年 10 月 4 日', 'SPACE_HISTORY soviet 含日期');
has(M.SPACE_HISTORY.soviet, '苏联', 'SPACE_HISTORY soviet 含苏联');
has(M.SPACE_HISTORY.gagarin, '1961 年 4 月 12 日', 'SPACE_HISTORY gagarin 含日期');
has(M.SPACE_HISTORY.gagarin, '加加林', 'SPACE_HISTORY gagarin 含加加林');
has(M.SPACE_HISTORY.apollo, '1969 年 7 月 20 日', 'SPACE_HISTORY apollo 含日期');
has(M.SPACE_HISTORY.apollo, '阿波罗 11 号', 'SPACE_HISTORY apollo 含阿波罗 11 号');
has(M.SPACE_HISTORY.apollo, '阿姆斯特朗', 'SPACE_HISTORY apollo 含阿姆斯特朗');
has(M.SPACE_HISTORY.chinaRank, '第五个', 'SPACE_HISTORY chinaRank 含第五个');
has(M.SPACE_HISTORY.china, '东方红一号', 'SPACE_HISTORY china 含东方红一号');
has(M.SPACE_HISTORY.china, '杨利伟', 'SPACE_HISTORY china 含杨利伟');
has(M.SPACE_HISTORY.china, '2003 年 10 月 15 日', 'SPACE_HISTORY china 含神舟五号日期');
has(M.SPACE_HISTORY.station, '梦天', 'SPACE_HISTORY station 含梦天');
has(M.SPACE_HISTORY.station, '2022 年 11 月 3 日', 'SPACE_HISTORY station 含日期');
has(M.SPACE_HISTORY.station, 'T', 'SPACE_HISTORY station 含 T 字构型');
has(M.SPACE_HISTORY.quote, '摇篮', 'SPACE_HISTORY quote 含摇篮');
has(M.SPACE_HISTORY.keyPoint, '重力', 'SPACE_HISTORY keyPoint 含重力');

// ---------- 板块 6：查询函数 ----------
console.log('=== 板块 6：查询函数');

const q4 = (fn, q, o, kws) => {
  const r = M[fn](q);
  ok(r !== null && keysOf(r) === Q4K, `${fn}(${q}) 键序列（实际 ${keysOf(r)}）`);
  if (r && keysOf(r) === Q4K) {
    eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const k of kws) has(r.依据 + r.要点 + r.注意, k, `${fn}(${q}) 关键词`);
  }
};
const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  ok(r !== null && keysOf(r) === Q4E, `${fn}(${q}) 空结果键序列（实际 ${keysOf(r)}）`);
  if (r) {
    ok(r.对象 === null && r.依据 === null && r.要点 === null && r.注意 === null, `${fn}(${q}) 四字段全 null`);
    has(r.说明, hintSub, `${fn}(${q}) 说明`);
  }
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  ok(r !== null && keysOf(r) === LFK, `layerOf(${q}) 键序列（实际 ${keysOf(r)}）`);
  if (r && keysOf(r) === LFK) {
    eq(r.层, layer, `layerOf(${q}) 层`);
    for (const k of kws) has(r.核心问题 + r.判据 + r.边界, k, `layerOf(${q}) 关键词`);
  }
};

lf('本章分几层', '本章三层划分', ['作用层', '弹力层', '重力层']);
lf('三层怎么划分', '本章三层划分', ['7.1', '7.2', '7.3']);
lf('作用层讲什么', '作用层（7.1 力）', ['物体对物体的作用', '施力物体']);
lf('弹力层讲什么', '弹力层（7.2 弹力）', ['弹性限度', '弹簧测力计']);
lf('重力层讲什么', '重力层（7.3 重力）', ['G=mg', '重心']);
lf('第一节是什么层', '作用层（7.1 力）', ['力']);
{
  const r = M.layerOf('随便问问');
  ok(r !== null && keysOf(r) === LFE, `layerOf 未命中键序列（实际 ${keysOf(r)}）`);
}

q4('forceOf', '力是什么', '力的定义', ['物体对物体的作用']);
q4('forceOf', '施力物体和受力物体', '施力物体和受力物体', ['人推车']);
q4('forceOf', '力的单位是什么', '力的单位和符号', ['牛顿', 'N']);
q4('forceOf', '托起鸡蛋', '力的单位和符号', ['两枚鸡蛋']);
q4('forceOf', '力能脱离物体吗', '力不能脱离物体存在', ['施力物体']);
q4('forceOf', '力', '力（总述）', ['三要素']);
q4('forceOf', '力的三要素', '力（总述）', ['牛顿']);
qe('forceOf', '弹力', '力的哪一面');

q4('effectOf', '力能使物体形变吗', '力使物体发生形变', ['橡皮泥']);
q4('effectOf', '力能改变运动状态吗', '力改变物体的运动状态', ['快慢']);
q4('effectOf', '磁体和小铁球', '磁体与小铁球的演示', ['拐弯']);
q4('effectOf', '力的作用效果有几种', '力的两种作用效果', ['形变', '运动状态']);
qe('effectOf', '牛顿第一定律', '哪种作用效果');

q4('elementOf', '力的三要素', '力的三要素', ['大小、方向、作用点']);
q4('elementOf', '怎么画力的示意图', '力的示意图', ['带箭头的线段']);
q4('elementOf', '作用点有什么影响', '力的作用点', ['门轴']);
q4('elementOf', '力的大小', '力的大小', ['弹簧']);
q4('elementOf', '力的方向', '力的方向', ['箭头']);
qe('elementOf', '力的单位', '三要素的哪一项');

q4('mutualOf', '提桶时手有什么感觉', '提桶时的相互作用', ['向下']);
q4('mutualOf', '两辆小车的磁体实验', '两辆小车的磁体实验', ['相反的方向']);
q4('mutualOf', '穿旱冰鞋推墙', '穿旱冰鞋推墙', ['向后']);
q4('mutualOf', '力的作用是相互的吗', '力的相互性', ['同时产生']);
qe('mutualOf', '重力', '哪个相互作用的情境');

q4('elasticOf', '什么是弹性', '弹性', ['恢复原来的形状']);
q4('elasticOf', '弹性限度是什么', '弹性限度', ['损坏弹簧']);
q4('elasticOf', '什么是弹力', '弹力', ['支持力']);
q4('elasticOf', '形变有几种', '形变的两种', ['塑性形变']);
qe('elasticOf', '重力', '弹力的哪一面');

q4('gaugeOf', '弹簧测力计的原理', '弹簧测力计的原理', ['伸长量']);
q4('gaugeOf', '怎么使用弹簧测力计', '弹簧测力计的使用', ['零刻度线']);
q4('gaugeOf', '弹簧测力计怎么读数', '弹簧测力计的读数', ['分度值']);
q4('gaugeOf', '还有哪些测力计', '其他测力计', ['指针式', '数显式']);
q4('gaugeOf', '弹簧测力计', '弹簧测力计（总述）', ['测量范围']);
qe('gaugeOf', '天平', '测力计的哪一面');

q4('gravityOf', '什么是重力', '重力的定义', ['地球的吸引']);
q4('gravityOf', '重力的大小', '重力的大小', ['G=mg']);
q4('gravityOf', '重力的方向', '重力的方向', ['竖直向下']);
q4('gravityOf', '重心是什么', '重心', ['几何中心']);
q4('gravityOf', '重力的作用点在哪', '重心', ['重心']);
q4('gravityOf', '万有引力', '万有引力', ['牛顿']);
q4('gravityOf', '重力例题', '重力计算例题', ['2.5 N']);
q4('gravityOf', '重力', '重力（总述）', ['G=mg']);
qe('gravityOf', '弹力', '重力的哪一面');

q4('materialOf', '材料的力学性能包括什么', '材料的力学性能', ['弹性、塑性、脆性']);
q4('materialOf', '什么是脆性', '材料的力学性能', ['饼干']);
q4('materialOf', '挑战者号为什么爆炸', '挑战者号事故', ['费曼']);
q4('materialOf', '新材料有哪些', '新材料', ['碳纤维']);
qe('materialOf', '重力', '材料的哪一面');

q4('historyOf', '第一颗人造卫星', '第一颗人造地球卫星', ['1957 年 10 月 4 日']);
q4('historyOf', '加加林', '加加林进入太空', ['1961 年 4 月 12 日']);
q4('historyOf', '阿波罗登月', '阿波罗 11 号登月', ['1969 年 7 月 20 日']);
q4('historyOf', '中国航天', '中国航天', ['杨利伟']);
q4('historyOf', '中国空间站', '中国空间站', ['梦天']);
q4('historyOf', '齐奥尔科夫斯基', '齐奥尔科夫斯基的话', ['摇篮']);
q4('historyOf', '飞出地球的历史', '飞出地球的时间线', ['1957', '2022']);
qe('historyOf', '重力方向', '哪段历史');

q4('formulaOf', '重力公式是什么', 'G=mg', ['正比']);
q4('formulaOf', 'g 取多少', 'g 的取值', ['9.8']);
q4('formulaOf', '怎么由重力求质量', 'm=G/g', ['450']);
q4('formulaOf', '本章有哪些公式', '本章的公式', ['弹力']);
qe('formulaOf', '浮力怎么算', '哪个公式');

q4('experimentOf', '用弹簧测力计测量力', '用弹簧测力计测量力', ['文具袋']);
q4('experimentOf', '探究重力的大小跟质量的关系', '探究重力的大小跟质量的关系', ['钩码']);
q4('experimentOf', '玻璃瓶形变实验', '玻璃瓶形变实验', ['水柱']);
q4('experimentOf', '本章有几个实验', '本章的实验', ['三个实验']);
qe('experimentOf', '天平怎么用', '哪个实验');

q4('exerciseOf', '7.1 练习', '7.1 练习与应用', ['施力物体']);
q4('exerciseOf', '7.2 练习', '7.2 练习与应用', ['零点']);
q4('exerciseOf', '7.3 练习', '7.3 练习与应用', ['15 t']);
q4('exerciseOf', '复习与提高', '复习与提高', ['红旗渠']);
q4('exerciseOf', '本章有几道题', '本章习题总述', ['19']);
qe('exerciseOf', '温度升高的问题', '哪一组习题');

// 空输入三态
for (const [f] of FNS) {
  for (const q of ['', null, undefined]) {
    eq(M[f](q), null, `${f}(${JSON.stringify(q)}) 返回 null`);
  }
  eq(M[f]('   '), null, `${f}(纯空白) 返回 null`);
}

// termOf
const TERM_CASES = ['力', '施力物体', '受力物体', '牛顿', '形变', '运动状态', '力的三要素', '力的示意图',
  '弹性', '弹性限度', '弹力', '测力计', '弹簧测力计', '塑性形变', '脆性', '重力', '重心', '铅垂线',
  '万有引力', '重力与质量之比', '支持力', '压力', '形状记忆合金', '数显式测力计', '指针式测力计'];
for (const t of TERM_CASES) {
  const r = M.termOf(t);
  ok(r !== null && keysOf(r) === TK, `termOf(${t}) 键序列（实际 ${keysOf(r)}）`);
  if (r) { eq(r.术语, t, `termOf(${t}) 术语`); str(r.定义, `termOf(${t}) 定义`); str(r.要点, `termOf(${t}) 要点`); str(r.注意, `termOf(${t}) 注意`); }
}
eq(M.termOf('重力'), M.TERM_LIST[15], 'termOf(重力) 精确命中');
has(M.termOf('铅垂线').要点, '砌墙', 'termOf(铅垂线) 要点含砌墙');
has(M.termOf('重心').注意, '圆环', 'termOf(重心) 注意含圆环');
has(M.termOf('弹性限度').注意, '弹性限度', 'termOf(弹性限度) 注意含弹性限度');
has(M.termOf('重力与质量之比').注意, 'N/kg', 'termOf(重力与质量之比) 注意含 N/kg');
has(M.termOf('脆性').定义, '突然断裂', 'termOf(脆性) 定义含突然断裂');

// numberOf
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  ok(r !== null && keysOf(r) === NMK, `numberOf(${n.对象}) 键序列（实际 ${keysOf(r)}）`);
  if (r) {
    eq(r.对象, n.对象, `numberOf(${n.对象}) 对象`);
    ok(typeof r.数值 === 'string' && r.数值.length > 0, `numberOf(${n.对象}) 数值非空`);
    ok(typeof r.含义 === 'string' && r.含义.length > 0, `numberOf(${n.对象}) 含义非空`);
    ok(typeof r.注意 === 'string' && r.注意.length > 0, `numberOf(${n.对象}) 注意非空`);
  }
}
eq(M.numberOf('g 的精确值').数值, '9.8 N/kg', 'numberOf(g 的精确值)');
eq(M.numberOf('g 的粗略取值').数值, '10 N/kg', 'numberOf(g 的粗略取值)');
eq(M.numberOf('力的符号').数值, 'F', 'numberOf(力的符号)');
has(M.numberOf('托起两枚鸡蛋所用的力').注意, '两枚', 'numberOf(托起鸡蛋) 注意含两枚');
has(M.numberOf('月球引力与地球引力的比值').注意, '教材正文没有给出', 'numberOf(月球比值) 注意标注出处');
has(M.numberOf('重力公式').数值, 'G = mg', 'numberOf(重力公式) 数值');
has(M.numberOf('桥头标志牌允许通过的最大质量').注意, '15 t', 'numberOf(限重) 注意含 15 t');

// 数值反查
eq(M.numberOf('9.8 N/kg').对象, 'g 的精确值', 'numberOf 数值反查 9.8 N/kg');
eq(M.numberOf('2.5 N').对象, '例题中木块所受的重力', 'numberOf 数值反查 2.5 N');
eq(M.numberOf('45 kg').对象, '例题中人的质量', 'numberOf 数值反查 45 kg');

// trapOf
eq(M.trapOf('力是物体对物体的作用').a, '对', 'trapOf 精确命中对');
eq(M.trapOf('力可以脱离物体单独存在').a, '错', 'trapOf 精确命中错');
eq(M.trapOf('力是物体对物体的作用').ok, true, 'trapOf 对项 ok=true');
eq(M.trapOf('力可以脱离物体单独存在').ok, false, 'trapOf 错项 ok=false');
eq(M.trapOf('力可以脱离物体'), M.TRAPS.find(t => t.q === '力可以脱离物体单独存在'), 'trapOf 包含命中');
eq(M.trapOf(''), null, 'trapOf 空串返回 null');
eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
eq(M.trapOf('完全无关的句子'), null, 'trapOf 无关句返回 null');

// ---------- 板块 7：TRAPS 全量校验 ----------
console.log('=== 板块 7：TRAPS 全量校验');
const TK4 = 'q,a,why,ok';
for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  const tag = `TRAPS[${i}]`;
  eq(keysOf(t), TK4, `${tag} 字段集合`);
  ok(t.a === '对' || t.a === '错', `${tag} a 取值（实际 ${t.a}）`);
  eq(t.ok, t.a === '对', `${tag} ok 与 a 一致`);
  ok(t.why.length >= 6, `${tag} why 长度（实际 ${t.why.length}）`);
  ok(!t.q.includes("'"), `${tag} 题干无单引号`);
  ok(!t.why.includes("'"), `${tag} why 无单引号`);
  ok(!t.q.includes('\\'), `${tag} 题干无反斜杠`);
  ok(!t.why.includes('\\'), `${tag} why 无反斜杠`);
  str(t.q, `${tag} 题干有效`);
  str(t.why, `${tag} why 有效`);
  const r = M.trapOf(t.q);
  ok(r !== null && r.q === t.q, `${tag} 自命中`);
  ok(r !== null && r.a === t.a, `${tag} 自命中 a 一致`);
}
{
  const seen = new Set();
  let dup = 0;
  for (const t of M.TRAPS) {
    const k = t.q.replace(/\s/g, '');
    if (seen.has(k)) dup++;
    seen.add(k);
  }
  eq(dup, 0, 'TRAPS 题干去空白后无重复');
}
eq(M.TRAPS.filter(t => t.ok).length, 70, 'TRAPS 对项 70 条');
eq(M.TRAPS.filter(t => !t.ok).length, 30, 'TRAPS 错项 30 条');
eq(M.TRAPS_FORCE.filter(t => t.ok).length, 24, 'TRAPS_FORCE 对 24 条');
eq(M.TRAPS_FORCE.filter(t => !t.ok).length, 10, 'TRAPS_FORCE 错 10 条');
eq(M.TRAPS_ELASTIC.filter(t => t.ok).length, 23, 'TRAPS_ELASTIC 对 23 条');
eq(M.TRAPS_ELASTIC.filter(t => !t.ok).length, 10, 'TRAPS_ELASTIC 错 10 条');
eq(M.TRAPS_GRAVITY.filter(t => t.ok).length, 23, 'TRAPS_GRAVITY 对 23 条');
eq(M.TRAPS_GRAVITY.filter(t => !t.ok).length, 10, 'TRAPS_GRAVITY 错 10 条');
eq(M.TRAPS.length, M.TRAPS_FORCE.length + M.TRAPS_ELASTIC.length + M.TRAPS_GRAVITY.length, 'TRAPS 等于三组之和');

// ---------- 板块 8：汇总 ----------
console.log('');
const total = pass + fails.length;
if (fails.length === 0) {
  console.log(`八下第七章 力 测试层：${pass} / ${total} 通过`);
  console.log('全部通过 ✔');
} else {
  console.log(`八下第七章 力 测试层：${pass} / ${total} 通过，失败 ${fails.length} 条：`);
  for (const f of fails) console.log('  ✘ ' + f);
  process.exit(1);
}
