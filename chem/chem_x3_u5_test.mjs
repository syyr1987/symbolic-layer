// 选必3 第五章 合成高分子 —— 测试层
// 覆盖：37 常量 + 14 函数 + TRAPS 300 条
import * as M from './chem_x3_u5.mjs';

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
const TK = '术语,定义,要点,注意';
const TE = '术语,定义,要点,注意,说明';
const NMK = '对象,数值,含义,注意';
const NME = '对象,数值,含义,注意,说明';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

/* ===== 0. 导出清单与函数类型（陷阱 83：必须显式字面量） ===== */

ok(typeof M.layerOf === 'function', 'layerOf 是函数');
ok(typeof M.polymerOf === 'function', 'polymerOf 是函数');
ok(typeof M.additionOf === 'function', 'additionOf 是函数');
ok(typeof M.condensationOf === 'function', 'condensationOf 是函数');
ok(typeof M.materialOf === 'function', 'materialOf 是函数');
ok(typeof M.plasticOf === 'function', 'plasticOf 是函数');
ok(typeof M.fiberOf === 'function', 'fiberOf 是函数');
ok(typeof M.rubberOf === 'function', 'rubberOf 是函数');
ok(typeof M.functionalOf === 'function', 'functionalOf 是函数');
ok(typeof M.structureOf === 'function', 'structureOf 是函数');
ok(typeof M.reactionOf === 'function', 'reactionOf 是函数');
ok(typeof M.termOf === 'function', 'termOf 是函数');
ok(typeof M.numberOf === 'function', 'numberOf 是函数');
ok(typeof M.trapOf === 'function', 'trapOf 是函数');

ok(Array.isArray(M.TRAPS), 'TRAPS 是数组');
ok(Array.isArray(M.TRAPS_POLY), 'TRAPS_POLY 是数组');
ok(Array.isArray(M.TRAPS_MATERIAL), 'TRAPS_MATERIAL 是数组');
ok(Array.isArray(M.TRAPS_FUNCTION), 'TRAPS_FUNCTION 是数组');

/* ===== 1. 元信息 ===== */

{
  obj(M.UNIT_OPENING, 'UNIT_OPENING 是对象');
  eq(keysOf(M.UNIT_OPENING), '章,引言,caveat', 'UNIT_OPENING 键序列');
  eq(M.UNIT_OPENING.章, '第五章 合成高分子', 'UNIT_OPENING.章');
  arr(M.UNIT_OPENING.引言, 'UNIT_OPENING.引言 是数组');
  ok(M.UNIT_OPENING.引言.length === 4, 'UNIT_OPENING.引言 4 条（3 句正文 + 1 条图注）');
  has(M.UNIT_OPENING.引言[2], '组成和结构特点决定了高分子的性质', 'UNIT_OPENING.引言 第 3 句结构决定性质');
  has(M.UNIT_OPENING.引言[3], '使用了高分子薄膜建材的高速铁路车站', 'UNIT_OPENING.引言 第 4 条是图注');
  has(M.UNIT_OPENING.引言.join(''), '高分子科学从诞生到现在还不足百年', 'UNIT_OPENING.引言 首句');
  has(M.UNIT_OPENING.引言.join(''), '完整的高分子材料工业体系已经建立', 'UNIT_OPENING.引言 工业体系');
  has(M.UNIT_OPENING.引言.join(''), '功能化', 'UNIT_OPENING.引言 功能化');
  has(M.UNIT_OPENING.引言.join(''), '智能化', 'UNIT_OPENING.引言 智能化');
  has(M.UNIT_OPENING.引言.join(''), '精细化', 'UNIT_OPENING.引言 精细化');
  str(M.UNIT_OPENING.caveat, 'UNIT_OPENING.caveat 非空');
  has(M.UNIT_OPENING.caveat, '第五章合成高分子', 'UNIT_OPENING.caveat 记原文无空格');
  has(M.UNIT_OPENING.caveat, '全角', 'UNIT_OPENING.caveat 记标点转换');
}

{
  obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
  eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  eq(M.UNIT_SKELETON.对象, '本章三层划分', 'UNIT_SKELETON.对象');
  arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是数组');
  ok(M.UNIT_SKELETON.layers.length === 3, 'UNIT_SKELETON.layers 三层');
  eq(M.UNIT_SKELETON.layers[0].层, '聚合层', 'UNIT_SKELETON 第一层名');
  eq(M.UNIT_SKELETON.layers[1].层, '通用层', 'UNIT_SKELETON 第二层名');
  eq(M.UNIT_SKELETON.layers[2].层, '功能层', 'UNIT_SKELETON 第三层名');
  has(M.UNIT_SKELETON.layers[0].节, '第一节 合成高分子的基本方法', 'UNIT_SKELETON 聚合层对应第一节');
  has(M.UNIT_SKELETON.layers[1].节, '一、通用高分子材料', 'UNIT_SKELETON 通用层对应小节一');
  has(M.UNIT_SKELETON.layers[2].节, '二、功能高分子材料', 'UNIT_SKELETON 功能层对应小节二');
  has(M.UNIT_SKELETON.caveat, '只有两节', 'UNIT_SKELETON.caveat 说明两节');
  has(M.UNIT_SKELETON.caveat, '并列小节', 'UNIT_SKELETON.caveat 说明并列小节');
}

{
  obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
  eq(keysOf(M.CONCEPT_MAP), '对象,第一节,通用,功能,主线,caveat', 'CONCEPT_MAP 键序列');
  eq(M.CONCEPT_MAP.对象, '本章概念地图', 'CONCEPT_MAP.对象');
  has(M.CONCEPT_MAP.第一节, '加成聚合反应', 'CONCEPT_MAP.第一节 含加聚');
  has(M.CONCEPT_MAP.第一节, '缩合聚合反应', 'CONCEPT_MAP.第一节 含缩聚');
  has(M.CONCEPT_MAP.第一节, '双键', 'CONCEPT_MAP.第一节 烯类单体条件');
  has(M.CONCEPT_MAP.第一节, '两个', 'CONCEPT_MAP.第一节 官能团条件');
  has(M.CONCEPT_MAP.通用, '塑料', 'CONCEPT_MAP.通用 含塑料');
  has(M.CONCEPT_MAP.通用, '合成纤维', 'CONCEPT_MAP.通用 含合成纤维');
  has(M.CONCEPT_MAP.通用, '合成橡胶', 'CONCEPT_MAP.通用 含合成橡胶');
  has(M.CONCEPT_MAP.通用, '热塑性塑料', 'CONCEPT_MAP.通用 含热塑性');
  has(M.CONCEPT_MAP.通用, '热固性塑料', 'CONCEPT_MAP.通用 含热固性');
  has(M.CONCEPT_MAP.功能, '高分子分离膜', 'CONCEPT_MAP.功能 含分离膜');
  has(M.CONCEPT_MAP.功能, '高吸水性树脂', 'CONCEPT_MAP.功能 含高吸水');
  has(M.CONCEPT_MAP.主线, '线型', 'CONCEPT_MAP.主线 含线型');
  has(M.CONCEPT_MAP.主线, '支链型', 'CONCEPT_MAP.主线 含支链型');
  has(M.CONCEPT_MAP.主线, '网状', 'CONCEPT_MAP.主线 含网状');
  has(M.CONCEPT_MAP.主线, '反向设计', 'CONCEPT_MAP.主线 含反向设计');
  has(M.CONCEPT_MAP.caveat, '自拟', 'CONCEPT_MAP.caveat 声明自拟');
}

/* ===== 2. 聚合层 ===== */

{
  obj(M.POLYMER_DEFINE, 'POLYMER_DEFINE 是对象');
  eq(keysOf(M.POLYMER_DEFINE), '对象,合成,相对分子质量,caveat', 'POLYMER_DEFINE 键序列');
  eq(M.POLYMER_DEFINE.对象, '高分子的合成与相对分子质量', 'POLYMER_DEFINE.对象');
  has(M.POLYMER_DEFINE.合成, '有机化合物相互反应的性能', 'POLYMER_DEFINE.合成 原文措辞');
  has(M.POLYMER_DEFINE.合成, '相对分子质量较大', 'POLYMER_DEFINE.合成 结果');
  has(M.POLYMER_DEFINE.相对分子质量, '104 以上', 'POLYMER_DEFINE 相对分子质量量级');
  has(M.POLYMER_DEFINE.相对分子质量, '平均值', 'POLYMER_DEFINE 是平均值');
  has(M.POLYMER_DEFINE.相对分子质量, '分子长短不一', 'POLYMER_DEFINE 平均值原因');
  has(M.POLYMER_DEFINE.相对分子质量, '明确的数值', 'POLYMER_DEFINE 小分子对照');
  has(M.POLYMER_DEFINE.caveat, '上标', 'POLYMER_DEFINE.caveat 记上标丢失');
  has(M.POLYMER_DEFINE.caveat, '不擅改', 'POLYMER_DEFINE.caveat 声明不擅改');
}

{
  obj(M.POLYMER_TERMS, 'POLYMER_TERMS 是对象');
  eq(keysOf(M.POLYMER_TERMS), '对象,方法,英文词条,caveat', 'POLYMER_TERMS 键序列');
  has(M.POLYMER_TERMS.方法, '加成聚合反应', 'POLYMER_TERMS.方法 含加聚');
  has(M.POLYMER_TERMS.方法, '缩合聚合反应', 'POLYMER_TERMS.方法 含缩聚');
  has(M.POLYMER_TERMS.方法, '双键', 'POLYMER_TERMS.方法 加聚条件');
  has(M.POLYMER_TERMS.方法, '两个（或两个以上）官能团', 'POLYMER_TERMS.方法 缩聚条件');
  has(M.POLYMER_TERMS.英文词条, 'macromolecule', 'POLYMER_TERMS 英文 macromolecule');
  has(M.POLYMER_TERMS.英文词条, 'monomer', 'POLYMER_TERMS 英文 monomer');
  has(M.POLYMER_TERMS.英文词条, 'polymer', 'POLYMER_TERMS 英文 polymer');
  has(M.POLYMER_TERMS.caveat, '第 10、12、14 行', 'POLYMER_TERMS.caveat 记行号');
}

{
  obj(M.ADDITION_POLY, 'ADDITION_POLY 是对象');
  eq(keysOf(M.ADDITION_POLY), '对象,反应,定义,单体,链节,公式,caveat', 'ADDITION_POLY 键序列');
  eq(M.ADDITION_POLY.对象, '加成聚合反应', 'ADDITION_POLY.对象');
  has(M.ADDITION_POLY.反应, '氯乙烯', 'ADDITION_POLY.反应 氯乙烯');
  has(M.ADDITION_POLY.反应, '相互加成的方式', 'ADDITION_POLY.反应 加成方式');
  has(M.ADDITION_POLY.反应, '链状的高分子', 'ADDITION_POLY.反应 链状');
  has(M.ADDITION_POLY.定义, '加成聚合反应（简称加聚反应）', 'ADDITION_POLY.定义 简称');
  has(M.ADDITION_POLY.单体, '原料氯乙烯称为单体', 'ADDITION_POLY.单体 定义');
  has(M.ADDITION_POLY.单体, '加成聚合物（简称加聚物）', 'ADDITION_POLY.单体 加聚物简称');
  has(M.ADDITION_POLY.链节, '—CH2—CHCl—', 'ADDITION_POLY.链节 聚氯乙烯链节');
  has(M.ADDITION_POLY.链节, '重复结构单元', 'ADDITION_POLY.链节 别名');
  has(M.ADDITION_POLY.链节, '聚合度', 'ADDITION_POLY.链节 聚合度');
  has(M.ADDITION_POLY.公式, '链节的相对质量 × n', 'ADDITION_POLY.公式 原文');
  has(M.ADDITION_POLY.caveat, '结构简式', 'ADDITION_POLY.caveat 记结构式碎片');
}

{
  obj(M.CONDENSATION_POLY, 'CONDENSATION_POLY 是对象');
  eq(keysOf(M.CONDENSATION_POLY), '对象,引入,实例,定义,副产物,可逆,端基,配平,小分子数,caveat', 'CONDENSATION_POLY 键序列');
  eq(M.CONDENSATION_POLY.对象, '缩合聚合反应', 'CONDENSATION_POLY.对象');
  has(M.CONDENSATION_POLY.引入, '乙酸与乙醇', 'CONDENSATION_POLY.引入 酯化');
  has(M.CONDENSATION_POLY.引入, '可逆反应', 'CONDENSATION_POLY.引入 可逆');
  has(M.CONDENSATION_POLY.引入, '移除反应生成的水', 'CONDENSATION_POLY.引入 移水');
  has(M.CONDENSATION_POLY.实例, '己二酸与乙二醇', 'CONDENSATION_POLY.实例 单体');
  has(M.CONDENSATION_POLY.实例, '聚酯', 'CONDENSATION_POLY.实例 产物');
  has(M.CONDENSATION_POLY.定义, '缩合聚合反应（简称缩聚反应）', 'CONDENSATION_POLY.定义 简称');
  has(M.CONDENSATION_POLY.副产物, '缩合聚合物（简称缩聚物）', 'CONDENSATION_POLY.副产物 缩聚物简称');
  has(M.CONDENSATION_POLY.副产物, 'H2O', 'CONDENSATION_POLY.副产物 水');
  has(M.CONDENSATION_POLY.副产物, '重要不同之处', 'CONDENSATION_POLY.副产物 与加聚区别');
  has(M.CONDENSATION_POLY.可逆, '多为可逆反应', 'CONDENSATION_POLY.可逆');
  has(M.CONDENSATION_POLY.可逆, '及时移除', 'CONDENSATION_POLY.可逆 措施');
  has(M.CONDENSATION_POLY.端基, '方括号外侧写出端基', 'CONDENSATION_POLY.端基 缩聚物写端基');
  has(M.CONDENSATION_POLY.端基, '加聚物的端基不确定', 'CONDENSATION_POLY.端基 加聚物不写');
  has(M.CONDENSATION_POLY.配平, '各单体物质的量', 'CONDENSATION_POLY.配平 单体物质的量');
  has(M.CONDENSATION_POLY.配平, '下角标', 'CONDENSATION_POLY.配平 下角标');
  has(M.CONDENSATION_POLY.小分子数, 'n-1', 'CONDENSATION_POLY 一种单体 n-1');
  has(M.CONDENSATION_POLY.小分子数, '2n-1', 'CONDENSATION_POLY 两种单体 2n-1');
  has(M.CONDENSATION_POLY.小分子数, '一种单体', 'CONDENSATION_POLY 区分一种单体');
  has(M.CONDENSATION_POLY.小分子数, '两种单体', 'CONDENSATION_POLY 区分两种单体');
  has(M.CONDENSATION_POLY.caveat, '端基', 'CONDENSATION_POLY.caveat 记端基结论');
}

