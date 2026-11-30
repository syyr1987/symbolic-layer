// 人教版物理 八年级下册 第十一章 功和机械能 —— 测试层
// 8 板块：0 导出清单 / 1 章扉页与骨架 / 2-5 各节常量与习题 / 6 查询函数 / 7 TRAPS / 8 汇总

import * as M from './phys_8b_u11.mjs';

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

const COVER_ANCHORS = [
  'M.layerOf', 'M.workOf', 'M.workJudgeOf', 'M.workFormulaOf', 'M.workExampleOf',
  'M.powerOf', 'M.powerUnitOf', 'M.powerScaleOf', 'M.powerExampleOf',
  'M.energyOf', 'M.kineticOf', 'M.kineticExpOf', 'M.speedLimitOf',
  'M.gravityPeOf', 'M.damDebateOf', 'M.elasticPeOf',
  'M.mechEnergyOf', 'M.convertOf', 'M.rollerDemoOf', 'M.conservationOf',
  'M.lockDemoOf', 'M.waterWindOf', 'M.pumpedOf', 'M.scientistOf',
  'M.exerciseOf', 'M.termOf', 'M.numberOf', 'M.trapOf',
];

// ============ 板块 0 导出清单与函数类型 ============
console.log('== 板块 0 导出清单与函数类型 ==');
const ALL = Object.keys(M);
eq(ALL.length, 70, '导出总数');
const FNS = ALL.filter((k) => typeof M[k] === 'function');
const OBJS = ALL.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k]));
const ARRS = ALL.filter((k) => Array.isArray(M[k]));
eq(FNS.length, 28, '函数个数');
eq(OBJS.length, 27, '对象常量个数');
eq(ARRS.length, 15, '数组个数');
eq(COVER_ANCHORS.length, 28, 'COVER_ANCHORS 长度');
for (const a of COVER_ANCHORS) ok(typeof a === 'string' && a.startsWith('M.'), `COVER_ANCHORS 项 ${a}`);

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF');

eq(M.S1_EXERCISES.length, 4, 'S1_EXERCISES 长度');
eq(M.S2_EXERCISES.length, 4, 'S2_EXERCISES 长度');
eq(M.S3_EXERCISES.length, 5, 'S3_EXERCISES 长度');
eq(M.S4_EXERCISES.length, 4, 'S4_EXERCISES 长度');
eq(M.REVIEW_EXERCISES.length, 8, 'REVIEW_EXERCISES 长度');
eq(M.TERM_LIST.length, 19, 'TERM_LIST 长度');
eq(M.NUM_LIST.length, 87, 'NUM_LIST 长度');
eq(M.TRAPS_WORK.length, 34, 'TRAPS_WORK 长度');
eq(M.TRAPS_ENERGY.length, 32, 'TRAPS_ENERGY 长度');
eq(M.TRAPS_CONVERT.length, 34, 'TRAPS_CONVERT 长度');
eq(M.TRAPS.length, 100, 'TRAPS 长度');

// ============ 板块 1 章扉页与骨架 ============
console.log('== 板块 1 章扉页与骨架 ==');
eq(keysOf(M.UNIT_OPENING), 'book,chapter,title,intro,sections,page_start,page_end,note', 'UNIT_OPENING 字段');
eq(M.UNIT_OPENING.book, '人教版物理八年级下册', 'UNIT_OPENING book');
eq(M.UNIT_OPENING.chapter, '第十一章', 'UNIT_OPENING chapter');
eq(M.UNIT_OPENING.title, '功和机械能', 'UNIT_OPENING title');
has(M.UNIT_OPENING.intro, '过山车', 'UNIT_OPENING intro 过山车');
has(M.UNIT_OPENING.intro, '大回环', 'UNIT_OPENING intro 大回环');
has(M.UNIT_OPENING.intro, '速度为什么有那么多的变化', 'UNIT_OPENING intro 提问');
eq(M.UNIT_OPENING.sections.length, 4, 'UNIT_OPENING sections 长度');
eq(M.UNIT_OPENING.sections.map((x) => x.no).join(','), '11.1,11.2,11.3,11.4', 'UNIT_OPENING sections 节号');
eq(M.UNIT_OPENING.sections.map((x) => x.title).join(','), '功,功率,动能和势能,机械能及其转化', 'UNIT_OPENING sections 节名');
eq(M.UNIT_OPENING.sections.map((x) => x.layer).join(','), '功层,功层,能量层,转化层', 'UNIT_OPENING sections 三层归属');
eq(M.UNIT_OPENING.page_start, 83, 'UNIT_OPENING page_start');
eq(M.UNIT_OPENING.page_end, 102, 'UNIT_OPENING page_end');
has(M.UNIT_OPENING.note, '同一条度量链的两端', 'UNIT_OPENING note 合并依据');
has(M.UNIT_OPENING.note, '总量守恒', 'UNIT_OPENING note 转化层');

eq(keysOf(M.UNIT_SKELETON), 'chain,sections,singleCriterion,note', 'UNIT_SKELETON 字段');
has(M.UNIT_SKELETON.chain, 'W = Fs', 'UNIT_SKELETON chain W=Fs');
has(M.UNIT_SKELETON.chain, 'P = W/t', 'UNIT_SKELETON chain P=W/t');
has(M.UNIT_SKELETON.chain, '动能和势能', 'UNIT_SKELETON chain 动能和势能');
has(M.UNIT_SKELETON.chain, '机械能', 'UNIT_SKELETON chain 机械能');
eq(M.UNIT_SKELETON.sections.length, 4, 'UNIT_SKELETON sections 长度');
eq(M.UNIT_SKELETON.sections.map((x) => x.layer).join(','), '功层,功层,能量层,转化层', 'UNIT_SKELETON 三层');
has(M.UNIT_SKELETON.singleCriterion, '力有没有成效', 'UNIT_SKELETON singleCriterion 功层判据');
has(M.UNIT_SKELETON.singleCriterion, '三套变量不能互换', 'UNIT_SKELETON singleCriterion 能量层判据');
has(M.UNIT_SKELETON.singleCriterion, '总和变不变', 'UNIT_SKELETON singleCriterion 转化层判据');
has(M.UNIT_SKELETON.note, '看来做功有快慢之分', 'UNIT_SKELETON note 合并依据原文');

eq(keysOf(M.CONCEPT_MAP), 'center,branches,note', 'CONCEPT_MAP 字段');
eq(M.CONCEPT_MAP.center, '功和机械能', 'CONCEPT_MAP center');
eq(M.CONCEPT_MAP.branches.length, 3, 'CONCEPT_MAP branches 长度');
eq(M.CONCEPT_MAP.branches.map((x) => x.layer).join(','), '功层,能量层,转化层', 'CONCEPT_MAP 三层名');
eq(M.CONCEPT_MAP.branches[0].sections.join(','), '11.1,11.2', 'CONCEPT_MAP 功层节');
eq(M.CONCEPT_MAP.branches[1].sections.join(','), '11.3', 'CONCEPT_MAP 能量层节');
eq(M.CONCEPT_MAP.branches[2].sections.join(','), '11.4', 'CONCEPT_MAP 转化层节');
arr(M.CONCEPT_MAP.branches[0].items, 'CONCEPT_MAP 功层 items');
arr(M.CONCEPT_MAP.branches[1].items, 'CONCEPT_MAP 能量层 items');
arr(M.CONCEPT_MAP.branches[2].items, 'CONCEPT_MAP 转化层 items');
has(M.CONCEPT_MAP.note, '定性比较', 'CONCEPT_MAP note 精度差异');

