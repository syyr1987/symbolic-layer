/**
 * phys_8b_u8_test.mjs —— 八下第八章「运动和力」测试层
 *
 * 八板块：
 *   0 导出清单与函数类型
 *   1 章扉页与骨架
 *   2 8.1 牛顿第一定律（惯性层）
 *   3 8.2 二力平衡（合力层·合力为零的特例）
 *   4 8.3 摩擦力（摩擦层）
 *   5 8.4 同一直线上二力的合成（合力层·通例）+ 复习与提高
 *   6 查询函数
 *   7 TRAPS 100 条全量校验
 *   8 汇总
 */

import * as M from './phys_8b_u8.mjs';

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

/* ═══════════ 板块 0 导出清单与函数类型 ═══════════ */

const OBJS = ['UNIT_OPENING', 'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO',
  'RESIST_DEMO', 'NEWTON_LAW1', 'LAW1_NATURE', 'INERTIA', 'INERTIA_USE', 'INERTIA_HARM', 'SAFETY_BELT',
  'BALANCE_STATE', 'BALANCE_EXPERIMENT', 'BALANCE_CONDITION', 'BALANCE_APPLY',
  'FRICTION_DEF', 'FRICTION_MEASURE', 'FRICTION_EXPERIMENT', 'FRICTION_USE', 'REDUCE_FRICTION',
  'RESULTANT_DEF', 'RESULTANT_EXPERIMENT', 'RESULTANT_RULE',
  'UNIT_SKELETON', 'CONCEPT_MAP'];
eq(OBJS.length, 26, '对象常量 26 个');
for (const k of OBJS) ok(M[k] && typeof M[k] === 'object', `对象常量 ${k} 存在`);

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是数组');
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

eq(M.S1_EXERCISES.length, 5, '8.1 练习 5 题');
eq(M.S2_EXERCISES.length, 4, '8.2 练习 4 题');
eq(M.S3_EXERCISES.length, 4, '8.3 练习 4 题');
eq(M.S4_EXERCISES.length, 5, '8.4 练习 5 题');
eq(M.REVIEW_EXERCISES.length, 8, '复习与提高 8 题');
eq(M.S1_EXERCISES.length + M.S2_EXERCISES.length + M.S3_EXERCISES.length + M.S4_EXERCISES.length + M.REVIEW_EXERCISES.length, 26, '全章习题 26 题');

eq(M.TERM_LIST.length, 25, 'TERM_LIST 25 条');
eq(M.NUM_LIST.length, 57, 'NUM_LIST 57 条');
eq(M.TRAPS_INERTIA.length, 34, 'TRAPS_INERTIA 34 条');
eq(M.TRAPS_FRICTION.length, 33, 'TRAPS_FRICTION 33 条');
eq(M.TRAPS_RESULTANT.length, 33, 'TRAPS_RESULTANT 33 条');
eq(M.TRAPS.length, 100, 'TRAPS 合计 100 条');

const COVER_FNS = [M.layerOf, M.law1Of, M.inertiaOf, M.balanceOf, M.balanceExpOf,
  M.frictionOf, M.frictionExpOf, M.frictionUseOf, M.reduceOf, M.resultantOf,
  M.resultantExpOf, M.scientistOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER_FNS.length, 16, '函数字面量覆盖 16 个');
for (const f of COVER_FNS) eq(typeof f, 'function', '字面量函数可调用');

eq(Object.keys(M).length, 57, '导出总数 57');
eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 16, '函数 16 个');

/* ═══════════ 板块 1 章扉页与骨架 ═══════════ */

eq(keysOf(M.UNIT_OPENING), 'book,chapter,title,intro,sections,page_start,page_end,note', 'UNIT_OPENING 8 字段');
eq(M.UNIT_OPENING.chapter, '第八章', '章号');
eq(M.UNIT_OPENING.title, '运动和力', '章名');
eq(M.UNIT_OPENING.page_start, 19, '起始书页');
eq(M.UNIT_OPENING.page_end, 38, '结束书页');
eq(M.UNIT_OPENING.sections.length, 4, '本章四节');
eq(M.UNIT_OPENING.sections.map((s) => s.no).join('/'), '8.1/8.2/8.3/8.4', '四节编号');
eq(M.UNIT_OPENING.sections.map((s) => s.title).join('/'), '牛顿第一定律/二力平衡/摩擦力/同一直线上二力的合成', '四节标题');
eq(M.UNIT_OPENING.sections.map((s) => s.pages).join('/'), '19-22/23-26/27-32/33-36', '四节页码');
str(M.UNIT_OPENING.intro.hook, 'intro.hook');
str(M.UNIT_OPENING.intro.question, 'intro.question');
has(M.UNIT_OPENING.intro.hook, '高速列车', '章首页图');
has(M.UNIT_OPENING.note, '四节', 'note 提四节');
has(M.UNIT_OPENING.note, '第七章', 'note 对比第七章');
has(M.UNIT_OPENING.note, '8.4', 'note 点明有 8.4');

eq(keysOf(M.UNIT_SKELETON), 'chain,sections,singleCriterion,note', 'UNIT_SKELETON 4 字段');
str(M.UNIT_SKELETON.chain, 'skeleton.chain');
for (const n of ['8.1', '8.2', '8.3', '8.4']) has(M.UNIT_SKELETON.chain, n, `chain 含 ${n}`);
eq(M.UNIT_SKELETON.sections.length, 4, '骨架四节');
eq(M.UNIT_SKELETON.sections.map((s) => s.layer).join('/'), '惯性层/合力层/摩擦层/合力层', '四节层次归属');
str(M.UNIT_SKELETON.singleCriterion, 'singleCriterion');
for (const k of ['运动状态', '合力', '摩擦力', '粗糙']) has(M.UNIT_SKELETON.singleCriterion, k, `单一判据含「${k}」`);
has(M.UNIT_SKELETON.note, '特例', 'note 提特例');
has(M.UNIT_SKELETON.note, '通例', 'note 提通例');

eq(keysOf(M.CONCEPT_MAP), 'center,branches,note', 'CONCEPT_MAP 3 字段');
eq(M.CONCEPT_MAP.center, '运动和力', '概念图中心');
eq(M.CONCEPT_MAP.branches.length, 7, '概念图 7 分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.name).join('/'),
  '牛顿第一定律/惯性/二力平衡/滑动摩擦力/摩擦的利用与防止/合力/力与运动的关系', '概念图分支名');
