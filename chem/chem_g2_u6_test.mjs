// 高中化学 必修2 第六章 化学反应与能量 —— 测试层
import * as M from './chem_g2_u6.mjs';
import * as U5 from './chem_g2_u5.mjs';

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

/* ===== 1 单元开篇 ===== */
eq(M.UNIT_OPENING.单元, '第六章 化学反应与能量', '1.1 单元名');
eq(M.UNIT_OPENING.册, '高中化学 必修2', '1.2 册名');
eq(keysOf(M.UNIT_OPENING), '单元,册,课题,主线,位置,caveat', '1.3 开篇六字段');
arr(M.UNIT_OPENING.课题, '1.4 课题是数组');
num(M.UNIT_OPENING.课题.length, 2, '1.5 本章只有两节');
has(M.UNIT_OPENING.课题[0], '化学反应与能量变化', '1.6 第一节名');
has(M.UNIT_OPENING.课题[1], '化学反应的速率与限度', '1.7 第二节名');
has(M.UNIT_OPENING.主线, '能量', '1.8 主线提能量');
has(M.UNIT_OPENING.主线, '速率', '1.9 主线提速率');
has(M.UNIT_OPENING.主线, '限度', '1.10 主线提限度');
has(M.UNIT_OPENING.位置, '必修2', '1.11 位置提必修2');
has(M.UNIT_OPENING.位置, '选择性必修', '1.12 位置指向选择性必修');
str(M.UNIT_OPENING.主线, '1.13 主线是长字符串');
short(M.UNIT_OPENING.caveat, 20, '1.14 caveat 非空');
has(M.UNIT_OPENING.caveat, 'OCR', '1.15 caveat 标注 OCR');

/* ===== 2 三层骨架 ===== */
eq(M.UNIT_SKELETON.单元, M.UNIT_OPENING.单元, '2.1 骨架单元名与开篇一致');
has(M.UNIT_SKELETON.oneLine, '能量', '2.2 一句话提能量');
has(M.UNIT_SKELETON.oneLine, '快慢', '2.3 一句话提快慢');
num(M.UNIT_SKELETON.layers.length, 3, '2.4 三层');
const L0 = M.UNIT_SKELETON.layers[0];
const L1 = M.UNIT_SKELETON.layers[1];
const L2 = M.UNIT_SKELETON.layers[2];
eq(L0.name, '能量层', '2.5 第一层名');
eq(L1.name, '速率层', '2.6 第二层名');
eq(L2.name, '平衡层', '2.7 第三层名');
for (const [i, L] of M.UNIT_SKELETON.layers.entries()) {
  eq(keysOf(L), 'name,核心问题,判据,边界', `2.8.${i} 层四字段`);
  short(L.核心问题, 20, `2.9.${i} 核心问题够长`);
  short(L.判据, 100, `2.10.${i} 判据够长`);
  short(L.边界, 20, `2.11.${i} 边界够长`);
}
has(L0.核心问题, '能量变化', '2.12 能量层核心问题');
has(L0.判据, '化学键', '2.13 能量层判据提化学键');
has(L0.判据, '原电池', '2.14 能量层判据提原电池');
has(L0.判据, '二次电池', '2.15 能量层判据提二次电池');
has(L0.判据, '燃料电池', '2.16 能量层判据提燃料电池');
has(L0.边界, '快慢', '2.17 能量层边界排除快慢');
has(L1.核心问题, '速率', '2.18 速率层核心问题');
has(L1.判据, '变量控制', '2.19 速率层判据提变量控制');
has(L1.判据, 'mol/(L·min)', '2.20 速率层判据提单位');
has(L1.边界, '程度', '2.21 速率层边界排除程度');
has(L2.核心问题, '限度', '2.22 平衡层核心问题');
has(L2.判据, '化学平衡', '2.23 平衡层判据提化学平衡');
has(L2.判据, '转化率', '2.24 平衡层判据提转化率');
has(L2.判据, '400~500', '2.25 平衡层判据提合成氨温度');
has(L2.边界, '能量', '2.26 平衡层边界排除能量');
eq(M.UNIT_SKELETON.aInferredFlag, true, '2.27 aInferredFlag 是 true');
eq(typeof M.UNIT_SKELETON.aInferred, 'string', '2.28 aInferred 是字符串');
has(M.UNIT_SKELETON.aInferred, '两节', '2.29 aInferred 说明教材只有两节');
has(M.UNIT_SKELETON.aInferred, '能量层', '2.30 aInferred 说明三层名');
short(M.UNIT_SKELETON.caveat, 20, '2.31 骨架 caveat 非空');
has(M.UNIT_SKELETON.caveat, '交叠', '2.32 骨架 caveat 说明交叠');
const LAYER_NAMES = M.UNIT_SKELETON.layers.map((x) => x.name);
num(new Set(LAYER_NAMES).size, 3, '2.33 三层名不重复');
ok(!LAYER_NAMES.some((x) => x.includes('层层')), '2.34 层名无重复字');
ok(!LAYER_NAMES.includes('限度层'), '2.35 不与九下第九单元限度层同名');

/* ===== 3 概念图 ===== */
eq(keysOf(M.CONCEPT_MAP), '对象,一能量变化,二反应速率,三反应限度,caveat', '3.1 概念图五字段');
has(M.CONCEPT_MAP.一能量变化, '放热', '3.2 能量线提放热');
has(M.CONCEPT_MAP.一能量变化, '原电池', '3.3 能量线提原电池');
has(M.CONCEPT_MAP.一能量变化, '燃料电池', '3.4 能量线提燃料电池');
has(M.CONCEPT_MAP.二反应速率, '浓度', '3.5 速率线提浓度');
has(M.CONCEPT_MAP.二反应速率, '催化剂', '3.6 速率线提催化剂');
has(M.CONCEPT_MAP.二反应速率, '变量控制', '3.7 速率线提变量控制');
has(M.CONCEPT_MAP.三反应限度, '可逆反应', '3.8 限度线提可逆反应');
has(M.CONCEPT_MAP.三反应限度, '化学平衡', '3.9 限度线提化学平衡');
has(M.CONCEPT_MAP.三反应限度, '转化率', '3.10 限度线提转化率');
short(M.CONCEPT_MAP.一能量变化, 30, '3.11 能量线够长');
short(M.CONCEPT_MAP.二反应速率, 30, '3.12 速率线够长');
short(M.CONCEPT_MAP.三反应限度, 30, '3.13 限度线够长');
has(M.CONCEPT_MAP.caveat, '整理与提升', '3.14 概念图 caveat 说明来源');

/* ===== 4 化学反应与热能 ===== */
eq(keysOf(M.THERMAL_ENERGY), '对象,总述,实验61,实验62,温度结论,caveat', '4.1 热能六字段');
has(M.THERMAL_ENERGY.总述, '化石燃料', '4.2 总述提化石燃料');
has(M.THERMAL_ENERGY.总述, '放热或吸热', '4.3 总述提放热吸热');
has(M.THERMAL_ENERGY.实验61, '2 mol/L', '4.4 实验61 提浓度');
has(M.THERMAL_ENERGY.实验61, '镁条', '4.5 实验61 提镁条');
has(M.THERMAL_ENERGY.实验61, '温度计', '4.6 实验61 提温度计');
has(M.THERMAL_ENERGY.实验62, 'Ba(OH)2', '4.7 实验62 提氢氧化钡');
has(M.THERMAL_ENERGY.实验62, 'NH4Cl', '4.8 实验62 提氯化铵');
has(M.THERMAL_ENERGY.实验62, '20 g', '4.9 实验62 提 20 g');
has(M.THERMAL_ENERGY.实验62, '10 g', '4.10 实验62 提 10 g');
has(M.THERMAL_ENERGY.实验62, '凝结成冰', '4.11 实验62 提凝结成冰');
has(M.THERMAL_ENERGY.温度结论, '热量的释放或吸收', '4.12 温度结论原句');
has(M.THERMAL_ENERGY.caveat, '热能热能', '4.13 caveat 记重复热能');
short(M.THERMAL_ENERGY.实验61, 40, '4.14 实验61 够长');

/* ===== 5 放热与吸热 ===== */
eq(keysOf(M.EXO_ENDO), '对象,放热定义,放热例子,吸热定义,吸热例子,caveat', '5.1 五字段');
has(M.EXO_ENDO.放热定义, '释放热量', '5.2 放热定义');
has(M.EXO_ENDO.吸热定义, '吸收热量', '5.3 吸热定义');
has(M.EXO_ENDO.放热例子, '镁条', '5.4 放热例子提镁条');
has(M.EXO_ENDO.放热例子, '铝片', '5.5 放热例子提铝片');
has(M.EXO_ENDO.放热例子, '甲烷', '5.6 放热例子提甲烷');
has(M.EXO_ENDO.放热例子, '氢气与氯气', '5.7 放热例子提氢气与氯气');
has(M.EXO_ENDO.吸热例子, '氢氧化钡', '5.8 吸热例子提氢氧化钡');
has(M.EXO_ENDO.吸热例子, '碳酸氢钠', '5.9 吸热例子提碳酸氢钠');
has(M.EXO_ENDO.吸热例子, '灼热的炭', '5.10 吸热例子提灼热的炭');
ok(!M.EXO_ENDO.放热例子.includes('氢氧化钡'), '5.11 放热例子不含氢氧化钡');
ok(!M.EXO_ENDO.吸热例子.includes('甲烷'), '5.12 吸热例子不含甲烷');