eq(keysOf(M.S1_INTRO), 'no,title,question,views,moral', 'S1_INTRO 字段');
eq(M.S1_INTRO.no, '11.1', 'S1_INTRO no');
eq(M.S1_INTRO.title, '功', 'S1_INTRO title');
has(M.S1_INTRO.question, '叉车', 'S1_INTRO question 叉车');
has(M.S1_INTRO.views, '搬而未起', 'S1_INTRO views 搬而未起');
has(M.S1_INTRO.views, '推车前行', 'S1_INTRO views 推车前行');
has(M.S1_INTRO.moral, '力有没有换来位移', 'S1_INTRO moral');

eq(keysOf(M.S2_INTRO), 'no,title,question,reason,moral', 'S2_INTRO 字段');
eq(M.S2_INTRO.no, '11.2', 'S2_INTRO no');
eq(M.S2_INTRO.title, '功率', 'S2_INTRO title');
has(M.S2_INTRO.question, '几百块砖', 'S2_INTRO question 搬砖');
has(M.S2_INTRO.question, '做功有快慢之分', 'S2_INTRO question 快慢');
has(M.S2_INTRO.reason, '路程与时间之比', 'S2_INTRO reason 类比速度');
has(M.S2_INTRO.moral, '功除以时间', 'S2_INTRO moral');

eq(keysOf(M.S3_INTRO), 'no,title,question,criterion,moral', 'S3_INTRO 字段');
eq(M.S3_INTRO.no, '11.3', 'S3_INTRO no');
eq(M.S3_INTRO.title, '动能和势能', 'S3_INTRO title');
has(M.S3_INTRO.question, '西瓜皮', 'S3_INTRO question 西瓜皮');
has(M.S3_INTRO.criterion, '能够对外做功', 'S3_INTRO criterion 判据');
has(M.S3_INTRO.moral, '能做功的本领', 'S3_INTRO moral');

eq(keysOf(M.S4_INTRO), 'no,title,question,project,tasks,moral', 'S4_INTRO 字段');
eq(M.S4_INTRO.no, '11.4', 'S4_INTRO no');
eq(M.S4_INTRO.title, '机械能及其转化', 'S4_INTRO title');
has(M.S4_INTRO.question, '铁锁', 'S4_INTRO question 铁锁');
has(M.S4_INTRO.question, '鼻子', 'S4_INTRO question 鼻子');
has(M.S4_INTRO.project, '总和不变', 'S4_INTRO project 总和不变');
eq(M.S4_INTRO.tasks.length, 2, 'S4_INTRO tasks 长度');
has(M.S4_INTRO.tasks[0], '滚摆', 'S4_INTRO tasks[0]');
has(M.S4_INTRO.tasks[1], '守恒', 'S4_INTRO tasks[1]');
has(M.S4_INTRO.moral, '总和变不变', 'S4_INTRO moral');

// ============ 板块 2 11.1 功 ============
console.log('== 板块 2 11.1 功 ==');
eq(keysOf(M.WORK_DEF), 'define,factors,example,counter,keyPoint', 'WORK_DEF 字段');
has(M.WORK_DEF.define, '在这个力的方向上移动了一段距离', 'WORK_DEF define 方向');
has(M.WORK_DEF.factors, '作用在物体上的力', 'WORK_DEF factors 力');
has(M.WORK_DEF.factors, '物体在这个力的方向上移动的距离', 'WORK_DEF factors 距离');
has(M.WORK_DEF.factors, '缺一个', 'WORK_DEF factors 缺一为零');
has(M.WORK_DEF.example, '叉车', 'WORK_DEF example 叉车');
has(M.WORK_DEF.counter, '搬石头搬而未起', 'WORK_DEF counter 搬而未起');
has(M.WORK_DEF.counter, '推桌子推而未动', 'WORK_DEF counter 推而未动');
has(M.WORK_DEF.keyPoint, '在力的方向上', 'WORK_DEF keyPoint 五个字');
has(M.WORK_DEF.keyPoint, '提着箱子', 'WORK_DEF keyPoint 垂直例');

eq(keysOf(M.WORK_JUDGE), 'question,noWork,work,keyPoint', 'WORK_JUDGE 字段');
has(M.WORK_JUDGE.question, '搬石头', 'WORK_JUDGE question 搬石头');
has(M.WORK_JUDGE.question, '推车', 'WORK_JUDGE question 推车');
has(M.WORK_JUDGE.noWork, '没有做功', 'WORK_JUDGE noWork');
has(M.WORK_JUDGE.work, '做了功', 'WORK_JUDGE work');
has(M.WORK_JUDGE.keyPoint, '方向关系', 'WORK_JUDGE keyPoint 方向关系');
has(M.WORK_JUDGE.keyPoint, '施力的物体做了功', 'WORK_JUDGE keyPoint 说法习惯');

eq(keysOf(M.WORK_FORMULA), 'words,formula,unit,unitName,keyPoint', 'WORK_FORMULA 字段');
has(M.WORK_FORMULA.words, '乘积', 'WORK_FORMULA words 乘积');
eq(M.WORK_FORMULA.formula, 'W = Fs', 'WORK_FORMULA formula');
has(M.WORK_FORMULA.unit, '牛米', 'WORK_FORMULA unit 牛米');
has(M.WORK_FORMULA.unit, '焦耳', 'WORK_FORMULA unit 焦耳');
has(M.WORK_FORMULA.unit, '符号是 J', 'WORK_FORMULA unit 符号');
has(M.WORK_FORMULA.unitName, '1 J = 1 N·m', 'WORK_FORMULA unitName 换算');
has(M.WORK_FORMULA.keyPoint, '不是物体走过的总路程', 'WORK_FORMULA keyPoint 总路程');

