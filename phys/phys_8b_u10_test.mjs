// 人教版物理 八年级下册 第十章 浮力 —— 测试层
// 8 板块：0 导出清单 / 1 章扉页与骨架 / 2-5 各节常量与习题 / 6 查询函数 / 7 TRAPS / 8 汇总

import * as M from './phys_8b_u10.mjs';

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

// 覆盖率锚点：q4/qe 用字符串调用，正则抓不到 M.xxx，这里补字面量
const COVER_ANCHORS = [
  'M.layerOf', 'M.buoyancyOf', 'M.buoyancyDemoOf', 'M.buoyancyBalanceOf',
  'M.buoyancyFactorOf', 'M.buoyancyExpOf', 'M.buoyancyCauseOf',
  'M.archimedesOf', 'M.archimedesStoryOf', 'M.archimedesChainOf', 'M.archimedesExpOf',
  'M.floatSinkOf', 'M.floatDensityOf', 'M.shipOf', 'M.submarineOf',
  'M.balloonOf', 'M.densimeterOf', 'M.microOf', 'M.scientistOf',
  'M.exerciseOf', 'M.termOf', 'M.numberOf', 'M.trapOf',
];

// ============ 板块 0：导出清单与函数类型 ============
console.log('== 板块 0 导出清单与函数类型 ==');
{
  const keys = Object.keys(M);
  eq(keys.length, 69, '导出总数');
  const fns = keys.filter((k) => typeof M[k] === 'function');
  const ars = keys.filter((k) => Array.isArray(M[k]));
  const obs = keys.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k]));
  eq(fns.length, 23, '函数个数');
  eq(ars.length, 15, '数组个数');
  eq(obs.length, 31, '对象个数');

  eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F');
  eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF');
  eq(M.TF.join(','), '术语,定义,要点,注意', 'TF');
  eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF');

  eq(M.S1_EXERCISES.length, 4, 'S1_EXERCISES 长度');
  eq(M.S2_EXERCISES.length, 4, 'S2_EXERCISES 长度');
  eq(M.S3_EXERCISES.length, 5, 'S3_EXERCISES 长度');
  eq(M.S4_EXERCISES.length, 3, 'S4_EXERCISES 长度');
  eq(M.REVIEW_EXERCISES.length, 8, 'REVIEW_EXERCISES 长度');
  eq(M.TERM_LIST.length, 27, 'TERM_LIST 长度');
  eq(M.NUM_LIST.length, 87, 'NUM_LIST 长度');
  eq(M.TRAPS_BUOYANCY.length, 34, 'TRAPS_BUOYANCY 长度');
  eq(M.TRAPS_ARCH.length, 30, 'TRAPS_ARCH 长度');
  eq(M.TRAPS_FLOAT.length, 36, 'TRAPS_FLOAT 长度');
  eq(M.TRAPS.length, 100, 'TRAPS 长度');
  eq(COVER_ANCHORS.length, 23, 'COVER_ANCHORS 长度');
}

// ============ 板块 1：章扉页与骨架 ============
console.log('== 板块 1 章扉页与骨架 ==');
{
  const u = M.UNIT_OPENING;
  eq(keysOf(u), 'book,chapter,title,intro,sections,page_start,page_end,note', 'UNIT_OPENING 字段');
  has(u.book, '八年级下册', 'UNIT_OPENING book');
  nonEmpty(u.chapter, 'UNIT_OPENING chapter');
  has(u.title, '浮力', 'UNIT_OPENING title');
  has(u.intro, '明远', 'UNIT_OPENING intro 引例');
  has(u.intro, '40 万吨', 'UNIT_OPENING intro 装载量');
  has(u.intro, '浸入海水中的深度', 'UNIT_OPENING intro 吃水深度');
  eq(u.sections.length, 4, 'UNIT_OPENING sections 长度');
  eq(u.sections.map((s) => s.no).join(','), '10.1,10.2,10.3,10.4', 'UNIT_OPENING 节号');
  eq(u.sections.map((s) => s.layer).join(','), '浮力层,原理层,浮沉层,浮沉层', 'UNIT_OPENING 节层');
  eq(u.page_start, 63, 'UNIT_OPENING page_start');
  eq(u.page_end, 82, 'UNIT_OPENING page_end');
  has(u.note, '10.4 是跨学科实践节', 'UNIT_OPENING note');
  has(u.note, '四节', 'UNIT_OPENING note 节数');

  const k = M.UNIT_SKELETON;
  eq(keysOf(k), 'chain,sections,singleCriterion,note', 'UNIT_SKELETON 字段');
  has(k.chain, '10.1', 'UNIT_SKELETON chain 起');
  has(k.chain, '10.4', 'UNIT_SKELETON chain 止');
  has(k.chain, '排开液体的体积', 'UNIT_SKELETON chain 换元');
  eq(k.sections.length, 4, 'UNIT_SKELETON sections 长度');
  has(k.singleCriterion, 'ρ液', 'UNIT_SKELETON 单一判据 液体密度');
  has(k.singleCriterion, 'V排', 'UNIT_SKELETON 单一判据 排开体积');
  has(k.singleCriterion, 'G物', 'UNIT_SKELETON 单一判据 物重');
  has(k.singleCriterion, 'V排 不一定等于 V物', 'UNIT_SKELETON 单一判据 最大的坑');
  has(k.note, '定量', 'UNIT_SKELETON note 分水岭');
  has(k.note, '比第九章少一节', 'UNIT_SKELETON note 节数对比');

  const c = M.CONCEPT_MAP;
  eq(keysOf(c), 'center,branches,note', 'CONCEPT_MAP 字段');
  eq(c.center, '浮力', 'CONCEPT_MAP center');
  eq(c.branches.length, 3, 'CONCEPT_MAP branches 长度');
  has(c.branches[0].name, '浮力层', 'CONCEPT_MAP 分支1');
  has(c.branches[1].name, '原理层', 'CONCEPT_MAP 分支2');
  has(c.branches[2].name, '浮沉层', 'CONCEPT_MAP 分支3');
  eq(c.branches[0].items.length, 8, 'CONCEPT_MAP 分支1 项数');
  eq(c.branches[1].items.length, 7, 'CONCEPT_MAP 分支2 项数');
  eq(c.branches[2].items.length, 8, 'CONCEPT_MAP 分支3 项数');
  has(c.note, '定性', 'CONCEPT_MAP note');

  const s1 = M.S1_INTRO;
  eq(keysOf(s1), 'no,title,question,views,moral', 'S1_INTRO 字段');
  eq(s1.no, '10.1', 'S1_INTRO no');
  has(s1.title, '浮力', 'S1_INTRO title');
  has(s1.question, '冰山', 'S1_INTRO question 引例');
  has(s1.views, '浮力', 'S1_INTRO views 定义');
  has(s1.views, '浸没', 'S1_INTRO views 追问');
  has(s1.moral, '运动状态', 'S1_INTRO moral');

  const s2 = M.S2_INTRO;
  eq(keysOf(s2), 'no,title,question,reason,moral', 'S2_INTRO 字段');
  eq(s2.no, '10.2', 'S2_INTRO no');
  has(s2.title, '阿基米德原理', 'S2_INTRO title');
  has(s2.question, '定量的关系', 'S2_INTRO question 分水岭');
  has(s2.reason, '排开液体的体积', 'S2_INTRO reason 换元');
  has(s2.moral, '定量', 'S2_INTRO moral');

  const s3 = M.S3_INTRO;
  eq(keysOf(s3), 'no,title,question,criterion,moral', 'S3_INTRO 字段');
  eq(s3.no, '10.3', 'S3_INTRO no');
  has(s3.title, '浮沉', 'S3_INTRO title');
  has(s3.question, '悬浮', 'S3_INTRO question');
  has(s3.criterion, '合力', 'S3_INTRO criterion');
  has(s3.moral, '比较题', 'S3_INTRO moral');

  const s4 = M.S4_INTRO;
  eq(keysOf(s4), 'no,title,project,tasks,moral', 'S4_INTRO 字段');
  eq(s4.no, '10.4', 'S4_INTRO no');
  has(s4.title, '微型密度计', 'S4_INTRO title');
  has(s4.project, '0.87×10³', 'S4_INTRO project 酒精密度');
  has(s4.project, '小瓶', 'S4_INTRO project 小瓶');
  eq(s4.tasks.length, 2, 'S4_INTRO tasks 长度');
  has(s4.tasks[0], '设计', 'S4_INTRO tasks 第一项');
  has(s4.tasks[1], '制作', 'S4_INTRO tasks 第二项');
  has(s4.moral, '矛盾', 'S4_INTRO moral');
}

