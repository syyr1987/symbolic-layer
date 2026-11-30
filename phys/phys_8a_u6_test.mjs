/**
 * phys_8a_u6_test.mjs —— 八上第六章「质量与密度」事实层测试
 * 对齐第一至五章测试层结构：8 板块
 */
import * as M from './phys_8a_u6.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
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

// ============ 0. 导出清单与函数类型 ============
eq(Object.keys(M).length, 62, '导出总数 62');

eq(typeof M.layerOf, 'function', '导出函数 layerOf');
eq(typeof M.massOf, 'function', '导出函数 massOf');
eq(typeof M.balanceOf, 'function', '导出函数 balanceOf');
eq(typeof M.densityOf, 'function', '导出函数 densityOf');
eq(typeof M.tableOf, 'function', '导出函数 tableOf');
eq(typeof M.tempOf, 'function', '导出函数 tempOf');
eq(typeof M.measureOf, 'function', '导出函数 measureOf');
eq(typeof M.applyOf, 'function', '导出函数 applyOf');
eq(typeof M.historyOf, 'function', '导出函数 historyOf');
eq(typeof M.formulaOf, 'function', '导出函数 formulaOf');
eq(typeof M.experimentOf, 'function', '导出函数 experimentOf');
eq(typeof M.exerciseOf, 'function', '导出函数 exerciseOf');
eq(typeof M.termOf, 'function', '导出函数 termOf');
eq(typeof M.numberOf, 'function', '导出函数 numberOf');
eq(typeof M.trapOf, 'function', '导出函数 trapOf');
eq(['layerOf', 'massOf', 'balanceOf', 'densityOf', 'tableOf', 'tempOf', 'measureOf', 'applyOf', 'historyOf', 'formulaOf', 'experimentOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf'].length, 15, '函数共 15 个');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 字段');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 字段');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 字段');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 字段');

for (const c of ['UNIT_OPENING', 'S1_INTRO', 'MASS_DEF', 'MASS_TABLE', 'MASS_INVARIANT', 'MASS_TOOLS', 'BALANCE_RULES', 'BALANCE_STEPS', 'BALANCE_STRUCT', 'ELECTRONIC_BALANCE', 'KG_HISTORY', 'S1_EXERCISES',
  'S2_INTRO', 'MASS_VOLUME_EXPERIMENT', 'DENSITY_DEF', 'DENSITY_TABLE_SOLID', 'DENSITY_TABLE_LIQUID', 'DENSITY_TABLE_GAS', 'DENSITY_EXAMPLE', 'DENSITY_TEMP', 'S2_EXERCISES',
  'S3_INTRO', 'CYLINDER_USE', 'MEASURE_LIQUID', 'MEASURE_SOLID', 'RAYLEIGH', 'S3_EXERCISES',
  'S4_INTRO', 'USE_MASS', 'USE_VOLUME', 'USE_IDENTIFY', 'USE_SOCIETY', 'MATERIAL_HISTORY', 'S4_EXERCISES',
  'UNIT_SKELETON', 'CONCEPT_MAP', 'REVIEW_EXERCISES']) {
  ok(M[c] !== undefined && M[c] !== null, '内容常量存在 ' + c);
}
arr(M.TERM_LIST, 'TERM_LIST');
arr(M.NUM_LIST, 'NUM_LIST');
arr(M.TRAPS, 'TRAPS');

// ============ 1. 章扉页与骨架 ============
eq(M.UNIT_OPENING.book, '人教版物理 八年级上册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING.chapter, '第六章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING.title, '质量与密度', 'UNIT_OPENING 章名');
eq(M.UNIT_OPENING.sections.length, 4, 'UNIT_OPENING 四节');
has(M.UNIT_OPENING.sections[0], '质量', '第一节标题');
has(M.UNIT_OPENING.sections[1], '密度', '第二节标题');
has(M.UNIT_OPENING.sections[2], '测量液体和固体的密度', '第三节标题');
has(M.UNIT_OPENING.sections[3], '密度的应用', '第四节标题');
eq(M.UNIT_OPENING.page_start, 139, '起始页 139');
eq(M.UNIT_OPENING.page_end, 158, '结束页 158');
has(M.UNIT_OPENING.intro.hook, '都是由物质组成的', '章首引言');
has(M.UNIT_OPENING.intro.hook, '战国时期的天平', '章首图注');
has(M.UNIT_OPENING.intro.question, '怎样表示和测量', '章首问题');

eq(M.UNIT_SKELETON.sections.length, 4, '骨架四节');
eq(M.UNIT_SKELETON.sections[0].layer, '质量层', '6.1 质量层');
eq(M.UNIT_SKELETON.sections[1].layer, '密度层', '6.2 密度层');
eq(M.UNIT_SKELETON.sections[2].layer, '密度层', '6.3 密度层');
eq(M.UNIT_SKELETON.sections[3].layer, '应用层', '6.4 应用层');
has(M.UNIT_SKELETON.sections[0].core, '千克', '6.1 要点千克');
has(M.UNIT_SKELETON.sections[1].core, 'ρ=m/V', '6.2 要点定义式');
has(M.UNIT_SKELETON.sections[2].core, '排水法', '6.3 要点排水法');
has(M.UNIT_SKELETON.sections[3].core, 'm=ρV', '6.4 要点求质量');
has(M.UNIT_SKELETON.singleCriterion, '三者知道任意两个', '全章单一判据');
has(M.UNIT_SKELETON.singleCriterion, '把物质区分开', '判据的鉴别意义');
has(M.UNIT_SKELETON.chain, '真实问题', '骨架链条');
has(M.UNIT_SKELETON.note, '章后小结', '未设章后小结的说明');
str(M.UNIT_SKELETON.note, '骨架 note 非空');

