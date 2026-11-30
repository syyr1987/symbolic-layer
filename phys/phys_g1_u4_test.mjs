// ============================================================
// 物理事实层测试 · 必修第一册 第四章 运动和力的关系
// ============================================================
import * as M from './phys_g1_u4.mjs';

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
  has(r && r['说明'], hintSub, `fnEmpty(${fn}) 说明含 ${hintSub}`);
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

// ============================================================
// 板块 0：导出清单与函数类型
// ============================================================
const EXPECT_OBJ = [
  'Q4F', 'LFF', 'TF', 'NMF', 'LAYERS',
  'UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP',
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO', 'S5_INTRO', 'S6_INTRO',
  'FORCE_AND_MOTION', 'IDEAL_EXPERIMENT', 'NEWTON_FIRST', 'INERTIA', 'INERTIAL_FRAME',
  'EXP_DESIGN', 'EXP_MEASURE', 'EXP_CASE1', 'EXP_CASE2', 'EXP_PROCEDURE', 'EXP_ANALYSIS',
  'NEWTON_SECOND', 'FORCE_UNIT', 'CAR_EXAMPLE', 'TRAIN_EXAMPLE', 'DYNAMIC_MASS',
  'UNIT_SYSTEM', 'SI_BASE', 'UNIT_CHECK', 'BASE_UNIT_DEF',
  'APPLY_TWO_WAYS', 'APPLY_FORCE_TO_MOTION', 'APPLY_MOTION_TO_FORCE',
  'CURLING_EXAMPLE', 'SKIER_EXAMPLE', 'WEIGHT_MEASURE', 'OVERWEIGHT', 'WEIGHTLESS',
  'COMPLETE_WEIGHTLESS', 'ELEVATOR_EXAMPLE', 'WEIGHTLESS_APPLY',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'S5_EXERCISES', 'S6_EXERCISES',
  'REVIEW_A', 'REVIEW_B', 'TERM_LIST', 'NUM_LIST',
  'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
];
const EXPECT_FN = [
  'layerOf',
  'forceAndMotionOf', 'idealExperimentOf', 'newtonFirstOf', 'inertiaOf', 'inertialFrameOf',
  'expDesignOf', 'expMeasureOf', 'expCase1Of', 'expCase2Of', 'expProcedureOf', 'expAnalysisOf',
  'newtonSecondOf', 'forceUnitOf', 'carExampleOf', 'trainExampleOf', 'dynamicMassOf',
  'unitSystemOf', 'siBaseOf', 'unitCheckOf', 'baseUnitDefOf',
  'applyTwoWaysOf', 'applyForceToMotionOf', 'applyMotionToForceOf',
  'curlingExampleOf', 'skierExampleOf', 'weightMeasureOf', 'overweightOf', 'weightlessOf',
  'completeWeightlessOf', 'elevatorExampleOf', 'weightlessApplyOf', 'crossLayerOf',
  'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

eq(Object.keys(M).length, 98, '导出总数 98');
eq(EXPECT_OBJ.length, 61, '非函数清单 61 项');
eq(EXPECT_FN.length, 37, '函数清单 37 项');
for (const k of EXPECT_OBJ) ok(M[k] != null, `${k} 存在`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `${k} 是函数`);
eq(EXPECT_OBJ.filter((k) => typeof M[k] !== 'function').length, 61, '非函数个数 61');
eq(EXPECT_FN.filter((k) => typeof M[k] === 'function').length, 37, '函数个数 37');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// 覆盖率锚点：必须写成显式 M.XXX 列表，不能用 map
const COVER = [
  M.layerOf,
  M.forceAndMotionOf, M.idealExperimentOf, M.newtonFirstOf, M.inertiaOf, M.inertialFrameOf,
  M.expDesignOf, M.expMeasureOf, M.expCase1Of, M.expCase2Of, M.expProcedureOf, M.expAnalysisOf,
  M.newtonSecondOf, M.forceUnitOf, M.carExampleOf, M.trainExampleOf, M.dynamicMassOf,
  M.unitSystemOf, M.siBaseOf, M.unitCheckOf, M.baseUnitDefOf,
  M.applyTwoWaysOf, M.applyForceToMotionOf, M.applyMotionToForceOf,
  M.curlingExampleOf, M.skierExampleOf, M.weightMeasureOf, M.overweightOf, M.weightlessOf,
  M.completeWeightlessOf, M.elevatorExampleOf, M.weightlessApplyOf, M.crossLayerOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 37, '函数覆盖率锚点 37 个');
for (const f of COVER) ok(typeof f === 'function', '函数覆盖率锚点存在');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO, M.S6_INTRO,
  M.FORCE_AND_MOTION, M.IDEAL_EXPERIMENT, M.NEWTON_FIRST, M.INERTIA, M.INERTIAL_FRAME,
  M.EXP_DESIGN, M.EXP_MEASURE, M.EXP_CASE1, M.EXP_CASE2, M.EXP_PROCEDURE, M.EXP_ANALYSIS,
  M.NEWTON_SECOND, M.FORCE_UNIT, M.CAR_EXAMPLE, M.TRAIN_EXAMPLE, M.DYNAMIC_MASS,
  M.UNIT_SYSTEM, M.SI_BASE, M.UNIT_CHECK, M.BASE_UNIT_DEF,
  M.APPLY_TWO_WAYS, M.APPLY_FORCE_TO_MOTION, M.APPLY_MOTION_TO_FORCE,
  M.CURLING_EXAMPLE, M.SKIER_EXAMPLE, M.WEIGHT_MEASURE, M.OVERWEIGHT, M.WEIGHTLESS,
  M.COMPLETE_WEIGHTLESS, M.ELEVATOR_EXAMPLE, M.WEIGHTLESS_APPLY,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.S6_EXERCISES,
  M.REVIEW_A, M.REVIEW_B, M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
];
eq(COVER_OBJ.length, 61, '对象覆盖率锚点 61 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ============================================================
// 板块 1：章扉页与骨架
// ============================================================
objOf('UNIT_OPENING', '章,名称,册,书页,pdf页,引言,问题,sections,说明', [
  ['名称', '运动和力的关系'],
  ['册', '必修第一册'],
  ['书页', '83'],
  ['引言', '阿西莫夫'],
  ['问题', '牛顿第一定律'],
  ['说明', '牛顿第二定律'],
]);
eq(M.UNIT_OPENING.pdf页, 88, 'UNIT_OPENING.pdf页 88');
eq(M.UNIT_OPENING.sections.length, 6, 'UNIT_OPENING 六节');
has(M.UNIT_OPENING.sections[0], '4.1', 'UNIT_OPENING.sections[0] 4.1');
has(M.UNIT_OPENING.sections[5], '4.6', 'UNIT_OPENING.sections[5] 4.6');
has(M.UNIT_OPENING.sections[4], '4.5', 'UNIT_OPENING.sections[4] 4.5');
has(M.UNIT_OPENING.sections[1], '4.2', 'UNIT_OPENING.sections[1] 4.2');

objOf('UNIT_SKELETON', '章,三层,节归属,合并依据,单一判据', [
  ['三层', '定性层'],
  ['单一判据', '运动状态变没变'],
  ['合并依据', '4.2 与 4.3'],
]);
eq(M.UNIT_SKELETON.三层.length, 3, 'UNIT_SKELETON 三层');
eq(M.UNIT_SKELETON.三层.join(','), '定性层,定量层,应用层', 'UNIT_SKELETON 三层名');
eq(M.UNIT_SKELETON.节归属.length, 3, 'UNIT_SKELETON 三条节归属');
has(M.UNIT_SKELETON.节归属[0], '4.1', '节归属[0] 4.1');
has(M.UNIT_SKELETON.节归属[1], '4.2 与 4.3、4.4', '节归属[1] 4.2 与 4.3、4.4');
has(M.UNIT_SKELETON.节归属[2], '4.5 与 4.6', '节归属[2] 4.5 与 4.6');
has(M.UNIT_SKELETON.合并依据, '4.2 就是 4.3 的实验来源', '合并依据 4.2 与 4.3');
has(M.UNIT_SKELETON.合并依据, 'k = 1', '合并依据 k = 1');
has(M.UNIT_SKELETON.合并依据, '4.6 全篇用的是 4.5 给出的两条路径', '合并依据 4.6 用 4.5 两条路径');
has(M.UNIT_SKELETON.合并依据, '4.1 独立', '合并依据 4.1 独立');
has(M.UNIT_SKELETON.单一判据, 'a = F合/m', '单一判据 a = F合/m');
has(M.UNIT_SKELETON.单一判据, '合力为零', '单一判据 合力为零');
has(M.UNIT_SKELETON.单一判据, '已知力求运动', '单一判据 已知力求运动');

objOf('CONCEPT_MAP', '核心量,三个规律,依据,注意', [
  ['核心量', 'F 合力'],
  ['三个规律', 'F = ma'],
  ['注意', '惯性参考系'],
]);
eq(M.CONCEPT_MAP.核心量.length, 7, 'CONCEPT_MAP 七个核心量');
eq(M.CONCEPT_MAP.三个规律.length, 3, 'CONCEPT_MAP 三个规律');
has(M.CONCEPT_MAP.核心量.join(' '), '加速度', 'CONCEPT_MAP 核心量含加速度');
has(M.CONCEPT_MAP.三个规律[1], 'x = v0t + ½at²', 'CONCEPT_MAP 规律含运动学');
has(M.CONCEPT_MAP.依据, '国际单位制', 'CONCEPT_MAP 依据含国际单位制');

eq(M.LAYERS.length, 3, 'LAYERS 3 层');
eq(M.LAYERS.map((l) => l['层']).join(','), '定性层,定量层,应用层', 'LAYERS 层名');
for (let i = 0; i < 3; i++) {
  eq(keysOf(M.LAYERS[i]), LFK, `LAYERS[${i}] 字段集`);
  for (const f of ['层', '核心问题', '判据', '边界']) nonEmpty(M.LAYERS[i][f], `LAYERS[${i}].${f} 非空`);
}
has(M.LAYERS[0]['核心问题'], '力和运动', 'LAYERS[0] 核心问题 力和运动');
has(M.LAYERS[1]['核心问题'], '比例', 'LAYERS[1] 核心问题 比例');
has(M.LAYERS[2]['核心问题'], '怎么用', 'LAYERS[2] 核心问题 怎么用');
has(M.LAYERS[0]['判据'], '牛顿第一定律', 'LAYERS[0] 判据含牛顿第一定律');
has(M.LAYERS[1]['判据'], '牛顿第二定律', 'LAYERS[1] 判据含牛顿第二定律');
has(M.LAYERS[2]['判据'], '超重', 'LAYERS[2] 判据含超重');

objOf('S1_INTRO', Q4K, [['对象', '4.1'], ['要点', '理想实验']]);
objOf('S2_INTRO', Q4K, [['对象', '4.2'], ['要点', '控制变量']]);
objOf('S3_INTRO', Q4K, [['对象', '4.3'], ['要点', '牛顿第二定律']]);
objOf('S4_INTRO', Q4K, [['对象', '4.4'], ['要点', '基本单位']]);
objOf('S5_INTRO', Q4K, [['对象', '4.5'], ['要点', '两类基本问题']]);
objOf('S6_INTRO', Q4K, [['对象', '4.6'], ['要点', '超重']]);
has(M.S1_INTRO['注意'], '惯性系', 'S1_INTRO 注意含惯性系');
has(M.S2_INTRO['注意'], 'a-1/m', 'S2_INTRO 注意含 a-1/m');
has(M.S3_INTRO['注意'], '合力', 'S3_INTRO 注意含合力');
has(M.S4_INTRO['注意'], '导出单位', 'S4_INTRO 注意含导出单位');
has(M.S5_INTRO['注意'], '正交分解', 'S5_INTRO 注意含正交分解');
has(M.S6_INTRO['注意'], '加速度方向', 'S6_INTRO 注意含加速度方向');

// ============================================================
// 板块 2：定性层（5 对象 + 4.1 习题）
// ============================================================
objOf('FORCE_AND_MOTION', Q4K, [['对象', '力与运动'], ['依据', '亚里士多德'], ['要点', '力是维持运动的原因'], ['注意', '摩擦']]);
objOf('IDEAL_EXPERIMENT', Q4K, [['对象', '理想斜面实验'], ['依据', '伽利略'], ['要点', '倾角'], ['注意', '理想实验']]);
objOf('NEWTON_FIRST', Q4K, [['对象', '牛顿第一定律'], ['依据', '笛卡儿'], ['要点', '力是改变物体运动状态的原因'], ['注意', '惯性参考系']]);
objOf('INERTIA', Q4K, [['对象', '惯性'], ['要点', '质量'], ['注意', '把惯性当成力']]);
objOf('INERTIAL_FRAME', Q4K, [['对象', '惯性参考系'], ['依据', '非惯性系'], ['要点', '惯性系'], ['注意', '参考系']]);
has(M.INERTIA['要点'], '唯一量度是质量', 'INERTIA 要点 唯一量度是质量');
has(M.NEWTON_FIRST['要点'], '两层含义', 'NEWTON_FIRST 要点 两层含义');
has(M.IDEAL_EXPERIMENT['要点'], '0°', 'IDEAL_EXPERIMENT 要点 0°');
has(M.INERTIAL_FRAME['注意'], '惯性系的标准', 'INERTIAL_FRAME 注意 惯性系的标准');
checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 3);
has(M.S1_EXERCISES[0].question, '飞机投弹', 'S1_EXERCISES[0] 题干 飞机投弹');
has(M.S1_EXERCISES[1].question, '倾角减小至 0°', 'S1_EXERCISES[1] 题干 倾角减小至 0°');
has(M.S1_EXERCISES[2].question, '惯性', 'S1_EXERCISES[2] 题干 惯性');
has(M.S1_EXERCISES[0].answer, '惯性', 'S1_EXERCISES[0] 答案 惯性');

