/* ============================================================================
 * 高中必修2 第6章《生物的进化》测试
 * 对应数据文件 hs_evolution.mjs
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, DARWIN_THEORY, FOSSIL, FOSSIL_EVIDENCE,
  COMPARATIVE_ANATOMY, EMBRYOLOGY, MOLECULAR_EVIDENCE, SECTION1_SUMMARY,
  EXERCISE_1, GEOLOGICAL_CLOCK, FOSSIL_PREPARATOR,
  SECTION2_OPENING, ADAPTATION, LAMARCK, NATURAL_SELECTION_MODEL,
  ADAPTATION_FORMATION, DARWIN_SIGNIFICANCE, EXERCISE_2,
  SECTION3_OPENING, POPULATION, GENE_FREQUENCY, HW_CALCULATION,
  GENE_FREQ_CHANGE, BS_MOTH, EXERCISE_3A, ANTIBIOTIC_EXPERIMENT,
  SPECIES_ISOLATION, GALAPAGOS, EXERCISE_3B,
  SECTION4_OPENING, COEVOLUTION, BIODIVERSITY, EVOLUTION_HISTORY,
  HUMAN_ROLE, THEORY_DEVELOPING, EXERCISE_4,
  EVOLUTION_SKELETON, REVIEW_6, TRAPS,
  geneFrequencyOf, geneFrequencyFromFreqs, hardyWeinbergOf, selectionStep,
  populationMutantsOf, isSameSpecies, isolationTypeOf, diversityLevelOf,
  halfLivesElapsed, radioactiveAgeOf, hybridFertilityOf, coevolutionTypeOf,
  trapOf,
} from './hs_evolution.mjs';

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
  fail++; fails.push(`${label}  期望≈${b} 实际${a}`);
  return false;
}

/* ========================= 1. 章首页 ========================= */
{
  has(CHAPTER_OPENING.scene, '1859', '章首页 1859 达尔文');
  has(CHAPTER_OPENING.scene, '兰花', '章首页 兰花');
  has(CHAPTER_OPENING.breakthrough, '2017', '章首页 2017 深圳拟兰');
  has(CHAPTER_OPENING.breakthrough, '474', '章首页 474 个特有基因家族');
  has(CHAPTER_OPENING.breakthrough, 'B-AP3', '章首页 B-AP3 基因丢失');
  has(CHAPTER_OPENING.motto, '贝格尔', '章首页 题记 贝格尔');
  has(CHAPTER_OPENING.motto, '生命史的真容', '章首页 题记 末句');
  ok(CHAPTER_OPENING.keyInferred === true, '章首页 key 标注为推理');
  ok(typeof CHAPTER_OPENING.question === 'string' && CHAPTER_OPENING.question.includes('多样性'), '章首页 问题');
}

/* ========================= 2. 第1节问题探讨 ========================= */
{
  has(SECTION1_OPENING.scene, '达尔文', '第1节 达尔文');
  has(SECTION1_OPENING.scene, '半人半猴', '第1节 半人半猴漫画');
  has(SECTION1_OPENING.scene, '神创论', '第1节 神创论');
  eq(SECTION1_OPENING.questions.length, 2, '第1节 问题数 2');
  has(SECTION1_OPENING.questions[0], '有说服力的证据', '第1节 问题1');
  eq(SECTION1_OPENING.focus.length, 3, '第1节 聚焦问题 3 个');
}

/* ========================= 3. 两大学说 ========================= */
{
  eq(DARWIN_THEORY.twoTheories.length, 2, '两大学说 2 条');
  eq(DARWIN_THEORY.twoTheories[0].name, '共同由来学说', '学说1 名称');
  eq(DARWIN_THEORY.twoTheories[1].name, '自然选择学说', '学说2 名称');
  has(DARWIN_THEORY.twoTheories[0].what, '原始的共同祖先', '学说1 内容');
  has(DARWIN_THEORY.twoTheories[1].what, '适应的形成和物种形成', '学说2 内容');
  has(DARWIN_THEORY.twoTheories[0].answers, '是不是', '学说1 回答的问题');
  has(DARWIN_THEORY.twoTheories[1].answers, '怎么', '学说2 回答的问题');
}

/* ========================= 4. 化石 ========================= */
{
  has(FOSSIL.def, '保存在地层中的古代生物', '化石 定义');
  has(FOSSIL.def, '遗体、遗物或生活痕迹', '化石 定义三要素');
  eq(FOSSIL.examples.length, 3, '化石 用途 3 例');
  has(FOSSIL.status, '最直接、最重要', '化石 地位');
  has(FOSSIL.where, '沉积岩', '化石 沉积岩');
  has(FOSSIL.metaphor, '地层比作一本书', '化石 书喻');
  has(FOSSIL.metaphor, '书中的文字', '化石 文字喻');
  has(FOSSIL.figure61, '辽宁古果', '图6-1 辽宁古果');
}

/* ========================= 5. 化石证据 3 问 ========================= */
{
  eq(FOSSIL_EVIDENCE.questions.length, 3, '化石证据 3 问');
  has(FOSSIL_EVIDENCE.questions[1].q, '赫氏近鸟龙', '第2问 赫氏近鸟龙');
  has(FOSSIL_EVIDENCE.questions[1].q, '2009', '第2问 2009 年');
  has(FOSSIL_EVIDENCE.questions[1].q, '辽宁', '第2问 辽宁');
  has(FOSSIL_EVIDENCE.questions[1].q, '善跑不善飞', '第2问 善跑不善飞');
  has(FOSSIL_EVIDENCE.questions[1].q, '飞羽', '第2问 飞羽');
  has(FOSSIL_EVIDENCE.questions[2].q, '露西', '第3问 露西');
  has(FOSSIL_EVIDENCE.questions[2].q, '318', '第3问 318 万年前');
  has(FOSSIL_EVIDENCE.questions[2].q, '东非大裂谷', '第3问 东非大裂谷');
  has(FOSSIL_EVIDENCE.questions[2].q, '攀缘', '第3问 上肢攀缘');
  has(FOSSIL_EVIDENCE.questions[2].q, '直立行走', '第3问 下肢直立行走');
  has(FOSSIL_EVIDENCE.conclusion, '由简单到复杂', '化石证据 结论 简单到复杂');
  has(FOSSIL_EVIDENCE.conclusion, '由低等到高等', '化石证据 结论 低等到高等');
  has(FOSSIL_EVIDENCE.conclusion, '由水生到陆生', '化石证据 结论 水生到陆生');
}

/* ========================= 6. 比较解剖学 ========================= */
{
  eq(COMPARATIVE_ANATOMY.compared.length, 4, '比较解剖 4 种动物');
  eq(COMPARATIVE_ANATOMY.bones.length, 6, '比较解剖 6 种骨');
  ['肱骨', '桡骨', '尺骨', '腕骨', '掌骨', '指骨'].forEach((b, i) => {
    eq(COMPARATIVE_ANATOMY.bones[i], b, `骨名 ${b}`);
  });
  has(COMPARATIVE_ANATOMY.figure63, '前肢', '图6-3 前肢');
  eq(COMPARATIVE_ANATOMY.questions.length, 4, '比较解剖 4 问');
  has(COMPARATIVE_ANATOMY.questions[0].q, '种类有一致性', '第1问 种类一致性');
  has(COMPARATIVE_ANATOMY.questions[1].q, '排列顺序一致', '第2问 排列顺序');
  has(COMPARATIVE_ANATOMY.questions[2].q, '功能迥异', '第3问 功能迥异');
  has(COMPARATIVE_ANATOMY.key, '同功器官', '比较解剖 key 同功器官');
  has(COMPARATIVE_ANATOMY.key, '同功器官', '比较解剖 key 同功器官');
}

/* ========================= 7. 胚胎学 ========================= */
{
  has(EMBRYOLOGY.finding, '鳃裂和尾', '胚胎学 鳃裂和尾');
  has(EMBRYOLOGY.finding, '鱼的胚胎', '胚胎学 鱼的胚胎');
  has(EMBRYOLOGY.broader, '脊椎动物', '胚胎学 脊椎动物');
  has(EMBRYOLOGY.figure64, '放大 18 倍', '图6-4 放大18倍');
  has(EMBRYOLOGY.def, '研究动植物胚胎的形成和发育过程', '胚胎学 定义');
}

/* ========================= 8. 分子证据 ========================= */
{
  eq(MOLECULAR_EVIDENCE.materials.length, 3, '分子证据 3 则材料');
  has(MOLECULAR_EVIDENCE.materials[0].fact, '35 亿年', '材料1 35亿年');
  has(MOLECULAR_EVIDENCE.materials[0].fact, '古细菌', '材料1 古细菌');
  has(MOLECULAR_EVIDENCE.materials[0].fact, '核糖体', '材料1 核糖体');
  has(MOLECULAR_EVIDENCE.materials[1].fact, '2.4%', '材料2 2.4%');
  has(MOLECULAR_EVIDENCE.materials[1].fact, '5.3%', '材料2 5.3%');
  has(MOLECULAR_EVIDENCE.materials[1].fact, '3%', '材料2 3%');
  has(MOLECULAR_EVIDENCE.materials[2].fact, '细胞色素 c', '材料3 细胞色素 c');
  has(MOLECULAR_EVIDENCE.materials[2].fact, '104', '材料3 104 个氨基酸');
  has(MOLECULAR_EVIDENCE.materials[2].fact, '2 000 万年', '材料3 2000万年');
  eq(MOLECULAR_EVIDENCE.cytochromeC.aminoAcids, 104, '细胞色素c 氨基酸数');
  eq(MOLECULAR_EVIDENCE.cytochromeC.organisms.length, 6, '细胞色素c 6 种生物');
  has(MOLECULAR_EVIDENCE.cytochromeC.caveat, '全部缺失', '细胞色素c 表 caveat');
  ok(MOLECULAR_EVIDENCE.cytochromeC.tableNoteInferred === true, '细胞色素c 顺序标注为推理');
  has(MOLECULAR_EVIDENCE.conclusion, '亲缘关系的远近', '分子证据 结论 亲缘远近');
}