// ============ 板块 2：10.1 浮力 ============
console.log('== 板块 2 10.1 浮力 ==');
{
  const d = M.BUOYANCY_DEF;
  eq(keysOf(d), 'define,float,sink,keyPoint', 'BUOYANCY_DEF 字段');
  has(d.define, '向上的力', 'BUOYANCY_DEF define');
  has(d.define, '浮力', 'BUOYANCY_DEF define 名称');
  has(d.float, '冰山', 'BUOYANCY_DEF float');
  has(d.sink, '石块', 'BUOYANCY_DEF sink');
  has(d.sink, '小于重力', 'BUOYANCY_DEF sink 原因');
  has(d.keyPoint, '竖直向上', 'BUOYANCY_DEF keyPoint 方向');
  has(d.keyPoint, '不是「浮在液面的物体」', 'BUOYANCY_DEF keyPoint 边界');

  const m = M.BUOYANCY_MEASURE;
  eq(keysOf(m), 'method,formula,note,keyPoint', 'BUOYANCY_MEASURE 字段');
  has(m.method, '称重法', 'BUOYANCY_MEASURE method');
  has(m.method, '两次示数之差', 'BUOYANCY_MEASURE method 要点');
  has(m.formula, 'F浮 = G − F拉', 'BUOYANCY_MEASURE formula');
  has(m.note, '静止', 'BUOYANCY_MEASURE note 前提');
  has(m.keyPoint, '不是「物体有多轻」', 'BUOYANCY_MEASURE keyPoint');

  const dm = M.BUOYANCY_DEMO;
  eq(keysOf(dm), 'name,steps,result,conclusion,keyPoint', 'BUOYANCY_DEMO 字段');
  has(dm.name, '铝块', 'BUOYANCY_DEMO name');
  eq(dm.steps.length, 3, 'BUOYANCY_DEMO steps 长度');
  has(dm.steps[0], '读出弹簧测力计的示数', 'BUOYANCY_DEMO steps 第一步');
  has(dm.steps[1], '浸没在水中', 'BUOYANCY_DEMO steps 第二步');
  has(dm.steps[2], '深度', 'BUOYANCY_DEMO steps 第三步');
  has(dm.result, '减小', 'BUOYANCY_DEMO result 示数变小');
  has(dm.result, '没有变化', 'BUOYANCY_DEMO result 深度不变');
  has(dm.conclusion, '浸没在液体中的物体受到浮力', 'BUOYANCY_DEMO conclusion');
  has(dm.keyPoint, '第 3 步', 'BUOYANCY_DEMO keyPoint');

  const b = M.BUOYANCY_BALANCE;
  eq(keysOf(b), 'forces,proof,formula,keyPoint', 'BUOYANCY_BALANCE 字段');
  has(b.forces, '三个力', 'BUOYANCY_BALANCE forces 个数');
  has(b.forces, '重力', 'BUOYANCY_BALANCE forces 重力');
  has(b.forces, 'F拉', 'BUOYANCY_BALANCE forces 拉力');
  has(b.forces, 'F浮', 'BUOYANCY_BALANCE forces 浮力');
  has(b.proof, '二力平衡', 'BUOYANCY_BALANCE proof 依据');
  has(b.proof, 'F合 = F拉 + F浮', 'BUOYANCY_BALANCE proof 合成');
  has(b.formula, 'F浮 = G − F拉', 'BUOYANCY_BALANCE formula');
  has(b.keyPoint, '不是定义', 'BUOYANCY_BALANCE keyPoint');

  const f = M.BUOYANCY_FACTORS;
  eq(keysOf(f), 'guess1,guess2,keyPoint', 'BUOYANCY_FACTORS 字段');
  has(f.guess1, '浸在液体中的体积', 'BUOYANCY_FACTORS guess1');
  has(f.guess1, '矿泉水瓶', 'BUOYANCY_FACTORS guess1 根据');
  has(f.guess2, '液体的密度', 'BUOYANCY_FACTORS guess2');
  has(f.keyPoint, '根据', 'BUOYANCY_FACTORS keyPoint');

  const e = M.BUOYANCY_EXPERIMENT;
  eq(keysOf(e), 'name,idea,steps,conclusion,keyPoint', 'BUOYANCY_EXPERIMENT 字段');
  has(e.name, '探究', 'BUOYANCY_EXPERIMENT name');
  has(e.idea, '其他量要保持不变', 'BUOYANCY_EXPERIMENT idea 控制变量');
  eq(e.steps.length, 2, 'BUOYANCY_EXPERIMENT steps 长度');
  has(e.steps[0], '浸在液体中的体积', 'BUOYANCY_EXPERIMENT steps 第一步');
  has(e.steps[1], '不同的液体', 'BUOYANCY_EXPERIMENT steps 第二步');
  has(e.conclusion, '浸在液体中的体积越大', 'BUOYANCY_EXPERIMENT conclusion 体积');
  has(e.conclusion, '液体的密度越大', 'BUOYANCY_EXPERIMENT conclusion 密度');
  has(e.keyPoint, '只有浸没时', 'BUOYANCY_EXPERIMENT keyPoint');

  const c = M.BUOYANCY_CAUSE;
  eq(keysOf(c), 'reason,sides,topbottom,conclusion,keyPoint', 'BUOYANCY_CAUSE 字段');
  has(c.reason, '压强', 'BUOYANCY_CAUSE reason 压强');
  has(c.reason, '深度不同', 'BUOYANCY_CAUSE reason 深度');
  has(c.sides, '侧面', 'BUOYANCY_CAUSE sides');
  has(c.sides, '相互平衡', 'BUOYANCY_CAUSE sides 抵消');
  has(c.topbottom, 'h2 > h1', 'BUOYANCY_CAUSE topbottom 深度比较');
  has(c.topbottom, 'F2 大于', 'BUOYANCY_CAUSE topbottom 压力比较');
  has(c.conclusion, '压力不同', 'BUOYANCY_CAUSE conclusion');
  has(c.keyPoint, '深度不同导致压强不同', 'BUOYANCY_CAUSE keyPoint');

  // 10.1 习题
  const EX1 = M.S1_EXERCISES;
  eq(EX1.map((x) => x.no).join(','), '10.1-1,10.1-2,10.1-3,10.1-4', 'S1 题号');
  for (const x of EX1) {
    eq(keysOf(x), 'no,question,answer,keyPoint', `S1 ${x.no} 字段`);
    str(x.question, `S1 ${x.no} question`);
    str(x.answer, `S1 ${x.no} answer`);
    str(x.keyPoint, `S1 ${x.no} keyPoint`);
  }
  has(EX1[0].question, '举例', 'S1 第1题 题干');
  has(EX1[0].answer, '木块', 'S1 第1题 举例');
  has(EX1[1].question, '10.1-7', 'S1 第2题 图号');
  has(EX1[1].answer, '3 N', 'S1 第2题 空气中示数');
  has(EX1[1].answer, '2 N', 'S1 第2题 水中示数');
  has(EX1[1].answer, '1 N', 'S1 第2题 浮力');
  has(EX1[1].keyPoint, '刻度盘', 'S1 第2题 keyPoint 读数来源');
  has(EX1[2].question, '5 N', 'S1 第3题 上表面');
  has(EX1[2].question, '13 N', 'S1 第3题 下表面');
  has(EX1[2].answer, '8 N', 'S1 第3题 浮力');
  has(EX1[2].keyPoint, '上下压力差', 'S1 第3题 keyPoint');
  has(EX1[3].question, '密度', 'S1 第4题 题干');
  has(EX1[3].answer, '不正确', 'S1 第4题 判断');
  has(EX1[3].answer, '体积相同', 'S1 第4题 控制变量');
  has(EX1[3].keyPoint, '把结果当原因', 'S1 第4题 keyPoint');
}