// ============================================================
// 板块 3：定量层（15 对象 + 4.2 / 4.3 / 4.4 习题）
// ============================================================
objOf('EXP_DESIGN', Q4K, [['对象', '实验思路'], ['要点', '控制变量'], ['注意', '控制变量法']]);
objOf('EXP_MEASURE', Q4K, [['对象', '三个物理量'], ['依据', '天平'], ['要点', '远小于'], ['注意', '匀速直线运动']]);
objOf('EXP_CASE1', Q4K, [['对象', '参考案例 1'], ['要点', '位移和时间'], ['注意', '静止']]);
objOf('EXP_CASE2', Q4K, [['对象', '参考案例 2'], ['依据', '传感器'], ['要点', '速度传感器'], ['注意', '测量手段']]);
objOf('EXP_PROCEDURE', Q4K, [['对象', '进行实验'], ['要点', '接通电源'], ['注意', '释放小车']]);
objOf('EXP_ANALYSIS', Q4K, [['对象', '数据分析'], ['要点', '过原点的直线'], ['注意', '1/m²']]);
objOf('NEWTON_SECOND', Q4K, [['对象', '牛顿第二定律'], ['要点', '合力'], ['注意', '矢量式']]);
objOf('FORCE_UNIT', Q4K, [['对象', '力的单位'], ['要点', '1 N = 1 kg·m/s²'], ['注意', '国际单位制']]);
objOf('CAR_EXAMPLE', Q4K, [['对象', '汽车'], ['依据', '1100 kg'], ['要点', '437 N'], ['注意', '方向']]);
objOf('TRAIN_EXAMPLE', Q4K, [['对象', '列车'], ['要点', 'g tan θ'], ['注意', '加速度相同']]);
objOf('DYNAMIC_MASS', Q4K, [['对象', '动力学方法测质量'], ['依据', '天宫一号'], ['要点', '质量测量仪'], ['注意', '完全失重']]);
objOf('UNIT_SYSTEM', Q4K, [['对象', '力学单位制'], ['要点', '导出单位'], ['注意', '基本单位']]);
objOf('SI_BASE', Q4K, [['对象', '国际单位制'], ['依据', '安培'], ['要点', 'm、kg、s'], ['注意', '导出单位']]);
objOf('UNIT_CHECK', Q4K, [['对象', '单位制'], ['要点', '量纲'], ['注意', '圆锥体积']]);
objOf('BASE_UNIT_DEF', Q4K, [['对象', '基本单位的定义'], ['依据', '铯'], ['要点', '自然常数'], ['注意', '7 个基本单位']]);
has(M.EXP_ANALYSIS['注意'], '1/m²', 'EXP_ANALYSIS 注意 1/m²');
has(M.NEWTON_SECOND['依据'], 'a ∝ F/m', 'NEWTON_SECOND 依据 a ∝ F/m');
has(M.FORCE_UNIT['依据'], 'k = 1', 'FORCE_UNIT 依据 k = 1');
has(M.BASE_UNIT_DEF['依据'], '9 192 631 770', 'BASE_UNIT_DEF 依据 铯跃迁周期数');
has(M.BASE_UNIT_DEF['依据'], '299 792 458', 'BASE_UNIT_DEF 依据 光速');
has(M.SI_BASE['依据'], '坎德拉', 'SI_BASE 依据 坎德拉');
eq(M.SI_BASE['依据'].match(/kg|千克/).length > 0, true, 'SI_BASE 依据含千克');

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 2);
has(M.S2_EXERCISES[0].question, '表 3', 'S2_EXERCISES[0] 题干 表 3');
has(M.S2_EXERCISES[0].answer, '0.36 kg', 'S2_EXERCISES[0] 答案 0.36 kg');
has(M.S2_EXERCISES[1].question, '50 Hz', 'S2_EXERCISES[1] 题干 50 Hz');
has(M.S2_EXERCISES[1].answer, '0.1 s', 'S2_EXERCISES[1] 答案 0.1 s');
checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 6);
has(M.S3_EXERCISES[0].answer, '合力', 'S3_EXERCISES[0] 答案 合力');
has(M.S3_EXERCISES[1].answer, '3 倍', 'S3_EXERCISES[1] 答案 3 倍');
has(M.S3_EXERCISES[2].answer, '12 N', 'S3_EXERCISES[2] 答案 12 N');
has(M.S3_EXERCISES[3].question, '90°', 'S3_EXERCISES[3] 题干 90°');
has(M.S3_EXERCISES[4].answer, '15 N', 'S3_EXERCISES[4] 答案 15 N');
has(M.S3_EXERCISES[5].question, '4.3-8', 'S3_EXERCISES[5] 题干 4.3-8');
checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 5);
has(M.S4_EXERCISES[0].answer, '20 N', 'S4_EXERCISES[0] 答案 20 N');
has(M.S4_EXERCISES[1].answer, '2×10⁴', 'S4_EXERCISES[1] 答案 2×10⁴');
has(M.S4_EXERCISES[2].answer, '3×10³ kg', 'S4_EXERCISES[2] 答案 3×10³ kg');
has(M.S4_EXERCISES[3].question, '54 km/h', 'S4_EXERCISES[3] 题干 54 km/h');
has(M.S4_EXERCISES[4].question, '焦耳', 'S4_EXERCISES[4] 题干 焦耳');

