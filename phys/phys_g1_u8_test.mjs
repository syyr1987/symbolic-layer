import * as M from './phys_g1_u8.mjs';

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

// ── 板块 0 导出清单与函数类型 ─────────────────────────
const EXPECT_OBJ = [
  'UNIT_OPENING', 'LAYERS', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO', 'S5_INTRO',
  'WORK_DEFINE', 'WORK_POS_NEG', 'TOTAL_WORK', 'POWER_DEFINE', 'POWER_FV', 'RATED_POWER',
  'GRAVITY_WORK', 'GRAV_POTENTIAL_ENERGY', 'GRAV_WORK_EP', 'GRAV_PE_RELATIVITY',
  'ELASTIC_POTENTIAL_ENERGY', 'SURFACE_WORK',
  'KINETIC_ENERGY', 'KINETIC_THEOREM', 'KINETIC_EXAMPLE_AIRPLANE', 'KINETIC_EXAMPLE_RAM',
  'DEDUCTIVE_REASONING',
  'GALILEO_INCLINE', 'ENERGY_CONVERSION', 'MECHANICAL_ENERGY', 'CONSERVATION_DERIVE',
  'CONSERVATION_LAW', 'CONSERVATION_EXAMPLE_PENDULUM', 'CONSERVATION_MEANING',
  'EXP_IDEA', 'EXP_MEASURE', 'EXP_CASE_FREEFALL', 'EXP_CASE_AIRTRACK',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'S5_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST', 'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
  'Q4F', 'LFF', 'TF', 'NMF',
];
const EXPECT_FN = ['layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'];

eq(EXPECT_OBJ.length, 56, 'EXPECT_OBJ 56 项');
eq(EXPECT_FN.length, 6, 'EXPECT_FN 6 项');
eq(Object.keys(M).length, 91, '导出总数 91');
for (const k of EXPECT_OBJ) ok(k in M, `导出含 ${k}`);
for (const k of EXPECT_FN) ok(k in M, `导出含函数 ${k}`);

const OBJ_FNS = [
  'workDefineOf', 'workPosNegOf', 'totalWorkOf', 'powerDefineOf', 'powerFvOf', 'ratedPowerOf',
  'gravityWorkOf', 'gravPotentialEnergyOf', 'gravWorkEpOf', 'gravPeRelativityOf',
  'elasticPotentialEnergyOf', 'surfaceWorkOf',
  'kineticEnergyOf', 'kineticTheoremOf', 'kineticExampleAirplaneOf', 'kineticExampleRamOf',
  'deductiveReasoningOf',
  'galileoInclineOf', 'energyConversionOf', 'mechanicalEnergyOf', 'conservationDeriveOf',
  'conservationLawOf', 'conservationExamplePendulumOf', 'conservationMeaningOf',
  'expIdeaOf', 'expMeasureOf', 'expCaseFreefallOf', 'expCaseAirtrackOf',
  'chapterSummaryOf',
];
eq(OBJ_FNS.length, 29, 'OBJ_FNS 29 项');
for (const k of OBJ_FNS) eq(typeof M[k], 'function', `${k} 是函数`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `${k} 是函数`);

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// COVER 函数锚点（显式列表，不能用 map）
const COVER_FN = [
  M.workDefineOf, M.workPosNegOf, M.totalWorkOf, M.powerDefineOf, M.powerFvOf, M.ratedPowerOf,
  M.gravityWorkOf, M.gravPotentialEnergyOf, M.gravWorkEpOf, M.gravPeRelativityOf,
  M.elasticPotentialEnergyOf, M.surfaceWorkOf,
  M.kineticEnergyOf, M.kineticTheoremOf, M.kineticExampleAirplaneOf, M.kineticExampleRamOf,
  M.deductiveReasoningOf,
  M.galileoInclineOf, M.energyConversionOf, M.mechanicalEnergyOf, M.conservationDeriveOf,
  M.conservationLawOf, M.conservationExamplePendulumOf, M.conservationMeaningOf,
  M.expIdeaOf, M.expMeasureOf, M.expCaseFreefallOf, M.expCaseAirtrackOf,
  M.chapterSummaryOf,
  M.layerOf, M.crossLayerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER_FN.length, 35, 'COVER_FN 35 个函数锚点');
for (let i = 0; i < COVER_FN.length; i++) eq(typeof COVER_FN[i], 'function', `COVER_FN[${i}] 是函数`);

// COVER 对象锚点（显式列表）
const COVER_OBJ = [
  M.UNIT_OPENING, M.LAYERS, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.WORK_DEFINE, M.WORK_POS_NEG, M.TOTAL_WORK, M.POWER_DEFINE, M.POWER_FV, M.RATED_POWER,
  M.GRAVITY_WORK, M.GRAV_POTENTIAL_ENERGY, M.GRAV_WORK_EP, M.GRAV_PE_RELATIVITY,
  M.ELASTIC_POTENTIAL_ENERGY, M.SURFACE_WORK,
  M.KINETIC_ENERGY, M.KINETIC_THEOREM, M.KINETIC_EXAMPLE_AIRPLANE, M.KINETIC_EXAMPLE_RAM,
  M.DEDUCTIVE_REASONING,
  M.GALILEO_INCLINE, M.ENERGY_CONVERSION, M.MECHANICAL_ENERGY, M.CONSERVATION_DERIVE,
  M.CONSERVATION_LAW, M.CONSERVATION_EXAMPLE_PENDULUM, M.CONSERVATION_MEANING,
  M.EXP_IDEA, M.EXP_MEASURE, M.EXP_CASE_FREEFALL, M.EXP_CASE_AIRTRACK,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
  M.Q4F, M.LFF, M.TF, M.NMF,
];
eq(COVER_OBJ.length, 56, 'COVER_OBJ 56 个对象锚点');
for (let i = 0; i < COVER_OBJ.length; i++) ok(COVER_OBJ[i] != null, `COVER_OBJ[${i}] 非空`);

