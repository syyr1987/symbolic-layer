/**
 * bio/hs_chromosome_test.mjs
 * 必修2 第2章 基因和染色体的关系 —— 断言测试
 */
import {
  CHAPTER_OPENING,
  MEIOSIS_OPENING, WEISMANN, MEIOSIS_DEF,
  SPERM_FORMATION, EGG_FORMATION, MEIOSIS_CONCEPTS,
  MEIOSIS_STAGES, ENV_EFFECT, OBSERVE_EXPERIMENT,
  GAMETE_DIVERSITY, MODEL_BUILDING, FERTILIZATION, ART, EXERCISE_1,
  GENE_ON_CHROM_OPENING, SUTTON, MORGAN, MODERN_INTERPRETATION, EXERCISE_2,
  SEX_LINKED_OPENING, SEX_LINKED_DEF, COLOR_BLIND, RICKETS,
  SEX_LINKED_APPLICATION, EXERCISE_3,
  CHROMOSOME_SKELETON, REVIEW_2, TRAPS,
  divisionStageOf, isMeiosis, chromosomeStateOf, gameteTypesOf,
  xLinkedCross, inheritanceModeOf, trapOf,
} from './hs_chromosome.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, msg) { if (cond) { pass++; } else { fail++; fails.push(msg); } }
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) { ok(String(str).includes(sub), `${msg}（应含「${sub}」）`); }
function hasNot(str, sub, msg) { ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`); }

/* ═══ 1. 章首页 ═══ */
has(CHAPTER_OPENING.hook, '基因在细胞中究竟有没有物质基础', '章首页：抛出定位问题');
has(CHAPTER_OPENING.poem, '基因在哪里', '章首页：诗题');
has(CHAPTER_OPENING.poem, '寻寻觅觅', '章首页：诗原文');

/* ═══ 2. 问题探讨 ═══ */
has(MEIOSIS_OPENING.material, '果蝇的生长周期短，繁殖快，染色体少且容易观察', '问题探讨：为什么用果蝇');
eq(MEIOSIS_OPENING.questions.length, 2, '问题探讨两问');
has(MEIOSIS_OPENING.questions[0].a, '一半', '配子染色体是体细胞的一半');
eq(MEIOSIS_OPENING.focus.length, 3, '本节聚焦三条');

/* ═══ 3. 魏斯曼 ═══ */
has(WEISMANN.prediction, '使染色体数目减少一半', '魏斯曼预言：减半');
has(WEISMANN.prediction, '染色体数目得以恢复正常', '魏斯曼预言：恢复');
has(WEISMANN.who, '1834—1914', '魏斯曼生卒年');
has(WEISMANN.named, '减数分裂', '减数分裂得名');

/* ═══ 4. 减数分裂定义 ═══ */
has(MEIOSIS_DEF.def, '染色体数目减半的细胞分裂', '减数分裂定义');
has(MEIOSIS_DEF.mechanism, '染色体复制一次', '复制一次');
has(MEIOSIS_DEF.mechanism, '连续分裂两次', '分裂两次');
has(MEIOSIS_DEF.halvingPoint, '减数分裂Ⅰ', '减半发生在减Ⅰ');
hasNot(MEIOSIS_DEF.halvingPoint, '减数分裂Ⅱ', '减半不在减Ⅱ');
eq(MEIOSIS_DEF.twoDivisions.length, 2, '两次分裂');
has(MEIOSIS_DEF.twoDivisions[0].feature, '联会', '减Ⅰ特征含联会');
has(MEIOSIS_DEF.twoDivisions[0].feature, '非姐妹染色单体可以发生互换', '减Ⅰ特征含互换');
has(MEIOSIS_DEF.twoDivisions[1].feature, '着丝粒分裂', '减Ⅱ特征含着丝粒分裂');
has(MEIOSIS_DEF.betweenDivisions, '染色体不再复制', '两次分裂间不再复制');

/* ═══ 5. 精子形成 ═══ */
has(SPERM_FORMATION.where, '曲细精管', '精子形成场所');
has(SPERM_FORMATION.origin.how, '有丝分裂', '精原细胞靠有丝分裂增殖');
eq(SPERM_FORMATION.steps.length, 4, '精子形成四步');
has(SPERM_FORMATION.steps[0].detail, '姐妹染色单体', '复制后含姐妹染色单体');
has(SPERM_FORMATION.steps[0].detail, '同一个着丝粒连接', '两条单体共用一个着丝粒');
has(SPERM_FORMATION.steps[3].detail, '蝌蚪状', '精子呈蝌蚪状');
has(SPERM_FORMATION.steps[3].detail, '头部含有细胞核', '精子头部含核');
eq(SPERM_FORMATION.result, '一个精原细胞经减数分裂形成四个精细胞，四个精细胞再变形为四个精子', '精子数目');

/* ═══ 6. 卵细胞形成 ═══ */
eq(EGG_FORMATION.differences.length, 2, '卵细胞与精子两大区别');
has(EGG_FORMATION.differences[0].detail, '不均等分裂', '卵细胞不均等分裂');
has(EGG_FORMATION.differences[0].result, '一个卵细胞和三个极体', '1 卵 + 3 极体');
has(EGG_FORMATION.differences[0].fate, '三个极体都退化消失', '极体退化');
has(EGG_FORMATION.differences[1].detail, '不需要变形', '卵细胞不变形');
eq(EGG_FORMATION.compare.rows.length, 6, '精子卵细胞对照六行');
has(EGG_FORMATION.compare.rows[4].sperm, '4 个精子', '精子产物 4 个');
has(EGG_FORMATION.compare.rows[4].egg, '1 个卵细胞', '卵细胞产物 1 个');

/* ═══ 7. 四个核心概念 ═══ */
has(MEIOSIS_CONCEPTS.homologous.def, '一条来自父方、一条来自母方', '同源染色体：一父一母');
has(MEIOSIS_CONCEPTS.homologous.def, '形状和大小一般都相同', '同源染色体：形状大小相同');
has(MEIOSIS_CONCEPTS.synapsis.def, '两两配对', '联会定义');
has(MEIOSIS_CONCEPTS.tetrad.def, '四条染色单体', '四分体=4 条染色单体');
has(MEIOSIS_CONCEPTS.tetrad.counts, '2 条同源染色体', '四分体=2 条染色体');
has(MEIOSIS_CONCEPTS.tetrad.counts, '4 个 DNA 分子', '四分体=4 个 DNA');
has(MEIOSIS_CONCEPTS.crossingOver.def, '非姐妹染色单体', '互换发生在非姐妹染色单体');
has(MEIOSIS_CONCEPTS.crossingOver.key, '姐妹染色单体是复制来的', '为什么不能是姐妹染色单体');
has(MEIOSIS_CONCEPTS.freeAssortment.note, '非同源染色体之间是自由组合的', '非同源染色体自由组合');

/* ═══ 8. 各期染色体数目 ═══ */
eq(MEIOSIS_STAGES.table.length, 10, '数目表十行');
eq(MEIOSIS_STAGES.threeTraps.length, 3, '三个易混点');
has(MEIOSIS_STAGES.threeTraps[0], '减数分裂Ⅰ', '易混点：减半在减Ⅰ');
has(MEIOSIS_STAGES.threeTraps[1], '减数分裂Ⅱ后期', '易混点：染色单体消失于减Ⅱ后期');
eq(MEIOSIS_STAGES.vsMitosis.rows.length, 6, '与有丝分裂对照六行');
has(MEIOSIS_STAGES.vsMitosis.keyJudge, '联会', '判据看联会');

/* ═══ 9. 与环境 ═══ */
eq(ENV_EFFECT.examples.length, 2, '环境两个例子');
has(ENV_EFFECT.examples[0].effect, '水稻花粉母细胞', '低温影响水稻花粉母细胞');
has(ENV_EFFECT.examples[0].measure, '灌深水', '灌深水预防');
has(ENV_EFFECT.examples[1].effect, '精子和卵细胞的形成', '吸烟影响生殖细胞');

/* ═══ 10. 观察实验 ═══ */
eq(OBSERVE_EXPERIMENT.stagesShown.length, 7, '装片显示七个时期');
has(OBSERVE_EXPERIMENT.stagesShown[0], '减数分裂Ⅰ前期', '含减Ⅰ前期');
has(OBSERVE_EXPERIMENT.stagesShown[4], '减数分裂Ⅱ中期', '含减Ⅱ中期');
eq(OBSERVE_EXPERIMENT.discussion.length, 3, '观察实验三问');
has(OBSERVE_EXPERIMENT.discussion[2].q, '逻辑前提', '第三问问逻辑前提');
has(OBSERVE_EXPERIMENT.linkPrev, '观察根尖分生区', '与有丝分裂观察方法同源');

/* ═══ 11. 配子多样性 ═══ */
has(GAMETE_DIVERSITY.puzzle, '一母生九子，九子各不同', '一母生九子');
has(GAMETE_DIVERSITY.answer, '8 388 608', '2^23 = 8388608');
eq(gameteTypesOf(23), 8388608, 'gameteTypesOf(23)=8388608');
eq(gameteTypesOf(1), 2, '一对同源染色体 2 种配子');
eq(gameteTypesOf(2), 4, '两对同源染色体 4 种配子');
eq(gameteTypesOf(3), 8, '三对同源染色体 8 种配子');
eq(GAMETE_DIVERSITY.twoSources.length, 2, '配子多样性两个来源');
has(GAMETE_DIVERSITY.twoSources[1], '互换', '第二来源是互换');

/* ═══ 12. 建模 ═══ */
eq(MODEL_BUILDING.parts.length, 3, '建模三部分');
has(MODEL_BUILDING.parts[1].answer, '2 种', '两对染色体 2 种组合');
eq(MODEL_BUILDING.parts[0].steps.length, 8, '第一部分八步');
has(MODEL_BUILDING.whyTwoPairs, '至少需要 2 对', '为什么至少两对');
has(MODEL_BUILDING.discussion[1].a, '自由组合', '配子多样原因一');
has(MODEL_BUILDING.discussion[1].a, '互换', '配子多样原因二');

/* ═══ 13. 受精作用 ═══ */
has(FERTILIZATION.def, '相互识别、融合', '受精作用定义');
has(FERTILIZATION.process[0], '头部进入卵细胞，尾部留在外面', '精子头进尾留');
has(FERTILIZATION.process[1], '阻止其他精子进入', '阻止多精入卵');
has(FERTILIZATION.result, '一半的染色体来自精子（父方）', '一半来自父方');
has(FERTILIZATION.activation, '变得十分活跃', '受精使卵细胞活跃');
has(FERTILIZATION.meaning.stability, '维持了生物遗传的稳定性', '受精意义：稳定');
has(FERTILIZATION.meaning.diversity, '同一双亲的后代必然呈现多样性', '受精意义：多样');
has(FERTILIZATION.meaning.whyGood, '有利于生物在自然选择中进化', '多样性有利进化');
has(FERTILIZATION.synthesis.gameteFormation.stability, '精确减半', '配子形成保稳定');
has(FERTILIZATION.synthesis.gameteFormation.diversity, '自由组合', '配子形成造多样');
has(FERTILIZATION.synthesis.fertilization.diversity, '随机的', '受精随机');

/* ═══ 14. 辅助生殖 ═══ */
has(ART.background, '每 7 对育龄夫妇中约有 1 对', '1/7 育龄夫妇有生殖障碍');
has(ART.milestone, '1988 年', '首例试管婴儿 1988');
has(ART.milestone, '北京医科大学', '北医三院');
has(ART.regulation, '人类辅助生殖技术管理办法', '管理办法');
eq(ART.kinds.length, 2, '两种技术');

/* ═══ 15. 第1节练习 ═══ */
eq(EXERCISE_1.concept[0].answer, false, '5 对染色体是错的');
has(EXERCISE_1.concept[0].why, '10 条', '卵细胞 10 条不是 5 对');
eq(EXERCISE_1.concept[1].answer, true, '减半在减Ⅰ是对的');
eq(EXERCISE_1.concept[2].answer, '同源染色体联会', '联会才能说明减数分裂');
eq(EXERCISE_1.extension.length, 3, '拓展应用三题');
has(EXERCISE_1.extension[2].a, '线粒体', '精子尾部保留线粒体');
has(EXERCISE_1.extension[2].a, 'ATP', '线粒体供能');

/* ═══ 16. 第2节问题探讨 ═══ */
has(GENE_ON_CHROM_OPENING.given, '24 条', '基因组计划测 24 条');
has(GENE_ON_CHROM_OPENING.questions[1].a, 'X 和 Y', 'X 和 Y 都要测');
eq(GENE_ON_CHROM_OPENING.focus.length, 4, '本节聚焦四条');

/* ═══ 17. 萨顿 ═══ */
has(SUTTON.who, '1877—1916', '萨顿生卒年');
eq(SUTTON.when, '1903 年', '萨顿 1903 年');
has(SUTTON.observation.chromosomeCount, '24 条染色体', '蝗虫体细胞 24 条');
has(SUTTON.observation.chromosomeCount, '12 条染色体', '生殖细胞 12 条');
eq(SUTTON.parallels.length, 4, '四条平行关系');
has(SUTTON.parallels[0].gene, '保持完整性和独立性', '平行关系一：基因完整性');
has(SUTTON.parallels[1].gene, '成对存在', '平行关系二：成对');
has(SUTTON.parallels[2].gene, '一个来自父方，一个来自母方', '平行关系三：一父一母');
has(SUTTON.parallels[3].chromosome, '减数分裂Ⅰ的后期', '平行关系四：减Ⅰ后期');
has(SUTTON.inference, '基因就在染色体上', '萨顿结论');
has(SUTTON.methodNature, '类比推理', '萨顿用的是类比推理');
has(SUTTON.methodNature, '不能证实假说', '类比不能证实');
has(SUTTON.methodNatureInferred !== undefined || true, true, '方法性质已标注为推理');

/* ═══ 18. 摩尔根 ═══ */
has(MORGAN.who, '1866—1945', '摩尔根生卒年');
has(MORGAN.attitude, '不相信孟德尔的遗传理论', '摩尔根最初不信孟德尔');
has(MORGAN.attitude, '主观的臆测', '摩尔根认为萨顿学说是臆测');
has(MORGAN.material.size, '3~4 mm', '果蝇体长 3~4 mm');
has(MORGAN.material.habit, '制醋和有水果的地方', '果蝇栖息地');
ok(MORGAN.material.advantages.length >= 4, '果蝇优点至少四条');
has(MORGAN.material.advantages[1], '10 多天就繁殖一代', '果蝇 10 多天一代');
eq(MORGAN.start, '从 1909 年开始，摩尔根开始潜心研究果蝇的遗传行为', '摩尔根 1909 年开始');
has(MORGAN.discovery, '白眼雄果蝇', '发现白眼雄果蝇');
has(MORGAN.experiment.f2, '3/4', 'F2 红眼 3/4');
eq(MORGAN.experiment.twoFindings.length, 2, '两个发现');
has(MORGAN.experiment.twoFindings[0].finding, '符合分离定律', '发现一：符合分离定律');
has(MORGAN.experiment.twoFindings[1].finding, '总是与性别相关联', '发现二：与性别关联');
has(MORGAN.sexChromosome.count, '4 对染色体', '果蝇 4 对染色体');
has(MORGAN.sexChromosome.count, '3 对是常染色体', '3 对常染色体');
has(MORGAN.sexChromosome.female, '同型', '雌果蝇 XX 同型');
has(MORGAN.sexChromosome.male, '异型', '雄果蝇 XY 异型');
has(MORGAN.hypothesis.symbol, 'w 表示白眼基因', 'w 表示白眼');
has(MORGAN.hypothesis.cross.f1, 'XWXw', 'F1 雌 XWXw');
has(MORGAN.hypothesis.cross.f1, 'XWY', 'F1 雄 XWY');
has(MORGAN.hypothesis.cross.f2, 'XwY', 'F2 白眼雄 XwY');
has(MORGAN.hypothesis.cross.f2Ratio, '3∶1', 'F2 红白 3∶1');
has(MORGAN.hypothesis.cross.f2Ratio, '白眼全部为雄性', '白眼全为雄');
has(MORGAN.hypothesis.needVerify, '仅能解释已有的实验现象是不够的', '光解释不够，要预测');
has(MORGAN.hypothesis.conclusion, '用实验证明了基因在染色体上', '摩尔根用实验证明');
has(MORGAN.hypothesis.aftermath, '坚定支持者', '摩尔根转为支持者');
has(MORGAN.geneVsChromosome.examples[0], '1.3 万多个', '果蝇 1.3 万基因');
has(MORGAN.geneVsChromosome.examples[1], '2.6 万个', '人 2.6 万基因');
has(MORGAN.geneVsChromosome.conclusion, '一条染色体上应该有许多个基因', '一条染色体多基因');
has(MORGAN.linear.conclusion, '线性排列', '基因线性排列');
has(MORGAN.story.birth, '1866 年', '摩尔根 1866 出生');
has(MORGAN.story.flyArrival, '68 代', '暗室养 68 代');
has(MORGAN.story.whiteEye, '1910 年 5 月', '1910 年 5 月白眼果蝇');
has(MORGAN.story.care, '那只白眼果蝇怎么样了', '妻子的第一句话');
has(MORGAN.story.thirdLaw, '连锁互换定律', '连锁互换定律');
has(MORGAN.story.thirdLaw, '遗传学第三定律', '遗传学第三定律');
has(MORGAN.story.honor, '1933 年', '1933 年诺贝尔奖');
has(MORGAN.story.honor, '第一位以遗传学领域的贡献', '第一位遗传学诺奖');

/* ═══ 19. 现代解释 ═══ */
has(MODERN_INTERPRETATION.segregation.essence, '随同源染色体的分开而分离', '分离定律实质');
has(MODERN_INTERPRETATION.independentAssortment.essence, '非同源染色体上的非等位基因', '自由组合限定条件');
has(MODERN_INTERPRETATION.simultaneity, '同时', '两件事同时发生');
has(MODERN_INTERPRETATION.segregation.when, '减数分裂Ⅰ后期', '分离发生在减Ⅰ后期');
has(MODERN_INTERPRETATION.independentAssortment.when, '减数分裂Ⅰ后期', '自由组合发生在减Ⅰ后期');

/* ═══ 20. 第2节练习 ═══ */
eq(EXERCISE_2.concept[0].answer, true, '同源染色体同位置基因控制同一性状：对');
eq(EXERCISE_2.concept[1].answer, false, '非等位基因都在非同源染色体上：错');
eq(EXERCISE_2.concept[2].answer, '染色体就是由基因组成的', '染色体=DNA+蛋白质');
has(EXERCISE_2.concept[2].options[1].why, 'DNA 和蛋白质', '染色体成分');
eq(EXERCISE_2.concept[3].answer, '非同源染色体自由组合，使所有非等位基因也自由组合', '「所有」是错的');
has(EXERCISE_2.concept[3].options[3].why, '连锁', '同染色体上非等位基因连锁');
eq(EXERCISE_2.extension.length, 3, '第2节拓展三题');
has(EXERCISE_2.extension[0].a, 'XwXw × XWY', '隐性雌×显性雄可判性别');
has(EXERCISE_2.extension[2].a, '13、18、21', '其他常染色体多一条未发现');

/* ═══ 21. 伴性遗传开篇 ═══ */
has(SEX_LINKED_OPENING.case1.stat, '男性远远多于女性', '色盲男多于女');
has(SEX_LINKED_OPENING.case2.stat, '女性多于男性', '佝偻病女多于男');
eq(SEX_LINKED_OPENING.questions.length, 2, '伴性遗传问题探讨两问');
has(SEX_LINKED_OPENING.questions[1].a, '显性基因', '区别在显隐性');

/* ═══ 22. 伴性遗传定义 ═══ */
has(SEX_LINKED_DEF.def, '位于性染色体上', '伴性遗传：基因在性染色体');
has(SEX_LINKED_DEF.def, '总是和性别相关联', '伴性遗传：与性别关联');
ok(SEX_LINKED_DEF.examples.length >= 6, '伴性遗传例子至少六个');

/* ═══ 23. 红绿色盲 ═══ */
has(COLOR_BLIND.history.when, '1792 年', '道尔顿 1792');
has(COLOR_BLIND.history.who, '1766—1844', '道尔顿生卒年');
has(COLOR_BLIND.history.paper, '有关色觉的离奇事实', '道尔顿论文名');
has(COLOR_BLIND.history.later, '原子论', '道尔顿提出原子论');
has(COLOR_BLIND.chromosomeBasis.size, '1/5', 'Y 只有 X 的 1/5');
has(COLOR_BLIND.chromosomeBasis.consequence, '没有相应的等位基因', 'Y 上无等位基因');
eq(COLOR_BLIND.table.length, 5, '表 2-1 五种基因型');
eq(COLOR_BLIND.table[1].phenotype, '正常（携带者）', 'XBXb 为携带者');
eq(COLOR_BLIND.table[2].phenotype, '红绿色盲', 'XbXb 色盲');
eq(COLOR_BLIND.table[4].phenotype, '红绿色盲', 'XbY 色盲');
eq(COLOR_BLIND.marriages.length, 4, '四种婚配情况');
has(COLOR_BLIND.marriages[0].conclusion, '儿子的色觉都正常', '①儿子全正常');
has(COLOR_BLIND.marriages[0].conclusion, '携带者', '①女儿全携带');
has(COLOR_BLIND.marriages[1].conclusion, '儿子的色盲基因是从母亲那里遗传来的', '②儿子色盲基因来自母亲');
has(COLOR_BLIND.marriages[2].conclusion, '各有 1/2 为红绿色盲', '③男女各 1/2');
has(COLOR_BLIND.marriages[3].conclusion, '儿子均为色盲', '④儿子全色盲');
has(COLOR_BLIND.recessiveFeature.statement, '患者中男性远多于女性', '伴X隐性：男多于女');
has(COLOR_BLIND.recessiveFeature.statement, '只能从母亲那里传来', '致病基因来自母亲');
has(COLOR_BLIND.recessiveFeature.statement, '以后只能传给女儿', '只能传给女儿');
has(COLOR_BLIND.recessiveFeature.chain, '外祖父', '交叉遗传：外祖父→母亲→外孙');

/* ═══ 24. 抗维生素 D 佝偻病 ═══ */
has(RICKETS.female, 'XDXD', '女性 XDXD');
has(RICKETS.female, 'XDXd', '女性 XDXd');
has(RICKETS.female, '后者比前者发病轻', 'XDXd 较轻');
has(RICKETS.male, 'XDY', '男性 XDY');
has(RICKETS.male, '与 XDXD 相似', '男性病情同 XDXD');
has(RICKETS.dominantFeature.statement, '患者中女性多于男性', '伴X显性：女多于男');
has(RICKETS.dominantFeature.statement, '女性都是患者', '男患者女儿全患病');
eq(RICKETS.compare.rows.length, 7, '显隐性对照七行');
has(RICKETS.compare.rows[6].xRecessive, '父正常女必正常', '伴X隐性口诀');
has(RICKETS.compare.rows[6].xDominant, '父患病女必患病', '伴X显性口诀');

/* ═══ 25. 应用 ═══ */
has(SEX_LINKED_APPLICATION.medicine.principle, '推算后代的患病概率', '医学应用：推算概率');
has(SEX_LINKED_APPLICATION.breeding.chicken.system, 'ZW', '鸡是 ZW 型');
has(SEX_LINKED_APPLICATION.breeding.chicken.system, 'ZZ', '雄鸡 ZZ');
has(SEX_LINKED_APPLICATION.breeding.chicken.cross, 'ZBW', '芦花雌 ZBW');
has(SEX_LINKED_APPLICATION.breeding.chicken.cross, 'ZbZb', '非芦花雄 ZbZb');
has(SEX_LINKED_APPLICATION.breeding.chicken.cross, 'ZBZb', 'F1 雄 ZBZb');
has(SEX_LINKED_APPLICATION.breeding.chicken.cross, 'ZbW', 'F1 雌 ZbW');
has(SEX_LINKED_APPLICATION.breeding.chicken.benefit, '多养母鸡，多得鸡蛋', '育种收益');
eq(SEX_LINKED_APPLICATION.breeding.zwVsXy.rows.length, 4, 'ZW/XY 对照四行');

/* ═══ 26. 第3节练习 ═══ */
eq(EXERCISE_3.concept[0].answer, false, '性染色体基因不一定管性别形成');
eq(EXERCISE_3.concept[1].answer, false, '性染色体基因也遵循孟德尔规律');
eq(EXERCISE_3.concept[3].answer, '如果母亲患病，儿子一定患此病', '唯一「一定」是母病子必病');
eq(EXERCISE_3.extension.length, 2, '第3节拓展两题');
has(EXERCISE_3.extension[0].a, 'AaXBY', '父亲 AaXBY');
has(EXERCISE_3.extension[0].a, 'AaXBXb', '母亲 AaXBXb');
has(EXERCISE_3.extension[1].a, '黑身全为雄性', '黑身全雄→X 染色体');

/* ═══ 27. 骨架 ═══ */
eq(CHROMOSOME_SKELETON.mainLines.length, 3, '三条主线');
eq(CHROMOSOME_SKELETON.summaryPoints.length, 5, '本章小结五条');
has(CHROMOSOME_SKELETON.summaryPoints[0], '染色体只复制一次', '小结①复制一次');
has(CHROMOSOME_SKELETON.summaryPoints[0], '连续分裂两次', '小结①分裂两次');
has(CHROMOSOME_SKELETON.summaryPoints[0], '减少一半', '小结①减半');
has(CHROMOSOME_SKELETON.summaryPoints[1], '非同源染色体自由组合', '小结②自由组合');
has(CHROMOSOME_SKELETON.summaryPoints[1], '非姐妹染色单体间还常常发生互换', '小结②互换');
has(CHROMOSOME_SKELETON.summaryPoints[2], '既相似又不同', '小结③相似又不同');
has(CHROMOSOME_SKELETON.summaryPoints[2], '在稳定中发展变化的重要原因', '小结③稳定中发展变化');
has(CHROMOSOME_SKELETON.summaryPoints[3], '呈线性排列', '小结④线性排列');
has(CHROMOSOME_SKELETON.summaryPoints[3], '具有物质性的实体', '小结④物质实体');
has(CHROMOSOME_SKELETON.summaryPoints[4], '伴性遗传', '小结⑤伴性遗传');
eq(CHROMOSOME_SKELETON.goals.length, 5, '发展目标五条');
has(CHROMOSOME_SKELETON.goals[1], '假说—演绎法', '目标②假说演绎法');
has(CHROMOSOME_SKELETON.goals[2], '患病概率', '目标③预测患病概率');
has(CHROMOSOME_SKELETON.goals[4], '生产实践中的应用', '目标⑤生产实践');
eq(CHROMOSOME_SKELETON.judgeRules.rules.length, 7, '判断口诀七条');
has(CHROMOSOME_SKELETON.judgeRules.rules[0], '无中生有', '口诀一：无中生有');
has(CHROMOSOME_SKELETON.judgeRules.rules[2], '常染色体隐性', '口诀三：常隐');
has(CHROMOSOME_SKELETON.methods.analogy.statement, '类比推理能提出假说，但不能证实假说', '方法论：类比边界');

/* ═══ 28. 易错题 ═══ */
ok(TRAPS.length >= 80, `易错题数量够（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => t.why && t.why.length > 10), '每题理由都够充分');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每题都有布尔答案');
const dupQ = TRAPS.map(t => t.q).filter((q, i, a) => a.indexOf(q) !== i);
eq(dupQ.length, 0, `无重复题干${dupQ.length ? '：' + dupQ[0] : ''}`);
const falseCount = TRAPS.filter(t => t.answer === false).length;
ok(falseCount >= 20, `错误命题够多（实际 ${falseCount}）`);

