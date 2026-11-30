/* ============================================================================
 * 选必1 第1章《人体的内环境与稳态》测试
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, BODY_FLUID, THREE_FLUIDS, FLUID_RELATION,
  INTERNAL_ENV_DEF, PLASMA_COMPOSITION, PHYSICOCHEMICAL, MATERIAL_EXCHANGE,
  SECTION1_SUMMARY, EXERCISE_1,
  SECTION2_OPENING, PH_EXPERIMENT, STEADY_STATE_DEF, REGULATION_HISTORY,
  DISEQUILIBRIUM, SIGNIFICANCE, STEADY_STATE_LEVELS, EXERCISE_2, BODY_TEMP_SURVEY,
  HOMEOSTASIS_SKELETON, REVIEW_1, TRAPS,
  bodyFluidOf, isInternalEnvironment, phStatusOf, bufferReactionOf,
  osmoticShiftOf, steadyStateLevelOf, bodyTempStatusOf, replenishOf, trapOf,
} from './hs_internal_env.mjs';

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
function sec(t) { console.log(`\n── ${t}`); }

/* ── 1 章首页 ───────────────────────────────────────────────────────────── */
sec('章首页');
has(CHAPTER_OPENING.title, '第1章 人体的内环境与稳态', '章标题');
has(CHAPTER_OPENING.unit, '选择性必修1', '册别');
has(CHAPTER_OPENING.scene, '37 ℃左右', '章首页场景含 37℃');
has(CHAPTER_OPENING.scene, '严重腹泻时，需要及时补充水分和盐分', '章首页场景含腹泻补盐');
has(CHAPTER_OPENING.motto, '轻波微澜', '题记含轻波微澜');
has(CHAPTER_OPENING.motto, '它让每一个细胞分享，又靠所有细胞共建', '题记含共建共享');
has(CHAPTER_OPENING.key, '共享', '章首页主旨含共享');
eq(CHAPTER_OPENING.mottoInferred, false, '题记为教材原文');

/* ── 2 第1节问题探讨 ────────────────────────────────────────────────────── */
sec('第1节 问题探讨');
eq(SECTION1_OPENING.figures.length, 2, '两幅图');
eq(SECTION1_OPENING.questions.length, 2, '两问');
has(SECTION1_OPENING.questions[1].q, '会发生什么变化', '第2问内容');
eq(SECTION1_OPENING.focus.length, 3, '本节聚焦 3 问');
has(SECTION1_OPENING.focus[0], '什么是内环境', '聚焦第1问');
has(SECTION1_OPENING.singleCell, '草履虫', '单细胞生物举例');
has(SECTION1_OPENING.multiCell, '没有直接与外界环境接触', '多细胞生物特点');
eq(SECTION1_OPENING.figures[0].guessInferred, true, '图1 内容为推断');

/* ── 3 体液 ─────────────────────────────────────────────────────────────── */
sec('体液');
has(BODY_FLUID.def, '统称为体液', '体液定义');
eq(BODY_FLUID.composition.length, 2, '体液分两部分');
eq(BODY_FLUID.composition[0].share, '约占 2/3', '细胞内液占 2/3');
eq(BODY_FLUID.composition[1].share, '约占 1/3', '细胞外液占 1/3');
has(BODY_FLUID.waterRatio.adult, '60%', '成人体水 60%');
has(BODY_FLUID.waterRatio.infant, '79%', '婴儿体水 79%');
has(BODY_FLUID.key, '血液中除了液体部分', '体液≠血液的提示');
has(BODY_FLUID.figure, '图1-1', '图号');

/* ── 4 三种细胞外液 ─────────────────────────────────────────────────────── */
sec('三种细胞外液');
eq(THREE_FLUIDS.plasma.who, '血细胞', '血浆住户');
eq(THREE_FLUIDS.tissueFluid.alias, '组织间隙液', '组织液别名');
eq(THREE_FLUIDS.tissueFluid.who, '体内绝大多数细胞', '组织液住户');
has(THREE_FLUIDS.tissueFluid.keySentence, '绝大多数细胞直接生活的环境', '组织液核心句');
has(THREE_FLUIDS.lymph.origin, '毛细淋巴管壁', '淋巴液来源');
has(THREE_FLUIDS.lymph.path, '最终汇入血浆', '淋巴液去路');
has(THREE_FLUIDS.lymph.content, '大量的淋巴细胞', '淋巴液含淋巴细胞');
has(THREE_FLUIDS.lymph.who, '淋巴细胞', '淋巴液住户');
has(THREE_FLUIDS.plasma.what, '血浆是血细胞直接生活的环境', '血浆核心句');

/* ── 5 三者关系 ─────────────────────────────────────────────────────────── */
sec('三者关系');
eq(FLUID_RELATION.questions.length, 3, '三问');
has(FLUID_RELATION.questions[1].q, '模式图', '第2问要求画模式图');
eq(FLUID_RELATION.arrows.length, 3, '三个箭头');
has(FLUID_RELATION.answer[3], '淋巴液', '第3问答案含淋巴液');
has(FLUID_RELATION.answer[3], '整体', '第3问答案强调整体');
has(FLUID_RELATION.key, '单向', '单向性提示');

