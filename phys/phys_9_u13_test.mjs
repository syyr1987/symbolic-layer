// 人教版物理 九年级全一册 第十三章 内能 —— 测试层
import * as M from './phys_9_u13.mjs';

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
const FN = ['layerOf', 'heatOf', 'heatFactorOf', 'specificHeatDemoOf', 'specificHeatOf', 'heatTableOf',
  'heatCapacityUseOf', 'heatWarmingOf', 'heatSensorOf', 'heatFormulaOf', 'heatCalcOf', 'greenhouseOf',
  'matterComposeOf', 'diffusionOf', 'diffusionDemoOf', 'thermalMotionOf', 'moleculeAttractOf', 'moleculeForceOf',
  'stateMoleculeOf', 'molecularTheoryOf', 'liquidNitrogenOf', 'internalEnergyOf', 'kineticPotentialOf',
  'ieVsMeOf', 'ieAllOf', 'heatTransferOf', 'doWorkOf', 'workDemoOf', 'energyFlowOf', 'scientistOf',
  'exerciseOf', 'termOf', 'numberOf', 'trapOf'];
eq(FN.length, 34, '函数个数 34');
for (const f of FN) eq(typeof M[f], 'function', `${f} 是函数`);
eq(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 34, '导出函数总数 34');

const OBJ = {
  UNIT_OPENING: 'book,chapter,title,intro,sections,page_start,page_end,note',
  UNIT_SKELETON: 'chain,sections,singleCriterion,note',
  CONCEPT_MAP: 'center,branches,note',
  S1_INTRO: 'no,title,question,views,moral',
  S2_INTRO: 'no,title,question,poem,moral',
  S3_INTRO: 'no,title,question,reason,moral',
  HEAT_DEF: 'define,unit,example,keyPoint',
  HEAT_FACTORS: 'experience,conclusion,keyPoint',
  SPECIFIC_HEAT_DEMO: 'setup,control,result,keyPoint',
  SPECIFIC_HEAT: 'define,symbol,unit,meaning,property,keyPoint',
  HEAT_TABLE: 'columns,rows,note',
  HEAT_CAPACITY_USE: 'principle,waterHigh,bio,seaSand,keyPoint',
  HEAT_WARMING: 'question,answer,keyPoint',
  HEAT_SENSOR: 'setup,tools,procedure,keyPoint',
  HEAT_FORMULA: 'absorb,release,vars,keyPoint',
  HEAT_CALC_DEMO: 'question,solve1,solve2,answer,keyPoint',
  GREENHOUSE: 'mechanism,natural,excess,harm,keyPoint',
  MATTER_COMPOSE: 'ancient,modern,size,tool,keyPoint',
  DIFFUSION_GAS: 'setup,result,define,keyPoint',
  DIFFUSION_LIQUID: 'setup,result,keyPoint',
  DIFFUSION_SOLID: 'setup,result,keyPoint',
  DIFFUSION_DEMO: 'setup,question,result,keyPoint',
  THERMAL_MOTION: 'statement,define,relation,keyPoint',
  MOLECULE_ATTRACT: 'setup,result,reason,keyPoint',
  MOLECULE_FORCE: 'both,compress,stretch,far,keyPoint',
  STATE_MOLECULE: 'solid,liquid,gas,keyPoint',
  MOLECULAR_THEORY: 'three,keyPoint',
  LIQUID_NITROGEN: 'phenomenon,reason,keyPoint',
  INTERNAL_ENERGY: 'define,unit,keyPoint',
  KINETIC_POTENTIAL: 'kinetic,potential,keyPoint',
  IE_VS_ME: 'mechanical,internal,difference,keyPoint',
  IE_ALL_OBJECTS: 'statement,hot,cold,keyPoint',
  HEAT_TRANSFER: 'process,rule,examples,keyPoint',
  DO_WORK: 'friction,question,examples,keyPoint',
  WORK_DEMO: 'exp1,exp2,result1,result2,keyPoint',
  IE_ENERGY_FLOW: 'in,out,keyPoint',
};
const OBJN = Object.keys(OBJ);
eq(OBJN.length, 36, '对象常量 36 个');
for (const k of OBJN) eq(keysOf(M[k]), OBJ[k], `${k} 字段集合`);

const ARR = { Q4F: 4, LFF: 4, TF: 4, NMF: 4, S1_EXERCISES: 6, S2_EXERCISES: 6, S3_EXERCISES: 4,
  REVIEW_EXERCISES: 6, TERM_LIST: 20, NUM_LIST: 56, TRAPS_HEAT: 34, TRAPS_MICRO: 33, TRAPS_IE: 33, TRAPS: 100 };
for (const [k, n] of Object.entries(ARR)) {
  arr(M[k], `${k} 是非空数组`);
  eq(M[k].length, n, `${k} 长度 ${n}`);
}
eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 内容');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 内容');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 内容');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 内容');

// 覆盖率锚点：q4/qe/lf 以字符串传函数名，正则需显式 M.xxx 引用
const COVER = [M.layerOf, M.heatOf, M.heatFactorOf, M.specificHeatDemoOf, M.specificHeatOf, M.heatTableOf,
  M.heatCapacityUseOf, M.heatWarmingOf, M.heatSensorOf, M.heatFormulaOf, M.heatCalcOf, M.greenhouseOf,
  M.matterComposeOf, M.diffusionOf, M.diffusionDemoOf, M.thermalMotionOf, M.moleculeAttractOf,
  M.moleculeForceOf, M.stateMoleculeOf, M.molecularTheoryOf, M.liquidNitrogenOf, M.internalEnergyOf,
  M.kineticPotentialOf, M.ieVsMeOf, M.ieAllOf, M.heatTransferOf, M.doWorkOf, M.workDemoOf,
  M.energyFlowOf, M.scientistOf, M.exerciseOf, M.termOf, M.numberOf, M.trapOf];
eq(COVER.length, 34, '覆盖率锚点 34 个');
for (const f of COVER) eq(typeof f, 'function', '覆盖率锚点是函数');

// ===== 板块 1 章扉页与骨架 =====
const UO = M.UNIT_OPENING;
eq(UO.book, '人教版物理 九年级全一册', 'UNIT_OPENING book');
eq(UO.chapter, '第十三章', 'UNIT_OPENING chapter');
eq(UO.title, '内能', 'UNIT_OPENING title');
has(UO.intro, '火山', 'UNIT_OPENING intro 火山');
has(UO.intro, '岩浆', 'UNIT_OPENING intro 岩浆');
has(UO.intro, '皑皑白雪', 'UNIT_OPENING intro 白雪');
eq(UO.sections.length, 3, 'UNIT_OPENING sections 3 节');
eq(UO.sections[0].no, '13.1', 'sections[0].no');
eq(UO.sections[0].title, '热量 比热容', 'sections[0].title');
eq(UO.sections[0].layer, '热量层', 'sections[0].layer');
eq(UO.sections[1].no, '13.2', 'sections[1].no');
eq(UO.sections[1].title, '分子动理论的初步知识', 'sections[1].title');
eq(UO.sections[1].layer, '微观层', 'sections[1].layer');
eq(UO.sections[2].no, '13.3', 'sections[2].no');
eq(UO.sections[2].title, '内能', 'sections[2].title');
eq(UO.sections[2].layer, '内能层', 'sections[2].layer');
eq(UO.page_start, 1, 'UNIT_OPENING page_start 1');
eq(UO.page_end, 18, 'UNIT_OPENING page_end 18');
has(UO.note, '三节各成一层', 'UNIT_OPENING note 零合并');