// ============ 板块 3：10.2 阿基米德原理 ============
console.log('== 板块 3 10.2 阿基米德原理 ==');
{
  const st = M.ARCHIMEDES_STORY;
  eq(keysOf(st), 'story,insight,keyPoint', 'ARCHIMEDES_STORY 字段');
  has(st.story, '王冠', 'ARCHIMEDES_STORY story 王冠');
  has(st.story, '浴缸', 'ARCHIMEDES_STORY story 浴缸');
  has(st.story, '两千多年以前', 'ARCHIMEDES_STORY story 年代');
  has(st.insight, '溢出来的水', 'ARCHIMEDES_STORY insight');
  has(st.keyPoint, '测量问题', 'ARCHIMEDES_STORY keyPoint');

  const ch = M.ARCHIMEDES_CHAIN;
  eq(keysOf(ch), 'step1,step2,step3,keyPoint', 'ARCHIMEDES_CHAIN 字段');
  has(ch.step1, '排开液体的体积', 'ARCHIMEDES_CHAIN step1');
  has(ch.step2, '排开液体的质量', 'ARCHIMEDES_CHAIN step2');
  has(ch.step3, '排开液体所受的重力', 'ARCHIMEDES_CHAIN step3');
  has(ch.keyPoint, '三步换元', 'ARCHIMEDES_CHAIN keyPoint');

  const ae = M.ARCHIMEDES_EXPERIMENT;
  eq(keysOf(ae), 'name,idea,steps,table,order,conclusion,keyPoint', 'ARCHIMEDES_EXPERIMENT 字段');
  has(ae.name, '排开液体所受重力', 'ARCHIMEDES_EXPERIMENT name');
  has(ae.idea, '两个量', 'ARCHIMEDES_EXPERIMENT idea 两个待测');
  has(ae.idea, '三个问题', 'ARCHIMEDES_EXPERIMENT idea 三问');
  eq(ae.steps.length, 3, 'ARCHIMEDES_EXPERIMENT steps 长度');
  has(ae.steps[0], '空桶', 'ARCHIMEDES_EXPERIMENT steps 第一步');
  has(ae.steps[1], '浸在水中', 'ARCHIMEDES_EXPERIMENT steps 第二步');
  has(ae.steps[2], '装水小桶', 'ARCHIMEDES_EXPERIMENT steps 第三步');
  eq(ae.table.length, 6, 'ARCHIMEDES_EXPERIMENT table 列数');
  has(ae.table[0], 'G桶', 'ARCHIMEDES_EXPERIMENT table 第1列');
  has(ae.table[1], 'G物', 'ARCHIMEDES_EXPERIMENT table 第2列');
  has(ae.table[2], 'F拉', 'ARCHIMEDES_EXPERIMENT table 第3列');
  has(ae.table[3], 'G总', 'ARCHIMEDES_EXPERIMENT table 第4列');
  has(ae.table[4], 'F浮', 'ARCHIMEDES_EXPERIMENT table 第5列');
  has(ae.table[5], 'G排', 'ARCHIMEDES_EXPERIMENT table 第6列');
  has(ae.order, '先把空桶称出来', 'ARCHIMEDES_EXPERIMENT order');
  has(ae.order, '偏小', 'ARCHIMEDES_EXPERIMENT order 误差方向');
  has(ae.conclusion, '等于它排开的液体所受的重力', 'ARCHIMEDES_EXPERIMENT conclusion');
  has(ae.keyPoint, '四读两减', 'ARCHIMEDES_EXPERIMENT keyPoint');

  const ap = M.ARCHIMEDES_PRINCIPLE;
  eq(keysOf(ap), 'statement,formula,scope,keyPoint', 'ARCHIMEDES_PRINCIPLE 字段');
  has(ap.statement, '排开的液体所受的重力', 'ARCHIMEDES_PRINCIPLE statement');
  has(ap.statement, '阿基米德原理', 'ARCHIMEDES_PRINCIPLE statement 命名');
  has(ap.formula, 'F浮 = G排', 'ARCHIMEDES_PRINCIPLE formula 简式');
  has(ap.formula, 'ρ液 g V排', 'ARCHIMEDES_PRINCIPLE formula 展式');
  has(ap.scope, '气体', 'ARCHIMEDES_PRINCIPLE scope');
  has(ap.keyPoint, '不是 ρ物 和 V物', 'ARCHIMEDES_PRINCIPLE keyPoint');

  const ax = M.ARCHIMEDES_EXAMPLE;
  eq(keysOf(ax), 'question,solve,answer,keyPoint', 'ARCHIMEDES_EXAMPLE 字段');
  has(ax.question, '0.22 N', 'ARCHIMEDES_EXAMPLE question 重力');
  has(ax.question, '1.1×10³', 'ARCHIMEDES_EXAMPLE question 密度');
  has(ax.question, '90%', 'ARCHIMEDES_EXAMPLE question 浸入比例');
  has(ax.solve, '0.022 kg', 'ARCHIMEDES_EXAMPLE solve 质量');
  has(ax.solve, '2×10⁻⁵ m³', 'ARCHIMEDES_EXAMPLE solve 体积');
  has(ax.solve, '0.2 N', 'ARCHIMEDES_EXAMPLE solve 水中浮力');
  has(ax.solve, '1.22×10³', 'ARCHIMEDES_EXAMPLE solve 盐水密度');
  has(ax.answer, '0.2 N', 'ARCHIMEDES_EXAMPLE answer 浮力');
  has(ax.answer, '1.22×10³', 'ARCHIMEDES_EXAMPLE answer 密度');
  has(ax.keyPoint, '岔路口', 'ARCHIMEDES_EXAMPLE keyPoint');

  const bo = M.BUOYANCY_ORDER;
  eq(keysOf(bo), 'question,answer,keyPoint', 'BUOYANCY_ORDER 字段');
  has(bo.question, '误差', 'BUOYANCY_ORDER question');
  has(bo.answer, '空桶', 'BUOYANCY_ORDER answer');
  has(bo.keyPoint, '干的', 'BUOYANCY_ORDER keyPoint');

  // 10.2 习题
  const EX2 = M.S2_EXERCISES;
  eq(EX2.map((x) => x.no).join(','), '10.2-1,10.2-2,10.2-3,10.2-4', 'S2 题号');
  for (const x of EX2) {
    eq(keysOf(x), 'no,question,answer,keyPoint', `S2 ${x.no} 字段`);
    str(x.question, `S2 ${x.no} question`);
    str(x.answer, `S2 ${x.no} answer`);
    str(x.keyPoint, `S2 ${x.no} keyPoint`);
  }
  has(EX2[0].question, '水立方', 'S2 第1题 题干');
  has(EX2[0].question, '0.5 m', 'S2 第1题 水深差');
  has(EX2[0].answer, '不正确', 'S2 第1题 判断');
  has(EX2[0].keyPoint, '越深浮力越大', 'S2 第1题 keyPoint');
  has(EX2[1].question, '煤油', 'S2 第2题 液体');
  has(EX2[1].answer, '甲大', 'S2 第2题 第一问');
  has(EX2[1].answer, '铝块大', 'S2 第2题 二三问');
  has(EX2[1].keyPoint, '不看 G 也不看 ρ物', 'S2 第2题 keyPoint');
  has(EX2[2].question, '7.5 N', 'S2 第3题 空气中示数');
  has(EX2[2].question, '6.6 N', 'S2 第3题 油中示数');
  has(EX2[2].question, '0.8×10³', 'S2 第3题 油密度');
  has(EX2[2].answer, '0.9 N', 'S2 第3题 浮力');
  has(EX2[2].answer, '1.125×10⁻⁴', 'S2 第3题 体积');
  has(EX2[3].question, '7.9 N', 'S2 第4题 空气中示数');
  has(EX2[3].question, '7.1 N', 'S2 第4题 液体中示数');
  has(EX2[3].answer, '0.8 N', 'S2 第4题 浮力');
  has(EX2[3].answer, '1×10⁻⁴', 'S2 第4题 体积');
  has(EX2[3].answer, '0.8×10³', 'S2 第4题 液体密度');
}