{
  obj(M.POLYESTER_EXAMPLE, 'POLYESTER_EXAMPLE 是对象');
  eq(keysOf(M.POLYESTER_EXAMPLE), '对象,一种单体,两种单体,对照,caveat', 'POLYESTER_EXAMPLE 键序列');
  eq(M.POLYESTER_EXAMPLE.对象, '缩聚反应的两个方程示例', 'POLYESTER_EXAMPLE.对象');
  has(M.POLYESTER_EXAMPLE.一种单体, '6-羟基己酸', 'POLYESTER_EXAMPLE.一种单体 物种');
  has(M.POLYESTER_EXAMPLE.一种单体, '(n-1)H2O', 'POLYESTER_EXAMPLE.一种单体 小分子数');
  has(M.POLYESTER_EXAMPLE.两种单体, '对苯二甲酸', 'POLYESTER_EXAMPLE.两种单体 对苯二甲酸');
  has(M.POLYESTER_EXAMPLE.两种单体, '1,4-丁二醇', 'POLYESTER_EXAMPLE.两种单体 丁二醇');
  has(M.POLYESTER_EXAMPLE.两种单体, '(2n-1)H2O', 'POLYESTER_EXAMPLE.两种单体 小分子数');
  has(M.POLYESTER_EXAMPLE.两种单体, '聚对苯二甲酸丁二酯', 'POLYESTER_EXAMPLE.两种单体 产物');
  has(M.POLYESTER_EXAMPLE.对照, 'n-1 个 H2O', 'POLYESTER_EXAMPLE.对照 一单体');
  has(M.POLYESTER_EXAMPLE.对照, '2n-1 个 H2O', 'POLYESTER_EXAMPLE.对照 两单体');
  has(M.POLYESTER_EXAMPLE.caveat, '苯环未保留', 'POLYESTER_EXAMPLE.caveat 声明不重建');
  has(M.POLYESTER_EXAMPLE.caveat, '箭头', 'POLYESTER_EXAMPLE.caveat 记箭头丢失');
}

{
  obj(M.STAUDINGER, 'STAUDINGER 是对象');
  eq(keysOf(M.STAUDINGER), '对象,身份,旧观点,新观点,假说,获奖,caveat', 'STAUDINGER 键序列');
  eq(M.STAUDINGER.对象, '高分子科学的奠基人——施陶丁格', 'STAUDINGER.对象');
  has(M.STAUDINGER.身份, '德国化学家', 'STAUDINGER.身份 德国');
  has(M.STAUDINGER.身份, 'H. Staudinger', 'STAUDINGER.身份 英文名');
  has(M.STAUDINGER.身份, '1881—1965', 'STAUDINGER.身份 生卒');
  has(M.STAUDINGER.身份, '弗赖堡大学', 'STAUDINGER.身份 任教单位');
  has(M.STAUDINGER.旧观点, '胶束形式存在', 'STAUDINGER.旧观点 胶束');
  has(M.STAUDINGER.旧观点, '小分子缔合', 'STAUDINGER.旧观点 缔合');
  has(M.STAUDINGER.新观点, '许多原子构成的大分子', 'STAUDINGER.新观点 大分子');
  has(M.STAUDINGER.新观点, '胶体性质', 'STAUDINGER.新观点 胶体');
  has(M.STAUDINGER.假说, '1922 年', 'STAUDINGER.假说 年份');
  has(M.STAUDINGER.假说, '以化学键相互结合形成大分子', 'STAUDINGER.假说 内容');
  has(M.STAUDINGER.假说, '共价键', 'STAUDINGER.假说 共价键');
  has(M.STAUDINGER.假说, '链状分子', 'STAUDINGER.假说 链状');
  has(M.STAUDINGER.获奖, '1953 年', 'STAUDINGER.获奖 年份');
  has(M.STAUDINGER.获奖, '诺贝尔化学奖', 'STAUDINGER.获奖 奖项');
  has(M.STAUDINGER.caveat, '双栏', 'STAUDINGER.caveat 记双栏');
  has(M.STAUDINGER.caveat, '未增删字句', 'STAUDINGER.caveat 声明未增删');
}

{
  obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(M.SECTION1_EXERCISES), '对象,题1,题2,题3,题4,题5,caveat', 'SECTION1_EXERCISES 键序列');
  has(M.SECTION1_EXERCISES.对象, '5 题', 'SECTION1_EXERCISES 五题');
  has(M.SECTION1_EXERCISES.题1, '链节', 'SECTION1_EXERCISES.题1 求链节');
  has(M.SECTION1_EXERCISES.题1, '1,3-丁二烯', 'SECTION1_EXERCISES.题1 丁二烯');
  has(M.SECTION1_EXERCISES.题1, '5-羟基戊酸', 'SECTION1_EXERCISES.题1 羟基戊酸');
  has(M.SECTION1_EXERCISES.题2, '单体', 'SECTION1_EXERCISES.题2 反推单体');
  has(M.SECTION1_EXERCISES.题3, '4-甲基苯乙烯', 'SECTION1_EXERCISES.题3 甲基苯乙烯');
  has(M.SECTION1_EXERCISES.题3, '乳酸', 'SECTION1_EXERCISES.题3 乳酸');
  has(M.SECTION1_EXERCISES.题4, '填序号', 'SECTION1_EXERCISES.题4 填序号');
  has(M.SECTION1_EXERCISES.题5, '塑料王', 'SECTION1_EXERCISES.题5 塑料王');
  has(M.SECTION1_EXERCISES.题5, '聚四氟乙烯', 'SECTION1_EXERCISES.题5 聚四氟乙烯');
  has(M.SECTION1_EXERCISES.题5, '三氯甲烷', 'SECTION1_EXERCISES.题5 A 物质');
  has(M.SECTION1_EXERCISES.caveat, '不重建结构简式', 'SECTION1_EXERCISES.caveat 声明不重建');
  has(M.SECTION1_EXERCISES.caveat, '不给答案', 'SECTION1_EXERCISES.caveat 声明不给答案');
}

/* ===== 3. 通用层 ===== */

{
  obj(M.MATERIAL_CLASS, 'MATERIAL_CLASS 是对象');
  eq(keysOf(M.MATERIAL_CLASS), '对象,分类,英文词条,caveat', 'MATERIAL_CLASS 键序列');
  eq(M.MATERIAL_CLASS.对象, '高分子材料的分类', 'MATERIAL_CLASS.对象');
  has(M.MATERIAL_CLASS.分类, '通用高分子材料', 'MATERIAL_CLASS.分类 含通用');
  has(M.MATERIAL_CLASS.分类, '功能高分子材料', 'MATERIAL_CLASS.分类 含功能');
  has(M.MATERIAL_CLASS.分类, '按用途和性能', 'MATERIAL_CLASS.分类 依据');
  has(M.MATERIAL_CLASS.分类, '黏合剂', 'MATERIAL_CLASS.分类 通用含黏合剂');
  has(M.MATERIAL_CLASS.分类, '涂料', 'MATERIAL_CLASS.分类 通用含涂料');
  has(M.MATERIAL_CLASS.分类, '导电高分子', 'MATERIAL_CLASS.分类 功能含导电');
  has(M.MATERIAL_CLASS.分类, '医用高分子', 'MATERIAL_CLASS.分类 功能含医用');
  has(M.MATERIAL_CLASS.英文词条, 'polymer materials', 'MATERIAL_CLASS 英文 polymer materials');
  has(M.MATERIAL_CLASS.英文词条, 'plastic', 'MATERIAL_CLASS 英文 plastic');
  has(M.MATERIAL_CLASS.caveat, '第 124 行', 'MATERIAL_CLASS.caveat 记行号');
}

{
  obj(M.PLASTIC_BASE, 'PLASTIC_BASE 是对象');
  eq(keysOf(M.PLASTIC_BASE), '对象,成分,助剂,热塑性,热固性,caveat', 'PLASTIC_BASE 键序列');
  eq(M.PLASTIC_BASE.对象, '塑料的组成与热塑热固', 'PLASTIC_BASE.对象');
  has(M.PLASTIC_BASE.成分, '主要成分是合成树脂', 'PLASTIC_BASE.成分 合成树脂');
  has(M.PLASTIC_BASE.成分, '聚乙烯', 'PLASTIC_BASE.成分 举聚乙烯');
  has(M.PLASTIC_BASE.成分, '聚苯乙烯', 'PLASTIC_BASE.成分 举聚苯乙烯');
  has(M.PLASTIC_BASE.成分, '脲醛树脂', 'PLASTIC_BASE.成分 举脲醛树脂');
  has(M.PLASTIC_BASE.成分, '加工助剂', 'PLASTIC_BASE.成分 助剂');
  has(M.PLASTIC_BASE.助剂, '无色、硬质、耐热性差', 'PLASTIC_BASE.助剂 聚氯乙烯本性');
  has(M.PLASTIC_BASE.助剂, '增塑剂', 'PLASTIC_BASE.助剂 增塑剂');
  has(M.PLASTIC_BASE.助剂, '热稳定剂', 'PLASTIC_BASE.助剂 热稳定剂');
  has(M.PLASTIC_BASE.助剂, '着色剂', 'PLASTIC_BASE.助剂 着色剂');
  has(M.PLASTIC_BASE.热塑性, '可以反复加热熔融加工', 'PLASTIC_BASE.热塑性 判据');
  has(M.PLASTIC_BASE.热塑性, '热塑性塑料', 'PLASTIC_BASE.热塑性 术语');
  has(M.PLASTIC_BASE.热固性, '不能加热熔融', 'PLASTIC_BASE.热固性 判据');
  has(M.PLASTIC_BASE.热固性, '只能一次成型', 'PLASTIC_BASE.热固性 一次成型');
  has(M.PLASTIC_BASE.热固性, '酚醛树脂', 'PLASTIC_BASE.热固性 举例');
  has(M.PLASTIC_BASE.caveat, '多彩的塑料制品', 'PLASTIC_BASE.caveat 记图注');
}

{
  obj(M.PVC_FILM, 'PVC_FILM 是对象');
  eq(keysOf(M.PVC_FILM), '对象,优点,加剂,作用,结论,caveat', 'PVC_FILM 键序列');
  eq(M.PVC_FILM.对象, '聚氯乙烯薄膜能用于食品包装吗', 'PVC_FILM.对象');
  has(M.PVC_FILM.优点, '透明性好', 'PVC_FILM.优点 透明');
  has(M.PVC_FILM.优点, '防潮', 'PVC_FILM.优点 防潮');
  has(M.PVC_FILM.优点, '防水', 'PVC_FILM.优点 防水');
  has(M.PVC_FILM.优点, '绝缘', 'PVC_FILM.优点 绝缘');
  has(M.PVC_FILM.加剂, '较硬', 'PVC_FILM.加剂 本身较硬');
  has(M.PVC_FILM.加剂, '邻苯二甲酸二丁酯', 'PVC_FILM.加剂 增塑剂例一');
  has(M.PVC_FILM.加剂, '邻苯二甲酸二辛酯', 'PVC_FILM.加剂 增塑剂例二');
  has(M.PVC_FILM.作用, '润滑的作用', 'PVC_FILM.作用 润滑');
  has(M.PVC_FILM.作用, '利于高分子链的运动', 'PVC_FILM.作用 利于链运动');
  has(M.PVC_FILM.结论, '逃逸', 'PVC_FILM.结论 逃逸');
  has(M.PVC_FILM.结论, '一定毒性', 'PVC_FILM.结论 毒性');
  has(M.PVC_FILM.结论, '不能用含增塑剂', 'PVC_FILM.结论 结论');
  has(M.PVC_FILM.caveat, '双栏', 'PVC_FILM.caveat 记双栏');
}

{
  obj(M.PE_HD_LD, 'PE_HD_LD 是对象');
  eq(keysOf(M.PE_HD_LD), '对象,高压法,低压法,脚注,caveat', 'PE_HD_LD 键序列');
  eq(M.PE_HD_LD.对象, '聚乙烯的两种合成方法', 'PE_HD_LD.对象');
  has(M.PE_HD_LD.高压法, '较高压力与较高温度', 'PE_HD_LD.高压法 条件');
  has(M.PE_HD_LD.高压法, '引发剂', 'PE_HD_LD.高压法 引发剂');
  has(M.PE_HD_LD.高压法, '较多支链', 'PE_HD_LD.高压法 支链');
  has(M.PE_HD_LD.高压法, '低密度聚乙烯（LDPE）', 'PE_HD_LD.高压法 简称');
  has(M.PE_HD_LD.低压法, '较低压力和温度', 'PE_HD_LD.低压法 条件');
  has(M.PE_HD_LD.低压法, '催化剂', 'PE_HD_LD.低压法 催化剂');
  has(M.PE_HD_LD.低压法, '支链较少', 'PE_HD_LD.低压法 支链');
  has(M.PE_HD_LD.低压法, '高密度聚乙烯（HDPE）', 'PE_HD_LD.低压法 简称');
  eq(M.PE_HD_LD.脚注, '引发剂是用来引发聚合反应的物质。', 'PE_HD_LD.脚注 原文');
  has(M.PE_HD_LD.caveat, '第 155 行', 'PE_HD_LD.caveat 记行号');
}

{
  obj(M.PE_TABLE, 'PE_TABLE 是对象');
  eq(keysOf(M.PE_TABLE), '对象,表名,列,聚合反应条件,高分子链的结构,密度,软化温度,行名丢失一,行名丢失二,caveat', 'PE_TABLE 键序列');
  has(M.PE_TABLE.表名, '表 5-1', 'PE_TABLE.表名 表号');
  has(M.PE_TABLE.表名, '高压法聚乙烯与低压法聚乙烯的对比', 'PE_TABLE.表名 全名');
  arr(M.PE_TABLE.列, 'PE_TABLE.列 是数组');
  eq(M.PE_TABLE.列.length, 3, 'PE_TABLE.列 三列');
  eq(M.PE_TABLE.列[0], '比较项目', 'PE_TABLE.列[0]');
  eq(M.PE_TABLE.列[1], '高压法聚乙烯', 'PE_TABLE.列[1]');
  eq(M.PE_TABLE.列[2], '低压法聚乙烯', 'PE_TABLE.列[2]');
  arr(M.PE_TABLE.聚合反应条件, 'PE_TABLE.聚合反应条件 是数组');
  eq(M.PE_TABLE.聚合反应条件.length, 2, 'PE_TABLE.聚合反应条件 两列值');
  has(M.PE_TABLE.聚合反应条件[0], '150 MPa~300 MPa', 'PE_TABLE 高压法压力');
  has(M.PE_TABLE.聚合反应条件[0], '200 ℃左右', 'PE_TABLE 高压法温度');
  has(M.PE_TABLE.聚合反应条件[0], '引发剂', 'PE_TABLE 高压法引发剂');
  has(M.PE_TABLE.聚合反应条件[1], '0.1 MPa~2 MPa', 'PE_TABLE 低压法压力');
  has(M.PE_TABLE.聚合反应条件[1], '60~100 ℃', 'PE_TABLE 低压法温度');
  has(M.PE_TABLE.聚合反应条件[1], '催化剂', 'PE_TABLE 低压法催化剂');
  arr(M.PE_TABLE.高分子链的结构, 'PE_TABLE.高分子链的结构 是数组');
  has(M.PE_TABLE.高分子链的结构[0], '较多支链', 'PE_TABLE 高压法支链');
  has(M.PE_TABLE.高分子链的结构[1], '丢失', 'PE_TABLE 低压法支链格丢失');
  arr(M.PE_TABLE.密度, 'PE_TABLE.密度 是数组');
  eq(M.PE_TABLE.密度[0], '0.91~0.93', 'PE_TABLE 高压法密度');
  eq(M.PE_TABLE.密度[1], '0.94~0.97', 'PE_TABLE 低压法密度');
  arr(M.PE_TABLE.软化温度, 'PE_TABLE.软化温度 是数组');
  eq(M.PE_TABLE.软化温度[0], '105~120', 'PE_TABLE 高压法软化温度');
  eq(M.PE_TABLE.软化温度[1], '120~140', 'PE_TABLE 低压法软化温度');
  arr(M.PE_TABLE.行名丢失一, 'PE_TABLE.行名丢失一 是数组');
  has(M.PE_TABLE.行名丢失一[0], '无毒，较柔软', 'PE_TABLE 行名丢失一 高压法值');
  arr(M.PE_TABLE.行名丢失二, 'PE_TABLE.行名丢失二 是数组');
  has(M.PE_TABLE.行名丢失二[0], '食品包装袋', 'PE_TABLE 行名丢失二 高压法用途');
  has(M.PE_TABLE.行名丢失二[1], '瓶、桶、板、管', 'PE_TABLE 行名丢失二 低压法用途');
  has(M.PE_TABLE.caveat, '表头', 'PE_TABLE.caveat 记表头丢失');
  has(M.PE_TABLE.caveat, '丢失', 'PE_TABLE.caveat 记行名丢失');
}

