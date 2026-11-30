import * as M from './phys_g1_u6.mjs';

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
  'CIRCULAR_MOTION', 'UNIFORM_CIRCULAR', 'LINEAR_VELOCITY', 'ANGULAR_VELOCITY', 'PERIOD_ROTATION', 'V_OMEGA_R', 'EXAMPLE_61',
  'CENTRIPETAL_FORCE', 'CENTRIPETAL_SOURCE', 'FEEL_CENTRIPETAL', 'EXPERIMENT_CENTRIPETAL', 'FN_FORMULA',
  'VARIABLE_CIRCULAR', 'GENERAL_CURVE', 'CENTRIPETAL_ACCELERATION', 'AN_DERIVE', 'EXAMPLE_63',
  'TRAIN_TURN', 'ARCH_BRIDGE', 'WEIGHTLESS_SPACECRAFT', 'CENTRIFUGAL_MOTION', 'CENTRIFUGAL_APPLICATION', 'CENTRIFUGAL_HARM',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST',
  'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
];

const EXPECT_FN = [
  'circularMotionOf', 'uniformCircularOf', 'linearVelocityOf', 'angularVelocityOf', 'periodRotationOf', 'vOmegaROf', 'example61Of',
  'centripetalForceOf', 'centripetalSourceOf', 'feelCentripetalOf', 'experimentCentripetalOf', 'fnFormulaOf',
  'variableCircularOf', 'generalCurveOf', 'centripetalAccelerationOf', 'anDeriveOf', 'example63Of',
  'trainTurnOf', 'archBridgeOf', 'weightlessSpacecraftOf', 'centrifugalMotionOf', 'centrifugalApplicationOf', 'centrifugalHarmOf',
  'crossLayerOf', 'layerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

eq(EXPECT_OBJ.length, 49, 'EXPECT_OBJ 49 个');
eq(EXPECT_FN.length, 29, 'EXPECT_FN 29 个');
eq(Object.keys(M).length, 78, '导出总数 78');
for (const k of EXPECT_OBJ) ok(M[k] !== undefined, `导出对象 ${k} 存在`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `导出函数 ${k} 类型`);

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

const COVER_FN = [
  M.circularMotionOf, M.uniformCircularOf, M.linearVelocityOf, M.angularVelocityOf, M.periodRotationOf, M.vOmegaROf, M.example61Of,
  M.centripetalForceOf, M.centripetalSourceOf, M.feelCentripetalOf, M.experimentCentripetalOf, M.fnFormulaOf,
  M.variableCircularOf, M.generalCurveOf, M.centripetalAccelerationOf, M.anDeriveOf, M.example63Of,
  M.trainTurnOf, M.archBridgeOf, M.weightlessSpacecraftOf, M.centrifugalMotionOf, M.centrifugalApplicationOf, M.centrifugalHarmOf,
  M.crossLayerOf, M.layerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER_FN.length, 29, '函数覆盖率锚点 29 个');
for (const f of COVER_FN) eq(typeof f, 'function', '函数覆盖率锚点类型');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.LAYERS,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.CIRCULAR_MOTION, M.UNIFORM_CIRCULAR, M.LINEAR_VELOCITY, M.ANGULAR_VELOCITY, M.PERIOD_ROTATION, M.V_OMEGA_R, M.EXAMPLE_61,
  M.CENTRIPETAL_FORCE, M.CENTRIPETAL_SOURCE, M.FEEL_CENTRIPETAL, M.EXPERIMENT_CENTRIPETAL, M.FN_FORMULA,
  M.VARIABLE_CIRCULAR, M.GENERAL_CURVE, M.CENTRIPETAL_ACCELERATION, M.AN_DERIVE, M.EXAMPLE_63,
  M.TRAIN_TURN, M.ARCH_BRIDGE, M.WEIGHTLESS_SPACECRAFT, M.CENTRIFUGAL_MOTION, M.CENTRIFUGAL_APPLICATION, M.CENTRIFUGAL_HARM,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
];
eq(COVER_OBJ.length, 49, '对象覆盖率锚点 49 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ── 板块 1：章扉页与骨架 ────────────────────────────────────

eq(M.LAYERS.length, 3, 'LAYERS 三层');
for (const l of M.LAYERS) eq(keysOf(l), LFK, 'LAYERS 元素字段集');
eq(M.LAYERS[0]['层'], '描述层', 'LAYERS[0] 层名');
eq(M.LAYERS[1]['层'], '力学层', 'LAYERS[1] 层名');
eq(M.LAYERS[2]['层'], '应用层', 'LAYERS[2] 层名');
has(M.LAYERS[0]['核心问题'], '有多快', 'LAYERS[0] 核心问题');
has(M.LAYERS[1]['核心问题'], '需要多大的力', 'LAYERS[1] 核心问题');
has(M.LAYERS[2]['核心问题'], '力不够', 'LAYERS[2] 核心问题');
for (const k of ['圆周运动', '线速度', '角速度', '周期', '转速', '弧长', '弧度', 'v=ωr']) has(M.LAYERS[0]['判据'], k, `LAYERS[0] 判据含 ${k}`);
for (const k of ['向心力', '向心加速度', '指向圆心', '效果力', 'mω²r', 'mv²/r', '变速圆周', '一般曲线']) has(M.LAYERS[1]['判据'], k, `LAYERS[1] 判据含 ${k}`);
for (const k of ['火车', '轮缘', '外轨', '拱形桥', '凹形路面', '失重', '离心运动', '脱水', '离心机', '砂轮', '飞轮']) has(M.LAYERS[2]['判据'], k, `LAYERS[2] 判据含 ${k}`);
has(M.LAYERS[0]['边界'], '不涉及力', 'LAYERS[0] 边界');
has(M.LAYERS[1]['边界'], '不涉及火车', 'LAYERS[1] 边界');
has(M.LAYERS[2]['边界'], '不再重新推导', 'LAYERS[2] 边界');

eq(keysOf(M.UNIT_OPENING), '章号,章名,书页,节数,引文,引文作者,开篇情境,核心问题,学习路径', 'UNIT_OPENING 字段集');
eq(M.UNIT_OPENING['章号'], '第六章', 'UNIT_OPENING 章号');
eq(M.UNIT_OPENING['章名'], '圆周运动', 'UNIT_OPENING 章名');
eq(M.UNIT_OPENING['书页'], '23-42', 'UNIT_OPENING 书页');
eq(M.UNIT_OPENING['节数'], 4, 'UNIT_OPENING 节数');
has(M.UNIT_OPENING['引文'], '物理学并不是自然界本身', 'UNIT_OPENING 引文');
eq(M.UNIT_OPENING['引文作者'], '普利高津', 'UNIT_OPENING 引文作者');
has(M.UNIT_OPENING['开篇情境'], '自行车后轮架起', 'UNIT_OPENING 开篇情境');
has(M.UNIT_OPENING['核心问题'], '还没有大家都认可的描述方法', 'UNIT_OPENING 核心问题');
has(M.UNIT_OPENING['学习路径'], '6.4', 'UNIT_OPENING 学习路径');

eq(keysOf(M.UNIT_SKELETON), '三层划分,合并依据,单一判据,节次归属,边界', 'UNIT_SKELETON 字段集');
has(M.UNIT_SKELETON['三层划分'], '描述层（6.1）', 'UNIT_SKELETON 三层划分');
has(M.UNIT_SKELETON['合并依据'], '6.2 与 6.3 合并', 'UNIT_SKELETON 合并依据');
has(M.UNIT_SKELETON['合并依据'], '加速度方向与它所受合力的方向相同', 'UNIT_SKELETON 合并依据原文');
has(M.UNIT_SKELETON['合并依据'], '6.1 独立', 'UNIT_SKELETON 合并依据 6.1 独立');
has(M.UNIT_SKELETON['合并依据'], '6.4 独立', 'UNIT_SKELETON 合并依据 6.4 独立');
has(M.UNIT_SKELETON['单一判据'], '三问', 'UNIT_SKELETON 单一判据');
has(M.UNIT_SKELETON['单一判据'], 'v = ωr', 'UNIT_SKELETON 单一判据公式');
has(M.UNIT_SKELETON['节次归属'], '6.3 → 力学层', 'UNIT_SKELETON 节次归属');
has(M.UNIT_SKELETON['边界'], '按效果命名的力', 'UNIT_SKELETON 边界');

eq(keysOf(M.CONCEPT_MAP), '中心概念,上游,下游,关键量', 'CONCEPT_MAP 字段集');
has(M.CONCEPT_MAP['中心概念'], '圆周运动', 'CONCEPT_MAP 中心概念');
has(M.CONCEPT_MAP['上游'], '牛顿第二定律', 'CONCEPT_MAP 上游');
has(M.CONCEPT_MAP['下游'], '第七章万有引力与宇宙航行', 'CONCEPT_MAP 下游');
has(M.CONCEPT_MAP['关键量'], '向心加速度 an', 'CONCEPT_MAP 关键量');

eq(keysOf(M.S1_INTRO), '节号,节名,书页,核心问题,问题情境,线速度,角速度,周期,关系式,例题,注意', 'S1_INTRO 字段集');
eq(M.S1_INTRO['节号'], '6.1', 'S1_INTRO 节号');
eq(M.S1_INTRO['节名'], '圆周运动', 'S1_INTRO 节名');
eq(M.S1_INTRO['书页'], '23-26', 'S1_INTRO 书页');
has(M.S1_INTRO['核心问题'], '快慢', 'S1_INTRO 核心问题');
has(M.S1_INTRO['问题情境'], '自行车后轮架起', 'S1_INTRO 问题情境');
has(M.S1_INTRO['线速度'], '切线方向', 'S1_INTRO 线速度');
has(M.S1_INTRO['角速度'], 'rad/s', 'S1_INTRO 角速度');
has(M.S1_INTRO['周期'], 'r/min', 'S1_INTRO 周期');
has(M.S1_INTRO['关系式'], 'v = ωr', 'S1_INTRO 关系式');
has(M.S1_INTRO['例题'], '12.6 s', 'S1_INTRO 例题');
has(M.S1_INTRO['注意'], '瞬时速度', 'S1_INTRO 注意');

eq(keysOf(M.S2_INTRO), '节号,节名,书页,核心问题,问题情境,思考与讨论,向心力定义,向心力来源,做一做,实验,公式,注意', 'S2_INTRO 字段集');
eq(M.S2_INTRO['节号'], '6.2', 'S2_INTRO 节号');
eq(M.S2_INTRO['节名'], '向心力', 'S2_INTRO 节名');
eq(M.S2_INTRO['书页'], '27-30', 'S2_INTRO 书页');
has(M.S2_INTRO['问题情境'], '空中飞椅', 'S2_INTRO 问题情境');
has(M.S2_INTRO['思考与讨论'], '剪断', 'S2_INTRO 思考与讨论');
has(M.S2_INTRO['向心力定义'], '总指向圆心', 'S2_INTRO 向心力定义');
has(M.S2_INTRO['向心力来源'], '效果命名', 'S2_INTRO 向心力来源');
has(M.S2_INTRO['做一做'], '沙袋', 'S2_INTRO 做一做');
has(M.S2_INTRO['实验'], '变速塔轮', 'S2_INTRO 实验');
has(M.S2_INTRO['公式'], 'mω²r', 'S2_INTRO 公式');
has(M.S2_INTRO['注意'], '受力分析', 'S2_INTRO 注意');

eq(keysOf(M.S3_INTRO), '节号,节名,书页,核心问题,问题情境,加速度方向,加速度大小,思考与讨论,例题,拓展学习,注意', 'S3_INTRO 字段集');
eq(M.S3_INTRO['节号'], '6.3', 'S3_INTRO 节号');
eq(M.S3_INTRO['节名'], '向心加速度', 'S3_INTRO 节名');
eq(M.S3_INTRO['书页'], '31-34', 'S3_INTRO 书页');
has(M.S3_INTRO['问题情境'], '天宫二号', 'S3_INTRO 问题情境');
has(M.S3_INTRO['加速度方向'], '总指向圆心', 'S3_INTRO 加速度方向');
has(M.S3_INTRO['加速度大小'], 'an = v²/r', 'S3_INTRO 加速度大小');
has(M.S3_INTRO['思考与讨论'], '是否矛盾', 'S3_INTRO 思考与讨论');
has(M.S3_INTRO['例题'], 'g tanθ', 'S3_INTRO 例题');
has(M.S3_INTRO['拓展学习'], '速度变化量', 'S3_INTRO 拓展学习');
has(M.S3_INTRO['注意'], '两条独立路径', 'S3_INTRO 注意');

eq(keysOf(M.S4_INTRO), '节号,节名,书页,核心问题,问题情境,火车转弯,拱形桥,失重,离心运动,注意', 'S4_INTRO 字段集');
eq(M.S4_INTRO['节号'], '6.4', 'S4_INTRO 节号');
eq(M.S4_INTRO['节名'], '生活中的圆周运动', 'S4_INTRO 节名');
eq(M.S4_INTRO['书页'], '35-39', 'S4_INTRO 书页');
has(M.S4_INTRO['问题情境'], '外轨比内轨高', 'S4_INTRO 问题情境');
has(M.S4_INTRO['火车转弯'], '轮缘', 'S4_INTRO 火车转弯');
has(M.S4_INTRO['拱形桥'], '凹形路面', 'S4_INTRO 拱形桥');
has(M.S4_INTRO['失重'], '完全失重', 'S4_INTRO 失重');
has(M.S4_INTRO['离心运动'], '逐渐远离圆心', 'S4_INTRO 离心运动');
has(M.S4_INTRO['注意'], '向心力是否足够', 'S4_INTRO 注意');

// ── 板块 2：描述层 ──────────────────────────────────────────

objOf('CIRCULAR_MOTION', Q4K, [
  ['对象', '圆周运动'],
  ['依据', '自行车后轮架起'],
  ['要点', '轨迹是圆或圆的一部分'],
  ['注意', '匀速圆周运动和变速圆周运动两类'],
]);
objOf('UNIFORM_CIRCULAR', Q4K, [
  ['对象', '匀速圆周运动'],
  ['依据', '线速度的大小处处相等'],
  ['要点', '速率不变'],
  ['依据', '变速运动'],
]);
objOf('LINEAR_VELOCITY', Q4K, [
  ['对象', '线速度'],
  ['依据', 'Δs/Δt'],
  ['要点', '切线方向'],
  ['要点', '瞬时速度'],
]);
objOf('ANGULAR_VELOCITY', Q4K, [
  ['对象', '角速度'],
  ['依据', 'Δθ'],
  ['要点', 'rad/s'],
  ['注意', 'rad/s 与 s⁻¹ 是同一个单位'],
]);
objOf('PERIOD_ROTATION', Q4K, [
  ['对象', '周期与转速'],
  ['依据', '运动一周所用的时间'],
  ['要点', '2π/T'],
  ['注意', '不是国际单位制单位'],
]);
objOf('V_OMEGA_R', Q4K, [
  ['对象', '线速度与角速度的关系'],
  ['依据', 'v = ωr'],
  ['要点', '同轴'],
  ['注意', '大小关系'],
]);
objOf('EXAMPLE_61', Q4K, [
  ['对象', '旋转木马'],
  ['依据', '4.0 m'],
  ['要点', '0.5 rad/s'],
  ['注意', '不需要质量'],
]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 4);
has(M.S1_EXERCISES[0].question, '6.4×10³ km', 'S1 第 1 题题干');
has(M.S1_EXERCISES[0].answer, '7.3×10⁻⁵', 'S1 第 1 题答案含 7.3×10⁻⁵');
has(M.S1_EXERCISES[1].question, '分针与时针', 'S1 第 2 题题干');
has(M.S1_EXERCISES[1].answer, '12:1', 'S1 第 2 题答案含 12:1');
has(M.S1_EXERCISES[2].question, '大轮半径的中点', 'S1 第 3 题题干');
has(M.S1_EXERCISES[3].question, '磁道', 'S1 第 4 题题干');
has(M.S1_EXERCISES[3].question, '9 216', 'S1 第 4 题题干含 9 216');
has(M.S1_EXERCISES[3].answer, '1.02×10⁻⁶', 'S1 第 4 题答案含 1.02×10⁻⁶');

// ── 板块 3：力学层（6.2 向心力）─────────────────────────────

objOf('CENTRIPETAL_FORCE', Q4K, [
  ['对象', '向心力'],
  ['依据', '合力总指向圆心'],
  ['要点', '只改变速度的方向'],
  ['注意', '效果力'],
]);
objOf('CENTRIPETAL_SOURCE', Q4K, [
  ['对象', '向心力的来源'],
  ['依据', '太阳对地球的引力提供向心力'],
  ['要点', '也可以由几个力的合力提供'],
  ['注意', '不能套模板'],
]);
objOf('FEEL_CENTRIPETAL', Q4K, [
  ['对象', '感受向心力'],
  ['依据', '小沙袋'],
  ['依据', '手举过头顶'],
  ['注意', '定性的'],
]);
objOf('EXPERIMENT_CENTRIPETAL', Q4K, [
  ['对象', '实验：探究向心力大小的表达式'],
  ['依据', '变速塔轮'],
  ['要点', '标尺'],
  ['注意', '控制变量'],
]);
objOf('FN_FORMULA', Q4K, [
  ['对象', '向心力的大小'],
  ['依据', 'mω²r'],
  ['要点', 'm v²/r'],
  ['注意', '已知角速度用 mω²r'],
]);
objOf('VARIABLE_CIRCULAR', Q4K, [
  ['对象', '变速圆周运动的受力特点'],
  ['要点', '切向分力'],
  ['要点', '法向分力'],
  ['注意', '大于 90°'],
]);
objOf('GENERAL_CURVE', Q4K, [
  ['对象', '一般曲线运动'],
  ['依据', '分割'],
  ['要点', '小段'],
  ['注意', '以直代曲'],
]);

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 5);
has(M.S2_EXERCISES[0].answer, '3.6×10²²', 'S2 第 1 题答案含 3.6×10²²');
has(M.S2_EXERCISES[1].question, '漏斗', 'S2 第 2 题题干');
has(M.S2_EXERCISES[1].answer, '支持力', 'S2 第 2 题答案含 支持力');
has(M.S2_EXERCISES[2].answer, '0.16 N', 'S2 第 3 题答案含 0.16 N');
has(M.S2_EXERCISES[2].answer, '甲的意见正确', 'S2 第 3 题答案含 甲的意见正确');
has(M.S2_EXERCISES[3].answer, '半径变小', 'S2 第 4 题答案含 半径变小');
has(M.S2_EXERCISES[4].answer, '丙', 'S2 第 5 题答案含 丙');