eq(M.CONCEPT_MAP.center, '质量与密度', '概念图中心');
eq(M.CONCEPT_MAP.branches.length, 5, '概念图五分支');
eq(M.CONCEPT_MAP.branches[0].name, '质量', '分支一质量');
eq(M.CONCEPT_MAP.branches[1].name, '测量质量', '分支二测量质量');
eq(M.CONCEPT_MAP.branches[2].name, '密度', '分支三密度');
eq(M.CONCEPT_MAP.branches[3].name, '测量密度', '分支四测量密度');
eq(M.CONCEPT_MAP.branches[4].name, '密度的应用', '分支五应用');
eq(M.CONCEPT_MAP.branches[0].children.length, 7, '质量分支 7 条');
eq(M.CONCEPT_MAP.branches[1].children.length, 7, '测量质量分支 7 条');
eq(M.CONCEPT_MAP.branches[2].children.length, 8, '密度分支 8 条');
eq(M.CONCEPT_MAP.branches[3].children.length, 5, '测量密度分支 5 条');
eq(M.CONCEPT_MAP.branches[4].children.length, 5, '应用分支 5 条');

for (const [i, s] of [M.S1_INTRO, M.S2_INTRO, M.S3_INTRO, M.S4_INTRO].entries()) {
  ok(typeof s.no === 'string' && s.no.length > 0, 'S' + (i + 1) + '_INTRO no 非空');
  ok(typeof s.title === 'string' && s.title.length > 0, 'S' + (i + 1) + '_INTRO title 非空');
  str(s.question, 'S' + (i + 1) + '_INTRO question');
  str(s.moral, 'S' + (i + 1) + '_INTRO moral');
}

// ============ 2. 6.1 质量 ============
has(M.MASS_DEF.define, '所含物质的多少', '质量定义');
eq(M.MASS_DEF.symbol, 'm', '质量符号 m');
has(M.MASS_DEF.unit, '千克', '质量单位千克');
has(M.MASS_DEF.relations, '10⁻³', '质量单位换算含 10⁻³');
has(M.MASS_DEF.relations, '10³', '质量单位换算含 10³');
has(M.MASS_DEF.keyPoint, '含多少物质', '质量量的是含多少物质');
has(M.MASS_DEF.keyPoint, '重力', '质量不是重力');

eq(M.MASS_TABLE.rows.length, 8, '表6.1-1 八行');
eq(M.MASS_TABLE.unit, 'kg', '表6.1-1 单位 kg');
eq(M.MASS_TABLE.rows[0].物体, '大头针', '表6.1-1 首行大头针');
eq(M.MASS_TABLE.rows[7].物体, '太阳', '表6.1-1 末行太阳');
has(M.MASS_TABLE.rows[0].质量, '8.0×10⁻⁵', '大头针质量');
has(M.MASS_TABLE.rows[4].质量, '1.8×10⁵', '蓝鲸质量');
has(M.MASS_TABLE.rows[5].质量, '2.3×10⁸', '集装箱船质量');
has(M.MASS_TABLE.rows[6].质量, '6.0×10²⁴', '地球质量');
has(M.MASS_TABLE.rows[7].质量, '2.0×10³⁰', '太阳质量');
has(M.MASS_TABLE.keyPoint, '35 个数量级', '质量跨 35 个数量级');

has(M.MASS_INVARIANT.shape, '钢板', '形状改变的例子');
has(M.MASS_INVARIANT.state, '水', '物态改变的例子');
has(M.MASS_INVARIANT.position, '空间站', '位置改变的例子');
has(M.MASS_INVARIANT.law, '不随', '质量不变性表述');
has(M.MASS_INVARIANT.keyPoint, '体积、密度或重力', '质量不变性的性质');

has(M.MASS_TOOLS.market, '秤', '市场用秤');
has(M.MASS_TOOLS.lab, '天平', '实验室用天平');
has(M.MASS_TOOLS.keyPoint, '弹簧测力计', '测量工具要点');

has(M.BALANCE_RULES.capacity, '称量', '不超过称量');
has(M.BALANCE_RULES.tweezers, '镊子', '用镊子取砝码');
has(M.BALANCE_RULES.wet, '潮湿', '潮湿物体不直接放');
str(M.BALANCE_RULES.why, '天平要求的原因');
has(M.BALANCE_RULES.keyPoint, '损坏', '天平要求要点');

eq(M.BALANCE_STEPS.steps.length, 3, '天平使用三步');
has(M.BALANCE_STEPS.steps[0], '水平', '第一步放水平桌面');
has(M.BALANCE_STEPS.read, '游码', '读数含游码');
has(M.BALANCE_STEPS.keyPoint, '砝码', '步骤要点砝码');

has(M.BALANCE_STRUCT.parts, '平衡螺母', '天平结构含平衡螺母');
has(M.BALANCE_STRUCT.nut, '平衡螺母', '平衡螺母说明');
has(M.BALANCE_STRUCT.dial, '分度盘', '分度盘说明');
has(M.BALANCE_STRUCT.rider, '游码', '游码说明');
str(M.BALANCE_STRUCT.keyPoint, '天平结构要点');

has(M.ELECTRONIC_BALANCE.precision, '5×10⁻¹¹', '电子天平精确度');
has(M.ELECTRONIC_BALANCE.precision, '红细胞', '精确度的形象说法');
has(M.ELECTRONIC_BALANCE.keyPoint, '称量上限', '电子天平也有称量上限');

has(M.KG_HISTORY.y1791, '1791', '千克由来 1791');
has(M.KG_HISTORY.y1791, '4 ℃', '1791 规定 4 ℃');
has(M.KG_HISTORY.y1889, '1889', '千克原器 1889');
has(M.KG_HISTORY.y1889, '原器', '国际千克原器');
has(M.KG_HISTORY.problem, '变化', '原器质量会变化');
has(M.KG_HISTORY.y2018, '2018', '千克重新定义 2018');
has(M.KG_HISTORY.early, '斤', '古代质量单位斤');
str(M.KG_HISTORY.keyPoint, '千克由来要点');

