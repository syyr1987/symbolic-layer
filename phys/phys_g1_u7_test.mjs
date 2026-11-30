import * as M from './phys_g1_u7.mjs';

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
  'KEPLER_FIRST', 'KEPLER_SECOND', 'KEPLER_THIRD', 'ELLIPSE_DRAW', 'CIRCULAR_APPROX', 'PLANET_LAW_HISTORY',
  'PLANET_SUN_FORCE', 'MONTH_EARTH_TEST', 'UNIVERSAL_GRAVITATION', 'GRAV_CONSTANT', 'WEIGH_EARTH', 'WEIGH_SUN',
  'DISCOVER_NEPTUNE', 'HALLEY_PREDICT',
  'COSMIC_VELOCITY', 'SATELLITE', 'MANNED_SPACE', 'BLACK_HOLE', 'RELATIVITY_POSTULATE', 'TIME_DILATION',
  'LENGTH_CONTRACTION', 'NEWTON_LIMIT', 'COSMOS_EVOLUTION',
  'CROSS_LAYER', 'CHAPTER_SUMMARY',
  'S1_EXERCISES', 'S2_EXERCISES', 'S3_EXERCISES', 'S4_EXERCISES', 'S5_EXERCISES', 'REVIEW_A', 'REVIEW_B',
  'TERM_LIST', 'NUM_LIST', 'TRAPS_PROP', 'TRAPS_INTER', 'TRAPS_COMP', 'TRAPS',
  'Q4F', 'LFF', 'TF', 'NMF',
];
const EXPECT_FN = ['layerOf', 'crossLayerOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'];

eq(EXPECT_OBJ.length, 51, 'EXPECT_OBJ 51 项');
eq(EXPECT_FN.length, 6, 'EXPECT_FN 6 项');
eq(Object.keys(M).length, 80, '导出总数 80');
for (const k of EXPECT_OBJ) ok(k in M, `导出含 ${k}`);
for (const k of EXPECT_FN) ok(k in M, `导出含函数 ${k}`);

const OBJ_FNS = [
  'keplerFirstOf', 'keplerSecondOf', 'keplerThirdOf', 'ellipseDrawOf', 'circularApproxOf', 'planetLawHistoryOf',
  'planetSunForceOf', 'monthEarthTestOf', 'universalGravitationOf', 'gravConstantOf', 'weighEarthOf', 'weighSunOf',
  'discoverNeptuneOf', 'halleyPredictOf',
  'cosmicVelocityOf', 'satelliteOf', 'mannedSpaceOf', 'blackHoleOf', 'relativityPostulateOf', 'timeDilationOf',
  'lengthContractionOf', 'newtonLimitOf', 'cosmosEvolutionOf',
];
eq(OBJ_FNS.length, 23, 'OBJ_FNS 23 项');
for (const k of OBJ_FNS) eq(typeof M[k], 'function', `${k} 是函数`);
for (const k of EXPECT_FN) eq(typeof M[k], 'function', `${k} 是函数`);

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是数组');
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// COVER 函数锚点（显式列表，不能用 map）
const COVER_FN = [
  M.keplerFirstOf, M.keplerSecondOf, M.keplerThirdOf, M.ellipseDrawOf, M.circularApproxOf, M.planetLawHistoryOf,
  M.planetSunForceOf, M.monthEarthTestOf, M.universalGravitationOf, M.gravConstantOf, M.weighEarthOf, M.weighSunOf,
  M.discoverNeptuneOf, M.halleyPredictOf,
  M.cosmicVelocityOf, M.satelliteOf, M.mannedSpaceOf, M.blackHoleOf, M.relativityPostulateOf, M.timeDilationOf,
  M.lengthContractionOf, M.newtonLimitOf, M.cosmosEvolutionOf,
  M.layerOf, M.crossLayerOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER_FN.length, 29, 'COVER_FN 29 个函数锚点');
for (let i = 0; i < COVER_FN.length; i++) eq(typeof COVER_FN[i], 'function', `COVER_FN[${i}] 是函数`);