eq(M.CONCEPT_MAP.branches.map((b) => b.items.length).join('/'), '5/5/6/6/5/4/4', '概念图子项数');
for (const b of M.CONCEPT_MAP.branches) {
  nonEmpty(b.name, `分支名 ${b.name}`);
  arr(b.items, `分支 ${b.name} 子项`);
  for (const it of b.items) nonEmpty(it, `分支 ${b.name} 子项内容`);
}
has(M.CONCEPT_MAP.note, '七个分支', 'concept note');

for (const [k, no, title] of [['S1_INTRO', '8.1', '牛顿第一定律'], ['S2_INTRO', '8.2', '二力平衡'], ['S3_INTRO', '8.3', '摩擦力'], ['S4_INTRO', '8.4', '同一直线上二力的合成']]) {
  eq(M[k].no, no, `${k}.no`);
  eq(M[k].title, title, `${k}.title`);
  str(M[k].question, `${k}.question`);
  str(M[k].moral, `${k}.moral`);
}
eq(keysOf(M.S1_INTRO), 'no,title,question,views,moral', 'S1_INTRO 5 字段');
str(M.S1_INTRO.views, '8.1 两派观点');
has(M.S1_INTRO.views, '施加力', '8.1 观点一含施加力');
has(M.S1_INTRO.views, '伽利略', '8.1 观点二含伽利略');
has(M.S1_INTRO.views, '阻力', '8.1 观点二含阻力');
eq(keysOf(M.S2_INTRO), 'no,title,question,premise,moral', 'S2_INTRO 5 字段');
str(M.S2_INTRO.premise, '8.2 premise');
eq(keysOf(M.S3_INTRO), 'no,title,question,phenomena,moral', 'S3_INTRO 5 字段');
str(M.S3_INTRO.phenomena, '8.3 两例');
eq(keysOf(M.S4_INTRO), 'no,title,question,moral', 'S4_INTRO 4 字段');

/* ═══════════ 板块 2 8.1 牛顿第一定律 ═══════════ */

eq(keysOf(M.RESIST_DEMO), 'name,setup,variable,result,further,galileo,keyPoint', 'RESIST_DEMO 7 字段');
str(M.RESIST_DEMO.name, 'demo.name');
has(M.RESIST_DEMO.setup, '斜面', 'demo 装置含斜面');
has(M.RESIST_DEMO.setup, '棉布', 'demo 含棉布');
has(M.RESIST_DEMO.setup, '木板', 'demo 含木板');
has(M.RESIST_DEMO.setup, '斜面顶端', 'demo 从斜面顶端滑下');
has(M.RESIST_DEMO.setup, '由静止', 'demo 由静止释放');
str(M.RESIST_DEMO.variable, 'demo.variable');
has(M.RESIST_DEMO.result, '阻力', 'demo 结果提阻力');
has(M.RESIST_DEMO.result, '距离', 'demo 结果提距离');
has(M.RESIST_DEMO.further, '滑行更远', 'demo further 追问能否更远');
has(M.RESIST_DEMO.galileo, '伽利略', 'demo 提伽利略');
has(M.RESIST_DEMO.keyPoint, '推理', 'demo keyPoint 提推理');

eq(keysOf(M.NEWTON_LAW1), 'who,statement,name,slide,causal,keyPoint', 'NEWTON_LAW1 6 字段');
has(M.NEWTON_LAW1.statement, '一切物体总保持匀速直线运动状态或静止状态', '定律原文前半');
has(M.NEWTON_LAW1.statement, '除非作用在它上面的力迫使它改变这种状态', '定律原文后半');
has(M.NEWTON_LAW1.name, '牛顿第一定律', '定律名');
has(M.NEWTON_LAW1.slide, '滑板车', '定律应用滑板车');
has(M.NEWTON_LAW1.causal, '改变', '定律因果');
str(M.NEWTON_LAW1.keyPoint, 'law1.keyPoint');

eq(keysOf(M.LAW1_NATURE), 'how,cannotVerify,whyAccept,keyPoint', 'LAW1_NATURE 4 字段');
str(M.LAW1_NATURE.how, 'nature.how');
has(M.LAW1_NATURE.how, '推理', 'nature 提推理');
str(M.LAW1_NATURE.cannotVerify, 'nature.cannotVerify');
has(M.LAW1_NATURE.cannotVerify, '不可能', 'nature 提不可能');
str(M.LAW1_NATURE.whyAccept, 'nature.whyAccept');
has(M.LAW1_NATURE.whyAccept, '检验', 'nature 提检验');
str(M.LAW1_NATURE.keyPoint, 'nature.keyPoint');

eq(keysOf(M.INERTIA), 'define,alias,case1,case2,property,keyPoint', 'INERTIA 6 字段');
has(M.INERTIA.define, '保持原来', '惯性定义');
has(M.INERTIA.define, '性质', '惯性是性质');
has(M.INERTIA.alias, '惯性定律', '惯性定律别名');
has(M.INERTIA.case1, '金属片', '惯性案例一');
has(M.INERTIA.case2, '刹车', '惯性案例二');
has(M.INERTIA.property, '固有属性', '惯性固有属性');
has(M.INERTIA.property, '无关', '惯性与受力运动状态无关');
str(M.INERTIA.keyPoint, 'inertia.keyPoint');

eq(keysOf(M.INERTIA_USE), 'jump,hammer,keyPoint', 'INERTIA_USE 3 字段');
has(M.INERTIA_USE.jump, '助跑', '利用惯性跳远');
has(M.INERTIA_USE.hammer, '锤', '利用惯性锤柄');
str(M.INERTIA_USE.keyPoint, 'use.keyPoint');

eq(keysOf(M.INERTIA_HARM), 'brake,belt,keyPoint', 'INERTIA_HARM 3 字段');
str(M.INERTIA_HARM.brake, 'harm.brake');
str(M.INERTIA_HARM.belt, 'harm.belt');
str(M.INERTIA_HARM.keyPoint, 'harm.keyPoint');

