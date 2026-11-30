import * as M from './chem_x3_u3.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');
const keysOf = (x) => Object.keys(x).join(',');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const CAK = '对象,依据,步骤,注意';
const CAE = '对象,依据,步骤,注意,说明';
const TK = '术语,定义,要点,注意';
const TE = '术语,定义,要点,注意,说明';
const NMK = '对象,数值,含义,注意';
const NME = '对象,数值,含义,注意,说明';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

/* ===== 1. 元信息 ===== */

obj(M.UNIT_OPENING, 'UNIT_OPENING 是对象');
eq(keysOf(M.UNIT_OPENING), '章,引言,caveat', 'UNIT_OPENING 键序列');
eq(M.UNIT_OPENING.章, '第三章 烃的衍生物', 'UNIT_OPENING.章');
arr(M.UNIT_OPENING.引言, 'UNIT_OPENING.引言 是非空数组');
eq(M.UNIT_OPENING.引言.length, 5, 'UNIT_OPENING.引言 共 5 句');
has(M.UNIT_OPENING.引言[0], '官能团', 'UNIT_OPENING.引言[0] 记官能团');
has(M.UNIT_OPENING.引言[0], '卤代烃', 'UNIT_OPENING.引言[0] 记卤代烃');
has(M.UNIT_OPENING.引言[1], '烃的衍生物', 'UNIT_OPENING.引言[1] 记烃的衍生物');
has(M.UNIT_OPENING.引言[2], '主要由其分子中的官能团决定', 'UNIT_OPENING.引言[2] 记决定关系');
has(M.UNIT_OPENING.引言[3], '有机合成', 'UNIT_OPENING.引言[3] 记有机合成');
has(M.UNIT_OPENING.引言[4], '创造新物质', 'UNIT_OPENING.引言[4] 记意义');
str(M.UNIT_OPENING.caveat, 'UNIT_OPENING.caveat');
has(M.UNIT_OPENING.caveat, 'halohydrocarbon', 'UNIT_OPENING.caveat 记英文词条');

obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
eq(M.UNIT_SKELETON.对象, '本章三层划分', 'UNIT_SKELETON.对象');
arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是非空数组');
eq(M.UNIT_SKELETON.layers.length, 3, 'UNIT_SKELETON.layers 共 3 层');
eq(M.UNIT_SKELETON.layers[0].层, '取代层', 'UNIT_SKELETON.layers[0].层');
eq(M.UNIT_SKELETON.layers[1].层, '羰基层', 'UNIT_SKELETON.layers[1].层');
eq(M.UNIT_SKELETON.layers[2].层, '路线层', 'UNIT_SKELETON.layers[2].层');
has(M.UNIT_SKELETON.layers[0].节, '第一节', 'UNIT_SKELETON.layers[0].节 记第一节');
has(M.UNIT_SKELETON.layers[1].节, '第三节', 'UNIT_SKELETON.layers[1].节 记第三节');
has(M.UNIT_SKELETON.layers[2].节, '第五节', 'UNIT_SKELETON.layers[2].节 记第五节');
has(M.UNIT_SKELETON.caveat, '层名为事实层自拟', 'UNIT_SKELETON.caveat 记层名自拟');

obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
eq(keysOf(M.CONCEPT_MAP), '对象,第一节,第二节,第三节,第四节,第五节,主线,caveat', 'CONCEPT_MAP 键序列');
eq(M.CONCEPT_MAP.对象, '本章概念地图', 'CONCEPT_MAP.对象');
has(M.CONCEPT_MAP.第一节, 'C—X', 'CONCEPT_MAP.第一节 记 C—X');
has(M.CONCEPT_MAP.第二节, '酚羟基', 'CONCEPT_MAP.第二节 记酚羟基');
has(M.CONCEPT_MAP.第三节, '醛基', 'CONCEPT_MAP.第三节 记醛基');
has(M.CONCEPT_MAP.第四节, '羧基', 'CONCEPT_MAP.第四节 记羧基');
has(M.CONCEPT_MAP.第五节, '逆合成分析', 'CONCEPT_MAP.第五节 记逆合成分析');
has(M.CONCEPT_MAP.主线, '官能团决定性质', 'CONCEPT_MAP.主线 记主线');
has(M.CONCEPT_MAP.caveat, '事实层自拟', 'CONCEPT_MAP.caveat 记自拟');

/* ===== 2. 取代层·卤代烃 ===== */

obj(M.HALO_CATEGORY, 'HALO_CATEGORY 是对象');
eq(keysOf(M.HALO_CATEGORY), '对象,定义,分类,命名,实例,caveat', 'HALO_CATEGORY 键序列');
eq(M.HALO_CATEGORY.对象, '卤代烃的分类与命名', 'HALO_CATEGORY.对象');
has(M.HALO_CATEGORY.定义, 'R—X', 'HALO_CATEGORY.定义 记 R—X');
has(M.HALO_CATEGORY.分类, '氟代烃', 'HALO_CATEGORY.分类 记氟代烃');
has(M.HALO_CATEGORY.分类, '单卤代烃', 'HALO_CATEGORY.分类 记单卤代烃');
has(M.HALO_CATEGORY.命名, '系统命名法', 'HALO_CATEGORY.命名 记系统命名法');
has(M.HALO_CATEGORY.实例, '溴苯', 'HALO_CATEGORY.实例 记溴苯');
has(M.HALO_CATEGORY.caveat, 'OCR', 'HALO_CATEGORY.caveat 记 OCR 错位');

obj(M.HALO_PHYSICAL, 'HALO_PHYSICAL 是对象');
eq(keysOf(M.HALO_PHYSICAL), '对象,状态,溶解性,密度沸点,caveat', 'HALO_PHYSICAL 键序列');
eq(M.HALO_PHYSICAL.对象, '卤代烃的物理性质', 'HALO_PHYSICAL.对象');
has(M.HALO_PHYSICAL.状态, '液体或固体', 'HALO_PHYSICAL.状态 记液体或固体');
has(M.HALO_PHYSICAL.溶解性, '不溶于水', 'HALO_PHYSICAL.溶解性 记不溶于水');
has(M.HALO_PHYSICAL.密度沸点, '高于相应的烃', 'HALO_PHYSICAL.密度沸点 记高于相应的烃');
has(M.HALO_PHYSICAL.密度沸点, '减小', 'HALO_PHYSICAL.密度沸点 记密度减小');
has(M.HALO_PHYSICAL.密度沸点, '升高', 'HALO_PHYSICAL.密度沸点 记沸点升高');
str(M.HALO_PHYSICAL.caveat, 'HALO_PHYSICAL.caveat');

obj(M.TABLE_3_1, 'TABLE_3_1 是对象');
eq(keysOf(M.TABLE_3_1), '对象,表名,数据,递变,caveat', 'TABLE_3_1 键序列');
eq(M.TABLE_3_1.对象, '几种氯代烃的密度和沸点', 'TABLE_3_1.对象');
has(M.TABLE_3_1.表名, '表 3-1', 'TABLE_3_1.表名 记表号');
arr(M.TABLE_3_1.数据, 'TABLE_3_1.数据 是非空数组');
eq(M.TABLE_3_1.数据.length, 5, 'TABLE_3_1.数据 共 5 项');
has(M.TABLE_3_1.数据[0], '0.916', 'TABLE_3_1.数据[0] 记 0.916');
has(M.TABLE_3_1.数据[1], '0.898', 'TABLE_3_1.数据[1] 记 0.898');
has(M.TABLE_3_1.数据[2], '0.890', 'TABLE_3_1.数据[2] 记 0.890');
has(M.TABLE_3_1.数据[3], '0.886', 'TABLE_3_1.数据[3] 记 0.886');
has(M.TABLE_3_1.数据[4], '0.882', 'TABLE_3_1.数据[4] 记 0.882');
has(M.TABLE_3_1.递变, '依次减小', 'TABLE_3_1.递变 记依次减小');
has(M.TABLE_3_1.caveat, '沸点一列数值在 OCR 中丢失', 'TABLE_3_1.caveat 记沸点列丢失');
has(M.TABLE_3_1.caveat, '一氯甲烷', 'TABLE_3_1.caveat 记一氯甲烷无密度');

obj(M.BROMOETHANE, 'BROMOETHANE 是对象');
eq(keysOf(M.BROMOETHANE), '对象,分子式,结构简式,物理,谱图,caveat', 'BROMOETHANE 键序列');
eq(M.BROMOETHANE.对象, '溴乙烷', 'BROMOETHANE.对象');
eq(M.BROMOETHANE.分子式, 'C2H5Br', 'BROMOETHANE.分子式');
eq(M.BROMOETHANE.结构简式, 'CH3CH2Br', 'BROMOETHANE.结构简式');
has(M.BROMOETHANE.物理, '38.4', 'BROMOETHANE.物理 记 38.4 ℃');
has(M.BROMOETHANE.物理, '密度比水的大', 'BROMOETHANE.物理 记密度比水大');
has(M.BROMOETHANE.谱图, '核磁共振氢谱', 'BROMOETHANE.谱图 记核磁共振氢谱');
str(M.BROMOETHANE.caveat, 'BROMOETHANE.caveat');

obj(M.HALO_SUBSTITUTE, 'HALO_SUBSTITUTE 是对象');
eq(keysOf(M.HALO_SUBSTITUTE), '对象,实验,现象,反应,原理,caveat', 'HALO_SUBSTITUTE 键序列');
eq(M.HALO_SUBSTITUTE.对象, '卤代烃的取代反应（水解反应）', 'HALO_SUBSTITUTE.对象');
has(M.HALO_SUBSTITUTE.实验, '10~15 滴溴乙烷', 'HALO_SUBSTITUTE.实验 记溴乙烷用量');
has(M.HALO_SUBSTITUTE.实验, '稀硝酸', 'HALO_SUBSTITUTE.实验 记稀硝酸');
has(M.HALO_SUBSTITUTE.现象, '浅黄色沉淀', 'HALO_SUBSTITUTE.现象 记浅黄色沉淀');
has(M.HALO_SUBSTITUTE.现象, 'AgBr', 'HALO_SUBSTITUTE.现象 记 AgBr');
has(M.HALO_SUBSTITUTE.反应, '水解反应', 'HALO_SUBSTITUTE.反应 记水解反应');
has(M.HALO_SUBSTITUTE.原理, 'δ+', 'HALO_SUBSTITUTE.原理 记 δ+');
has(M.HALO_SUBSTITUTE.原理, '电负性', 'HALO_SUBSTITUTE.原理 记电负性');
has(M.HALO_SUBSTITUTE.caveat, '照录教材用词', 'HALO_SUBSTITUTE.caveat 记照录用词');

obj(M.HALO_ELIMINATE, 'HALO_ELIMINATE 是对象');
eq(keysOf(M.HALO_ELIMINATE), '对象,反应,定义,caveat', 'HALO_ELIMINATE 键序列');
eq(M.HALO_ELIMINATE.对象, '卤代烃的消去反应', 'HALO_ELIMINATE.对象');
has(M.HALO_ELIMINATE.反应, '乙醇溶液共热', 'HALO_ELIMINATE.反应 记乙醇溶液共热');
has(M.HALO_ELIMINATE.反应, 'HBr', 'HALO_ELIMINATE.反应 记脱去 HBr');
has(M.HALO_ELIMINATE.定义, '不饱和键', 'HALO_ELIMINATE.定义 记不饱和键');
has(M.HALO_ELIMINATE.定义, '消除反应', 'HALO_ELIMINATE.定义 记消除反应');
has(M.HALO_ELIMINATE.caveat, 'elimination reaction', 'HALO_ELIMINATE.caveat 记英文');