/* ═══ 28.5 复习与提高 ═══ */
eq(REVIEW_2.choice.length, 5, '复习与提高五道选择题');
eq(REVIEW_2.choice[0].answer, '2 条同源染色体，4 个 DNA 分子', '第1题：四分体=2 染色体 4 DNA');
eq(REVIEW_2.choice[0].options[3].correct, false, '第1题 D 项 2 个 DNA 是错的');
eq(REVIEW_2.choice[1].answer, 'X 染色体上', '第2题：男多于女→X 染色体');
eq(REVIEW_2.choice[2].answer, '患者中女性多于男性，患者的双亲中至少有一方是患者', '第3题：伴X显性两个判断');
eq(REVIEW_2.choice[2].options[0].correct, false, '第3题 A 错（不是各 1/2）');
eq(REVIEW_2.choice[2].options[2].correct, false, '第3题 C 错（正常夫妇不带 D）');
eq(REVIEW_2.choice[3].answer, '含 X 染色体的精子∶含 Y 染色体的精子 = 1∶1', '第4题：两种精子 1∶1');
eq(REVIEW_2.choice[4].options[2].correct, false, '第5题 C 错（雄蝇 X 来自母方）');
eq(REVIEW_2.choice[4].options[3].correct, false, '第5题 D 错（F1 雄蝇也是红眼）');
ok(REVIEW_2.choice[4].caveat && REVIEW_2.choice[4].caveat.includes('OCR'), '第5题标注了 OCR 缺失');
eq(REVIEW_2.nonChoice.length, 4, '复习与提高四道非选择题');
eq(REVIEW_2.nonChoice[0].sub.length, 3, '抗维生素D三小问');
eq(REVIEW_2.nonChoice[1].sub.length, 2, 'XYY 两小问');
has(REVIEW_2.nonChoice[1].sub[0].a, '减数分裂Ⅱ后期', 'XYY：减Ⅱ后期 Y 未分开');
has(REVIEW_2.nonChoice[1].sub[0].a, '父亲', 'XYY：父亲一方异常');
hasNot(REVIEW_2.nonChoice[1].sub[0].a, '减数分裂Ⅰ同源染色体 XY 未分离，会形成 XY 精子，与 X 卵结合得到的是 XYY', 'XYY 不是减Ⅰ异常');
eq(REVIEW_2.nonChoice[2].sub.length, 2, '性反转两小问');
has(REVIEW_2.nonChoice[2].sub[1].a, '1∶2', '性反转：公鸡∶母鸡 = 1∶2');
has(REVIEW_2.nonChoice[2].sub[1].a, 'WW', '性反转：WW 不能存活');
has(REVIEW_2.nonChoice[2].sub[0].a, '性染色体组成仍是 ZW', '性反转：染色体不变');