/* ========================= 9. 第1节小结 ========================= */
{
  has(SECTION1_SUMMARY.text, '互为补充、相互印证', '第1节小结 互为补充');
  eq(SECTION1_SUMMARY.evidenceChain.length, 4, '第1节 四类证据');
  eq(SECTION1_SUMMARY.evidenceChain[0].type, '化石', '证据1 化石');
  eq(SECTION1_SUMMARY.evidenceChain[3].type, '细胞和分子水平', '证据4 分子');
  has(SECTION1_SUMMARY.evidenceChain[0].strength, '最直接', '化石 最直接');
}

/* ========================= 10. 第1节练习 ========================= */
{
  eq(EXERCISE_1.concept.items.length, 3, '练习1 概念检测 3 题');
  eq(EXERCISE_1.concept.items[0].answer, true, '练习1(1) 正确');
  eq(EXERCISE_1.concept.items[1].answer, true, '练习1(2) 正确');
  eq(EXERCISE_1.concept.items[2].answer, false, '练习1(3) 错误（结论说反）');
  has(EXERCISE_1.concept.items[2].why, '说反了', '练习1(3) why 指出说反');

  eq(EXERCISE_1.choice.length, 2, '练习1 选择 2 题');
  eq(EXERCISE_1.choice[0].answer, '化石证据', '练习1 选择1 答案化石');
  eq(EXERCISE_1.choice[1].answer, '所有生物的生命活动都是靠能量驱动的', '练习1 选择2 答案');
  ok(EXERCISE_1.choice[1].pickWrong === true, '练习1 选择2 pickWrong');
  const wrongCount = EXERCISE_1.choice[1].options.filter((o) => !o.correct).length;
  eq(wrongCount, 1, '练习1 选择2 只有一个错误项');

  eq(EXERCISE_1.extension.length, 2, '练习1 拓展 2 题');
  has(EXERCISE_1.extension[0].a, '时间箭头', '拓展1 时间箭头');
  has(EXERCISE_1.extension[1].a, '澄江', '拓展2 澄江化石群');
}

/* ========================= 11. 地质时钟 ========================= */
{
  has(GEOLOGICAL_CLOCK.uranium.halfLife, '45 亿年', '238U 半衰期 45亿年');
  has(GEOLOGICAL_CLOCK.uranium.daughter, '206Pb', '238U 衰变为 206Pb');
  has(GEOLOGICAL_CLOCK.carbon.halfLife, '5 730 年', '14C 半衰期 5730年');
  has(GEOLOGICAL_CLOCK.carbon.limit, '7 万年', '14C 上限 7万年');
  has(GEOLOGICAL_CLOCK.carbon.limitWhy, '本底', '14C 上限原因 本底');
  has(GEOLOGICAL_CLOCK.uranium.example, '100 万个', '238U 例 100万个');
  has(GEOLOGICAL_CLOCK.uranium.example, '50 万个', '238U 例 50万个');
}

/* ========================= 12. 职业 ========================= */
{
  has(FOSSIL_PREPARATOR.name, '化石标本的制作人员', '职业 名称');
  has(FOSSIL_PREPARATOR.requirements, '显微镜', '职业 显微镜');
  has(FOSSIL_PREPARATOR.requirements, '耐心', '职业 耐心');
  has(FOSSIL_PREPARATOR.education, '本科及以上', '职业 学历');
}

/* ========================= 13. 第2节问题探讨 ========================= */
{
  has(SECTION2_OPENING.scene, '两种蝴蝶', '第2节 两种蝴蝶');
  eq(SECTION2_OPENING.questions.length, 3, '第2节 3 问');
  has(SECTION2_OPENING.questions[0], '枯叶蝶', '第2节 问题1 枯叶蝶');
  has(SECTION2_OPENING.questions[2], '翅色鲜艳', '第2节 问题3 翅色鲜艳');
  has(SECTION2_OPENING.key, '适应不等于某一种固定策略', '第2节 key 防误解');
}

/* ========================= 14. 适应 ========================= */
{
  eq(ADAPTATION.twoSides.length, 2, '适应 两方面');
  has(ADAPTATION.twoSides[0], '完成一定的功能', '适应 方面1');
  has(ADAPTATION.twoSides[1], '生存和繁殖', '适应 方面2');
  eq(ADAPTATION.relativity.questions.length, 3, '适应相对性 3 问');
  has(ADAPTATION.relativity.questions[1].q, '雷鸟', '相对性 雷鸟');
  has(ADAPTATION.relativity.key, '遗传的稳定性与环境不断变化之间的矛盾', '相对性 根本原因');
  has(ADAPTATION.key, '提高生存和繁殖的机会', '适应 判据');
}

/* ========================= 15. 拉马克 ========================= */
{
  has(LAMARCK.name, '拉马克', '拉马克 名字');
  has(LAMARCK.contribution, '彻底否定了物种不变论', '拉马克 否定物种不变论');
  has(LAMARCK.mechanism, '用进废退', '拉马克 用进废退');
  has(LAMARCK.mechanism, '获得性遗传', '拉马克 获得性遗传');
  has(LAMARCK.useAndDisuse, '食蚁兽', '拉马克 食蚁兽');
  has(LAMARCK.useAndDisuse, '鼹鼠', '拉马克 鼹鼠');
  has(LAMARCK.inheritance, '可以遗传给后代', '拉马克 获得性可遗传');
  has(LAMARCK.evaluation, '有进步意义', '拉马克 有进步意义');
  has(LAMARCK.evaluation, '肤浅', '拉马克 解释肤浅');
  ok(LAMARCK.refuteExamples.length >= 3, '拉马克 反驳例子 >=3');
  has(LAMARCK.key, '有向的改造', '拉马克 key 有向改造');
}

/* ========================= 16. 自然选择模型 ========================= */
{
  eq(NATURAL_SELECTION_MODEL.facts.length, 5, '解释模型 5 个事实');
  eq(NATURAL_SELECTION_MODEL.inferences.length, 3, '解释模型 3 个推论');
  has(NATURAL_SELECTION_MODEL.facts[0].text, '过度繁殖', '事实1 过度繁殖');
  has(NATURAL_SELECTION_MODEL.facts[1].text, '保持稳定', '事实2 数量稳定');
  has(NATURAL_SELECTION_MODEL.facts[2].text, '资源是有限的', '事实3 资源有限');
  has(NATURAL_SELECTION_MODEL.facts[3].text, '普遍存在差异', '事实4 个体差异');
  has(NATURAL_SELECTION_MODEL.facts[4].text, '可以遗传', '事实5 可遗传');
  has(NATURAL_SELECTION_MODEL.inferences[0].text, '生存斗争', '推论1 生存斗争');
  has(NATURAL_SELECTION_MODEL.inferences[1].text, '留下后代的机会多', '推论2 留下后代多');
  has(NATURAL_SELECTION_MODEL.inferences[2].text, '逐代积累', '推论3 逐代积累');
  eq(NATURAL_SELECTION_MODEL.inferences[0].from, [1, 2, 3], '推论1 来自事实123');
  eq(NATURAL_SELECTION_MODEL.inferences[1].from, [4, 5], '推论2 来自事实45');
  has(NATURAL_SELECTION_MODEL.core, '适应的来源是可遗传的变异', '模型 核心句');
  has(NATURAL_SELECTION_MODEL.key, '筛选理论', '模型 key 筛选理论');
}

/* ========================= 17. 适应的形成 ========================= */
{
  eq(ADAPTATION_FORMATION.giraffe.questions.length, 4, '长颈鹿 4 问');
  has(ADAPTATION_FORMATION.necessaryConditions, '可遗传的有利变异', '必要条件 有利变异');
  has(ADAPTATION_FORMATION.necessaryConditions, '环境的定向选择', '必要条件 定向选择');
  eq(ADAPTATION_FORMATION.twoConditions.length, 2, '两个条件');
  eq(ADAPTATION_FORMATION.twoConditions[0].role, '提供原材料', '条件1 角色');
  eq(ADAPTATION_FORMATION.twoConditions[1].role, '提供方向', '条件2 角色');
  has(ADAPTATION_FORMATION.debate.question, '适者繁殖', '辩论 适者繁殖');
  has(ADAPTATION_FORMATION.debate.a, '留下后代', '辩论 留下后代');
  ok(ADAPTATION_FORMATION.debate.aInferred === true, '辩论答案标注为推理');
}