obj(M.HALO_THINK, 'HALO_THINK 是对象');
eq(keysOf(M.HALO_THINK), '对象,items,caveat', 'HALO_THINK 键序列');
eq(M.HALO_THINK.对象, '1-溴丁烷的化学性质（思考与讨论）', 'HALO_THINK.对象');
arr(M.HALO_THINK.items, 'HALO_THINK.items 是非空数组');
eq(M.HALO_THINK.items.length, 5, 'HALO_THINK.items 共 5 条');
eq(M.HALO_THINK.items[0].序号, 1, 'HALO_THINK.items[0].序号');
has(M.HALO_THINK.items[0].题干, '取代反应和消去反应', 'HALO_THINK.items[0] 记取代与消去');
has(M.HALO_THINK.items[2].题干, '2.0 g NaOH', 'HALO_THINK.items[2] 记 NaOH 用量');
has(M.HALO_THINK.items[2].题干, '15 mL 无水乙醇', 'HALO_THINK.items[2] 记无水乙醇用量');
has(M.HALO_THINK.items[2].题干, '5 mL 1-溴丁烷', 'HALO_THINK.items[2] 记 1-溴丁烷用量');
has(M.HALO_THINK.caveat, '表格内容在 OCR 中为空', 'HALO_THINK.caveat 记表格为空');

obj(M.HALO_ALKENE, 'HALO_ALKENE 是对象');
eq(keysOf(M.HALO_ALKENE), '对象,通性,实例,应用,caveat', 'HALO_ALKENE 键序列');
eq(M.HALO_ALKENE.对象, '卤代烯烃的加成与加成聚合', 'HALO_ALKENE.对象');
has(M.HALO_ALKENE.通性, '加成聚合', 'HALO_ALKENE.通性 记加成聚合');
has(M.HALO_ALKENE.实例, '聚氯乙烯', 'HALO_ALKENE.实例 记聚氯乙烯');
has(M.HALO_ALKENE.实例, '聚四氟乙烯', 'HALO_ALKENE.实例 记聚四氟乙烯');
has(M.HALO_ALKENE.应用, '高分子材料', 'HALO_ALKENE.应用 记高分子材料');
has(M.HALO_ALKENE.caveat, '方括号', 'HALO_ALKENE.caveat 记方括号还原');

obj(M.OZONE, 'OZONE 是对象');
eq(keysOf(M.OZONE), '对象,用途,特性,破坏,保护,背景,caveat', 'OZONE 键序列');
eq(M.OZONE.对象, '臭氧层的保护（科学·技术·社会）', 'OZONE.对象');
has(M.OZONE.用途, '灭火剂', 'OZONE.用途 记灭火剂');
has(M.OZONE.特性, '氟利昂', 'OZONE.特性 记氟利昂');
has(M.OZONE.特性, '化学性质稳定', 'OZONE.特性 记化学性质稳定');
has(M.OZONE.破坏, 'CCl3F', 'OZONE.破坏 记 CCl3F');
has(M.OZONE.破坏, '氯原子自由基', 'OZONE.破坏 记氯原子自由基');
has(M.OZONE.保护, '1987', 'OZONE.保护 记 1987');
has(M.OZONE.保护, '1989 年 1 月 1 日', 'OZONE.保护 记 1989-01-01');
has(M.OZONE.保护, '1991 年 6 月', 'OZONE.保护 记 1991-06');
has(M.OZONE.背景, '1995', 'OZONE.背景 记 1995');
has(M.OZONE.caveat, '双栏', 'OZONE.caveat 记双栏交错');

obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
arr(M.SECTION1_EXERCISES.items, 'SECTION1_EXERCISES.items 是非空数组');
eq(M.SECTION1_EXERCISES.items.length, 9, 'SECTION1_EXERCISES.items 共 9 题');
eq(M.SECTION1_EXERCISES.items[0].题号, 1, 'SECTION1_EXERCISES.items[0].题号');
has(M.SECTION1_EXERCISES.items[0].题干, '不正确的是', 'SECTION1_EXERCISES.items[0] 记不正确');
has(M.SECTION1_EXERCISES.items[0].选项, '不属于烃', 'SECTION1_EXERCISES.items[0] 选项记不属于烃');
has(M.SECTION1_EXERCISES.caveat, '结构式缺', 'SECTION1_EXERCISES.caveat 记结构式缺');
has(M.SECTION1_EXERCISES.caveat, '500~550 ℃', 'SECTION1_EXERCISES.caveat 记温度条件');

/* ===== 3. 取代层·醇 ===== */

obj(M.ALCOHOL_CATEGORY, 'ALCOHOL_CATEGORY 是对象');
eq(keysOf(M.ALCOHOL_CATEGORY), '对象,醇,酚,一元醇,多元醇,实例,caveat', 'ALCOHOL_CATEGORY 键序列');
eq(M.ALCOHOL_CATEGORY.对象, '醇与酚的定义及醇的分类', 'ALCOHOL_CATEGORY.对象');
has(M.ALCOHOL_CATEGORY.醇, '饱和碳原子', 'ALCOHOL_CATEGORY.醇 记饱和碳原子');
has(M.ALCOHOL_CATEGORY.酚, '苯环直接相连', 'ALCOHOL_CATEGORY.酚 记苯环直接相连');
has(M.ALCOHOL_CATEGORY.一元醇, 'CnH2n+1OH', 'ALCOHOL_CATEGORY.一元醇 记通式');
has(M.ALCOHOL_CATEGORY.多元醇, '丙三醇', 'ALCOHOL_CATEGORY.多元醇 记丙三醇');
has(M.ALCOHOL_CATEGORY.实例, '2-丙醇', 'ALCOHOL_CATEGORY.实例 记 2-丙醇');
has(M.ALCOHOL_CATEGORY.caveat, '英文词条', 'ALCOHOL_CATEGORY.caveat 记英文词条碎片');

obj(M.ALCOHOL_PHYSICAL, 'ALCOHOL_PHYSICAL 是对象');
eq(keysOf(M.ALCOHOL_PHYSICAL), '对象,甲醇,乙二醇丙三醇,递变,caveat', 'ALCOHOL_PHYSICAL 键序列');
eq(M.ALCOHOL_PHYSICAL.对象, '醇的物理性质', 'ALCOHOL_PHYSICAL.对象');
has(M.ALCOHOL_PHYSICAL.甲醇, '65 ℃', 'ALCOHOL_PHYSICAL.甲醇 记 65 ℃');
has(M.ALCOHOL_PHYSICAL.甲醇, '损伤视神经', 'ALCOHOL_PHYSICAL.甲醇 记损伤视神经');
has(M.ALCOHOL_PHYSICAL.乙二醇丙三醇, '汽车防冻液', 'ALCOHOL_PHYSICAL.乙二醇丙三醇 记防冻液');
has(M.ALCOHOL_PHYSICAL.乙二醇丙三醇, '化妆品', 'ALCOHOL_PHYSICAL.乙二醇丙三醇 记化妆品');
has(M.ALCOHOL_PHYSICAL.递变, '降低', 'ALCOHOL_PHYSICAL.递变 记溶解度降低');
has(M.ALCOHOL_PHYSICAL.递变, '升高', 'ALCOHOL_PHYSICAL.递变 记沸点升高');
has(M.ALCOHOL_PHYSICAL.caveat, '全部丢失', 'ALCOHOL_PHYSICAL.caveat 记表 3-2 数值丢失');

obj(M.TABLE_3_3, 'TABLE_3_3 是对象');
eq(keysOf(M.TABLE_3_3), '对象,表名,数据,结论,原因,caveat', 'TABLE_3_3 键序列');
eq(M.TABLE_3_3.对象, '相对分子质量相近的醇与烷烃的沸点', 'TABLE_3_3.对象');
has(M.TABLE_3_3.表名, '表 3-3', 'TABLE_3_3.表名 记表号');
arr(M.TABLE_3_3.数据, 'TABLE_3_3.数据 是非空数组');
eq(M.TABLE_3_3.数据.length, 4, 'TABLE_3_3.数据 共 4 项');
has(M.TABLE_3_3.数据[0], 'CH3OH', 'TABLE_3_3.数据[0] 记 CH3OH');
has(M.TABLE_3_3.数据[3], '-0.5', 'TABLE_3_3.数据[3] 记 -0.5');
has(M.TABLE_3_3.结论, '远远高于', 'TABLE_3_3.结论 记远远高于');
has(M.TABLE_3_3.原因, '氢键', 'TABLE_3_3.原因 记氢键');
has(M.TABLE_3_3.caveat, '其余数值丢失', 'TABLE_3_3.caveat 记数值丢失');

obj(M.ALCOHOL_SUBSTITUTE, 'ALCOHOL_SUBSTITUTE 是对象');
eq(keysOf(M.ALCOHOL_SUBSTITUTE), '对象,原理,反应,caveat', 'ALCOHOL_SUBSTITUTE 键序列');
eq(M.ALCOHOL_SUBSTITUTE.对象, '醇的取代反应', 'ALCOHOL_SUBSTITUTE.对象');
has(M.ALCOHOL_SUBSTITUTE.原理, 'O—H', 'ALCOHOL_SUBSTITUTE.原理 记 O—H');
has(M.ALCOHOL_SUBSTITUTE.原理, 'C—O', 'ALCOHOL_SUBSTITUTE.原理 记 C—O');
has(M.ALCOHOL_SUBSTITUTE.反应, '氢卤酸', 'ALCOHOL_SUBSTITUTE.反应 记氢卤酸');
has(M.ALCOHOL_SUBSTITUTE.反应, '浓氢溴酸', 'ALCOHOL_SUBSTITUTE.反应 记浓氢溴酸');
has(M.ALCOHOL_SUBSTITUTE.caveat, '回顾必修内容', 'ALCOHOL_SUBSTITUTE.caveat 记回顾必修');

obj(M.ALCOHOL_ELIMINATE, 'ALCOHOL_ELIMINATE 是对象');
eq(keysOf(M.ALCOHOL_ELIMINATE), '对象,实验,乙烯,乙醚,乙醚性质,醚定义,caveat', 'ALCOHOL_ELIMINATE 键序列');
eq(M.ALCOHOL_ELIMINATE.对象, '醇的消去反应与醚', 'ALCOHOL_ELIMINATE.对象');
has(M.ALCOHOL_ELIMINATE.实验, '1∶3', 'ALCOHOL_ELIMINATE.实验 记体积比 1∶3');
has(M.ALCOHOL_ELIMINATE.实验, '20 mL', 'ALCOHOL_ELIMINATE.实验 记 20 mL');
has(M.ALCOHOL_ELIMINATE.实验, '碎瓷片', 'ALCOHOL_ELIMINATE.实验 记碎瓷片');
has(M.ALCOHOL_ELIMINATE.乙烯, '170 ℃', 'ALCOHOL_ELIMINATE.乙烯 记 170 ℃');
has(M.ALCOHOL_ELIMINATE.乙醚, '140 ℃', 'ALCOHOL_ELIMINATE.乙醚 记 140 ℃');
has(M.ALCOHOL_ELIMINATE.乙醚性质, '34.5 ℃', 'ALCOHOL_ELIMINATE.乙醚性质 记 34.5 ℃');
has(M.ALCOHOL_ELIMINATE.乙醚性质, '麻醉作用', 'ALCOHOL_ELIMINATE.乙醚性质 记麻醉作用');
has(M.ALCOHOL_ELIMINATE.醚定义, 'R—O—R′', 'ALCOHOL_ELIMINATE.醚定义 记 R—O—R′');
has(M.ALCOHOL_ELIMINATE.caveat, '先除杂后检验', 'ALCOHOL_ELIMINATE.caveat 记除杂顺序');

