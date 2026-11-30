// 选必3 第四章 生物大分子 测试层
import * as M from './chem_x3_u4.mjs';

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

/* ===== 1. 元信息 ===== */
{
  obj(M.UNIT_OPENING, 'UNIT_OPENING 是对象');
  eq(keysOf(M.UNIT_OPENING), '章,引言,caveat', 'UNIT_OPENING 键序列');
  eq(M.UNIT_OPENING.章, '第四章 生物大分子', 'UNIT_OPENING.章');
  arr(M.UNIT_OPENING.引言, 'UNIT_OPENING.引言 是非空数组');
  eq(M.UNIT_OPENING.引言.length, 4, 'UNIT_OPENING.引言 共 4 句');
  has(M.UNIT_OPENING.引言[0], '生物体中普遍存在的有机化合物是生命活动的物质基础', 'UNIT_OPENING.引言[0]');
  str(M.UNIT_OPENING.caveat, 'UNIT_OPENING.caveat');
  has(M.UNIT_OPENING.caveat, '章号与章名之间无空格', 'UNIT_OPENING.caveat 说明首行格式');

  obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
  eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
  eq(M.UNIT_SKELETON.对象, '本章三层划分', 'UNIT_SKELETON.对象');
  arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是非空数组');
  eq(M.UNIT_SKELETON.layers.length, 3, 'UNIT_SKELETON.layers 共 3 层');
  eq(M.UNIT_SKELETON.layers[0].层, '糖类层', 'UNIT_SKELETON.layers[0].层');
  eq(M.UNIT_SKELETON.layers[0].节, '第一节 糖类', 'UNIT_SKELETON.layers[0].节');
  eq(M.UNIT_SKELETON.layers[1].层, '肽层', 'UNIT_SKELETON.layers[1].层');
  eq(M.UNIT_SKELETON.layers[1].节, '第二节 蛋白质', 'UNIT_SKELETON.layers[1].节');
  eq(M.UNIT_SKELETON.layers[2].层, '核酸层', 'UNIT_SKELETON.layers[2].层');
  eq(M.UNIT_SKELETON.layers[2].节, '第三节 核酸', 'UNIT_SKELETON.layers[2].节');
  str(M.UNIT_SKELETON.caveat, 'UNIT_SKELETON.caveat');
  has(M.UNIT_SKELETON.caveat, '三层按教材三节一一对应', 'UNIT_SKELETON.caveat 说明分层依据');

  obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
  eq(keysOf(M.CONCEPT_MAP), '对象,第一节,第二节,第三节,主线,caveat', 'CONCEPT_MAP 键序列');
  eq(M.CONCEPT_MAP.对象, '本章概念地图', 'CONCEPT_MAP.对象');
  str(M.CONCEPT_MAP.第一节, 'CONCEPT_MAP.第一节');
  has(M.CONCEPT_MAP.第一节, '多羟基醛、多羟基酮和它们的脱水缩合物', 'CONCEPT_MAP.第一节 含糖类结构定义');
  has(M.CONCEPT_MAP.第一节, '淀粉与纤维素属非还原糖', 'CONCEPT_MAP.第一节 只把淀粉纤维素判非还原');
  has(M.CONCEPT_MAP.第一节, '蔗糖是否属于还原糖教材只设探究栏目', 'CONCEPT_MAP.第一节 不替蔗糖下结论');
  str(M.CONCEPT_MAP.第二节, 'CONCEPT_MAP.第二节');
  has(M.CONCEPT_MAP.第二节, '肽键', 'CONCEPT_MAP.第二节 含肽键');
  has(M.CONCEPT_MAP.第二节, '四级', 'CONCEPT_MAP.第二节 含四级结构');
  has(M.CONCEPT_MAP.第二节, '盐析可逆', 'CONCEPT_MAP.第二节 含盐析可逆');
  has(M.CONCEPT_MAP.第二节, '变性不可逆', 'CONCEPT_MAP.第二节 含变性不可逆');
  str(M.CONCEPT_MAP.第三节, 'CONCEPT_MAP.第三节');
  has(M.CONCEPT_MAP.第三节, '双螺旋', 'CONCEPT_MAP.第三节 含双螺旋');
  has(M.CONCEPT_MAP.第三节, 'A 与 T、G 与 C 靠氢键配对', 'CONCEPT_MAP.第三节 含碱基配对');
  str(M.CONCEPT_MAP.主线, 'CONCEPT_MAP.主线');
  has(M.CONCEPT_MAP.主线, '单体缩合聚合成本大分子', 'CONCEPT_MAP.主线 含单体聚合主线');
  str(M.CONCEPT_MAP.caveat, 'CONCEPT_MAP.caveat');
  has(M.CONCEPT_MAP.caveat, '未引入教材以外的结论', 'CONCEPT_MAP.caveat 声明不越界');
}

/* ===== 2. 糖类层基础常量 ===== */
{
  obj(M.SUGAR_DEFINE, 'SUGAR_DEFINE 是对象');
  eq(keysOf(M.SUGAR_DEFINE), '对象,组成,通式,反例,结构定义,用途,caveat', 'SUGAR_DEFINE 键序列');
  eq(M.SUGAR_DEFINE.对象, '糖类的组成与分类', 'SUGAR_DEFINE.对象');
  has(M.SUGAR_DEFINE.组成, '碳、氢、氧三种元素', 'SUGAR_DEFINE.组成 含三元素');
  has(M.SUGAR_DEFINE.组成, '2∶1', 'SUGAR_DEFINE.组成 含氢氧比 2:1');
  has(M.SUGAR_DEFINE.通式, 'Cm(H2O)n', 'SUGAR_DEFINE.通式 含通式');
  has(M.SUGAR_DEFINE.通式, '碳水化合物', 'SUGAR_DEFINE.通式 含碳水化合物别名');
  has(M.SUGAR_DEFINE.反例, '脱氧核糖(C5H10O4)', 'SUGAR_DEFINE.反例 含不符合通式的糖');
  has(M.SUGAR_DEFINE.反例, '乙酸(C2H4O2)', 'SUGAR_DEFINE.反例 含符合通式却非糖');
  has(M.SUGAR_DEFINE.反例, '并不准确', 'SUGAR_DEFINE.反例 说明碳水化合物名称不准确');
  has(M.SUGAR_DEFINE.结构定义, '多羟基醛、多羟基酮和它们的脱水缩合物', 'SUGAR_DEFINE.结构定义 含结构定义句');
  has(M.SUGAR_DEFINE.结构定义, '单糖、寡糖和多糖', 'SUGAR_DEFINE.结构定义 含三分类');
  has(M.SUGAR_DEFINE.用途, '生物体所需能量的主要来源', 'SUGAR_DEFINE.用途 含能量主要来源');
  has(M.SUGAR_DEFINE.用途, '纤维素', 'SUGAR_DEFINE.用途 含结构成分举例');
  has(M.SUGAR_DEFINE.caveat, '字间空格', 'SUGAR_DEFINE.caveat 说明通式 OCR 空格');

  obj(M.SUGAR_CLASS, 'SUGAR_CLASS 是对象');
  eq(keysOf(M.SUGAR_CLASS), '对象,单糖,寡糖,多糖,脚注,caveat', 'SUGAR_CLASS 键序列');
  eq(M.SUGAR_CLASS.对象, '糖类的分类', 'SUGAR_CLASS.对象');
  has(M.SUGAR_CLASS.单糖, '不能水解的糖称为单糖', 'SUGAR_CLASS.单糖 含不能水解判据');
  has(M.SUGAR_CLASS.单糖, '葡萄糖、果糖、核糖和脱氧核糖', 'SUGAR_CLASS.单糖 含四种单糖');
  has(M.SUGAR_CLASS.寡糖, '2~10 mol 单糖', 'SUGAR_CLASS.寡糖 含 2~10 mol 判据');
  has(M.SUGAR_CLASS.寡糖, '低聚糖', 'SUGAR_CLASS.寡糖 含低聚糖别名');
  has(M.SUGAR_CLASS.寡糖, '蔗糖、麦芽糖和乳糖', 'SUGAR_CLASS.寡糖 含三种二糖');
  has(M.SUGAR_CLASS.多糖, '10 mol 以上单糖', 'SUGAR_CLASS.多糖 含 10 mol 以上判据');
  has(M.SUGAR_CLASS.多糖, '淀粉、纤维素和糖原', 'SUGAR_CLASS.多糖 含三种多糖');
  has(M.SUGAR_CLASS.脚注, '缩合一般指两个或更多的反应物生成一个主要产物', 'SUGAR_CLASS.脚注 含缩合定义');
  has(M.SUGAR_CLASS.脚注, '失去 H2O', 'SUGAR_CLASS.脚注 含失水');
  has(M.SUGAR_CLASS.caveat, '1 mol 糖水解产生单糖的物质的量', 'SUGAR_CLASS.caveat 说明三档判据');

  obj(M.POLYSACCHARIDE, 'POLYSACCHARIDE 是对象');
  eq(keysOf(M.POLYSACCHARIDE), '对象,定义,相对分子质量,分子式,n值,caveat', 'POLYSACCHARIDE 键序列');
  eq(M.POLYSACCHARIDE.对象, '多糖', 'POLYSACCHARIDE.对象');
  has(M.POLYSACCHARIDE.定义, '天然有机高分子', 'POLYSACCHARIDE.定义 含天然有机高分子');
  has(M.POLYSACCHARIDE.定义, '大量葡萄糖单元', 'POLYSACCHARIDE.定义 含葡萄糖单元');
  has(M.POLYSACCHARIDE.相对分子质量, '淀粉的相对分子质量可达到几十万', 'POLYSACCHARIDE.相对分子质量 含淀粉量级');
  has(M.POLYSACCHARIDE.相对分子质量, '纤维素可达到几百万', 'POLYSACCHARIDE.相对分子质量 含纤维素量级');
  has(M.POLYSACCHARIDE.分子式, '(C6H10O5)n', 'POLYSACCHARIDE.分子式 含纤维素分子式');
  has(M.POLYSACCHARIDE.分子式, '[C6H7O2(OH)3]n', 'POLYSACCHARIDE.分子式 含三羟基写法');
  has(M.POLYSACCHARIDE.n值, 'n 值不同', 'POLYSACCHARIDE.n值 含 n 值不同');
  has(M.POLYSACCHARIDE.n值, '组成与结构不同', 'POLYSACCHARIDE.n值 含组成结构不同');
  has(M.POLYSACCHARIDE.caveat, '只给纤维素分子式的两种写法', 'POLYSACCHARIDE.caveat 说明淀粉未单给分子式');
}