eq(keysOf(M.SAFETY_BELT), 'name,danger,belt,airbag,task,keyPoint', 'SAFETY_BELT 6 字段');
has(M.SAFETY_BELT.name, '安全带', 'safety 名');
has(M.SAFETY_BELT.belt, '缓冲', 'safety 安全带缓冲');
has(M.SAFETY_BELT.airbag, '气囊', 'safety 气囊');
str(M.SAFETY_BELT.task, 'safety.task');
str(M.SAFETY_BELT.keyPoint, 'safety.keyPoint');

for (let i = 0; i < M.S1_EXERCISES.length; i++) {
  const e = M.S1_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S1 第 ${i + 1} 题 4 字段`);
  str(e.question, `S1 第 ${i + 1} 题 question`);
  str(e.answer, `S1 第 ${i + 1} 题 answer`);
  str(e.keyPoint, `S1 第 ${i + 1} 题 keyPoint`);
}
has(M.S1_EXERCISES[0].answer, '不对', '8.1 第 1 题辨析');
has(M.S1_EXERCISES[1].answer, '惯性', '8.1 第 2 题棋子');
has(M.S1_EXERCISES[2].answer, '惯性', '8.1 第 3 题利用惯性');
has(M.S1_EXERCISES[3].answer, '落回', '8.1 第 4 题列车跳起');
has(M.S1_EXERCISES[4].answer, '车距', '8.1 第 5 题防止惯性');

/* ═══════════ 板块 3 8.2 二力平衡 ═══════════ */

eq(keysOf(M.BALANCE_STATE), 'define,examples,keyPoint', 'BALANCE_STATE 3 字段');
has(M.BALANCE_STATE.define, '静止', '平衡态含静止');
has(M.BALANCE_STATE.define, '匀速直线运动', '平衡态含匀速直线运动');
str(M.BALANCE_STATE.examples, '平衡态三例');
has(M.BALANCE_STATE.examples, '花瓶', '平衡态例含花瓶');
has(M.BALANCE_STATE.examples, '吊灯', '平衡态例含吊灯');
has(M.BALANCE_STATE.examples, '汽车', '平衡态例含汽车');
str(M.BALANCE_STATE.keyPoint, 'balanceState.keyPoint');

eq(keysOf(M.BALANCE_EXPERIMENT), 'name,idea,device,cases,table,keyPoint', 'BALANCE_EXPERIMENT 6 字段');
str(M.BALANCE_EXPERIMENT.name, 'balanceExp.name');
has(M.BALANCE_EXPERIMENT.idea, '施加两个力', '实验思路');
has(M.BALANCE_EXPERIMENT.idea, '测量', '实验思路含测量');
has(M.BALANCE_EXPERIMENT.device, '小车', '装置小车');
has(M.BALANCE_EXPERIMENT.device, '托盘', '装置托盘');
has(M.BALANCE_EXPERIMENT.device, '钩码', '装置钩码');
eq(M.BALANCE_EXPERIMENT.cases.length, 3, '实验三种情况');
has(M.BALANCE_EXPERIMENT.cases[0], '不相等', '情况一质量不相等');
has(M.BALANCE_EXPERIMENT.cases[1], '相等', '情况二质量相等');
has(M.BALANCE_EXPERIMENT.cases[2], '扭转', '情况三扭转角度');
eq(M.BALANCE_EXPERIMENT.table.columns.length, 4, '记录表 4 列');
eq(M.BALANCE_EXPERIMENT.table.columns.join('/'), '大小/方向/是否在同一直线上/小车的运动状态是否改变', '记录表列名');
eq(M.BALANCE_EXPERIMENT.table.header.length, 2, '记录表两行表头');
has(M.BALANCE_EXPERIMENT.table.header[0], '小车在水平方向所受二力的情况', '表头第一行');
has(M.BALANCE_EXPERIMENT.table.header[0], '横跨', '表头第一行跨三列');
has(M.BALANCE_EXPERIMENT.table.header[1], '小车的运动状态是否改变', '表头第二块');
eq(M.BALANCE_EXPERIMENT.table.rows.length, 3, '记录表 3 行数据');
eq(M.BALANCE_EXPERIMENT.table.rows.map((r) => r.大小).join('/'), '不相等/相等/相等', '记录表大小栏');
for (const r of M.BALANCE_EXPERIMENT.table.rows) eq(keysOf(r), '大小,方向,是否在同一直线上,小车的运动状态是否改变', '记录表行字段');
has(M.BALANCE_EXPERIMENT.table.note, 'layout', '记录表 layout 补全说明');
has(M.BALANCE_EXPERIMENT.keyPoint, '控制变量', '实验 keyPoint 控制变量');

eq(keysOf(M.BALANCE_CONDITION), 'statement,four,keyPoint', 'BALANCE_CONDITION 3 字段');
has(M.BALANCE_CONDITION.statement, '作用在同一个物体上', '条件原文同体');
has(M.BALANCE_CONDITION.statement, '大小相等', '条件原文等大');
has(M.BALANCE_CONDITION.statement, '方向相反', '条件原文反向');
has(M.BALANCE_CONDITION.statement, '同一直线上', '条件原文共线');
eq(M.BALANCE_CONDITION.four.length, 4, '四条件');
eq(M.BALANCE_CONDITION.four.join('/'), '作用在同一个物体上/大小相等/方向相反/在同一直线上', '四条件逐条');
has(M.BALANCE_CONDITION.keyPoint, '同一个物体', 'keyPoint 强调同体');
has(M.BALANCE_CONDITION.keyPoint, '相互作用力', 'keyPoint 对比相互作用力');

eq(keysOf(M.BALANCE_APPLY), 'gauge,train,parachute,keyPoint', 'BALANCE_APPLY 4 字段');
has(M.BALANCE_APPLY.gauge, '弹簧测力计', '应用测力计');
has(M.BALANCE_APPLY.train, '列车', '应用列车');
has(M.BALANCE_APPLY.parachute, '降落伞', '应用跳伞');
has(M.BALANCE_APPLY.train, '竖直', '列车竖直方向一对');
str(M.BALANCE_APPLY.keyPoint, 'balanceApply.keyPoint');

for (let i = 0; i < M.S2_EXERCISES.length; i++) {
  const e = M.S2_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S2 第 ${i + 1} 题 4 字段`);
  str(e.question, `S2 第 ${i + 1} 题 question`);
  str(e.answer, `S2 第 ${i + 1} 题 answer`);
  str(e.keyPoint, `S2 第 ${i + 1} 题 keyPoint`);
}
has(M.S2_EXERCISES[0].answer, '平衡', '8.2 第 1 题四组力');
has(M.S2_EXERCISES[1].answer, '20', '8.2 第 2 题阻力 20 N');
has(M.S2_EXERCISES[2].answer, '400', '8.2 第 3 题小船 400 N');
has(M.S2_EXERCISES[3].answer, '平衡', '8.2 第 4 题汽车两对');