// ── 板块 1 章扉页与骨架 ───────────────────────────────
objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文出处,节首引文,节首引文作者,核心问题,学习路径', [
  ['章号', '第八章'],
  ['章名', '机械能守恒定律'],
  ['引文', '任何人类活动都离不开能量'],
  ['节首引文', '守恒量'],
  ['节首引文作者', '劳厄'],
  ['核心问题', '功与能量的变化'],
  ['学习路径', '8.5'],
]);
eq(M.UNIT_OPENING['书页'], '73-101', 'UNIT_OPENING 书页 73-101');
eq(M.UNIT_OPENING['节数'], 5, 'UNIT_OPENING 节数 5');
has(M.UNIT_OPENING['引文出处'], '做功', 'UNIT_OPENING 引文出处含做功');
has(M.UNIT_OPENING['学习路径'], '实验：验证机械能守恒定律', 'UNIT_OPENING 学习路径含实验节');

arr(M.LAYERS, 'LAYERS 非空');
eq(M.LAYERS.length, 3, 'LAYERS 3 层');
lf('机械能守恒', '守恒层', ['守恒', '打点计时器', '光电门', '气垫导轨']);
lf('重力势能', '能量层', ['重力势能', '动能定理', '参考平面', 'mgh', '½mv²']);
lf('功率', '功层', ['功和功率', '正功', '负功', '总功', '焦耳', '瓦特', '换挡']);
lfe('XYZQQQ', '未匹配到任何一层');
has(M.LAYERS[0]['核心问题'], '做多少', 'LAYERS[0] 核心问题含做多少');
has(M.LAYERS[1]['核心问题'], '能量的变化', 'LAYERS[1] 核心问题含能量的变化');
has(M.LAYERS[2]['核心问题'], '总量变不变', 'LAYERS[2] 核心问题含总量变不变');
has(M.LAYERS[0]['边界'], '不涉及这些功与哪种能量对应', 'LAYERS[0] 边界');
has(M.LAYERS[1]['边界'], '不回答这些能量之间总量是否守恒', 'LAYERS[1] 边界');
has(M.LAYERS[2]['边界'], '不再重新推导功的公式与动能定理', 'LAYERS[2] 边界');

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '功层'],
  ['合并依据', '8.2 与 8.3 合并'],
  ['单一判据', 'W = Fl cos α'],
  ['节次归属', '8.5 → 守恒层'],
  ['边界', '力学范围内'],
]);
has(M.UNIT_SKELETON['三层划分'], '守恒层', 'UNIT_SKELETON 三层划分含守恒层');
has(M.UNIT_SKELETON['合并依据'], '8.4 与 8.5 合并', 'UNIT_SKELETON 合并依据含 8.4+8.5');
has(M.UNIT_SKELETON['合并依据'], '8.1 独立', 'UNIT_SKELETON 合并依据含 8.1 独立');
has(M.UNIT_SKELETON['单一判据'], '只有重力或弹力做功', 'UNIT_SKELETON 单一判据含守恒条件');
has(M.UNIT_SKELETON['单一判据'], 'Ep = mgh', 'UNIT_SKELETON 单一判据含 Ep');
has(M.UNIT_SKELETON['单一判据'], 'Ek = ½mv²', 'UNIT_SKELETON 单一判据含 Ek');
has(M.UNIT_SKELETON['边界'], '能量守恒定律在力学范围内的表现形式', 'UNIT_SKELETON 边界含教材原话');

objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '机械能守恒'],
  ['上游', '牛顿第二定律'],
  ['下游', '电势能'],
  ['关键量', '重力势能'],
]);
has(M.CONCEPT_MAP['中心概念'], '力学范围内的表现形式', 'CONCEPT_MAP 中心概念含教材原话');
has(M.CONCEPT_MAP['上游'], '微元', 'CONCEPT_MAP 上游含微元');
has(M.CONCEPT_MAP['下游'], '电能', 'CONCEPT_MAP 下游含电能');
has(M.CONCEPT_MAP['关键量'], '遮光条宽度', 'CONCEPT_MAP 关键量含遮光条宽度');

objOf('S1_INTRO', '节号,节名,书页,核心问题,问题情境,功的推导,功的定义,单位,正功负功,总功,例题1,功率定义,功率与速度,换挡,例题2,额定功率,注意', [
  ['节号', '8.1'],
  ['节名', '功和功率'],
  ['核心问题', '不一致'],
  ['问题情境', '马拉雪橇'],
  ['功的推导', 'F cos α'],
  ['功的定义', 'W = Fl cos α'],
  ['单位', '焦耳'],
  ['正功负功', 'π/2'],
  ['总功', '代数和'],
  ['例题1', '雪橇'],
  ['功率定义', '瓦特'],
  ['功率与速度', 'P = Fv'],
  ['换挡', '换挡'],
  ['例题2', '汽车'],
  ['额定功率', '额定功率'],
  ['注意', '标量'],
]);
eq(M.S1_INTRO['书页'], '74-78', 'S1_INTRO 书页');

