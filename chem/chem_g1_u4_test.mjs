import * as M from './chem_g1_u4.mjs';
import * as U1 from './chem_g1_u1.mjs';
import * as U2 from './chem_g1_u2.mjs';
import * as U3 from './chem_g1_u3.mjs';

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

const CONSTS = ['UNIT_OPENING', 'UNIT_SKELETON', 'CONCEPT_MAP', 'ATOM_STRUCT', 'ELECTRON_SHELL', 'ATOM_MODEL_HISTORY', 'PERIODIC_TABLE', 'NUCLIDE', 'TABLE_HISTORY', 'ARCHAEOLOGY', 'STRUCT_PROPERTY', 'ALKALI_METAL', 'HALOGEN', 'PERIODIC_LAW', 'PERIOD3_TREND', 'TABLE_APPLICATION', 'MENDELEEV_PREDICTION', 'IONIC_BOND', 'COVALENT_BOND', 'CHEMICAL_BOND', 'INTERMOLECULAR', 'REVIEW_EXERCISES', 'EXPERIMENT_ACTIVITY', 'SAFETY_CARDS', 'SECTION1_KNOW', 'SECTION2_EXERCISES', 'SECTION2_KNOW', 'SECTION3_EXERCISES', 'SECTION3_KNOW', 'RESEARCH_PRACTICE'];
const FNS = ['atomOf', 'tableOf', 'nuclideOf', 'lawOf', 'bondOf', 'layerOf', 'trapOf'];
const ARRAYS = ['UNIT_OPENING.课题', 'UNIT_SKELETON.layers', 'REVIEW_EXERCISES.items', 'SECTION2_EXERCISES.items', 'SECTION3_EXERCISES.items', 'SECTION1_KNOW.items', 'SECTION2_KNOW.items', 'SECTION3_KNOW.items'];

/* ===== 1 UNIT_OPENING ===== */
eq(keysOf(M.UNIT_OPENING), '单元,册,课题,主线,位置,caveat', '1.1 键序列');
eq(M.UNIT_OPENING.单元, '第四章 物质结构 元素周期律', '1.2 单元名');
eq(M.UNIT_OPENING.册, '高中化学 必修1', '1.3 册名');
arr(M.UNIT_OPENING.课题, '1.4 课题是数组');
num(M.UNIT_OPENING.课题.length, 3, '1.5 三个课题');
eq(M.UNIT_OPENING.课题[0], '第一节 原子结构与元素周期表', '1.6 第一节');
eq(M.UNIT_OPENING.课题[1], '第二节 元素周期律', '1.7 第二节');
eq(M.UNIT_OPENING.课题[2], '第三节 化学键', '1.8 第三节');
has(M.UNIT_OPENING.主线, '结构决定性质', '1.9 主线提结构决定性质');
has(M.UNIT_OPENING.主线, '周期性变化', '1.10 主线提周期性变化');
has(M.UNIT_OPENING.主线, '核外电子怎么排布', '1.11 主线提核外电子排布');
has(M.UNIT_OPENING.位置, '第一章', '1.12 位置提第一章');
has(M.UNIT_OPENING.位置, '第二章', '1.13 位置提第二章');
has(M.UNIT_OPENING.位置, '第三章', '1.14 位置提第三章');
has(M.UNIT_OPENING.caveat, 'OCR', '1.15 caveat 提 OCR');
has(M.UNIT_OPENING.caveat, '元素周期律', '1.16 caveat 提元素周期律');
has(M.UNIT_OPENING.caveat, '表 4-5', '1.17 caveat 提表 4-5');

/* ===== 2 UNIT_SKELETON ===== */
eq(keysOf(M.UNIT_SKELETON), '单元,oneLine,layers,aInferred,aInferredFlag,caveat', '2.1 键序列');
eq(M.UNIT_SKELETON.单元, M.UNIT_OPENING.单元, '2.2 单元名与开篇一致');
arr(M.UNIT_SKELETON.layers, '2.3 layers 是数组');
num(M.UNIT_SKELETON.layers.length, 3, '2.4 三层');
eq(M.UNIT_SKELETON.layers.map((x) => x.name).join(','), '原子层,周期层,成键层', '2.5 三层名逐字');
for (const L of M.UNIT_SKELETON.layers) {
  eq(keysOf(L), 'name,核心问题,判据,边界', `2.6 ${L.name} 四字段`);
  str(L.核心问题, `2.7 ${L.name} 核心问题`);
  str(L.判据, `2.8 ${L.name} 判据`);
  str(L.边界, `2.9 ${L.name} 边界`);
}
has(M.UNIT_SKELETON.layers[0].核心问题, '质量数', '2.10 原子层核心问题提质量数');
has(M.UNIT_SKELETON.layers[0].核心问题, '核外电子', '2.11 原子层核心问题提核外电子');
has(M.UNIT_SKELETON.layers[0].核心问题, '金属性', '2.12 原子层核心问题提金属性');
has(M.UNIT_SKELETON.layers[0].判据, '中子数', '2.13 原子层判据提中子数');
has(M.UNIT_SKELETON.layers[0].判据, '同位素', '2.14 原子层判据提同位素');
has(M.UNIT_SKELETON.layers[0].判据, '最外层电子', '2.15 原子层判据提最外层电子');
has(M.UNIT_SKELETON.layers[0].边界, '不管元素之间性质', '2.16 原子层边界排除周期层');
has(M.UNIT_SKELETON.layers[0].边界, '成键', '2.17 原子层边界排除成键层');
has(M.UNIT_SKELETON.layers[1].核心问题, '周期性变化', '2.18 周期层核心问题提周期性变化');
has(M.UNIT_SKELETON.layers[1].核心问题, '周期表', '2.19 周期层核心问题提周期表');
has(M.UNIT_SKELETON.layers[1].核心问题, '位置推性质', '2.20 周期层核心问题提位置推性质');
has(M.UNIT_SKELETON.layers[1].判据, '原子序数', '2.21 周期层判据提原子序数');
has(M.UNIT_SKELETON.layers[1].判据, '同周期', '2.22 周期层判据提同周期');
has(M.UNIT_SKELETON.layers[1].判据, '同主族', '2.23 周期层判据提同主族');
has(M.UNIT_SKELETON.layers[1].边界, '不管单个原子内部', '2.24 周期层边界排除原子层');
has(M.UNIT_SKELETON.layers[2].核心问题, '离子键', '2.25 成键层核心问题提离子键');
has(M.UNIT_SKELETON.layers[2].核心问题, '共价键', '2.26 成键层核心问题提共价键');
has(M.UNIT_SKELETON.layers[2].核心问题, '化学反应的实质', '2.27 成键层核心问题提反应实质');
has(M.UNIT_SKELETON.layers[2].判据, '共用电子对', '2.28 成键层判据提共用电子对');
has(M.UNIT_SKELETON.layers[2].判据, '旧化学键', '2.29 成键层判据提旧化学键');
has(M.UNIT_SKELETON.layers[2].判据, '新化学键', '2.30 成键层判据提新化学键');
has(M.UNIT_SKELETON.layers[2].边界, '不管元素的周期性递变', '2.31 成键层边界排除周期层');
has(M.UNIT_SKELETON.aInferred, '原子层 / 周期层 / 成键层', '2.32 aInferred 列三层名');
has(M.UNIT_SKELETON.aInferred, '整理与提升', '2.33 aInferred 提整理与提升');
eq(M.UNIT_SKELETON.aInferredFlag, true, '2.34 aInferredFlag 为 true');
has(M.UNIT_SKELETON.caveat, '不是教材原文标题', '2.35 caveat 声明层名为归纳');
has(M.UNIT_SKELETON.oneLine, '原子', '2.36 oneLine 提原子');

/* ===== 3 CONCEPT_MAP ===== */
eq(keysOf(M.CONCEPT_MAP), '对象,一结构与位置,二周期性变化,三粒子间相互作用,caveat', '3.1 键序列');
has(M.CONCEPT_MAP.对象, '整理与提升', '3.2 对象是整理与提升');
has(M.CONCEPT_MAP.一结构与位置, '钾', '3.3 第一条提钾');
has(M.CONCEPT_MAP.一结构与位置, '最外层电子数', '3.4 第一条提最外层电子数');
has(M.CONCEPT_MAP.二周期性变化, '量变引起质变', '3.5 第二条提量变引起质变');
has(M.CONCEPT_MAP.二周期性变化, '实质', '3.6 第二条提实质');
has(M.CONCEPT_MAP.三粒子间相互作用, '旧化学键', '3.7 第三条提旧化学键');
has(M.CONCEPT_MAP.三粒子间相互作用, '新化学键', '3.8 第三条提新化学键');
has(M.CONCEPT_MAP.caveat, 'OCR', '3.9 caveat 提 OCR');
has(M.CONCEPT_MAP.caveat, '页眉', '3.10 caveat 提页眉');

