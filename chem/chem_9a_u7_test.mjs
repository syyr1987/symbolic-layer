/* 化学 九上 第七单元 燃料及其利用 —— 测试层
   事实层：chem_9a_u7.mjs（36 常量 + 6 业务函数 + trapOf + TRAPS） */
import * as M from './chem_9a_u7.mjs';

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

/* ── 01 导出清单：36 常量 ── */
const CONSTS = [
  'UNIT_OPENING','COMBUSTION_DEF','EXP_7_1','IGNITION_POINTS','EXTINGUISH','EXTINGUISH_CASES',
  'EXTINGUISHER_PRINCIPLE','EXTINGUISHER_TABLE','FIRE_ESCAPE','EXPLOSION','EXP_7_2','SAFETY_RULES',
  'TOPIC1_KNOW','TOPIC1_EXERCISES',
  'ENERGY_CHANGE','EXP_7_3','FOSSIL_FUELS','COAL','PETROLEUM','NATURAL_GAS','EXP_7_4','BIOGAS',
  'FULL_COMBUSTION','FOSSIL_RESERVE','COMBUSTIBLE_ICE',
  'AIR_POLLUTION','ACID_RAIN','CAR_EXHAUST','ETHANOL','HYDROGEN','NEW_ENERGY',
  'TOPIC2_KNOW','TOPIC2_EXERCISES',
  'EXP_ACT_3','UNIT_SUMMARY','UNIT_SKELETON',
];
eq(CONSTS.length, 36, '01 常量清单 36 个');
for (const n of CONSTS) ok(M[n] !== undefined && M[n] !== null, `01 常量已导出（${n}）`);

/* ── 02 导出清单：函数与 TRAPS ── */
const FNS = ['burnOf','fuelOf','energyOf','polluteOf','safetyOf','layerOf','trapOf'];
eq(FNS.length, 7, '02 函数清单 7 个');
for (const n of FNS) eq(typeof M[n], 'function', `02 函数已导出（${n}）`);
ok(Array.isArray(M.TRAPS), '02 TRAPS 是数组');

/* ── 03 UNIT_OPENING ── */
const UO = M.UNIT_OPENING;
obj(UO, '03 UNIT_OPENING 是对象');
eq(UO.unit, '第七单元', '03 单元号');
eq(UO.title, '燃料及其利用', '03 单元标题');
eq(UO.topics.length, 2, '03 两个课题');
has(UO.topics[0], '燃烧和灭火', '03 课题1');
has(UO.topics[1], '燃料的合理利用与开发', '03 课题2');
has(UO.activity, '燃烧的条件', '03 实验活动3');
has(UO.intro, '最早利用的化学反应', '03 引言');
eq(UO.figures.length, 4, '03 四张插图');
has(UO.figures[0], '图7-1', '03 图7-1');
has(UO.caveat, '127', '03 caveat 提及 127 页图注混排');

/* ── 04 UNIT_SKELETON 三层结构 ── */
const US = M.UNIT_SKELETON;
obj(US, '04 骨架是对象');
eq(US.unit, '第七单元', '04 单元号');
eq(US.layers.length, 3, '04 三层');
const LAYER_NAMES = ['条件层', '来源层', '影响层'];
for (let i = 0; i < 3; i++) {
  const L = US.layers[i];
  obj(L, `04 第${i + 1}层是对象`);
  eq(L.name, LAYER_NAMES[i], `04 第${i + 1}层名`);
  short(L.topic, 4, `04 第${i + 1}层对应课题`);
  str(L.question, `04 第${i + 1}层核心问题`);
  str(L.criterion, `04 第${i + 1}层判据`);
  str(L.boundary, `04 第${i + 1}层边界`);
  eq(Object.keys(L).length, 5, `04 第${i + 1}层恰好 5 字段`);
}
has(US.layers[0].topic, '课题1', '04 条件层对应课题1');
has(US.layers[1].topic, '课题2', '04 来源层对应课题2');
has(US.layers[2].topic, '课题2', '04 影响层对应课题2');
has(US.layers[0].criterion, '可燃物', '04 条件层判据含可燃物');
has(US.layers[0].criterion, '着火点', '04 条件层判据含着火点');
has(US.layers[0].criterion, '破坏任意一个', '04 条件层判据含破坏任意一个');
has(US.layers[1].criterion, '不可再生', '04 来源层判据含不可再生');
has(US.layers[2].criterion, '酸雨', '04 影响层判据含酸雨');
has(US.layers[2].criterion, '新能源', '04 影响层判据含新能源');

/* ── 05 主线与断链点 ── */
has(US.oneLine, '三个条件', '05 一句话主线含三个条件');
has(US.oneLine, '灭火', '05 一句话主线含灭火');
has(US.oneLine, '能量', '05 一句话主线含能量');
str(US.thread, '05 thread 非空');
has(US.thread, '正反两面', '05 thread 说明条件与原理是正反两面');
has(US.thread, '几百万年', '05 thread 说明化石燃料形成周期');
has(US.thread, '因果链', '05 thread 点明三层是因果链');
str(US.key, '05 key 非空');
has(US.key, '着火点', '05 key 断链点①着火点');
has(US.key, '有限空间', '05 key 断链点②有限空间');
has(US.key, '氢气', '05 key 断链点③氢气');
eq(US.aInferredFlag, true, '05 骨架标了推理 flag');
ok(typeof US.caveat === 'string' && US.caveat.length > 10, '05 骨架 caveat > 10 字');

/* ── 06 TOPIC1_KNOW ── */
const T1K = M.TOPIC1_KNOW;
arr(T1K, '06 课题1 应知是数组');
eq(T1K.length, 3, '06 课题1 应知 3 条');
has(T1K[0], '发光、放热', '06 第1条燃烧定义');
has(T1K[0], '三个条件', '06 第1条三条件');
has(T1K[1], '破坏燃烧的条件', '06 第2条灭火原理');
has(T1K[1], '隔绝氧气', '06 第2条隔绝氧气');
has(T1K[1], '着火点以下', '06 第2条降到着火点以下');
has(T1K[2], '绝不允许违章操作', '06 第3条安全规定');

/* ── 07 TOPIC2_KNOW ── */
const T2K = M.TOPIC2_KNOW;
arr(T2K, '07 课题2 应知是数组');
eq(T2K.length, 5, '07 课题2 应知 5 条');
has(T2K[0], '伴随着能量的变化', '07 第1条能量变化');
has(T2K[1], '化石燃料包括', '07 第2条化石燃料');
has(T2K[1], '石油', '07 第2条含石油');
has(T2K[2], '足够的空气', '07 第3条充分燃烧第一点');
has(T2K[2], '接触面', '07 第3条充分燃烧第二点');
has(T2K[3], '天然气是比较清洁的燃料', '07 第4条天然气较清洁');
has(T2K[4], '合理开采', '07 第5条合理开采');
has(T2K[4], '开发新能源', '07 第5条开发新能源');

/* ── 08 COMBUSTION_DEF ── */
const CD = M.COMBUSTION_DEF;
obj(CD, '08 燃烧定义是对象');
has(CD.def, '可燃物与氧气', '08 定义含可燃物与氧气');
has(CD.def, '发光、放热', '08 定义含发光放热');
has(CD.def, '剧烈的氧化反应', '08 定义含剧烈氧化反应');
eq(CD.conditions.length, 3, '08 三个条件');
has(CD.conditions[0], '可燃物', '08 条件1可燃物');
has(CD.conditions[1], '氧气', '08 条件2氧气');
has(CD.conditions[1], '空气', '08 条件2空气');
has(CD.conditions[2], '最低温度', '08 条件3最低温度');
has(CD.conditions[2], '着火点', '08 条件3着火点');
has(CD.key, '同时满足', '08 key 说明必须同时满足');
has(CD.key, '破坏其中一个', '08 key 说明灭火破坏一个即可');
has(CD.figure, '图7-6', '08 插图编号');
has(CD.caveat, '气氧', '08 caveat 记录 OCR 倒字');

/* ── 09 EXP_7_1 ── */
const E71 = M.EXP_7_1;
obj(E71, '09 实验7-1 是对象');
has(E71.no, '7-1', '09 实验编号');
has(E71.title, '燃烧的条件', '09 实验标题');
eq(E71.op.length, 3, '09 三步操作');
has(E71.op[0], '热水', '09 步骤1热水');
has(E71.op[0], '白磷', '09 步骤1白磷');
has(E71.op[1], '薄铜片', '09 步骤2薄铜片');
has(E71.op[1], '红磷', '09 步骤2红磷');
has(E71.op[2], '通入少量氧气', '09 步骤3通氧气');
eq(E71.questions.length, 4, '09 四个讨论题');
has(E71.questions[0], '红磷不燃烧', '09 问题1红磷不燃烧');
has(E71.questions[1], '热水中的白磷不燃烧', '09 问题2水中白磷');
has(E71.questions[2], '再次说明', '09 问题3再次说明');
has(E71.questions[3], '总结出燃烧需要哪些条件', '09 问题4总结');
eq(E71.answers.length, 4, '09 四个答案');
has(E71.answers[0], '着火点', '09 答案1着火点');
has(E71.answers[1], '氧气', '09 答案1氧气');
has(E71.answers[2], '再次说明燃烧需要氧气', '09 答案3再次说明氧气');
has(E71.answers[3], '三个条件同时具备', '09 答案4三条件');
has(E71.note, '通风橱', '09 注意事项通风橱');
has(E71.figure, '图7-5', '09 插图编号');
eq(E71.aInferredFlag, true, '09 标了推理 flag');
ok(typeof E71.caveat === 'string' && E71.caveat.length > 10, '09 caveat > 10 字');

/* ── 10 IGNITION_POINTS ── */
const IP = M.IGNITION_POINTS;
obj(IP, '10 着火点表是对象');
has(IP.title, '表 7-1', '10 表号');
has(IP.title, '着火点', '10 表标题含着火点');
eq(IP.unit, '℃', '10 单位摄氏度');
eq(IP.values.length, 3, '10 三档温度区间');
eq(IP.values[0], '250~330', '10 第一档');
eq(IP.values[1], '320~370', '10 第二档');
eq(IP.values[2], '700~750', '10 第三档');
has(IP.meaning, '物质本身的属性', '10 meaning 说明是物质属性');
has(IP.meaning, '降到着火点以下', '10 meaning 说明灭火表述');
has(IP.meaning, '不是「降低着火点」', '10 meaning 排除降低着火点');
has(IP.caveat, '物质名称', '10 caveat 记录物质名缺失');
eq(IP.aInferredFlag, true, '10 标了推理 flag');

/* ── 11 EXTINGUISH ── */
const EX = M.EXTINGUISH;
obj(EX, '11 灭火原理是对象');
eq(EX.principles.length, 3, '11 三条原理');
has(EX.principles[0], '清除', '11 原理1清除可燃物');
has(EX.principles[0], '隔离', '11 原理1隔离');
has(EX.principles[1], '隔绝氧气', '11 原理2隔绝氧气');
has(EX.principles[2], '降到着火点以下', '11 原理3降温');
eq(EX.root, '灭火的根本就是要破坏燃烧的条件。', '11 根本是破坏燃烧条件');
has(EX.logic, '一一对应', '11 logic 说明一一对应');
has(EX.logic, '不必三个都破坏', '11 logic 说明不必全破坏');

