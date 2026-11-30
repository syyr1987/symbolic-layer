// 高中化学 必修2 第五章 化工生产中的重要非金属元素 —— 测试层
import * as M from './chem_g2_u5.mjs';
import * as U4 from './chem_g1_u4.mjs';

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

/* ===== 1 UNIT_OPENING ===== */
eq(keysOf(M.UNIT_OPENING), '单元,册,课题,主线,位置,caveat', '1.1 键序列');
eq(M.UNIT_OPENING.单元, '第五章 化工生产中的重要非金属元素', '1.2 单元名');
eq(M.UNIT_OPENING.册, '高中化学 必修2', '1.3 册名');
arr(M.UNIT_OPENING.课题, '1.4 课题是数组');
num(M.UNIT_OPENING.课题.length, 3, '1.5 三节课');
has(M.UNIT_OPENING.课题[0], '硫', '1.6 第一节硫');
has(M.UNIT_OPENING.课题[1], '氮', '1.7 第二节氮');
has(M.UNIT_OPENING.课题[2], '无机非金属材料', '1.8 第三节材料');
has(M.UNIT_OPENING.主线, '硫和氮', '1.9 主线提硫和氮');
has(M.UNIT_OPENING.主线, '物质类别', '1.10 主线提物质类别');
has(M.UNIT_OPENING.主线, '元素价态', '1.11 主线提元素价态');
has(M.UNIT_OPENING.主线, '生态文明', '1.12 主线提生态文明');
has(M.UNIT_OPENING.位置, '必修2', '1.13 位置提必修2');
has(M.UNIT_OPENING.位置, '元素周期律', '1.14 位置承接周期律');
has(M.UNIT_OPENING.caveat, 'OCR', '1.15 caveat 提 OCR');

/* ===== 2 UNIT_SKELETON ===== */
eq(keysOf(M.UNIT_SKELETON), '单元,oneLine,layers,aInferred,aInferredFlag,caveat', '2.1 键序列');
eq(M.UNIT_SKELETON.单元, M.UNIT_OPENING.单元, '2.2 单元一致');
has(M.UNIT_SKELETON.oneLine, '硫和氮', '2.3 一句话提硫和氮');
has(M.UNIT_SKELETON.oneLine, '转化', '2.4 一句话提转化');
has(M.UNIT_SKELETON.oneLine, '无机非金属材料', '2.5 一句话提材料');
arr(M.UNIT_SKELETON.layers, '2.6 layers 是非空数组');
num(M.UNIT_SKELETON.layers.length, 3, '2.7 三层');
for (const L of M.UNIT_SKELETON.layers) eq(keysOf(L), 'name,核心问题,判据,边界', '2.8 层四字段');
const LN = M.UNIT_SKELETON.layers.map((x) => x.name);
eq(LN.join('/'), '硫层/氮层/硅层', '2.9 三层名');
eq(typeof M.UNIT_SKELETON.aInferred, 'string', '2.10 aInferred 是说明文本');
eq(typeof M.UNIT_SKELETON.aInferredFlag, 'boolean', '2.11 aInferredFlag 是布尔');
eq(M.UNIT_SKELETON.aInferredFlag, true, '2.12 三层为推导');
has(M.UNIT_SKELETON.layers[0].核心问题, '二氧化硫', '2.13 硫层问二氧化硫');
has(M.UNIT_SKELETON.layers[0].核心问题, '硫酸根', '2.14 硫层问硫酸根');
has(M.UNIT_SKELETON.layers[0].核心问题, '价态', '2.15 硫层问价态');
has(M.UNIT_SKELETON.layers[0].判据, '-2', '2.16 硫层判据提 -2');
has(M.UNIT_SKELETON.layers[0].判据, '+6', '2.17 硫层判据提 +6');
has(M.UNIT_SKELETON.layers[0].边界, '氮', '2.18 硫层边界排除氮');
has(M.UNIT_SKELETON.layers[1].核心问题, '氮的固定', '2.19 氮层问氮的固定');
has(M.UNIT_SKELETON.layers[1].核心问题, '氨', '2.20 氮层问氨');
has(M.UNIT_SKELETON.layers[1].核心问题, '硝酸', '2.21 氮层问硝酸');
has(M.UNIT_SKELETON.layers[1].核心问题, '酸雨', '2.22 氮层问酸雨');
has(M.UNIT_SKELETON.layers[1].判据, '三键', '2.23 氮层判据提三键');
has(M.UNIT_SKELETON.layers[1].判据, '5.6', '2.24 氮层判据提 5.6');
has(M.UNIT_SKELETON.layers[1].边界, '硫', '2.25 氮层边界排除硫');
has(M.UNIT_SKELETON.layers[2].核心问题, '陶瓷', '2.26 硅层问陶瓷');
has(M.UNIT_SKELETON.layers[2].核心问题, '玻璃', '2.27 硅层问玻璃');
has(M.UNIT_SKELETON.layers[2].核心问题, '水泥', '2.28 硅层问水泥');
has(M.UNIT_SKELETON.layers[2].核心问题, '高纯硅', '2.29 硅层问高纯硅');
has(M.UNIT_SKELETON.layers[2].判据, '硅氧四面体', '2.30 硅层判据提硅氧四面体');
has(M.UNIT_SKELETON.layers[2].判据, '光导纤维', '2.31 硅层判据提光导纤维');
has(M.UNIT_SKELETON.layers[2].边界, '硫', '2.32 硅层边界排除硫');
for (const L of M.UNIT_SKELETON.layers) str(L.核心问题, '2.33 核心问题有效');
for (const L of M.UNIT_SKELETON.layers) str(L.判据, '2.34 判据有效');
for (const L of M.UNIT_SKELETON.layers) str(L.边界, '2.35 边界有效');

/* ===== 3 CONCEPT_MAP ===== */
eq(keysOf(M.CONCEPT_MAP), '对象,一硫及其化合物,二氮及其化合物,三无机非金属材料,caveat', '3.1 键序列');
has(M.CONCEPT_MAP.一硫及其化合物, '二氧化硫', '3.2 硫线提二氧化硫');
has(M.CONCEPT_MAP.一硫及其化合物, '硫酸', '3.3 硫线提硫酸');
has(M.CONCEPT_MAP.一硫及其化合物, '漂白', '3.4 硫线提漂白');
has(M.CONCEPT_MAP.一硫及其化合物, '氧化还原', '3.5 硫线提氧化还原');
has(M.CONCEPT_MAP.二氮及其化合物, '氮的固定', '3.6 氮线提氮的固定');
has(M.CONCEPT_MAP.二氮及其化合物, '硝酸', '3.7 氮线提硝酸');
has(M.CONCEPT_MAP.二氮及其化合物, '铵盐', '3.8 氮线提铵盐');
has(M.CONCEPT_MAP.二氮及其化合物, '酸雨', '3.9 氮线提酸雨');
has(M.CONCEPT_MAP.三无机非金属材料, '硅酸盐', '3.10 材料线提硅酸盐');
has(M.CONCEPT_MAP.三无机非金属材料, '光导纤维', '3.11 材料线提光导纤维');
has(M.CONCEPT_MAP.三无机非金属材料, '石墨烯', '3.12 材料线提石墨烯');
has(M.CONCEPT_MAP.三无机非金属材料, '结构', '3.13 材料线提结构');
has(M.CONCEPT_MAP.caveat, '图片', '3.14 caveat 提图片');

/* ===== 4 SULFUR ===== */
eq(keysOf(M.SULFUR), '对象,位置,原子结构,与氧比较,物理性质,化学性质,反应,caveat', '4.1 键序列');
eq(M.SULFUR.对象, '硫单质', '4.2 对象名');
has(M.SULFUR.位置, '第三周期', '4.3 位置第三周期');
has(M.SULFUR.位置, 'ⅥA', '4.4 位置第ⅥA族');
has(M.SULFUR.原子结构, '6 个电子', '4.5 最外层 6 电子');
has(M.SULFUR.原子结构, '得到 2 个电子', '4.6 易得 2 电子');
has(M.SULFUR.原子结构, '-2', '4.7 形成 -2 价');
has(M.SULFUR.与氧比较, '多一个电子层', '4.8 比氧多一个电子层');
has(M.SULFUR.与氧比较, '失电子能力', '4.9 提失电子能力');
has(M.SULFUR.物理性质, '黄色晶体', '4.10 黄色晶体');
has(M.SULFUR.物理性质, '二硫化碳', '4.11 易溶于二硫化碳');
has(M.SULFUR.物理性质, '难溶于水', '4.12 难溶于水');
has(M.SULFUR.化学性质, '活泼', '4.13 化学性质活泼');
has(M.SULFUR.反应, 'FeS', '4.14 反应提 FeS');
has(M.SULFUR.反应, 'Cu2S', '4.15 反应提 Cu2S');
has(M.SULFUR.反应, 'SO2', '4.16 反应提 SO2');
has(M.SULFUR.caveat, 'OCR', '4.17 caveat 提 OCR');