/* ═══════════ 板块 4 8.3 摩擦力 ═══════════ */

eq(keysOf(M.FRICTION_DEF), 'define,micro,condition,keyPoint', 'FRICTION_DEF 4 字段');
has(M.FRICTION_DEF.define, '相对滑动', '定义含相对滑动');
has(M.FRICTION_DEF.define, '阻碍', '定义含阻碍');
has(M.FRICTION_DEF.micro, '凹凸', '微观凹凸不平');
has(M.FRICTION_DEF.condition, '接触', '条件含接触');
has(M.FRICTION_DEF.condition, '相对滑动', '条件含相对滑动');
str(M.FRICTION_DEF.keyPoint, 'frictionDef.keyPoint');

eq(keysOf(M.FRICTION_MEASURE), 'how,think,why,keyPoint', 'FRICTION_MEASURE 4 字段');
has(M.FRICTION_MEASURE.how, '弹簧测力计', '测法用测力计');
has(M.FRICTION_MEASURE.how, '匀速', '测法要匀速');
str(M.FRICTION_MEASURE.think, 'measure.think');
has(M.FRICTION_MEASURE.why, '平衡', '为什么匀速用二力平衡');
has(M.FRICTION_MEASURE.why, '相等', '为什么匀速拉力等摩擦力');
str(M.FRICTION_MEASURE.keyPoint, 'measure.keyPoint');

eq(keysOf(M.FRICTION_EXPERIMENT), 'name,guess,questions,method,steps,conclusion,extra,keyPoint', 'FRICTION_EXPERIMENT 8 字段');
str(M.FRICTION_EXPERIMENT.name, 'frictionExp.name');
str(M.FRICTION_EXPERIMENT.guess, 'frictionExp.guess');
has(M.FRICTION_EXPERIMENT.guess, '压力', '猜想含压力');
has(M.FRICTION_EXPERIMENT.guess, '粗糙', '猜想含粗糙程度');
arr(M.FRICTION_EXPERIMENT.questions, 'frictionExp.questions');
has(M.FRICTION_EXPERIMENT.method, '控制变量', '方法点拨控制变量');
eq(M.FRICTION_EXPERIMENT.steps.length, 3, '实验 3 步');
for (let i = 0; i < 3; i++) str(M.FRICTION_EXPERIMENT.steps[i], `实验第 ${i + 1} 步`);
has(M.FRICTION_EXPERIMENT.steps[0], '弹簧测力计', '第 1 步测摩擦力');
has(M.FRICTION_EXPERIMENT.steps[1], '钩码', '第 2 步加钩码');
has(M.FRICTION_EXPERIMENT.steps[2], '木板', '第 3 步换木板');
has(M.FRICTION_EXPERIMENT.conclusion, '压力', '结论含压力');
has(M.FRICTION_EXPERIMENT.conclusion, '粗糙', '结论含粗糙');
has(M.FRICTION_EXPERIMENT.extra, '材料', '补充结论含材料');
str(M.FRICTION_EXPERIMENT.keyPoint, 'frictionExp.keyPoint');

eq(keysOf(M.FRICTION_USE), 'useful,harmful,principle,increase,decrease,keyPoint', 'FRICTION_USE 6 字段');
has(M.FRICTION_USE.useful, '走路', '有益摩擦走路');
has(M.FRICTION_USE.harmful, '磨损', '有害摩擦磨损');
str(M.FRICTION_USE.principle, 'use.principle');
has(M.FRICTION_USE.increase, '压力', '增大摩擦压力');
has(M.FRICTION_USE.increase, '粗糙', '增大摩擦粗糙');
has(M.FRICTION_USE.decrease, '粗糙', '减小摩擦粗糙');
has(M.FRICTION_USE.increase, '压力', '增大摩擦压力');
str(M.FRICTION_USE.keyPoint, 'use.keyPoint');

eq(keysOf(M.REDUCE_FRICTION), 'name,rolling,bearing,shield,separate,hovercraft,keyPoint', 'REDUCE_FRICTION 7 字段');
str(M.REDUCE_FRICTION.name, 'reduce.name');
has(M.REDUCE_FRICTION.rolling, '滚木', '滚动代替滑动滚木');
has(M.REDUCE_FRICTION.bearing, '钢球', '滚动轴承钢球');
has(M.REDUCE_FRICTION.shield, '盾构机', '盾构机');
has(M.REDUCE_FRICTION.shield, '8 m', '盾构机 8 m');
has(M.REDUCE_FRICTION.separate, '润滑', '润滑剂');
has(M.REDUCE_FRICTION.hovercraft, '气垫船', '气垫船');
str(M.REDUCE_FRICTION.keyPoint, 'reduce.keyPoint');