/* ===== 3. 单糖常量 ===== */
{
  obj(M.GLUCOSE, 'GLUCOSE 是对象');
  eq(keysOf(M.GLUCOSE), '对象,分布,物理,实验4_1,现象,结论,结构,用途,氧化,caveat', 'GLUCOSE 键序列');
  eq(M.GLUCOSE.对象, '葡萄糖', 'GLUCOSE.对象');
  has(M.GLUCOSE.分布, '自然界中分布最广的单糖', 'GLUCOSE.分布 含分布最广');
  has(M.GLUCOSE.分布, '最初是从葡萄汁中分离得到', 'GLUCOSE.分布 含得名由来');
  has(M.GLUCOSE.分布, '动物的血液和淋巴液中也含有葡萄糖', 'GLUCOSE.分布 含血液淋巴');
  has(M.GLUCOSE.物理, '易溶于水的无色晶体', 'GLUCOSE.物理 含溶解性状态');
  has(M.GLUCOSE.物理, '熔点为 146 ℃', 'GLUCOSE.物理 含熔点 146');
  has(M.GLUCOSE.物理, '甜度不如蔗糖', 'GLUCOSE.物理 含甜度不如蔗糖');
  has(M.GLUCOSE.实验4_1, '银氨溶液', 'GLUCOSE.实验4_1 含银氨溶液');
  has(M.GLUCOSE.实验4_1, 'CuSO4', 'GLUCOSE.实验4_1 含 CuSO4');
  has(M.GLUCOSE.现象, '银镜和砖红色沉淀', 'GLUCOSE.现象 含银镜与砖红色沉淀');
  has(M.GLUCOSE.现象, '与乙醛进行类似实验的现象相似', 'GLUCOSE.现象 含与乙醛类比');
  has(M.GLUCOSE.结论, '弱氧化剂表现出还原性', 'GLUCOSE.结论 含弱氧化剂还原性');
  has(M.GLUCOSE.结论, '属于还原糖', 'GLUCOSE.结论 含还原糖判定');
  has(M.GLUCOSE.结构, 'C6H12O6', 'GLUCOSE.结构 含分子式');
  has(M.GLUCOSE.结构, '属于醛糖', 'GLUCOSE.结构 含醛糖');
  has(M.GLUCOSE.结构, '5 个羟基', 'GLUCOSE.结构 含 5 个羟基');
  has(M.GLUCOSE.结构, '多羟基醛', 'GLUCOSE.结构 含多羟基醛');
  has(M.GLUCOSE.用途, '营养物质', 'GLUCOSE.用途 含营养物质');
  has(M.GLUCOSE.用途, '低血糖的患者可利用静脉注射葡萄糖', 'GLUCOSE.用途 含静脉注射');
  has(M.GLUCOSE.氧化, 'C6H12O6 + 6O2', 'GLUCOSE.氧化 含反应物');
  has(M.GLUCOSE.氧化, '6CO2 + 6H2O', 'GLUCOSE.氧化 含产物');
  has(M.GLUCOSE.caveat, '不重建结构式', 'GLUCOSE.caveat 声明不重建结构式');

  obj(M.GLUCOSE_RING, 'GLUCOSE_RING 是对象');
  eq(keysOf(M.GLUCOSE_RING), '对象,环状,两种,平衡,广泛,caveat', 'GLUCOSE_RING 键序列');
  eq(M.GLUCOSE_RING.对象, '葡萄糖的环状结构', 'GLUCOSE_RING.对象');
  has(M.GLUCOSE_RING.环状, '醛基可以与分子内的羟基作用', 'GLUCOSE_RING.环状 含成环原因');
  has(M.GLUCOSE_RING.环状, '两种六元环状结构', 'GLUCOSE_RING.环状 含六元环');
  has(M.GLUCOSE_RING.两种, 'α-D-吡喃葡萄糖', 'GLUCOSE_RING.两种 含 α 构型');
  has(M.GLUCOSE_RING.两种, 'β-D-吡喃葡萄糖', 'GLUCOSE_RING.两种 含 β 构型');
  has(M.GLUCOSE_RING.平衡, '链状和环状结构葡萄糖之间的平衡', 'GLUCOSE_RING.平衡 含平衡');
  has(M.GLUCOSE_RING.平衡, '绝大部分葡萄糖为环状结构', 'GLUCOSE_RING.平衡 含绝大部分为环状');
  has(M.GLUCOSE_RING.广泛, '寡糖和多糖中的单糖单元多以环状结构的形式存在', 'GLUCOSE_RING.广泛 含多糖中单糖单元');
  has(M.GLUCOSE_RING.caveat, '双栏排版', 'GLUCOSE_RING.caveat 说明双栏');

  obj(M.FRUCTOSE, 'FRUCTOSE 是对象');
  eq(keysOf(M.FRUCTOSE), '对象,存在,物理,分子式,结构,caveat', 'FRUCTOSE 键序列');
  eq(M.FRUCTOSE.对象, '果糖', 'FRUCTOSE.对象');
  has(M.FRUCTOSE.存在, '水果和蜂蜜中含量较高', 'FRUCTOSE.存在 含水果蜂蜜');
  has(M.FRUCTOSE.存在, '比蔗糖的甜度高', 'FRUCTOSE.存在 含甜度比蔗糖高');
  has(M.FRUCTOSE.物理, '无色晶体', 'FRUCTOSE.物理 含无色晶体');
  has(M.FRUCTOSE.物理, '吸湿性', 'FRUCTOSE.物理 含吸湿性');
  has(M.FRUCTOSE.分子式, 'C6H12O6', 'FRUCTOSE.分子式 含分子式');
  has(M.FRUCTOSE.分子式, '葡萄糖的同分异构体', 'FRUCTOSE.分子式 含同分异构体');
  has(M.FRUCTOSE.结构, '多羟基酮', 'FRUCTOSE.结构 含多羟基酮');
  has(M.FRUCTOSE.结构, '酮糖', 'FRUCTOSE.结构 含酮糖');
  has(M.FRUCTOSE.caveat, '事实层不补全', 'FRUCTOSE.caveat 声明 OCR 截断不补');

  obj(M.PENTOSE, 'PENTOSE 是对象');
  eq(keysOf(M.PENTOSE), '对象,组成,戊糖,caveat', 'PENTOSE 键序列');
  eq(M.PENTOSE.对象, '核糖与脱氧核糖', 'PENTOSE.对象');
  has(M.PENTOSE.组成, '核糖核酸(RNA)', 'PENTOSE.组成 含 RNA');
  has(M.PENTOSE.组成, '脱氧核糖核酸(DNA)', 'PENTOSE.组成 含 DNA');
  has(M.PENTOSE.戊糖, '5 个碳原子的单糖', 'PENTOSE.戊糖 含 5 个碳原子');
  has(M.PENTOSE.戊糖, '戊糖', 'PENTOSE.戊糖 含戊糖名称');
  has(M.PENTOSE.caveat, '无法判定哪一列属核糖', 'PENTOSE.caveat 声明结构式碎片不可判');

  obj(M.CHIRALITY, 'CHIRALITY 是对象');
  eq(keysOf(M.CHIRALITY), '对象,甘油醛,不对称碳,手性分子,对映异构,天然,caveat', 'CHIRALITY 键序列');
  eq(M.CHIRALITY.对象, '糖类分子与手性', 'CHIRALITY.对象');
  has(M.CHIRALITY.甘油醛, '丙醛糖', 'CHIRALITY.甘油醛 含丙醛糖');
  has(M.CHIRALITY.甘油醛, '甘油醛', 'CHIRALITY.甘油醛 含甘油醛名');
  has(M.CHIRALITY.不对称碳, '4 个不同的原子或原子团', 'CHIRALITY.不对称碳 含四不同基团');
  has(M.CHIRALITY.不对称碳, '不对称碳原子', 'CHIRALITY.不对称碳 含不对称碳原子');
  has(M.CHIRALITY.不对称碳, '手性碳原子', 'CHIRALITY.不对称碳 含手性碳原子别名');
  has(M.CHIRALITY.手性分子, '不能重叠、互为镜像的对映异构体', 'CHIRALITY.手性分子 含镜像不可重叠');
  has(M.CHIRALITY.手性分子, '手性分子', 'CHIRALITY.手性分子 含手性分子名');
  has(M.CHIRALITY.对映异构, 'D-甘油醛和 L-甘油醛', 'CHIRALITY.对映异构 含 D/L 构型');
  has(M.CHIRALITY.天然, '葡萄糖和果糖都具有 D 构型', 'CHIRALITY.天然 含天然 D 构型');
  has(M.CHIRALITY.caveat, '双栏排版', 'CHIRALITY.caveat 说明双栏');
}

/* ===== 4. 二糖常量 ===== */
{
  obj(M.DISACCHARIDE, 'DISACCHARIDE 是对象');
  eq(keysOf(M.DISACCHARIDE), '对象,常见,蔗糖,麦芽糖,乳糖,分子式,caveat', 'DISACCHARIDE 键序列');
  eq(M.DISACCHARIDE.对象, '二糖', 'DISACCHARIDE.对象');
  has(M.DISACCHARIDE.常见, '常见的二糖有蔗糖、麦芽糖和乳糖', 'DISACCHARIDE.常见 含三种二糖');
  has(M.DISACCHARIDE.蔗糖, '最常用的甜味剂', 'DISACCHARIDE.蔗糖 含最常用甜味剂');
  has(M.DISACCHARIDE.蔗糖, '甘蔗和甜菜中含量最丰富', 'DISACCHARIDE.蔗糖 含甘蔗甜菜');
  has(M.DISACCHARIDE.麦芽糖, '发芽的谷粒和麦芽中', 'DISACCHARIDE.麦芽糖 含发芽谷粒');
  has(M.DISACCHARIDE.麦芽糖, '淀粉水解过程中的一种中间产物', 'DISACCHARIDE.麦芽糖 含淀粉水解中间产物');
  has(M.DISACCHARIDE.乳糖, '哺乳动物的乳汁中', 'DISACCHARIDE.乳糖 含乳汁');
  has(M.DISACCHARIDE.分子式, 'C12H22O11', 'DISACCHARIDE.分子式 含分子式');
  has(M.DISACCHARIDE.caveat, '未给二糖的定义句', 'DISACCHARIDE.caveat 声明教材无二糖定义');

  obj(M.SUCROSE, 'SUCROSE 是对象');
  eq(keysOf(M.SUCROSE), '对象,分布,物理,分子式,水解,食糖,caveat', 'SUCROSE 键序列');
  eq(M.SUCROSE.对象, '蔗糖', 'SUCROSE.对象');
  has(M.SUCROSE.分布, '自然界中分布最广的一种二糖', 'SUCROSE.分布 含分布最广');
  has(M.SUCROSE.物理, '熔点 186 ℃', 'SUCROSE.物理 含熔点 186');
  has(M.SUCROSE.物理, '易溶于水', 'SUCROSE.物理 含易溶于水');
  has(M.SUCROSE.分子式, 'C12H22O11', 'SUCROSE.分子式 含分子式');
  has(M.SUCROSE.水解, '水解生成葡萄糖和果糖', 'SUCROSE.水解 含两种产物');
  has(M.SUCROSE.水解, 'C12H22O11 + H2O', 'SUCROSE.水解 含反应物');
  has(M.SUCROSE.水解, 'C6H12O6 + C6H12O6', 'SUCROSE.水解 含两个单糖产物');
  has(M.SUCROSE.食糖, '白糖、红糖和冰糖', 'SUCROSE.食糖 含三种食糖');
  has(M.SUCROSE.食糖, '主要成分都是蔗糖', 'SUCROSE.食糖 含主要成分');
  has(M.SUCROSE.caveat, '箭头在 OCR 中丢失', 'SUCROSE.caveat 说明箭头丢失');

  obj(M.MALTOSE, 'MALTOSE 是对象');
  eq(keysOf(M.MALTOSE), '对象,来源,饴糖,物理,分子式,水解,caveat', 'MALTOSE 键序列');
  eq(M.MALTOSE.对象, '麦芽糖', 'MALTOSE.对象');
  has(M.MALTOSE.来源, '发芽的谷粒和麦芽中', 'MALTOSE.来源 含发芽谷粒');
  has(M.MALTOSE.来源, '淀粉水解过程中的一种中间产物', 'MALTOSE.来源 含淀粉水解中间产物');
  has(M.MALTOSE.饴糖, '麦芽作用于淀粉可制得饴糖', 'MALTOSE.饴糖 含饴糖制法');
  has(M.MALTOSE.饴糖, '主要成分为麦芽糖', 'MALTOSE.饴糖 含主要成分');
  has(M.MALTOSE.物理, '甜度不及蔗糖', 'MALTOSE.物理 含甜度不及蔗糖');
  has(M.MALTOSE.分子式, 'C12H22O11', 'MALTOSE.分子式 含分子式');
  has(M.MALTOSE.水解, '水解反应生成葡萄糖', 'MALTOSE.水解 含生成葡萄糖');
  has(M.MALTOSE.水解, '2C6H12O6', 'MALTOSE.水解 含 2 分子葡萄糖');
  has(M.MALTOSE.caveat, '箭头在 OCR 中丢失', 'MALTOSE.caveat 说明箭头丢失');

  obj(M.LACTOSE, 'LACTOSE 是对象');
  eq(keysOf(M.LACTOSE), '对象,存在,乳酸,不耐受,caveat', 'LACTOSE 键序列');
  eq(M.LACTOSE.对象, '乳糖', 'LACTOSE.对象');
  has(M.LACTOSE.存在, '哺乳动物的乳汁中', 'LACTOSE.存在 含乳汁');
  has(M.LACTOSE.存在, '婴儿食品、糖果、药物', 'LACTOSE.存在 含三种用途');
  has(M.LACTOSE.乳酸, '酸奶酸味的主要来源', 'LACTOSE.乳酸 含酸奶酸味来源');
  has(M.LACTOSE.不耐受, '缺乏乳糖酶', 'LACTOSE.不耐受 含乳糖酶缺乏');
  has(M.LACTOSE.不耐受, '腹胀、腹泻', 'LACTOSE.不耐受 含症状');
  has(M.LACTOSE.caveat, '共 3 句', 'LACTOSE.caveat 说明句数');

  obj(M.REDUCING_TEST, 'REDUCING_TEST 是对象');
  eq(keysOf(M.REDUCING_TEST), '对象,问题,实验与记录,讨论,caveat', 'REDUCING_TEST 键序列');
  eq(M.REDUCING_TEST.对象, '蔗糖和麦芽糖是否属于还原糖', 'REDUCING_TEST.对象');
  has(M.REDUCING_TEST.问题, '葡萄糖属于还原糖', 'REDUCING_TEST.问题 含葡萄糖是还原糖前提');
  has(M.REDUCING_TEST.问题, '蔗糖和麦芽糖是否属于还原糖', 'REDUCING_TEST.问题 含待判定问题');
  has(M.REDUCING_TEST.实验与记录, '实验 4-1 中检验葡萄糖还原性的方法', 'REDUCING_TEST.实验与记录 含方法来源');
  has(M.REDUCING_TEST.讨论, '根据实验结果判断', 'REDUCING_TEST.讨论 含判断要求');
  has(M.REDUCING_TEST.caveat, '未给出结论', 'REDUCING_TEST.caveat 声明教材无结论');

  obj(M.SWEETENER, 'SWEETENER 是对象');
  eq(keysOf(M.SWEETENER), '对象,定义,按营养,按来源,天然,合成,甜度,安全,信息搜索,讨论,caveat', 'SWEETENER 键序列');
  eq(M.SWEETENER.对象, '甜味剂', 'SWEETENER.对象');
  has(M.SWEETENER.定义, '食品添加剂', 'SWEETENER.定义 含食品添加剂');
  has(M.SWEETENER.按营养, '营养性甜味剂和非营养性甜味剂', 'SWEETENER.按营养 含营养两分');
  has(M.SWEETENER.按来源, '天然甜味剂和合成甜味剂', 'SWEETENER.按来源 含来源两分');
  has(M.SWEETENER.天然, '木糖醇', 'SWEETENER.天然 含木糖醇');
  has(M.SWEETENER.天然, '甜菊糖苷', 'SWEETENER.天然 含甜菊糖苷');
  has(M.SWEETENER.天然, '甘草', 'SWEETENER.天然 含甘草');
  has(M.SWEETENER.合成, '阿斯巴甜', 'SWEETENER.合成 含阿斯巴甜');
  has(M.SWEETENER.合成, '糖精', 'SWEETENER.合成 含糖精');
  has(M.SWEETENER.甜度, '蔗糖的百倍以上', 'SWEETENER.甜度 含百倍以上');
  has(M.SWEETENER.甜度, '不易使人生龋齿', 'SWEETENER.甜度 含不龋齿');
  has(M.SWEETENER.安全, '安全评估', 'SWEETENER.安全 含安全评估');
  has(M.SWEETENER.安全, '使用范围和用量也有一定限制', 'SWEETENER.安全 含用量限制');
  has(M.SWEETENER.信息搜索, '是否属于糖类物质', 'SWEETENER.信息搜索 含判断是否属糖类');
  has(M.SWEETENER.讨论, '低糖、无糖、低热量', 'SWEETENER.讨论 含低糖无糖');
  has(M.SWEETENER.caveat, '双栏排版', 'SWEETENER.caveat 说明双栏');
}