{
  obj(M.PE_CHAIN, 'PE_CHAIN 是对象');
  eq(keysOf(M.PE_CHAIN), '对象,旋转,纠缠,支链影响,溶解,用途,caveat', 'PE_CHAIN 键序列');
  eq(M.PE_CHAIN.对象, '聚乙烯分子链的形态与性能', 'PE_CHAIN.对象');
  has(M.PE_CHAIN.旋转, '围绕键轴旋转', 'PE_CHAIN.旋转 键轴旋转');
  has(M.PE_CHAIN.旋转, '不影响键的强度', 'PE_CHAIN.旋转 不影响强度');
  has(M.PE_CHAIN.旋转, '不规则的', 'PE_CHAIN.旋转 不规则形态');
  has(M.PE_CHAIN.纠缠, '好似一团乱麻', 'PE_CHAIN.纠缠 乱麻');
  has(M.PE_CHAIN.纠缠, '恢复卷曲状态', 'PE_CHAIN.纠缠 恢复卷曲');
  has(M.PE_CHAIN.纠缠, '具有一定的弹性', 'PE_CHAIN.纠缠 弹性');
  has(M.PE_CHAIN.支链影响, '链越长', 'PE_CHAIN.支链影响 链长');
  has(M.PE_CHAIN.支链影响, '作用力越大', 'PE_CHAIN.支链影响 作用力');
  has(M.PE_CHAIN.支链影响, '疏密远近', 'PE_CHAIN.支链影响 疏密');
  has(M.PE_CHAIN.支链影响, '低密度聚乙烯', 'PE_CHAIN.支链影响 举低密度');
  has(M.PE_CHAIN.溶解, '加热均可熔融', 'PE_CHAIN.溶解 熔融');
  has(M.PE_CHAIN.溶解, '溶于某些溶剂', 'PE_CHAIN.溶解 溶解');
  has(M.PE_CHAIN.用途, '食品包装袋', 'PE_CHAIN.用途 低密度用途');
  has(M.PE_CHAIN.用途, '不用加入增塑剂', 'PE_CHAIN.用途 不需增塑剂');
  has(M.PE_CHAIN.用途, '棒材', 'PE_CHAIN.用途 高密度棒材');
  has(M.PE_CHAIN.caveat, '图 5-3', 'PE_CHAIN.caveat 记图注');
}

{
  obj(M.UHMWPE, 'UHMWPE 是对象');
  eq(keysOf(M.UHMWPE), '对象,条件,性能,用途,caveat', 'UHMWPE 键序列');
  eq(M.UHMWPE.对象, '超高相对分子质量聚乙烯', 'UHMWPE.对象');
  has(M.UHMWPE.条件, '改进聚合反应的催化剂', 'UHMWPE.条件 改催化剂');
  has(M.UHMWPE.条件, '相对分子质量大于 106', 'UHMWPE.条件 量级');
  has(M.UHMWPE.性能, '高强度', 'UHMWPE.性能 高强度');
  has(M.UHMWPE.性能, '高耐磨性', 'UHMWPE.性能 耐磨');
  has(M.UHMWPE.性能, '使用温度范围广', 'UHMWPE.性能 温度范围');
  has(M.UHMWPE.性能, '耐化学腐蚀', 'UHMWPE.性能 耐腐蚀');
  has(M.UHMWPE.用途, '防弹服', 'UHMWPE.用途 防弹服');
  has(M.UHMWPE.用途, '防弹头盔', 'UHMWPE.用途 头盔');
  has(M.UHMWPE.用途, '绳缆', 'UHMWPE.用途 绳缆');
  has(M.UHMWPE.caveat, '上标', 'UHMWPE.caveat 记上标丢失');
}

{
  obj(M.POLYMER_NAMING, 'POLYMER_NAMING 是对象');
  eq(keysOf(M.POLYMER_NAMING), '对象,天然,合成,树脂,橡胶,纤维,主语丢失,caveat', 'POLYMER_NAMING 键序列');
  eq(M.POLYMER_NAMING.对象, '高分子的命名', 'POLYMER_NAMING.对象');
  has(M.POLYMER_NAMING.天然, '习惯使用的专有名称', 'POLYMER_NAMING.天然 专名');
  has(M.POLYMER_NAMING.天然, '纤维素', 'POLYMER_NAMING.天然 纤维素');
  has(M.POLYMER_NAMING.天然, '甲壳质', 'POLYMER_NAMING.天然 甲壳质');
  has(M.POLYMER_NAMING.合成, '单体名称前加上「聚」字', 'POLYMER_NAMING.合成 加聚字');
  has(M.POLYMER_NAMING.合成, '聚丙烯腈', 'POLYMER_NAMING.合成 聚丙烯腈');
  has(M.POLYMER_NAMING.树脂, '聚对苯二甲酸乙二酯', 'POLYMER_NAMING.树脂 加聚');
  has(M.POLYMER_NAMING.树脂, '聚己二酰己二胺', 'POLYMER_NAMING.树脂 聚己二酰己二胺');
  has(M.POLYMER_NAMING.树脂, '酚醛树脂', 'POLYMER_NAMING.树脂 加树脂');
  has(M.POLYMER_NAMING.树脂, '脲醛树脂', 'POLYMER_NAMING.树脂 脲醛');
  has(M.POLYMER_NAMING.橡胶, '乙（烯）丙（烯）橡胶', 'POLYMER_NAMING.橡胶 乙丙');
  has(M.POLYMER_NAMING.橡胶, '顺丁（二烯）橡胶', 'POLYMER_NAMING.橡胶 顺丁');
  has(M.POLYMER_NAMING.纤维, '涤纶', 'POLYMER_NAMING.纤维 涤纶');
  has(M.POLYMER_NAMING.纤维, '腈纶', 'POLYMER_NAMING.纤维 腈纶');
  has(M.POLYMER_NAMING.纤维, '氯纶', 'POLYMER_NAMING.纤维 氯纶');
  has(M.POLYMER_NAMING.纤维, '锦纶', 'POLYMER_NAMING.纤维 锦纶');
  has(M.POLYMER_NAMING.纤维, '维纶', 'POLYMER_NAMING.纤维 维纶');
  has(M.POLYMER_NAMING.纤维, '聚丙烯腈纤维', 'POLYMER_NAMING.纤维 腈纶学名');
  has(M.POLYMER_NAMING.纤维, '聚乙烯醇缩甲醛纤维', 'POLYMER_NAMING.纤维 维纶学名');
  has(M.POLYMER_NAMING.主语丢失, '未加工处理的聚合物', 'POLYMER_NAMING.主语丢失 原文');
  has(M.POLYMER_NAMING.主语丢失, '不补', 'POLYMER_NAMING.主语丢失 声明不补');
  has(M.POLYMER_NAMING.caveat, '双栏', 'POLYMER_NAMING.caveat 记双栏');
}

{
  obj(M.DEGRADABLE, 'DEGRADABLE 是对象');
  eq(keysOf(M.DEGRADABLE), '对象,问题,思路,微生物降解,光降解,聚乳酸,生物降解塑料,二氧化碳,caveat', 'DEGRADABLE 键序列');
  eq(M.DEGRADABLE.对象, '可降解高分子', 'DEGRADABLE.对象');
  has(M.DEGRADABLE.问题, '白色污染', 'DEGRADABLE.问题 白色污染');
  has(M.DEGRADABLE.问题, '100 年不分解', 'DEGRADABLE.问题 100 年');
  has(M.DEGRADABLE.思路, '微生物降解', 'DEGRADABLE.思路 微生物降解');
  has(M.DEGRADABLE.思路, '光降解', 'DEGRADABLE.思路 光降解');
  has(M.DEGRADABLE.思路, '光敏剂', 'DEGRADABLE.思路 光敏剂');
  has(M.DEGRADABLE.微生物降解, '切断某些化学键', 'DEGRADABLE.微生物降解 断键');
  has(M.DEGRADABLE.微生物降解, 'CO2', 'DEGRADABLE.微生物降解 产物 CO2');
  has(M.DEGRADABLE.微生物降解, '图 5-4', 'DEGRADABLE.微生物降解 引图');
  has(M.DEGRADABLE.光降解, '化学键被破坏', 'DEGRADABLE.光降解 断键');
  has(M.DEGRADABLE.聚乳酸, '生物相容性', 'DEGRADABLE.聚乳酸 生物相容性');
  has(M.DEGRADABLE.聚乳酸, '生物可吸收性', 'DEGRADABLE.聚乳酸 可吸收性');
  has(M.DEGRADABLE.聚乳酸, '手术缝合线', 'DEGRADABLE.聚乳酸 缝合线');
  has(M.DEGRADABLE.聚乳酸, '药物缓释材料', 'DEGRADABLE.聚乳酸 缓释');
  has(M.DEGRADABLE.生物降解塑料, '一次性餐具', 'DEGRADABLE 餐具');
  has(M.DEGRADABLE.生物降解塑料, '农用地膜', 'DEGRADABLE 地膜');
  has(M.DEGRADABLE.二氧化碳, '稀土催化剂', 'DEGRADABLE.CO2 稀土催化剂');
  has(M.DEGRADABLE.二氧化碳, '环氧丙烷', 'DEGRADABLE.CO2 环氧丙烷');
  has(M.DEGRADABLE.caveat, '双栏', 'DEGRADABLE.caveat 记双栏');
}

{
  obj(M.PHENOLIC, 'PHENOLIC 是对象');
  eq(keysOf(M.PHENOLIC), '对象,定义,实验5_1,结论,caveat', 'PHENOLIC 键序列');
  eq(M.PHENOLIC.对象, '酚醛树脂', 'PHENOLIC.对象');
  has(M.PHENOLIC.定义, '生产历史已超过百年', 'PHENOLIC.定义 百年');
  has(M.PHENOLIC.定义, '酚', 'PHENOLIC.定义 酚');
  has(M.PHENOLIC.定义, '醛', 'PHENOLIC.定义 醛');
  has(M.PHENOLIC.定义, '酸或碱的催化', 'PHENOLIC.定义 酸碱催化');
  has(M.PHENOLIC.实验5_1, '2 g 苯酚', 'PHENOLIC.实验5_1 苯酚用量');
  has(M.PHENOLIC.实验5_1, '3 mL', 'PHENOLIC.实验5_1 甲醛体积');
  has(M.PHENOLIC.实验5_1, '40 %', 'PHENOLIC.实验5_1 甲醛质量分数');
  has(M.PHENOLIC.实验5_1, '3 滴浓盐酸', 'PHENOLIC.实验5_1 浓盐酸');
  has(M.PHENOLIC.实验5_1, '水浴中加热', 'PHENOLIC.实验5_1 水浴');
  has(M.PHENOLIC.结论, '酸或碱作用下均可', 'PHENOLIC.结论 酸碱均可');
  has(M.PHENOLIC.caveat, '第 239~241 行', 'PHENOLIC.caveat 记行号');
}

{
  obj(M.PHENOLIC_STRUCT, 'PHENOLIC_STRUCT 是对象');
  eq(keysOf(M.PHENOLIC_STRUCT), '对象,酸催化,碱催化,中间体,网状性质,用途,思考与讨论,caveat', 'PHENOLIC_STRUCT 键序列');
  eq(M.PHENOLIC_STRUCT.对象, '酚醛树脂的两种结构', 'PHENOLIC_STRUCT.对象');
  has(M.PHENOLIC_STRUCT.酸催化, '等物质的量的苯酚与甲醛', 'PHENOLIC_STRUCT.酸催化 等物质的量');
  has(M.PHENOLIC_STRUCT.酸催化, '羰基加成', 'PHENOLIC_STRUCT.酸催化 加成');
  has(M.PHENOLIC_STRUCT.酸催化, '羟甲基苯酚', 'PHENOLIC_STRUCT.酸催化 中间体');
  has(M.PHENOLIC_STRUCT.酸催化, '脱水缩合', 'PHENOLIC_STRUCT.酸催化 脱水缩合');
  has(M.PHENOLIC_STRUCT.酸催化, '线型结构', 'PHENOLIC_STRUCT.酸催化 线型');
  has(M.PHENOLIC_STRUCT.碱催化, '过量的甲醛', 'PHENOLIC_STRUCT.碱催化 甲醛过量');
  has(M.PHENOLIC_STRUCT.碱催化, '二羟甲基苯酚', 'PHENOLIC_STRUCT.碱催化 二羟甲基');
  has(M.PHENOLIC_STRUCT.碱催化, '三羟甲基苯酚', 'PHENOLIC_STRUCT.碱催化 三羟甲基');
  has(M.PHENOLIC_STRUCT.碱催化, '网状结构', 'PHENOLIC_STRUCT.碱催化 网状');
  has(M.PHENOLIC_STRUCT.中间体, '2,4-二羟甲基苯酚', 'PHENOLIC_STRUCT.中间体 二羟甲基');
  has(M.PHENOLIC_STRUCT.中间体, '2,4,6-三羟甲基苯酚', 'PHENOLIC_STRUCT.中间体 三羟甲基');
  has(M.PHENOLIC_STRUCT.网状性质, '不能软化或熔融', 'PHENOLIC_STRUCT.网状性质 不熔');
  has(M.PHENOLIC_STRUCT.网状性质, '不溶于一般溶剂', 'PHENOLIC_STRUCT.网状性质 不溶');
  has(M.PHENOLIC_STRUCT.用途, '绝缘', 'PHENOLIC_STRUCT.用途 绝缘');
  has(M.PHENOLIC_STRUCT.用途, '隔热', 'PHENOLIC_STRUCT.用途 隔热');
  has(M.PHENOLIC_STRUCT.用途, '阻燃', 'PHENOLIC_STRUCT.用途 阻燃');
  has(M.PHENOLIC_STRUCT.用途, '烹饪器具的手柄', 'PHENOLIC_STRUCT.用途 手柄');
  has(M.PHENOLIC_STRUCT.用途, '烧蚀材料', 'PHENOLIC_STRUCT.用途 烧蚀');
  has(M.PHENOLIC_STRUCT.思考与讨论, '线型结构、支链型结构和网状结构', 'PHENOLIC_STRUCT.思考与讨论 三类结构');
  has(M.PHENOLIC_STRUCT.思考与讨论, '尿素', 'PHENOLIC_STRUCT.思考与讨论 尿素');
  has(M.PHENOLIC_STRUCT.caveat, '结构式', 'PHENOLIC_STRUCT.caveat 记结构式碎片');
}