// ============================================================
// 板块 4：应用层（11 对象 + CROSS_LAYER + 4.5 / 4.6 习题）
// ============================================================
objOf('APPLY_TWO_WAYS', Q4K, [['对象', '两类基本问题'], ['要点', '桥梁'], ['注意', '方向相反']]);
objOf('APPLY_FORCE_TO_MOTION', Q4K, [['对象', '从受力确定运动情况'], ['要点', '受力分析'], ['注意', '坐标系']]);
objOf('APPLY_MOTION_TO_FORCE', Q4K, [['对象', '从运动确定受力情况'], ['要点', '运动学公式求 a'], ['注意', '合力']]);
objOf('CURLING_EXAMPLE', Q4K, [['对象', '冰壶'], ['依据', '3.4 m/s'], ['要点', '28.9 m'], ['注意', 'μg']]);
objOf('SKIER_EXAMPLE', Q4K, [['对象', '滑雪者'], ['依据', '75 kg'], ['要点', '75 N'], ['注意', '正交分解']]);
objOf('WEIGHT_MEASURE', Q4K, [['对象', '重力的测量'], ['要点', '测力计'], ['注意', '静止']]);
objOf('OVERWEIGHT', Q4K, [['对象', '超重'], ['要点', 'm(g + a)'], ['注意', '重力']]);
objOf('WEIGHTLESS', Q4K, [['对象', '失重'], ['要点', 'm(g − a)'], ['注意', '仍然受重力']]);
objOf('COMPLETE_WEIGHTLESS', Q4K, [['对象', '完全失重'], ['要点', 'a = g'], ['注意', '不是不受重力']]);
objOf('ELEVATOR_EXAMPLE', Q4K, [['对象', '电梯'], ['依据', '60 kg'], ['要点', '603 N'], ['注意', '牛顿第三定律']]);
objOf('WEIGHTLESS_APPLY', Q4K, [['对象', '超重失重'], ['依据', '火箭'], ['要点', '液体'], ['注意', '工程']]);
has(M.CURLING_EXAMPLE['要点'], 'μg', 'CURLING_EXAMPLE 要点 μg');
has(M.SKIER_EXAMPLE['要点'], '650 N', 'SKIER_EXAMPLE 要点 650 N');
has(M.WEIGHT_MEASURE['依据'], 'G = mg', 'WEIGHT_MEASURE 依据 G = mg');
has(M.ELEVATOR_EXAMPLE['要点'], '603 N', 'ELEVATOR_EXAMPLE 要点 603 N');
has(M.WEIGHTLESS_APPLY['依据'], '液滴呈球形', 'WEIGHTLESS_APPLY 依据 液滴呈球形');