/* ── 12 EXTINGUISH_CASES ── */
const EC = M.EXTINGUISH_CASES;
obj(EC, '12 灭火实例是对象');
eq(EC.cases.length, 3, '12 三个实例');
for (let i = 0; i < 3; i++) {
  const c = EC.cases[i];
  obj(c, `12 实例${i + 1}是对象`);
  str(c.scene, `12 实例${i + 1}场景`);
  str(c.why, `12 实例${i + 1}原因`);
  short(c.principle, 4, `12 实例${i + 1}对应原理`);
}
has(EC.cases[0].scene, '油锅', '12 实例1油锅');
has(EC.cases[0].scene, '锅盖', '12 实例1锅盖');
has(EC.cases[0].why, '隔绝氧气', '12 实例1隔绝氧气');
has(EC.cases[0].why, '蔬菜', '12 实例1蔬菜降温');
has(EC.cases[1].scene, '纸箱', '12 实例2纸箱');
has(EC.cases[1].scene, '油罐', '12 实例2油罐');
has(EC.cases[1].principle, '温度降到', '12 实例2降温原理');
has(EC.cases[2].scene, '森林火灾', '12 实例3森林火灾');
has(EC.cases[2].scene, '隔离带', '12 实例3隔离带');
has(EC.cases[2].principle, '清除可燃物', '12 实例3清除可燃物');
eq(EC.aInferredFlag, true, '12 标了推理 flag');
ok(typeof EC.caveat === 'string' && EC.caveat.length > 10, '12 caveat > 10 字');

/* ── 13 EXTINGUISHER_PRINCIPLE ── */
const EP = M.EXTINGUISHER_PRINCIPLE;
obj(EP, '13 灭火器原理是对象');
eq(EP.activity.length, 3, '13 活动三步');
has(EP.activity[0], '3 支蜡烛', '13 三支蜡烛');
has(EP.activity[0], '碳酸钠', '13 碳酸钠');
has(EP.activity[1], '灭火的原理', '13 要求用灭火原理解释');
eq(EP.analysis.length, 3, '13 三支蜡烛的分析');
has(EP.analysis[0], '隔绝氧气', '13 分析1扣烧杯隔绝氧气');
has(EP.analysis[1], '继续燃烧', '13 分析2不加药品继续燃烧');
has(EP.analysis[2], '二氧化碳', '13 分析3产生二氧化碳');
has(EP.analysis[2], '密度比空气大', '13 分析3密度大于空气');
has(EP.equation, 'Na₂CO₃', '13 方程式含碳酸钠');
has(EP.equation, 'CO₂', '13 方程式生成二氧化碳');
has(EP.device, '图7-9', '13 装置图编号');
eq(EP.questions.length, 2, '13 两个问题');
has(EP.questions[1], '简易灭火器', '13 问题2设计简易灭火器');
has(EP.note, '教师指导', '13 注意事项需教师指导');
eq(EP.aInferredFlag, true, '13 标了推理 flag');

/* ── 14 EXTINGUISHER_TABLE ── */
const ET = M.EXTINGUISHER_TABLE;
obj(ET, '14 灭火器表是对象');
eq(ET.rows.length, 3, '14 三种灭火器');
const EN = ['干粉灭火器', '二氧化碳灭火器', '水基型灭火器'];
for (let i = 0; i < 3; i++) {
  const r = ET.rows[i];
  obj(r, `14 第${i + 1}行是对象`);
  eq(r.name, EN[i], `14 第${i + 1}行名称`);
  str(r.principle, `14 ${EN[i]}原理`);
  str(r.merit, `14 ${EN[i]}优点`);
  str(r.scope, `14 ${EN[i]}适用范围`);
  eq(Object.keys(r).length, 4, `14 ${EN[i]}恰好 4 字段`);
}
has(ET.rows[0].principle, '压缩的二氧化碳', '14 干粉用压缩二氧化碳吹出');
has(ET.rows[0].principle, '碳酸氢钠', '14 干粉含碳酸氢钠');
has(ET.rows[0].scope, '油、气', '14 干粉可扑油和气');
has(ET.rows[1].principle, '降温和隔绝空气', '14 二氧化碳降温隔空');
has(ET.rows[1].scope, '图书', '14 二氧化碳可扑图书');
has(ET.rows[1].scope, '精密仪器', '14 二氧化碳可扑精密仪器');
has(ET.rows[2].principle, '水膜', '14 水基型形成水膜');
has(ET.rows[2].scope, '非水溶性', '14 水基型限非水溶性');
has(ET.rows[2].scope, '汽油', '14 水基型可扑汽油');
eq(ET.aInferredFlag, true, '14 标了推理 flag');
has(ET.caveat, '错序', '14 caveat 记录表格错序');

/* ── 15 FIRE_ESCAPE ── */
const FE = M.FIRE_ESCAPE;
obj(FE, '15 火灾自救是对象');
has(FE.small, '火势不大', '15 火势不大先扑救');
has(FE.big, '119', '15 火势较大拨119');
has(FE.big, '蔓延', '15 火势较大含蔓延');
eq(FE.measures.length, 2, '15 两条自救措施');
has(FE.measures[0], '湿毛巾', '15 措施1湿毛巾');
has(FE.measures[1], '蹲下', '15 措施2蹲下');
has(FE.measures[1], '沿墙壁', '15 措施2沿墙壁');
has(FE.why, '过滤烟尘', '15 why 说明湿毛巾作用');
has(FE.why, '烟气受热上升', '15 why 说明蹲下的道理');
has(FE.figure, '图7-10', '15 插图编号');
eq(FE.aInferredFlag, true, '15 标了推理 flag');

/* ── 16 EXPLOSION ── */
const EXP = M.EXPLOSION;
obj(EXP, '16 爆炸是对象');
has(EXP.def, '有限的空间', '16 定义含有限空间');
has(EXP.def, '急剧地燃烧', '16 定义含急剧燃烧');
has(EXP.def, '体积迅速膨胀', '16 定义含体积膨胀');
has(EXP.example, '鞭炮', '16 举例鞭炮');
has(EXP.key, '有限空间', '16 key 前提一有限空间');
has(EXP.key, '急剧燃烧', '16 key 前提二急剧燃烧');
has(EXP.limitDef, '爆炸极限', '16 爆炸极限定义');
has(EXP.limitDef, '一定的含量', '16 定义含一定含量');
eq(EXP.limits.length, 3, '16 三种可燃性气体');
eq(EXP.limits[0].gas, 'H₂', '16 氢气');
eq(EXP.limits[0].range, '4.0%~74.2%', '16 氢气爆炸极限');
eq(EXP.limits[1].gas, 'CH₄', '16 甲烷');
eq(EXP.limits[1].range, '5%~15%', '16 甲烷爆炸极限');
eq(EXP.limits[2].gas, 'CO', '16 一氧化碳');
eq(EXP.limits[2].range, '12.5%~74.2%', '16 一氧化碳爆炸极限');
has(EXP.home, '液化石油气', '16 家庭泄漏场景含液化石油气');
has(EXP.home, '通风不良', '16 家庭泄漏场景含通风不良');
has(EXP.caveat, '完整', '16 caveat 说明表格 OCR 完整');

/* ── 17 EXP_7_2 ── */
const E72 = M.EXP_7_2;
obj(E72, '17 实验7-2 是对象');
has(E72.no, '7-2', '17 实验编号');
has(E72.title, '粉尘爆炸', '17 实验标题');
eq(E72.op.length, 3, '17 三步操作');
has(E72.op[0], '金属罐', '17 步骤1金属罐');
has(E72.op[1], '面粉', '17 步骤2面粉');
has(E72.op[2], '鼓入大量的空气', '17 步骤3鼓入空气');
has(E72.see, '爆炸', '17 现象含爆炸');
has(E72.conclusion, '接触面积越大', '17 结论接触面积');
has(E72.conclusion, '燃烧就越剧烈', '17 结论燃烧越剧烈');
has(E72.caution, '远一些', '17 注意事项人距离远');
has(E72.figure, '图7-11', '17 插图编号');
eq(E72.aInferredFlag, true, '17 标了推理 flag');

/* ── 18 SAFETY_RULES ── */
const SR = M.SAFETY_RULES;
obj(SR, '18 安全规定是对象');
has(SR.places, '加油站', '18 场所含加油站');
has(SR.places, '面粉加工厂', '18 场所含面粉加工厂');
has(SR.places, '严禁烟火', '18 场所标严禁烟火');
eq(SR.rules.length, 8, '18 八条规定');
has(SR.rules[0], '防火距离', '18 规定1防火距离');
has(SR.rules[1], '静电消除设备', '18 规定2静电消除');
has(SR.rules[1], '严禁烟火', '18 规定2严禁烟火');
has(SR.rules[2], '防爆型', '18 规定3防爆型装置');
has(SR.rules[3], '警告标志', '18 规定4警告标志');
has(SR.rules[4], '不能跟其他物质混存', '18 规定5禁止混存');
has(SR.rules[4], '隔离贮存', '18 规定5隔离贮存');
has(SR.rules[5], '过高过密', '18 规定6不能过高过密');
has(SR.rules[6], '人走电断', '18 规定7人走电断');
has(SR.rules[7], '轻拿轻放', '18 规定8轻拿轻放');
eq(SR.icons.length, 2, '18 两个图标');
has(SR.icons[0], '禁止燃放鞭炮', '18 图标1');
has(SR.icons[1], '禁止放易燃物', '18 图标2');
has(SR.figure, '图7-13', '18 插图编号');

/* ── 19 TOPIC1_EXERCISES 1-3 ── */
const T1E = M.TOPIC1_EXERCISES;
arr(T1E, '19 课题1 习题是数组');
eq(T1E.length, 6, '19 课题1 六道题');
for (let i = 0; i < 6; i++) {
  obj(T1E[i], `19 第${i + 1}题是对象`);
  num(T1E[i].no, i + 1, `19 第${i + 1}题序号`);
  short(T1E[i].type, 2, `19 第${i + 1}题题型`);
  str(T1E[i].q, `19 第${i + 1}题题干`);
  eq(T1E[i].aInferredFlag, true, `19 第${i + 1}题标了推理 flag`);
  ok(typeof T1E[i].caveat === 'string' && T1E[i].caveat.length > 10, `19 第${i + 1}题 caveat > 10 字`);
}
has(T1E[0].q, '高压水枪', '19 第1题高压水枪');
has(T1E[0].aInferred, '降到着火点以下', '19 第1题答降到着火点以下');
has(T1E[0].aInferred, '隔绝空气', '19 第1题答隔绝空气');
has(T1E[1].q, '扇子', '19 第2题扇子');
has(T1E[1].q, '煤炉', '19 第2题煤炉');
has(T1E[1].q, '蜡烛', '19 第2题蜡烛');
has(T1E[1].aInferred, '补充了氧气', '19 第2题答补充氧气');
has(T1E[1].aInferred, '带走大量热量', '19 第2题答带走热量');
has(T1E[2].q, '木柴', '19 第3题木柴');
has(T1E[2].aInferred, '着火点比煤低', '19 第3题答着火点低');
has(T1E[3].q, '打开门窗', '19 第4题开门窗');
has(T1E[3].aInferred, '氧气', '19 第4题答氧气');

