import * as M from './phys_8a_u3.mjs';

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

/* ===== 0. 导出清单与函数类型 ===== */

eq(typeof M.layerOf, 'function', 'layerOf 是函数');
eq(typeof M.temperatureOf, 'function', 'temperatureOf 是函数');
eq(typeof M.thermUseOf, 'function', 'thermUseOf 是函数');
eq(typeof M.meltOf, 'function', 'meltOf 是函数');
eq(typeof M.vaporOf, 'function', 'vaporOf 是函数');
eq(typeof M.sublimateOf, 'function', 'sublimateOf 是函数');
eq(typeof M.changeOf, 'function', 'changeOf 是函数');
eq(typeof M.formulaOf, 'function', 'formulaOf 是函数');
eq(typeof M.experimentOf, 'function', 'experimentOf 是函数');
eq(typeof M.practiceOf, 'function', 'practiceOf 是函数');
eq(typeof M.waterOf, 'function', 'waterOf 是函数');
eq(typeof M.termOf, 'function', 'termOf 是函数');
eq(typeof M.numberOf, 'function', 'numberOf 是函数');
eq(typeof M.exerciseOf, 'function', 'exerciseOf 是函数');
eq(typeof M.trapOf, 'function', 'trapOf 是函数');

arr(M.TRAPS, 'TRAPS 是非空数组');
arr(M.TRAPS_TEMP, 'TRAPS_TEMP 是非空数组');
arr(M.TRAPS_CHANGE, 'TRAPS_CHANGE 是非空数组');
arr(M.TRAPS_APPLY, 'TRAPS_APPLY 是非空数组');
arr(M.TERM_LIST, 'TERM_LIST 是非空数组');
arr(M.NUM_LIST, 'NUM_LIST 是非空数组');
eq(M.Q4F.join(','), Q4K, 'Q4F 四字段');
eq(M.LFF.join(','), LFK, 'LFF 四字段');
eq(M.TF.join(','), TK, 'TF 四字段');
eq(M.NMF.join(','), NMK, 'NMF 四字段');

/* ===== 1. 章扉页与骨架 ===== */

eq(M.UNIT_OPENING.book, '八年级上册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING.chapter, '第三章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING.title, '物态变化', 'UNIT_OPENING 标题');
eq(M.UNIT_OPENING.sections.length, 5, 'UNIT_OPENING 五节');
eq(M.UNIT_OPENING.sections.map((x) => x.no).join(','), '3.1,3.2,3.3,3.4,3.5', 'UNIT_OPENING 节号顺序');
eq(M.UNIT_OPENING.sections[0].name, '温度', 'UNIT_OPENING 3.1 名');
eq(M.UNIT_OPENING.sections[1].name, '熔化和凝固', 'UNIT_OPENING 3.2 名');
eq(M.UNIT_OPENING.sections[2].name, '汽化和液化', 'UNIT_OPENING 3.3 名');
eq(M.UNIT_OPENING.sections[3].name, '升华和凝华', 'UNIT_OPENING 3.4 名');
has(M.UNIT_OPENING.sections[4].name, '探索厨房中的物态变化问题', 'UNIT_OPENING 3.5 名');
has(M.UNIT_OPENING.intro.hook, '银装素裹', 'UNIT_OPENING 引入');
has(M.UNIT_OPENING.intro.question, '几种状态', 'UNIT_OPENING 问题');
eq(M.UNIT_OPENING.page_start, 57, 'UNIT_OPENING 起始书页');
eq(M.UNIT_OPENING.page_end, 86, 'UNIT_OPENING 结束书页');

has(M.UNIT_SKELETON.chain, '冷热怎么量', 'UNIT_SKELETON 链条第一环');
has(M.UNIT_SKELETON.chain, '固液怎么变', 'UNIT_SKELETON 链条第二环');
has(M.UNIT_SKELETON.chain, '液气怎么变', 'UNIT_SKELETON 链条第三环');
has(M.UNIT_SKELETON.chain, '固气怎么变', 'UNIT_SKELETON 链条第四环');
eq(M.UNIT_SKELETON.sections.length, 5, 'UNIT_SKELETON 五节');
eq(M.UNIT_SKELETON.sections.map((x) => x.layer).join(','), '测量层,变化层,变化层,变化层,应用层', 'UNIT_SKELETON 层归属');
has(M.UNIT_SKELETON.singleCriterion, '三个问题', 'UNIT_SKELETON 单一判据');