/* ── 6 内环境定义 ───────────────────────────────────────────────────────── */
sec('内环境定义');
has(INTERNAL_ENV_DEF.def, '由细胞外液构成的液体环境', '定义核心');
eq(INTERNAL_ENV_DEF.english, 'internal environment', '英文');
ok(INTERNAL_ENV_DEF.boundary.length === 2, '边界分「属于/不属于」两类');
has(INTERNAL_ENV_DEF.boundary[0], '血浆', '属于内环境的列举');
has(INTERNAL_ENV_DEF.boundary[1], '尿液', '不属于内环境的列举');
has(INTERNAL_ENV_DEF.boundaryKey, '细胞直接泡在里面的', '判据一句话');

/* ── 7 血浆成分 ─────────────────────────────────────────────────────────── */
sec('血浆成分');
eq(PLASMA_COMPOSITION.pie.length, 4, '饼图四块');
eq(PLASMA_COMPOSITION.pie[0].share, '约 90%', '水约 90%');
eq(PLASMA_COMPOSITION.pie[1].share, '7% ~ 9%', '蛋白质 7%~9%');
eq(PLASMA_COMPOSITION.pie[2].share, '约 1%', '无机盐约 1%');
has(PLASMA_COMPOSITION.summary, '各种代谢废物', 'summary 含代谢废物');
eq(PLASMA_COMPOSITION.questions.length, 4, '四问');
has(PLASMA_COMPOSITION.table.caveat, 'OCR', '成分表已标 OCR 缺失');
eq(PLASMA_COMPOSITION.table.sampleItemsInferred, true, '表内示例项已标推断');
has(PLASMA_COMPOSITION.difference, '血浆中含有较多的蛋白质', '血浆与组织液主要差别');
has(PLASMA_COMPOSITION.seaNote, '生命起源于海洋', '海水盐溶液');
has(PLASMA_COMPOSITION.key, '蛋白质多少', '差别一句话');

/* ── 8 理化性质 ─────────────────────────────────────────────────────────── */
sec('理化性质');
eq(PHYSICOCHEMICAL.three.length, 3, '三项理化性质');
has(PHYSICOCHEMICAL.osmotic.def, '溶质微粒对水的吸引力', '渗透压定义');
has(PHYSICOCHEMICAL.osmotic.rule, '溶质微粒的数目', '渗透压取决于微粒数目');
has(PHYSICOCHEMICAL.osmotic.mainIons, '90% 以上', 'Na/Cl 占 90% 以上');
eq(PHYSICOCHEMICAL.osmotic.valueNumber, 770, '血浆渗透压 770');
eq(PHYSICOCHEMICAL.osmotic.unit, 'kPa', '单位 kPa');
has(PHYSICOCHEMICAL.osmotic.value, '相当于细胞内液的渗透压', '与细胞内液相等');
eq(PHYSICOCHEMICAL.ph.normalRange, [7.35, 7.45], 'pH 范围');
eq(PHYSICOCHEMICAL.ph.buffers[0].pair, 'HCO₃⁻ / H₂CO₃', '最重要缓冲对');
eq(PHYSICOCHEMICAL.ph.buffers[1].pair, 'HPO₄²⁻ / H₂PO₄⁻', '次要缓冲对');
has(PHYSICOCHEMICAL.ph.why, 'HCO₃⁻', 'pH 稳定原因');
has(PHYSICOCHEMICAL.temperature.normal, '37 ℃左右', '温度 37℃');
eq(PHYSICOCHEMICAL.temperature.dailyVariationMax, 1, '日变化不超过 1℃');
has(PHYSICOCHEMICAL.key, '微粒数', '理化三件套锚点');

/* ── 9 物质交换 ─────────────────────────────────────────────────────────── */
sec('物质交换');
eq(MATERIAL_EXCHANGE.systems.length, 4, '四个系统');
eq(MATERIAL_EXCHANGE.questions.length, 5, '五问');
has(MATERIAL_EXCHANGE.systems[0].role, '营养物质摄入体内', '消化系统作用');
has(MATERIAL_EXCHANGE.systems[3].role, '运输到机体的相应部位', '循环系统作用');
has(MATERIAL_EXCHANGE.cellRole, '也参与了内环境的形成和维持', '细胞参与内环境形成');
has(MATERIAL_EXCHANGE.key, '两条边一个中心', '读图锚点');

/* ── 10 第1节小结 ───────────────────────────────────────────────────────── */
sec('第1节小结');
eq(SECTION1_SUMMARY.chain.length, 5, '五步链');
has(SECTION1_SUMMARY.chain[1].what, '血浆、组织液、淋巴液', '第二步三兄弟');
has(SECTION1_SUMMARY.conclusion, '定位', '小结点题');

/* ── 11 第1节练习 ───────────────────────────────────────────────────────── */
sec('第1节练习');
eq(EXERCISE_1.concept.items[0].sub.length, 4, '水疱四小问');
eq(EXERCISE_1.concept.items[0].sub.map((x) => x.answer), [false, true, true, true], '水疱四小问答案');
has(EXERCISE_1.concept.items[0].sub[0].why, '蛋白质含量很少', '第(1)问解析');
has(EXERCISE_1.concept.items[0].sub[2].why, '毛细淋巴管', '第(3)问解析');
eq(EXERCISE_1.concept.items[1].options.length, 4, '选择题四选项');
eq(EXERCISE_1.concept.items[1].answer, '大脑细胞间隙的液体', '选择题答案');
eq(EXERCISE_1.concept.items[1].options.filter((o) => o.correct).length, 1, '唯一正确项');
has(EXERCISE_1.concept.items[1].why, '与外界相通', '选择题解析要点');
has(EXERCISE_1.concept.items[2].caveat, 'OCR', '第3题图缺失已标');
eq(EXERCISE_1.extension.items.length, 1, '拓展一题');
has(EXERCISE_1.extension.items[0].a, '缓冲对', '乳酸题答案含缓冲对');