objOf('S2_INTRO', '节号,节名,书页,核心问题,问题情境,研究思路,竖直下落,沿斜面下滑,与路径无关,重力势能,单位与标量,与功的关系,思考与讨论,拓展学习,相对性,弹性势能,注意', [
  ['节号', '8.2'],
  ['节名', '重力势能'],
  ['核心问题', '重力做的功'],
  ['研究思路', '重力做功'],
  ['竖直下落', 'mgh'],
  ['沿斜面下滑', 'mg cos θ'],
  ['与路径无关', '路径'],
  ['重力势能', 'Ep = mgh'],
  ['单位与标量', '焦耳'],
  ['与功的关系', 'Ep1 − Ep2'],
  ['思考与讨论', '路径'],
  ['拓展学习', '沿曲面'],
  ['相对性', '参考平面'],
  ['弹性势能', '弹性势能'],
  ['注意', '系统'],
]);
eq(M.S2_INTRO['书页'], '79-83', 'S2_INTRO 书页');

objOf('S3_INTRO', '节号,节名,书页,核心问题,问题情境,研究思路,推导,动能定义,动能单位,思考与讨论,动能定理,定理适用范围,例题1,例题2,演绎推理,动能定理的优点,注意', [
  ['节号', '8.3'],
  ['节名', '动能和动能定理'],
  ['核心问题', '动能'],
  ['研究思路', '动能的变化'],
  ['推导', '½mv₂²'],
  ['动能定义', 'Ek = ½mv²'],
  ['动能单位', '焦耳'],
  ['思考与讨论', '墨子号'],
  ['动能定理', '动能的变化'],
  ['定理适用范围', '曲线运动'],
  ['例题1', '飞机'],
  ['例题2', '打夯'],
  ['演绎推理', '演绎推理'],
  ['动能定理的优点', '加速度'],
  ['注意', '标量'],
]);
eq(M.S3_INTRO['书页'], '84-88', 'S3_INTRO 书页');

objOf('S4_INTRO', '节号,节名,书页,核心问题,问题情境,追寻守恒量,动能与重力势能转化,动能与弹性势能转化,机械能,思考与讨论,推导,守恒定律,滑雪者,例题,守恒定律的意义,注意', [
  ['节号', '8.4'],
  ['节名', '机械能守恒定律'],
  ['核心问题', '总的机械能'],
  ['问题情境', '伽利略'],
  ['追寻守恒量', '伽利略'],
  ['动能与重力势能转化', '重力对物体做正功'],
  ['动能与弹性势能转化', '弹性势能'],
  ['机械能', '机械能'],
  ['思考与讨论', '黏性'],
  ['推导', '光滑曲面'],
  ['守恒定律', '只有重力或弹力做功'],
  ['滑雪者', '滑雪'],
  ['例题', '摆'],
  ['守恒定律的意义', '初状态和末状态'],
  ['注意', '条件'],
]);
eq(M.S4_INTRO['书页'], '89-94', 'S4_INTRO 书页');

objOf('S5_INTRO', '节号,节名,书页,核心问题,实验思路,物理量的测量,数据分析,参考案例1,瞬时速度测法,参考案例2,注意', [
  ['节号', '8.5'],
  ['节名', '实验：验证机械能守恒定律'],
  ['核心问题', '只有重力或弹力做功'],
  ['实验思路', '只有重力或弹力做功'],
  ['物理量的测量', '质量'],
  ['数据分析', '½mv₂²'],
  ['参考案例1', '打点计时器'],
  ['瞬时速度测法', 'Δx/Δt'],
  ['参考案例2', '气垫导轨'],
  ['注意', '阻力'],
]);
eq(M.S5_INTRO['书页'], '95-98', 'S5_INTRO 书页');

// ── 板块 2 功层（8.1）常量逐字段 + 习题 ───────────────
objOf('WORK_DEFINE', Q4K, [
  ['对象', '功'],
  ['依据', 'F₂'],
  ['要点', 'W = Fl cos α'],
  ['注意', '夹角'],
]);
has(M.WORK_DEFINE['要点'], '标量', 'WORK_DEFINE 要点含标量');
has(M.WORK_DEFINE['要点'], '焦耳', 'WORK_DEFINE 要点含焦耳');
has(M.WORK_DEFINE['注意'], '不是力与水平方向的夹角', 'WORK_DEFINE 注意含夹角辨析');

objOf('WORK_POS_NEG', Q4K, [
  ['对象', '正功和负功'],
  ['要点', 'π/2'],
  ['注意', '不表示方向'],
]);
has(M.WORK_POS_NEG['要点'], 'W > 0', 'WORK_POS_NEG 要点含 W > 0');
has(M.WORK_POS_NEG['要点'], 'W < 0', 'WORK_POS_NEG 要点含 W < 0');

objOf('TOTAL_WORK', Q4K, [
  ['对象', '总功'],
  ['依据', '代数和'],
  ['要点', '两种算法等价'],
  ['注意', '相消'],
]);
has(M.TOTAL_WORK['注意'], '2 000 J', 'TOTAL_WORK 注意含例题 1 拉力做功');

objOf('POWER_DEFINE', Q4K, [
  ['对象', '功率'],
  ['要点', 'P = W/t'],
  ['注意', '平均功率'],
]);
has(M.POWER_DEFINE['要点'], '瓦特', 'POWER_DEFINE 要点含瓦特');
has(M.POWER_DEFINE['要点'], '1 W = 1 J/s', 'POWER_DEFINE 要点含 1 W = 1 J/s');

objOf('POWER_FV', Q4K, [
  ['对象', '功率与速度的关系'],
  ['要点', 'P = Fv'],
  ['注意', '换挡'],
]);
has(M.POWER_FV['注意'], '成反比', 'POWER_FV 注意含成反比');
has(M.POWER_FV['要点'], '平均速度', 'POWER_FV 要点含平均速度');