const US = M.UNIT_SKELETON;
has(US.chain, 'Q = cm(t - t0)', 'UNIT_SKELETON chain 公式');
has(US.chain, '分子在不停做无规则热运动', 'UNIT_SKELETON chain 热运动');
has(US.chain, '内能是分子动能与分子势能的总和', 'UNIT_SKELETON chain 内能');
has(US.chain, '热传递和做功两条路', 'UNIT_SKELETON chain 两条路');
eq(US.sections.length, 3, 'UNIT_SKELETON sections 3 节');
eq(US.sections[0].no, '13.1', 'skeleton sections[0].no');
has(US.sections[0].core, '传了多少热', 'skeleton 13.1 core');
eq(US.sections[1].no, '13.2', 'skeleton sections[1].no');
has(US.sections[1].core, '分子在怎么动', 'skeleton 13.2 core');
eq(US.sections[2].no, '13.3', 'skeleton sections[2].no');
has(US.sections[2].core, '内能变没变', 'skeleton 13.3 core');
has(US.singleCriterion, '热传了多少', 'singleCriterion 第一问');
has(US.singleCriterion, '分子在怎么动', 'singleCriterion 第二问');
has(US.singleCriterion, '内能变没变', 'singleCriterion 第三问');
has(US.singleCriterion, '热量是过程量', 'singleCriterion 大坑一');
has(US.singleCriterion, '内能和机械能混为一谈', 'singleCriterion 大坑二');
has(US.note, '第十二章', 'UNIT_SKELETON note 对比十二章');
has(US.note, '零合并', 'UNIT_SKELETON note 零合并');

const CM = M.CONCEPT_MAP;
eq(CM.center, '内能', 'CONCEPT_MAP center');
eq(CM.branches.length, 3, 'CONCEPT_MAP branches 3 层');
eq(CM.branches[0].layer, '热量层', 'branches[0].layer');
eq(CM.branches[0].sections.join(','), '13.1', 'branches[0].sections');
eq(CM.branches[0].items.length, 5, 'branches[0].items 5 条');
has(CM.branches[0].items[2], '比热容 c = Q/[m(t - t0)]', 'branches[0] 比热容定义式');
eq(CM.branches[1].layer, '微观层', 'branches[1].layer');
eq(CM.branches[1].sections.join(','), '13.2', 'branches[1].sections');
eq(CM.branches[2].layer, '内能层', 'branches[2].layer');
eq(CM.branches[2].sections.join(','), '13.3', 'branches[2].sections');
has(CM.note, '递进', 'CONCEPT_MAP note 递进');

const S1I = M.S1_INTRO;
eq(S1I.no, '13.1', 'S1_INTRO no');
eq(S1I.title, '热量 比热容', 'S1_INTRO title');
has(S1I.question, '烧水', 'S1_INTRO question 烧水');
has(S1I.views, '烧开一壶水比烧开半壶水', 'S1_INTRO views 一壶半壶');
has(S1I.views, '水和食用油', 'S1_INTRO views 水和食用油');
has(S1I.moral, '热量', 'S1_INTRO moral 热量');
has(S1I.moral, '比热容', 'S1_INTRO moral 比热容');

const S2I = M.S2_INTRO;
eq(S2I.no, '13.2', 'S2_INTRO no');
eq(S2I.title, '分子动理论的初步知识', 'S2_INTRO title');
eq(S2I.poem, '墙角数枝梅，凌寒独自开。遥知不是雪，为有暗香来。', 'S2_INTRO poem 逐字');
has(S2I.question, '花香', 'S2_INTRO question 花香');
has(S2I.moral, '扩散', 'S2_INTRO moral 扩散');

const S3I = M.S3_INTRO;
eq(S3I.no, '13.3', 'S3_INTRO no');
eq(S3I.title, '内能', 'S3_INTRO title');
has(S3I.question, '瓶塞会弹起来', 'S3_INTRO question 瓶塞');
has(S3I.reason, '摩擦该物体', 'S3_INTRO reason 摩擦');
has(S3I.moral, '内能', 'S3_INTRO moral 内能');

// ===== 板块 2 13.1 热量 比热容 =====
const HD = M.HEAT_DEF;
has(HD.define, '传递的热的多少叫作热量', 'HEAT_DEF define 逐字');
has(HD.define, '过程量', 'HEAT_DEF define 过程量');
eq(HD.unit, '热量的单位是焦耳，符号 J。', 'HEAT_DEF unit 逐字');
has(HD.example, '4.2 J', 'HEAT_DEF example 4.2 J');
has(HD.keyPoint, '含有多少热量', 'HEAT_DEF keyPoint 错误说法');

const HF = M.HEAT_FACTORS;
has(HF.experience, '一壶水比烧开半壶水', 'HEAT_FACTORS 一壶半壶');
has(HF.experience, '烧成温水', 'HEAT_FACTORS 温水');
has(HF.conclusion, '质量越大', 'HEAT_FACTORS 质量');
has(HF.conclusion, '温度升得越高', 'HEAT_FACTORS 温度');
has(HF.keyPoint, '自变量', 'HEAT_FACTORS keyPoint 自变量');

const SHD = M.SPECIFIC_HEAT_DEMO;
has(SHD.setup, '相同的电加热器', 'SPECIFIC_HEAT_DEMO 相同加热器');
has(SHD.setup, '质量相等的水和食用油', 'SPECIFIC_HEAT_DEMO 水和食用油');
has(SHD.control, '每秒放出的热量是一定的', 'SPECIFIC_HEAT_DEMO control 每秒定值');
has(SHD.result, '水吸收的热量比食用油多', 'SPECIFIC_HEAT_DEMO result');
has(SHD.keyPoint, '加热时间的长短才能当作吸热多少的度量', 'SPECIFIC_HEAT_DEMO keyPoint 时间当度量');

const SH = M.SPECIFIC_HEAT;
has(SH.define, '与它的质量和升高的温度乘积之比', 'SPECIFIC_HEAT define 比值');
has(SH.define, 'specific heat capacity', 'SPECIFIC_HEAT define 英文');
eq(SH.symbol, '比热容用符号 c 表示。', 'SPECIFIC_HEAT symbol 逐字');
has(SH.unit, '焦每千克摄氏度', 'SPECIFIC_HEAT unit 中文单位');
has(SH.unit, 'J/(kg·℃)', 'SPECIFIC_HEAT unit 符号');
has(SH.meaning, '1 kg', 'SPECIFIC_HEAT meaning 1 kg');
has(SH.meaning, '所放出的热量', 'SPECIFIC_HEAT meaning 放热');
has(SH.property, '反映物质自身性质', 'SPECIFIC_HEAT property 自身性质');
has(SH.keyPoint, '跟质量多大、吸了多少热、升了多少度统统无关', 'SPECIFIC_HEAT keyPoint 无关');