/* ── 12 第2节问题探讨 ───────────────────────────────────────────────────── */
sec('第2节 问题探讨');
has(SECTION2_OPENING.scene, '血液生化检查', '化验单场景');
eq(SECTION2_OPENING.questions.length, 3, '三问');
eq(SECTION2_OPENING.focus.length, 3, '本节聚焦 3 问');
has(SECTION2_OPENING.answers[3], '参考值', '第3问答案含参考值');
has(SECTION2_OPENING.figureCaveat, 'OCR', '化验单图缺失已标');

/* ── 13 pH 实验 ─────────────────────────────────────────────────────────── */
sec('pH 模拟实验');
eq(PH_EXPERIMENT.steps.length, 9, '九步');
eq(PH_EXPERIMENT.stepCount, 9, '步数一致');
eq(PH_EXPERIMENT.questions.length, 4, '四问');
ok(PH_EXPERIMENT.materials.length >= 8, '材料不少于 8 项');
ok(PH_EXPERIMENT.materials.some((m) => m.includes('0.1 mol/L')), '材料含 0.1 mol/L');
ok(PH_EXPERIMENT.materials.some((m) => m.includes('肝匀浆')), '材料含肝匀浆');
ok(PH_EXPERIMENT.materials.some((m) => m.includes('磷酸盐缓冲液')), '材料含磷酸盐缓冲液');
has(PH_EXPERIMENT.caution, '15 min', 'HCl 溅到皮肤冲洗 15 min');
has(PH_EXPERIMENT.caution, 'NaOH 也有腐蚀性', 'NaOH 同样注意');
has(PH_EXPERIMENT.answers[3], '类似', '第3问答案');
has(PH_EXPERIMENT.answers[4], '泌尿系统', '第4问答案含泌尿系统');
has(PH_EXPERIMENT.key, '三组对照', '实验设计逻辑');
has(PH_EXPERIMENT.figureCaveat, 'OCR', '数据表缺失已标');

/* ── 14 稳态定义 ────────────────────────────────────────────────────────── */
sec('稳态定义');
has(STEADY_STATE_DEF.def, '相对稳定状态叫作稳态', '稳态定义核心');
eq(STEADY_STATE_DEF.english, 'homeostasis', '英文');
eq(STEADY_STATE_DEF.keyWords.length, 4, '定义四要素');
has(STEADY_STATE_DEF.keyWords[3], '相对稳定状态', '第四要素');
has(STEADY_STATE_DEF.dynamic, '动态的平衡', '动态平衡');
has(STEADY_STATE_DEF.wider, '不断变化的，但都处于一定的范围内', '成分也波动');
has(STEADY_STATE_DEF.intro, 'HCO₃⁻/H₂CO₃', 'intro 含最重要缓冲对');

/* ── 15 调节机制史 ──────────────────────────────────────────────────────── */
sec('调节机制史');
eq(REGULATION_HISTORY.timeline.length, 3, '三段时间线');
eq(REGULATION_HISTORY.timeline[0].year, 1857, '贝尔纳 1857');
has(REGULATION_HISTORY.timeline[0].who, '贝尔纳', '贝尔纳');
has(REGULATION_HISTORY.timeline[0].claim, '神经系统的调节', '贝尔纳只认神经');
eq(REGULATION_HISTORY.timeline[1].year, 1926, '坎农 1926');
has(REGULATION_HISTORY.timeline[1].who, '坎农', '坎农');
has(REGULATION_HISTORY.timeline[1].claim, '神经调节和体液调节', '坎农加体液');
has(REGULATION_HISTORY.timeline[2].claim, '免疫系统', '第三段免疫');
has(REGULATION_HISTORY.current, '神经—体液—免疫调节网络', '现行结论');
eq(REGULATION_HISTORY.network.length, 3, '网络三项');
has(REGULATION_HISTORY.example, '尿毒症', '肾衰竭举例');
has(REGULATION_HISTORY.key, '逐步加人', '时间线读法');

/* ── 16 稳态失调 ────────────────────────────────────────────────────────── */
sec('稳态失调');
eq(DISEQUILIBRIUM.questions.length, 3, '三个实例');
has(DISEQUILIBRIUM.answers[2], '渗透压会升高', '腹泻只补水答案');
has(DISEQUILIBRIUM.answers[3], '代偿', '高原反应答案');
has(DISEQUILIBRIUM.limit, '有一定限度的', '调节能力有上限');
eq(DISEQUILIBRIUM.heatStrokeThreshold, 40, '中暑 40℃');
has(DISEQUILIBRIUM.social, '病死率比较高', '中暑社会联系');
has(DISEQUILIBRIUM.key, '三种失调来源', '失调分类');