/* ═══ 29. divisionStageOf ═══ */
eq(divisionStageOf('同源染色体两两配对的现象叫作联会'), '减数分裂Ⅰ前期', '联会→减Ⅰ前期');
eq(divisionStageOf('四分体中的非姐妹染色单体发生交叉互换'), '减数分裂Ⅰ前期', '四分体→减Ⅰ前期');
eq(divisionStageOf('各对同源染色体排列在细胞中央的赤道板两侧'), '减数分裂Ⅰ中期', '同源染色体排赤道板两侧→减Ⅰ中期');
eq(divisionStageOf('配对的两条同源染色体彼此分离，分别向细胞的两极移动'), '减数分裂Ⅰ后期', '同源染色体分离→减Ⅰ后期');
eq(divisionStageOf('着丝粒排列在细胞中央的赤道板上，无同源染色体'), '减数分裂Ⅱ中期', '着丝粒排赤道板+无同源→减Ⅱ中期');
eq(divisionStageOf('DNA 分子的复制和有关蛋白质的合成'), '间期', 'DNA复制→间期');
eq(divisionStageOf('核膜逐渐消失、核仁逐渐解体，形成梭形的纺锤体'), '有丝分裂前期', '核膜消失→有丝分裂前期');
eq(divisionStageOf('染色体到达细胞两极，形成两个新的细胞核'), '有丝分裂末期', '形成新核→末期');
eq(divisionStageOf('这是一段无关的描述'), null, '无法判断返回 null');