// COVER 对象锚点（显式列表）
const COVER_OBJ = [
  M.UNIT_OPENING, M.LAYERS, M.UNIT_SKELETON, M.CONCEPT_MAP,
  M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO, M.S5_INTRO,
  M.KEPLER_FIRST, M.KEPLER_SECOND, M.KEPLER_THIRD, M.ELLIPSE_DRAW, M.CIRCULAR_APPROX, M.PLANET_LAW_HISTORY,
  M.PLANET_SUN_FORCE, M.MONTH_EARTH_TEST, M.UNIVERSAL_GRAVITATION, M.GRAV_CONSTANT, M.WEIGH_EARTH, M.WEIGH_SUN,
  M.DISCOVER_NEPTUNE, M.HALLEY_PREDICT,
  M.COSMIC_VELOCITY, M.SATELLITE, M.MANNED_SPACE, M.BLACK_HOLE, M.RELATIVITY_POSTULATE, M.TIME_DILATION,
  M.LENGTH_CONTRACTION, M.NEWTON_LIMIT, M.COSMOS_EVOLUTION,
  M.CROSS_LAYER, M.CHAPTER_SUMMARY,
  M.S1_EXERCISES, M.S2_EXERCISES, M.S3_EXERCISES, M.S4_EXERCISES, M.S5_EXERCISES, M.REVIEW_A, M.REVIEW_B,
  M.TERM_LIST, M.NUM_LIST, M.TRAPS_PROP, M.TRAPS_INTER, M.TRAPS_COMP, M.TRAPS,
  M.Q4F, M.LFF, M.TF, M.NMF,
];
eq(COVER_OBJ.length, 51, 'COVER_OBJ 51 个对象锚点');
for (let i = 0; i < COVER_OBJ.length; i++) ok(COVER_OBJ[i] != null, `COVER_OBJ[${i}] 非空`);

// ── 板块 1 章扉页与骨架 ───────────────────────────────
objOf('UNIT_OPENING', '章号,章名,书页,节数,引文,引文作者,开篇情境,核心问题,学习路径', [
  ['章号', '第七章'],
  ['章名', '万有引力与宇宙航行'],
  ['引文作者', '拉普拉斯'],
  ['开篇情境', '牛顿在驾驶'],
  ['学习路径', '7.5'],
]);
eq(M.UNIT_OPENING['书页'], '43-72', 'UNIT_OPENING 书页 43-72');
eq(M.UNIT_OPENING['节数'], 5, 'UNIT_OPENING 节数 5');
has(M.UNIT_OPENING['引文'], '《原理》', 'UNIT_OPENING 引文含《原理》');
has(M.UNIT_OPENING['核心问题'], '统一', 'UNIT_OPENING 核心问题含统一');

eq(M.LAYERS.length, 3, 'LAYERS 3 层');
eq(M.LAYERS.map((x) => x['层']).join(','), '描述层,力学层,应用层', 'LAYERS 层名顺序');
for (let i = 0; i < 3; i++) {
  eq(keysOf(M.LAYERS[i]), LFK, `LAYERS[${i}] 字段集`);
  for (const f of ['层', '核心问题', '判据', '边界']) nonEmpty(M.LAYERS[i][f], `LAYERS[${i}].${f}`);
}
has(M.LAYERS[0]['核心问题'], '行星到底怎么运动', 'LAYERS[0] 核心问题');
has(M.LAYERS[0]['判据'], '开普勒', 'LAYERS[0] 判据含开普勒');
has(M.LAYERS[0]['判据'], '半长轴', 'LAYERS[0] 判据含半长轴');
has(M.LAYERS[0]['判据'], '地心说', 'LAYERS[0] 判据含地心说');
has(M.LAYERS[0]['边界'], '不涉及是什么力', 'LAYERS[0] 边界');
has(M.LAYERS[1]['核心问题'], '什么力', 'LAYERS[1] 核心问题');
has(M.LAYERS[1]['判据'], '万有引力', 'LAYERS[1] 判据含万有引力');
has(M.LAYERS[1]['判据'], '引力常量', 'LAYERS[1] 判据含引力常量');
has(M.LAYERS[1]['判据'], '卡文迪什', 'LAYERS[1] 判据含卡文迪什');
has(M.LAYERS[1]['边界'], '不涉及航天器发射', 'LAYERS[1] 边界');
has(M.LAYERS[2]['核心问题'], '上天', 'LAYERS[2] 核心问题');
has(M.LAYERS[2]['判据'], '宇宙速度', 'LAYERS[2] 判据含宇宙速度');
has(M.LAYERS[2]['判据'], '时间延缓', 'LAYERS[2] 判据含时间延缓');
has(M.LAYERS[2]['判据'], '黑洞', 'LAYERS[2] 判据含黑洞');
has(M.LAYERS[2]['边界'], '不再重新推导', 'LAYERS[2] 边界');

objOf('UNIT_SKELETON', '三层划分,合并依据,单一判据,节次归属,边界', [
  ['三层划分', '描述层'],
  ['合并依据', '7.2 与 7.3 合并'],
  ['单一判据', '三问'],
  ['节次归属', '7.5'],
  ['边界', '牛顿力学不会被新的科学成就所否定'],
]);
objOf('CONCEPT_MAP', '中心概念,上游,下游,关键量', [
  ['中心概念', '万有引力'],
  ['上游', '牛顿第二定律'],
  ['下游', '第八章'],
  ['关键量', '引力常量'],
]);