objOf('RATED_POWER', Q4K, [
  ['对象', '额定功率与实际功率'],
  ['依据', '额定功率'],
  ['要点', '实际功率'],
  ['注意', '长时间工作的上限'],
]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 7);
has(M.S1_EXERCISES[0]['answer'], '17.3', 'S1_EXERCISES[0] 答案含 17.3');
has(M.S1_EXERCISES[0]['keyPoint'], 'cos α', 'S1_EXERCISES[0] 要点含 cos α');
has(M.S1_EXERCISES[1]['answer'], '1.0×10⁵', 'S1_EXERCISES[1] 答案含 1.0×10⁵');
has(M.S1_EXERCISES[2]['answer'], '6.0×10³', 'S1_EXERCISES[2] 答案含 6.0×10³');
has(M.S1_EXERCISES[3]['answer'], '错在第二步', 'S1_EXERCISES[3] 答案含错在第二步');
has(M.S1_EXERCISES[4]['answer'], '3.7×10⁻²', 'S1_EXERCISES[4] 答案含 3.7×10⁻²');
has(M.S1_EXERCISES[5]['answer'], '3.0×10³', 'S1_EXERCISES[5] 答案含 3.0×10³');
has(M.S1_EXERCISES[6]['keyPoint'], '恒定功率启动', 'S1_EXERCISES[6] 要点含恒定功率启动');

// ── 板块 3 能量层（8.2）常量逐字段 + 习题 ─────────────
objOf('GRAVITY_WORK', Q4K, [
  ['对象', '重力做功'],
  ['依据', 'mg cos θ'],
  ['要点', '路径无关'],
  ['注意', '重力势能能够定义的前提'],
]);
has(M.GRAVITY_WORK['依据'], 'mgh₁ − mgh₂', 'GRAVITY_WORK 依据含 mgh₁ − mgh₂');

objOf('GRAV_POTENTIAL_ENERGY', Q4K, [
  ['对象', '重力势能'],
  ['要点', 'Ep = mgh'],
  ['注意', '系统'],
]);
has(M.GRAV_POTENTIAL_ENERGY['要点'], '焦耳', 'GRAV_POTENTIAL_ENERGY 要点含焦耳');
has(M.GRAV_POTENTIAL_ENERGY['注意'], '参考平面', 'GRAV_POTENTIAL_ENERGY 注意含参考平面');

objOf('GRAV_WORK_EP', Q4K, [
  ['对象', '重力做功与重力势能变化的关系'],
  ['依据', 'Ep1 − Ep2'],
  ['注意', '方向极易写反'],
]);
has(M.GRAV_WORK_EP['要点'], 'W_G > 0', 'GRAV_WORK_EP 要点含 W_G > 0');
has(M.GRAV_WORK_EP['要点'], 'W_G < 0', 'GRAV_WORK_EP 要点含 W_G < 0');

objOf('GRAV_PE_RELATIVITY', Q4K, [
  ['对象', '重力势能的相对性'],
  ['依据', '参考平面'],
  ['要点', '差值'],
  ['注意', '负值'],
]);
has(M.GRAV_PE_RELATIVITY['要点'], '不影响', 'GRAV_PE_RELATIVITY 要点含不影响');

objOf('ELASTIC_POTENTIAL_ENERGY', Q4K, [
  ['对象', '弹性势能'],
  ['要点', '弹性势能'],
  ['注意', '½kx²'],
]);
has(M.ELASTIC_POTENTIAL_ENERGY['依据'], '弹性形变', 'ELASTIC_POTENTIAL_ENERGY 依据含弹性形变');
has(M.ELASTIC_POTENTIAL_ENERGY['要点'], '劲度系数', 'ELASTIC_POTENTIAL_ENERGY 要点含劲度系数');

objOf('SURFACE_WORK', Q4K, [
  ['对象', '曲面'],
  ['依据', 'Δh₁'],
  ['要点', '代数和'],
  ['注意', '微元'],
]);
has(M.SURFACE_WORK['要点'], 'mgh₁ − mgh₂', 'SURFACE_WORK 要点含 mgh₁ − mgh₂');

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 4);
has(M.S2_EXERCISES[0]['answer'], 'mgh', 'S2_EXERCISES[0] 答案含 mgh');
has(M.S2_EXERCISES[1]['answer'], '−mgh', 'S2_EXERCISES[1] 答案含 −mgh');
has(M.S2_EXERCISES[2]['answer'], '错', 'S2_EXERCISES[2] 答案含判断结果');
has(M.S2_EXERCISES[3]['answer'], '−4', 'S2_EXERCISES[3] 答案含 −4');

// ── 板块 4 能量层（8.3）+ 贯通与小结 ─────────────────
objOf('KINETIC_ENERGY', Q4K, [
  ['对象', '动能'],
  ['依据', '½mv₂²'],
  ['要点', 'Ek = ½mv²'],
  ['注意', '二次方'],
]);
has(M.KINETIC_ENERGY['要点'], '标量', 'KINETIC_ENERGY 要点含标量');
has(M.KINETIC_ENERGY['依据'], 'F = ma', 'KINETIC_ENERGY 依据含 F = ma');

objOf('KINETIC_THEOREM', Q4K, [
  ['对象', '动能定理'],
  ['依据', 'Ek2'],
  ['要点', '动能定理'],
  ['注意', '加速度和时间'],
]);
has(M.KINETIC_THEOREM['要点'], '代数和', 'KINETIC_THEOREM 要点含代数和');
has(M.KINETIC_THEOREM['要点'], '曲线运动', 'KINETIC_THEOREM 要点含曲线运动');