objOf('CROSS_LAYER', Q4K, [['对象', '三层'], ['依据', '定性层'], ['要点', '加速度'], ['注意', '判层']]);
has(M.CROSS_LAYER['依据'], '定量层', 'CROSS_LAYER 依据含定量层');
has(M.CROSS_LAYER['依据'], '应用层', 'CROSS_LAYER 依据含应用层');
has(M.CROSS_LAYER['要点'], 'a = F合/m', 'CROSS_LAYER 要点 a = F合/m');

checkEx(M.S5_EXERCISES, 'S5_EXERCISES', 4);
has(M.S5_EXERCISES[0].question, '60°', 'S5_EXERCISES[0] 题干 60°');
has(M.S5_EXERCISES[0].answer, '86.6 N', 'S5_EXERCISES[0] 答案 86.6 N');
has(M.S5_EXERCISES[1].question, '气囊', 'S5_EXERCISES[1] 题干 气囊');
has(M.S5_EXERCISES[1].answer, '0.492', 'S5_EXERCISES[1] 答案 0.492');
has(M.S5_EXERCISES[2].question, '17.2 m', 'S5_EXERCISES[2] 题干 17.2 m');
has(M.S5_EXERCISES[2].answer, '0.65', 'S5_EXERCISES[2] 答案 0.65');
has(M.S5_EXERCISES[3].question, '油桶', 'S5_EXERCISES[3] 题干 油桶');
has(M.S5_EXERCISES[3].answer, 'g tan 30°', 'S5_EXERCISES[3] 答案 g tan 30°');
checkEx(M.S6_EXERCISES, 'S6_EXERCISES', 5);
has(M.S6_EXERCISES[0].answer, '完全失重', 'S6_EXERCISES[0] 答案 完全失重');
has(M.S6_EXERCISES[1].question, '蹦极', 'S6_EXERCISES[1] 题干 蹦极');
has(M.S6_EXERCISES[2].answer, '45 N', 'S6_EXERCISES[2] 答案 45 N');
has(M.S6_EXERCISES[3].question, '76 m', 'S6_EXERCISES[3] 题干 76 m');
has(M.S6_EXERCISES[3].answer, '17.1', 'S6_EXERCISES[3] 答案 17.1');
has(M.S6_EXERCISES[4].question, '电梯', 'S6_EXERCISES[4] 题干 电梯');
has(M.S6_EXERCISES[4].answer, 'G1', 'S6_EXERCISES[4] 答案 G1');