objOf('S1_INTRO', '节号,节名,书页,核心问题,问题情境,地心说日心说,开普勒第一定律,开普勒第二定律,开普勒第三定律,做一做,圆轨道近似,科学漫步,注意', [
  ['节号', '7.1'],
  ['节名', '行星的运动'],
  ['书页', '44-48'],
  ['开普勒第一定律', '椭圆'],
  ['开普勒第二定律', '扫过的面积'],
  ['开普勒第三定律', 'a³/T²'],
  ['做一做', '图钉'],
  ['圆轨道近似', '太阳处在圆心'],
  ['科学漫步', '托勒密'],
]);
objOf('S2_INTRO', '节号,节名,书页,核心问题,问题情境,历史探索,行星与太阳间的引力,月地检验,万有引力定律,引力常量,思考与讨论,拓展学习,科学漫步,注意', [
  ['节号', '7.2'],
  ['节名', '万有引力定律'],
  ['书页', '49-54'],
  ['历史探索', '胡克'],
  ['行星与太阳间的引力', '4π²km'],
  ['月地检验', '60 倍'],
  ['万有引力定律', '自然哲学的数学原理'],
  ['引力常量', '6.67×10⁻¹¹'],
  ['拓展学习', '卡文迪什'],
  ['科学漫步', '1643'],
]);
objOf('S3_INTRO', '节号,节名,书页,核心问题,问题情境,称量地球,计算天体质量,思考与讨论,发现未知天体,预言哈雷彗星,其他成就,注意', [
  ['节号', '7.3'],
  ['节名', '万有引力理论的成就'],
  ['书页', '55-58'],
  ['称量地球', 'gR²/G'],
  ['计算天体质量', '4π²r³'],
  ['发现未知天体', '笔尖下'],
  ['预言哈雷彗星', '76 年'],
  ['其他成就', '潮汐'],
]);
objOf('S4_INTRO', '节号,节名,书页,核心问题,问题情境,第一宇宙速度,三个宇宙速度,人造地球卫星,载人航天,STSE,科学漫步,注意', [
  ['节号', '7.4'],
  ['节名', '宇宙航行'],
  ['书页', '59-64'],
  ['第一宇宙速度', '7.9 km/s'],
  ['三个宇宙速度', '16.7 km/s'],
  ['人造地球卫星', '东方红一号'],
  ['载人航天', '杨利伟'],
  ['STSE', '北斗'],
  ['科学漫步', '黑洞'],
]);
objOf('S5_INTRO', '节号,节名,书页,核心问题,问题情境,绝对时空观,爱因斯坦假设,同时的相对性,时间延缓,长度收缩,牛顿力学的成就与局限,科学漫步,注意', [
  ['节号', '7.5'],
  ['节名', '相对论时空观与牛顿力学的局限性'],
  ['书页', '65-70'],
  ['绝对时空观', '牛顿力学时空观'],
  ['爱因斯坦假设', '光速'],
  ['同时的相对性', '前壁'],
  ['时间延缓', 'Δτ'],
  ['长度收缩', 'l₀'],
  ['牛顿力学的成就与局限', '普朗克常量'],
  ['科学漫步', '大爆炸'],
]);
// ── 板块 2 描述层 ─────────────────────────────────────
objOf('KEPLER_FIRST', Q4K, [
  ['对象', '开普勒第一定律'],
  ['依据', '椭圆'],
  ['要点', '焦点'],
  ['注意', '轨道定律'],
]);
objOf('KEPLER_SECOND', Q4K, [
  ['对象', '开普勒第二定律'],
  ['依据', '扫过的面积'],
  ['要点', '速度较大'],
  ['注意', '面积定律'],
]);
objOf('KEPLER_THIRD', Q4K, [
  ['对象', '开普勒第三定律'],
  ['依据', '半长轴'],
  ['要点', 'a³/T²'],
  ['注意', '周期定律'],
]);
objOf('ELLIPSE_DRAW', Q4K, [
  ['对象', '绘制椭圆'],
  ['依据', '图钉'],
  ['要点', '焦点'],
  ['注意', '圆'],
]);
objOf('CIRCULAR_APPROX', Q4K, [
  ['对象', '圆轨道近似'],
  ['依据', '按圆处理'],
  ['要点', '太阳处在圆心'],
  ['注意', '椭圆'],
]);
objOf('PLANET_LAW_HISTORY', Q4K, [
  ['对象', '人类对行星运动规律的认识'],
  ['依据', '匀速圆周'],
  ['要点', '第谷'],
  ['注意', '日心说'],
]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 3);
has(M.S1_EXERCISES[0].answer, '670.5', 'S1 第 1 题答案含 670.5');
has(M.S1_EXERCISES[0].keyPoint, '二分之三次方', 'S1 第 1 题要点含二分之三次方');
has(M.S1_EXERCISES[1].answer, '近地点', 'S1 第 2 题答案含近地点');
has(M.S1_EXERCISES[1].keyPoint, '开普勒第二定律', 'S1 第 2 题要点含开普勒第二定律');
has(M.S1_EXERCISES[2].answer, '20 年', 'S1 第 3 题答案含 20 年');
has(M.S1_EXERCISES[2].keyPoint, '第谷', 'S1 第 3 题要点含第谷');
has(M.S1_EXERCISES[2].question, '实验室', 'S1 第 3 题题干含实验室');