/* ===== 4 SECTION1_KNOW ===== */
eq(keysOf(M.SECTION1_KNOW), '课题,items,caveat', '4.1 键序列');
eq(M.SECTION1_KNOW.课题, '第一节 原子结构与元素周期表', '4.2 课题名');
num(M.SECTION1_KNOW.items.length, 7, '4.3 七条要点');
for (const it of M.SECTION1_KNOW.items) {
  eq(keysOf(it), '要点,出处', '4.4 每条两字段');
  str(it.要点, '4.5 要点非空');
  short(it.出处, 2, '4.6 出处非空');
}
const k1 = M.SECTION1_KNOW.items.map((x) => x.要点).join('');
has(k1, '质量数', '4.7 覆盖质量数');
has(k1, '2n', '4.8 覆盖 2n²');
has(k1, '电子云', '4.9 覆盖电子云');
has(k1, '第Ⅷ族', '4.10 覆盖第Ⅷ族');
has(k1, '同位素', '4.11 覆盖同位素');
has(k1, '碱金属', '4.12 覆盖碱金属');
has(k1, '卤素', '4.13 覆盖卤素');
has(M.SECTION1_KNOW.caveat, '归纳', '4.14 caveat 声明归纳');
has(M.SECTION1_KNOW.caveat, '练习与应用', '4.15 caveat 提练习与应用缺失');

/* ===== 5 ATOM_STRUCT ===== */
eq(keysOf(M.ATOM_STRUCT), '对象,构成,质量数,质量数公式,相对质量,表示法,注,caveat', '5.1 键序列');
eq(M.ATOM_STRUCT.对象, '原子的构成与质量数', '5.2 对象');
has(M.ATOM_STRUCT.构成, '质子', '5.3 构成提质子');
has(M.ATOM_STRUCT.构成, '中子', '5.4 构成提中子');
has(M.ATOM_STRUCT.构成, '电子', '5.5 构成提电子');
has(M.ATOM_STRUCT.质量数, '质量数', '5.6 质量数字段');
has(M.ATOM_STRUCT.质量数公式, '质子数', '5.7 公式提质子数');
has(M.ATOM_STRUCT.质量数公式, '中子数', '5.8 公式提中子数');
has(M.ATOM_STRUCT.质量数公式, 'A', '5.9 公式提 A');
has(M.ATOM_STRUCT.质量数公式, 'Z', '5.10 公式提 Z');
has(M.ATOM_STRUCT.质量数公式, 'N', '5.11 公式提 N');
has(M.ATOM_STRUCT.相对质量, '12C', '5.12 相对质量提 12C');
has(M.ATOM_STRUCT.相对质量, '1/12', '5.13 相对质量提 1/12');
short(M.ATOM_STRUCT.表示法, 4, '5.14 表示法非空');
short(M.ATOM_STRUCT.注, 4, '5.15 注非空');
has(M.ATOM_STRUCT.caveat, 'OCR', '5.16 caveat 提 OCR');

/* ===== 6 ELECTRON_SHELL ===== */
eq(keysOf(M.ELECTRON_SHELL), '对象,电子层,能量,排布顺序,容纳规律,稳定结构,依据,思考与讨论,caveat', '6.1 键序列');
has(M.ELECTRON_SHELL.电子层, 'K', '6.2 电子层提 K');
has(M.ELECTRON_SHELL.电子层, 'L', '6.3 电子层提 L');
has(M.ELECTRON_SHELL.电子层, 'M', '6.4 电子层提 M');
has(M.ELECTRON_SHELL.电子层, 'N', '6.5 电子层提 N');
has(M.ELECTRON_SHELL.能量, '能量', '6.6 能量字段');
has(M.ELECTRON_SHELL.排布顺序, '从内层排起', '6.7 排布顺序');
has(M.ELECTRON_SHELL.容纳规律, '2n', '6.8 容纳规律提 2n²');
has(M.ELECTRON_SHELL.容纳规律, '8', '6.9 容纳规律提 8');
has(M.ELECTRON_SHELL.稳定结构, '8 个电子', '6.10 稳定结构提 8 电子');
has(M.ELECTRON_SHELL.稳定结构, 'K 层', '6.11 稳定结构提 K 层');
has(M.ELECTRON_SHELL.依据, '原子光谱', '6.12 依据提原子光谱');
has(M.ELECTRON_SHELL.思考与讨论, '稀有气体', '6.13 思考与讨论提稀有气体');

/* ===== 7 ATOM_MODEL_HISTORY ===== */
eq(keysOf(M.ATOM_MODEL_HISTORY), '对象,总述,道尔顿模型,汤姆孙模型,卢瑟福模型,玻尔模型,电子云模型,现状,caveat', '7.1 键序列');
has(M.ATOM_MODEL_HISTORY.总述, '模型', '7.2 总述提模型');
has(M.ATOM_MODEL_HISTORY.道尔顿模型, '1803', '7.3 道尔顿 1803');
has(M.ATOM_MODEL_HISTORY.汤姆孙模型, '1904', '7.4 汤姆孙 1904');
has(M.ATOM_MODEL_HISTORY.卢瑟福模型, '1911', '7.5 卢瑟福 1911');
has(M.ATOM_MODEL_HISTORY.玻尔模型, '1913', '7.6 玻尔 1913');
has(M.ATOM_MODEL_HISTORY.电子云模型, '1926', '7.7 电子云 1926');
has(M.ATOM_MODEL_HISTORY.电子云模型, '1935', '7.8 电子云 1935');
has(M.ATOM_MODEL_HISTORY.现状, '不断深化', '7.9 现状提不断深化');
has(M.ATOM_MODEL_HISTORY.道尔顿模型, '原子', '7.10 道尔顿模型提原子');

/* ===== 8 PERIODIC_TABLE ===== */
eq(keysOf(M.PERIODIC_TABLE), '对象,历史,排序依据,原子序数,排布方式,周期与族,周期,族,零族,特别名称,方格信息,思考与讨论,注,caveat', '8.1 键序列');
has(M.PERIODIC_TABLE.原子序数, '核电荷数', '8.2 原子序数提核电荷数');
has(M.PERIODIC_TABLE.原子序数, '核外电子数', '8.3 原子序数提核外电子数');
has(M.PERIODIC_TABLE.周期与族, '7 个横行', '8.4 提 7 个横行');
has(M.PERIODIC_TABLE.周期与族, '18 个纵列', '8.5 提 18 个纵列');
has(M.PERIODIC_TABLE.周期与族, '第Ⅷ族', '8.6 提第Ⅷ族');
has(M.PERIODIC_TABLE.周期, '两种元素', '8.7 周期提两种元素');
has(M.PERIODIC_TABLE.周期, '8 种元素', '8.8 周期提 8 种元素');
has(M.PERIODIC_TABLE.周期, '短周期', '8.9 周期提短周期');
has(M.PERIODIC_TABLE.族, '主族元素', '8.10 族提主族元素');
has(M.PERIODIC_TABLE.零族, '稀有气体', '8.11 零族提稀有气体');
has(M.PERIODIC_TABLE.注, '1989', '8.12 注提 1989');
has(M.PERIODIC_TABLE.注, 'IUPAC', '8.13 注提 IUPAC');
has(M.PERIODIC_TABLE.caveat, 'OCR', '8.14 caveat 提 OCR');

/* ===== 9 NUCLIDE ===== */
eq(keysOf(M.NUCLIDE), '对象,元素,核素,同位素,同位含义,氢的核素,其他核素,相对原子质量,放射性,用途,caveat', '9.1 键序列');
has(M.NUCLIDE.核素, '核素', '9.2 核素字段');
has(M.NUCLIDE.同位素, '同位素', '9.3 同位素字段');
has(M.NUCLIDE.同位含义, '位置', '9.4 同位含义提位置');
has(M.NUCLIDE.氢的核素, '氕', '9.5 提氕');
has(M.NUCLIDE.氢的核素, '氘', '9.6 提氘');
has(M.NUCLIDE.氢的核素, '氚', '9.7 提氚');
has(M.NUCLIDE.其他核素, 'O', '9.8 其他核素提 O');
has(M.NUCLIDE.其他核素, 'C', '9.9 其他核素提 C');
has(M.NUCLIDE.其他核素, 'U', '9.10 其他核素提 U');
has(M.NUCLIDE.相对原子质量, '相对原子质量', '9.11 相对原子质量字段');
has(M.NUCLIDE.放射性, '放射性', '9.12 放射性字段');
has(M.NUCLIDE.用途, '文物', '9.13 用途提文物断代');
has(M.NUCLIDE.用途, '氢弹', '9.14 用途提氢弹');
has(M.NUCLIDE.用途, '探伤', '9.15 用途提探伤');
has(M.NUCLIDE.caveat, 'OCR', '9.16 caveat 提 OCR');