/* ===== 5 SULFUR_DIOXIDE ===== */
eq(keysOf(M.SULFUR_DIOXIDE), '对象,物理性质,实验51,酸性氧化物,可逆反应,还原性,氧化性,漂白性,用途,caveat', '5.1 键序列');
eq(M.SULFUR_DIOXIDE.对象, '二氧化硫', '5.2 对象名');
has(M.SULFUR_DIOXIDE.物理性质, '刺激性气味', '5.3 刺激性气味');
has(M.SULFUR_DIOXIDE.物理性质, '40 体积', '5.4 1 体积水溶 40 体积');
has(M.SULFUR_DIOXIDE.物理性质, '有毒', '5.5 有毒');
has(M.SULFUR_DIOXIDE.实验51, 'pH 试纸', '5.6 实验 5-1 提 pH 试纸');
has(M.SULFUR_DIOXIDE.酸性氧化物, 'H2SO3', '5.7 提亚硫酸');
has(M.SULFUR_DIOXIDE.酸性氧化物, '酸性氧化物', '5.8 提酸性氧化物');
has(M.SULFUR_DIOXIDE.可逆反应, '正反应', '5.9 提正反应');
has(M.SULFUR_DIOXIDE.可逆反应, '逆反应', '5.10 提逆反应');
has(M.SULFUR_DIOXIDE.可逆反应, '同一条件', '5.11 提同一条件');
has(M.SULFUR_DIOXIDE.还原性, 'SO3', '5.12 提 SO3');
has(M.SULFUR_DIOXIDE.还原性, 'H2SO4', '5.13 提 H2SO4');
has(M.SULFUR_DIOXIDE.氧化性, 'H2S', '5.14 提 H2S');
has(M.SULFUR_DIOXIDE.氧化性, '氧化性', '5.15 提氧化性');
has(M.SULFUR_DIOXIDE.漂白性, '品红', '5.16 提品红');
has(M.SULFUR_DIOXIDE.漂白性, '不稳定', '5.17 提不稳定无色物质');
has(M.SULFUR_DIOXIDE.漂白性, '加热', '5.18 提加热恢复');
has(M.SULFUR_DIOXIDE.用途, '杀菌消毒', '5.19 提杀菌消毒');
has(M.SULFUR_DIOXIDE.用途, '食品添加剂', '5.20 提食品添加剂');
has(M.SULFUR_DIOXIDE.caveat, '可逆反应', '5.21 caveat 提可逆反应英文');

/* ===== 6 FOOD_SO2 ===== */
eq(keysOf(M.FOOD_SO2), '对象,作用,葡萄酒,限量,caveat', '6.1 键序列');
has(M.FOOD_SO2.对象, '食品中的二氧化硫', '6.2 对象名');
has(M.FOOD_SO2.作用, '漂白', '6.3 提漂白');
has(M.FOOD_SO2.作用, '防腐', '6.4 提防腐');
has(M.FOOD_SO2.作用, '抗氧化', '6.5 提抗氧化');
has(M.FOOD_SO2.葡萄酒, '杀菌', '6.6 提杀菌');
has(M.FOOD_SO2.葡萄酒, '抗氧化剂', '6.7 提抗氧化剂');
has(M.FOOD_SO2.限量, '0.25 g/L', '6.8 提 0.25 g/L');
has(M.FOOD_SO2.限量, '最大使用量', '6.9 提最大使用量');
has(M.FOOD_SO2.caveat, '双栏', '6.10 caveat 提双栏');

/* ===== 7 SULFURIC_ACID ===== */
eq(keysOf(M.SULFURIC_ACID), '对象,用途,工业制法,酸性,吸水性,脱水性,强氧化性,与铜反应,与木炭反应,思考与讨论,安全,caveat', '7.1 键序列');
eq(M.SULFURIC_ACID.对象, '硫酸', '7.2 对象名');
has(M.SULFURIC_ACID.用途, '化肥', '7.3 提化肥');
has(M.SULFURIC_ACID.用途, '农药', '7.4 提农药');
has(M.SULFURIC_ACID.工业制法, '硫黄', '7.5 提硫黄');
has(M.SULFURIC_ACID.工业制法, '黄铁矿', '7.6 提黄铁矿');
has(M.SULFURIC_ACID.工业制法, 'SO3', '7.7 提 SO3');
has(M.SULFURIC_ACID.酸性, '电离', '7.8 提电离');
has(M.SULFURIC_ACID.吸水性, '周围环境', '7.9 吸水性提周围环境');
has(M.SULFURIC_ACID.脱水性, '按水的组成比', '7.10 脱水性提组成比');
has(M.SULFURIC_ACID.脱水性, '蔗糖', '7.11 提蔗糖');
has(M.SULFURIC_ACID.强氧化性, '金属单质', '7.12 提金属单质');
has(M.SULFURIC_ACID.强氧化性, '非金属单质', '7.13 提非金属单质');
has(M.SULFURIC_ACID.与铜反应, 'CuSO4', '7.14 提 CuSO4');
has(M.SULFURIC_ACID.与铜反应, 'SO2', '7.15 提 SO2');
has(M.SULFURIC_ACID.与铜反应, '氧化剂', '7.16 提氧化剂');
has(M.SULFURIC_ACID.与木炭反应, 'CO2', '7.17 提 CO2');
has(M.SULFURIC_ACID.与木炭反应, '2SO2', '7.18 提 2SO2');
has(M.SULFURIC_ACID.思考与讨论, '离子方程式', '7.19 思考题提离子方程式');
has(M.SULFURIC_ACID.思考与讨论, '氢气', '7.20 思考题提氢气');
has(M.SULFURIC_ACID.安全, '腐蚀', '7.21 安全提腐蚀');
has(M.SULFURIC_ACID.caveat, '推导', '7.22 caveat 标推导');

/* ===== 8 SULFATES ===== */
eq(keysOf(M.SULFATES), '对象,硫酸钙,硫酸钡,硫酸铜,caveat', '8.1 键序列');
has(M.SULFATES.硫酸钙, 'CaSO4·2H2O', '8.2 提石膏');
has(M.SULFATES.硫酸钙, '熟石膏', '8.3 提熟石膏');
has(M.SULFATES.硫酸钙, '石膏绷带', '8.4 提石膏绷带');
has(M.SULFATES.硫酸钙, '水泥', '8.5 提水泥硬化速率');
has(M.SULFATES.硫酸钡, '重晶石', '8.6 提重晶石');
has(M.SULFATES.硫酸钡, '钡餐', '8.7 提钡餐');
has(M.SULFATES.硫酸钡, 'X 射线', '8.8 提 X 射线');
has(M.SULFATES.硫酸铜, '胆矾', '8.9 提胆矾');
has(M.SULFATES.硫酸铜, '波尔多液', '8.10 提波尔多液');
has(M.SULFATES.硫酸铜, '酒精', '8.11 提检验酒精');
has(M.SULFATES.caveat, '三栏', '8.12 caveat 提三栏');

/* ===== 9 SULFATE_TEST ===== */
eq(keysOf(M.SULFATE_TEST), '对象,实验54,原理,干扰,方法,思考与讨论,安全,caveat', '9.1 键序列');
has(M.SULFATE_TEST.实验54, 'BaCl2', '9.2 实验 5-4 提 BaCl2');
has(M.SULFATE_TEST.实验54, 'Na2CO3', '9.3 实验 5-4 提 Na2CO3');
has(M.SULFATE_TEST.原理, 'BaSO4', '9.4 原理提 BaSO4');
has(M.SULFATE_TEST.原理, '不溶于稀盐酸', '9.5 原理提不溶于稀盐酸');
has(M.SULFATE_TEST.干扰, 'CO3', '9.6 干扰提碳酸根');
has(M.SULFATE_TEST.干扰, 'CO2', '9.7 干扰提 CO2');
has(M.SULFATE_TEST.方法, '稀盐酸酸化', '9.8 方法提酸化');
has(M.SULFATE_TEST.方法, 'BaCl2', '9.9 方法提 BaCl2');
has(M.SULFATE_TEST.思考与讨论, '粗盐', '9.10 思考题提粗盐');
has(M.SULFATE_TEST.思考与讨论, '离子方程式', '9.11 思考题提离子方程式');
has(M.SULFATE_TEST.安全, '有毒', '9.12 安全提有毒');
has(M.SULFATE_TEST.安全, '无害化', '9.13 安全提无害化处理');
has(M.SULFATE_TEST.caveat, '表格', '9.14 caveat 提表格丢失');

/* ===== 10 SULFUR_VALENCE ===== */
eq(keysOf(M.SULFUR_VALENCE), '对象,价态,规律,任务1,任务2,任务3,caveat', '10.1 键序列');
has(M.SULFUR_VALENCE.价态, '-2', '10.2 价态提 -2');
has(M.SULFUR_VALENCE.价态, '+4', '10.3 价态提 +4');
has(M.SULFUR_VALENCE.价态, '+6', '10.4 价态提 +6');
has(M.SULFUR_VALENCE.规律, '氧化剂', '10.5 规律提氧化剂');
has(M.SULFUR_VALENCE.规律, '还原剂', '10.6 规律提还原剂');
has(M.SULFUR_VALENCE.规律, '低价态', '10.7 规律提低价态');
has(M.SULFUR_VALENCE.任务1, '转化关系图', '10.8 任务1 提转化关系图');
has(M.SULFUR_VALENCE.任务2, 'KMnO4', '10.9 任务2 提 KMnO4');
has(M.SULFUR_VALENCE.任务2, 'Na2S', '10.10 任务2 提 Na2S');
has(M.SULFUR_VALENCE.任务3, '环境保护', '10.11 任务3 提环境保护');
has(M.SULFUR_VALENCE.caveat, '价态标签', '10.12 caveat 提价态标签丢失');

