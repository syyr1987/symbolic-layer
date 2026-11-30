// 化学 选择性必修3 第二章 烃 —— 事实层测试
// 教材来源：ingest/chapters_chem/选必3_第二章_烃.txt（643 行）

import * as M from './chem_x3_u2.mjs';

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
eq(keysOf(M.UNIT_OPENING), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
eq(M.UNIT_OPENING.章, '第二章 烃', 'UNIT_OPENING.章');
arr(M.UNIT_OPENING.节, 'UNIT_OPENING.节 是非空数组');
eq(M.UNIT_OPENING.节.length, 3, 'UNIT_OPENING.节 共 3 项');
eq(M.UNIT_OPENING.节[0], '第一节 烷烃', 'UNIT_OPENING.节[0]');
eq(M.UNIT_OPENING.节[1], '第二节 烯烃 炔烃', 'UNIT_OPENING.节[1]');
eq(M.UNIT_OPENING.节[2], '第三节 芳香烃', 'UNIT_OPENING.节[2]');
has(M.UNIT_OPENING.引言, '仅含碳和氢两种元素的有机化合物称为碳氢化合物，又称烃', 'UNIT_OPENING.引言 记烃的定义');
has(M.UNIT_OPENING.引言, '烷烃、烯烃、炔烃和芳香烃', 'UNIT_OPENING.引言 记四类烃');
has(M.UNIT_OPENING.引言, '碳原子的饱和程度和化学键的类型', 'UNIT_OPENING.引言 记断键依据');
has(M.UNIT_OPENING.引言, '天然气、液化石油气、汽油、柴油、凡士林、石蜡', 'UNIT_OPENING.引言 记常见物质');
has(M.UNIT_OPENING.caveat, '页眉', 'UNIT_OPENING.caveat 记首行页眉');

obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
eq(M.UNIT_SKELETON.对象, '本章三层划分', 'UNIT_SKELETON.对象');
arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是非空数组');
eq(M.UNIT_SKELETON.layers.length, 3, 'UNIT_SKELETON.layers 共 3 层');
eq(M.UNIT_SKELETON.layers[0].层, '烷烃层', 'UNIT_SKELETON.layers[0].层');
eq(M.UNIT_SKELETON.layers[1].层, '烯炔层', 'UNIT_SKELETON.layers[1].层');
eq(M.UNIT_SKELETON.layers[2].层, '芳烃层', 'UNIT_SKELETON.layers[2].层');
has(M.UNIT_SKELETON.layers[0].节, '第一节 烷烃', 'UNIT_SKELETON.layers[0].节');
has(M.UNIT_SKELETON.layers[1].节, '第二节 烯烃 炔烃', 'UNIT_SKELETON.layers[1].节');
has(M.UNIT_SKELETON.layers[2].节, '第三节 芳香烃', 'UNIT_SKELETON.layers[2].节');
has(M.UNIT_SKELETON.caveat, '按节直接切三层', 'UNIT_SKELETON.caveat 记切层依据');

obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
eq(keysOf(M.CONCEPT_MAP), '对象,第一节,第二节,第三节,主线,caveat', 'CONCEPT_MAP 键序列');
eq(M.CONCEPT_MAP.对象, '本章概念主线', 'CONCEPT_MAP.对象');
has(M.CONCEPT_MAP.第一节, '碳架异构', 'CONCEPT_MAP.第一节 记碳架异构');
has(M.CONCEPT_MAP.第一节, '系统命名法', 'CONCEPT_MAP.第一节 记系统命名法');
has(M.CONCEPT_MAP.第二节, '顺反异构', 'CONCEPT_MAP.第二节 记顺反异构');
has(M.CONCEPT_MAP.第二节, '加聚', 'CONCEPT_MAP.第二节 记加聚');
has(M.CONCEPT_MAP.第三节, '大 π 键', 'CONCEPT_MAP.第三节 记大 π 键');
has(M.CONCEPT_MAP.第三节, '139 pm', 'CONCEPT_MAP.第三节 记键长');
has(M.CONCEPT_MAP.主线, '饱和（全部单键）→取代', 'CONCEPT_MAP.主线 记饱和烃');
has(M.CONCEPT_MAP.caveat, '整理与提升', 'CONCEPT_MAP.caveat 记重复表述位置');

/* ===== 2. 烷烃层 8 常量 ===== */

obj(M.ALKANE_STRUCTURE, 'ALKANE_STRUCTURE 是对象');
eq(keysOf(M.ALKANE_STRUCTURE), '对象,总述,代表物,物理,稳定,化学,caveat', 'ALKANE_STRUCTURE 键序列');
eq(M.ALKANE_STRUCTURE.对象, '烷烃的结构与性质', 'ALKANE_STRUCTURE.对象');
has(M.ALKANE_STRUCTURE.总述, 'sp³ 杂化', 'ALKANE_STRUCTURE.总述 记 sp³ 杂化');
has(M.ALKANE_STRUCTURE.总述, '共价键全部是单键', 'ALKANE_STRUCTURE.总述 记全部单键');
has(M.ALKANE_STRUCTURE.总述, '伸向四面体 4 个顶点方向', 'ALKANE_STRUCTURE.总述 记四面体方向');
has(M.ALKANE_STRUCTURE.代表物, '最简单的烷烃——甲烷是烷烃的代表物', 'ALKANE_STRUCTURE.代表物');
has(M.ALKANE_STRUCTURE.物理, '无色、无臭的气体', 'ALKANE_STRUCTURE.物理 记状态与气味');
has(M.ALKANE_STRUCTURE.物理, '难溶于水', 'ALKANE_STRUCTURE.物理 记溶解性');
has(M.ALKANE_STRUCTURE.物理, '密度比空气的小', 'ALKANE_STRUCTURE.物理 记密度');
has(M.ALKANE_STRUCTURE.稳定, '不能被酸性高锰酸钾溶液氧化', 'ALKANE_STRUCTURE.稳定 记高锰酸钾');
has(M.ALKANE_STRUCTURE.稳定, '不与强酸、强碱及溴的四氯化碳溶液反应', 'ALKANE_STRUCTURE.稳定 记酸碱溴');
has(M.ALKANE_STRUCTURE.化学, '在空气中燃烧（可燃性）', 'ALKANE_STRUCTURE.化学 记可燃性');
has(M.ALKANE_STRUCTURE.化学, '在光照下与氯气发生取代反应', 'ALKANE_STRUCTURE.化学 记取代');
has(M.ALKANE_STRUCTURE.caveat, '图 2-1', 'ALKANE_STRUCTURE.caveat 记图未保留');

obj(M.ALKANE_THINK, 'ALKANE_THINK 是对象');
eq(keysOf(M.ALKANE_THINK), '对象,items,caveat', 'ALKANE_THINK 键序列');
eq(M.ALKANE_THINK.对象, '思考与讨论：由甲烷推测烷烃', 'ALKANE_THINK.对象');
arr(M.ALKANE_THINK.items, 'ALKANE_THINK.items 是非空数组');
eq(M.ALKANE_THINK.items.length, 4, 'ALKANE_THINK.items 共 4 项');
eq(M.ALKANE_THINK.items[0].序号, 1, 'ALKANE_THINK.items[0].序号');
has(M.ALKANE_THINK.items[0].题干, '推测烷烃可能具有的性质', 'ALKANE_THINK.items[0].题干');
has(M.ALKANE_THINK.items[1].题干, '辛烷（C₈H₁₈）完全燃烧的化学方程式', 'ALKANE_THINK.items[1].题干');
has(M.ALKANE_THINK.items[2].题干, '乙烷与氯气反应生成一氯乙烷的化学方程式', 'ALKANE_THINK.items[2].题干');
has(M.ALKANE_THINK.items[3].题干, '可能生成哪些产物', 'ALKANE_THINK.items[3].题干');
has(M.ALKANE_THINK.caveat, '强碱溶液（在光照下）', 'ALKANE_THINK.caveat 记表格碎片');

obj(M.HOMOLOG, 'HOMOLOG 是对象');
eq(keysOf(M.HOMOLOG), '对象,英文,定义,通式,递变,caveat', 'HOMOLOG 键序列');
eq(M.HOMOLOG.对象, '同系物', 'HOMOLOG.对象');
has(M.HOMOLOG.英文, 'homolog', 'HOMOLOG.英文');
has(M.HOMOLOG.定义, '结构相似、分子组成上相差一个或若干个 CH₂ 原子团', 'HOMOLOG.定义 记核心判据');
has(M.HOMOLOG.定义, '互称为同系物', 'HOMOLOG.定义 记称谓');
has(M.HOMOLOG.通式, 'CₙH₂ₙ₊₂', 'HOMOLOG.通式 记烷烃通式');
has(M.HOMOLOG.递变, '随着相对分子质量的增大而发生规律性的变化', 'HOMOLOG.递变');
has(M.HOMOLOG.caveat, 'homolog', 'HOMOLOG.caveat 记英文截断');

obj(M.TABLE_2_1, 'TABLE_2_1 是对象');
eq(keysOf(M.TABLE_2_1), '对象,表名,数据,递变,注,caveat', 'TABLE_2_1 键序列');
eq(M.TABLE_2_1.表名, '表 2-1 几种烷烃的熔点、沸点和密度', 'TABLE_2_1.表名');
arr(M.TABLE_2_1.数据, 'TABLE_2_1.数据 是非空数组');
eq(M.TABLE_2_1.数据.length, 9, 'TABLE_2_1.数据 共 9 项');
has(M.TABLE_2_1.数据[0], '0.423', 'TABLE_2_1.数据[0] 记甲烷密度');
has(M.TABLE_2_1.数据[1], '0.545', 'TABLE_2_1.数据[1] 记乙烷密度');
has(M.TABLE_2_1.数据[2], '0.501', 'TABLE_2_1.数据[2] 记丙烷密度');
has(M.TABLE_2_1.数据[3], '−0.5', 'TABLE_2_1.数据[3] 记丁烷熔点');
has(M.TABLE_2_1.数据[3], '0.579', 'TABLE_2_1.数据[3] 记丁烷密度');
has(M.TABLE_2_1.数据[4], '0.626', 'TABLE_2_1.数据[4] 记戊烷密度');
has(M.TABLE_2_1.数据[5], '0.718', 'TABLE_2_1.数据[5] 记壬烷密度');
has(M.TABLE_2_1.数据[6], '0.740', 'TABLE_2_1.数据[6] 记十一烷密度');
has(M.TABLE_2_1.数据[7], '0.775', 'TABLE_2_1.数据[7] 记十六烷密度');
has(M.TABLE_2_1.数据[8], '0.777', 'TABLE_2_1.数据[8] 记十八烷密度');
has(M.TABLE_2_1.递变, '熔点和沸点逐渐升高', 'TABLE_2_1.递变 记熔沸点');
has(M.TABLE_2_1.递变, '密度逐渐增大', 'TABLE_2_1.递变 记密度');
has(M.TABLE_2_1.注, '−162 ℃和 −89 ℃', 'TABLE_2_1.注 记温度条件');
has(M.TABLE_2_1.注, '其他物质的密度是 20 ℃时的数据', 'TABLE_2_1.注 记其余条件');
has(M.TABLE_2_1.caveat, '三列数值在 OCR 中几乎全部丢失', 'TABLE_2_1.caveat 记缺数');

obj(M.ALKYL_GROUP, 'ALKYL_GROUP 是对象');
eq(keysOf(M.ALKYL_GROUP), '对象,定义,实例,丙基,丁基,caveat', 'ALKYL_GROUP 键序列');
eq(M.ALKYL_GROUP.对象, '烃基', 'ALKYL_GROUP.对象');
has(M.ALKYL_GROUP.定义, '烃分子中去掉 1 个氢原子后剩余的基团称为烃基', 'ALKYL_GROUP.定义');
has(M.ALKYL_GROUP.实例, '甲基（—CH₃）', 'ALKYL_GROUP.实例 记甲基');
has(M.ALKYL_GROUP.实例, '乙基（—CH₂CH₃）', 'ALKYL_GROUP.实例 记乙基');
has(M.ALKYL_GROUP.丙基, '两组处于不同化学环境的氢原子', 'ALKYL_GROUP.丙基 记两组氢');
has(M.ALKYL_GROUP.丙基, '丙基有两种不同的结构', 'ALKYL_GROUP.丙基 记两种结构');
has(M.ALKYL_GROUP.丁基, '4 种丁基（—C₄H₉）', 'ALKYL_GROUP.丁基 记四种');
has(M.ALKYL_GROUP.caveat, '碎片化', 'ALKYL_GROUP.caveat 记结构式碎片');

obj(M.ALKANE_ISOMER, 'ALKANE_ISOMER 是对象');
eq(keysOf(M.ALKANE_ISOMER), '对象,碳数大于3,丁烷,戊烷,性质,沸点规律,实例,caveat', 'ALKANE_ISOMER 键序列');
eq(M.ALKANE_ISOMER.对象, '烷烃的同分异构现象', 'ALKANE_ISOMER.对象');
has(M.ALKANE_ISOMER['碳数大于3'], '碳原子数大于 3 时', 'ALKANE_ISOMER.碳数大于3 记阈值');
has(M.ALKANE_ISOMER['碳数大于3'], '碳原子数越多其同分异构体的数目越多', 'ALKANE_ISOMER.碳数大于3 记数目递增');
has(M.ALKANE_ISOMER.丁烷, '正丁烷和异丁烷', 'ALKANE_ISOMER.丁烷 记两种');
has(M.ALKANE_ISOMER.戊烷, '正戊烷、异戊烷和新戊烷', 'ALKANE_ISOMER.戊烷 记三种');
has(M.ALKANE_ISOMER.性质, '化学性质相似', 'ALKANE_ISOMER.性质 记化学性质');
has(M.ALKANE_ISOMER.性质, '物理性质（熔点、沸点和密度等）有差异', 'ALKANE_ISOMER.性质 记物理性质');
has(M.ALKANE_ISOMER.沸点规律, '支链越多其沸点越低', 'ALKANE_ISOMER.沸点规律');
has(M.ALKANE_ISOMER.实例, '36.1 ℃', 'ALKANE_ISOMER.实例 记正戊烷沸点');
has(M.ALKANE_ISOMER.实例, '27.9 ℃', 'ALKANE_ISOMER.实例 记异戊烷沸点');
has(M.ALKANE_ISOMER.实例, '9.5 ℃', 'ALKANE_ISOMER.实例 记新戊烷沸点');
has(M.ALKANE_ISOMER.caveat, '交错排列', 'ALKANE_ISOMER.caveat 记结构式交错');

obj(M.NAMING_SYSTEM, 'NAMING_SYSTEM 是对象');
eq(keysOf(M.NAMING_SYSTEM), '对象,适用范围,步骤,示例,要点,caveat', 'NAMING_SYSTEM 键序列');
eq(M.NAMING_SYSTEM.对象, '烷烃的系统命名法', 'NAMING_SYSTEM.对象');
has(M.NAMING_SYSTEM.适用范围, '含 5 个以上碳原子', 'NAMING_SYSTEM.适用范围 记阈值');
arr(M.NAMING_SYSTEM.步骤, 'NAMING_SYSTEM.步骤 是非空数组');
eq(M.NAMING_SYSTEM.步骤.length, 4, 'NAMING_SYSTEM.步骤 共 4 步');
has(M.NAMING_SYSTEM.步骤[0], '最长的碳链为主链', 'NAMING_SYSTEM.步骤[0] 记最长碳链');
has(M.NAMING_SYSTEM.步骤[0], '连有取代基数目多的碳链为主链', 'NAMING_SYSTEM.步骤[0] 记等长取舍');
has(M.NAMING_SYSTEM.步骤[1], '离取代基最近的一端为起点', 'NAMING_SYSTEM.步骤[1] 记编号起点');
has(M.NAMING_SYSTEM.步骤[2], '取代基名称写在主链名称的前面', 'NAMING_SYSTEM.步骤[2] 记书写顺序');
has(M.NAMING_SYSTEM.步骤[3], '用汉字数字表示取代基的个数', 'NAMING_SYSTEM.步骤[3] 记汉字数字');
has(M.NAMING_SYSTEM.示例, '2，3-二甲基己烷', 'NAMING_SYSTEM.示例');
has(M.NAMING_SYSTEM.要点, '主链名称、取代基名称、取代基个数、取代基位置', 'NAMING_SYSTEM.要点 记四要素');
has(M.NAMING_SYSTEM.caveat, '无分隔', 'NAMING_SYSTEM.caveat 记要素连排');

obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
arr(M.SECTION1_EXERCISES.items, 'SECTION1_EXERCISES.items 是非空数组');
eq(M.SECTION1_EXERCISES.items.length, 8, 'SECTION1_EXERCISES.items 共 8 题');
eq(M.SECTION1_EXERCISES.items[0].题号, 1, 'SECTION1_EXERCISES.items[0].题号');
has(M.SECTION1_EXERCISES.items[0].题干, '常温和光照的条件下可以与乙烷发生化学反应', 'SECTION1_EXERCISES.items[0].题干');
eq(M.SECTION1_EXERCISES.items[0].选项.length, 4, 'SECTION1_EXERCISES.items[0].选项 共 4 项');
has(M.SECTION1_EXERCISES.items[0].选项[2], 'Cl₂', 'SECTION1_EXERCISES.items[0].选项[2] 记 C 项');
has(M.SECTION1_EXERCISES.items[1].题干, '下列说法不正确的是', 'SECTION1_EXERCISES.items[1].题干');
has(M.SECTION1_EXERCISES.items[1].选项[2], '最多有 4 个原子共平面', 'SECTION1_EXERCISES.items[1].选项[2]');
has(M.SECTION1_EXERCISES.items[2].题干, '分子式只表示一种物质', 'SECTION1_EXERCISES.items[2].题干');
has(M.SECTION1_EXERCISES.items[2].选项[3], 'CH₂Cl₂', 'SECTION1_EXERCISES.items[2].选项[3]');
has(M.SECTION1_EXERCISES.items[3].题干, '与 2-甲基丁烷互为同系物', 'SECTION1_EXERCISES.items[3].题干');
has(M.SECTION1_EXERCISES.items[4].题干, '与 2，2-二甲基丁烷互为同分异构体', 'SECTION1_EXERCISES.items[4].题干');
has(M.SECTION1_EXERCISES.items[5].题干, '烹调油烟中含有十一烷', 'SECTION1_EXERCISES.items[5].题干');
has(M.SECTION1_EXERCISES.items[5].题干, '2，2，3，3-四甲基丁烷', 'SECTION1_EXERCISES.items[5].题干');
has(M.SECTION1_EXERCISES.items[6].题干, '一氯代物不存在同分异构体的烷烃有多少种', 'SECTION1_EXERCISES.items[6].题干');
has(M.SECTION1_EXERCISES.items[7].题干, '伯、仲、叔、季碳原子', 'SECTION1_EXERCISES.items[7].题干');
has(M.SECTION1_EXERCISES.items[7].题干, 'n₁=6，n₂=1，n₃=2，n₄=1', 'SECTION1_EXERCISES.items[7].题干 记示例');
has(M.SECTION1_EXERCISES.caveat, '选项顺序在 OCR 中错乱', 'SECTION1_EXERCISES.caveat 记选项错乱');

/* ===== 3. 烯炔层 11 常量 ===== */

obj(M.ALKENE_STRUCTURE, 'ALKENE_STRUCTURE 是对象');
eq(keysOf(M.ALKENE_STRUCTURE), '对象,英文,官能团,通式,代表物,杂化,键型,键角,平面,物理,化学,递变,caveat', 'ALKENE_STRUCTURE 键序列');
eq(M.ALKENE_STRUCTURE.对象, '烯烃的结构与性质', 'ALKENE_STRUCTURE.对象');
has(M.ALKENE_STRUCTURE.英文, '烯烃 alkene，乙烯 ethene', 'ALKENE_STRUCTURE.英文');
has(M.ALKENE_STRUCTURE.官能团, '烯烃的官能团是碳碳双键', 'ALKENE_STRUCTURE.官能团 记双键');
has(M.ALKENE_STRUCTURE.官能团, '炔烃含有碳碳三键', 'ALKENE_STRUCTURE.官能团 记三键');
has(M.ALKENE_STRUCTURE.通式, 'CₙH₂ₙ', 'ALKENE_STRUCTURE.通式');
eq(M.ALKENE_STRUCTURE.代表物, '乙烯是最简单的烯烃。', 'ALKENE_STRUCTURE.代表物');
has(M.ALKENE_STRUCTURE.杂化, 'sp² 杂化', 'ALKENE_STRUCTURE.杂化');
has(M.ALKENE_STRUCTURE.键型, '1 个 σ 键和 1 个 π 键', 'ALKENE_STRUCTURE.键型 记双键构成');
has(M.ALKENE_STRUCTURE.键角, '约为 120°', 'ALKENE_STRUCTURE.键角');
has(M.ALKENE_STRUCTURE.平面, '所有原子都位于同一平面', 'ALKENE_STRUCTURE.平面');
has(M.ALKENE_STRUCTURE.物理, '无色、稍有气味的气体', 'ALKENE_STRUCTURE.物理 记状态气味');
has(M.ALKENE_STRUCTURE.物理, '难溶于水', 'ALKENE_STRUCTURE.物理 记溶解性');
has(M.ALKENE_STRUCTURE.物理, '密度比空气的略小', 'ALKENE_STRUCTURE.物理 记密度');
has(M.ALKENE_STRUCTURE.化学, '具有可燃性', 'ALKENE_STRUCTURE.化学 记可燃性');
has(M.ALKENE_STRUCTURE.化学, '能被酸性高锰酸钾溶液氧化', 'ALKENE_STRUCTURE.化学 记氧化');
has(M.ALKENE_STRUCTURE.化学, '能发生加聚反应生成聚合物', 'ALKENE_STRUCTURE.化学 记加聚');
has(M.ALKENE_STRUCTURE.递变, '沸点也随分子中碳原子数的递增而逐渐升高', 'ALKENE_STRUCTURE.递变 记沸点');
has(M.ALKENE_STRUCTURE.递变, '能发生加成反应和氧化反应', 'ALKENE_STRUCTURE.递变 记同类性质');
has(M.ALKENE_STRUCTURE.caveat, '图 2-2', 'ALKENE_STRUCTURE.caveat 记图未保留');

obj(M.ALKENE_THINK, 'ALKENE_THINK 是对象');
eq(keysOf(M.ALKENE_THINK), '对象,items,caveat', 'ALKENE_THINK 键序列');
eq(M.ALKENE_THINK.对象, '思考与讨论：烯烃的加成与加聚', 'ALKENE_THINK.对象');
arr(M.ALKENE_THINK.items, 'ALKENE_THINK.items 是非空数组');
eq(M.ALKENE_THINK.items.length, 2, 'ALKENE_THINK.items 共 2 项');
eq(M.ALKENE_THINK.items[0].序号, 1, 'ALKENE_THINK.items[0].序号');
has(M.ALKENE_THINK.items[0].题干, '丙烯与氯化氢、丙烯与水的反应都可能有两种产物', 'ALKENE_THINK.items[0].题干 记提示语');
has(M.ALKENE_THINK.items[1].题干, '氯乙烯可以通过加聚反应生成聚氯乙烯', 'ALKENE_THINK.items[1].题干');
has(M.ALKENE_THINK.items[1].题干, '丙烯、异丁烯发生加聚反应', 'ALKENE_THINK.items[1].题干 记对象');
has(M.ALKENE_THINK.caveat, '「下列物质」待填清单在 OCR 中丢失', 'ALKENE_THINK.caveat 记清单丢失');

obj(M.CIS_TRANS, 'CIS_TRANS 是对象');
eq(keysOf(M.CIS_TRANS), '对象,成因,实例,顺式,反式,性质,caveat', 'CIS_TRANS 键序列');
eq(M.CIS_TRANS.对象, '烯烃的顺反异构', 'CIS_TRANS.对象');
has(M.CIS_TRANS.成因, '不能绕键轴旋转', 'CIS_TRANS.成因 记键轴旋转');
has(M.CIS_TRANS.成因, '空间排列方式不同', 'CIS_TRANS.成因 记空间排列');
has(M.CIS_TRANS.实例, '2-丁烯的每个双键碳原子都连接了不同的原子和原子团', 'CIS_TRANS.实例 记条件');
has(M.CIS_TRANS.实例, '两种不同的结构', 'CIS_TRANS.实例 记两种结构');
has(M.CIS_TRANS.顺式, '位于双键同一侧', 'CIS_TRANS.顺式');
has(M.CIS_TRANS.反式, '位于双键两侧', 'CIS_TRANS.反式');
has(M.CIS_TRANS.性质, '互为顺反异构体', 'CIS_TRANS.性质 记互为');
has(M.CIS_TRANS.性质, '化学性质基本相同', 'CIS_TRANS.性质 记化学性质');
has(M.CIS_TRANS.性质, '物理性质有一定的差异', 'CIS_TRANS.性质 记物理性质');
has(M.CIS_TRANS.caveat, '表头丢失', 'CIS_TRANS.caveat 记表头丢失');

obj(M.DIENE, 'DIENE 是对象');
eq(keysOf(M.DIENE), '对象,定义,实例,加成12,加成14,竞争,caveat', 'DIENE 键序列');
has(M.DIENE.对象, '二烯烃（资料卡片）', 'DIENE.对象');
has(M.DIENE.定义, '分子中含有两个碳碳双键的烯烃', 'DIENE.定义');
has(M.DIENE.定义, '1，3-丁二烯', 'DIENE.定义 记实例');
has(M.DIENE.实例, '1，2-加成', 'DIENE.实例 记 1,2-加成');
has(M.DIENE.实例, '1，4-加成', 'DIENE.实例 记 1,4-加成');
has(M.DIENE['加成12'], 'CH₂Cl—CHCl—CH=CH₂', 'DIENE.加成12 记产物');
has(M.DIENE['加成14'], 'CH₂Cl—CH=CH—CH₂Cl', 'DIENE.加成14 记产物');
has(M.DIENE.竞争, '是竞争反应', 'DIENE.竞争 记竞争');
has(M.DIENE.竞争, '取决于反应条件', 'DIENE.竞争 记条件');
has(M.DIENE.caveat, '结构式碎片化', 'DIENE.caveat 记碎片');

obj(M.ALKYNE_STRUCTURE, 'ALKYNE_STRUCTURE 是对象');
eq(keysOf(M.ALKYNE_STRUCTURE), '对象,英文,官能团,通式,代表物,物理,分子式,结构,杂化,键型,递变,caveat', 'ALKYNE_STRUCTURE 键序列');
eq(M.ALKYNE_STRUCTURE.对象, '乙炔的结构', 'ALKYNE_STRUCTURE.对象');
has(M.ALKYNE_STRUCTURE.英文, '炔烃 alkyne，乙炔 ethyne', 'ALKYNE_STRUCTURE.英文');
has(M.ALKYNE_STRUCTURE.官能团, '炔烃的官能团是碳碳三键', 'ALKYNE_STRUCTURE.官能团');
has(M.ALKYNE_STRUCTURE.通式, 'CₙH₂ₙ₋₂', 'ALKYNE_STRUCTURE.通式');
has(M.ALKYNE_STRUCTURE.代表物, '俗称电石气', 'ALKYNE_STRUCTURE.代表物 记俗名');
has(M.ALKYNE_STRUCTURE.物理, '无色、无臭的气体', 'ALKYNE_STRUCTURE.物理 记状态气味');
has(M.ALKYNE_STRUCTURE.物理, '微溶于水', 'ALKYNE_STRUCTURE.物理 记溶解性');
has(M.ALKYNE_STRUCTURE.物理, '易溶于有机溶剂', 'ALKYNE_STRUCTURE.物理 记有机溶剂');
has(M.ALKYNE_STRUCTURE.分子式, 'C₂H₂', 'ALKYNE_STRUCTURE.分子式 记分子式');
has(M.ALKYNE_STRUCTURE.分子式, 'CH≡CH', 'ALKYNE_STRUCTURE.分子式 记结构简式');
has(M.ALKYNE_STRUCTURE.结构, '直线形结构', 'ALKYNE_STRUCTURE.结构 记直线形');
has(M.ALKYNE_STRUCTURE.结构, '180°', 'ALKYNE_STRUCTURE.结构 记键角');
has(M.ALKYNE_STRUCTURE.杂化, 'sp 杂化', 'ALKYNE_STRUCTURE.杂化');
has(M.ALKYNE_STRUCTURE.键型, '1 个 σ 键和 2 个 π 键', 'ALKYNE_STRUCTURE.键型 记三键构成');
has(M.ALKYNE_STRUCTURE.递变, '沸点也随分子中碳原子数的递增而逐渐升高', 'ALKYNE_STRUCTURE.递变');
has(M.ALKYNE_STRUCTURE.caveat, '三键符号与「≡CH」丢失', 'ALKYNE_STRUCTURE.caveat 记符号丢失');

obj(M.ALKYNE_PREPARE, 'ALKYNE_PREPARE 是对象');
eq(keysOf(M.ALKYNE_PREPARE), '对象,原理,方程式,速率,杂质,安全,装置,caveat', 'ALKYNE_PREPARE 键序列');
eq(M.ALKYNE_PREPARE.对象, '乙炔的实验室制取', 'ALKYNE_PREPARE.对象');
has(M.ALKYNE_PREPARE.原理, '电石（CaC₂）与水反应', 'ALKYNE_PREPARE.原理 记电石');
has(M.ALKYNE_PREPARE.方程式, 'CaC₂ + 2H₂O → Ca(OH)₂ + CH≡CH↑', 'ALKYNE_PREPARE.方程式');
has(M.ALKYNE_PREPARE.速率, '可用饱和氯化钠溶液代替水', 'ALKYNE_PREPARE.速率 记饱和食盐水');
has(M.ALKYNE_PREPARE.速率, '反应非常剧烈', 'ALKYNE_PREPARE.速率 记剧烈');
has(M.ALKYNE_PREPARE.杂质, '硫化氢等杂质气体', 'ALKYNE_PREPARE.杂质 记硫化氢');
has(M.ALKYNE_PREPARE.杂质, '可用硫酸铜溶液吸收', 'ALKYNE_PREPARE.杂质 记硫酸铜');
has(M.ALKYNE_PREPARE.安全, '点燃前要检验纯度，防止爆炸', 'ALKYNE_PREPARE.安全');
has(M.ALKYNE_PREPARE.装置, '圆底烧瓶', 'ALKYNE_PREPARE.装置 记圆底烧瓶');
has(M.ALKYNE_PREPARE.装置, '分液漏斗的活塞', 'ALKYNE_PREPARE.装置 记分液漏斗');
has(M.ALKYNE_PREPARE.装置, '换上尖嘴导管', 'ALKYNE_PREPARE.装置 记尖嘴导管');
has(M.ALKYNE_PREPARE.caveat, '四个栏目标签在 OCR 中只剩文字', 'ALKYNE_PREPARE.caveat 记标签丢失');

obj(M.ALKYNE_CHEM, 'ALKYNE_CHEM 是对象');
eq(keysOf(M.ALKYNE_CHEM), '对象,加成,分步,燃烧,氧炔焰,加氢,加氯化氢,加水,聚合,同类,caveat', 'ALKYNE_CHEM 键序列');
eq(M.ALKYNE_CHEM.对象, '乙炔的化学性质', 'ALKYNE_CHEM.对象');
has(M.ALKYNE_CHEM.加成, '不饱和的碳碳三键', 'ALKYNE_CHEM.加成 记三键');
has(M.ALKYNE_CHEM.加成, '乙炔能与溴发生加成反应', 'ALKYNE_CHEM.加成 记溴');
has(M.ALKYNE_CHEM.分步, '1，2-二溴乙烯', 'ALKYNE_CHEM.分步 记第一步产物');
has(M.ALKYNE_CHEM.分步, '1，1，2，2-四溴乙烷', 'ALKYNE_CHEM.分步 记第二步产物');
has(M.ALKYNE_CHEM.燃烧, '氧炔焰的温度可超过 3 000 ℃', 'ALKYNE_CHEM.燃烧 记温度');
has(M.ALKYNE_CHEM.燃烧, '放出大量的热', 'ALKYNE_CHEM.燃烧 记放热');
has(M.ALKYNE_CHEM.氧炔焰, '焊接或切割金属', 'ALKYNE_CHEM.氧炔焰');
has(M.ALKYNE_CHEM.加氢, 'CH≡CH + H₂ → CH₂=CH₂', 'ALKYNE_CHEM.加氢');
has(M.ALKYNE_CHEM.加氯化氢, 'CH≡CH + HCl → CH₂=CH—Cl', 'ALKYNE_CHEM.加氯化氢');
has(M.ALKYNE_CHEM.加水, 'CH≡CH + H₂O → CH₃—CHO', 'ALKYNE_CHEM.加水');
has(M.ALKYNE_CHEM.聚合, '终于合成了聚乙炔', 'ALKYNE_CHEM.聚合 记聚乙炔');
has(M.ALKYNE_CHEM.聚合, '可用于制备导电高分子材料', 'ALKYNE_CHEM.聚合 记用途');
has(M.ALKYNE_CHEM.同类, '都含有碳碳三键官能团', 'ALKYNE_CHEM.同类 记三键');
has(M.ALKYNE_CHEM.同类, '能发生加成反应和氧化反应', 'ALKYNE_CHEM.同类 记反应类型');
has(M.ALKYNE_CHEM.caveat, '脚注①', 'ALKYNE_CHEM.caveat 记脚注');

obj(M.ALKYNE_THINK, 'ALKYNE_THINK 是对象');
eq(keysOf(M.ALKYNE_THINK), '对象,items,caveat', 'ALKYNE_THINK 键序列');
eq(M.ALKYNE_THINK.对象, '思考与讨论：炔烃的同分异构与加氢', 'ALKYNE_THINK.对象');
arr(M.ALKYNE_THINK.items, 'ALKYNE_THINK.items 是非空数组');
eq(M.ALKYNE_THINK.items.length, 3, 'ALKYNE_THINK.items 共 3 项');
eq(M.ALKYNE_THINK.items[0].序号, 1, 'ALKYNE_THINK.items[0].序号');
has(M.ALKYNE_THINK.items[0].题干, '戊炔所有属于炔烃的同分异构体', 'ALKYNE_THINK.items[0].题干');
has(M.ALKYNE_THINK.items[1].题干, '1-丁炔与足量氢气完全反应', 'ALKYNE_THINK.items[1].题干');
has(M.ALKYNE_THINK.items[2].题干, '2-甲基戊烷', 'ALKYNE_THINK.items[2].题干');
eq(M.ALKYNE_THINK.caveat, '无异常。', 'ALKYNE_THINK.caveat');

obj(M.CONDUCTIVE_POLYMER, 'CONDUCTIVE_POLYMER 是对象');
eq(keysOf(M.CONDUCTIVE_POLYMER), '对象,诺贝尔,发现,掺杂,原理,应用,caveat', 'CONDUCTIVE_POLYMER 键序列');
has(M.CONDUCTIVE_POLYMER.对象, '导电高分子（科学·技术·社会）', 'CONDUCTIVE_POLYMER.对象');
has(M.CONDUCTIVE_POLYMER.诺贝尔, '2000 年的诺贝尔化学奖', 'CONDUCTIVE_POLYMER.诺贝尔 记年份');
has(M.CONDUCTIVE_POLYMER.诺贝尔, '白川英树', 'CONDUCTIVE_POLYMER.诺贝尔 记白川英树');
has(M.CONDUCTIVE_POLYMER.诺贝尔, '黑格', 'CONDUCTIVE_POLYMER.诺贝尔 记黑格');
has(M.CONDUCTIVE_POLYMER.诺贝尔, '麦克迪尔米德', 'CONDUCTIVE_POLYMER.诺贝尔 记麦克迪尔米德');
has(M.CONDUCTIVE_POLYMER.发现, '错误地提高了催化剂的用量', 'CONDUCTIVE_POLYMER.发现 记误操作');
has(M.CONDUCTIVE_POLYMER.发现, '银白色发亮的膜状物', 'CONDUCTIVE_POLYMER.发现 记现象');
has(M.CONDUCTIVE_POLYMER.掺杂, '掺杂 I₂ 的聚乙炔', 'CONDUCTIVE_POLYMER.掺杂 记碘掺杂');
has(M.CONDUCTIVE_POLYMER.掺杂, '具有与金属材料一样的导电性', 'CONDUCTIVE_POLYMER.掺杂 记导电性');
has(M.CONDUCTIVE_POLYMER.原理, '共轭大 π 键体系为电荷传递提供了通路', 'CONDUCTIVE_POLYMER.原理 记通路');
has(M.CONDUCTIVE_POLYMER.原理, '聚苯胺、聚苯', 'CONDUCTIVE_POLYMER.原理 记实例');
has(M.CONDUCTIVE_POLYMER.应用, '移动电子设备的开关', 'CONDUCTIVE_POLYMER.应用 记开关');
has(M.CONDUCTIVE_POLYMER.应用, '隐形涂料', 'CONDUCTIVE_POLYMER.应用 记隐形涂料');
has(M.CONDUCTIVE_POLYMER.caveat, '双栏严重交错', 'CONDUCTIVE_POLYMER.caveat 记双栏');

obj(M.RESEARCH_PRACTICE, 'RESEARCH_PRACTICE 是对象');
eq(keysOf(M.RESEARCH_PRACTICE), '对象,研究目的,研究任务,结果与讨论,caveat', 'RESEARCH_PRACTICE 键序列');
has(M.RESEARCH_PRACTICE.对象, '研究与实践：乙烯的生产和应用', 'RESEARCH_PRACTICE.对象');
has(M.RESEARCH_PRACTICE.研究目的, '衡量一个国家石油化工发展水平的重要标志', 'RESEARCH_PRACTICE.研究目的');
arr(M.RESEARCH_PRACTICE.研究任务, 'RESEARCH_PRACTICE.研究任务 是非空数组');
eq(M.RESEARCH_PRACTICE.研究任务.length, 3, 'RESEARCH_PRACTICE.研究任务 共 3 项');
has(M.RESEARCH_PRACTICE.研究任务[0], '我国乙烯工程的基本规模情况', 'RESEARCH_PRACTICE.研究任务[0]');
has(M.RESEARCH_PRACTICE.研究任务[1], '有关衣食住行的哪些产品', 'RESEARCH_PRACTICE.研究任务[1]');
has(M.RESEARCH_PRACTICE.研究任务[2], '搭建这些有机化合物的分子结构模型', 'RESEARCH_PRACTICE.研究任务[2]');
arr(M.RESEARCH_PRACTICE['结果与讨论'], 'RESEARCH_PRACTICE.结果与讨论 是非空数组');
eq(M.RESEARCH_PRACTICE['结果与讨论'].length, 2, 'RESEARCH_PRACTICE.结果与讨论 共 2 项');
has(M.RESEARCH_PRACTICE['结果与讨论'][0], '技术进步的重要性', 'RESEARCH_PRACTICE.结果与讨论[0]');
has(M.RESEARCH_PRACTICE['结果与讨论'][1], '创造我们美好生活的意义', 'RESEARCH_PRACTICE.结果与讨论[1]');
has(M.RESEARCH_PRACTICE.caveat, '120 万吨', 'RESEARCH_PRACTICE.caveat 记图注');

obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
arr(M.SECTION2_EXERCISES.items, 'SECTION2_EXERCISES.items 是非空数组');
eq(M.SECTION2_EXERCISES.items.length, 7, 'SECTION2_EXERCISES.items 共 7 题');
eq(M.SECTION2_EXERCISES.items[0].题号, 1, 'SECTION2_EXERCISES.items[0].题号');
has(M.SECTION2_EXERCISES.items[0].题干, '互为同分异构体的是', 'SECTION2_EXERCISES.items[0].题干');
has(M.SECTION2_EXERCISES.items[0].选项[2], 'CH₂=CH—C(CH₃)=CH₂', 'SECTION2_EXERCISES.items[0].选项[2]');
has(M.SECTION2_EXERCISES.items[1].题干, '下列说法正确的是', 'SECTION2_EXERCISES.items[1].题干');
has(M.SECTION2_EXERCISES.items[1].选项[0], '乙烯和乙炔都是直线形分子', 'SECTION2_EXERCISES.items[1].选项[0]');
has(M.SECTION2_EXERCISES.items[1].选项[2], '极性键和非极性键', 'SECTION2_EXERCISES.items[1].选项[2]');
has(M.SECTION2_EXERCISES.items[2].题干, '不属于加成反应的是', 'SECTION2_EXERCISES.items[2].题干');
has(M.SECTION2_EXERCISES.items[2].选项[3], '1-丁炔使酸性高锰酸钾溶液褪色', 'SECTION2_EXERCISES.items[2].选项[3]');
has(M.SECTION2_EXERCISES.items[3].题干, '它与乙烯的关系是', 'SECTION2_EXERCISES.items[3].题干');
has(M.SECTION2_EXERCISES.items[3].题干, '位于同一平面内的碳原子最多有', 'SECTION2_EXERCISES.items[3].题干');
has(M.SECTION2_EXERCISES.items[4].题干, '塑料包扎绳的主要材料聚丙烯', 'SECTION2_EXERCISES.items[4].题干');
has(M.SECTION2_EXERCISES.items[5].题干, '3-己酮', 'SECTION2_EXERCISES.items[5].题干');
has(M.SECTION2_EXERCISES.items[6].题干, '完全燃烧 0.70 g 某有机化合物', 'SECTION2_EXERCISES.items[6].题干');
has(M.SECTION2_EXERCISES.items[6].题干, '相对分子质量为 70', 'SECTION2_EXERCISES.items[6].题干 记相对分子质量');
has(M.SECTION2_EXERCISES.caveat, '结构式全部碎片化', 'SECTION2_EXERCISES.caveat 记碎片化');

/* ===== 4. 芳烃层 8 常量 ===== */

obj(M.BENZENE_PHYSICAL, 'BENZENE_PHYSICAL 是对象');
eq(keysOf(M.BENZENE_PHYSICAL), '对象,定义,物理,沸点,熔点,密度,用途,caveat', 'BENZENE_PHYSICAL 键序列');
eq(M.BENZENE_PHYSICAL.对象, '苯的物理性质', 'BENZENE_PHYSICAL.对象');
has(M.BENZENE_PHYSICAL.定义, '苯环', 'BENZENE_PHYSICAL.定义 记苯环');
has(M.BENZENE_PHYSICAL.定义, '苯是最简单的芳香烃', 'BENZENE_PHYSICAL.定义 记最简单');
has(M.BENZENE_PHYSICAL.物理, '无色、有特殊气味的液体', 'BENZENE_PHYSICAL.物理 记状态气味');
has(M.BENZENE_PHYSICAL.物理, '有毒，不溶于水', 'BENZENE_PHYSICAL.物理 记毒性溶解性');
has(M.BENZENE_PHYSICAL.沸点, '80.1 ℃', 'BENZENE_PHYSICAL.沸点');
has(M.BENZENE_PHYSICAL.沸点, '易挥发', 'BENZENE_PHYSICAL.沸点 记易挥发');
has(M.BENZENE_PHYSICAL.熔点, '5.5 ℃', 'BENZENE_PHYSICAL.熔点');
has(M.BENZENE_PHYSICAL.密度, '0.88 g/cm³', 'BENZENE_PHYSICAL.密度');
has(M.BENZENE_PHYSICAL.用途, '重要的化工原料和有机溶剂', 'BENZENE_PHYSICAL.用途');
has(M.BENZENE_PHYSICAL.caveat, 'arene', 'BENZENE_PHYSICAL.caveat 记英文残留');

obj(M.BENZENE_STRUCTURE, 'BENZENE_STRUCTURE 是对象');
eq(keysOf(M.BENZENE_STRUCTURE), '对象,实验,现象,萃取,推测,矛盾,构型,键长,大π键,caveat', 'BENZENE_STRUCTURE 键序列');
eq(M.BENZENE_STRUCTURE.对象, '苯的分子结构', 'BENZENE_STRUCTURE.对象');
has(M.BENZENE_STRUCTURE.实验, '【实验 2-1】', 'BENZENE_STRUCTURE.实验 记实验编号');
has(M.BENZENE_STRUCTURE.实验, '酸性高锰酸钾溶液和溴水', 'BENZENE_STRUCTURE.实验 记试剂');
has(M.BENZENE_STRUCTURE.现象, '不能被酸性高锰酸钾溶液氧化', 'BENZENE_STRUCTURE.现象 记高锰酸钾');
has(M.BENZENE_STRUCTURE.现象, '也不与溴水反应', 'BENZENE_STRUCTURE.现象 记溴水');
has(M.BENZENE_STRUCTURE.萃取, '溴在苯中的溶解度比在水中的大', 'BENZENE_STRUCTURE.萃取 记溶解度');
has(M.BENZENE_STRUCTURE.推测, 'C₆H₆', 'BENZENE_STRUCTURE.推测 记分子式');
has(M.BENZENE_STRUCTURE.推测, '不饱和程度很大', 'BENZENE_STRUCTURE.推测 记不饱和度');
has(M.BENZENE_STRUCTURE.矛盾, '化学性质与烯烃和炔烃有很大差别', 'BENZENE_STRUCTURE.矛盾');
has(M.BENZENE_STRUCTURE.构型, '平面正六边形结构', 'BENZENE_STRUCTURE.构型 记正六边形');
has(M.BENZENE_STRUCTURE.构型, 'sp² 杂化', 'BENZENE_STRUCTURE.构型 记杂化');
has(M.BENZENE_STRUCTURE.构型, '键间夹角均为 120°', 'BENZENE_STRUCTURE.构型 记键角');
has(M.BENZENE_STRUCTURE.键长, '139 pm', 'BENZENE_STRUCTURE.键长 记键长');
has(M.BENZENE_STRUCTURE.键长, '介于碳碳单键和碳碳双键的键长之间', 'BENZENE_STRUCTURE.键长 记介于');
has(M.BENZENE_STRUCTURE['大π键'], '相互平行重叠形成大 π 键', 'BENZENE_STRUCTURE.大π键 记平行重叠');
has(M.BENZENE_STRUCTURE['大π键'], '对称分布在苯环平面的上下两侧', 'BENZENE_STRUCTURE.大π键 记分布');
has(M.BENZENE_STRUCTURE.caveat, '图 2-10', 'BENZENE_STRUCTURE.caveat 记图未保留');

obj(M.BENZENE_CHEM, 'BENZENE_CHEM 是对象');
eq(keysOf(M.BENZENE_CHEM), '对象,稳定性,燃烧,取代,溴苯,硝化,硝基苯,磺化,加成,caveat', 'BENZENE_CHEM 键序列');
eq(M.BENZENE_CHEM.对象, '苯的化学性质', 'BENZENE_CHEM.对象');
has(M.BENZENE_CHEM.稳定性, '大 π 键比较稳定', 'BENZENE_CHEM.稳定性 记大 π 键');
has(M.BENZENE_CHEM.稳定性, '不易发生烯烃和炔烃所容易发生的加成反应', 'BENZENE_CHEM.稳定性 记不易加成');
has(M.BENZENE_CHEM.燃烧, '在空气里燃烧会产生浓重的黑烟', 'BENZENE_CHEM.燃烧 记黑烟');
has(M.BENZENE_CHEM.燃烧, '有可燃性', 'BENZENE_CHEM.燃烧 记可燃性');
has(M.BENZENE_CHEM.取代, 'FeBr₃ 催化', 'BENZENE_CHEM.取代 记催化剂');
has(M.BENZENE_CHEM.取代, '生成溴苯', 'BENZENE_CHEM.取代 记产物');
has(M.BENZENE_CHEM.溴苯, '无色液体', 'BENZENE_CHEM.溴苯 记状态');
has(M.BENZENE_CHEM.溴苯, '密度比水的大', 'BENZENE_CHEM.溴苯 记密度');
has(M.BENZENE_CHEM.硝化, '50~60 ℃', 'BENZENE_CHEM.硝化 记温度');
has(M.BENZENE_CHEM.硝化, '生成硝基苯', 'BENZENE_CHEM.硝化 记产物');
has(M.BENZENE_CHEM.硝基苯, '苦杏仁气味', 'BENZENE_CHEM.硝基苯 记气味');
has(M.BENZENE_CHEM.硝基苯, '密度比水的大', 'BENZENE_CHEM.硝基苯 记密度');
has(M.BENZENE_CHEM.磺化, '70~80 ℃', 'BENZENE_CHEM.磺化 记温度');
has(M.BENZENE_CHEM.磺化, '苯磺酸', 'BENZENE_CHEM.磺化 记产物');
has(M.BENZENE_CHEM.磺化, '制备合成洗涤剂', 'BENZENE_CHEM.磺化 记用途');
has(M.BENZENE_CHEM.加成, 'Pt、Ni 等为催化剂', 'BENZENE_CHEM.加成 记催化剂');
has(M.BENZENE_CHEM.加成, '生成环己烷', 'BENZENE_CHEM.加成 记产物');
has(M.BENZENE_CHEM.caveat, '苯环结构式全部丢失', 'BENZENE_CHEM.caveat 记结构式丢失');

obj(M.KEKULE, 'KEKULE 是对象');
eq(keysOf(M.KEKULE), '对象,人物,凯库勒式,矛盾,研究,现状,caveat', 'KEKULE 键序列');
has(M.KEKULE.对象, '凯库勒和苯的分子结构', 'KEKULE.对象');
has(M.KEKULE.人物, '1829—1896', 'KEKULE.人物 记生卒年');
has(M.KEKULE.人物, '德国有机化学家', 'KEKULE.人物 记国籍身份');
has(M.KEKULE.凯库勒式, '被称为凯库勒式', 'KEKULE.凯库勒式 记命名');
has(M.KEKULE.矛盾, '邻二氯苯应该有如下两种不同的结构', 'KEKULE.矛盾 记邻二氯苯');
has(M.KEKULE.矛盾, '实际上并不存在两种不同的邻二氯苯', 'KEKULE.矛盾 记实际只有一种');
has(M.KEKULE.研究, '形成了闭合的大 π 键', 'KEKULE.研究 记大 π 键');
has(M.KEKULE.现状, '六边形内画圆圈的方式', 'KEKULE.现状 记圆圈式');
has(M.KEKULE.caveat, '双栏严重交错', 'KEKULE.caveat 记双栏');

obj(M.HOMOLOG_BENZENE, 'HOMOLOG_BENZENE 是对象');
eq(keysOf(M.HOMOLOG_BENZENE), '对象,定义,通式,物理,表2_2,共性,caveat', 'HOMOLOG_BENZENE 键序列');
eq(M.HOMOLOG_BENZENE.对象, '苯的同系物', 'HOMOLOG_BENZENE.对象');
has(M.HOMOLOG_BENZENE.定义, '苯环上的氢原子被烷基取代', 'HOMOLOG_BENZENE.定义 记烷基取代');
has(M.HOMOLOG_BENZENE.通式, 'CₙH₂ₙ₋₆', 'HOMOLOG_BENZENE.通式');
has(M.HOMOLOG_BENZENE.物理, '类似苯的气味的无色液体', 'HOMOLOG_BENZENE.物理 记状态气味');
has(M.HOMOLOG_BENZENE.物理, '不溶于水，易溶于有机溶剂', 'HOMOLOG_BENZENE.物理 记溶解性');
has(M.HOMOLOG_BENZENE.物理, '密度比水的小', 'HOMOLOG_BENZENE.物理 记密度');
arr(M.HOMOLOG_BENZENE.表2_2, 'HOMOLOG_BENZENE.表2_2 是非空数组');
eq(M.HOMOLOG_BENZENE.表2_2.length, 6, 'HOMOLOG_BENZENE.表2_2 共 6 项');
has(M.HOMOLOG_BENZENE.表2_2[0], '0.88', 'HOMOLOG_BENZENE.表2_2[0] 记苯密度');
has(M.HOMOLOG_BENZENE.表2_2[1], '0.867', 'HOMOLOG_BENZENE.表2_2[1] 记甲苯密度');
has(M.HOMOLOG_BENZENE.表2_2[3], '0.880', 'HOMOLOG_BENZENE.表2_2[3] 记邻二甲苯密度');
has(M.HOMOLOG_BENZENE.表2_2[4], '0.864', 'HOMOLOG_BENZENE.表2_2[4] 记间二甲苯密度');
has(M.HOMOLOG_BENZENE.表2_2[5], '0.861', 'HOMOLOG_BENZENE.表2_2[5] 记对二甲苯密度');
has(M.HOMOLOG_BENZENE.共性, '溴代、硝化和催化加氢反应', 'HOMOLOG_BENZENE.共性 记三类反应');
has(M.HOMOLOG_BENZENE.共性, '苯环与烷基的相互作用', 'HOMOLOG_BENZENE.共性 记相互作用');
has(M.HOMOLOG_BENZENE.caveat, '熔点、沸点两列数值全部丢失', 'HOMOLOG_BENZENE.caveat 记缺数');

obj(M.TOLUENE, 'TOLUENE 是对象');
eq(keysOf(M.TOLUENE), '对象,结构,相互作用,实验,硝化,TNT,思考与讨论,caveat', 'TOLUENE 键序列');
eq(M.TOLUENE.对象, '甲苯', 'TOLUENE.对象');
has(M.TOLUENE.结构, '苯环和甲基', 'TOLUENE.结构 记两部分');
has(M.TOLUENE.结构, '与苯和甲烷有相似之处', 'TOLUENE.结构 记相似');
has(M.TOLUENE.相互作用, '邻、对位的氢原子活化而易被取代', 'TOLUENE.相互作用 记邻对位');
has(M.TOLUENE.相互作用, '苯环也使甲基活化', 'TOLUENE.相互作用 记甲基活化');
has(M.TOLUENE.实验, '【实验 2-2】', 'TOLUENE.实验 记实验编号');
has(M.TOLUENE.实验, '各加入几滴溴水', 'TOLUENE.实验 记溴水');
has(M.TOLUENE.硝化, '一硝基取代物、二硝基取代物和三硝基取代物', 'TOLUENE.硝化 记三种取代物');
has(M.TOLUENE.硝化, '硝基取代的位置均以甲基的邻、对位为主', 'TOLUENE.硝化 记位置');
has(M.TOLUENE.TNT, '2，4，6-三硝基甲苯', 'TOLUENE.TNT 记名称');
has(M.TOLUENE.TNT, '梯恩梯（TNT）', 'TOLUENE.TNT 记俗称');
has(M.TOLUENE.TNT, '淡黄色晶体', 'TOLUENE.TNT 记状态颜色');
has(M.TOLUENE.TNT, '烈性炸药', 'TOLUENE.TNT 记用途');
arr(M.TOLUENE['思考与讨论'], 'TOLUENE.思考与讨论 是非空数组');
eq(M.TOLUENE['思考与讨论'].length, 4, 'TOLUENE.思考与讨论 共 4 项');
has(M.TOLUENE['思考与讨论'][0], '甲苯与氯气能发生类似甲烷与氯气的取代反应', 'TOLUENE.思考与讨论[0]');
has(M.TOLUENE['思考与讨论'][1], '一溴代甲苯', 'TOLUENE.思考与讨论[1]');
has(M.TOLUENE['思考与讨论'][2], '甲苯与氢气能发生类似苯与氢气的加成反应', 'TOLUENE.思考与讨论[2]');
has(M.TOLUENE['思考与讨论'][3], '你能得出什么结论', 'TOLUENE.思考与讨论[3]');
has(M.TOLUENE.caveat, '表头「实验内容」与「续表」分隔丢失', 'TOLUENE.caveat 记表头丢失');

obj(M.FUSED_RING, 'FUSED_RING 是对象');
eq(keysOf(M.FUSED_RING), '对象,定义,萘,蒽,caveat', 'FUSED_RING 键序列');
has(M.FUSED_RING.对象, '稠环芳香烃——萘、蒽', 'FUSED_RING.对象');
has(M.FUSED_RING.定义, '共用相邻的两个碳原子', 'FUSED_RING.定义 记共用碳原子');
has(M.FUSED_RING.定义, '两个或两个以上的苯环', 'FUSED_RING.定义 记苯环数');
has(M.FUSED_RING.萘, 'C₁₀H₈', 'FUSED_RING.萘 记分子式');
has(M.FUSED_RING.萘, '熔点 80 ℃', 'FUSED_RING.萘 记熔点');
has(M.FUSED_RING.萘, '易升华', 'FUSED_RING.萘 记升华');
has(M.FUSED_RING.萘, '现已不再使用', 'FUSED_RING.萘 记停用');
has(M.FUSED_RING.蒽, 'C₁₄H₁₀', 'FUSED_RING.蒽 记分子式');
has(M.FUSED_RING.蒽, '合成染料的重要原料', 'FUSED_RING.蒽 记用途');
has(M.FUSED_RING.caveat, '结构式未保留', 'FUSED_RING.caveat 记结构式未保留');

obj(M.SECTION3_EXERCISES, 'SECTION3_EXERCISES 是对象');
eq(keysOf(M.SECTION3_EXERCISES), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
eq(M.SECTION3_EXERCISES.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
arr(M.SECTION3_EXERCISES.items, 'SECTION3_EXERCISES.items 是非空数组');
eq(M.SECTION3_EXERCISES.items.length, 11, 'SECTION3_EXERCISES.items 共 11 题');
eq(M.SECTION3_EXERCISES.items[0].题号, 1, 'SECTION3_EXERCISES.items[0].题号');
has(M.SECTION3_EXERCISES.items[0].题干, '不溶于水，且密度小于水的是', 'SECTION3_EXERCISES.items[0].题干');
has(M.SECTION3_EXERCISES.items[0].选项[0], '乙酸', 'SECTION3_EXERCISES.items[0].选项[0]');
has(M.SECTION3_EXERCISES.items[0].选项[3], '四氯化碳', 'SECTION3_EXERCISES.items[0].选项[3]');
has(M.SECTION3_EXERCISES.items[1].题干, '所有原子不可能位于同一平面的是', 'SECTION3_EXERCISES.items[1].题干');
has(M.SECTION3_EXERCISES.items[1].选项[3], 'C₇H₈（甲苯）', 'SECTION3_EXERCISES.items[1].选项[3]');
has(M.SECTION3_EXERCISES.items[2].题干, '反应的类型判断不正确的是', 'SECTION3_EXERCISES.items[2].题干');
has(M.SECTION3_EXERCISES.items[3].题干, '属于苯的同系物的是', 'SECTION3_EXERCISES.items[3].题干');
has(M.SECTION3_EXERCISES.items[4].题干, '可被用于鉴别苯和甲苯的是', 'SECTION3_EXERCISES.items[4].题干');
has(M.SECTION3_EXERCISES.items[4].选项[2], '酸性高锰酸钾溶液', 'SECTION3_EXERCISES.items[4].选项[2]');
has(M.SECTION3_EXERCISES.items[5].题干, '分子式均为 C₈H₁₀', 'SECTION3_EXERCISES.items[5].题干');
has(M.SECTION3_EXERCISES.items[5].题干, '苯环上的一氯代物只有一种', 'SECTION3_EXERCISES.items[5].题干');
has(M.SECTION3_EXERCISES.items[6].题干, '苯的同系物的名称不正确的是', 'SECTION3_EXERCISES.items[6].题干');
has(M.SECTION3_EXERCISES.items[6].选项[0], '1，3，4-三甲苯', 'SECTION3_EXERCISES.items[6].选项[0]');
has(M.SECTION3_EXERCISES.items[7].题干, '烟草的焦油中含有一种强烈的致癌物', 'SECTION3_EXERCISES.items[7].题干');
has(M.SECTION3_EXERCISES.items[8].题干, 'CO₂ 和 H₂O 的物质的量之比为 8∶5', 'SECTION3_EXERCISES.items[8].题干');
has(M.SECTION3_EXERCISES.items[9].题干, '由芳香烃 A 可以合成两种有机化合物 B 和 C', 'SECTION3_EXERCISES.items[9].题干');
has(M.SECTION3_EXERCISES.items[10].题干, '甲苯在 KMnO₄/H⁺ 条件下生成苯甲酸', 'SECTION3_EXERCISES.items[10].题干');
has(M.SECTION3_EXERCISES.items[10].题干, 'C₁₁H₁₆', 'SECTION3_EXERCISES.items[10].题干 记分子式');
has(M.SECTION3_EXERCISES.caveat, '第 1 题 B、C 两选项丢失', 'SECTION3_EXERCISES.caveat 记选项丢失');

/* ===== 5. 综合 3 常量 ===== */

obj(M.INTEGRATION, 'INTEGRATION 是对象');
eq(keysOf(M.INTEGRATION), '对象,一组成结构性质,二转化规律,caveat', 'INTEGRATION 键序列');
eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
has(M.INTEGRATION['一组成结构性质'], '碳原子的饱和程度和化学键的类型是认识烃类化学性质的主要依据', 'INTEGRATION.一组成结构性质 记依据');
has(M.INTEGRATION['一组成结构性质'], '碳原子的饱和程度下降', 'INTEGRATION.一组成结构性质 记纵轴');
has(M.INTEGRATION['一组成结构性质'], 'sp³、sp²、sp', 'INTEGRATION.一组成结构性质 记三种杂化');
has(M.INTEGRATION['一组成结构性质'], '键长介于单键和双键之间的特殊的键', 'INTEGRATION.一组成结构性质 记特殊键');
has(M.INTEGRATION['二转化规律'], '要求举例写出相应的化学方程式', 'INTEGRATION.二转化规律 记要求');
has(M.INTEGRATION['二转化规律'], '烷烃、醇、烯烃、卤代烃、聚合物、炔烃、醛、硝基化合物', 'INTEGRATION.二转化规律 记八个类别');
has(M.INTEGRATION['二转化规律'], '官能团和化学键的变化', 'INTEGRATION.二转化规律 记变化分析');
has(M.INTEGRATION.caveat, '箭头全部丢失', 'INTEGRATION.caveat 记箭头丢失');

obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
eq(M.REVIEW_EXERCISES.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
arr(M.REVIEW_EXERCISES.items, 'REVIEW_EXERCISES.items 是非空数组');
eq(M.REVIEW_EXERCISES.items.length, 11, 'REVIEW_EXERCISES.items 共 11 题');
eq(M.REVIEW_EXERCISES.items[0].题号, 1, 'REVIEW_EXERCISES.items[0].题号');
has(M.REVIEW_EXERCISES.items[0].题干, '可以用分液漏斗分离的一组混合物', 'REVIEW_EXERCISES.items[0].题干');
has(M.REVIEW_EXERCISES.items[0].选项[2], '苯和水', 'REVIEW_EXERCISES.items[0].选项[2]');
has(M.REVIEW_EXERCISES.items[1].题干, '①甲烷、②乙烯、③乙炔、④苯、⑤甲苯', 'REVIEW_EXERCISES.items[1].题干 记五种物质');
has(M.REVIEW_EXERCISES.items[1].题干, '又能使溴的四氯化碳溶液褪色', 'REVIEW_EXERCISES.items[1].题干');
has(M.REVIEW_EXERCISES.items[2].题干, '所有碳原子不可能位于同一平面', 'REVIEW_EXERCISES.items[2].题干');
has(M.REVIEW_EXERCISES.items[3].题干, '含有两种处于不同化学环境的氢原子', 'REVIEW_EXERCISES.items[3].题干');
has(M.REVIEW_EXERCISES.items[3].选项[0], 'CH₃—C(CH₃)₂—CH₃', 'REVIEW_EXERCISES.items[3].选项[0]');
has(M.REVIEW_EXERCISES.items[4].题干, '其有机产物含有两个官能团', 'REVIEW_EXERCISES.items[4].题干');
has(M.REVIEW_EXERCISES.items[4].选项[0], '1 mol 乙炔与 2 mol 溴发生加成反应', 'REVIEW_EXERCISES.items[4].选项[0]');
has(M.REVIEW_EXERCISES.items[5].题干, '完全燃烧 1.00 g 某脂肪烃', 'REVIEW_EXERCISES.items[5].题干 记质量');
has(M.REVIEW_EXERCISES.items[5].题干, '相对分子质量为 100', 'REVIEW_EXERCISES.items[5].题干 记相对分子质量');
has(M.REVIEW_EXERCISES.items[5].选项[0], 'C₇H₁₆', 'REVIEW_EXERCISES.items[5].选项[0]');
has(M.REVIEW_EXERCISES.items[6].题干, 'C—H 发生断裂的是', 'REVIEW_EXERCISES.items[6].题干');
has(M.REVIEW_EXERCISES.items[7].题干, '在甲苯中加入少量紫红色的酸性高锰酸钾溶液', 'REVIEW_EXERCISES.items[7].题干');
has(M.REVIEW_EXERCISES.items[7].选项[2], '甲基受苯环影响，可被酸性高锰酸钾溶液氧化', 'REVIEW_EXERCISES.items[7].选项[2]');
has(M.REVIEW_EXERCISES.items[8].题干, '乙烷和乙烯都可以通过化学反应生成氯乙烷', 'REVIEW_EXERCISES.items[8].题干');
has(M.REVIEW_EXERCISES.items[9].题干, '硫酸铜溶液的作用是', 'REVIEW_EXERCISES.items[9].题干');
has(M.REVIEW_EXERCISES.items[9].题干, '腈纶（人造羊毛）', 'REVIEW_EXERCISES.items[9].题干');
has(M.REVIEW_EXERCISES.items[10].题干, '有机化合物 A（C₈H₈）', 'REVIEW_EXERCISES.items[10].题干');
has(M.REVIEW_EXERCISES.items[10].题干, 'C₆H₅COOH', 'REVIEW_EXERCISES.items[10].题干 记氧化产物');
has(M.REVIEW_EXERCISES.caveat, '第 3 题四个选项结构式全部碎片化', 'REVIEW_EXERCISES.caveat 记碎片化');

obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,首行页眉,节标题残缺,英文残留,表2_1缺数,表2_2缺数,顺反表缺头,图未保留,上标丢失,结构式碎片,双栏交错,栏目标签丢失,选项残缺,条件注,脚注,图注混排,末尾状态,caveat', 'TEXT_BOUNDARY 键序列');
eq(M.TEXT_BOUNDARY.对象, '本章 OCR 异常清单', 'TEXT_BOUNDARY.对象');
has(M.TEXT_BOUNDARY.行数, '643 行', 'TEXT_BOUNDARY.行数');
has(M.TEXT_BOUNDARY.首行页眉, '有机化合物的结构特点与研究方法', 'TEXT_BOUNDARY.首行页眉');
has(M.TEXT_BOUNDARY.首行页眉, '第 2 行', 'TEXT_BOUNDARY.首行页眉 记起始行');
has(M.TEXT_BOUNDARY.节标题残缺, '第一节 烷烃', 'TEXT_BOUNDARY.节标题残缺 记第一节');
has(M.TEXT_BOUNDARY.节标题残缺, '汽油、柴油', 'TEXT_BOUNDARY.节标题残缺 记被挤位置');
has(M.TEXT_BOUNDARY.英文残留, 'homolog', 'TEXT_BOUNDARY.英文残留 记 homolog');
has(M.TEXT_BOUNDARY.英文残留, 'toluene', 'TEXT_BOUNDARY.英文残留 记 toluene');
has(M.TEXT_BOUNDARY.英文残留, '十个英文词条', 'TEXT_BOUNDARY.英文残留 记数量');
has(M.TEXT_BOUNDARY['表2_1缺数'], '熔点、沸点、常温下状态三列数值几乎全部丢失', 'TEXT_BOUNDARY.表2_1缺数 记三列');
has(M.TEXT_BOUNDARY['表2_1缺数'], '−0.5', 'TEXT_BOUNDARY.表2_1缺数 记残留熔点');
has(M.TEXT_BOUNDARY['表2_2缺数'], '熔点、沸点两列数值全部丢失', 'TEXT_BOUNDARY.表2_2缺数 记两列');
has(M.TEXT_BOUNDARY.顺反表缺头, '−138.9／−105.5', 'TEXT_BOUNDARY.顺反表缺头 记第一组');
has(M.TEXT_BOUNDARY.顺反表缺头, '0.621／0.604', 'TEXT_BOUNDARY.顺反表缺头 记密度组');
has(M.TEXT_BOUNDARY.图未保留, '图 2-13 甲苯的分子结构模型', 'TEXT_BOUNDARY.图未保留 记最后一图');
has(M.TEXT_BOUNDARY.图未保留, '图 2-1', 'TEXT_BOUNDARY.图未保留 记第一图');
has(M.TEXT_BOUNDARY.上标丢失, 'CnH 2n+2', 'TEXT_BOUNDARY.上标丢失 记烷烃通式');
has(M.TEXT_BOUNDARY.上标丢失, 'CnH2n-6', 'TEXT_BOUNDARY.上标丢失 记苯同系物通式');
has(M.TEXT_BOUNDARY.结构式碎片, '支链甲基与主链断开成独立行', 'TEXT_BOUNDARY.结构式碎片 记支链');
has(M.TEXT_BOUNDARY.结构式碎片, '加聚产物的方括号与下标 n 丢失', 'TEXT_BOUNDARY.结构式碎片 记加聚');
has(M.TEXT_BOUNDARY.双栏交错, '凯库勒和苯的分子结构', 'TEXT_BOUNDARY.双栏交错 记凯库勒');
has(M.TEXT_BOUNDARY.双栏交错, '导电高分子', 'TEXT_BOUNDARY.双栏交错 记导电高分子');
has(M.TEXT_BOUNDARY.双栏交错, '乙烯的生产和应用', 'TEXT_BOUNDARY.双栏交错 记研究与实践');
has(M.TEXT_BOUNDARY.栏目标签丢失, '【问题】【资料】【预测】【结果与讨论】', 'TEXT_BOUNDARY.栏目标签丢失 记四标签');
has(M.TEXT_BOUNDARY.选项残缺, '第 6 题缺 A 项', 'TEXT_BOUNDARY.选项残缺 记第三节第 6 题');
has(M.TEXT_BOUNDARY.选项残缺, '第 4 题缺 C、D 两项结构式', 'TEXT_BOUNDARY.选项残缺 记复习题第 4 题');
has(M.TEXT_BOUNDARY.条件注, '−162 ℃和 −89 ℃', 'TEXT_BOUNDARY.条件注 记温度');
has(M.TEXT_BOUNDARY.条件注, '其他物质的密度是 20 ℃时的数据', 'TEXT_BOUNDARY.条件注 记 20 ℃');
has(M.TEXT_BOUNDARY.脚注, '乙烯醇（CH₂=CH—OH）', 'TEXT_BOUNDARY.脚注 记乙烯醇');
has(M.TEXT_BOUNDARY.脚注, '很快转化为乙醛', 'TEXT_BOUNDARY.脚注 记转化');
has(M.TEXT_BOUNDARY.图注混排, '图 2-1 几种简单烷烃的分子结构模型', 'TEXT_BOUNDARY.图注混排 记图注');
has(M.TEXT_BOUNDARY.末尾状态, '复习与提高第 11 题第 (4) 小问', 'TEXT_BOUNDARY.末尾状态 记末尾');
has(M.TEXT_BOUNDARY.末尾状态, '章末未闭合', 'TEXT_BOUNDARY.末尾状态 记未闭合');
has(M.TEXT_BOUNDARY.caveat, '16 类异常', 'TEXT_BOUNDARY.caveat 记异常类数');

/* ===== 6. layerOf ===== */

ok(M.layerOf('') === null, 'layerOf 空白串返回 null');
ok(M.layerOf(null) === null, 'layerOf null 返回 null');
ok(M.layerOf(undefined) === null, 'layerOf undefined 返回 null');
ok(M.layerOf('   ') === null, 'layerOf 纯空白返回 null');

const LAYER_Q4 = [
  ['三层', '本章三层划分'],
  ['划分', '本章三层划分'],
  ['分几层', '本章三层划分'],
  ['哪层', '本章三层划分'],
];
for (const [q, o] of LAYER_Q4) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'layerOf(' + q + ') 键序列');
  eq(r.对象, o, 'layerOf(' + q + ').对象');
  str(r.依据, 'layerOf(' + q + ').依据');
  str(r.要点, 'layerOf(' + q + ').要点');
  str(r.注意, 'layerOf(' + q + ').注意');
}

const LAYER_LF = [
  ['烷烃层', '烷烃层'],
  ['烯烃', '烯炔层'],
  ['炔烃', '烯炔层'],
  ['苯', '芳烃层'],
  ['芳香烃', '芳烃层'],
  ['烯炔层', '烯炔层'],
  ['芳烃层', '芳烃层'],
];
for (const [q, o] of LAYER_LF) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列');
  eq(r.层, o, 'layerOf(' + q + ').层');
  str(r.核心问题, 'layerOf(' + q + ').核心问题');
  str(r.判据, 'layerOf(' + q + ').判据');
  str(r.边界, 'layerOf(' + q + ').边界');
}

has(M.layerOf('烷烃层').核心问题, '饱和', 'layerOf(烷烃层).核心问题 记饱和');
has(M.layerOf('烷烃层').边界, '不含碳碳双键、碳碳三键与苯环', 'layerOf(烷烃层).边界 记三类排除');
has(M.layerOf('烯烃').核心问题, '不饱和', 'layerOf(烯烃).核心问题 记不饱和');
has(M.layerOf('烯烃').边界, '只讲链状烯烃与炔烃，不含芳香烃', 'layerOf(烯烃).边界 记不含芳香烃');
has(M.layerOf('苯').核心问题, '大 π 键为什么使苯难加成、难氧化、易取代', 'layerOf(苯).核心问题 记三难');
has(M.layerOf('苯').边界, '不含苯环上其他官能团的衍生物性质', 'layerOf(苯).边界 记衍生物');

const eL = M.layerOf('量子色动力学胶子禁闭');
ok(eL !== null, 'layerOf 未命中返回非 null');
eq(eL === undefined ? undefined : keysOf(eL), LFE, 'layerOf 未命中 5 键');
eq(eL === undefined ? undefined : eL.层, null, 'layerOf 未命中 层 为 null');
has(eL === undefined ? '' : eL.说明, '未匹配到', 'layerOf 未命中 说明文字');

/* ===== 7. alkaneOf / unsatOf / areneOf ===== */

ok(M.alkaneOf('') === null, 'alkaneOf 空白串返回 null');
ok(M.alkaneOf(null) === null, 'alkaneOf null 返回 null');
ok(M.alkaneOf(undefined) === null, 'alkaneOf undefined 返回 null');
ok(M.alkaneOf('   ') === null, 'alkaneOf 纯空白返回 null');

const ALKANE_CASES = [
  ['烷烃结构', '烷烃的结构与性质'],
  ['甲烷', '甲烷'],
  ['同系物', '同系物'],
  ['表2-1', '表 2-1 几种烷烃的熔点、沸点和密度'],
  ['烃基', '烃基'],
  ['正戊烷', '烷烃的同分异构现象'],
  ['伯仲叔季碳', '烷烃分子中的碳原子类型'],
  ['系统命名', '烷烃的系统命名法'],
];
for (const [q, o] of ALKANE_CASES) {
  const r = M.alkaneOf(q);
  obj(r, 'alkaneOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'alkaneOf(' + q + ') 键序列');
  eq(r.对象, o, 'alkaneOf(' + q + ').对象');
  str(r.依据, 'alkaneOf(' + q + ').依据');
  str(r.要点, 'alkaneOf(' + q + ').要点');
  str(r.注意, 'alkaneOf(' + q + ').注意');
}
has(M.alkaneOf('烷烃结构').依据, 'sp³ 杂化', 'alkaneOf(烷烃结构).依据 记杂化');
has(M.alkaneOf('烷烃结构').依据, '伸向四面体 4 个顶点方向', 'alkaneOf(烷烃结构).依据 记四面体方向');
has(M.alkaneOf('甲烷').要点, '难溶于水', 'alkaneOf(甲烷).要点 记溶解性');
has(M.alkaneOf('甲烷').要点, '不与强酸、强碱及溴的四氯化碳溶液反应', 'alkaneOf(甲烷).要点 记稳定');
has(M.alkaneOf('同系物').依据, '相差一个或若干个 CH₂ 原子团', 'alkaneOf(同系物).依据 记差值');
has(M.alkaneOf('同系物').要点, 'CₙH₂ₙ₊₂', 'alkaneOf(同系物).要点 记通式');
has(M.alkaneOf('表2-1').依据, '熔点和沸点逐渐升高', 'alkaneOf(表2-1).依据 记熔沸点');
has(M.alkaneOf('表2-1').依据, '由气态逐渐过渡到液态、固态', 'alkaneOf(表2-1).依据 记状态递变');
has(M.alkaneOf('表2-1').要点, '九种烷烃', 'alkaneOf(表2-1).要点 记九种');
has(M.alkaneOf('烃基').依据, '去掉 1 个氢原子后剩余的基团', 'alkaneOf(烃基).依据 记定义');
has(M.alkaneOf('烃基').要点, '丙基有两种不同的结构', 'alkaneOf(烃基).要点 记丙基');
has(M.alkaneOf('烃基').注意, '4 种丁基', 'alkaneOf(烃基).注意 记丁基');
has(M.alkaneOf('正戊烷').依据, '碳原子数大于 3 时', 'alkaneOf(正戊烷).依据 记阈值');
has(M.alkaneOf('正戊烷').要点, '36.1 ℃', 'alkaneOf(正戊烷).要点 记正戊烷沸点');
has(M.alkaneOf('正戊烷').注意, '支链越多其沸点越低', 'alkaneOf(正戊烷).注意 记支链规律');
has(M.alkaneOf('伯仲叔季碳').依据, '—CH₃、—CH₂—、—CH—、—C—', 'alkaneOf(伯仲叔季碳).依据 记四种单元');
has(M.alkaneOf('伯仲叔季碳').依据, 'n₁、n₂、n₃、n₄', 'alkaneOf(伯仲叔季碳).依据 记符号');
has(M.alkaneOf('系统命名').依据, '含 5 个以上碳原子', 'alkaneOf(系统命名).依据 记阈值');
has(M.alkaneOf('系统命名').要点, '选最长碳链为主链', 'alkaneOf(系统命名).要点 记第一步');
has(M.alkaneOf('系统命名').注意, '主链名称、取代基名称、取代基个数、取代基位置', 'alkaneOf(系统命名).注意 记四要素');

const eA = M.alkaneOf('量子色动力学胶子禁闭');
ok(eA !== null, 'alkaneOf 未命中返回非 null');
eq(eA === undefined ? undefined : keysOf(eA), Q4E, 'alkaneOf 未命中 5 键');
eq(eA === undefined ? undefined : eA.对象, null, 'alkaneOf 未命中 对象 为 null');
has(eA === undefined ? '' : eA.说明, '未匹配到', 'alkaneOf 未命中 说明文字');

ok(M.unsatOf('') === null, 'unsatOf 空白串返回 null');
ok(M.unsatOf(null) === null, 'unsatOf null 返回 null');
ok(M.unsatOf(undefined) === null, 'unsatOf undefined 返回 null');
ok(M.unsatOf('   ') === null, 'unsatOf 纯空白返回 null');

const UNSAT_CASES = [
  ['乙烯', '烯烃的结构与性质'],
  ['顺反异构', '烯烃的顺反异构'],
  ['二烯烃', '二烯烃'],
  ['乙炔结构', '乙炔的结构'],
  ['乙炔的制取', '乙炔的实验室制取'],
  ['氧炔焰', '乙炔的化学性质'],
  ['加聚', '烯烃的加聚反应'],
  ['导电高分子', '导电高分子'],
];
for (const [q, o] of UNSAT_CASES) {
  const r = M.unsatOf(q);
  obj(r, 'unsatOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'unsatOf(' + q + ') 键序列');
  eq(r.对象, o, 'unsatOf(' + q + ').对象');
  str(r.依据, 'unsatOf(' + q + ').依据');
  str(r.要点, 'unsatOf(' + q + ').要点');
  str(r.注意, 'unsatOf(' + q + ').注意');
}
has(M.unsatOf('乙烯').依据, 'CₙH₂ₙ', 'unsatOf(乙烯).依据 记通式');
has(M.unsatOf('乙烯').要点, '1 个 σ 键和 1 个 π 键', 'unsatOf(乙烯).要点 记双键构成');
has(M.unsatOf('乙烯').要点, '约为 120°', 'unsatOf(乙烯).要点 记键角');
has(M.unsatOf('乙烯').注意, '密度比空气的略小', 'unsatOf(乙烯).注意 记密度');
has(M.unsatOf('顺反异构').依据, '不能绕键轴旋转', 'unsatOf(顺反异构).依据 记键轴');
has(M.unsatOf('顺反异构').要点, '位于双键同一侧的顺式结构', 'unsatOf(顺反异构).要点 记顺式');
has(M.unsatOf('顺反异构').注意, '化学性质基本相同', 'unsatOf(顺反异构).注意 记化学性质');
has(M.unsatOf('二烯烃').要点, 'CH₂Cl—CHCl—CH=CH₂', 'unsatOf(二烯烃).要点 记 1,2-加成产物');
has(M.unsatOf('二烯烃').注意, '是竞争反应', 'unsatOf(二烯烃).注意 记竞争');
has(M.unsatOf('乙炔结构').依据, '180°', 'unsatOf(乙炔结构).依据 记键角');
has(M.unsatOf('乙炔结构').要点, '1 个 σ 键和 2 个 π 键', 'unsatOf(乙炔结构).要点 记三键构成');
has(M.unsatOf('乙炔结构').注意, '俗称电石气', 'unsatOf(乙炔结构).注意 记俗名');
has(M.unsatOf('乙炔的制取').依据, 'CaC₂ + 2H₂O → Ca(OH)₂ + CH≡CH↑', 'unsatOf(乙炔的制取).依据 记方程式');
has(M.unsatOf('乙炔的制取').要点, '饱和氯化钠溶液', 'unsatOf(乙炔的制取).要点 记饱和食盐水');
has(M.unsatOf('乙炔的制取').注意, '硫酸铜溶液吸收', 'unsatOf(乙炔的制取).注意 记除杂');
has(M.unsatOf('氧炔焰').要点, '3 000 ℃', 'unsatOf(氧炔焰).要点 记温度');
has(M.unsatOf('氧炔焰').要点, '1，1，2，2-四溴乙烷', 'unsatOf(氧炔焰).要点 记四溴乙烷');
has(M.unsatOf('氧炔焰').注意, '聚乙炔可用于制备导电高分子材料', 'unsatOf(氧炔焰).注意 记聚乙炔');
has(M.unsatOf('加聚').要点, '聚氯乙烯（PVC）', 'unsatOf(加聚).要点 记 PVC');
has(M.unsatOf('导电高分子').依据, '2000 年的诺贝尔化学奖', 'unsatOf(导电高分子).依据 记诺奖');
has(M.unsatOf('导电高分子').要点, '掺杂 I₂ 的聚乙炔', 'unsatOf(导电高分子).要点 记掺杂');
has(M.unsatOf('导电高分子').注意, '共轭大 π 键体系', 'unsatOf(导电高分子).注意 记共轭');

const eU = M.unsatOf('量子色动力学胶子禁闭');
ok(eU !== null, 'unsatOf 未命中返回非 null');
eq(eU === undefined ? undefined : keysOf(eU), Q4E, 'unsatOf 未命中 5 键');
eq(eU === undefined ? undefined : eU.对象, null, 'unsatOf 未命中 对象 为 null');
has(eU === undefined ? '' : eU.说明, '未匹配到', 'unsatOf 未命中 说明文字');

ok(M.areneOf('') === null, 'areneOf 空白串返回 null');
ok(M.areneOf(null) === null, 'areneOf null 返回 null');
ok(M.areneOf(undefined) === null, 'areneOf undefined 返回 null');
ok(M.areneOf('   ') === null, 'areneOf 纯空白返回 null');

const ARENE_CASES = [
  ['芳香烃', '芳香烃'],
  ['苯', '苯的物理性质'],
  ['苯的物理性质', '苯的物理性质'],
  ['苯的分子结构', '苯的分子结构'],
  ['苯的化学性质', '苯的化学性质'],
  ['硝化', '苯的化学性质'],
  ['磺化', '苯的化学性质'],
  ['凯库勒', '凯库勒和苯的分子结构'],
  ['苯的同系物', '苯的同系物'],
  ['甲苯', '甲苯'],
  ['稠环芳香烃', '稠环芳香烃——萘、蒽'],
];
for (const [q, o] of ARENE_CASES) {
  const r = M.areneOf(q);
  obj(r, 'areneOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'areneOf(' + q + ') 键序列');
  eq(r.对象, o, 'areneOf(' + q + ').对象');
  str(r.依据, 'areneOf(' + q + ').依据');
  str(r.要点, 'areneOf(' + q + ').要点');
  str(r.注意, 'areneOf(' + q + ').注意');
}
has(M.areneOf('芳香烃').要点, '苯的同系物与稠环芳香烃两大类', 'areneOf(芳香烃).要点 记两大类');
has(M.areneOf('苯').要点, '80.1 ℃', 'areneOf(苯).要点 记沸点');
has(M.areneOf('苯').要点, '5.5 ℃', 'areneOf(苯).要点 记熔点');
has(M.areneOf('苯').要点, '0.88 g/cm³', 'areneOf(苯).要点 记密度');
has(M.areneOf('苯的分子结构').依据, '平面正六边形结构', 'areneOf(苯的分子结构).依据 记构型');
has(M.areneOf('苯的分子结构').要点, '139 pm', 'areneOf(苯的分子结构).要点 记键长');
has(M.areneOf('苯的分子结构').注意, '相互平行重叠形成大 π 键', 'areneOf(苯的分子结构).注意 记大 π 键');
has(M.areneOf('苯的化学性质').依据, '燃烧会产生浓重的黑烟', 'areneOf(苯的化学性质).依据 记黑烟');
has(M.areneOf('苯的化学性质').要点, 'FeBr₃ 催化', 'areneOf(苯的化学性质).要点 记催化剂');
has(M.areneOf('苯的化学性质').要点, '50~60 ℃', 'areneOf(苯的化学性质).要点 记硝化温度');
has(M.areneOf('苯的化学性质').要点, '70~80 ℃', 'areneOf(苯的化学性质).要点 记磺化温度');
has(M.areneOf('苯的化学性质').注意, '苦杏仁气味', 'areneOf(苯的化学性质).注意 记硝基苯气味');
has(M.areneOf('凯库勒').依据, '1829—1896', 'areneOf(凯库勒).依据 记生卒年');
has(M.areneOf('凯库勒').要点, '邻二氯苯应该有两种不同的结构', 'areneOf(凯库勒).要点 记矛盾');
has(M.areneOf('凯库勒').注意, '六边形内画圆圈的方式', 'areneOf(凯库勒).注意 记圆圈式');
has(M.areneOf('苯的同系物').依据, 'CₙH₂ₙ₋₆', 'areneOf(苯的同系物).依据 记通式');
has(M.areneOf('苯的同系物').注意, '溴代、硝化和催化加氢反应', 'areneOf(苯的同系物).注意 记三类反应');
has(M.areneOf('甲苯').要点, '邻、对位的氢原子活化', 'areneOf(甲苯).要点 记邻对位');
has(M.areneOf('甲苯').注意, '梯恩梯（TNT）', 'areneOf(甲苯).注意 记 TNT');
has(M.areneOf('稠环芳香烃').依据, '共用相邻的两个碳原子', 'areneOf(稠环芳香烃).依据 记定义');
has(M.areneOf('稠环芳香烃').要点, 'C₁₀H₈', 'areneOf(稠环芳香烃).要点 记萘');
has(M.areneOf('稠环芳香烃').要点, 'C₁₄H₁₀', 'areneOf(稠环芳香烃).要点 记蒽');

// 裸「苯」不得吃掉复合词（本层已修的宽词 bug）
const eA2 = M.areneOf('苯的同分异构');
eq(eA2 === undefined ? undefined : keysOf(eA2), Q4E, 'areneOf(苯的同分异构) 未被裸苯吃掉');
has(eA2 === undefined ? '' : eA2.说明, '未匹配到', 'areneOf(苯的同分异构) 说明文字');

const eAr = M.areneOf('量子色动力学胶子禁闭');
ok(eAr !== null, 'areneOf 未命中返回非 null');
eq(eAr === undefined ? undefined : keysOf(eAr), Q4E, 'areneOf 未命中 5 键');
eq(eAr === undefined ? undefined : eAr.对象, null, 'areneOf 未命中 对象 为 null');
has(eAr === undefined ? '' : eAr.说明, '未匹配到', 'areneOf 未命中 说明文字');

/* ===== 8. isomerOf / reactionOf / structureOf ===== */

ok(M.isomerOf('') === null, 'isomerOf 空白串返回 null');
ok(M.isomerOf(null) === null, 'isomerOf null 返回 null');
ok(M.isomerOf(undefined) === null, 'isomerOf undefined 返回 null');
ok(M.isomerOf('   ') === null, 'isomerOf 纯空白返回 null');

const ISOMER_CASES = [
  ['顺反异构', '顺反异构'],
  ['顺式', '顺反异构'],
  ['反式', '顺反异构'],
  ['2-丁烯', '顺反异构'],
  ['碳架异构', '碳架异构'],
  ['碳链异构', '碳架异构'],
  ['正丁烷', '碳架异构'],
  ['异丁烷', '碳架异构'],
  ['正戊烷', '碳架异构'],
  ['新戊烷', '碳架异构'],
  ['支链', '碳架异构'],
  ['同分异构体', '同分异构现象'],
  ['同分异构现象', '同分异构现象'],
  ['同分异构', '同分异构现象'],
  ['异构', '同分异构现象总览'],
];
for (const [q, o] of ISOMER_CASES) {
  const r = M.isomerOf(q);
  obj(r, 'isomerOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'isomerOf(' + q + ') 键序列');
  eq(r.对象, o, 'isomerOf(' + q + ').对象');
  str(r.依据, 'isomerOf(' + q + ').依据');
  str(r.要点, 'isomerOf(' + q + ').要点');
  str(r.注意, 'isomerOf(' + q + ').注意');
}
has(M.isomerOf('顺反异构').依据, '不能绕键轴旋转', 'isomerOf(顺反异构).依据 记键轴');
has(M.isomerOf('顺反异构').注意, '化学性质基本相同', 'isomerOf(顺反异构).注意 记化学性质');
has(M.isomerOf('碳架异构').依据, '碳原子数大于 3 时', 'isomerOf(碳架异构).依据 记阈值');
has(M.isomerOf('碳架异构').要点, '正戊烷、异戊烷和新戊烷', 'isomerOf(碳架异构).要点 记三种戊烷');
has(M.isomerOf('碳架异构').注意, '支链越多其沸点越低', 'isomerOf(碳架异构).注意 记支链规律');
has(M.isomerOf('同分异构体').注意, '分子式相同而结构不同', 'isomerOf(同分异构体).注意 记判据');
has(M.isomerOf('同分异构体').要点, '碳架异构（丁烷、戊烷）与顺反异构（2-丁烯）', 'isomerOf(同分异构体).要点 记两类');
has(M.isomerOf('异构').依据, '分子式相同而结构不同的化合物互为同分异构体', 'isomerOf(异构).依据 记定义');

const eI = M.isomerOf('量子色动力学胶子禁闭');
ok(eI !== null, 'isomerOf 未命中返回非 null');
eq(eI === undefined ? undefined : keysOf(eI), Q4E, 'isomerOf 未命中 5 键');
eq(eI === undefined ? undefined : eI.对象, null, 'isomerOf 未命中 对象 为 null');
has(eI === undefined ? '' : eI.说明, '未匹配到', 'isomerOf 未命中 说明文字');

ok(M.reactionOf('') === null, 'reactionOf 空白串返回 null');
ok(M.reactionOf(null) === null, 'reactionOf null 返回 null');
ok(M.reactionOf(undefined) === null, 'reactionOf undefined 返回 null');
ok(M.reactionOf('   ') === null, 'reactionOf 纯空白返回 null');

const REACTION_CASES = [
  ['1,2-加成', '1，3-丁二烯的两种加成'],
  ['1,4-加成', '1，3-丁二烯的两种加成'],
  ['硝化', '硝化反应'],
  ['磺化', '磺化反应'],
  ['溴代', '溴代反应'],
  ['加聚', '加聚反应'],
  ['取代', '取代反应'],
  ['加成', '加成反应'],
  ['氧化', '氧化反应'],
  ['褪色', '氧化反应'],
  ['高锰酸钾', '氧化反应'],
  ['燃烧', '燃烧'],
  ['可燃性', '燃烧'],
  ['反应类型', '本章反应类型总览'],
  ['反应', '本章反应类型总览'],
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
has(M.reactionOf('1,2-加成').依据, '1，2-加成和 1，4-加成两种方式', 'reactionOf(1,2-加成).依据 记两种方式');
has(M.reactionOf('1,2-加成').要点, 'CH₂Cl—CH=CH—CH₂Cl', 'reactionOf(1,2-加成).要点 记 1,4-加成产物');
has(M.reactionOf('1,2-加成').注意, '是竞争反应', 'reactionOf(1,2-加成).注意 记竞争');
has(M.reactionOf('硝化').依据, '50~60 ℃', 'reactionOf(硝化).依据 记温度');
has(M.reactionOf('硝化').依据, '生成硝基苯', 'reactionOf(硝化).依据 记产物');
has(M.reactionOf('磺化').依据, '70~80 ℃', 'reactionOf(磺化).依据 记温度');
has(M.reactionOf('磺化').依据, '生成苯磺酸', 'reactionOf(磺化).依据 记产物');
has(M.reactionOf('溴代').依据, 'FeBr₃ 催化', 'reactionOf(溴代).依据 记催化剂');
has(M.reactionOf('溴代').依据, '生成溴苯', 'reactionOf(溴代).依据 记产物');
has(M.reactionOf('加聚').要点, '聚丙烯是塑料包扎绳的主要材料', 'reactionOf(加聚).要点 记聚丙烯');
has(M.reactionOf('加聚').注意, '聚乙炔可用于制备导电高分子材料', 'reactionOf(加聚).注意 记聚乙炔');
has(M.reactionOf('取代').依据, '甲烷能在光照下与氯气发生取代反应', 'reactionOf(取代).依据 记甲烷');
has(M.reactionOf('取代').注意, '取代发生在甲基上', 'reactionOf(取代).注意 记甲苯');
has(M.reactionOf('加成').要点, '生成环己烷', 'reactionOf(加成).要点 记环己烷');
has(M.reactionOf('加成').注意, '三键可分步加两次', 'reactionOf(加成).注意 记三键分步');
has(M.reactionOf('氧化').依据, '乙炔通入酸性高锰酸钾溶液也会使其褪色', 'reactionOf(氧化).依据 记乙炔');
has(M.reactionOf('氧化').注意, '甲基受苯环影响而被氧化', 'reactionOf(氧化).注意 记甲苯');
has(M.reactionOf('燃烧').依据, '乙炔在氧气中燃烧放出大量的热', 'reactionOf(燃烧).依据 记乙炔');
has(M.reactionOf('燃烧').要点, '浓重的黑烟', 'reactionOf(燃烧).要点 记黑烟');
has(M.reactionOf('燃烧').注意, '3 000 ℃', 'reactionOf(燃烧).注意 记氧炔焰温度');
has(M.reactionOf('反应类型').依据, '饱和烃以取代为主', 'reactionOf(反应类型).依据 记饱和烃');
has(M.reactionOf('反应类型').注意, '不易发生烯烃和炔烃所容易发生的加成反应', 'reactionOf(反应类型).注意 记苯');

const eR = M.reactionOf('量子色动力学胶子禁闭');
ok(eR !== null, 'reactionOf 未命中返回非 null');
eq(eR === undefined ? undefined : keysOf(eR), Q4E, 'reactionOf 未命中 5 键');
eq(eR === undefined ? undefined : eR.对象, null, 'reactionOf 未命中 对象 为 null');
has(eR === undefined ? '' : eR.说明, '未匹配到', 'reactionOf 未命中 说明文字');

ok(M.structureOf('') === null, 'structureOf 空白串返回 null');
ok(M.structureOf(null) === null, 'structureOf null 返回 null');
ok(M.structureOf(undefined) === null, 'structureOf undefined 返回 null');
ok(M.structureOf('   ') === null, 'structureOf 纯空白返回 null');

const STRUCTURE_CASES = [
  ['键长', '键长'],
  ['139', '键长'],
  ['133pm', '键长'],
  ['120pm', '键长'],
  ['大π键', '大 π 键'],
  ['σ键', 'σ 键'],
  ['π键', 'π 键'],
  ['键角', '键角'],
  ['120°', '键角'],
  ['180°', '键角'],
  ['sp3', 'sp³ 杂化'],
  ['sp2', 'sp² 杂化'],
  ['sp', 'sp 杂化'],
  ['正六边形', '平面正六边形'],
  ['直线形', '直线形'],
  ['四面体', '四面体'],
  ['平面', '平面结构'],
  ['杂化', '碳原子的杂化方式'],
  ['键型', '本章化学键类型'],
  ['化学键', '本章化学键类型'],
];
for (const [q, o] of STRUCTURE_CASES) {
  const r = M.structureOf(q);
  obj(r, 'structureOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'structureOf(' + q + ') 键序列');
  eq(r.对象, o, 'structureOf(' + q + ').对象');
  str(r.依据, 'structureOf(' + q + ').依据');
  str(r.要点, 'structureOf(' + q + ').要点');
  str(r.注意, 'structureOf(' + q + ').注意');
}
has(M.structureOf('键长').依据, '139 pm', 'structureOf(键长).依据 记苯键长');
has(M.structureOf('键长').要点, '133 pm', 'structureOf(键长).要点 记乙烯键长');
has(M.structureOf('键长').注意, '120 pm', 'structureOf(键长).注意 记乙炔键长');
has(M.structureOf('大π键').依据, '垂直于碳、氢原子构成的平面', 'structureOf(大π键).依据 记垂直');
has(M.structureOf('大π键').注意, '导电高分子的结构基础', 'structureOf(大π键).注意 记导电');
has(M.structureOf('σ键').依据, 'sp³ 杂化轨道', 'structureOf(σ键).依据 记 sp³');
has(M.structureOf('π键').依据, '1 个 σ 键和 2 个 π 键', 'structureOf(π键).依据 记三键');
has(M.structureOf('π键').注意, '闭合大 π 键', 'structureOf(π键).注意 记闭合');
has(M.structureOf('键角').依据, '约为 120°', 'structureOf(键角).依据 记乙烯');
has(M.structureOf('键角').要点, '180°', 'structureOf(键角).要点 记乙炔');
has(M.structureOf('sp3').要点, '正四面体结构', 'structureOf(sp3).要点 记四面体');
has(M.structureOf('sp2').要点, '键角约 120°', 'structureOf(sp2).要点 记键角');
has(M.structureOf('sp').要点, '键角 180°', 'structureOf(sp).要点 记键角');
has(M.structureOf('sp').注意, '两个 π 键相互垂直', 'structureOf(sp).注意 记两 π 键');
has(M.structureOf('正六边形').注意, '闭合的大 π 键', 'structureOf(正六边形).注意 记大 π 键');
has(M.structureOf('直线形').注意, '乙烯不是直线形分子', 'structureOf(直线形).注意 记对比');
has(M.structureOf('四面体').注意, '最多有 4 个原子共平面', 'structureOf(四面体).注意 记共面数');
has(M.structureOf('平面').注意, '所有原子不共平面', 'structureOf(平面).注意 记烷烃不共面');
has(M.structureOf('杂化').要点, 'sp³ → sp² → sp', 'structureOf(杂化).要点 记顺序');
has(M.structureOf('杂化').注意, '键长介于单键和双键之间', 'structureOf(杂化).注意 记苯特殊键');
has(M.structureOf('键型').注意, '碳原子的饱和程度和化学键的类型', 'structureOf(键型).注意 记依据');

const eS = M.structureOf('量子色动力学胶子禁闭');
ok(eS !== null, 'structureOf 未命中返回非 null');
eq(eS === undefined ? undefined : keysOf(eS), Q4E, 'structureOf 未命中 5 键');
eq(eS === undefined ? undefined : eS.对象, null, 'structureOf 未命中 对象 为 null');
has(eS === undefined ? '' : eS.说明, '未匹配到', 'structureOf 未命中 说明文字');

/* ===== 9. namingOf ===== */

ok(M.namingOf('') === null, 'namingOf 空白串返回 null');
ok(M.namingOf(null) === null, 'namingOf null 返回 null');
ok(M.namingOf(undefined) === null, 'namingOf undefined 返回 null');
ok(M.namingOf('   ') === null, 'namingOf 纯空白返回 null');

const NAMING_CASES = [
  ['2,3-二甲基己烷', '2，3-二甲基己烷'],
  ['命名示例', '2，3-二甲基己烷'],
  ['命名图示', '2，3-二甲基己烷'],
  ['系统命名', '烷烃的系统命名法'],
  ['命名', '烷烃的系统命名法'],
  ['主链', '烷烃的系统命名法'],
  ['编号', '烷烃的系统命名法'],
];
for (const [q, o] of NAMING_CASES) {
  const r = M.namingOf(q);
  obj(r, 'namingOf(' + q + ') 返回对象');
  eq(keysOf(r), CAK, 'namingOf(' + q + ') 键序列');
  eq(r.对象, o, 'namingOf(' + q + ').对象');
  str(r.依据, 'namingOf(' + q + ').依据');
  arr(r.步骤, 'namingOf(' + q + ').步骤 是非空数组');
  eq(r.步骤.length, 4, 'namingOf(' + q + ').步骤 共 4 步');
  str(r.注意, 'namingOf(' + q + ').注意');
}
has(M.namingOf('系统命名').依据, '含 5 个以上碳原子', 'namingOf(系统命名).依据 记阈值');
has(M.namingOf('系统命名').步骤[0], '当出现两条或多条等长的碳链时', 'namingOf(系统命名).步骤[0] 记等长取舍');
has(M.namingOf('系统命名').步骤[1], '离取代基最近的一端为起点', 'namingOf(系统命名).步骤[1] 记编号起点');
has(M.namingOf('系统命名').步骤[2], '在数字和名称之间用短线隔开', 'namingOf(系统命名).步骤[2] 记短线');
has(M.namingOf('系统命名').步骤[3], '用汉字数字表示取代基的个数', 'namingOf(系统命名).步骤[3] 记汉字数字');
has(M.namingOf('系统命名').注意, '正、异、新', 'namingOf(系统命名).注意 记习惯命名');
has(M.namingOf('2,3-二甲基己烷').依据, '最长碳链为 6 个碳原子', 'namingOf(2,3-二甲基己烷).依据 记主链');
has(M.namingOf('2,3-二甲基己烷').步骤[0], '主链为己烷', 'namingOf(2,3-二甲基己烷).步骤[0]');
has(M.namingOf('2,3-二甲基己烷').步骤[3], '用汉字数字“二”表示个数', 'namingOf(2,3-二甲基己烷).步骤[3]');
has(M.namingOf('2,3-二甲基己烷').注意, '主链名称、取代基名称、取代基个数、取代基位置', 'namingOf(2,3-二甲基己烷).注意 记四要素');

const eN = M.namingOf('量子色动力学胶子禁闭');
ok(eN !== null, 'namingOf 未命中返回非 null');
eq(eN === undefined ? undefined : keysOf(eN), CAE, 'namingOf 未命中 5 键');
eq(eN === undefined ? undefined : eN.对象, null, 'namingOf 未命中 对象 为 null');
has(eN === undefined ? '' : eN.说明, '未匹配到', 'namingOf 未命中 说明文字');

/* ===== 10. termOf ===== */

ok(M.termOf('') === null, 'termOf 空白串返回 null');
ok(M.termOf(null) === null, 'termOf null 返回 null');
ok(M.termOf(undefined) === null, 'termOf undefined 返回 null');
ok(M.termOf('   ') === null, 'termOf 纯空白返回 null');

const TERM_CASES = [
  ['稠环芳香烃', '稠环芳香烃'],
  ['稠环', '稠环芳香烃'],
  ['苯的同系物', '苯的同系物'],
  ['二烯烃', '二烯烃'],
  ['顺反异构体', '顺反异构体'],
  ['顺反异构', '顺反异构'],
  ['大π键', '大 π 键'],
  ['σ键', 'σ 键'],
  ['π键', 'π 键'],
  ['伯仲叔季', '伯、仲、叔、季碳原子'],
  ['伯碳', '伯、仲、叔、季碳原子'],
  ['TNT', 'TNT'],
  ['梯恩梯', 'TNT'],
  ['三硝基甲苯', 'TNT'],
  ['氧炔焰', '氧炔焰'],
  ['电石气', '电石气'],
  ['系统命名法', '系统命名法'],
  ['取代反应', '取代反应'],
  ['加成反应', '加成反应'],
  ['加聚反应', '加聚反应'],
  ['同分异构体', '同分异构体'],
  ['同系物', '同系物'],
  ['烃基', '烃基'],
  ['芳香烃', '芳香烃'],
  ['烷烃', '烷烃'],
  ['烯烃', '烯烃'],
  ['炔烃', '炔烃'],
  ['烃', '烃'],
  ['碳氢化合物', '烃'],
];
for (const [q, o] of TERM_CASES) {
  const r = M.termOf(q);
  obj(r, 'termOf(' + q + ') 返回对象');
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, o, 'termOf(' + q + ').术语');
  str(r.定义, 'termOf(' + q + ').定义');
  str(r.要点, 'termOf(' + q + ').要点');
  str(r.注意, 'termOf(' + q + ').注意');
}
has(M.termOf('稠环芳香烃').定义, '共用相邻的两个碳原子', 'termOf(稠环芳香烃).定义 记定义');
has(M.termOf('稠环芳香烃').要点, 'C₁₀H₈', 'termOf(稠环芳香烃).要点 记萘');
has(M.termOf('苯的同系物').要点, 'CₙH₂ₙ₋₆', 'termOf(苯的同系物).要点 记通式');
has(M.termOf('二烯烃').定义, '两个碳碳双键的烯烃', 'termOf(二烯烃).定义 记双键数');
has(M.termOf('二烯烃').注意, '是竞争反应', 'termOf(二烯烃).注意 记竞争');
has(M.termOf('顺反异构体').定义, '位于双键同一侧的是顺式结构', 'termOf(顺反异构体).定义 记顺式');
has(M.termOf('顺反异构体').注意, '0.621 g·cm⁻³ 与 0.604 g·cm⁻³', 'termOf(顺反异构体).注意 记密度');
has(M.termOf('大π键').注意, '邻二氯苯只有一种结构', 'termOf(大π键).注意 记邻二氯苯');
has(M.termOf('σ键').要点, '单键即 σ 键', 'termOf(σ键).要点 记单键');
has(M.termOf('σ键').注意, '连接成六元环', 'termOf(σ键).注意 记六元环');
has(M.termOf('π键').要点, '不能绕键轴旋转', 'termOf(π键).要点 记键轴');
has(M.termOf('伯仲叔季').定义, '—CH₃、—CH₂—、—CH—、—C—', 'termOf(伯仲叔季).定义 记四种单元');
has(M.termOf('伯仲叔季').要点, 'n₁=6，n₂=1，n₃=2，n₄=1', 'termOf(伯仲叔季).要点 记示例');
has(M.termOf('TNT').定义, '2，4，6-三硝基甲苯', 'termOf(TNT).定义 记全名');
has(M.termOf('TNT').要点, '淡黄色晶体', 'termOf(TNT).要点 记状态');
has(M.termOf('TNT').注意, '广泛用于国防、采矿、筑路、水利建设', 'termOf(TNT).注意 记用途');
has(M.termOf('氧炔焰').定义, '3 000 ℃', 'termOf(氧炔焰).定义 记温度');
has(M.termOf('氧炔焰').要点, '焊接或切割金属', 'termOf(氧炔焰).要点 记用途');
has(M.termOf('电石气').定义, '乙炔俗称电石气', 'termOf(电石气).定义 记俗称');
has(M.termOf('电石气').注意, 'CaC₂ + 2H₂O → Ca(OH)₂ + CH≡CH↑', 'termOf(电石气).注意 记方程式');
has(M.termOf('系统命名法').要点, '四步', 'termOf(系统命名法).要点 记四步');
has(M.termOf('取代反应').要点, '70~80 ℃发生磺化反应', 'termOf(取代反应).要点 记磺化');
has(M.termOf('加成反应').注意, '苯环的大 π 键比较稳定', 'termOf(加成反应).注意 记苯');
has(M.termOf('加聚反应').要点, '丙烯加聚生成聚丙烯', 'termOf(加聚反应).要点 记聚丙烯');
has(M.termOf('同分异构体').注意, '支链越多其沸点越低', 'termOf(同分异构体).注意 记支链规律');
has(M.termOf('同系物').定义, '相差一个或若干个 CH₂ 原子团', 'termOf(同系物).定义 记差值');
has(M.termOf('烃基').注意, '丁基有 4 种结构', 'termOf(烃基).注意 记丁基');
has(M.termOf('芳香烃').要点, '苯是最简单的芳香烃', 'termOf(芳香烃).要点 记最简单');
has(M.termOf('芳香烃').注意, '稠环芳香烃（萘、蒽）', 'termOf(芳香烃).注意 记稠环');
has(M.termOf('烷烃').要点, 'CₙH₂ₙ₊₂', 'termOf(烷烃).要点 记通式');
has(M.termOf('烯烃').注意, '乙烯是最简单的烯烃', 'termOf(烯烃).注意 记最简单');
has(M.termOf('炔烃').要点, 'CₙH₂ₙ₋₂', 'termOf(炔烃).要点 记通式');
has(M.termOf('烃').定义, '仅含碳和氢两种元素', 'termOf(烃).定义 记定义');
has(M.termOf('烃').注意, '可能的断键部位与相应反应类型', 'termOf(烃).注意 记断键依据');

const eT = M.termOf('量子色动力学胶子禁闭');
ok(eT !== null, 'termOf 未命中返回非 null');
eq(eT === undefined ? undefined : keysOf(eT), TE, 'termOf 未命中 5 键');
eq(eT === undefined ? undefined : eT.术语, null, 'termOf 未命中 术语 为 null');
has(eT === undefined ? '' : eT.说明, '未匹配到', 'termOf 未命中 说明文字');

/* ===== 11. numberOf ===== */

ok(M.numberOf('') === null, 'numberOf 空白串返回 null');
ok(M.numberOf(null) === null, 'numberOf null 返回 null');
ok(M.numberOf(undefined) === null, 'numberOf undefined 返回 null');
ok(M.numberOf('   ') === null, 'numberOf 纯空白返回 null');

const NUMBER_CASES = [
  ['80.1', '苯的沸点', '80.1 ℃'],
  ['5.5', '苯的熔点', '5.5 ℃'],
  ['0.88', '苯的密度', '0.88 g/cm³'],
  ['139', '苯的碳碳键长', '139 pm'],
  ['133', '乙烯的碳碳双键键长', '133 pm'],
  ['120pm', '乙炔的碳碳三键键长', '120 pm'],
  ['120°', '乙烯的键角', '约为 120°'],
  ['180°', '乙炔的键角', '180°'],
  ['36.1', '正戊烷的沸点', '36.1 ℃'],
  ['27.9', '异戊烷的沸点', '27.9 ℃'],
  ['9.5', '新戊烷的沸点', '9.5 ℃'],
  ['3000', '氧炔焰的温度', '可超过 3 000 ℃'],
  ['50-60', '苯硝化反应的温度', '50~60 ℃'],
  ['70-80', '苯磺化反应的温度', '70~80 ℃'],
  ['0.423', '甲烷的密度', '0.423 g·cm⁻³'],
  ['0.545', '乙烷的密度', '0.545 g·cm⁻³'],
  ['0.501', '丙烷的密度', '0.501 g·cm⁻³'],
  ['0.579', '丁烷的密度', '0.579 g·cm⁻³'],
  ['0.867', '甲苯与乙苯的密度', '0.867 g·cm⁻³'],
  ['0.880', '邻二甲苯的密度', '0.880 g·cm⁻³'],
  ['0.621', '顺-2-丁烯的密度', '0.621 g·cm⁻³'],
  ['0.604', '反-2-丁烯的密度', '0.604 g·cm⁻³'],
  ['2000', '导电高分子获诺贝尔化学奖的年份', '2000 年'],
  ['80', '萘的熔点', '80 ℃'],
  ['10', '萘分子中碳原子的数目', '10 个'],
  ['14', '蒽分子中碳原子的数目', '14 个'],
  ['1.00', '复习与提高第 6 题中脂肪烃的质量', '1.00 g'],
  ['3.08', '复习与提高第 6 题中 CO₂ 的质量', '3.08 g'],
  ['1.44', '复习与提高第 6 题中 H₂O 的质量', '1.44 g'],
  ['100', '复习与提高第 6 题中脂肪烃的相对分子质量', '100'],
  ['0.70', '第二节练习第 7 题中有机化合物的质量', '0.70 g'],
  ['2.20', '第二节练习第 7 题中 CO₂ 的质量', '2.20 g'],
  ['0.90', '第二节练习第 7 题中 H₂O 的质量', '0.90 g'],
  ['70', '第二节练习第 7 题中相对分子质量', '70'],
  ['8:5', '第三节练习第 9 题中 CO₂ 与 H₂O 的物质的量之比', '8∶5'],
  ['120', '我国建成的乙烯厂年产规模', '120 万吨'],
];
for (const [q, o, v] of NUMBER_CASES) {
  const r = M.numberOf(q);
  obj(r, 'numberOf(' + q + ') 返回对象');
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.对象, o, 'numberOf(' + q + ').对象');
  eq(r.数值, v, 'numberOf(' + q + ').数值');
  ok(typeof r.含义 === 'string' && r.含义.length > 0, 'numberOf(' + q + ').含义 非空字符串');
  ok(typeof r.注意 === 'string' && r.注意.length > 0, 'numberOf(' + q + ').注意 非空字符串');
}
has(M.numberOf('80.1').含义, '苯易挥发', 'numberOf(80.1).含义 记易挥发');
has(M.numberOf('139').注意, '介于碳碳单键和碳碳双键的键长之间', 'numberOf(139).注意 记介于');
has(M.numberOf('133').注意, '120°', 'numberOf(133).注意 记图标注');
has(M.numberOf('120pm').注意, '图 2-5', 'numberOf(120pm).注意 记图号');
has(M.numberOf('180°').注意, 'sp 杂化', 'numberOf(180°).注意 记杂化');
has(M.numberOf('36.1').对象, '正戊烷的沸点', 'numberOf(36.1).对象 与 numberOf(27.9) 区分');
has(M.numberOf('0.867').含义, '表 2-2 中甲苯与乙苯的密度均为', 'numberOf(0.867).含义 记表 2-2 并列');
has(M.numberOf('0.867').注意, '苯的同系物密度比水的小', 'numberOf(0.867).注意 记密度比水小');
has(M.numberOf('0.880').对象, '邻二甲苯的密度', 'numberOf(0.880) 未被 0.88 吃掉');
has(M.numberOf('70').对象, '第二节练习第 7 题中相对分子质量', 'numberOf(70) 未被 70-80 吃掉');
has(M.numberOf('100').对象, '复习与提高第 6 题中脂肪烃的相对分子质量', 'numberOf(100) 未被 1.00 吃掉');
has(M.numberOf('120').对象, '我国建成的乙烯厂年产规模', 'numberOf(120) 未被 120pm/120° 吃掉');

const eNm = M.numberOf('量子色动力学胶子禁闭');
ok(eNm !== null, 'numberOf 未命中返回非 null');
eq(eNm === undefined ? undefined : keysOf(eNm), NME, 'numberOf 未命中 5 键');
eq(eNm === undefined ? undefined : eNm.对象, null, 'numberOf 未命中 对象 为 null');
has(eNm === undefined ? '' : eNm.说明, '未匹配到', 'numberOf 未命中 说明文字');

/* ===== 12. calcOf ===== */

ok(M.calcOf('') === null, 'calcOf 空白串返回 null');
ok(M.calcOf(null) === null, 'calcOf null 返回 null');
ok(M.calcOf(undefined) === null, 'calcOf undefined 返回 null');
ok(M.calcOf('   ') === null, 'calcOf 纯空白返回 null');

const CALC_CASES = [
  ['燃烧', '由燃烧产物求实验式与分子式'],
  ['完全燃烧', '由燃烧产物求实验式与分子式'],
  ['实验式', '由元素质量分数求实验式'],
  ['相对分子质量', '求相对分子质量'],
  ['质谱', '求相对分子质量'],
  ['通式', '由通式与燃烧产物比例推分子式'],
  ['一氯代物', '数同分异构体与一氯代物种数'],
  ['同分异构体数目', '数同分异构体与一氯代物种数'],
  ['计算', '本章计算类型'],
];
for (const [q, o] of CALC_CASES) {
  const r = M.calcOf(q);
  obj(r, 'calcOf(' + q + ') 返回对象');
  eq(keysOf(r), CAK, 'calcOf(' + q + ') 键序列');
  eq(r.对象, o, 'calcOf(' + q + ').对象');
  str(r.依据, 'calcOf(' + q + ').依据');
  arr(r.步骤, 'calcOf(' + q + ').步骤 是非空数组');
  eq(r.步骤.length, 4, 'calcOf(' + q + ').步骤 共 4 步');
  str(r.注意, 'calcOf(' + q + ').注意');
}
has(M.calcOf('燃烧').依据, '两者之和与样品质量之差即为氧元素质量', 'calcOf(燃烧).依据 记氧元素');
has(M.calcOf('燃烧').步骤[0], 'n(C) = m(CO₂)/44', 'calcOf(燃烧).步骤[0] 记碳');
has(M.calcOf('燃烧').步骤[1], 'n(H) = 2m(H₂O)/18', 'calcOf(燃烧).步骤[1] 记氢');
has(M.calcOf('燃烧').注意, '0.70 g 生成 2.20 g CO₂ 与 0.90 g H₂O', 'calcOf(燃烧).注意 记第二节第 7 题');
has(M.calcOf('燃烧').注意, '1.00 g 生成 3.08 g CO₂ 与 1.44 g H₂O', 'calcOf(燃烧).注意 记复习题第 6 题');
has(M.calcOf('实验式').注意, '不表示真实分子中原子个数', 'calcOf(实验式).注意');
has(M.calcOf('质谱').依据, '分子离子峰的质荷比', 'calcOf(质谱).依据 记质荷比');
has(M.calcOf('质谱').步骤[0], '高能电子流轰击样品', 'calcOf(质谱).步骤[0]');
has(M.calcOf('通式').依据, 'CₙH₂ₙ₋₆', 'calcOf(通式).依据 记苯同系物通式');
has(M.calcOf('通式').注意, '8∶5', 'calcOf(通式).注意 记第三节第 9 题');
has(M.calcOf('一氯代物').依据, '不同化学环境的氢原子的种数', 'calcOf(一氯代物).依据 记氢环境');
has(M.calcOf('计算').注意, '由通式与 CO₂、H₂O 的物质的量之比推分子式', 'calcOf(计算).注意 记补充类型');

const eC = M.calcOf('量子色动力学胶子禁闭');
ok(eC !== null, 'calcOf 未命中返回非 null');
eq(eC === undefined ? undefined : keysOf(eC), CAE, 'calcOf 未命中 5 键');
eq(eC === undefined ? undefined : eC.对象, null, 'calcOf 未命中 对象 为 null');
has(eC === undefined ? '' : eC.说明, '未匹配到', 'calcOf 未命中 说明文字');

/* ===== 13. TRAPS 全量 + trapOf ===== */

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

ok(M.trapOf('') === null, 'trapOf 空白串返回 null');
ok(M.trapOf(null) === null, 'trapOf null 返回 null');
ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');
ok(M.trapOf('量子色动力学胶子禁闭与超对称弦景观') === null, 'trapOf 未命中返回 null');

// 抽样：用真实题干
const t0 = M.TRAPS[0];
obj(M.trapOf(t0.q), 'trapOf(TRAPS[0].q) 返回对象');
eq(M.trapOf(t0.q).a, t0.a, 'trapOf(TRAPS[0].q).a');
eq(M.trapOf(t0.q).why, t0.why, 'trapOf(TRAPS[0].q).why');

const tCuo = TR.find((t) => t.a === '错');
ok(tCuo !== undefined, 'TRAPS 中存在判错条');
obj(M.trapOf(tCuo.q), 'trapOf(判错条.q) 返回对象');
eq(M.trapOf(tCuo.q).ok, false, 'trapOf(判错条.q).ok 为 false');

// 子串匹配：截取真实题干的一段
const qSeg = NQ(t0.q).slice(0, 8);
obj(M.trapOf(qSeg), 'trapOf(题干前 8 字) 走子串匹配返回对象');
eq(NQ(M.trapOf(qSeg).q), NQ(t0.q), 'trapOf(题干前 8 字) 命中同一条');

// 关键词覆盖
const allQ = TR.map((t) => NQ(t.q)).join('');
has(allQ, '烷烃', 'TRAPS 覆盖「烷烃」');
has(allQ, '同分异构', 'TRAPS 覆盖「同分异构」');
has(allQ, '系统命名', 'TRAPS 覆盖「系统命名」');
has(allQ, '顺式', 'TRAPS 覆盖「顺式」');
has(allQ, '2-丁烯', 'TRAPS 覆盖「2-丁烯」');
has(allQ, '乙炔', 'TRAPS 覆盖「乙炔」');
has(allQ, '二烯烃', 'TRAPS 覆盖「二烯烃」');
has(allQ, '苯环', 'TRAPS 覆盖「苯环」');
has(allQ, '大π键', 'TRAPS 覆盖「大π键」');
has(allQ, '甲苯', 'TRAPS 覆盖「甲苯」');
has(allQ, 'TNT', 'TRAPS 覆盖「TNT」');
has(allQ, '稠环', 'TRAPS 覆盖「稠环」');
has(allQ, '加聚', 'TRAPS 覆盖「加聚」');
has(allQ, '导电高分子', 'TRAPS 覆盖「导电高分子」');

/* ===== 汇总 ===== */

const total = pass + fails.length;
console.log('选必3 第二章 烃 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