/* ===== 10 TABLE_HISTORY ===== */
eq(keysOf(M.TABLE_HISTORY), '对象,拉瓦锡,德贝赖纳,迈尔,门捷列夫,维尔纳,莫塞莱,caveat', '10.1 键序列');
has(M.TABLE_HISTORY.拉瓦锡, '1789', '10.2 拉瓦锡 1789');
has(M.TABLE_HISTORY.德贝赖纳, '1829', '10.3 德贝赖纳 1829');
has(M.TABLE_HISTORY.德贝赖纳, '三素组', '10.4 提三素组');
has(M.TABLE_HISTORY.迈尔, '1864', '10.5 迈尔 1864');
has(M.TABLE_HISTORY.门捷列夫, '1869', '10.6 门捷列夫 1869');
has(M.TABLE_HISTORY.门捷列夫, '63', '10.7 提 63 种元素');
has(M.TABLE_HISTORY.维尔纳, '1905', '10.8 维尔纳 1905');
has(M.TABLE_HISTORY.莫塞莱, '1913', '10.9 莫塞莱 1913');
has(M.TABLE_HISTORY.caveat, 'OCR', '10.10 caveat 提 OCR');

/* ===== 11 ARCHAEOLOGY ===== */
eq(keysOf(M.ARCHAEOLOGY), '对象,工作性质,工作内容,碳十四断代,食物结构,前景,caveat', '11.1 键序列');
has(M.ARCHAEOLOGY.碳十四断代, '1946', '11.2 提 1946');
has(M.ARCHAEOLOGY.碳十四断代, '利比', '11.3 提利比');
has(M.ARCHAEOLOGY.碳十四断代, '诺贝尔', '11.4 提诺贝尔奖');
has(M.ARCHAEOLOGY.食物结构, '¹³₆C', '11.5 食物结构提 13C');
has(M.ARCHAEOLOGY.食物结构, '¹⁵₇N', '11.6 食物结构提 15N');
has(M.ARCHAEOLOGY.前景, '前景', '11.7 前景字段');

/* ===== 12 STRUCT_PROPERTY ===== */
eq(keysOf(M.STRUCT_PROPERTY), '对象,总判断,同族研究,预测,金属性判据,非金属性判据,caveat', '12.1 键序列');
has(M.STRUCT_PROPERTY.总判断, '少于 4 个', '12.2 总判断提少于 4 个');
has(M.STRUCT_PROPERTY.总判断, '多于 4 个', '12.3 总判断提多于 4 个');
has(M.STRUCT_PROPERTY.总判断, '原子结构决定元素的性质', '12.4 总判断提结构决定性质');
has(M.STRUCT_PROPERTY.金属性判据, '置换出氢', '12.5 金属性判据提置换出氢');
has(M.STRUCT_PROPERTY.金属性判据, '碱性强弱', '12.6 金属性判据提碱性强弱');
has(M.STRUCT_PROPERTY.非金属性判据, '酸性强弱', '12.7 非金属性判据提酸性强弱');
has(M.STRUCT_PROPERTY.非金属性判据, '气态氢化物', '12.8 非金属性判据提气态氢化物');
has(M.STRUCT_PROPERTY.同族研究, '同族', '12.9 同族研究字段');

/* ===== 13 ALKALI_METAL ===== */
eq(keysOf(M.ALKALI_METAL), '对象,通性,原子结构,原子半径,思考与讨论,实验,相似性,递变性,物理性质,注,caveat', '13.1 键序列');
has(M.ALKALI_METAL.原子半径, '0.152', '13.2 提 Li 0.152');
has(M.ALKALI_METAL.原子半径, '0.265', '13.3 提 Cs 0.265');
has(M.ALKALI_METAL.相似性, '+1', '13.4 相似性提 +1 价');
has(M.ALKALI_METAL.递变性, '铯', '13.5 递变性提铯');
has(M.ALKALI_METAL.递变性, '爆炸', '13.6 递变性提爆炸');
has(M.ALKALI_METAL.物理性质, '180.5', '13.7 物理性质提 180.5');
has(M.ALKALI_METAL.物理性质, '28.40', '13.8 物理性质提 28.40');
has(M.ALKALI_METAL.实验, '坩埚', '13.9 实验提坩埚');
has(M.ALKALI_METAL.caveat, 'OCR', '13.10 caveat 提 OCR');

/* ===== 14 HALOGEN ===== */
eq(keysOf(M.HALOGEN), '对象,通性,原子结构,物理性质,与氢气,置换,思考与讨论,递变结论,caveat', '14.1 键序列');
has(M.HALOGEN.物理性质, '淡黄绿色', '14.2 提淡黄绿色');
has(M.HALOGEN.物理性质, '深红棕色', '14.3 提深红棕色');
has(M.HALOGEN.物理性质, '紫黑色', '14.4 提紫黑色');
has(M.HALOGEN.与氢气, '暗处', '14.5 与氢气提暗处');
has(M.HALOGEN.与氢气, '不稳定', '14.6 与氢气提不稳定');
has(M.HALOGEN.置换, '2NaBr', '14.7 置换提 2NaBr');
has(M.HALOGEN.递变结论, '减弱', '14.8 递变结论提减弱');
has(M.HALOGEN.caveat, 'OCR', '14.9 caveat 提 OCR');

/* ===== 15 SECTION2_KNOW ===== */
eq(keysOf(M.SECTION2_KNOW), '课题,items,caveat', '15.1 键序列');
eq(M.SECTION2_KNOW.课题, '第二节 元素周期律', '15.2 课题名');
num(M.SECTION2_KNOW.items.length, 7, '15.3 七条要点');
for (const it of M.SECTION2_KNOW.items) {
  eq(keysOf(it), '要点,出处', '15.4 每条两字段');
  str(it.要点, '15.5 要点非空');
  short(it.出处, 2, '15.6 出处非空');
}
const k2 = M.SECTION2_KNOW.items.map((x) => x.要点).join('');
has(k2, '表 4-5', '15.7 覆盖表 4-5');
has(k2, '第三周期', '15.8 覆盖第三周期');
has(k2, '周期律', '15.9 覆盖周期律');
has(k2, '半导体', '15.10 覆盖半导体');
has(k2, '化合价', '15.11 覆盖化合价');
has(k2, '互推', '15.12 覆盖互推');
has(M.SECTION2_KNOW.caveat, '归纳', '15.13 caveat 声明归纳');

/* ===== 16 PERIODIC_LAW ===== */
eq(keysOf(M.PERIODIC_LAW), '对象,引出,表45,半径变化,化合价变化,电子排布变化,结论,定义,实质,caveat', '16.1 键序列');
eq(M.PERIODIC_LAW.对象, '元素周期律', '16.2 对象');
has(M.PERIODIC_LAW.引出, '同主族', '16.3 引出提同主族');
has(M.PERIODIC_LAW.引出, '同周期', '16.4 引出提同周期');
has(M.PERIODIC_LAW.表45, '0.152', '16.5 表45 提 0.152');
has(M.PERIODIC_LAW.表45, '0.099', '16.6 表45 提 0.099');
has(M.PERIODIC_LAW.表45, '+7', '16.7 表45 提 +7');
has(M.PERIODIC_LAW.半径变化, '0.071', '16.8 半径变化提 0.071');
has(M.PERIODIC_LAW.半径变化, '逐渐减小', '16.9 半径变化提逐渐减小');
has(M.PERIODIC_LAW.化合价变化, '+1', '16.10 化合价变化提 +1');
has(M.PERIODIC_LAW.电子排布变化, '最外层电子数', '16.11 电子排布变化提最外层电子数');
has(M.PERIODIC_LAW.结论, '周期性', '16.12 结论提周期性');
has(M.PERIODIC_LAW.定义, '原子序数', '16.13 定义提原子序数');
has(M.PERIODIC_LAW.定义, '元素周期律', '16.14 定义提元素周期律');
has(M.PERIODIC_LAW.实质, '核外电子排布', '16.15 实质提核外电子排布');
has(M.PERIODIC_LAW.caveat, 'OCR', '16.16 caveat 提 OCR');
has(M.PERIODIC_LAW.caveat, '稀有气体', '16.17 caveat 提稀有气体');