/* ===== 6 化学键与能量变化 ===== */
eq(keysOf(M.BOND_ENERGY), '对象,原理,H2与Cl2,断键,成键,结论,caveat', '6.1 七字段');
has(M.BOND_ENERGY.原理, '断裂', '6.2 原理提断裂');
has(M.BOND_ENERGY.原理, '吸收能量', '6.3 原理提吸收能量');
has(M.BOND_ENERGY.原理, '放出能量', '6.4 原理提放出能量');
has(M.BOND_ENERGY.H2与Cl2, '2HCl', '6.5 反应式提 2HCl');
has(M.BOND_ENERGY.断键, '436', '6.6 断键提 436');
has(M.BOND_ENERGY.断键, '243', '6.7 断键提 243');
has(M.BOND_ENERGY.断键, '679', '6.8 断键提合计 679');
has(M.BOND_ENERGY.成键, '862', '6.9 成键提 862');
num(436 + 243, 679, '6.10 436+243 等于 679');
ok(862 > 679, '6.11 862 大于 679 故放热');
has(M.BOND_ENERGY.结论, '主要原因', '6.12 结论提主要原因');
has(M.BOND_ENERGY.结论, '放热反应', '6.13 结论提放热反应');
has(M.BOND_ENERGY.caveat, '1 mol H 2', '6.14 caveat 记下标拆分');
short(M.BOND_ENERGY.断键, 40, '6.15 断键够长');
has(M.BOND_ENERGY.断键, '25 ℃', '6.16 断键提 25 ℃');
has(M.BOND_ENERGY.断键, '101 kPa', '6.17 断键提 101 kPa');

/* ===== 7 能量变化的判断依据 ===== */
eq(keysOf(M.ENERGY_JUDGE), '对象,判据一,判据二,图63,结论,caveat', '7.1 六字段');
has(M.ENERGY_JUDGE.判据一, '多于吸收的能量', '7.2 判据一提放能多于吸能');
has(M.ENERGY_JUDGE.判据二, '总能量', '7.3 判据二提总能量');
has(M.ENERGY_JUDGE.判据二, '储存', '7.4 判据二提储存');
has(M.ENERGY_JUDGE.图63, '高于', '7.5 图63 提高于');
has(M.ENERGY_JUDGE.图63, '低于', '7.6 图63 提低于');
has(M.ENERGY_JUDGE.结论, '等价', '7.7 结论说两条路径等价');
has(M.ENERGY_JUDGE.caveat, '图片', '7.8 caveat 记图片未保留');

/* ===== 8 用能史 ===== */
eq(keysOf(M.ENERGY_HISTORY), '对象,用能史,人均耗能,结论,caveat', '8.1 五字段');
has(M.ENERGY_HISTORY.用能史, '火的发现', '8.2 用能史提火的发现');
has(M.ENERGY_HISTORY.用能史, '树枝杂草', '8.3 用能史提树枝杂草');
has(M.ENERGY_HISTORY.用能史, '燃烧', '8.4 用能史提燃烧');
has(M.ENERGY_HISTORY.人均耗能, '图 6-4', '8.5 人均耗能提图号');
has(M.ENERGY_HISTORY.结论, '化石燃料', '8.6 结论提化石燃料');
has(M.ENERGY_HISTORY.caveat, '截断', '8.7 caveat 记数值截断');

/* ===== 9 化石燃料问题 ===== */
eq(keysOf(M.FOSSIL_ISSUES), '对象,问题一,问题二,结论,caveat', '9.1 五字段');
has(M.FOSSIL_ISSUES.问题一, '不可再生', '9.2 问题一提不可再生');
has(M.FOSSIL_ISSUES.问题一, '储量有限', '9.3 问题一提储量有限');
has(M.FOSSIL_ISSUES.问题二, 'SO2', '9.4 问题二提 SO2');
has(M.FOSSIL_ISSUES.问题二, 'NOx', '9.5 问题二提 NOx');
has(M.FOSSIL_ISSUES.问题二, '粉尘', '9.6 问题二提粉尘');
has(M.FOSSIL_ISSUES.结论, '新能源', '9.7 结论提新能源');
has(M.FOSSIL_ISSUES.caveat, '截断', '9.8 caveat 记跨页截断');

/* ===== 10 节能 ===== */
eq(keysOf(M.ENERGY_SAVING), '对象,含义,燃烧阶段,能量利用阶段,caveat', '10.1 五字段');
has(M.ENERGY_SAVING.含义, '充分有效', '10.2 含义提充分有效');
has(M.ENERGY_SAVING.含义, '不是简单', '10.3 含义说不是简单减少');
has(M.ENERGY_SAVING.燃烧阶段, '炉型', '10.4 燃烧阶段提炉型');
has(M.ENERGY_SAVING.燃烧阶段, '空气比', '10.5 燃烧阶段提空气比');
has(M.ENERGY_SAVING.燃烧阶段, '清理积灰', '10.6 燃烧阶段提清理积灰');
has(M.ENERGY_SAVING.能量利用阶段, '节能灯', '10.7 利用阶段提节能灯');
has(M.ENERGY_SAVING.能量利用阶段, '余热', '10.8 利用阶段提余热');

/* ===== 11 新能源 ===== */
eq(keysOf(M.NEW_ENERGY), '对象,特点,种类,caveat', '11.1 四字段');
has(M.NEW_ENERGY.特点, '资源丰富', '11.2 特点提资源丰富');
has(M.NEW_ENERGY.特点, '可以再生', '11.3 特点提可以再生');
has(M.NEW_ENERGY.特点, '无污染', '11.4 特点提无污染');
has(M.NEW_ENERGY.种类, '太阳能', '11.5 种类提太阳能');
has(M.NEW_ENERGY.种类, '风能', '11.6 种类提风能');
has(M.NEW_ENERGY.种类, '地热能', '11.7 种类提地热能');
has(M.NEW_ENERGY.种类, '海洋能', '11.8 种类提海洋能');
has(M.NEW_ENERGY.种类, '氢能', '11.9 种类提氢能');

/* ===== 12 表 6-1 ===== */
eq(keysOf(M.ENERGY_TABLE), '对象,表头,总量,构成数值,说明,caveat', '12.1 六字段');
has(M.ENERGY_TABLE.总量, '429 905', '12.2 总量 429 905');
has(M.ENERGY_TABLE.构成数值, '273 849', '12.3 分项 273 849');
has(M.ENERGY_TABLE.构成数值, '78 673', '12.4 分项 78 673');
has(M.ENERGY_TABLE.构成数值, '25 364', '12.5 分项 25 364');
has(M.ENERGY_TABLE.构成数值, '52 019', '12.6 分项 52 019');
num(273849 + 78673 + 25364 + 52019, 429905, '12.7 四分项之和等于总量');
has(M.ENERGY_TABLE.caveat, '分类名', '12.8 caveat 记分类名丢失');
has(M.ENERGY_TABLE.caveat, '不凭记忆', '12.9 caveat 声明不凭记忆补');
has(M.ENERGY_TABLE.表头, '标准煤', '12.10 表头提标准煤');

/* ===== 13 热能部分的思考与讨论 ===== */
eq(keysOf(M.THERMAL_DISCUSS), '对象,思考与讨论,信息搜索一,信息搜索二,caveat', '13.1 五字段');
has(M.THERMAL_DISCUSS.思考与讨论, '煤', '13.2 讨论提煤');
has(M.THERMAL_DISCUSS.思考与讨论, '空气污染', '13.3 讨论提空气污染');
has(M.THERMAL_DISCUSS.信息搜索一, '国家统计局', '13.4 搜索一提国家统计局');
has(M.THERMAL_DISCUSS.信息搜索二, '清洁低碳', '13.5 搜索二提清洁低碳');
has(M.THERMAL_DISCUSS.caveat, '三栏', '13.6 caveat 记三栏排版');

/* ===== 14 化学反应与电能 ===== */
eq(keysOf(M.ELECTRICITY), '对象,火力发电,关键,间接转化,直接转化的条件,电力构成,caveat', '14.1 电能七字段');
has(M.ELECTRICITY.火力发电, '蒸汽轮机', '14.2 火力发电提蒸汽轮机');
has(M.ELECTRICITY.火力发电, '氧化还原反应', '14.3 火力发电提氧化还原反应');
has(M.ELECTRICITY.火力发电, '间接转化为电能', '14.4 火力发电提间接转化');
has(M.ELECTRICITY.关键, '燃烧', '14.5 关键提燃烧');
has(M.ELECTRICITY.间接转化, '化学能 → 热能 → 机械能 → 电能', '14.6 间接转化给出能量路径');
has(M.ELECTRICITY.直接转化的条件, '电子转移', '14.7 直接转化条件提电子转移');
has(M.ELECTRICITY.直接转化的条件, '化学电池', '14.8 直接转化条件提化学电池');
has(M.ELECTRICITY.电力构成, '图片未保留', '14.9 电力构成记图片未保留');
has(M.ELECTRICITY.caveat, '无数值', '14.10 caveat 记无数值');

/* ===== 15 原电池 ===== */
eq(keysOf(M.PRIMARY_BATTERY), '对象,实验63,现象,原理,锌片反应,铜片反应,电子流向,定义,正负极,caveat', '15.1 原电池十字段');
has(M.PRIMARY_BATTERY.实验63, '锌片', '15.2 实验63 提锌片');
has(M.PRIMARY_BATTERY.实验63, '铜片', '15.3 实验63 提铜片');
has(M.PRIMARY_BATTERY.实验63, '稀硫酸', '15.4 实验63 提稀硫酸');
has(M.PRIMARY_BATTERY.实验63, '电流表', '15.5 实验63 提电流表');
has(M.PRIMARY_BATTERY.现象, '气泡', '15.6 现象提气泡');
has(M.PRIMARY_BATTERY.现象, '指针发生偏转', '15.7 现象提指针偏转');
has(M.PRIMARY_BATTERY.原理, '锌比铜活泼', '15.8 原理提活泼性差异');
has(M.PRIMARY_BATTERY.原理, '失去电子', '15.9 原理提失去电子');
has(M.PRIMARY_BATTERY.锌片反应, 'Zn - 2e-', '15.10 锌片电极反应式');
has(M.PRIMARY_BATTERY.锌片反应, '氧化反应', '15.11 锌片发生氧化');
has(M.PRIMARY_BATTERY.铜片反应, '2H+ + 2e-', '15.12 铜片电极反应式');
has(M.PRIMARY_BATTERY.铜片反应, '还原反应', '15.13 铜片发生还原');
has(M.PRIMARY_BATTERY.电子流向, '负极经导线流向正极', '15.14 电子流向');
has(M.PRIMARY_BATTERY.电子流向, '闭合回路', '15.15 电子流向提闭合回路');
has(M.PRIMARY_BATTERY.定义, '把化学能转化为电能的装置', '15.16 原电池定义原句');
has(M.PRIMARY_BATTERY.正负极, '电子流出', '15.17 负极判据');
has(M.PRIMARY_BATTERY.正负极, '电子流入', '15.18 正极判据');
has(M.PRIMARY_BATTERY.正负极, '被氧化', '15.19 负极被氧化');
has(M.PRIMARY_BATTERY.正负极, '被还原', '15.20 正极被还原');
has(M.PRIMARY_BATTERY.caveat, '图片未保留', '15.21 caveat 记图片未保留');