eq(keysOf(M.WORK_EXAMPLE), 'question,solve1,solve2,answer,keyPoint', 'WORK_EXAMPLE 字段');
has(M.WORK_EXAMPLE.question, '装配式建筑', 'WORK_EXAMPLE question 装配式');
has(M.WORK_EXAMPLE.question, '1.5 t', 'WORK_EXAMPLE question 1.5 t');
has(M.WORK_EXAMPLE.question, '30 m', 'WORK_EXAMPLE question 30 m');
has(M.WORK_EXAMPLE.question, '3 m', 'WORK_EXAMPLE question 3 m');
has(M.WORK_EXAMPLE.solve1, '1.5×10⁴ N', 'WORK_EXAMPLE solve1 拉力');
has(M.WORK_EXAMPLE.solve1, '4.5×10⁵ J', 'WORK_EXAMPLE solve1 做功');
has(M.WORK_EXAMPLE.solve2, 's′ = 0', 'WORK_EXAMPLE solve2 s′=0');
has(M.WORK_EXAMPLE.answer, '4.5×10⁵ J', 'WORK_EXAMPLE answer 4.5');
has(M.WORK_EXAMPLE.answer, '做功 0', 'WORK_EXAMPLE answer 零功');
has(M.WORK_EXAMPLE.keyPoint, '位移跟力垂直', 'WORK_EXAMPLE keyPoint 垂直');

for (let i = 0; i < M.S1_EXERCISES.length; i++) {
  const e = M.S1_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S1_EXERCISES[${i}] 字段`);
  eq(e.no, i + 1, `S1_EXERCISES[${i}] no`);
  str(e.question, `S1_EXERCISES[${i}] question`);
  str(e.answer, `S1_EXERCISES[${i}] answer`);
  str(e.keyPoint, `S1_EXERCISES[${i}] keyPoint`);
}
has(M.S1_EXERCISES[0].question, '冰壶', 'S1 第1题 冰壶');
has(M.S1_EXERCISES[0].answer, 'A 到 B', 'S1 第1题 A到B');
has(M.S1_EXERCISES[0].answer, '惯性', 'S1 第1题 惯性');
has(M.S1_EXERCISES[0].keyPoint, '读数来自插图', 'S1 第1题 插图注明');
has(M.S1_EXERCISES[1].question, '2 000 kg', 'S1 第2题 质量');
has(M.S1_EXERCISES[1].question, '400 m', 'S1 第2题 距离');
has(M.S1_EXERCISES[1].question, '3×10⁵ J', 'S1 第2题 做功');
has(M.S1_EXERCISES[1].answer, '750 N', 'S1 第2题 拉力答案');
has(M.S1_EXERCISES[1].keyPoint, '用不上', 'S1 第2题 多余条件');
has(M.S1_EXERCISES[2].question, '200 kg', 'S1 第3题 质量');
has(M.S1_EXERCISES[2].question, '0.8 m', 'S1 第3题 举高');
has(M.S1_EXERCISES[2].question, '2 m', 'S1 第3题 水平');
has(M.S1_EXERCISES[2].answer, '1 600 J', 'S1 第3题 答案');
has(M.S1_EXERCISES[3].question, '鸡蛋', 'S1 第4题 鸡蛋');
has(M.S1_EXERCISES[3].question, '2 m', 'S1 第4题 高度');
has(M.S1_EXERCISES[3].answer, '50 g', 'S1 第4题 估质量');
has(M.S1_EXERCISES[3].answer, '1 J', 'S1 第4题 答案');
has(M.S1_EXERCISES[3].keyPoint, '估', 'S1 第4题 估数');

// ============ 板块 3 11.2 功率 ============
console.log('== 板块 3 11.2 功率 ==');
eq(keysOf(M.POWER_DEF), 'compare,define,formula,keyPoint', 'POWER_DEF 字段');
has(M.POWER_DEF.compare, '用时短', 'POWER_DEF compare 用时短');
has(M.POWER_DEF.compare, '做功多', 'POWER_DEF compare 做功多');
has(M.POWER_DEF.define, '功与做功所用时间之比叫作功率', 'POWER_DEF define 定义句');
has(M.POWER_DEF.define, '表示做功的快慢', 'POWER_DEF define 快慢');
eq(M.POWER_DEF.formula, 'P = W/t', 'POWER_DEF formula');
has(M.POWER_DEF.keyPoint, '比值定义', 'POWER_DEF keyPoint 比值定义');
has(M.POWER_DEF.keyPoint, '速度 v = s/t', 'POWER_DEF keyPoint 类比速度');

eq(keysOf(M.POWER_UNIT), 'unit,unitName,kw,scale,keyPoint', 'POWER_UNIT 字段');
has(M.POWER_UNIT.unit, '焦耳每秒', 'POWER_UNIT unit 焦耳每秒');
has(M.POWER_UNIT.unit, '瓦特', 'POWER_UNIT unit 瓦特');
has(M.POWER_UNIT.unitName, '1 W = 1 J/s', 'POWER_UNIT unitName 换算');
has(M.POWER_UNIT.kw, '1 kW = 10³ W', 'POWER_UNIT kw 换算');
has(M.POWER_UNIT.scale, '优秀运动员', 'POWER_UNIT scale 运动员');
has(M.POWER_UNIT.scale, '长征五号', 'POWER_UNIT scale 长征五号');
has(M.POWER_UNIT.scale, '盾构机', 'POWER_UNIT scale 盾构机');
has(M.POWER_UNIT.scale, '一百万千瓦', 'POWER_UNIT scale 百万千瓦');
has(M.POWER_UNIT.keyPoint, '符号撞车', 'POWER_UNIT keyPoint 符号撞车');

eq(keysOf(M.POWER_EXAMPLE), 'question,solve,answer,keyPoint', 'POWER_EXAMPLE 字段');
has(M.POWER_EXAMPLE.question, '6 t', 'POWER_EXAMPLE question 6 t');
has(M.POWER_EXAMPLE.question, '15 s', 'POWER_EXAMPLE question 15 s');
has(M.POWER_EXAMPLE.question, '1 m', 'POWER_EXAMPLE question 1 m');
has(M.POWER_EXAMPLE.solve, '6×10⁴ N', 'POWER_EXAMPLE solve 拉力');
has(M.POWER_EXAMPLE.solve, '6×10⁴ J', 'POWER_EXAMPLE solve 做功');
has(M.POWER_EXAMPLE.solve, '4×10³ W', 'POWER_EXAMPLE solve 功率');
has(M.POWER_EXAMPLE.answer, '4×10³ W', 'POWER_EXAMPLE answer');
has(M.POWER_EXAMPLE.keyPoint, '先算功', 'POWER_EXAMPLE keyPoint 两段');
has(M.POWER_EXAMPLE.keyPoint, '6×10³ kg', 'POWER_EXAMPLE keyPoint 吨换千克');

for (let i = 0; i < M.S2_EXERCISES.length; i++) {
  const e = M.S2_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S2_EXERCISES[${i}] 字段`);
  eq(e.no, i + 1, `S2_EXERCISES[${i}] no`);
  str(e.question, `S2_EXERCISES[${i}] question`);
  str(e.answer, `S2_EXERCISES[${i}] answer`);
  str(e.keyPoint, `S2_EXERCISES[${i}] keyPoint`);
}
has(M.S2_EXERCISES[0].question, '720 N', 'S2 第1题 牵引力');
has(M.S2_EXERCISES[0].question, '0.9 km', 'S2 第1题 距离');
has(M.S2_EXERCISES[0].answer, '900 m', 'S2 第1题 换算米');
has(M.S2_EXERCISES[0].answer, '120 s', 'S2 第1题 换算秒');
has(M.S2_EXERCISES[0].answer, '5 400 W', 'S2 第1题 功率');
has(M.S2_EXERCISES[1].question, '1.2 t', 'S2 第2题 质量');
has(M.S2_EXERCISES[1].question, '2 楼', 'S2 第2题 2楼');
has(M.S2_EXERCISES[1].question, '5 楼', 'S2 第2题 5楼');
has(M.S2_EXERCISES[1].answer, '9 m', 'S2 第2题 高度');
has(M.S2_EXERCISES[1].answer, '1.08×10⁴ W', 'S2 第2题 功率');
has(M.S2_EXERCISES[1].keyPoint, '楼层差', 'S2 第2题 楼层差');
has(M.S2_EXERCISES[2].question, '25 kW', 'S2 第3题 拖拉机');
has(M.S2_EXERCISES[2].question, '0.4 kW', 'S2 第3题 耕牛');
has(M.S2_EXERCISES[2].answer, '250 h', 'S2 第3题 答案');
has(M.S2_EXERCISES[3].question, '80 km/h', 'S2 第4题 速度');
has(M.S2_EXERCISES[3].question, '200 kW', 'S2 第4题 功率');
has(M.S2_EXERCISES[3].answer, '1.44×10⁹ J', 'S2 第4题 做功');
has(M.S2_EXERCISES[3].answer, '9 000 N', 'S2 第4题 阻力');
has(M.S2_EXERCISES[3].keyPoint, '二力平衡', 'S2 第4题 二力平衡');