// ============ 板块 4：10.3 物体的浮沉条件及应用 ============
console.log('== 板块 4 10.3 物体的浮沉条件及应用 ==');
{
  const fs = M.FLOAT_SINK;
  eq(keysOf(fs), 'three,force,keyPoint', 'FLOAT_SINK 字段');
  has(fs.three, '上浮', 'FLOAT_SINK three 上浮');
  has(fs.three, '悬浮', 'FLOAT_SINK three 悬浮');
  has(fs.three, '下沉', 'FLOAT_SINK three 下沉');
  has(fs.three, '合力', 'FLOAT_SINK three 依据');
  has(fs.force, 'F浮 > G物', 'FLOAT_SINK force 上浮');
  has(fs.force, 'F浮 = G物', 'FLOAT_SINK force 悬浮');
  has(fs.force, 'F浮 < G物', 'FLOAT_SINK force 下沉');
  has(fs.keyPoint, '合力的方向', 'FLOAT_SINK keyPoint');

  const fd = M.FLOAT_DENSITY;
  eq(keysOf(fd), 'density,keyPoint', 'FLOAT_DENSITY 字段');
  has(fd.density, '小于液体的密度', 'FLOAT_DENSITY 上浮');
  has(fd.density, '等于液体的密度', 'FLOAT_DENSITY 悬浮');
  has(fd.density, '大于液体的密度', 'FLOAT_DENSITY 下沉');
  has(fd.density, '排开液体的体积跟物体自身的体积相等', 'FLOAT_DENSITY 推导前提');
  has(fd.keyPoint, '只在「浸没」时成立', 'FLOAT_DENSITY keyPoint');

  const ss = M.SALT_SELECT;
  eq(keysOf(ss), 'use,principle,keyPoint', 'SALT_SELECT 字段');
  has(ss.use, '盐水选种', 'SALT_SELECT use');
  has(ss.use, '饱满', 'SALT_SELECT use 饱满种子');
  has(ss.principle, '密度大', 'SALT_SELECT principle');
  has(ss.keyPoint, '筛子', 'SALT_SELECT keyPoint');

  const eg = M.EGG_DEMO;
  eq(keysOf(eg), 'name,setup,expect,keyPoint', 'EGG_DEMO 字段');
  has(eg.name, '鸡蛋', 'EGG_DEMO name');
  has(eg.setup, '盐水', 'EGG_DEMO setup');
  has(eg.expect, '下沉', 'EGG_DEMO expect 水中');
  has(eg.keyPoint, '只改液体', 'EGG_DEMO keyPoint');

  const sh = M.SHIP;
  eq(keysOf(sh), 'history,steel,clay,displacement,keyPoint', 'SHIP 字段');
  has(sh.history, '郑和', 'SHIP history 郑和');
  has(sh.history, '147 m', 'SHIP history 船长');
  has(sh.history, '1405', 'SHIP history 年份');
  has(sh.steel, '钢铁的密度远大于水', 'SHIP steel 矛盾');
  has(sh.clay, '瓢状', 'SHIP clay 形状');
  has(sh.clay, '排开的水的体积变大', 'SHIP clay 原因');
  has(sh.displacement, '排水量', 'SHIP displacement 定义');
  has(sh.displacement, '6 万吨', 'SHIP displacement 辽宁舰');
  has(sh.keyPoint, '空心的', 'SHIP keyPoint');

  const sub = M.SUBMARINE;
  eq(keysOf(sub), 'structure,fill,blow,keyPoint', 'SUBMARINE 字段');
  has(sub.structure, '水舱', 'SUBMARINE structure');
  has(sub.fill, '充水', 'SUBMARINE fill 充水');
  has(sub.fill, '变重', 'SUBMARINE fill 变重');
  has(sub.blow, '压缩空气', 'SUBMARINE blow 吹气');
  has(sub.blow, '上浮', 'SUBMARINE blow 上浮');
  has(sub.keyPoint, '改自重', 'SUBMARINE keyPoint');

  const bl = M.BALLOON;
  eq(keysOf(bl), 'principle,gas,airship,keyPoint', 'BALLOON 字段');
  has(bl.principle, '密度小于空气', 'BALLOON principle');
  has(bl.gas, '氦气', 'BALLOON gas 氦气');
  has(bl.gas, '热空气', 'BALLOON gas 热空气');
  has(bl.airship, '飞艇', 'BALLOON airship');
  has(bl.airship, '氢气爆炸', 'BALLOON airship 事故');
  has(bl.keyPoint, '三种改法', 'BALLOON keyPoint');

  const dn = M.DENSIMETER;
  eq(keysOf(dn), 'use,structure,principle,keyPoint', 'DENSIMETER 字段');
  has(dn.use, '酿酒', 'DENSIMETER use 应用');
  has(dn.structure, '玻璃泡', 'DENSIMETER structure 玻璃泡');
  has(dn.structure, '金属颗粒', 'DENSIMETER structure 配重');
  has(dn.structure, '竖直', 'DENSIMETER structure 姿态');
  has(dn.principle, 'F浮 = G', 'DENSIMETER principle');
  has(dn.keyPoint, '刻度是反的', 'DENSIMETER keyPoint');

  // 10.3 习题
  const EX3 = M.S3_EXERCISES;
  eq(EX3.map((x) => x.no).join(','), '10.3-1,10.3-2,10.3-3,10.3-4,10.3-5', 'S3 题号');
  for (const x of EX3) {
    eq(keysOf(x), 'no,question,answer,keyPoint', `S3 ${x.no} 字段`);
    str(x.question, `S3 ${x.no} question`);
    str(x.answer, `S3 ${x.no} answer`);
    str(x.keyPoint, `S3 ${x.no} keyPoint`);
  }
  has(EX3[0].question, '200 cm³', 'S3 第1题 体积');
  has(EX3[0].question, '0.8×10³', 'S3 第1题 密度');
  has(EX3[0].answer, '2 N', 'S3 第1题 浸没浮力');
  has(EX3[0].answer, '1.6 N', 'S3 第1题 重力');
  has(EX3[0].answer, '160 cm³', 'S3 第1题 漂浮体积');
  has(EX3[1].question, '1 000 t', 'S3 第2题 排水量');
  has(EX3[1].answer, '1×10⁷ N', 'S3 第2题 总重力');
  has(EX3[1].answer, '1×10³ m³', 'S3 第2题 排开体积');
  has(EX3[2].question, '120 cm³', 'S3 第3题 体积');
  has(EX3[2].question, '1.8 N', 'S3 第3题 重力');
  has(EX3[2].question, '1.1×10³', 'S3 第3题 盐水密度');
  has(EX3[2].answer, '1.32 N', 'S3 第3题 浮力');
  has(EX3[2].answer, '0.48 N', 'S3 第3题 支持力');
  has(EX3[3].question, '1.5 t', 'S3 第4题 飞艇质量');
  has(EX3[3].question, '1 500 m³', 'S3 第4题 飞艇体积');
  has(EX3[3].question, '1.29', 'S3 第4题 空气密度');
  has(EX3[3].answer, '19 350 N', 'S3 第4题 浮力');
  has(EX3[3].answer, '435 kg', 'S3 第4题 货物质量');
  has(EX3[4].question, '10.3-10', 'S3 第5题 图号');
  has(EX3[4].answer, '乙杯', 'S3 第5题 判断');
  has(EX3[4].keyPoint, 'F浮 = G', 'S3 第5题 keyPoint');
}