// ── 板块 4：力学层（6.3 向心加速度）─────────────────────────

objOf('CENTRIPETAL_ACCELERATION', Q4K, [
  ['对象', '向心加速度'],
  ['依据', '加速度方向与它所受合力的方向相同'],
  ['要点', 'an = v²/r'],
  ['注意', '前提不同'],
]);
objOf('AN_DERIVE', Q4K, [
  ['对象', '推导向心加速度公式'],
  ['依据', '运动学的方法'],
  ['要点', '速度矢量三角形'],
  ['注意', '不依赖牛顿第二定律'],
]);
objOf('EXAMPLE_63', Q4K, [
  ['对象', '圆锥摆'],
  ['依据', '水平面内做圆周运动'],
  ['要点', 'g tanθ'],
  ['注意', '与绳长 l 无关'],
]);
objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层贯通'],
  ['依据', '一般的曲线运动'],
  ['要点', '三层之间只有一条链'],
  ['注意', '三层不能跳'],
]);
objOf('CHAPTER_SUMMARY', Q4K, [
  ['对象', '本章总结'],
  ['依据', '6.1～6.4'],
  ['要点', 'v = ωr'],
  ['注意', '按效果命名的力'],
]);

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 4);
has(M.S3_EXERCISES[0].answer, '乙的向心加速度大', 'S3 第 1 题答案含 乙的向心加速度大');
has(M.S3_EXERCISES[1].answer, '2.7×10⁻³', 'S3 第 2 题答案含 2.7×10⁻³');
has(M.S3_EXERCISES[2].answer, '3:1', 'S3 第 3 题答案含 3:1');
has(M.S3_EXERCISES[3].answer, '2:1', 'S3 第 4 题答案含 2:1');