// ── 板块 3 力学层 7.2 ─────────────────────────────────
objOf('PLANET_SUN_FORCE', Q4K, [
  ['对象', '行星与太阳间的引力'],
  ['依据', '开普勒第三定律'],
  ['要点', '4π²km'],
  ['注意', '地位不等'],
]);
objOf('MONTH_EARTH_TEST', Q4K, [
  ['对象', '月—地检验'],
  ['依据', '60 倍'],
  ['要点', '2.7×10⁻³'],
  ['注意', '同一种力'],
]);
objOf('UNIVERSAL_GRAVITATION', Q4K, [
  ['对象', '万有引力定律'],
  ['依据', 'F = G m₁m₂/r²'],
  ['要点', '自然哲学的数学原理'],
  ['注意', '质心'],
]);
objOf('GRAV_CONSTANT', Q4K, [
  ['对象', '引力常量'],
  ['依据', '1798'],
  ['要点', '6.67×10⁻¹¹'],
  ['注意', '华中科技大学'],
]);

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 4);
has(M.S2_EXERCISES[0].answer, '9.6×10⁻⁷', 'S2 第 1 题答案含 9.6×10⁻⁷');
has(M.S2_EXERCISES[1].answer, '1.2×10²⁸', 'S2 第 2 题答案含 1.2×10²⁸');
has(M.S2_EXERCISES[1].keyPoint, '光年', 'S2 第 2 题要点含光年');
has(M.S2_EXERCISES[2].answer, '1.8×10²', 'S2 第 3 题答案含 1.8×10²');
has(M.S2_EXERCISES[3].answer, '3.06×10⁵', 'S2 第 4 题答案含 3.06×10⁵');
has(M.S2_EXERCISES[3].keyPoint, '干扰数据', 'S2 第 4 题要点含干扰数据');

// ── 板块 4 力学层 7.3 ─────────────────────────────────
objOf('WEIGH_EARTH', Q4K, [
  ['对象', '称量地球的质量'],
  ['依据', 'mg = G m m地/R²'],
  ['要点', '5.98×10²⁴'],
  ['注意', '卡文迪什'],
]);
objOf('WEIGH_SUN', Q4K, [
  ['对象', '计算天体的质量'],
  ['依据', 'ω = 2π/T'],
  ['要点', '4π²r³'],
  ['注意', '算不出环绕天体'],
]);
objOf('DISCOVER_NEPTUNE', Q4K, [
  ['对象', '发现未知天体'],
  ['依据', '天王星'],
  ['要点', '笔尖下'],
  ['注意', '指导作用'],
]);
objOf('HALLEY_PREDICT', Q4K, [
  ['对象', '预言哈雷彗星回归'],
  ['依据', '24 颗'],
  ['要点', '76 年'],
  ['注意', '2061'],
]);

checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 4);
has(M.S3_EXERCISES[0].answer, '1.68', 'S3 第 1 题答案含 1.68');
has(M.S3_EXERCISES[0].answer, '6m', 'S3 第 1 题答案含 6m');
has(M.S3_EXERCISES[1].answer, '不含物体质量', 'S3 第 2 题答案含不含物体质量');
has(M.S3_EXERCISES[2].answer, '5.9×10²⁴', 'S3 第 3 题答案含 5.9×10²⁴');
has(M.S3_EXERCISES[3].answer, '17.8', 'S3 第 4 题答案含 17.8');
has(M.S3_EXERCISES[3].answer, 'r₂²/r₁²', 'S3 第 4 题答案含 r₂²/r₁²');

objOf('CROSS_LAYER', Q4K, [
  ['对象', '三层的贯通'],
  ['依据', '描述层'],
  ['要点', '逃逸速度'],
  ['注意', '推理链'],
]);
objOf('CHAPTER_SUMMARY', Q4K, [
  ['对象', '本章主线'],
  ['依据', '开普勒三定律'],
  ['要点', '7.1 只描述现象'],
  ['注意', '引力常量的普适性'],
]);