/* ── 17 稳态意义 ────────────────────────────────────────────────────────── */
sec('稳态意义');
has(SIGNIFICANCE.logic, '酶的活性又受温度、pH', '意义推理起点');
has(SIGNIFICANCE.conclusion, '必要条件', '结论');
eq(SIGNIFICANCE.chain.length, 5, '因果链五环');
has(SIGNIFICANCE.chain[4], '生命活动正常', '链尾');
has(SIGNIFICANCE.enzymeNote, '必修 1', '跨册指向必修1第5章');

/* ── 18 稳态层次 ────────────────────────────────────────────────────────── */
sec('稳态层次');
eq(STEADY_STATE_LEVELS.levels.length, 4, '四个层次');
eq(STEADY_STATE_LEVELS.levels[0].level, '分子水平', '第一层分子');
eq(STEADY_STATE_LEVELS.levels[3].level, '群体水平', '第四层群体');
has(STEADY_STATE_LEVELS.levels[0].examples[1], '原癌基因', '分子层举例含原癌基因');
has(STEADY_STATE_LEVELS.levels[3].examples[1], '生态系统', '群体层举例含生态系统');
has(STEADY_STATE_LEVELS.conclusion, '生命系统的各个层次上', '层次结论');
has(STEADY_STATE_LEVELS.key, '普遍特性', '概念扩展的意义');

/* ── 19 第2节练习 ───────────────────────────────────────────────────────── */
sec('第2节练习');
eq(EXERCISE_2.concept.items.length, 4, '四道判断');
eq(EXERCISE_2.concept.items.map((x) => x.answer), [false, true, false, false], '四判断答案');
has(EXERCISE_2.concept.items[3].why, 'CO₂', '第(4)问解析含 CO₂');
has(EXERCISE_2.concept.items[2].why, '恒定不变', '第(3)问解析点明恒定不变');
eq(EXERCISE_2.choice.options.length, 4, '选择题四选项');
eq(EXERCISE_2.choice.answer, '大量出汗有利于机体体温的稳定', '选择题答案');
eq(EXERCISE_2.choice.options.filter((o) => o.correct).length, 1, '唯一正确项');
has(EXERCISE_2.choice.why, '渗透压会「升高」', '选择题解析纠正渗透压方向');
has(EXERCISE_2.extension.items[0].q, '人造子宫', '拓展人造子宫');
has(EXERCISE_2.extension.items[0].a, '血氧交换系统', '拓展答案含血氧交换');

/* ── 20 体温调查 ────────────────────────────────────────────────────────── */
sec('体温调查');
has(BODY_TEMP_SURVEY.method, '腋窝温度', '测量部位');
eq(BODY_TEMP_SURVEY.questions.length, 4, '四问');
has(BODY_TEMP_SURVEY.answers[3], '1 ℃', '日变化不超过 1℃');
has(BODY_TEMP_SURVEY.answers[4], '并不同步', '与气温不同步');
has(BODY_TEMP_SURVEY.method, '6:00', '六时点首');

/* ── 21 本章小结 ────────────────────────────────────────────────────────── */
sec('本章小结');
eq(HOMEOSTASIS_SKELETON.summaryPoints.length, 3, '小结三条');
has(HOMEOSTASIS_SKELETON.summaryPoints[0], '机体细胞赖以生存的液体环境', '第一条核心');
has(HOMEOSTASIS_SKELETON.summaryPoints[0], '渗透压、pH、温度', '第一条含理化三件套');
has(HOMEOSTASIS_SKELETON.summaryPoints[1], '呼吸、消化、循环、泌尿', '第二条四系统');
has(HOMEOSTASIS_SKELETON.summaryPoints[1], '机体细胞也参与了内环境的形成和维持', '第二条细胞参与');
has(HOMEOSTASIS_SKELETON.summaryPoints[2], '这就是内环境稳态', '第三条落稳态');
has(HOMEOSTASIS_SKELETON.summaryPoints[2], '至关重要', '第三条收尾');
eq(HOMEOSTASIS_SKELETON.goals.length, 3, '发展目标三条');
has(HOMEOSTASIS_SKELETON.goals[0], '开放性、整体性及动态平衡', '目标一三特点');
has(HOMEOSTASIS_SKELETON.goals[1], '共建、共享', '目标二共建共享');
has(HOMEOSTASIS_SKELETON.goals[2], '关爱家人和亲友', '目标三关爱');

/* ── 22 骨架 ────────────────────────────────────────────────────────────── */
sec('骨架');
has(HOMEOSTASIS_SKELETON.skeleton, '定位', '骨架含定位');
has(HOMEOSTASIS_SKELETON.skeleton, '维护', '骨架含维护');
eq(HOMEOSTASIS_SKELETON.twoLevels.what.unit, '细胞外液', '第一层单位');
eq(HOMEOSTASIS_SKELETON.twoLevels.how.unit, '器官与系统', '第二层单位');
has(HOMEOSTASIS_SKELETON.key, '动态平衡', '通用判据');
has(HOMEOSTASIS_SKELETON.unitShift, '个体内部', '单位位移');
eq(Object.keys(HOMEOSTASIS_SKELETON.links).length, 7, '跨章链接 7 条');
has(HOMEOSTASIS_SKELETON.links.ch5ofB1, '酶活性受温度和 pH 影响', '链必修1第5章');
has(HOMEOSTASIS_SKELETON.links.ch3ofX1, '体温调节', '链选必1第3章');

