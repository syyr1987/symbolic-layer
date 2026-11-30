/* ============================================================================
 * 高中生物学 选择性必修1 第4章 免疫调节 —— 语义层测试
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, IMMUNE_SYSTEM_COMPOSITION, IMMUNE_ORGANS,
  IMMUNE_CELLS, ANTIGEN_ANTIBODY, IMMUNE_ACTIVE_SUBSTANCES, THREE_LINES,
  IMMUNE_FUNCTIONS, EXERCISE_1, BRAIN_LYMPHATIC, SECTION2_OPENING, SELF_NONSELF,
  HUMORAL_IMMUNITY, ANTIBODY_DIVERSITY, CELLULAR_IMMUNITY, IMMUNE_COORDINATION,
  NEURO_ENDOCRINE_IMMUNE, EXERCISE_2, INFLUENZA, CANCER_IMMUNOTHERAPY,
  SECTION3_OPENING, ALLERGY, AUTOIMMUNE_DISEASE, IMMUNODEFICIENCY, HIV_AIDS,
  AIDS_PREVENTION, EXERCISE_3, HIV_SCIENCE, SECTION4_OPENING, VACCINE,
  VACCINE_QUESTIONS, ORGAN_TRANSPLANT, CLINICAL_APPLICATIONS, EXERCISE_4,
  VACCINE_WORKER, IMMUNE_SKELETON, REVIEW_4, TRAPS, HUMORAL_STEPS, CELLULAR_STEPS,
  immuneLineOf, immuneCellOf, humoralStepOf, cellularStepOf,
  immuneFunctionOf, allergyStepOf, hivStageOf, trapOf,
} from './hs_immune_regulation.mjs';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, label) {
  if (cond) { pass++; return true; }
  fail++; fails.push(label); return false;
}
function eq(a, b, label) {
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (same) { pass++; return true; }
  fail++; fails.push(`${label}  期望 ${JSON.stringify(b)} 实际 ${JSON.stringify(a)}`);
  return false;
}
function has(str, sub, label) {
  return ok(typeof str === 'string' && str.includes(sub), `${label}  期望包含「${sub}」`);
}
function near(a, b, eps, label) {
  const same = Math.abs(Number(a) - Number(b)) <= eps;
  if (same) { pass++; return true; }
  fail++; fails.push(`${label}  期望≈${b} 实际${a}`); return false;
}
function sec(t) { console.log(`\n── ${t}`); }

/* ───────────────── 1 章首页 ───────────────── */
sec('1 章首页');
eq(CHAPTER_OPENING.title, '第4章 免疫调节', '标题');
has(CHAPTER_OPENING.cardScar, '卡疤', '卡疤');
has(CHAPTER_OPENING.cardScar, '卡介苗', '卡介苗');
has(CHAPTER_OPENING.policy, '出生 24 h 后', '24 h');
has(CHAPTER_OPENING.whoAdvice, '世界卫生组织', 'WHO');
eq(CHAPTER_OPENING.questions.length, 4, '四问');
has(CHAPTER_OPENING.motto, '护卫队', '题记·护卫队');
has(CHAPTER_OPENING.motto, '日夜巡视', '题记·日夜巡视');
has(CHAPTER_OPENING.motto, '视为「非己」', '题记·非己');
has(CHAPTER_OPENING.motto, '细胞战士、分子武器', '题记·两把武器');
has(CHAPTER_OPENING.figureNote, '巨噬细胞', '图注巨噬细胞');
has(CHAPTER_OPENING.figureNote, '结核分枝杆菌', '图注结核分枝杆菌');
eq(CHAPTER_OPENING.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 2 第1节问题探讨 ───────────────── */
sec('2 第1节问题探讨');
has(SECTION1_OPENING.section, '免疫系统的组成和功能', '节名');
has(SECTION1_OPENING.case, '扁桃体', '扁桃体');
eq(SECTION1_OPENING.questions.length, 2, '两问');
has(SECTION1_OPENING.supplement, '颌下、腋下、腹股沟', '淋巴结肿大部位');
has(SECTION1_OPENING.supplement, '脓液是死亡的白细胞和病原体等的混合物', '脓液成分');
eq(SECTION1_OPENING.focus.length, 2, '两条聚焦');
has(SECTION1_OPENING.focus[0], '哪些组成部分', '聚焦1');
has(SECTION1_OPENING.focus[1], '主要功能', '聚焦2');
eq(SECTION1_OPENING.answersInferred.length, 2, '两个推理答案');
has(SECTION1_OPENING.answersInferred[0], '免疫器官', '答案1·免疫器官');
has(SECTION1_OPENING.answersInferred[1], '慢性病灶', '答案2·慢性病灶');
eq(SECTION1_OPENING.answerInferred, true, '标注 inferred');

/* ───────────────── 3 免疫系统组成 ───────────────── */
sec('3 免疫系统组成');
eq(IMMUNE_SYSTEM_COMPOSITION.branches.length, 3, '三分法');
eq(IMMUNE_SYSTEM_COMPOSITION.branches.map(b => b.name), ['免疫器官', '免疫细胞', '免疫活性物质'], '三支名称');
eq(IMMUNE_SYSTEM_COMPOSITION.branches[0].members.length, 5, '免疫器官 5 个');
eq(IMMUNE_SYSTEM_COMPOSITION.branches[1].members.length, 4, '免疫细胞 4 类');
eq(IMMUNE_SYSTEM_COMPOSITION.branches[2].members.length, 3, '免疫活性物质 3 种');
has(IMMUNE_SYSTEM_COMPOSITION.branches[1].detail, '迁移到胸腺成熟', 'T 细胞胸腺成熟');
has(IMMUNE_SYSTEM_COMPOSITION.branches[1].detail, '在骨髓中成熟', 'B 细胞骨髓成熟');
has(IMMUNE_SYSTEM_COMPOSITION.structureBasis, '结构和物质基础', '结构与物质基础');
has(IMMUNE_SYSTEM_COMPOSITION.figureCaveat, 'OCR', '图注 caveat');
eq(IMMUNE_SYSTEM_COMPOSITION.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 4 免疫器官 ───────────────── */
sec('4 免疫器官');
eq(IMMUNE_ORGANS.organs.length, 5, '五个器官');
eq(IMMUNE_ORGANS.organs.map(o => o.name), ['骨髓', '胸腺', '脾', '淋巴结', '扁桃体'], '器官名');
has(IMMUNE_ORGANS.def, '淋巴组织', '由淋巴组织构成');
has(IMMUNE_ORGANS.division, '大本营和训练基地', '中枢比喻');
has(IMMUNE_ORGANS.division, '战场', '外周比喻');
const organ = (n) => IMMUNE_ORGANS.organs.find(o => o.name === n);
has(organ('骨髓').role, 'B 细胞分化、发育、成熟的场所', '骨髓功能');
has(organ('骨髓').feature, '各种免疫细胞的发生地', '骨髓发生地');
has(organ('胸腺').role, 'T 细胞分化、发育、成熟的场所', '胸腺功能');
has(organ('胸腺').feature, '青春期时达到高峰', '胸腺青春期高峰');
has(organ('胸腺').feature, '以后逐渐退化', '胸腺退化');
has(organ('脾').location, '胃的左侧', '脾位置');
has(organ('脾').role, '制造新的血细胞', '脾造血');
has(organ('淋巴结').role, '阻止和消灭侵入体内的微生物', '淋巴结功能');
has(organ('淋巴结').location, '颈部、腋窝部和腹股沟部', '淋巴结集中处');
has(organ('扁桃体').role, '防御功能', '扁桃体功能');
has(organ('扁桃体').location, '咽腭部', '扁桃体位置');
has(organ('扁桃体').location, '左右各一', '扁桃体左右各一');
eq(organ('骨髓').level, '中枢免疫器官（大本营）', '骨髓层级');
eq(organ('胸腺').level, '中枢免疫器官（训练基地）', '胸腺层级');
ok(IMMUNE_ORGANS.organs.filter(o => o.level.startsWith('中枢')).length === 2, '中枢 2 个');
ok(IMMUNE_ORGANS.organs.filter(o => o.level.startsWith('外周')).length === 3, '外周 3 个');
eq(IMMUNE_ORGANS.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 5 免疫细胞 ───────────────── */
sec('5 免疫细胞');
has(IMMUNE_CELLS.origin, '骨髓的造血干细胞', '来源');
has(IMMUNE_CELLS.origin, '各种类型的白细胞', '白细胞');
eq(IMMUNE_CELLS.cells.length, 4, '四类细胞');
eq(IMMUNE_CELLS.cells.map(c => c.name), ['B 淋巴细胞', 'T 淋巴细胞', '树突状细胞', '巨噬细胞'], '细胞名');
const cell = (n) => IMMUNE_CELLS.cells.find(c => c.name === n);
eq(cell('B 淋巴细胞').matureIn, '骨髓', 'B 细胞成熟地');
eq(cell('T 淋巴细胞').matureIn, '胸腺', 'T 细胞成熟地');
has(cell('树突状细胞').function, '强大的吞噬、呈递抗原功能', '树突状功能');
has(cell('树突状细胞').matureIn, '成熟时具有分支', '树突状分支');
has(cell('巨噬细胞').function, '吞噬消化、抗原处理和呈递', '巨噬功能');
has(IMMUNE_CELLS.apc, '统称为抗原呈递细胞', 'APC 定义');
has(IMMUNE_CELLS.apc, '暴露在细胞表面', 'APC 机制');
has(IMMUNE_CELLS.lymphocytes.tSubtypes, '辅助性 T 细胞和细胞毒性 T 细胞', 'T 细胞分两型');
ok(IMMUNE_CELLS.cells.filter(c => c.category === '淋巴细胞').length === 2, '淋巴细胞 2 类');
ok(IMMUNE_CELLS.cells.filter(c => c.category === '抗原呈递细胞').length === 2, 'APC 2 类');
eq(IMMUNE_CELLS.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 6 抗原与抗体 ───────────────── */
sec('6 抗原与抗体');
has(ANTIGEN_ANTIBODY.antigen.def, '能引发免疫反应的物质称为抗原', '抗原定义');
has(ANTIGEN_ANTIBODY.antigen.nature, '大多数抗原是蛋白质', '抗原本质');
has(ANTIGEN_ANTIBODY.antigen.nature, '既可以游离', '抗原可游离');
has(ANTIGEN_ANTIBODY.antigen.feature, '刺激机体产生免疫反应', '抗原特征');
has(ANTIGEN_ANTIBODY.antibody.def, '专门应对抗原的蛋白质', '抗体定义');
has(ANTIGEN_ANTIBODY.antibody.specificity, '一种抗体只能与一种抗原结合', '抗体特异性');
has(ANTIGEN_ANTIBODY.antibody.transport, '血液循环和淋巴循环', '抗体运输');
has(ANTIGEN_ANTIBODY.antibody.transport, '身体的各个部位', '抗体到全身');
has(ANTIGEN_ANTIBODY.relation, '通缉令上的脸', '比喻·通缉令');
has(ANTIGEN_ANTIBODY.key, '自身的衰老细胞', 'key·自身抗原');
has(ANTIGEN_ANTIBODY.key, '「非己」才是判据', 'key·非己判据');
eq(ANTIGEN_ANTIBODY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 7 免疫活性物质 ───────────────── */
sec('7 免疫活性物质');
has(IMMUNE_ACTIVE_SUBSTANCES.def, '由免疫细胞或其他细胞产生', '定义含其他细胞');
eq(IMMUNE_ACTIVE_SUBSTANCES.members.length, 3, '三种');
eq(IMMUNE_ACTIVE_SUBSTANCES.members.map(x => x.name), ['抗体', '细胞因子', '溶菌酶'], '名称');
eq(IMMUNE_ACTIVE_SUBSTANCES.members[0].source, '浆细胞', '抗体来源');
has(IMMUNE_ACTIVE_SUBSTANCES.members[2].function, '溶解细菌的细胞壁', '溶菌酶机制');
has(IMMUNE_ACTIVE_SUBSTANCES.cytokines, '白细胞介素', '细胞因子·白细胞介素');
has(IMMUNE_ACTIVE_SUBSTANCES.cytokines, '干扰素', '细胞因子·干扰素');
has(IMMUNE_ACTIVE_SUBSTANCES.cytokines, '肿瘤坏死因子', '细胞因子·TNF');
has(IMMUNE_ACTIVE_SUBSTANCES.note, '唾液腺能造溶菌酶', 'note·唾液腺');
has(IMMUNE_ACTIVE_SUBSTANCES.key, '只有抗体是「特异性」的', 'key·仅抗体特异');
eq(IMMUNE_ACTIVE_SUBSTANCES.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 8 三道防线 ───────────────── */
sec('8 三道防线');
eq(THREE_LINES.lines.length, 3, '三道');
eq(THREE_LINES.lines.map(l => l.n), [1, 2, 3], '序号');
eq(THREE_LINES.lines[0].components, ['皮肤', '黏膜'], '第一道组成');
eq(THREE_LINES.lines[1].components.length, 2, '第二道 2 类');
has(THREE_LINES.lines[1].components[0], '溶菌酶', '第二道溶菌酶');
has(THREE_LINES.lines[1].components[1], '巨噬细胞和树突状细胞', '第二道吞噬细胞');
eq(THREE_LINES.lines[2].components, ['体液免疫', '细胞免疫'], '第三道两条腿');
eq(THREE_LINES.lines[0].type, '非特异性免疫', '第一道类型');
eq(THREE_LINES.lines[1].type, '非特异性免疫', '第二道类型');
eq(THREE_LINES.lines[2].type, '特异性免疫', '第三道类型');
has(THREE_LINES.lines[0].feature, '人人生来就有', '第一道先天');
has(THREE_LINES.lines[1].feature, '长期进化过程中遗传下来', '第二道遗传');
has(THREE_LINES.lines[2].feature, '个体发育过程中与病原体接触后获得', '第三道后天获得');
has(THREE_LINES.lines[2].specificity, '主要针对特定的抗原起作用', '第三道特异性');
has(THREE_LINES.lines[0].specificity, '不针对某一类特定的病原体', '第一道广谱');
has(THREE_LINES.unity, '统一的整体', '三道统一');
has(THREE_LINES.key, '认得这个病原体吗', 'key·判据');
eq(THREE_LINES.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 9 三大功能 ───────────────── */
sec('9 三大功能');
eq(IMMUNE_FUNCTIONS.functions.length, 3, '三大功能');
eq(IMMUNE_FUNCTIONS.functions.map(f => f.name), ['免疫防御', '免疫自稳', '免疫监视'], '功能名');
const fn = (n) => IMMUNE_FUNCTIONS.functions.find(f => f.name === n);
has(fn('免疫防御').def, '排除外来抗原性异物', '防御定义');
has(fn('免疫防御').note, '最基本的功能', '防御最基本');
has(fn('免疫防御').abnormal, '免疫反应过强、过弱或缺失', '防御异常三种');
has(fn('免疫自稳').def, '清除衰老或损伤的细胞', '自稳定义');
has(fn('免疫自稳').def, '维持内环境稳态', '自稳态');
has(fn('免疫自稳').abnormal, '自身免疫病', '自稳异常');
has(fn('免疫监视').def, '识别和清除突变的细胞', '监视定义');
has(fn('免疫监视').def, '防止肿瘤发生', '监视目的');
has(fn('免疫监视').abnormal, '持续的病毒感染', '监视异常');
eq(fn('免疫防御').en, 'immune defense', '防御英文');
eq(fn('免疫自稳').en, 'immune homeostasis', '自稳英文');
eq(fn('免疫监视').en, 'immune surveillance', '监视英文');
has(IMMUNE_FUNCTIONS.key, '防御对外', 'key·防御对外');
has(IMMUNE_FUNCTIONS.key, '自稳对内', 'key·自稳对内');
has(IMMUNE_FUNCTIONS.key, '监视对内', 'key·监视对内');
eq(IMMUNE_FUNCTIONS.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 10 第1节练习 ───────────────── */
sec('10 第1节练习');
eq(EXERCISE_1.judge.length, 2, '判断 2 题');
eq(EXERCISE_1.judge[0].answer, true, '判断1 对');
has(EXERCISE_1.judge[0].text, '细胞因子可以由免疫细胞合成并分泌', '判断1 题干');
eq(EXERCISE_1.judge[1].answer, false, '判断2 错');
has(EXERCISE_1.judge[1].why, '吞噬细胞（巨噬细胞、树突状细胞）属于第二道防线', '判断2 解析');
eq(EXERCISE_1.choice.length, 2, '选择 2 题');
eq(EXERCISE_1.choice[0].answer, '抗原', '选择1 抗原');
eq(EXERCISE_1.choice[1].answer, '免疫监视', '选择2 免疫监视');
eq(EXERCISE_1.choice[0].answerInferred, true, '选择1 标注 inferred');
eq(EXERCISE_1.choice[1].answerInferred, true, '选择2 标注 inferred');
eq(EXERCISE_1.extension.length, 2, '拓展 2 题');
has(EXERCISE_1.extension[0].answerInferred, '腹股沟淋巴结', '拓展1 腹股沟');
has(EXERCISE_1.extension[1].answerInferred, '变成「病灶」', '拓展2 病灶');
has(EXERCISE_1.note, '选项在 OCR 中全部丢失', 'note 说明');

/* ───────────────── 11 脑淋巴管 ───────────────── */
sec('11 脑淋巴管');
has(BRAIN_LYMPHATIC.background, '最高级的调节中枢', '背景');
has(BRAIN_LYMPHATIC.discovery2015, '小鼠脑组织', '2015 小鼠');
has(BRAIN_LYMPHATIC.discovery2015, '确定了淋巴管确实存在于脑中', '2015 结论');
has(BRAIN_LYMPHATIC.discovery2017, '人脑淋巴管磁共振成像图', '2017 人脑');
has(BRAIN_LYMPHATIC.whyHidden, '藏得很好', '为何难发现');
has(BRAIN_LYMPHATIC.significance, '免疫系统的复杂性', '意义1');
has(BRAIN_LYMPHATIC.significance, '神经—体液—免疫调节网络', '意义2·网络');
has(BRAIN_LYMPHATIC.lesson, '永无止境', '启示');
has(BRAIN_LYMPHATIC.key, '免疫豁免区', 'key·免疫豁免区');
eq(BRAIN_LYMPHATIC.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 12 第2节问题探讨 ───────────────── */
sec('12 第2节问题探讨');
has(SECTION2_OPENING.section, '特异性免疫', '节名');
has(SECTION2_OPENING.case, '一周左右', '一周自愈');
eq(SECTION2_OPENING.questions.length, 2, '两问');
has(SECTION2_OPENING.supplement, '黏膜清扫出来', '黏膜清扫');
has(SECTION2_OPENING.supplement, '流感病毒进入体液', '病毒入体液');
eq(SECTION2_OPENING.focus.length, 3, '三条聚焦');
has(SECTION2_OPENING.focus[2], '系统的视角、信息的视角', '聚焦3·两个视角');
eq(SECTION2_OPENING.answersInferred.length, 2, '两个推理答案');
has(SECTION2_OPENING.answersInferred[0], '自限性疾病', '答案1·自限性');
has(SECTION2_OPENING.answersInferred[1], '重症信号', '答案2·重症信号');
eq(SECTION2_OPENING.answerInferred, true, '标注 inferred');

/* ───────────────── 13 识别自己与非己 ───────────────── */
sec('13 识别自己与非己');
has(SELF_NONSELF.selfMarker, '分子标签', '分子标签');
has(SELF_NONSELF.selfMarker, '身份标志', '身份标志');
has(SELF_NONSELF.nonselfMarker, '各自的身份标签', '病原体标签');
has(SELF_NONSELF.receptor, '细胞表面的受体', '受体');
has(SELF_NONSELF.twoModes, '「作战部队」主要是众多的淋巴细胞', '作战部队');
has(SELF_NONSELF.twoModes, '人为地将它们的「作战方式」分为体液免疫和细胞免疫两种', '人为二分');
has(SELF_NONSELF.key, '标签—受体', 'key·标签受体');
eq(SELF_NONSELF.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 14 体液免疫 ───────────────── */
sec('14 体液免疫');
has(HUMORAL_IMMUNITY.def, '主要靠抗体「作战」的方式称为体液免疫', '定义');
eq(HUMORAL_IMMUNITY.steps.length, 9, '九步');
eq(HUMORAL_IMMUNITY.steps.map(s => s.n), [1, 2, 3, 4, 5, 6, 7, 8, 9], '步序');
has(HUMORAL_IMMUNITY.steps[0].what, '第一个信号', '第1步·第一信号');
has(HUMORAL_IMMUNITY.steps[1].what, '树突状细胞、B 细胞等抗原呈递细胞摄取', '第2步·APC 摄取');
has(HUMORAL_IMMUNITY.steps[2].what, '传递给辅助性 T 细胞', '第3步·递给 Th');
has(HUMORAL_IMMUNITY.steps[3].what, '第二个信号', '第4步·第二信号');
has(HUMORAL_IMMUNITY.steps[4].what, '分泌细胞因子', '第5步·分泌细胞因子');
has(HUMORAL_IMMUNITY.steps[5].what, '促进 B 细胞的分裂、分化', '第6步·促分裂');
has(HUMORAL_IMMUNITY.steps[6].what, '大部分分化为浆细胞', '第7步·大部分浆细胞');
has(HUMORAL_IMMUNITY.steps[6].what, '小部分分化为记忆 B 细胞', '第7步·小部分记忆');
has(HUMORAL_IMMUNITY.steps[7].what, '产生和分泌大量抗体', '第8步·分泌抗体');
has(HUMORAL_IMMUNITY.steps[8].what, '抑制病原体的增殖或对人体细胞的黏附', '第9步·抑制');
has(HUMORAL_IMMUNITY.activation, '两个信号的刺激', '两信号');
has(HUMORAL_IMMUNITY.activation, '还需要细胞因子的作用', '需细胞因子');
has(HUMORAL_IMMUNITY.signal1, '病原体和 B 细胞接触', '信号1 来源');
has(HUMORAL_IMMUNITY.signal2, '辅助性 T 细胞', '信号2 来源');
has(HUMORAL_IMMUNITY.antibodyFate, '形成沉淀', '抗体结局·沉淀');
has(HUMORAL_IMMUNITY.antibodyFate, '被其他免疫细胞吞噬消化', '抗体结局·吞噬');
has(HUMORAL_IMMUNITY.memory, '存活几年甚至几十年', '记忆细胞寿命');
has(HUMORAL_IMMUNITY.memory, '迅速增殖分化', '记忆细胞二次应答');
has(HUMORAL_IMMUNITY.bacteria, '细菌等病原体', '细菌也引发体液免疫');
has(HUMORAL_IMMUNITY.figureCaveat, 'OCR', '图注 caveat');
has(HUMORAL_IMMUNITY.key, '2 个信号', 'key·两个信号');
has(HUMORAL_IMMUNITY.key, '不是抗原给的，是辅助性 T 细胞给的', 'key·信号2来源');
eq(HUMORAL_IMMUNITY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 15 抗体多样性 ───────────────── */
sec('15 抗体多样性');
has(ANTIBODY_DIVERSITY.oneBCell, '只针对一种特异的病原体', '一B一特异');
has(ANTIBODY_DIVERSITY.oneBCell, '只产生一种特异性的抗体', '一B一抗体');
has(ANTIBODY_DIVERSITY.repertoire, '10⁹', '10⁹');
eq(ANTIBODY_DIVERSITY.repertoireValue, 1e9, 'repertoireValue');
ok(ANTIBODY_DIVERSITY.repertoire.includes('10⁹ 以上'), '种数 10⁹ 以上');
has(ANTIBODY_DIVERSITY.repertoire, '至少可以产生 10⁹ 种独特的抗体', '至少 10⁹ 种');
has(ANTIBODY_DIVERSITY.key, '数量上的极大丰富', 'key·数量丰富');
eq(ANTIBODY_DIVERSITY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 16 细胞免疫 ───────────────── */
sec('16 细胞免疫');
has(CELLULAR_IMMUNITY.def, '直接接触靶细胞', '定义');
eq(CELLULAR_IMMUNITY.steps.length, 5, '五步');
eq(CELLULAR_IMMUNITY.steps.map(s => s.n), [1, 2, 3, 4, 5], '步序');
has(CELLULAR_IMMUNITY.steps[0].what, '靶细胞', '第1步·靶细胞');
has(CELLULAR_IMMUNITY.steps[0].what, '某些分子发生变化', '第1步·分子变化');
has(CELLULAR_IMMUNITY.steps[1].what, '细胞毒性 T 细胞识别', '第2步·识别');
has(CELLULAR_IMMUNITY.steps[2].what, '细胞因子', '第3步·细胞因子');
has(CELLULAR_IMMUNITY.steps[2].what, '记忆 T 细胞', '第3步·记忆T');
has(CELLULAR_IMMUNITY.steps[3].what, '裂解', '第4步·裂解');
has(CELLULAR_IMMUNITY.steps[4].what, '抗体可以与之结合', '第5步·抗体接手');
has(CELLULAR_IMMUNITY.activation, '靶细胞、辅助性 T 细胞等参与', '活化需三方');
has(CELLULAR_IMMUNITY.cytokineRole, '加速', '细胞因子加速');
has(CELLULAR_IMMUNITY.targetFate, '失去了寄生的基础', '靶细胞裂解后果');
has(CELLULAR_IMMUNITY.resolution, '活化的免疫细胞的功能受到抑制', '恢复机制');
has(CELLULAR_IMMUNITY.memory, '几年甚至几十年', '记忆T寿命');
has(CELLULAR_IMMUNITY.memory, '立即分化为细胞毒性 T 细胞', '记忆T再激活');
has(CELLULAR_IMMUNITY.whyNeeded, '结核分枝杆菌', '胞内菌·结核');
has(CELLULAR_IMMUNITY.whyNeeded, '麻风分枝杆菌', '胞内菌·麻风');
has(CELLULAR_IMMUNITY.whyNeeded, '抗体对它们就无能为力了', '抗体无能为力');
has(CELLULAR_IMMUNITY.figureCaveat, 'OCR', '图注 caveat');
has(CELLULAR_IMMUNITY.key, '拆掉敌人的掩体', 'key·拆掩体');
eq(CELLULAR_IMMUNITY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 17 协调配合 ───────────────── */
sec('17 协调配合');
eq(IMMUNE_COORDINATION.questions.length, 3, '三问');
has(IMMUNE_COORDINATION.questions[1], '辅助性 T 细胞在免疫调节过程中起着关键的调控作用', '第2问·关键作用');
has(IMMUNE_COORDINATION.helperT, 'B 细胞和细胞毒性 T 细胞的活化离不开辅助性 T 细胞', 'Th 双通路');
has(IMMUNE_COORDINATION.division, '能消灭细胞外液中的病原体', '体液免疫分工');
has(IMMUNE_COORDINATION.division, '使病原体失去藏身之所', '细胞免疫分工');
has(IMMUNE_COORDINATION.conclusion, '巧妙配合、密切合作', '结论');
has(IMMUNE_COORDINATION.helperTCentrality, '共用枢纽', 'Th 共用枢纽');
has(IMMUNE_COORDINATION.key, '抗体打「路上」的', 'key·路上');
has(IMMUNE_COORDINATION.key, 'T 细胞打「屋里」的', 'key·屋里');
has(IMMUNE_COORDINATION.key, '是接力', 'key·接力');
eq(IMMUNE_COORDINATION.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 18 三系统网络 ───────────────── */
sec('18 三系统网络');
has(NEURO_ENDOCRINE_IMMUNE.def, '神经系统、内分泌系统与免疫系统之间存在着相互调节', '定义');
has(NEURO_ENDOCRINE_IMMUNE.def, '通过信息分子构成一个复杂网络', '信息分子网络');
has(NEURO_ENDOCRINE_IMMUNE.principle, '任何一方都不能取代另外两方', '不可替代');
has(NEURO_ENDOCRINE_IMMUNE.signalMolecules, '神经递质、激素和细胞因子', '三类信号分子');
has(NEURO_ENDOCRINE_IMMUNE.signalMolecules, '都是直接与受体接触', '与受体接触');
has(NEURO_ENDOCRINE_IMMUNE.receptor, '受体一般是蛋白质分子', '受体本质');
has(NEURO_ENDOCRINE_IMMUNE.receptor, '结合具有特异性', '受体特异性');
has(NEURO_ENDOCRINE_IMMUNE.conclusion, '统一协调', '结论');
ok(NEURO_ENDOCRINE_IMMUNE.figureSignals.length === 5, '图中 5 类信号分子');
has(NEURO_ENDOCRINE_IMMUNE.figureSignals.join('|'), '乙酰胆碱', '图·乙酰胆碱');
has(NEURO_ENDOCRINE_IMMUNE.figureSignals.join('|'), '糖皮质激素', '图·糖皮质激素');
has(NEURO_ENDOCRINE_IMMUNE.figureSignals.join('|'), '白细胞介素', '图·白细胞介素');
has(NEURO_ENDOCRINE_IMMUNE.figureCaveat, 'OCR', '图注 caveat');
has(NEURO_ENDOCRINE_IMMUNE.key, '信号分子 + 受体', 'key·语言');
eq(NEURO_ENDOCRINE_IMMUNE.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 19 第2节练习 ───────────────── */
sec('19 第2节练习');
eq(EXERCISE_2.judge.length, 3, '判断 3 题');
eq(EXERCISE_2.judge.map(j => j.answer), [false, false, false], '三题全错');
has(EXERCISE_2.judge[0].why, '辅助性 T 细胞参与体液免疫', '判断1 解析');
has(EXERCISE_2.judge[1].why, '要先分化为浆细胞', '判断2 解析');
has(EXERCISE_2.judge[2].why, '流感病毒极易突变', '判断3 解析');
eq(EXERCISE_2.choice[0].answer, 'C', '选择题 C');
has(EXERCISE_2.choice[0].why, '浆细胞分泌抗体', '选择题解析');
eq(EXERCISE_2.fillFigure.blanks.length, 7, '填图 7 空');
ok(EXERCISE_2.fillFigure.blanks.includes('辅助性 T 细胞'), '填图含 Th');
ok(EXERCISE_2.fillFigure.blanks.includes('记忆 B 细胞'), '填图含记忆B');
ok(EXERCISE_2.fillFigure.blanks.includes('记忆 T 细胞'), '填图含记忆T');
eq(EXERCISE_2.extension.length, 2, '拓展 2 题');
eq(EXERCISE_2.extension[0].answerInferred.length, 2, '拓展1 两小问');
has(EXERCISE_2.extension[0].answerInferred[0], '二次应答', '拓展1·二次应答');
has(EXERCISE_2.extension[1].answerInferred, '人群已有免疫基础', '拓展2·缺环节');
eq(EXERCISE_2.noteInferred, true, 'note 标注 inferred');

/* ───────────────── 20 流感 ───────────────── */
sec('20 流感');
has(INFLUENZA.types, '甲、乙、丙三种类型', '三型');
has(INFLUENZA.types, '内部蛋白质种类', '分型依据');
has(INFLUENZA.surface, '血凝素（HA）', 'HA');
has(INFLUENZA.surface, '神经氨酸酶（NA）', 'NA');
has(INFLUENZA.subtypes, 'H1~H18', 'HA 亚型');
has(INFLUENZA.subtypes, 'N1~N11', 'NA 亚型');
has(INFLUENZA.subtypes, '可以随机组合', '随机组合');
eq(INFLUENZA.examples.human, ['H1N1', 'H3N2'], '人流感');
eq(INFLUENZA.examples.avian, ['H7N9', 'H5N1'], '禽流感');
has(INFLUENZA.mutation, '极易突变', '极易突变');
has(INFLUENZA.mutation, '特别是 HA、NA', 'HA/NA 改变');
has(INFLUENZA.host, '人、猪、禽类', '宿主');
has(INFLUENZA.whyEpidemic, '没有任何记忆', '无免疫记忆');
has(INFLUENZA.vaccine, '不能应对新发的突变', '疫苗局限');
has(INFLUENZA.prevention, '加热到全熟', '预防·全熟');
has(INFLUENZA.prevention, '死因不明的禽类', '预防·死禽');
has(INFLUENZA.key, '疫苗针对的是去年的「脸」', 'key·去年的脸');
eq(INFLUENZA.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 21 癌症免疫疗法 ───────────────── */
sec('21 癌症免疫疗法');
has(CANCER_IMMUNOTHERAPY.background, '手术切除、放射治疗和化学治疗', '三种传统疗法');
has(CANCER_IMMUNOTHERAPY.background, '依靠自身的免疫系统', '新思路');
has(CANCER_IMMUNOTHERAPY.approach1.what, '在体外改造病人自身的 T 细胞', 'CAR-T 思路');
has(CANCER_IMMUNOTHERAPY.approach1.status, '淋巴癌', 'CAR-T 适应症');
has(CANCER_IMMUNOTHERAPY.approach2.what, 'PD-1（程序性死亡受体 1）', 'PD-1');
has(CANCER_IMMUNOTHERAPY.approach2.what, 'PD-L1（程序性死亡配体 1）', 'PD-L1');
has(CANCER_IMMUNOTHERAPY.approach2.what, '不触发免疫反应', 'PD-1/PD-L1 结合后果');
has(CANCER_IMMUNOTHERAPY.approach2.what, '过量表达 PD-L1', '肿瘤逃逸机制');
has(CANCER_IMMUNOTHERAPY.approach2.what, '阻断这一信号通路', '阻断策略');
has(CANCER_IMMUNOTHERAPY.approach2.status, '2018 年 11 月', '获批时间');
has(CANCER_IMMUNOTHERAPY.approach2.status, '广谱抗癌药物', '广谱');
eq(CANCER_IMMUNOTHERAPY.limitations.length, 2, '两条局限');
has(CANCER_IMMUNOTHERAPY.limitations[0], '对正常细胞造成损害', '局限1');
has(CANCER_IMMUNOTHERAPY.limitations[1], '过强的免疫反应', '局限2');
has(CANCER_IMMUNOTHERAPY.key, '松刹车', 'key·松刹车');
has(CANCER_IMMUNOTHERAPY.key, '不是踩油门', 'key·不是踩油门');
eq(CANCER_IMMUNOTHERAPY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 22 第3节问题探讨 ───────────────── */
sec('22 第3节问题探讨');
has(SECTION3_OPENING.section, '免疫失调', '节名');
has(SECTION3_OPENING.case, '腹痛、腹泻、呕吐', '过敏症状1');
has(SECTION3_OPENING.case, '鼻炎或哮喘', '过敏症状2');
has(SECTION3_OPENING.statistic, '20% ~ 40%', '20%~40%');
eq(SECTION3_OPENING.questions.length, 2, '两问');
has(SECTION3_OPENING.supplement, '对人体无害的「非己」物质', '无害非己');
eq(SECTION3_OPENING.focus.length, 3, '三条聚焦');
eq(SECTION3_OPENING.answersInferred.length, 2, '两个推理答案');
has(SECTION3_OPENING.answersInferred[1], '本质上仍属于第三道防线的特异性免疫', '答案2·仍属特异');
eq(SECTION3_OPENING.answerInferred, true, '标注 inferred');

/* ───────────────── 23 过敏反应 ───────────────── */
sec('23 过敏反应');
has(ALLERGY.def, '已免疫的机体', '定义·已免疫');
has(ALLERGY.def, '再次接触相同的抗原', '定义·再次接触');
has(ALLERGY.def, '引发组织损伤或功能紊乱', '定义·损伤');
has(ALLERGY.allergen.def, '引起过敏反应的抗原物质叫作过敏原', '过敏原定义');
ok(ALLERGY.allergen.examples.length >= 10, `过敏原举例 ≥10（实际 ${ALLERGY.allergen.examples.length}）`);
ok(ALLERGY.allergen.examples.includes('花粉'), '举例含花粉');
ok(ALLERGY.allergen.examples.includes('宠物的皮屑'), '举例含皮屑');
eq(ALLERGY.mechanism.length, 6, '机理六步');
has(ALLERGY.mechanism[0].what, 'B 细胞会活化产生抗体', '第1步·产抗体');
has(ALLERGY.mechanism[1].what, '吸附在皮肤、呼吸道或消化道黏膜', '第2步·吸附');
has(ALLERGY.mechanism[1].what, '肥大细胞', '第2步·肥大细胞');
has(ALLERGY.mechanism[2].what, '再次进入机体', '第3步·再次进入');
has(ALLERGY.mechanism[3].what, '组胺', '第4步·组胺');
has(ALLERGY.mechanism[4].what, '毛细血管扩张', '第5步·扩张');
has(ALLERGY.mechanism[4].what, '平滑肌收缩', '第5步·平滑肌');
has(ALLERGY.mechanism[4].what, '腺体分泌增多', '第5步·腺体');
has(ALLERGY.mechanism[5].what, '皮肤红肿、发疹、流涕、打喷嚏、哮喘、呼吸困难', '第6步·症状');
eq(ALLERGY.features.length, 2, '两大特点');
has(ALLERGY.features[0], '数分钟内', '特点·数分钟');
has(ALLERGY.features[0], '24 h 后', '特点·24h');
has(ALLERGY.features[1], '遗传倾向和个体差异', '特点·遗传倾向');
has(ALLERGY.prevention, '找出过敏原并且尽量避免再次接触', '预防措施');
has(ALLERGY.key, '第一次接触不发作', 'key·致敏');
has(ALLERGY.key, '把自己弄伤了', 'key·自伤');
eq(ALLERGY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 24 自身免疫病 ───────────────── */
sec('24 自身免疫病');
has(AUTOIMMUNE_DISEASE.def, '分辨「自己」和「非己」成分的能力', '识别能力');
has(AUTOIMMUNE_DISEASE.def, '造成损伤并出现了症状', '定义·有症状');
eq(AUTOIMMUNE_DISEASE.examples.length, 3, '三个实例');
eq(AUTOIMMUNE_DISEASE.examples.map(e => e.name), ['风湿性心脏病', '类风湿关节炎', '系统性红斑狼疮'], '实例名');
has(AUTOIMMUNE_DISEASE.examples[0].mechanism, '与心脏瓣膜上一种物质的结构十分相似', '风湿性·结构相似');
has(AUTOIMMUNE_DISEASE.examples[0].mechanism, '在消灭病菌的同时，心脏也受到损伤', '风湿性·双伤');
eq(AUTOIMMUNE_DISEASE.examples[0].type, '分子模拟（交叉反应）', '风湿性类型');
has(AUTOIMMUNE_DISEASE.examples[2].mechanism, '累及多个器官', '红斑狼疮·多器官');
has(AUTOIMMUNE_DISEASE.examples[2].mechanism, '大多见于年轻女性', '红斑狼疮·年轻女性');
has(AUTOIMMUNE_DISEASE.examples[2].mechanism, '0.75‰', '红斑狼疮·0.75‰');
eq(AUTOIMMUNE_DISEASE.examples[2].incidence, 0.00075, 'incidence 数值');
near(AUTOIMMUNE_DISEASE.examples[2].incidence * 1000, 0.75, 1e-9, '0.00075 换算为千分之 0.75');
has(AUTOIMMUNE_DISEASE.examples[2].mechanism, '遗传、免疫失调、内分泌异常以及环境', '红斑狼疮·多因素');
has(AUTOIMMUNE_DISEASE.common, '缺乏有效的根治手段', '普遍缺根治');
has(AUTOIMMUNE_DISEASE.treatment, '自体造血干细胞移植', '治疗·干细胞');
has(AUTOIMMUNE_DISEASE.treatment, '早发现、早治疗', '治疗·早发现');
has(AUTOIMMUNE_DISEASE.key, '分子模拟', 'key·分子模拟');
has(AUTOIMMUNE_DISEASE.key, '压制免疫', 'key·压制免疫');
eq(AUTOIMMUNE_DISEASE.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 25 免疫缺陷病 ───────────────── */
sec('25 免疫缺陷病');
has(IMMUNODEFICIENCY.def, '免疫功能不足或缺乏', '定义');
eq(IMMUNODEFICIENCY.types.length, 2, '两类');
eq(IMMUNODEFICIENCY.types.map(t => t.name), ['先天性免疫缺陷病', '获得性免疫缺陷病'], '类型名');
has(IMMUNODEFICIENCY.types[0].cause, '由于遗传而生来就有', '先天·遗传');
eq(IMMUNODEFICIENCY.types[0].example, '重症联合免疫缺陷病', '先天·举例');
has(IMMUNODEFICIENCY.types[0].detail, '基因突变或缺陷', '先天·基因');
has(IMMUNODEFICIENCY.types[0].detail, '严重的体液免疫和细胞免疫缺陷', '先天·双缺陷');
has(IMMUNODEFICIENCY.types[0].detail, '任何一种病原体感染，对他们都是致命的', '先天·致命');
has(IMMUNODEFICIENCY.types[1].cause, '由疾病和其他因素引起', '获得性·病因');
eq(IMMUNODEFICIENCY.types[1].example, '艾滋病', '获得性·举例');
has(IMMUNODEFICIENCY.types[1].detail, '大多数免疫缺陷病都属于获得性', '获得性·占多数');
has(IMMUNODEFICIENCY.key, '什么时候坏的', 'key·何时坏');
eq(IMMUNODEFICIENCY.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 26 HIV 与艾滋病 ───────────────── */
sec('26 HIV 与艾滋病');
has(HIV_AIDS.target, '主要侵染辅助性 T 细胞', '侵染对象');
has(HIV_AIDS.latency, '2~10 年', '潜伏期');
has(HIV_AIDS.duringLatency, '抗 HIV 的抗体', '抗 HIV 抗体');
has(HIV_AIDS.duringLatency, '目前 HIV 检测的重要依据', '检测依据');
has(HIV_AIDS.duringLatency, '直到艾滋病病发时，机体仍会继续分泌该抗体', '病发仍分泌');
has(HIV_AIDS.decline, 'T 细胞的数量持续下降', 'T 细胞下降');
has(HIV_AIDS.decline, '淋巴结肿大、发热、体重下降', '临床症状');
has(HIV_AIDS.death, '严重感染或恶性肿瘤', '死因');
eq(HIV_AIDS.stages.length, 3, '三阶段');
eq(HIV_AIDS.stages.map(s => s.stage), ['A 阶段', 'B 阶段', 'C 阶段'], '阶段名');
has(HIV_AIDS.stages[0].label, '没有（或几乎没有）症状', 'A 阶段');
has(HIV_AIDS.stages[2].label, '临床艾滋病症状', 'C 阶段');
has(HIV_AIDS.treatment, '没有找到根治', '无根治');
has(HIV_AIDS.treatment, '多种抗病毒药物组合', '联合用药');
has(HIV_AIDS.policy, '发现就治疗，而且免费', '我国政策');
has(HIV_AIDS.policy, '遵循自愿的原则', '自愿原则');
has(HIV_AIDS.key, '专杀免疫系统的指挥官', 'key·指挥官');
has(HIV_AIDS.key, '两条腿一起瘫', 'key·两条腿');
eq(HIV_AIDS.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 27 艾滋病预防 ───────────────── */
sec('27 艾滋病预防');
has(AIDS_PREVENTION.whyPrevent, '人群对 HIV 普遍易感', '普遍易感');
eq(AIDS_PREVENTION.routes, ['性接触传播', '血液传播', '母婴传播'], '三条途径');
eq(AIDS_PREVENTION.measures.length, 5, '五条措施');
has(AIDS_PREVENTION.measures[0], '使用避孕套', '措施1');
has(AIDS_PREVENTION.measures[1], '不吸毒', '措施2');
has(AIDS_PREVENTION.measures[2], '接受检测', '措施3');
has(AIDS_PREVENTION.measures[3], '不与他人共用牙刷和剃须刀', '措施4');
has(AIDS_PREVENTION.measures[4], '不用未经消毒的器械文眉、穿耳', '措施5');
has(AIDS_PREVENTION.noRisk, '握手、拥抱等，不会使人感染 HIV', '一般接触安全');
has(AIDS_PREVENTION.attitude, '少一份歧视，多一份关爱', '不歧视');
has(AIDS_PREVENTION.stdNote, '50 多种', '性传播疾病 50 多种');
has(AIDS_PREVENTION.key, '体液 / 血液交换', 'key·交换');
eq(AIDS_PREVENTION.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 28 第3节练习 ───────────────── */
sec('28 第3节练习');
eq(EXERCISE_3.judge.length, 3, '判断 3 题');
eq(EXERCISE_3.judge.map(j => j.answer), [true, true, true], '三题全对');
has(EXERCISE_3.judge[0].why, 'F 蛋白（Fel d1）', '判断1·Fel d1');
has(EXERCISE_3.judge[1].why, '唾液被涂到皮毛上', '判断2·舔毛');
has(EXERCISE_3.judge[2].why, '避免接触过敏原', '判断3·避免接触');
eq(EXERCISE_3.choice[0].answer, 'A', '选择题 A');
has(EXERCISE_3.choice[0].why, '自身成分被当成抗原', '选择题解析');
eq(EXERCISE_3.extension.length, 1, '拓展 1 题');
eq(EXERCISE_3.extension[0].questions.length, 4, '拓展四小问');
eq(EXERCISE_3.extension[0].answerInferred.length, 4, '拓展四答');
has(EXERCISE_3.extension[0].answerInferred[1], '这就是「风暴」', '答案2·风暴');
has(EXERCISE_3.extension[0].answerInferred[3], '传染病防治法', '答案4·法规');
eq(EXERCISE_3.noteInferred, true, 'note 标注 inferred');

/* ───────────────── 29 HIV 科学技术社会 ───────────────── */
sec('29 HIV 科学技术社会');
has(HIV_SCIENCE.def, '艾滋病（AIDS）', 'AIDS');
has(HIV_SCIENCE.mechanism, '免疫系统瘫痪、功能瓦解', '机制');
eq(HIV_SCIENCE.structure.type, '逆转录病毒', '逆转录病毒');
eq(HIV_SCIENCE.structure.parts.length, 5, '结构五部分');
eq(HIV_SCIENCE.structure.parts.map(p => p.name), ['外壳', '病毒包膜', '核酸', '逆转录酶', '表面蛋白'], '结构名');
has(HIV_SCIENCE.structure.parts[1].desc, '来源于病毒最后所在的宿主细胞', '包膜来源');
has(HIV_SCIENCE.structure.parts[2].desc, '两条相同的 RNA 链', '两条 RNA');
has(HIV_SCIENCE.structure.parts[3].desc, '将 RNA 转化成 DNA', '逆转录');
has(HIV_SCIENCE.structure.parts[4].desc, '和宿主细胞的受体结合', '表面蛋白');
has(HIV_SCIENCE.origin, '两类猿猴的病毒重组产生', '猿猴起源');
has(HIV_SCIENCE.origin, '丛林肉', '丛林肉');
has(HIV_SCIENCE.epidemic.global2016, '3 670 万', '3670 万');
has(HIV_SCIENCE.epidemic.global2016, '100 万', '100 万死亡');
has(HIV_SCIENCE.epidemic.global2016, '180 万', '180 万新感染');
eq(HIV_SCIENCE.epidemic.infected, 3.67e7, 'infected 数值');
eq(HIV_SCIENCE.epidemic.deaths, 1e6, 'deaths 数值');
eq(HIV_SCIENCE.epidemic.newInfections, 1.8e6, 'newInfections 数值');
has(HIV_SCIENCE.epidemic.leadingCause, '15 ~ 49 岁', '15~49 岁');
has(HIV_SCIENCE.control.china2017, '十三五', '十三五');
has(HIV_SCIENCE.control.sdg2015, '2030 年', '2030 目标');
has(HIV_SCIENCE.control.vaccine2018, '柳叶刀', '柳叶刀');
has(HIV_SCIENCE.key, '逆转录酶', 'key·逆转录酶');
eq(HIV_SCIENCE.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 30 第4节问题探讨 ───────────────── */
sec('30 第4节问题探讨');
has(SECTION4_OPENING.section, '免疫学的应用', '节名');
has(SECTION4_OPENING.case, '流感疫苗', '流感疫苗');
has(SECTION4_OPENING.case, '麻疹疫苗', '麻疹疫苗');
has(SECTION4_OPENING.question, '为什么注射的流感疫苗没起到预防作用', '问题');
eq(SECTION4_OPENING.focus.length, 2, '两条聚焦');
has(SECTION4_OPENING.background, '免疫学正是在人类与传染病斗争的过程中发展起来的', '背景');
has(SECTION4_OPENING.answerInferred, 'HA、NA 不断改变', '答案·HA/NA');
has(SECTION4_OPENING.answerInferred, '麻疹病毒抗原稳定', '答案·麻疹稳定');
eq(SECTION4_OPENING.answerInferredFlag, true, '标注 inferred');

/* ───────────────── 31 疫苗 ───────────────── */
sec('31 疫苗');
has(VACCINE.history, '世界上最早用免疫的方法预防传染病的国家', '我国最早');
has(VACCINE.history, '巴斯德', '巴斯德');
has(VACCINE.def, '用灭活的或减毒的病原体制成的生物制品', '疫苗定义');
has(VACCINE.mechanism, '产生相应的抗体', '机制·抗体');
has(VACCINE.mechanism, '对特定传染病具有抵抗力', '机制·抵抗力');
has(VACCINE.smallpox, '根除了这种传染病', '天花根除');
eq(VACCINE.examples.length, 3, '三个举例');
ok(VACCINE.examples.includes('卡介苗'), '含卡介苗');
ok(VACCINE.examples.includes('脊髓灰质炎疫苗'), '含脊灰');
has(VACCINE.hpv, '2006 年', 'HPV 2006');
has(VACCINE.hpv, '世界上第一个预防癌症的疫苗', '第一个防癌疫苗');
has(VACCINE.dnaVaccine, '2018 年 5 月', 'DNA 疫苗 2018');
has(VACCINE.dnaVaccine, '新兽药证书', '新兽药证书');
has(VACCINE.dnaVaccine, '禽流感', '禽流感');
has(VACCINE.memoryBasis, '免疫系统还具有记忆性', '免疫记忆');
has(VACCINE.uniqueness, '唯一有效的预防措施', '唯一有效措施');
has(VACCINE.policy, '预防为主', '预防为主');
has(VACCINE.policy, '计划免疫政策', '计划免疫');
has(VACCINE.key, '提前给免疫系统看通缉令', 'key·通缉令');
has(VACCINE.key, '抗原稳定', 'key·抗原稳定');
eq(VACCINE.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 32 接种疫苗遇到的问题 ───────────────── */
sec('32 接种疫苗遇到的问题');
eq(VACCINE_QUESTIONS.questions.length, 3, '三问');
has(VACCINE_QUESTIONS.questions[1], '轻微发热', '第2问·轻微发热');
has(VACCINE_QUESTIONS.extra, '疫苗必须包含一个完整的病原体吗', '补充问题');
eq(VACCINE_QUESTIONS.answersInferred.length, 4, '四答');
has(VACCINE_QUESTIONS.answersInferred[1], '免疫反应正在启动的表现', '答2·正在启动');
has(VACCINE_QUESTIONS.answersInferred[2], '多联疫苗', '答3·多联');
has(VACCINE_QUESTIONS.answersInferred[3], '抗原决定簇', '答4·决定簇');
eq(VACCINE_QUESTIONS.answerInferred, true, '标注 inferred');

/* ───────────────── 33 器官移植 ───────────────── */
sec('33 器官移植');
has(ORGAN_TRANSPLANT.def, '用正常的器官置换丧失功能的器官', '定义');
has(ORGAN_TRANSPLANT.def, '重建其生理功能', '重建功能');
eq(ORGAN_TRANSPLANT.history.length, 2, '两段史料');
has(ORGAN_TRANSPLANT.history[0], '1901 年', '1901');
has(ORGAN_TRANSPLANT.history[0], '同种异体之间从来还没有成功过', '1901 结论');
has(ORGAN_TRANSPLANT.history[1], '1952 年', '1952');
has(ORGAN_TRANSPLANT.history[1], '只存活了 22 天', '22 天');
has(ORGAN_TRANSPLANT.whyFail, '当作「非己」成分进行攻击', '失败原因');
has(ORGAN_TRANSPLANT.hla.name, '人类白细胞抗原', 'HLA 全称');
has(ORGAN_TRANSPLANT.hla.name, '简称 HLA', 'HLA 简称');
has(ORGAN_TRANSPLANT.hla.role, '标明细胞身份的标签物质', 'HLA 作用');
has(ORGAN_TRANSPLANT.hla.criterion, '供者与受者的 HLA 是否一致或相近', '成败判据');
has(ORGAN_TRANSPLANT.hla.rarity, '除了同卵双胞胎', '同卵双胞胎');
has(ORGAN_TRANSPLANT.hla.rarity, '几乎是不可能的', '几乎不可能');
has(ORGAN_TRANSPLANT.hla.threshold, '一半以上相同', '一半以上');
has(ORGAN_TRANSPLANT.immunosuppressantSideEffect, '容易患感染性疾病', '抑制剂副作用');
has(ORGAN_TRANSPLANT.shortage, '供体器官短缺', '供体短缺');
has(ORGAN_TRANSPLANT.shortageData.who2013, '12 万例', '12 万例');
has(ORGAN_TRANSPLANT.shortageData.who2013, '不到 10%', '不到 10%');
has(ORGAN_TRANSPLANT.shortageData.china2015, '突破 1 万例', '突破 1 万例');
has(ORGAN_TRANSPLANT.shortageData.china2015, '世界第 2 位', '世界第 2');
has(ORGAN_TRANSPLANT.shortageData.china2015, '4 000 多人', '肝移植新增 4000');
has(ORGAN_TRANSPLANT.shortageData.china2015, '1 万多人', '肾移植新增 1 万');
has(ORGAN_TRANSPLANT.stemCell, '千分之一', '迷你心脏千分之一');
has(ORGAN_TRANSPLANT.stemCell, '结肠组织', '结肠组织');
has(ORGAN_TRANSPLANT.allocation, '2013 年', '分配系统 2013');
has(ORGAN_TRANSPLANT.allocation, '中国人体器官分配与共享计算机系统', '系统名称');
has(ORGAN_TRANSPLANT.allocation, '最大程度地排除人为干预', '排除人为干预');
has(ORGAN_TRANSPLANT.key, '免疫排斥、供体短缺、抑制剂副作用', 'key·三难题');
eq(ORGAN_TRANSPLANT.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 34 临床三应用 ───────────────── */
sec('34 临床三应用');
has(CLINICAL_APPLICATIONS.def, '免疫预防', '免疫预防');
has(CLINICAL_APPLICATIONS.def, '免疫诊断', '免疫诊断');
has(CLINICAL_APPLICATIONS.def, '免疫治疗', '免疫治疗');
has(CLINICAL_APPLICATIONS.diagnosis, '抗原和抗体反应的高度特异性', '诊断原理');
has(CLINICAL_APPLICATIONS.diagnosis, '肿瘤标志物', '肿瘤标志物');
has(CLINICAL_APPLICATIONS.treatment.status, '与传统的手术、化学疗法、放射疗法并列', '并列三疗法');
has(CLINICAL_APPLICATIONS.treatment.enhance, '免疫功能低下者', '增强疗法');
has(CLINICAL_APPLICATIONS.treatment.suppress, '免疫抑制剂', '抑制疗法');
has(CLINICAL_APPLICATIONS.treatment.suppress, '类风湿关节炎、系统性红斑狼疮', '抑制剂适应症');
has(CLINICAL_APPLICATIONS.key, '提前建防线', 'key·预防');
has(CLINICAL_APPLICATIONS.key, '用特异性当探针', 'key·诊断');
eq(CLINICAL_APPLICATIONS.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 35 第4节练习 ───────────────── */
sec('35 第4节练习');
eq(EXERCISE_4.judge.length, 3, '判断 3 题');
eq(EXERCISE_4.judge.map(j => j.answer), [false, false, true], '对错形态');
has(EXERCISE_4.judge[0].why, '减毒活疫苗', '判断1·减毒活');
has(EXERCISE_4.judge[1].why, '被免疫系统识别', '判断2·被识别');
eq(EXERCISE_4.choice.length, 2, '选择 2 题');
has(EXERCISE_4.choice[0].stem, '放置 10 ~ 14 天', '选择1·10~14 天');
has(EXERCISE_4.choice[0].answer, '减毒', '选择1 答案');
has(EXERCISE_4.choice[1].stem, '1885 年', '选择2·1885');
has(EXERCISE_4.choice[1].stem, '9 岁', '选择2·9 岁');
has(EXERCISE_4.choice[1].answer, '连续注射', '选择2 答案');
eq(EXERCISE_4.extension.length, 1, '拓展 1 题');
has(EXERCISE_4.extension[0].stem, '器官保险', '拓展·器官保险');
has(EXERCISE_4.extension[0].answerInferred, 'opt-out', '拓展答案·opt-out');
eq(EXERCISE_4.noteInferred, true, 'note 标注 inferred');

/* ───────────────── 36 疫苗制品工 ───────────────── */
sec('36 疫苗制品工');
has(VACCINE_WORKER.def, '《中华人民共和国职业分类大典》', '职业分类大典');
has(VACCINE_WORKER.def, '细菌性疫苗、病毒性疫苗、类毒素', '三类产品');
eq(VACCINE_WORKER.tasks.length, 5, '五项工作');
has(VACCINE_WORKER.tasks[0], '制备疫苗培养基', '任务1');
has(VACCINE_WORKER.tasks[2], '发酵罐、生物反应器、摇床', '任务3');
has(VACCINE_WORKER.tasks[4], '分装、包装', '任务5');
has(VACCINE_WORKER.chickenEgg, '1937 年', '鸡胚 1937');
has(VACCINE_WORKER.chickenEgg, '流感疫苗', '鸡胚·流感疫苗');
has(VACCINE_WORKER.requirement, '社会责任感', '社会责任感');
has(VACCINE_WORKER.key, '工业链', 'key·工业链');
eq(VACCINE_WORKER.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 37 本章小结 ───────────────── */
sec('37 本章小结');
eq(IMMUNE_SKELETON.summaryPoints.length, 7, '小结 7 条');
has(IMMUNE_SKELETON.summaryPoints[0], '免疫防御、免疫自稳和免疫监视', '小结1·三大功能');
has(IMMUNE_SKELETON.summaryPoints[1], '结构与物质基础', '小结2·物质基础');
has(IMMUNE_SKELETON.summaryPoints[2], '非特异性免疫和特异性免疫', '小结3·两类免疫');
has(IMMUNE_SKELETON.summaryPoints[2], '抗体与抗原', '小结3·分子基础');
has(IMMUNE_SKELETON.summaryPoints[3], '相互配合', '小结4·配合');
has(IMMUNE_SKELETON.summaryPoints[4], '过敏反应、自身免疫病、免疫缺陷病', '小结5·三种失调');
has(IMMUNE_SKELETON.summaryPoints[5], '构成完整的调节网络', '小结6·网络');
has(IMMUNE_SKELETON.summaryPoints[6], '器官移植', '小结7·器官移植');
eq(IMMUNE_SKELETON.goals.length, 4, '发展目标 4 条');
has(IMMUNE_SKELETON.goals[0], '系统与相互作用及信息的视角', '目标1');
has(IMMUNE_SKELETON.goals[1], '流感疫苗', '目标2·流感疫苗');
has(IMMUNE_SKELETON.goals[2], '不歧视艾滋病病人', '目标3·不歧视');
has(IMMUNE_SKELETON.goals[3], '认同器官捐献', '目标4·器官捐献');

/* ───────────────── 38 三层骨架 ───────────────── */
sec('38 三层骨架');
ok(IMMUNE_SKELETON.threeLevels.structure, '有 structure 层');
ok(IMMUNE_SKELETON.threeLevels.mechanism, '有 mechanism 层');
ok(IMMUNE_SKELETON.threeLevels.failure, '有 failure 层');
eq(IMMUNE_SKELETON.threeLevels.structure.unit, '器官、细胞、分子', '结构层单位');
eq(IMMUNE_SKELETON.threeLevels.mechanism.unit, '防线与通路', '机制层单位');
eq(IMMUNE_SKELETON.threeLevels.failure.unit, '失调类型', '失调层单位');
has(IMMUNE_SKELETON.threeLevels.structure.answer, '三分法', '结构层答案');
has(IMMUNE_SKELETON.threeLevels.mechanism.answer, '三道防线', '机制层答案');
has(IMMUNE_SKELETON.threeLevels.mechanism.answer, '辅助性 T 细胞串联', '机制层·Th 串联');
has(IMMUNE_SKELETON.threeLevels.failure.answer, '过敏反应', '失调层·过敏');
has(IMMUNE_SKELETON.unitShift, '腺体与激素浓度', '观察单位切换·旧');
has(IMMUNE_SKELETON.unitShift, '细胞与分子标签', '观察单位切换·新');
eq(IMMUNE_SKELETON.unitShiftInferred, true, 'unitShift 标注 inferred');
has(IMMUNE_SKELETON.key, '识别「自己 / 非己」', 'key·主线');
has(IMMUNE_SKELETON.key, '谁认谁、认错没有', 'key·判据');
eq(IMMUNE_SKELETON.keyInferred, true, 'key 标注 inferred');

/* ───────────────── 39 跨章链接 ───────────────── */
sec('39 跨章链接');
ok(Object.keys(IMMUNE_SKELETON.links).length >= 7, '跨章链接 ≥7 条');
has(IMMUNE_SKELETON.links.ch1, '神经—体液—免疫调节网络', 'ch1 链接');
has(IMMUNE_SKELETON.links.ch2, '乙酰胆碱', 'ch2 链接·乙酰胆碱');
has(IMMUNE_SKELETON.links.ch3, '糖皮质激素', 'ch3 链接·糖皮质激素');
has(IMMUNE_SKELETON.links.ch5, '植物没有免疫系统', 'ch5 链接');
has(IMMUNE_SKELETON.links.ch1ofB1, '蛋白质', '必修1第1章·蛋白质');
has(IMMUNE_SKELETON.links.ch4ofB1, '胞吐', '必修1第4章·胞吐');
has(IMMUNE_SKELETON.links.ch2ofB2, '基因重排', '必修2第2章·基因重排');
has(IMMUNE_SKELETON.linksNote, '非教材原文', 'linksNote 说明');
eq(IMMUNE_SKELETON.linksNoteInferred, true, 'linksNote 标注 inferred');

/* ───────────────── 40 复习选择题 ───────────────── */
sec('40 复习选择题');
eq(REVIEW_4.choice.length, 3, '选择 3 道');
eq(REVIEW_4.choice.map(c => c.answer), ['C', 'B', 'C'], '三答案');
has(REVIEW_4.choice[0].stem, '共同点不包括', '第1题题干');
has(REVIEW_4.choice[0].why, 'T 细胞（含辅助性和细胞毒性）在胸腺成熟', '第1题解析');
ok(REVIEW_4.choice[0].options.C.includes('并在骨髓里成熟'), '第1题 C 选项');
has(REVIEW_4.choice[1].stem, '抗蛇毒毒素血清', '第2题题干');
has(REVIEW_4.choice[1].why, '蛇毒是抗原，不是抗体', '第2题解析');
has(REVIEW_4.choice[2].stem, '环孢素 A', '第3题题干');
has(REVIEW_4.choice[2].why, '抑制辅助性 T 细胞', '第3题解析');
has(REVIEW_4.choiceNote, '选项完整保留', 'choiceNote');
has(REVIEW_4.choiceNote, '第4题在 OCR 中缺失', 'choiceNote·缺题');

/* ───────────────── 41 复习非选择题 ───────────────── */
sec('41 复习非选择题');
eq(REVIEW_4.nonChoice.length, 4, '非选择 4 道');
has(REVIEW_4.nonChoice[0].stem, '1700 年', '第1题·1700');
has(REVIEW_4.nonChoice[0].stem, '马丁·李斯特', '第1题·李斯特');
has(REVIEW_4.nonChoice[0].answerInferred, '减毒活疫苗', '第1题答案·减毒');
has(REVIEW_4.nonChoice[1].stem, 'RhD 蛋白', '第2题·RhD');
has(REVIEW_4.nonChoice[1].stem, 'Rh 阳性（Rh⁺）', '第2题·Rh 阳性');
has(REVIEW_4.nonChoice[1].stem, 'RhD 抗体可以透过胎盘', '第2题·透过胎盘');
eq(REVIEW_4.nonChoice[1].questions.length, 3, '第2题三小问');
eq(REVIEW_4.nonChoice[1].answerInferred.length, 3, '第2题三答');
has(REVIEW_4.nonChoice[1].answerInferred[1], '记忆细胞', '第2题答2·记忆细胞');
has(REVIEW_4.nonChoice[1].answerInferred[2], '72 小时', '第2题答3·72 小时');
has(REVIEW_4.nonChoice[1].answerInferred[2], '抗 RhD 免疫球蛋白', '第2题答3·免疫球蛋白');
has(REVIEW_4.nonChoice[1].caveat, 'OCR', '第2题 caveat');
has(REVIEW_4.nonChoice[2].stem, '人乳头瘤病毒（HPV）', '第3题·HPV');
eq(REVIEW_4.nonChoice[2].questions.length, 3, '第3题三小问');
has(REVIEW_4.nonChoice[2].answerInferred[0], '抗原；浆细胞', '第3题答1·填空');
has(REVIEW_4.nonChoice[2].answerInferred[1], '免疫逃逸', '第3题答2·逃逸');
has(REVIEW_4.nonChoice[2].answerInferred[2], '病毒样颗粒', '第3题答3·VLP');
has(REVIEW_4.nonChoice[3].stem, '四免一关怀', '第4题·四免一关怀');
has(REVIEW_4.nonChoice[3].answerInferred, '以治疗为预防', '第4题答案');
eq(REVIEW_4.noteInferred, true, 'note 标注 inferred');

/* ───────────────── 42 易错点结构 ───────────────── */
sec('42 易错点结构');
ok(TRAPS.length >= 180, `易错点不少于 180 条（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => typeof t.q === 'string' && t.q.length > 0), '每条都有 q');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每条 answer 是布尔');
ok(TRAPS.every(t => typeof t.why === 'string' && t.why.length > 0), '每条都有 why');
ok(TRAPS.every(t => t.q !== t.why), 'q 与 why 不同');
const qs = TRAPS.map(t => t.q);
const dup = qs.filter((q, i) => qs.indexOf(q) !== i);
eq(dup.length, 0, `易错点 q 不重复${dup.length ? '；重复：' + dup.slice(0, 3).join(' | ') : ''}`);
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 0 && fCount > 0, `对错两类都有（对${tCount} 错${fCount}）`);
ok(Math.min(tCount, fCount) / TRAPS.length > 0.2, '对错比例不过度失衡');

/* ───────────────── 43 immuneLineOf ───────────────── */
sec('43 immuneLineOf');
eq(immuneLineOf('皮肤阻挡病原体').防线, '第一道防线', '皮肤→第一道');
eq(immuneLineOf('呼吸道黏膜上的纤毛清扫病原体').防线, '第一道防线', '黏膜→第一道');
eq(immuneLineOf('唾液中的溶菌酶溶解细菌').防线, '第二道防线', '溶菌酶→第二道');
eq(immuneLineOf('巨噬细胞吞噬病原体').防线, '第二道防线', '巨噬→第二道');
eq(immuneLineOf('树突状细胞吞噬处理病原体').防线, '第二道防线', '树突状→第二道');
eq(immuneLineOf('浆细胞分泌抗体结合病原体').防线, '第三道防线', '抗体→第三道');
eq(immuneLineOf('接种疫苗后产生记忆细胞').防线, '第三道防线', '疫苗→第三道');
eq(immuneLineOf('细胞毒性 T 细胞裂解靶细胞').防线, '第三道防线', 'CTL→第三道');
eq(immuneLineOf('皮肤').类型, '非特异性免疫', '第一道类型');
eq(immuneLineOf('溶菌酶').类型, '非特异性免疫', '第二道类型');
eq(immuneLineOf('抗体').类型, '特异性免疫', '第三道类型');
has(immuneLineOf('皮肤').特点, '人人生来就有', '第一道特点');
has(immuneLineOf('抗体').特点, '个体发育过程中与病原体接触后获得', '第三道特点');
ok(immuneLineOf('今天天气不错').防线 === null, '未匹配防线为 null');
ok(typeof immuneLineOf('今天天气不错').说明 === 'string', '未匹配有说明');
eq(immuneLineOf(''), null, '空串');
eq(immuneLineOf(null), null, 'null');
eq(immuneLineOf(undefined), null, 'undefined');
eq(immuneLineOf(), null, '无参');
eq(immuneLineOf('   '), null, '空白串');

/* ───────────────── 44 immuneCellOf ───────────────── */
sec('44 immuneCellOf');
eq(immuneCellOf('B细胞').成熟场所, '骨髓', 'B 细胞骨髓');
eq(immuneCellOf('B 淋巴细胞').成熟场所, '骨髓', 'B 淋巴细胞骨髓');
eq(immuneCellOf('T细胞').成熟场所, '胸腺', 'T 细胞胸腺');
eq(immuneCellOf('T 淋巴细胞').成熟场所, '胸腺', 'T 淋巴细胞胸腺');
eq(immuneCellOf('辅助性T细胞').细胞, '辅助性 T 细胞', 'Th');
eq(immuneCellOf('细胞毒性T细胞').细胞, '细胞毒性 T 细胞', 'CTL');
eq(immuneCellOf('浆细胞').细胞, '浆细胞', '浆细胞');
has(immuneCellOf('浆细胞').能否分裂, '不能', '浆细胞不分裂');
has(immuneCellOf('浆细胞').功能, '产生和分泌大量抗体', '浆细胞功能');
eq(immuneCellOf('记忆B细胞').细胞, '记忆 B 细胞', '记忆B');
eq(immuneCellOf('记忆T细胞').细胞, '记忆 T 细胞', '记忆T');
has(immuneCellOf('记忆B细胞').能否分裂, '能', '记忆B能分裂');
eq(immuneCellOf('树突状细胞').细胞, '树突状细胞', '树突状');
has(immuneCellOf('树突状细胞').功能, '呈递抗原', '树突状功能');
eq(immuneCellOf('巨噬细胞').细胞, '巨噬细胞', '巨噬');
has(immuneCellOf('巨噬细胞').功能, '吞噬消化', '巨噬功能');
ok(immuneCellOf('红细胞').成熟场所 === null, '未匹配成熟场所为 null');
ok(typeof immuneCellOf('红细胞').说明 === 'string', '未匹配有说明');
eq(immuneCellOf(''), null, '空串');
eq(immuneCellOf(null), null, 'null');
eq(immuneCellOf(), null, '无参');
has(immuneCellOf('B细胞').功能, '抗原呈递细胞', 'B 细胞也是 APC');

/* ───────────────── 45 humoralStepOf ───────────────── */
sec('45 humoralStepOf');
eq(HUMORAL_STEPS.length, 9, 'HUMORAL_STEPS 9 条');
eq(humoralStepOf(1).内容, HUMORAL_STEPS[0], '第1步一致');
eq(humoralStepOf(9).内容, HUMORAL_STEPS[8], '第9步一致');
eq(humoralStepOf(1).总步数, 9, '总步数 9');
has(humoralStepOf(1).内容, '第一个信号', '第1步含第一信号');
has(humoralStepOf(4).内容, '第二个信号', '第4步含第二信号');
has(humoralStepOf(7).内容, '浆细胞', '第7步含浆细胞');
ok(humoralStepOf(0).内容 === null, '0 越界');
ok(humoralStepOf(10).内容 === null, '10 越界');
has(humoralStepOf(10).说明, '9 步', '越界说明含步数');
eq(humoralStepOf(''), null, '空串');
eq(humoralStepOf(null), null, 'null');
eq(humoralStepOf(), null, '无参');
eq(humoralStepOf('abc'), null, '非数字');
eq(humoralStepOf('3').步数, 3, '字符串数字可用');

/* ───────────────── 46 cellularStepOf ───────────────── */
sec('46 cellularStepOf');
eq(CELLULAR_STEPS.length, 5, 'CELLULAR_STEPS 5 条');
eq(cellularStepOf(1).内容, CELLULAR_STEPS[0], '第1步一致');
eq(cellularStepOf(5).内容, CELLULAR_STEPS[4], '第5步一致');
eq(cellularStepOf(1).总步数, 5, '总步数 5');
has(cellularStepOf(1).内容, '靶细胞', '第1步含靶细胞');
has(cellularStepOf(3).内容, '细胞因子', '第3步含细胞因子');
has(cellularStepOf(4).内容, '裂解', '第4步含裂解');
ok(cellularStepOf(0).内容 === null, '0 越界');
ok(cellularStepOf(6).内容 === null, '6 越界');
has(cellularStepOf(6).说明, '5 步', '越界说明含步数');
eq(cellularStepOf(''), null, '空串');
eq(cellularStepOf(null), null, 'null');
eq(cellularStepOf(), null, '无参');
eq(cellularStepOf('abc'), null, '非数字');

/* ───────────────── 47 immuneFunctionOf ───────────────── */
sec('47 immuneFunctionOf');
eq(immuneFunctionOf('花粉过敏').功能, '免疫防御', '过敏→防御');
eq(immuneFunctionOf('花粉过敏').异常类型, '过强', '过敏→过强');
eq(immuneFunctionOf('支气管哮喘').功能, '免疫防御', '哮喘→防御');
eq(immuneFunctionOf('艾滋病').功能, '免疫防御', '艾滋病→防御');
eq(immuneFunctionOf('艾滋病').异常类型, '过弱或缺失', '艾滋病→过弱');
eq(immuneFunctionOf('重症联合免疫缺陷').功能, '免疫防御', '重症联合→防御');
eq(immuneFunctionOf('类风湿关节炎').功能, '免疫自稳', '类风湿→自稳');
eq(immuneFunctionOf('系统性红斑狼疮').功能, '免疫自稳', '红斑狼疮→自稳');
eq(immuneFunctionOf('风湿性心脏病').功能, '免疫自稳', '风湿性→自稳');
eq(immuneFunctionOf('自身免疫性肝炎').功能, '免疫自稳', '自免肝→自稳');
eq(immuneFunctionOf('肿瘤').功能, '免疫监视', '肿瘤→监视');
eq(immuneFunctionOf('持续病毒感染').功能, '免疫监视', '持续感染→监视');
eq(immuneFunctionOf('移植排斥').功能, '免疫防御', '排斥→防御');
has(immuneFunctionOf('移植排斥').异常类型, '正常反应', '排斥标注为正常反应');
ok(immuneFunctionOf('感冒').功能 === null, '未匹配功能为 null');
ok(typeof immuneFunctionOf('感冒').说明 === 'string', '未匹配有说明');
eq(immuneFunctionOf(''), null, '空串');
eq(immuneFunctionOf(null), null, 'null');
eq(immuneFunctionOf(), null, '无参');

/* ───────────────── 48 allergyStepOf ───────────────── */
sec('48 allergyStepOf');
eq(allergyStepOf('第一次接触过敏原产生抗体').阶段, '致敏阶段', '致敏');
eq(allergyStepOf('吸附在肥大细胞表面').阶段, '抗体吸附', '吸附');
eq(allergyStepOf('再次接触相同过敏原').阶段, '再次接触', '再次接触');
eq(allergyStepOf('释放组胺').阶段, '释放介质', '释放组胺');
eq(allergyStepOf('毛细血管扩张').阶段, '生理效应', '生理效应');
eq(allergyStepOf('出现皮肤红肿').阶段, '出现症状', '出现症状');
has(allergyStepOf('第一次接触过敏原产生抗体').关键, '不发作', '致敏·不发作');
has(allergyStepOf('吸附在肥大细胞表面').关键, '钉', '吸附·钉在细胞表面');
has(allergyStepOf('再次接触相同过敏原').关键, '必须是「相同的」过敏原', '再次·必须相同');
has(allergyStepOf('毛细血管扩张').内容, '血管壁通透性增强', '效应·通透性');
ok(allergyStepOf('今天天气不错').阶段 === null, '未匹配阶段为 null');
ok(typeof allergyStepOf('今天天气不错').说明 === 'string', '未匹配有说明');
eq(allergyStepOf(''), null, '空串');
eq(allergyStepOf(null), null, 'null');
eq(allergyStepOf(), null, '无参');

/* ───────────────── 49 hivStageOf ───────────────── */
sec('49 hivStageOf');
eq(hivStageOf('A阶段').阶段, 'A 阶段', 'A 阶段');
eq(hivStageOf('B阶段').阶段, 'B 阶段', 'B 阶段');
eq(hivStageOf('C阶段').阶段, 'C 阶段', 'C 阶段');
eq(hivStageOf('A').阶段, 'A 阶段', 'A 单字母');
eq(hivStageOf('潜伏期').阶段, 'A 阶段', '潜伏期归 A');
eq(hivStageOf('临床艾滋病').阶段, 'C 阶段', '临床艾滋病归 C');
eq(hivStageOf('A阶段').病毒量, '低', 'A 病毒量低');
eq(hivStageOf('C阶段').病毒量, '高', 'C 病毒量高');
has(hivStageOf('B阶段').辅助性T细胞, '持续减少', 'B 阶段 T 细胞减少');
has(hivStageOf('C阶段').说明, '严重感染或恶性肿瘤', 'C 阶段死因');
has(hivStageOf('A阶段').说明, '2~10 年', 'A 阶段时长');
ok(hivStageOf('D阶段').症状 === null, '未匹配症状为 null');
ok(typeof hivStageOf('D阶段').说明 === 'string', '未匹配有说明');
eq(hivStageOf(''), null, '空串');
eq(hivStageOf(null), null, 'null');
eq(hivStageOf(), null, '无参');

/* ───────────────── 50 trapOf ───────────────── */
sec('50 trapOf');
ok(trapOf('免疫系统由免疫器官、免疫细胞和免疫活性物质三部分组成').answer === true, '精确命中·对');
ok(trapOf('B 细胞在骨髓中成熟，T 细胞在胸腺中成熟').answer === true, '精确命中·B/T');
ok(trapOf('一种抗体只能与一种抗原结合').answer === true, '精确命中·抗体特异性');
ok(trapOf('过敏反应属于非特异性免疫').answer === false, '精确命中·过敏非特异');
ok(trapOf('免疫功能越强越好').answer === false, '精确命中·越强越好');
ok(trapOf('HIV 主要侵染辅助性 T 细胞').answer === true, '精确命中·HIV 靶');
ok(trapOf('免疫系统由免疫器官、免疫细胞和免疫活性物质三部分组成').q.includes('三部分组成'), '命中返回原对象');
eq(trapOf('这不是任何一条易错点'), null, '未匹配返回 null');
eq(trapOf(''), null, '空串');
eq(trapOf(null), null, 'null');
eq(trapOf(undefined), null, 'undefined');
eq(trapOf(), null, '无参');

/* ───────────────── 51 每条易错点自命中 ───────────────── */
sec('51 每条易错点自命中');
let allSelf = true;
const notSelf = [];
TRAPS.forEach((t) => {
  if (trapOf(t.q) !== t) { allSelf = false; notSelf.push(t.q); }
});
ok(allSelf, `每条易错点都能被自身精确命中${allSelf ? '' : '；未命中：' + notSelf.slice(0, 3).join(' | ')}`);

/* ───────────────── 52 步骤数组与常量一致性 ───────────────── */
sec('52 步骤数组与常量一致性');
eq(HUMORAL_STEPS.length, HUMORAL_IMMUNITY.steps.length, '体液免疫步数一致');
ok(HUMORAL_STEPS.every((s, i) => s === HUMORAL_IMMUNITY.steps[i].what), '体液免疫每步文本一致');
eq(CELLULAR_STEPS.length, CELLULAR_IMMUNITY.steps.length, '细胞免疫步数一致');
ok(CELLULAR_STEPS.every((s, i) => s === CELLULAR_IMMUNITY.steps[i].what), '细胞免疫每步文本一致');
eq(ALLERGY.mechanism.length, 6, '过敏机理 6 步');
ok(ALLERGY.mechanism.every((m, i) => m.n === i + 1), '过敏机理步序连续');
ok(HUMORAL_IMMUNITY.steps.every((s, i) => s.n === i + 1), '体液免疫步序连续');
ok(CELLULAR_IMMUNITY.steps.every((s, i) => s.n === i + 1), '细胞免疫步序连续');
ok(IMMUNE_ORGANS.organs.every(o => o.name && o.role), '每个器官有名称和功能');
ok(IMMUNE_CELLS.cells.every(c => c.name && c.function), '每个细胞有名称和功能');
ok(IMMUNE_FUNCTIONS.functions.every(f => f.name && f.def), '每个功能有名称和定义');
ok(THREE_LINES.lines.every(l => l.components.length > 0), '每道防线有组成');

/* ───────────────── 53 Inferred 标注自检 ───────────────── */
sec('53 Inferred 标注自检');
const inferredFlags = [
  CHAPTER_OPENING.keyInferred,
  SECTION1_OPENING.answerInferred,
  IMMUNE_SYSTEM_COMPOSITION.keyInferred,
  IMMUNE_ORGANS.keyInferred,
  IMMUNE_CELLS.keyInferred,
  ANTIGEN_ANTIBODY.keyInferred,
  IMMUNE_ACTIVE_SUBSTANCES.keyInferred,
  THREE_LINES.keyInferred,
  IMMUNE_FUNCTIONS.keyInferred,
  EXERCISE_1.choice[0].answerInferred,
  EXERCISE_1.choice[1].answerInferred,
  BRAIN_LYMPHATIC.keyInferred,
  SECTION2_OPENING.answerInferred,
  SELF_NONSELF.keyInferred,
  HUMORAL_IMMUNITY.keyInferred,
  ANTIBODY_DIVERSITY.keyInferred,
  CELLULAR_IMMUNITY.keyInferred,
  IMMUNE_COORDINATION.keyInferred,
  NEURO_ENDOCRINE_IMMUNE.keyInferred,
  EXERCISE_2.noteInferred,
  INFLUENZA.keyInferred,
  CANCER_IMMUNOTHERAPY.keyInferred,
  SECTION3_OPENING.answerInferred,
  ALLERGY.keyInferred,
  AUTOIMMUNE_DISEASE.keyInferred,
  IMMUNODEFICIENCY.keyInferred,
  HIV_AIDS.keyInferred,
  AIDS_PREVENTION.keyInferred,
  EXERCISE_3.noteInferred,
  HIV_SCIENCE.keyInferred,
  SECTION4_OPENING.answerInferredFlag,
  VACCINE.keyInferred,
  VACCINE_QUESTIONS.answerInferred,
  ORGAN_TRANSPLANT.keyInferred,
  CLINICAL_APPLICATIONS.keyInferred,
  EXERCISE_4.noteInferred,
  VACCINE_WORKER.keyInferred,
  IMMUNE_SKELETON.unitShiftInferred,
  IMMUNE_SKELETON.linksNoteInferred,
  IMMUNE_SKELETON.keyInferred,
  REVIEW_4.noteInferred,
];
eq(inferredFlags.length, 41, 'Inferred 标记共 41 项');
eq(inferredFlags.every(f => f === true), true, '所有推理项均已标注 inferred');

/* ───────────────── 54 空值与降级 ───────────────── */
sec('54 空值与降级');
eq(immuneLineOf(), null, 'immuneLineOf 无参');
eq(immuneLineOf(''), null, 'immuneLineOf 空串');
eq(immuneLineOf(null), null, 'immuneLineOf null');
eq(immuneLineOf('  '), null, 'immuneLineOf 空白');
eq(immuneCellOf(), null, 'immuneCellOf 无参');
eq(immuneCellOf(''), null, 'immuneCellOf 空串');
eq(immuneCellOf(null), null, 'immuneCellOf null');
eq(humoralStepOf(), null, 'humoralStepOf 无参');
eq(humoralStepOf(''), null, 'humoralStepOf 空串');
eq(humoralStepOf(null), null, 'humoralStepOf null');
eq(humoralStepOf('abc'), null, 'humoralStepOf 非数字');
eq(cellularStepOf(), null, 'cellularStepOf 无参');
eq(cellularStepOf(''), null, 'cellularStepOf 空串');
eq(cellularStepOf(null), null, 'cellularStepOf null');
eq(cellularStepOf('abc'), null, 'cellularStepOf 非数字');
eq(immuneFunctionOf(), null, 'immuneFunctionOf 无参');
eq(immuneFunctionOf(''), null, 'immuneFunctionOf 空串');
eq(immuneFunctionOf(null), null, 'immuneFunctionOf null');
eq(allergyStepOf(), null, 'allergyStepOf 无参');
eq(allergyStepOf(''), null, 'allergyStepOf 空串');
eq(allergyStepOf(null), null, 'allergyStepOf null');
eq(hivStageOf(), null, 'hivStageOf 无参');
eq(hivStageOf(''), null, 'hivStageOf 空串');
eq(hivStageOf(null), null, 'hivStageOf null');
eq(trapOf(), null, 'trapOf 无参');
eq(trapOf(''), null, 'trapOf 空串');
eq(trapOf(null), null, 'trapOf null');

/* ───────────────── 55 数据一致性交叉校验 ───────────────── */
sec('55 数据一致性交叉校验');
ok(IMMUNE_SYSTEM_COMPOSITION.branches[0].members.length === IMMUNE_ORGANS.organs.length, '组成里的器官数与 IMMUNE_ORGANS 一致');
ok(IMMUNE_SYSTEM_COMPOSITION.branches[1].members.every(m => IMMUNE_CELLS.cells.some(c => c.name.replace(/\s/g, '').includes(m.replace(/\s/g, '')) || m.replace(/\s/g, '').includes(c.name.replace(/\s/g, '')))), '组成里的细胞名都能在 IMMUNE_CELLS 找到');
ok(IMMUNE_SYSTEM_COMPOSITION.branches[2].members.every(m => IMMUNE_ACTIVE_SUBSTANCES.members.some(x => x.name === m)), '组成里的活性物质都能在 IMMUNE_ACTIVE_SUBSTANCES 找到');
ok(THREE_LINES.lines[2].type === '特异性免疫', '第三道是特异性免疫');
ok(IMMUNE_FUNCTIONS.functions.length === 3, '三大功能 3 条');
ok(IMMUNE_FUNCTIONS.def.includes('免疫防御'), '功能定义含免疫防御');
ok(IMMUNE_SKELETON.summaryPoints[0].includes('免疫防御、免疫自稳和免疫监视'), '小结1 与三大功能呼应');
ok(IMMUNE_SKELETON.threeLevels.mechanism.answer.includes('三道防线'), '骨架机制层与三道防线呼应');
ok(REVIEW_4.choice[0].answer === 'C' && REVIEW_4.choice[0].why.includes('胸腺'), '复习第1题答案与解析自洽');
ok(REVIEW_4.choice[1].answer === 'B' && REVIEW_4.choice[1].why.includes('抗原'), '复习第2题答案与解析自洽');
ok(REVIEW_4.choice[2].answer === 'C' && REVIEW_4.choice[2].why.includes('辅助性 T 细胞'), '复习第3题答案与解析自洽');
ok(AIDS_PREVENTION.routes.length === 3, '传播途径 3 条');
ok(AIDS_PREVENTION.measures.length === 5, '预防措施 5 条');
ok(HIV_SCIENCE.structure.parts.length === 5, 'HIV 结构 5 部分');
ok(HIV_AIDS.stages.length === 3, 'HIV 三阶段');
ok(VACCINE_WORKER.tasks.length === 5, '疫苗制品工 5 项任务');
ok(IMMUNE_SKELETON.goals.length === 4, '发展目标 4 条');
ok(REVIEW_4.choice.length === 3 && REVIEW_4.nonChoice.length === 4, '复习 3 选择 + 4 非选择');
ok(AUTOIMMUNE_DISEASE.examples.length === 3, '自身免疫病 3 个实例');
ok(IMMUNODEFICIENCY.types.length === 2, '免疫缺陷病 2 类');
ok(ALLERGY.features.length === 2, '过敏反应 2 个特点');
ok(INFLUENZA.examples.human.length === 2 && INFLUENZA.examples.avian.length === 2, '流感亚型举例 2+2');
ok(NEURO_ENDOCRINE_IMMUNE.figureSignals.length === 5, '网络图 5 类信号分子');

/* ───────────────── 汇总 ───────────────── */
console.log('\n' + '='.repeat(50));
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败`);
  console.log('失败清单：');
  fails.forEach((f, i) => console.log(`${i + 1}. ${f}`));
  process.exitCode = 1;
}
