import * as M from './phys_g1_u1.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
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
  has(r && r['说明'], hintSub, `fnEmpty 说明含 ${hintSub}`);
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
const objHit = (fn, q, target, label) => {
  const r = M[fn](q);
  ok(r === target, `${label} 正命中返回目标对象`);
  eq(keysOf(r), keysOf(target), `${label} 命中字段集`);
  const miss = M[fn]('完全对不上的词zzz');
  eq(keysOf(miss), keysOf(target) + ',说明', `${label} 未命中 EMPTY 字段集`);
  has(miss && miss['说明'], '', `${label} EMPTY 说明非空`);
};

// ═══════════════════════════ 板块 0 · 导出清单与函数类型 ═══════════════════════════

const COVER = [
  M.layerOf, M.massPointOf, M.idealModelOf, M.massPointCriterionOf, M.referenceFrameOf,
  M.motionRelativityOf, M.timeMomentOf, M.coordSystemOf, M.displacementOf, M.pathLengthOf,
  M.vectorScalarOf, M.displacement1dOf, M.xtGraphOf, M.tickerEmOf, M.tickerSparkOf,
  M.tickerExpOf, M.gnssOf, M.velocityOf, M.avgVelocityOf, M.instVelocityOf, M.speedOf,
  M.uniformLinearOf, M.vtGraphOf, M.tapeAvgOf, M.tapeInstOf, M.sensorSpeedOf,
  M.accelerationOf, M.accelDirOf, M.vtSlopeOf, M.accelTableOf, M.changeRateOf,
  M.stseTransportOf, M.chapterSummaryOf, M.crossLayerOf, M.exerciseOf, M.termOf,
  M.numberOf, M.trapOf,
];
eq(COVER.length, 38, '覆盖率锚点 38 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF, M.LAYERS, M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO,
  M.MASS_POINT, M.IDEAL_MODEL, M.MASS_POINT_CRITERION, M.REFERENCE_FRAME, M.MOTION_RELATIVITY, M.S1_EXERCISES,
  M.TIME_MOMENT, M.COORD_SYSTEM, M.DISPLACEMENT, M.PATH_LENGTH, M.VECTOR_SCALAR, M.DISPLACEMENT_1D,
  M.XT_GRAPH, M.TICKER_EM, M.TICKER_SPARK, M.TICKER_EXP, M.GNSS, M.S2_EXERCISES,
  M.VELOCITY, M.AVERAGE_VELOCITY, M.INSTANT_VELOCITY, M.SPEED, M.UNIFORM_LINEAR, M.VT_GRAPH,
  M.TAPE_AVG, M.TAPE_INST, M.SENSOR_SPEED, M.ACCELERATION, M.ACCEL_DIRECTION, M.VT_SLOPE,
  M.ACCEL_TABLE, M.CHANGE_RATE, M.STSE_TRANSPORT, M.S3_EXERCISES, M.S4_EXERCISES,
  M.CHAPTER_SUMMARY, M.CROSS_LAYER, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_OBJECT, M.TRAPS_POSITION, M.TRAPS_RATE, M.TRAPS,
];
eq(COVER_OBJ.length, 57, '对象覆盖率锚点 57 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

const ALL = Object.keys(M);
eq(ALL.length, 95, '导出总数 95');
eq(ALL.filter((k) => typeof M[k] === 'function').length, 38, '函数导出 38 个');
eq(ALL.filter((k) => typeof M[k] !== 'function').length, 57, '非函数导出 57 个');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');
for (const f of [M.Q4F, M.LFF, M.TF, M.NMF]) eq(f.length, 4, '四字段常量各 4 项');

eq(M.LAYERS.length, 3, 'LAYERS 三条');
eq(M.LAYERS.map((l) => l['层']).join(','), '对象层,位置层,变化率层', 'LAYERS 层名与顺序');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS.${l['层']} 字段集`);

// ═══════════════════════════ 板块 1 · 章扉页与骨架 ═══════════════════════════

objOf('UNIT_OPENING', '章,名称,册,书页,pdf页,引言,问题,sections,说明', [
  ['名称', '运动的描述'],
  ['册', '必修第一册'],
  ['引言', '亚里士多德'],
  ['说明', '章小结示例'],
]);
eq(M.UNIT_OPENING['章'], '第一章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING['书页'], 11, 'UNIT_OPENING 书页 11');
eq(M.UNIT_OPENING['pdf页'], 16, 'UNIT_OPENING pdf页 16');
eq(M.UNIT_OPENING.sections.length, 4, 'UNIT_OPENING 四节');
has(M.UNIT_OPENING.sections[0], '质点', 'UNIT_OPENING 第一节质点');
has(M.UNIT_OPENING.sections[1], '时间', 'UNIT_OPENING 第二节时间');
has(M.UNIT_OPENING.sections[2], '速度', 'UNIT_OPENING 第三节速度');
has(M.UNIT_OPENING.sections[3], '加速度', 'UNIT_OPENING 第四节加速度');

objOf('UNIT_SKELETON', '章,三层,节归属,合并依据,单一判据', [
  ['合并依据', '变化率'],
  ['单一判据', '研究谁'],
]);
eq(M.UNIT_SKELETON['三层'].join(','), M.LAYERS.map((l) => l['层']).join(','), 'UNIT_SKELETON 三层与 LAYERS 一致');
eq(M.UNIT_SKELETON['节归属'].length, 3, 'UNIT_SKELETON 三组节归属');
eq(M.UNIT_SKELETON['节归属'][2], '1.3+1.4', 'UNIT_SKELETON 第三组是 1.3+1.4 合并');
has(M.UNIT_SKELETON['合并依据'], '速度和加速度', 'UNIT_SKELETON 合并依据指向科学漫步原文');
has(M.UNIT_SKELETON['单一判据'], '参考系', 'UNIT_SKELETON 单一判据含参考系');
has(M.UNIT_SKELETON['单一判据'], '路程', 'UNIT_SKELETON 单一判据含路程');

objOf('CONCEPT_MAP', '两个基本概念,三个物理量,依据,注意', [
  ['依据', '书页 32'],
  ['注意', '变化率'],
]);
eq(M.CONCEPT_MAP['两个基本概念'].length, 2, 'CONCEPT_MAP 两个基本概念');
eq(M.CONCEPT_MAP['三个物理量'].length, 3, 'CONCEPT_MAP 三个物理量');
has(M.CONCEPT_MAP['两个基本概念'][0], '质点', 'CONCEPT_MAP 第一个概念是质点');
has(M.CONCEPT_MAP['两个基本概念'][1], '参考系', 'CONCEPT_MAP 第二个概念是参考系');
has(M.CONCEPT_MAP['三个物理量'][0], '位移', 'CONCEPT_MAP 第一个量是位移');
has(M.CONCEPT_MAP['三个物理量'][1], '速度', 'CONCEPT_MAP 第二个量是速度');
has(M.CONCEPT_MAP['三个物理量'][2], '加速度', 'CONCEPT_MAP 第三个量是加速度');
has(M.CONCEPT_MAP['三个物理量'][0], '位置的变化', 'CONCEPT_MAP 位移括注');
has(M.CONCEPT_MAP['三个物理量'][1], '位置的变化率', 'CONCEPT_MAP 速度括注');
has(M.CONCEPT_MAP['三个物理量'][2], '速度的变化率', 'CONCEPT_MAP 加速度括注');

objOf('S1_INTRO', '节,标题,问题,困难,出路,子目', [
  ['标题', '质点'],
  ['困难', '大小和形状'],
  ['出路', '关注的问题'],
]);
eq(M.S1_INTRO['节'], '1.1', 'S1_INTRO 节号');
eq(M.S1_INTRO['子目'].length, 2, 'S1_INTRO 两个子目');
has(M.S1_INTRO['子目'][0], '质点', 'S1_INTRO 子目一');
has(M.S1_INTRO['子目'][1], '参考系', 'S1_INTRO 子目二');

objOf('S2_INTRO', '节,标题,问题,子目,拓展', [
  ['标题', '时间'],
  ['拓展', '全球卫星导航'],
]);
eq(M.S2_INTRO['节'], '1.2', 'S2_INTRO 节号');
eq(M.S2_INTRO['子目'].length, 5, 'S2_INTRO 五个子目');
has(M.S2_INTRO['子目'][0], '时刻', 'S2_INTRO 子目一');
has(M.S2_INTRO['子目'][1], '位置和位移', 'S2_INTRO 子目二');
has(M.S2_INTRO['子目'][2], '直线运动的位移', 'S2_INTRO 子目三');
has(M.S2_INTRO['子目'][3], '位移—时间图像', 'S2_INTRO 子目四');
has(M.S2_INTRO['子目'][4], '测量', 'S2_INTRO 子目五');

objOf('S3_INTRO', '节,标题,问题,子目,实验,拓展,注意', [
  ['标题', '速度'],
  ['实验', '平均速度'],
  ['注意', '不完全相同'],
]);
eq(M.S3_INTRO['节'], '1.3', 'S3_INTRO 节号');
eq(M.S3_INTRO['子目'].length, 2, 'S3_INTRO 两个子目');
has(M.S3_INTRO['子目'][0], '速度', 'S3_INTRO 子目一');
has(M.S3_INTRO['子目'][1], '瞬时速度', 'S3_INTRO 子目二');

objOf('S4_INTRO', '节,标题,问题,子目,拓展', [
  ['标题', '加速度'],
  ['拓展', '变化率'],
]);
eq(M.S4_INTRO['节'], '1.4', 'S4_INTRO 节号');
eq(M.S4_INTRO['子目'].length, 3, 'S4_INTRO 三个子目');
has(M.S4_INTRO['子目'][0], '加速度', 'S4_INTRO 子目一');
has(M.S4_INTRO['子目'][1], '加速度的方向', 'S4_INTRO 子目二');
has(M.S4_INTRO['子目'][2], 'v-t 图像', 'S4_INTRO 子目三');
eq(M.S4_INTRO['拓展'].length, 2, 'S4_INTRO 两个拓展栏目');
has(M.S4_INTRO['拓展'][0], '变化率', 'S4_INTRO 拓展一');
has(M.S4_INTRO['拓展'][1], '交通工具', 'S4_INTRO 拓展二');

// ═══════════════════════════ 板块 2 · 对象层 1.1 ═══════════════════════════

objOf('MASS_POINT', Q4K, [['对象', '质点'], ['依据', '具有质量的点'], ['注意', '理想化模型']]);
objOf('IDEAL_MODEL', Q4K, [['对象', '理想化'], ['依据', '主要因素'], ['注意', '具应用']]);
objOf('MASS_POINT_CRITERION', Q4K, [['对象', '判据'], ['依据', '所要研究的问题'], ['要点', '1.3×10⁴'], ['要点', '1.5×10⁸']]);
objOf('REFERENCE_FRAME', Q4K, [['对象', '参考系'], ['依据', 'reference frame'], ['要点', '任意选择'], ['注意', '绝对静止']]);
objOf('MOTION_RELATIVITY', Q4K, [['对象', '相对性'], ['依据', '绝对静止'], ['要点', '乘务员'], ['注意', '不能只取一半']]);

eq(M.MASS_POINT['依据'].includes('大小和形状'), true, 'MASS_POINT 依据提到大小和形状');
has(M.MASS_POINT['要点'], '把物体的质量赋予这个点', 'MASS_POINT 要点含赋质量');
has(M.MASS_POINT_CRITERION['注意'], '上标', 'MASS_POINT_CRITERION 注意记录上标丢失');
has(M.IDEAL_MODEL['注意'], '报疑', 'IDEAL_MODEL 注意记录报疑');
has(M.REFERENCE_FRAME['要点'], '地面为参考系', 'REFERENCE_FRAME 要点含默认地面');

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 3);
has(M.S1_EXERCISES[0].question, '乒乓球', 'S1 第 1 题含乒乓球');
has(M.S1_EXERCISES[0].question, '歼-20', 'S1 第 1 题含歼-20');
has(M.S1_EXERCISES[1].question, '一江春水向东流', 'S1 第 2 题含诗句');
has(M.S1_EXERCISES[2].question, '陈与义', 'S1 第 3 题含陈与义');
has(M.S1_EXERCISES[2].question, '云与我俱东', 'S1 第 3 题含云与我俱东');
has(M.S1_EXERCISES[0].keyPoint, '研究的问题', 'S1 第 1 题要点指向研究的问题');

// ═══════════════════════════ 板块 3 · 位置层 1.2 ═══════════════════════════

objOf('TIME_MOMENT', Q4K, [['对象', '时刻'], ['依据', '线段'], ['注意', '第 3 s 末']]);
objOf('COORD_SYSTEM', Q4K, [['对象', '坐标系'], ['依据', 'coordinate system'], ['要点', '正方向'], ['注意', '参考系']]);
objOf('DISPLACEMENT', Q4K, [['对象', '位移'], ['依据', '有向线段'], ['要点', '1 300 km'], ['注意', '路径']]);
objOf('PATH_LENGTH', Q4K, [['对象', '路程'], ['依据', '轨迹的长度'], ['注意', '标量']]);
objOf('VECTOR_SCALAR', Q4K, [['对象', '矢量'], ['依据', '既有大小又有方向'], ['要点', '速率'], ['注意', '有没有方向']]);
objOf('DISPLACEMENT_1D', Q4K, [['对象', '直线运动的位移'], ['依据', 'x₂ − x₁'], ['要点', '正方向'], ['注意', '末位置减初位置']]);
objOf('XT_GRAPH', Q4K, [['对象', 'x-t'], ['依据', '位置—时间图像'], ['要点', '不同时间内的位移'], ['注意', '初始位置']]);
objOf('TICKER_EM', Q4K, [['对象', '电磁打点计时器'], ['依据', '交流电源'], ['要点', '0.02 s'], ['注意', '直流']]);
objOf('TICKER_SPARK', Q4K, [['对象', '电火花计时器'], ['依据', '电火花和墨粉'], ['注意', '记反']]);
objOf('TICKER_EXP', Q4K, [['对象', '打点计时器'], ['依据', '起始点'], ['要点', '原始数据'], ['注意', '先启动电源']]);
objOf('GNSS', Q4K, [['对象', '全球卫星导航系统'], ['要点', '4 颗以上'], ['要点', '2020'], ['注意', '北斗二号']]);

has(M.TIME_MOMENT['依据'], '时刻用点表示', 'TIME_MOMENT 依据含时刻用点');
has(M.DISPLACEMENT['依据'], '不因路径的不同而改变', 'DISPLACEMENT 依据含路径无关');
has(M.DISPLACEMENT_1D['依据'], 'Δx', 'DISPLACEMENT_1D 依据含 Δx');
has(M.DISPLACEMENT_1D['要点'], '负方向', 'DISPLACEMENT_1D 要点含负方向');
has(M.TICKER_EM['依据'], '8 V', 'TICKER_EM 依据含 8 V');
has(M.TICKER_EM['要点'], '50 Hz', 'TICKER_EM 要点含 50 Hz');
has(M.TICKER_SPARK['依据'], '计时原理与电磁打点计时器相同', 'TICKER_SPARK 依据含原理相同');
has(M.TICKER_EXP['依据'], 'n 个点', 'TICKER_EXP 依据含数点');
has(M.GNSS['要点'], '地面段', 'GNSS 依据含地面段');
has(M.GNSS['要点'], '2012', 'GNSS 要点含 2012');
has(M.GNSS['要点'], '格洛纳斯', 'GNSS 要点含格洛纳斯');

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 6);
has(M.S2_EXERCISES[0].question, '8 时 42 分', 'S2 第 1 题含 8 时 42 分');
has(M.S2_EXERCISES[1].question, '1.20 元', 'S2 第 2 题含 1.20 元');
has(M.S2_EXERCISES[2].question, '400 m', 'S2 第 3 题含跑道周长');
has(M.S2_EXERCISES[3].question, 'xP', 'S2 第 4 题含 xP');
has(M.S2_EXERCISES[4].question, '1.2-11', 'S2 第 5 题含图 1.2-11');
has(M.S2_EXERCISES[5].question, '1.2-12', 'S2 第 6 题含图 1.2-12');
has(M.S2_EXERCISES[3].answer, '−5 m', 'S2 第 4 题答案含 −5 m');
has(M.S2_EXERCISES[4].answer, '30 m', 'S2 第 5 题答案含 30 m');
has(M.S2_EXERCISES[5].answer, '8 m', 'S2 第 6 题答案含 8 m');
has(M.S2_EXERCISES[2].keyPoint, '单向直线运动', 'S2 第 3 题要点含单向直线运动');

// ═══════════════════════════ 板块 4 · 变化率层 1.3 + 1.4 ═══════════════════════════

objOf('VELOCITY', Q4K, [['对象', '速度'], ['依据', 'Δx/Δt'], ['要点', 'm/s'], ['注意', '不完全相同']]);
objOf('AVERAGE_VELOCITY', Q4K, [['对象', '平均速度'], ['依据', 'average velocity'], ['注意', '算术平均']]);
objOf('INSTANT_VELOCITY', Q4K, [['对象', '瞬时速度'], ['依据', '非常非常小'], ['要点', '某一时刻'], ['注意', '趋近于']]);
objOf('SPEED', Q4K, [['对象', '速率'], ['依据', '瞬时速度的大小'], ['依据', '速度计'], ['注意', '标量']]);
objOf('UNIFORM_LINEAR', Q4K, [['对象', '匀速直线运动'], ['依据', '瞬时速度保持不变'], ['依据', '平均速度与瞬时速度相等'], ['注意', '方向不变']]);
objOf('VT_GRAPH', Q4K, [['对象', 'v-t'], ['依据', '速度—时间图像'], ['要点', '平滑'], ['注意', '折线']]);
objOf('TAPE_AVG', Q4K, [['对象', '平均速度'], ['要点', '0.1 s'], ['要点', '表 1'], ['注意', '0.02 s']]);
objOf('TAPE_INST', Q4K, [['对象', '瞬时速度'], ['依据', 'DF'], ['要点', '0.06 s'], ['注意', '误差']]);
objOf('SENSOR_SPEED', Q4K, [['对象', '位移传感器'], ['要点', '红外线'], ['注意', '0.02 s'], ['注意', '平均速度']]);
objOf('ACCELERATION', Q4K, [['对象', '加速度'], ['依据', 'Δv/Δt'], ['要点', 'm/s²'], ['注意', '增加的速度']]);
objOf('ACCEL_DIRECTION', Q4K, [['对象', '加速度的方向'], ['依据', 'Δv'], ['要点', '减速'], ['注意', '正方向']]);
objOf('VT_SLOPE', Q4K, [['对象', 'v-t 图像看加速度'], ['依据', '斜率'], ['要点', '倾斜程度'], ['注意', '高低']]);
objOf('ACCEL_TABLE', Q4K, [['对象', '加速度'], ['依据', '5×10⁴'], ['要点', '0.35'], ['注意', '近似值']]);
objOf('CHANGE_RATE', Q4K, [['对象', '变化率'], ['依据', 'ΔD'], ['要点', '1 000 m/s'], ['注意', '两次套用']]);
objOf('STSE_TRANSPORT', Q4K, [['对象', '交通工具'], ['依据', '500 km/h'], ['要点', '5 km'], ['注意', '没有给标准答案']]);

has(M.VELOCITY['依据'], 'v = Δx/Δt', 'VELOCITY 依据含公式');
has(M.AVERAGE_VELOCITY['要点'], '位移方向', 'AVERAGE_VELOCITY 要点含位移方向');
has(M.SPEED['注意'], '平均速率', 'SPEED 注意含平均速率');
has(M.VT_GRAPH['要点'], '平滑的曲线', 'VT_GRAPH 依据含平滑曲线');
has(M.TAPE_AVG['要点'], '每 5 个点', 'TAPE_AVG 依据含每 5 个点');
has(M.TAPE_INST['要点'], '每 3 个点', 'TAPE_INST 依据含每 3 个点');
has(M.SENSOR_SPEED['要点'], '接收器 B', 'SENSOR_SPEED 依据含接收器 B');
has(M.ACCELERATION['依据'], '速度的变化量', 'ACCELERATION 依据含速度的变化量');
has(M.ACCEL_DIRECTION['依据'], 'v₂', 'ACCEL_DIRECTION 依据含 v₂');
has(M.VT_SLOPE['依据'], 'Δv', 'VT_SLOPE 依据含 Δv');
has(M.ACCEL_TABLE['依据'], '伞兵着陆', 'ACCEL_TABLE 依据含伞兵着陆');
has(M.CHANGE_RATE['要点'], '速度和加速度', 'CHANGE_RATE 依据含速度和加速度');
has(M.STSE_TRANSPORT['依据'], '磁悬浮', 'STSE_TRANSPORT 要点含磁悬浮');

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 3);
has(M.S3_EXERCISES[0].question, '1.3-8', 'S3 第 1 题含图 1.3-8');
has(M.S3_EXERCISES[1].question, '1.3-9', 'S3 第 2 题含图 1.3-9');
has(M.S3_EXERCISES[2].question, '9 m', 'S3 第 3 题含 9 m');
has(M.S3_EXERCISES[2].answer, '25 m', 'S3 第 3 题答案含 25 m');
has(M.S3_EXERCISES[2].answer, '2 m/s', 'S3 第 3 题答案含最后 2 s 平均速度');
has(M.S3_EXERCISES[1].answer, '甲', 'S3 第 2 题答案分甲');
has(M.S3_EXERCISES[1].answer, '乙', 'S3 第 2 题答案分乙');

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 5);
has(M.S4_EXERCISES[0].question, '11.3 s', 'S4 第 1 题含 11.3 s');
has(M.S4_EXERCISES[0].answer, '27.8', 'S4 第 1 题答案含单位换算');
has(M.S4_EXERCISES[1].question, '加速度等于 0', 'S4 第 2 题含 A 项');
has(M.S4_EXERCISES[2].question, '72 km/h', 'S4 第 3 题含 72 km/h');
has(M.S4_EXERCISES[2].answer, '0.2 m/s²', 'S4 第 3 题答案含 D 过程加速度');
has(M.S4_EXERCISES[3].answer, '0.167', 'S4 第 4 题答案含 0.167');
has(M.S4_EXERCISES[4].question, '1.4-6', 'S4 第 5 题含图 1.4-6');
has(M.S4_EXERCISES[4].answer, '0.58', 'S4 第 5 题答案含 a 的加速度');

// ═══════════════════════════ 板块 5 · 跨层与复习 ═══════════════════════════

objOf('CHAPTER_SUMMARY', '节,书页,导语,方法,概念梳理,研究方法,实验工具,态度责任,注意', [
  ['节', '章小结示例'],
  ['方法', '框图'],
  ['实验工具', '打点计时器'],
  ['注意', '第一次'],
]);
eq(M.CHAPTER_SUMMARY['书页'], 32, 'CHAPTER_SUMMARY 书页 32');
eq(M.CHAPTER_SUMMARY['概念梳理'].length, 5, 'CHAPTER_SUMMARY 五个概念');
eq(M.CHAPTER_SUMMARY['研究方法'].length, 3, 'CHAPTER_SUMMARY 三条研究方法');
has(M.CHAPTER_SUMMARY['研究方法'][0], '理想模型', 'CHAPTER_SUMMARY 研究方法一');
has(M.CHAPTER_SUMMARY['研究方法'][1], '极限思维', 'CHAPTER_SUMMARY 研究方法二');
has(M.CHAPTER_SUMMARY['研究方法'][2], '斜率', 'CHAPTER_SUMMARY 研究方法三');

objOf('CROSS_LAYER', Q4K, [['对象', '单一判据'], ['依据', '研究谁'], ['要点', '斜率'], ['注意', '次序']]);
has(M.CROSS_LAYER['依据'], '参考系', 'CROSS_LAYER 依据含参考系');
has(M.CROSS_LAYER['依据'], '路程', 'CROSS_LAYER 依据含路程');
has(M.CROSS_LAYER['要点'], 'x-t', 'CROSS_LAYER 要点含 x-t');

checkEx(M.REVIEW_A, 'REVIEW_A', 7);
has(M.REVIEW_A[0].question, '蚂蚁', 'REVIEW_A 第 1 题含蚂蚁');
has(M.REVIEW_A[1].question, '1-1', 'REVIEW_A 第 2 题含图 1-1');
has(M.REVIEW_A[2].question, '10 min', 'REVIEW_A 第 3 题含 10 min');
has(M.REVIEW_A[3].question, '同学甲', 'REVIEW_A 第 4 题含同学甲');
has(M.REVIEW_A[4].question, '30 km/h', 'REVIEW_A 第 5 题含 30 km/h');
has(M.REVIEW_A[4].answer, '40 km/h', 'REVIEW_A 第 5 题答案 40 km/h');
has(M.REVIEW_A[5].question, '1.5 m/s', 'REVIEW_A 第 6 题含 1.5 m/s');
has(M.REVIEW_A[5].answer, '35', 'REVIEW_A 第 6 题答案含 35');
has(M.REVIEW_A[6].question, '自行车下坡', 'REVIEW_A 第 7 题含自行车下坡');

checkEx(M.REVIEW_B, 'REVIEW_B', 5);
has(M.REVIEW_B[0].question, '1-2', 'REVIEW_B 第 1 题含图 1-2');
has(M.REVIEW_B[0].question, '龟兔', 'REVIEW_B 第 1 题含龟兔');
has(M.REVIEW_B[1].question, '1-3', 'REVIEW_B 第 2 题含图 1-3');
has(M.REVIEW_B[2].question, '1-4', 'REVIEW_B 第 3 题含图 1-4');
has(M.REVIEW_B[3].question, '2.0 cm', 'REVIEW_B 第 4 题含遮光条宽度');
has(M.REVIEW_B[3].answer, '0.12', 'REVIEW_B 第 4 题答案含 0.12');
has(M.REVIEW_B[4].question, '电梯', 'REVIEW_B 第 5 题含电梯');

// ═══════════════════════════ 板块 6 · 查询函数 ═══════════════════════════

// layerOf
lf('质点', '对象层', ['质点', '参考系']);
lf('参考系', '对象层', ['质点', '参考系']);
lf('理想化物理模型', '对象层', ['理想化']);
lf('香蕉球', '对象层', ['香蕉球']);
lf('地球公转', '对象层', ['地球公转']);
lf('地球自转', '对象层', ['地球自转']);
lf('雄鹰', '对象层', ['雄鹰']);
lf('列车', '对象层', ['列车']);
lf('时刻', '位置层', ['时刻', '时间间隔']);
lf('时间间隔', '位置层', ['时刻', '时间间隔']);
lf('坐标系', '位置层', ['坐标系']);
lf('位移', '位置层', ['位移']);
lf('路程', '位置层', ['路程']);
lf('矢量', '位置层', ['矢量', '标量']);
lf('标量', '位置层', ['矢量', '标量']);
lf('x-t 图像', '位置层', ['x-t']);
lf('打点计时器', '位置层', ['打点计时器']);
lf('电磁打点计时器', '位置层', ['电磁打点']);
lf('电火花计时器', '位置层', ['电火花']);
lf('计数点', '位置层', ['计数点']);
lf('频闪照相', '位置层', ['频闪']);
lf('全球卫星导航系统', '位置层', ['全球卫星导航']);
lf('北斗', '位置层', ['北斗']);
lf('速度', '变化率层', ['速度', '加速度']);
lf('速率', '变化率层', ['速率']);
lf('平均速度', '变化率层', ['平均速度']);
lf('瞬时速度', '变化率层', ['瞬时速度']);
lf('加速度', '变化率层', ['加速度']);
lf('变化率', '变化率层', ['变化率']);
lf('斜率', '变化率层', ['斜率']);
lf('匀速直线运动', '变化率层', ['匀速直线']);
lf('v-t 图像', '变化率层', ['v-t']);
lf('位移传感器', '变化率层', ['位移传感器']);
lfe('完全对不上的词zzz', '对象层');
fnNull('layerOf');

// 对象函数
objHit('massPointOf', '质点', M.MASS_POINT, 'massPointOf');
objHit('idealModelOf', '理想化', M.IDEAL_MODEL, 'idealModelOf');
objHit('massPointCriterionOf', '能否看成质点', M.MASS_POINT_CRITERION, 'massPointCriterionOf');
objHit('referenceFrameOf', '参考系', M.REFERENCE_FRAME, 'referenceFrameOf');
objHit('motionRelativityOf', '相对性', M.MOTION_RELATIVITY, 'motionRelativityOf');
objHit('timeMomentOf', '时刻', M.TIME_MOMENT, 'timeMomentOf');
objHit('coordSystemOf', '坐标系', M.COORD_SYSTEM, 'coordSystemOf');
objHit('displacementOf', '位移', M.DISPLACEMENT, 'displacementOf');
objHit('pathLengthOf', '路程', M.PATH_LENGTH, 'pathLengthOf');
objHit('vectorScalarOf', '矢量', M.VECTOR_SCALAR, 'vectorScalarOf');
objHit('displacement1dOf', '直线运动的位移', M.DISPLACEMENT_1D, 'displacement1dOf');
objHit('xtGraphOf', 'x-t', M.XT_GRAPH, 'xtGraphOf');
objHit('tickerEmOf', '电磁打点计时器', M.TICKER_EM, 'tickerEmOf');
objHit('tickerSparkOf', '电火花计时器', M.TICKER_SPARK, 'tickerSparkOf');
objHit('tickerExpOf', '练习使用打点计时器', M.TICKER_EXP, 'tickerExpOf');
objHit('gnssOf', '全球卫星导航系统', M.GNSS, 'gnssOf');
objHit('velocityOf', '速度的定义', M.VELOCITY, 'velocityOf');
objHit('avgVelocityOf', '平均速度', M.AVERAGE_VELOCITY, 'avgVelocityOf');
objHit('instVelocityOf', '瞬时速度', M.INSTANT_VELOCITY, 'instVelocityOf');
objHit('speedOf', '速率', M.SPEED, 'speedOf');
objHit('uniformLinearOf', '匀速直线运动', M.UNIFORM_LINEAR, 'uniformLinearOf');
objHit('vtGraphOf', 'v-t', M.VT_GRAPH, 'vtGraphOf');
objHit('tapeAvgOf', '测量纸带的平均速度', M.TAPE_AVG, 'tapeAvgOf');
objHit('tapeInstOf', '测量纸带的瞬时速度', M.TAPE_INST, 'tapeInstOf');
objHit('sensorSpeedOf', '位移传感器', M.SENSOR_SPEED, 'sensorSpeedOf');
objHit('accelerationOf', '加速度的定义', M.ACCELERATION, 'accelerationOf');
objHit('accelDirOf', '加速度的方向', M.ACCEL_DIRECTION, 'accelDirOf');
objHit('vtSlopeOf', '图线的倾斜程度', M.VT_SLOPE, 'vtSlopeOf');
objHit('accelTableOf', '一些运动物体的加速度', M.ACCEL_TABLE, 'accelTableOf');
objHit('changeRateOf', '变化率', M.CHANGE_RATE, 'changeRateOf');
objHit('stseTransportOf', '交通工具与社会发展', M.STSE_TRANSPORT, 'stseTransportOf');
objHit('chapterSummaryOf', '章小结', M.CHAPTER_SUMMARY, 'chapterSummaryOf');
objHit('crossLayerOf', '单一判据', M.CROSS_LAYER, 'crossLayerOf');

fnObj('massPointOf', '有质量的点', Q4K, [['对象', '质点']]);
fnObj('idealModelOf', '理想模型', Q4K, [['对象', '理想化']]);
fnObj('referenceFrameOf', 'reference frame', Q4K, [['对象', '参考系']]);
fnObj('displacementOf', 'displacement', Q4K, [['对象', '位移']]);
fnObj('pathLengthOf', 'path', Q4K, [['对象', '路程']]);
fnObj('vectorScalarOf', '标量', Q4K, [['对象', '矢量']]);
fnObj('displacement1dOf', 'Δx', Q4K, [['对象', '直线运动的位移']]);
fnObj('xtGraphOf', '位置—时间图像', Q4K, [['对象', 'x-t']]);
fnObj('tickerEmOf', '振针', Q4K, [['对象', '电磁打点计时器']]);
fnObj('tickerSparkOf', '墨粉', Q4K, [['对象', '电火花计时器']]);
fnObj('tickerExpOf', '原始数据', Q4K, [['对象', '打点计时器']]);
fnObj('gnssOf', '北斗', Q4K, [['对象', '全球卫星导航系统']]);
fnObj('velocityOf', 'v=Δx/Δt', Q4K, [['对象', '速度']]);
fnObj('avgVelocityOf', 'average velocity', Q4K, [['对象', '平均速度']]);
fnObj('instVelocityOf', 'instantaneous velocity', Q4K, [['对象', '瞬时速度']]);
fnObj('speedOf', '速度计', Q4K, [['对象', '速率']]);
fnObj('uniformLinearOf', '匀速直线', Q4K, [['对象', '匀速直线运动']]);
fnObj('vtGraphOf', '速度—时间图像', Q4K, [['对象', 'v-t']]);
fnObj('tapeAvgOf', '每5个点', Q4K, [['对象', '平均速度']]);
fnObj('tapeInstOf', '每3个点', Q4K, [['对象', '瞬时速度']]);
fnObj('sensorSpeedOf', '红外线脉冲', Q4K, [['对象', '位移传感器']]);
fnObj('accelerationOf', 'a=Δv/Δt', Q4K, [['对象', '加速度']]);
fnObj('accelDirOf', 'Δv的方向', Q4K, [['对象', '加速度的方向']]);
fnObj('vtSlopeOf', '斜率表示加速度', Q4K, [['对象', 'v-t 图像看加速度']]);
fnObj('accelTableOf', '伞兵着陆', Q4K, [['对象', '加速度']]);
fnObj('changeRateOf', '对时间的变化率', Q4K, [['对象', '变化率']]);
fnObj('stseTransportOf', '磁悬浮列车', Q4K, [['对象', '交通工具']]);
fnObj('chapterSummaryOf', '小结示例', '节,书页,导语,方法,概念梳理,研究方法,实验工具,态度责任,注意', [['节', '章小结示例']]);
fnObj('crossLayerOf', '研究谁', Q4K, [['对象', '单一判据']]);

fnEmpty('massPointOf', '完全对不上的词zzz', Q4K, '质点');
fnEmpty('gnssOf', '完全对不上的词zzz', Q4K, '全球卫星导航系统');
fnEmpty('accelTableOf', '完全对不上的词zzz', Q4K, '加速度');
fnEmpty('chapterSummaryOf', '完全对不上的词zzz', '节,书页,导语,方法,概念梳理,研究方法,实验工具,态度责任,注意', '章小结');

for (const f of ['massPointOf', 'idealModelOf', 'massPointCriterionOf', 'referenceFrameOf', 'motionRelativityOf',
  'timeMomentOf', 'coordSystemOf', 'displacementOf', 'pathLengthOf', 'vectorScalarOf', 'displacement1dOf',
  'xtGraphOf', 'tickerEmOf', 'tickerSparkOf', 'tickerExpOf', 'gnssOf', 'velocityOf', 'avgVelocityOf',
  'instVelocityOf', 'speedOf', 'uniformLinearOf', 'vtGraphOf', 'tapeAvgOf', 'tapeInstOf', 'sensorSpeedOf',
  'accelerationOf', 'accelDirOf', 'vtSlopeOf', 'accelTableOf', 'changeRateOf', 'stseTransportOf',
  'chapterSummaryOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf']) {
  fnNull(f);
}

// exerciseOf
eq(M.exerciseOf('1.1-1').no, 1, 'exerciseOf 1.1-1');
eq(M.exerciseOf('1.2-6').no, 6, 'exerciseOf 1.2-6');
eq(M.exerciseOf('1.3-3').no, 3, 'exerciseOf 1.3-3');
eq(M.exerciseOf('1.4-5').no, 5, 'exerciseOf 1.4-5');
eq(M.exerciseOf('复习A-7').no, 7, 'exerciseOf 复习A-7');
eq(M.exerciseOf('复习B-5').no, 5, 'exerciseOf 复习B-5');
eq(M.exerciseOf('1.1-1'), M.S1_EXERCISES[0], 'exerciseOf 1.1-1 是同一对象');
eq(M.exerciseOf('复习B-1'), M.REVIEW_B[0], 'exerciseOf 复习B-1 是同一对象');
eq(keysOf(M.exerciseOf('1.1-1')), EXK, 'exerciseOf 命中字段集');
has(M.exerciseOf('1.1-99')['说明'], '复习B', 'exerciseOf 越界落 EMPTY 且说明含题号格式');
has(M.exerciseOf('1.2-0')['说明'], '关键词', 'exerciseOf 题号 0 落 EMPTY');
has(M.exerciseOf('完全对不上的词zzz')['说明'], '可问题号', 'exerciseOf 未命中说明');
eq(M.exerciseOf('蚂蚁').no, 1, 'exerciseOf 关键词蚂蚁命中');
has(M.exerciseOf('蚂蚁').question, '蚂蚁', 'exerciseOf 关键词命中题干含蚂蚁');
eq(M.exerciseOf('龟兔').no, 1, 'exerciseOf 关键词龟兔命中');
has(M.exerciseOf('龟兔').question, '龟兔', 'exerciseOf 关键词命中题干含龟兔');
eq(M.exerciseOf('台球').no, 6, 'exerciseOf 关键词台球命中复习A 第 6 题');
eq(M.exerciseOf('遮光条').no, 4, 'exerciseOf 关键词遮光条命中复习B 第 4 题');
eq(M.exerciseOf('11.3').no, 1, 'exerciseOf 关键词 11.3 命中 S4 第 1 题');
eq(M.exerciseOf('电梯').no, 5, 'exerciseOf 关键词电梯命中复习B 第 5 题');

// termOf
eq(M.TERM_LIST.length, 38, 'TERM_LIST 38 条');
for (const t of M.TERM_LIST) {
  eq(keysOf(t), TK, `TERM ${t['术语']} 字段集`);
  eq(M.termOf(t['术语'])['术语'], t['术语'], `termOf(${t['术语']}) 精确命中`);
}
has(M.termOf('质点')['定义'], '具有质量的点', 'termOf(质点) 定义');
has(M.termOf('参考系')['定义'], '作为参考的物体', 'termOf(参考系) 定义');
has(M.termOf('位移')['定义'], '有向线段', 'termOf(位移) 定义');
has(M.termOf('路程')['定义'], '轨迹的长度', 'termOf(路程) 定义');
has(M.termOf('速度')['定义'], 'Δx/Δt', 'termOf(速度) 定义含公式');
has(M.termOf('加速度')['定义'], 'Δv/Δt', 'termOf(加速度) 定义含公式');
has(M.termOf('速率')['定义'], '瞬时速度的大小', 'termOf(速率) 定义');
has(M.termOf('质点')['注意'], '质量', 'termOf(质点) 注意含质量');
has(M.termOf('变化率')['注意'], '变化率大', 'termOf(变化率) 注意');
has(M.termOf('打点计时器')['要点'], '电磁打点计时器', 'termOf(打点计时器) 要点');
has(M.termOf('位移传感器')['要点'], '红外线', 'termOf(位移传感器) 要点含红外线');
has(M.termOf('斜率')['要点'], '加速度', 'termOf(斜率) 要点含加速度');
has(M.termOf('全球卫星导航系统')['要点'], '北斗', 'termOf(GNSS) 要点含北斗');
eq(M.termOf('完全对不上的词zzz'), null, 'termOf 未命中 null');

// numberOf
eq(M.NUM_LIST.length, 52, 'NUM_LIST 52 条');
const numVals = new Set();
for (const n of M.NUM_LIST) {
  eq(keysOf(n), NK, `NUM ${n['对象']} 字段集`);
  ok(!numVals.has(n['数值'].replace(/\s/g, '')), `NUM ${n['对象']} 数值不重复`);
  numVals.add(n['数值'].replace(/\s/g, ''));
  ok(!/^[0-9]/.test(n['对象']), `NUM ${n['对象']} 对象名不以数值开头`);
  eq(M.numberOf(n['对象'])['对象'], n['对象'], `numberOf(${n['对象']}) 精确命中`);
  ok(M.numberOf(n['数值']) != null, `numberOf(${n['数值']}) 按数值命中`);
}
has(M.numberOf('地球直径')['数值'], '1.3×10⁴', 'numberOf 地球直径');
has(M.numberOf('地日距离')['数值'], '1.5×10⁸', 'numberOf 地日距离');
has(M.numberOf('北京至重庆直线距离')['数值'], '1 300 km', 'numberOf 北京至重庆');
has(M.numberOf('电磁打点计时器工作电压')['数值'], '8 V', 'numberOf 电压');
has(M.numberOf('电源频率')['数值'], '50 Hz', 'numberOf 频率');
has(M.numberOf('打点间隔')['数值'], '0.02 s', 'numberOf 打点间隔');
has(M.numberOf('测平均速度的计数点间隔')['数值'], '0.1 s', 'numberOf 平均速度计数点间隔');
has(M.numberOf('测瞬时速度的计数点间隔')['数值'], '0.06 s', 'numberOf 瞬时速度计数点间隔');
has(M.numberOf('子弹在枪筒中的加速度')['数值'], '5×10⁴', 'numberOf 子弹加速度');
has(M.numberOf('遮光条宽度')['数值'], '2.0 cm', 'numberOf 遮光条宽度');
has(M.numberOf('北斗二号系统建成时间')['数值'], '2012', 'numberOf 北斗二号');
has(M.numberOf('北斗三号系统建成时间')['数值'], '2020', 'numberOf 北斗三号');
eq(M.numberOf('完全对不上的词zzz'), null, 'numberOf 未命中 null');

// trapOf
eq(M.TRAPS.length, 100, 'TRAPS 100 条');
eq(M.TRAPS_OBJECT.length, 30, 'TRAPS_OBJECT 30 条');
eq(M.TRAPS_POSITION.length, 35, 'TRAPS_POSITION 35 条');
eq(M.TRAPS_RATE.length, 35, 'TRAPS_RATE 35 条');
eq(M.TRAPS.length, M.TRAPS_OBJECT.length + M.TRAPS_POSITION.length + M.TRAPS_RATE.length, 'TRAPS 是三组之和');
eq(M.TRAPS.filter((t) => t.ok).length, 70, 'TRAPS 对 70 条');
eq(M.TRAPS.filter((t) => !t.ok).length, 30, 'TRAPS 错 30 条');
eq(M.TRAPS_OBJECT.filter((t) => t.ok).length, 20, 'TRAPS_OBJECT 对 20 条');
eq(M.TRAPS_POSITION.filter((t) => t.ok).length, 25, 'TRAPS_POSITION 对 25 条');
eq(M.TRAPS_RATE.filter((t) => t.ok).length, 25, 'TRAPS_RATE 对 25 条');

const qSeen = new Set();
for (const t of M.TRAPS) {
  eq(keysOf(t), TPK, `TRAP 字段集（${t.q.slice(0, 8)}…）`);
  ok(t.a === '对' || t.a === '错', `TRAP a 值合法（${t.q.slice(0, 8)}…）`);
  ok(String(t.why).length >= 6, `TRAP why 至少 6 字符（${t.q.slice(0, 8)}…）`);
  eq(t.ok, t.a === '对', `TRAP ok 与 a 一致（${t.q.slice(0, 8)}…）`);
  ok(/[。？]$/.test(t.q), `TRAP 题干带句末标点（${t.q.slice(0, 8)}…）`);
  ok(!/['\\]/.test(t.q), `TRAP 题干不含单引号或反斜杠（${t.q.slice(0, 8)}…）`);
  ok(!/['\\]/.test(t.why), `TRAP why 不含单引号或反斜杠（${t.q.slice(0, 8)}…）`);
  const k = t.q.replace(/\s/g, '');
  ok(!qSeen.has(k), `TRAP 题干唯一（${t.q.slice(0, 8)}…）`);
  qSeen.add(k);
  const hit = M.trapOf(t.q);
  ok(hit != null && hit.q.replace(/\s/g, '') === k, `TRAP 能被 trapOf 自命中（${t.q.slice(0, 8)}…）`);
  ok(M.trapOf(t.q) === t, `TRAP 自命中返回同一对象（${t.q.slice(0, 8)}…）`);
}
has(M.trapOf('质点是一个具有质量的点，它忽略了物体的大小和形状。').why, '大小和形状', 'trapOf 命中质点条并带 why');
eq(M.trapOf('质点是一个具有质量的点，它忽略了物体的大小和形状。').a, '对', 'trapOf 质点条判对');
has(M.trapOf('只有体积很小的物体才能看成质点。').why, '研究的问题', 'trapOf 体积小条 why');
eq(M.trapOf('只有体积很小的物体才能看成质点。').a, '错', 'trapOf 体积小条判错');
eq(M.trapOf('完全对不上的词zzz'), null, 'trapOf 未命中 null');

// ═══════════════════════════ 板块 7 · 汇总 ═══════════════════════════

if (fails.length) {
  console.log('✘ 失败 ' + fails.length + ' 条：');
  for (const f of fails.slice(0, 60)) console.log('  - ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
} else {
  console.log(`${pass} / ${pass + fails.length} 通过`);
  console.log('全部通过 ✔');
}