/* ========================= 18. 达尔文意义 ========================= */
{
  has(DARWIN_SIGNIFICANCE.science, '摆脱了神学的束缚', '意义 摆脱神学');
  has(DARWIN_SIGNIFICANCE.unity, '统一性是由于所有的生物都有共同祖先', '意义 统一性');
  has(DARWIN_SIGNIFICANCE.marx, '资本论', '意义 马克思资本论');
  has(DARWIN_SIGNIFICANCE.marx, '查理士·达尔文', '意义 题赠原文');
  has(DARWIN_SIGNIFICANCE.engels, '三大发现之一', '意义 恩格斯三大发现');
  eq(DARWIN_SIGNIFICANCE.threeDiscoveries.length, 3, '三大发现 3 条');
  has(DARWIN_SIGNIFICANCE.threeDiscoveries[2], '生物进化论', '三大发现 第3条进化论');
  eq(DARWIN_SIGNIFICANCE.discussion.length, 4, '思想影响 4 个讨论题');
  has(DARWIN_SIGNIFICANCE.discussion[3].a, '亲缘关系', '讨论4 亲缘关系');
  has(DARWIN_SIGNIFICANCE.limitation, '局限于性状水平', '局限 性状水平');
  has(DARWIN_SIGNIFICANCE.limitation, '以种群为基本单位', '局限 到种群');
}

/* ========================= 19. 第2节练习 ========================= */
{
  eq(EXERCISE_2.concept.items.length, 3, '练习2 概念 3 题');
  eq(EXERCISE_2.concept.items[0].answer, true, '练习2(1) 正确');
  eq(EXERCISE_2.concept.items[1].answer, false, '练习2(2) 错误');
  eq(EXERCISE_2.concept.items[2].answer, true, '练习2(3) 正确');
  has(EXERCISE_2.concept.items[1].why, '绝对化', '练习2(2) why 指出绝对化');

  eq(EXERCISE_2.choice.answer, '生物的种类从古至今是一样的', '练习2 选择 答案');
  ok(EXERCISE_2.choice.pickWrong === true, '练习2 选择 pickWrong');
  const wc = EXERCISE_2.choice.options.filter((o) => !o.correct).length;
  eq(wc, 1, '练习2 选择 只有一个错误项');

  eq(EXERCISE_2.extension.length, 3, '练习2 拓展 3 题');
  has(EXERCISE_2.extension[0].a, '亲缘选择', '拓展1 亲缘选择');
  has(EXERCISE_2.extension[1].a, '遗传多样性', '拓展2 遗传多样性');
  has(EXERCISE_2.extension[2].a, 'EPAS1', '拓展3 EPAS1');
}

/* ========================= 20. 第3节问题探讨 ========================= */
{
  has(SECTION3_OPENING.scene, '先有鸡还是先有蛋', '第3节 先有鸡先有蛋');
  has(SECTION3_OPENING.scene, '甲同学', '第3节 甲同学');
  has(SECTION3_OPENING.scene, '乙同学', '第3节 乙同学');
  eq(SECTION3_OPENING.focus.length, 3, '第3节 聚焦 3 问');
  has(SECTION3_OPENING.intro, '仅研究个体和表型是不够的', '第3节 intro 关键句');
  has(SECTION3_OPENING.answerToChicken, '不存在「第一只鸡」', '先有鸡 答案：无第一只鸡');
}

/* ========================= 21. 种群 ========================= */
{
  has(POPULATION.def, '生活在一定区域的同种生物全部个体的集合', '种群 定义');
  eq(POPULATION.examples.length, 2, '种群 2 例');
  has(POPULATION.examples[0], '猕猴', '种群 例1 猕猴');
  has(POPULATION.examples[1], '蒲公英', '种群 例2 蒲公英');
  has(POPULATION.nature, '繁殖的单位', '种群 繁殖单位');
  has(POPULATION.continuity, '蝗虫', '种群 蝗虫例');
  has(POPULATION.key, '三要素', '种群 key 三要素');
}

/* ========================= 22. 基因频率 ========================= */
{
  has(GENE_FREQUENCY.genePool.def, '全部个体所含有的全部基因', '基因库 定义');
  has(GENE_FREQUENCY.geneFrequency.def, '某个基因占全部等位基因数的比值', '基因频率 定义');
  has(GENE_FREQUENCY.genotypeFrequency.formula, '该基因型个体数', '基因型频率 公式');

  const w = GENE_FREQUENCY.worked;
  eq(w.genotypes, { AA: 30, Aa: 60, aa: 10 }, '计算例 基因型');
  eq(w.total, 100, '计算例 总数 100');
  eq(w.A, 120, '计算例 A 数量 120');
  eq(w.a, 80, '计算例 a 数量 80');
  eq(w.freqA, 0.6, '计算例 A 频率 0.6');
  eq(w.freqa, 0.4, '计算例 a 频率 0.4');
  eq(w.steps.length, 4, '计算例 4 步');
  has(w.steps[0], '2×30+60=120', '计算例 步骤1');
  has(w.steps[1], '2×10+60=80', '计算例 步骤2');
  has(GENE_FREQUENCY.key, '分母是「全部等位基因数」', '基因频率 key 分母');
}

/* ========================= 23. HW 计算 ========================= */
{
  eq(HW_CALCULATION.assumptions.length, 5, 'HW 5 个假设');
  eq(HW_CALCULATION.assumptionCount, 5, 'HW 假设计数 5');
  has(HW_CALCULATION.assumptions[0], '非常大', '假设1 种群大');
  has(HW_CALCULATION.assumptions[1], '自由交配', '假设2 自由交配');
  has(HW_CALCULATION.assumptions[2], '没有迁入和迁出', '假设3 无迁移');
  has(HW_CALCULATION.assumptions[3], '机会是均等的', '假设4 机会均等');
  has(HW_CALCULATION.assumptions[4], '不产生突变', '假设5 无突变');
  eq(HW_CALCULATION.questions.length, 4, 'HW 4 小问');
  has(HW_CALCULATION.questions[1].a, '36%', 'HW 子代 AA 36%');
  has(HW_CALCULATION.questions[1].a, '48%', 'HW 子代 Aa 48%');
  has(HW_CALCULATION.questions[1].a, '16%', 'HW 子代 aa 16%');
  has(HW_CALCULATION.table.note, '不是教材印刷的原始数值', 'HW 表格 note 标注推理');
  ok(HW_CALCULATION.table.noteInferred === true, 'HW 表格 noteInferred');
  has(HW_CALCULATION.question2.a, '桦尺蛾', 'HW 问题2 桦尺蛾例');
  has(HW_CALCULATION.question3.a, '稀释', 'HW 问题3 A2 稀释 A');
  has(HW_CALCULATION.key, '零点', 'HW key 零点');
}

/* ========================= 24. 基因频率变化 ========================= */
{
  has(GENE_FREQ_CHANGE.mutation, '产生新的等位基因', '突变 产生新等位基因');
  has(GENE_FREQ_CHANGE.sources, '基因突变和染色体变异统称为突变', '可遗传变异 统称突变');
  has(GENE_FREQ_CHANGE.sources, 'mutation', '统称 mutation 英文');
  eq(GENE_FREQ_CHANGE.drosophila.genesPerSet, 1.3e4, '果蝇 1.3×10⁴ 基因');
  eq(GENE_FREQ_CHANGE.drosophila.mutationRate, 1e-5, '果蝇 10⁻⁵ 突变率');
  eq(GENE_FREQ_CHANGE.drosophila.populationSize, 1e8, '果蝇 10⁸ 个体');
  eq(GENE_FREQ_CHANGE.drosophila.perGeneration, 2.6e7, '果蝇 2.6×10⁷ 突变数');
  has(GENE_FREQ_CHANGE.drosophila.formula, '2.6×10⁷', '果蝇 公式结果');
  has(GENE_FREQ_CHANGE.drosophila.explain, '二倍体', '果蝇 系数2解释');
  has(GENE_FREQ_CHANGE.environmentDependence, '残翅和无翅', '突变利害 残翅无翅');
  has(GENE_FREQ_CHANGE.environmentDependence, '大风的海岛', '突变利害 大风海岛');
  has(GENE_FREQ_CHANGE.recombination, '基因重组', '重组 形成多样基因型');
  has(GENE_FREQ_CHANGE.key, '个体尺度', '基因频率变化 key 尺度换算');
}

