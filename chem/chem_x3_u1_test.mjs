// 选必3 第一章 有机化合物的结构特点与研究方法 测试层
import * as M from './chem_x3_u1.mjs';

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

/* ===== 1. 元信息三常量 ===== */
obj(M.UNIT_OPENING, 'UNIT_OPENING 是对象');
eq(keysOf(M.UNIT_OPENING), '章,节,引言,caveat', 'UNIT_OPENING 键序列');
eq(M.UNIT_OPENING.章, '第一章 有机化合物的结构特点与研究方法', 'UNIT_OPENING.章');
arr(M.UNIT_OPENING.节, 'UNIT_OPENING.节 是非空数组');
eq(M.UNIT_OPENING.节.length, 2, 'UNIT_OPENING.节 共 2 项');
eq(M.UNIT_OPENING.节[0], '第一节 有机化合物的结构特点', 'UNIT_OPENING.节[0]');
eq(M.UNIT_OPENING.节[1], '第二节 研究有机化合物的一般方法', 'UNIT_OPENING.节[1]');
has(M.UNIT_OPENING.引言, '有机化学是在原子、分子水平上研究有机化合物的组成、结构、性质、转化及应用的科学', 'UNIT_OPENING.引言 记有机化学定义');
has(M.UNIT_OPENING.引言, '我们生活中的衣食住行都离不开有机化合物', 'UNIT_OPENING.引言 记衣食住行');
has(M.UNIT_OPENING.引言, '有机化合物中的原子主要以共价键相结合，分子结构复杂', 'UNIT_OPENING.引言 记共价键为主');
has(M.UNIT_OPENING.引言, '决定了有机化合物种类繁多、数量庞大', 'UNIT_OPENING.引言 记种类繁多');
has(M.UNIT_OPENING.引言, '决定了有机化合物的性质与无机化合物的相比有很大不同', 'UNIT_OPENING.引言 记性质不同');
has(M.UNIT_OPENING.caveat, '章标题与两节标题在 OCR 中连排成前三行', 'UNIT_OPENING.caveat 记连排');

obj(M.UNIT_SKELETON, 'UNIT_SKELETON 是对象');
eq(keysOf(M.UNIT_SKELETON), '对象,layers,caveat', 'UNIT_SKELETON 键序列');
eq(M.UNIT_SKELETON.对象, '本章三层划分', 'UNIT_SKELETON.对象');
arr(M.UNIT_SKELETON.layers, 'UNIT_SKELETON.layers 是非空数组');
eq(M.UNIT_SKELETON.layers.length, 3, 'UNIT_SKELETON.layers 共 3 项');
eq(keysOf(M.UNIT_SKELETON.layers[0]), '层,节', 'UNIT_SKELETON.layers[0] 键序列');
eq(M.UNIT_SKELETON.layers[0].层, '分类层', 'UNIT_SKELETON.layers[0].层');
eq(M.UNIT_SKELETON.layers[0].节, '第一节 一、有机化合物的分类方法', 'UNIT_SKELETON.layers[0].节');
eq(M.UNIT_SKELETON.layers[1].层, '结构层', 'UNIT_SKELETON.layers[1].层');
eq(M.UNIT_SKELETON.layers[1].节, '第一节 二、有机化合物中的共价键；三、有机化合物的同分异构现象', 'UNIT_SKELETON.layers[1].节');
eq(M.UNIT_SKELETON.layers[2].层, '研究层', 'UNIT_SKELETON.layers[2].层');
eq(M.UNIT_SKELETON.layers[2].节, '第二节 研究有机化合物的一般方法', 'UNIT_SKELETON.layers[2].节');
has(M.UNIT_SKELETON.caveat, '本章只有两节', 'UNIT_SKELETON.caveat 记只有两节');
has(M.UNIT_SKELETON.caveat, '故拆为分类层与结构层', 'UNIT_SKELETON.caveat 记拆分理由');

obj(M.CONCEPT_MAP, 'CONCEPT_MAP 是对象');
eq(keysOf(M.CONCEPT_MAP), '对象,第一节,第二节,主线,caveat', 'CONCEPT_MAP 键序列');
eq(M.CONCEPT_MAP.对象, '本章概念主线', 'CONCEPT_MAP.对象');
has(M.CONCEPT_MAP.第一节, '有机化合物怎么归类（碳骨架、官能团）', 'CONCEPT_MAP.第一节 记归类');
has(M.CONCEPT_MAP.第一节, '同样的分子式为什么能有不同结构', 'CONCEPT_MAP.第一节 记异构');
has(M.CONCEPT_MAP.第二节, '分离提纯、确定实验式、确定分子式、确定分子结构', 'CONCEPT_MAP.第二节 记四步');
has(M.CONCEPT_MAP.主线, '结构决定性质', 'CONCEPT_MAP.主线 记结构决定性质');
has(M.CONCEPT_MAP.主线, '官能团决定类别与特征性质', 'CONCEPT_MAP.主线 记官能团');
has(M.CONCEPT_MAP.主线, '共价键的类型与极性决定反应类型与断键部位', 'CONCEPT_MAP.主线 记共价键');
has(M.CONCEPT_MAP.caveat, '官能团的种类和相互影响、化学键的类型和极性是认识有机化合物结构特征和有机反应的重要视角', 'CONCEPT_MAP.caveat 记教材原文表述');

/* ===== 2. 分类层五常量 ===== */
obj(M.ORGANIC_OVERVIEW, 'ORGANIC_OVERVIEW 是对象');
eq(keysOf(M.ORGANIC_OVERVIEW), '对象,定义,成键,数量,物理,反应,结构测定,caveat', 'ORGANIC_OVERVIEW 键序列');
eq(M.ORGANIC_OVERVIEW.对象, '有机化合物与无机化合物的差别', 'ORGANIC_OVERVIEW.对象');
has(M.ORGANIC_OVERVIEW.定义, '有机化学是在原子、分子水平上研究有机化合物的组成、结构、性质、转化及应用的科学', 'ORGANIC_OVERVIEW.定义 记有机化学');
has(M.ORGANIC_OVERVIEW.成键, '有机化合物中的原子主要以共价键相结合，分子结构复杂', 'ORGANIC_OVERVIEW.成键');
has(M.ORGANIC_OVERVIEW.数量, '仅由氧元素和氢元素组成的稳定的化合物只有两种：H₂O 和 H₂O₂', 'ORGANIC_OVERVIEW.数量 记两种');
has(M.ORGANIC_OVERVIEW.数量, '仅由碳元素和氢元素组成的烃类物质，目前结构已知的有上千种', 'ORGANIC_OVERVIEW.数量 记上千种');
has(M.ORGANIC_OVERVIEW.物理, '大多数有机化合物不溶于水，可以燃烧', 'ORGANIC_OVERVIEW.物理');
has(M.ORGANIC_OVERVIEW.反应, '有机反应多为分子间的反应，一般反应速率较小', 'ORGANIC_OVERVIEW.反应 记速率小');
has(M.ORGANIC_OVERVIEW.反应, '常伴有副反应，产物比较复杂', 'ORGANIC_OVERVIEW.反应 记副反应');
has(M.ORGANIC_OVERVIEW.结构测定, '有机化合物的结构可以通过仪器分析的方法进行测定', 'ORGANIC_OVERVIEW.结构测定 记仪器分析');
has(M.ORGANIC_OVERVIEW.结构测定, '官能团是进行有机化合物分类的基本依据', 'ORGANIC_OVERVIEW.结构测定 记分类依据');
has(M.ORGANIC_OVERVIEW.caveat, '「稳定」二字限定不能省', 'ORGANIC_OVERVIEW.caveat 记稳定限定');

obj(M.CARBON_SKELETON, 'CARBON_SKELETON 是对象');
eq(keysOf(M.CARBON_SKELETON), '对象,两种方法,一级,链状,环状,脂环,芳香,实例,caveat', 'CARBON_SKELETON 键序列');
eq(M.CARBON_SKELETON.对象, '依据碳骨架分类', 'CARBON_SKELETON.对象');
has(M.CARBON_SKELETON.两种方法, '一是依据构成有机化合物分子的碳骨架来分类', 'CARBON_SKELETON.两种方法 记碳骨架');
has(M.CARBON_SKELETON.两种方法, '二是依据有机化合物分子中的官能团来分类', 'CARBON_SKELETON.两种方法 记官能团');
has(M.CARBON_SKELETON.一级, '有机化合物主要分为链状化合物和环状化合物', 'CARBON_SKELETON.一级');
has(M.CARBON_SKELETON.链状, '链状化合物又可分为脂肪烃和脂肪烃衍生物', 'CARBON_SKELETON.链状');
has(M.CARBON_SKELETON.环状, '环状化合物又可分为脂环化合物和芳香族化合物', 'CARBON_SKELETON.环状');
has(M.CARBON_SKELETON.脂环, '脂环化合物包括脂环烃和脂环烃衍生物', 'CARBON_SKELETON.脂环');
has(M.CARBON_SKELETON.芳香, '芳香族化合物包括芳香烃和芳香烃衍生物', 'CARBON_SKELETON.芳香');
has(M.CARBON_SKELETON.实例, '脂肪烃如丁烷 CH₃CH₂CH₂CH₃', 'CARBON_SKELETON.实例 记丁烷');
has(M.CARBON_SKELETON.实例, '脂肪烃衍生物如溴乙烷 CH₃CH₂Br', 'CARBON_SKELETON.实例 记溴乙烷');
has(M.CARBON_SKELETON.实例, '脂环烃如环己烷', 'CARBON_SKELETON.实例 记环己烷');
has(M.CARBON_SKELETON.实例, '脂环烃衍生物如环己醇', 'CARBON_SKELETON.实例 记环己醇');
has(M.CARBON_SKELETON.实例, '芳香烃如苯', 'CARBON_SKELETON.实例 记苯');
has(M.CARBON_SKELETON.实例, '芳香烃衍生物如溴苯', 'CARBON_SKELETON.实例 记溴苯');
has(M.CARBON_SKELETON.caveat, '分类树的结构式实例在图 1-1 中以双栏排版', 'CARBON_SKELETON.caveat 记双栏');

obj(M.FUNCTIONAL_GROUP, 'FUNCTIONAL_GROUP 是对象');
eq(keysOf(M.FUNCTIONAL_GROUP), '对象,英文,引入,对比,定义,依据,视角,caveat', 'FUNCTIONAL_GROUP 键序列');
eq(M.FUNCTIONAL_GROUP.对象, '官能团', 'FUNCTIONAL_GROUP.对象');
eq(M.FUNCTIONAL_GROUP.英文, 'functional group。', 'FUNCTIONAL_GROUP.英文');
has(M.FUNCTIONAL_GROUP.引入, '烃分子中的氢原子可以被其他原子或原子团所取代，得到烃的衍生物', 'FUNCTIONAL_GROUP.引入 记取代');
has(M.FUNCTIONAL_GROUP.引入, '甲烷中的氢原子被氯原子取代得到氯代甲烷', 'FUNCTIONAL_GROUP.引入 记氯代甲烷');
has(M.FUNCTIONAL_GROUP.引入, '进一步转变为甲醇（CH₃OH）、甲醛（HCHO）等一系列烃的衍生物', 'FUNCTIONAL_GROUP.引入 记甲醇甲醛');
has(M.FUNCTIONAL_GROUP.对比, '甲烷在常温下为气体，难溶于水，化学性质比较稳定', 'FUNCTIONAL_GROUP.对比 记甲烷');
has(M.FUNCTIONAL_GROUP.对比, '甲醇则在常温下为液体，与水互溶，能与羧酸反应生成酯', 'FUNCTIONAL_GROUP.对比 记甲醇');
has(M.FUNCTIONAL_GROUP.定义, '决定有机化合物特性的原子或原子团叫官能团', 'FUNCTIONAL_GROUP.定义');
has(M.FUNCTIONAL_GROUP.依据, '根据有机化合物分子中的官能团，可以对有机化合物进行分类', 'FUNCTIONAL_GROUP.依据');
has(M.FUNCTIONAL_GROUP.视角, '官能团的种类和相互影响、化学键的类型和极性是认识有机化合物结构特征和有机反应的重要视角', 'FUNCTIONAL_GROUP.视角');
has(M.FUNCTIONAL_GROUP.caveat, '官能团定义前有「像这样」承接甲醇的羟基', 'FUNCTIONAL_GROUP.caveat 记像这样');