objOf('KINETIC_EXAMPLE_AIRPLANE', Q4K, [
  ['对象', '喷气式飞机'],
  ['要点', '1.04×10⁵ N'],
  ['注意', '1/50'],
]);
has(M.KINETIC_EXAMPLE_AIRPLANE['依据'], '7.0×10⁴ kg', 'KINETIC_EXAMPLE_AIRPLANE 依据含质量');
has(M.KINETIC_EXAMPLE_AIRPLANE['要点'], 'mv²/(2l)', 'KINETIC_EXAMPLE_AIRPLANE 要点含 mv²/(2l)');

objOf('KINETIC_EXAMPLE_RAM', Q4K, [
  ['对象', '打夯'],
  ['要点', '2.4 m/s'],
  ['注意', '牛顿第三定律'],
]);
has(M.KINETIC_EXAMPLE_RAM['要点'], '7.7×10³ N', 'KINETIC_EXAMPLE_RAM 要点含冲击力');
has(M.KINETIC_EXAMPLE_RAM['要点'], '576 N', 'KINETIC_EXAMPLE_RAM 要点含合力 576 N');

objOf('DEDUCTIVE_REASONING', Q4K, [
  ['对象', '演绎推理'],
  ['依据', '演绎推理'],
  ['注意', '归纳'],
]);
has(M.DEDUCTIVE_REASONING['依据'], '一般原理', 'DEDUCTIVE_REASONING 依据含一般原理');

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 5);
has(M.S3_EXERCISES[0]['answer'], '4', 'S3_EXERCISES[0] 答案含 4 倍');
has(M.S3_EXERCISES[1]['answer'], '300', 'S3_EXERCISES[1] 答案含 300');
has(M.S3_EXERCISES[2]['answer'], '320', 'S3_EXERCISES[2] 答案含 320');
has(M.S3_EXERCISES[3]['answer'], '3.5', 'S3_EXERCISES[3] 答案含 3.5');
has(M.S3_EXERCISES[4]['answer'], '100', 'S3_EXERCISES[4] 答案含 100');

objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层的贯通'],
  ['要点', '令其相等'],
  ['注意', '同一条推理链'],
]);
has(M.CROSS_LAYER['依据'], '验证', 'CROSS_LAYER 依据含验证');

objOf('CHAPTER_SUMMARY', Q4K, [
  ['对象', '本章主线'],
  ['要点', '五个节'],
  ['注意', '只有重力或弹力做功'],
]);
has(M.CHAPTER_SUMMARY['依据'], '功率', 'CHAPTER_SUMMARY 依据含功率');
has(M.CHAPTER_SUMMARY['要点'], '8.5', 'CHAPTER_SUMMARY 要点含 8.5');

// ── 板块 5 守恒层（8.4 + 8.5）+ 复习 + 术语表 + 数值表 ─
objOf('GALILEO_INCLINE', Q4K, [
  ['对象', '伽利略'],
  ['依据', '伽利略'],
  ['要点', '高度'],
  ['注意', '守恒量'],
]);
has(M.GALILEO_INCLINE['依据'], '竖直高度', 'GALILEO_INCLINE 依据含竖直高度');
has(M.GALILEO_INCLINE['注意'], '不是要证明机械能守恒定律本身', 'GALILEO_INCLINE 注意含边界');

objOf('ENERGY_CONVERSION', Q4K, [
  ['对象', '相互转化'],
  ['依据', '重力对物体做正功'],
  ['注意', '做正功'],
]);
has(M.ENERGY_CONVERSION['要点'], '弹性势能', 'ENERGY_CONVERSION 要点含弹性势能');

objOf('MECHANICAL_ENERGY', Q4K, [
  ['对象', '机械能'],
  ['要点', '机械能'],
  ['注意', '总称'],
]);
has(M.MECHANICAL_ENERGY['要点'], '转化', 'MECHANICAL_ENERGY 要点含转化');

objOf('CONSERVATION_DERIVE', Q4K, [
  ['对象', '定量推导'],
  ['依据', '光滑曲面'],
  ['要点', '½mv₂²'],
  ['注意', '动能定理'],
]);
has(M.CONSERVATION_DERIVE['要点'], '½mv₁² + mgh₁', 'CONSERVATION_DERIVE 要点含守恒式');

objOf('CONSERVATION_LAW', Q4K, [
  ['对象', '机械能守恒定律'],
  ['依据', '保持不变'],
  ['要点', '只有重力或弹力做功'],
  ['注意', '只受'],
]);
has(M.CONSERVATION_LAW['要点'], '能量守恒定律在力学范围内的表现形式', 'CONSERVATION_LAW 要点含教材定位');
has(M.CONSERVATION_LAW['注意'], '不是「只受重力或弹力」', 'CONSERVATION_LAW 注意含条件辨析');

objOf('CONSERVATION_EXAMPLE_PENDULUM', Q4K, [
  ['对象', '摆'],
  ['要点', '√(2gl(1 − cos θ))'],
  ['注意', 'mg(l − l cos θ)'],
]);
has(M.CONSERVATION_EXAMPLE_PENDULUM['依据'], '最大偏角', 'CONSERVATION_EXAMPLE_PENDULUM 依据含最大偏角');

objOf('CONSERVATION_MEANING', Q4K, [
  ['对象', '守恒定律的意义'],
  ['要点', '守恒量'],
  ['注意', '守恒条件'],
]);
has(M.CONSERVATION_MEANING['依据'], '初状态和末状态', 'CONSERVATION_MEANING 依据含初末状态');