eq(M.CONCEPT_MAP.center, '物态变化', 'CONCEPT_MAP 中心');
eq(M.CONCEPT_MAP.branches.length, 4, 'CONCEPT_MAP 四个分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.name).join(','), '温度,固液之间,液气之间,固气之间', 'CONCEPT_MAP 分支名');
for (const b of M.CONCEPT_MAP.branches) arr(b.children, 'CONCEPT_MAP 分支 ' + b.name + ' 有子项');

/* ===== 2. 3.1 温度 ===== */

eq(M.S1_INTRO.no, '3.1', 'S1_INTRO 节号');
has(M.S1_INTRO.question, '温水', 'S1_INTRO 问题');
has(M.S1_INTRO.moral, '仅凭感觉是不行的', 'S1_INTRO 结论');

has(M.TEMPERATURE.define, '冷热程度', 'TEMPERATURE 定义');
has(M.TEMPERATURE.define, 'temperature', 'TEMPERATURE 英文');
has(M.TEMPERATURE.why, '两只手指', 'TEMPERATURE 理由');

has(M.THERMOMETER.principle, '热胀冷缩', 'THERMOMETER 原理');
has(M.THERMOMETER.principle, '酒精', 'THERMOMETER 酒精');
has(M.THERMOMETER.principle, '煤油', 'THERMOMETER 煤油');
eq(M.THERMOMETER.types.length, 3, 'THERMOMETER 三种温度计');
eq(M.THERMOMETER.types.map((x) => x.name).join(','), '实验室用温度计,寒暑表,电子数显温度表', 'THERMOMETER 种类名');
has(M.THERMOMETER.reading, '测量的范围', 'THERMOMETER 量程');
has(M.THERMOMETER.reading, '分度值', 'THERMOMETER 分度值');
has(M.THERMOMETER.homemade, '细管', 'THERMOMETER 自制细管');

has(M.CELSIUS.symbol, '°C', 'CELSIUS 符号');
has(M.CELSIUS.define, '冰水混合物', 'CELSIUS 定标下点');
has(M.CELSIUS.define, '沸水', 'CELSIUS 定标上点');
has(M.CELSIUS.define, '100 个等份', 'CELSIUS 等份数');
has(M.CELSIUS.reading, '负 53 摄氏度', 'CELSIUS 零下读法');
eq(M.CELSIUS.extremes.length, 3, 'CELSIUS 三个极值');
has(M.CELSIUS.extremes[0].value, '10⁷', 'CELSIUS 氢弹');
has(M.CELSIUS.extremes[1].value, '6 000', 'CELSIUS 太阳表面');
has(M.CELSIUS.extremes[2].value, '-196', 'CELSIUS 液氮');
has(M.CELSIUS.safety, '防冻手套', 'CELSIUS 液氮安全');

eq(M.THERMOMETER_USE.rules.length, 3, 'THERMOMETER_USE 三条要点');
has(M.THERMOMETER_USE.rules[0].rule, '全部浸入', 'THERMOMETER_USE 要点1');
has(M.THERMOMETER_USE.rules[0].rule, '容器底或容器壁', 'THERMOMETER_USE 要点1 禁止项');
has(M.THERMOMETER_USE.rules[1].rule, '示数稳定', 'THERMOMETER_USE 要点2');
has(M.THERMOMETER_USE.rules[2].rule, '液面相平', 'THERMOMETER_USE 要点3');
has(M.THERMOMETER_USE.fridgeTask, '冷藏室', 'THERMOMETER_USE 冰箱任务');

has(M.THERMOMETER_TYPES.bodyPrinciple, '狭道', 'THERMOMETER_TYPES 狭道');
has(M.THERMOMETER_TYPES.bodyShake, '用力向下甩', 'THERMOMETER_TYPES 甩');
has(M.THERMOMETER_TYPES.bodyShake, '其他温度计不允许甩', 'THERMOMETER_TYPES 其他不许甩');
has(M.THERMOMETER_TYPES.bodyRange, '35~42', 'THERMOMETER_TYPES 体温计范围');
has(M.THERMOMETER_TYPES.electronic, '20 世纪 70 年代', 'THERMOMETER_TYPES 电子体温计年代');
has(M.THERMOMETER_TYPES.infrared, '非接触式', 'THERMOMETER_TYPES 非接触');
has(M.THERMOMETER_TYPES.thermocouple, '热电偶温度计', 'THERMOMETER_TYPES 热电偶');
has(M.THERMOMETER_TYPES.radiation, '光学方法', 'THERMOMETER_TYPES 辐射温度计');

eq(M.S1_EXERCISES.length, 6, 'S1_EXERCISES 六题');
has(M.S1_EXERCISES[0].text, '自制温度计', 'S1 习题1');
has(M.S1_EXERCISES[3].text, '双金属片', 'S1 习题4');
has(M.S1_EXERCISES[4].text, '273.15', 'S1 习题5 热力学温度');
has(M.S1_EXERCISES[5].text, '电子体温计', 'S1 习题6');

/* ===== 3. 3.2 熔化和凝固 ===== */

eq(M.S2_INTRO.no, '3.2', 'S2_INTRO 节号');
has(M.S2_INTRO.question, '钢水', 'S2_INTRO 引入钢水');

has(M.STATE_CHANGE.threeStates, '固态', 'STATE_CHANGE 三态');
has(M.STATE_CHANGE.define, '物态变化', 'STATE_CHANGE 定义');
eq(M.STATE_CHANGE.sixKinds.length, 6, 'STATE_CHANGE 六种变化');
eq(M.STATE_CHANGE.sixKinds.join(','), '熔化,凝固,汽化,液化,升华,凝华', 'STATE_CHANGE 六种名');

has(M.MELT_FREEZE.meltDefine, '固态变成液态', 'MELT_FREEZE 熔化定义');
has(M.MELT_FREEZE.meltDefine, 'melting', 'MELT_FREEZE 熔化英文');
has(M.MELT_FREEZE.freezeDefine, '液态变成固态', 'MELT_FREEZE 凝固定义');
has(M.MELT_FREEZE.freezeDefine, 'solidification', 'MELT_FREEZE 凝固英文');
has(M.MELT_FREEZE.phenomenon, '温度并没有升高', 'MELT_FREEZE 现象');

has(M.MELT_EXPERIMENT.experiment, '海波', 'MELT_EXPERIMENT 海波');
has(M.MELT_EXPERIMENT.experiment, '石蜡', 'MELT_EXPERIMENT 石蜡');
has(M.MELT_EXPERIMENT.procedure, '40 °C', 'MELT_EXPERIMENT 计时起点');
has(M.MELT_EXPERIMENT.procedure, '每隔 1 min', 'MELT_EXPERIMENT 记录间隔');
has(M.MELT_EXPERIMENT.conclusion, '熔化时温度保持不变', 'MELT_EXPERIMENT 海波平台');
has(M.MELT_EXPERIMENT.conclusion, '石蜡在熔化过程中温度不断升高', 'MELT_EXPERIMENT 石蜡无平台');
has(M.MELT_EXPERIMENT.imageMethod, '图像', 'MELT_EXPERIMENT 图像法');

has(M.CRYSTAL.crystalDefine, '固定的熔化温度', 'CRYSTAL 晶体定义');
has(M.CRYSTAL.crystalDefine, 'crystal', 'CRYSTAL 晶体英文');
has(M.CRYSTAL.meltPoint, '熔点', 'CRYSTAL 熔点');
has(M.CRYSTAL.amorphousDefine, '没有固定的熔化温度', 'CRYSTAL 非晶体定义');
has(M.CRYSTAL.freezePoint, '凝固点', 'CRYSTAL 凝固点');
has(M.CRYSTAL.sameValue, '凝固点和它的熔点相同', 'CRYSTAL 熔点等于凝固点');
has(M.CRYSTAL.amorphousFreeze, '没有固定的凝固温度', 'CRYSTAL 非晶体无凝固点');
eq(M.CRYSTAL.examples.crystal.length, 3, 'CRYSTAL 晶体三例');
eq(M.CRYSTAL.examples.amorphous.length, 3, 'CRYSTAL 非晶体三例');

eq(M.TABLE_3_2_1_MELT.rows.length, 0, 'TABLE_3_2_1 表体为空');
eq(M.TABLE_3_2_1_MELT.orphanValues.length, 5, 'TABLE_3_2_1 五个孤儿数值');
has(M.TABLE_3_2_1_MELT.caveat, 'R-C29', 'TABLE_3_2_1 标了 caveat 依据');
has(M.TABLE_3_2_1_MELT.caveat, '行名', 'TABLE_3_2_1 caveat 说明行名丢失');

has(M.MELT_HEAT.crystalMelt, '吸热', 'MELT_HEAT 晶体熔化吸热');
has(M.MELT_HEAT.crystalFreeze, '放热', 'MELT_HEAT 晶体凝固放热');
has(M.MELT_HEAT.amorphousHeat, '温度改变', 'MELT_HEAT 非晶体温度改变');
has(M.MELT_HEAT.iceDrink, '熔化成水的过程中吸热', 'MELT_HEAT 加冰');
has(M.MELT_HEAT.cellar, '凝固成冰时放出的热', 'MELT_HEAT 菜窖');
eq(M.MELT_HEAT.rule, '熔化吸热，凝固放热。', 'MELT_HEAT 口诀逐字');

eq(M.S2_EXERCISES.length, 5, 'S2_EXERCISES 五题');
has(M.S2_EXERCISES[0].text, '时间间隔过长', 'S2 习题1');
has(M.S2_EXERCISES[1].text, '晶体', 'S2 习题2');
has(M.S2_EXERCISES[4].text, '混合液体', 'S2 习题5 混合液');

/* ===== 4. 3.3 汽化和液化 ===== */

eq(M.S3_INTRO.no, '3.3', 'S3_INTRO 节号');
has(M.S3_INTRO.question, '塑料袋', 'S3_INTRO 引入塑料袋');
has(M.S3_INTRO.answer, '气态酒精', 'S3_INTRO 答案');

has(M.VAPOR_LIQUEFY.vaporDefine, '液态变为气态', 'VAPOR_LIQUEFY 汽化定义');
has(M.VAPOR_LIQUEFY.vaporDefine, 'vaporization', 'VAPOR_LIQUEFY 汽化英文');
has(M.VAPOR_LIQUEFY.liquefyDefine, '气态变为液态', 'VAPOR_LIQUEFY 液化定义');
has(M.VAPOR_LIQUEFY.twoForms, '两种形式', 'VAPOR_LIQUEFY 两种形式');

has(M.BOILING.define, '内部和表面同时发生', 'BOILING 定义');
has(M.BOILING.define, 'boiling', 'BOILING 英文');
has(M.BOILING.bubble, '上升、变大', 'BOILING 气泡');
has(M.BOILING.conclusion, '沸腾后，温度保持不变', 'BOILING 结论');
has(M.BOILING.heatNote, '不断吸热', 'BOILING 吸热');
has(M.BOILING.boilingPoint, '沸点', 'BOILING 沸点');
has(M.BOILING.cooking, '保持沸腾', 'BOILING 煮饺子');

has(M.BOIL_EXPERIMENT.device, '90 °C', 'BOIL_EXPERIMENT 计时起点');
has(M.BOIL_EXPERIMENT.device, '0.5 min', 'BOIL_EXPERIMENT 读数间隔');
has(M.BOIL_EXPERIMENT.device, '4~5 min', 'BOIL_EXPERIMENT 记录时长');
has(M.BOIL_EXPERIMENT.conclusion, '沸腾后，温度保持不变', 'BOIL_EXPERIMENT 结论');
has(M.BOIL_EXPERIMENT.report, '科学探究报告', 'BOIL_EXPERIMENT 报告');

eq(M.TABLE_3_3_1_BOIL.rows.length, 0, 'TABLE_3_3_1 表体为空');
eq(M.TABLE_3_3_1_BOIL.orphanValues.length, 2, 'TABLE_3_3_1 两个孤儿数值');
has(M.TABLE_3_3_1_BOIL.caveat, 'R-C29', 'TABLE_3_3_1 标了 caveat 依据');

has(M.PAPER_POT.problem, '183 °C', 'PAPER_POT 着火点');
has(M.PAPER_POT.procedure, '纸锅', 'PAPER_POT 纸锅');
has(M.PAPER_POT.answer, '达不到纸的着火点', 'PAPER_POT 答案');

has(M.EVAPORATION.define, '任何温度下都能发生', 'EVAPORATION 定义');
has(M.EVAPORATION.define, 'evaporation', 'EVAPORATION 英文');
has(M.EVAPORATION.surfaceOnly, '表面', 'EVAPORATION 只在表面');
eq(M.EVAPORATION.threeFactors.length, 3, 'EVAPORATION 三条措施');
has(M.EVAPORATION.threeFactors.join(''), '表面积', 'EVAPORATION 表面积');
has(M.EVAPORATION.coolResult, '温度下降', 'EVAPORATION 吸热降温');
eq(M.EVAPORATION.lifeCases.length, 4, 'EVAPORATION 四个生活例子');

has(M.LIQUEFY.winterBreath, '白气', 'LIQUEFY 白气');
has(M.LIQUEFY.glasses, '镜片', 'LIQUEFY 镜片');
has(M.LIQUEFY.dew, '露珠', 'LIQUEFY 露珠');
has(M.LIQUEFY.twoWays, '压缩气体的体积', 'LIQUEFY 压缩体积');
has(M.LIQUEFY.twoWays, '温度降到足够低', 'LIQUEFY 降低温度');
has(M.LIQUEFY.benefit, '体积缩小', 'LIQUEFY 好处');
has(M.LIQUEFY.heatRelease, '气体液化时要放热', 'LIQUEFY 液化放热');
has(M.LIQUEFY.scald, '放出大量的热', 'LIQUEFY 烫伤');
has(M.LIQUEFY.keyPoint, '降低温度', 'LIQUEFY 关键点');

has(M.FRIDGE.fridgePrinciple, '搬运工', 'FRIDGE 搬运工');
has(M.FRIDGE.fridgeCycle, '冷凝器', 'FRIDGE 冷凝器');
has(M.FRIDGE.fridgeCycle, '压缩机', 'FRIDGE 压缩机');
has(M.FRIDGE.heatPipe, '液态氨', 'FRIDGE 热棒液氨');
has(M.FRIDGE.heatPipe, '热棒', 'FRIDGE 热棒');
has(M.FRIDGE.heatPipeCycle, '散热片', 'FRIDGE 散热片');
has(M.FRIDGE.heatPipeWarm, '不会完全融化', 'FRIDGE 暖季');

eq(M.S3_EXERCISES.length, 5, 'S3_EXERCISES 五题');
has(M.S3_EXERCISES[1].text, '文火', 'S3 习题2 文火');
has(M.S3_EXERCISES[2].text, '毛巾', 'S3 习题3 毛巾');
has(M.S3_EXERCISES[4].text, '坎儿井', 'S3 习题5 坎儿井');

/* ===== 5. 3.4 / 3.5 / 小结 / 复习 ===== */

eq(M.S4_INTRO.no, '3.4', 'S4_INTRO 节号');
has(M.S4_INTRO.question, '碘颗粒', 'S4_INTRO 碘');
has(M.S4_INTRO.answer, '碘蒸气', 'S4_INTRO 答案');

has(M.SUBLIMATION.define, '固态直接变成气态', 'SUBLIMATION 升华定义');
has(M.SUBLIMATION.define, 'sublimation', 'SUBLIMATION 升华英文');
has(M.SUBLIMATION.define, 'deposition', 'SUBLIMATION 凝华英文');
has(M.SUBLIMATION.camphor, '樟脑片', 'SUBLIMATION 樟脑');
has(M.SUBLIMATION.frozenClothes, '结成冰', 'SUBLIMATION 结冰衣服');
has(M.SUBLIMATION.frost, '雾凇', 'SUBLIMATION 雾凇');
has(M.SUBLIMATION.frost, '冰花', 'SUBLIMATION 冰花');
has(M.SUBLIMATION.heat, '升华也要吸热', 'SUBLIMATION 吸热');
has(M.SUBLIMATION.heat, '凝华也会放热', 'SUBLIMATION 放热');
has(M.SUBLIMATION.dryIce, '固态二氧化碳', 'SUBLIMATION 干冰');

has(M.WATER_CYCLE.cycle, '形成了云', 'WATER_CYCLE 云');
has(M.WATER_CYCLE.cycle, '形成冰雹', 'WATER_CYCLE 冰雹');
has(M.WATER_CYCLE.cycle, '变成雪花', 'WATER_CYCLE 雪花');
eq(M.WATER_CYCLE.chain.length, 4, 'WATER_CYCLE 四步链');
eq(M.WATER_CYCLE.chain.map((x) => x.change).join(','), '汽化,液化,凝固,凝华', 'WATER_CYCLE 四步变化名');

has(M.WATER_RESOURCE.ratio, '97%', 'WATER_RESOURCE 海水');
has(M.WATER_RESOURCE.ratio, '3%', 'WATER_RESOURCE 淡水');
has(M.WATER_RESOURCE.ratio, '0.3%', 'WATER_RESOURCE 可利用淡水');
has(M.WATER_RESOURCE.ratio, '70%', 'WATER_RESOURCE 海洋覆盖');
has(M.WATER_RESOURCE.crisis, '警钟', 'WATER_RESOURCE 危机');
has(M.WATER_RESOURCE.action, '节水意识', 'WATER_RESOURCE 行动');

eq(M.S4_EXERCISES.length, 5, 'S4_EXERCISES 五题');
has(M.S4_EXERCISES[0].text, '碘的熔点', 'S4 习题1 碘熔点');
has(M.S4_EXERCISES[3].text, '易拉罐', 'S4 习题4 易拉罐');
has(M.S4_EXERCISES[4].text, '节约用水', 'S4 习题5 节水');

eq(M.S5_PRACTICE.no, '3.5', 'S5_PRACTICE 节号');
has(M.S5_PRACTICE.name, '探索厨房中的物态变化问题', 'S5_PRACTICE 名称');
eq(M.S5_PRACTICE.analysis.length, 3, 'S5_PRACTICE 三项任务');
has(M.S5_PRACTICE.analysis[0].task, '观察', 'S5_PRACTICE 任务1');
has(M.S5_PRACTICE.analysis[1].task, '改进建议', 'S5_PRACTICE 任务2');
has(M.S5_PRACTICE.analysis[2].task, '评估', 'S5_PRACTICE 任务3');
eq(M.S5_PRACTICE.tableExample.length, 2, 'S5_PRACTICE 两个表格例子');
has(M.S5_PRACTICE.dumpling, '大火改为小火', 'S5_PRACTICE 改小火');
has(M.S5_PRACTICE.dumpling, '浪费水和燃料', 'S5_PRACTICE 浪费');
has(M.S5_PRACTICE.scaldWarn, '水蒸气造成的烫伤', 'S5_PRACTICE 烫伤警告');
has(M.S5_PRACTICE.safety, '成年人', 'S5_PRACTICE 安全提示');

eq(M.UNIT_SUMMARY.title, '章后小结示例三', 'UNIT_SUMMARY 是示例三');
eq(M.UNIT_SUMMARY.items.length, 5, 'UNIT_SUMMARY 五条');
eq(M.UNIT_SUMMARY.items.map((x) => x.name).join(','), '温度,熔化与凝固,汽化与液化,升华与凝华,水循环', 'UNIT_SUMMARY 条目名');
has(M.UNIT_SUMMARY.structure.temp, '液体的热胀冷缩', 'UNIT_SUMMARY 知识梳理一');
has(M.UNIT_SUMMARY.structure.change, '晶体熔化和凝固时温度保持不变', 'UNIT_SUMMARY 知识梳理二');
has(M.UNIT_SUMMARY.structure.apply, '电冰箱利用汽化制冷', 'UNIT_SUMMARY 实践应用');

eq(M.UNIT_REFLECTION.items.length, 3, 'UNIT_REFLECTION 三条');
has(M.UNIT_REFLECTION.items[0], '猜想和假设', 'UNIT_REFLECTION 条1');
has(M.UNIT_REFLECTION.items[1], '图像', 'UNIT_REFLECTION 条2');
has(M.UNIT_REFLECTION.items[2], '水资源危机', 'UNIT_REFLECTION 条3');

eq(M.REVIEW_EXERCISES.length, 7, 'REVIEW_EXERCISES 七题');
has(M.REVIEW_EXERCISES[0].text, '3D 打印', 'REVIEW 第1题');
has(M.REVIEW_EXERCISES[1].text, '碎冰', 'REVIEW 第2题');
has(M.REVIEW_EXERCISES[2].text, '地窖', 'REVIEW 第3题');
has(M.REVIEW_EXERCISES[3].text, '半碗冷水', 'REVIEW 第4题');
has(M.REVIEW_EXERCISES[4].text, '记录错误', 'REVIEW 第5题');
has(M.REVIEW_EXERCISES[5].text, '白气', 'REVIEW 第6题');
has(M.REVIEW_EXERCISES[6].text, '纸杯', 'REVIEW 第7题');

/* ===== 6. 查询函数 ===== */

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

{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '3.1 独立成层', 'layerOf(三层) 依据');
  has(r.要点, '测量层', 'layerOf(三层) 要点测量层');
  has(r.要点, '变化层', 'layerOf(三层) 要点变化层');
  has(r.要点, '应用层', 'layerOf(三层) 要点应用层');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
}
lf('测量层', '测量层', ['冷热怎么量', '冰水混合物', '热胀冷缩']);
lf('变化层', '变化层', ['两种状态之间怎么变', '吸热还是放热', '平台']);
lf('应用层', '应用层', ['拿六种变化去解释真实过程', '初态、末态、吸放热']);
lf('温度', '测量层', ['冷热怎么量']);
lf('温度计', '测量层', ['热胀冷缩']);
lf('熔点', '变化层', ['平台']);
lf('沸腾', '变化层', ['平台']);
lf('升华', '变化层', ['两种状态之间怎么变']);
lf('厨房', '应用层', ['拿六种变化']);
lf('水循环', '应用层', ['拿六种变化']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}

