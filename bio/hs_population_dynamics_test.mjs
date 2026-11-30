/* 高中生物学 选择性必修2 第1章 种群及其动态 —— 语义层测试 */

import {
  CHAPTER_OPENING, SECTION1_OPENING, POPULATION_DEF, POPULATION_DENSITY,
  QUADRAT_METHOD, MARK_RECAPTURE, RATE_FEATURES, AGE_TYPES, AGE_SEX_STRUCTURE,
  FEATURE_RELATION, TECH_PROGRESS, EXERCISE_1,
  SECTION2_OPENING, MODEL_STEPS, MODEL_METHOD, J_CURVE, S_CURVE, K_VALUE,
  POPULATION_FLUCTUATION, YEAST_EXPERIMENT, EXERCISE_2, MA_SHIJUN,
  SECTION3_OPENING, ABIOTIC_FACTORS, BIOTIC_FACTORS, DENSITY_DEPENDENT,
  POPULATION_APPLICATION, CIRCULAR_CAUSALITY, PLANT_PROTECTOR,
  POPULATION_SKELETON, REVIEW_1, TRAPS,
  featureRoleOf, growthStageOf, samplingMethodOf, factorTypeOf,
  curvePositionOf, populationRelationOf, ageStructureOf, trapOf,
} from './hs_population_dynamics.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, label) { if (cond) { pass++; return true; } fail++; fails.push(label); return false; }
function eq(a, b, label) {
  const same = JSON.stringify(a) === JSON.stringify(b);
  if (same) { pass++; return true; }
  fail++; fails.push(`${label}  期望 ${JSON.stringify(b)} 实际 ${JSON.stringify(a)}`); return false;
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

/* ── 1 章首页 ── */
sec('1 章首页');
has(CHAPTER_OPENING.title, '种群及其动态', '章标题');
has(CHAPTER_OPENING.motto, '任何物种都不可能以单一个体生存和繁衍', '章首语');
has(CHAPTER_OPENING.def, '同种生物所有个体形成的集合', '种群定义');
has(CHAPTER_OPENING.case, '东北豹', '案例物种');
eq(CHAPTER_OPENING.endangeredCount, 10, '野生东北豹一度不足 10 只');
has(CHAPTER_OPENING.case, '一级保护动物', '保护级别');
eq(CHAPTER_OPENING.threeQuestions.length, 3, '章首页三问');
has(CHAPTER_OPENING.centralQuestion, '种群的数量特征及其变化规律', '中心问题');
has(CHAPTER_OPENING.poem.join(''), '整体大于部分之和', '章首诗收口');
ok(CHAPTER_OPENING.keyInferred === true, '章首页 key 标注为推理');
has(CHAPTER_OPENING.key, '静态描述', 'key 含静态描述');
has(CHAPTER_OPENING.key, '动态规律', 'key 含动态规律');
has(CHAPTER_OPENING.key, '外部原因', 'key 含外部原因');
has(CHAPTER_OPENING.key, '单位面积或单位体积', 'key 强调密度单位');

/* ── 2 种群定义 ── */
sec('2 种群定义');
eq(POPULATION_DEF.threeElements.length, 3, '种群三要素');
has(POPULATION_DEF.threeElements[1], '同种生物', '要素2 同种生物');
has(POPULATION_DEF.levelShift, '出生率', '层次跃迁含出生率');
has(POPULATION_DEF.levelShift, '年龄结构', '层次跃迁含年龄结构');
has(POPULATION_DEF.example, '全部蒲公英', '正例蒲公英');
has(POPULATION_DEF.example, '所有植物不是种群', '反例所有植物');
has(POPULATION_DEF.key, '缺一条就不是', 'key 判定口径');
ok(POPULATION_DEF.keyInferred === true, '种群定义 key 标注为推理');

/* ── 3 种群密度概念 ── */
sec('3 种群密度概念');
has(POPULATION_DENSITY.def, '单位面积或单位体积中的个体数', '密度定义');
eq(POPULATION_DENSITY.english, 'population density', '英文名');
has(POPULATION_DENSITY.status, '最基本的数量特征', '最基本特征');
eq(POPULATION_DENSITY.applications.length, 4, '四项应用');
has(POPULATION_DENSITY.applications.join(''), '农林害虫的监测和预报', '应用含害虫监测');
has(POPULATION_DENSITY.directCount.condition, '分布范围较小', '逐个计数条件');
has(POPULATION_DENSITY.directCount.example, '珙桐', '逐个计数举例');
has(POPULATION_DENSITY.key, '一块草地上所有蒲公英的数量', 'key 点出易错例');
has(POPULATION_DENSITY.key, '总数', 'key 区分总数与密度');
ok(POPULATION_DENSITY.keyInferred === true, '密度 key 标注为推理');

/* ── 4 样方法 ── */
sec('4 样方法');
has(QUADRAT_METHOD.def, '随机选取若干个样方', '样方法定义');
eq(QUADRAT_METHOD.applicable.length, 4, '样方法四类适用对象');
has(QUADRAT_METHOD.applicableRule, '活动能力弱', '适用判据');
has(QUADRAT_METHOD.notApplicable, '活动能力强', '不适用说明');
eq(QUADRAT_METHOD.samplingMethods.length, 2, '两种取样法');
eq(QUADRAT_METHOD.samplingMethods[0].name, '五点取样法', '第一种五点取样');
eq(QUADRAT_METHOD.samplingMethods[1].name, '等距取样法', '第二种等距取样');
has(QUADRAT_METHOD.sizeRule, '1 m² 的正方形为宜', '样方面积');
has(QUADRAT_METHOD.keyRule, '随机取样', '关键规则');
has(QUADRAT_METHOD.keyRule, '不能掺入主观因素', '不得主观');
has(QUADRAT_METHOD.monocotVsDicot.monocot, '丛生或蔓生', '单子叶丛生');
has(QUADRAT_METHOD.monocotVsDicot.monocot, '平行脉', '单子叶平行脉');
has(QUADRAT_METHOD.monocotVsDicot.dicot, '网状脉', '双子叶网状脉');
has(QUADRAT_METHOD.monocotVsDicot.conclusion, '双子叶', '结论选双子叶');
eq(QUADRAT_METHOD.steps.length, 5, '样方法五步');
has(QUADRAT_METHOD.steps[4], '平均值', '第五步求平均');
eq(QUADRAT_METHOD.questions.length, 3, '问题探讨三问');
has(QUADRAT_METHOD.safety, '爱护植被', '安全规范');
has(QUADRAT_METHOD.figureCaveat, 'OCR', '图注缺失标注');
has(QUADRAT_METHOD.key, '随机', 'key 强调随机');
ok(QUADRAT_METHOD.keyInferred === true, '样方法 key 标注为推理');

/* ── 5 标记重捕法 ── */
sec('5 标记重捕法');
has(MARK_RECAPTURE.def, '做上标记后再放回原来的环境', '标记重捕定义');
has(MARK_RECAPTURE.applicableRule, '活动能力强', '适用判据');
eq(MARK_RECAPTURE.formula, 'N = M × n ÷ m', '估算公式');
eq(Object.keys(MARK_RECAPTURE.formulaMeaning).length, 4, '公式四符号');
eq(MARK_RECAPTURE.example.M, 39, '示例 M=39');
eq(MARK_RECAPTURE.example.n, 34, '示例 n=34');
eq(MARK_RECAPTURE.example.m, 15, '示例 m=15');
eq(MARK_RECAPTURE.example.result, 88.4, '示例结果 88.4');
near(MARK_RECAPTURE.example.M * MARK_RECAPTURE.example.n / MARK_RECAPTURE.example.m, 88.4, 1e-9, '公式自洽 39×34÷15');
eq(MARK_RECAPTURE.example.unit, '只 / hm²', '示例单位');
eq(MARK_RECAPTURE.assumptions.length, 3, '三条前提');
eq(MARK_RECAPTURE.errorAnalysis.length, 5, '五条误差分析');
eq(MARK_RECAPTURE.errorAnalysis.filter(e => e.result === 'N 偏大').length, 4, '四类误差致偏大');
eq(MARK_RECAPTURE.errorAnalysis.filter(e => e.result === 'N 偏小').length, 1, '一类误差致偏小');
has(MARK_RECAPTURE.errorNote, 'm/n', '误差通法看 m/n');
has(MARK_RECAPTURE.key, '比例抽样', 'key 点出数学本质');
ok(MARK_RECAPTURE.keyInferred === true, '标记重捕 key 标注为推理');

/* ── 6 四个率 ── */
sec('6 出生率死亡率迁入率迁出率');
has(RATE_FEATURES.birthRate.def, '单位时间内新产生的个体数目占该种群个体总数的比值', '出生率定义');
eq(RATE_FEATURES.birthRate.valueText, '12‰', '出生率 12‰');
near(RATE_FEATURES.birthRate.value, 0.012, 1e-9, '出生率小数值');
near(16550000 / 1370000000, RATE_FEATURES.birthRate.value, 5e-4, '出生率算得回 12‰');
has(RATE_FEATURES.deathRate.def, '单位时间内死亡的个体数目', '死亡率定义');
eq(RATE_FEATURES.deathRate.valueText, '7‰', '死亡率 7‰');
near(9750000 / 1370000000, RATE_FEATURES.deathRate.value, 5e-4, '死亡率算得回 7‰');
has(RATE_FEATURES.immigrationRate.def, '单位时间内迁入的个体', '迁入率定义');
has(RATE_FEATURES.emigrationRate.def, '单位时间内迁出的个体', '迁出率定义');
has(RATE_FEATURES.immigrationRate.example, '东北豹逐渐回归', '迁入举例');
has(RATE_FEATURES.emigrationRate.example, '几近消失', '迁出举例');
has(RATE_FEATURES.whyMatters, '繁殖能力', '繁殖能力差别');
has(RATE_FEATURES.key, '唯一直接决定', 'key 强调唯一性');
ok(RATE_FEATURES.keyInferred === true, '四个率 key 标注为推理');

/* ── 7 年龄结构三型 ── */
sec('7 年龄结构三型');
eq(AGE_TYPES.length, 3, '三型');
eq(AGE_TYPES.map(t => t.name), ['增长型', '稳定型', '衰退型'], '三型顺序');
eq(AGE_TYPES[0].birthVsDeath, '出生率 > 死亡率', '增长型出生>死亡');
eq(AGE_TYPES[1].birthVsDeath, '出生率 ≈ 死亡率', '稳定型约等');
eq(AGE_TYPES[2].birthVsDeath, '出生率 < 死亡率', '衰退型出生<死亡');
has(AGE_TYPES[0].structure, '幼年个体多', '增长型结构');
has(AGE_TYPES[2].structure, '幼年个体少', '衰退型结构');
has(AGE_TYPES[0].trend, '越来越大', '增长型趋势');
has(AGE_TYPES[2].trend, '越来越小', '衰退型趋势');
has(AGE_SEX_STRUCTURE.age.def, '各年龄期的个体数目的比例', '年龄结构定义');
eq(AGE_SEX_STRUCTURE.age.types.length, 3, '常量内三型');
eq(AGE_SEX_STRUCTURE.age.types, AGE_TYPES, '与 AGE_TYPES 同源');
eq(AGE_SEX_STRUCTURE.age.questions.length, 3, '三问');
eq(AGE_SEX_STRUCTURE.age.answersInferred.length, 3, '三答');
has(AGE_SEX_STRUCTURE.age.answersInferred[1], '不一定', '第2问答不一定');
has(AGE_SEX_STRUCTURE.age.answersInferred[2], '老龄化', '第3问答老龄化');
ok(AGE_SEX_STRUCTURE.age.answersInferredFlag === true, '年龄结构答案标注推理');
has(AGE_SEX_STRUCTURE.age.figureCaveat, 'OCR', '年龄结构图缺失');
has(AGE_SEX_STRUCTURE.age.questions[2], '27.69%', '题干含 27.69%');

/* ── 8 性别比例与数据 ── */
sec('8 性别比例与数据');
has(AGE_SEX_STRUCTURE.sex.def, '种群中雌雄个体数目的比例', '性别比例定义');
has(AGE_SEX_STRUCTURE.sex.mechanism, '影响出生率', '作用机制');
has(AGE_SEX_STRUCTURE.sex.application, '性引诱剂', '性引诱剂应用');
has(AGE_SEX_STRUCTURE.sex.application, '雄性个体', '诱杀雄性');
eq(AGE_SEX_STRUCTURE.sex.data.length, 3, '三年数据');
eq(AGE_SEX_STRUCTURE.sex.data.map(d => d.year), [1982, 2010, 2020], '年份');
eq(AGE_SEX_STRUCTURE.sex.data.map(d => d.value), [108.5, 117.9, 111.3], '性别比数值');
eq(AGE_SEX_STRUCTURE.sex.normalRange, '102~107', '正常值范围');
has(AGE_SEX_STRUCTURE.sex.normalRangeMeaning, '男婴数目', '正常值含义');
has(AGE_SEX_STRUCTURE.sex.dataCaveat, 'OCR', '数据残缺标注');
has(AGE_SEX_STRUCTURE.key, '年龄结构是「看未来」', 'key 年龄看未来');
has(AGE_SEX_STRUCTURE.key, '性别比例是「看当下', 'key 性别看当下');
ok(AGE_SEX_STRUCTURE.keyInferred === true, '年龄性别 key 标注为推理');

/* ── 9 五特征关系 ── */
sec('9 五个数量特征的关系');
has(FEATURE_RELATION.basic, '最基本的数量特征', '最基本');
eq(FEATURE_RELATION.direct.features.length, 2, '两组直接决定量');
has(FEATURE_RELATION.direct.features.join(''), '出生率和死亡率', '直接含出生死亡');
has(FEATURE_RELATION.direct.features.join(''), '迁入率和迁出率', '直接含迁入迁出');
eq(FEATURE_RELATION.indirect.length, 2, '两组间接量');
eq(FEATURE_RELATION.indirect[0].feature, '年龄结构', '间接1 年龄结构');
eq(FEATURE_RELATION.indirect[1].feature, '性别比例', '间接2 性别比例');
has(FEATURE_RELATION.indirect[0].affects, '出生率和死亡率', '年龄影响两者');
has(FEATURE_RELATION.indirect[1].affects, '出生率', '性别影响出生率');
has(FEATURE_RELATION.summary, '直接决定种群密度', '小结含直接决定');
has(FEATURE_RELATION.diagram, '间接量', '关系图含间接量');
has(FEATURE_RELATION.key, '答错环节就答错因果', 'key 点出因果环节');
ok(FEATURE_RELATION.keyInferred === true, '关系 key 标注为推理');

/* ── 10 调查新技术 ── */
sec('10 生物科技进展·调查新技术');
eq(TECH_PROGRESS.methods.length, 3, '三种新方法');
eq(TECH_PROGRESS.methods[0].name, '红外触发相机', '方法1');
eq(TECH_PROGRESS.methods[1].name, '粪便 DNA 分析', '方法2');
eq(TECH_PROGRESS.methods[2].name, '声音个体识别', '方法3');
eq(TECH_PROGRESS.methods[0].data.tiger, 27, '东北虎 27 只');
eq(TECH_PROGRESS.methods[0].data.leopard, 42, '东北豹 42 只');
eq(TECH_PROGRESS.methods[1].data.total, 66, '大熊猫 66 只');
eq(TECH_PROGRESS.methods[1].data.male, 35, '雄性 35 只');
eq(TECH_PROGRESS.methods[1].data.female, 31, '雌性 31 只');
eq(TECH_PROGRESS.methods[1].data.male + TECH_PROGRESS.methods[1].data.female, TECH_PROGRESS.methods[1].data.total, '雌雄合计等于总数');
has(TECH_PROGRESS.methods[1].example, '微卫星 DNA', '粪便法用微卫星');
has(TECH_PROGRESS.methods[1].example, '王朗', '大熊猫在王朗');
has(TECH_PROGRESS.methods[1].example, '2003—2004', '调查年份');
has(TECH_PROGRESS.methods[2].detail, '非损伤、低干扰', '声音法特点');
has(TECH_PROGRESS.problem, '隐蔽、复杂环境', '问题背景');
has(TECH_PROGRESS.key, '痕迹', 'key 点出痕迹思路');
ok(TECH_PROGRESS.keyInferred === true, '新技术 key 标注为推理');

/* ── 11 第1节练习 ── */
sec('11 第1节练习');
eq(EXERCISE_1.judge.length, 3, '判断题三小题');
eq(EXERCISE_1.judge.map(j => j.answer), [false, true, false], '判断题答案');
has(EXERCISE_1.judge[0].why, '总数', '第1题错因是总数');
has(EXERCISE_1.judge[1].why, '活动范围小', '第2题对因活动范围小');
has(EXERCISE_1.judge[2].why, '不是简单的正比关系', '第3题错因不成正比');
eq(EXERCISE_1.choice.length, 2, '选择题两小题');
eq(EXERCISE_1.choice[0].answer, 'D', '除草剂题答案 D');
has(EXERCISE_1.choice[0].stem, '411.73', '题干对照组 411.73');
has(EXERCISE_1.choice[0].stem, '35.00', '题干实验组 35.00');
eq(EXERCISE_1.choice[0].options.length, 4, '除草剂题四选项');
has(EXERCISE_1.choice[0].why, '平均值', '解析点出平均值可为小数');
eq(EXERCISE_1.choice[1].answer, null, '鲫鱼题答案缺失');
has(EXERCISE_1.choice[1].stem, '106', '鲫鱼题 106');
has(EXERCISE_1.choice[1].stem, '91', '鲫鱼题 91');
has(EXERCISE_1.choice[1].stem, '25', '鲫鱼题 25');
near(106 * 91 / 25, 385.84, 1e-9, '鲫鱼题算得 385.84');
has(EXERCISE_1.choice[1].why, '386', '解析给出约 386');
eq(EXERCISE_1.extension.length, 2, '拓展两题');
has(EXERCISE_1.extension[1].q, '非医学需要的胎儿性别鉴定', '拓展2 胎儿性别鉴定');
has(EXERCISE_1.extension[1].answerInferred, '性别比例', '拓展2 答性别比例');
has(EXERCISE_1.extension[0].figureCaveat, 'OCR', '拓展1 图缺失');
eq(EXERCISE_1.noteInferred, false, 'note 非推理');

/* ── 12 第2节问题探讨 ── */
sec('12 第2节问题探讨');
eq(SECTION2_OPENING.interval, 20, '细菌每 20 min 分裂');
eq(SECTION2_OPENING.intervalUnit, 'min', '间隔单位');
eq(SECTION2_OPENING.questions.length, 3, '三问');
eq(SECTION2_OPENING.answersInferred.length, 3, '三答');
has(SECTION2_OPENING.answersInferred[0], '2ⁿ', '答案含 2ⁿ');
has(SECTION2_OPENING.answersInferred[1], '4320', '72h 折 4320 min');
near(72 * 60 / 20, 216, 1e-9, '代数 216');
has(SECTION2_OPENING.answersInferred[2], '不会', '第3问答不会');
ok(SECTION2_OPENING.answerInferred === true, '第2节问题探讨标注推理');

/* ── 13 建模四步 ── */
sec('13 建模四步');
eq(MODEL_STEPS.length, 4, '四步');
eq(MODEL_STEPS[0].name, '观察研究对象，提出问题', '第1步');
eq(MODEL_STEPS[1].name, '提出合理的假设', '第2步');
has(MODEL_STEPS[2].name, '建立数学模型', '第3步含建模');
eq(MODEL_STEPS[3].name, '通过进一步实验或观察等，对模型进行检验或修正', '第4步');
has(MODEL_STEPS[2].instance, 'Nn = 2ⁿ', '第3步实例');
has(MODEL_STEPS[1].instance, '资源和生存空间没有限制', '第2步假设');
has(MODEL_METHOD.def, '描述一个系统或它的性质的数学形式', '数学模型定义');
eq(MODEL_METHOD.steps, MODEL_STEPS, '常量与数组同源');
has(MODEL_METHOD.twoForms.formula, 'Nn = 2ⁿ', '公式形式');
has(MODEL_METHOD.twoForms.curve, '曲线图', '曲线形式');
has(MODEL_METHOD.twoForms.limitation, '不能像公式那样精确', '曲线局限');
has(MODEL_METHOD.caution, '理想条件', ' cautioned 理想条件');
has(MODEL_METHOD.key, '假设—表达—检验', 'key 点出循环');
ok(MODEL_METHOD.keyInferred === true, '建模 key 标注为推理');

/* ── 14 J 形增长 ── */
sec('14 J 形增长');
has(J_CURVE.def, '「J」形', 'J 形定义');
eq(J_CURVE.model, 'Nt = N0 λᵗ', 'J 形模型');
eq(Object.keys(J_CURVE.params).length, 4, '四参数');
has(J_CURVE.params.λ, '前一年种群数量的倍数', 'λ 是倍数');
has(J_CURVE.assumption, '食物和空间条件充裕', '假设含食物空间');
has(J_CURVE.assumption, '没有天敌和其他竞争物种', '假设含无天敌');
eq(J_CURVE.lambdaRule.length, 3, 'λ 三档');
eq(J_CURVE.lambdaRule[0].trend, '种群数量增长', 'λ>1 增长');
eq(J_CURVE.lambdaRule[1].trend, '种群数量保持稳定', 'λ=1 稳定');
eq(J_CURVE.lambdaRule[2].trend, '种群数量下降', 'λ<1 下降');
has(J_CURVE.lambdaIsNotRate, '增长率 = λ − 1', 'λ 与增长率关系');
has(J_CURVE.lambdaIsNotRate, '不是 150%', 'λ=1.5 不是 150%');
eq(J_CURVE.examples.length, 2, '两例');
eq(J_CURVE.examples[0].start, 24, '野兔起始 24 只');
eq(J_CURVE.examples[0].end, 6e8, '野兔 6 亿只');
eq(J_CURVE.examples[0].control, '黏液瘤病毒', '控制手段');
has(J_CURVE.examples[0].detail, '1859', '野兔 1859 年');
eq(J_CURVE.examples[1].startYear, 1937, '环颈雉 1937');
eq(J_CURVE.examples[1].endYear, 1942, '环颈雉 1942');
eq(J_CURVE.questions.length, 3, '三问');
eq(J_CURVE.answersInferred.length, 3, '三答');
has(J_CURVE.answersInferred[1], '缺少天敌', '第2答含缺天敌');
has(J_CURVE.answersInferred[2], '资源', '第3答含资源有限');
ok(J_CURVE.answersInferredFlag === true, 'J 形答案标注推理');
has(J_CURVE.key, '参照线', 'key 点出参照');
has(J_CURVE.key, '倍数不是百分比', 'key 强调倍数');
ok(J_CURVE.keyInferred === true, 'J 形 key 标注为推理');

/* ── 15 λ 判断 ── */
sec('15 λ 判断与倍数');
near(J_CURVE.lambdaRule[0].range.replace('λ > ', ''), 1, 1e-9, '增长档界值 1');
has(J_CURVE.lambdaRule[0].note, '固定倍数', '增长档说明');
has(J_CURVE.lambdaRule[2].range, '0 < λ < 1', '下降档区间');
const lam = 1.5;
near(lam - 1, 0.5, 1e-9, 'λ=1.5 时增长率 0.5');
ok(lam > 1, 'λ>1 判为增长');
const lam2 = 0.8;
ok(lam2 < 1, 'λ=0.8 判为下降');
near(lam2 - 1, -0.2, 1e-9, 'λ=0.8 时增长率为负');

/* ── 16 S 形增长 ── */
sec('16 S 形增长与高斯实验');
has(S_CURVE.def, '数量趋于稳定', 'S 形定义');
has(S_CURVE.case.scientist, '高斯', '高斯大草履虫');
near(S_CURVE.case.volume, 0.5, 1e-9, '培养液 0.5 mL');
eq(S_CURVE.case.startCount, 5, '起始 5 个');
eq(S_CURVE.case.K, 375, 'K=375');
eq(S_CURVE.case.interval, 24, '每 24 h 统计');
has(S_CURVE.case.observation, '第五天以后基本维持在 375 个左右', '观测结论');
has(S_CURVE.mechanism, '出生率降低', '机制含出生率降低');
has(S_CURVE.mechanism, '死亡率升高', '机制含死亡率升高');
has(S_CURVE.naturalProcess, '种内竞争就会加剧', '自然过程含种内竞争');
has(S_CURVE.naturalProcess, '出生率降低，死亡率升高', '自然过程含两率变化');
has(S_CURVE.regulator, '种内竞争对种群数量起调节作用', '调节者');
eq(S_CURVE.phases.length, 4, '四阶段');
eq(S_CURVE.phases[0].name, '加速期', '阶段1');
eq(S_CURVE.phases[1].name, '最快期', '阶段2');
eq(S_CURVE.phases[2].name, '减速期', '阶段3');
eq(S_CURVE.phases[3].name, '稳定期', '阶段4');
has(S_CURVE.phases[1].feature, '增长速率达到最大', '最快期特征');
eq(S_CURVE.phasesInferred, true, '阶段划分为推理');
eq(S_CURVE.compareWithJ.length, 4, 'J 与 S 四项对比');
eq(S_CURVE.compareWithJ[3].J, '不存在', 'J 无 K 值');
has(S_CURVE.compareWithJ[1].S, '有平台期', 'S 有平台');
has(S_CURVE.key, 'K/2', 'key 点出 K/2');
ok(S_CURVE.keyInferred === true, 'S 形 key 标注为推理');

/* ── 17 K 值 ── */
sec('17 K 值与环境容纳量');
has(K_VALUE.def, '一定的环境条件所能维持的种群最大数量', 'K 值定义');
eq(K_VALUE.english, 'carrying capacity', '英文名');
eq(K_VALUE.notFixed, '同一种群的 K 值不是固定不变的。', 'K 值非固定');
has(K_VALUE.pandaCase.problem, 'K 值就会变小', '熊猫案例 K 变小');
has(K_VALUE.pandaCase.solution, '提高环境容纳量', '熊猫方案提高 K');
has(K_VALUE.pandaCase.solution, '根本措施', '根本措施');
eq(K_VALUE.discussion.length, 2, '两问讨论');
eq(K_VALUE.answersInferred.length, 2, '两答');
has(K_VALUE.answersInferred[0], '技术水平', '第1答含技术水平');
has(K_VALUE.answersInferred[1], '降低环境容纳量', '第2答降低 K');
ok(K_VALUE.answersInferredFlag === true, 'K 值答案标注推理');
has(K_VALUE.key, '物种 × 环境', 'key 点出组合属性');
has(K_VALUE.key, '提高 K 值是保护', 'key 保护方向');
has(K_VALUE.key, '降低 K 值是防治', 'key 防治方向');
ok(K_VALUE.keyInferred === true, 'K 值 key 标注为推理');

/* ── 18 种群波动 ── */
sec('18 种群波动');
has(POPULATION_FLUCTUATION.stable, '相对稳定', '稳定说明');
has(POPULATION_FLUCTUATION.fluctuating, '总是在波动中', '波动是常态');
eq(POPULATION_FLUCTUATION.locustCase.startYear, 1913, '飞蝗 1913');
eq(POPULATION_FLUCTUATION.locustCase.endYear, 1961, '飞蝗 1961');
has(POPULATION_FLUCTUATION.locustCase.detail, '不规则的波动', '不规则波动');
has(POPULATION_FLUCTUATION.outbreak, '蝗灾、鼠灾、赤潮', '三种爆发');
has(POPULATION_FLUCTUATION.decline, '栖息地破坏', '下降原因含栖息地破坏');
has(POPULATION_FLUCTUATION.extinctionRisk, '近亲繁殖', '灭绝风险含近亲繁殖');
has(POPULATION_FLUCTUATION.minimumViable, '最小种群数量', '最小种群数量');
has(POPULATION_FLUCTUATION.key, '波动', 'key 强调波动');
has(POPULATION_FLUCTUATION.key, '大多数生物种群数量总是在波动中', 'key 引原文');
ok(POPULATION_FLUCTUATION.keyInferred === true, '波动 key 标注为推理');

/* ── 19 酵母菌实验 ── */
sec('19 培养液中酵母菌种群数量的变化');
has(YEAST_EXPERIMENT.question, '怎样随时间变化', '实验问题');
has(YEAST_EXPERIMENT.counting.method, '抽样检测', '抽样检测');
eq(YEAST_EXPERIMENT.counting.steps.length, 6, '计数六步');
has(YEAST_EXPERIMENT.counting.steps[0], '盖玻片', '第1步放盖玻片');
has(YEAST_EXPERIMENT.counting.steps[1], '自行渗入', '第2步自行渗入');
has(YEAST_EXPERIMENT.counting.steps[2], '沉降到计数室底部', '第3步沉降');
near(YEAST_EXPERIMENT.counting.thickness, 0.1, 1e-9, '厚度 0.1 mm');
eq(YEAST_EXPERIMENT.counting.thicknessUnit, 'mm', '厚度单位');
eq(YEAST_EXPERIMENT.counting.duration, 7, '连续 7 天');
eq(YEAST_EXPERIMENT.counting.durationUnit, '天', '天数单位');
eq(YEAST_EXPERIMENT.planningQuestions.length, 4, '规划四问');
eq(YEAST_EXPERIMENT.subQuestions.length, 3, '三个追问');
has(YEAST_EXPERIMENT.subQuestions[0].a, '均匀分布', '追问1 答均匀分布');
has(YEAST_EXPERIMENT.subQuestions[1].a, '稀释', '追问2 答稀释');
has(YEAST_EXPERIMENT.subQuestions[2].a, '计上不计下', '追问3 答计上不计下');
eq(YEAST_EXPERIMENT.subQuestions[2].inferred, true, '追问3 标注推理');
eq(YEAST_EXPERIMENT.communication.length, 3, '交流三问');
has(YEAST_EXPERIMENT.expectedCurve, 'S', '预期曲线 S 形');
eq(YEAST_EXPERIMENT.expectedCurveInferred, true, '预期曲线标注推理');
has(YEAST_EXPERIMENT.key, '抽样 + 换算', 'key 点出抽样换算');
ok(YEAST_EXPERIMENT.keyInferred === true, '酵母菌 key 标注为推理');

/* ── 20 第2节练习 ── */
sec('20 第2节练习');
eq(EXERCISE_2.judge.length, 3, '判断题三小题');
eq(EXERCISE_2.judge.map(j => j.answer), [false, false, false], '三题均错');
has(EXERCISE_2.judge[0].why, '不一定满足', '第1题错因条件不一定满足');
has(EXERCISE_2.judge[1].why, '普遍规律', '第2题错因 S 是普遍规律');
has(EXERCISE_2.judge[2].why, '有时会稳定', '第3题错因教材说「有时」');
eq(EXERCISE_2.choice.length, 1, '选择题一题');
eq(EXERCISE_2.choice[0].answer, 'B', 'K 值题答案 B');
eq(EXERCISE_2.choice[0].options.length, 4, '四选项');
has(EXERCISE_2.choice[0].why, 'K 值取决于环境条件', '解析点出 K 依环境');
has(EXERCISE_2.choice[0].why, '出生率下降', '解析点出出生率下降');
eq(EXERCISE_2.extension.length, 2, '拓展两题');
has(EXERCISE_2.extension[1].answerInferred, 'K/2', '拓展2 答 K/2');
has(EXERCISE_2.extension[1].answerInferred, '预实验', '拓展2 答预实验');
eq(EXERCISE_2.noteInferred, false, 'note 非推理');

/* ── 21 马世骏 ── */
sec('21 科学家的故事·马世骏');
has(MA_SHIJUN.identity, '我国生态学研究的奠基人之一', '身份');
has(MA_SHIJUN.start, '1952 年年初', '起始年份');
has(MA_SHIJUN.start, '蝗灾', '任务蝗灾');
has(MA_SHIJUN.method, '上千年间蝗灾的记录', '方法含历史记录');
has(MA_SHIJUN.strategy, '改治结合、根除蝗害', '战略八字');
eq(MA_SHIJUN.twoSides.length, 2, '两方面');
has(MA_SHIJUN.twoSides[0], '降低蝗虫密度', '方面1 降密度');
has(MA_SHIJUN.twoSides[1], '改造飞蝗发生区', '方面2 改造发生区');
eq(MA_SHIJUN.principles, ['整体', '协调', '循环', '自生'], '生态工程四原理');
has(MA_SHIJUN.philosophy, '对立的统一', '哲学表述');
eq(MA_SHIJUN.concepts.length, 2, '两个概念');
has(MA_SHIJUN.key, '降低密度', 'key 含降密度');
has(MA_SHIJUN.key, '改造发生地', 'key 含改造发生地');
ok(MA_SHIJUN.keyInferred === true, '马世骏 key 标注为推理');

/* ── 22 第3节问题探讨 ── */
sec('22 第3节问题探讨');
has(SECTION3_OPENING.case, '离离原上草', '诗句引入');
eq(SECTION3_OPENING.questions.length, 2, '两问');
eq(SECTION3_OPENING.answersInferred.length, 2, '两答');
has(SECTION3_OPENING.answersInferred[0], '温度', '第1答含温度');
has(SECTION3_OPENING.answersInferred[1], '出生率升高', '第2答含出生率升高');
has(SECTION3_OPENING.logic, '凡是影响种群重要特征的因素，都会影响种群的数量变化', '总逻辑');
ok(SECTION3_OPENING.answerInferred === true, '第3节问题探讨标注推理');

/* ── 23 非生物因素 ── */
sec('23 非生物因素');
eq(ABIOTIC_FACTORS.factors, ['阳光', '温度', '水'], '三类非生物因素');
eq(ABIOTIC_FACTORS.examples.length, 5, '五个例子');
has(ABIOTIC_FACTORS.examples[0].case, '郁闭度', '阳光例含郁闭度');
has(ABIOTIC_FACTORS.examples[1].case, '春季萌发', '温度升高例');
has(ABIOTIC_FACTORS.examples[2].case, '全部死亡', '温度降低例');
has(ABIOTIC_FACTORS.examples[3].case, '死亡率升高', '缺水例');
has(ABIOTIC_FACTORS.examples[4].case, '气候干旱', '干旱例');
has(ABIOTIC_FACTORS.examples[4].case, '爆发式增长', '干旱致爆发');
has(ABIOTIC_FACTORS.canopy.def, '林冠层遮蔽地面的程度', '郁闭度定义');
has(ABIOTIC_FACTORS.comprehensive, '往往是综合性的', '综合性');
has(ABIOTIC_FACTORS.key, '不同物种的响应方向可能相反', 'key 点出方向相反');
ok(ABIOTIC_FACTORS.keyInferred === true, '非生物因素 key 标注为推理');

/* ── 24 郁闭度表 ── */
sec('24 郁闭度与林下草本');
const t = ABIOTIC_FACTORS.canopy.table;
eq(t.columns, ['郁闭度', '0.2', '0.4', '0.6', '0.8', '1.0'], '五档郁闭度');
eq(t.species.length, 3, '三个物种');
eq(t.species[0].name, '一年蓬', '物种1');
eq(t.species[1].name, '加拿大一枝黄花', '物种2');
eq(t.species[2].name, '刺儿菜', '物种3');
ok(t.species.every(sp => sp.values.length === 5), '每行五个数据');
eq(t.species[0].values, [15.3, 13.5, 10.8, 7.4, 4.3], '一年蓬五值');
eq(t.species[1].values, [10.4, 9.5, 6.1, 5.6, 3.0], '一枝黄花五值');
eq(t.species[2].values, [3.7, 4.3, 8.5, 4.4, 2.2], '刺儿菜五值');
ok(t.species[0].values.every((v, i, a) => i === 0 || v <= a[i - 1]), '一年蓬单调不增');
ok(t.species[1].values.every((v, i, a) => i === 0 || v <= a[i - 1]), '一枝黄花单调不增');
const ci = t.species[2].values;
ok(ci[2] === Math.max(...ci), '刺儿菜峰值在郁闭度 0.6');
ok(ci[2] > ci[0] && ci[2] > ci[4], '刺儿菜中间高两头低');
eq(t.unit, '株 / m²', '表中单位');
has(ABIOTIC_FACTORS.canopy.tableCaveat, 'OCR', '表格残缺标注');
eq(ABIOTIC_FACTORS.canopy.questions.length, 3, '三问');
eq(ABIOTIC_FACTORS.canopy.answersInferred.length, 3, '三答');
has(ABIOTIC_FACTORS.canopy.answersInferred[1], '耐阴', '第2答含耐阴');
ok(ABIOTIC_FACTORS.canopy.answersInferredFlag === true, '郁闭度答案标注推理');

/* ── 25 生物因素 ── */
sec('25 生物因素');
eq(BIOTIC_FACTORS.types, ['种内竞争', '竞争', '捕食', '寄生'], '四类生物因素');
has(BIOTIC_FACTORS.def, '种内竞争会加剧', '定义含种内竞争');
eq(BIOTIC_FACTORS.competitionCase.year, 1934, '高斯实验 1934');
has(BIOTIC_FACTORS.competitionCase.detail, '双小核草履虫', '实验含双小核');
has(BIOTIC_FACTORS.competitionCase.detail, '大草履虫个体数下降', '大草履虫下降');
has(BIOTIC_FACTORS.competitionCase.detail, '最后完全消失', '最后消失');
has(BIOTIC_FACTORS.competitionCase.keyPoint, '没有分泌杀死对方的物质', '关键点排除毒素');
eq(BIOTIC_FACTORS.competitionCase.conclusionInferred, true, '结论标注推理');
eq(BIOTIC_FACTORS.predationCase.duration, 90, '猞猁雪兔 90 多年');
has(BIOTIC_FACTORS.predationCase.observation, '同步的周期性波动', '同步周期波动');
eq(BIOTIC_FACTORS.predationCase.questions.length, 4, '四问');
eq(BIOTIC_FACTORS.predationCase.answersInferred.length, 4, '四答');
has(BIOTIC_FACTORS.predationCase.answersInferred[2], '互为因果', '第3答互为因果');
has(BIOTIC_FACTORS.predationCase.answersInferred[3], '气候', '第4答含气候');
ok(BIOTIC_FACTORS.predationCase.answersInferredFlag === true, '捕食答案标注推理');
eq(BIOTIC_FACTORS.otherCases.length, 4, '四个其他例子');
has(BIOTIC_FACTORS.otherCases[0].detail, '松鼠', '例1 松鼠');
eq(BIOTIC_FACTORS.otherCases[0].data.richLitters, 3, '食物丰富 3 窝');
has(BIOTIC_FACTORS.otherCases[0].data.perLitter, '4~6', '每窝 4~6 只');
has(BIOTIC_FACTORS.otherCases[0].data.poorNonBreeding, '20%~30%', '不足年份 20%~30% 不繁殖');
has(BIOTIC_FACTORS.otherCases[2].detail, '非洲狮', '例3 非洲狮');
has(BIOTIC_FACTORS.otherCases[3].type, '寄生与传染病', '例4 寄生');
has(BIOTIC_FACTORS.key, '循环因果', 'key 点出循环因果');
ok(BIOTIC_FACTORS.keyInferred === true, '生物因素 key 标注为推理');

/* ── 26 草履虫竞争实验 ── */
sec('26 草履虫竞争实验细节');
const cc = BIOTIC_FACTORS.competitionCase;
has(cc.detail, '杆菌为饲料', '饲料为杆菌');
has(cc.detail, '混合培养开始时两个种群的数量也都有增长', '初期都增长');
has(cc.detail, '双小核草履虫个体数继续增加', '双小核继续增加');
has(cc.conclusion, '竞争关系', '结论为竞争');
has(cc.conclusion, '竞争力强', '结论含竞争力强');
has(cc.figureCaveat, 'OCR', '三图缺失标注');
has(populationRelationOf('双小核草履虫', '大草履虫').关键证据, '没有分泌杀死对方的物质', '函数与常量证据一致');

/* ── 27 猞猁与雪兔 ── */
sec('27 猞猁与雪兔');
const pc = BIOTIC_FACTORS.predationCase;
has(pc.detail, '加拿大北方森林', '地点加拿大北方森林');
has(pc.detail, '猞猁捕食雪兔', '猞猁捕食雪兔');
has(pc.answersInferred[1], '雪兔增多', '第2答因果链起于雪兔增多');
has(pc.answersInferred[1], '周期性波动', '第2答含周期波动');
has(pc.figureCaveat, 'OCR', '曲线缺失标注');
has(pc.figureCaveat, '1845~1935', '曲线年份范围');
const pr = populationRelationOf('猞猁', '雪兔');
eq(pr.关系, '捕食', '函数判捕食');
has(pr.特征, '同步周期性波动', '函数特征一致');
has(pr.特征, '互为因果', '函数特征含互为因果');

/* ── 28 密度制约与非密度制约 ── */
sec('28 密度制约与非密度制约');
has(DENSITY_DEPENDENT.dependent.def, '密度制约因素', '密度制约定义');
has(DENSITY_DEPENDENT.dependent.def, '作用强度与该种群的密度是相关的', '相关判据');
eq(DENSITY_DEPENDENT.dependent.examples, ['食物', '天敌', '传染病'], '三例');
has(DENSITY_DEPENDENT.independent.def, '非密度制约因素', '非密度制约定义');
has(DENSITY_DEPENDENT.independent.def, '与该种群的密度无关', '无关判据');
eq(DENSITY_DEPENDENT.independent.examples, ['气温', '干旱', '地震', '火灾'], '四例');
has(DENSITY_DEPENDENT.independent.case, '所有个体都会死亡', '寒流案例');
has(DENSITY_DEPENDENT.judgeRule, '同类个体变多', '判据一句话');
has(DENSITY_DEPENDENT.key, '低密度时自动恢复', 'key 点出反弹');
has(DENSITY_DEPENDENT.key, '无法人为调控', 'key 点出不可控');
ok(DENSITY_DEPENDENT.keyInferred === true, '密度制约 key 标注为推理');

/* ── 29 种群研究应用 ── */
sec('29 种群研究的应用');
has(POPULATION_APPLICATION.def, '野生生物资源的合理利用和保护', '定义含利用保护');
has(POPULATION_APPLICATION.conservation, '年龄结构', '保护含年龄结构');
has(POPULATION_APPLICATION.fishery.theory, '出生率与死亡率相等', '渔业理论');
has(POPULATION_APPLICATION.fishery.conclusion, '中等强度的捕捞', '中等强度捕捞');
has(POPULATION_APPLICATION.fishery.conclusion, '捕捞量在 K/2 左右', '教材原文 K/2');
has(POPULATION_APPLICATION.fishery.netSize, '渔网网目不能过小', '网目问题');
has(POPULATION_APPLICATION.fishery.netSizeAnswer, '年龄结构由增长型转为衰退型', '网目答案');
eq(POPULATION_APPLICATION.fishery.netSizeAnswerInferred, true, '网目答案标注推理');
has(POPULATION_APPLICATION.fishery.caveat, '捕捞后使种群数量保持在 K/2', '通行表述差异');
eq(POPULATION_APPLICATION.fishery.caveatInferred, true, '差异标注为推理');
has(POPULATION_APPLICATION.pestControl.ratCase, '降低其环境容纳量', '鼠害降 K');
has(POPULATION_APPLICATION.pestControl.insectCase, '有效保护或引入天敌生物', '害虫引天敌');
has(POPULATION_APPLICATION.pestControl.principle, '两条腿走路', '两条腿走路');
has(POPULATION_APPLICATION.key, '数量特征', 'key 含数量特征');
has(POPULATION_APPLICATION.key, '直接决定量', 'key 含直接决定量');
ok(POPULATION_APPLICATION.keyInferred === true, '应用 key 标注为推理');

/* ── 30 循环因果 ── */
sec('30 循环因果关系');
has(CIRCULAR_CAUSALITY.def, '所导致的结果又会成为新的条件', '循环因果定义');
has(CIRCULAR_CAUSALITY.def, '如此循环往复', '循环往复');
eq(CIRCULAR_CAUSALITY.cases.length, 3, '三例');
has(CIRCULAR_CAUSALITY.cases[0].name, '甲状腺激素', '例1 甲状腺');
has(CIRCULAR_CAUSALITY.cases[1].name, '猎物和捕食者', '例2 捕食者猎物');
has(CIRCULAR_CAUSALITY.distinction, 'A → B → A′', '区别表述');
has(CIRCULAR_CAUSALITY.key, '结果是否反过来成为原因的条件', '识别方法');
ok(CIRCULAR_CAUSALITY.keyInferred === true, '循环因果 key 标注为推理');

/* ── 31 植保员 ── */
sec('31 与生物学有关的职业·植保员');
has(PLANT_PROTECTOR.network, '全国性的植物保护网络', '全国网络');
eq(PLANT_PROTECTOR.skills.length, 3, '三项能力');
has(PLANT_PROTECTOR.skills[0], '调查种群密度的方法', '能力1 密度调查');
has(PLANT_PROTECTOR.skills[1], '害虫种群的增长规律', '能力2 增长规律');
has(PLANT_PROTECTOR.skills[2], '环境因素对种群增长的影响', '能力3 环境因素');
eq(PLANT_PROTECTOR.cases.length, 2, '两案例');
eq(PLANT_PROTECTOR.cases[0].data.per100Plants, 1436, '百株蚜量 1436');
near(PLANT_PROTECTOR.cases[0].data.infestedRate, 0.58, 1e-9, '有蚜株率 58%');
near(PLANT_PROTECTOR.cases[0].data.curledRate, 0.08, 1e-9, '卷叶率 8%');
eq(PLANT_PROTECTOR.cases[1].data.delayDays, 3, '夏蝗晚 3 天');
near(PLANT_PROTECTOR.cases[1].data.tempThis, 10.9, 1e-9, '今年 3—4 月均温 10.9');
near(PLANT_PROTECTOR.cases[1].data.tempLast, 12.2, 1e-9, '去年均温 12.2');
has(PLANT_PROTECTOR.cases[1].detail, '一龄蝗蝻', '蝗蝻虫态');
has(PLANT_PROTECTOR.newTech, '无人机', '新技术含无人机');
has(PLANT_PROTECTOR.key, '怎么数', 'key 串第1节');
has(PLANT_PROTECTOR.key, '怎么变', 'key 串第2节');
has(PLANT_PROTECTOR.key, '为什么变', 'key 串第3节');
ok(PLANT_PROTECTOR.keyInferred === true, '植保员 key 标注为推理');

/* ── 32 本章小结 ── */
sec('32 本章小结');
eq(POPULATION_SKELETON.summaryPoints.length, 6, '小结六条');
has(POPULATION_SKELETON.summaryPoints[1], '种群研究的核心', '第2条核心');
has(POPULATION_SKELETON.summaryPoints[2], '直接决定种群的密度', '第3条直接决定');
has(POPULATION_SKELETON.summaryPoints[3], 'Nt = N0 λᵗ', '第4条 J 形模型');
has(POPULATION_SKELETON.summaryPoints[3], '环境容纳量', '第4条 K 值');
has(POPULATION_SKELETON.summaryPoints[4], '上下波动', '第5条波动');
has(POPULATION_SKELETON.summaryPoints[5], '外因通过内因而起作用', '第6条外因内因');
eq(POPULATION_SKELETON.goals.length, 5, '五条目标（含归纳1条）');
eq(POPULATION_SKELETON.goalsNoteInferred, true, '第5条目标标注归纳');
has(POPULATION_SKELETON.goals[0], '外因通过内因而起作用', '目标1');
has(POPULATION_SKELETON.goals[1], '样方法', '目标2 样方法');
has(POPULATION_SKELETON.goals[2], '循环因果关系', '目标3 循环因果');
has(POPULATION_SKELETON.goals[3], '植保员', '目标4 植保员');
has(POPULATION_SKELETON.goals[4], '适度与平衡', '目标5 生态观');

/* ── 33 三层骨架 ── */
sec('33 三层骨架');
eq(POPULATION_SKELETON.threeLevels.length, 3, '三层');
eq(POPULATION_SKELETON.threeLevels.map(l => l.level), ['description', 'dynamics', 'causes'], '层标识');
has(POPULATION_SKELETON.threeLevels[0].answer, '五个数量特征', '第1层答五特征');
has(POPULATION_SKELETON.threeLevels[0].answer, '直接决定密度', '第1层含直接决定');
eq(POPULATION_SKELETON.threeLevels[0].unit, '个体数与比值', '第1层单位');
has(POPULATION_SKELETON.threeLevels[1].answer, 'J 形', '第2层含 J 形');
has(POPULATION_SKELETON.threeLevels[1].answer, 'S 形', '第2层含 S 形');
has(POPULATION_SKELETON.threeLevels[1].answer, 'K/2', '第2层含 K/2');
eq(POPULATION_SKELETON.threeLevels[1].unit, '时间与倍数', '第2层单位');
has(POPULATION_SKELETON.threeLevels[2].answer, '非生物因素', '第3层含非生物');
has(POPULATION_SKELETON.threeLevels[2].answer, '密度制约', '第3层含密度制约');
eq(POPULATION_SKELETON.threeLevels[2].unit, '环境因子', '第3层单位');
has(POPULATION_SKELETON.unitShift, '个体数与比值', '单位跃迁到个体数与比值');
has(POPULATION_SKELETON.unitShift, '细胞与分子标签', '单位跃迁自细胞与分子标签');
eq(POPULATION_SKELETON.unitShiftInferred, true, '单位跃迁标注推理');
has(POPULATION_SKELETON.key, '现在有多少', 'key 第一问');
has(POPULATION_SKELETON.key, '将来会怎样', 'key 第二问');
has(POPULATION_SKELETON.key, '为什么这样', 'key 第三问');
ok(POPULATION_SKELETON.keyInferred === true, '骨架 key 标注为推理');

/* ── 34 跨章链接 ── */
sec('34 跨章链接');
eq(POPULATION_SKELETON.links.length, 4, '四条链接');
has(POPULATION_SKELETON.links[0].to, '体液调节', '链1 体液调节');
has(POPULATION_SKELETON.links[0].how, '负反馈调节', '链1 负反馈');
has(POPULATION_SKELETON.links[1].to, '免疫调节', '链2 免疫调节');
has(POPULATION_SKELETON.links[2].to, '细胞的生命历程', '链3 细胞生命历程');
has(POPULATION_SKELETON.links[3].to, '生物的进化', '链4 进化');
has(POPULATION_SKELETON.links[3].note, '生态学单位', '链4 生态学单位');
has(POPULATION_SKELETON.links[3].note, '进化单位', '链4 进化单位');
has(POPULATION_SKELETON.linksNote, '信号/因素 → 受体或作用点 → 数量或状态改变', '通用链路');
eq(POPULATION_SKELETON.linksNoteInferred, true, '链接说明标注推理');

/* ── 35 复习选择题 ── */
sec('35 复习与提高·选择题');
eq(REVIEW_1.choice.length, 5, '五道选择题');
eq(REVIEW_1.choice.map(c => c.n), [1, 2, 3, 4, 5], '题号连续');
eq(REVIEW_1.choice[0].answer, 'C', '第1题 C');
has(REVIEW_1.choice[0].why, '杂草', '第1题解析杂草多物种');
has(REVIEW_1.choice[0].why, '不是同一个种群', '第1题解析非种群');
eq(REVIEW_1.choice[0].options.length, 4, '第1题四选项');
eq(REVIEW_1.choice[1].answer, null, '第2题答案缺失');
has(REVIEW_1.choice[1].stem, '秋天过早降温', '第2题题干降温');
has(REVIEW_1.choice[1].why, '出生率大幅下降', '第2题解析出生率下降');
eq(REVIEW_1.choice[2].answer, 'B', '第3题 B');
has(REVIEW_1.choice[2].why, '幼年个体多', '第3题解析幼年多');
eq(REVIEW_1.choice[2].options.length, 4, '第3题四选项');
eq(REVIEW_1.choice[3].answer, 'C', '第4题 C');
has(REVIEW_1.choice[3].why, '环境条件不变', '第4题解析环境不变');
eq(REVIEW_1.choice[3].options.length, 4, '第4题四选项');
eq(REVIEW_1.choice[4].answer, null, '第5题答案缺失');
has(REVIEW_1.choice[4].stem, '通气培养', '第5题题干通气培养');
has(REVIEW_1.choice[4].why, '持续上升', '第5题解析持续上升');
has(REVIEW_1.choiceNote, '第 2 题与第 5 题', '选项丢失说明');
eq(REVIEW_1.noteInferred, false, 'note 非推理');

/* ── 36 复习非选择题·大树杜鹃 ── */
sec('36 复习非选择题·大树杜鹃');
eq(REVIEW_1.nonChoice.length, 2, '两道非选择题');
const nc1 = REVIEW_1.nonChoice[0];
has(nc1.stem, '大树杜鹃', '题1 大树杜鹃');
has(nc1.stem, '高黎贡山', '题1 分布地');
eq(nc1.lethalTemp, -2, '致死温度 −2 ℃');
eq(nc1.facts.length, 5, '五条事实');
has(nc1.facts[1], '凋落物厚', '事实2 凋落物厚');
has(nc1.facts[2], '幼苗生长缓慢', '事实3 幼苗缓慢');
has(nc1.facts[4], '观赏价值', '事实5 观赏价值');
eq(nc1.questions.length, 3, '题1 三问');
eq(nc1.answersInferred.length, 3, '题1 三答');
has(nc1.answersInferred[0], '非生物因素', '答1 含非生物因素');
has(nc1.answersInferred[1], '不能只看这一步', '答2 有保留态度');
has(nc1.answersInferred[1], '凋落物是养分循环', '答2 指出凋落物作用');
has(nc1.answersInferred[2], '就地保护', '答3 就地保护');
eq(nc1.answerInferred, true, '题1 答案标注推理');
eq(nc1.caveatInferred, true, '题1 配图缺失标注');
has(nc1.caveat, 'OCR', '题1 配图 OCR 缺失');

/* ── 37 复习非选择题·普氏原羚 ── */
sec('37 复习非选择题·普氏原羚');
const nc2 = REVIEW_1.nonChoice[1];
has(nc2.stem, '普氏原羚', '题2 普氏原羚');
has(nc2.stem, '青海湖', '题2 分布地');
has(nc2.facts.count1994, '不足 300 只', '1994 不足 300 只');
eq(nc2.facts.count2018, 2793, '2018 年 2793 只');
eq(nc2.facts.fragments, 13, '隔离在 13 个分布区');
eq(nc2.facts.threats.length, 3, '三类威胁');
has(nc2.facts.threats.join(''), '围栏刺丝勾挂致死', '威胁含刺丝勾挂');
eq(nc2.questions.length, 3, '题2 三问');
eq(nc2.answersInferred.length, 3, '题2 三答');
has(nc2.answersInferred[0], '基因交流受阻', '答1 基因交流受阻');
has(nc2.answersInferred[0], '遗传多样性下降', '答1 遗传多样性下降');
has(nc2.answersInferred[1], '不赞同', '答2 不赞同捕杀');
has(nc2.answersInferred[1], '栖息地破碎化', '答2 指出真正威胁');
has(nc2.answersInferred[2], '生态补偿', '答3 生态补偿');
has(nc2.answersInferred[2], '替代生计', '答3 替代生计');
eq(nc2.answerInferred, true, '题2 答案标注推理');
eq(nc2.caveatInferred, true, '题2 配图缺失标注');
has(REVIEW_1.note, '配图全丢', '复习配图缺失说明');

/* ── 38 易错点结构 ── */
sec('38 易错点结构');
ok(TRAPS.length >= 130, `易错点不少于 130 条（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => typeof t.q === 'string' && t.q.length > 0), '每条 q 非空');
ok(TRAPS.every(t => typeof t.why === 'string' && t.why.length > 0), '每条 why 非空');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每条 answer 为布尔');
ok(TRAPS.every(t => /[。？]$/.test(t.q)), '每条 q 以句号或问号结尾');
const qs = TRAPS.map(t => t.q);
eq(qs.length - new Set(qs).size, 0, 'q 无重复');
const trueCount = TRAPS.filter(t => t.answer === true).length;
const falseCount = TRAPS.filter(t => t.answer === false).length;
ok(trueCount > 0 && falseCount > 0, '对错两类都有');
eq(trueCount + falseCount, TRAPS.length, '对错合计等于总数');
ok(trueCount >= 60 && falseCount >= 60, `两类数量均衡（对 ${trueCount} / 错 ${falseCount}）`);

/* ── 39 函数 featureRoleOf ── */
sec('39 函数 featureRoleOf');
eq(featureRoleOf('种群密度').层级, '最基本', '密度层级');
eq(featureRoleOf('种群密度').是否直接决定, false, '密度非直接决定');
eq(featureRoleOf('出生率').是否直接决定, true, '出生率直接');
eq(featureRoleOf('死亡率').是否直接决定, true, '死亡率直接');
eq(featureRoleOf('迁入率').是否直接决定, true, '迁入率直接');
eq(featureRoleOf('迁出率').是否直接决定, true, '迁出率直接');
eq(featureRoleOf('年龄结构').是否直接决定, false, '年龄非直接');
has(featureRoleOf('年龄结构').作用, '出生率和死亡率', '年龄影响两率');
eq(featureRoleOf('性别比例').是否直接决定, false, '性别非直接');
has(featureRoleOf('性别比例').作用, '出生率', '性别影响出生率');
eq(featureRoleOf('性比').特征, '性别比例', '性比别名');
eq(featureRoleOf('年龄组成').特征, '年龄结构', '年龄组成别名');
eq(featureRoleOf('未知项').层级, null, '未知项层级为 null');
ok(typeof featureRoleOf('未知项').说明 === 'string', '未知项含说明');
has(featureRoleOf('出生率').说明, '比值', '出生率说明含比值');

/* ── 40 函数 growthStageOf ── */
sec('40 函数 growthStageOf');
eq(growthStageOf('J').K值, '不存在', 'J 无 K 值');
eq(growthStageOf('J').模型, 'Nt = N0 λᵗ', 'J 模型');
eq(growthStageOf('J形增长').增长速率, '持续增大', 'J 增长速率');
eq(growthStageOf('S').K值, '存在，为环境容纳量', 'S 有 K 值');
eq(growthStageOf('S').增长速率, '先增后减，K/2 时最大', 'S 增长速率');
eq(growthStageOf('S形增长').条件, '资源和空间有限，存在环境阻力', 'S 条件');
eq(growthStageOf('K/2').阶段, 'K/2 处', 'K/2 阶段');
has(growthStageOf('K/2').特征, '增长速率最大', 'K/2 特征');
has(growthStageOf('K/2').应用, '最大持续产量', 'K/2 应用');
eq(growthStageOf('K值').阶段, 'K 值', 'K 值阶段');
has(growthStageOf('K值').特征, '出生率 ≈ 死亡率', 'K 值特征');
eq(growthStageOf('环境容纳量').阶段, 'K 值', '环境容纳量别名');
eq(growthStageOf('λ').阶段, 'λ 判断', 'λ 阶段');
has(growthStageOf('λ').特征, '倍数', 'λ 特征含倍数');
has(growthStageOf('λ').特征, 'λ − 1', 'λ 特征含减1');
eq(growthStageOf('波动').阶段, '数量波动', '波动阶段');
has(growthStageOf('波动').说明, '极端形式', '波动说明');
eq(growthStageOf('指数增长').阶段, 'J 形增长', '指数增长别名');
eq(growthStageOf('逻辑斯谛').阶段, 'S 形增长', '逻辑斯谛别名');
eq(growthStageOf('随便什么').阶段, '随便什么', '未匹配回显');
eq(growthStageOf('随便什么').特征, null, '未匹配特征 null');

/* ── 41 函数 samplingMethodOf ── */
sec('41 函数 samplingMethodOf');
eq(samplingMethodOf('珙桐').方法, '逐个计数法', '珙桐逐个计数');
eq(samplingMethodOf('分布范围较小').方法, '逐个计数法', '范围小逐个计数');
eq(samplingMethodOf('草地').方法, '样方法', '草地样方法');
eq(samplingMethodOf('蒲公英').方法, '样方法', '蒲公英样方法');
eq(samplingMethodOf('跳蝻').方法, '样方法', '跳蝻样方法');
eq(samplingMethodOf('蚜虫').方法, '样方法', '蚜虫样方法');
eq(samplingMethodOf('昆虫卵').方法, '样方法', '昆虫卵样方法');
eq(samplingMethodOf('鼠').方法, '标记重捕法', '鼠标记重捕');
eq(samplingMethodOf('东北豹').方法, '标记重捕法', '东北豹标记重捕');
eq(samplingMethodOf('活动范围大').方法, '标记重捕法', '范围大标记重捕');
has(samplingMethodOf('鼠').公式, 'N = M × n ÷ m', '标记重捕公式');
has(samplingMethodOf('隐蔽环境').方法, '红外', '隐蔽用红外');
has(samplingMethodOf('猛禽').方法, '红外', '猛禽用红外');
has(samplingMethodOf('酵母菌').方法, '抽样检测', '酵母菌抽样检测');
has(samplingMethodOf('细菌').方法, '抽样检测', '细菌抽样检测');
eq(samplingMethodOf('某种奇怪生物').方法, null, '未匹配方法 null');
has(samplingMethodOf('某种奇怪生物').说明, '未匹配', '未匹配含说明');
has(samplingMethodOf('草地').关键, '随机取样', '样方法关键');

/* ── 42 函数 factorTypeOf ── */
sec('42 函数 factorTypeOf');
eq(factorTypeOf('食物').类型, '密度制约因素', '食物密度制约');
eq(factorTypeOf('天敌').类型, '密度制约因素', '天敌密度制约');
eq(factorTypeOf('传染病').类型, '密度制约因素', '传染病密度制约');
eq(factorTypeOf('捕食').类型, '密度制约因素', '捕食密度制约');
eq(factorTypeOf('寄生').类型, '密度制约因素', '寄生密度制约');
eq(factorTypeOf('气温').类型, '非密度制约因素', '气温非密度');
eq(factorTypeOf('温度').类型, '非密度制约因素', '温度非密度');
eq(factorTypeOf('干旱').类型, '非密度制约因素', '干旱非密度');
eq(factorTypeOf('地震').类型, '非密度制约因素', '地震非密度');
eq(factorTypeOf('火灾').类型, '非密度制约因素', '火灾非密度');
eq(factorTypeOf('寒流').类型, '非密度制约因素', '寒流非密度');
eq(factorTypeOf('寒潮').类型, '非密度制约因素', '寒潮非密度');
has(factorTypeOf('食物').判据, '密度越高', '食物判据含密度越高');
has(factorTypeOf('气温').判据, '与该种群的密度无关', '气温判据含无关');
eq(factorTypeOf('食物').归属, '生物因素', '食物归生物因素');
has(factorTypeOf('气温').归属, '非生物因素', '气温归非生物因素');
eq(factorTypeOf('某个因素').类型, null, '未匹配类型 null');

/* ── 43 函数 curvePositionOf ── */
sec('43 函数 curvePositionOf');
eq(curvePositionOf(0).位置, '起点', '0 起点');
has(curvePositionOf(0.3).位置, '加速期', '0.3 加速期');
has(curvePositionOf(0.3).增长速率, '增大', '0.3 速率增大');
eq(curvePositionOf(0.5).位置, 'K/2', '0.5 是 K/2');
eq(curvePositionOf(0.5).增长速率, '最大', '0.5 速率最大');
has(curvePositionOf(0.8).位置, '减速期', '0.8 减速期');
has(curvePositionOf(0.8).增长速率, '减小', '0.8 速率减小');
eq(curvePositionOf(1).位置, 'K 值', '1 是 K 值');
has(curvePositionOf(1).增长速率, '趋近 0', '1 速率趋零');
eq(curvePositionOf(1.2).位置, '超过 K 值', '1.2 超过 K');
has(curvePositionOf(1.2).增长速率, '负', '1.2 速率为负');
eq(curvePositionOf(-1).位置, null, '负值位置 null');
has(curvePositionOf(-1).说明, '不能为负', '负值含说明');
eq(curvePositionOf('abc'), null, '非数字返回 null');
eq(curvePositionOf('0.5').位置, 'K/2', '字符串数字可用');

/* ── 44 函数 populationRelationOf ── */
sec('44 函数 populationRelationOf');
eq(populationRelationOf('双小核草履虫', '大草履虫').关系, '竞争', '草履虫竞争');
eq(populationRelationOf('大草履虫', '双小核草履虫').关系, '竞争', '草履虫反序仍竞争');
has(populationRelationOf('双小核草履虫', '大草履虫').结果, '完全消失', '草履虫结果');
has(populationRelationOf('双小核草履虫', '大草履虫').教材出处, '1934', '草履虫出处');
eq(populationRelationOf('猞猁', '雪兔').关系, '捕食', '猞猁雪兔捕食');
eq(populationRelationOf('雪兔', '猞猁').关系, '捕食', '反序仍捕食');
has(populationRelationOf('猞猁', '雪兔').说明, '循环', '猞猁雪兔含循环');
eq(populationRelationOf('非洲狮', '猎豹').关系, '竞争', '狮豹竞争');
has(populationRelationOf('非洲狮', '猎豹').结果, '杀死猎豹幼崽', '狮豹结果');
has(populationRelationOf('松鼠', '红松').关系, '捕食', '松鼠红松捕食');
has(populationRelationOf('松鼠', '云杉').关系, '捕食', '松鼠云杉捕食');
eq(populationRelationOf('寄生虫', '宿主').关系, '寄生', '寄生虫寄生');
eq(populationRelationOf('甲', '乙').关系, null, '未知关系 null');
has(populationRelationOf('甲', '乙').说明, '未匹配', '未知关系含说明');
eq(populationRelationOf('甲', '乙').生物A, '甲', '未知关系回显 A');

/* ── 45 函数 ageStructureOf ── */
sec('45 函数 ageStructureOf');
eq(ageStructureOf('幼年个体多，老年个体少').年龄结构, '增长型', '增长型');
eq(ageStructureOf('幼年个体多，老年个体少').出生率与死亡率, '出生率 > 死亡率', '增长型两率');
eq(ageStructureOf('幼年个体多，老年个体少').数量趋势, '越来越大', '增长型趋势');
eq(ageStructureOf('幼年个体少，老年个体多').年龄结构, '衰退型', '衰退型');
eq(ageStructureOf('幼年个体少，老年个体多').出生率与死亡率, '出生率 < 死亡率', '衰退型两率');
eq(ageStructureOf('各年龄期的个体数目比例适中').年龄结构, '稳定型', '稳定型');
eq(ageStructureOf('各年龄期的个体数目比例适中').出生率与死亡率, '出生率 ≈ 死亡率', '稳定型两率');
eq(ageStructureOf('底部宽，呈金字塔形').年龄结构, '增长型', '金字塔形判增长型');
eq(ageStructureOf('呈倒金字塔').年龄结构, '衰退型', '倒金字塔判衰退型');
eq(ageStructureOf('不知道').年龄结构, null, '未知年龄结构 null');
has(ageStructureOf('不知道').说明, '未匹配', '未知含说明');

/* ── 46 函数 trapOf ── */
sec('46 函数 trapOf');
ok(trapOf('λ 表示种群的增长率。') !== null, '精确命中');
eq(trapOf('λ 表示种群的增长率。').answer, false, '精确命中返回正确条目');
ok(trapOf('λ 表示种群的增长率') !== null, '去句号后仍包含命中');
ok(trapOf('种群密度是种群最基本的数量特征。') !== null, '密度最基本命中');
eq(trapOf('种群密度是种群最基本的数量特征。').answer, true, '密度最基本为对');
ok(trapOf('一片草地上的所有植物构成一个种群。') !== null, '所有植物命中');
eq(trapOf('一片草地上的所有植物构成一个种群。').answer, false, '所有植物为错');
eq(trapOf('完全不存在的一条易错点内容abc'), null, '未命中返回 null');
ok(trapOf('这是一个完全不相干的超长句子用来测试前缀匹配是否会误伤其他条目') === null || typeof trapOf('这是一个完全不相干的超长句子用来测试前缀匹配是否会误伤其他条目') === 'object', '超长无关句不报错');

/* ── 47 每条易错点自命中 ── */
sec('47 每条易错点自命中');
let selfHit = 0;
for (const t of TRAPS) {
  const r = trapOf(t.q);
  if (r && r.q === t.q) selfHit++;
}
eq(selfHit, TRAPS.length, `全部 ${TRAPS.length} 条自命中`);
let whyHit = 0;
for (const t of TRAPS) {
  const r = trapOf(t.q);
  if (r && r.why === t.why) whyHit++;
}
eq(whyHit, TRAPS.length, '自命中时 why 完全一致');

/* ── 48 Inferred 标注自检 ── */
sec('48 Inferred 标注自检');
const inferredFlags = [];
function walk(o, path) {
  if (o === null || typeof o !== 'object') return;
  if (Array.isArray(o)) { o.forEach((v, i) => walk(v, `${path}[${i}]`)); return; }
  for (const [k, v] of Object.entries(o)) {
    if (/Inferred$/.test(k) && v === true) inferredFlags.push(`${path}.${k}`);
    if (k === 'inferred' && v === true) inferredFlags.push(`${path}.${k}`);
    walk(v, `${path}.${k}`);
  }
}
const mod = {
  CHAPTER_OPENING, SECTION1_OPENING, POPULATION_DEF, POPULATION_DENSITY, QUADRAT_METHOD,
  MARK_RECAPTURE, RATE_FEATURES, AGE_SEX_STRUCTURE, FEATURE_RELATION, TECH_PROGRESS,
  EXERCISE_1, SECTION2_OPENING, MODEL_METHOD, J_CURVE, S_CURVE, K_VALUE,
  POPULATION_FLUCTUATION, YEAST_EXPERIMENT, EXERCISE_2, MA_SHIJUN, SECTION3_OPENING,
  ABIOTIC_FACTORS, BIOTIC_FACTORS, DENSITY_DEPENDENT, POPULATION_APPLICATION,
  CIRCULAR_CAUSALITY, PLANT_PROTECTOR, POPULATION_SKELETON, REVIEW_1,
};
walk(mod, 'root');
ok(inferredFlags.length >= 30, `Inferred 标记不少于 30 项（实际 ${inferredFlags.length}）`);
ok(inferredFlags.every(f => typeof f === 'string'), '所有标记路径为字符串');
ok(new Set(inferredFlags).size === inferredFlags.length, '标记路径无重复');
eq(EXERCISE_1.noteInferred, false, 'EXERCISE_1.noteInferred 为 false');
eq(EXERCISE_2.noteInferred, false, 'EXERCISE_2.noteInferred 为 false');
eq(REVIEW_1.noteInferred, false, 'REVIEW_1.noteInferred 为 false');

/* ── 49 空值与降级 ── */
sec('49 空值与降级');
const singleArgFuncs = [featureRoleOf, growthStageOf, samplingMethodOf, factorTypeOf, ageStructureOf];
singleArgFuncs.forEach((f, i) => {
  eq(f(''), null, `函数${i + 1} 空串返回 null`);
  eq(f(null), null, `函数${i + 1} null 返回 null`);
  eq(f(undefined), null, `函数${i + 1} undefined 返回 null`);
  eq(f(), null, `函数${i + 1} 无参返回 null`);
});
eq(curvePositionOf(''), null, 'curvePositionOf 空串 null');
eq(curvePositionOf(null), null, 'curvePositionOf null 返回 null');
eq(curvePositionOf(undefined), null, 'curvePositionOf undefined 返回 null');
eq(curvePositionOf(), null, 'curvePositionOf 无参返回 null');
eq(populationRelationOf('', 'x'), null, '双参函数 A 空串 null');
eq(populationRelationOf('x', ''), null, '双参函数 B 空串 null');
eq(populationRelationOf(null, null), null, '双参函数双 null 返回 null');
eq(populationRelationOf(), null, '双参函数无参返回 null');
eq(trapOf(''), null, 'trapOf 空串 null');
eq(trapOf(null), null, 'trapOf null 返回 null');
eq(trapOf(undefined), null, 'trapOf undefined 返回 null');
eq(trapOf(), null, 'trapOf 无参返回 null');
ok(featureRoleOf('未知识别项').层级 === null && typeof featureRoleOf('未知识别项').说明 === 'string', '未匹配返回对象含 null 字段与说明');
ok(samplingMethodOf('未知识别项').方法 === null, 'samplingMethodOf 未匹配方法为 null');
ok(factorTypeOf('未知识别项').类型 === null, 'factorTypeOf 未匹配类型为 null');
ok(ageStructureOf('未知识别项').年龄结构 === null, 'ageStructureOf 未匹配为 null');
ok(populationRelationOf('未知识别项', '另一项').关系 === null, 'populationRelationOf 未匹配关系为 null');
eq(curvePositionOf('未知识别项'), null, 'curvePositionOf 非数字返回 null');

/* ── 50 数据一致性交叉校验 ── */
sec('50 数据一致性交叉校验');
eq(CHAPTER_OPENING.endangeredCount, 10, '章首页与第1节同说不足 10 只');
has(SECTION1_OPENING.case, '42 只', '第1节 42 只');
eq(SECTION1_OPENING.data.total, 42, '数据总数 42');
eq(SECTION1_OPENING.data.juvenile + SECTION1_OPENING.data.adultMale + SECTION1_OPENING.data.adultFemale + SECTION1_OPENING.data.adultUnknown, 42, '四类合计等于 42');
eq(TECH_PROGRESS.methods[0].data.leopard, SECTION1_OPENING.data.total, '红外相机 42 只与第1节一致');
eq(MARK_RECAPTURE.formula, 'N = M × n ÷ m', '公式与函数说明一致');
eq(RATE_FEATURES.birthRate.valueText, '12‰', '出生率文本');
eq(RATE_FEATURES.deathRate.valueText, '7‰', '死亡率文本');
ok(RATE_FEATURES.birthRate.value > RATE_FEATURES.deathRate.value, '2015 年出生率高于死亡率');
eq(AGE_SEX_STRUCTURE.age.types, AGE_TYPES, '年龄三型与常量同源');
eq(S_CURVE.case.K, K_VALUE.example.match(/375/) ? 375 : null, 'K 值 375 与 S 曲线一致');
eq(MODEL_METHOD.steps, MODEL_STEPS, '建模步骤与数组同源');
eq(J_CURVE.model, growthStageOf('J').模型, 'J 模型与函数一致');
ok(growthStageOf('K/2').特征.includes('最大') && S_CURVE.phases[1].feature.includes('最大'), 'K/2 特征与 S 曲线最快期一致');
has(POPULATION_APPLICATION.fishery.conclusion, 'K/2', '渔业结论含 K/2');
eq(DENSITY_DEPENDENT.dependent.examples.length, 3, '密度制约三例');
eq(DENSITY_DEPENDENT.independent.examples.length, 4, '非密度制约四例');
ok(DENSITY_DEPENDENT.dependent.examples.every(e => factorTypeOf(e).类型 === '密度制约因素'), '三例都被函数判为密度制约');
ok(DENSITY_DEPENDENT.independent.examples.every(e => factorTypeOf(e).类型 === '非密度制约因素'), '四例都被函数判为非密度制约');
ok(AGE_TYPES.every(a => ageStructureOf(a.structure).年龄结构 === a.name), '三型结构描述都被函数正确识别');
eq(MA_SHIJUN.principles.length, 4, '生态工程四原理');
has(POPULATION_SKELETON.summaryPoints[2], '出生率和死亡率、迁入率和迁出率直接决定种群的密度', '小结与关系图口径一致');
eq(POPULATION_SKELETON.threeLevels.length, 3, '三层骨架层数');
has(POPULATION_SKELETON.unitShift, '个体数与比值', '单位跃迁与第1层单位呼应');
has(PLANT_PROTECTOR.key, '怎么数', '植保员 key 与第1节呼应');
eq(REVIEW_1.choice.filter(c => c.answer === null).length, 2, '两道选择题答案缺失');
eq(REVIEW_1.nonChoice.filter(c => c.answerInferred === true).length, 2, '两道非选择题答案均标注推理');
ok(TRAPS.length >= 130, `易错点规模（${TRAPS.length}）`);
eq(TRAPS.filter(t => t.answer === true).length + TRAPS.filter(t => t.answer === false).length, TRAPS.length, '易错点对错合计');
eq(POPULATION_FLUCTUATION.locustCase.endYear - POPULATION_FLUCTUATION.locustCase.startYear, 48, '飞蝗波动跨 48 年');
near(BIOTIC_FACTORS.otherCases[0].data.richLitters * 5, 15, 1e-9, '松鼠 3 窝 × 每窝 5 只均值 = 15 只');

/* ── 汇总 ── */
console.log('\n' + '='.repeat(50));
console.log(`通过 ${pass}　失败 ${fail}`);
if (fail) { console.log('\n失败清单：'); fails.forEach(f => console.log(' ✗ ' + f)); }
console.log('='.repeat(50));