// ============================================================
// 板块 5：章末小结、复习与提高、术语、数值
// ============================================================
objOf('CHAPTER_SUMMARY', '节,书页,导语,方法,概念梳理,实验工具,研究方法,态度责任,注意', [
  ['节', '第四章'],
  ['书页', '83-115'],
  ['导语', '牛顿第二定律'],
  ['注意', '三层划分'],
]);
eq(M.CHAPTER_SUMMARY.方法.length, 4, 'CHAPTER_SUMMARY 方法 4 条');
eq(M.CHAPTER_SUMMARY.概念梳理.length, 8, 'CHAPTER_SUMMARY 概念梳理 8 条');
eq(M.CHAPTER_SUMMARY.实验工具.length, 6, 'CHAPTER_SUMMARY 实验工具 6 条');
eq(M.CHAPTER_SUMMARY.研究方法.length, 4, 'CHAPTER_SUMMARY 研究方法 4 条');
eq(M.CHAPTER_SUMMARY.态度责任.length, 4, 'CHAPTER_SUMMARY 态度责任 4 条');
has(M.CHAPTER_SUMMARY.方法.join(' '), '理想实验', 'SUMMARY 方法含理想实验');
has(M.CHAPTER_SUMMARY.方法.join(' '), '控制变量', 'SUMMARY 方法含控制变量');
has(M.CHAPTER_SUMMARY.方法.join(' '), '图像法', 'SUMMARY 方法含图像法');
has(M.CHAPTER_SUMMARY.概念梳理.join(' '), '惯性参考系', 'SUMMARY 概念梳理含惯性参考系');
has(M.CHAPTER_SUMMARY.概念梳理.join(' '), '完全失重', 'SUMMARY 概念梳理含完全失重');
has(M.CHAPTER_SUMMARY.实验工具.join(' '), '打点计时器', 'SUMMARY 实验工具含打点计时器');
has(M.CHAPTER_SUMMARY.实验工具.join(' '), '力传感器', 'SUMMARY 实验工具含力传感器');
has(M.CHAPTER_SUMMARY.研究方法.join(' '), '化曲为直', 'SUMMARY 研究方法含化曲为直');
has(M.CHAPTER_SUMMARY.研究方法.join(' '), '转换研究对象', 'SUMMARY 研究方法含转换研究对象');
has(M.CHAPTER_SUMMARY.态度责任.join(' '), '亚里士多德', 'SUMMARY 态度责任含亚里士多德');
has(M.CHAPTER_SUMMARY.态度责任.join(' '), '安全带', 'SUMMARY 态度责任含安全带');
has(M.CHAPTER_SUMMARY['注意'], '没有章末小结页', 'SUMMARY 注意 没有章末小结页');