/* ===== 16 简易电池 ===== */
eq(keysOf(M.SIMPLE_BATTERY), '对象,目的,用品,实验,问题和讨论,caveat', '16.1 简易电池六字段');
has(M.SIMPLE_BATTERY.目的, '构成要素', '16.2 目的提构成要素');
has(M.SIMPLE_BATTERY.用品, '水果', '16.3 用品提水果');
has(M.SIMPLE_BATTERY.用品, '石墨棒', '16.4 用品提石墨棒');
has(M.SIMPLE_BATTERY.用品, '发光二极管', '16.5 用品提发光二极管');
has(M.SIMPLE_BATTERY.实验, '水果电池', '16.6 实验提水果电池');
has(M.SIMPLE_BATTERY.实验, '串联', '16.7 实验提串联');
has(M.SIMPLE_BATTERY.问题和讨论, '不可或缺', '16.8 讨论提不可或缺');
has(M.SIMPLE_BATTERY.问题和讨论, '电极材料', '16.9 讨论提电极材料');

/* ===== 17 化学电池 ===== */
eq(keysOf(M.CHEM_BATTERY), '对象,总述,一次电池,二次电池,发展,caveat', '17.1 化学电池六字段');
has(M.CHEM_BATTERY.一次电池, '锌锰干电池', '17.2 一次电池提锌锰干电池');
has(M.CHEM_BATTERY.一次电池, '石墨棒作正极', '17.3 一次电池提石墨棒作正极');
has(M.CHEM_BATTERY.一次电池, '氯化铵', '17.4 一次电池提氯化铵');
has(M.CHEM_BATTERY.一次电池, '不能充电', '17.5 一次电池提不能充电');
has(M.CHEM_BATTERY.一次电池, '逆向进行', '17.6 一次电池提无法逆向');
has(M.CHEM_BATTERY.二次电池, '铅酸蓄电池', '17.7 二次电池提铅酸蓄电池');
has(M.CHEM_BATTERY.二次电池, '镍氢电池', '17.8 二次电池提镍氢电池');
has(M.CHEM_BATTERY.二次电池, '锂离子电池', '17.9 二次电池提锂离子电池');
has(M.CHEM_BATTERY.二次电池, '充电时可以逆向进行', '17.10 二次电池提充电逆向');
has(M.CHEM_BATTERY.发展, '锂离子电池', '17.11 发展提锂离子电池');
has(M.CHEM_BATTERY.发展, '燃料电池', '17.12 发展提燃料电池');
has(M.CHEM_BATTERY.caveat, '石墨', '17.13 caveat 记石墨补全');
ok(!M.CHEM_BATTERY.一次电池.includes('可以充电'), '17.14 一次电池不写可以充电');
ok(!M.CHEM_BATTERY.二次电池.includes('不能充电'), '17.15 二次电池不写不能充电');

/* ===== 18 燃料电池 ===== */
eq(keysOf(M.FUEL_CELL), '对象,定义,特点,转化率,产物,与干电池差别,应用,caveat', '18.1 燃料电池八字段');
has(M.FUEL_CELL.定义, '直接转化为电能', '18.2 定义提直接转化');
has(M.FUEL_CELL.定义, '氢气', '18.3 定义提氢气');
has(M.FUEL_CELL.定义, '氧气', '18.4 定义提氧气');
has(M.FUEL_CELL.特点, '清洁', '18.5 特点提清洁');
has(M.FUEL_CELL.特点, '高效', '18.6 特点提高效');
has(M.FUEL_CELL.转化率, '80%', '18.7 转化率提 80%');
has(M.FUEL_CELL.产物, '水', '18.8 产物提水');
has(M.FUEL_CELL.产物, '二氧化碳', '18.9 产物提二氧化碳');
has(M.FUEL_CELL.与干电池差别, '外部提供', '18.10 差别提外部提供');
has(M.FUEL_CELL.与干电池差别, '反应器', '18.11 差别提反应器');
has(M.FUEL_CELL.应用, '航天', '18.12 应用提航天');
has(M.FUEL_CELL.应用, '军事', '18.13 应用提军事');
has(M.FUEL_CELL.caveat, '连排', '18.14 caveat 记连排');

/* ===== 19 电池研发人员 ===== */
eq(keysOf(M.BATTERY_CAREER), '对象,关联,工作内容,研发要点,意义,caveat', '19.1 职业六字段');
has(M.BATTERY_CAREER.工作内容, '研制', '19.2 工作内容提研制');
has(M.BATTERY_CAREER.工作内容, '性能的改进', '19.3 工作内容提性能改进');
has(M.BATTERY_CAREER.研发要点, '相容性', '19.4 研发要点提相容性');
has(M.BATTERY_CAREER.研发要点, '容量', '19.5 研发要点提容量');
has(M.BATTERY_CAREER.研发要点, '温度', '19.6 研发要点提温度');
has(M.BATTERY_CAREER.意义, '寿命', '19.7 意义提寿命');
has(M.BATTERY_CAREER.意义, '安全性', '19.8 意义提安全性');
has(M.BATTERY_CAREER.意义, '成本', '19.9 意义提成本');

/* ===== 20 了解车用能源 ===== */
eq(keysOf(M.CAR_ENERGY), '对象,研究目的,研究任务,结果与讨论,caveat', '20.1 车用能源五字段');
has(M.CAR_ENERGY.研究目的, '能源利用率', '20.2 目的提能源利用率');
has(M.CAR_ENERGY.研究目的, '环境污染', '20.3 目的提环境污染');
has(M.CAR_ENERGY.研究任务, '辛烷', '20.4 任务提辛烷');
has(M.CAR_ENERGY.研究任务, 'C8H18', '20.5 任务提 C8H18');
has(M.CAR_ENERGY.研究任务, '乙醇', '20.6 任务提乙醇');
has(M.CAR_ENERGY.研究任务, '燃料电池', '20.7 任务提燃料电池');
has(M.CAR_ENERGY.研究任务, '内燃机', '20.8 任务提内燃机');
has(M.CAR_ENERGY.结果与讨论, '启示', '20.9 讨论提启示');
has(M.CAR_ENERGY.caveat, '标准答案', '20.10 caveat 说无标准答案');

/* ===== 21 第一节练习与应用 ===== */
eq(keysOf(M.SECTION1_EXERCISES), '对象,items,caveat', '21.1 练习三字段');
num(M.SECTION1_EXERCISES.items.length, 9, '21.2 第一节共 9 题');
for (let i = 0; i < 9; i++) {
  ok(typeof M.SECTION1_EXERCISES.items[i] === 'string' && M.SECTION1_EXERCISES.items[i].length > 20, `21.3.${i + 1} 第 ${i + 1} 题是有效字符串`);
}
has(M.SECTION1_EXERCISES.items[0], '化学反应的另一基本特征', '21.4 第 1 题题干');
has(M.SECTION1_EXERCISES.items[1], '原电池是一种可将', '21.5 第 2 题题干');
has(M.SECTION1_EXERCISES.items[2], '错误的是', '21.6 第 3 题是选错');
has(M.SECTION1_EXERCISES.items[3], '石墨转化为金刚石', '21.7 第 4 题题干');
has(M.SECTION1_EXERCISES.items[4], '锌片、铜片插入稀硫酸', '21.8 第 5 题装置');
has(M.SECTION1_EXERCISES.items[5], '锌锰干电池', '21.9 第 6 题提干电池');
has(M.SECTION1_EXERCISES.items[6], '水果电池', '21.10 第 7 题提水果电池');
has(M.SECTION1_EXERCISES.items[7], '节能减排', '21.11 第 8 题提节能减排');
has(M.SECTION1_EXERCISES.items[8], '便携式化学电池', '21.12 第 9 题提便携电池');
has(M.SECTION1_EXERCISES.caveat, '98.7', '21.13 caveat 记三个电流值');
has(M.SECTION1_EXERCISES.caveat, '对应关系', '21.14 caveat 记对应关系丢失');
has(M.SECTION1_EXERCISES.caveat, '不补', '21.15 caveat 声明不补');
has(M.SECTION1_EXERCISES.items[6], '实验编号', '21.16 第 7 题保留实验编号');

/* ===== 22 化学反应速率 ===== */
eq(keysOf(M.REACTION_RATE), '对象,定性,定量的必要,定义,单位,示例,速率受条件影响,快慢的取舍,caveat', '22.1 速率九字段');
has(M.REACTION_RATE.定性, '快与慢是相对而言的', '22.2 定性原句');
has(M.REACTION_RATE.定量的必要, '同一定义或标准', '22.3 定量必要性原句');
has(M.REACTION_RATE.定义, '单位时间内', '22.4 定义提单位时间');
has(M.REACTION_RATE.定义, '反应物浓度的减小', '22.5 定义提反应物浓度减小');
has(M.REACTION_RATE.定义, '生成物浓度的增大', '22.6 定义提生成物浓度增大');
has(M.REACTION_RATE.定义, '取正值', '22.7 定义提取正值');
has(M.REACTION_RATE.单位, 'mol/(L·min)', '22.8 单位提 mol/(L·min)');
has(M.REACTION_RATE.单位, 'mol/(L·s)', '22.9 单位提 mol/(L·s)');
has(M.REACTION_RATE.示例, '6 mol/L', '22.10 示例提初浓度');
has(M.REACTION_RATE.示例, '2 mol/L', '22.11 示例提末浓度');
has(M.REACTION_RATE.示例, '5 min', '22.12 示例提 5 min');
has(M.REACTION_RATE.示例, '0.8 mol/(L·min)', '22.13 示例提结果 0.8');
num((6 - 2) / 5, 0.8, '22.14 示例数据自洽 (6-2)/5=0.8');
has(M.REACTION_RATE.速率受条件影响, '二氧化锰', '22.15 条件影响提二氧化锰');
has(M.REACTION_RATE.快慢的取舍, '食物的变质', '22.16 取舍提食物变质');
has(M.REACTION_RATE.快慢的取舍, '金属的锈蚀', '22.17 取舍提金属锈蚀');
has(M.REACTION_RATE.快慢的取舍, '化工产品的生产', '22.18 取舍提化工生产');
has(M.REACTION_RATE.caveat, '取正值', '22.19 caveat 记取正值');

