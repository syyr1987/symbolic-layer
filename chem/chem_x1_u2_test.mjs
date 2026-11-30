/* ============================================================
 * 测试层 · 高中化学 选择性必修1 第二章 化学反应速率与化学平衡
 * 对应事实层：chem_x1_u2.mjs
 * 三层：机理层 / 限度层 / 方向层
 * 断言措辞一律取自 dump 输出的实际值，不凭语言习惯改写
 * ============================================================ */
import * as M from './chem_x1_u2.mjs';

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
  obj(x, 'UNIT_OPENING');
  eq(keysOf(x), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
  has(x.章, '第二章', 'UNIT_OPENING.章 序号');
  has(x.章, '化学反应速率与化学平衡', 'UNIT_OPENING.章 标题');
  has(x.节, '第一节 化学反应速率', 'UNIT_OPENING.节 第一节');
  has(x.节, '第二节 化学平衡', 'UNIT_OPENING.节 第二节');
  has(x.节, '第三节 化学反应的方向', 'UNIT_OPENING.节 第三节');
  has(x.节, '第四节 化学反应的调控', 'UNIT_OPENING.节 第四节');
  has(x.引言, '反应的快慢和历程', 'UNIT_OPENING.引言 第一方面');
  has(x.引言, '反应机理', 'UNIT_OPENING.引言 反应机理');
  has(x.引言, '反应的趋势和限度', 'UNIT_OPENING.引言 第二方面');
  has(x.引言, '反应方向', 'UNIT_OPENING.引言 反应方向');
  has(x.引言, '化学平衡', 'UNIT_OPENING.引言 化学平衡');
  has(x.引言, '工农业生产', 'UNIT_OPENING.引言 意义');
  has(x.caveat, '连排', 'UNIT_OPENING.caveat 连排');
}
{
  const x = M.UNIT_SKELETON;
  obj(x, 'UNIT_SKELETON');
  eq(keysOf(x), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  has(x.对象, '选必1 第二章', 'UNIT_SKELETON.对象');
  arr(x.layers, 'UNIT_SKELETON.layers');
  eq(x.layers.length, 3, 'UNIT_SKELETON.layers 三层');
  eq(keysOf(x.layers[0]), '层,覆盖,核心', 'layers[0] 键序列');
  eq(x.layers[0].层, '机理层', 'layers[0].层');
  has(x.layers[0].覆盖, '第一节 化学反应速率', 'layers[0].覆盖');
  has(x.layers[0].核心, '经过什么步骤', 'layers[0].核心');
  eq(x.layers[1].层, '限度层', 'layers[1].层');
  has(x.layers[1].覆盖, '第二节 化学平衡', 'layers[1].覆盖 第二节');
  has(x.layers[1].覆盖, '第四节 化学反应的调控', 'layers[1].覆盖 第四节');
  has(x.layers[1].核心, '怎么选条件', 'layers[1].核心');
  eq(x.layers[2].层, '方向层', 'layers[2].层');
  has(x.layers[2].覆盖, '第三节 化学反应的方向', 'layers[2].覆盖');
  has(x.layers[2].核心, '能不能自己发生', 'layers[2].核心');
  has(x.caveat, '反应机理', 'UNIT_SKELETON.caveat 反应机理');
  has(x.caveat, '限度', 'UNIT_SKELETON.caveat 限度');
  has(x.caveat, '速率层/平衡层', 'UNIT_SKELETON.caveat 避让');
}
{
  const x = M.CONCEPT_MAP;
  obj(x, 'CONCEPT_MAP');
  eq(keysOf(x), '对象,第一节,第二节,第三节,第四节,主线,caveat', 'CONCEPT_MAP 键序列');
  has(x.对象, '概念主线', 'CONCEPT_MAP.对象');
  has(x.第一节, 'v=Δc/Δt', 'CONCEPT_MAP.第一节 公式');
  has(x.第一节, 'mol/(L·s)', 'CONCEPT_MAP.第一节 单位');
  has(x.第一节, '活化能', 'CONCEPT_MAP.第一节 活化能');
  has(x.第一节, '基元反应', 'CONCEPT_MAP.第一节 基元反应');
  has(x.第二节, '可逆反应', 'CONCEPT_MAP.第二节 可逆反应');
  has(x.第二节, '平衡常数', 'CONCEPT_MAP.第二节 平衡常数');
  has(x.第二节, '勒夏特列原理', 'CONCEPT_MAP.第二节 勒夏特列');
  has(x.第三节, '混乱度', 'CONCEPT_MAP.第三节 混乱度');
  has(x.第三节, 'ΔG=ΔH-TΔS', 'CONCEPT_MAP.第三节 自由能');
  has(x.第四节, '10~30 MPa', 'CONCEPT_MAP.第四节 压强');
  has(x.第四节, '400~500 ℃', 'CONCEPT_MAP.第四节 温度');
  has(x.第四节, '铁触媒', 'CONCEPT_MAP.第四节 铁触媒');
  has(x.主线, '快慢', 'CONCEPT_MAP.主线 快慢');
  has(x.主线, '限度', 'CONCEPT_MAP.主线 限度');
  has(x.主线, '方向', 'CONCEPT_MAP.主线 方向');
  has(x.主线, '调控', 'CONCEPT_MAP.主线 调控');
  has(x.caveat, '非教材原句', 'CONCEPT_MAP.caveat 非原句');
}
{
  const x = M.TEXT_BOUNDARY;
  obj(x, 'TEXT_BOUNDARY');
  eq(keysOf(x), '对象,行数,节结构,页眉残留,英文残留,图注缺失,上标丢失,表格错行,双栏交错,乱码,缺题干,caveat', 'TEXT_BOUNDARY 键序列');
  has(x.行数, '968 行', 'TEXT_BOUNDARY.行数 行数');
  has(x.行数, '54461 字节', 'TEXT_BOUNDARY.行数 字节');
  has(x.节结构, '章首引言', 'TEXT_BOUNDARY.节结构 引言');
  has(x.节结构, '实验活动 1', 'TEXT_BOUNDARY.节结构 实验活动');
  has(x.页眉残留, '化学反应速率与化学平衡', 'TEXT_BOUNDARY.页眉残留');
  has(x.英文残留, 'chemical reaction rate', 'TEXT_BOUNDARY.英文残留');
  has(x.英文残留, 'Le Chatelier principle', 'TEXT_BOUNDARY.英文残留 勒夏特列');
  has(x.图注缺失, '14 幅', 'TEXT_BOUNDARY.图注缺失 幅数');
  has(x.上标丢失, '10^28', 'TEXT_BOUNDARY.上标丢失 1028');
  has(x.上标丢失, 'K>10^5', 'TEXT_BOUNDARY.上标丢失 K');
  has(x.表格错行, '表 2-1', 'TEXT_BOUNDARY.表格错行 表2-1');
  has(x.表格错行, '表 2-2', 'TEXT_BOUNDARY.表格错行 表2-2');
  has(x.双栏交错, '飞秒化学', 'TEXT_BOUNDARY.双栏交错 飞秒');
  has(x.双栏交错, '勒夏特列', 'TEXT_BOUNDARY.双栏交错 勒夏特列');
  has(x.乱码, 'ԍूὍMPa', 'TEXT_BOUNDARY.乱码 图2-11');
  has(x.缺题干, '原理分析表', 'TEXT_BOUNDARY.缺题干 原理分析表');
  has(x.caveat, '24 类', 'TEXT_BOUNDARY.caveat 类数');
}

/* ===== 2. 机理层 · 化学反应速率的表示与测定 ===== */
{
  const x = M.REACTION_RATE_INTRO;
  obj(x, 'REACTION_RATE_INTRO');
  eq(keysOf(x), '对象,速率引入,定义,公式,计量数关系,例计算,平均速率脚注,caveat', 'REACTION_RATE_INTRO 键序列');
  has(x.对象, '化学反应速率的表示', 'REACTION_RATE_INTRO.对象');
  has(x.速率引入, '火药的爆炸在瞬间完成', 'REACTION_RATE_INTRO.速率引入 火药');
  has(x.速率引入, '老化', 'REACTION_RATE_INTRO.速率引入 老化');
  has(x.速率引入, '岩石风化', 'REACTION_RATE_INTRO.速率引入 风化');
  has(x.定义, '有关物质的量随着时间变化的多少', 'REACTION_RATE_INTRO.定义 核心');
  has(x.定义, '单位时间、单位体积', 'REACTION_RATE_INTRO.定义 单位');
  has(x.定义, '体积是恒定的', 'REACTION_RATE_INTRO.定义 恒容');
  has(x.公式, 'v = Δc/Δt', 'REACTION_RATE_INTRO.公式 表达式');
  has(x.公式, 'mol/(L·s)', 'REACTION_RATE_INTRO.公式 单位');
  has(x.公式, '取正值', 'REACTION_RATE_INTRO.公式 正值');
  has(x.计量数关系, 'mA + nB = pC + qD', 'REACTION_RATE_INTRO.计量数关系 通式');
  has(x.计量数关系, 'v(A)/m = v(B)/n = v(C)/p = v(D)/q', 'REACTION_RATE_INTRO.计量数关系 比例');
  has(x.例计算, 'N2+3H2⇌2NH3', 'REACTION_RATE_INTRO.例计算 反应');
  has(x.例计算, '0.8 mol/L', 'REACTION_RATE_INTRO.例计算 起始');
  has(x.例计算, '0.7 mol/L', 'REACTION_RATE_INTRO.例计算 5 min');
  has(x.例计算, 'Δc(N2)=-0.1 mol/L', 'REACTION_RATE_INTRO.例计算 Δc');
  eq(x.平均速率脚注, '严格地说，这里是指化学反应的平均速率。', 'REACTION_RATE_INTRO.平均速率脚注');
  has(x.caveat, '连排', 'REACTION_RATE_INTRO.caveat 连排');
  has(x.caveat, 'chemical reaction rate', 'REACTION_RATE_INTRO.caveat 英文');
}
{
  const x = M.RATE_MEASURE;
  obj(x, 'RATE_MEASURE');
  eq(keysOf(x), '对象,原理,可观测量,颜色法,caveat', 'RATE_MEASURE 键序列');
  has(x.对象, '化学反应速率的测定', 'RATE_MEASURE.对象');
  has(x.原理, '可以通过实验测定', 'RATE_MEASURE.原理 可测');
  has(x.原理, '浓度', 'RATE_MEASURE.原理 浓度');
  has(x.可观测量, '气体的体积', 'RATE_MEASURE.可观测量 体积');
  has(x.可观测量, '体系的压强', 'RATE_MEASURE.可观测量 压强');
  has(x.可观测量, '颜色的深浅', 'RATE_MEASURE.可观测量 颜色');
  has(x.可观测量, '光的吸收', 'RATE_MEASURE.可观测量 光吸收');
  has(x.可观测量, '导电能力', 'RATE_MEASURE.可观测量 导电');
  has(x.颜色法, '比例关系', 'RATE_MEASURE.颜色法 比例');
  has(x.颜色法, '明显的颜色', 'RATE_MEASURE.颜色法 颜色');
  has(x.caveat, '列举', 'RATE_MEASURE.caveat 列举');
}
{
  const x = M.RATE_FACTORS;
  obj(x, 'RATE_FACTORS');
  eq(keysOf(x), '对象,决定因素,外界因素,浓度,温度,压强,催化剂,caveat', 'RATE_FACTORS 键序列');
  has(x.对象, '影响化学反应速率的因素', 'RATE_FACTORS.对象');
  has(x.决定因素, '组成、结构和性质', 'RATE_FACTORS.决定因素');
  has(x.外界因素, '浓度、压强、温度及催化剂', 'RATE_FACTORS.外界因素');
  has(x.浓度, '增大反应物浓度，化学反应速率增大', 'RATE_FACTORS.浓度 增大');
  has(x.浓度, '降低反应物浓度，化学反应速率减小', 'RATE_FACTORS.浓度 降低');
  has(x.温度, '温度每升高 10 ℃', 'RATE_FACTORS.温度 10 ℃');
  has(x.温度, '2~4 倍', 'RATE_FACTORS.温度 倍数');
  has(x.压强, '有气体参加', 'RATE_FACTORS.压强 气体');
  has(x.催化剂, '改变化学反应速率', 'RATE_FACTORS.催化剂');
  has(x.caveat, '定性结论', 'RATE_FACTORS.caveat 定性');
  has(x.caveat, '2~4 倍', 'RATE_FACTORS.caveat 倍数');
}
{
  const x = M.EXP_RATE_QUAL;
  obj(x, 'EXP_RATE_QUAL');
  eq(keysOf(x), '对象,提出问题,实验用品,试剂,方案设计,问题与讨论,caveat', 'EXP_RATE_QUAL 键序列');
  has(x.对象, '实验探究Ⅰ', 'EXP_RATE_QUAL.对象 编号');
  has(x.提出问题, '浓度、温度、催化剂', 'EXP_RATE_QUAL.提出问题 因素');
  has(x.提出问题, '如何测定化学反应速率', 'EXP_RATE_QUAL.提出问题 测定');
  has(x.实验用品, '烧杯', 'EXP_RATE_QUAL.实验用品 烧杯');
  has(x.实验用品, '秒表', 'EXP_RATE_QUAL.实验用品 秒表');
  has(x.试剂, 'Na2S2O3', 'EXP_RATE_QUAL.试剂 硫代硫酸钠');
  has(x.试剂, 'H2O2', 'EXP_RATE_QUAL.试剂 双氧水');
  has(x.试剂, 'FeCl3', 'EXP_RATE_QUAL.试剂 氯化铁');
  has(x.方案设计, '影响因素', 'EXP_RATE_QUAL.方案设计 列一');
  has(x.方案设计, '实验现象比较', 'EXP_RATE_QUAL.方案设计 列二');
  has(x.caveat, '空白待填', 'EXP_RATE_QUAL.caveat 空白');
}
{
  const x = M.EXP_RATE_QUANT;
  obj(x, 'EXP_RATE_QUANT');
  eq(keysOf(x), '对象,装置,步骤,变量,表格,图注,caveat', 'EXP_RATE_QUANT 键序列');
  has(x.对象, '实验探究Ⅱ', 'EXP_RATE_QUANT.对象 编号');
  has(x.装置, '图 2-1', 'EXP_RATE_QUANT.装置 图号');
  has(x.步骤, '2 g 锌粒', 'EXP_RATE_QUANT.步骤 锌粒');
  has(x.步骤, '40 mL 1 mol/L H2SO4', 'EXP_RATE_QUANT.步骤 硫酸');
  has(x.步骤, '10 mL H2', 'EXP_RATE_QUANT.步骤 氢气');
  has(x.变量, '4 mol/L', 'EXP_RATE_QUANT.变量 浓度');
  has(x.变量, '增加还是减少', 'EXP_RATE_QUANT.变量 提问');
  has(x.图注, '测定锌与稀硫酸反应速率的装置', 'EXP_RATE_QUANT.图注');
  has(x.caveat, '原图未保留', 'EXP_RATE_QUANT.caveat 原图');
}
{
  const x = M.ELEMENTARY_REACTION;
  obj(x, 'ELEMENTARY_REACTION');
  eq(keysOf(x), '对象,多步性,实例,基元反应定义,反应历程,先决条件,碰撞次数,自由基脚注,caveat', 'ELEMENTARY_REACTION 键序列');
  has(x.对象, '基元反应与反应历程', 'ELEMENTARY_REACTION.对象');
  has(x.多步性, '大多数化学反应', 'ELEMENTARY_REACTION.多步性 多数');
  has(x.多步性, '多个反应步骤', 'ELEMENTARY_REACTION.多步性 多步');
  has(x.实例, '2HI=H2+I2', 'ELEMENTARY_REACTION.实例 总式');
  has(x.实例, '2HI→H2+2I·', 'ELEMENTARY_REACTION.实例 第一步');
  has(x.实例, '2I·→I2', 'ELEMENTARY_REACTION.实例 第二步');
  has(x.基元反应定义, '每一步反应都称为基元反应', 'ELEMENTARY_REACTION.基元反应定义');
  has(x.反应历程, '反应历程又称反应机理', 'ELEMENTARY_REACTION.反应历程 又称');
  has(x.先决条件, '必须发生碰撞', 'ELEMENTARY_REACTION.先决条件 碰撞');
  has(x.碰撞次数, '10^28 次', 'ELEMENTARY_REACTION.碰撞次数 10^28');
  has(x.碰撞次数, '每立方厘米', 'ELEMENTARY_REACTION.碰撞次数 空间');
  has(x.碰撞次数, '并不是反应物分子的每一次碰撞都能发生反应', 'ELEMENTARY_REACTION.碰撞次数 结论');
  has(x.自由基脚注, '带有单电子的原子或原子团', 'ELEMENTARY_REACTION.自由基脚注');
  has(x.caveat, '1028', 'ELEMENTARY_REACTION.caveat 上标');
}

{
  const x = M.EFFECTIVE_COLLISION;
  obj(x, 'EFFECTIVE_COLLISION');
  eq(keysOf(x), '对象,有效碰撞,活化分子,活化能定义,能量关系,图注,思考,caveat', 'EFFECTIVE_COLLISION 键序列');
  has(x.对象, '有效碰撞', 'EFFECTIVE_COLLISION.对象 有效碰撞');
  has(x.对象, '活化能', 'EFFECTIVE_COLLISION.对象 活化能');
  eq(x.有效碰撞, '我们把能够发生化学反应的碰撞叫做有效碰撞。', 'EFFECTIVE_COLLISION.有效碰撞');
  has(x.活化分子, '足够的能量', 'EFFECTIVE_COLLISION.活化分子 能量');
  has(x.活化分子, '合适的取向', 'EFFECTIVE_COLLISION.活化分子 取向');
  has(x.活化能定义, '平均能量与反应物分子具有的平均能量之差', 'EFFECTIVE_COLLISION.活化能定义');
  has(x.能量关系, 'E1 表示反应的活化能', 'EFFECTIVE_COLLISION.能量关系 E1');
  has(x.能量关系, 'E2 表示活化分子变成生成物分子放出的能量', 'EFFECTIVE_COLLISION.能量关系 E2');
  has(x.能量关系, 'E1-E2 表示反应热', 'EFFECTIVE_COLLISION.能量关系 反应热');
  has(x.图注, '图 2-3', 'EFFECTIVE_COLLISION.图注');
  has(x.思考, '碰撞理论', 'EFFECTIVE_COLLISION.思考 碰撞理论');
  has(x.思考, '增大反应物的浓度', 'EFFECTIVE_COLLISION.思考 浓度');
  has(x.思考, '升高温度', 'EFFECTIVE_COLLISION.思考 温度');
  has(x.caveat, 'effective collision', 'EFFECTIVE_COLLISION.caveat 英文');
}
{
  const x = M.COLLISION_EXPLAIN;
  obj(x, 'COLLISION_EXPLAIN');
  eq(keysOf(x), '对象,前提,浓度解释,温度解释,催化剂解释,图注,caveat', 'COLLISION_EXPLAIN 键序列');
  has(x.对象, '碰撞理论', 'COLLISION_EXPLAIN.对象');
  has(x.前提, '活化分子的百分数是一定的', 'COLLISION_EXPLAIN.前提 百分数');
  has(x.前提, '与反应物的浓度成正比', 'COLLISION_EXPLAIN.前提 正比');
  has(x.浓度解释, '单位体积内活化分子数增多', 'COLLISION_EXPLAIN.浓度解释 分子数');
  has(x.浓度解释, '有效碰撞的次数增加', 'COLLISION_EXPLAIN.浓度解释 碰撞');
  has(x.温度解释, '一部分原来能量较低的分子变成活化分子', 'COLLISION_EXPLAIN.温度解释 转化');
  has(x.温度解释, '活化分子的百分数', 'COLLISION_EXPLAIN.温度解释 百分数');
  has(x.催化剂解释, '改变反应历程', 'COLLISION_EXPLAIN.催化剂解释 历程');
  has(x.催化剂解释, '改变反应的活化能', 'COLLISION_EXPLAIN.催化剂解释 活化能');
  has(x.催化剂解释, '降低了很多', 'COLLISION_EXPLAIN.催化剂解释 降低');
  has(x.图注, '图 2-4', 'COLLISION_EXPLAIN.图注');
  has(x.caveat, '实线/虚线', 'COLLISION_EXPLAIN.caveat 线型');
}
{
  const x = M.CATALYST_VALUE;
  obj(x, 'CATALYST_VALUE');
  eq(keysOf(x), '对象,工业地位,生命现象,研究意义,caveat', 'CATALYST_VALUE 键序列');
  has(x.对象, '催化剂的价值', 'CATALYST_VALUE.对象');
  has(x.工业地位, '诺贝尔奖', 'CATALYST_VALUE.工业地位 诺奖');
  has(x.工业地位, '技术改造和更新的关键', 'CATALYST_VALUE.工业地位 关键');
  has(x.生命现象, '光合作用', 'CATALYST_VALUE.生命现象 光合');
  has(x.生命现象, '蛋白质的分解', 'CATALYST_VALUE.生命现象 蛋白质');
  has(x.生命现象, '酶', 'CATALYST_VALUE.生命现象 酶');
  has(x.研究意义, '高科技领域', 'CATALYST_VALUE.研究意义');
  has(x.caveat, '定性评价', 'CATALYST_VALUE.caveat');
}
{
  const x = M.OTHER_METHODS;
  obj(x, 'OTHER_METHODS');
  eq(keysOf(x), '对象,列举,总述,caveat', 'OTHER_METHODS 键序列');
  has(x.对象, '其他改变化学反应速率的方法', 'OTHER_METHODS.对象');
  has(x.列举, '光辐照', 'OTHER_METHODS.列举 光');
  has(x.列举, '放射线辐照', 'OTHER_METHODS.列举 放射线');
  has(x.列举, '超声波', 'OTHER_METHODS.列举 超声波');
  has(x.列举, '电弧', 'OTHER_METHODS.列举 电弧');
  has(x.列举, '强磁场', 'OTHER_METHODS.列举 磁场');
  has(x.列举, '高速研磨', 'OTHER_METHODS.列举 研磨');
  has(x.总述, '向反应体系输入能量', 'OTHER_METHODS.总述');
  has(x.caveat, '只列举手段名称', 'OTHER_METHODS.caveat');
}
{
  const x = M.FEMTOCHEMISTRY;
  obj(x, 'FEMTOCHEMISTRY');
  eq(keysOf(x), '对象,时间分辨,泽维尔,氢与二氧化碳,意义,诺奖,启示,caveat', 'FEMTOCHEMISTRY 键序列');
  has(x.对象, '飞秒化学', 'FEMTOCHEMISTRY.对象');
  has(x.时间分辨, '10^-15~10^-12 s', 'FEMTOCHEMISTRY.时间分辨 尺度');
  has(x.时间分辨, '1 fs=10^-15 s', 'FEMTOCHEMISTRY.时间分辨 换算');
  has(x.时间分辨, '10^-2 s', 'FEMTOCHEMISTRY.时间分辨 百米');
  has(x.泽维尔, 'ICN', 'FEMTOCHEMISTRY.泽维尔 ICN');
  has(x.泽维尔, '(205±30)×10^-15 s', 'FEMTOCHEMISTRY.泽维尔 时间');
  has(x.泽维尔, '1946—2016', 'FEMTOCHEMISTRY.泽维尔 生卒');
  has(x.氢与二氧化碳, 'H·+CO2', 'FEMTOCHEMISTRY.氢与二氧化碳 反应');
  has(x.氢与二氧化碳, 'H…O…CO', 'FEMTOCHEMISTRY.氢与二氧化碳 过渡态');
  has(x.意义, '控制反应进程', 'FEMTOCHEMISTRY.意义');
  has(x.诺奖, '1999 年', 'FEMTOCHEMISTRY.诺奖 年份');
  has(x.诺奖, '诺贝尔化学奖', 'FEMTOCHEMISTRY.诺奖 奖项');
  has(x.启示, '硬件', 'FEMTOCHEMISTRY.启示 硬件');
  has(x.启示, '软件', 'FEMTOCHEMISTRY.启示 软件');
  has(x.caveat, '双栏排版', 'FEMTOCHEMISTRY.caveat 双栏');
}
{
  const x = M.SECTION1_EXERCISES;
  obj(x, 'SECTION1_EXERCISES');
  eq(keysOf(x), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  has(x.对象, '第一节', 'SECTION1_EXERCISES.对象 节');
  has(x.对象, '练习与应用', 'SECTION1_EXERCISES.对象 栏目');
  arr(x.items, 'SECTION1_EXERCISES.items');
  eq(x.items.length, 7, 'SECTION1_EXERCISES.items 题数');
  has(x.items[0], '金属的腐蚀', 'SECTION1_EXERCISES 第 1 题');
  has(x.items[1], '活化分子百分数', 'SECTION1_EXERCISES 第 2 题');
  has(x.items[2], '4NH3+5O2=4NO+6H2O', 'SECTION1_EXERCISES 第 3 题');
  has(x.items[3], '2v(B)=3v(A)', 'SECTION1_EXERCISES 第 4 题');
  has(x.items[4], '有催化剂参与', 'SECTION1_EXERCISES 第 5 题');
  has(x.items[5], 'PbO2', 'SECTION1_EXERCISES 第 6 题');
  has(x.items[6], '比表面积', 'SECTION1_EXERCISES 第 7 题');
  has(x.caveat, '错行', 'SECTION1_EXERCISES.caveat 错行');
}

/* ===== 3. 限度层 · 化学平衡状态与平衡常数 ===== */
{
  const x = M.EQUILIBRIUM_STATE;
  obj(x, 'EQUILIBRIUM_STATE');
  eq(keysOf(x), '对象,引入,可逆反应,正向过程,逆向过程,定义,完整表述,图注,caveat', 'EQUILIBRIUM_STATE 键序列');
  eq(x.对象, '化学平衡状态', 'EQUILIBRIUM_STATE.对象');
  has(x.引入, '只考虑化学反应速率是不够的', 'EQUILIBRIUM_STATE.引入 速率不够');
  has(x.引入, '原料尽可能快地转化为产品', 'EQUILIBRIUM_STATE.引入 快');
  has(x.引入, '原料尽可能多地转化为产品', 'EQUILIBRIUM_STATE.引入 多');
  has(x.引入, '化学反应进行的限度', 'EQUILIBRIUM_STATE.引入 限度');
  has(x.可逆反应, '很多化学反应是可逆的', 'EQUILIBRIUM_STATE.可逆反应 可逆');
  has(x.可逆反应, 'N2+3H2⇌2NH3', 'EQUILIBRIUM_STATE.可逆反应 合成氨');
  has(x.可逆反应, '高温、高压、催化剂', 'EQUILIBRIUM_STATE.可逆反应 条件');
  has(x.正向过程, '图 2-5(a)', 'EQUILIBRIUM_STATE.正向过程 图号');
  has(x.正向过程, 'NH3 的浓度逐渐增大', 'EQUILIBRIUM_STATE.正向过程 增大');
  has(x.正向过程, '均不再改变', 'EQUILIBRIUM_STATE.正向过程 不变');
  has(x.逆向过程, '图 2-5(b)', 'EQUILIBRIUM_STATE.逆向过程 图号');
  has(x.逆向过程, 'NH3 发生分解反应', 'EQUILIBRIUM_STATE.逆向过程 分解');
  has(x.定义, '正、逆反应的速率相等', 'EQUILIBRIUM_STATE.定义 速率相等');
  has(x.定义, '浓度均保持不变', 'EQUILIBRIUM_STATE.定义 浓度不变');
  has(x.定义, '化学平衡状态，简称化学平衡', 'EQUILIBRIUM_STATE.定义 命名');
  has(x.定义, '化学平衡是一种动态平衡', 'EQUILIBRIUM_STATE.定义 动态');
  has(x.完整表述, '正反应和逆反应的速率相等', 'EQUILIBRIUM_STATE.完整表述 速率');
  has(x.完整表述, '各组分的浓度保持不变的状态', 'EQUILIBRIUM_STATE.完整表述 浓度');
  has(x.图注, '图 2-5', 'EQUILIBRIUM_STATE.图注 图号');
  has(x.图注, '浓度随时间变化示意图', 'EQUILIBRIUM_STATE.图注 内容');
  has(x.caveat, 'reversible reaction', 'EQUILIBRIUM_STATE.caveat 英文 1');
  has(x.caveat, 'chemical equilibrium', 'EQUILIBRIUM_STATE.caveat 英文 2');
  has(x.caveat, '图 2-5 原图未保留', 'EQUILIBRIUM_STATE.caveat 原图');
  has(x.caveat, '衡状态', 'EQUILIBRIUM_STATE.caveat 被切断');
}
{
  const x = M.IMAGE_ANALYSIS;
  obj(x, 'IMAGE_ANALYSIS');
  eq(keysOf(x), '对象,用途,要点,caveat', 'IMAGE_ANALYSIS 键序列');
  eq(x.对象, '方法栏目 图像分析', 'IMAGE_ANALYSIS.对象');
  has(x.用途, '溶解度曲线', 'IMAGE_ANALYSIS.用途 溶解度');
  has(x.用途, '物质浓度随时间变化的曲线', 'IMAGE_ANALYSIS.用途 浓度曲线');
  has(x.要点, '横坐标和纵坐标的含义', 'IMAGE_ANALYSIS.要点 坐标');
  has(x.要点, '曲线的斜率或者趋势', 'IMAGE_ANALYSIS.要点 斜率');
  has(x.要点, '起点、终点、交点和拐点', 'IMAGE_ANALYSIS.要点 特殊点');
  has(x.要点, '等温线、等压线', 'IMAGE_ANALYSIS.要点 辅助线');
  has(x.caveat, '方法论提示', 'IMAGE_ANALYSIS.caveat 栏目性质');
}
{
  const x = M.EQUILIBRIUM_CONSTANT;
  obj(x, 'EQUILIBRIUM_CONSTANT');
  eq(keysOf(x), '对象,引入,数据处理,浓度商,表达式,影响因素,判据,K意义,完全判据,caveat', 'EQUILIBRIUM_CONSTANT 键序列');
  eq(x.对象, '化学平衡常数', 'EQUILIBRIUM_CONSTANT.对象');
  has(x.引入, 'H2(g)+I2(g)⇌2HI(g)', 'EQUILIBRIUM_CONSTANT.引入 反应');
  has(x.引入, '457.6 ℃', 'EQUILIBRIUM_CONSTANT.引入 温度');
  has(x.引入, '表 2-1', 'EQUILIBRIUM_CONSTANT.引入 表号');
  has(x.数据处理, 'c^2(HI)/(c(H2)·c(I2))', 'EQUILIBRIUM_CONSTANT.数据处理 比值式');
  has(x.数据处理, '六组数据', 'EQUILIBRIUM_CONSTANT.数据处理 六组');
  has(x.数据处理, '48.70', 'EQUILIBRIUM_CONSTANT.数据处理 平均值');
  has(x.浓度商, 'mA(g)+nB(g)⇌pC(g)+qD(g)', 'EQUILIBRIUM_CONSTANT.浓度商 通式');
  has(x.浓度商, 'c^p(C)·c^q(D)', 'EQUILIBRIUM_CONSTANT.浓度商 分子');
  has(x.浓度商, '常用 Q 表示', 'EQUILIBRIUM_CONSTANT.浓度商 Q');
  has(x.表达式, '=K', 'EQUILIBRIUM_CONSTANT.表达式 K');
  has(x.表达式, '称为化学平衡常数，简称平衡常数', 'EQUILIBRIUM_CONSTANT.表达式 命名');
  has(x.表达式, '固体或液体纯物质一般不列入', 'EQUILIBRIUM_CONSTANT.表达式 固液');
  has(x.影响因素, '表明化学反应限度的一个特征值', 'EQUILIBRIUM_CONSTANT.影响因素 特征值');
  has(x.影响因素, '通常情况下只受温度影响', 'EQUILIBRIUM_CONSTANT.影响因素 温度');
  has(x.判据, '浓度商等于平衡常数', 'EQUILIBRIUM_CONSTANT.判据 相等');
  has(x.判据, '表明反应达到限度', 'EQUILIBRIUM_CONSTANT.判据 限度');
  has(x.K意义, '生成物所占的比例越大', 'EQUILIBRIUM_CONSTANT.K意义 比例');
  has(x.K意义, '正反应进行的程度越大', 'EQUILIBRIUM_CONSTANT.K意义 程度');
  has(x.K意义, '转化率越大', 'EQUILIBRIUM_CONSTANT.K意义 转化率');
  has(x.K意义, '越不完全', 'EQUILIBRIUM_CONSTANT.K意义 反向');
  has(x.完全判据, 'K>10^5', 'EQUILIBRIUM_CONSTANT.完全判据 阈值');
  has(x.完全判据, '基本完全', 'EQUILIBRIUM_CONSTANT.完全判据 结论');
  has(x.caveat, 'K>105', 'EQUILIBRIUM_CONSTANT.caveat 上标');
  has(x.caveat, '分式横线', 'EQUILIBRIUM_CONSTANT.caveat 横线');
  has(x.caveat, '浓度商', 'EQUILIBRIUM_CONSTANT.caveat 交错');
}
{
  const x = M.EQUILIBRIUM_TABLE;
  obj(x, 'EQUILIBRIUM_TABLE');
  eq(keysOf(x), '对象,背景,第一组,第二组,第三组,第四组,第五组,第六组,平均值,caveat', 'EQUILIBRIUM_TABLE 键序列');
  has(x.对象, '表 2-1', 'EQUILIBRIUM_TABLE.对象 表号');
  has(x.对象, '457.6 ℃', 'EQUILIBRIUM_TABLE.对象 温度');
  has(x.对象, 'H2(g)+I2(g)⇌2HI(g)', 'EQUILIBRIUM_TABLE.对象 反应');
  has(x.背景, '起始时各物质的浓度', 'EQUILIBRIUM_TABLE.背景 起始');
  has(x.背景, '平衡时各物质的浓度', 'EQUILIBRIUM_TABLE.背景 平衡');
  has(x.背景, 'c^2(HI)/(c(H2)·c(I2))', 'EQUILIBRIUM_TABLE.背景 比值列');
  has(x.第一组, '1.197×10^-2', 'EQUILIBRIUM_TABLE.第一组 起始');
  has(x.第一组, '48.37', 'EQUILIBRIUM_TABLE.第一组 比值');
  has(x.第二组, '1.228×10^-2', 'EQUILIBRIUM_TABLE.第二组 起始');
  has(x.第二组, '48.62', 'EQUILIBRIUM_TABLE.第二组 比值');
  has(x.第三组, '1.201×10^-2', 'EQUILIBRIUM_TABLE.第三组 起始');
  has(x.第三组, '49.54', 'EQUILIBRIUM_TABLE.第三组 比值');
  has(x.第四组, '1.520×10^-2', 'EQUILIBRIUM_TABLE.第四组 起始');
  has(x.第四组, '48.49', 'EQUILIBRIUM_TABLE.第四组 比值');
  has(x.第五组, '1.287×10^-2', 'EQUILIBRIUM_TABLE.第五组 起始');
  has(x.第五组, '48.70', 'EQUILIBRIUM_TABLE.第五组 比值');
  has(x.第六组, '3.777×10^-2', 'EQUILIBRIUM_TABLE.第六组 起始');
  has(x.第六组, '48.50', 'EQUILIBRIUM_TABLE.第六组 比值');
  has(x.平均值, '48.70', 'EQUILIBRIUM_TABLE.平均值 数值');
  has(x.caveat, '错行', 'EQUILIBRIUM_TABLE.caveat 错行');
  has(x.caveat, '单列数字流', 'EQUILIBRIUM_TABLE.caveat 单列');
  has(x.caveat, '续表表头重复', 'EQUILIBRIUM_TABLE.caveat 表头重复');
}
{
  const x = M.EXAMPLE_K1;
  obj(x, 'EXAMPLE_K1');
  eq(keysOf(x), '对象,题干,第一问解答,第二问解答,答,caveat', 'EXAMPLE_K1 键序列');
  has(x.对象, '例题 1', 'EXAMPLE_K1.对象 编号');
  has(x.题干, '各 0.10 mol', 'EXAMPLE_K1.题干 物质的量');
  has(x.题干, '10 L', 'EXAMPLE_K1.题干 容积');
  has(x.题干, 'c(H2)=0.008 0 mol·L-1', 'EXAMPLE_K1.题干 平衡浓度');
  has(x.题干, '各 0.20 mol', 'EXAMPLE_K1.题干 第二问起始');
  has(x.第一问解答, '消耗 c(H2)=0.002 0', 'EXAMPLE_K1.第一问解答 变化');
  has(x.第一问解答, '生成 c(HI)=0.004 0', 'EXAMPLE_K1.第一问解答 生成');
  has(x.第一问解答, '=0.25', 'EXAMPLE_K1.第一问解答 K');
  has(x.第二问解答, 'c(H2)=0.020 mol·L-1', 'EXAMPLE_K1.第二问解答 起始');
  has(x.第二问解答, 'K 只随温度发生变化', 'EXAMPLE_K1.第二问解答 K 不变');
  has(x.第二问解答, 'x=0.004 0', 'EXAMPLE_K1.第二问解答 解 x');
  has(x.答, '平衡常数为 0.25', 'EXAMPLE_K1.答 第一问');
  has(x.答, 'c(H2)=0.016 mol·L-1', 'EXAMPLE_K1.答 H2');
  has(x.答, 'c(HI)=0.008 0 mol·L-1', 'EXAMPLE_K1.答 HI');
  has(x.caveat, '单列数字流', 'EXAMPLE_K1.caveat 单列');
  has(x.caveat, '本书不考虑有关量的单位', 'EXAMPLE_K1.caveat 脚注');
}
{
  const x = M.EXAMPLE_K2;
  obj(x, 'EXAMPLE_K2');
  eq(keysOf(x), '对象,题干,解答,答,caveat', 'EXAMPLE_K2 键序列');
  has(x.对象, '例题 2', 'EXAMPLE_K2.对象 编号');
  has(x.题干, '2.0 mol CO', 'EXAMPLE_K2.题干 CO');
  has(x.题干, '10 mol H2O', 'EXAMPLE_K2.题干 水');
  has(x.题干, '830 ℃', 'EXAMPLE_K2.题干 温度');
  has(x.题干, 'K 为 1.0', 'EXAMPLE_K2.题干 K');
  has(x.题干, '转化率', 'EXAMPLE_K2.题干 所求');
  has(x.解答, '容器的容积为 y L', 'EXAMPLE_K2.解答 设 y');
  has(x.解答, 'x^2=20-12x+x^2', 'EXAMPLE_K2.解答 展开');
  has(x.解答, '解得 x=5', 'EXAMPLE_K2.解答 解 x');
  has(x.答, '5 mol/2.0 mol×100%=83%', 'EXAMPLE_K2.答 算式');
  has(x.答, '转化率为 83%', 'EXAMPLE_K2.答 结论');
  has(x.caveat, '错行', 'EXAMPLE_K2.caveat 错行');
  has(x.caveat, '四列物质名与三行浓度名完全错位', 'EXAMPLE_K2.caveat 错位');
  has(x.caveat, '拆成「mol」「2.0 mol」「×100%=83%」三行', 'EXAMPLE_K2.caveat 拆行');
}
{
  const x = M.CONC_EFFECT;
  obj(x, 'CONC_EFFECT');
  eq(keysOf(x), '对象,实验,平衡体系,现象,思考与讨论,移动定义,结论,Q判据,工业应用,caveat', 'CONC_EFFECT 键序列');
  has(x.对象, '浓度对化学平衡的影响', 'CONC_EFFECT.对象 主题');
  has(x.对象, '实验 2-1', 'CONC_EFFECT.对象 实验号');
  has(x.实验, '5 mL 0.005 mol/L FeCl3', 'CONC_EFFECT.实验 氯化铁');
  has(x.实验, '5 mL 0.015 mol/L KSCN', 'CONC_EFFECT.实验 硫氰化钾');
  has(x.实验, '少量铁粉', 'CONC_EFFECT.实验 铁粉');
  has(x.实验, '4 滴', 'CONC_EFFECT.实验 滴加');
  has(x.平衡体系, 'Fe3+ + 3SCN- ⇌ Fe(SCN)3', 'CONC_EFFECT.平衡体系 方程式');
  has(x.平衡体系, '浅黄色', 'CONC_EFFECT.平衡体系 Fe3+ 色');
  has(x.平衡体系, '红色', 'CONC_EFFECT.平衡体系 产物色');
  has(x.现象, '溶液的颜色都改变了', 'CONC_EFFECT.现象 变色');
  has(x.现象, '平衡混合物的组成发生了变化', 'CONC_EFFECT.现象 组成');
  has(x.思考与讨论, '化学平衡状态是否发生了变化', 'CONC_EFFECT.思考与讨论 第 1 问');
  has(x.思考与讨论, '浓度商增大或减小', 'CONC_EFFECT.思考与讨论 第 3 问');
  has(x.移动定义, '叫做化学平衡的移动', 'CONC_EFFECT.移动定义 命名');
  has(x.移动定义, '达到新的平衡状态', 'CONC_EFFECT.移动定义 新平衡');
  has(x.结论, '增大反应物浓度（或减小生成物浓度）', 'CONC_EFFECT.结论 正移');
  has(x.结论, '平衡向正反应方向移动', 'CONC_EFFECT.结论 正方向');
  has(x.结论, '平衡向逆反应方向移动', 'CONC_EFFECT.结论 逆方向');
  has(x.Q判据, '当 Q=K 时', 'CONC_EFFECT.Q判据 Q=K');
  has(x.Q判据, '当 Q<K 时', 'CONC_EFFECT.Q判据 Q<K');
  has(x.Q判据, '当 Q>K 时', 'CONC_EFFECT.Q判据 Q>K');
  has(x.工业应用, '廉价的反应物', 'CONC_EFFECT.工业应用 廉价');
  has(x.工业应用, '价格较高的原料的转化率', 'CONC_EFFECT.工业应用 转化率');
  has(x.工业应用, '降低生产成本', 'CONC_EFFECT.工业应用 成本');
  has(x.caveat, '被拆成两行', 'CONC_EFFECT.caveat 拆行');
  has(x.caveat, '配图未保留', 'CONC_EFFECT.caveat 配图');
}

{
  const x = M.PRESSURE_EFFECT;
  obj(x, 'PRESSURE_EFFECT');
  eq(keysOf(x), '对象,实验,平衡体系,减压现象,加压现象,思考与讨论,结论,无体积变化,固液,图注,caveat', 'PRESSURE_EFFECT 键序列');
  has(x.对象, '压强对化学平衡的影响', 'PRESSURE_EFFECT.对象 主题');
  has(x.对象, '实验 2-2', 'PRESSURE_EFFECT.对象 实验号');
  has(x.实验, '50 mL 注射器', 'PRESSURE_EFFECT.实验 注射器');
  has(x.实验, '20 mL NO2 和 N2O4', 'PRESSURE_EFFECT.实验 气体');
  has(x.实验, '活塞位于Ⅰ处', 'PRESSURE_EFFECT.实验 位置Ⅰ');
  has(x.实验, '橡胶塞封闭', 'PRESSURE_EFFECT.实验 封闭');
  has(x.平衡体系, '2NO2(g)⇌N2O4(g)', 'PRESSURE_EFFECT.平衡体系');
  has(x.减压现象, '颜色先变浅又逐渐变深', 'PRESSURE_EFFECT.减压现象 顺序');
  has(x.减压现象, '生成了更多的 NO2', 'PRESSURE_EFFECT.减压现象 原因');
  has(x.加压现象, '颜色先变深又逐渐变浅', 'PRESSURE_EFFECT.加压现象 顺序');
  has(x.加压现象, '消耗了更多的 NO2', 'PRESSURE_EFFECT.加压现象 原因');
  has(x.思考与讨论, '气体体积增大、减小或不变三种情况', 'PRESSURE_EFFECT.思考与讨论 三种情况');
  has(x.思考与讨论, '只有固体或液体参加的反应', 'PRESSURE_EFFECT.思考与讨论 固液');
  has(x.结论, '向气体体积缩小的方向移动', 'PRESSURE_EFFECT.结论 缩小');
  has(x.结论, '向气体体积增大的方向移动', 'PRESSURE_EFFECT.结论 增大');
  has(x.无体积变化, '总体积没有变化', 'PRESSURE_EFFECT.无体积变化 前提');
  has(x.无体积变化, '都不能使化学平衡发生移动', 'PRESSURE_EFFECT.无体积变化 结论');
  has(x.固液, '体积受压强影响很小', 'PRESSURE_EFFECT.固液 忽略');
  has(x.固液, '化学平衡一般不发生移动', 'PRESSURE_EFFECT.固液 结论');
  has(x.图注, '图 2-6', 'PRESSURE_EFFECT.图注 图号');
  has(x.caveat, '原图未保留', 'PRESSURE_EFFECT.caveat 原图');
  has(x.caveat, '活塞位置 Ⅰ、Ⅱ', 'PRESSURE_EFFECT.caveat 示意缺失');
}
{
  const x = M.TEMP_EFFECT;
  obj(x, 'TEMP_EFFECT');
  eq(keysOf(x), '对象,实验,平衡体系,现象,结论,图注,caveat', 'TEMP_EFFECT 键序列');
  has(x.对象, '温度对化学平衡的影响', 'TEMP_EFFECT.对象 主题');
  has(x.对象, '实验 2-3', 'TEMP_EFFECT.对象 实验号');
  has(x.实验, '两只连通的烧瓶', 'TEMP_EFFECT.实验 装置');
  has(x.实验, '弹簧夹夹住乳胶管', 'TEMP_EFFECT.实验 弹簧夹');
  has(x.实验, '热水中', 'TEMP_EFFECT.实验 热水');
  has(x.实验, '冰水中', 'TEMP_EFFECT.实验 冰水');
  has(x.平衡体系, 'ΔH=-56.9 kJ/mol', 'TEMP_EFFECT.平衡体系 焓变');
  has(x.现象, '红棕色加深', 'TEMP_EFFECT.现象 加深');
  has(x.现象, '红棕色变浅', 'TEMP_EFFECT.现象 变浅');
  has(x.现象, 'NO2 的浓度增大', 'TEMP_EFFECT.现象 升温浓度');
  has(x.现象, 'NO2 的浓度减小', 'TEMP_EFFECT.现象 降温浓度');
  has(x.结论, '向吸热反应的方向移动', 'TEMP_EFFECT.结论 吸热');
  has(x.结论, '向放热反应的方向移动', 'TEMP_EFFECT.结论 放热');
  has(x.图注, '图 2-7', 'TEMP_EFFECT.图注 图号');
  has(x.图注, '热水（左）和冰水（右）', 'TEMP_EFFECT.图注 左右');
  has(x.caveat, '原图未保留', 'TEMP_EFFECT.caveat 原图');
  has(x.caveat, '被拆散', 'TEMP_EFFECT.caveat 拆散');
}
{
  const x = M.LE_CHATELIER;
  obj(x, 'LE_CHATELIER');
  eq(keysOf(x), '对象,总结,内容,催化剂,应用,caveat', 'LE_CHATELIER 键序列');
  has(x.对象, '勒夏特列原理', 'LE_CHATELIER.对象 名');
  has(x.对象, '化学平衡移动原理', 'LE_CHATELIER.对象 别名');
  has(x.总结, '提高反应产率', 'LE_CHATELIER.总结 产率');
  has(x.总结, '抑制反应进行的程度', 'LE_CHATELIER.总结 抑制');
  has(x.内容, 'H.-L. Le Chatelier', 'LE_CHATELIER.内容 人名');
  has(x.内容, '1850—1936', 'LE_CHATELIER.内容 生卒');
  has(x.内容, '经验规律', 'LE_CHATELIER.内容 性质');
  has(x.内容, '减弱这种改变的方向移动', 'LE_CHATELIER.内容 核心');
  has(x.内容, '也称化学平衡移动原理', 'LE_CHATELIER.内容 别名');
  has(x.催化剂, '同等程度地改变正反应速率和逆反应速率', 'LE_CHATELIER.催化剂 同等');
  has(x.催化剂, '对化学平衡的移动没有影响', 'LE_CHATELIER.催化剂 无影响');
  has(x.催化剂, '不能改变达到化学平衡状态的反应混合物的组成', 'LE_CHATELIER.催化剂 组成');
  has(x.催化剂, '改变反应达到平衡所需的时间', 'LE_CHATELIER.催化剂 时间');
  has(x.应用, '经过反复验证', 'LE_CHATELIER.应用 验证');
  has(x.应用, '化学工业和环境保护', 'LE_CHATELIER.应用 领域');
  has(x.caveat, 'Le Chatelier principle', 'LE_CHATELIER.caveat 英文');
  has(x.caveat, '交替出现', 'LE_CHATELIER.caveat 译名');
}
{
  const x = M.LE_CHATELIER_STORY;
  obj(x, 'LE_CHATELIER_STORY');
  eq(keysOf(x), '对象,生平,研究课题,高炉思考,提出,纪念,著作,caveat', 'LE_CHATELIER_STORY 键序列');
  has(x.对象, '科学史话', 'LE_CHATELIER_STORY.对象 栏目');
  has(x.对象, '勒夏特列', 'LE_CHATELIER_STORY.对象 人名');
  has(x.生平, '法国化学家', 'LE_CHATELIER_STORY.生平');
  has(x.研究课题, '水泥成分', 'LE_CHATELIER_STORY.研究课题 水泥');
  has(x.研究课题, '温度计', 'LE_CHATELIER_STORY.研究课题 温度计');
  has(x.研究课题, '钢淬火', 'LE_CHATELIER_STORY.研究课题 淬火');
  has(x.研究课题, '氧炔焰', 'LE_CHATELIER_STORY.研究课题 氧炔焰');
  has(x.研究课题, '研究合成氨的先驱', 'LE_CHATELIER_STORY.研究课题 合成氨');
  has(x.高炉思考, 'C+CO2⇌2CO', 'LE_CHATELIER_STORY.高炉思考 反应');
  has(x.高炉思考, '一定比例的 CO 是不可避免的', 'LE_CHATELIER_STORY.高炉思考 结论');
  has(x.提出, '1884 年', 'LE_CHATELIER_STORY.提出 1884');
  has(x.提出, '1888 年', 'LE_CHATELIER_STORY.提出 1888');
  has(x.提出, '减少这种影响的方向移动', 'LE_CHATELIER_STORY.提出 表述');
  has(x.纪念, '称为「勒夏特列原理」', 'LE_CHATELIER_STORY.纪念 命名');
  has(x.纪念, '大大提高了生产效率', 'LE_CHATELIER_STORY.纪念 作用');
  has(x.著作, '《高温测量》', 'LE_CHATELIER_STORY.著作 书名');
  has(x.著作, '经典著作', 'LE_CHATELIER_STORY.著作 评价');
  has(x.caveat, '双栏排版', 'LE_CHATELIER_STORY.caveat 双栏');
  has(x.caveat, '交替切断', 'LE_CHATELIER_STORY.caveat 切断');
}
{
  const x = M.TAILGAS_PROJECT;
  obj(x, 'TAILGAS_PROJECT');
  eq(keysOf(x), '对象,研究目的,研究任务,结果与讨论,caveat', 'TAILGAS_PROJECT 键序列');
  has(x.对象, '研究与实践', 'TAILGAS_PROJECT.对象 栏目');
  has(x.对象, '汽车尾气的治理', 'TAILGAS_PROJECT.对象 主题');
  has(x.研究目的, '燃油车排放的尾气中含有大量的有害物质', 'TAILGAS_PROJECT.研究目的 危害');
  has(x.研究目的, '反应条件的选择与优化', 'TAILGAS_PROJECT.研究目的 条件');
  has(x.研究目的, '保护生态环境', 'TAILGAS_PROJECT.研究目的 意识');
  has(x.研究任务, '辛烷（C8H18）', 'TAILGAS_PROJECT.研究任务 辛烷');
  has(x.研究任务, '空气燃油比', 'TAILGAS_PROJECT.研究任务 空燃比');
  has(x.研究任务, '排放标准', 'TAILGAS_PROJECT.研究任务 标准');
  has(x.研究任务, '三元催化转化', 'TAILGAS_PROJECT.研究任务 三元催化');
  has(x.研究任务, '选择性催化还原（SCR）', 'TAILGAS_PROJECT.研究任务 SCR');
  has(x.结果与讨论, '撰写研究报告', 'TAILGAS_PROJECT.结果与讨论 报告');
  has(x.caveat, '未给出尾气成分的具体数据', 'TAILGAS_PROJECT.caveat 无数据');
}
{
  const x = M.SECTION2_EXERCISES;
  obj(x, 'SECTION2_EXERCISES');
  eq(keysOf(x), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  has(x.对象, '第二节', 'SECTION2_EXERCISES.对象 节');
  arr(x.items, 'SECTION2_EXERCISES.items');
  eq(x.items.length, 7, 'SECTION2_EXERCISES.items 题数');
  has(x.items[0], 'A(g)+3B(g)⇌2C(g)', 'SECTION2_EXERCISES 第 1 题');
  has(x.items[1], 'C2H6(g)⇌C2H4(g)+H2(g)', 'SECTION2_EXERCISES 第 2 题');
  has(x.items[1], '稀有气体', 'SECTION2_EXERCISES 第 2 题 选项 D');
  has(x.items[2], 'X(g)+2Y(g)⇌3Z(g)', 'SECTION2_EXERCISES 第 3 题');
  has(x.items[3], '扩大到原来的两倍', 'SECTION2_EXERCISES 第 4 题 体积');
  has(x.items[4], '2SO2(g)+O2(g)⇌2SO3(g)', 'SECTION2_EXERCISES 第 5 题');
  has(x.items[5], 'CO2(g)+3H2(g)⇌CH3OH(g)+H2O(g)', 'SECTION2_EXERCISES 第 6 题');
  has(x.items[5], '210~290 ℃', 'SECTION2_EXERCISES 第 6 题 温度');
  has(x.items[6], '830 ℃', 'SECTION2_EXERCISES 第 7 题 温度');
  has(x.caveat, '题号与题干错行严重', 'SECTION2_EXERCISES.caveat 错行');
  has(x.caveat, '原图未保留', 'SECTION2_EXERCISES.caveat 原图');
  has(x.caveat, '第 5 题 (2) 的选项 b', 'SECTION2_EXERCISES.caveat 补齐');
}
{
  const x = M.AMMONIA_SYNTHESIS;
  obj(x, 'AMMONIA_SYNTHESIS');
  eq(keysOf(x), '对象,引入,反应,思考与讨论,一致性分析,caveat', 'AMMONIA_SYNTHESIS 键序列');
  has(x.对象, '化学反应的调控', 'AMMONIA_SYNTHESIS.对象 主题');
  has(x.对象, '工业合成氨', 'AMMONIA_SYNTHESIS.对象 案例');
  has(x.引入, '隔离可燃物', 'AMMONIA_SYNTHESIS.引入 灭火');
  has(x.引入, '保存在冰箱中', 'AMMONIA_SYNTHESIS.引入 食物');
  has(x.反应, 'N2(g)+3H2(g)⇌2NH3(g)', 'AMMONIA_SYNTHESIS.反应 方程式');
  has(x.反应, 'ΔH=-92.4 kJ/mol', 'AMMONIA_SYNTHESIS.反应 焓变');
  has(x.反应, '重大突破', 'AMMONIA_SYNTHESIS.反应 地位');
  has(x.思考与讨论, '原理分析', 'AMMONIA_SYNTHESIS.思考与讨论 原理');
  has(x.思考与讨论, '数据分析', 'AMMONIA_SYNTHESIS.思考与讨论 数据');
  has(x.思考与讨论, '体积比是 1∶3', 'AMMONIA_SYNTHESIS.思考与讨论 投料比');
  has(x.一致性分析, '是否一致', 'AMMONIA_SYNTHESIS.一致性分析 提问');
  has(x.一致性分析, '升高温度、增大压强', 'AMMONIA_SYNTHESIS.一致性分析 提速');
  has(x.一致性分析, '降低温度、增大压强', 'AMMONIA_SYNTHESIS.一致性分析 提含量');
  has(x.一致性分析, '不改变平衡混合物的组成', 'AMMONIA_SYNTHESIS.一致性分析 催化剂');
  has(x.caveat, '连排', 'AMMONIA_SYNTHESIS.caveat 连排');
  has(x.caveat, '空白待填', 'AMMONIA_SYNTHESIS.caveat 空白');
}
{
  const x = M.AMMONIA_TABLE;
  obj(x, 'AMMONIA_TABLE');
  eq(keysOf(x), '对象,背景,数据,关键值,caveat', 'AMMONIA_TABLE 键序列');
  has(x.对象, '表 2-2', 'AMMONIA_TABLE.对象 表号');
  has(x.对象, '氨的含量', 'AMMONIA_TABLE.对象 物理量');
  has(x.背景, '0.1 MPa', 'AMMONIA_TABLE.背景 低压');
  has(x.背景, '100 MPa', 'AMMONIA_TABLE.背景 高压');
  has(x.背景, '1∶3', 'AMMONIA_TABLE.背景 投料比');
  has(x.数据, '15.3', 'AMMONIA_TABLE.数据 0.1 MPa');
  has(x.数据, '81.5', 'AMMONIA_TABLE.数据 10 MPa');
  has(x.数据, '86.4', 'AMMONIA_TABLE.数据 20 MPa');
  has(x.数据, '89.9', 'AMMONIA_TABLE.数据 30 MPa');
  has(x.数据, '95.4', 'AMMONIA_TABLE.数据 60 MPa');
  has(x.数据, '98.8', 'AMMONIA_TABLE.数据 100 MPa');
  has(x.关键值, '500 ℃', 'AMMONIA_TABLE.关键值 温度');
  has(x.关键值, '30 MPa', 'AMMONIA_TABLE.关键值 压强');
  has(x.关键值, '26.4%', 'AMMONIA_TABLE.关键值 含量');
  has(x.caveat, '按列排的单列数字流', 'AMMONIA_TABLE.caveat 单列');
  has(x.caveat, '温度行标签', 'AMMONIA_TABLE.caveat 标签丢失');
}

/* ===== 4. 限度层 · 合成氨生产条件与调控总述 ===== */
{
  const x = M.AMMONIA_PRESSURE;
  obj(x, 'AMMONIA_PRESSURE');
  eq(keysOf(x), '对象,原理,限制,现状,图注,caveat', 'AMMONIA_PRESSURE 键序列');
  has(x.对象, '压强', 'AMMONIA_PRESSURE.对象 因素');
  has(x.原理, '压强越大越好', 'AMMONIA_PRESSURE.原理 结论');
  has(x.原理, '图 2-11', 'AMMONIA_PRESSURE.原理 图号');
  has(x.限制, '材料的强度和设备的制造要求', 'AMMONIA_PRESSURE.限制 材料');
  has(x.限制, '需要的动力也越大', 'AMMONIA_PRESSURE.限制 动力');
  has(x.限制, '大大增加生产投资', 'AMMONIA_PRESSURE.限制 投资');
  has(x.限制, '降低综合经济效益', 'AMMONIA_PRESSURE.限制 效益');
  has(x.现状, '10 MPa~30 MPa', 'AMMONIA_PRESSURE.现状 范围');
  has(x.现状, '我国的合成氨厂', 'AMMONIA_PRESSURE.现状 主体');
  has(x.图注, '400 ℃', 'AMMONIA_PRESSURE.图注 温度');
  has(x.图注, '随压强的变化', 'AMMONIA_PRESSURE.图注 变量');
  has(x.caveat, 'ԍूὍMPa', 'AMMONIA_PRESSURE.caveat 乱码');
  has(x.caveat, '原图未保留', 'AMMONIA_PRESSURE.caveat 原图');
}
{
  const x = M.AMMONIA_TEMP;
  obj(x, 'AMMONIA_TEMP');
  eq(keysOf(x), '对象,原理,限制,现状,图注,caveat', 'AMMONIA_TEMP 键序列');
  has(x.对象, '温度', 'AMMONIA_TEMP.对象 因素');
  has(x.原理, '应该采用低温', 'AMMONIA_TEMP.原理 低温');
  has(x.原理, '提高平衡转化率', 'AMMONIA_TEMP.原理 转化率');
  has(x.原理, '图 2-12', 'AMMONIA_TEMP.原理 图号');
  has(x.限制, '使化学反应速率减小', 'AMMONIA_TEMP.限制 速率');
  has(x.限制, '达到平衡所需时间变长', 'AMMONIA_TEMP.限制 时间');
  has(x.限制, '很不经济', 'AMMONIA_TEMP.限制 经济');
  has(x.限制, '适宜的温度', 'AMMONIA_TEMP.限制 结论');
  has(x.现状, '400~500 ℃', 'AMMONIA_TEMP.现状 范围');
  has(x.图注, '10 MPa', 'AMMONIA_TEMP.图注 压强');
  has(x.图注, '随温度的变化', 'AMMONIA_TEMP.图注 变量');
  has(x.caveat, 'NH3 的体积分数/%', 'AMMONIA_TEMP.caveat 纵轴');
  has(x.caveat, '横轴温度刻度在文本中缺失', 'AMMONIA_TEMP.caveat 横轴');
}
{
  const x = M.AMMONIA_CATALYST;
  obj(x, 'AMMONIA_CATALYST');
  eq(keysOf(x), '对象,必要性,铁触媒,中毒,中毒脚注,caveat', 'AMMONIA_CATALYST 键序列');
  has(x.对象, '催化剂', 'AMMONIA_CATALYST.对象 因素');
  has(x.必要性, '仍然进行得十分缓慢', 'AMMONIA_CATALYST.必要性 缓慢');
  has(x.必要性, '改变反应历程', 'AMMONIA_CATALYST.必要性 历程');
  has(x.必要性, '降低反应的活化能', 'AMMONIA_CATALYST.必要性 活化能');
  has(x.必要性, '较低温度时能较快地发生反应', 'AMMONIA_CATALYST.必要性 低温');
  has(x.铁触媒, '以铁为主体的多成分催化剂', 'AMMONIA_CATALYST.铁触媒 成分');
  has(x.铁触媒, '又称铁触媒', 'AMMONIA_CATALYST.铁触媒 名称');
  has(x.铁触媒, '500 ℃ 左右时的活性最大', 'AMMONIA_CATALYST.铁触媒 活性温度');
  has(x.铁触媒, '选择 400~500 ℃ 进行的重要原因', 'AMMONIA_CATALYST.铁触媒 温度依据');
  has(x.中毒, '原料气必须经过净化', 'AMMONIA_CATALYST.中毒 净化');
  has(x.中毒脚注, '吸附或沉积毒物', 'AMMONIA_CATALYST.中毒脚注 机理');
  has(x.中毒脚注, '活性降低或丧失', 'AMMONIA_CATALYST.中毒脚注 后果');
  has(x.caveat, '未给出铁触媒的具体成分比例', 'AMMONIA_CATALYST.caveat 缺成分');
}
{
  const x = M.AMMONIA_CONC;
  obj(x, 'AMMONIA_CONC');
  eq(keysOf(x), '对象,转化率现状,分离液氨,循环使用,图注,caveat', 'AMMONIA_CONC 键序列');
  has(x.对象, '浓度', 'AMMONIA_CONC.对象 因素');
  has(x.转化率现状, '500 ℃ 和 30 MPa', 'AMMONIA_CONC.转化率现状 条件');
  has(x.转化率现状, '26.4%', 'AMMONIA_CONC.转化率现状 含量');
  has(x.转化率现状, '仍不够高', 'AMMONIA_CONC.转化率现状 评价');
  has(x.分离液氨, '迅速冷却', 'AMMONIA_CONC.分离液氨 手段');
  has(x.分离液氨, '及时从平衡混合物中分离出去', 'AMMONIA_CONC.分离液氨 分离');
  has(x.分离液氨, '向生成 NH3 的方向移动', 'AMMONIA_CONC.分离液氨 移动');
  has(x.分离液氨, '图 2-13', 'AMMONIA_CONC.分离液氨 图号');
  has(x.循环使用, '循环使用', 'AMMONIA_CONC.循环使用 关键词');
  has(x.循环使用, '及时补充 N2 和 H2', 'AMMONIA_CONC.循环使用 补充');
  has(x.循环使用, '保持一定的浓度', 'AMMONIA_CONC.循环使用 浓度');
  has(x.图注, '合成氨生产流程示意图', 'AMMONIA_CONC.图注');
  has(x.caveat, '流程标注被拆成零散行', 'AMMONIA_CONC.caveat 拆行');
  has(x.caveat, '10�MPa�~30�MPa', 'AMMONIA_CONC.caveat 乱码');
}
{
  const x = M.CONTROL_SUMMARY;
  obj(x, 'CONTROL_SUMMARY');
  eq(keysOf(x), '对象,汇总,两方面因素,调控定义,实际考虑,caveat', 'CONTROL_SUMMARY 键序列');
  has(x.对象, '汇总', 'CONTROL_SUMMARY.对象 汇总');
  has(x.对象, '调控总述', 'CONTROL_SUMMARY.对象 总述');
  has(x.汇总, '铁触媒', 'CONTROL_SUMMARY.汇总 催化剂');
  has(x.汇总, '400~500 ℃', 'CONTROL_SUMMARY.汇总 温度');
  has(x.汇总, '10 MPa~30 MPa', 'CONTROL_SUMMARY.汇总 压强');
  has(x.两方面因素, '参加反应的物质组成、结构和性质', 'CONTROL_SUMMARY.两方面因素 内因');
  has(x.两方面因素, '温度、压强、浓度、催化剂等反应条件', 'CONTROL_SUMMARY.两方面因素 外因');
  has(x.调控定义, '通过改变反应条件', 'CONTROL_SUMMARY.调控定义 手段');
  has(x.调控定义, '按照某一方向进行', 'CONTROL_SUMMARY.调控定义 目的');
  has(x.实际考虑, '设备条件、安全操作、经济成本', 'CONTROL_SUMMARY.实际考虑 三因素');
  has(x.实际考虑, '寻找适宜的生产条件', 'CONTROL_SUMMARY.实际考虑 结论');
  has(x.实际考虑, '环境保护及社会效益', 'CONTROL_SUMMARY.实际考虑 环保');
  has(x.实际考虑, '权衡利弊', 'CONTROL_SUMMARY.实际考虑 权衡');
  has(x.caveat, '无 OCR 结构异常', 'CONTROL_SUMMARY.caveat 无异常');
}
{
  const x = M.HABER_BOSCH;
  obj(x, 'HABER_BOSCH');
  eq(keysOf(x), '对象,起源,哈伯专利,锇催化剂,博施难题,催化剂筛选,设备,命名,诺奖,意义,中国突破,图注,caveat', 'HABER_BOSCH 键序列');
  has(x.对象, '科学·技术·社会', 'HABER_BOSCH.对象 栏目');
  has(x.起源, '1898 年', 'HABER_BOSCH.起源 年份');
  has(x.起源, '弗兰克（A. Frank，1834—1916）', 'HABER_BOSCH.起源 人名');
  has(x.起源, '碳化钙（CaC2）', 'HABER_BOSCH.起源 碳化钙');
  has(x.起源, '成本过高', 'HABER_BOSCH.起源 成本');
  has(x.哈伯专利, '1902 年开始研究', 'HABER_BOSCH.哈伯专利 1902');
  has(x.哈伯专利, '1908 年申请了循环法合成氨的专利', 'HABER_BOSCH.哈伯专利 1908');
  has(x.哈伯专利, 'F. Haber，1868—1934', 'HABER_BOSCH.哈伯专利 人名');
  has(x.锇催化剂, '1909 年申报了高压专利', 'HABER_BOSCH.锇催化剂 1909');
  has(x.锇催化剂, '用锇作催化剂', 'HABER_BOSCH.锇催化剂 锇');
  has(x.锇催化剂, '17.5 MPa~20.0 MPa', 'HABER_BOSCH.锇催化剂 压强');
  has(x.锇催化剂, '500~600 ℃', 'HABER_BOSCH.锇催化剂 温度');
  has(x.锇催化剂, '超过 6%', 'HABER_BOSCH.锇催化剂 含量');
  has(x.博施难题, 'C. Bosch，1874—1940', 'HABER_BOSCH.博施难题 人名');
  has(x.博施难题, '全权负责', 'HABER_BOSCH.博施难题 委任');
  has(x.博施难题, '水煤气', 'HABER_BOSCH.博施难题 原料气');
  has(x.博施难题, '液化空气分离法', 'HABER_BOSCH.博施难题 氮气');
  has(x.博施难题, '适合高温、高压下的合成设备', 'HABER_BOSCH.博施难题 设备');
  has(x.催化剂筛选, '1922 年', 'HABER_BOSCH.催化剂筛选 年份');
  has(x.催化剂筛选, '2 500 种配方的 20 000 多次试验', 'HABER_BOSCH.催化剂筛选 规模');
  has(x.设备, '1910 年', 'HABER_BOSCH.设备 年份');
  has(x.设备, '低碳钢', 'HABER_BOSCH.设备 材料');
  has(x.设备, '熟铁作衬里', 'HABER_BOSCH.设备 衬里');
  has(x.命名, '哈伯-博施法', 'HABER_BOSCH.命名 方法名');
  has(x.诺奖, '1918 年诺贝尔化学奖', 'HABER_BOSCH.诺奖 哈伯');
  has(x.诺奖, '1931 年诺贝尔化学奖', 'HABER_BOSCH.诺奖 博施');
  has(x.意义, '100 多年', 'HABER_BOSCH.意义 年限');
  has(x.意义, '1%~2%', 'HABER_BOSCH.意义 能耗');
  has(x.中国突破, '2016 年', 'HABER_BOSCH.中国突破 年份');
  has(x.中国突破, '中国科学院大连化学物理研究所', 'HABER_BOSCH.中国突破 单位');
  has(x.中国突破, '350 ℃、1 MPa', 'HABER_BOSCH.中国突破 条件');
  has(x.图注, '图 2-14', 'HABER_BOSCH.图注 图号');
  has(x.caveat, '双栏交错极严重', 'HABER_BOSCH.caveat 双栏');
  has(x.caveat, 'N2֗H2', 'HABER_BOSCH.caveat 乱码');
}
{
  const x = M.SECTION4_EXERCISES;
  obj(x, 'SECTION4_EXERCISES');
  eq(keysOf(x), '对象,items,caveat', 'SECTION4_EXERCISES 键序列');
  has(x.对象, '第四节', 'SECTION4_EXERCISES.对象 节');
  arr(x.items, 'SECTION4_EXERCISES.items');
  eq(x.items.length, 5, 'SECTION4_EXERCISES.items 题数');
  has(x.items[0], '循环操作', 'SECTION4_EXERCISES 第 1 题');
  has(x.items[1], '剩余 c mol N2', 'SECTION4_EXERCISES 第 2 题');
  has(x.items[2], 'ΔH=-196.6 kJ/mol', 'SECTION4_EXERCISES 第 3 题 焓变');
  has(x.items[2], '常压', 'SECTION4_EXERCISES 第 3 题 常压');
  has(x.items[3], '[Cu(NH3)2]+ + CO + NH3', 'SECTION4_EXERCISES 第 4 题 铜氨液');
  has(x.items[4], 'ΔH=-41.2 kJ/mol', 'SECTION4_EXERCISES 第 5 题 焓变');
  has(x.items[4], '纳米 CaO', 'SECTION4_EXERCISES 第 5 题 CaO');
  has(x.caveat, '题号与题干错行', 'SECTION4_EXERCISES.caveat 错行');
  has(x.caveat, '温度行标签丢失', 'SECTION4_EXERCISES.caveat 标签');
  has(x.caveat, '第 5 题配图', 'SECTION4_EXERCISES.caveat 配图');
}

/* ===== 5. 方向层 · 自发、熵与自由能 ===== */
{
  const x = M.SPONTANEOUS;
  obj(x, 'SPONTANEOUS');
  eq(keysOf(x), '对象,自然界,放热自发,错误推论,吸热自发,结论,图注,caveat', 'SPONTANEOUS 键序列');
  has(x.对象, '自发过程', 'SPONTANEOUS.对象 自发');
  has(x.对象, '化学反应的方向', 'SPONTANEOUS.对象 方向');
  has(x.自然界, '水总是自发地从高处流向低处', 'SPONTANEOUS.自然界 水流');
  has(x.自然界, '相反的过程却不能自发进行', 'SPONTANEOUS.自然界 不可逆');
  has(x.自然界, '有方向性的', 'SPONTANEOUS.自然界 方向性');
  has(x.放热自发, '大多数放热反应是可以自发进行的', 'SPONTANEOUS.放热自发 多数');
  has(x.放热自发, 'ΔH=-285.8 kJ/mol', 'SPONTANEOUS.放热自发 氢气燃烧');
  has(x.放热自发, 'ΔH=-216.8 kJ/mol', 'SPONTANEOUS.放热自发 锌铜');
  has(x.错误推论, '只有放热的反应才能自发进行', 'SPONTANEOUS.错误推论 结论');
  has(x.错误推论, '可以根据化学反应是吸热的还是放热的来判断', 'SPONTANEOUS.错误推论 依据');
  has(x.吸热自发, 'Ba(OH)2·8H2O', 'SPONTANEOUS.吸热自发 钡盐');
  has(x.吸热自发, 'NH4Cl', 'SPONTANEOUS.吸热自发 氯化铵');
  has(x.吸热自发, 'ΔH=+109.8 kJ/mol', 'SPONTANEOUS.吸热自发 五氧化二氮');
  has(x.吸热自发, 'ΔH=+31.4 kJ/mol', 'SPONTANEOUS.吸热自发 碳酸氢钠');
  has(x.结论, '不能只根据放热或者吸热来判断', 'SPONTANEOUS.结论');
  has(x.图注, '图 2-9', 'SPONTANEOUS.图注 图号');
  has(x.caveat, '被拆散', 'SPONTANEOUS.caveat 拆散');
  has(x.caveat, '两式连排', 'SPONTANEOUS.caveat 连排');
}
{
  const x = M.ENTROPY;
  obj(x, 'ENTROPY');
  eq(keysOf(x), '对象,混乱度引入,溶解例,熵定义,熵增倾向,熵减自发,结论,适用范围,综合判断,实践意义,超出要求,图注,caveat', 'ENTROPY 键序列');
  has(x.对象, '混乱度', 'ENTROPY.对象 混乱度');
  has(x.对象, '熵', 'ENTROPY.对象 熵');
  has(x.混乱度引入, '氯气和氢气', 'ENTROPY.混乱度引入 气体');
  has(x.混乱度引入, '抽掉玻璃片', 'ENTROPY.混乱度引入 抽片');
  has(x.混乱度引入, '自发地混合均匀', 'ENTROPY.混乱度引入 混合');
  has(x.溶解例, '硝酸铵溶于水', 'ENTROPY.溶解例 硝酸铵');
  has(x.溶解例, '有序地排列', 'ENTROPY.溶解例 有序');
  has(x.溶解例, '自由移动', 'ENTROPY.溶解例 自由');
  has(x.熵定义, '符号为 S', 'ENTROPY.熵定义 符号');
  has(x.熵定义, '气态时的熵值最大', 'ENTROPY.熵定义 气态');
  has(x.熵定义, '液态时的次之', 'ENTROPY.熵定义 液态');
  has(x.熵定义, '固态时的最小', 'ENTROPY.熵定义 固态');
  has(x.熵增倾向, 'ΔS>0', 'ENTROPY.熵增倾向 符号');
  has(x.熵增倾向, 'Zn(s)+H2SO4(aq)', 'ENTROPY.熵增倾向 锌酸');
  has(x.熵增倾向, '2KClO3(s)', 'ENTROPY.熵增倾向 氯酸钾');
  has(x.熵减自发, '乙烯聚合为聚乙烯', 'ENTROPY.熵减自发 聚合');
  has(x.熵减自发, 'ΔS<0', 'ENTROPY.熵减自发 符号');
  has(x.熵减自发, '4Fe(OH)2(s)', 'ENTROPY.熵减自发 氢氧化亚铁');
  has(x.结论, '不能只根据熵增或熵减来判断', 'ENTROPY.结论');
  has(x.适用范围, '只有孤立体系', 'ENTROPY.适用范围 孤立');
  has(x.适用范围, '绝热体系', 'ENTROPY.适用范围 绝热');
  has(x.适用范围, '既没有物质交换也没有能量交换', 'ENTROPY.适用范围 孤立定义');
  has(x.适用范围, '既没有物质交换也没有热量交换', 'ENTROPY.适用范围 绝热定义');
  has(x.综合判断, '都不能单独作为判断', 'ENTROPY.综合判断 单独');
  has(x.综合判断, '必须综合考虑体系的焓变和熵变', 'ENTROPY.综合判断 综合');
  has(x.实践意义, '生产实践', 'ENTROPY.实践意义 生产');
  has(x.实践意义, '徒劳无功', 'ENTROPY.实践意义 徒劳');
  has(x.超出要求, '超出了中学化学的要求', 'ENTROPY.超出要求 范围');
  has(x.超出要求, '资料卡片', 'ENTROPY.超出要求 指引');
  has(x.图注, '图 2-10', 'ENTROPY.图注 图号');
  has(x.caveat, 'entropy', 'ENTROPY.caveat 英文');
  has(x.caveat, '切断', 'ENTROPY.caveat 切断');
}
{
  const x = M.GIBBS;
  obj(x, 'GIBBS');
  eq(keysOf(x), '对象,适用条件,公式,方向判据,四种情况,温度影响,caveat', 'GIBBS 键序列');
  has(x.对象, '资料卡片', 'GIBBS.对象 栏目');
  has(x.对象, '自由能', 'GIBBS.对象 主题');
  has(x.适用条件, '等温、等压条件', 'GIBBS.适用条件 温压');
  has(x.适用条件, '封闭体系', 'GIBBS.适用条件 体系');
  has(x.适用条件, '符号为 G', 'GIBBS.适用条件 符号');
  has(x.适用条件, '单位为 kJ/mol', 'GIBBS.适用条件 单位');
  eq(x.公式, 'ΔG=ΔH-TΔS。', 'GIBBS.公式');
  has(x.方向判据, 'ΔG<0 时，反应能自发进行', 'GIBBS.方向判据 自发');
  has(x.方向判据, 'ΔG=0 时，反应处于平衡状态', 'GIBBS.方向判据 平衡');
  has(x.方向判据, 'ΔG>0 时，反应不能自发进行', 'GIBBS.方向判据 非自发');
  has(x.方向判据, '向着自由能减小的方向进行', 'GIBBS.方向判据 方向');
  has(x.四种情况, 'ΔH<0，ΔS>0 时，反应能自发进行', 'GIBBS.四种情况 一');
  has(x.四种情况, 'ΔH>0，ΔS<0 时，反应不能自发进行', 'GIBBS.四种情况 二');
  has(x.四种情况, '与温度有关', 'GIBBS.四种情况 三');
  has(x.温度影响, '低温时 ΔH 的影响为主', 'GIBBS.温度影响 低温');
  has(x.温度影响, '高温时 ΔS 的影响为主', 'GIBBS.温度影响 高温');
  has(x.caveat, '双栏排版', 'GIBBS.caveat 双栏');
  has(x.caveat, '超出中学化学要求', 'GIBBS.caveat 超纲');
}
{
  const x = M.SECTION3_EXERCISES;
  obj(x, 'SECTION3_EXERCISES');
  eq(keysOf(x), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
  has(x.对象, '第三节', 'SECTION3_EXERCISES.对象 节');
  arr(x.items, 'SECTION3_EXERCISES.items');
  eq(x.items.length, 4, 'SECTION3_EXERCISES.items 题数');
  has(x.items[0], '熵增使其过程自发进行', 'SECTION3_EXERCISES 第 1 题');
  has(x.items[1], '冰熔化', 'SECTION3_EXERCISES 第 2 题 小问 1');
  has(x.items[1], '水蒸气冷凝', 'SECTION3_EXERCISES 第 2 题 小问 2');
  has(x.items[1], '蔗糖在水中溶解', 'SECTION3_EXERCISES 第 2 题 小问 3');
  has(x.items[1], 'NH4Cl(s)', 'SECTION3_EXERCISES 第 2 题 小问 4');
  has(x.items[2], '水凝结成冰', 'SECTION3_EXERCISES 第 3 题 题干');
  has(x.items[2], 'ΔH<0，ΔS<0', 'SECTION3_EXERCISES 第 3 题 选项 D');
  has(x.items[3], '冰在室温下自动熔化成水', 'SECTION3_EXERCISES 第 4 题 选项 A');
  has(x.items[3], '一定是熵增的过程', 'SECTION3_EXERCISES 第 4 题 选项 D');
  has(x.caveat, '题号与选项错行', 'SECTION3_EXERCISES.caveat 错行');
}
/* ===== 6. 综合 · 整理与提升、复习与提高、实验活动 1 ===== */
{
  const x = M.INTEGRATION;
  obj(x, 'INTEGRATION');
  eq(keysOf(x), '对象,一认识视角,二速率与平衡,主线,caveat', 'INTEGRATION 键序列');
  has(x.对象, '整理与提升', 'INTEGRATION.对象 栏目');
  has(x.一认识视角, '化学反应的认识视角', 'INTEGRATION.一认识视角 标题');
  has(x.一认识视角, '反应历程', 'INTEGRATION.一认识视角 历程');
  has(x.一认识视角, 'v=Δc/Δt', 'INTEGRATION.一认识视角 速率式');
  has(x.一认识视角, '碰撞理论', 'INTEGRATION.一认识视角 解释');
  has(x.一认识视角, 'v(正)=v(逆)', 'INTEGRATION.一认识视角 平衡式');
  has(x.一认识视角, '勒夏特列原理', 'INTEGRATION.一认识视角 原理');
  has(x.一认识视角, 'Q>K 或 Q<K', 'INTEGRATION.一认识视角 移动');
  has(x.一认识视角, '化学反应的调控', 'INTEGRATION.一认识视角 应用');
  has(x.二速率与平衡, 'mA(g)+nB(g)⇌pC(g)+qD(g)', 'INTEGRATION.二速率与平衡 通式');
  has(x.二速率与平衡, 'm+n>p+q', 'INTEGRATION.二速率与平衡 体积');
  has(x.二速率与平衡, 'ΔH<0', 'INTEGRATION.二速率与平衡 焓变');
  has(x.二速率与平衡, '浓度、压强、温度、催化剂', 'INTEGRATION.二速率与平衡 四因素');
  has(x.主线, '反应历程', 'INTEGRATION.主线 起点');
  has(x.主线, '调控', 'INTEGRATION.主线 终点');
  has(x.主线, '活化能与碰撞理论', 'INTEGRATION.主线 速率解释');
  has(x.主线, '焓变、熵变', 'INTEGRATION.主线 方向');
  has(x.caveat, '结构图为纯文字化残留', 'INTEGRATION.caveat 结构图');
  has(x.caveat, '箭头与层级关系全部丢失', 'INTEGRATION.caveat 箭头');
}
{
  const x = M.REVIEW_EXERCISES;
  obj(x, 'REVIEW_EXERCISES');
  eq(keysOf(x), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  has(x.对象, '复习与提高', 'REVIEW_EXERCISES.对象 栏目');
  arr(x.items, 'REVIEW_EXERCISES.items');
  eq(x.items.length, 9, 'REVIEW_EXERCISES.items 题数');
  has(x.items[0], '粉末状大理石', 'REVIEW_EXERCISES 第 1 题');
  has(x.items[1], '1 mol N2 和 3 mol H2', 'REVIEW_EXERCISES 第 2 题');
  has(x.items[2], '混合物的密度不再变化', 'REVIEW_EXERCISES 第 3 题');
  has(x.items[3], 'X(g)+Y(g)⇌Z(g)+M(g)+N(s)', 'REVIEW_EXERCISES 第 4 题 反应');
  has(x.items[3], '曲线 b', 'REVIEW_EXERCISES 第 4 题 曲线');
  has(x.items[4], '0.12 mol/(L·s)', 'REVIEW_EXERCISES 第 5 题 速率');
  has(x.items[5], '羰基硫（COS）', 'REVIEW_EXERCISES 第 6 题 COS');
  has(x.items[5], '化学平衡常数为 0.1', 'REVIEW_EXERCISES 第 6 题 K');
  has(x.items[6], 'ΔH=-113.0 kJ/mol', 'REVIEW_EXERCISES 第 7 题 焓变');
  has(x.items[6], '体积比 1∶2', 'REVIEW_EXERCISES 第 7 题 投料比');
  has(x.items[7], 'γ-羟基丁酸', 'REVIEW_EXERCISES 第 8 题 物质');
  has(x.items[7], '0.180 mol/L', 'REVIEW_EXERCISES 第 8 题 初始浓度');
  has(x.items[7], '0.024', 'REVIEW_EXERCISES 第 8 题 首值');
  has(x.items[8], 'CO2(g)+H2(g)⇌CO(g)+H2O(g)', 'REVIEW_EXERCISES 第 9 题 反应');
  has(x.items[8], '830', 'REVIEW_EXERCISES 第 9 题 温度');
  has(x.caveat, '题号与题干严重错行', 'REVIEW_EXERCISES.caveat 错行');
  has(x.caveat, '8 个时间值在文本中全部丢失', 'REVIEW_EXERCISES.caveat 时间值');
  has(x.caveat, '700、800、830 三个温度值缺失', 'REVIEW_EXERCISES.caveat 温度值');
}
{
  const x = M.LAB_ACTIVITY;
  obj(x, 'LAB_ACTIVITY');
  eq(keysOf(x), '对象,实验目的,实验用品,浓度一,浓度二,温度一,温度二,问题与讨论,caveat', 'LAB_ACTIVITY 键序列');
  has(x.对象, '实验活动 1', 'LAB_ACTIVITY.对象 编号');
  has(x.对象, '探究影响化学平衡移动的因素', 'LAB_ACTIVITY.对象 主题');
  has(x.实验目的, '浓度、温度等因素对化学平衡的影响', 'LAB_ACTIVITY.实验目的 因素');
  has(x.实验目的, '控制变量、对比', 'LAB_ACTIVITY.实验目的 方法');
  has(x.实验用品, '圆底烧瓶', 'LAB_ACTIVITY.实验用品 烧瓶');
  has(x.实验用品, '0.05 mol/L FeCl3', 'LAB_ACTIVITY.实验用品 氯化铁');
  has(x.实验用品, '0.1 mol/L K2Cr2O7', 'LAB_ACTIVITY.实验用品 重铬酸钾');
  has(x.实验用品, '0.5 mol/L CuCl2', 'LAB_ACTIVITY.实验用品 氯化铜');
  has(x.浓度一, '10 mL 蒸馏水', 'LAB_ACTIVITY.浓度一 水量');
  has(x.浓度一, 'a、b、c 三支试管', 'LAB_ACTIVITY.浓度一 三试管');
  has(x.浓度一, '少量铁粉', 'LAB_ACTIVITY.浓度一 铁粉');
  has(x.浓度二, 'Cr2O7^2- + H2O ⇌ 2CrO4^2- + 2H+', 'LAB_ACTIVITY.浓度二 平衡');
  has(x.浓度二, '6 mol/L NaOH', 'LAB_ACTIVITY.浓度二 碱');
  has(x.浓度二, '6 mol/L H2SO4', 'LAB_ACTIVITY.浓度二 酸');
  has(x.温度一, '[Cu(H2O)4]^2+（蓝色）', 'LAB_ACTIVITY.温度一 蓝色');
  has(x.温度一, '[CuCl4]^2-（黄色）', 'LAB_ACTIVITY.温度一 黄色');
  has(x.温度一, 'ΔH>0', 'LAB_ACTIVITY.温度一 焓变');
  has(x.温度二, '编号分别为 1 和 2', 'LAB_ACTIVITY.温度二 编号');
  has(x.温度二, '互换位置', 'LAB_ACTIVITY.温度二 互换');
  has(x.问题与讨论, '应注意哪些问题', 'LAB_ACTIVITY.问题与讨论 第 1 问');
  has(x.问题与讨论, '归纳影响化学平衡移动的因素', 'LAB_ACTIVITY.问题与讨论 第 2 问');
  has(x.问题与讨论, '是否观察到了', 'LAB_ACTIVITY.问题与讨论 第 3 问');
  has(x.caveat, '误置', 'LAB_ACTIVITY.caveat 标题误置');
  has(x.caveat, '只剩表头', 'LAB_ACTIVITY.caveat 表头');
  has(x.caveat, '上下标被打散', 'LAB_ACTIVITY.caveat 上下标');
}

/* ===== 7. 查询函数 · 三态与分支命中 ===== */
{
  const hit = (fn, q, keys, label) => {
    const r = M[fn](q);
    obj(r, label);
    if (r === null) return;
    eq(keysOf(r), keys, label + ' 键序列');
    const bad = Object.keys(r).filter((k) => k !== '说明' && r[k] == null);
    ok(bad.length === 0, label + ' 存在空字段：' + bad.join('/'));
  };
  const miss = (fn, q, keys, label) => {
    const r = M[fn](q);
    obj(r, label);
    if (r === null) return;
    eq(keysOf(r), keys + ',说明', label + ' 未命中键序列');
    short(r['说明'], 5, label + ' 说明');
  };
  const nul = (fn, q, label) => { ok(M[fn](q) === null, label + ' 应返回 null'); };

  const RK = '对象,本质,影响因素,注意';
  const EK = '对象,判据,移动,注意';
  const DK = '对象,判据,结论,注意';
  const CK = '对象,条件,依据,注意';
  const KK = '对象,依据,步骤,注意';
  const TK = '术语,定义,要点,注意';
  const NK = '对象,数值,含义,注意';
  const LK = '层,核心问题,判据,边界';

  // 三态：空输入一律 null
  for (const fn of ['rateOf','equilibriumOf','directionOf','controlOf','calcOf','termOf','numberOf','layerOf']) {
    nul(fn, '', fn + ' 空串');
    nul(fn, null, fn + ' null');
    nul(fn, '   ', fn + ' 空白');
  }

  // rateOf
  eq(M.rateOf('活化能').对象, '活化能', 'rateOf 活化能');
  eq(M.rateOf('有效碰撞').对象, '有效碰撞', 'rateOf 有效碰撞');
  eq(M.rateOf('催化剂').对象, '催化剂', 'rateOf 催化剂');
  eq(M.rateOf('速率测定').对象, '化学反应速率的测定', 'rateOf 速率测定');
  eq(M.rateOf('飞秒化学').对象, '飞秒化学', 'rateOf 飞秒化学');
  eq(M.rateOf('浓度').对象, '浓度对速率的影响', 'rateOf 浓度');
  eq(M.rateOf('温度').对象, '温度对速率的影响', 'rateOf 温度');
  eq(M.rateOf('压强').对象, '压强对速率的影响', 'rateOf 压强');
  eq(M.rateOf('基元反应').对象, '基元反应', 'rateOf 基元反应');
  eq(M.rateOf('反应历程').对象, '反应历程', 'rateOf 反应历程');
  eq(M.rateOf('速率单位').对象, '化学反应速率的单位', 'rateOf 速率单位');
  eq(M.rateOf('速率表达式').对象, '化学反应速率的表达式', 'rateOf 速率表达式');
  eq(M.rateOf('其他方法').对象, '其他改变化学反应速率的方法', 'rateOf 其他方法');
  eq(M.rateOf('速率与计量数关系').对象, '速率与化学计量数的关系', 'rateOf 计量数');
  eq(M.rateOf('反应速率').对象, '化学反应速率', 'rateOf 总述');
  hit('rateOf', '活化能', RK, 'rateOf 活化能 结构');
  miss('rateOf', '焰色试验', RK, 'rateOf 未命中');

  // equilibriumOf
  eq(M.equilibriumOf('平衡常数').对象, '化学平衡常数', 'equilibriumOf 平衡常数');
  eq(M.equilibriumOf('浓度商').对象, '浓度商与平衡判据', 'equilibriumOf 浓度商');
  eq(M.equilibriumOf('转化率').对象, '转化率', 'equilibriumOf 转化率');
  eq(M.equilibriumOf('动态平衡').对象, '动态平衡', 'equilibriumOf 动态平衡');
  eq(M.equilibriumOf('可逆反应').对象, '可逆反应', 'equilibriumOf 可逆反应');
  eq(M.equilibriumOf('浓度').对象, '浓度对平衡的影响', 'equilibriumOf 浓度');
  eq(M.equilibriumOf('压强').对象, '压强对平衡的影响', 'equilibriumOf 压强');
  eq(M.equilibriumOf('温度').对象, '温度对平衡的影响', 'equilibriumOf 温度');
  eq(M.equilibriumOf('催化剂').对象, '催化剂对平衡的影响', 'equilibriumOf 催化剂');
  eq(M.equilibriumOf('勒夏特列').对象, '勒夏特列原理', 'equilibriumOf 勒夏特列');
  eq(M.equilibriumOf('化学平衡').对象, '化学平衡状态', 'equilibriumOf 化学平衡');
  hit('equilibriumOf', '平衡常数', EK, 'equilibriumOf 平衡常数 结构');
  miss('equilibriumOf', '焰色试验', EK, 'equilibriumOf 未命中');

  // directionOf
  eq(M.directionOf('自由能').对象, '自由能', 'directionOf 自由能');
  eq(M.directionOf('熵').对象, '熵', 'directionOf 熵');
  eq(M.directionOf('焓变').对象, '焓变与自发性', 'directionOf 焓变');
  eq(M.directionOf('吸热').对象, '焓变与自发性', 'directionOf 吸热');
  eq(M.directionOf('孤立体系').对象, '熵增的适用条件', 'directionOf 孤立体系');
  eq(M.directionOf('自发').对象, '自发过程', 'directionOf 自发');
  eq(M.directionOf('方向').对象, '化学反应的方向', 'directionOf 方向');
  hit('directionOf', '自由能', DK, 'directionOf 自由能 结构');
  miss('directionOf', '焰色试验', DK, 'directionOf 未命中');

  // controlOf
  eq(M.controlOf('铁触媒').对象, '合成氨的催化剂', 'controlOf 铁触媒');
  eq(M.controlOf('分离').对象, '合成氨的浓度措施', 'controlOf 分离');
  eq(M.controlOf('硫酸').对象, '硫酸工业的条件选择', 'controlOf 硫酸');
  eq(M.controlOf('合成氨').对象, '工业合成氨', 'controlOf 合成氨');
  eq(M.controlOf('调控').对象, '化学反应的调控', 'controlOf 调控');
  hit('controlOf', '铁触媒', CK, 'controlOf 铁触媒 结构');
  miss('controlOf', '焰色试验', CK, 'controlOf 未命中');

  // calcOf
  eq(M.calcOf('速率计算').对象, '用浓度变化表示的反应速率计算', 'calcOf 速率计算');
  eq(M.calcOf('平衡常数计算').对象, '平衡常数的计算', 'calcOf 平衡常数计算');
  eq(M.calcOf('转化率计算').对象, '转化率的计算', 'calcOf 转化率计算');
  eq(M.calcOf('表2-1').对象, '平衡常数的测定数据处理', 'calcOf 表2-1');
  eq(M.calcOf('例题').对象, '本章两道例题', 'calcOf 例题');
  eq(M.calcOf('计算').对象, '本章计算总述', 'calcOf 总述');
  hit('calcOf', '计算', KK, 'calcOf 总述 结构');
  miss('calcOf', '焰色试验', KK, 'calcOf 未命中');

  // termOf
  eq(M.termOf('催化剂').术语, '催化剂', 'termOf 催化剂');
  eq(M.termOf('平衡常数').术语, '化学平衡常数', 'termOf 平衡常数');
  eq(M.termOf('活化能').术语, '活化能', 'termOf 活化能');
  eq(M.termOf('有效碰撞').术语, '有效碰撞', 'termOf 有效碰撞');
  eq(M.termOf('基元反应').术语, '基元反应', 'termOf 基元反应');
  eq(M.termOf('飞秒化学').术语, '飞秒化学', 'termOf 飞秒化学');
  eq(M.termOf('熵').术语, '熵', 'termOf 熵');
  eq(M.termOf('自由能').术语, '自由能', 'termOf 自由能');
  eq(M.termOf('转化率').术语, '转化率', 'termOf 转化率');
  eq(M.termOf('反应速率').术语, '化学反应速率', 'termOf 反应速率');
  eq(M.termOf('平衡状态').术语, '化学平衡状态', 'termOf 平衡状态');
  hit('termOf', '催化剂', TK, 'termOf 催化剂 结构');
  miss('termOf', '焰色试验', TK, 'termOf 未命中');

  // numberOf
  eq(M.numberOf('2~4').对象, '温度对速率的经验倍数', 'numberOf 2~4');
  eq(M.numberOf('1028').对象, '气体分子碰撞频率', 'numberOf 1028');
  eq(M.numberOf('48.70').对象, '457.6 ℃ 时 H2+I2⇌2HI 的平衡常数', 'numberOf 48.70');
  eq(M.numberOf('457.6').对象, '表 2-1 的实验温度', 'numberOf 457.6');
  eq(M.numberOf('0.25').对象, '例题 1 的平衡常数', 'numberOf 0.25');
  eq(M.numberOf('83%').对象, '例题 2 的转化率', 'numberOf 83%');
  eq(M.numberOf('92.4').对象, '合成氨反应的焓变', 'numberOf 92.4');
  eq(M.numberOf('26.4').对象, '500 ℃、30 MPa 时氨的体积分数', 'numberOf 26.4');
  eq(M.numberOf('10 MPa').对象, '我国合成氨厂常用压强', 'numberOf 10 MPa');
  eq(M.numberOf('400~500').对象, '合成氨与硫酸工业的常用温度', 'numberOf 400~500');
  eq(M.numberOf('1%~2%').对象, '合成氨工业的能源占比', 'numberOf 1%~2%');
  eq(M.numberOf('350').对象, '2016 年新型催化剂的条件', 'numberOf 350');
  eq(M.numberOf('1884').对象, '本章出现的重要年份', 'numberOf 1884');
  eq(M.numberOf('17.5').对象, '哈伯用锇催化剂的条件', 'numberOf 17.5');
  eq(M.numberOf('205').对象, '飞秒化学的时间尺度', 'numberOf 205');
  eq(M.numberOf('196.6').对象, '二氧化硫氧化的焓变', 'numberOf 196.6');
  eq(M.numberOf('41.2').对象, '一氧化碳变换反应的焓变', 'numberOf 41.2');
  eq(M.numberOf('0.12').对象, '复习与提高第 5 题的速率', 'numberOf 0.12');
  eq(M.numberOf('0.180').对象, '复习与提高第 8 题的初始浓度', 'numberOf 0.180');
  hit('numberOf', '92.4', NK, 'numberOf 92.4 结构');
  miss('numberOf', '焰色试验', NK, 'numberOf 未命中');

  // layerOf（无「对象」键）
  eq(M.layerOf('活化能').层, '机理层', 'layerOf 活化能');
  eq(M.layerOf('平衡常数').层, '限度层', 'layerOf 平衡常数');
  eq(M.layerOf('熵').层, '方向层', 'layerOf 熵');
  eq(keysOf(M.layerOf('熵')), LK, 'layerOf 键序列');
  eq(keysOf(M.layerOf('未知词xyz')), LK + ',说明', 'layerOf 未命中键序列');
  has(M.layerOf('未知词xyz')['说明'], '机理层', 'layerOf 说明 列层');
  has(M.layerOf('未知词xyz')['说明'], '计算类问题按所算内容归属', 'layerOf 说明 归属规则');
  ok(!('对象' in M.layerOf('熵')), 'layerOf 不应有「对象」键');

  // trapOf 三态
  ok(M.trapOf('') === null, 'trapOf 空串 null');
  ok(M.trapOf(null) === null, 'trapOf null');
  ok(M.trapOf('   ') === null, 'trapOf 空白 null');
  ok(M.trapOf('完全不存在的题干 xyz') === null, 'trapOf 未匹配 null');
}

/* ===== 8. 判断题 TRAPS ===== */
{
  const T = M.TRAPS;
  arr(T, 'TRAPS');
  eq(T.length, 300, 'TRAPS 总条数');
  const yes = T.filter((t) => t.a === '对').length;
  const no = T.filter((t) => t.a === '错').length;
  eq(yes, 205, 'TRAPS 对的条数');
  eq(no, 95, 'TRAPS 错的条数');
  eq(yes + no, 300, 'TRAPS 对错合计');

  const badKeys = T.filter((t) => keysOf(t) !== 'q,a,why,ok').length;
  eq(badKeys, 0, 'TRAPS 键序列异常条数');
  const badA = T.filter((t) => t.a !== '对' && t.a !== '错').length;
  eq(badA, 0, 'TRAPS 判定值异常条数');
  const badOk = T.filter((t) => t.ok !== (t.a === '对')).length;
  eq(badOk, 0, 'TRAPS ok 与 a 不一致条数');
  const badWhy = T.filter((t) => typeof t.why !== 'string' || t.why.length < 6).length;
  eq(badWhy, 0, 'TRAPS why 过短条数');
  const badQ = T.filter((t) => typeof t.q !== 'string' || NQ(t.q).length < 4).length;
  eq(badQ, 0, 'TRAPS 题干过短条数');
  const badQuote = T.filter((t) => t.q.includes("'") || t.why.includes("'") || t.q.includes('\\') || t.why.includes('\\')).length;
  eq(badQuote, 0, 'TRAPS 含单引号或反斜杠条数');

  const seen = new Set();
  let dup = 0;
  for (const t of T) { const k = NQ(t.q); if (seen.has(k)) dup++; else seen.add(k); }
  eq(dup, 0, 'TRAPS 题干重复条数');

  let selfMiss = 0;
  const missSamples = [];
  for (const t of T) {
    const r = M.trapOf(t.q);
    if (!r || NQ(r.q) !== NQ(t.q)) { selfMiss++; if (missSamples.length < 3) missSamples.push(t.q.slice(0, 20)); }
  }
  eq(selfMiss, 0, 'TRAPS 自命中失败条数' + (missSamples.length ? '（' + missSamples.join(' | ') + '）' : ''));

  // trapOf 三级匹配
  const first = T[0];
  ok(M.trapOf(NQ(first.q)) !== null, 'trapOf 去空白精确命中');
  ok(M.trapOf(first.q + '   ') !== null, 'trapOf 尾随空白命中');
  const head10 = NQ(first.q).slice(0, 10);
  ok(M.trapOf(head10) !== null, 'trapOf 前 10 字命中');
  ok(M.trapOf('这段文字在本章判断题里绝对不存在') === null, 'trapOf 无关文本 null');

  // 三条抽样：不同层各一条
  const t0 = T[0];
  eq(keysOf(t0), 'q,a,why,ok', 'TRAPS 首条键序列');
  str(t0.why, 'TRAPS 首条 why');
  ok(T.some((t) => t.q.includes('催化剂')), 'TRAPS 含催化剂条目');
  ok(T.some((t) => t.q.includes('平衡常数')), 'TRAPS 含平衡常数条目');
  ok(T.some((t) => t.q.includes('自发')), 'TRAPS 含自发条目');
  ok(T.some((t) => t.q.includes('ΔG')), 'TRAPS 含 ΔG 条目');
  ok(T.some((t) => t.q.includes('勒夏特列')), 'TRAPS 含勒夏特列条目');
  ok(T.some((t) => t.q.includes('活化能')), 'TRAPS 含活化能条目');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必1 第二章 化学反应速率与化学平衡 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