obj(M.ALCOHOL_OXIDIZE, 'ALCOHOL_OXIDIZE 是对象');
eq(keysOf(M.ALCOHOL_OXIDIZE), '对象,实验,两阶段,催化氧化,定义,还原,caveat', 'ALCOHOL_OXIDIZE 键序列');
eq(M.ALCOHOL_OXIDIZE.对象, '醇的氧化反应', 'ALCOHOL_OXIDIZE.对象');
has(M.ALCOHOL_OXIDIZE.实验, '酸性重铬酸钾', 'ALCOHOL_OXIDIZE.实验 记酸性重铬酸钾');
has(M.ALCOHOL_OXIDIZE.两阶段, 'CH3CHO', 'ALCOHOL_OXIDIZE.两阶段 记 CH3CHO');
has(M.ALCOHOL_OXIDIZE.两阶段, 'CH3COOH', 'ALCOHOL_OXIDIZE.两阶段 记 CH3COOH');
has(M.ALCOHOL_OXIDIZE.催化氧化, '铜或银', 'ALCOHOL_OXIDIZE.催化氧化 记铜或银');
has(M.ALCOHOL_OXIDIZE.定义, '失去氢原子或加入氧原子', 'ALCOHOL_OXIDIZE.定义 记失氢得氧');
has(M.ALCOHOL_OXIDIZE.还原, '加入氢原子或失去氧原子', 'ALCOHOL_OXIDIZE.还原 记得氢失氧');
has(M.ALCOHOL_OXIDIZE.caveat, 'K2Cr2O7', 'ALCOHOL_OXIDIZE.caveat 记 K2Cr2O7');

/* ===== 4. 取代层·酚 ===== */

obj(M.PHENOL_PHYSICAL, 'PHENOL_PHYSICAL 是对象');
eq(keysOf(M.PHENOL_PHYSICAL), '对象,分子式,结构,状态,气味熔点,溶解性,安全,caveat', 'PHENOL_PHYSICAL 键序列');
eq(M.PHENOL_PHYSICAL.对象, '苯酚的物理性质', 'PHENOL_PHYSICAL.对象');
eq(M.PHENOL_PHYSICAL.分子式, 'C6H6O', 'PHENOL_PHYSICAL.分子式');
has(M.PHENOL_PHYSICAL.结构, '一元酚', 'PHENOL_PHYSICAL.结构 记一元酚');
has(M.PHENOL_PHYSICAL.状态, '粉红色', 'PHENOL_PHYSICAL.状态 记粉红色');
has(M.PHENOL_PHYSICAL.状态, '被空气中的氧气氧化', 'PHENOL_PHYSICAL.状态 记氧化变色');
has(M.PHENOL_PHYSICAL.气味熔点, '43 ℃', 'PHENOL_PHYSICAL.气味熔点 记 43 ℃');
has(M.PHENOL_PHYSICAL.溶解性, '9.2 g', 'PHENOL_PHYSICAL.溶解性 记 9.2 g');
has(M.PHENOL_PHYSICAL.溶解性, '65 ℃', 'PHENOL_PHYSICAL.溶解性 记 65 ℃');
has(M.PHENOL_PHYSICAL.安全, '腐蚀性', 'PHENOL_PHYSICAL.安全 记腐蚀性');
has(M.PHENOL_PHYSICAL.安全, '乙醇冲洗', 'PHENOL_PHYSICAL.安全 记乙醇冲洗');
has(M.PHENOL_PHYSICAL.caveat, '竖排', 'PHENOL_PHYSICAL.caveat 记竖排');

obj(M.PHENOL_ACID, 'PHENOL_ACID 是对象');
eq(keysOf(M.PHENOL_ACID), '对象,实验,原理,与碱,与碳酸,caveat', 'PHENOL_ACID 键序列');
eq(M.PHENOL_ACID.对象, '苯酚的酸性', 'PHENOL_ACID.对象');
has(M.PHENOL_ACID.实验, '0.3 g 苯酚', 'PHENOL_ACID.实验 记 0.3 g 苯酚');
has(M.PHENOL_ACID.实验, '稀盐酸', 'PHENOL_ACID.实验 记稀盐酸');
has(M.PHENOL_ACID.原理, '更活泼', 'PHENOL_ACID.原理 记更活泼');
has(M.PHENOL_ACID.原理, '石炭酸', 'PHENOL_ACID.原理 记石炭酸');
has(M.PHENOL_ACID.与碱, '苯酚钠', 'PHENOL_ACID.与碱 记苯酚钠');
has(M.PHENOL_ACID.与碳酸, 'NaHCO3', 'PHENOL_ACID.与碳酸 记 NaHCO3');
has(M.PHENOL_ACID.与碳酸, '比碳酸的弱', 'PHENOL_ACID.与碳酸 记比碳酸弱');
has(M.PHENOL_ACID.caveat, '不是 Na2CO3', 'PHENOL_ACID.caveat 记不是 Na2CO3');

obj(M.PHENOL_SUBSTITUTE, 'PHENOL_SUBSTITUTE 是对象');
eq(keysOf(M.PHENOL_SUBSTITUTE), '对象,实验,原理,反应,应用,caveat', 'PHENOL_SUBSTITUTE 键序列');
eq(M.PHENOL_SUBSTITUTE.对象, '苯酚的取代反应', 'PHENOL_SUBSTITUTE.对象');
has(M.PHENOL_SUBSTITUTE.实验, '0.1 g 苯酚', 'PHENOL_SUBSTITUTE.实验 记 0.1 g 苯酚');
has(M.PHENOL_SUBSTITUTE.实验, '饱和溴水', 'PHENOL_SUBSTITUTE.实验 记饱和溴水');
has(M.PHENOL_SUBSTITUTE.原理, '邻、对位', 'PHENOL_SUBSTITUTE.原理 记邻对位');
has(M.PHENOL_SUBSTITUTE.反应, '2,4,6-三溴苯酚', 'PHENOL_SUBSTITUTE.反应 记三溴苯酚');
has(M.PHENOL_SUBSTITUTE.反应, '白色沉淀', 'PHENOL_SUBSTITUTE.反应 记白色沉淀');
has(M.PHENOL_SUBSTITUTE.应用, '定量测定', 'PHENOL_SUBSTITUTE.应用 记定量测定');
has(M.PHENOL_SUBSTITUTE.caveat, '碎片', 'PHENOL_SUBSTITUTE.caveat 记排版碎片');

obj(M.PHENOL_COLOR, 'PHENOL_COLOR 是对象');
eq(keysOf(M.PHENOL_COLOR), '对象,实验,现象,通性,用途,caveat', 'PHENOL_COLOR 键序列');
eq(M.PHENOL_COLOR.对象, '苯酚的显色反应', 'PHENOL_COLOR.对象');
has(M.PHENOL_COLOR.实验, 'FeCl3', 'PHENOL_COLOR.实验 记 FeCl3');
has(M.PHENOL_COLOR.现象, '紫色', 'PHENOL_COLOR.现象 记紫色');
has(M.PHENOL_COLOR.通性, '酚类物质', 'PHENOL_COLOR.通性 记酚类物质');
has(M.PHENOL_COLOR.用途, '酚醛树脂', 'PHENOL_COLOR.用途 记酚醛树脂');
has(M.PHENOL_COLOR.caveat, '区别于醇类', 'PHENOL_COLOR.caveat 记区别于醇类');

obj(M.PHENOL_THINK, 'PHENOL_THINK 是对象');
eq(keysOf(M.PHENOL_THINK), '对象,items,引导,caveat', 'PHENOL_THINK 键序列');
eq(M.PHENOL_THINK.对象, '基团间相互作用（思考与讨论）', 'PHENOL_THINK.对象');
arr(M.PHENOL_THINK.items, 'PHENOL_THINK.items 是非空数组');
eq(M.PHENOL_THINK.items.length, 2, 'PHENOL_THINK.items 共 2 条');
has(M.PHENOL_THINK.items[0].题干, '苯酚的酸性比乙醇的强', 'PHENOL_THINK.items[0] 记酸性对比');
has(M.PHENOL_THINK.items[1].题干, '溴代反应', 'PHENOL_THINK.items[1] 记溴代反应');
has(M.PHENOL_THINK.引导, '基团间相互作用', 'PHENOL_THINK.引导 记基团相互作用');
has(M.PHENOL_THINK.caveat, '复习与提高第 7 题', 'PHENOL_THINK.caveat 记复习第 7 题');

obj(M.LISTER, 'LISTER 是对象');
eq(keysOf(M.LISTER), '对象,人物,发现,线索,应用,警示,caveat', 'LISTER 键序列');
eq(M.LISTER.对象, '苯酚的消毒作用（科学史话）', 'LISTER.对象');
has(M.LISTER.人物, '1827—1912', 'LISTER.人物 记生卒年');
has(M.LISTER.人物, '英国外科医生', 'LISTER.人物 记英国外科医生');
has(M.LISTER.线索, '石炭酸', 'LISTER.线索 记石炭酸');
has(M.LISTER.应用, '手术器械消毒', 'LISTER.应用 记手术器械消毒');
has(M.LISTER.应用, '死亡率', 'LISTER.应用 记死亡率');
has(M.LISTER.警示, '腐蚀性', 'LISTER.警示 记腐蚀性');
has(M.LISTER.caveat, '双栏交错', 'LISTER.caveat 记双栏交错');

obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
arr(M.SECTION2_EXERCISES.items, 'SECTION2_EXERCISES.items 是非空数组');
eq(M.SECTION2_EXERCISES.items.length, 10, 'SECTION2_EXERCISES.items 共 10 题');
eq(M.SECTION2_EXERCISES.items[0].题号, 1, 'SECTION2_EXERCISES.items[0].题号');
has(M.SECTION2_EXERCISES.items[0].题干, '不属于醇类', 'SECTION2_EXERCISES.items[0] 记不属于醇类');
has(M.SECTION2_EXERCISES.caveat, '结构式缺', 'SECTION2_EXERCISES.caveat 记结构式缺');
has(M.SECTION2_EXERCISES.caveat, '5.88', 'SECTION2_EXERCISES.caveat 记 5.88');


/* ===== 5. 羰基层·醛酮 ===== */

obj(M.ALDEHYDE_DEFINE, 'ALDEHYDE_DEFINE 是对象');
eq(keysOf(M.ALDEHYDE_DEFINE), '对象,羰基,醛基,定义,通式,caveat', 'ALDEHYDE_DEFINE 键序列');
eq(M.ALDEHYDE_DEFINE.对象, '醛的定义与通式', 'ALDEHYDE_DEFINE.对象');
has(M.ALDEHYDE_DEFINE.羰基, '双键相连', 'ALDEHYDE_DEFINE.羰基 记双键相连');
has(M.ALDEHYDE_DEFINE.醛基, '连着一个氢原子', 'ALDEHYDE_DEFINE.醛基 记连一个氢原子');
has(M.ALDEHYDE_DEFINE.定义, 'RCHO', 'ALDEHYDE_DEFINE.定义 记 RCHO');
has(M.ALDEHYDE_DEFINE.通式, 'CnH2nO', 'ALDEHYDE_DEFINE.通式 记 CnH2nO');
has(M.ALDEHYDE_DEFINE.caveat, '—C=O', 'ALDEHYDE_DEFINE.caveat 记 —C=O');

obj(M.ACETALDEHYDE, 'ACETALDEHYDE 是对象');
eq(keysOf(M.ACETALDEHYDE), '对象,物理,结构,决定,caveat', 'ACETALDEHYDE 键序列');
eq(M.ACETALDEHYDE.对象, '乙醛', 'ACETALDEHYDE.对象');
has(M.ACETALDEHYDE.物理, '20.8 ℃', 'ACETALDEHYDE.物理 记 20.8 ℃');
has(M.ACETALDEHYDE.物理, '刺激性气味', 'ACETALDEHYDE.物理 记刺激性气味');
has(M.ACETALDEHYDE.结构, 'CH3CHO', 'ACETALDEHYDE.结构 记 CH3CHO');
has(M.ACETALDEHYDE.决定, '决定作用', 'ACETALDEHYDE.决定 记决定作用');
has(M.ACETALDEHYDE.caveat, 'CH3CHO', 'ACETALDEHYDE.caveat 记 CH3CHO');