/* ===== 5. 多糖常量 ===== */
{
  obj(M.STARCH, 'STARCH 是对象');
  eq(keysOf(M.STARCH), '对象,来源,组成,物理,碘,还原性,酯化,水解,用途,caveat', 'STARCH 键序列');
  eq(M.STARCH.对象, '淀粉', 'STARCH.对象');
  has(M.STARCH.来源, '绿色植物光合作用的产物', 'STARCH.来源 含光合产物');
  has(M.STARCH.来源, '种子、块根和块茎中含量丰富', 'STARCH.来源 含器官分布');
  has(M.STARCH.组成, '直链淀粉和支链淀粉', 'STARCH.组成 含直链支链');
  has(M.STARCH.组成, '糯米、糯玉米', 'STARCH.组成 含糯性谷物');
  has(M.STARCH.物理, '白色粉末状物质', 'STARCH.物理 含白色粉末');
  has(M.STARCH.物理, '不溶于冷水', 'STARCH.物理 含不溶于冷水');
  has(M.STARCH.物理, '淀粉糊', 'STARCH.物理 含淀粉糊');
  has(M.STARCH.碘, '遇碘显蓝色', 'STARCH.碘 含遇碘变蓝');
  has(M.STARCH.碘, '检验淀粉的存在', 'STARCH.碘 含检验用途');
  has(M.STARCH.还原性, '不能被银氨溶液和氢氧化铜等弱氧化剂氧化', 'STARCH.还原性 含不被弱氧化剂氧化');
  has(M.STARCH.还原性, '属于非还原糖', 'STARCH.还原性 含非还原糖判定');
  has(M.STARCH.酯化, '葡萄糖单元醇羟基的存在', 'STARCH.酯化 含醇羟基');
  has(M.STARCH.水解, '在酸或酶的作用下水解', 'STARCH.水解 含水解条件');
  has(M.STARCH.水解, '(C6H10O5)n + nH2O', 'STARCH.水解 含反应物');
  has(M.STARCH.水解, 'nC6H12O6', 'STARCH.水解 含产物');
  has(M.STARCH.用途, '燃料乙醇、白酒、食醋、味精', 'STARCH.用途 含发酵产品');
  has(M.STARCH.caveat, '按反应方向补出', 'STARCH.caveat 说明箭头补出');

  obj(M.CELLULOSE, 'CELLULOSE 是对象');
  eq(keysOf(M.CELLULOSE), '对象,来源,物理,实验4_2,性质,水解,用途,硝酸酯,乙酸酯,黏胶,caveat', 'CELLULOSE 键序列');
  eq(M.CELLULOSE.对象, '纤维素', 'CELLULOSE.对象');
  has(M.CELLULOSE.来源, '自然界中分布最广泛的一种多糖', 'CELLULOSE.来源 含分布最广泛');
  has(M.CELLULOSE.来源, '参与构成了植物的细胞壁', 'CELLULOSE.来源 含细胞壁');
  has(M.CELLULOSE.来源, '保护和支持作用', 'CELLULOSE.来源 含保护支持');
  has(M.CELLULOSE.物理, '白色纤维状物质', 'CELLULOSE.物理 含白色纤维状');
  has(M.CELLULOSE.物理, '不溶于一般的有机溶剂', 'CELLULOSE.物理 含不溶有机溶剂');
  has(M.CELLULOSE.实验4_2, '脱脂棉', 'CELLULOSE.实验4_2 含脱脂棉');
  has(M.CELLULOSE.实验4_2, '浓硫酸', 'CELLULOSE.实验4_2 含浓硫酸');
  has(M.CELLULOSE.性质, '化学性质与淀粉的类似', 'CELLULOSE.性质 含与淀粉类似');
  has(M.CELLULOSE.性质, '属于非还原糖', 'CELLULOSE.性质 含非还原糖判定');
  has(M.CELLULOSE.水解, '(C6H10O5)n + nH2O', 'CELLULOSE.水解 含反应物');
  has(M.CELLULOSE.水解, 'nC6H12O6', 'CELLULOSE.水解 含产物');
  has(M.CELLULOSE.用途, '纺织工业', 'CELLULOSE.用途 含纺织');
  has(M.CELLULOSE.用途, '造纸的原料', 'CELLULOSE.用途 含造纸');
  has(M.CELLULOSE.硝酸酯, '又称硝酸纤维', 'CELLULOSE.硝酸酯 含硝酸纤维别名');
  has(M.CELLULOSE.硝酸酯, '极易燃烧', 'CELLULOSE.硝酸酯 含极易燃烧');
  has(M.CELLULOSE.乙酸酯, '又称醋酸纤维', 'CELLULOSE.乙酸酯 含醋酸纤维别名');
  has(M.CELLULOSE.乙酸酯, '不易燃烧', 'CELLULOSE.乙酸酯 含不易燃烧');
  has(M.CELLULOSE.黏胶, '再生纤维', 'CELLULOSE.黏胶 含再生纤维');
  has(M.CELLULOSE.黏胶, '人造丝', 'CELLULOSE.黏胶 含人造丝');
  has(M.CELLULOSE.黏胶, '人造棉', 'CELLULOSE.黏胶 含人造棉');
  has(M.CELLULOSE.caveat, '按反应方向补出', 'CELLULOSE.caveat 说明箭头补出');

  obj(M.CHITIN, 'CHITIN 是对象');
  eq(keysOf(M.CHITIN), '对象,成分,来源,溶解,壳聚糖,可降解,caveat', 'CHITIN 键序列');
  eq(M.CHITIN.对象, '甲壳质', 'CHITIN.对象');
  has(M.CHITIN.成分, '乙酰氨基葡萄糖相互结合形成', 'CHITIN.成分 含单体');
  has(M.CHITIN.来源, '虾、蟹、昆虫外壳的重要成分', 'CHITIN.来源 含节肢动物外壳');
  has(M.CHITIN.来源, '可再生资源', 'CHITIN.来源 含可再生资源');
  has(M.CHITIN.溶解, '不溶于水和一般的有机溶剂', 'CHITIN.溶解 含不溶水与有机溶剂');
  has(M.CHITIN.溶解, '碱溶液中可以脱去乙酰基', 'CHITIN.溶解 含碱中脱乙酰基');
  has(M.CHITIN.溶解, '氨基葡萄糖为单体的高聚物——壳聚糖', 'CHITIN.溶解 含壳聚糖生成');
  has(M.CHITIN.壳聚糖, '可溶于酸溶液', 'CHITIN.壳聚糖 含溶于酸');
  has(M.CHITIN.壳聚糖, '生物相容性', 'CHITIN.壳聚糖 含生物相容性');
  has(M.CHITIN.壳聚糖, '抑菌作用', 'CHITIN.壳聚糖 含抑菌');
  has(M.CHITIN.可降解, '生物可降解性', 'CHITIN.可降解 含可降解');
  has(M.CHITIN.可降解, '手术缝合线', 'CHITIN.可降解 含手术缝合线');
  has(M.CHITIN.caveat, '双栏排版', 'CHITIN.caveat 说明双栏');

  obj(M.CELLULOSE_ETHANOL, 'CELLULOSE_ETHANOL 是对象');
  eq(keysOf(M.CELLULOSE_ETHANOL), '对象,资源,问题,利用,流程,优点,我国,caveat', 'CELLULOSE_ETHANOL 键序列');
  eq(M.CELLULOSE_ETHANOL.对象, '纤维素与燃料乙醇', 'CELLULOSE_ETHANOL.对象');
  has(M.CELLULOSE_ETHANOL.资源, '可再生资源', 'CELLULOSE_ETHANOL.资源 含可再生');
  has(M.CELLULOSE_ETHANOL.问题, '直接焚烧', 'CELLULOSE_ETHANOL.问题 含焚烧');
  has(M.CELLULOSE_ETHANOL.问题, '雾霾天气', 'CELLULOSE_ETHANOL.问题 含雾霾');
  has(M.CELLULOSE_ETHANOL.利用, '秸秆还田', 'CELLULOSE_ETHANOL.利用 含秸秆还田');
  has(M.CELLULOSE_ETHANOL.流程, '原料预处理、纤维素水解糖化、糖类发酵和蒸馏脱水', 'CELLULOSE_ETHANOL.流程 含四步流程');
  has(M.CELLULOSE_ETHANOL.流程, '5 吨秸秆可以生产 1 吨左右', 'CELLULOSE_ETHANOL.流程 含料产比');
  has(M.CELLULOSE_ETHANOL.优点, '原料成本低、来源广泛', 'CELLULOSE_ETHANOL.优点 含两优点');
  has(M.CELLULOSE_ETHANOL.我国, '国际先进水平', 'CELLULOSE_ETHANOL.我国 含国际先进水平');
  has(M.CELLULOSE_ETHANOL.caveat, '数字被 OCR 截断', 'CELLULOSE_ETHANOL.caveat 声明数字缺失');

  obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
  eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
  eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
  arr(M.SECTION1_EXERCISES.items, 'SECTION1_EXERCISES.items 是非空数组');
  eq(M.SECTION1_EXERCISES.items.length, 8, 'SECTION1_EXERCISES.items 共 8 题');
  has(M.SECTION1_EXERCISES.items[0], '下列有关糖类的叙述正确的是', 'SECTION1_EXERCISES.items[0] 题干');
  has(M.SECTION1_EXERCISES.items[0], '糖类都具有甜味', 'SECTION1_EXERCISES.items[0] 含选项 A');
  has(M.SECTION1_EXERCISES.caveat, '其余选项在 OCR 中丢失', 'SECTION1_EXERCISES.caveat 说明选项缺失');
}

/* ===== 6. 氨基酸常量 ===== */
{
  obj(M.AMINO_DEFINE, 'AMINO_DEFINE 是对象');
  eq(keysOf(M.AMINO_DEFINE), '对象,生物功能,定义,归属,种类,必需,α氨基酸,手性,物理,caveat', 'AMINO_DEFINE 键序列');
  eq(M.AMINO_DEFINE.对象, '氨基酸', 'AMINO_DEFINE.对象');
  has(M.AMINO_DEFINE.生物功能, '生命活动的主要物质基础', 'AMINO_DEFINE.生物功能 含物质基础');
  has(M.AMINO_DEFINE.生物功能, '起催化作用的大多数酶', 'AMINO_DEFINE.生物功能 含酶');
  has(M.AMINO_DEFINE.定义, '羧酸分子烃基上的氢原子被氨基取代', 'AMINO_DEFINE.定义 含取代定义');
  has(M.AMINO_DEFINE.归属, '属于取代羧酸', 'AMINO_DEFINE.归属 含取代羧酸');
  has(M.AMINO_DEFINE.种类, '有上百种', 'AMINO_DEFINE.种类 含自然界上百种');
  has(M.AMINO_DEFINE.种类, '组成人体内蛋白质的氨基酸有 21 种', 'AMINO_DEFINE.种类 含 21 种');
  has(M.AMINO_DEFINE.必需, '8 种氨基酸在人体内不能合成', 'AMINO_DEFINE.必需 含 8 种');
  has(M.AMINO_DEFINE.必需, '必须通过食物供给', 'AMINO_DEFINE.必需 含食物供给');
  has(M.AMINO_DEFINE.必需, '必需氨基酸', 'AMINO_DEFINE.必需 含必需氨基酸名');
  has(M.AMINO_DEFINE.α氨基酸, 'α-氨基酸', 'AMINO_DEFINE.α氨基酸 含 α-氨基酸');
  has(M.AMINO_DEFINE.α氨基酸, '与羧基相邻的 α 位', 'AMINO_DEFINE.α氨基酸 含 α 位');
  has(M.AMINO_DEFINE.α氨基酸, 'R—CH(NH2)—COOH', 'AMINO_DEFINE.α氨基酸 含通式');
  has(M.AMINO_DEFINE.手性, '除甘氨酸外', 'AMINO_DEFINE.手性 含甘氨酸例外');
  has(M.AMINO_DEFINE.手性, '手性碳原子', 'AMINO_DEFINE.手性 含手性碳');
  has(M.AMINO_DEFINE.手性, '具有对映异构体', 'AMINO_DEFINE.手性 含对映异构体');
  has(M.AMINO_DEFINE.物理, '无色晶体', 'AMINO_DEFINE.物理 含无色晶体');
  has(M.AMINO_DEFINE.物理, '200~300 ℃', 'AMINO_DEFINE.物理 含熔点区间');
  has(M.AMINO_DEFINE.物理, '难溶于乙醇、乙醚', 'AMINO_DEFINE.物理 含难溶有机溶剂');
  has(M.AMINO_DEFINE.caveat, '双栏交错', 'AMINO_DEFINE.caveat 说明双栏');

  obj(M.AMINO_STRUCT, 'AMINO_STRUCT 是对象');
  eq(keysOf(M.AMINO_STRUCT), '对象,甘氨酸,丙氨酸,苯丙氨酸,谷氨酸,半胱氨酸,caveat', 'AMINO_STRUCT 键序列');
  eq(M.AMINO_STRUCT.对象, '常见氨基酸的结构简式', 'AMINO_STRUCT.对象');
  has(M.AMINO_STRUCT.甘氨酸, '氨基乙酸', 'AMINO_STRUCT.甘氨酸 含氨基乙酸');
  has(M.AMINO_STRUCT.甘氨酸, 'H2N—CH2—COOH', 'AMINO_STRUCT.甘氨酸 含结构简式');
  has(M.AMINO_STRUCT.丙氨酸, '2-氨基丙酸', 'AMINO_STRUCT.丙氨酸 含系统名');
  has(M.AMINO_STRUCT.丙氨酸, 'CH3—CH(NH2)—COOH', 'AMINO_STRUCT.丙氨酸 含结构简式');
  has(M.AMINO_STRUCT.苯丙氨酸, '2-氨基-3-苯基丙酸', 'AMINO_STRUCT.苯丙氨酸 含系统名');
  has(M.AMINO_STRUCT.谷氨酸, '2-氨基戊二酸', 'AMINO_STRUCT.谷氨酸 含系统名');
  has(M.AMINO_STRUCT.谷氨酸, 'HOOC—CH2—CH2—CH(NH2)—COOH', 'AMINO_STRUCT.谷氨酸 含结构简式');
  has(M.AMINO_STRUCT.半胱氨酸, '2-氨基-3-巯基丙酸', 'AMINO_STRUCT.半胱氨酸 含系统名');
  has(M.AMINO_STRUCT.半胱氨酸, 'HS—CH2—CH(NH2)—COOH', 'AMINO_STRUCT.半胱氨酸 含结构简式');
  has(M.AMINO_STRUCT.caveat, '按语义归位', 'AMINO_STRUCT.caveat 说明归位');

  obj(M.AMINO_AMPHOTERIC, 'AMINO_AMPHOTERIC 是对象');
  eq(keysOf(M.AMINO_AMPHOTERIC), '对象,依据,与酸,与碱,味精,caveat', 'AMINO_AMPHOTERIC 键序列');
  eq(M.AMINO_AMPHOTERIC.对象, '氨基酸的两性', 'AMINO_AMPHOTERIC.对象');
  has(M.AMINO_AMPHOTERIC.依据, '既含有羧基，又含有氨基', 'AMINO_AMPHOTERIC.依据 含两基团');
  has(M.AMINO_AMPHOTERIC.依据, '氨基是碱性基团', 'AMINO_AMPHOTERIC.依据 含氨基碱性');
  has(M.AMINO_AMPHOTERIC.依据, '两性化合物', 'AMINO_AMPHOTERIC.依据 含两性化合物');
  has(M.AMINO_AMPHOTERIC.与酸, 'HCl', 'AMINO_AMPHOTERIC.与酸 含 HCl');
  has(M.AMINO_AMPHOTERIC.与酸, '—NH3Cl', 'AMINO_AMPHOTERIC.与酸 含成盐基团');
  has(M.AMINO_AMPHOTERIC.与碱, 'NaOH', 'AMINO_AMPHOTERIC.与碱 含 NaOH');
  has(M.AMINO_AMPHOTERIC.与碱, '—COONa', 'AMINO_AMPHOTERIC.与碱 含成盐基团');
  has(M.AMINO_AMPHOTERIC.味精, '吴蕴初(1891—1953)', 'AMINO_AMPHOTERIC.味精 含吴蕴初与生卒年');
  has(M.AMINO_AMPHOTERIC.味精, '被 OCR 截断', 'AMINO_AMPHOTERIC.味精 声明截断');
  has(M.AMINO_AMPHOTERIC.caveat, '事实层不补出被截断的半句', 'AMINO_AMPHOTERIC.caveat 声明不补');

  obj(M.PEPTIDE_BOND, 'PEPTIDE_BOND 是对象');
  eq(keysOf(M.PEPTIDE_BOND), '对象,反应,肽键,二肽,多肽,肽链,蛋白质定义,caveat', 'PEPTIDE_BOND 键序列');
  eq(M.PEPTIDE_BOND.对象, '成肽反应与肽键', 'PEPTIDE_BOND.对象');
  has(M.PEPTIDE_BOND.反应, '可以相同，也可以不同', 'PEPTIDE_BOND.反应 含氨基酸可同可异');
  has(M.PEPTIDE_BOND.反应, '缩合脱去水', 'PEPTIDE_BOND.反应 含脱水缩合');
  has(M.PEPTIDE_BOND.反应, '发生成肽反应', 'PEPTIDE_BOND.反应 含成肽反应');
  has(M.PEPTIDE_BOND.肽键, '—CO—NH—', 'PEPTIDE_BOND.肽键 含肽键结构');
  has(M.PEPTIDE_BOND.二肽, '两个氨基酸分子缩合', 'PEPTIDE_BOND.二肽 含两分子缩合');
  has(M.PEPTIDE_BOND.二肽, '称为二肽', 'PEPTIDE_BOND.二肽 含二肽名');
  has(M.PEPTIDE_BOND.多肽, '三肽、四肽、五肽', 'PEPTIDE_BOND.多肽 含三到五肽');
  has(M.PEPTIDE_BOND.肽链, '多肽常呈链状，因此也叫肽链', 'PEPTIDE_BOND.肽链 含链状别名');
  has(M.PEPTIDE_BOND.肽链, '盘曲、折叠', 'PEPTIDE_BOND.肽链 含盘曲折叠');
  has(M.PEPTIDE_BOND.蛋白质定义, '10 000 以上', 'PEPTIDE_BOND.蛋白质定义 含相对分子质量门槛');
  has(M.PEPTIDE_BOND.蛋白质定义, '具有一定空间结构', 'PEPTIDE_BOND.蛋白质定义 含空间结构');
  has(M.PEPTIDE_BOND.caveat, 'R 与 R′ 分列错', 'PEPTIDE_BOND.caveat 说明结构式碎片');
}