/* ── 23 复习与提高 ──────────────────────────────────────────────────────── */
sec('复习与提高');
eq(REVIEW_1.choice.length, 2, '两道选择');
eq(REVIEW_1.choice[0].options.length, 4, '第1题四选项');
eq(REVIEW_1.choice[0].pickWrong, true, '第1题选错误项');
has(REVIEW_1.choice[0].answer, '与其他物质无关', '第1题答案');
eq(REVIEW_1.choice[0].options.filter((o) => !o.correct).length, 1, '第1题唯一错误项');
has(REVIEW_1.choice[0].why, '缓冲物质', '第1题解析');
eq(REVIEW_1.choice[1].options.length, 4, '第2题四选项');
eq(REVIEW_1.choice[1].answer, '大量失钠，对细胞外液渗透压的影响大于细胞内液', '第2题答案');
eq(REVIEW_1.choice[1].options.filter((o) => o.correct).length, 1, '第2题唯一正确项');
has(REVIEW_1.choice[1].why, '90% 以上', '第2题解析引数据');
eq(REVIEW_1.nonChoice.length, 3, '三道非选择');
has(REVIEW_1.nonChoice[0].caveat, 'OCR', '概念图缺失已标');
has(REVIEW_1.nonChoice[1].q, '酸碱体质理论', '第2题主题');
eq(REVIEW_1.nonChoice[1].sub.length, 2, '酸碱体质两小问');
has(REVIEW_1.nonChoice[1].sub[0].answer, '7.35~7.45', '酸碱评判答案引 pH 范围');
has(REVIEW_1.nonChoice[2].q, '神舟十一号', '第3题神舟');
has(REVIEW_1.nonChoice[2].answer, '恒温', '航天服答案含恒温');
has(REVIEW_1.note, 'OCR', '复习板块已标 OCR 说明');

/* ── 24 易错点结构 ──────────────────────────────────────────────────────── */
sec('易错点结构');
eq(TRAPS.length, 66, '易错点 66 条');
ok(TRAPS.every((t) => typeof t.q === 'string' && t.q.length > 0), '每条都有题干');
ok(TRAPS.every((t) => typeof t.answer === 'boolean'), '每条答案都是布尔');
ok(TRAPS.every((t) => typeof t.why === 'string' && t.why.length > 0), '每条都有解析');
eq(new Set(TRAPS.map((t) => t.q)).size, TRAPS.length, '题干互不重复');
eq(TRAPS.filter((t) => t.answer).length + TRAPS.filter((t) => !t.answer).length, 66, '正误条数合计');
ok(TRAPS.filter((t) => t.answer).length >= 25, '正确项不少于 25 条');
ok(TRAPS.filter((t) => !t.answer).length >= 30, '错误项不少于 30 条');

/* ── 25 函数 bodyFluidOf ────────────────────────────────────────────────── */
sec('函数 bodyFluidOf');
const bf = bodyFluidOf(60);
eq(bf.体液总量, 36, '体重60kg体液36L');
eq(bf.细胞内液, 24, '细胞内液24L');
eq(bf.细胞外液, 12, '细胞外液12L');
eq(bf.单位, 'L', '单位L');
eq(bf.水占体重比例, 0.60, '成人比例0.60');
const bi = bodyFluidOf(60, { isInfant: true });
near(bi.体液总量, 47.4, 0.01, '婴儿体液47.4L');
near(bi.细胞内液, 31.6, 0.01, '婴儿细胞内液31.6L');
near(bi.细胞外液, 15.8, 0.01, '婴儿细胞外液15.8L');
eq(bodyFluidOf(0), null, '体重0返回null');
eq(bodyFluidOf(-5), null, '负体重返回null');
eq(bodyFluidOf('abc'), null, '非数字返回null');
near(bf.细胞内液 + bf.细胞外液, bf.体液总量, 1e-9, '两室之和等于总量');
ok(bf.细胞内液 > bf.细胞外液, '细胞内液大于细胞外液');
has(bf.说明, '2/3', '说明含 2/3');

/* ── 26 函数 isInternalEnvironment ──────────────────────────────────────── */
sec('函数 isInternalEnvironment');
eq(isInternalEnvironment('血浆').属于内环境, true, '血浆属于');
eq(isInternalEnvironment('组织液').属于内环境, true, '组织液属于');
eq(isInternalEnvironment('淋巴液').属于内环境, true, '淋巴液属于');
eq(isInternalEnvironment('脑脊液').属于内环境, true, '脑脊液属于');
eq(isInternalEnvironment('大脑细胞间隙的液体').属于内环境, true, '脑细胞间隙液属于');
eq(isInternalEnvironment('尿液').属于内环境, false, '尿液不属于');
eq(isInternalEnvironment('小肠腔内的消化液').属于内环境, false, '消化液不属于');
eq(isInternalEnvironment('肺泡腔内的气体').属于内环境, false, '肺泡腔气体不属于');
eq(isInternalEnvironment('泪液').属于内环境, false, '泪液不属于');
eq(isInternalEnvironment('汗液').属于内环境, false, '汗液不属于');
eq(isInternalEnvironment('细胞内液').属于内环境, false, '细胞内液不属于');
eq(isInternalEnvironment(''), null, '空输入返回null');
eq(isInternalEnvironment(null), null, 'null 输入返回null');
eq(isInternalEnvironment('某种未知液体').属于内环境, null, '未匹配返回 null 字段');
has(isInternalEnvironment('血浆').判据, '细胞直接泡在里面的', '判据一致');