{
  obj(M.FIBER_CLASS, 'FIBER_CLASS 是对象');
  eq(keysOf(M.FIBER_CLASS), '对象,天然,再生,合成,化学纤维,历史,品种,用途,缺点,caveat', 'FIBER_CLASS 键序列');
  eq(M.FIBER_CLASS.对象, '纤维的分类', 'FIBER_CLASS.对象');
  has(M.FIBER_CLASS.天然, '棉花', 'FIBER_CLASS.天然 棉花');
  has(M.FIBER_CLASS.天然, '羊毛', 'FIBER_CLASS.天然 羊毛');
  has(M.FIBER_CLASS.天然, '蚕丝', 'FIBER_CLASS.天然 蚕丝');
  has(M.FIBER_CLASS.天然, '麻', 'FIBER_CLASS.天然 麻');
  has(M.FIBER_CLASS.再生, '木材', 'FIBER_CLASS.再生 木材');
  has(M.FIBER_CLASS.再生, '秸秆', 'FIBER_CLASS.再生 秸秆');
  has(M.FIBER_CLASS.合成, '石油', 'FIBER_CLASS.合成 石油');
  has(M.FIBER_CLASS.合成, '天然气', 'FIBER_CLASS.合成 天然气');
  has(M.FIBER_CLASS.化学纤维, '再生纤维与合成纤维统称', 'FIBER_CLASS.化学纤维 定义');
  has(M.FIBER_CLASS.历史, '20 世纪 30 年代', 'FIBER_CLASS.历史 年代');
  has(M.FIBER_CLASS.品种, '锦纶', 'FIBER_CLASS.品种 锦纶');
  has(M.FIBER_CLASS.品种, '涤纶', 'FIBER_CLASS.品种 涤纶');
  has(M.FIBER_CLASS.品种, '丙纶', 'FIBER_CLASS.品种 丙纶');
  has(M.FIBER_CLASS.品种, '强度高', 'FIBER_CLASS.品种 优点强度');
  has(M.FIBER_CLASS.品种, '不缩水', 'FIBER_CLASS.品种 不缩水');
  has(M.FIBER_CLASS.用途, '渔网', 'FIBER_CLASS.用途 渔网');
  has(M.FIBER_CLASS.用途, '降落伞', 'FIBER_CLASS.用途 降落伞');
  has(M.FIBER_CLASS.缺点, '维纶吸湿性较好', 'FIBER_CLASS.缺点 维纶例外');
  has(M.FIBER_CLASS.缺点, '不及天然纤维', 'FIBER_CLASS.缺点 不及天然');
  has(M.FIBER_CLASS.缺点, '混合纺织', 'FIBER_CLASS.缺点 混纺');
  has(M.FIBER_CLASS.caveat, 'synthetic fiber', 'FIBER_CLASS.caveat 记英文词条');
  has(M.FIBER_CLASS.caveat, '图 5-8', 'FIBER_CLASS.caveat 记图注');
}

{
  obj(M.POLYESTER_FIBER, 'POLYESTER_FIBER 是对象');
  eq(keysOf(M.POLYESTER_FIBER), '对象,地位,名称,方程,性能,用途,caveat', 'POLYESTER_FIBER 键序列');
  eq(M.POLYESTER_FIBER.对象, '聚酯纤维（涤纶）', 'POLYESTER_FIBER.对象');
  has(M.POLYESTER_FIBER.地位, '产量最大', 'POLYESTER_FIBER.地位 产量最大');
  has(M.POLYESTER_FIBER.名称, '商品名称', 'POLYESTER_FIBER.名称 商品名');
  has(M.POLYESTER_FIBER.名称, '聚对苯二甲酸乙二酯纤维', 'POLYESTER_FIBER.名称 学名');
  has(M.POLYESTER_FIBER.名称, '对苯二甲酸', 'POLYESTER_FIBER.名称 对苯二甲酸');
  has(M.POLYESTER_FIBER.名称, '乙二醇', 'POLYESTER_FIBER.名称 乙二醇');
  has(M.POLYESTER_FIBER.方程, '(2n-1)H2O', 'POLYESTER_FIBER.方程 小分子数');
  has(M.POLYESTER_FIBER.性能, '强度大', 'POLYESTER_FIBER.性能 强度');
  has(M.POLYESTER_FIBER.性能, '耐磨', 'POLYESTER_FIBER.性能 耐磨');
  has(M.POLYESTER_FIBER.性能, '易洗', 'POLYESTER_FIBER.性能 易洗');
  has(M.POLYESTER_FIBER.性能, '快干', 'POLYESTER_FIBER.性能 快干');
  has(M.POLYESTER_FIBER.性能, '保形性好', 'POLYESTER_FIBER.性能 保形');
  has(M.POLYESTER_FIBER.性能, '透气性和吸湿性差', 'POLYESTER_FIBER.性能 缺点');
  has(M.POLYESTER_FIBER.用途, '应用最广泛', 'POLYESTER_FIBER.用途 最广泛');
  has(M.POLYESTER_FIBER.用途, '航天服', 'POLYESTER_FIBER.用途 航天服');
  has(M.POLYESTER_FIBER.用途, '轮胎帘子', 'POLYESTER_FIBER.用途 帘子线');
  has(M.POLYESTER_FIBER.caveat, '苯环未保留', 'POLYESTER_FIBER.caveat 声明不重建');
}

{
  obj(M.POLYAMIDE_FIBER, 'POLYAMIDE_FIBER 是对象');
  eq(keysOf(M.POLYAMIDE_FIBER), '对象,地位,卡罗瑟斯,方程,性能,应用,后续,caveat', 'POLYAMIDE_FIBER 键序列');
  eq(M.POLYAMIDE_FIBER.对象, '聚酰胺纤维（锦纶）', 'POLYAMIDE_FIBER.对象');
  has(M.POLYAMIDE_FIBER.地位, '较早面世', 'POLYAMIDE_FIBER.地位 较早');
  has(M.POLYAMIDE_FIBER.卡罗瑟斯, '美国化学家', 'POLYAMIDE_FIBER.卡罗瑟斯 美国');
  has(M.POLYAMIDE_FIBER.卡罗瑟斯, 'W. H. Carothers', 'POLYAMIDE_FIBER.卡罗瑟斯 英文名');
  has(M.POLYAMIDE_FIBER.卡罗瑟斯, '1896—1937', 'POLYAMIDE_FIBER.卡罗瑟斯 生卒');
  has(M.POLYAMIDE_FIBER.卡罗瑟斯, '聚酯性能不理想', 'POLYAMIDE_FIBER.卡罗瑟斯 转向原因');
  has(M.POLYAMIDE_FIBER.卡罗瑟斯, '己二胺与己二酸', 'POLYAMIDE_FIBER.卡罗瑟斯 单体');
  has(M.POLYAMIDE_FIBER.方程, '聚己二酰己二胺', 'POLYAMIDE_FIBER.方程 产物');
  has(M.POLYAMIDE_FIBER.方程, '(2n-1)', 'POLYAMIDE_FIBER.方程 小分子数');
  has(M.POLYAMIDE_FIBER.性能, '不溶于普通溶剂', 'POLYAMIDE_FIBER.性能 不溶');
  has(M.POLYAMIDE_FIBER.性能, '260 ℃', 'POLYAMIDE_FIBER.性能 熔点');
  has(M.POLYAMIDE_FIBER.性能, '天然丝的外观和光泽', 'POLYAMIDE_FIBER.性能 天然丝外观');
  has(M.POLYAMIDE_FIBER.应用, '20 世纪 40 年代', 'POLYAMIDE_FIBER.应用 年代');
  has(M.POLYAMIDE_FIBER.应用, '丝袜', 'POLYAMIDE_FIBER.应用 丝袜');
  has(M.POLYAMIDE_FIBER.后续, '锦纶 6', 'POLYAMIDE_FIBER.后续 锦纶6');
  has(M.POLYAMIDE_FIBER.后续, '锦纶 1010', 'POLYAMIDE_FIBER.后续 锦纶1010');
  has(M.POLYAMIDE_FIBER.后续, '芳香族聚酰胺纤维', 'POLYAMIDE_FIBER.后续 芳纶归属');
}

{
  obj(M.ARAMID, 'ARAMID 是对象');
  eq(keysOf(M.ARAMID), '对象,定义,性能,用途,caveat', 'ARAMID 键序列');
  eq(M.ARAMID.对象, '高强度芳纶纤维', 'ARAMID.对象');
  has(M.ARAMID.定义, '20 世纪 60 年代', 'ARAMID.定义 年代');
  has(M.ARAMID.定义, '聚对苯二甲酰对苯二胺纤维', 'ARAMID.定义 学名');
  has(M.ARAMID.定义, '芳纶 1414', 'ARAMID.定义 芳纶1414');
  has(M.ARAMID.定义, '凯芙拉', 'ARAMID.定义 商品名');
  has(M.ARAMID.定义, '耐酸', 'ARAMID.定义 耐酸');
  has(M.ARAMID.定义, '耐碱', 'ARAMID.定义 耐碱');
  has(M.ARAMID.定义, '耐高温', 'ARAMID.定义 耐高温');
  has(M.ARAMID.性能, '密度却只有钢的 1/5', 'ARAMID.性能 密度');
  has(M.ARAMID.性能, '500 ℃', 'ARAMID.性能 耐热温度');
  has(M.ARAMID.性能, '不会熔化分解', 'ARAMID.性能 不熔化');
  has(M.ARAMID.用途, '防弹装甲', 'ARAMID.用途 防弹装甲');
  has(M.ARAMID.用途, '消防服', 'ARAMID.用途 消防服');
  has(M.ARAMID.用途, '防切割耐热手套', 'ARAMID.用途 手套');
  has(M.ARAMID.caveat, '双栏', 'ARAMID.caveat 记双栏');
}

{
  obj(M.RUBBER_BASE, 'RUBBER_BASE 是对象');
  eq(keysOf(M.RUBBER_BASE), '对象,定义,应用,历史,种类,相对分子质量,caveat', 'RUBBER_BASE 键序列');
  eq(M.RUBBER_BASE.对象, '橡胶', 'RUBBER_BASE.对象');
  has(M.RUBBER_BASE.定义, '具有弹性的物质', 'RUBBER_BASE.定义 弹性');
  has(M.RUBBER_BASE.定义, '恢复原来的形状', 'RUBBER_BASE.定义 恢复形状');
  has(M.RUBBER_BASE.应用, '轮胎', 'RUBBER_BASE.应用 轮胎');
  has(M.RUBBER_BASE.应用, '远远不能满足需要', 'RUBBER_BASE.应用 供不应求');
  has(M.RUBBER_BASE.历史, '20 世纪初', 'RUBBER_BASE.历史 问世');
  has(M.RUBBER_BASE.历史, '20 世纪 40 年代', 'RUBBER_BASE.历史 迅速发展');
  has(M.RUBBER_BASE.种类, '丁苯橡胶', 'RUBBER_BASE.种类 丁苯');
  has(M.RUBBER_BASE.种类, '顺丁橡胶', 'RUBBER_BASE.种类 顺丁');
  has(M.RUBBER_BASE.种类, '丁腈橡胶', 'RUBBER_BASE.种类 丁腈');
  has(M.RUBBER_BASE.种类, '氯丁橡胶', 'RUBBER_BASE.种类 氯丁');
  has(M.RUBBER_BASE.种类, '乙丙橡胶', 'RUBBER_BASE.种类 乙丙');
  has(M.RUBBER_BASE.种类, '硅橡胶', 'RUBBER_BASE.种类 硅橡胶');
  has(M.RUBBER_BASE.种类, '耐油', 'RUBBER_BASE.种类 耐油');
  has(M.RUBBER_BASE.相对分子质量, '105~106', 'RUBBER_BASE 相对分子质量量级');
  has(M.RUBBER_BASE.caveat, '上标', 'RUBBER_BASE.caveat 记上标丢失');
}

{
  obj(M.BUTADIENE_RUBBER, 'BUTADIENE_RUBBER 是对象');
  eq(keysOf(M.BUTADIENE_RUBBER), '对象,原料,结构,硫化,限度,性能,caveat', 'BUTADIENE_RUBBER 键序列');
  eq(M.BUTADIENE_RUBBER.对象, '顺丁橡胶', 'BUTADIENE_RUBBER.对象');
  has(M.BUTADIENE_RUBBER.原料, '1,3-丁二烯', 'BUTADIENE_RUBBER.原料 丁二烯');
  has(M.BUTADIENE_RUBBER.原料, '加聚反应', 'BUTADIENE_RUBBER.原料 加聚');
  has(M.BUTADIENE_RUBBER.原料, '顺式结构为主', 'BUTADIENE_RUBBER.原料 顺式');
  has(M.BUTADIENE_RUBBER.结构, '线型结构', 'BUTADIENE_RUBBER.结构 线型');
  has(M.BUTADIENE_RUBBER.结构, '性能较差', 'BUTADIENE_RUBBER.结构 性能差');
  has(M.BUTADIENE_RUBBER.硫化, '硫化剂', 'BUTADIENE_RUBBER.硫化 硫化剂');
  has(M.BUTADIENE_RUBBER.硫化, '双键打开', 'BUTADIENE_RUBBER.硫化 双键打开');
  has(M.BUTADIENE_RUBBER.硫化, '二硫键', 'BUTADIENE_RUBBER.硫化 二硫键');
  has(M.BUTADIENE_RUBBER.硫化, '—S—S—', 'BUTADIENE_RUBBER.硫化 二硫键符号');
  has(M.BUTADIENE_RUBBER.硫化, '网状结构', 'BUTADIENE_RUBBER.硫化 网状');
  has(M.BUTADIENE_RUBBER.限度, '不宜过大', 'BUTADIENE_RUBBER.限度 程度');
  has(M.BUTADIENE_RUBBER.限度, '失去弹性', 'BUTADIENE_RUBBER.限度 后果');
  has(M.BUTADIENE_RUBBER.性能, '耐磨', 'BUTADIENE_RUBBER.性能 耐磨');
  has(M.BUTADIENE_RUBBER.性能, '耐寒性好', 'BUTADIENE_RUBBER.性能 耐寒');
  has(M.BUTADIENE_RUBBER.性能, '轮胎', 'BUTADIENE_RUBBER.性能 轮胎');
}

