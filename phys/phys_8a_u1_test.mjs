import * as M from './phys_8a_u1.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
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

/* ===== 0. 导出清单与函数类型（陷阱 83：必须显式字面量引用） ===== */

eq(typeof M.layerOf, 'function', 'layerOf 是函数');
eq(typeof M.measureOf, 'function', 'measureOf 是函数');
eq(typeof M.deviceOf, 'function', 'deviceOf 是函数');
eq(typeof M.unitOf, 'function', 'unitOf 是函数');
eq(typeof M.motionOf, 'function', 'motionOf 是函数');
eq(typeof M.speedOf, 'function', 'speedOf 是函数');
eq(typeof M.motionTypeOf, 'function', 'motionTypeOf 是函数');
eq(typeof M.formulaOf, 'function', 'formulaOf 是函数');
eq(typeof M.experimentOf, 'function', 'experimentOf 是函数');
eq(typeof M.exampleOf, 'function', 'exampleOf 是函数');
eq(typeof M.termOf, 'function', 'termOf 是函数');
eq(typeof M.numberOf, 'function', 'numberOf 是函数');
eq(typeof M.exerciseOf, 'function', 'exerciseOf 是函数');
eq(typeof M.trapOf, 'function', 'trapOf 是函数');

arr(M.TRAPS, 'TRAPS 是非空数组');
arr(M.TRAPS_MEASURE, 'TRAPS_MEASURE 是非空数组');
arr(M.TRAPS_DESCRIBE, 'TRAPS_DESCRIBE 是非空数组');
arr(M.TRAPS_SPEED, 'TRAPS_SPEED 是非空数组');
arr(M.TERM_LIST, 'TERM_LIST 是非空数组');
arr(M.NUM_LIST, 'NUM_LIST 是非空数组');

eq(keysOf(M.Q4F), '0,1,2,3', 'Q4F 是数组');
eq(M.Q4F.join(','), Q4K, 'Q4F 四字段');
eq(M.LFF.join(','), LFK, 'LFF 四字段');
eq(M.TF.join(','), TK, 'TF 四字段');
eq(M.NMF.join(','), NMK, 'NMF 四字段');

/* ===== 1. 章扉页与骨架 ===== */

eq(M.UNIT_OPENING.book, '八年级上册', 'UNIT_OPENING 册');
eq(M.UNIT_OPENING.chapter, '第一章', 'UNIT_OPENING 章');
eq(M.UNIT_OPENING.title, '机械运动', 'UNIT_OPENING 标题');
eq(M.UNIT_OPENING.sections.length, 4, 'UNIT_OPENING 四节');
eq(M.UNIT_OPENING.sections.map((x) => x.no).join(','), '1.1,1.2,1.3,1.4', 'UNIT_OPENING 节号顺序');
eq(M.UNIT_OPENING.sections[0].name, '长度和时间的测量', 'UNIT_OPENING 1.1 名');
eq(M.UNIT_OPENING.sections[1].name, '运动的描述', 'UNIT_OPENING 1.2 名');
eq(M.UNIT_OPENING.sections[2].name, '运动的快慢', 'UNIT_OPENING 1.3 名');
eq(M.UNIT_OPENING.sections[3].name, '测量平均速度', 'UNIT_OPENING 1.4 名');
eq(M.UNIT_OPENING.page_start, 11, 'UNIT_OPENING 起始书页');
eq(M.UNIT_OPENING.page_end, 30, 'UNIT_OPENING 结束书页');

has(M.UNIT_SKELETON.chain, '怎么量', 'UNIT_SKELETON 链条第一环');
has(M.UNIT_SKELETON.chain, '怎么判断动没动', 'UNIT_SKELETON 链条第二环');
has(M.UNIT_SKELETON.chain, '怎么比快慢', 'UNIT_SKELETON 链条第三环');
has(M.UNIT_SKELETON.chain, '怎么把速度测出来', 'UNIT_SKELETON 链条第四环');
eq(M.UNIT_SKELETON.sections.length, 4, 'UNIT_SKELETON 四节');
has(M.UNIT_SKELETON.singleCriterion, '有没有选取标准', 'UNIT_SKELETON 单一判据');
has(M.UNIT_SKELETON.singleCriterion, '参照物', 'UNIT_SKELETON 判据提到参照物');

eq(M.CONCEPT_MAP.center, '机械运动', 'CONCEPT_MAP 中心');
eq(M.CONCEPT_MAP.branches.length, 4, 'CONCEPT_MAP 四个分支');
eq(M.CONCEPT_MAP.branches.map((b) => b.name).join(','), '怎么量,怎么判断,怎么比快慢,怎么测', 'CONCEPT_MAP 分支名');
for (const b of M.CONCEPT_MAP.branches) arr(b.children, 'CONCEPT_MAP 分支 ' + b.name + ' 有子项');

/* ===== 2. 1.1 长度和时间的测量 ===== */

eq(M.S1_INTRO.no, '1.1', 'S1_INTRO 节号');
eq(M.S1_INTRO.name, '长度和时间的测量', 'S1_INTRO 节名');
has(M.S1_INTRO.question, '两根小棒', 'S1_INTRO 问题');
has(M.S1_INTRO.body, '仅凭感觉去判断', 'S1_INTRO 正文含仅凭感觉');
has(M.S1_INTRO.body, '不一定正确', 'S1_INTRO 正文含不一定正确');
has(M.S1_INTRO.note, '可定性或定量描述', 'S1_INTRO 旁注物理量定义');
has(M.S1_INTRO.note, '比较的过程', 'S1_INTRO 旁注测量是比较');

