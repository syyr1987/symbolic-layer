// 人教版物理 八年级下册 第十二章 简单机械 —— 测试层
import * as M from './phys_8b_u12.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const nonEmpty = (x, label) => ok(typeof x === 'string' && x.length > 0, `${label}（空字符串）`);
const keysOf = (x) => (x ? Object.keys(x).join(',') : 'null');

const Q4K = '对象,依据,要点,注意';
const Q4E = '对象,依据,要点,注意,说明';
const TK = '术语,定义,要点,注意';
const NMK = '对象,数值,含义,注意';
const LFK = '层,核心问题,判据,边界';
const LFE = '层,核心问题,判据,边界,说明';

const q4 = (fn, q, o, kws) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4K, `${fn}(${q}) 四字段`);
  if (r) {
    if (o) eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const [f, sub] of kws) has(r[f], sub, `${fn}(${q}) ${f}`);
  }
};
const q4v = (fn, q, o) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4K, `${fn}(${q}) 四字段`);
  if (r) {
    eq(r.对象, o, `${fn}(${q}) 对象`);
    for (const f of ['依据', '要点', '注意']) ok(typeof r[f] === 'string' && r[f].length > 0, `${fn}(${q}) ${f} 非空`);
  }
};
const qe = (fn, q, hintSub) => {
  const r = M[fn](q);
  eq(keysOf(r), Q4E, `${fn}(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `${fn}(${q}) 说明`);
};
const lfe = (q, hintSub) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFE, `layerOf(${q}) 五字段`);
  if (r) has(r.说明, hintSub, `layerOf(${q}) 说明`);
};
const lf = (q, layer, kws) => {
  const r = M.layerOf(q);
  eq(keysOf(r), LFK, `layerOf(${q}) 四字段`);
  if (r) {
    has(r.层, layer, `layerOf(${q}) 层`);
    for (const [f, sub] of kws) has(r[f], sub, `layerOf(${q}) ${f}`);
  }
};

// ===== 板块 0：导出清单 =====
console.log('=== 板块 0：导出清单 ===');
const ALL = Object.keys(M);
eq(ALL.length, 74, '导出总数');
const FNS = ALL.filter((k) => typeof M[k] === 'function');
const OBJS = ALL.filter((k) => M[k] && typeof M[k] === 'object' && !Array.isArray(M[k]));
const ARRS = ALL.filter((k) => Array.isArray(M[k]));
eq(FNS.length, 29, '函数个数');
eq(OBJS.length, 31, '对象常量个数');
eq(ARRS.length, 14, '数组个数');

eq(M.Q4F.join(','), '对象,依据,要点,注意', 'Q4F 字段');
eq(M.LFF.join(','), '层,核心问题,判据,边界', 'LFF 字段');
eq(M.TF.join(','), '术语,定义,要点,注意', 'TF 字段');
eq(M.NMF.join(','), '对象,数值,含义,注意', 'NMF 字段');

eq(M.S1_EXERCISES.length, 5, 'S1_EXERCISES 题数');
eq(M.S3_EXERCISES.length, 4, 'S3_EXERCISES 题数');
eq(M.S4_EXERCISES.length, 5, 'S4_EXERCISES 题数');
eq(M.REVIEW_EXERCISES.length, 9, 'REVIEW_EXERCISES 题数');
eq(M.TERM_LIST.length, 23, 'TERM_LIST 条数');
eq(M.NUM_LIST.length, 87, 'NUM_LIST 条数');
eq(M.TRAPS_LEVER.length, 34, 'TRAPS_LEVER 条数');
eq(M.TRAPS_PULLEY.length, 32, 'TRAPS_PULLEY 条数');
eq(M.TRAPS_EFF.length, 34, 'TRAPS_EFF 条数');
eq(M.TRAPS.length, 100, 'TRAPS 总条数');

const COVER_ANCHORS = [
  'M.layerOf', 'M.leverOf', 'M.leverArmOf', 'M.leverBalanceOf', 'M.leverExpOf',
  'M.leverAdjustOf', 'M.leverExampleOf', 'M.leverTypeOf', 'M.ancientLeverOf', 'M.leverSameSideOf',
  'M.steelyardOf', 'M.steelyardMakeOf',
  'M.pulleyOf', 'M.pulleyDemoOf', 'M.pulleyCountOf', 'M.pulleyGroupOf', 'M.wheelAxleOf', 'M.inclineOf',
  'M.workKindsOf', 'M.noSaveWorkOf', 'M.efficiencyOf', 'M.effExampleOf', 'M.effExpOf', 'M.effImproveOf',
  'M.scientistOf', 'M.exerciseOf', 'M.termOf', 'M.numberOf', 'M.trapOf',
];
eq(COVER_ANCHORS.length, 29, 'COVER_ANCHORS 项数');

// ===== 板块 1：章扉页与骨架 =====
console.log('=== 板块 1：章扉页与骨架 ===');
const UO = M.UNIT_OPENING;
eq(keysOf(UO), 'book,chapter,title,intro,sections,page_start,page_end,note', 'UNIT_OPENING 八字段');
eq(UO.chapter, '第十二章', 'UNIT_OPENING 章号');
eq(UO.title, '简单机械', 'UNIT_OPENING 章名');
has(UO.book, '八年级下册', 'UNIT_OPENING 册次');
has(UO.intro, '杆、轮、链条', 'UNIT_OPENING 引言提到基本元素');
has(UO.intro, '中国空间站', 'UNIT_OPENING 引言提到空间站机械臂');
eq(UO.page_start, 103, 'UNIT_OPENING 起始书页');
eq(UO.page_end, 123, 'UNIT_OPENING 结束书页');
eq(UO.sections.length, 4, 'UNIT_OPENING 节数');
eq(UO.sections[0].no, '12.1', '第 1 节号');
eq(UO.sections[0].title, '杠杆', '第 1 节名');
eq(UO.sections[1].no, '12.2', '第 2 节号');
has(UO.sections[1].title, '制作简易杆秤', '第 2 节名');
eq(UO.sections[2].no, '12.3', '第 3 节号');
eq(UO.sections[2].title, '滑轮', '第 3 节名');
eq(UO.sections[3].no, '12.4', '第 4 节号');
eq(UO.sections[3].title, '机械效率', '第 4 节名');
eq(UO.sections[0].layer, '杠杆层', '12.1 归杠杆层');
eq(UO.sections[1].layer, '杠杆层', '12.2 归杠杆层');
eq(UO.sections[2].layer, '滑轮层', '12.3 归滑轮层');
eq(UO.sections[3].layer, '效率层', '12.4 归效率层');
str(UO.note, 'UNIT_OPENING 备注');
has(UO.note, '没有引入新物理概念', '备注说明 12.2 为何并入杠杆层');

const US = M.UNIT_SKELETON;
eq(keysOf(US), 'chain,sections,singleCriterion,note', 'UNIT_SKELETON 四字段');
has(US.chain, 'F1l1 = F2l2', '骨架含杠杆平衡条件');
has(US.chain, 'G/n', '骨架含滑轮组公式');
has(US.chain, 'W有用/W总', '骨架含机械效率公式');
eq(US.sections.length, 4, 'UNIT_SKELETON 节数');
eq(US.sections[0].core, '一根硬棒绕哪个点转、两边力乘力臂相不相等', '12.1 核心问题');
has(US.sections[1].core, '刻度线', '12.2 核心问题');
has(US.sections[2].core, '几段', '12.3 核心问题');
has(US.sections[3].core, '有用功占总功', '12.4 核心问题');
str(US.singleCriterion, '单一判据');
has(US.singleCriterion, '绕哪个点转', '判据含杠杆');
has(US.singleCriterion, '几段在承担物重', '判据含滑轮');
has(US.singleCriterion, '有用功占总功', '判据含效率');
has(US.singleCriterion, '不能省功', '判据含不能省功');
str(US.note, 'UNIT_SKELETON 备注');

const CM = M.CONCEPT_MAP;
eq(keysOf(CM), 'center,branches,note', 'CONCEPT_MAP 三字段');
eq(CM.center, '简单机械', 'CONCEPT_MAP 中心');
eq(CM.branches.length, 3, 'CONCEPT_MAP 三层');
eq(CM.branches[0].layer, '杠杆层', '第 1 层名');
eq(CM.branches[0].sections.join(','), '12.1,12.2', '杠杆层含 12.1 与 12.2');
eq(CM.branches[0].items.length, 5, '杠杆层条目数');
has(CM.branches[0].items[2], 'F1l1 = F2l2', '杠杆层含平衡条件');
eq(CM.branches[1].layer, '滑轮层', '第 2 层名');
eq(CM.branches[1].sections.join(','), '12.3', '滑轮层只含 12.3');
eq(CM.branches[1].items.length, 4, '滑轮层条目数');
has(CM.branches[1].items[2], 'F = G/n', '滑轮层含滑轮组公式');
eq(CM.branches[2].layer, '效率层', '第 3 层名');
eq(CM.branches[2].sections.join(','), '12.4', '效率层只含 12.4');
eq(CM.branches[2].items.length, 4, '效率层条目数');
has(CM.branches[2].items[3], 'η', '效率层含 η');
str(CM.note, 'CONCEPT_MAP 备注');

const S1 = M.S1_INTRO;
eq(keysOf(S1), 'no,title,question,views,moral', 'S1_INTRO 五字段');
eq(S1.no, '12.1', 'S1_INTRO 节号');
eq(S1.title, '杠杆', 'S1_INTRO 节名');
has(S1.question, '跷跷板', 'S1_INTRO 问题提到跷跷板');
has(S1.question, '羊角锤', 'S1_INTRO 问题提到羊角锤');
has(S1.question, '开瓶器', 'S1_INTRO 问题提到开瓶器');
has(S1.views, '绕着一个点转动', 'S1_INTRO 归纳共同特点');
has(S1.views, '硬棒', 'S1_INTRO 提到硬棒');
str(S1.moral, 'S1_INTRO 启示');

const S2 = M.S2_INTRO;
eq(keysOf(S2), 'no,title,question,project,tasks,moral', 'S2_INTRO 六字段');
eq(S2.no, '12.2', 'S2_INTRO 节号');
has(S2.title, '制作简易杆秤', 'S2_INTRO 节名');
has(S2.question, '100 kg', 'S2_INTRO 问题提到 100 kg');
has(S2.project, '秤砣虽小压千斤', 'S2_INTRO 项目引出语');
eq(S2.tasks.length, 2, 'S2_INTRO 任务数');
has(S2.tasks[0], '20 g', '任务 1 提到秤砣');
has(S2.tasks[1], '49 条', '任务 2 提到刻度线条数');
str(S2.moral, 'S2_INTRO 启示');

const S3 = M.S3_INTRO;
eq(keysOf(S3), 'no,title,question,reason,moral', 'S3_INTRO 五字段');
eq(S3.no, '12.3', 'S3_INTRO 节号');
eq(S3.title, '滑轮', 'S3_INTRO 节名');
has(S3.question, '工人', 'S3_INTRO 问题提到工人');
has(S3.question, '会省力吗', 'S3_INTRO 问题问省力');
has(S3.reason, '绕一个轴转', 'S3_INTRO 点出滑轮是绕轴转');
str(S3.moral, 'S3_INTRO 启示');

const S4 = M.S4_INTRO;
eq(keysOf(S4), 'no,title,question,criterion,moral', 'S4_INTRO 五字段');
eq(S4.no, '12.4', 'S4_INTRO 节号');
eq(S4.title, '机械效率', 'S4_INTRO 节名');
has(S4.question, '绳端拉力所做的功', 'S4_INTRO 问题问绳端拉力做功');
has(S4.question, '滑轮组', 'S4_INTRO 问题提到滑轮组');
has(S4.criterion, '改比功', 'S4_INTRO 判据是比功');
str(S4.moral, 'S4_INTRO 启示');

// ===== 板块 2：12.1 杠杆 =====
console.log('=== 板块 2：12.1 杠杆 ===');
const LD = M.LEVER_DEF;
eq(keysOf(LD), 'define,method,ideal,keyPoint', 'LEVER_DEF 四字段');
has(LD.define, '一根硬棒', 'LEVER_DEF 定义开头');
has(LD.define, '绕着固定点转动', 'LEVER_DEF 定义核心');
has(LD.method, '硬棒', 'LEVER_DEF 方法点拨提到硬棒');
has(LD.method, '能绕着固定点转动', 'LEVER_DEF 方法点拨提到绕固定点转');
has(LD.method, '两个关键特征', 'LEVER_DEF 方法点拨点明两个特征');
has(LD.ideal, '理想模型', 'LEVER_DEF 点出理想模型');
str(LD.keyPoint, 'LEVER_DEF 要点');

const LT = M.LEVER_TERMS;
eq(keysOf(LT), 'pivot,power,resistance,powerArm,resistArm,keyPoint', 'LEVER_TERMS 六字段');
has(LT.pivot, '支点 O', '支点符号');
has(LT.pivot, '固定点', '支点定义');
has(LT.power, '使杠杆转动', '动力定义');
has(LT.resistance, '阻碍杠杆转动', '阻力定义');
has(LT.powerArm, '动力臂 l1', '动力臂符号');
has(LT.powerArm, '支点到动力作用线的距离', '动力臂定义');
has(LT.resistArm, '阻力臂 l2', '阻力臂符号');
has(LT.resistArm, '支点到阻力作用线的距离', '阻力臂定义');
has(LT.keyPoint, '不是', 'LEVER_TERMS 要点指出否定项');
has(LT.keyPoint, '作用线的距离', 'LEVER_TERMS 要点强调作用线');

const LB = M.LEVER_BALANCE;
eq(keysOf(LB), 'state,question,keyPoint', 'LEVER_BALANCE 三字段');
has(LB.state, '静止', '平衡状态是静止');
has(LB.question, '动力、动力臂、阻力、阻力臂', '平衡问题列出四个量');
has(LB.keyPoint, '不问它是不是水平的', '要点澄清水平不是平衡的定义');

const LE = M.LEVER_EXP;
eq(keysOf(LE), 'idea,control,steps,table,keyPoint', 'LEVER_EXP 五字段');
has(LE.idea, '控制变量', '实验思路是控制变量');
has(LE.control, '螺母', '实验前调螺母');
has(LE.control, '不挂钩码', '调螺母时不挂钩码');
eq(LE.steps.length, 5, '实验步骤数');
has(LE.steps[0], '螺母', '步骤 1 调螺母');
has(LE.steps[1], '钩码', '步骤 2 挂钩码');
has(LE.steps[2], '动力臂 l1', '步骤 3 记力臂');
has(LE.steps[3], '保持阻力 F2 和阻力臂 l2 不变', '步骤 4 保持阻力侧不变');
has(LE.steps[4], '保持动力 F1 和动力臂 l1 不变', '步骤 5 保持动力侧不变');
eq(LE.table.columns.length, 5, '实验表格列数');
eq(LE.table.columns[0], '序号', '表格第 1 列');
has(LE.table.columns[1], '动力 F1', '表格第 2 列');
has(LE.table.columns[2], '动力臂 l1', '表格第 3 列');
has(LE.table.columns[3], '阻力 F2', '表格第 4 列');
has(LE.table.columns[4], '阻力臂 l2', '表格第 5 列');
str(LE.table.note, '表格备注');
has(LE.keyPoint, '力臂可以直接从杠杆的刻度上读出来', '要点解释为何水平');

const LW = M.LEVER_LAW;
eq(keysOf(LW), 'statement,formula,who,keyPoint', 'LEVER_LAW 四字段');
has(LW.statement, '动力 × 动力臂', '平衡条件左侧');
has(LW.statement, '阻力 × 阻力臂', '平衡条件右侧');
eq(LW.formula, 'F1l1 = F2l2', '平衡条件公式');
has(LW.who, '阿基米德', '平衡条件发现者');
has(LW.who, '杠杆原理', '又叫杠杆原理');
has(LW.keyPoint, 'l1 和 l2 谁大', '要点给出省力判据');

const LS = M.LEVER_SAME_SIDE;
eq(keysOf(LS), 'question,answer,keyPoint', 'LEVER_SAME_SIDE 三字段');
has(LS.question, '图 12.1-4', '问题指向图 12.1-4');
has(LS.answer, '同一侧', '答案指出同侧');
has(LS.answer, '两侧', '答案对比实验杠杆在两侧');
has(LS.keyPoint, '读数来自插图', '要点注明读数来自插图');
has(LS.keyPoint, 'O、B、A', '要点给出 OBA 顺序');
has(LS.keyPoint, '同侧', '要点强调同侧');

const LEX = M.LEVER_EXAMPLE;
eq(keysOf(LEX), 'question,solve1,solve2,answer,keyPoint', 'LEVER_EXAMPLE 五字段');
has(LEX.question, '12 m', '例题槽钢长度');
has(LEX.question, '中点 O', '例题吊钩在中点');
has(LEX.question, '200 N', '例题动力');
has(LEX.question, '4 cm', '例题阻力臂');
has(LEX.solve1, '0.04 m', '解 1 换算单位');
has(LEX.solve1, '3×10⁴ N', '解 1 求出重力');
has(LEX.solve2, '3×10³ kg', '解 2 求出质量');
has(LEX.solve2, '3 t', '解 2 换算成吨');
has(LEX.answer, '3×10⁴ N', '答案含重力');
has(LEX.keyPoint, '4 cm', '要点强调单位换算');

const LL = M.LEVER_LIGHT;
eq(keysOf(LL), 'question,answer,keyPoint', 'LEVER_LIGHT 三字段');
has(LL.question, '质量很小的物体', '问题问称很轻的物体');
has(LL.answer, '远大于', '答案含称重物的做法');
has(LL.answer, '远小于', '答案含称轻物的做法');
has(LL.keyPoint, '放大', '要点指出杠杆也能放大示数');

const LTYP = M.LEVER_TYPES;
eq(keysOf(LTYP), 'equal,save,waste,keyPoint', 'LEVER_TYPES 四字段');
has(LTYP.equal, '天平', '等臂杠杆举例天平');
has(LTYP.equal, '既不省力也不费力', '等臂杠杆特点');
has(LTYP.save, '撬棒', '省力杠杆举例撬棒');
has(LTYP.save, '费距离', '省力杠杆费距离');
has(LTYP.waste, '船桨', '费力杠杆举例船桨');
has(LTYP.waste, '省距离', '费力杠杆省距离');
has(LTYP.keyPoint, 'l1 和 l2 谁大', '要点给出唯一判据');

const AL = M.ANCIENT_LEVER;
eq(keysOf(AL), 'jingao,tachui,shuidui,book,keyPoint', 'ANCIENT_LEVER 五字段');
has(AL.jingao, '横木', '桔槔是横木');
has(AL.jingao, '大石块', '桔槔一端绑石块');
has(AL.jingao, '水桶', '桔槔另一端系水桶');
has(AL.tachui, '舂米', '踏碓用来舂米');
has(AL.tachui, '脚踩', '踏碓靠脚踩');
has(AL.shuidui, '水轮', '水碓靠水轮');
has(AL.shuidui, '拨板', '水碓用拨板');
has(AL.book, '天工开物', '记载于天工开物');
has(AL.book, '宋应星', '作者宋应星');
has(AL.keyPoint, '绕一个固定点转', '要点指出三者共同点');

for (let i = 0; i < M.S1_EXERCISES.length; i++) {
  const e = M.S1_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S1_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S1_EXERCISES[${i}] 题号`);
  str(e.question, `S1_EXERCISES[${i}] 题干`);
  str(e.answer, `S1_EXERCISES[${i}] 答案`);
  str(e.keyPoint, `S1_EXERCISES[${i}] 要点`);
}
has(M.S1_EXERCISES[0].question, '杠杆', 'S1 第 1 题问杠杆');
has(M.S1_EXERCISES[0].answer, '镊子', 'S1 第 1 题答案举例镊子');
has(M.S1_EXERCISES[1].question, '铜线', 'S1 第 2 题问剪铜线');
has(M.S1_EXERCISES[1].answer, '阻力臂', 'S1 第 2 题答案提到阻力臂');
has(M.S1_EXERCISES[2].answer, '哪端高就往哪端调', 'S1 第 3 题答案给出调节原则');
has(M.S1_EXERCISES[3].question, '指甲剪', 'S1 第 4 题问指甲剪');
has(M.S1_EXERCISES[3].answer, '省力杠杆', 'S1 第 4 题答案含省力杠杆');
has(M.S1_EXERCISES[4].question, '1 000 N', 'S1 第 5 题给出总重');
has(M.S1_EXERCISES[4].answer, '300 N', 'S1 第 5 题答案 300 N');
has(M.S1_EXERCISES[4].keyPoint, '读数来自插图', 'S1 第 5 题要点注明插图读数');