{
  obj(M.NATURAL_RUBBER, 'NATURAL_RUBBER 是对象');
  eq(keysOf(M.NATURAL_RUBBER), '对象,三叶橡胶,成分,异戊二烯,分布,杜仲胶,杜仲树,研究,思考与讨论,caveat', 'NATURAL_RUBBER 键序列');
  eq(M.NATURAL_RUBBER.对象, '天然橡胶', 'NATURAL_RUBBER.对象');
  has(M.NATURAL_RUBBER.三叶橡胶, '三叶橡胶树', 'NATURAL_RUBBER.三叶橡胶 树名');
  has(M.NATURAL_RUBBER.三叶橡胶, '白色胶乳', 'NATURAL_RUBBER.三叶橡胶 胶乳');
  has(M.NATURAL_RUBBER.三叶橡胶, '医用乳胶手套', 'NATURAL_RUBBER.三叶橡胶 手套');
  has(M.NATURAL_RUBBER.成分, '异戊二烯的聚合物', 'NATURAL_RUBBER.成分 单体');
  has(M.NATURAL_RUBBER.成分, '顺式聚异戊二烯', 'NATURAL_RUBBER.成分 顺式');
  has(M.NATURAL_RUBBER.成分, '线型高分子', 'NATURAL_RUBBER.成分 线型');
  has(M.NATURAL_RUBBER.成分, '硫化后转变成网状结构', 'NATURAL_RUBBER.成分 硫化变网状');
  has(M.NATURAL_RUBBER.异戊二烯, '2-甲基-1,3-丁二烯', 'NATURAL_RUBBER.异戊二烯 学名');
  has(M.NATURAL_RUBBER.分布, '海南', 'NATURAL_RUBBER.分布 海南');
  has(M.NATURAL_RUBBER.分布, '云南', 'NATURAL_RUBBER.分布 云南');
  has(M.NATURAL_RUBBER.杜仲胶, '反式结构', 'NATURAL_RUBBER.杜仲胶 反式');
  has(M.NATURAL_RUBBER.杜仲胶, '硬而弹性差', 'NATURAL_RUBBER.杜仲胶 硬而弹性差');
  has(M.NATURAL_RUBBER.杜仲胶, '硬橡胶', 'NATURAL_RUBBER.杜仲胶 硬橡胶');
  has(M.NATURAL_RUBBER.杜仲胶, '可溶于汽油', 'NATURAL_RUBBER.杜仲胶 溶于汽油');
  has(M.NATURAL_RUBBER.杜仲树, '我国特产', 'NATURAL_RUBBER.杜仲树 特产');
  has(M.NATURAL_RUBBER.杜仲树, '四川', 'NATURAL_RUBBER.杜仲树 四川');
  has(M.NATURAL_RUBBER.研究, '形状记忆材料', 'NATURAL_RUBBER.研究 形状记忆');
  has(M.NATURAL_RUBBER.研究, '骨科夹板', 'NATURAL_RUBBER.研究 夹板');
  has(M.NATURAL_RUBBER.研究, '海底电缆', 'NATURAL_RUBBER.研究 海底电缆');
  has(M.NATURAL_RUBBER.思考与讨论, '顺式聚异戊二烯', 'NATURAL_RUBBER.思考与讨论 顺式');
  has(M.NATURAL_RUBBER.思考与讨论, '反式聚异戊二烯', 'NATURAL_RUBBER.思考与讨论 反式');
  has(M.NATURAL_RUBBER.caveat, '双栏', 'NATURAL_RUBBER.caveat 记双栏');
}

{
  obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(M.SECTION2_EXERCISES), '对象,题1,题2,题3,题4,题5,题6,题7,题8,caveat', 'SECTION2_EXERCISES 键序列');
  has(M.SECTION2_EXERCISES.对象, '8 题', 'SECTION2_EXERCISES 八题');
  has(M.SECTION2_EXERCISES.题1, '合成橡胶', 'SECTION2_EXERCISES.题1 橡胶');
  has(M.SECTION2_EXERCISES.题1, '单体', 'SECTION2_EXERCISES.题1 问单体');
  has(M.SECTION2_EXERCISES.题2, '硫化程度', 'SECTION2_EXERCISES.题2 硫化程度');
  has(M.SECTION2_EXERCISES.题2, '皮鞋胶底', 'SECTION2_EXERCISES.题2 选项B');
  has(M.SECTION2_EXERCISES.题3, 'PHB', 'SECTION2_EXERCISES.题3 PHB');
  has(M.SECTION2_EXERCISES.题3, '3-羟基丁酸', 'SECTION2_EXERCISES.题3 羟基丁酸');
  has(M.SECTION2_EXERCISES.题4, '聚碳酸酯', 'SECTION2_EXERCISES.题4 聚碳酸酯');
  has(M.SECTION2_EXERCISES.题4, '光气', 'SECTION2_EXERCISES.题4 光气');
  has(M.SECTION2_EXERCISES.题4, '碳酸二甲酯', 'SECTION2_EXERCISES.题4 碳酸二甲酯');
  has(M.SECTION2_EXERCISES.题5, '维纶', 'SECTION2_EXERCISES.题5 维纶');
  has(M.SECTION2_EXERCISES.题6, '硅橡胶', 'SECTION2_EXERCISES.题6 硅橡胶');
  has(M.SECTION2_EXERCISES.题6, '二甲基二氯硅烷', 'SECTION2_EXERCISES.题6 单体');
  has(M.SECTION2_EXERCISES.题6, '聚硅氧烷', 'SECTION2_EXERCISES.题6 聚硅氧烷');
  has(M.SECTION2_EXERCISES.题7, '聚乳酸', 'SECTION2_EXERCISES.题7 聚乳酸');
  has(M.SECTION2_EXERCISES.题7, '淀粉', 'SECTION2_EXERCISES.题7 淀粉');
  has(M.SECTION2_EXERCISES.题8, '隐形眼镜', 'SECTION2_EXERCISES.题8 隐形眼镜');
  has(M.SECTION2_EXERCISES.题8, 'C6H10O3', 'SECTION2_EXERCISES.题8 D 分子式');
  has(M.SECTION2_EXERCISES.caveat, '不重建结构简式', 'SECTION2_EXERCISES.caveat 声明不重建');
}

/* ===== 4. 功能层 ===== */

{
  obj(M.FUNCTIONAL_CLASS, 'FUNCTIONAL_CLASS 是对象');
  eq(keysOf(M.FUNCTIONAL_CLASS), '对象,定义,举例,方法,caveat', 'FUNCTIONAL_CLASS 键序列');
  eq(M.FUNCTIONAL_CLASS.对象, '功能高分子材料', 'FUNCTIONAL_CLASS.对象');
  has(M.FUNCTIONAL_CLASS.定义, '特殊化学、物理及医学功能', 'FUNCTIONAL_CLASS.定义 三类功能');
  has(M.FUNCTIONAL_CLASS.定义, '适应高科技产业', 'FUNCTIONAL_CLASS.定义 动因');
  has(M.FUNCTIONAL_CLASS.举例, '高分子催化剂', 'FUNCTIONAL_CLASS.举例 催化剂');
  has(M.FUNCTIONAL_CLASS.举例, '功能高分子滤膜', 'FUNCTIONAL_CLASS.举例 滤膜');
  has(M.FUNCTIONAL_CLASS.举例, '磁性高分子', 'FUNCTIONAL_CLASS.举例 磁性');
  has(M.FUNCTIONAL_CLASS.举例, '形状记忆高分子', 'FUNCTIONAL_CLASS.举例 形状记忆');
  has(M.FUNCTIONAL_CLASS.举例, '高吸水性材料', 'FUNCTIONAL_CLASS.举例 高吸水');
  has(M.FUNCTIONAL_CLASS.举例, '医用高分子材料', 'FUNCTIONAL_CLASS.举例 医用');
  has(M.FUNCTIONAL_CLASS.举例, '药物缓释', 'FUNCTIONAL_CLASS.举例 缓释');
  has(M.FUNCTIONAL_CLASS.方法, '结构与性能之间的关系', 'FUNCTIONAL_CLASS.方法 结构性能关系');
  has(M.FUNCTIONAL_CLASS.方法, '设计出拥有某种功能', 'FUNCTIONAL_CLASS.方法 设计');
  has(M.FUNCTIONAL_CLASS.方法, '合成它的路线与方法', 'FUNCTIONAL_CLASS.方法 合成路线');
  has(M.FUNCTIONAL_CLASS.caveat, '第 390~395 行', 'FUNCTIONAL_CLASS.caveat 记行号');
}

{
  obj(M.SAP, 'SAP 是对象');
  eq(keysOf(M.SAP), '对象,应用,启发,思路,改性,合成,思考与讨论,caveat', 'SAP 键序列');
  eq(M.SAP.对象, '高吸水性树脂', 'SAP.对象');
  has(M.SAP.应用, '干旱地区', 'SAP.应用 干旱');
  has(M.SAP.应用, '抗旱保水', 'SAP.应用 抗旱');
  has(M.SAP.应用, '改良土壤', 'SAP.应用 改良土壤');
  has(M.SAP.应用, '纸尿裤', 'SAP.应用 纸尿裤');
  has(M.SAP.应用, '数百倍的尿液', 'SAP.应用 数百倍');
  has(M.SAP.启发, '棉花、纸张', 'SAP.启发 棉花纸张');
  has(M.SAP.启发, '亲水的羟基', 'SAP.启发 羟基');
  has(M.SAP.启发, '20~40 倍', 'SAP.启发 20~40 倍');
  has(M.SAP.启发, '挤压后保有的水量也比较少', 'SAP.启发 挤压保水少');
  has(M.SAP.思路, '两种思路', 'SAP.思路 两种');
  has(M.SAP.思路, '接入强亲水基团', 'SAP.思路 思路一');
  has(M.SAP.思路, '合成新的带有强亲水基团的高分子', 'SAP.思路 思路二');
  has(M.SAP.改性, '支链', 'SAP.改性 支链');
  has(M.SAP.改性, '丙烯酸钠', 'SAP.改性 丙烯酸钠');
  has(M.SAP.改性, '接枝共聚物', 'SAP.改性 接枝共聚物');
  has(M.SAP.改性, '交联剂', 'SAP.改性 交联剂');
  has(M.SAP.改性, '网状结构的淀粉-聚丙烯酸钠', 'SAP.改性 产物');
  has(M.SAP.改性, '可生物降解', 'SAP.改性 可降解');
  has(M.SAP.合成, '烯类单体', 'SAP.合成 烯类单体');
  has(M.SAP.合成, '网状结构的聚丙烯酸钠', 'SAP.合成 产物');
  has(M.SAP.思考与讨论, '硫化工艺', 'SAP.思考与讨论 硫化');
  has(M.SAP.思考与讨论, '线型结构转变为网状结构', 'SAP.思考与讨论 线型转网状');
  has(M.SAP.思考与讨论, '为什么要将橡胶和高吸水性树脂转变为网状结构', 'SAP.思考与讨论 问题原文');
  has(M.SAP.caveat, '图 5-15', 'SAP.caveat 记图注');
}

{
  obj(M.SAP_EXPERIMENT, 'SAP_EXPERIMENT 是对象');
  eq(keysOf(M.SAP_EXPERIMENT), '对象,问题,实验,数据表,讨论,caveat', 'SAP_EXPERIMENT 键序列');
  eq(M.SAP_EXPERIMENT.对象, '高吸水性树脂的吸水性能', 'SAP_EXPERIMENT.对象');
  has(M.SAP_EXPERIMENT.问题, '差别有多大', 'SAP_EXPERIMENT.问题 原文');
  has(M.SAP_EXPERIMENT.实验, '纸尿裤', 'SAP_EXPERIMENT.实验 取料');
  has(M.SAP_EXPERIMENT.实验, '医用脱脂棉', 'SAP_EXPERIMENT.实验 对照材料');
  has(M.SAP_EXPERIMENT.实验, '100 mL 烧杯', 'SAP_EXPERIMENT.实验 烧杯');
  has(M.SAP_EXPERIMENT.实验, '70 mL 水', 'SAP_EXPERIMENT.实验 水量');
  has(M.SAP_EXPERIMENT.实验, '1.0 g', 'SAP_EXPERIMENT.实验 树脂质量');
  has(M.SAP_EXPERIMENT.实验, '5 min', 'SAP_EXPERIMENT.实验 静置时间');
  has(M.SAP_EXPERIMENT.实验, '吸水率', 'SAP_EXPERIMENT.实验 吸水率');
  has(M.SAP_EXPERIMENT.数据表, '吸水前质量 m1/g', 'SAP_EXPERIMENT.数据表 列一');
  has(M.SAP_EXPERIMENT.数据表, '吸水现象', 'SAP_EXPERIMENT.数据表 列二');
  has(M.SAP_EXPERIMENT.数据表, '吸水后质量 m2/g', 'SAP_EXPERIMENT.数据表 列三');
  has(M.SAP_EXPERIMENT.数据表, '(m2-m1)/m1', 'SAP_EXPERIMENT.数据表 吸水率公式');
  has(M.SAP_EXPERIMENT.数据表, '两列数据格在 OCR 中为空', 'SAP_EXPERIMENT.数据表 数据格为空');
  has(M.SAP_EXPERIMENT.讨论, '为什么高吸水性树脂能吸水而又不溶于水', 'SAP_EXPERIMENT.讨论 问题二');
  has(M.SAP_EXPERIMENT.caveat, 'l.0 g', 'SAP_EXPERIMENT.caveat 记 OCR 误识');
  has(M.SAP_EXPERIMENT.caveat, '数字 1', 'SAP_EXPERIMENT.caveat 判定为数字1');
}