// ============ 板块 4 11.3 动能和势能 ============
console.log('== 板块 4 11.3 动能和势能 ==');
eq(keysOf(M.ENERGY_DEF), 'phenomena,define,unit,measure,keyPoint', 'ENERGY_DEF 字段');
has(M.ENERGY_DEF.phenomena, '西瓜皮', 'ENERGY_DEF phenomena 西瓜皮');
has(M.ENERGY_DEF.phenomena, '压缩的弹簧', 'ENERGY_DEF phenomena 弹簧');
has(M.ENERGY_DEF.phenomena, '流水', 'ENERGY_DEF phenomena 流水');
has(M.ENERGY_DEF.define, '能够对外做功', 'ENERGY_DEF define 能够对外做功');
has(M.ENERGY_DEF.unit, '也是焦耳', 'ENERGY_DEF unit 焦耳');
has(M.ENERGY_DEF.measure, '能够做的功越多', 'ENERGY_DEF measure 量度');
has(M.ENERGY_DEF.keyPoint, '「能够」不是「正在」', 'ENERGY_DEF keyPoint 能够');

eq(keysOf(M.KINETIC_DEF), 'define,all,keyPoint', 'KINETIC_DEF 字段');
has(M.KINETIC_DEF.define, '由于运动而具有的能', 'KINETIC_DEF define');
has(M.KINETIC_DEF.all, '一切运动的物体', 'KINETIC_DEF all');
has(M.KINETIC_DEF.keyPoint, '在不在动', 'KINETIC_DEF keyPoint 判据');

eq(keysOf(M.KINETIC_EXP), 'method,control,fill1,fill1Answer,fill2,fill2Answer,keyPoint', 'KINETIC_EXP 字段');
has(M.KINETIC_EXP.method, '钢球', 'KINETIC_EXP method 钢球');
has(M.KINETIC_EXP.method, '木块', 'KINETIC_EXP method 木块');
has(M.KINETIC_EXP.method, '斜槽', 'KINETIC_EXP method 斜槽');
has(M.KINETIC_EXP.method, '反映了钢球动能的大小', 'KINETIC_EXP method 转换');
has(M.KINETIC_EXP.control, '同一钢球', 'KINETIC_EXP control 同一钢球');
has(M.KINETIC_EXP.control, '质量不同', 'KINETIC_EXP control 质量不同');
has(M.KINETIC_EXP.fill1, '速度越', 'KINETIC_EXP fill1 填空');
eq(M.KINETIC_EXP.fill1Answer, '越大 / 越远 / 越大', 'KINETIC_EXP fill1Answer');
has(M.KINETIC_EXP.fill2, '质量越', 'KINETIC_EXP fill2 填空');
eq(M.KINETIC_EXP.fill2Answer, '大 / 越大', 'KINETIC_EXP fill2Answer');
has(M.KINETIC_EXP.keyPoint, '教材本身设计的填空', 'KINETIC_EXP keyPoint 填空来源');
has(M.KINETIC_EXP.keyPoint, 'R-C29', 'KINETIC_EXP keyPoint R-C29');

eq(keysOf(M.KINETIC_CONCLUSION), 'conclusion,speedLimit,why,keyPoint', 'KINETIC_CONCLUSION 字段');
has(M.KINETIC_CONCLUSION.conclusion, '质量相同的物体', 'KINETIC_CONCLUSION conclusion 质量相同');
has(M.KINETIC_CONCLUSION.conclusion, '运动速度相同的物体', 'KINETIC_CONCLUSION conclusion 速度相同');
has(M.KINETIC_CONCLUSION.speedLimit, '100 km/h', 'KINETIC_CONCLUSION speedLimit 100');
has(M.KINETIC_CONCLUSION.speedLimit, '80 km/h', 'KINETIC_CONCLUSION speedLimit 80');
has(M.KINETIC_CONCLUSION.why, '质量大的车', 'KINETIC_CONCLUSION why 质量大');
has(M.KINETIC_CONCLUSION.keyPoint, '两个「越大」并列', 'KINETIC_CONCLUSION keyPoint 并列');

eq(keysOf(M.GRAVITY_PE), 'define,factors,damDebate,damAnswer,keyPoint', 'GRAVITY_PE 字段');
has(M.GRAVITY_PE.define, '受到重力并处在一定高度', 'GRAVITY_PE define');
has(M.GRAVITY_PE.factors, '质量越大', 'GRAVITY_PE factors 质量');
has(M.GRAVITY_PE.factors, '位置越高', 'GRAVITY_PE factors 高度');
has(M.GRAVITY_PE.damDebate, '270 m', 'GRAVITY_PE damDebate 270');
has(M.GRAVITY_PE.damDebate, '70 m', 'GRAVITY_PE damDebate 70');
has(M.GRAVITY_PE.damDebate, '30 万人', 'GRAVITY_PE damDebate 30 万人');
has(M.GRAVITY_PE.damAnswer, '不能', 'GRAVITY_PE damAnswer 不能');
has(M.GRAVITY_PE.damAnswer, '水量', 'GRAVITY_PE damAnswer 水量');
has(M.GRAVITY_PE.keyPoint, '缺一个都判不了大小', 'GRAVITY_PE keyPoint 两变量');