/* ===== 23 影响因素的探究 ===== */
eq(keysOf(M.RATE_FACTORS), '对象,问题,假设,用品,实验温度,实验浓度,结论表,问题和讨论,caveat', '23.1 探究九字段');
has(M.RATE_FACTORS.问题, '还有哪些反应条件', '23.2 问题原句');
has(M.RATE_FACTORS.假设, '反应温度', '23.3 假设提温度');
has(M.RATE_FACTORS.假设, '反应物浓度', '23.4 假设提浓度');
has(M.RATE_FACTORS.用品, '5% H2O2', '23.5 用品提 H2O2');
has(M.RATE_FACTORS.用品, 'FeCl3', '23.6 用品提 FeCl3');
has(M.RATE_FACTORS.用品, '大理石碎块', '23.7 用品提大理石');
has(M.RATE_FACTORS.实验温度, '2 mL', '23.8 温度实验提 2 mL');
has(M.RATE_FACTORS.实验温度, '冷水', '23.9 温度实验提冷水');
has(M.RATE_FACTORS.实验温度, '热水', '23.10 温度实验提热水');
has(M.RATE_FACTORS.实验浓度, '保持其他条件因素相同', '23.11 浓度实验提控制变量');
has(M.RATE_FACTORS.结论表, '催化剂', '23.12 结论表只填催化剂');
has(M.RATE_FACTORS.结论表, '教材未给答案', '23.13 结论表声明未给答案');
has(M.RATE_FACTORS.问题和讨论, '设计实验验证方案', '23.14 讨论提设计方案');
has(M.RATE_FACTORS.caveat, '不替教材补', '23.15 caveat 声明不替教材补');

/* ===== 24 变量控制 ===== */
eq(keysOf(M.VARIABLE_CONTROL), '对象,定义,本例应用,综合结论,caveat', '24.1 变量控制五字段');
has(M.VARIABLE_CONTROL.定义, '多因素', '24.2 定义提多因素');
has(M.VARIABLE_CONTROL.定义, '只改变其中的某一个因素', '24.3 定义提只改一个因素');
has(M.VARIABLE_CONTROL.定义, '控制其他因素不变', '24.4 定义提控制其他不变');
has(M.VARIABLE_CONTROL.本例应用, '温度', '24.5 本例提温度');
has(M.VARIABLE_CONTROL.本例应用, '浓度', '24.6 本例提浓度');
has(M.VARIABLE_CONTROL.综合结论, '增大反应物浓度', '24.7 结论提增大浓度');
has(M.VARIABLE_CONTROL.综合结论, '升高温度', '24.8 结论提升高温度');
has(M.VARIABLE_CONTROL.综合结论, '催化剂可以改变', '24.9 结论提催化剂');
has(M.VARIABLE_CONTROL.综合结论, '降低温度', '24.10 结论提降低温度');
has(M.VARIABLE_CONTROL.caveat, '旁注', '24.11 caveat 记旁注栏目');

/* ===== 25 压强对速率的影响 ===== */
eq(keysOf(M.PRESSURE_RATE), '对象,原理,结论,实质,caveat', '25.1 压强五字段');
has(M.PRESSURE_RATE.原理, '单位体积内气体的分子数', '25.2 原理提单位体积分子数');
has(M.PRESSURE_RATE.结论, '减小容器容积', '25.3 结论提减小容器容积');
has(M.PRESSURE_RATE.结论, '相当于增大反应物的浓度', '25.4 结论提等效于增大浓度');
has(M.PRESSURE_RATE.实质, '不是独立机制', '25.5 实质说不是独立机制');
has(M.PRESSURE_RATE.实质, '等效于浓度变大', '25.6 实质提等效浓度');
has(M.PRESSURE_RATE.caveat, '惰性气体', '25.7 caveat 提惰性气体');
has(M.PRESSURE_RATE.caveat, '未给答案', '25.8 caveat 提教材未给答案');

/* ===== 26 思考与讨论 ===== */
eq(keysOf(M.RATE_DISCUSS), '对象,题干,子问,提示,caveat', '26.1 讨论五字段');
has(M.RATE_DISCUSS.题干, '调控反应速率的措施', '26.2 题干原句');
num(M.RATE_DISCUSS.子问.length, 4, '26.3 四个子问');
has(M.RATE_DISCUSS.子问[0], '炉膛内鼓风', '26.4 子问一提鼓风');
has(M.RATE_DISCUSS.子问[1], '冰箱', '26.5 子问二提冰箱');
has(M.RATE_DISCUSS.子问[2], '研细', '26.6 子问三提研细');
has(M.RATE_DISCUSS.子问[3], '纯氧', '26.7 子问四提纯氧');
has(M.RATE_DISCUSS.提示, '固体表面积', '26.8 提示提固体表面积');
has(M.RATE_DISCUSS.caveat, '推断', '26.9 caveat 声明是推断');
has(M.RATE_DISCUSS.caveat, '不是教材原文', '26.10 caveat 声明非原文');

/* ===== 27 催化剂 ===== */
eq(keysOf(M.CATALYST), '对象,地位,特点,酶,仿酶催化,caveat', '27.1 催化剂六字段');
has(M.CATALYST.地位, '80%', '27.2 地位提 80%');
has(M.CATALYST.地位, '提高生产效率', '27.3 地位提提高生产效率');
has(M.CATALYST.特点, '几个到十几个数量级', '27.4 特点提数量级');
has(M.CATALYST.特点, '不发生变化', '27.5 特点提自身不变');
has(M.CATALYST.特点, '选择性', '27.6 特点提选择性');
has(M.CATALYST.特点, '钥匙与锁', '27.7 特点提钥匙与锁');
has(M.CATALYST.酶, '酶', '27.8 酶段提酶');
has(M.CATALYST.酶, '反应条件温和', '27.9 酶段提条件温和');
has(M.CATALYST.酶, '更高的选择性', '27.10 酶段提更高选择性');
has(M.CATALYST.仿酶催化, '仿酶催化', '27.11 仿酶段提仿酶催化');
has(M.CATALYST.仿酶催化, '化学酶', '27.12 仿酶段提化学酶');
has(M.CATALYST.caveat, '连排', '27.13 caveat 记连排');

/* ===== 28 第二节练习与应用 ===== */
eq(keysOf(M.SECTION2_EXERCISES), '对象,items,caveat', '28.1 练习三字段');
num(M.SECTION2_EXERCISES.items.length, 12, '28.2 第二节共 12 题');
for (let i = 0; i < 12; i++) {
  ok(typeof M.SECTION2_EXERCISES.items[i] === 'string' && M.SECTION2_EXERCISES.items[i].length > 20, `28.3.${i + 1} 第 ${i + 1} 题是有效字符串`);
}
has(M.SECTION2_EXERCISES.items[0], '温度', '28.4 第 1 题提温度');
has(M.SECTION2_EXERCISES.items[0], '催化剂', '28.5 第 1 题提催化剂');
has(M.SECTION2_EXERCISES.items[1], '2SO2', '28.6 第 2 题提 SO2 反应');
has(M.SECTION2_EXERCISES.items[1], 'Ne', '28.7 第 2 题提恒容充 Ne');
has(M.SECTION2_EXERCISES.items[2], '不能增大', '28.8 第 3 题是不能增大');
has(M.SECTION2_EXERCISES.items[3], 't1', '28.9 第 4 题提 t1');
has(M.SECTION2_EXERCISES.items[4], '化学平衡状态', '28.10 第 5 题提化学平衡状态');
has(M.SECTION2_EXERCISES.items[5], '1∶3∶2', '28.11 第 6 题提物质的量之比');
has(M.SECTION2_EXERCISES.items[6], '400~500', '28.12 第 7 题提 400~500 ℃');
has(M.SECTION2_EXERCISES.items[7], '抽真空包装', '28.13 第 8 题提抽真空');
has(M.SECTION2_EXERCISES.items[8], '0.01 g', '28.14 第 9 题提 0.01 g');
has(M.SECTION2_EXERCISES.items[9], '食品外包装', '28.15 第 10 题提食品包装');
has(M.SECTION2_EXERCISES.items[10], '面粉', '28.16 第 11 题提面粉爆炸');
has(M.SECTION2_EXERCISES.items[11], '纯碱', '28.17 第 12 题提纯碱');
has(M.SECTION2_EXERCISES.caveat, '体积一栏', '28.18 caveat 记体积丢失');
has(M.SECTION2_EXERCISES.caveat, '不补体积', '28.19 caveat 声明不补体积');
has(M.SECTION2_EXERCISES.items[8], '1.0 mol/L', '28.20 第 9 题保留浓度 1.0');

/* ===== 29 可逆反应 ===== */
eq(keysOf(M.REVERSIBLE), '对象,前提,问题,例一,例二,结论,caveat', '29.1 可逆反应七字段');
has(M.REVERSIBLE.前提, '计量关系', '29.2 前提提计量关系');
has(M.REVERSIBLE.问题, '完全转变成产物', '29.3 问题提完全转变');
has(M.REVERSIBLE.问题, '原因是什么', '29.4 问题提原因');
has(M.REVERSIBLE.例一, 'SO2', '29.5 例一提 SO2');
has(M.REVERSIBLE.例一, 'H2SO3', '29.6 例一提 H2SO3');
has(M.REVERSIBLE.例一, '不能进行到底', '29.7 例一提不能进行到底');
has(M.REVERSIBLE.例二, 'H2', '29.8 例二提 H2');
has(M.REVERSIBLE.例二, 'NH3', '29.9 例二提 NH3');
has(M.REVERSIBLE.结论, '很多化学反应都是可逆反应', '29.10 结论原句');
has(M.REVERSIBLE.caveat, '两个可逆反应', '29.11 caveat 记只举两例');
has(M.REVERSIBLE.caveat, '未展开', '29.12 caveat 记未展开定义式');