for (let i = 0; i < M.S3_EXERCISES.length; i++) {
  const e = M.S3_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S3 第 ${i + 1} 题 4 字段`);
  str(e.question, `S3 第 ${i + 1} 题 question`);
  str(e.answer, `S3 第 ${i + 1} 题 answer`);
  str(e.keyPoint, `S3 第 ${i + 1} 题 keyPoint`);
}
has(M.S3_EXERCISES[0].answer, '粗糙', '8.3 第 1 题煤渣');
has(M.S3_EXERCISES[2].answer, '塑料', '8.3 第 3 题冰壶鞋');

/* ═══════════ 板块 5 8.4 二力合成 + 复习 ═══════════ */

eq(keysOf(M.RESULTANT_DEF), 'example,define,synthesis,think,keyPoint', 'RESULTANT_DEF 5 字段');
has(M.RESULTANT_DEF.example, '水桶', '合力例水桶');
has(M.RESULTANT_DEF.define, '效果相同', '合力定义效果相同');
has(M.RESULTANT_DEF.define, '合力', '定义含合力');
has(M.RESULTANT_DEF.synthesis, '力的合成', '力的合成定义');
has(M.RESULTANT_DEF.think, '搬', '想想议议搬货');
str(M.RESULTANT_DEF.keyPoint, 'resultantDef.keyPoint');

eq(keysOf(M.RESULTANT_EXPERIMENT), 'name,same,opposite,keyPoint', 'RESULTANT_EXPERIMENT 4 字段');
str(M.RESULTANT_EXPERIMENT.name, 'resultantExp.name');
eq(M.RESULTANT_EXPERIMENT.same.length, 2, '同向演示两步');
eq(M.RESULTANT_EXPERIMENT.opposite.length, 2, '反向演示两步');
has(M.RESULTANT_EXPERIMENT.same.join(''), 'O 点', '同向拉到 O 点');
has(M.RESULTANT_EXPERIMENT.opposite.join(''), 'O′', '反向拉到 O′ 点');
has(M.RESULTANT_EXPERIMENT.name, '同一直线上二力的合成', '演示名称');
has(M.RESULTANT_EXPERIMENT.keyPoint, '形变', 'keyPoint 提形变相同');

eq(keysOf(M.RESULTANT_RULE), 'law,same,opposite,apply,example,keyPoint', 'RESULTANT_RULE 6 字段');
has(M.RESULTANT_RULE.law, '方向相同', '规则原文同向');
has(M.RESULTANT_RULE.law, '方向相反', '规则原文反向');
has(M.RESULTANT_RULE.same, 'F1 + F2', '同向公式');
has(M.RESULTANT_RULE.opposite, '较大的', '反向方向跟大的');
has(M.RESULTANT_RULE.apply, '列车', '规则应用列车');
has(M.RESULTANT_RULE.apply, '匀速直线运动', '应用匀速');
eq(keysOf(M.RESULTANT_RULE.example), 'question,solve,answer,keyPoint', '例题 4 字段');
has(M.RESULTANT_RULE.example.question, '2.7', '例题重力 2.7 N');
has(M.RESULTANT_RULE.example.question, '0.5', '例题阻力 0.5 N');
has(M.RESULTANT_RULE.example.solve, '3.2', '例题上升 3.2 N');
has(M.RESULTANT_RULE.example.solve, '2.2', '例题下落 2.2 N');
has(M.RESULTANT_RULE.example.answer, '竖直向下', '例题答案方向');
has(M.RESULTANT_RULE.example.keyPoint, '相反', '例题 keyPoint 阻力与运动反向');
str(M.RESULTANT_RULE.keyPoint, 'resultantRule.keyPoint');

for (let i = 0; i < M.S4_EXERCISES.length; i++) {
  const e = M.S4_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S4 第 ${i + 1} 题 4 字段`);
  str(e.question, `S4 第 ${i + 1} 题 question`);
  str(e.answer, `S4 第 ${i + 1} 题 answer`);
  str(e.keyPoint, `S4 第 ${i + 1} 题 keyPoint`);
}
has(M.S4_EXERCISES[1].answer, '形变', '8.4 第 2 题效果相同');
has(M.S4_EXERCISES[2].answer, '470', '8.4 第 3 题 470 N');
has(M.S4_EXERCISES[3].answer, '20', '8.4 第 4 题 20 N');
has(M.S4_EXERCISES[4].answer, '8', '8.4 第 5 题同向 8 N');
has(M.S4_EXERCISES[4].answer, '2', '8.4 第 5 题反向 2 N');

for (let i = 0; i < M.REVIEW_EXERCISES.length; i++) {
  const e = M.REVIEW_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `复习第 ${i + 1} 题 4 字段`);
  str(e.question, `复习第 ${i + 1} 题 question`);
  str(e.answer, `复习第 ${i + 1} 题 answer`);
  str(e.keyPoint, `复习第 ${i + 1} 题 keyPoint`);
}
has(M.REVIEW_EXERCISES[0].answer, '不正确', '复习 1 滑雪观点');
has(M.REVIEW_EXERCISES[1].answer, '2×10⁻⁴', '复习 2 雨滴合力');
has(M.REVIEW_EXERCISES[2].answer, '0.8', '复习 3 组 1');
has(M.REVIEW_EXERCISES[2].answer, '1.9', '复习 3 组 2 解一');
has(M.REVIEW_EXERCISES[2].answer, '3.3', '复习 3 组 2 解二');
has(M.REVIEW_EXERCISES[2].answer, '3.2', '复习 3 组 3 解一');
has(M.REVIEW_EXERCISES[2].answer, '5.0', '复习 3 组 3 解二');
has(M.REVIEW_EXERCISES[3].answer, '11', '复习 4 上界 11 N');
has(M.REVIEW_EXERCISES[4].answer, '0.29', '复习 5 木板 1 比值');
has(M.REVIEW_EXERCISES[5].answer, '竖直向下', '复习 6 重力竖直向下');
has(M.REVIEW_EXERCISES[7].answer, '2', '复习 8 合力 2 N');

/* ═══════════ 板块 6 查询函数 ═══════════ */

/* --- layerOf --- */
lf('惯性层', '惯性层', [['核心问题', '怎样改变运动'], ['判据', '运动状态'], ['边界', '惯性']]);
lf('8.1', '惯性层', [['边界', '实验']]);
lf('摩擦层', '摩擦层', [['核心问题', '摩擦'], ['判据', '粗糙']]);
lf('8.3', '摩擦层', [['判据', '粗糙']]);
lf('合力层', '合力层', [['核心问题', '运动'], ['判据', '平衡']]);
lf('8.2', '合力层', [['边界', '特例']]);
lf('8.4', '合力层', [['边界', '合成']]);
lf('二力平衡', '合力层', [['判据', '平衡']]);
lf('三层', '三层划分：惯性层（8.1）／摩擦层（8.3）／合力层（8.2 + 8.4）', [['核心问题', '层']]);
for (const q of ['质量与密度', '透镜成像规律', '化学元素', '生物细胞']) lfe(q, '三个');