eq(keysOf(M.ELASTIC_PE), 'define,factors,potential,keyPoint', 'ELASTIC_PE 字段');
has(M.ELASTIC_PE.define, '弹性形变', 'ELASTIC_PE define 弹性形变');
has(M.ELASTIC_PE.factors, '弹性形变越大', 'ELASTIC_PE factors');
has(M.ELASTIC_PE.potential, '重力势能和弹性势能是常见的两种势能', 'ELASTIC_PE potential 两种势能');
has(M.ELASTIC_PE.keyPoint, '橡皮泥', 'ELASTIC_PE keyPoint 橡皮泥');

for (let i = 0; i < M.S3_EXERCISES.length; i++) {
  const e = M.S3_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S3_EXERCISES[${i}] 字段`);
  eq(e.no, i + 1, `S3_EXERCISES[${i}] no`);
  str(e.question, `S3_EXERCISES[${i}] question`);
  str(e.answer, `S3_EXERCISES[${i}] answer`);
  str(e.keyPoint, `S3_EXERCISES[${i}] keyPoint`);
}
has(M.S3_EXERCISES[0].question, '三个物体', 'S3 第1题 三例');
has(M.S3_EXERCISES[0].answer, '动能', 'S3 第1题 动能');
has(M.S3_EXERCISES[0].answer, '重力势能', 'S3 第1题 重力势能');
has(M.S3_EXERCISES[0].answer, '弹性势能', 'S3 第1题 弹性势能');
has(M.S3_EXERCISES[1].answer, '吊灯具有重力势能', 'S3 第2题 吊灯');
has(M.S3_EXERCISES[1].answer, '既有动能又有重力势能', 'S3 第2题 飞机');
has(M.S3_EXERCISES[2].answer, '高架站台上时具有重力势能', 'S3 第3题 停靠');
has(M.S3_EXERCISES[3].question, '同一高度', 'S3 第4题 同一高度');
has(M.S3_EXERCISES[3].answer, '相同的速度', 'S3 第4题 速度相同');
has(M.S3_EXERCISES[3].answer, '撞出的距离', 'S3 第4题 距离');
has(M.S3_EXERCISES[4].answer, '动能随速度的增大而增大', 'S3 第5题 动能增大');

// ============ 板块 5 11.4 与复习与提高 ============
console.log('== 板块 5 11.4 与复习与提高 ==');
eq(keysOf(M.MECH_ENERGY), 'define,keyPoint', 'MECH_ENERGY 字段');
has(M.MECH_ENERGY.define, '统称为机械能', 'MECH_ENERGY define 统称');
has(M.MECH_ENERGY.define, '动能', 'MECH_ENERGY define 动能');
has(M.MECH_ENERGY.define, '重力势能', 'MECH_ENERGY define 重力势能');
has(M.MECH_ENERGY.define, '弹性势能', 'MECH_ENERGY define 弹性势能');
has(M.MECH_ENERGY.keyPoint, '袋子', 'MECH_ENERGY keyPoint 袋子');

eq(keysOf(M.CONVERT), 'examples,keyPoint', 'CONVERT 字段');
has(M.CONVERT.examples, '苹果', 'CONVERT examples 苹果');
has(M.CONVERT.examples, '弯弓射箭', 'CONVERT examples 射箭');
has(M.CONVERT.examples, '蹦床', 'CONVERT examples 蹦床');
has(M.CONVERT.keyPoint, '正在减少', 'CONVERT keyPoint 谁在减少');

eq(keysOf(M.ROLLER_DEMO), 'desc,steps,keyPoint', 'ROLLER_DEMO 字段');
has(M.ROLLER_DEMO.desc, '滚摆', 'ROLLER_DEMO desc 滚摆');
has(M.ROLLER_DEMO.desc, 'A、C 是两侧最高点', 'ROLLER_DEMO desc AC最高');
has(M.ROLLER_DEMO.desc, 'B 是最低点', 'ROLLER_DEMO desc B最低');
has(M.ROLLER_DEMO.steps, '越转越快', 'ROLLER_DEMO steps 越转越快');
has(M.ROLLER_DEMO.steps, '越转越慢', 'ROLLER_DEMO steps 越转越慢');
has(M.ROLLER_DEMO.keyPoint, '最低点', 'ROLLER_DEMO keyPoint 最低点');
has(M.ROLLER_DEMO.keyPoint, '读数来自插图', 'ROLLER_DEMO keyPoint 插图');

eq(keysOf(M.CONSERVATION), 'statement,condition,keyPoint', 'CONSERVATION 字段');
has(M.CONSERVATION.statement, '只有动能和势能相互转化', 'CONSERVATION statement 条件');
has(M.CONSERVATION.statement, '总和不变', 'CONSERVATION statement 总和');
has(M.CONSERVATION.statement, '机械能是守恒的', 'CONSERVATION statement 守恒');
has(M.CONSERVATION.condition, '没有摩擦', 'CONSERVATION condition 摩擦');
has(M.CONSERVATION.condition, '内能', 'CONSERVATION condition 内能');
has(M.CONSERVATION.keyPoint, '一字之差', 'CONSERVATION keyPoint 两问法');

eq(keysOf(M.LOCK_DEMO), 'question,answer,keyPoint', 'LOCK_DEMO 字段');
has(M.LOCK_DEMO.question, '铁锁', 'LOCK_DEMO question 铁锁');
has(M.LOCK_DEMO.question, '鼻子', 'LOCK_DEMO question 鼻子');
has(M.LOCK_DEMO.answer, '不会', 'LOCK_DEMO answer 不会');
has(M.LOCK_DEMO.answer, '总和不变', 'LOCK_DEMO answer 总和');
has(M.LOCK_DEMO.keyPoint, '凭空多出了能量', 'LOCK_DEMO keyPoint 凭空多能');

eq(keysOf(M.WATER_WIND), 'water,wind,keyPoint', 'WATER_WIND 字段');
has(M.WATER_WIND.water, '2000 多年前', 'WATER_WIND water 水磨年代');
has(M.WATER_WIND.water, '水磨', 'WATER_WIND water 水磨');
has(M.WATER_WIND.water, '19 世纪', 'WATER_WIND water 19世纪');
has(M.WATER_WIND.water, '拦河坝', 'WATER_WIND water 拦河坝');
has(M.WATER_WIND.water, '水位差越大', 'WATER_WIND water 水位差');
has(M.WATER_WIND.wind, '风车', 'WATER_WIND wind 风车');
has(M.WATER_WIND.wind, '新疆、内蒙古', 'WATER_WIND wind 风车田');
has(M.WATER_WIND.keyPoint, '重力势能 → 动能', 'WATER_WIND keyPoint 链条');

eq(keysOf(M.PUMPED_STORAGE), 'desc,data,keyPoint', 'PUMPED_STORAGE 字段');
has(M.PUMPED_STORAGE.desc, '上下两座水库', 'PUMPED_STORAGE desc 两水库');
has(M.PUMPED_STORAGE.desc, '用电低谷', 'PUMPED_STORAGE desc 低谷');
has(M.PUMPED_STORAGE.desc, '用电高峰', 'PUMPED_STORAGE desc 高峰');
has(M.PUMPED_STORAGE.desc, '超级充电宝', 'PUMPED_STORAGE desc 充电宝');
has(M.PUMPED_STORAGE.data, '4 579 万千瓦', 'PUMPED_STORAGE data 装机');
has(M.PUMPED_STORAGE.data, '2022 年', 'PUMPED_STORAGE data 年份');
has(M.PUMPED_STORAGE.data, '居世界首位', 'PUMPED_STORAGE data 首位');
has(M.PUMPED_STORAGE.keyPoint, '闭环', 'PUMPED_STORAGE keyPoint 闭环');

for (let i = 0; i < M.S4_EXERCISES.length; i++) {
  const e = M.S4_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S4_EXERCISES[${i}] 字段`);
  eq(e.no, i + 1, `S4_EXERCISES[${i}] no`);
  str(e.question, `S4_EXERCISES[${i}] question`);
  str(e.answer, `S4_EXERCISES[${i}] answer`);
  str(e.keyPoint, `S4_EXERCISES[${i}] keyPoint`);
}
has(M.S4_EXERCISES[0].question, '荡秋千', 'S4 第1题 秋千');
has(M.S4_EXERCISES[0].answer, '重力势能转化为动能', 'S4 第1题 势转动');
has(M.S4_EXERCISES[0].answer, '动能转化为重力势能', 'S4 第1题 动转势');
has(M.S4_EXERCISES[1].question, '跳台滑雪', 'S4 第2题 跳台');
has(M.S4_EXERCISES[1].question, 'A', 'S4 第2题 A点');
has(M.S4_EXERCISES[1].question, 'D', 'S4 第2题 D点');
has(M.S4_EXERCISES[1].keyPoint, '读数来自插图', 'S4 第2题 插图');
has(M.S4_EXERCISES[2].question, '乒乓球', 'S4 第3题 乒乓球');
has(M.S4_EXERCISES[2].answer, '弹性势能', 'S4 第3题 弹性势能');
has(M.S4_EXERCISES[2].keyPoint, '额外给', 'S4 第3题 额外能量');
has(M.S4_EXERCISES[3].question, '橡皮筋', 'S4 第4题 橡皮筋');
has(M.S4_EXERCISES[3].answer, '扭转', 'S4 第4题 扭转');
has(M.S4_EXERCISES[3].keyPoint, '惯性', 'S4 第4题 惯性');