// ============ 板块 5：10.4 跨学科实践 ============
console.log('== 板块 5 10.4 跨学科实践 ==');
{
  const md = M.MICRO_DESIGN;
  eq(keysOf(md), 'project,conflict,mass,caliber,structure,keyPoint', 'MICRO_DESIGN 字段');
  has(md.project, '0.87×10³', 'MICRO_DESIGN project 酒精密度');
  has(md.project, '两个任务', 'MICRO_DESIGN project 任务数');
  has(md.conflict, '触碰瓶底', 'MICRO_DESIGN conflict 碰底');
  has(md.conflict, '溢出', 'MICRO_DESIGN conflict 溢出');
  has(md.conflict, '直径太大', 'MICRO_DESIGN conflict 直径');
  has(md.conflict, '两个因素', 'MICRO_DESIGN conflict 两个因素');
  has(md.mass, '100 mL', 'MICRO_DESIGN mass 小瓶');
  has(md.mass, '1~2 mL', 'MICRO_DESIGN mass 排开体积');
  has(md.mass, '1 g', 'MICRO_DESIGN mass 质量估算');
  has(md.caliber, '0.86×10³', 'MICRO_DESIGN caliber 下限');
  has(md.caliber, '0.88×10³', 'MICRO_DESIGN caliber 上限');
  has(md.caliber, '4 mm', 'MICRO_DESIGN caliber AB 长度');
  has(md.caliber, '0.07 cm²', 'MICRO_DESIGN caliber 横截面积');
  has(md.caliber, '3 mm', 'MICRO_DESIGN caliber 直径');
  has(md.structure, '标度杆', 'MICRO_DESIGN structure 标度杆');
  has(md.structure, '浮子', 'MICRO_DESIGN structure 浮子');
  has(md.structure, '配重', 'MICRO_DESIGN structure 配重');
  has(md.structure, '最下方', 'MICRO_DESIGN structure 配重位置');
  has(md.keyPoint, '矛盾', 'MICRO_DESIGN keyPoint');

  const mm = M.MICRO_MAKE;
  eq(keysOf(mm), 'materials,steps,keyPoint', 'MICRO_MAKE 字段');
  has(mm.materials, '泡沫塑料球', 'MICRO_MAKE materials 浮子');
  has(mm.materials, '棉签', 'MICRO_MAKE materials 标度杆');
  has(mm.materials, '铜丝', 'MICRO_MAKE materials 配重');
  eq(mm.steps.length, 4, 'MICRO_MAKE steps 长度');
  has(mm.steps[0], '3 mm', 'MICRO_MAKE steps 第1步');
  has(mm.steps[0], '1.2 cm', 'MICRO_MAKE steps 浮子直径');
  has(mm.steps[1], '在水中调节配重', 'MICRO_MAKE steps 第2步');
  has(mm.steps[2], '标准消毒酒精', 'MICRO_MAKE steps 第3步');
  has(mm.steps[3], '4 mm', 'MICRO_MAKE steps 第4步');
  has(mm.keyPoint, '水中调', 'MICRO_MAKE keyPoint');

  const mc = M.MICRO_CHECK;
  eq(keysOf(mc), 'tasks,errors,keyPoint', 'MICRO_CHECK 字段');
  eq(mc.tasks.length, 3, 'MICRO_CHECK tasks 长度');
  has(mc.tasks[0], '判断', 'MICRO_CHECK tasks 第1项');
  has(mc.tasks[1], '误差', 'MICRO_CHECK tasks 第2项');
  has(mc.tasks[2], '体会', 'MICRO_CHECK tasks 第3项');
  has(mc.errors, '直径', 'MICRO_CHECK errors 直径');
  has(mc.errors, '温度', 'MICRO_CHECK errors 温度');
  has(mc.keyPoint, '往哪偏', 'MICRO_CHECK keyPoint');

  // 10.4 展示交流
  const EX4 = M.S4_EXERCISES;
  eq(EX4.map((x) => x.no).join(','), '10.4-1,10.4-2,10.4-3', 'S4 题号');
  for (const x of EX4) {
    eq(keysOf(x), 'no,question,answer,keyPoint', `S4 ${x.no} 字段`);
    str(x.question, `S4 ${x.no} question`);
    str(x.answer, `S4 ${x.no} answer`);
    str(x.keyPoint, `S4 ${x.no} keyPoint`);
  }
  has(EX4[0].answer, '偏大', 'S4 第1项 偏大');
  has(EX4[0].answer, '偏小', 'S4 第1项 偏小');
  has(EX4[0].keyPoint, '液面比记号低', 'S4 第1项 keyPoint');
  has(EX4[1].answer, '直径', 'S4 第2项 直径');
  has(EX4[1].keyPoint, '往哪偏', 'S4 第2项 keyPoint');
  has(EX4[2].answer, '漂浮时浮力恒等于重力', 'S4 第3项 原理');
  has(EX4[2].keyPoint, '原理—设计—误差', 'S4 第3项 keyPoint');

  // 复习与提高
  const RV = M.REVIEW_EXERCISES;
  eq(RV.map((x) => x.no).join(','), '复习-1,复习-2,复习-3,复习-4,复习-5,复习-6,复习-7,复习-8', 'REVIEW 题号');
  for (const x of RV) {
    eq(keysOf(x), 'no,question,answer,keyPoint', `REVIEW ${x.no} 字段`);
    str(x.question, `REVIEW ${x.no} question`);
    str(x.answer, `REVIEW ${x.no} answer`);
    str(x.keyPoint, `REVIEW ${x.no} keyPoint`);
  }
  has(RV[0].question, '4.8 N', '复习1 重力');
  has(RV[0].question, '4.0 N', '复习1 甲示数');
  has(RV[0].question, '3.4 N', '复习1 乙丙示数');
  has(RV[0].question, '3.2 N', '复习1 丁示数');
  has(RV[0].answer, '0.8 N', '复习1 甲浮力');
  has(RV[0].answer, '1.4 N', '复习1 乙丙浮力');
  has(RV[0].answer, '1.6 N', '复习1 丁浮力');
  has(RV[0].answer, '深度无关', '复习1 第二问结论');
  has(RV[0].answer, '3.4×10³', '复习1 物体密度');
  has(RV[0].answer, '1.1×10³', '复习1 盐水密度');
  has(RV[1].answer, '土豆', '复习2 判断');
  has(RV[1].keyPoint, '浮沉', '复习2 keyPoint');
  has(RV[2].question, '8 万吨', '复习3 排水量');
  has(RV[2].answer, '8×10⁸ N', '复习3 浮力');
  has(RV[2].answer, '减小', '复习3 体积变化');
  has(RV[3].answer, '密度变小', '复习4 原因');
  has(RV[3].answer, '浮力', '复习4 判据');
  has(RV[4].answer, '150 m³', '复习5 教室体积');
  has(RV[4].answer, '1.9×10³', '复习5 浮力');
  has(RV[5].question, '0.9×10³', '复习6 冰密度');
  has(RV[5].answer, '1 : 9', '复习6 体积比');
  has(RV[6].answer, '吸气', '复习7 吸气');
  has(RV[6].answer, '吹气', '复习7 吹气');
  has(RV[7].question, '52.5 kg', '复习8 质量');
  has(RV[7].question, '1.05×10³', '复习8 人的密度');
  has(RV[7].answer, '0.045 m³', '复习8 浸入体积');
  has(RV[7].answer, '0.0075 m³', '复习8 气囊体积');
}

// ============ 板块 6：查询函数 ============
console.log('== 板块 6 查询函数 ==');

