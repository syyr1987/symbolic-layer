/* ============================================================
 * 测试层 · 高中化学 选择性必修1 第四章 化学反应与电能
 * 覆盖 chem_x1_u4.mjs 全部 38 常量 + 8 查询函数 + 300 判断题
 * ============================================================ */
import * as M from './chem_x1_u4.mjs';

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
  has(x.章, '第四章 化学反应与电能', 'UNIT_OPENING.章 记章名');
  has(x.节, '第一节 原电池', 'UNIT_OPENING.节 记第一节');
  has(x.节, '第二节 电解池', 'UNIT_OPENING.节 记第二节');
  has(x.节, '第三节 金属的腐蚀与防护', 'UNIT_OPENING.节 记第三节');
  has(x.引言, '化学能与其他形式的能量可以相互转化', 'UNIT_OPENING.引言 记能量转化');
  has(x.引言, '遵循能量守恒定律', 'UNIT_OPENING.引言 记能量守恒');
  has(x.引言, '原电池是将化学能转化为电能的装置', 'UNIT_OPENING.引言 记原电池定义');
  has(x.引言, '电解池是将电能转化为化学能的装置', 'UNIT_OPENING.引言 记电解池定义');
  has(x.引言, '电子导体', 'UNIT_OPENING.引言 记电子导体');
  has(x.引言, '离子导体', 'UNIT_OPENING.引言 记离子导体');
  has(x.引言, '电化学的核心问题', 'UNIT_OPENING.引言 记核心问题');
  has(x.引言, '奋斗者', 'UNIT_OPENING.引言 记奋斗者号');
  has(x.引言, '锂离子电池', 'UNIT_OPENING.引言 记锂离子电池');
  has(x.caveat, '金属的腐蚀与防护', 'UNIT_OPENING.caveat 记页眉连排');
  has(x.caveat, '章首页只列出', 'UNIT_OPENING.caveat 记章首页缺节标题');
}
{
  const x = M.UNIT_SKELETON;
  obj(x, 'UNIT_SKELETON 是对象');
  eq(keysOf(x), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  has(x.对象, '选必1 第四章', 'UNIT_SKELETON.对象 记册章');
  arr(x.layers, 'UNIT_SKELETON.layers 是非空数组');
  eq(x.layers.length, 3, 'UNIT_SKELETON.layers 三层');
  eq(keysOf(x.layers[0]), '层,覆盖,核心', 'UNIT_SKELETON.layers[0] 键序列');
  eq(x.layers[0].层, '电池层', 'UNIT_SKELETON.layers[0] 是电池层');
  eq(x.layers[1].层, '电解层', 'UNIT_SKELETON.layers[1] 是电解层');
  eq(x.layers[2].层, '防护层', 'UNIT_SKELETON.layers[2] 是防护层');
  has(x.layers[0].覆盖, '第一节 原电池', '电池层 覆盖第一节');
  has(x.layers[1].覆盖, '第二节 电解池', '电解层 覆盖第二节');
  has(x.layers[2].覆盖, '第三节 金属的腐蚀与防护', '防护层 覆盖第三节');
  has(x.layers[0].核心, '化学反应怎么直接变成电能', '电池层 核心记化学反应变电能');
  has(x.layers[1].核心, '阳极阴极怎么判定', '电解层 核心含阳极阴极判定');
  has(x.layers[2].核心, '保护金属', '防护层 核心含保护金属');
  has(x.caveat, '电池层取自第一节节标题', 'UNIT_SKELETON.caveat 记电池层命名依据');
  has(x.caveat, '防护层取自第三节节标题', 'UNIT_SKELETON.caveat 记防护层命名依据');
  has(x.caveat, '保护层（必修2 第八章）', 'UNIT_SKELETON.caveat 记避开保护层');
  has(x.caveat, '不同名不同义', 'UNIT_SKELETON.caveat 记与保护层区别');
}
{
  const x = M.CONCEPT_MAP;
  obj(x, 'CONCEPT_MAP 是对象');
  eq(keysOf(x), '对象,第一节,第二节,第三节,主线,caveat', 'CONCEPT_MAP 键序列');
  has(x.对象, '选必1 第四章 概念结构', 'CONCEPT_MAP.对象 记概念结构');
  has(x.第一节, '原电池的工作原理', 'CONCEPT_MAP.第一节 记原电池工作原理');
  has(x.第一节, '盐桥', 'CONCEPT_MAP.第一节 记盐桥');
  has(x.第一节, '碱性锌锰电池', 'CONCEPT_MAP.第一节 记碱性锌锰电池');
  has(x.第一节, '铅酸蓄电池', 'CONCEPT_MAP.第一节 记铅酸蓄电池');
  has(x.第一节, '氢氧燃料电池', 'CONCEPT_MAP.第一节 记氢氧燃料电池');
  has(x.第二节, '电解原理', 'CONCEPT_MAP.第二节 记电解原理');
  has(x.第二节, '氯碱工业', 'CONCEPT_MAP.第二节 记氯碱工业');
  has(x.第二节, '电解精炼铜', 'CONCEPT_MAP.第二节 记电解精炼铜');
  has(x.第二节, '电冶金', 'CONCEPT_MAP.第二节 记电冶金');
  has(x.第三节, '化学腐蚀', 'CONCEPT_MAP.第三节 记化学腐蚀');
  has(x.第三节, '吸氧腐蚀', 'CONCEPT_MAP.第三节 记吸氧腐蚀');
  has(x.第三节, '牺牲阳极法', 'CONCEPT_MAP.第三节 记牺牲阳极法');
  has(x.第三节, '外加电流法', 'CONCEPT_MAP.第三节 记外加电流法');
  has(x.主线, '氧化还原反应', 'CONCEPT_MAP.主线 记氧化还原反应');
  has(x.主线, '电子导体与离子导体界面', 'CONCEPT_MAP.主线 记界面');
  has(x.主线, '对外做电功', 'CONCEPT_MAP.主线 记做电功');
  has(x.caveat, '节标题在正文中均与上一行内容连排', 'CONCEPT_MAP.caveat 记节标题连排');
}

/* ===== 2. 原电池的工作原理与盐桥 ===== */
{
  const x = M.GALVANIC_WORKING;
  obj(x, 'GALVANIC_WORKING 是对象');
  eq(keysOf(x), '对象,引入,实验4_1,现象,半电池,电极判断,电子流向,离子迁移,负极反应,正极反应,总反应,思考与讨论,图注,caveat', 'GALVANIC_WORKING 键序列');
  has(x.对象, '原电池的工作原理', 'GALVANIC_WORKING.对象');
  has(x.引入, '化学电源都是依据原电池的原理制造', 'GALVANIC_WORKING.引入 记依据原理制造');
  has(x.引入, '电流会逐渐衰减', 'GALVANIC_WORKING.引入 记电流衰减');
  has(x.实验4_1, 'ZnSO4 溶液', 'GALVANIC_WORKING.实验4_1 记 ZnSO4');
  has(x.实验4_1, 'CuSO4 溶液', 'GALVANIC_WORKING.实验4_1 记 CuSO4');
  has(x.实验4_1, '盐桥', 'GALVANIC_WORKING.实验4_1 记盐桥');
  has(x.实验4_1, '电流表', 'GALVANIC_WORKING.实验4_1 记电流表');
  has(x.现象, '电流表的指针发生偏转', 'GALVANIC_WORKING.现象 记指针偏转');
  has(x.现象, '取出盐桥', 'GALVANIC_WORKING.现象 记取出盐桥');
  has(x.现象, '回到零点', 'GALVANIC_WORKING.现象 记指针回零');
  has(x.半电池, '两个半电池', 'GALVANIC_WORKING.半电池 记两个半电池');
  has(x.半电池, '一个发生氧化反应', 'GALVANIC_WORKING.半电池 记氧化反应');
  has(x.电极判断, '锌铜原电池', 'GALVANIC_WORKING.电极判断 记锌铜原电池');
  has(x.电极判断, '锌一端为负极', 'GALVANIC_WORKING.电极判断 记锌为负极');
  has(x.电极判断, '铜一端为正极', 'GALVANIC_WORKING.电极判断 记铜为正极');
  has(x.电子流向, '电子由负极通过导线流向正极', 'GALVANIC_WORKING.电子流向 记电子流向');
  has(x.电子流向, 'Zn2+', 'GALVANIC_WORKING.电子流向 记 Zn2+');
  has(x.离子迁移, 'Cl- 移向 ZnSO4 溶液', 'GALVANIC_WORKING.离子迁移 记 Cl- 迁移');
  has(x.离子迁移, 'K+ 移向 CuSO4 溶液', 'GALVANIC_WORKING.离子迁移 记 K+ 迁移');
  has(x.离子迁移, '使氧化还原反应持续进行', 'GALVANIC_WORKING.离子迁移 记持续进行');
  has(x.负极反应, 'Zn - 2e- = Zn2+', 'GALVANIC_WORKING.负极反应 记反应式');
  has(x.负极反应, '氧化反应', 'GALVANIC_WORKING.负极反应 记氧化');
  has(x.正极反应, 'Cu2+ + 2e- = Cu', 'GALVANIC_WORKING.正极反应 记反应式');
  has(x.正极反应, '还原反应', 'GALVANIC_WORKING.正极反应 记还原');
  has(x.总反应, 'Zn + Cu2+ = Zn2+ + Cu', 'GALVANIC_WORKING.总反应 记总式');
  has(x.思考与讨论, '电子在导线中的运动方向', 'GALVANIC_WORKING.思考与讨论 记电子方向');
  has(x.思考与讨论, '离子方程式', 'GALVANIC_WORKING.思考与讨论 记离子方程式');
  has(x.图注, '图 4-1 锌铜原电池示意图', 'GALVANIC_WORKING.图注 记图 4-1');
  has(x.caveat, '电极反应式连排无换行', 'GALVANIC_WORKING.caveat 记连排');
  has(x.caveat, '图 4-1 原图未保留', 'GALVANIC_WORKING.caveat 记原图未保留');
  has(x.caveat, '溶液」二字为乱码', 'GALVANIC_WORKING.caveat 记乱码');
}
{
  const x = M.SALT_BRIDGE;
  obj(x, 'SALT_BRIDGE 是对象');
  eq(keysOf(x), '对象,组成,现象,离子迁移,caveat', 'SALT_BRIDGE 键序列');
  eq(x.对象, '盐桥', 'SALT_BRIDGE.对象');
  has(x.组成, 'KCl 饱和溶液', 'SALT_BRIDGE.组成 记 KCl 饱和溶液');
  has(x.组成, '琼脂', 'SALT_BRIDGE.组成 记琼脂');
  has(x.组成, '离子可在其中自由移动', 'SALT_BRIDGE.组成 记自由移动');
  has(x.现象, '回到零点', 'SALT_BRIDGE.现象 记指针回零');
  has(x.离子迁移, 'Cl- 移向 ZnSO4 溶液', 'SALT_BRIDGE.离子迁移 记 Cl- 迁移');
  has(x.离子迁移, 'K+ 移向 CuSO4 溶液', 'SALT_BRIDGE.离子迁移 记 K+ 迁移');
  has(x.caveat, '脚注', 'SALT_BRIDGE.caveat 记脚注来源');
}
{
  const x = M.GALVANIC_DESIGN;
  obj(x, 'GALVANIC_DESIGN 是对象');
  eq(keysOf(x), '对象,原理推广,输出能力,思考与讨论,局限,caveat', 'GALVANIC_DESIGN 键序列');
  eq(x.对象, '原电池的设计', 'GALVANIC_DESIGN.对象');
  has(x.原理推广, '自发进行的氧化还原反应', 'GALVANIC_DESIGN.原理推广 记自发氧化还原');
  has(x.原理推广, '设计成原电池', 'GALVANIC_DESIGN.原理推广 记设计成原电池');
  has(x.输出能力, '取决于组成原电池的反应物的氧化还原能力', 'GALVANIC_DESIGN.输出能力 记氧化还原能力');
  has(x.思考与讨论, '绘制反映原电池工作原理的示意图', 'GALVANIC_DESIGN.思考与讨论 记绘制示意图');
  has(x.思考与讨论, '电子的运动方向', 'GALVANIC_DESIGN.思考与讨论 记电子方向');
  has(x.局限, '电流会逐渐衰减', 'GALVANIC_DESIGN.局限 记电流衰减');
  has(x.caveat, '连排', 'GALVANIC_DESIGN.caveat 记连排');
}
{
  const x = M.CHEM_EQUATION_CONCEPT;
  obj(x, 'CHEM_EQUATION_CONCEPT 是对象');
  eq(keysOf(x), '对象,引入,两方面要求,守恒举例,提醒,caveat', 'CHEM_EQUATION_CONCEPT 键序列');
  eq(x.对象, '化学方程式中的变化与守恒', 'CHEM_EQUATION_CONCEPT.对象');
  has(x.引入, '重要的化学语言', 'CHEM_EQUATION_CONCEPT.引入 记化学语言');
  has(x.引入, '离子方程式', 'CHEM_EQUATION_CONCEPT.引入 记离子方程式');
  has(x.引入, '热化学方程式', 'CHEM_EQUATION_CONCEPT.引入 记热化学方程式');
  has(x.引入, '电极反应式', 'CHEM_EQUATION_CONCEPT.引入 记电极反应式');
  has(x.两方面要求, '符合化学反应的事实', 'CHEM_EQUATION_CONCEPT.两方面要求 记反应事实');
  has(x.两方面要求, '质量守恒定律', 'CHEM_EQUATION_CONCEPT.两方面要求 记质量守恒');
  has(x.两方面要求, '能量守恒', 'CHEM_EQUATION_CONCEPT.两方面要求 记能量守恒');
  has(x.守恒举例, '离子电荷的守恒', 'CHEM_EQUATION_CONCEPT.守恒举例 记电荷守恒');
  has(x.守恒举例, '电子的转移与守恒', 'CHEM_EQUATION_CONCEPT.守恒举例 记电子守恒');
  has(x.提醒, '变化与守恒观念', 'CHEM_EQUATION_CONCEPT.提醒 记观念');
  has(x.caveat, '方法提炼栏', 'CHEM_EQUATION_CONCEPT.caveat 记方法提炼栏');
}

/* ===== 3. 化学电源 ===== */
{
  const x = M.CHEMICAL_POWER_SOURCE;
  obj(x, 'CHEMICAL_POWER_SOURCE 是对象');
  eq(keysOf(x), '对象,英文,分类,雏形,应用,优点,评判指标,选择倾向,复杂性,图注,caveat', 'CHEMICAL_POWER_SOURCE 键序列');
  eq(x.对象, '化学电源', 'CHEMICAL_POWER_SOURCE.对象');
  eq(x.英文, 'chemical power source', 'CHEMICAL_POWER_SOURCE.英文');
  has(x.分类, '一次电池', 'CHEMICAL_POWER_SOURCE.分类 记一次电池');
  has(x.分类, '二次电池', 'CHEMICAL_POWER_SOURCE.分类 记二次电池');
  has(x.分类, '燃料电池', 'CHEMICAL_POWER_SOURCE.分类 记燃料电池');
  has(x.雏形, '原电池是各种化学电源的雏形', 'CHEMICAL_POWER_SOURCE.雏形');
  has(x.应用, '移动电话', 'CHEMICAL_POWER_SOURCE.应用 记移动电话');
  has(x.应用, '卫星', 'CHEMICAL_POWER_SOURCE.应用 记卫星');
  has(x.优点, '方便携带', 'CHEMICAL_POWER_SOURCE.优点 记携带');
  has(x.优点, '能量转化效率较高', 'CHEMICAL_POWER_SOURCE.优点 记转化效率');
  has(x.优点, '供能稳定可靠', 'CHEMICAL_POWER_SOURCE.优点 记供能稳定');
  has(x.评判指标, '比能量', 'CHEMICAL_POWER_SOURCE.评判指标 记比能量');
  has(x.评判指标, '比功率', 'CHEMICAL_POWER_SOURCE.评判指标 记比功率');
  has(x.评判指标, '可储存时间的长短', 'CHEMICAL_POWER_SOURCE.评判指标 记储存时间');
  has(x.选择倾向, '质量小', 'CHEMICAL_POWER_SOURCE.选择倾向 记质量小');
  has(x.选择倾向, '输出功率大', 'CHEMICAL_POWER_SOURCE.选择倾向 记功率大');
  has(x.复杂性, '添加其他成分', 'CHEMICAL_POWER_SOURCE.复杂性 记添加成分');
  has(x.图注, '图 4-2 化学电源及其应用', 'CHEMICAL_POWER_SOURCE.图注');
  has(x.caveat, 'chemical power source', 'CHEMICAL_POWER_SOURCE.caveat 记英文插入');
  has(x.caveat, '「这种」一词被拆成两行', 'CHEMICAL_POWER_SOURCE.caveat 记断行');
}
{
  const x = M.PRIMARY_BATTERY;
  obj(x, 'PRIMARY_BATTERY 是对象');
  eq(keysOf(x), '对象,英文,定义,干电池,品种,碱性锌锰构造,负极反应,正极反应,总反应,优点,图注,caveat', 'PRIMARY_BATTERY 键序列');
  eq(x.对象, '一次电池', 'PRIMARY_BATTERY.对象');
  eq(x.英文, 'dry battery', 'PRIMARY_BATTERY.英文');
  has(x.定义, '放电后不可再充电', 'PRIMARY_BATTERY.定义 记不可再充电');
  has(x.定义, '逐渐被消耗', 'PRIMARY_BATTERY.定义 记被消耗');
  has(x.干电池, '胶状', 'PRIMARY_BATTERY.干电池 记胶状');
  has(x.干电池, '不流动', 'PRIMARY_BATTERY.干电池 记不流动');
  has(x.品种, '普通锌锰电池', 'PRIMARY_BATTERY.品种 记普通锌锰');
  has(x.品种, '碱性锌锰电池', 'PRIMARY_BATTERY.品种 记碱性锌锰');
  has(x.品种, '锌银电池', 'PRIMARY_BATTERY.品种 记锌银');
  has(x.碱性锌锰构造, 'Zn 一端作负极', 'PRIMARY_BATTERY.碱性锌锰构造 记 Zn 负极');
  has(x.碱性锌锰构造, 'MnO2 一端作正极', 'PRIMARY_BATTERY.碱性锌锰构造 记 MnO2 正极');
  has(x.碱性锌锰构造, 'KOH', 'PRIMARY_BATTERY.碱性锌锰构造 记 KOH');
  has(x.负极反应, 'Zn + 2OH- - 2e- = Zn(OH)2', 'PRIMARY_BATTERY.负极反应');
  has(x.正极反应, 'MnO2 + H2O + e- = MnO(OH) + OH-', 'PRIMARY_BATTERY.正极反应');
  has(x.总反应, 'Zn + 2MnO2 + 2H2O', 'PRIMARY_BATTERY.总反应');
  has(x.优点, '比能量和可储存时间均有所提高', 'PRIMARY_BATTERY.优点 记比能量提高');
  has(x.优点, '升级换代产品', 'PRIMARY_BATTERY.优点 记升级换代');
  has(x.图注, '图 4-3 碱性锌锰电池的构造示意图', 'PRIMARY_BATTERY.图注');
  has(x.caveat, 'dry battery', 'PRIMARY_BATTERY.caveat 记英文插入');
  has(x.caveat, '「一」被英文术语挤掉', 'PRIMARY_BATTERY.caveat 记一字丢失');
  has(x.caveat, '正极—总反应—负极', 'PRIMARY_BATTERY.caveat 记反应式顺序');
}
{
  const x = M.SECONDARY_BATTERY;
  obj(x, 'SECONDARY_BATTERY 是对象');
  eq(keysOf(x), '对象,英文,定义,铅酸构造,放电负极,放电正极,放电总反应,充电,优点,缺点,回收,新型,图注,caveat', 'SECONDARY_BATTERY 键序列');
  eq(x.对象, '二次电池', 'SECONDARY_BATTERY.对象');
  eq(x.英文, 'accumulator', 'SECONDARY_BATTERY.英文');
  has(x.定义, '可充电电池', 'SECONDARY_BATTERY.定义 记可充电');
  has(x.定义, '蓄电池', 'SECONDARY_BATTERY.定义 记蓄电池');
  has(x.定义, '反复使用', 'SECONDARY_BATTERY.定义 记反复使用');
  has(x.铅酸构造, '栅状极板', 'SECONDARY_BATTERY.铅酸构造 记栅状极板');
  has(x.铅酸构造, 'PbO2', 'SECONDARY_BATTERY.铅酸构造 记 PbO2');
  has(x.铅酸构造, '稀硫酸', 'SECONDARY_BATTERY.铅酸构造 记稀硫酸');
  has(x.放电负极, 'Pb + SO42- - 2e- = PbSO4', 'SECONDARY_BATTERY.放电负极');
  has(x.放电正极, 'PbO2 + 4H+ + SO42- + 2e- = PbSO4 + 2H2O', 'SECONDARY_BATTERY.放电正极');
  has(x.放电总反应, 'Pb + PbO2 + 2H2SO4 = 2PbSO4 + 2H2O', 'SECONDARY_BATTERY.放电总反应');
  has(x.充电, '充电过程与其放电过程相反', 'SECONDARY_BATTERY.充电 记相反');
  has(x.优点, '电压稳定', 'SECONDARY_BATTERY.优点 记电压稳定');
  has(x.优点, '价格低廉', 'SECONDARY_BATTERY.优点 记价格低廉');
  has(x.优点, '汽车用电系统', 'SECONDARY_BATTERY.优点 记汽车');
  has(x.缺点, '比能量低', 'SECONDARY_BATTERY.缺点 记比能量低');
  has(x.缺点, '笨重', 'SECONDARY_BATTERY.缺点 记笨重');
  has(x.回收, '重金属', 'SECONDARY_BATTERY.回收 记重金属');
  has(x.回收, '减少环境污染', 'SECONDARY_BATTERY.回收 记减少污染');
  has(x.新型, '镍氢电池', 'SECONDARY_BATTERY.新型 记镍氢电池');
  has(x.新型, '锂离子电池', 'SECONDARY_BATTERY.新型 记锂离子电池');
  has(x.图注, '图 4-4 铅酸蓄电池的构造示意图', 'SECONDARY_BATTERY.图注');
  has(x.caveat, 'accumulator', 'SECONDARY_BATTERY.caveat 记英文插入');
  has(x.caveat, '放电三个反应式连排无换行', 'SECONDARY_BATTERY.caveat 记连排');
}
{
  const x = M.LITHIUM_ION_BATTERY;
  obj(x, 'LITHIUM_ION_BATTERY 是对象');
  eq(keysOf(x), '对象,特点,负极材料,正极材料,电解质,放电负极,放电正极,总反应,充放电迁移,储能电站,图注,caveat', 'LITHIUM_ION_BATTERY 键序列');
  eq(x.对象, '锂离子电池', 'LITHIUM_ION_BATTERY.对象');
  has(x.特点, '质量小', 'LITHIUM_ION_BATTERY.特点 记质量小');
  has(x.特点, '体积小', 'LITHIUM_ION_BATTERY.特点 记体积小');
  has(x.特点, '储存和输出能量大', 'LITHIUM_ION_BATTERY.特点 记储能大');
  has(x.特点, '智能手机', 'LITHIUM_ION_BATTERY.特点 记智能手机');
  has(x.特点, '电动汽车', 'LITHIUM_ION_BATTERY.特点 记电动汽车');
  has(x.负极材料, '嵌锂石墨', 'LITHIUM_ION_BATTERY.负极材料 记嵌锂石墨');
  has(x.正极材料, 'LiCoO2', 'LITHIUM_ION_BATTERY.正极材料 记 LiCoO2');
  has(x.正极材料, '钴酸锂', 'LITHIUM_ION_BATTERY.正极材料 记钴酸锂');
  has(x.电解质, 'LiPF6', 'LITHIUM_ION_BATTERY.电解质 记 LiPF6');
  has(x.电解质, '六氟磷酸锂', 'LITHIUM_ION_BATTERY.电解质 记六氟磷酸锂');
  has(x.电解质, '碳酸酯溶液', 'LITHIUM_ION_BATTERY.电解质 记碳酸酯');
  has(x.放电负极, 'LixCy - xe- = xLi+ + Cy', 'LITHIUM_ION_BATTERY.放电负极');
  has(x.放电正极, 'Li1-xCoO2 + xLi+ + xe- = LiCoO2', 'LITHIUM_ION_BATTERY.放电正极');
  has(x.总反应, 'LixCy + Li1-xCoO2 = LiCoO2 + Cy', 'LITHIUM_ION_BATTERY.总反应');
  has(x.充放电迁移, '脱嵌', 'LITHIUM_ION_BATTERY.充放电迁移 记脱嵌');
  has(x.充放电迁移, '嵌入石墨中', 'LITHIUM_ION_BATTERY.充放电迁移 记嵌入石墨');
  has(x.充放电迁移, '往返于电池的正极、负极之间', 'LITHIUM_ION_BATTERY.充放电迁移 记往返');
  has(x.储能电站, '用电低谷时充电', 'LITHIUM_ION_BATTERY.储能电站 记低谷充电');
  has(x.储能电站, '用电高峰时放电', 'LITHIUM_ION_BATTERY.储能电站 记高峰放电');
  has(x.图注, '图 4-5 锂离子电池储能电站', 'LITHIUM_ION_BATTERY.图注');
  has(x.caveat, '双栏排版', 'LITHIUM_ION_BATTERY.caveat 记双栏');
}
{
  const x = M.FUEL_CELL;
  obj(x, 'FUEL_CELL 是对象');
  eq(keysOf(x), '对象,英文,定义,特点,思考与讨论,氢氧构造,负极反应,正极反应,总反应,燃料种类,转化率,优势,图注,caveat', 'FUEL_CELL 键序列');
  eq(x.对象, '燃料电池', 'FUEL_CELL.对象');
  eq(x.英文, 'fuel cell', 'FUEL_CELL.英文');
  has(x.定义, '连续地将燃料和氧化剂', 'FUEL_CELL.定义 记连续供给');
  has(x.定义, '化学能直接转化为电能', 'FUEL_CELL.定义 记直接转化');
  has(x.特点, '活性物质储存在电池内部', 'FUEL_CELL.特点 记活性物质内储');
  has(x.特点, '限制了电池的容量', 'FUEL_CELL.特点 记限制容量');
  has(x.特点, '生成物不断地被排出', 'FUEL_CELL.特点 记排出生成物');
  has(x.思考与讨论, '电解水可以得到氢气和氧气', 'FUEL_CELL.思考与讨论 记电解水');
  has(x.思考与讨论, '能量转化与守恒', 'FUEL_CELL.思考与讨论 记能量守恒');
  has(x.氢氧构造, '铂作电极材料', 'FUEL_CELL.氢氧构造 记铂电极');
  has(x.氢氧构造, '质子交换膜', 'FUEL_CELL.氢氧构造 记质子交换膜');
  has(x.氢氧构造, '负极室通入 H2', 'FUEL_CELL.氢氧构造 记负极通 H2');
  has(x.氢氧构造, '正极室通入 O2', 'FUEL_CELL.氢氧构造 记正极通 O2');
  has(x.负极反应, 'H2 - 2e- = 2H+', 'FUEL_CELL.负极反应');
  has(x.正极反应, '1/2 O2 + 2H+ + 2e- = H2O', 'FUEL_CELL.正极反应');
  has(x.总反应, 'H2 + 1/2 O2 = H2O', 'FUEL_CELL.总反应');
  has(x.燃料种类, '烃', 'FUEL_CELL.燃料种类 记烃');
  has(x.燃料种类, '肼', 'FUEL_CELL.燃料种类 记肼');
  has(x.燃料种类, '甲醇', 'FUEL_CELL.燃料种类 记甲醇');
  has(x.燃料种类, '氨', 'FUEL_CELL.燃料种类 记氨');
  has(x.转化率, '超过 80%', 'FUEL_CELL.转化率 记 80%');
  has(x.转化率, '30% 多', 'FUEL_CELL.转化率 记 30%');
  has(x.转化率, '火力发电', 'FUEL_CELL.转化率 记火力发电');
  has(x.优势, '绿色发电站', 'FUEL_CELL.优势 记绿色发电站');
  has(x.优势, '污染物的少排放甚至零排放', 'FUEL_CELL.优势 记零排放');
  has(x.图注, '图 4-6 车用燃料电池示意图', 'FUEL_CELL.图注 记图 4-6');
  has(x.图注, '图 4-7 氢氧燃料电池工作原理示意图', 'FUEL_CELL.图注 记图 4-7');
  has(x.caveat, 'fuel cell', 'FUEL_CELL.caveat 记英文插入');
  has(x.caveat, '分数线丢失', 'FUEL_CELL.caveat 记分数线丢失');
}
{
  const x = M.HISTORY_FIRST_BATTERY;
  obj(x, 'HISTORY_FIRST_BATTERY 是对象');
  eq(keysOf(x), '对象,伽法尼,动物电,伏打体验,伏打猜想,伏打实验,起电序列,伏打电堆,意义,图注,caveat', 'HISTORY_FIRST_BATTERY 键序列');
  eq(x.对象, '历史上第一个化学电源', 'HISTORY_FIRST_BATTERY.对象');
  has(x.伽法尼, '1789 年', 'HISTORY_FIRST_BATTERY.伽法尼 记 1789');
  has(x.伽法尼, '青蛙腿', 'HISTORY_FIRST_BATTERY.伽法尼 记青蛙腿');
  has(x.伽法尼, '抽搐', 'HISTORY_FIRST_BATTERY.伽法尼 记抽搐');
  has(x.动物电, '肌肉收缩作用', 'HISTORY_FIRST_BATTERY.动物电 记肌肉收缩');
  has(x.伏打体验, '锡箔', 'HISTORY_FIRST_BATTERY.伏打体验 记锡箔');
  has(x.伏打体验, '满口酸味', 'HISTORY_FIRST_BATTERY.伏打体验 记酸味');
  has(x.伏打猜想, '受到了电刺激产生的', 'HISTORY_FIRST_BATTERY.伏打猜想 记电刺激');
  has(x.伏打实验, '1792~1796', 'HISTORY_FIRST_BATTERY.伏打实验 记年份');
  has(x.伏打实验, '两种不同的金属接触', 'HISTORY_FIRST_BATTERY.伏打实验 记两种金属');
  has(x.伏打实验, '验电器', 'HISTORY_FIRST_BATTERY.伏打实验 记验电器');
  has(x.起电序列, '锌、铅、锡、铁、铜、银和金', 'HISTORY_FIRST_BATTERY.起电序列 记序列');
  has(x.起电序列, '位于序列前面的带负电', 'HISTORY_FIRST_BATTERY.起电序列 记前带负电');
  has(x.起电序列, '金属活动性顺序', 'HISTORY_FIRST_BATTERY.起电序列 记活动性顺序');
  has(x.伏打电堆, '1799 年', 'HISTORY_FIRST_BATTERY.伏打电堆 记 1799');
  has(x.伏打电堆, '稳恒电源', 'HISTORY_FIRST_BATTERY.伏打电堆 记稳恒电源');
  has(x.意义, '促进了新元素的发现', 'HISTORY_FIRST_BATTERY.意义 记新元素');
  has(x.意义, '1807 年', 'HISTORY_FIRST_BATTERY.意义 记 1807');
  has(x.意义, '戴维', 'HISTORY_FIRST_BATTERY.意义 记戴维');
  has(x.图注, '图 4-8 伏打电堆示意图', 'HISTORY_FIRST_BATTERY.图注 记图 4-8');
  has(x.图注, '湿布片', 'HISTORY_FIRST_BATTERY.图注 记湿布片');
  has(x.caveat, '双栏排版', 'HISTORY_FIRST_BATTERY.caveat 记双栏');
}
{
  const x = M.SECTION1_EXERCISES;
  obj(x, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  eq(x.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
  arr(x.items, 'SECTION1_EXERCISES.items 非空数组');
  eq(x.items.length, 7, 'SECTION1_EXERCISES.items 七题');
  has(x.items[0], '活动性由强到弱', '第一节第 1 题 记活动性顺序');
  has(x.items[0], 'a 是负极', '第一节第 1 题 记 a 负极');
  has(x.items[1], '盐桥', '第一节第 2 题 记盐桥');
  has(x.items[1], 'ZnSO4 溶液', '第一节第 2 题 记 ZnSO4');
  has(x.items[2], 'Zn + 2MnO2 + 2H2O', '第一节第 3 题 记碱性锌锰总反应');
  has(x.items[3], 'Mg-AgCl', '第一节第 4 题 记 Mg-AgCl');
  has(x.items[3], '贮备电池', '第一节第 4 题 记贮备电池');
  has(x.items[4], '甲醇', '第一节第 5 题 记甲醇');
  has(x.items[4], '燃料电池', '第一节第 5 题 记燃料电池');
  has(x.items[5], '普通锌锰电池', '第一节第 6 题 记普通锌锰');
  has(x.items[5], 'NH4Cl', '第一节第 6 题 记 NH4Cl');
  has(x.items[6], '氢氧燃料电池', '第一节第 7 题 记氢氧燃料电池');
  has(x.items[6], '生物燃料电池', '第一节第 7 题 记生物燃料电池');
  has(x.caveat, '填空横线被吞', 'SECTION1_EXERCISES.caveat 记横线被吞');
  has(x.caveat, '错行结构', 'SECTION1_EXERCISES.caveat 记错行');
}

/* ===== 4. 电解原理与阳极阴极 ===== */
{
  const x = M.ELECTROLYSIS_PRINCIPLE;
  obj(x, 'ELECTROLYSIS_PRINCIPLE 是对象');
  eq(keysOf(x), '对象,引入,实验4_2,现象,结论,电离,通电前,通电时,放电,阳极反应,阴极反应,总反应,电解定义,电解池定义,本质,思考与讨论,图注,caveat', 'ELECTROLYSIS_PRINCIPLE 键序列');
  has(x.对象, '电解原理', 'ELECTROLYSIS_PRINCIPLE.对象');
  has(x.引入, '原电池是把化学能直接转化为电能', 'ELECTROLYSIS_PRINCIPLE.引入 记原电池');
  has(x.引入, '电解池则是把电能直接转化为化学能', 'ELECTROLYSIS_PRINCIPLE.引入 记电解池');
  has(x.引入, '通电条件下水分解生成氧气和氢气', 'ELECTROLYSIS_PRINCIPLE.引入 记电解水');
  has(x.实验4_2, 'U 形管', 'ELECTROLYSIS_PRINCIPLE.实验4_2 记 U 形管');
  has(x.实验4_2, '质量分数为 25%', 'ELECTROLYSIS_PRINCIPLE.实验4_2 记 25%');
  has(x.实验4_2, 'CuCl2 溶液', 'ELECTROLYSIS_PRINCIPLE.实验4_2 记 CuCl2');
  has(x.实验4_2, '石墨棒', 'ELECTROLYSIS_PRINCIPLE.实验4_2 记石墨棒');
  has(x.实验4_2, '碘化钾淀粉试纸', 'ELECTROLYSIS_PRINCIPLE.实验4_2 记碘化钾淀粉试纸');
  has(x.现象, '覆盖一层红色的铜', 'ELECTROLYSIS_PRINCIPLE.现象 记红色铜');
  has(x.现象, '气泡产生', 'ELECTROLYSIS_PRINCIPLE.现象 记气泡');
  has(x.现象, '试纸变成蓝色', 'ELECTROLYSIS_PRINCIPLE.现象 记变蓝');
  has(x.现象, '产生的是氯气', 'ELECTROLYSIS_PRINCIPLE.现象 记氯气');
  has(x.结论, '生成了 Cu 和 Cl2', 'ELECTROLYSIS_PRINCIPLE.结论 记产物');
  has(x.电离, 'CuCl2 = Cu2+ + 2Cl-', 'ELECTROLYSIS_PRINCIPLE.电离 记电离式');
  has(x.通电前, '作自由运动', 'ELECTROLYSIS_PRINCIPLE.通电前 记自由运动');
  has(x.通电时, '改作定向运动', 'ELECTROLYSIS_PRINCIPLE.通电时 记定向运动');
  has(x.通电时, '阴离子（Cl-）向阳极', 'ELECTROLYSIS_PRINCIPLE.通电时 记阴离子向阳极');
  has(x.通电时, '阳离子（Cu2+）向阴极', 'ELECTROLYSIS_PRINCIPLE.通电时 记阳离子向阴极');
  has(x.放电, '这个过程叫做放电', 'ELECTROLYSIS_PRINCIPLE.放电 记放电定义');
  has(x.阳极反应, '2Cl- - 2e- = Cl2↑', 'ELECTROLYSIS_PRINCIPLE.阳极反应');
  has(x.阳极反应, '氧化反应', 'ELECTROLYSIS_PRINCIPLE.阳极反应 记氧化');
  has(x.阴极反应, 'Cu2+ + 2e- = Cu', 'ELECTROLYSIS_PRINCIPLE.阴极反应');
  has(x.阴极反应, '还原反应', 'ELECTROLYSIS_PRINCIPLE.阴极反应 记还原');
  has(x.总反应, 'Cu2+ + 2Cl- = Cu + Cl2↑', 'ELECTROLYSIS_PRINCIPLE.总反应');
  has(x.电解定义, '使电流通过电解质溶液', 'ELECTROLYSIS_PRINCIPLE.电解定义 记电流通过');
  has(x.电解定义, '熔融电解质', 'ELECTROLYSIS_PRINCIPLE.电解定义 记熔融电解质');
  has(x.电解池定义, '将电能转化为化学能的装置', 'ELECTROLYSIS_PRINCIPLE.电解池定义 记能量转化');
  has(x.电解池定义, '电解槽', 'ELECTROLYSIS_PRINCIPLE.电解池定义 记电解槽');
  has(x.本质, '还原剂', 'ELECTROLYSIS_PRINCIPLE.本质 记还原剂');
  has(x.本质, '电子转移给了氧化剂', 'ELECTROLYSIS_PRINCIPLE.本质 记电子转移');
  has(x.思考与讨论, '绘制反映电解池工作原理的示意图', 'ELECTROLYSIS_PRINCIPLE.思考与讨论 记绘制示意图');
  has(x.思考与讨论, '迁移方向', 'ELECTROLYSIS_PRINCIPLE.思考与讨论 记迁移方向');
  has(x.图注, '图 4-9 氯化铜溶液的电解', 'ELECTROLYSIS_PRINCIPLE.图注 记图 4-9');
  has(x.图注, '图 4-10 通电前后氯化铜溶液中离子移动示意图', 'ELECTROLYSIS_PRINCIPLE.图注 记图 4-10');
  has(x.caveat, 'electrolysis', 'ELECTROLYSIS_PRINCIPLE.caveat 记英文插入');
  has(x.caveat, '电极反应式连排无换行', 'ELECTROLYSIS_PRINCIPLE.caveat 记连排');
  has(x.caveat, '标签乱码', 'ELECTROLYSIS_PRINCIPLE.caveat 记乱码');
}
{
  const x = M.ANODE_CATHODE_DEF;
  obj(x, 'ANODE_CATHODE_DEF 是对象');
  eq(keysOf(x), '对象,规定,阳极,阴极,辨析,caveat', 'ANODE_CATHODE_DEF 键序列');
  eq(x.对象, '阳极与阴极的规定', 'ANODE_CATHODE_DEF.对象');
  has(x.规定, '发生氧化反应的为阳极', 'ANODE_CATHODE_DEF.规定 记氧化为阳极');
  has(x.规定, '发生还原反应的为阴极', 'ANODE_CATHODE_DEF.规定 记还原为阴极');
  has(x.阳极, '与直流电源的正极相连', 'ANODE_CATHODE_DEF.阳极 记连正极');
  has(x.阳极, '阴离子向阳极迁移', 'ANODE_CATHODE_DEF.阳极 记阴离子迁移');
  has(x.阴极, '与直流电源的负极相连', 'ANODE_CATHODE_DEF.阴极 记连负极');
  has(x.阴极, '阳离子向阴极迁移', 'ANODE_CATHODE_DEF.阴极 记阳离子迁移');
  has(x.辨析, '不是「与电源哪一极相连」', 'ANODE_CATHODE_DEF.辨析 记判据不是连接');
  has(x.辨析, '在原电池中负极（氧化）对应阳极', 'ANODE_CATHODE_DEF.辨析 记原电池对应');
  has(x.caveat, '脚注', 'ANODE_CATHODE_DEF.caveat 记脚注来源');
}
{
  const x = M.SYSTEM_THINKING;
  obj(x, 'SYSTEM_THINKING 是对象');
  eq(keysOf(x), '对象,系统定义,系统思想,异同,意义,caveat', 'SYSTEM_THINKING 键序列');
  has(x.对象, '电化学过程的系统思想与方法', 'SYSTEM_THINKING.对象');
  has(x.系统定义, '相互联系、相互作用的若干部分', 'SYSTEM_THINKING.系统定义 记相互联系');
  has(x.系统定义, '具有一定功能的整体', 'SYSTEM_THINKING.系统定义 记整体');
  has(x.系统定义, '原电池、电解池各自都可以看作一个系统', 'SYSTEM_THINKING.系统定义 记两个系统');
  has(x.系统思想, '分析与综合', 'SYSTEM_THINKING.系统思想 记分析综合');
  has(x.系统思想, '局部与整体', 'SYSTEM_THINKING.系统思想 记局部整体');
  has(x.异同, '装置构成是基本相同的', 'SYSTEM_THINKING.异同 记构成相同');
  has(x.异同, '定向迁移', 'SYSTEM_THINKING.异同 记定向迁移');
  has(x.异同, '原电池是系统发生化学反应对环境做电功', 'SYSTEM_THINKING.异同 记原电池做电功');
  has(x.异同, '环境对系统做电功', 'SYSTEM_THINKING.异同 记环境做电功');
  has(x.意义, '启发和帮助', 'SYSTEM_THINKING.意义 记启发');
  has(x.caveat, '方法提炼栏', 'SYSTEM_THINKING.caveat 记方法提炼栏');
}

/* ===== 5. 电解原理的应用 ===== */
{
  const x = M.CHLOR_ALKALI;
  obj(x, 'CHLOR_ALKALI 是对象');
  eq(keysOf(x), '对象,用途,离子种类,阳极,阴极,总反应,产品,电解槽,单元槽,图注,caveat', 'CHLOR_ALKALI 键序列');
  has(x.对象, '电解饱和食盐水', 'CHLOR_ALKALI.对象 记电解饱和食盐水');
  has(x.对象, '氯碱工业', 'CHLOR_ALKALI.对象 记氯碱工业');
  has(x.用途, '烧碱、氯气都是重要的化工原料', 'CHLOR_ALKALI.用途 记化工原料');
  has(x.离子种类, 'Na+、Cl-、H+、OH- 4 种', 'CHLOR_ALKALI.离子种类 记四种离子');
  has(x.离子种类, '改作定向运动', 'CHLOR_ALKALI.离子种类 记定向运动');
  has(x.阳极, 'Cl- 比 OH- 容易失去电子', 'CHLOR_ALKALI.阳极 记 Cl- 易失电子');
  has(x.阳极, '2Cl- - 2e- = Cl2↑', 'CHLOR_ALKALI.阳极 记反应式');
  has(x.阴极, 'H+ 比 Na+ 容易得到电子', 'CHLOR_ALKALI.阴极 记 H+ 易得电子');
  has(x.阴极, '2H2O + 2e- = H2↑ + 2OH-', 'CHLOR_ALKALI.阴极 记反应式');
  has(x.总反应, '2Cl- + 2H2O', 'CHLOR_ALKALI.总反应 记总式');
  has(x.产品, 'NaOH', 'CHLOR_ALKALI.产品 记 NaOH');
  has(x.产品, 'HCl', 'CHLOR_ALKALI.产品 记 HCl');
  has(x.电解槽, '离子交换膜电解槽', 'CHLOR_ALKALI.电解槽 记离子交换膜电解槽');
  has(x.电解槽, '16 个单元槽', 'CHLOR_ALKALI.电解槽 记 16 单元槽');
  has(x.单元槽, '阳极侧通入精制饱和 NaCl 溶液', 'CHLOR_ALKALI.单元槽 记阳极侧');
  has(x.单元槽, '阴极侧通入 H2O', 'CHLOR_ALKALI.单元槽 记阴极侧');
  has(x.单元槽, 'Na+ 与 H+ 通过离子交换膜迁移', 'CHLOR_ALKALI.单元槽 记离子迁移');
  has(x.图注, '图 4-11', 'CHLOR_ALKALI.图注 记图 4-11');
  has(x.图注, '图 4-12 离子交换膜电解槽', 'CHLOR_ALKALI.图注 记图 4-12');
  has(x.图注, '图 4-13', 'CHLOR_ALKALI.图注 记图 4-13');
  has(x.caveat, '产品标签被拆成零散行', 'CHLOR_ALKALI.caveat 记标签打散');
}
{
  const x = M.ELECTROPLATING;
  obj(x, 'ELECTROPLATING 是对象');
  eq(keysOf(x), '对象,电镀定义,英文,目的,镀层金属,电极安排,精炼原理,精炼电极,阳极泥,纯度,图注,caveat', 'ELECTROPLATING 键序列');
  has(x.对象, '电镀与电解精炼', 'ELECTROPLATING.对象 记电镀与精炼');
  has(x.电镀定义, '利用电解原理', 'ELECTROPLATING.电镀定义 记电解原理');
  has(x.电镀定义, '镀上一薄层其他金属或合金', 'ELECTROPLATING.电镀定义 记镀薄层');
  has(x.电镀定义, '加工工艺', 'ELECTROPLATING.电镀定义 记加工工艺');
  eq(x.英文, 'electroplating', 'ELECTROPLATING.英文');
  has(x.目的, '增强抗腐蚀能力', 'ELECTROPLATING.目的 记抗腐蚀');
  has(x.目的, '增加表面硬度和美观', 'ELECTROPLATING.目的 记硬度美观');
  has(x.镀层金属, '铬、镍、银', 'ELECTROPLATING.镀层金属 记铬镍银');
  has(x.镀层金属, '黄铜', 'ELECTROPLATING.镀层金属 记黄铜');
  has(x.电极安排, '待镀的金属制品一端作阴极', 'ELECTROPLATING.电极安排 记镀件作阴极');
  has(x.电极安排, '镀层金属一端作阳极', 'ELECTROPLATING.电极安排 记镀层金属作阳极');
  has(x.电极安排, '含有镀层金属离子的溶液作电镀液', 'ELECTROPLATING.电极安排 记电镀液');
  has(x.电极安排, '均匀、光洁而致密', 'ELECTROPLATING.电极安排 记镀层质量');
  has(x.精炼原理, '火法炼铜', 'ELECTROPLATING.精炼原理 记火法炼铜');
  has(x.精炼电极, '以待精炼的铜作阳极', 'ELECTROPLATING.精炼电极 记粗铜作阳极');
  has(x.精炼电极, '以纯铜作阴极', 'ELECTROPLATING.精炼电极 记纯铜作阴极');
  has(x.精炼电极, '硫酸铜溶液', 'ELECTROPLATING.精炼电极 记硫酸铜');
  has(x.阳极泥, '沉积在电解槽底部', 'ELECTROPLATING.阳极泥 记沉积底部');
  has(x.阳极泥, '提炼金、银等的重要原料', 'ELECTROPLATING.阳极泥 记提炼金银');
  has(x.纯度, '99.95% ~ 99.98%', 'ELECTROPLATING.纯度 记纯度区间');
  has(x.纯度, '电解铜', 'ELECTROPLATING.纯度 记电解铜');
  has(x.图注, '图 4-14 电镀', 'ELECTROPLATING.图注 记图 4-14');
  has(x.图注, '图 4-15 电解精炼铜车间', 'ELECTROPLATING.图注 记图 4-15');
  has(x.caveat, 'electroplating', 'ELECTROPLATING.caveat 记英文插入');
  has(x.caveat, '把「增强」一词拆成两行', 'ELECTROPLATING.caveat 记断词');
}
{
  const x = M.ELECTROMETALLURGY;
  obj(x, 'ELECTROMETALLURGY 是对象');
  eq(keysOf(x), '对象,英文,定义,原理,实例,阳极反应,阴极反应,总反应,装置,图注,caveat', 'ELECTROMETALLURGY 键序列');
  eq(x.对象, '电冶金', 'ELECTROMETALLURGY.对象');
  eq(x.英文, 'electrometallurgy', 'ELECTROMETALLURGY.英文');
  has(x.定义, '使矿石中的金属离子获得电子变成金属单质', 'ELECTROMETALLURGY.定义 记得电子');
  has(x.定义, 'Mn+ + ne- = M', 'ELECTROMETALLURGY.定义 记通式');
  has(x.原理, '通常极难被还原的活泼金属', 'ELECTROMETALLURGY.原理 记难还原');
  has(x.原理, '钠、钙、镁、铝', 'ELECTROMETALLURGY.原理 记四种金属');
  has(x.实例, '电解熔融氯化钠可以得到钠', 'ELECTROMETALLURGY.实例 记熔融氯化钠');
  has(x.实例, 'NaCl = Na+ + Cl-', 'ELECTROMETALLURGY.实例 记电离式');
  has(x.阳极反应, '2Cl- - 2e- = Cl2↑', 'ELECTROMETALLURGY.阳极反应');
  has(x.阴极反应, 'Na+ + e- = Na', 'ELECTROMETALLURGY.阴极反应');
  has(x.总反应, '2NaCl（熔融）', 'ELECTROMETALLURGY.总反应 记熔融条件');
  has(x.装置, '阴极环绕在阳极外面', 'ELECTROMETALLURGY.装置 记阴极环绕');
  has(x.装置, '隔膜隔开', 'ELECTROMETALLURGY.装置 记隔膜');
  has(x.装置, '液态钠', 'ELECTROMETALLURGY.装置 记液态钠');
  has(x.图注, '图 4-16 电解熔融氯化钠装置示意图', 'ELECTROMETALLURGY.图注');
  has(x.caveat, 'electrometallurgy', 'ELECTROMETALLURGY.caveat 记英文插入');
  has(x.caveat, 'n+ 上标丢失', 'ELECTROMETALLURGY.caveat 记上标丢失');
}
{
  const x = M.ELEMENT_DISCOVERY;
  obj(x, 'ELEMENT_DISCOVERY 是对象');
  eq(keysOf(x), '对象,表格,引言,caveat', 'ELEMENT_DISCOVERY 键序列');
  has(x.对象, '电解与元素的发现', 'ELEMENT_DISCOVERY.对象');
  arr(x.表格, 'ELEMENT_DISCOVERY.表格 非空数组');
  eq(x.表格.length, 6, 'ELEMENT_DISCOVERY.表格 六条');
  has(x.表格[0], '1807', '元素发现表 第 1 条记 1807');
  has(x.表格[0], '戴维', '元素发现表 第 1 条记戴维');
  has(x.表格[0], '钾', '元素发现表 第 1 条记钾');
  has(x.表格[1], '1808', '元素发现表 第 2 条记 1808');
  has(x.表格[1], '镁、钙、锶、钡', '元素发现表 第 2 条记四种金属');
  has(x.表格[2], '硼', '元素发现表 第 3 条记硼');
  has(x.表格[3], '1823', '元素发现表 第 4 条记 1823');
  has(x.表格[3], '贝采里乌斯', '元素发现表 第 4 条记贝采里乌斯');
  has(x.表格[3], '硅', '元素发现表 第 4 条记硅');
  has(x.表格[4], '1825', '元素发现表 第 5 条记 1825');
  has(x.表格[4], '奥斯特', '元素发现表 第 5 条记奥斯特');
  has(x.表格[4], '铝', '元素发现表 第 5 条记铝');
  has(x.表格[5], '1886', '元素发现表 第 6 条记 1886');
  has(x.表格[5], '莫瓦桑', '元素发现表 第 6 条记莫瓦桑');
  has(x.表格[5], '氟', '元素发现表 第 6 条记氟');
  has(x.表格[5], '诺贝尔化学奖', '元素发现表 第 6 条记诺奖');
  has(x.引言, '伏打电池的发明', 'ELEMENT_DISCOVERY.引言 记伏打电池');
  has(x.caveat, '表格结构完全丢失', 'ELEMENT_DISCOVERY.caveat 记表格丢失');
}
{
  const x = M.ELECTRO_ORGANIC_SYNTHESIS;
  obj(x, 'ELECTRO_ORGANIC_SYNTHESIS 是对象');
  eq(keysOf(x), '对象,定义,己二腈,阳极反应,阴极反应,总反应,优点,caveat', 'ELECTRO_ORGANIC_SYNTHESIS 键序列');
  eq(x.对象, '电有机合成', 'ELECTRO_ORGANIC_SYNTHESIS.对象');
  has(x.定义, '许多有机化学反应包含电子的转移', 'ELECTRO_ORGANIC_SYNTHESIS.定义 记电子转移');
  has(x.定义, '在电解池中进行', 'ELECTRO_ORGANIC_SYNTHESIS.定义 记电解池');
  has(x.己二腈, '尼龙-66', 'ELECTRO_ORGANIC_SYNTHESIS.己二腈 记尼龙-66');
  has(x.己二腈, '丙烯', 'ELECTRO_ORGANIC_SYNTHESIS.己二腈 记丙烯');
  has(x.己二腈, '丙烯腈', 'ELECTRO_ORGANIC_SYNTHESIS.己二腈 记丙烯腈');
  has(x.阳极反应, 'H2O - 2e- = 1/2 O2↑ + 2H+', 'ELECTRO_ORGANIC_SYNTHESIS.阳极反应');
  has(x.阴极反应, '2CH2=CHCN + 2H+ + 2e-', 'ELECTRO_ORGANIC_SYNTHESIS.阴极反应');
  has(x.总反应, '2CH2=CHCN + H2O', 'ELECTRO_ORGANIC_SYNTHESIS.总反应');
  has(x.优点, '电解反应条件温和', 'ELECTRO_ORGANIC_SYNTHESIS.优点 记条件温和');
  has(x.优点, '反应试剂纯净', 'ELECTRO_ORGANIC_SYNTHESIS.优点 记试剂纯净');
  has(x.优点, '生产效率高', 'ELECTRO_ORGANIC_SYNTHESIS.优点 记效率高');
  has(x.caveat, '双栏排版', 'ELECTRO_ORGANIC_SYNTHESIS.caveat 记双栏');
  has(x.caveat, '分数线丢失', 'ELECTRO_ORGANIC_SYNTHESIS.caveat 记分数线丢失');
}
{
  const x = M.SECTION2_EXERCISES;
  obj(x, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  eq(x.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
  arr(x.items, 'SECTION2_EXERCISES.items 非空数组');
  eq(x.items.length, 9, 'SECTION2_EXERCISES.items 九题');
  has(x.items[0], '电解熔融氯化钙', '第二节第 1 题 记熔融氯化钙');
  has(x.items[0], '氢氧化钠溶液', '第二节第 1 题 记氢氧化钠溶液');
  has(x.items[1], '电解精炼铜与电镀铜', '第二节第 2 题 记精炼与电镀对比');
  has(x.items[2], '镀镍', '第二节第 3 题 记镀镍');
  has(x.items[2], '硫酸镍溶液', '第二节第 3 题 记硫酸镍');
  has(x.items[3], '与电源正极相连的是阳极', '第二节第 4 题 记阳极定义');
  has(x.items[3], '在阴极上发生氧化反应', '第二节第 4 题 记错误项');
  has(x.items[4], '粗铜提纯', '第二节第 5 题 记粗铜提纯');
  has(x.items[4], '阳极泥', '第二节第 5 题 记阳极泥');
  has(x.items[5], '含铬废水', '第二节第 6 题 记含铬废水');
  has(x.items[5], 'Cr2O72-', '第二节第 6 题 记 Cr2O72-');
  has(x.items[5], '12 mol 电子', '第二节第 6 题 记 12 mol 电子');
  has(x.items[6], '铅酸蓄电池充电', '第二节第 7 题 记充电反应');
  has(x.items[7], '1.12 L', '第二节第 8 题 记 1.12 L');
  has(x.items[7], '标准状况', '第二节第 8 题 记标准状况');
  has(x.items[8], 'MCl2', '第二节第 9 题 记 MCl2');
  has(x.items[8], '3.2 g', '第二节第 9 题 记 3.2 g');
  has(x.caveat, '上标全部丢失', 'SECTION2_EXERCISES.caveat 记上标丢失');
}

/* ===== 6. 金属的腐蚀 ===== */
{
  const x = M.CORROSION_INTRO;
  obj(x, 'CORROSION_INTRO 是对象');
  eq(keysOf(x), '对象,现象,危害,意义,图注,caveat', 'CORROSION_INTRO 键序列');
  has(x.对象, '金属腐蚀的现象与危害', 'CORROSION_INTRO.对象');
  has(x.现象, '钢铁制品生锈', 'CORROSION_INTRO.现象 记钢铁生锈');
  has(x.现象, '铜制品长出铜绿', 'CORROSION_INTRO.现象 记铜绿');
  has(x.现象, '常常是自发进行的', 'CORROSION_INTRO.现象 记自发进行');
  has(x.危害, '外形、色泽及机械性能', 'CORROSION_INTRO.危害 记三方面变化');
  has(x.危害, '精度和灵敏度降低', 'CORROSION_INTRO.危害 记精度降低');
  has(x.危害, '坍塌', 'CORROSION_INTRO.危害 记坍塌');
  has(x.危害, '泄漏', 'CORROSION_INTRO.危害 记泄漏');
  has(x.意义, '采取有效措施防止金属腐蚀', 'CORROSION_INTRO.意义 记防止腐蚀');
  has(x.图注, '图 4-17、图 4-18 金属腐蚀现象', 'CORROSION_INTRO.图注');
  has(x.caveat, '把「金属」一词拆成两行', 'CORROSION_INTRO.caveat 记断词');
}
{
  const x = M.CORROSION_DEFINITION;
  obj(x, 'CORROSION_DEFINITION 是对象');
  eq(keysOf(x), '对象,定义,化学腐蚀,化学腐蚀例,温度影响,英文,caveat', 'CORROSION_DEFINITION 键序列');
  has(x.对象, '金属的腐蚀与化学腐蚀', 'CORROSION_DEFINITION.对象');
  has(x.定义, '金属或合金与周围的气体或液体发生氧化还原反应', 'CORROSION_DEFINITION.定义 记氧化还原');
  has(x.定义, '引起损耗的现象', 'CORROSION_DEFINITION.定义 记损耗');
  has(x.定义, '一般可分为化学腐蚀和电化学腐蚀', 'CORROSION_DEFINITION.定义 记两类');
  has(x.化学腐蚀, '直接反应而引起的腐蚀', 'CORROSION_DEFINITION.化学腐蚀 记直接反应');
  has(x.化学腐蚀, 'O2、Cl2、SO2', 'CORROSION_DEFINITION.化学腐蚀 记三种物质');
  has(x.化学腐蚀例, '铁与氯气直接反应', 'CORROSION_DEFINITION.化学腐蚀例 记铁与氯气');
  has(x.化学腐蚀例, '含硫化合物', 'CORROSION_DEFINITION.化学腐蚀例 记含硫化合物');
  has(x.温度影响, '温度对化学腐蚀的影响很大', 'CORROSION_DEFINITION.温度影响 记温度影响');
  has(x.温度影响, 'FeO、Fe2O3、Fe3O4', 'CORROSION_DEFINITION.温度影响 记三种氧化物');
  eq(x.英文, 'chemical corrosion', 'CORROSION_DEFINITION.英文');
  has(x.caveat, '「钢」字丢失', 'CORROSION_DEFINITION.caveat 记丢字');
}
{
  const x = M.ELECTROCHEMICAL_CORROSION;
  obj(x, 'ELECTROCHEMICAL_CORROSION 是对象');
  eq(keysOf(x), '对象,定义,英文,典型,分类,析氢条件,析氢负极,析氢正极,析氢总反应,吸氧条件,吸氧负极,吸氧正极,吸氧总反应,铁锈,两者关系,图注,caveat', 'ELECTROCHEMICAL_CORROSION 键序列');
  has(x.对象, '电化学腐蚀', 'ELECTROCHEMICAL_CORROSION.对象');
  has(x.定义, '不纯的金属与电解质溶液接触', 'ELECTROCHEMICAL_CORROSION.定义 记不纯金属');
  has(x.定义, '发生原电池反应', 'ELECTROCHEMICAL_CORROSION.定义 记原电池反应');
  has(x.定义, '比较活泼的金属', 'ELECTROCHEMICAL_CORROSION.定义 记活泼金属');
  eq(x.英文, 'electrochemical corrosion', 'ELECTROCHEMICAL_CORROSION.英文');
  has(x.典型, '潮湿空气', 'ELECTROCHEMICAL_CORROSION.典型 记潮湿空气');
  has(x.典型, '薄层水膜', 'ELECTROCHEMICAL_CORROSION.典型 记水膜');
  has(x.典型, '少量单质碳', 'ELECTROCHEMICAL_CORROSION.典型 记单质碳');
  has(x.分类, '析氢腐蚀和吸氧腐蚀两种类型', 'ELECTROCHEMICAL_CORROSION.分类 记两类');
  has(x.析氢条件, '酸性环境', 'ELECTROCHEMICAL_CORROSION.析氢条件 记酸性');
  has(x.析氢条件, '不断有 H2 放出', 'ELECTROCHEMICAL_CORROSION.析氢条件 记放 H2');
  has(x.析氢负极, 'Fe - 2e- = Fe2+', 'ELECTROCHEMICAL_CORROSION.析氢负极');
  has(x.析氢正极, '2H+ + 2e- = H2↑', 'ELECTROCHEMICAL_CORROSION.析氢正极');
  has(x.析氢总反应, 'Fe + 2H+ = Fe2+ + H2↑', 'ELECTROCHEMICAL_CORROSION.析氢总反应');
  has(x.吸氧条件, '酸性很弱或呈中性', 'ELECTROCHEMICAL_CORROSION.吸氧条件 记弱酸中性');
  has(x.吸氧条件, '溶有一定量的氧气', 'ELECTROCHEMICAL_CORROSION.吸氧条件 记溶氧');
  has(x.吸氧条件, '主要是吸氧腐蚀', 'ELECTROCHEMICAL_CORROSION.吸氧条件 记主要吸氧');
  has(x.吸氧负极, 'Fe - 2e- = Fe2+', 'ELECTROCHEMICAL_CORROSION.吸氧负极');
  has(x.吸氧正极, '2H2O + O2 + 4e- = 4OH-', 'ELECTROCHEMICAL_CORROSION.吸氧正极');
  has(x.吸氧总反应, '2Fe + O2 + 2H2O = 2Fe(OH)2', 'ELECTROCHEMICAL_CORROSION.吸氧总反应');
  has(x.铁锈, 'Fe(OH)3', 'ELECTROCHEMICAL_CORROSION.铁锈 记 Fe(OH)3');
  has(x.铁锈, 'Fe2O3·xH2O', 'ELECTROCHEMICAL_CORROSION.铁锈 记铁锈成分');
  has(x.铁锈, '不能阻止钢铁继续发生腐蚀', 'ELECTROCHEMICAL_CORROSION.铁锈 记不阻止');
  has(x.两者关系, '往往同时发生', 'ELECTROCHEMICAL_CORROSION.两者关系 记同时发生');
  has(x.两者关系, '绝大多数属于电化学腐蚀', 'ELECTROCHEMICAL_CORROSION.两者关系 记绝大多数');
  has(x.两者关系, '速率也大得多', 'ELECTROCHEMICAL_CORROSION.两者关系 记速率大');
  has(x.图注, '图 4-19 钢铁的析氢腐蚀示意图', 'ELECTROCHEMICAL_CORROSION.图注 记图 4-19');
  has(x.图注, '图 4-20 钢铁的吸氧腐蚀示意图', 'ELECTROCHEMICAL_CORROSION.图注 记图 4-20');
  has(x.caveat, 'electrochemical corrosion', 'ELECTROCHEMICAL_CORROSION.caveat 记英文插入');
  has(x.caveat, '负号丢失', 'ELECTROCHEMICAL_CORROSION.caveat 记负号丢失');
}
{
  const x = M.EXP_4_3;
  obj(x, 'EXP_4_3 是对象');
  eq(keysOf(x), '对象,操作,问题,图注,caveat', 'EXP_4_3 键序列');
  has(x.对象, '实验 4-3 铁的腐蚀', 'EXP_4_3.对象');
  has(x.操作, '酸洗除锈的铁钉', 'EXP_4_3.操作 记酸洗铁钉');
  has(x.操作, '饱和食盐水', 'EXP_4_3.操作 记饱和食盐水');
  has(x.操作, '具支试管', 'EXP_4_3.操作 记具支试管');
  has(x.操作, '导管中水柱的变化', 'EXP_4_3.操作 记水柱');
  has(x.操作, '锌粒', 'EXP_4_3.操作 记锌粒');
  has(x.操作, '硫酸铜溶液', 'EXP_4_3.操作 记硫酸铜');
  has(x.问题, '水柱的变化说明什么', 'EXP_4_3.问题 记第 1 问');
  has(x.问题, '现象为什么不同', 'EXP_4_3.问题 记第 2 问');
  has(x.图注, '图 4-21 铁钉的吸氧腐蚀实验', 'EXP_4_3.图注');
  has(x.caveat, '两小问的「(1)」「(2)」标记与题干连排', 'EXP_4_3.caveat 记连排');
}
{
  const x = M.PROTECTION_METHODS;
  obj(x, 'PROTECTION_METHODS 是对象');
  eq(keysOf(x), '对象,总述,一改变组成,二表面覆盖,三电化学保护,其他,思考与讨论,图注,caveat', 'PROTECTION_METHODS 键序列');
  has(x.对象, '金属的防护', 'PROTECTION_METHODS.对象');
  has(x.总述, '从金属、与金属接触的物质及两者反应的条件', 'PROTECTION_METHODS.总述 记三方面');
  has(x.一改变组成, '添加其他金属或非金属', 'PROTECTION_METHODS.一改变组成 记添加');
  has(x.一改变组成, '不锈钢', 'PROTECTION_METHODS.一改变组成 记不锈钢');
  has(x.一改变组成, '钛合金', 'PROTECTION_METHODS.一改变组成 记钛合金');
  has(x.一改变组成, '生物相容性', 'PROTECTION_METHODS.一改变组成 记生物相容性');
  has(x.二表面覆盖, '致密的保护层', 'PROTECTION_METHODS.二表面覆盖 记致密保护层');
  has(x.二表面覆盖, '喷涂油漆', 'PROTECTION_METHODS.二表面覆盖 记油漆');
  has(x.二表面覆盖, '搪瓷', 'PROTECTION_METHODS.二表面覆盖 记搪瓷');
  has(x.二表面覆盖, '发蓝处理', 'PROTECTION_METHODS.二表面覆盖 记发蓝');
  has(x.二表面覆盖, '四氧化三铁', 'PROTECTION_METHODS.二表面覆盖 记四氧化三铁');
  has(x.二表面覆盖, '阳极氧化', 'PROTECTION_METHODS.二表面覆盖 记阳极氧化');
  has(x.二表面覆盖, '离子注入', 'PROTECTION_METHODS.二表面覆盖 记离子注入');
  has(x.二表面覆盖, '表面渗镀', 'PROTECTION_METHODS.二表面覆盖 记表面渗镀');
  has(x.三电化学保护, '作为原电池负极（阳极）的金属被腐蚀', 'PROTECTION_METHODS.三电化学保护 记负极腐蚀');
  has(x.三电化学保护, '作为正极（阴极）的金属不被腐蚀', 'PROTECTION_METHODS.三电化学保护 记正极不腐蚀');
  has(x.三电化学保护, '两种阴极保护法', 'PROTECTION_METHODS.三电化学保护 记两种方法');
  has(x.其他, '缓蚀剂', 'PROTECTION_METHODS.其他 记缓蚀剂');
  has(x.其他, '综合评价和决策', 'PROTECTION_METHODS.其他 记综合评价');
  has(x.思考与讨论, '白铁皮', 'PROTECTION_METHODS.思考与讨论 记白铁皮');
  has(x.思考与讨论, '马口铁', 'PROTECTION_METHODS.思考与讨论 记马口铁');
  has(x.思考与讨论, '镀上一层锡', 'PROTECTION_METHODS.思考与讨论 记镀锡');
  has(x.图注, '图 4-22 不锈钢产品', 'PROTECTION_METHODS.图注 记图 4-22');
  has(x.图注, '图 4-23 在汽车表面涂漆', 'PROTECTION_METHODS.图注 记图 4-23');
  has(x.caveat, '小标题与', 'PROTECTION_METHODS.caveat 记小标题连排');
}
{
  const x = M.SACRIFICIAL_ANODE;
  obj(x, 'SACRIFICIAL_ANODE 是对象');
  eq(keysOf(x), '对象,原理,实验4_4,实验4_4b,现象表,图注,caveat', 'SACRIFICIAL_ANODE 键序列');
  has(x.对象, '牺牲阳极法', 'SACRIFICIAL_ANODE.对象');
  has(x.原理, '锅炉的内壁', 'SACRIFICIAL_ANODE.原理 记锅炉内壁');
  has(x.原理, '船舶的外壳', 'SACRIFICIAL_ANODE.原理 记船舶外壳');
  has(x.原理, '镁合金或锌块', 'SACRIFICIAL_ANODE.原理 记镁合金锌块');
  has(x.原理, '镁、锌比铁活泼', 'SACRIFICIAL_ANODE.原理 记比铁活泼');
  has(x.原理, '不断遭受腐蚀', 'SACRIFICIAL_ANODE.原理 记遭受腐蚀');
  has(x.原理, '定期检查、更换', 'SACRIFICIAL_ANODE.原理 记定期更换');
  has(x.原理, '作为正极的钢铁设备就被保护起来', 'SACRIFICIAL_ANODE.原理 记钢铁被保护');
  has(x.实验4_4, 'Fe 作保护电极', 'SACRIFICIAL_ANODE.实验4_4 记 Fe 保护电极');
  has(x.实验4_4, 'Zn 作辅助电极', 'SACRIFICIAL_ANODE.实验4_4 记 Zn 辅助电极');
  has(x.实验4_4, '3% NaCl 溶液', 'SACRIFICIAL_ANODE.实验4_4 记 3% NaCl');
  has(x.实验4_4, '铁氰化钾', 'SACRIFICIAL_ANODE.实验4_4 记铁氰化钾');
  has(x.实验4_4b, '琼脂', 'SACRIFICIAL_ANODE.实验4_4b 记琼脂');
  has(x.实验4_4b, '酚酞溶液', 'SACRIFICIAL_ANODE.实验4_4b 记酚酞');
  has(x.实验4_4b, '裹有锌皮', 'SACRIFICIAL_ANODE.实验4_4b 记裹锌皮');
  has(x.实验4_4b, '缠有铜丝的铁钉', 'SACRIFICIAL_ANODE.实验4_4b 记缠铜丝');
  has(x.现象表, '现象', 'SACRIFICIAL_ANODE.现象表 记现象');
  has(x.现象表, '有关反应', 'SACRIFICIAL_ANODE.现象表 记有关反应');
  has(x.图注, '图 4-24 牺牲阳极法示意图', 'SACRIFICIAL_ANODE.图注 记图 4-24');
  has(x.图注, '图 4-25 船体上镶嵌的锌块', 'SACRIFICIAL_ANODE.图注 记图 4-25');
  has(x.图注, '图 4-26', 'SACRIFICIAL_ANODE.图注 记图 4-26');
  has(x.图注, '图 4-27', 'SACRIFICIAL_ANODE.图注 记图 4-27');
  has(x.caveat, '只剩行标签', 'SACRIFICIAL_ANODE.caveat 记只剩行标签');
}
{
  const x = M.IMPRESSED_CURRENT;
  obj(x, 'IMPRESSED_CURRENT 是对象');
  eq(keysOf(x), '对象,原理,思考与讨论,图注,caveat', 'IMPRESSED_CURRENT 键序列');
  has(x.对象, '外加电流法', 'IMPRESSED_CURRENT.对象');
  has(x.原理, '钢闸门', 'IMPRESSED_CURRENT.原理 记钢闸门');
  has(x.原理, '作为阴极', 'IMPRESSED_CURRENT.原理 记作阴极');
  has(x.原理, '惰性电极作为辅助阳极', 'IMPRESSED_CURRENT.原理 记惰性辅助阳极');
  has(x.原理, '外接直流电源', 'IMPRESSED_CURRENT.原理 记外接电源');
  has(x.原理, '强制电子流向被保护的钢铁设备', 'IMPRESSED_CURRENT.原理 记强制电子');
  has(x.原理, '腐蚀电流降至零或接近零', 'IMPRESSED_CURRENT.原理 记腐蚀电流降零');
  has(x.思考与讨论, '辅助阳极发生的电极反应类型是否相同', 'IMPRESSED_CURRENT.思考与讨论 记反应类型');
  has(x.思考与讨论, '化学性质各有什么要求', 'IMPRESSED_CURRENT.思考与讨论 记化学性质');
  has(x.图注, '图 4-28 外加电流法示意图', 'IMPRESSED_CURRENT.图注');
  has(x.caveat, '图 4-28 原图未保留', 'IMPRESSED_CURRENT.caveat 记原图未保留');
}
{
  const x = M.FE2_TEST;
  obj(x, 'FE2_TEST 是对象');
  eq(keysOf(x), '对象,试剂,现象,用途,caveat', 'FE2_TEST 键序列');
  has(x.对象, 'Fe2+ 的检验', 'FE2_TEST.对象');
  has(x.试剂, 'K3[Fe(CN)6]', 'FE2_TEST.试剂 记铁氰化钾');
  has(x.试剂, '黄色', 'FE2_TEST.试剂 记黄色');
  has(x.现象, 'KFe[Fe(CN)6]', 'FE2_TEST.现象 记沉淀化学式');
  has(x.现象, '特征蓝色', 'FE2_TEST.现象 记特征蓝');
  has(x.用途, '检验溶液中 Fe2+ 的常用方法', 'FE2_TEST.用途 记常用方法');
  has(x.caveat, '双栏排版', 'FE2_TEST.caveat 记双栏');
}
{
  const x = M.WARM_PATCH_PROJECT;
  obj(x, 'WARM_PATCH_PROJECT 是对象');
  eq(keysOf(x), '对象,研究目的,研究任务,结果与讨论,caveat', 'WARM_PATCH_PROJECT 键序列');
  has(x.对象, '研究与实践 暖贴的设计与制作', 'WARM_PATCH_PROJECT.对象');
  has(x.研究目的, '利用金属的电化学腐蚀原理', 'WARM_PATCH_PROJECT.研究目的 记电化学腐蚀原理');
  has(x.研究目的, '发热温和', 'WARM_PATCH_PROJECT.研究目的 记发热温和');
  has(x.研究目的, '放热时间长', 'WARM_PATCH_PROJECT.研究目的 记放热时间长');
  has(x.研究任务, '暖贴的制作', 'WARM_PATCH_PROJECT.研究任务 记检索关键词');
  has(x.研究任务, '影响暖贴发热效果的因素', 'WARM_PATCH_PROJECT.研究任务 记影响因素');
  has(x.研究任务, '原料种类、用量和配比', 'WARM_PATCH_PROJECT.研究任务 记三类因素');
  has(x.研究任务, '动手制作一个暖贴', 'WARM_PATCH_PROJECT.研究任务 记制作');
  has(x.结果与讨论, '提出改进的建议', 'WARM_PATCH_PROJECT.结果与讨论 记改进建议');
  has(x.结果与讨论, '撰写研究报告', 'WARM_PATCH_PROJECT.结果与讨论 记研究报告');
  has(x.caveat, '两级标题连排', 'WARM_PATCH_PROJECT.caveat 记标题连排');
}
{
  const x = M.SECTION3_EXERCISES;
  obj(x, 'SECTION3_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
  eq(x.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
  arr(x.items, 'SECTION3_EXERCISES.items 非空数组');
  eq(x.items.length, 7, 'SECTION3_EXERCISES.items 七题');
  has(x.items[0], '什么是金属的化学腐蚀', '第三节第 1 题 记化学腐蚀定义问');
  has(x.items[0], '举例说明金属腐蚀的危害', '第三节第 1 题 记危害举例');
  has(x.items[1], '铸铁锅', '第三节第 2 题 记铸铁锅');
  has(x.items[1], '红褐色锈斑', '第三节第 2 题 记锈斑');
  has(x.items[2], '锅炉', '第三节第 3 题 记锅炉');
  has(x.items[2], '锌片', '第三节第 3 题 记锌片');
  has(x.items[3], '生铁比纯铁容易生锈', '第三节第 4 题 记生铁');
  has(x.items[3], '银质物品久置表面变暗', '第三节第 4 题 记银器变暗');
  has(x.items[4], '0.1 mol/L H2SO4 溶液', '第三节第 5 题 记硫酸浓度');
  has(x.items[4], '锌片最易被腐蚀', '第三节第 5 题 记最易腐蚀');
  has(x.items[5], '海水', '第三节第 6 题 记海水');
  has(x.items[5], '能保护铁不被腐蚀', '第三节第 6 题 记保护铁');
  has(x.items[6], '外加电流法', '第三节第 7 题 记外加电流法');
  has(x.items[6], '高硅铸铁', '第三节第 7 题 记高硅铸铁');
  has(x.items[6], '惰性辅助阳极', '第三节第 7 题 记惰性辅助阳极');
  has(x.caveat, '填空横线被吞', 'SECTION3_EXERCISES.caveat 记横线被吞');
  has(x.caveat, '混入多余字母 C', 'SECTION3_EXERCISES.caveat 记多余字母');
}

/* ===== 7. 整理与提升、复习与提高、实验活动 ===== */
{
  const x = M.INTEGRATION;
  obj(x, 'INTEGRATION 是对象');
  eq(keysOf(x), '对象,一化学反应与电能,二原电池与电解池,caveat', 'INTEGRATION 键序列');
  has(x.对象, '整理与提升', 'INTEGRATION.对象');
  has(x['一化学反应与电能'], '原电池可将化学能直接转化为电能', 'INTEGRATION.一 记原电池');
  has(x['一化学反应与电能'], '电解池可将电能直接转化为化学能', 'INTEGRATION.一 记电解池');
  has(x['二原电池与电解池'], '比较原电池与电解池的工作原理', 'INTEGRATION.二 记比较工作原理');
  has(x['二原电池与电解池'], '工作原理示意图', 'INTEGRATION.二 记行标签示意图');
  has(x['二原电池与电解池'], '负极电极反应', 'INTEGRATION.二 记行标签电极反应');
  has(x.caveat, '表格数据全缺', 'INTEGRATION.caveat 记数据全缺');
}
{
  const x = M.REVIEW_EXERCISES;
  obj(x, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(x), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  has(x.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
  arr(x.items, 'REVIEW_EXERCISES.items 非空数组');
  eq(x.items.length, 11, 'REVIEW_EXERCISES.items 十一题');
  has(x.items[0], '锌银纽扣电池', '复习第 1 题 记锌银纽扣电池');
  has(x.items[0], 'Ag2O', '复习第 1 题 记 Ag2O');
  has(x.items[1], '铝-空气电池', '复习第 2 题 记铝-空气电池');
  has(x.items[1], '航标灯', '复习第 2 题 记航标灯');
  has(x.items[1], '20~50 倍', '复习第 2 题 记能量倍数');
  has(x.items[2], '心脏起搏器', '复习第 3 题 记起搏器');
  has(x.items[2], 'SOCl2', '复习第 3 题 记 SOCl2');
  has(x.items[3], '生铁中含有碳', '复习第 4 题 记生铁含碳');
  has(x.items[3], '镶嵌锌块', '复习第 4 题 记镶嵌锌块');
  has(x.items[4], '锌-空气电池', '复习第 5 题 记锌-空气电池');
  has(x.items[4], '22.4 L', '复习第 5 题 记 22.4 L');
  has(x.items[5], 'Pt 电极', '复习第 6 题 记 Pt 电极');
  has(x.items[5], 'MgSO4', '复习第 6 题 记 MgSO4');
  has(x.items[5], 'AgNO3', '复习第 6 题 记 AgNO3');
  has(x.items[6], '可充电电池', '复习第 7 题 记可充电电池');
  has(x.items[6], 'NiO(OH)', '复习第 7 题 记 NiO(OH)');
  has(x.items[7], '微生物电池', '复习第 8 题 记微生物电池');
  has(x.items[7], 'C6H12O6', '复习第 8 题 记葡萄糖');
  has(x.items[8], '6.8~8.0', '复习第 9 题 记指示剂 pH 范围');
  has(x.items[8], '红色变为黄色', '复习第 9 题 记变色');
  has(x.items[9], '节能超过 30%', '复习第 10 题 记节能 30%');
  has(x.items[9], '离子交换膜都只允许阳离子通过', '复习第 10 题 记阳离子膜');
  has(x.items[10], '潮湿土壤', '复习第 11 题 记潮湿土壤');
  has(x.items[10], '电流回路', '复习第 11 题 记电流回路');
  has(x.caveat, '各题填空横线被吞', 'REVIEW_EXERCISES.caveat 记横线被吞');
  has(x.caveat, '第 10 题图 4-30 未保留', 'REVIEW_EXERCISES.caveat 记图 4-30');
}
{
  const x = M.LAB_ACTIVITY_4;
  obj(x, 'LAB_ACTIVITY_4 是对象');
  eq(keysOf(x), '对象,实验目的,实验用品,实验步骤,问题和讨论,脚注,caveat', 'LAB_ACTIVITY_4 键序列');
  has(x.对象, '实验活动 4 简单的电镀实验', 'LAB_ACTIVITY_4.对象');
  has(x.实验目的, '认识电解原理及其在工业生产中的应用', 'LAB_ACTIVITY_4.实验目的 记电解原理应用');
  has(x.实验目的, '了解电镀的原理', 'LAB_ACTIVITY_4.实验目的 记电镀原理');
  has(x.实验用品, '2~3 V 的直流电源', 'LAB_ACTIVITY_4.实验用品 记电源电压');
  has(x.实验用品, '铁制镀件', 'LAB_ACTIVITY_4.实验用品 记铁制镀件');
  has(x.实验用品, 'CuSO4 溶液为主配制', 'LAB_ACTIVITY_4.实验用品 记电镀液');
  has(x.实验用品, '1 mol/L NaOH 溶液', 'LAB_ACTIVITY_4.实验用品 记 NaOH');
  has(x.实验用品, '20% 盐酸', 'LAB_ACTIVITY_4.实验用品 记盐酸');
  has(x.实验步骤, '砂纸把铁制镀件打磨干净', 'LAB_ACTIVITY_4.实验步骤 记打磨');
  has(x.实验步骤, '除去油污', 'LAB_ACTIVITY_4.实验步骤 记除油污');
  has(x.实验步骤, '除锈', 'LAB_ACTIVITY_4.实验步骤 记除锈');
  has(x.实验步骤, '负极相连', 'LAB_ACTIVITY_4.实验步骤 记镀件接负极');
  has(x.实验步骤, '正极相连', 'LAB_ACTIVITY_4.实验步骤 记铜片接正极');
  has(x.实验步骤, '两极间距 5 cm', 'LAB_ACTIVITY_4.实验步骤 记间距');
  has(x.问题和讨论, '阴极和阳极发生的反应分别是什么', 'LAB_ACTIVITY_4.问题和讨论 记电极反应');
  has(x.问题和讨论, '提高电镀质量的方法', 'LAB_ACTIVITY_4.问题和讨论 记提高质量');
  has(x.脚注, '铜氨溶液', 'LAB_ACTIVITY_4.脚注 记铜氨溶液');
  has(x.脚注, '镀层光亮', 'LAB_ACTIVITY_4.脚注 记镀层光亮');
  has(x.caveat, '四个方括号标签与正文连排', 'LAB_ACTIVITY_4.caveat 记标签连排');
}
{
  const x = M.LAB_ACTIVITY_5;
  obj(x, 'LAB_ACTIVITY_5 是对象');
  eq(keysOf(x), '对象,实验目的,实验用品,实验步骤,问题和讨论,caveat', 'LAB_ACTIVITY_5 键序列');
  has(x.对象, '实验活动 5 制作简单的燃料电池', 'LAB_ACTIVITY_5.对象');
  has(x.实验目的, '理解燃料电池的工作原理', 'LAB_ACTIVITY_5.实验目的 记燃料电池原理');
  has(x.实验目的, '设计和制作一个氢氧燃料电池', 'LAB_ACTIVITY_5.实验目的 记设计制作');
  has(x.实验用品, '石墨棒', 'LAB_ACTIVITY_5.实验用品 记石墨棒');
  has(x.实验用品, '烘干活化处理', 'LAB_ACTIVITY_5.实验用品 记活化处理');
  has(x.实验用品, '3~6 V 的直流电源', 'LAB_ACTIVITY_5.实验用品 记电源电压');
  has(x.实验用品, '1 mol/L Na2SO4 溶液', 'LAB_ACTIVITY_5.实验用品 记 Na2SO4');
  has(x.实验用品, '酚酞溶液', 'LAB_ACTIVITY_5.实验用品 记酚酞');
  has(x.实验步骤, '电解水', 'LAB_ACTIVITY_5.实验步骤 记电解水');
  has(x.实验步骤, '滴加 1~2 滴酚酞溶液', 'LAB_ACTIVITY_5.实验步骤 记滴酚酞');
  has(x.实验步骤, '闭合 K1', 'LAB_ACTIVITY_5.实验步骤 记闭合 K1');
  has(x.实验步骤, '1~2 min', 'LAB_ACTIVITY_5.实验步骤 记时间');
  has(x.实验步骤, '打开 K1', 'LAB_ACTIVITY_5.实验步骤 记打开 K1');
  has(x.实验步骤, '闭合 K2', 'LAB_ACTIVITY_5.实验步骤 记闭合 K2');
  has(x.问题和讨论, '比较氢氧燃料电池的工作原理和电解水的原理', 'LAB_ACTIVITY_5.问题和讨论 记比较');
  has(x.caveat, '图 4-31 未保留', 'LAB_ACTIVITY_5.caveat 记图 4-31');
}
{
  const x = M.TEXT_BOUNDARY;
  obj(x, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(x), '对象,行数,节结构,页眉残留,英文残留,图注缺失,上标丢失,表格错行,双栏交错,乱码,缺题干,末尾残留,caveat', 'TEXT_BOUNDARY 键序列');
  has(x.对象, '选必1 第四章 文本边界', 'TEXT_BOUNDARY.对象');
  has(x.行数, '709 行', 'TEXT_BOUNDARY.行数 记 709 行');
  has(x.行数, '41787 字节', 'TEXT_BOUNDARY.行数 记字节数');
  has(x.节结构, '第一节 原电池', 'TEXT_BOUNDARY.节结构 记第一节');
  has(x.节结构, '第二节 电解池', 'TEXT_BOUNDARY.节结构 记第二节');
  has(x.节结构, '第三节 金属的腐蚀与防护', 'TEXT_BOUNDARY.节结构 记第三节');
  has(x.页眉残留, '「化学反应与电能」出现 12+ 次', 'TEXT_BOUNDARY.页眉残留 记章标题');
  has(x.页眉残留, '共 12 处', 'TEXT_BOUNDARY.页眉残留 记页码');
  has(x.英文残留, 'primary battery', 'TEXT_BOUNDARY.英文残留 记 primary battery');
  has(x.英文残留, 'electrochemical corrosion', 'TEXT_BOUNDARY.英文残留 记电化学腐蚀');
  has(x.英文残留, '共 11 处', 'TEXT_BOUNDARY.英文残留 记 11 处');
  has(x.图注缺失, '图 4-1 至图 4-28 共 28 幅', 'TEXT_BOUNDARY.图注缺失 记 28 幅');
  has(x.上标丢失, 'Cr2O72-', 'TEXT_BOUNDARY.上标丢失 记 Cr2O72-');
  has(x.上标丢失, '[Zn(OH)4]2-', 'TEXT_BOUNDARY.上标丢失 记 [Zn(OH)4]2-');
  has(x.表格错行, '第一节练习第 2 题', 'TEXT_BOUNDARY.表格错行 记第一节第 2 题');
  has(x.表格错行, '整理与提升', 'TEXT_BOUNDARY.表格错行 记整理与提升');
  has(x.双栏交错, '锂离子电池', 'TEXT_BOUNDARY.双栏交错 记锂离子电池');
  has(x.双栏交错, '历史上第一个化学电源', 'TEXT_BOUNDARY.双栏交错 记科学史话');
  has(x.双栏交错, 'Fe2+ 的检验', 'TEXT_BOUNDARY.双栏交错 记 Fe2+ 检验');
  has(x.乱码, 'MnO2ዺ', 'TEXT_BOUNDARY.乱码 记 MnO2 乱码');
  has(x.乱码, '3%NaCl⏣⋟', 'TEXT_BOUNDARY.乱码 记 3% NaCl 乱码');
  has(x.缺题干, '章首页只列', 'TEXT_BOUNDARY.缺题干 记章首页');
  has(x.缺题干, '填空横线大量被吞', 'TEXT_BOUNDARY.缺题干 记横线被吞');
  has(x.末尾残留, '某些物质的燃烧热(25 ℃,101 kPa)', 'TEXT_BOUNDARY.末尾残留 记表头');
  has(x.caveat, '12 类 OCR 异常', 'TEXT_BOUNDARY.caveat 记 12 类异常');
  has(x.caveat, '不做还原推测', 'TEXT_BOUNDARY.caveat 记不推测');
}

/* ===== 8. 查询函数：batteryOf / electrolysisOf / corrosionOf ===== */
{
  const Q4 = '对象,依据,要点,注意';
  const f = M.batteryOf;
  eq(keysOf(f('原电池')), Q4, 'batteryOf(原电池) 键序列');
  eq(f('原电池').对象, '原电池的工作原理', 'batteryOf(原电池).对象');
  has(f('原电池').依据, '盐桥', 'batteryOf(原电池).依据 记盐桥');
  has(f('原电池').依据, '电流表指针发生偏转', 'batteryOf(原电池).依据 记指针偏转');
  has(f('原电池').要点, 'Zn - 2e- = Zn2+', 'batteryOf(原电池).要点 记负极式');
  has(f('原电池').要点, 'Cu2+ + 2e- = Cu', 'batteryOf(原电池).要点 记正极式');
  has(f('原电池').要点, '电子由负极通过导线流向正极', 'batteryOf(原电池).要点 记电子流向');
  has(f('原电池').注意, '两个半电池', 'batteryOf(原电池).注意 记半电池');
  has(f('原电池').注意, '电流会逐渐衰减', 'batteryOf(原电池).注意 记电流衰减');

  eq(f('盐桥').对象, '盐桥', 'batteryOf(盐桥).对象');
  has(f('盐桥').依据, 'KCl 饱和溶液', 'batteryOf(盐桥).依据 记 KCl');
  has(f('盐桥').要点, 'Cl- 移向 ZnSO4 溶液', 'batteryOf(盐桥).要点 记 Cl- 迁移');
  has(f('盐桥').注意, '教材未另立定义句', 'batteryOf(盐桥).注意 记无定义句');

  eq(f('原电池的设计').对象, '原电池的设计', 'batteryOf(原电池的设计).对象');
  has(f('原电池的设计').依据, '自发进行的氧化还原反应', 'batteryOf(原电池的设计).依据 记自发');
  has(f('原电池的设计').要点, '氧化还原能力', 'batteryOf(原电池的设计).要点 记氧化还原能力');
  has(f('原电池的设计').注意, '电流会逐渐衰减', 'batteryOf(原电池的设计).注意 记局限');

  eq(f('化学方程式中的变化与守恒').对象, '化学方程式中的变化与守恒', 'batteryOf(化学方程式中的变化与守恒).对象');
  has(f('化学方程式中的变化与守恒').依据, '离子方程式', 'batteryOf(化学方程式).依据 记离子方程式');
  has(f('化学方程式中的变化与守恒').要点, '质量守恒定律', 'batteryOf(化学方程式).要点 记质量守恒');
  has(f('化学方程式中的变化与守恒').注意, '离子电荷的守恒', 'batteryOf(化学方程式).注意 记电荷守恒');

  eq(f('化学电源').对象, '化学电源', 'batteryOf(化学电源).对象');
  has(f('化学电源').依据, '各种化学电源的雏形', 'batteryOf(化学电源).依据 记雏形');
  has(f('化学电源').要点, '能量转化效率较高', 'batteryOf(化学电源).要点 记转化效率');
  has(f('化学电源').注意, '比能量', 'batteryOf(化学电源).注意 记比能量');
  has(f('化学电源').注意, '比功率', 'batteryOf(化学电源).注意 记比功率');

  eq(f('一次电池').对象, '一次电池', 'batteryOf(一次电池).对象');
  has(f('一次电池').依据, '放电后不可再充电', 'batteryOf(一次电池).依据 记不可充电');
  has(f('一次电池').要点, 'MnO2 + H2O + e- = MnO(OH) + OH-', 'batteryOf(一次电池).要点 记正极式');
  has(f('一次电池').注意, '锌银电池', 'batteryOf(一次电池).注意 记锌银');

  eq(f('二次电池').对象, '二次电池', 'batteryOf(二次电池).对象');
  has(f('二次电池').依据, '可充电电池', 'batteryOf(二次电池).依据 记可充电');
  has(f('二次电池').要点, 'Pb + SO42- - 2e- = PbSO4', 'batteryOf(二次电池).要点 记负极式');
  has(f('二次电池').注意, '比能量低', 'batteryOf(二次电池).注意 记缺点');

  eq(f('锂离子电池').对象, '锂离子电池', 'batteryOf(锂离子电池).对象');
  has(f('锂离子电池').依据, '储存和输出能量大', 'batteryOf(锂离子电池).依据 记储能大');
  has(f('锂离子电池').要点, '嵌锂石墨', 'batteryOf(锂离子电池).要点 记嵌锂石墨');
  has(f('锂离子电池').注意, '双栏排版', 'batteryOf(锂离子电池).注意 记双栏');

  eq(f('燃料电池').对象, '燃料电池', 'batteryOf(燃料电池).对象');
  has(f('燃料电池').依据, '连续地将燃料和氧化剂', 'batteryOf(燃料电池).依据 记连续供给');
  has(f('燃料电池').要点, '铂作电极', 'batteryOf(燃料电池).要点 记铂电极');
  has(f('燃料电池').注意, '1/2 O2 + 2H+ + 2e- = H2O', 'batteryOf(燃料电池).注意 记正极式');

  eq(f('历史上第一个化学电源').对象, '历史上第一个化学电源', 'batteryOf(历史上第一个化学电源).对象');
  has(f('历史上第一个化学电源').依据, '伽法尼', 'batteryOf(历史).依据 记伽法尼');
  has(f('历史上第一个化学电源').要点, '锌、铅、锡、铁、铜、银和金', 'batteryOf(历史).要点 记起电序列');
  has(f('历史上第一个化学电源').注意, '1807 年戴维', 'batteryOf(历史).注意 记戴维');

  ok(f('') === null, 'batteryOf 空串返回 null');
  ok(f(null) === null, 'batteryOf null 返回 null');
  ok(f(undefined) === null, 'batteryOf undefined 返回 null');
  ok(f('   ') === null, 'batteryOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '对象,依据,要点,注意,说明', 'batteryOf 未匹配返回 5 键');
  eq(e.对象, null, 'batteryOf 未匹配 对象 为 null');
  str(e.说明, 'batteryOf 未匹配 说明 非空');
}
{
  const Q4 = '对象,依据,要点,注意';
  const f = M.electrolysisOf;
  eq(keysOf(f('电解原理')), Q4, 'electrolysisOf(电解原理) 键序列');
  eq(f('电解原理').对象, '电解原理', 'electrolysisOf(电解原理).对象');
  has(f('电解原理').依据, '25% 的 CuCl2 溶液', 'electrolysisOf(电解原理).依据 记 25%');
  has(f('电解原理').依据, '碘化钾淀粉试纸', 'electrolysisOf(电解原理).依据 记试纸');
  has(f('电解原理').要点, '这个过程叫做放电', 'electrolysisOf(电解原理).要点 记放电');
  has(f('电解原理').注意, '电解槽', 'electrolysisOf(电解原理).注意 记电解槽');

  eq(f('阳极').对象, '阳极与阴极的规定', 'electrolysisOf(阳极).对象');
  has(f('阳极').依据, '发生氧化反应的为阳极', 'electrolysisOf(阳极).依据 记阳极规定');
  has(f('阳极').要点, '与直流电源的正极相连', 'electrolysisOf(阳极).要点 记连正极');
  has(f('阳极').注意, '不是「与电源哪一极相连」', 'electrolysisOf(阳极).注意 记判据');
  has(f('阳极').注意, '脚注', 'electrolysisOf(阳极).注意 记脚注');

  eq(f('阴极').对象, '阳极与阴极的规定', 'electrolysisOf(阴极).对象');
  has(f('阴极').要点, '与直流电源的负极相连', 'electrolysisOf(阴极).要点 记连负极');

  eq(f('氯碱工业').对象, '电解饱和食盐水（氯碱工业）', 'electrolysisOf(氯碱工业).对象');
  has(f('氯碱工业').依据, '4 种自由移动的离子', 'electrolysisOf(氯碱工业).依据 记四种离子');
  has(f('氯碱工业').要点, '2H2O + 2e- = H2↑ + 2OH-', 'electrolysisOf(氯碱工业).要点 记阴极式');
  has(f('氯碱工业').注意, '16 个单元槽', 'electrolysisOf(氯碱工业).注意 记 16 单元槽');

  eq(f('电镀').对象, '电镀', 'electrolysisOf(电镀).对象');
  has(f('电镀').依据, '利用电解原理', 'electrolysisOf(电镀).依据 记电解原理');
  has(f('电镀').要点, '待镀的金属制品一端作阴极', 'electrolysisOf(电镀).要点 记镀件作阴极');
  has(f('电镀').注意, '黄铜', 'electrolysisOf(电镀).注意 记黄铜');

  eq(f('电解精炼').对象, '电解精炼铜', 'electrolysisOf(电解精炼).对象');
  has(f('电解精炼').依据, '火法炼铜', 'electrolysisOf(电解精炼).依据 记火法炼铜');
  has(f('电解精炼').要点, '99.95% ~ 99.98%', 'electrolysisOf(电解精炼).要点 记纯度');
  has(f('电解精炼').注意, '提炼金、银', 'electrolysisOf(电解精炼).注意 记阳极泥用途');

  eq(f('电冶金').对象, '电冶金', 'electrolysisOf(电冶金).对象');
  has(f('电冶金').依据, 'Mn+ + ne- = M', 'electrolysisOf(电冶金).依据 记通式');
  has(f('电冶金').要点, '钠、钙、镁、铝', 'electrolysisOf(电冶金).要点 记四种金属');
  has(f('电冶金').注意, '隔膜隔开', 'electrolysisOf(电冶金).注意 记隔膜');

  eq(f('电解与元素的发现').对象, '电解与元素的发现', 'electrolysisOf(电解与元素的发现).对象');
  has(f('电解与元素的发现').依据, '伏打电池的发明', 'electrolysisOf(元素发现).依据 记伏打电池');
  has(f('电解与元素的发现').要点, '莫瓦桑', 'electrolysisOf(元素发现).要点 记莫瓦桑');
  has(f('电解与元素的发现').注意, '表格结构完全丢失', 'electrolysisOf(元素发现).注意 记表格丢失');

  eq(f('电有机合成').对象, '电有机合成', 'electrolysisOf(电有机合成).对象');
  has(f('电有机合成').依据, '在电解池中进行', 'electrolysisOf(电有机合成).依据 记电解池');
  has(f('电有机合成').要点, 'NC(CH2)4CN', 'electrolysisOf(电有机合成).要点 记己二腈');
  has(f('电有机合成').注意, '尼龙-66', 'electrolysisOf(电有机合成).注意 记尼龙');

  eq(f('系统思想').对象, '电化学过程的系统思想与方法', 'electrolysisOf(系统思想).对象');
  has(f('系统思想').依据, '具有一定功能的整体', 'electrolysisOf(系统思想).依据 记系统定义');
  has(f('系统思想').要点, '分析与综合', 'electrolysisOf(系统思想).要点 记分析综合');
  has(f('系统思想').注意, '环境对系统做电功', 'electrolysisOf(系统思想).注意 记做电功');

  ok(f('') === null, 'electrolysisOf 空串返回 null');
  ok(f(null) === null, 'electrolysisOf null 返回 null');
  ok(f(undefined) === null, 'electrolysisOf undefined 返回 null');
  ok(f('   ') === null, 'electrolysisOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '对象,依据,要点,注意,说明', 'electrolysisOf 未匹配返回 5 键');
  eq(e.依据, null, 'electrolysisOf 未匹配 依据 为 null');
  str(e.说明, 'electrolysisOf 未匹配 说明 非空');
}
{
  const Q4 = '对象,依据,要点,注意';
  const f = M.corrosionOf;
  eq(keysOf(f('金属腐蚀的现象与危害')), Q4, 'corrosionOf(现象与危害) 键序列');
  eq(f('金属腐蚀的现象与危害').对象, '金属腐蚀的现象与危害', 'corrosionOf(现象与危害).对象');
  has(f('金属腐蚀的现象与危害').依据, '铜制品长出铜绿', 'corrosionOf(现象).依据 记铜绿');
  has(f('金属腐蚀的现象与危害').要点, '坍塌', 'corrosionOf(现象).要点 记坍塌');
  has(f('金属腐蚀的现象与危害').注意, '图 4-17、图 4-18 原图未保留', 'corrosionOf(现象).注意 记图未保留');

  eq(f('化学腐蚀').对象, '化学腐蚀', 'corrosionOf(化学腐蚀).对象');
  has(f('化学腐蚀').依据, 'O2、Cl2、SO2', 'corrosionOf(化学腐蚀).依据 记三种物质');
  has(f('化学腐蚀').要点, '含硫化合物', 'corrosionOf(化学腐蚀).要点 记含硫化合物');
  has(f('化学腐蚀').注意, 'FeO、Fe2O3、Fe3O4', 'corrosionOf(化学腐蚀).注意 记氧化物');

  eq(f('电化学腐蚀').对象, '电化学腐蚀', 'corrosionOf(电化学腐蚀).对象');
  has(f('电化学腐蚀').依据, '发生原电池反应', 'corrosionOf(电化学腐蚀).依据 记原电池反应');
  has(f('电化学腐蚀').要点, '2H+ + 2e- = H2↑', 'corrosionOf(电化学腐蚀).要点 记析氢正极');
  has(f('电化学腐蚀').要点, '2H2O + O2 + 4e- = 4OH-', 'corrosionOf(电化学腐蚀).要点 记吸氧正极');
  has(f('电化学腐蚀').注意, '主要是吸氧腐蚀', 'corrosionOf(电化学腐蚀).注意 记主要吸氧');
  has(f('电化学腐蚀').注意, 'Fe2O3·xH2O', 'corrosionOf(电化学腐蚀).注意 记铁锈成分');

  eq(f('实验 4-3').对象, '实验 4-3 铁的腐蚀', 'corrosionOf(实验 4-3).对象');
  has(f('实验 4-3').依据, '具支试管', 'corrosionOf(实验 4-3).依据 记具支试管');
  has(f('实验 4-3').要点, '导管中水柱的变化说明什么', 'corrosionOf(实验 4-3).要点 记设问');
  has(f('实验 4-3').注意, '图 4-21 原图未保留', 'corrosionOf(实验 4-3).注意 记图未保留');

  eq(f('金属的防护').对象, '金属的防护', 'corrosionOf(金属的防护).对象');
  has(f('金属的防护').依据, '与金属接触的物质', 'corrosionOf(金属的防护).依据 记接触物质');
  has(f('金属的防护').要点, '发蓝处理', 'corrosionOf(金属的防护).要点 记发蓝');
  has(f('金属的防护').要点, '阳极氧化', 'corrosionOf(金属的防护).要点 记阳极氧化');
  has(f('金属的防护').注意, '白铁皮', 'corrosionOf(金属的防护).注意 记白铁皮');

  eq(f('牺牲阳极法').对象, '牺牲阳极法', 'corrosionOf(牺牲阳极法).对象');
  has(f('牺牲阳极法').依据, '镁、锌比铁活泼', 'corrosionOf(牺牲阳极法).依据 记活泼');
  has(f('牺牲阳极法').要点, 'K3[Fe(CN)6]', 'corrosionOf(牺牲阳极法).要点 记铁氰化钾');
  has(f('牺牲阳极法').注意, '缠有铜丝的铁钉', 'corrosionOf(牺牲阳极法).注意 记缠铜丝');

  eq(f('外加电流法').对象, '外加电流法', 'corrosionOf(外加电流法).对象');
  has(f('外加电流法').依据, '钢闸门', 'corrosionOf(外加电流法).依据 记钢闸门');
  has(f('外加电流法').要点, '腐蚀电流降至零或接近零', 'corrosionOf(外加电流法).要点 记腐蚀电流');
  has(f('外加电流法').注意, '化学性质各有什么要求', 'corrosionOf(外加电流法).注意 记化学性质');

  eq(f('Fe2+ 的检验').对象, 'Fe2+ 的检验', 'corrosionOf(Fe2+ 的检验).对象');
  has(f('Fe2+ 的检验').依据, 'KFe[Fe(CN)6]', 'corrosionOf(Fe2+).依据 记沉淀');
  has(f('Fe2+ 的检验').要点, '常用方法', 'corrosionOf(Fe2+).要点 记常用方法');
  has(f('Fe2+ 的检验').注意, '双栏排版', 'corrosionOf(Fe2+).注意 记双栏');

  eq(f('暖贴').对象, '暖贴的设计与制作', 'corrosionOf(暖贴).对象');
  has(f('暖贴').依据, '发热温和', 'corrosionOf(暖贴).依据 记发热温和');
  has(f('暖贴').要点, '原料种类、用量和配比', 'corrosionOf(暖贴).要点 记三类因素');
  has(f('暖贴').注意, '撰写研究报告', 'corrosionOf(暖贴).注意 记研究报告');

  ok(f('') === null, 'corrosionOf 空串返回 null');
  ok(f(null) === null, 'corrosionOf null 返回 null');
  ok(f(undefined) === null, 'corrosionOf undefined 返回 null');
  ok(f('   ') === null, 'corrosionOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '对象,依据,要点,注意,说明', 'corrosionOf 未匹配返回 5 键');
  eq(e.要点, null, 'corrosionOf 未匹配 要点 为 null');
  str(e.说明, 'corrosionOf 未匹配 说明 非空');
}

/* ===== 9. 查询函数：calcOf / termOf / numberOf / layerOf ===== */
{
  const CA = '对象,依据,步骤,注意';
  const f = M.calcOf;
  eq(keysOf(f('相对原子质量')), CA, 'calcOf(相对原子质量) 键序列');
  eq(f('相对原子质量').对象, '由电解数据求金属的相对原子质量', 'calcOf(相对原子质量).对象');
  has(f('相对原子质量').依据, '1.12 L 氯气', 'calcOf(相对原子质量).依据 记 1.12 L');
  has(f('相对原子质量').步骤, '0.05 mol', 'calcOf(相对原子质量).步骤 记 0.05 mol');
  has(f('相对原子质量').注意, 'M 为 +2 价', 'calcOf(相对原子质量).注意 记价态前提');

  eq(f('电子转移').对象, '电子转移与守恒计算', 'calcOf(电子转移).对象');
  has(f('电子转移').依据, '2Cl- - 2e- = Cl2↑', 'calcOf(电子转移).依据 记阳极式');
  has(f('电子转移').步骤, '化学计量数', 'calcOf(电子转移).步骤 记计量数');
  has(f('电子转移').注意, '转移的电子数必然相等', 'calcOf(电子转移).注意 记电子相等');

  eq(f('气体体积').对象, '电解产物气体体积计算', 'calcOf(气体体积).对象');
  has(f('气体体积').依据, '1.12 L 氢气', 'calcOf(气体体积).依据 记 1.12 L 氢气');
  has(f('气体体积').步骤, '22.4 L/mol', 'calcOf(气体体积).步骤 记 22.4');
  has(f('气体体积').注意, '物质的量相等', 'calcOf(气体体积).注意 记物质的量相等');

  eq(f('物质的量浓度').对象, '电解过程中的浓度计算', 'calcOf(物质的量浓度).对象');
  has(f('物质的量浓度').依据, '2 mol OH-', 'calcOf(物质的量浓度).依据 记 2 mol OH-');
  has(f('物质的量浓度').步骤, '溶液的体积', 'calcOf(物质的量浓度).步骤 记溶液体积');
  has(f('物质的量浓度').注意, '电镀过程中电镀液中溶质的浓度基本不变', 'calcOf(物质的量浓度).注意 记电镀浓度不变');

  eq(f('纯度').对象, '电解精炼的纯度计算', 'calcOf(纯度).对象');
  has(f('纯度').依据, '99.95% ~ 99.98%', 'calcOf(纯度).依据 记纯度区间');
  has(f('纯度').步骤, '纯物质的质量 ÷ 样品总质量', 'calcOf(纯度).步骤 记纯度公式');
  has(f('纯度').注意, '不可当作定值代入', 'calcOf(纯度).注意 记非定值');

  eq(f('转化率').对象, '能量转化率计算', 'calcOf(转化率).对象');
  has(f('转化率').依据, '超过 80%', 'calcOf(转化率).依据 记 80%');
  has(f('转化率').步骤, '有效利用的能量 ÷ 输入的总能量', 'calcOf(转化率).步骤 记公式');
  has(f('转化率').注意, '不是精确值', 'calcOf(转化率).注意 记非精确值');

  eq(f('含铬废水').对象, '含铬废水处理中的电子守恒计算', 'calcOf(含铬废水).对象');
  has(f('含铬废水').依据, 'Cr2O72- + 6Fe2+ + 14H+', 'calcOf(含铬废水).依据 记离子方程式');
  has(f('含铬废水').步骤, '12 mol 电子', 'calcOf(含铬废水).步骤 记 12 mol 电子');
  has(f('含铬废水').注意, '最多', 'calcOf(含铬废水).注意 记最多');

  ok(f('') === null, 'calcOf 空串返回 null');
  ok(f(null) === null, 'calcOf null 返回 null');
  ok(f(undefined) === null, 'calcOf undefined 返回 null');
  ok(f('   ') === null, 'calcOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '对象,依据,步骤,注意,说明', 'calcOf 未匹配返回 5 键');
  eq(e.步骤, null, 'calcOf 未匹配 步骤 为 null');
  str(e.说明, 'calcOf 未匹配 说明 非空');
}
{
  const TF = '术语,定义,要点,注意';
  const f = M.termOf;
  eq(keysOf(f('原电池')), TF, 'termOf(原电池) 键序列');
  eq(f('原电池').术语, '原电池', 'termOf(原电池).术语');
  has(f('原电池').定义, '将化学能转化为电能的装置', 'termOf(原电池).定义');
  has(f('原电池').要点, '盐桥中阴离子移向负极区', 'termOf(原电池).要点 记离子迁移');
  has(f('原电池').注意, '各种化学电源的雏形', 'termOf(原电池).注意 记雏形');

  eq(f('电解池').术语, '电解池', 'termOf(电解池).术语');
  has(f('电解池').定义, '将电能转化为化学能的装置', 'termOf(电解池).定义');
  has(f('电解池').要点, '阴离子向阳极迁移', 'termOf(电解池).要点 记迁移');
  has(f('电解池').注意, 'electrolytic cell', 'termOf(电解池).注意 记英文');

  eq(f('电解').术语, '电解', 'termOf(电解).术语');
  has(f('电解').定义, '使电流通过电解质溶液', 'termOf(电解).定义 记电流通过');
  has(f('电解').要点, '还原剂', 'termOf(电解).要点 记还原剂');
  has(f('电解').注意, '电解与电离不同', 'termOf(电解).注意 记与电离区别');

  eq(f('阳极泥').术语, '阳极泥', 'termOf(阳极泥).术语');
  has(f('阳极泥').定义, '沉积在电解槽底部', 'termOf(阳极泥).定义 记沉积');
  has(f('阳极泥').要点, '提炼金、银', 'termOf(阳极泥).要点 记用途');
  has(f('阳极泥').注意, 'Ag、Pt', 'termOf(阳极泥).注意 记杂质金属');

  eq(f('牺牲阳极法').术语, '牺牲阳极法', 'termOf(牺牲阳极法).术语');
  has(f('牺牲阳极法').定义, '镁合金或锌块', 'termOf(牺牲阳极法).定义 记镁锌');
  has(f('牺牲阳极法').要点, '定期检查、更换', 'termOf(牺牲阳极法).要点 记定期更换');
  has(f('牺牲阳极法').注意, '阴极保护法的一种', 'termOf(牺牲阳极法).注意 记阴极保护法');

  eq(f('阳极').术语, '阳极', 'termOf(阳极).术语');
  has(f('阳极').定义, '发生氧化反应的为阳极', 'termOf(阳极).定义');
  has(f('阳极').要点, '2Cl- - 2e- = Cl2↑', 'termOf(阳极).要点 记电解 CuCl2');
  has(f('阳极').注意, '原电池的负极对应阳极', 'termOf(阳极).注意 记对应关系');

  eq(f('阴极').术语, '阴极', 'termOf(阴极).术语');
  has(f('阴极').定义, '发生还原反应的为阴极', 'termOf(阴极).定义');
  has(f('阴极').要点, 'Cu2+ + 2e- = Cu', 'termOf(阴极).要点 记电解 CuCl2');
  has(f('阴极').注意, '原电池的正极对应阴极', 'termOf(阴极).注意 记对应关系');

  eq(f('盐桥').术语, '盐桥', 'termOf(盐桥).术语');
  has(f('盐桥').定义, 'KCl 饱和溶液', 'termOf(盐桥).定义 记 KCl');
  has(f('盐桥').要点, '回到零点', 'termOf(盐桥).要点 记指针回零');
  has(f('盐桥').注意, '教材未另立定义句', 'termOf(盐桥).注意 记无定义句');

  eq(f('半电池').术语, '半电池', 'termOf(半电池).术语');
  has(f('半电池').定义, '两个半电池', 'termOf(半电池).定义 记两个');
  has(f('半电池').要点, '通过盐桥与导线连通', 'termOf(半电池).要点 记连通');
  has(f('半电池').注意, '思考与讨论', 'termOf(半电池).注意 记思考与讨论');

  eq(f('一次电池').术语, '一次电池', 'termOf(一次电池).术语');
  has(f('一次电池').定义, '放电后不可再充电', 'termOf(一次电池).定义');
  has(f('一次电池').要点, '锌银电池', 'termOf(一次电池).要点 记锌银');
  has(f('一次电池').注意, '比能量和可储存时间', 'termOf(一次电池).注意 记比能量');

  eq(f('二次电池').术语, '二次电池', 'termOf(二次电池).术语');
  has(f('二次电池').定义, '可充电电池或蓄电池', 'termOf(二次电池).定义');
  has(f('二次电池').要点, 'PbO2', 'termOf(二次电池).要点 记 PbO2');
  has(f('二次电池').注意, 'accumulator', 'termOf(二次电池).注意 记英文');

  eq(f('燃料电池').术语, '燃料电池', 'termOf(燃料电池).术语');
  has(f('燃料电池').定义, '连续地将燃料和氧化剂', 'termOf(燃料电池).定义');
  has(f('燃料电池').要点, '生成物不断被排出', 'termOf(燃料电池).要点 记排出');
  has(f('燃料电池').注意, '绿色发电站', 'termOf(燃料电池).注意 记绿色发电站');

  eq(f('电化学腐蚀').术语, '电化学腐蚀', 'termOf(电化学腐蚀).术语');
  has(f('电化学腐蚀').定义, '不纯的金属与电解质溶液接触', 'termOf(电化学腐蚀).定义');
  has(f('电化学腐蚀').要点, '少量单质碳', 'termOf(电化学腐蚀).要点 记单质碳');
  has(f('电化学腐蚀').注意, '速率大得多', 'termOf(电化学腐蚀).注意 记速率');

  eq(f('化学腐蚀').术语, '化学腐蚀', 'termOf(化学腐蚀).术语');
  has(f('化学腐蚀').定义, '直接反应而引起的腐蚀', 'termOf(化学腐蚀).定义');
  has(f('化学腐蚀').要点, '温度对化学腐蚀的影响很大', 'termOf(化学腐蚀).要点 记温度');
  has(f('化学腐蚀').注意, 'chemical corrosion', 'termOf(化学腐蚀).注意 记英文');

  eq(f('析氢腐蚀').术语, '析氢腐蚀', 'termOf(析氢腐蚀).术语');
  has(f('析氢腐蚀').定义, '不断有 H2 放出', 'termOf(析氢腐蚀).定义 记放 H2');
  has(f('析氢腐蚀').要点, 'Fe + 2H+ = Fe2+ + H2↑', 'termOf(析氢腐蚀).要点 记总式');
  has(f('析氢腐蚀').注意, '水膜呈酸性', 'termOf(析氢腐蚀).注意 记酸性条件');

  eq(f('吸氧腐蚀').术语, '吸氧腐蚀', 'termOf(吸氧腐蚀).术语');
  has(f('吸氧腐蚀').定义, '酸性很弱或呈中性', 'termOf(吸氧腐蚀).定义 记中性');
  has(f('吸氧腐蚀').要点, '2Fe + O2 + 2H2O = 2Fe(OH)2', 'termOf(吸氧腐蚀).要点 记总式');
  has(f('吸氧腐蚀').注意, '铁锈的主要成分', 'termOf(吸氧腐蚀).注意 记铁锈');

  eq(f('电镀').术语, '电镀', 'termOf(电镀).术语');
  has(f('电镀').定义, '镀上一薄层其他金属或合金', 'termOf(电镀).定义');
  has(f('电镀').要点, '含有镀层金属离子的溶液作电镀液', 'termOf(电镀).要点 记电镀液');
  has(f('电镀').注意, 'electroplating', 'termOf(电镀).注意 记英文');

  eq(f('电解精炼').术语, '电解精炼', 'termOf(电解精炼).术语');
  has(f('电解精炼').定义, '利用电解原理提纯金属', 'termOf(电解精炼).定义');
  has(f('电解精炼').要点, '硫酸铜溶液作电解质溶液', 'termOf(电解精炼).要点 记硫酸铜');
  has(f('电解精炼').注意, '阳极泥', 'termOf(电解精炼).注意 记阳极泥');

  eq(f('电冶金').术语, '电冶金', 'termOf(电冶金).术语');
  has(f('电冶金').定义, '获得电子变成金属单质', 'termOf(电冶金).定义');
  has(f('电冶金').要点, '钠、钙、镁、铝', 'termOf(电冶金).要点 记四种金属');
  has(f('电冶金').注意, '电解熔融氯化钠', 'termOf(电冶金).注意 记实例');

  eq(f('放电').术语, '放电', 'termOf(放电).术语');
  has(f('放电').定义, '这个过程叫做放电', 'termOf(放电).定义');
  has(f('放电').要点, '得失电子的难易', 'termOf(放电).要点 记难易');
  has(f('放电').注意, '两者含义不同', 'termOf(放电).注意 记两语境');

  eq(f('活性物质').术语, '活性物质', 'termOf(活性物质).术语');
  has(f('活性物质').定义, '储存在电池内部', 'termOf(活性物质).定义');
  has(f('活性物质').要点, '连续不断地提供电能', 'termOf(活性物质).要点 记连续供电');
  has(f('活性物质').注意, '决定电池容量', 'termOf(活性物质).注意 记决定容量');

  eq(f('比能量').术语, '比能量与比功率', 'termOf(比能量).术语');
  has(f('比能量').定义, '比能量', 'termOf(比能量).定义 记比能量');
  has(f('比能量').定义, '比功率', 'termOf(比能量).定义 记比功率');
  has(f('比能量').要点, '单位质量或单位体积所能输出电能的多少', 'termOf(比能量).要点');
  has(f('比能量').注意, '铅酸蓄电池的缺点', 'termOf(比能量).注意 记铅酸缺点');

  eq(f('离子交换膜').术语, '离子交换膜与质子交换膜', 'termOf(离子交换膜).术语');
  has(f('离子交换膜').定义, '质子交换膜', 'termOf(离子交换膜).定义 记质子膜');
  has(f('离子交换膜').要点, '只允许阳离子通过', 'termOf(离子交换膜).要点 记阳离子');
  has(f('离子交换膜').注意, '防止 Cl2 与 H2', 'termOf(离子交换膜).注意 记防混合');

  eq(f('外加电流法').术语, '外加电流法', 'termOf(外加电流法).术语');
  has(f('外加电流法').定义, '惰性电极作为辅助阳极', 'termOf(外加电流法).定义 记辅助阳极');
  has(f('外加电流法').要点, '强制电子流向被保护的钢铁设备', 'termOf(外加电流法).要点');
  has(f('外加电流法').注意, '阴极保护法的一种', 'termOf(外加电流法).注意');

  eq(f('缓蚀剂').术语, '缓蚀剂', 'termOf(缓蚀剂).术语');
  has(f('缓蚀剂').定义, '控制和改善环境介质因素', 'termOf(缓蚀剂).定义');
  has(f('缓蚀剂').要点, '综合评价和决策', 'termOf(缓蚀剂).要点');
  has(f('缓蚀剂').注意, '未展开其成分与机理', 'termOf(缓蚀剂).注意 记未展开');

  ok(f('') === null, 'termOf 空串返回 null');
  ok(f(null) === null, 'termOf null 返回 null');
  ok(f(undefined) === null, 'termOf undefined 返回 null');
  ok(f('   ') === null, 'termOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '术语,定义,要点,注意,说明', 'termOf 未匹配返回 5 键');
  eq(e.术语, null, 'termOf 未匹配 术语 为 null');
  str(e.说明, 'termOf 未匹配 说明 非空');
}

/* ===== 10. 查询函数：numberOf / layerOf ===== */
{
  const NM = '对象,数值,含义,注意';
  const f = M.numberOf;
  eq(keysOf(f('25%')), NM, 'numberOf(25%) 键序列');
  eq(f('25%').对象, '实验 4-2 中 CuCl2 溶液的质量分数', 'numberOf(25%).对象');
  eq(f('25%').数值, '25%', 'numberOf(25%).数值');
  has(f('25%').含义, 'U 形管', 'numberOf(25%).含义 记 U 形管');
  has(f('25%').注意, '不是计算结果', 'numberOf(25%).注意 记非计算结果');

  eq(f('16 个单元槽').对象, '离子交换膜电解槽的单元槽数', 'numberOf(16 单元槽).对象');
  eq(f('16 个单元槽').数值, '16 个', 'numberOf(16 单元槽).数值');
  has(f('16 个单元槽').含义, '图 4-13', 'numberOf(16 单元槽).含义 记图 4-13');
  has(f('16 个单元槽').注意, '不是所有电解槽的通用规格', 'numberOf(16 单元槽).注意 记非通用');

  eq(f('99.95').对象, '电解铜的含铜量', 'numberOf(99.95).对象');
  has(f('99.95').数值, '99.95% ~ 99.98%', 'numberOf(99.95).数值');
  has(f('99.95').含义, 'Cu2+ 变成 Cu 析出', 'numberOf(99.95).含义 记析出');
  has(f('99.95').注意, '不是某一次实验的精确值', 'numberOf(99.95).注意 记非精确值');

  eq(f('转化率').对象, '燃料电池与火力发电的转化率', 'numberOf(转化率).对象');
  has(f('转化率').数值, '超过 80%', 'numberOf(转化率).数值 记 80%');
  has(f('转化率').数值, '30% 多', 'numberOf(转化率).数值 记 30%');
  has(f('转化率').注意, '量级描述', 'numberOf(转化率).注意 记量级');

  eq(f('1.12 L').对象, '电解饱和食盐水的气体体积', 'numberOf(1.12 L).对象');
  has(f('1.12 L').数值, '1.12 L（标准状况）', 'numberOf(1.12 L).数值');
  has(f('1.12 L').含义, '第 8 题', 'numberOf(1.12 L).含义 记第 8 题');
  has(f('1.12 L').注意, '0.05 mol', 'numberOf(1.12 L).注意 记 0.05 mol');

  eq(f('3.2 g').对象, '电解 MCl2 溶液时阴极的增重', 'numberOf(3.2 g).对象');
  eq(f('3.2 g').数值, '3.2 g', 'numberOf(3.2 g).数值');
  has(f('3.2 g').含义, '第 9 题', 'numberOf(3.2 g).含义 记第 9 题');
  has(f('3.2 g').注意, '64 g/mol', 'numberOf(3.2 g).注意 记 64 g/mol');

  eq(f('20~50 倍').对象, '铝-空气电池的能量', 'numberOf(20~50 倍).对象');
  has(f('20~50 倍').数值, '20~50 倍', 'numberOf(20~50 倍).数值');
  has(f('20~50 倍').含义, '航标灯', 'numberOf(20~50 倍).含义 记航标灯');
  has(f('20~50 倍').注意, '不是计算所得', 'numberOf(20~50 倍).注意 记非计算');

  eq(f('节能').对象, '电解池与燃料电池组合工艺的节能比例', 'numberOf(节能).对象');
  eq(f('节能').数值, '超过 30%', 'numberOf(节能).数值');
  has(f('节能').含义, '第 10 题', 'numberOf(节能).含义 记第 10 题');
  has(f('节能').注意, '量级描述', 'numberOf(节能).注意 记量级');

  eq(f('pH').对象, '复习与提高第 9 题指示剂的变色范围', 'numberOf(pH).对象');
  eq(f('pH').数值, 'pH 6.8 ~ 8.0', 'numberOf(pH).数值');
  has(f('pH').含义, '酸性溶液中呈红色', 'numberOf(pH).含义 记酸性红色');
  has(f('pH').注意, '题干给定条件', 'numberOf(pH).注意 记题干条件');

  eq(f('1799').对象, '伏打电堆的研制年份', 'numberOf(1799).对象');
  eq(f('1799').数值, '1799 年', 'numberOf(1799).数值');
  has(f('1799').含义, '稳恒电源', 'numberOf(1799).含义 记稳恒电源');
  has(f('1799').注意, '促进了新元素的发现', 'numberOf(1799).注意 记促进发现');

  eq(f('1807').对象, '戴维电解制得钾和钠的年份', 'numberOf(1807).对象');
  eq(f('1807').数值, '1807 年', 'numberOf(1807).数值');
  has(f('1807').含义, '戴维', 'numberOf(1807).含义 记戴维');
  has(f('1807').注意, '熔融碳酸钾', 'numberOf(1807).注意 记碳酸钾');

  eq(f('1823').对象, '贝采里乌斯制得单质硅的年份', 'numberOf(1823).对象');
  eq(f('1823').数值, '1823 年', 'numberOf(1823).数值');
  has(f('1823').含义, '四氟化硅', 'numberOf(1823).含义 记四氟化硅');
  eq(f('1823').注意, '资料卡片记载。', 'numberOf(1823).注意');

  eq(f('1825').对象, '奥斯特制得铝的年份', 'numberOf(1825).对象');
  eq(f('1825').数值, '1825 年', 'numberOf(1825).数值');
  has(f('1825').含义, '钾汞齐', 'numberOf(1825).含义 记钾汞齐');
  eq(f('1825').注意, '资料卡片记载。', 'numberOf(1825).注意');

  eq(f('1886').对象, '莫瓦桑制得单质氟的年份', 'numberOf(1886).对象');
  eq(f('1886').数值, '1886 年', 'numberOf(1886).数值');
  has(f('1886').含义, 'KHF2', 'numberOf(1886).含义 记 KHF2');
  has(f('1886').含义, '1906 年诺贝尔化学奖', 'numberOf(1886).含义 记诺奖');

  eq(f('起电序列').对象, '伏打发现的起电序列', 'numberOf(起电序列).对象');
  has(f('起电序列').数值, '锌、铅、锡、铁、铜、银、金', 'numberOf(起电序列).数值');
  has(f('起电序列').含义, '金属活动性顺序', 'numberOf(起电序列).含义 记活动性顺序');
  has(f('起电序列').注意, '不完全一致', 'numberOf(起电序列).注意 记不完全一致');

  eq(f('3%').对象, '实验 4-4 中电解质溶液的质量分数', 'numberOf(3%).对象');
  eq(f('3%').数值, '3%', 'numberOf(3%).数值');
  has(f('3%').含义, 'Zn 作辅助电极', 'numberOf(3%).含义 记 Zn 辅助电极');
  has(f('3%').注意, '乱码', 'numberOf(3%).注意 记乱码');

  eq(f('1 mol/L').对象, '教材中出现的溶液浓度', 'numberOf(1 mol/L).对象');
  has(f('1 mol/L').数值, '1 mol/L', 'numberOf(1 mol/L).数值 记 1 mol/L');
  has(f('1 mol/L').数值, '0.1 mol/L', 'numberOf(1 mol/L).数值 记 0.1 mol/L');
  has(f('1 mol/L').含义, 'Na2SO4', 'numberOf(1 mol/L).含义 记 Na2SO4');
  has(f('1 mol/L').注意, '不可混用', 'numberOf(1 mol/L).注意 记不可混用');

  eq(f('12 mol').对象, '含铬废水处理中的电子与物质的量关系', 'numberOf(12 mol).对象');
  has(f('12 mol').数值, '12 mol 电子', 'numberOf(12 mol).数值');
  has(f('12 mol').含义, '6Fe2+', 'numberOf(12 mol).含义 记 6Fe2+');
  has(f('12 mol').注意, '最多', 'numberOf(12 mol).注意 记最多');

  eq(f('17.4').对象, '相对原子质量的计算结果', 'numberOf(17.4).对象');
  has(f('17.4').数值, '64 g/mol', 'numberOf(17.4).数值 记 64 g/mol');
  has(f('17.4').含义, 'MCl2', 'numberOf(17.4).含义 记 MCl2');
  has(f('17.4').注意, '0.05 mol', 'numberOf(17.4).注意 记 0.05 mol');

  ok(f('') === null, 'numberOf 空串返回 null');
  ok(f(null) === null, 'numberOf null 返回 null');
  ok(f(undefined) === null, 'numberOf undefined 返回 null');
  ok(f('   ') === null, 'numberOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '对象,数值,含义,注意,说明', 'numberOf 未匹配返回 5 键');
  eq(e.数值, null, 'numberOf 未匹配 数值 为 null');
  str(e.说明, 'numberOf 未匹配 说明 非空');
}
{
  const LF = '层,核心问题,判据,边界';
  const f = M.layerOf;
  eq(keysOf(f('原电池')), LF, 'layerOf(原电池) 键序列');
  eq(f('原电池').层, '电池层', 'layerOf(原电池).层');
  has(f('原电池').核心问题, '化学反应怎么直接变成电能', 'layerOf(原电池).核心问题');
  has(f('原电池').判据, '盐桥', 'layerOf(原电池).判据 记盐桥');
  has(f('原电池').边界, '不涉及外界通电迫使反应发生的电解过程', 'layerOf(原电池).边界 记电解边界');

  eq(f('电解').层, '电解层', 'layerOf(电解).层');
  has(f('电解').核心问题, '电能怎么驱动化学反应', 'layerOf(电解).核心问题');
  has(f('电解').判据, '氯碱工业', 'layerOf(电解).判据 记氯碱工业');
  has(f('电解').边界, '不涉及原电池自发对外做电功', 'layerOf(电解).边界 记原电池边界');

  eq(f('腐蚀').层, '防护层', 'layerOf(腐蚀).层');
  has(f('腐蚀').核心问题, '金属为什么被腐蚀', 'layerOf(腐蚀).核心问题');
  has(f('腐蚀').判据, '析氢腐蚀', 'layerOf(腐蚀).判据 记析氢');
  has(f('腐蚀').判据, '暖贴', 'layerOf(腐蚀).判据 记暖贴');
  has(f('腐蚀').边界, '不涉及原电池的构造与化学电源', 'layerOf(腐蚀).边界 记电池边界');

  eq(f('析氢腐蚀').层, '防护层', 'layerOf(析氢腐蚀).层');
  eq(f('牺牲阳极法').层, '防护层', 'layerOf(牺牲阳极法).层');
  eq(f('电镀').层, '电解层', 'layerOf(电镀).层');
  eq(f('燃料电池').层, '电池层', 'layerOf(燃料电池).层');

  eq(f('三层').层, '三层划分', 'layerOf(三层).层');
  has(f('三层').判据, '电池层＝第一节 原电池', 'layerOf(三层).判据 记电池层对应');
  has(f('三层').边界, '不同名不同义', 'layerOf(三层).边界 记与保护层区别');

  ok(f('') === null, 'layerOf 空串返回 null');
  ok(f(null) === null, 'layerOf null 返回 null');
  ok(f(undefined) === null, 'layerOf undefined 返回 null');
  ok(f('   ') === null, 'layerOf 纯空白返回 null');
  const e = f('完全无关zzz');
  eq(keysOf(e), '层,核心问题,判据,边界,说明', 'layerOf 未匹配返回 5 键');
  eq(e.层, null, 'layerOf 未匹配 层 为 null');
  str(e.说明, 'layerOf 未匹配 说明 非空');
}

/* ===== 11. TRAPS 与 trapOf ===== */
{
  const T = M.TRAPS;
  arr(T, 'TRAPS 是非空数组');
  eq(T.length, 300, 'TRAPS 共 300 条');
  const ys = T.filter(t => t.a === '对').length;
  eq(ys, 205, 'TRAPS 对 205 条');
  eq(T.length - ys, 95, 'TRAPS 错 95 条');
  let badKey = 0, badA = 0, badOk = 0, badWhy = 0, badQuote = 0, badSelf = 0;
  const seen = new Set();
  let dup = 0;
  for (const t of T) {
    if (keysOf(t) !== 'q,a,why,ok') badKey++;
    if (t.a !== '对' && t.a !== '错') badA++;
    if (t.ok !== (t.a === '对')) badOk++;
    if (typeof t.why !== 'string' || t.why.length < 6) badWhy++;
    if (/['\\]/.test(t.q) || /['\\]/.test(t.why)) badQuote++;
    const nq = NQ(t.q);
    if (seen.has(nq)) dup++;
    else seen.add(nq);
    const hit = M.trapOf(t.q);
    if (!hit || NQ(hit.q) !== nq) badSelf++;
  }
  eq(badKey, 0, 'TRAPS 键序列全为 q,a,why,ok');
  eq(badA, 0, 'TRAPS.a 全为对/错');
  eq(badOk, 0, 'TRAPS.ok 与 a 全一致');
  eq(badWhy, 0, 'TRAPS.why 全部不少于 6 字符');
  eq(badQuote, 0, 'TRAPS 题干与 why 无单引号反斜杠');
  eq(dup, 0, 'TRAPS 题干去空白后全局唯一');
  eq(badSelf, 0, 'TRAPS 每条都能被 trapOf 自命中');
  eq(seen.size, 300, 'TRAPS 唯一题干 300 条');

  const t1 = M.trapOf('原电池是将化学能转化为电能的装置');
  obj(t1, 'trapOf 精确命中返回对象');
  eq(keysOf(t1), 'q,a,why,ok', 'trapOf 命中项键序列');
  eq(t1.a, '对', 'trapOf 精确命中 原电池定义 判对');
  const t2 = M.trapOf('盐桥');
  obj(t2, 'trapOf 包含命中返回对象');
  has(t2.q, '盐桥', 'trapOf(盐桥) 命中含盐桥的题干');
  ok(M.trapOf('') === null, 'trapOf 空串返回 null');
  ok(M.trapOf(null) === null, 'trapOf null 返回 null');
  ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
  ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');
  ok(M.trapOf('完全无关zzz') === null, 'trapOf 未匹配返回 null');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必1 第四章 化学反应与电能 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