for (let i = 0; i < M.REVIEW_EXERCISES.length; i++) {
  const e = M.REVIEW_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `REVIEW_EXERCISES[${i}] 字段`);
  eq(e.no, i + 1, `REVIEW_EXERCISES[${i}] no`);
  str(e.question, `REVIEW_EXERCISES[${i}] question`);
  str(e.answer, `REVIEW_EXERCISES[${i}] answer`);
  str(e.keyPoint, `REVIEW_EXERCISES[${i}] keyPoint`);
}
has(M.REVIEW_EXERCISES[0].question, '足球', 'REVIEW 第1题 足球');
has(M.REVIEW_EXERCISES[0].question, '行李箱', 'REVIEW 第1题 行李箱');
has(M.REVIEW_EXERCISES[0].answer, '不做功', 'REVIEW 第1题 不做功');
has(M.REVIEW_EXERCISES[0].answer, '惯性', 'REVIEW 第1题 惯性');
has(M.REVIEW_EXERCISES[1].question, '40 N', 'REVIEW 第2题 40 N');
has(M.REVIEW_EXERCISES[1].answer, '400 J', 'REVIEW 第2题 400 J');
has(M.REVIEW_EXERCISES[1].keyPoint, '480', 'REVIEW 第2题 错答 480');
has(M.REVIEW_EXERCISES[2].question, '171 kg', 'REVIEW 第3题 171 kg');
has(M.REVIEW_EXERCISES[2].question, '1 710 N', 'REVIEW 第3题 1710 N');
has(M.REVIEW_EXERCISES[2].answer, '1.8 m', 'REVIEW 第3题 1.8 m');
has(M.REVIEW_EXERCISES[2].answer, '3 078 J', 'REVIEW 第3题 3078 J');
has(M.REVIEW_EXERCISES[3].question, '11 楼', 'REVIEW 第4题 11楼');
has(M.REVIEW_EXERCISES[3].question, '60 kg', 'REVIEW 第4题 60 kg');
has(M.REVIEW_EXERCISES[3].answer, '10 层', 'REVIEW 第4题 10层');
has(M.REVIEW_EXERCISES[3].answer, '30 m', 'REVIEW 第4题 30 m');
has(M.REVIEW_EXERCISES[3].answer, '1.8×10⁴ J', 'REVIEW 第4题 功');
has(M.REVIEW_EXERCISES[3].answer, '900 W', 'REVIEW 第4题 功率');
has(M.REVIEW_EXERCISES[4].question, '5', 'REVIEW 第5题 限速5');
has(M.REVIEW_EXERCISES[4].answer, '禁止高空抛物', 'REVIEW 第5题 抛物');
has(M.REVIEW_EXERCISES[4].answer, '动能', 'REVIEW 第5题 动能');
has(M.REVIEW_EXERCISES[4].answer, '重力势能', 'REVIEW 第5题 重力势能');
has(M.REVIEW_EXERCISES[4].keyPoint, '读数来自插图', 'REVIEW 第5题 插图');
has(M.REVIEW_EXERCISES[5].question, '300 kg', 'REVIEW 第6题 300 kg');
has(M.REVIEW_EXERCISES[5].question, '860 m/s', 'REVIEW 第6题 860');
has(M.REVIEW_EXERCISES[5].answer, '150 J', 'REVIEW 第6题 150 J');
has(M.REVIEW_EXERCISES[5].answer, '200 J', 'REVIEW 第6题 200 J');
has(M.REVIEW_EXERCISES[5].answer, '3 698 J', 'REVIEW 第6题 3698 J');
has(M.REVIEW_EXERCISES[5].answer, '1 985 J', 'REVIEW 第6题 1985 J');
has(M.REVIEW_EXERCISES[5].answer, '速度对动能的影响更大', 'REVIEW 第6题 结论');
has(M.REVIEW_EXERCISES[6].question, '撑竿跳高', 'REVIEW 第7题 撑竿');
has(M.REVIEW_EXERCISES[6].answer, '弹性势能', 'REVIEW 第7题 弹性势能');
has(M.REVIEW_EXERCISES[7].question, '橡皮泥', 'REVIEW 第8题 橡皮泥');
has(M.REVIEW_EXERCISES[7].answer, '凹陷', 'REVIEW 第8题 凹陷');

// ============ 板块 6 查询函数 ============
console.log('== 板块 6 查询函数 ==');
const q4v = (fn, q, o) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4K, `${fn}(${q}) 四字段`);
  if (r) {
    eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const f of ['依据', '要点', '注意']) ok(typeof r[f] === 'string', `${fn}(${q}) ${f} 是字符串`);
  }
};