/* ===== 17 PERIOD3_TREND ===== */
eq(keysOf(M.PERIOD3_TREND), '对象,问题讨论,实验镁与水,实验氢氧化物,氢氧化物结论,含氧酸结论,同周期递变,推广,caveat', '17.1 键序列');
has(M.PERIOD3_TREND.实验镁与水, '砂纸', '17.2 实验提砂纸');
has(M.PERIOD3_TREND.实验镁与水, '酚酞', '17.3 实验提酚酞');
has(M.PERIOD3_TREND.实验镁与水, '2 mL', '17.4 实验提 2 mL');
has(M.PERIOD3_TREND.实验氢氧化物, 'AlCl3', '17.5 提 AlCl3');
has(M.PERIOD3_TREND.实验氢氧化物, 'NaOH', '17.6 提 NaOH');
has(M.PERIOD3_TREND.实验氢氧化物, '氨水', '17.7 提氨水');
has(M.PERIOD3_TREND.氢氧化物结论, '两性', '17.8 氢氧化物结论提两性');
has(M.PERIOD3_TREND.氢氧化物结论, '中强碱', '17.9 氢氧化物结论提中强碱');
has(M.PERIOD3_TREND.含氧酸结论, 'HClO4', '17.10 含氧酸结论提 HClO4');
has(M.PERIOD3_TREND.含氧酸结论, 'H2SiO3', '17.11 含氧酸结论提 H2SiO3');
has(M.PERIOD3_TREND.同周期递变, '核电荷数', '17.12 同周期递变提核电荷数');
has(M.PERIOD3_TREND.同周期递变, '逐渐减弱', '17.13 同周期递变提逐渐减弱');
has(M.PERIOD3_TREND.推广, '类似的结论', '17.14 推广提类似结论');
has(M.PERIOD3_TREND.caveat, 'OCR', '17.15 caveat 提 OCR');

/* ===== 18 TABLE_APPLICATION ===== */
eq(keysOf(M.TABLE_APPLICATION), '对象,地位,分区,递变,化合价与位置,位置与性质,寻找新用途,注,caveat', '18.1 键序列');
has(M.TABLE_APPLICATION.地位, '重要工具', '18.2 地位提重要工具');
has(M.TABLE_APPLICATION.分区, '左下方', '18.3 分区提左下方');
has(M.TABLE_APPLICATION.分区, '右上方', '18.4 分区提右上方');
has(M.TABLE_APPLICATION.分区, '严格的界线', '18.5 分区提严格界线');
has(M.TABLE_APPLICATION.递变, '主族元素', '18.6 递变提主族元素');
has(M.TABLE_APPLICATION.化合价与位置, '族序数', '18.7 化合价提族序数');
has(M.TABLE_APPLICATION.化合价与位置, '8 电子稳定结构', '18.8 化合价提 8 电子');
has(M.TABLE_APPLICATION.位置与性质, '推测', '18.9 位置与性质提推测');
has(M.TABLE_APPLICATION.寻找新用途, '半导体', '18.10 寻找新用途提半导体');
has(M.TABLE_APPLICATION.寻找新用途, '锗', '18.11 寻找新用途提锗');
has(M.TABLE_APPLICATION.寻找新用途, '农药', '18.12 寻找新用途提农药');
has(M.TABLE_APPLICATION.注, '价电子', '18.13 注提价电子');
has(M.TABLE_APPLICATION.caveat, 'OCR', '18.14 caveat 提 OCR');

/* ===== 19 MENDELEEV_PREDICTION ===== */
eq(keysOf(M.MENDELEEV_PREDICTION), '对象,预言,锗的证实,数据对照,caveat', '19.1 键序列');
has(M.MENDELEEV_PREDICTION.预言, '11 种', '19.2 预言提 11 种');
has(M.MENDELEEV_PREDICTION.预言, '镓', '19.3 预言提镓');
has(M.MENDELEEV_PREDICTION.预言, '1875', '19.4 预言提 1875');
has(M.MENDELEEV_PREDICTION.锗的证实, '锗', '19.5 锗的证实提锗');
has(M.MENDELEEV_PREDICTION.数据对照, '72.6', '19.6 数据对照提 72.6');
has(M.MENDELEEV_PREDICTION.数据对照, '5.32', '19.7 数据对照提 5.32');
has(M.MENDELEEV_PREDICTION.caveat, 'OCR', '19.8 caveat 提 OCR');

/* ===== 20 SECTION3_KNOW ===== */
eq(keysOf(M.SECTION3_KNOW), '课题,items,caveat', '20.1 键序列');
eq(M.SECTION3_KNOW.课题, '第三节 化学键', '20.2 课题名');
num(M.SECTION3_KNOW.items.length, 6, '20.3 六条要点');
for (const it of M.SECTION3_KNOW.items) {
  eq(keysOf(it), '要点,出处', '20.4 每条两字段');
  str(it.要点, '20.5 要点非空');
}
const k3 = M.SECTION3_KNOW.items.map((x) => x.要点).join('');
has(k3, '离子键', '20.6 覆盖离子键');
has(k3, '共价键', '20.7 覆盖共价键');
has(k3, '极性键', '20.8 覆盖极性键');
has(k3, '化学反应的实质', '20.9 覆盖反应实质');
has(k3, '氢键', '20.10 覆盖氢键');
has(M.SECTION3_KNOW.caveat, '归纳', '20.11 caveat 声明归纳');

/* ===== 21 IONIC_BOND ===== */
eq(keysOf(M.IONIC_BOND), '对象,节首引出,形成过程,定义,离子化合物,电子式,caveat', '21.1 键序列');
eq(M.IONIC_BOND.对象, '离子键', '21.2 对象');
has(M.IONIC_BOND.节首引出, '1 亿种', '21.3 节首引出提 1 亿种');
has(M.IONIC_BOND.形成过程, '失去 1 个电子', '21.4 形成过程提失去电子');
has(M.IONIC_BOND.定义, '静电作用', '21.5 定义提静电作用');
has(M.IONIC_BOND.定义, '离子键', '21.6 定义提离子键');
has(M.IONIC_BOND.离子化合物, 'KCl', '21.7 离子化合物提 KCl');
has(M.IONIC_BOND.离子化合物, 'NaOH', '21.8 离子化合物提 NaOH');
has(M.IONIC_BOND.离子化合物, '活泼金属', '21.9 离子化合物提活泼金属');
has(M.IONIC_BOND.电子式, '最外层电子', '21.10 电子式提最外层电子');
has(M.IONIC_BOND.caveat, 'OCR', '21.11 caveat 提 OCR');

/* ===== 22 COVALENT_BOND ===== */
eq(keysOf(M.COVALENT_BOND), '对象,引出,形成过程,定义,共价化合物,分子结构,表46,非极性键,极性键,结构式,caveat', '22.1 键序列');
eq(M.COVALENT_BOND.对象, '共价键', '22.2 对象');
has(M.COVALENT_BOND.引出, '氢原子', '22.3 引出提氢原子');
has(M.COVALENT_BOND.形成过程, '共用电子对', '22.4 形成过程提共用电子对');
has(M.COVALENT_BOND.定义, '共价键', '22.5 定义提共价键');
has(M.COVALENT_BOND.共价化合物, 'H2O', '22.6 共价化合物提 H2O');
has(M.COVALENT_BOND.共价化合物, 'CO2', '22.7 共价化合物提 CO2');
has(M.COVALENT_BOND.分子结构, '直线形', '22.8 分子结构提直线形');
has(M.COVALENT_BOND.分子结构, '正四面体', '22.9 分子结构提正四面体');
has(M.COVALENT_BOND.表46, 'H2', '22.10 表46 提 H2');
has(M.COVALENT_BOND.表46, 'CH4', '22.11 表46 提 CH4');
has(M.COVALENT_BOND.非极性键, '不偏向', '22.12 非极性键提不偏向');
has(M.COVALENT_BOND.极性键, '偏向', '22.13 极性键提偏向');
has(M.COVALENT_BOND.极性键, '负电性', '22.14 极性键提负电性');
has(M.COVALENT_BOND.结构式, '短线', '22.15 结构式提短线');
has(M.COVALENT_BOND.caveat, 'OCR', '22.16 caveat 提 OCR');

/* ===== 23 CHEMICAL_BOND ===== */
eq(keysOf(M.CHEMICAL_BOND), '对象,定义,形成原因,反应实质,示例,caveat', '23.1 键序列');
eq(M.CHEMICAL_BOND.对象, '化学键', '23.2 对象');
has(M.CHEMICAL_BOND.定义, '强烈的相互作用', '23.3 定义提强烈相互作用');
has(M.CHEMICAL_BOND.形成原因, '价电子', '23.4 形成原因提价电子');
has(M.CHEMICAL_BOND.反应实质, '断裂', '23.5 反应实质提断裂');
has(M.CHEMICAL_BOND.反应实质, '形成', '23.6 反应实质提形成');
has(M.CHEMICAL_BOND.示例, 'HCl', '23.7 示例提 HCl');
has(M.CHEMICAL_BOND.caveat, 'OCR', '23.8 caveat 提 OCR');