eq(M.LENGTH_UNITS.base, '米', 'LENGTH_UNITS 基本单位');
eq(M.LENGTH_UNITS.baseSymbol, 'm', 'LENGTH_UNITS 符号');
eq(M.LENGTH_UNITS.english, 'metre', 'LENGTH_UNITS 英文');
eq(M.LENGTH_UNITS.table.length, 6, 'LENGTH_UNITS 六个单位');
eq(M.LENGTH_UNITS.table.map((u) => u.symbol).join(','), 'km,dm,cm,mm,µm,nm', 'LENGTH_UNITS 单位顺序');
eq(M.LENGTH_UNITS.table[0].relation, '1 km = 1 000 m = 10³ m', 'LENGTH_UNITS km 换算');
eq(M.LENGTH_UNITS.table[1].relation, '1 dm = 0.1 m = 10⁻¹ m', 'LENGTH_UNITS dm 换算');
eq(M.LENGTH_UNITS.table[2].relation, '1 cm = 0.01 m = 10⁻² m', 'LENGTH_UNITS cm 换算');
eq(M.LENGTH_UNITS.table[3].relation, '1 mm = 0.001 m = 10⁻³ m', 'LENGTH_UNITS mm 换算');
eq(M.LENGTH_UNITS.table[4].relation, '1 µm = 0.000 001 m = 10⁻⁶ m', 'LENGTH_UNITS µm 换算');
eq(M.LENGTH_UNITS.table[5].relation, '1 nm = 0.000 000 001 m = 10⁻⁹ m', 'LENGTH_UNITS nm 换算');
has(M.LENGTH_UNITS.anchors, '1.5 m', 'LENGTH_UNITS 走两步 1.5 m');
has(M.LENGTH_UNITS.anchors, '0.75 m', 'LENGTH_UNITS 课桌 0.75 m');

eq(M.LENGTH_TOOLS.threeQuestions.length, 3, 'LENGTH_TOOLS 三个必查项');
has(M.LENGTH_TOOLS.threeQuestions[0], '零刻度线', 'LENGTH_TOOLS 问题1');
has(M.LENGTH_TOOLS.threeQuestions[1], '测量的范围', 'LENGTH_TOOLS 问题2');
has(M.LENGTH_TOOLS.threeQuestions[2], '分度值', 'LENGTH_TOOLS 问题3');
has(M.LENGTH_TOOLS.threeQuestions[2], '精确程度', 'LENGTH_TOOLS 分度值反映精确程度');
has(M.LENGTH_TOOLS.principle, '都要首先了解', 'LENGTH_TOOLS 原则');
has(M.LENGTH_TOOLS.rangeNote, '上限和下限的差', 'LENGTH_TOOLS 量程定义');
eq(M.LENGTH_TOOLS.chooseExamples.length, 2, 'LENGTH_TOOLS 两个选择例子');
eq(M.LENGTH_TOOLS.chooseExamples[0].tool, '卷尺', 'LENGTH_TOOLS 门窗选卷尺');
has(M.LENGTH_TOOLS.chooseExamples[1].tool, '游标卡尺', 'LENGTH_TOOLS 螺母选游标卡尺');

eq(M.RULER_RULES.rules.length, 3, 'RULER_RULES 三规则');
eq(M.RULER_RULES.rules.map((r) => r.name).join(','), '正确放置刻度尺,读数,记录', 'RULER_RULES 规则名');
has(M.RULER_RULES.rules[0].content, '零刻度线对准', 'RULER_RULES 放置要求1');
has(M.RULER_RULES.rules[0].content, '紧靠', 'RULER_RULES 放置要求2');
has(M.RULER_RULES.rules[0].content, '平行', 'RULER_RULES 放置要求3');
has(M.RULER_RULES.rules[0].content, '不能歪斜', 'RULER_RULES 放置要求4');
has(M.RULER_RULES.rules[1].content, '视线要正对刻度线', 'RULER_RULES 读数要求');
has(M.RULER_RULES.rules[2].content, '必须注明测量单位', 'RULER_RULES 记录要求1');
has(M.RULER_RULES.rules[2].content, '没有单位的记录是没有意义的', 'RULER_RULES 记录要求2');

eq(M.TABLE_1_1_LENGTH.rows.length, 4, 'TABLE_1_1 四行可配对');
eq(M.TABLE_1_1_LENGTH.rows[0].value, '8 848.86 m', 'TABLE_1_1 珠峰海拔');
eq(M.TABLE_1_1_LENGTH.rows[1].value, '约 7×10⁻⁵ m', 'TABLE_1_1 头发丝直径');
eq(M.TABLE_1_1_LENGTH.rows[2].value, '1.435 m', 'TABLE_1_1 铁路轨距');
eq(M.TABLE_1_1_LENGTH.rows[3].value, '1.5×10¹¹ m', 'TABLE_1_1 日地距离');
eq(M.TABLE_1_1_LENGTH.orphanValues.length, 4, 'TABLE_1_1 四个孤儿数值');
has(M.TABLE_1_1_LENGTH.caveat, 'R-C29', 'TABLE_1_1 标了 caveat 依据');

eq(M.TIME_UNITS.base, '秒', 'TIME_UNITS 基本单位');
eq(M.TIME_UNITS.baseSymbol, 's', 'TIME_UNITS 符号');
eq(M.TIME_UNITS.english, 'second', 'TIME_UNITS 英文');
has(M.TIME_UNITS.history, '地球自转一周', 'TIME_UNITS 由来');
eq(M.TIME_UNITS.table.length, 2, 'TIME_UNITS 两个换算');
eq(M.TIME_UNITS.table[0].relation, '1 h = 60 min', 'TIME_UNITS h 换算');
eq(M.TIME_UNITS.table[1].relation, '1 min = 60 s', 'TIME_UNITS min 换算');
has(M.TIME_UNITS.instruments.ancient, '日晷', 'TIME_UNITS 古代仪器');
has(M.TIME_UNITS.instruments.ancient, '沙漏', 'TIME_UNITS 沙漏');
has(M.TIME_UNITS.instruments.lab, '秒表', 'TIME_UNITS 实验室秒表');
has(M.TIME_UNITS.instruments.precise, '上千万年误差不超过 1 s', 'TIME_UNITS 铯原子钟精度');

eq(M.TABLE_1_2_TIME.rows.length, 4, 'TABLE_1_2 四行可配对');
eq(M.TABLE_1_2_TIME.rows[0].value, '约 10⁻¹⁷ s', 'TABLE_1_2 最短激光脉冲');
eq(M.TABLE_1_2_TIME.rows[1].value, '8.6×10⁴ s', 'TABLE_1_2 地球自转周期');
eq(M.TABLE_1_2_TIME.rows[2].value, '3.2×10⁷ s', 'TABLE_1_2 地球公转周期');
eq(M.TABLE_1_2_TIME.rows[3].value, '9.58 s', 'TABLE_1_2 百米世界纪录');
eq(M.TABLE_1_2_TIME.orphanValues.length, 4, 'TABLE_1_2 四个孤儿数值');