/* ===== 7. 蛋白质常量 ===== */
{
  obj(M.PROTEIN_COMPOSE, 'PROTEIN_COMPOSE 是对象');
  eq(keysOf(M.PROTEIN_COMPOSE), '对象,定义,元素,种类,功能,caveat', 'PROTEIN_COMPOSE 键序列');
  eq(M.PROTEIN_COMPOSE.对象, '蛋白质的组成', 'PROTEIN_COMPOSE.对象');
  has(M.PROTEIN_COMPOSE.定义, '多种氨基酸通过肽键等相互连接', 'PROTEIN_COMPOSE.定义 含肽键连接');
  has(M.PROTEIN_COMPOSE.定义, '生物大分子', 'PROTEIN_COMPOSE.定义 含生物大分子');
  has(M.PROTEIN_COMPOSE.定义, '占细胞干重的一半以上', 'PROTEIN_COMPOSE.定义 含细胞干重占比');
  has(M.PROTEIN_COMPOSE.元素, 'C、H、O、N、S', 'PROTEIN_COMPOSE.元素 含五元素');
  has(M.PROTEIN_COMPOSE.元素, 'P、Fe、Zn、Cu', 'PROTEIN_COMPOSE.元素 含微量元素');
  has(M.PROTEIN_COMPOSE.种类, '超过 10 万种', 'PROTEIN_COMPOSE.种类 含 10 万种');
  has(M.PROTEIN_COMPOSE.功能, '与蛋白质的结构密切相关', 'PROTEIN_COMPOSE.功能 含结构决定功能');
  has(M.PROTEIN_COMPOSE.caveat, '非质量分数以外的推断', 'PROTEIN_COMPOSE.caveat 声明不推断');

  obj(M.PROTEIN_STRUCTURE, 'PROTEIN_STRUCTURE 是对象');
  eq(keysOf(M.PROTEIN_STRUCTURE), '对象,前提,一级,镰状细胞,二级,三级,四级,caveat', 'PROTEIN_STRUCTURE 键序列');
  eq(M.PROTEIN_STRUCTURE.对象, '蛋白质的结构', 'PROTEIN_STRUCTURE.对象');
  has(M.PROTEIN_STRUCTURE.前提, '氨基酸种类、数目及排列顺序', 'PROTEIN_STRUCTURE.前提 含三项');
  has(M.PROTEIN_STRUCTURE.前提, '特定的空间结构', 'PROTEIN_STRUCTURE.前提 含空间结构');
  has(M.PROTEIN_STRUCTURE.一级, '氨基酸单体的排列顺序', 'PROTEIN_STRUCTURE.一级 含排列顺序');
  has(M.PROTEIN_STRUCTURE.一级, '高级结构的基础', 'PROTEIN_STRUCTURE.一级 含高级结构基础');
  has(M.PROTEIN_STRUCTURE.一级, '决定性作用', 'PROTEIN_STRUCTURE.一级 含决定性作用');
  has(M.PROTEIN_STRUCTURE.镰状细胞, '谷氨酸会因遗传因素变成缬氨酸', 'PROTEIN_STRUCTURE.镰状细胞 含谷氨酸变缬氨酸');
  has(M.PROTEIN_STRUCTURE.镰状细胞, '镰刀状', 'PROTEIN_STRUCTURE.镰状细胞 含镰刀状');
  has(M.PROTEIN_STRUCTURE.镰状细胞, '镰状细胞贫血', 'PROTEIN_STRUCTURE.镰状细胞 含病名');
  has(M.PROTEIN_STRUCTURE.二级, '肽键中的氧原子与氢原子之间存在氢键', 'PROTEIN_STRUCTURE.二级 含肽键氢键');
  has(M.PROTEIN_STRUCTURE.二级, '盘绕或折叠', 'PROTEIN_STRUCTURE.二级 含盘绕折叠');
  has(M.PROTEIN_STRUCTURE.三级, '进一步盘曲折叠', 'PROTEIN_STRUCTURE.三级 含进一步折叠');
  has(M.PROTEIN_STRUCTURE.四级, '非共价键相互作用', 'PROTEIN_STRUCTURE.四级 含非共价键');
  has(M.PROTEIN_STRUCTURE.四级, '排列组装', 'PROTEIN_STRUCTURE.四级 含组装');
  has(M.PROTEIN_STRUCTURE.caveat, '图 4-9', 'PROTEIN_STRUCTURE.caveat 说明图未保留');

  obj(M.PROTEIN_NITROGEN, 'PROTEIN_NITROGEN 是对象');
  eq(keysOf(M.PROTEIN_NITROGEN), '对象,前提,换算,方法,caveat', 'PROTEIN_NITROGEN 键序列');
  eq(M.PROTEIN_NITROGEN.对象, '蛋白质含量的测定', 'PROTEIN_NITROGEN.对象');
  has(M.PROTEIN_NITROGEN.前提, '绝大部分氮元素来自蛋白质', 'PROTEIN_NITROGEN.前提 含氮来源');
  has(M.PROTEIN_NITROGEN.前提, '平均为 16%', 'PROTEIN_NITROGEN.前提 含含氮量 16%');
  has(M.PROTEIN_NITROGEN.换算, '1 g 氮元素大致相当于 6.25 g 蛋白质', 'PROTEIN_NITROGEN.换算 含 6.25 换算');
  has(M.PROTEIN_NITROGEN.方法, '氮元素的质量分数', 'PROTEIN_NITROGEN.方法 含质量分数');
  has(M.PROTEIN_NITROGEN.caveat, '共 2 句', 'PROTEIN_NITROGEN.caveat 说明句数');

  obj(M.PROTEIN_AMPHOTERIC, 'PROTEIN_AMPHOTERIC 是对象');
  eq(keysOf(M.PROTEIN_AMPHOTERIC), '对象,依据,结论,caveat', 'PROTEIN_AMPHOTERIC 键序列');
  eq(M.PROTEIN_AMPHOTERIC.对象, '蛋白质的两性', 'PROTEIN_AMPHOTERIC.对象');
  has(M.PROTEIN_AMPHOTERIC.依据, '两端必然存在着自由的氨基与羧基', 'PROTEIN_AMPHOTERIC.依据 含两端自由基团');
  has(M.PROTEIN_AMPHOTERIC.依据, '侧链中也往往存在酸性或碱性基团', 'PROTEIN_AMPHOTERIC.依据 含侧链基团');
  has(M.PROTEIN_AMPHOTERIC.结论, '也是两性分子', 'PROTEIN_AMPHOTERIC.结论 含两性分子');
  has(M.PROTEIN_AMPHOTERIC.结论, '既能与酸反应，又能与碱反应', 'PROTEIN_AMPHOTERIC.结论 含酸碱两反应');
  has(M.PROTEIN_AMPHOTERIC.caveat, '除此之外', 'PROTEIN_AMPHOTERIC.caveat 说明原文引出位置');

  obj(M.PROTEIN_HYDROLYZE, 'PROTEIN_HYDROLYZE 是对象');
  eq(keysOf(M.PROTEIN_HYDROLYZE), '对象,反应,体内,传统食品,caveat', 'PROTEIN_HYDROLYZE 键序列');
  eq(M.PROTEIN_HYDROLYZE.对象, '蛋白质的水解', 'PROTEIN_HYDROLYZE.对象');
  has(M.PROTEIN_HYDROLYZE.反应, '酸、碱或酶的作用', 'PROTEIN_HYDROLYZE.反应 含三条件');
  has(M.PROTEIN_HYDROLYZE.反应, '最终水解得到氨基酸', 'PROTEIN_HYDROLYZE.反应 含终产物');
  has(M.PROTEIN_HYDROLYZE.体内, '蛋白酶', 'PROTEIN_HYDROLYZE.体内 含蛋白酶');
  has(M.PROTEIN_HYDROLYZE.体内, '被肠壁吸收进入血液', 'PROTEIN_HYDROLYZE.体内 含吸收路径');
  has(M.PROTEIN_HYDROLYZE.体内, '重新合成人体所需要的蛋白质', 'PROTEIN_HYDROLYZE.体内 含重新合成');
  has(M.PROTEIN_HYDROLYZE.传统食品, '酱油、黄酱、豆豉、腐乳', 'PROTEIN_HYDROLYZE.传统食品 含四种传统食品');
  has(M.PROTEIN_HYDROLYZE.传统食品, '微生物发酵', 'PROTEIN_HYDROLYZE.传统食品 含发酵');
  has(M.PROTEIN_HYDROLYZE.caveat, '双栏交错', 'PROTEIN_HYDROLYZE.caveat 说明双栏');
}

/* ===== 8. 盐析 / 变性 / 显色 ===== */
{
  obj(M.PROTEIN_SALTING, 'PROTEIN_SALTING 是对象');
  eq(keysOf(M.PROTEIN_SALTING), '对象,定义,实验4_3,结论,提纯,caveat', 'PROTEIN_SALTING 键序列');
  eq(M.PROTEIN_SALTING.对象, '蛋白质的盐析', 'PROTEIN_SALTING.对象');
  has(M.PROTEIN_SALTING.定义, '少量的某些可溶性盐', 'PROTEIN_SALTING.定义 含少量盐促溶');
  has(M.PROTEIN_SALTING.定义, '硫酸铵、硫酸钠、氯化钠', 'PROTEIN_SALTING.定义 含三种盐');
  has(M.PROTEIN_SALTING.定义, '达到一定浓度时', 'PROTEIN_SALTING.定义 含浓度门槛');
  has(M.PROTEIN_SALTING.定义, '这种作用称为盐析', 'PROTEIN_SALTING.定义 含盐析命名');
  has(M.PROTEIN_SALTING.实验4_3, '饱和 (NH4)2SO4 溶液', 'PROTEIN_SALTING.实验4_3 含硫酸铵');
  has(M.PROTEIN_SALTING.实验4_3, '鸡蛋清溶液', 'PROTEIN_SALTING.实验4_3 含鸡蛋清');
  has(M.PROTEIN_SALTING.实验4_3, '再继续加入蒸馏水', 'PROTEIN_SALTING.实验4_3 含加水复溶步骤');
  has(M.PROTEIN_SALTING.结论, '可逆过程', 'PROTEIN_SALTING.结论 含可逆');
  has(M.PROTEIN_SALTING.结论, '并不影响其活性', 'PROTEIN_SALTING.结论 含不影响活性');
  has(M.PROTEIN_SALTING.提纯, '多次盐析和溶解', 'PROTEIN_SALTING.提纯 含多次盐析');
  has(M.PROTEIN_SALTING.提纯, '分离提纯蛋白质', 'PROTEIN_SALTING.提纯 含分离提纯');
  has(M.PROTEIN_SALTING.caveat, '图 4-10', 'PROTEIN_SALTING.caveat 说明图未保留');

  obj(M.PROTEIN_DENATURE, 'PROTEIN_DENATURE 是对象');
  eq(keysOf(M.PROTEIN_DENATURE), '对象,定义,物理因素,化学因素,实验4_4,结论,利用,防止,思考与讨论,caveat', 'PROTEIN_DENATURE 键序列');
  eq(M.PROTEIN_DENATURE.对象, '蛋白质的变性', 'PROTEIN_DENATURE.对象');
  has(M.PROTEIN_DENATURE.定义, '性质和生理功能发生改变', 'PROTEIN_DENATURE.定义 含性质功能改变');
  has(M.PROTEIN_DENATURE.定义, '称为蛋白质的变性', 'PROTEIN_DENATURE.定义 含变性命名');
  has(M.PROTEIN_DENATURE.物理因素, '加热、加压、搅拌、振荡', 'PROTEIN_DENATURE.物理因素 含前四项');
  has(M.PROTEIN_DENATURE.物理因素, '紫外线和放射线', 'PROTEIN_DENATURE.物理因素 含辐射');
  has(M.PROTEIN_DENATURE.化学因素, '强酸、强碱、重金属盐', 'PROTEIN_DENATURE.化学因素 含酸碱重金属盐');
  has(M.PROTEIN_DENATURE.化学因素, '乙醇、甲醛', 'PROTEIN_DENATURE.化学因素 含醇醛');
  has(M.PROTEIN_DENATURE.实验4_4, '硝酸银溶液和乙醇', 'PROTEIN_DENATURE.实验4_4 含硝酸银与乙醇');
  has(M.PROTEIN_DENATURE.实验4_4, '能否溶解', 'PROTEIN_DENATURE.实验4_4 含复溶检验');
  has(M.PROTEIN_DENATURE.结论, '不能重新溶解', 'PROTEIN_DENATURE.结论 含不可复溶');
  has(M.PROTEIN_DENATURE.结论, '失去原有的生理活性', 'PROTEIN_DENATURE.结论 含失活');
  has(M.PROTEIN_DENATURE.结论, '不可逆的变化', 'PROTEIN_DENATURE.结论 含不可逆');
  has(M.PROTEIN_DENATURE.利用, '有利于人体消化吸收', 'PROTEIN_DENATURE.利用 含加热促消化');
  has(M.PROTEIN_DENATURE.利用, '消毒防腐药', 'PROTEIN_DENATURE.利用 含消毒');
  has(M.PROTEIN_DENATURE.防止, '疫苗等生物制剂需要在低温下保存', 'PROTEIN_DENATURE.防止 含低温保存');
  has(M.PROTEIN_DENATURE.防止, '防晒护目', 'PROTEIN_DENATURE.防止 含防晒');
  has(M.PROTEIN_DENATURE.思考与讨论, '口服牛奶、蛋清或豆浆', 'PROTEIN_DENATURE.思考与讨论 含重金属中毒急救');
  has(M.PROTEIN_DENATURE.思考与讨论, '放射线可用于医疗器械灭菌', 'PROTEIN_DENATURE.思考与讨论 含放射线灭菌');
  has(M.PROTEIN_DENATURE.caveat, '图 4-11', 'PROTEIN_DENATURE.caveat 说明图未保留');

  obj(M.PROTEIN_COLOR, 'PROTEIN_COLOR 是对象');
  eq(keysOf(M.PROTEIN_COLOR), '对象,实验4_5,现象,条件,应用,caveat', 'PROTEIN_COLOR 键序列');
  eq(M.PROTEIN_COLOR.对象, '蛋白质的显色反应', 'PROTEIN_COLOR.对象');
  has(M.PROTEIN_COLOR.实验4_5, '5 滴浓硝酸', 'PROTEIN_COLOR.实验4_5 含浓硝酸用量');
  has(M.PROTEIN_COLOR.实验4_5, '加热', 'PROTEIN_COLOR.实验4_5 含加热');
  has(M.PROTEIN_COLOR.现象, '白色沉淀产生', 'PROTEIN_COLOR.现象 含白色沉淀');
  has(M.PROTEIN_COLOR.现象, '加热后沉淀变黄色', 'PROTEIN_COLOR.现象 含加热变黄');
  has(M.PROTEIN_COLOR.条件, '含有苯环的蛋白质均能发生这个反应', 'PROTEIN_COLOR.条件 含苯环条件');
  has(M.PROTEIN_COLOR.应用, '皮肤、指甲', 'PROTEIN_COLOR.应用 含皮肤指甲');
  has(M.PROTEIN_COLOR.应用, '蛋白质的分析检测', 'PROTEIN_COLOR.应用 含分析检测');
  has(M.PROTEIN_COLOR.caveat, '按语义补出', 'PROTEIN_COLOR.caveat 说明补字');
}