checkEx(M.REVIEW_A, 'REVIEW_A', 9);
has(M.REVIEW_A[0].answer, '质量', 'REVIEW_A[0] 答案 质量');
has(M.REVIEW_A[1].answer, '2.5 N', 'REVIEW_A[1] 答案 2.5 N');
has(M.REVIEW_A[2].answer, '2.5 s', 'REVIEW_A[2] 答案 2.5 s');
has(M.REVIEW_A[3].answer, '8.7×10⁴ kg', 'REVIEW_A[3] 答案 8.7×10⁴ kg');
has(M.REVIEW_A[4].answer, '不可能正确', 'REVIEW_A[4] 答案 不可能正确');
has(M.REVIEW_A[5].question, '37°', 'REVIEW_A[5] 题干 37°');
has(M.REVIEW_A[5].answer, '1.6 m/s²', 'REVIEW_A[5] 答案 1.6 m/s²');
has(M.REVIEW_A[6].question, '双层', 'REVIEW_A[6] 题干 双层');
has(M.REVIEW_A[7].answer, '4 m/s', 'REVIEW_A[7] 答案 4 m/s');
has(M.REVIEW_A[8].question, '竖直加速度测量仪', 'REVIEW_A[8] 题干 竖直加速度测量仪');
has(M.REVIEW_A[8].answer, '0.1 kg', 'REVIEW_A[8] 答案 0.1 kg');
checkEx(M.REVIEW_B, 'REVIEW_B', 7);
has(M.REVIEW_B[0].answer, '2g', 'REVIEW_B[0] 答案 2g');
has(M.REVIEW_B[1].answer, '1.5 N', 'REVIEW_B[1] 答案 1.5 N');
has(M.REVIEW_B[2].question, '120 km/h', 'REVIEW_B[2] 题干 120 km/h');
has(M.REVIEW_B[2].answer, '干沥青', 'REVIEW_B[2] 答案 干沥青');
has(M.REVIEW_B[3].answer, '0.4', 'REVIEW_B[3] 答案 0.4');
has(M.REVIEW_B[4].answer, 'g tan θ', 'REVIEW_B[4] 答案 g tan θ');
has(M.REVIEW_B[5].question, '4 kg', 'REVIEW_B[5] 题干 4 kg');
has(M.REVIEW_B[6].answer, '129 N', 'REVIEW_B[6] 答案 129 N');
has(M.REVIEW_B[6].answer, '0.55 m', 'REVIEW_B[6] 答案 0.55 m');

eq(M.TERM_LIST.length, 15, 'TERM_LIST 15 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  for (const f of ['术语', '定义', '要点', '注意']) nonEmpty(t[f], `TERM_LIST[${i}].${f} 非空`);
  if (i > 0) ok(M.TERM_LIST[i - 1]['术语'].length >= t['术语'].length, `TERM_LIST 长度降序 [${i}]`);
}
eq(M.TERM_LIST[M.TERM_LIST.length - 1]['术语'].length, 2, 'TERM_LIST 末条为 2 字术语');
has(M.TERM_LIST.map((t) => t['术语']).join(' '), '牛顿第一定律', 'TERM_LIST 含牛顿第一定律');
has(M.TERM_LIST.map((t) => t['术语']).join(' '), '完全失重', 'TERM_LIST 含完全失重');
has(M.TERM_LIST.map((t) => t['术语']).join(' '), '导出单位', 'TERM_LIST 含导出单位');

eq(M.NUM_LIST.length, 50, 'NUM_LIST 50 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  for (const f of ['对象', '数值', '含义', '注意']) nonEmpty(n[f], `NUM_LIST[${i}].${f} 非空`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头（实际 ${n['对象']}）`);
}
const seenNum = new Set();
for (const n of M.NUM_LIST) {
  ok(!seenNum.has(n['数值']), `NUM_LIST 数值唯一（重复 ${n['数值']}）`);
  seenNum.add(n['数值']);
}
eq(seenNum.size, 50, 'NUM_LIST 数值去重后 50 条');
has(M.NUM_LIST.map((n) => n['对象']).join(' '), '国际单位制基本单位的个数', 'NUM_LIST 含基本单位个数');

// ============================================================
// 板块 6：查询函数
// ============================================================
const probes = [
  ['forceAndMotionOf', '亚里士多德', Q4K, '可问亚里士多德'],
  ['idealExperimentOf', '理想实验', Q4K, '可问理想实验'],
  ['newtonFirstOf', '牛顿第一定律', Q4K, '可问牛顿第一定律'],
  ['inertiaOf', '惯性', Q4K, '可问惯性'],
  ['inertialFrameOf', '惯性参考系', Q4K, '可问惯性参考系'],
  ['expDesignOf', '实验思路', Q4K, '可问实验思路'],
  ['expMeasureOf', '物理量的测量', Q4K, '可问三个物理量怎么测'],
  ['expCase1Of', '参考案例 1', Q4K, '可问参考案例 1'],
  ['expCase2Of', '力传感器', Q4K, '可问参考案例 2'],
  ['expProcedureOf', '进行实验', Q4K, '可问进行实验'],
  ['expAnalysisOf', '数据分析', Q4K, '可问数据分析'],
  ['newtonSecondOf', '牛顿第二定律', Q4K, '可问牛顿第二定律'],
  ['forceUnitOf', '力的单位', Q4K, '可问力的单位'],
  ['carExampleOf', '汽车', Q4K, '可问例题 1 汽车'],
  ['trainExampleOf', '列车', Q4K, '可问例题 2 列车'],
  ['dynamicMassOf', '天宫一号', Q4K, '可问用动力学方法测质量'],
  ['unitSystemOf', '单位制', Q4K, '可问单位制'],
  ['siBaseOf', '国际单位制', Q4K, '可问国际单位制'],
  ['unitCheckOf', '单位制检查', Q4K, '可问用单位制检查结果'],
  ['baseUnitDefOf', '秒的定义', Q4K, '可问秒的定义'],
  ['applyTwoWaysOf', '两类基本问题', Q4K, '可问两类基本问题'],
  ['applyForceToMotionOf', '从受力确定运动情况', Q4K, '可问从受力确定运动情况'],
  ['applyMotionToForceOf', '从运动确定受力情况', Q4K, '可问从运动确定受力情况'],
  ['curlingExampleOf', '冰壶', Q4K, '可问冰壶例题'],
  ['skierExampleOf', '滑雪', Q4K, '可问滑雪者例题'],
  ['weightMeasureOf', '重力的测量', Q4K, '可问重力的测量'],
  ['overweightOf', '超重', Q4K, '可问超重'],
  ['weightlessOf', '失重', Q4K, '可问失重'],
  ['completeWeightlessOf', '完全失重', Q4K, '可问完全失重'],
  ['elevatorExampleOf', '电梯', Q4K, '可问电梯例题'],
  ['weightlessApplyOf', '航天器', Q4K, '可问航天器'],
  ['crossLayerOf', '三层贯通', Q4K, '可问三层贯通'],
];