// ===== 板块 3：12.2 制作简易杆秤 =====
console.log('=== 板块 3：12.2 杆秤 ===');
const SY = M.STEELYARD;
eq(keysOf(SY), 'parts,principle,keyPoint', 'STEELYARD 三字段');
eq(SY.parts.length, 4, '杆秤组成四部分');
has(SY.parts.join(''), '秤杆', '组成含秤杆');
has(SY.parts.join(''), '秤砣', '组成含秤砣');
has(SY.parts.join(''), '秤盘', '组成含秤盘');
has(SY.parts.join(''), '提纽', '组成含提纽');
has(SY.principle, '不等臂杠杆', '杆秤原理指出是不等臂杠杆');
has(SY.principle, '动力臂', '原理指出移动秤砣改变动力臂');
has(SY.keyPoint, '秤砣虽小压千斤', '要点解释秤砣虽小如何压千斤');

const SM = M.STEELYARD_MAKE;
eq(keysOf(SM), 'material,steps,grid,keyPoint', 'STEELYARD_MAKE 四字段');
eq(SM.material.length, 7, '材料七项');
has(SM.material.join(''), '木筷', '材料含木筷');
has(SM.material.join(''), '钩码', '材料含钩码');
has(SM.material.join(''), '砝码', '材料含砝码');
has(SM.material.join(''), '刻度尺', '材料含刻度尺');
eq(SM.steps.length, 5, '制作步骤数');
has(SM.steps[0], '刻两个槽', '步骤 1 刻两个槽');
has(SM.steps[1], '提纽', '步骤 2 系提纽');
has(SM.steps[2], '定盘星', '步骤 3 定定盘星');
has(SM.steps[3], '100 g', '步骤 4 标 100 g 点');
has(SM.steps[4], '49 条', '步骤 5 画 49 条刻度线');
has(SM.grid, '2 g', '刻度每格 2 g');
has(SM.grid, 'O 到 C', '刻度在 O 到 C 之间');
has(SM.keyPoint, '定盘星', '要点强调定盘星是关键');
has(SM.grid, '正比', '刻度均匀的根据是成正比');