eq(M.S1_EXERCISES.length, 5, '6.1 练习 5 题');
for (const e of M.S1_EXERCISES) { ok(typeof e.no === 'number', '6.1 题号数字'); str(e.text, '6.1 题干非空'); str(e.answer, '6.1 答案非空'); }
has(M.S1_EXERCISES[0].text, '航天服', '6.1 第1题航天服');
has(M.S1_EXERCISES[1].text, '碎冰', '6.1 第2题碎冰');
has(M.S1_EXERCISES[2].text, '平衡螺母', '6.1 第3题平衡螺母');
has(M.S1_EXERCISES[4].text, '回形针', '6.1 第5题回形针');

// ============ 3. 6.2 密度 ============
has(M.MASS_VOLUME_EXPERIMENT.idea, '体积', '探究思路含体积');
has(M.MASS_VOLUME_EXPERIMENT.device, '天平', '探究器材含天平');
has(M.MASS_VOLUME_EXPERIMENT.step, '描点', '探究步骤含描点');
has(M.MASS_VOLUME_EXPERIMENT.step, '坐标纸', '探究步骤含坐标纸');
eq(M.MASS_VOLUME_EXPERIMENT.table.表头.length, 3, '探究记录表三列');
eq(M.MASS_VOLUME_EXPERIMENT.table.行.length, 5, '探究记录表五行');
has(M.MASS_VOLUME_EXPERIMENT.conclusion, '成正比', '探究结论成正比');
has(M.MASS_VOLUME_EXPERIMENT.keyPoint, '比值', '探究要点比值');

has(M.DENSITY_DEF.define, '质量与它的体积之比', '密度定义');
eq(M.DENSITY_DEF.formula, 'ρ = m/V', '密度定义式');
has(M.DENSITY_DEF.symbol, 'ρ', '密度符号');
has(M.DENSITY_DEF.unit, 'kg/m3', '密度单位 kg/m3');
has(M.DENSITY_DEF.unit, 'g/cm3', '密度单位 g/cm3');
has(M.DENSITY_DEF.unitRelation, '10³', '密度单位换算');
has(M.DENSITY_DEF.keyPoint, '物质种类', '密度由物质种类决定');
has(M.DENSITY_DEF.keyPoint, '无关', '密度与质量体积无关');

eq(M.DENSITY_TABLE_SOLID.rows.length, 10, '固体密度表十行');
eq(M.DENSITY_TABLE_LIQUID.rows.length, 6, '液体密度表六行');
eq(M.DENSITY_TABLE_GAS.rows.length, 6, '气体密度表六行');
eq(M.DENSITY_TABLE_SOLID.rows[0].物质, '金', '固体表首行金');
eq(M.DENSITY_TABLE_SOLID.rows[9].物质, '干松木', '固体表末行干松木');
has(M.DENSITY_TABLE_SOLID.rows[0].密度, '19.3×10³', '金密度 19.3');
has(M.DENSITY_TABLE_SOLID.rows[3].密度, '8.9×10³', '铜密度 8.9');
has(M.DENSITY_TABLE_SOLID.rows[6].密度, '2.6~2.8', '花岗岩给范围');
has(M.DENSITY_TABLE_SOLID.rows[7].物质, '0 ℃', '冰注明 0 ℃');
has(M.DENSITY_TABLE_SOLID.keyPoint, '胀裂', '冰比水小导致胀裂');
eq(M.DENSITY_TABLE_LIQUID.rows[0].物质, '水银', '液体表首行水银');
has(M.DENSITY_TABLE_LIQUID.rows[0].密度, '13.6×10³', '水银密度 13.6');
eq(M.DENSITY_TABLE_LIQUID.rows[5].物质, '汽油', '液体表末行汽油');
has(M.DENSITY_TABLE_LIQUID.rows[5].密度, '0.71×10³', '汽油密度 0.71');
has(M.DENSITY_TABLE_LIQUID.keyPoint, '煤油', '液体表要点提煤油');
eq(M.DENSITY_TABLE_GAS.rows[0].物质, '二氧化碳', '气体表首行二氧化碳');
has(M.DENSITY_TABLE_GAS.rows[0].密度, '1.98', '二氧化碳密度 1.98');
eq(M.DENSITY_TABLE_GAS.rows[3].物质, '一氧化碳', '气体表第四行一氧化碳');
has(M.DENSITY_TABLE_GAS.rows[3].密度, '1.25', '一氧化碳密度 1.25');
eq(M.DENSITY_TABLE_GAS.rows[5].物质, '氢气', '气体表末行氢气');
has(M.DENSITY_TABLE_GAS.keyPoint, '温度', '气体表要点温度');
has(M.DENSITY_TABLE_SOLID.title, '常温常压', '固体表条件常温常压');
has(M.DENSITY_TABLE_LIQUID.title, '常温常压', '液体表条件常温常压');
has(M.DENSITY_TABLE_GAS.title, '标准大气压', '气体表条件标准大气压');

str(M.DENSITY_EXAMPLE.question, '例题题干');
str(M.DENSITY_EXAMPLE.solve, '例题解答');
has(M.DENSITY_EXAMPLE.answer, '54', '例题答案 54 kg');

has(M.DENSITY_TEMP.law, '热胀冷缩', '温度改变密度的规律');
has(M.DENSITY_TEMP.gas, '最显著', '气体受温度影响最显著');
has(M.DENSITY_TEMP.solidLiquid, '比较小', '固体液体受影响小');
has(M.DENSITY_TEMP.waterSpecial, '4 ℃', '水在 4 ℃ 密度最大');
has(M.DENSITY_TEMP.waterSpecial, '密度最大', '水反常膨胀的表述');
has(M.DENSITY_TEMP.pipeBurst, '胀裂', '水管冻裂原因');
has(M.DENSITY_TEMP.lake, '湖底', '湖底 4 ℃');
has(M.DENSITY_TEMP.keyPoint, '只对水成立', '水的例外不可推广');