/* --- law1Of --- */
q4('law1Of', '牛顿第一定律', '牛顿第一定律', [['依据', '一切物体'], ['要点', '滑板车'], ['注意', '改变运动状态']]);
q4('law1Of', '惯性定律', '牛顿第一定律', [['依据', '一切物体']]);
q4('law1Of', '滑板车', '牛顿第一定律', [['要点', '滑板车']]);
q4('law1Of', '为什么运动物体会停下来', '牛顿第一定律', [['注意', '改变运动状态']]);
q4('law1Of', '伽利略', '阻力对物体运动的影响（演示）', [['依据', '棉布']]);
q4('law1Of', '阻力对物体运动的影响', '阻力对物体运动的影响（演示）', [['依据', '棉布']]);
q4('law1Of', '推理得出', '牛顿第一定律的性质', [['依据', '推理']]);
q4('law1Of', '能不能用实验直接验证', '牛顿第一定律的性质', [['依据', '推理']]);
qe('law1Of', '密度公式', '这一节');
qe('law1Of', '压强', '这一节');

/* --- inertiaOf --- */
q4('inertiaOf', '惯性', '惯性', [['依据', '保持原来'], ['要点', '固有属性'], ['注意', '惯性']]);
q4('inertiaOf', '什么是惯性', '惯性', [['依据', '保持原来']]);
q4('inertiaOf', '惯性定律', '惯性', [['依据', '保持原来']]);
q4('inertiaOf', '列车里跳起', '惯性', [['依据', '保持原来']]);
q4('inertiaOf', '刹车前倾', '惯性现象的解释（想想议议）', [['依据', '惯性']]);
q4('inertiaOf', '金属片小球', '惯性现象的解释（想想议议）', [['依据', '惯性']]);
q4('inertiaOf', '锤柄', '利用惯性', [['依据', '惯性']]);
q4('inertiaOf', '跳远助跑', '利用惯性', [['依据', '惯性']]);
q4('inertiaOf', '安全带', '安全带和安全气囊（科学世界）', [['依据', '惯性'], ['要点', '缓冲'], ['注意', '惯性']]);
q4('inertiaOf', '防止惯性带来的危害', '防止惯性带来的危害', [['依据', '惯性']]);
q4('inertiaOf', '固有属性', '惯性的普遍性', [['依据', '惯性']]);
qe('inertiaOf', '摩擦力', '惯性');
qe('inertiaOf', '重力方向', '惯性');

/* --- balanceOf --- */
q4('balanceOf', '二力平衡', '二力平衡的条件', [['依据', '同一个物体'], ['要点', '大小相等'], ['注意', '相互作用力']]);
q4('balanceOf', '平衡力', '二力平衡的条件', [['依据', '同一个物体']]);
q4('balanceOf', '平衡状态', '平衡状态', [['依据', '静止']]);
q4('balanceOf', '什么是平衡', '平衡状态', [['依据', '静止']]);
q4('balanceOf', '花瓶', '平衡状态', [['依据', '平衡状态']]);
q4('balanceOf', '吊灯', '平衡状态', [['依据', '平衡状态']]);
q4('balanceOf', '跳伞匀速', '二力平衡条件的应用', [['依据', '平衡']]);
q4('balanceOf', '托盘', '探究二力平衡的条件（实验）', [['依据', '托盘']]);
qe('balanceOf', '重力', '这一节');
qe('balanceOf', '浮力', '这一节');

/* --- balanceExpOf --- */
q4('balanceExpOf', '二力平衡实验', '实验：探究二力平衡的条件', [['依据', '施加两个力'], ['要点', '托盘'], ['注意', '控制变量']]);
q4('balanceExpOf', '实验装置', '二力平衡实验的装置', [['依据', '托盘']]);
q4('balanceExpOf', '记录表', '二力平衡实验的记录表', [['依据', '运动状态']]);
q4('balanceExpOf', '扭转角度', '二力平衡实验的三种情况', [['依据', '扭转']]);
q4('balanceExpOf', '钩码质量', '二力平衡实验的装置', [['依据', '钩码']]);
q4('balanceExpOf', '实验思路', '二力平衡实验的思路', [['依据', '测量']]);
q4('balanceExpOf', '实验结论', '二力平衡实验的结论', [['依据', '平衡']]);
qe('balanceExpOf', '摩擦力', '实验');

/* --- frictionOf --- */
q4('frictionOf', '滑动摩擦力', '滑动摩擦力', [['依据', '相对滑动'], ['要点', '凹凸'], ['注意', '摩擦力']]);
q4('frictionOf', '摩擦力', '滑动摩擦力', [['依据', '相对滑动']]);
q4('frictionOf', '摩擦力怎么测', '滑动摩擦力的测量', [['依据', '弹簧测力计']]);
q4('frictionOf', '为什么必须匀速拉动', '测摩擦力为什么必须匀速拉动', [['依据', '平衡']]);
q4('frictionOf', '接触面凹凸不平', '滑动摩擦力产生的原因', [['依据', '凹凸']]);
q4('frictionOf', '产生条件', '产生滑动摩擦力的条件', [['依据', '接触']]);
q4('frictionOf', '影响因素', '滑动摩擦力的影响因素', [['依据', '压力']]);
qe('frictionOf', '重力', '滑动摩擦力');
qe('frictionOf', '光的反射', '滑动摩擦力');

/* --- frictionExpOf --- */
q4('frictionExpOf', '摩擦力实验', '探究滑动摩擦力的大小与哪些因素有关（实验）', [['依据', '压力'], ['要点', '木块'], ['注意', '粗糙']]);
q4('frictionExpOf', '控制变量法', '探究滑动摩擦力实验的方法', [['依据', '控制变量']]);
q4('frictionExpOf', '压力越大摩擦力越大', '探究滑动摩擦力实验的结论', [['依据', '压力']]);
q4('frictionExpOf', '接触面越粗糙', '探究滑动摩擦力实验的结论', [['依据', '粗糙']]);
q4('frictionExpOf', '加钩码', '探究滑动摩擦力的大小与哪些因素有关（实验）', [['依据', '压力']]);
q4('frictionExpOf', '实验猜想', '探究滑动摩擦力实验的猜想', [['依据', '压力']]);
q4('frictionExpOf', '实验步骤', '探究滑动摩擦力实验的步骤', [['依据', '弹簧测力计']]);
qe('frictionExpOf', '重力', '实验');