const SI = M.STEELYARD_IMPROVE;
eq(keysOf(SI), 'precision,methods,keyPoint', 'STEELYARD_IMPROVE 三字段');
has(SI.precision, '天平', '精度与天平比较');
eq(SI.methods.length, 2, '提高精度两种办法');
has(SI.methods[0], '提纽', '办法 1 改提纽位置');
has(SI.methods[1], '秤砣', '办法 2 改秤砣质量');
has(SI.keyPoint, '大量程', '要点提到换大量程');

// ===== 板块 4：12.3 滑轮 =====
console.log('=== 板块 4：12.3 滑轮 ===');
const PD = M.PULLEY_DEF;
eq(keysOf(PD), 'define,parts,keyPoint', 'PULLEY_DEF 三字段');
has(PD.define, '周边有槽', '滑轮定义提到槽');
has(PD.define, '绕轴', '滑轮定义提到绕轴');
has(PD.parts, '周边有槽', '组成部分说明槽的作用');
has(PD.parts, '轴', '组成部分含轴');
has(PD.keyPoint, '杠杆的变形', '要点指出滑轮是杠杆的变形');

const FM = M.FIXED_MOVABLE;
eq(keysOf(FM), 'fixed,movable,keyPoint', 'FIXED_MOVABLE 三字段');
has(FM.fixed, '轴固定不动', '定滑轮轴不动');
has(FM.fixed, '旗杆', '定滑轮举例旗杆');
has(FM.movable, '随被吊物体一起运动', '动滑轮轴随被吊物体动');
has(FM.movable, '起重机', '动滑轮举例起重机');
has(FM.keyPoint, '轴动不动', '要点给出唯一判据');