q4('temperatureOf', '摄氏温度', '摄氏温度', ['冰水混合物', '沸水', '100 个等份']);
q4('temperatureOf', '体温计', '体温计', ['狭道', '35~42', '甩']);
q4('temperatureOf', '热电偶', '高温温度计', ['1 000 °C', '金属线', '辐射']);
q4('temperatureOf', '温度计', '液体温度计', ['热胀冷缩', '酒精', '煤油']);
q4('temperatureOf', '温度', '温度', ['冷热程度', '两只手指']);
q4('temperatureOf', '绝对零度', '温度极值', ['-273.15', '10⁷', '6 000']);
qe('temperatureOf', 'xyz', '未匹配到温度内容');

q4('thermUseOf', '使用', '实验室用温度计的使用要点', ['全部浸入', '示数稳定', '液面相平']);
q4('thermUseOf', '量程', '量程与分度值', ['一个小格代表的值', '损坏']);
q4('thermUseOf', '读数', '读数方法', ['继续留在液体中', '液面相平']);
qe('thermUseOf', 'xyz', '未匹配到温度计使用内容');

q4('meltOf', '晶体', '晶体与非晶体', ['固定的熔化温度', '熔点', '凝固点', '石蜡']);
q4('meltOf', '图像', '熔化与凝固图像', ['水平段', '固液共存']);
q4('meltOf', '实验', '研究固体熔化时温度的变化规律', ['海波', '40 °C', '1 min']);
q4('meltOf', '吸热', '熔化吸热与凝固放热', ['加冰块', '菜窖']);
q4('meltOf', '熔化', '熔化与凝固', ['固态变成液态', '凝固放热']);
qe('meltOf', 'xyz', '未匹配到熔化凝固内容');