obj(M.TABLE_1_1, 'TABLE_1_1 是对象');
eq(keysOf(M.TABLE_1_1), '对象,表名,类别,官能团,代表物,caveat', 'TABLE_1_1 键序列');
eq(M.TABLE_1_1.对象, '表 1-1 有机化合物的主要类别', 'TABLE_1_1.对象');
eq(M.TABLE_1_1.表名, '表 1-1 有机化合物的主要类别', 'TABLE_1_1.表名');
arr(M.TABLE_1_1.类别, 'TABLE_1_1.类别 是非空数组');
eq(M.TABLE_1_1.类别.length, 14, 'TABLE_1_1.类别 共 14 项');
eq(M.TABLE_1_1.类别[0], '烷烃', 'TABLE_1_1.类别[0]');
eq(M.TABLE_1_1.类别[1], '烯烃', 'TABLE_1_1.类别[1]');
eq(M.TABLE_1_1.类别[2], '炔烃', 'TABLE_1_1.类别[2]');
eq(M.TABLE_1_1.类别[3], '芳香烃', 'TABLE_1_1.类别[3]');
eq(M.TABLE_1_1.类别[4], '卤代烃', 'TABLE_1_1.类别[4]');
eq(M.TABLE_1_1.类别[5], '醇', 'TABLE_1_1.类别[5]');
eq(M.TABLE_1_1.类别[6], '酚', 'TABLE_1_1.类别[6]');
eq(M.TABLE_1_1.类别[7], '醚', 'TABLE_1_1.类别[7]');
eq(M.TABLE_1_1.类别[8], '醛', 'TABLE_1_1.类别[8]');
eq(M.TABLE_1_1.类别[9], '酮', 'TABLE_1_1.类别[9]');
eq(M.TABLE_1_1.类别[10], '羧酸', 'TABLE_1_1.类别[10]');
eq(M.TABLE_1_1.类别[11], '酯', 'TABLE_1_1.类别[11]');
eq(M.TABLE_1_1.类别[12], '胺', 'TABLE_1_1.类别[12]');
eq(M.TABLE_1_1.类别[13], '酰胺', 'TABLE_1_1.类别[13]');
arr(M.TABLE_1_1.官能团, 'TABLE_1_1.官能团 是非空数组');
eq(M.TABLE_1_1.官能团.length, 11, 'TABLE_1_1.官能团 共 11 项');
eq(M.TABLE_1_1.官能团[0], '碳碳双键', 'TABLE_1_1.官能团[0]');
eq(M.TABLE_1_1.官能团[1], '碳碳三键', 'TABLE_1_1.官能团[1]');
has(M.TABLE_1_1.官能团[2], '—C—X（卤素原子）', 'TABLE_1_1.官能团[2]');
has(M.TABLE_1_1.官能团[3], '羟基 —OH', 'TABLE_1_1.官能团[3]');
has(M.TABLE_1_1.官能团[4], '醚键 —C—O—C—', 'TABLE_1_1.官能团[4]');
has(M.TABLE_1_1.官能团[5], '酮羰基（羰基）', 'TABLE_1_1.官能团[5]');
has(M.TABLE_1_1.官能团[6], '—C—OH（羧基）', 'TABLE_1_1.官能团[6]');
has(M.TABLE_1_1.官能团[7], '—C—O—R（酯基）', 'TABLE_1_1.官能团[7]');
has(M.TABLE_1_1.官能团[8], '—C—NH₂（酰胺基）', 'TABLE_1_1.官能团[8]');
has(M.TABLE_1_1.官能团[9], '氨基 —NH₂', 'TABLE_1_1.官能团[9]');
has(M.TABLE_1_1.官能团[10], '—C—H（醛基）', 'TABLE_1_1.官能团[10] 醛基排最后');
arr(M.TABLE_1_1.代表物, 'TABLE_1_1.代表物 是非空数组');
eq(M.TABLE_1_1.代表物.length, 14, 'TABLE_1_1.代表物 共 14 项');
eq(M.TABLE_1_1.代表物[0], 'CH₄', 'TABLE_1_1.代表物[0]');
eq(M.TABLE_1_1.代表物[1], 'CH₂=CH₂', 'TABLE_1_1.代表物[1]');
eq(M.TABLE_1_1.代表物[2], 'CH≡CH', 'TABLE_1_1.代表物[2]');
eq(M.TABLE_1_1.代表物[3], '苯', 'TABLE_1_1.代表物[3]');
eq(M.TABLE_1_1.代表物[4], 'CH₃CH₂Br', 'TABLE_1_1.代表物[4]');
eq(M.TABLE_1_1.代表物[5], 'CH₃CH₂OH', 'TABLE_1_1.代表物[5]');
eq(M.TABLE_1_1.代表物[6], '苯酚', 'TABLE_1_1.代表物[6]');
eq(M.TABLE_1_1.代表物[7], 'CH₃CH₂OCH₂CH₃', 'TABLE_1_1.代表物[7]');
eq(M.TABLE_1_1.代表物[8], 'CH₃CHO', 'TABLE_1_1.代表物[8]');
eq(M.TABLE_1_1.代表物[9], 'CH₃COCH₃', 'TABLE_1_1.代表物[9]');
eq(M.TABLE_1_1.代表物[10], 'CH₃COOH', 'TABLE_1_1.代表物[10]');
eq(M.TABLE_1_1.代表物[11], 'CH₃COOCH₂CH₃', 'TABLE_1_1.代表物[11]');
eq(M.TABLE_1_1.代表物[12], 'CH₃NH₂', 'TABLE_1_1.代表物[12]');
eq(M.TABLE_1_1.代表物[13], 'CH₃CONH₂', 'TABLE_1_1.代表物[13]');
has(M.TABLE_1_1.caveat, '表 1-1 在 OCR 中严重错行', 'TABLE_1_1.caveat 记错行');
has(M.TABLE_1_1.caveat, '烷烃行没有官能团', 'TABLE_1_1.caveat 记烷烃无官能团');

obj(M.SECTION1_EXERCISES, 'SECTION1_EXERCISES 是对象');
eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', 'SECTION1_EXERCISES 键序列');
eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', 'SECTION1_EXERCISES.对象');
arr(M.SECTION1_EXERCISES.items, 'SECTION1_EXERCISES.items 是非空数组');
eq(M.SECTION1_EXERCISES.items.length, 7, 'SECTION1_EXERCISES.items 共 7 项');
eq(keysOf(M.SECTION1_EXERCISES.items[0]), '题号,题干,选项', 'SECTION1_EXERCISES.items[0] 键序列');
eq(M.SECTION1_EXERCISES.items[0].题号, 1, 'SECTION1_EXERCISES 第 1 题题号');
has(M.SECTION1_EXERCISES.items[0].题干, '下列化合物中不属于有机化合物的是', 'SECTION1_EXERCISES 第 1 题题干');
eq(M.SECTION1_EXERCISES.items[0].选项.length, 4, 'SECTION1_EXERCISES 第 1 题 4 选项');
eq(M.SECTION1_EXERCISES.items[0].选项[0], 'A. 醋酸', 'SECTION1_EXERCISES 第 1 题 A');
eq(M.SECTION1_EXERCISES.items[0].选项[1], 'B. 尿素', 'SECTION1_EXERCISES 第 1 题 B');
eq(M.SECTION1_EXERCISES.items[0].选项[2], 'C. 碳酸钙', 'SECTION1_EXERCISES 第 1 题 C');
eq(M.SECTION1_EXERCISES.items[0].选项[3], 'D. 蔗糖', 'SECTION1_EXERCISES 第 1 题 D');
has(M.SECTION1_EXERCISES.items[1].题干, '其分子中所有原子不可能位于同一平面的是', 'SECTION1_EXERCISES 第 2 题题干');
eq(M.SECTION1_EXERCISES.items[1].选项[3], 'D. CH₄', 'SECTION1_EXERCISES 第 2 题 D');
has(M.SECTION1_EXERCISES.items[2].题干, '下列说法不正确的是', 'SECTION1_EXERCISES 第 3 题题干');
has(M.SECTION1_EXERCISES.items[2].选项[3], '所有有机化合物中都含有极性键和非极性键', 'SECTION1_EXERCISES 第 3 题 D');
has(M.SECTION1_EXERCISES.items[3].题干, '下列各组物质不互为同分异构体的是', 'SECTION1_EXERCISES 第 4 题题干');
has(M.SECTION1_EXERCISES.items[3].选项[0], 'NH₄OCN 和 CO(NH₂)₂', 'SECTION1_EXERCISES 第 4 题 A');
has(M.SECTION1_EXERCISES.items[4].题干, '写出下列有机化合物中官能团的名称', 'SECTION1_EXERCISES 第 5 题题干');
has(M.SECTION1_EXERCISES.items[5].题干, '按照官能团分类，下列物质分别属于哪类有机化合物', 'SECTION1_EXERCISES 第 6 题题干');
has(M.SECTION1_EXERCISES.items[6].题干, '写出丙烯与溴、乙醇催化氧化反应的化学方程式', 'SECTION1_EXERCISES 第 7 题题干');
eq(M.SECTION1_EXERCISES.items[6].选项.length, 0, 'SECTION1_EXERCISES 第 7 题无选项');
has(M.SECTION1_EXERCISES.caveat, '第 4 题选项 D 的两个结构式在 OCR 中只剩', 'SECTION1_EXERCISES.caveat 记第 4 题残缺');
has(M.SECTION1_EXERCISES.caveat, '第 6 题缺第 (6) 小题', 'SECTION1_EXERCISES.caveat 记缺小题');

/* ===== 3. 结构层六常量 ===== */
obj(M.SIGMA_PI_BOND, 'SIGMA_PI_BOND 是对象');
eq(keysOf(M.SIGMA_PI_BOND), '对象,总述,前提,σ键,π键,强度,旋转,单双三,反应关联,caveat', 'SIGMA_PI_BOND 键序列');
eq(M.SIGMA_PI_BOND.对象, '共价键的类型', 'SIGMA_PI_BOND.对象');
has(M.SIGMA_PI_BOND.总述, '有机化合物的共价键有两种基本类型：σ 键和 π 键', 'SIGMA_PI_BOND.总述');
has(M.SIGMA_PI_BOND.前提, '共价键的类型和极性对有机化合物的性质有很大的影响', 'SIGMA_PI_BOND.前提');
has(M.SIGMA_PI_BOND.σ键, '以「头碰头」的形式相互重叠，形成 σ 键', 'SIGMA_PI_BOND.σ键 记头碰头');
has(M.SIGMA_PI_BOND.σ键, '甲烷分子中的 C—H 和乙烷分子中的 C—C 都是 σ 键', 'SIGMA_PI_BOND.σ键 记C—H与C—C');
has(M.SIGMA_PI_BOND.π键, '以「肩并肩」的形式从侧面重叠，形成了 π 键', 'SIGMA_PI_BOND.π键 记肩并肩');
has(M.SIGMA_PI_BOND.π键, '两个碳原子未参与杂化的 p 轨道', 'SIGMA_PI_BOND.π键 记p轨道');
has(M.SIGMA_PI_BOND.强度, 'π 键与 σ 键的轨道重叠程度不同，所以强度不同', 'SIGMA_PI_BOND.强度');
has(M.SIGMA_PI_BOND.旋转, '通过 σ 键连接的原子或原子团可绕键轴旋转而不会导致化学键的破坏', 'SIGMA_PI_BOND.旋转 记σ可旋转');
has(M.SIGMA_PI_BOND.旋转, '通过 π 键连接的原子或原子团不能绕键轴旋转', 'SIGMA_PI_BOND.旋转 记π不能旋转');
has(M.SIGMA_PI_BOND.单双三, '单键是 σ 键，双键中含有一个 σ 键和一个 π 键', 'SIGMA_PI_BOND.单双三 记双键');
has(M.SIGMA_PI_BOND.单双三, '三键中含有一个 σ 键和两个 π 键', 'SIGMA_PI_BOND.单双三 记三键');
has(M.SIGMA_PI_BOND.反应关联, '甲烷分子中含有 C—H σ 键，能发生取代反应', 'SIGMA_PI_BOND.反应关联 记取代');
has(M.SIGMA_PI_BOND.反应关联, '乙烯和乙炔分子的双键和三键中含有 π 键，它们都能发生加成反应', 'SIGMA_PI_BOND.反应关联 记加成');
has(M.SIGMA_PI_BOND.caveat, '图 1-1、图 1-2 的 sp³、sp² 标注在 OCR 中散落成独立的', 'SIGMA_PI_BOND.caveat 记散落');

obj(M.BOND_POLARITY, 'BOND_POLARITY 是对象');
eq(keysOf(M.BOND_POLARITY), '对象,原理,活性部位,实验,安全,乙醇断键,对比,相互影响,方程式,C_O断键,断键多样,思考与讨论,caveat', 'BOND_POLARITY 键序列');
eq(M.BOND_POLARITY.对象, '共价键的极性与有机反应', 'BOND_POLARITY.对象');
has(M.BOND_POLARITY.原理, '由于不同的成键原子间电负性的差异，共用电子对会发生偏移', 'BOND_POLARITY.原理 记电负性差异');
has(M.BOND_POLARITY.原理, '偏移的程度越大，共价键极性越强，在反应中越容易发生断裂', 'BOND_POLARITY.原理 记越强越易断');
has(M.BOND_POLARITY.活性部位, '有机化合物的官能团及其邻近的化学键往往是发生化学反应的活性部位', 'BOND_POLARITY.活性部位');
has(M.BOND_POLARITY.实验, '【实验 1-1】向两只分别盛有蒸馏水和无水乙醇的烧杯中各加入同样大小的钠（约绿豆大）', 'BOND_POLARITY.实验 记绿豆大');
has(M.BOND_POLARITY.安全, '不要近距离俯视烧杯', 'BOND_POLARITY.安全');
has(M.BOND_POLARITY.乙醇断键, '乙醇分子中的氢氧键极性较强，能够发生断裂', 'BOND_POLARITY.乙醇断键 记O—H断');
has(M.BOND_POLARITY.对比, '乙醇与钠的反应没有水与钠的反应剧烈', 'BOND_POLARITY.对比 记不如水剧烈');
has(M.BOND_POLARITY.对比, '乙醇分子中氢氧键的极性比水分子中氢氧键的极性弱', 'BOND_POLARITY.对比 记极性弱');
has(M.BOND_POLARITY.相互影响, '基团之间的相互影响使官能团中化学键的极性发生变化', 'BOND_POLARITY.相互影响');
has(M.BOND_POLARITY.方程式, '2CH₃CH₂OH + 2Na → 2CH₃CH₂ONa + H₂↑', 'BOND_POLARITY.方程式');
has(M.BOND_POLARITY.C_O断键, '在乙醇与氢溴酸的反应中，碳氧键发生了断裂', 'BOND_POLARITY.C_O断键 记C—O断');
has(M.BOND_POLARITY.C_O断键, 'CH₃CH₂OH + HBr → CH₃CH₂Br + H₂O', 'BOND_POLARITY.C_O断键 记方程式');
has(M.BOND_POLARITY.断键多样, '共价键的断裂需要吸收能量', 'BOND_POLARITY.断键多样 记吸收能量');
has(M.BOND_POLARITY.断键多样, '有机反应一般反应速率较小，副反应较多，产物比较复杂', 'BOND_POLARITY.断键多样 记速率小');
has(M.BOND_POLARITY.思考与讨论, 'CH₄ + Cl₂ → CH₃Cl + HCl', 'BOND_POLARITY.思考与讨论 记取代');
has(M.BOND_POLARITY.思考与讨论, 'CH₂=CH₂ + Br₂ → CH₂Br—CH₂Br', 'BOND_POLARITY.思考与讨论 记加成');
has(M.BOND_POLARITY.caveat, '实验 1-1 在 OCR 中只保留了操作与安全提示', 'BOND_POLARITY.caveat 记无现象');
has(M.BOND_POLARITY.caveat, '两个方程式的反应箭头在原文中被换行截断', 'BOND_POLARITY.caveat 记箭头截断');

obj(M.ISOMERISM, 'ISOMERISM 是对象');
eq(keysOf(M.ISOMERISM), '对象,英文,普遍性,定义,数目规律,两大类,构造异构,立体异构,caveat', 'ISOMERISM 键序列');
eq(M.ISOMERISM.对象, '同分异构现象', 'ISOMERISM.对象');
has(M.ISOMERISM.英文, 'isomerism（同分异构现象）', 'ISOMERISM.英文 记isomerism');
has(M.ISOMERISM.英文, 'isomer（同分异构体）', 'ISOMERISM.英文 记isomer');
has(M.ISOMERISM.普遍性, '同分异构现象在有机化合物中十分普遍', 'ISOMERISM.普遍性');
has(M.ISOMERISM.普遍性, '这也是有机化合物数量非常庞大的原因之一', 'ISOMERISM.普遍性 记数量庞大');
has(M.ISOMERISM.定义, '化合物具有相同的分子式，但具有不同结构的现象叫同分异构现象', 'ISOMERISM.定义');
has(M.ISOMERISM.数目规律, '有机化合物分子中的碳原子数目越多，其同分异构体的数目也越多', 'ISOMERISM.数目规律');
has(M.ISOMERISM.两大类, '有机化合物的同分异构现象主要有构造异构和立体异构', 'ISOMERISM.两大类');
has(M.ISOMERISM.构造异构, '由碳骨架不同而产生的碳架异构', 'ISOMERISM.构造异构 记碳架');
has(M.ISOMERISM.构造异构, '由官能团的位置不同而产生的位置异构', 'ISOMERISM.构造异构 记位置');
has(M.ISOMERISM.构造异构, '由官能团不同而产生的官能团异构', 'ISOMERISM.构造异构 记官能团');
has(M.ISOMERISM.立体异构, '立体异构有顺反异构和对映异构等', 'ISOMERISM.立体异构');
has(M.ISOMERISM.caveat, '「isomerism」「isomer」两个英文词在 OCR 中插在定义句中间', 'ISOMERISM.caveat 记插句中');