has(M.ERROR_CONCEPT.define, '测量值与真实值之间总会有差别', 'ERROR_CONCEPT 定义');
has(M.ERROR_CONCEPT.attitude, '不能消除误差', 'ERROR_CONCEPT 态度');
eq(M.ERROR_CONCEPT.reduce.length, 3, 'ERROR_CONCEPT 三种减小方法');
has(M.ERROR_CONCEPT.reduce[0], '求平均值', 'ERROR_CONCEPT 方法1');
has(M.ERROR_CONCEPT.reduce[1], '精密的测量工具', 'ERROR_CONCEPT 方法2');
has(M.ERROR_CONCEPT.reduce[2], '改进测量方法', 'ERROR_CONCEPT 方法3');
has(M.ERROR_CONCEPT.limit, '不能消除误差', 'ERROR_CONCEPT 限度');
has(M.ERROR_CONCEPT.distinguish, '误差不是错误', 'ERROR_CONCEPT 区别1');
has(M.ERROR_CONCEPT.distinguish, '不该发生的', 'ERROR_CONCEPT 区别2');
has(M.ERROR_CONCEPT.distinguish, '能够避免的', 'ERROR_CONCEPT 区别3');

has(M.SI_SYSTEM.define, '国际单位制', 'SI_SYSTEM 定义');
has(M.SI_SYSTEM.define, 'SI', 'SI_SYSTEM 简称');
has(M.SI_SYSTEM.status, '法定计量单位', 'SI_SYSTEM 我国法定');
has(M.SI_SYSTEM.basics, '长度的单位是米', 'SI_SYSTEM 长度基本单位');
has(M.SI_SYSTEM.basics, '时间的单位是秒', 'SI_SYSTEM 时间基本单位');
has(M.SI_SYSTEM.principle, '比较稳定', 'SI_SYSTEM 选取原则');

eq(M.S1_EXERCISES.length, 5, 'S1_EXERCISES 五题');
has(M.S1_EXERCISES[0].text, '身高', 'S1 习题1 身高');
has(M.S1_EXERCISES[1].text, '硬币', 'S1 习题2 硬币');
has(M.S1_EXERCISES[2].text, '一年', 'S1 习题3 一年');
has(M.S1_EXERCISES[3].text, '摆的周期', 'S1 习题4 摆');
has(M.S1_EXERCISES[4].text, '铅笔', 'S1 习题5 铅笔');

/* ===== 3. 1.2 运动的描述 ===== */

eq(M.S2_INTRO.no, '1.2', 'S2_INTRO 节号');
eq(M.S2_INTRO.name, '运动的描述', 'S2_INTRO 节名');
has(M.S2_INTRO.question, '哈雷彗星', 'S2_INTRO 问题哈雷彗星');
has(M.S2_INTRO.question, '76 年', 'S2_INTRO 问题 76 年');

eq(M.MECH_MOTION.define, '在物理学中，我们把物体位置随时间的变化叫作机械运动。', 'MECH_MOTION 定义逐字');
eq(M.MECH_MOTION.english, 'mechanical motion', 'MECH_MOTION 英文');
has(M.MECH_MOTION.commonTrait, '位置随时间不断地发生变化', 'MECH_MOTION 共同特点');
eq(M.MECH_MOTION.examples.length, 4, 'MECH_MOTION 四个例子');
has(M.MECH_MOTION.position, '最简单的一种运动形式', 'MECH_MOTION 地位1');
has(M.MECH_MOTION.position, '学习其他各种运动的基础', 'MECH_MOTION 地位2');
has(M.MECH_MOTION.universality, '最普遍的现象', 'MECH_MOTION 普遍性');
has(M.MECH_MOTION.otherForms, '分子、原子的运动', 'MECH_MOTION 其他形式1');
has(M.MECH_MOTION.otherForms, '电磁运动', 'MECH_MOTION 其他形式2');
has(M.MECH_MOTION.otherForms, '生命运动', 'MECH_MOTION 其他形式3');

has(M.REFERENCE_OBJECT.question, '汽车是运动的', 'REFERENCE_OBJECT 引入');
has(M.REFERENCE_OBJECT.scenario, '两列列车', 'REFERENCE_OBJECT 场景');
has(M.REFERENCE_OBJECT.define, '这个作为标准的物体叫作参照物', 'REFERENCE_OBJECT 定义句');
has(M.REFERENCE_OBJECT.define, '发生了变化，就说它是运动的', 'REFERENCE_OBJECT 判据1');
has(M.REFERENCE_OBJECT.define, '没有变化，就说它是静止的', 'REFERENCE_OBJECT 判据2');
has(M.REFERENCE_OBJECT.howTo, '首先要选定参照物', 'REFERENCE_OBJECT 操作1');
has(M.REFERENCE_OBJECT.howTo, '可以根据需要来选择', 'REFERENCE_OBJECT 操作2');
has(M.REFERENCE_OBJECT.example, '以地面为参照物', 'REFERENCE_OBJECT 例子地面');

has(M.RELATIVITY.rule, '结论一般也不一样', 'RELATIVITY 规则');
has(M.RELATIVITY.example, '房屋、桥梁、树木', 'RELATIVITY 例子');
has(M.RELATIVITY.harvestExample, '联合收割机', 'RELATIVITY 收割机');
has(M.RELATIVITY.conclusion, '运动和静止是相对的', 'RELATIVITY 结论');

eq(M.S2_EXERCISES.length, 4, 'S2_EXERCISES 四题');
has(M.S2_EXERCISES[1].text, '社戏', 'S2 习题2 社戏');
has(M.S2_EXERCISES[2].text, '梦天实验舱', 'S2 习题3 梦天');
has(M.S2_EXERCISES[3].text, '观光电梯', 'S2 习题4 电梯');

/* ===== 4. 1.3 运动的快慢 ===== */

eq(M.S3_INTRO.no, '1.3', 'S3_INTRO 节号');
eq(M.S3_INTRO.name, '运动的快慢', 'S3_INTRO 节名');
has(M.S3_INTRO.spectator, '时间相同', 'S3_INTRO 观众方法');
has(M.S3_INTRO.judge, '所用时间最短', 'S3_INTRO 裁判方法');