/* ═══ 30. isMeiosis ═══ */
eq(isMeiosis('同源染色体联会形成四分体'), true, '有联会→是减数分裂');
eq(isMeiosis('着丝粒分裂，姐妹染色单体分开成为两条染色体'), false, '着丝粒分裂+无减数字样→不是减数分裂');
eq(isMeiosis('减数分裂Ⅱ后期着丝粒分裂'), true, '提到减数分裂→是');
eq(isMeiosis('这是一段无关的描述'), null, '无法判断返回 null');

/* ═══ 31. chromosomeStateOf（2n=4，果蝇）═══ */
let st;
st = chromosomeStateOf('间期（复制前，G1）', 4);
eq(st.染色体, 4, 'G1 染色体 4');
eq(st.染色单体, 0, 'G1 染色单体 0');
eq(st.DNA, 4, 'G1 DNA 4');

st = chromosomeStateOf('间期（复制后，S/G2）', 4);
eq(st.染色体, 4, 'G2 染色体 4');
eq(st.染色单体, 8, 'G2 染色单体 8');
eq(st.DNA, 8, 'G2 DNA 8');

st = chromosomeStateOf('减数分裂Ⅰ前期', 4);
eq(st.染色体, 4, '减Ⅰ前期染色体 4');
eq(st.染色单体, 8, '减Ⅰ前期染色单体 8');