/* ===== 9. 胰岛素 / 烫发 / 酶 / 大豆 / 练习 ===== */
{
  obj(M.INSULIN, 'INSULIN 是对象');
  eq(keysOf(M.INSULIN), '对象,背景,测序,结构,A链,B链,我国,意义,脚注,caveat', 'INSULIN 键序列');
  eq(M.INSULIN.对象, '人工合成结晶牛胰岛素', 'INSULIN.对象');
  has(M.INSULIN.背景, '调节体内糖类、蛋白质和脂肪代谢', 'INSULIN.背景 含三项代谢调节');
  has(M.INSULIN.测序, '最先被确定氨基酸序列的蛋白质', 'INSULIN.测序 含最先测序');
  has(M.INSULIN.测序, '1955 年测定', 'INSULIN.测序 含 1955 年');
  has(M.INSULIN.结构, '21 个氨基酸形成的 A 链', 'INSULIN.结构 含 A 链 21 个');
  has(M.INSULIN.结构, '30 个氨基酸形成的 B 链', 'INSULIN.结构 含 B 链 30 个');
  has(M.INSULIN.结构, '二硫键(—S—S—)', 'INSULIN.结构 含二硫键');
  has(M.INSULIN.A链, 'Gly', 'INSULIN.A链 含三字母缩写');
  has(M.INSULIN.A链, 'Cys', 'INSULIN.A链 含半胱氨酸缩写');
  has(M.INSULIN.B链, 'Phe', 'INSULIN.B链 含苯丙氨酸缩写');
  has(M.INSULIN.我国, '1965 年首先合成了结晶牛胰岛素', 'INSULIN.我国 含 1965 年合成');
  has(M.INSULIN.我国, '中国科学院生物化学研究所', 'INSULIN.我国 含参与单位');
  has(M.INSULIN.意义, '与天然牛胰岛素完全一致', 'INSULIN.意义 含与天然一致');
  has(M.INSULIN.意义, '重要一步', 'INSULIN.意义 含意义表述');
  has(M.INSULIN.脚注, '1918—2013', 'INSULIN.脚注 含桑格生卒年');
  has(M.INSULIN.脚注, '1958 年和 1980 年两次获得诺贝尔化学奖', 'INSULIN.脚注 含两次诺奖');
  has(M.INSULIN.caveat, '图 4-13', 'INSULIN.caveat 说明图注');

  obj(M.HAIR_PERM, 'HAIR_PERM 是对象');
  eq(keysOf(M.HAIR_PERM), '对象,成分,还原,固定,损害,caveat', 'HAIR_PERM 键序列');
  eq(M.HAIR_PERM.对象, '烫发的原理', 'HAIR_PERM.对象');
  has(M.HAIR_PERM.成分, '角蛋白', 'HAIR_PERM.成分 含角蛋白');
  has(M.HAIR_PERM.成分, '二硫键(—S—S—)', 'HAIR_PERM.成分 含二硫键');
  has(M.HAIR_PERM.成分, '维持头发弹性和形状', 'HAIR_PERM.成分 含弹性形状');
  has(M.HAIR_PERM.还原, '二硫键断裂', 'HAIR_PERM.还原 含断键');
  has(M.HAIR_PERM.还原, '游离的巯基(—SH)', 'HAIR_PERM.还原 含巯基');
  has(M.HAIR_PERM.固定, '卷曲或拉直', 'HAIR_PERM.固定 含卷曲拉直');
  has(M.HAIR_PERM.固定, '生成新的二硫键', 'HAIR_PERM.固定 含新二硫键');
  has(M.HAIR_PERM.固定, '形状得以固定', 'HAIR_PERM.固定 含形状固定');
  has(M.HAIR_PERM.损害, '频繁烫发会对头发造成一定程度的损害', 'HAIR_PERM.损害 含损害提示');
  has(M.HAIR_PERM.caveat, '首字被 OCR 截断', 'HAIR_PERM.caveat 声明截断');

  obj(M.ENZYME, 'ENZYME 是对象');
  eq(keysOf(M.ENZYME), '对象,背景,条件,定义,作用,高效,温和,专一,应用,caveat', 'ENZYME 键序列');
  eq(M.ENZYME.对象, '酶', 'ENZYME.对象');
  has(M.ENZYME.背景, '化工厂', 'ENZYME.背景 含化工厂比喻');
  has(M.ENZYME.条件, '温和条件', 'ENZYME.条件 含温和条件');
  has(M.ENZYME.条件, '生物催化剂', 'ENZYME.条件 含生物催化剂');
  has(M.ENZYME.定义, '由细胞产生的', 'ENZYME.定义 含细胞产生');
  has(M.ENZYME.定义, '具有催化作用', 'ENZYME.定义 含催化作用');
  has(M.ENZYME.定义, '绝大多数是蛋白质', 'ENZYME.定义 含绝大多数是蛋白质');
  has(M.ENZYME.作用, '新陈代谢', 'ENZYME.作用 含新陈代谢');
  has(M.ENZYME.高效, '一般是普通催化剂的 107 倍', 'ENZYME.高效 含 107 倍');
  has(M.ENZYME.温和, '接近体温和中性', 'ENZYME.温和 含体温中性');
  has(M.ENZYME.温和, '超过适宜的温度时，酶将失去活性', 'ENZYME.温和 含高温失活');
  has(M.ENZYME.专一, '高度的专一性', 'ENZYME.专一 含专一性');
  has(M.ENZYME.专一, '蛋白酶只能催化蛋白质的水解', 'ENZYME.专一 含蛋白酶举例');
  has(M.ENZYME.专一, '淀粉酶只对淀粉和糖原等多糖', 'ENZYME.专一 含淀粉酶举例');
  has(M.ENZYME.应用, '医药、制革', 'ENZYME.应用 含蛋白酶应用');
  has(M.ENZYME.应用, '食品、发酵、纺织', 'ENZYME.应用 含淀粉酶应用');
  has(M.ENZYME.caveat, '上标在 OCR 中丢失', 'ENZYME.caveat 声明上标丢失');

  obj(M.SOYBEAN, 'SOYBEAN 是对象');
  eq(keysOf(M.SOYBEAN), '对象,目的,任务,讨论,caveat', 'SOYBEAN 键序列');
  eq(M.SOYBEAN.对象, '大豆资源的开发和利用', 'SOYBEAN.对象');
  has(M.SOYBEAN.目的, '原产于我国', 'SOYBEAN.目的 含原产我国');
  has(M.SOYBEAN.目的, '主要成分和综合利用途径', 'SOYBEAN.目的 含成分与途径');
  has(M.SOYBEAN.任务, '了解大豆的化学成分', 'SOYBEAN.任务 含查化学成分');
  has(M.SOYBEAN.讨论, '用图示的形式展示大豆的综合利用途径', 'SOYBEAN.讨论 含图示途径');
  has(M.SOYBEAN.讨论, '开发与综合利用的建议', 'SOYBEAN.讨论 含提建议');
  has(M.SOYBEAN.caveat, '研究与实践', 'SOYBEAN.caveat 说明栏目名');

  obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
  eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
  eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
  arr(M.SECTION2_EXERCISES.items, 'SECTION2_EXERCISES.items 是非空数组');
  eq(M.SECTION2_EXERCISES.items.length, 9, 'SECTION2_EXERCISES.items 共 9 题');
  has(M.SECTION2_EXERCISES.items[0], '不是蛋白质的主要组成元素', 'SECTION2_EXERCISES.items[0] 题干');
  has(M.SECTION2_EXERCISES.caveat, '四个选项在 OCR 中丢失', 'SECTION2_EXERCISES.caveat 说明选项缺失');
}