/* ── 27 函数 phStatusOf ─────────────────────────────────────────────────── */
sec('函数 phStatusOf');
eq(phStatusOf(7.4).状态, '正常', '7.40 正常');
eq(phStatusOf(7.35).状态, '正常', '7.35 边界正常');
eq(phStatusOf(7.45).状态, '正常', '7.45 边界正常');
eq(phStatusOf(7.3).状态, '酸中毒', '7.30 酸中毒');
eq(phStatusOf(7.5).状态, '碱中毒', '7.50 碱中毒');
eq(phStatusOf(7.4).正常范围, [7.35, 7.45], '正常范围');
near(phStatusOf(7.3).偏离, 0.05, 1e-9, '偏离0.05');
eq(phStatusOf(7.4).偏离, 0, '正常时偏离为0');
eq(phStatusOf(20), null, 'pH 20 非法');
eq(phStatusOf('x'), null, '非数字返回null');
has(phStatusOf(7.3).说明, 'HCO₃⁻', '酸中毒说明含缓冲对');

/* ── 28 函数 bufferReactionOf ───────────────────────────────────────────── */
sec('函数 bufferReactionOf');
const br1 = bufferReactionOf('HCO3/H2CO3', '酸');
has(br1.反应, 'HCO₃⁻', '碳酸氢盐加酸反应含 HCO₃⁻');
has(br1.去路, '肺呼出', '加酸产物由肺呼出');
const br2 = bufferReactionOf('HCO₃⁻ / H₂CO₃', '碱');
has(br2.反应, 'H₂CO₃', '下标写法也能归一化');
has(br2.去路, '肾脏', '加碱产物由肾排');
const br3 = bufferReactionOf('HPO4/H2PO4', '酸');
has(br3.反应, 'HPO₄²⁻', '磷酸盐加酸反应');
const br4 = bufferReactionOf('HPO4/H2PO4', '碱');
has(br4.反应, 'H₂PO₄⁻', '磷酸盐加碱反应');
eq(bufferReactionOf('xxx', '酸'), null, '未知缓冲对返回null');
eq(bufferReactionOf('HCO3/H2CO3', ''), null, '未给酸或碱返回null');
eq(bufferReactionOf(null, '酸'), null, 'null 缓冲对返回null');
has(br1.效果, 'pH', '效果描述含 pH');

/* ── 29 函数 osmoticShiftOf ─────────────────────────────────────────────── */
sec('函数 osmoticShiftOf');
eq(osmoticShiftOf('失水').渗透压变化, '升高', '单纯失水升高');
eq(osmoticShiftOf('失钠').渗透压变化, '降低', '失钠降低');
eq(osmoticShiftOf('严重腹泻只喝水不补盐').渗透压变化, '升高', '只补水不补盐升高');
eq(osmoticShiftOf('饮水过多').渗透压变化, '降低', '饮水过多降低');
eq(osmoticShiftOf('失水多于失盐').渗透压变化, '升高', '失水多于失盐升高');
eq(osmoticShiftOf('失盐多于失水').渗透压变化, '降低', '失盐多于失水降低');
eq(osmoticShiftOf('水和盐比例相当').渗透压变化, '基本不变', '比例相当基本不变');
eq(osmoticShiftOf(''), null, '空输入返回 null');
eq(osmoticShiftOf(null), null, 'null 返回 null');
eq(osmoticShiftOf('失水').方向, 'up', '方向 up');
eq(osmoticShiftOf('失钠').方向, 'down', '方向 down');
has(osmoticShiftOf('失钠').原因, 'Na⁺', '失钠原因含 Na⁺');
has(osmoticShiftOf('严重腹泻只喝水不补盐').原因, '盐丢得多', '只补水的因果');
eq(osmoticShiftOf('某种未知情形').渗透压变化, null, '未匹配时变化为 null');

/* ── 30 函数 steadyStateLevelOf ─────────────────────────────────────────── */
sec('函数 steadyStateLevelOf');
eq(steadyStateLevelOf('基因表达的稳态').level, '分子水平', '基因表达→分子');
eq(steadyStateLevelOf('胰岛素和胰高血糖素分泌紊乱').level, '分子水平', '激素分泌→分子');
eq(steadyStateLevelOf('酶活性的稳态').level, '分子水平', '酶活性→分子');
eq(steadyStateLevelOf('细胞的分裂和分化的稳态').level, '细胞水平', '细胞分裂→细胞');
eq(steadyStateLevelOf('心脏活动的稳态').level, '器官水平', '心脏→器官');
eq(steadyStateLevelOf('消化腺分泌消化液的稳态').level, '器官水平', '消化腺→器官');
eq(steadyStateLevelOf('种群数量的变化存在稳态').level, '群体水平', '种群→群体');
eq(steadyStateLevelOf('生态系统的结构和功能').level, '群体水平', '生态系统→群体');
eq(steadyStateLevelOf('内环境的理化性质').level, '个体水平（内环境稳态）', '内环境→个体');
eq(steadyStateLevelOf(''), null, '空输入返回 null');
eq(steadyStateLevelOf(null), null, 'null 返回 null');
eq(steadyStateLevelOf('某种未知现象').level, null, '未匹配时 level 为 null');