obj(M.ALDEHYDE_ADDITION, 'ALDEHYDE_ADDITION 是对象');
eq(keysOf(M.ALDEHYDE_ADDITION), '对象,催化加氢,极性,与HCN,规律,caveat', 'ALDEHYDE_ADDITION 键序列');
eq(M.ALDEHYDE_ADDITION.对象, '醛的加成反应', 'ALDEHYDE_ADDITION.对象');
has(M.ALDEHYDE_ADDITION.催化加氢, '镍催化剂', 'ALDEHYDE_ADDITION.催化加氢 记镍催化剂');
has(M.ALDEHYDE_ADDITION.催化加氢, '还原反应', 'ALDEHYDE_ADDITION.催化加氢 记还原反应');
has(M.ALDEHYDE_ADDITION.极性, '电负性较大', 'ALDEHYDE_ADDITION.极性 记电负性较大');
has(M.ALDEHYDE_ADDITION.与HCN, '2-羟基丙腈', 'ALDEHYDE_ADDITION.与HCN 记 2-羟基丙腈');
has(M.ALDEHYDE_ADDITION.规律, '带正电荷', 'ALDEHYDE_ADDITION.规律 记带正电荷');
has(M.ALDEHYDE_ADDITION.caveat, 'OCR', 'ALDEHYDE_ADDITION.caveat 记 OCR 切断');

obj(M.ALDEHYDE_OXIDIZE, 'ALDEHYDE_OXIDIZE 是对象');
eq(keysOf(M.ALDEHYDE_OXIDIZE), '对象,银氨溶液,银镜,氢氧化铜,砖红色,催化氧化,caveat', 'ALDEHYDE_OXIDIZE 键序列');
eq(M.ALDEHYDE_OXIDIZE.对象, '醛的氧化反应', 'ALDEHYDE_OXIDIZE.对象');
has(M.ALDEHYDE_OXIDIZE.银氨溶液, '2% AgNO3', 'ALDEHYDE_OXIDIZE.银氨溶液 记 2% AgNO3');
has(M.ALDEHYDE_OXIDIZE.银氨溶液, '恰好溶解', 'ALDEHYDE_OXIDIZE.银氨溶液 记恰好溶解');
has(M.ALDEHYDE_OXIDIZE.银镜, '氢氧化二氨合银', 'ALDEHYDE_OXIDIZE.银镜 记氢氧化二氨合银');
has(M.ALDEHYDE_OXIDIZE.银镜, 'CH3COONH4', 'ALDEHYDE_OXIDIZE.银镜 记 CH3COONH4');
has(M.ALDEHYDE_OXIDIZE.氢氧化铜, '5% CuSO4', 'ALDEHYDE_OXIDIZE.氢氧化铜 记 5% CuSO4');
has(M.ALDEHYDE_OXIDIZE.砖红色, 'Cu2O', 'ALDEHYDE_OXIDIZE.砖红色 记 Cu2O');
has(M.ALDEHYDE_OXIDIZE.催化氧化, '2CH3CHO', 'ALDEHYDE_OXIDIZE.催化氧化 记 2CH3CHO');
has(M.ALDEHYDE_OXIDIZE.caveat, '乙酸铵', 'ALDEHYDE_OXIDIZE.caveat 记乙酸铵');

obj(M.ALDEHYDE_CLASS, 'ALDEHYDE_CLASS 是对象');
eq(keysOf(M.ALDEHYDE_CLASS), '对象,通性,甲醛,苯甲醛,安全,caveat', 'ALDEHYDE_CLASS 键序列');
eq(M.ALDEHYDE_CLASS.对象, '醛类与甲醛、苯甲醛', 'ALDEHYDE_CLASS.对象');
has(M.ALDEHYDE_CLASS.通性, '化学性质与乙醛的相似', 'ALDEHYDE_CLASS.通性 记性质相似');
has(M.ALDEHYDE_CLASS.甲醛, '蚁醛', 'ALDEHYDE_CLASS.甲醛 记蚁醛');
has(M.ALDEHYDE_CLASS.甲醛, '福尔马林', 'ALDEHYDE_CLASS.甲醛 记福尔马林');
has(M.ALDEHYDE_CLASS.苯甲醛, '苦杏仁油', 'ALDEHYDE_CLASS.苯甲醛 记苦杏仁油');
has(M.ALDEHYDE_CLASS.苯甲醛, '芳香醛', 'ALDEHYDE_CLASS.苯甲醛 记芳香醛');
has(M.ALDEHYDE_CLASS.安全, '危害', 'ALDEHYDE_CLASS.安全 记危害');
has(M.ALDEHYDE_CLASS.caveat, '两栏', 'ALDEHYDE_CLASS.caveat 记两栏分置');

obj(M.KETONE, 'KETONE 是对象');
eq(keysOf(M.KETONE), '对象,定义,丙酮,氧化性,加氢,用途,caveat', 'KETONE 键序列');
eq(M.KETONE.对象, '酮与丙酮', 'KETONE.对象');
has(M.KETONE.定义, '两个烃基相连', 'KETONE.定义 记两个烃基相连');
has(M.KETONE.丙酮, '56.2 ℃', 'KETONE.丙酮 记 56.2 ℃');
has(M.KETONE.丙酮, '最简单的酮', 'KETONE.丙酮 记最简单的酮');
has(M.KETONE.氧化性, '弱氧化剂', 'KETONE.氧化性 记弱氧化剂');
has(M.KETONE.加氢, '2-丙醇', 'KETONE.加氢 记 2-丙醇');
has(M.KETONE.用途, '有机玻璃', 'KETONE.用途 记有机玻璃');
has(M.KETONE.caveat, '醛与酮的关键区别', 'KETONE.caveat 记醛酮区别');