obj(M.ISOMER_TABLE, 'ISOMER_TABLE 是对象');
eq(keysOf(M.ISOMER_TABLE), '对象,表名,碳架异构,位置异构,官能团异构,caveat', 'ISOMER_TABLE 键序列');
eq(M.ISOMER_TABLE.对象, '有机化合物的构造异构现象（表）', 'ISOMER_TABLE.对象');
eq(M.ISOMER_TABLE.表名, '有机化合物的构造异构现象', 'ISOMER_TABLE.表名');
has(M.ISOMER_TABLE.碳架异构, 'C₄H₁₀', 'ISOMER_TABLE.碳架异构 记C₄H₁₀');
has(M.ISOMER_TABLE.碳架异构, 'CH₃—CH(CH₃)—CH₃', 'ISOMER_TABLE.碳架异构 记异丁烷');
has(M.ISOMER_TABLE.位置异构, 'CH₂=CH—CH₂—CH₃（1-丁烯）', 'ISOMER_TABLE.位置异构 记1-丁烯');
has(M.ISOMER_TABLE.位置异构, 'CH₃—CH=CH—CH₃（2-丁烯）', 'ISOMER_TABLE.位置异构 记2-丁烯');
has(M.ISOMER_TABLE.位置异构, '邻二氯苯、间二氯苯、对二氯苯', 'ISOMER_TABLE.位置异构 记二氯苯三异构');
has(M.ISOMER_TABLE.官能团异构, 'C₂H₆O', 'ISOMER_TABLE.官能团异构 记C₂H₆O');
has(M.ISOMER_TABLE.官能团异构, 'CH₃CH₂OH（乙醇）', 'ISOMER_TABLE.官能团异构 记乙醇');
has(M.ISOMER_TABLE.官能团异构, 'CH₃OCH₃（二甲醚）', 'ISOMER_TABLE.官能团异构 记二甲醚');
has(M.ISOMER_TABLE.caveat, '该表在 OCR 中错行严重', 'ISOMER_TABLE.caveat 记错行');
has(M.ISOMER_TABLE.caveat, '对位与邻位名称丢失', 'ISOMER_TABLE.caveat 记名称丢失');

obj(M.SKELETAL_FORMULA, 'SKELETAL_FORMULA 是对象');
eq(keysOf(M.SKELETAL_FORMULA), '对象,定义,实例,要点,caveat', 'SKELETAL_FORMULA 键序列');
eq(M.SKELETAL_FORMULA.对象, '键线式（资料卡片）', 'SKELETAL_FORMULA.对象');
has(M.SKELETAL_FORMULA.定义, '将碳、氢元素符号省略，只表示分子中键的连接情况和官能团', 'SKELETAL_FORMULA.定义 记省略');
has(M.SKELETAL_FORMULA.定义, '每个拐点或终点均表示有一个碳原子', 'SKELETAL_FORMULA.定义 记拐点终点');
has(M.SKELETAL_FORMULA.实例, '如丙烯可表示为键线式', 'SKELETAL_FORMULA.实例 记丙烯');
has(M.SKELETAL_FORMULA.实例, '乙醇可表示为带 OH 的键线式', 'SKELETAL_FORMULA.实例 记乙醇');
has(M.SKELETAL_FORMULA.要点, '每个拐点或终点均表示有一个碳原子，碳原子上的氢原子省略不写', 'SKELETAL_FORMULA.要点');
has(M.SKELETAL_FORMULA.caveat, '资料卡片中的两个键线式图未保留', 'SKELETAL_FORMULA.caveat 记图未保留');

obj(M.VAN_T_HOFF, 'VAN_T_HOFF 是对象');
eq(keysOf(M.VAN_T_HOFF), '对象,人物,旧理论,矛盾,新观点,证实,对映异构,二氯甲烷,勒贝尔,caveat', 'VAN_T_HOFF 键序列');
eq(M.VAN_T_HOFF.对象, '范托夫与碳价四面体学说（科学史话）', 'VAN_T_HOFF.对象');
has(M.VAN_T_HOFF.人物, '荷兰化学家范托夫', 'VAN_T_HOFF.人物 记荷兰');
has(M.VAN_T_HOFF.人物, '1901 年获诺贝尔化学奖，是第一位获得诺贝尔化学奖的科学家', 'VAN_T_HOFF.人物 记第一位');
has(M.VAN_T_HOFF.旧理论, '早期的有机化合物结构理论认为有机化合物的分子结构都是平面形的', 'VAN_T_HOFF.旧理论 记平面');
has(M.VAN_T_HOFF.矛盾, '按照平面结构理论，应当有两种异构体', 'VAN_T_HOFF.矛盾 记应有两种');
has(M.VAN_T_HOFF.矛盾, '实验事实证明，组成为 CH₂Cl₂ 的分子不存在异构体', 'VAN_T_HOFF.矛盾 记CH₂Cl₂无异构');
has(M.VAN_T_HOFF.新观点, '1874 年发表了《空间化学引论》', 'VAN_T_HOFF.新观点 记1874');
has(M.VAN_T_HOFF.新观点, '碳的 4 个价键指向正四面体的顶点，碳原子位于四面体的中心', 'VAN_T_HOFF.新观点 记正四面体');
has(M.VAN_T_HOFF.证实, '通过 X 射线晶体衍射等方法得到了证实', 'VAN_T_HOFF.证实');
has(M.VAN_T_HOFF.对映异构, '例如氯溴碘代甲烷，它就有两种异构体', 'VAN_T_HOFF.对映异构 记氯溴碘代甲烷');
has(M.VAN_T_HOFF.对映异构, '就像人的左手和右手，互为镜像却不能重合', 'VAN_T_HOFF.对映异构 记镜像');
has(M.VAN_T_HOFF.对映异构, '称为对映异构，它属于立体异构的一种', 'VAN_T_HOFF.对映异构 记属立体异构');
has(M.VAN_T_HOFF.二氯甲烷, '它的四面体模型只有一种，不存在对映异构体', 'VAN_T_HOFF.二氯甲烷');
has(M.VAN_T_HOFF.勒贝尔, '法国化学家勒贝尔', 'VAN_T_HOFF.勒贝尔 记法国');
has(M.VAN_T_HOFF.勒贝尔, '在同一时期也提出了相同的观点，与范托夫共同开辟了立体化学的新篇章', 'VAN_T_HOFF.勒贝尔 记同期');
has(M.VAN_T_HOFF.caveat, '科学史话栏目在 OCR 中双栏严重交错', 'VAN_T_HOFF.caveat 记双栏交错');


/* ===== 4. 研究层前八常量 ===== */
obj(M.RESEARCH_STEPS, 'RESEARCH_STEPS 是对象');
eq(keysOf(M.RESEARCH_STEPS), '对象,总述,步骤,前提,来源,原则,caveat', 'RESEARCH_STEPS 键序列');
eq(M.RESEARCH_STEPS.对象, '研究有机化合物的一般步骤', 'RESEARCH_STEPS.对象');
has(M.RESEARCH_STEPS.总述, '研究有机化合物一般要经过以下几个基本步骤', 'RESEARCH_STEPS.总述');
arr(M.RESEARCH_STEPS.步骤, 'RESEARCH_STEPS.步骤 是非空数组');
eq(M.RESEARCH_STEPS.步骤.length, 4, 'RESEARCH_STEPS.步骤 共 4 项');
eq(M.RESEARCH_STEPS.步骤[0], '分离、提纯', 'RESEARCH_STEPS.步骤[0]');
eq(M.RESEARCH_STEPS.步骤[1], '确定实验式', 'RESEARCH_STEPS.步骤[1]');
eq(M.RESEARCH_STEPS.步骤[2], '确定分子式', 'RESEARCH_STEPS.步骤[2]');
eq(M.RESEARCH_STEPS.步骤[3], '确定分子结构', 'RESEARCH_STEPS.步骤[3]');
has(M.RESEARCH_STEPS.前提, '进行有机化合物组成、结构、性质和应用的研究，首先要获得纯净的有机化合物', 'RESEARCH_STEPS.前提 记纯净');
has(M.RESEARCH_STEPS.来源, '从天然资源中提取有机化合物，通常得到的是含有杂质的粗品', 'RESEARCH_STEPS.来源 记粗品');
has(M.RESEARCH_STEPS.来源, '工厂生产和实验室合成的有机化合物往往也混有未反应的原料和反应副产物', 'RESEARCH_STEPS.来源 记合成混杂质');
has(M.RESEARCH_STEPS.原则, '利用有机化合物与杂质物理性质的差异将它们分离', 'RESEARCH_STEPS.原则');
has(M.RESEARCH_STEPS.caveat, '四步流程图在 OCR 中只剩「确定分子结构」一个方框文字', 'RESEARCH_STEPS.caveat 记只剩一方框');

obj(M.DISTILLATION, 'DISTILLATION 是对象');
eq(keysOf(M.DISTILLATION), '对象,英文,定义,适用,实例,装置,caveat', 'DISTILLATION 键序列');
eq(M.DISTILLATION.对象, '蒸馏', 'DISTILLATION.对象');
eq(M.DISTILLATION.英文, 'distillation。', 'DISTILLATION.英文');
has(M.DISTILLATION.定义, '蒸馏是分离和提纯液态有机化合物的常用方法', 'DISTILLATION.定义');
has(M.DISTILLATION.适用, '该有机化合物热稳定性较高', 'DISTILLATION.适用 记热稳定性');
has(M.DISTILLATION.适用, '其沸点与杂质的沸点相差较大时，可用蒸馏法提纯', 'DISTILLATION.适用 记沸点相差大');
has(M.DISTILLATION.实例, '二氯甲烷（沸点 40 ℃）', 'DISTILLATION.实例 记二氯甲烷');
has(M.DISTILLATION.实例, '三氯甲烷（沸点 62 ℃）', 'DISTILLATION.实例 记三氯甲烷');
has(M.DISTILLATION.实例, '四氯化碳（沸点 77 ℃）', 'DISTILLATION.实例 记四氯化碳');
has(M.DISTILLATION.装置, '实验室常用的蒸馏装置如图 1-7 所示', 'DISTILLATION.装置');
has(M.DISTILLATION.caveat, '图 1-7 蒸馏装置示意图未保留', 'DISTILLATION.caveat 记图未保留');
has(M.DISTILLATION.caveat, '三个沸点数值是本章分离提纯部分唯一完整的定量数据', 'DISTILLATION.caveat 记唯一完整定量');

obj(M.EXTRACTION, 'EXTRACTION 是对象');
eq(keysOf(M.EXTRACTION), '对象,英文,分类,液液,萃取剂,分液,固液,caveat', 'EXTRACTION 键序列');
eq(M.EXTRACTION.对象, '萃取', 'EXTRACTION.对象');
eq(M.EXTRACTION.英文, 'extraction。', 'EXTRACTION.英文');
has(M.EXTRACTION.分类, '萃取包括液-液萃取和固-液萃取', 'EXTRACTION.分类');
has(M.EXTRACTION.液液, '利用待分离组分在两种不互溶的溶剂中的溶解度不同', 'EXTRACTION.液液 记不互溶');
has(M.EXTRACTION.液液, '将其从一种溶剂转移到另一种溶剂的过程', 'EXTRACTION.液液 记转移');
has(M.EXTRACTION.萃取剂, '萃取用的溶剂称为萃取剂', 'EXTRACTION.萃取剂 记定义');
has(M.EXTRACTION.萃取剂, '乙醚（C₂H₅OC₂H₅）、乙酸乙酯、二氯甲烷', 'EXTRACTION.萃取剂 记三种');
has(M.EXTRACTION.分液, '将萃取后的两层液体分开需要进行分液', 'EXTRACTION.分液 记两层分开');
has(M.EXTRACTION.分液, '通过打开其上方的玻璃塞和下方的活塞可将两层液体分离', 'EXTRACTION.分液 记玻璃塞活塞');
has(M.EXTRACTION.固液, '固-液萃取是用溶剂从固体物质中溶解出待分离组分', 'EXTRACTION.固液');
has(M.EXTRACTION.caveat, '小标题「2. 萃取」在 OCR 中误作「2。萃取」', 'EXTRACTION.caveat 记误作点号');

obj(M.RECRYSTALLIZATION, 'RECRYSTALLIZATION 是对象');
eq(keysOf(M.RECRYSTALLIZATION), '对象,英文,定义,溶剂选择,重复,caveat', 'RECRYSTALLIZATION 键序列');
eq(M.RECRYSTALLIZATION.对象, '重结晶', 'RECRYSTALLIZATION.对象');
eq(M.RECRYSTALLIZATION.英文, 'recrystallization。', 'RECRYSTALLIZATION.英文');
has(M.RECRYSTALLIZATION.定义, '重结晶是提纯固体有机化合物常用的方法', 'RECRYSTALLIZATION.定义 记固体');
has(M.RECRYSTALLIZATION.定义, '利用被提纯物质与杂质在同一溶剂中的溶解度不同而将杂质除去', 'RECRYSTALLIZATION.定义 记溶解度不同');
has(M.RECRYSTALLIZATION.溶剂选择, '要求杂质在此溶剂中溶解度很小或溶解度很大，易于除去', 'RECRYSTALLIZATION.溶剂选择 记杂质');
has(M.RECRYSTALLIZATION.溶剂选择, '被提纯的有机化合物在此溶剂中的溶解度受温度的影响较大，能够进行冷却结晶', 'RECRYSTALLIZATION.溶剂选择 记温度影响大');
has(M.RECRYSTALLIZATION.重复, '如果重结晶所得的晶体纯度不能达到要求，可以再次进行重结晶', 'RECRYSTALLIZATION.重复');
has(M.RECRYSTALLIZATION.caveat, '句子在 OCR 中被小标题「3. 重结晶」截断成两行', 'RECRYSTALLIZATION.caveat 记截断');