objOf('EXP_IDEA', Q4K, [
  ['对象', '实验思路'],
  ['依据', '只有重力或弹力做功'],
  ['要点', '减小阻力'],
  ['注意', '阻力可以忽略'],
]);
has(M.EXP_IDEA['依据'], '自由下落', 'EXP_IDEA 依据含自由下落');

objOf('EXP_MEASURE', Q4K, [
  ['对象', '物理量的测量'],
  ['依据', '质量'],
  ['要点', '表格'],
  ['注意', '约掉'],
]);
has(M.EXP_MEASURE['依据'], '高度', 'EXP_MEASURE 依据含高度');
has(M.EXP_MEASURE['依据'], '速度', 'EXP_MEASURE 依据含速度');

objOf('EXP_CASE_FREEFALL', Q4K, [
  ['对象', '自由下落'],
  ['依据', '打点计时器'],
  ['要点', 'Δx/Δt'],
  ['注意', '自我循环'],
]);
has(M.EXP_CASE_FREEFALL['要点'], '中间时刻', 'EXP_CASE_FREEFALL 要点含中间时刻');
has(M.EXP_CASE_FREEFALL['注意'], '重力势能的减少量略大于动能的增加量', 'EXP_CASE_FREEFALL 注意含误差方向');

objOf('EXP_CASE_AIRTRACK', Q4K, [
  ['对象', '参考案例 2'],
  ['依据', '气垫导轨'],
  ['要点', '光电门'],
  ['注意', '水平气垫导轨'],
]);
has(M.EXP_CASE_AIRTRACK['依据'], '气泵', 'EXP_CASE_AIRTRACK 依据含气泵');

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 6);
has(M.S4_EXERCISES[0]['answer'], 'B、D', 'S4_EXERCISES[0] 答案含 B、D');
has(M.S4_EXERCISES[1]['answer'], '½mv₂² − ½mv₁²', 'S4_EXERCISES[1] 答案含动能定理式');
has(M.S4_EXERCISES[2]['answer'], '15 m/s', 'S4_EXERCISES[2] 答案含 15 m/s');
has(M.S4_EXERCISES[3]['answer'], '3mgh', 'S4_EXERCISES[3] 答案含 3mgh');
has(M.S4_EXERCISES[4]['answer'], '弹性势能', 'S4_EXERCISES[4] 答案含弹性势能');
has(M.S4_EXERCISES[5]['answer'], '49 m/s', 'S4_EXERCISES[5] 答案含 49 m/s');

checkEx(M.S5_EXERCISES, 'S5_EXERCISES', 2);
has(M.S5_EXERCISES[0]['answer'], '交流电源', 'S5_EXERCISES[0] 答案含交流电源');
has(M.S5_EXERCISES[0]['answer'], '刻度尺', 'S5_EXERCISES[0] 答案含刻度尺');
has(M.S5_EXERCISES[1]['answer'], 'mgl', 'S5_EXERCISES[1] 答案含 mgl');

checkEx(M.REVIEW_A, 'REVIEW_A', 6);
has(M.REVIEW_A[0]['answer'], '6.3', 'REVIEW_A[0] 答案含 6.3');
has(M.REVIEW_A[1]['answer'], '2.4×10⁴', 'REVIEW_A[1] 答案含 2.4×10⁴');
has(M.REVIEW_A[2]['answer'], '−μmgx cos θ', 'REVIEW_A[2] 答案含摩擦力做功');
has(M.REVIEW_A[3]['answer'], 'f = P/v', 'REVIEW_A[3] 答案含 f = P/v');
has(M.REVIEW_A[4]['answer'], 'v₀²/(2g)', 'REVIEW_A[4] 答案含 v₀²/(2g)');
has(M.REVIEW_A[5]['answer'], '½mv₁²', 'REVIEW_A[5] 答案含 ½mv₁²');

checkEx(M.REVIEW_B, 'REVIEW_B', 7);
has(M.REVIEW_B[0]['answer'], 'mgl(1 − cos θ)', 'REVIEW_B[0] 答案含 mgl(1 − cos θ)');
has(M.REVIEW_B[1]['answer'], '1∶2', 'REVIEW_B[1] 答案含 1∶2');
has(M.REVIEW_B[2]['answer'], '7.5×10³', 'REVIEW_B[2] 答案含 7.5×10³');
has(M.REVIEW_B[3]['answer'], 'h/μ − h·cot θ', 'REVIEW_B[3] 答案含 x 表达式');
has(M.REVIEW_B[4]['answer'], 'l − mg/k', 'REVIEW_B[4] 答案含 l − mg/k');
has(M.REVIEW_B[5]['answer'], '2vA', 'REVIEW_B[5] 答案含 2vA');
has(M.REVIEW_B[6]['answer'], '2.0×10⁶', 'REVIEW_B[6] 答案含 2.0×10⁶');

// TERM_LIST 全量
arr(M.TERM_LIST, 'TERM_LIST 非空');
eq(M.TERM_LIST.length, 27, 'TERM_LIST 27 条');
const termSeen = new Set();
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  nonEmpty(t['术语'], `TERM_LIST[${i}] 术语非空`);
  nonEmpty(t['定义'], `TERM_LIST[${i}] 定义非空`);
  nonEmpty(t['要点'], `TERM_LIST[${i}] 要点非空`);
  nonEmpty(t['注意'], `TERM_LIST[${i}] 注意非空`);
  ok(!termSeen.has(t['术语']), `TERM_LIST[${i}] 术语唯一（${t['术语']}）`);
  termSeen.add(t['术语']);
}
has(termSeen.has('机械能守恒定律') ? '有' : '无', '有', 'TERM_LIST 含机械能守恒定律');
has(termSeen.has('动能定理') ? '有' : '无', '有', 'TERM_LIST 含动能定理');
has(termSeen.has('参考平面') ? '有' : '无', '有', 'TERM_LIST 含参考平面');
has(termSeen.has('光电门') ? '有' : '无', '有', 'TERM_LIST 含光电门');
has(termSeen.has('气垫导轨') ? '有' : '无', '有', 'TERM_LIST 含气垫导轨');
has(termSeen.has('演绎推理') ? '有' : '无', '有', 'TERM_LIST 含演绎推理');