eq(M.S2_EXERCISES.length, 7, '6.2 练习 7 题');
for (const e of M.S2_EXERCISES) { ok(typeof e.no === 'number', '6.2 题号数字'); str(e.text, '6.2 题干非空'); str(e.answer, '6.2 答案非空'); }
has(M.S2_EXERCISES[0].text, '10', '6.2 第1题数据');
has(M.S2_EXERCISES[1].text, '锇', '6.2 第2题锇');
has(M.S2_EXERCISES[2].text, '澡盆', '6.2 第3题澡盆');
has(M.S2_EXERCISES[6].text, '质量越大，密度越大', '6.2 第7题错误推论');

// ============ 4. 6.3 测量液体和固体的密度 ============
has(M.CYLINDER_USE.observe, '分度值', '量筒观察含分度值');
has(M.CYLINDER_USE.reading, '相平', '量筒读数视线相平');
has(M.CYLINDER_USE.choose, '100 mL', '量筒选择 100 mL');
has(M.CYLINDER_USE.keyPoint, '分度值', '量筒要点分度值');

has(M.MEASURE_LIQUID.idea, 'ρ=m/V', '测液体思路含定义式');
has(M.MEASURE_LIQUID.keyPoint, 'm1', '测液体要点含 m1');
eq(M.MEASURE_LIQUID.table.列.length, 5, '测液体记录表五列');
has(M.MEASURE_LIQUID.table.列[0], 'm1', '第一列 m1');
has(M.MEASURE_LIQUID.table.列[2], 'm1-m2', '第三列 m1 减 m2');
has(M.MEASURE_LIQUID.keyPoint, '杯壁', '测液体要点杯壁残留');

has(M.MEASURE_SOLID.idea, '不规则', '测固体思路含不规则');
has(M.MEASURE_SOLID.volume, '浸没', '测固体体积含浸没');
has(M.MEASURE_SOLID.volume, 'V2', '测固体体积含 V2');
eq(M.MEASURE_SOLID.steps.length, 3, '测固体三步');
str(M.MEASURE_SOLID.keyPoint, '测固体要点');

has(M.RAYLEIGH.found, '1.257', '瑞利空气氮密度');
has(M.RAYLEIGH.found, '1.250', '瑞利氨中氮密度');
has(M.RAYLEIGH.year, '1894', '氩分离 1894');
has(M.RAYLEIGH.prize, '1904', '诺贝尔奖 1904');
has(M.RAYLEIGH.reason, '氩', '差异的原因是氩');
str(M.RAYLEIGH.keyPoint, '瑞利要点');

eq(M.S3_EXERCISES.length, 5, '6.3 练习 5 题');
for (const e of M.S3_EXERCISES) { ok(typeof e.no === 'number', '6.3 题号数字'); str(e.text, '6.3 题干非空'); str(e.answer, '6.3 答案非空'); }
has(M.S3_EXERCISES[0].text, '量筒', '6.3 第1题量筒');
has(M.S3_EXERCISES[1].text, '2.5 L', '6.3 第2题塑料瓶');
has(M.S3_EXERCISES[2].text, '中空', '6.3 第3题中空');
has(M.S3_EXERCISES[4].text, '牛奶', '6.3 第5题牛奶');

// ============ 5. 6.4 密度的应用 ============
has(M.USE_MASS.formula, 'm=ρV', '求质量公式');
has(M.USE_MASS.example, '碑心石', '求质量例子碑心石');
has(M.USE_MASS.example, '119.3', '碑心石 119.3 t');
has(M.USE_MASS.keyPoint, '庞大', '求质量的用途');

has(M.USE_VOLUME.formula, 'V=m/ρ', '求体积公式');
has(M.USE_VOLUME.example, '金箔', '求体积例子金箔');
has(M.USE_VOLUME.example, '3.5', '金箔面积 3.5 m2');
has(M.USE_VOLUME.keyPoint, '不规则', '求体积的用途');

has(M.USE_IDENTIFY.method, '密度', '鉴别方法');
has(M.USE_IDENTIFY.example, '铅球', '鉴别例子铅球');
has(M.USE_IDENTIFY.caveat, '煤油', '鉴别的注意煤油');
has(M.USE_IDENTIFY.keyPoint, '不能单独定论', '鉴别不能单独定论');
has(M.USE_IDENTIFY.caveat, '多种', '鉴别要多种方法并用');

has(M.USE_SOCIETY.sample, '样品', '社会生活取样品');
has(M.USE_SOCIETY.food, '牛奶', '鉴定牛奶');
has(M.USE_SOCIETY.material, '材料', '选材料');
str(M.USE_SOCIETY.keyPoint, '社会生活要点');

has(M.MATERIAL_HISTORY.stone, '石器', '材料史石器');
has(M.MATERIAL_HISTORY.bronze, '青铜', '材料史青铜');
has(M.MATERIAL_HISTORY.iron, '铁器', '材料史铁器');
has(M.MATERIAL_HISTORY.steel, '钢', '材料史钢铁');
has(M.MATERIAL_HISTORY.new, '半导体', '新材料半导体');
has(M.MATERIAL_HISTORY.aerogel, '气凝胶', '气凝胶');
has(M.MATERIAL_HISTORY.keyPoint, '三大支柱', '材料是三大支柱');