const PDM = M.PULLEY_DEMO;
eq(keysOf(PDM), 'setup,questions,fixedResult,movableResult,keyPoint', 'PULLEY_DEMO 五字段');
has(PDM.setup, '图 12.3-4', '演示指向图 12.3-4');
eq(PDM.questions.length, 3, '演示三个问题');
has(PDM.questions[0], '拉力的大小', '问题 1 问拉力大小');
has(PDM.questions[1], '移动的距离', '问题 2 问移动距离');
has(PDM.questions[2], '什么情况', '问题 3 问适用场合');
has(PDM.fixedResult, '不省力', '定滑轮不省力');
has(PDM.fixedResult, '改变力的方向', '定滑轮改变方向');
has(PDM.movableResult, '省力', '动滑轮省力');
has(PDM.movableResult, '费距离', '动滑轮费距离');
has(PDM.movableResult, '不能改变力的方向', '动滑轮不改方向');
has(PDM.keyPoint, '只改方向不省力', '要点给出定滑轮结论');

const PG = M.PULLEY_GROUP;
eq(keysOf(PG), 'define,rule,example,keyPoint', 'PULLEY_GROUP 四字段');
has(PG.define, '定滑轮和动滑轮组合', '滑轮组定义');
has(PG.rule, '几分之一', '滑轮组规律说力是物重的几分之一');
has(PG.rule, '承担物重', '规律提到承担物重');
has(PG.example, '图 12.3-5', '例子指向图 12.3-5');
has(PG.example, '2', '例子给出 2 段');
has(PG.keyPoint, '直接承担物重', '要点强调直接承担物重');

const OS = M.OTHER_SIMPLE;
eq(keysOf(OS), 'axle,axleExamples,incline,inclineRule,inclineExamples,keyPoint', 'OTHER_SIMPLE 六字段');
has(OS.axle, '轮', '轮轴含轮');
has(OS.axle, '轴', '轮轴含轴');
has(OS.axle, '大轮叫轮', '轮轴定义区分轮与轴');
eq(OS.axleExamples.length, 4, '轮轴例子四个');
has(OS.axleExamples.join(''), '门把手', '轮轴举例门把手');
has(OS.axleExamples.join(''), '方向盘', '轮轴举例方向盘');
has(OS.incline, '斜面', '斜面定义');
has(OS.inclineRule, '越小', '斜面倾角越小越省力');
has(OS.inclineRule, '越长', '斜面越长越省力');
eq(OS.inclineExamples.length, 3, '斜面例子三个');
has(OS.inclineExamples.join(''), '盘山公路', '斜面举例盘山公路');
has(OS.keyPoint, '省力一定费距离', '要点给出轮轴斜面共同底线');