/* ===== 11 SULFUR_NATURE ===== */
eq(keysOf(M.SULFUR_NATURE), '对象,存在,游离态,硫化物,硫酸盐,转化,caveat', '11.1 键序列');
has(M.SULFUR_NATURE.存在, '蛋白质', '11.2 提蛋白质含硫');
has(M.SULFUR_NATURE.游离态, '火山口', '11.3 提火山口');
has(M.SULFUR_NATURE.硫化物, 'FeS2', '11.4 提黄铁矿');
has(M.SULFUR_NATURE.硫化物, 'CuFeS2', '11.5 提黄铜矿');
has(M.SULFUR_NATURE.硫酸盐, '芒硝', '11.6 提芒硝');
has(M.SULFUR_NATURE.硫酸盐, 'Na2SO4·10H2O', '11.7 提十水硫酸钠');
has(M.SULFUR_NATURE.转化, '二氧化硫', '11.8 转化提二氧化硫');
has(M.SULFUR_NATURE.转化, '硫酸的工业生产', '11.9 转化提工业制硫酸');
has(M.SULFUR_NATURE.caveat, '推导', '11.10 caveat 标推导');

/* ===== 12 CHEMICAL_DESIGN ===== */
eq(keysOf(M.CHEMICAL_DESIGN), '对象,定义,示例,原则,呈现形式,caveat', '12.1 键序列');
has(M.CHEMICAL_DESIGN.对象, '化学实验设计', '12.2 对象名');
has(M.CHEMICAL_DESIGN.定义, '实验目的', '12.3 定义提实验目的');
has(M.CHEMICAL_DESIGN.示例, '含硫物质', '12.4 示例提含硫物质');
has(M.CHEMICAL_DESIGN.原则, '科学性', '12.5 原则提科学性');
has(M.CHEMICAL_DESIGN.原则, '可行性', '12.6 原则提可行性');
has(M.CHEMICAL_DESIGN.原则, '安全性', '12.7 原则提安全性');
has(M.CHEMICAL_DESIGN.原则, '绿色化', '12.8 原则提绿色化');
has(M.CHEMICAL_DESIGN.呈现形式, '实验设计方案', '12.9 呈现形式提实验设计方案');
has(M.CHEMICAL_DESIGN.caveat, '方法导引', '12.10 caveat 提方法导引');

/* ===== 13 CHEM_ENGINEER ===== */
eq(keysOf(M.CHEM_ENGINEER), '对象,职责,素养,caveat', '13.1 键序列');
has(M.CHEM_ENGINEER.对象, '化工工程师', '13.2 对象名');
has(M.CHEM_ENGINEER.职责, '工艺流程', '13.3 职责提工艺流程');
has(M.CHEM_ENGINEER.职责, '监控生产过程', '13.4 职责提监控生产');
has(M.CHEM_ENGINEER.素养, '社会责任感', '13.5 素养提社会责任感');
has(M.CHEM_ENGINEER.素养, '风险管控', '13.6 素养提风险管控');
has(M.CHEM_ENGINEER.caveat, '图片', '13.7 caveat 提图片');

/* ===== 14 SECTION1_EXERCISES ===== */
eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', '14.1 键序列');
num(M.SECTION1_EXERCISES.items.length, 8, '14.2 八道题');
for (const it of M.SECTION1_EXERCISES.items) has(it.stem, '', '14.3 题干非空');
num(M.SECTION1_EXERCISES.items.filter((x) => x.options).length, 3, '14.4 三道选择题');
for (const it of M.SECTION1_EXERCISES.items) num(it.no, M.SECTION1_EXERCISES.items.indexOf(it) + 1, '14.5 题号连续');
has(M.SECTION1_EXERCISES.items[0].stem, '氧化性', '14.6 第 1 题问氧化性');
has(M.SECTION1_EXERCISES.items[0].options.join(''), 'Na2S', '14.7 第 1 题选项含 Na2S');
has(M.SECTION1_EXERCISES.items[1].stem, 'SO2', '14.8 第 2 题问 SO2');
has(M.SECTION1_EXERCISES.items[2].stem, '浓硫酸', '14.9 第 3 题问浓硫酸');
has(M.SECTION1_EXERCISES.items[3].stem, '蔗糖', '14.10 第 4 题提蔗糖');
has(M.SECTION1_EXERCISES.items[4].stem, '酸雨', '14.11 第 5 题提酸雨');
has(M.SECTION1_EXERCISES.items[5].stem, '浓硫酸和稀硫酸', '14.12 第 6 题提浓稀硫酸');
has(M.SECTION1_EXERCISES.items[6].stem, '0.64%', '14.13 第 7 题给硫的质量分数');
has(M.SECTION1_EXERCISES.items[7].stem, '循环', '14.14 第 8 题提循环');
for (const it of M.SECTION1_EXERCISES.items) eq(it.answer, '教材未给答案', '14.15 教材未给答案');
has(M.SECTION1_EXERCISES.caveat, '', '14.16 caveat 存在');

/* ===== 15 SECTION1_KNOW ===== */
eq(keysOf(M.SECTION1_KNOW), '课题,items,caveat', '15.1 键序列');
num(M.SECTION1_KNOW.items.length, 8, '15.2 八条要点');
for (const it of M.SECTION1_KNOW.items) eq(keysOf(it), '要点,出处', '15.3 要点两字段');
for (const it of M.SECTION1_KNOW.items) str(it.要点, '15.4 要点有效');
for (const it of M.SECTION1_KNOW.items) str(it.出处, '15.5 出处有效');
has(M.SECTION1_KNOW.items[0].要点, 'ⅥA', '15.6 要点 1 提第ⅥA族');
has(M.SECTION1_KNOW.items[1].要点, '二硫化碳', '15.7 要点 2 提二硫化碳');
has(M.SECTION1_KNOW.items[2].要点, '酸性氧化物', '15.8 要点 3 提酸性氧化物');
has(M.SECTION1_KNOW.items[3].要点, '可逆反应', '15.9 要点 4 提可逆反应');
has(M.SECTION1_KNOW.items[4].要点, '漂白性', '15.10 要点 5 提漂白性');
has(M.SECTION1_KNOW.items[5].要点, '脱水性', '15.11 要点 6 提脱水性');
has(M.SECTION1_KNOW.items[6].要点, 'BaCl2', '15.12 要点 7 提 BaCl2');
has(M.SECTION1_KNOW.items[7].要点, '+6', '15.13 要点 8 提 +6');


/* ===== 16 NITROGEN ===== */
eq(keysOf(M.NITROGEN), '对象,位置,原子结构,自然界存在,稳定性,反应,物理性质,氮的固定,自然固氮,人工固氮,caveat', '16.1 键序列');
eq(M.NITROGEN.对象, '氮气与氮的固定', '16.2 对象名');
has(M.NITROGEN.位置, '第二周期', '16.3 位置第二周期');
has(M.NITROGEN.位置, 'ⅤA', '16.4 位置第ⅤA族');
has(M.NITROGEN.原子结构, '5 个电子', '16.5 最外层 5 电子');
has(M.NITROGEN.原子结构, '共用电子对', '16.6 提共用电子对');
has(M.NITROGEN.自然界存在, '蛋白质', '16.7 提蛋白质');
has(M.NITROGEN.自然界存在, '硝酸盐', '16.8 提硝酸盐');
has(M.NITROGEN.稳定性, '三键', '16.9 稳定性提三键');
has(M.NITROGEN.稳定性, '很稳定', '16.10 提很稳定');
has(M.NITROGEN.反应, 'Mg3N2', '16.11 反应提 Mg3N2');
has(M.NITROGEN.反应, '2NO', '16.12 反应提 NO');
has(M.NITROGEN.反应, '2NH3', '16.13 反应提 NH3');
has(M.NITROGEN.物理性质, '-196', '16.14 物理性质提沸点');
has(M.NITROGEN.氮的固定, '游离态', '16.15 定义提游离态');
has(M.NITROGEN.自然固氮, '根瘤菌', '16.16 自然固氮提根瘤菌');
has(M.NITROGEN.自然固氮, '闪电', '16.17 自然固氮提闪电');
has(M.NITROGEN.人工固氮, '合成氨', '16.18 人工固氮提合成氨');
has(M.NITROGEN.caveat, 'OCR', '16.19 caveat 提 OCR');

/* ===== 17 AMMONIA_SYNTHESIS ===== */
eq(keysOf(M.AMMONIA_SYNTHESIS), '对象,难题,哈伯,博施,意义,caveat', '17.1 键序列');
has(M.AMMONIA_SYNTHESIS.对象, '合成氨', '17.2 对象名');
has(M.AMMONIA_SYNTHESIS.难题, '较难', '17.3 难题提较难');
has(M.AMMONIA_SYNTHESIS.哈伯, '1909', '17.4 哈伯提 1909 年');
has(M.AMMONIA_SYNTHESIS.哈伯, '锇', '17.5 哈伯提锇催化剂');
has(M.AMMONIA_SYNTHESIS.博施, '1913', '17.6 博施提 1913 年');
has(M.AMMONIA_SYNTHESIS.博施, '7 000 t', '17.7 博施提年产量');
has(M.AMMONIA_SYNTHESIS.意义, '诺贝尔化学奖', '17.8 意义提诺贝尔奖');
has(M.AMMONIA_SYNTHESIS.意义, '饥饿', '17.9 意义提饥饿问题');
has(M.AMMONIA_SYNTHESIS.caveat, '双栏', '17.10 caveat 提双栏');

