// ============================================================
// 物理事实层测试 · 必修第一册 第三章 相互作用——力
// ============================================================
import * as M from './phys_g1_u3.mjs';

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
  'S1_INTRO', 'S2_INTRO', 'S3_INTRO', 'S4_INTRO', 'S5_INTRO',
  'GRAVITY', 'CENTER_GRAVITY', 'FORCE_DIAGRAM', 'DEFORMATION', 'ELASTIC_FORCE',
  'HOOKE_LAW', 'HOOKE_EXPERIMENT', 'SLIDING_FRICTION', 'FRICTION_TABLE', 'SLIDING_EXAMPLE',
  'STATIC_FRICTION', 'STATIC_EXPERIMENT', 'FLUID_RESISTANCE',
  'ACTION_REACTION', 'NEWTON_THIRD', 'THIRD_EXPERIMENT', 'THIRD_SENSOR', 'THIRD_APPLY',
  'FORCE_ANALYSIS', 'BALANCE_VS_REACTION',
  'CONCURRENT_FORCES', 'RESULTANT_COMPONENT', 'COMPOSITION_RESOLUTION', 'PARA_EXPERIMENT',
  'PARA_RULE', 'RESOLUTION_INFINITE', 'COMPOSITION_EXAMPLE', 'VECTOR_SCALAR',
  'EQUILIBRIUM', 'ORTHOGONAL', 'EQ_EXAMPLE1', 'EQ_EXAMPLE2',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'S5_EXERCISES',
  'REVIEW_A', 'REVIEW_B', 'TERM_LIST', 'NUM_LIST',
  'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
];
const EXPECT_FN = [
  'layerOf',
  'gravityOf', 'centerGravityOf', 'forceDiagramOf', 'deformationOf', 'elasticForceOf',
  'hookeLawOf', 'hookeExperimentOf', 'slidingFrictionOf', 'frictionTableOf', 'slidingExampleOf',
  'staticFrictionOf', 'staticExperimentOf', 'fluidResistanceOf',
  'actionReactionOf', 'newtonThirdOf', 'thirdExperimentOf', 'thirdSensorOf', 'thirdApplyOf',
  'forceAnalysisOf', 'balanceVsReactionOf',
  'concurrentForcesOf', 'resultantComponentOf', 'compositionResolutionOf', 'paraExperimentOf',
  'paraRuleOf', 'resolutionInfiniteOf', 'compositionExampleOf', 'vectorScalarOf',
  'equilibriumOf', 'orthogonalOf', 'eqExample1Of', 'eqExample2Of', 'crossLayerOf',
  'exerciseOf', 'termOf', 'numberOf', 'trapOf',
];

eq(Object.keys(M).length, 98, '导出总数 98');
eq(EXPECT_OBJ.length, 60, '非函数清单 60 项');
eq(EXPECT_FN.length, 38, '函数清单 38 项');
for (const k of EXPECT_OBJ) ok(M[k] != null, `${k} 存在`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `${k} 是函数`);
eq(EXPECT_OBJ.filter((k) => typeof M[k] !== 'function').length, 60, '非函数个数 60');
eq(EXPECT_FN.filter((k) => typeof M[k] === 'function').length, 38, '函数个数 38');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