/* ── 31 函数 bodyTempStatusOf ───────────────────────────────────────────── */
sec('函数 bodyTempStatusOf');
eq(bodyTempStatusOf(37).状态, '正常', '37℃正常');
eq(bodyTempStatusOf(37.2).状态, '正常', '37.2 边界正常');
eq(bodyTempStatusOf(37.3).状态, '低热', '37.3 低热');
eq(bodyTempStatusOf(38.5).状态, '中度发热', '38.5 中度');
eq(bodyTempStatusOf(39.5).状态, '高热', '39.5 高热');
eq(bodyTempStatusOf(40.2).状态, '超高热（中暑危险）', '40.2 超高热');
eq(bodyTempStatusOf(35).状态, '偏低', '35 偏低');
eq(bodyTempStatusOf(37).日变化上限, 1, '日变化上限 1℃');
eq(bodyTempStatusOf(20), null, '20℃ 非法');
eq(bodyTempStatusOf('x'), null, '非数字返回 null');
has(bodyTempStatusOf(40.2).说明, '40 ℃', '超高热说明引教材阈值');

/* ── 32 函数 replenishOf ────────────────────────────────────────────────── */
sec('函数 replenishOf');
has(replenishOf('严重腹泻').应补充, '无机盐', '腹泻补盐');
has(replenishOf('剧烈呕吐').应补充, '无机盐', '呕吐补盐');
has(replenishOf('大量出汗').应补充, '无机盐', '出汗补盐');
has(replenishOf('中暑').应补充, '降温', '中暑要降温');
has(replenishOf('高原缺氧').应补充, '氧气', '高原补氧');
has(replenishOf('严重腹泻').教材依据, '章首页', '腹泻依据章首页');
eq(replenishOf(''), null, '空输入返回 null');
eq(replenishOf(null), null, 'null 返回 null');
eq(replenishOf('某种未知情形').应补充, null, '未匹配时为 null');
has(replenishOf('中暑').为什么, '37 ℃', '中暑原因含 37℃');

/* ── 33 函数 trapOf ─────────────────────────────────────────────────────── */
sec('函数 trapOf');
eq(trapOf(''), null, '空输入返回 null');
eq(trapOf(null), null, 'null 返回 null');
eq(trapOf('稳态就是内环境的各种成分和理化性质保持恒定不变').answer, false, '精确命中恒定不变');
eq(trapOf('血液属于体液').answer, false, '精确命中血液属于体液');
eq(trapOf('血浆中含量最多的成分是蛋白质').answer, false, '精确命中蛋白质最多');
eq(trapOf('正常人的血浆 pH 为 7.35~7.45').answer, true, '精确命中 pH 范围');
ok(trapOf('稳态就是内环境的各种成分和理化性质保持恒定不变') === TRAPS.find((t) => t.q === '稳态就是内环境的各种成分和理化性质保持恒定不变'), '精确命中返回同一对象引用');
ok(trapOf('稳态') !== null, '包含匹配能命中');
ok(trapOf('这条描述完全不存在于易错点里啊啊啊') === null, '完全无关返回 null');

/* ── 34 每条易错点自命中 ────────────────────────────────────────────────── */
sec('每条易错点自命中');
let allSelf = true;
let selfBad = [];
TRAPS.forEach((t) => {
  if (trapOf(t.q) !== t) { allSelf = false; selfBad.push(t.q); }
});
ok(allSelf, `每条易错点都能被自身精确命中${selfBad.length ? '，失败：' + selfBad[0] : ''}`);

/* ── 35 跨函数一致性 ────────────────────────────────────────────────────── */
sec('跨函数一致性');
/* 血浆 pH 范围与缓冲对解释一致 */
const phNormal = PHYSICOCHEMICAL.ph.normalRange;
eq(phStatusOf((phNormal[0] + phNormal[1]) / 2).状态, '正常', '范围中值判正常');
ok(phStatusOf(phNormal[0] - 0.01).状态 === '酸中毒', '低于下限判酸中毒');
ok(phStatusOf(phNormal[1] + 0.01).状态 === '碱中毒', '高于上限判碱中毒');
/* 缓冲对在数据与函数中名称一致 */
ok(PHYSICOCHEMICAL.ph.buffers[0].pair.includes('HCO₃⁻'), '数据中最重要缓冲对含 HCO₃⁻');
has(bufferReactionOf('HCO3/H2CO3', '酸').缓冲对, 'HCO₃⁻', '函数中同一缓冲对');
/* 稳态层次数量与数据一致 */
eq(STEADY_STATE_LEVELS.levels.length, 4, '数据四层次');
eq(steadyStateLevelOf('基因表达的稳态').level, STEADY_STATE_LEVELS.levels[0].level, '函数第一层与数据一致');
eq(steadyStateLevelOf('心脏活动的稳态').level, STEADY_STATE_LEVELS.levels[2].level, '函数第三层与数据一致');
/* 中暑阈值数据与函数一致 */
eq(DISEQUILIBRIUM.heatStrokeThreshold, 40, '数据阈值 40');
eq(bodyTempStatusOf(40).状态, '超高热（中暑危险）', '函数在 40 判危险');
/* 体液比例数据与函数一致 */
has(BODY_FLUID.composition[0].share, '2/3', '数据 2/3');
near(bodyFluidOf(60).细胞内液 / bodyFluidOf(60).体液总量, 2 / 3, 1e-9, '函数 2/3 一致');
/* 体温日变化数据与函数一致 */
eq(PHYSICOCHEMICAL.temperature.dailyVariationMax, BODY_TEMP_SURVEY.answers[3].includes('1 ℃') ? 1 : -1, '日变化 1℃ 两处一致');
/* 内环境边界数据与函数一致 */
ok(isInternalEnvironment('血浆').属于内环境 === true, '血浆在函数中属于');
ok(INTERNAL_ENV_DEF.boundary[0].includes('血浆'), '血浆在数据中属于');
ok(isInternalEnvironment('尿液').属于内环境 === false, '尿液在函数中不属于');
ok(INTERNAL_ENV_DEF.boundary[1].includes('尿液'), '尿液在数据中不属于');
/* 腹泻补水补盐：章首页 / 失调 / 函数三处一致 */
has(CHAPTER_OPENING.scene, '补充水分和盐分', '章首页提补盐');
has(DISEQUILIBRIUM.answers[2], '补盐', '失调实例提补盐');
has(replenishOf('严重腹泻').应补充, '无机盐', '函数给出补无机盐');