has(M.COMPARE_METHODS.method1, '相同的时间内', 'COMPARE_METHODS 方法1');
has(M.COMPARE_METHODS.method2, '相同路程', 'COMPARE_METHODS 方法2');
has(M.COMPARE_METHODS.conclusion, '路程和时间两个因素', 'COMPARE_METHODS 结论');
has(M.COMPARE_METHODS.thinkQuestion, '15 s', 'COMPARE_METHODS 想想议议');

eq(M.SPEED_DEFINE.define, '我们把路程与时间之比叫作速度。', 'SPEED_DEFINE 定义逐字');
eq(M.SPEED_DEFINE.english, 'velocity', 'SPEED_DEFINE 英文');
eq(M.SPEED_DEFINE.formula, 'v = s/t', 'SPEED_DEFINE 公式');
eq(M.SPEED_DEFINE.symbols.v, '速度', 'SPEED_DEFINE 符号 v');
eq(M.SPEED_DEFINE.symbols.s, '路程', 'SPEED_DEFINE 符号 s');
eq(M.SPEED_DEFINE.symbols.t, '时间', 'SPEED_DEFINE 符号 t');
has(M.SPEED_DEFINE.meaning, '表示物体运动快慢的物理量', 'SPEED_DEFINE 物理意义');
has(M.SPEED_DEFINE.sideNote, '物理意义与路程、时间这两个物理量均不相同', 'SPEED_DEFINE 旁注');
has(M.SPEED_DEFINE.sideNote, '用物理量之比来定义一个新的物理量', 'SPEED_DEFINE 比值定义法');

has(M.SPEED_UNITS.si, '米每秒', 'SPEED_UNITS SI 单位');
has(M.SPEED_UNITS.si, '组合单位', 'SPEED_UNITS 组合单位');
has(M.SPEED_UNITS.traffic, '千米每小时', 'SPEED_UNITS 交通单位');
eq(M.SPEED_UNITS.relation, '1 m/s = 3.6 km/h', 'SPEED_UNITS 换算');
has(M.SPEED_UNITS.tool, '速度表', 'SPEED_UNITS 速度表');

eq(M.TABLE_1_3_SPEED.rows.length, 2, 'TABLE_1_3 两行可配对');
eq(M.TABLE_1_3_SPEED.rows[0].value, '约 1 000', 'TABLE_1_3 子弹速度');
eq(M.TABLE_1_3_SPEED.rows[1].value, '约 3 070', 'TABLE_1_3 同步卫星速度');
eq(M.TABLE_1_3_SPEED.unit, '速度/(m·s⁻¹)', 'TABLE_1_3 单位');
eq(M.TABLE_1_3_SPEED.orphanValues.length, 4, 'TABLE_1_3 四个孤儿项');

has(M.MOTION_CLASSIFY.byPath, '直线运动和曲线运动', 'MOTION_CLASSIFY 按路线');
has(M.MOTION_CLASSIFY.bySpeed, '匀速直线运动和变速直线运动', 'MOTION_CLASSIFY 按速度');
has(M.MOTION_CLASSIFY.uniformDefine, '沿着直线且速度不变', 'MOTION_CLASSIFY 匀速定义');
eq(M.MOTION_CLASSIFY.uniformEnglish, 'uniform rectilinear motion', 'MOTION_CLASSIFY 匀速英文');
has(M.MOTION_CLASSIFY.uniformPosition, '最简单的机械运动', 'MOTION_CLASSIFY 匀速地位');
has(M.MOTION_CLASSIFY.variableDefine, '相等的时间内通过的路程不相等', 'MOTION_CLASSIFY 变速定义');
has(M.MOTION_CLASSIFY.carDemo.jia, '150 m', 'MOTION_CLASSIFY 甲车 150 m');
has(M.MOTION_CLASSIFY.carDemo.yi, '235 m', 'MOTION_CLASSIFY 乙车 235 m');
has(M.MOTION_CLASSIFY.carDemo.meaning, '甲', 'MOTION_CLASSIFY 甲匀速');
has(M.MOTION_CLASSIFY.carDemo.meaning, '乙', 'MOTION_CLASSIFY 乙变速');

has(M.AVG_SPEED.need, '只作粗略研究', 'AVG_SPEED 粗略');
eq(M.AVG_SPEED.define, '这样算出来的速度叫作平均速度。', 'AVG_SPEED 定义逐字');
has(M.AVG_SPEED.usage, '指的就是平均速度', 'AVG_SPEED 用法');
eq(M.AVG_SPEED.formula, 'v = s/t', 'AVG_SPEED 公式');
has(M.AVG_SPEED.thinkQuestion, '两地车程', 'AVG_SPEED 想想议议');

has(M.EXAMPLE_1_3.given, '9.83 s', 'EXAMPLE_1_3 已知');
has(M.EXAMPLE_1_3.known.s, '100 m', 'EXAMPLE_1_3 s=100 m');
eq(M.EXAMPLE_1_3.known.t, '9.83 s', 'EXAMPLE_1_3 t=9.83 s');
has(M.EXAMPLE_1_3.solution, '10.2 m/s', 'EXAMPLE_1_3 结果');
eq(M.EXAMPLE_1_3.notes.length, 2, 'EXAMPLE_1_3 两条注意事项');
has(M.EXAMPLE_1_3.notes[0], '文字说明', 'EXAMPLE_1_3 注意1');
has(M.EXAMPLE_1_3.notes[1], '正确的单位', 'EXAMPLE_1_3 注意2');

eq(M.S3_EXERCISES.length, 4, 'S3_EXERCISES 四题');
has(M.S3_EXERCISES[0].text, '4.5 km', 'S3 习题1');
has(M.S3_EXERCISES[2].text, '路灯杆', 'S3 习题3');
has(M.S3_EXERCISES[3].text, '1 318 km', 'S3 习题4 里程');

/* ===== 5. 1.4 测量平均速度与小结 ===== */

eq(M.S4_INTRO.no, '1.4', 'S4_INTRO 节号');
eq(M.S4_INTRO.name, '测量平均速度', 'S4_INTRO 节名');
has(M.S4_INTRO.question, '区间测速', 'S4_INTRO 问题');
has(M.S4_INTRO.key, '测量路程和时间两个物理量', 'S4_INTRO 关键');
has(M.S4_INTRO.principle, '拍照', 'S4_INTRO 原理拍照');