/* ===== 30 化学平衡状态 ===== */
eq(keysOf(M.EQUILIBRIUM), '对象,起始,过程,状态,本质,转化率,caveat', '30.1 平衡七字段');
has(M.EQUILIBRIUM.起始, '正反应速率大于逆反应速率', '30.2 起始正大于逆');
has(M.EQUILIBRIUM.起始, '生成物浓度为零', '30.3 起始生成物为零');
has(M.EQUILIBRIUM.过程, '正反应速率逐渐减小', '30.4 过程正速率减小');
has(M.EQUILIBRIUM.过程, '逆反应速率逐渐增大', '30.5 过程逆速率增大');
has(M.EQUILIBRIUM.状态, '正反应速率与逆反应速率相等', '30.6 状态提速率相等');
has(M.EQUILIBRIUM.状态, '表面静止', '30.7 状态提表面静止');
has(M.EQUILIBRIUM.状态, '不再改变', '30.8 状态提浓度不再改变');
has(M.EQUILIBRIUM.本质, '动态平衡', '30.9 本质提动态平衡');
has(M.EQUILIBRIUM.转化率, '物质的量之比', '30.10 转化率定义');
has(M.EQUILIBRIUM.转化率, '初始', '30.11 转化率提初始量');
has(M.EQUILIBRIUM.caveat, '表面静止', '30.12 caveat 记原句措辞');
has(M.EQUILIBRIUM.caveat, '图片未保留', '30.13 caveat 记图片未保留');

/* ===== 31 化学反应的限度 ===== */
eq(keysOf(M.EQUILIBRIUM_LIMIT), '对象,定义,与转化率,普遍性,可变性,caveat', '31.1 限度六字段');
has(M.EQUILIBRIUM_LIMIT.定义, '最大程度', '31.2 定义提最大程度');
has(M.EQUILIBRIUM_LIMIT.定义, '该反应进行的限度', '31.3 定义原句');
has(M.EQUILIBRIUM_LIMIT.与转化率, '最大转化率', '31.4 与转化率提最大转化率');
has(M.EQUILIBRIUM_LIMIT.普遍性, '任何可逆反应', '31.5 普遍性提任何可逆反应');
has(M.EQUILIBRIUM_LIMIT.普遍性, '限度不同', '31.6 普遍性提限度不同');
has(M.EQUILIBRIUM_LIMIT.可变性, '改变反应条件', '31.7 可变性提改变条件');
has(M.EQUILIBRIUM_LIMIT.可变性, '化学平衡状态', '31.8 可变性提平衡状态');
has(M.EQUILIBRIUM_LIMIT.可变性, '工农业生产', '31.9 可变性提工农业');
has(M.EQUILIBRIUM_LIMIT.caveat, '同一状态', '31.10 caveat 说限度与平衡同一状态');

/* ===== 32 反应条件的控制 ===== */
eq(keysOf(M.CONDITION_CONTROL), '对象,目的,成本约束,合成氨温度,合成氨压强,思考与讨论,caveat', '32.1 条件控制七字段');
has(M.CONDITION_CONTROL.目的, '促进有利', '32.2 目的提促进有利');
has(M.CONDITION_CONTROL.目的, '抑制有害', '32.3 目的提抑制有害');
has(M.CONDITION_CONTROL.目的, '转化率', '32.4 目的提转化率');
has(M.CONDITION_CONTROL.目的, '副反应', '32.5 目的提副反应');
has(M.CONDITION_CONTROL.成本约束, '成本和实际可能性', '32.6 成本约束原句');
has(M.CONDITION_CONTROL.合成氨温度, '400~500', '32.7 合成氨温度区间');
has(M.CONDITION_CONTROL.合成氨温度, '温度较低时', '32.8 合成氨温度提低温高产率');
has(M.CONDITION_CONTROL.合成氨温度, '反应速率小', '32.9 合成氨温度提速率小');
has(M.CONDITION_CONTROL.合成氨压强, '10 MPa~30 MPa', '32.10 合成氨压强区间');
has(M.CONDITION_CONTROL.合成氨压强, '生产设备', '32.11 压强提设备要求');
has(M.CONDITION_CONTROL.思考与讨论, '燃烧效率', '32.12 讨论提燃烧效率');
has(M.CONDITION_CONTROL.思考与讨论, '空气用量', '32.13 讨论提空气用量');
has(M.CONDITION_CONTROL.caveat, '不是热力学最优值', '32.14 caveat 声明非最优值');
has(M.CONDITION_CONTROL.caveat, '未给出', '32.15 caveat 记未给定量关系');

/* ===== 33 炼铁高炉尾气之谜 ===== */
eq(keysOf(M.BLAST_FURNACE), '对象,主反应,产生CO,现象,早期猜测,揭谜,结论,caveat', '33.1 高炉八字段');
has(M.BLAST_FURNACE.主反应, 'Fe2O3', '33.2 主反应提 Fe2O3');
has(M.BLAST_FURNACE.主反应, '3CO', '33.3 主反应提 3CO');
has(M.BLAST_FURNACE.产生CO, 'C（焦炭）', '33.4 产生CO 提焦炭');
has(M.BLAST_FURNACE.产生CO, '吸收热量', '33.5 产生CO 提吸热');
has(M.BLAST_FURNACE.现象, '远高于', '33.6 现象提用量远高于计算');
has(M.BLAST_FURNACE.现象, '没有利用的 CO', '33.7 现象提未利用 CO');
has(M.BLAST_FURNACE.早期猜测, '增加高炉的高度', '33.8 猜测提增加高度');
has(M.BLAST_FURNACE.早期猜测, '没有改变', '33.9 猜测提比例未变');
has(M.BLAST_FURNACE.揭谜, '勒夏特列', '33.10 揭谜提勒夏特列');
has(M.BLAST_FURNACE.揭谜, '可逆反应', '33.11 揭谜提可逆反应');
has(M.BLAST_FURNACE.揭谜, '19 世纪下半叶', '33.12 揭谜提年代');
has(M.BLAST_FURNACE.结论, '不是接触不充分', '33.13 结论否定接触不充分');
has(M.BLAST_FURNACE.结论, '有限度', '33.14 结论提有限度');
has(M.BLAST_FURNACE.caveat, '跨页截断', '33.15 caveat 记跨页截断');
has(M.BLAST_FURNACE.caveat, '连排', '33.16 caveat 记连排');

/* ===== 34 整理与提升 ===== */
eq(keysOf(M.INTEGRATION), '对象,总述,一能量变化视角,二速率限度视角,caveat', '34.1 整理五字段');
has(M.INTEGRATION.总述, '能量变化', '34.2 总述提能量变化');
has(M.INTEGRATION.总述, '热能和电能', '34.3 总述提热能和电能');
has(M.INTEGRATION.一能量变化视角, '氧化还原反应', '34.4 视角一提氧化还原');
has(M.INTEGRATION.一能量变化视角, '原电池', '34.5 视角一提原电池');
has(M.INTEGRATION.一能量变化视角, '电子定向移动', '34.6 视角一提电子定向移动');
has(M.INTEGRATION.二速率限度视角, '温度', '34.7 视角二提温度');
has(M.INTEGRATION.二速率限度视角, '催化剂', '34.8 视角二提催化剂');
has(M.INTEGRATION.二速率限度视角, '化学平衡', '34.9 视角二提化学平衡');
has(M.INTEGRATION.二速率限度视角, '反应条件控制', '34.10 视角二提条件控制');
has(M.INTEGRATION.caveat, '图示为主', '34.11 caveat 记图示为主');
has(M.INTEGRATION.caveat, '重构', '34.12 caveat 记按标签重构');

/* ===== 35 复习与提高 ===== */
eq(keysOf(M.REVIEW_EXERCISES), '对象,items,caveat', '35.1 复习三字段');
num(M.REVIEW_EXERCISES.items.length, 11, '35.2 复习与提高共 11 题');
for (let i = 0; i < 11; i++) {
  ok(typeof M.REVIEW_EXERCISES.items[i] === 'string' && M.REVIEW_EXERCISES.items[i].length > 20, `35.3.${i + 1} 第 ${i + 1} 题是有效字符串`);
}
has(M.REVIEW_EXERCISES.items[0], '化学能与其他形式的能', '35.4 第 1 题提能量转化');
has(M.REVIEW_EXERCISES.items[0], 'PbO2', '35.5 第 1 题提铅蓄电池');
has(M.REVIEW_EXERCISES.items[1], '3A(g) + B(g)', '35.6 第 2 题提反应式');
has(M.REVIEW_EXERCISES.items[1], '2 L', '35.7 第 2 题提 2 L');
has(M.REVIEW_EXERCISES.items[1], '2 min', '35.8 第 2 题提 2 min');
has(M.REVIEW_EXERCISES.items[2], '393.5', '35.9 第 3 题提 393.5 kJ');
has(M.REVIEW_EXERCISES.items[2], '1366.8', '35.10 第 3 题提 1366.8 kJ');
has(M.REVIEW_EXERCISES.items[3], '制取氢气', '35.11 第 4 题提制氢');
has(M.REVIEW_EXERCISES.items[4], '活动性顺序', '35.12 第 5 题提活动性顺序');
has(M.REVIEW_EXERCISES.items[4], 'a>c>d>b', '35.13 第 5 题提选项');
has(M.REVIEW_EXERCISES.items[5], '铝电极', '35.14 第 6 题提铝电极');
has(M.REVIEW_EXERCISES.items[6], '锌粉', '35.15 第 7 题提锌粉');
has(M.REVIEW_EXERCISES.items[7], '110.5', '35.16 第 8 题提 110.5 kJ');
has(M.REVIEW_EXERCISES.items[8], '冷敷袋', '35.17 第 9 题提冷敷袋');
has(M.REVIEW_EXERCISES.items[8], 'Na2CO3·10H2O', '35.18 第 9 题提十水合碳酸钠');
has(M.REVIEW_EXERCISES.items[9], '4 min', '35.19 第 10 题提 4 min');
has(M.REVIEW_EXERCISES.items[10], '纸电池', '35.20 第 11 题提纸电池');
has(M.REVIEW_EXERCISES.caveat, '冷敷袋的物质名丢失', '35.21 caveat 记冷敷袋物质名丢失');
has(M.REVIEW_EXERCISES.caveat, '不补缺失项', '35.22 caveat 声明不补');
num(393.5 - 110.5, 283.0, '35.23 盖斯式自洽 393.5-110.5=283.0');