// ── 板块 5 应用层与全章清单 ───────────────────────────
objOf('COSMIC_VELOCITY', Q4K, [
  ['对象', '三个宇宙速度'],
  ['依据', '√(Gm地/r)'],
  ['要点', '16.7'],
  ['注意', '√(gR)'],
]);
objOf('SATELLITE', Q4K, [
  ['对象', '人造地球卫星'],
  ['依据', '东方红一号'],
  ['要点', '36 000'],
  ['注意', '无形的绳子'],
]);
objOf('MANNED_SPACE', Q4K, [
  ['对象', '载人航天与太空探索'],
  ['依据', '杨利伟'],
  ['要点', '钱学森'],
  ['注意', '嫦娥'],
]);
objOf('BLACK_HOLE', Q4K, [
  ['对象', '黑洞'],
  ['依据', '√2'],
  ['要点', '拉普拉斯'],
  ['注意', '3 km'],
]);
objOf('RELATIVITY_POSTULATE', Q4K, [
  ['对象', '爱因斯坦的两个假设'],
  ['依据', '迈克耳孙'],
  ['要点', '光速'],
  ['注意', '1.2c'],
]);
objOf('TIME_DILATION', Q4K, [
  ['对象', '时间延缓'],
  ['依据', 'Δτ'],
  ['要点', 'Δt > Δτ'],
  ['注意', '15.6'],
]);
objOf('LENGTH_CONTRACTION', Q4K, [
  ['对象', '长度收缩'],
  ['依据', 'l₀'],
  ['要点', '长度收缩效应'],
  ['注意', '垂直于运动方向'],
]);
objOf('NEWTON_LIMIT', Q4K, [
  ['对象', '牛顿力学的成就与局限性'],
  ['依据', '微观世界'],
  ['要点', '普朗克常量'],
  ['注意', '特殊情形'],
]);
objOf('COSMOS_EVOLUTION', Q4K, [
  ['对象', '宇宙的起源与恒星的演化'],
  ['依据', '哈勃'],
  ['要点', '138 亿'],
  ['注意', 'LIGO'],
]);

checkEx(M.S4_EXERCISES, 'S4_EXERCISES', 4);
has(M.S4_EXERCISES[0].answer, 'ω = √(Gm地/r³)', 'S4 第 1 题答案含 ω = √(Gm地/r³)');
has(M.S4_EXERCISES[1].answer, '340 km', 'S4 第 2 题答案含 340 km');
has(M.S4_EXERCISES[1].keyPoint, '不要把轨道半径直接当成高度', 'S4 第 2 题要点含不要直接当高度');
has(M.S4_EXERCISES[2].answer, '三分之一次方', 'S4 第 3 题答案含三分之一次方');
has(M.S4_EXERCISES[3].answer, '7.3 km/s', 'S4 第 4 题答案含 7.3 km/s');

checkEx(M.S5_EXERCISES, 'S5_EXERCISES', 3);
has(M.S5_EXERCISES[0].answer, '先到达前壁', 'S5 第 1 题答案含先到达前壁');
has(M.S5_EXERCISES[0].keyPoint, '同时的相对性', 'S5 第 1 题要点含同时的相对性');
has(M.S5_EXERCISES[1].answer, '2.1×10⁻⁸', 'S5 第 2 题答案含 2.1×10⁻⁸');
has(M.S5_EXERCISES[2].answer, '26.0', 'S5 第 3 题答案含 26.0');
has(M.S5_EXERCISES[2].keyPoint, '静止长度', 'S5 第 3 题要点含静止长度');

checkEx(M.REVIEW_A, 'REVIEW_A', 7);
has(M.REVIEW_A[0].answer, '第二位', 'A1 答案含第二位');
has(M.REVIEW_A[0].keyPoint, '不是独立变量', 'A1 要点含不是独立变量');
has(M.REVIEW_A[1].answer, '赤道', 'A2 答案含赤道');
has(M.REVIEW_A[2].answer, '0.36', 'A3 答案含 0.36');
has(M.REVIEW_A[3].answer, '9 比 1', 'A4 答案含 9 比 1');
has(M.REVIEW_A[4].answer, '16.3', 'A5 答案含 16.3');
has(M.REVIEW_A[5].answer, '弹簧测力计', 'A6 答案含弹簧测力计');
has(M.REVIEW_A[6].answer, '1.3×10¹²', 'A7 答案含 1.3×10¹²');

checkEx(M.REVIEW_B, 'REVIEW_B', 6);
has(M.REVIEW_B[0].answer, '单摆', 'B1 答案含单摆');
has(M.REVIEW_B[0].answer, '4π² l R²/(G T²)', 'B1 答案含质量表达式');
has(M.REVIEW_B[1].answer, '3π/G', 'B2 答案含 3π/G');
has(M.REVIEW_B[2].answer, '7G m m′/(36R²)', 'B3 答案含 7Gmm′/36R²');
has(M.REVIEW_B[2].keyPoint, '割补法', 'B3 要点含割补法');
has(M.REVIEW_B[3].answer, '4.0 h', 'B4 答案含 4.0 h');
has(M.REVIEW_B[4].answer, '1/1700', 'B5 答案含 1/1700');
has(M.REVIEW_B[5].answer, '367', 'B6 答案含 367');
has(M.REVIEW_B[5].keyPoint, '角速度差', 'B6 要点含角速度差');