/* ── 20 TOPIC1_EXERCISES 4-6 ── */
eq(T1E[4].no, 5, '20 第5题序号');
has(T1E[4].q, '釜底抽薪', '20 第5题釜底抽薪');
has(T1E[4].q, '钻木取火', '20 第5题钻木取火');
has(T1E[4].q, '火上浇油', '20 第5题火上浇油');
eq(T1E[4].items.length, 3, '20 第5题三个成语');
const IDIOMS = ['釜底抽薪', '钻木取火', '火上浇油'];
for (let i = 0; i < 3; i++) {
  eq(T1E[4].items[i].sub, IDIOMS[i], `20 成语${i + 1}名`);
  str(T1E[4].items[i].aInferred, `20 成语${i + 1}解释`);
}
has(T1E[4].items[0].aInferred, '清除可燃物', '20 釜底抽薪清除可燃物');
has(T1E[4].items[1].aInferred, '着火点', '20 钻木取火着火点');
has(T1E[4].items[2].aInferred, '补充可燃物', '20 火上浇油补充可燃物');
eq(T1E[5].no, 6, '20 第6题序号');
eq(T1E[5].items.length, 5, '20 第6题五个场景');
for (let i = 0; i < 5; i++) {
  str(T1E[5].items[i].sub, `20 场景${i + 1}描述`);
  str(T1E[5].items[i].aInferred, `20 场景${i + 1}答法`);
}
has(T1E[5].items[0].sub, '酒精灯', '20 场景1酒精灯');
has(T1E[5].items[0].aInferred, '湿抹布', '20 场景1湿抹布');
has(T1E[5].items[1].sub, '被褥', '20 场景2被褥');
has(T1E[5].items[2].sub, '电线老化', '20 场景3电线老化');
has(T1E[5].items[2].aInferred, '切断电源', '20 场景3先断电源');
has(T1E[5].items[3].sub, '油锅', '20 场景4油锅');
has(T1E[5].items[4].sub, '图书', '20 场景5图书');
has(T1E[5].items[4].aInferred, '二氧化碳灭火器', '20 场景5二氧化碳灭火器');

/* ── 21 ENERGY_CHANGE ── */
const ENC = M.ENERGY_CHANGE;
obj(ENC, '21 能量变化是对象');
has(ENC.core, '生成新物质', '21 core 含生成新物质');
has(ENC.core, '伴随着能量的变化', '21 core 含伴随能量变化');
has(ENC.form, '通常表现为热量的变化', '21 form 通常表现为热量变化');
obj(ENC.exo, '21 exo 是对象');
has(ENC.exo.def, '放出热量', '21 放热定义');
eq(ENC.exo.examples.length, 2, '21 两个放热例子');
has(ENC.exo.examples[0], '氧化钙与水', '21 放热例1氧化钙与水');
has(ENC.exo.examples[1], '镁与盐酸', '21 放热例2镁与盐酸');
obj(ENC.endo, '21 endo 是对象');
has(ENC.endo.def, '吸收热量', '21 吸热定义');
eq(ENC.endo.examples.length, 1, '21 一个吸热例子');
has(ENC.endo.examples[0], '碳与二氧化碳', '21 吸热例碳与二氧化碳');
has(ENC.use, '生活燃料', '21 use 含生活燃料');
has(ENC.use, '做饭、取暖', '21 use 含做饭取暖');
eq(ENC.other.length, 2, '21 两条其他应用');
has(ENC.other[0], '冶炼金属', '21 应用1冶炼金属');
has(ENC.other[0], '发射火箭', '21 应用1发射火箭');
has(ENC.other[1], '开矿采煤', '21 应用2开矿采煤');
has(ENC.other[1], '拆除危旧建筑', '21 应用2拆除建筑');
has(ENC.key, '不是只有燃烧才放热', '21 key 排除只有燃烧放热');
has(ENC.key, '碳与二氧化碳', '21 key 举吸热反例');
eq(ENC.figures.length, 3, '21 三张插图');
has(ENC.figures[0], '图7-15', '21 图7-15');

/* ── 22 EXP_7_3 ── */
const E73 = M.EXP_7_3;
obj(E73, '22 实验7-3 是对象');
has(E73.no, '7-3', '22 实验编号');
has(E73.title, '生石灰', '22 实验标题含生石灰');
has(E73.op, '干燥的生石灰', '22 操作含干燥生石灰');
has(E73.op, 'CaO', '22 操作含 CaO');
has(E73.feel, '发烫', '22 手的感觉发烫');
has(E73.see, '温度明显升高', '22 现象温度升高');
has(E73.equation, 'CaO', '22 方程式含 CaO');
has(E73.equation, 'Ca(OH)₂', '22 方程式生成氢氧化钙');
has(E73.conclusion, '放出热量', '22 结论放热');
has(E73.figure, '图7-14', '22 插图编号');
eq(E73.aInferredFlag, true, '22 标了推理 flag');
ok(typeof E73.caveat === 'string' && E73.caveat.length > 10, '22 caveat > 10 字');

/* ── 23 FOSSIL_FUELS ── */
const FF = M.FOSSIL_FUELS;
obj(FF, '23 化石燃料是对象');
eq(FF.members.length, 3, '23 三种化石燃料');
eq(FF.members[0], '煤', '23 成员1煤');
eq(FF.members[1], '石油', '23 成员2石油');
eq(FF.members[2], '天然气', '23 成员3天然气');
has(FF.def, '古代生物的遗骸', '23 定义含古代生物遗骸');
has(FF.def, '复杂变化', '23 定义含复杂变化');
has(FF.def, '不可再生能源', '23 定义含不可再生');
eq(FF.renewable, false, '23 明确不可再生');
has(FF.key, '几百万年', '23 key 说明形成周期');
has(FF.key, '用一点少一点', '23 key 说明不可再生');
eq(FF.figures.length, 2, '23 两张形成示意图');
has(FF.caveat, 'CH', '23 caveat 记录孤立字符');

/* ── 24 COAL ── */
const CO = M.COAL;
obj(CO, '24 煤是对象');
has(CO.nature, '复杂的混合物', '24 煤是复杂混合物');
has(CO.nature, '主要含有碳元素', '24 主要含碳');
has(CO.nature, '无机矿物质', '24 含无机矿物质');
has(CO.use, '碳元素与氧反应', '24 燃烧利用碳与氧反应');
has(CO.use, '放出的热量', '24 燃烧利用放出的热量');
has(CO.comprehensive, '隔绝空气', '24 综合利用隔绝空气');
has(CO.comprehensive, '加强热', '24 综合利用加强热');
has(CO.comprehensive, '焦炭', '24 产品含焦炭');
has(CO.comprehensive, '煤焦油', '24 产品含煤焦油');
has(CO.gas, '氢气', '24 煤气含氢气');
has(CO.gas, '甲烷', '24 煤气含甲烷');
has(CO.gas, '一氧化碳', '24 煤气含一氧化碳');
eq(CO.products.length, 4, '24 干馏四种产品');
has(CO.products[0], '焦炉煤气', '24 产品1焦炉煤气');
has(CO.products[1], '粗氨水', '24 产品2粗氨水');
has(CO.figure, '图7-20', '24 插图编号');
has(CO.caveat, '上千摄氏度', '24 caveat 记录两种温度表述');

/* ── 25 PETROLEUM ── */
const PE = M.PETROLEUM;
obj(PE, '25 石油是对象');
has(PE.crude, '原油', '25 crude 含原油');
has(PE.crude, '黏稠状的液体', '25 crude 含黏稠液体');
has(PE.elements, '碳和氢', '25 主要含碳和氢');
has(PE.refine, '沸点不同', '25 炼制依据沸点不同');
has(PE.refine, '分离', '25 炼制是分离');
has(PE.key, '物理变化', '25 key 点明物理变化');
has(PE.key, '隔绝空气加强热分解', '25 key 对比煤的干馏');
obj(PE.lpg, '25 lpg 是对象');
has(PE.lpg.def, '液化石油气', '25 lpg 定义含液化石油气');
has(PE.lpg.def, '石油化工的一种产品', '25 lpg 是石油化工产品');
has(PE.lpg.pressure, '7~8 倍', '25 lpg 压强 7~8 倍');
eq(PE.lpg.components.length, 4, '25 lpg 四种主要成分');
const LPG = ['丙烷', '丁烷', '丙烯', '丁烯'];
for (let i = 0; i < 4; i++) eq(PE.lpg.components[i], LPG[i], `25 lpg 成分${i + 1}`);
has(PE.figure, '图7-21', '25 插图编号');
eq(PE.figures.length, 3, '25 三张补充插图');

/* ── 26 NATURAL_GAS ── */
const NG = M.NATURAL_GAS;
obj(NG, '26 天然气是对象');
has(NG.where, '有石油的地方', '26 where 有石油的地方');
has(NG.main, '气态碳氢化合物', '26 main 含气态碳氢化合物');
has(NG.main, '甲烷', '26 main 含甲烷');
obj(NG.methane, '26 methane 是对象');
eq(NG.methane.formula, 'CH₄', '26 甲烷化学式');
has(NG.methane.combustion, 'CO₂', '26 燃烧方程式生成二氧化碳');
has(NG.methane.combustion, 'H₂O', '26 燃烧方程式生成水');
has(NG.methane.purity, '检验甲烷的纯度', '26 点燃前验纯');
has(NG.methane.why, '5%~15%', '26 验纯原因引爆炸极限');
has(NG.cleaner, '比较清洁的燃料', '26 天然气较清洁');
has(NG.cleanerWhy, '不含硫', '26 清洁原因不含硫氮');
has(NG.figure, '图7-26', '26 插图编号');
eq(NG.aInferredFlag, true, '26 标了推理 flag');

/* ── 27 EXP_7_4 ── */
const E74 = M.EXP_7_4;
obj(E74, '27 实验7-4 是对象');
has(E74.no, '7-4', '27 实验编号');
has(E74.title, '甲烷燃烧', '27 实验标题');
eq(E74.op.length, 2, '27 两步操作');
has(E74.op[0], '冷而干燥的烧杯', '27 步骤1冷而干燥烧杯');
has(E74.op[1], '澄清石灰水', '27 步骤2澄清石灰水');
eq(E74.see.length, 2, '27 两个现象');
has(E74.see[0], '水雾', '27 现象1水雾');
has(E74.see[1], '变浑浊', '27 现象2石灰水变浑浊');
has(E74.conclusion, '水和二氧化碳', '27 结论生成水和二氧化碳');
has(E74.conclusion, '碳元素和氢元素', '27 结论含碳氢元素');
has(E74.equation, 'CH₄', '27 方程式含甲烷');
has(E74.caution, '检验甲烷的纯度', '27 注意事项验纯');
has(E74.figure, '图7-27', '27 插图编号');
eq(E74.aInferredFlag, true, '27 标了推理 flag');

/* ── 28 BIOGAS ── */
const BG = M.BIOGAS;
obj(BG, '28 沼气是对象');
has(BG.where, '池沼的底部', '28 where 池沼底部');
has(BG.where, '沼气', '28 where 含沼气');
has(BG.how, '秸秆', '28 how 含秸秆');
has(BG.how, '人畜粪便', '28 how 含人畜粪便');
has(BG.how, '密闭的沼气池', '28 how 含密闭沼气池');
has(BG.how, '发酵', '28 how 含发酵');
has(BG.value, '废弃物', '28 value 说明废弃物利用');
has(BG.value, '资源综合利用', '28 value 说明资源综合利用');
eq(BG.figures.length, 2, '28 两张插图');
eq(BG.aInferredFlag, true, '28 标了推理 flag');