/* ===== 18 NITROGEN_OXIDES ===== */
eq(keysOf(M.NITROGEN_OXIDES), '对象,一氧化氮,二氧化氮,与水反应,实验55,思考与讨论,caveat', '18.1 键序列');
has(M.NITROGEN_OXIDES.一氧化氮, '无色', '18.2 NO 无色');
has(M.NITROGEN_OXIDES.一氧化氮, '不溶于水', '18.3 NO 不溶于水');
has(M.NITROGEN_OXIDES.一氧化氮, '2NO2', '18.4 NO 氧化提 NO2');
has(M.NITROGEN_OXIDES.二氧化氮, '红棕色', '18.5 NO2 红棕色');
has(M.NITROGEN_OXIDES.二氧化氮, '易溶于水', '18.6 NO2 易溶于水');
has(M.NITROGEN_OXIDES.与水反应, '2HNO3', '18.7 与水反应提硝酸');
has(M.NITROGEN_OXIDES.与水反应, '3NO2', '18.8 与水反应提 3NO2');
has(M.NITROGEN_OXIDES.实验55, '注射器', '18.9 实验 5-5 提注射器');
has(M.NITROGEN_OXIDES.实验55, '50 mL', '18.10 实验 5-5 提规格');
has(M.NITROGEN_OXIDES.思考与讨论, '工业上生产硝酸', '18.11 思考题提工业制硝酸');
has(M.NITROGEN_OXIDES.caveat, '刻度', '18.12 caveat 提刻度');

/* ===== 19 AMMONIA ===== */
eq(keysOf(M.AMMONIA), '对象,物理性质,溶解性,实验56,与水反应,碱性,与酸反应,还原性,caveat', '19.1 键序列');
eq(M.AMMONIA.对象, '氨', '19.2 对象名');
has(M.AMMONIA.物理性质, '刺激性气味', '19.3 提刺激性气味');
has(M.AMMONIA.物理性质, '密度比空气的小', '19.4 提密度比空气小');
has(M.AMMONIA.物理性质, '制冷剂', '19.5 提制冷剂');
has(M.AMMONIA.溶解性, '700', '19.6 提 700 体积');
has(M.AMMONIA.实验56, '酚酞', '19.7 实验 5-6 提酚酞');
has(M.AMMONIA.实验56, '胶头滴管', '19.8 实验 5-6 提胶头滴管');
has(M.AMMONIA.与水反应, 'NH3·H2O', '19.9 提一水合氨');
has(M.AMMONIA.与水反应, 'OH-', '19.10 提氢氧根');
has(M.AMMONIA.碱性, '弱碱性', '19.11 提弱碱性');
has(M.AMMONIA.碱性, '石蕊试纸', '19.12 提石蕊试纸');
has(M.AMMONIA.与酸反应, 'NH4Cl', '19.13 提氯化铵');
has(M.AMMONIA.还原性, '催化剂', '19.14 提催化剂');
has(M.AMMONIA.还原性, '-3', '19.15 提 -3 价');
has(M.AMMONIA.caveat, '喷泉', '19.16 caveat 提喷泉实验');

/* ===== 20 AMMONIUM ===== */
eq(keysOf(M.AMMONIUM), '对象,用途,通性,分解,与碱反应,实验57,检验与制取,思考与讨论,caveat', '20.1 键序列');
eq(M.AMMONIUM.对象, '铵盐', '20.2 对象名');
has(M.AMMONIUM.用途, '化肥', '20.3 用途提化肥');
has(M.AMMONIUM.用途, '硝酸铵', '20.4 用途提硝酸铵');
has(M.AMMONIUM.通性, '易溶于水', '20.5 通性提易溶于水');
has(M.AMMONIUM.通性, '受热易分解', '20.6 通性提受热分解');
has(M.AMMONIUM.通性, '放出氨', '20.7 通性提放出氨');
has(M.AMMONIUM.分解, 'NH4Cl', '20.8 分解提 NH4Cl');
has(M.AMMONIUM.分解, 'NH4HCO3', '20.9 分解提 NH4HCO3');
has(M.AMMONIUM.与碱反应, 'Ca(OH)2', '20.10 与碱提 Ca(OH)2');
has(M.AMMONIUM.实验57, '石蕊试纸', '20.11 实验 5-7 提石蕊试纸');
has(M.AMMONIUM.实验57, 'NaOH', '20.12 实验 5-7 提 NaOH');
has(M.AMMONIUM.检验与制取, '检验铵根', '20.13 提检验铵根');
has(M.AMMONIUM.思考与讨论, '收集满', '20.14 思考题提检验收集满');
has(M.AMMONIUM.caveat, '乱码', '20.15 caveat 提乱码');

/* ===== 21 NITRIC_ACID ===== */
eq(keysOf(M.NITRIC_ACID), '对象,物理性质,不稳定性,安全,强氧化性,实验58,与铜反应,钝化,王水,思考与讨论,caveat', '21.1 键序列');
eq(M.NITRIC_ACID.对象, '硝酸', '21.2 对象名');
has(M.NITRIC_ACID.物理性质, '易挥发', '21.3 提易挥发');
has(M.NITRIC_ACID.物理性质, '刺激性气味', '21.4 提刺激性气味');
has(M.NITRIC_ACID.不稳定性, '棕色试剂瓶', '21.5 提棕色试剂瓶');
has(M.NITRIC_ACID.不稳定性, '4NO2', '21.6 提分解产物');
has(M.NITRIC_ACID.安全, '腐蚀', '21.7 安全提腐蚀');
has(M.NITRIC_ACID.强氧化性, '浓度不同', '21.8 提浓度不同产物不同');
has(M.NITRIC_ACID.实验58, '铜丝', '21.9 实验 5-8 提铜丝');
has(M.NITRIC_ACID.与铜反应, '2NO2', '21.10 浓硝酸提 NO2');
has(M.NITRIC_ACID.与铜反应, '2NO', '21.11 稀硝酸提 NO');
has(M.NITRIC_ACID.钝化, '致密', '21.12 钝化提致密氧化膜');
has(M.NITRIC_ACID.钝化, '铁、铝', '21.13 钝化提铁铝');
has(M.NITRIC_ACID.王水, '1∶3', '21.14 王水提体积比');
has(M.NITRIC_ACID.王水, '金、铂', '21.15 王水提金铂');
has(M.NITRIC_ACID.思考与讨论, '化学方程式', '21.16 思考题提化学方程式');
has(M.NITRIC_ACID.思考与讨论, '化合价', '21.17 思考题提化合价');
has(M.NITRIC_ACID.caveat, '推导', '21.18 caveat 标推导');

/* ===== 22 ACID_RAIN ===== */
eq(keysOf(M.ACID_RAIN), '对象,来源,形成,判据,危害,防治,caveat', '22.1 键序列');
eq(M.ACID_RAIN.对象, '酸雨及防治', '22.2 对象名');
has(M.ACID_RAIN.来源, '硫', '22.3 来源提硫');
has(M.ACID_RAIN.来源, '氮氧化物', '22.4 来源提氮氧化物');
has(M.ACID_RAIN.形成, '溶于雨水', '22.5 形成提溶于雨水');
has(M.ACID_RAIN.判据, '5.6', '22.6 判据提 5.6');
has(M.ACID_RAIN.判据, '二氧化碳', '22.7 判据提二氧化碳');
has(M.ACID_RAIN.危害, '森林', '22.8 危害提森林');
has(M.ACID_RAIN.危害, '腐蚀', '22.9 危害提腐蚀');
has(M.ACID_RAIN.危害, '呼吸道', '22.10 危害提呼吸道');
has(M.ACID_RAIN.防治, '适当处理', '22.11 防治提适当处理');
has(M.ACID_RAIN.caveat, '图片', '22.12 caveat 提图片');

/* ===== 23 RAIN_PH_PRACTICE ===== */
eq(keysOf(M.RAIN_PH_PRACTICE), '对象,研究目的,任务1,任务2,结果与讨论,caveat', '23.1 键序列');
has(M.RAIN_PH_PRACTICE.对象, '测定雨水的 pH', '23.2 对象名');
has(M.RAIN_PH_PRACTICE.研究目的, '危害', '23.3 目的提危害');
has(M.RAIN_PH_PRACTICE.任务1, '收集资料', '23.4 任务1 提收集资料');
has(M.RAIN_PH_PRACTICE.任务2, 'pH 试纸', '23.5 任务2 提 pH 试纸');
num(M.RAIN_PH_PRACTICE.结果与讨论.length, 2, '23.6 结果与讨论两条');
has(M.RAIN_PH_PRACTICE.结果与讨论[0], '酸雨', '23.7 讨论 1 提酸雨');
has(M.RAIN_PH_PRACTICE.结果与讨论[1], '研究报告', '23.8 讨论 2 提研究报告');
has(M.RAIN_PH_PRACTICE.caveat, 'pH 计', '23.9 caveat 提 pH 计图');

/* ===== 24 SECTION2_EXERCISES ===== */
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', '24.1 键序列');
num(M.SECTION2_EXERCISES.items.length, 8, '24.2 八道题');
num(M.SECTION2_EXERCISES.items.filter((x) => x.options).length, 4, '24.3 四道选择题');
has(M.SECTION2_EXERCISES.items[0].stem, 'N2', '24.4 第 1 题问 N2');
has(M.SECTION2_EXERCISES.items[1].stem, 'NO2', '24.5 第 2 题问 NO2');
has(M.SECTION2_EXERCISES.items[2].stem, 'NH4Cl', '24.6 第 3 题提 NH4Cl');
has(M.SECTION2_EXERCISES.items[3].stem, '喷泉', '24.7 第 4 题提喷泉');
has(M.SECTION2_EXERCISES.items[4].stem, '硝酸铜', '24.8 第 5 题提硝酸铜');
has(M.SECTION2_EXERCISES.items[5].stem, '棕色试剂瓶', '24.9 第 6 题提棕色试剂瓶');
has(M.SECTION2_EXERCISES.items[6].stem, '汽车尾气', '24.10 第 7 题提汽车尾气');
has(M.SECTION2_EXERCISES.items[7].stem, '氮在自然界的循环', '24.11 第 8 题提氮循环');
for (const it of M.SECTION2_EXERCISES.items) eq(it.answer, '教材未给答案', '24.12 教材未给答案');
num(M.SECTION2_EXERCISES.items[7].stem.split('(4)').length, 2, '24.13 第 8 题四小问');