q4('vaporOf', '沸腾', '沸腾与沸点', ['内部和表面同时发生', '沸点', '保持不变']);
q4('vaporOf', '蒸发', '蒸发', ['任何温度', '表面', '表面积']);
q4('vaporOf', '液化', '液化', ['降到足够低', '压缩气体的体积', '放热']);
q4('vaporOf', '实验', '探究水在沸腾前后温度变化的特点', ['90 °C', '0.5 min', '4~5 min']);
q4('vaporOf', '汽化', '汽化与液化', ['液态变为气态', '两种形式']);
qe('vaporOf', 'xyz', '未匹配到汽化液化内容');

q4('sublimateOf', '干冰', '干冰', ['像雪一样的固体', '人工降水', '升华吸热']);
q4('sublimateOf', '霜', '凝华', ['直接变成固态', '雾凇', '放热']);
q4('sublimateOf', '樟脑', '升华', ['直接变成气态', '吸热', '结成冰后也会慢慢变干']);
q4('sublimateOf', '碘', '碘的升华与凝华', ['紫色的碘蒸气', '熔点']);
qe('sublimateOf', 'xyz', '未匹配到升华凝华内容');

q4('changeOf', '六种', '六种物态变化', ['熔化', '凝固', '汽化', '液化', '升华', '凝华']);
q4('changeOf', '冰化成水', '熔化', ['固态→液态', '吸热']);
q4('changeOf', '水结成冰', '凝固', ['液态→固态', '放热']);
q4('changeOf', '晾干', '蒸发', ['液态→气态', '表面']);
q4('changeOf', '烧开', '沸腾', ['沸点', '内部和表面']);
q4('changeOf', '白气', '液化', ['气态→液态', '放热']);
q4('changeOf', '干冰', '升华', ['固态→气态', '跳过液态']);
q4('changeOf', '霜', '凝华', ['气态→固态', '小冰晶']);
q4('changeOf', '吸热', '吸热与放热的划分', ['吸热三种', '放热三种', '吸热不等于升温']);
qe('changeOf', 'xyz', '未匹配到具体物态变化');