{
  obj(M.SEP_MEMBRANE, 'SEP_MEMBRANE 是对象');
  eq(keysOf(M.SEP_MEMBRANE), '对象,需求,优势,原理,分类,材料,应用,caveat', 'SEP_MEMBRANE 键序列');
  eq(M.SEP_MEMBRANE.对象, '高分子分离膜', 'SEP_MEMBRANE.对象');
  has(M.SEP_MEMBRANE.需求, '分离纯化', 'SEP_MEMBRANE.需求 分离纯化');
  has(M.SEP_MEMBRANE.需求, '海水转化为淡水', 'SEP_MEMBRANE.需求 海水');
  has(M.SEP_MEMBRANE.优势, '蒸馏法', 'SEP_MEMBRANE.优势 蒸馏法');
  has(M.SEP_MEMBRANE.优势, '耗能较多', 'SEP_MEMBRANE.优势 耗能');
  has(M.SEP_MEMBRANE.优势, '分离膜法', 'SEP_MEMBRANE.优势 分离膜法');
  has(M.SEP_MEMBRANE.原理, '只允许水及一些小分子物质通过', 'SEP_MEMBRANE.原理 选择性');
  has(M.SEP_MEMBRANE.原理, '截留', 'SEP_MEMBRANE.原理 截留');
  has(M.SEP_MEMBRANE.原理, '浓缩液', 'SEP_MEMBRANE.原理 浓缩液');
  has(M.SEP_MEMBRANE.分类, '微滤膜', 'SEP_MEMBRANE.分类 微滤');
  has(M.SEP_MEMBRANE.分类, '超滤膜', 'SEP_MEMBRANE.分类 超滤');
  has(M.SEP_MEMBRANE.分类, '纳滤膜', 'SEP_MEMBRANE.分类 纳滤');
  has(M.SEP_MEMBRANE.分类, '反渗透膜', 'SEP_MEMBRANE.分类 反渗透');
  has(M.SEP_MEMBRANE.分类, '膜孔大小', 'SEP_MEMBRANE.分类 依据');
  has(M.SEP_MEMBRANE.材料, '醋酸纤维', 'SEP_MEMBRANE.材料 醋酸纤维');
  has(M.SEP_MEMBRANE.材料, '芳香族聚酰胺', 'SEP_MEMBRANE.材料 芳香族聚酰胺');
  has(M.SEP_MEMBRANE.材料, '聚四氟乙烯', 'SEP_MEMBRANE.材料 聚四氟乙烯');
  has(M.SEP_MEMBRANE.应用, '海水淡化', 'SEP_MEMBRANE.应用 海水淡化');
  has(M.SEP_MEMBRANE.应用, '果汁浓缩', 'SEP_MEMBRANE.应用 果汁浓缩');
  has(M.SEP_MEMBRANE.应用, '血液透析', 'SEP_MEMBRANE.应用 血液透析');
  has(M.SEP_MEMBRANE.caveat, '图 5-17', 'SEP_MEMBRANE.caveat 记图注');
}

{
  obj(M.SEAWATER, 'SEAWATER 是对象');
  eq(keysOf(M.SEAWATER), '对象,研究目的,研究任务,结果与讨论,caveat', 'SEAWATER 键序列');
  has(M.SEAWATER.对象, '研究与实践', 'SEAWATER.对象 栏目名');
  has(M.SEAWATER.对象, '海水淡化', 'SEAWATER.对象 主题');
  has(M.SEAWATER.研究目的, '水资源日益紧缺', 'SEAWATER.研究目的 缺水');
  has(M.SEAWATER.研究目的, '可持续发展', 'SEAWATER.研究目的 可持续');
  has(M.SEAWATER.研究任务, '设备、效率和成本', 'SEAWATER.研究任务 三角度');
  has(M.SEAWATER.研究任务, '高分子材料', 'SEAWATER.研究任务 高分子材料');
  has(M.SEAWATER.结果与讨论, '优劣与适用范围', 'SEAWATER.结果与讨论 优劣');
  has(M.SEAWATER.结果与讨论, '撰写研究报告', 'SEAWATER.结果与讨论 报告');
  has(M.SEAWATER.caveat, '原文照录', 'SEAWATER.caveat 声明照录');
}

/* ===== 5. 全章综合 ===== */

{
  obj(M.INTEGRATION, 'INTEGRATION 是对象');
  eq(keysOf(M.INTEGRATION), '对象,结构特点,合成与材料,思考一,思考二,caveat', 'INTEGRATION 键序列');
  eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
  has(M.INTEGRATION.结构特点, '线型结构', 'INTEGRATION.结构特点 线型');
  has(M.INTEGRATION.结构特点, '支链型结构', 'INTEGRATION.结构特点 支链型');
  has(M.INTEGRATION.结构特点, '网状结构', 'INTEGRATION.结构特点 网状');
  has(M.INTEGRATION.结构特点, '相对分子质量', 'INTEGRATION.结构特点 比较项目');
  has(M.INTEGRATION.结构特点, '为空', 'INTEGRATION.结构特点 数值为空');
  has(M.INTEGRATION.合成与材料, '加聚反应', 'INTEGRATION.合成与材料 加聚');
  has(M.INTEGRATION.合成与材料, '缩聚反应', 'INTEGRATION.合成与材料 缩聚');
  has(M.INTEGRATION.合成与材料, '决定', 'INTEGRATION.合成与材料 标签决定');
  has(M.INTEGRATION.思考一, '从反应物、产物等角度比较二者的异同', 'INTEGRATION.思考一 原文');
  has(M.INTEGRATION.思考二, '结构决定性质，性质决定应用', 'INTEGRATION.思考二 观念');
  has(M.INTEGRATION.caveat, '框图', 'INTEGRATION.caveat 记框图丢失');
  has(M.INTEGRATION.caveat, '不重建', 'INTEGRATION.caveat 声明不重建');
}

{
  obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(M.REVIEW_EXERCISES), '对象,题1,题2,题3,题4,题5,题6,题7,caveat', 'REVIEW_EXERCISES 键序列');
  has(M.REVIEW_EXERCISES.对象, '7 题', 'REVIEW_EXERCISES 七题');
  has(M.REVIEW_EXERCISES.题1, '低密度聚乙烯', 'REVIEW_EXERCISES.题1 LDPE');
  has(M.REVIEW_EXERCISES.题1, '高密度聚乙烯', 'REVIEW_EXERCISES.题1 HDPE');
  has(M.REVIEW_EXERCISES.题2, '乙炔', 'REVIEW_EXERCISES.题2 乙炔');
  has(M.REVIEW_EXERCISES.题2, '氯乙烯', 'REVIEW_EXERCISES.题2 氯乙烯');
  has(M.REVIEW_EXERCISES.题3, 'ABS 树脂', 'REVIEW_EXERCISES.题3 ABS');
  has(M.REVIEW_EXERCISES.题3, '丙烯腈', 'REVIEW_EXERCISES.题3 丙烯腈');
  has(M.REVIEW_EXERCISES.题3, '苯乙烯', 'REVIEW_EXERCISES.题3 苯乙烯');
  has(M.REVIEW_EXERCISES.题3, '3D 打印', 'REVIEW_EXERCISES.题3 3D打印');
  has(M.REVIEW_EXERCISES.题4, '癸二酸', 'REVIEW_EXERCISES.题4 癸二酸');
  has(M.REVIEW_EXERCISES.题4, '癸二胺', 'REVIEW_EXERCISES.题4 癸二胺');
  has(M.REVIEW_EXERCISES.题4, '锦纶 1010', 'REVIEW_EXERCISES.题4 锦纶1010');
  has(M.REVIEW_EXERCISES.题5, '对二甲苯', 'REVIEW_EXERCISES.题5 对二甲苯');
  has(M.REVIEW_EXERCISES.题5, '聚对苯二甲酸乙二酯', 'REVIEW_EXERCISES.题5 PET');
  has(M.REVIEW_EXERCISES.题6, '蜜胺树脂', 'REVIEW_EXERCISES.题6 蜜胺树脂');
  has(M.REVIEW_EXERCISES.题6, '三聚氰胺', 'REVIEW_EXERCISES.题6 三聚氰胺');
  has(M.REVIEW_EXERCISES.题6, '网状结构', 'REVIEW_EXERCISES.题6 网状');
  has(M.REVIEW_EXERCISES.题7, '白乳胶', 'REVIEW_EXERCISES.题7 白乳胶');
  has(M.REVIEW_EXERCISES.题7, '43', 'REVIEW_EXERCISES.题7 相对密度');
  has(M.REVIEW_EXERCISES.题7, '2∶3∶1', 'REVIEW_EXERCISES.题7 原子个数比');
  has(M.REVIEW_EXERCISES.题7, '顺反异构体', 'REVIEW_EXERCISES.题7 顺反异构');
  has(M.REVIEW_EXERCISES.题7, '银镜反应', 'REVIEW_EXERCISES.题7 银镜');
  has(M.REVIEW_EXERCISES.题7, '六元环状化合物', 'REVIEW_EXERCISES.题7 六元环');
  has(M.REVIEW_EXERCISES.题7, '相对分子质量比 F 的大 14', 'REVIEW_EXERCISES.题7 大14');
  has(M.REVIEW_EXERCISES.caveat, '不给答案', 'REVIEW_EXERCISES.caveat 声明不给答案');
}

{
  obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,首行页眉,节标题,英文词条,结构式碎片,双栏交错,方程式缺箭头,图未保留,表,上标丢失,栏目图注混排,选项残缺,脚注,名词索引,末尾状态,caveat', 'TEXT_BOUNDARY 键序列');
  eq(M.TEXT_BOUNDARY.对象, '第五章文本边界', 'TEXT_BOUNDARY.对象');
  has(M.TEXT_BOUNDARY.行数, '568 行', 'TEXT_BOUNDARY.行数 行数');
  has(M.TEXT_BOUNDARY.行数, '名词索引', 'TEXT_BOUNDARY.行数 含索引');
  has(M.TEXT_BOUNDARY.首行页眉, '第五章合成高分子', 'TEXT_BOUNDARY.首行页眉 原文无空格');
  has(M.TEXT_BOUNDARY.节标题, '第一节 合成高分子的基本方法', 'TEXT_BOUNDARY.节标题 第一节');
  has(M.TEXT_BOUNDARY.节标题, '第二节 高分子材料', 'TEXT_BOUNDARY.节标题 第二节');
  has(M.TEXT_BOUNDARY.节标题, '并列小节', 'TEXT_BOUNDARY.节标题 两小节并列');
  has(M.TEXT_BOUNDARY.英文词条, '19 个', 'TEXT_BOUNDARY.英文词条 19 个');
  has(M.TEXT_BOUNDARY.英文词条, 'addition polymerization', 'TEXT_BOUNDARY.英文词条 加聚');
  has(M.TEXT_BOUNDARY.英文词条, 'condensation polymerization', 'TEXT_BOUNDARY.英文词条 缩聚');
  has(M.TEXT_BOUNDARY.英文词条, 'super absorbent resin', 'TEXT_BOUNDARY.英文词条 高吸水');
  has(M.TEXT_BOUNDARY.英文词条, 'polymeric separate membrane', 'TEXT_BOUNDARY.英文词条 分离膜');
  has(M.TEXT_BOUNDARY.结构式碎片, '聚氯乙烯', 'TEXT_BOUNDARY.结构式碎片 聚氯乙烯');
  has(M.TEXT_BOUNDARY.结构式碎片, '酚醛树脂', 'TEXT_BOUNDARY.结构式碎片 酚醛树脂');
  has(M.TEXT_BOUNDARY.结构式碎片, '聚乳酸', 'TEXT_BOUNDARY.结构式碎片 聚乳酸');
  has(M.TEXT_BOUNDARY.结构式碎片, 'ABS', 'TEXT_BOUNDARY.结构式碎片 ABS');
  has(M.TEXT_BOUNDARY.结构式碎片, '无法重建', 'TEXT_BOUNDARY.结构式碎片 无法重建');
  has(M.TEXT_BOUNDARY.双栏交错, '6 处', 'TEXT_BOUNDARY.双栏交错 6 处');
  has(M.TEXT_BOUNDARY.双栏交错, '施陶丁格', 'TEXT_BOUNDARY.双栏交错 施陶丁格');
  has(M.TEXT_BOUNDARY.双栏交错, '聚氯乙烯薄膜能用于食品包装吗', 'TEXT_BOUNDARY.双栏交错 PVC 薄膜');
  has(M.TEXT_BOUNDARY.双栏交错, '可降解高分子', 'TEXT_BOUNDARY.双栏交错 可降解');
  has(M.TEXT_BOUNDARY.双栏交错, '高强度芳纶纤维', 'TEXT_BOUNDARY.双栏交错 芳纶');
  has(M.TEXT_BOUNDARY.双栏交错, '天然橡胶', 'TEXT_BOUNDARY.双栏交错 天然橡胶');
  has(M.TEXT_BOUNDARY.双栏交错, '高分子的命名', 'TEXT_BOUNDARY.双栏交错 命名');
  has(M.TEXT_BOUNDARY.方程式缺箭头, '10 处', 'TEXT_BOUNDARY.方程式缺箭头 10 处');
  has(M.TEXT_BOUNDARY.方程式缺箭头, '氯乙烯加聚', 'TEXT_BOUNDARY.方程式缺箭头 氯乙烯加聚');
  has(M.TEXT_BOUNDARY.方程式缺箭头, '芳纶 1414 缩聚', 'TEXT_BOUNDARY.方程式缺箭头 芳纶');
  has(M.TEXT_BOUNDARY.图未保留, '图 5-3 至图 5-17', 'TEXT_BOUNDARY.图未保留 图号范围');
  has(M.TEXT_BOUNDARY.图未保留, '13 条图注', 'TEXT_BOUNDARY.图未保留 13 条');
  has(M.TEXT_BOUNDARY.图未保留, '图 5-1', 'TEXT_BOUNDARY.图未保留 缺 5-1');
  has(M.TEXT_BOUNDARY.表, '表 5-1', 'TEXT_BOUNDARY.表 表号');
  has(M.TEXT_BOUNDARY.表, '唯一的数据表', 'TEXT_BOUNDARY.表 唯一');
  has(M.TEXT_BOUNDARY.表, 'PE_TABLE', 'TEXT_BOUNDARY.表 指向 PE_TABLE');
  has(M.TEXT_BOUNDARY.上标丢失, '104 以上', 'TEXT_BOUNDARY.上标丢失 104');
  has(M.TEXT_BOUNDARY.上标丢失, '105~106', 'TEXT_BOUNDARY.上标丢失 105~106');
  has(M.TEXT_BOUNDARY.上标丢失, 'g·cm-3', 'TEXT_BOUNDARY.上标丢失 密度单位');
  has(M.TEXT_BOUNDARY.栏目图注混排, '使用了高分子薄膜建材的高速铁路车站', 'TEXT_BOUNDARY.栏目图注混排 高铁站');
  has(M.TEXT_BOUNDARY.栏目图注混排, '多彩的塑料制品', 'TEXT_BOUNDARY.栏目图注混排 多彩塑料');
  has(M.TEXT_BOUNDARY.栏目图注混排, '医用聚乙烯无纺布防护服', 'TEXT_BOUNDARY.栏目图注混排 防护服');
  has(M.TEXT_BOUNDARY.选项残缺, '第一节练习第 1、4 题', 'TEXT_BOUNDARY.选项残缺 第一节');
  has(M.TEXT_BOUNDARY.选项残缺, '第二节练习第 1、3、5 题', 'TEXT_BOUNDARY.选项残缺 第二节');
  has(M.TEXT_BOUNDARY.选项残缺, '复习与提高第 3、6、7 题', 'TEXT_BOUNDARY.选项残缺 复习题');
  has(M.TEXT_BOUNDARY.脚注, '引发剂是用来引发聚合反应的物质', 'TEXT_BOUNDARY.脚注 原文');
  has(M.TEXT_BOUNDARY.脚注, '第 173 行', 'TEXT_BOUNDARY.脚注 行号');
  has(M.TEXT_BOUNDARY.名词索引, '第 561~568 行', 'TEXT_BOUNDARY.名词索引 行范围');
  has(M.TEXT_BOUNDARY.名词索引, '7 条', 'TEXT_BOUNDARY.名词索引 7 条');
  has(M.TEXT_BOUNDARY.名词索引, '脱氧核糖核酸', 'TEXT_BOUNDARY.名词索引 条目一');
  has(M.TEXT_BOUNDARY.名词索引, '加成聚合反应', 'TEXT_BOUNDARY.名词索引 条目二');
  has(M.TEXT_BOUNDARY.名词索引, 'X 射线衍射', 'TEXT_BOUNDARY.名词索引 条目七');
  has(M.TEXT_BOUNDARY.名词索引, '属前面各章', 'TEXT_BOUNDARY.名词索引 跨章说明');
  has(M.TEXT_BOUNDARY.末尾状态, '第 568 行', 'TEXT_BOUNDARY.末尾状态 行号');
  has(M.TEXT_BOUNDARY.末尾状态, 'X 射线衍射', 'TEXT_BOUNDARY.末尾状态 末条');
  has(M.TEXT_BOUNDARY.末尾状态, '复习与提高第 7 题结束', 'TEXT_BOUNDARY.末尾状态 正文结束处');
  has(M.TEXT_BOUNDARY.caveat, '表 5-1', 'TEXT_BOUNDARY.caveat 与第四章差异');
}