/* ========================= 25. 桦尺蛾 ========================= */
{
  has(BS_MOTH.title, '自然选择对种群基因频率变化的影响', '桦尺蛾 标题');
  has(BS_MOTH.species, '桦尺蛾', '桦尺蛾 物种');
  has(BS_MOTH.species, '桦尺蠖', '桦尺蛾 幼虫名');
  has(BS_MOTH.place, '曼彻斯特', '桦尺蛾 曼彻斯特');
  has(BS_MOTH.genetics, '黑色（S）对浅色（s）是显性的', '桦尺蛾 遗传关系');
  has(BS_MOTH.history.before19c, '5% 以下', '19世纪中叶 S<5%');
  has(BS_MOTH.history.after20c, '95% 以上', '20世纪中叶 S>95%');
  has(BS_MOTH.environment, '地衣', '环境 地衣');
  has(BS_MOTH.environment, '煤烟', '环境 煤烟');
  has(BS_MOTH.environment, '黑褐色', '环境 黑褐色');

  eq(BS_MOTH.setup.initial, { SS: 0.10, Ss: 0.20, ss: 0.70 }, '1870 初始基因型');
  eq(BS_MOTH.setup.freqS, 0.20, '1870 S 频率 20%');
  has(BS_MOTH.setup.selection, '减少 10%', '选择 浅色减10%');
  has(BS_MOTH.setup.selection, '增加 10%', '选择 黑色增10%');

  eq(BS_MOTH.table.year0, ['第 1 年', '10%', '20%', '70%', '20%', '80%'], '表 第1年');
  eq(BS_MOTH.table.year1, ['第 2 年', '11.5%', '22.9%', '65.6%', '23%', '77%'], '表 第2年');
  has(BS_MOTH.table.note, '第 3~10 年需自行', '表 note 说明需递推');

  eq(BS_MOTH.discussion.length, 2, '桦尺蛾 2 讨论');
  has(BS_MOTH.discussion[1].a, '表型', '讨论2 表型受选择');
  has(BS_MOTH.conclusion, '定向改变', '桦尺蛾 结论 定向改变');
  has(BS_MOTH.key, '不定向的产生 + 定向的筛选', '桦尺蛾 key 不定向+定向');
}

/* ========================= 26. 第3节练习（种群基因组成） ========================= */
{
  eq(EXERCISE_3A.concept.items.length, 3, '练习3A 概念 3 题');
  eq(EXERCISE_3A.concept.items[0].answer, true, '练习3A(1) 正确 8%');
  eq(EXERCISE_3A.concept.items[1].answer, false, '练习3A(2) 错误 不受环境');
  eq(EXERCISE_3A.concept.items[2].answer, true, '练习3A(3) 正确 实质');
  has(EXERCISE_3A.concept.items[0].why, '0.64%', '练习3A(1) why 0.64%');

  eq(EXERCISE_3A.choice.length, 3, '练习3A 选择 3 题');
  eq(EXERCISE_3A.choice[0].answer, '卧龙自然保护区中的全部大熊猫', '练习3A 选择1 答案');
  eq(EXERCISE_3A.choice[1].answer, '57%、43%', '练习3A 选择2 瓢虫 57/43');
  has(EXERCISE_3A.choice[1].why, '78%/2', '练习3A 选择2 why 计算');
  eq(EXERCISE_3A.choice[2].answer, '突变的有害或有利取决于环境条件', '练习3A 选择3 答案');

  eq(EXERCISE_3A.extension.length, 3, '练习3A 拓展 3 题');
  const ext3 = EXERCISE_3A.extension[2];
  eq(ext3.table.useRow, ['住院患者该类抗生素的人均使用量 / g', '0.074', '0.12', '0.14', '0.19'], '碳青霉烯 使用量行');
  eq(ext3.table.resistanceRow, ['某种细菌对该类抗生素的耐药率 / %', '2.6', '6.11', '10.9', '25.5'], '碳青霉烯 耐药率行');
  eq(ext3.sub.length, 4, '碳青霉烯 4 小问');
  has(ext3.sub[2].a, '30%', '碳青霉烯 30% 预警');
  has(ext3.caveat, '完整取到', '碳青霉烯 caveat 数据完整');
}

/* ========================= 27. 抗生素实验 ========================= */
{
  has(ANTIBIOTIC_EXPERIMENT.title, '探究抗生素对细菌的选择作用', '抗生素实验 标题');
  eq(ANTIBIOTIC_EXPERIMENT.steps.length, 6, '抗生素实验 6 步');
  has(ANTIBIOTIC_EXPERIMENT.steps[3].what, '37℃', '实验 步骤4 37℃');
  has(ANTIBIOTIC_EXPERIMENT.steps[3].what, '12~16 h', '实验 步骤4 12~16h');
  has(ANTIBIOTIC_EXPERIMENT.steps[2].what, '不含抗生素的纸片', '实验 步骤3 对照');
  has(ANTIBIOTIC_EXPERIMENT.steps[4].what, '抑菌圈', '实验 步骤5 抑菌圈');
  has(ANTIBIOTIC_EXPERIMENT.steps[5].what, '重复几代', '实验 步骤6 重复几代');
  has(ANTIBIOTIC_EXPERIMENT.caution, '高温灭菌', '实验 注意 高温灭菌');
  has(ANTIBIOTIC_EXPERIMENT.materials, '牛肉膏蛋白胨', '实验 材料 牛肉膏蛋白胨');
  eq(ANTIBIOTIC_EXPERIMENT.discussion.length, 5, '抗生素实验 5 讨论');
  has(ANTIBIOTIC_EXPERIMENT.discussion[0].a, '耐药性较强', '讨论1 耐药性强');
  has(ANTIBIOTIC_EXPERIMENT.discussion[1].a, '变异先于选择', '讨论2 变异先于选择');
  has(ANTIBIOTIC_EXPERIMENT.key, '变异先于选择', '抗生素实验 key');
}

/* ========================= 28. 物种与隔离 ========================= */
{
  has(SPECIES_ISOLATION.species.def, '自然状态下相互交配并且产生可育后代', '物种 定义');
  has(SPECIES_ISOLATION.reproductiveIsolation.def, '即使交配成功，也不能产生可育的后代', '生殖隔离 定义');
  has(SPECIES_ISOLATION.reproductiveIsolation.example, '骡', '生殖隔离 骡');
  has(SPECIES_ISOLATION.reproductiveIsolation.example, '不育', '生殖隔离 骡不育');
  has(SPECIES_ISOLATION.geographicalIsolation.def, '地理障碍', '地理隔离 定义');
  has(SPECIES_ISOLATION.geographicalIsolation.example, '两个池塘中的鲤鱼', '地理隔离 两池塘鲤鱼');
  has(SPECIES_ISOLATION.isolation.def, '基因不能自由交流', '隔离 定义');
  has(SPECIES_ISOLATION.mouseStory.story, '大河', '图6-11 大河');
  has(SPECIES_ISOLATION.mouseStory.story, '几千年', '图6-11 几千年');
  ok(SPECIES_ISOLATION.mouseStory.answerInferred === true, '图6-11 答案标注推理');
  has(SPECIES_ISOLATION.key, '生殖隔离是物种形成的标志', '隔离 key 标志');
}

/* ========================= 29. 加拉帕戈斯 ========================= */
{
  has(GALAPAGOS.scene, '13 种地雀', '地雀 13 种');
  has(GALAPAGOS.geography.location, '13 个主要岛屿', '地雀 13 个岛屿');
  has(GALAPAGOS.geography.distance, '160~950 km', '地雀 160~950km');
  has(GALAPAGOS.geography.age, '500 万年前', '地雀 500 万年前');
  has(GALAPAGOS.geography.age, '火山', '地雀 火山');
  eq(GALAPAGOS.questions.length, 4, '地雀 4 问');
  has(GALAPAGOS.questions[3].a, '不会形成这么多种', '第4问 单岛不会多种');
  has(GALAPAGOS.mechanism, '生殖隔离一旦形成', '机制 生殖隔离一旦形成');
  has(GALAPAGOS.conclusion, '隔离是物种形成的必要条件', '地雀 结论');
  has(GALAPAGOS.significance, '生物类型的增加', '物种形成 意义');
  has(GALAPAGOS.coevolutionExample, '被子植物', '物种形成 协同进化例');
  has(GALAPAGOS.key, '起点是地理隔离，终点是生殖隔离', '地雀 key 起点终点');
}

/* ========================= 30. 第3节练习（隔离） ========================= */
{
  eq(EXERCISE_3B.concept.items.length, 2, '练习3B 概念 2 题');
  eq(EXERCISE_3B.concept.items[0].answer, true, '练习3B(1) 桦尺蛾无生殖隔离');
  eq(EXERCISE_3B.concept.items[1].answer, true, '练习3B(2) 地雀地理隔离→生殖隔离');
  eq(EXERCISE_3B.choice.answer, '两者尚未形成两个物种', '练习3B 选择 灰松鼠 答案');
  has(EXERCISE_3B.choice.why, '100 多年', '练习3B why 100多年');
  eq(EXERCISE_3B.extension.length, 2, '练习3B 拓展 2 题');
  has(EXERCISE_3B.extension[0].q, '22 对', '拓展1 斑马 22 对');
  has(EXERCISE_3B.extension[0].q, '31 对', '拓展1 驴 31 对');
  has(EXERCISE_3B.extension[0].a, '53', '拓展1 后代 53 条');
  has(EXERCISE_3B.extension[0].key, '奇数条必不育', '拓展1 key 奇数必不育');
  has(EXERCISE_3B.extension[1].q, '狮虎兽', '拓展2 狮虎兽');
}

/* ========================= 31. 第4节问题探讨 ========================= */
{
  has(SECTION4_OPENING.scene, '细长的花距', '第4节 细长花距');
  has(SECTION4_OPENING.scene, '50 年以后', '第4节 50 年后');
  has(SECTION4_OPENING.scene, '蛾类昆虫', '第4节 蛾类');
  eq(SECTION4_OPENING.questions.length, 2, '第4节 2 问');
  has(SECTION4_OPENING.answerToQ2, '不能说明推测错误', '第4节 问题2 答案');
  has(SECTION4_OPENING.answerToQ2, '找不到传粉者只削弱、不推翻', '第4节 问题2 强弱');
}