/* ===== 10. 核酸常量 ===== */
{
  obj(M.NUCLEIC_DEFINE, 'NUCLEIC_DEFINE 是对象');
  eq(keysOf(M.NUCLEIC_DEFINE), '对象,名称,分类,遗传,作用,caveat', 'NUCLEIC_DEFINE 键序列');
  eq(M.NUCLEIC_DEFINE.对象, '核酸', 'NUCLEIC_DEFINE.对象');
  has(M.NUCLEIC_DEFINE.名称, '最早在细胞核中发现', 'NUCLEIC_DEFINE.名称 含细胞核发现');
  has(M.NUCLEIC_DEFINE.名称, '具有酸性', 'NUCLEIC_DEFINE.名称 含酸性');
  has(M.NUCLEIC_DEFINE.分类, '戊糖的不同', 'NUCLEIC_DEFINE.分类 含分类依据');
  has(M.NUCLEIC_DEFINE.分类, '脱氧核糖核酸(DNA)', 'NUCLEIC_DEFINE.分类 含 DNA');
  has(M.NUCLEIC_DEFINE.分类, '核糖核酸(RNA)', 'NUCLEIC_DEFINE.分类 含 RNA');
  has(M.NUCLEIC_DEFINE.遗传, '遗传信息的携带者', 'NUCLEIC_DEFINE.遗传 含遗传信息携带者');
  has(M.NUCLEIC_DEFINE.遗传, '绝大多数生物体的遗传物质是 DNA', 'NUCLEIC_DEFINE.遗传 含绝大多数是 DNA');
  has(M.NUCLEIC_DEFINE.遗传, '少数生物体的遗传物质是 RNA', 'NUCLEIC_DEFINE.遗传 含少数是 RNA');
  has(M.NUCLEIC_DEFINE.作用, '生长、繁殖、遗传和变异', 'NUCLEIC_DEFINE.作用 含四类生命现象');
  has(M.NUCLEIC_DEFINE.caveat, '散落于正文行间', 'NUCLEIC_DEFINE.caveat 说明英文词条散落');

  obj(M.NUCLEIC_COMPOSE, 'NUCLEIC_COMPOSE 是对象');
  eq(keysOf(M.NUCLEIC_COMPOSE), '对象,相对分子质量,水解,逐级,组成,戊糖,脚注,caveat', 'NUCLEIC_COMPOSE 键序列');
  eq(M.NUCLEIC_COMPOSE.对象, '核酸的组成', 'NUCLEIC_COMPOSE.对象');
  has(M.NUCLEIC_COMPOSE.相对分子质量, '相对分子质量可达上百万', 'NUCLEIC_COMPOSE.相对分子质量 含上百万');
  has(M.NUCLEIC_COMPOSE.水解, '许多核苷酸单体形成的聚合物', 'NUCLEIC_COMPOSE.水解 含核苷酸单体');
  has(M.NUCLEIC_COMPOSE.逐级, '核苷酸进一步水解得到磷酸和核苷', 'NUCLEIC_COMPOSE.逐级 含第一级水解');
  has(M.NUCLEIC_COMPOSE.逐级, '核苷继续水解得到戊糖和碱基', 'NUCLEIC_COMPOSE.逐级 含第二级水解');
  has(M.NUCLEIC_COMPOSE.组成, '磷酸、戊糖和碱基', 'NUCLEIC_COMPOSE.组成 含三组分');
  has(M.NUCLEIC_COMPOSE.戊糖, '核糖或脱氧核糖', 'NUCLEIC_COMPOSE.戊糖 含两种戊糖');
  has(M.NUCLEIC_COMPOSE.戊糖, '均以环状结构存在于核酸中', 'NUCLEIC_COMPOSE.戊糖 含环状结构');
  has(M.NUCLEIC_COMPOSE.脚注, '苷是糖苷的简称', 'NUCLEIC_COMPOSE.脚注 含苷定义');
  has(M.NUCLEIC_COMPOSE.脚注, '生物体中的单糖主要以环状结构的形式存在', 'NUCLEIC_COMPOSE.脚注 含单糖环状');
  has(M.NUCLEIC_COMPOSE.caveat, '图 4-15', 'NUCLEIC_COMPOSE.caveat 说明图未保留');

  obj(M.BASE, 'BASE 是对象');
  eq(keysOf(M.BASE), '对象,定义,RNA碱基,DNA碱基,caveat', 'BASE 键序列');
  eq(M.BASE.对象, '碱基', 'BASE.对象');
  has(M.BASE.定义, '具有碱性的杂环有机化合物', 'BASE.定义 含碱性杂环');
  has(M.BASE.RNA碱基, '腺嘌呤、鸟嘌呤、胞嘧啶和尿嘧啶', 'BASE.RNA碱基 含四种碱基');
  has(M.BASE.RNA碱基, 'A、G、C、U', 'BASE.RNA碱基 含四字母');
  has(M.BASE.DNA碱基, '腺嘌呤、鸟嘌呤、胞嘧啶和胸腺嘧啶', 'BASE.DNA碱基 含四种碱基');
  has(M.BASE.DNA碱基, '用字母 T 表示', 'BASE.DNA碱基 含 T 字母');
  has(M.BASE.caveat, '未作对比归纳', 'BASE.caveat 声明不归纳');

  obj(M.NUCLEOTIDE, 'NUCLEOTIDE 是对象');
  eq(keysOf(M.NUCLEOTIDE), '对象,核苷,核苷酸,聚合,方向,思考与讨论,caveat', 'NUCLEOTIDE 键序列');
  eq(M.NUCLEOTIDE.对象, '核苷与核苷酸', 'NUCLEOTIDE.对象');
  has(M.NUCLEOTIDE.核苷, '碱基与戊糖缩合形成核苷', 'NUCLEOTIDE.核苷 含缩合');
  has(M.NUCLEOTIDE.核苷酸, '核苷与磷酸缩合', 'NUCLEOTIDE.核苷酸 含磷酸缩合');
  has(M.NUCLEOTIDE.核苷酸, '组成核酸的基本单元', 'NUCLEOTIDE.核苷酸 含基本单元');
  has(M.NUCLEOTIDE.聚合, '核苷酸缩合聚合可以得到核酸', 'NUCLEOTIDE.聚合 含缩合聚合');
  has(M.NUCLEOTIDE.方向, '缩合聚合', 'NUCLEOTIDE.方向 含聚合方向');
  has(M.NUCLEOTIDE.方向, '水解', 'NUCLEOTIDE.方向 含水解方向');
  has(M.NUCLEOTIDE.思考与讨论, '生产核酸类药物的中间体', 'NUCLEOTIDE.思考与讨论 含药物中间体');
  has(M.NUCLEOTIDE.思考与讨论, '找出戊糖、碱基和磷酸所对应的部分', 'NUCLEOTIDE.思考与讨论 含任务要求');
  has(M.NUCLEOTIDE.caveat, '单字符碎片', 'NUCLEOTIDE.caveat 说明结构式碎片');

  obj(M.ATP, 'ATP 是对象');
  eq(keysOf(M.ATP), '对象,生成,水解,功能,结构,高能键,循环,caveat', 'ATP 键序列');
  eq(M.ATP.对象, '腺苷三磷酸', 'ATP.对象');
  has(M.ATP.生成, '核糖可与腺嘌呤形成腺嘌呤核苷', 'ATP.生成 含核苷生成');
  has(M.ATP.生成, 'AMP，腺嘌呤核苷酸，又称腺苷酸', 'ATP.生成 含 AMP 别名');
  has(M.ATP.生成, 'ADP，腺苷二磷酸', 'ATP.生成 含 ADP');
  has(M.ATP.生成, 'ATP，腺苷三磷酸', 'ATP.生成 含 ATP');
  has(M.ATP.水解, 'ATP 逐步水解可以生成 ADP 和 AMP', 'ATP.水解 含逐步水解');
  has(M.ATP.功能, '细胞生命活动所需能量的直接来源', 'ATP.功能 含能量直接来源');
  has(M.ATP.功能, '被 OCR 截断', 'ATP.功能 声明末字截断');
  has(M.ATP.结构, '磷酸与核糖之间通过磷酯键连接', 'ATP.结构 含磷酯键');
  has(M.ATP.结构, '磷酸与磷酸之间则形成磷酸酐键', 'ATP.结构 含磷酸酐键');
  has(M.ATP.高能键, 'ATP 水解时会发生断裂', 'ATP.高能键 含水解断裂');
  has(M.ATP.高能键, '也被称为高能磷酸键', 'ATP.高能键 含高能磷酸键命名');
  has(M.ATP.循环, '光合作用和动物体内食物氧化分解提供的能量', 'ATP.循环 含两条供能途径');
  has(M.ATP.循环, 'ADP 与磷酸重新反应合成 ATP', 'ATP.循环 含再合成');
  has(M.ATP.caveat, '图 4-16', 'ATP.caveat 说明图未保留');
}

/* ===== 11. DNA / RNA / 功能 / PCR / 练习 ===== */
{
  obj(M.DNA_STRUCTURE, 'DNA_STRUCTURE 是对象');
  eq(keysOf(M.DNA_STRUCTURE), '对象,模型,两条链,内外侧,配对,磷酯键,类比,caveat', 'DNA_STRUCTURE 键序列');
  eq(M.DNA_STRUCTURE.对象, 'DNA 的结构', 'DNA_STRUCTURE.对象');
  has(M.DNA_STRUCTURE.模型, '1953 年', 'DNA_STRUCTURE.模型 含 1953 年');
  has(M.DNA_STRUCTURE.模型, 'X 射线衍射数据', 'DNA_STRUCTURE.模型 含 X 射线衍射');
  has(M.DNA_STRUCTURE.模型, '双螺旋结构模型', 'DNA_STRUCTURE.模型 含双螺旋模型');
  has(M.DNA_STRUCTURE.两条链, '两条多聚核苷酸链', 'DNA_STRUCTURE.两条链 含两条链');
  has(M.DNA_STRUCTURE.两条链, '平行盘绕', 'DNA_STRUCTURE.两条链 含平行盘绕');
  has(M.DNA_STRUCTURE.内外侧, '脱氧核糖和磷酸交替连接', 'DNA_STRUCTURE.内外侧 含糖磷酸交替');
  has(M.DNA_STRUCTURE.内外侧, '排列在外侧，碱基排列在内侧', 'DNA_STRUCTURE.内外侧 含内外分布');
  has(M.DNA_STRUCTURE.配对, '氢键作用', 'DNA_STRUCTURE.配对 含氢键');
  has(M.DNA_STRUCTURE.配对, '腺嘌呤(A)与胸腺嘧啶(T)配对', 'DNA_STRUCTURE.配对 含 A-T');
  has(M.DNA_STRUCTURE.配对, '鸟嘌呤(G)与胞嘧啶(C)配对', 'DNA_STRUCTURE.配对 含 G-C');
  has(M.DNA_STRUCTURE.配对, '碱基互补配对原则', 'DNA_STRUCTURE.配对 含互补配对原则');
  has(M.DNA_STRUCTURE.磷酯键, '核苷酸之间通过磷酯键连接', 'DNA_STRUCTURE.磷酯键 含磷酯键');
  has(M.DNA_STRUCTURE.类比, '请类比蛋白质的结构', 'DNA_STRUCTURE.类比 含类比题干');
  has(M.DNA_STRUCTURE.类比, '分别对应蛋白质的哪些部分', 'DNA_STRUCTURE.类比 含对应任务');
  has(M.DNA_STRUCTURE.caveat, '图 4-17', 'DNA_STRUCTURE.caveat 说明图未保留');

  obj(M.RNA_STRUCTURE, 'RNA_STRUCTURE 是对象');
  eq(keysOf(M.RNA_STRUCTURE), '对象,组成,形状,caveat', 'RNA_STRUCTURE 键序列');
  eq(M.RNA_STRUCTURE.对象, 'RNA 的结构', 'RNA_STRUCTURE.对象');
  has(M.RNA_STRUCTURE.组成, '核糖替代了脱氧核糖', 'RNA_STRUCTURE.组成 含核糖替代');
  has(M.RNA_STRUCTURE.组成, '尿嘧啶(U)替代了胸腺嘧啶(T)', 'RNA_STRUCTURE.组成 含 U 替代 T');
  has(M.RNA_STRUCTURE.形状, '单链状结构', 'RNA_STRUCTURE.形状 含单链');
  has(M.RNA_STRUCTURE.形状, '比 DNA 分子小得多', 'RNA_STRUCTURE.形状 含比 DNA 小');
  has(M.RNA_STRUCTURE.caveat, '双栏交错', 'RNA_STRUCTURE.caveat 说明双栏');

  obj(M.NUCLEIC_FUNCTION, 'NUCLEIC_FUNCTION 是对象');
  eq(keysOf(M.NUCLEIC_FUNCTION), '对象,载体,基因,RNA,复制,传递,我国,意义,caveat', 'NUCLEIC_FUNCTION 键序列');
  eq(M.NUCLEIC_FUNCTION.对象, '核酸的生物功能', 'NUCLEIC_FUNCTION.对象');
  has(M.NUCLEIC_FUNCTION.载体, '遗传信息的载体', 'NUCLEIC_FUNCTION.载体 含载体');
  has(M.NUCLEIC_FUNCTION.基因, '有一定碱基排列顺序的 DNA 片段', 'NUCLEIC_FUNCTION.基因 含 DNA 片段');
  has(M.NUCLEIC_FUNCTION.基因, '被称为基因', 'NUCLEIC_FUNCTION.基因 含基因命名');
  has(M.NUCLEIC_FUNCTION.基因, '决定了生物体的一系列性状', 'NUCLEIC_FUNCTION.基因 含决定性状');
  has(M.NUCLEIC_FUNCTION.RNA, '参与遗传信息的传递过程', 'NUCLEIC_FUNCTION.RNA 含传递过程');
  has(M.NUCLEIC_FUNCTION.复制, '两条链解开后作为母链模板', 'NUCLEIC_FUNCTION.复制 含母链模板');
  has(M.NUCLEIC_FUNCTION.复制, '合成一段与母链互补的子链', 'NUCLEIC_FUNCTION.复制 含子链');
  has(M.NUCLEIC_FUNCTION.传递, '通过 DNA 复制被精确地传递给下一代', 'NUCLEIC_FUNCTION.传递 含精确传递');
  has(M.NUCLEIC_FUNCTION.传递, '控制蛋白质的合成来影响生物体的性状', 'NUCLEIC_FUNCTION.传递 含控制蛋白合成');
  has(M.NUCLEIC_FUNCTION.我国, '1981 年', 'NUCLEIC_FUNCTION.我国 含 1981 年');
  has(M.NUCLEIC_FUNCTION.我国, '酵母丙氨酸转移核糖核酸', 'NUCLEIC_FUNCTION.我国 含人工合成核酸');
  has(M.NUCLEIC_FUNCTION.我国, '1999 年', 'NUCLEIC_FUNCTION.我国 含 1999 年');
  has(M.NUCLEIC_FUNCTION.我国, '唯一发展中国家', 'NUCLEIC_FUNCTION.我国 含唯一发展中国家');
  has(M.NUCLEIC_FUNCTION.我国, '2002 年', 'NUCLEIC_FUNCTION.我国 含 2002 年');
  has(M.NUCLEIC_FUNCTION.我国, '水稻基因组图谱', 'NUCLEIC_FUNCTION.我国 含水稻基因组');
  has(M.NUCLEIC_FUNCTION.意义, '提高疾病诊断和治疗水平', 'NUCLEIC_FUNCTION.意义 含诊疗水平');
  has(M.NUCLEIC_FUNCTION.caveat, '图 4-20', 'NUCLEIC_FUNCTION.caveat 说明图未保留');

  obj(M.PCR, 'PCR 是对象');
  eq(keysOf(M.PCR), '对象,定义,材料,应用,caveat', 'PCR 键序列');
  eq(M.PCR.对象, '聚合酶链反应', 'PCR.对象');
  has(M.PCR.定义, 'polymerase chain reaction', 'PCR.定义 含英文全称');
  has(M.PCR.定义, '在生物体外扩增 DNA 片段', 'PCR.定义 含体外扩增');
  has(M.PCR.定义, '可使痕量的 DNA 扩增几百万倍', 'PCR.定义 含几百万倍');
  has(M.PCR.材料, '毛发、血液和古生物残骸', 'PCR.材料 含三类材料');
  has(M.PCR.材料, '痕量 DNA', 'PCR.材料 含痕量 DNA');
  has(M.PCR.应用, '自动化 PCR 仪', 'PCR.应用 含自动化仪器');
  has(M.PCR.应用, '传染病、遗传病和恶性肿瘤的诊断', 'PCR.应用 含三类诊断');
  has(M.PCR.应用, '司法鉴定和考古研究', 'PCR.应用 含司法考古');
  has(M.PCR.caveat, '首字被 OCR 截断', 'PCR.caveat 声明截断');

  obj(M.SECTION3_EXERCISES, 'SECTION3_EXERCISES 是对象');
  eq(keysOf(M.SECTION3_EXERCISES), '对象,items,caveat', 'SECTION3_EXERCISES 键序列');
  eq(M.SECTION3_EXERCISES.对象, '第三节 练习与应用', 'SECTION3_EXERCISES.对象');
  arr(M.SECTION3_EXERCISES.items, 'SECTION3_EXERCISES.items 是非空数组');
  eq(M.SECTION3_EXERCISES.items.length, 4, 'SECTION3_EXERCISES.items 共 4 题');
  has(M.SECTION3_EXERCISES.items[0], '核酸是由（ ）单体形成的生物大分子', 'SECTION3_EXERCISES.items[0] 题干');
  has(M.SECTION3_EXERCISES.items[0], '分为（ ）和（ ）', 'SECTION3_EXERCISES.items[0] 含分类空位');
  has(M.SECTION3_EXERCISES.caveat, '空格在 OCR 中全部丢失', 'SECTION3_EXERCISES.caveat 说明空位丢失');
}

