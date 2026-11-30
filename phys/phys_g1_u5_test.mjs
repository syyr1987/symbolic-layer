import * as M from './phys_g1_u5.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非空数组）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';
const EXK = 'no,question,answer,keyPoint';
const TK = '术语,定义,要点,注意';
const NK = '对象,数值,含义,注意';
const TPK = 'q,a,why,ok';
const Q4K = '对象,依据,要点,注意';

const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  ok(r != null, `layerOf(${q}) 非空`);
  eq(r && r['层'], layer, `layerOf(${q}) 层名`);
  eq(keysOf(r), LFK, `layerOf(${q}) 字段集`);
  for (const k of kws) has(r && r['判据'], k, `layerOf(${q}) 判据含 ${k}`);
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) EMPTY 字段集`);
  has(r && r['说明'], hintSub, `layerOf(${q}) 说明含 ${hintSub}`);
};
const objOf = (name, fields, kws) => {
  const o = M[name];
  ok(o != null, `${name} 存在`);
  eq(keysOf(o), fields, `${name} 字段集`);
  const filled = (x) =>
    typeof x === 'string' ? x.length > 0 : Array.isArray(x) ? x.length > 0 : typeof x === 'number';
  for (const f of fields.split(',')) ok(filled(o && o[f]), `${name}.${f} 非空`);
  for (const [f, k] of kws) has(o && o[f], k, `${name}.${f} 含 ${k}`);
};
const fnObj = (fn, q, fields, kws) => {
  const r = M[fn](q);
  ok(r != null, `${fn}(${q}) 非空`);
  eq(keysOf(r), fields, `${fn}(${q}) 字段集`);
  for (const [f, k] of kws) has(r && r[f], k, `${fn}(${q}).${f} 含 ${k}`);
};
const fnEmpty = (fn, q, fields, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), fields + ',说明', `${fn}(${q}) EMPTY 字段集`);
  has(r && r['说明'], hintSub, `${fn}(${q}) 说明含 ${hintSub}`);
};
const fnNull = (fn) => {
  eq(M[fn](''), null, `${fn} 空串 null`);
  eq(M[fn](null), null, `${fn} null`);
  eq(M[fn](undefined), null, `${fn} undefined`);
  eq(M[fn]('   '), null, `${fn} 纯空白`);
};
const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} ${n} 题`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 字段集`);
    eq(e.no, i + 1, `${name}[${i}] 题号连续`);
    nonEmpty(e.question, `${name}[${i}] 题干非空`);
    nonEmpty(e.answer, `${name}[${i}] 答案非空`);
    nonEmpty(e.keyPoint, `${name}[${i}] 要点非空`);
    ok(/[。？]$/.test(e.question), `${name}[${i}] 题干带句末标点`);
  }
};

// ── 板块 0：导出清单与函数类型 ──────────────────────────────

const EXPECT_OBJ = [
  'Q4F', 'LFF', 'TF', 'NMF',
  'LAYERS',
  'UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO',
  'CURVILINEAR', 'VELOCITY_DIRECTION', 'TANGENT', 'CURVILINEAR_CONDITION', 'CURVILINEAR_VARIABLE',
  'WAX_EXPERIMENT', 'COORDINATE_SYSTEM', 'COMPOSITION_RESOLUTION', 'ELEVATOR_EXAMPLE', 'PROJECTILE_DEF',
  'EXP_IDEA', 'EXP_PLAN1', 'EXP_PLAN2', 'EXP_CASE1', 'EXP_CASE2', 'EXP_SENSOR',
  'HORIZONTAL_VELOCITY', 'VERTICAL_VELOCITY', 'RESULTANT_VELOCITY', 'EXAMPLE1',
  'HORIZONTAL_DISPLACEMENT', 'VERTICAL_DISPLACEMENT', 'TRAJECTORY', 'EXAMPLE2', 'OBLIQUE_PROJECTILE',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST',
  'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
];

const EXPECT_FN = [
  'curvilinearOf', 'velocityDirectionOf', 'tangentOf', 'curvilinearConditionOf', 'curvilinearVariableOf',
  'waxExperimentOf', 'coordinateSystemOf', 'compositionResolutionOf', 'elevatorExampleOf', 'projectileDefOf',
  'expIdeaOf', 'expPlan1Of', 'expPlan2Of', 'expCase1Of', 'expCase2Of', 'expSensorOf',
  'horizontalVelocityOf', 'verticalVelocityOf', 'resultantVelocityOf', 'example1Of',
  'horizontalDisplacementOf', 'verticalDisplacementOf', 'trajectoryOf', 'example2Of', 'obliqueProjectileOf',
  'crossLayerOf', 'layerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

eq(Object.keys(M).length, 82, '导出总数 82');
for (const k of EXPECT_OBJ) ok(M[k] !== undefined, `导出对象 ${k} 存在`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `导出函数 ${k} 类型`);

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

const COVER_FN = [
  M.curvilinearOf, M.velocityDirectionOf, M.tangentOf, M.curvilinearConditionOf, M.curvilinearVariableOf,
  M.waxExperimentOf, M.coordinateSystemOf, M.compositionResolutionOf, M.elevatorExampleOf, M.projectileDefOf,
  M.expIdeaOf, M.expPlan1Of, M.expPlan2Of, M.expCase1Of, M.expCase2Of, M.expSensorOf,
  M.horizontalVelocityOf, M.verticalVelocityOf, M.resultantVelocityOf, M.example1Of,
  M.horizontalDisplacementOf, M.verticalDisplacementOf, M.trajectoryOf, M.example2Of, M.obliqueProjectileOf,
  M.crossLayerOf, M.layerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER_FN.length, 31, '函数覆盖率锚点 31 个');
for (const f of COVER_FN) eq(typeof f, 'function', '函数覆盖率锚点类型');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.LAYERS,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.CURVILINEAR, M.VELOCITY_DIRECTION, M.TANGENT, M.CURVILINEAR_CONDITION, M.CURVILINEAR_VARIABLE,
  M.WAX_EXPERIMENT, M.COORDINATE_SYSTEM, M.COMPOSITION_RESOLUTION, M.ELEVATOR_EXAMPLE, M.PROJECTILE_DEF,
  M.EXP_IDEA, M.EXP_PLAN1, M.EXP_PLAN2, M.EXP_CASE1, M.EXP_CASE2, M.EXP_SENSOR,
  M.HORIZONTAL_VELOCITY, M.VERTICAL_VELOCITY, M.RESULTANT_VELOCITY, M.EXAMPLE1,
  M.HORIZONTAL_DISPLACEMENT, M.VERTICAL_DISPLACEMENT, M.TRAJECTORY, M.EXAMPLE2, M.OBLIQUE_PROJECTILE,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
];
eq(COVER_OBJ.length, 51, '对象覆盖率锚点 51 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ── 板块 1：章扉页与骨架 ────────────────────────────────────

eq(M.LAYERS.length, 3, 'LAYERS 三层');
for (const l of M.LAYERS) eq(keysOf(l), LFK, 'LAYERS 元素字段集');
eq(M.LAYERS[0]['层'], '方向层', 'LAYERS[0] 层名');
eq(M.LAYERS[1]['层'], '分解层', 'LAYERS[1] 层名');
eq(M.LAYERS[2]['层'], '规律层', 'LAYERS[2] 层名');
has(M.LAYERS[0]['核心问题'], '为什么是曲线', 'LAYERS[0] 核心问题');
has(M.LAYERS[1]['核心问题'], '能不能拆成两个方向的直线运动', 'LAYERS[1] 核心问题');
has(M.LAYERS[2]['核心问题'], '速度和位移随时间怎么变', 'LAYERS[2] 核心问题');
for (const k of ['曲线运动', '切线', '割线', '合力', '不在同一直线', '变速运动']) has(M.LAYERS[0]['判据'], k, `LAYERS[0] 判据含 ${k}`);
for (const k of ['分运动', '合运动', '运动的合成', '运动的分解', '蜡块', '平面直角坐标系', '抛体运动', '平抛运动', '频闪照相', '复写纸', '自由落体']) has(M.LAYERS[1]['判据'], k, `LAYERS[1] 判据含 ${k}`);
for (const k of ['平抛运动的速度', '平抛运动的位移', '轨迹方程', '抛物线', '斜抛', 'vx=v0', 'vy=gt']) has(M.LAYERS[2]['判据'], k, `LAYERS[2] 判据含 ${k}`);
has(M.LAYERS[0]['边界'], '不做运动的分解', 'LAYERS[0] 边界');
has(M.LAYERS[1]['边界'], '不给出平抛运动的定量公式', 'LAYERS[1] 边界');
has(M.LAYERS[2]['边界'], '空气阻力', 'LAYERS[2] 边界');

eq(keysOf(M.UNIT_OPENING), '章号,章名,书页,节数,引文,引文作者,开篇情境,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章号'], '第五章', 'UNIT_OPENING 章号');
eq(M.UNIT_OPENING['章名'], '抛体运动', 'UNIT_OPENING 章名');
eq(M.UNIT_OPENING['书页'], '1-22', 'UNIT_OPENING 书页');
eq(M.UNIT_OPENING['节数'], 4, 'UNIT_OPENING 节数');
has(M.UNIT_OPENING['引文'], '力学是关于运动的科学', 'UNIT_OPENING 引文');
eq(M.UNIT_OPENING['引文作者'], '基尔霍夫', 'UNIT_OPENING 引文作者');
has(M.UNIT_OPENING['开篇情境'], '篮球沿着一条优美的弧线进入篮筐', 'UNIT_OPENING 开篇情境');
has(M.UNIT_OPENING['核心问题'], '把曲线运动分解为两个方向的分运动', 'UNIT_OPENING 核心问题');
has(M.UNIT_OPENING['学习路径'], '5.4', 'UNIT_OPENING 学习路径');

eq(keysOf(M.UNIT_SKELETON), '三层划分,合并依据,单一判据,节次归属,边界', 'UNIT_SKELETON 字段集');
has(M.UNIT_SKELETON['三层划分'], '方向层（5.1）', 'UNIT_SKELETON 三层划分');
has(M.UNIT_SKELETON['合并依据'], '5.2 与 5.3 合并', 'UNIT_SKELETON 合并依据');
has(M.UNIT_SKELETON['合并依据'], '把复杂的曲线运动分解为不同方向上两个相对简单的直线运动', 'UNIT_SKELETON 合并依据原文');
has(M.UNIT_SKELETON['单一判据'], '三问', 'UNIT_SKELETON 单一判据');
has(M.UNIT_SKELETON['单一判据'], 'vx = v0', 'UNIT_SKELETON 单一判据公式');
has(M.UNIT_SKELETON['节次归属'], '5.3 → 分解层', 'UNIT_SKELETON 节次归属');
has(M.UNIT_SKELETON['边界'], '圆周运动（第六章）不在本章范围', 'UNIT_SKELETON 边界');

eq(keysOf(M.CONCEPT_MAP), '中心概念,上游,下游,关键量', 'CONCEPT_MAP 字段集');
has(M.CONCEPT_MAP['中心概念'], '抛体运动', 'CONCEPT_MAP 中心概念');
has(M.CONCEPT_MAP['上游'], '牛顿第二定律', 'CONCEPT_MAP 上游');
has(M.CONCEPT_MAP['下游'], '第六章圆周运动', 'CONCEPT_MAP 下游');
has(M.CONCEPT_MAP['关键量'], '初速度 v0', 'CONCEPT_MAP 关键量');

eq(keysOf(M.S1_INTRO), '节号,节名,书页,核心问题,观察实验,演示实验,做一做,注意', 'S1_INTRO 字段集');
eq(M.S1_INTRO['节号'], '5.1', 'S1_INTRO 节号');
eq(M.S1_INTRO['节名'], '曲线运动', 'S1_INTRO 节名');
eq(M.S1_INTRO['书页'], '1-5', 'S1_INTRO 书页');
has(M.S1_INTRO['核心问题'], '速度方向', 'S1_INTRO 核心问题');
has(M.S1_INTRO['观察实验'], '红色印泥', 'S1_INTRO 观察实验');
has(M.S1_INTRO['做一做'], '飞镖', 'S1_INTRO 做一做');

eq(keysOf(M.S2_INTRO), '节号,节名,书页,核心问题,情境,观察实验,思考与讨论,注意', 'S2_INTRO 字段集');
eq(M.S2_INTRO['节号'], '5.2', 'S2_INTRO 节号');
eq(M.S2_INTRO['节名'], '运动的合成与分解', 'S2_INTRO 节名');
eq(M.S2_INTRO['书页'], '6-9', 'S2_INTRO 书页');
has(M.S2_INTRO['情境'], '游向对岸', 'S2_INTRO 情境');
has(M.S2_INTRO['思考与讨论'], '匀加速', 'S2_INTRO 思考与讨论');

eq(keysOf(M.S3_INTRO), '节号,节名,书页,核心问题,实验思路,方案一,方案二,参考案例,拓展学习,注意', 'S3_INTRO 字段集');
eq(M.S3_INTRO['节号'], '5.3', 'S3_INTRO 节号');
eq(M.S3_INTRO['节名'], '实验：探究平抛运动的特点', 'S3_INTRO 节名');
eq(M.S3_INTRO['书页'], '10-13', 'S3_INTRO 书页');
has(M.S3_INTRO['方案一'], '频闪', 'S3_INTRO 方案一');
has(M.S3_INTRO['拓展学习'], '传感器', 'S3_INTRO 拓展学习');

eq(keysOf(M.S4_INTRO), '节号,节名,书页,核心问题,问题情境,研究方法,做一做,思考与讨论,注意', 'S4_INTRO 字段集');
eq(M.S4_INTRO['节号'], '5.4', 'S4_INTRO 节号');
eq(M.S4_INTRO['节名'], '抛体运动的规律', 'S4_INTRO 节名');
eq(M.S4_INTRO['书页'], '14-18', 'S4_INTRO 书页');
has(M.S4_INTRO['问题情境'], '排球', 'S4_INTRO 问题情境');
has(M.S4_INTRO['做一做'], '抛物线', 'S4_INTRO 做一做');

// ── 板块 2：方向层 ──────────────────────────────────────────

objOf('CURVILINEAR', Q4K, [
  ['对象', '曲线运动'],
  ['依据', '轨迹是曲线的运动称为曲线运动'],
  ['要点', '只看轨迹是不是曲线'],
  ['注意', '按轨迹形状分类'],
]);
objOf('VELOCITY_DIRECTION', Q4K, [
  ['对象', '曲线运动的速度方向'],
  ['依据', '沿曲线在这一点的切线方向'],
  ['要点', '速度的方向在不断变化'],
  ['注意', '切线有两个指向'],
]);
objOf('TANGENT', Q4K, [
  ['对象', '曲线的切线'],
  ['依据', '割线'],
  ['要点', '切线是割线的极限位置'],
  ['注意', '一般曲线的切线不能这样判断'],
]);
objOf('CURVILINEAR_CONDITION', Q4K, [
  ['对象', '物体做曲线运动的条件'],
  ['依据', '不在同一直线上'],
  ['要点', '合力一定不为 0'],
  ['注意', '不是「合力不为零」'],
]);
objOf('CURVILINEAR_VARIABLE', Q4K, [
  ['对象', '曲线运动是变速运动'],
  ['依据', '速度是矢量'],
  ['要点', '与速度大小是否变化无关'],
  ['注意', '匀速圆周运动'],
]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 5);
has(M.S1_EXERCISES[0].question, '跳水', 'S1 第 1 题题干');
has(M.S1_EXERCISES[1].question, '地形', 'S1 第 2 题题干');
has(M.S1_EXERCISES[2].question, '圆形广场', 'S1 第 3 题题干');
has(M.S1_EXERCISES[2].answer, '30°', 'S1 第 3 题答案含 30°');
has(M.S1_EXERCISES[3].question, '圆周运动', 'S1 第 4 题题干');
has(M.S1_EXERCISES[4].question, '光滑', 'S1 第 5 题题干');

// ── 板块 3：分解层 ──────────────────────────────────────────

objOf('WAX_EXPERIMENT', Q4K, [
  ['对象', '蜡块实验'],
  ['依据', '长约 1 m 的玻璃管'],
  ['要点', '过原点的直线'],
  ['注意', '蜡的密度略小于水'],
]);
objOf('COORDINATE_SYSTEM', Q4K, [
  ['对象', '平面直角坐标系'],
  ['依据', '研究物体在平面内的运动'],
  ['要点', '定量研究轨迹'],
  ['注意', '原点应选在蜡块开始匀速运动的位置'],
]);
objOf('COMPOSITION_RESOLUTION', Q4K, [
  ['对象', '运动的合成与分解'],
  ['依据', '分运动'],
  ['要点', '遵从矢量运算法则'],
  ['注意', '等时性'],
]);
objOf('ELEVATOR_EXAMPLE', Q4K, [
  ['对象', '自动扶梯'],
  ['依据', '0.15 m'],
  ['要点', '0.38 m/s'],
  ['注意', '不能直接比较合速度'],
]);
objOf('PROJECTILE_DEF', Q4K, [
  ['对象', '抛体运动'],
  ['依据', '只受重力的作用'],
  ['要点', '两条'],
  ['注意', '初速度为零'],
]);
objOf('EXP_IDEA', Q4K, [
  ['对象', '实验思路'],
  ['依据', '分解为不同方向上两个相对简单的直线运动'],
  ['要点', '水平方向的分运动和竖直方向的分运动'],
  ['注意', '位移和速度哪个更方便测量'],
]);
objOf('EXP_PLAN1', Q4K, [
  ['对象', '方案一'],
  ['依据', '相等时间间隔'],
  ['要点', '频闪周期'],
  ['注意', '不需要另外测时间'],
]);
objOf('EXP_PLAN2', Q4K, [
  ['对象', '方案二'],
  ['依据', '先研究其中一个方向'],
  ['要点', '先研究物体在竖直方向的运动'],
  ['注意', '必须先能描绘出平抛运动的轨迹'],
]);
objOf('EXP_CASE1', Q4K, [
  ['对象', '参考案例步骤 1'],
  ['依据', '弹性金属片'],
  ['要点', '两球同时落地'],
  ['注意', '小锤击打力度改变的是 A 球的水平初速度'],
]);
objOf('EXP_CASE2', Q4K, [
  ['对象', '参考案例步骤 2'],
  ['依据', '斜槽 M 末端水平'],
  ['依据', '复写纸'],
  ['注意', '倾斜挡板'],
]);
objOf('EXP_SENSOR', Q4K, [
  ['对象', '传感器'],
  ['依据', '超声波脉冲和红外线脉冲'],
  ['要点', 'B1、B2'],
  ['注意', '已知两边和第三边'],
]);

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 5);
has(M.S2_EXERCISES[0].answer, '400√3', 'S2 第 1 题答案含 400√3');
has(M.S2_EXERCISES[1].answer, '√41', 'S2 第 2 题答案含 √41');
has(M.S2_EXERCISES[2].answer, '偏西', 'S2 第 3 题答案含 偏西');
has(M.S2_EXERCISES[3].answer, '(64 cm, 40 cm)', 'S2 第 4 题答案含 (64 cm, 40 cm)');
has(M.S2_EXERCISES[4].answer, '100 s', 'S2 第 5 题答案含 100 s');

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 4);
has(M.S3_EXERCISES[0].answer, '器材', 'S3 第 1 题答案含 器材');
has(M.S3_EXERCISES[2].answer, '10 帧', 'S3 第 3 题答案含 10 帧');
has(M.S3_EXERCISES[3].answer, 'x ∝ y²', 'S3 第 4 题答案含 x ∝ y²');

// ── 板块 4：规律层 ──────────────────────────────────────────

objOf('HORIZONTAL_VELOCITY', Q4K, [
  ['对象', '平抛运动的水平分速度'],
  ['依据', '加速度是 0'],
  ['要点', '匀速直线运动'],
  ['注意', '空气阻力'],
]);
objOf('VERTICAL_VELOCITY', Q4K, [
  ['对象', '平抛运动的竖直分速度'],
  ['依据', 'mg = ma'],
  ['要点', 'vy = gt'],
  ['注意', '斜抛'],
]);
objOf('RESULTANT_VELOCITY', Q4K, [
  ['对象', '平抛运动的合速度'],
  ['依据', '勾股定理'],
  ['要点', '越来越接近竖直向下的方向'],
  ['注意', '不是与竖直方向的夹角'],
]);
objOf('EXAMPLE1', Q4K, [
  ['对象', '例题 1'],
  ['依据', '10 m/s'],
  ['要点', '14.1 m/s'],
  ['注意', 'vy² − 0 = 2gh'],
]);
objOf('HORIZONTAL_DISPLACEMENT', Q4K, [
  ['对象', '平抛运动的水平位移'],
  ['依据', 'x = v0 t'],
  ['要点', '与时间成正比'],
  ['注意', 't = √(2h/g)'],
]);
objOf('VERTICAL_DISPLACEMENT', Q4K, [
  ['对象', '平抛运动的竖直位移'],
  ['依据', 'y = ½gt²'],
  ['要点', '与时间的平方成正比'],
  ['注意', '斜抛'],
]);
objOf('TRAJECTORY', Q4K, [
  ['对象', '平抛运动的轨迹方程'],
  ['依据', 'y = g x² / (2v0²)'],
  ['要点', '抛物线'],
  ['注意', '不出现质量 m 和时间 t'],
]);
objOf('EXAMPLE2', Q4K, [
  ['对象', '例题 2'],
  ['依据', '2 m/s'],
  ['要点', '2 s'],
  ['注意', '始终在无人机正下方'],
]);
objOf('OBLIQUE_PROJECTILE', Q4K, [
  ['对象', '斜抛'],
  ['依据', 'v0 cos θ'],
  ['要点', '竖直方向有初速度'],
  ['注意', '不能直接套 y = ½gt²'],
]);

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 4);
has(M.S4_EXERCISES[0].question, '瞬时速度的方向', 'S4 第 1 题题干');
has(M.S4_EXERCISES[1].question, '刻度尺', 'S4 第 2 题题干');
has(M.S4_EXERCISES[2].answer, '超速', 'S4 第 3 题答案含 超速');
has(M.S4_EXERCISES[3].answer, '直线', 'S4 第 4 题答案含 直线');

objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层'],
  ['依据', '5.1'],
  ['要点', '方向层'],
  ['注意', '规律层'],
]);

eq(keysOf(M.CHAPTER_SUMMARY), '章名,三层,核心结论,关键量,易错点,习题统计,注意', 'CHAPTER_SUMMARY 字段集');
eq(M.CHAPTER_SUMMARY['章名'], '抛体运动', 'CHAPTER_SUMMARY 章名');
has(M.CHAPTER_SUMMARY['三层'], '方向层', 'CHAPTER_SUMMARY 三层');
arr(M.CHAPTER_SUMMARY['核心结论'], 'CHAPTER_SUMMARY 核心结论数组');
arr(M.CHAPTER_SUMMARY['关键量'], 'CHAPTER_SUMMARY 关键量数组');
arr(M.CHAPTER_SUMMARY['易错点'], 'CHAPTER_SUMMARY 易错点数组');
has(M.CHAPTER_SUMMARY['习题统计'], '31', 'CHAPTER_SUMMARY 习题统计');

// ── 板块 5：复习题、术语、数值 ──────────────────────────────

checkEx(M.REVIEW_A, 'REVIEW_A', 7);
has(M.REVIEW_A[0].question, '中国象棋', 'A1 题干');
has(M.REVIEW_A[0].answer, '3√5', 'A1 答案含 3√5');
has(M.REVIEW_A[1].question, '虚线', 'A2 题干');
has(M.REVIEW_A[1].answer, '沿虚线 a', 'A2 答案');
has(M.REVIEW_A[2].answer, '414', 'A3 答案含 414');
has(M.REVIEW_A[3].answer, '0.32', 'A4 答案含 0.32');
has(M.REVIEW_A[4].answer, '5:3:1', 'A5 答案含 5:3:1');
has(M.REVIEW_A[5].answer, '√37', 'A6 答案含 √37');
has(M.REVIEW_A[6].answer, '10√3', 'A7 答案含 10√3');

checkEx(M.REVIEW_B, 'REVIEW_B', 6);
has(M.REVIEW_B[0].answer, '9.8 m/s', 'B1 答案含 9.8 m/s');
has(M.REVIEW_B[0].answer, '2.45 m', 'B1 答案含 2.45 m');
has(M.REVIEW_B[1].answer, 'πd²/4', 'B2 答案含 πd²/4');
has(M.REVIEW_B[2].answer, '1/(2tan θ)', 'B3 答案含 1/(2tan θ)');
has(M.REVIEW_B[3].answer, '√7', 'B4 答案含 √7');
has(M.REVIEW_B[4].answer, '√3mv/F', 'B5 答案含 √3mv/F');
has(M.REVIEW_B[5].answer, '2.25 m', 'B6 答案含 2.25 m');

eq(M.TERM_LIST.length, 15, 'TERM_LIST 15 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  for (const f of ['术语', '定义', '要点', '注意']) nonEmpty(t[f], `TERM_LIST[${i}].${f}`);
  if (i > 0) ok(M.TERM_LIST[i - 1]['术语'].length >= t['术语'].length, `TERM_LIST[${i}] 长度降序`);
}
eq(M.TERM_LIST[0]['术语'], '平抛运动的速度', 'TERM_LIST 首项最长');
eq(M.TERM_LIST[14]['术语'], '斜抛', 'TERM_LIST 末项 2 字');
has(M.TERM_LIST[13]['定义'], '割线', 'TERM 割线定义含 割线');
has(M.TERM_LIST[5]['定义'], '只受重力', 'TERM 抛体运动定义含 只受重力');

eq(M.NUM_LIST.length, 50, 'NUM_LIST 50 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  for (const f of ['对象', '数值', '含义', '注意']) nonEmpty(n[f], `NUM_LIST[${i}].${f}`);
  ok(!/^\d/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}
has(M.NUM_LIST[0]['数值'], '2 min', 'NUM_LIST 首条 2 min');
has(M.NUM_LIST[49]['数值'], '2 cm', 'NUM_LIST 末条 2 cm');

// ── 板块 6：查询函数 ────────────────────────────────────────

for (const fn of EXPECT_FN) fnNull(fn);

fnObj('curvilinearOf', '曲线运动', Q4K, [['依据', '轨迹是曲线的运动称为曲线运动']]);
fnEmpty('curvilinearOf', 'XYZQQQ', Q4K, '可问曲线运动的定义');
fnObj('velocityDirectionOf', '速度方向', Q4K, [['依据', '切线方向']]);
fnEmpty('velocityDirectionOf', 'XYZQQQ', Q4K, '可问曲线运动的速度方向');
fnObj('tangentOf', '曲线的切线', Q4K, [['依据', '割线']]);
fnEmpty('tangentOf', 'XYZQQQ', Q4K, '可问曲线的切线');
fnObj('curvilinearConditionOf', '不在同一直线', Q4K, [['依据', '不在同一直线上']]);
fnEmpty('curvilinearConditionOf', 'XYZQQQ', Q4K, '可问物体在什么条件下做曲线运动');
fnObj('curvilinearVariableOf', '变速运动', Q4K, [['要点', '速度矢量就变化']]);
fnEmpty('curvilinearVariableOf', 'XYZQQQ', Q4K, '可问曲线运动为什么是变速运动');
fnObj('waxExperimentOf', '蜡块', Q4K, [['依据', '玻璃管']]);
fnEmpty('waxExperimentOf', 'XYZQQQ', Q4K, '可问蜡块实验');
fnObj('coordinateSystemOf', '平面直角坐标系', Q4K, [['要点', '定量研究轨迹']]);
fnEmpty('coordinateSystemOf', 'XYZQQQ', Q4K, '可问研究平面运动为什么选平面直角坐标系');
fnObj('compositionResolutionOf', '分运动', Q4K, [['依据', '运动的合成']]);
fnEmpty('compositionResolutionOf', 'XYZQQQ', Q4K, '可问分运动');
fnObj('elevatorExampleOf', '自动扶梯', Q4K, [['要点', '0.38 m/s']]);
fnEmpty('elevatorExampleOf', 'XYZQQQ', Q4K, '可问自动扶梯与步行楼梯的例题');
fnObj('projectileDefOf', '抛体运动', Q4K, [['依据', '抛体运动']]);
fnEmpty('projectileDefOf', 'XYZQQQ', Q4K, '可问抛体运动与平抛运动的定义');
fnObj('expIdeaOf', '实验思路', Q4K, [['依据', '分解为不同方向上两个相对简单的直线运动']]);
fnEmpty('expIdeaOf', 'XYZQQQ', Q4K, '可问探究平抛运动特点的实验思路');
fnObj('expPlan1Of', '方案一', Q4K, [['依据', '频闪照相']]);
fnEmpty('expPlan1Of', 'XYZQQQ', Q4K, '可问方案一');
fnObj('expPlan2Of', '方案二', Q4K, [['依据', '先研究其中一个方向']]);
fnEmpty('expPlan2Of', 'XYZQQQ', Q4K, '可问方案二');
fnObj('expCase1Of', '弹性金属片', Q4K, [['要点', '同时落地']]);
fnEmpty('expCase1Of', 'XYZQQQ', Q4K, '可问参考案例步骤 1');
fnObj('expCase2Of', '斜槽', Q4K, [['依据', '斜槽 M 末端水平']]);
fnEmpty('expCase2Of', 'XYZQQQ', Q4K, '可问参考案例步骤 2');
fnObj('expSensorOf', '传感器', Q4K, [['依据', '超声波脉冲']]);
fnEmpty('expSensorOf', 'XYZQQQ', Q4K, '可问用传感器和计算机描绘平抛轨迹的原理');
fnObj('horizontalVelocityOf', '水平分速度', Q4K, [['要点', '匀速直线运动']]);
fnEmpty('horizontalVelocityOf', 'XYZQQQ', Q4K, '可问平抛运动水平方向的分速度');
fnObj('verticalVelocityOf', '竖直分速度', Q4K, [['要点', 'vy = gt']]);
fnEmpty('verticalVelocityOf', 'XYZQQQ', Q4K, '可问平抛运动竖直方向的分速度');
fnObj('resultantVelocityOf', '合速度', Q4K, [['依据', '勾股定理']]);
fnEmpty('resultantVelocityOf', 'XYZQQQ', Q4K, '可问平抛运动合速度的大小和方向');
fnObj('example1Of', '例题1', Q4K, [['要点', '14.1 m/s']]);
fnEmpty('example1Of', 'XYZQQQ', Q4K, '可问例题 1');
fnObj('horizontalDisplacementOf', '水平位移', Q4K, [['依据', 'x = v0 t']]);
fnEmpty('horizontalDisplacementOf', 'XYZQQQ', Q4K, '可问平抛运动水平方向的位移');
fnObj('verticalDisplacementOf', '竖直位移', Q4K, [['依据', 'y = ½gt²']]);
fnEmpty('verticalDisplacementOf', 'XYZQQQ', Q4K, '可问平抛运动竖直方向的位移');
fnObj('trajectoryOf', '轨迹方程', Q4K, [['要点', '抛物线']]);
fnEmpty('trajectoryOf', 'XYZQQQ', Q4K, '可问平抛运动的轨迹方程');
fnObj('example2Of', '例题2', Q4K, [['要点', '2 s']]);
fnEmpty('example2Of', 'XYZQQQ', Q4K, '可问例题 2');
fnObj('obliqueProjectileOf', '斜抛', Q4K, [['依据', 'v0 cos θ']]);
fnEmpty('obliqueProjectileOf', 'XYZQQQ', Q4K, '可问斜抛运动的受力与分速度');
fnObj('crossLayerOf', '三层', Q4K, [['对象', '三层']]);
fnEmpty('crossLayerOf', 'XYZQQQ', Q4K, '可问三层怎么贯通');

lf('曲线运动', '方向层', ['曲线运动']);
lf('切线', '方向层', ['切线']);
lf('不在同一直线', '方向层', ['不在同一直线']);
lf('变速运动', '方向层', ['变速运动']);
lf('分运动', '分解层', ['分运动']);
lf('平抛运动', '分解层', ['平抛运动']);
lf('频闪照相', '分解层', ['频闪照相']);
lf('平抛运动的速度', '规律层', ['平抛运动的速度']);
lf('轨迹方程', '规律层', ['轨迹方程']);
lf('斜抛', '规律层', ['斜抛']);
lfe('XYZQQQ', '可问曲线运动');

eq(M.exerciseOf('5.1-1'), M.S1_EXERCISES[0], 'exerciseOf 5.1-1');
eq(M.exerciseOf('5.1-5'), M.S1_EXERCISES[4], 'exerciseOf 5.1-5');
eq(M.exerciseOf('5.2-3'), M.S2_EXERCISES[2], 'exerciseOf 5.2-3');
eq(M.exerciseOf('5.3-2'), M.S3_EXERCISES[1], 'exerciseOf 5.3-2');
eq(M.exerciseOf('5.4-4'), M.S4_EXERCISES[3], 'exerciseOf 5.4-4');
eq(M.exerciseOf('复习A-7'), M.REVIEW_A[6], 'exerciseOf 复习A-7');
eq(M.exerciseOf('复习B-1'), M.REVIEW_B[0], 'exerciseOf 复习B-1');
eq(M.exerciseOf('5.1').no, 1, 'exerciseOf 5.1 走关键词分支命中第 1 题');
eq(keysOf(M.exerciseOf('5.1-9')), EXK + ',说明', 'exerciseOf 5.1-9 EMPTY');
eq(M.exerciseOf('蜡块'), M.S2_EXERCISES[3], 'exerciseOf 关键词 蜡块');
eq(M.exerciseOf('象棋'), M.REVIEW_A[0], 'exerciseOf 关键词 象棋');
eq(M.exerciseOf('轰炸机'), M.REVIEW_B[2], 'exerciseOf 关键词 轰炸机');
eq(keysOf(M.exerciseOf('XYZQQQ')), EXK + ',说明', 'exerciseOf 未命中 EMPTY');

for (const t of M.TERM_LIST) eq(M.termOf(t['术语']), t, `termOf 全量 ${t['术语']}`);
eq(M.termOf('轨迹方')['术语'], '轨迹方程', 'termOf 二级命中');
eq(M.termOf('平抛运动的轨迹是一条抛物线')['术语'], '平抛运动', 'termOf 三级命中');
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');

for (const n of M.NUM_LIST) eq(M.numberOf(n['对象']), n, `numberOf 全量 ${n['对象']}`);
eq(M.numberOf('2min')['数值'], '2 min', 'numberOf 数值精确 2min');
eq(M.numberOf('60km/h')['数值'], '60 km/h', 'numberOf 数值精确 60km/h');
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');

for (const t of M.TRAPS) eq(M.trapOf(t.q), t, `trapOf 全量 ${t.q}`);
eq(M.trapOf('平抛运动的落地时间只由抛出高度决定')['ok'], true, 'trapOf 二级命中');
eq(M.trapOf('判断：平抛运动的落地时间只由抛出高度决定。')['ok'], true, 'trapOf 三级命中');
eq(M.trapOf('XYZQQQ'), null, 'trapOf 未命中 null');

// ── 板块 7：判断题全量校验 ──────────────────────────────────

const checkTrap = (t, name, i) => {
  eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
  ok(t.a === '对' || t.a === '错', `${name}[${i}] a 值`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${name}[${i}] why 长度`);
  eq(t.ok, t.a === '对', `${name}[${i}] ok 与 a 一致`);
  ok(/[。？]$/.test(t.q), `${name}[${i}] 题干带句末标点`);
  ok(!t.q.includes("'") && !t.q.includes('\\'), `${name}[${i}] 题干无引号反斜杠`);
  ok(!t.why.includes("'") && !t.why.includes('\\'), `${name}[${i}] why 无引号反斜杠`);
};