/* ========================= 32. 协同进化 ========================= */
{
  has(COEVOLUTION.intro, '猎豹', '协同进化 猎豹');
  has(COEVOLUTION.intro, '军备竞赛', '协同进化 军备竞赛');
  has(COEVOLUTION.predatorAnswer, '年老、病弱或年幼', '捕食者 吃老弱幼');
  has(COEVOLUTION.predatorAnswer, '促进种群发展', '捕食者 促进发展');
  has(COEVOLUTION.harvestTheory.name, '收割理论', '收割理论 名称');
  has(COEVOLUTION.harvestTheory.proposer, '斯坦利', '收割理论 斯坦利');
  has(COEVOLUTION.harvestTheory.proposer, 'S. M. Stanley', '收割理论 英文名');
  has(COEVOLUTION.harvestTheory.content, '占绝对优势', '收割理论 内容');
  has(COEVOLUTION.harvestTheory.conclusion, '有利于增加物种多样性', '收割理论 结论');
  has(COEVOLUTION.abiotic, '原始大气中是没有氧气的', '无机环境 原始大气无氧');
  has(COEVOLUTION.abiotic, '最早的光合生物', '无机环境 光合生物');
  has(COEVOLUTION.def, '不同物种之间、生物与无机环境之间', '协同进化 定义');
  has(COEVOLUTION.def, 'coevolution', '协同进化 英文');
  has(COEVOLUTION.key, '互为对方的选择压力', '协同进化 key 互为压力');
}

/* ========================= 33. 生物多样性 ========================= */
{
  eq(BIODIVERSITY.threeLevels.length, 3, '多样性 3 层次');
  eq(BIODIVERSITY.threeLevels[0].name, '遗传多样性（基因多样性）', '层次1 遗传');
  eq(BIODIVERSITY.threeLevels[1].name, '物种多样性', '层次2 物种');
  eq(BIODIVERSITY.threeLevels[2].name, '生态系统多样性', '层次3 生态系统');
  has(BIODIVERSITY.def, '三个层次', '多样性 定义');
  eq(BIODIVERSITY.timeline.length, 5, '时间线 5 个节点');
  has(BIODIVERSITY.timeline[0].time, '46 亿年前', '时间线 46亿年');
  has(BIODIVERSITY.timeline[1].time, '30 多亿年前', '时间线 30多亿年');
  has(BIODIVERSITY.timeline[2].time, '5.41 亿年前', '时间线 5.41亿年');
  has(BIODIVERSITY.timeline[3].time, '2.52 亿年前', '时间线 2.52亿年');
  has(BIODIVERSITY.timeline[4].time, '6 600 万年前', '时间线 6600万年');
  eq(BIODIVERSITY.analysisQuestions.length, 4, '多样性分析 4 问');
  has(BIODIVERSITY.analysisQuestions[0].a, '厌氧', '分析1 最早厌氧');
  has(BIODIVERSITY.analysisQuestions[1].a, '陆生植物先出现', '分析2 植物先');
  has(BIODIVERSITY.analysisQuestions[2].a, '三极', '分析3 三极');
  has(BIODIVERSITY.analysisQuestions[3].a, '腾出生态位', '分析4 腾生态位');
  has(BIODIVERSITY.key, '嵌套', '多样性 key 嵌套');
}

/* ========================= 34. 进化历程 ========================= */
{
  has(EVOLUTION_HISTORY.earliestLife, '35 亿年前', '最早生命 35亿年');
  has(EVOLUTION_HISTORY.earliestLife, '古细菌', '最早生命 古细菌');
  has(EVOLUTION_HISTORY.prokaryoteEra, '20 亿年', '原核时代 20亿年');
  has(EVOLUTION_HISTORY.prokaryoteEra, '两极生态系统', '原核时代 两极');
  has(EVOLUTION_HISTORY.prokaryoteEra, '只有生产者和分解者', '两极 只有生产者分解者');
  has(EVOLUTION_HISTORY.eukaryote, '有性生殖', '真核 有性生殖');
  has(EVOLUTION_HISTORY.eukaryote, '基因重组', '真核 基因重组');
  has(EVOLUTION_HISTORY.cambrian.name, '寒武纪大爆发', '寒武纪 名称');
  has(EVOLUTION_HISTORY.cambrian.time, '5.4 亿~5.0 亿年前', '寒武纪 时间');
  has(EVOLUTION_HISTORY.cambrian.significance, '第三极', '寒武纪 第三极');
  has(EVOLUTION_HISTORY.cambrian.significance, '消费者', '寒武纪 消费者');
  has(EVOLUTION_HISTORY.land.time, '4 亿年前', '登陆 4亿年前');
  has(EVOLUTION_HISTORY.land.cause, '造山运动', '登陆 造山运动');
  has(EVOLUTION_HISTORY.land.plants, '蕨类', '登陆 蕨类');
  has(EVOLUTION_HISTORY.land.animals, '两栖类', '登陆 两栖类');
  has(EVOLUTION_HISTORY.extinction, '白垩纪末', '恐龙 白垩纪末');
  has(EVOLUTION_HISTORY.extinction, '1 亿年', '恐龙 统治1亿年');
  has(EVOLUTION_HISTORY.extinction, '哺乳类', '恐龙绝灭 哺乳类');
  eq(EVOLUTION_HISTORY.figures.length, 3, '进化史 3 图');
  has(EVOLUTION_HISTORY.figures[0], '放大 3 万倍', '图6-14 放大3万倍');
}

/* ========================= 35. 人类与自然 ========================= */
{
  has(HUMAN_ROLE.origin, '300 万年前', '人类 300万年前');
  has(HUMAN_ROLE.origin, '森林古猿', '人类 森林古猿');
  has(HUMAN_ROLE.dominance, '非凡的大脑', '人类 非凡大脑');
  has(HUMAN_ROLE.responsibility, '保护生物多样性就是保护人类自己', '人类 保护自己');
  has(HUMAN_ROLE.key, '能力 → 责任', '人类 key 能力责任');
}

/* ========================= 36. 理论在发展 ========================= */
{
  has(THEORY_DEVELOPING.summary, '适应是自然选择的结果', '现代理论 适应');
  has(THEORY_DEVELOPING.summary, '种群是生物进化的基本单位', '现代理论 种群');
  has(THEORY_DEVELOPING.summary, '隔离形成新的物种', '现代理论 隔离');
  has(THEORY_DEVELOPING.summary, '协同进化', '现代理论 协同');
  eq(THEORY_DEVELOPING.corePoints.length, 7, '现代理论 7 个要点');
  has(THEORY_DEVELOPING.uncertainty, '仍有争论和疑点', '理论 仍有争论疑点');
  eq(THEORY_DEVELOPING.debates.length, 2, '争论 2 派');
  eq(THEORY_DEVELOPING.debates[0].name, '中性突变说', '争论1 中性突变说');
  eq(THEORY_DEVELOPING.debates[1].name, '间断平衡说', '争论2 间断平衡说');
  has(THEORY_DEVELOPING.debates[0].claim, '中性的', '中性突变 中性');
  has(THEORY_DEVELOPING.debates[0].counter, '不能否认自然选择', '中性突变 反驳');
  has(THEORY_DEVELOPING.debates[1].claim, '长期稳定与迅速形成新种交替', '间断平衡 交替');
  has(THEORY_DEVELOPING.chengjiang, '1984', '澄江 1984');
  has(THEORY_DEVELOPING.chengjiang, '5.3 亿年前', '澄江 5.3亿年前');
  has(THEORY_DEVELOPING.chengjiang, '云南省澄江县', '澄江 云南澄江');
  has(THEORY_DEVELOPING.key, '可修正的、有证据要求的', '理论 key 可修正');
}

/* ========================= 37. 第4节练习 ========================= */
{
  eq(EXERCISE_4.concept.items.length, 4, '练习4 概念 4 题');
  eq(EXERCISE_4.concept.items[0].answer, true, '练习4(1) 正确');
  eq(EXERCISE_4.concept.items[1].answer, false, '练习4(2) 错误 都是竞争');
  eq(EXERCISE_4.concept.items[2].answer, false, '练习4(3) 错误 从古至今三极');
  eq(EXERCISE_4.concept.items[3].answer, false, '练习4(4) 错误 只是新物种');
  has(EXERCISE_4.concept.items[1].why, '都是', '练习4(2) why 指出都是');
  has(EXERCISE_4.concept.items[2].why, '两极生态系统', '练习4(3) why 两极');

  eq(EXERCISE_4.choice.answer, '单细胞生物，进行无氧呼吸', '练习4 选择 答案');
  has(EXERCISE_4.choice.why, '原始大气无氧', '练习4 why 无氧');
  eq(EXERCISE_4.extension.length, 3, '练习4 拓展 3 题');
  has(EXERCISE_4.extension[0].q, '生态的舞台，进化的表演', '拓展1 舞台与表演');
  has(EXERCISE_4.extension[0].q, 'The ecological theater and evolutionary play', '拓展1 英文');
  has(EXERCISE_4.extension[2].q, '青藏铁路', '拓展3 青藏铁路');
  has(EXERCISE_4.extension[2].a, '基因层次', '拓展3 三层次');
}