// NUM_LIST 全量
arr(M.NUM_LIST, 'NUM_LIST 非空');
eq(M.NUM_LIST.length, 70, 'NUM_LIST 70 条');
const numSeen = new Set();
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  nonEmpty(n['对象'], `NUM_LIST[${i}] 对象非空`);
  nonEmpty(n['数值'], `NUM_LIST[${i}] 数值非空`);
  nonEmpty(n['含义'], `NUM_LIST[${i}] 含义非空`);
  nonEmpty(n['注意'], `NUM_LIST[${i}] 注意非空`);
  ok(!numSeen.has(n['对象']), `NUM_LIST[${i}] 对象唯一（${n['对象']}）`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头（${n['对象']}）`);
  numSeen.add(n['对象']);
}

// ── 板块 6 查询函数 ───────────────────────────────────
const OBJ_PROBE = [
  ['workDefineOf', '功的定义'], ['workPosNegOf', '正功'], ['totalWorkOf', '总功'],
  ['powerDefineOf', '功率的定义'], ['powerFvOf', 'P=Fv'], ['ratedPowerOf', '额定功率'],
  ['gravityWorkOf', '重力做功'], ['gravPotentialEnergyOf', '重力势能'], ['gravWorkEpOf', 'Ep1−Ep2'],
  ['gravPeRelativityOf', '参考平面'], ['elasticPotentialEnergyOf', '弹性势能'], ['surfaceWorkOf', '曲面'],
  ['kineticEnergyOf', '动能的表达式'], ['kineticTheoremOf', '动能定理'],
  ['kineticExampleAirplaneOf', '飞机'], ['kineticExampleRamOf', '打夯'],
  ['deductiveReasoningOf', '演绎'], ['galileoInclineOf', '伽利略'],
  ['energyConversionOf', '相互转化'], ['mechanicalEnergyOf', '机械能是什么'],
  ['conservationDeriveOf', '推导'], ['conservationLawOf', '机械能守恒定律'],
  ['conservationExamplePendulumOf', '摆长'], ['conservationMeaningOf', '守恒定律的意义'],
  ['expIdeaOf', '实验思路'], ['expMeasureOf', '物理量的测量'],
  ['expCaseFreefallOf', '打点计时器'], ['expCaseAirtrackOf', '气垫导轨'],
  ['chapterSummaryOf', '本章主线'],
];
eq(OBJ_PROBE.length, 29, 'OBJ_PROBE 29 项');
for (const [fn, q] of OBJ_PROBE) {
  const r = M[fn](q);
  eq(keysOf(r), Q4K, `${fn}(${q}) 命中字段集`);
  nonEmpty(r && r['对象'], `${fn}(${q}) 对象非空`);
  const e = M[fn]('XYZQQQ');
  eq(keysOf(e), Q4K + ',说明', `${fn} 未命中落 EMPTY`);
  nonEmpty(e && e['说明'], `${fn} 未命中说明非空`);
}
for (const [fn] of OBJ_PROBE) fnNull(fn);
for (const fn of EXPECT_FN) fnNull(fn);

// layerOf
lf('机械能守恒', '守恒层', ['守恒', '打点计时器', '光电门', '气垫导轨', '纸带', '遮光条', '验证']);
lf('重力势能', '能量层', ['重力势能', '弹性势能', '动能定理', '参考平面', '位能', 'mgh', '½mv²']);
lf('功率', '功层', ['功和功率', '正功', '负功', '总功', '焦耳', '瓦特', '额定功率', '换挡', '牵引力', '标量']);
lf('打点计时器', '守恒层', ['机械能', '守恒']);
lf('动能定理', '能量层', ['动能']);
lf('换挡', '功层', ['功率']);
lfe('XYZQQQ', '未匹配到任何一层');
lfe('热力学第一定律', '未匹配到任何一层');

// crossLayerOf
eq(keysOf(M.crossLayerOf('三层贯通')), Q4K, 'crossLayerOf 命中字段集');
eq(M.crossLayerOf('三层贯通'), M.CROSS_LAYER, 'crossLayerOf 命中 CROSS_LAYER');
eq(keysOf(M.crossLayerOf('推理链')), Q4K, 'crossLayerOf 同义命中');
fnEmpty('crossLayerOf', 'XYZQQQ', Q4K, '未匹配');

// exerciseOf 全量
const TAG = { S1_EXERCISES: '8.1', S2_EXERCISES: '8.2', S3_EXERCISES: '8.3', S4_EXERCISES: '8.4', S5_EXERCISES: '8.5', REVIEW_A: '复习A', REVIEW_B: '复习B' };
const EX = [['S1_EXERCISES', M.S1_EXERCISES], ['S2_EXERCISES', M.S2_EXERCISES], ['S3_EXERCISES', M.S3_EXERCISES], ['S4_EXERCISES', M.S4_EXERCISES], ['S5_EXERCISES', M.S5_EXERCISES], ['REVIEW_A', M.REVIEW_A], ['REVIEW_B', M.REVIEW_B]];
let exTotal = 0;
for (const [nm, list] of EX) {
  for (const e of list) {
    exTotal++;
    const key = TAG[nm] + '-' + e.no;
    eq(M.exerciseOf(key), e, `exerciseOf(${key}) 命中`);
  }
}
eq(exTotal, 37, '习题合计 37 题');
eq(keysOf(M.exerciseOf('8.1-8')), EXK + ',说明', 'exerciseOf 题号越界落 EMPTY');
has(M.exerciseOf('8.1-8')['说明'], '7', 'exerciseOf 题号越界说明含题数');
eq(M.exerciseOf('马拉雪橇'), M.S1_EXERCISES[0], 'exerciseOf 关键词命中 8.1-1');
eq(M.exerciseOf('沿不同斜面'), M.S2_EXERCISES[0], 'exerciseOf 关键词命中 8.2-1');
eq(M.exerciseOf('子弹'), M.S3_EXERCISES[2], 'exerciseOf 关键词命中 8.3-3');
eq(M.exerciseOf('喷泉'), M.S4_EXERCISES[5], 'exerciseOf 关键词命中 8.4-6');
eq(M.exerciseOf('托盘和砝码'), M.S5_EXERCISES[1], 'exerciseOf 关键词命中 8.5-2');
eq(M.exerciseOf('半圆形导轨'), M.REVIEW_A[5], 'exerciseOf 关键词命中 复习A-6');
eq(M.exerciseOf('风力发电机'), M.REVIEW_B[2], 'exerciseOf 关键词命中 复习B-3');
fnEmpty('exerciseOf', 'XYZQQQ', EXK, '未匹配到任何一道题');

// termOf 全量
for (const t of M.TERM_LIST) eq(M.termOf(t['术语']), t, `termOf(${t['术语']}) 命中`);
eq(M.termOf('什么是机械能守恒定律')['术语'], '机械能守恒定律', 'termOf 输入含术语');
eq(M.termOf('重力势')['术语'], '重力势能', 'termOf 术语含输入');
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');

// numberOf 全量
for (const n of M.NUM_LIST) eq(M.numberOf(n['对象']), n, `numberOf(${n['对象']}) 命中`);
eq(M.numberOf('功的单位焦耳')['数值'], '1 J = 1 N·m', 'numberOf 对象含输入');
eq(M.numberOf('2 000 J')['对象'], '例题 1 中拉力做的功（8.1）', 'numberOf 数值精确');
eq(M.numberOf('例题1中拉力做的功（8.1）是多少')['数值'], '2 000 J', 'numberOf 输入含对象');
eq(M.numberOf('1 800')['对象'], '例题 2 中汽车受到的阻力（8.1）', 'numberOf 数值包含');
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');

// trapOf 全量
for (const t of M.TRAPS) eq(M.trapOf(t['q']), t, `trapOf(${t['q'].slice(0, 14)}…) 命中`);
eq(M.trapOf('功是矢量')['ok'], false, 'trapOf 题干含输入');
eq(M.trapOf('判断：功是矢量，既有大小又有方向。')['ok'], false, 'trapOf 输入含题干');
eq(M.trapOf('对')['a'], '对', 'trapOf 四值「对」');
eq(M.trapOf('错')['a'], '错', 'trapOf 四值「错」');
eq(M.trapOf('XYZQQQ'), null, 'trapOf 未命中 null');

// ── 板块 7 TRAPS 全量校验 ─────────────────────────────
const checkTraps = (list, name, n, yes, no) => {
  eq(list.length, n, `${name} ${n} 条`);
  let y = 0, k = 0;
  const qs = new Set();
  for (let i = 0; i < list.length; i++) {
    const t = list[i];
    eq(keysOf(t), TPK, `${name}[${i}] 字段集`);
    nonEmpty(t['q'], `${name}[${i}] 题干非空`);
    ok(t['a'] === '对' || t['a'] === '错', `${name}[${i}] 答案为对/错（${t['a']}）`);
    nonEmpty(t['why'], `${name}[${i}] 解析非空`);
    ok(t['why'].length >= 6, `${name}[${i}] 解析不少于 6 字`);
    eq(t['ok'], t['a'] === '对', `${name}[${i}] ok 与答案一致`);
    ok(/[。？]$/.test(t['q']), `${name}[${i}] 题干带句末标点`);
    ok(!qs.has(t['q']), `${name}[${i}] 题干唯一`);
    qs.add(t['q']);
    if (t['ok']) y++; else k++;
  }
  eq(y, yes, `${name} 对 ${yes} 条`);
  eq(k, no, `${name} 错 ${no} 条`);
};
checkTraps(M.TRAPS_PROP, 'TRAPS_PROP', 12, 3, 9);
checkTraps(M.TRAPS_INTER, 'TRAPS_INTER', 12, 7, 5);
checkTraps(M.TRAPS_COMP, 'TRAPS_COMP', 12, 5, 7);
checkTraps(M.TRAPS, 'TRAPS', 36, 15, 21);
eq(M.TRAPS.length, M.TRAPS_PROP.length + M.TRAPS_INTER.length + M.TRAPS_COMP.length, 'TRAPS 为三组合并');
eq(M.TRAPS[0], M.TRAPS_PROP[0], 'TRAPS 首条来自 PROP');
eq(M.TRAPS[12], M.TRAPS_INTER[0], 'TRAPS 第 13 条来自 INTER');
eq(M.TRAPS[24], M.TRAPS_COMP[0], 'TRAPS 第 25 条来自 COMP');
const allQ = new Set(M.TRAPS.map((t) => t['q']));
eq(allQ.size, 36, 'TRAPS 36 条题干互不重复');

// ── 板块 8 汇总 ───────────────────────────────────────
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