for (let i = 0; i < M.S3_EXERCISES.length; i++) {
  const e = M.S3_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S3_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S3_EXERCISES[${i}] 题号`);
  str(e.question, `S3_EXERCISES[${i}] 题干`);
  str(e.answer, `S3_EXERCISES[${i}] 答案`);
  str(e.keyPoint, `S3_EXERCISES[${i}] 要点`);
}
has(M.S3_EXERCISES[0].question, '1 000 N', 'S3 第 1 题给出物重');
has(M.S3_EXERCISES[0].answer, '500 N', 'S3 第 1 题动滑轮 500 N');
has(M.S3_EXERCISES[1].question, '图 12.3-8', 'S3 第 2 题指向图 12.3-8');
has(M.S3_EXERCISES[1].answer, '乙', 'S3 第 2 题答案选乙');
has(M.S3_EXERCISES[1].keyPoint, '读数来自插图', 'S3 第 2 题要点注明插图读数');
has(M.S3_EXERCISES[1].keyPoint, '2 段绳', 'S3 第 2 题要点给出甲 2 段');
has(M.S3_EXERCISES[1].keyPoint, '3 段绳', 'S3 第 2 题要点给出乙 3 段');
has(M.S3_EXERCISES[1].keyPoint, '1.5 倍', 'S3 第 2 题要点给出 1.5 倍');
has(M.S3_EXERCISES[2].question, '600 N', 'S3 第 3 题给出物重');
has(M.S3_EXERCISES[3].answer, '杠杆', 'S3 第 4 题答案提到杠杆');
has(M.S3_EXERCISES[3].answer, '轮轴', 'S3 第 4 题答案提到轮轴');

// ===== 板块 5：12.4 机械效率 + 复习与提高 =====
console.log('=== 板块 5：12.4 机械效率 + 复习 ===');
const WK = M.WORK_KINDS;
eq(keysOf(WK), 'useful,total,extra,relation,keyPoint', 'WORK_KINDS 五字段');
has(WK.useful, '有用功', '有用功名称');
has(WK.useful, 'W有用', '有用功符号');
has(WK.useful, '动滑轮对钩码的拉力', '有用功定义举例');
has(WK.total, '总功', '总功名称');
has(WK.total, '弹簧测力计的拉力', '总功定义举例');
has(WK.extra, '额外功', '额外功名称');
has(WK.extra, '动滑轮本身重力', '额外功举例动滑轮本身重力');
has(WK.extra, '摩擦', '额外功举例摩擦');
eq(WK.relation, 'W总 = W有用 + W额外', '三者关系式');
has(WK.keyPoint, '分功的唯一判据', '要点给出分功判据');

const NS = M.NO_SAVE_WORK;
eq(keysOf(NS), 'statement,why,keyPoint', 'NO_SAVE_WORK 三字段');
has(NS.statement, '使用任何机械都不能省功', '不省功结论');
has(NS.why, '省力', '原因解释省力费距离');
has(NS.why, '费距离', '原因提到费距离');
has(NS.why, '省了距离', '原因提到省了距离');
has(NS.keyPoint, '功本身永远是净支出', '要点指出功是净支出');

const EF = M.EFFICIENCY;
eq(keysOf(EF), 'define,formula,range,realWorld,keyPoint', 'EFFICIENCY 五字段');
has(EF.define, '有用功', '机械效率定义含有用功');
has(EF.define, '总功', '机械效率定义含总功');
has(EF.formula, 'η = W有用/W总', '机械效率公式');
has(EF.range, '小于 1', '效率小于 1');
has(EF.range, '百分数', '效率用百分数');
has(EF.realWorld, '40%~50%', '起重机效率区间');
has(EF.realWorld, '抽水机', '抽水机效率举例');
has(EF.realWorld, '60%~80%', '抽水机效率区间');
has(EF.keyPoint, '没有单位', '要点指出效率无单位');

const EE = M.EFF_EXAMPLE;
eq(keysOf(EE), 'question,solve1,solve2,solve3,answer,keyPoint', 'EFF_EXAMPLE 六字段');
has(EE.question, '0.5 t', '例题质量 0.5 t');
has(EE.question, '3 m', '例题提升 3 m');
has(EE.question, '3.4×10⁴ J', '例题电动机做功');
has(EE.solve1, '5×10³ N', '解 1 求重力');
has(EE.solve2, '1.5×10⁴ J', '解 2 求有用功');
has(EE.solve3, '44%', '解 3 求效率');
has(EE.answer, '44%', '答案 44%');
has(EE.keyPoint, 'Gh', '要点强调有用功用 Gh 算');

const EXP = M.EFF_EXP;
eq(keysOf(EXP), 'idea,tools,setup,steps,table,keyPoint', 'EFF_EXP 六字段');
has(EXP.idea, '比值', '实验思路是求比值');
eq(EXP.tools.length, 4, '实验器材四项');
has(EXP.tools.join(''), '弹簧测力计', '器材含弹簧测力计');
has(EXP.tools.join(''), '刻度尺', '器材含刻度尺');
has(EXP.setup, '图 12.4-2', '实验装置指向图 12.4-2');
eq(EXP.steps.length, 5, '实验步骤数');
has(EXP.steps[0], '弹簧测力计', '步骤 1 测拉力');
has(EXP.steps[1], '安装滑轮组', '步骤 2 安装滑轮组');
has(EXP.steps[2], '刻度尺', '步骤 3 测距离');
has(EXP.steps[3], '机械效率', '步骤 4 算机械效率');
has(EXP.steps[4], '改变钩码的数量', '步骤 5 改变钩码数量');
eq(EXP.table.columns.length, 8, '实验表格八列');
eq(EXP.table.columns[0], '序号', '表格第 1 列');
has(EXP.table.columns[7], '机械效率', '表格第 8 列');
str(EXP.table.note, '实验表格备注');
has(EXP.keyPoint, '缓慢拉动', '要点强调缓慢拉动');
has(EXP.keyPoint, '读数来自插图', '要点注明插图读数');

const EI = M.EFF_IMPROVE;
eq(keysOf(EI), 'factors,methods,keyPoint', 'EFF_IMPROVE 三字段');
has(EI.factors, '动滑轮越重', '影响因素含动滑轮越重');
has(EI.factors, '摩擦', '影响因素含摩擦');
has(EI.factors, '物重', '影响因素含物重');
eq(EI.methods.length, 2, '提高效率两种办法');
has(EI.methods[0], '轻巧', '办法 1 改进结构');
has(EI.methods[1], '保养', '办法 2 经常保养');
has(EI.keyPoint, '把额外功压下去', '要点指出压额外功');

for (let i = 0; i < M.S4_EXERCISES.length; i++) {
  const e = M.S4_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `S4_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `S4_EXERCISES[${i}] 题号`);
  str(e.question, `S4_EXERCISES[${i}] 题干`);
  str(e.answer, `S4_EXERCISES[${i}] 答案`);
  str(e.keyPoint, `S4_EXERCISES[${i}] 要点`);
}
has(M.S4_EXERCISES[1].question, '3 600 N', 'S4 第 2 题给出物重');
has(M.S4_EXERCISES[1].question, '9 600 J', 'S4 第 2 题给出额外功');
has(M.S4_EXERCISES[2].question, '表格', 'S4 第 3 题是表格题');
has(M.S4_EXERCISES[2].answer, '66.7%', 'S4 第 3 题甲效率');
has(M.S4_EXERCISES[2].answer, '83.3%', 'S4 第 3 题乙效率');
has(M.S4_EXERCISES[3].answer, '小于 1', 'S4 第 4 题答效率总小于 1');
has(M.S4_EXERCISES[4].question, '200 N', 'S4 第 5 题给出物重');
has(M.S4_EXERCISES[4].answer, '600 J', 'S4 第 5 题有用功');
has(M.S4_EXERCISES[4].answer, '900 J', 'S4 第 5 题总功');
has(M.S4_EXERCISES[4].answer, '180 W', 'S4 第 5 题功率');