// TERM_LIST
eq(M.TERM_LIST.length, 15, 'TERM_LIST 15 条');
for (let i = 0; i < M.TERM_LIST.length; i++) {
  const t = M.TERM_LIST[i];
  eq(keysOf(t), TK, `TERM_LIST[${i}] 字段集`);
  for (const f of ['术语', '定义', '要点', '注意']) nonEmpty(t[f], `TERM_LIST[${i}].${f}`);
}
const TERM_NAMES = M.TERM_LIST.map((t) => t['术语']);
eq(new Set(TERM_NAMES).size, 15, 'TERM_LIST 术语唯一');
eq(TERM_NAMES[0], '万有引力定律', 'TERM_LIST[0] 万有引力定律');
eq(TERM_NAMES[4], '第一宇宙速度', 'TERM_LIST[4] 第一宇宙速度');
eq(TERM_NAMES[9], '引力常量', 'TERM_LIST[9] 引力常量');
eq(TERM_NAMES[13], '黑洞', 'TERM_LIST[13] 黑洞');
eq(TERM_NAMES[14], '引力', 'TERM_LIST[14] 引力');
for (let i = 0; i < 13; i++) ok(TERM_NAMES[i].length >= 3, `TERM_LIST[${i}] 术语 >=3 字`);
for (let i = 13; i < 15; i++) eq(TERM_NAMES[i].length, 2, `TERM_LIST[${i}] 术语 2 字`);
has(M.TERM_LIST[0]['定义'], 'F = G m₁m₂/r²', '万有引力定律定义含公式');
has(M.TERM_LIST[5]['定义'], '11.2 km/s', '第二宇宙速度定义含 11.2');
has(M.TERM_LIST[8]['要点'], '60 倍', '月—地检验要点含 60 倍');

// NUM_LIST
eq(M.NUM_LIST.length, 50, 'NUM_LIST 50 条');
for (let i = 0; i < M.NUM_LIST.length; i++) {
  const n = M.NUM_LIST[i];
  eq(keysOf(n), NK, `NUM_LIST[${i}] 字段集`);
  for (const f of ['对象', '数值', '含义', '注意']) nonEmpty(n[f], `NUM_LIST[${i}].${f}`);
  ok(!/^[0-9]/.test(n['对象']), `NUM_LIST[${i}] 对象名不以数值开头`);
}
const NUM_OBJS = M.NUM_LIST.map((n) => n['对象']);
eq(new Set(NUM_OBJS).size, 50, 'NUM_LIST 对象名唯一');
eq(M.NUM_LIST[0]['数值'], '6.67×10⁻¹¹ N·m²/kg²', 'NUM_LIST[0] 引力常量');
eq(M.NUM_LIST[3]['数值'], '7.9 km/s', 'NUM_LIST[3] 第一宇宙速度');
eq(M.NUM_LIST[4]['数值'], '11.2 km/s', 'NUM_LIST[4] 第二宇宙速度');
eq(M.NUM_LIST[5]['数值'], '16.7 km/s', 'NUM_LIST[5] 第三宇宙速度');
eq(M.NUM_LIST[6]['数值'], '约 36 000 km', 'NUM_LIST[6] 同步卫星高度');
eq(M.NUM_LIST[19]['数值'], '约 76 年', 'NUM_LIST[19] 哈雷周期');
eq(M.NUM_LIST[36]['数值'], '约 138 亿年', 'NUM_LIST[36] 宇宙年龄');
eq(M.NUM_LIST[45]['数值'], '670.5 天', 'NUM_LIST[45] 火星周期');
eq(M.NUM_LIST[49]['数值'], '约 367 天', 'NUM_LIST[49] 海王星冲日间隔');
has(M.NUM_LIST[45]['对象'], '火星公转周期', 'NUM_LIST[45] 对象含火星公转周期');
// ── 板块 6 查询函数 ───────────────────────────────────
const OBJ_PROBES = [
  ['keplerFirstOf', '开普勒第一定律', 'KEPLER_FIRST'],
  ['keplerSecondOf', '开普勒第二定律', 'KEPLER_SECOND'],
  ['keplerThirdOf', '开普勒第三定律', 'KEPLER_THIRD'],
  ['ellipseDrawOf', '绘制椭圆', 'ELLIPSE_DRAW'],
  ['circularApproxOf', '圆轨道近似', 'CIRCULAR_APPROX'],
  ['planetLawHistoryOf', '地心说', 'PLANET_LAW_HISTORY'],
  ['planetSunForceOf', '行星与太阳间的引力', 'PLANET_SUN_FORCE'],
  ['monthEarthTestOf', '月—地检验', 'MONTH_EARTH_TEST'],
  ['universalGravitationOf', '万有引力定律', 'UNIVERSAL_GRAVITATION'],
  ['gravConstantOf', '引力常量', 'GRAV_CONSTANT'],
  ['weighEarthOf', '称量地球的质量', 'WEIGH_EARTH'],
  ['weighSunOf', '计算天体的质量', 'WEIGH_SUN'],
  ['discoverNeptuneOf', '海王星', 'DISCOVER_NEPTUNE'],
  ['halleyPredictOf', '预言哈雷彗星回归', 'HALLEY_PREDICT'],
  ['cosmicVelocityOf', '三个宇宙速度', 'COSMIC_VELOCITY'],
  ['satelliteOf', '人造卫星', 'SATELLITE'],
  ['mannedSpaceOf', '载人航天与太空探索', 'MANNED_SPACE'],
  ['blackHoleOf', '黑洞', 'BLACK_HOLE'],
  ['relativityPostulateOf', '爱因斯坦的两个假设', 'RELATIVITY_POSTULATE'],
  ['timeDilationOf', '时间延缓', 'TIME_DILATION'],
  ['lengthContractionOf', '长度收缩', 'LENGTH_CONTRACTION'],
  ['newtonLimitOf', '量子力学', 'NEWTON_LIMIT'],
  ['cosmosEvolutionOf', '宇宙的起源与恒星的演化', 'COSMOS_EVOLUTION'],
];
eq(OBJ_PROBES.length, 23, 'OBJ_PROBES 23 组');
for (const [fn, kw, cname] of OBJ_PROBES) {
  fnNull(fn);
  const r = M[fn](kw);
  ok(r != null, `${fn}(${kw}) 非空`);
  eq(keysOf(r), Q4K, `${fn}(${kw}) 字段集`);
  eq(r, M[cname], `${fn}(${kw}) 返回 ${cname}`);
  const e = M[fn]('XYZQQQ');
  eq(keysOf(e), Q4K + ',说明', `${fn} 不命中落 EMPTY`);
  nonEmpty(e && e['说明'], `${fn} EMPTY 说明非空`);
  eq(e && e['对象'], null, `${fn} EMPTY 对象为 null`);
}