/* ===== 24 INTERMOLECULAR ===== */
eq(keysOf(M.INTERMOLECULAR), '对象,范德华力,强弱,氢键,氢键与水,生命意义,熔沸点,caveat', '24.1 键序列');
has(M.INTERMOLECULAR.范德华力, '范德华', '24.2 提范德华');
has(M.INTERMOLECULAR.范德华力, '分子间作用力', '24.3 提分子间作用力');
has(M.INTERMOLECULAR.强弱, '弱得多', '24.4 强弱提弱得多');
has(M.INTERMOLECULAR.强弱, '熔点', '24.5 强弱提熔点');
has(M.INTERMOLECULAR.氢键, '比范德华力强', '24.6 氢键提比范德华力强');
has(M.INTERMOLECULAR.氢键与水, '冰', '24.7 氢键与水提冰');
has(M.INTERMOLECULAR.氢键与水, '密度', '24.8 氢键与水提密度');
has(M.INTERMOLECULAR.生命意义, 'DNA', '24.9 生命意义提 DNA');
has(M.INTERMOLECULAR.熔沸点, '氢键', '24.10 熔沸点提氢键');
has(M.INTERMOLECULAR.caveat, 'OCR', '24.11 caveat 提 OCR');

/* ===== 25 SECTION2_EXERCISES ===== */
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', '25.1 键序列');
num(M.SECTION2_EXERCISES.items.length, 8, '25.2 八题');
for (const e of M.SECTION2_EXERCISES.items) {
  num(e.no, e.no, `25.3 第 ${e.no} 题有编号`);
  str(e.stem, `25.4 第 ${e.no} 题题干`);
  short(e.answer, 2, `25.5 第 ${e.no} 题答案位`);
  ok(typeof e.note === 'string', `25.6 第 ${e.no} 题 note 是字符串`);
}
eq(M.SECTION2_EXERCISES.items.map((x) => x.no).join(','), '1,2,3,4,5,6,7,8', '25.7 题号连续');
has(M.SECTION2_EXERCISES.items[0].stem, '原子半径', '25.8 第 1 题提原子半径');
has(M.SECTION2_EXERCISES.items[1].stem, '1~20', '25.9 第 2 题提 1~20');
has(M.SECTION2_EXERCISES.items[2].stem, '半导体', '25.10 第 3 题提半导体');
num(M.SECTION2_EXERCISES.items[2].options.length, 4, '25.11 第 3 题四选项');
has(M.SECTION2_EXERCISES.items[5].stem, 'Og', '25.12 第 6 题提 Og');
has(M.SECTION2_EXERCISES.items[7].stem, '门捷列夫', '25.13 第 8 题提门捷列夫');
has(M.SECTION2_EXERCISES.items[7].stem, '5.94', '25.14 第 8 题提 5.94');
has(M.SECTION2_EXERCISES.caveat, '未配答案', '25.15 caveat 声明无答案');

/* ===== 26 SECTION3_EXERCISES ===== */
eq(keysOf(M.SECTION3_EXERCISES), '对象,items,caveat', '26.1 键序列');
num(M.SECTION3_EXERCISES.items.length, 9, '26.2 九题');
for (const e of M.SECTION3_EXERCISES.items) {
  num(e.no, e.no, `26.3 第 ${e.no} 题有编号`);
  str(e.stem, `26.4 第 ${e.no} 题题干`);
  short(e.answer, 2, `26.5 第 ${e.no} 题答案位`);
  ok(typeof e.note === 'string', `26.6 第 ${e.no} 题 note 是字符串`);
}
eq(M.SECTION3_EXERCISES.items.map((x) => x.no).join(','), '1,2,3,4,5,6,7,8,9', '26.7 题号连续');
has(M.SECTION3_EXERCISES.items[0].stem, '电子式', '26.8 第 1 题提电子式');
has(M.SECTION3_EXERCISES.items[1].stem, '非极性共价键', '26.9 第 2 题提非极性共价键');
has(M.SECTION3_EXERCISES.items[2].stem, '极性共价键', '26.10 第 3 题提极性共价键');
num(M.SECTION3_EXERCISES.items[3].options.length, 4, '26.11 第 4 题四选项');
has(M.SECTION3_EXERCISES.items[8].stem, 'NaF', '26.12 第 9 题提 NaF');
has(M.SECTION3_EXERCISES.caveat, '未配答案', '26.13 caveat 声明无答案');

/* ===== 27 REVIEW_EXERCISES ===== */
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', '27.1 键序列');
num(M.REVIEW_EXERCISES.items.length, 9, '27.2 九题');
for (const e of M.REVIEW_EXERCISES.items) {
  num(e.no, e.no, `27.3 第 ${e.no} 题有编号`);
  str(e.stem, `27.4 第 ${e.no} 题题干`);
  short(e.answer, 2, `27.5 第 ${e.no} 题答案位`);
  ok(typeof e.note === 'string', `27.6 第 ${e.no} 题 note 是字符串`);
}
eq(M.REVIEW_EXERCISES.items.map((x) => x.no).join(','), '1,2,3,4,5,6,7,8,9', '27.7 题号连续');
has(M.REVIEW_EXERCISES.items[0].stem, 'A~R', '27.8 第 1 题提 A~R');
num(M.REVIEW_EXERCISES.items[0].sub.length, 5, '27.9 第 1 题五小问');
has(M.REVIEW_EXERCISES.items[1].stem, 'O3', '27.10 第 2 题提 O3');
num(M.REVIEW_EXERCISES.items[1].options.length, 4, '27.11 第 2 题四选项');
has(M.REVIEW_EXERCISES.items[2].stem, 'Se', '27.12 第 3 题提 Se');
has(M.REVIEW_EXERCISES.items[3].options.join(''), 'HIO4', '27.13 第 4 题选项提 HIO4');
has(M.REVIEW_EXERCISES.items[4].stem, '焰色试验', '27.14 第 5 题提焰色试验');
has(M.REVIEW_EXERCISES.items[5].stem, '铯', '27.15 第 6 题提铯');
num(M.REVIEW_EXERCISES.items[5].sub.length, 6, '27.16 第 6 题六小问');
has(M.REVIEW_EXERCISES.items[6].stem, 'ⅥA', '27.17 第 7 题提ⅥA');
has(M.REVIEW_EXERCISES.items[7].stem, '119', '27.18 第 8 题提 119 号');
has(M.REVIEW_EXERCISES.items[8].stem, '牛奶', '27.19 第 9 题提牛奶');
has(M.REVIEW_EXERCISES.caveat, '未配答案', '27.20 caveat 声明无答案');

/* ===== 28 EXPERIMENT_ACTIVITY ===== */
eq(keysOf(M.EXPERIMENT_ACTIVITY), '对象,实验目的,实验用品,同主族步骤,同周期步骤,问题和讨论,caveat', '28.1 键序列');
has(M.EXPERIMENT_ACTIVITY.对象, '实验活动 3', '28.2 对象提实验活动 3');
arr(M.EXPERIMENT_ACTIVITY.实验目的, '28.3 实验目的是数组');
num(M.EXPERIMENT_ACTIVITY.实验目的.length, 2, '28.4 两条目的');
has(M.EXPERIMENT_ACTIVITY.实验用品, '点滴板', '28.5 用品提点滴板');
has(M.EXPERIMENT_ACTIVITY.实验用品, 'NaBr', '28.6 用品提 NaBr');
has(M.EXPERIMENT_ACTIVITY.同主族步骤, '3 滴', '28.7 同主族步骤提 3 滴');
has(M.EXPERIMENT_ACTIVITY.同主族步骤, '溴水', '28.8 同主族步骤提溴水');
has(M.EXPERIMENT_ACTIVITY.同周期步骤, '冷水', '28.9 同周期步骤提冷水');
has(M.EXPERIMENT_ACTIVITY.同周期步骤, 'AlCl3', '28.10 同周期步骤提 AlCl3');
num(M.EXPERIMENT_ACTIVITY.问题和讨论.length, 2, '28.11 两个问题');
has(M.EXPERIMENT_ACTIVITY.caveat, '孔穴', '28.12 caveat 提孔穴标注');

/* ===== 29 SAFETY_CARDS ===== */
eq(keysOf(M.SAFETY_CARDS), '对象,烫伤烧伤,玻璃划伤,酸碱灼伤,火情,废液处理,废渣处理,GHS标识,caveat', '29.1 键序列');
has(M.SAFETY_CARDS.烫伤烧伤, '冷水', '29.2 烫伤提冷水');
has(M.SAFETY_CARDS.玻璃划伤, '创可贴', '29.3 划伤提创可贴');
has(M.SAFETY_CARDS.酸碱灼伤, 'NaHCO3', '29.4 灼伤提 NaHCO3');
has(M.SAFETY_CARDS.酸碱灼伤, '硼酸', '29.5 灼伤提硼酸');
has(M.SAFETY_CARDS.火情, '电源', '29.6 火情提电源');
has(M.SAFETY_CARDS.火情, '灭火毯', '29.7 火情提灭火毯');
has(M.SAFETY_CARDS.废液处理, '沉淀法', '29.8 废液提沉淀法');
has(M.SAFETY_CARDS.废液处理, '萃取', '29.9 废液提萃取');
has(M.SAFETY_CARDS.废渣处理, 'KMnO4', '29.10 废渣提 KMnO4');
has(M.SAFETY_CARDS.废渣处理, '原试剂瓶', '29.11 废渣提原试剂瓶');
has(M.SAFETY_CARDS.GHS标识, 'GHS', '29.12 GHS 提 GHS');
has(M.SAFETY_CARDS.GHS标识, 'GB 13690', '29.13 GHS 提 GB 13690');
has(M.SAFETY_CARDS.caveat, 'OCR', '29.14 caveat 提 OCR');