for (let i = 0; i < M.REVIEW_EXERCISES.length; i++) {
  const e = M.REVIEW_EXERCISES[i];
  eq(keysOf(e), 'no,question,answer,keyPoint', `REVIEW_EXERCISES[${i}] 四字段`);
  eq(e.no, i + 1, `REVIEW_EXERCISES[${i}] 题号`);
  str(e.question, `REVIEW_EXERCISES[${i}] 题干`);
  str(e.answer, `REVIEW_EXERCISES[${i}] 答案`);
  str(e.keyPoint, `REVIEW_EXERCISES[${i}] 要点`);
}
has(M.REVIEW_EXERCISES[0].question, '核桃', '复习 1 夹核桃');
has(M.REVIEW_EXERCISES[0].answer, '支点', '复习 1 答案指出支点');
has(M.REVIEW_EXERCISES[1].answer, '向左', '复习 2 答案钩码左移');
has(M.REVIEW_EXERCISES[2].question, '垃圾箱', '复习 3 脚踏垃圾箱');
has(M.REVIEW_EXERCISES[2].answer, '动力臂', '复习 3 答案给判据');
has(M.REVIEW_EXERCISES[3].question, '桔槔', '复习 4 桔槔');
has(M.REVIEW_EXERCISES[3].answer, '5 N', '复习 4 空桶 5 N');
has(M.REVIEW_EXERCISES[3].answer, '55 N', '复习 4 满桶 55 N');
has(M.REVIEW_EXERCISES[4].question, '戥子', '复习 5 戥子');
has(M.REVIEW_EXERCISES[4].answer, 'm = m0(l2 - l0)/l1', '复习 5 导出公式');
has(M.REVIEW_EXERCISES[4].keyPoint, '零刻度不在端点', '复习 5 要点指出零刻度位置');
has(M.REVIEW_EXERCISES[5].question, '图 12-6', '复习 6 指向图 12-6');
has(M.REVIEW_EXERCISES[6].question, '48 kg', '复习 7 给出质量');
has(M.REVIEW_EXERCISES[6].answer, '80%', '复习 7 效率 80%');
has(M.REVIEW_EXERCISES[6].keyPoint, '6 m', '复习 7 要点指出高度 6 m');
has(M.REVIEW_EXERCISES[6].keyPoint, '两层楼的高度', '复习 7 要点说明 3 楼是两层');
has(M.REVIEW_EXERCISES[7].question, '550 mL', '复习 8 给出矿泉水体积');
has(M.REVIEW_EXERCISES[8].question, '弹簧凸轮', '复习 9 弹簧凸轮');
has(M.REVIEW_EXERCISES[8].answer, '18 cm', '复习 9 答案 OD = 18 cm');
has(M.REVIEW_EXERCISES[8].keyPoint, 'OC', '复习 9 要点指出 OC 不变');

// ===== 板块 6：查询函数 =====
console.log('=== 板块 6：查询函数 ===');
// layerOf 三态
eq(M.layerOf(''), null, 'layerOf 空串');
eq(M.layerOf(null), null, 'layerOf null');
eq(M.layerOf(undefined), null, 'layerOf undefined');
eq(M.layerOf('   '), null, 'layerOf 纯空白');
lfe('量子力学', '本章分三层');
lf('简单机械', '杠杆层、滑轮层、效率层', [['核心问题', '全章主线'], ['判据', '先判是杠杆还是滑轮'], ['边界', '不能省功']]);
lf('杠杆', '杠杆层', [['核心问题', '这根硬棒绕哪个点转'], ['判据', '先找支点'], ['边界', 'F1l1 = F2l2']]);
lf('支点', '杠杆层', [['核心问题', '这根硬棒绕哪个点转']]);
lf('动力臂', '杠杆层', [['核心问题', '这根硬棒绕哪个点转']]);
lf('省力杠杆', '杠杆层', [['核心问题', '这根硬棒绕哪个点转']]);
lf('杆秤', '杠杆层', [['核心问题', '把刻度线算出来'], ['判据', '刻度可以均匀画']]);
lf('秤砣', '杠杆层', [['核心问题', '把刻度线算出来']]);
lf('定盘星', '杠杆层', [['核心问题', '把刻度线算出来']]);
lf('滑轮', '滑轮层', [['核心问题', '有几段在承担物重'], ['判据', 'n 定了'], ['边界', '省力必费距离']]);
lf('段数', '滑轮层', [['核心问题', '有几段在承担物重']]);
lf('轮轴', '滑轮层', [['核心问题', '有几段在承担物重']]);
lf('斜面', '滑轮层', [['核心问题', '有几段在承担物重']]);
lf('机械效率', '效率层', [['核心问题', '有用功占总功'], ['判据', '有用除以总得'], ['边界', '不比较力的大小']]);
lf('有用功', '效率层', [['核心问题', '有用功占总功']]);
lf('省功', '效率层', [['核心问题', '有用功占总功']]);