const HT = M.HEAT_TABLE;
eq(HT.columns.length, 2, 'HEAT_TABLE 两列');
eq(HT.columns[0], '物质', 'HEAT_TABLE 列名 物质');
eq(HT.columns[1], '比热容 c/[J·(kg·℃)⁻¹]', 'HEAT_TABLE 列名 比热容');
eq(HT.rows.length, 12, 'HEAT_TABLE 12 行');
const ROWS = [['水', '4.2×10³'], ['酒精', '2.4×10³'], ['煤油', '约 2.1×10³'], ['冰', '2.1×10³'],
  ['色拉油', '约 1.97×10³'], ['沙子', '约 0.92×10³'], ['铝', '0.88×10³'], ['干泥土', '约 0.84×10³'],
  ['铁、钢', '0.46×10³'], ['铜', '0.39×10³'], ['水银', '0.14×10³'], ['铅', '0.13×10³']];
ROWS.forEach(([m, c], i) => {
  eq(HT.rows[i].物质, m, `HEAT_TABLE rows[${i}].物质`);
  eq(HT.rows[i].比热容, c, `HEAT_TABLE rows[${i}].比热容`);
});
has(HT.note, '12 种物质', 'HEAT_TABLE note 12 种');
has(HT.note, '带「约」的五种', 'HEAT_TABLE note 五种带约');

const HCU = M.HEAT_CAPACITY_USE;
has(HCU.principle, '比热容较大的物质温度变化较小', 'HEAT_CAPACITY_USE principle');
has(HCU.principle, '调节温度', 'HEAT_CAPACITY_USE principle 调节温度');
has(HCU.waterHigh, '水的比热容较大', 'HEAT_CAPACITY_USE waterHigh');
has(HCU.bio, '生物体内水的比例很高', 'HEAT_CAPACITY_USE bio');
has(HCU.seaSand, '4 倍多', 'HEAT_CAPACITY_USE seaSand 4 倍');
has(HCU.seaSand, '昼夜温差很大', 'HEAT_CAPACITY_USE seaSand 昼夜温差');
has(HCU.keyPoint, '质量相同、吸放热相同', 'HEAT_CAPACITY_USE keyPoint 前提');

const HW = M.HEAT_WARMING;
has(HW.question, '暖气用水作为介质', 'HEAT_WARMING question 暖气');
has(HW.answer, '比热容大', 'HEAT_WARMING answer 比热容大');
has(HW.answer, '汽车发动机用循环水冷却', 'HEAT_WARMING answer 汽车');
has(HW.keyPoint, '4.2×10³', 'HEAT_WARMING keyPoint 4.2');

const HS = M.HEAT_SENSOR;
has(HS.setup, '温度传感器', 'HEAT_SENSOR setup 传感器');
has(HS.setup, '质量相等的水和食用油', 'HEAT_SENSOR setup 水和油');
eq(HS.tools.length, 7, 'HEAT_SENSOR tools 7 件');
has(HS.tools.join(''), '铁架台', 'HEAT_SENSOR tools 铁架台');
has(HS.tools.join(''), '红外加热器', 'HEAT_SENSOR tools 红外加热器');
has(HS.tools.join(''), '数据采集线', 'HEAT_SENSOR tools 采集线');
has(HS.procedure, '温度—时间图像', 'HEAT_SENSOR procedure 图像');
has(HS.keyPoint, '曲线斜率', 'HEAT_SENSOR keyPoint 斜率');

const HFO = M.HEAT_FORMULA;
eq(HFO.absorb, 'Q吸 = cm(t - t0)', 'HEAT_FORMULA absorb 逐字');
eq(HFO.release, 'Q放 = cm(t0 - t)', 'HEAT_FORMULA release 逐字');
has(HFO.vars, 't0 和 t 分别代表物体初、末状态的温度', 'HEAT_FORMULA vars t0/t');
has(HFO.keyPoint, 'Q 永远是正数', 'HEAT_FORMULA keyPoint 正数');

const HCD = M.HEAT_CALC_DEMO;
has(HCD.question, '0.92×10³', 'HEAT_CALC_DEMO question 沙子比热容');
has(HCD.question, '2 kg', 'HEAT_CALC_DEMO question 2 kg');
has(HCD.solve1, '1.84×10⁴ J', 'HEAT_CALC_DEMO solve1 1.84e4');
has(HCD.solve2, '2.2 ℃', 'HEAT_CALC_DEMO solve2 2.2');
has(HCD.answer, '22.2 ℃', 'HEAT_CALC_DEMO answer 22.2');
has(HCD.keyPoint, '4.6 倍', 'HEAT_CALC_DEMO keyPoint 4.6 倍');

const GH = M.GREENHOUSE;
has(GH.mechanism, '热辐射', 'GREENHOUSE mechanism 热辐射');
has(GH.mechanism, '二氧化碳', 'GREENHOUSE mechanism 二氧化碳');
has(GH.natural, '适度的温室效应是维持地球上生命生存环境的必要保证', 'GREENHOUSE natural 适度必要');
has(GH.excess, '燃烧煤和石油', 'GREENHOUSE excess 燃煤石油');
has(GH.excess, '砍伐森林', 'GREENHOUSE excess 砍伐森林');
has(GH.harm, '冰川融化', 'GREENHOUSE harm 冰川');
has(GH.harm, '海平面上升', 'GREENHOUSE harm 海平面');
has(GH.harm, '盐碱化', 'GREENHOUSE harm 盐碱化');
has(GH.keyPoint, '适度必要、过度有害', 'GREENHOUSE keyPoint 两头都说');

// 13.1 六题
eq(M.S1_EXERCISES.length, 6, 'S1_EXERCISES 6 题');
M.S1_EXERCISES.forEach((e, i) => {
  eq(keysOf(e), 'no,question,answer,keyPoint', `S1_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S1_EXERCISES[${i}].no`);
  str(e.question, `S1_EXERCISES[${i}].question`);
  str(e.answer, `S1_EXERCISES[${i}].answer`);
  str(e.keyPoint, `S1_EXERCISES[${i}].keyPoint`);
});
has(M.S1_EXERCISES[0].question, '沸点', 'S1_EXERCISES[0] 沸点');
has(M.S1_EXERCISES[1].question, 'c = Q/[m(t - t0)]', 'S1_EXERCISES[1] 定义式');
has(M.S1_EXERCISES[2].answer, '470', 'S1_EXERCISES[2] 470');
has(M.S1_EXERCISES[3].question, '铝', 'S1_EXERCISES[3] 铝');
has(M.S1_EXERCISES[4].answer, '538.2', 'S1_EXERCISES[4] 538.2');
has(M.S1_EXERCISES[5].question, '新疆', 'S1_EXERCISES[5] 新疆');

// ===== 板块 3 13.2 分子动理论的初步知识 =====
const MC = M.MATTER_COMPOSE;
has(MC.ancient, '德谟克利特', 'MATTER_COMPOSE ancient 德谟克利特');
has(MC.ancient, '不可分割', 'MATTER_COMPOSE ancient 不可分割');
has(MC.modern, '分子（molecule）', 'MATTER_COMPOSE modern molecule');
has(MC.modern, '原子（atom）', 'MATTER_COMPOSE modern atom');
has(MC.size, '10⁻¹⁰ m', 'MATTER_COMPOSE size 10^-10');
has(MC.size, '百亿分之几米', 'MATTER_COMPOSE size 百亿分之几');
has(MC.tool, '电子显微镜', 'MATTER_COMPOSE tool 电子显微镜');
has(MC.keyPoint, '尺度锚点', 'MATTER_COMPOSE keyPoint 尺度锚点');