eq(M.S4_EXERCISES.length, 5, '6.4 练习 5 题');
for (const e of M.S4_EXERCISES) { ok(typeof e.no === 'number', '6.4 题号数字'); str(e.text, '6.4 题干非空'); str(e.answer, '6.4 答案非空'); }
has(M.S4_EXERCISES[0].text, '卡车', '6.4 第1题卡车');
has(M.S4_EXERCISES[1].text, '铜线', '6.4 第2题铜线');
has(M.S4_EXERCISES[2].text, '铝箔', '6.4 第3题铝箔');
has(M.S4_EXERCISES[4].text, '铁牛', '6.4 第5题黄河铁牛');

eq(M.REVIEW_EXERCISES.length, 9, '复习与提高 9 题');
for (const e of M.REVIEW_EXERCISES) { ok(typeof e.no === 'number', '复习题号数字'); str(e.text, '复习题干非空'); str(e.answer, '复习答案非空'); }
has(M.REVIEW_EXERCISES[1].text, '731', '复习第2题嫦娥五号');
has(M.REVIEW_EXERCISES[2].text, '干冰', '复习第3题干冰');
has(M.REVIEW_EXERCISES[7].text, '钢管', '复习第8题钢管');
has(M.REVIEW_EXERCISES[8].text, '绿豆', '复习第9题绿豆');

// ============ 6. 查询函数 ============
lf('三层划分', '本章三层划分', ['质量层', '密度层', '应用层']);
lf('质量层', '质量层', ['千克']);
lf('密度层', '密度层', ['密度']);
lf('应用层', '应用层', ['ρ', '反解']);
lf('鉴别物质', '应用层', ['ρ']);
lf('测密度', '密度层', ['m']);
lf('天平', '质量层', ['质量']);
lf('质量', '质量层', ['千克']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}

q4('massOf', '质量不变', '质量的不变性', ['形状', '物态', '位置']);
q4('massOf', '碎冰', '质量的不变性', ['不变']);
q4('massOf', '千克', '质量的单位', ['kg']);
q4('massOf', '单位换算', '质量的单位', ['10⁻³']);
q4('massOf', '什么是质量', '质量的定义', ['所含物质']);
q4('massOf', '质量', '质量总述', ['属性']);
qe('massOf', 'xyz', '未匹配到质量内容');

q4('balanceOf', '平衡螺母怎么调', '天平的调平衡', ['指针', '平衡螺母']);
q4('balanceOf', '指针偏右', '天平的调平衡', ['左']);
q4('balanceOf', '结构', '托盘天平的结构', ['平衡螺母']);
q4('balanceOf', '游码', '托盘天平的结构', ['游码']);
q4('balanceOf', '使用步骤', '托盘天平的使用步骤', ['砝码']);
q4('balanceOf', '读数', '托盘天平的使用步骤', ['游码']);
q4('balanceOf', '注意事项', '托盘天平的使用要求', ['称量']);
q4('balanceOf', '镊子', '托盘天平的使用要求', ['镊子']);
q4('balanceOf', '电子天平', '电子天平', ['5×10⁻¹¹']);
q4('balanceOf', '天平', '托盘天平总述', ['质量']);
qe('balanceOf', 'xyz', '未匹配到天平内容');

q4('densityOf', '密度公式', '密度的公式', ['ρ']);
q4('densityOf', 'ρ=m/V', '密度的公式', ['m']);
q4('densityOf', '单位', '密度的单位', ['kg/m3']);
q4('densityOf', '1 g/cm3', '密度的单位', ['10³']);
q4('densityOf', '什么是密度', '密度的定义', ['体积之比']);
q4('densityOf', '决定因素', '密度的决定因素', ['种类']);
q4('densityOf', '质量越大密度越大', '密度的决定因素', ['无关']);
q4('densityOf', '密度', '密度总述', ['体积之比']);
qe('densityOf', 'xyz', '未匹配到密度内容');

q4('tableOf', '表6.1-1', '表6.1-1 一些物体的质量', ['大头针']);
q4('tableOf', '蓝鲸', '表6.1-1 一些物体的质量', ['1.8×10⁵']);
q4('tableOf', '金的密度', '表6.2-1 一些固体的密度（常温常压）', ['19.3×10³']);
q4('tableOf', '固体的密度', '表6.2-1 一些固体的密度（常温常压）', ['干松木']);
q4('tableOf', '银的密度', '表6.2-1 一些固体的密度（常温常压）', ['10.5×10³']);
q4('tableOf', '水银的密度', '表6.2-2 一些液体的密度（常温常压）', ['13.6×10³']);
q4('tableOf', '水的密度', '表6.2-2 一些液体的密度（常温常压）', ['1.0×10³']);
q4('tableOf', '液体的密度', '表6.2-2 一些液体的密度（常温常压）', ['汽油']);
q4('tableOf', '二氧化碳的密度', '表6.2-3 一些气体的密度（0 ℃，标准大气压）', ['1.98']);
q4('tableOf', '一氧化碳的密度', '表6.2-3 一些气体的密度（0 ℃，标准大气压）', ['1.25']);
q4('tableOf', '气体的密度', '表6.2-3 一些气体的密度（0 ℃，标准大气压）', ['氢气']);
q4('tableOf', '干冰的密度', '干冰的密度', ['1.56×10³']);
q4('tableOf', '密度表', '本章的三张密度表', ['表6.2-1']);
q4('tableOf', '表', '本章的表', ['表6.1-1']);
qe('tableOf', 'xyz', '未匹配到表格内容');
eq(M.tableOf('水银的密度').对象, '表6.2-2 一些液体的密度（常温常压）', 'tableOf 水银不被银抢');
eq(M.tableOf('银的密度').对象, '表6.2-1 一些固体的密度（常温常压）', 'tableOf 银仍归固体表');
eq(M.tableOf('干冰的密度').对象, '干冰的密度', 'tableOf 干冰不被冰抢');
eq(M.tableOf('冰的密度').对象, '表6.2-1 一些固体的密度（常温常压）', 'tableOf 冰仍归固体表');