/* ========================= 38. 本章小结 ========================= */
{
  eq(EVOLUTION_SKELETON.summaryPoints.length, 4, '本章小结 4 条');
  has(EVOLUTION_SKELETON.summaryPoints[0], '化石是直接的证据', '小结1 化石直接');
  has(EVOLUTION_SKELETON.summaryPoints[0], '细胞生物学和分子生物学', '小结1 细胞分子');
  has(EVOLUTION_SKELETON.summaryPoints[1], '可遗传的有利变异', '小结2 有利变异');
  has(EVOLUTION_SKELETON.summaryPoints[1], '逐渐积累', '小结2 逐渐积累');
  has(EVOLUTION_SKELETON.summaryPoints[2], '种群是生物进化的基本单位', '小结3 种群基本单位');
  has(EVOLUTION_SKELETON.summaryPoints[2], '隔离形成新的物种', '小结3 隔离成种');
  has(EVOLUTION_SKELETON.summaryPoints[2], '生物多样性是协同进化的结果', '小结3 多样性协同');
  has(EVOLUTION_SKELETON.summaryPoints[3], '生物进化理论仍在发展', '小结4 仍在发展');
  has(EVOLUTION_SKELETON.summaryNote, '逐字照录', '小结 note 逐字');

  eq(EVOLUTION_SKELETON.goals.length, 4, '发展目标 4 条');
  has(EVOLUTION_SKELETON.goals[0], '传播科学的自然观', '目标1 自然观');
  has(EVOLUTION_SKELETON.goals[1], '尊重自然、顺应自然、保护自然', '目标2 三个自然');
  has(EVOLUTION_SKELETON.goals[2], '耐药菌', '目标3 耐药菌');
  has(EVOLUTION_SKELETON.goals[3], '以怀疑作审视的出发点', '目标4 怀疑出发');
  has(EVOLUTION_SKELETON.goals[3], '以实证为判别的尺度', '目标4 实证尺度');
  has(EVOLUTION_SKELETON.goals[3], '以逻辑作论辩的武器', '目标4 逻辑武器');
  has(EVOLUTION_SKELETON.goalsNote, '逐字照录', '目标 note 逐字');

  eq(Object.keys(EVOLUTION_SKELETON.fourLevels).length, 4, '四层 4 个');
  has(EVOLUTION_SKELETON.skeleton, '化石', '骨架 化石');
  has(EVOLUTION_SKELETON.skeleton, '基因频率', '骨架 基因频率');
  has(EVOLUTION_SKELETON.skeleton, '协同进化', '骨架 协同进化');
  has(EVOLUTION_SKELETON.unitShift, '单位在放大', '骨架 单位放大');
  ok(EVOLUTION_SKELETON.unitShiftInferred === true, '骨架 unitShift 标注推理');
  has(EVOLUTION_SKELETON.key, '种群的基因频率有没有定向改变', '骨架 key 判据');
  eq(Object.keys(EVOLUTION_SKELETON.links).length, 5, '跨章链接 5 条');
  has(EVOLUTION_SKELETON.links.ch5, '原材料', 'links ch5 原材料');
}

/* ========================= 39. 复习与提高 ========================= */
{
  eq(REVIEW_6.choice.length, 4, '复习 选择 4 题');
  eq(REVIEW_6.nonChoice.length, 7, '复习 非选择 7 题');

  const c1 = REVIEW_6.choice[0];
  has(c1.q, '对种群的基因频率没有影响的是', '复习选择1 题干');
  has(c1.caveat, '全部丢失', '复习选择1 caveat 选项丢失');
  eq(c1.answer, null, '复习选择1 答案 null');
  eq(c1.options.length, 4, '复习选择1 4 个占位符');
  ok(c1.options.every((o) => o.label.includes('OCR 中缺失')), '复习选择1 全部标注缺失');

  const c2 = REVIEW_6.choice[1];
  has(c2.q, '生态系统多样性形成的原因', '复习选择2 题干');
  eq(c2.answer, '协同进化', '复习选择2 答案协同进化');

  const c3 = REVIEW_6.choice[2];
  ok(c3.pickWrong === true, '复习选择3 pickWrong');
  eq(c3.answer, '只有有利变异才是进化的原材料', '复习选择3 答案');
  const wc3 = c3.options.filter((o) => !o.correct).length;
  eq(wc3, 1, '复习选择3 只有一个错误项');

  const c4 = REVIEW_6.choice[3];
  ok(c4.pickWrong === true, '复习选择4 pickWrong');
  eq(c4.answer, '提高了繁殖速率', '复习选择4 答案');
  const wc4 = c4.options.filter((o) => !o.correct).length;
  eq(wc4, 1, '复习选择4 只有一个错误项');

  const n1 = REVIEW_6.nonChoice[0];
  eq(n1.chain.length, 6, '非选择1 链条 6 环');
  eq(n1.known.length, 7, '非选择1 已知词 7 个');
  has(n1.caveat, '打散', '非选择1 caveat 打散');

  has(REVIEW_6.nonChoice[1].q, '越高等的生物', '非选择2 高等与适应');
  has(REVIEW_6.nonChoice[2].q, '家养动物', '非选择3 家养动物');
  has(REVIEW_6.nonChoice[3].q, '蟹的体色', '非选择4 蟹体色');
  has(REVIEW_6.nonChoice[4].q, '褐花杓兰', '非选择5 褐花杓兰');
  has(REVIEW_6.nonChoice[4].q, '西藏杓兰', '非选择5 西藏杓兰');
  eq(REVIEW_6.nonChoice[4].sub.length, 2, '非选择5 2 小问');
  has(REVIEW_6.nonChoice[5].q, 'DDT', '非选择6 DDT');
  has(REVIEW_6.nonChoice[5].q, '20 世纪 40 年代', '非选择6 40年代');
  has(REVIEW_6.nonChoice[6].q, '生命本质', '非选择7 生命本质');
  has(REVIEW_6.note, '严重打散', '复习 note 打散');
}

/* ========================= 40. 易错点结构 ========================= */
{
  ok(TRAPS.length >= 70, `易错点数量 >= 70（实际 ${TRAPS.length}）`);
  ok(TRAPS.every((t) => typeof t.q === 'string' && t.q.length > 0), '易错点 q 全为非空字符串');
  ok(TRAPS.every((t) => typeof t.answer === 'boolean'), '易错点 answer 全为布尔');
  ok(TRAPS.every((t) => typeof t.why === 'string' && t.why.length > 0), '易错点 why 全非空');

  const trueCount = TRAPS.filter((t) => t.answer).length;
  const falseCount = TRAPS.filter((t) => !t.answer).length;
  ok(trueCount >= 15, `易错点 正确项 >= 15（实际 ${trueCount}）`);
  ok(falseCount >= 40, `易错点 错误项 >= 40（实际 ${falseCount}）`);

  /* 每条都能被自身精确命中 */
  let allSelf = true;
  TRAPS.forEach((t) => { if (trapOf(t.q) !== t) allSelf = false; });
  ok(allSelf, '每条易错点都能被自身精确命中');
}

/* ========================= 41. 函数 geneFrequencyOf ========================= */
{
  const r = geneFrequencyOf({ AA: 30, Aa: 60, aa: 10 });
  ok(r !== null, 'geneFrequencyOf 教材例 非空');
  eq(r.个体总数, 100, '教材例 个体总数 100');
  eq(r.等位基因总数, 200, '教材例 等位基因总数 200');
  eq(r.A数量, 120, '教材例 A 数量 120');
  eq(r.a数量, 80, '教材例 a 数量 80');
  near(r.基因频率.A, 0.6, 1e-9, '教材例 A 频率 0.6');
  near(r.基因频率.a, 0.4, 1e-9, '教材例 a 频率 0.4');
  eq(r.百分比.A, '60.00%', '教材例 A 百分比字符串');
  near(r.基因型频率.AA, 0.3, 1e-9, '教材例 AA 基因型频率 0.3');

  /* 纯合子也贡献 2 个 */
  const r2 = geneFrequencyOf({ AA: 100, Aa: 0, aa: 0 });
  near(r2.基因频率.A, 1, 1e-9, '全 AA → A 频率 1');

  /* 全杂合 */
  const r3 = geneFrequencyOf({ AA: 0, Aa: 100, aa: 0 });
  near(r3.基因频率.A, 0.5, 1e-9, '全 Aa → A 频率 0.5');

  /* 非法输入 */
  eq(geneFrequencyOf(null), null, 'geneFrequencyOf null → null');
  eq(geneFrequencyOf({ AA: 1, aa: 1 }), null, 'geneFrequencyOf 只两种 → null');
  eq(geneFrequencyOf({ AA: 0, Aa: 0, aa: 0 }), null, 'geneFrequencyOf 全零 → null');
  eq(geneFrequencyOf({ Aa: 1, aA: 1, aa: 1 }), null, 'geneFrequencyOf 两个杂合 → null');
}