const DG = M.DIFFUSION_GAS;
has(DG.setup, '二氧化氮的密度比空气大', 'DIFFUSION_GAS setup 密度大');
has(DG.setup, '倒扣一个空瓶子', 'DIFFUSION_GAS setup 倒扣');
has(DG.setup, '抽掉玻璃板', 'DIFFUSION_GAS setup 抽板');
has(DG.result, '颜色变得均匀', 'DIFFUSION_GAS result 均匀');
has(DG.define, '不同的物质在互相接触时彼此进入对方的现象', 'DIFFUSION_GAS define 逐字');
has(DG.define, 'diffusion', 'DIFFUSION_GAS define 英文');
has(DG.keyPoint, '排除「重的往下沉」', 'DIFFUSION_GAS keyPoint 排除重力');

const DL = M.DIFFUSION_LIQUID;
has(DL.setup, '硫酸铜', 'DIFFUSION_LIQUID setup 硫酸铜');
has(DL.setup, '密度比水大', 'DIFFUSION_LIQUID setup 密度大');
has(DL.setup, '明显的界面', 'DIFFUSION_LIQUID setup 界面');
has(DL.result, '界面就逐渐变得模糊不清', 'DIFFUSION_LIQUID result 模糊');
has(DL.keyPoint, '10 日后', 'DIFFUSION_LIQUID keyPoint 10 日');
has(DL.keyPoint, '30 日后', 'DIFFUSION_LIQUID keyPoint 30 日');

const DS = M.DIFFUSION_SOLID;
has(DS.setup, '铅片和金片', 'DIFFUSION_SOLID setup 铅金');
has(DS.setup, '5 年后', 'DIFFUSION_SOLID setup 5 年');
has(DS.result, '1 mm', 'DIFFUSION_SOLID result 1 mm');
has(DS.keyPoint, '慢不等于不发生', 'DIFFUSION_SOLID keyPoint 慢不等于不发生');

const DD = M.DIFFUSION_DEMO;
has(DD.setup, '半杯热水', 'DIFFUSION_DEMO setup 热水');
has(DD.setup, '等量的冷水', 'DIFFUSION_DEMO setup 冷水');
has(DD.setup, '滴入一滴墨水', 'DIFFUSION_DEMO setup 墨水');
has(DD.question, '扩散的快慢与温度有什么关系', 'DIFFUSION_DEMO question 温度');
has(DD.result, '热水中墨水扩散得快', 'DIFFUSION_DEMO result 热水快');
has(DD.keyPoint, '只改温度', 'DIFFUSION_DEMO keyPoint 只改温度');

const TM = M.THERMAL_MOTION;
has(TM.statement, '一切物质的分子都在不停地做无规则的运动', 'THERMAL_MOTION statement 逐字');
has(TM.define, '分子的热运动', 'THERMAL_MOTION define 逐字');
has(TM.define, 'thermal motion', 'THERMAL_MOTION define 英文');
has(TM.relation, '分子运动越剧烈，物体的温度越高', 'THERMAL_MOTION relation 逐字');
has(TM.keyPoint, '一切物质', 'THERMAL_MOTION keyPoint 一切');
has(TM.keyPoint, '不停地', 'THERMAL_MOTION keyPoint 不停');
has(TM.keyPoint, '无规则', 'THERMAL_MOTION keyPoint 无规则');

const MA = M.MOLECULE_ATTRACT;
has(MA.setup, '削平、削干净', 'MOLECULE_ATTRACT setup 削平');
has(MA.setup, '20 kg', 'MOLECULE_ATTRACT setup 20 kg');
has(MA.result, '两个铅柱没有被重物拉开', 'MOLECULE_ATTRACT result');
has(MA.reason, '分子之间存在引力', 'MOLECULE_ATTRACT reason 引力');
has(MA.keyPoint, '15 N', 'MOLECULE_ATTRACT keyPoint 15 N');
has(MA.keyPoint, '200 N', 'MOLECULE_ATTRACT keyPoint 200 N');

const MF = M.MOLECULE_FORCE;
eq(MF.both, '分子之间既有引力又有斥力。', 'MOLECULE_FORCE both 逐字');
has(MF.compress, '作用力表现为斥力', 'MOLECULE_FORCE compress 斥力');
has(MF.stretch, '作用力表现为引力', 'MOLECULE_FORCE stretch 引力');
has(MF.far, '作用力就变得十分微弱', 'MOLECULE_FORCE far 微弱');
has(MF.keyPoint, '表现为', 'MOLECULE_FORCE keyPoint 表现为');

const SM = M.STATE_MOLECULE;
has(SM.solid, '分子间的距离小', 'STATE_MOLECULE solid 距离小');
has(SM.solid, '具有一定的体积和形状', 'STATE_MOLECULE solid 有形状');
has(SM.liquid, '比气体小很多，比固体略大', 'STATE_MOLECULE liquid 距离');
has(SM.liquid, '没有确定的形状', 'STATE_MOLECULE liquid 无形状');
has(SM.liquid, '具有流动性', 'STATE_MOLECULE liquid 流动性');
has(SM.gas, '距离就很远', 'STATE_MOLECULE gas 远');
has(SM.gas, '几乎没有作用力', 'STATE_MOLECULE gas 几乎无作用力');
has(SM.keyPoint, '13.2 练习 6', 'STATE_MOLECULE keyPoint 练习 6');

const MT = M.MOLECULAR_THEORY;
eq(MT.three.length, 3, 'MOLECULAR_THEORY three 3 条');
has(MT.three[0], '大量分子构成', 'MOLECULAR_THEORY 第一条');
has(MT.three[1], '不停地做热运动', 'MOLECULAR_THEORY 第二条');
has(MT.three[2], '引力和斥力', 'MOLECULAR_THEORY 第三条');
has(MT.keyPoint, '初步知识', 'MOLECULAR_THEORY keyPoint 初步');
has(MT.keyPoint, '边界', 'MOLECULAR_THEORY keyPoint 边界');

const LN = M.LIQUID_NITROGEN;
has(LN.phenomenon, '-196 ℃', 'LIQUID_NITROGEN phenomenon -196');
has(LN.phenomenon, '液氮', 'LIQUID_NITROGEN phenomenon 液氮');
has(LN.phenomenon, '变扁平', 'LIQUID_NITROGEN phenomenon 变扁');
has(LN.reason, '分子热运动急剧减弱', 'LIQUID_NITROGEN reason 减弱');
has(LN.reason, '空气变成了液体', 'LIQUID_NITROGEN reason 液化');
has(LN.reason, '体积大大减小', 'LIQUID_NITROGEN reason 体积减');
has(LN.keyPoint, '温度 → 热运动剧烈程度 → 能不能挣脱束缚 → 物态 → 体积', 'LIQUID_NITROGEN keyPoint 因果链');