// ── 板块 5：应用层、复习题、术语、数值 ──────────────────────

objOf('TRAIN_TURN', Q4K, [
  ['对象', '火车转弯'],
  ['依据', '轮缘'],
  ['要点', '外轨略高于内轨'],
  ['注意', '挤压内轨'],
]);
objOf('ARCH_BRIDGE', Q4K, [
  ['对象', '汽车过拱形桥与凹形路面'],
  ['依据', 'G − FN = m v²/r'],
  ['要点', 'FN = mg − mv²/r'],
  ['注意', '7.9 km/s'],
]);
objOf('WEIGHTLESS_SPACECRAFT', Q4K, [
  ['对象', '航天器中的失重现象'],
  ['依据', 'mg − FN = m v²/R'],
  ['要点', 'FN = 0'],
  ['注意', '不是「重力消失了」'],
]);
objOf('CENTRIFUGAL_MOTION', Q4K, [
  ['对象', '离心运动'],
  ['依据', '沿切线方向飞出'],
  ['要点', '逐渐远离圆心'],
  ['注意', '受到了离心力'],
]);
objOf('CENTRIFUGAL_APPLICATION', Q4K, [
  ['对象', '离心运动的应用'],
  ['依据', '洗衣机脱水'],
  ['要点', '无缝钢管'],
  ['注意', '向心力不足'],
]);
objOf('CENTRIFUGAL_HARM', Q4K, [
  ['对象', '离心运动的危害'],
  ['依据', '最大静摩擦力'],
  ['要点', '砂轮'],
  ['注意', '材料内部的相互作用力'],
]);

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 5);
has(M.S4_EXERCISES[0].question, '螺丝钉', 'S4 第 1 题题干');
has(M.S4_EXERCISES[0].answer, '6.3×10³', 'S4 第 1 题答案含 6.3×10³');
has(M.S4_EXERCISES[1].answer, 'g tanθ', 'S4 第 2 题答案含 g tanθ');
has(M.S4_EXERCISES[2].answer, '1.6×10⁴ N', 'S4 第 3 题答案含 1.6×10⁴ N');
has(M.S4_EXERCISES[2].answer, '侧滑', 'S4 第 3 题答案含 侧滑');
has(M.S4_EXERCISES[3].answer, '7.6×10³', 'S4 第 4 题答案含 7.6×10³');
has(M.S4_EXERCISES[4].answer, '500 N', 'S4 第 5 题答案含 500 N');