/* ===== 30 RESEARCH_PRACTICE ===== */
eq(keysOf(M.RESEARCH_PRACTICE), '对象,研究目的,调查与整理,设计与制作,结果与讨论,caveat', '30.1 键序列');
has(M.RESEARCH_PRACTICE.对象, '认识元素周期表', '30.2 对象提认识元素周期表');
has(M.RESEARCH_PRACTICE.研究目的, '一百多年', '30.3 研究目的提一百多年');
has(M.RESEARCH_PRACTICE.调查与整理, '科学史话', '30.4 调查与整理提科学史话');
has(M.RESEARCH_PRACTICE.设计与制作, '设计', '30.5 设计与制作提设计');
num(M.RESEARCH_PRACTICE.结果与讨论.length, 2, '30.6 两条结果与讨论');
has(M.RESEARCH_PRACTICE.caveat, 'OCR', '30.7 caveat 提 OCR');

/* ===== 31 七函数返回结构与字段 ===== */
eq(keysOf(M.atomOf('质量数')), '对象,是什么,判据,注意', '31.1 atomOf 四字段');
eq(keysOf(M.tableOf('周期表')), '对象,位置,性质,注意', '31.2 tableOf 四字段');
eq(keysOf(M.nuclideOf('核素')), '对象,核素,同位素,注意', '31.3 nuclideOf 四字段');
eq(keysOf(M.lawOf('元素周期律')), '对象,递变,判据,注意', '31.4 lawOf 四字段');
eq(keysOf(M.bondOf('离子键')), '对象,是什么,判据,注意', '31.5 bondOf 四字段');
eq(keysOf(M.layerOf('原子层')), '层,核心问题,判据,边界', '31.6 layerOf 四字段');
eq(keysOf(M.atomOf('香蕉')), '对象,是什么,判据,注意,说明', '31.7 atomOf 未命中五键');
eq(keysOf(M.tableOf('香蕉')), '对象,位置,性质,注意,说明', '31.8 tableOf 未命中五键');
eq(keysOf(M.nuclideOf('香蕉')), '对象,核素,同位素,注意,说明', '31.9 nuclideOf 未命中五键');
eq(keysOf(M.lawOf('香蕉')), '对象,递变,判据,注意,说明', '31.10 lawOf 未命中五键');
eq(keysOf(M.bondOf('香蕉')), '对象,是什么,判据,注意,说明', '31.11 bondOf 未命中五键');
eq(keysOf(M.layerOf('香蕉')), '层,核心问题,判据,边界,说明', '31.12 layerOf 未命中五键');
ok(M.atomOf('香蕉')['对象'] === null, '31.13 未命中对象为 null');
ok(M.layerOf('香蕉')['层'] === null, '31.14 未命中层为 null');
ok(!keysOf(M.atomOf('质量数')).includes('说明'), '31.15 命中时无说明键');
ok(!keysOf(M.layerOf('成键层')).includes('说明'), '31.16 layerOf 命中无说明键');

/* ===== 32 七函数三态 ===== */
for (const e of ['', null, undefined, '   ', '\t\n']) {
  eq(M.atomOf(e), null, '32.1 atomOf 空输入');
  eq(M.tableOf(e), null, '32.2 tableOf 空输入');
  eq(M.nuclideOf(e), null, '32.3 nuclideOf 空输入');
  eq(M.lawOf(e), null, '32.4 lawOf 空输入');
  eq(M.bondOf(e), null, '32.5 bondOf 空输入');
  eq(M.layerOf(e), null, '32.6 layerOf 空输入');
  eq(M.trapOf(e), null, '32.7 trapOf 空输入');
}
ok(M.atomOf('质量数') !== null, '32.8 atomOf 命中非空');
ok(M.tableOf('周期表') !== null, '32.9 tableOf 命中非空');
ok(M.nuclideOf('核素') !== null, '32.10 nuclideOf 命中非空');
ok(M.lawOf('元素周期律') !== null, '32.11 lawOf 命中非空');
ok(M.bondOf('离子键') !== null, '32.12 bondOf 命中非空');
ok(M.layerOf('原子层') !== null, '32.13 layerOf 命中非空');
ok(M.atomOf('香蕉') !== null, '32.14 atomOf 未命中仍返回对象');
ok(M.tableOf('香蕉') !== null, '32.15 tableOf 未命中仍返回对象');
ok(M.layerOf('香蕉') !== null, '32.16 layerOf 未命中仍返回对象');
ok(typeof M.atomOf('香蕉')['说明'] === 'string', '32.17 未命中说明是字符串');
ok(M.atomOf('香蕉')['说明'].length > 10, '32.18 未命中说明足够长');
eq(M.atomOf(' 质量 数 ')['对象'], M.atomOf('质量数')['对象'], '32.19 去空白后等价');
eq(M.trapOf(' 质量数等于质子数与中子数之和。 ').q, '质量数等于质子数与中子数之和。', '32.20 trapOf 去空白');

/* ===== 33 atomOf 命中矩阵 ===== */
const AM = [
  ['质量数', '质量数'],
  ['相对原子质量', '相对原子质量'],
  ['核素', '核素与同位素'],
  ['同位素', '核素与同位素'],
  ['电子层', '核外电子排布'],
  ['核外电子排布', '核外电子排布'],
  ['原子结构模型', '原子结构模型的演变'],
  ['道尔顿', '原子结构模型的演变'],
  ['质子', '质子数'],
  ['中子', '中子数'],
  ['原子结构', '原子结构'],
  ['电子云', '原子结构模型的演变'],
  ['氕', '核素与同位素'],
];
for (const [q, want] of AM) eq(M.atomOf(q)['对象'], want, `33 atomOf「${q}」`);

/* ===== 34 tableOf 命中矩阵 ===== */
const TM = [
  ['周期表', '元素周期表'],
  ['周期', '周期'],
  ['第三周期', '周期'],
  ['周期表中的位置', '位置与性质'],
  ['第Ⅷ族', '族'],
  ['零族', '族'],
  ['原子序数', '原子序数'],
  ['元素周期表的发展', '元素周期表的发展'],
  ['半导体', '周期表的金属与非金属分区'],
  ['分界线', '周期表的金属与非金属分区'],
  ['农药', '周期表对寻找新用途的指导'],
  ['化合价', '化合价与位置的关系'],
  ['碱金属', '周期表中金属性与非金属性的递变'],
  ['卤素', '周期表中金属性与非金属性的递变'],
];
for (const [q, want] of TM) eq(M.tableOf(q)['对象'], want, `34 tableOf「${q}」`);

/* ===== 35 nuclideOf 命中矩阵 ===== */
const NM = [
  ['核素', '核素'],
  ['同位素', '同位素'],
  ['氕', '氢的核素'],
  ['碳14', '碳十四'],
  ['放射性', '放射性同位素'],
  ['相对原子质量', '相对原子质量'],
  ['铀', '铀的核素'],
  ['氢的核素', '氢的核素'],
];
for (const [q, want] of NM) eq(M.nuclideOf(q)['对象'], want, `35 nuclideOf「${q}」`);

/* ===== 36 lawOf 命中矩阵 ===== */
const LM = [
  ['元素周期律', '元素周期律'],
  ['同周期', '同周期递变'],
  ['同主族', '同主族递变'],
  ['原子半径', '原子半径的周期性变化'],
  ['化合价', '化合价的周期性变化'],
  ['金属性', '金属性与非金属性的递变'],
  ['非金属性', '金属性与非金属性的递变'],
  ['递变', '元素周期律'],
  ['周期律的实质', '周期律的实质'],
];
for (const [q, want] of LM) eq(M.lawOf(q)['对象'], want, `36 lawOf「${q}」`);

