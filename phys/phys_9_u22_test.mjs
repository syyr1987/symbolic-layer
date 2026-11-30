import * as M from './phys_9_u22.mjs';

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

// ================= 板块 0：导出清单与函数类型 =================
const KEYS = Object.keys(M);
eq(KEYS.length, 85, '导出总数 85');

const FNS = KEYS.filter((k) => typeof M[k] === 'function');
eq(FNS.length, 35, '函数 35 个');
const OBJS = KEYS.filter((k) => typeof M[k] !== 'function');
eq(OBJS.length, 50, '对象 50 个');

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是数组');
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

arr(M.LAYERS, 'LAYERS');
eq(M.LAYERS.length, 3, 'LAYERS 三层');
eq(M.LAYERS.map((x) => x['层']).join(','), '实践层,替代层,分类层', 'LAYERS 层名顺序');
for (const l of M.LAYERS) eq(keysOf(l), LFK, `LAYERS.${l['层']} 字段集`);

arr(M.S1_EXERCISES, 'S1_EXERCISES');
arr(M.S2_EXERCISES, 'S2_EXERCISES');
arr(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES');
eq(M.S1_EXERCISES.length, 6, '22.1 六题');
eq(M.S2_EXERCISES.length, 5, '22.2 五题');
eq(M.REVIEW_EXERCISES.length, 7, '复习七题');

arr(M.TERM_LIST, 'TERM_LIST');
eq(M.TERM_LIST.length, 39, 'TERM_LIST 39 条');
arr(M.NUM_LIST, 'NUM_LIST');
eq(M.NUM_LIST.length, 33, 'NUM_LIST 33 条');

eq(M.TRAPS_CLASS.length, 33, 'TRAPS_CLASS 33 条');
eq(M.TRAPS_NEW.length, 34, 'TRAPS_NEW 34 条');
eq(M.TRAPS_PRAC.length, 33, 'TRAPS_PRAC 33 条');
eq(M.TRAPS.length, 100, 'TRAPS 合并 100 条');

// COVER 函数锚点
const COVER = [
  M.layerOf,
  M.energyHistoryOf, M.fossilFormOf, M.renewClassifyOf, M.primarySecondOf, M.energyElecOf,
  M.energyChallengeOf, M.energyGrowthOf, M.energyPollutionOf, M.cleanCoalOf,
  M.atomStructOf, M.nuclearEnergyOf, M.fissionOf, M.nuclearPlantOf, M.fusionOf, M.sunCoreOf,
  M.fusionResearchOf, M.nuclearWasteOf, M.solarUseOf, M.solarCollectorOf, M.solarCellOf,
  M.oceanWindOf, M.nuclearClassOf,
  M.homeSurveyOf, M.optimizeTargetOf, M.insulationIdeaOf, M.insulationMaterialOf,
  M.insulationTestOf, M.carAdviceOf, M.showExchangeOf, M.sustainOf,
  M.exerciseOf, M.termOf, M.numberOf, M.trapOf,
];
eq(COVER.length, 35, '覆盖率锚点 35 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

const COVER_OBJ = [
  M.Q4F, M.LFF, M.TF, M.NMF,
  M.UNIT_OPENING, M.UNIT_SKELETON, M.CONCEPT_MAP, M.S1_INTRO, M.S2_INTRO, M.S3_INTRO,
  M.ENERGY_HISTORY, M.FOSSIL_FORM, M.RENEW_CLASSIFY, M.PRIMARY_SECOND, M.ENERGY_ELEC,
  M.ENERGY_CHALLENGE, M.ENERGY_GROWTH, M.ENERGY_POLLUTION, M.CLEAN_COAL,
  M.ATOM_STRUCT, M.NUCLEAR_ENERGY, M.FISSION, M.NUCLEAR_PLANT, M.FUSION, M.SUN_CORE,
  M.FUSION_RESEARCH, M.NUCLEAR_WASTE, M.SOLAR_USE, M.SOLAR_COLLECTOR, M.SOLAR_CELL,
  M.OCEAN_WIND, M.NUCLEAR_CLASS,
  M.HOME_SURVEY, M.OPTIMIZE_TARGET, M.INSULATION_IDEA, M.INSULATION_MATERIAL,
  M.INSULATION_TEST, M.CAR_ADVICE, M.SHOW_EXCHANGE, M.SUSTAIN,
  M.S1_EXERCISES, M.S2_EXERCISES, M.REVIEW_EXERCISES,
  M.TERM_LIST, M.NUM_LIST,
  M.TRAPS_CLASS, M.TRAPS_NEW, M.TRAPS_PRAC, M.TRAPS,
  M.LAYERS,
];
eq(COVER_OBJ.length, 50, '对象覆盖率锚点 50 个');
for (const o of COVER_OBJ) ok(o != null && typeof o === 'object', '对象覆盖率锚点存在');

// ================= 板块 1：章级与骨架 =================
objOf('UNIT_OPENING', 'book,chapter,title,intro,sections,page_start,page_end,note', [
  ['chapter', '第二十二章'],
  ['title', '能源与可持续发展'],
  ['intro', '核能'],
  ['note', '没有练习与应用'],
]);
eq(M.UNIT_OPENING.sections.length, 3, 'UNIT_OPENING 三节');
has(M.UNIT_OPENING.sections.join(' '), '22.1', 'sections 含 22.1');
has(M.UNIT_OPENING.sections.join(' '), '22.2', 'sections 含 22.2');
has(M.UNIT_OPENING.sections.join(' '), '22.3', 'sections 含 22.3');
eq(M.UNIT_OPENING.page_start, 189, 'page_start 189');
eq(M.UNIT_OPENING.page_end, 206, 'page_end 206');

objOf('UNIT_SKELETON', 'chain,sections,singleCriterion,note', [
  ['chain', '能源怎么分类'],
  ['singleCriterion', '只问三件事'],
  ['singleCriterion', '能不能在短期内从自然界得到补充'],
  ['singleCriterion', '链式反应'],
  ['singleCriterion', '有方向性'],
]);
eq(M.UNIT_SKELETON.sections.length, 3, 'UNIT_SKELETON 三节');
eq(M.UNIT_SKELETON.sections.map((s) => s.layer).join(','), '分类层,替代层,实践层', '骨架层名顺序');
eq(M.UNIT_SKELETON.sections.map((s) => s.no).join(','), '22.1,22.2,22.3', '骨架节号顺序');

objOf('CONCEPT_MAP', 'center,branches,note', [
  ['center', '能源与可持续发展'],
  ['note', '分类层'],
]);
eq(M.CONCEPT_MAP.branches.length, 3, 'CONCEPT_MAP 三分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.name).join(','), '分类层,替代层,实践层', 'CONCEPT_MAP 分支名');
for (const b of M.CONCEPT_MAP.branches) arr(b.items, `CONCEPT_MAP.${b.name}.items`);

objOf('S1_INTRO', 'no,title,question,answer,moral', [
  ['no', '22.1'],
  ['title', '能源利用的现状'],
  ['answer', '可再生'],
]);
objOf('S2_INTRO', 'no,title,question,answer,moral', [
  ['no', '22.2'],
  ['title', '新能源'],
  ['answer', '核能'],
]);
objOf('S3_INTRO', 'no,title,question,answer,moral', [
  ['no', '22.3'],
  ['title', '跨学科实践'],
  ['answer', '调查'],
]);

// ================= 板块 2：分类层（22.1） =================
objOf('ENERGY_HISTORY', Q4K, [
  ['对象', '人类利用能源的历程'],
  ['依据', '钻木取火'],
  ['要点', '近一万年'],
  ['要点', '蒸汽机'],
  ['要点', '柴薪转向煤'],
  ['注意', '柴薪'],
]);
objOf('FOSSIL_FORM', Q4K, [
  ['对象', '化石能源'],
  ['依据', '千百万年前'],
  ['依据', '地质年代'],
  ['要点', '不可再生能源'],
  ['注意', '核能'],
]);
objOf('RENEW_CLASSIFY', Q4K, [
  ['对象', '可再生能源与不可再生能源'],
  ['依据', '水能和风能'],
  ['要点', '短期内从自然界得到补充'],
  ['注意', '柴薪'],
]);
objOf('PRIMARY_SECOND', Q4K, [
  ['对象', '一次能源与二次能源'],
  ['依据', '电能无法从自然界直接获取'],
  ['要点', '电能是二次能源'],
  ['注意', '两个独立维度'],
]);
objOf('ENERGY_ELEC', Q4K, [
  ['对象', '电能便于输送和转化'],
  ['依据', '光能、内能、动能'],
  ['要点', '用电器'],
  ['注意', '中间环节'],
]);
objOf('ENERGY_CHALLENGE', Q4K, [
  ['对象', '能源利用面临的挑战'],
  ['依据', '为什么还要节约能源'],
  ['要点', '有方向性、不可逆'],
  ['要点', '电冰箱'],
  ['注意', '品质'],
]);
objOf('ENERGY_GROWTH', Q4K, [
  ['对象', '能源消耗量持续增长'],
  ['依据', '世界人口的增加'],
  ['要点', '2.93×10⁷'],
  ['要点', '205 亿吨'],
  ['注意', '同一把尺子'],
]);
objOf('ENERGY_POLLUTION', Q4K, [
  ['对象', '利用能源带来的环境问题'],
  ['依据', '不可避免地会对环境造成影响'],
  ['要点', '温室效应'],
  ['要点', '二氧化硫'],
  ['要点', '一氧化碳'],
]);
objOf('CLEAN_COAL', Q4K, [
  ['对象', '燃煤发电的清洁技术'],
  ['依据', '高温高压的水蒸气'],
  ['要点', '二次加热'],
  ['要点', '洗选'],
  ['要点', '99.5%'],
  ['注意', '15 万吨'],
]);

checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 6);
has(M.S1_EXERCISES[0].question, '再列举两种', 'S1-1 题干');
has(M.S1_EXERCISES[1].question, '一次能源', 'S1-2 题干');
has(M.S1_EXERCISES[1].answer, '地热能', 'S1-2 答案含地热能');
has(M.S1_EXERCISES[1].answer, '化石能源', 'S1-2 答案含化石能源');
has(M.S1_EXERCISES[2].question, '蒸汽机', 'S1-3 题干');
has(M.S1_EXERCISES[3].question, '能量是守恒的', 'S1-4 题干');
has(M.S1_EXERCISES[3].answer, '有方向性', 'S1-4 答案');
has(M.S1_EXERCISES[4].question, '电能是可再生能源还是不可再生能源', 'S1-5 题干');
has(M.S1_EXERCISES[4].answer, '二次能源', 'S1-5 答案');
has(M.S1_EXERCISES[5].question, '减排', 'S1-6 题干');
has(M.S1_EXERCISES[5].answer, '节能', 'S1-6 答案');

// ================= 板块 3：替代层（22.2） =================
objOf('ATOM_STRUCT', Q4K, [
  ['对象', '原子核的结构'],
  ['依据', '质子和中子'],
  ['要点', '1 836'],
  ['要点', '中子不带电'],
  ['注意', '质子带正电'],
]);
objOf('NUCLEAR_ENERGY', Q4K, [
  ['对象', '核能'],
  ['依据', '核力'],
  ['依据', '惊人的能量'],
  ['要点', 'nuclear energy'],
  ['注意', '重核分裂'],
]);
objOf('FISSION', Q4K, [
  ['对象', '裂变与链式反应'],
  ['依据', '铀 235'],
  ['要点', '链式反应'],
  ['要点', '2 800 t'],
  ['注意', '产生几个新的中子'],
]);
objOf('NUCLEAR_PLANT', Q4K, [
  ['对象', '核电站'],
  ['依据', '原子弹'],
  ['要点', '核心设备就是核反应堆'],
  ['要点', '华龙一号'],
  ['注意', '汽轮机'],
]);
objOf('FUSION', Q4K, [
  ['对象', '聚变'],
  ['依据', '氘核'],
  ['依据', '氚核'],
  ['要点', '热核反应'],
  ['要点', '氢弹'],
  ['注意', '超高温和高压'],
]);
objOf('SUN_CORE', Q4K, [
  ['对象', '太阳内部的聚变'],
  ['依据', '氢原子核'],
  ['要点', '6 000 ℃'],
  ['要点', '50 亿年'],
  ['注意', '表面温度'],
]);
objOf('FUSION_RESEARCH', Q4K, [
  ['对象', '可控核聚变研究'],
  ['依据', '海水中蕴藏着丰富'],
  ['要点', 'EAST'],
  ['要点', '神光Ⅲ'],
  ['注意', '不是发电成功'],
]);
objOf('NUCLEAR_WASTE', Q4K, [
  ['对象', '核废料处理与核电安全'],
  ['依据', '钢筋混凝土壳'],
  ['要点', '核废料'],
  ['要点', '高温气冷堆'],
  ['注意', '福岛'],
]);
objOf('SOLAR_USE', Q4K, [
  ['对象', '太阳能的直接利用'],
  ['依据', '间接利用'],
  ['要点', '集热器'],
  ['要点', '太阳能电池'],
  ['注意', '两条路'],
]);
objOf('SOLAR_COLLECTOR', Q4K, [
  ['对象', '平板式集热器'],
  ['依据', '箱面是玻璃'],
  ['依据', '涂黑'],
  ['要点', '内能'],
  ['注意', '不是电能'],
]);
objOf('SOLAR_CELL', Q4K, [
  ['对象', '太阳能电池'],
  ['依据', '转化成电能'],
  ['要点', '使用寿命较长'],
  ['要点', '计算器'],
  ['注意', '输出是电能'],
]);
objOf('OCEAN_WIND', Q4K, [
  ['对象', '海洋能和风能'],
  ['依据', '都可以用来发电'],
  ['要点', '潮汐电站'],
  ['要点', '风车田'],
  ['注意', '可再生能源'],
]);
objOf('NUCLEAR_CLASS', Q4K, [
  ['对象', '核能的能源分类归属'],
  ['依据', '核燃料在自然界中也是有限的'],
  ['要点', '不可再生能源'],
  ['注意', '不是烧掉的'],
]);

checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 5);
has(M.S2_EXERCISES[0].question, '不带电荷', 'S2-1 题干');
has(M.S2_EXERCISES[0].answer, '中子', 'S2-1 答案含中子');
has(M.S2_EXERCISES[1].question, '10⁻¹⁰ m', 'S2-2 题干含 10⁻¹⁰ m');
has(M.S2_EXERCISES[1].question, '10⁻¹⁵ m', 'S2-2 题干含 10⁻¹⁵ m');
has(M.S2_EXERCISES[1].answer, '绿豆', 'S2-2 答案含绿豆');
has(M.S2_EXERCISES[2].question, '聚变', 'S2-3 题干');
has(M.S2_EXERCISES[2].answer, 'EAST', 'S2-3 答案含 EAST');
has(M.S2_EXERCISES[3].question, '太阳上的核能', 'S2-4 题干');
has(M.S2_EXERCISES[3].answer, '光合作用', 'S2-4 答案含光合作用');
has(M.S2_EXERCISES[4].question, '22.2-13', 'S2-5 题干含图号');
has(M.S2_EXERCISES[4].answer, '内能', 'S2-5 答案含内能');
has(M.S2_EXERCISES[4].answer, '绿色植物', 'S2-5 答案含绿色植物');

// ================= 板块 4：实践层（22.3）+ 跨层 + 复习 =================
objOf('HOME_SURVEY', Q4K, [
  ['对象', '调查家中能源的使用情况'],
  ['依据', '表 22.3-1'],
  ['要点', '200 m³'],
  ['要点', '1 000 kW·h'],
  ['要点', '500 L'],
  ['要点', '约 70%'],
  ['注意', '三组数据'],
]);
objOf('OPTIMIZE_TARGET', Q4K, [
  ['对象', '选取优化对象与确定改进方法'],
  ['依据', '能源消耗比较多'],
  ['要点', '太阳能等新能源'],
  ['要点', '技术手段'],
  ['要点', '优化家庭用车'],
  ['注意', '新能源汽车取代燃油汽车'],
]);
objOf('INSULATION_IDEA', Q4K, [
  ['对象', '方案一的思路'],
  ['依据', '热量能自发地从高温物体传递到低温物体'],
  ['要点', '羽绒服'],
  ['注意', '不是给房间加热'],
]);
objOf('INSULATION_MATERIAL', Q4K, [
  ['对象', '保温材料的选择'],
  ['依据', '热导率'],
  ['依据', '干燥程度'],
  ['要点', '铝 236'],
  ['要点', '空气约 0.03'],
  ['注意', '环保性'],
]);
objOf('INSULATION_TEST', Q4K, [
  ['对象', '方案一的检验'],
  ['依据', '简易模型'],
  ['要点', '质量相等的冰块'],
  ['要点', '相同的环境'],
  ['要点', '相同的时间'],
  ['注意', '冰块质量的变化'],
]);
objOf('CAR_ADVICE', Q4K, [
  ['对象', '方案二'],
  ['依据', '燃油汽车'],
  ['要点', '转化效率'],
  ['要点', '充电时间相对较长'],
  ['要点', '能源安全'],
  ['注意', '全生命周期'],
]);
objOf('SHOW_EXCHANGE', Q4K, [
  ['对象', '展示交流'],
  ['依据', '证据'],
  ['要点', '辩论会'],
  ['要点', '展板'],
  ['要点', '论坛'],
  ['注意', '全国所有家庭'],
]);
objOf('SUSTAIN', Q4K, [
  ['对象', '可持续发展'],
  ['依据', '重要课题'],
  ['依据', '核电站'],
  ['要点', '开源'],
  ['要点', '节流'],
  ['注意', '能源是有限的'],
]);

checkEx(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES', 7);
has(M.REVIEW_EXERCISES[0].question, '先后进行排序', '复习-1 题干');
has(M.REVIEW_EXERCISES[0].answer, '柴薪', '复习-1 答案含柴薪');
has(M.REVIEW_EXERCISES[1].question, '不可再生能源', '复习-2 题干');
has(M.REVIEW_EXERCISES[1].answer, '核能', '复习-2 答案含核能');
has(M.REVIEW_EXERCISES[2].question, '蓄电池', '复习-3 题干含蓄电池');
has(M.REVIEW_EXERCISES[2].answer, '化学能', '复习-3 答案含化学能');
has(M.REVIEW_EXERCISES[3].question, '50 W', '复习-4 题干含 50 W');
has(M.REVIEW_EXERCISES[3].question, '10 h', '复习-4 题干含 10 h');
has(M.REVIEW_EXERCISES[3].answer, '182.5', '复习-4 答案含 182.5');
has(M.REVIEW_EXERCISES[4].question, '1 118 亿千瓦时', '复习-5 题干含发电量');
has(M.REVIEW_EXERCISES[4].question, '36%', '复习-5 题干含效率');
has(M.REVIEW_EXERCISES[4].question, '3×10⁷ J/kg', '复习-5 题干含热值');
has(M.REVIEW_EXERCISES[4].answer, '3.7×10⁷ t', '复习-5 答案含结果');
has(M.REVIEW_EXERCISES[5].question, '2030 年前', '复习-6 题干含 2030');
has(M.REVIEW_EXERCISES[5].question, '2060 年前', '复习-6 题干含 2060');
has(M.REVIEW_EXERCISES[6].question, '三种不同的可再生能源', '复习-7 题干');
has(M.REVIEW_EXERCISES[6].answer, '青藏高原', '复习-7 答案含青藏高原');

// ================= 板块 5：查询函数 =================
for (const f of [
  'layerOf', 'energyHistoryOf', 'fossilFormOf', 'renewClassifyOf', 'primarySecondOf',
  'energyElecOf', 'energyChallengeOf', 'energyGrowthOf', 'energyPollutionOf', 'cleanCoalOf',
  'atomStructOf', 'nuclearEnergyOf', 'fissionOf', 'nuclearPlantOf', 'fusionOf', 'sunCoreOf',
  'fusionResearchOf', 'nuclearWasteOf', 'solarUseOf', 'solarCollectorOf', 'solarCellOf',
  'oceanWindOf', 'nuclearClassOf', 'homeSurveyOf', 'optimizeTargetOf', 'insulationIdeaOf',
  'insulationMaterialOf', 'insulationTestOf', 'carAdviceOf', 'showExchangeOf', 'sustainOf',
  'exerciseOf', 'termOf', 'numberOf', 'trapOf',
]) fnNull(f);

// ---- layerOf 三层正命中 ----
lf('保温材料', '实践层', ['热导率']);
lf('热导率', '实践层', ['热导率']);
lf('冰块', '实践层', ['热导率']);
lf('简易模型', '实践层', ['热导率']);
lf('新能源汽车', '实践层', ['热导率']);
lf('燃油汽车', '实践层', ['热导率']);
lf('辩论会', '实践层', ['热导率']);
lf('展板', '实践层', ['热导率']);
lf('论坛', '实践层', ['热导率']);
lf('能源使用情况', '实践层', ['热导率']);
lf('优化对象', '实践层', ['热导率']);
lf('羽绒服', '实践层', ['热导率']);
lf('展示交流', '实践层', ['热导率']);
lf('设计方案', '实践层', ['热导率']);

lf('核能', '替代层', ['铀 235', '氘核']);
lf('裂变', '替代层', ['铀 235']);
lf('聚变', '替代层', ['氘核']);
lf('核反应堆', '替代层', ['铀 235']);
lf('核电站', '替代层', ['铀 235']);
lf('核废料', '替代层', ['核废料']);
lf('太阳能电池', '替代层', ['太阳能电池']);
lf('集热器', '替代层', ['集热器']);
lf('风车田', '替代层', ['风车田']);
lf('潮汐', '替代层', ['潮汐']);
lf('原子核', '替代层', ['铀 235']);
lf('质子', '替代层', ['铀 235']);
lf('环流器', '替代层', ['氘核']);
lf('EAST', '替代层', ['氘核']);
lf('高温气冷堆', '替代层', ['核反应堆']);
lf('华龙一号', '替代层', ['核反应堆']);

lf('化石能源', '分类层', ['化石能源']);
lf('可再生能源', '分类层', ['化石能源']);
lf('一次能源', '分类层', ['化石能源']);
lf('标准煤', '分类层', ['化石能源']);
lf('温室效应', '分类层', ['化石能源']);
lf('节约能源', '分类层', ['化石能源']);
lf('减排', '分类层', ['化石能源']);
lf('二氧化碳', '分类层', ['化石能源']);
lfe('zzz', '分类层');

// ---- 30 个对象函数 ----
const OBJ_CASES = [
  ['energyHistoryOf', '人类利用能源的历程', [['依据', '钻木取火'], ['要点', '近一万年']]],
  ['fossilFormOf', '化石能源', [['依据', '千百万年前'], ['要点', '不可再生能源']]],
  ['renewClassifyOf', '可再生能源', [['依据', '水能和风能'], ['要点', '短期内']]],
  ['primarySecondOf', '一次能源', [['依据', '电能无法从自然界直接获取'], ['要点', '二次能源']]],
  ['energyElecOf', '电能便于输送和转化', [['要点', '用电器'], ['注意', '中间环节']]],
  ['energyChallengeOf', '节约能源', [['要点', '不可逆'], ['要点', '电冰箱']]],
  ['energyGrowthOf', '能源消耗量', [['要点', '2.93×10⁷'], ['要点', '205 亿吨']]],
  ['energyPollutionOf', '温室效应', [['要点', '二氧化硫'], ['要点', '一氧化碳']]],
  ['cleanCoalOf', '燃煤发电的清洁技术', [['要点', '洗选'], ['要点', '99.5%']]],
  ['atomStructOf', '原子核的结构', [['要点', '1 836'], ['注意', '中子不带电']]],
  ['nuclearEnergyOf', '核力', [['依据', '惊人的能量'], ['要点', 'nuclear energy']]],
  ['fissionOf', '裂变', [['依据', '铀 235'], ['要点', '2 800 t']]],
  ['nuclearPlantOf', '核电站', [['要点', '核反应堆'], ['要点', '华龙一号']]],
  ['fusionOf', '聚变', [['依据', '氘核'], ['要点', '热核反应']]],
  ['sunCoreOf', '太阳内部', [['要点', '6 000 ℃'], ['要点', '50 亿年']]],
  ['fusionResearchOf', '可控核聚变', [['要点', 'EAST'], ['要点', '神光Ⅲ']]],
  ['nuclearWasteOf', '核废料', [['依据', '钢筋混凝土'], ['注意', '福岛']]],
  ['solarUseOf', '直接利用太阳能', [['要点', '集热器'], ['要点', '太阳能电池']]],
  ['solarCollectorOf', '集热器', [['依据', '箱面是玻璃'], ['依据', '涂黑']]],
  ['solarCellOf', '太阳能电池', [['要点', '使用寿命较长'], ['要点', '计算器']]],
  ['oceanWindOf', '海洋能', [['要点', '潮汐电站'], ['要点', '风车田']]],
  ['nuclearClassOf', '核能属于不可再生能源', [['依据', '核燃料在自然界中也是有限的'], ['要点', '不可再生能源']]],
  ['homeSurveyOf', '能源使用情况', [['要点', '200 m³'], ['要点', '1 000 kW·h']]],
  ['optimizeTargetOf', '优化对象', [['要点', '技术手段'], ['要点', '优化家庭用车']]],
  ['insulationIdeaOf', '保温层', [['要点', '羽绒服'], ['注意', '不是给房间加热']]],
  ['insulationMaterialOf', '保温材料', [['要点', '铝 236'], ['注意', '环保性']]],
  ['insulationTestOf', '简易模型', [['要点', '质量相等的冰块'], ['注意', '冰块质量的变化']]],
  ['carAdviceOf', '新能源汽车', [['要点', '充电时间相对较长'], ['要点', '能源安全']]],
  ['showExchangeOf', '展示交流', [['要点', '辩论会'], ['要点', '论坛']]],
  ['sustainOf', '可持续发展', [['要点', '开源'], ['要点', '节流']]],
];
for (const [name, q, kws] of OBJ_CASES) fnObj(name, q, Q4K, kws);
for (const [name] of OBJ_CASES) {
  const miss = M[name]('完全对不上的词zzz');
  ok(miss && Object.keys(miss).join(',') === Q4K + ',说明', `${name} EMPTY 字段集`);
  ok(miss && typeof miss['说明'] === 'string' && miss['说明'].length > 0, `${name} EMPTY 说明非空`);
}

// ---- exerciseOf ----
for (let i = 1; i <= 6; i++) {
  const r = M.exerciseOf('22.1-' + i);
  eq(r && r.no, i, `exerciseOf 22.1-${i} 题号`);
  eq(keysOf(r), EXK, `exerciseOf 22.1-${i} 字段集`);
}
for (let i = 1; i <= 5; i++) {
  const r = M.exerciseOf('22.2-' + i);
  eq(r && r.no, i, `exerciseOf 22.2-${i} 题号`);
}
for (let i = 1; i <= 7; i++) {
  const r = M.exerciseOf('复习-' + i);
  eq(r && r.no, i, `exerciseOf 复习-${i} 题号`);
}
fnEmpty('exerciseOf', '22.3-1', 'no,question,answer,keyPoint', '跨学科实践');
fnEmpty('exerciseOf', '22.1-99', 'no,question,answer,keyPoint', '可问题号');
{
  const r = M.exerciseOf('节能减排');
  eq(r && r.no, 6, 'exerciseOf 关键词节能减排命中第 6 题');
}
{
  const r = M.exerciseOf('绿豆');
  eq(r && r.no, 2, 'exerciseOf 关键词绿豆命中 22.2 第 2 题');
}
{
  const r = M.exerciseOf('碳中和');
  eq(r && r.no, 6, 'exerciseOf 关键词碳中和命中复习第 6 题');
}

// ---- termOf ----
for (const t of M.TERM_LIST) {
  const r = M.termOf(t['术语']);
  ok(r != null && r['术语'] === t['术语'], `termOf(${t['术语']}) 命中自身`);
}
eq(M.termOf('zzz'), null, 'termOf 未命中 null');
for (const t of M.TERM_LIST) eq(keysOf(t), TK, `TERM_LIST.${t['术语']} 字段集`);

// ---- numberOf ----
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n['对象']);
  ok(r != null && r['对象'] === n['对象'], `numberOf(${n['对象']}) 命中自身`);
  eq(keysOf(n), NK, `NUM_LIST.${n['对象']} 字段集`);
}
eq(M.numberOf('zzz'), null, 'numberOf 未命中 null');
{
  const r = M.numberOf('2.93×10⁷ J/kg');
  ok(r != null && r['对象'] === '标准煤热值', 'numberOf 按数值精确命中标准煤热值');
}
{
  const r = M.numberOf('205 亿吨标准煤');
  ok(r != null && r['对象'].includes('2022'), 'numberOf 按数值命中 2022 年消耗量');
}