// leverOf
q4('leverOf', '两个关键特征', '杠杆的两个关键特征', [['依据', '硬棒'], ['要点', '理想模型']]);
q4('leverOf', '怎么判断是不是杠杆', '判断是不是杠杆', [['依据', '硬不硬']]);
q4('leverOf', '杠杆', '杠杆的定义', [['依据', '一根硬棒'], ['要点', '两个关键特征']]);
qe('leverOf', '量子', '杠杆');
// leverArmOf
q4('leverArmOf', '力臂怎么画', '力臂的画法与常见错误', [['依据', '垂线'], ['注意', '不是力臂']]);
q4('leverArmOf', '支点', '杠杆的五个名词', [['依据', '动力 F1'], ['要点', '动力臂 l1']]);
q4('leverArmOf', '动力臂', '力臂：支点到作用线的距离', [['依据', '动力臂 l1'], ['要点', '点到线的距离']]);
qe('leverArmOf', '量子', '动力臂');
// leverBalanceOf
q4('leverBalanceOf', '阿基米德', '阿基米德与杠杆原理', [['依据', '阿基米德'], ['要点', 'F1l1 = F2l2']]);
q4('leverBalanceOf', '杠杆平衡条件', '杠杆平衡条件', [['依据', '动力 × 动力臂'], ['要点', 'N·m']]);
q4('leverBalanceOf', '杠杆平衡', '杠杆平衡的含义', [['依据', '静止']]);
qe('leverBalanceOf', '量子', '杠杆');
// leverExpOf
q4('leverExpOf', '为什么让杠杆水平平衡', '为什么让杠杆水平平衡', [['依据', '刻度上读出来'], ['要点', '不是为了好看']]);
q4('leverExpOf', '实验思路', '杠杆平衡实验的思路', [['依据', '控制变量']]);
q4('leverExpOf', '调螺母', '实验前的调节', [['依据', '螺母'], ['要点', '消除杠杆自身重力']]);
q4('leverExpOf', '步骤', '杠杆平衡实验的步骤', [['依据', '钩码']]);
q4('leverExpOf', '表格', '实验记录表', [['依据', '阻力 F2'], ['要点', '6 组数据']]);
qe('leverExpOf', '量子', '实验');
// leverAdjustOf
q4('leverAdjustOf', '向哪端调', '调螺母的方向', [['依据', '翘起']]);
q4('leverAdjustOf', '什么时候调', '调螺母的时机', [['依据', '挂钩码']]);
q4('leverAdjustOf', '目的', '调螺母的目的', [['依据', '通过支点'], ['要点', '自重也有力矩']]);
qe('leverAdjustOf', '量子', '螺母');
// leverExampleOf
q4('leverExampleOf', '单位换算', '例题的单位换算', [['依据', 'cm']]);
q4('leverExampleOf', '例题', '教材例题：撬起大石块', [['依据', '撬棒长 12 m'], ['要点', '0.04 m']]);
qe('leverExampleOf', '量子', '例题');
// leverTypeOf
q4('leverTypeOf', '等臂杠杆', '等臂杠杆', [['依据', '动力臂等于阻力臂'], ['要点', 'F1 = F2']]);
q4('leverTypeOf', '省力杠杆', '省力杠杆', [['依据', '动力臂大于阻力臂'], ['要点', 'l1 > l2']]);
q4('leverTypeOf', '费力杠杆', '费力杠杆', [['依据', '动力臂小于阻力臂'], ['要点', 'l1 < l2']]);
q4('leverTypeOf', '分几类', '杠杆的三种类型', [['依据', '省力']]);
qe('leverTypeOf', '量子', '杠杆');
// ancientLeverOf
q4('ancientLeverOf', '桔槔', '桔槔', [['依据', '横木'], ['要点', '石块']]);
q4('ancientLeverOf', '踏碓', '踏碓', [['依据', '舂米']]);
q4('ancientLeverOf', '水碓', '水碓', [['依据', '水轮']]);
q4('ancientLeverOf', '天工开物', '《天工开物》', [['依据', '宋应星']]);
q4('ancientLeverOf', '古代杠杆', '我国古代的杠杆', [['依据', '桔槔']]);
qe('ancientLeverOf', '量子', '古代');
// leverSameSideOf
q4('leverSameSideOf', '同侧', '支点同侧的杠杆', [['依据', '有什么不同'], ['要点', '同一侧']]);
q4('leverSameSideOf', '区别', '图 12.1-4 与实验杠杆的区别', [['依据', '同侧']]);
qe('leverSameSideOf', '量子', '同侧');
// steelyardOf
q4('steelyardOf', '定盘星', '定盘星', [['依据', '零刻度']]);
q4('steelyardOf', '刻度', '杆秤的刻度', [['依据', '均匀']]);
q4('steelyardOf', '组成', '杆秤的组成', [['依据', '秤杆'], ['要点', '提纽']]);
q4('steelyardOf', '杆秤', '杆秤的原理', [['依据', '不等臂杠杆'], ['要点', '移动秤砣']]);
qe('steelyardOf', '量子', '杆秤');
// steelyardMakeOf
q4('steelyardMakeOf', '材料', '制作杆秤的材料', [['依据', '木筷']]);
q4('steelyardMakeOf', '49 条', '刻度线的画法', [['依据', '2 g']]);
q4('steelyardMakeOf', '步骤', '制作杆秤的步骤', [['依据', '定盘星']]);
qe('steelyardMakeOf', '量子', '杆秤');
// pulleyOf
q4('pulleyOf', '怎么判断', '定滑轮与动滑轮的判断', [['依据', '轴']]);
q4('pulleyOf', '定滑轮', '定滑轮', [['依据', '轴固定不动'], ['要点', '改变力的方向']]);
q4('pulleyOf', '动滑轮', '动滑轮', [['依据', '随被吊物体一起运动'], ['要点', 'F = G/2']]);
q4('pulleyOf', '什么是滑轮', '滑轮的定义', [['依据', '周边有槽']]);
qe('pulleyOf', '量子', '滑轮');
// pulleyDemoOf
q4('pulleyDemoOf', '省不省力', '定滑轮与动滑轮的省力比较', [['依据', '不省力'], ['要点', '省力']]);
q4('pulleyDemoOf', '距离', '定滑轮与动滑轮的距离比较', [['依据', '距离']]);
q4('pulleyDemoOf', '力的方向', '定滑轮与动滑轮的方向比较', [['依据', '方向']]);
q4('pulleyDemoOf', '演示', '研究定滑轮和动滑轮的实验', [['依据', '12.3-4']]);
qe('pulleyDemoOf', '量子', '滑轮');
// pulleyCountOf
q4('pulleyCountOf', '12.3-8 甲', '图 12.3-8 甲乙绕法的段数', [['依据', '2 段绳'], ['要点', '1.5 倍'], ['注意', '读数来自插图']]);
q4('pulleyCountOf', '几段', '承担物重的绳子段数怎么数', [['依据', '几分之一'], ['要点', '直接承担物重']]);
qe('pulleyCountOf', '量子', '绳子');
// pulleyGroupOf
q4('pulleyGroupOf', '公式', '滑轮组的省力规律', [['依据', '几分之一'], ['要点', 'F = G/n']]);
q4('pulleyGroupOf', '滑轮组', '滑轮组的组成与好处', [['依据', '定滑轮'], ['要点', '动滑轮']]);
qe('pulleyGroupOf', '量子', '滑轮组');
// wheelAxleOf
q4('wheelAxleOf', '例子', '轮轴的例子', [['依据', '门把手']]);
q4('wheelAxleOf', '为什么省力', '轮轴为什么省力', [['依据', '半径']]);
q4('wheelAxleOf', '轮轴', '轮轴的定义', [['依据', '轴']]);
qe('wheelAxleOf', '量子', '轮轴');
// inclineOf
q4('inclineOf', '省力规律', '斜面的省力规律', [['依据', '倾角'], ['要点', '越长']]);
q4('inclineOf', '例子', '斜面的例子', [['依据', '盘山公路']]);
q4('inclineOf', '斜面', '斜面的定义', [['依据', '斜面']]);
qe('inclineOf', '量子', '斜面');
// workKindsOf
q4('workKindsOf', '有用功', '有用功', [['依据', '动滑轮对钩码的拉力'], ['要点', 'Gh']]);
q4('workKindsOf', '额外功', '额外功', [['依据', '摩擦'], ['要点', 'W总 - W有用']]);
q4('workKindsOf', '总功', '总功', [['依据', '弹簧测力计的拉力'], ['要点', 'Fs']]);
q4('workKindsOf', '关系', '三种功的关系', [['依据', 'W总 = W有用 + W额外']]);
qe('workKindsOf', '量子', '有用功');
// noSaveWorkOf
q4('noSaveWorkOf', '为什么', '为什么不能省功', [['依据', '额外功无法完全消除'], ['要点', '机械自重和摩擦']]);
q4('noSaveWorkOf', '能不能省功', '使用任何机械都不能省功', [['依据', '使用任何机械都不能省功']]);
qe('noSaveWorkOf', '量子', '省功');
// efficiencyOf
q4('efficiencyOf', '单位', '机械效率没有单位', [['依据', '没有单位'], ['要点', '百分数']]);
q4('efficiencyOf', '起重机', '常见机械的机械效率', [['依据', '40%~50%'], ['要点', '抽水机']]);
q4('efficiencyOf', '公式', '机械效率的公式', [['依据', 'η = W有用/W总']]);
q4('efficiencyOf', '范围', '机械效率的取值范围', [['依据', '小于 1']]);
q4('efficiencyOf', '机械效率', '机械效率的定义', [['依据', '有用功'], ['要点', '总功']]);
qe('efficiencyOf', '量子', '机械效率');
// effExampleOf
q4('effExampleOf', '例题', '教材例题：起重机提升重物', [['依据', '0.5 t'], ['要点', '44%']]);
qe('effExampleOf', '量子', '例题');
// effExpOf
q4('effExpOf', '12.4-2', '图 12.4-2 的绕法', [['依据', '三段绳子'], ['要点', 's = 3h']]);
q4('effExpOf', '思路', '测量机械效率的实验思路', [['依据', '比值'], ['要点', '有用功和总功']]);
q4('effExpOf', '器材', '实验器材', [['依据', '弹簧测力计'], ['要点', '刻度尺']]);
q4('effExpOf', '步骤', '实验步骤', [['依据', '缓慢拉动'], ['要点', '填表']]);
q4('effExpOf', '表格', '实验记录表', [['依据', '机械效率']]);
qe('effExpOf', '量子', '实验');
// effImproveOf
q4('effImproveOf', '提高', '提高机械效率的办法', [['依据', '保养']]);
q4('effImproveOf', '因素', '影响机械效率的因素', [['依据', '物重越大'], ['要点', '动滑轮越重']]);
qe('effImproveOf', '量子', '机械效率');
// scientistOf
q4('scientistOf', '阿基米德', '阿基米德', [['依据', '杠杆原理']]);
qe('scientistOf', '量子', '阿基米德');
// exerciseOf
q4('exerciseOf', '12.1', '12.1 杠杆 练习与应用', [['依据', '12.1-13'], ['要点', '共 5 题']]);
q4('exerciseOf', '12.2', '12.2 跨学科实践 没有练习', [['依据', '没有配练习'], ['要点', '戥子']]);
q4('exerciseOf', '12.3', '12.3 滑轮 练习与应用', [['依据', '12.3-8'], ['要点', '共 4 题']]);
q4('exerciseOf', '12.4', '12.4 机械效率 练习与应用', [['依据', '3 600 N'], ['要点', '共 5 题']]);
q4('exerciseOf', '复习', '复习与提高', [['依据', '夹核桃'], ['要点', '共 9 题']]);
q4('exerciseOf', '全部习题', '本章全部习题', [['依据', '23 题']]);
qe('exerciseOf', '量子', '12.1');