/* ===== 25 SECTION2_KNOW ===== */
eq(keysOf(M.SECTION2_KNOW), '课题,items,caveat', '25.1 键序列');
num(M.SECTION2_KNOW.items.length, 7, '25.2 七条要点');
for (const it of M.SECTION2_KNOW.items) eq(keysOf(it), '要点,出处', '25.3 要点两字段');
has(M.SECTION2_KNOW.items[0].要点, 'ⅤA', '25.4 要点 1 提第ⅤA族');
has(M.SECTION2_KNOW.items[1].要点, '氮的固定', '25.5 要点 2 提氮的固定');
has(M.SECTION2_KNOW.items[2].要点, '红棕色', '25.6 要点 3 提红棕色');
has(M.SECTION2_KNOW.items[3].要点, '弱碱性', '25.7 要点 4 提弱碱性');
has(M.SECTION2_KNOW.items[4].要点, '受热易分解', '25.8 要点 5 提受热分解');
has(M.SECTION2_KNOW.items[5].要点, '钝化', '25.9 要点 6 提钝化');
has(M.SECTION2_KNOW.items[6].要点, '5.6', '25.10 要点 7 提 5.6');

/* ===== 26 SILICATE_MATERIALS ===== */
eq(keysOf(M.SILICATE_MATERIALS), '对象,总述,传统材料,结构,caveat', '26.1 键序列');
has(M.SILICATE_MATERIALS.总述, '硅、氧', '26.2 总述提硅氧');
has(M.SILICATE_MATERIALS.总述, '耐高温', '26.3 总述提耐高温');
has(M.SILICATE_MATERIALS.总述, '新型无机非金属材料', '26.4 总述提新型材料');
has(M.SILICATE_MATERIALS.传统材料, '陶瓷', '26.5 传统材料提陶瓷');
has(M.SILICATE_MATERIALS.传统材料, '玻璃', '26.6 传统材料提玻璃');
has(M.SILICATE_MATERIALS.传统材料, '水泥', '26.7 传统材料提水泥');
has(M.SILICATE_MATERIALS.结构, '硅氧四面体', '26.8 结构提硅氧四面体');
has(M.SILICATE_MATERIALS.结构, '顶角', '26.9 结构提顶角相连');
has(M.SILICATE_MATERIALS.结构, '硬度高', '26.10 结构提硬度高');
has(M.SILICATE_MATERIALS.caveat, '资料卡片', '26.11 caveat 提资料卡片');

/* ===== 27 CERAMICS ===== */
eq(keysOf(M.CERAMICS), '对象,原料,历史,用途,caveat', '27.1 键序列');
eq(M.CERAMICS.对象, '陶瓷', '27.2 对象名');
has(M.CERAMICS.原料, '黏土', '27.3 原料提黏土');
has(M.CERAMICS.原料, '高温烧结', '27.4 原料提高温烧结');
has(M.CERAMICS.历史, '新石器时代', '27.5 历史提新石器时代');
has(M.CERAMICS.历史, '唐宋', '27.6 历史提唐宋');
has(M.CERAMICS.用途, '建筑材料', '27.7 用途提建筑材料');
has(M.CERAMICS.用途, '绝缘材料', '27.8 用途提绝缘材料');
has(M.CERAMICS.caveat, '图片', '27.9 caveat 提图片');

/* ===== 28 GLASS ===== */
eq(keysOf(M.GLASS), '对象,成分,原料,用途,品种,caveat', '28.1 键序列');
eq(M.GLASS.对象, '玻璃', '28.2 对象名');
has(M.GLASS.成分, 'Na2SiO3', '28.3 成分提 Na2SiO3');
has(M.GLASS.成分, 'CaSiO3', '28.4 成分提 CaSiO3');
has(M.GLASS.成分, 'SiO2', '28.5 成分提 SiO2');
has(M.GLASS.原料, '纯碱', '28.6 原料提纯碱');
has(M.GLASS.原料, '石灰石', '28.7 原料提石灰石');
has(M.GLASS.原料, '石英砂', '28.8 原料提石英砂');
has(M.GLASS.用途, '光学仪器', '28.9 用途提光学仪器');
has(M.GLASS.用途, '玻璃纤维', '28.10 用途提玻璃纤维');
has(M.GLASS.品种, '硼酸盐', '28.11 品种提硼酸盐');
has(M.GLASS.品种, '彩色玻璃', '28.12 品种提彩色玻璃');
has(M.GLASS.caveat, '无标题行', '28.13 caveat 提无标题行');

/* ===== 29 CEMENT ===== */
eq(keysOf(M.CEMENT), '对象,原料,工艺,混凝土,caveat', '29.1 键序列');
eq(M.CEMENT.对象, '水泥', '29.2 对象名');
has(M.CEMENT.原料, '黏土', '29.3 原料提黏土');
has(M.CEMENT.原料, '石灰石', '29.4 原料提石灰石');
has(M.CEMENT.工艺, '回转窑', '29.5 工艺提回转窑');
has(M.CEMENT.工艺, '石膏', '29.6 工艺提石膏调节');
has(M.CEMENT.混凝土, '沙子', '29.7 混凝土提沙子');
has(M.CEMENT.混凝土, '碎石', '29.8 混凝土提碎石');
has(M.CEMENT.caveat, '三峡', '29.9 caveat 提三峡大坝');

/* ===== 30 SILICON ===== */
eq(keysOf(M.SILICON), '对象,位置,存在,粗硅制备,高纯硅制备,用途,caveat', '30.1 键序列');
eq(M.SILICON.对象, '硅', '30.2 对象名');
has(M.SILICON.位置, '第三周期', '30.3 位置第三周期');
has(M.SILICON.位置, 'ⅣA', '30.4 位置第ⅣA族');
has(M.SILICON.位置, '半导体', '30.5 位置提半导体');
has(M.SILICON.存在, '硅酸盐', '30.6 存在提硅酸盐');
has(M.SILICON.存在, '水晶', '30.7 存在提水晶');
has(M.SILICON.粗硅制备, '焦炭', '30.8 粗硅提焦炭');
has(M.SILICON.粗硅制备, '2CO', '30.9 粗硅提 CO');
has(M.SILICON.高纯硅制备, 'SiHCl3', '30.10 高纯硅提三氯硅烷');
has(M.SILICON.高纯硅制备, '98%', '30.11 高纯硅提粗硅纯度');
has(M.SILICON.用途, '芯片', '30.12 用途提芯片');
has(M.SILICON.用途, '太阳能电池', '30.13 用途提太阳能电池');
has(M.SILICON.caveat, 'Ć', '30.14 caveat 提 Ć 误识');


/* ===== 31 SILICON_DIOXIDE ===== */
eq(keysOf(M.SILICON_DIOXIDE), '对象,存在,光导纤维,与碱反应,与氢氟酸,caveat', '31.1 键序列');
eq(M.SILICON_DIOXIDE.对象, '二氧化硅', '31.2 对象名');
has(M.SILICON_DIOXIDE.存在, '玛瑙', '31.3 存在提玛瑙');
has(M.SILICON_DIOXIDE.光导纤维, '通信容量', '31.4 光导纤维提通信容量');
has(M.SILICON_DIOXIDE.光导纤维, '抗干扰', '31.5 光导纤维提抗干扰');
has(M.SILICON_DIOXIDE.与碱反应, '酸性氧化物', '31.6 提酸性氧化物');
has(M.SILICON_DIOXIDE.与碱反应, 'Na2SiO3', '31.7 提 Na2SiO3');
has(M.SILICON_DIOXIDE.与碱反应, '水玻璃', '31.8 提水玻璃');
has(M.SILICON_DIOXIDE.与碱反应, '防火剂', '31.9 提防火剂');
has(M.SILICON_DIOXIDE.与氢氟酸, 'SiF4', '31.10 提 SiF4');
has(M.SILICON_DIOXIDE.caveat, '练习与应用', '31.11 caveat 提来源为练习题');

/* ===== 32 NEW_CERAMICS ===== */
eq(keysOf(M.NEW_CERAMICS), '对象,总述,碳化硅,高温结构陶瓷,压电陶瓷,透明陶瓷,超导陶瓷,caveat', '32.1 键序列');
eq(M.NEW_CERAMICS.对象, '新型陶瓷', '32.2 对象名');
has(M.NEW_CERAMICS.总述, '不再限于', '32.3 总述提不再限于硅酸盐');
has(M.NEW_CERAMICS.碳化硅, '金刚砂', '32.4 碳化硅提金刚砂');
has(M.NEW_CERAMICS.碳化硅, '磨料', '32.5 碳化硅提磨料');
has(M.NEW_CERAMICS.碳化硅, '1 600', '32.6 碳化硅提使用温度');
has(M.NEW_CERAMICS.高温结构陶瓷, '氮化硅', '32.7 高温结构陶瓷提氮化硅');
has(M.NEW_CERAMICS.高温结构陶瓷, '火箭发动机', '32.8 高温结构陶瓷提火箭发动机');
has(M.NEW_CERAMICS.压电陶瓷, '机械能', '32.9 压电陶瓷提机械能');
has(M.NEW_CERAMICS.压电陶瓷, '超声波探伤器', '32.10 压电陶瓷提探伤器');
has(M.NEW_CERAMICS.透明陶瓷, '高压钠灯', '32.11 透明陶瓷提高压钠灯');
has(M.NEW_CERAMICS.超导陶瓷, '电阻为零', '32.12 超导陶瓷提电阻为零');
has(M.NEW_CERAMICS.caveat, '双栏', '32.13 caveat 提双栏');