/* ===== 37 bondOf 命中矩阵 ===== */
const BM = [
  ['离子键', '离子键'],
  ['共价键', '共价键'],
  ['极性键', '极性共价键'],
  ['非极性键', '非极性共价键'],
  ['离子化合物', '离子键'],
  ['共价化合物', '共价键'],
  ['化学键', '化学键'],
  ['化学反应实质', '化学反应的实质'],
  ['电子式', '电子式'],
  ['结构式', '结构式'],
  ['氢键', '分子间作用力'],
  ['范德华力', '分子间作用力'],
  ['分子间作用力', '分子间作用力'],
];
for (const [q, want] of BM) eq(M.bondOf(q)['对象'], want, `37 bondOf「${q}」`);

/* ===== 38 layerOf 命中矩阵 ===== */
const YM = [
  ['原子层', '原子层'],
  ['周期层', '周期层'],
  ['成键层', '成键层'],
  ['化学键', '成键层'],
  ['周期表', '周期层'],
  ['原子结构', '原子层'],
  ['同位素', '原子层'],
  ['金属性', '周期层'],
  ['氢键', '成键层'],
  ['质量数', '原子层'],
  ['原子半径', '周期层'],
];
for (const [q, want] of YM) eq(M.layerOf(q)['层'], want, `38 layerOf「${q}」`);

/* ===== 39 TRAPS 基本 ===== */
num(M.TRAPS.length, 300, '39.1 TRAPS 三百条');
num(M.TRAPS.filter((t) => t.ok).length, 205, '39.2 对题二百零五');
num(M.TRAPS.filter((t) => !t.ok).length, 95, '39.3 错题九十五');
num(M.TRAPS.filter((t) => t.a === '对').length, 205, '39.4 a 为对与 ok 一致');
num(M.TRAPS.filter((t) => t.a === '错').length, 95, '39.5 a 为错与 ok 一致');
num(M.TRAPS.filter((t) => t.a !== '对' && t.a !== '错').length, 0, '39.6 a 只有两值');
num(M.TRAPS.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, '39.7 字段集合固定');
num(M.TRAPS.filter((t) => typeof t.why !== 'string' || t.why.length < 6).length, 0, '39.8 why 均不少于六字');
num(M.TRAPS.filter((t) => t.q.includes("'") || t.q.includes('\\')).length, 0, '39.9 题干无引号反斜杠');
num(M.TRAPS.filter((t) => t.why.includes("'") || t.why.includes('\\')).length, 0, '39.10 why 无引号反斜杠');
const allQ = M.TRAPS.map((t) => NQ(t.q));
num(allQ.length - new Set(allQ).size, 0, '39.11 题干去空白后唯一');
num(M.TRAPS.filter((t) => NQ(t.q).length < 6).length, 0, '39.12 题干均不短');
num(M.TRAPS.filter((t) => NQ(t.why).length < 6).length, 0, '39.13 why 去空白后均不短');
num(M.TRAPS.filter((t) => typeof t.q !== 'string' || typeof t.why !== 'string').length, 0, '39.14 题干 why 均为字符串');

/* ===== 40 TRAPS 内容覆盖 ===== */
const TXT = M.TRAPS.map((t) => t.q + t.why).join('');
for (const w of ['质量数', '同位素', '电子层', '2n', '氕', '氘', '氚', '道尔顿', '汤姆孙', '卢瑟福', '玻尔', '电子云', '14C', '氢弹', '探伤', '第Ⅷ族', '短周期']) has(TXT, w, `40 原子层覆盖「${w}」`);
for (const w of ['原子序数', '原子半径', '化合价', '金属性', '非金属性', '碱金属', '卤素', '两性', '半导体', '锗', '农药', '催化剂', '分界线', '核电荷数']) has(TXT, w, `40 周期层覆盖「${w}」`);
for (const w of ['离子键', '共价键', '极性键', '非极性键', '离子化合物', '共价化合物', '电子式', '结构式', '氢键', '范德华', '断裂', '正四面体', '静电作用']) has(TXT, w, `40 成键层覆盖「${w}」`);
for (const w of ['稳定结构', '周期表', '核素', '稀有气体', '8 电子']) has(TXT, w, `40 通用覆盖「${w}」`);
num(M.TRAPS.filter((t) => t.ok && t.q.includes('叫做')).length > 5 ? 1 : 0, 1, '40 对题含定义式表述');
num(M.TRAPS.filter((t) => !t.ok && /都|一定|只/.test(t.q)).length > 3 ? 1 : 0, 1, '40 错题含绝对化表述');

/* ===== 41 trapOf 三级匹配 ===== */
eq(M.trapOf('质量数等于质子数与中子数之和。').a, '对', '41.1 精确命中');
eq(M.trapOf(' 质量数等于质子数与中子数之和。 ').a, '对', '41.2 首尾空白命中');
eq(M.trapOf('质量数 等于 质子数与中子数之和。').a, '对', '41.3 中间空白命中');
eq(M.trapOf('质量数等于质子数与中子数之和').a, '对', '41.4 缺句号命中');
ok(M.trapOf('质量数等于质子数与中子数之和。') === M.trapOf('质量数等于质子数与中子数之和'), '41.5 返回同一条目');
num(M.TRAPS.filter((t) => M.trapOf(t.q) !== t).length, 0, '41.6 三百条自命中');
num(M.TRAPS.filter((t) => M.trapOf(t.q).a !== t.a).length, 0, '41.7 自命中答案一致');
eq(M.trapOf(''), null, '41.8 空串返回 null');
eq(M.trapOf('   '), null, '41.9 纯空白返回 null');
eq(M.trapOf('今天天气不错啊哈哈哈哈哈'), null, '41.10 无关长句返回 null');
ok(M.trapOf('质量数') === null || M.trapOf('质量数').q.includes('质量数'), '41.11 短词命中相关条目');
ok(M.trapOf('质量数等于质子数与中子数之和。').ok === true, '41.12 ok 字段为布尔');
ok(M.trapOf('质量数等于质子数、中子数与电子数之和。').ok === false, '41.13 错题 ok 为 false');

/* ===== 42 常量对账 ===== */
const EXPORTS = Object.keys(M);
num(EXPORTS.length, 38, '42.1 三十八个导出');
for (const c of CONSTS) ok(EXPORTS.includes(c), `42.2 常量导出「${c}」`);
for (const f of FNS) ok(EXPORTS.includes(f), `42.3 函数导出「${f}」`);
ok(EXPORTS.includes('TRAPS'), '42.4 TRAPS 已导出');
num(CONSTS.length, 30, '42.5 常量清单三十项');
num(FNS.length, 7, '42.6 函数清单七项');
num(ARRAYS.length, 8, '42.7 数组清单八项');
for (const c of CONSTS) obj(M[c], `42.8 常量是对象「${c}」`);
for (const f of FNS) eq(typeof M[f], 'function', `42.9 函数可调用「${f}」`);
arr(M.TRAPS, '42.10 TRAPS 是非空数组');
ok(Array.isArray(M.UNIT_SKELETON.layers), '42.11 layers 是数组');
ok(Array.isArray(M.REVIEW_EXERCISES.items), '42.12 REVIEW items 是数组');
ok(Array.isArray(M.SECTION1_KNOW.items), '42.13 SECTION1 items 是数组');
ok(Array.isArray(M.SECTION2_KNOW.items), '42.14 SECTION2 items 是数组');
ok(Array.isArray(M.SECTION3_KNOW.items), '42.15 SECTION3 items 是数组');
ok(Array.isArray(M.SECTION2_EXERCISES.items), '42.16 SECTION2 习题是数组');
ok(Array.isArray(M.SECTION3_EXERCISES.items), '42.17 SECTION3 习题是数组');
ok(Array.isArray(M.UNIT_OPENING.课题), '42.18 UNIT_OPENING 课题是数组');
num(Object.keys(M.UNIT_OPENING).length, 6, '42.19 UNIT_OPENING 六键');

/* ===== 43 三层归属 ===== */
const LAYERS = M.UNIT_SKELETON.layers.map((x) => x.name);
eq(LAYERS.join(','), '原子层,周期层,成键层', '43.1 三层名逐字');
for (const L of M.UNIT_SKELETON.layers) {
  eq(M.layerOf(L.name)['层'], L.name, `43.2 layerOf 回环「${L.name}」`);
  eq(M.layerOf(L.name)['核心问题'], L.核心问题, `43.3 核心问题同源「${L.name}」`);
  eq(M.layerOf(L.name)['判据'], L.判据, `43.4 判据同源「${L.name}」`);
  eq(M.layerOf(L.name)['边界'], L.边界, `43.5 边界同源「${L.name}」`);
}
const atomWords = ['原子结构', '质子', '中子', '质量数', '核素', '同位素', '电子层', '电子排布', '最外层', '核电荷数', '相对原子质量', '模型'];
const periodWords = ['周期表', '周期律', '周期', '族', '金属性', '非金属性', '递变', '原子序数', '化合价', '原子半径', '分区', '分界线', '半导体', '碱金属', '卤素', '位置'];
const bondWords = ['化学键', '离子键', '共价键', '离子化合物', '共价化合物', '极性键', '非极性键', '电子式', '结构式', '分子间作用力', '氢键', '范德华'];
for (const w of atomWords) eq(M.layerOf(w)['层'], '原子层', `43.6 原子层归属「${w}」`);
for (const w of periodWords) eq(M.layerOf(w)['层'], '周期层', `43.7 周期层归属「${w}」`);
for (const w of bondWords) eq(M.layerOf(w)['层'], '成键层', `43.8 成键层归属「${w}」`);
eq(M.layerOf('香蕉香蕉香蕉')['层'], null, '43.9 无关词未命中');
ok(typeof M.layerOf('香蕉香蕉香蕉')['说明'] === 'string', '43.10 未命中给说明');