// 13.2 六题
eq(M.S2_EXERCISES.length, 6, 'S2_EXERCISES 6 题');
M.S2_EXERCISES.forEach((e, i) => {
  eq(keysOf(e), 'no,question,answer,keyPoint', `S2_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S2_EXERCISES[${i}].no`);
  str(e.question, `S2_EXERCISES[${i}].question`);
  str(e.answer, `S2_EXERCISES[${i}].answer`);
  str(e.keyPoint, `S2_EXERCISES[${i}].keyPoint`);
});
has(M.S2_EXERCISES[0].answer, '10¹⁶', 'S2_EXERCISES[0] 10^16');
has(M.S2_EXERCISES[1].question, '有用', 'S2_EXERCISES[1] 有用');
has(M.S2_EXERCISES[2].question, '糖', 'S2_EXERCISES[2] 糖');
has(M.S2_EXERCISES[3].question, '玻璃板', 'S2_EXERCISES[3] 玻璃板');
has(M.S2_EXERCISES[4].question, '注射器', 'S2_EXERCISES[4] 注射器');
has(M.S2_EXERCISES[5].answer, '很大', 'S2_EXERCISES[5] 三态表格');

// ===== 板块 4 13.3 内能 =====
const IE = M.INTERNAL_ENERGY;
has(IE.define, '构成物体的所有分子', 'INTERNAL_ENERGY define 所有分子');
has(IE.define, '热运动的动能与分子势能的总和', 'INTERNAL_ENERGY define 总和');
has(IE.define, 'internal energy', 'INTERNAL_ENERGY define 英文');
has(IE.unit, '内能的单位也是焦耳', 'INTERNAL_ENERGY unit 焦耳');
has(IE.keyPoint, '所有', 'INTERNAL_ENERGY keyPoint 所有');
has(IE.keyPoint, '统计量', 'INTERNAL_ENERGY keyPoint 统计量');

const KP = M.KINETIC_POTENTIAL;
has(KP.kinetic, '运动的分子也同样具有动能', 'KINETIC_POTENTIAL kinetic 分子动能');
has(KP.kinetic, '温度越高，分子热运动的速度越大', 'KINETIC_POTENTIAL kinetic 温度');
has(KP.potential, '类似弹簧形变时的相互作用力', 'KINETIC_POTENTIAL potential 弹簧');
has(KP.potential, '分子势能', 'KINETIC_POTENTIAL potential 分子势能');
has(KP.keyPoint, '类比只是桥', 'KINETIC_POTENTIAL keyPoint 类比');

const IV = M.IE_VS_ME;
has(IV.mechanical, '飞在空中的足球', 'IE_VS_ME mechanical 足球');
has(IV.mechanical, '同时还具有内能', 'IE_VS_ME mechanical 同时');
has(IV.internal, '机械能与整个物体的机械运动情况有关', 'IE_VS_ME internal 机械能判据');
has(IV.internal, '内能与物体内部分子的热运动和分子之间的相互作用情况有关', 'IE_VS_ME internal 内能判据');
has(IV.difference, '不同于机械能的另一种形式的能', 'IE_VS_ME difference 逐字');
has(IV.keyPoint, '机械能可以为零，内能绝不为零', 'IE_VS_ME keyPoint 零');

const IA = M.IE_ALL_OBJECTS;
eq(IA.statement, '一切物体，不论温度高低，都具有内能。', 'IE_ALL_OBJECTS statement 逐字');
has(IA.hot, '炙热的铁水具有内能', 'IE_ALL_OBJECTS hot 铁水');
has(IA.cold, '冰冷的冰块', 'IE_ALL_OBJECTS cold 冰块');
has(IA.cold, '水分子仍然在做热运动', 'IE_ALL_OBJECTS cold 仍在运动');
has(IA.keyPoint, '不论温度高低', 'IE_ALL_OBJECTS keyPoint 重心');

const HTF = M.HEAT_TRANSFER;
has(HTF.process, '烧热的工件放到冷水中', 'HEAT_TRANSFER process 工件');
has(HTF.rule, '高温物体放出热量、内能减少', 'HEAT_TRANSFER rule 高温放热');
has(HTF.rule, '低温物体吸收热量、内能增加', 'HEAT_TRANSFER rule 低温吸热');
has(HTF.rule, '热传递可以改变物体的内能', 'HEAT_TRANSFER rule 结论');
eq(HTF.examples.length, 2, 'HEAT_TRANSFER examples 2 例');
has(HTF.examples[0], '热水袋取暖', 'HEAT_TRANSFER examples[0] 热水袋');
has(HTF.examples[1], '冷毛巾', 'HEAT_TRANSFER examples[1] 冷毛巾');
has(HTF.keyPoint, '从高温到低温', 'HEAT_TRANSFER keyPoint 方向');

const DW = M.DO_WORK;
has(DW.friction, '克服摩擦力做了功', 'DO_WORK friction 克服摩擦做功');
has(DW.question, '除了热传递', 'DO_WORK question 除了热传递');
eq(DW.examples.length, 4, 'DO_WORK examples 4 例');
has(DW.examples[0], '搓手', 'DO_WORK examples[0] 搓手');
has(DW.examples[1], '滑梯', 'DO_WORK examples[1] 滑梯');
has(DW.examples[2], '搅拌', 'DO_WORK examples[2] 搅拌');
has(DW.examples[3], '捶打', 'DO_WORK examples[3] 捶打');
has(DW.keyPoint, '机械能转化为内能', 'DO_WORK keyPoint 转化');

const WD = M.WORK_DEMO;
has(WD.exp1, '脱脂棉', 'WORK_DEMO exp1 脱脂棉');
has(WD.exp1, '活塞迅速压下去', 'WORK_DEMO exp1 迅速压');
has(WD.exp2, '瓶塞跳起', 'WORK_DEMO exp2 瓶塞跳起');
has(WD.result1, '压缩气体做功', 'WORK_DEMO result1 压缩做功');
has(WD.result1, '达到脱脂棉的燃点', 'WORK_DEMO result1 燃点');
has(WD.result2, '白雾', 'WORK_DEMO result2 白雾');
has(WD.result2, '气体膨胀对外做功', 'WORK_DEMO result2 对外做功');
has(WD.result2, '内能减少，温度降低', 'WORK_DEMO result2 内能减');
has(WD.keyPoint, '只记一个方向就会在判断题上翻车', 'WORK_DEMO keyPoint 两个方向');

const EF = M.IE_ENERGY_FLOW;
has(EF.in, '流入', 'IE_ENERGY_FLOW in 流入');
has(EF.in, '物体的内能增加', 'IE_ENERGY_FLOW in 增加');
has(EF.out, '释放内能', 'IE_ENERGY_FLOW out 释放');
has(EF.keyPoint, '入账通道', 'IE_ENERGY_FLOW keyPoint 入账');
has(EF.keyPoint, '出账通道', 'IE_ENERGY_FLOW keyPoint 出账');

