/**
 * bio/hs_cell_energy_test.mjs —— 高中必修1 第5章 细胞的能量供应和利用
 */
import {
  METABOLISM, ACTIVATION_ENERGY, CATALASE_EXPERIMENT, VARIABLES,
  ENZYME_HISTORY, ENZYME, ATP, RESPIRATION, PHOTOSYNTHESIS,
  ENERGY_CHAIN, TRAPS,
  enzymeOf, enzymeFeatureOf, respirationTypeOf, respirationStageOf,
  photoStageOf, pigmentOf, trapOf,
} from './hs_cell_energy.mjs';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; fails.push(msg); }
}
function eq(a, b, msg) {
  if (a === b) { pass++; } else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) {
  ok(String(str).includes(sub), `${msg}（应含「${sub}」）`);
}
function hasNot(str, sub, msg) {
  ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`);
}

/* ═══════ 一、细胞代谢 ═══════ */
console.log('\n【细胞代谢】');
has(METABOLISM.def, '细胞中每时每刻都进行着许多化学反应', '细胞代谢定义');
eq(METABOLISM.en, 'cellular metabolism', 'cellular metabolism');
has(METABOLISM.premise, '能量的释放、储存和利用，都必须通过化学反应来实现', '能量转换必须通过化学反应');
has(METABOLISM.role, '细胞生命活动的基础', '代谢是生命活动的基础');
has(METABOLISM.byproduct, '过氧化氢', '代谢产生过氧化氢');
has(METABOLISM.rescue, '过氧化氢酶', '过氧化氢酶清掉过氧化氢');
has(METABOLISM.oneLine, '酶负责把有害的及时清掉', '代谢产毒、酶来清');

/* ═══════ 二、活化能 ═══════ */
console.log('\n【活化能】');
eq(ACTIVATION_ENERGY.name.cn, '活化能', '活化能');
eq(ACTIVATION_ENERGY.name.en, 'activation energy', 'activation energy');
has(ACTIVATION_ENERGY.def, '分子从常态转变为容易发生化学反应的活跃状态所需要的能量', '活化能定义');
has(ACTIVATION_ENERGY.heat, '加热使过氧化氢分子得到了能量', '加热给分子能量');
has(ACTIVATION_ENERGY.catalyst, '没有给过氧化氢分子提供能量，而是降低了过氧化氢分解反应的活化能', '催化剂降低活化能');
has(ACTIVATION_ENERGY.key, '加热是「给分子能量」，催化剂是「把门槛降低」', '加热vs催化：机制不同');
has(ACTIVATION_ENERGY.analogy, '加大油门', '比喻：加热=加油门');
has(ACTIVATION_ENERGY.analogy, '穿山的隧道', '比喻：催化=隧道');
has(ACTIVATION_ENERGY.enzymeVsInorganic, '酶降低活化能的作用更显著', '酶比无机催化剂更显著');
has(ACTIVATION_ENERGY.conclusion, '细胞代谢才能在温和条件下快速有序地进行', '温和条件下快速有序');

/* ═══════ 三、过氧化氢实验 ═══════ */
console.log('\n【过氧化氢实验】');
has(CATALASE_EXPERIMENT.purpose, '比较过氧化氢在不同条件下分解的快慢', '实验目的');
eq(CATALASE_EXPERIMENT.materials.length, 3, '三种材料');
has(CATALASE_EXPERIMENT.materials[0], '20% 的肝脏', '20% 肝脏研磨液');
has(CATALASE_EXPERIMENT.materials[1], '3% 的过氧化氢溶液', '3% 过氧化氢');
has(CATALASE_EXPERIMENT.materials[2], '3.5% 的 FeCl3', '3.5% FeCl3');
/* ⚠ 必背数字 */
has(CATALASE_EXPERIMENT.keyNumber, '25 万倍', 'Fe3+ 数是酶分子数的 25 万倍');
has(CATALASE_EXPERIMENT.keyNumberMeaning, '这就是「高效性」的直接证据', '25 万倍是高效性的证据');

eq(CATALASE_EXPERIMENT.tubes.length, 4, '四支试管');
eq(CATALASE_EXPERIMENT.tubes[0].no, 1, '1号试管');
has(CATALASE_EXPERIMENT.tubes[0].treatment, '不作处理', '1号不作处理');
eq(CATALASE_EXPERIMENT.tubes[0].result, '对照组', '1号是对照组');
has(CATALASE_EXPERIMENT.tubes[1].treatment, '90 ℃', '2号 90℃水浴');
has(CATALASE_EXPERIMENT.tubes[1].phenomenon, '少量气泡', '2号少量气泡');
has(CATALASE_EXPERIMENT.tubes[2].treatment, 'FeCl3', '3号加FeCl3');
has(CATALASE_EXPERIMENT.tubes[2].phenomenon, '较多气泡', '3号较多气泡');
has(CATALASE_EXPERIMENT.tubes[3].treatment, '肝脏研磨液', '4号加肝脏研磨液');
has(CATALASE_EXPERIMENT.tubes[3].phenomenon, '大量气泡', '4号大量气泡');
has(CATALASE_EXPERIMENT.tubes[3].phenomenon, '卫生香复燃', '4号卫生香复燃');

eq(CATALASE_EXPERIMENT.questions.length, 4, '四个讨论题');
has(CATALASE_EXPERIMENT.questions[1].a, '加热会使蛋白质变性', '细胞内不能靠加热');
has(CATALASE_EXPERIMENT.questions[3].a, '4 号快', '4号比3号快');
has(CATALASE_EXPERIMENT.conclusion, '酶具有高效性', '结论：高效性');

/* ═══════ 四、变量与对照 ═══════ */
console.log('\n【变量与对照】');
has(VARIABLES.variable.def, '实验过程中的变化因素', '变量定义');
has(VARIABLES.independent.def, '人为控制的对实验对象进行处理的因素', '自变量定义');
has(VARIABLES.independent.example, '加热', '自变量例：加热');
has(VARIABLES.dependent.def, '因自变量改变而变化的变量', '因变量定义');
has(VARIABLES.dependent.example, '过氧化氢分解速率', '因变量例：分解速率');
has(VARIABLES.irrelevant.def, '对实验结果造成影响的可变因素', '无关变量定义');
has(VARIABLES.control.def, '其余因素（无关变量）都保持一致', '对照实验：无关变量一致');
has(VARIABLES.control.which, '1 号试管是对照组', '1号是对照组');
has(VARIABLES.blank.def, '未作任何处理，这样的对照组叫作空白对照', '空白对照定义');
has(VARIABLES.blank.meaning, '没有基线，就不知道气泡多到什么程度才算「多」', '空白对照的意义');
has(VARIABLES.oneLine, '自变量是「我改的」', '一句话记变量');

/* ═══════ 五、酶的本质探索史 ═══════ */
console.log('\n【酶的本质探索史】');
has(ENZYME_HISTORY.early, '1716 年《康熙字典》收录了酶字', '1716康熙字典收「酶」');
has(ENZYME_HISTORY.early, '酒母也', '酶=酒母');
has(ENZYME_HISTORY.background, '葡萄酒经常莫名其妙地变酸', '背景：葡萄酒变酸');
has(ENZYME_HISTORY.controversy, '纯化学过程，与生命活动无关', '早期认为是纯化学过程');

eq(ENZYME_HISTORY.steps.length, 5, '探索史五个节点');
const h = ENZYME_HISTORY.steps;
has(h[0].who, '巴斯德', '1 巴斯德');
eq(h[0].when, '1857 年', '1 1857年');
has(h[0].claim, '没有活细胞的参与，糖类是不可能变成酒精的', '1 巴斯德：必须有活细胞');
has(h[1].who, '李比希', '2 李比希');
has(h[1].claim, '只有在酵母菌细胞死亡并裂解后才能发挥作用', '2 李比希：物质在细胞死后起作用');
has(h[2].who, '毕希纳', '3 毕希纳');
has(h[2].what, '不含酵母菌细胞的提取液', '3 无细胞提取液');
has(h[2].result, '糖液居然变成了酒', '3 提取液也能发酵');
has(h[2].name, '酿酶', '3 酿酶');
eq(h[2].verdict, '结束这一争论', '3 结束争论');
has(h[2].limit, '还含有许多其他物质，无法直接对酶进行鉴定', '3 局限：无法鉴定');
has(h[3].who, '萨姆纳', '4 萨姆纳');
eq(h[3].when, '1926 年', '4 1926年');
has(h[3].what, '刀豆种子中脲酶含量相当高', '4 刀豆种子脲酶多');
has(h[3].result, '出现了结晶', '4 得到结晶');
has(h[3].proof, '证明脲酶是蛋白质', '4 证明是蛋白质');
eq(h[3].duration, '历时 9 年', '4 历时9年');
has(h[4].when, '20 世纪 80 年代', '5 20世纪80年代');
has(h[4].who, '切赫', '5 切赫');
has(h[4].who, '奥尔特曼', '5 奥尔特曼');
has(h[4].what, '少数 RNA 也具有生物催化功能', '5 少数RNA有催化功能');

has(ENZYME_HISTORY.whyHardBeforeSumner, '没有提纯手段就没法证明', '萨姆纳之前为何难');
has(ENZYME_HISTORY.methodLesson, '技术决定认知', '方法论：技术决定认知');
has(ENZYME_HISTORY.debateLesson, '巴斯德和李比希的争论不是白吵', '争论也有价值');

/* ═══════ 六、酶的定义与特性 ═══════ */
console.log('\n【酶的定义与特性】');
has(ENZYME.def, '活细胞产生的具有催化作用的有机物', '酶的定义');
has(ENZYME.def, '绝大多数酶是蛋白质', '绝大多数是蛋白质');
eq(ENZYME.defParts.length, 3, '定义三部分');
has(ENZYME.whereWorks, '「活细胞产生」说的是来源，不是作用场所', '来源≠场所');

eq(ENZYME.features.length, 3, '酶三个特性');
const f0 = ENZYME.features[0], f1 = ENZYME.features[1], f2 = ENZYME.features[2];
eq(f0.name, '高效性', '特性1 高效性');
has(f0.detail, '10⁷~10¹³ 倍', '高效性 10⁷~10¹³ 倍');
has(f0.meaning, '慢悠悠', '高效性的意义');
eq(f1.name, '专一性', '特性2 专一性');
has(f1.detail, '每一种酶只能催化一种或一类化学反应', '专一性定义');
has(f1.meaning, '有条不紊', '专一性的意义');
has(f1.contrast, '酸既能催化蛋白质水解，也能催化脂肪水解', '无机催化剂范围广');
has(f1.numbers, '8 000 多种', '已发现 8000 多种酶');
eq(f2.name, '作用条件较温和', '特性3 条件温和');
has(f2.contrast, '高温、高压、强酸或强碱', '无机催化剂条件苛刻');

/* 专一性实验 */
const se = ENZYME.specificityExperiment;
has(se.purpose, '探究淀粉酶是否只能催化特定的化学反应', '专一性实验目的');
has(se.logic, '淀粉和蔗糖都是非还原糖', '淀粉蔗糖都是非还原糖');
has(se.logic, '都能水解成还原糖', '水解后都是还原糖');
has(se.logic, '再用斐林试剂鉴定', '用斐林试剂鉴定');
eq(se.steps.length, 5, '专一性实验五步');
has(se.steps[1], '60 ℃', '60℃保温5min');
has(se.steps[3], '煮沸 1 min', '煮沸1min');
has(se.conclusion, '淀粉酶只能催化淀粉水解，不能催化蔗糖水解', '实验结论');
has(se.controlNote, '阳性对照', '设置淀粉组的理由');

/* 酶活性 */
has(ENZYME.activity.def, '酶催化特定化学反应的能力称为酶活性', '酶活性定义');
has(ENZYME.activity.measure, '在一定条件下酶所催化某一化学反应的速率表示', '酶活性用速率表示');
has(ENZYME.activity.whyNotAmount, '活性 ≠ 数量', '活性不等于数量');

/* 条件 */
const cd = ENZYME.conditions;
has(cd.temp.animal, '35~40 ℃', '动物酶最适 35~40℃');
has(cd.temp.plant, '40~50 ℃', '植物酶最适 40~50℃');
has(cd.temp.microbe, '高达 70 ℃', '微生物酶可达 70℃');
has(cd.ph.animal, '6.5~8.0', '动物酶最适pH 6.5~8.0');
has(cd.ph.plant, '4.5~6.5', '植物酶最适pH 4.5~6.5');
has(cd.ph.exception, '胃蛋白酶的最适 pH 为 1.5', '胃蛋白酶 pH 1.5');
/* ⚠ 本节第三大坑 */
has(cd.destroy, '使酶永久失活', '过酸过碱高温→永久失活');
has(cd.lowTemp, '酶的空间结构稳定', '低温结构稳定');
has(cd.lowTempKey, '低温是「冻住」，不是「弄坏」', '低温是冻住不是弄坏');
has(cd.storage, '酶制剂适宜在低温下保存', '酶制剂低温保存');

/* 消化液 pH */
has(ENZYME.digestivePh.saliva, '6.2~7.4', '唾液 pH');
has(ENZYME.digestivePh.gastric, '0.9~1.5', '胃液 pH');
has(ENZYME.digestivePh.intestinal, '7.6', '小肠液 pH');
has(ENZYME.digestivePh.puzzleAnswer, '到了对方的「地盘」都会因为 pH 不对而失活', '唾液淀粉酶入胃失活');

/* 分布 */
has(ENZYME.distribution.example, '与光合作用有关的酶分布在叶绿体内', '光合酶在叶绿体');
has(ENZYME.distribution.example, '与呼吸作用有关的酶分布在细胞质基质和线粒体内', '呼吸酶在细胞质基质和线粒体');
has(ENZYME.distribution.meaning, '互不干扰', '分区分布→互不干扰');
has(ENZYME.distribution.link, '第3章', '与第3章呼应');

/* 工业应用 */
has(ENZYME.industry.glucose.old, '245 kPa', '盐酸法 245kPa');
has(ENZYME.industry.glucose.old, '140~150 ℃', '盐酸法 140~150℃');
has(ENZYME.industry.glucose.why, '常温常压', '酶法常温常压');
eq(ENZYME.industry.cases.length, 9, '九个应用案例');
has(ENZYME.industry.cases[0].what, '溶解细菌的细胞壁', '溶菌酶溶解细胞壁');
has(ENZYME.industry.cases[2].what, '不是直接来自生物体的', '加酶洗衣粉的酶经改造');
has(ENZYME.industry.engineering, '酶工程技术对酶进行改造', '酶工程改造');

/* ═══════ 七、ATP ═══════ */
console.log('\n【ATP】');
eq(ATP.fullName.cn, '腺苷三磷酸', 'ATP 全名');
eq(ATP.fullName.en, 'adenosine triphosphate', 'ATP 英文全名');
has(ATP.wordBreak.adenosine, '由腺嘌呤和核糖结合而成', '腺苷=腺嘌呤+核糖');
has(ATP.wordBreak.tri, '「三」的意思', 'tri=三');
has(ATP.status, '驱动细胞生命活动的直接能源物质', 'ATP 是直接能源物质');
has(ATP.whyNotSugar, '直接给细胞生命活动提供能量的却是另一种有机物', '糖脂是储能，ATP 是直接供能');

/* 结构 */
has(ATP.structure.simple, 'A—P~P~P', '结构简式 A—P~P~P');
has(ATP.structure.meaning, 'A 代表腺苷', 'A=腺苷');
has(ATP.structure.whyUnstable, '都带负电荷而相互排斥', '为什么~不稳定：同种电荷排斥');
has(ATP.structure.tendency, '具有较高的转移势能', '末端磷酸基团转移势能高');
/* ⚠ 必背数字 */
has(ATP.structure.energy, '30.54 kJ', '1 mol ATP 水解释放 30.54 kJ');
has(ATP.structure.note, '「高能」不是指键能高', '高能磷酸化合物名字易误导');

/* 循环 */
has(ATP.cycle.forward, '腺苷二磷酸', 'ADP 是腺苷二磷酸');
has(ATP.cycle.dynamic, '时刻不停地发生并且处于动态平衡之中', 'ATP/ADP 动态平衡');
has(ATP.cycle.turnover, '每分钟约有 0.5 kg 的 ATP 转化成 ADP', '剧烈运动每分钟 0.5 kg');
has(ATP.cycle.turnoverMeaning, 'ATP 是「零钱」，不是「存款」', 'ATP 是零钱不是存款');
has(ATP.cycle.unity, '在所有生物的细胞内都是一样的', 'ATP 机制体现生物界统一性');

/* 来源 */
has(ATP.source.plant, '既可以来自光能，也可以来自呼吸作用', '植物 ATP 两来源');
has(ATP.source.others, '均来自细胞进行呼吸作用时有机物分解所释放的能量', '动物等只靠呼吸作用');
has(ATP.source.summary, '所有活细胞都能通过细胞呼吸生成 ATP', '所有活细胞都能呼吸产 ATP');

/* 利用 */
has(ATP.usage.principle, '绝大多数需要能量的生命活动都是由 ATP 直接提供能量的', 'ATP 直接供能');
has(ATP.usage.electric, '300~500 V', '电鳐 300~500V');
has(ATP.usage.electric, '1 万条电鳐', '1万条电鳐可使机车运行几分钟');

/* 磷酸化 */
const ph = ATP.phosphorylation;
eq(ph.steps.length, 3, '磷酸化三步');
has(ph.steps[0], '载体蛋白是一种能催化 ATP 水解的酶', '载体蛋白本身是酶');
has(ph.steps[1], '这就是载体蛋白的磷酸化', '磷酸化定义');
has(ph.steps[2], '使 Ca2+ 的结合位点转向膜外侧', '磷酸化后位点转向膜外');
has(ph.general, '这些分子被磷酸化后，空间结构发生变化', '磷酸化改变空间结构');
has(ph.link, '第4章的主动运输', '与第4章接口');

/* 吸能放能 */
has(ATP.energyCoupling.endergonic.example, '蛋白质的合成', '吸能反应例：蛋白质合成');
has(ATP.energyCoupling.exergonic.example, '葡萄糖的氧化分解', '放能反应例：葡萄糖氧化');
has(ATP.energyCoupling.core, '能量通过 ATP 分子在吸能反应和放能反应之间流通', '能量通过 ATP 流通');
has(ATP.energyCoupling.metaphor, '能量「货币」', 'ATP 是能量货币');

/* 萤火虫 */
has(ATP.firefly.mechanism, '荧光素和荧光素酶', '荧光素+荧光素酶');
has(ATP.firefly.mechanism, '氧化荧光素并且发出荧光', '氧化荧光素发光');
has(ATP.firefly.application, '荧光树', '荧光树');

/* ═══════ 八、细胞呼吸 ═══════ */
console.log('\n【细胞呼吸】');
has(RESPIRATION.def, '有机物在细胞内经过一系列的氧化分解', '细胞呼吸定义');
has(RESPIRATION.essence, '有机物氧化分解，并释放能量', '细胞呼吸实质');
has(RESPIRATION.necessity, '所有生物的生存，都离不开细胞呼吸释放的能量', '所有生物都需要细胞呼吸');

/* 酵母菌 */
const y = RESPIRATION.yeast;
has(y.why, '兼性厌氧菌', '酵母菌是兼性厌氧菌');
has(y.puzzle.a1, '通气促进有氧呼吸', '通气→有氧呼吸');
has(y.puzzle.a2, '有氧呼吸释放的能量多', '通气→能量多→繁殖');
has(y.puzzle.a3, '酒精是副产物，对酵母菌本身没有用处', '酒精对酵母菌无用');
has(y.co2Detect, '澄清的石灰水变浑浊', 'CO2 检测：石灰水变浑浊');
has(y.co2Detect, '溴麝香草酚蓝溶液由蓝变绿再变黄', 'CO2 检测：溴麝香草酚蓝蓝→绿→黄');
/* ⚠ 必背 */
has(y.alcoholDetect, '橙色的重铬酸钾', '酒精检测：橙色重铬酸钾');
has(y.alcoholDetect, '酸性条件', '酒精检测需酸性');
has(y.alcoholDetect, '变成灰绿色', '酒精检测→灰绿色');
has(y.alcoholCaution, '糖也能与酸性重铬酸钾反应发生颜色变化', '糖也能使重铬酸钾变色');
has(y.alcoholCaution, '耗尽溶液中的葡萄糖', '延长培养时间耗尽葡萄糖');
has(y.naoh, '吸收空气中的 CO2', 'NaOH 吸收空气中的 CO2');
has(y.bBottleAnswer, '先把瓶内残留的 O2 消耗掉', 'B瓶先消耗残留O2');
has(y.incubation, '25~35 ℃', '25~35℃培养');
has(y.incubation, '8~10 h', '培养 8~10h');
has(y.conclusion, '产生大量的二氧化碳和水', '有氧：大量CO2和水');
has(y.conclusion, '产生酒精，还产生少量的二氧化碳', '无氧：酒精+少量CO2');

/* 对比实验 */
has(RESPIRATION.comparativeExperiment.def, '设置两个或两个以上的实验组', '对比实验定义');
eq(RESPIRATION.comparativeExperiment.alias, '相互对照实验', '又叫相互对照实验');
has(RESPIRATION.comparativeExperiment.difference, '空白对照有一组什么都不做', '对比实验vs空白对照');

/* 有氧呼吸 */
const a = RESPIRATION.aerobic;
has(a.status, '有氧呼吸是细胞呼吸的主要形式', '有氧呼吸是主要形式');
has(a.site, '主要场所是线粒体', '主要场所线粒体');
has(a.mitochondria.structure, '内膜的某些部位向线粒体的内腔折叠形成嵴', '内膜折叠成嵴');
has(a.mitochondria.structure, '嵴使内膜的表面积大大增加', '嵴扩大内膜面积');
has(a.mitochondria.strategy, '用折叠扩大膜面积', '策略：折叠扩大膜面积');
/* ⚠ 反应式左右都有水 */
has(a.equation, 'C6H12O6 + 6H2O + 6O2', '反应式左边有 6H2O');
has(a.equation, '6CO2 + 12H2O', '反应式右边有 12H2O');
has(a.equationNote, '左边 6H2O 是反应物', '左边水是反应物');
has(a.equationNote, '右边 12H2O 是产物', '右边水是产物');

/* 三阶段 —— 本节核心表 */
eq(a.stages.length, 3, '有氧呼吸三阶段');
const s1 = a.stages[0], s2 = a.stages[1], s3 = a.stages[2];
has(s1.what, '分解成 2 分子的丙酮酸', '阶段1 葡萄糖→2丙酮酸');
has(s1.what, '产生少量的 [H]', '阶段1 产生少量[H]');
eq(s1.site, '细胞质基质', '阶段1 场所：细胞质基质');
eq(s1.oxygen, '不需要氧的参与', '阶段1 不需要氧');
has(s2.what, '丙酮酸和水彻底分解成二氧化碳和 [H]', '阶段2 丙酮酸+水→CO2+[H]');
eq(s2.site, '线粒体基质', '阶段2 场所：线粒体基质');
eq(s2.oxygen, '不需要氧直接参与', '阶段2 不需氧直接参与');
has(s3.what, '与氧结合形成水', '阶段3 [H]+O2→水');
has(s3.what, '释放出大量的能量', '阶段3 释放大量能量');
eq(s3.site, '线粒体内膜', '阶段3 场所：线粒体内膜');
eq(s3.oxygen, '需要氧的参与', '阶段3 需要氧');

has(a.hMeaning, 'NAD+', 'NAD+');
has(a.hMeaning, 'NADH', 'NADH');
has(a.fullDef, '把葡萄糖等有机物彻底氧化分解', '有氧呼吸彻底氧化');

eq(a.vsBurning.length, 3, '与燃烧对比三点');
has(a.vsBurning[0], '过程温和', '有氧呼吸过程温和');
has(a.vsBurning[1], '逐步释放', '逐步释放');
has(a.vsBurning[2], '储存在 ATP 中', '部分储存在ATP');
has(a.vsBurningKey, '燃烧是「一次性爆炸」，有氧呼吸是「分期付款」', '燃烧vs呼吸的比喻');

/* ⚠ 必背数字 */
has(a.energy.total, '2 870 kJ', '1mol 葡萄糖彻底氧化 2870 kJ');
has(a.energy.atp, '977.28 kJ', '977.28 kJ 存进 ATP');
has(a.energy.efficiency, '34%', '转化效率约 34%');
has(a.energy.efficiencyMeaning, '变热正是恒温动物维持体温的来源', '散失的热用于维持体温');
has(a.whyStepwise, '逐级释放才能让能量被 ATP 逐步捕获', '为什么逐级释放');

/* 无氧呼吸 */
const an = RESPIRATION.anaerobic;
has(an.site, '都是在细胞质基质中进行的', '无氧呼吸都在细胞质基质');
eq(an.stages.length, 2, '无氧呼吸两阶段');
has(an.stages[0].what, '与有氧呼吸的第一个阶段完全相同', '阶段1 与有氧呼吸完全相同');
has(an.stages[1].what, '分解成酒精和二氧化碳，或者转化成乳酸', '阶段2 两种产物');
/* ⚠ 只有第一阶段产能 */
has(an.energyNote, '都只在第一阶段释放出少量的能量', '只有第一阶段产能');
has(an.energyNoteKey, '第二阶段不产生 ATP', '第二阶段不产ATP');

eq(an.equations.length, 2, '两个反应式');
has(an.equations[0].eq, '2C3H6O3（乳酸）', '乳酸式');
has(an.equations[1].eq, '2C2H5OH（酒精）+ 2CO2', '酒精式');
has(an.fullDef, '葡萄糖等有机物经过不完全分解', '无氧呼吸不彻底分解');

has(an.fermentation.def, '酵母菌、乳酸菌等微生物的无氧呼吸也叫作发酵', '发酵定义');
eq(an.fermentation.alcohol, '产生酒精的叫作酒精发酵', '酒精发酵');
eq(an.fermentation.lactic, '产生乳酸的叫作乳酸发酵', '乳酸发酵');

has(an.who, '马铃薯块茎', '马铃薯块茎能无氧呼吸');
has(an.who, '水稻根', '水稻根能无氧呼吸');
has(an.who, '苹果果实', '苹果果实能无氧呼吸');
has(an.who, '动物骨骼肌的肌细胞', '骨骼肌能无氧呼吸');
has(an.lactateReuse, '能在肝脏中再次转化为葡萄糖', '乳酸在肝脏变葡萄糖');

has(an.energy.total, '196.65 kJ', '1mol 葡萄糖成乳酸 196.65 kJ');
has(an.energy.atp, '61.08 kJ', '61.08 kJ 存进 ATP');
has(an.energy.rest, '近 69%', '近69%以热能散失');
has(an.energy.efficiency, '31%', '无氧效率约31%');

/* 有氧 vs 无氧 */
eq(RESPIRATION.compare.rows.length, 7, '对比表七行');
const row = (k) => RESPIRATION.compare.rows.find(r => r.item.includes(k));
eq(row('场所').aerobic, '细胞质基质 + 线粒体', '有氧场所含线粒体');
eq(row('场所').anaerobic, '细胞质基质', '无氧只在细胞质基质');
eq(row('是否需要氧').aerobic, '需要', '有氧需要氧');
eq(row('是否需要氧').anaerobic, '不需要', '无氧不需要氧');
eq(row('第一阶段').anaerobic, '完全相同', '无氧阶段1与有氧相同');
has(RESPIRATION.compare.difference, '有机物彻底氧化', '差异：彻底氧化');

/* 代谢枢纽 */
has(RESPIRATION.hub.def, '还是生物体代谢的枢纽', '细胞呼吸是代谢枢纽');
has(RESPIRATION.hub.examples[0], '可转化为甘油、氨基酸等非糖物质', '中间产物→甘油氨基酸');
has(RESPIRATION.hub.conclusion, '都可以通过细胞呼吸过程联系起来', '三大有机物通过呼吸联系');
has(RESPIRATION.hub.meaning, '交汇点就是细胞呼吸的中间产物', '交汇点=呼吸中间产物');

/* 应用 */
eq(RESPIRATION.applications.length, 7, '七个应用');
has(RESPIRATION.applications[0].why, '破伤风芽孢杆菌只能进行无氧呼吸', '透气抑制破伤风杆菌');
has(RESPIRATION.applications[3].why, '减弱它就减少损耗', '降低呼吸减少损耗');
has(RESPIRATION.applications[4].why, '乳酸的大量积累会使肌肉酸胀乏力', '慢跑避免乳酸堆积');

/* 内共生 */
has(RESPIRATION.endosymbiosis.claim, '吞噬了原始的需氧细菌', '内共生：吞噬需氧细菌');
eq(RESPIRATION.endosymbiosis.evidences.length, 4, '四条证据');
has(RESPIRATION.endosymbiosis.evidences[0].fact, '与细菌 DNA 相似的环状 DNA', '证据1 环状DNA');
has(RESPIRATION.endosymbiosis.evidences[3].fact, '像细菌一样进行分裂增殖', '证据4 分裂增殖');
has(RESPIRATION.endosymbiosis.limit, '是「证据支持」而不是「证据确证」', '内共生只是证据支持');

/* ═══════ 九、光合作用 ═══════ */
console.log('\n【光合作用】');
const ps = PHOTOSYNTHESIS;
has(ps.status, '唯一能够捕获和转化光能的生物学途径', '光合作用是唯一捕获光能的途径');
has(ps.status, '地球上最重要的化学反应', '地球上最重要的化学反应');
has(ps.def, '绿色植物通过叶绿体，利用光能', '光合作用定义');
has(ps.equation, '(CH2O) + O2', '总反应式');
has(ps.equationNote, '(CH2O) 表示糖类', '(CH2O)表示糖类');

/* 色素 */
const pg = ps.pigment;
has(pg.evidence, '白化苗', '白化苗证据');
has(pg.evidence, '叶片中的色素可能与光能的捕获有关', '色素与捕获光能有关');
has(pg.extraction.principle, '可以用无水乙醇提取', '无水乙醇提取色素');
has(pg.extraction.silica, '有助于研磨得充分', '二氧化硅助研磨');
has(pg.extraction.caco3, '防止研磨中色素被破坏', '碳酸钙防色素被破坏');
eq(pg.extraction.steps.length, 3, '提取三步');
has(pg.extraction.substitute, '95% 的乙醇加入适量无水碳酸钠', '95%乙醇+碳酸钠可替代');

has(pg.separation.method, '纸层析法', '纸层析法');
has(pg.separation.principle, '溶解度高的随层析液在滤纸上扩散得快', '溶解度高的扩散快');
has(pg.separation.liquid, '20 份在 60~90 ℃ 下分馏出来的石油醚', '层析液配方');
has(pg.separation.notch, '让层析液在滤纸上均匀推进', '剪两角的作用');
has(pg.separation.lineRepeat, '再重画一两次', '滤液细线重画');
has(pg.separation.mustNotTouch, '不能让滤液细线触及层析液', '细线不能触及层析液');

/* ⚠ 四种色素 */
eq(pg.kinds.length, 4, '四种色素');
const pig = (n) => pg.kinds.find(k => k.name === n);
eq(pig('叶绿素 a').color, '蓝绿色', '叶绿素a 蓝绿色');
eq(pig('叶绿素 b').color, '黄绿色', '叶绿素b 黄绿色');
eq(pig('胡萝卜素').color, '橙黄色', '胡萝卜素 橙黄色');
eq(pig('叶黄素').color, '黄色', '叶黄素 黄色');
eq(pig('叶绿素 a').group, '叶绿素', '叶绿素a 属叶绿素');
eq(pig('胡萝卜素').group, '类胡萝卜素', '胡萝卜素 属类胡萝卜素');
has(pig('叶绿素 a').groupShare, '3/4', '叶绿素约占 3/4');
has(pig('胡萝卜素').groupShare, '1/4', '类胡萝卜素约占 1/4');
eq(pig('胡萝卜素').order, 1, '胡萝卜素扩散第1');
eq(pig('叶绿素 b').order, 4, '叶绿素b扩散第4');

/* ⚠ 扩散顺序 */
has(pg.bandOrder, '胡萝卜素 → 叶黄素 → 叶绿素 a → 叶绿素 b', '扩散顺序');
has(pg.bandOrderWhy, '胡萝卜素在层析液中溶解度最高', '胡萝卜素溶解度最高');
has(pg.bandWidth, '带越宽说明含量越多', '带宽=含量');

has(pg.absorption.chlorophyll, '主要吸收蓝紫光和红光', '叶绿素吸收蓝紫光和红光');
has(pg.absorption.carotenoid, '主要吸收蓝紫光', '类胡萝卜素吸收蓝紫光');
has(pg.absorption.both, '都可以用于光合作用', '四种色素都能用于光合作用');
has(pg.absorption.greenTrap, '几乎不吸收绿光，绿光被反射出来', '叶片绿是反射绿光');
has(pg.absorption.plantFactory, '用绿光等于浪费电', '植物工厂不用绿光');

has(pg.spectrum.visible, '光合作用所利用的光都是可见光', '只用可见光');
has(pg.spectrum.range, '400~760 nm', '可见光 400~760nm');
has(pg.spectrum.uv, '小于 400 nm 的光是紫外光', '紫外光<400nm');
has(pg.spectrum.ir, '大于 760 nm 的光是红外光', '红外光>760nm');

/* 叶绿体 */
const cl = ps.chloroplast;
has(cl.envelope, '由双层膜包被', '叶绿体双层膜');
has(cl.grana, '圆饼状的囊状结构堆叠而成', '基粒由类囊体堆叠');
has(cl.grana, '这些囊状结构称为类囊体', '类囊体定义');
has(cl.pigmentSite, '色素就分布在类囊体的薄膜上', '色素在类囊体薄膜');
has(cl.stroma, '基粒与基粒之间充满了基质', '基粒间是基质');
has(cl.granaCount, '多的可达 100 个以上', '一个基粒可达100个类囊体');
/* ⚠ 必背数字 */
has(cl.area, '1 g 菠菜叶片中的类囊体的总面积竟有 60 m²', '1g菠菜 60m²');
has(cl.areaMeaning, '「用折叠扩大膜面积」策略的极致版本', '60m²是折叠策略');
has(cl.structuralBasis, '这是叶绿体捕获光能、进行光合作用的结构基础', '结构基础');

/* 恩格尔曼 */
const eg = ps.engelmann;
has(eg.who, '恩格尔曼', '恩格尔曼');
eq(eg.when, '1881 年', '1881年');
has(eg.material, '水绵', '材料：水绵');
has(eg.material, '需氧细菌', '材料：需氧细菌');
has(eg.exp1, '细菌只向叶绿体被光束照射到的部位集中', '实验1 细菌向被照部位集中');
has(eg.exp2, '聚集在红光和蓝紫光区域', '实验2 聚集在红光蓝紫光');
has(eg.conclusion, '直接证明了叶绿体能吸收光能用于光合作用放氧', '实验结论');
eq(eg.cleverness.length, 4, '巧妙之处四点');
has(eg.cleverness[1], '细菌是活的「氧气指示剂」', '细菌是氧气指示剂');
has(eg.cleverness[2], '同一装片上', '自身对照');
has(eg.cleverness[3], '排除空气中 O2 的干扰', '无空气排除干扰');

/* 原理探索 */
const hist = ps.history;
eq(hist.steps.length, 6, '探索史六步');
const hs = hist.steps;
has(hs[0].what, '甲醛', '19世纪末：甲醛假说');
has(hs[1].what, '甲醛对植物有毒害作用', '1928 否定甲醛假说');
eq(hs[1].status, '否定上面的假说', '1928 是「否定」');
has(hs[2].who, '希尔', '希尔');
eq(hs[2].when, '1937 年', '希尔 1937');
has(hs[2].def, '离体叶绿体在适当条件下发生水的光解、产生氧气', '希尔反应定义');
has(hs[2].meaning, '与糖类合成不是同一个化学反应', '希尔反应说明分阶段');
has(hs[3].who, '鲁宾', '鲁宾');
has(hs[3].who, '卡门', '卡门');
eq(hs[3].when, '1941 年', '鲁宾卡门 1941');
has(hs[3].method, '同位素示踪法', '同位素示踪法');
has(hs[3].result, '第二组释放的都是 18O2', '第二组释放 18O2');
has(hs[3].conclusion, '氧元素全部来自水', '氧全部来自水');
has(hs[4].who, '阿尔农', '阿尔农');
has(hs[4].what, '叶绿体可合成 ATP', '阿尔农发现叶绿体合成ATP');
has(hs[4].what, '总是与水的光解相伴随', 'ATP合成伴随水光解');
has(hs[5].who, '卡尔文', '卡尔文');
has(hs[5].method, '14C 标记的 14CO2', '卡尔文用 14C');
has(hist.overall, '而是分阶段进行的', '总体结论：分阶段');

/* 光反应 */
const lr = ps.lightReaction;
eq(lr.site, '类囊体的薄膜上', '光反应场所');
eq(lr.condition, '必须有光', '光反应必须有光');
eq(lr.uses.length, 2, '光能两个用途');
has(lr.uses[0].what, '将水分解为氧和 H+', '用途1 水的光解');
has(lr.uses[0].detail, 'NADPH', '形成 NADPH');
has(lr.uses[0].role, '作为活泼的还原剂', 'NADPH 是还原剂');
has(lr.uses[1].what, '促使 ADP 与 Pi 反应形成 ATP', '用途2 合成 ATP');
has(lr.waterSplit, '被叶绿体夺去两个电子', '水被夺去两个电子');
has(lr.outputs, '产物有两样：ATP 和 NADPH', '光反应两个产物');

/* 暗反应 */
const dr = ps.darkReaction;
eq(dr.site, '叶绿体的基质中', '暗反应场所');
/* ⚠ 最高频错点 */
eq(dr.condition, '有没有光都能进行', '暗反应有没有光都能进行');
has(dr.conditionTrap, '不叫「必须在黑暗中」', '暗反应名字误导');
eq(dr.steps.length, 3, '暗反应三步');
has(dr.steps[0].name, 'CO2 的固定', '第1步 CO2固定');
has(dr.steps[0].detail, '很快形成两个 C3 分子', '1分子CO2→2个C3');
has(dr.steps[1].what, '接受 ATP 和 NADPH 释放的能量', 'C3还原用ATP和NADPH');
has(dr.steps[2].what, '又形成 C5', '再生C5');
has(dr.c3c5, '3-磷酸甘油酸', 'C3=3-磷酸甘油酸');
has(dr.c3c5, '核酮糖-1,5-二磷酸', 'C5=RuBP');
has(dr.cycle, 'C5 到 C3 再到 C5 的循环', '卡尔文循环');
has(dr.inputs, 'ATP 和 NADPH', '暗反应输入');
has(dr.outputs, 'ADP、Pi 和 NADP+', '暗反应还给光反应');

/* 两阶段关系 */
has(ps.relation.lightToDark, '光反应为暗反应提供 ATP 和 NADPH', '光→暗：ATP+NADPH');
has(ps.relation.darkToLight, '暗反应为光反应提供 ADP、Pi 和 NADP+', '暗→光：ADP+Pi+NADP+');
has(ps.relation.energyFlow, '光能 → ATP 和 NADPH 中的化学能 → 糖类等有机物中的化学能', '能量流');
has(ps.relation.bigPicture, '光能通过驱动光合作用而驱动生命世界的运转', '光驱动生命世界');
has(ps.relation.product, '还有一部分是蔗糖', '产物有蔗糖');

/* 强度 */
has(ps.intensity.def, '单位时间内通过光合作用制造糖类的数量', '光合作用强度定义');
has(ps.intensity.netVsGrossAnswer, '总光合 − 呼吸消耗', '净光合=总光合-呼吸');
eq(ps.intensity.factors.length, 4, '四类影响因素');
has(ps.intensity.factorLogic, '只要影响到原料、能量的供应', '因素推导逻辑');

/* 光照强度实验 */
const li = ps.lightIntensityExperiment;
has(li.materials, '0.6 cm', '打孔器 0.6cm');
has(li.materials, '5 W LED 台灯', '5W LED 台灯');
has(li.principle, '叶片因为细胞间隙充满了水，所以全部沉到水底', '原理：叶片沉底');
has(li.principle, '浮起的快慢就是光合速率的指标', '浮起快慢=光合速率');
eq(li.steps.length, 6, '实验六步');
has(li.steps[4], '10 片圆形小叶片', '每杯10片');
has(li.steps[3], '1%~2% 的 NaHCO3', 'NaHCO3 提供 CO2');
has(li.lightControl, '利用小烧杯与光源的距离来调节光照强度', '用距离调节光照强度');
has(li.whyVacuum, '把叶片细胞间隙里的气体抽出来', '抽气让叶片沉底');

/* 化能合成 */
const ch = ps.chemosynthesis;
has(ch.def, '利用体外环境中的某些无机物氧化时所释放的能量来制造有机物', '化能合成定义');
has(ch.example, '硝化细菌', '硝化细菌');
has(ch.example, '氨（NH3）氧化成亚硝酸（HNO2）', 'NH3→HNO2');
has(ch.key, '判据是「能量来源」', '化能合成判据');
has(ch.contrast, '光合作用用光能，化能合成用化学能', '两者能量来源不同');

/* ═══════ 十、本章骨架 ═══════ */
console.log('\n【本章骨架】');
has(ENERGY_CHAIN.line, '酶降低门槛让它能发生', '骨架：酶降低门槛');
eq(ENERGY_CHAIN.chain.length, 4, '四步链');
eq(ENERGY_CHAIN.chain[0].role, '门槛', '第1步 门槛');
eq(ENERGY_CHAIN.chain[1].role, '货币', '第2步 货币');
eq(ENERGY_CHAIN.chain[2].role, '充值', '第3步 充值');
eq(ENERGY_CHAIN.chain[3].role, '原始来源', '第4步 原始来源');
has(ENERGY_CHAIN.core, '物质是能量的载体，能量是物质变化的动力', '核心观念');
has(ENERGY_CHAIN.coreMeaning, '两者是一件事的两面', '物质与能量是一体两面');

/* ⚠ 三个必背数字 */
eq(ENERGY_CHAIN.numbers.length, 3, '三个能量数字');
has(ENERGY_CHAIN.numbers[0].value, '30.54 kJ', '数字1 ATP 30.54kJ');
has(ENERGY_CHAIN.numbers[1].value, '2 870 kJ', '数字2 有氧 2870kJ');
has(ENERGY_CHAIN.numbers[2].value, '196.65 kJ', '数字3 无氧 196.65kJ');
has(ENERGY_CHAIN.numbersMeaning, '约 15 倍', '有氧是无氧约15倍');

eq(ENERGY_CHAIN.atpSources.length, 2, '两条 ATP 来源');
has(ENERGY_CHAIN.atpSources[0], '光合作用的光反应阶段', '来源1 光反应');
has(ENERGY_CHAIN.atpSources[1], '所有活细胞都能通过细胞呼吸', '来源2 所有活细胞呼吸');

has(ENERGY_CHAIN.methods.isotope, '18O 标记 H2O 和 CO2', '同位素法：18O');
has(ENERGY_CHAIN.methods.isotope, '14C 标记 CO2', '同位素法：14C');
has(ENERGY_CHAIN.methods.hypothesis, '本章两次出现「先给假说、再用新证据推翻」', '假说-推翻出现两次');
has(ENERGY_CHAIN.methods.technique, '技术决定认知', '技术决定认知');
has(ENERGY_CHAIN.methods.variables, '自变量（我改的）', '控制变量法');

has(ENERGY_CHAIN.structureFunction.mitochondria, '扩大内膜面积', '线粒体：扩大内膜面积');
has(ENERGY_CHAIN.structureFunction.chloroplast, '极大扩展受光面积', '叶绿体：扩展受光面积');
has(ENERGY_CHAIN.structureFunction.sameStrategy, '用折叠扩大膜面积', '同一策略用两次');
has(ENERGY_CHAIN.structureFunction.link, '第3章', '与第3章呼应');

eq(ENERGY_CHAIN.summaryPoints.length, 8, '本章小结八条');
eq(ENERGY_CHAIN.goals.length, 4, '四个发展目标');
has(ENERGY_CHAIN.goals[0], '物质是能量的载体，能量是物质变化的动力', '目标1 物质能量观');

/* ═══════ 十一、易错题 ═══════ */
console.log('\n【易错题】');
ok(TRAPS.length >= 70, `易错题不少于 70 道（实际 ${TRAPS.length}）`);
for (const t of TRAPS) {
  ok(typeof t.q === 'string' && t.q.length > 0, `题目非空：${t.q.slice(0, 12)}`);
  ok(typeof t.answer === 'boolean', `答案布尔：${t.q.slice(0, 12)}`);
  ok(typeof t.why === 'string' && t.why.length > 10, `理由充分：${t.q.slice(0, 12)}`);
}
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 20 && fCount > 20, `对错分布合理（对 ${tCount}，错 ${fCount}）`);

/* 酶 */
eq(trapOf('酶只能在细胞内起作用').answer, false, '酶只能细胞内：错');
eq(trapOf('所有的酶都是蛋白质').answer, false, '所有酶都是蛋白质：错');
eq(trapOf('酶是具有催化作用的有机物').answer, true, '酶是催化作用的有机物：对');
eq(trapOf('酶能为反应物提供能量').answer, false, '酶提供能量：错');
eq(trapOf('加热和加催化剂都能加快反应，原理是一样的').answer, false, '加热=催化原理一样：错');
eq(trapOf('一种酶只能催化一种化学反应').answer, false, '一种酶只催化一种反应：错');
eq(trapOf('过酸、过碱或低温都会使酶的空间结构遭到破坏而永久失活').answer, false, '低温也永久失活：错');
eq(trapOf('酶制剂适宜在低温下保存').answer, true, '酶制剂低温保存：对');
eq(trapOf('酶活性可以用酶的数量来表示').answer, false, '酶活性=数量：错');
eq(trapOf('胃蛋白酶的最适 pH 约为 7').answer, false, '胃蛋白酶最适pH=7：错');
eq(trapOf('唾液淀粉酶随唾液流入胃后仍能高效催化淀粉水解').answer, false, '唾液淀粉酶在胃里有效：错');
eq(trapOf('能够促使唾液淀粉酶水解的酶是淀粉酶').answer, false, '淀粉酶水解淀粉酶：错');
eq(trapOf('加酶洗衣粉中的酶是直接从生物体中提取的').answer, false, '加酶洗衣粉酶直接提取：错');
eq(trapOf('用酶法生产葡萄糖比用盐酸催化水解更优越').answer, true, '酶法优于盐酸法：对');
eq(trapOf('细胞中所有的酶都在细胞质基质中起作用').answer, false, '所有酶都在细胞质基质：错');

/* ATP */
eq(trapOf('ATP 是细胞内最重要的储能物质').answer, false, 'ATP是储能物质：错');
eq(trapOf('ATP 分子的结构简式是 A—P—P~P').answer, false, '结构简式写错：错');
eq(trapOf('ATP 中的 A 代表腺嘌呤').answer, false, 'A=腺嘌呤：错');
eq(trapOf('1 mol ATP 水解释放的能量约为 30.54 kJ').answer, true, '30.54kJ：对');
eq(trapOf('ATP 与 ADP 的相互转化是单向的').answer, false, 'ATP/ADP单向：错');
eq(trapOf('人体内 ATP 的总量很多，所以能长时间剧烈运动').answer, false, 'ATP总量很多：错');
eq(trapOf('动物细胞中 ATP 合成的能量只能来自呼吸作用').answer, true, '动物ATP只来自呼吸：对');
eq(trapOf('ATP 合成所需的能量由磷酸提供').answer, false, 'ATP能量由磷酸提供：错');
eq(trapOf('离子通过离子泵的跨膜运输属于协助扩散').answer, false, '离子泵属协助扩散：错');
eq(trapOf('动物一氧化碳中毒会降低离子泵跨膜运输离子的速率').answer, true, 'CO中毒降低主动运输：对');
eq(trapOf('加入蛋白质变性剂会提高离子泵跨膜运输离子的速率').answer, false, '变性剂提高速率：错');
eq(trapOf('吸能反应和放能反应都直接与 ATP 的水解相联系').answer, false, '吸能放能都连ATP水解：错');

/* 呼吸 */
eq(trapOf('细胞呼吸必须有氧参与').answer, false, '细胞呼吸必须有氧：错');
eq(trapOf('有氧呼吸的场所是线粒体').answer, false, '有氧呼吸场所=线粒体：错');
eq(trapOf('有氧呼吸三个阶段都产生 ATP').answer, true, '有氧三阶段都产ATP：对');
eq(trapOf('无氧呼吸两个阶段都产生 ATP').answer, false, '无氧两阶段都产ATP：错');
eq(trapOf('有氧呼吸第三阶段产生水，第二阶段消耗水').answer, true, '第三阶段产水第二阶段耗水：对');
eq(trapOf('有氧呼吸释放的能量全部储存在 ATP 中').answer, false, '能量全部存ATP：错');
eq(trapOf('无氧呼吸产生的乳酸可以在肝脏中再次转化为葡萄糖').answer, true, '乳酸在肝脏变糖：对');
eq(trapOf('只有微生物和动物细胞能进行无氧呼吸').answer, false, '只有微生物动物能无氧呼吸：错');
eq(trapOf('乳酸菌无氧呼吸会产生 CO2，所以酸奶会胀袋').answer, false, '乳酸菌产CO2：错');
eq(trapOf('酵母菌是兼性厌氧菌').answer, true, '酵母菌兼性厌氧：对');
eq(trapOf('酵母菌培养时间短一点更好，可以节省时间').answer, false, '培养时间短更好：错');
eq(trapOf('探究酵母菌无氧呼吸时，B 瓶封口后应立即连通澄清石灰水').answer, false, 'B瓶封口立即连通：错');
eq(trapOf('对比实验和空白对照实验是一回事').answer, false, '对比实验=空白对照：错');
eq(trapOf('储藏水果蔬菜时氧气浓度越低越好').answer, false, '氧气越低越好：错');
eq(trapOf('包扎伤口时要用透气的纱布，是因为破伤风芽孢杆菌只能进行无氧呼吸').answer, true, '透气抑制破伤风：对');
eq(trapOf('慢跑比快跑更健康，原因之一是有氧运动能避免肌细胞产生大量乳酸').answer, true, '慢跑避免乳酸：对');
eq(trapOf('细胞呼吸只是为生物体提供能量，没有其他作用').answer, false, '细胞呼吸只供能：错');
eq(trapOf('有氧呼吸过程含有无氧呼吸的步骤').answer, true, '有氧含无氧步骤：对');
eq(trapOf('线粒体起源的内共生学说已被完全证实').answer, false, '内共生已被完全证实：错');

/* 光合 */
eq(trapOf('光合作用释放的氧气中的氧元素来自二氧化碳').answer, false, 'O2来自CO2：错');
eq(trapOf('光合作用释放的氧气中的氧元素来自水').answer, true, 'O2来自水：对');
eq(trapOf('光合作用的暗反应只能在黑暗条件下进行').answer, false, '暗反应只能黑暗中：错');
eq(trapOf('光反应只能在光照条件下进行').answer, true, '光反应必须有光：对');
eq(trapOf('影响光反应的因素不会影响暗反应').answer, false, '影响光反应不影响暗反应：错');
eq(trapOf('植物叶片呈现绿色，是因为叶绿体吸收了绿光').answer, false, '叶片绿因吸收绿光：错');
eq(trapOf('植物工厂里用绿光照射蔬菜效果最好').answer, false, '绿光效果最好：错');
eq(trapOf('叶绿体中只有叶绿素吸收的光能才能用于光合作用').answer, false, '只有叶绿素的光能用：错');
eq(trapOf('叶绿体的类囊体上有巨大的膜面积，有利于充分吸收光能').answer, true, '类囊体膜面积大：对');
eq(trapOf('所有植物细胞中都含有 4 种光合色素').answer, false, '所有植物细胞都有4种色素：错');
eq(trapOf('纸层析分离色素时，扩散最快的是叶绿素 a').answer, false, '扩散最快是叶绿素a：错');
eq(trapOf('滤纸条上最宽的色素带是叶绿素 a 的').answer, true, '最宽带是叶绿素a：对');
eq(trapOf('分离色素时，滤液细线要浸入层析液中').answer, false, '细线要浸入层析液：错');
eq(trapOf('提取色素时加入碳酸钙是为了让研磨更充分').answer, false, '碳酸钙助研磨：错');
eq(trapOf('恩格尔曼的实验直接证明了叶绿体能吸收光能用于光合作用放氧').answer, true, '恩格尔曼直接证明：对');
eq(trapOf('恩格尔曼用三棱镜实验发现需氧细菌聚集在绿光区域').answer, false, '细菌聚集在绿光区：错');
eq(trapOf('希尔反应说明水的光解和糖类的合成是同一个化学反应').answer, false, '希尔反应说明是同一反应：错');
eq(trapOf('光反应为暗反应提供 ATP 和 NADPH').answer, true, '光反应供ATP和NADPH：对');
eq(trapOf('暗反应中 CO2 与 C3 结合后被固定').answer, false, 'CO2与C3结合：错');
eq(trapOf('暗反应中一分子 CO2 被固定后形成一个 C3 分子').answer, false, '1CO2→1C3：错');
eq(trapOf('卡尔文循环是指 C5 → C3 → C5 的循环').answer, true, '卡尔文循环C5→C3→C5：对');
eq(trapOf('硝化细菌能进行光合作用').answer, false, '硝化细菌光合作用：错');
eq(trapOf('化能合成作用和光合作用都是自养，本质相同').answer, false, '化能合成=光合作用：错');
eq(trapOf('光合作用的产物只有淀粉').answer, false, '产物只有淀粉：错');
eq(trapOf('夏季晴天中午光合作用强度下降，是因为光照太强').answer, false, '光合午休因光照太强：错');
eq(trapOf('叶绿体不同于线粒体的特点之一是能分解水产生氧气和 [H]').answer, true, '叶绿体能分解水：对');

/* ═══════ 十二、查询函数 ═══════ */
console.log('\n【查询函数】');
/* enzymeOf */
eq(enzymeOf('过氧化氢酶').底物, '过氧化氢', '过氧化氢酶底物');
eq(enzymeOf('淀粉酶').底物, '淀粉', '淀粉酶底物');
has(enzymeOf('淀粉酶').专一性, '不能催化蔗糖水解', '淀粉酶不催化蔗糖');
eq(enzymeOf('脲酶').底物, '尿素', '脲酶底物');
eq(enzymeOf('胃蛋白酶').最适pH, '1.5', '胃蛋白酶最适pH');
eq(enzymeOf('蛋白酶').底物, '蛋白质', '蛋白酶底物');
eq(enzymeOf('脂肪酶').底物, '脂肪', '脂肪酶底物');
eq(enzymeOf('果胶酶').底物, '果胶', '果胶酶底物');
has(enzymeOf('溶菌酶').底物, '细菌细胞壁', '溶菌酶底物');
eq(enzymeOf('纤维素酶').底物, '纤维素', '纤维素酶底物');
eq(enzymeOf('未知酶'), null, '未知酶→null');

/* enzymeFeatureOf */
eq(enzymeFeatureOf('酶的催化效率是无机催化剂的 10⁷~10¹³ 倍'), '高效性', '催化效率→高效性');
eq(enzymeFeatureOf('每滴 FeCl3 溶液中的 Fe3+ 数，大约是每滴研磨液中过氧化氢酶分子数的 25 万倍'), '高效性', '25万倍→高效性');
eq(enzymeFeatureOf('每一种酶只能催化一种或一类化学反应'), '专一性', '一种或一类→专一性');
eq(enzymeFeatureOf('过氧化氢酶只能催化过氧化氢分解，不能催化其他化学反应'), '专一性', '不能催化其他→专一性');
eq(enzymeFeatureOf('过酸、过碱或温度过高，会使酶的空间结构遭到破坏，使酶永久失活'), '作用条件较温和', '永久失活→条件较温和');
eq(enzymeFeatureOf('在 0 ℃ 左右时，酶的活性很低，但酶的空间结构稳定'), '作用条件较温和', '低温活性低→条件较温和');
eq(enzymeFeatureOf('酶制剂适宜在低温下保存'), '作用条件较温和', '低温保存→条件较温和');
eq(enzymeFeatureOf('无关描述'), null, '无关→null');

/* respirationTypeOf */
eq(respirationTypeOf('无氧呼吸两个阶段都产生 ATP'), '无氧呼吸', '无氧→无氧呼吸');
eq(respirationTypeOf('有氧呼吸第三阶段在线粒体内膜上进行'), '有氧呼吸', '线粒体→有氧呼吸');
eq(respirationTypeOf('在缺氧条件下，肌细胞产生大量乳酸'), '无氧呼吸', '缺氧乳酸→无氧呼吸');
eq(respirationTypeOf('葡萄糖彻底氧化分解成二氧化碳和水'), '有氧呼吸', '彻底氧化→有氧呼吸');
eq(respirationTypeOf('密封发酵产生酒精'), '无氧呼吸', '密封酒精→无氧呼吸');
eq(respirationTypeOf('无关描述'), null, '无关→null');

/* respirationStageOf */
const st1 = respirationStageOf('1 分子的葡萄糖分解成 2 分子的丙酮酸');
eq(st1.stage, 1, '葡萄糖→丙酮酸 阶段1');
eq(st1.site, '细胞质基质', '阶段1 场所');
eq(st1.oxygen, '不需要氧', '阶段1 不需氧');
eq(st1.atp, '少量', '阶段1 少量ATP');
const st2 = respirationStageOf('丙酮酸和水彻底分解成二氧化碳和 [H]');
eq(st2.stage, 2, '丙酮酸+水 阶段2');
eq(st2.site, '线粒体基质', '阶段2 场所');
eq(st2.atp, '少量', '阶段2 少量ATP');
const st3 = respirationStageOf('上述两个阶段产生的 [H]，与氧结合形成水');
eq(st3.stage, 3, '[H]+氧→水 阶段3');
eq(st3.site, '线粒体内膜', '阶段3 场所');
eq(st3.atp, '大量', '阶段3 大量ATP');
eq(respirationStageOf('无关描述'), null, '无关→null');

/* photoStageOf */
eq(photoStageOf('CO2 与 C5 结合，这个过程称作 CO2 的固定'), '暗反应', 'CO2固定→暗反应');
eq(photoStageOf('水分解为氧和 H+，氧直接以氧分子的形式释放出去'), '光反应', '水的光解→光反应');
eq(photoStageOf('在类囊体的薄膜上进行，形成 ATP 和 NADPH'), '光反应', '类囊体→光反应');
eq(photoStageOf('在叶绿体的基质中，C3 接受 ATP 和 NADPH 释放的能量并被还原'), '暗反应', 'C3还原→暗反应');
eq(photoStageOf('C5 又形成，可以参与 CO2 的固定'), '暗反应', 'C5再生→暗反应');
eq(photoStageOf('无关描述'), null, '无关→null');

/* pigmentOf */
eq(pigmentOf('叶绿素 a').color, '蓝绿色', '叶绿素a 蓝绿色');
eq(pigmentOf('叶绿素 b').color, '黄绿色', '叶绿素b 黄绿色');
eq(pigmentOf('胡萝卜素').color, '橙黄色', '胡萝卜素 橙黄色');
eq(pigmentOf('叶黄素').color, '黄色', '叶黄素 黄色');
eq(pigmentOf('胡萝卜素').order, 1, '胡萝卜素 order 1');
eq(pigmentOf('叶黄素').order, 2, '叶黄素 order 2');
eq(pigmentOf('叶绿素 a').order, 3, '叶绿素a order 3');
eq(pigmentOf('叶绿素 b').order, 4, '叶绿素b order 4');
has(pigmentOf('叶绿素 a').absorb, '蓝紫光和红光', '叶绿素a 吸收');
has(pigmentOf('胡萝卜素').absorb, '蓝紫光', '胡萝卜素 吸收');
eq(pigmentOf('花青素'), null, '花青素不是光合色素→null');

/* ═══════ 汇总 ═══════ */
console.log(`\n${'='.repeat(50)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败\n`);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