q4('tempOf', '4 ℃', '水的反常膨胀', ['密度最大']);
q4('tempOf', '水的反常膨胀', '水的反常膨胀', ['4 ℃']);
q4('tempOf', '水管冻裂', '水管为什么会被冻裂', ['体积']);
q4('tempOf', '气体的密度受温度影响', '各类物质密度受温度的影响', ['最显著']);
q4('tempOf', '热胀冷缩', '各类物质密度受温度的影响', ['气体']);
q4('tempOf', '温度', '温度与密度的关系', ['密度']);
qe('tempOf', 'xyz', '未匹配到密度与温度内容');

q4('measureOf', '量筒读数', '量筒的使用', ['视线']);
q4('measureOf', '视线', '量筒的使用', ['相平']);
q4('measureOf', '分度值', '量筒的使用', ['精确']);
q4('measureOf', '盐水的密度', '测量液体的密度', ['m1']);
q4('measureOf', '牛奶', '测量液体的密度', ['质量']);
q4('measureOf', '石块的密度', '测量固体的密度', ['V2']);
q4('measureOf', '排水法', '测量固体的密度', ['V2']);
q4('measureOf', '怎么测密度', '测量密度的一般思路', ['ρ']);
q4('measureOf', '测', '测量密度总述', ['量筒']);
qe('measureOf', 'xyz', '未匹配到测量密度内容');

q4('applyOf', '求质量', '利用密度求质量', ['m=ρV']);
q4('applyOf', '碑心石', '利用密度求质量', ['119.3']);
q4('applyOf', 'm=ρV', '利用密度求质量', ['质量']);
q4('applyOf', '求体积', '利用密度求体积', ['V=m/ρ']);
q4('applyOf', '金箔', '利用密度求体积', ['3.5']);
q4('applyOf', '鉴别物质', '利用密度鉴别物质', ['密度']);
q4('applyOf', '是不是纯铅', '利用密度鉴别物质', ['铅']);
q4('applyOf', '选材料', '利用密度选材料', ['密度']);
q4('applyOf', '碳纤维', '利用密度选材料', ['叶片']);
q4('applyOf', '密度有什么用', '密度的应用总述', ['质量']);
qe('applyOf', 'xyz', '未匹配到密度应用内容');

q4('historyOf', '千克的由来', '质量单位千克的由来', ['1791']);
q4('historyOf', '千克原器', '质量单位千克的由来', ['1889']);
q4('historyOf', '1791', '质量单位千克的由来', ['4 ℃']);
q4('historyOf', '瑞利', '瑞利发现氩', ['1.257']);
q4('historyOf', '氩', '瑞利发现氩', ['1894']);
q4('historyOf', '诺贝尔', '瑞利发现氩', ['1904']);
q4('historyOf', '材料与社会发展', '材料与社会发展', ['三大支柱']);
q4('historyOf', '气凝胶', '材料与社会发展', ['密度最小']);
q4('historyOf', '历史', '本章的科学史', ['千克']);
qe('historyOf', 'xyz', '未匹配到科学史内容');
eq(M.historyOf('斤').对象, '质量单位千克的由来', 'historyOf 斤');
eq(M.historyOf('两').对象, '质量单位千克的由来', 'historyOf 两');
eq(M.historyOf('磅').对象, '质量单位千克的由来', 'historyOf 磅');
ok(M.historyOf('两个物体').说明 !== undefined, 'historyOf 两个物体不落千克由来');

q4('formulaOf', '单位换算', '质量与密度单位的换算', ['10⁻³']);
q4('formulaOf', '1 g/cm3', '质量与密度单位的换算', ['10³']);
q4('formulaOf', 'm=ρV', '求质量的公式', ['质量']);
q4('formulaOf', 'V=m/ρ', '求体积的公式', ['体积']);
q4('formulaOf', 'ρ=m/V', '密度的公式', ['密度']);
q4('formulaOf', '例题', '本章例题', ['铝棒']);
q4('formulaOf', '铝棒', '本章例题', ['54']);
q4('formulaOf', '公式', '本章的公式', ['ρ']);
qe('formulaOf', 'xyz', '未匹配到公式内容');

q4('experimentOf', '质量与体积的关系', '探究物质的质量与体积的关系', ['正比']);
q4('experimentOf', '铝块', '探究物质的质量与体积的关系', ['体积']);
q4('experimentOf', '盐水', '测量盐水的密度', ['m1']);
q4('experimentOf', '石块', '测量小石块的密度', ['排水']);
q4('experimentOf', '排水', '测量小石块的密度', ['V2']);
q4('experimentOf', '托盘天平', '用托盘天平测量物体的质量', ['砝码']);
q4('experimentOf', '实验', '本章的实验', ['天平']);
qe('experimentOf', 'xyz', '未匹配到实验内容');

q4('exerciseOf', '6.1', '6.1 练习与应用', ['航天服']);
q4('exerciseOf', '6.2', '6.2 练习与应用', ['密度']);
q4('exerciseOf', '6.3', '6.3 练习与应用', ['量筒']);
q4('exerciseOf', '6.4', '6.4 练习与应用', ['m=ρV']);
q4('exerciseOf', '复习与提高', '复习与提高', ['题']);
q4('exerciseOf', '练习', '本章的习题', ['6.1']);
q4('exerciseOf', '题', '本章的习题', ['6.1']);
qe('exerciseOf', 'xyz', '未匹配到习题');
ok(M.exerciseOf('温度升高的问题').说明 !== undefined, 'exerciseOf 问题不落习题');