/* ========================= 42. 函数 geneFrequencyFromFreqs ========================= */
{
  const r = geneFrequencyFromFreqs({ BB: 0.18, Bb: 0.78, bb: 0.04 });
  ok(r !== null, 'geneFrequencyFromFreqs 瓢虫 非空');
  near(r.基因频率.B, 0.57, 1e-9, '瓢虫 B 频率 0.57');
  near(r.基因频率.b, 0.43, 1e-9, '瓢虫 b 频率 0.43');
  eq(r.百分比.B, '57.00%', '瓢虫 B 百分比');
  eq(r.校验和为1, true, '瓢虫 频率和为 1');

  const r2 = geneFrequencyFromFreqs({ AA: 0.3, Aa: 0.6, aa: 0.1 });
  near(r2.基因频率.A, 0.6, 1e-9, '教材例频率式 A=0.6');

  eq(geneFrequencyFromFreqs(null), null, 'geneFrequencyFromFreqs null → null');
  eq(geneFrequencyFromFreqs({ BB: 1 }), null, 'geneFrequencyFromFreqs 只一种 → null');
}

/* ========================= 43. 函数 hardyWeinbergOf ========================= */
{
  const r = hardyWeinbergOf(0.6);
  ok(r !== null, 'HW 非空');
  near(r.子代基因型频率.AA, 0.36, 1e-9, 'HW AA 0.36');
  near(r.子代基因型频率.Aa, 0.48, 1e-9, 'HW Aa 0.48');
  near(r.子代基因型频率.aa, 0.16, 1e-9, 'HW aa 0.16');
  near(r.子代基因频率.A, 0.6, 1e-9, 'HW 子代 A 频率不变');
  eq(r.子代基因型频率百分比.AA, '36.00%', 'HW AA 百分比字符串');
  eq(r.假设条件.length, 5, 'HW 5 个假设条件');
  has(r.说明, '完全相同', 'HW 说明基因频率不变');

  const r2 = hardyWeinbergOf(0);
  near(r2.子代基因型频率.aa, 1, 1e-9, 'HW p=0 → aa=1');
  const r3 = hardyWeinbergOf(1);
  near(r3.子代基因型频率.AA, 1, 1e-9, 'HW p=1 → AA=1');

  eq(hardyWeinbergOf(-0.1), null, 'HW p<0 → null');
  eq(hardyWeinbergOf(1.1), null, 'HW p>1 → null');
  eq(hardyWeinbergOf('abc'), null, 'HW 非数字 → null');
}

/* ========================= 44. 函数 selectionStep（桦尺蛾） ========================= */
{
  /* 桦尺蛾第1年：SS 10%、Ss 20%、ss 70%；浅色减10%（0.9），黑色增10%（1.1） */
  const r = selectionStep(
    { SS: 0.10, Ss: 0.20, ss: 0.70 },
    { SS: 1.1, Ss: 1.1, ss: 0.9 },
  );
  ok(r !== null, 'selectionStep 桦尺蛾 非空');
  near(r.选择前S频率, 0.20, 1e-9, '桦尺蛾 选择前 S=20%');
  near(r.选择后S频率, 0.23, 0.005, '桦尺蛾 选择后 S≈23%');
  ok(r.方向 === 'S 频率上升', '桦尺蛾 S 频率上升');
  ok(r.S频率变化 > 0, '桦尺蛾 S 变化为正');
  near(r.平均适应度, 0.10 * 1.1 + 0.20 * 1.1 + 0.70 * 0.9, 1e-9, '桦尺蛾 平均适应度');
  near(r.选择后基因型频率.SS, 0.11 / (0.11 + 0.22 + 0.63), 1e-9, '桦尺蛾 选择后 SS');
  near(r.选择后基因型频率.ss, 0.63 / (0.11 + 0.22 + 0.63), 1e-9, '桦尺蛾 选择后 ss');

  /* 无选择 → 频率不变 */
  const r2 = selectionStep({ SS: 0.25, Ss: 0.5, ss: 0.25 }, { SS: 1, Ss: 1, ss: 1 });
  near(r2.选择后S频率, 0.5, 1e-9, '无选择 S 不变');
  eq(r2.方向, 'S 频率不变', '无选择 方向不变');

  /* 反向选择 → S 下降 */
  const r3 = selectionStep({ SS: 0.25, Ss: 0.5, ss: 0.25 }, { SS: 0.8, Ss: 0.8, ss: 1.2 });
  ok(r3.选择后S频率 < 0.5, '反向选择 S 下降');
  eq(r3.方向, 'S 频率下降', '反向选择 方向下降');

  eq(selectionStep(null, { SS: 1, Ss: 1, ss: 1 }), null, 'selectionStep null → null');
  eq(selectionStep({ SS: 0, Ss: 0, ss: 0 }, { SS: 1, Ss: 1, ss: 1 }), null, 'selectionStep 全零 → null');
}

/* ========================= 45. 函数 populationMutantsOf（果蝇） ========================= */
{
  const r = populationMutantsOf(1.3e4, 1e-5, 1e8);
  ok(r !== null, 'populationMutantsOf 果蝇 非空');
  near(r.每代突变数, 2.6e7, 1, '果蝇 每代突变数 2.6×10⁷');
  eq(r.倍性, 2, '果蝇 默认倍性 2');
  has(r.公式, '2.6', '果蝇 公式含 2.6');
  has(r.说明, '二倍体', '果蝇 说明二倍体');

  const r2 = populationMutantsOf(1e4, 1e-5, 1e6);
  near(r2.每代突变数, 2 * 1e4 * 1e-5 * 1e6, 1, '自定义参数计算');

  eq(populationMutantsOf(0, 1e-5, 1e8), null, 'geneCount=0 → null');
  eq(populationMutantsOf(1e4, -1, 1e8), null, 'rate<0 → null');
  eq(populationMutantsOf(1e4, 1e-5, 0), null, 'pop=0 → null');
}

/* ========================= 46. 函数 isSameSpecies ========================= */
{
  const r1 = isSameSpecies({ canInterbreed: false });
  eq(r1.result, false, '不能交配 → 不是同种');
  eq(r1.isolation, '生殖隔离', '不能交配 → 生殖隔离');

  const r2 = isSameSpecies({ canInterbreed: true, offspringFertile: false });
  eq(r2.result, false, '能交配但后代不育 → 不是同种');
  has(r2.why, '骡', '骡 举例');

  const r3 = isSameSpecies({ canInterbreed: true, offspringFertile: true });
  eq(r3.result, true, '能交配且后代可育 → 同种');
  eq(r3.isolation, null, '同种 无隔离');

  const r4 = isSameSpecies({ canInterbreed: true, offspringFertile: true, naturalCondition: false });
  eq(r4.result, null, '非自然状态 → null');

  const r5 = isSameSpecies({});
  eq(r5.result, null, '信息不足 → null');
  eq(r5.需要补充.length, 2, '信息不足 需补充 2 项');
}

/* ========================= 47. 函数 isolationTypeOf ========================= */
{
  const r1 = isolationTypeOf('马和驴交配产生不育的骡');
  eq(r1.type, '生殖隔离', '马驴骡 → 生殖隔离');
  eq(r1.repro, true, '马驴骡 repro true');

  const r2 = isolationTypeOf('两个池塘中的鲤鱼');
  eq(r2.type, '地理隔离', '两池塘鲤鱼 → 地理隔离');
  eq(r2.geo, true, '两池塘 geo true');
  eq(r2.repro, false, '两池塘 repro false');

  const r3 = isolationTypeOf('不同岛屿上的地雀因海洋阻隔而分化，最终不能相互交配');
  eq(r3.type, '地理隔离 + 生殖隔离', '地雀 → 双隔离');
  eq(r3.geo, true, '地雀 geo true');
  eq(r3.repro, true, '地雀 repro true');
  has(r3.necessary, '必要条件', '地雀 必要条件');

  const r4 = isolationTypeOf('');
  eq(r4, null, 'isolationTypeOf 空串 → null');

  const r5 = isolationTypeOf('两只猫毛色不同');
  eq(r5.type, null, '无隔离情境 → type null');
}

/* ========================= 48. 函数 diversityLevelOf ========================= */
{
  eq(diversityLevelOf('同一物种内不同个体之间基因的差异').level, '遗传多样性（基因多样性）', '基因差异 → 遗传多样性');
  eq(diversityLevelOf('一定区域内物种的丰富程度').level, '物种多样性', '物种丰富 → 物种多样性');
  eq(diversityLevelOf('森林、草原、湿地等多种生境类型').level, '生态系统多样性', '生境类型 → 生态系统多样性');
  eq(diversityLevelOf(''), null, 'diversityLevelOf 空串 → null');
  eq(diversityLevelOf(null), null, 'diversityLevelOf null → null');
}

/* ========================= 49. 函数 放射性测年 ========================= */
{
  const h = halfLivesElapsed(0.5);
  near(h.经历半衰期数, 1, 1e-9, '剩 1/2 → 1 个半衰期');

  const h2 = halfLivesElapsed(0.25);
  near(h2.经历半衰期数, 2, 1e-9, '剩 1/4 → 2 个半衰期');

  const h3 = halfLivesElapsed(1);
  near(h3.经历半衰期数, 0, 1e-9, '剩 1 → 0 个半衰期');

  eq(halfLivesElapsed(0), null, '剩 0 → null');
  eq(halfLivesElapsed(1.5), null, '剩 >1 → null');

  /* 14C：7 万年 ≈ 12.2 个半衰期 */
  const a = radioactiveAgeOf(0.00021, 5730);
  ok(a.经历半衰期数 > 12 && a.经历半衰期数 < 13, `14C 7万年 半衰期数在 12~13（实际 ${a.经历半衰期数}）`);
  has(a.说明, '剩余比例越低', '测年 说明 误差');

  /* 238U：45 亿年半衰期，剩 1/2 → 45 亿年 */
  const b = radioactiveAgeOf(0.5, 4.5e9);
  has(b.估算年龄, '亿年', '238U 剩1/2 → 亿年单位');
  near(b.经历半衰期数, 1, 1e-9, '238U 剩1/2 → 1 个半衰期');

  eq(radioactiveAgeOf(0.5, 0), null, 'halfLife=0 → null');
}