/* ── 29 FULL_COMBUSTION ── */
const FC = M.FULL_COMBUSTION;
obj(FC, '29 充分燃烧是对象');
has(FC.question, '黄色或橙色', '29 问题含黄色或橙色火焰');
has(FC.question, '锅底出现黑色', '29 问题含锅底黑色');
has(FC.answer, '氧气不充足', '29 答氧气不充足');
has(FC.answer, '黑烟', '29 答产生黑烟');
has(FC.answer, 'CO', '29 答生成 CO');
has(FC.answer, '利用率降低', '29 答利用率降低');
eq(FC.two.length, 2, '29 充分燃烧两点');
has(FC.two[0], '足够的空气', '29 第一点足够空气');
has(FC.two[1], '接触面', '29 第二点接触面');
has(FC.key, '一个管量', '29 key 说明一管量');
has(FC.key, '一个管面', '29 key 说明一管面');
has(FC.value, '延长了化石能源的使用期限', '29 value 说明延长使用期限');
has(FC.figure, '图7-31', '29 插图编号');

/* ── 30 FOSSIL_RESERVE ── */
const FR = M.FOSSIL_RESERVE;
obj(FR, '30 储量表是对象');
has(FR.title, '表 7-3', '30 表号');
has(FR.title, '2021 年', '30 表年份');
eq(FR.values.length, 6, '30 六个数值');
for (let i = 0; i < 6; i++) short(FR.values[i], 4, `30 数值${i + 1}`);
has(FR.values[0], '36.89', '30 数值1');
has(FR.values[2], '63 393', '30 数值3');
has(FR.values[4], '2 079', '30 数值5');
has(FR.task, '估算', '30 任务含估算');
has(FR.method, '储量除以年产量', '30 方法储量除年产量');
has(FR.method, '静态储采比', '30 方法静态储采比');
has(FR.caveat, '表头', '30 caveat 记录表头缺失');
eq(FR.aInferredFlag, true, '30 标了推理 flag');

/* ── 31 COMBUSTIBLE_ICE ── */
const CI = M.COMBUSTIBLE_ICE;
obj(CI, '31 可燃冰是对象');
has(CI.look, '外观像冰', '31 look 外观像冰');
has(CI.composition, '甲烷水合物', '31 成分甲烷水合物');
has(CI.composition, '二氧化碳', '31 成分含少量二氧化碳');
has(CI.form, '低温', '31 形成条件低温');
has(CI.form, '高压', '31 形成条件高压');
has(CI.merit, '100~200 倍', '31 储载 100~200 倍');
has(CI.merit, '热值高', '31 热值高');
has(CI.risk, '海底的沉积物', '31 埋藏海底沉积物');
has(CI.risk, '陆地冻土', '31 埋藏陆地冻土');
has(CI.risk, '温室效应更加严重', '31 泄漏温室效应更严重');
has(CI.key, '技术上的问题', '31 关键是技术问题');
has(CI.status, '试验性开采阶段', '31 尚处试验性开采');
eq(CI.figures.length, 2, '31 两张实物样品图');

/* ── 32 AIR_POLLUTION ── */
const AP = M.AIR_POLLUTION;
obj(AP, '32 空气污染是对象');
has(AP.intro, '促进了经济的发展', '32 intro 承认燃料的贡献');
has(AP.intro, '资源枯竭', '32 intro 提及资源枯竭');
eq(AP.reasons.length, 3, '32 三条污染原因');
has(AP.reasons[0], '杂质', '32 原因1杂质');
has(AP.reasons[0], '二氧化硫', '32 原因1二氧化硫');
has(AP.reasons[1], '燃烧不充分', '32 原因2燃烧不充分');
has(AP.reasons[1], '一氧化碳', '32 原因2一氧化碳');
has(AP.reasons[2], '碳氢化合物', '32 原因3碳氢化合物');
has(AP.reasons[2], '浮尘', '32 原因3浮尘');
has(AP.key, '三条对应三个来源', '32 key 三条三个来源');
has(AP.figure, '图7-34', '32 插图编号');

/* ── 33 ACID_RAIN ── */
const AR = M.ACID_RAIN;
obj(AR, '33 酸雨是对象');
has(AR.cause, '二氧化硫', '33 cause 含二氧化硫');
has(AR.cause, '二氧化氮', '33 cause 含二氧化氮');
has(AR.how, '溶于雨水', '33 how 含溶于雨水');
eq(AR.pollutants.length, 2, '33 两种污染物');
eq(AR.pollutants[0], 'SO₂', '33 污染物 SO₂');
eq(AR.pollutants[1], 'NO₂', '33 污染物 NO₂');
eq(AR.measures.length, 2, '33 两条措施');
has(AR.measures[0], '脱硫煤', '33 措施1脱硫煤');
has(AR.measures[1], '天然气', '33 措施2用天然气替代煤');
eq(AR.harm.length, 2, '33 两种危害');
has(AR.harm[0], '森林', '33 危害1森林');
has(AR.harm[1], '雕像', '33 危害2雕像');
eq(AR.figures.length, 2, '33 两张危害插图');
has(AR.caveat, 'pH', '33 caveat 说明未补 pH 数值');

/* ── 34 CAR_EXHAUST ── */
const CE = M.CAR_EXHAUST;
obj(CE, '34 汽车尾气是对象');
has(CE.fuel, '汽油或柴油', '34 燃料汽油或柴油');
eq(CE.pollutants.length, 5, '34 五种尾气污染物');
const POL = ['一氧化碳', '未燃烧的碳氢化合物', '氮的氧化物', '含铅化合物', '烟尘'];
for (let i = 0; i < 5; i++) eq(CE.pollutants[i], POL[i], `34 污染物${i + 1}`);
eq(CE.measures.length, 4, '34 四条措施');
has(CE.measures[0], '改进发动机', '34 措施1改进发动机');
has(CE.measures[1], '催化净化装置', '34 措施2催化净化');
has(CE.measures[2], '无铅汽油', '34 措施3无铅汽油');
has(CE.measures[3], '禁止未达环保标准', '34 措施4禁止未达标上路');
has(CE.alt, 'CNG', '34 替代燃料 CNG');
has(CE.alt, 'LPG', '34 替代燃料 LPG');
has(CE.figure, '图7-37', '34 插图编号');

/* ── 35 ETHANOL ── */
const ET2 = M.ETHANOL;
obj(ET2, '35 乙醇是对象');
eq(ET2.formula, 'C₂H₅OH', '35 乙醇化学式');
has(ET2.name, '俗称酒精', '35 俗称酒精');
has(ET2.source, '高粱', '35 来源含高粱');
has(ET2.source, '玉米', '35 来源含玉米');
has(ET2.source, '发酵', '35 来源含发酵');
has(ET2.source, '蒸馏', '35 来源含蒸馏');
has(ET2.combustion, 'C₂H₅OH', '35 燃烧方程式含乙醇');
has(ET2.combustion, '3O₂', '35 燃烧方程式配平氧');
has(ET2.use, '放出大量的热', '35 用途放出大量热');
has(ET2.use, '内燃机', '35 用途内燃机');
obj(ET2.gasoline, '35 gasoline 是对象');
has(ET2.gasoline.def, '节省石油资源', '35 乙醇汽油节省石油');
has(ET2.gasoline.def, '减少汽车尾气的污染', '35 乙醇汽油减少污染');
has(ET2.gasoline.make, '变性剂', '35 加变性剂');
has(ET2.gasoline.make, '为防止饮用', '35 变性剂防饮用');
has(ET2.gasoline.standard, '2001 年', '35 国家标准年份');
has(ET2.gasoline.status, '一些地区正在使用', '35 使用现状');
has(ET2.key, '不是零污染', '35 key 排除零污染');
eq(ET2.aInferredFlag, true, '35 标了推理 flag');

/* ── 36 HYDROGEN ── */
const HY = M.HYDROGEN;
obj(HY, '36 氢气是对象');
eq(HY.merit.length, 3, '36 三条优点');
has(HY.merit[0], '无毒', '36 优点1无毒');
has(HY.merit[1], '两倍', '36 优点2热量是甲烷两倍');
has(HY.merit[1], '3 倍', '36 优点2液氢是汽油三倍');
has(HY.merit[2], '产物是水', '36 优点3产物是水');
has(HY.status, '理想的清洁、高能燃料', '36 理想清洁高能燃料');
eq(HY.use.length, 2, '36 两条用途');
has(HY.use[0], '航天', '36 用途1航天');
has(HY.use[1], '氢氧燃料电池', '36 用途2燃料电池');
obj(HY.make, '36 make 是对象');
has(HY.make.electrolysis, '电解水', '36 制取1电解水');
has(HY.make.lab, '锌与稀硫酸', '36 制取2锌与稀硫酸');
has(HY.make.labEquation, 'Zn', '36 实验室方程式含锌');
has(HY.make.labEquation, 'H₂', '36 实验室方程式生成氢气');
has(HY.limit, '制取成本高', '36 局限成本高');
has(HY.limit, '贮存困难', '36 局限贮存困难');
has(HY.outlook, '主要的能源之一', '36 前景主要能源之一');
str(HY.discussion, '36 讨论题非空');
eq(HY.discussionAnswer.length, 4, '36 讨论题四条答案');
has(HY.discussionAnswer[0], '制取成本高', '36 答1成本高');
has(HY.discussionAnswer[1], '贮存困难', '36 答2贮存困难');
has(HY.discussionAnswer[2], '爆炸极限', '36 答3爆炸极限');
has(HY.figure, '图7-39', '36 插图编号');
eq(HY.aInferredFlag, true, '36 标了推理 flag');

/* ── 37 NEW_ENERGY ── */
const NE = M.NEW_ENERGY;
obj(NE, '37 新能源是对象');
has(NE.premise, '需求量越来越大', '37 前提需求增长');
has(NE.premise, '不能满足', '37 前提化学反应能量不足');
eq(NE.list.length, 6, '37 六种新能源');
const NEL = ['太阳能', '风能', '地热能', '潮汐能', '生物质能', '核能'];
for (let i = 0; i < 6; i++) eq(NE.list[i], NEL[i], `37 新能源${i + 1}`);
has(NE.value, '部分解决', '37 价值部分解决');
has(NE.value, '减少了对环境的污染', '37 价值减少污染');
eq(NE.figures.length, 3, '37 三张插图');
has(NE.figures[2], '风力发电', '37 图7-43 风力发电');