eq(M.EXP_MEASURE_SPEED.name, '测量小车运动的速度', 'EXP 名称');
has(M.EXP_MEASURE_SPEED.idea, '刻度尺测量小车运动的路程', 'EXP 思路1');
has(M.EXP_MEASURE_SPEED.idea, '秒表测量', 'EXP 思路2');
has(M.EXP_MEASURE_SPEED.setup, '很小的坡度', 'EXP 装置要求');
eq(M.EXP_MEASURE_SPEED.steps.length, 5, 'EXP 五步');
has(M.EXP_MEASURE_SPEED.steps[0].text, '金属片', 'EXP 步骤1 金属片');
has(M.EXP_MEASURE_SPEED.steps[2].text, 'v₁', 'EXP 步骤3 全程速度');
has(M.EXP_MEASURE_SPEED.steps[4].text, '上半段', 'EXP 步骤5 上半段');
eq(M.EXP_MEASURE_SPEED.table.length, 6, 'EXP 记录表六项');
has(M.EXP_MEASURE_SPEED.discuss, '从斜面的中部开始释放', 'EXP 讨论下半段');

eq(M.SENSOR_EXP.name, '用传感器测量物体运动的速度', 'SENSOR_EXP 名称');
has(M.SENSOR_EXP.principle, '超声波', 'SENSOR_EXP 超声波');
has(M.SENSOR_EXP.extension, '计算机屏幕', 'SENSOR_EXP 拓展');

eq(M.ULTRASONIC.title, '超声波测距', 'ULTRASONIC 标题');
has(M.ULTRASONIC.speed, '340 m/s', 'ULTRASONIC 速度');
has(M.ULTRASONIC.features, '指向性好', 'ULTRASONIC 特点1');
has(M.ULTRASONIC.features, '反射能力强', 'ULTRASONIC 特点2');
has(M.ULTRASONIC.features, '能量集中', 'ULTRASONIC 特点3');
has(M.ULTRASONIC.principle, '停止计时', 'ULTRASONIC 原理');
has(M.ULTRASONIC.extension, '物体移动的速度', 'ULTRASONIC 拓展');

eq(M.S4_EXERCISES.length, 5, 'S4_EXERCISES 五题');
has(M.S4_EXERCISES[0].text, '滑梯', 'S4 习题1 滑梯');
has(M.S4_EXERCISES[1].text, '00:01.00', 'S4 习题2 时刻');
has(M.S4_EXERCISES[4].text, '里程碑', 'S4 习题5 里程碑');

eq(M.UNIT_SUMMARY.items.length, 3, 'UNIT_SUMMARY 三条');
eq(M.UNIT_SUMMARY.items.map((x) => x.no).join(','), '1,3,4', 'UNIT_SUMMARY 编号 1、3、4');
has(M.UNIT_SUMMARY.caveat, '缺 2', 'UNIT_SUMMARY 标了缺号 caveat');
has(M.UNIT_SUMMARY.items[0].points.join(''), '物体位置随时间的变化叫作机械运动', 'UNIT_SUMMARY 机械运动定义');
has(M.UNIT_SUMMARY.items[0].points.join(''), '参照物', 'UNIT_SUMMARY 参照物');
has(M.UNIT_SUMMARY.items[0].points.join(''), 'v = s/t', 'UNIT_SUMMARY 速度公式');
has(M.UNIT_SUMMARY.items[1].name, '速度的测量', 'UNIT_SUMMARY 第3条名');
has(M.UNIT_SUMMARY.items[2].name, '测量误差', 'UNIT_SUMMARY 第4条名');
has(M.UNIT_SUMMARY.items[2].points.join(''), '不能完全消除', 'UNIT_SUMMARY 误差不可消除');

eq(M.UNIT_REFLECTION.items.length, 3, 'UNIT_REFLECTION 三条');
has(M.UNIT_REFLECTION.items[0], '亲自动手', 'UNIT_REFLECTION 条1');
has(M.UNIT_REFLECTION.items[1], '用物理量之比定义新的物理量', 'UNIT_REFLECTION 条2');
has(M.UNIT_REFLECTION.items[2], '最简单的运动', 'UNIT_REFLECTION 条3');
has(M.UNIT_REFLECTION.note, '前三章的小结样例', 'UNIT_REFLECTION 教材说明');

eq(M.REVIEW_EXERCISES.length, 10, 'REVIEW_EXERCISES 十题');
has(M.REVIEW_EXERCISES[0].text, '一张纸的厚度', 'REVIEW 第1题');
has(M.REVIEW_EXERCISES[2].text, '28 m×15 m', 'REVIEW 第3题篮球场');
has(M.REVIEW_EXERCISES[3].text, '玉兔二号', 'REVIEW 第4题玉兔');
has(M.REVIEW_EXERCISES[5].text, '7.68 km/s', 'REVIEW 第6题空间站');
has(M.REVIEW_EXERCISES[7].text, '区间测速', 'REVIEW 第8题区间测速');
has(M.REVIEW_EXERCISES[9].text, '21 楼', 'REVIEW 第10题电梯');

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