/* ========================= 50. 函数 hybridFertilityOf（斑马×驴） ========================= */
{
  /* 斑马 2n=44（22对），驴 2n=62（31对） */
  const r = hybridFertilityOf(44, 62);
  ok(r !== null, 'hybridFertilityOf 斑马驴 非空');
  eq(r.亲本1体细胞, 44, '斑马 2n=44');
  eq(r.亲本1配子, 22, '斑马 配子 22');
  eq(r.亲本2体细胞, 62, '驴 2n=62');
  eq(r.亲本2配子, 31, '驴 配子 31');
  eq(r.杂交后代体细胞, 53, '斑驴兽 2n=53');
  eq(r.是否奇数, true, '斑驴兽 53 是奇数');
  eq(r.亲本染色体数相同, false, '斑马驴 染色体数不同');
  eq(r.可育, false, '斑驴兽 不可育');
  has(r.判据, '奇数条必不育', '判据 奇数必不育');

  /* 同种 → 可育 */
  const r2 = hybridFertilityOf(46, 46);
  eq(r2.杂交后代体细胞, 46, '同种 2n=46');
  eq(r2.是否奇数, false, '同种 46 非奇数');
  eq(r2.可育, true, '同种 → 可育');

  /* 马(64)×驴(62) → 63 */
  const r3 = hybridFertilityOf(64, 62);
  eq(r3.杂交后代体细胞, 63, '骡 2n=63');
  eq(r3.可育, false, '骡 不可育');

  eq(hybridFertilityOf(0, 46), null, 'n1=0 → null');
  ok(hybridFertilityOf(45, 46) !== null && String(hybridFertilityOf(45, 46).说明).includes('偶数'), '奇数输入 → 返回提示对象');
}

/* ========================= 51. 函数 coevolutionTypeOf ========================= */
{
  eq(coevolutionTypeOf('猎豹追捕羚羊').type, '捕食者—被捕食者', '猎豹羚羊 → 捕食');
  eq(coevolutionTypeOf('兰花长花距，蛾有细长口器').type, '传粉者—植物（互利）', '兰花蛾 → 互利');
  eq(coevolutionTypeOf('光合生物释放氧气，大气有了氧').type, '生物—无机环境', '光合造氧 → 无机环境');
  eq(coevolutionTypeOf(''), null, 'coevolutionTypeOf 空串 → null');
  eq(coevolutionTypeOf('石头滚下山').type, null, '无协同情境 → type null');
}

/* ========================= 52. 函数 trapOf ========================= */
{
  eq(trapOf(''), null, 'trapOf 空串 → null');
  eq(trapOf(null), null, 'trapOf null → null');
  eq(trapOf('   '), null, 'trapOf 空白 → null');

  const t = trapOf('化石是研究生物进化最直接、最重要的证据');
  ok(t !== null, 'trapOf 精确命中');
  eq(t.answer, true, 'trapOf 命中项 answer');

  const t2 = trapOf('比较解剖学中结构相似就能证明有共同祖先');
  ok(t2 !== null, 'trapOf 命中同源/同功项');
  eq(t2.answer, false, 'trapOf 命中项 answer false');
}

/* ========================= 53. 跨章一致性 ========================= */
{
  /* 与第5章：突变提供原材料 */
  has(GENE_FREQ_CHANGE.sources, '基因突变、基因重组和染色体变异', '跨章 第5章三来源');
  has(EVOLUTION_SKELETON.links.ch5, '第5章', '跨章 links 明确指向第5章');

  /* 与第1章：分离定律是基因频率的数学基础 */
  has(EVOLUTION_SKELETON.links.ch1, '分离定律', '跨章 ch1 分离定律');
  has(EVOLUTION_SKELETON.links.ch1, '配子比例', '跨章 ch1 配子比例');

  /* 与第2章：减数分裂 */
  has(EVOLUTION_SKELETON.links.ch2, '减数分裂', '跨章 ch2 减数分裂');

  /* 与第3章：DNA 与分子证据 */
  has(EVOLUTION_SKELETON.links.ch3, 'DNA', '跨章 ch3 DNA');

  /* HW 计算与基因频率公式自洽 */
  const gf = geneFrequencyOf({ AA: 30, Aa: 60, aa: 10 });
  const hw = hardyWeinbergOf(gf.基因频率.A);
  near(hw.子代基因频率.A, gf.基因频率.A, 1e-9, '跨函数 HW 子代频率 = 亲代频率');

  /* 桦尺蛾：教材表第2年 S=23%，selectionStep 应给同一量级 */
  const bs = selectionStep({ SS: 0.10, Ss: 0.20, ss: 0.70 }, { SS: 1.1, Ss: 1.1, ss: 0.9 });
  ok(Math.abs(bs.选择后S频率 - 0.23) < 0.005, '跨函数 桦尺蛾 23% 与教材表一致');

  /* 果蝇突变数与教材公式一致 */
  const dm = populationMutantsOf(1.3e4, 1e-5, 1e8);
  const expect = 2 * 1.3e4 * 1e-5 * 1e8;
  near(dm.每代突变数, expect, 1, '跨函数 果蝇突变数 = 2×1.3×10⁴×10⁻⁵×10⁸');

  /* 斑驴兽 53 条与教材 22 对/31 对一致 */
  const bz = hybridFertilityOf(22 * 2, 31 * 2);
  eq(bz.杂交后代体细胞, 22 + 31, '跨函数 斑驴兽 = 22+31');

  /* 13 种地雀与 13 个岛屿 */
  has(GALAPAGOS.scene, '13 种', '跨数据 13 种地雀');
  has(GALAPAGOS.geography.location, '13 个', '跨数据 13 个岛屿');
}

/* ========================= 54. 数据完整性抽查 ========================= */
{
  /* 第1节：四类证据齐全 */
  const types = SECTION1_SUMMARY.evidenceChain.map((e) => e.type);
  ok(types.includes('化石') && types.includes('比较解剖学') && types.includes('胚胎学') && types.includes('细胞和分子水平'), '四类证据齐全');

  /* 第2节：三个要素齐全 */
  ok(!!ADAPTATION && !!LAMARCK && !!NATURAL_SELECTION_MODEL, '第2节 三要素齐全');

  /* 第3节：种群 → 基因频率 → 隔离 → 物种，四环齐全 */
  ok(!!POPULATION && !!GENE_FREQUENCY && !!SPECIES_ISOLATION && !!GALAPAGOS, '第3节 四环齐全');

  /* 第4节：协同进化 + 多样性 + 历程 + 理论发展，四块齐全 */
  ok(!!COEVOLUTION && !!BIODIVERSITY && !!EVOLUTION_HISTORY && !!THEORY_DEVELOPING, '第4节 四块齐全');

  /* 所有 caveat 字段都确实说明缺失，而不是含糊其辞 */
  const caveats = [
    MOLECULAR_EVIDENCE.cytochromeC.caveat,
    HW_CALCULATION.table.note,
    BS_MOTH.table.note,
    EXERCISE_3A.extension[2].caveat,
    REVIEW_6.choice[0].caveat,
    REVIEW_6.choice[1].caveat,
    REVIEW_6.nonChoice[0].caveat,
    REVIEW_6.nonChoice[3].caveat,
    REVIEW_6.note,
  ];
  ok(caveats.every((c) => typeof c === 'string' && c.length > 10), '所有 caveat 均为有效说明文本');

  /* 所有 Inferred 标注都确实标了 */
  const inferredFlags = [
    CHAPTER_OPENING.keyInferred,
    FOSSIL_EVIDENCE.questions[0].inferred,
    MOLECULAR_EVIDENCE.cytochromeC.tableNoteInferred,
    HW_CALCULATION.table.noteInferred,
    ADAPTATION_FORMATION.debate.aInferred,
    SPECIES_ISOLATION.mouseStory.answerInferred,
    EVOLUTION_SKELETON.unitShiftInferred,
  ];
  ok(inferredFlags.every((f) => f === true), '所有推理项均已标注 inferred');

  /* 章节标题一致性 */
  has(SECTION1_OPENING.title, '第1节', '第1节 标题');
  has(SECTION2_OPENING.title, '第2节', '第2节 标题');
  has(SECTION3_OPENING.title, '第3节', '第3节 标题');
  has(SECTION4_OPENING.title, '第4节', '第4节 标题');
  has(CHAPTER_OPENING.title, '第6章', '章 标题');
}

/* ========================= 输出 ========================= */
console.log(`\n第6章《生物的进化》测试结果：${pass} 通过 / ${fail} 失败`);
if (fails.length) {
  console.log('\n失败清单：');
  fails.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exit(1);
}