// layerOf
lf('开普勒第一定律说行星沿椭圆轨道运动', '描述层', ['开普勒', '椭圆']);
lf('行星在近日点速度较大', '描述层', ['近日点']);
lf('万有引力定律 F = G m₁m₂/r²', '力学层', ['万有引力', '引力常量']);
lf('卡文迪什用扭秤测出了引力常量', '力学层', ['卡文迪什', '扭秤']);
lf('用万有引力定律称量地球的质量', '力学层', ['称量']);
lf('第一宇宙速度是 7.9 km/s', '应用层', ['宇宙速度']);
lf('地球同步卫星的周期是 24 小时', '应用层', ['同步卫星']);
lf('黑洞的逃逸速度等于光速', '应用层', ['黑洞', '逃逸速度']);
lf('时间延缓效应在高速运动时才明显', '应用层', ['时间延缓']);
lf('牛顿力学的局限性表现在微观领域', '应用层', ['牛顿力学的局限']);
lfe('今天天气不错', '未匹配到任何一层');
lfe('番茄炒蛋的做法', '未匹配到任何一层');

// crossLayerOf
fnObj('crossLayerOf', '三层之间怎么贯通', Q4K, [['要点', '逃逸速度']]);
fnEmpty('crossLayerOf', 'XYZQQQ', Q4K, '未匹配');

// exerciseOf
eq(M.exerciseOf('7.1-1'), M.S1_EXERCISES[0], 'exerciseOf 7.1-1');
eq(M.exerciseOf('7.1-3'), M.S1_EXERCISES[2], 'exerciseOf 7.1-3');
eq(M.exerciseOf('7.2-2'), M.S2_EXERCISES[1], 'exerciseOf 7.2-2');
eq(M.exerciseOf('7.3-4'), M.S3_EXERCISES[3], 'exerciseOf 7.3-4');
eq(M.exerciseOf('7.4-1'), M.S4_EXERCISES[0], 'exerciseOf 7.4-1');
eq(M.exerciseOf('7.5-2'), M.S5_EXERCISES[1], 'exerciseOf 7.5-2');
eq(M.exerciseOf('复习A-3'), M.REVIEW_A[2], 'exerciseOf 复习A-3');
eq(M.exerciseOf('复习B-6'), M.REVIEW_B[5], 'exerciseOf 复习B-6');
fnEmpty('exerciseOf', '7.1-9', EXK, '题号超出');
fnEmpty('exerciseOf', 'XYZQQQ', EXK, '未匹配');
eq(M.exerciseOf('7.1-2'), M.S1_EXERCISES[1], 'exerciseOf 7.1-2');
eq(M.exerciseOf('海王星冲日'), M.REVIEW_B[5], 'exerciseOf 关键词海王星');
fnNull('exerciseOf');