// --- layerOf：6 种返回 + 2 个 EMPTY ---
lf('功和机械能', '功层', [['核心问题', '全章主线']]);
lf('功率', '功层', [['核心问题', '做功有多快']]);
lf('做功', '功层', [['核心问题', '力做了多少事']]);
lf('机械能', '转化层', [['核心问题', '能量在形式之间怎么流动']]);
lf('动能', '能量层', [['核心问题', '物体有多少做功的本领']]);
lf('重力势能', '能量层', [['核心问题', '物体有多少做功的本领']]);
lfe('量子纠缠与超导磁悬浮', '本章分三层');
lfe('今天天气怎么样', '本章分三层');

// --- 11.1 功 ---
q4v('workOf', '做功的两个必要因素', '做功的两个必要因素');
q4v('workOf', '搬而未起', '不做功的情况');
q4v('workOf', '推而未动', '不做功的情况');
q4v('workOf', '提着箱子水平走', '力与位移垂直时不做功');
q4v('workOf', '什么是功', '功');
q4v('workOf', '做功', '功');
q4v('workOf', '功的', '功');
qe('workOf', '量子纠缠', '功这一节可以问');
q4v('workJudgeOf', '想想议议', '想想议议：搬石头与推车');
q4v('workJudgeOf', '搬石头', '想想议议：搬石头与推车');
qe('workJudgeOf', '量子纠缠', '想想议议可以问');
q4v('workFormulaOf', '功的单位', '功的单位');
q4v('workFormulaOf', '焦耳', '功的单位');
q4v('workFormulaOf', '功的公式', '功的公式');
q4v('workFormulaOf', '怎么算功', '功的公式');
qe('workFormulaOf', '量子纠缠', '功的公式与单位可以问');
q4v('workExampleOf', '装配式建筑例题', '教材例题：装配式建筑构件');
q4v('workExampleOf', '例题', '教材例题：装配式建筑构件');
qe('workExampleOf', '量子纠缠', '教材例题可以问');

// --- 11.2 功率 ---
q4v('powerOf', '比较做功快慢', '比较做功快慢');
q4v('powerOf', '功率的公式', '功率的公式');
q4v('powerOf', '什么是功率', '功率');
q4v('powerOf', '功率', '功率');
qe('powerOf', '量子纠缠', '功率这一节可以问');
q4v('powerUnitOf', '功率的单位', '功率的单位');
q4v('powerUnitOf', '瓦特', '功率的单位');
qe('powerUnitOf', '量子纠缠', '功率的单位可以问');
q4v('powerScaleOf', '功率的量级', '功率的量级');
q4v('powerScaleOf', '运动员的功率多大', '功率的量级');
qe('powerScaleOf', '量子纠缠', '功率的量级可以问');
q4v('powerExampleOf', '起重机例题', '教材例题：起重机提升大石头');
q4v('powerExampleOf', '大石头', '教材例题：起重机提升大石头');
qe('powerExampleOf', '量子纠缠', '教材例题可以问');

// --- 11.3 动能和势能 ---
q4v('energyOf', '西瓜皮', '能够做功的物体具有能量');
q4v('energyOf', '能够做功', '能够做功的物体具有能量');
q4v('energyOf', '能量的单位', '能量的单位与量度');
q4v('energyOf', '什么是能量', '能量');
q4v('energyOf', '能量', '能量');
qe('energyOf', '量子纠缠', '能量这一节可以问');
q4v('kineticOf', '动能的大小跟什么有关', '动能的大小因素');
q4v('kineticOf', '什么是动能', '动能');
q4v('kineticOf', '动能', '动能');
qe('kineticOf', '量子纠缠', '动能可以问');
q4v('kineticExpOf', '动能实验怎么做', '研究物体的动能跟哪些因素有关');
q4v('kineticExpOf', '钢球', '研究物体的动能跟哪些因素有关');
qe('kineticExpOf', '量子纠缠', '动能实验可以问');
q4v('speedLimitOf', '为什么要限速', '机动车限速');
q4v('speedLimitOf', '最高速度', '机动车限速');
qe('speedLimitOf', '量子纠缠', '限速可以问');
q4v('gravityPeOf', '重力势能的大小由什么决定', '重力势能的大小因素');
q4v('gravityPeOf', '什么是重力势能', '重力势能');
q4v('gravityPeOf', '重力势能', '重力势能');
qe('gravityPeOf', '量子纠缠', '重力势能可以问');
q4v('damDebateOf', '乌东德坝高', '坝高与重力势能');
q4v('damDebateOf', '水位差', '坝高与重力势能');
qe('damDebateOf', '量子纠缠', '坝高议议可以问');
q4v('elasticPeOf', '弹性势能的大小', '弹性势能的大小');
q4v('elasticPeOf', '什么是弹性势能', '弹性势能');
q4v('elasticPeOf', '势能', '两种势能');
qe('elasticPeOf', '量子纠缠', '弹性势能可以问');

// --- 11.4 机械能及其转化 ---
q4v('mechEnergyOf', '什么是机械能', '机械能');
q4v('mechEnergyOf', '机械能', '机械能');
qe('mechEnergyOf', '量子纠缠', '机械能可以问');
q4v('convertOf', '苹果下落', '动能和势能相互转化');
q4v('convertOf', '怎么判断转化方向', '判断转化方向');
qe('convertOf', '量子纠缠', '转化可以问');
q4v('rollerDemoOf', '滚摆', '滚摆与小球摆动');
q4v('rollerDemoOf', '想想做做', '滚摆与小球摆动');
qe('rollerDemoOf', '量子纠缠', '滚摆与摆动可以问');
q4v('conservationOf', '机械能守恒的条件', '机械能守恒的条件');
q4v('conservationOf', '机械能守恒', '机械能守恒');
qe('conservationOf', '量子纠缠', '机械能守恒可以问');
q4v('lockDemoOf', '铁锁摆回', '铁锁摆回打不到鼻子');
q4v('lockDemoOf', '鼻子', '铁锁摆回打不到鼻子');
qe('lockDemoOf', '量子纠缠', '铁锁演示可以问');
q4v('waterWindOf', '水能发电', '水能的利用');
q4v('waterWindOf', '风能', '风能的利用');
qe('waterWindOf', '量子纠缠', '水能和风能可以问');
q4v('pumpedOf', '抽水蓄能电站', '抽水蓄能电站');
q4v('pumpedOf', '超级充电宝', '抽水蓄能电站');
qe('pumpedOf', '量子纠缠', '抽水蓄能电站可以问');

// --- 人物 ---
q4v('scientistOf', '焦耳', '焦耳');
q4v('scientistOf', '瓦特', '瓦特');
qe('scientistOf', '量子纠缠', '本章的人物可以问');