/* ===== 36 实验活动 6 ===== */
eq(keysOf(M.EXPERIMENT6), '对象,实验目的,实验用品,实验步骤,问题和讨论,caveat', '36.1 实验六六字段');
num(M.EXPERIMENT6.实验目的.length, 2, '36.2 实验六两条目的');
has(M.EXPERIMENT6.实验目的[0], '氧化还原反应', '36.3 目的一提氧化还原');
has(M.EXPERIMENT6.实验目的[1], '构成要素', '36.4 目的二提构成要素');
has(M.EXPERIMENT6.实验用品, '电流表', '36.5 用品提电流表');
has(M.EXPERIMENT6.实验用品, '石墨棒', '36.6 用品提石墨棒');
has(M.EXPERIMENT6.实验用品, '稀硫酸', '36.7 用品提稀硫酸');
has(M.EXPERIMENT6.实验步骤, '锌片、石墨棒', '36.8 步骤提锌石墨组合');
has(M.EXPERIMENT6.实验步骤, '铜片、石墨棒', '36.9 步骤提铜石墨组合');
num(M.EXPERIMENT6.问题和讨论.length, 2, '36.10 实验六两问');
has(M.EXPERIMENT6.问题和讨论[0], '构成要素', '36.11 问题一提构成要素');
has(M.EXPERIMENT6.问题和讨论[1], '铁片', '36.12 问题二提铁片');
has(M.EXPERIMENT6.caveat, '留空', '36.13 caveat 记记录表留空');

/* ===== 37 实验活动 7 ===== */
eq(keysOf(M.EXPERIMENT7), '对象,实验目的,实验原理,实验用品,实验步骤,问题和讨论,caveat', '37.1 实验七七字段');
num(M.EXPERIMENT7.实验目的.length, 2, '37.2 实验七两条目的');
has(M.EXPERIMENT7.实验目的[0], '浓度', '37.3 目的一提浓度');
has(M.EXPERIMENT7.实验目的[1], '调控', '37.4 目的二提调控');
has(M.EXPERIMENT7.实验原理, 'Na2S2O3', '37.5 原理提硫代硫酸钠');
has(M.EXPERIMENT7.实验原理, '浑浊', '37.6 原理提浑浊');
has(M.EXPERIMENT7.实验原理, 'S↓', '37.7 原理提硫沉淀');
has(M.EXPERIMENT7.实验用品, '秒表', '37.8 用品提秒表');
has(M.EXPERIMENT7.实验用品, '0.1 mol/L Na2S2O3', '37.9 用品提浓度');
has(M.EXPERIMENT7.实验步骤, '2 mL 和 1 mL', '37.10 步骤提体积梯度');
has(M.EXPERIMENT7.实验步骤, '蒸馏水', '37.11 步骤提补蒸馏水');
has(M.EXPERIMENT7.实验步骤, 'MnO2', '37.12 步骤提 MnO2');
has(M.EXPERIMENT7.实验步骤, 'FeCl3', '37.13 步骤提 FeCl3');
has(M.EXPERIMENT7.问题和讨论, '水蒸气', '37.14 讨论提水蒸气');
has(M.EXPERIMENT7.问题和讨论, 'Fe3O4', '37.15 讨论提 Fe3O4');
has(M.EXPERIMENT7.caveat, '数据栏为空', '37.16 caveat 记数据栏为空');

/* ===== 38 七个查询函数的存在与返回结构 ===== */
const FNS = ['energyOf', 'rateOf', 'limitOf', 'deviceOf', 'factorOf', 'layerOf', 'trapOf'];
for (const f of FNS) eq(typeof M[f], 'function', `38.1 ${f} 是函数`);
eq(keysOf(M.energyOf('放热')), '对象,是什么,判据,注意', '38.2 energyOf 四字段');
eq(keysOf(M.rateOf('速率')), '对象,是什么,判据,注意', '38.3 rateOf 四字段');
eq(keysOf(M.limitOf('限度')), '对象,是什么,判据,注意', '38.4 limitOf 四字段');
eq(keysOf(M.deviceOf('原电池')), '对象,原理,电极,注意', '38.5 deviceOf 四字段');
eq(keysOf(M.factorOf('浓度')), '对象,方向,原因,注意', '38.6 factorOf 四字段');
eq(keysOf(M.layerOf('能量层')), '层,核心问题,判据,边界', '38.7 layerOf 四字段');
ok(M.energyOf('放热').说明 === undefined, '38.8 energyOf 命中时无说明键');
ok(M.rateOf('速率').说明 === undefined, '38.9 rateOf 命中时无说明键');
ok(M.limitOf('限度').说明 === undefined, '38.10 limitOf 命中时无说明键');
ok(M.deviceOf('原电池').说明 === undefined, '38.11 deviceOf 命中时无说明键');
ok(M.factorOf('浓度').说明 === undefined, '38.12 factorOf 命中时无说明键');
ok(M.layerOf('能量层').说明 === undefined, '38.13 layerOf 命中时无说明键');
eq(keysOf(M.energyOf('颜色')), '对象,是什么,判据,注意,说明', '38.14 energyOf 未命中五键');
eq(keysOf(M.deviceOf('火力发电')), '对象,原理,电极,注意,说明', '38.15 deviceOf 未命中五键');
eq(keysOf(M.layerOf('颜色')), '层,核心问题,判据,边界,说明', '38.16 layerOf 未命中五键');
ok(M.energyOf('颜色').对象 === null, '38.17 未命中对象为 null 不是 undefined');
ok(M.layerOf('颜色').层 === null, '38.18 未命中层为 null 不是 undefined');
str(M.energyOf('颜色').说明, '38.19 未命中说明非空');

/* ===== 39 六函数的三态 ===== */
for (const f of ['energyOf', 'rateOf', 'limitOf', 'deviceOf', 'factorOf', 'layerOf']) {
  eq(M[f](''), null, `39.1 ${f} 空串返回 null`);
  eq(M[f](null), null, `39.2 ${f} null 返回 null`);
  eq(M[f](undefined), null, `39.3 ${f} undefined 返回 null`);
  eq(M[f]('   '), null, `39.4 ${f} 纯空白返回 null`);
}
eq(M.trapOf(''), null, '39.5 trapOf 空串返回 null');
eq(M.trapOf(null), null, '39.6 trapOf null 返回 null');
eq(M.trapOf(undefined), null, '39.7 trapOf undefined 返回 null');
eq(M.trapOf('   '), null, '39.8 trapOf 纯空白返回 null');
eq(M.trapOf('完全无关的字符串xyz'), null, '39.9 trapOf 未匹配返回 null 不返回对象');

/* ===== 40 energyOf 命中矩阵 ===== */
eq(M.energyOf('放热').对象, '放热反应与吸热反应', '40.1 energyOf 放热');
eq(M.energyOf('吸热').对象, '放热反应与吸热反应', '40.2 energyOf 吸热');
eq(M.energyOf('化学键').对象, '化学键与能量变化', '40.3 energyOf 化学键');
eq(M.energyOf('键能').对象, '化学键与能量变化', '40.4 energyOf 键能');
eq(M.energyOf('化石燃料').对象, '化石燃料面临的问题', '40.5 energyOf 化石燃料');
eq(M.energyOf('节能').对象, '节能', '40.6 energyOf 节能');
eq(M.energyOf('新能源').对象, '新能源', '40.7 energyOf 新能源');
eq(M.energyOf('表 6-1').对象, '2015 年我国能源消费总量和构成', '40.8 energyOf 表 6-1');
eq(M.energyOf('氧化还原').对象, '氧化还原反应与能量转化', '40.9 energyOf 氧化还原');
eq(M.energyOf('能量变化').对象, '化学反应中的能量变化（总述）', '40.10 energyOf 能量变化');
eq(M.energyOf('燃烧').对象, '化学反应中的能量变化（总述）', '40.11 energyOf 燃烧');
eq(M.energyOf('火力发电').对象, '化学反应中的能量变化（总述）', '40.12 energyOf 火力发电');
eq(M.energyOf('中和反应').对象, null, '40.13 energyOf 中和反应不命中');
eq(M.energyOf('光合作用').对象, null, '40.14 energyOf 光合作用不命中');
has(M.energyOf('放热').判据, '吸热反应', '40.15 energyOf 放热判据');
has(M.energyOf('化学键').是什么, '断裂', '40.16 energyOf 化学键是什么');
has(M.energyOf('新能源').判据, '太阳能', '40.17 energyOf 新能源判据');
has(M.energyOf('化石燃料').是什么, '不可再生', '40.18 energyOf 化石燃料是什么');
has(M.energyOf('节能').注意, '充分有效', '40.19 energyOf 节能注意');
has(M.energyOf('表 6-1').判据, '273 849', '40.20 energyOf 表 6-1 数值');