obj(M.BENZOIC_ACID_EXPERIMENT, 'BENZOIC_ACID_EXPERIMENT 是对象');
eq(keysOf(M.BENZOIC_ACID_EXPERIMENT), '对象,问题,资料,溶解度,步骤,收率,讨论,caveat', 'BENZOIC_ACID_EXPERIMENT 键序列');
eq(M.BENZOIC_ACID_EXPERIMENT.对象, '重结晶法提纯苯甲酸（实验）', 'BENZOIC_ACID_EXPERIMENT.对象');
has(M.BENZOIC_ACID_EXPERIMENT.问题, '某粗苯甲酸样品中含有少量氯化钠和泥沙', 'BENZOIC_ACID_EXPERIMENT.问题 记氯化钠泥沙');
has(M.BENZOIC_ACID_EXPERIMENT.资料, '苯甲酸可用作食品防腐剂', 'BENZOIC_ACID_EXPERIMENT.资料 记防腐剂');
has(M.BENZOIC_ACID_EXPERIMENT.资料, '熔点 122 ℃，沸点 249 ℃', 'BENZOIC_ACID_EXPERIMENT.资料 记熔点沸点');
has(M.BENZOIC_ACID_EXPERIMENT.资料, '苯甲酸微溶于水，易溶于乙醇等有机溶剂', 'BENZOIC_ACID_EXPERIMENT.资料 记溶解性');
has(M.BENZOIC_ACID_EXPERIMENT.溶解度, '0.34 g、0.85 g、2.2 g', 'BENZOIC_ACID_EXPERIMENT.溶解度 记三数值');
has(M.BENZOIC_ACID_EXPERIMENT.溶解度, '对应温度行在 OCR 中丢失', 'BENZOIC_ACID_EXPERIMENT.溶解度 记温度行丢失');
arr(M.BENZOIC_ACID_EXPERIMENT.步骤, 'BENZOIC_ACID_EXPERIMENT.步骤 是非空数组');
eq(M.BENZOIC_ACID_EXPERIMENT.步骤.length, 4, 'BENZOIC_ACID_EXPERIMENT.步骤 共 4 项');
has(M.BENZOIC_ACID_EXPERIMENT.步骤[0], '观察粗苯甲酸样品的状态', 'BENZOIC_ACID_EXPERIMENT.步骤[0]');
has(M.BENZOIC_ACID_EXPERIMENT.步骤[1], '将 1.0 g 粗苯甲酸放入 100 mL 烧杯，加入 50 mL 蒸馏水', 'BENZOIC_ACID_EXPERIMENT.步骤[1] 记用量');
has(M.BENZOIC_ACID_EXPERIMENT.步骤[2], '使用漏斗趁热将溶液过滤至另一烧杯中', 'BENZOIC_ACID_EXPERIMENT.步骤[2] 记趁热过滤');
has(M.BENZOIC_ACID_EXPERIMENT.步骤[2], '使其缓慢冷却结晶', 'BENZOIC_ACID_EXPERIMENT.步骤[2] 记冷却结晶');
has(M.BENZOIC_ACID_EXPERIMENT.步骤[3], '并用少量蒸馏水洗涤', 'BENZOIC_ACID_EXPERIMENT.步骤[3] 记洗涤');
has(M.BENZOIC_ACID_EXPERIMENT.收率, '重结晶收率 = 晶体质量 ÷ 粗品质量 × 100%', 'BENZOIC_ACID_EXPERIMENT.收率');
arr(M.BENZOIC_ACID_EXPERIMENT.讨论, 'BENZOIC_ACID_EXPERIMENT.讨论 是非空数组');
eq(M.BENZOIC_ACID_EXPERIMENT.讨论.length, 4, 'BENZOIC_ACID_EXPERIMENT.讨论 共 4 项');
has(M.BENZOIC_ACID_EXPERIMENT.讨论[0], '重结晶法提纯苯甲酸的原理是什么', 'BENZOIC_ACID_EXPERIMENT.讨论[0]');
has(M.BENZOIC_ACID_EXPERIMENT.讨论[1], '趁热过滤的目的是什么', 'BENZOIC_ACID_EXPERIMENT.讨论[1]');
has(M.BENZOIC_ACID_EXPERIMENT.讨论[2], '多次使用了玻璃棒，分别起到了哪些作用', 'BENZOIC_ACID_EXPERIMENT.讨论[2]');
has(M.BENZOIC_ACID_EXPERIMENT.讨论[3], '如何检验提纯后的苯甲酸中氯化钠已被除净', 'BENZOIC_ACID_EXPERIMENT.讨论[3]');
has(M.BENZOIC_ACID_EXPERIMENT.caveat, '苯甲酸溶解度表的温度行', 'BENZOIC_ACID_EXPERIMENT.caveat 记温度行');
has(M.BENZOIC_ACID_EXPERIMENT.caveat, '以上均不补数', 'BENZOIC_ACID_EXPERIMENT.caveat 记不补数');

obj(M.CHROMATOGRAPHY, 'CHROMATOGRAPHY 是对象');
eq(keysOf(M.CHROMATOGRAPHY), '对象,英文,原理,固定相,历史,推广,发展,caveat', 'CHROMATOGRAPHY 键序列');
eq(M.CHROMATOGRAPHY.对象, '色谱法（科学·技术·社会）', 'CHROMATOGRAPHY.对象');
eq(M.CHROMATOGRAPHY.英文, 'chromatography。', 'CHROMATOGRAPHY.英文');
has(M.CHROMATOGRAPHY.原理, '当样品随着流动相经过固定相时', 'CHROMATOGRAPHY.原理 记流动相');
has(M.CHROMATOGRAPHY.原理, '因样品中不同组分在两相间的分配不同而实现分离', 'CHROMATOGRAPHY.原理 记分配不同');
has(M.CHROMATOGRAPHY.固定相, '目前常用的固定相有硅胶、氧化铝等', 'CHROMATOGRAPHY.固定相');
has(M.CHROMATOGRAPHY.历史, '1903 年，俄国植物生理学家和化学家茨韦特', 'CHROMATOGRAPHY.历史 记1903茨韦特');
has(M.CHROMATOGRAPHY.历史, '在管中填充碳酸钙粉末', 'CHROMATOGRAPHY.历史 记碳酸钙');
has(M.CHROMATOGRAPHY.历史, '提取出叶绿素、叶黄素和胡萝卜素等较纯的组分', 'CHROMATOGRAPHY.历史 记三色素');
has(M.CHROMATOGRAPHY.推广, '25 年后，德国化学家库恩', 'CHROMATOGRAPHY.推广 记库恩');
has(M.CHROMATOGRAPHY.推广, '在 1938 年获得了诺贝尔化学奖', 'CHROMATOGRAPHY.推广 记1938');
has(M.CHROMATOGRAPHY.发展, '纸色谱、薄层色谱、气相色谱和高效液相色谱', 'CHROMATOGRAPHY.发展 记四方法');
has(M.CHROMATOGRAPHY.caveat, '本栏目正文与图 1-10 柱色谱装置示意图图注在 OCR 中交错', 'CHROMATOGRAPHY.caveat');

obj(M.ELEMENTAL_ANALYSIS, 'ELEMENTAL_ANALYSIS 是对象');
eq(keysOf(M.ELEMENTAL_ANALYSIS), '对象,英文,定义,原理,李比希,扩展,现代,局限,caveat', 'ELEMENTAL_ANALYSIS 键序列');
eq(M.ELEMENTAL_ANALYSIS.对象, '元素分析（确定实验式）', 'ELEMENTAL_ANALYSIS.对象');
eq(M.ELEMENTAL_ANALYSIS.英文, 'elemental analysis。', 'ELEMENTAL_ANALYSIS.英文');
has(M.ELEMENTAL_ANALYSIS.定义, '元素的定性、定量分析是用化学方法测定有机化合物的元素组成', 'ELEMENTAL_ANALYSIS.定义');
has(M.ELEMENTAL_ANALYSIS.原理, '将一定量的有机化合物燃烧，转化为简单的无机物', 'ELEMENTAL_ANALYSIS.原理 记燃烧');
has(M.ELEMENTAL_ANALYSIS.原理, '确定其实验式（也称最简式）', 'ELEMENTAL_ANALYSIS.原理 记实验式');
has(M.ELEMENTAL_ANALYSIS.李比希, '德国化学家李比希', 'ELEMENTAL_ANALYSIS.李比希 记德国');
has(M.ELEMENTAL_ANALYSIS.李比希, '他用 CuO 作氧化剂', 'ELEMENTAL_ANALYSIS.李比希 记CuO');
has(M.ELEMENTAL_ANALYSIS.李比希, '生成的 CO₂ 用 KOH 浓溶液吸收，H₂O 用无水 CaCl₂ 吸收', 'ELEMENTAL_ANALYSIS.李比希 记吸收剂');
has(M.ELEMENTAL_ANALYSIS.扩展, '李比希还建立了含氮、硫、卤素等有机化合物的元素定量分析方法', 'ELEMENTAL_ANALYSIS.扩展');
has(M.ELEMENTAL_ANALYSIS.现代, '元素定量分析使用现代化的元素分析仪', 'ELEMENTAL_ANALYSIS.现代');
has(M.ELEMENTAL_ANALYSIS.局限, '元素定量分析只能确定有机化合物分子中各组成原子的最简整数比', 'ELEMENTAL_ANALYSIS.局限 记只能最简比');
has(M.ELEMENTAL_ANALYSIS.局限, '要确定它的分子式，还必须知道其相对分子质量', 'ELEMENTAL_ANALYSIS.局限 记需相对分子质量');
has(M.ELEMENTAL_ANALYSIS.caveat, '图 1-11 至图 1-13', 'ELEMENTAL_ANALYSIS.caveat 记图未保留');

obj(M.ELEMENTAL_EXAMPLE, 'ELEMENTAL_EXAMPLE 是对象');
eq(keysOf(M.ELEMENTAL_EXAMPLE), '对象,题干,解1,解2,答,caveat', 'ELEMENTAL_EXAMPLE 键序列');
eq(M.ELEMENTAL_EXAMPLE.对象, '例题：求未知物 A 的实验式', 'ELEMENTAL_EXAMPLE.对象');
has(M.ELEMENTAL_EXAMPLE.题干, '某种含 C、H、O 三种元素的未知物 A', 'ELEMENTAL_EXAMPLE.题干 记三元素');
has(M.ELEMENTAL_EXAMPLE.题干, '碳的质量分数为 52.2%，氢的质量分数为 13.1%', 'ELEMENTAL_EXAMPLE.题干 记质量分数');
has(M.ELEMENTAL_EXAMPLE.解1, 'w(O) = 100% − 52.2% − 13.1% = 34.7%', 'ELEMENTAL_EXAMPLE.解1');
has(M.ELEMENTAL_EXAMPLE.解2, '52.2%/12.01 ∶ 13.1%/1.008 ∶ 34.7%/16.00 = 2∶6∶1', 'ELEMENTAL_EXAMPLE.解2 记个数比');
eq(M.ELEMENTAL_EXAMPLE.答, '未知物 A 的实验式为 C₂H₆O。', 'ELEMENTAL_EXAMPLE.答');
has(M.ELEMENTAL_EXAMPLE.caveat, '原式中的除号与分数在 OCR 中丢失', 'ELEMENTAL_EXAMPLE.caveat 记除号丢失');


/* ===== 5. 研究层后六常量 ===== */
obj(M.MASS_SPEC, 'MASS_SPEC 是对象');
eq(keysOf(M.MASS_SPEC), '对象,英文,地位,原理,谱图,实例,碎片,高分辨,caveat', 'MASS_SPEC 键序列');
eq(M.MASS_SPEC.对象, '质谱法（确定分子式）', 'MASS_SPEC.对象');
eq(M.MASS_SPEC.英文, 'mass spectrum (MS)。', 'MASS_SPEC.英文');
has(M.MASS_SPEC.地位, '质谱法是快速、精确测定相对分子质量的重要方法', 'MASS_SPEC.地位 记快速精确');
has(M.MASS_SPEC.地位, '测定时只需要很少量的样品', 'MASS_SPEC.地位 记少量样品');
has(M.MASS_SPEC.原理, '质谱仪用高能电子流等轰击样品', 'MASS_SPEC.原理 记高能电子流');
has(M.MASS_SPEC.原理, '形成带正电荷的分子离子和碎片离子等', 'MASS_SPEC.原理 记分子离子');
has(M.MASS_SPEC.原理, '得到它们的相对质量与电荷数的比值，即质荷比', 'MASS_SPEC.原理 记质荷比');
has(M.MASS_SPEC.谱图, '以质荷比为横坐标，以各类离子的相对丰度为纵坐标', 'MASS_SPEC.谱图');
has(M.MASS_SPEC.实例, '其质谱图中最右侧的分子离子峰', 'MASS_SPEC.实例 记最右侧');
has(M.MASS_SPEC.实例, '质荷比数值为 46，因此 A 的相对分子质量为 46', 'MASS_SPEC.实例 记46');
has(M.MASS_SPEC.实例, '由此可以推算出 A 的分子式也是 C₂H₆O', 'MASS_SPEC.实例 记C₂H₆O');
has(M.MASS_SPEC.碎片, '质谱图中的碎片峰对我们确定有机化合物的分子结构有一定帮助', 'MASS_SPEC.碎片 记有帮助');
has(M.MASS_SPEC.碎片, '未知物 A 究竟是二甲醚还是乙醇？这还需要我们根据其他证据进一步推断', 'MASS_SPEC.碎片 记待推断');
has(M.MASS_SPEC.高分辨, '目前的高分辨率质谱仪还可以根据高精度的相对分子质量数据直接计算出分子式', 'MASS_SPEC.高分辨');
has(M.MASS_SPEC.caveat, '图 1-14、图 1-15 的质谱峰标注', 'MASS_SPEC.caveat 记标注散落');

obj(M.IR_SPECTRUM, 'IR_SPECTRUM 是对象');
eq(keysOf(M.IR_SPECTRUM), '对象,英文,原理,判读,实例,caveat', 'IR_SPECTRUM 键序列');
eq(M.IR_SPECTRUM.对象, '红外光谱', 'IR_SPECTRUM.对象');
eq(M.IR_SPECTRUM.英文, 'infrared spectrum (IR)。', 'IR_SPECTRUM.英文');
has(M.IR_SPECTRUM.原理, '能吸收与它的某些化学键或官能团的振动频率相同的红外线', 'IR_SPECTRUM.原理 记振动频率相同');
has(M.IR_SPECTRUM.原理, '通过红外光谱仪的记录形成该有机化合物的红外光谱图', 'IR_SPECTRUM.原理 记形成谱图');
has(M.IR_SPECTRUM.判读, '谱图中不同的化学键或官能团的吸收频率不同', 'IR_SPECTRUM.判读 记吸收频率不同');
has(M.IR_SPECTRUM.判读, '可获得分子中所含有的化学键或官能团的信息', 'IR_SPECTRUM.判读 记获得信息');
has(M.IR_SPECTRUM.实例, '从图中可以找到 C—O、C—H 和 O—H 的吸收峰', 'IR_SPECTRUM.实例 记三种吸收峰');
has(M.IR_SPECTRUM.实例, '初步推测该未知物 A 是含有羟基官能团的化合物', 'IR_SPECTRUM.实例 记羟基');
has(M.IR_SPECTRUM.实例, '结构可表示为 C₂H₅OH', 'IR_SPECTRUM.实例 记C₂H₅OH');
has(M.IR_SPECTRUM.caveat, '图 1-16 横坐标波数刻度「ສఌcm⁻¹」为 OCR 乱码', 'IR_SPECTRUM.caveat 记乱码');