obj(M.SECTION3_EXERCISES, 'SECTION3_EXERCISES 是对象');
eq(keysOf(M.SECTION3_EXERCISES), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
eq(M.SECTION3_EXERCISES.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
arr(M.SECTION3_EXERCISES.items, 'SECTION3_EXERCISES.items 是非空数组');
eq(M.SECTION3_EXERCISES.items.length, 9, 'SECTION3_EXERCISES.items 共 9 题');
eq(M.SECTION3_EXERCISES.items[0].题号, 1, 'SECTION3_EXERCISES.items[0].题号');
has(M.SECTION3_EXERCISES.items[0].题干, 'CH2=CHCH2—CHO', 'SECTION3_EXERCISES.items[0] 记结构简式');
has(M.SECTION3_EXERCISES.caveat, '___', 'SECTION3_EXERCISES.caveat 记填空横线占位');

/* ===== 6. 羰基层·羧酸与衍生物 ===== */

obj(M.CARBOXY_CLASS, 'CARBOXY_CLASS 是对象');
eq(keysOf(M.CARBOXY_CLASS), '对象,定义,衍生物,按烃基分,按羧基数分,溶解沸点,氢键,caveat', 'CARBOXY_CLASS 键序列');
eq(M.CARBOXY_CLASS.对象, '羧酸的定义与分类', 'CARBOXY_CLASS.对象');
has(M.CARBOXY_CLASS.定义, '—COOH', 'CARBOXY_CLASS.定义 记 —COOH');
has(M.CARBOXY_CLASS.衍生物, '乙酸乙酯', 'CARBOXY_CLASS.衍生物 记乙酸乙酯');
has(M.CARBOXY_CLASS.按烃基分, '芳香酸', 'CARBOXY_CLASS.按烃基分 记芳香酸');
has(M.CARBOXY_CLASS.按羧基数分, '二元羧酸', 'CARBOXY_CLASS.按羧基数分 记二元羧酸');
has(M.CARBOXY_CLASS.溶解沸点, '迅速减小', 'CARBOXY_CLASS.溶解沸点 记溶解度减小');
has(M.CARBOXY_CLASS.氢键, '氢键', 'CARBOXY_CLASS.氢键 记氢键');
has(M.CARBOXY_CLASS.caveat, '全部丢失', 'CARBOXY_CLASS.caveat 记表 3-4 数值丢失');
has(M.CARBOXY_CLASS.caveat, '硬脂酸', 'CARBOXY_CLASS.caveat 记硬脂酸');

obj(M.FORMIC_ACID, 'FORMIC_ACID 是对象');
eq(keysOf(M.FORMIC_ACID), '对象,别名,物理,结构,性质,用途,caveat', 'FORMIC_ACID 键序列');
eq(M.FORMIC_ACID.对象, '甲酸', 'FORMIC_ACID.对象');
has(M.FORMIC_ACID.别名, '蚁酸', 'FORMIC_ACID.别名 记蚁酸');
has(M.FORMIC_ACID.物理, '腐蚀性', 'FORMIC_ACID.物理 记腐蚀性');
has(M.FORMIC_ACID.结构, '醛基的结构', 'FORMIC_ACID.结构 记醛基结构');
has(M.FORMIC_ACID.性质, '银氨溶液', 'FORMIC_ACID.性质 记银氨溶液');
has(M.FORMIC_ACID.用途, '还原剂', 'FORMIC_ACID.用途 记还原剂');
has(M.FORMIC_ACID.caveat, '两种官能团', 'FORMIC_ACID.caveat 记两种官能团');

obj(M.BENZOIC_OXALIC, 'BENZOIC_OXALIC 是对象');
eq(keysOf(M.BENZOIC_OXALIC), '对象,苯甲酸,乙二酸,羟基酸,caveat', 'BENZOIC_OXALIC 键序列');
eq(M.BENZOIC_OXALIC.对象, '苯甲酸与乙二酸', 'BENZOIC_OXALIC.对象');
has(M.BENZOIC_OXALIC.苯甲酸, '易升华', 'BENZOIC_OXALIC.苯甲酸 记易升华');
has(M.BENZOIC_OXALIC.苯甲酸, '食品防腐剂', 'BENZOIC_OXALIC.苯甲酸 记食品防腐剂');
has(M.BENZOIC_OXALIC.乙二酸, '草酸', 'BENZOIC_OXALIC.乙二酸 记草酸');
has(M.BENZOIC_OXALIC.乙二酸, '两分子结晶水', 'BENZOIC_OXALIC.乙二酸 记两分子结晶水');
has(M.BENZOIC_OXALIC.羟基酸, '乳酸', 'BENZOIC_OXALIC.羟基酸 记乳酸');
has(M.BENZOIC_OXALIC.caveat, '安息香酸', 'BENZOIC_OXALIC.caveat 记安息香酸');

obj(M.CARBOXY_ACID, 'CARBOXY_ACID 是对象');
eq(keysOf(M.CARBOXY_ACID), '对象,断键,通性,探究,讨论,caveat', 'CARBOXY_ACID 键序列');
eq(M.CARBOXY_ACID.对象, '羧酸的酸性', 'CARBOXY_ACID.对象');
has(M.CARBOXY_ACID.断键, 'O—H 键', 'CARBOXY_ACID.断键 记 O—H 键');
has(M.CARBOXY_ACID.通性, '弱酸', 'CARBOXY_ACID.通性 记弱酸');
has(M.CARBOXY_ACID.探究, '一次性完成', 'CARBOXY_ACID.探究 记一次性完成');
has(M.CARBOXY_ACID.讨论, '饱和 NaHCO3', 'CARBOXY_ACID.讨论 记饱和 NaHCO3');
has(M.CARBOXY_ACID.caveat, '两处断键', 'CARBOXY_ACID.caveat 记两处断键');

obj(M.ESTERIFY, 'ESTERIFY 是对象');
eq(keysOf(M.ESTERIFY), '对象,反应,断键,提示,产率,caveat', 'ESTERIFY 键序列');
eq(M.ESTERIFY.对象, '酯化反应', 'ESTERIFY.对象');
has(M.ESTERIFY.反应, '浓硫酸', 'ESTERIFY.反应 记浓硫酸');
has(M.ESTERIFY.反应, 'CH3COOC2H5', 'ESTERIFY.反应 记 CH3COOC2H5');
has(M.ESTERIFY.断键, '同位素示踪', 'ESTERIFY.断键 记同位素示踪');
has(M.ESTERIFY.提示, '微量分析', 'ESTERIFY.提示 记微量分析');
has(M.ESTERIFY.产率, '提高乙酸乙酯的产率', 'ESTERIFY.产率 记提高产率');
has(M.ESTERIFY.caveat, '酸脱羟基醇脱氢', 'ESTERIFY.caveat 记酸脱羟基醇脱氢');

obj(M.ESTER, 'ESTER 是对象');
eq(keysOf(M.ESTER), '对象,定义,物理,存在,水解,探究,caveat', 'ESTER 键序列');
eq(M.ESTER.对象, '酯与酯的水解', 'ESTER.对象');
has(M.ESTER.定义, 'RCOOR′', 'ESTER.定义 记 RCOOR′');
has(M.ESTER.物理, '芳香气味', 'ESTER.物理 记芳香气味');
has(M.ESTER.存在, '乙酸异戊酯', 'ESTER.存在 记乙酸异戊酯');
has(M.ESTER.水解, '逆反应', 'ESTER.水解 记逆反应');
has(M.ESTER.探究, '酯层消失的时间', 'ESTER.探究 记酯层消失时间');
has(M.ESTER.caveat, '碱性水解不可逆', 'ESTER.caveat 记碱性水解不可逆');

obj(M.OIL, 'OIL 是对象');
eq(keysOf(M.OIL), '对象,成分,脂肪酸,油与脂肪,水解,氢化,caveat', 'OIL 键序列');
eq(M.OIL.对象, '油脂', 'OIL.对象');
has(M.OIL.成分, '甘油', 'OIL.成分 记甘油');
has(M.OIL.脂肪酸, '硬脂酸', 'OIL.脂肪酸 记硬脂酸');
has(M.OIL.脂肪酸, '油酸', 'OIL.脂肪酸 记油酸');
has(M.OIL.油与脂肪, '花生油', 'OIL.油与脂肪 记花生油');
has(M.OIL.水解, '碱性溶液', 'OIL.水解 记碱性溶液');
has(M.OIL.氢化, '催化加氢', 'OIL.氢化 记催化加氢');
has(M.OIL.caveat, '皂化', 'OIL.caveat 记皂化');

obj(M.OIL_CARD, 'OIL_CARD 是对象');
eq(keysOf(M.OIL_CARD), '对象,油酸,亚油酸,作用,反式,caveat', 'OIL_CARD 键序列');
eq(M.OIL_CARD.对象, '油酸和亚油酸（资料卡片）', 'OIL_CARD.对象');
has(M.OIL_CARD.油酸, '顺式结构', 'OIL_CARD.油酸 记顺式结构');
has(M.OIL_CARD.亚油酸, '十八碳二烯酸', 'OIL_CARD.亚油酸 记十八碳二烯酸');
has(M.OIL_CARD.作用, '新陈代谢', 'OIL_CARD.作用 记新陈代谢');
has(M.OIL_CARD.反式, '反式脂肪酸', 'OIL_CARD.反式 记反式脂肪酸');
has(M.OIL_CARD.反式, '动脉硬化', 'OIL_CARD.反式 记动脉硬化');
has(M.OIL_CARD.caveat, '碎片', 'OIL_CARD.caveat 记结构式碎片');

obj(M.AMINE_AMIDE, 'AMINE_AMIDE 是对象');
eq(keysOf(M.AMINE_AMIDE), '对象,胺定义,胺性质,酰胺定义,酰胺水解,用途,caveat', 'AMINE_AMIDE 键序列');
eq(M.AMINE_AMIDE.对象, '胺与酰胺', 'AMINE_AMIDE.对象');
has(M.AMINE_AMIDE.胺定义, 'R—NH2', 'AMINE_AMIDE.胺定义 记 R—NH2');
has(M.AMINE_AMIDE.胺性质, '碱性', 'AMINE_AMIDE.胺性质 记碱性');
has(M.AMINE_AMIDE.胺性质, '苯胺盐酸盐', 'AMINE_AMIDE.胺性质 记苯胺盐酸盐');
has(M.AMINE_AMIDE.酰胺定义, '酰基', 'AMINE_AMIDE.酰胺定义 记酰基');
has(M.AMINE_AMIDE.酰胺定义, '乙酰胺', 'AMINE_AMIDE.酰胺定义 记乙酰胺');
has(M.AMINE_AMIDE.酰胺水解, 'NH4Cl', 'AMINE_AMIDE.酰胺水解 记 NH4Cl');
has(M.AMINE_AMIDE.用途, 'N,N-二甲基甲酰胺', 'AMINE_AMIDE.用途 记二甲基甲酰胺');
has(M.AMINE_AMIDE.caveat, '脚注', 'AMINE_AMIDE.caveat 记脚注');

obj(M.SECTION4_EXERCISES, 'SECTION4_EXERCISES 是对象');
eq(keysOf(M.SECTION4_EXERCISES), '对象,items,caveat', 'SECTION4_EXERCISES 键序列');
eq(M.SECTION4_EXERCISES.对象, '第四节 练习与应用', 'SECTION4_EXERCISES.对象');
arr(M.SECTION4_EXERCISES.items, 'SECTION4_EXERCISES.items 是非空数组');
eq(M.SECTION4_EXERCISES.items.length, 10, 'SECTION4_EXERCISES.items 共 10 题');
eq(M.SECTION4_EXERCISES.items[0].题号, 1, 'SECTION4_EXERCISES.items[0].题号');
has(M.SECTION4_EXERCISES.items[0].题干, '苯甲酸', 'SECTION4_EXERCISES.items[0] 记苯甲酸');
has(M.SECTION4_EXERCISES.caveat, '40.0%', 'SECTION4_EXERCISES.caveat 记 40.0%');


/* ===== 7. 路线层·有机合成 ===== */

obj(M.SYNTHESIS_TASK, 'SYNTHESIS_TASK 是对象');
eq(keysOf(M.SYNTHESIS_TASK), '对象,定义,背景,意义,caveat', 'SYNTHESIS_TASK 键序列');
eq(M.SYNTHESIS_TASK.对象, '有机合成的主要任务', 'SYNTHESIS_TASK.对象');
has(M.SYNTHESIS_TASK.定义, '构建碳骨架', 'SYNTHESIS_TASK.定义 记构建碳骨架');
has(M.SYNTHESIS_TASK.定义, '引入官能团', 'SYNTHESIS_TASK.定义 记引入官能团');
has(M.SYNTHESIS_TASK.背景, '维勒', 'SYNTHESIS_TASK.背景 记维勒');
has(M.SYNTHESIS_TASK.背景, '尿素', 'SYNTHESIS_TASK.背景 记尿素');
has(M.SYNTHESIS_TASK.背景, '19 世纪 20 年代', 'SYNTHESIS_TASK.背景 记 19 世纪 20 年代');
has(M.SYNTHESIS_TASK.意义, '材料科学', 'SYNTHESIS_TASK.意义 记材料科学');
has(M.SYNTHESIS_TASK.caveat, '1828', 'SYNTHESIS_TASK.caveat 记 1828');

obj(M.CARBON_SKELETON, 'CARBON_SKELETON 是对象');
eq(keysOf(M.CARBON_SKELETON), '对象,增长,缩短,成环,caveat', 'CARBON_SKELETON 键序列');
eq(M.CARBON_SKELETON.对象, '构建碳骨架', 'CARBON_SKELETON.对象');
has(M.CARBON_SKELETON.增长, 'HCN', 'CARBON_SKELETON.增长 记 HCN');
has(M.CARBON_SKELETON.增长, '碳链增长', 'CARBON_SKELETON.增长 记碳链增长');
has(M.CARBON_SKELETON.缩短, '酸性高锰酸钾', 'CARBON_SKELETON.缩短 记酸性高锰酸钾');
has(M.CARBON_SKELETON.成环, '1,3-丁二烯', 'CARBON_SKELETON.成环 记 1,3-丁二烯');
has(M.CARBON_SKELETON.成环, '第尔斯-阿尔德反应', 'CARBON_SKELETON.成环 记第尔斯-阿尔德');
has(M.CARBON_SKELETON.caveat, '十余行', 'CARBON_SKELETON.caveat 记方程式打散');

obj(M.ALDOL, 'ALDOL 是对象');
eq(keysOf(M.ALDOL), '对象,原理,反应,实例,caveat', 'ALDOL 键序列');
eq(M.ALDOL.对象, '羟醛缩合（资料卡片）', 'ALDOL.对象');
has(M.ALDOL.原理, 'α-H', 'ALDOL.原理 记 α-H');
has(M.ALDOL.原理, '吸电子', 'ALDOL.原理 记吸电子');
has(M.ALDOL.反应, 'β-羟基醛', 'ALDOL.反应 记 β-羟基醛');
has(M.ALDOL.反应, 'α,β-不饱和醛', 'ALDOL.反应 记 α,β-不饱和醛');
has(M.ALDOL.反应, '增长碳链', 'ALDOL.反应 记增长碳链');
has(M.ALDOL.实例, 'CH3CH(OH)CH2CHO', 'ALDOL.实例 记 CH3CH(OH)CH2CHO');
has(M.ALDOL.caveat, '资料卡片', 'ALDOL.caveat 记资料卡片');

obj(M.GROUP_PROTECT, 'GROUP_PROTECT 是对象');
eq(keysOf(M.GROUP_PROTECT), '对象,问题,实例,表示,caveat', 'GROUP_PROTECT 键序列');
eq(M.GROUP_PROTECT.对象, '官能团的保护（资料卡片）', 'GROUP_PROTECT.对象');
has(M.GROUP_PROTECT.问题, '非目标官能团', 'GROUP_PROTECT.问题 记非目标官能团');
has(M.GROUP_PROTECT.实例, '醚键', 'GROUP_PROTECT.实例 记醚键');
has(M.GROUP_PROTECT.表示, 'R—OH', 'GROUP_PROTECT.表示 记 R—OH');
has(M.GROUP_PROTECT.caveat, '图注', 'GROUP_PROTECT.caveat 记图注');

obj(M.RETROSYNTHESIS, 'RETROSYNTHESIS 是对象');
eq(keysOf(M.RETROSYNTHESIS), '对象,定义,符号,实例,倒推,五步,caveat', 'RETROSYNTHESIS 键序列');
eq(M.RETROSYNTHESIS.对象, '逆合成分析', 'RETROSYNTHESIS.对象');
has(M.RETROSYNTHESIS.定义, '断开相应的化学键', 'RETROSYNTHESIS.定义 记断开化学键');
has(M.RETROSYNTHESIS.符号, '⇒', 'RETROSYNTHESIS.符号 记 ⇒');
has(M.RETROSYNTHESIS.符号, '→', 'RETROSYNTHESIS.符号 记 →');
has(M.RETROSYNTHESIS.实例, '乙二酸二乙酯', 'RETROSYNTHESIS.实例 记乙二酸二乙酯');
has(M.RETROSYNTHESIS.倒推, '1,2-二氯乙烷', 'RETROSYNTHESIS.倒推 记 1,2-二氯乙烷');
has(M.RETROSYNTHESIS.五步, 'C2H5OOC—COOC2H5', 'RETROSYNTHESIS.五步 记产物');
has(M.RETROSYNTHESIS.caveat, '错位', 'RETROSYNTHESIS.caveat 记编号错位');

obj(M.SYNTHESIS_SELECT, 'SYNTHESIS_SELECT 是对象');
eq(keysOf(M.SYNTHESIS_SELECT), '对象,原则,绿色化学,产率,环氧乙烷,caveat', 'SYNTHESIS_SELECT 键序列');
eq(M.SYNTHESIS_SELECT.对象, '合成路线的选择', 'SYNTHESIS_SELECT.对象');
has(M.SYNTHESIS_SELECT.原则, '副反应少', 'SYNTHESIS_SELECT.原则 记副反应少');
has(M.SYNTHESIS_SELECT.原则, '产率高', 'SYNTHESIS_SELECT.原则 记产率高');
has(M.SYNTHESIS_SELECT.绿色化学, '绿色化学', 'SYNTHESIS_SELECT.绿色化学 记绿色化学');
has(M.SYNTHESIS_SELECT.产率, '70%', 'SYNTHESIS_SELECT.产率 记 70%');
has(M.SYNTHESIS_SELECT.环氧乙烷, '环氧乙烷', 'SYNTHESIS_SELECT.环氧乙烷 记环氧乙烷');
has(M.SYNTHESIS_SELECT.caveat, '计算层', 'SYNTHESIS_SELECT.caveat 记计算层');

obj(M.SYNTHESIS_HISTORY, 'SYNTHESIS_HISTORY 是对象');
eq(keysOf(M.SYNTHESIS_HISTORY), '对象,维尔施泰特,罗宾逊,伍德沃德,科里,脚注,caveat', 'SYNTHESIS_HISTORY 键序列');
eq(M.SYNTHESIS_HISTORY.对象, '有机合成的发展', 'SYNTHESIS_HISTORY.对象');
has(M.SYNTHESIS_HISTORY.维尔施泰特, '颠茄酮', 'SYNTHESIS_HISTORY.维尔施泰特 记颠茄酮');
has(M.SYNTHESIS_HISTORY.维尔施泰特, '0.75%', 'SYNTHESIS_HISTORY.维尔施泰特 记 0.75%');
has(M.SYNTHESIS_HISTORY.罗宾逊, '3 步反应', 'SYNTHESIS_HISTORY.罗宾逊 记 3 步');
has(M.SYNTHESIS_HISTORY.罗宾逊, '90%', 'SYNTHESIS_HISTORY.罗宾逊 记 90%');
has(M.SYNTHESIS_HISTORY.伍德沃德, '维生素 B12', 'SYNTHESIS_HISTORY.伍德沃德 记维生素 B12');
has(M.SYNTHESIS_HISTORY.科里, '逆合成', 'SYNTHESIS_HISTORY.科里 记逆合成');
has(M.SYNTHESIS_HISTORY.脚注, '1915', 'SYNTHESIS_HISTORY.脚注 记 1915');
has(M.SYNTHESIS_HISTORY.caveat, '定量对比', 'SYNTHESIS_HISTORY.caveat 记定量对比');

obj(M.RESEARCH_SOAP, 'RESEARCH_SOAP 是对象');
eq(keysOf(M.RESEARCH_SOAP), '对象,目的,任务,讨论,caveat', 'RESEARCH_SOAP 键序列');
eq(M.RESEARCH_SOAP.对象, '自制肥皂（研究与实践）', 'RESEARCH_SOAP.对象');
has(M.RESEARCH_SOAP.目的, '表面活性剂', 'RESEARCH_SOAP.目的 记表面活性剂');
arr(M.RESEARCH_SOAP.任务, 'RESEARCH_SOAP.任务 是非空数组');
eq(M.RESEARCH_SOAP.任务.length, 3, 'RESEARCH_SOAP.任务 共 3 项');
has(M.RESEARCH_SOAP.任务[0].题干, '皂化', 'RESEARCH_SOAP.任务[0] 记皂化');
has(M.RESEARCH_SOAP.任务[0].题干, '盐析', 'RESEARCH_SOAP.任务[0] 记盐析');
arr(M.RESEARCH_SOAP.讨论, 'RESEARCH_SOAP.讨论 是非空数组');
eq(M.RESEARCH_SOAP.讨论.length, 2, 'RESEARCH_SOAP.讨论 共 2 项');
has(M.RESEARCH_SOAP.讨论[1].题干, '表面活性剂', 'RESEARCH_SOAP.讨论[1] 记表面活性剂');
has(M.RESEARCH_SOAP.caveat, '盐析', 'RESEARCH_SOAP.caveat 记盐析未展开');

obj(M.SECTION5_EXERCISES, 'SECTION5_EXERCISES 是对象');
eq(keysOf(M.SECTION5_EXERCISES), '对象,items,caveat', 'SECTION5_EXERCISES 键序列');
eq(M.SECTION5_EXERCISES.对象, '第五节 练习与应用', 'SECTION5_EXERCISES.对象');
arr(M.SECTION5_EXERCISES.items, 'SECTION5_EXERCISES.items 是非空数组');
eq(M.SECTION5_EXERCISES.items.length, 7, 'SECTION5_EXERCISES.items 共 7 题');
eq(M.SECTION5_EXERCISES.items[0].题号, 1, 'SECTION5_EXERCISES.items[0].题号');
has(M.SECTION5_EXERCISES.items[0].题干, '2-丁烯', 'SECTION5_EXERCISES.items[0] 记 2-丁烯');
has(M.SECTION5_EXERCISES.caveat, '严重残缺', 'SECTION5_EXERCISES.caveat 记路线图残缺');

/* ===== 8. 全章综合 ===== */

obj(M.INTEGRATION, 'INTEGRATION 是对象');
eq(keysOf(M.INTEGRATION), '对象,一官能团表,二反应归纳,三官能团转化,四有机合成,caveat', 'INTEGRATION 键序列');
eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
has(M.INTEGRATION.一官能团表, '取代反应', 'INTEGRATION.一官能团表 记取代反应');
has(M.INTEGRATION.一官能团表, '消去', 'INTEGRATION.一官能团表 记消去');
has(M.INTEGRATION.二反应归纳, '化学方程式', 'INTEGRATION.二反应归纳 记化学方程式');
has(M.INTEGRATION.三官能团转化, '碳碳双', 'INTEGRATION.三官能团转化 记碳碳双键');
has(M.INTEGRATION.四有机合成, '构建碳骨架', 'INTEGRATION.四有机合成 记构建碳骨架');
has(M.INTEGRATION.caveat, '空', 'INTEGRATION.caveat 记单元格为空');

obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
eq(M.REVIEW_EXERCISES.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
arr(M.REVIEW_EXERCISES.items, 'REVIEW_EXERCISES.items 是非空数组');
eq(M.REVIEW_EXERCISES.items.length, 17, 'REVIEW_EXERCISES.items 共 17 题');
eq(M.REVIEW_EXERCISES.items[0].题号, 1, 'REVIEW_EXERCISES.items[0].题号');
has(M.REVIEW_EXERCISES.items[0].题干, '分液漏斗', 'REVIEW_EXERCISES.items[0] 记分液漏斗');
has(M.REVIEW_EXERCISES.items[0].选项, '乙酸和乙醇', 'REVIEW_EXERCISES.items[0] 记乙酸和乙醇');
has(M.REVIEW_EXERCISES.caveat, '选项缺', 'REVIEW_EXERCISES.caveat 记选项缺');

obj(M.EXPERIMENTS, 'EXPERIMENTS 是对象');
eq(keysOf(M.EXPERIMENTS), '对象,活动1名,活动1步骤,活动1水解,活动2名,活动2内容,活动2阿司匹林,caveat', 'EXPERIMENTS 键序列');
eq(M.EXPERIMENTS.对象, '实验活动 1 与实验活动 2', 'EXPERIMENTS.对象');
has(M.EXPERIMENTS.活动1名, '乙酸乙酯的制备与性质', 'EXPERIMENTS.活动1名');
has(M.EXPERIMENTS.活动1步骤, '饱和 Na2CO3', 'EXPERIMENTS.活动1步骤 记饱和 Na2CO3');
has(M.EXPERIMENTS.活动1步骤, '碎瓷片', 'EXPERIMENTS.活动1步骤 记碎瓷片');
has(M.EXPERIMENTS.活动1水解, '6 滴乙酸乙酯', 'EXPERIMENTS.活动1水解 记 6 滴乙酸乙酯');
has(M.EXPERIMENTS.活动1水解, '6 mol/L NaOH', 'EXPERIMENTS.活动1水解 记 6 mol/L NaOH');
has(M.EXPERIMENTS.活动2名, '常见官能团的检验', 'EXPERIMENTS.活动2名');
has(M.EXPERIMENTS.活动2内容, '1-己烯', 'EXPERIMENTS.活动2内容 记 1-己烯');
has(M.EXPERIMENTS.活动2内容, '1-溴丁烷', 'EXPERIMENTS.活动2内容 记 1-溴丁烷');
has(M.EXPERIMENTS.活动2阿司匹林, '乙酰水杨酸', 'EXPERIMENTS.活动2阿司匹林 记乙酰水杨酸');
has(M.EXPERIMENTS.caveat, '三列表格', 'EXPERIMENTS.caveat 记三列表格');

obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,首行页眉,节标题,英文词条,表3_1缺数,表3_2缺数,表3_3缺数,表3_4缺数,结构式碎片,双栏交错,方程式缺箭头,图未保留,上标丢失,栏目图注混排,选项残缺,条件注,脚注,末尾状态,caveat', 'TEXT_BOUNDARY 键序列');
eq(M.TEXT_BOUNDARY.对象, '本章文本边界', 'TEXT_BOUNDARY.对象');
has(M.TEXT_BOUNDARY.行数, '1288 行', 'TEXT_BOUNDARY.行数 记 1288 行');
has(M.TEXT_BOUNDARY.行数, '两个实验活动', 'TEXT_BOUNDARY.行数 记两个实验活动');
has(M.TEXT_BOUNDARY.首行页眉, '缺空格', 'TEXT_BOUNDARY.首行页眉 记缺空格');
has(M.TEXT_BOUNDARY.节标题, '第一节 卤代烃', 'TEXT_BOUNDARY.节标题 记第一节');
has(M.TEXT_BOUNDARY.英文词条, 'carboxylic acid', 'TEXT_BOUNDARY.英文词条 记 carboxylic acid');
has(M.TEXT_BOUNDARY.表3_1缺数, '沸点列丢失', 'TEXT_BOUNDARY.表3_1缺数 记沸点列丢失');
has(M.TEXT_BOUNDARY.表3_2缺数, '全部丢失', 'TEXT_BOUNDARY.表3_2缺数 记全部丢失');
has(M.TEXT_BOUNDARY.表3_3缺数, '-0.5', 'TEXT_BOUNDARY.表3_3缺数 记 -0.5');
has(M.TEXT_BOUNDARY.表3_4缺数, '全部丢失', 'TEXT_BOUNDARY.表3_4缺数 记全部丢失');
has(M.TEXT_BOUNDARY.结构式碎片, 'OCR', 'TEXT_BOUNDARY.结构式碎片 记 OCR');
has(M.TEXT_BOUNDARY.双栏交错, '臭氧层', 'TEXT_BOUNDARY.双栏交错 记臭氧层');
has(M.TEXT_BOUNDARY.方程式缺箭头, '170 ℃', 'TEXT_BOUNDARY.方程式缺箭头 记 170 ℃');
has(M.TEXT_BOUNDARY.图未保留, '图 3-1', 'TEXT_BOUNDARY.图未保留 记图 3-1');
has(M.TEXT_BOUNDARY.上标丢失, 'C17H35COOH', 'TEXT_BOUNDARY.上标丢失 记 C17H35COOH');
has(M.TEXT_BOUNDARY.栏目图注混排, '图 3-24', 'TEXT_BOUNDARY.栏目图注混排 记图 3-24');
has(M.TEXT_BOUNDARY.选项残缺, '选项缺', 'TEXT_BOUNDARY.选项残缺 记选项缺');
has(M.TEXT_BOUNDARY.条件注, '70~80 ℃', 'TEXT_BOUNDARY.条件注 记 70~80 ℃');
has(M.TEXT_BOUNDARY.脚注, '4 处脚注', 'TEXT_BOUNDARY.脚注 记 4 处脚注');
has(M.TEXT_BOUNDARY.末尾状态, '实验活动 2', 'TEXT_BOUNDARY.末尾状态 记实验活动 2');
has(M.TEXT_BOUNDARY.caveat, '选必3 篇幅最大', 'TEXT_BOUNDARY.caveat 记篇幅最大');


/* ===== 9. layerOf ===== */

const LAYER_CASES = [
  ['取代层', '取代层'], ['羰基层', '羰基层'], ['路线层', '路线层'],
  ['卤代烃', '取代层'], ['醇', '取代层'], ['酚', '取代层'],
  ['醛', '羰基层'], ['酮', '羰基层'], ['羧酸', '羰基层'], ['酯', '羰基层'],
  ['油脂', '羰基层'], ['酰胺', '羰基层'], ['有机合成', '路线层']
];
for (const [q, L] of LAYER_CASES) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列');
  eq(r.层, L, 'layerOf(' + q + ').层');
  str(r.核心问题, 'layerOf(' + q + ').核心问题');
  str(r.判据, 'layerOf(' + q + ').判据');
  str(r.边界, 'layerOf(' + q + ').边界');
}
for (const q of ['三层', '划分', '分几层', '哪层']) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'layerOf(' + q + ') 返回 Q4 键序列');
  eq(r.对象, '本章三层划分', 'layerOf(' + q + ').对象');
  str(r.依据, 'layerOf(' + q + ').依据');
  str(r.要点, 'layerOf(' + q + ').要点');
  str(r.注意, 'layerOf(' + q + ').注意');
}
const lE = M.layerOf('量子色动力学胶子禁闭');
ok(lE !== null, 'layerOf 未命中返回非 null');
eq(lE === undefined ? undefined : keysOf(lE), LFE, 'layerOf 未命中 5 键');
eq(lE === undefined ? undefined : lE.层, null, 'layerOf 未命中 层 为 null');
has(lE === undefined ? '' : lE.说明, '未匹配到层', 'layerOf 未命中 说明文字');
ok(M.layerOf('') === null, 'layerOf 空白串返回 null');
ok(M.layerOf(null) === null, 'layerOf null 返回 null');
ok(M.layerOf(undefined) === null, 'layerOf undefined 返回 null');
ok(M.layerOf('   ') === null, 'layerOf 纯空白返回 null');