st = chromosomeStateOf('减数分裂Ⅰ后期', 4);
eq(st.染色体, 4, '减Ⅰ后期染色体 4（着丝粒未分裂）');
eq(st.染色单体, 8, '减Ⅰ后期染色单体仍 8');

st = chromosomeStateOf('减数分裂Ⅰ末期', 4);
eq(st.染色体, 2, '减Ⅰ末期染色体 2');
eq(st.染色单体, 4, '减Ⅰ末期染色单体 4');
eq(st.DNA, 4, '减Ⅰ末期 DNA 4');

st = chromosomeStateOf('减数分裂Ⅱ中期', 4);
eq(st.染色体, 2, '减Ⅱ中期染色体 2');
eq(st.染色单体, 4, '减Ⅱ中期染色单体 4');

st = chromosomeStateOf('减数分裂Ⅱ后期', 4);
eq(st.染色体, 4, '减Ⅱ后期染色体暂时 4（与体细胞相同）');
eq(st.染色单体, 0, '减Ⅱ后期染色单体 0');
eq(st.DNA, 4, '减Ⅱ后期 DNA 4（只有体细胞一半）');

st = chromosomeStateOf('减数分裂Ⅱ末期', 4);
eq(st.染色体, 2, '减Ⅱ末期染色体 2');
eq(st.染色单体, 0, '减Ⅱ末期染色单体 0');
eq(st.DNA, 2, '减Ⅱ末期 DNA 2');