/* --- frictionUseOf --- */
q4('frictionUseOf', '摩擦的利用与防止', '有用的摩擦', [['依据', '走路']]);
q4('frictionUseOf', '增大摩擦', '增大摩擦的方法', [['依据', '压力']]);
q4('frictionUseOf', '减小摩擦', '减小摩擦的方法（本节）', [['依据', '粗糙']]);
q4('frictionUseOf', '自行车', '摩擦的利用与防止', [['依据', '摩擦']]);
q4('frictionUseOf', '防滑粉', '摩擦的利用与防止', [['依据', '摩擦']]);
q4('frictionUseOf', '冰壶', '摩擦的利用与防止', [['依据', '摩擦']]);
q4('frictionUseOf', '捏车闸', '摩擦的利用与防止', [['依据', '摩擦']]);
q4('frictionUseOf', '有害的摩擦', '有害的摩擦', [['依据', '摩擦']]);
q4('frictionUseOf', '原理', '改变摩擦力的原理', [['依据', '摩擦']]);
qe('frictionUseOf', '重力', '摩擦');

/* --- reduceOf --- */
q4('reduceOf', '减小摩擦的方法', '减小摩擦的方法（科学世界）', [['依据', '滚动']]);
q4('reduceOf', '滚动轴承', '滚动轴承', [['依据', '滚动']]);
q4('reduceOf', '盾构机主轴承', '超大型盾构机主轴承', [['依据', '盾构机']]);
q4('reduceOf', '气垫船', '气垫船减小摩擦', [['依据', '气垫']]);
q4('reduceOf', '润滑剂', '加润滑剂减小摩擦', [['依据', '润滑']]);
q4('reduceOf', '滚木', '滚动代替滑动', [['依据', '滚动']]);
qe('reduceOf', '重力', '摩擦');

/* --- resultantOf --- */
q4('resultantOf', '合力', '合力与力的合成', [['依据', '效果相同'], ['要点', '效果'], ['注意', '合力']]);
q4('resultantOf', '什么是力的合成', '合力与力的合成', [['依据', '效果相同']]);
q4('resultantOf', '合成规则', '同一直线上二力合成的规则', [['依据', '方向相同'], ['要点', 'F1 + F2'], ['注意', '方向']]);
q4('resultantOf', '合力怎么算', '同一直线上二力合成的规则', [['依据', '方向相同']]);
q4('resultantOf', '同向怎么合成', '同向二力的合成', [['依据', 'F1 + F2']]);
q4('resultantOf', '反向怎么合成', '反向二力的合成', [['依据', 'F1 - F2']]);
q4('resultantOf', '列车', '用合成规则分析列车', [['依据', '牵引力']]);
q4('resultantOf', '排球例题', '同一直线上二力合成的例题（排球）', [['依据', '2.7']]);
q4('resultantOf', '合力实验', '研究同一直线上二力的合成（演示）', [['依据', '橡皮筋']]);
q4('resultantOf', '橡皮筋实验', '研究同一直线上二力的合成（演示）', [['依据', '橡皮筋']]);
qe('resultantOf', '浮力怎么算', '这一节');
qe('resultantOf', '密度怎么算', '这一节');
qe('resultantOf', '重力', '这一节');

/* --- resultantExpOf --- */
q4('resultantExpOf', '合力实验', '研究同一直线上二力的合成（演示）', [['依据', '橡皮筋'], ['要点', '同向'], ['注意', '形变']]);
q4('resultantExpOf', '橡皮筋', '研究同一直线上二力的合成（演示）', [['依据', '橡皮筋']]);
q4('resultantExpOf', 'O点', '研究同一直线上二力的合成（演示）', [['依据', 'O 点']]);
q4('resultantExpOf', '为什么拉到同一点', '两次拉到同一点的目的', [['依据', '形变']]);
q4('resultantExpOf', '同向步骤', '同向二力合成的实验步骤', [['依据', 'O 点']]);
q4('resultantExpOf', '反向步骤', '反向二力合成的实验步骤', [['依据', 'O′']]);
q4('resultantExpOf', '夹角', '实验中夹角偏大的处理', [['依据', '同一直线']]);
qe('resultantExpOf', '重力', '合成');

/* --- scientistOf --- */
q4('scientistOf', '牛顿', '牛顿', [['依据', '牛顿'], ['要点', '牛顿'], ['注意', '牛顿']]);
q4('scientistOf', '伽利略', '伽利略', [['依据', '伽利略']]);
qe('scientistOf', '重力', '人物');

/* --- exerciseOf --- */
for (const [q, sub] of [['8.1练习', '8.1'], ['8.2练习', '8.2'], ['8.3练习', '8.3'], ['8.4练习', '8.4']]) {
  const r = M.exerciseOf(q);
  eq(keysOf(r), Q4K, `exerciseOf(${q}) 四字段`);
  if (r) { has(r.要点, sub, `exerciseOf(${q}) 要点`); }
}
{
  const r = M.exerciseOf('复习与提高');
  eq(r.对象, '复习与提高', 'exerciseOf(复习与提高) 对象');
  has(r.依据, '8 题', 'exerciseOf(复习与提高) 依据题数');
  has(r.要点, '滑雪', 'exerciseOf(复习与提高) 要点含滑雪');
  const t = M.exerciseOf('全部习题');
  eq(t.对象, '本章习题总述', 'exerciseOf(全部习题) 对象');
  has(t.依据, '26 题', 'exerciseOf(全部习题) 依据 26 题');
}
qe('exerciseOf', '问题', '习题');
qe('exerciseOf', '题目', '习题');
qe('exerciseOf', '练习', '习题');

/* --- termOf --- */
const TERM_CASES = [
  ['牛顿第一定律', '牛顿第一定律'], ['惯性定律', '惯性定律'], ['控制变量法', '控制变量法'],
  ['匀速直线运动', '匀速直线运动'], ['滑动摩擦力', '滑动摩擦力'], ['运动状态改变', '运动状态改变'],
  ['滚动代替滑动', '滚动代替滑动'], ['二力平衡', '二力平衡'], ['平衡状态', '平衡状态'],
  ['静止状态', '静止状态'], ['安全气囊', '安全气囊'], ['滚动轴承', '滚动轴承'],
  ['粗糙程度', '粗糙程度'], ['力的合成', '力的合成'], ['防滑粉', '防滑粉'],
  ['气垫船', '气垫船'], ['润滑剂', '润滑剂'], ['安全带', '安全带'],
  ['接触面', '接触面'], ['摩擦力', '摩擦力'], ['平衡力', '平衡力'],
  ['惯性', '惯性'], ['阻力', '阻力'], ['压力', '压力'], ['合力', '合力'],
];
eq(TERM_CASES.length, 25, 'TERM 用例 25 条');
for (const [q, want] of TERM_CASES) {
  const r = M.termOf(q);
  eq(keysOf(r), TK, `termOf(${q}) 四字段`);
  if (r) eq(r.术语, want, `termOf(${q}) 术语`);
}
for (const t of M.TERM_LIST) {
  nonEmpty(t.术语, `术语 ${t.术语}`);
  str(t.定义, `术语 ${t.术语} 定义`);
  str(t.要点, `术语 ${t.术语} 要点`);
  str(t.注意, `术语 ${t.术语} 注意`);
}
const termSet = new Set(M.TERM_LIST.map((t) => t.术语));
eq(termSet.size, 25, 'TERM 术语不重复');
eq(M.termOf('什么是牛顿第一定律啊').术语, '牛顿第一定律', 'termOf 长术语优先');
eq(M.termOf('摩擦').术语, '滑动摩擦力', 'termOf 摩擦命中滑动摩擦力');
eq(M.termOf('什么是弹簧测力计啊'), null, 'termOf 本章无此术语返回 null');