// layerOf
lf('浮力层', '浮力层', [['核心问题', '有没有'], ['判据', '示数'], ['边界', '一个数都还没算']]);
lf('10.1', '浮力层', [['核心问题', '向上的力']]);
lf('浮力', '浮力层', [['判据', '压力差']]);
lf('原理层', '原理层', [['核心问题', '等于多少'], ['判据', 'G排'], ['边界', '没有物体密度']]);
lf('10.2', '原理层', [['判据', 'ρ液 g V排']]);
lf('阿基米德', '原理层', [['核心问题', '等于多少']]);
lf('浮沉层', '浮沉层', [['核心问题', '浮起来还是沉下去'], ['判据', 'F浮 跟 G物 比'], ['边界', '只在浸没时成立']]);
lf('10.3', '浮沉层', [['判据', '悬浮']]);
lf('密度计', '浮沉层', [['边界', '改排开体积']]);
lf('排水量', '浮沉层', [['核心问题', '浮起来']]);
lf('本章', '三层总览', [['核心问题', '归成三层'], ['判据', '定性'], ['边界', '跨学科实践节']]);
lfe('压强', '本章只分三层');
lfe('质量与密度', '本章只分三层');

// buoyancyOf
q4('buoyancyOf', '称重法', '用称重法测浮力', [['依据', '两次示数之差'], ['要点', 'F浮 = G − F拉'], ['注意', '静止']]);
q4('buoyancyOf', '浮力的定义', '浮力', [['依据', '向上的力'], ['要点', '冰山'], ['注意', '竖直向上']]);
q4('buoyancyOf', '浸没也受浮力', '浸没的物体也受浮力', [['依据', '减小'], ['要点', '浸没后继续加深'], ['注意', '浮力小于重力']]);
q4('buoyancyOf', '浮力的方向', '浮力的方向', [['依据', '竖直向上'], ['要点', '垂直于液面'], ['注意', '受力图']]);
q4('buoyancyOf', '浮力', '浮力', [['依据', '竖直向上'], ['要点', '浸在液体中的体积'], ['注意', '不是物体的属性']]);
qe('buoyancyOf', '压强', '浮力层');

// buoyancyDemoOf
q4('buoyancyDemoOf', '演示步骤', '探究浸在液体中的物体是否受浮力', [['依据', '铝块'], ['要点', '减小'], ['注意', '三步']]);
q4('buoyancyDemoOf', '演示结论', '演示实验的结论', [['依据', '浸没在液体中的物体受到浮力'], ['要点', '减小'], ['注意', '两次示数之差']]);
q4('buoyancyDemoOf', '浮力与深度', '浮力与深度的关系', [['依据', '保持不变'], ['要点', '深度不是决定浮力的因素'], ['注意', '越深浮力越大']]);
q4('buoyancyDemoOf', '演示实验', '演示：测量浸没在水中的铝块所受的浮力', [['依据', '铝块'], ['要点', '浸没在液体中的物体受到浮力'], ['注意', '第 3 步']]);
qe('buoyancyDemoOf', '连通器', '演示实验');

// buoyancyBalanceOf
q4('buoyancyBalanceOf', '三力', '浸在液体中静止的物体受力', [['依据', '三个力'], ['要点', '二力平衡'], ['注意', '少画一个力']]);
q4('buoyancyBalanceOf', '称重法的公式', '称重法的计算式', [['依据', 'F浮 = G − F拉'], ['要点', '二力平衡'], ['注意', '三力平衡']]);
q4('buoyancyBalanceOf', '为什么示数变小', '浸入液体后示数变小的原因', [['依据', '分担'], ['要点', '重力一点没变'], ['注意', '重力变小']]);
q4('buoyancyBalanceOf', '想想议议', '浸在液体中静止时的平衡', [['依据', '三个力'], ['要点', 'F浮 = G − F拉'], ['注意', '物体在液体中静止']]);
qe('buoyancyBalanceOf', '二力平衡', '三力平衡');

// buoyancyFactorOf
q4('buoyancyFactorOf', '两个因素', '决定浮力大小的两个因素', [['依据', '浸在液体中的体积'], ['要点', '液体的密度'], ['注意', '只有这两个']]);
q4('buoyancyFactorOf', '浸在液体中的体积', '物体浸在液体中的体积', [['依据', '体积越大'], ['要点', '不是物体的总体积'], ['注意', '浸没时']]);
q4('buoyancyFactorOf', '液体密度', '液体的密度', [['依据', '密度越大'], ['要点', '不是物体的密度'], ['注意', '排开液体的体积相同']]);
q4('buoyancyFactorOf', '物体密度', '浮力与物体自身密度的关系', [['依据', '无关'], ['要点', '铁块和铝块'], ['注意', '浮沉结果']]);
q4('buoyancyFactorOf', '猜想', '关于浮力大小的猜想', [['依据', '矿泉水瓶'], ['要点', '浸在液体中的体积越大'], ['注意', '问的是根据']]);
qe('buoyancyFactorOf', '质量与密度', '决定因素');

// buoyancyExpOf
q4('buoyancyExpOf', '实验步骤', '探究浮力大小跟哪些因素有关', [['依据', '逐渐增大'], ['要点', '逐次探究'], ['注意', '只改一个量']]);
q4('buoyancyExpOf', '控制变量', '控制变量法', [['依据', '只改变其中一个因素'], ['要点', '一个一个验证'], ['注意', '都变了']]);
q4('buoyancyExpOf', '实验结论', '探究实验的结论', [['依据', '浸在液体中的体积越大'], ['要点', '其他量要保持不变'], ['注意', '定性版本']]);
q4('buoyancyExpOf', '探究实验', '实验：探究浮力的大小与哪些因素有关', [['依据', '其他量要保持不变'], ['要点', '浸在液体中的体积越大'], ['注意', '只有浸没时']]);
qe('buoyancyExpOf', '大气压', '探究实验');

// buoyancyCauseOf
q4('buoyancyCauseOf', '为什么会有浮力', '浮力产生的原因', [['依据', '压强'], ['要点', '压力不同'], ['注意', '四步']]);
q4('buoyancyCauseOf', '上下表面', '上下表面的压力', [['依据', 'h2 > h1'], ['要点', '压力不同'], ['注意', '下表面更深']]);
q4('buoyancyCauseOf', '侧面', '侧面的压力', [['依据', '相互平衡'], ['要点', '互相抵消'], ['注意', '只算上下表面']]);
q4('buoyancyCauseOf', '浮力的来源', '浮力的来源', [['依据', '深度不同'], ['要点', 'h2 > h1'], ['注意', '深度不同导致压强不同']]);
qe('buoyancyCauseOf', '摩擦力', '浮力的产生');

// archimedesOf
q4('archimedesOf', '阿基米德原理的内容', '阿基米德原理', [['依据', '排开的液体所受的重力'], ['要点', 'F浮 = G排'], ['注意', '说成物体的重力']]);
q4('archimedesOf', '阿基米德原理的公式', '阿基米德原理的公式', [['依据', 'ρ液 g V排'], ['要点', '排开的液体所受的重力'], ['注意', '同一件事']]);
q4('archimedesOf', '适用范围', '阿基米德原理的适用范围', [['依据', '气体'], ['要点', '排开的液体所受的重力'], ['注意', '气球、飞艇']]);
q4('archimedesOf', '例题', '教材例题：塑料块在盐水中漂浮', [['依据', '0.22 N'], ['要点', '0.2 N'], ['注意', '岔路口']]);
q4('archimedesOf', '阿基米德原理', '阿基米德原理', [['依据', '排开的液体所受的重力'], ['要点', 'ρ液 g V排'], ['注意', '不是 ρ物 和 V物']]);
qe('archimedesOf', '密度公式', '阿基米德原理');

// archimedesStoryOf
q4('archimedesStoryOf', '王冠', '阿基米德与王冠', [['依据', '王冠'], ['要点', '溢出来的水'], ['注意', '形状不规则']]);
q4('archimedesStoryOf', '浴缸', '浴缸溢水的启发', [['依据', '水溢出'], ['要点', '溢出来的水'], ['注意', '排水体积']]);
q4('archimedesStoryOf', '灵感', '阿基米德的灵感', [['依据', '溢出来的水'], ['要点', '王冠'], ['注意', '日常现象']]);
q4('archimedesStoryOf', '阿基米德的故事', '阿基米德的故事', [['依据', '王冠'], ['要点', '溢出来的水'], ['注意', '测量问题']]);
qe('archimedesStoryOf', '郑和', '阿基米德的故事');

