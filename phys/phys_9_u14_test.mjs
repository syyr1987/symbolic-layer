// 人教版物理 九年级全一册 第十四章 内能的利用 —— 测试层
import * as M from './phys_9_u14.mjs';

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
const q4v = (fn, q, o) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4K, `${fn}(${q}) 四字段`);
  if (r) {
    eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const f of ['依据', '要点', '注意']) nonEmpty(r[f], `${fn}(${q}) ${f} 非空`);
  }
};
const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4E, `${fn}(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `${fn}(${q}) 说明`);
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 四字段`);
  if (r) {
    has(r.层, layer, `layerOf(${q}) 层`);
    for (const [f, sub] of kws) has(r[f], sub, `layerOf(${q}) ${f}`);
  }
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `layerOf(${q}) 说明`);
};

// ===== 板块 0 导出清单与函数类型 =====
const FN = ['layerOf', 'energyFormOf', 'transformDemoOf', 'transformExampleOf', 'conservationOf',
  'swingBallOf', 'perpetualOf', 'heatNatureOf', 'heatEngineDemoOf', 'heatEngineOf', 'internalCombustionOf',
  'gasolineEngineOf', 'strokeOf', 'fourStrokeOf', 'strokeEnergyOf', 'dieselEngineOf', 'gasVsDieselOf',
  'modernCarOf', 'fuelValueOf', 'fuelUnitOf', 'fuelTableOf', 'fuelCalcOf', 'fuelIncompleteOf',
  'boilerEffOf', 'engineEffOf', 'effValueOf', 'effMeaningOf', 'wasteGasOf', 'cogenOf', 'engineHistoryOf',
  'modelMakeOf', 'modelDiscussOf', 'scientistOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'];
eq(FN.length, 37, '函数个数 37');
for (const f of FN) eq(typeof M[f], 'function', `${f} 是函数`);
eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 37, '导出函数总数 37');

const OBJ = {
  UNIT_OPENING: 'book,chapter,title,intro,sections,page_start,page_end,note',
  UNIT_SKELETON: 'chain,sections,singleCriterion,note',
  CONCEPT_MAP: 'center,branches,note',
  S1_INTRO: 'no,title,question,views,moral',
  S2_INTRO: 'no,title,question,answer,moral',
  S3_INTRO: 'no,title,question,answer,moral',
  S4_INTRO: 'no,title,propose,analyze,safety,advice,moral',
  ENERGY_FORMS: 'question,answer,list,keyPoint',
  TRANSFORM_DEMO: 'intro,experiments,cross,keyPoint',
  TRANSFORM_EXAMPLES: 'examples,note,keyPoint',
  ENERGY_CONSERVATION: 'statement,name,keyPoint',
  CONSERVATION_SCOPE: 'scope,example,keyPoint',
  SWING_BALL: 'phenomenon,question,answer,keyPoint',
  PERPETUAL_MOTION: 'define,history,reason,keyPoint',
  PERPETUAL_CASE: 'setup,question,answer,keyPoint',
  HEAT_NATURE: 'early,caloric,caloricFriction,rumford,davy,joule,conclusion,moral,keyPoint',
  HEAT_ENGINE_DEMO: 'setup,phenomenon,change,meaning,keyPoint',
  HEAT_ENGINE: 'define,kinds,role,keyPoint',
  INTERNAL_COMBUSTION: 'define,status,kinds,keyPoint',
  GASOLINE_ENGINE: 'structure,work,keyPoint',
  STROKE_DEF: 'define,cycle,keyPoint',
  FOUR_STROKES: 'intake,compression,power,exhaust,keyPoint',
  STROKE_ENERGY: 'compression,power,only,question,answer,keyPoint',
  DIESEL_ENGINE: 'difference,strokes,ignition,power,advantage,usage,keyPoint',
  GAS_VS_DIESEL: 'same,diff,keyPoint',
  MODERN_CAR: 'parts,engine,electric,cylinders,injection,future,keyPoint',
  FUEL_VALUE: 'experience,define,meaning,formula,keyPoint',
  FUEL_VALUE_UNIT: 'unit,gasNote,keyPoint',
  FUEL_TABLE: 'columns,rows,note,keyPoint',
  FUEL_CALC_DEMO: 'question,solve1,solve2,compare,keyPoint',
  FUEL_INCOMPLETE: 'statement,lossKinds,keyPoint',
  BOILER_EFFICIENCY: 'example,problem,improve,keyPoint',
  ENGINE_EFFICIENCY: 'statement,define,formula,keyPoint',
  EFFICIENCY_VALUES: 'steam,reason,gasoline,diesel,keyPoint',
  EFFICIENCY_MEANING: 'status,meaning,improve,keyPoint',
  WASTE_GAS: 'statement,measure,keyPoint',
  COGEN: 'setup,effect,keyPoint',
  ENGINE_HISTORY: 'start,watt,stephenson,turbine,combustion,jet,rocket,keyPoint',
  MODEL_MAKE: 'materials,steps,extend,keyPoint',
  MODEL_DISCUSS: 'items,keyPoint',
};
const OBJN = Object.keys(OBJ);
eq(OBJN.length, 40, '结构对象常量 40 个');
for (const k of OBJN) eq(keysOf(M[k]), OBJ[k], `${k} 字段集合`);

const ARR = { Q4F: 4, LFF: 4, TF: 4, NMF: 4, S1_EXERCISES: 5, S2_EXERCISES: 6, S3_EXERCISES: 5,
  REVIEW_EXERCISES: 9, TERM_LIST: 20, NUM_LIST: 65, TRAPS_TRANSFORM: 34, TRAPS_ENGINE: 33,
  TRAPS_EFF: 33, TRAPS: 100 };