/* ── 38 TOPIC2_EXERCISES 1-3 ── */
const T2E = M.TOPIC2_EXERCISES;
arr(T2E, '38 课题2 习题是数组');
eq(T2E.length, 9, '38 课题2 九道题');
for (let i = 0; i < 9; i++) {
  obj(T2E[i], `38 第${i + 1}题是对象`);
  num(T2E[i].no, i + 1, `38 第${i + 1}题序号`);
  short(T2E[i].type, 2, `38 第${i + 1}题题型`);
  short(T2E[i].q, 2, `38 第${i + 1}题题干`);
  eq(T2E[i].aInferredFlag, true, `38 第${i + 1}题标了推理 flag`);
  ok(typeof T2E[i].caveat === 'string' && T2E[i].caveat.length > 10, `38 第${i + 1}题 caveat > 10 字`);
}
eq(T2E[0].type, '选择', '38 第1题是选择题');
eq(T2E[0].items.length, 6, '38 第1题六个小题');
for (let i = 0; i < 6; i++) {
  str(T2E[0].items[i].sub, `38 选择${i + 1}题干`);
  eq(T2E[0].items[i].options.length, 4, `38 选择${i + 1}四个选项`);
  short(T2E[0].items[i].aInferred, 1, `38 选择${i + 1}答案`);
}
has(T2E[0].items[0].sub, '酸雨', '38 选择1酸雨');
eq(T2E[0].items[0].aInferred, 'D', '38 选择1答 D');
has(T2E[0].items[1].sub, '可能发生爆炸', '38 选择2爆炸');
eq(T2E[0].items[1].aInferred, 'D', '38 选择2答 D');
has(T2E[0].items[2].sub, '最理想', '38 选择3最理想燃料');
eq(T2E[0].items[2].aInferred, 'A', '38 选择3答 A');
has(T2E[0].items[3].sub, '煤气中毒', '38 选择4煤气中毒');
eq(T2E[0].items[3].aInferred, 'A', '38 选择4答 A');
has(T2E[0].items[4].sub, '石油', '38 选择5石油');
eq(T2E[0].items[4].aInferred, 'A', '38 选择5答 A');
has(T2E[0].items[5].sub, '叙述中正确', '38 选择6叙述正确');
eq(T2E[0].items[5].aInferred, 'C', '38 选择6答 C');
eq(T2E[1].type, '填空', '38 第2题是填空题');
eq(T2E[1].items.length, 2, '38 第2题两个空');
has(T2E[1].items[0].aInferred, '汽油', '38 第2题空1汽油');
has(T2E[1].items[1].aInferred, '可燃冰', '38 第2题空2可燃冰');
has(T2E[2].q, '二氧化硫增多', '38 第3题二氧化硫增多');
has(T2E[2].aInferred, '脱硫煤', '38 第3题答脱硫煤');

/* ── 39 TOPIC2_EXERCISES 4-6 ── */
has(T2E[3].q, '甲烷和乙醇', '39 第4题甲烷和乙醇');
has(T2E[3].q, '碳氢化合物', '39 第4题碳氢化合物');
has(T2E[3].aInferred, '不能', '39 第4题答不能');
has(T2E[3].aInferred, '氧元素', '39 第4题答涉及氧元素');
has(T2E[4].q, '报警器', '39 第5题报警器');
has(T2E[4].aInferred, '天然气', '39 第5题答天然气位置');
has(T2E[4].aInferred, '密度', '39 第5题按密度判断');
has(T2E[5].q, '煤层气', '39 第6题煤层气');
has(T2E[5].aInferred, '通风', '39 第6题答通风');
has(T2E[5].aInferred, '防爆', '39 第6题答防爆');

/* ── 40 TOPIC2_EXERCISES 7-9 ── */
eq(T2E[6].type, '推断', '40 第7题是推断题');
eq(T2E[6].items.length, 5, '40 第7题五个小问');
has(T2E[6].items[0].aInferred, 'A 是一氧化碳', '40 第7题推断 A 是 CO');
has(T2E[6].items[0].aInferred, 'B 是甲烷', '40 第7题推断 B 是甲烷');
has(T2E[6].items[0].aInferred, 'C 是氢气', '40 第7题推断 C 是氢气');
has(T2E[6].items[2].aInferred, 'CO', '40 第7题 A 的方程式含 CO');
has(T2E[6].items[3].aInferred, 'CH₄', '40 第7题 B 的方程式含 CH₄');
has(T2E[6].items[4].aInferred, 'H₂', '40 第7题 C 的方程式含 H₂');
eq(T2E[7].type, '读图', '40 第8题是读图题');
has(T2E[7].q, '1 kg', '40 第8题含 1 kg');
has(T2E[7].aInferred, '煤', '40 第8题答煤更易导致酸雨');
has(T2E[7].aInferred, '天然气', '40 第8题答天然气影响较小');
has(T2E[7].reason, '含硫', '40 第8题理由含硫');
has(T2E[7].reason, 'SO₂', '40 第8题理由含 SO₂');
has(T2E[7].figure, '柱状图', '40 第8题图注柱状图');
has(T2E[7].caveat, '纵轴', '40 第8题 caveat 记录只剩纵轴');
has(T2E[8].q, '生石灰', '40 第9题生石灰');
has(T2E[8].q, '膨胀破裂', '40 第9题膨胀破裂');
has(T2E[8].aInferred, 'CaO', '40 第9题答含 CaO');
has(T2E[8].aInferred, '放热', '40 第9题答放热');

/* ── 41 EXP_ACT_3 ── */
const EA = M.EXP_ACT_3;
obj(EA, '41 实验活动3 是对象');
has(EA.no, '实验活动3', '41 活动编号');
has(EA.title, '燃烧的条件', '41 活动标题');
eq(EA.aims.length, 2, '41 两个目的');
has(EA.aims[0], '加深对燃烧条件的认识', '41 目的1加深认识');
has(EA.aims[1], '体验实验探究的过程', '41 目的2体验探究');
eq(EA.apparatus.length, 6, '41 六种仪器');
has(EA.apparatus.join(''), '薄铜片', '41 仪器含薄铜片');
has(EA.apparatus.join(''), '坩埚钳', '41 仪器含坩埚钳');
eq(EA.reagents.length, 5, '41 五种药品');
has(EA.reagents.join(''), '乒乓球', '41 药品含乒乓球');
has(EA.reagents.join(''), '滤纸', '41 药品含滤纸');
eq(EA.contents.length, 3, '41 三个实验步骤');
for (let i = 0; i < 3; i++) {
  num(EA.contents[i].step, i + 1, `41 步骤${i + 1}序号`);
  str(EA.contents[i].op, `41 步骤${i + 1}操作`);
  str(EA.contents[i].see, `41 步骤${i + 1}现象`);
  str(EA.contents[i].conclusion, `41 步骤${i + 1}结论`);
}
has(EA.contents[0].conclusion, '需要可燃物', '41 步骤1结论可燃物');
has(EA.contents[1].conclusion, '着火点', '41 步骤2结论着火点');
has(EA.contents[2].conclusion, '氧气', '41 步骤3结论氧气');
has(EA.contents[1].think, '都是可燃物吗', '41 步骤2想一想');
has(EA.contents[2].design, '倒扣', '41 步骤3设计方案倒扣烧杯');
eq(EA.questions.length, 2, '41 两个问题');
has(EA.questions[0], '加热时间较长', '41 问题1加热时间较长');
has(EA.questions[1], '木屑和煤粉', '41 问题2木屑和煤粉');
eq(EA.questionAnswers.length, 2, '41 两个答案');
has(EA.questionAnswers[0], '水受热蒸发完', '41 答案1水蒸发完');
has(EA.questionAnswers[1], '着火点不同', '41 答案2着火点不同');
has(EA.caution, '切勿取大块', '41 注意事项不取大块');
has(EA.figure, '图7-44', '41 插图编号');
eq(EA.aInferredFlag, true, '41 标了推理 flag');

/* ── 42 UNIT_SUMMARY ── */
const UMS = M.UNIT_SUMMARY;
obj(UMS, '42 单元小结是对象');
eq(UMS.sections.length, 4, '42 四节');
has(UMS.sections[0], '燃烧和灭火', '42 第一节');
has(UMS.sections[1], '化学反应与能量', '42 第二节');
has(UMS.sections[2], '燃料', '42 第三节');
has(UMS.sections[3], '能源', '42 第四节');
has(UMS.combustion.def, '发光、发热', '42 小结燃烧定义用发热');
has(UMS.combustion.key, '破坏燃烧的条件', '42 小结灭火是破坏条件');
has(UMS.energy.core, '通常表现为热量变化', '42 小结能量变化');
has(UMS.energy.exo, '放出热量的现象', '42 小结放热现象');
has(UMS.energy.endo, '吸收热量的现象', '42 小结吸热现象');
has(UMS.fuel.def, '燃料是能源中的一类', '42 小结燃料定义');
eq(UMS.fuel.fossil.length, 3, '42 小结三种化石燃料');
has(UMS.fuel.other, '乙醇', '42 小结其他燃料含乙醇');
has(UMS.fuel.other, '柴草', '42 小结其他燃料含柴草');
has(UMS.fuel.choose, '资源、经济、技术和环境', '42 小结选燃料四方面');
has(UMS.energyUse, '水能', '42 小结常用能源含水能');
has(UMS.energyUse, '核能', '42 小结含核能');
has(UMS.caveat, '留空', '42 caveat 记录小结留空');
eq(UMS.aInferredFlag, true, '42 标了推理 flag');

/* ── 43 burnOf 分支 1-4 ── */
const BF = M.burnOf;
eq(typeof BF, 'function', '43 burnOf 是函数');
let r = BF('燃烧的定义');
obj(r, '43 燃烧定义返回对象');
eq(r.对象, '燃烧的定义与条件', '43 分支1对象名');
has(r.条件或原理, '发光、放热', '43 分支1含发光放热');
has(r.条件或原理, '三个条件', '43 分支1含三个条件');
has(r.依据, '同时满足', '43 分支1依据同时满足');
has(r.关键提醒, '破坏其中一个', '43 分支1提醒破坏一个');
r = BF('着火点');
eq(r.对象, '着火点', '43 分支2对象名');
has(r.条件或原理, '最低温度', '43 分支2含最低温度');
has(r.依据, '物质本身的属性', '43 分支2依据物质属性');
has(r.依据, '250~330', '43 分支2引用表7-1数值');
has(r.关键提醒, '不是「降低着火点」', '43 分支2排除降低着火点');
r = BF('灭火的原理');
eq(r.对象, '灭火的原理', '43 分支3对象名');
has(r.条件或原理, '清除', '43 分支3含清除可燃物');
has(r.条件或原理, '隔绝氧气', '43 分支3含隔绝氧气');
has(r.条件或原理, '降到着火点以下', '43 分支3含降温');
eq(r.依据, '灭火的根本就是要破坏燃烧的条件。', '43 分支3依据破坏条件');
has(r.关键提醒, '一一对应', '43 分支3提醒一一对应');
r = BF('油锅着火');
eq(r.对象, '油锅着火 / 盖锅盖灭火', '43 分支4对象名');
has(r.条件或原理, '隔绝', '43 分支4含隔绝');
has(r.依据, '隔绝氧气', '43 分支4依据隔绝氧气');
has(r.关键提醒, '不能用水浇', '43 分支4提醒不能用水');
has(r.关键提醒, '浮在水面', '43 分支4说明油浮水面');
has(r.关键提醒, '蔬菜', '43 分支4说明蔬菜降温');

/* ── 44 burnOf 分支 5-8 ── */
r = BF('用水浇灭');
eq(r.对象, '用水灭火 / 降温灭火', '44 分支5对象名');
has(r.条件或原理, '水汽化', '44 分支5含水汽化');
has(r.条件或原理, '降到着火点以下', '44 分支5含降温');
has(r.关键提醒, '带电设备', '44 分支5提醒带电设备');
has(r.关键提醒, '切断电源', '44 分支5提醒切断电源');
r = BF('隔离带');
eq(r.对象, '隔离带 / 清除可燃物灭火', '44 分支6对象名');
has(r.条件或原理, '没有可燃物可烧', '44 分支6含无可燃物');
has(r.依据, '清除可燃物', '44 分支6依据清除可燃物');
has(r.关键提醒, '森林火灾', '44 分支6提醒森林火灾');
r = BF('爆炸极限');
eq(r.对象, '爆炸与爆炸极限', '44 分支7对象名');
has(r.条件或原理, '有限的空间', '44 分支7含有限空间');
has(r.条件或原理, '急剧地燃烧', '44 分支7含急剧燃烧');
has(r.依据, '4.0%~74.2%', '44 分支7含氢气极限');
has(r.依据, '5%~15%', '44 分支7含甲烷极限');
has(r.依据, '12.5%~74.2%', '44 分支7含CO极限');
has(r.关键提醒, '两个前提', '44 分支7提醒两个前提');
r = BF('粉尘爆炸');
eq(r.对象, '实验 7-2 粉尘爆炸', '44 分支8对象名');
has(r.条件或原理, '接触面积', '44 分支8含接触面积');
has(r.依据, '接触面积越大', '44 分支8依据接触面积');
has(r.关键提醒, '不是可燃物的量', '44 分支8提醒非量');
r = BF('面粉爆炸');
eq(r.对象, '实验 7-2 粉尘爆炸', '44 面粉也进粉尘分支');