/* ===== 44 整体覆盖 ===== */
const ALLSTR = [];
const walk = (x) => {
  if (typeof x === 'string') ALLSTR.push(x);
  else if (Array.isArray(x)) x.forEach(walk);
  else if (x && typeof x === 'object') Object.values(x).forEach(walk);
};
for (const c of CONSTS) walk(M[c]);
walk(M.TRAPS);
ok(ALLSTR.length > 500, '44.1 字符串总量足够');
num(ALLSTR.filter((x) => x.includes('undefined')).length, 0, '44.2 无 undefined 残留');
num(ALLSTR.filter((x) => x.includes('NaN')).length, 0, '44.3 无 NaN 残留');
num(ALLSTR.filter((x) => x.includes('TODO')).length, 0, '44.4 无 TODO 残留');
num(ALLSTR.filter((x) => x.includes('待补')).length, 0, '44.5 无待补残留');
num(ALLSTR.filter((x) => x.includes('[object')).length, 0, '44.6 无对象字符串化');
num(ALLSTR.filter((x) => x.length > 0 && x.trim().length === 0).length, 0, '44.7 无纯空白字符串');
const CAVS = CONSTS.filter((c) => 'caveat' in M[c]);
num(CAVS.length, 30, '44.8 三十个常量均带 caveat');
for (const c of CAVS) str(M[c].caveat, `44.9 caveat 有效「${c}」`);
for (const c of CAVS) ok(M[c].caveat.length >= 10, `44.10 caveat 不敷衍「${c}」`);
eq(M.UNIT_OPENING.单元, '第四章 物质结构 元素周期律', '44.11 单元名');
eq(M.UNIT_OPENING.册, '高中化学 必修1', '44.12 册名');
eq(M.UNIT_SKELETON.单元, M.UNIT_OPENING.单元, '44.13 骨架单元与开篇一致');
ok(M.UNIT_OPENING.caveat.includes('首行') || M.UNIT_OPENING.caveat.includes('OCR'), '44.14 caveat 说明首行异常');
num(new Set(CONSTS.map((c) => M[c].对象 || M[c].课题 || M[c].单元)).size > 10 ? 1 : 0, 1, '44.15 对象名不重复');
for (const c of CONSTS) ok(M[c] !== null && typeof M[c] === 'object', `44.16 常量非空「${c}」`);
num(M.SECTION1_KNOW.items.length + M.SECTION2_KNOW.items.length + M.SECTION3_KNOW.items.length, 20, '44.17 三节知识清单共二十条');
num(M.REVIEW_EXERCISES.items.length + M.SECTION2_EXERCISES.items.length + M.SECTION3_EXERCISES.items.length, 26, '44.18 三处习题共二十六题');

/* ===== 45 跨章一致性 ===== */
for (const [n, U] of [['第一章', U1], ['第二章', U2], ['第三章', U3], ['第四章', M]]) {
  num(U.TRAPS.length, 300, `45.1 ${n} TRAPS 三百条`);
  num(U.TRAPS.filter((t) => t.ok).length, 205, `45.2 ${n} 对题二百零五`);
  num(U.TRAPS.filter((t) => !t.ok).length, 95, `45.3 ${n} 错题九十五`);
  num(U.UNIT_SKELETON.layers.length, 3, `45.4 ${n} 三层`);
  for (const L of U.UNIT_SKELETON.layers) eq(keysOf(L), 'name,核心问题,判据,边界', `45.5 ${n} 层四字段`);
  eq(typeof U.layerOf, 'function', `45.6 ${n} 有 layerOf`);
  eq(typeof U.trapOf, 'function', `45.7 ${n} 有 trapOf`);
}
const ALL_LAYER = [...U1.UNIT_SKELETON.layers, ...U2.UNIT_SKELETON.layers, ...U3.UNIT_SKELETON.layers, ...M.UNIT_SKELETON.layers].map((x) => x.name);
num(ALL_LAYER.length, 12, '45.8 四章共十二层');
num(new Set(ALL_LAYER).size, 11, '45.9 去重后十一种（计量层同名）');
num(ALL_LAYER.filter((x) => x === '计量层').length, 2, '45.10 计量层出现两次');
for (const n of ['分类层', '离子层', '氧化层', '钠层', '氯层', '计量层', '价态层', '材料层', '原子层', '周期层', '成键层']) {
  ok(ALL_LAYER.includes(n), `45.11 层名存在「${n}」`);
}
for (const L of M.UNIT_SKELETON.layers) {
  const dup = [...U1.UNIT_SKELETON.layers, ...U2.UNIT_SKELETON.layers, ...U3.UNIT_SKELETON.layers].filter((x) => x.name === L.name);
  num(dup.length, 0, `45.12 第四章层名不与其他章重名「${L.name}」`);
}

/* ===== 46 本章内部一致性 ===== */
eq(M.UNIT_SKELETON.layers.map((x) => x.name).join(','), LAYERS.join(','), '46.1 三层名两处同源');
num(M.SECTION1_KNOW.items.length, 7, '46.2 第一节知识清单七条');
num(M.SECTION2_KNOW.items.length, 7, '46.3 第二节知识清单七条');
num(M.SECTION3_KNOW.items.length, 6, '46.4 第三节知识清单六条');
num(M.REVIEW_EXERCISES.items.length, 9, '46.5 复习与提高九题');
num(M.SECTION2_EXERCISES.items.length, 8, '46.6 第二节练习八题');
num(M.SECTION3_EXERCISES.items.length, 9, '46.7 第三节练习九题');
has(M.CONCEPT_MAP['一结构与位置'], '原子', '46.8 概念图一对应原子层');
has(M.CONCEPT_MAP['二周期性变化'], '周期', '46.9 概念图二对应周期层');
has(M.CONCEPT_MAP['三粒子间相互作用'], '键', '46.10 概念图三对应成键层');
has(M.UNIT_SKELETON.oneLine, '原子', '46.11 一句话提原子');
has(M.UNIT_SKELETON.oneLine, '周期', '46.12 一句话提周期');
has(M.UNIT_SKELETON.oneLine, '相互作用', '46.13 一句话提相互作用');
eq(typeof M.UNIT_SKELETON.aInferred, 'string', '46.14 aInferred 是说明文本');
eq(typeof M.UNIT_SKELETON.aInferredFlag, 'boolean', '46.14b aInferredFlag 是布尔');
for (const L of M.UNIT_SKELETON.layers) {
  has(L.核心问题, '？', `46.15 核心问题是问句「${L.name}」`);
  has(L.边界, '不管', `46.16 边界用不管表述「${L.name}」`);
}
num(M.SECTION1_KNOW.items.filter((x) => x.出处.length >= 2).length, 7, '46.17 第一节出处均有效');
num(M.SECTION2_KNOW.items.filter((x) => x.出处.length >= 2).length, 7, '46.18 第二节出处均有效');
num(M.SECTION3_KNOW.items.filter((x) => x.出处.length >= 2).length, 6, '46.19 第三节出处均有效');
for (const e of M.REVIEW_EXERCISES.items) ok(e.answer.includes('教材未给答案') || e.answer.length >= 2, `46.20 第 ${e.no} 题答案位合规`);
for (const e of M.SECTION2_EXERCISES.items) ok(e.answer.includes('教材未给答案') || e.answer.length >= 2, `46.21 第二节第 ${e.no} 题答案位合规`);
for (const e of M.SECTION3_EXERCISES.items) ok(e.answer.includes('教材未给答案') || e.answer.length >= 2, `46.22 第三节第 ${e.no} 题答案位合规`);
eq(M.EXPERIMENT_ACTIVITY.实验目的.length, 2, '46.23 实验目的两条');
eq(M.RESEARCH_PRACTICE.结果与讨论.length, 2, '46.24 研究与实践两问');
eq(M.TRAPS.length, M.TRAPS.filter((t) => t.ok).length + M.TRAPS.filter((t) => !t.ok).length, '46.25 对错相加等于总数');

/* ===== 47 汇总 ===== */
const total = pass + fails.length;
console.log('必修1 第四章 物质结构 元素周期律 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