/* ===== 12. 全章综合常量 ===== */
{
  obj(M.INTEGRATION, 'INTEGRATION 是对象');
  eq(keysOf(M.INTEGRATION), '对象,糖类,蛋白质,核酸,caveat', 'INTEGRATION 键序列');
  eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
  has(M.INTEGRATION.糖类, '多羟基醛、多羟基酮和它们的脱水缩合物', 'INTEGRATION.糖类 含结构定义');
  has(M.INTEGRATION.糖类, '生物体所需能量的主要来源', 'INTEGRATION.糖类 含能量来源');
  has(M.INTEGRATION.糖类, '纤维素', 'INTEGRATION.糖类 含纤维素标签');
  has(M.INTEGRATION.蛋白质, '氨基酸通过肽键相互连接', 'INTEGRATION.蛋白质 含肽键连接');
  has(M.INTEGRATION.蛋白质, '肽键', 'INTEGRATION.蛋白质 含肽键标签');
  has(M.INTEGRATION.核酸, '核苷酸单体形成的聚合物', 'INTEGRATION.核酸 含核苷酸单体');
  has(M.INTEGRATION.核酸, '双螺旋结构', 'INTEGRATION.核酸 含双螺旋标签');
  has(M.INTEGRATION.核酸, '碱基互补配对原则', 'INTEGRATION.核酸 含互补配对标签');
  has(M.INTEGRATION.caveat, '无法恢复框图的连线关系', 'INTEGRATION.caveat 声明不重建框图');
  has(M.INTEGRATION.caveat, '不重建框图结构', 'INTEGRATION.caveat 声明只照录标签');

  obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
  eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
  eq(M.REVIEW_EXERCISES.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
  arr(M.REVIEW_EXERCISES.items, 'REVIEW_EXERCISES.items 是非空数组');
  eq(M.REVIEW_EXERCISES.items.length, 12, 'REVIEW_EXERCISES.items 共 12 题');
  has(M.REVIEW_EXERCISES.items[0], '不属于高分子', 'REVIEW_EXERCISES.items[0] 题干');
  has(M.REVIEW_EXERCISES.items[4], '乙醇的体积分数为 75% 的医用酒精', 'REVIEW_EXERCISES.items[4] 含 75% 酒精');
  has(M.REVIEW_EXERCISES.items[6], 'CaHbOcNd', 'REVIEW_EXERCISES.items[6] 含多肽分子式');
  has(M.REVIEW_EXERCISES.items[6], '天冬氨酸', 'REVIEW_EXERCISES.items[6] 含天冬氨酸');
  has(M.REVIEW_EXERCISES.items[8], '葡萄糖、蔗糖和淀粉', 'REVIEW_EXERCISES.items[8] 含三种糖区分');
  has(M.REVIEW_EXERCISES.items[10], 'C9H11O2N', 'REVIEW_EXERCISES.items[10] 含分子式');
  has(M.REVIEW_EXERCISES.items[11], '木糖', 'REVIEW_EXERCISES.items[11] 含木糖');
  has(M.REVIEW_EXERCISES.items[11], '糠醛', 'REVIEW_EXERCISES.items[11] 含糠醛');
  has(M.REVIEW_EXERCISES.caveat, 'B、C 在 OCR 中丢失', 'REVIEW_EXERCISES.caveat 说明选项缺失');

  obj(M.EXPERIMENT_3, 'EXPERIMENT_3 是对象');
  eq(keysOf(M.EXPERIMENT_3), '对象,目的,用品,葡萄糖,蔗糖,淀粉,问题与讨论,caveat', 'EXPERIMENT_3 键序列');
  eq(M.EXPERIMENT_3.对象, '实验活动 3 糖类的性质', 'EXPERIMENT_3.对象');
  has(M.EXPERIMENT_3.目的, '加深对葡萄糖、蔗糖和淀粉等代表性糖类物质性质的认识', 'EXPERIMENT_3.目的 含第一目的');
  has(M.EXPERIMENT_3.目的, '糖类还原性的检验方法', 'EXPERIMENT_3.目的 含第二目的');
  has(M.EXPERIMENT_3.用品, '试管、烧杯、胶头滴管', 'EXPERIMENT_3.用品 含仪器');
  has(M.EXPERIMENT_3.用品, '2% AgNO3 溶液', 'EXPERIMENT_3.用品 含硝酸银');
  has(M.EXPERIMENT_3.用品, '5% CuSO4 溶液', 'EXPERIMENT_3.用品 含硫酸铜');
  has(M.EXPERIMENT_3.葡萄糖, '银氨溶液', 'EXPERIMENT_3.葡萄糖 含银氨溶液');
  has(M.EXPERIMENT_3.葡萄糖, '水浴中加热', 'EXPERIMENT_3.葡萄糖 含水浴加热');
  has(M.EXPERIMENT_3.蔗糖, '10% H2SO4 溶液', 'EXPERIMENT_3.蔗糖 含硫酸催化');
  has(M.EXPERIMENT_3.蔗糖, '至溶液呈碱性', 'EXPERIMENT_3.蔗糖 含中和至碱性');
  has(M.EXPERIMENT_3.淀粉, '加热煮沸', 'EXPERIMENT_3.淀粉 含煮沸');
  has(M.EXPERIMENT_3.淀粉, '新制备的 Cu(OH)2', 'EXPERIMENT_3.淀粉 含新制氢氧化铜');
  has(M.EXPERIMENT_3.问题与讨论, '判断这三种糖是否属于还原糖', 'EXPERIMENT_3.问题与讨论 含还原糖判断');
  has(M.EXPERIMENT_3.问题与讨论, '急救患者补充能量时，一般使用葡萄糖溶液', 'EXPERIMENT_3.问题与讨论 含急救用葡萄糖');
  has(M.EXPERIMENT_3.caveat, '未给实验现象与结论', 'EXPERIMENT_3.caveat 声明不补现象');

  obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
  eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,首行页眉,节标题,英文词条,结构式碎片,双栏交错,方程式缺箭头,图未保留,上标丢失,栏目图注混排,选项残缺,脚注,末尾状态,caveat', 'TEXT_BOUNDARY 键序列');
  eq(M.TEXT_BOUNDARY.对象, '第四章文本边界', 'TEXT_BOUNDARY.对象');
  has(M.TEXT_BOUNDARY.行数, '781 行', 'TEXT_BOUNDARY.行数 为 781 行');
  has(M.TEXT_BOUNDARY.行数, '复习与提高 12 题', 'TEXT_BOUNDARY.行数 含复习题数');
  has(M.TEXT_BOUNDARY.行数, '实验活动 3', 'TEXT_BOUNDARY.行数 含实验活动');
  has(M.TEXT_BOUNDARY.首行页眉, '章号与章名之间无空格', 'TEXT_BOUNDARY.首行页眉 含无空格');
  has(M.TEXT_BOUNDARY.节标题, '第一节 糖类', 'TEXT_BOUNDARY.节标题 含第一节');
  has(M.TEXT_BOUNDARY.节标题, '第二节 蛋白质', 'TEXT_BOUNDARY.节标题 含第二节');
  has(M.TEXT_BOUNDARY.节标题, '第三节 核酸', 'TEXT_BOUNDARY.节标题 含第三节');
  has(M.TEXT_BOUNDARY.英文词条, 'saccharide', 'TEXT_BOUNDARY.英文词条 含 saccharide');
  has(M.TEXT_BOUNDARY.英文词条, 'deoxyribonucleic acid (DNA)', 'TEXT_BOUNDARY.英文词条 含 DNA 全称');
  has(M.TEXT_BOUNDARY.英文词条, '共 20 个', 'TEXT_BOUNDARY.英文词条 共 20 个');
  has(M.TEXT_BOUNDARY.结构式碎片, '无法重建', 'TEXT_BOUNDARY.结构式碎片 含无法重建');
  has(M.TEXT_BOUNDARY.结构式碎片, '五种氨基酸', 'TEXT_BOUNDARY.结构式碎片 含五种氨基酸');
  has(M.TEXT_BOUNDARY.双栏交错, '共 12 处', 'TEXT_BOUNDARY.双栏交错 共 12 处');
  has(M.TEXT_BOUNDARY.双栏交错, '烫发的原理', 'TEXT_BOUNDARY.双栏交错 含烫发栏目');
  has(M.TEXT_BOUNDARY.方程式缺箭头, '共 6 处', 'TEXT_BOUNDARY.方程式缺箭头 共 6 处');
  has(M.TEXT_BOUNDARY.方程式缺箭头, '成肽反应', 'TEXT_BOUNDARY.方程式缺箭头 含成肽反应');
  has(M.TEXT_BOUNDARY.图未保留, '图 4-1 至图 4-20', 'TEXT_BOUNDARY.图未保留 含图号范围');
  has(M.TEXT_BOUNDARY.上标丢失, '107 倍', 'TEXT_BOUNDARY.上标丢失 含 107 倍');
  has(M.TEXT_BOUNDARY.栏目图注混排, '直链淀粉和支链淀粉的结构示意图', 'TEXT_BOUNDARY.栏目图注混排 含图注');
  has(M.TEXT_BOUNDARY.选项残缺, '第 1、2、3、4 题', 'TEXT_BOUNDARY.选项残缺 含题号');
  has(M.TEXT_BOUNDARY.脚注, '共 4 条', 'TEXT_BOUNDARY.脚注 共 4 条');
  has(M.TEXT_BOUNDARY.脚注, '第 21 行', 'TEXT_BOUNDARY.脚注 含行号');
  has(M.TEXT_BOUNDARY.末尾状态, '第 781 行为', 'TEXT_BOUNDARY.末尾状态 含末尾行号');
  has(M.TEXT_BOUNDARY.末尾状态, '问题和讨论', 'TEXT_BOUNDARY.末尾状态 含结束位置');
  has(M.TEXT_BOUNDARY.caveat, '本章无数据表格', 'TEXT_BOUNDARY.caveat 含无表格说明');
}

/* ===== 13. layerOf（LF 与 Q4 两套键序列） ===== */
{
  ok(typeof M.layerOf === 'function', 'layerOf 是函数');
  const LF_CASES = [
    ['糖类层', '糖类层'], ['糖类', '糖类层'], ['糖', '糖类层'],
    ['肽层', '肽层'], ['蛋白质', '肽层'], ['氨基酸', '肽层'], ['多肽', '肽层'],
    ['核酸层', '核酸层'], ['核酸', '核酸层'], ['DNA', '核酸层'], ['RNA', '核酸层'],
  ];
  for (const [q, o] of LF_CASES) {
    const r = M.layerOf(q);
    obj(r, 'layerOf(' + q + ') 返回对象');
    eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列为 LF 四字段');
    eq(r.层, o, 'layerOf(' + q + ').层');
    str(r.核心问题, 'layerOf(' + q + ').核心问题');
    str(r.判据, 'layerOf(' + q + ').判据');
    str(r.边界, 'layerOf(' + q + ').边界');
  }
  // Q4 例外分支：三层/划分/分几层/哪层 返回 Q4 四字段，没有「层」字段
  for (const q of ['三层', '划分', '分几层', '哪层']) {
    const r = M.layerOf(q);
    obj(r, 'layerOf(' + q + ') 返回对象');
    eq(keysOf(r), Q4K, 'layerOf(' + q + ') 键序列为 Q4 四字段');
    eq(r.对象, '本章三层划分', 'layerOf(' + q + ').对象');
    ok(!('层' in r), 'layerOf(' + q + ') 不含「层」字段');
    str(r.依据, 'layerOf(' + q + ').依据');
    str(r.要点, 'layerOf(' + q + ').要点');
    str(r.注意, 'layerOf(' + q + ').注意');
  }
  has(M.layerOf('糖类层').核心问题, '多羟基醛酮', 'layerOf(糖类层).核心问题 含多羟基醛酮');
  has(M.layerOf('糖类层').边界, '不含蛋白质与核酸', 'layerOf(糖类层).边界 声明排除项');
  has(M.layerOf('肽层').核心问题, '肽链', 'layerOf(肽层).核心问题 含肽链');
  has(M.layerOf('肽层').边界, '不含糖类与核酸', 'layerOf(肽层).边界 声明排除项');
  has(M.layerOf('核酸层').核心问题, '核苷酸', 'layerOf(核酸层).核心问题 含核苷酸');
  has(M.layerOf('核酸层').边界, '不含糖类与蛋白质', 'layerOf(核酸层).边界 声明排除项');
  const eL = M.layerOf('量子色动力学胶子禁闭');
  ok(eL !== null, 'layerOf 未命中返回非 null');
  eq(eL === undefined ? undefined : keysOf(eL), LFE, 'layerOf 未命中 5 键');
  eq(eL === undefined ? undefined : eL.层, null, 'layerOf 未命中 层 为 null');
  has(eL === undefined ? '' : eL.说明, '未匹配到', 'layerOf 未命中 说明文字');
  ok(M.layerOf('') === null, 'layerOf 空白串返回 null');
  ok(M.layerOf(null) === null, 'layerOf null 返回 null');
  ok(M.layerOf(undefined) === null, 'layerOf undefined 返回 null');
  ok(M.layerOf('   ') === null, 'layerOf 纯空白返回 null');
}

/* ===== 14. 其余 10 个查询函数 ===== */
{
  ok(typeof M.sugarOf === 'function', 'sugarOf 是函数');
  ok(typeof M.monoOf === 'function', 'monoOf 是函数');
  ok(typeof M.diOf === 'function', 'diOf 是函数');
  ok(typeof M.polyOf === 'function', 'polyOf 是函数');
  ok(typeof M.aminoOf === 'function', 'aminoOf 是函数');
  ok(typeof M.proteinOf === 'function', 'proteinOf 是函数');
  ok(typeof M.nucleicOf === 'function', 'nucleicOf 是函数');
  ok(typeof M.reactionOf === 'function', 'reactionOf 是函数');
  ok(typeof M.termOf === 'function', 'termOf 是函数');
  ok(typeof M.testOf === 'function', 'testOf 是函数');
  ok(typeof M.numberOf === 'function', 'numberOf 是函数');
  ok(typeof M.trapOf === 'function', 'trapOf 是函数');
  ok(typeof M.layerOf === 'function', 'layerOf 是函数（二次确认）');

  const Q4_CASES = {
    sugarOf: [
      ['甜味剂', '甜味剂'], ['木糖醇', '甜味剂'], ['非还原糖', '非还原糖'], ['还原糖', '还原糖'],
      ['水解', '糖类的水解'], ['碘', '淀粉遇碘显蓝色'], ['变蓝', '淀粉遇碘显蓝色'],
      ['分类', '糖类的分类'], ['单糖', '糖类的分类'], ['寡糖', '糖类的分类'], ['多糖', '糖类的分类'],
      ['通式', '糖类的组成'], ['碳水化合物', '糖类的组成'], ['结构', '糖类的结构定义'],
      ['糖类', '糖类'], ['糖', '糖类'],
    ],
    monoOf: [
      ['环状', '葡萄糖的环状结构'], ['吡喃', '葡萄糖的环状结构'],
      ['手性', '糖类分子与手性'], ['不对称碳', '糖类分子与手性'], ['甘油醛', '糖类分子与手性'], ['对映', '糖类分子与手性'],
      ['葡萄糖', '葡萄糖'], ['血糖', '葡萄糖'], ['醛糖', '葡萄糖'],
      ['果糖', '果糖'], ['酮糖', '果糖'],
      ['脱氧核糖', '核糖与脱氧核糖'], ['核糖', '核糖与脱氧核糖'], ['戊糖', '核糖与脱氧核糖'],
      ['单糖', '单糖'],
    ],
    diOf: [
      ['还原糖', '蔗糖和麦芽糖是否属于还原糖'],
      ['蔗糖', '蔗糖'], ['麦芽糖', '麦芽糖'], ['饴糖', '麦芽糖'], ['乳糖', '乳糖'],
      ['二糖', '二糖'], ['寡糖', '二糖'],
    ],
    polyOf: [
      ['乙醇', '纤维素与燃料乙醇'], ['秸秆', '纤维素与燃料乙醇'], ['燃料', '纤维素与燃料乙醇'],
      ['甲壳质', '甲壳质'], ['壳聚糖', '甲壳质'],
      ['淀粉', '淀粉'],
      ['纤维素', '纤维素'], ['硝酸纤维', '纤维素'], ['黏胶', '纤维素'],
      ['糖原', '多糖'], ['多糖', '多糖'],
    ],
    aminoOf: [
      ['结构简式', '常见氨基酸的结构简式'], ['甘氨酸', '常见氨基酸的结构简式'], ['丙氨酸', '常见氨基酸的结构简式'],
      ['两性', '氨基酸的两性'], ['HCl', '氨基酸的两性'], ['NaOH', '氨基酸的两性'], ['味精', '氨基酸的两性'],
      ['肽键', '成肽反应与肽键'], ['成肽', '成肽反应与肽键'], ['二肽', '成肽反应与肽键'], ['多肽', '成肽反应与肽键'], ['肽链', '成肽反应与肽键'],
      ['必需', '必需氨基酸'],
      ['手性', 'α-氨基酸与手性'],
      ['熔点', '氨基酸的物理性质'],
      ['种类', '氨基酸的种类与归属'],
      ['氨基酸', '氨基酸'], ['蛋白质', '氨基酸'],
    ],
    proteinOf: [
      ['一级结构', '蛋白质的结构'], ['二级结构', '蛋白质的结构'], ['三级结构', '蛋白质的结构'],
      ['四级结构', '蛋白质的结构'], ['空间结构', '蛋白质的结构'], ['镰状', '蛋白质的结构'],
      ['盐析', '蛋白质的盐析'], ['变性', '蛋白质的变性'],
      ['显色', '蛋白质的显色反应'], ['浓硝酸', '蛋白质的显色反应'], ['变黄', '蛋白质的显色反应'],
      ['水解', '蛋白质的水解'], ['两性', '蛋白质的两性'],
      ['含氮', '蛋白质含量的测定'], ['6.25', '蛋白质含量的测定'],
      ['酶', '酶'], ['催化剂', '酶'],
      ['胰岛素', '人工合成结晶牛胰岛素'], ['桑格', '人工合成结晶牛胰岛素'], ['结晶牛胰岛素', '人工合成结晶牛胰岛素'],
      ['烫发', '烫发的原理'], ['二硫键', '烫发的原理'],
      ['大豆', '大豆资源的开发和利用'], ['豆粕', '大豆资源的开发和利用'],
      ['蛋白质', '蛋白质'],
    ],
    nucleicOf: [
      ['PCR', '聚合酶链反应'], ['聚合酶链反应', '聚合酶链反应'], ['扩增', '聚合酶链反应'],
      ['双螺旋', 'DNA 的结构'], ['脱氧核糖核酸', 'DNA 的结构'], ['DNA', 'DNA 的结构'],
      ['磷酯键', 'DNA 的结构'], ['碱基互补配对', 'DNA 的结构'],
      ['核糖核酸', 'RNA 的结构'], ['RNA', 'RNA 的结构'], ['单链', 'RNA 的结构'],
      ['碱基', '碱基'], ['腺嘌呤', '碱基'], ['尿嘧啶', '碱基'],
      ['核苷酸', '核苷与核苷酸'], ['核苷', '核苷与核苷酸'],
      ['ATP', '腺苷三磷酸'], ['ADP', '腺苷三磷酸'], ['AMP', '腺苷三磷酸'], ['腺苷', '腺苷三磷酸'],
      ['高能磷酸键', '腺苷三磷酸'], ['磷酸酐键', '腺苷三磷酸'],
      ['基因', '核酸的生物功能'], ['复制', '核酸的生物功能'], ['遗传信息', '核酸的生物功能'],
      ['组成', '核酸的组成'], ['水解', '核酸的组成'], ['戊糖', '核酸的组成'],
      ['核酸', '核酸'],
    ],
    reactionOf: [
      ['水解', '水解反应'],
      ['氧化', '氧化反应'], ['燃烧', '氧化反应'], ['呼吸', '氧化反应'], ['氧化反应', '氧化反应'],
      ['酯化', '酯化反应'],
      ['缩合聚合', '缩合聚合反应'], ['聚合', '缩合聚合反应'], ['成肽', '缩合聚合反应'], ['缩合', '缩合聚合反应'],
      ['变性', '变性'], ['盐析', '盐析'],
      ['显色', '显色反应'], ['变黄', '显色反应'], ['变蓝', '显色反应'],
      ['还原', '还原反应'], ['银氨', '还原反应'], ['氢氧化铜', '还原反应'], ['银镜', '还原反应'],
      ['加氢', '加氢反应'], ['催化加氢', '加氢反应'], ['氢化', '加氢反应'],
    ],
    testOf: [
      ['银氨', '银氨溶液检验醛基'], ['银镜', '银氨溶液检验醛基'],
      ['氢氧化铜', '新制氢氧化铜检验醛基'], ['砖红色', '新制氢氧化铜检验醛基'],
      ['碘', '碘检验淀粉'], ['变蓝', '碘检验淀粉'],
      ['浓硝酸', '浓硝酸检验蛋白质'], ['变黄', '浓硝酸检验蛋白质'],
      ['区分', '区分葡萄糖、蔗糖和淀粉'], ['鉴别', '区分葡萄糖、蔗糖和淀粉'], ['三支试管', '区分葡萄糖、蔗糖和淀粉'],
    ],
  };

  for (const [fn, cases] of Object.entries(Q4_CASES)) {
    for (const [q, o] of cases) {
      const r = M[fn](q);
      obj(r, fn + '(' + q + ') 返回对象');
      eq(keysOf(r), Q4K, fn + '(' + q + ') 键序列');
      eq(r.对象, o, fn + '(' + q + ').对象');
      str(r.依据, fn + '(' + q + ').依据');
      str(r.要点, fn + '(' + q + ').要点');
      str(r.注意, fn + '(' + q + ').注意');
    }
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

  // monoOf 主动排除核酸
  const mN = M.monoOf('核酸');
  ok(mN !== null, 'monoOf(核酸) 返回非 null');
  eq(keysOf(mN), Q4E, 'monoOf(核酸) 5 键');
  eq(mN.对象, null, 'monoOf(核酸).对象 为 null');
  has(mN.说明, 'nucleicOf', 'monoOf(核酸) 提示改用 nucleicOf');

  // reactionOf 的氢氧化钠不在任何反应类型分支
  const rNa = M.reactionOf('氢氧化钠');
  ok(rNa !== null, 'reactionOf(氢氧化钠) 返回非 null');
  eq(rNa.对象, null, 'reactionOf(氢氧化钠).对象 为 null，未被氧化分支吃掉');
  // 氢氧化铜必须落到还原反应，不能被氧化分支吃掉
  eq(M.reactionOf('氢氧化铜').对象, '还原反应', 'reactionOf(氢氧化铜) 未被氧化分支抢命中');

  // termOf
  const TERMS = ['碱基互补配对原则', '磷酸酐键', '磷酯键', '高能磷酸键', '非还原糖', '还原糖',
    '必需氨基酸', 'α-氨基酸', '不对称碳原子', '对映异构体', '手性分子', '多聚核苷酸链',
    '氨基酸', '肽键', '二肽', '多肽', '肽链',
    '一级结构', '二级结构', '三级结构', '四级结构', '盐析', '变性',
    '核苷酸', '核苷', '碱基', '单糖', '寡糖', '二糖', '多糖', '酶', '蛋白质', '核酸', '基因'];
  eq(TERMS.length, 34, 'termOf 术语清单共 34 条');
  for (const t of TERMS) {
    const r = M.termOf(t);
    obj(r, 'termOf(' + t + ') 返回对象');
    eq(keysOf(r), TK, 'termOf(' + t + ') 键序列');
    eq(r.术语, t, 'termOf(' + t + ').术语 全等');
    str(r.定义, 'termOf(' + t + ').定义');
    str(r.要点, 'termOf(' + t + ').要点');
    str(r.注意, 'termOf(' + t + ').注意');
  }
  has(M.termOf('肽键').定义, '—CO—NH—', 'termOf(肽键).定义 含肽键结构');
  has(M.termOf('盐析').定义, '盐析', 'termOf(盐析).定义 含盐析');
  has(M.termOf('变性').定义, '变性', 'termOf(变性).定义 含变性');
  has(M.termOf('基因').定义, '基因', 'termOf(基因).定义 含基因');
  const eT = M.termOf('量子色动力学胶子禁闭');
  ok(eT !== null, 'termOf 未命中返回非 null');
  eq(eT === undefined ? undefined : keysOf(eT), TE, 'termOf 未命中 5 键');
  eq(eT === undefined ? undefined : eT.术语, null, 'termOf 未命中 术语 为 null');
  has(eT === undefined ? '' : eT.说明, '未匹配到', 'termOf 未命中 说明文字');
  ok(M.termOf('') === null, 'termOf 空白串返回 null');
  ok(M.termOf(null) === null, 'termOf null 返回 null');
  ok(M.termOf(undefined) === null, 'termOf undefined 返回 null');
  ok(M.termOf('   ') === null, 'termOf 纯空白返回 null');

  // numberOf
  const NUMS = ['146', '186', '2~10', '10', '21', '8', '200~300', '10000', '10万', '16%', '6.25', '5',
    '1955', '1965', '1953', '1981', '1999', '2002', '107', '32%', '3.355%', '6', '89',
    '40.4%', '7.9%', '35.9%', '14', '50%', '80%', '95%', '75%',
    '1918', '2013', '1958', '1980', '1891', '11', '20'];
  eq(NUMS.length, 38, 'numberOf 数值清单共 38 条');
  for (const n of NUMS) {
    const r = M.numberOf(n);
    obj(r, 'numberOf(' + n + ') 返回对象');
    eq(keysOf(r), NMK, 'numberOf(' + n + ') 键序列');
    ok(typeof r.数值 === 'string' && r.数值.length > 0, 'numberOf(' + n + ').数值 是非空字符串');
    str(r.对象, 'numberOf(' + n + ').对象');
    str(r.含义, 'numberOf(' + n + ').含义');
    str(r.注意, 'numberOf(' + n + ').注意');
  }
  eq(M.numberOf('146').数值, '146 ℃', 'numberOf(146).数值');
  eq(M.numberOf('186').数值, '186 ℃', 'numberOf(186).数值');
  eq(M.numberOf('16%').数值, '16%', 'numberOf(16%).数值');
  eq(M.numberOf('6.25').数值, '6.25', 'numberOf(6.25).数值');
  eq(M.numberOf('1953').数值, '1953 年', 'numberOf(1953).数值');
  eq(M.numberOf('1965').数值, '1965 年', 'numberOf(1965).数值');
  eq(M.numberOf('21').数值, '21 种', 'numberOf(21).数值');
  eq(M.numberOf('8').数值, '8 种', 'numberOf(8).数值');
  const eN = M.numberOf('量子色动力学胶子禁闭');
  ok(eN !== null, 'numberOf 未命中返回非 null');
  eq(eN === undefined ? undefined : keysOf(eN), NME, 'numberOf 未命中 5 键');
  eq(eN === undefined ? undefined : eN.数值, null, 'numberOf 未命中 数值 为 null');
  has(eN === undefined ? '' : eN.说明, '未匹配到', 'numberOf 未命中 说明文字');
  ok(M.numberOf('') === null, 'numberOf 空白串返回 null');
  ok(M.numberOf(null) === null, 'numberOf null 返回 null');
  ok(M.numberOf(undefined) === null, 'numberOf undefined 返回 null');
  ok(M.numberOf('   ') === null, 'numberOf 纯空白返回 null');
}

/* ===== 15. TRAPS 全量校验 ===== */
{
  const TR = M.TRAPS;
  arr(TR, 'TRAPS 是非空数组');
  eq(TR.length, 300, 'TRAPS 共 300 条');
  arr(M.TRAPS_SUGAR, 'TRAPS_SUGAR 是非空数组');
  arr(M.TRAPS_PEPTIDE, 'TRAPS_PEPTIDE 是非空数组');
  arr(M.TRAPS_NUCLEIC, 'TRAPS_NUCLEIC 是非空数组');
  eq(M.TRAPS_SUGAR.length, 100, 'TRAPS_SUGAR 共 100 条');
  eq(M.TRAPS_PEPTIDE.length, 100, 'TRAPS_PEPTIDE 共 100 条');
  eq(M.TRAPS_NUCLEIC.length, 100, 'TRAPS_NUCLEIC 共 100 条');
  eq(M.TRAPS_SUGAR.length + M.TRAPS_PEPTIDE.length + M.TRAPS_NUCLEIC.length, 300, '三组条数合计 300');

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

  // trapOf 三态与未命中
  ok(M.trapOf('') === null, 'trapOf 空白串返回 null');
  ok(M.trapOf(null) === null, 'trapOf null 返回 null');
  ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
  ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');
  ok(M.trapOf('量子色动力学胶子禁闭') === null, 'trapOf 未命中返回 null');

  // 抽样核对具体题干
  eq(M.trapOf('葡萄糖属于还原糖').a, '对', 'trapOf(葡萄糖属于还原糖).a');
  eq(M.trapOf('葡萄糖不能发生银镜反应').a, '错', 'trapOf(葡萄糖不能发生银镜反应).a');
  eq(M.trapOf('纤维素的分子式可以表示为 (C6H10O5)n').a, '对', 'trapOf(纤维素分子式).a');
  eq(M.trapOf('壳聚糖具有生物可降解性，可制成药物载体和手术缝合线').a, '对', 'trapOf(壳聚糖可降解).a');
  eq(M.trapOf('纤维素参与构成了植物的细胞壁').a, '对', 'trapOf(纤维素参与细胞壁).a');
  eq(M.trapOf('甲壳质是虾、蟹、昆虫等节肢动物外壳的重要成分').a, '对', 'trapOf(甲壳质外壳成分).a');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必3 第四章 生物大分子 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