// termOf 全量
for (const t of M.TERM_LIST) {
  const r = M.termOf(t.术语);
  eq(keysOf(r), TK, `termOf(${t.术语}) 四字段`);
  if (r) eq(r.术语, t.术语, `termOf(${t.术语}) 自命中`);
}
eq(M.termOf(''), null, 'termOf 空串');
eq(M.termOf(null), null, 'termOf null');
eq(M.termOf('量子纠缠'), null, 'termOf 未匹配');
// numberOf 全量
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.对象);
  eq(keysOf(r), NMK, `numberOf(${n.对象}) 四字段`);
  if (r) eq(r.对象, n.对象, `numberOf(${n.对象}) 自命中`);
}
for (const n of M.NUM_LIST) {
  const r = M.numberOf(n.数值);
  ok(r !== null, `numberOf(${n.数值}) 数值可查`);
}
eq(M.numberOf(''), null, 'numberOf 空串');
eq(M.numberOf(null), null, 'numberOf null');
eq(M.numberOf('量子纠缠'), null, 'numberOf 未匹配');
// trapOf 三态
eq(M.trapOf(''), null, 'trapOf 空串');
eq(M.trapOf(null), null, 'trapOf null');
eq(M.trapOf('量子纠缠'), null, 'trapOf 未匹配');

// ===== 板块 7：TRAPS 全量校验 =====
console.log('=== 板块 7：TRAPS ===');
const seenQ = new Set();
let tOk = 0, tBad = 0;
for (const t of M.TRAPS) {
  eq(keysOf(t), 'q,a,why,ok', `TRAPS(${t.q}) 四字段`);
  str(t.q, `TRAPS(${t.q}) 题干`);
  ok(t.a === '对' || t.a === '错', `TRAPS(${t.q}) 答案只能是对/错`);
  ok(typeof t.why === 'string' && t.why.length >= 6, `TRAPS(${t.q}) why 至少 6 字`);
  eq(t.ok, t.a === '对', `TRAPS(${t.q}) ok 与 a 一致`);
  const k = String(t.q).replace(/\s/g, '');
  ok(!seenQ.has(k), `TRAPS(${t.q}) 题干唯一`);
  seenQ.add(k);
  const r = M.trapOf(t.q);
  ok(r !== null && r.q === t.q, `TRAPS(${t.q}) trapOf 自命中`);
  ok(!String(t.q).includes("'"), `TRAPS(${t.q}) 题干无单引号`);
  ok(!String(t.q).includes('\\'), `TRAPS(${t.q}) 题干无反斜杠`);
  ok(!String(t.why).includes("'"), `TRAPS(${t.q}) why 无单引号`);
  ok(!String(t.why).includes('\\'), `TRAPS(${t.q}) why 无反斜杠`);
  if (t.a === '对') tOk++; else tBad++;
}
eq(seenQ.size, 100, 'TRAPS 题干去重后 100 条');
eq(tOk, 70, 'TRAPS 对 70');
eq(tBad, 30, 'TRAPS 错 30');
eq(tOk + tBad, 100, 'TRAPS 合计 100');
eq(M.TRAPS.length, M.TRAPS_LEVER.length + M.TRAPS_PULLEY.length + M.TRAPS_EFF.length, 'TRAPS 等于三组之和');
const cnt = (g, v) => g.filter((t) => t.a === v).length;
eq(cnt(M.TRAPS_LEVER, '对'), 24, 'TRAPS_LEVER 对 24');
eq(cnt(M.TRAPS_LEVER, '错'), 10, 'TRAPS_LEVER 错 10');
eq(cnt(M.TRAPS_PULLEY, '对'), 22, 'TRAPS_PULLEY 对 22');
eq(cnt(M.TRAPS_PULLEY, '错'), 10, 'TRAPS_PULLEY 错 10');
eq(cnt(M.TRAPS_EFF, '对'), 24, 'TRAPS_EFF 对 24');
eq(cnt(M.TRAPS_EFF, '错'), 10, 'TRAPS_EFF 错 10');

// ===== 板块 8：汇总 =====
console.log('=== 板块 8：汇总 ===');
if (fails.length) {
  console.log('失败 ' + fails.length + ' 条：');
  for (const f of fails.slice(0, 40)) console.log('  ✗ ' + f);
  console.log(`${pass} / ${pass + fails.length} 通过`);
  process.exit(1);
}
console.log(`${pass} / ${pass + fails.length} 通过`);
console.log('全部通过 ✔');