/* 6.1 layerOf */
{
  const r = M.layerOf('三层');
  eq(keysOf(r), Q4K, 'layerOf(三层) 返回 Q4 四字段');
  eq(r.对象, '本章三层划分', 'layerOf(三层) 对象');
  has(r.依据, '1.1 独立成层', 'layerOf(三层) 依据');
  has(r.要点, '测量层', 'layerOf(三层) 要点测量层');
  has(r.要点, '描述层', 'layerOf(三层) 要点描述层');
  has(r.要点, '快慢层', 'layerOf(三层) 要点快慢层');
  has(r.注意, '事实层自拟', 'layerOf(三层) 注意声明自拟');
  has(r.注意, '不是四节一一对应', 'layerOf(三层) 注意声明合并');
  eq(M.layerOf('划分').对象, '本章三层划分', 'layerOf(划分) 同走 Q4');
  eq(M.layerOf('分几层').对象, '本章三层划分', 'layerOf(分几层) 同走 Q4');
  eq(M.layerOf('哪层').对象, '本章三层划分', 'layerOf(哪层) 同走 Q4');
}
lf('测量层', '测量层', ['怎么把长度和时间量准', '刻度尺三规则', '误差可减小不可消除']);
lf('描述层', '描述层', ['怎么判断一个物体是运动还是静止', '参照物', '运动和静止是相对的']);
lf('快慢层', '快慢层', ['怎么比较运动的快慢', 'v = s/t', '控制时间相同或路程相同']);
lf('怎么量', '测量层', ['刻度尺三规则']);
lf('刻度尺', '测量层', ['刻度尺三规则']);
lf('误差', '测量层', ['误差可减小不可消除']);
lf('参照物', '描述层', ['参照物']);
lf('速度', '快慢层', ['v = s/t']);
lf('平均速度', '快慢层', ['v = s/t']);
{
  const r = M.layerOf('xyz');
  eq(keysOf(r), LFE, 'layerOf 未命中键序列');
  eq(r.层, null, 'layerOf 未命中层为 null');
  has(r.说明, '未匹配到本章任一层', 'layerOf 未命中说明');
}

/* 6.2 measureOf */
q4('measureOf', '国际单位制', '国际单位制', ['SI', '推荐各国使用', '法定计量单位']);
q4('measureOf', '物理量', '物理量', ['可定性或定量描述', '比较的过程', '标准量']);
q4('measureOf', '误差不是错误', '误差与错误的区别', ['不遵守仪器使用规则', '能避免', '不能消除']);
q4('measureOf', '误差', '误差', ['测量值与真实值', '求平均值', '精密的测量工具', '改进测量方法']);
q4('measureOf', '分度值', '刻度尺的三个必查项', ['零刻度线', '测量的范围', '分度值']);
q4('measureOf', '量程', '刻度尺的三个必查项', ['上限和下限的差']);
q4('measureOf', '游标卡尺', '测量工具的选择', ['卷尺', '精确度更高的游标卡尺']);
q4('measureOf', '刻度尺', '刻度尺的使用规则', ['零刻度线对准', '紧靠', '平行', '视线要正对刻度线', '必须注明测量单位']);
q4('measureOf', '时间单位', '时间的单位', ['1 h = 60 min', '1 min = 60 s', '秒']);
q4('measureOf', '计时', '计时仪器', ['日晷', '沙漏', '秒表', '铯原子钟']);
q4('measureOf', '长度单位', '长度的单位', ['10³ m', '10⁻⁶ m', '10⁻⁹ m', '1.5 m', '0.75 m']);
q4('measureOf', '感觉', '感觉为什么不可靠', ['不一定正确', '谈不上准确']);
qe('measureOf', 'xyz', '未匹配到测量层内容');

/* 6.3 deviceOf */
q4('deviceOf', '游标卡尺', '游标卡尺', ['精确测量螺母尺寸', '精确度比刻度尺高']);
q4('deviceOf', '刻度尺', '刻度尺', ['测量长度的基本工具', '零刻度线', '分度值']);
q4('deviceOf', '卷尺', '卷尺', ['门窗', '测量范围大', '不适合精密测量']);
q4('deviceOf', '秒表', '秒表', ['运动场和实验室', '脉搏跳动 10 次', '每迈一步']);
q4('deviceOf', '铯原子钟', '铯原子钟', ['上千万年误差不超过 1 s']);
q4('deviceOf', '日晷', '古代计时仪器', ['圭表', '沙漏', '地球自转一周']);
q4('deviceOf', '钟', '钟和表', ['现代生活', '速度表']);
q4('deviceOf', '传感器', '传感器测速', ['斜面', '超声波', '即时测量']);
q4('deviceOf', '超声波', '超声波测距', ['340 m/s', '指向性好', '物体移动的速度']);
q4('deviceOf', '天平', '天平与温度计', ['测质量', '测温度', '不是本章内容']);
qe('deviceOf', 'xyz', '未匹配到本章测量工具');

/* 6.4 unitOf */
q4('unitOf', '速度单位', '速度的单位', ['组合单位', '1 m/s = 3.6 km/h', '千米每小时']);
q4('unitOf', '时间单位', '时间的单位', ['1 h = 60 min', '1 min = 60 s']);
q4('unitOf', '长度单位', '长度的单位', ['10³ m', '10⁻³ m', '基本单位是米']);
q4('unitOf', '基本单位', '国际单位制的基本单位', ['长度是米', '时间是秒']);
qe('unitOf', 'xyz', '未匹配到单位内容');

/* 6.5 motionOf */
q4('motionOf', '相对', '运动的相对性', ['结论一般也不一样', '联合收割机', '运动和静止是相对的']);
q4('motionOf', '参照物', '参照物', ['作为标准的物体', '可以根据需要来选择', '以地面为参照物']);
q4('motionOf', '机械运动', '机械运动', ['位置随时间的变化', '人的移动', '最简单的一种运动形式']);
q4('motionOf', '其他形式', '运动的多种形式', ['分子', '电磁运动', '生命运动']);
q4('motionOf', '哈雷', '判断运动的根据', ['位置都在随时间发生变化', '不是快慢']);
q4('motionOf', '并排', '并排列车的判断', ['以旁边列车为参照物', '以地面为参照物', '必须先定参照物']);
q4('motionOf', '联合收割机', '相对静止的实例', ['任何一个为参照物', '快慢相同']);
qe('motionOf', 'xyz', '未匹配到运动的描述内容');

/* 6.6 speedOf */
q4('speedOf', '比较快慢', '比较运动快慢的方法', ['相同的时间内', '相同路程', '观众', '裁判', '两个因素']);
q4('speedOf', '比值', '用比值定义新物理量', ['物理意义与路程、时间这两个物理量均不相同', '常用的方法']);
q4('speedOf', '单位', '速度的单位与换算', ['组合单位', '1 m/s = 3.6 km/h']);
q4('speedOf', '公式', '速度的公式', ['v = s/t', '路程', '时间']);
q4('speedOf', '速度', '速度', ['路程与时间之比', 'velocity', '表示物体运动快慢的物理量']);
q4('speedOf', '两地车程', '两地车程 1 小时的说法', ['路程未知', '路程和时间两个因素']);
qe('speedOf', 'xyz', '未匹配到速度内容');