obj(M.NMR, 'NMR 是对象');
eq(keysOf(M.NMR), '对象,英文,原理,化学位移,能获得,δ基准,实例,对比,结论,caveat', 'NMR 键序列');
eq(M.NMR.对象, '核磁共振氢谱', 'NMR.对象');
eq(M.NMR.英文, 'nuclear magnetic resonance spectrum (NMR)。', 'NMR.英文');
has(M.NMR.原理, '氢原子核具有磁性', 'NMR.原理 记磁性');
has(M.NMR.原理, '其中的氢核会吸收特定频率电磁波的能量而产生核磁共振现象', 'NMR.原理 记共振现象');
has(M.NMR.化学位移, '具有不同的化学位移（用 δ 表示）', 'NMR.化学位移 记δ');
has(M.NMR.化学位移, '吸收峰的面积与氢原子数成正比', 'NMR.化学位移 记面积成正比');
has(M.NMR.能获得, '分子中有几种处于不同化学环境的氢原子及它们的相对数目', 'NMR.能获得 记几种氢');
has(M.NMR.δ基准, '以 (CH₃)₄Si 的氢原子信号的 δ 为 0', 'NMR.δ基准 记四甲基硅');
has(M.NMR.δ基准, '多数有机化合物氢原子的信号发生在 0 到 10 之间', 'NMR.δ基准 记0到10');
has(M.NMR.实例, 'A 的分子中有 3 种处于不同化学环境的氢原子，个数比为 3∶2∶1', 'NMR.实例 记3种321');
has(M.NMR.对比, '前者分子中的 6 个氢原子的化学环境相同，对应的核磁共振氢谱图中只有一组峰', 'NMR.对比 记二甲醚一组峰');
has(M.NMR.对比, '后者分子中有 3 种处于不同化学环境的氢原子，个数比为 3∶2∶1', 'NMR.对比 记乙醇三种氢');
has(M.NMR.结论, '未知物 A 的结构简式应该是 CH₃CH₂OH，而不是 CH₃OCH₃', 'NMR.结论');
has(M.NMR.caveat, '「不同化学环境中的氢原子」在 OCR 中缺首字作「同化学环境中的氢原子」', 'NMR.caveat 记缺首字');

obj(M.XRD, 'XRD 是对象');
eq(keysOf(M.XRD), '对象,英文,原理,能获得,地位,我国,caveat', 'XRD 键序列');
eq(M.XRD.对象, 'X 射线衍射', 'XRD.对象');
eq(M.XRD.英文, 'X ray diffraction (XRD)。', 'XRD.英文');
has(M.XRD.原理, 'X 射线是一种波长很短（约 10⁻¹⁰ m）的电磁波', 'XRD.原理 记波长');
has(M.XRD.原理, '它和晶体中的原子相互作用可以产生衍射图', 'XRD.原理 记衍射图');
has(M.XRD.能获得, '包括键长、键角等分子结构信息', 'XRD.能获得 记键长键角');
has(M.XRD.地位, '特别是复杂的生物大分子', 'XRD.地位 记生物大分子');
has(M.XRD.地位, 'X 射线衍射已成为物质结构测定的一种重要技术', 'XRD.地位 记重要技术');
has(M.XRD.我国, '我国科学家通过 X 射线衍射获得了青蒿素的分子结构', 'XRD.我国');
has(M.XRD.caveat, '「10⁻¹⁰ m」的上标在 OCR 中丢失，作「10-10 m」', 'XRD.caveat 记上标丢失');

obj(M.ARTEMISININ, 'ARTEMISININ 是对象');
eq(keysOf(M.ARTEMISININ), '对象,提取,元素分析,谱学,化学法,最终,caveat', 'ARTEMISININ 键序列');
eq(M.ARTEMISININ.对象, '青蒿素结构的测定（科学·技术·社会）', 'ARTEMISININ.对象');
has(M.ARTEMISININ.提取, '我国屠呦呦等科学家使用乙醚从中药中提取并用柱色谱分离得到抗疟有效成分青蒿素', 'ARTEMISININ.提取 记屠呦呦乙醚柱色谱');
has(M.ARTEMISININ.元素分析, '1975 年底', 'ARTEMISININ.元素分析 记1975年底');
has(M.ARTEMISININ.元素分析, '确定青蒿素的相对分子质量为 282，分子式为 C₁₅H₂₂O₅', 'ARTEMISININ.元素分析 记282与C₁₅H₂₂O₅');
has(M.ARTEMISININ.谱学, '确定青蒿素分子中含有酯基和甲基等结构片段', 'ARTEMISININ.谱学 记酯基甲基');
has(M.ARTEMISININ.化学法, '通过化学反应证明其分子中含有过氧基（—O—O—）', 'ARTEMISININ.化学法 记过氧基');
has(M.ARTEMISININ.最终, '中国科学家通过 X 射线衍射最终测定了青蒿素的分子结构', 'ARTEMISININ.最终 记X射线衍射');
has(M.ARTEMISININ.caveat, '本栏目双栏交错，四段文字顺序被打乱', 'ARTEMISININ.caveat 记双栏');

obj(M.SECTION2_EXERCISES, 'SECTION2_EXERCISES 是对象');
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', 'SECTION2_EXERCISES 键序列');
eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', 'SECTION2_EXERCISES.对象');
arr(M.SECTION2_EXERCISES.items, 'SECTION2_EXERCISES.items 是非空数组');
eq(M.SECTION2_EXERCISES.items.length, 9, 'SECTION2_EXERCISES.items 共 9 项');
eq(M.SECTION2_EXERCISES.items[0].题号, 1, 'SECTION2_EXERCISES 第 1 题题号');
has(M.SECTION2_EXERCISES.items[0].题干, '甲烷与氯气在光照条件下反应', 'SECTION2_EXERCISES 第 1 题题干');
eq(M.SECTION2_EXERCISES.items[0].选项.length, 2, 'SECTION2_EXERCISES 第 1 题只有 2 选项');
eq(M.SECTION2_EXERCISES.items[0].选项[0], 'A. 萃取', 'SECTION2_EXERCISES 第 1 题 A');
eq(M.SECTION2_EXERCISES.items[0].选项[1], 'D. 重结晶', 'SECTION2_EXERCISES 第 1 题 D');
has(M.SECTION2_EXERCISES.items[1].题干, '3.0 g 某有机化合物在足量氧气中完全燃烧', 'SECTION2_EXERCISES 第 2 题题干');
has(M.SECTION2_EXERCISES.items[1].题干, '生成 4.4 g CO₂ 和 1.8 g H₂O', 'SECTION2_EXERCISES 第 2 题 记产物质量');
eq(M.SECTION2_EXERCISES.items[1].选项.length, 4, 'SECTION2_EXERCISES 第 2 题 4 选项');
has(M.SECTION2_EXERCISES.items[1].选项[3], '碳原子数与氢原子数之比一定是 1∶2', 'SECTION2_EXERCISES 第 2 题 D');
has(M.SECTION2_EXERCISES.items[2].题干, '某有机化合物样品的质谱图如下图所示', 'SECTION2_EXERCISES 第 3 题题干');
eq(M.SECTION2_EXERCISES.items[2].选项.length, 1, 'SECTION2_EXERCISES 第 3 题只有 1 选项');
has(M.SECTION2_EXERCISES.items[3].题干, '其核磁共振氢谱中有两组峰的是', 'SECTION2_EXERCISES 第 4 题题干');
eq(M.SECTION2_EXERCISES.items[3].选项[2], 'C. CH₃OCH₃', 'SECTION2_EXERCISES 第 4 题 C');
has(M.SECTION2_EXERCISES.items[4].题干, '乙酰苯胺是一种具有解热镇痛作用的白色晶体', 'SECTION2_EXERCISES 第 5 题题干');
has(M.SECTION2_EXERCISES.items[4].题干, '20 ℃ 时在乙醇中的溶解度为 36.9 g', 'SECTION2_EXERCISES 第 5 题 记36.9');
eq(M.SECTION2_EXERCISES.items[4].选项[3], 'D. 用乙醇作溶剂进行重结晶', 'SECTION2_EXERCISES 第 5 题 D');
has(M.SECTION2_EXERCISES.items[5].题干, '生成 0.1 mol CO₂ 和 0.1 mol H₂O', 'SECTION2_EXERCISES 第 6 题题干');
has(M.SECTION2_EXERCISES.items[6].题干, '咖啡因中各元素的质量分数是：碳 49.5%，氢 5.2%，氮 28.9%，氧 16.4%', 'SECTION2_EXERCISES 第 7 题题干 记四质量分数');
has(M.SECTION2_EXERCISES.items[6].题干, '质谱法测得咖啡因的相对分子质量为 194', 'SECTION2_EXERCISES 第 7 题 记194');
has(M.SECTION2_EXERCISES.items[7].题干, '丙醇有两种属于醇类的同分异构体', 'SECTION2_EXERCISES 第 8 题题干');
has(M.SECTION2_EXERCISES.items[7].题干, 'CH₃CH₂CH₂OH 与 CH₃—CH(OH)—CH₃', 'SECTION2_EXERCISES 第 8 题 记两异构体');
has(M.SECTION2_EXERCISES.items[8].题干, '该有机化合物中各元素的质量分数是：碳 38.7%，氢 9.7%，氧 51.6%', 'SECTION2_EXERCISES 第 9 题题干 记三质量分数');
has(M.SECTION2_EXERCISES.items[8].题干, '该有机化合物的密度是同温同压下氢气密度的 31 倍', 'SECTION2_EXERCISES 第 9 题 记31倍');
has(M.SECTION2_EXERCISES.items[8].题干, '红外光谱中有羟基 O—H 和烃基 C—H 的吸收峰', 'SECTION2_EXERCISES 第 9 题 记红外吸收峰');
has(M.SECTION2_EXERCISES.caveat, '第 1 题只有 A、D 两个选项，B、C 在 OCR 中丢失', 'SECTION2_EXERCISES.caveat 记第 1 题缺项');
has(M.SECTION2_EXERCISES.caveat, '第 3 题只有 A 项，其余选项丢失且质谱图未保留', 'SECTION2_EXERCISES.caveat 记第 3 题缺项');
has(M.SECTION2_EXERCISES.caveat, '化钠可分散在乙醇中形成胶体', 'SECTION2_EXERCISES.caveat 记脱句');


/* ===== 6. 综合三常量 ===== */
obj(M.INTEGRATION, 'INTEGRATION 是对象');
eq(keysOf(M.INTEGRATION), '对象,一结构特点,二分类,三同分异构,四研究方法,caveat', 'INTEGRATION 键序列');
eq(M.INTEGRATION.对象, '整理与提升', 'INTEGRATION.对象');
has(M.INTEGRATION.一结构特点, '有机化合物的分子结构决定于原子间的连接顺序、成键方式和空间排布', 'INTEGRATION.一结构特点 记三要素');
has(M.INTEGRATION.一结构特点, '对应 sp³、sp²、sp', 'INTEGRATION.一结构特点 记三种杂化');
has(M.INTEGRATION.二分类, '碳骨架和官能团是认识有机化合物分类与性质的两个重要视角', 'INTEGRATION.二分类 记两视角');
has(M.INTEGRATION.二分类, '依据碳骨架分类与依据官能团分类各以树状图给出', 'INTEGRATION.二分类 记树状图');
has(M.INTEGRATION.三同分异构, '分子式相同、结构不同的化合物互称同分异构体', 'INTEGRATION.三同分异构 记定义');
has(M.INTEGRATION.三同分异构, '构造异构（碳架异构、官能团异构）与立体异构（顺反异构、对映异构）', 'INTEGRATION.三同分异构 记两大类');
has(M.INTEGRATION.四研究方法, '有机化合物的分离和提纯是测定其分子结构的基础', 'INTEGRATION.四研究方法 记基础');
has(M.INTEGRATION.四研究方法, '分离提纯（蒸馏、萃取、重结晶）、确定实验式、确定分子式、确定分子结构（红外光谱、核磁共振氢谱、X 射线衍射）', 'INTEGRATION.四研究方法 记四步与手段');
has(M.INTEGRATION.caveat, '「构造异构」下的「位置异构」在整理与提升的三同分异构树中被漏掉', 'INTEGRATION.caveat 记位置异构被漏');

obj(M.REVIEW_EXERCISES, 'REVIEW_EXERCISES 是对象');
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', 'REVIEW_EXERCISES 键序列');
eq(M.REVIEW_EXERCISES.对象, '复习与提高', 'REVIEW_EXERCISES.对象');
arr(M.REVIEW_EXERCISES.items, 'REVIEW_EXERCISES.items 是非空数组');
eq(M.REVIEW_EXERCISES.items.length, 8, 'REVIEW_EXERCISES.items 共 8 项');
eq(M.REVIEW_EXERCISES.items[0].题号, 1, 'REVIEW_EXERCISES 第 1 题题号');
has(M.REVIEW_EXERCISES.items[0].题干, '某气体在标准状况下的密度为 1.25 g/L', 'REVIEW_EXERCISES 第 1 题题干 记1.25');
eq(M.REVIEW_EXERCISES.items[0].选项[0], 'A. 26', 'REVIEW_EXERCISES 第 1 题 A');
eq(M.REVIEW_EXERCISES.items[0].选项[1], 'B. 28', 'REVIEW_EXERCISES 第 1 题 B');
eq(M.REVIEW_EXERCISES.items[0].选项[2], 'C. 32', 'REVIEW_EXERCISES 第 1 题 C');
eq(M.REVIEW_EXERCISES.items[0].选项[3], 'D. 125', 'REVIEW_EXERCISES 第 1 题 D');
has(M.REVIEW_EXERCISES.items[1].题干, '下列有机化合物的一氯代物存在同分异构体的是', 'REVIEW_EXERCISES 第 2 题题干');
eq(M.REVIEW_EXERCISES.items[1].选项[3], 'D. CH₃—C(CH₃)₃', 'REVIEW_EXERCISES 第 2 题 D');
has(M.REVIEW_EXERCISES.items[2].题干, '下列反应中有 C—H 断裂的是', 'REVIEW_EXERCISES 第 3 题题干');
eq(M.REVIEW_EXERCISES.items[2].选项[2], 'C. 乙醇与钠反应', 'REVIEW_EXERCISES 第 3 题 C');
has(M.REVIEW_EXERCISES.items[3].题干, '某有机化合物样品的核磁共振氢谱如下图所示', 'REVIEW_EXERCISES 第 4 题题干');
eq(M.REVIEW_EXERCISES.items[3].选项.length, 0, 'REVIEW_EXERCISES 第 4 题选项全缺');
has(M.REVIEW_EXERCISES.items[4].题干, '某芳香烃的相对分子质量为 106，分子中有 3 种化学环境不同的氢原子', 'REVIEW_EXERCISES 第 5 题题干 记106与3种氢');
eq(M.REVIEW_EXERCISES.items[4].选项[0], 'A. 乙苯', 'REVIEW_EXERCISES 第 5 题 A');
eq(M.REVIEW_EXERCISES.items[4].选项[1], 'B. 邻二甲苯', 'REVIEW_EXERCISES 第 5 题 B');
eq(M.REVIEW_EXERCISES.items[4].选项[3], 'D. 对二甲苯', 'REVIEW_EXERCISES 第 5 题 D');
has(M.REVIEW_EXERCISES.items[5].题干, '下列说法不正确的是', 'REVIEW_EXERCISES 第 6 题题干');
has(M.REVIEW_EXERCISES.items[5].选项[1], '分离正己烷（沸点 69 ℃）和正庚烷（沸点 98 ℃）可采用蒸馏的方法', 'REVIEW_EXERCISES 第 6 题 B');
has(M.REVIEW_EXERCISES.items[5].选项[2], '某有机化合物的相对分子质量为 58', 'REVIEW_EXERCISES 第 6 题 C');
has(M.REVIEW_EXERCISES.items[5].选项[3], '生成 CO₂ 和 H₂O 的物质的量之比为 1∶1，则其实验式为 CH₂', 'REVIEW_EXERCISES 第 6 题 D');
has(M.REVIEW_EXERCISES.items[6].题干, '维生素 C 是重要的营养素', 'REVIEW_EXERCISES 第 7 题题干');
has(M.REVIEW_EXERCISES.items[6].题干, '维生素 C 具有较强的还原性', 'REVIEW_EXERCISES 第 7 题 记还原性');
has(M.REVIEW_EXERCISES.items[7].题干, '青蒿素是我国科学家从传统中药中发现的能治疗疟疾的有机化合物', 'REVIEW_EXERCISES 第 8 题题干');
has(M.REVIEW_EXERCISES.items[7].题干, '它可以用有机溶剂 A 从中药中提取', 'REVIEW_EXERCISES 第 8 题 记溶剂A');
eq(M.REVIEW_EXERCISES.items[7].选项.length, 4, 'REVIEW_EXERCISES 第 8 题 4 选项');
eq(M.REVIEW_EXERCISES.items[7].选项[0], 'a. 分子式为 C₁₄H₂₀O₅', 'REVIEW_EXERCISES 第 8 题 a');
has(M.REVIEW_EXERCISES.items[7].选项[1], '分子中含有酯基和醚键', 'REVIEW_EXERCISES 第 8 题 b');
has(M.REVIEW_EXERCISES.items[7].选项[2], '易溶于有机溶剂 A，不易溶于水', 'REVIEW_EXERCISES 第 8 题 c');
has(M.REVIEW_EXERCISES.items[7].选项[3], '分子中的所有原子不在同一平面', 'REVIEW_EXERCISES 第 8 题 d');
has(M.REVIEW_EXERCISES.caveat, '第 4 题核磁共振氢谱图未保留，四个选项全部丢失', 'REVIEW_EXERCISES.caveat 记第 4 题');
has(M.REVIEW_EXERCISES.caveat, '第 5 题 C 项结构式在 OCR 中错行', 'REVIEW_EXERCISES.caveat 记第 5 题');
has(M.REVIEW_EXERCISES.caveat, '教材原意为 2∶3', 'REVIEW_EXERCISES.caveat 记面积比原意');