for (const [fn, q, fld, hint] of probes) {
  fnNull(fn);
  const r = M[fn](q);
  ok(r != null, `${fn}(${q}) 非空`);
  eq(keysOf(r), fld, `${fn}(${q}) 字段集`);
  const e = M[fn]('XYZQQQ');
  eq(keysOf(e), fld + ',说明', `${fn} EMPTY 字段集`);
  has(e && e['说明'], hint, `${fn} EMPTY 说明含 ${hint}`);
}

// 负向断言不抢跑
eq(keysOf(M.inertiaOf('惯性参考系')), Q4K + ',说明', 'inertiaOf(惯性参考系) 不抢跑');
eq(M.inertialFrameOf('惯性参考系'), M.INERTIAL_FRAME, 'inertialFrameOf 正命中');
eq(keysOf(M.weightlessOf('完全失重')), Q4K + ',说明', 'weightlessOf(完全失重) 不抢跑');
eq(M.completeWeightlessOf('完全失重'), M.COMPLETE_WEIGHTLESS, 'completeWeightlessOf 正命中');
eq(keysOf(M.overweightOf('超重和失重')), Q4K + ',说明', 'overweightOf(超重和失重) 不抢跑');
eq(M.overweightOf('超重'), M.OVERWEIGHT, 'overweightOf 正命中');

// layerOf
fnNull('layerOf');
lf('牛顿第一定律', '定性层', ['牛顿第一定律']);
lf('惯性参考系', '定性层', ['惯性参考系']);
lf('理想实验', '定性层', ['理想斜面实验']);
lf('牛顿第二定律', '定量层', ['牛顿第二定律']);
lf('国际单位制', '定量层', ['国际单位制']);
lf('单位制', '定量层', ['单位制']);
lf('超重', '应用层', ['超重']);
lf('电梯', '应用层', ['电梯']);
lf('从受力确定运动情况', '应用层', ['受力定运动']);
lfe('XYZQQQ', '定性层');
eq(M.layerOf('牛顿第一定律'), M.LAYERS[0], 'layerOf 返回 LAYERS[0]');
eq(M.layerOf('牛顿第二定律'), M.LAYERS[1], 'layerOf 返回 LAYERS[1]');
eq(M.layerOf('超重'), M.LAYERS[2], 'layerOf 返回 LAYERS[2]');

// exerciseOf
fnNull('exerciseOf');
eq(M.exerciseOf('4.1-1'), M.S1_EXERCISES[0], 'exerciseOf 4.1-1');
eq(M.exerciseOf('4.1-3'), M.S1_EXERCISES[2], 'exerciseOf 4.1-3');
eq(M.exerciseOf('4.2-1'), M.S2_EXERCISES[0], 'exerciseOf 4.2-1');
eq(M.exerciseOf('4.2-2'), M.S2_EXERCISES[1], 'exerciseOf 4.2-2');
eq(M.exerciseOf('4.3-1'), M.S3_EXERCISES[0], 'exerciseOf 4.3-1');
eq(M.exerciseOf('4.3-6'), M.S3_EXERCISES[5], 'exerciseOf 4.3-6');
eq(M.exerciseOf('4.4-1'), M.S4_EXERCISES[0], 'exerciseOf 4.4-1');
eq(M.exerciseOf('4.4-5'), M.S4_EXERCISES[4], 'exerciseOf 4.4-5');
eq(M.exerciseOf('4.5-1'), M.S5_EXERCISES[0], 'exerciseOf 4.5-1');
eq(M.exerciseOf('4.5-4'), M.S5_EXERCISES[3], 'exerciseOf 4.5-4');
eq(M.exerciseOf('4.6-1'), M.S6_EXERCISES[0], 'exerciseOf 4.6-1');
eq(M.exerciseOf('4.6-5'), M.S6_EXERCISES[4], 'exerciseOf 4.6-5');
eq(M.exerciseOf('复习A-1'), M.REVIEW_A[0], 'exerciseOf 复习A-1');
eq(M.exerciseOf('复习A-9'), M.REVIEW_A[8], 'exerciseOf 复习A-9');
eq(M.exerciseOf('复习B-1'), M.REVIEW_B[0], 'exerciseOf 复习B-1');
eq(M.exerciseOf('复习B-7'), M.REVIEW_B[6], 'exerciseOf 复习B-7');
fnEmpty('exerciseOf', '4.1-9', 'no,question,answer,keyPoint', '题号');
eq(M.exerciseOf('气囊'), M.S5_EXERCISES[1], 'exerciseOf 关键词 气囊');
eq(M.exerciseOf('蹦极'), M.S6_EXERCISES[1], 'exerciseOf 关键词 蹦极');
fnEmpty('exerciseOf', 'XYZQQQ', 'no,question,answer,keyPoint', '题号');