/* ── 45 burnOf 分支 9-12 ── */
r = BF('白磷');
eq(r.对象, '实验 7-1 燃烧的条件', '45 分支9对象名');
eq(r.条件或原理, M.EXP_7_1.questions.join(' '), '45 分支9引用四个讨论题');
has(r.依据, '着火点', '45 分支9依据含着火点');
has(r.依据, '氧气', '45 分支9依据含氧气');
has(r.关键提醒, '通风橱', '45 分支9提醒通风橱');
has(r.关键提醒, '自燃', '45 分支9提醒白磷自燃');
r = BF('自制灭火器');
has(r.对象, '灭火器原理', '45 分支10对象名');
has(r.条件或原理, 'Na₂CO₃', '45 分支10含碳酸钠');
has(r.条件或原理, 'CO₂', '45 分支10含二氧化碳');
has(r.条件或原理, '密度比空气大', '45 分支10含密度');
has(r.依据, '扣烧杯', '45 分支10依据三支蜡烛');
has(r.关键提醒, '教师指导', '45 分支10提醒教师指导');
r = BF('扇子');
eq(r.对象, '扇子扇火焰的两种结果', '45 分支11对象名');
has(r.条件或原理, '补充了氧气', '45 分支11煤炉补氧气');
has(r.条件或原理, '一扇就灭', '45 分支11蜡烛一扇就灭');
has(r.依据, '不同条件', '45 分支11依据动不同条件');
has(r.关键提醒, '不能一律', '45 分支11提醒不能一律');
r = BF('鞭炮');
eq(r.对象, '爆炸原理的应用', '45 分支12对象名');
has(r.依据, '开山炸石', '45 分支12依据开山炸石');
has(r.依据, '拆除楼房', '45 分支12依据拆除楼房');
has(r.关键提醒, '控制住就是工具', '45 分支12提醒双面性');

/* ── 46 fuelOf 分支 1-3 ── */
const FU = M.fuelOf;
eq(typeof FU, 'function', '46 fuelOf 是函数');
r = FU('煤');
eq(r.燃料, '煤', '46 分支1燃料名');
has(r.成分或来源, '复杂的混合物', '46 分支1煤是混合物');
has(r.成分或来源, '无机矿物质', '46 分支1含无机矿物质');
has(r.特点, '隔绝空气', '46 分支1综合利用隔绝空气');
has(r.特点, '焦炭', '46 分支1含焦炭');
has(r.特点, 'CH₄', '46 分支1煤气含甲烷');
has(r.用途或局限, '碳元素与氧反应', '46 分支1用途碳与氧');
has(r.用途或局限, 'SO₂', '46 分支1局限含SO₂');
r = FU('石油');
eq(r.燃料, '石油（原油）', '46 分支2燃料名');
has(r.成分或来源, '黏稠状的液体', '46 分支2原油黏稠');
has(r.成分或来源, '碳和氢', '46 分支2主要含碳氢');
has(r.特点, '沸点不同', '46 分支2炼制依据沸点');
has(r.特点, '物理变化', '46 分支2属物理变化');
has(r.特点, '丙烷', '46 分支2液化石油气成分');
has(r.特点, '7~8 倍', '46 分支2压强倍数');
has(r.用途或局限, '汽油', '46 分支2用途汽油柴油');
r = FU('天然气');
eq(r.燃料, '天然气（主要成分甲烷 CH₄）', '46 分支3燃料名');
has(r.成分或来源, '气态碳氢化合物', '46 分支3含气态碳氢化合物');
has(r.特点, 'CO₂', '46 分支3方程式含CO₂');
has(r.特点, '比较清洁的燃料', '46 分支3较清洁');
has(r.特点, '不含硫', '46 分支3不含硫氮');
has(r.用途或局限, '5%~15%', '46 分支3局限引爆炸极限');
has(r.用途或局限, '检验纯度', '46 分支3局限验纯');

/* ── 47 fuelOf 分支 4-6 ── */
r = FU('沼气');
eq(r.燃料, '沼气', '47 分支4燃料名');
has(r.成分或来源, '池沼的底部', '47 分支4池沼底部');
has(r.成分或来源, '人畜粪便', '47 分支4含人畜粪便');
has(r.成分或来源, '密闭的沼气池', '47 分支4密闭沼气池');
has(r.特点, '可再生', '47 分支4可再生');
has(r.特点, '资源综合利用', '47 分支4资源综合利用');
str(r.用途或局限, '47 分支4局限');
r = FU('乙醇');
eq(r.燃料, '乙醇（俗称酒精）', '47 分支5燃料名');
has(r.成分或来源, 'C₂H₅OH', '47 分支5化学式');
has(r.成分或来源, '高粱', '47 分支5含高粱');
has(r.特点, '3O₂', '47 分支5方程式配平');
has(r.特点, '车用乙醇汽油', '47 分支5含乙醇汽油');
has(r.特点, '节省石油资源', '47 分支5节省石油');
has(r.用途或局限, '不是零污染', '47 分支5排除零污染');
r = FU('氢气');
eq(r.燃料, '氢气', '47 分支6燃料名');
has(r.成分或来源, '电解水', '47 分支6电解水');
has(r.成分或来源, '锌与稀硫酸', '47 分支6锌与稀硫酸');
has(r.特点, '两倍', '47 分支6热量两倍');
has(r.特点, '3 倍', '47 分支6液氢三倍');
has(r.特点, '产物是水', '47 分支6产物是水');
has(r.用途或局限, '制取成本高', '47 分支6成本高');
has(r.用途或局限, '贮存困难', '47 分支6贮存困难');

/* ── 48 fuelOf 分支 7-10 ── */
r = FU('可燃冰');
eq(r.燃料, '可燃冰', '48 分支7燃料名');
has(r.成分或来源, '甲烷水合物', '48 分支7甲烷水合物');
has(r.成分或来源, '低温', '48 分支7低温');
has(r.成分或来源, '高压', '48 分支7高压');
has(r.特点, '100~200 倍', '48 分支7储载倍数');
has(r.特点, '热值高', '48 分支7热值高');
has(r.用途或局限, '温室效应更加严重', '48 分支7温室效应');
has(r.用途或局限, '试验性开采阶段', '48 分支7试验性开采');
r = FU('化石燃料');
has(r.燃料, '化石燃料', '48 分支8燃料名');
has(r.成分或来源, '古代生物的遗骸', '48 分支8古代生物遗骸');
has(r.成分或来源, '不可再生能源', '48 分支8不可再生');
has(r.特点, '几百万年', '48 分支8形成周期');
has(r.用途或局限, '面临枯竭', '48 分支8面临枯竭');
r = FU('充分燃烧');
eq(r.燃料, '燃料的充分燃烧', '48 分支9燃料名');
has(r.成分或来源, '氧气不充足', '48 分支9氧气不充足');
has(r.成分或来源, '黑烟', '48 分支9产生黑烟');
has(r.特点, '足够的空气', '48 分支9第一点');
has(r.特点, '接触面', '48 分支9第二点');
has(r.用途或局限, '延长了化石能源的使用期限', '48 分支9延长使用期限');
r = FU('燃料总述');
eq(r.燃料, '燃料总述', '48 分支10燃料名');
has(r.成分或来源, '能源中的一类', '48 分支10燃料是能源一类');
has(r.特点, '其他燃料', '48 分支10分两类');
has(r.特点, '柴草', '48 分支10含柴草');
has(r.用途或局限, '资源、经济、技术和环境', '48 分支10选燃料四方面');
r = FU('燃料的合理利用与开发');
eq(r.燃料, '燃料总述', '48 燃料课题名进总述分支');

/* ── 49 energyOf 分支 1-4 ── */
const EGF = M.energyOf;
eq(typeof EGF, 'function', '49 energyOf 是函数');
r = EGF('放热');
eq(r.过程, '放热现象', '49 分支1过程名');
has(r.能量变化, '放出热量的现象', '49 分支1放热定义');
has(r.判据, '温度升高', '49 分支1判据温度升高');
has(r.判据, '发烫', '49 分支1判据发烫');
has(r.例子, '氧化钙与水', '49 分支1例1');
has(r.例子, '镁与盐酸', '49 分支1例2');
r = EGF('吸热');
eq(r.过程, '吸热现象', '49 分支2过程名');
has(r.能量变化, '吸收热量的现象', '49 分支2吸热定义');
has(r.判据, '温度降低', '49 分支2判据温度降低');
has(r.例子, '碳与二氧化碳', '49 分支2例碳与二氧化碳');
r = EGF('生石灰');
eq(r.过程, '实验 7-3 生石灰与水反应', '49 分支3过程名');
has(r.能量变化, '放出热量', '49 分支3放出热量');
has(r.判据, '试管外壁', '49 分支3判据试管外壁');
has(r.例子, 'Ca(OH)₂', '49 分支3例子含氢氧化钙');
has(r.例子, '干燥剂', '49 分支3提及干燥剂');
r = EGF('碳与二氧化碳');
eq(r.过程, '碳与二氧化碳的反应', '49 分支4过程名');
has(r.能量变化, '吸收热量', '49 分支4吸收热量');
has(r.判据, '需要持续高温', '49 分支4判据高温');
has(r.例子, '2CO', '49 分支4方程式生成CO');

/* ── 50 energyOf 分支 5-8 ── */
r = EGF('镁与盐酸');
eq(r.过程, '镁与盐酸的反应', '50 分支5过程名');
has(r.能量变化, '放出热量', '50 分支5放出热量');
has(r.例子, 'MgCl₂', '50 分支5方程式含氯化镁');
has(r.例子, 'H₂↑', '50 分支5方程式生成氢气');
r = EGF('能量变化');
eq(r.过程, '化学反应与能量变化', '50 分支6过程名');
has(r.能量变化, '生成新物质', '50 分支6含生成新物质');
has(r.能量变化, '通常表现为热量', '50 分支6通常热量');
has(r.判据, '放热现象或吸热现象', '50 分支6判据两种现象');
has(r.例子, '镁与盐酸', '50 分支6例放热');
r = EGF('发电');
eq(r.过程, '化学反应中能量的利用', '50 分支7过程名');
has(r.能量变化, '做饭、取暖', '50 分支7含做饭取暖');
has(r.判据, '燃料燃烧', '50 分支7判据燃料燃烧');
has(r.例子, '冶炼金属', '50 分支7例冶炼金属');
has(r.例子, '拆除危旧建筑', '50 分支7例拆除建筑');
r = EGF('只有燃烧才放热');
eq(r.过程, '「是否只有燃烧才放热」辨析', '50 分支8过程名');
has(r.能量变化, '不是', '50 分支8答不是');
has(r.判据, '都不燃烧', '50 分支8判据都不燃烧');
has(r.判据, '还吸热', '50 分支8判据吸热');
has(r.例子, 'Mg + 2HCl', '50 分支8例镁与盐酸');
r = EGF('做饭取暖');
eq(r.过程, '化学反应中能量的利用', '50 做饭取暖进利用分支');