obj(M.TEXT_BOUNDARY, 'TEXT_BOUNDARY 是对象');
eq(keysOf(M.TEXT_BOUNDARY), '对象,行数,节结构,表1_1,图未保留,上标丢失,英文残留,构造异构表,苯甲酸表,实验记录表,双栏交错,乱码,小标题误字,缺题干,空表,选项残缺,末尾残留,核磁缺字,caveat', 'TEXT_BOUNDARY 键序列');
eq(M.TEXT_BOUNDARY.对象, '本章 OCR 异常清单', 'TEXT_BOUNDARY.对象');
has(M.TEXT_BOUNDARY.行数, '共 587 行', 'TEXT_BOUNDARY.行数');
has(M.TEXT_BOUNDARY.节结构, '连排在第 1—3 行，无空行分隔', 'TEXT_BOUNDARY.节结构');
has(M.TEXT_BOUNDARY.表1_1, '烷烃行没有官能团', 'TEXT_BOUNDARY.表1_1 记烷烃无官能团');
has(M.TEXT_BOUNDARY.图未保留, '本章全部插图未保留，只有图注', 'TEXT_BOUNDARY.图未保留 记只有图注');
has(M.TEXT_BOUNDARY.图未保留, '图 1-20 青蒿素分子结构', 'TEXT_BOUNDARY.图未保留 记最后一图');
has(M.TEXT_BOUNDARY.上标丢失, '「10⁻¹⁰ m」作「10-10 m」', 'TEXT_BOUNDARY.上标丢失 记10-10');
has(M.TEXT_BOUNDARY.上标丢失, '「sp³」「sp²」在正文中作「sp3」「sp2」', 'TEXT_BOUNDARY.上标丢失 记sp3sp2');
has(M.TEXT_BOUNDARY.英文残留, 'isomerism、isomer、separation、purification', 'TEXT_BOUNDARY.英文残留 记前四词');
has(M.TEXT_BOUNDARY.英文残留, 'X ray diffraction (XRD)、functional group', 'TEXT_BOUNDARY.英文残留 记后两词');
has(M.TEXT_BOUNDARY.构造异构表, 'C₆H₄Cl₂ 只剩三个「Cl」碎片与「间二氯苯」一个名称', 'TEXT_BOUNDARY.构造异构表');
has(M.TEXT_BOUNDARY.苯甲酸表, '苯甲酸在水中的溶解度表温度行整行丢失', 'TEXT_BOUNDARY.苯甲酸表');
has(M.TEXT_BOUNDARY.实验记录表, '收率公式「晶体质量粗品质量」的分数线丢失', 'TEXT_BOUNDARY.实验记录表');
has(M.TEXT_BOUNDARY.双栏交错, '科学史话「范托夫与碳价四面体学说」双栏严重交错', 'TEXT_BOUNDARY.双栏交错 记范托夫');
has(M.TEXT_BOUNDARY.乱码, '「ສఌcm⁻¹」「ฉ஝Ὅcm-1」', 'TEXT_BOUNDARY.乱码 记两处坐标');
has(M.TEXT_BOUNDARY.小标题误字, '第二节小标题「2. 萃取」作「2。萃取」', 'TEXT_BOUNDARY.小标题误字');
has(M.TEXT_BOUNDARY.缺题干, '复习与提高第 4 题四个选项全缺', 'TEXT_BOUNDARY.缺题干 记第 4 题');
has(M.TEXT_BOUNDARY.空表, '0.56、0.84、3.5、5.5 四个数值', 'TEXT_BOUNDARY.空表 记四数值');
has(M.TEXT_BOUNDARY.选项残缺, '化钠可分散在乙醇中形成胶体', 'TEXT_BOUNDARY.选项残缺');
has(M.TEXT_BOUNDARY.末尾残留, '文件末尾止于复习与提高第 8 题第 ③ 小题', 'TEXT_BOUNDARY.末尾残留');
has(M.TEXT_BOUNDARY.核磁缺字, '「不同化学环境中的氢原子」在 OCR 中缺首字', 'TEXT_BOUNDARY.核磁缺字');
has(M.TEXT_BOUNDARY.caveat, '以上 18 类异常全部照录教材 OCR 实际状态', 'TEXT_BOUNDARY.caveat 记18类');


/* ===== 7. layerOf / classOf ===== */
const LF_CASES = [
  ['分类层', '分类层'],
  ['官能团层', '分类层'],
  ['第一节', '分类层'],
  ['结构层', '结构层'],
  ['共价键', '结构层'],
  ['同分异构', '结构层'],
  ['研究层', '研究层'],
  ['第二节', '研究层'],
  ['分离提纯', '研究层'],
];
for (const [q, o] of LF_CASES) {
  const r = M.layerOf(q);
  obj(r, 'layerOf(' + q + ') 返回对象');
  eq(keysOf(r), LFK, 'layerOf(' + q + ') 键序列');
  eq(r.层, o, 'layerOf(' + q + ').层');
  str(r.核心问题, 'layerOf(' + q + ').核心问题');
  str(r.判据, 'layerOf(' + q + ').判据');
  str(r.边界, 'layerOf(' + q + ').边界');
}
has(M.layerOf('分类层').核心问题, '有机化合物怎么归类', 'layerOf(分类层).核心问题 记怎么归类');
has(M.layerOf('分类层').判据, '凡涉及碳骨架分类、官能团分类、官能团定义', 'layerOf(分类层).判据 记判据');
has(M.layerOf('分类层').边界, '不讲分子内部共价键的类型与极性', 'layerOf(分类层).边界 记不含结构层');
has(M.layerOf('结构层').核心问题, '分子内部的键是什么类型、有没有极性', 'layerOf(结构层).核心问题');
has(M.layerOf('结构层').判据, '凡涉及 σ 键与 π 键、共价键极性、断键部位', 'layerOf(结构层).判据');
has(M.layerOf('结构层').边界, '不讲怎么测定结构（属研究层）', 'layerOf(结构层).边界');
has(M.layerOf('研究层').核心问题, '拿到一个未知有机化合物，怎么从粗品走到确定分子结构', 'layerOf(研究层).核心问题');
has(M.layerOf('研究层').判据, '凡涉及分离提纯（蒸馏、萃取、重结晶、色谱法）', 'layerOf(研究层).判据');
has(M.layerOf('研究层').边界, '不讲有机化合物本身怎么分类', 'layerOf(研究层).边界');
const L3 = M.layerOf('三层');
obj(L3, 'layerOf(三层) 返回对象');
eq(keysOf(L3), Q4K, 'layerOf(三层) 返回 Q4 四字段');
eq(L3.对象, '本章三层划分', 'layerOf(三层).对象');
has(L3.依据, '本章按「分类层 / 结构层 / 研究层」三层组织', 'layerOf(三层).依据');
has(L3.要点, '结构层对应第一节「二、有机化合物中的共价键」', 'layerOf(三层).要点 记结构层对应');
has(L3.注意, '三层依次回答：有机化合物怎么归类', 'layerOf(三层).注意');
eq(keysOf(M.layerOf('划分')), Q4K, 'layerOf(划分) 返回 Q4 四字段');
eq(keysOf(M.layerOf('哪层')), Q4K, 'layerOf(哪层) 返回 Q4 四字段');
const lE = M.layerOf('量子色动力学胶子禁闭');
ok(lE !== null, 'layerOf 未命中返回非 null');
eq(lE === null ? undefined : keysOf(lE), LFE, 'layerOf 未命中 5 键');
eq(lE === null ? undefined : lE.层, null, 'layerOf 未命中 层 为 null');
has(lE === null ? '' : lE.说明, '未匹配到层：可问分类层、结构层、研究层，或三层划分依据。', 'layerOf 未命中 说明文字');
ok(M.layerOf('') === null, 'layerOf 空白串返回 null');
ok(M.layerOf(null) === null, 'layerOf null 返回 null');
ok(M.layerOf(undefined) === null, 'layerOf undefined 返回 null');
ok(M.layerOf('   ') === null, 'layerOf 纯空白返回 null');