for (const [k, n] of Object.entries(ARR)) {
  arr(M[k], `${k} 是非空数组`);
  eq(M[k].length, n, `${k} 长度 ${n}`);
}
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// 覆盖率锚点：q4/qe/lf 以字符串传函数名，正则需显式 M.xxx 引用
const COVER = [M.layerOf, M.energyFormOf, M.transformDemoOf, M.transformExampleOf, M.conservationOf,
  M.swingBallOf, M.perpetualOf, M.heatNatureOf, M.heatEngineDemoOf, M.heatEngineOf, M.internalCombustionOf,
  M.gasolineEngineOf, M.strokeOf, M.fourStrokeOf, M.strokeEnergyOf, M.dieselEngineOf, M.gasVsDieselOf,
  M.modernCarOf, M.fuelValueOf, M.fuelUnitOf, M.fuelTableOf, M.fuelCalcOf, M.fuelIncompleteOf,
  M.boilerEffOf, M.engineEffOf, M.effValueOf, M.effMeaningOf, M.wasteGasOf, M.cogenOf, M.engineHistoryOf,
  M.modelMakeOf, M.modelDiscussOf, M.scientistOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER.length, 37, '覆盖率锚点 37 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

// ===== 板块 1 章扉页与骨架 =====
const UO = M.UNIT_OPENING;
eq(UO.book, '人教版物理 九年级全一册', 'UNIT_OPENING book');
eq(UO.chapter, '第十四章', 'UNIT_OPENING chapter');
eq(UO.title, '内能的利用', 'UNIT_OPENING title');
has(UO.intro, '摩擦生火', 'UNIT_OPENING intro 摩擦生火');
has(UO.intro, '蒸汽机', 'UNIT_OPENING intro 蒸汽机');
has(UO.intro, '内能转化成机械能', 'UNIT_OPENING intro 内能变机械能');
has(UO.intro, '火箭', 'UNIT_OPENING intro 火箭');
eq(UO.sections.length, 4, 'UNIT_OPENING sections 4 节');
eq(UO.sections[0].no, '14.1', 'sections[0].no');
eq(UO.sections[0].title, '能量的转化与守恒', 'sections[0].title');
eq(UO.sections[0].layer, '转化层', 'sections[0].layer');
eq(UO.sections[1].no, '14.2', 'sections[1].no');
eq(UO.sections[1].title, '热机', 'sections[1].title');
eq(UO.sections[1].layer, '热机层', 'sections[1].layer');
eq(UO.sections[2].no, '14.3', 'sections[2].no');
eq(UO.sections[2].title, '热机的效率', 'sections[2].title');
eq(UO.sections[2].layer, '效率层', 'sections[2].layer');
eq(UO.sections[3].no, '14.4', 'sections[3].no');
eq(UO.sections[3].title, '跨学科实践：制作简易热机模型', 'sections[3].title');
eq(UO.sections[3].layer, '效率层', 'sections[3].layer');
eq(UO.page_start, 19, 'UNIT_OPENING page_start 19');
eq(UO.page_end, 38, 'UNIT_OPENING page_end 38');
has(UO.note, '14.4 是跨学科实践', 'UNIT_OPENING note 14.4 无练习');
has(UO.note, '并入效率层', 'UNIT_OPENING note 并入效率层');

const US = M.UNIT_SKELETON;
has(US.chain, '总量不变', 'UNIT_SKELETON chain 守恒');
has(US.chain, '热机', 'UNIT_SKELETON chain 热机');
has(US.chain, '四冲程循环', 'UNIT_SKELETON chain 四冲程');
has(US.chain, 'Q放 = qm', 'UNIT_SKELETON chain 热值公式');
has(US.chain, 'η', 'UNIT_SKELETON chain 效率');
has(US.chain, '废气带走的能量最多', 'UNIT_SKELETON chain 废气');
eq(US.sections.length, 4, 'UNIT_SKELETON sections 4 节');
eq(US.sections[0].no, '14.1', 'skeleton sections[0].no');
has(US.sections[0].core, '哪种形式变成哪种形式', 'skeleton 14.1 core');
eq(US.sections[1].no, '14.2', 'skeleton sections[1].no');
has(US.sections[1].core, '内能靠什么变成机械能', 'skeleton 14.2 core');
eq(US.sections[2].no, '14.3', 'skeleton sections[2].no');
has(US.sections[2].core, '多少真变成了有用功', 'skeleton 14.3 core');
eq(US.sections[3].no, '14.4', 'skeleton sections[3].no');
has(US.sections[3].core, '装置做出来', 'skeleton 14.4 core');
has(US.singleCriterion, '能量从哪种形式变成哪种形式', 'singleCriterion 第一问');
has(US.singleCriterion, '内能是怎么变成机械能的', 'singleCriterion 第二问');
has(US.singleCriterion, '多少真变成了有用功', 'singleCriterion 第三问');
has(US.singleCriterion, '热值和效率混为一谈', 'singleCriterion 大坑一');
has(US.singleCriterion, '压缩冲程和做功冲程的能量转化方向弄反', 'singleCriterion 大坑二');
has(US.note, '第十三章', 'UNIT_SKELETON note 对比十三章');
has(US.note, '两节独立 + 两节合并', 'UNIT_SKELETON note 合并方式');
has(US.note, '判据重复', 'UNIT_SKELETON note 判据重复');

const CM = M.CONCEPT_MAP;
eq(CM.center, '内能的利用', 'CONCEPT_MAP center');
eq(CM.branches.length, 3, 'CONCEPT_MAP branches 3 层');
eq(CM.branches[0].layer, '转化层', 'branches[0].layer');
eq(CM.branches[0].sections.join(','), '14.1', 'branches[0].sections');
eq(CM.branches[0].items.length, 5, 'branches[0].items 5 条');
has(CM.branches[0].items[0], '摩擦生热机械能变内能', 'branches[0] 转化实例');
has(CM.branches[0].items[1], '不会凭空消失', 'branches[0] 守恒定律');
has(CM.branches[0].items[2], '秋千越摆越低', 'branches[0] 秋千');
has(CM.branches[0].items[3], '永动机造不出来', 'branches[0] 永动机');
has(CM.branches[0].items[4], '热质说', 'branches[0] 热质说');
eq(CM.branches[1].layer, '热机层', 'branches[1].layer');
eq(CM.branches[1].sections.join(','), '14.2', 'branches[1].sections');
eq(CM.branches[1].items.length, 5, 'branches[1].items 5 条');
has(CM.branches[1].items[0], '利用内能做功的机械叫热机', 'branches[1] 热机定义');
has(CM.branches[1].items[1], '燃料直接在发动机气缸内燃烧', 'branches[1] 内燃机');
has(CM.branches[1].items[2], '四个冲程循环', 'branches[1] 四冲程');
has(CM.branches[1].items[3], '只有做功冲程对外做功', 'branches[1] 做功冲程');
has(CM.branches[1].items[4], '喷油嘴', 'branches[1] 喷油嘴');
eq(CM.branches[2].layer, '效率层', 'branches[2].layer');
eq(CM.branches[2].sections.join(','), '14.3,14.4', 'branches[2].sections');
eq(CM.branches[2].items.length, 5, 'branches[2].items 5 条');
has(CM.branches[2].items[0], 'q = Q/m', 'branches[2] 热值定义式');
has(CM.branches[2].items[1], 'Q放 = qm', 'branches[2] 热值计算式');
has(CM.branches[2].items[2], 'η = W有用/Q放', 'branches[2] 效率公式');
has(CM.branches[2].items[3], '6%~15%', 'branches[2] 效率数值');
has(CM.branches[2].items[4], '热电站', 'branches[2] 热电站');
has(CM.note, '形式 → 装置 → 账目', 'CONCEPT_MAP note 递进');
has(CM.note, '变成了什么', 'CONCEPT_MAP note 第一分岔');

const S1I = M.S1_INTRO;
eq(S1I.no, '14.1', 'S1_INTRO no');
eq(S1I.title, '能量的转化与守恒', 'S1_INTRO title');
has(S1I.question, '风能', 'S1_INTRO question 风能');
has(S1I.question, '也可以相互转化吗', 'S1_INTRO question 设问');
has(S1I.views, '摩擦生热', 'S1_INTRO views 摩擦生热');
has(S1I.views, '水轮机带动发电机发电', 'S1_INTRO views 水轮机');
has(S1I.views, '电动机带动水泵', 'S1_INTRO views 电动机');
has(S1I.views, '光合作用', 'S1_INTRO views 光合作用');
has(S1I.views, '燃料燃烧时发热', 'S1_INTRO views 燃料燃烧');
has(S1I.moral, '不给新公式', 'S1_INTRO moral 无新公式');
has(S1I.moral, '一分不多一分不少', 'S1_INTRO moral 守恒底线');

const S2I = M.S2_INTRO;
eq(S2I.no, '14.2', 'S2_INTRO no');
eq(S2I.title, '热机', 'S2_INTRO title');
has(S2I.question, '18 世纪第一辆汽车', 'S2_INTRO question 18 世纪');
has(S2I.question, '超过了声速', 'S2_INTRO question 声速');
has(S2I.answer, '燃料在气缸内燃烧', 'S2_INTRO answer 气缸内燃烧');
has(S2I.answer, '推动活塞做功', 'S2_INTRO answer 推动活塞');
has(S2I.moral, '内能不是只能用来取暖', 'S2_INTRO moral 取暖对比');

const S3I = M.S3_INTRO;
eq(S3I.no, '14.3', 'S3_INTRO no');
eq(S3I.title, '热机的效率', 'S3_INTRO title');
has(S3I.question, '能被完全利用吗', 'S3_INTRO question 完全利用');
has(S3I.answer, '很难完全燃烧', 'S3_INTRO answer 不完全燃烧');
has(S3I.answer, '高温烟气带走一部分', 'S3_INTRO answer 烟气');
has(S3I.moral, '从定性说', 'S3_INTRO moral 定性到定量');
has(S3I.moral, '剩下的比例', 'S3_INTRO moral 比例');

const S4I = M.S4_INTRO;
eq(S4I.no, '14.4', 'S4_INTRO no');
eq(S4I.title, '跨学科实践：制作简易热机模型', 'S4_INTRO title');
has(S4I.propose, '汽油机', 'S4_INTRO propose 汽油机');
has(S4I.propose, '柴油机', 'S4_INTRO propose 柴油机');
has(S4I.propose, '喷气发动机', 'S4_INTRO propose 喷气发动机');
has(S4I.propose, '制作一个简易热机模型', 'S4_INTRO propose 制作模型');
has(S4I.analyze, '工作物质是气缸内的空气和汽油的混合物', 'S4_INTRO analyze 汽油机工作物质');
has(S4I.analyze, '属于外燃机', 'S4_INTRO analyze 蒸汽机外燃');
has(S4I.analyze, '用什么作热源', 'S4_INTRO analyze 三问之一');
has(S4I.analyze, '如何将内能转化成机械能', 'S4_INTRO analyze 三问之三');
has(S4I.safety, '高温蒸汽', 'S4_INTRO safety 高温蒸汽');
has(S4I.safety, '锋利的物体', 'S4_INTRO safety 锋利物体');
has(S4I.advice, '建议优先考虑前者', 'S4_INTRO advice 优先外燃机');
has(S4I.advice, '材料也相对易得', 'S4_INTRO advice 材料易得');
has(S4I.moral, '没有新知识', 'S4_INTRO moral 无新知识');
has(S4I.moral, '三个问题', 'S4_INTRO moral 三问');

// ===== 板块 2 14.1 转化层 =====
const EF = M.ENERGY_FORMS;
has(EF.question, '风能', 'ENERGY_FORMS question 风能');
has(EF.question, '太阳能', 'ENERGY_FORMS question 太阳能');
has(EF.answer, '在一定条件下', 'ENERGY_FORMS answer 一定条件');
has(EF.answer, '相互转化', 'ENERGY_FORMS answer 相互转化');
eq(EF.list.length, 6, 'ENERGY_FORMS list 6 种');
eq(EF.list.join(','), '机械能,内能,电能,光能,化学能,核能', 'ENERGY_FORMS list 内容');
has(EF.keyPoint, '谁在减少', 'ENERGY_FORMS keyPoint 判断方向');
has(EF.keyPoint, '输入', 'ENERGY_FORMS keyPoint 输入');

const TD = M.TRANSFORM_DEMO;
has(TD.intro, '一组小实验', 'TRANSFORM_DEMO intro 小实验');
eq(TD.experiments.length, 4, 'TRANSFORM_DEMO experiments 4 个');
eq(TD.experiments[0].no, 1, 'experiments[0].no');
has(TD.experiments[0].act, '摩擦双手', 'experiments[0].act 摩擦双手');
has(TD.experiments[0].result, '手掌发热', 'experiments[0].result 手掌发热');
has(TD.experiments[0].change, '机械能转化为内能', 'experiments[0].change');
eq(TD.experiments[1].no, 2, 'experiments[1].no');
has(TD.experiments[1].act, '黑塑料袋', 'experiments[1].act 塑料袋');
has(TD.experiments[1].result, '水温升高', 'experiments[1].result 水温升高');
has(TD.experiments[1].change, '光能', 'experiments[1].change 光能');
has(TD.experiments[1].change, '内能', 'experiments[1].change 内能');
eq(TD.experiments[2].no, 3, 'experiments[2].no');
has(TD.experiments[2].act, '太阳能电池', 'experiments[2].act 太阳能电池');
has(TD.experiments[2].result, '小电扇转动', 'experiments[2].result 电扇转动');
has(TD.experiments[2].change, '电能再转化为机械能', 'experiments[2].change 两步');
eq(TD.experiments[3].no, 4, 'experiments[3].no');
has(TD.experiments[3].act, '塑料笔杆', 'experiments[3].act 笔杆');
has(TD.experiments[3].result, '纸屑被吸引', 'experiments[3].result 纸屑');
has(TD.experiments[3].change, '机械能转化为电能', 'experiments[3].change 摩擦起电');
has(TD.cross, '力现象与热现象', 'TRANSFORM_DEMO cross 力热');
has(TD.cross, '力现象与电现象', 'TRANSFORM_DEMO cross 力电');
has(TD.cross, '电现象与热现象', 'TRANSFORM_DEMO cross 电热');
has(TD.keyPoint, '四条链', 'TRANSFORM_DEMO keyPoint 四条链');
has(TD.keyPoint, '不能只写一步', 'TRANSFORM_DEMO keyPoint 两步');

const TE = M.TRANSFORM_EXAMPLES;
eq(TE.examples.length, 5, 'TRANSFORM_EXAMPLES examples 5 条');
has(TE.examples[0].scene, '摩擦生热', 'examples[0].scene');
has(TE.examples[0].change, '机械能转化为内能', 'examples[0].change');
has(TE.examples[1].scene, '水轮机', 'examples[1].scene');
has(TE.examples[1].change, '机械能转化为电能', 'examples[1].change');
has(TE.examples[2].scene, '电动机带动水泵', 'examples[2].scene');
has(TE.examples[2].change, '电能转化为机械能', 'examples[2].change');
has(TE.examples[3].scene, '光合作用', 'examples[3].scene');
has(TE.examples[3].change, '光能转化为化学能', 'examples[3].change');
has(TE.examples[4].scene, '燃料燃烧', 'examples[4].scene');
has(TE.examples[4].change, '化学能转化为内能', 'examples[4].change');
has(TE.note, '五个实例', 'TRANSFORM_EXAMPLES note 五个');
has(TE.keyPoint, '谁在减少', 'TRANSFORM_EXAMPLES keyPoint 判断');

const EC = M.ENERGY_CONSERVATION;
has(EC.statement, '能量既不会凭空消失', 'ENERGY_CONSERVATION statement 前半句');
has(EC.statement, '也不会凭空产生', 'ENERGY_CONSERVATION statement 中句');
has(EC.statement, '从一个物体转移到另一个物体', 'ENERGY_CONSERVATION statement 转移');
has(EC.statement, '能量的总量保持不变', 'ENERGY_CONSERVATION statement 总量');
has(EC.name, '能量守恒定律', 'ENERGY_CONSERVATION name 中文');
has(EC.name, 'law of conservation of energy', 'ENERGY_CONSERVATION name 英文');
has(EC.keyPoint, '三层意思', 'ENERGY_CONSERVATION keyPoint 三层');
has(EC.keyPoint, '转化', 'ENERGY_CONSERVATION keyPoint 转化');
has(EC.keyPoint, '转移', 'ENERGY_CONSERVATION keyPoint 转移');

const CS = M.CONSERVATION_SCOPE;
has(CS.scope, '最普遍', 'CONSERVATION_SCOPE scope 最普遍');
has(CS.scope, '最重要', 'CONSERVATION_SCOPE scope 最重要');
has(CS.scope, '天体', 'CONSERVATION_SCOPE scope 天体');
has(CS.scope, '原子核', 'CONSERVATION_SCOPE scope 原子核');
has(CS.scope, '化学', 'CONSERVATION_SCOPE scope 化学');
has(CS.scope, '天文学', 'CONSERVATION_SCOPE scope 天文学');
has(CS.example, '燃油汽车', 'CONSERVATION_SCOPE example 燃油汽车');
has(CS.example, '化学能', 'CONSERVATION_SCOPE example 化学能');
has(CS.example, '能量的总量不变', 'CONSERVATION_SCOPE example 总量不变');
has(CS.keyPoint, '适用面', 'CONSERVATION_SCOPE keyPoint 适用面');
has(CS.keyPoint, '账没算全', 'CONSERVATION_SCOPE keyPoint 账没算全');

const SB = M.SWING_BALL;
has(SB.phenomenon, '秋千', 'SWING_BALL phenomenon 秋千');
has(SB.phenomenon, '越摆越低', 'SWING_BALL phenomenon 越摆越低');
has(SB.phenomenon, '弹性小球', 'SWING_BALL phenomenon 弹性小球');
has(SB.phenomenon, '越跳越低', 'SWING_BALL phenomenon 越跳越低');
has(SB.question, '为什么', 'SWING_BALL question 为什么');
has(SB.question, '是否丢失了能量', 'SWING_BALL question 是否丢失');
has(SB.question, '到哪里去了', 'SWING_BALL question 到哪里去了');
has(SB.answer, '转化成了内能', 'SWING_BALL answer 内能');
has(SB.answer, '并没有丢失', 'SWING_BALL answer 没有丢失');
has(SB.answer, '总量仍然不变', 'SWING_BALL answer 总量不变');
has(SB.keyPoint, '高度变低不等于能量消失', 'SWING_BALL keyPoint 误解');
has(SB.keyPoint, '有没有找到它的新形式', 'SWING_BALL keyPoint 判据');

const PM = M.PERPETUAL_MOTION;
has(PM.define, '不需要动力', 'PERPETUAL_MOTION define 不需要动力');
has(PM.define, '源源不断', 'PERPETUAL_MOTION define 源源不断');
has(PM.define, '永动机', 'PERPETUAL_MOTION define 永动机');
has(PM.history, '从来没有一种永动机成功过', 'PERPETUAL_MOTION history 从未成功');
has(PM.reason, '只能使能量从一种形式转化为其他形式', 'PERPETUAL_MOTION reason 只能转化');
has(PM.reason, '不能无中生有地制造能量', 'PERPETUAL_MOTION reason 无中生有');
has(PM.reason, '根本不可能造出永动机', 'PERPETUAL_MOTION reason 不可能');
has(PM.keyPoint, '不是「技术还不够好」', 'PERPETUAL_MOTION keyPoint 非技术');
has(PM.keyPoint, '原理上封死', 'PERPETUAL_MOTION keyPoint 原理');

const PC = M.PERPETUAL_CASE;
has(PC.setup, '图 14.1-4', 'PERPETUAL_CASE setup 图号');
has(PC.setup, '水流冲击叶片', 'PERPETUAL_CASE setup 水流');
has(PC.setup, '抽水机', 'PERPETUAL_CASE setup 抽水机');
has(PC.question, '能量守恒的角度', 'PERPETUAL_CASE question 守恒角度');
has(PC.question, '为什么不能一直工作下去', 'PERPETUAL_CASE question 设问');
has(PC.answer, '也必须消耗能量', 'PERPETUAL_CASE answer 消耗能量');
has(PC.answer, '不可能少于', 'PERPETUAL_CASE answer 不可能少于');
has(PC.answer, '越流越低', 'PERPETUAL_CASE answer 越流越低');
has(PC.answer, '必须从外界补充能量', 'PERPETUAL_CASE answer 补充能量');
has(PC.keyPoint, '回程', 'PERPETUAL_CASE keyPoint 回程');
has(PC.keyPoint, '回程消耗 ≥ 去程产出', 'PERPETUAL_CASE keyPoint 判据');

const HN = M.HEAT_NATURE;
has(HN.early, '17 世纪', 'HEAT_NATURE early 17 世纪');
has(HN.early, '特殊的运动形式', 'HEAT_NATURE early 运动形式');
has(HN.early, '缺乏精确的实验证据', 'HEAT_NATURE early 缺证据');
has(HN.caloric, '没有质量或不可称量的流质', 'HEAT_NATURE caloric 流质');
has(HN.caloric, '热质不生不灭', 'HEAT_NATURE caloric 不生不灭');
has(HN.caloric, '18 世纪', 'HEAT_NATURE caloric 18 世纪');
has(HN.caloric, '获得了承认', 'HEAT_NATURE caloric 获得承认');
has(HN.caloricFriction, '比热容降低了', 'HEAT_NATURE caloricFriction 比热容');
has(HN.caloricFriction, '摩擦并没有改变热质的总量', 'HEAT_NATURE caloricFriction 总量');
has(HN.rumford, '1798 年', 'HEAT_NATURE rumford 1798');
has(HN.rumford, '金属屑', 'HEAT_NATURE rumford 金属屑');
has(HN.rumford, '可以使水沸腾', 'HEAT_NATURE rumford 沸腾');
has(HN.rumford, '热质说不足为信', 'HEAT_NATURE rumford 不足为信');
has(HN.rumford, '统治地位开始动摇', 'HEAT_NATURE rumford 动摇');
has(HN.davy, '1799 年', 'HEAT_NATURE davy 1799');
has(HN.davy, '英国化学家', 'HEAT_NATURE davy 化学家');
has(HN.davy, '更加严格的实验', 'HEAT_NATURE davy 更严格');
has(HN.joule, '焦耳', 'HEAT_NATURE joule 焦耳');
has(HN.joule, '定量地研究了热和功的关系', 'HEAT_NATURE joule 定量');
has(HN.joule, '奠定了基础', 'HEAT_NATURE joule 奠定基础');
has(HN.conclusion, '彻底否定了热质说', 'HEAT_NATURE conclusion 否定热质说');
has(HN.conclusion, '分子动理论', 'HEAT_NATURE conclusion 分子动理论');
has(HN.conclusion, '无规则运动', 'HEAT_NATURE conclusion 无规则运动');
has(HN.conclusion, '热传递过程中传递的能量的多少', 'HEAT_NATURE conclusion 热量定位');
has(HN.moral, '寻根究底', 'HEAT_NATURE moral 寻根究底');
has(HN.moral, '追求真理', 'HEAT_NATURE moral 追求真理');
has(HN.keyPoint, '可检验预言', 'HEAT_NATURE keyPoint 可检验预言');
has(HN.keyPoint, '不是靠「听起来不合理」', 'HEAT_NATURE keyPoint 非直觉');

// ===== 板块 3 14.2 热机层 =====
const HED = M.HEAT_ENGINE_DEMO;
has(HED.setup, '图 14.2-2', 'HEAT_ENGINE_DEMO setup 图号');
has(HED.setup, '试管内装些水', 'HEAT_ENGINE_DEMO setup 试管装水');
has(HED.setup, '橡胶塞塞住管口', 'HEAT_ENGINE_DEMO setup 橡胶塞');
has(HED.phenomenon, '塞子受到水蒸气的压力而冲出去', 'HEAT_ENGINE_DEMO phenomenon');
has(HED.change, '燃料燃烧时产生的热量传给水和水蒸气', 'HEAT_ENGINE_DEMO change 前半');
has(HED.change, '水蒸气的内能转化为塞子的机械能', 'HEAT_ENGINE_DEMO change 后半');
has(HED.meaning, '基本展示了蒸汽机的工作原理', 'HEAT_ENGINE_DEMO meaning');
has(HED.keyPoint, '三步缺一步', 'HEAT_ENGINE_DEMO keyPoint 三步');
has(HED.keyPoint, '加热', 'HEAT_ENGINE_DEMO keyPoint 加热');
has(HED.keyPoint, '水蒸气膨胀', 'HEAT_ENGINE_DEMO keyPoint 膨胀');

const HE = M.HEAT_ENGINE;
has(HE.define, '内能可以做功', 'HEAT_ENGINE define 内能做功');
has(HE.define, '热机', 'HEAT_ENGINE define 热机');
has(HE.define, 'heat engine', 'HEAT_ENGINE define 英文');
eq(HE.kinds.length, 4, 'HEAT_ENGINE kinds 4 类');
eq(HE.kinds.join(','), '蒸汽机,内燃机,汽轮机,喷气发动机', 'HEAT_ENGINE kinds 内容');
has(HE.role, '工业化社会', 'HEAT_ENGINE role 工业化');
has(HE.role, '重要的作用', 'HEAT_ENGINE role 重要作用');
has(HE.keyPoint, '利用内能', 'HEAT_ENGINE keyPoint 利用内能');
has(HE.keyPoint, '取暖', 'HEAT_ENGINE keyPoint 取暖不算');
has(HE.keyPoint, '电动机', 'HEAT_ENGINE keyPoint 电动机不算');

const IC = M.INTERNAL_COMBUSTION;
has(IC.define, '燃料直接在发动机气缸内燃烧产生动力', 'INTERNAL_COMBUSTION define 气缸内');
has(IC.define, '内燃机', 'INTERNAL_COMBUSTION define 内燃机');
has(IC.status, '最常见', 'INTERNAL_COMBUSTION status 最常见');
has(IC.status, '燃油汽车', 'INTERNAL_COMBUSTION status 燃油汽车');
has(IC.kinds, '汽油机和柴油机', 'INTERNAL_COMBUSTION kinds 两大类');
has(IC.kinds, '汽油和柴油', 'INTERNAL_COMBUSTION kinds 燃料');
has(IC.keyPoint, '燃料在哪儿烧', 'INTERNAL_COMBUSTION keyPoint 分界');
has(IC.keyPoint, '外燃机', 'INTERNAL_COMBUSTION keyPoint 外燃机');
has(IC.keyPoint, '不是「用不用活塞」', 'INTERNAL_COMBUSTION keyPoint 非活塞');

const GE = M.GASOLINE_ENGINE;
has(GE.structure, '图 14.2-4', 'GASOLINE_ENGINE structure 图号');
has(GE.structure, '进气门和排气门', 'GASOLINE_ENGINE structure 两个门');
has(GE.structure, '火花塞', 'GASOLINE_ENGINE structure 火花塞');
has(GE.structure, '活塞', 'GASOLINE_ENGINE structure 活塞');
has(GE.structure, '连杆', 'GASOLINE_ENGINE structure 连杆');
has(GE.structure, '曲轴', 'GASOLINE_ENGINE structure 曲轴');
has(GE.work, '高温高压的燃气', 'GASOLINE_ENGINE work 高温高压');
has(GE.work, '推动活塞做功', 'GASOLINE_ENGINE work 推动活塞');
has(GE.work, '带动曲轴转动', 'GASOLINE_ENGINE work 曲轴转动');
has(GE.keyPoint, '火花塞在顶部', 'GASOLINE_ENGINE keyPoint 顶部');
has(GE.keyPoint, '喷油嘴', 'GASOLINE_ENGINE keyPoint 喷油嘴对比');

const SD = M.STROKE_DEF;
has(SD.define, '从气缸的一端运动到另一端', 'STROKE_DEF define 一端到另一端');
has(SD.define, '叫作一个冲程', 'STROKE_DEF define 冲程');
has(SD.cycle, '吸气、压缩、做功、排气', 'STROKE_DEF cycle 四冲程');
has(SD.cycle, '不断循环', 'STROKE_DEF cycle 循环');
has(SD.keyPoint, '路程单位', 'STROKE_DEF keyPoint 路程单位');
has(SD.keyPoint, '不是时间单位', 'STROKE_DEF keyPoint 非时间');
has(SD.keyPoint, '曲轴转 2 圈', 'STROKE_DEF keyPoint 2 圈');
has(SD.keyPoint, '做功 1 次', 'STROKE_DEF keyPoint 1 次');

const FS = M.FOUR_STROKES;
has(FS.intake, '进气门打开', 'FOUR_STROKES intake 进气门开');
has(FS.intake, '排气门关闭', 'FOUR_STROKES intake 排气门关');
has(FS.intake, '活塞向下运动', 'FOUR_STROKES intake 活塞向下');
has(FS.intake, '汽油和空气的混合物', 'FOUR_STROKES intake 混合物');
has(FS.compression, '进气门和排气门都关闭', 'FOUR_STROKES compression 两门关');
has(FS.compression, '活塞向上运动', 'FOUR_STROKES compression 活塞向上');
has(FS.compression, '燃料混合物被压缩', 'FOUR_STROKES compression 被压缩');
has(FS.power, '火花塞产生电火花', 'FOUR_STROKES power 火花塞');
has(FS.power, '高温高压的气体推动活塞向下运动', 'FOUR_STROKES power 推动活塞');
has(FS.power, '带动曲轴转动', 'FOUR_STROKES power 曲轴');
has(FS.power, '对外做功', 'FOUR_STROKES power 对外做功');
has(FS.exhaust, '进气门保持关闭', 'FOUR_STROKES exhaust 进气门保持关闭');
has(FS.exhaust, '排气门打开', 'FOUR_STROKES exhaust 排气门开');
has(FS.exhaust, '把废气排出气缸', 'FOUR_STROKES exhaust 排出废气');
has(FS.keyPoint, '门、塞、向', 'FOUR_STROKES keyPoint 三要素');
has(FS.keyPoint, '倒灌', 'FOUR_STROKES keyPoint 倒灌');

const SE = M.STROKE_ENERGY;
has(SE.compression, '机械能转化为内能', 'STROKE_ENERGY compression 机械转内');
has(SE.compression, '内能增加', 'STROKE_ENERGY compression 内能增加');
has(SE.compression, '温度升高', 'STROKE_ENERGY compression 温度升高');
has(SE.power, '化学能转化为内能', 'STROKE_ENERGY power 化学转内');
has(SE.power, '内能转化为机械能', 'STROKE_ENERGY power 内转机械');
has(SE.only, '只有做功冲程对外做功', 'STROKE_ENERGY only 只有做功');
has(SE.only, '飞轮的惯性', 'STROKE_ENERGY only 飞轮惯性');
has(SE.question, '想想议议', 'STROKE_ENERGY question 想想议议');
has(SE.question, '哪个冲程使汽车获得动力', 'STROKE_ENERGY question 动力');
has(SE.question, '排出了气缸的废气', 'STROKE_ENERGY question 废气');
has(SE.answer, '压缩冲程是机械能转化为内能', 'STROKE_ENERGY answer 压缩');
has(SE.answer, '做功冲程是内能转化为机械能', 'STROKE_ENERGY answer 做功');
has(SE.answer, '排气冲程排出废气', 'STROKE_ENERGY answer 排气');
has(SE.keyPoint, '一对反向过程', 'STROKE_ENERGY keyPoint 反向');
has(SE.keyPoint, '连锁错', 'STROKE_ENERGY keyPoint 连锁错');

const DE = M.DIESEL_ENGINE;
has(DE.difference, '没有火花塞', 'DIESEL_ENGINE difference 无火花塞');
has(DE.difference, '喷油嘴', 'DIESEL_ENGINE difference 喷油嘴');
has(DE.difference, '压缩空气直接点燃柴油', 'DIESEL_ENGINE difference 压燃');
has(DE.strokes, '吸气、压缩、做功、排气', 'DIESEL_ENGINE strokes 四冲程');
has(DE.strokes, '只有空气', 'DIESEL_ENGINE strokes 只吸空气');
has(DE.ignition, '温度已经超过柴油的燃点', 'DIESEL_ENGINE ignition 超过燃点');
has(DE.ignition, '雾状柴油', 'DIESEL_ENGINE ignition 雾状柴油');
has(DE.ignition, '立刻燃烧', 'DIESEL_ENGINE ignition 立刻燃烧');
has(DE.power, '温度急剧升高', 'DIESEL_ENGINE power 温度');
has(DE.power, '压强急剧增大', 'DIESEL_ENGINE power 压强');
has(DE.advantage, '压缩程度比汽油机高', 'DIESEL_ENGINE advantage 压缩程度');
has(DE.advantage, '输出更大的功率', 'DIESEL_ENGINE advantage 更大功率');
has(DE.usage, '载重汽车', 'DIESEL_ENGINE usage 载重汽车');
has(DE.usage, '拖拉机', 'DIESEL_ENGINE usage 拖拉机');
has(DE.usage, '坦克', 'DIESEL_ENGINE usage 坦克');
has(DE.usage, '轮船', 'DIESEL_ENGINE usage 轮船');
has(DE.usage, '带动发电机发电', 'DIESEL_ENGINE usage 发电机');
has(DE.keyPoint, '怎么点火', 'DIESEL_ENGINE keyPoint 点火');
has(DE.keyPoint, '吸气冲程也不同', 'DIESEL_ENGINE keyPoint 吸气');

const GV = M.GAS_VS_DIESEL;
eq(GV.same.length, 4, 'GAS_VS_DIESEL same 4 条');
has(GV.same[0], '吸气、压缩、做功、排气四个冲程', 'same[0]');
has(GV.same[1], '都是内燃机', 'same[1]');
has(GV.same[2], '做功冲程对外输出机械能', 'same[2]');
has(GV.same[3], '曲轴转 2 圈、做功 1 次', 'same[3]');
eq(GV.diff.length, 6, 'GAS_VS_DIESEL diff 6 条');
eq(GV.diff[0].item, '顶部装置', 'diff[0].item');
eq(GV.diff[0].gas, '火花塞', 'diff[0].gas');
eq(GV.diff[0].diesel, '喷油嘴', 'diff[0].diesel');
eq(GV.diff[1].item, '点火方式', 'diff[1].item');
has(GV.diff[1].gas, '电火花', 'diff[1].gas 电火花');
has(GV.diff[1].diesel, '自燃', 'diff[1].diesel 自燃');
eq(GV.diff[2].item, '吸气冲程吸入', 'diff[2].item');
has(GV.diff[2].gas, '混合物', 'diff[2].gas 混合物');
eq(GV.diff[2].diesel, '只有空气', 'diff[2].diesel 只有空气');
eq(GV.diff[3].item, '压缩程度', 'diff[3].item');
has(GV.diff[3].diesel, '较高', 'diff[3].diesel 较高');
eq(GV.diff[4].item, '功率', 'diff[4].item');
has(GV.diff[4].diesel, '较大', 'diff[4].diesel 较大');
eq(GV.diff[5].item, '典型用途', 'diff[5].item');
has(GV.diff[5].gas, '轿车', 'diff[5].gas 轿车');
has(GV.diff[5].diesel, '载重汽车', 'diff[5].diesel 载重汽车');
has(GV.keyPoint, '点火方式', 'GAS_VS_DIESEL keyPoint 点火方式');
has(GV.keyPoint, '连带结果', 'GAS_VS_DIESEL keyPoint 连带结果');

const MC = M.MODERN_CAR;
has(MC.parts, '发动机、底盘、车身和电气设备', 'MODERN_CAR parts 四大部分');
has(MC.engine, '把燃料燃烧产生的内能变为机械能', 'MODERN_CAR engine 内能变机械能');
has(MC.engine, '传动机构', 'MODERN_CAR engine 传动机构');
has(MC.electric, '产生电火花', 'MODERN_CAR electric 电火花');
has(MC.electric, '带动飞轮旋转', 'MODERN_CAR electric 飞轮');
has(MC.electric, '提供照明', 'MODERN_CAR electric 照明');
has(MC.cylinders, '三缸、四缸或六缸', 'MODERN_CAR cylinders 缸数');
has(MC.cylinders, '交替做功', 'MODERN_CAR cylinders 交替做功');
has(MC.cylinders, '运转比较平稳', 'MODERN_CAR cylinders 平稳');
has(MC.injection, '电子燃油喷射系统', 'MODERN_CAR injection 电喷');
has(MC.injection, '微电脑', 'MODERN_CAR injection 微电脑');
has(MC.injection, '喷油的数量和时机', 'MODERN_CAR injection 喷油控制');
has(MC.future, '电能、氢能', 'MODERN_CAR future 电能氢能');
has(MC.future, '新能源汽车', 'MODERN_CAR future 新能源汽车');
has(MC.keyPoint, '交替做功', 'MODERN_CAR keyPoint 交替做功');
has(MC.keyPoint, '断续', 'MODERN_CAR keyPoint 断续');

// ===== 板块 4 14.3 效率层 + 14.4 跨学科 =====
const FV = M.FUEL_VALUE;
has(FV.experience, '燃烧质量相等的不同燃料', 'FUEL_VALUE experience 等质量');
has(FV.experience, '两倍多', 'FUEL_VALUE experience 两倍多');
has(FV.define, '完全燃烧放出的热量与其质量之比', 'FUEL_VALUE define 比值');
has(FV.define, '热值', 'FUEL_VALUE define 热值');
has(FV.meaning, '1 kg', 'FUEL_VALUE meaning 1 kg');
has(FV.meaning, '完全燃烧放出的热量', 'FUEL_VALUE meaning 完全燃烧');
has(FV.formula, 'q = Q放/m', 'FUEL_VALUE formula q=Q/m');
has(FV.formula, 'Q放 = qm', 'FUEL_VALUE formula Q=qm');
has(FV.keyPoint, '完全燃烧', 'FUEL_VALUE keyPoint 完全燃烧');
has(FV.keyPoint, '与其质量之比', 'FUEL_VALUE keyPoint 质量之比');
has(FV.keyPoint, '与质量无关', 'FUEL_VALUE keyPoint 无关');

const FU = M.FUEL_VALUE_UNIT;
has(FU.unit, '焦耳', 'FUEL_VALUE_UNIT unit 焦耳');
has(FU.unit, '焦每千克', 'FUEL_VALUE_UNIT unit 焦每千克');
has(FU.unit, 'J/kg', 'FUEL_VALUE_UNIT unit 符号');
has(FU.gasNote, '标准状态下 1 m³', 'FUEL_VALUE_UNIT gasNote 标准状态');
has(FU.gasNote, 'J/m³', 'FUEL_VALUE_UNIT gasNote 单位');
has(FU.keyPoint, 'J 除以 kg', 'FUEL_VALUE_UNIT keyPoint 推导');
has(FU.keyPoint, 'Q放 = qV', 'FUEL_VALUE_UNIT keyPoint qV');

const FT = M.FUEL_TABLE;
eq(FT.columns.length, 4, 'FUEL_TABLE columns 4 列');
eq(FT.columns.join(','), '燃料,热值,燃料,热值', 'FUEL_TABLE columns 内容');
eq(FT.rows.length, 12, 'FUEL_TABLE rows 12 行');
eq(FT.rows[0].燃料, '干木柴', 'rows[0] 干木柴');
eq(FT.rows[0].热值, '约 1.2×10⁷ J/kg', 'rows[0] 热值');
eq(FT.rows[1].燃料, '烟煤', 'rows[1] 烟煤');
eq(FT.rows[1].热值, '约 2.9×10⁷ J/kg', 'rows[1] 热值');
eq(FT.rows[2].燃料, '无烟煤', 'rows[2] 无烟煤');
eq(FT.rows[2].热值, '约 3.4×10⁷ J/kg', 'rows[2] 热值');
eq(FT.rows[3].燃料, '焦炭', 'rows[3] 焦炭');
eq(FT.rows[3].热值, '3.0×10⁷ J/kg', 'rows[3] 热值');
eq(FT.rows[4].燃料, '木炭', 'rows[4] 木炭');
eq(FT.rows[4].热值, '3.4×10⁷ J/kg', 'rows[4] 热值');
eq(FT.rows[5].燃料, '酒精', 'rows[5] 酒精');
eq(FT.rows[5].热值, '3.0×10⁷ J/kg', 'rows[5] 热值');
eq(FT.rows[6].燃料, '柴油', 'rows[6] 柴油');
eq(FT.rows[6].热值, '4.3×10⁷ J/kg', 'rows[6] 热值');
eq(FT.rows[7].燃料, '煤油', 'rows[7] 煤油');
eq(FT.rows[7].热值, '4.6×10⁷ J/kg', 'rows[7] 热值');
eq(FT.rows[8].燃料, '汽油', 'rows[8] 汽油');
eq(FT.rows[8].热值, '4.6×10⁷ J/kg', 'rows[8] 热值');
eq(FT.rows[9].燃料, '氢气', 'rows[9] 氢气');
eq(FT.rows[9].热值, '1.4×10⁸ J/kg', 'rows[9] 热值');
eq(FT.rows[10].燃料, '焦炉煤气', 'rows[10] 焦炉煤气');
eq(FT.rows[10].热值, '约 1.7×10⁷ J/m³', 'rows[10] 热值');
eq(FT.rows[11].燃料, '沼气', 'rows[11] 沼气');
eq(FT.rows[11].热值, '约 1.9×10⁷ J/m³', 'rows[11] 热值');
has(FT.note, '两栏排印', 'FUEL_TABLE note 两栏');
has(FT.note, '左栏', 'FUEL_TABLE note 左栏');
has(FT.note, '右栏', 'FUEL_TABLE note 右栏');
has(FT.keyPoint, '1.4×10⁸', 'FUEL_TABLE keyPoint 氢气');
has(FT.keyPoint, 'J/m³', 'FUEL_TABLE keyPoint 单位不同');

const FC = M.FUEL_CALC_DEMO;
has(FC.question, '4.6×10⁷ J/kg', 'FUEL_CALC_DEMO question 汽油热值');
has(FC.question, '30 kg', 'FUEL_CALC_DEMO question 30 kg');
has(FC.solve1, '1.38×10⁹ J', 'FUEL_CALC_DEMO solve1 结果');
has(FC.solve2, '4.3×10⁷ J/kg', 'FUEL_CALC_DEMO solve2 柴油热值');
has(FC.solve2, '1.29×10⁹ J', 'FUEL_CALC_DEMO solve2 结果');
has(FC.compare, '1.38×10⁹ J', 'FUEL_CALC_DEMO compare 汽油');
has(FC.compare, '1.29×10⁹ J', 'FUEL_CALC_DEMO compare 柴油');
has(FC.compare, '7%', 'FUEL_CALC_DEMO compare 差 7%');
has(FC.keyPoint, '完全燃烧', 'FUEL_CALC_DEMO keyPoint 完全燃烧');

const FI = M.FUEL_INCOMPLETE;
has(FI.statement, '燃料很难完全燃烧', 'FUEL_INCOMPLETE statement 很难完全');
has(FI.statement, '有效利用的热量又比放出的热量要少', 'FUEL_INCOMPLETE statement 第二层');
eq(FI.lossKinds.length, 3, 'FUEL_INCOMPLETE lossKinds 3 条');
has(FI.lossKinds[0], '没有完全燃烧', 'lossKinds[0] 烧不完');
has(FI.lossKinds[1], '高温烟气带走', 'lossKinds[1] 烟气');
has(FI.lossKinds[2], '直接散失', 'lossKinds[2] 散失');
has(FI.keyPoint, '两层折扣', 'FUEL_INCOMPLETE keyPoint 两层');
has(FI.keyPoint, '分母是「完全燃烧放出的热量」', 'FUEL_INCOMPLETE keyPoint 分母口径');

const BE = M.BOILER_EFFICIENCY;
has(BE.example, '用煤烧水', 'BOILER_EFFICIENCY example 用煤烧水');
has(BE.example, '被水吸收的热量', 'BOILER_EFFICIENCY example 水吸收');
has(BE.example, '高温的烟气带走', 'BOILER_EFFICIENCY example 烟气');
has(BE.example, '直接散失', 'BOILER_EFFICIENCY example 散失');
has(BE.problem, '燃料利用率比较低', 'BOILER_EFFICIENCY problem 利用率低');
has(BE.problem, '改造潜力', 'BOILER_EFFICIENCY problem 改造潜力');
has(BE.improve, '煤磨成煤粉或煤粒', 'BOILER_EFFICIENCY improve 磨粉');
has(BE.improve, '加大煤与氧气的接触面积', 'BOILER_EFFICIENCY improve 接触面积');
has(BE.improve, '把空气吹进炉膛', 'BOILER_EFFICIENCY improve 吹风');
has(BE.keyPoint, '烧得更完全', 'BOILER_EFFICIENCY keyPoint 烧完全');
has(BE.keyPoint, '少跑掉', 'BOILER_EFFICIENCY keyPoint 少跑掉');

const EE = M.ENGINE_EFFICIENCY;
has(EE.statement, '只有一部分用来做有用功', 'ENGINE_EFFICIENCY statement 一部分');
has(EE.statement, '相当一部分能量散失', 'ENGINE_EFFICIENCY statement 散失');
has(EE.define, '用来做有用功的这部分能量', 'ENGINE_EFFICIENCY define 分子');
has(EE.define, '与燃料完全燃烧放出的热量之比', 'ENGINE_EFFICIENCY define 分母');
has(EE.define, '热机的效率', 'ENGINE_EFFICIENCY define 名称');
has(EE.formula, 'η = W有用/Q放', 'ENGINE_EFFICIENCY formula 主式');
has(EE.formula, 'Q放 = qm', 'ENGINE_EFFICIENCY formula 热值');
has(EE.keyPoint, '没有单位', 'ENGINE_EFFICIENCY keyPoint 无单位');
has(EE.keyPoint, '百分数', 'ENGINE_EFFICIENCY keyPoint 百分数');

const EV = M.EFFICIENCY_VALUES;
has(EV.steam, '6%~15%', 'EFFICIENCY_VALUES steam');
has(EV.gasoline, '20%~40%', 'EFFICIENCY_VALUES gasoline');
has(EV.diesel, '30%~45%', 'EFFICIENCY_VALUES diesel');
has(EV.reason, '气缸内部燃烧', 'EFFICIENCY_VALUES reason 气缸内');
has(EV.reason, '燃烧得比较充分', 'EFFICIENCY_VALUES reason 充分');
has(EV.keyPoint, '6%~15%', 'EFFICIENCY_VALUES keyPoint 蒸汽机');
has(EV.keyPoint, '20%~40%', 'EFFICIENCY_VALUES keyPoint 汽油机');
has(EV.keyPoint, '30%~45%', 'EFFICIENCY_VALUES keyPoint 柴油机');
has(EV.keyPoint, '范围不是定值', 'EFFICIENCY_VALUES keyPoint 范围');

const EM = M.EFFICIENCY_MEANING;
has(EM.status, '热机性能的重要指标', 'EFFICIENCY_MEANING status 重要指标');
has(EM.meaning, '消耗的燃料少', 'EFFICIENCY_MEANING meaning 耗油少');
has(EM.meaning, '节约能源', 'EFFICIENCY_MEANING meaning 节能');
has(EM.meaning, '减少污染', 'EFFICIENCY_MEANING meaning 减排');
has(EM.improve, '改进和创新', 'EFFICIENCY_MEANING improve 改进创新');
has(EM.improve, '减少各种能量损失', 'EFFICIENCY_MEANING improve 减少损失');
has(EM.keyPoint, '同样的活少烧油', 'EFFICIENCY_MEANING keyPoint 少烧油');
has(EM.keyPoint, '功率讲快慢', 'EFFICIENCY_MEANING keyPoint 功率');

const WG = M.WASTE_GAS;
has(WG.statement, '废气带走的能量最多', 'WASTE_GAS statement 废气最多');
has(WG.measure, '设法利用废气的能量', 'WASTE_GAS measure 利用废气');
has(WG.measure, '提高燃料利用率的重要措施', 'WASTE_GAS measure 重要措施');
has(WG.keyPoint, '最大的那笔账', 'WASTE_GAS keyPoint 最大账');
has(WG.keyPoint, '先去磨活塞', 'WASTE_GAS keyPoint 磨活塞');

const CG = M.COGEN;
has(CG.setup, '汽轮机', 'COGEN setup 汽轮机');
has(CG.setup, '利用汽轮机排出的废气来供热', 'COGEN setup 废气供热');
has(CG.setup, '热电站', 'COGEN setup 热电站');
has(CG.effect, '既供电又供热', 'COGEN effect 供电供热');
has(CG.effect, '燃料的利用率大大提高', 'COGEN effect 利用率');
has(CG.keyPoint, '废热', 'COGEN keyPoint 废热');
has(CG.keyPoint, '并没有提高发电那部分的效率', 'COGEN keyPoint 发电效率没变');

const EH = M.ENGINE_HISTORY;
has(EH.start, '17 世纪', 'ENGINE_HISTORY start 17 世纪');
has(EH.start, '最早的热机是蒸汽机', 'ENGINE_HISTORY start 最早');
has(EH.watt, '瓦特', 'ENGINE_HISTORY watt 瓦特');
has(EH.watt, '1782 年', 'ENGINE_HISTORY watt 1782');
has(EH.watt, '往复式蒸汽机', 'ENGINE_HISTORY watt 往复式');
has(EH.stephenson, '斯蒂芬森', 'ENGINE_HISTORY stephenson 斯蒂芬森');
has(EH.stephenson, '火箭号', 'ENGINE_HISTORY stephenson 火箭号');
has(EH.stephenson, '蒸汽机车', 'ENGINE_HISTORY stephenson 蒸汽机车');
has(EH.turbine, '1884 年', 'ENGINE_HISTORY turbine 1884');
has(EH.turbine, '叶片', 'ENGINE_HISTORY turbine 叶片');
has(EH.combustion, '1883 年', 'ENGINE_HISTORY combustion 汽油机 1883');
has(EH.combustion, '1892 年', 'ENGINE_HISTORY combustion 柴油机 1892');
has(EH.combustion, '轻便', 'ENGINE_HISTORY combustion 轻便');
has(EH.jet, '20 世纪 40 年代', 'ENGINE_HISTORY jet 40 年代');
has(EH.jet, '大气中的氧气', 'ENGINE_HISTORY jet 氧气');
has(EH.rocket, '自带燃料和氧化剂', 'ENGINE_HISTORY rocket 自带氧化剂');
has(EH.rocket, '不需要空气', 'ENGINE_HISTORY rocket 不需空气');
has(EH.rocket, '钱学森', 'ENGINE_HISTORY rocket 钱学森');
has(EH.rocket, '中国航天之父', 'ENGINE_HISTORY rocket 航天之父');
has(EH.keyPoint, '需求驱动', 'ENGINE_HISTORY keyPoint 需求驱动');
has(EH.keyPoint, '1884 汽轮机', 'ENGINE_HISTORY keyPoint 汽轮机');

const MM = M.MODEL_MAKE;
eq(MM.materials.length, 5, 'MODEL_MAKE materials 5 样');
has(MM.materials[0], '空易拉罐', 'materials[0] 易拉罐');
has(MM.materials[1], '去掉笔芯和尾塞的中性笔', 'materials[1] 中性笔');
has(MM.materials[2], '小风扇', 'materials[2] 小风扇');
has(MM.materials[3], '酒精灯', 'materials[3] 酒精灯');
has(MM.materials[4], '支架', 'materials[4] 支架');
eq(MM.steps.length, 4, 'MODEL_MAKE steps 4 步');
has(MM.steps[0], '半罐水', 'steps[0] 半罐水');
has(MM.steps[1], '用胶将罐的开口处密封', 'steps[1] 密封');
has(MM.steps[2], '对准小风扇的扇叶', 'steps[2] 对准扇叶');
has(MM.steps[3], '扇叶就转动起来', 'steps[3] 扇叶转动');
has(MM.extend, '非常简易的汽轮机模型', 'MODEL_MAKE extend 简易汽轮机');
has(MM.extend, '不同类型的热机模型', 'MODEL_MAKE extend 不同类型');
has(MM.keyPoint, '水蒸气膨胀对外做功', 'MODEL_MAKE keyPoint 膨胀做功');
has(MM.keyPoint, '密封', 'MODEL_MAKE keyPoint 密封');

const MD = M.MODEL_DISCUSS;
eq(MD.items.length, 2, 'MODEL_DISCUSS items 2 条');
has(MD.items[0], '展示自己的热机模型', 'items[0] 展示模型');
has(MD.items[0], '运行顺畅', 'items[0] 运行顺畅');
has(MD.items[1], '工作原理', 'items[1] 工作原理');
has(MD.items[1], '难点', 'items[1] 难点');
has(MD.items[1], '心得体会', 'items[1] 心得体会');
has(MD.keyPoint, '热源是什么', 'MODEL_DISCUSS keyPoint 热源');
has(MD.keyPoint, '工作物质是什么', 'MODEL_DISCUSS keyPoint 工作物质');
has(MD.keyPoint, '内能怎么变成机械能', 'MODEL_DISCUSS keyPoint 转化');

// ===== 板块 5 四组习题 25 题 =====
const EXK = 'no,question,answer,keyPoint';
const checkEx = (list, name, n) => {
  eq(list.length, n, `${name} ${n} 题`);
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    eq(keysOf(e), EXK, `${name}[${i}] 四字段`);
    eq(e.no, i + 1, `${name}[${i}].no`);
    str(e.question, `${name}[${i}].question`);
    str(e.answer, `${name}[${i}].answer`);
    str(e.keyPoint, `${name}[${i}].keyPoint`);
  }
};
checkEx(M.S1_EXERCISES, 'S1_EXERCISES', 5);
checkEx(M.S2_EXERCISES, 'S2_EXERCISES', 6);
checkEx(M.S3_EXERCISES, 'S3_EXERCISES', 5);
checkEx(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES', 9);

has(M.S1_EXERCISES[0].question, '水轮机', 'S1_EX[1] 水轮机');
has(M.S1_EXERCISES[0].answer, '水的机械能', 'S1_EX[1] 答案机械能');
has(M.S1_EXERCISES[1].question, '风光互补', 'S1_EX[2] 风光互补');
has(M.S1_EXERCISES[1].answer, '化学能储存起来', 'S1_EX[2] 蓄电池化学能');
has(M.S1_EXERCISES[2].question, '60 m', 'S1_EX[3] 60 m');
has(M.S1_EXERCISES[2].answer, '不能', 'S1_EX[3] 答案不能');
has(M.S1_EXERCISES[2].answer, '空气阻力', 'S1_EX[3] 空气阻力');
has(M.S1_EXERCISES[3].question, '葡萄糖', 'S1_EX[4] 葡萄糖');
has(M.S1_EXERCISES[3].answer, '机械能', 'S1_EX[4] 机械能');
has(M.S1_EXERCISES[4].question, '小木板', 'S1_EX[5] 小木板');
has(M.S1_EXERCISES[4].answer, '不正确', 'S1_EX[5] 答案不正确');
has(M.S1_EXERCISES[4].answer, '重力势能', 'S1_EX[5] 重力势能');

has(M.S2_EXERCISES[0].question, '走马灯', 'S2_EX[1] 走马灯');
has(M.S2_EXERCISES[0].answer, '做功冲程', 'S2_EX[1] 做功冲程');
has(M.S2_EXERCISES[1].question, '哪些地方用到了热机', 'S2_EX[2] 用热机');
has(M.S2_EXERCISES[1].answer, '外燃机', 'S2_EX[2] 外燃机');
has(M.S2_EXERCISES[2].question, '图 14.2-8', 'S2_EX[3] 图号');
has(M.S2_EXERCISES[2].answer, '下—上—下—上', 'S2_EX[3] 活塞方向');
has(M.S2_EXERCISES[3].question, '化学能转化为内能', 'S2_EX[4] 化学能转内能');
has(M.S2_EXERCISES[3].answer, '压缩冲程', 'S2_EX[4] 压缩冲程');
has(M.S2_EXERCISES[4].question, '转速表', 'S2_EX[5] 转速表');
has(M.S2_EXERCISES[4].answer, '1000', 'S2_EX[5] 1000');
has(M.S2_EXERCISES[4].answer, '500', 'S2_EX[5] 500 次');
has(M.S2_EXERCISES[5].question, '柴油机和汽油机', 'S2_EX[6] 汽柴油机');
has(M.S2_EXERCISES[5].answer, '曲轴转 2 圈、做功 1 次', 'S2_EX[6] 2 圈 1 次');

has(M.S3_EXERCISES[0].question, '无烟煤的热值比干木柴大', 'S3_EX[1] 无烟煤');
has(M.S3_EXERCISES[0].answer, '不一定', 'S3_EX[1] 答案不一定');
has(M.S3_EXERCISES[1].question, '5 kg', 'S3_EX[2] 5 kg');
has(M.S3_EXERCISES[1].answer, '12 m', 'S3_EX[2] 12 m');
has(M.S3_EXERCISES[1].answer, '600 J', 'S3_EX[2] 600 J');
has(M.S3_EXERCISES[1].answer, '1.3×10⁻⁵ kg', 'S3_EX[2] 汽油质量');
has(M.S3_EXERCISES[2].question, '干木柴跟煤油', 'S3_EX[3] 干木柴煤油');
has(M.S3_EXERCISES[2].answer, '3.8', 'S3_EX[3] 3.8 倍');
has(M.S3_EXERCISES[3].question, '3.2 亿辆', 'S3_EX[4] 3.2 亿辆');
has(M.S3_EXERCISES[3].answer, '1/31', 'S3_EX[4] 1/31');
has(M.S3_EXERCISES[3].answer, '1.86×10⁷ t', 'S3_EX[4] 1.86×10⁷ t');
has(M.S3_EXERCISES[4].question, '提纲', 'S3_EX[5] 提纲');
has(M.S3_EXERCISES[4].answer, '节约能源', 'S3_EX[5] 节约能源');

has(M.REVIEW_EXERCISES[0].question, '枪虾', 'REV[1] 枪虾');
has(M.REVIEW_EXERCISES[0].answer, '声能', 'REV[1] 声能');
has(M.REVIEW_EXERCISES[0].answer, '光能', 'REV[1] 光能');
has(M.REVIEW_EXERCISES[1].question, '地铁', 'REV[2] 地铁');
has(M.REVIEW_EXERCISES[1].answer, '重力势能', 'REV[2] 重力势能');
has(M.REVIEW_EXERCISES[2].question, '点火器', 'REV[3] 点火器');
has(M.REVIEW_EXERCISES[2].answer, '压缩冲程', 'REV[3] 压缩冲程');
has(M.REVIEW_EXERCISES[3].question, '1 kg 的氢气', 'REV[4] 氢气');
has(M.REVIEW_EXERCISES[3].answer, '3.0 kg', 'REV[4] 3.0 kg');
has(M.REVIEW_EXERCISES[4].question, '太阳能电池', 'REV[5] 太阳能电池');
has(M.REVIEW_EXERCISES[4].answer, '83%', 'REV[5] 83%');
has(M.REVIEW_EXERCISES[4].answer, '99%', 'REV[5] 99%');
has(M.REVIEW_EXERCISES[5].question, '2 t', 'REV[6] 2 t');
has(M.REVIEW_EXERCISES[5].answer, '1200 N', 'REV[6] 1200 N');
has(M.REVIEW_EXERCISES[5].answer, '10 L', 'REV[6] 10 L');
has(M.REVIEW_EXERCISES[6].question, 'AG600', 'REV[7] AG600');
has(M.REVIEW_EXERCISES[6].answer, '3120 kW', 'REV[7] 3120 kW');
has(M.REVIEW_EXERCISES[6].answer, '1.7 t', 'REV[7] 1.7 t');
has(M.REVIEW_EXERCISES[7].question, '15 ℃', 'REV[8] 15 ℃');
has(M.REVIEW_EXERCISES[7].answer, '0.055 m³', 'REV[8] 0.055 m³');
has(M.REVIEW_EXERCISES[8].question, '6 000 t', 'REV[9] 6 000 t');
has(M.REVIEW_EXERCISES[8].answer, '180 kg', 'REV[9] 180 kg');
has(M.REVIEW_EXERCISES[8].keyPoint, '看清主语', 'REV[9] 主语');

// ===== 板块 6 查询函数 =====
// --- layerOf 三层 + 跨章排除 + 兜底 ---
lf('能量守恒', '转化层', [['判据', '认出转化的两头']]);
lf('秋千', '转化层', [['边界', '不涉及具体机器']]);
lf('热机', '热机层', [['核心问题', '内能靠什么变成机械能']]);
lf('四冲程', '热机层', [['判据', '四冲程循环']]);
lf('热值', '效率层', [['判据', 'η = W有用/Q放']]);
lf('汽油机的效率', '效率层', [['边界', '与第十二章的机械效率不同']]);
lf('内能', '转化层', [['核心问题', '能量从哪种形式变成哪种形式']]);
lfe('量子纠缠与超导磁悬浮', '本章只分三层');
lfe('机械效率', '第十一章');

// --- energyFormOf ---
q4('energyFormOf', '有哪些形式', '各种形式的能量', [['依据', '机械能'], ['依据', '核能']]);
q4('energyFormOf', '机械能', '机械能', [['依据', '动能'], ['要点', '内能是微观量']]);
q4('energyFormOf', '内能', '内能', [['依据', '分子热运动'], ['注意', '热量是过程量']]);
q4('energyFormOf', '电能', '电能', [['要点', '发电机'], ['注意', '便于输送']]);
q4('energyFormOf', '光能', '光能', [['依据', '太阳'], ['要点', '光合作用']]);
q4('energyFormOf', '化学能', '化学能', [['要点', '燃料燃烧'], ['注意', '热值']]);
q4('energyFormOf', '核能', '核能', [['依据', '原子核'], ['要点', '不涉及计算']]);
qe('energyFormOf', '量子', '能量的形式请指明');
qe('energyFormOf', '机械能守恒', '第十一章');

// --- transformDemoOf ---
q4('transformDemoOf', '四个小实验', '想想做做的四个小实验', [['依据', '摩擦双手'], ['依据', '太阳能电池']]);
q4('transformDemoOf', '摩擦双手', '来回迅速摩擦双手', [['依据', '机械能转化为内能']]);
q4('transformDemoOf', '塑料袋', '黑塑料袋盛水放在阳光下', [['依据', '光能']]);
q4('transformDemoOf', '太阳能电池', '太阳能电池连小电扇', [['依据', '电能再转化为机械能']]);
q4('transformDemoOf', '笔杆', '塑料笔杆摩擦后靠近纸屑', [['依据', '机械能转化为电能']]);
q4('transformDemoOf', '力现象与电现象', '不同现象之间的联系', [['依据', '摩擦起电']]);
qe('transformDemoOf', '量子', '四个小实验分别是');

// --- transformExampleOf ---
q4('transformExampleOf', '教材给了哪些实例', '教材给出的转化实例', [['依据', '水轮机'], ['依据', '光合作用']]);
q4('transformExampleOf', '摩擦生热', '摩擦生热', [['依据', '机械能转化为内能']]);
q4('transformExampleOf', '水电站', '水轮机带动发电机发电', [['依据', '机械能转化为电能']]);
q4('transformExampleOf', '电动机', '电动机带动水泵把水送到高处', [['依据', '电能转化为机械能']]);
q4('transformExampleOf', '光合作用', '植物吸收太阳光进行光合作用', [['依据', '光能转化为化学能']]);
q4('transformExampleOf', '燃烧', '燃料燃烧时发热', [['依据', '化学能转化为内能']]);
qe('transformExampleOf', '量子', '五条转化实例');

// --- conservationOf ---
q4('conservationOf', '能量守恒定律的内容', '能量守恒定律', [['依据', '不会凭空消失'], ['依据', '总量保持不变']]);
q4('conservationOf', '守恒', '能量守恒定律的核心', [['依据', '总量']]);
q4('conservationOf', '适用范围', '能量守恒定律的适用范围', [['依据', '最普遍']]);
q4('conservationOf', '例子', '能量守恒的实例', [['依据', '燃油汽车']]);
qe('conservationOf', '量子', '能量守恒定律的问题是');
qe('conservationOf', '机械能守恒', '第十一章');

// --- swingBallOf ---
q4('swingBallOf', '秋千', '摆动的秋千', [['依据', '越摆越低']]);
q4('swingBallOf', '小球', '弹性小球', [['依据', '越跳越低']]);
q4('swingBallOf', '为什么变低', '高度为什么降低', [['依据', '内能']]);
q4('swingBallOf', '能量丢失', '能量是否丢失', [['依据', '没有丢失']]);
qe('swingBallOf', '量子', '秋千和弹性小球');

// --- perpetualOf ---
q4('perpetualOf', '永动机的定义', '永动机', [['依据', '不需要动力'], ['依据', '源源不断']]);
q4('perpetualOf', '历史上有没有成功', '永动机的历史', [['依据', '从来没有一种永动机成功过']]);
q4('perpetualOf', '为什么造不出来', '永动机为什么不可能', [['依据', '不能无中生有']]);
q4('perpetualOf', '图 14.1-4 的水流装置', '图 14.1-4 的永动机', [['依据', '抽水机']]);
qe('perpetualOf', '量子', '永动机的问题是');

// --- heatNatureOf ---
q4('heatNatureOf', '热质', '热质说', [['依据', '流质'], ['依据', '不生不灭']]);
q4('heatNatureOf', '伦福德', '伦福德的实验', [['依据', '1798 年'], ['依据', '金属屑']]);
q4('heatNatureOf', '戴维', '戴维的实验', [['依据', '1799 年'], ['依据', '更加严格的实验']]);
q4('heatNatureOf', '焦耳', '焦耳的工作', [['依据', '定量地研究了热和功的关系']]);
q4('heatNatureOf', '最终结论', '这段科学史的结论', [['依据', '彻底否定了热质说']]);
q4('heatNatureOf', '17 世纪的早期认识', '17 世纪的认识', [['依据', '特殊的运动形式']]);
q4('heatNatureOf', '这段历史的启示', '这段科学史的方法论价值', [['要点', '可检验预言']]);
qe('heatNatureOf', '量子', '科学世界');

// --- heatEngineDemoOf ---
q4('heatEngineDemoOf', '装置怎么做', '加热试管中水的演示', [['依据', '试管内装些水'], ['依据', '橡胶塞']]);
q4('heatEngineDemoOf', '看到什么现象', '演示中的现象', [['依据', '水蒸气的压力']]);
q4('heatEngineDemoOf', '能量转化', '演示中的能量转化', [['依据', '水蒸气的内能转化为塞子的机械能']]);
q4('heatEngineDemoOf', '演示说明了什么', '这个演示的意义', [['依据', '蒸汽机的工作原理']]);
qe('heatEngineDemoOf', '量子', '这个演示是');
qe('heatEngineDemoOf', '功和机械能', '第十一章');

// --- heatEngineOf ---
q4('heatEngineOf', '热机的定义', '热机', [['依据', '内能可以做功'], ['依据', 'heat engine']]);
q4('heatEngineOf', '有哪些种类', '热机的种类', [['依据', '汽轮机'], ['依据', '喷气发动机']]);
q4('heatEngineOf', '热机的作用', '热机的作用', [['依据', '工业化社会']]);
qe('heatEngineOf', '量子', '热机的问题是');

// --- internalCombustionOf ---
q4('internalCombustionOf', '内燃机的定义', '内燃机', [['依据', '气缸内燃烧']]);
q4('internalCombustionOf', '分为哪两类', '内燃机的分类', [['依据', '汽油机'], ['依据', '柴油机']]);
q4('internalCombustionOf', '生活中有哪些应用', '内燃机的应用', [['依据', '燃油汽车']]);
qe('internalCombustionOf', '量子', '内燃机的问题是');

// --- gasolineEngineOf ---
q4('gasolineEngineOf', '汽油机的构造', '汽油机的构造', [['依据', '火花塞'], ['依据', '曲轴']]);
q4('gasolineEngineOf', '汽油机怎么工作', '汽油机的工作过程', [['依据', '高温高压的燃气'], ['依据', '曲轴转动']]);
qe('gasolineEngineOf', '量子', '汽油机的问题是');

// --- strokeOf ---
q4('strokeOf', '冲程的定义', '冲程', [['依据', '从气缸的一端运动到另一端']]);
q4('strokeOf', '几个冲程构成一个循环', '工作循环', [['依据', '吸气、压缩、做功、排气']]);
qe('strokeOf', '量子', '冲程的问题是');

// --- fourStrokeOf ---
q4('fourStrokeOf', '吸气冲程', '吸气冲程', [['依据', '进气门打开'], ['依据', '汽油和空气的混合物']]);
q4('fourStrokeOf', '压缩冲程', '压缩冲程', [['依据', '进气门和排气门都关闭'], ['依据', '活塞向上运动']]);
q4('fourStrokeOf', '做功冲程', '做功冲程', [['依据', '火花塞产生电火花'], ['依据', '对外做功']]);
q4('fourStrokeOf', '排气冲程', '排气冲程', [['依据', '进气门保持关闭'], ['依据', '把废气排出气缸']]);
q4('fourStrokeOf', '四个冲程依次是什么', '四冲程', [['要点', '下—上—下—上']]);
qe('fourStrokeOf', '量子', '四冲程的问题是');

// --- strokeEnergyOf ---
q4('strokeEnergyOf', '压缩冲程的能量转化', '压缩冲程的能量转化', [['依据', '机械能转化为内能']]);
q4('strokeEnergyOf', '做功冲程的能量转化', '做功冲程的能量转化', [['依据', '化学能转化为内能'], ['依据', '内能转化为机械能']]);
q4('strokeEnergyOf', '飞轮惯性', '只有做功冲程对外做功', [['依据', '飞轮的惯性']]);
q4('strokeEnergyOf', '想想议议三问', '想想议议三问', [['注意', '压缩是机械能转内能']]);
qe('strokeEnergyOf', '量子', '四冲程的能量转化问题是');

// --- dieselEngineOf ---
q4('dieselEngineOf', '柴油机的构造区别', '柴油机与汽油机的构造区别', [['依据', '没有火花塞'], ['依据', '喷油嘴']]);
q4('dieselEngineOf', '柴油机的四个冲程', '柴油机的四个冲程', [['依据', '只有空气']]);
q4('dieselEngineOf', '柴油机的点火方式', '柴油机的点火方式', [['依据', '超过柴油的燃点'], ['依据', '雾状柴油']]);
q4('dieselEngineOf', '柴油机的做功特点', '柴油机的做功特点', [['依据', '压强急剧增大']]);
q4('dieselEngineOf', '柴油机的优点', '柴油机的优点', [['依据', '压缩程度比汽油机高']]);
q4('dieselEngineOf', '柴油机的用途', '柴油机的应用', [['依据', '载重汽车'], ['依据', '拖拉机']]);
qe('dieselEngineOf', '量子', '柴油机的问题是');

// --- gasVsDieselOf ---
q4('gasVsDieselOf', '相同点', '汽油机与柴油机的相同点', [['依据', '内燃机'], ['依据', '曲轴转 2 圈、做功 1 次']]);
q4('gasVsDieselOf', '区别', '汽油机与柴油机的不同点', [['依据', '火花塞'], ['依据', '喷油嘴']]);
q4('gasVsDieselOf', '怎么点燃', '两种机型的点火方式对比', [['依据', '点燃'], ['要点', '压燃']]);
qe('gasVsDieselOf', '量子', '汽油机与柴油机的对比问题是');

// --- modernCarOf ---
q4('modernCarOf', '汽车由哪几部分组成', '燃油汽车的组成', [['依据', '发动机、底盘、车身和电气设备']]);
q4('modernCarOf', '发动机的作用', '汽车发动机的作用', [['依据', '传动机构']]);
q4('modernCarOf', '电气设备的作用', '汽车电气设备的作用', [['依据', '产生电火花'], ['依据', '提供照明']]);
q4('modernCarOf', '为什么用多缸', '多缸发动机', [['依据', '交替做功'], ['依据', '平稳']]);
q4('modernCarOf', '电子燃油喷射系统', '电子燃油喷射系统', [['依据', '微电脑'], ['依据', '喷油的数量和时机']]);
q4('modernCarOf', '汽车的未来', '汽车的未来', [['依据', '电能、氢能']]);
qe('modernCarOf', '量子', '现代汽车的问题是');

// --- fuelValueOf ---
q4('fuelValueOf', '热值的定义', '热值', [['依据', '完全燃烧放出的热量与其质量之比']]);
q4('fuelValueOf', '热值的数值含义', '热值的数值含义', [['依据', '1 kg']]);
q4('fuelValueOf', '热值的计算式', '热值的计算式', [['依据', 'q = Q放/m'], ['依据', 'Q放 = qm']]);
q4('fuelValueOf', '为什么不同燃料放热不同', '不同燃料放热不同', [['依据', '两倍多']]);
qe('fuelValueOf', '量子', '热值的问题是');

// --- fuelUnitOf ---
q4('fuelUnitOf', '热值的单位', '热值的单位', [['依据', '焦每千克'], ['依据', 'J/kg']]);
q4('fuelUnitOf', '气体燃料的单位', '气体燃料的热值单位', [['依据', 'J/m³'], ['注意', 'Q放 = qV']]);
qe('fuelUnitOf', '量子', '热值单位的问题是');

// --- fuelTableOf ---
q4('fuelTableOf', '热值表', '表 14.3-1 一些燃料的热值', [['依据', '干木柴'], ['依据', '沼气']]);
q4('fuelTableOf', '最高的是哪个', '氢气', [['依据', '1.4×10⁸ J/kg']]);
q4('fuelTableOf', '最低的是哪个', '干木柴', [['依据', '约 1.2×10⁷ J/kg']]);
q4('fuelTableOf', '气体燃料的单位', '焦炉煤气与沼气', [['依据', 'J/m³']]);
q4('fuelTableOf', '固体燃料有哪些', '表 14.3-1 中的固体与液体燃料', [['依据', '十种']]);
q4v('fuelTableOf', '干木柴', '干木柴');
q4v('fuelTableOf', '烟煤', '烟煤');
q4v('fuelTableOf', '无烟煤', '无烟煤');
q4v('fuelTableOf', '焦炭', '焦炭');
q4v('fuelTableOf', '木炭', '木炭');
q4v('fuelTableOf', '酒精', '酒精');
q4v('fuelTableOf', '柴油', '柴油');
q4v('fuelTableOf', '煤油', '煤油');
q4v('fuelTableOf', '汽油', '汽油');
q4v('fuelTableOf', '氢气', '氢气');
has(M.fuelTableOf('干木柴').依据, '约', 'fuelTableOf(干木柴) 带约字');
has(M.fuelTableOf('焦炭').注意, '没有标约字', 'fuelTableOf(焦炭) 无约字');
has(M.fuelTableOf('氢气').依据, '1.4×10⁸', 'fuelTableOf(氢气) 数值');
qe('fuelTableOf', '量子', '热值表的问题是');

// --- fuelCalcOf ---
q4('fuelCalcOf', '30 kg 汽油', '30 kg 汽油完全燃烧放出的热量', [['依据', '1.38×10⁹ J']]);
q4('fuelCalcOf', '30 kg 柴油', '30 kg 柴油完全燃烧放出的热量', [['依据', '1.29×10⁹ J']]);
q4('fuelCalcOf', '哪个多', '汽油与柴油放热对比', [['依据', '7%']]);
qe('fuelCalcOf', '量子', '热值计算的问题是');

// --- fuelIncompleteOf ---
q4('fuelIncompleteOf', '不完全燃烧', '燃料不完全燃烧', [['依据', '很难完全燃烧']]);
q4('fuelIncompleteOf', '有哪些损失', '燃料利用中的损失', [['依据', '高温烟气带走'], ['依据', '直接散失']]);
q4('fuelIncompleteOf', '两层折扣', '两层折扣', [['依据', '烧不完'], ['依据', '用不上']]);
qe('fuelIncompleteOf', '量子', '燃料不完全燃烧的问题是');

// --- boilerEffOf ---
q4('boilerEffOf', '用煤烧水的例子', '用煤烧水的例子', [['依据', '被水吸收的热量']]);
q4('boilerEffOf', '锅炉为什么利用率低', '锅炉燃料利用率低', [['依据', '改造潜力']]);
q4('boilerEffOf', '怎么提高', '提高锅炉燃料利用率的办法', [['依据', '磨成煤粉'], ['依据', '接触面积']]);
qe('boilerEffOf', '量子', '锅炉效率的问题是');

// --- engineEffOf ---
q4('engineEffOf', '热机效率的定义', '热机的效率', [['依据', '用来做有用功的这部分能量'], ['依据', '完全燃烧放出的热量之比']]);
q4('engineEffOf', '热机效率的计算式', '热机效率的计算式', [['依据', 'η = W有用/Q放'], ['依据', 'Q放 = qm']]);
q4('engineEffOf', '有哪些能量损失', '热机中的能量损失', [['依据', '一部分用来做有用功']]);
qe('engineEffOf', '量子', '热机效率的问题是');

// --- effValueOf ---
q4('effValueOf', '蒸汽机的效率', '蒸汽机的效率', [['依据', '6%~15%']]);
q4('effValueOf', '汽油机的效率', '汽油机的效率', [['依据', '20%~40%']]);
q4('effValueOf', '柴油机的效率', '柴油机的效率', [['依据', '30%~45%']]);
q4('effValueOf', '内燃机为什么高', '内燃机效率比蒸汽机高的原因', [['依据', '气缸内部燃烧']]);
q4('effValueOf', '三种热机的效率范围', '三种热机的效率范围', [['依据', '6%~15%'], ['依据', '30%~45%']]);
qe('effValueOf', '量子', '热机效率数值的问题是');

// --- effMeaningOf ---
q4('effMeaningOf', '热机效率有什么意义', '热机效率的意义', [['依据', '消耗的燃料少']]);
q4('effMeaningOf', '热机效率的地位', '热机效率的地位', [['依据', '重要指标']]);
q4('effMeaningOf', '怎么提高热机效率', '提高热机效率的方向', [['依据', '改进和创新']]);
qe('effMeaningOf', '量子', '热机效率意义的问题是');

// --- wasteGasOf ---
q4('wasteGasOf', '废气带走的能量最多', '废气带走的能量', [['依据', '废气带走的能量最多']]);
q4('wasteGasOf', '怎么利用废气', '利用废气能量的措施', [['依据', '提高燃料利用率的重要措施']]);
qe('wasteGasOf', '量子', '废气的问题是');

// --- cogenOf ---
q4('cogenOf', '什么是热电站', '热电站', [['依据', '汽轮机'], ['要点', '既供电又供热']]);
q4('cogenOf', '好处', '热电站的好处', [['依据', '利用率大大提高']]);
qe('cogenOf', '量子', '热电站的问题是');

// --- engineHistoryOf ---
q4('engineHistoryOf', '瓦特', '瓦特', [['依据', '1782 年'], ['依据', '往复式蒸汽机']]);
q4('engineHistoryOf', '斯蒂芬森', '斯蒂芬森与火箭号', [['依据', '火箭号']]);
q4('engineHistoryOf', '汽轮机', '汽轮机', [['依据', '1884 年']]);
q4('engineHistoryOf', '内燃机的诞生', '内燃机的诞生', [['依据', '1883 年'], ['依据', '1892 年']]);
q4('engineHistoryOf', '喷气发动机', '喷气发动机', [['依据', '20 世纪 40 年代']]);
q4('engineHistoryOf', '火箭发动机', '火箭发动机', [['依据', '自带燃料和氧化剂'], ['依据', '钱学森']]);
q4('engineHistoryOf', '最早的热机', '最早的热机', [['依据', '17 世纪']]);
q4('engineHistoryOf', '整条时间线', '热机的发展时间线', [['依据', '1884 年汽轮机'], ['依据', '火箭发动机']]);
qe('engineHistoryOf', '量子', '热机发展史的问题是');

// --- modelMakeOf ---
q4('modelMakeOf', '需要哪些材料', '简易汽轮机模型的材料', [['依据', '空易拉罐'], ['依据', '小风扇']]);
q4('modelMakeOf', '制作步骤', '简易汽轮机模型的制作步骤', [['依据', '半罐水'], ['依据', '密封']]);
q4('modelMakeOf', '模型的拓展', '模型的拓展', [['依据', '不同类型的热机模型']]);
qe('modelMakeOf', '量子', '制作简易热机模型的问题是');

// --- modelDiscussOf ---
q4('modelDiscussOf', '展示交流', '展示交流的要求', [['依据', '展示自己的热机模型']]);
q4('modelDiscussOf', '工作原理和难点', '展示时要讲的内容', [['依据', '工作原理'], ['依据', '难点']]);
qe('modelDiscussOf', '量子', '展示交流的问题是');

// --- scientistOf ---
q4('scientistOf', '伦福德', '伦福德', [['依据', '1798 年'], ['依据', '英国物理学家']]);
q4('scientistOf', '戴维', '戴维', [['依据', '1799 年'], ['依据', '英国化学家']]);
q4('scientistOf', '焦耳', '焦耳', [['依据', '定量研究了热和功的关系']]);
q4('scientistOf', '瓦特', '瓦特', [['依据', '1782 年'], ['依据', '往复式蒸汽机']]);
q4('scientistOf', '斯蒂芬森', '斯蒂芬森', [['依据', '火箭号']]);
q4('scientistOf', '钱学森', '钱学森', [['依据', '中国航天之父']]);
qe('scientistOf', '量子', '本章提到的科学家有');

// --- exerciseOf ---
q4('exerciseOf', '14.1', '14.1 练习与应用', [['依据', '共 5 题'], ['依据', '水轮机']]);
q4('exerciseOf', '14.2', '14.2 练习与应用', [['依据', '共 6 题'], ['依据', '转速表']]);
q4('exerciseOf', '14.3', '14.3 练习与应用', [['依据', '共 5 题'], ['依据', '提米']]);
q4('exerciseOf', '复习与提高', '复习与提高', [['依据', '共 9 题'], ['依据', '枪虾']]);
q4('exerciseOf', '本章一共多少题', '本章全部习题', [['依据', '共 25 题']]);
qe('exerciseOf', '量子', '本章习题分四组');

// --- termOf 全量 20 条 ---
for (const t of M.TERM_LIST) {
  const r = M.termOf(t.术语);
  eq(keysOf(r), TK, `termOf(${t.术语}) 四字段`);
  eq(r && r.术语, t.术语, `termOf(${t.术语}) 命中自身`);
  str(t.定义, `TERM ${t.术语} 定义`);
  nonEmpty(t.要点, `TERM ${t.术语} 要点`);
  nonEmpty(t.注意, `TERM ${t.术语} 注意`);
}
eq(M.termOf('量子纠缠与超导磁悬浮'), null, 'termOf 未匹配返回 null');
eq(M.termOf(''), null, 'termOf 空串返回 null');
eq(M.termOf(null), null, 'termOf null 返回 null');
eq(M.termOf('   '), null, 'termOf 纯空白返回 null');
has(M.termOf('热值').定义, '完全燃烧', 'termOf(热值) 定义含完全燃烧');

// --- numberOf 全量 65 条 ---
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  eq(keysOf(r), NMK, `numberOf(${n.对象}) 四字段`);
  eq(r && r.对象, n.对象, `numberOf(${n.对象}) 命中自身`);
  nonEmpty(n.数值, `NUM ${n.对象} 数值`);
  nonEmpty(n.含义, `NUM ${n.对象} 含义`);
  nonEmpty(n.注意, `NUM ${n.对象} 注意`);
}
eq(M.numberOf('量子纠缠与超导磁悬浮'), null, 'numberOf 未匹配返回 null');
eq(M.numberOf(''), null, 'numberOf 空串返回 null');
eq(M.numberOf(null), null, 'numberOf null 返回 null');
eq(M.numberOf('   '), null, 'numberOf 纯空白返回 null');
eq(M.numberOf('6%~15%').对象, '蒸汽机效率', 'numberOf 按数值反查');
eq(M.numberOf('1.38×10⁹ J').对象, '30 kg 汽油完全燃烧放热', 'numberOf 数值反查汽油');