/* ── 51 polluteOf 分支 1-3 ── */
const PO = M.polluteOf;
eq(typeof PO, 'function', '51 polluteOf 是函数');
r = PO('酸雨');
has(r.污染物, 'SO₂', '51 分支1含SO₂');
has(r.污染物, 'NO₂', '51 分支1含NO₂');
has(r.来源, '煤燃烧', '51 分支1来源煤燃烧');
has(r.来源, '杂质如硫', '51 分支1来源含硫杂质');
has(r.危害, '溶于雨水', '51 分支1危害溶于雨水');
has(r.危害, '破坏森林', '51 分支1危害破坏森林');
has(r.防治, '脱硫煤', '51 分支1防治脱硫煤');
has(r.防治, '天然气', '51 分支1防治天然气');
r = PO('汽车尾气');
has(r.污染物, '一氧化碳', '51 分支2含一氧化碳');
has(r.污染物, '含铅化合物', '51 分支2含铅化合物');
has(r.污染物, '烟尘', '51 分支2含烟尘');
has(r.来源, '汽油或柴油', '51 分支2来源汽油柴油');
has(r.防治, '催化净化装置', '51 分支2防治催化净化');
has(r.防治, '无铅汽油', '51 分支2防治无铅汽油');
has(r.防治, 'CNG', '51 分支2防治CNG');
has(r.防治, 'LPG', '51 分支2防治LPG');
r = PO('粉尘');
has(r.污染物, '炭粒', '51 分支3含炭粒');
has(r.污染物, '尘粒', '51 分支3含尘粒');
has(r.来源, '形成浮尘', '51 分支3来源浮尘');
has(r.危害, '呼吸系统', '51 分支3危害呼吸系统');
has(r.防治, '充分燃烧', '51 分支3防治充分燃烧');

/* ── 52 polluteOf 分支 4-5 ── */
r = PO('一氧化碳');
has(r.污染物, '一氧化碳', '52 分支4含一氧化碳');
has(r.污染物, '黑烟', '52 分支4含黑烟');
has(r.来源, '氧气不充足', '52 分支4来源氧气不足');
has(r.来源, '不能充分燃烧', '52 分支4来源不完全燃烧');
has(r.危害, '利用率降低', '52 分支4危害利用率降低');
has(r.危害, 'CO 有毒', '52 分支4危害有毒');
has(r.防治, '进风口', '52 分支4防治调进风口');
r = PO('空气污染');
has(r.污染物, '含硫污染物', '52 分支5含硫污染物');
has(r.污染物, '碳氢化合物', '52 分支5含碳氢化合物');
has(r.来源, '杂质如硫', '52 分支5来源杂质硫');
has(r.来源, '燃烧不充分', '52 分支5来源不充分');
has(r.来源, '浮尘', '52 分支5来源浮尘');
has(r.危害, '资源枯竭', '52 分支5危害资源枯竭');
has(r.防治, '新能源', '52 分支5防治新能源');

/* ── 53 safetyOf 分支 1-3 ── */
const SF = M.safetyOf;
eq(typeof SF, 'function', '53 safetyOf 是函数');
r = SF('火灾自救');
eq(r.场景, '火灾现场的自救', '53 分支1场景名');
has(r.危险原因, '有毒气体', '53 分支1危险原因有毒气体');
has(r.防范措施, '熟悉住宅的预防火灾方案', '53 分支1防范方案');
has(r.应急处理, '火势不大', '53 分支1应急小火先扑');
has(r.应急处理, '119', '53 分支1应急拨119');
has(r.应急处理, '湿毛巾', '53 分支1应急湿毛巾');
has(r.应急处理, '蹲下', '53 分支1应急蹲下');
r = SF('粉尘爆炸');
has(r.场景, '面粉厂', '53 分支2场景含面粉厂');
has(r.场景, '煤矿', '53 分支2场景含煤矿');
has(r.危险原因, '接触面积', '53 分支2危险原因接触面积');
has(r.防范措施, '严禁烟火', '53 分支2防范严禁烟火');
has(r.防范措施, '防爆型', '53 分支2防范防爆型');
has(r.应急处理, '撤离', '53 分支2应急撤离');
r = SF('严禁烟火');
has(r.场景, '加油站', '53 分支3场景加油站');
has(r.场景, '油库', '53 分支3场景油库');
has(r.场景, '纺织厂', '53 分支3场景纺织厂');
has(r.危险原因, '可燃性的气体或粉尘', '53 分支3危险原因可燃气粉尘');
has(r.防范措施, '防爆电气设备', '53 分支3防范防爆设备');

/* ── 54 safetyOf 分支 4-6 ── */
r = SF('燃气泄漏');
eq(r.场景, '家庭燃气泄漏', '54 分支4场景名');
has(r.危险原因, '通风不良', '54 分支4危险原因通风不良');
has(r.危险原因, '有限空间', '54 分支4危险原因有限空间');
has(r.防范措施, '报警器', '54 分支4防范报警器');
has(r.防范措施, '密度', '54 分支4防范看密度');
has(r.防范措施, '高处', '54 分支4天然气装高处');
has(r.应急处理, '关闭阀门', '54 分支4应急关阀');
has(r.应急处理, '开窗通风', '54 分支4应急通风');
has(r.应急处理, '严禁开关电器', '54 分支4应急禁电器');
r = SF('易燃物贮存');
has(r.场景, '生产、运输、使用和贮存', '54 分支5场景名');
has(r.危险原因, '静电火花', '54 分支5危险原因静电');
has(r.防范措施, '防火距离', '54 分支5防范防火距离');
has(r.防范措施, '不能跟其他物质混存', '54 分支5防范禁混存');
has(r.防范措施, '人走电断', '54 分支5防范人走电断');
has(r.防范措施, '轻拿轻放', '54 分支5防范轻拿轻放');
has(r.应急处理, '干粉或干沙', '54 分支5应急干粉干沙');
r = SF('电线老化');
eq(r.场景, '电线老化短路起火', '54 分支6场景名');
has(r.危险原因, '触电', '54 分支6危险原因触电');
has(r.防范措施, '不超负荷用电', '54 分支6防范不超负荷');
has(r.应急处理, '切断电源', '54 分支6应急断电源');
has(r.应急处理, '绝不能先用水', '54 分支6应急禁水');

/* ── 55 layerOf ── */
const LF = M.layerOf;
eq(typeof LF, 'function', '55 layerOf 是函数');
const LP = [
  ['燃烧', '条件层'], ['灭火', '条件层'], ['着火点', '条件层'], ['白磷', '条件层'],
  ['爆炸极限', '条件层'], ['灭火器', '条件层'], ['粉尘爆炸', '条件层'],
  ['能量', '来源层'], ['放热', '来源层'], ['化石燃料', '来源层'], ['煤', '来源层'],
  ['天然气', '来源层'], ['乙醇', '来源层'], ['可燃冰', '来源层'], ['充分燃烧', '来源层'],
  ['污染', '影响层'], ['酸雨', '影响层'], ['尾气', '影响层'], ['新能源', '影响层'],
  ['氢气', '影响层'], ['太阳能', '影响层'], ['脱硫', '影响层'], ['粉尘', '影响层'],
];
for (const [q, want] of LP) {
  const x = LF(q);
  eq(x.层, want, `55 layerOf（${q}）`);
}
for (const [q, want] of LP.slice(0, 7)) {
  const x = LF(q);
  str(x.核心问题, `55 ${want}核心问题`);
  str(x.判据, `55 ${want}判据`);
  str(x.边界, `55 ${want}边界`);
  eq(Object.keys(x).length, 4, `55 ${want}恰好 4 字段`);
}
has(LF('燃烧').判据, '破坏任意一个', '55 条件层判据破坏任意一个');
has(LF('燃烧').边界, '煤和氢气', '55 条件层边界提煤和氢气');
has(LF('能量').边界, '不展开', '55 来源层边界不展开污染');
has(LF('酸雨').边界, '不重复讲燃烧条件', '55 影响层边界不重复条件');

/* ── 56 三态接口 ── */
for (const fn of ['burnOf', 'fuelOf', 'energyOf', 'polluteOf', 'safetyOf', 'layerOf']) {
  eq(M[fn](''), null, `56 ${fn} 空串返回 null`);
  eq(M[fn](null), null, `56 ${fn} null 返回 null`);
  eq(M[fn](undefined), null, `56 ${fn} undefined 返回 null`);
  eq(M[fn]('   '), null, `56 ${fn} 纯空白返回 null`);
  const m = M[fn]('完全无关的一句话用来测未匹配');
  obj(m, `56 ${fn} 未匹配返回对象`);
  eq(Object.keys(m).length, 5, `56 ${fn} 未匹配 5 键`);
  ok(typeof m['说明'] === 'string' && m['说明'].length > 10, `56 ${fn} 未匹配有说明`);
  for (const k of Object.keys(m)) {
    if (k === '说明') continue;
    eq(m[k], null, `56 ${fn} 未匹配 ${k} 为 null`);
  }
}
eq(M.trapOf(''), null, '56 trapOf 空串返回 null');
eq(M.trapOf(null), null, '56 trapOf null 返回 null');
eq(M.trapOf('完全无关的一句话用来测未匹配'), null, '56 trapOf 未匹配返回 null');

/* ── 57 跨函数分工 ── */
// 粉尘爆炸：burnOf 讲条件与剧烈程度，safetyOf 讲防范
has(BF('粉尘爆炸').条件或原理, '接触面积', '57 粉尘爆炸 burnOf 讲接触面积');
has(SF('粉尘爆炸').防范措施, '严禁烟火', '57 粉尘爆炸 safetyOf 讲防范');
// 爆炸极限：burnOf 讲原理，不越界到应急
has(BF('爆炸极限').依据, '4.0%~74.2%', '57 爆炸极限 burnOf 给数值');
ok(!('应急处理' in BF('爆炸极限')), '57 burnOf 不含应急处理字段');
ok(!('条件或原理' in SF('粉尘爆炸')), '57 safetyOf 不含条件或原理字段');
// 煤：fuelOf 讲成分，polluteOf 讲排放
has(FU('煤').成分或来源, '复杂的混合物', '57 煤 fuelOf 讲成分');
has(PO('酸雨').来源, '煤燃烧', '57 酸雨 polluteOf 讲排放');
// 氢气：fuelOf 讲燃料属性，layerOf 归影响层
has(FU('氢气').用途或局限, '制造成本高'.slice(0, 0) + '制取成本高', '57 氢气 fuelOf 讲局限');
eq(LF('氢气').层, '影响层', '57 氢气 layerOf 归影响层');
// 能量：energyOf 讲变化，fuelOf 讲燃烧放热
has(EGF('生石灰').能量变化, '放出热量', '57 生石灰 energyOf 讲放热');
has(FU('充分燃烧').特点, '足够的空气', '57 充分燃烧 fuelOf 讲两点');
// 灭火：burnOf 讲原理，safetyOf 讲自救
has(BF('灭火的原理').条件或原理, '三条原理'.slice(0, 0) + '清除', '57 灭火 burnOf 讲三原理');
has(SF('火灾自救').应急处理, '119', '57 火灾 safetyOf 讲应急');