/* 6.7 motionTypeOf */
q4('motionTypeOf', '平均速度', '平均速度', ['v = s/t', '粗略描述', '指的就是平均速度']);
q4('motionTypeOf', '匀速直线', '匀速直线运动', ['沿着直线且速度不变', '最简单的机械运动']);
q4('motionTypeOf', '变速直线', '变速直线运动', ['相等时间内通过的路程不相等']);
q4('motionTypeOf', '直线', '按运动路线分类', ['直线运动和曲线运动', '两个不同层次的分类']);
q4('motionTypeOf', '分类', '机械运动的分类', ['直线运动和曲线运动', '匀速直线运动和变速直线运动']);
q4('motionTypeOf', '甲', '两辆汽车的运动对比', ['150 m', '235 m', '相同时间内通过的路程']);
qe('motionTypeOf', 'xyz', '未匹配到运动分类内容');

/* 6.8 formulaOf */
q4('formulaOf', '平均速度', '平均速度公式', ['v = s/t', '平均值']);
q4('formulaOf', '速度', '速度公式', ['v = s/t', 's = vt', '同一段运动']);
q4('formulaOf', '单位换算', '单位换算关系', ['1 km = 1 000 m', '1 m/s = 3.6 km/h', '等值关系']);
q4('formulaOf', '实验', '测平均速度的实验公式', ['刻度尺', '秒表', '下半段']);
qe('formulaOf', 'xyz', '未匹配到公式内容');

/* 6.9 experimentOf */
q4('experimentOf', '区间测速', '区间测速', ['摄像头', '平均速度', '不是某一时刻']);
q4('experimentOf', '超声波', '超声波测距', ['340 m/s', '停止计时', '物体移动的速度']);
q4('experimentOf', '传感器', '用传感器测速度', ['斜面', '超声波', '计算机屏幕']);
q4('experimentOf', '小车', '测量小车运动的速度', ['刻度尺', '秒表', '金属片', '从斜面的中部开始释放']);
q4('experimentOf', '刻度尺', '用刻度尺测量长度', ['零刻度线对准', '视线要正对刻度线', '没有单位的记录']);
q4('experimentOf', '秒表', '用秒表测量时间', ['脉搏跳动 10 次', '每迈一步']);
q4('experimentOf', '摆', '测摆的周期', ['摆动角度很小时', '多个来回', '周期为 1 s']);
qe('experimentOf', 'xyz', '未匹配到实验内容');

/* 6.10 exampleOf */
q4('exampleOf', '100', '例题 第 32 届夏季奥运会男子 100 m 半决赛', ['9.83 s', '10.2 m/s', '文字说明', '正确的单位']);
q4('exampleOf', '例题', '例题 第 32 届夏季奥运会男子 100 m 半决赛', ['100 m', '10.2 m/s']);
qe('exampleOf', 'xyz', '未匹配到例题');

/* 6.11 termOf */
const TERM_CASES = [
  ['机械运动', '机械运动'],
  ['参照物', '参照物'],
  ['速度', '速度'],
  ['平均速度', '平均速度'],
  ['匀速直线运动', '匀速直线运动'],
  ['变速直线运动', '变速直线运动'],
  ['误差', '误差'],
  ['分度值', '分度值'],
  ['量程', '量程'],
  ['物理量', '物理量'],
  ['国际单位制', '国际单位制'],
  ['单位', '单位'],
  ['直线运动', '直线运动'],
  ['曲线运动', '曲线运动'],
  ['组合单位', '组合单位'],
  ['路程', '路程'],
  ['区间测速', '区间测速'],
  ['超声波测距', '超声波测距'],
  ['刻度尺', '刻度尺'],
  ['秒表', '秒表'],
  ['游标卡尺', '游标卡尺'],
  ['相对静止', '相对静止'],
  ['摆的周期', '摆的周期'],
  ['标准量', '标准量'],
  ['铯原子钟', '铯原子钟'],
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
has(M.termOf('机械运动').定义, '位置随时间的变化', 'termOf(机械运动) 定义');
has(M.termOf('参照物').定义, '作为标准', 'termOf(参照物) 定义');
has(M.termOf('速度').定义, '路程与时间之比', 'termOf(速度) 定义');
has(M.termOf('误差').定义, '测量值与真实值之间的差别', 'termOf(误差) 定义');
has(M.termOf('分度值').定义, '相邻两刻度线之间', 'termOf(分度值) 定义');
has(M.termOf('国际单位制').要点, 'SI', 'termOf(国际单位制) 要点');

/* 6.12 numberOf */
const NUM_CASES = [
  ['长度单位换算 1 km', '1 000 m'],
  ['长度单位换算 1 dm', '0.1 m'],
  ['长度单位换算 1 cm', '0.01 m'],
  ['长度单位换算 1 mm', '0.001 m'],
  ['长度单位换算 1 µm', '0.000 001 m'],
  ['长度单位换算 1 nm', '0.000 000 001 m'],
  ['时间单位换算 1 h', '60 min'],
  ['时间单位换算 1 min', '60 s'],
  ['速度单位换算 1 m/s', '3.6 km/h'],
  ['珠穆朗玛峰海拔', '8 848.86 m'],
  ['人头发丝直径', '约 7×10⁻⁵ m'],
  ['我国铁路标准轨距', '1.435 m'],
  ['日地平均距离', '1.5×10¹¹ m'],
  ['最短的激光脉冲', '约 10⁻¹⁷ s'],
  ['地球自转的周期', '8.6×10⁴ s'],
  ['地球公转的周期', '3.2×10⁷ s'],
  ['百米赛跑的世界纪录', '9.58 s'],
  ['成年人走两步的距离', '约 1.5 m'],
  ['课桌的高度', '约 0.75 m'],
  ['超声波在空气中的传播速度', '约 340 m/s'],
  ['哈雷彗星造访地球的间隔', '76 年'],
  ['运动员百米成绩', '9.83 s'],
  ['运动员百米平均速度', '10.2 m/s'],
  ['子弹出膛时的速度', '约 1 000 m/s'],
  ['地球同步卫星的速度', '约 3 070 m/s'],
  ['中国空间站绕地球一圈的时间', '约 90 min'],
  ['中国空间站的速度', '7.68 km/s'],
  ['篮球场规格', '28 m×15 m'],
  ['篮球场边界线宽度', '5 cm'],
  ['滴水计时器滴水频率', '每秒 2 滴'],
  ['电梯从 1 楼到 5 楼用时', '8 s'],
  ['电梯从 5 楼到 21 楼用时', '30 s'],
  ['每层楼的高度', '3 m'],
  ['摆的周期（教材要求制作）', '1 s'],
  ['刻度尺分度值示例', '1 mm'],
  ['卷尺分度值示例', '1 cm'],
  ['里程碑间距', '1 km'],
  ['区间测速提示牌数值', '100'],
];
eq(NUM_CASES.length, 38, 'numberOf 用例 38 条');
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
  has(r.说明, '精确等值匹配', 'numberOf 未命中说明提及精确等值');
}
/* 数字互吃防护 */
eq(M.numberOf('1 km').数值, '1 000 m', 'numberOf 1 km 独立');
eq(M.numberOf('1 mm').数值, '0.001 m', 'numberOf 1 mm 不被 1 m 吃掉');
eq(M.numberOf('1 µm').数值, '0.000 001 m', 'numberOf 1 µm 独立');
eq(M.numberOf('1 nm').数值, '0.000 000 001 m', 'numberOf 1 nm 独立');
eq(M.numberOf('1 h').数值, '60 min', 'numberOf 1 h 独立');
eq(M.numberOf('1 min').数值, '60 s', 'numberOf 1 min 不被 1 h 吃掉');
eq(M.numberOf('1 m/s').数值, '3.6 km/h', 'numberOf 1 m/s 独立');
eq(M.numberOf('课桌的高度').数值, '约 0.75 m', 'numberOf 课桌高度独立');
eq(M.numberOf('成年人走两步的距离').数值, '约 1.5 m', 'numberOf 走两步独立');
eq(M.numberOf('电梯从 1 楼到 5 楼用时').数值, '8 s', 'numberOf 电梯 8 s 独立');
eq(M.numberOf('电梯从 5 楼到 21 楼用时').数值, '30 s', 'numberOf 电梯 30 s 独立');
eq(M.numberOf('每层楼的高度').数值, '3 m', 'numberOf 层高 3 m 独立');
eq(M.numberOf('篮球场边界线宽度').数值, '5 cm', 'numberOf 边界线 5 cm 独立');
eq(M.numberOf('篮球场规格').数值, '28 m×15 m', 'numberOf 篮球场规格独立');
eq(M.numberOf('地球自转的周期').数值, '8.6×10⁴ s', 'numberOf 自转周期独立');
eq(M.numberOf('地球公转的周期').数值, '3.2×10⁷ s', 'numberOf 公转周期独立');