// --- 习题索引 6 分支 ---
q4v('exerciseOf', '11.1 练习', '11.1 功 练习与应用');
q4v('exerciseOf', '11.2 练习', '11.2 功率 练习与应用');
q4v('exerciseOf', '11.3 练习', '11.3 动能和势能 练习与应用');
q4v('exerciseOf', '11.4 练习', '11.4 机械能及其转化 练习与应用');
q4v('exerciseOf', '复习与提高', '复习与提高');
q4v('exerciseOf', '习题', '本章全部习题');
qe('exerciseOf', '量子纠缠', '习题可以问');

// --- TERM_LIST 全量自命中 ---
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `TERM「${t.术语}」四字段`);
  const r = M.termOf(t.术语);
  ok(r !== null, `termOf(「${t.术语}」) 非 null`);
  if (r) eq(r.术语, t.术语, `termOf(「${t.术语}」) 自命中`);
  for (const f of ['定义', '要点', '注意']) ok(typeof t[f] === 'string', `TERM「${t.术语}」${f} 是字符串`);
  str(t.定义, `TERM「${t.术语}」定义非短`);
}
eq(M.termOf('功率的单位').术语, '功率', 'termOf 三级匹配 功率');
eq(M.termOf('做功的两个必要因素').术语, '做功的两个必要因素', 'termOf 精确 长术语');
eq(M.termOf('量子纠缠'), null, 'termOf 未匹配 null');

// --- NUM_LIST 全量自命中 + 精确数值 ---
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NMK, `NUM「${n.对象}」四字段`);
  const r = M.numberOf(n.对象);
  ok(r !== null, `numberOf(「${n.对象}」) 非 null`);
  if (r) {
    eq(r.对象, n.对象, `numberOf(「${n.对象}」) 自命中`);
    eq(r.数值, n.数值, `numberOf(「${n.对象}」) 数值`);
  }
  for (const f of ['数值', '含义', '注意']) ok(typeof n[f] === 'string', `NUM「${n.对象}」${f} 是字符串`);
  nonEmpty(n.数值, `NUM「${n.对象}」数值非空`);
}
eq(M.numberOf('例题构件提升高度').数值, '30 m', 'numberOf 构件高度');
eq(M.numberOf('例题大石头提升高度').数值, '1 m', 'numberOf 大石头高度');
eq(M.numberOf('练习2马车做功').数值, '3×10⁵ J', 'numberOf 马车做功');
eq(M.numberOf('练习2起重机做功').数值, '1.08×10⁵ J', 'numberOf 起重机做功');
eq(M.numberOf('本章取值 g').数值, '10 N/kg', 'numberOf 本章 g');
eq(M.numberOf('抽水蓄能总装机容量').数值, '4 579 万千瓦', 'numberOf 抽水蓄能装机');
eq(M.numberOf('量子纠缠'), null, 'numberOf 未匹配 null');

// --- 数值唯一性 ---
const numObjs = M.NUM_LIST.map((n) => n.对象.replace(/\s/g, ''));
eq(new Set(numObjs).size, numObjs.length, 'NUM_LIST 对象名零重复');
const termNames = M.TERM_LIST.map((t) => t.术语.replace(/\s/g, ''));
eq(new Set(termNames).size, termNames.length, 'TERM_LIST 术语零重复');

// ============ 板块 7 TRAPS 全量校验 ============
console.log('== 板块 7 TRAPS 全量校验 ==');
const tq = M.TRAPS.map((t) => t.q.replace(/\s/g, ''));
eq(new Set(tq).size, tq.length, 'TRAPS 题干去空白唯一（跨组）');
for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  eq(keysOf(t), 'q,a,why,ok', `TRAPS[${i}] 四字段`);
  ok(typeof t.q === 'string' && t.q.length > 2, `TRAPS[${i}] q 有效`);
  ok(t.a === '对' || t.a === '错', `TRAPS[${i}] a 只能是 对/错（实际 ${t.a}）`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `TRAPS[${i}] why ≥6 字符（实际 ${String(t.why).length}）`);
  eq(t.ok, t.a === '对', `TRAPS[${i}] ok 与 a 一致`);
  ok(!t.q.includes("'"), `TRAPS[${i}] q 无单引号`);
  ok(!t.q.includes('\\'), `TRAPS[${i}] q 无反斜杠`);
  ok(!String(t.why).includes("'"), `TRAPS[${i}] why 无单引号`);
  ok(!String(t.why).includes('\\'), `TRAPS[${i}] why 无反斜杠`);
  const hit = M.trapOf(t.q);
  ok(hit !== null, `TRAPS[${i}] trapOf 自命中`);
  if (hit) eq(hit.q, t.q, `TRAPS[${i}] trapOf 返回同一题干`);
  nonEmpty(t.q, `TRAPS[${i}] q 非空`);
}
const cnt = (list) => list.filter((t) => t.a === '对').length;
eq(cnt(M.TRAPS_WORK), 24, 'TRAPS_WORK 对数');
eq(M.TRAPS_WORK.length - cnt(M.TRAPS_WORK), 10, 'TRAPS_WORK 错数');
eq(cnt(M.TRAPS_ENERGY), 22, 'TRAPS_ENERGY 对数');
eq(M.TRAPS_ENERGY.length - cnt(M.TRAPS_ENERGY), 10, 'TRAPS_ENERGY 错数');
eq(cnt(M.TRAPS_CONVERT), 24, 'TRAPS_CONVERT 对数');
eq(M.TRAPS_CONVERT.length - cnt(M.TRAPS_CONVERT), 10, 'TRAPS_CONVERT 错数');
eq(cnt(M.TRAPS), 70, 'TRAPS 总计对');
eq(M.TRAPS.length - cnt(M.TRAPS), 30, 'TRAPS 总计错');
has(M.TRAPS_WORK.map((t) => t.q).join('|'), '功', 'TRAPS_WORK 归属功层');
has(M.TRAPS_ENERGY.map((t) => t.q).join('|'), '能', 'TRAPS_ENERGY 归属能量层');
has(M.TRAPS_CONVERT.map((t) => t.q).join('|'), '守恒', 'TRAPS_CONVERT 归属转化层');
ok(M.TRAPS[0].q === M.TRAPS_WORK[0].q, 'TRAPS 首条来自 WORK');
ok(M.TRAPS[M.TRAPS.length - 1].q === M.TRAPS_CONVERT[M.TRAPS_CONVERT.length - 1].q, 'TRAPS 末条来自 CONVERT');
ok(M.trapOf('量子纠缠与超导磁悬浮') === null, 'trapOf 未匹配 null');
ok(M.trapOf('搬而未起') !== null, 'trapOf 模糊命中');

// ============ 板块 8 汇总 ============
console.log('');
if (fails.length) {
  console.log('FAIL ' + fails.length + ' 项：');
  for (const f of fails) console.log('  - ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
} else {
  console.log(`${pass} / ${pass + fails.length} 通过`);
  console.log('全部通过 ✔');
}