// termOf
fnNull('termOf');
for (const t of M.TERM_LIST) eq(M.termOf(t['术语']), t, `termOf 全量 ${t['术语']}`);
eq(M.termOf('惯性参考')['术语'], '惯性参考系', 'termOf(惯性参考) 二级命中');
eq(M.termOf('质量是惯性大小的量度')['术语'], '惯性', 'termOf 三级命中');
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');

// numberOf
fnNull('numberOf');
for (const n of M.NUM_LIST) eq(M.numberOf(n['对象']), n, `numberOf 全量 ${n['对象']}`);
eq(M.numberOf('603N')['数值'], '603 N', 'numberOf 数值精确 603N');
eq(M.numberOf('0.51m/s²')['数值'], '0.51 m/s²', 'numberOf 数值精确 0.51');
eq(M.numberOf('603')['数值'], '603 N', 'numberOf 数值包含 603');
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');

// trapOf
fnNull('trapOf');
for (const t of M.TRAPS) eq(M.trapOf(t.q), t, `trapOf 全量 ${t.q}`);
eq(M.trapOf('速度越大的汽车惯性越大。')['ok'], false, 'trapOf 错项命中');
eq(M.trapOf('惯性大小的唯一量度是质量。')['ok'], true, 'trapOf 对项命中');
eq(M.trapOf('惯性大小的唯一量度')['ok'], true, 'trapOf 二级包含命中');
eq(M.trapOf('判断题：惯性大小的唯一量度是质量。')['ok'], true, 'trapOf 三级反向包含命中');
eq(M.trapOf('XYZQQQ'), null, 'trapOf 未命中 null');

// ============================================================
// 板块 7：TRAPS 全量校验
// ============================================================
eq(M.TRAPS_PROP.length, 30, 'TRAPS_PROP 30 条');
eq(M.TRAPS_INTER.length, 30, 'TRAPS_INTER 30 条');
eq(M.TRAPS_COMP.length, 40, 'TRAPS_COMP 40 条');
eq(M.TRAPS.length, 100, 'TRAPS 合计 100 条');
eq(M.TRAPS.length, M.TRAPS_PROP.length + M.TRAPS_INTER.length + M.TRAPS_COMP.length, 'TRAPS 合并长度一致');

const rightAll = M.TRAPS.filter((t) => t.a === '对').length;
eq(rightAll, 70, 'TRAPS 对 70 条');
eq(M.TRAPS.length - rightAll, 30, 'TRAPS 错 30 条');
eq(M.TRAPS_PROP.filter((t) => t.a === '对').length, 21, 'PROP 对 21 条');
eq(M.TRAPS_PROP.filter((t) => t.a === '错').length, 9, 'PROP 错 9 条');
eq(M.TRAPS_INTER.filter((t) => t.a === '对').length, 21, 'INTER 对 21 条');
eq(M.TRAPS_INTER.filter((t) => t.a === '错').length, 9, 'INTER 错 9 条');
eq(M.TRAPS_COMP.filter((t) => t.a === '对').length, 28, 'COMP 对 28 条');
eq(M.TRAPS_COMP.filter((t) => t.a === '错').length, 12, 'COMP 错 12 条');

const seenQ = new Set();
for (const t of M.TRAPS) {
  const tag = t.q.slice(0, 12);
  eq(keysOf(t), TPK, `TRAPS 字段集 ${tag}`);
  ok(t.a === '对' || t.a === '错', `TRAPS.a 合法 ${tag}`);
  eq(t.ok, t.a === '对', `TRAPS.ok 与 a 一致 ${tag}`);
  nonEmpty(t.q, `TRAPS.q 非空 ${tag}`);
  nonEmpty(t.why, `TRAPS.why 非空 ${tag}`);
  ok(String(t.why).length >= 6, `TRAPS.why 至少 6 字符 ${tag}`);
  ok(/[。？]$/.test(t.q), `TRAPS.q 带句末标点 ${tag}`);
  ok(!/['\\]/.test(t.q), `TRAPS.q 无非法字符 ${tag}`);
  ok(!/['\\]/.test(t.why), `TRAPS.why 无非法字符 ${tag}`);
  ok(t.q.replace(/\s/g, '').length >= 4, `TRAPS.q 至少 4 字符 ${tag}`);
  eq(M.trapOf(t.q), t, `TRAPS 自命中 ${tag}`);
  const k = t.q.replace(/\s/g, '');
  ok(!seenQ.has(k), `TRAPS 题干唯一 ${tag}`);
  seenQ.add(k);
}
eq(seenQ.size, 100, 'TRAPS 题干去重后 100 条');

// ============================================================
// 板块 8：汇总
// ============================================================
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails.slice(0, 60)) console.log(' -', f);
  process.exit(1);
}
console.log('全部通过 ✔');