const CL_CASES = [
  ['碳骨架', '依据碳骨架分类'],
  ['链状', '依据碳骨架分类'],
  ['环状', '依据碳骨架分类'],
  ['官能团', '官能团'],
  ['表1-1', '表 1-1 有机化合物的主要类别'],
  ['烷烃', '烷烃'],
  ['甲烷', '烷烃'],
  ['烯烃', '烯烃'],
  ['炔烃', '炔烃'],
  ['芳香烃', '芳香烃'],
  ['卤代烃', '卤代烃'],
  ['酚', '酚'],
  ['醇', '醇'],
  ['醚', '醚'],
  ['醛', '醛'],
  ['酮', '酮'],
  ['羧酸', '羧酸'],
  ['乙酸', '羧酸'],
  ['酯', '酯'],
  ['酰胺', '酰胺'],
  ['胺', '胺'],
  ['脂环', '脂环化合物'],
  ['脂肪烃', '脂肪烃'],
  ['芳香族', '芳香族化合物'],
  ['烃', '烃'],
  ['有机化合物', '有机化合物'],
  ['分类', '有机化合物的两种分类方法'],
];
for (const [q, o] of CL_CASES) {
  const r = M.classOf(q);
  obj(r, 'classOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'classOf(' + q + ') 键序列');
  eq(r.对象, o, 'classOf(' + q + ').对象');
  str(r.依据, 'classOf(' + q + ').依据');
  str(r.要点, 'classOf(' + q + ').要点');
  str(r.注意, 'classOf(' + q + ').注意');
}
has(M.classOf('碳骨架').依据, '根据碳原子组成的分子骨架，有机化合物主要分为链状化合物和环状化合物', 'classOf(碳骨架).依据');
has(M.classOf('官能团').依据, '决定有机化合物特性的原子或原子团叫官能团', 'classOf(官能团).依据 记官能团定义');
has(M.classOf('烷烃').要点, 'CH₄', 'classOf(烷烃).要点 记CH₄');
has(M.classOf('脂环').依据, '环状化合物又可分为脂环化合物和芳香族化合物', 'classOf(脂环).依据');
has(M.classOf('脂肪烃').依据, '链状化合物又可分为脂肪烃和脂肪烃衍生物', 'classOf(' + '脂肪烃).依据');
has(M.classOf('芳香族').注意, '溴苯', 'classOf(芳香族).注意 记溴苯');
has(M.classOf('烃').依据, '仅含碳和氢两种元素的有机化合物称为碳氢化合物', 'classOf(烃).依据 记碳氢');
has(M.classOf('有机化合物').依据, '有机化合物中的原子主要以共价键相结合', 'classOf(有机化合物).依据 记共价键');
const cE = M.classOf('量子色动力学胶子禁闭');
ok(cE !== null, 'classOf 未命中返回非 null');
eq(cE === null ? undefined : keysOf(cE), Q4E, 'classOf 未命中 5 键');
eq(cE === null ? undefined : cE.对象, null, 'classOf 未命中 对象 为 null');
has(cE === null ? '' : cE.说明, '未匹配到分类对象：可问碳骨架、链状化合物、环状化合物、官能团、表 1-1、各类有机化合物名称。', 'classOf 未命中 说明文字');
ok(M.classOf('') === null, 'classOf 空白串返回 null');
ok(M.classOf(null) === null, 'classOf null 返回 null');
ok(M.classOf(undefined) === null, 'classOf undefined 返回 null');
ok(M.classOf('   ') === null, 'classOf 纯空白返回 null');

/* ===== 8. bondOf / isomerOf ===== */
const BO_CASES = [
  ['σ键', 'σ 键'],
  ['π键', 'π 键'],
  ['pi', 'π 键'],
  ['共价键的类型', '共价键的类型'],
  ['极性', '共价键的极性与有机反应'],
  ['活性部位', '共价键的极性与有机反应'],
  ['乙醇与钠', '实验 1-1 乙醇与钠的反应'],
  ['氢溴酸', '乙醇与氢溴酸的反应'],
  ['基团', '基团之间的相互影响'],
  ['速率', '有机反应的特点'],
  ['断键', '共价键断裂的多样性'],
  ['取代反应', '取代反应与 σ 键'],
  ['加成反应', '加成反应与 π 键'],
  ['绕键轴', 'σ 键与 π 键的旋转差别'],
  ['单键', '单键、双键、三键中的键型构成'],
  ['共价键', '有机化合物中的共价键'],
];
for (const [q, o] of BO_CASES) {
  const r = M.bondOf(q);
  obj(r, 'bondOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'bondOf(' + q + ') 键序列');
  eq(r.对象, o, 'bondOf(' + q + ').对象');
  str(r.依据, 'bondOf(' + q + ').依据');
  str(r.要点, 'bondOf(' + q + ').要点');
  str(r.注意, 'bondOf(' + q + ').注意');
}
has(M.bondOf('σ键').依据, '以「头碰头」的形式相互重叠', 'bondOf(σ键).依据 记头碰头');
has(M.bondOf('π键').依据, '以「肩并肩」的形式从侧面重叠', 'bondOf(π键).依据 记肩并肩');
has(M.bondOf('极性').依据, '偏移的程度越大，共价键极性越强，在反应中越容易发生断裂', 'bondOf(极性).依据');
has(M.bondOf('乙醇与钠').依据, '约绿豆大', 'bondOf(乙醇与钠).依据 记绿豆大');
has(M.bondOf('氢溴酸').依据, '碳氧键发生了断裂', 'bondOf(氢溴酸).依据 记C—O断');
has(M.bondOf('速率').依据, '有机化合物的反应速率一般较小', 'bondOf(速率).依据');
has(M.bondOf('单键').依据, '单键是 σ 键', 'bondOf(单键).依据');
has(M.bondOf('绕键轴').要点, '不能绕键轴旋转', 'bondOf(绕键轴).要点');
const bE = M.bondOf('量子色动力学胶子禁闭');
ok(bE !== null, 'bondOf 未命中返回非 null');
eq(bE === null ? undefined : keysOf(bE), Q4E, 'bondOf 未命中 5 键');
eq(bE === null ? undefined : bE.对象, null, 'bondOf 未命中 对象 为 null');
has(bE === null ? '' : bE.说明, '未匹配到共价键对象：可问 σ 键、π 键、共价键极性、活性部位、绕键轴旋转、单键双键三键、取代反应、加成反应、乙醇与钠。', 'bondOf 未命中 说明文字');
ok(M.bondOf('') === null, 'bondOf 空白串返回 null');
ok(M.bondOf(null) === null, 'bondOf null 返回 null');
ok(M.bondOf(undefined) === null, 'bondOf undefined 返回 null');
ok(M.bondOf('   ') === null, 'bondOf 纯空白返回 null');

const IS_CASES = [
  ['同分异构现象', '同分异构现象'],
  ['同分异构体', '同分异构体'],
  ['构造异构', '构造异构'],
  ['碳架异构', '碳架异构'],
  ['位置异构', '位置异构'],
  ['官能团异构', '官能团异构'],
  ['立体异构', '立体异构'],
  ['对映异构', '对映异构'],
  ['顺反异构', '顺反异构'],
  ['键线式', '键线式'],
  ['范托夫', '范托夫的碳价四面体学说'],
  ['二氯甲烷', '二氯甲烷不存在异构体'],
  ['同分异构', '同分异构现象总览'],
];
for (const [q, o] of IS_CASES) {
  const r = M.isomerOf(q);
  obj(r, 'isomerOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'isomerOf(' + q + ') 键序列');
  eq(r.对象, o, 'isomerOf(' + q + ').对象');
  str(r.依据, 'isomerOf(' + q + ').依据');
  str(r.要点, 'isomerOf(' + q + ').要点');
  str(r.注意, 'isomerOf(' + q + ').注意');
}
has(M.isomerOf('同分异构现象').依据, '化合物具有相同的分子式，但具有不同结构的现象叫同分异构现象', 'isomerOf(同分异构现象).依据');
has(M.isomerOf('碳架异构').要点, 'C₄H₁₀', 'isomerOf(碳架异构).要点 记C₄H₁₀');
has(M.isomerOf('位置异构').要点, '1-丁烯', 'isomerOf(位置异构).要点 记1-丁烯');
has(M.isomerOf('官能团异构').要点, '二甲醚', 'isomerOf(官能团异构).要点 记二甲醚');
has(M.isomerOf('对映异构').依据, '互为镜像却不能重合', 'isomerOf(对映异构).依据 记镜像');
has(M.isomerOf('键线式').依据, '每个拐点或终点均表示有一个碳原子', 'isomerOf(键线式).依据');
has(M.isomerOf('范托夫').依据, '1874', 'isomerOf(范托夫).依据 记1874');
has(M.isomerOf('二氯甲烷').依据, 'CH₂Cl₂', 'isomerOf(二氯甲烷).依据 记CH₂Cl₂');
const iE = M.isomerOf('量子色动力学胶子禁闭');
ok(iE !== null, 'isomerOf 未命中返回非 null');
eq(iE === null ? undefined : keysOf(iE), Q4E, 'isomerOf 未命中 5 键');
eq(iE === null ? undefined : iE.对象, null, 'isomerOf 未命中 对象 为 null');
has(iE === null ? '' : iE.说明, '未匹配到同分异构对象：可问同分异构现象、同分异构体、构造异构、碳架异构、位置异构、官能团异构、立体异构、对映异构、键线式、范托夫。', 'isomerOf 未命中 说明文字');
ok(M.isomerOf('') === null, 'isomerOf 空白串返回 null');
ok(M.isomerOf(null) === null, 'isomerOf null 返回 null');
ok(M.isomerOf(undefined) === null, 'isomerOf undefined 返回 null');
ok(M.isomerOf('   ') === null, 'isomerOf 纯空白返回 null');


/* ===== 9. methodOf / spectrumOf / stepOf / sectionOf ===== */
const ME_CASES = [
  ['蒸馏', '蒸馏'],
  ['萃取', '萃取'],
  ['萃取剂', '萃取剂'],
  ['液-液萃取', '液-液萃取'],
  ['固-液萃取', '固-液萃取'],
  ['分液', '分液'],
  ['重结晶', '重结晶'],
  ['苯甲酸', '重结晶法提纯苯甲酸'],
  ['色谱法', '色谱法'],
  ['分离提纯', '分离、提纯'],
];
for (const [q, o] of ME_CASES) {
  const r = M.methodOf(q);
  obj(r, 'methodOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'methodOf(' + q + ') 键序列');
  eq(r.对象, o, 'methodOf(' + q + ').对象');
  str(r.依据, 'methodOf(' + q + ').依据');
  str(r.要点, 'methodOf(' + q + ').要点');
  str(r.注意, 'methodOf(' + q + ').注意');
}
has(M.methodOf('蒸馏').依据, '分离和提纯液态有机化合物的常用方法', 'methodOf(蒸馏).依据 记液态');
has(M.methodOf('蒸馏').要点, '40 ℃', 'methodOf(蒸馏).要点 记40℃');
has(M.methodOf('萃取').依据, '萃取包括液-液萃取和固-液萃取', 'methodOf(萃取).依据');
has(M.methodOf('萃取剂').依据, '萃取用的溶剂称为萃取剂', 'methodOf(萃取剂).依据');
has(M.methodOf('分液').依据, '将萃取后的两层液体分开需要进行分液', 'methodOf(分液).依据');
has(M.methodOf('重结晶').依据, '提纯固体有机化合物常用的方法', 'methodOf(重结晶).依据 记固体');
has(M.methodOf('苯甲酸').依据, '含有少量氯化钠和泥沙', 'methodOf(苯甲酸).依据 记氯化钠泥沙');
has(M.methodOf('色谱法').依据, '随着流动相经过固定相', 'methodOf(色谱法).依据 记流动相固定相');
has(M.methodOf('分离提纯').依据, '利用有机化合物与杂质物理性质的差异将它们分离', 'methodOf(分离提纯).依据');
const mE = M.methodOf('量子色动力学胶子禁闭');
ok(mE !== null, 'methodOf 未命中返回非 null');
eq(mE === undefined ? undefined : keysOf(mE), Q4E, 'methodOf 未命中 5 键');
eq(mE === undefined ? undefined : mE.对象, null, 'methodOf 未命中 对象 为 null');
has(mE === undefined ? '' : mE.说明, '未匹配到分离提纯方法：可问蒸馏、萃取、液-液萃取、固-液萃取、萃取剂、分液、重结晶、色谱法、苯甲酸。', 'methodOf 未命中 说明文字');
ok(M.methodOf('') === null, 'methodOf 空白串返回 null');
ok(M.methodOf(null) === null, 'methodOf null 返回 null');
ok(M.methodOf(undefined) === null, 'methodOf undefined 返回 null');
ok(M.methodOf('   ') === null, 'methodOf 纯空白返回 null');

const SP_CASES = [
  ['红外光谱', '红外光谱'],
  ['核磁共振氢谱', '核磁共振氢谱'],
  ['化学位移', '化学位移'],
  ['X射线衍射', 'X 射线衍射'],
  ['质谱法', '质谱法'],
  ['质荷比', '质荷比'],
  ['分子离子峰', '分子离子峰'],
  ['碎片峰', '碎片峰'],
  ['谱图', '确定分子结构的谱学方法'],
];
for (const [q, o] of SP_CASES) {
  const r = M.spectrumOf(q);
  obj(r, 'spectrumOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'spectrumOf(' + q + ') 键序列');
  eq(r.对象, o, 'spectrumOf(' + q + ').对象');
  str(r.依据, 'spectrumOf(' + q + ').依据');
  str(r.要点, 'spectrumOf(' + q + ').要点');
  str(r.注意, 'spectrumOf(' + q + ').注意');
}
has(M.spectrumOf('红外光谱').依据, '吸收与它的某些化学键或官能团的振动频率相同的红外线', 'spectrumOf(红外光谱).依据');
has(M.spectrumOf('核磁共振氢谱').依据, '氢原子核具有磁性', 'spectrumOf(核磁共振氢谱).依据 记磁性');
has(M.spectrumOf('化学位移').依据, '具有不同的化学位移', 'spectrumOf(化学位移).依据');
has(M.spectrumOf('X射线衍射').依据, '波长很短（约 10⁻¹⁰ m）的电磁波', 'spectrumOf(X射线衍射).依据 记波长');
has(M.spectrumOf('质谱法').依据, '快速、精确测定相对分子质量的重要方法', 'spectrumOf(质谱法).依据');
has(M.spectrumOf('质荷比').依据, '高能电子流等轰击样品', 'spectrumOf(质荷比).依据 记轰击');
has(M.spectrumOf('分子离子峰').依据, '最右侧的分子离子峰', 'spectrumOf(分子离子峰).依据');
has(M.spectrumOf('碎片峰').依据, '对我们确定有机化合物的分子结构有一定帮助', 'spectrumOf(碎片峰).依据');
const sE = M.spectrumOf('量子色动力学胶子禁闭');
ok(sE !== null, 'spectrumOf 未命中返回非 null');
eq(sE === undefined ? undefined : keysOf(sE), Q4E, 'spectrumOf 未命中 5 键');
eq(sE === undefined ? undefined : sE.对象, null, 'spectrumOf 未命中 对象 为 null');
has(sE === undefined ? '' : sE.说明, '未匹配到谱图方法：可问红外光谱、核磁共振氢谱、化学位移、X 射线衍射、质谱法、质荷比、分子离子峰、碎片峰。', 'spectrumOf 未命中 说明文字');
ok(M.spectrumOf('') === null, 'spectrumOf 空白串返回 null');
ok(M.spectrumOf(null) === null, 'spectrumOf null 返回 null');
ok(M.spectrumOf(undefined) === null, 'spectrumOf undefined 返回 null');
ok(M.spectrumOf('   ') === null, 'spectrumOf 纯空白返回 null');

const ST_CASES = [
  ['研究步骤', '研究有机化合物的一般步骤'],
  ['确定实验式', '确定实验式'],
  ['李比希', '李比希元素分析法'],
  ['元素分析', '元素分析'],
  ['确定分子式', '确定分子式'],
  ['确定分子结构', '确定分子结构'],
  ['青蒿素', '青蒿素结构的测定'],
];
for (const [q, o] of ST_CASES) {
  const r = M.stepOf(q);
  obj(r, 'stepOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'stepOf(' + q + ') 键序列');
  eq(r.对象, o, 'stepOf(' + q + ').对象');
  str(r.依据, 'stepOf(' + q + ').依据');
  str(r.要点, 'stepOf(' + q + ').要点');
  str(r.注意, 'stepOf(' + q + ').注意');
}
has(M.stepOf('研究步骤').要点, '步骤依次为：分离、提纯；确定实验式；确定分子式；确定分子结构', 'stepOf(研究步骤).要点 记四步');
has(M.stepOf('确定实验式').依据, '各元素的质量分数', 'stepOf(确定实验式).依据 记质量分数');
has(M.stepOf('李比希').依据, '德国化学家李比希', 'stepOf(李比希).依据 记德国');
has(M.stepOf('确定分子式').依据, '还必须知道其相对分子质量', 'stepOf(确定分子式).依据 记相对分子质量');
has(M.stepOf('确定分子结构').依据, '仅靠质谱法是很难完成的', 'stepOf(确定分子结构).依据');
has(M.stepOf('青蒿素').依据, '屠呦呦', 'stepOf(青蒿素).依据 记屠呦呦');
const tE = M.stepOf('量子色动力学胶子禁闭');
ok(tE !== null, 'stepOf 未命中返回非 null');
eq(tE === undefined ? undefined : keysOf(tE), Q4E, 'stepOf 未命中 5 键');
eq(tE === undefined ? undefined : tE.对象, null, 'stepOf 未命中 对象 为 null');
has(tE === undefined ? '' : tE.说明, '未匹配到研究步骤：可问研究步骤、确定实验式、元素分析、李比希、确定分子式、确定分子结构、青蒿素。', 'stepOf 未命中 说明文字');
ok(M.stepOf('') === null, 'stepOf 空白串返回 null');
ok(M.stepOf(null) === null, 'stepOf null 返回 null');
ok(M.stepOf(undefined) === null, 'stepOf undefined 返回 null');
ok(M.stepOf('   ') === null, 'stepOf 纯空白返回 null');

const SE_CASES = [
  ['第一节', '第一节 有机化合物的结构特点'],
  ['第二节', '第二节 研究有机化合物的一般方法'],
  ['整理与提升', '整理与提升'],
  ['复习与提高', '复习与提高'],
  ['练习与应用', '练习与应用'],
];
for (const [q, o] of SE_CASES) {
  const r = M.sectionOf(q);
  obj(r, 'sectionOf(' + q + ') 返回对象');
  eq(keysOf(r), Q4K, 'sectionOf(' + q + ') 键序列');
  eq(r.对象, o, 'sectionOf(' + q + ').对象');
  str(r.依据, 'sectionOf(' + q + ').依据');
  str(r.要点, 'sectionOf(' + q + ').要点');
  str(r.注意, 'sectionOf(' + q + ').注意');
}
has(M.sectionOf('第一节').依据, '一、有机化合物的分类方法', 'sectionOf(第一节).依据 记三小标题');
has(M.sectionOf('第二节').依据, '一、分离、提纯', 'sectionOf(第二节).依据 记四小标题');
has(M.sectionOf('整理与提升').依据, '整理与提升分四部分', 'sectionOf(整理与提升).依据');
has(M.sectionOf('复习与提高').依据, '复习与提高共 8 题', 'sectionOf(复习与提高).依据 记8题');
has(M.sectionOf('练习与应用').依据, '第一节 7 题，第二节 9 题', 'sectionOf(练习与应用).依据 记7与9');
const scE = M.sectionOf('量子色动力学胶子禁闭');
ok(scE !== null, 'sectionOf 未命中返回非 null');
eq(scE === undefined ? undefined : keysOf(scE), Q4E, 'sectionOf 未命中 5 键');
eq(scE === undefined ? undefined : scE.对象, null, 'sectionOf 未命中 对象 为 null');
has(scE === undefined ? '' : scE.说明, '未匹配到节：可问第一节、第二节、整理与提升、复习与提高、练习与应用。', 'sectionOf 未命中 说明文字');
ok(M.sectionOf('') === null, 'sectionOf 空白串返回 null');
ok(M.sectionOf(null) === null, 'sectionOf null 返回 null');
ok(M.sectionOf(undefined) === null, 'sectionOf undefined 返回 null');
ok(M.sectionOf('   ') === null, 'sectionOf 纯空白返回 null');


/* ===== 10. termOf / numberOf / calcOf ===== */
const TE_CASES = [
  ['官能团', '官能团'],
  ['同分异构现象', '同分异构现象'],
  ['同分异构体', '同分异构体'],
  ['σ键', 'σ 键'],
  ['π键', 'π 键'],
  ['键线式', '键线式'],
  ['实验式', '实验式'],
  ['质荷比', '质荷比'],
  ['化学位移', '化学位移'],
  ['蒸馏', '蒸馏'],
  ['萃取', '萃取'],
  ['重结晶', '重结晶'],
  ['色谱法', '色谱法'],
  ['元素分析', '元素分析'],
  ['质谱法', '质谱法'],
  ['红外光谱', '红外光谱'],
  ['核磁共振氢谱', '核磁共振氢谱'],
  ['X射线衍射', 'X 射线衍射'],
  ['对映异构', '对映异构'],
  ['构造异构', '构造异构'],
  ['立体异构', '立体异构'],
  ['有机化学', '有机化学'],
  ['烃', '烃'],
];
for (const [q, o] of TE_CASES) {
  const r = M.termOf(q);
  obj(r, 'termOf(' + q + ') 返回对象');
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, o, 'termOf(' + q + ').术语');
  str(r.定义, 'termOf(' + q + ').定义');
  str(r.要点, 'termOf(' + q + ').要点');
  str(r.注意, 'termOf(' + q + ').注意');
}
has(M.termOf('官能团').定义, '决定有机化合物特性的原子或原子团', 'termOf(官能团).定义');
has(M.termOf('同分异构现象').定义, '相同的分子式', 'termOf(同分异构现象).定义 记相同分子式');
has(M.termOf('σ键').定义, '头碰头', 'termOf(σ键).定义 记头碰头');
has(M.termOf('π键').定义, '肩并肩', 'termOf(π键).定义 记肩并肩');
has(M.termOf('键线式').定义, '每个拐点或终点均表示有一个碳原子', 'termOf(键线式).定义');
has(M.termOf('实验式').定义, '最简式', 'termOf(实验式).定义 记最简式');
has(M.termOf('质荷比').定义, '相对质量与电荷数的比值', 'termOf(质荷比).定义');
has(M.termOf('化学位移').定义, 'δ', 'termOf(化学位移).定义 记δ');
has(M.termOf('蒸馏').定义, '分离和提纯液态有机化合物', 'termOf(蒸馏).定义 记液态');
has(M.termOf('萃取').定义, '液-液萃取和固-液萃取', 'termOf(萃取).定义');
has(M.termOf('重结晶').定义, '提纯固体有机化合物', 'termOf(重结晶).定义 记固体');
has(M.termOf('色谱法').定义, '流动相', 'termOf(色谱法).定义 记流动相');
has(M.termOf('元素分析').定义, '元素组成', 'termOf(元素分析).定义 记元素组成');
has(M.termOf('质谱法').定义, '相对分子质量', 'termOf(质谱法).定义 记相对分子质量');
has(M.termOf('红外光谱').定义, '红外线', 'termOf(红外光谱).定义 记红外线');
has(M.termOf('核磁共振氢谱').定义, '产生核磁共振现象', 'termOf(核磁共振氢谱).定义 记共振现象');
has(M.termOf('X射线衍射').定义, '这一方法称为 X 射线衍射', 'termOf(X射线衍射).定义 记方法命名');
has(M.termOf('对映异构').定义, '镜像', 'termOf(对映异构).定义 记镜像');
has(M.termOf('构造异构').定义, '而产生的同分异构现象', 'termOf(构造异构).定义 记同分异构现象');
has(M.termOf('立体异构').定义, '空间排列方式不同', 'termOf(立体异构).定义 记空间排列');
has(M.termOf('有机化学').定义, '组成、结构、性质、转化及应用', 'termOf(有机化学).定义');
has(M.termOf('烃').定义, '碳氢化合物', 'termOf(烃).定义 记碳氢化合物');
const teE = M.termOf('量子色动力学胶子禁闭');
ok(teE !== null, 'termOf 未命中返回非 null');
eq(teE === undefined ? undefined : keysOf(teE), TE, 'termOf 未命中 5 键');
eq(teE === undefined ? undefined : teE.术语, null, 'termOf 未命中 术语 为 null');
has(teE === undefined ? '' : teE.说明, '未匹配到术语：可问官能团、同分异构现象、同分异构体、σ 键、π 键、键线式、实验式、质荷比、化学位移、蒸馏、萃取、重结晶、色谱法、元素分析、质谱法、红外光谱、核磁共振氢谱、X 射线衍射、对映异构、构造异构、立体异构、有机化学。', 'termOf 未命中 说明文字');
ok(M.termOf('') === null, 'termOf 空白串返回 null');
ok(M.termOf(null) === null, 'termOf null 返回 null');
ok(M.termOf(undefined) === null, 'termOf undefined 返回 null');
ok(M.termOf('   ') === null, 'termOf 纯空白返回 null');

const NU_CASES = [
  ['122', '苯甲酸的熔点'],
  ['249', '苯甲酸的沸点'],
  ['40', '二氯甲烷的沸点'],
  ['62', '三氯甲烷的沸点'],
  ['77', '四氯化碳的沸点'],
  ['52.2%', '未知物 A 中碳的质量分数'],
  ['13.1%', '未知物 A 中氢的质量分数'],
  ['34.7%', '未知物 A 中氧的质量分数'],
  ['2:6:1', '未知物 A 中各元素原子的个数比'],
  ['46', '未知物 A 的相对分子质量'],
  ['282', '青蒿素的相对分子质量'],
  ['C15H22O5', '青蒿素的分子式'],
  ['36.9', '乙酰苯胺在 20 ℃ 乙醇中的溶解度'],
  ['0.34', '苯甲酸在水中的溶解度（第一点）'],
  ['0.85', '苯甲酸在水中的溶解度（第二点）'],
  ['2.2', '苯甲酸在水中的溶解度（第三点）'],
  ['1901', '范托夫获诺贝尔化学奖的年份'],
  ['1874', '范托夫发表《空间化学引论》的年份'],
  ['1903', '色谱法第一篇论文的年份'],
  ['1938', '库恩获诺贝尔化学奖的年份'],
  ['1975', '青蒿素分子式确定的年份'],
  ['10-10', 'X 射线的波长'],
  ['1.25', '复习与提高第 1 题气体的密度'],
  ['58', '复习与提高第 6 题中某有机化合物的相对分子质量'],
  ['106', '复习与提高第 5 题中芳香烃的相对分子质量'],
  ['194', '咖啡因的相对分子质量'],
  ['31', '复习与提高第 9 题中防冻液成分的相对密度倍数'],
  ['3:2:1', '未知物 A 中三种氢原子的个数比'],
  ['6', '二甲醚分子中化学环境相同的氢原子数'],
  ['10', '多数有机化合物氢原子信号的 δ 范围上限'],
  ['8', '复习与提高的题目数'],
  ['7', '第一节练习与应用的题目数'],
  ['9', '第二节练习与应用的题目数'],
  ['1.0', '提纯苯甲酸时粗品的用量'],
  ['50', '提纯苯甲酸时蒸馏水的用量'],
];
for (const [q, o] of NU_CASES) {
  const r = M.numberOf(q);
  obj(r, 'numberOf(' + q + ') 返回对象');
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.对象, o, 'numberOf(' + q + ').对象');
  ok(typeof r.数值 === 'string' && r.数值.length > 0, 'numberOf(' + q + ').数值（非有效字符串）');
  str(r.含义, 'numberOf(' + q + ').含义');
  str(r.注意, 'numberOf(' + q + ').注意');
}
eq(M.numberOf('122').数值, '122 ℃', 'numberOf(122).数值 带单位');
eq(M.numberOf('2:6:1').数值, '2∶6∶1', 'numberOf(2:6:1).数值 用全角比号');
eq(M.numberOf('3:2:1').数值, '3∶2∶1', 'numberOf(3:2:1).数值 用全角比号');
eq(M.numberOf('C15H22O5').数值, 'C₁₅H₂₂O₅', 'numberOf(C15H22O5).数值 用下标');
eq(M.numberOf('36.9').数值, '36.9 g', 'numberOf(36.9).数值 带g');
eq(M.numberOf('50').数值, '50 mL', 'numberOf(50).数值 带mL');
eq(M.numberOf('10').数值, '0 到 10', 'numberOf(10).数值 记范围');
has(M.numberOf('10-10').数值, '10⁻¹⁰ m', 'numberOf(10-10).数值 记上标');
has(M.numberOf('31').数值, '31 倍', 'numberOf(31).数值 记倍');
const nuE = M.numberOf('987654');
ok(nuE !== null, 'numberOf 未命中返回非 null');
eq(nuE === undefined ? undefined : keysOf(nuE), NME, 'numberOf 未命中 5 键');
eq(nuE === undefined ? undefined : nuE.对象, null, 'numberOf 未命中 对象 为 null');
has(nuE === undefined ? '' : nuE.说明, '未匹配到数值：可问苯甲酸熔点沸点、二氯甲烷三氯甲烷四氯化碳沸点、元素质量分数、相对分子质量、化学位移范围、各类题目数等。', 'numberOf 未命中 说明文字');
ok(M.numberOf('') === null, 'numberOf 空白串返回 null');
ok(M.numberOf(null) === null, 'numberOf null 返回 null');
ok(M.numberOf(undefined) === null, 'numberOf undefined 返回 null');
ok(M.numberOf('   ') === null, 'numberOf 纯空白返回 null');

const CA_CASES = [
  ['实验式', '由元素质量分数求实验式'],
  ['收率', '重结晶收率'],
  ['相对分子质量', '由密度或相对密度求相对分子质量'],
  ['分子式', '由实验式与相对分子质量求分子式'],
  ['质量分数', '由燃烧产物求元素质量分数'],
  ['计算', '本章的计算类型'],
];
for (const [q, o] of CA_CASES) {
  const r = M.calcOf(q);
  obj(r, 'calcOf(' + q + ') 返回对象');
  eq(keysOf(r), CAK, 'calcOf(' + q + ') 键序列');
  eq(r.对象, o, 'calcOf(' + q + ').对象');
  str(r.依据, 'calcOf(' + q + ').依据');
  str(r.步骤, 'calcOf(' + q + ').步骤');
  str(r.注意, 'calcOf(' + q + ').注意');
}
has(M.calcOf('实验式').步骤, '化为最简整数比', 'calcOf(实验式).步骤 记最简整数比');
has(M.calcOf('实验式').注意, '2∶6∶1', 'calcOf(实验式).注意 记例题比');
has(M.calcOf('收率').依据, '晶体质量 ÷ 粗品质量 × 100%', 'calcOf(收率).依据 记公式');
has(M.calcOf('相对分子质量').步骤, '密度 × 22.4 L/mol', 'calcOf(相对分子质量).步骤 记22.4');
has(M.calcOf('相对分子质量').步骤, '相对密度 × 2', 'calcOf(相对分子质量).步骤 记相对密度');
has(M.calcOf('分子式').步骤, '分子式 = (实验式)n', 'calcOf(分子式).步骤 记公式');
has(M.calcOf('质量分数').步骤, '由 CO₂ 质量求碳的质量', 'calcOf(质量分数).步骤 记CO₂');
has(M.calcOf('计算').注意, '不凭记忆补数', 'calcOf(计算).注意 记不补数');
const caE = M.calcOf('量子色动力学胶子禁闭');
ok(caE !== null, 'calcOf 未命中返回非 null');
eq(caE === undefined ? undefined : keysOf(caE), CAE, 'calcOf 未命中 5 键');
eq(caE === undefined ? undefined : caE.对象, null, 'calcOf 未命中 对象 为 null');
has(caE === undefined ? '' : caE.说明, '未匹配到计算类型：可问实验式、收率、相对分子质量、分子式、质量分数。', 'calcOf 未命中 说明文字');
ok(M.calcOf('') === null, 'calcOf 空白串返回 null');
ok(M.calcOf(null) === null, 'calcOf null 返回 null');
ok(M.calcOf(undefined) === null, 'calcOf undefined 返回 null');
ok(M.calcOf('   ') === null, 'calcOf 纯空白返回 null');


/* ===== 11. TRAPS / trapOf ===== */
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

has(TR[0].q, '', 'TRAPS 首条题干非空');
ok(TR[0].why.length >= 6, 'TRAPS 首条 why 长度合格');

// 抽取若干条做精确断言
const tAny = M.trapOf(M.TRAPS[0].q);
ok(tAny !== null, 'trapOf(首条题干) 命中');
if (tAny) {
  eq(keysOf(tAny), 'q,a,why,ok', 'trapOf 命中对象键序列');
  ok(tAny.a === '对' || tAny.a === '错', 'trapOf 命中 a 为对或错');
  ok(tAny.ok === (tAny.a === '对'), 'trapOf 命中 ok 与 a 一致');
}
const tCuo = M.trapOf('有机化合物都不溶于水，都可以燃烧。');
ok(tCuo !== null, 'trapOf(判错条题干) 命中');
eq(tCuo === null ? undefined : tCuo.a, '错', 'trapOf(判错条题干).a 为错');
eq(tCuo === null ? undefined : tCuo.ok, false, 'trapOf(判错条题干).ok 为 false');

// 子串包含式命中
const tSub = M.trapOf('共价键');
ok(tSub !== null, 'trapOf 子串式命中返回非 null');
has(tSub === null ? '' : tSub.q, '共价键', 'trapOf 子串式命中题干含共价键');
const tSub2 = M.trapOf('烷烃');
ok(tSub2 !== null, 'trapOf(烷烃) 子串式命中返回非 null');

// 未命中
ok(M.trapOf('量子色动力学胶子禁闭与渐近自由') === null, 'trapOf 完全未命中返回 null');
ok(M.trapOf('') === null, 'trapOf 空白串返回 null');
ok(M.trapOf(null) === null, 'trapOf null 返回 null');
ok(M.trapOf(undefined) === null, 'trapOf undefined 返回 null');
ok(M.trapOf('   ') === null, 'trapOf 纯空白返回 null');

// 分组条数与对错比
ok(TR.filter(t => t.a === '对').length === 205, 'TRAPS 判对条数核对');
ok(TR.filter(t => t.a === '错').length === 95, 'TRAPS 判错条数核对');
ok(TR.every(t => typeof t.q === 'string' && t.q.length > 0), 'TRAPS 题干全部非空');


/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('选必3 第一章 有机化合物的结构特点与研究方法 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