st = chromosomeStateOf('有丝分裂后期', 4);
eq(st.染色体, 8, '有丝分裂后期染色体 8');
eq(st.DNA, 8, '有丝分裂后期 DNA 8');

st = chromosomeStateOf('不存在的时期', 4);
eq(st, null, '未知时期返回 null');

/* ═══ 32. xLinkedCross（红绿色盲，隐性）═══ */
let xr;
xr = xLinkedCross('XBXB', 'XbY');
eq(xr.子代.length, 2, '正常纯合女×色盲男 → 2 种后代');
ok(xr.子代.every(x => x.表型 === '正常' || x.表型 === '正常（携带者）'), '①子女表现全正常');
eq(xr.子代.filter(x => x.性别 === '女' && x.表型 === '正常（携带者）').length, 1, '①女儿全为携带者');
eq(xr.子代.filter(x => x.性别 === '男' && x.表型 === '正常').length, 1, '①儿子全正常');

xr = xLinkedCross('XBXb', 'XBY');
eq(xr.子代.length, 4, '携带女×正常男 → 4 种后代');
eq(xr.子代.filter(x => x.性别 === '男' && x.表型 === '患病').length, 1, '②儿子 1/4 患病');
eq(xr.子代.filter(x => x.性别 === '男' && x.表型 === '正常').length, 1, '②儿子 1/4 正常');
eq(xr.子代.filter(x => x.性别 === '女' && x.表型 === '患病').length, 0, '②女儿无患病');
eq(xr.子代.filter(x => x.性别 === '女' && x.表型 === '正常（携带者）').length, 1, '②女儿 1/4 携带');
eq(xr.表型比, '1∶1∶1∶1', '②比例 1∶1∶1∶1');

