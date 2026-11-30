/**
 * bio/hs_heredity_mendel_test.mjs
 * 高中必修2 第1章「遗传因子的发现」验收
 */

import {
  CHAPTER_OPENING, BLENDING_OPENING, MENDEL, PEA_ADVANTAGE, TERMS,
  MONOHYBRID, HYPOTHESIS, SIMULATION, TEST_CROSS, LAW_SEGREGATION,
  HYPOTHETICO_DEDUCTIVE, EXERCISE_1,
  DIHYBRID_OPENING, DIHYBRID, FREE_COMBINATION_HYPOTHESIS,
  DIHYBRID_TEST_CROSS, LAW_INDEPENDENT, WHY_SUCCEED, REDISCOVERY,
  APPLICATION, EXERCISE_2, MENDEL_SKELETON, REVIEW_1, TRAPS,
  crossOf, testCrossOf, selfCrossOf, lawOf, methodStepOf, traitKindOf, trapOf,
} from './hs_heredity_mendel.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, msg) { if (cond) { pass++; } else { fail++; fails.push(msg); } }
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) { ok(String(str).includes(sub), `${msg}（应含「${sub}」）`); }
function hasNot(str, sub, msg) { ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`); }

const PEAS = [['黄色', '绿色'], ['圆粒', '皱粒']];

/* ───────── 1. 章首页 ───────── */
eq(CHAPTER_OPENING.questions.length, 3, '章首页三问');
has(CHAPTER_OPENING.hook, '基因最早的名字就是「遗传因子」', '章首页钩子');
has(CHAPTER_OPENING.poem, '八年耕耘', '章首页小诗');
has(CHAPTER_OPENING.poem, '数学统计', '小诗点到统计');

/* ───────── 2. 融合遗传 ───────── */
eq(BLENDING_OPENING.name, '融合遗传', '融合遗传名称');
has(BLENDING_OPENING.analogy, '蓝墨水和一瓶红墨水', '红蓝墨水比喻');
eq(BLENDING_OPENING.questions.length, 2, '问题探讨两问');
has(BLENDING_OPENING.questions[0].a, '粉红色', '融合遗传推论的答案');
has(BLENDING_OPENING.whyWrong, '白花重新出现', '反驳融合遗传的关键');

/* ───────── 3. 孟德尔 ───────── */
has(MENDEL.years, '1822—1884', '孟德尔生卒年');
has(MENDEL.where, '奥地利', '孟德尔所在');
has(MENDEL.work, '山柳菊', '孟德尔种过山柳菊');
has(MENDEL.title, '遗传学之父', '遗传学之父');
eq(MENDEL.hawkweedFailure.length, 3, '山柳菊失败三条原因');
has(MENDEL.hawkweedFailure[0], '相对性状', '失败原因一：性状');
has(MENDEL.hawkweedFailure[1], '无性生殖', '失败原因二：生殖方式交替');
has(MENDEL.hawkweedFailure[2], '花小', '失败原因三：花小');

/* ───────── 4. 选材 ───────── */
eq(PEA_ADVANTAGE.points.length, 3, '豌豆三大优点');
has(PEA_ADVANTAGE.points[0].detail, '自花传粉', '优点一：自花传粉');
has(PEA_ADVANTAGE.points[0].consequence, '纯种', '自花传粉→纯种');
has(PEA_ADVANTAGE.points[1].detail, '1.5~2.0 m', '高茎高度');
has(PEA_ADVANTAGE.points[1].detail, '0.3 m 左右', '矮茎高度');
has(PEA_ADVANTAGE.contrast, '单性花', '玉米是单性花');
has(PEA_ADVANTAGE.lesson, '任何实验的价值和效用', '孟德尔论选材');

/* ───────── 5. 术语 ───────── */
eq(TERMS.emasculation.steps.length, 3, '人工杂交三步');
has(TERMS.emasculation.steps[0], '去雄', '第一步去雄');
has(TERMS.emasculation.steps[2], '套上纸袋', '第三步套袋');
has(TERMS.parent.male.def, '供应花粉', '父本定义');
has(TERMS.parent.female.def, '接受花粉', '母本定义');
has(TERMS.relativeTrait.def, '同一种性状的不同表现类型', '相对性状定义');
has(TERMS.sevenPairs.count, '34 个', '34 个品种');
has(TERMS.sevenPairs.count, '7 对', '7 对相对性状');
eq(TERMS.sevenPairs.examples.length, 4, '7 对里举了 4 例');

/* ───────── 6. 一对相对性状 ───────── */
eq(MONOHYBRID.f2Count.total, 1064, 'F2 共 1064 株');
eq(MONOHYBRID.f2Count.tall, 787, '787 高茎');
eq(MONOHYBRID.f2Count.short, 277, '277 矮茎');
eq(MONOHYBRID.f2Count.tall + MONOHYBRID.f2Count.short, 1064, '787+277=1064');
has(MONOHYBRID.f2Count.ratio, '3∶1', '性状分离比 3∶1');
has(MONOHYBRID.concepts.dominant.def, 'F1 中显现出来', '显性性状定义');
has(MONOHYBRID.concepts.recessive.trap, '不能表现出来', '隐性性状的坑');
has(MONOHYBRID.concepts.segregation.def, '同时出现显性性状和隐性性状', '性状分离定义');
has(MONOHYBRID.puzzle, '隐而未现', '矮茎在 F1 隐而未现');
eq(MONOHYBRID.otherPairs.ratios.length, 7, '表1-1 七组比例');
has(MONOHYBRID.otherPairs.conclusion, '不是偶然的', '3:1 不是偶然');

/* ───────── 7. 四条假说 ───────── */
eq(HYPOTHESIS.four.length, 4, '四条假说');
has(HYPOTHESIS.four[0].detail, '独立的颗粒', '假说一：颗粒式');
has(HYPOTHESIS.four[0].detail, '既不会相互融合', '假说一：不融合');
has(HYPOTHESIS.four[1].detail, '成对存在', '假说二：成对');
has(HYPOTHESIS.four[2].detail, '配子中只含有每对遗传因子中的一个', '假说三：配子单个');
has(HYPOTHESIS.four[3].detail, '随机的', '假说四：受精随机');
has(HYPOTHESIS.zygosity.homozygote.def, '组成相同', '纯合子定义');
has(HYPOTHESIS.zygosity.heterozygote.def, '组成不同', '杂合子定义');
has(HYPOTHESIS.aheadOfTime, '还没有认识到', '孟德尔超越时代');
has(HYPOTHESIS.aheadOfTime, '染色体的变化', '当时未认识染色体变化');
has(HYPOTHESIS.chain, '1 DD : 2 Dd : 1 dd', '推理链基因型比');

/* ───────── 8. 模拟实验 ───────── */
eq(SIMULATION.keyNumbers.perBucketEach, 10, '每桶每种彩球 10 个');
eq(SIMULATION.keyNumbers.totalPerBucket, 20, '每桶共 20 个');
eq(SIMULATION.keyNumbers.repeats, 30, '重复 30 次');
has(SIMULATION.repeat, '30 次', '重复次数原文');
has(SIMULATION.design.buckets, '雌、雄生殖器官', '两桶代表生殖器官');
has(SIMULATION.design.balls, '雌、雄配子', '彩球代表配子');
eq(SIMULATION.steps.length, 5, '模拟实验五步');
has(SIMULATION.lesson, '把「随机」变成可数的', '模拟实验的启示');

/* ───────── 9. 测交 ───────── */
has(TEST_CROSS.def, '隐性纯合子', '测交定义');
eq(TEST_CROSS.numbers.total, 166, '测交 166 株');
eq(TEST_CROSS.numbers.tall, 87, '87 高茎');
eq(TEST_CROSS.numbers.short, 79, '79 矮茎');
eq(TEST_CROSS.numbers.tall + TEST_CROSS.numbers.short, 166, '87+79=166');
has(TEST_CROSS.result, '1∶1', '测交比 1:1');
has(TEST_CROSS.prediction, '数量比应为 1∶1', '测交预测 1:1');
has(TEST_CROSS.whyRecessiveHomozygote, '掩盖', '为什么用隐性纯合子');
has(TEST_CROSS.whyNeeded, '事后解释', '为什么还要测交');

/* ───────── 10. 分离定律 ───────── */
has(LAW_SEGREGATION.statement, '成对存在，不相融合', '分离定律：成对不相融合');
has(LAW_SEGREGATION.statement, '分别进入不同的配子中', '分离定律：分别进入配子');
has(LAW_SEGREGATION.statement, '随配子遗传给后代', '分离定律：随配子遗传');
eq(LAW_SEGREGATION.threeParts.length, 3, '分离定律三段');
eq(LAW_SEGREGATION.alias, '孟德尔第一定律', '分离定律别名');
has(LAW_SEGREGATION.universality, '普遍性', '分离定律的普遍性');
eq(LAW_SEGREGATION.examples.length, 4, '分离定律四个例子');

/* ───────── 11. 假说—演绎法 ───────── */
has(HYPOTHETICO_DEDUCTIVE.def, '演绎推理', '假说—演绎法定义含演绎');
has(HYPOTHETICO_DEDUCTIVE.def, '再通过实验来检验', '假说—演绎法含检验');
eq(HYPOTHETICO_DEDUCTIVE.steps.length, 5, '五步');
eq(HYPOTHETICO_DEDUCTIVE.steps[0].name, '观察现象，提出问题', '第一步观察提问');
eq(HYPOTHETICO_DEDUCTIVE.steps[2].name, '演绎推理，推出预测', '第三步演绎');
has(HYPOTHETICO_DEDUCTIVE.steps[3].mendel, '87 高 : 79 矮', '第四步实验检验');
has(HYPOTHETICO_DEDUCTIVE.vsInductionAnswer, '总结过去', '归纳法总结过去');
has(HYPOTHETICO_DEDUCTIVE.vsInductionAnswer, '预测未来', '假说演绎法预测未来');
has(HYPOTHETICO_DEDUCTIVE.key, '演绎', '分水岭在演绎');

/* ───────── 12. 第1节练习 ───────── */
eq(EXERCISE_1.concept[0].answer, false, '隐性=不能表现：错');
has(EXERCISE_1.concept[0].why, '隐性纯合子', '隐性纯合子能表现');
eq(EXERCISE_1.concept[1].answer, false, '杂合子自交不出纯合子：错');
eq(EXERCISE_1.choice2.answer, '1/2', '蓝眼孩子概率 1/2');
eq(EXERCISE_1.sheep.answer, '性状分离', '羊的毛色：性状分离');
eq(EXERCISE_1.designTask.given.white, 36, '126 株中 36 白花');
eq(EXERCISE_1.designTask.given.total, 126, '共 126 株');
has(EXERCISE_1.designTask.analysis, '3∶1', '紫白比接近 3:1');

/* ───────── 13. 两对相对性状 ───────── */
eq(DIHYBRID_OPENING.questions.length, 2, '问题探讨两问');
eq(DIHYBRID.f2Count.total, 556, 'F2 共 556 粒');
eq(DIHYBRID.f2Count.yellowRound, 315, '黄圆 315');
eq(DIHYBRID.f2Count.greenRound, 108, '绿圆 108');
eq(DIHYBRID.f2Count.yellowWrinkle, 101, '黄皱 101');
eq(DIHYBRID.f2Count.greenWrinkle, 32, '绿皱 32');
eq(DIHYBRID.f2Count.yellowRound + DIHYBRID.f2Count.greenRound
  + DIHYBRID.f2Count.yellowWrinkle + DIHYBRID.f2Count.greenWrinkle, 556, '315+108+101+32=556');
has(DIHYBRID.f2Count.ratio, '9∶3∶3∶1', 'F2 比 9:3:3:1');
has(DIHYBRID.f2, '绿色圆粒和黄色皱粒', 'F2 出现新组合');
has(DIHYBRID.f1, '黄色圆粒', 'F1 全黄圆');

/* ───────── 14. 拆成单对分析 ───────── */
has(DIHYBRID.decompose.seedShape, '416', '圆粒 416');
has(DIHYBRID.decompose.seedShape, '140', '皱粒 140');
has(DIHYBRID.decompose.cotyledon, '423', '黄色 423');
has(DIHYBRID.decompose.cotyledon, '133', '绿色 133');
eq(315 + 101, 416, '315+101=416 圆粒');
eq(108 + 32, 140, '108+32=140 皱粒');
eq(315 + 108, 423, '315+108=423 黄色');
eq(101 + 32, 133, '101+32=133 绿色');
has(DIHYBRID.decompose.conclusion, '互不干扰', '两对性状互不干扰');
has(DIHYBRID.mathAnswer, '(3∶1) × (3∶1)', '9:3:3:1 = 3:1 的平方');

/* ───────── 15. 自由组合解释 ───────── */
has(FREE_COMBINATION_HYPOTHESIS.symbols.roundWrinkle, 'R、r', '圆皱用 R/r');
has(FREE_COMBINATION_HYPOTHESIS.symbols.yellowGreen, 'Y、y', '黄绿用 Y/y');
has(FREE_COMBINATION_HYPOTHESIS.symbols.parents, 'YYRR', '纯黄圆 YYRR');
has(FREE_COMBINATION_HYPOTHESIS.symbols.parents, 'yyrr', '纯绿皱 yyrr');
has(FREE_COMBINATION_HYPOTHESIS.core, '每对遗传因子彼此分离', '核心：每对分离');
has(FREE_COMBINATION_HYPOTHESIS.core, '不同对的遗传因子可以自由组合', '核心：不同对自由组合');
eq(FREE_COMBINATION_HYPOTHESIS.nineGenotypes.length, 9, '9 种基因型');
eq(FREE_COMBINATION_HYPOTHESIS.fourPhenotypes.length, 4, '4 种表现型');
has(FREE_COMBINATION_HYPOTHESIS.keyNumbers.combos, '16 种', '16 种结合方式');
has(FREE_COMBINATION_HYPOTHESIS.keyNumbers.gameteRatio, '1∶1∶1∶1', '配子比 1:1:1:1');
const bd = FREE_COMBINATION_HYPOTHESIS.breakdown;
eq(bd.reduce((s, x) => s + x.count, 0), 16, '9+3+3+1=16');
eq(bd[0].count, 9, '黄圆 9');
eq(bd[1].count, 3, '黄皱 3');
eq(bd[2].count, 3, '绿圆 3');
eq(bd[3].count, 1, '绿皱 1');
has(bd[0].genotypes, '4 YyRr', '黄圆里 YyRr 占 4');

/* ───────── 16. 两对测交 ───────── */
has(DIHYBRID_TEST_CROSS.design, '隐性纯合子', '两对测交用隐性纯合子');
has(DIHYBRID_TEST_CROSS.prediction, '1∶1∶1∶1', '两对测交预测 1:1:1:1');
has(DIHYBRID_TEST_CROSS.result, '作母本还是作父本', '正反交都与预测相符');
has(DIHYBRID_TEST_CROSS.whyFourTypes, '不掩盖', '为什么用隐性纯合子');

/* ───────── 17. 自由组合定律 ───────── */
eq(LAW_INDEPENDENT.alias, '孟德尔第二定律', '自由组合定律别名');
has(LAW_INDEPENDENT.statement, '分离和组合是互不干扰的', '自由组合定律：互不干扰');
has(LAW_INDEPENDENT.statement, '决定不同性状的遗传因子自由组合', '自由组合定律：自由组合');
eq(LAW_INDEPENDENT.twoParts.length, 2, '自由组合定律两部分');
has(LAW_INDEPENDENT.relationToSegregation, '以分离定律为基础', '以分离定律为基础');
has(LAW_INDEPENDENT.caveat, '非同源染色体', '自由组合的前提');

/* ───────── 18. 成功原因 ───────── */
eq(WHY_SUCCEED.reasons.length, 5, '成功五条原因');
eq(WHY_SUCCEED.reasons[0].name, '选对了材料', '原因一选材');
eq(WHY_SUCCEED.reasons[2].name, '数学统计', '原因三统计');
eq(WHY_SUCCEED.reasons[4].name, '假说—演绎', '原因五假说演绎');
eq(WHY_SUCCEED.discussion.length, 5, '思考讨论五问');
has(WHY_SUCCEED.othersMistake, '许多性状同时作为研究对象', '前人的错误：多性状同时研究');
has(WHY_SUCCEED.othersMistake, '统计学分析', '前人的错误：没统计');

/* ───────── 19. 再发现 ───────── */
has(REDISCOVERY.publish, '1866', '1866 年发表');
has(REDISCOVERY.ignored, '30 多年', '沉寂 30 多年');
has(REDISCOVERY.rediscover, '1900', '1900 年重新发现');
has(REDISCOVERY.johannsen.when, '1909', '1909 年约翰逊');
has(REDISCOVERY.johannsen.what, '基因', '约翰逊提出基因');
eq(REDISCOVERY.newTerms.length, 4, '四个新概念');
has(REDISCOVERY.newTerms[1].def, '生物个体表现出来的性状', '表型定义');
has(REDISCOVERY.newTerms[2].def, '与表型有关的基因组成', '基因型定义');
has(REDISCOVERY.newTerms[3].def, '控制相对性状的基因', '等位基因定义');
eq(REDISCOVERY.phenotypeVsGenotypeAnswer.startsWith('不能'), true, '基因型不能完全决定表型');

/* ───────── 20. 应用 ───────── */
has(APPLICATION.breeding.case.parent1, 'DDTT', '亲本一 DDTT');
has(APPLICATION.breeding.case.parent2, 'ddtt', '亲本二 ddtt');
has(APPLICATION.breeding.case.select, 'DDtt', '选出 DDtt 纯种');
has(APPLICATION.medicine.case.infer, '杂合子', '白化病双亲都是杂合子');
has(APPLICATION.medicine.case.probability, '1/4', '白化病后代概率 1/4');

/* ───────── 21. 第2节练习 ───────── */
eq(EXERCISE_2.concept[0].answer, false, '表型同基因型必同：错');
eq(EXERCISE_2.concept[1].answer, true, '不同性状基因互不干扰：对');
eq(EXERCISE_2.choice2.answer, 'WwDd 和 WWDD', '南瓜表型相同选 C');
eq(EXERCISE_2.choice2.options.length, 4, '南瓜四选项');
eq(EXERCISE_2.choice2.options.filter(o => o.same).length, 1, '只有一个表型相同');
eq(EXERCISE_2.choice3.answer, '自由组合定律是以分离定律为基础的', '孟德尔规律叙述选 A');
eq(EXERCISE_2.extension[0].answer, '1/4 × 3/4 = 3/16', '水稻 F2 抗倒伏抗病 3/16');
eq(EXERCISE_2.extension.length, 3, '拓展应用三题');

/* ───────── 22. 骨架 ───────── */
has(MENDEL_SKELETON.line, '看不见遗传因子', '骨架点出看不见');
has(MENDEL_SKELETON.core, '可数的比例', '核心：可数的比例');
has(MENDEL_SKELETON.coreMeaning, '痕迹', '方法论母题：观察痕迹');
eq(MENDEL_SKELETON.twoLaws.first.ratio, '3∶1（F2）；1∶1（测交）', '分离定律两个比例');
eq(MENDEL_SKELETON.twoLaws.second.ratio, '9∶3∶3∶1（F2）；1∶1∶1∶1（测交）', '自由组合两个比例');
eq(MENDEL_SKELETON.ratios.length, 4, '四个必背比例');
eq(Object.keys(MENDEL_SKELETON.methods).length, 4, '四条方法论');
eq(MENDEL_SKELETON.summaryPoints.length, 5, '本章小结五条（原文四条，首条拆二）');
eq(MENDEL_SKELETON.goals.length, 4, '发展目标四条');
eq(REVIEW_1.choice.length, 5, '复习与提高五道选择题');
eq(REVIEW_1.choice[3].answer, 'Bbdd', '第4题 X 为 Bbdd');
eq(REVIEW_1.nonChoice[0].sub[1].a.split('、')[0], 'AABb', '番茄① 为 AABb');
eq(Object.keys(MENDEL_SKELETON.links).length, 4, '与后续四章接口');

/* ───────── 23. 易错题 ───────── */
ok(TRAPS.length >= 60, `易错题至少 60 道（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每题都有布尔答案');
ok(TRAPS.every(t => typeof t.why === 'string' && t.why.length > 10), '每题理由都够充分');
ok(TRAPS.every(t => t.q && t.q.length > 5), '每题题干非空');
const uniq = new Set(TRAPS.map(t => t.q));
eq(uniq.size, TRAPS.length, '题干无重复');

/* ───────── 24. 查询函数 ───────── */
eq(traitKindOf('一种生物的同一种性状的不同表现类型'), '相对性状', '相对性状识别');
eq(traitKindOf('杂种后代中同时出现显性性状和隐性性状的现象'), '性状分离', '性状分离优先于显性性状');
eq(traitKindOf('孟德尔把 F1 中显现出来的性状，叫作显性性状'), '显性性状', '显性性状识别');
eq(traitKindOf('未显现出来的性状，叫作隐性性状'), '隐性性状', '隐性性状识别');
eq(traitKindOf('今天天气不错'), null, '无关描述返回 null');

eq(lawOf('控制不同性状的遗传因子的分离和组合是互不干扰的'), '自由组合定律', '自由组合定律识别');
eq(lawOf('在形成配子时，成对的遗传因子发生分离'), '分离定律', '分离定律识别');
eq(lawOf('F2 中出现 9∶3∶3∶1 的性状组合比'), '自由组合定律', '9:3:3:1 → 自由组合');
eq(lawOf('一对相对性状的杂交实验中 F2 出现 3∶1'), '分离定律', '3:1 → 分离定律');
eq(lawOf('这是一段无关的话'), null, '无关描述返回 null');

eq(methodStepOf('孟德尔测交实验的结果验证了他的假说'), '得出结论', '得出结论');
eq(methodStepOf('在得到的 166 株后代中，87 株是高茎的'), '实验检验', '实验检验');
eq(methodStepOf('孟德尔根据假说，推出测交后代中高茎与矮茎植株的数量比应为 1∶1'), '演绎推理', '演绎推理');
eq(methodStepOf('孟德尔对分离现象作出的解释是：遗传因子成对存在'), '提出假说', '提出假说');
eq(methodStepOf('观察花园里的豌豆植株，孟德尔发现 F2 中出现了矮茎'), '观察现象，提出问题', '观察提问');

eq(trapOf('隐性性状是指生物体不能表现出来的性状。').answer, false, '查题：隐性性状');
eq(trapOf('测交是让 F1 与显性纯合子杂交。').answer, false, '查题：测交对象');
eq(trapOf('孟德尔统计的 F2 中，高茎 787 株、矮茎 277 株，共 1064 株。').answer, true, '查题：1064');
eq(trapOf('这是一道不存在的题'), null, '查题：未命中返回 null');

/* ───────── 25. 计算：一对相对性状 ───────── */
const m1 = selfCrossOf('Dd', [['高茎', '矮茎']]);
eq(m1.后代数, 4, 'Dd 自交 4 种组合');
eq(m1.表型比, '3∶1', 'Dd 自交表型 3:1');
eq(m1.基因型比, '1∶2∶1', 'Dd 自交基因型 1:2:1');
eq(m1.表型['高茎'], 3, 'Dd 自交高茎 3');
eq(m1.表型['矮茎'], 1, 'Dd 自交矮茎 1');

const t1 = testCrossOf('Dd', [['高茎', '矮茎']]);
eq(t1.表型比, '1∶1', 'Dd 测交 1:1');
eq(t1.配子2.length, 1, '隐性纯合子只产 1 种配子');

const h1 = crossOf('DD', 'dd', [['高茎', '矮茎']]);
eq(h1.后代数, 1, 'DD×dd 只 1 种组合');
eq(h1.表型比, '1', 'DD×dd 全一种表型');
eq(h1.表型['高茎'], 1, 'DD×dd 全高茎');

const h2 = crossOf('DD', 'Dd', [['高茎', '矮茎']]);
eq(h2.表型['高茎'], 2, 'DD×Dd 全高茎');
eq(Object.keys(h2.表型).length, 1, 'DD×Dd 只 1 种表型');

const h3 = crossOf('dd', 'dd', [['高茎', '矮茎']]);
eq(h3.表型['矮茎'], 1, 'dd×dd 全矮茎');

/* ───────── 26. 计算：两对相对性状 ───────── */
const m2 = selfCrossOf('YyRr', PEAS);
eq(m2.后代数, 16, 'YyRr 自交 16 种结合');
eq(Object.keys(m2.基因型).length, 9, 'YyRr 自交 9 种基因型');
eq(Object.keys(m2.表型).length, 4, 'YyRr 自交 4 种表型');
eq(m2.表型比, '9∶3∶3∶1', 'YyRr 自交 9:3:3:1');
eq(m2.表型['黄色圆粒'], 9, '黄圆 9');
eq(m2.表型['黄色皱粒'], 3, '黄皱 3');
eq(m2.表型['绿色圆粒'], 3, '绿圆 3');
eq(m2.表型['绿色皱粒'], 1, '绿皱 1');
eq(m2.基因型['YYRR'], 1, 'YYRR 占 1');
eq(m2.基因型['YyRr'], 4, 'YyRr 占 4');
eq(m2.基因型['yyrr'], 1, 'yyrr 占 1');

const t2 = testCrossOf('YyRr', PEAS);
eq(t2.表型比, '1∶1∶1∶1', 'YyRr 测交 1:1:1:1');
eq(Object.keys(t2.表型).length, 4, 'YyRr 测交 4 种表型');

const p2 = crossOf('YYRR', 'yyrr', PEAS);
eq(p2.后代数, 1, 'YYRR×yyrr 只 1 种');
eq(p2.基因型['YyRr'], 1, 'YYRR×yyrr → 全 YyRr');
eq(p2.表型['黄色圆粒'], 1, 'YYRR×yyrr → 全黄圆');

/* 教材例：小麦抗倒伏（D）易染条锈病（T） */
const WHEAT = [['抗倒伏', '易倒伏'], ['易染条锈病', '抗条锈病']];
const f1w = crossOf('DDTT', 'ddtt', WHEAT);
eq(f1w.基因型['DdTt'], 1, 'DDTT×ddtt → 全 DdTt');
const f2w = crossOf('DdTt', 'DdTt', WHEAT);
eq(f2w.表型['抗倒伏抗条锈病'], 3, 'F2 中抗倒伏抗条锈病 3/16');
eq(f2w.基因型['DDtt'], 1, 'F2 中 DDtt 1/16');
eq(f2w.基因型['Ddtt'], 2, 'F2 中 Ddtt 2/16');
eq(f2w.表型比, '9∶3∶3∶1', '小麦 F2 仍 9:3:3:1');

/* 教材例：水稻高秆（D）抗稻瘟病（R） */
const RICE = [['高秆', '矮秆'], ['抗稻瘟病', '易感稻瘟病']];
const f1r = crossOf('ddrr', 'DDRR', RICE);
eq(f1r.基因型['DdRr'], 1, 'ddrr×DDRR → 全 DdRr');
const f2r = crossOf('DdRr', 'DdRr', RICE);
eq(f2r.表型['矮秆抗稻瘟病'], 3, 'F2 中矮秆抗病 3/16');

/* ───────── 27. 一致性：9:3:3:1 的三种算法互验 ───────── */
const byCross = m2.表型['黄色圆粒'];
const byMath = (3 / 4) * (3 / 4) * 16;
eq(byCross, byMath, '交叉法 9 = 3/4×3/4×16');
const byGeno = 1 + 2 + 2 + 4;
eq(byCross, byGeno, '交叉法 9 = 1+2+2+4');
eq(f2w.表型['抗倒伏抗条锈病'], (3 / 4) * (1 / 4) * 16, '抗倒伏抗锈病 3 = 3/4×1/4×16');

/* ───────── 输出 ───────── */
console.log(`\n${fail === 0 ? '✅ 全部通过' : '❌ 有失败'}：${pass} 断言，${fail} 失败`);
if (fail) {
  console.log('\n失败明细：');
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exit(1);
}