checkEx(M.REVIEW_A, 'REVIEW_A', 7);
has(M.REVIEW_A[0].question, '七种运动', 'A1 题干');
has(M.REVIEW_A[0].answer, '加速度为零', 'A1 答案含 加速度为零');
has(M.REVIEW_A[1].answer, '2:1:2:4', 'A2 答案含 2:1:2:4');
has(M.REVIEW_A[2].question, '环形空间站', 'A3 题干');
has(M.REVIEW_A[2].answer, '√(g/r)', 'A3 答案含 √(g/r)');
has(M.REVIEW_A[3].answer, 'mω²L', 'A4 答案含 mω²L');
has(M.REVIEW_A[4].answer, '最低点', 'A5 答案含 最低点');
has(M.REVIEW_A[5].answer, '0.06 N', 'A6 答案含 0.06 N');
has(M.REVIEW_A[6].answer, '√(2g/R)', 'A7 答案含 √(2g/R)');

checkEx(M.REVIEW_B, 'REVIEW_B', 7);
has(M.REVIEW_B[0].answer, '2 m/s', 'B1 答案含 2 m/s');
has(M.REVIEW_B[0].answer, '0.80 m', 'B1 答案含 0.80 m');
has(M.REVIEW_B[1].answer, '3/π', 'B2 答案含 3/π');
has(M.REVIEW_B[2].answer, '逆时针', 'B3 答案含 逆时针');
has(M.REVIEW_B[3].answer, 'mω²l − mg', 'B4 答案含 mω²l − mg');
has(M.REVIEW_B[4].answer, '√(g/h)', 'B5 答案含 √(g/h)');
has(M.REVIEW_B[5].answer, '11mg/3', 'B5 答案含 11mg/3');
has(M.REVIEW_B[6].answer, '12.7 m/s', 'B7 答案含 12.7 m/s');