q4('formulaOf', '热力学温度', '热力学温度换算', ['T = t + 273.15', '-273.15']);
q4('formulaOf', '熔化时长', '熔化持续时间的读法', ['水平段', '熔点']);
q4('formulaOf', '吸热', '吸放热的定性判断', ['定性判断', '不引入']);
qe('formulaOf', 'xyz', '未匹配到公式内容');

q4('experimentOf', '海波', '研究固体熔化时温度的变化规律', ['水浴', '40 °C', '石蜡']);
q4('experimentOf', '水沸腾', '探究水在沸腾前后温度变化的特点', ['90 °C', '0.5 min']);
q4('experimentOf', '纸锅', '纸锅烧水', ['183 °C', '着火点']);
q4('experimentOf', '碘', '观察碘的升华与凝华', ['热水', '熔点']);
q4('experimentOf', '自制温度计', '自制温度计', ['热胀冷缩', '细']);
q4('experimentOf', '冰箱', '测量冰箱不同位置的温度', ['冷藏室', '冷冻室']);
qe('experimentOf', 'xyz', '未匹配到实验内容');

q4('practiceOf', '厨房', '跨学科实践：探索厨房中的物态变化问题', ['沸点差异', '应改小火', '水蒸气液化放热']);
q4('practiceOf', '跨学科', '跨学科实践：探索厨房中的物态变化问题', ['条件、过程与结果', '成年人']);
qe('practiceOf', 'xyz', '未匹配到跨学科实践内容');