/* ===== 10. 物质查询函数 ===== */

for (const fn of ['haloOf', 'alcoholOf', 'phenolOf', 'aldehydeOf', 'ketoneOf', 'acidOf', 'esterOf', 'amideOf']) {
  ok(typeof M[fn] === 'function', fn + ' 已导出为函数');
}
ok(typeof M.haloOf === 'function', 'haloOf 已导出');
ok(typeof M.alcoholOf === 'function', 'alcoholOf 已导出');
ok(typeof M.phenolOf === 'function', 'phenolOf 已导出');
ok(typeof M.aldehydeOf === 'function', 'aldehydeOf 已导出');
ok(typeof M.ketoneOf === 'function', 'ketoneOf 已导出');
ok(typeof M.acidOf === 'function', 'acidOf 已导出');
ok(typeof M.esterOf === 'function', 'esterOf 已导出');
ok(typeof M.amideOf === 'function', 'amideOf 已导出');

const SUB_CASES = [
  ['haloOf', '卤代烃', '卤代烃的分类与命名'],
  ['haloOf', '溴乙烷', '溴乙烷'],
  ['haloOf', '水解', '卤代烃的取代反应（水解反应）'],
  ['haloOf', '消去', '卤代烃的消去反应'],
  ['haloOf', '1-溴丁烷', '1-溴丁烷的化学性质'],
  ['haloOf', '氯乙烯', '卤代烯烃的加成与加成聚合'],
  ['haloOf', '物理', '卤代烃的物理性质'],
  ['haloOf', '氯代烃', '卤代烃的分类与命名'],
  ['alcoholOf', '醇', '醇与酚的定义'],
  ['alcoholOf', '乙醇', '醇与酚的定义'],
  ['alcoholOf', '醇的物理性质', '醇的物理性质'],
  ['alcoholOf', '取代', '醇的取代反应'],
  ['alcoholOf', '消去', '醇的消去反应'],
  ['alcoholOf', '氧化', '醇的氧化反应'],
  ['alcoholOf', '醚', '醚'],
  ['alcoholOf', '甲醇', '甲醇'],
  ['alcoholOf', '乙二醇', '乙二醇与丙三醇'],
  ['alcoholOf', '氢键', '相对分子质量相近的醇与烷烃的沸点'],
  ['alcoholOf', '醇的分类', '醇的分类'],
  ['phenolOf', '苯酚', '苯酚'],
  ['phenolOf', '苯酚的物理性质', '苯酚的物理性质'],
  ['phenolOf', '酸性', '苯酚的酸性'],
  ['phenolOf', '取代', '苯酚的取代反应'],
  ['phenolOf', '显色', '苯酚的显色反应'],
  ['phenolOf', 'FeCl3', '苯酚的显色反应'],
  ['phenolOf', '三溴苯酚', '苯酚的取代反应'],
  ['phenolOf', '苯酚钠', '苯酚的酸性'],
  ['phenolOf', '利斯特', '苯酚的消毒作用'],
  ['phenolOf', '基团', '基团间相互作用'],
  ['aldehydeOf', '醛基', '醛基'],
  ['aldehydeOf', '乙醛', '乙醛'],
  ['aldehydeOf', '甲醛', '甲醛'],
  ['aldehydeOf', '苯甲醛', '苯甲醛'],
  ['aldehydeOf', '银镜', '醛的银镜反应'],
  ['aldehydeOf', '砖红色', '醛与新制氢氧化铜的反应'],
  ['aldehydeOf', '福尔马林', '甲醛'],
  ['aldehydeOf', '加成', '醛的催化加氢'],
  ['aldehydeOf', '氧化', '醛的氧化反应'],
  ['ketoneOf', '酮', '酮'],
  ['ketoneOf', '丙酮', '丙酮'],
  ['ketoneOf', '加氢', '酮的催化加氢'],
  ['ketoneOf', '加成', '酮的催化加氢'],
  ['ketoneOf', '氧化性', '酮的氧化性'],
  ['ketoneOf', '用途', '酮的用途'],
  ['acidOf', '羧酸', '羧酸的定义与分类'],
  ['acidOf', '甲酸', '甲酸'],
  ['acidOf', '苯甲酸', '苯甲酸'],
  ['acidOf', '乙二酸', '乙二酸'],
  ['acidOf', '羧基', '羧酸的定义与分类'],
  ['acidOf', '酸性', '羧酸的酸性'],
  ['acidOf', '酯化', '酯化反应'],
  ['acidOf', '羧酸衍生物', '羧酸的定义与分类'],
  ['acidOf', '羟基酸', '羟基酸'],
  ['acidOf', '断键', '羧酸的酸性'],
  ['esterOf', '酯', '酯'],
  ['esterOf', '酯化', '酯化反应'],
  ['esterOf', '水解', '酯的水解'],
  ['esterOf', '油脂', '油脂'],
  ['esterOf', '油酸', '油酸和亚油酸'],
  ['esterOf', '亚油酸', '油酸和亚油酸'],
  ['esterOf', '反式', '油酸和亚油酸'],
  ['esterOf', '氢化', '油脂'],
  ['esterOf', '皂化', '油脂'],
  ['esterOf', 'RCOOR', '酯'],
  ['esterOf', '油', '油脂'],
  ['esterOf', '脂肪', '油脂'],
  ['esterOf', '甘油', '油脂'],
  ['esterOf', '酯基', '酯'],
  ['amideOf', '胺', '胺'],
  ['amideOf', '酰胺', '酰胺'],
  ['amideOf', '苯胺', '苯胺'],
  ['amideOf', '甲胺', '甲胺'],
  ['amideOf', '水解', '酰胺的水解'],
  ['amideOf', '酰胺基', '酰胺基与酰基'],
  ['amideOf', '酰基', '酰胺基与酰基'],
  ['amideOf', 'N,N-二甲基甲酰胺', '酰胺'],
  ['amideOf', '用途', '酰胺的用途'],
  ['amideOf', '氨基', '胺']
];
for (const [fn, q, o] of SUB_CASES) {
  const r = M[fn](q);
  obj(r, fn + '(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, fn + '(' + q + ') 键序列');
  eq(r.对象, o, fn + '(' + q + ').对象');
  str(r.依据, fn + '(' + q + ').依据');
  str(r.要点, fn + '(' + q + ').要点');
  str(r.注意, fn + '(' + q + ').注意');
}
for (const fn of ['haloOf', 'alcoholOf', 'phenolOf', 'aldehydeOf', 'ketoneOf', 'acidOf', 'esterOf', 'amideOf']) {
  const e = M[fn]('量子色动力学胶子禁闭');
  ok(e !== null, fn + ' 未命中返回非 null');
  eq(e === undefined ? undefined : keysOf(e), Q4E, fn + ' 未命中 5 键');
  eq(e === undefined ? undefined : e.对象, null, fn + ' 未命中 对象 为 null');
  has(e === undefined ? '' : e.说明, '未匹配到', fn + ' 未命中 说明文字');
  ok(M[fn]('') === null, fn + ' 空白串返回 null');
  ok(M[fn](null) === null, fn + ' null 返回 null');
  ok(M[fn](undefined) === null, fn + ' undefined 返回 null');
  ok(M[fn]('   ') === null, fn + ' 纯空白返回 null');
}


/* ===== 11. reactionOf / synthOf ===== */

const REACTION_CASES = [
  ['取代', '取代反应'], ['加成', '加成反应'], ['消去', '消去反应'],
  ['氧化', '氧化反应'], ['还原', '还原反应'], ['酯化', '酯化反应'],
  ['水解', '水解反应'], ['加聚', '加成聚合反应'], ['聚合', '加成聚合反应'],
  ['皂化', '皂化反应'], ['氢化', '油脂的氢化'], ['硬化', '油脂的氢化'],
  ['显色', '显色反应'], ['银镜', '银镜反应'],
  ['反应', '有机反应的主要类型'], ['反应类型', '有机反应的主要类型'], ['有机反应', '有机反应的主要类型']
];
for (const [q, o] of REACTION_CASES) {
  const r = M.reactionOf(q);
  obj(r, 'reactionOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'reactionOf(' + q + ') 键序列');
  eq(r.对象, o, 'reactionOf(' + q + ').对象');
  str(r.依据, 'reactionOf(' + q + ').依据');
  str(r.要点, 'reactionOf(' + q + ').要点');
  str(r.注意, 'reactionOf(' + q + ').注意');
}
const rE = M.reactionOf('量子色动力学胶子禁闭');
ok(rE !== null, 'reactionOf 未命中返回非 null');
eq(rE === undefined ? undefined : keysOf(rE), Q4E, 'reactionOf 未命中 5 键');
has(rE === undefined ? '' : rE.说明, '未匹配到反应类型', 'reactionOf 未命中 说明文字');
ok(M.reactionOf('') === null, 'reactionOf 空白串返回 null');
ok(M.reactionOf(null) === null, 'reactionOf null 返回 null');
ok(M.reactionOf(undefined) === null, 'reactionOf undefined 返回 null');
ok(M.reactionOf('   ') === null, 'reactionOf 纯空白返回 null');

const SYNTH_CASES = [
  ['逆合成', '逆合成分析'],
  ['羟醛缩合', '增长碳链的命名反应'],
  ['保护', '官能团的保护'],
  ['碳骨架', '构建碳骨架'],
  ['增长', '构建碳骨架'], ['缩短', '构建碳骨架'], ['成环', '构建碳骨架'],
  ['绿色化学', '合成路线的选择'], ['产率', '合成路线的选择'], ['选择', '合成路线的选择'],
  ['历史', '有机合成的发展'], ['维尔施泰特', '有机合成的发展'],
  ['罗宾逊', '有机合成的发展'], ['科里', '有机合成的发展'],
  ['肥皂', '自制肥皂'], ['表面活性剂', '自制肥皂'],
  ['练习', '第五节 练习与应用'],
  ['有机合成', '有机合成的主要任务'], ['合成路线', '有机合成的主要任务'], ['引入官能团', '有机合成的主要任务']
];
for (const [q, o] of SYNTH_CASES) {
  const r = M.synthOf(q);
  obj(r, 'synthOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'synthOf(' + q + ') 键序列');
  eq(r.对象, o, 'synthOf(' + q + ').对象');
  str(r.依据, 'synthOf(' + q + ').依据');
  str(r.要点, 'synthOf(' + q + ').要点');
  str(r.注意, 'synthOf(' + q + ').注意');
}
const sE = M.synthOf('量子色动力学胶子禁闭');
ok(sE !== null, 'synthOf 未命中返回非 null');
eq(sE === undefined ? undefined : keysOf(sE), Q4E, 'synthOf 未命中 5 键');
has(sE === undefined ? '' : sE.说明, '未匹配到有机合成', 'synthOf 未命中 说明文字');
ok(M.synthOf('') === null, 'synthOf 空白串返回 null');
ok(M.synthOf(null) === null, 'synthOf null 返回 null');
ok(M.synthOf(undefined) === null, 'synthOf undefined 返回 null');
ok(M.synthOf('   ') === null, 'synthOf 纯空白返回 null');

/* ===== 12. termOf ===== */

const TERM_LIST = [
  '烃的衍生物', '官能团的保护', '官能团', '饱和一元醇', '一元醇',
  '酰胺基', '酰胺', '酰基', '羧酸衍生物', '羧酸',
  '酯化反应', '皂化反应', '消去反应', '氧化反应', '还原反应',
  '羟醛缩合', '逆合成分析', '有机合成', '硬化油', '油脂', '卤代烃',
  '醇', '酚', '醚', '醛', '酮', '酯', '胺', '醛基', '羰基'
];
eq(TERM_LIST.length, 30, '术语清单共 30 条');
for (const q of TERM_LIST) {
  const r = M.termOf(q);
  obj(r, 'termOf(' + q + ') 返回对象');
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, q, 'termOf(' + q + ').术语 自命中');
  str(r.定义, 'termOf(' + q + ').定义');
  str(r.要点, 'termOf(' + q + ').要点');
  str(r.注意, 'termOf(' + q + ').注意');
}
has(M.termOf('卤代烃').定义, '烃分子中的氢原子被卤素原子取代', 'termOf(卤代烃).定义 记取代');
has(M.termOf('醇').定义, '羟基', 'termOf(醇).定义 记羟基');
has(M.termOf('酚').定义, '苯环', 'termOf(酚).定义 记苯环');
has(M.termOf('羰基').定义, '双键', 'termOf(羰基).定义 记双键');
has(M.termOf('羧酸衍生物').定义, '取代', 'termOf(羧酸衍生物).定义 记取代');
has(M.termOf('逆合成分析').定义, '断开', 'termOf(逆合成分析).定义 记断开');
const tE = M.termOf('量子色动力学胶子禁闭');
ok(tE !== null, 'termOf 未命中返回非 null');
eq(tE === undefined ? undefined : keysOf(tE), TE, 'termOf 未命中 5 键');
has(tE === undefined ? '' : tE.说明, '未匹配到术语', 'termOf 未命中 说明文字');
ok(M.termOf('') === null, 'termOf 空白串返回 null');
ok(M.termOf(null) === null, 'termOf null 返回 null');
ok(M.termOf(undefined) === null, 'termOf undefined 返回 null');
ok(M.termOf('   ') === null, 'termOf 纯空白返回 null');

/* ===== 13. testOf ===== */

const TEST_CASES = [
  ['溴水', '溴水检验'],
  ['高锰酸钾', '酸性高锰酸钾溶液检验'], ['KMnO4', '酸性高锰酸钾溶液检验'],
  ['银氨', '银氨溶液检验醛基'], ['银镜', '银氨溶液检验醛基'],
  ['氢氧化铜', '新制氢氧化铜检验醛基'], ['Cu(OH)2', '新制氢氧化铜检验醛基'],
  ['FeCl3', 'FeCl3 溶液检验酚羟基'], ['氯化铁', 'FeCl3 溶液检验酚羟基'], ['显色', 'FeCl3 溶液检验酚羟基'],
  ['AgNO3', '硝酸银溶液检验卤素'], ['硝酸银', '硝酸银溶液检验卤素'],
  ['石蕊', '石蕊溶液检验羧基'],
  ['NaHCO3', '饱和 NaHCO3 溶液的作用'], ['碳酸氢钠', '饱和 NaHCO3 溶液的作用'],
  ['检验', '常见官能团的检验方法'], ['鉴别', '常见官能团的检验方法']
];
for (const [q, o] of TEST_CASES) {
  const r = M.testOf(q);
  obj(r, 'testOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'testOf(' + q + ') 键序列');
  eq(r.对象, o, 'testOf(' + q + ').对象');
  str(r.依据, 'testOf(' + q + ').依据');
  str(r.要点, 'testOf(' + q + ').要点');
  str(r.注意, 'testOf(' + q + ').注意');
}
const tsE = M.testOf('量子色动力学胶子禁闭');
ok(tsE !== null, 'testOf 未命中返回非 null');
eq(tsE === undefined ? undefined : keysOf(tsE), Q4E, 'testOf 未命中 5 键');
has(tsE === undefined ? '' : tsE.说明, '未匹配到检验方法', 'testOf 未命中 说明文字');
ok(M.testOf('') === null, 'testOf 空白串返回 null');
ok(M.testOf(null) === null, 'testOf null 返回 null');
ok(M.testOf(undefined) === null, 'testOf undefined 返回 null');
ok(M.testOf('   ') === null, 'testOf 纯空白返回 null');

/* ===== 14. numberOf ===== */

const NUM_CASES = [
  ['38.4', '溴乙烷的沸点'], ['34.5', '乙醚的沸点'], ['65', '甲醇的沸点'],
  ['43', '苯酚的熔点'], ['9.2', '苯酚在水中的溶解度'],
  ['20.8', '乙醛的沸点'], ['56.2', '丙酮的沸点'],
  ['170', '乙醇消去生成乙烯的温度'], ['140', '乙醇分子间脱水生成乙醚的温度'],
  ['0.916', '氯乙烯的密度'], ['0.898', '1-氯丙烷的密度'],
  ['0.890', '1-氯丁烷的密度'], ['0.886', '1-氯戊烷的密度'], ['0.882', '2-氯丁烷的密度'],
  ['1987', '蒙特利尔议定书的制定年份'], ['1989', '蒙特利尔议定书的生效日期'],
  ['1991', '我国加入蒙特利尔议定书的年份'], ['1995', '臭氧层研究获诺贝尔化学奖的年份'],
  ['0.75', '维尔施泰特合成颠茄酮的总产率'], ['90', '罗宾逊合成颠茄酮的总产率'],
  ['1827', '利斯特的生年'],
  ['5.88', '第二节练习第 9 题的相对分子质量倍数'],
  ['76.6', '第二节练习第 9 题中含碳的质量分数'],
  ['1.57', '第一节练习第 7 题中一氯代烷的质量'],
  ['2.87', '第一节练习第 7 题中沉淀的质量'],
  ['1.8', '第四节练习第 10 题中 NaOH 的质量'],
  ['30', '第四节练习第 9 题的相对密度'],
  ['40.0', '第四节练习第 9 题中含碳的质量分数'],
  ['29', '第三节练习第 5 题的蒸气密度倍数'],
  ['2.16', '第三节练习第 5 题中 Ag 的质量'],
  ['5.8', '复习与提高第 17 题中 A 的质量'],
  ['0.3', '复习与提高第 17 题中 CO2 的物质的量'],
  ['70~80', '乙酸乙酯水解的水浴温度'],
  ['500~550', '聚氯乙烯生产中的反应温度'],
  ['1~3', '食醋陈放的年数']
];
for (const [q, o] of NUM_CASES) {
  const r = M.numberOf(q);
  obj(r, 'numberOf(' + q + ') 返回对象');
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.对象, o, 'numberOf(' + q + ').对象');
  ok(typeof r.数值 === 'string' && r.数值.length > 0, 'numberOf(' + q + ').数值 是非空字符串');
  str(r.含义, 'numberOf(' + q + ').含义');
  str(r.注意, 'numberOf(' + q + ').注意');
}
const nE = M.numberOf('量子色动力学胶子禁闭');
ok(nE !== null, 'numberOf 未命中返回非 null');
eq(nE === undefined ? undefined : keysOf(nE), NME, 'numberOf 未命中 5 键');
has(nE === undefined ? '' : nE.说明, '未匹配到数值', 'numberOf 未命中 说明文字');
ok(M.numberOf('') === null, 'numberOf 空白串返回 null');
ok(M.numberOf(null) === null, 'numberOf null 返回 null');
ok(M.numberOf(undefined) === null, 'numberOf undefined 返回 null');
ok(M.numberOf('   ') === null, 'numberOf 纯空白返回 null');

/* ===== 15. TRAPS 与 trapOf ===== */

const TR = M.TRAPS;
arr(TR, 'TRAPS 是非空数组');
eq(TR.length, 300, 'TRAPS 共 300 条');

let badKeys = 0, badA = 0, badOk = 0, badWhy = 0, badQ = 0, dup = 0;
let noHit = 0, wrongHit = 0, nDui = 0, nCuo = 0;
const seenQ = new Map();
for (let i = 0; i < TR.length; i++) {
  const t = TR[i];
  if (keysOf(t) !== 'q,a,why,ok') badKeys++;
  if (t.a === '对') nDui++;
  else if (t.a === '错') nCuo++;
  else badA++;
  if (t.ok !== (t.a === '对')) badOk++;
  if (typeof t.why !== 'string' || t.why.length < 6) badWhy++;
  if (/['\\]/.test(t.q) || /['\\]/.test(t.why)) badQ++;
  const nq = NQ(t.q);
  if (seenQ.has(nq)) dup++; else seenQ.set(nq, i);
  const hit = M.trapOf(t.q);
  if (!hit) noHit++;
  else if (NQ(hit.q) !== nq) wrongHit++;
}
eq(badKeys, 0, 'TRAPS 键序列全部为 q,a,why,ok');
eq(badA, 0, 'TRAPS a 全部为对或错');
eq(badOk, 0, 'TRAPS ok 与 a 全部一致');
eq(badWhy, 0, 'TRAPS why 全部不少于 6 字符');
eq(badQ, 0, 'TRAPS 题干与 why 无单引号无反斜杠');
eq(dup, 0, 'TRAPS 题干去空白后全局唯一');
eq(noHit, 0, 'TRAPS 每条都能被 trapOf 自命中');
eq(wrongHit, 0, 'TRAPS trapOf 自命中无错条');
eq(nDui, 205, 'TRAPS 判对 205 条');
eq(nCuo, 95, 'TRAPS 判错 95 条');

const t0 = M.trapOf(TR[0].q);
obj(t0, 'trapOf 首条返回对象');
eq(t0 === undefined ? undefined : keysOf(t0), 'q,a,why,ok', 'trapOf 返回 4 键');
const cuoOne = TR.find((t) => t.a === '错');
ok(cuoOne !== undefined, 'TRAPS 中存在判错条');
const tc = M.trapOf(cuoOne.q);
eq(tc === undefined ? undefined : tc.a, '错', 'trapOf 判错条 a 为错');
eq(tc === undefined ? undefined : tc.ok, false, 'trapOf 判错条 ok 为 false');
ok(M.trapOf('量子色动力学胶子禁闭') === null, 'trapOf 未命中返回 null');
ok(M.trapOf('') === null, 'trapOf 空白串返回 null');
ok(M.trapOf(null) === null, 'trapOf null 返回 null');
ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');


/* ===== 汇总 ===== */

const total = pass + fails.length;
console.log('选必3 第三章 烃的衍生物 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