eq(M.TERM_LIST.length, 15, 'TERM_LIST 15 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  for (const f of ['术语', '定义', '要点', '注意']) nonEmpty(t[f], `TERM_LIST[${i}].${f}`);
  if (i >= 10) eq(t['术语'].length, 2, `TERM_LIST[${i}] 是 2 字术语`);
  if (i < 10) ok(t['术语'].length >= 3, `TERM_LIST[${i}] 是 3 字以上术语`);
}
eq(M.TERM_LIST[0]['术语'], '圆周运动', 'TERM_LIST 首项是圆周运动（防抢跑）');
eq(M.TERM_LIST[14]['术语'], '弧长', 'TERM_LIST 末项 弧长');
has(M.TERM_LIST[0]['定义'], '轨迹是圆', 'TERM 圆周运动定义');
has(M.TERM_LIST[5]['定义'], '远离圆心', 'TERM 离心运动定义');
has(M.TERM_LIST[9]['定义'], 'r/s', 'TERM 转每秒定义');

eq(M.NUM_LIST.length, 50, 'NUM_LIST 50 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  for (const f of ['对象', '数值', '含义', '注意']) nonEmpty(n[f], `NUM_LIST[${i}].${f}`);
  ok(!/^\d/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}
has(M.NUM_LIST[0]['数值'], '4.0 m', 'NUM_LIST 首条 4.0 m');
has(M.NUM_LIST[2]['数值'], '0.5 rad/s', 'NUM_LIST 第 3 条 0.5 rad/s');
eq(M.NUM_LIST[49]['数值'], '500 N', 'NUM_LIST 末条 500 N');

// ── 板块 6：查询函数 ────────────────────────────────────────

for (const fn of EXPECT_FN) fnNull(fn);

fnObj('circularMotionOf', '圆周运动', Q4K, [['对象', '圆周运动']]);
fnEmpty('circularMotionOf', 'XYZQQQ', Q4K, '可问圆周运动');
fnObj('uniformCircularOf', '速率不变', Q4K, [['对象', '匀速圆周运动']]);
fnEmpty('uniformCircularOf', 'XYZQQQ', Q4K, '可问匀速圆周运动');
fnObj('linearVelocityOf', '线速度', Q4K, [['对象', '线速度']]);
fnEmpty('linearVelocityOf', 'XYZQQQ', Q4K, '可问线速度');
fnObj('angularVelocityOf', '角速度', Q4K, [['对象', '角速度']]);
fnEmpty('angularVelocityOf', 'XYZQQQ', Q4K, '可问角速度');
fnObj('periodRotationOf', '转速', Q4K, [['对象', '周期与转速']]);
fnEmpty('periodRotationOf', 'XYZQQQ', Q4K, '可问周期、转速');
fnObj('vOmegaROf', 'v=ωr', Q4K, [['对象', '线速度与角速度的关系']]);
fnEmpty('vOmegaROf', 'XYZQQQ', Q4K, '可问 v 与 ω 的关系');
fnObj('example61Of', '旋转木马', Q4K, [['对象', '旋转木马']]);
fnEmpty('example61Of', 'XYZQQQ', Q4K, '可问旋转木马这道例题');
fnObj('centripetalForceOf', '向心力', Q4K, [['对象', '向心力']]);
fnEmpty('centripetalForceOf', 'XYZQQQ', Q4K, '可问向心力');
fnObj('centripetalSourceOf', '飞椅', Q4K, [['对象', '向心力的来源']]);
fnEmpty('centripetalSourceOf', 'XYZQQQ', Q4K, '可问向心力的来源');
fnObj('feelCentripetalOf', '沙袋', Q4K, [['对象', '感受向心力']]);
fnEmpty('feelCentripetalOf', 'XYZQQQ', Q4K, '可问感受向心力的沙袋实验');
fnObj('experimentCentripetalOf', '演示器', Q4K, [['对象', '探究向心力大小的表达式']]);
fnEmpty('experimentCentripetalOf', 'XYZQQQ', Q4K, '可问向心力演示器');
fnObj('fnFormulaOf', '向心力的大小', Q4K, [['对象', '向心力的大小']]);
fnEmpty('fnFormulaOf', 'XYZQQQ', Q4K, '可问向心力的大小');
fnObj('variableCircularOf', '变速圆周', Q4K, [['对象', '变速圆周运动的受力特点']]);
fnEmpty('variableCircularOf', 'XYZQQQ', Q4K, '可问变速圆周运动');
fnObj('generalCurveOf', '一般曲线运动', Q4K, [['对象', '一般曲线运动']]);
fnEmpty('generalCurveOf', 'XYZQQQ', Q4K, '可问一般曲线运动');
fnObj('centripetalAccelerationOf', '向心加速度', Q4K, [['对象', '向心加速度']]);
fnEmpty('centripetalAccelerationOf', 'XYZQQQ', Q4K, '可问向心加速度的方向与大小');
fnObj('anDeriveOf', '推导', Q4K, [['对象', '推导向心加速度公式']]);
fnEmpty('anDeriveOf', 'XYZQQQ', Q4K, '可问向心加速度公式的推导');
fnObj('example63Of', '圆锥摆', Q4K, [['对象', '圆锥摆']]);
fnEmpty('example63Of', 'XYZQQQ', Q4K, '可问圆锥摆这道例题');
fnObj('trainTurnOf', '火车', Q4K, [['对象', '火车转弯']]);
fnEmpty('trainTurnOf', 'XYZQQQ', Q4K, '可问火车转弯');
fnObj('archBridgeOf', '拱形桥', Q4K, [['对象', '汽车过拱形桥与凹形路面']]);
fnEmpty('archBridgeOf', 'XYZQQQ', Q4K, '可问拱形桥');
fnObj('weightlessSpacecraftOf', '失重', Q4K, [['对象', '航天器中的失重现象']]);
fnEmpty('weightlessSpacecraftOf', 'XYZQQQ', Q4K, '可问航天器中的失重现象');
fnObj('centrifugalMotionOf', '离心运动', Q4K, [['对象', '离心运动']]);
fnEmpty('centrifugalMotionOf', 'XYZQQQ', Q4K, '可问离心运动');
fnObj('centrifugalApplicationOf', '离心机', Q4K, [['对象', '离心运动的应用']]);
fnEmpty('centrifugalApplicationOf', 'XYZQQQ', Q4K, '可问脱水、离心机');
fnObj('centrifugalHarmOf', '砂轮', Q4K, [['对象', '离心运动的危害']]);
fnEmpty('centrifugalHarmOf', 'XYZQQQ', Q4K, '可问砂轮破裂');
fnObj('crossLayerOf', '三层', Q4K, [['对象', '三层贯通']]);
fnEmpty('crossLayerOf', 'XYZQQQ', Q4K, '可问三层贯通');

lf('圆周运动', '描述层', ['圆周运动']);
lf('线速度', '描述层', ['线速度']);
lf('角速度', '描述层', ['角速度']);
lf('周期', '描述层', ['周期']);
lf('匀速圆周运动', '描述层', ['圆周运动']);
lf('向心力', '力学层', ['向心力']);
lf('向心加速度', '力学层', ['向心加速度']);
lf('变速圆周运动', '力学层', ['变速圆周']);
lf('一般曲线运动', '力学层', ['一般曲线']);
lf('离心运动', '应用层', ['离心运动']);
lf('火车转弯', '应用层', ['火车']);
lf('拱形桥', '应用层', ['拱形桥']);
lfe('XYZQQQ', '可问圆周运动');

eq(M.exerciseOf('6.1-1'), M.S1_EXERCISES[0], 'exerciseOf 6.1-1');
eq(M.exerciseOf('6.1-4'), M.S1_EXERCISES[3], 'exerciseOf 6.1-4');
eq(M.exerciseOf('6.2-3'), M.S2_EXERCISES[2], 'exerciseOf 6.2-3');
eq(M.exerciseOf('6.3-2'), M.S3_EXERCISES[1], 'exerciseOf 6.3-2');
eq(M.exerciseOf('6.4-4'), M.S4_EXERCISES[3], 'exerciseOf 6.4-4');
eq(M.exerciseOf('复习A-3'), M.REVIEW_A[2], 'exerciseOf 复习A-3');
eq(M.exerciseOf('复习B-5'), M.REVIEW_B[4], 'exerciseOf 复习B-5');
eq(keysOf(M.exerciseOf('6.1-9')), EXK + ',说明', 'exerciseOf 6.1-9 EMPTY');
eq(M.exerciseOf('磁道'), M.S1_EXERCISES[3], 'exerciseOf 关键词 磁道');
eq(M.exerciseOf('陶罐'), M.REVIEW_A[6], 'exerciseOf 关键词 陶罐');
eq(M.exerciseOf('秋千'), M.S4_EXERCISES[4], 'exerciseOf 关键词 秋千');
eq(keysOf(M.exerciseOf('XYZQQQ')), EXK + ',说明', 'exerciseOf 未命中 EMPTY');

for (const t of M.TERM_LIST) eq(M.termOf(t['术语']), t, `termOf 全量 ${t['术语']}`);
eq(M.termOf('向心加')['术语'], '向心加速度', 'termOf 二级命中');
eq(M.termOf('转每秒是转速的单位之一')['术语'], '转每秒', 'termOf 三级命中');
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');

for (const n of M.NUM_LIST) eq(M.numberOf(n['对象']), n, `numberOf 全量 ${n['对象']}`);
eq(M.numberOf('0.5rad/s')['数值'], '0.5 rad/s', 'numberOf 数值精确 0.5rad/s');
eq(M.numberOf('12.6s')['数值'], '12.6 s', 'numberOf 数值精确 12.6s');
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');

for (const t of M.TRAPS) eq(M.trapOf(t.q), t, `trapOf 全量 ${t.q}`);
eq(M.trapOf('匀速圆周运动就是速度不变')['ok'], false, 'trapOf 二级命中');
eq(M.trapOf('判断：匀速圆周运动就是速度不变的运动。')['ok'], false, 'trapOf 三级命中');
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