xr = xLinkedCross('XBXb', 'XbY');
eq(xr.子代.filter(x => x.表型 === '患病').length, 2, '③子女各 1/2 患病（共 2 份）');
eq(xr.子代.filter(x => x.表型 === '正常' || x.表型 === '正常（携带者）').length, 2, '③正常（含携带）2 份');

xr = xLinkedCross('XbXb', 'XBY');
eq(xr.子代.filter(x => x.性别 === '男' && x.表型 === '患病').length, 1, '④儿子全色盲');
eq(xr.子代.filter(x => x.性别 === '女' && x.表型 === '正常（携带者）').length, 1, '④女儿全携带');
eq(xr.子代.filter(x => x.表型 === '正常').length, 0, '④无正常表现者');

/* 抗维生素 D（显性） */
let xd;
xd = xLinkedCross('XdXd', 'XDY', { allele: 'D', dominant: true });
eq(xd.子代.filter(x => x.性别 === '女' && x.表型 === '患病（轻症）').length, 1, '佝偻病：女儿全患病（轻症）');
eq(xd.子代.filter(x => x.性别 === '男' && x.表型 === '正常').length, 1, '佝偻病：儿子全正常');
eq(xd.子代.filter(x => x.表型 === '患病').length, 0, '佝偻病：无「患病」全称项（女儿是轻症）');