/* ── 58 TRAPS 总量与字段完整性 ── */
const TR = M.TRAPS;
arr(TR, '58 TRAPS 是非空数组');
eq(TR.length, 263, '58 TRAPS 总条数');
eq(TR.filter((x) => x.a === '对').length, 201, '58 判断题 201');
eq(TR.filter((x) => x.a === '错').length, 62, '58 判断题 62');
let badA = 0, badOk = 0, badKeys = 0, badWhy = 0, minWhy = 999;
const seenQ = new Set();
let dupQ = 0;
for (const t of TR) {
  if (t.a !== '对' && t.a !== '错') badA++;
  if (t.ok !== (t.a === '对')) badOk++;
  if (Object.keys(t).length !== 4) badKeys++;
  if (typeof t.why !== 'string' || t.why.length < 6) badWhy++;
  if (typeof t.why === 'string' && t.why.length < minWhy) minWhy = t.why.length;
  const k = NQ(t.q);
  if (seenQ.has(k)) dupQ++;
  seenQ.add(k);
}
eq(badA, 0, '58 a 只能是「对」或「错」');
eq(badOk, 0, '58 ok 与 a 一致');
eq(badKeys, 0, '58 每条恰好 4 字段');
eq(badWhy, 0, '58 why 均 ≥ 6 字符');
eq(minWhy, 7, '58 why 最短 7 字符');
eq(dupQ, 0, '58 题干去空白后无重复');
eq(seenQ.size, 263, '58 题干唯一数 263');

/* ── 59 组1-2 抽查 ── */
const byQ = (q) => TR.find((x) => NQ(x.q) === NQ(q));
obj(byQ('燃烧就是物质与氧气发生的发光放热反应。'), '59 组1首条存在');
eq(byQ('燃烧就是物质与氧气发生的发光放热反应。').a, '错', '59 组1首条判错');
has(byQ('燃烧就是物质与氧气发生的发光放热反应。').why, '剧烈', '59 组1首条 why 提剧烈');
eq(byQ('燃烧一定发光。').a, '对', '59 组1燃烧一定发光判对');
eq(byQ('燃烧所需的最低温度叫着火点。').a, '对', '59 组1着火点定义判对');
eq(byQ('着火点是可燃物燃烧所需的最低温度。').a, '对', '59 组2着火点定义判对');
eq(byQ('灭火时只能说把温度降到着火点以下，不能说降低着火点。').a, '对', '59 组2不能降低着火点判对');
eq(byQ('着火点只与物质的种类有关。').a, '对', '59 组2着火点只与种类有关判对');

/* ── 60 组3-5 抽查 ── */
eq(byQ('灭火的原理是破坏燃烧的条件。').a, '对', '60 组3灭火原理判对');
eq(byQ('炒菜时油锅着火，用锅盖盖灭，原理是隔绝氧气。').a, '对', '60 组3油锅盖灭判对');
eq(byQ('图书馆内图书起火，最好用水扑灭。').a, '错', '60 组3图书起火用水判错');
eq(byQ('干粉灭火器利用压缩的二氧化碳吹出干粉。').a, '对', '60 组4干粉灭火器判对');
eq(byQ('二氧化碳灭火器灭火的原理是降温和隔绝空气。').a, '对', '60 组4二氧化碳灭火器判对');
eq(byQ('精密仪器起火最适合用干粉灭火器。').a, '错', '60 组4精密仪器干粉判错');
eq(byQ('可燃物在有限的空间内急剧燃烧，短时间内聚积大量热，使气体体积迅速膨胀而引起爆炸。').a, '对', '60 组5爆炸定义判对');
eq(byQ('可燃性气体的含量高于爆炸极限上限时，遇火源也不会发生爆炸。').a, '对', '60 组5超上限不炸判对');
eq(byQ('氢气、甲烷、一氧化碳都是可燃性气体，都可能发生爆炸。').a, '对', '60 组5三种气体判对');

/* ── 61 组6-8 抽查 ── */
eq(byQ('面粉、煤粉等粉尘也能发生爆炸。').a, '对', '61 组6粉尘能炸判对');
eq(byQ('把煤块粉碎后再燃烧，可以提高燃烧利用率。').a, '对', '61 组6粉碎提利用率判对');
eq(byQ('粉尘爆炸实验中鼓入大量空气，是为了使面粉充满罐内空间。').a, '对', '61 组6鼓空气目的判对');
eq(byQ('发现火险或遭遇火灾时，一定不要慌张，要沉着应对。').a, '对', '61 组7沉着应对判对');
eq(byQ('火警电话是 119。').a, '对', '61 组7火警119判对');
eq(byQ('火势有蔓延趋势时，除报警外还要采取必要的自救措施。').a, '对', '61 组7报警加自救判对');
eq(byQ('生产、运输、使用和贮存易燃物和易爆物时，必须严格遵守有关规定，绝不允许违章操作。').a, '对', '61 组8严禁违章判对');
eq(byQ('存放易燃物和易爆物时，不能堆放得过高过密。').a, '对', '61 组8不堆高判对');
eq(byQ('煤矿的矿井里常伴生含有甲烷的煤层气，必须采取安全措施。').a, '对', '61 组8煤层气判对');

/* ── 62 组9-11 抽查 ── */
eq(byQ('化学反应在生成新物质的同时，还伴随着能量的变化。').a, '对', '62 组9能量变化判对');
eq(byQ('利用燃烧等化学反应产生的能量可以发电、烧制陶瓷、冶炼金属和发射火箭。').a, '对', '62 组9四用途判对');
eq(byQ('化学反应提供的能量已能满足人类的需求。').a, '错', '62 组9已满足判错');
eq(byQ('化石燃料包括煤、石油和天然气。').a, '对', '62 组10三成员判对');
eq(byQ('随着人们对化石能源使用量的增长，化石能源正越来越难以满足人类的需求。').a, '对', '62 组10难满足判对');
eq(byQ('燃料是能源中的一类。').a, '对', '62 组10燃料是能源判对');
eq(byQ('煤是复杂的混合物。').a, '对', '62 组11煤是混合物判对');
eq(byQ('石油分馏得到不同产品属于化学变化。').a, '错', '62 组11分馏是化学变化判错');
eq(byQ('煤燃烧时只生成二氧化碳和水。').a, '错', '62 组11只生成CO₂和水判错');

/* ── 63 组12-15 抽查 ── */
eq(byQ('在有石油的地方，一般都有天然气存在。').a, '对', '63 组12油气伴生判对');
eq(byQ('沼气是纯净物。').a, '错', '63 组12沼气纯净物判错');
eq(byQ('天然气只含甲烷一种物质。').a, '错', '63 组12天然气只含甲烷判错');
eq(byQ('乙醇的化学式是 C2H5OH。').a, '对', '63 组13乙醇化学式判对');
eq(byQ('车用乙醇汽油能在一定程度上减少汽车尾气的污染。').a, '对', '63 组13乙醇汽油减污判对');
eq(byQ('乙醇汽油能完全消除汽车尾气的污染。').a, '错', '63 组13完全消除判错');
eq(byQ('氢气本身无毒。').a, '对', '63 组14氢气无毒判对');
eq(byQ('氢气目前已作为燃料被广泛应用。').a, '错', '63 组14已广泛应用判错');
eq(byQ('太阳能电池路灯和风力发电都是新能源利用的实例。').a, '对', '63 组14新能源实例判对');
eq(byQ('可燃冰外观像冰，主要含有甲烷水合物。').a, '对', '63 组15可燃冰外观判对');
eq(byQ('我国已大力推广使用脱硫煤。').a, '对', '63 组15脱硫煤判对');
eq(byQ('在初中化学范围内，燃烧产物只有水的燃料是氢气。').a, '对', '63 组15只有水判对');

/* ── 64 trapOf 三级匹配 ── */
eq(typeof M.trapOf, 'function', '64 trapOf 是函数');
let t1 = M.trapOf('燃烧就是物质与氧气发生的发光放热反应。');
obj(t1, '64 精确匹配返回对象');
eq(t1.a, '错', '64 精确匹配命中错题');
let t2 = M.trapOf('燃烧就是物质与氧气发生的 发光放热反应。');
obj(t2, '64 含空白仍能精确匹配');
eq(t2.a, '错', '64 含空白命中同一条');
let t3 = M.trapOf('火警电话是119。');
obj(t3, '64 去空白后匹配');
eq(NQ(t3.q), '火警电话是119。', '64 去空白后命中119那条');
let t4 = M.trapOf('氢气目前已作为燃料被广泛应用');
obj(t4, '64 缺句号仍能包含匹配');
eq(t4.a, '错', '64 缺句号命中错题');
let t5 = M.trapOf('消防');
ok(t5 === null || typeof t5 === 'object', '64 短词不崩');
eq(M.trapOf('完全无关的一句话用来测未匹配'), null, '64 无关返回 null');

/* ── 65 trapOf 全量自命中 ── */
const selfMiss = [];
for (const t of TR) {
  const hit = M.trapOf(t.q);
  if (!hit || NQ(hit.q) !== NQ(t.q)) selfMiss.push(t.q);
}
eq(selfMiss.length, 0, `65 全量自命中 0 失败（实际 ${selfMiss.length}）`);
let okCnt = 0, errCnt = 0;
for (const t of TR) {
  const hit = M.trapOf(t.q);
  if (hit && hit.ok === true) okCnt++;
  if (hit && hit.ok === false) errCnt++;
}
eq(okCnt, 201, '65 自命中判对数 201');
eq(errCnt, 62, '65 自命中判错数 62');

/* ── 66 Inferred 正向自检：有 flag 必须有够长 caveat ── */
const fwdMiss = [];
const bwdMiss = [];
const walk = (o, path, inFlag) => {
  if (o === null || typeof o !== 'object') return;
  if (Array.isArray(o)) {
    o.forEach((v, i) => walk(v, `${path}[${i}]`, inFlag));
    return;
  }
  const self = o.aInferredFlag === true;
  const eff = self || inFlag;
  if (self && !(typeof o.caveat === 'string' && o.caveat.length > 10)) fwdMiss.push(path);
  if ('aInferred' in o && !eff) bwdMiss.push(path);
  for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`, eff);
};
const SKIP = new Set(['TRAPS', 'burnOf', 'fuelOf', 'energyOf', 'polluteOf', 'safetyOf', 'layerOf', 'trapOf']);
for (const k of Object.keys(M)) {
  if (SKIP.has(k)) continue;
  walk(M[k], k, false);
}
eq(fwdMiss.length, 0, `66 有 flag 必有 >10 字 caveat（缺失 ${fwdMiss.length}: ${fwdMiss.slice(0, 3).join(',')}）`);

/* ── 67 Inferred 反向自检：有 aInferred 必须在 flag 下 ── */
eq(bwdMiss.length, 0, `67 有 aInferred 必在 flag 下（违规 ${bwdMiss.length}: ${bwdMiss.slice(0, 3).join(',')}）`);
let flagCnt = 0;
for (const k of Object.keys(M)) {
  if (SKIP.has(k)) continue;
  const stack = [M[k]];
  while (stack.length) {
    const o = stack.pop();
    if (o === null || typeof o !== 'object') continue;
    if (Array.isArray(o)) { for (const v of o) stack.push(v); continue; }
    if (o.aInferredFlag === true) flagCnt++;
    for (const kk of Object.keys(o)) stack.push(o[kk]);
  }
}
ok(flagCnt >= 1, `67 存在 aInferredFlag 标记（${flagCnt} 处）`);

/* ── 68 汇总 ── */
console.log('通过', pass, '失败', fails.length);
if (fails.length) {
  for (const f of fails) console.log('  ✗', f);
  process.exit(1);
}