eq(M.TRAPS_PROP.length, 30, 'TRAPS_PROP 30 条');
eq(M.TRAPS_INTER.length, 30, 'TRAPS_INTER 30 条');
eq(M.TRAPS_COMP.length, 40, 'TRAPS_COMP 40 条');
eq(M.TRAPS.length, 100, 'TRAPS 100 条');

for (let i = 0; i < M.TRAPS_PROP.length; i++) checkTrap(M.TRAPS_PROP[i], 'TRAPS_PROP', i);
for (let i = 0; i < M.TRAPS_INTER.length; i++) checkTrap(M.TRAPS_INTER[i], 'TRAPS_INTER', i);
for (let i = 0; i < M.TRAPS_COMP.length; i++) checkTrap(M.TRAPS_COMP[i], 'TRAPS_COMP', i);

const countOf = (L) => [L.filter((t) => t.a === '对').length, L.filter((t) => t.a === '错').length];
eq(countOf(M.TRAPS_PROP).join(','), '21,9', 'TRAPS_PROP 对 21 错 9');
eq(countOf(M.TRAPS_INTER).join(','), '21,9', 'TRAPS_INTER 对 21 错 9');
eq(countOf(M.TRAPS_COMP).join(','), '28,12', 'TRAPS_COMP 对 28 错 12');
eq(countOf(M.TRAPS).join(','), '70,30', 'TRAPS 合计 对 70 错 30');

const seen = new Set();
for (const t of M.TRAPS) {
  const key = t.q.replace(/\s/g, '');
  ok(!seen.has(key), `TRAPS 题干唯一 ${t.q}`);
  seen.add(key);
}
eq(seen.size, 100, 'TRAPS 题干去重后 100 条');

for (const t of M.TRAPS) {
  const r = M.trapOf(t.q);
  ok(r != null && r.q === t.q, `TRAPS 自命中 ${t.q}`);
}

// ── 板块 8：汇总 ────────────────────────────────────────────

console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log('FAIL:');
  fails.slice(0, 40).forEach((f) => console.log(' -', f));
  process.exit(1);
}
console.log('全部通过 ✔');