// --- trapOf 三态 ---
eq(M.trapOf(''), null, 'trapOf 空串返回 null');
eq(M.trapOf(null), null, 'trapOf null 返回 null');
eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
eq(M.trapOf('量子纠缠与超导磁悬浮'), null, 'trapOf 未匹配返回 null');

// ===== 板块 7 TRAPS 全量校验 =====
const TRAPK = 'q,a,why,ok';
for (let i = 0; i < M.TRAPS.length; i++) {
  const t = M.TRAPS[i];
  const L = `TRAPS[${i}]`;
  eq(keysOf(t), TRAPK, `${L} 四字段`);
  str(t.q, `${L}.q`);
  ok(t.a === '对' || t.a === '错', `${L}.a 只能是 对/错（实际 ${t.a}）`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `${L}.why 至少 6 字（实际 ${String(t.why).length}）`);
  eq(t.ok, t.a === '对', `${L}.ok 与 a 一致`);
  ok(String(t.q).indexOf("'") < 0, `${L}.q 无单引号`);
  ok(String(t.why).indexOf("'") < 0, `${L}.why 无单引号`);
  ok(String(t.q).indexOf('\\') < 0, `${L}.q 无反斜杠`);
  ok(String(t.why).indexOf('\\') < 0, `${L}.why 无反斜杠`);
  ok(M.trapOf(t.q) === t, `${L} 能被 trapOf 自命中`);
  ok(String(t.q).replace(/\s/g, '').length > 4, `${L}.q 去空白非空`);
  nonEmpty(t.why, `${L}.why 非空`);
}
const qs = M.TRAPS.map((t) => String(t.q).replace(/\s/g, ''));
eq(new Set(qs).size, 100, 'TRAPS 题干去重后仍 100 条');
eq(M.TRAPS_TRANSFORM.length, 34, 'TRAPS_TRANSFORM 34 条');
eq(M.TRAPS_ENGINE.length, 33, 'TRAPS_ENGINE 33 条');
eq(M.TRAPS_EFF.length, 33, 'TRAPS_EFF 33 条');
eq(M.TRAPS_TRANSFORM.filter((t) => t.ok).length, 24, 'TRAPS_TRANSFORM 对 24');
eq(M.TRAPS_TRANSFORM.filter((t) => !t.ok).length, 10, 'TRAPS_TRANSFORM 错 10');
eq(M.TRAPS_ENGINE.filter((t) => t.ok).length, 23, 'TRAPS_ENGINE 对 23');
eq(M.TRAPS_ENGINE.filter((t) => !t.ok).length, 10, 'TRAPS_ENGINE 错 10');
eq(M.TRAPS_EFF.filter((t) => t.ok).length, 23, 'TRAPS_EFF 对 23');
eq(M.TRAPS_EFF.filter((t) => !t.ok).length, 10, 'TRAPS_EFF 错 10');
eq(M.TRAPS.filter((t) => t.ok).length, 70, 'TRAPS 总对 70');
eq(M.TRAPS.filter((t) => !t.ok).length, 30, 'TRAPS 总错 30');
eq(M.TRAPS.length, M.TRAPS_TRANSFORM.length + M.TRAPS_ENGINE.length + M.TRAPS_EFF.length, 'TRAPS 为三组之和');

// ===== 板块 8 汇总 =====
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log('--- 失败明细 ---');
  fails.slice(0, 40).forEach((f) => console.log('  ' + f));
  console.log(`共 ${fails.length} 条失败`);
  process.exit(1);
}
console.log('全部通过 ✔');