eq(M.LAYERS.length, 3, 'LAYERS 3 层');
eq(M.LAYERS.map((l) => l['层']).join(','), '性质层,相互作用层,合成层', 'LAYERS 层名顺序');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS.${l['层']} 字段集`);

const COVER = [
  M.layerOf,
  M.gravityOf, M.centerGravityOf, M.forceDiagramOf, M.deformationOf, M.elasticForceOf,
  M.hookeLawOf, M.hookeExperimentOf, M.slidingFrictionOf, M.frictionTableOf, M.slidingExampleOf,
  M.staticFrictionOf, M.staticExperimentOf, M.fluidResistanceOf,
  M.actionReactionOf, M.newtonThirdOf, M.thirdExperimentOf, M.thirdSensorOf, M.thirdApplyOf,
  M.forceAnalysisOf, M.balanceVsReactionOf,
  M.concurrentForcesOf, M.resultantComponentOf, M.compositionResolutionOf, M.paraExperimentOf,
  M.paraRuleOf, M.resolutionInfiniteOf, M.compositionExampleOf, M.vectorScalarOf,
  M.equilibriumOf, M.orthogonalOf, M.eqExample1Of, M.eqExample2Of, M.crossLayerOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 38, '覆盖率锚点 38 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS, M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.GRAVITY, M.CENTER_GRAVITY, M.FORCE_DIAGRAM, M.DEFORMATION, M.ELASTIC_FORCE,
  M.HOOKE_LAW, M.HOOKE_EXPERIMENT, M.SLIDING_FRICTION, M.FRICTION_TABLE, M.SLIDING_EXAMPLE,
  M.STATIC_FRICTION, M.STATIC_EXPERIMENT, M.FLUID_RESISTANCE,
  M.ACTION_REACTION, M.NEWTON_THIRD, M.THIRD_EXPERIMENT, M.THIRD_SENSOR, M.THIRD_APPLY,
  M.FORCE_ANALYSIS, M.BALANCE_VS_REACTION,
  M.CONCURRENT_FORCES, M.RESULTANT_COMPONENT, M.COMPOSITION_RESOLUTION, M.PARA_EXPERIMENT,
  M.PARA_RULE, M.RESOLUTION_INFINITE, M.COMPOSITION_EXAMPLE, M.VECTOR_SCALAR,
  M.EQUILIBRIUM, M.ORTHOGONAL, M.EQ_EXAMPLE1, M.EQ_EXAMPLE2,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES,
  M.CHAPTER_SUMMARY, M.CROSS_LAYER, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
];
eq(COVER_OBJ.length, 60, '对象覆盖率锚点 60 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ============================================================
// 板块 1：章扉页与骨架
// ============================================================
objOf('UNIT_OPENING', '章,名称,册,书页,pdf页,引言,问题,sections,说明', [
  ['章', '第三章'],
  ['名称', '相互作用'],
  ['册', '必修第一册'],
  ['引言', '恩格斯'],
  ['说明', '匀变速直线运动'],
]);
eq(M.UNIT_OPENING['书页'], 57, 'UNIT_OPENING 书页 57');
eq(M.UNIT_OPENING['pdf页'], 62, 'UNIT_OPENING pdf页 62');
eq(M.UNIT_OPENING.sections.length, 5, 'UNIT_OPENING 五节');
eq(M.UNIT_OPENING.sections[0], '3.1 重力与弹力', 'UNIT_OPENING 第 1 节');
eq(M.UNIT_OPENING.sections[4], '3.5 共点力的平衡', 'UNIT_OPENING 第 5 节');

objOf('UNIT_SKELETON', '章,三层,节归属,合并依据,单一判据', [
  ['章', '第三章'],
  ['合并依据', '3.1 与 3.2 合并'],
  ['单一判据', '这个力是哪种性质的力'],
]);
eq(M.UNIT_SKELETON['三层'].join(','), '性质层,相互作用层,合成层', 'UNIT_SKELETON 三层');
eq(M.UNIT_SKELETON['节归属'].length, 3, 'UNIT_SKELETON 节归属 3 条');
has(M.UNIT_SKELETON['合并依据'], '平衡条件直接由合成推出', 'UNIT_SKELETON 合并依据含 3.4+3.5 理由');
has(M.UNIT_SKELETON['合并依据'], '牛顿第三定律讲的是力的相互性', 'UNIT_SKELETON 合并依据含 3.3 独立理由');

objOf('CONCEPT_MAP', '核心量,三个规律,依据,注意', [
  ['依据', '平行四边形定则'],
  ['注意', '矢量'],
]);
eq(M.CONCEPT_MAP['核心量'].length, 6, 'CONCEPT_MAP 核心量 6 条');
eq(M.CONCEPT_MAP['三个规律'].length, 3, 'CONCEPT_MAP 三个规律 3 条');
has(M.CONCEPT_MAP['三个规律'][0], 'G = mg', 'CONCEPT_MAP 规律含 G=mg');
has(M.CONCEPT_MAP['三个规律'][1], 'F = kx', 'CONCEPT_MAP 规律含 F=kx');
has(M.CONCEPT_MAP['三个规律'][2], 'μ', 'CONCEPT_MAP 规律含 μ');

objOf('S1_INTRO', Q4K, [['对象', '3.1'], ['依据', '重心'], ['注意', '竖直向下']]);
objOf('S2_INTRO', Q4K, [['对象', '3.2'], ['依据', '摩擦力'], ['注意', '相对']]);
objOf('S3_INTRO', Q4K, [['对象', '3.3'], ['依据', '相互'], ['注意', '两个物体']]);
objOf('S4_INTRO', Q4K, [['对象', '3.4'], ['依据', '合力'], ['注意', '平行四边形']]);
objOf('S5_INTRO', Q4K, [['对象', '3.5'], ['依据', '共点力'], ['注意', '研究对象']]);

// ============================================================
// 板块 2：性质层（13 对象 + 3.1 / 3.2 习题）
// ============================================================
objOf('GRAVITY', Q4K, [['依据', '由于地球的吸引'], ['要点', 'G = mg'], ['注意', '竖直向下']]);
objOf('CENTER_GRAVITY', Q4K, [['依据', '重心'], ['要点', '均匀'], ['注意', '悬挂法']]);
objOf('FORCE_DIAGRAM', Q4K, [['依据', '有向线段'], ['要点', '标度'], ['注意', '标度']]);
objOf('DEFORMATION', Q4K, [['依据', '形变'], ['要点', '有机玻璃'], ['注意', '放大']]);
objOf('ELASTIC_FORCE', Q4K, [['依据', '恢复原状'], ['要点', '接触面垂直'], ['注意', '施力物体']]);
objOf('HOOKE_LAW', Q4K, [['依据', '弹性限度'], ['要点', '劲度系数'], ['注意', '伸长量']]);
objOf('HOOKE_EXPERIMENT', Q4K, [['依据', '钩码'], ['要点', 'F-x 图像'], ['注意', '二力平衡']]);
objOf('SLIDING_FRICTION', Q4K, [['依据', '相对滑动'], ['要点', '动摩擦因数'], ['注意', '接触面本身决定']]);
objOf('FRICTION_TABLE', Q4K, [['依据', '0.25'], ['要点', '0.71'], ['注意', '0.02']]);
objOf('SLIDING_EXAMPLE', Q4K, [['依据', '雪橇'], ['要点', '980'], ['注意', '4.9×10⁴ N']]);
objOf('STATIC_FRICTION', Q4K, [['依据', '相对运动的趋势'], ['要点', '相对运动趋势'], ['注意', '平衡条件']]);
objOf('STATIC_EXPERIMENT', Q4K, [['依据', '小纸团'], ['要点', '峰值'], ['注意', '骤降']]);
objOf('FLUID_RESISTANCE', Q4K, [['依据', '流体'], ['要点', '流线型'], ['注意', '雨滴']]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 7);
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 4);
has(M.S1_EXERCISES[5].answer, '26', 'S1 第 6 题答案含劲度系数 26');
has(M.S1_EXERCISES[6].question, '重心', 'S1 第 7 题是自动冲水装置');
has(M.S2_EXERCISES[2].answer, '35', 'S2 第 3 题答案含 35 N');
has(M.S2_EXERCISES[3].answer, '0.02', 'S2 第 4 题答案含动摩擦因数 0.02');

// ============================================================
// 板块 3：相互作用层（7 对象 + 3.3 习题）
// ============================================================
objOf('ACTION_REACTION', Q4K, [['依据', '相互的'], ['要点', '同时存在'], ['注意', '先有作用力']]);
objOf('NEWTON_THIRD', Q4K, [['依据', '大小相等'], ['要点', '同一条直线'], ['注意', '实验测量']]);
objOf('THIRD_EXPERIMENT', Q4K, [['依据', '弹簧测力计'], ['要点', '示数相等'], ['注意', '只直接验证了弹力']]);
objOf('THIRD_SENSOR', Q4K, [['依据', '力传感器'], ['要点', '镜像对称'], ['注意', '运动中']]);
objOf('THIRD_APPLY', Q4K, [['依据', '划船'], ['要点', '驱动轮'], ['注意', '架空']]);
objOf('FORCE_ANALYSIS', Q4K, [['依据', '两条思路'], ['要点', '重力、弹力、摩擦力'], ['注意', '哪个物体']]);
objOf('BALANCE_VS_REACTION', Q4K, [['依据', '猴子'], ['要点', '作用对象'], ['注意', '必要条件']]);

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 4);

// ============================================================
// 板块 4：合成层（12 对象 + 3.4 / 3.5 习题）
// ============================================================
objOf('CONCURRENT_FORCES', Q4K, [['依据', '作用线相交'], ['要点', '两种情形'], ['注意', '作用线']]);
objOf('RESULTANT_COMPONENT', Q4K, [['依据', '效果'], ['要点', '效果相同'], ['注意', '不会同时作用']]);
objOf('COMPOSITION_RESOLUTION', Q4K, [['依据', '力的合成'], ['要点', '先求任意两个力'], ['注意', '互逆']]);
objOf('PARA_EXPERIMENT', Q4K, [['依据', '橡皮条'], ['要点', '小圆环'], ['注意', '顺序对调']]);
objOf('PARA_RULE', Q4K, [['依据', '邻边'], ['要点', '对角线'], ['注意', '不能简单地把大小相加']]);
objOf('RESOLUTION_INFINITE', Q4K, [['依据', '无数个不同的平行四边形'], ['要点', '具体问题'], ['注意', '答案不唯一']]);
objOf('COMPOSITION_EXAMPLE', Q4K, [['依据', '32 N'], ['要点', '3.2 cm'], ['注意', '作图法']]);
objOf('VECTOR_SCALAR', Q4K, [['依据', '矢量'], ['要点', '标量'], ['注意', '相加时遵从什么法则']]);
objOf('EQUILIBRIUM', Q4K, [['依据', '平衡状态'], ['要点', '匀速直线运动'], ['注意', '二力平衡是特例']]);
objOf('ORTHOGONAL', Q4K, [['依据', '正交分解'], ['要点', '两个方程'], ['注意', '坐标轴']]);
objOf('EQ_EXAMPLE1', Q4K, [['依据', '滑梯'], ['要点', '三个力'], ['注意', '临界状态']]);
objOf('EQ_EXAMPLE2', Q4K, [['依据', '悬绳'], ['要点', '方法 1'], ['注意', '牛顿第三定律']]);
objOf('CROSS_LAYER', Q4K, [['依据', '性质层'], ['要点', '同一个对象'], ['注意', '先判层']]);

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 7);
checkEx(M.S5_EXERCISES, 'S5_EXERCISES', 5);
has(M.S4_EXERCISES[6].question, '倾角为 θ', 'S4 第 7 题是重力沿斜面分解');
has(M.S4_EXERCISES[5].question, '3.4-10', 'S4 第 6 题图号 3.4-10');
has(M.S5_EXERCISES[0].question, '3.5-5', 'S5 第 1 题图号 3.5-5');

// ============================================================
// 板块 4b：章末小结、复习与提高、术语、数值
// ============================================================
objOf('CHAPTER_SUMMARY', '节,书页,导语,方法,概念梳理,实验工具,研究方法,态度责任,注意', [
  ['节', '第三章'],
  ['导语', '一个物体对另一个物体'],
  ['态度责任', '恩格斯'],
]);
eq(M.CHAPTER_SUMMARY['书页'], 82, 'CHAPTER_SUMMARY 书页 82');
eq(M.CHAPTER_SUMMARY['方法'].length, 4, 'CHAPTER_SUMMARY 方法 4 条');
eq(M.CHAPTER_SUMMARY['概念梳理'].length, 8, 'CHAPTER_SUMMARY 概念梳理 8 条');
eq(M.CHAPTER_SUMMARY['实验工具'].length, 6, 'CHAPTER_SUMMARY 实验工具 6 条');
eq(M.CHAPTER_SUMMARY['研究方法'].length, 4, 'CHAPTER_SUMMARY 研究方法 4 条');

checkEx(M.REVIEW_A, 'REVIEW_A', 6);
checkEx(M.REVIEW_B, 'REVIEW_B', 7);
has(M.REVIEW_A[4].answer, '2sin', 'A5 刀刃题答案含 2sin');
has(M.REVIEW_A[5].answer, '0.58', 'A6 画框题答案含 0.58 m');
has(M.REVIEW_B[1].answer, '333', 'B2 斜梁压力约 333 N');
has(M.REVIEW_B[3].answer, 'tan 2θ', 'B4 答案含 tan 2θ');
has(M.REVIEW_B[5].answer, '根号 21', 'B6 答案含根号 21');

eq(M.TERM_LIST.length, 38, 'TERM_LIST 38 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  nonEmpty(t['术语'], `TERM_LIST[${i}] 术语非空`);
  nonEmpty(t['定义'], `TERM_LIST[${i}] 定义非空`);
  nonEmpty(t['要点'], `TERM_LIST[${i}] 要点非空`);
  nonEmpty(t['注意'], `TERM_LIST[${i}] 注意非空`);
  if (i > 0) ok(M.TERM_LIST[i - 1]['术语'].length >= t['术语'].length, `TERM_LIST[${i}] 降序`);
}
eq(M.TERM_LIST[0]['术语'], '平行四边形定则', 'TERM_LIST 首条是 7 字术语');
eq(M.TERM_LIST[37]['术语'], '标量', 'TERM_LIST 末条是 2 字术语');
eq(new Set(M.TERM_LIST.map((t) => t['术语'])).size, 38, 'TERM_LIST 无重复');

eq(M.NUM_LIST.length, 67, 'NUM_LIST 67 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  nonEmpty(n['对象'], `NUM_LIST[${i}] 对象非空`);
  nonEmpty(n['数值'], `NUM_LIST[${i}] 数值非空`);
  nonEmpty(n['含义'], `NUM_LIST[${i}] 含义非空`);
  nonEmpty(n['注意'], `NUM_LIST[${i}] 注意非空`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}
eq(new Set(M.NUM_LIST.map((n) => String(n['数值']).replace(/\s/g, ''))).size, 67, 'NUM_LIST 数值无重复');

// ============================================================
// 板块 5：查询函数
// ============================================================
// layerOf
fnNull('layerOf');
lf('重力', '性质层', ['重力']);
lf('弹力', '性质层', ['弹力']);
lf('摩擦力', '性质层', ['摩擦力']);
lf('形变', '性质层', ['形变']);
lf('胡克定律', '性质层', ['胡克定律']);
lf('动摩擦因数', '性质层', ['动摩擦因数']);
lf('牛顿第三定律', '相互作用层', ['牛顿第三定律']);
lf('作用力', '相互作用层', ['作用力']);
lf('受力分析', '相互作用层', ['受力分析']);
lf('平衡力', '相互作用层', ['平衡力']);
lf('合力', '合成层', ['合力']);
lf('平行四边形定则', '合成层', ['平行四边形']);
lf('正交分解', '合成层', ['正交分解']);
lf('平衡', '合成层', ['合力为0']);
lf('矢量', '合成层', ['矢量']);
lfe('XYZQQQ', '性质层');

// 性质层 13 个对象函数
const OBJ_PROBES = [
  ['gravityOf', '重力', [['依据', '由于地球的吸引'], ['注意', '竖直向下']], '可问重力'],
  ['centerGravityOf', '重心', [['要点', '均匀'], ['注意', '悬挂法']], '可问重心'],
  ['forceDiagramOf', '力的图示', [['依据', '有向线段'], ['要点', '标度']], '可问力的图示'],
  ['deformationOf', '形变', [['要点', '有机玻璃'], ['注意', '放大']], '可问形变'],
  ['elasticForceOf', '弹力', [['依据', '恢复原状'], ['要点', '接触面垂直']], '可问弹力'],
  ['hookeLawOf', '胡克定律', [['依据', '弹性限度'], ['要点', '劲度系数']], '可问胡克定律'],
  ['hookeExperimentOf', '探究弹簧弹力与形变量的关系', [['依据', '钩码'], ['要点', 'F-x 图像']], '可问探究弹簧'],
  ['slidingFrictionOf', '滑动摩擦力', [['依据', '相对滑动'], ['要点', '动摩擦因数']], '可问滑动摩擦力'],
  ['frictionTableOf', '动摩擦因数表', [['依据', '0.25'], ['要点', '0.71']], '可问几种材料'],
  ['slidingExampleOf', '雪橇', [['要点', '980'], ['注意', '4.9×10⁴ N']], '可问雪橇'],
  ['staticFrictionOf', '静摩擦力', [['依据', '相对运动的趋势'], ['要点', '相对运动趋势']], '可问静摩擦力'],
  ['staticExperimentOf', '小纸团', [['依据', '小纸团'], ['要点', '峰值']], '可问静摩擦力的大小随拉力'],
  ['fluidResistanceOf', '流体', [['依据', '流体'], ['要点', '流线型']], '可问流体的阻力'],
  ['actionReactionOf', '作用力和反作用力', [['依据', '相互的'], ['要点', '同时存在']], '可问作用力和反作用力'],
  ['newtonThirdOf', '牛顿第三定律', [['依据', '大小相等'], ['要点', '同一条直线']], '可问牛顿第三定律'],
  ['thirdExperimentOf', '两个弹簧测力计对拉', [['依据', '弹簧测力计'], ['要点', '示数相等']], '可问用弹簧测力计'],
  ['thirdSensorOf', '力传感器', [['依据', '力传感器'], ['要点', '镜像对称']], '可问用力传感器'],
  ['thirdApplyOf', '划船', [['依据', '划船'], ['要点', '驱动轮']], '可问牛顿第三定律的应用'],
  ['forceAnalysisOf', '受力分析', [['依据', '两条思路'], ['要点', '重力、弹力、摩擦力']], '可问物体受力的初步分析'],
  ['balanceVsReactionOf', '平衡力与反作用力的区别', [['依据', '猴子'], ['要点', '作用对象']], '可问一对平衡力'],
  ['concurrentForcesOf', '共点力', [['依据', '作用线相交'], ['要点', '两种情形']], '可问共点力'],
  ['resultantComponentOf', '合力', [['依据', '效果'], ['要点', '效果相同']], '可问合力'],
  ['compositionResolutionOf', '力的合成', [['依据', '力的合成'], ['要点', '先求任意两个力']], '可问力的合成'],
  ['paraExperimentOf', '橡皮条', [['依据', '橡皮条'], ['要点', '小圆环']], '可问探究两个互成角度'],
  ['paraRuleOf', '平行四边形定则', [['依据', '邻边'], ['要点', '对角线']], '可问平行四边形定则'],
  ['resolutionInfiniteOf', '无数', [['依据', '无数个不同的平行四边形'], ['要点', '具体问题']], '可问一个力分解成无数对分力'],
  ['compositionExampleOf', '32N', [['依据', '32 N'], ['要点', '3.2 cm']], '可问 32 N'],
  ['vectorScalarOf', '矢量', [['依据', '矢量'], ['要点', '标量']], '可问矢量与标量'],
  ['equilibriumOf', '平衡状态', [['依据', '平衡状态'], ['要点', '匀速直线运动']], '可问平衡状态'],
  ['orthogonalOf', '正交分解', [['依据', '正交分解'], ['要点', '两个方程']], '可问正交分解'],
  ['eqExample1Of', '滑梯', [['依据', '滑梯'], ['注意', '临界状态']], '可问滑梯'],
  ['eqExample2Of', '悬绳', [['依据', '悬绳'], ['要点', '方法 1']], '可问悬绳'],
  ['crossLayerOf', '三层贯通', [['依据', '性质层'], ['要点', '同一个对象']], '可问全章三层'],
];
for (const [fn, q, kws, hint] of OBJ_PROBES) {
  fnNull(fn);
  fnObj(fn, q, Q4K, kws);
  fnEmpty(fn, 'XYZQQQ', Q4K, hint);
}

// exerciseOf
fnNull('exerciseOf');
eq(M.exerciseOf('3.1-1').no, 1, 'exerciseOf(3.1-1)');
eq(M.exerciseOf('3.1-7').no, 7, 'exerciseOf(3.1-7)');
eq(M.exerciseOf('3.2-1').no, 1, 'exerciseOf(3.2-1)');
eq(M.exerciseOf('3.2-4').no, 4, 'exerciseOf(3.2-4)');
eq(M.exerciseOf('3.3-2').no, 2, 'exerciseOf(3.3-2)');
eq(M.exerciseOf('3.4-5').no, 5, 'exerciseOf(3.4-5)');
eq(M.exerciseOf('3.5-1').no, 1, 'exerciseOf(3.5-1)');
eq(M.exerciseOf('3.5-5').no, 5, 'exerciseOf(3.5-5)');
eq(M.exerciseOf('复习A-1').no, 1, 'exerciseOf(复习A-1)');
eq(M.exerciseOf('复习A-6').no, 6, 'exerciseOf(复习A-6)');
eq(M.exerciseOf('复习B-1').no, 1, 'exerciseOf(复习B-1)');
eq(M.exerciseOf('复习B-7').no, 7, 'exerciseOf(复习B-7)');
eq(M.exerciseOf('3.1-1')['answer'], M.S1_EXERCISES[0]['answer'], 'exerciseOf 返回同一对象');
eq(keysOf(M.exerciseOf('复习A-9')), 'no,question,answer,keyPoint,说明', 'exerciseOf(复习A-9) EMPTY');
has(M.exerciseOf('XYZQQQ')['说明'], '3.1-1', 'exerciseOf EMPTY 说明含题号格式');
ok(M.exerciseOf('雪橇').no > 0, 'exerciseOf 关键词命中 雪橇');
ok(M.exerciseOf('重心').no > 0, 'exerciseOf 关键词命中 重心');
ok(M.exerciseOf('拔河').no > 0, 'exerciseOf 关键词命中 拔河');

// termOf
fnNull('termOf');
for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  eq(r, t, `termOf 全量命中 ${t['术语']}`);
}
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');
eq(M.termOf('平行四边形')['术语'], '平行四边形定则', 'termOf 二级匹配');
eq(M.termOf('木块与地面之间的滑动摩擦力')['术语'], '滑动摩擦力', 'termOf 三级匹配');
eq(M.termOf('最大静摩擦力')['术语'], '最大静摩擦力', 'termOf 精确匹配不被短术语抢');

// numberOf
fnNull('numberOf');
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n['对象']);
  eq(r, n, `numberOf 全量命中 ${n['对象']}`);
}
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');
eq(M.numberOf('980N')['数值'], '980 N', 'numberOf 数值精确匹配');
eq(M.numberOf('0.25')['数值'], '0.25', 'numberOf 数值 0.25');
eq(M.numberOf('动摩擦因数')['数值'], '0.25', 'numberOf 对象包含匹配');

// trapOf
fnNull('trapOf');
eq(M.trapOf('XYZQQQ'), null, 'trapOf 未命中 null');
eq(M.trapOf('重力是由于地球的吸引而使物体受到的力。')['a'], '对', 'trapOf 精确匹配');
ok(M.trapOf('重力的方向总是竖直向下。') != null, 'trapOf 精确匹配含句号');

// ============================================================
// 板块 6：TRAPS 全量校验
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
  eq(keysOf(t), TPK, `TRAPS 字段集 ${t.q.slice(0, 12)}`);
  ok(t.a === '对' || t.a === '错', `TRAPS.a 合法 ${t.q.slice(0, 12)}`);
  eq(t.ok, t.a === '对', `TRAPS.ok 与 a 一致 ${t.q.slice(0, 12)}`);
  nonEmpty(t.q, `TRAPS.q 非空 ${t.q.slice(0, 12)}`);
  nonEmpty(t.why, `TRAPS.why 非空 ${t.q.slice(0, 12)}`);
  ok(String(t.why).length >= 6, `TRAPS.why 至少 6 字符 ${t.q.slice(0, 12)}`);
  ok(/[。？]$/.test(t.q), `TRAPS.q 带句末标点 ${t.q.slice(0, 12)}`);
  ok(!/['\\]/.test(t.q), `TRAPS.q 无非法字符 ${t.q.slice(0, 12)}`);
  ok(!/['\\]/.test(t.why), `TRAPS.why 无非法字符 ${t.q.slice(0, 12)}`);
  ok(t.q.replace(/\s/g, '').length >= 4, `TRAPS.q 至少 4 字符 ${t.q.slice(0, 12)}`);
  eq(M.trapOf(t.q), t, `TRAPS 自命中 ${t.q.slice(0, 12)}`);
  const k = t.q.replace(/\s/g, '');
  ok(!seenQ.has(k), `TRAPS 题干唯一 ${t.q.slice(0, 12)}`);
  seenQ.add(k);
}
eq(seenQ.size, 100, 'TRAPS 题干去重后 100 条');

// ============================================================
// 板块 7：汇总
// ============================================================
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails.slice(0, 60)) console.log(' -', f);
  process.exit(1);
}
console.log('全部通过 ✔');