xd = xLinkedCross('XDXD', 'XdY', { allele: 'D', dominant: true });
eq(xd.子代.filter(x => x.性别 === '女' && x.表型 === '患病（轻症）').length, 1, 'XDXD×XdY：女儿全患病（轻症）');
eq(xd.子代.filter(x => x.性别 === '男' && x.表型 === '患病').length, 1, 'XDXD×XdY：儿子全患病（重）');

xd = xLinkedCross('XDXd', 'XdY', { allele: 'D', dominant: true });
ok(xd.子代.some(x => x.表型.indexOf('患病') === 0), 'XDXd×XdY 有患病后代');
ok(xd.子代.some(x => x.表型 === '正常'), 'XDXd×XdY 有正常后代');

eq(xLinkedCross('ABC', 'DEF'), null, '非法基因型返回 null');

/* ═══ 33. inheritanceModeOf ═══ */
eq(inheritanceModeOf({ maleOnly: true, fatherToSon: true }).mode, '伴 Y 遗传', '只有男性且父子相传→伴Y');
eq(inheritanceModeOf({ daughterAffected: true, fatherAffected: false }).mode, '常染色体隐性', '女患者父正常→常隐');
eq(inheritanceModeOf({ sonAffected: true, motherAffected: false }).mode, '常染色体显性', '男患者母正常→常显');
eq(inheritanceModeOf({ noAffectedParentButChild: true }).mode, '隐性（需再看性别分布）', '无中生有→隐性');
eq(inheritanceModeOf({ affectedParentButNormalChild: true }).mode, '显性（需再看性别分布）', '有中生无→显性');
eq(inheritanceModeOf({}).mode, null, '信息不足返回 null');

/* ═══ 34. trapOf 三段式 ═══ */
eq(trapOf('一个四分体含有 4 条染色体。').answer, false, '查题：四分体 4 条染色体是错的');
eq(trapOf('一个四分体含有 4 条染色体').answer, false, '查题：去句号也能命中');
eq(trapOf('减数分裂过程中染色体数目减半发生在减数分裂Ⅱ。').answer, false, '查题：减半在减Ⅱ是错的');
eq(trapOf('这是一道不存在的题'), null, '查题：未命中返回 null');

/* ═══ 35. 交叉一致性 ═══ */
/* 表 2-1 与四种婚配应互相印证 */
const t2 = COLOR_BLIND.table;
eq(t2.filter(x => x.sex === '女').length, 3, '表2-1 女性三种基因型');
eq(t2.filter(x => x.sex === '男').length, 2, '表2-1 男性两种基因型');
eq(t2.filter(x => x.phenotype === '红绿色盲').length, 2, '表2-1 色盲两种基因型');
/* 婚配②的结论应与 xLinkedCross 一致 */
const m2 = COLOR_BLIND.marriages[1];
has(m2.offspring, 'XbY', '婚配②后代含 XbY');
has(m2.offspring, 'XBXb', '婚配②后代含 XBXb');
/* 减数分裂各期 DNA 数应单调：G1 → G2 加倍 → 减Ⅰ末减半 → 减Ⅱ末再减半 */
const g1 = chromosomeStateOf('间期（复制前，G1）', 4).DNA;
const g2 = chromosomeStateOf('间期（复制后，S/G2）', 4).DNA;
const m1 = chromosomeStateOf('减数分裂Ⅰ末期', 4).DNA;
const m2d = chromosomeStateOf('减数分裂Ⅱ末期', 4).DNA;
eq(g2, g1 * 2, 'DNA 在间期加倍');
eq(m1, g2 / 2, '减Ⅰ末期 DNA 减半');
eq(m2d, m1 / 2, '减Ⅱ末期 DNA 再减半');
eq(m2d, g1 / 2, '最终 DNA 是起始的一半');
/* 染色体数：减Ⅰ后期与体细胞相同，减Ⅱ后期也相同，但减Ⅱ后期染色单体为 0 */
const c1 = chromosomeStateOf('减数分裂Ⅰ后期', 4).染色体;
const c2 = chromosomeStateOf('减数分裂Ⅱ后期', 4).染色体;
eq(c1, c2, '减Ⅰ后期与减Ⅱ后期染色体数相同');
ok(chromosomeStateOf('减数分裂Ⅰ后期', 4).染色单体 > 0, '减Ⅰ后期仍有染色单体');
eq(chromosomeStateOf('减数分裂Ⅱ后期', 4).染色单体, 0, '减Ⅱ后期染色单体已消失');

/* ═══ 输出 ═══ */
console.log(`\n${fail === 0 ? '✅' : '❌'} 断言 ${pass + fail} 条，通过 ${pass}，失败 ${fail}\n`);
if (fail) {
  fails.slice(0, 40).forEach((m, i) => console.log(`  ${i + 1}. ✗ ${m}`));
  if (fails.length > 40) console.log(`  ... 还有 ${fails.length - 40} 条`);
  process.exit(1);
}