/* --- numberOf --- */
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NMK, `数值条目 ${n.对象} 四字段`);
  str(n.对象, `数值条目 ${n.对象} 对象`);
  nonEmpty(n.数值, `数值条目 ${n.对象} 数值`);
  str(n.含义, `数值条目 ${n.对象} 含义`);
  str(n.注意, `数值条目 ${n.对象} 注意`);
}
const numSet = new Set(M.NUM_LIST.map((n) => n.对象));
eq(numSet.size, 57, 'NUM 对象不重复');
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  ok(r !== null, `numberOf(${n.对象}) 命中`);
  if (r) eq(r.对象, n.对象, `numberOf(${n.对象}) 精确`);
}
eq(M.numberOf('20 N').对象, '8.2 练习第 2 题的水平推力', 'numberOf 数值反查 20 N');
eq(M.numberOf('400 N').对象, '8.2 练习第 3 题小船所受的重力', 'numberOf 数值反查 400 N');
eq(M.numberOf('470 N').对象, '8.4 练习第 3 题船受到的合力', 'numberOf 数值反查 470 N');
eq(M.numberOf('2×10⁻⁴ N').对象, '复习第 2 题该时刻雨滴所受的合力', 'numberOf 数值反查 2×10⁻⁴ N');
eq(M.numberOf('8 m').对象, '超大型盾构机主轴承的直径', 'numberOf 数值反查 8 m');
eq(M.numberOf('3 种').对象, '二力平衡实验的三种情况数', 'numberOf 数值反查 3 种');
eq(M.numberOf('2 种').对象, '同一直线上二力合成的情形数', 'numberOf 数值反查 2 种');
eq(M.numberOf('0.29').对象, '复习第 5 题木板 1 的摩擦力与压力之比', 'numberOf 比值 0.29');

/* --- trapOf 抽查 --- */
for (const q of ['合力', '二力平衡', '摩擦力', '惯性', '牛顿第一定律', '控制变量法', '同向', '平衡状态']) {
  ok(M.trapOf(q) !== null, `trapOf(${q}) 命中`);
}
eq(M.trapOf('合力'), M.trapOf('合力'), 'trapOf 稳定');

/* ═══════════ 板块 7 TRAPS 100 条全量 ═══════════ */

const trapQ = new Set();
for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  const tag = `TRAPS[${i}] ${String(t.q).slice(0, 20)}`;
  eq(Object.keys(t).sort().join(','), 'a,ok,q,why', `${tag} 字段集合`);
  ok(t.a === '对' || t.a === '错', `${tag} a 取值`);
  eq(t.ok, t.a === '对', `${tag} ok 一致`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${tag} why ≥6`);
  ok(!String(t.q).includes("'"), `${tag} 题干无单引号`);
  ok(!String(t.why).includes("'"), `${tag} why 无单引号`);
  ok(!String(t.q).includes('\\'), `${tag} 题干无反斜杠`);
  ok(!String(t.why).includes('\\'), `${tag} why 无反斜杠`);
  ok(typeof t.q === 'string' && t.q.replace(/\s/g, '').length > 0, `${tag} 题干有效`);
  ok(typeof t.why === 'string' && t.why.replace(/\s/g, '').length > 0, `${tag} why 有效`);
  const key = String(t.q).replace(/\s/g, '');
  ok(!trapQ.has(key), `${tag} 题干唯一`);
  trapQ.add(key);
  const r = M.trapOf(t.q);
  ok(r !== null, `${tag} 自命中`);
  if (r) eq(r.a, t.a, `${tag} 自命中 a 一致`);
}
eq(trapQ.size, 100, 'TRAPS 题干唯一 100 条');

const cnt = (list) => list.filter((t) => t.a === '对').length;
eq(cnt(M.TRAPS_INERTIA), 24, '惯性层对 24');
eq(M.TRAPS_INERTIA.length - cnt(M.TRAPS_INERTIA), 10, '惯性层错 10');
eq(cnt(M.TRAPS_FRICTION), 23, '摩擦层对 23');
eq(M.TRAPS_FRICTION.length - cnt(M.TRAPS_FRICTION), 10, '摩擦层错 10');
eq(cnt(M.TRAPS_RESULTANT), 23, '合力层对 23');
eq(M.TRAPS_RESULTANT.length - cnt(M.TRAPS_RESULTANT), 10, '合力层错 10');
eq(cnt(M.TRAPS), 70, 'TRAPS 对 70');
eq(M.TRAPS.length - cnt(M.TRAPS), 30, 'TRAPS 错 30');

const trapKey = new Set();
for (const t of M.TRAPS) trapKey.add(t.q.replace(/\s/g, ''));
eq(trapKey.size, M.TRAPS.length, 'TRAPS 题干跨组不重复');

/* ═══════════ 板块 8 汇总 ═══════════ */

const total = pass + fails.length;
if (fails.length) {
  console.log(`\n八下第八章 运动和力 测试层：${pass} / ${total} 通过，${fails.length} 失败\n`);
  for (const f of fails.slice(0, 40)) console.log('  ✗ ' + f);
  if (fails.length > 40) console.log(`  …… 另 ${fails.length - 40} 条`);
  process.exit(1);
} else {
  console.log(`八下第八章 运动和力 测试层：${pass} / ${total} 通过`);
  console.log('全部通过 ✔');
}