/* ===== 33 CARBON_NANO ===== */
eq(keysOf(M.CARBON_NANO), '对象,总述,富勒烯,碳纳米管,石墨烯,caveat', '33.1 键序列');
eq(M.CARBON_NANO.对象, '碳纳米材料', '33.2 对象名');
has(M.CARBON_NANO.总述, '富勒烯', '33.3 总述提富勒烯');
has(M.CARBON_NANO.总述, '碳纳米管', '33.4 总述提碳纳米管');
has(M.CARBON_NANO.总述, '石墨烯', '33.5 总述提石墨烯');
has(M.CARBON_NANO.富勒烯, 'C60', '33.6 富勒烯提 C60');
has(M.CARBON_NANO.富勒烯, '笼形', '33.7 富勒烯提笼形');
has(M.CARBON_NANO.碳纳米管, '比表面积', '33.8 碳纳米管提比表面积');
has(M.CARBON_NANO.碳纳米管, '传感器', '33.9 碳纳米管提传感器');
has(M.CARBON_NANO.石墨烯, '单层石墨', '33.10 石墨烯提单层石墨');
has(M.CARBON_NANO.石墨烯, '热导率', '33.11 石墨烯提热导率');
has(M.CARBON_NANO.caveat, '还原', '33.12 caveat 标还原');

/* ===== 34 SECTION3_EXERCISES ===== */
eq(keysOf(M.SECTION3_EXERCISES), '对象,items,caveat', '34.1 键序列');
num(M.SECTION3_EXERCISES.items.length, 5, '34.2 五道题');
num(M.SECTION3_EXERCISES.items.filter((x) => x.options).length, 1, '34.3 一道选择题');
has(M.SECTION3_EXERCISES.items[0].stem, '错误的是', '34.4 第 1 题问错误项');
has(M.SECTION3_EXERCISES.items[0].options.join(''), '单质形式', '34.5 第 1 题选项提单质形式');
has(M.SECTION3_EXERCISES.items[1].stem, '陶瓷餐具', '34.6 第 2 题提陶瓷餐具');
has(M.SECTION3_EXERCISES.items[2].stem, '氢氟酸', '34.7 第 3 题提氢氟酸');
has(M.SECTION3_EXERCISES.items[3].stem, '橡胶塞', '34.8 第 4 题提橡胶塞');
has(M.SECTION3_EXERCISES.items[4].stem, '氮化硅', '34.9 第 5 题提氮化硅');
for (const it of M.SECTION3_EXERCISES.items) eq(it.answer, '教材未给答案', '34.10 教材未给答案');
has(M.SECTION3_EXERCISES.items[1].note, 'OCR', '34.11 第 2 题 note 标 OCR 缺项');

/* ===== 35 SECTION3_KNOW ===== */
eq(keysOf(M.SECTION3_KNOW), '课题,items,caveat', '35.1 键序列');
num(M.SECTION3_KNOW.items.length, 6, '35.2 六条要点');
for (const it of M.SECTION3_KNOW.items) eq(keysOf(it), '要点,出处', '35.3 要点两字段');
has(M.SECTION3_KNOW.items[0].要点, '硅酸盐材料', '35.4 要点 1 提硅酸盐材料');
has(M.SECTION3_KNOW.items[1].要点, '硅氧四面体', '35.5 要点 2 提硅氧四面体');
has(M.SECTION3_KNOW.items[2].要点, 'Na2SiO3', '35.6 要点 3 提 Na2SiO3');
has(M.SECTION3_KNOW.items[3].要点, '半导体', '35.7 要点 4 提半导体');
has(M.SECTION3_KNOW.items[4].要点, '三氯硅烷', '35.8 要点 5 提三氯硅烷');
has(M.SECTION3_KNOW.items[5].要点, '石墨烯', '35.9 要点 6 提石墨烯');

/* ===== 36 INTEGRATION ===== */
eq(keysOf(M.INTEGRATION), '对象,一结构与性质,二物质类别,三元素价态,四辨识物质,五制取物质,六无机非金属材料,caveat', '36.1 键序列');
eq(M.INTEGRATION.对象, '整理与提升', '36.2 对象名');
has(M.INTEGRATION.一结构与性质, '原子结构', '36.3 第一条提原子结构');
has(M.INTEGRATION.一结构与性质, '硫和氮', '36.4 第一条提硫和氮');
has(M.INTEGRATION.二物质类别, '物质的类别', '36.5 第二条提物质类别');
has(M.INTEGRATION.三元素价态, '+2', '36.6 第三条提 +2');
has(M.INTEGRATION.三元素价态, '+4', '36.7 第三条提 +4');
has(M.INTEGRATION.三元素价态, '+5', '36.8 第三条提 +5');
has(M.INTEGRATION.三元素价态, '氧化还原', '36.9 第三条提氧化还原');
has(M.INTEGRATION.四辨识物质, 'SO4', '36.10 第四条提硫酸根');
has(M.INTEGRATION.四辨识物质, 'NH4', '36.11 第四条提铵根');
has(M.INTEGRATION.五制取物质, '氨的实验室制取', '36.12 第五条提实验室制氨');
has(M.INTEGRATION.六无机非金属材料, '新材料', '36.13 第六条提新材料');
has(M.INTEGRATION.caveat, '价态转化图', '36.14 caveat 提价态转化图');

/* ===== 37 REVIEW_EXERCISES ===== */
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', '37.1 键序列');
num(M.REVIEW_EXERCISES.items.length, 10, '37.2 十道题');
num(M.REVIEW_EXERCISES.items.filter((x) => x.options).length, 2, '37.3 两道选择题');
for (const it of M.REVIEW_EXERCISES.items) num(it.no, M.REVIEW_EXERCISES.items.indexOf(it) + 1, '37.4 题号连续');
has(M.REVIEW_EXERCISES.items[0].stem, '直接转化', '37.5 第 1 题提直接转化');
has(M.REVIEW_EXERCISES.items[0].options.join(''), 'Si', '37.6 第 1 题选项含 Si');
has(M.REVIEW_EXERCISES.items[1].stem, '干燥', '37.7 第 2 题提干燥');
has(M.REVIEW_EXERCISES.items[1].options.join(''), 'NH3', '37.8 第 2 题选项含 NH3');
has(M.REVIEW_EXERCISES.items[2].stem, '保护气', '37.9 第 3 题提保护气');
has(M.REVIEW_EXERCISES.items[3].stem, '含氧酸', '37.10 第 4 题提含氧酸');
has(M.REVIEW_EXERCISES.items[4].stem, '木炭', '37.11 第 5 题提木炭');
has(M.REVIEW_EXERCISES.items[5].stem, '紫红色金属', '37.12 第 6 题提紫红色金属');
has(M.REVIEW_EXERCISES.items[6].stem, 'Si3N4', '37.13 第 7 题提 Si3N4');
has(M.REVIEW_EXERCISES.items[7].stem, '(NH4)2SO4', '37.14 第 8 题提硫酸铵');
has(M.REVIEW_EXERCISES.items[8].stem, '合成塔', '37.15 第 9 题提合成塔');
has(M.REVIEW_EXERCISES.items[9].stem, 'KMnO4', '37.16 第 10 题提 KMnO4');
for (const it of M.REVIEW_EXERCISES.items) eq(it.answer, '教材未给答案', '37.17 教材未给答案');

/* ===== 38 EXPERIMENT4 / EXPERIMENT5 ===== */
eq(keysOf(M.EXPERIMENT4), '对象,实验目的,实验用品,实验步骤,问题和讨论,注,caveat', '38.1 实验 4 键序列');
has(M.EXPERIMENT4.对象, '粗盐', '38.2 实验 4 对象提粗盐');
num(M.EXPERIMENT4.实验目的.length, 2, '38.3 实验 4 两条目的');
has(M.EXPERIMENT4.实验目的[0], 'Ca2+', '38.4 目的提钙离子');
has(M.EXPERIMENT4.实验用品, 'BaCl2', '38.5 用品提 BaCl2');
has(M.EXPERIMENT4.实验用品, 'Na2CO3', '38.6 用品提 Na2CO3');
has(M.EXPERIMENT4.实验步骤, '5.0 g', '38.7 步骤提称样量');
has(M.EXPERIMENT4.实验步骤, 'BaSO4', '38.8 步骤提 BaSO4');
num(M.EXPERIMENT4.问题和讨论.length, 3, '38.9 实验 4 三问');
has(M.EXPERIMENT4.问题和讨论[0], '顺序', '38.10 讨论提试剂顺序');
has(M.EXPERIMENT4.注, '陶土网', '38.11 脚注提陶土网');
eq(keysOf(M.EXPERIMENT5), '对象,实验目的,实验用品,实验步骤,问题和讨论,安全,caveat', '38.12 实验 5 键序列');
has(M.EXPERIMENT5.对象, '不同价态含硫物质', '38.13 实验 5 对象');
num(M.EXPERIMENT5.实验目的.length, 2, '38.14 实验 5 两条目的');
has(M.EXPERIMENT5.实验用品, 'Na2S', '38.15 用品提 Na2S');
has(M.EXPERIMENT5.实验用品, 'KMnO4', '38.16 用品提 KMnO4');
has(M.EXPERIMENT5.实验步骤, '铜片', '38.17 步骤提铜片');
has(M.EXPERIMENT5.实验步骤, '硫粉', '38.18 步骤提硫粉');
num(M.EXPERIMENT5.问题和讨论.length, 3, '38.19 实验 5 三问');
has(M.EXPERIMENT5.问题和讨论[0], '价态', '38.20 讨论提价态变化');
has(M.EXPERIMENT5.安全, '通风', '38.21 安全提通风');
has(M.EXPERIMENT5.caveat, '乱码', '38.22 caveat 提乱码');