// termOf
eq(M.termOf('万有引力定律'), M.TERM_LIST[0], 'termOf 万有引力定律');
eq(M.termOf('第一宇宙速度'), M.TERM_LIST[4], 'termOf 第一宇宙速度');
eq(M.termOf('引力常量'), M.TERM_LIST[9], 'termOf 引力常量');
eq(M.termOf('黑洞'), M.TERM_LIST[13], 'termOf 黑洞');
eq(M.termOf('XYZQQQ'), null, 'termOf 未命中 null');
fnNull('termOf');

// numberOf
eq(M.numberOf('引力常量 G 的数值'), M.NUM_LIST[0], 'numberOf 引力常量 G 的数值');
eq(M.numberOf('引力常量G的数值'), M.NUM_LIST[0], 'numberOf 去空格也命中');
eq(M.numberOf('第一宇宙速度'), M.NUM_LIST[3], 'numberOf 第一宇宙速度');
eq(M.numberOf('7.9 km/s'), M.NUM_LIST[3], 'numberOf 数值精确');
eq(M.numberOf('μ 子低速运动时的平均寿命')['对象'], 'μ 子低速运动时的平均寿命', 'numberOf μ 子低速寿命');
eq(M.numberOf('LIGO 探测到双黑洞合并引力波信号的年份')['对象'], 'LIGO 探测到双黑洞合并引力波信号的年份', 'numberOf LIGO 双黑洞');
eq(M.numberOf('XYZQQQ'), null, 'numberOf 未命中 null');
fnNull('numberOf');

// trapOf
eq(M.trapOf(M.TRAPS[0].q), M.TRAPS[0], 'trapOf 第 1 条');
eq(M.trapOf(M.TRAPS[15].q), M.TRAPS[15], 'trapOf 第 16 条');
eq(M.trapOf(M.TRAPS[31].q), M.TRAPS[31], 'trapOf 第 32 条');
eq(M.trapOf('XYZQQQ'), null, 'trapOf 未命中 null');
fnNull('trapOf');

// ── 板块 7 TRAPS 全量校验 ─────────────────────────────
eq(M.TRAPS_PROP.length, 12, 'TRAPS_PROP 12 条');
eq(M.TRAPS_INTER.length, 10, 'TRAPS_INTER 10 条');
eq(M.TRAPS_COMP.length, 10, 'TRAPS_COMP 10 条');
eq(M.TRAPS.length, 32, 'TRAPS 合计 32 条');
eq(M.TRAPS.length, M.TRAPS_PROP.length + M.TRAPS_INTER.length + M.TRAPS_COMP.length, 'TRAPS 等于三组之和');
for (let i = 0; i < 32; i++) {
  const t = M.TRAPS[i];
  eq(keysOf(t), TPK, `TRAPS[${i}] 字段集`);
  ok(t['a'] === '对' || t['a'] === '错', `TRAPS[${i}] a 只能是 对/错`);
  eq(t['ok'], t['a'] === '对', `TRAPS[${i}] ok 与 a 一致`);
  nonEmpty(t['q'], `TRAPS[${i}] 题干非空`);
  ok(t['why'].length >= 6, `TRAPS[${i}] why >=6 字`);
  ok(/[。？]$/.test(t['q']), `TRAPS[${i}] 题干带句末标点`);
}
const TQ = M.TRAPS.map((t) => t['q']);
eq(new Set(TQ).size, 32, 'TRAPS 题干唯一');
const TTRUE = M.TRAPS.filter((t) => t['ok']).length;
ok(TTRUE >= 12 && TTRUE <= 20, `TRAPS 对题数 ${TTRUE} 在 12-20 之间`);
eq(M.TRAPS[0], M.TRAPS_PROP[0], 'TRAPS[0] 来自 TRAPS_PROP');
eq(M.TRAPS[12], M.TRAPS_INTER[0], 'TRAPS[12] 来自 TRAPS_INTER');
eq(M.TRAPS[22], M.TRAPS_COMP[0], 'TRAPS[22] 来自 TRAPS_COMP');

// ── 板块 8 汇总 ───────────────────────────────────────
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  for (const f of fails) console.log(' - ' + f);
  process.exit(1);
}
console.log('全部通过 ✔');
