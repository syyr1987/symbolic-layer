/* ============================================================
 * 测试层 · 高中化学 选择性必修1 第三章 水溶液中的离子反应与平衡
 * 对象：chem_x1_u3.mjs
 * 三层：电离层 / 水解层 / 沉淀层
 * 原则：所有断言取自 dump 出来的实际值，不凭语言习惯推测教材措辞
 * ============================================================ */

import * as M from './chem_x1_u3.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const short = (x, min, label) => ok(typeof x === 'string' && x.length >= min, `${label}（非有效短字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const NQ = (s) => String(s == null ? '' : s).replace(/\s/g, '');
const keysOf = (x) => Object.keys(x).join(',');

/* ===== 1. 元信息 ===== */
{
  const x = M.UNIT_OPENING;
  obj(x, 'UNIT_OPENING 是对象');
  eq(keysOf(x), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
  has(x.章, '第三章', 'UNIT_OPENING.章 含第三章');
  has(x.章, '水溶液中的离子反应与平衡', 'UNIT_OPENING.章 含章名');
  has(x.节, '第一节 电离平衡', 'UNIT_OPENING.节 含第一节');
  has(x.节, '第二节 水的电离和溶液的 pH', 'UNIT_OPENING.节 含第二节');
  has(x.节, '第三节 盐类的水解', 'UNIT_OPENING.节 含第三节');
  has(x.节, '第四节 沉淀溶解平衡', 'UNIT_OPENING.节 含第四节');
  has(x.引言, '水溶液广泛存在于生命体', 'UNIT_OPENING.引言 含开篇句');
  has(x.引言, '弱电解质的电离平衡', 'UNIT_OPENING.引言 含电离平衡');
  has(x.引言, '盐类的水解平衡', 'UNIT_OPENING.引言 含水解平衡');
  has(x.引言, '沉淀溶解平衡', 'UNIT_OPENING.引言 含沉淀溶解平衡');
  has(x.引言, '工农业生产和环境保护', 'UNIT_OPENING.引言 含应用领域');
  has(x.caveat, '只列出', 'UNIT_OPENING.caveat 记章首页缺节标题');
  has(x.caveat, '缺第一节', 'UNIT_OPENING.caveat 记缺第一节标题');
}
{
  const x = M.UNIT_SKELETON;
  obj(x, 'UNIT_SKELETON 是对象');
  eq(keysOf(x), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  has(x.对象, '第三章', 'UNIT_SKELETON.对象 含第三章');
  arr(x.layers, 'UNIT_SKELETON.layers 是非空数组');
  eq(x.layers.length, 3, 'UNIT_SKELETON.layers 长度');
  eq(x.layers[0].层, '电离层', 'layers[0].层');
  eq(x.layers[1].层, '水解层', 'layers[1].层');
  eq(x.layers[2].层, '沉淀层', 'layers[2].层');
  has(x.layers[0].覆盖, '第一节 电离平衡', 'layers[0].覆盖 含第一节');
  has(x.layers[0].覆盖, '第二节 水的电离和溶液的 pH', 'layers[0].覆盖 含第二节');
  has(x.layers[0].核心, '弱电解质电离到什么程度', 'layers[0].核心');
  has(x.layers[0].核心, '中和滴定', 'layers[0].核心 含滴定');
  has(x.layers[1].覆盖, '第三节 盐类的水解', 'layers[1].覆盖');
  has(x.layers[1].核心, '为什么显酸碱性', 'layers[1].核心');
  has(x.layers[2].覆盖, '第四节 沉淀溶解平衡', 'layers[2].覆盖');
  has(x.layers[2].核心, '怎么生成、溶解、转化', 'layers[2].核心');
  eq(keysOf(x.layers[0]), '层,覆盖,核心', 'layers[0] 键序列');
  has(x.caveat, '电离平衡', 'UNIT_SKELETON.caveat 记命名依据');
  has(x.caveat, '盐类的水解', 'UNIT_SKELETON.caveat 含水解节标题');
  has(x.caveat, '沉淀溶解平衡', 'UNIT_SKELETON.caveat 含沉淀节标题');
  has(x.caveat, '离子层', 'UNIT_SKELETON.caveat 记避开的已占用层名');
  has(x.caveat, '溶解层', 'UNIT_SKELETON.caveat 记避开的溶解层');
  has(x.caveat, '中和层', 'UNIT_SKELETON.caveat 记避开的中和层');
  has(x.caveat, '盐类层', 'UNIT_SKELETON.caveat 记避开的盐类层');
}
{
  const x = M.CONCEPT_MAP;
  obj(x, 'CONCEPT_MAP 是对象');
  eq(keysOf(x), '对象,第一节,第二节,第三节,第四节,主线,caveat', 'CONCEPT_MAP 键序列');
  has(x.对象, '第三章', 'CONCEPT_MAP.对象');
  has(x.第一节, '强电解质和弱电解质', 'CONCEPT_MAP.第一节 含强弱电解质');
  has(x.第一节, '电离平衡常数', 'CONCEPT_MAP.第一节 含电离常数');
  has(x.第一节, '多元弱酸的分步电离', 'CONCEPT_MAP.第一节 含分步电离');
  has(x.第二节, '水的离子积常数 Kw', 'CONCEPT_MAP.第二节 含 Kw');
  has(x.第二节, '溶液的酸碱性与 pH', 'CONCEPT_MAP.第二节 含 pH');
  has(x.第二节, '酸碱中和滴定', 'CONCEPT_MAP.第二节 含滴定');
  has(x.第三节, '盐溶液的酸碱性', 'CONCEPT_MAP.第三节 含酸碱性');
  has(x.第三节, '影响盐类水解的主要因素', 'CONCEPT_MAP.第三节 含影响因素');
  has(x.第三节, '盐的水解常数 Kh', 'CONCEPT_MAP.第三节 含 Kh');
  has(x.第四节, '溶度积常数 Ksp', 'CONCEPT_MAP.第四节 含 Ksp');
  has(x.第四节, '离子积 Q', 'CONCEPT_MAP.第四节 含 Q');
  has(x.第四节, '沉淀的转化', 'CONCEPT_MAP.第四节 含转化');
  has(x.主线, '共用平衡移动原理', 'CONCEPT_MAP.主线 含平衡移动');
  has(x.caveat, '两节标题', 'CONCEPT_MAP.caveat 记章首页缺标题');
}

/* ===== 2. 电离层 · 第一节 电离平衡 ===== */
{
  const x = M.STRONG_WEAK_ELECTROLYTE;
  obj(x, 'STRONG_WEAK_ELECTROLYTE 是对象');
  eq(keysOf(x), '对象,引入,实验,现象,电离情况,定义,英文,实例,图注,caveat', 'STRONG_WEAK_ELECTROLYTE 键序列');
  has(x.对象, '强电解质和弱电解质', 'STRONG_WEAK_ELECTROLYTE.对象');
  has(x.引入, '盐酸常用于卫生洁具的清洁', 'STRONG_WEAK_ELECTROLYTE.引入 含生活情境');
  has(x.引入, '醋酸的腐蚀性比盐酸的小', 'STRONG_WEAK_ELECTROLYTE.引入 含腐蚀性对比');
  has(x.实验, '0.1 mol/L 的盐酸和醋酸', 'STRONG_WEAK_ELECTROLYTE.实验 含浓度');
  has(x.实验, '导电能力', 'STRONG_WEAK_ELECTROLYTE.实验 含导电能力');
  has(x.实验, '等量镁条', 'STRONG_WEAK_ELECTROLYTE.实验 含镁条');
  has(x.现象, 'H+ 浓度是不同的', 'STRONG_WEAK_ELECTROLYTE.现象 含结论');
  has(x.现象, '电离程度不同', 'STRONG_WEAK_ELECTROLYTE.现象 含电离程度');
  has(x.电离情况, 'HCl 全部电离', 'STRONG_WEAK_ELECTROLYTE.电离情况 含 HCl 全电离');
  has(x.电离情况, 'CH3COOH 只有部分电离', 'STRONG_WEAK_ELECTROLYTE.电离情况 含醋酸部分电离');
  has(x.定义, '能够全部电离的电解质称为强电解质', 'STRONG_WEAK_ELECTROLYTE.定义 含强电解质定义');
  has(x.定义, '反之称为弱电解质', 'STRONG_WEAK_ELECTROLYTE.定义 含弱电解质定义');
  has(x.英文, 'strong electrolyte', 'STRONG_WEAK_ELECTROLYTE.英文 含强电解质英文');
  has(x.英文, 'weak electrolyte', 'STRONG_WEAK_ELECTROLYTE.英文 含弱电解质英文');
  has(x.实例, 'H2SO4、NaOH 和 NaCl', 'STRONG_WEAK_ELECTROLYTE.实例 含强电解质实例');
  has(x.实例, 'CH3COOH 和 NH3·H2O', 'STRONG_WEAK_ELECTROLYTE.实例 含弱电解质实例');
  has(x.图注, '图 3-1', 'STRONG_WEAK_ELECTROLYTE.图注 含图 3-1');
  has(x.图注, '图 3-2', 'STRONG_WEAK_ELECTROLYTE.图注 含图 3-2');
  has(x.caveat, '现象数据全缺', 'STRONG_WEAK_ELECTROLYTE.caveat 记实验表缺数据');
}
{
  const x = M.IONIZATION_EQUILIBRIUM;
  obj(x, 'IONIZATION_EQUILIBRIUM 是对象');
  eq(keysOf(x), '对象,可逆性,电离方程式,建立过程,英文,移动条件,移动实例,caveat', 'IONIZATION_EQUILIBRIUM 键序列');
  has(x.对象, '弱电解质的电离平衡', 'IONIZATION_EQUILIBRIUM.对象');
  has(x.可逆性, '弱电解质的电离过程是可逆的', 'IONIZATION_EQUILIBRIUM.可逆性');
  has(x.电离方程式, 'CH3COOH ⇌ CH3COO- + H+', 'IONIZATION_EQUILIBRIUM.电离方程式 含醋酸');
  has(x.电离方程式, 'NH3·H2O ⇌ NH4+ + OH-', 'IONIZATION_EQUILIBRIUM.电离方程式 含氨水');
  has(x.建立过程, '两者的速率相等', 'IONIZATION_EQUILIBRIUM.建立过程 含速率相等');
  has(x.建立过程, '达到电离平衡状态', 'IONIZATION_EQUILIBRIUM.建立过程 含平衡状态');
  has(x.英文, 'ionization equilibrium', 'IONIZATION_EQUILIBRIUM.英文');
  has(x.移动条件, '浓度、温度等条件改变时', 'IONIZATION_EQUILIBRIUM.移动条件');
  has(x.移动实例, '加入 NH4Cl', 'IONIZATION_EQUILIBRIUM.移动实例 含加 NH4Cl');
  has(x.移动实例, '向左移动', 'IONIZATION_EQUILIBRIUM.移动实例 含移动方向');
  has(x.移动实例, 'CH3COONa', 'IONIZATION_EQUILIBRIUM.移动实例 含醋酸钠');
  has(x.caveat, '可逆号', 'IONIZATION_EQUILIBRIUM.caveat 记可逆号丢失');
}
{
  const x = M.IONIZATION_CONSTANT;
  obj(x, 'IONIZATION_CONSTANT 是对象');
  eq(keysOf(x), '对象,定义,英文,表达式,符号脚注,温度影响,决定因素,强弱判据,实例对比,caveat', 'IONIZATION_CONSTANT 键序列');
  has(x.对象, '电离平衡常数', 'IONIZATION_CONSTANT.对象 含电离平衡常数');
  has(x.对象, '电离常数', 'IONIZATION_CONSTANT.对象 含简称');
  has(x.定义, '未电离分子的浓度之比是一个常数', 'IONIZATION_CONSTANT.定义 含比值');
  has(x.英文, 'ionization constant', 'IONIZATION_CONSTANT.英文');
  has(x.表达式, 'c(CH3COO-)·c(H+) / c(CH3COOH)', 'IONIZATION_CONSTANT.表达式');
  has(x.符号脚注, 'Ka、Kb', 'IONIZATION_CONSTANT.符号脚注 含 Ka Kb');
  has(x.温度影响, '25 ℃ 时 Ka 为 1.75×10-5', 'IONIZATION_CONSTANT.温度影响 含 25 度值');
  has(x.温度影响, '0 ℃ 时 Ka 为 1.65×10-5', 'IONIZATION_CONSTANT.温度影响 含 0 度值');
  has(x.温度影响, '可以不考虑温度对电离常数的影响', 'IONIZATION_CONSTANT.温度影响 含结论');
  has(x.决定因素, '首先由弱电解质的性质所决定', 'IONIZATION_CONSTANT.决定因素');
  has(x.强弱判据, '电离常数越大，弱电解质越易电离', 'IONIZATION_CONSTANT.强弱判据');
  has(x.实例对比, '6.2×10-10', 'IONIZATION_CONSTANT.实例对比 含 HCN 的 Ka');
  has(x.实例对比, 'HCN 是比 CH3COOH 更弱的酸', 'IONIZATION_CONSTANT.实例对比 含结论');
  has(x.caveat, '分式横线丢失', 'IONIZATION_CONSTANT.caveat 记分式丢失');
}
{
  const x = M.EXAMPLE_KB;
  obj(x, 'EXAMPLE_KB 是对象');
  eq(keysOf(x), '对象,题干,浓度表,近似,解答,答,caveat', 'EXAMPLE_KB 键序列');
  has(x.对象, '例题', 'EXAMPLE_KB.对象 含例题');
  has(x.题干, '0.20 mol·L-1 的氨水', 'EXAMPLE_KB.题干 含浓度');
  has(x.题干, '1.7×10-3 mol·L-1', 'EXAMPLE_KB.题干 含已电离量');
  has(x.题干, '电离常数（Kb）', 'EXAMPLE_KB.题干 含求 Kb');
  has(x.浓度表, '起始浓度', 'EXAMPLE_KB.浓度表 含起始');
  has(x.浓度表, '变化浓度', 'EXAMPLE_KB.浓度表 含变化');
  has(x.浓度表, '平衡浓度', 'EXAMPLE_KB.浓度表 含平衡');
  has(x.近似, '≈ 0.20 mol·L-1', 'EXAMPLE_KB.近似 含近似结果');
  has(x.解答, '1.4×10-5', 'EXAMPLE_KB.解答 含 Kb 值');
  has(x.答, '1.4×10-5', 'EXAMPLE_KB.答 含答案');
  has(x.caveat, '单列数字流', 'EXAMPLE_KB.caveat 记表格拆散');
}
{
  const x = M.POLYPROTIC_ACID;
  obj(x, 'POLYPROTIC_ACID 是对象');
  eq(keysOf(x), '对象,实例,常数符号,Ka1,Ka2,规律,近似条件,多元弱碱,caveat', 'POLYPROTIC_ACID 键序列');
  has(x.对象, '多元弱酸的分步电离', 'POLYPROTIC_ACID.对象');
  has(x.实例, 'H2CO3 是二元弱酸', 'POLYPROTIC_ACID.实例 含二元弱酸');
  has(x.实例, 'HCO3- ⇌ H+ + CO32-', 'POLYPROTIC_ACID.实例 含第二步方程式');
  has(x.常数符号, 'Ka1、Ka2', 'POLYPROTIC_ACID.常数符号 含 Ka1 Ka2');
  has(x.常数符号, 'Kb1、Kb2', 'POLYPROTIC_ACID.常数符号 含 Kb1 Kb2');
  has(x.Ka1, '4.5×10-7', 'POLYPROTIC_ACID.Ka1 含数值');
  has(x.Ka2, '4.7×10-11', 'POLYPROTIC_ACID.Ka2 含数值');
  has(x.规律, 'Ka1>Ka2>Ka3', 'POLYPROTIC_ACID.规律 含大小关系');
  has(x.近似条件, '通常只考虑第一步电离', 'POLYPROTIC_ACID.近似条件');
  has(x.多元弱碱, '与多元弱酸类似', 'POLYPROTIC_ACID.多元弱碱');
  has(x.caveat, '可逆号丢失', 'POLYPROTIC_ACID.caveat 记可逆号');
}
{
  const x = M.EXP_3_2;
  obj(x, 'EXP_3_2 是对象');
  eq(keysOf(x), '对象,操作,问题,图注,caveat', 'EXP_3_2 键序列');
  has(x.对象, '实验 3-2', 'EXP_3_2.对象 含实验编号');
  has(x.对象, '醋酸与碳酸钠反应', 'EXP_3_2.对象 含反应名');
  has(x.操作, '2 mL 1 mol/L 醋酸', 'EXP_3_2.操作 含醋酸量');
  has(x.操作, '1 mol/L Na2CO3 溶液', 'EXP_3_2.操作 含碳酸钠');
  has(x.问题, 'Ka 和 H2CO3 的 Ka1', 'EXP_3_2.问题 含比较对象');
  has(x.图注, '图 3-3', 'EXP_3_2.图注 含图号');
  has(x.caveat, '现象描述与结论', 'EXP_3_2.caveat 记现象缺失');
}
{
  const x = M.SECTION1_DISCUSSION;
  obj(x, 'SECTION1_DISCUSSION 是对象');
  eq(keysOf(x), '对象,装置,问题,图注,caveat', 'SECTION1_DISCUSSION 键序列');
  has(x.对象, '第一节 思考与讨论', 'SECTION1_DISCUSSION.对象');
  has(x.对象, '气体压强', 'SECTION1_DISCUSSION.对象 含压强');
  has(x.装置, '0.05 g 镁条', 'SECTION1_DISCUSSION.装置 含镁条量');
  has(x.装置, '2 mL 2 mol/L 盐酸', 'SECTION1_DISCUSSION.装置 含盐酸');
  has(x.装置, '2 mL 2 mol/L 醋酸', 'SECTION1_DISCUSSION.装置 含醋酸');
  has(x.问题, '反应速率及其变化', 'SECTION1_DISCUSSION.问题 含速率');
  has(x.问题, '压强基本相等', 'SECTION1_DISCUSSION.问题 含压强相等');
  has(x.图注, '图 3-4', 'SECTION1_DISCUSSION.图注 含图号');
  has(x.caveat, '乱码', 'SECTION1_DISCUSSION.caveat 记乱码');
  has(x.caveat, 'ԍूὍkPa', 'SECTION1_DISCUSSION.caveat 记纵轴乱码原文');
}
{
  const x = M.SECTION1_EXERCISES;
  obj(x, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  has(x.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
  arr(x.items, 'SECTION1_EXERCISES.items 是非空数组');
  eq(x.items.length, 6, 'SECTION1_EXERCISES.items 题数');
  has(x.items[0], 'NaCN + HNO2', 'SECTION1_EXERCISES 第1题 含反应式');
  has(x.items[0], '电离常数由大到小的顺序', 'SECTION1_EXERCISES 第1题 含设问');
  has(x.items[1], 'NH4Cl、NH3、NaOH', 'SECTION1_EXERCISES 第2题 含加入物');
  has(x.items[1], '电离平衡移动的方向', 'SECTION1_EXERCISES 第2题 含设问');
  has(x.items[2], '稀释到 1 L', 'SECTION1_EXERCISES 第3题 含稀释');
  has(x.items[2], '不正确的是', 'SECTION1_EXERCISES 第3题 含选择要求');
  has(x.items[3], '冰醋酸稀释过程中溶液的导电能力变化', 'SECTION1_EXERCISES 第4题 含导电能力');
  has(x.items[3], '加入 Na2CO3 固体', 'SECTION1_EXERCISES 第4题 含选项');
  has(x.items[4], '强电解质溶液的导电能力一定比弱电解质溶液的强', 'SECTION1_EXERCISES 第5题 含判断句');
  has(x.items[4], '物质的量浓度相同的磷酸钠溶液和磷酸', 'SECTION1_EXERCISES 第5题 含磷酸钠');
  has(x.items[5], 'CH3COOH 的 Ka=1.75×10-5', 'SECTION1_EXERCISES 第6题 含 Ka');
  has(x.items[5], '0.010 mol/L', 'SECTION1_EXERCISES 第6题 含浓度');
  has(x.caveat, '填空横线', 'SECTION1_EXERCISES.caveat 记横线被吞');
  has(x.caveat, '应为 1/10', 'SECTION1_EXERCISES.caveat 记分式丢失');
}

/* ===== 3. 电离层 · 第二节 水的电离和溶液的 pH ===== */
{
  const x = M.WATER_IONIZATION;
  obj(x, 'WATER_IONIZATION 是对象');
  eq(keysOf(x), '对象,引入,实验事实,结论,电离方程式,Kw定义,英文,测定,温度影响,常温值,图注,caveat', 'WATER_IONIZATION 键序列');
  has(x.对象, '水的电离', 'WATER_IONIZATION.对象');
  has(x.引入, '水是全部以分子形式存在', 'WATER_IONIZATION.引入 含设问');
  has(x.实验事实, '纯水绝大部分以 H2O 的形式存在', 'WATER_IONIZATION.实验事实 含主要形式');
  has(x.实验事实, '极少量的 H3O+ 和 OH-', 'WATER_IONIZATION.实验事实 含微量离子');
  has(x.结论, '水是一种极弱的电解质', 'WATER_IONIZATION.结论');
  has(x.电离方程式, 'H2O + H2O ⇌ H3O+ + OH-', 'WATER_IONIZATION.电离方程式 含完整式');
  has(x.电离方程式, 'H2O ⇌ H+ + OH-', 'WATER_IONIZATION.电离方程式 含简写式');
  has(x.Kw定义, 'c(H+)·c(OH-)=Kw', 'WATER_IONIZATION.Kw定义 含定义式');
  has(x.Kw定义, '水的离子积常数', 'WATER_IONIZATION.Kw定义 含全名');
  has(x.Kw定义, '简称水的离子积', 'WATER_IONIZATION.Kw定义 含简称');
  has(x.英文, 'ionic product of water', 'WATER_IONIZATION.英文');
  has(x.测定, '可由实验测得', 'WATER_IONIZATION.测定 含实验测得');
  has(x.温度影响, '随着温度的升高，水的离子积增大', 'WATER_IONIZATION.温度影响');
  has(x.常温值, '1×10-14', 'WATER_IONIZATION.常温值 含数值');
  has(x.图注, '图 3-5', 'WATER_IONIZATION.图注 含图 3-5');
  has(x.图注, '图 3-6', 'WATER_IONIZATION.图注 含图 3-6');
  has(x.caveat, '可逆号丢失', 'WATER_IONIZATION.caveat 记可逆号');
}
{
  const x = M.WATER_IONIZATION_TABLE;
  obj(x, 'WATER_IONIZATION_TABLE 是对象');
  eq(keysOf(x), '对象,背景,数据,规律,caveat', 'WATER_IONIZATION_TABLE 键序列');
  has(x.对象, '表 3-1', 'WATER_IONIZATION_TABLE.对象 含表号');
  has(x.对象, '不同温度下水的离子积常数', 'WATER_IONIZATION_TABLE.对象 含表名');
  has(x.背景, 'Kw/10-14', 'WATER_IONIZATION_TABLE.背景 含单位');
  has(x.数据, '0.115', 'WATER_IONIZATION_TABLE.数据 含首值');
  has(x.数据, '0.296', 'WATER_IONIZATION_TABLE.数据 含第二值');
  has(x.数据, '37.1', 'WATER_IONIZATION_TABLE.数据 含第七值');
  has(x.数据, '54.5', 'WATER_IONIZATION_TABLE.数据 含末值');
  has(x.数据, '共 8 个值', 'WATER_IONIZATION_TABLE.数据 含个数说明');
  has(x.规律, '随着温度的升高，水的离子积增大', 'WATER_IONIZATION_TABLE.规律');
  has(x.caveat, '温度行标签', 'WATER_IONIZATION_TABLE.caveat 记温度标签丢失');
  has(x.caveat, '只记录数值序列', 'WATER_IONIZATION_TABLE.caveat 记不还原');
}
{
  const x = M.ACID_BASE_PH;
  obj(x, 'ACID_BASE_PH 是对象');
  eq(keysOf(x), '对象,适用范围,思考与讨论,乘积恒定,判据,意义,pH定义,算例,pH判据,适用条件,测量,caveat', 'ACID_BASE_PH 键序列');
  has(x.对象, '溶液的酸碱性与 pH', 'ACID_BASE_PH.对象');
  has(x.适用范围, '不仅适用于纯水', 'ACID_BASE_PH.适用范围 含不仅纯水');
  has(x.适用范围, '稀的电解质溶液', 'ACID_BASE_PH.适用范围 含稀溶液');
  has(x.思考与讨论, '酸性溶液中是否存在 OH-', 'ACID_BASE_PH.思考与讨论 含设问一');
  has(x.思考与讨论, '向纯水中加入少量盐酸', 'ACID_BASE_PH.思考与讨论 含加盐酸');
  has(x.乘积恒定, '总是 1×10-14', 'ACID_BASE_PH.乘积恒定 含数值');
  has(x.判据, '酸性溶液', 'ACID_BASE_PH.判据 含酸性');
  has(x.判据, 'c(H+)>1×10-7 mol/L', 'ACID_BASE_PH.判据 含酸性界限');
  has(x.判据, 'c(H+)=c(OH-)=1×10-7 mol/L', 'ACID_BASE_PH.判据 含中性条件');
  has(x.判据, 'c(H+)<1×10-7 mol/L', 'ACID_BASE_PH.判据 含碱性界限');
  has(x.意义, '用 c(H+) 和 c(OH-) 都可以表示溶液酸碱性的强弱', 'ACID_BASE_PH.意义');
  has(x.pH定义, 'pH=-lg c(H+)', 'ACID_BASE_PH.pH定义');
  has(x.算例, 'pH=-lg 10-7=7', 'ACID_BASE_PH.算例 含中性');
  has(x.算例, 'pH=-lg 10-5=5', 'ACID_BASE_PH.算例 含酸性');
  has(x.算例, 'pH=-lg 10-9=9', 'ACID_BASE_PH.算例 含碱性');
  has(x.pH判据, '中性溶液的 pH=7', 'ACID_BASE_PH.pH判据 含中性');
  has(x.pH判据, '酸性溶液的 pH<7', 'ACID_BASE_PH.pH判据 含酸性');
  has(x.pH判据, '碱性溶液的 pH>7', 'ACID_BASE_PH.pH判据 含碱性');
  has(x.适用条件, '<1 mol/L', 'ACID_BASE_PH.适用条件 含浓度界限');
  has(x.测量, 'pH 试纸', 'ACID_BASE_PH.测量 含试纸');
  has(x.测量, 'pH 计', 'ACID_BASE_PH.测量 含 pH 计');
  has(x.caveat, '数据全缺', 'ACID_BASE_PH.caveat 记表格缺数据');
}
{
  const x = M.PH_PAPER;
  obj(x, 'PH_PAPER 是对象');
  eq(keysOf(x), '对象,试纸原理,种类,广泛试纸,精密试纸,专用试纸,pH计,图注,caveat', 'PH_PAPER 键序列');
  has(x.对象, 'pH 试纸和 pH 计', 'PH_PAPER.对象');
  has(x.试纸原理, '多种酸碱指示剂的混合溶液浸透', 'PH_PAPER.试纸原理 含制作方法');
  has(x.试纸原理, '迅速测定溶液的 pH', 'PH_PAPER.试纸原理 含用途');
  has(x.种类, '广泛 pH 试纸', 'PH_PAPER.种类 含广泛试纸');
  has(x.种类, '精密 pH 试纸', 'PH_PAPER.种类 含精密试纸');
  has(x.广泛试纸, '1~14', 'PH_PAPER.广泛试纸 含范围');
  has(x.广泛试纸, '0~10', 'PH_PAPER.广泛试纸 含另一范围');
  has(x.广泛试纸, '识别的 pH 差约为 1', 'PH_PAPER.广泛试纸 含识别差');
  has(x.精密试纸, '0.2 或 0.3 的 pH 差', 'PH_PAPER.精密试纸 含精度');
  has(x.专用试纸, '酸性、中性或碱性溶液', 'PH_PAPER.专用试纸 含分类');
  has(x.pH计, '酸度计', 'PH_PAPER.pH计 含别名');
  has(x.pH计, '量程为 0~14', 'PH_PAPER.pH计 含量程');
  has(x.图注, '图 3-7', 'PH_PAPER.图注 含图 3-7');
  has(x.图注, '图 3-8', 'PH_PAPER.图注 含图 3-8');
}
{
  const x = M.PH_APPLICATION;
  obj(x, 'PH_APPLICATION 是对象');
  eq(keysOf(x), '对象,总述,人体,护发,废水,农业,科研工业,图注,caveat', 'PH_APPLICATION 键序列');
  has(x.对象, 'pH 的应用', 'PH_APPLICATION.对象');
  has(x.总述, '工农业生产和科学实验', 'PH_APPLICATION.总述 含领域');
  has(x.总述, '医疗保健', 'PH_APPLICATION.总述 含医疗');
  has(x.人体, '血液的 pH 是诊断疾病的一个重要参数', 'PH_APPLICATION.人体 含血液 pH');
  has(x.护发, '护发素', 'PH_APPLICATION.护发 含护发素');
  has(x.废水, '投加碱性废渣', 'PH_APPLICATION.废水 含酸性废水处理');
  has(x.废水, '烟道气中和', 'PH_APPLICATION.废水 含碱性废水处理');
  has(x.废水, 'pH 自动测定仪', 'PH_APPLICATION.废水 含自动测定');
  has(x.农业, '土壤的 pH 影响植物对不同形态养分的吸收', 'PH_APPLICATION.农业 含养分');
  has(x.农业, '表 3-2', 'PH_APPLICATION.农业 含表号');
  has(x.科研工业, '酸碱中和滴定', 'PH_APPLICATION.科研工业 含滴定');
  has(x.图注, '图 3-9', 'PH_APPLICATION.图注 含图号');
  has(x.caveat, 'Ca֗Mg', 'PH_APPLICATION.caveat 记乱码原文');
}
{
  const x = M.SOIL_PH_TABLE;
  obj(x, 'SOIL_PH_TABLE 是对象');
  eq(keysOf(x), '对象,数据,caveat', 'SOIL_PH_TABLE 键序列');
  has(x.对象, '表 3-2', 'SOIL_PH_TABLE.对象 含表号');
  has(x.对象, '最适宜生长的土壤的 pH 范围', 'SOIL_PH_TABLE.对象 含表名');
  has(x.数据, '6~7', 'SOIL_PH_TABLE.数据 含首值');
  has(x.数据, '6.3~7.5', 'SOIL_PH_TABLE.数据 含第三值');
  has(x.数据, '4.8~5.5', 'SOIL_PH_TABLE.数据 含偏酸值');
  has(x.数据, '共 16 个 pH 范围', 'SOIL_PH_TABLE.数据 含个数');
  has(x.caveat, '作物名一列全部丢失', 'SOIL_PH_TABLE.caveat 记作物名丢失');
  has(x.caveat, '不可还原', 'SOIL_PH_TABLE.caveat 记不还原');
}
{
  const x = M.BLOOD_BUFFER;
  obj(x, 'BLOOD_BUFFER 是对象');
  eq(keysOf(x), '对象,正常范围,失衡,缓冲平衡,缓冲原理,缓冲条件,意义,caveat', 'BLOOD_BUFFER 键序列');
  has(x.对象, '血液的酸碱平衡', 'BLOOD_BUFFER.对象');
  has(x.正常范围, '7.35~7.45', 'BLOOD_BUFFER.正常范围 含范围');
  has(x.失衡, '7.2 以下会引起酸中毒', 'BLOOD_BUFFER.失衡 含酸中毒');
  has(x.失衡, '7.5 以上会引起碱中毒', 'BLOOD_BUFFER.失衡 含碱中毒');
  has(x.失衡, '6.8 以下或升到 7.8 以上', 'BLOOD_BUFFER.失衡 含危险界限');
  has(x.缓冲平衡, 'H2CO3/HCO3-', 'BLOOD_BUFFER.缓冲平衡 含缓冲对');
  has(x.缓冲原理, '增加少量强酸时', 'BLOOD_BUFFER.缓冲原理 含加强酸');
  has(x.缓冲原理, '增加少量强碱时', 'BLOOD_BUFFER.缓冲原理 含加强碱');
  has(x.缓冲条件, '浓度较大且可以调节', 'BLOOD_BUFFER.缓冲条件');
  has(x.意义, '发挥着重要作用', 'BLOOD_BUFFER.意义');
  has(x.caveat, '双栏排版', 'BLOOD_BUFFER.caveat 记双栏交错');
}
{
  const x = M.NEUTRALIZATION_TITRATION;
  obj(x, 'NEUTRALIZATION_TITRATION 是对象');
  eq(keysOf(x), '对象,定义,英文,仪器,操作,pH变化,终点判断,应用,图注,caveat', 'NEUTRALIZATION_TITRATION 键序列');
  has(x.对象, '酸碱中和滴定', 'NEUTRALIZATION_TITRATION.对象');
  has(x.定义, '用已知浓度的酸（或碱）来测定未知浓度的碱（或酸）', 'NEUTRALIZATION_TITRATION.定义');
  has(x.英文, 'neutralization titration', 'NEUTRALIZATION_TITRATION.英文');
  has(x.仪器, '图 3-10', 'NEUTRALIZATION_TITRATION.仪器 含图号');
  has(x.操作, '滴定管中装有已知物质的量浓度的酸', 'NEUTRALIZATION_TITRATION.操作 含滴定管');
  has(x.操作, '锥形瓶中盛放一定量未知浓度', 'NEUTRALIZATION_TITRATION.操作 含锥形瓶');
  has(x.操作, '酚酞或甲基橙', 'NEUTRALIZATION_TITRATION.操作 含指示剂');
  has(x.pH变化, 'pH 突变', 'NEUTRALIZATION_TITRATION.pH变化 含突变');
  has(x.pH变化, '图 3-11', 'NEUTRALIZATION_TITRATION.pH变化 含图号');
  has(x.终点判断, '指示剂明显的颜色变化表示反应已完全', 'NEUTRALIZATION_TITRATION.终点判断 含判据');
  has(x.应用, '操作简便、快速', 'NEUTRALIZATION_TITRATION.应用 含优点');
  has(x.应用, '具有足够的准确度', 'NEUTRALIZATION_TITRATION.应用 含准确度');
  has(x.图注, '图 3-10', 'NEUTRALIZATION_TITRATION.图注 含图 3-10');
  has(x.caveat, '坐标轴标注打散', 'NEUTRALIZATION_TITRATION.caveat 记坐标轴打散');
}
{
  const x = M.INDICATOR_RANGE;
  obj(x, 'INDICATOR_RANGE 是对象');
  eq(keysOf(x), '对象,原理,石蕊例,变色范围,图注,caveat', 'INDICATOR_RANGE 键序列');
  has(x.对象, '酸碱指示剂的变色范围', 'INDICATOR_RANGE.对象');
  has(x.原理, '有机弱酸或弱碱', 'INDICATOR_RANGE.原理 含弱酸弱碱');
  has(x.原理, '分子与电离出的离子呈现不同的颜色', 'INDICATOR_RANGE.原理 含颜色来源');
  has(x.石蕊例, 'HIn ⇌ H+ + In-', 'INDICATOR_RANGE.石蕊例 含电离式');
  has(x.变色范围, '由实验测出的', 'INDICATOR_RANGE.变色范围 含来源');
  has(x.变色范围, '图 3-12', 'INDICATOR_RANGE.变色范围 含图号');
  has(x.图注, '图 3-12', 'INDICATOR_RANGE.图注 含图号');
  has(x.caveat, '双栏排版', 'INDICATOR_RANGE.caveat 记双栏交错');
  has(x.caveat, '不可还原', 'INDICATOR_RANGE.caveat 记对应关系不可还原');
}
{
  const x = M.EXAMPLE_TITRATION;
  obj(x, 'EXAMPLE_TITRATION 是对象');
  eq(keysOf(x), '对象,题干,数据,关系式,计算,平均,答,caveat', 'EXAMPLE_TITRATION 键序列');
  has(x.对象, '例题', 'EXAMPLE_TITRATION.对象 含例题');
  has(x.题干, '0.103 2 mol/L HCl', 'EXAMPLE_TITRATION.题干 含盐酸浓度');
  has(x.题干, '重复三次', 'EXAMPLE_TITRATION.题干 含三次');
  has(x.数据, '27.84、27.83、27.85', 'EXAMPLE_TITRATION.数据 含盐酸体积');
  has(x.数据, '25.00', 'EXAMPLE_TITRATION.数据 含 NaOH 体积');
  has(x.关系式, 'c(HCl)·V[HCl(aq)] = c(NaOH)·V[NaOH(aq)]', 'EXAMPLE_TITRATION.关系式');
  has(x.计算, '0.114 9 mol/L', 'EXAMPLE_TITRATION.计算 含 c1');
  has(x.计算, '0.115 0 mol/L', 'EXAMPLE_TITRATION.计算 含 c3');
  has(x.平均, '0.114 9 mol/L', 'EXAMPLE_TITRATION.平均 含平均值');
  has(x.答, '0.114 9 mol/L', 'EXAMPLE_TITRATION.答 含答案');
  has(x.caveat, '单列数字流', 'EXAMPLE_TITRATION.caveat 记表格拆散');
}
{
  const x = M.QUAL_QUANT_ANALYSIS;
  obj(x, 'QUAL_QUANT_ANALYSIS 是对象');
  eq(keysOf(x), '对象,定性分析,定量分析,按方法分,按取样分,误差处理,caveat', 'QUAL_QUANT_ANALYSIS 键序列');
  has(x.对象, '定性分析与定量分析', 'QUAL_QUANT_ANALYSIS.对象');
  has(x.定性分析, '确定物质的成分', 'QUAL_QUANT_ANALYSIS.定性分析 含定义');
  has(x.定性分析, '焰色试验', 'QUAL_QUANT_ANALYSIS.定性分析 含初步试验');
  has(x.定量分析, '测定物质中元素、离子、官能团等各成分的含量', 'QUAL_QUANT_ANALYSIS.定量分析 含定义');
  has(x.定量分析, '酸碱中和滴定就是一种重要的定量分析', 'QUAL_QUANT_ANALYSIS.定量分析 含滴定');
  has(x.按方法分, '化学分析法', 'QUAL_QUANT_ANALYSIS.按方法分 含化学法');
  has(x.按方法分, '仪器分析法', 'QUAL_QUANT_ANALYSIS.按方法分 含仪器法');
  has(x.按取样分, '常量分析', 'QUAL_QUANT_ANALYSIS.按取样分 含常量');
  has(x.按取样分, '超微量分析', 'QUAL_QUANT_ANALYSIS.按取样分 含超微量');
  has(x.误差处理, '实验误差是客观存在的', 'QUAL_QUANT_ANALYSIS.误差处理 含误差存在');
  has(x.误差处理, '计算它们的平均值', 'QUAL_QUANT_ANALYSIS.误差处理 含平均');
}
{
  const x = M.SECTION2_EXERCISES;
  obj(x, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  has(x.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
  arr(x.items, 'SECTION2_EXERCISES.items 是非空数组');
  eq(x.items.length, 7, 'SECTION2_EXERCISES.items 题数');
  has(x.items[0], '在氨水中存在的粒子', 'SECTION2_EXERCISES 第1题 含氨水粒子');
  has(x.items[0], '在氯水中存在的粒子', 'SECTION2_EXERCISES 第1题 含氯水粒子');
  has(x.items[1], '0.1 mol/L H2SO4 溶液', 'SECTION2_EXERCISES 第2题 含硫酸');
  has(x.items[1], 'c(H+) 由小到大的排列顺序', 'SECTION2_EXERCISES 第2题 含排序');
  has(x.items[2], '某种酱油的 pH=5', 'SECTION2_EXERCISES 第3题 含酱油');
  has(x.items[2], '柠檬水的 pH=3', 'SECTION2_EXERCISES 第3题 含柠檬水');
  has(x.items[3], '体积相同、pH 相同的 HCl 溶液和 CH3COOH 溶液', 'SECTION2_EXERCISES 第4题 含对比');
  has(x.items[4], '48 mL 0.1 mol/L HNO3', 'SECTION2_EXERCISES 第5题 含硝酸');
  has(x.items[4], '12 mL 0.4 mol/L KOH', 'SECTION2_EXERCISES 第5题 含氢氧化钾');
  has(x.items[5], '「84」消毒液', 'SECTION2_EXERCISES 第6题 含消毒液');
  has(x.items[6], '加入氨水的体积 /mL', 'SECTION2_EXERCISES 第7题 含表头');
  has(x.items[6], '绘制曲线图', 'SECTION2_EXERCISES 第7题 含作图');
  has(x.caveat, '上标全丢', 'SECTION2_EXERCISES.caveat 记上标丢失');
  has(x.caveat, 'C、D 缺失', 'SECTION2_EXERCISES.caveat 记选项缺失');
}

/* ===== 4. 水解层 · 第三节 盐类的水解 ===== */
{
  const x = M.SALT_HYDROLYSIS_INTRO;
  obj(x, 'SALT_HYDROLYSIS_INTRO 是对象');
  eq(keysOf(x), '对象,引入,提出问题,实验探究,盐样,记录表,结果和讨论,结论,图注,caveat', 'SALT_HYDROLYSIS_INTRO 键序列');
  has(x.对象, '盐溶液的酸碱性探究', 'SALT_HYDROLYSIS_INTRO.对象');
  has(x.引入, 'Na2CO3 是日常生活中常用的盐', 'SALT_HYDROLYSIS_INTRO.引入 含碳酸钠');
  has(x.引入, '俗称纯碱', 'SALT_HYDROLYSIS_INTRO.引入 含俗称');
  has(x.引入, '油污的清洗', 'SALT_HYDROLYSIS_INTRO.引入 含清洗油污');
  has(x.提出问题, '盐溶液的酸碱性如何', 'SALT_HYDROLYSIS_INTRO.提出问题 含酸碱性');
  has(x.提出问题, '与盐的类型之间有什么关系', 'SALT_HYDROLYSIS_INTRO.提出问题 含类型关系');
  has(x.实验探究, '选择合适的方法测试', 'SALT_HYDROLYSIS_INTRO.实验探究 含测 pH');
  has(x.实验探究, '强酸强碱盐、强酸弱碱盐、强碱弱酸盐', 'SALT_HYDROLYSIS_INTRO.实验探究 含三类盐');
  has(x.盐样, 'NaCl、Na2CO3、NH4Cl、KNO3、CH3COONa、(NH4)2SO4', 'SALT_HYDROLYSIS_INTRO.盐样 含六种盐');
  has(x.记录表, '盐溶液的酸碱性', 'SALT_HYDROLYSIS_INTRO.记录表 含行标签一');
  has(x.记录表, '盐的类型', 'SALT_HYDROLYSIS_INTRO.记录表 含行标签二');
  has(x.记录表, '全缺', 'SALT_HYDROLYSIS_INTRO.记录表 记数据缺失');
  has(x.结果和讨论, '归纳盐溶液的酸碱性与盐的类型之间的关系', 'SALT_HYDROLYSIS_INTRO.结果和讨论');
  has(x.结论, '强酸强碱盐的溶液呈中性', 'SALT_HYDROLYSIS_INTRO.结论 含中性');
  has(x.结论, '强酸弱碱盐的溶液呈酸性', 'SALT_HYDROLYSIS_INTRO.结论 含酸性');
  has(x.结论, '强碱弱酸盐的溶液呈碱性', 'SALT_HYDROLYSIS_INTRO.结论 含碱性');
  has(x.结论, '常被当作「碱」使用', 'SALT_HYDROLYSIS_INTRO.结论 含纯碱用途');
  has(x.图注, '图 3-13', 'SALT_HYDROLYSIS_INTRO.图注 含图号');
  has(x.caveat, '数据全缺', 'SALT_HYDROLYSIS_INTRO.caveat 记记录表缺数据');
}
{
  const x = M.HYDROLYSIS_CAUSE;
  obj(x, 'HYDROLYSIS_CAUSE 是对象');
  eq(keysOf(x), '对象,判据,思考与讨论,讨论表,结论,NH4Cl分析,总反应,离子方程式,仿照任务,定义,英文,caveat', 'HYDROLYSIS_CAUSE 键序列');
  has(x.对象, '盐溶液呈现不同酸碱性的原因', 'HYDROLYSIS_CAUSE.对象');
  has(x.判据, 'c(H+) 和 c(OH-) 的相对大小', 'HYDROLYSIS_CAUSE.判据');
  has(x.思考与讨论, '三类不同的盐溶液', 'HYDROLYSIS_CAUSE.思考与讨论 含三类盐');
  has(x.思考与讨论, '离子间的相互作用', 'HYDROLYSIS_CAUSE.思考与讨论 含相互作用');
  has(x.讨论表, '溶液中存在的离子', 'HYDROLYSIS_CAUSE.讨论表 含行标签一');
  has(x.讨论表, '离子间能否相互作用生成弱电解质', 'HYDROLYSIS_CAUSE.讨论表 含行标签二');
  has(x.讨论表, 'c(H+) 和 c(OH-) 的相对大小', 'HYDROLYSIS_CAUSE.讨论表 含行标签三');
  has(x.结论, '能否结合生成弱电解质有关', 'HYDROLYSIS_CAUSE.结论 含判据');
  has(x.NH4Cl分析, '属于强酸弱碱盐', 'HYDROLYSIS_CAUSE.NH4Cl分析 含盐类型');
  has(x.NH4Cl分析, 'NH3·H2O', 'HYDROLYSIS_CAUSE.NH4Cl分析 含弱碱');
  has(x.NH4Cl分析, '使水的电离平衡向右移动', 'HYDROLYSIS_CAUSE.NH4Cl分析 含平衡移动');
  has(x.NH4Cl分析, 'NH4Cl 溶液呈酸性', 'HYDROLYSIS_CAUSE.NH4Cl分析 含结论');
  has(x.总反应, 'NH4Cl + H2O ⇌ NH3·H2O + HCl', 'HYDROLYSIS_CAUSE.总反应');
  has(x.离子方程式, 'NH4+ + H2O ⇌ NH3·H2O + H+', 'HYDROLYSIS_CAUSE.离子方程式');
  has(x.仿照任务, '说明 CH3COONa 溶液呈碱性的原因', 'HYDROLYSIS_CAUSE.仿照任务');
  has(x.定义, '结合生成弱电解质的反应，叫做盐类的水解', 'HYDROLYSIS_CAUSE.定义 含定义句');
  has(x.英文, 'hydrolysis', 'HYDROLYSIS_CAUSE.英文');
  has(x.caveat, '数据全缺', 'HYDROLYSIS_CAUSE.caveat 记讨论表缺数据');
}
{
  const x = M.NA2CO3_HYDROLYSIS;
  obj(x, 'NA2CO3_HYDROLYSIS 是对象');
  eq(keysOf(x), '对象,前提,第一步,第二步,机理,程度,caveat', 'NA2CO3_HYDROLYSIS 键序列');
  has(x.对象, 'Na2CO3 的分步水解', 'NA2CO3_HYDROLYSIS.对象');
  has(x.前提, 'H2CO3 是二元酸', 'NA2CO3_HYDROLYSIS.前提 含二元酸');
  has(x.前提, '分两步进行的', 'NA2CO3_HYDROLYSIS.前提 含两步');
  has(x.第一步, 'CO32- + H2O ⇌ HCO3- + OH-', 'NA2CO3_HYDROLYSIS.第一步 含方程式');
  has(x.第二步, 'HCO3- + H2O ⇌ H2CO3 + OH-', 'NA2CO3_HYDROLYSIS.第二步 含方程式');
  has(x.机理, '促使水继续电离', 'NA2CO3_HYDROLYSIS.机理 含促进电离');
  has(x.机理, 'c(OH-) 增大', 'NA2CO3_HYDROLYSIS.机理 含 OH 增大');
  has(x.程度, '第二步水解的程度很小', 'NA2CO3_HYDROLYSIS.程度 含程度小');
  has(x.程度, '不会放出 CO2 气体', 'NA2CO3_HYDROLYSIS.程度 含无 CO2');
  has(x.caveat, '可逆号丢失', 'NA2CO3_HYDROLYSIS.caveat 记可逆号');
}
{
  const x = M.HYDROLYSIS_SUMMARY;
  obj(x, 'HYDROLYSIS_SUMMARY 是对象');
  eq(keysOf(x), '对象,强酸弱碱盐,强碱弱酸盐,强酸强碱盐,弱酸弱碱盐,caveat', 'HYDROLYSIS_SUMMARY 键序列');
  has(x.对象, '三类盐的水解与酸碱性总结', 'HYDROLYSIS_SUMMARY.对象');
  has(x.强酸弱碱盐, '阳离子与溶液中的 OH- 结合生成弱碱', 'HYDROLYSIS_SUMMARY.强酸弱碱盐 含结合对象');
  has(x.强酸弱碱盐, '溶液呈酸性', 'HYDROLYSIS_SUMMARY.强酸弱碱盐 含酸碱性');
  has(x.强碱弱酸盐, '阴离子与溶液中的 H+ 结合生成弱酸', 'HYDROLYSIS_SUMMARY.强碱弱酸盐 含结合对象');
  has(x.强碱弱酸盐, '溶液呈碱性', 'HYDROLYSIS_SUMMARY.强碱弱酸盐 含酸碱性');
  has(x.强酸强碱盐, '强酸强碱盐不发生水解', 'HYDROLYSIS_SUMMARY.强酸强碱盐 含不水解');
  has(x.强酸强碱盐, '溶液呈中性', 'HYDROLYSIS_SUMMARY.强酸强碱盐 含中性');
  has(x.弱酸弱碱盐, '水解比较复杂', 'HYDROLYSIS_SUMMARY.弱酸弱碱盐 含复杂');
  has(x.弱酸弱碱盐, '这里就不介绍了', 'HYDROLYSIS_SUMMARY.弱酸弱碱盐 含不介绍');
  has(x.caveat, '逐字打散', 'HYDROLYSIS_SUMMARY.caveat 记空格打散');
}
{
  const x = M.CHARGE_MASS_CONSERVATION;
  obj(x, 'CHARGE_MASS_CONSERVATION 是对象');
  eq(keysOf(x), '对象,电荷守恒,电荷例,元素守恒,元素例,用途,caveat', 'CHARGE_MASS_CONSERVATION 键序列');
  has(x.对象, '电荷守恒与元素守恒', 'CHARGE_MASS_CONSERVATION.对象');
  has(x.电荷守恒, '阳离子所带的电荷总数与阴离子所带的电荷总数相等', 'CHARGE_MASS_CONSERVATION.电荷守恒 含定义');
  has(x.电荷守恒, '溶液呈电中性', 'CHARGE_MASS_CONSERVATION.电荷守恒 含电中性');
  has(x.电荷例, 'c(Na+)+c(H+)=c(OH-)+c(HCO3-)+2c(CO32-)', 'CHARGE_MASS_CONSERVATION.电荷例 含守恒式');
  has(x.元素守恒, '离子所含的某种元素在变化前后是守恒的', 'CHARGE_MASS_CONSERVATION.元素守恒 含定义');
  has(x.元素例, 'c(CO32-)+c(HCO3-)+c(H2CO3)=0.1 mol/L', 'CHARGE_MASS_CONSERVATION.元素例 含守恒式');
  has(x.用途, '计算和比较电解质溶液中各种离子浓度大小', 'CHARGE_MASS_CONSERVATION.用途');
  has(x.caveat, '上标写作', 'CHARGE_MASS_CONSERVATION.caveat 记上标');
}
{
  const x = M.HYDROLYSIS_FACTORS;
  obj(x, 'HYDROLYSIS_FACTORS 是对象');
  eq(keysOf(x), '对象,两方面,盐的性质,弱酸强弱,弱碱强弱,可逆性,实验题目,提出问题,补充信息,实验用品,设计要求,设计表,结果和讨论,温度结论,稀释结论,酸碱结论,总述,caveat', 'HYDROLYSIS_FACTORS 键序列');
  has(x.对象, '影响盐类水解的主要因素', 'HYDROLYSIS_FACTORS.对象');
  has(x.两方面, '一是反应物的性质', 'HYDROLYSIS_FACTORS.两方面 含性质');
  has(x.两方面, '二是反应条件', 'HYDROLYSIS_FACTORS.两方面 含条件');
  has(x.盐的性质, '主要是由盐的性质所决定的', 'HYDROLYSIS_FACTORS.盐的性质');
  has(x.弱酸强弱, '弱酸酸性越弱', 'HYDROLYSIS_FACTORS.弱酸强弱 含酸性弱');
  has(x.弱酸强弱, '水解程度越大', 'HYDROLYSIS_FACTORS.弱酸强弱 含结论');
  has(x.弱碱强弱, '弱碱碱性越弱', 'HYDROLYSIS_FACTORS.弱碱强弱 含碱性弱');
  has(x.可逆性, '盐类的水解是可逆反应', 'HYDROLYSIS_FACTORS.可逆性');
  has(x.实验题目, 'FeCl3 水解平衡的影响', 'HYDROLYSIS_FACTORS.实验题目 含 FeCl3');
  has(x.提出问题, '写出 FeCl3 发生水解的离子方程式', 'HYDROLYSIS_FACTORS.提出问题 含写方程式');
  has(x.补充信息, 'Fe(OH)3 是一种弱碱', 'HYDROLYSIS_FACTORS.补充信息 含弱碱');
  has(x.实验用品, 'pH 计', 'HYDROLYSIS_FACTORS.实验用品 含 pH 计');
  has(x.实验用品, '0.01 mol/L FeCl3 溶液', 'HYDROLYSIS_FACTORS.实验用品 含浓度');
  has(x.设计要求, '应用平衡移动原理对实验现象进行解释', 'HYDROLYSIS_FACTORS.设计要求');
  has(x.设计表, '反应物的浓度', 'HYDROLYSIS_FACTORS.设计表 含行标签一');
  has(x.设计表, '生成物的浓度', 'HYDROLYSIS_FACTORS.设计表 含行标签二');
  has(x.结果和讨论, '温度、浓度对 FeCl3 水解平衡的影响', 'HYDROLYSIS_FACTORS.结果和讨论');
  has(x.温度结论, '盐类的水解是吸热反应', 'HYDROLYSIS_FACTORS.温度结论 含吸热');
  has(x.温度结论, '加热可促使平衡向水解反应的方向移动', 'HYDROLYSIS_FACTORS.温度结论 含加热促进');
  has(x.稀释结论, '加水稀释可促使平衡向水解反应的方向移动', 'HYDROLYSIS_FACTORS.稀释结论');
  has(x.酸碱结论, '加入适量酸或碱', 'HYDROLYSIS_FACTORS.酸碱结论 含加酸碱');
  has(x.总述, '温度、浓度等反应条件的改变都会引起水解平衡的移动', 'HYDROLYSIS_FACTORS.总述');
  has(x.caveat, '方案与现象数据全缺', 'HYDROLYSIS_FACTORS.caveat 记设计表缺数据');
}
{
  const x = M.HYDROLYSIS_APPLICATION;
  obj(x, 'HYDROLYSIS_APPLICATION 是对象');
  eq(keysOf(x), '对象,总述,去油污,配制FeCl3,净水,制备TiO2,TiO2性质,caveat', 'HYDROLYSIS_APPLICATION 键序列');
  has(x.对象, '盐类水解的应用', 'HYDROLYSIS_APPLICATION.对象');
  has(x.总述, '人们常运用盐类水解的原理来解决实际问题', 'HYDROLYSIS_APPLICATION.总述');
  has(x.去油污, '用 Na2CO3 溶液清洗油污时', 'HYDROLYSIS_APPLICATION.去油污 含碳酸钠');
  has(x.去油污, '升温可以促进 Na2CO3 的水解', 'HYDROLYSIS_APPLICATION.去油污 含升温');
  has(x.去油污, 'c(OH-) 增大', 'HYDROLYSIS_APPLICATION.去油污 含 OH 增大');
  has(x.配制FeCl3, '溶于较浓的盐酸中', 'HYDROLYSIS_APPLICATION.配制FeCl3 含加盐酸');
  has(x.配制FeCl3, '抑制 FeCl3 的水解', 'HYDROLYSIS_APPLICATION.配制FeCl3 含抑制');
  has(x.净水, '铝盐、铁盐作净水剂', 'HYDROLYSIS_APPLICATION.净水 含净水剂');
  has(x.净水, 'Al(OH)3 胶体', 'HYDROLYSIS_APPLICATION.净水 含铝胶体');
  has(x.净水, 'Fe(OH)3 胶体', 'HYDROLYSIS_APPLICATION.净水 含铁胶体');
  has(x.制备TiO2, 'TiCl4 + (x+2)H2O = TiO2·xH2O↓ + 4HCl', 'HYDROLYSIS_APPLICATION.制备TiO2 含方程式');
  has(x.制备TiO2, '促使水解趋于完全', 'HYDROLYSIS_APPLICATION.制备TiO2 含促完全');
  has(x.制备TiO2, 'SnO2', 'HYDROLYSIS_APPLICATION.制备TiO2 含类似方法');
  has(x.TiO2性质, '白色颜料', 'HYDROLYSIS_APPLICATION.TiO2性质 含颜料');
  has(x.TiO2性质, '涂料、橡胶和造纸', 'HYDROLYSIS_APPLICATION.TiO2性质 含工业');
  has(x.caveat, '加号与等号丢失', 'HYDROLYSIS_APPLICATION.caveat 记符号丢失');
}
{
  const x = M.HYDROLYSIS_CONSTANT;
  obj(x, 'HYDROLYSIS_CONSTANT 是对象');
  eq(keysOf(x), '对象,符号,水解方程式,Kh定义,中间关系,强碱弱酸盐,强酸弱碱盐,结论,caveat', 'HYDROLYSIS_CONSTANT 键序列');
  has(x.对象, '盐的水解常数', 'HYDROLYSIS_CONSTANT.对象');
  has(x.符号, 'HA 表示酸', 'HYDROLYSIS_CONSTANT.符号 含酸符号');
  has(x.符号, 'MOH 表示碱', 'HYDROLYSIS_CONSTANT.符号 含碱符号');
  has(x.水解方程式, 'A- + H2O ⇌ HA + OH-', 'HYDROLYSIS_CONSTANT.水解方程式');
  has(x.Kh定义, 'Kh = c(HA)·c(OH-) / c(A-)', 'HYDROLYSIS_CONSTANT.Kh定义 含表达式');
  has(x.Kh定义, 'Kh 称为盐的水解常数', 'HYDROLYSIS_CONSTANT.Kh定义 含命名');
  has(x.中间关系, 'c(HA) = c(H+)·c(A-) / Ka', 'HYDROLYSIS_CONSTANT.中间关系');
  has(x.强碱弱酸盐, 'Kh = Kw/Ka', 'HYDROLYSIS_CONSTANT.强碱弱酸盐');
  has(x.强酸弱碱盐, 'Kh = Kw/Kb', 'HYDROLYSIS_CONSTANT.强酸弱碱盐');
  has(x.结论, '电离常数越小', 'HYDROLYSIS_CONSTANT.结论 含常数小');
  has(x.结论, '水解程度越大', 'HYDROLYSIS_CONSTANT.结论 含程度大');
  has(x.caveat, '双栏排版', 'HYDROLYSIS_CONSTANT.caveat 记双栏交错');
  has(x.caveat, '分式横线全部丢失', 'HYDROLYSIS_CONSTANT.caveat 记分式丢失');
}
{
  const x = M.SECTION3_EXERCISES;
  obj(x, 'SECTION3_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
  has(x.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
  arr(x.items, 'SECTION3_EXERCISES.items 是非空数组');
  eq(x.items.length, 10, 'SECTION3_EXERCISES.items 题数');
  has(x.items[0], '明矾', 'SECTION3_EXERCISES 第1题 含明矾');
  has(x.items[0], 'KAl(SO4)2·12H2O', 'SECTION3_EXERCISES 第1题 含化学式');
  has(x.items[1], '配制 Na2S 溶液', 'SECTION3_EXERCISES 第2题 含 Na2S');
  has(x.items[2], '草木灰与铵态氮肥不能混合施用', 'SECTION3_EXERCISES 第3题 含草木灰');
  has(x.items[3], '0.1 mol/L CH3COONa 溶液的 pH=9', 'SECTION3_EXERCISES 第4题 含 pH');
  has(x.items[3], '由水电离出来的 c(OH-)', 'SECTION3_EXERCISES 第4题 含水电离');
  has(x.items[4], '所得溶液的 pH=7', 'SECTION3_EXERCISES 第5题 含 pH 7');
  has(x.items[5], '因盐的水解而呈酸性', 'SECTION3_EXERCISES 第6题 含设问');
  has(x.items[5], 'NH4Cl 溶液', 'SECTION3_EXERCISES 第6题 含选项');
  has(x.items[6], '强碱 MOH', 'SECTION3_EXERCISES 第7题 含强碱');
  has(x.items[6], '等体积、等物质的量浓度的弱酸 HA', 'SECTION3_EXERCISES 第7题 含弱酸');
  has(x.items[7], 'Na2CO3 溶液和 NaHCO3 溶液 pH 的相对大小', 'SECTION3_EXERCISES 第8题 含比较');
  has(x.items[8], 'Sb2O3', 'SECTION3_EXERCISES 第9题 含 Sb2O3');
  has(x.items[8], '加入少量氨水', 'SECTION3_EXERCISES 第9题 含加氨水');
  has(x.items[9], 'SOCl2', 'SECTION3_EXERCISES 第10题 含 SOCl2');
  has(x.items[9], '沸点为 77 ℃', 'SECTION3_EXERCISES 第10题 含沸点');
  has(x.items[9], '能使品红溶液褪色的 SO2', 'SECTION3_EXERCISES 第10题 含 SO2');
  has(x.caveat, '填空横线被吞', 'SECTION3_EXERCISES.caveat 记横线被吞');
  has(x.caveat, '负号与换行错位', 'SECTION3_EXERCISES.caveat 记负号错位');
}

/* ===== 5. 沉淀层 · 第四节 沉淀溶解平衡 ===== */
{
  const x = M.PRECIPITATION_INTRO;
  obj(x, 'PRECIPITATION_INTRO 是对象');
  eq(keysOf(x), '对象,引入,溶解度分类,思考与讨论,难溶定义,溶解度差别,caveat', 'PRECIPITATION_INTRO 键序列');
  has(x.对象, '难溶电解质的沉淀溶解平衡', 'PRECIPITATION_INTRO.对象');
  has(x.引入, 'AgNO3 溶液与 NaCl 溶液混合', 'PRECIPITATION_INTRO.引入 含反应物');
  has(x.引入, 'Ag+ + Cl- = AgCl↓', 'PRECIPITATION_INTRO.引入 含离子方程式');
  has(x.引入, '此时溶液中还有 Ag+ 和 Cl- 吗', 'PRECIPITATION_INTRO.引入 含设问');
  has(x.溶解度分类, '易溶物、可溶物、微溶物和难溶物', 'PRECIPITATION_INTRO.溶解度分类 含四类');
  has(x.溶解度分类, 'AgCl、BaSO4、Fe(OH)3', 'PRECIPITATION_INTRO.溶解度分类 含实例');
  has(x.思考与讨论, '是否完全不能溶解', 'PRECIPITATION_INTRO.思考与讨论 含设问一');
  has(x.思考与讨论, '是否还有 Ag+ 和 Cl-', 'PRECIPITATION_INTRO.思考与讨论 含设问二');
  has(x.难溶定义, '溶解度小于 0.01 g', 'PRECIPITATION_INTRO.难溶定义 含界限');
  has(x.难溶定义, '难溶电解质', 'PRECIPITATION_INTRO.难溶定义 含术语');
  has(x.难溶定义, 'Ag2S', 'PRECIPITATION_INTRO.难溶定义 含实例');
  has(x.溶解度差别, '不同的电解质在水中的溶解度差别很大', 'PRECIPITATION_INTRO.溶解度差别');
  has(x.caveat, 'AgNO3 一行只有化学式无溶解度数值', 'PRECIPITATION_INTRO.caveat 记缺值');
}
{
  const x = M.SOLUBILITY_TABLE;
  obj(x, 'SOLUBILITY_TABLE 是对象');
  eq(keysOf(x), '对象,数据,caveat', 'SOLUBILITY_TABLE 键序列');
  has(x.对象, '表 3-3', 'SOLUBILITY_TABLE.对象 含表号');
  has(x.对象, '几种电解质的溶解度（20 ℃）', 'SOLUBILITY_TABLE.对象 含表名');
  has(x.数据, 'AgCl 1.5×10-4', 'SOLUBILITY_TABLE.数据 含 AgCl');
  has(x.数据, 'AgNO3（数值缺失）', 'SOLUBILITY_TABLE.数据 记 AgNO3 缺值');
  has(x.数据, 'BaCl2 35.7', 'SOLUBILITY_TABLE.数据 含 BaCl2');
  has(x.数据, 'CaSO4 0.202', 'SOLUBILITY_TABLE.数据 含 CaSO4');
  has(x.数据, 'Fe(OH)3 3×10-9', 'SOLUBILITY_TABLE.数据 含 Fe(OH)3');
  has(x.数据, '单位 g', 'SOLUBILITY_TABLE.数据 含单位');
  has(x.caveat, '双栏排版', 'SOLUBILITY_TABLE.caveat 记双栏交错');
  has(x.caveat, 'AgNO3 一行只有化学式', 'SOLUBILITY_TABLE.caveat 记缺值');
}
{
  const x = M.DISSOLUTION_EQUILIBRIUM;
  obj(x, 'DISSOLUTION_EQUILIBRIUM 是对象');
  eq(keysOf(x), '对象,沉淀生成,两个过程,平衡,定义,完全判据,caveat', 'DISSOLUTION_EQUILIBRIUM 键序列');
  has(x.对象, '沉淀溶解平衡', 'DISSOLUTION_EQUILIBRIUM.对象');
  has(x.沉淀生成, 'AgCl 的溶解度为 1.5×10-4 g', 'DISSOLUTION_EQUILIBRIUM.沉淀生成 含溶解度');
  has(x.沉淀生成, 'Ag+(aq) + Cl-(aq) ⇌ AgCl(s)', 'DISSOLUTION_EQUILIBRIUM.沉淀生成 含方程式');
  has(x.两个过程, '这一过程就是溶解', 'DISSOLUTION_EQUILIBRIUM.两个过程 含溶解');
  has(x.两个过程, '这一过程就是沉淀', 'DISSOLUTION_EQUILIBRIUM.两个过程 含沉淀');
  has(x.平衡, '沉淀和溶解的速率相等', 'DISSOLUTION_EQUILIBRIUM.平衡 含速率相等');
  has(x.平衡, 'AgCl(s) ⇌ Ag+(aq) + Cl-(aq)', 'DISSOLUTION_EQUILIBRIUM.平衡 含平衡式');
  has(x.定义, '人们把这种平衡称为沉淀溶解平衡', 'DISSOLUTION_EQUILIBRIUM.定义');
  has(x.完全判据, '不能进行完全', 'DISSOLUTION_EQUILIBRIUM.完全判据 含不完全');
  has(x.完全判据, '1×10-5 mol/L', 'DISSOLUTION_EQUILIBRIUM.完全判据 含判据值');
  has(x.完全判据, '认为生成沉淀的反应就进行完全了', 'DISSOLUTION_EQUILIBRIUM.完全判据 含习惯说法');
  has(x.caveat, '可逆号丢失', 'DISSOLUTION_EQUILIBRIUM.caveat 记可逆号');
}
{
  const x = M.KSP;
  obj(x, 'KSP 是对象');
  eq(keysOf(x), '对象,定义,英文,表达式,排除项,影响因素,离子积,判据,caveat', 'KSP 键序列');
  has(x.对象, '溶度积常数 Ksp', 'KSP.对象 含 Ksp');
  has(x.对象, '离子积 Q', 'KSP.对象 含 Q');
  has(x.定义, '与电离平衡、水解平衡一样', 'KSP.定义 含类比');
  has(x.定义, '称为溶度积常数', 'KSP.定义 含命名');
  has(x.定义, '简称溶度积', 'KSP.定义 含简称');
  has(x.英文, 'solubility product', 'KSP.英文');
  has(x.表达式, 'Ksp=c(Ag+)·c(Cl-)', 'KSP.表达式 含 AgCl');
  has(x.表达式, 'Ksp=c2(Ag+)·c(S2-)', 'KSP.表达式 含 Ag2S');
  has(x.排除项, '固体纯物质一般不列入平衡常数', 'KSP.排除项');
  has(x.影响因素, '反映了难溶电解质在水中的溶解能力', 'KSP.影响因素 含意义');
  has(x.影响因素, '与难溶电解质的性质和温度有关', 'KSP.影响因素 含两因素');
  has(x.离子积, '任意时刻的 Q=c2(Ag+)·c(S2-)', 'KSP.离子积 含 Q 定义');
  has(x.判据, 'Q > Ksp，溶液中有沉淀析出', 'KSP.判据 含大于');
  has(x.判据, 'Q = Ksp，沉淀与溶解处于平衡状态', 'KSP.判据 含等于');
  has(x.判据, 'Q < Ksp，溶液中无沉淀析出', 'KSP.判据 含小于');
  has(x.caveat, 'solubility product', 'KSP.caveat 记英文插入');
}
{
  const x = M.PRECIPITATION_FORM;
  obj(x, 'PRECIPITATION_FORM 是对象');
  eq(keysOf(x), '对象,用途,例1,例2,思考与讨论,图注,caveat', 'PRECIPITATION_FORM 键序列');
  has(x.对象, '沉淀的生成', 'PRECIPITATION_FORM.对象');
  has(x.用途, '分离或除去某些离子的目的', 'PRECIPITATION_FORM.用途');
  has(x.用途, '废水处理', 'PRECIPITATION_FORM.用途 含废水');
  has(x.例1, '氯化铵中含杂质氯化铁', 'PRECIPITATION_FORM.例1 含原料');
  has(x.例1, '加入氨水调节 pH', 'PRECIPITATION_FORM.例1 含加氨水');
  has(x.例1, '生成 Fe(OH)3 沉淀而除去', 'PRECIPITATION_FORM.例1 含生成沉淀');
  has(x.例2, '以 Na2S 作沉淀剂', 'PRECIPITATION_FORM.例2 含沉淀剂');
  has(x.例2, 'CuS、HgS', 'PRECIPITATION_FORM.例2 含产物');
  has(x.思考与讨论, '加入钙盐还是钡盐', 'PRECIPITATION_FORM.思考与讨论 含选择');
  has(x.思考与讨论, '剩余离子的浓度能够尽量小', 'PRECIPITATION_FORM.思考与讨论 含浓度小');
  has(x.图注, '图 3-14', 'PRECIPITATION_FORM.图注 含图号');
}
{
  const x = M.PRECIPITATION_DISSOLVE;
  obj(x, 'PRECIPITATION_DISSOLVE 是对象');
  eq(keysOf(x), '对象,原理,CaCO3例,机理,可溶物,实验,实验思考,caveat', 'PRECIPITATION_DISSOLVE 键序列');
  has(x.对象, '沉淀的溶解', 'PRECIPITATION_DISSOLVE.对象');
  has(x.原理, '不断地移去平衡体系中的相应离子', 'PRECIPITATION_DISSOLVE.原理 含移去离子');
  has(x.原理, '使平衡向沉淀溶解的方向移动', 'PRECIPITATION_DISSOLVE.原理 含移动方向');
  has(x.CaCO3例, 'CaCO3(s) ⇌ CO32-(aq) + Ca2+(aq)', 'PRECIPITATION_DISSOLVE.CaCO3例 含溶解平衡');
  has(x.CaCO3例, 'H2CO3 ⇌ H2O + CO2↑', 'PRECIPITATION_DISSOLVE.CaCO3例 含产气');
  has(x.机理, 'CO2 气体的生成和逸出', 'PRECIPITATION_DISSOLVE.机理 含 CO2');
  has(x.机理, 'Q(CaCO3) < Ksp(CaCO3)', 'PRECIPITATION_DISSOLVE.机理 含 Q 判据');
  has(x.机理, 'CaCO3 就可以完全溶解', 'PRECIPITATION_DISSOLVE.机理 含完全溶解');
  has(x.可溶物, 'FeS', 'PRECIPITATION_DISSOLVE.可溶物 含 FeS');
  has(x.可溶物, 'Al(OH)3', 'PRECIPITATION_DISSOLVE.可溶物 含 Al(OH)3');
  has(x.可溶物, 'Mg(OH)2', 'PRECIPITATION_DISSOLVE.可溶物 含 Mg(OH)2');
  has(x.实验, '实验 3-3', 'PRECIPITATION_DISSOLVE.实验 含实验号');
  has(x.实验, 'Mg(OH)2 固体', 'PRECIPITATION_DISSOLVE.实验 含固体');
  has(x.实验思考, '写出实验 3-3 中有关反应的化学方程式', 'PRECIPITATION_DISSOLVE.实验思考 含写方程式');
  has(x.caveat, '双栏交错混排', 'PRECIPITATION_DISSOLVE.caveat 记双栏');
}
{
  const x = M.PRECIPITATION_CONVERT;
  obj(x, 'PRECIPITATION_CONVERT 是对象');
  eq(keysOf(x), '对象,实验3_4,实验3_4现象,实验3_5,实验3_5现象,例证,机理,离子方程式,实质,规律,应用,自然界,图注,caveat', 'PRECIPITATION_CONVERT 键序列');
  has(x.对象, '沉淀的转化', 'PRECIPITATION_CONVERT.对象');
  has(x.实验3_4, '2 mL 0.1 mol/L NaCl 溶液', 'PRECIPITATION_CONVERT.实验3_4 含 NaCl');
  has(x.实验3_4, '4 滴 0.1 mol/L KI 溶液', 'PRECIPITATION_CONVERT.实验3_4 含 KI');
  has(x.实验3_4, '8 滴 0.1 mol/L Na2S 溶液', 'PRECIPITATION_CONVERT.实验3_4 含 Na2S');
  has(x.实验3_4现象, 'AgCl 沉淀转化为 AgI 沉淀', 'PRECIPITATION_CONVERT.实验3_4现象 含第一步');
  has(x.实验3_4现象, 'AgI 沉淀又转化为 Ag2S 沉淀', 'PRECIPITATION_CONVERT.实验3_4现象 含第二步');
  has(x.实验3_5, '2 mL 0.1 mol/L MgCl2 溶液', 'PRECIPITATION_CONVERT.实验3_5 含 MgCl2');
  has(x.实验3_5, '2~4 滴 2 mol/L NaOH 溶液', 'PRECIPITATION_CONVERT.实验3_5 含 NaOH');
  has(x.实验3_5, '4 滴 0.1 mol/L FeCl3 溶液', 'PRECIPITATION_CONVERT.实验3_5 含 FeCl3');
  has(x.实验3_5现象, 'Mg(OH)2 沉淀转化为 Fe(OH)3 沉淀', 'PRECIPITATION_CONVERT.实验3_5现象');
  has(x.例证, 'Ksp=1.8×10-10', 'PRECIPITATION_CONVERT.例证 含 AgCl 的 Ksp');
  has(x.例证, 'Ksp=8.5×10-17', 'PRECIPITATION_CONVERT.例证 含 AgI 的 Ksp');
  has(x.例证, 'Ksp(AgI) 远小于 Ksp(AgCl)', 'PRECIPITATION_CONVERT.例证 含大小关系');
  has(x.机理, 'Q(AgI) > Ksp(AgI)', 'PRECIPITATION_CONVERT.机理 含 Q 判据');
  has(x.机理, '向溶解的方向移动', 'PRECIPITATION_CONVERT.机理 含移动方向');
  has(x.离子方程式, 'I-(aq) + AgCl(s) ⇌ AgI(s) + Cl-(aq)', 'PRECIPITATION_CONVERT.离子方程式');
  has(x.实质, '沉淀溶解平衡的移动', 'PRECIPITATION_CONVERT.实质');
  has(x.规律, '溶解度小的沉淀转化为溶解度更小的沉淀容易实现', 'PRECIPITATION_CONVERT.规律 含方向');
  has(x.规律, '溶解度差别越大，转化越容易', 'PRECIPITATION_CONVERT.规律 含难易');
  has(x.应用, '锅炉水垢', 'PRECIPITATION_CONVERT.应用 含锅炉');
  has(x.应用, 'Na2CO3 溶液处理', 'PRECIPITATION_CONVERT.应用 含碳酸钠');
  has(x.应用, 'Ksp 分别为 3.4×10-9、4.9×10-5', 'PRECIPITATION_CONVERT.应用 含两 Ksp');
  has(x.自然界, '闪锌矿（ZnS）和方铅矿（PbS）', 'PRECIPITATION_CONVERT.自然界 含矿物');
  has(x.自然界, '铜蓝（CuS）', 'PRECIPITATION_CONVERT.自然界 含产物');
  has(x.图注, '图 3-15', 'PRECIPITATION_CONVERT.图注 含图 3-15');
  has(x.图注, '图 3-16', 'PRECIPITATION_CONVERT.图注 含图 3-16');
  has(x.caveat, '标题与正文连排', 'PRECIPITATION_CONVERT.caveat 记标题连排');
}
{
  const x = M.FLUORIDE_ANTICARIES;
  obj(x, 'FLUORIDE_ANTICARIES 是对象');
  eq(keysOf(x), '对象,龋齿成因,溶解反应,后果,防龋措施,氟化物作用,转化反应,效果,抑菌,牙膏成分,注意,caveat', 'FLUORIDE_ANTICARIES 键序列');
  has(x.对象, '氟化物预防龋齿的化学原理', 'FLUORIDE_ANTICARIES.对象');
  has(x.龋齿成因, '牙齿的表面有一薄层釉质', 'FLUORIDE_ANTICARIES.龋齿成因 含釉质');
  has(x.龋齿成因, '羟基磷灰石', 'FLUORIDE_ANTICARIES.龋齿成因 含羟基磷灰石');
  has(x.龋齿成因, 'Ca5(PO4)3OH', 'FLUORIDE_ANTICARIES.龋齿成因 含化学式');
  has(x.龋齿成因, '乙酸、乳酸', 'FLUORIDE_ANTICARIES.龋齿成因 含有机酸');
  has(x.龋齿成因, '齿斑', 'FLUORIDE_ANTICARIES.龋齿成因 含齿斑');
  has(x.溶解反应, 'Ca5(PO4)3OH + 4H+ = 5Ca2+ + 3HPO42- + H2O', 'FLUORIDE_ANTICARIES.溶解反应');
  has(x.后果, '釉质层就会逐渐溶解', 'FLUORIDE_ANTICARIES.后果 含溶解');
  has(x.后果, '导致龋齿', 'FLUORIDE_ANTICARIES.后果 含龋齿');
  has(x.防龋措施, '坚持饭后刷牙', 'FLUORIDE_ANTICARIES.防龋措施');
  has(x.氟化物作用, '添加氟化物', 'FLUORIDE_ANTICARIES.氟化物作用 含添加');
  has(x.氟化物作用, '生成氟磷灰石', 'FLUORIDE_ANTICARIES.氟化物作用 含氟磷灰石');
  has(x.氟化物作用, 'Ca5(PO4)3F', 'FLUORIDE_ANTICARIES.氟化物作用 含化学式');
  has(x.转化反应, 'Ca5(PO4)3OH(s) + F-(aq) ⇌ Ca5(PO4)3F(s) + OH-(aq)', 'FLUORIDE_ANTICARIES.转化反应');
  has(x.效果, '氟磷灰石的溶解度比羟基磷灰石的小', 'FLUORIDE_ANTICARIES.效果 含溶解度');
  has(x.效果, '更能抵抗酸的侵蚀', 'FLUORIDE_ANTICARIES.效果 含耐酸');
  has(x.抑菌, '抑制口腔细菌产生酸', 'FLUORIDE_ANTICARIES.抑菌');
  has(x.牙膏成分, '一氟磷酸钠', 'FLUORIDE_ANTICARIES.牙膏成分 含一氟磷酸钠');
  has(x.牙膏成分, 'Na2PO3F', 'FLUORIDE_ANTICARIES.牙膏成分 含化学式');
  has(x.牙膏成分, '氟化锶', 'FLUORIDE_ANTICARIES.牙膏成分 含氟化锶');
  has(x.注意, '高氟地区的人群', 'FLUORIDE_ANTICARIES.注意 含高氟地区');
  has(x.注意, '6 岁以下的儿童', 'FLUORIDE_ANTICARIES.注意 含儿童');
  has(x.注意, '不宜使用含氟牙膏', 'FLUORIDE_ANTICARIES.注意 含禁忌');
  has(x.caveat, '双栏排版', 'FLUORIDE_ANTICARIES.caveat 记双栏交错');
}
{
  const x = M.WATER_TREATMENT_PROJECT;
  obj(x, 'WATER_TREATMENT_PROJECT 是对象');
  eq(keysOf(x), '对象,研究目的,研究任务,结果与讨论,caveat', 'WATER_TREATMENT_PROJECT 键序列');
  has(x.对象, '了解水处理过程中的化学原理', 'WATER_TREATMENT_PROJECT.对象');
  has(x.研究目的, '查阅资料或现场参观', 'WATER_TREATMENT_PROJECT.研究目的 含方式');
  has(x.研究目的, '安全用水的意识', 'WATER_TREATMENT_PROJECT.研究目的 含目的');
  has(x.研究任务, '水的硬度', 'WATER_TREATMENT_PROJECT.研究任务 含硬度');
  has(x.研究任务, '硬水软化', 'WATER_TREATMENT_PROJECT.研究任务 含软化');
  has(x.研究任务, '工业锅炉水垢', 'WATER_TREATMENT_PROJECT.研究任务 含水垢');
  has(x.研究任务, '污水处理中主要的化学方法', 'WATER_TREATMENT_PROJECT.研究任务 含污水处理');
  has(x.结果与讨论, '撰写研究报告', 'WATER_TREATMENT_PROJECT.结果与讨论');
}
{
  const x = M.SECTION4_EXERCISES;
  obj(x, 'SECTION4_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION4_EXERCISES 键序列');
  has(x.对象, '第四节 练习与应用', 'SECTION4_EXERCISES.对象');
  arr(x.items, 'SECTION4_EXERCISES.items 是非空数组');
  eq(x.items.length, 9, 'SECTION4_EXERCISES.items 题数');
  has(x.items[0], 'Mg(OH)2 在水中的沉淀溶解平衡', 'SECTION4_EXERCISES 第1题 含平衡');
  has(x.items[0], 'Ksp 可表示为', 'SECTION4_EXERCISES 第1题 含 Ksp');
  has(x.items[1], '沉淀的速率和溶解的速率相等', 'SECTION4_EXERCISES 第2题 含选项 A');
  has(x.items[1], '阴、阳离子的浓度相等', 'SECTION4_EXERCISES 第2题 含选项 D');
  has(x.items[2], '悬浊液 a', 'SECTION4_EXERCISES 第3题 含悬浊液');
  has(x.items[2], '沉淀变为黄色', 'SECTION4_EXERCISES 第3题 含变色');
  has(x.items[3], '滴入稀盐酸', 'SECTION4_EXERCISES 第4题 含加盐酸');
  has(x.items[3], 'm(AgCl)', 'SECTION4_EXERCISES 第4题 含质量行');
  has(x.items[4], '0.1 g BaSO4 沉淀', 'SECTION4_EXERCISES 第5题 含沉淀质量');
  has(x.items[4], '2.4×10-4 g', 'SECTION4_EXERCISES 第5题 含蒸馏水损失');
  has(x.items[4], '2.6×10-7 g', 'SECTION4_EXERCISES 第5题 含硫酸损失');
  has(x.items[5], '钡餐', 'SECTION4_EXERCISES 第6题 含钡餐');
  has(x.items[5], '能否用 BaCO3 代替 BaSO4', 'SECTION4_EXERCISES 第6题 含设问');
  has(x.items[6], 'Na2S 和 FeS', 'SECTION4_EXERCISES 第7题 含试剂');
  has(x.items[6], 'Hg2+', 'SECTION4_EXERCISES 第7题 含汞离子');
  has(x.items[7], '盐碱地', 'SECTION4_EXERCISES 第8题 含盐碱地');
  has(x.items[7], '石膏', 'SECTION4_EXERCISES 第8题 含石膏');
  has(x.items[8], 'CuSO4·5H2O', 'SECTION4_EXERCISES 第9题 含胆矾');
  has(x.items[8], '调节溶液 pH=4', 'SECTION4_EXERCISES 第9题 含调 pH');
  has(x.items[8], '1.41 mol/L', 'SECTION4_EXERCISES 第9题 含已知浓度');
  has(x.caveat, '选项 A、B、C、D 在同一行连排', 'SECTION4_EXERCISES.caveat 记选项连排');
}

/* ===== 6. 综合 · 整理与提升 / 复习与提高 / 实验活动 2、3 / 文本边界 ===== */
{
  const x = M.INTEGRATION;
  obj(x, 'INTEGRATION 是对象');
  eq(keysOf(x), '对象,一认识思路,二三种平衡,caveat', 'INTEGRATION 键序列');
  eq(x.对象, '整理与提升', 'INTEGRATION.对象');
  has(x.一认识思路, '粒子观', 'INTEGRATION.一认识思路 含粒子观');
  has(x.一认识思路, '变化观', 'INTEGRATION.一认识思路 含变化观');
  has(x.一认识思路, '平衡观', 'INTEGRATION.一认识思路 含平衡观');
  has(x.一认识思路, '弱电解质的电离与平衡', 'INTEGRATION.一认识思路 含电离');
  has(x.一认识思路, '盐类的水解与平衡', 'INTEGRATION.一认识思路 含水解');
  has(x.一认识思路, '难溶电解质的沉淀溶解平衡', 'INTEGRATION.一认识思路 含沉淀');
  has(x.二三种平衡, 'CH3COOH 的电离', 'INTEGRATION.二三种平衡 含电离实例');
  has(x.二三种平衡, 'NH4Cl 的水解', 'INTEGRATION.二三种平衡 含水解实例');
  has(x.二三种平衡, 'AgCl 的沉淀溶解', 'INTEGRATION.二三种平衡 含沉淀实例');
  has(x.二三种平衡, '体系中存在的粒子', 'INTEGRATION.二三种平衡 含行标签');
  has(x.caveat, '双栏结构图排版', 'INTEGRATION.caveat 记双栏');
  has(x.caveat, '箭头与层级关系丢失', 'INTEGRATION.caveat 记箭头丢失');
  has(x.caveat, '数据全缺', 'INTEGRATION.caveat 记表缺数据');
}
{
  const x = M.REVIEW_EXERCISES;
  obj(x, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  eq(x.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
  arr(x.items, 'REVIEW_EXERCISES.items 是非空数组');
  eq(x.items.length, 10, 'REVIEW_EXERCISES.items 题数');
  has(x.items[0], '阴离子能使水的电离平衡向右移动', 'REVIEW_EXERCISES 第1题 含设问');
  has(x.items[0], 'CH3COONa', 'REVIEW_EXERCISES 第1题 含选项 A');
  has(x.items[1], '100 mL 0.01 mol/L 醋酸', 'REVIEW_EXERCISES 第2题 含浓度一');
  has(x.items[1], '10 mL 0.1 mol/L 醋酸', 'REVIEW_EXERCISES 第2题 含浓度二');
  has(x.items[2], '除去 MgCl2 酸性溶液中的 Fe3+', 'REVIEW_EXERCISES 第3题 含目的');
  has(x.items[2], 'MgCO3', 'REVIEW_EXERCISES 第3题 含选项 D');
  has(x.items[3], 'pH 约为 6 的纯水呈酸性', 'REVIEW_EXERCISES 第4题 含选项 A');
  has(x.items[3], 'pH 可能为 1 或 13', 'REVIEW_EXERCISES 第4题 含选项 C');
  has(x.items[4], '有关下列 4 种溶液的叙述中错误的是', 'REVIEW_EXERCISES 第5题 含设问');
  has(x.items[4], '氢氧化钠溶液', 'REVIEW_EXERCISES 第5题 含表格残留标签');
  has(x.items[4], 'a∶b = 11∶96', 'REVIEW_EXERCISES 第5题 含选项 D');
  has(x.items[5], 'AgCl 饱和溶液中加入少量稀盐酸', 'REVIEW_EXERCISES 第6题 含操作');
  has(x.items[5], 'Ksp', 'REVIEW_EXERCISES 第6题 含 Ksp 三空');
  has(x.items[6], '25 ℃ 时对氨水进行如下操作', 'REVIEW_EXERCISES 第7题 含操作');
  has(x.items[6], '加入少量硫酸铵固体', 'REVIEW_EXERCISES 第7题 含小题一');
  has(x.items[6], 'c(SO42-)', 'REVIEW_EXERCISES 第7题 含小题三');
  has(x.items[7], '配制 SbCl3 溶液', 'REVIEW_EXERCISES 第8题 含 SbCl3');
  has(x.items[7], '白色沉淀产生', 'REVIEW_EXERCISES 第8题 含现象');
  has(x.items[8], 'K2CrO4 为指示剂', 'REVIEW_EXERCISES 第9题 含指示剂');
  has(x.items[8], '砖红色沉淀', 'REVIEW_EXERCISES 第9题 含现象');
  has(x.items[8], '2.0×10-12', 'REVIEW_EXERCISES 第9题 含 Ag2CrO4 的 Ksp');
  has(x.items[9], '探究 CH3COOH 的电离情况', 'REVIEW_EXERCISES 第10题 含目的');
  has(x.items[9], '0.100 0 mol/L NaOH 溶液滴定', 'REVIEW_EXERCISES 第10题 含滴定');
  has(x.items[9], '20.05、20.00、18.40、19.95', 'REVIEW_EXERCISES 第10题 含四组体积');
  has(x.items[9], '3.88、3.38、3.23、2.88、2.83', 'REVIEW_EXERCISES 第10题 含五组 pH');
  has(x.caveat, '四种溶液名称与 pH 值表格只剩', 'REVIEW_EXERCISES.caveat 记表缺值');
  has(x.caveat, '第 6 题题号', 'REVIEW_EXERCISES.caveat 记题号连排');
  has(x.caveat, '上标写作', 'REVIEW_EXERCISES.caveat 记上标');
}
{
  const x = M.LAB_ACTIVITY_2;
  obj(x, 'LAB_ACTIVITY_2 是对象');
  eq(keysOf(x), '对象,实验目的,实验用品,滴定管构造,使用方法,实验步骤,数据表,问题与讨论,滴定曲线数据,caveat', 'LAB_ACTIVITY_2 键序列');
  eq(x.对象, '实验活动 2 强酸与强碱的中和滴定', 'LAB_ACTIVITY_2.对象');
  has(x.实验目的, '练习中和滴定的实验操作', 'LAB_ACTIVITY_2.实验目的 含操作');
  has(x.实验目的, '探究酸碱中和反应过程中 pH 的变化特点', 'LAB_ACTIVITY_2.实验目的 含 pH 变化');
  has(x.实验目的, '体会定量实验在化学研究中的作用', 'LAB_ACTIVITY_2.实验目的 含定量');
  has(x.实验用品, '酸式滴定管', 'LAB_ACTIVITY_2.实验用品 含酸式');
  has(x.实验用品, '碱式滴定管', 'LAB_ACTIVITY_2.实验用品 含碱式');
  has(x.实验用品, '0.100 0 mol/L HCl 溶液', 'LAB_ACTIVITY_2.实验用品 含 HCl');
  has(x.实验用品, '酚酞溶液', 'LAB_ACTIVITY_2.实验用品 含指示剂');
  has(x.滴定管构造, '内径均匀、带有刻度的细长玻璃管', 'LAB_ACTIVITY_2.滴定管构造 含形状');
  has(x.滴定管构造, '玻璃活塞', 'LAB_ACTIVITY_2.滴定管构造 含活塞');
  has(x.滴定管构造, '乳胶管、玻璃球组成的阀', 'LAB_ACTIVITY_2.滴定管构造 含碱式阀');
  has(x.滴定管构造, '精确地放出一定体积的溶液', 'LAB_ACTIVITY_2.滴定管构造 含用途');
  has(x.滴定管构造, '不能盛装碱性溶液', 'LAB_ACTIVITY_2.滴定管构造 含禁忌');
  has(x.使用方法, '检查活塞是否漏水', 'LAB_ACTIVITY_2.使用方法 含第一步');
  has(x.使用方法, '润洗 2~3 次', 'LAB_ACTIVITY_2.使用方法 含第二步');
  has(x.使用方法, '「0」刻度以上 2~3 mL 处', 'LAB_ACTIVITY_2.使用方法 含第三步');
  has(x.使用方法, '赶出气泡', 'LAB_ACTIVITY_2.使用方法 含第四步');
  has(x.使用方法, '逐滴放出一定量的反应液', 'LAB_ACTIVITY_2.使用方法 含第五步');
  has(x.实验步骤, '滴入 25.00 mL 待测溶液', 'LAB_ACTIVITY_2.实验步骤 含取液体积');
  has(x.实验步骤, '2 滴酚酞溶液', 'LAB_ACTIVITY_2.实验步骤 含加指示剂');
  has(x.实验步骤, '溶液颜色从粉红色刚好变为无色', 'LAB_ACTIVITY_2.实验步骤 含终点颜色');
  has(x.实验步骤, '半分钟内不变色', 'LAB_ACTIVITY_2.实验步骤 含半分钟');
  has(x.实验步骤, '重复实验两次', 'LAB_ACTIVITY_2.实验步骤 含重复');
  has(x.数据表, '待测 NaOH 溶液的体积', 'LAB_ACTIVITY_2.数据表 含行一');
  has(x.数据表, 'HCl 溶液滴定前的刻度', 'LAB_ACTIVITY_2.数据表 含行二');
  has(x.数据表, '滴定后的刻度', 'LAB_ACTIVITY_2.数据表 含行三');
  has(x.数据表, '数据全缺', 'LAB_ACTIVITY_2.数据表 记缺数据');
  has(x.问题与讨论, '为什么要用酸（或碱）润洗', 'LAB_ACTIVITY_2.问题与讨论 含问题一');
  has(x.问题与讨论, '锥形瓶是否也要用待测的碱', 'LAB_ACTIVITY_2.问题与讨论 含问题二');
  has(x.问题与讨论, '绘制 NaOH 溶液滴定 HCl 溶液过程中', 'LAB_ACTIVITY_2.问题与讨论 含问题三');
  has(x.滴定曲线数据, '5.00、10.00、15.00、18.00、19.00、19.50、19.98', 'LAB_ACTIVITY_2.滴定曲线数据 含第一段体积');
  has(x.滴定曲线数据, '1.00、1.22、1.48、1.84、3.12、3.60、3.90、4.30', 'LAB_ACTIVITY_2.滴定曲线数据 含第一段 pH');
  has(x.滴定曲线数据, '20.00、20.02、20.08、20.10、21.00、25.00、30.00、35.00', 'LAB_ACTIVITY_2.滴定曲线数据 含第二段体积');
  has(x.滴定曲线数据, '7.00、9.70、10.30、10.40、11.38、12.05、12.30、12.44', 'LAB_ACTIVITY_2.滴定曲线数据 含第二段 pH');
  has(x.caveat, '第一段体积行只有 7 个值而 pH 行有 8 个值', 'LAB_ACTIVITY_2.caveat 记错位');
  has(x.caveat, '不做还原', 'LAB_ACTIVITY_2.caveat 记不还原');
  has(x.caveat, '聚四氟乙烯活塞', 'LAB_ACTIVITY_2.caveat 记脚注');
}
{
  const x = M.LAB_ACTIVITY_3;
  obj(x, 'LAB_ACTIVITY_3 是对象');
  eq(keysOf(x), '对象,实验目的,实验用品,实验步骤,问题与讨论,caveat', 'LAB_ACTIVITY_3 键序列');
  eq(x.对象, '实验活动 3 盐类水解的应用', 'LAB_ACTIVITY_3.对象');
  has(x.实验目的, '加深对盐类水解原理的认识', 'LAB_ACTIVITY_3.实验目的 含认识');
  has(x.实验目的, '了解盐类水解的广泛应用', 'LAB_ACTIVITY_3.实验目的 含应用');
  has(x.实验用品, 'FeCl3 晶体', 'LAB_ACTIVITY_3.实验用品 含 FeCl3 晶体');
  has(x.实验用品, '饱和 Na2CO3 溶液', 'LAB_ACTIVITY_3.实验用品 含碳酸钠');
  has(x.实验用品, '1 mol/L Al2(SO4)3 溶液', 'LAB_ACTIVITY_3.实验用品 含硫酸铝');
  has(x.实验用品, '植物油', 'LAB_ACTIVITY_3.实验用品 含植物油');
  has(x.实验步骤, '加入少量 FeCl3 晶体', 'LAB_ACTIVITY_3.实验步骤 含步骤一');
  has(x.实验步骤, '加入 2 mL 浓盐酸', 'LAB_ACTIVITY_3.实验步骤 含加盐酸');
  has(x.实验步骤, '混有少量泥土的浑浊水', 'LAB_ACTIVITY_3.实验步骤 含步骤二');
  has(x.实验步骤, '静置 5 min', 'LAB_ACTIVITY_3.实验步骤 含静置');
  has(x.实验步骤, '加热至水沸腾', 'LAB_ACTIVITY_3.实验步骤 含步骤三');
  has(x.实验步骤, '液体呈红褐色', 'LAB_ACTIVITY_3.实验步骤 含胶体颜色');
  has(x.实验步骤, '各滴入 2~3 滴植物油', 'LAB_ACTIVITY_3.实验步骤 含步骤四');
  has(x.实验步骤, '比较哪支试管的内壁更干净', 'LAB_ACTIVITY_3.实验步骤 含比较');
  has(x.问题与讨论, '应该如何配制 FeCl3 溶液', 'LAB_ACTIVITY_3.问题与讨论 含问题一');
  has(x.问题与讨论, '写出实验过程中有关化学反应的离子方程式', 'LAB_ACTIVITY_3.问题与讨论 含问题二');
  has(x.问题与讨论, '举出其他盐类水解应用的例子', 'LAB_ACTIVITY_3.问题与讨论 含问题三');
  has(x.caveat, '两级标题连排', 'LAB_ACTIVITY_3.caveat 记标题连排');
  has(x.caveat, '现象记录表在文本中未保留', 'LAB_ACTIVITY_3.caveat 记表缺失');
}
{
  const x = M.TEXT_BOUNDARY;
  obj(x, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(x), '对象,行数,节结构,页眉残留,英文残留,图注缺失,上标丢失,表格错行,双栏交错,乱码,缺题干,caveat', 'TEXT_BOUNDARY 键序列');
  eq(x.对象, '选必1 第三章 文本边界', 'TEXT_BOUNDARY.对象');
  has(x.行数, '857 行', 'TEXT_BOUNDARY.行数 含行数');
  has(x.行数, '53456 字节', 'TEXT_BOUNDARY.行数 含字节');
  has(x.节结构, '第一节 电离平衡', 'TEXT_BOUNDARY.节结构 含第一节');
  has(x.节结构, '第二节 水的电离和溶液的 pH', 'TEXT_BOUNDARY.节结构 含第二节');
  has(x.节结构, '第三节 盐类的水解', 'TEXT_BOUNDARY.节结构 含第三节');
  has(x.节结构, '第四节 沉淀溶解平衡', 'TEXT_BOUNDARY.节结构 含第四节');
  has(x.页眉残留, '出现 20+ 次', 'TEXT_BOUNDARY.页眉残留 含章名次数');
  has(x.页眉残留, '「水的电离和溶液的pH」出现 4 次', 'TEXT_BOUNDARY.页眉残留 含第二节');
  has(x.页眉残留, '「沉淀溶解平衡」出现 3 次', 'TEXT_BOUNDARY.页眉残留 含第四节');
  has(x.英文残留, 'strong electrolyte', 'TEXT_BOUNDARY.英文残留 含强电解质');
  has(x.英文残留, 'ionization constant', 'TEXT_BOUNDARY.英文残留 含电离常数');
  has(x.英文残留, 'neutralization titration', 'TEXT_BOUNDARY.英文残留 含中和滴定');
  has(x.英文残留, 'solubility product', 'TEXT_BOUNDARY.英文残留 含溶度积');
  has(x.英文残留, '共 8 处', 'TEXT_BOUNDARY.英文残留 含总数');
  has(x.图注缺失, '图 3-1 至图 3-16 共 16 幅原图全部未保留', 'TEXT_BOUNDARY.图注缺失 含 16 幅');
  has(x.上标丢失, 'NH+4', 'TEXT_BOUNDARY.上标丢失 含铵根');
  has(x.上标丢失, 'CO32-', 'TEXT_BOUNDARY.上标丢失 含碳酸根');
  has(x.上标丢失, 'CrO42-', 'TEXT_BOUNDARY.上标丢失 含铬酸根');
  has(x.上标丢失, 'HPO42-', 'TEXT_BOUNDARY.上标丢失 含磷酸氢根');
  has(x.表格错行, '表 3-1（温度行标签全丢）', 'TEXT_BOUNDARY.表格错行 含表 3-1');
  has(x.表格错行, '表 3-2（作物名全丢）', 'TEXT_BOUNDARY.表格错行 含表 3-2');
  has(x.表格错行, '表 3-3（双栏交错、AgNO3 缺值）', 'TEXT_BOUNDARY.表格错行 含表 3-3');
  has(x.双栏交错, '228-239', 'TEXT_BOUNDARY.双栏交错 含血液行号');
  has(x.双栏交错, '262-280', 'TEXT_BOUNDARY.双栏交错 含指示剂行号');
  has(x.双栏交错, '434-465', 'TEXT_BOUNDARY.双栏交错 含水解常数行号');
  has(x.双栏交错, '620-650', 'TEXT_BOUNDARY.双栏交错 含龋齿行号');
  has(x.双栏交错, '700-715', 'TEXT_BOUNDARY.双栏交错 含结构图行号');
  has(x.双栏交错, '510-525', 'TEXT_BOUNDARY.双栏交错 含表 3-3 行号');
  has(x.双栏交错, '578-590', 'TEXT_BOUNDARY.双栏交错 含实验 3-3 行号');
  has(x.乱码, 'ԍूὍkPa', 'TEXT_BOUNDARY.乱码 含 kPa 乱码');
  has(x.乱码, 'PKSFe Mn Zn Cu CoMoB', 'TEXT_BOUNDARY.乱码 含元素序列乱码');
  has(x.缺题干, '章首页只列两节标题', 'TEXT_BOUNDARY.缺题干 含章首页');
  has(x.缺题干, '复习与提高第 5 题四种溶液表全缺', 'TEXT_BOUNDARY.缺题干 含复习题表');
  has(x.caveat, '13 类 OCR 异常', 'TEXT_BOUNDARY.caveat 含异常类数');
  has(x.caveat, '不做还原推测', 'TEXT_BOUNDARY.caveat 含不还原');
}

/* ===== 7. 查询函数 ionizationOf / titrationOf / hydrolysisOf / precipOf ===== */
{
  const f = M.ionizationOf;
  eq(keysOf(f('强电解质')), '对象,依据,要点,注意', 'ionizationOf 命中键序列');
  eq(f('强电解质').对象, '强电解质和弱电解质', 'ionizationOf(强电解质).对象');
  has(f('强电解质').依据, '实验 3-1', 'ionizationOf(强电解质).依据 含实验号');
  has(f('强电解质').要点, '能够全部电离的电解质称为强电解质', 'ionizationOf(强电解质).要点 含定义');
  has(f('强电解质').注意, '不是溶液导电性强弱', 'ionizationOf(强电解质).注意 含辨析');
  eq(f('醋酸').对象, '强电解质和弱电解质', 'ionizationOf(醋酸) 走强弱电解质分支');
  eq(f('电离平衡').对象, '弱电解质的电离平衡', 'ionizationOf(电离平衡).对象');
  has(f('电离平衡').要点, '电离平衡是动态平衡', 'ionizationOf(电离平衡).要点 含动态');
  eq(f('电离常数').对象, '弱电解质的电离平衡常数', 'ionizationOf(电离常数).对象');
  has(f('电离常数').要点, 'Ka = c(CH3COO-)·c(H+) / c(CH3COOH)', 'ionizationOf(电离常数).要点 含表达式');
  has(f('电离常数').注意, '只随温度变化', 'ionizationOf(电离常数).注意 含温度');
  eq(f('多元弱酸').对象, '多元弱酸的分步电离', 'ionizationOf(多元弱酸).对象');
  has(f('多元弱酸').要点, 'Ka1 > Ka2 > Ka3', 'ionizationOf(多元弱酸).要点 含大小关系');
  eq(f('水的电离').对象, '水的电离与水的离子积', 'ionizationOf(水的电离).对象');
  has(f('水的电离').要点, 'Kw = c(H+)·c(OH-)', 'ionizationOf(水的电离).要点 含 Kw 表达式');
  has(f('水的电离').注意, '不仅适用于纯水', 'ionizationOf(水的电离).注意 含适用范围');
  eq(f('pH').对象, '溶液的酸碱性与 pH', 'ionizationOf(pH).对象');
  has(f('pH').要点, 'pH = -lg c(H+)', 'ionizationOf(pH).要点 含定义式');
  has(f('pH').注意, '100 ℃ 时中性 pH 约为 6', 'ionizationOf(pH).注意 含温度反例');
  eq(f('pH试纸').对象, 'pH 试纸和 pH 计', 'ionizationOf(pH试纸).对象');
  has(f('pH试纸').要点, '精密 pH 试纸', 'ionizationOf(pH试纸).要点 含精密试纸');
  has(f('pH试纸').注意, '不能润湿', 'ionizationOf(pH试纸).注意 含禁润湿');
  eq(f('缓冲').对象, '血液的酸碱平衡', 'ionizationOf(缓冲).对象');
  has(f('缓冲').要点, '7.35~7.45', 'ionizationOf(缓冲).要点 含正常范围');
  eq(f('滴定').对象, '电离层中的酸碱中和滴定', 'ionizationOf(滴定).对象');
  eq(f('电离平衡').对象 !== f('滴定').对象, true, 'ionizationOf 滴定与电离平衡分支不同');
  eq(f('完全无关zzz').对象, null, 'ionizationOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'ionizationOf 未匹配键数为 5');
  ok(f('') === null, 'ionizationOf 空串返回 null');
  ok(f(null) === null, 'ionizationOf null 返回 null');
  ok(f(undefined) === null, 'ionizationOf undefined 返回 null');
  ok(f('   ') === null, 'ionizationOf 纯空白返回 null');
}
{
  const f = M.titrationOf;
  eq(keysOf(f('滴定管')), '对象,依据,要点,注意', 'titrationOf 命中键序列');
  eq(f('滴定管').对象, '滴定管的构造与使用', 'titrationOf(滴定管).对象');
  has(f('滴定管').要点, '酸式滴定管', 'titrationOf(滴定管).要点 含酸式');
  has(f('滴定管').注意, '检查活塞是否漏水', 'titrationOf(滴定管).注意 含检漏');
  eq(f('指示剂').对象, '酸碱指示剂的变色范围', 'titrationOf(指示剂).对象');
  has(f('指示剂').要点, 'HIn ⇌ H+ + In-', 'titrationOf(指示剂).要点 含电离式');
  has(f('指示剂').注意, '不是某一个点', 'titrationOf(指示剂).注意 含范围');
  eq(f('终点').对象, '滴定终点与 pH 突变', 'titrationOf(终点).对象');
  has(f('终点').要点, 'pH 发生突变', 'titrationOf(终点).要点 含突变');
  has(f('终点').注意, '不是理论等当点', 'titrationOf(终点).注意 含辨析');
  eq(f('操作').对象, '中和滴定的操作', 'titrationOf(操作).对象');
  has(f('操作').要点, '五步', 'titrationOf(操作).要点 含五步');
  has(f('操作').注意, '锥形瓶不能用待测液润洗', 'titrationOf(操作).注意 含锥形瓶');
  eq(f('计算').对象, '中和滴定的浓度计算', 'titrationOf(计算).对象');
  has(f('计算').要点, 'c(HCl)·V(HCl) = c(NaOH)·V(NaOH)', 'titrationOf(计算).要点 含关系式');
  has(f('计算').注意, '偏差过大的数据不能参与平均', 'titrationOf(计算).注意 含取舍');
  eq(f('浓度').对象, '中和滴定的浓度计算', 'titrationOf(浓度) 走计算分支');
  eq(f('中和滴定').对象, '酸碱中和滴定', 'titrationOf(中和滴定).对象');
  has(f('中和滴定').要点, '工农业生产和科学研究中广泛应用', 'titrationOf(中和滴定).要点 含应用');
  eq(f('完全无关zzz').对象, null, 'titrationOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'titrationOf 未匹配键数为 5');
  ok(f('') === null, 'titrationOf 空串返回 null');
  ok(f(null) === null, 'titrationOf null 返回 null');
  ok(f(undefined) === null, 'titrationOf undefined 返回 null');
  ok(f('   ') === null, 'titrationOf 纯空白返回 null');
}
{
  const f = M.hydrolysisOf;
  eq(keysOf(f('水解常数')), '对象,依据,要点,注意', 'hydrolysisOf 命中键序列');
  eq(f('水解常数').对象, '盐的水解常数 Kh', 'hydrolysisOf(水解常数).对象');
  has(f('水解常数').要点, 'Kh = Kw / Ka', 'hydrolysisOf(水解常数).要点 含关系式');
  has(f('水解常数').注意, 'Kh 只随温度变化', 'hydrolysisOf(水解常数).注意 含温度');
  eq(f('电荷守恒').对象, '电荷守恒与元素守恒', 'hydrolysisOf(电荷守恒).对象');
  has(f('电荷守恒').要点, 'c(Na+) + c(H+) = c(OH-) + c(HCO3-) + 2c(CO32-)', 'hydrolysisOf(电荷守恒).要点 含电荷式');
  eq(f('影响因素').对象, '影响盐类水解的主要因素', 'hydrolysisOf(影响因素).对象');
  has(f('影响因素').要点, '加热促进水解', 'hydrolysisOf(影响因素).要点 含温度');
  has(f('影响因素').注意, 'c(H+) 一般反而减小', 'hydrolysisOf(影响因素).注意 含稀释辨析');
  eq(f('应用').对象, '盐类水解的应用', 'hydrolysisOf(应用).对象');
  has(f('应用').要点, '净水剂', 'hydrolysisOf(应用).要点 含净水');
  eq(f('Na2CO3').对象, 'Na2CO3 的分步水解', 'hydrolysisOf(Na2CO3).对象');
  has(f('Na2CO3').要点, 'CO32- + H2O ⇌ HCO3- + OH-', 'hydrolysisOf(Na2CO3).要点 含第一步');
  has(f('Na2CO3').注意, '不是因为它含有 OH-', 'hydrolysisOf(Na2CO3).注意 含辨析');
  eq(f('原因').对象, '盐溶液显酸碱性的原因', 'hydrolysisOf(原因).对象');
  has(f('原因').要点, '叫做盐类的水解', 'hydrolysisOf(原因).要点 含定义');
  has(f('原因').注意, '不标 ↑↓', 'hydrolysisOf(原因).注意 含符号');
  eq(f('酸碱性').对象, '盐溶液的酸碱性', 'hydrolysisOf(酸碱性).对象');
  has(f('酸碱性').要点, '弱酸弱碱盐情况比较复杂', 'hydrolysisOf(酸碱性).要点 含第四类');
  eq(f('水解').对象, '盐类的水解', 'hydrolysisOf(水解).对象');
  has(f('水解').注意, '共用平衡移动原理', 'hydrolysisOf(水解).注意 含共性');
  eq(f('完全无关zzz').对象, null, 'hydrolysisOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'hydrolysisOf 未匹配键数为 5');
  ok(f('') === null, 'hydrolysisOf 空串返回 null');
  ok(f(null) === null, 'hydrolysisOf null 返回 null');
  ok(f(undefined) === null, 'hydrolysisOf undefined 返回 null');
  ok(f('   ') === null, 'hydrolysisOf 纯空白返回 null');
}
{
  const f = M.precipOf;
  eq(keysOf(f('溶度积')), '对象,依据,要点,注意', 'precipOf 命中键序列');
  eq(f('溶度积').对象, '溶度积常数 Ksp', 'precipOf(溶度积).对象');
  has(f('溶度积').要点, 'Ksp = c(Ag+)·c(Cl-)', 'precipOf(溶度积).要点 含表达式');
  has(f('溶度积').注意, '固体纯物质一般不列入平衡常数', 'precipOf(溶度积).注意 含排除项');
  eq(f('离子积').对象, '离子积 Q 与 Ksp 的比较', 'precipOf(离子积).对象');
  has(f('离子积').要点, 'Q > Ksp，溶液中有沉淀析出', 'precipOf(离子积).要点 含判据一');
  has(f('离子积').注意, 'Q 是任意时刻的离子积', 'precipOf(离子积).注意 含 Q 定义');
  eq(f('龋齿').对象, '氟化物预防龋齿的化学原理', 'precipOf(龋齿).对象');
  has(f('龋齿').要点, 'Ca5(PO4)3OH', 'precipOf(龋齿).要点 含羟基磷灰石');
  has(f('龋齿').注意, '6 岁以下儿童不宜使用含氟牙膏', 'precipOf(龋齿).注意 含禁忌');
  eq(f('转化').对象, '沉淀的转化', 'precipOf(转化).对象');
  has(f('转化').要点, '沉淀溶解平衡的移动', 'precipOf(转化).要点 含实质');
  has(f('转化').注意, 'Na2CO3 转化为疏松、易溶于酸的 CaCO3', 'precipOf(转化).注意 含锅炉');
  eq(f('沉淀溶解平衡').对象, '难溶电解质的沉淀溶解平衡', 'precipOf(沉淀溶解平衡).对象');
  has(f('沉淀溶解平衡').要点, 'AgCl(s) ⇌ Ag+(aq) + Cl-(aq)', 'precipOf(沉淀溶解平衡).要点 含平衡式');
  has(f('沉淀溶解平衡').注意, '1×10-5 mol/L', 'precipOf(沉淀溶解平衡).注意 含完全判据');
  eq(f('溶解度').对象, '溶解度与难溶电解质', 'precipOf(溶解度).对象');
  has(f('溶解度').要点, '溶解度小于 0.01 g', 'precipOf(溶解度).要点 含界限');
  has(f('溶解度').注意, '难溶不等于不溶', 'precipOf(溶解度).注意 含辨析');
  eq(f('溶解').对象, '沉淀的溶解', 'precipOf(溶解).对象');
  has(f('溶解').要点, 'Q(CaCO3) < Ksp(CaCO3)', 'precipOf(溶解).要点 含 Q 判据');
  has(f('溶解').注意, '并不是所有难溶物都能用强酸溶解', 'precipOf(溶解).注意 含限定');
  eq(f('生成').对象, '沉淀的生成', 'precipOf(生成).对象');
  has(f('生成').要点, 'CuS、HgS', 'precipOf(生成).要点 含产物');
  has(f('生成').注意, '应加入过量沉淀剂', 'precipOf(生成).注意 含条件');
  eq(f('沉淀').对象, '难溶电解质的沉淀溶解平衡', 'precipOf(沉淀).对象');
  eq(f('完全无关zzz').对象, null, 'precipOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'precipOf 未匹配键数为 5');
  ok(f('') === null, 'precipOf 空串返回 null');
  ok(f(null) === null, 'precipOf null 返回 null');
  ok(f(undefined) === null, 'precipOf undefined 返回 null');
  ok(f('   ') === null, 'precipOf 纯空白返回 null');
}

/* ===== 8. 查询函数 calcOf / termOf / numberOf / layerOf ===== */
{
  const f = M.calcOf;
  eq(keysOf(f('Kh')), '对象,依据,步骤,注意', 'calcOf 命中键序列');
  eq(f('Kh').对象, '盐的水解常数计算', 'calcOf(Kh).对象');
  has(f('Kh').步骤, '再由 Ka（或 Kb）与 Kw 的关系换算', 'calcOf(Kh).步骤 含换算关系');
  eq(f('pH').对象, '水的离子积与 pH 计算', 'calcOf(pH).对象');
  has(f('pH').步骤, 'pH=7', 'calcOf(pH).步骤 含算例');
  has(f('pH').注意, '温度改变时 Kw 改变', 'calcOf(pH).注意 含温度');
  eq(f('水的离子积').对象, '水的离子积与 pH 计算', 'calcOf(水的离子积) 走 pH 分支');
  eq(f('Ksp').对象, '溶度积与离子积计算', 'calcOf(Ksp).对象');
  has(f('Ksp').步骤, '再与 Ksp 比较判断沉淀是否生成', 'calcOf(Ksp).步骤 含判据');
  eq(f('滴定').对象, '中和滴定的浓度计算', 'calcOf(滴定).对象');
  has(f('滴定').步骤, '0.1149 mol/L', 'calcOf(滴定).步骤 含结果');
  has(f('滴定').注意, '读数保留两位小数', 'calcOf(滴定).注意 含读数');
  eq(f('浓度').对象, '中和滴定的浓度计算', 'calcOf(浓度) 走滴定分支');
  eq(f('稀释').对象, '稀释对 pH 的影响', 'calcOf(稀释).对象');
  has(f('稀释').步骤, '无限稀释时 pH 趋近 7', 'calcOf(稀释).步骤 含极限');
  eq(f('Ka').对象, '弱电解质的电离常数计算', 'calcOf(Ka).对象');
  has(f('Ka').步骤, 'Kb = c(NH4+)·c(OH-) / c(NH3·H2O)', 'calcOf(Ka).步骤 含表达式');
  eq(f('计算').对象, '水溶液中的定量计算', 'calcOf(计算).对象');
  has(f('计算').注意, '只随温度变化', 'calcOf(计算).注意 含共性');
  eq(f('完全无关zzz').对象, null, 'calcOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'calcOf 未匹配键数为 5');
  eq(keysOf(f('完全无关zzz')), '对象,依据,步骤,注意,说明', 'calcOf 未匹配键序列');
  ok(f('') === null, 'calcOf 空串返回 null');
  ok(f(null) === null, 'calcOf null 返回 null');
  ok(f(undefined) === null, 'calcOf undefined 返回 null');
  ok(f('   ') === null, 'calcOf 纯空白返回 null');
}
{
  const f = M.termOf;
  eq(keysOf(f('Kh')), '术语,定义,要点,注意', 'termOf 命中键序列');
  eq(f('Kh').术语, '水解常数', 'termOf(Kh).术语');
  has(f('Kh').要点, 'Kh = Kw/Ka', 'termOf(Kh).要点 含关系式');
  eq(f('水解').术语, '盐类的水解', 'termOf(水解).术语');
  has(f('水解').定义, '结合生成弱电解质的反应', 'termOf(水解).定义');
  eq(f('沉淀溶解平衡').术语, '沉淀溶解平衡', 'termOf(沉淀溶解平衡).术语');
  has(f('沉淀溶解平衡').注意, '1×10-5 mol/L', 'termOf(沉淀溶解平衡).注意 含判据');
  eq(f('溶度积').术语, '溶度积常数', 'termOf(溶度积).术语');
  has(f('溶度积').要点, 'Ksp = c(Ag+)·c(Cl-)', 'termOf(溶度积).要点 含表达式');
  eq(f('水的离子积').术语, '水的离子积常数', 'termOf(水的离子积).术语');
  has(f('水的离子积').要点, 'Kw = 1×10-14', 'termOf(水的离子积).要点 含常温值');
  eq(f('离子积').术语, '离子积', 'termOf(离子积).术语');
  has(f('离子积').注意, 'Q < Ksp 无沉淀析出', 'termOf(离子积).注意 含判据');
  eq(f('电离常数').术语, '电离平衡常数', 'termOf(电离常数).术语');
  has(f('电离常数').要点, '弱酸用 Ka 表示', 'termOf(电离常数).要点 含符号');
  eq(f('电离平衡').术语, '电离平衡', 'termOf(电离平衡).术语');
  has(f('电离平衡').注意, '遵循勒夏特列原理', 'termOf(电离平衡).注意 含原理');
  eq(f('中和滴定').术语, '酸碱中和滴定', 'termOf(中和滴定).术语');
  has(f('中和滴定').定义, '测定未知浓度的碱', 'termOf(中和滴定).定义');
  eq(f('强电解质').术语, '强电解质', 'termOf(强电解质).术语');
  has(f('强电解质').定义, '能够全部电离', 'termOf(强电解质).定义');
  eq(f('弱电解质').术语, '弱电解质', 'termOf(弱电解质).术语');
  has(f('弱电解质').注意, '分子与离子共存', 'termOf(弱电解质).注意');
  eq(f('pH').术语, 'pH', 'termOf(pH).术语');
  has(f('pH').定义, 'pH = -lg c(H+)', 'termOf(pH).定义 含定义式');
  eq(f('术语').术语, '本章术语', 'termOf(术语) 总述兜底');
  has(f('术语').定义, '溶度积常数', 'termOf(术语).定义 含末项');
  has(f('术语').要点, '电离层 6 个', 'termOf(术语).要点 含分层统计');
  eq(f('完全无关zzz').术语, null, 'termOf 未匹配.术语 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'termOf 未匹配键数为 5');
  eq(keysOf(f('完全无关zzz')), '术语,定义,要点,注意,说明', 'termOf 未匹配键序列');
  ok(f('') === null, 'termOf 空串返回 null');
  ok(f(null) === null, 'termOf null 返回 null');
  ok(f(undefined) === null, 'termOf undefined 返回 null');
  ok(f('   ') === null, 'termOf 纯空白返回 null');
}
{
  const f = M.numberOf;
  eq(keysOf(f('HCN')), '对象,数值,含义,注意', 'numberOf 命中键序列');
  eq(f('HCN').对象, 'HCN 的电离常数 Ka', 'numberOf(HCN).对象');
  has(f('HCN').数值, '6.2×10-10', 'numberOf(HCN).数值');
  eq(f('H2CO3').对象, 'H2CO3 的分步电离常数', 'numberOf(H2CO3).对象');
  has(f('H2CO3').数值, 'Ka2 = 4.7×10-11', 'numberOf(H2CO3).数值 含第二步');
  eq(f('CH3COOH').对象, 'CH3COOH 的电离常数 Ka', 'numberOf(CH3COOH).对象');
  has(f('CH3COOH').数值, '1.75×10-5', 'numberOf(CH3COOH).数值 含 25 ℃ 值');
  has(f('CH3COOH').数值, '1.65×10-5', 'numberOf(CH3COOH).数值 含 0 ℃ 值');
  eq(f('Kb').对象, '氨水的电离常数 Kb', 'numberOf(Kb).对象');
  has(f('Kb').数值, '1.4×10-5', 'numberOf(Kb).数值');
  eq(f('氨水').对象, '氨水的电离常数 Kb', 'numberOf(氨水) 走 Kb 分支');
  eq(f('Kw').对象, '水的离子积常数 Kw', 'numberOf(Kw).对象');
  has(f('Kw').数值, '1×10-14', 'numberOf(Kw).数值');
  has(f('Kw').含义, '0.115、0.296、0.687、1.01、2.87、5.31、37.1、54.5', 'numberOf(Kw).含义 含表 3-1 八值');
  has(f('Kw').注意, '温度行标签全部丢失', 'numberOf(Kw).注意 记表 3-1 缺标签');
  eq(f('血液').对象, '正常人血液的 pH', 'numberOf(血液).对象');
  has(f('血液').数值, '7.35~7.45', 'numberOf(血液).数值');
  eq(f('pH').对象, '常温下中性溶液的 pH', 'numberOf(pH).对象');
  eq(f('pH').数值, '7。', 'numberOf(pH).数值 为 7');
  has(f('pH').注意, '100 ℃ 时约为 6', 'numberOf(pH).注意 含温度');
  eq(f('滴定').对象, '例题中 NaOH 溶液的浓度', 'numberOf(滴定).对象');
  has(f('滴定').数值, '0.1149 mol/L', 'numberOf(滴定).数值');
  eq(f('AgI').对象, 'AgCl 与 AgI 的溶度积', 'numberOf(AgI).对象');
  has(f('AgI').数值, 'Ksp(AgI) = 8.5×10-17', 'numberOf(AgI).数值');
  eq(f('CaSO4').对象, 'CaCO3 与 CaSO4 的溶度积', 'numberOf(CaSO4).对象');
  has(f('CaSO4').数值, 'Ksp(CaSO4) = 4.9×10-5', 'numberOf(CaSO4).数值');
  eq(f('Ag2CrO4').对象, 'Ag2CrO4 与 AgCl 的溶度积', 'numberOf(Ag2CrO4).对象');
  has(f('Ag2CrO4').数值, '2.0×10-12', 'numberOf(Ag2CrO4).数值');
  eq(f('沉淀完全').对象, '沉淀完全判据', 'numberOf(沉淀完全).对象');
  has(f('沉淀完全').数值, '1×10-5 mol/L', 'numberOf(沉淀完全).数值');
  eq(f('0.01').对象, '难溶电解质的溶解度界限', 'numberOf(0.01).对象');
  has(f('0.01').注意, '不是 mol/L', 'numberOf(0.01).注意 含单位辨析');
  eq(f('AgCl').对象, 'AgCl 的溶解度', 'numberOf(AgCl).对象');
  has(f('AgCl').数值, '1.5×10-4 g', 'numberOf(AgCl).数值');
  eq(f('数值').对象, '本章主要平衡常数', 'numberOf(数值) 总述兜底');
  has(f('数值').数值, 'Ksp(Ag2CrO4)=2.0×10-12', 'numberOf(数值).数值 含末项');
  eq(f('完全无关zzz').对象, null, 'numberOf 未匹配.对象 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'numberOf 未匹配键数为 5');
  eq(keysOf(f('完全无关zzz')), '对象,数值,含义,注意,说明', 'numberOf 未匹配键序列');
  ok(f('') === null, 'numberOf 空串返回 null');
  ok(f(null) === null, 'numberOf null 返回 null');
  ok(f(undefined) === null, 'numberOf undefined 返回 null');
  ok(f('   ') === null, 'numberOf 纯空白返回 null');
}
{
  const f = M.layerOf;
  eq(keysOf(f('电离')), '层,核心问题,判据,边界', 'layerOf 命中键序列');
  eq(f('电离').层, '电离层', 'layerOf(电离).层');
  has(f('电离').核心问题, '弱电解质电离到什么程度', 'layerOf(电离).核心问题');
  has(f('电离').判据, '电离平衡常数 Ka/Kb', 'layerOf(电离).判据 含 Ka/Kb');
  has(f('电离').判据, '酸碱中和滴定', 'layerOf(电离).判据 含滴定');
  has(f('电离').边界, '不涉及盐类水解', 'layerOf(电离).边界 含排除水解');
  eq(f('水解').层, '水解层', 'layerOf(水解).层');
  has(f('水解').核心问题, '盐溶液为什么显酸碱性', 'layerOf(水解).核心问题');
  has(f('水解').判据, '水解常数 Kh', 'layerOf(水解).判据 含 Kh');
  has(f('水解').判据, '电荷守恒与元素守恒', 'layerOf(水解).判据 含守恒');
  has(f('水解').边界, '不涉及沉淀溶解平衡', 'layerOf(水解).边界 含排除沉淀');
  eq(f('沉淀').层, '沉淀层', 'layerOf(沉淀).层');
  has(f('沉淀').核心问题, '难溶物溶到什么程度', 'layerOf(沉淀).核心问题');
  has(f('沉淀').判据, '溶度积常数 Ksp', 'layerOf(沉淀).判据 含 Ksp');
  has(f('沉淀').判据, '氟化物预防龋齿', 'layerOf(沉淀).判据 含龋齿');
  has(f('沉淀').边界, '不涉及弱电解质的电离平衡', 'layerOf(沉淀).边界 含排除电离');
  eq(f('三层').层, '三层划分', 'layerOf(三层).层');
  has(f('三层').判据, '第三节 盐类的水解', 'layerOf(三层).判据 含第三节');
  has(f('三层').边界, '盐类层', 'layerOf(三层).边界 记避开的层名');
  eq(f('哪一层').层, '三层划分', 'layerOf(哪一层) 走三层划分');
  eq(f('pH').层, '电离层', 'layerOf(pH) 走电离层');
  eq(f('Ksp').层, '沉淀层', 'layerOf(Ksp) 走沉淀层');
  eq(f('Kh').层, '水解层', 'layerOf(Kh) 走水解层');
  eq(f('完全无关zzz').层, null, 'layerOf 未匹配.层 为 null');
  eq(Object.keys(f('完全无关zzz')).length, 5, 'layerOf 未匹配键数为 5');
  eq(keysOf(f('完全无关zzz')), '层,核心问题,判据,边界,说明', 'layerOf 未匹配键序列');
  ok(!('对象' in f('电离')), 'layerOf 命中结果没有「对象」键');
  ok(f('') === null, 'layerOf 空串返回 null');
  ok(f(null) === null, 'layerOf null 返回 null');
  ok(f(undefined) === null, 'layerOf undefined 返回 null');
  ok(f('   ') === null, 'layerOf 纯空白返回 null');
}

/* ===== 9. trapOf 三态与三级匹配 ===== */
{
  ok(M.trapOf('') === null, 'trapOf 空串返回 null');
  ok(M.trapOf(null) === null, 'trapOf null 返回 null');
  ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
  ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');
  ok(M.trapOf('完全无关zzz') === null, 'trapOf 未匹配返回 null');
  eq(keysOf(M.trapOf(M.TRAPS[0].q)), 'q,a,why,ok', 'trapOf 命中键序列');
  ok(M.trapOf('电离平衡常数') !== null, 'trapOf 模糊命中电离平衡常数');
  ok(M.trapOf('盐类水解') !== null, 'trapOf 模糊命中盐类水解');
  ok(M.trapOf('Ksp') !== null, 'trapOf 模糊命中 Ksp');
  ok(M.trapOf('沉淀溶解平衡') !== null, 'trapOf 模糊命中沉淀溶解平衡');
  ok(M.trapOf('中和滴定') !== null, 'trapOf 模糊命中中和滴定');
  eq(M.trapOf(M.TRAPS[0].q).q, M.TRAPS[0].q, 'trapOf 精确命中第 1 条');
  eq(M.trapOf(M.TRAPS[M.TRAPS.length - 1].q).q, M.TRAPS[M.TRAPS.length - 1].q, 'trapOf 精确命中末条');
}

/* ===== 10. TRAPS 300 条全量遍历 ===== */
{
  const T = M.TRAPS;
  arr(T, 'TRAPS 是非空数组');
  eq(T.length, 300, 'TRAPS 总条数');
  eq(T.filter((t) => t.a === '对').length, 205, 'TRAPS 判「对」条数');
  eq(T.filter((t) => t.a === '错').length, 95, 'TRAPS 判「错」条数');
  ok(T.filter((t) => t.a === '对').length + T.filter((t) => t.a === '错').length === 300, 'TRAPS 对错之和为 300');
  const bad = [];
  const seen = new Map();
  for (let i = 0; i < T.length; i++) {
    const t = T[i];
    if (!t || typeof t !== 'object') { bad.push(i + ' 非对象'); continue; }
    if (keysOf(t) !== 'q,a,why,ok') bad.push(i + ' 键序列 ' + keysOf(t));
    if (t.a !== '对' && t.a !== '错') bad.push(i + ' a 非法 ' + t.a);
    if (t.ok !== (t.a === '对')) bad.push(i + ' ok 不一致');
    if (typeof t.why !== 'string' || t.why.length < 6) bad.push(i + ' why 过短');
    if (/['\\]/.test(String(t.q)) || /['\\]/.test(String(t.why))) bad.push(i + ' 含单引号或反斜杠');
    const nq = NQ(t.q);
    if (!nq) bad.push(i + ' 题干为空');
    if (seen.has(nq)) bad.push(i + ' 题干重复（与第 ' + seen.get(nq) + ' 条）');
    else seen.set(nq, i);
    const hit = M.trapOf(t.q);
    if (!hit) bad.push(i + ' trapOf 自命中失败');
    else if (NQ(hit.q) !== nq) bad.push(i + ' trapOf 命中错条');
  }
  ok(bad.length === 0, 'TRAPS 全量遍历坏项 0（实际 ' + bad.length + '：' + bad.slice(0, 5).join(' | ') + '）');
  eq(seen.size, 300, 'TRAPS 题干去空白后 300 条全不重复');
  const ion = T.filter((t) => /电离|电解质|pH|Kw|滴定|指示剂|缓冲|水电离/.test(t.q)).length;
  ok(ion > 0, 'TRAPS 覆盖电离层题干（' + ion + ' 条）');
  const hyd = T.filter((t) => /水解|Kh|电荷守恒|元素守恒/.test(t.q)).length;
  ok(hyd > 0, 'TRAPS 覆盖水解层题干（' + hyd + ' 条）');
  const pre = T.filter((t) => /沉淀|溶度积|Ksp|难溶|溶解度|龋齿/.test(t.q)).length;
  ok(pre > 0, 'TRAPS 覆盖沉淀层题干（' + pre + ' 条）');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必1 第三章 水溶液中的离子反应与平衡 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