q4('waterOf', '循环', '水循环', ['蒸发', '液化', '凝华', '冰雹']);
q4('waterOf', '水资源', '水资源', ['97%', '3%', '0.3%', '节水']);
q4('waterOf', '热棒', '热棒', ['液态氨', '冻土', '压缩机']);
q4('waterOf', '电冰箱', '电冰箱', ['搬运工', '冷凝器', '压缩机']);
qe('waterOf', 'xyz', '未匹配到水循环与资源内容');

/* termOf */
const TERM_CASES = [
  ['温度', '温度'], ['摄氏温度', '摄氏温度'], ['温度计', '温度计'], ['量程', '量程'],
  ['分度值', '分度值'], ['体温计', '体温计'], ['物态变化', '物态变化'], ['熔化', '熔化'],
  ['凝固', '凝固'], ['晶体', '晶体'], ['非晶体', '非晶体'], ['熔点', '熔点'],
  ['凝固点', '凝固点'], ['汽化', '汽化'], ['沸腾', '沸腾'], ['沸点', '沸点'],
  ['蒸发', '蒸发'], ['液化', '液化'], ['升华', '升华'], ['凝华', '凝华'],
  ['白气', '白气'], ['干冰', '干冰'], ['水循环', '水循环'], ['热棒', '热棒'],
  ['着火点', '着火点'],
];
eq(TERM_CASES.length, 25, 'termOf 用例 25 条');
for (const [q, t] of TERM_CASES) {
  const r = M.termOf(q);
  if (r === null) { ok(false, 'termOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), TK, 'termOf(' + q + ') 键序列');
  eq(r.术语, t, 'termOf(' + q + ') 术语');
  str(r.定义, 'termOf(' + q + ') 定义非空');
  str(r.要点, 'termOf(' + q + ') 要点非空');
  str(r.注意, 'termOf(' + q + ') 注意非空');
}
{
  const r = M.termOf('xyz');
  eq(keysOf(r), TE, 'termOf 未命中键序列');
  eq(r.术语, null, 'termOf 未命中术语为 null');
  has(r.说明, '未匹配到本章术语', 'termOf 未命中说明');
}
has(M.termOf('摄氏温度').定义, '100 °C', 'termOf(摄氏温度) 定义');
has(M.termOf('晶体').要点, '冰、海波', 'termOf(晶体) 要点');
has(M.termOf('非晶体').要点, '石蜡', 'termOf(非晶体) 要点');
has(M.termOf('沸腾').要点, '在沸点发生', 'termOf(沸腾) 要点');
has(M.termOf('蒸发').要点, '表面积', 'termOf(蒸发) 要点');
has(M.termOf('液化').要点, '压缩体积', 'termOf(液化) 要点');
has(M.termOf('升华').要点, '樟脑片', 'termOf(升华) 要点');
has(M.termOf('凝华').要点, '雾凇', 'termOf(凝华) 要点');
has(M.termOf('白气').注意, '冰激凌周围的白气', 'termOf(白气) 注意');
has(M.termOf('着火点').注意, '100 °C', 'termOf(着火点) 注意');

/* numberOf */
const NUM_CASES = [
  ['冰水混合物的摄氏温度', '0 °C'],
  ['沸水的摄氏温度', '100 °C'],
  ['0 °C 与 100 °C 之间的等份数', '100 个等份'],
  ['人的正常体温（口腔温度）', '37 °C 左右'],
  ['黑龙江漠河 2023 年 1 月的最低气温', '-53 °C'],
  ['氢弹爆炸中心的温度', '超过 10⁷ °C'],
  ['太阳表面的温度', '约为 6 000 °C'],
  ['用作深度制冷剂的液氮温度', '可低于 -196 °C'],
  ['玻璃体温计的刻度范围', '35~42 °C'],
  ['电子体温计出现的年代', '20 世纪 70 年代'],
  ['炼铁时的温度', '高于 1 000 °C'],
  ['海波实验开始计时的温度', '40 °C 左右'],
  ['海波实验的记录间隔', '每隔 1 min 记录一次'],
  ['表 3.2-1 孤儿数值一', '3 410'],
  ['表 3.2-1 孤儿数值二', '80.5'],
  ['表 3.2-1 孤儿数值三', '1 538'],
  ['表 3.2-1 孤儿数值四', '1 083'],
  ['表 3.2-1 孤儿数值五', '1 064'],
  ['内蒙古自治区东北部曾达到的气温', '-58 °C'],
  ['水沸腾实验开始计时的温度', '90 °C'],
  ['水沸腾实验的读数间隔', '每隔 0.5 min 读数一次'],
  ['水沸腾后继续记录的时间', '4~5 min'],
  ['表 3.3-1 孤儿数值一', '2 750'],
  ['表 3.3-1 孤儿数值二', '1 740'],
  ['纸的着火点', '约 183 °C'],
  ['海水中海水所占比例', '97%'],
  ['淡水资源所占比例', '3%'],
  ['可直接利用的淡水占淡水的比例', '0.3%'],
  ['地球表面被海洋覆盖的比例', '70% 以上'],
  ['坎儿井暗渠的宽度', '约 1.2 m'],
  ['坎儿井最深的井深', '超过 90 m'],
  ['坎儿井井内水夏季比外界低', '5~10 °C'],
  ['温度下降到不能再低的极限', '-273.15 °C'],
  ['物质常见的状态数', '3 种'],
  ['物态变化的种类数', '6 种'],
  ['实验室用温度计的使用要点条数', '3 条'],
  ['加快蒸发的措施条数', '3 条'],
];
eq(NUM_CASES.length, 37, 'numberOf 用例 37 条');
for (const [q, v] of NUM_CASES) {
  const r = M.numberOf(q);
  if (r === null) { ok(false, 'numberOf(' + q + ') 返回 null'); continue; }
  eq(keysOf(r), NMK, 'numberOf(' + q + ') 键序列');
  eq(r.数值, v, 'numberOf(' + q + ') 数值');
  str(r.含义, 'numberOf(' + q + ') 含义非空');
  str(r.注意, 'numberOf(' + q + ') 注意非空');
}
{
  const r = M.numberOf('999');
  eq(keysOf(r), NME, 'numberOf 未命中键序列');
  eq(r.数值, null, 'numberOf 未命中数值为 null');
  has(r.说明, '精确等值匹配', 'numberOf 未命中说明');
}
/* 数字互吃防护 */
eq(M.numberOf('冰水混合物的摄氏温度').数值, '0 °C', 'numberOf 0 °C 独立');
eq(M.numberOf('沸水的摄氏温度').数值, '100 °C', 'numberOf 100 °C 独立');
eq(M.numberOf('海水中海水所占比例').数值, '97%', 'numberOf 97% 独立');
eq(M.numberOf('淡水资源所占比例').数值, '3%', 'numberOf 3% 独立');
eq(M.numberOf('可直接利用的淡水占淡水的比例').数值, '0.3%', 'numberOf 0.3% 不被 3% 吃掉');
eq(M.numberOf('物质常见的状态数').数值, '3 种', 'numberOf 3 种独立');
eq(M.numberOf('物态变化的种类数').数值, '6 种', 'numberOf 6 种独立');
eq(M.numberOf('实验室用温度计的使用要点条数').数值, '3 条', 'numberOf 3 条独立');
eq(M.numberOf('加快蒸发的措施条数').数值, '3 条', 'numberOf 3 条措施独立');
eq(M.numberOf('表 3.2-1 孤儿数值二').数值, '80.5', 'numberOf 80.5 独立');
eq(M.numberOf('表 3.2-1 孤儿数值五').数值, '1 064', 'numberOf 1 064 独立');
eq(M.numberOf('表 3.3-1 孤儿数值二').数值, '1 740', 'numberOf 1 740 独立');

/* exerciseOf */
q4('exerciseOf', '3.1', '3.1 温度 练习与应用', ['自制温度计', '273.15']);
q4('exerciseOf', '3.2', '3.2 熔化和凝固 练习与应用', ['晶体', '混合液体']);
q4('exerciseOf', '3.3', '3.3 汽化和液化 练习与应用', ['文火', '坎儿井']);
q4('exerciseOf', '3.4', '3.4 升华和凝华 练习与应用', ['碘的熔点', '易拉罐']);
q4('exerciseOf', '复习与提高', '复习与提高', ['3D 打印', '白气', '纸杯']);
qe('exerciseOf', 'xyz', '未匹配到习题');

/* ===== 7. TRAPS 100 条全量校验 ===== */

{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_TEMP.length, 34, 'TRAPS_TEMP 34 条');
  eq(M.TRAPS_CHANGE.length, 33, 'TRAPS_CHANGE 33 条');
  eq(M.TRAPS_APPLY.length, 33, 'TRAPS_APPLY 33 条');
  eq(T.filter((t) => t.a === '对').length, 70, 'TRAPS 判对 70 条');
  eq(T.filter((t) => t.a === '错').length, 30, 'TRAPS 判错 30 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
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

  eq(M.trapOf(''), null, 'trapOf 空串返回 null');
  eq(M.trapOf(null), null, 'trapOf null 返回 null');
  eq(M.trapOf(undefined), null, 'trapOf undefined 返回 null');
  eq(M.trapOf('   '), null, 'trapOf 纯空白返回 null');
  eq(M.trapOf('完全不存在的一句话xyz'), null, 'trapOf 未命中返回 null');

  {
    const first = T[0];
    eq(NQ(M.trapOf(first.q).q), NQ(first.q), 'trapOf 一级精确匹配');
    const sub = NQ(first.q).slice(0, 8);
    ok(M.trapOf(sub) !== null, 'trapOf 二级题干包含子串命中');
  }
}

for (const [name, group] of [['TRAPS_TEMP', M.TRAPS_TEMP], ['TRAPS_CHANGE', M.TRAPS_CHANGE], ['TRAPS_APPLY', M.TRAPS_APPLY]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('八上第三章 物态变化 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