/* ===== 6. 查询函数 ===== */

const q4 = (fn, q, o, kws) => {
  const r = M[fn](q);
  if (r === null) { ok(false, fn + '(' + q + ') 返回 null（期望对象）'); return; }
  eq(keysOf(r), Q4K, fn + '(' + q + ') 键序列');
  eq(r.对象, o, fn + '(' + q + ') 对象');
  const all = r.依据 + '|' + r.要点 + '|' + r.注意;
  for (const kw of kws) has(all, kw, fn + '(' + q + ') 关键词「' + kw + '」');
};

const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  if (r === null) { ok(false, fn + '(' + q + ') 返回 null（期望 EMPTY）'); return; }
  eq(keysOf(r), Q4E, fn + '(' + q + ') 空结果键序列');
  eq(r.对象, null, fn + '(' + q + ') 空结果对象为 null');
  has(r.说明, hintSub, fn + '(' + q + ') 说明含「' + hintSub + '」');
};

const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  if (r === null) { ok(false, 'layerOf(' + q + ') 返回 null'); return; }
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列');
  eq(r.层, layer, 'layerOf(' + q + ') 层');
  const all = r.核心问题 + '|' + r.判据 + '|' + r.边界;
  for (const kw of kws) has(all, kw, 'layerOf(' + q + ') 关键词「' + kw + '」');
};

/* 6.1 layerOf —— 三层划分（Q4 例外）+ 三个层（LF） */

{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '只有两节', 'layerOf(三层) 依据含只有两节');
  has(r.依据, '并列小节', 'layerOf(三层) 依据含并列小节');
  has(r.要点, '第一节 合成高分子的基本方法', 'layerOf(三层) 要点第一节');
  has(r.要点, '一、通用高分子材料', 'layerOf(三层) 要点小节一');
  has(r.要点, '二、功能高分子材料', 'layerOf(三层) 要点小节二');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  has(r.注意, '不是三节对应', 'layerOf(三层) 注意声明非三节对应');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
  eq(M.layerOf('分几层').对象, '本章三层划分', 'layerOf(分几层) 同走 Q4');
  eq(M.layerOf('哪层').对象, '本章三层划分', 'layerOf(哪层) 同走 Q4');
}

lf('聚合层', '聚合层', ['单体怎么连成高分子', '加聚与缩聚', 'n-1 还是 2n-1', '只讲合成高分子的基本方法']);
lf('通用层', '通用层', ['三大通用高分子材料', '热塑性与热固性', '反复加热熔融', '不含功能高分子材料']);
lf('功能层', '功能层', ['反向设计', '强亲水基团', '交联剂', '膜孔大小']);
lf('加聚', '聚合层', ['加聚与缩聚']);
lf('缩聚', '聚合层', ['加聚与缩聚']);
lf('单体', '聚合层', ['单体、链节、聚合度']);
lf('塑料', '通用层', ['三大通用高分子材料']);
lf('橡胶', '通用层', ['三大通用高分子材料']);
lf('纤维', '通用层', ['三大通用高分子材料']);
lf('酚醛树脂', '通用层', ['热塑性与热固性']);
lf('高吸水', '功能层', ['强亲水基团']);
lf('分离膜', '功能层', ['膜孔大小']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}

/* 6.2 polymerOf */

qe('polymerOf', '加聚', 'additionOf');
qe('polymerOf', '加成聚合', 'additionOf');
qe('polymerOf', '缩聚', 'condensationOf');
qe('polymerOf', '缩合聚合', 'condensationOf');
qe('polymerOf', '塑料', 'materialOf');
qe('polymerOf', '纤维', 'materialOf');
qe('polymerOf', '橡胶', 'materialOf');
qe('polymerOf', '高吸水', 'materialOf');
qe('polymerOf', '分离膜', 'materialOf');
qe('polymerOf', '线型', 'materialOf');
qe('polymerOf', '网状', 'materialOf');
qe('polymerOf', '硫化', 'materialOf');
qe('polymerOf', 'xyz', '未匹配到聚合层内容');

q4('polymerOf', '施陶丁格', '高分子科学的奠基人——施陶丁格', ['1922', '共价键', '胶束', '诺贝尔化学奖']);
q4('polymerOf', 'Staudinger', '高分子科学的奠基人——施陶丁格', ['1922']);
q4('polymerOf', '奠基人', '高分子科学的奠基人——施陶丁格', ['1953']);
q4('polymerOf', '命名', '高分子的命名', ['习惯专名', '树脂', '橡胶', '纶']);
q4('polymerOf', '名称', '高分子的命名', ['聚对苯二甲酸乙二酯纤维']);
q4('polymerOf', '相对分子质量', '高分子的相对分子质量', ['104 以上', '平均值', '分子长短不一', '明确的数值']);
q4('polymerOf', '平均值', '高分子的相对分子质量', ['104']);
q4('polymerOf', '基本方法', '合成高分子的基本方法', ['双键', '两个（或两个以上）官能团']);
q4('polymerOf', '两种方法', '合成高分子的基本方法', ['加成聚合反应', '缩合聚合反应']);
q4('polymerOf', '链节', '链节', ['重复结构单元', '聚合度', '—CH2—CHCl—']);
q4('polymerOf', '聚合度', '聚合度', ['链节数目', '以 n 表示', '链节的相对质量 × n']);
q4('polymerOf', '单体', '单体', ['氯乙烯', 'monomer', '两个（或两个以上）官能团']);
q4('polymerOf', '高分子', '高分子', ['相对分子质量较大', '104 以上']);
q4('polymerOf', '聚合物', '高分子', ['104']);
q4('polymerOf', '聚合', '合成高分子的基本方法', ['双键']);
q4('polymerOf', '聚合反应', '合成高分子的基本方法', ['官能团']);

/* 6.3 additionOf */

q4('additionOf', '加聚', '加成聚合反应', ['双键的烯类单体', '相互加成', '没有小分子副产物', '端基不确定']);
q4('additionOf', '加成聚合反应', '加成聚合反应', ['简称加聚反应']);
q4('additionOf', '聚氯乙烯', '氯乙烯加聚生成聚氯乙烯', ['单体', '加聚物', '相互加成']);
q4('additionOf', '加聚物', '加聚物', ['加成聚合物', '端基不确定']);
q4('additionOf', '链节', '链节', ['—CH2—CHCl—', '重复结构单元']);
q4('additionOf', '公式', '聚合物的平均相对分子质量', ['链节的相对质量 × n', '平均值']);
q4('additionOf', '平均相对分子质量', '聚合物的平均相对分子质量', ['平均值']);
qe('additionOf', 'xyz', '未匹配到加聚内容');

/* 6.4 condensationOf */

q4('condensationOf', '缩聚', '缩合聚合反应', ['缩合反应', '两个（或两个以上）官能团', '小分子副产物', '端基']);
q4('condensationOf', '缩合聚合反应', '缩合聚合反应', ['简称缩聚反应']);
q4('condensationOf', '端基', '端基', ['方括号外侧', '加聚物的端基不确定']);
q4('condensationOf', '小分子', '缩聚反应的小分子副产物', ['n-1', '2n-1', 'H2O']);
q4('condensationOf', '配平', '缩聚方程式的配平', ['各单体物质的量', '下角标', '一致']);
q4('condensationOf', '可逆', '缩聚反应的可逆性', ['多为可逆反应', '及时移除', '较高聚合度']);
q4('condensationOf', '6-羟基己酸', '一种单体缩聚的示例', ['(n-1)H2O', '聚-6-羟基己酸酯']);
q4('condensationOf', '对苯二甲酸', '两种单体缩聚的示例', ['(2n-1)H2O', '聚对苯二甲酸丁二酯', '1,4-丁二醇']);
q4('condensationOf', '聚酯', '聚酯', ['二元酸和二元醇', '己二酸与乙二醇', '链状']);
qe('condensationOf', 'xyz', '未匹配到缩聚内容');

/* 6.5 materialOf */

qe('materialOf', '塑料', 'plasticOf');
qe('materialOf', '纤维', 'fiberOf');
qe('materialOf', '橡胶', 'rubberOf');
qe('materialOf', '功能高分子', 'functionalOf');
qe('materialOf', '结构形态', 'structureOf');
qe('materialOf', 'xyz', '未匹配到通用层内容');

q4('materialOf', '分类', '高分子材料的分类', ['按用途和性能', '通用高分子材料', '功能高分子材料', '不是结构']);
q4('materialOf', '通用', '通用高分子材料', ['三大合成材料', '黏合剂', '涂料']);
q4('materialOf', '可降解', '可降解高分子', ['白色污染', '微生物降解', '光降解', '100 年不分解']);

/* 6.6 plasticOf */

q4('plasticOf', '塑料', '塑料', ['合成树脂', '加工助剂', '热塑性塑料与热固性塑料']);
q4('plasticOf', '组成', '塑料的组成', ['合成树脂', '增塑剂', '热稳定剂', '着色剂']);
q4('plasticOf', '热塑', '热塑性塑料', ['反复加热熔融', '线型或支链型']);
q4('plasticOf', '热固', '热固性塑料', ['不能加热熔融', '一次成型', '网状结构']);
q4('plasticOf', '聚乙烯', '聚乙烯的两种合成方法', ['较多支链', '低密度聚乙烯', '高密度聚乙烯', '催化剂']);
q4('plasticOf', '酚醛', '酚醛树脂', ['超过百年', '酸或碱的催化', '缩聚反应']);
q4('plasticOf', '网状', '酚醛树脂的网状结构', ['碱催化', '过量', '二羟甲基苯酚', '三羟甲基苯酚']);
q4('plasticOf', '线型', '酚醛树脂的线型结构', ['酸催化', '等物质的量', '羟甲基苯酚', '脱水缩合']);
q4('plasticOf', '超高', '超高相对分子质量聚乙烯', ['大于 106', '高强度', '耐磨', '防弹']);
q4('plasticOf', '表5', '高压法聚乙烯与低压法聚乙烯', ['0.91~0.93', '0.94~0.97', '105~120', '120~140']);
q4('plasticOf', '两种聚乙烯', '高压法聚乙烯与低压法聚乙烯', ['引发剂', 'LDPE', 'HDPE', '表头与最末两行行名']);
q4('plasticOf', '支链', '聚乙烯分子链的形态与性能', ['卷曲', '链之间的作用力', '软化温度']);
q4('plasticOf', '薄膜', '聚氯乙烯薄膜能用于食品包装吗', ['增塑剂', '逃逸', '一定毒性', '不能用']);
qe('plasticOf', 'xyz', '未匹配到塑料内容');

/* 6.7 fiberOf */

q4('fiberOf', '纤维', '纤维的分类', ['天然纤维', '再生纤维', '合成纤维', '化学纤维']);
q4('fiberOf', '天然纤维', '天然纤维', ['棉花', '羊毛', '蚕丝', '麻']);
q4('fiberOf', '再生纤维', '再生纤维与化学纤维', ['木材', '秸秆', '化学纤维']);
q4('fiberOf', '优缺点', '合成纤维的优缺点', ['强度高', '弹性好', '维纶吸湿性较好', '不及天然纤维']);
q4('fiberOf', '历史', '合成纤维工业', ['20 世纪 30 年代', '不受自然条件影响']);
q4('fiberOf', '涤纶', '涤纶（聚酯纤维）', ['产量最大', '对苯二甲酸', '乙二醇', '透气性和吸湿性差']);
q4('fiberOf', '锦纶', '锦纶（聚酰胺纤维）', ['卡罗瑟斯', '己二胺', '己二酸', '260 ℃']);
q4('fiberOf', '芳纶', '芳纶（芳香族聚酰胺纤维）', ['芳纶 1414', '凯芙拉', '500 ℃', '1/5']);
qe('fiberOf', 'xyz', '未匹配到纤维内容');

/* 6.8 rubberOf */

q4('rubberOf', '橡胶', '橡胶', ['具有弹性的物质', '恢复原来的形状', '轮胎']);
q4('rubberOf', '硫化', '硫化', ['二硫键', '—S—S—', '网状结构', '不宜过大']);
q4('rubberOf', '合成橡胶', '合成橡胶的种类', ['丁苯橡胶', '丁腈橡胶', '氯丁橡胶', '硅橡胶']);
q4('rubberOf', '种类', '合成橡胶的种类', ['乙丙橡胶', '耐油']);
q4('rubberOf', '相对分子质量', '橡胶的相对分子质量', ['105~106', '比大多数塑料和合成纤维的都要高']);
q4('rubberOf', '顺丁', '顺丁橡胶', ['1,3-丁二烯', '加聚反应', '顺式结构为主', '线型结构']);
q4('rubberOf', '天然橡胶', '天然橡胶', ['异戊二烯', '顺式聚异戊二烯', '线型高分子', '反式结构']);
qe('rubberOf', 'xyz', '未匹配到橡胶内容');

/* 6.9 functionalOf */

q4('functionalOf', '功能高分子', '功能高分子材料', ['特殊化学、物理及医学功能', '反向设计']);
q4('functionalOf', '高吸水', '高吸水性树脂', ['亲水的羟基', '20~40 倍', '两种思路', '强亲水基团']);
q4('functionalOf', '聚丙烯酸钠', '淀粉-聚丙烯酸钠高吸水性树脂', ['接枝共聚物', '交联剂', '网状结构']);
q4('functionalOf', '接枝', '淀粉-聚丙烯酸钠高吸水性树脂', ['丙烯酸钠']);
q4('functionalOf', '吸水率', '高吸水性树脂的吸水性能实验', ['70 mL', '1.0 g', '5 min', '(m2-m1)/m1']);
q4('functionalOf', '分离膜', '高分子分离膜', ['只允许水及一些小分子物质通过', '微滤膜', '反渗透膜', '血液透析']);
q4('functionalOf', '海水淡化', '研究与实践 海水淡化', ['设备、效率和成本', '蒸馏法', '分离膜法']);
q4('functionalOf', '分类', '功能高分子材料的种类', ['高分子催化剂', '磁性高分子', '形状记忆高分子', '药物缓释']);
qe('functionalOf', 'xyz', '未匹配到功能层内容');