/* ===== 39 七函数返回结构 ===== */
const FIELDS6 = {
  sulfurOf: ['对象,是什么,判据,注意', '硫'],
  nitrogenOf: ['对象,是什么,判据,注意', '氨'],
  materialOf: ['对象,组成,性能,注意', '陶瓷'],
  valenceOf: ['对象,价态,转化,注意', '硫'],
  testOf: ['对象,方法,现象,注意', '硫酸根'],
  layerOf: ['层,核心问题,判据,边界', '硫层'],
};
for (const [fn, [ks, probe]] of Object.entries(FIELDS6)) {
  eq(keysOf(M[fn](probe)), ks, `39.1 ${fn} 命中四字段`);
}
eq(typeof M.trapOf, 'function', '39.2 trapOf 是函数');
for (const fn of Object.keys(FIELDS6)) eq(typeof M[fn], 'function', `39.3 ${fn} 是函数`);
eq(keysOf(M.trapOf('硫位于元素周期表的第三周期、第ⅥA 族。')), 'q,a,why,ok', '39.4 trapOf 命中条目四字段');

/* ===== 40 三态 ===== */
for (const fn of Object.keys(FIELDS6)) {
  eq(M[fn](''), null, `40.1 ${fn} 空串返回 null`);
  eq(M[fn](null), null, `40.2 ${fn} null 返回 null`);
  eq(M[fn](undefined), null, `40.3 ${fn} undefined 返回 null`);
  eq(M[fn]('   '), null, `40.4 ${fn} 纯空白返回 null`);
}
for (const fn of Object.keys(FIELDS6)) {
  const r = M[fn]('香蕉香蕉香蕉');
  obj(r, `40.5 ${fn} 未命中返回对象`);
  num(Object.keys(r).length, 5, `40.6 ${fn} 未命中五键`);
  has(r['说明'], '未', `40.7 ${fn} 未命中带说明`);
}
eq(M.trapOf(''), null, '40.8 trapOf 空串返回 null');
eq(M.trapOf(null), null, '40.9 trapOf null 返回 null');
eq(M.trapOf('   '), null, '40.10 trapOf 纯空白返回 null');
eq(M.trapOf('香蕉香蕉香蕉香蕉香蕉'), null, '40.11 trapOf 未命中返回 null');

/* ===== 41 sulfurOf 命中矩阵 ===== */
const S_HIT = [
  ['硫', '硫单质'], ['硫单质', '硫单质'], ['硫黄', '硫单质'],
  ['二氧化硫', '二氧化硫'], ['SO2', '二氧化硫'], ['漂白', '二氧化硫'], ['可逆反应', '二氧化硫'],
  ['硫酸', '硫酸'], ['浓硫酸', '硫酸'],
  ['硫酸根', '硫酸根离子的检验'],
  ['硫酸盐', '硫酸盐'], ['石膏', '硫酸盐'], ['胆矾', '硫酸盐'], ['钡餐', '硫酸盐'],
  ['价态转化', '不同价态含硫物质的转化'],
  ['自然界硫', '自然界中硫的存在和转化'], ['火山', '自然界中硫的存在和转化'],
];
for (const [q, want] of S_HIT) eq(M.sulfurOf(q)['对象'], want, `41.1 sulfurOf(${q})`);
for (const [q] of S_HIT) eq(keysOf(M.sulfurOf(q)), '对象,是什么,判据,注意', `41.2 sulfurOf(${q}) 四字段`);
eq(M.sulfurOf(' 硫 ')['对象'], M.sulfurOf('硫')['对象'], '41.3 去空白等价');

/* ===== 42 nitrogenOf 命中矩阵 ===== */
const N_HIT = [
  ['氮气', '氮气'], ['氮的固定', '氮气与氮的固定'], ['固氮', '氮气与氮的固定'],
  ['合成氨', '合成氨'], ['哈伯', '合成氨'],
  ['NO', '一氧化氮和二氧化氮'], ['NO2', '一氧化氮和二氧化氮'],
  ['一氧化氮', '一氧化氮和二氧化氮'], ['二氧化氮', '一氧化氮和二氧化氮'],
  ['氨', '氨'], ['氨水', '氨'], ['NH3', '氨'],
  ['铵盐', '铵盐'], ['铵根', '铵盐'],
  ['硝酸', '硝酸'], ['王水', '硝酸'], ['钝化', '硝酸'],
  ['酸雨', '酸雨及防治'],
];
for (const [q, want] of N_HIT) eq(M.nitrogenOf(q)['对象'], want, `42.1 nitrogenOf(${q})`);
eq(keysOf(M.nitrogenOf('氨')), '对象,是什么,判据,注意', '42.2 nitrogenOf 四字段');

/* ===== 43 materialOf 命中矩阵 ===== */
const MA_HIT = [
  ['硅酸盐', '硅酸盐材料'], ['硅氧四面体', '硅酸盐材料'],
  ['陶瓷', '陶瓷'],
  ['新型陶瓷', '新型陶瓷'], ['碳化硅', '新型陶瓷'],
  ['玻璃', '玻璃'], ['水玻璃', '玻璃'],
  ['水泥', '水泥'], ['混凝土', '水泥'],
  ['硅', '硅'], ['半导体', '硅'], ['高纯硅', '硅'],
  ['二氧化硅', '二氧化硅'], ['光导纤维', '二氧化硅'], ['石英', '二氧化硅'],
  ['富勒烯', '碳纳米材料'], ['石墨烯', '碳纳米材料'], ['碳纳米管', '碳纳米材料'],
];
for (const [q, want] of MA_HIT) eq(M.materialOf(q)['对象'], want, `43.1 materialOf(${q})`);
eq(keysOf(M.materialOf('陶瓷')), '对象,组成,性能,注意', '43.2 materialOf 四字段');
ok(M.materialOf('新型陶瓷')['对象'] !== M.materialOf('陶瓷')['对象'], '43.3 新型陶瓷先于陶瓷命中');

/* ===== 44 valenceOf / testOf 命中矩阵 ===== */
eq(M.valenceOf('硫的价态')['对象'], '含硫物质的价态转化', '44.1 valenceOf 硫');
eq(M.valenceOf('氮的价态')['对象'], '含氮物质的价态转化', '44.2 valenceOf 氮');
eq(M.valenceOf('价态转化')['对象'], '价态转化总述', '44.3 valenceOf 未指明元素给总述');
eq(keysOf(M.valenceOf('硫')), '对象,价态,转化,注意', '44.4 valenceOf 四字段');
eq(M.testOf('硫酸根')['对象'], '硫酸根离子的检验', '44.5 testOf 硫酸根');
eq(M.testOf('铵根')['对象'], '铵根离子的检验', '44.6 testOf 铵根');
eq(M.testOf('二氧化硫')['对象'], '二氧化硫的检验', '44.7 testOf 二氧化硫');
eq(M.testOf('碳酸根')['对象'], '碳酸根离子的检验', '44.8 testOf 碳酸根');
eq(keysOf(M.testOf('硫酸根')), '对象,方法,现象,注意', '44.9 testOf 四字段');

/* ===== 45 layerOf 命中矩阵 ===== */
eq(M.layerOf('硫层')['层'], '硫层', '45.1 层名精确命中硫层');
eq(M.layerOf('氮层')['层'], '氮层', '45.2 层名精确命中氮层');
eq(M.layerOf('硅层')['层'], '硅层', '45.3 层名精确命中硅层');
eq(M.layerOf('硫酸')['层'], '硫层', '45.4 硫酸归硫层');
eq(M.layerOf('氨')['层'], '氮层', '45.5 氨归氮层');
eq(M.layerOf('陶瓷')['层'], '硅层', '45.6 陶瓷归硅层');
eq(M.layerOf('石墨烯')['层'], '硅层', '45.7 石墨烯归硅层');
eq(M.layerOf('二氧化硫')['层'], '硫层', '45.8 二氧化硫归硫层');
eq(M.layerOf('硝酸')['层'], '氮层', '45.9 硝酸归氮层');
eq(M.layerOf('玻璃')['层'], '硅层', '45.10 玻璃归硅层');
eq(keysOf(M.layerOf('硫层')), '层,核心问题,判据,边界', '45.11 layerOf 四字段');
eq(M.layerOf('硫层')['判据'], M.UNIT_SKELETON.layers[0].判据, '45.12 硫层判据一致');
eq(M.layerOf('氮层')['边界'], M.UNIT_SKELETON.layers[1].边界, '45.13 氮层边界一致');
eq(M.layerOf(' 硫层 ')['层'], '硫层', '45.14 去空白等价');
eq(keysOf(M.layerOf('香蕉')), '层,核心问题,判据,边界,说明', '45.15 未命中五键');