// archimedesChainOf
q4('archimedesChainOf', '第一步', '换元链第一步：排开液体的体积', [['依据', '排开液体的体积'], ['要点', '排水体积'], ['注意', '浸没时']]);
q4('archimedesChainOf', '第二步', '换元链第二步：排开液体的质量', [['依据', '排开液体的质量'], ['要点', '液体密度'], ['注意', '密度公式']]);
q4('archimedesChainOf', '第三步', '换元链第三步：排开液体的重力', [['依据', '成正比'], ['要点', '乘以 g'], ['注意', '关键']]);
q4('archimedesChainOf', '三步', '从排水体积到浮力的三步换元', [['依据', '排开液体的体积'], ['要点', '三步'], ['注意', '能用实验验证']]);
qe('archimedesChainOf', '重力', '换元链');

// archimedesExpOf
q4('archimedesExpOf', '器材', '探究浮力与排开液体所受重力的关系', [['依据', '两个量'], ['要点', '溢水杯'], ['注意', '溢水杯是关键器材']]);
q4('archimedesExpOf', '步骤', '溢水杯实验的步骤', [['依据', '空桶'], ['要点', '三个问题'], ['注意', '必须先测空桶重']]);
q4('archimedesExpOf', '表格', '溢水杯实验的记录表', [['依据', 'G桶'], ['要点', '六列'], ['注意', '空表']]);
q4('archimedesExpOf', '注意事项', '溢水杯实验的注意事项', [['依据', '空桶'], ['要点', '四读两减'], ['注意', '偏小']]);
q4('archimedesExpOf', '溢水杯实验', '实验：探究浮力的大小与排开液体所受重力的关系', [['依据', '两个量'], ['要点', '排开的液体所受的重力'], ['注意', '四读两减']]);
qe('archimedesExpOf', '托里拆利', '溢水杯实验');

// floatSinkOf
q4('floatSinkOf', '三种情况', '物体浮沉的三种情况', [['依据', '上浮'], ['要点', 'F浮 > G物'], ['注意', 'F浮 和 G 的大小关系']]);
q4('floatSinkOf', '上浮', '上浮', [['依据', '浮力大于重力'], ['要点', '过程'], ['注意', 'V排 逐渐变小']]);
q4('floatSinkOf', '悬浮', '悬浮', [['依据', '浮力等于重力'], ['要点', 'V排 等于 V物'], ['注意', '悬浮和漂浮']]);
q4('floatSinkOf', '下沉', '下沉', [['依据', '浮力小于重力'], ['要点', '支持力'], ['注意', '不等于不受浮力']]);
q4('floatSinkOf', '漂浮', '漂浮', [['依据', '一部分露出液面'], ['要点', 'V排 小于 V物'], ['注意', '不能直接用密度判据']]);
q4('floatSinkOf', '浮沉条件', '物体的浮沉条件', [['依据', '上浮'], ['要点', 'F浮 > G物'], ['注意', '合力的方向']]);
qe('floatSinkOf', '惯性', '浮沉条件');

// floatDensityOf
q4('floatDensityOf', '小于', 'ρ物 小于 ρ液', [['依据', '浮力大于重力'], ['要点', '重力小'], ['注意', '上浮到漂浮']]);
q4('floatDensityOf', '等于', 'ρ物 等于 ρ液', [['依据', '浮力等于重力'], ['要点', '任意深度'], ['注意', '全部浸没']]);
q4('floatDensityOf', '大于', 'ρ物 大于 ρ液', [['依据', '浮力小于重力'], ['要点', '重力大'], ['注意', '三力平衡']]);
q4('floatDensityOf', '前提', '密度判据的使用前提', [['依据', 'V排 才等于 V物'], ['要点', 'ρ液 与 ρ物'], ['注意', '密度判据直接失效']]);
q4('floatDensityOf', '密度判据', '用密度判断浮沉', [['依据', '小于液体的密度'], ['要点', '只在「浸没」时成立'], ['注意', '不是独立的新规律']]);
qe('floatDensityOf', '弹力', '密度判据');

// shipOf
q4('shipOf', '排水量', '排水量', [['依据', '装满货物时排开水的质量'], ['要点', '乘以 g'], ['注意', '不是重力也不是体积']]);
q4('shipOf', '空心', '轮船为什么用钢铁做还能浮', [['依据', '钢铁的密度远大于水'], ['要点', '排水量'], ['注意', '钢材质量一点没少']]);
q4('shipOf', '盐水选种', '盐水选种', [['依据', '不饱满的种子'], ['要点', '密度大'], ['注意', '筛子']]);
q4('shipOf', '橡皮泥', '橡皮泥捏成瓢状能浮起来', [['依据', '瓢状'], ['要点', '排开水的体积变大'], ['注意', '排水体积']]);
q4('shipOf', '轮船', '轮船与浮力的应用', [['依据', '郑和'], ['要点', '装满货物时排开水的质量'], ['注意', '空心的']]);
qe('shipOf', '机翼', '轮船');

// submarineOf
q4('submarineOf', '水舱', '潜水艇的水舱', [['依据', '水舱'], ['要点', '水舱'], ['注意', '改的是自重']]);
q4('submarineOf', '浮力变不变', '潜水艇浸没时浮力不变', [['依据', '排开水的体积不变'], ['要点', '改变自身重力'], ['注意', '只有一种']]);
q4('submarineOf', '潜水艇', '潜水艇', [['依据', '水舱'], ['要点', '上浮'], ['注意', '改自重']]);
qe('submarineOf', '流速', '潜水艇');

// balloonOf
q4('balloonOf', '孔明灯', '孔明灯', [['依据', '密度变小'], ['要点', '热气球'], ['注意', '浮力大于重力']]);
q4('balloonOf', '飞艇', '飞艇', [['依据', '氢气'], ['要点', '密度小于空气'], ['注意', '氦气']]);
q4('balloonOf', '氦气', '气球和飞艇里充什么气体', [['依据', '氦气'], ['要点', '密度小于空气'], ['注意', '充空气']]);
q4('balloonOf', '热空气', '热空气为什么能带着气球升空', [['依据', '密度变小'], ['要点', '燃料'], ['注意', '升限']]);
q4('balloonOf', '气球', '气球与飞艇', [['依据', '密度小于空气'], ['要点', '氦气'], ['注意', '三种改法']]);
qe('balloonOf', '物态变化', '气球');

// densimeterOf
q4('densimeterOf', '刻度', '密度计的刻度', [['依据', '上面小、下面大'], ['要点', '浸得越浅读数越大'], ['注意', '反着来']]);
q4('densimeterOf', '原理', '密度计的工作原理', [['依据', 'F浮 = G'], ['要点', '玻璃泡'], ['注意', '恒等于自身重力']]);
q4('densimeterOf', '结构', '密度计的结构', [['依据', '玻璃泡'], ['要点', '酿酒'], ['注意', '配重']]);
q4('densimeterOf', '密度计', '密度计', [['依据', '酿酒'], ['要点', '玻璃泡'], ['注意', '刻度是反的']]);
qe('densimeterOf', '电流', '密度计');

// microOf
q4('microOf', '矛盾', '微型密度计要解决的一对矛盾', [['依据', '触碰瓶底'], ['要点', '0.87×10³'], ['注意', '互相拉扯']]);
q4('microOf', '质量估算', '微型密度计的质量估算', [['依据', '100 mL'], ['要点', '排开 1~2 mL'], ['注意', '上限']]);
q4('microOf', '直径', '微型密度计标度杆的直径估算', [['依据', '0.07 cm²'], ['要点', '3 mm'], ['注意', '看得清']]);
q4('microOf', '结构', '微型密度计的结构', [['依据', '标度杆'], ['要点', '最下方'], ['注意', '三部分各管一件事']]);
q4('microOf', '材料', '制作微型密度计的材料', [['依据', '泡沫塑料球'], ['要点', '3 mm'], ['注意', '倒推']]);
q4('microOf', '步骤', '制作微型密度计的步骤', [['依据', '3 mm'], ['要点', '浮子可以用小泡沫塑料球'], ['注意', '浮子刚好全部浸没']]);
q4('microOf', '误差', '微型密度计的误差来源', [['依据', '直径'], ['要点', '判断'], ['注意', '往哪偏']]);
q4('microOf', '微型密度计', '制作微型密度计', [['依据', '0.87×10³'], ['要点', '触碰瓶底'], ['注意', '一对矛盾']]);
qe('microOf', '欧姆定律', '微型密度计');