/* 6.10 structureOf */

q4('structureOf', '结构形态', '高分子链的结构形态', ['线型结构', '支链型结构', '网状结构', '热塑性']);
q4('structureOf', '线型', '线型结构', ['反复加热熔融', '热塑性塑料', '天然橡胶']);
q4('structureOf', '支链', '支链型结构', ['低密度聚乙烯', '软化温度', '热塑性塑料']);
q4('structureOf', '网状', '网状结构', ['不能软化或熔融', '不溶于一般溶剂', '热固性塑料', '硫化']);
qe('structureOf', 'xyz', '未匹配到结构形态内容');

/* 6.11 reactionOf */

q4('reactionOf', '聚合', '聚合反应', ['加成聚合反应', '缩合聚合反应', '双键', '官能团']);
q4('reactionOf', '加聚', '加成聚合反应', ['双键的烯类单体', '没有小分子副产物']);
q4('reactionOf', '缩聚', '缩合聚合反应', ['小分子副产物', '可逆', '官能团']);
q4('reactionOf', '硫化', '硫化', ['二硫键', '线型结构连接为网状结构', '不宜过大']);
q4('reactionOf', '交联', '交联', ['交联剂', '网状结构', '目的相同']);
q4('reactionOf', '酯化', '酯化反应', ['乙酸与乙醇', '可逆反应', '二元酸和二元醇']);
q4('reactionOf', '水解', '水解反应', ['白乳胶', '酸性条件', '不能当作本章知识点']);
q4('reactionOf', '氧化', '氧化反应', ['银镜反应', '只作为题目条件出现']);
qe('reactionOf', 'xyz', '未匹配到反应类型');

/* 6.12 termOf —— 47 条术语 */

const TERM_CASES = [
  ['超高相对分子质量聚乙烯', '超高相对分子质量聚乙烯'],
  ['功能高分子材料', '功能高分子材料'],
  ['通用高分子材料', '通用高分子材料'],
  ['高分子分离膜', '高分子分离膜'],
  ['高吸水性树脂', '高吸水性树脂'],
  ['加成聚合反应', '加成聚合反应（加聚反应）'],
  ['缩合聚合反应', '缩合聚合反应（缩聚反应）'],
  ['加成聚合物', '加成聚合物（加聚物）'],
  ['缩合聚合物', '缩合聚合物（缩聚物）'],
  ['接枝共聚物', '接枝共聚物'],
  ['共聚物', '共聚物'],
  ['热塑性塑料', '热塑性塑料'],
  ['热固性塑料', '热固性塑料'],
  ['低密度聚乙烯', '低密度聚乙烯（LDPE）'],
  ['高密度聚乙烯', '高密度聚乙烯（HDPE）'],
  ['支链型结构', '支链型结构'],
  ['线型结构', '线型结构'],
  ['网状结构', '网状结构'],
  ['合成纤维', '合成纤维'],
  ['再生纤维', '再生纤维'],
  ['天然纤维', '天然纤维'],
  ['化学纤维', '化学纤维'],
  ['合成橡胶', '合成橡胶'],
  ['天然橡胶', '天然橡胶'],
  ['杜仲胶', '杜仲胶'],
  ['顺丁橡胶', '顺丁橡胶'],
  ['酚醛树脂', '酚醛树脂'],
  ['合成树脂', '合成树脂'],
  ['增塑剂', '增塑剂'],
  ['引发剂', '引发剂'],
  ['链节', '链节（重复结构单元）'],
  ['聚合度', '聚合度'],
  ['端基', '端基'],
  ['单体', '单体'],
  ['聚合物', '聚合物'],
  ['高分子', '高分子'],
  ['塑料', '塑料'],
  ['橡胶', '橡胶'],
  ['硫化', '硫化'],
  ['交联', '交联'],
  ['涤纶', '涤纶（聚酯纤维）'],
  ['锦纶', '锦纶（聚酰胺纤维）'],
  ['芳纶', '芳纶（芳香族聚酰胺纤维）'],
  ['可降解高分子', '可降解高分子'],
  ['维纶', '维纶'],
  ['腈纶', '腈纶'],
  ['氯纶', '氯纶'],
];

eq(TERM_CASES.length, 47, 'termOf 用例 47 条');
for (const [q, t] of TERM_CASES) {
  const r = M.termOf(q);
  if (r === null) { ok(false, 'termOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, t, 'termOf(' + q + ') 术语');
  str(r.定义, 'termOf(' + q + ') 定义非空');
  str(r.要点, 'termOf(' + q + ') 要点非空');
  str(r.注意, 'termOf(' + q + ') 注意非空');
}
{
  const r = M.termOf('xyz');
  eq(keysOf(r), TE, 'termOf 未命中键序列');
  eq(r.术语, null, 'termOf 未命中术语为 null');
  has(r.说明, '未匹配到本章术语', 'termOf 未命中说明');
}
has(M.termOf('链节').术语, '重复结构单元', 'termOf(链节) 术语名含重复结构单元');
has(M.termOf('链节').要点, '聚合度', 'termOf(链节) 要点涉及聚合度');
has(M.termOf('引发剂').定义, '引发聚合反应', 'termOf(引发剂) 定义');
has(M.termOf('增塑剂').要点 + M.termOf('增塑剂').注意, '高分子链', 'termOf(增塑剂) 涉及高分子链');
has(M.termOf('共聚物').定义, '两种或两种以上单体', 'termOf(共聚物) 定义');
has(M.termOf('可降解高分子').定义, '降解', 'termOf(可降解高分子) 定义');

/* 6.13 numberOf —— 42 条数值（精确等值） */

const NUM_CASES = [
  ['104', '104 以上', '高分子的相对分子质量'],
  ['106', '106', '超高相对分子质量聚乙烯的相对分子质量'],
  ['105~106', '105~106', '橡胶的相对分子质量'],
  ['n-1', 'n-1', '一种单体缩聚生成的小分子物质的量'],
  ['2n-1', '2n-1', '两种单体缩聚生成的小分子物质的量'],
  ['150MPa~300MPa', '150 MPa~300 MPa', '高压法聚乙烯的聚合反应压力'],
  ['200℃', '200 ℃左右', '高压法聚乙烯的聚合反应温度'],
  ['0.1MPa~2MPa', '0.1 MPa~2 MPa', '低压法聚乙烯的聚合反应压力'],
  ['60~100℃', '60~100 ℃', '低压法聚乙烯的聚合反应温度'],
  ['0.91~0.93', '0.91~0.93', '高压法聚乙烯的密度'],
  ['0.94~0.97', '0.94~0.97', '低压法聚乙烯的密度'],
  ['105~120', '105~120', '高压法聚乙烯的软化温度'],
  ['120~140', '120~140', '低压法聚乙烯的软化温度'],
  ['100年', '100 年', '废弃农用地膜在土壤中的降解时间'],
  ['40%', '40 %', '实验 5-1 中甲醛溶液的质量分数'],
  ['2g', '2 g', '实验 5-1 中苯酚的用量'],
  ['3mL', '3 mL', '实验 5-1 中甲醛溶液的用量'],
  ['3滴', '3 滴', '实验 5-1 中浓盐酸的用量'],
  ['0.5mL', '0.5 mL', '实验 5-1 中浓氨水的用量'],
  ['20世纪30年代', '20 世纪 30 年代', '合成纤维工业创立时间'],
  ['260℃', '260 ℃', '聚己二酰己二胺的熔化温度'],
  ['1896—1937', '1896—1937', '卡罗瑟斯的生卒年'],
  ['1/5', '1/5', '芳纶的密度与钢的比较'],
  ['500℃', '500 ℃', '芳纶的热稳定性温度'],
  ['20~40倍', '20~40 倍', '棉花纸张的吸水量'],
  ['数百倍', '数百倍', '纸尿裤的吸水量'],
  ['100mL', '100 mL', '高吸水性树脂吸水实验的烧杯规格'],
  ['70mL', '70 mL', '高吸水性树脂吸水实验的用水量'],
  ['1.0g', '1.0 g', '高吸水性树脂吸水实验的取样量'],
  ['5min', '5 min', '高吸水性树脂吸水实验的静置时间'],
  ['43', '43', '复习与提高第 7 题中 B 的蒸气对 H2 的相对密度'],
  ['2∶3∶1', '2∶3∶1', '复习与提高第 7 题中 B 的原子个数比'],
  ['14', '14', '复习与提高第 7 题中 G 与 F 的相对分子质量差'],
  ['1881—1965', '1881—1965', '施陶丁格的生卒年'],
  ['1922年', '1922 年', '施陶丁格提出大分子假说的年份'],
  ['1953年', '1953 年', '施陶丁格获诺贝尔化学奖的年份'],
  ['20世纪60年代', '20 世纪 60 年代', '芳纶的合成时间'],
  ['20世纪40年代', '20 世纪 40 年代', '合成橡胶迅速发展的时期'],
  ['20世纪初', '20 世纪初', '合成橡胶问世与胶束学说的时期'],
  ['1414', '1414', '芳纶 1414 的型号数字含义'],
  ['66', '66', '锦纶 66 的型号数字含义'],
  ['1010', '1010', '锦纶 1010 的型号数字含义'],
];

eq(NUM_CASES.length, 42, 'numberOf 用例 42 条');
for (const [q, v, o] of NUM_CASES) {
  const r = M.numberOf(q);
  if (r === null) { ok(false, 'numberOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.数值, v, 'numberOf(' + q + ') 数值');
  eq(r.对象, o, 'numberOf(' + q + ') 对象');
  str(r.含义, 'numberOf(' + q + ') 含义非空');
  str(r.注意, 'numberOf(' + q + ') 注意非空');
}
{
  const r = M.numberOf('999');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.数值, null, 'numberOf 未命中数值为 null');
  has(r.说明, '精确等值匹配', 'numberOf 未命中说明提及精确等值');
}
/* 数字互吃防护：关键包含关系必须各自独立命中 */
eq(M.numberOf('104').数值, '104 以上', 'numberOf 104 不被 106 吃掉');
eq(M.numberOf('106').数值, '106', 'numberOf 106 独立');
eq(M.numberOf('105~106').数值, '105~106', 'numberOf 105~106 不被 106 吃掉');
eq(M.numberOf('105~120').数值, '105~120', 'numberOf 105~120 独立');
eq(M.numberOf('120~140').数值, '120~140', 'numberOf 120~140 独立');
eq(M.numberOf('2g').数值, '2 g', 'numberOf 2g 独立');
eq(M.numberOf('20~40倍').数值, '20~40 倍', 'numberOf 20~40倍 不被 20 吃掉');
eq(M.numberOf('100mL').数值, '100 mL', 'numberOf 100mL 不被 100年 吃掉');
eq(M.numberOf('14').数值, '14', 'numberOf 14 不被 1414 吃掉');
eq(M.numberOf('1414').数值, '1414', 'numberOf 1414 独立');
eq(M.numberOf('5min').数值, '5 min', 'numberOf 5min 不被 1/5 吃掉');
eq(M.numberOf('1/5').数值, '1/5', 'numberOf 1/5 独立');
eq(M.numberOf('0.5mL').数值, '0.5 mL', 'numberOf 0.5mL 独立');
eq(M.numberOf('66').数值, '66', 'numberOf 66 独立');
eq(M.numberOf('1010').数值, '1010', 'numberOf 1010 独立');

/* ===== 7. TRAPS 300 条全量校验 ===== */

{
  const T = M.TRAPS;
  eq(T.length, 300, 'TRAPS 总数 300');
  eq(M.TRAPS_POLY.length, 100, 'TRAPS_POLY 100 条');
  eq(M.TRAPS_MATERIAL.length, 100, 'TRAPS_MATERIAL 100 条');
  eq(M.TRAPS_FUNCTION.length, 100, 'TRAPS_FUNCTION 100 条');
  eq(T.filter((t) => t.a === '对').length, 204, 'TRAPS 判对 204 条');
  eq(T.filter((t) => t.a === '错').length, 96, 'TRAPS 判错 96 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
  eq(T.filter((t) => t.a !== '对' && t.a !== '错').length, 0, 'TRAPS a 只取对或错');
  eq(T.filter((t) => t.ok !== (t.a === '对')).length, 0, 'TRAPS ok 与 a 一致');
  eq(T.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, 'TRAPS 字段集合固定为 q,a,why,ok');
  eq(T.filter((t) => typeof t.q !== 'string' || !t.q.trim()).length, 0, 'TRAPS 题干非空');
  eq(T.filter((t) => typeof t.why !== 'string').length, 0, 'TRAPS why 是字符串');

  const seen = new Set();
  let dup = 0;
  for (const t of T) {
    const k = NQ(t.q);
    if (seen.has(k)) dup++;
    seen.add(k);
  }
  eq(dup, 0, 'TRAPS 题干去空白后全局唯一');

  for (const t of T) {
    const label = t.q.slice(0, 18);
    const r = M.trapOf(t.q);
    ok(r !== null, 'TRAPS 可被 trapOf 自命中：' + label);
    ok(r !== null && NQ(r.q) === NQ(t.q), 'TRAPS 自命中题干一致：' + label);
    ok(r !== null && r.a === t.a, 'TRAPS 自命中判定一致：' + label);
    ok(r !== null && r.why === t.why, 'TRAPS 自命中 why 一致：' + label);
  }

  /* trapOf 三态 */
  eq(M.trapOf(''), null, 'trapOf 空串返回 null');
  eq(M.trapOf(null), null, 'trapOf null 返回 null');
  eq(M.trapOf(undefined), null, 'trapOf undefined 返回 null');
  eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
  eq(M.trapOf('完全不存在的一句话xyz'), null, 'trapOf 未命中返回 null');

  /* trapOf 三级匹配 */
  {
    const first = T[0];
    eq(NQ(M.trapOf(first.q).q), NQ(first.q), 'trapOf 一级精确匹配');
    const sub = NQ(first.q).slice(0, 8);
    ok(M.trapOf(sub) !== null, 'trapOf 二级题干包含子串命中');
  }
}

/* 7.1 TRAPS 分组归属：每组的题干必须能在 trapOf 中找到同一对象 */

for (const [name, group] of [['TRAPS_POLY', M.TRAPS_POLY], ['TRAPS_MATERIAL', M.TRAPS_MATERIAL], ['TRAPS_FUNCTION', M.TRAPS_FUNCTION]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

/* ===== 汇总 ===== */

const total = pass + fails.length;
console.log('选必3 第五章 合成高分子 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