/* ===== 41 rateOf 命中矩阵 ===== */
eq(M.rateOf('化学反应速率').对象, '化学反应速率', '41.1 rateOf 化学反应速率');
eq(M.rateOf('速率').对象, '化学反应速率', '41.2 rateOf 单字速率');
eq(M.rateOf('快慢').对象, '反应快慢的定性比较', '41.3 rateOf 快慢');
eq(M.rateOf('单位').对象, '化学反应速率的表示与计算', '41.4 rateOf 单位');
eq(M.rateOf('mol/(L·min)').对象, '化学反应速率的表示与计算', '41.5 rateOf 单位符号');
eq(M.rateOf('怎么算速率').对象, '化学反应速率的表示与计算', '41.6 rateOf 怎么算');
eq(M.rateOf('调控速率').对象, '化学反应速率', '41.7 rateOf 调控速率');
eq(M.rateOf('浓度').对象, null, '41.8 rateOf 浓度不命中归 factorOf');
eq(M.rateOf('温度').对象, null, '41.9 rateOf 温度不命中归 factorOf');
eq(M.rateOf('催化剂').对象, null, '41.10 rateOf 催化剂不命中归 factorOf');
has(M.rateOf('速率').是什么, '单位时间内', '41.11 rateOf 是什么');
has(M.rateOf('单位').是什么, '单位时间内', '41.12 rateOf 单位是什么');
has(M.rateOf('单位').判据, 'mol/(L·min)', '41.13 rateOf 单位判据');
has(M.rateOf('速率').说明 ?? 'x', 'x', '41.14 rateOf 命中无说明');

/* ===== 42 limitOf 命中矩阵 ===== */
eq(M.limitOf('可逆反应').对象, '可逆反应', '42.1 limitOf 可逆反应');
eq(M.limitOf('化学平衡').对象, '化学平衡状态', '42.2 limitOf 化学平衡');
eq(M.limitOf('平衡').对象, '化学平衡状态', '42.3 limitOf 单字平衡');
eq(M.limitOf('限度').对象, '化学反应的限度', '42.4 limitOf 限度');
eq(M.limitOf('转化率').对象, '转化率', '42.5 limitOf 转化率');
eq(M.limitOf('反应条件控制').对象, '化学反应条件的控制', '42.6 limitOf 条件控制');
eq(M.limitOf('合成氨').对象, '化学反应条件的控制（合成氨）', '42.7 limitOf 合成氨');
eq(M.limitOf('高炉').对象, '炼铁高炉尾气之谜', '42.8 limitOf 高炉');
eq(M.limitOf('勒夏特列').对象, '炼铁高炉尾气之谜', '42.9 limitOf 勒夏特列');
eq(M.limitOf('速率').对象, null, '42.10 limitOf 速率不命中归 rateOf');
has(M.limitOf('限度').是什么, '最大程度', '42.11 limitOf 是什么');
has(M.limitOf('转化率').是什么, '物质的量之比', '42.12 limitOf 转化率是什么');
has(M.limitOf('合成氨').判据, '成本', '42.13 limitOf 合成氨判据提成本');
has(M.limitOf('高炉').是什么, '焦炭', '42.14 limitOf 高炉是什么提焦炭');

/* ===== 43 deviceOf 命中矩阵 ===== */
eq(M.deviceOf('原电池').对象, '原电池', '43.1 deviceOf 原电池');
eq(M.deviceOf('电池').对象, '化学电池', '43.2 deviceOf 电池');
eq(M.deviceOf('一次电池').对象, '锌锰干电池（一次电池）', '43.3 deviceOf 一次电池');
eq(M.deviceOf('二次电池').对象, '二次电池', '43.4 deviceOf 二次电池');
eq(M.deviceOf('锌锰干电池').对象, '锌锰干电池（一次电池）', '43.5 deviceOf 锌锰干电池');
eq(M.deviceOf('铅酸蓄电池').对象, '二次电池', '43.6 deviceOf 铅酸蓄电池');
eq(M.deviceOf('锂离子电池').对象, '二次电池', '43.7 deviceOf 锂离子电池');
eq(M.deviceOf('燃料电池').对象, '燃料电池', '43.8 deviceOf 燃料电池');
eq(M.deviceOf('简易电池').对象, '简易电池的设计与制作', '43.9 deviceOf 简易电池');
eq(M.deviceOf('水果电池').对象, '简易电池的设计与制作', '43.10 deviceOf 水果电池');
eq(M.deviceOf('电极').对象, '原电池', '43.11 deviceOf 电极');
eq(M.deviceOf('正极').对象, '原电池', '43.12 deviceOf 正极');
eq(M.deviceOf('负极').对象, '原电池', '43.13 deviceOf 负极');
eq(M.deviceOf('化学电池').对象, '化学电池', '43.14 deviceOf 化学电池');
eq(M.deviceOf('电池研发').对象, '电池研发人员', '43.15 deviceOf 电池研发');
eq(M.deviceOf('车用能源').对象, '了解车用能源（研究与实践）', '43.16 deviceOf 车用能源');
eq(M.deviceOf('火力发电').对象, null, '43.17 deviceOf 火力发电不命中');
eq(M.deviceOf('电能').对象, null, '43.18 deviceOf 电能不命中');
has(M.deviceOf('原电池').电极, '锌', '43.19 deviceOf 原电池电极');
has(M.deviceOf('燃料电池').注意, '80%', '43.20 deviceOf 燃料电池注意');
has(M.deviceOf('二次电池').注意, '充电', '43.21 deviceOf 二次电池注意');
has(M.deviceOf('一次电池').电极, '石墨棒', '43.22 deviceOf 一次电池电极');

/* ===== 44 factorOf 命中矩阵 ===== */
eq(M.factorOf('浓度').对象, '浓度', '44.1 factorOf 浓度');
eq(M.factorOf('温度').对象, '温度', '44.2 factorOf 温度');
eq(M.factorOf('压强').对象, '压强（气体）', '44.3 factorOf 压强');
eq(M.factorOf('催化剂').对象, '催化剂', '44.4 factorOf 催化剂');
eq(M.factorOf('表面积').对象, '固体表面积', '44.5 factorOf 表面积');
eq(M.factorOf('固体表面积').对象, '固体表面积', '44.6 factorOf 固体表面积');
eq(M.factorOf('研细').对象, '固体表面积', '44.7 factorOf 研细');
eq(M.factorOf('变量控制').对象, '变量控制', '44.8 factorOf 变量控制');
eq(M.factorOf('增大浓度').对象, '浓度', '44.9 factorOf 增大浓度');
eq(M.factorOf('升高温度').对象, '温度', '44.10 factorOf 升高温度');
eq(M.factorOf('影响因素').对象, null, '44.11 factorOf 泛词不命中');
has(M.factorOf('浓度').方向, '增大', '44.12 factorOf 浓度方向');
has(M.factorOf('温度').方向, '升高', '44.13 factorOf 温度方向');
has(M.factorOf('压强').方向, '增大', '44.14 factorOf 压强方向');
has(M.factorOf('催化剂').方向, '改变', '44.15 factorOf 催化剂方向');
has(M.factorOf('固体表面积').方向, '增大', '44.16 factorOf 表面积方向');
has(M.factorOf('变量控制').原因, '单独归因', '44.17 factorOf 变量控制原因');

/* ===== 45 layerOf 命中矩阵 ===== */
eq(M.layerOf('能量层').层, '能量层', '45.1 layerOf 能量层');
eq(M.layerOf('速率层').层, '速率层', '45.2 layerOf 速率层');
eq(M.layerOf('平衡层').层, '平衡层', '45.3 layerOf 平衡层');
eq(M.layerOf('能量').层, '能量层', '45.4 layerOf 能量');
eq(M.layerOf('放热').层, '能量层', '45.5 layerOf 放热');
eq(M.layerOf('原电池').层, '能量层', '45.6 layerOf 原电池');
eq(M.layerOf('化学键').层, '能量层', '45.7 layerOf 化学键');
eq(M.layerOf('燃料电池').层, '能量层', '45.8 layerOf 燃料电池');
eq(M.layerOf('速率').层, '速率层', '45.9 layerOf 速率');
eq(M.layerOf('催化剂').层, '速率层', '45.10 layerOf 催化剂');
eq(M.layerOf('平衡').层, '平衡层', '45.11 layerOf 平衡');
eq(M.layerOf('限度').层, '平衡层', '45.12 layerOf 限度');
eq(M.layerOf('转化率').层, '平衡层', '45.13 layerOf 转化率');
eq(M.layerOf('颜色').层, null, '45.14 layerOf 颜色不命中');
has(M.layerOf('能量层').核心问题, '能量变化', '45.15 layerOf 能量层核心问题');
has(M.layerOf('速率层').核心问题, '速率', '45.16 layerOf 速率层核心问题');
has(M.layerOf('平衡层').核心问题, '限度', '45.17 layerOf 平衡层核心问题');
eq(M.layerOf('能量层').判据, L0.判据, '45.18 layerOf 与骨架判据一致');

/* ===== 46 TRAPS 基本 ===== */
arr(M.TRAPS, '46.1 TRAPS 非空');
num(M.TRAPS.length, 300, '46.2 TRAPS 共 300 条');
num(M.TRAPS.filter((t) => t.ok).length, 205, '46.3 判对的 205 条');
num(M.TRAPS.filter((t) => !t.ok).length, 95, '46.4 判错的 95 条');
for (const [i, t] of M.TRAPS.entries()) {
  if (keysOf(t) !== 'q,a,why,ok') { fails.push(`46.5.${i} 字段集合错（${keysOf(t)}）`); break; }
}
ok(M.TRAPS.every((t) => keysOf(t) === 'q,a,why,ok'), '46.5 全部字段集合为 q,a,why,ok');
ok(M.TRAPS.every((t) => t.a === '对' || t.a === '错'), '46.6 a 只能是对或错');
ok(M.TRAPS.every((t) => t.ok === (t.a === '对')), '46.7 ok 与 a 一致');
ok(M.TRAPS.every((t) => typeof t.why === 'string' && t.why.length >= 6), '46.8 why 全部不少于 6 字符');
ok(M.TRAPS.every((t) => typeof t.q === 'string' && t.q.length > 4), '46.9 q 全部为有效字符串');
const qs = M.TRAPS.map((t) => NQ(t.q));
num(qs.length - new Set(qs).size, 0, '46.10 题干去空白后无重复');
ok(M.TRAPS.every((t) => !t.q.includes("'") && !t.q.includes('\\')), '46.11 题干无单引号与反斜杠');
ok(M.TRAPS.every((t) => !t.why.includes("'") && !t.why.includes('\\')), '46.12 why 无单引号与反斜杠');