/* 6.13 exerciseOf */
q4('exerciseOf', '1.1', '1.1 长度和时间的测量 练习与应用', ['身高', '硬币', '摆的周期', '铅笔']);
q4('exerciseOf', '1.2', '1.2 运动的描述 练习与应用', ['社戏', '梦天实验舱', '观光电梯']);
q4('exerciseOf', '1.3', '1.3 运动的快慢 练习与应用', ['4.5 km', '路灯杆', '1 318 km']);
q4('exerciseOf', '1.4', '1.4 测量平均速度 练习与应用', ['滑梯', '00:01.00', '里程碑']);
q4('exerciseOf', '复习与提高', '复习与提高', ['一张纸的厚度', '玉兔二号', '21 楼']);
qe('exerciseOf', 'xyz', '未匹配到习题');

/* ===== 7. TRAPS 100 条全量校验 ===== */

{
  const T = M.TRAPS;
  eq(T.length, 100, 'TRAPS 总数 100');
  eq(M.TRAPS_MEASURE.length, 34, 'TRAPS_MEASURE 34 条');
  eq(M.TRAPS_DESCRIBE.length, 33, 'TRAPS_DESCRIBE 33 条');
  eq(M.TRAPS_SPEED.length, 33, 'TRAPS_SPEED 33 条');
  eq(T.filter((t) => t.a === '对').length, 71, 'TRAPS 判对 71 条');
  eq(T.filter((t) => t.a === '错').length, 29, 'TRAPS 判错 29 条');
  eq(T.filter((t) => t.why.length < 6).length, 0, 'TRAPS why 全部 ≥6 字符');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(39))).length, 0, 'TRAPS 题干无单引号');
  eq(T.filter((t) => t.why.includes(String.fromCharCode(39))).length, 0, 'TRAPS why 无单引号');
  eq(T.filter((t) => t.q.includes(String.fromCharCode(92))).length, 0, 'TRAPS 题干无反斜杠');
  eq(T.filter((t) => t.a !== '对' && t.a !== '错').length, 0, 'TRAPS a 只取对或错');
  eq(T.filter((t) => t.ok !== (t.a === '对')).length, 0, 'TRAPS ok 与 a 一致');
  eq(T.filter((t) => keysOf(t) !== 'q,a,why,ok').length, 0, 'TRAPS 字段集合固定为 q,a,why,ok');
  eq(T.filter((t) => typeof t.q !== 'string' || !t.q.trim()).length, 0, 'TRAPS 题干非空');
  eq(T.filter((t) => typeof t.why !== 'string').length, 0, 'TRAPS why 是字符串');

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

for (const [name, group] of [['TRAPS_MEASURE', M.TRAPS_MEASURE], ['TRAPS_DESCRIBE', M.TRAPS_DESCRIBE], ['TRAPS_SPEED', M.TRAPS_SPEED]]) {
  eq(group.filter((t) => t.why.length < 6).length, 0, name + ' why 全部 ≥6 字符');
  eq(group.filter((t) => t.ok !== (t.a === '对')).length, 0, name + ' ok 与 a 一致');
  const sn = new Set();
  let d = 0;
  for (const t of group) { const k = NQ(t.q); if (sn.has(k)) d++; sn.add(k); }
  eq(d, 0, name + ' 组内题干唯一');
}

/* ===== 汇总 ===== */
const total = pass + fails.length;
console.log('八上第一章 机械运动 测试层：' + pass + ' / ' + total + ' 通过');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
} else {
  console.log('全部通过 ✔');
}