for (const f of ['layerOf', 'massOf', 'balanceOf', 'densityOf', 'tableOf', 'tempOf', 'measureOf', 'applyOf', 'historyOf', 'formulaOf', 'experimentOf', 'exerciseOf', 'termOf', 'numberOf', 'trapOf']) {
  eq(M[f](''), null, f + ' 空串返回 null');
  eq(M[f](null), null, f + ' null 返回 null');
  eq(M[f]('   '), null, f + ' 纯空白返回 null');
}

const TERM_CASES = [
  ['质量', '质量'],
  ['千克', '千克'],
  ['天平', '天平'],
  ['托盘天平', '托盘天平'],
  ['称量', '称量'],
  ['砝码', '砝码'],
  ['游码', '游码'],
  ['平衡螺母', '平衡螺母'],
  ['分度盘', '分度盘'],
  ['密度', '密度'],
  ['量筒', '量筒'],
  ['分度值', '分度值'],
  ['千克原器', '千克原器'],
  ['电子天平', '电子天平'],
  ['质量与体积之比', '质量与体积之比'],
  ['热胀冷缩', '热胀冷缩'],
  ['水的反常膨胀', '水的反常膨胀'],
  ['鉴别物质', '鉴别物质'],
  ['气凝胶', '气凝胶'],
  ['不规则固体', '不规则固体'],
  ['密度表', '密度表'],
  ['正比', '正比'],
  ['单位体积的质量', '单位体积的质量'],
  ['排水法', '排水法'],
  ['合金', '合金'],
];
eq(TERM_CASES.length, 25, 'termOf 用例 25 条');
eq(M.TERM_LIST.length, 25, 'TERM_LIST 25 条');
for (const [q, t] of TERM_CASES) {
  const r = M.termOf(q);
  if (r === null) { ok(false, 'termOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, t, 'termOf(' + q + ') 术语');
  str(r.定义, 'termOf(' + q + ') 定义非空');
  str(r.要点, 'termOf(' + q + ') 要点非空');
  str(r.注意, 'termOf(' + q + ') 注意非空');
}
has(M.termOf('质量').定义, '所含物质的多少', 'termOf(质量) 定义');
has(M.termOf('密度').定义, '体积之比', 'termOf(密度) 定义');
has(M.termOf('水的反常膨胀').定义, '4 ℃', 'termOf(水的反常膨胀) 定义');
has(M.termOf('水的反常膨胀').注意, '只对水成立', 'termOf(水的反常膨胀) 注意');
has(M.termOf('排水法').要点, 'V', 'termOf(排水法) 要点');
has(M.termOf('气凝胶').定义, '密度最小的固体', 'termOf(气凝胶) 定义');
has(M.termOf('气凝胶').注意, '航空航天', 'termOf(气凝胶) 注意');
has(M.termOf('千克原器').注意, '变化', 'termOf(千克原器) 注意');
{
  const r = M.termOf('xyz');
  eq(keysOf(r), TE, 'termOf 未命中键序列');
  eq(r.术语, null, 'termOf 未命中术语为 null');
  has(r.说明, '未匹配到本章术语', 'termOf 未命中说明');
}

const NUM_CASES = [
  ['质量的基本单位', '千克（kg）'],
  ['1 g 合多少千克', '10⁻³ kg'],
  ['1 mg 合多少克', '10⁻³ g'],
  ['1 mg 合多少千克', '10⁻⁶ kg'],
  ['1 t 合多少千克', '10³ kg'],
  ['大头针的质量', '约8.0×10⁻⁵ kg'],
  ['A4打印纸的质量', '约4×10⁻³ kg'],
  ['鸡蛋的质量', '约5×10⁻² kg'],
  ['排球的质量', '约2.6×10⁻¹ kg'],
  ['蓝鲸的质量', '可达1.8×10⁵ kg'],
  ['超大的集装箱船的质量', '可达2.3×10⁸ kg'],
  ['地球的质量', '约6.0×10²⁴ kg'],
  ['太阳的质量', '约2.0×10³⁰ kg'],
  ['电子天平能反映的最小质量', '5×10⁻¹¹ kg'],
  ['1791 年规定的纯水温度', '4 ℃'],
  ['1791 年规定的纯水体积', '1 dm3'],
  ['国际千克原器被批准的年份', '1889 年'],
  ['国际千克原器减少的质量', '约5×10⁻⁵ g'],
  ['千克被重新定义的年份', '2018 年'],
  ['1 g/cm3 合多少 kg/m3', '1×10³ kg/m3'],
  ['金的密度', '19.3×10³ kg/m3'],
  ['铅的密度', '11.3×10³ kg/m3'],
  ['银的密度', '10.5×10³ kg/m3'],
  ['铜的密度', '8.9×10³ kg/m3'],
  ['铁的密度', '7.9×10³ kg/m3'],
  ['铝的密度', '2.7×10³ kg/m3'],
  ['花岗岩的密度', '(2.6~2.8)×10³ kg/m3'],
  ['冰的密度', '0.9×10³ kg/m3'],
  ['蜡的密度', '0.9×10³ kg/m3'],
  ['干松木的密度', '0.5×10³ kg/m3'],
  ['水银的密度', '13.6×10³ kg/m3'],
  ['硫酸的密度', '1.8×10³ kg/m3'],
  ['海水的密度', '1.03×10³ kg/m3'],
  ['纯水的密度', '1.0×10³ kg/m3'],
  ['酒精的密度', '0.8×10³ kg/m3'],
  ['汽油的密度', '0.71×10³ kg/m3'],
  ['二氧化碳的密度', '1.98 kg/m3'],
  ['氧气的密度', '1.43 kg/m3'],
  ['空气的密度', '1.29 kg/m3'],
  ['一氧化碳的密度', '1.25 kg/m3'],
  ['氦气的密度', '0.18 kg/m3'],
  ['氢气的密度', '0.09 kg/m3'],
  ['水密度最大的温度', '4 ℃'],
  ['例题铝棒的直径', '0.1 m'],
  ['例题铝棒的长度', '2.5 m'],
  ['例题铝棒的体积', '0.02 m3'],
  ['例题铝棒的质量', '54 kg'],
  ['碑心石的长', '14.7 m'],
  ['碑心石的宽', '2.9 m'],
  ['碑心石的厚', '1.0 m'],
  ['碑心石的体积', '42.6 m3'],
  ['碑心石的质量', '119.3 t'],
  ['金箔的厚度', '0.15 μm'],
  ['10 g 黄金能修缮的面积', '3.5 m2'],
  ['铅球的质量', '4 kg'],
  ['铅球的体积', '0.57 dm3'],
  ['铅球算出的密度', '7.0×10³ kg/m3'],
  ['瑞利测的空气氮密度', '1.2572 kg/m3'],
  ['瑞利测的氨中氮密度', '1.2505 kg/m3'],
  ['氩被分离出来的年份', '1894 年'],
  ['瑞利获诺贝尔奖的年份', '1904 年'],
  ['嫦娥五号带回月球样品的质量', '1731 g'],
  ['干冰的密度', '1.56×10³ kg/m3'],
];
eq(NUM_CASES.length, 63, 'numberOf 用例 63 条');
eq(M.NUM_LIST.length, 63, 'NUM_LIST 63 条');
for (const [q, v] of NUM_CASES) {
  const r = M.numberOf(q);
  if (r === null) { ok(false, 'numberOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.数值, v, 'numberOf(' + q + ') 数值');
  str(r.含义, 'numberOf(' + q + ') 含义非空');
  str(r.注意, 'numberOf(' + q + ') 注意非空');
}
// 易互吃的数值对
eq(M.numberOf('冰的密度').数值, '0.9×10³ kg/m3', 'numberOf 冰与蜡同值但对象独立');
eq(M.numberOf('蜡的密度').数值, '0.9×10³ kg/m3', 'numberOf 蜡独立');
eq(M.numberOf('金的密度').数值, '19.3×10³ kg/m3', 'numberOf 金独立');
eq(M.numberOf('银的密度').数值, '10.5×10³ kg/m3', 'numberOf 银独立');
eq(M.numberOf('水银的密度').数值, '13.6×10³ kg/m3', 'numberOf 水银独立');
eq(M.numberOf('1791 年规定的纯水温度').数值, '4 ℃', 'numberOf 4 ℃ 两处独立一');
eq(M.numberOf('水密度最大的温度').数值, '4 ℃', 'numberOf 4 ℃ 两处独立二');
eq(M.numberOf('1 g 合多少千克').数值, '10⁻³ kg', 'numberOf 10⁻³ kg 独立');
eq(M.numberOf('1 mg 合多少克').数值, '10⁻³ g', 'numberOf 10⁻³ g 独立');
eq(M.numberOf('1 mg 合多少千克').数值, '10⁻⁶ kg', 'numberOf 10⁻⁶ kg 独立');
eq(M.numberOf('碑心石的体积').数值, '42.6 m3', 'numberOf 42.6 独立');
eq(M.numberOf('碑心石的质量').数值, '119.3 t', 'numberOf 119.3 独立');
eq(M.numberOf('例题铝棒的质量').数值, '54 kg', 'numberOf 54 kg 独立');
// 数值反查
eq(M.numberOf('1894 年').对象, '氩被分离出来的年份', 'numberOf 由 1894 反查');
eq(M.numberOf('2018 年').对象, '千克被重新定义的年份', 'numberOf 由 2018 反查');
{
  const r = M.numberOf('xyz');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.对象, null, 'numberOf 未命中对象为 null');
  has(r.说明, '未匹配到本章数值', 'numberOf 未命中说明');
}
eq(M.trapOf('xyz'), null, 'trapOf 未匹配返回 null');

// ============ 7. TRAPS 100 条全量校验 ============
{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_MASS.length, 34, 'TRAPS_MASS 34 条');
  eq(M.TRAPS_DENSITY.length, 33, 'TRAPS_DENSITY 33 条');
  eq(M.TRAPS_APPLY.length, 33, 'TRAPS_APPLY 33 条');
  eq(T.filter((t) => t.a === '对').length, 70, 'TRAPS 判对 70 条');
  eq(T.filter((t) => t.a === '错').length, 30, 'TRAPS 判错 30 条');
  eq(M.TRAPS_MASS.filter((t) => t.a === '对').length, 24, 'MASS 判对 24 条');
  eq(M.TRAPS_DENSITY.filter((t) => t.a === '对').length, 23, 'DENSITY 判对 23 条');
  eq(M.TRAPS_APPLY.filter((t) => t.a === '对').length, 23, 'APPLY 判对 23 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(92))).length, 0, 'TRAPS why 无反斜杠');
  eq(T.filter((t) => t.a !== '对' && t.a !== '错').length, 0, 'TRAPS a 只取对或错');
  eq(T.filter((t) => t.ok !== (t.a === '对')).length, 0, 'TRAPS ok 与 a 一致');
  eq(T.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, 'TRAPS 字段集合固定为 q,a,why,ok');
  eq(T.filter((t) => typeof t.q !== 'string' || !t.q.trim()).length, 0, 'TRAPS 题干非空');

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

  {
    const first = T[0];
    eq(NQ(M.trapOf(first.q).q), NQ(first.q), 'trapOf 一级精确匹配');
    const sub = NQ(first.q).slice(0, 6);
    ok(M.trapOf(sub) !== null, 'trapOf 二级题干包含子串命中');
  }
}

for (const [name, group] of [['TRAPS_MASS', M.TRAPS_MASS], ['TRAPS_DENSITY', M.TRAPS_DENSITY], ['TRAPS_APPLY', M.TRAPS_APPLY]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

// ============ 8. 汇总 ============
const total = pass + fails.length;
console.log('八上第六章 质量与密度 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