/* ===== 47 trapOf 三级匹配 ===== */
eq(M.trapOf(M.TRAPS[0].q), M.TRAPS[0], '47.1 精确命中第一条');
eq(M.trapOf(M.TRAPS[299].q), M.TRAPS[299], '47.2 精确命中末条');
eq(M.trapOf('  ' + M.TRAPS[0].q + '  '), M.TRAPS[0], '47.3 带空白仍精确命中');
eq(M.trapOf(M.TRAPS[10].q.slice(0, 14)), M.TRAPS[10], '47.4 子串命中');
eq(M.trapOf('完全无关的字符串xyz'), null, '47.5 无关输入不命中');
ok(M.TRAPS.every((t) => M.trapOf(t.q) === t), '47.6 300 条全部自命中');
ok(M.TRAPS.every((t) => M.trapOf(' ' + t.q + ' ') === t), '47.7 300 条加空白仍自命中');

/* ===== 48 常量对账 ===== */
const CONST_NAMES = ['BATTERY_CAREER', 'BLAST_FURNACE', 'BOND_ENERGY', 'CAR_ENERGY', 'CATALYST', 'CHEM_BATTERY', 'CONCEPT_MAP', 'CONDITION_CONTROL', 'ELECTRICITY', 'ENERGY_HISTORY', 'ENERGY_JUDGE', 'ENERGY_SAVING', 'ENERGY_TABLE', 'EQUILIBRIUM', 'EQUILIBRIUM_LIMIT', 'EXO_ENDO', 'EXPERIMENT6', 'EXPERIMENT7', 'FOSSIL_ISSUES', 'FUEL_CELL', 'INTEGRATION', 'NEW_ENERGY', 'PRESSURE_RATE', 'PRIMARY_BATTERY', 'RATE_DISCUSS', 'RATE_FACTORS', 'REACTION_RATE', 'REVERSIBLE', 'REVIEW_EXERCISES', 'SECTION1_EXERCISES', 'SECTION2_EXERCISES', 'SIMPLE_BATTERY', 'THERMAL_DISCUSS', 'THERMAL_ENERGY', 'UNIT_OPENING', 'UNIT_SKELETON', 'VARIABLE_CONTROL'];
num(CONST_NAMES.length, 37, '48.1 常量名清单 37 个');
for (const n of CONST_NAMES) obj(M[n], `48.2 ${n} 是对象`);
ok(CONST_NAMES.every((n) => M[n] && typeof M[n] === 'object'), '48.3 37 个常量全部可访问');
ok(CONST_NAMES.filter((n) => n !== 'UNIT_OPENING' && n !== 'UNIT_SKELETON').every((n) => '对象' in M[n]), '48.4 除元信息外每个常量都有对象字段');
ok(CONST_NAMES.every((n) => typeof M[n].caveat === 'string' && M[n].caveat.length > 4), '48.5 每个常量都有 caveat');
num(Object.keys(M).length, 45, '48.6 导出共 45 项');
num(Object.keys(M).filter((k) => typeof M[k] === 'function').length, 7, '48.7 函数 7 个');
num(Object.keys(M).filter((k) => typeof M[k] !== 'function').length, 38, '48.8 常量 38 项含 TRAPS');

/* ===== 49 整体覆盖 ===== */
const ALL_TEXT = CONST_NAMES.map((n) => JSON.stringify(M[n])).join('|');
has(ALL_TEXT, '原电池', '49.1 全量文本提原电池');
has(ALL_TEXT, '燃料电池', '49.2 全量文本提燃料电池');
has(ALL_TEXT, '化学平衡', '49.3 全量文本提化学平衡');
has(ALL_TEXT, '转化率', '49.4 全量文本提转化率');
has(ALL_TEXT, '变量控制', '49.5 全量文本提变量控制');
has(ALL_TEXT, '催化剂', '49.6 全量文本提催化剂');
has(ALL_TEXT, '勒夏特列', '49.7 全量文本提勒夏特列');
has(ALL_TEXT, '合成氨', '49.8 全量文本提合成氨');
has(ALL_TEXT, '锌锰干电池', '49.9 全量文本提锌锰干电池');
has(ALL_TEXT, '锂离子电池', '49.10 全量文本提锂离子电池');
has(ALL_TEXT, 'Na2S2O3', '49.11 全量文本提硫代硫酸钠');
has(ALL_TEXT, '429 905', '49.12 全量文本提能源消费总量');
has(ALL_TEXT, '436', '49.13 全量文本提键能 436');
has(ALL_TEXT, '862', '49.14 全量文本提成键放能 862');
has(ALL_TEXT, '400~500', '49.15 全量文本提合成氨温度');
has(ALL_TEXT, '10 MPa~30 MPa', '49.16 全量文本提合成氨压强');
has(ALL_TEXT, '80%', '49.17 全量文本提转化率 80%');
ok(!ALL_TEXT.includes('undefined'), '49.18 全量文本无 undefined');
ok(!ALL_TEXT.includes('NaN'), '49.19 全量文本无 NaN');
ok(!ALL_TEXT.includes('待补'), '49.20 全量文本无待补占位');
ok(!ALL_TEXT.includes('TODO'), '49.21 全量文本无 TODO');
ok(!ALL_TEXT.includes('???'), '49.22 全量文本无问号占位');
ok((ALL_TEXT.match(/OCR/g) || []).length >= 5, '49.23 至少 5 处标注 OCR');
ok((ALL_TEXT.match(/图片未保留/g) || []).length >= 5, '49.24 至少 5 处标注图片未保留');
ok((ALL_TEXT.match(/不补/g) || []).length >= 3, '49.25 至少 3 处声明不补');

/* ===== 50 与第五章的一致性 ===== */
ok(Object.keys(U5).includes('layerOf'), '50.1 第五章也有 layerOf');
ok(Object.keys(U5).includes('trapOf'), '50.2 第五章也有 trapOf');
ok(Object.keys(U5).includes('TRAPS'), '50.3 第五章也有 TRAPS');
eq(keysOf(M.energyOf('颜色')), keysOf(U5.sulfurOf('颜色')), '50.4 未命中结构两章一致');
eq(M.layerOf(''), null, '50.5 本章 layerOf 空输入 null');
eq(U5.layerOf(''), null, '50.6 第五章 layerOf 空输入 null');
eq(M.trapOf(''), null, '50.7 本章 trapOf 空输入 null');
eq(U5.trapOf(''), null, '50.8 第五章 trapOf 空输入 null');
eq(keysOf(M.TRAPS[0]), keysOf(U5.TRAPS[0]), '50.9 TRAPS 字段两章一致');
const U5_LAYERS = U5.UNIT_SKELETON.layers.map((x) => x.name);
ok(!U5_LAYERS.includes('平衡层'), '50.10 第五章未占用平衡层');
ok(!U5_LAYERS.includes('能量层'), '50.11 第五章未占用能量层');
ok(!U5_LAYERS.includes('速率层'), '50.12 第五章未占用速率层');
eq(keysOf(M.UNIT_SKELETON.layers[0]), keysOf(U5.UNIT_SKELETON.layers[0]), '50.13 层结构两章一致');
eq(M.UNIT_SKELETON.aInferredFlag, U5.UNIT_SKELETON.aInferredFlag, '50.14 aInferredFlag 两章一致');
eq(keysOf(M.UNIT_OPENING), keysOf(U5.UNIT_OPENING), '50.15 UNIT_OPENING 结构两章一致');
ok(M.TRAPS.every((t) => U5.trapOf(t.q) === null), '50.16 本章题干不被第五章误命中');
ok(U5.TRAPS.slice(0, 40).every((t) => M.trapOf(t.q) === null), '50.17 第五章题干不被本章误命中');
ok(M.SECTION1_EXERCISES.items.every((x) => typeof x === 'string'), '50.18 第一节练习全为字符串');
ok(U5.SECTION1_EXERCISES.items.length > 0, '50.19 第五章第一节练习非空');

/* ===== 51 本章内部一致性 ===== */
eq(M.THERMAL_ENERGY.对象, '化学反应与热能', '51.1 热能与对象名一致');
eq(M.ELECTRICITY.对象, '化学反应与电能', '51.2 电能与对象名一致');
eq(M.REACTION_RATE.对象, '化学反应速率', '51.3 速率与对象名一致');
eq(M.EQUILIBRIUM.对象, '化学平衡状态', '51.4 平衡与对象名一致');
eq(M.EQUILIBRIUM_LIMIT.对象, '化学反应的限度', '51.5 限度与对象名一致');
eq(M.VARIABLE_CONTROL.对象, '变量控制', '51.6 变量控制与对象名一致');
eq(M.BLAST_FURNACE.对象, '科学史话 炼铁高炉尾气之谜', '51.7 高炉与对象名一致');
eq(M.INTEGRATION.对象, '整理与提升', '51.8 整理与提升对象名');
eq(M.EXPERIMENT6.对象, '实验活动 6 化学能转化成电能', '51.9 实验六对象名');
eq(M.EXPERIMENT7.对象, '实验活动 7 化学反应速率的影响因素', '51.10 实验七对象名');
ok(L0.判据.includes('原电池') && !L0.判据.includes('变量控制'), '51.11 能量层判据不含速率层专属词');
ok(L1.判据.includes('变量控制') && !L1.判据.includes('原电池'), '51.12 速率层判据不含能量层专属词');
ok(L2.判据.includes('化学平衡') && !L2.判据.includes('原电池'), '51.13 平衡层判据不含能量层专属词');
ok(L0.边界.includes('快慢') && L0.边界.includes('程度'), '51.14 能量层边界同时排除快慢与程度');
ok(L1.边界.includes('程度'), '51.15 速率层边界排除程度');
ok(L2.边界.includes('速率'), '51.16 平衡层边界排除速率');
eq(M.SECTION1_EXERCISES.对象, '第一节 练习与应用', '51.17 第一节练习对象名');
eq(M.SECTION2_EXERCISES.对象, '第二节 练习与应用', '51.18 第二节练习对象名');
eq(M.REVIEW_EXERCISES.对象, '复习与提高', '51.19 复习与提高对象名');
eq(M.THERMAL_DISCUSS.对象, '本节的思考与讨论与信息搜索', '51.20 热能讨论对象名');

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('必修2 第六章 化学反应与能量 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