// ================= 板块 6：TRAPS 全量校验 =================
const checkTrap = (t, label) => {
  eq(keysOf(t), TPK, `${label} 字段集`);
  nonEmpty(t.q, `${label} 题干非空`);
  ok(t.a === '对' || t.a === '错', `${label} a 只能是 对/错`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${label} why 至少 6 字符`);
  eq(t.ok, t.a === '对', `${label} ok 与 a 一致`);
  ok(/[。？]$/.test(t.q), `${label} 题干带句末标点`);
  ok(!t.q.includes("'") && !t.why.includes("'"), `${label} 不含单引号`);
  ok(!t.q.includes('\\') && !t.why.includes('\\'), `${label} 不含反斜杠`);
  const hit = M.trapOf(t.q);
  ok(hit != null && hit.q === t.q, `${label} trapOf 自命中`);
};
for (let i = 0; i < M.TRAPS_CLASS.length; i++) checkTrap(M.TRAPS_CLASS[i], `TRAPS_CLASS[${i}]`);
for (let i = 0; i < M.TRAPS_NEW.length; i++) checkTrap(M.TRAPS_NEW[i], `TRAPS_NEW[${i}]`);
for (let i = 0; i < M.TRAPS_PRAC.length; i++) checkTrap(M.TRAPS_PRAC[i], `TRAPS_PRAC[${i}]`);

const countYes = (list) => list.filter((t) => t.a === '对').length;
eq(countYes(M.TRAPS_CLASS), 23, 'TRAPS_CLASS 对 23');
eq(M.TRAPS_CLASS.length - countYes(M.TRAPS_CLASS), 10, 'TRAPS_CLASS 错 10');
eq(countYes(M.TRAPS_NEW), 24, 'TRAPS_NEW 对 24');
eq(M.TRAPS_NEW.length - countYes(M.TRAPS_NEW), 10, 'TRAPS_NEW 错 10');
eq(countYes(M.TRAPS_PRAC), 23, 'TRAPS_PRAC 对 23');
eq(M.TRAPS_PRAC.length - countYes(M.TRAPS_PRAC), 10, 'TRAPS_PRAC 错 10');
eq(countYes(M.TRAPS), 70, 'TRAPS 合计对 70');
eq(M.TRAPS.length - countYes(M.TRAPS), 30, 'TRAPS 合计错 30');

const QSET = new Set();
for (const t of M.TRAPS) {
  const k = t.q.replace(/\s/g, '');
  ok(!QSET.has(k), `TRAPS 题干重复：${t.q}`);
  QSET.add(k);
}
eq(QSET.size, 100, 'TRAPS 题干 100 条唯一');

{
  const hit = M.trapOf('能量是守恒的，所以不需要节约能源。');
  ok(hit != null && hit.a === '错', 'trapOf 精确命中能量守恒陷阱');
}
{
  const hit = M.trapOf('核电站的核心设备是汽轮机。');
  ok(hit != null && hit.a === '错', 'trapOf 精确命中核电站核心设备陷阱');
}
{
  const hit = M.trapOf('聚变只需要超高温，不需要高压。');
  ok(hit != null && hit.a === '错', 'trapOf 精确命中聚变条件陷阱');
}
{
  const hit = M.trapOf('铝的保温性能比空气好，因为铝是金属。');
  ok(hit != null && hit.a === '错', 'trapOf 精确命中铝保温陷阱');
}
{
  const hit = M.trapOf('二次能源是指用过两次的能源。');
  ok(hit != null && hit.a === '错', 'trapOf 精确命中二次能源陷阱');
}
eq(M.trapOf('zzz'), null, 'trapOf 未命中 null');

// ================= 板块 7：汇总 =================
if (fails.length) {
  for (const f of fails) console.log('✘ ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
} else {
  console.log(`${pass} / ${pass} 通过`);
  console.log('全部通过 ✔');
}