// scientistOf
q4('scientistOf', '阿基米德', '阿基米德', [['依据', '公元前 287 年'], ['要点', '排水体积'], ['注意', '凭空想']]);
q4('scientistOf', '郑和', '郑和', [['依据', '147 m'], ['要点', '最大的木船'], ['注意', '造船']]);
q4('scientistOf', '明远号', '明远号矿砂船', [['依据', '40 万吨'], ['要点', '深度'], ['注意', '阿基米德原理反过来用']]);
q4('scientistOf', '福建舰', '福建舰', [['依据', '8 万吨'], ['要点', '8×10⁸ N'], ['注意', '排开水的体积也减小']]);
q4('scientistOf', '辽宁舰', '辽宁舰', [['依据', '6 万吨'], ['要点', '排水量就是'], ['注意', '8 万吨']]);
q4('scientistOf', '人物', '本章出现的人物与船', [['依据', '阿基米德'], ['要点', '应用例子'], ['注意', '工程']]);
qe('scientistOf', '热量', '人物');

// exerciseOf
q4('exerciseOf', '10.1练习', '10.1 练习与应用', [['依据', '共四题'], ['要点', '10.1-1'], ['注意', '控制变量']]);
q4('exerciseOf', '10.2练习', '10.2 练习与应用', [['依据', '共四题'], ['要点', '10.2-1'], ['注意', '反解对象']]);
q4('exerciseOf', '10.3练习', '10.3 练习与应用', [['依据', '共五题'], ['要点', '10.3-1'], ['注意', '三力平衡']]);
q4('exerciseOf', '10.4展示交流', '10.4 展示交流', [['依据', '共三项'], ['要点', '10.4-1'], ['注意', '展示交流']]);
q4('exerciseOf', '复习与提高', '复习与提高', [['依据', '共八题'], ['要点', '复习-1'], ['注意', '第八题']]);
q4('exerciseOf', '全部习题', '本章全部习题', [['依据', '共 24 题'], ['要点', '10.1-1'], ['注意', '展示交流']]);
qe('exerciseOf', '压强', '习题可以按节问');

// termOf 全量
for (const t of M.TERM_LIST) {
  const r = M.termOf(t.术语);
  eq(r ? r.术语 : null, t.术语, `termOf(${t.术语}) 自命中`);
}
eq(M.termOf('浮力').术语, '浮力', 'termOf 浮力');
eq(M.termOf('阿基米德').术语, '阿基米德原理', 'termOf 阿基米德 模糊');
eq(M.termOf('排开').术语, '排开液体所受的重力', 'termOf 排开 模糊');
eq(M.termOf('@@无关@@'), null, 'termOf 未匹配');

// numberOf 全量
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  eq(r ? r.对象 : null, n.对象, `numberOf(${n.对象}) 自命中`);
}
eq(M.numberOf('水的密度').数值, '1×10³ kg/m³', 'numberOf 水的密度');
eq(M.numberOf('本章取值 g').数值, '10 N/kg', 'numberOf 本章取值 g');
eq(M.numberOf('福建舰的排水量').数值, '8 万吨', 'numberOf 福建舰 模糊');
eq(M.numberOf('1.1×10³ kg/m³') !== null, true, 'numberOf 按数值查');
eq(M.numberOf('复习第 1 题盐水的密度').数值, '1.1×10³ kg/m³', 'numberOf 复习第1题盐水');
eq(M.numberOf('@@无关@@'), null, 'numberOf 未匹配');

// trapOf 全量
for (const t of M.TRAPS) {
  const r = M.trapOf(t.q);
  eq(r ? r.q : null, t.q, `trapOf(${t.q.slice(0, 12)}…) 自命中`);
}
eq(M.trapOf('@@无关@@'), null, 'trapOf 未匹配');
{
  const r = M.trapOf('浮力');
  ok(r && r.ok !== undefined, 'trapOf 浮力 模糊命中');
}

// ============ 板块 7：TRAPS 全量校验 ============
console.log('== 板块 7 TRAPS 全量校验 ==');
{
  eq(M.TRAPS.length, 100, 'TRAPS 总数');
  eq(M.TRAPS_BUOYANCY.length, 34, 'TRAPS_BUOYANCY 长度');
  eq(M.TRAPS_ARCH.length, 30, 'TRAPS_ARCH 长度');
  eq(M.TRAPS_FLOAT.length, 36, 'TRAPS_FLOAT 长度');
  eq(
    M.TRAPS.length,
    M.TRAPS_BUOYANCY.length + M.TRAPS_ARCH.length + M.TRAPS_FLOAT.length,
    'TRAPS 合并长度'
  );

  for (const t of M.TRAPS) {
    const tag = t.q.slice(0, 16);
    eq(keysOf(t), 'q,a,why,ok', `TRAPS ${tag}… 字段集合`);
    nonEmpty(t.q, `TRAPS ${tag}… q 非空`);
    ok(t.a === '对' || t.a === '错', `TRAPS ${tag}… a 取值`);
    ok(typeof t.why === 'string' && t.why.length >= 6, `TRAPS ${tag}… why 长度`);
    eq(t.ok, t.a === '对', `TRAPS ${tag}… ok 与 a 一致`);
    ok(!t.q.includes("'"), `TRAPS ${tag}… q 无单引号`);
    ok(!t.why.includes("'"), `TRAPS ${tag}… why 无单引号`);
    ok(!t.q.includes('\\'), `TRAPS ${tag}… q 无反斜杠`);
    ok(!t.why.includes('\\'), `TRAPS ${tag}… why 无反斜杠`);
    ok(t.q.trim().length > 0, `TRAPS ${tag}… q 非纯空白`);
    ok(t.why.trim().length > 0, `TRAPS ${tag}… why 非纯空白`);
    ok(t.q.length >= 8, `TRAPS ${tag}… q 长度`);
  }

  // 题干去空白后唯一
  const norm = (s) => String(s).replace(/\s/g, '');
  const seen = new Set();
  let dup = 0;
  for (const t of M.TRAPS) {
    const k = norm(t.q);
    if (seen.has(k)) dup++;
    seen.add(k);
  }
  eq(dup, 0, 'TRAPS 题干去空白后无重复');
  eq(seen.size, 100, 'TRAPS 题干去空白后 100 个');

  // 三组对错比
  const cnt = (arr) => {
    let yes = 0;
    for (const t of arr) if (t.ok) yes++;
    return `${yes}/${arr.length - yes}`;
  };
  eq(cnt(M.TRAPS_BUOYANCY), '24/10', 'TRAPS_BUOYANCY 对错比');
  eq(cnt(M.TRAPS_ARCH), '21/9', 'TRAPS_ARCH 对错比');
  eq(cnt(M.TRAPS_FLOAT), '25/11', 'TRAPS_FLOAT 对错比');
  eq(cnt(M.TRAPS), '70/30', 'TRAPS 总对错比');

  // 三组内容各归其层
  has(M.TRAPS_BUOYANCY.map((t) => t.q).join(''), '浮力', 'TRAPS_BUOYANCY 含浮力');
  has(M.TRAPS_ARCH.map((t) => t.q).join(''), '排开', 'TRAPS_ARCH 含排开');
  has(M.TRAPS_FLOAT.map((t) => t.q).join(''), '悬浮', 'TRAPS_FLOAT 含悬浮');
}

// ============ 板块 8：汇总 ============
console.log('== 板块 8 汇总 ==');
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  FAIL', f);
  process.exit(1);
}
console.log('全部通过 ✔');