// 13.3 四题
eq(M.S3_EXERCISES.length, 4, 'S3_EXERCISES 4 题');
M.S3_EXERCISES.forEach((e, i) => {
  eq(keysOf(e), 'no,question,answer,keyPoint', `S3_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S3_EXERCISES[${i}].no`);
  str(e.question, `S3_EXERCISES[${i}].question`);
  str(e.answer, `S3_EXERCISES[${i}].answer`);
  str(e.keyPoint, `S3_EXERCISES[${i}].keyPoint`);
});
has(M.S3_EXERCISES[0].question, '背包', 'S3_EXERCISES[0] 背包');
has(M.S3_EXERCISES[1].question, '机械能', 'S3_EXERCISES[1] 机械能');
has(M.S3_EXERCISES[2].question, '烤火', 'S3_EXERCISES[2] 烤火');
has(M.S3_EXERCISES[3].question, '图钉', 'S3_EXERCISES[3] 图钉');

// ===== 板块 5 复习与提高 =====
eq(M.REVIEW_EXERCISES.length, 6, 'REVIEW_EXERCISES 6 题');
M.REVIEW_EXERCISES.forEach((e, i) => {
  eq(keysOf(e), 'no,question,answer,keyPoint', `REVIEW_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `REVIEW_EXERCISES[${i}].no`);
  str(e.question, `REVIEW_EXERCISES[${i}].question`);
  str(e.answer, `REVIEW_EXERCISES[${i}].answer`);
  str(e.keyPoint, `REVIEW_EXERCISES[${i}].keyPoint`);
});
has(M.REVIEW_EXERCISES[0].answer, '4.2×10¹⁴', 'REVIEW_EXERCISES[0] 4.2e14 年');
has(M.REVIEW_EXERCISES[1].answer, '15 N', 'REVIEW_EXERCISES[1] 15 N');
has(M.REVIEW_EXERCISES[1].answer, '200 N', 'REVIEW_EXERCISES[1] 200 N');
has(M.REVIEW_EXERCISES[2].answer, '3.8×10³', 'REVIEW_EXERCISES[2] 3.8e3');
has(M.REVIEW_EXERCISES[3].answer, '50 ℃', 'REVIEW_EXERCISES[3] 50');
has(M.REVIEW_EXERCISES[4].answer, '1.4×10²¹', 'REVIEW_EXERCISES[4] 1.4e21');
has(M.REVIEW_EXERCISES[4].answer, '5.88×10²⁴', 'REVIEW_EXERCISES[4] 5.88e24');
has(M.REVIEW_EXERCISES[4].answer, '5.88×10⁴', 'REVIEW_EXERCISES[4] 5.88e4 倍');
has(M.REVIEW_EXERCISES[5].question, '天工开物', 'REVIEW_EXERCISES[5] 天工开物');

// ===== 板块 6 查询函数 =====
// --- layerOf 三层 + 空 ---
lf('比热容', '热量层', [['判据', 'Q = cm(t - t0)']]);
lf('温室效应', '热量层', [['边界', '不涉及内能总量']]);
lf('内能', '内能层', [['核心问题', '内能变没变']]);
lf('搓手', '内能层', [['判据', '两条路']]);
lf('分子', '微观层', [['核心问题', '分子在怎么动']]);
lf('液氮', '微观层', [['边界', '不做热量计算']]);
lfe('量子纠缠与超导磁悬浮', '没有匹配到本章三层中的任何一层');

// --- heatOf ---
q4('heatOf', '热量是过程量吗', null, [['依据', '过程量'], ['注意', '最常见的表述错误']]);
q4('heatOf', '热量的单位', null, [['依据', '焦耳'], ['依据', '符号 J']]);
q4('heatOf', '1 g 水升温 1 ℃ 吸收多少热', null, [['依据', '4.2 J']]);
q4('heatOf', '热量的定义', null, [['依据', '传递的热的多少']]);
qe('heatOf', '量子', '热量');

// --- heatFactorOf ---
q4('heatFactorOf', '烧开一壶水', null, [['依据', '半壶']]);
q4('heatFactorOf', '烧成温水', null, [['依据', '烧成温水']]);
q4('heatFactorOf', '物质种类不同', null, [['依据', '食用油']]);
q4('heatFactorOf', '生活经验', null, [['依据', '半壶']]);
qe('heatFactorOf', '量子', '质量');

// --- specificHeatDemoOf ---
q4('specificHeatDemoOf', '演示装置', null, [['依据', '电加热器']]);
q4('specificHeatDemoOf', '电加热器每秒放热', null, [['依据', '每秒']]);
q4('specificHeatDemoOf', '结果哪个吸热多', null, [['依据', '水']]);
qe('specificHeatDemoOf', '量子', '只比较水和食用油');

// --- specificHeatOf ---
q4('specificHeatOf', '比热容的符号', null, [['依据', 'c']]);
q4('specificHeatOf', '比热容的单位', null, [['依据', 'J/(kg·℃)']]);
q4('specificHeatOf', '1 kg 降低 1 ℃', null, [['依据', '1 kg']]);
q4('specificHeatOf', '比热容的属性', null, [['依据', '自身性质']]);
q4('specificHeatOf', '比热容的定义', null, [['依据', '乘积之比']]);
qe('specificHeatOf', '量子', '比热容');

// --- heatTableOf 12 物质 + 表 + 空 ---
q4v('heatTableOf', '水银', '水银');
q4v('heatTableOf', '冰', '冰');
q4v('heatTableOf', '煤油', '煤油');
q4v('heatTableOf', '酒精', '酒精');
q4v('heatTableOf', '色拉油', '色拉油');
q4v('heatTableOf', '沙子', '沙子');
q4v('heatTableOf', '干泥土', '干泥土');
q4v('heatTableOf', '铁', '铁、钢');
q4v('heatTableOf', '铜', '铜');
q4v('heatTableOf', '铝', '铝');
q4v('heatTableOf', '铅', '铅');
q4v('heatTableOf', '水', '水');
has(M.heatTableOf('水').依据, '4.2×10³', 'heatTableOf(水) 4.2');
has(M.heatTableOf('水').注意, '不带约字', 'heatTableOf(水) 注意无约');
has(M.heatTableOf('煤油').注意, '约字', 'heatTableOf(煤油) 注意有约');
q4('heatTableOf', '表里几种物质', null, [['依据', '12 种物质']]);
qe('heatTableOf', '量子', '12 种');

// --- heatCapacityUseOf ---
q4('heatCapacityUseOf', '生物体温', null, [['依据', '生物体内水']]);
q4('heatCapacityUseOf', '海边沙漠', null, [['依据', '沙子']]);
q4('heatCapacityUseOf', '水的比热容大', null, [['依据', '水的比热容较大']]);
q4('heatCapacityUseOf', '调节温度', null, [['依据', '比热容较大的物质温度变化较小']]);
qe('heatCapacityUseOf', '量子', '比热容');

// --- heatWarmingOf ---
q4('heatWarmingOf', '暖气好处', null, [['依据', '比热容大']]);
q4('heatWarmingOf', '还有哪些例子', null, [['依据', '汽车']]);
qe('heatWarmingOf', '量子', '暖气');

// --- heatSensorOf ---
q4('heatSensorOf', '器材有哪些', null, [['依据', '温度传感器']]);
q4('heatSensorOf', '步骤怎么做', null, [['依据', '开始记录'], ['要点', '温度—时间图像']]);
q4('heatSensorOf', '图像好处', null, [['依据', '曲线']]);
qe('heatSensorOf', '量子', '传感器');

// --- heatFormulaOf ---
q4('heatFormulaOf', 'Q放公式', null, [['依据', 't0 - t']]);
q4('heatFormulaOf', 't0 代表什么', null, [['依据', '初']]);
q4('heatFormulaOf', 'Q吸公式', null, [['依据', 't - t0']]);
qe('heatFormulaOf', '量子', 'Q吸');

// --- heatCalcOf ---
q4('heatCalcOf', '沙子吸收多少热', null, [['依据', '1.84×10⁴']]);
q4('heatCalcOf', '水的末温', null, [['依据', '2.2 ℃'], ['要点', '22.2']]);
q4('heatCalcOf', '答案是', null, [['依据', '1.84×10⁴ J']]);
qe('heatCalcOf', '量子', '想想议议');

// --- greenhouseOf ---
q4('greenhouseOf', '有什么危害', null, [['依据', '冰川']]);
q4('greenhouseOf', '过度原因', null, [['依据', '煤和石油']]);
q4('greenhouseOf', '适度必要', null, [['依据', '必要保证']]);
q4('greenhouseOf', '机制是什么', null, [['依据', '热辐射']]);
q4('greenhouseOf', '温室', null, [['依据', '二氧化碳']]);
qe('greenhouseOf', '量子', '温室效应');

// --- matterComposeOf ---
q4('matterComposeOf', '德谟克利特', null, [['依据', '原子']]);
q4('matterComposeOf', '分子的大小', null, [['依据', '10⁻¹⁰']]);
q4('matterComposeOf', '电子显微镜', null, [['依据', '电子显微镜']]);
q4('matterComposeOf', '物质由什么构成', null, [['依据', '分子']]);
qe('matterComposeOf', '量子', '分子');

// --- diffusionOf ---
q4('diffusionOf', '扩散的定义', null, [['依据', '彼此进入对方']]);
q4('diffusionOf', '气体二氧化氮', null, [['依据', '二氧化氮']]);
q4('diffusionOf', '液体硫酸铜', null, [['依据', '硫酸铜']]);
q4('diffusionOf', '固体铅片', null, [['依据', '铅片']]);
q4('diffusionOf', '扩散能发生在哪些状态', null, [['依据', '固']]);
q4('diffusionOf', '扩散', null, [['依据', '互相接触']]);
qe('diffusionOf', '量子', '扩散');

// --- diffusionDemoOf ---
q4('diffusionDemoOf', '墨水装置', null, [['依据', '热水']]);
q4('diffusionDemoOf', '哪个快', null, [['依据', '热水']]);
q4('diffusionDemoOf', '结论关系', null, [['依据', '温度']]);
qe('diffusionDemoOf', '量子', '墨水');

// --- thermalMotionOf ---
q4('thermalMotionOf', '热运动的定义', null, [['依据', '无规则']]);
q4('thermalMotionOf', '热运动与温度', null, [['依据', '温度']]);
q4('thermalMotionOf', '扩散是证据', null, [['依据', '扩散']]);
q4('thermalMotionOf', '一切物质的分子', null, [['依据', '一切']]);
q4('thermalMotionOf', '热运动', null, [['依据', '热运动']]);
qe('thermalMotionOf', '量子', '热运动');

// --- moleculeAttractOf ---
q4('moleculeAttractOf', '铅柱装置', null, [['依据', '铅柱']]);
q4('moleculeAttractOf', '为什么拉不开', null, [['依据', '引力']]);
q4('moleculeAttractOf', '是不是大气压', null, [['依据', '大气压']]);
qe('moleculeAttractOf', '量子', '铅柱');

// --- moleculeForceOf ---
q4('moleculeForceOf', '压缩时', null, [['依据', '斥力']]);
q4('moleculeForceOf', '拉伸时', null, [['依据', '引力']]);
q4('moleculeForceOf', '相距很远', null, [['依据', '微弱']]);
q4('moleculeForceOf', '既有引力又有斥力', null, [['依据', '既有引力又有斥力']]);
qe('moleculeForceOf', '量子', '并存情形');

// --- stateMoleculeOf ---
q4('stateMoleculeOf', '固态', null, [['依据', '距离小']]);
q4('stateMoleculeOf', '液态', null, [['依据', '流动性']]);
q4('stateMoleculeOf', '气态', null, [['依据', '容易被压缩']]);
q4('stateMoleculeOf', '三态区别', null, [['依据', '距离']]);
qe('stateMoleculeOf', '量子', '三态');

// --- molecularTheoryOf ---
q4('molecularTheoryOf', '分子动理论的三条', null, [['依据', '大量分子']]);
q4('molecularTheoryOf', '第一条构成', null, [['依据', '大量分子']]);
q4('molecularTheoryOf', '第二条热运动', null, [['依据', '热运动']]);
q4('molecularTheoryOf', '第三条引力', null, [['依据', '斥力']]);
q4('molecularTheoryOf', '边界范围', null, [['依据', '不含分子内部结构']]);
q4('molecularTheoryOf', '分子动理论', null, [['依据', '分子']]);
qe('molecularTheoryOf', '量子', '分子动理论');

// --- liquidNitrogenOf ---
q4('liquidNitrogenOf', '现象变扁', null, [['依据', '-196']]);
q4('liquidNitrogenOf', '为什么变扁', null, [['依据', '-196'], ['要点', '液化']]);
q4('liquidNitrogenOf', '说明什么', null, [['依据', '热运动']]);
q4('liquidNitrogenOf', '液氮', null, [['依据', '液氮']]);
qe('liquidNitrogenOf', '量子', '液氮');

// --- internalEnergyOf ---
q4('internalEnergyOf', '内能的单位', null, [['依据', '焦耳']]);
q4('internalEnergyOf', '内能的定义', null, [['依据', '总和']]);
q4('internalEnergyOf', '内能的组成', null, [['依据', '分子势能']]);
q4('internalEnergyOf', '统计单个分子', null, [['依据', '统计']]);
q4('internalEnergyOf', '内能', null, [['依据', '所有分子']]);
qe('internalEnergyOf', '量子', '内能');

// --- kineticPotentialOf ---
q4('kineticPotentialOf', '分子势能', null, [['依据', '弹簧']]);
q4('kineticPotentialOf', '分子动能', null, [['依据', '运动的分子']]);
q4('kineticPotentialOf', '类比根据', null, [['依据', '分子势能对应形变']]);
qe('kineticPotentialOf', '量子', '分子');

// --- ieVsMeOf ---
q4('ieVsMeOf', '机械能区别', null, [['依据', '机械能']]);
q4('ieVsMeOf', '同时具有', null, [['依据', '同时']]);
q4('ieVsMeOf', '怎么判断', null, [['依据', '机械能看整个物体']]);
qe('ieVsMeOf', '量子', '内能');

// --- ieAllOf ---
q4('ieAllOf', '冰块', null, [['依据', '冰块']]);
q4('ieAllOf', '铁水', null, [['依据', '铁水']]);
q4('ieAllOf', '一切物体', null, [['依据', '一切物体']]);
qe('ieAllOf', '量子', '内能');

// --- heatTransferOf ---
q4('heatTransferOf', '热传递的方向', null, [['依据', '从高温物体到低温物体']]);
q4('heatTransferOf', '热水袋例子', null, [['依据', '热水袋']]);
q4('heatTransferOf', '内能怎么变', null, [['依据', '内能']]);
q4('heatTransferOf', '工件冷水', null, [['依据', '工件']]);
q4('heatTransferOf', '热传递', null, [['依据', '高温物体传到低温物体']]);
qe('heatTransferOf', '量子', '热传递');

// --- doWorkOf ---
q4('doWorkOf', '搓手摩擦', null, [['依据', '克服摩擦力做了功'], ['要点', '搓手']]);
q4('doWorkOf', '搅拌捶打', null, [['依据', '搅拌']]);
q4('doWorkOf', '能量从哪来', null, [['依据', '摩擦可以产生热'], ['要点', '机械能']]);
qe('doWorkOf', '量子', '做功');
qe('doWorkOf', '摩擦力', '做功');

// --- workDemoOf ---
q4('workDemoOf', '脱脂棉甲', null, [['依据', '脱脂棉']]);
q4('workDemoOf', '瓶塞乙', null, [['依据', '瓶塞']]);
q4('workDemoOf', '方向合起来', null, [['依据', '做功']]);
qe('workDemoOf', '量子', '只讲这两组实验');

// --- energyFlowOf ---
q4('energyFlowOf', '流入增加', null, [['依据', '流入']]);
q4('energyFlowOf', '释放减少', null, [['依据', '释放']]);
q4('energyFlowOf', '怎么判断增减', null, [['依据', '能量的进与出']]);
qe('energyFlowOf', '量子', '内能');

// --- scientistOf ---
q4('scientistOf', '德谟克利特', null, [['依据', '原子']]);
q4('scientistOf', '焦耳', null, [['依据', '焦耳']]);
qe('scientistOf', '量子', '本章');

// --- exerciseOf ---
q4('exerciseOf', '13.1', null, [['依据', '6 题']]);
q4('exerciseOf', '13.2', null, [['依据', '6 题']]);
q4('exerciseOf', '13.3', null, [['依据', '4 题']]);
q4('exerciseOf', '复习', null, [['依据', '6 题']]);
q4('exerciseOf', '全部', null, [['依据', '22 题']]);
qe('exerciseOf', '量子', '22 题');
eq(M.exerciseOf('13.1').对象, '13.1 练习与应用', 'exerciseOf(13.1) 对象');
eq(M.exerciseOf('13.2').对象, '13.2 练习与应用', 'exerciseOf(13.2) 对象');
eq(M.exerciseOf('13.3').对象, '13.3 练习与应用', 'exerciseOf(13.3) 对象');
eq(M.exerciseOf('复习').对象, '复习与提高', 'exerciseOf(复习) 对象');
eq(M.exerciseOf('全部').对象, '本章全部习题', 'exerciseOf(全部) 对象');

// --- termOf 全量正查 ---
eq(M.TERM_LIST.length, 20, 'TERM_LIST 20 条');
for (const t of M.TERM_LIST) {
  const r = M.termOf(t.术语);
  eq(keysOf(r), TK, `termOf(${t.术语}) 四字段`);
  if (r) {
    eq(r.术语, t.术语, `termOf(${t.术语}) 术语`);
    eq(r.定义, t.定义, `termOf(${t.术语}) 定义`);
    nonEmpty(r.要点, `termOf(${t.术语}) 要点`);
    nonEmpty(r.注意, `termOf(${t.术语}) 注意`);
  }
}
ok(M.termOf('量子') === null, 'termOf(量子) 返回 null');
ok(M.termOf('') === null, 'termOf(空) 返回 null');
ok(M.termOf(null) === null, 'termOf(null) 返回 null');
eq(M.termOf('比热容').术语, '比热容', 'termOf(比热容) 精确');
has(M.termOf('焦耳').定义, '符号 J', 'termOf(焦耳) 符号');

// --- numberOf 全量正反查 ---
eq(M.NUM_LIST.length, 56, 'NUM_LIST 56 条');
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  eq(keysOf(r), NMK, `numberOf(${n.对象}) 四字段`);
  if (r) {
    eq(r.对象, n.对象, `numberOf(${n.对象}) 对象`);
    eq(r.数值, n.数值, `numberOf(${n.对象}) 数值`);
    nonEmpty(r.含义, `numberOf(${n.对象}) 含义`);
    nonEmpty(r.注意, `numberOf(${n.对象}) 注意`);
  }
}
ok(M.numberOf('量子') === null, 'numberOf(量子) 返回 null');
ok(M.numberOf('') === null, 'numberOf(空) 返回 null');
eq(M.numberOf('水的比热容').数值, '4.2×10³ J/(kg·℃)', 'numberOf(水的比热容) 4.2');
has(M.numberOf('铅柱').对象, '铅柱', 'numberOf(铅柱) 模糊');
eq(M.numberOf('约 1.4×10²¹ kg').对象, '海水的总质量', 'numberOf(1.4e21) 反查');
has(M.numberOf('5.88×10⁴ 倍').对象, '倍数', 'numberOf(5.88e4) 反查');

// --- trapOf ---
eq(M.TRAPS.length, 100, 'TRAPS 100 条');
ok(M.trapOf('量子') === null, 'trapOf(量子) 返回 null');
ok(M.trapOf('') === null, 'trapOf(空) 返回 null');
ok(M.trapOf(null) === null, 'trapOf(null) 返回 null');
eq(M.trapOf(M.TRAPS[0].q).q, M.TRAPS[0].q, 'trapOf(第一条题干) 精确');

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
eq(M.TRAPS_HEAT.length, 34, 'TRAPS_HEAT 34 条');
eq(M.TRAPS_MICRO.length, 33, 'TRAPS_MICRO 33 条');
eq(M.TRAPS_IE.length, 33, 'TRAPS_IE 33 条');
eq(M.TRAPS_HEAT.filter((t) => t.ok).length, 24, 'TRAPS_HEAT 对 24');
eq(M.TRAPS_HEAT.filter((t) => !t.ok).length, 10, 'TRAPS_HEAT 错 10');
eq(M.TRAPS_MICRO.filter((t) => t.ok).length, 23, 'TRAPS_MICRO 对 23');
eq(M.TRAPS_MICRO.filter((t) => !t.ok).length, 10, 'TRAPS_MICRO 错 10');
eq(M.TRAPS_IE.filter((t) => t.ok).length, 23, 'TRAPS_IE 对 23');
eq(M.TRAPS_IE.filter((t) => !t.ok).length, 10, 'TRAPS_IE 错 10');
eq(M.TRAPS.filter((t) => t.ok).length, 70, 'TRAPS 总对 70');
eq(M.TRAPS.filter((t) => !t.ok).length, 30, 'TRAPS 总错 30');
eq(M.TRAPS.length, M.TRAPS_HEAT.length + M.TRAPS_MICRO.length + M.TRAPS_IE.length, 'TRAPS 为三组之和');

// ===== 板块 8 汇总 =====
console.log(`${pass} / ${pass + fails.length} 通过`);
if (fails.length) {
  console.log('--- 失败明细 ---');
  fails.slice(0, 40).forEach((f) => console.log('  ' + f));
  console.log(`共 ${fails.length} 条失败`);
  process.exit(1);
}
console.log('全部通过 ✔');