/* ===== 46 TRAPS 基本 ===== */
num(M.TRAPS.length, 300, '46.1 三百条');
num(M.TRAPS.filter((t) => t.ok).length, 205, '46.2 对题二百零五');
num(M.TRAPS.filter((t) => !t.ok).length, 95, '46.3 错题九十五');
num(M.TRAPS.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, '46.4 字段集合固定');
num(M.TRAPS.filter((t) => t.a !== '对' && t.a !== '错').length, 0, '46.5 a 只能对错');
num(M.TRAPS.filter((t) => typeof t.why !== 'string' || t.why.length < 6).length, 0, '46.6 why 至少六字');
num(M.TRAPS.filter((t) => typeof t.q !== 'string' || t.q.length < 4).length, 0, '46.7 题干至少四字');
num(M.TRAPS.filter((t) => t.q.includes("'") || t.q.includes('\\')).length, 0, '46.8 题干无引号反斜杠');
num(M.TRAPS.filter((t) => t.why.includes("'") || t.why.includes('\\')).length, 0, '46.9 why 无引号反斜杠');
const QS = M.TRAPS.map((t) => NQ(t.q));
num(QS.filter((q, i) => QS.indexOf(q) !== i).length, 0, '46.10 题干去空白唯一');
num(M.TRAPS.filter((t) => t.ok !== (t.a === '对')).length, 0, '46.11 ok 与 a 一致');
num(M.TRAPS.slice(0, 100).filter((t) => t.ok).length, 68, '46.12 硫层百条六十八对');
num(M.TRAPS.slice(100, 200).filter((t) => t.ok).length, 68, '46.13 氮层百条六十八对');
num(M.TRAPS.slice(200).filter((t) => t.ok).length, 69, '46.14 硅层百条六十九对');

/* ===== 47 trapOf 三级匹配 ===== */
num(M.TRAPS.filter((t) => M.trapOf(t.q) !== t).length, 0, '47.1 三百条自命中');
num(M.TRAPS.filter((t) => M.trapOf(t.q).a !== t.a).length, 0, '47.2 自命中答案一致');
eq(M.trapOf('硫位于元素周期表的第三周期、第ⅥA 族。').a, '对', '47.3 精确命中对题');
eq(M.trapOf('硫位于元素周期表的第二周期、第ⅥA 族。').a, '错', '47.4 精确命中错题');
eq(M.trapOf(' 硫位于元素周期表的第三周期、第ⅥA 族。 ').a, '对', '47.5 首尾空白命中');
eq(M.trapOf('硫 位于 元素周期表的第三周期、第ⅥA 族。').a, '对', '47.6 中间空白命中');
eq(M.trapOf('硫位于元素周期表的第三周期、第ⅥA 族').a, '对', '47.7 缺句号命中');
ok(M.trapOf('硫位于元素周期表的第三周期、第ⅥA 族。') === M.trapOf('硫位于元素周期表的第三周期、第ⅥA 族'), '47.8 返回同一条目');
eq(M.trapOf('酸雨是指 pH 小于 5.6 的降水。').a, '对', '47.9 酸雨判据命中对题');
eq(M.trapOf('酸雨是指 pH 小于 7 的降水。').a, '错', '47.10 酸雨判据命中错题');
eq(M.trapOf('高纯硅是良好的半导体材料。').a, '对', '47.11 硅层对题命中');
eq(M.trapOf('高纯硅是良好的绝缘体材料。').a, '错', '47.12 硅层错题命中');

/* ===== 48 常量对账与三层归属 ===== */
const CONSTS = ['UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP', 'SULFUR', 'SULFUR_DIOXIDE', 'FOOD_SO2', 'SULFURIC_ACID', 'SULFATES', 'SULFATE_TEST', 'SULFUR_VALENCE', 'SULFUR_NATURE', 'CHEMICAL_DESIGN', 'CHEM_ENGINEER', 'SECTION1_EXERCISES', 'SECTION1_KNOW', 'NITROGEN', 'AMMONIA_SYNTHESIS', 'NITROGEN_OXIDES', 'AMMONIA', 'AMMONIUM', 'NITRIC_ACID', 'ACID_RAIN', 'RAIN_PH_PRACTICE', 'SECTION2_EXERCISES', 'SECTION2_KNOW', 'SILICATE_MATERIALS', 'CERAMICS', 'GLASS', 'CEMENT', 'SILICON', 'SILICON_DIOXIDE', 'NEW_CERAMICS', 'CARBON_NANO', 'SECTION3_EXERCISES', 'SECTION3_KNOW', 'INTEGRATION', 'REVIEW_EXERCISES', 'EXPERIMENT4', 'EXPERIMENT5'];
const FNS = ['sulfurOf', 'nitrogenOf', 'materialOf', 'valenceOf', 'testOf', 'layerOf', 'trapOf'];
const EXPORTS = Object.keys(M);
num(EXPORTS.length, 47, '48.1 四十七个导出');
for (const c of CONSTS) ok(EXPORTS.includes(c), `48.2 常量导出「${c}」`);
for (const f of FNS) ok(EXPORTS.includes(f), `48.3 函数导出「${f}」`);
ok(EXPORTS.includes('TRAPS'), '48.4 TRAPS 已导出');
num(CONSTS.length, 39, '48.5 三十九个常量');
num(FNS.length, 7, '48.6 七个函数');

/* ===== 49 整体覆盖 ===== */
const ALLSTR = [];
const walk = (x) => {
  if (typeof x === 'string') { ALLSTR.push(x); return; }
  if (Array.isArray(x)) { for (const y of x) walk(y); return; }
  if (x !== null && typeof x === 'object') { for (const y of Object.values(x)) walk(y); }
};
for (const c of CONSTS) walk(M[c]);
for (const t of M.TRAPS) { walk(t.q); walk(t.why); }
ok(ALLSTR.length > 300, '49.1 字符串总量超三百');
num(ALLSTR.filter((x) => x.length > 0 && x.trim().length === 0).length, 0, '49.2 无纯空白字符串');
num(ALLSTR.filter((x) => x.includes('\u0000')).length, 0, '49.3 无空字符');
const ALLTXT = ALLSTR.join('');
for (const w of ['硫', '氮', '硅', '硫酸', '硝酸', '氨', '陶瓷', '玻璃', '水泥', '半导体', '酸雨', '价态', '氧化还原']) has(ALLTXT, w, `49.4 全文本含「${w}」`);
for (const c of CONSTS) obj(M[c], `49.5 常量「${c}」是对象`);
for (const c of CONSTS) ok(!Array.isArray(M[c]), `49.6 常量「${c}」非数组`);

/* ===== 50 跨章一致性 ===== */
for (const [n, U] of [['第四章', U4], ['第五章', M]]) {
  num(U.TRAPS.length, 300, `50.1 ${n} TRAPS 三百条`);
  num(U.TRAPS.filter((t) => t.ok).length, 205, `50.2 ${n} 对题二百零五`);
  num(U.TRAPS.filter((t) => !t.ok).length, 95, `50.3 ${n} 错题九十五`);
  num(U.UNIT_SKELETON.layers.length, 3, `50.4 ${n} 三层`);
  for (const L of U.UNIT_SKELETON.layers) eq(keysOf(L), 'name,核心问题,判据,边界', `50.5 ${n} 层四字段`);
  eq(typeof U.layerOf, 'function', `50.6 ${n} 有 layerOf`);
  eq(typeof U.trapOf, 'function', `50.7 ${n} 有 trapOf`);
  eq(U.layerOf('') , null, `50.8 ${n} layerOf 空输入 null`);
  eq(U.trapOf(''), null, `50.9 ${n} trapOf 空输入 null`);
}
num(Object.keys(U4).length, 38, '50.10 第四章三十八导出');
num(Object.keys(M).length, 47, '50.11 第五章四十七导出');
const ALL_LAYER = [...U4.UNIT_SKELETON.layers, ...M.UNIT_SKELETON.layers].map((x) => x.name);
num(ALL_LAYER.length, 6, '50.12 两章共六层');
num(new Set(ALL_LAYER).size, 6, '50.13 六层名不重复');
ok(!ALL_LAYER.includes('计量层'), '50.14 第五章不含计量层');

/* ===== 51 本章内部一致性 ===== */
eq(M.UNIT_OPENING.单元, M.UNIT_SKELETON.单元, '51.1 单元名一致');
has(M.CONCEPT_MAP.一硫及其化合物, M.SULFUR.对象, '51.2 硫线首项对得上');
has(M.CONCEPT_MAP.一硫及其化合物, M.SULFUR_DIOXIDE.对象, '51.3 概念图含二氧化硫');
has(M.CONCEPT_MAP.二氮及其化合物, M.AMMONIA.对象, '51.4 概念图含氨');
has(M.CONCEPT_MAP.三无机非金属材料, M.CERAMICS.对象, '51.5 概念图含陶瓷');
has(M.INTEGRATION.六无机非金属材料, '无机非金属材料', '51.6 整理提升第六条对得上');
num(M.SECTION1_KNOW.items.length + M.SECTION2_KNOW.items.length + M.SECTION3_KNOW.items.length, 21, '51.7 三节要点共二十一条');
num(M.SECTION1_EXERCISES.items.length + M.SECTION2_EXERCISES.items.length + M.SECTION3_EXERCISES.items.length, 21, '51.8 三节练习共二十一道');
num(M.REVIEW_EXERCISES.items.length, 10, '51.9 复习与提高十道');
eq(M.layerOf('硫层')['核心问题'], M.UNIT_SKELETON.layers[0].核心问题, '51.10 层函数与骨架一致');
for (const [c, k] of [['SECTION1_KNOW', '硫'], ['SECTION2_KNOW', '氮'], ['SECTION3_KNOW', '无机非金属材料']]) has(M[c].课题, k, `51.11 ${c} 课题含${k}`);

/* ===== 52 汇总 ===== */
const total = pass + fails.length;
console.log('必修2 第五章 化工生产中的重要非金属元素 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
