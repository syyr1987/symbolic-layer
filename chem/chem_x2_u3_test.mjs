// 选必2 第三章 晶体结构与性质 —— 测试层
// 覆盖：37 常量 + 11 查询函数 + TRAPS 300 条 + trapOf
import * as M from './chem_x2_u3.mjs';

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

/* ===== 1. 元信息三常量 ===== */

const UO = M.UNIT_OPENING;
obj(UO, 'UNIT_OPENING 是对象');
eq(keysOf(UO), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
eq(UO.章, '第三章 晶体结构与性质', 'UNIT_OPENING.章');
has(UO.节, '第一节 物质的聚集状态与晶体的常识', 'UNIT_OPENING.节 记第一节');
has(UO.节, '第二节 分子晶体与共价晶体', 'UNIT_OPENING.节 记第二节');
has(UO.节, '第三节 金属晶体与离子晶体', 'UNIT_OPENING.节 记第三节');
has(UO.节, '第四节 配合物与超分子', 'UNIT_OPENING.节 记第四节');
str(UO.引言, 'UNIT_OPENING.引言');
has(UO.引言, '自然界中绝大多数物质是固体', 'UNIT_OPENING.引言 首句');
has(UO.引言, '固体分晶体和非晶体两大类', 'UNIT_OPENING.引言 分两类');
has(UO.引言, '晶体具有周期性的微观结构', 'UNIT_OPENING.引言 周期性');
has(UO.引言, '晶体的微观基本单元称为晶胞', 'UNIT_OPENING.引言 晶胞');
has(UO.引言, '蜂巢里的蜂室', 'UNIT_OPENING.引言 蜂室比喻');
has(UO.引言, '分子晶体、共价晶体、金属晶体和离子晶体四种类型', 'UNIT_OPENING.引言 四类');
has(UO.引言, '过渡晶体和混合型晶体', 'UNIT_OPENING.引言 过渡与混合');
has(UO.引言, '晶体的结构决定了晶体的性质', 'UNIT_OPENING.引言 结构决定性质');
has(UO.caveat, '连排', 'UNIT_OPENING.caveat 记标题连排');
has(UO.caveat, '第X节', 'UNIT_OPENING.caveat 记编号前缀丢失');

const US = M.UNIT_SKELETON;
obj(US, 'UNIT_SKELETON 是对象');
eq(keysOf(US), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
eq(US.对象, '第三章 晶体结构与性质', 'UNIT_SKELETON.对象');
arr(US.layers, 'UNIT_SKELETON.layers 是非空数组');
eq(US.layers.length, 3, 'UNIT_SKELETON.layers 三层');
const L0 = US.layers[0], L1 = US.layers[1], L2 = US.layers[2];
eq(L0.层, '晶态层', 'UNIT_SKELETON.layers[0].层');
eq(L1.层, '晶格层', 'UNIT_SKELETON.layers[1].层');
eq(L2.层, '组装层', 'UNIT_SKELETON.layers[2].层');
has(L0.覆盖, '第一节 物质的聚集状态与晶体的常识', '晶态层覆盖第一节');
has(L0.核心, '什么叫晶体', '晶态层核心问题');
has(L1.覆盖, '第二节', '晶格层覆盖第二节');
has(L1.覆盖, '第三节', '晶格层覆盖第三节');
has(L2.覆盖, '第四节', '组装层覆盖第四节');
has(US.caveat, '晶态层＝第一节', 'UNIT_SKELETON.caveat 记归并方式');
has(US.caveat, '晶格层＝第二节＋第三节', 'UNIT_SKELETON.caveat 记晶格层');
has(US.caveat, '组装层＝第四节', 'UNIT_SKELETON.caveat 记组装层');
has(US.caveat, '能级层/轨道层/性质层', 'UNIT_SKELETON.caveat 区别于第一章');
has(US.caveat, '共价键层/空间结构层/分子性质层', 'UNIT_SKELETON.caveat 区别于第二章');

const CM = M.CONCEPT_MAP;
obj(CM, 'CONCEPT_MAP 是对象');
eq(keysOf(CM), '对象,第一节,第二节,第三节,第四节,主线,caveat', 'CONCEPT_MAP 键序列');
eq(CM.对象, '第三章 晶体结构与性质', 'CONCEPT_MAP.对象');
has(CM.第一节, '一、物质的聚集状态', 'CONCEPT_MAP.第一节 记第一小节');
has(CM.第一节, '二、晶体与非晶体', 'CONCEPT_MAP.第一节 记第二小节');
has(CM.第一节, '三、晶胞', 'CONCEPT_MAP.第一节 记第三小节');
has(CM.第一节, '四、晶体结构的测定', 'CONCEPT_MAP.第一节 记第四小节');
has(CM.第一节, '练习与应用 8 题', 'CONCEPT_MAP.第一节 记练习数');
has(CM.第一节, '制备晶体的三种途径', 'CONCEPT_MAP.第一节 记资料卡片');
has(CM.第二节, '一、分子晶体', 'CONCEPT_MAP.第二节 记第一小节');
has(CM.第二节, '二、共价晶体', 'CONCEPT_MAP.第二节 记第二小节');
has(CM.第二节, '练习与应用 9 题', 'CONCEPT_MAP.第二节 记练习数');
has(CM.第二节, '天然气水合物', 'CONCEPT_MAP.第二节 记天然气水合物');
has(CM.第二节, '金刚石', 'CONCEPT_MAP.第二节 记金刚石');
has(CM.第三节, '一、金属键与金属晶体', 'CONCEPT_MAP.第三节 记第一小节');
has(CM.第三节, '二、离子晶体', 'CONCEPT_MAP.第三节 记第二小节');
has(CM.第三节, '三、过渡晶体与混合型晶体', 'CONCEPT_MAP.第三节 记第三小节');
has(CM.第三节, '练习与应用 11 题', 'CONCEPT_MAP.第三节 记练习数');
has(CM.第三节, '离子液体', 'CONCEPT_MAP.第三节 记离子液体');
has(CM.第三节, '明矾晶体的制备', 'CONCEPT_MAP.第三节 记研究与实践');
has(CM.第四节, '一、配合物', 'CONCEPT_MAP.第四节 记第一小节');
has(CM.第四节, '二、超分子', 'CONCEPT_MAP.第四节 记第二小节');
has(CM.第四节, '练习与应用 9 题', 'CONCEPT_MAP.第四节 记练习数');
has(CM.第四节, '实验 3-2', 'CONCEPT_MAP.第四节 记实验 3-2');
has(CM.第四节, '实验 3-5', 'CONCEPT_MAP.第四节 记实验 3-5');
has(CM.第四节, '卟啉配合物', 'CONCEPT_MAP.第四节 记资料卡片');
has(CM.主线, '先立「态」', 'CONCEPT_MAP.主线 第一步');
has(CM.主线, '再立「格」', 'CONCEPT_MAP.主线 第二步');
has(CM.主线, '最后立「组装」', 'CONCEPT_MAP.主线 第三步');
has(CM.主线, 'X 射线衍射测定', 'CONCEPT_MAP.主线 记测定手段');
has(CM.主线, '靠配位键组成配合物', 'CONCEPT_MAP.主线 记配合物');
has(CM.主线, '靠分子间作用力组成超分子', 'CONCEPT_MAP.主线 记超分子');
has(CM.caveat, '表 3-1', 'CONCEPT_MAP.caveat 记表 3-1');
has(CM.caveat, '表 3-3', 'CONCEPT_MAP.caveat 记表 3-3');
has(CM.caveat, '表 3-4', 'CONCEPT_MAP.caveat 记表 3-4');
has(CM.caveat, '表 3-6', 'CONCEPT_MAP.caveat 记表 3-6');
has(CM.caveat, '数据大面积丢失或错行', 'CONCEPT_MAP.caveat 记表格丢失');
has(CM.caveat, '36 幅以上', 'CONCEPT_MAP.caveat 记插图数');

/* ===== 2. 晶态层八常量 ===== */

const AS = M.AGGREGATE_STATE;
obj(AS, 'AGGREGATE_STATE 是对象');
eq(keysOf(AS), '对象,旧模型,新事实,等离子体,离子液体,其他状态,结论,caveat', 'AGGREGATE_STATE 键序列');
eq(AS.对象, '物质的聚集状态', 'AGGREGATE_STATE.对象');
has(AS.旧模型, '20 世纪前', 'AGGREGATE_STATE.旧模型 记年代');
has(AS.旧模型, '分子是所有化学物质能够保持其性质的最小粒子', 'AGGREGATE_STATE.旧模型 记旧认识');
has(AS.旧模型, '分子在固态只能振动', 'AGGREGATE_STATE.旧模型 记固态');
has(AS.旧模型, '在气态能自由移动', 'AGGREGATE_STATE.旧模型 记气态');
has(AS.旧模型, '在液态则介乎二者之间', 'AGGREGATE_STATE.旧模型 记液态');
has(AS.新事实, '20 世纪初', 'AGGREGATE_STATE.新事实 记年代');
has(AS.新事实, 'X 射线衍射', 'AGGREGATE_STATE.新事实 记手段');
has(AS.新事实, '许多常见的晶体中并无分子', 'AGGREGATE_STATE.新事实 记结论');
has(AS.新事实, '氯化钠', 'AGGREGATE_STATE.新事实 举氯化钠');
has(AS.新事实, '石墨', 'AGGREGATE_STATE.新事实 举石墨');
has(AS.新事实, '二氧化硅', 'AGGREGATE_STATE.新事实 举二氧化硅');
has(AS.新事实, '金刚石', 'AGGREGATE_STATE.新事实 举金刚石');
has(AS.等离子体, '由电子、阳离子和电中性粒子（分子或原子）组成', 'AGGREGATE_STATE.等离子体 记组成');
has(AS.等离子体, '整体上呈电中性的气态物质', 'AGGREGATE_STATE.等离子体 记电中性');
has(AS.离子液体, '熔点不高的仅由离子组成的液体物质', 'AGGREGATE_STATE.离子液体 定义');
has(AS.其他状态, '晶态、非晶态', 'AGGREGATE_STATE.其他状态 记晶态非晶态');
has(AS.其他状态, '塑晶态、液晶态', 'AGGREGATE_STATE.其他状态 记塑晶态液晶态');
has(AS.结论, '过于简单了', 'AGGREGATE_STATE.结论 记三态模型过于简单');
has(AS.caveat, '图 3-1', 'AGGREGATE_STATE.caveat 记图 3-1');
has(AS.caveat, '双栏切割', 'AGGREGATE_STATE.caveat 记双栏');

const PL = M.PLASMA_LIQUID_CRYSTAL;
obj(PL, 'PLASMA_LIQUID_CRYSTAL 是对象');
eq(keysOf(PL), '对象,等离子体定义,等离子体性质,等离子体存在,等离子体应用,液晶发现,液晶定义,热致液晶,溶致液晶,液晶应用,caveat', 'PLASMA_LIQUID_CRYSTAL 键序列');
eq(PL.对象, '等离子体与液晶', 'PLASMA_LIQUID_CRYSTAL.对象');
has(PL.等离子体定义, '物质聚集体称为等离子体', '等离子体定义 记聚集体');
has(PL.等离子体定义, '整体上呈电中性', '等离子体定义 记电中性');
has(PL.等离子体性质, '良好的导电性和流动性', '等离子体性质 记导电流动');
has(PL.等离子体性质, '含有带电粒子且能自由运动', '等离子体性质 记带电粒子');
has(PL.等离子体存在, '日光灯和霓虹灯的灯管里', '等离子体存在 举日光灯');
has(PL.等离子体存在, '蜡烛的火焰里', '等离子体存在 举火焰');
has(PL.等离子体存在, '极光和雷电里', '等离子体存在 举极光雷电');
has(PL.等离子体应用, '等离子体显示技术', '等离子体应用 记显示器');
has(PL.等离子体应用, '化学合成', '等离子体应用 记化学合成');
has(PL.等离子体应用, '核聚变', '等离子体应用 记核聚变');
has(PL.液晶发现, '1888 年', '液晶发现 记 1888 年');
has(PL.液晶发现, '莱尼采尔', '液晶发现 记莱尼采尔');
has(PL.液晶发现, '苯甲酸胆甾酯', '液晶发现 记苯甲酸胆甾酯');
has(PL.液晶发现, '1889 年', '液晶发现 记 1889 年');
has(PL.液晶发现, '莱曼', '液晶发现 记莱曼');
has(PL.液晶发现, '热致液晶', '液晶发现 记热致液晶命名');
has(PL.液晶定义, '介于液态和晶态之间的物质状态', '液晶定义 记中间态');
has(PL.液晶定义, '液体的流动性、黏度、形变性', '液晶定义 记液体性质');
has(PL.液晶定义, '导热性、光学性质', '液晶定义 记晶体性质');
has(PL.液晶定义, '各向异性', '液晶定义 记各向异性');
has(PL.热致液晶, '刚性棒状强极性', '热致液晶 记分子形状');
has(PL.热致液晶, '有取向序', '热致液晶 记取向序');
has(PL.热致液晶, '无位置序', '热致液晶 记无位置序');
has(PL.热致液晶, '分子可滑动', '热致液晶 记可滑动');
has(PL.溶致液晶, '从溶液中获得的液晶称为溶致液晶', '溶致液晶 定义');
has(PL.溶致液晶, '胶束', '溶致液晶 记胶束');
has(PL.液晶应用, '液晶显示器', '液晶应用 记显示器');
has(PL.液晶应用, '液晶纤维', '液晶应用 记纤维');
has(PL.液晶应用, '防弹衣', '液晶应用 记防弹衣');
has(PL.caveat, '双栏排版', 'PLASMA_LIQUID_CRYSTAL.caveat 记双栏');
has(PL.caveat, '交错混排', 'PLASMA_LIQUID_CRYSTAL.caveat 记交错');

const CN = M.CRYSTAL_NONCRYSTAL;
obj(CN, 'CRYSTAL_NONCRYSTAL 是对象');
eq(keysOf(CN), '对象,英文,实例,常见固体,非晶体实例,表3_1,自范性,自范条件,水晶球,三条途径,三个例子,实验3_1,显微镜,资料卡片,本质,caveat', 'CRYSTAL_NONCRYSTAL 键序列');
eq(CN.对象, '晶体与非晶体', 'CRYSTAL_NONCRYSTAL.对象');
has(CN.英文, 'crystal', 'CRYSTAL_NONCRYSTAL.英文 记 crystal');
has(CN.英文, 'noncrystal', 'CRYSTAL_NONCRYSTAL.英文 记 noncrystal');
has(CN.实例, '白磷', 'CRYSTAL_NONCRYSTAL.实例 举白磷');
has(CN.实例, '硫黄', 'CRYSTAL_NONCRYSTAL.实例 举硫黄');
has(CN.实例, '碘', 'CRYSTAL_NONCRYSTAL.实例 举碘');
has(CN.实例, '高锰酸钾', 'CRYSTAL_NONCRYSTAL.实例 举高锰酸钾');
has(CN.实例, 'CuSO₄·5H₂O', 'CRYSTAL_NONCRYSTAL.实例 举胆矾');
has(CN.常见固体, '金属、玻璃、陶瓷、砖瓦、水泥、塑料、橡胶、木材', 'CRYSTAL_NONCRYSTAL.常见固体 记列举');
has(CN.非晶体实例, '玻璃、炭黑之类的物质属于非晶体', 'CRYSTAL_NONCRYSTAL.非晶体实例 记玻璃炭黑');
has(CN.非晶体实例, '玻璃又称玻璃体', 'CRYSTAL_NONCRYSTAL.非晶体实例 记玻璃体');
has(CN.非晶体实例, '炭黑又称无定形体', 'CRYSTAL_NONCRYSTAL.非晶体实例 记无定形体');
has(CN.表3_1, '表 3-1 晶体与非晶体的本质差异', '表3_1 记表名');
has(CN.表3_1, '有自范性（能自发呈现多面体外形）', '表3_1 记晶体自范性');
has(CN.表3_1, '原子在三维空间里呈周期性有序排列', '表3_1 记晶体排列');
has(CN.表3_1, '没有自范性（不能自发呈现多面体外形）', '表3_1 记非晶体自范性');
has(CN.表3_1, '原子排列相对无序', '表3_1 记非晶体排列');
has(CN.自范性, '晶体能自发地呈现多面体外形的性质', '自范性 定义');
has(CN.自范性, '自动发生的过程', '自范性 记自发过程');
has(CN.自范性, '仍需要一定的条件', '自范性 记需要条件');
has(CN.自范条件, '晶体生长的速率适当', '自范条件 记速率适当');
has(CN.自范条件, '凝固速率过快', '自范条件 记过快');
has(CN.自范条件, '玻璃态', '自范条件 记玻璃态');
has(CN.水晶球, '天然的水晶球', '水晶球 记天然');
has(CN.水晶球, '外层是看不到晶体外形的玛瑙', '水晶球 记玛瑙');
has(CN.水晶球, '内层才是呈现晶体外形的水晶', '水晶球 记水晶');
has(CN.水晶球, '快速冷却', '水晶球 记玛瑙快冷');
has(CN.水晶球, '缓慢冷却', '水晶球 记水晶缓冷');
has(CN.三条途径, '熔融态物质凝固', '三条途径 记凝固');
has(CN.三条途径, '凝华', '三条途径 记凝华');
has(CN.三条途径, '溶质从溶液中析出', '三条途径 记析出');
has(CN.三个例子, '硫晶体', '三个例子 记硫');
has(CN.三个例子, '碘晶体', '三个例子 记碘');
has(CN.三个例子, '硫酸铜晶体', '三个例子 记硫酸铜');
has(CN.实验3_1, '【实验 3-1】', '实验3_1 记标题');
has(CN.实验3_1, '硫黄粉末研细', '实验3_1 记步骤一');
has(CN.实验3_1, '表面皿上加少量冷水', '实验3_1 记步骤二');
has(CN.实验3_1, '饱和氯化钠溶液', '实验3_1 记步骤三');
has(CN.实验3_1, '滴入浓盐酸', '实验3_1 记浓盐酸');
has(CN.显微镜, '光学显微镜或电子显微镜', '显微镜 记两种镜');
has(CN.显微镜, '晶粒太小', '显微镜 记晶粒太小');
has(CN.资料卡片, '单晶硅', '资料卡片 记单晶硅');
has(CN.资料卡片, '拉单晶', '资料卡片 记拉单晶');
has(CN.资料卡片, 'KH₂PO₄', '资料卡片 记 KDP');
has(CN.资料卡片, 'CVD 宝石级钻石', '资料卡片 记 CVD 钻石');
has(CN.资料卡片, '化学气相沉积', '资料卡片 记化学气相沉积');
has(CN.本质, '周期性的有序排列的宏观表象', '本质 记宏观表象');
has(CN.本质, '因而无自范性', '本质 记非晶体无自范性');
has(CN.caveat, '两列标题', 'CRYSTAL_NONCRYSTAL.caveat 记表头丢失');
has(CN.caveat, '图 3-4', 'CRYSTAL_NONCRYSTAL.caveat 记图 3-4');
has(CN.caveat, '图 3-6', 'CRYSTAL_NONCRYSTAL.caveat 记图 3-6');

const AN = M.ANISOTROPY;
obj(AN, 'ANISOTROPY 是对象');
eq(keysOf(AN), '对象,各向异性,石蜡实验,意义,熔点,最可靠,思考与讨论,caveat', 'ANISOTROPY 键序列');
eq(AN.对象, '晶体的各向异性', 'ANISOTROPY.对象');
has(AN.各向异性, '强度、导热性、光学性质', 'ANISOTROPY.各向异性 记三类性质');
has(AN.各向异性, '常常会表现出各向异性', 'ANISOTROPY.各向异性 记结论');
has(AN.石蜡实验, '水晶柱面上滴一滴熔化的石蜡', '石蜡实验 记石蜡');
has(AN.石蜡实验, '红热的铁针', '石蜡实验 记铁针');
has(AN.石蜡实验, '石蜡在不同方向熔化的快慢不同', '石蜡实验 记快慢不同');
has(AN.石蜡实验, '水晶导热性的各向异性', '石蜡实验 记导热各向异性');
has(AN.意义, '反映了晶体内部质点排列的有序性', '意义 记有序性');
has(AN.意义, '了解晶体的内部排列与结构的一些信息', '意义 记了解结构');
has(AN.意义, '非晶体则不具有物理性质各向异性的特点', '意义 记非晶体无各向异性');
has(AN.熔点, '晶体的熔点较固定', '熔点 记晶体熔点固定');
has(AN.熔点, '非晶体则没有固定的熔点', '熔点 记非晶体无固定熔点');
has(AN.熔点, '熔化过程温度会发生变化', '熔点 记温度变化');
has(AN.最可靠, 'X 射线衍射实验', '最可靠 记 X 射线衍射');
has(AN.最可靠, '最可靠的科学方法', '最可靠 记最可靠');
has(AN.思考与讨论, '玻璃结构的示意图', 'ANISOTROPY.思考与讨论 记图 3-7');
has(AN.思考与讨论, '鉴别假宝石', 'ANISOTROPY.思考与讨论 记假宝石');
has(AN.caveat, '图 3-7', 'ANISOTROPY.caveat 记图 3-7');
has(AN.caveat, '已复原', 'ANISOTROPY.caveat 记已复原');

const UC = M.UNIT_CELL;
obj(UC, 'UNIT_CELL 是对象');
eq(keysOf(UC), '对象,英文,定义,平行六面体,铜晶胞,分摊,NaCl晶胞,最小平行六面体,思考与讨论,caveat', 'UNIT_CELL 键序列');
eq(UC.对象, '晶胞', 'UNIT_CELL.对象');
eq(UC.英文, 'unit cell。', 'UNIT_CELL.英文');
has(UC.定义, '基本重复单元', 'UNIT_CELL.定义 记基本重复单元');
has(UC.定义, '描述晶体结构的基本单元叫做晶胞', 'UNIT_CELL.定义 记晶胞');
has(UC.平行六面体, '常规的晶胞都是平行六面体', '平行六面体 记常规形状');
has(UC.平行六面体, '无隙并置', '平行六面体 记无隙并置');
has(UC.平行六面体, '相邻晶胞之间没有任何间隙', '平行六面体 记无隙');
has(UC.平行六面体, '所有晶胞都是平行排列的，取向相同', '平行六面体 记并置');
has(UC.铜晶胞, '含 4 个铜原子', '铜晶胞 记 4 个原子');
has(UC.铜晶胞, '不是有 14 个铜原子吗', '铜晶胞 记 14 个疑问');
has(UC.铜晶胞, '所有晶胞的形状及其内部的原子种类、个数及几何排列', '铜晶胞 记完全相同');
has(UC.分摊, '顶角原子是 8 个晶胞共用的', '分摊 记顶角 8');
has(UC.分摊, '棱上的原子是 4 个晶胞共用的', '分摊 记棱 4');
has(UC.分摊, '面上的原子是两个晶胞共用的', '分摊 记面 2');
has(UC.分摊, '8×1/8 + 6×1/2 = 4', '分摊 记原子数算式');
has(UC.NaCl晶胞, 'NaCl 的晶胞', 'NaCl晶胞 记 NaCl');
has(UC.最小平行六面体, '8 个顶角相同', '最小平行六面体 记顶角');
has(UC.最小平行六面体, '三套各 4 根平行棱分别相同', '最小平行六面体 记平行棱');
has(UC.最小平行六面体, '三套各两个平行面分别相同', '最小平行六面体 记平行面');
has(UC.思考与讨论, '有几套平行棱', 'UNIT_CELL.思考与讨论 记平行棱');
has(UC.思考与讨论, '金属钠（Na）', 'UNIT_CELL.思考与讨论 记钠');
has(UC.思考与讨论, '金刚石（C）晶胞', 'UNIT_CELL.思考与讨论 记金刚石');
has(UC.caveat, '两个分母在 OCR 中丢失', 'UNIT_CELL.caveat 记分母丢失');
has(UC.caveat, '已按分摊规则复原', 'UNIT_CELL.caveat 记已复原');
has(UC.caveat, '图 3-11', 'UNIT_CELL.caveat 记图 3-11');

const QC = M.QUASICRYSTAL;
obj(QC, 'QUASICRYSTAL 是对象');
eq(keysOf(QC), '对象,问题,查阅资料,结论,caveat', 'QUASICRYSTAL 键序列');
eq(QC.对象, '准晶', 'QUASICRYSTAL.对象');
has(QC.问题, '2011 年', 'QUASICRYSTAL.问题 记 2011 年');
has(QC.问题, '谢赫特曼', 'QUASICRYSTAL.问题 记谢赫特曼');
has(QC.问题, '诺贝尔化学奖', 'QUASICRYSTAL.问题 记诺奖');
has(QC.查阅资料, '【查阅资料】', 'QUASICRYSTAL.查阅资料 记栏目名');
has(QC.查阅资料, '准晶的单晶 X 射线衍射图', 'QUASICRYSTAL.查阅资料 记衍射图问题');
has(QC.查阅资料, '准晶是不是晶体', 'QUASICRYSTAL.查阅资料 记是否晶体');
has(QC.查阅资料, '准晶有晶胞吗', 'QUASICRYSTAL.查阅资料 记晶胞问题');
has(QC.结论, '小论文', 'QUASICRYSTAL.结论 记小论文');
has(QC.caveat, '开放式查阅任务', 'QUASICRYSTAL.caveat 记开放任务');
has(QC.caveat, '教材未给出任何答案', 'QUASICRYSTAL.caveat 记无答案');

const SD = M.STRUCTURE_DETERMINATION;
obj(SD, 'STRUCTURE_DETERMINATION 是对象');
eq(keysOf(SD), '对象,仪器,原理,对比,能获得的信息,乙酸实例,caveat', 'STRUCTURE_DETERMINATION 键序列');
eq(SD.对象, '晶体结构的测定', 'STRUCTURE_DETERMINATION.对象');
has(SD.仪器, 'X 射线衍射仪', '仪器 记衍射仪');
has(SD.仪器, '最常用', '仪器 记最常用');
has(SD.原理, '单一波长的 X 射线', '原理 记单一波长');
has(SD.原理, 'X 射线和晶体中的电子相互作用', '原理 记相互作用');
has(SD.原理, '分立的斑点', '原理 记斑点');
has(SD.原理, '明锐的衍射峰', '原理 记衍射峰');
has(SD.对比, '看不到分立的斑点或明锐的衍射峰', '对比 记非晶体无斑点');
has(SD.对比, '石英玻璃', '对比 记石英玻璃');
has(SD.对比, '水晶', '对比 记水晶');
has(SD.能获得的信息, '晶胞形状和大小', '能获得的信息 记晶胞形状大小');
has(SD.能获得的信息, '对称类型', '能获得的信息 记对称类型');
has(SD.能获得的信息, '原子在晶胞里的数目和位置', '能获得的信息 记数目位置');
has(SD.乙酸实例, '乙酸晶胞', '乙酸实例 记乙酸晶胞');
has(SD.乙酸实例, '4 个乙酸分子', '乙酸实例 记 4 个分子');
has(SD.乙酸实例, '确定键长和键角', '乙酸实例 记键长键角');
has(SD.乙酸实例, '分子的空间结构', '乙酸实例 记空间结构');
has(SD.caveat, '图 3-14', 'STRUCTURE_DETERMINATION.caveat 记图 3-14');
has(SD.caveat, '乱码字符', 'STRUCTURE_DETERMINATION.caveat 记乱码');

const S1 = M.SECTION1_EXERCISES;
obj(S1, 'SECTION1_EXERCISES 是对象');
eq(keysOf(S1), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
eq(S1.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
arr(S1.items, 'SECTION1_EXERCISES.items 是非空数组');
eq(S1.items.length, 8, 'SECTION1_EXERCISES.items 8 题');
has(S1.items[0], '区分晶体和非晶体最可靠的科学方法是', '第一节第 1 题 记题干');
has(S1.items[0], '对固体进行 X 射线衍射测定', '第一节第 1 题 记正确项');
for (let i = 0; i < S1.items.length; i++) str(S1.items[i], '第一节第 ' + (i + 1) + ' 题非空');
has(S1.caveat, '多了一个左括号', 'SECTION1_EXERCISES.caveat 记括号');
has(S1.caveat, '原图未保留', 'SECTION1_EXERCISES.caveat 记图丢失');

/* ===== 3a. 晶格层：分子晶体与共价晶体 ===== */

const MC = M.MOLECULAR_CRYSTAL;
obj(MC, 'MOLECULAR_CRYSTAL 是对象');
eq(keysOf(MC), '对象,英文,定义,性质,熔点表,类别,密堆积,冰的反例,干冰,思考与讨论,资料卡片,caveat', 'MOLECULAR_CRYSTAL 键序列');
eq(MC.对象, '分子晶体', 'MOLECULAR_CRYSTAL.对象');
eq(MC.英文, 'molecular crystal。', 'MOLECULAR_CRYSTAL.英文');
has(MC.定义, '只含分子的晶体称为分子晶体', 'MOLECULAR_CRYSTAL.定义 记只含分子');
has(MC.定义, '相邻分子靠分子间作用力相互吸引', 'MOLECULAR_CRYSTAL.定义 记分子间作用力');
has(MC.性质, '低熔点的特性', 'MOLECULAR_CRYSTAL.性质 记低熔点');
has(MC.性质, '硬度很小', 'MOLECULAR_CRYSTAL.性质 记硬度小');
has(MC.熔点表, '只剩 6 个数值', 'MOLECULAR_CRYSTAL.熔点表 记 6 个数值');
has(MC.熔点表, '-218.3', 'MOLECULAR_CRYSTAL.熔点表 记 -218.3');
has(MC.熔点表, '132.7', 'MOLECULAR_CRYSTAL.熔点表 记 132.7');
has(MC.熔点表, '物质名称全部丢失', 'MOLECULAR_CRYSTAL.熔点表 记名称丢失');
has(MC.类别, '所有非金属氢化物', 'MOLECULAR_CRYSTAL.类别 记第一类');
has(MC.类别, '部分非金属单质', 'MOLECULAR_CRYSTAL.类别 记第二类');
has(MC.类别, '部分非金属氧化物', 'MOLECULAR_CRYSTAL.类别 记第三类');
has(MC.类别, '稀有气体', 'MOLECULAR_CRYSTAL.类别 记第四类');
has(MC.类别, '几乎所有的酸', 'MOLECULAR_CRYSTAL.类别 记第五类');
has(MC.类别, '绝大多数有机物', 'MOLECULAR_CRYSTAL.类别 记第六类');
has(MC.类别, '碳 60（C₆₀）', 'MOLECULAR_CRYSTAL.类别 记 C60');
has(MC.密堆积, '范德华力', 'MOLECULAR_CRYSTAL.密堆积 记范德华力');
has(MC.密堆积, '最多可以有 12 个紧邻的分子', 'MOLECULAR_CRYSTAL.密堆积 记 12 个紧邻');
has(MC.密堆积, '分子密堆积', 'MOLECULAR_CRYSTAL.密堆积 记分子密堆积');
has(MC.冰的反例, '主要作用力是氢键', 'MOLECULAR_CRYSTAL.冰的反例 记氢键');
has(MC.冰的反例, '每个水分子周围只有 4 个紧邻的水分子', 'MOLECULAR_CRYSTAL.冰的反例 记 4 个紧邻');
has(MC.干冰, '硬度也跟冰相似', 'MOLECULAR_CRYSTAL.干冰 记硬度相似');
has(MC.干冰, '熔点却比冰的低得多', 'MOLECULAR_CRYSTAL.干冰 记熔点更低');
has(MC.干冰, '一个分子周围有 12 个紧邻分子', 'MOLECULAR_CRYSTAL.干冰 记 12 个紧邻');
has(MC.干冰, '密度比冰的高', 'MOLECULAR_CRYSTAL.干冰 记密度更高');
has(MC.干冰, '制冷剂', 'MOLECULAR_CRYSTAL.干冰 记制冷剂');
has(MC.思考与讨论, '硫化氢和水分子结构相似', 'MOLECULAR_CRYSTAL.思考与讨论 记硫化氢');
has(MC.思考与讨论, '这是为什么', 'MOLECULAR_CRYSTAL.思考与讨论 记设问');
has(MC.资料卡片, '撒入一些镁粉', 'MOLECULAR_CRYSTAL.资料卡片 记镁粉');
has(MC.资料卡片, '2Mg + CO₂ = 2MgO + C', 'MOLECULAR_CRYSTAL.资料卡片 记反应式');
has(MC.资料卡片, '切勿用手接触干冰', 'MOLECULAR_CRYSTAL.资料卡片 记警示');
has(MC.资料卡片, '说明了干冰易升华的特性', 'MOLECULAR_CRYSTAL.资料卡片 记易升华');
has(MC.caveat, '某些分子晶体的熔点', 'MOLECULAR_CRYSTAL.caveat 记表名');
has(MC.caveat, '按教材不可补', 'MOLECULAR_CRYSTAL.caveat 记不可补');
has(MC.caveat, '图 3-19', 'MOLECULAR_CRYSTAL.caveat 记图 3-19');

const IW = M.ICE_WATER;
obj(IW, 'ICE_WATER 是对象');
eq(keysOf(IW), '对象,氢键方向性,密度反常,图注,caveat', 'ICE_WATER 键序列');
eq(IW.对象, '冰与液态水的结构对比', 'ICE_WATER.对象');
has(IW.氢键方向性, '氢键比共价键弱得多', 'ICE_WATER.氢键方向性 记弱得多');
has(IW.氢键方向性, '不属于化学键', 'ICE_WATER.氢键方向性 记不是化学键');
has(IW.氢键方向性, '跟共价键一样具有方向性', 'ICE_WATER.氢键方向性 记方向性');
has(IW.氢键方向性, '四面体顶角方向的 4 个相邻水分子', 'ICE_WATER.氢键方向性 记 4 个相邻');
has(IW.密度反常, '空间利用率不高', 'ICE_WATER.密度反常 记利用率不高');
has(IW.密度反常, '留有相当大的空隙', 'ICE_WATER.密度反常 记留空隙');
has(IW.密度反常, '其密度比液态水的小', 'ICE_WATER.密度反常 记冰密度小');
has(IW.密度反常, '密度反而增大', 'ICE_WATER.密度反常 记融化后增大');
has(IW.密度反常, '超过 4 ℃', 'ICE_WATER.密度反常 记 4 ℃');
has(IW.密度反常, '密度渐渐减小', 'ICE_WATER.密度反常 记渐渐减小');
has(IW.图注, '图 3-18', 'ICE_WATER.图注 记图 3-18');
has(IW.图注, '虚线表示氢键', 'ICE_WATER.图注 记虚线');
has(IW.caveat, '半角「4℃」', 'ICE_WATER.caveat 记半角度数符号');

const GH = M.GAS_HYDRATE;
obj(GH, 'GAS_HYDRATE 是对象');
eq(keysOf(GH), '对象,发现,分布,组成,化学式,产气量,密度,储量,我国进展,caveat', 'GAS_HYDRATE 键序列');
eq(GH.对象, '天然气水合物', 'GAS_HYDRATE.对象');
has(GH.发现, '19 世纪初', 'GAS_HYDRATE.发现 记年代');
has(GH.发现, '英国化学家戴维', 'GAS_HYDRATE.发现 记戴维');
has(GH.发现, 'Cl₂·8H₂O', 'GAS_HYDRATE.发现 记氯水合物化学式');
has(GH.分布, '20 世纪末', 'GAS_HYDRATE.分布 记年代');
has(GH.分布, '海底和大陆冰川或永久冻土底部', 'GAS_HYDRATE.分布 记分布');
has(GH.分布, '主要气体成分是甲烷', 'GAS_HYDRATE.分布 记甲烷');
has(GH.分布, '可燃冰', 'GAS_HYDRATE.分布 记可燃冰');
has(GH.组成, '以氢键相连的几个水分子构成的笼内', 'GAS_HYDRATE.组成 记水分子笼');
has(GH.组成, '笼状化合物', 'GAS_HYDRATE.组成 记笼状化合物');
has(GH.化学式, '8CH₄·46H₂O', 'GAS_HYDRATE.化学式 记化学式');
has(GH.化学式, '1∶5.75', 'GAS_HYDRATE.化学式 记物质的量比');
has(GH.产气量, '1 m³ 固体可释放 164 m³', 'GAS_HYDRATE.产气量 记 164');
has(GH.密度, '0.92~0.93 g/cm³', 'GAS_HYDRATE.密度 记密度值');
has(GH.密度, '只占据了 70%~90% 的笼穴', 'GAS_HYDRATE.密度 记占据比例');
has(GH.储量, '超过煤、石油和天然气等化石燃料的总和的两倍', 'GAS_HYDRATE.储量 记两倍');
has(GH.储量, '巨大的潜在能源', 'GAS_HYDRATE.储量 记潜在能源');
has(GH.我国进展, '2017 年 5 月 18 日', 'GAS_HYDRATE.我国进展 记日期');
has(GH.我国进展, '南海神狐海域', 'GAS_HYDRATE.我国进展 记海域');
has(GH.我国进展, '连续超过 7 天', 'GAS_HYDRATE.我国进展 记 7 天');
has(GH.caveat, '双栏排版', 'GAS_HYDRATE.caveat 记双栏');
has(GH.caveat, '已按语义复原', 'GAS_HYDRATE.caveat 记复原');

const CV = M.COVALENT_CRYSTAL;
obj(CV, 'COVALENT_CRYSTAL 是对象');
eq(keysOf(CV), '对象,英文,定义,金刚石,金刚石性质,SiO2,石英手性,用途,类别,思考与讨论,caveat', 'COVALENT_CRYSTAL 键序列');
eq(CV.对象, '共价晶体', 'COVALENT_CRYSTAL.对象');
has(CV.英文, 'covalent crystal', 'COVALENT_CRYSTAL.英文 记 covalent crystal');
has(CV.英文, 'diamond', 'COVALENT_CRYSTAL.英文 记 diamond');
has(CV.定义, '微观空间里没有分子', 'COVALENT_CRYSTAL.定义 记没有分子');
has(CV.定义, '金刚石是典型的共价晶体', 'COVALENT_CRYSTAL.定义 记金刚石');
has(CV.金刚石, '4 个共价单键对称地', 'COVALENT_CRYSTAL.金刚石 记 4 个共价键');
has(CV.金刚石, 'C—C—C 夹角为 109°28′', 'COVALENT_CRYSTAL.金刚石 记键角');
has(CV.金刚石, 'sp³ 杂化轨道', 'COVALENT_CRYSTAL.金刚石 记 sp³');
has(CV.金刚石, '三维骨架结构', 'COVALENT_CRYSTAL.金刚石 记三维骨架');
has(CV.金刚石性质, '154 pm', 'COVALENT_CRYSTAL.金刚石性质 记键长');
has(CV.金刚石性质, '347.7 kJ/mol', 'COVALENT_CRYSTAL.金刚石性质 记键能');
has(CV.金刚石性质, '硬度最大', 'COVALENT_CRYSTAL.金刚石性质 记硬度最大');
has(CV.金刚石性质, '> 3 500 ℃', 'COVALENT_CRYSTAL.金刚石性质 记熔点');
has(CV.SiO2, '自然界含量最高的固态二元氧化物', 'COVALENT_CRYSTAL.SiO2 记含量最高');
has(CV.SiO2, '熔点 1 713 ℃', 'COVALENT_CRYSTAL.SiO2 记熔点');
has(CV.SiO2, '低温石英', 'COVALENT_CRYSTAL.SiO2 记低温石英');
has(CV.石英手性, '顶角相连的硅氧四面体形成螺旋上升的长链', 'COVALENT_CRYSTAL.石英手性 记螺旋链');
has(CV.石英手性, '具有手性（左、右型）', 'COVALENT_CRYSTAL.石英手性 记手性');
has(CV.石英手性, '压电材料', 'COVALENT_CRYSTAL.石英手性 记压电材料');
has(CV.石英手性, '石英手表', 'COVALENT_CRYSTAL.石英手性 记石英手表');
has(CV.用途, '制造水泥、玻璃、单晶硅、硅光电池、芯片和光导纤维', 'COVALENT_CRYSTAL.用途 记用途清单');
has(CV.类别, '硼（B）、硅（Si）、锗（Ge）和灰锡（Sn）', 'COVALENT_CRYSTAL.类别 记单质');
has(CV.类别, '碳化硅（SiC，俗称金刚砂）', 'COVALENT_CRYSTAL.类别 记碳化硅');
has(CV.类别, 'Si₃N₄', 'COVALENT_CRYSTAL.类别 记氮化硅');
has(CV.类别, 'LED 发光材料', 'COVALENT_CRYSTAL.类别 记 LED');
has(CV.思考与讨论, '熔点和硬度依次下降', 'COVALENT_CRYSTAL.思考与讨论 记依次下降');
has(CV.思考与讨论, '具有共价键的晶体叫做共价晶体', 'COVALENT_CRYSTAL.思考与讨论 记辨析句');
has(CV.caveat, '表 3-3', 'COVALENT_CRYSTAL.caveat 记表 3-3');
has(CV.caveat, '9.5', 'COVALENT_CRYSTAL.caveat 记硬度值');
has(CV.caveat, '按教材不可补', 'COVALENT_CRYSTAL.caveat 记不可补');
has(CV.caveat, '图 3-24', 'COVALENT_CRYSTAL.caveat 记图 3-24');

const MH = M.MOH_HARDNESS;
obj(MH, 'MOH_HARDNESS 是对象');
eq(keysOf(MH), '对象,定义,十度,延展性,提醒,caveat', 'MOH_HARDNESS 键序列');
eq(MH.对象, '摩氏硬度', 'MOH_HARDNESS.对象');
has(MH.定义, '硬度是衡量固体软硬程度的指标', 'MOH_HARDNESS.定义 记指标');
has(MH.定义, '画痕硬度', 'MOH_HARDNESS.定义 记画痕硬度');
has(MH.定义, '固体互相刻画时出现刻痕的固体的硬度较低', 'MOH_HARDNESS.定义 记刻画判据');
has(MH.十度, '金刚石不能被任何天然矿物刻画出刻痕', 'MOH_HARDNESS.十度 记金刚石最硬');
has(MH.十度, '金刚石的硬度为 10', 'MOH_HARDNESS.十度 记硬度 10');
has(MH.十度, '以另 9 种天然矿物为代表', 'MOH_HARDNESS.十度 记另 9 种');
has(MH.延展性, '硬度大的物质不一定经得起锤击', 'MOH_HARDNESS.延展性 记不一定经锤击');
has(MH.延展性, '共价键具有方向性', 'MOH_HARDNESS.延展性 记方向性');
has(MH.延展性, '原子错位而断裂', 'MOH_HARDNESS.延展性 记错位断裂');
has(MH.延展性, '物质经受锤击的性质属于延展性', 'MOH_HARDNESS.延展性 记延展性定义');
has(MH.提醒, '切不要用锤子砸哟', 'MOH_HARDNESS.提醒 记别砸');
has(MH.caveat, '十度矿物名单', 'MOH_HARDNESS.caveat 记名单丢失');
has(MH.caveat, '按教材不可补', 'MOH_HARDNESS.caveat 记不可补');

const DI = M.DIAMOND;
obj(DI, 'DIAMOND 是对象');
eq(keysOf(DI), '对象,天然,形成条件,稳定性,含量,高压合成,低压合成,石墨与金刚石结构,caveat', 'DIAMOND 键序列');
eq(DI.对象, '金刚石', 'DIAMOND.对象');
has(DI.天然, '三千余年', 'DIAMOND.天然 记三千年');
has(DI.天然, '经过琢磨的金刚石称为钻石', 'DIAMOND.天然 记钻石');
has(DI.天然, '纯净的金刚石无色透明', 'DIAMOND.天然 记无色透明');
has(DI.天然, '9.9 亿岁', 'DIAMOND.天然 记 9.9 亿');
has(DI.天然, '32 亿岁', 'DIAMOND.天然 记 32 亿');
has(DI.形成条件, '100~200 km', 'DIAMOND.形成条件 记深度');
has(DI.形成条件, '900~1 300 ℃', 'DIAMOND.形成条件 记温度');
has(DI.形成条件, '4.5×10⁹~6.0×10⁹ Pa', 'DIAMOND.形成条件 记压力');
has(DI.形成条件, '金伯利岩', 'DIAMOND.形成条件 记金伯利岩');
has(DI.稳定性, '石墨比金刚石更稳定', 'DIAMOND.稳定性 记石墨更稳定');
has(DI.稳定性, '急速冷却', 'DIAMOND.稳定性 记急速冷却');
has(DI.稳定性, '不能转化为石墨', 'DIAMOND.稳定性 记不能转化');
has(DI.含量, '1 000 kg 金伯利岩中只有 5 g 金刚石', 'DIAMOND.含量 记含量');
has(DI.含量, '80% 只能用于工业', 'DIAMOND.含量 记 80%');
has(DI.高压合成, '始于 19 世纪末', 'DIAMOND.高压合成 记起点');
has(DI.高压合成, '20 世纪 50 年代', 'DIAMOND.高压合成 记 50 年代');
has(DI.高压合成, '原料是廉价的石墨', 'DIAMOND.高压合成 记石墨原料');
has(DI.高压合成, '金属镍', 'DIAMOND.高压合成 记镍催化剂');
has(DI.高压合成, '只能用作磨料', 'DIAMOND.高压合成 记爆炸法磨料');
has(DI.高压合成, '尚未攻克的难题', 'DIAMOND.高压合成 记难题');
has(DI.低压合成, '20 世纪 80 年代', 'DIAMOND.低压合成 记 80 年代');
has(DI.低压合成, '低温低压的等离子体', 'DIAMOND.低压合成 记等离子体');
has(DI.低压合成, '颗粒微小的金刚石的薄膜', 'DIAMOND.低压合成 记薄膜');
has(DI.低压合成, '震惊世人', 'DIAMOND.低压合成 记震惊');
has(DI.石墨与金刚石结构, '层内 C—C 键长 142 pm', 'DIAMOND.石墨与金刚石结构 记 142');
has(DI.石墨与金刚石结构, '层间距 335 pm', 'DIAMOND.石墨与金刚石结构 记 335');
has(DI.石墨与金刚石结构, '金刚石 C—C 键长 154 pm', 'DIAMOND.石墨与金刚石结构 记 154');
has(DI.caveat, '双栏排版', 'DIAMOND.caveat 记双栏');
has(DI.caveat, '图 3-27', 'DIAMOND.caveat 记图 3-27');

const ME = M.METALLIC_CRYSTAL;
obj(ME, 'METALLIC_CRYSTAL 是对象');
eq(keysOf(ME), '对象,金属晶体,电子气理论,巨分子,强度差别,延展性,合金,导电导热,能带理论,合金实例,导电非金属,caveat', 'METALLIC_CRYSTAL 键序列');
eq(ME.对象, '金属键与金属晶体', 'METALLIC_CRYSTAL.对象');
has(ME.金属晶体, '金属（除汞外）在常温下都是晶体', 'METALLIC_CRYSTAL.金属晶体 记除汞');
has(ME.金属晶体, '硬球一层一层很紧密地堆积', 'METALLIC_CRYSTAL.金属晶体 记硬球堆积');
has(ME.金属晶体, '原子之间以金属键相互结合', 'METALLIC_CRYSTAL.金属晶体 记金属键');
has(ME.电子气理论, '电子气理论', 'METALLIC_CRYSTAL.电子气理论 记理论名');
has(ME.电子气理论, '价电子形成遍布整块晶体的「电子气」', 'METALLIC_CRYSTAL.电子气理论 记电子气');
has(ME.电子气理论, '被所有原子所共用', 'METALLIC_CRYSTAL.电子气理论 记共用');
has(ME.巨分子, '是一种「巨分子」', 'METALLIC_CRYSTAL.巨分子 记巨分子');
has(ME.强度差别, '金属钠的熔点较低、硬度较小', 'METALLIC_CRYSTAL.强度差别 记钠');
has(ME.强度差别, '钨是熔点最高的金属', 'METALLIC_CRYSTAL.强度差别 记钨');
has(ME.强度差别, '铬是硬度最大的金属', 'METALLIC_CRYSTAL.强度差别 记铬');
has(ME.强度差别, '金属键强弱不同', 'METALLIC_CRYSTAL.强度差别 记键强不同');
has(ME.延展性, '各原子层就会发生相对滑动', 'METALLIC_CRYSTAL.延展性 记相对滑动');
has(ME.延展性, '不会改变原来的排列方式', 'METALLIC_CRYSTAL.延展性 记不改变排列');
has(ME.延展性, '轴承中滚珠之间润滑剂', 'METALLIC_CRYSTAL.延展性 记润滑剂比喻');
has(ME.合金, '掺入不同的金属或非金属原子', 'METALLIC_CRYSTAL.合金 记掺入');
has(ME.合金, '细小而坚硬的砂土或碎石', 'METALLIC_CRYSTAL.合金 记砂土比喻');
has(ME.合金, '比较粗浅的解释', 'METALLIC_CRYSTAL.合金 记粗浅');
has(ME.导电导热, '电子气在电场中定向移动', 'METALLIC_CRYSTAL.导电导热 记定向移动');
has(ME.导电导热, '电导率随温度升高而降低', 'METALLIC_CRYSTAL.导电导热 记温度升高电导率降低');
has(ME.能带理论, '能带理论', 'METALLIC_CRYSTAL.能带理论 记理论名');
has(ME.能带理论, '在此不作介绍', 'METALLIC_CRYSTAL.能带理论 记不介绍');
has(ME.合金实例, '以铁为主要成分的碳钢、锰钢、不锈钢', 'METALLIC_CRYSTAL.合金实例 记铁系');
has(ME.合金实例, '以铜为主要成分的黄铜、青铜、白铜', 'METALLIC_CRYSTAL.合金实例 记铜系');
has(ME.导电非金属, '石墨有导电性却属于非金属', 'METALLIC_CRYSTAL.导电非金属 记石墨');
has(ME.导电非金属, '能导电的有机高分子化合物', 'METALLIC_CRYSTAL.导电非金属 记有机高分子');
has(ME.caveat, '图 3-28', 'METALLIC_CRYSTAL.caveat 记图 3-28');
has(ME.caveat, '图 3-29', 'METALLIC_CRYSTAL.caveat 记图 3-29');

const IC = M.IONIC_CRYSTAL;
obj(IC, 'IONIC_CRYSTAL 是对象');
eq(keysOf(IC), '对象,英文,定义,性质,熔沸点,多原子离子,注释,主要作用力,思考与讨论,caveat', 'IONIC_CRYSTAL 键序列');
eq(IC.对象, '离子晶体', 'IONIC_CRYSTAL.对象');
eq(IC.英文, 'ionic crystal。', 'IONIC_CRYSTAL.英文');
has(IC.定义, '由阳离子和阴离子相互作用而形成的晶体', 'IONIC_CRYSTAL.定义 记阴阳离子');
has(IC.定义, 'NaCl 和 CsCl 两种离子晶体', 'IONIC_CRYSTAL.定义 记 NaCl 与 CsCl');
has(IC.性质, '较强的离子键', 'IONIC_CRYSTAL.性质 记离子键');
has(IC.性质, '硬度较大，难于压缩', 'IONIC_CRYSTAL.性质 记硬度大难压缩');
has(IC.性质, '需要较多的能量', 'IONIC_CRYSTAL.性质 记需要能量');
has(IC.性质, '较高的熔点和沸点', 'IONIC_CRYSTAL.性质 记高熔沸点');
has(IC.熔沸点, 'NaCl 的熔点为 801 ℃', 'IONIC_CRYSTAL.熔沸点 记 NaCl 熔点');
has(IC.熔沸点, '沸点为 1 413 ℃', 'IONIC_CRYSTAL.熔沸点 记 NaCl 沸点');
has(IC.熔沸点, 'CsCl 的熔点为 645 ℃', 'IONIC_CRYSTAL.熔沸点 记 CsCl 熔点');
has(IC.熔沸点, '沸点为 1 290 ℃', 'IONIC_CRYSTAL.熔沸点 记 CsCl 沸点');
has(IC.多原子离子, '不是单原子离子', 'IONIC_CRYSTAL.多原子离子 记非单原子');
has(IC.多原子离子, 'CaCO₃', 'IONIC_CRYSTAL.多原子离子 记 CaCO3');
has(IC.多原子离子, 'Cu(NH₃)₄SO₄·H₂O', 'IONIC_CRYSTAL.多原子离子 记铜氨硫酸盐');
has(IC.多原子离子, '还存在共价键、氢键等', 'IONIC_CRYSTAL.多原子离子 记共价键氢键');
has(IC.注释, '晶体中也存在范德华力', 'IONIC_CRYSTAL.注释 记范德华力');
has(IC.注释, '能量份额很低时不提及', 'IONIC_CRYSTAL.注释 记不提及');
has(IC.主要作用力, '贯穿整个晶体的主要作用力仍是阴、阳离子之间的作用力', 'IONIC_CRYSTAL.主要作用力 记主要作用力');
has(IC.思考与讨论, '钨的熔点为 3 410 ℃', 'IONIC_CRYSTAL.思考与讨论 记钨熔点');
has(IC.思考与讨论, 'CaO', 'IONIC_CRYSTAL.思考与讨论 记 CaO');
has(IC.思考与讨论, 'LiPF₆', 'IONIC_CRYSTAL.思考与讨论 记 LiPF6');
has(IC.caveat, '图 3-30', 'IONIC_CRYSTAL.caveat 记图 3-30');
has(IC.caveat, '合并成一行', 'IONIC_CRYSTAL.caveat 记名单合并');


/* ===== 3b. 晶格层：离子液体至第三节练习 ===== */

const IL = M.IONIC_LIQUID;
obj(IL, 'IONIC_LIQUID 是对象');
eq(keysOf(IL), '对象,熔点差异,降低熔点,定义由来,组成,难挥发,应用,自然实例,caveat', 'IONIC_LIQUID 键序列');
eq(IL.对象, '离子液体', 'IONIC_LIQUID.对象');
has(IL.熔点差异, 'CaO 的熔点为 2 613 ℃', 'IONIC_LIQUID.熔点差异 记 CaO');
has(IL.熔点差异, 'NH₄NO₃、Ca(H₂PO₄)₂', 'IONIC_LIQUID.熔点差异 记铵盐');
has(IL.熔点差异, '分别为 170 ℃、109 ℃', 'IONIC_LIQUID.熔点差异 记 170 与 109');
has(IL.降低熔点, '1914 年', 'IONIC_LIQUID.降低熔点 记 1914 年');
has(IL.降低熔点, '引入有机基团可降低离子化合物的熔点', 'IONIC_LIQUID.降低熔点 记有机基团');
has(IL.降低熔点, 'C₂H₅NH₃NO₃ 的熔点只有 12 ℃', 'IONIC_LIQUID.降低熔点 记 12 ℃');
has(IL.降低熔点, '低了 158 ℃', 'IONIC_LIQUID.降低熔点 记 158');
has(IL.定义由来, '20 世纪 90 年代', 'IONIC_LIQUID.定义由来 记 90 年代');
has(IL.定义由来, '室温或稍高于室温时呈液态', 'IONIC_LIQUID.定义由来 记室温液态');
has(IL.定义由来, '并将它们定义为离子液体', 'IONIC_LIQUID.定义由来 记定义');
has(IL.组成, '体积很大的阴、阳离子', 'IONIC_LIQUID.组成 记体积很大');
has(IL.组成, '四氯铝酸根（AlCl₄⁻）', 'IONIC_LIQUID.组成 记 AlCl4');
has(IL.组成, '六氟磷酸根（PF₆⁻）', 'IONIC_LIQUID.组成 记 PF6');
has(IL.组成, '四氟硼酸根（BF₄⁻）', 'IONIC_LIQUID.组成 记 BF4');
has(IL.组成, '季铵离子', 'IONIC_LIQUID.组成 记季铵');
has(IL.组成, '咪唑', 'IONIC_LIQUID.组成 记咪唑');
has(IL.难挥发, '传统的有机溶剂大多易挥发', 'IONIC_LIQUID.难挥发 记有机溶剂易挥发');
has(IL.难挥发, '难挥发的优点', 'IONIC_LIQUID.难挥发 记难挥发');
has(IL.难挥发, '粒子全都是带电荷的离子', 'IONIC_LIQUID.难挥发 记全是离子');
has(IL.应用, '天丝', 'IONIC_LIQUID.应用 记天丝');
has(IL.应用, '再生植物纤维', 'IONIC_LIQUID.应用 记再生纤维');
has(IL.应用, '电化学研究的电解质', 'IONIC_LIQUID.应用 记电解质');
has(IL.应用, '有机合成的溶剂和催化剂', 'IONIC_LIQUID.应用 记溶剂催化剂');
has(IL.自然实例, '2014 年', 'IONIC_LIQUID.自然实例 记 2014 年');
has(IL.自然实例, '两种蚂蚁打架', 'IONIC_LIQUID.自然实例 记蚂蚁');
has(IL.自然实例, '甲酸', 'IONIC_LIQUID.自然实例 记甲酸');
has(IL.自然实例, '首例发现于自然界的离子液体', 'IONIC_LIQUID.自然实例 记首例');
has(IL.caveat, '双栏排版', 'IONIC_LIQUID.caveat 记双栏');
has(IL.caveat, '图 3-31', 'IONIC_LIQUID.caveat 记图 3-31');

const TC = M.TRANSITION_CRYSTAL;
obj(TC, 'TRANSITION_CRYSTAL 是对象');
eq(keysOf(TC), '对象,前提,举例说明,表3_4,提示,结论,归类,后半周期,四类都有,caveat', 'TRANSITION_CRYSTAL 键序列');
eq(TC.对象, '过渡晶体', 'TRANSITION_CRYSTAL.对象');
has(TC.前提, '纯粹的典型晶体是不多的', 'TRANSITION_CRYSTAL.前提 记纯典型不多');
has(TC.前提, '大多数晶体是它们之间的过渡晶体', 'TRANSITION_CRYSTAL.前提 记过渡');
has(TC.举例说明, '第三周期前几种元素的氧化物', 'TRANSITION_CRYSTAL.举例说明 记第三周期');
has(TC.举例说明, '化学键中离子键成分的百分数如表 3-4', 'TRANSITION_CRYSTAL.举例说明 记表 3-4');
has(TC.表3_4, 'Na₂O、MgO、Al₂O₃、SiO₂', 'TRANSITION_CRYSTAL.表3_4 记四种氧化物');
has(TC.表3_4, '数值在 OCR 中全部丢失', 'TRANSITION_CRYSTAL.表3_4 记数值丢失');
has(TC.提示, '依据电负性的差值计算出来的', 'TRANSITION_CRYSTAL.提示 记电负性差值');
has(TC.提示, '差值越大，离子键的百分数越大', 'TRANSITION_CRYSTAL.提示 记正相关');
has(TC.结论, '既不是纯粹的离子键，也不是纯粹的共价键', 'TRANSITION_CRYSTAL.结论 记不纯');
has(TC.结论, '离子晶体与共价晶体之间的过渡晶体', 'TRANSITION_CRYSTAL.结论 记过渡');
has(TC.归类, '通常当作离子晶体来处理', 'TRANSITION_CRYSTAL.归类 记按离子处理');
has(TC.归类, '当作共价晶体来处理', 'TRANSITION_CRYSTAL.归类 记按共价处理');
has(TC.后半周期, 'P₂O₅、SO₃、Cl₂O₇ 都是分子晶体', 'TRANSITION_CRYSTAL.后半周期 记三种分子晶体');
has(TC.后半周期, '局限于晶体微观空间的一个个分子中', 'TRANSITION_CRYSTAL.后半周期 记局限于分子');
has(TC.四类都有, '四类晶体都有过渡型', 'TRANSITION_CRYSTAL.四类都有 记结论');
has(TC.caveat, '整列数值在 OCR 中完全丢失', 'TRANSITION_CRYSTAL.caveat 记整列丢失');
has(TC.caveat, '按教材不可补', 'TRANSITION_CRYSTAL.caveat 记不可补');

const MX = M.MIXED_CRYSTAL;
obj(MX, 'MIXED_CRYSTAL 是对象');
eq(keysOf(MX), '对象,杂化,层状结构,未杂化p轨道,导电性,定义,方法论,caveat', 'MIXED_CRYSTAL 键序列');
eq(MX.对象, '混合型晶体（石墨）', 'MIXED_CRYSTAL.对象');
has(MX.杂化, '不像金刚石的碳原子那样呈 sp³ 杂化', 'MIXED_CRYSTAL.杂化 记不是 sp³');
has(MX.杂化, '而是呈 sp² 杂化', 'MIXED_CRYSTAL.杂化 记 sp²');
has(MX.杂化, '平面六元并环结构', 'MIXED_CRYSTAL.杂化 记六元并环');
has(MX.层状结构, '层状结构', 'MIXED_CRYSTAL.层状结构 记层状');
has(MX.层状结构, '核间距为 142 pm', 'MIXED_CRYSTAL.层状结构 记 142');
has(MX.层状结构, '层间距离为 335 pm', 'MIXED_CRYSTAL.层状结构 记 335');
has(MX.层状结构, '层间没有化学键相连', 'MIXED_CRYSTAL.层状结构 记层间无化学键');
has(MX.层状结构, '靠范德华力维系的', 'MIXED_CRYSTAL.层状结构 记范德华力');
has(MX.未杂化p轨道, '配位数为 3', 'MIXED_CRYSTAL.未杂化p轨道 记配位数 3');
has(MX.未杂化p轨道, '有一个未参与杂化的 2p 电子', 'MIXED_CRYSTAL.未杂化p轨道 记 2p 电子');
has(MX.未杂化p轨道, '垂直于碳原子平面', 'MIXED_CRYSTAL.未杂化p轨道 记垂直');
has(MX.导电性, 'p 轨道中的电子可在整个碳原子平面中运动', 'MIXED_CRYSTAL.导电性 记平面内运动');
has(MX.导电性, '类似金属晶体的导电性', 'MIXED_CRYSTAL.导电性 记类似金属');
has(MX.导电性, '只能沿石墨平面的方向', 'MIXED_CRYSTAL.导电性 记只沿平面');
has(MX.定义, '是一种混合型晶体', 'MIXED_CRYSTAL.定义 记混合型');
has(MX.方法论, '简单归类尽管条理鲜明', 'MIXED_CRYSTAL.方法论 记简单归类');
has(MX.方法论, '可能只是概括了最典型的事实', 'MIXED_CRYSTAL.方法论 记只概括典型');
has(MX.方法论, '四类晶体仍然是考察晶体化学结构的基础', 'MIXED_CRYSTAL.方法论 记仍是基础');
has(MX.caveat, '图 3-32', 'MIXED_CRYSTAL.caveat 记图 3-32');
has(MX.caveat, '三联图', 'MIXED_CRYSTAL.caveat 记三联图');

const SI = M.SILICATE;
obj(SI, 'SILICATE 是对象');
eq(keysOf(SI), '对象,地位,结构单元,金属离子,caveat', 'SILICATE 键序列');
eq(SI.对象, '硅酸盐', 'SILICATE.对象');
has(SI.地位, '地壳岩石的主要成分', 'SILICATE.地位 记主要成分');
has(SI.结构单元, '硅氧四面体', 'SILICATE.结构单元 记硅氧四面体');
has(SI.结构单元, 'SiO₄⁴⁻', 'SILICATE.结构单元 记 SiO4');
has(SI.结构单元, 'Si₂O₇⁶⁻', 'SILICATE.结构单元 记 Si2O7');
has(SI.结构单元, '六元环', 'SILICATE.结构单元 记六元环');
has(SI.结构单元, '一维、二维、三维无限伸展的共价键骨架', 'SILICATE.结构单元 记无限骨架');
has(SI.金属离子, '以离子键与阴离子或阴离子骨架结合', 'SILICATE.金属离子 记离子键');
has(SI.金属离子, '部分 Si 被 Al 取代', 'SILICATE.金属离子 记铝取代');
has(SI.金属离子, '硅铝酸盐', 'SILICATE.金属离子 记硅铝酸盐');
has(SI.caveat, '上标下标在 OCR 中全部塌陷', 'SILICATE.caveat 记上下标塌陷');
has(SI.caveat, '已按化学式复原', 'SILICATE.caveat 记复原');

const NC = M.NANO_CRYSTAL;
obj(NC, 'NANO_CRYSTAL 是对象');
eq(keysOf(NC), '对象,定义,熔点下降,表3_5,临界尺寸,原因,caveat', 'NANO_CRYSTAL 键序列');
eq(NC.对象, '纳米晶体', 'NANO_CRYSTAL.对象');
has(NC.定义, '晶体颗粒尺寸在纳米（10⁻⁹ m）量级', 'NANO_CRYSTAL.定义 记纳米量级');
has(NC.定义, '声、光、电、磁、热等性能上常会呈现新的特性', 'NANO_CRYSTAL.定义 记新特性');
has(NC.熔点下降, '当晶体颗粒小至纳米量级，熔点会下降', 'NANO_CRYSTAL.熔点下降 记熔点下降');
has(NC.熔点下降, '金属铅的晶粒大小与熔点的关系', 'NANO_CRYSTAL.熔点下降 记金属铅');
has(NC.表3_5, 'r/nm', 'NANO_CRYSTAL.表3_5 记 r/nm');
has(NC.表3_5, 'T/K', 'NANO_CRYSTAL.表3_5 记 T/K');
has(NC.表3_5, '只剩一个数值 34.7', 'NANO_CRYSTAL.表3_5 记 34.7');
has(NC.临界尺寸, '晶体颗粒小于 200 nm 时', 'NANO_CRYSTAL.临界尺寸 记 200 nm');
has(NC.临界尺寸, '晶粒越小，金属铅的熔点越低', 'NANO_CRYSTAL.临界尺寸 记越小越低');
has(NC.临界尺寸, '或者 250 nm', 'NANO_CRYSTAL.临界尺寸 记 250 nm');
has(NC.原因, '晶体的表面积增大', 'NANO_CRYSTAL.原因 记表面积增大');
has(NC.caveat, '无法判断属于 r/nm 列还是 T/K 列', 'NANO_CRYSTAL.caveat 记无法判断列');
has(NC.caveat, '图 3-34', 'NANO_CRYSTAL.caveat 记图 3-34');

const AL = M.ALUM_CRYSTAL;
obj(AL, 'ALUM_CRYSTAL 是对象');
eq(keysOf(AL), '对象,研究目的,研究任务,步骤,结果与讨论,caveat', 'ALUM_CRYSTAL 键序列');
eq(AL.对象, '明矾晶体的制备', 'ALUM_CRYSTAL.对象');
has(AL.研究目的, '用饱和溶液制备大晶体的方法', 'ALUM_CRYSTAL.研究目的 记制备方法');
has(AL.研究任务, '以「晶体生长」为关键词', 'ALUM_CRYSTAL.研究任务 记关键词');
has(AL.研究任务, '晶体生长过程有哪几个阶段', 'ALUM_CRYSTAL.研究任务 记阶段');
has(AL.步骤, '比室温高 10~20 ℃', 'ALUM_CRYSTAL.步骤 记 10~20 ℃');
has(AL.步骤, 'KAl(SO₄)₂·12H₂O', 'ALUM_CRYSTAL.步骤 记明矾化学式');
has(AL.步骤, '静置一夜', 'ALUM_CRYSTAL.步骤 记静置一夜');
has(AL.步骤, '作为晶核', 'ALUM_CRYSTAL.步骤 记晶核');
has(AL.步骤, '不要使晶核接触杯壁', 'ALUM_CRYSTAL.步骤 记不接触杯壁');
has(AL.步骤, 'KCr(SO₄)₂·12H₂O', 'ALUM_CRYSTAL.步骤 记铬钾矾');
has(AL.结果与讨论, '完美的明矾晶体', 'ALUM_CRYSTAL.结果与讨论 记完美晶体');
has(AL.结果与讨论, '用蒸馏水洗净', 'ALUM_CRYSTAL.结果与讨论 记蒸馏水');
has(AL.结果与讨论, '悬挂在溶液的中央位置', 'ALUM_CRYSTAL.结果与讨论 记中央位置');
has(AL.结果与讨论, '快速制备明矾大晶体', 'ALUM_CRYSTAL.结果与讨论 记快速制备');
has(AL.caveat, '图 3-35', 'ALUM_CRYSTAL.caveat 记图 3-35');

const S2 = M.SECTION2_EXERCISES;
obj(S2, 'SECTION2_EXERCISES 是对象');
eq(keysOf(S2), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
eq(S2.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
arr(S2.items, 'SECTION2_EXERCISES.items 是非空数组');
eq(S2.items.length, 9, 'SECTION2_EXERCISES.items 9 题');
has(S2.items[0], '下列说法中，错误的是', '第二节第 1 题 记题干');
has(S2.items[0], '碘晶体升华时破坏了共价键', '第二节第 1 题 记错误项');
has(S2.items[0], '稀有气体的晶体属于分子晶体', '第二节第 1 题 记稀有气体');
for (let i = 0; i < S2.items.length; i++) str(S2.items[i], '第二节第 ' + (i + 1) + ' 题非空');
has(S2.caveat, '第 3 题的选项在 OCR 后残缺', 'SECTION2_EXERCISES.caveat 记第 3 题残缺');
has(S2.caveat, '三个选项内容全部丢失', 'SECTION2_EXERCISES.caveat 记选项丢失');

const S3 = M.SECTION3_EXERCISES;
obj(S3, 'SECTION3_EXERCISES 是对象');
eq(keysOf(S3), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
eq(S3.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
arr(S3.items, 'SECTION3_EXERCISES.items 是非空数组');
eq(S3.items.length, 11, 'SECTION3_EXERCISES.items 11 题');
has(S3.items[0], '金属晶体的形成是因为晶体中存在', '第三节第 1 题 记题干');
has(S3.items[0], '金属离子与自由电子间的相互作用', '第三节第 1 题 记正确项');
for (let i = 0; i < S3.items.length; i++) str(S3.items[i], '第三节第 ' + (i + 1) + ' 题非空');
has(S3.caveat, '第 3、4、5 题', 'SECTION3_EXERCISES.caveat 记第 3/4/5 题');
has(S3.caveat, '原图未保留', 'SECTION3_EXERCISES.caveat 记图丢失');


/* ===== 4. 组装层七常量 ===== */

const CC = M.COORDINATION_COMPOUND;
obj(CC, 'COORDINATION_COMPOUND 是对象');
eq(keysOf(CC), '对象,英文,引入,实验3_2,水合铜离子,配位键,定义,规模,稳定性,存在与用途,caveat', 'COORDINATION_COMPOUND 键序列');
eq(CC.对象, '配合物', 'COORDINATION_COMPOUND.对象');
has(CC.英文, 'coordination compound', 'COORDINATION_COMPOUND.英文');
has(CC.引入, '无水硫酸铜是白色的', 'COORDINATION_COMPOUND.引入 记白色');
has(CC.引入, 'CuSO₄·5H₂O 晶体却是蓝色的', 'COORDINATION_COMPOUND.引入 记蓝色');
has(CC.实验3_2, '【实验 3-2】', 'COORDINATION_COMPOUND.实验3_2 记标题');
has(CC.实验3_2, 'CuCl₂·2H₂O', 'COORDINATION_COMPOUND.实验3_2 记氯化铜');
has(CC.实验3_2, 'K₂SO₄', 'COORDINATION_COMPOUND.实验3_2 记硫酸钾');
has(CC.实验3_2, '什么离子呈天蓝色', 'COORDINATION_COMPOUND.实验3_2 记设问');
has(CC.水合铜离子, '水合铜离子', 'COORDINATION_COMPOUND.水合铜离子 记水合铜离子');
has(CC.水合铜离子, '[Cu(H₂O)₄]²⁺', 'COORDINATION_COMPOUND.水合铜离子 记化学式');
has(CC.水合铜离子, '四水合铜离子', 'COORDINATION_COMPOUND.水合铜离子 记名称');
has(CC.配位键, '水分子提供孤电子对', 'COORDINATION_COMPOUND.配位键 记提供孤电子对');
has(CC.配位键, '铜离子接受水分子的孤电子对', 'COORDINATION_COMPOUND.配位键 记接受孤电子对');
has(CC.配位键, '电子对给予—接受', 'COORDINATION_COMPOUND.配位键 记给予接受');
has(CC.配位键, '被称为配位键', 'COORDINATION_COMPOUND.配位键 记配位键');
has(CC.定义, '中心离子或原子', 'COORDINATION_COMPOUND.定义 记中心离子');
has(CC.定义, '配体或配位体', 'COORDINATION_COMPOUND.定义 记配体');
has(CC.定义, '以配位键结合形成的化合物称为配位化合物', 'COORDINATION_COMPOUND.定义 记配位化合物');
has(CC.定义, '简称配合物', 'COORDINATION_COMPOUND.定义 记简称');
has(CC.规模, '超过数百万种', 'COORDINATION_COMPOUND.规模 记数百万种');
has(CC.规模, '庞大的化合物家族', 'COORDINATION_COMPOUND.规模 记大家族');
has(CC.稳定性, '配位键的强度有大有小', 'COORDINATION_COMPOUND.稳定性 记强度有大有小');
has(CC.稳定性, '过渡金属元素的离子对多种配体具有很强的结合力', 'COORDINATION_COMPOUND.稳定性 记过渡金属');
has(CC.稳定性, '过渡金属配合物远比主族金属配合物多', 'COORDINATION_COMPOUND.稳定性 记多于主族');
has(CC.存在与用途, '输送氧气作用的血红素', 'COORDINATION_COMPOUND.存在与用途 记血红素');
has(CC.存在与用途, 'Fe²⁺ 的配合物', 'COORDINATION_COMPOUND.存在与用途 记 Fe²⁺');
has(CC.存在与用途, '医药科学、化学催化剂、新型分子材料', 'COORDINATION_COMPOUND.存在与用途 记三领域');
has(CC.caveat, '图 3-36', 'COORDINATION_COMPOUND.caveat 记图 3-36');
has(CC.caveat, '观察记录栏全部丢失', 'COORDINATION_COMPOUND.caveat 记记录栏丢失');

const CA = M.COPPER_AMINE;
obj(CA, 'COPPER_AMINE 是对象');
eq(keysOf(CA), '对象,实验3_3,难溶物成因,溶解,配离子,反应式,成键,caveat', 'COPPER_AMINE 键序列');
eq(CA.对象, '[Cu(NH₃)₄]²⁺', 'COPPER_AMINE.对象');
has(CA.实验3_3, '【实验 3-3】', 'COPPER_AMINE.实验3_3 记标题');
has(CA.实验3_3, '4 mL 0.1 mol/L CuSO₄ 溶液', 'COPPER_AMINE.实验3_3 记硫酸铜');
has(CA.实验3_3, '1 mol/L 氨水', 'COPPER_AMINE.实验3_3 记氨水');
has(CA.实验3_3, '首先形成难溶物', 'COPPER_AMINE.实验3_3 记难溶物');
has(CA.实验3_3, '8 mL 95% 乙醇', 'COPPER_AMINE.实验3_3 记乙醇');
has(CA.实验3_3, '玻璃棒摩擦试管壁', 'COPPER_AMINE.实验3_3 记摩擦');
has(CA.难溶物成因, '氨水呈碱性', 'COPPER_AMINE.难溶物成因 记碱性');
has(CA.难溶物成因, '氢氧化铜', 'COPPER_AMINE.难溶物成因 记氢氧化铜');
has(CA.难溶物成因, 'Cu²⁺ + 2NH₃·H₂O = Cu(OH)₂ + 2NH₄⁺', 'COPPER_AMINE.难溶物成因 记反应式');
has(CA.溶解, '难溶物溶解', 'COPPER_AMINE.溶解 记溶解');
has(CA.溶解, '深蓝色的透明溶液', 'COPPER_AMINE.溶解 记深蓝色溶液');
has(CA.溶解, '[Cu(NH₃)₄]SO₄·H₂O', 'COPPER_AMINE.溶解 记晶体化学式');
has(CA.配离子, '结构测定的实验证明', 'COPPER_AMINE.配离子 记结构测定');
has(CA.配离子, 'Cu²⁺ 的另一种常见配离子', 'COPPER_AMINE.配离子 记另一种配离子');
has(CA.配离子, '中心离子仍然是 Cu²⁺', 'COPPER_AMINE.配离子 记中心离子');
has(CA.配离子, '配体是 NH₃', 'COPPER_AMINE.配离子 记配体');
has(CA.配离子, '配位数为 4', 'COPPER_AMINE.配离子 记配位数');
has(CA.反应式, 'Cu(OH)₂ + 4NH₃ = [Cu(NH₃)₄](OH)₂', 'COPPER_AMINE.反应式 记反应式');
has(CA.反应式, '蓝色沉淀溶解', 'COPPER_AMINE.反应式 记沉淀溶解');
has(CA.成键, 'NH₃ 的 N 给出孤电子对', 'COPPER_AMINE.成键 记 N 给电子对');
has(CA.成键, 'Cu²⁺ 接受电子对', 'COPPER_AMINE.成键 记 Cu 接受');
has(CA.成键, '以配位键形成了', 'COPPER_AMINE.成键 记配位键');
has(CA.caveat, '沉淀箭头「↓」在原文中未保留', 'COPPER_AMINE.caveat 记箭头丢失');
has(CA.caveat, '图 3-40', 'COPPER_AMINE.caveat 记图 3-40');

const OC = M.OTHER_COMPLEXES;
obj(OC, 'OTHER_COMPLEXES 是对象');
eq(keysOf(OC), '对象,实验3_4,硫氰化铁,鉴定用途,实验3_5,银氨,caveat', 'OTHER_COMPLEXES 键序列');
eq(OC.对象, '硫氰化铁与银氨配离子', 'OTHER_COMPLEXES.对象');
has(OC.实验3_4, '【实验 3-4】', 'OTHER_COMPLEXES.实验3_4 记标题');
has(OC.实验3_4, 'FeCl₃ 溶液', 'OTHER_COMPLEXES.实验3_4 记氯化铁');
has(OC.实验3_4, '硫氰化钾（KSCN）', 'OTHER_COMPLEXES.实验3_4 记硫氰化钾');
has(OC.硫氰化铁, '颜色跟血液极为相似', 'OTHER_COMPLEXES.硫氰化铁 记血红色');
has(OC.硫氰化铁, 'SCN⁻', 'OTHER_COMPLEXES.硫氰化铁 记 SCN⁻');
has(OC.硫氰化铁, 'Fe²⁺ 跟 SCN⁻ 不显红色', 'OTHER_COMPLEXES.硫氰化铁 记亚铁不显红');
has(OC.鉴定用途, '可鉴定溶液中存在 Fe³⁺', 'OTHER_COMPLEXES.鉴定用途 记鉴定铁三');
has(OC.鉴定用途, '电影特技和魔术表演', 'OTHER_COMPLEXES.鉴定用途 记特技魔术');
has(OC.实验3_5, '【实验 3-5】', 'OTHER_COMPLEXES.实验3_5 记标题');
has(OC.实验3_5, '0.1 mol/L AgNO₃ 溶液', 'OTHER_COMPLEXES.实验3_5 记硝酸银');
has(OC.实验3_5, '难溶于水的白色的 AgCl 沉淀', 'OTHER_COMPLEXES.实验3_5 记 AgCl 沉淀');
has(OC.银氨, '白色的 AgCl 沉淀消失', 'OTHER_COMPLEXES.银氨 记沉淀消失');
has(OC.银氨, '澄清的无色溶液', 'OTHER_COMPLEXES.银氨 记无色溶液');
has(OC.银氨, 'AgCl + 2NH₃ = [Ag(NH₃)₂]Cl', 'OTHER_COMPLEXES.银氨 记反应式');
has(OC.caveat, '图 3-42', 'OTHER_COMPLEXES.caveat 记图 3-42');
has(OC.caveat, '已复原为 SCN⁻', 'OTHER_COMPLEXES.caveat 记已复原');

const PO = M.PORPHYRIN;
obj(PO, 'PORPHYRIN 是对象');
eq(keysOf(PO), '对象,多样性,三个实例,结构示意,caveat', 'PORPHYRIN 键序列');
eq(PO.对象, '卟啉配合物', 'PORPHYRIN.对象');
has(PO.多样性, '已知的配合物种类繁多', 'PORPHYRIN.多样性 记种类繁多');
has(PO.多样性, '纷繁复杂的有机化合物配体', 'PORPHYRIN.多样性 记有机配体');
has(PO.三个实例, '叶绿素、血红素和维生素 B₁₂ 都是配合物', 'PORPHYRIN.三个实例 记三实例');
has(PO.三个实例, '卟啉的大环有机化合物', 'PORPHYRIN.三个实例 记卟啉');
has(PO.三个实例, '镁离子、亚铁离子和钴离子', 'PORPHYRIN.三个实例 记三种中心离子');
has(PO.结构示意, '图 3-43', 'PORPHYRIN.结构示意 记图 3-43');
has(PO.结构示意, 'R 为长链有机基团', 'PORPHYRIN.结构示意 记 R 基团');
has(PO.caveat, '只剩「R」等零散标注', 'PORPHYRIN.caveat 记残标注');

const SM = M.SUPRAMOLECULE;
obj(SM, 'SUPRAMOLECULE 是对象');
eq(keysOf(SM), '对象,英文,定义,说法分歧,形态,杯酚,冠醚,表3_6,诺奖,两特征,caveat', 'SUPRAMOLECULE 键序列');
eq(SM.对象, '超分子', 'SUPRAMOLECULE.对象');
eq(SM.英文, 'supramolecule。', 'SUPRAMOLECULE.英文');
has(SM.定义, '两种或两种以上的分子通过分子间相互作用形成的分子聚集体', 'SUPRAMOLECULE.定义 记分子聚集体');
has(SM.定义, '超分子定义中的分子是广义的，包括离子', 'SUPRAMOLECULE.定义 记广义含离子');
has(SM.说法分歧, '有人将其概括为非共价键', 'SUPRAMOLECULE.说法分歧 记非共价键');
has(SM.说法分歧, '有人则将其限于分子间作用力', 'SUPRAMOLECULE.说法分歧 记限于分子间作用力');
has(SM.形态, '有的是有限的，有的是无限伸展的', 'SUPRAMOLECULE.形态 记有限与无限');
has(SM.杯酚, '分离 C₆₀ 和 C₇₀', 'SUPRAMOLECULE.杯酚 记分离 C60 C70');
has(SM.杯酚, '空腔大小适配 C₆₀ 的「杯酚」', 'SUPRAMOLECULE.杯酚 记适配 C60');
has(SM.杯酚, '而不能装下 C₇₀', 'SUPRAMOLECULE.杯酚 记装不下 C70');
has(SM.杯酚, '加入甲苯溶剂', 'SUPRAMOLECULE.杯酚 记甲苯');
has(SM.杯酚, '氯仿溶解「杯酚」', 'SUPRAMOLECULE.杯酚 记氯仿');
has(SM.杯酚, '分子识别', 'SUPRAMOLECULE.杯酚 记分子识别');
has(SM.冠醚, '冠醚识别碱金属离子', 'SUPRAMOLECULE.冠醚 记识别碱金属');
has(SM.冠醚, '皇冠状的分子', 'SUPRAMOLECULE.冠醚 记皇冠状');
has(SM.冠醚, '不同大小的空穴适配不同大小的碱金属离子', 'SUPRAMOLECULE.冠醚 记空穴适配');
has(SM.表3_6, '12-冠-4 空腔直径 120~150 pm', 'SUPRAMOLECULE.表3_6 记 12-冠-4');
has(SM.表3_6, '18-冠-6 空腔直径 260~320 pm', 'SUPRAMOLECULE.表3_6 记 18-冠-6');
has(SM.表3_6, '21-冠-7 空腔直径 340~430 pm', 'SUPRAMOLECULE.表3_6 记 21-冠-7');
has(SM.表3_6, 'Cs⁺（334 pm）', 'SUPRAMOLECULE.表3_6 记 Cs⁺');
has(SM.诺奖, '1987 年诺贝尔化学奖', 'SUPRAMOLECULE.诺奖 记 1987 年');
has(SM.诺奖, '超分子化学也因此风靡全球', 'SUPRAMOLECULE.诺奖 记风靡全球');
has(SM.两特征, '分子识别', 'SUPRAMOLECULE.两特征 记分子识别');
has(SM.两特征, '另一重要特征是自组装', 'SUPRAMOLECULE.两特征 记自组装');
has(SM.两特征, '双分子膜', 'SUPRAMOLECULE.两特征 记双分子膜');
has(SM.caveat, '键能级不高', 'SUPRAMOLECULE.caveat 末尾原句');
has(SM.caveat, '行序在 OCR 中完全错乱', 'SUPRAMOLECULE.caveat 记行序错乱');
has(SM.caveat, '图 3-45', 'SUPRAMOLECULE.caveat 记图 3-45');

const EC = M.EXPERIMENT_COMPLEX;
obj(EC, 'EXPERIMENT_COMPLEX 是对象');
eq(keysOf(EC), '对象,实验目的,实验用品,实验原理,步骤一,步骤二,问题与讨论,caveat', 'EXPERIMENT_COMPLEX 键序列');
eq(EC.对象, '简单配合物的形成（实验活动）', 'EXPERIMENT_COMPLEX.对象');
has(EC.实验目的, '加深对配合物的认识', 'EXPERIMENT_COMPLEX.实验目的 记加深认识');
has(EC.实验目的, '了解配合物的形成', 'EXPERIMENT_COMPLEX.实验目的 记了解形成');
has(EC.实验用品, '试管、胶头滴管', 'EXPERIMENT_COMPLEX.实验用品 记仪器');
has(EC.实验用品, 'K₃[Fe(CN)₆]', 'EXPERIMENT_COMPLEX.实验用品 记铁氰化钾');
has(EC.实验原理, '中心原子或离子与一定数目的中性分子或阴离子', 'EXPERIMENT_COMPLEX.实验原理 记中心与配体');
has(EC.实验原理, '以配位键结合而形成的一类化合物', 'EXPERIMENT_COMPLEX.实验原理 记配位键');
has(EC.实验原理, '中心离子形成配合物后性质不同于原来的金属离子', 'EXPERIMENT_COMPLEX.实验原理 记性质不同');
has(EC.步骤一, '向盛有硫酸铜溶液的试管里加入氨水', 'EXPERIMENT_COMPLEX.步骤一 记加氨水');
has(EC.步骤一, '再加入乙醇', 'EXPERIMENT_COMPLEX.步骤一 记加乙醇');
has(EC.步骤一, '向盛有氯化钠溶液的试管里滴几滴硝酸银溶液', 'EXPERIMENT_COMPLEX.步骤一 记氯化钠加硝酸银');
has(EC.步骤二, '简单离子与配离子的区别', 'EXPERIMENT_COMPLEX.步骤二 记区别');
has(EC.步骤二, '滴加 2 滴氯化铁溶液', 'EXPERIMENT_COMPLEX.步骤二 记氯化铁');
has(EC.步骤二, '滴加 2 滴硫氰化钾溶液', 'EXPERIMENT_COMPLEX.步骤二 记硫氰化钾');
has(EC.问题与讨论, '[Fe(CN)₆]³⁻', 'EXPERIMENT_COMPLEX.问题与讨论 记配离子');
has(EC.问题与讨论, '配位数是多少', 'EXPERIMENT_COMPLEX.问题与讨论 记配位数');
has(EC.问题与讨论, '性质一样吗', 'EXPERIMENT_COMPLEX.问题与讨论 记设问');
has(EC.caveat, '现象记录栏与结论栏全部丢失', 'EXPERIMENT_COMPLEX.caveat 记记录栏丢失');
has(EC.caveat, '已按化学式复原', 'EXPERIMENT_COMPLEX.caveat 记复原');

const S4 = M.SECTION4_EXERCISES;
obj(S4, 'SECTION4_EXERCISES 是对象');
eq(keysOf(S4), '对象,items,caveat', 'SECTION4_EXERCISES 键序列');
eq(S4.对象, '第四节 练习与应用', 'SECTION4_EXERCISES.对象');
arr(S4.items, 'SECTION4_EXERCISES.items 是非空数组');
eq(S4.items.length, 9, 'SECTION4_EXERCISES.items 9 题');
has(S4.items[0], '不能作为配合物的配位体的是', '第四节第 1 题 记题干');
has(S4.items[0], 'NH₄⁺', '第四节第 1 题 记错误项');
for (let i = 0; i < S4.items.length; i++) str(S4.items[i], '第四节第 ' + (i + 1) + ' 题非空');
has(S4.caveat, '「₄⁺」上标在 OCR 中丢失', 'SECTION4_EXERCISES.caveat 记上标丢失');

/* ===== 5. 综合三常量 ===== */

const IT = M.INTEGRATION;
obj(IT, 'INTEGRATION 是对象');
eq(keysOf(IT), '对象,一晶体的类型,二晶体结构的测定,三四类晶体的结构特点,四配合物与超分子,caveat', 'INTEGRATION 键序列');
eq(IT.对象, '整理与提升（第三章）', 'INTEGRATION.对象');
has(IT.一晶体的类型, '一、晶体的类型', 'INTEGRATION.一晶体的类型 记小节名');
has(IT.一晶体的类型, '层级图', 'INTEGRATION.一晶体的类型 记层级图');
has(IT.一晶体的类型, '只剩标题', 'INTEGRATION.一晶体的类型 记只剩标题');
has(IT.二晶体结构的测定, '二、晶体结构的测定', 'INTEGRATION.二晶体结构的测定 记小节名');
has(IT.二晶体结构的测定, 'X 射线衍射实验', 'INTEGRATION.二晶体结构的测定 记 X 射线');
has(IT.二晶体结构的测定, '晶胞的类型和大小', 'INTEGRATION.二晶体结构的测定 记晶胞类型大小');
has(IT.二晶体结构的测定, '原子的种类和数目', 'INTEGRATION.二晶体结构的测定 记原子种类数目');
has(IT.二晶体结构的测定, '分子的空间结构', 'INTEGRATION.二晶体结构的测定 记空间结构');
has(IT.三四类晶体的结构特点, '三、四类晶体的结构特点', 'INTEGRATION.三四类晶体的结构特点 记小节名');
has(IT.三四类晶体的结构特点, '晶体类型', 'INTEGRATION.三四类晶体的结构特点 记第一列');
has(IT.三四类晶体的结构特点, '构成晶体的粒子', 'INTEGRATION.三四类晶体的结构特点 记第三列');
has(IT.三四类晶体的结构特点, '粒子间的相互作用或化学键类型', 'INTEGRATION.三四类晶体的结构特点 记第四列');
has(IT.四配合物与超分子, '四、配合物与超分子', 'INTEGRATION.四配合物与超分子 记小节名');
has(IT.四配合物与超分子, '配位键的特征是____', 'INTEGRATION.四配合物与超分子 记填空一');
has(IT.四配合物与超分子, '超分子的两个重要特征是____', 'INTEGRATION.四配合物与超分子 记填空二');
has(IT.caveat, '页码「整理与提升 101」残留', 'INTEGRATION.caveat 记页码残留');
has(IT.caveat, '表格四列标题与数据行全丢', 'INTEGRATION.caveat 记表格全丢');

const RE = M.REVIEW_EXERCISES;
obj(RE, 'REVIEW_EXERCISES 是对象');
eq(keysOf(RE), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
eq(RE.对象, '复习与提高（第三章）', 'REVIEW_EXERCISES.对象');
arr(RE.items, 'REVIEW_EXERCISES.items 是非空数组');
eq(RE.items.length, 15, 'REVIEW_EXERCISES.items 15 题');
has(RE.items[0], '在单质的晶体中，一定不存在', '复习第 1 题 记题干');
has(RE.items[0], '金属离子与自由电子间的作用', '复习第 1 题 记正确项');
for (let i = 0; i < RE.items.length; i++) str(RE.items[i], '复习第 ' + (i + 1) + ' 题非空');
has(RE.caveat, '第 12、13 题', 'REVIEW_EXERCISES.caveat 记第 12/13 题');
has(RE.caveat, 'YZ₄²⁻', 'REVIEW_EXERCISES.caveat 记 YZ₄²⁻');
has(RE.caveat, 'AB⁻', 'REVIEW_EXERCISES.caveat 记 AB⁻');
has(RE.caveat, '页码「复习与提高 103」残留', 'REVIEW_EXERCISES.caveat 记页码残留');

const TB = M.TEXT_BOUNDARY;
obj(TB, 'TEXT_BOUNDARY 是对象');
eq(keysOf(TB), '对象,行数,节结构,页眉残留,英文残留,图注缺失,上标丢失,表格错行,双栏交错,公式丢失,乱码,晶胞原子数公式,摩氏硬度十度,缺题干,空表,选项残缺,末尾残留,caveat', 'TEXT_BOUNDARY 键序列');
eq(TB.对象, '第三章 晶体结构与性质 教材文本 OCR 边界', 'TEXT_BOUNDARY.对象');
has(TB.行数, '901 行', 'TEXT_BOUNDARY.行数 记 901 行');
has(TB.行数, '名词索引', 'TEXT_BOUNDARY.行数 记名词索引');
has(TB.节结构, '五行', 'TEXT_BOUNDARY.节结构 记五行连排');
has(TB.节结构, '「第X节」编号前缀全部丢失', 'TEXT_BOUNDARY.节结构 记编号丢失');
has(TB.节结构, '第 16、214、428、639 行', 'TEXT_BOUNDARY.节结构 记起始行');
has(TB.页眉残留, '整理与提升 101', 'TEXT_BOUNDARY.页眉残留 记页码');
has(TB.页眉残留, '100 第三章', 'TEXT_BOUNDARY.页眉残留 记章页码');
has(TB.英文残留, 'crystal', 'TEXT_BOUNDARY.英文残留 记 crystal');
has(TB.英文残留, 'unit cell', 'TEXT_BOUNDARY.英文残留 记 unit cell');
has(TB.英文残留, 'supramolecule', 'TEXT_BOUNDARY.英文残留 记 supramolecule');
has(TB.图注缺失, '36 幅以上', 'TEXT_BOUNDARY.图注缺失 记 36 幅');
has(TB.图注缺失, '图 3-45', 'TEXT_BOUNDARY.图注缺失 记图 3-45');
has(TB.上标丢失, 'SiO44-', 'TEXT_BOUNDARY.上标丢失 记 SiO44-');
has(TB.上标丢失, 'K3[Fe(CN)6]', 'TEXT_BOUNDARY.上标丢失 记 K3[Fe(CN)6]');
has(TB.上标丢失, 'ns np', 'TEXT_BOUNDARY.上标丢失 记 ns np');
has(TB.表格错行, '五张数据表全部受损', 'TEXT_BOUNDARY.表格错行 记五张表');
has(TB.表格错行, '表 3-5', 'TEXT_BOUNDARY.表格错行 记表 3-5');
has(TB.表格错行, '只剩一个孤立数值 34.7', 'TEXT_BOUNDARY.表格错行 记 34.7');
has(TB.双栏交错, '科学·技术·社会栏目', 'TEXT_BOUNDARY.双栏交错 记科技社会');
has(TB.双栏交错, '原文顺序不可完全复原', 'TEXT_BOUNDARY.双栏交错 记不可复原');
has(TB.公式丢失, 'Cu²⁺ + 2NH₃·H₂O = Cu(OH)₂ + 2NH₄⁺', 'TEXT_BOUNDARY.公式丢失 记方程式一');
has(TB.公式丢失, 'AgCl + 2NH₃ = [Ag(NH₃)₂]Cl', 'TEXT_BOUNDARY.公式丢失 记方程式三');
has(TB.乱码, '2 Ὅ°', 'TEXT_BOUNDARY.乱码 记乱码字符');
has(TB.乱码, 'FF -FPFFF', 'TEXT_BOUNDARY.乱码 记结构式残片');
has(TB.晶胞原子数公式, '8×1/8 + 6×1/2 = 4', 'TEXT_BOUNDARY.晶胞原子数公式 记复原式');
has(TB.晶胞原子数公式, '两个分母在 OCR 中丢失', 'TEXT_BOUNDARY.晶胞原子数公式 记分母丢失');
has(TB.摩氏硬度十度, '滑石 1 至金刚石 10', 'TEXT_BOUNDARY.摩氏硬度十度 记名单范围');
has(TB.摩氏硬度十度, '按教材不可补', 'TEXT_BOUNDARY.摩氏硬度十度 记不可补');
has(TB.缺题干, '刚玉是否共价晶体', 'TEXT_BOUNDARY.缺题干 记刚玉');
has(TB.缺题干, 'A、C、D 三个选项内容全部丢失', 'TEXT_BOUNDARY.缺题干 记选项丢失');
has(TB.空表, '三、四类晶体的结构特点', 'TEXT_BOUNDARY.空表 记空表名');
has(TB.空表, '「一、晶体的类型」层级图完全丢失', 'TEXT_BOUNDARY.空表 记层级图丢失');
has(TB.选项残缺, '第 3、4、5 题', 'TEXT_BOUNDARY.选项残缺 记第 3/4/5 题');
has(TB.选项残缺, '已按原意归位为选项分隔', 'TEXT_BOUNDARY.选项残缺 记归位');
has(TB.末尾残留, '名词索引', 'TEXT_BOUNDARY.末尾残留 记名词索引');
has(TB.末尾残留, '前三条属第二章名词', 'TEXT_BOUNDARY.末尾残留 记混入第二章');
has(TB.caveat, '三类', 'TEXT_BOUNDARY.caveat 记三类损伤');
has(TB.caveat, '一律记「不可补」', 'TEXT_BOUNDARY.caveat 记不可补原则');
has(TB.caveat, '不凭记忆填写', 'TEXT_BOUNDARY.caveat 记不凭记忆');


/* ===== 6. stateOf / crystalOf / cellOf ===== */

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';

const STATE_CASES = [
  ['三态模型', '物质三态的旧模型'],
  ['固态', '物质三态的旧模型'],
  ['气态', '物质三态的旧模型'],
  ['晶态', '晶态'],
  ['非晶态', '非晶态'],
  ['塑晶态', '塑晶态'],
  ['液晶态', '液晶态'],
  ['热致液晶', '热致液晶'],
  ['溶致液晶', '溶致液晶'],
  ['等离子体', '等离子体'],
  ['离子液体', '离子液体'],
  ['液晶', '液晶'],
  ['聚集状态', '物质的聚集状态'],
];
for (const [q, o] of STATE_CASES) {
  const r = M.stateOf(q);
  obj(r, 'stateOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'stateOf(' + q + ') 键序列');
  eq(r.对象, o, 'stateOf(' + q + ').对象');
  str(r.依据, 'stateOf(' + q + ').依据');
  str(r.要点, 'stateOf(' + q + ').要点');
  str(r.注意, 'stateOf(' + q + ').注意');
}
has(M.stateOf('三态模型').依据, '物质通常有三种聚集状态', 'stateOf(三态模型).依据 记三态');
has(M.stateOf('三态模型').注意, '不是错误模型', 'stateOf(三态模型).注意 记不是错误模型');
has(M.stateOf('晶态').要点, '周期性有序', 'stateOf(晶态).要点 记周期性有序');
has(M.stateOf('非晶态').要点, '玻璃态或玻璃体', 'stateOf(非晶态).要点 记玻璃态');
has(M.stateOf('塑晶态').注意, '教材未展开', 'stateOf(塑晶态).注意 记未展开');
has(M.stateOf('液晶态').要点, '各向异性', 'stateOf(液晶态).要点 记各向异性');
has(M.stateOf('热致液晶').注意, '既有取向序，没有位置序', 'stateOf(热致液晶).注意 记取向序位置序');
has(M.stateOf('溶致液晶').要点, '胶束', 'stateOf(溶致液晶).要点 记胶束');
has(M.stateOf('溶致液晶').注意, '不是靠改变温度得到', 'stateOf(溶致液晶).注意 记不是靠温度');
has(M.stateOf('等离子体').依据, '整体上呈电中性', 'stateOf(等离子体).依据 记电中性');
has(M.stateOf('等离子体').注意, '极光和雷电', 'stateOf(等离子体).注意 记极光雷电');
has(M.stateOf('离子液体').依据, '熔点不高的仅由离子组成的液体', 'stateOf(离子液体).依据 记定义');
has(M.stateOf('离子液体').注意, '全都是带电荷的离子', 'stateOf(离子液体).注意 记带电离子');
has(M.stateOf('液晶').依据, '莱尼采尔', 'stateOf(液晶).依据 记莱尼采尔');
has(M.stateOf('液晶').依据, '莱曼', 'stateOf(液晶).依据 记莱曼');
has(M.stateOf('聚集状态').注意, '塑晶态、液晶态', 'stateOf(聚集状态).注意 记塑晶态液晶态');
const stE = M.stateOf('量子色动力学胶子禁闭');
ok(stE !== null, 'stateOf 未命中返回非 null');
eq(stE === null ? undefined : keysOf(stE), Q4E, 'stateOf 未命中 5 键');
eq(stE === null ? undefined : stE.对象, null, 'stateOf 未命中 对象 为 null');
has(stE === null ? '' : stE.说明, '未匹配到聚集状态对象', 'stateOf 未命中 说明文字');
ok(M.stateOf('') === null, 'stateOf 空白串返回 null');
ok(M.stateOf(null) === null, 'stateOf null 返回 null');
ok(M.stateOf(undefined) === null, 'stateOf undefined 返回 null');
ok(M.stateOf('   ') === null, 'stateOf 纯空白返回 null');

const CRY_CASES = [
  ['晶体', '晶体'],
  ['非晶体', '非晶体'],
  ['玻璃', '玻璃体'],
  ['玻璃态', '玻璃体'],
  ['无定形体', '无定形体'],
  ['自范性', '自范性'],
  ['各向异性', '各向异性'],
  ['石蜡', '石蜡实验'],
  ['最可靠', '区分晶体与非晶体最可靠的科学方法'],
  ['熔点', '晶体与非晶体的熔点差异'],
  ['水晶球', '水晶球'],
  ['碘', '实验 3-1 制取晶体'],
  ['三条途径', '得到晶体的三条途径'],
  ['粉末', '粉末状晶体'],
  ['单晶', '制备大晶体'],
  ['准晶', '准晶'],
];
for (const [q, o] of CRY_CASES) {
  const r = M.crystalOf(q);
  obj(r, 'crystalOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'crystalOf(' + q + ') 键序列');
  eq(r.对象, o, 'crystalOf(' + q + ').对象');
  str(r.依据, 'crystalOf(' + q + ').依据');
  str(r.要点, 'crystalOf(' + q + ').要点');
  str(r.注意, 'crystalOf(' + q + ').注意');
}
has(M.crystalOf('晶体').依据, '周期性有序', 'crystalOf(晶体).依据 记周期性有序');
has(M.crystalOf('非晶体').注意, '没有固定熔点', 'crystalOf(非晶体).注意 记无固定熔点');
has(M.crystalOf('玻璃').依据, '玻璃是非晶体', 'crystalOf(玻璃).依据 记非晶体');
has(M.crystalOf('无定形体').依据, '炭黑', 'crystalOf(无定形体).依据 记炭黑');
has(M.crystalOf('自范性').要点, '速率适当', 'crystalOf(自范性).要点 记速率适当');
has(M.crystalOf('各向异性').要点, '导热性、光学性质', 'crystalOf(各向异性).要点 记三类性质');
has(M.crystalOf('石蜡').要点, '快慢不同', 'crystalOf(石蜡).要点 记快慢不同');
has(M.crystalOf('最可靠').依据, 'X 射线衍射实验', 'crystalOf(最可靠).依据 记 X 射线');
has(M.crystalOf('最可靠').注意, '不是最可靠的判据', 'crystalOf(最可靠).注意 记辅助判据');
has(M.crystalOf('熔点').注意, '逐渐软化', 'crystalOf(熔点).注意 记逐渐软化');
has(M.crystalOf('水晶球').要点, '先凝固的外层是玛瑙', 'crystalOf(水晶球).要点 记外层玛瑙');
has(M.crystalOf('三条途径').依据, '凝华', 'crystalOf(三条途径).依据 记凝华');
has(M.crystalOf('粉末').注意, '误解的反证', 'crystalOf(粉末).注意 记反证');
has(M.crystalOf('单晶').要点, '拉单晶', 'crystalOf(单晶).要点 记拉单晶');
has(M.crystalOf('单晶').要点, 'KH₂PO₄', 'crystalOf(单晶).要点 记 KDP');
has(M.crystalOf('单晶').要点, 'CVD', 'crystalOf(单晶).要点 记 CVD');
has(M.crystalOf('准晶').依据, '谢赫特曼', 'crystalOf(准晶).依据 记谢赫特曼');
has(M.crystalOf('准晶').注意, '小论文', 'crystalOf(准晶).注意 记小论文');
const crE = M.crystalOf('量子色动力学胶子禁闭');
ok(crE !== null, 'crystalOf 未命中返回非 null');
eq(crE === null ? undefined : keysOf(crE), Q4E, 'crystalOf 未命中 5 键');
eq(crE === null ? undefined : crE.对象, null, 'crystalOf 未命中 对象 为 null');
has(crE === null ? '' : crE.说明, '未匹配到晶体常识对象', 'crystalOf 未命中 说明文字');
ok(M.crystalOf('') === null, 'crystalOf 空白串返回 null');
ok(M.crystalOf(null) === null, 'crystalOf null 返回 null');
ok(M.crystalOf(undefined) === null, 'crystalOf undefined 返回 null');
ok(M.crystalOf('   ') === null, 'crystalOf 纯空白返回 null');

const CELL_CASES = [
  ['晶胞', '晶胞'],
  ['无隙并置', '无隙并置'],
  ['平行六面体', '平行六面体'],
  ['最小平行六面体', '最小平行六面体'],
  ['顶角', '顶角分摊'],
  ['顶点', '顶角分摊'],
  ['棱', '棱分摊'],
  ['面', '面分摊'],
  ['面心', '面分摊'],
  ['原子数', '晶胞中平均含有的原子数'],
  ['铜晶胞', '铜晶胞'],
  ['NaCl晶胞', 'NaCl 晶胞'],
];
for (const [q, o] of CELL_CASES) {
  const r = M.cellOf(q);
  obj(r, 'cellOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'cellOf(' + q + ') 键序列');
  eq(r.对象, o, 'cellOf(' + q + ').对象');
  str(r.依据, 'cellOf(' + q + ').依据');
  str(r.要点, 'cellOf(' + q + ').要点');
  str(r.注意, 'cellOf(' + q + ').注意');
}
has(M.cellOf('晶胞').注意, '8 个顶角相同', 'cellOf(晶胞).注意 记顶角相同');
has(M.cellOf('无隙并置').要点, '没有任何间隙', 'cellOf(无隙并置).要点 记无隙');
has(M.cellOf('顶角').依据, '1/8', 'cellOf(顶角).依据 记 1/8');
has(M.cellOf('棱').依据, '1/4', 'cellOf(棱).依据 记 1/4');
has(M.cellOf('面').依据, '1/2', 'cellOf(面).依据 记 1/2');
has(M.cellOf('原子数').要点, '8×1/8 + 6×1/2 = 4', 'cellOf(原子数).要点 记分摊算式');
has(M.cellOf('铜晶胞').要点, '14 个原子', 'cellOf(铜晶胞).要点 记 14 个原子');
has(M.cellOf('NaCl晶胞').注意, '思考与讨论', 'cellOf(NaCl晶胞).注意 记思考与讨论');
const ceE = M.cellOf('量子色动力学胶子禁闭');
ok(ceE !== null, 'cellOf 未命中返回非 null');
eq(ceE === null ? undefined : keysOf(ceE), Q4E, 'cellOf 未命中 5 键');
eq(ceE === null ? undefined : ceE.对象, null, 'cellOf 未命中 对象 为 null');
has(ceE === null ? '' : ceE.说明, '未匹配到晶胞对象', 'cellOf 未命中 说明文字');
ok(M.cellOf('') === null, 'cellOf 空白串返回 null');
ok(M.cellOf(null) === null, 'cellOf null 返回 null');
ok(M.cellOf(undefined) === null, 'cellOf undefined 返回 null');
ok(M.cellOf('   ') === null, 'cellOf 纯空白返回 null');


/* ===== 7. typeOf / detectOf / complexOf / supraOf ===== */

const TYPE_CASES = [
  ['分子晶体', '分子晶体'],
  ['共价晶体', '共价晶体'],
  ['原子晶体', '共价晶体'],
  ['金属晶体', '金属晶体'],
  ['离子晶体', '离子晶体'],
  ['过渡晶体', '过渡晶体'],
  ['混合型晶体', '混合型晶体'],
  ['石墨', '石墨'],
  ['硅酸盐', '硅酸盐'],
  ['纳米晶体', '纳米晶体'],
  ['明矾', '明矾晶体'],
  ['晶体类型', '晶体的类型'],
];
for (const [q, o] of TYPE_CASES) {
  const r = M.typeOf(q);
  obj(r, 'typeOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'typeOf(' + q + ') 键序列');
  eq(r.对象, o, 'typeOf(' + q + ').对象');
  str(r.依据, 'typeOf(' + q + ').依据');
  str(r.要点, 'typeOf(' + q + ').要点');
  str(r.注意, 'typeOf(' + q + ').注意');
}
has(M.typeOf('分子晶体').依据, '只含分子的晶体', 'typeOf(分子晶体).依据 记只含分子');
has(M.typeOf('共价晶体').要点, '154 pm', 'typeOf(共价晶体).要点 记键长');
has(M.typeOf('金属晶体').注意, '巨分子', 'typeOf(金属晶体).注意 记巨分子');
has(M.typeOf('离子晶体').要点, '难于压缩', 'typeOf(离子晶体).要点 记难于压缩');
has(M.typeOf('过渡晶体').注意, 'Na₂O', 'typeOf(过渡晶体).注意 记 Na₂O');
has(M.typeOf('过渡晶体').注意, 'Al₂O₃、SiO₂', 'typeOf(过渡晶体).注意 记 Al2O3 SiO2');
has(M.typeOf('混合型晶体').要点, '层间靠范德华力维系', 'typeOf(混合型晶体).要点 记层间范德华力');
has(M.typeOf('石墨').依据, 'sp² 杂化', 'typeOf(石墨).依据 记 sp²');
has(M.typeOf('石墨').要点, '142 pm', 'typeOf(石墨).要点 记 142');
has(M.typeOf('石墨').要点, '335 pm', 'typeOf(石墨).要点 记 335');
has(M.typeOf('石墨').注意, '只能沿平面方向导电', 'typeOf(石墨).注意 记沿平面导电');
has(M.typeOf('硅酸盐').依据, '地壳岩石的主要成分', 'typeOf(硅酸盐).依据 记主要成分');
has(M.typeOf('硅酸盐').注意, '硅铝酸盐', 'typeOf(硅酸盐).注意 记硅铝酸盐');
has(M.typeOf('纳米晶体').注意, '200 nm', 'typeOf(纳米晶体).注意 记 200 nm');
has(M.typeOf('明矾').依据, 'KAl(SO₄)₂·12H₂O', 'typeOf(明矾).依据 记明矾化学式');
has(M.typeOf('明矾').注意, 'KCr(SO₄)₂·12H₂O', 'typeOf(明矾).注意 记铬钾矾');
has(M.typeOf('晶体类型').注意, '四类晶体仍然是考察晶体化学结构的基础', 'typeOf(晶体类型).注意 记四类是基础');
const tyE = M.typeOf('量子色动力学胶子禁闭');
ok(tyE !== null, 'typeOf 未命中返回非 null');
eq(tyE === null ? undefined : keysOf(tyE), Q4E, 'typeOf 未命中 5 键');
eq(tyE === null ? undefined : tyE.对象, null, 'typeOf 未命中 对象 为 null');
has(tyE === null ? '' : tyE.说明, '未匹配到晶体类型', 'typeOf 未命中 说明文字');
ok(M.typeOf('') === null, 'typeOf 空白串返回 null');
ok(M.typeOf(null) === null, 'typeOf null 返回 null');
ok(M.typeOf(undefined) === null, 'typeOf undefined 返回 null');
ok(M.typeOf('   ') === null, 'typeOf 纯空白返回 null');

const DET_CASES = [
  ['X射线衍射', 'X 射线衍射仪'],
  ['衍射仪', 'X 射线衍射仪'],
  ['衍射图', 'X 射线衍射图'],
  ['衍射峰', 'X 射线衍射图'],
  ['能获得什么', 'X 射线衍射能获得的信息'],
  ['乙酸', '乙酸晶体结构测定'],
  ['晶体结构的测定', '晶体结构的测定'],
];
for (const [q, o] of DET_CASES) {
  const r = M.detectOf(q);
  obj(r, 'detectOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'detectOf(' + q + ') 键序列');
  eq(r.对象, o, 'detectOf(' + q + ').对象');
  str(r.依据, 'detectOf(' + q + ').依据');
  str(r.要点, 'detectOf(' + q + ').要点');
  str(r.注意, 'detectOf(' + q + ').注意');
}
has(M.detectOf('X射线衍射').要点, '分立的斑点', 'detectOf(X射线衍射).要点 记斑点');
has(M.detectOf('X射线衍射').要点, '明锐的衍射峰', 'detectOf(X射线衍射).要点 记衍射峰');
has(M.detectOf('衍射图').注意, '石英玻璃和水晶', 'detectOf(衍射图).注意 记石英玻璃水晶');
has(M.detectOf('能获得什么').依据, '晶胞的类型和大小', 'detectOf(能获得什么).依据 记晶胞类型大小');
has(M.detectOf('乙酸').依据, '4 个乙酸分子', 'detectOf(乙酸).依据 记 4 个分子');
has(M.detectOf('乙酸').要点, '键长和键角', 'detectOf(乙酸).要点 记键长键角');
has(M.detectOf('晶体结构的测定').注意, '分子的空间结构', 'detectOf(晶体结构的测定).注意 记空间结构');
const deE = M.detectOf('量子色动力学胶子禁闭');
ok(deE !== null, 'detectOf 未命中返回非 null');
eq(deE === null ? undefined : keysOf(deE), Q4E, 'detectOf 未命中 5 键');
eq(deE === null ? undefined : deE.对象, null, 'detectOf 未命中 对象 为 null');
has(deE === null ? '' : deE.说明, '未匹配到测定与判定对象', 'detectOf 未命中 说明文字');
ok(M.detectOf('') === null, 'detectOf 空白串返回 null');
ok(M.detectOf(null) === null, 'detectOf null 返回 null');
ok(M.detectOf(undefined) === null, 'detectOf undefined 返回 null');
ok(M.detectOf('   ') === null, 'detectOf 纯空白返回 null');

const CPX_CASES = [
  ['配合物', '配合物'],
  ['配位化合物', '配合物'],
  ['配离子', '配离子'],
  ['配位键', '配位键'],
  ['中心离子', '中心离子（中心原子）'],
  ['中心原子', '中心离子（中心原子）'],
  ['配体', '配体'],
  ['配位体', '配体'],
  ['配位数', '配位数'],
  ['四水合铜离子', '四水合铜离子'],
  ['水合铜离子', '四水合铜离子'],
  ['铜氨', '[Cu(NH₃)₄]²⁺'],
  ['硫氰化铁', '硫氰化铁配离子'],
  ['银氨', '[Ag(NH₃)₂]⁺'],
  ['血红素', '血红素'],
  ['叶绿素', '叶绿素'],
  ['维生素B12', '维生素 B₁₂'],
  ['卟啉', '卟啉'],
];
for (const [q, o] of CPX_CASES) {
  const r = M.complexOf(q);
  obj(r, 'complexOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'complexOf(' + q + ') 键序列');
  eq(r.对象, o, 'complexOf(' + q + ').对象');
  str(r.依据, 'complexOf(' + q + ').依据');
  str(r.要点, 'complexOf(' + q + ').要点');
  str(r.注意, 'complexOf(' + q + ').注意');
}
has(M.complexOf('配合物').要点, '超过数百万种', 'complexOf(配合物).要点 记数百万种');
has(M.complexOf('配离子').注意, '配位数是 6', 'complexOf(配离子).注意 记配位数 6');
has(M.complexOf('配位键').依据, '电子对给予—接受', 'complexOf(配位键).依据 记给予接受');
has(M.complexOf('中心离子').注意, '具有新的化学特性', 'complexOf(中心离子).注意 记新特性');
has(M.complexOf('配体').注意, '配位原子', 'complexOf(配体).注意 记配位原子');
has(M.complexOf('配位数').要点, '配位数是 4', 'complexOf(配位数).要点 记 4');
has(M.complexOf('四水合铜离子').依据, '[Cu(H₂O)₄]²⁺', 'complexOf(四水合铜离子).依据 记化学式');
has(M.complexOf('铜氨').注意, '[Cu(NH₃)₄]SO₄·H₂O', 'complexOf(铜氨).注意 记晶体化学式');
has(M.complexOf('硫氰化铁').要点, 'Fe²⁺ 跟 SCN⁻ 不显红色', 'complexOf(硫氰化铁).要点 记亚铁不显红');
has(M.complexOf('银氨').要点, 'AgCl + 2NH₃ = [Ag(NH₃)₂]Cl', 'complexOf(银氨).要点 记反应式');
has(M.complexOf('血红素').注意, '亚铁离子', 'complexOf(血红素).注意 记亚铁');
has(M.complexOf('叶绿素').注意, '维生素 B₁₂', 'complexOf(叶绿素).注意 记并列');
has(M.complexOf('卟啉').注意, '镁离子、亚铁离子和钴离子', 'complexOf(卟啉).注意 记三种中心离子');
const cpE = M.complexOf('量子色动力学胶子禁闭');
ok(cpE !== null, 'complexOf 未命中返回非 null');
eq(cpE === null ? undefined : keysOf(cpE), Q4E, 'complexOf 未命中 5 键');
eq(cpE === null ? undefined : cpE.对象, null, 'complexOf 未命中 对象 为 null');
has(cpE === null ? '' : cpE.说明, '未匹配到配合物对象', 'complexOf 未命中 说明文字');
ok(M.complexOf('') === null, 'complexOf 空白串返回 null');
ok(M.complexOf(null) === null, 'complexOf null 返回 null');
ok(M.complexOf(undefined) === null, 'complexOf undefined 返回 null');
ok(M.complexOf('   ') === null, 'complexOf 纯空白返回 null');

const SUP_CASES = [
  ['超分子', '超分子'],
  ['分子识别', '分子识别'],
  ['自组装', '自组装'],
  ['杯酚', '杯酚分离 C₆₀ 和 C₇₀'],
  ['C60', '杯酚分离 C₆₀ 和 C₇₀'],
  ['C70', '杯酚分离 C₆₀ 和 C₇₀'],
  ['冠醚', '冠醚'],
  ['双分子膜', '双分子膜'],
];
for (const [q, o] of SUP_CASES) {
  const r = M.supraOf(q);
  obj(r, 'supraOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'supraOf(' + q + ') 键序列');
  eq(r.对象, o, 'supraOf(' + q + ').对象');
  str(r.依据, 'supraOf(' + q + ').依据');
  str(r.要点, 'supraOf(' + q + ').要点');
  str(r.注意, 'supraOf(' + q + ').注意');
}
has(M.supraOf('超分子').依据, '分子聚集体', 'supraOf(超分子).依据 记分子聚集体');
has(M.supraOf('超分子').要点, '包括离子', 'supraOf(超分子).要点 记广义含离子');
has(M.supraOf('分子识别').要点, 'C₆₀', 'supraOf(分子识别).要点 记 C60');
has(M.supraOf('自组装').要点, '双分子膜', 'supraOf(自组装).要点 记双分子膜');
has(M.supraOf('杯酚').要点, '甲苯', 'supraOf(杯酚).要点 记甲苯');
has(M.supraOf('杯酚').要点, '氯仿', 'supraOf(杯酚).要点 记氯仿');
has(M.supraOf('冠醚').要点, '18-冠-6 空腔 260~320 pm', 'supraOf(冠醚).要点 记 18-冠-6');
has(M.supraOf('冠醚').注意, '1987 年诺贝尔化学奖', 'supraOf(冠醚).注意 记 1987');
has(M.supraOf('双分子膜').注意, '无限伸展的超分子聚集体', 'supraOf(双分子膜).注意 记无限伸展');
const spE = M.supraOf('量子色动力学胶子禁闭');
ok(spE !== null, 'supraOf 未命中返回非 null');
eq(spE === null ? undefined : keysOf(spE), Q4E, 'supraOf 未命中 5 键');
eq(spE === null ? undefined : spE.对象, null, 'supraOf 未命中 对象 为 null');
has(spE === null ? '' : spE.说明, '未匹配到超分子对象', 'supraOf 未命中 说明文字');
ok(M.supraOf('') === null, 'supraOf 空白串返回 null');
ok(M.supraOf(null) === null, 'supraOf null 返回 null');
ok(M.supraOf(undefined) === null, 'supraOf undefined 返回 null');
ok(M.supraOf('   ') === null, 'supraOf 纯空白返回 null');


/* ===== 8. calcOf / termOf / numberOf / layerOf ===== */

const CAK = '对象,依据,步骤,注意';
const CAE = '对象,依据,步骤,注意,说明';

const CALC_CASES = [
  ['晶胞原子数', '晶胞平均含有的原子数'],
  ['配位数', '配位数'],
  ['离子键百分数', '化学键中离子键成分的百分数'],
  ['密度', '晶体密度的推算'],
  ['产气量', '天然气水合物的产气量'],
  ['计算', '本章的计算类型'],
];
for (const [q, o] of CALC_CASES) {
  const r = M.calcOf(q);
  obj(r, 'calcOf(' + q + ') 返回对象');
  eq(keysOf(r), CAK, 'calcOf(' + q + ') 键序列');
  eq(r.对象, o, 'calcOf(' + q + ').对象');
  str(r.依据, 'calcOf(' + q + ').依据');
  str(r.步骤, 'calcOf(' + q + ').步骤');
  str(r.注意, 'calcOf(' + q + ').注意');
}
has(M.calcOf('晶胞原子数').依据, '顶角 1/8', 'calcOf(晶胞原子数).依据 记顶角 1/8');
has(M.calcOf('晶胞原子数').注意, '8×1/8 + 6×1/2 = 4', 'calcOf(晶胞原子数).注意 记铜晶胞算式');
has(M.calcOf('配位数').注意, '12 个紧邻分子', 'calcOf(配位数).注意 记 12 个紧邻');
has(M.calcOf('配位数').注意, '只有 4 个', 'calcOf(配位数).注意 记冰 4 个');
has(M.calcOf('离子键百分数').注意, 'OCR 中丢失', 'calcOf(离子键百分数).注意 记 OCR 丢失');
has(M.calcOf('密度').依据, 'ρ = 晶胞内粒子的总质量 ÷ 晶胞体积', 'calcOf(密度).依据 记密度式');
has(M.calcOf('产气量').依据, '164 m³', 'calcOf(产气量).依据 记 164');
has(M.calcOf('产气量').步骤, '1∶5.75', 'calcOf(产气量).步骤 记 1 比 5.75');
has(M.calcOf('计算').依据, '晶体密度与产气量', 'calcOf(计算).依据 记四类计算');
has(M.calcOf('计算').注意, '不凭记忆补数', 'calcOf(计算).注意 记不凭记忆');
const caE = M.calcOf('量子色动力学胶子禁闭');
ok(caE !== null, 'calcOf 未命中返回非 null');
eq(caE === null ? undefined : keysOf(caE), CAE, 'calcOf 未命中 5 键');
eq(caE === null ? undefined : caE.对象, null, 'calcOf 未命中 对象 为 null');
has(caE === null ? '' : caE.说明, '未匹配到计算类型', 'calcOf 未命中 说明文字');
ok(M.calcOf('') === null, 'calcOf 空白串返回 null');
ok(M.calcOf(null) === null, 'calcOf null 返回 null');
ok(M.calcOf(undefined) === null, 'calcOf undefined 返回 null');
ok(M.calcOf('   ') === null, 'calcOf 纯空白返回 null');

const TK = '术语,定义,要点,注意';
const TE = '术语,定义,要点,注意,说明';

const TERM_CASES = [
  ['等离子体', '等离子体'],
  ['离子液体', '离子液体'],
  ['液晶', '液晶'],
  ['非晶体', '非晶体'],
  ['自范性', '自范性'],
  ['各向异性', '各向异性'],
  ['晶胞', '晶胞'],
  ['过渡晶体', '过渡晶体'],
  ['混合型晶体', '混合型晶体'],
  ['分子晶体', '分子晶体'],
  ['共价晶体', '共价晶体'],
  ['金属晶体', '金属晶体'],
  ['离子晶体', '离子晶体'],
  ['金属键', '金属键'],
  ['电子气理论', '电子气理论'],
  ['配位键', '配位键'],
  ['配合物', '配合物'],
  ['超分子', '超分子'],
  ['分子识别', '分子识别'],
  ['自组装', '自组装'],
  ['晶体', '晶体'],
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
has(M.termOf('等离子体').定义, '整体上呈电中性', 'termOf(等离子体).定义 记电中性');
has(M.termOf('离子液体').定义, '熔点不高的仅由离子组成', 'termOf(离子液体).定义 记熔点不高');
has(M.termOf('液晶').注意, '莱曼取名液晶', 'termOf(液晶).注意 记莱曼取名');
has(M.termOf('非晶体').定义, '相对无序', 'termOf(非晶体).定义 记相对无序');
has(M.termOf('自范性').定义, '多面体外形', 'termOf(自范性).定义 记多面体外形');
has(M.termOf('各向异性').定义, '不同方向', 'termOf(各向异性).定义 记不同方向');
has(M.termOf('晶胞').定义, '描述晶体结构的基本单元', 'termOf(晶胞).定义 记基本单元');
has(M.termOf('过渡晶体').定义, '介于四类典型晶体之间', 'termOf(过渡晶体).定义 记介于四类');
has(M.termOf('混合型晶体').定义, '兼有两类以上', 'termOf(混合型晶体).定义 记兼有两类以上');
has(M.termOf('分子晶体').定义, '只含分子的晶体', 'termOf(分子晶体).定义 记只含分子');
has(M.termOf('共价晶体').定义, '三维骨架结构', 'termOf(共价晶体).定义 记三维骨架');
has(M.termOf('金属晶体').定义, '除汞外', 'termOf(金属晶体).定义 记除汞外');
has(M.termOf('离子晶体').定义, '阳离子和阴离子相互作用', 'termOf(离子晶体).定义 记阴阳离子');
has(M.termOf('金属键').要点, '电子气', 'termOf(金属键).要点 记电子气');
has(M.termOf('金属键').注意, '钨熔点最高', 'termOf(金属键).注意 记钨熔点最高');
has(M.termOf('金属键').注意, '铬硬度最大', 'termOf(金属键).注意 记铬硬度最大');
has(M.termOf('电子气理论').注意, '能带理论', 'termOf(电子气理论).注意 记能带理论');
has(M.termOf('配位键').定义, '电子对给予—接受', 'termOf(配位键).定义 记给予接受');
has(M.termOf('配合物').定义, '金属离子或原子（中心离子或原子）', 'termOf(配合物).定义 记中心离子');
has(M.termOf('超分子').注意, '分子识别和自组装', 'termOf(超分子).注意 记两特征');
has(M.termOf('分子识别').要点, 'C₆₀', 'termOf(分子识别).要点 记 C60');
has(M.termOf('自组装').要点, '双分子膜', 'termOf(自组装).要点 记双分子膜');
has(M.termOf('晶体').注意, 'X 射线衍射实验', 'termOf(晶体).注意 记 X 射线');
const teE = M.termOf('量子色动力学胶子禁闭');
ok(teE !== null, 'termOf 未命中返回非 null');
eq(teE === null ? undefined : keysOf(teE), TE, 'termOf 未命中 5 键');
eq(teE === null ? undefined : teE.术语, null, 'termOf 未命中 术语 为 null');
has(teE === null ? '' : teE.说明, '未匹配到术语', 'termOf 未命中 说明文字');
ok(M.termOf('') === null, 'termOf 空白串返回 null');
ok(M.termOf(null) === null, 'termOf null 返回 null');
ok(M.termOf(undefined) === null, 'termOf undefined 返回 null');
ok(M.termOf('   ') === null, 'termOf 纯空白返回 null');

const NMK = '对象,数值,含义,注意';
const NME = '对象,数值,含义,注意,说明';

const NUM_CASES = [
  ['109°28', '金刚石中 C—C—C 的夹角', '109°28′'],
  ['154', '金刚石中 C—C 键的键长', '154 pm'],
  ['347.7', '金刚石中 C—C 键的键能', '347.7 kJ/mol'],
  ['3500', '金刚石的熔点', '> 3 500 ℃'],
  ['1713', 'SiO₂ 的熔点', '1 713 ℃'],
  ['3410', '钨的熔点', '3 410 ℃'],
  ['801', 'NaCl 的熔点', '801 ℃'],
  ['1413', 'NaCl 的沸点', '1 413 ℃'],
  ['645', 'CsCl 的熔点', '645 ℃'],
  ['1290', 'CsCl 的沸点', '1 290 ℃'],
  ['2613', 'CaO 的熔点', '2 613 ℃'],
  ['170', 'NH₄NO₃ 的熔点', '170 ℃'],
  ['109℃', 'Ca(H₂PO₄)₂ 的熔点', '109 ℃'],
  ['12℃', 'C₂H₅NH₃NO₃ 的熔点', '12 ℃'],
  ['158', 'C₂H₅NH₃NO₃ 比 NH₄NO₃ 熔点降低的度数', '158 ℃'],
  ['142', '石墨层内碳原子的核间距', '142 pm'],
  ['335', '石墨层间距离', '335 pm'],
  ['200nm', '纯物质晶体熔点发生变化的颗粒尺寸阈值', '小于 200 nm（或者 250 nm）'],
  ['34.7', '表 3-5 中金属铅晶粒大小与熔点的唯一残留数值', '34.7'],
  ['164', '1 m³ 甲烷水合物固体释放的甲烷体积', '164 m³（标准状况）'],
  ['5.75', '甲烷水合物中 CH₄ 与 H₂O 的物质的量比', '1∶5.75'],
  ['0.92', '海底天然气水合物的密度', '0.92~0.93 g/cm³'],
  ['70%', '甲烷分子占据笼穴的比例', '70%~90%'],
  ['9.9亿', '天然金刚石的年龄', '至少已有 9.9 亿岁，其中许多甚至已达 32 亿岁'],
  ['100~200', '天然金刚石形成的地幔深度', '100~200 km'],
  ['900~1300', '天然金刚石形成的地幔温度', '900~1 300 ℃'],
  ['4.5×10', '天然金刚石形成的地幔压力', '4.5×10⁹~6.0×10⁹ Pa'],
  ['5g', '每 1 000 kg 金伯利岩中的金刚石含量', '5 g'],
  ['80%', '金伯利岩中只能用于工业的金刚石占比', '80%'],
  ['120~150', '12-冠-4 的空腔直径', '120~150 pm'],
  ['170~220', '15-冠-5 的空腔直径', '170~220 pm'],
  ['260~320', '18-冠-6 的空腔直径', '260~320 pm'],
  ['340~430', '21-冠-7 的空腔直径', '340~430 pm'],
  ['152', 'Li⁺ 的直径', '152 pm'],
  ['204', 'Na⁺ 的直径', '204 pm'],
  ['276', 'K⁺ 的直径', '276 pm'],
  ['304', 'Rb⁺ 的直径', '304 pm'],
  ['334', 'Cs⁺ 的直径', '334 pm'],
  ['1987', '超分子化学获诺贝尔化学奖的年份', '1987 年'],
  ['1914', '发现引入有机基团可降低离子化合物熔点的年份', '1914 年'],
  ['2017', '我国南海神狐海域天然气水合物试采的日期', '2017 年 5 月 18 日'],
  ['2011', '谢赫特曼获诺贝尔化学奖的年份', '2011 年'],
  ['112.8', '硫粉小晶体的熔点', '112.8 ℃'],
  ['1888', '液晶发现的年份', '1888 年发现、1889 年命名'],
  ['36幅', '本章插图数量', '图 3-1 至图 3-45，共 45 个图号'],
];
for (const [q, o, v] of NUM_CASES) {
  const r = M.numberOf(q);
  obj(r, 'numberOf(' + q + ') 返回对象');
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.对象, o, 'numberOf(' + q + ').对象');
  eq(r.数值, v, 'numberOf(' + q + ').数值');
  str(r.含义, 'numberOf(' + q + ').含义');
  str(r.注意, 'numberOf(' + q + ').注意');
}
has(M.numberOf('109°28').含义, 'sp³ 杂化轨道', 'numberOf(109°28).含义 记 sp³');
has(M.numberOf('3500').含义, '高硬度、高熔点', 'numberOf(3500).含义 记高硬度高熔点');
has(M.numberOf('801').含义, '1 413 ℃', 'numberOf(801).含义 记沸点');
has(M.numberOf('2613').含义, '有的很高', 'numberOf(2613).含义 记熔点很高');
has(M.numberOf('12℃').含义, '引入有机基团可降低离子化合物的熔点', 'numberOf(12℃).含义 记降低熔点');
has(M.numberOf('335').含义, '范德华力', 'numberOf(335).含义 记范德华力');
has(M.numberOf('34.7').含义, 'r/nm', 'numberOf(34.7).含义 记表头');
has(M.numberOf('164').含义, '从海底提升到海平面', 'numberOf(164).含义 记提升到海平面');
has(M.numberOf('0.92').含义, '与冰的密度十分接近', 'numberOf(0.92).含义 记接近冰');
has(M.numberOf('5g').含义, '不能用于磨制钻石', 'numberOf(5g).含义 记不能磨钻石');
has(M.numberOf('170~220').含义, 'Na⁺', 'numberOf(170~220).含义 记 Na+');
has(M.numberOf('340~430').含义, 'Rb⁺', 'numberOf(340~430).含义 记 Rb+');
has(M.numberOf('334').含义, '21-冠-7', 'numberOf(334).含义 记 21-冠-7');
has(M.numberOf('1987').含义, '三位化学家', 'numberOf(1987).含义 记三位化学家');
has(M.numberOf('2017').含义, '连续超过 7 天', 'numberOf(2017).含义 记连续 7 天');
has(M.numberOf('112.8').含义, 'CS₂', 'numberOf(112.8).含义 记 CS2');
has(M.numberOf('36幅').含义, 'OCR', 'numberOf(36幅).含义 记 OCR');
const nmE = M.numberOf('量子色动力学胶子禁闭');
ok(nmE !== null, 'numberOf 未命中返回非 null');
eq(nmE === null ? undefined : keysOf(nmE), NME, 'numberOf 未命中 5 键');
eq(nmE === null ? undefined : nmE.对象, null, 'numberOf 未命中 对象 为 null');
has(nmE === null ? '' : nmE.说明, '未匹配到数值', 'numberOf 未命中 说明文字');
ok(M.numberOf('') === null, 'numberOf 空白串返回 null');
ok(M.numberOf(null) === null, 'numberOf null 返回 null');
ok(M.numberOf(undefined) === null, 'numberOf undefined 返回 null');
ok(M.numberOf('   ') === null, 'numberOf 纯空白返回 null');

/* layerOf：两种键序列 */
const LK = '层,核心问题,判据,边界';
const LE = '层,核心问题,判据,边界,说明';

const l3 = M.layerOf('三层');
obj(l3, 'layerOf(三层) 返回对象');
eq(keysOf(l3), Q4K, 'layerOf(三层) 是 Q4 四字段键序列');
eq(l3.对象, '本章三层划分', 'layerOf(三层).对象');
has(l3.依据, '晶态层 / 晶格层 / 组装层', 'layerOf(三层).依据 记三层名');
has(l3.要点, '晶态层对应第一节', 'layerOf(三层).要点 记对应关系');
has(l3.注意, '晶格里装什么微粒靠什么力', 'layerOf(三层).注意 记三层分工');
ok(M.layerOf('三层').层 === undefined, 'layerOf(三层) 没有「层」字段');
ok(M.layerOf('划分').对象 === '本章三层划分', 'layerOf(划分) 命中三层划分');
ok(M.layerOf('分几层').对象 === '本章三层划分', 'layerOf(分几层) 命中三层划分');

const LAYER_CASES = [
  ['晶态层', '晶态层'],
  ['第一节', '晶态层'],
  ['晶体常识', '晶态层'],
  ['晶格层', '晶格层'],
  ['第二节', '晶格层'],
  ['第三节', '晶格层'],
  ['组装层', '组装层'],
  ['第四节', '组装层'],
  ['配合物', '组装层'],
];
for (const [q, o] of LAYER_CASES) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), LK, 'layerOf(' + q + ') 键序列');
  eq(r.层, o, 'layerOf(' + q + ').层');
  str(r.核心问题, 'layerOf(' + q + ').核心问题');
  str(r.判据, 'layerOf(' + q + ').判据');
  str(r.边界, 'layerOf(' + q + ').边界');
}
has(M.layerOf('晶态层').核心问题, '怎么描述、怎么测出来', 'layerOf(晶态层).核心问题');
has(M.layerOf('晶态层').判据, '自范性、各向异性', 'layerOf(晶态层).判据 记自范性各向异性');
has(M.layerOf('晶态层').边界, '不讲晶格里装什么微粒', 'layerOf(晶态层).边界 记边界');
has(M.layerOf('晶格层').核心问题, '晶格点上放什么微粒', 'layerOf(晶格层).核心问题');
has(M.layerOf('晶格层').判据, '硅酸盐、纳米晶体', 'layerOf(晶格层).判据 记硅酸盐纳米晶体');
has(M.layerOf('晶格层').边界, '属组装层', 'layerOf(晶格层).边界 记属组装层');
has(M.layerOf('组装层').核心问题, '配合物与超分子', 'layerOf(组装层).核心问题');
has(M.layerOf('组装层').判据, '配位数', 'layerOf(组装层).判据 记配位数');
has(M.layerOf('组装层').边界, '属晶态层与晶格层', 'layerOf(组装层).边界 记属前两层');
const lE = M.layerOf('量子色动力学胶子禁闭');
ok(lE !== null, 'layerOf 未命中返回非 null');
eq(lE === null ? undefined : keysOf(lE), LE, 'layerOf 未命中 5 键');
eq(lE === null ? undefined : lE.层, null, 'layerOf 未命中 层 为 null');
has(lE === null ? '' : lE.说明, '未匹配到层', 'layerOf 未命中 说明文字');
ok(M.layerOf('') === null, 'layerOf 空白串返回 null');
ok(M.layerOf(null) === null, 'layerOf null 返回 null');
ok(M.layerOf(undefined) === null, 'layerOf undefined 返回 null');
ok(M.layerOf('   ') === null, 'layerOf 纯空白返回 null');


/* ===== 9. TRAPS / trapOf ===== */

const T = M.TRAPS;
arr(T, 'TRAPS 是非空数组');
eq(T.length, 300, 'TRAPS 共 300 条');

let badKeys = 0, badA = 0, badOk = 0, badWhy = 0, badQ = 0, dup = 0;
let noHit = 0, wrongHit = 0, nDui = 0, nCuo = 0;
const seen = new Map();
for (let i = 0; i < T.length; i++) {
  const t = T[i];
  if (keysOf(t) !== 'q,a,why,ok') badKeys++;
  if (t.a === '对') nDui++;
  else if (t.a === '错') nCuo++;
  else badA++;
  if (t.ok !== (t.a === '对')) badOk++;
  if (typeof t.why !== 'string' || t.why.length < 6) badWhy++;
  if (/['\\]/.test(t.q) || /['\\]/.test(t.why)) badQ++;
  const nq = NQ(t.q);
  if (seen.has(nq)) dup++; else seen.set(nq, i);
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

/* trapOf 三级匹配 */
const t1 = T.find((x) => x.q.includes('自范性'));
ok(!!t1, 'TRAPS 含自范性相关条目');
if (t1) {
  const h1 = M.trapOf(t1.q);
  ok(h1 !== null && NQ(h1.q) === NQ(t1.q), 'trapOf 精确命中自范性条目');
  ok(h1 !== null && h1.a === t1.a, 'trapOf 命中后 a 一致');
  const sub = NQ(t1.q).slice(0, 8);
  const h2 = M.trapOf(sub);
  ok(h2 !== null, 'trapOf 二级子串命中（题干前 8 字）');
}
const t2 = T.find((x) => x.a === '错' && x.q.includes('晶体'));
ok(!!t2, 'TRAPS 含判错的晶体相关条目');
if (t2) {
  const h3 = M.trapOf(t2.q + '（补充说明）');
  ok(h3 !== null && NQ(h3.q) === NQ(t2.q), 'trapOf 三级包含命中（题干加后缀）');
  ok(h3 !== null && h3.ok === false, 'trapOf 判错条目 ok 为 false');
}
ok(M.trapOf('') === null, 'trapOf 空白串返回 null');
ok(M.trapOf(null) === null, 'trapOf null 返回 null');
ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');
ok(M.trapOf('量子色动力学胶子禁闭与晶体结构完全无关的表述') === null, 'trapOf 未命中返回 null 而非对象');

/* 每组至少覆盖三类晶体与组装层 */
const hasWord = (w) => T.some((x) => x.q.includes(w));
for (const w of ['分子晶体', '共价晶体', '金属晶体', '离子晶体', '过渡晶体', '无隙并置',
                 '石墨', '硅酸盐', '纳米晶体', '准晶', '配合物', '配位键', '超分子', '分子识别',
                 '自组装', '晶胞', '自范性', '各向异性', 'X 射线衍射', '液晶', '等离子体',
                 '离子液体', '冠醚', '杯酚', '金属键', '电子气理论', '明矾', '水合物']) {
  ok(hasWord(w), 'TRAPS 覆盖关键词「' + w + '」');
}


/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必2 第三章 晶体结构与性质 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