/* ── 36 数据完整性抽查 ──────────────────────────────────────────────────── */
sec('数据完整性抽查');
ok(Object.keys(CHAPTER_OPENING).length >= 7, '章首页字段齐全');
ok(Object.keys(THREE_FLUIDS).length === 5, '三种液体 + key + keyInferred');
ok(THREE_FLUIDS.plasma && THREE_FLUIDS.tissueFluid && THREE_FLUIDS.lymph, '三种液体都在');
ok(Object.keys(PHYSICOCHEMICAL).length >= 5, '理化性质字段齐全');
eq(EXERCISE_1.concept.items.length, 3, '第1节概念检测三题');
eq(EXERCISE_2.concept.items.length + 1, 5, '第2节判断4+选择1');
ok(Object.keys(HOMEOSTASIS_SKELETON).length >= 8, '骨架字段齐全');
ok(HOMEOSTASIS_SKELETON.summaryNote.includes('逐字'), '小结已标逐字');
ok(HOMEOSTASIS_SKELETON.goalsNote.includes('逐字'), '目标已标逐字');
eq(REVIEW_1.choice.length + REVIEW_1.nonChoice.length, 5, '复习共五题');
ok(TRAPS.length > 50, '易错点超过 50 条');

/* ── 37 Inferred 标注自检 ───────────────────────────────────────────────── */
sec('Inferred 标注自检');
const inferredFlags = [
  CHAPTER_OPENING.keyInferred,
  SECTION1_OPENING.figures[0].guessInferred,
  FLUID_RELATION.answerInferred,
  INTERNAL_ENV_DEF.boundaryInferred,
  PLASMA_COMPOSITION.table.sampleItemsInferred,
  SECTION1_SUMMARY.conclusionInferred,
  EXERCISE_1.concept.items[2].answerInferred,
  SECTION2_OPENING.answerInferred,
  PH_EXPERIMENT.answerInferred,
  DISEQUILIBRIUM.answerInferred,
  STEADY_STATE_LEVELS.key !== undefined ? true : false,
  BODY_TEMP_SURVEY.answerInferred,
  HOMEOSTASIS_SKELETON.unitShiftInferred,
  REVIEW_1.noteInferred,
];
ok(inferredFlags.every((f) => f === true), '所有推理项均已标注 inferred');
ok(PLASMA_COMPOSITION.table.caveat.length > 20, '血浆成分表 caveat 有实质内容');
ok(REVIEW_1.nonChoice[0].caveat.length > 20, '概念图 caveat 有实质内容');
ok(PH_EXPERIMENT.figureCaveat.length > 10, '实验数据表 caveat 有内容');
ok(SECTION2_OPENING.figureCaveat.length > 10, '化验单 caveat 有内容');

/* ── 38 空值与降级 ──────────────────────────────────────────────────────── */
sec('空值与降级');
eq(bodyFluidOf(), null, 'bodyFluidOf 无参返回 null');
eq(isInternalEnvironment(), null, 'isInternalEnvironment 无参返回 null');
eq(phStatusOf(), null, 'phStatusOf 无参返回 null');
eq(bufferReactionOf(), null, 'bufferReactionOf 无参返回 null');
eq(osmoticShiftOf(), null, 'osmoticShiftOf 无参返回 null');
eq(steadyStateLevelOf(), null, 'steadyStateLevelOf 无参返回 null');
eq(bodyTempStatusOf(), null, 'bodyTempStatusOf 无参返回 null');
eq(replenishOf(), null, 'replenishOf 无参返回 null');
eq(trapOf(), null, 'trapOf 无参返回 null');

/* ── 汇总 ───────────────────────────────────────────────────────────────── */
console.log(`\n${'='.repeat(50)}`);
console.log(`通过 ${pass} / 失败 ${fail}`);
if (fail) {
  console.log('\n失败清单：');
  fails.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exit(1);
} else {
  console.log('全部通过 ✓');
}
