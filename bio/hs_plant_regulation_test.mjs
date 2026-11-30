/* 高中生物学 选择性必修1 第5章 植物生命活动的调节 —— 测试 */

import {
  CHAPTER_OPENING, SECTION1_OPENING, PHOTOTROPISM_DISCOVERY, AUXIN_CHEMISTRY,
  AUXIN_FUNCTION, AUXIN_DOSE_RESPONSE, PLANT_HORMONE_DEF, EVALUATE_DESIGN, EXERCISE_1,
  SECTION2_OPENING, OTHER_HORMONES, HORMONE_INTERACTION, EXERCISE_2,
  SECTION3_OPENING, GROWTH_REGULATOR, REGULATOR_APPLICATION, EXERCISE_3,
  SECTION4_OPENING, LIGHT_REGULATION, TEMPERATURE_GRAVITY, OVERALL_REGULATION, EXERCISE_4,
  FLOWERING_CONTROL, PLANT_SKELETON, REVIEW_5,
  DISCOVERY_STEPS, HORMONE_TABLE, TRAPS,
  hormoneOf, discoveryStepOf, organSensitivityOf, hormoneRelationOf,
  regulatorTypeOf, tropismOf, hormoneByEffect, trapOf,
} from './hs_plant_regulation.mjs';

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
has(CHAPTER_OPENING.title, '第5章', '标题章号');
has(CHAPTER_OPENING.case, '乙烯利', '案例含乙烯利');
has(CHAPTER_OPENING.case, '雌花', '案例含雌花');
eq(CHAPTER_OPENING.poem.length, 3, '小诗三行');
has(CHAPTER_OPENING.poem[2], '信息分子', '小诗收口在信息分子');
eq(CHAPTER_OPENING.questions.length, 4, '章首页四问');
has(CHAPTER_OPENING.key, '发现层', '骨架含发现层');
has(CHAPTER_OPENING.key, '物质层', '骨架含物质层');
has(CHAPTER_OPENING.key, '调节层', '骨架含调节层');
eq(CHAPTER_OPENING.keyInferred, true, 'key 标注 inferred');

/* ── 2 第1节问题探讨 ── */
sec('2 第1节问题探讨');
has(SECTION1_OPENING.section, '植物生长素', '节名');
has(SECTION1_OPENING.def, '向光性', '向光性定义');
has(SECTION1_OPENING.def, 'phototropism', '英文名');
eq(SECTION1_OPENING.questions.length, 3, '三问');
eq(SECTION1_OPENING.focus.length, 4, '四个聚焦问题');
eq(SECTION1_OPENING.answersInferred.length, 3, '三个推理答案');
has(SECTION1_OPENING.answersInferred[1], '单侧光', '第2问答案含单侧光');
eq(SECTION1_OPENING.answerInferred, true, '答案标注 inferred');

/* ── 3 生长素发现过程 ── */
sec('3 生长素发现过程');
eq(PHOTOTROPISM_DISCOVERY.steps.length, 5, '五步发现史');
eq(PHOTOTROPISM_DISCOVERY.steps[0].who, '达尔文父子（C. R. Darwin, 1809—1882）', '第1步达尔文');
has(PHOTOTROPISM_DISCOVERY.steps[0].when, '19 世纪末', '达尔文年代');
has(PHOTOTROPISM_DISCOVERY.steps[0].treatment, '锡箔', '达尔文用锡箔');
has(PHOTOTROPISM_DISCOVERY.steps[0].conclusion, '伸长区背光面比向光面生长快', '达尔文结论');
has(PHOTOTROPISM_DISCOVERY.steps[1].who, '鲍森·詹森', '第2步詹森');
eq(PHOTOTROPISM_DISCOVERY.steps[1].when, '1913 年', '詹森年代');
has(PHOTOTROPISM_DISCOVERY.steps[1].conclusion, '琼脂片', '詹森用琼脂片');
has(PHOTOTROPISM_DISCOVERY.steps[2].who, '拜尔', '第3步拜尔');
eq(PHOTOTROPISM_DISCOVERY.steps[2].when, '1918 年', '拜尔年代');
has(PHOTOTROPISM_DISCOVERY.steps[2].conclusion, '分布不均匀', '拜尔结论');
has(PHOTOTROPISM_DISCOVERY.steps[3].who, '温特', '第4步温特');
eq(PHOTOTROPISM_DISCOVERY.steps[3].when, '1926 年', '温特年代');
has(PHOTOTROPISM_DISCOVERY.steps[3].conclusion, 'auxin', '温特命名 auxin');
has(PHOTOTROPISM_DISCOVERY.steps[4].conclusion, '吲哚乙酸', '第5步确定吲哚乙酸');
has(PHOTOTROPISM_DISCOVERY.conclusion, '背光一侧的生长素含量多于向光一侧', '总结论');
has(PHOTOTROPISM_DISCOVERY.caveat, '还有争议', '争议 caveat');
eq(PHOTOTROPISM_DISCOVERY.methodology.length, 2, '方法论两条');
has(PHOTOTROPISM_DISCOVERY.methodology[0], '科学重视实证', '方法论第1条');
eq(PHOTOTROPISM_DISCOVERY.keyInferred, true, 'key inferred');
eq(DISCOVERY_STEPS.length, 5, 'DISCOVERY_STEPS 五条');
ok(PHOTOTROPISM_DISCOVERY.steps.every((s, i) => s.n === i + 1), '步骤序号连续');

/* ── 4 生长素化学本质与运输 ── */
sec('4 生长素化学本质与运输');
eq(AUXIN_CHEMISTRY.chemical, '吲哚乙酸（IAA）', '化学本质');
eq(AUXIN_CHEMISTRY.analogues.length, 2, '两个同类物');
has(AUXIN_CHEMISTRY.analogues[0], '苯乙酸', 'PAA');
has(AUXIN_CHEMISTRY.analogues[1], '吲哚丁酸', 'IBA');
has(AUXIN_CHEMISTRY.synthesisSite, '芽、幼嫩的叶和发育中的种子', '合成部位');
has(AUXIN_CHEMISTRY.precursor, '色氨酸', '前体色氨酸');
has(AUXIN_CHEMISTRY.transport.polar, '形态学上端运输到形态学下端', '极性运输方向');
has(AUXIN_CHEMISTRY.transport.polar, 'polar transport', '极性运输英文');
has(AUXIN_CHEMISTRY.transport.polarNature, '主动运输', '极性运输是主动运输');
has(AUXIN_CHEMISTRY.transport.nonPolar, '输导组织', '非极性运输走输导组织');
has(AUXIN_CHEMISTRY.distribution, '生长旺盛的部分', '分布集中处');
has(AUXIN_CHEMISTRY.distribution, '形成层', '分布举例形成层');
has(AUXIN_CHEMISTRY.figureCaveat, 'OCR', '图注 caveat');
eq(AUXIN_CHEMISTRY.keyInferred, true, 'key inferred');

/* ── 5 生长素生理作用 ── */
sec('5 生长素生理作用');
has(AUXIN_FUNCTION.def, '不像酶那样催化细胞代谢', '不催化代谢');
has(AUXIN_FUNCTION.def, '也不为细胞提供能量', '不供能');
has(AUXIN_FUNCTION.cellularLevel, '促进细胞伸长生长', '细胞水平');
has(AUXIN_FUNCTION.cellularLevel, '诱导细胞分化', '诱导分化');
has(AUXIN_FUNCTION.organLevel, '促进侧根和不定根发生', '器官水平侧根');
has(AUXIN_FUNCTION.mechanism, '生长素受体特异性结合', '受体结合');
has(AUXIN_FUNCTION.mechanism, '信号转导', '信号转导');
has(AUXIN_FUNCTION.mechanism, '诱导特定基因的表达', '诱导基因表达');
eq(AUXIN_FUNCTION.twoLevelsRelationInferred, true, '两层关系 inferred');
eq(AUXIN_FUNCTION.keyInferred, true, 'key inferred');

/* ── 6 浓度效应与两重性 ── */
sec('6 浓度效应与两重性');
has(AUXIN_DOSE_RESPONSE.rule, '浓度较低时促进生长', '低浓度促进');
has(AUXIN_DOSE_RESPONSE.rule, '浓度过高时则会抑制生长', '高浓度抑制');
eq(AUXIN_DOSE_RESPONSE.threeVariables.length, 3, '三个变量');
has(AUXIN_DOSE_RESPONSE.threeVariables[0], '浓度', '变量1浓度');
has(AUXIN_DOSE_RESPONSE.threeVariables[1], '成熟情况', '变量2细胞成熟情况');
has(AUXIN_DOSE_RESPONSE.threeVariables[2], '器官的种类', '变量3器官种类');
has(AUXIN_DOSE_RESPONSE.sensitivity, '幼嫩的细胞对生长素敏感', '幼嫩细胞敏感');
has(AUXIN_DOSE_RESPONSE.sensitivity, '衰老细胞则比较迟钝', '衰老细胞迟钝');
eq(AUXIN_DOSE_RESPONSE.organOrder, ['根', '芽', '茎'], '敏感度排序');
eq(AUXIN_DOSE_RESPONSE.organOrderInferred, true, '排序 inferred');
eq(AUXIN_DOSE_RESPONSE.terminologyInferred, true, '术语 inferred');
has(AUXIN_DOSE_RESPONSE.terminology, '两重性', '术语说明含两重性');
has(AUXIN_DOSE_RESPONSE.figureCaveat, '坐标轴', '曲线 caveat');
eq(AUXIN_DOSE_RESPONSE.questions.length, 3, '三问');
eq(AUXIN_DOSE_RESPONSE.keyInferred, true, 'key inferred');

/* ── 7 顶端优势 ── */
sec('7 顶端优势');
has(AUXIN_DOSE_RESPONSE.apicalDominance.def, '侧芽处生长素浓度较高', '侧芽处浓度高');
has(AUXIN_DOSE_RESPONSE.apicalDominance.def, '侧芽的发育受到抑制', '侧芽受抑制');
has(AUXIN_DOSE_RESPONSE.apicalDominance.release, '侧芽处的生长素浓度降低', '去顶芽后浓度降低');
has(AUXIN_DOSE_RESPONSE.apicalDominance.release, '侧芽萌动、加快生长', '侧芽萌动');
has(AUXIN_DOSE_RESPONSE.application, '摘除棉花的顶芽', '棉花摘心');
has(AUXIN_DOSE_RESPONSE.application, '修剪景观树木', '修剪景观树');
eq(AUXIN_DOSE_RESPONSE.apicalDominance.keyInferred, true, '顶端优势 key inferred');

/* ── 8 植物激素定义与异同 ── */
sec('8 植物激素定义与异同');
has(PLANT_HORMONE_DEF.def, '微量有机物', '定义含微量有机物');
has(PLANT_HORMONE_DEF.def, 'phytohormone', '英文名');
eq(PLANT_HORMONE_DEF.fourElements.length, 4, '定义四要素');
has(PLANT_HORMONE_DEF.fourElements[0], '由植物体内产生', '要素1');
has(PLANT_HORMONE_DEF.fourElements[1], '能从产生部位运送到作用部位', '要素2');
has(PLANT_HORMONE_DEF.fourElements[2], '对生长发育有显著影响', '要素3');
has(PLANT_HORMONE_DEF.fourElements[3], '微量有机物', '要素4');
has(PLANT_HORMONE_DEF.scope, '所有生命活动', '作用范围');
eq(PLANT_HORMONE_DEF.similarities.length, 3, '相似三点');
eq(PLANT_HORMONE_DEF.differences.length, 4, '不同四点');
eq(PLANT_HORMONE_DEF.differences[0].aspect, '合成部位', '差异1合成部位');
has(PLANT_HORMONE_DEF.differences[0].plant, '没有专门的内分泌腺', '植物无腺体');
eq(PLANT_HORMONE_DEF.similaritiesInferred, true, '相似点 inferred');
eq(PLANT_HORMONE_DEF.differencesInferred, true, '不同点 inferred');
eq(PLANT_HORMONE_DEF.compareQuestions.length, 2, '两个比较问题');
eq(PLANT_HORMONE_DEF.keyInferred, true, 'key inferred');

/* ── 9 评价实验设计 ── */
sec('9 评价实验设计');
has(EVALUATE_DESIGN.scenario, '切去顶端 2 mm', '切去顶端 2mm');
has(EVALUATE_DESIGN.scenario, '形态学上端朝上', '形态学上端朝上');
eq(EVALUATE_DESIGN.conclusion.length, 2, '两个结论');
has(EVALUATE_DESIGN.conclusion[1], '只能由形态学的上端运输到形态学的下端', '结论2');
eq(EVALUATE_DESIGN.questions.length, 3, '三问');
has(EVALUATE_DESIGN.answersInferred[0], '缺少对照', '答案1缺对照');
has(EVALUATE_DESIGN.answersInferred[1], '不能证明「只能」', '答案2只能');
has(EVALUATE_DESIGN.answersInferred[2], '对照组', '答案3补对照组');
eq(EVALUATE_DESIGN.answerInferred, true, '答案 inferred');
eq(EVALUATE_DESIGN.keyInferred, true, 'key inferred');

/* ── 10 第1节练习 ── */
sec('10 第1节练习');
eq(EXERCISE_1.judge.length, 3, '判断3题');
eq(EXERCISE_1.judge[0].answer, false, '判断1 错');
has(EXERCISE_1.judge[0].why, '只引起生长素分布不均匀', '判断1解析');
eq(EXERCISE_1.judge[1].answer, true, '判断2 对');
has(EXERCISE_1.judge[1].why, '主动运输', '判断2解析');
eq(EXERCISE_1.judge[2].answer, false, '判断3 错');
has(EXERCISE_1.judge[2].why, '两重性', '判断3解析');
eq(EXERCISE_1.choice.length, 2, '选择2题');
eq(EXERCISE_1.choice[0].options.length, 4, '第2题四选项');
eq(EXERCISE_1.choice[0].answer, null, '第2题答案不可推');
has(EXERCISE_1.choice[0].why, 'OCR', '第2题 caveat');
eq(EXERCISE_1.choice[1].answer, null, '第3题答案不可推');
eq(EXERCISE_1.extension.length, 3, '拓展3题');
has(EXERCISE_1.extension[0].answerInferred, '向光性', '拓展1向光性');
has(EXERCISE_1.extension[1].answerInferred, '人尿', '拓展2人尿');
has(EXERCISE_1.note, 'OCR', 'note 提 OCR');
eq(EXERCISE_1.noteInferred, false, 'note 非推理');

/* ── 11 第2节问题探讨 ── */
sec('11 第2节问题探讨');
has(SECTION2_OPENING.section, '其他植物激素', '节名');
has(SECTION2_OPENING.case, '红柿', '案例红柿');
has(SECTION2_OPENING.case, '气相层析', '气相层析技术');
has(SECTION2_OPENING.phenomenon, '成熟的果实中富含乙烯', '乙烯现象');
eq(SECTION2_OPENING.questions.length, 2, '两问');
eq(SECTION2_OPENING.focus.length, 2, '两个聚焦问题');
eq(SECTION2_OPENING.answersInferred.length, 2, '两个推理答案');
eq(SECTION2_OPENING.answerInferred, true, '答案 inferred');

/* ── 12 其他植物激素 ── */
sec('12 其他植物激素');
eq(OTHER_HORMONES.hormones.length, 5, '五类激素');
eq(HORMONE_TABLE.length, 6, '六类含油菜素内酯');
const hNames = OTHER_HORMONES.hormones.map(h => h.name);
eq(hNames, ['赤霉素', '细胞分裂素', '乙烯', '脱落酸', '油菜素内酯'], '五类名称与顺序');
const ga = OTHER_HORMONES.hormones[0];
has(ga.synthesis, '幼芽、幼根和未成熟的种子', '赤霉素合成部位');
eq(ga.effects.length, 3, '赤霉素三条作用');
has(ga.effects[0], '促进细胞伸长', '赤霉素促伸长');
const ctk = OTHER_HORMONES.hormones[1];
has(ctk.synthesis, '根尖', '细胞分裂素合成部位');
has(ctk.effects[0], '促进细胞分裂', '细胞分裂素促分裂');
has(ctk.effects[1], '叶绿素合成', '细胞分裂素促叶绿素');
const eth = OTHER_HORMONES.hormones[2];
has(eth.synthesis, '各个部位', '乙烯合成部位');
has(eth.effects[0], '促进果实成熟', '乙烯促成熟');
const aba = OTHER_HORMONES.hormones[3];
has(aba.synthesis, '根冠', '脱落酸合成部位');
has(aba.effects[0], '抑制细胞分裂', '脱落酸抑分裂');
has(aba.effects[1], '促进气孔关闭', '脱落酸促气孔关闭');
has(aba.effects[3], '维持种子休眠', '脱落酸维持休眠');
const br = OTHER_HORMONES.hormones[4];
has(br.effects[0], '促进茎、叶细胞的扩展和分裂', '油菜素内酯作用');
has(OTHER_HORMONES.sixth, '第六类植物激素', '第六类');
has(OTHER_HORMONES.content, '细胞分裂、细胞伸长、细胞分化和细胞死亡', '调控四种细胞行为');
eq(OTHER_HORMONES.figureCaveatInferred, true, '图注 caveat inferred');
eq(OTHER_HORMONES.keyInferred, true, 'key inferred');

/* ── 13 赤霉素发现史 ── */
sec('13 赤霉素发现史');
has(OTHER_HORMONES.gibberellinHistory.observe, '1926 年', '1926 观察');
has(OTHER_HORMONES.gibberellinHistory.observe, '恶苗病', '恶苗病');
has(OTHER_HORMONES.gibberellinHistory.observe, '高 50% 以上', '高50%');
eq(OTHER_HORMONES.gibberellinHistory.key50, 0.5, 'key50 数值');
has(OTHER_HORMONES.gibberellinHistory.extract, '培养基的滤液', '滤液喷施');
has(OTHER_HORMONES.gibberellinHistory.isolate, '1935 年', '1935 分离');
has(OTHER_HORMONES.gibberellinHistory.inPlant, '20 世纪 50 年代', '50年代确认在植物体内');
eq(OTHER_HORMONES.gibberellinHistory.lessonInferred, true, 'lesson inferred');

/* ── 14 激素含量数据 ── */
sec('14 激素含量数据');
eq(OTHER_HORMONES.contentData.length, 2, '两条含量数据');
has(OTHER_HORMONES.contentData[0], '亿分之一', '赤霉素亿分之一');
has(OTHER_HORMONES.contentData[1], '几微克', '细胞分裂素几微克');
eq(OTHER_HORMONES.contentDataValue.gibberellinRatio, 1e-8, '亿分之一数值');
near(OTHER_HORMONES.contentDataValue.gibberellinRatio * 1e8, 1, 1e-9, '1e-8 换算回 1');

/* ── 15 激素间相互作用 ── */
sec('15 激素间相互作用');
eq(HORMONE_INTERACTION.modes.length, 5, '五种相互作用模式');
const mModes = HORMONE_INTERACTION.modes.map(x => x.mode);
eq(mModes, ['协同作用', '拮抗作用', '上下游（代谢相互作用）', '比例决定', '顺序性'], '五种模式名称');
has(HORMONE_INTERACTION.modes[0].example, '细胞核的分裂', '协同·核分裂');
has(HORMONE_INTERACTION.modes[0].example, '细胞质的分裂', '协同·质分裂');
has(HORMONE_INTERACTION.modes[1].example, '赤霉素促进萌发', '拮抗·赤霉素');
has(HORMONE_INTERACTION.modes[1].example, '脱落酸抑制萌发', '拮抗·脱落酸');
has(HORMONE_INTERACTION.modes[2].example, '促进乙烯的合成', '上下游·促乙烯');
has(HORMONE_INTERACTION.modes[2].example, '反过来会抑制生长素的作用', '上下游·负反馈');
has(HORMONE_INTERACTION.modes[3].example, '不是某种激素的绝对含量', '比例·非绝对含量');
has(HORMONE_INTERACTION.modes[3].example, '不同激素的相对含量', '比例·相对含量');
has(HORMONE_INTERACTION.modes[3].example, '比值较高，有利于分化形成雌花', '比例·雌花');
has(HORMONE_INTERACTION.modes[4].example, '像接力一样按照次序出现高峰', '顺序·接力');
has(HORMONE_INTERACTION.conclusion, '多种激素相互作用形成的调节网络', '总结论');
has(HORMONE_INTERACTION.figureCaveat, '曲线未保留', '图注 caveat');
eq(HORMONE_INTERACTION.keyInferred, true, 'key inferred');

/* ── 16 第2节练习 ── */
sec('16 第2节练习');
eq(EXERCISE_2.judge.length, 3, '判断3题');
eq(EXERCISE_2.judge[0].answer, false, '判断1 赤霉素决定分化 错');
has(EXERCISE_2.judge[0].why, '基因的选择性表达', '判断1解析');
eq(EXERCISE_2.judge[1].answer, true, '判断2 脱落酸促脱落 对');
eq(EXERCISE_2.judge[2].answer, false, '判断3 细胞分裂素促伸长 错');
has(EXERCISE_2.judge[2].why, '细胞分裂素促进细胞分裂', '判断3解析');
eq(EXERCISE_2.choice.length, 1, '选择1题');
eq(EXERCISE_2.choice[0].answer, 'A', '选择题答案A');
has(EXERCISE_2.choice[0].why, '促进乙烯的合成', '选择题解析');
eq(EXERCISE_2.choice[0].options.length, 4, '四选项');
eq(EXERCISE_2.extension.length, 2, '拓展2题');
has(EXERCISE_2.extension[0].answerInferred, '脱落酸', '拓展1脱落酸');
has(EXERCISE_2.extension[1].answerInferred, '乙烯', '拓展2乙烯');

/* ── 17 第3节问题探讨 ── */
sec('17 第3节问题探讨');
has(SECTION3_OPENING.section, '植物生长调节剂', '节名');
has(SECTION3_OPENING.case, '玫瑰葡萄', '案例玫瑰葡萄');
has(SECTION3_OPENING.reason, '含量非常少', '原因含量少');
has(SECTION3_OPENING.reason, '提取困难', '原因提取困难');
eq(SECTION3_OPENING.focus.length, 2, '两个聚焦问题');
eq(SECTION3_OPENING.answersInferred.length, 1, '一个推理答案');
has(SECTION3_OPENING.answersInferred[0], '原料广泛', '答案含原料广泛');
eq(SECTION3_OPENING.answerInferred, true, '答案 inferred');

/* ── 18 植物生长调节剂 ── */
sec('18 植物生长调节剂');
has(GROWTH_REGULATOR.def, '人工合成的', '定义含人工合成');
has(GROWTH_REGULATOR.def, '植物生长调节剂', '定义术语');
eq(GROWTH_REGULATOR.advantages.length, 3, '三优点');
eq(GROWTH_REGULATOR.advantages, ['原料广泛', '容易合成', '效果稳定'], '优点内容');
eq(GROWTH_REGULATOR.categories.length, 2, '两大类');
has(GROWTH_REGULATOR.categories[0].name, '与植物激素类似', '第1类');
has(GROWTH_REGULATOR.categories[0].example, '吲哚丁酸', '第1类举例');
has(GROWTH_REGULATOR.categories[1].name, '完全不同', '第2类');
has(GROWTH_REGULATOR.categories[1].example, 'α-萘乙酸', '第2类举例NAA');
has(GROWTH_REGULATOR.categories[1].example, '矮壮素', '第2类举例矮壮素');
has(GROWTH_REGULATOR.regulation, '农药管理范围', '属农药管理');
has(GROWTH_REGULATOR.approval, '禁止在肥料中添加', '禁添加肥料');
eq(GROWTH_REGULATOR.regulationHistory.length, 3, '三条法规');
eq(GROWTH_REGULATOR.regulationHistory[0].year, 1989, '1989');
eq(GROWTH_REGULATOR.regulationHistory[1].year, 1997, '1997');
eq(GROWTH_REGULATOR.regulationHistory[2].year, 2011, '2011');
eq(GROWTH_REGULATOR.keyInferred, true, 'key inferred');

/* ── 19 调节剂施用要点与预实验 ── */
sec('19 调节剂施用要点与预实验');
eq(REGULATOR_APPLICATION.factorsList.length, 5, '五个影响因素');
eq(REGULATOR_APPLICATION.factorsList, ['施用浓度', '施用时间', '施用部位', '植物生理状态', '气候条件'], '因素内容');
has(REGULATOR_APPLICATION.notFertilizer, '不是营养物质', '不是营养物质');
has(REGULATOR_APPLICATION.notFertilizer, '不是万灵药', '不是万灵药');
has(REGULATOR_APPLICATION.example, '乙烯利', '举例乙烯利');
has(REGULATOR_APPLICATION.preExperiment.def, '摸索条件', '预实验摸条件');
has(REGULATOR_APPLICATION.preExperiment.def, '检验实验设计的科学性和可行性', '预实验验可行性');
has(REGULATOR_APPLICATION.preExperiment.warning, '也必须像正式实验一样认真进行', '预实验警告');
eq(REGULATOR_APPLICATION.keyInferred, true, 'key inferred');

/* ── 20 探索实验两种方法 ── */
sec('20 探索实验两种方法');
eq(REGULATOR_APPLICATION.methods.length, 2, '两种处理方法');
eq(REGULATOR_APPLICATION.methods[0].name, '浸泡法', '第1种浸泡法');
eq(REGULATOR_APPLICATION.methods[0].depth, '3 cm', '浸泡法深度');
eq(REGULATOR_APPLICATION.methods[0].time, '几小时至一天', '浸泡法时间');
has(REGULATOR_APPLICATION.methods[0].detail, '浓度较小', '浸泡法浓度较小');
eq(REGULATOR_APPLICATION.methods[1].name, '沾蘸法', '第2种沾蘸法');
eq(REGULATOR_APPLICATION.methods[1].depth, '1.5 cm', '沾蘸法深度');
eq(REGULATOR_APPLICATION.methods[1].time, '约 5 s', '沾蘸法时间');
has(REGULATOR_APPLICATION.methods[1].detail, '浓度较高', '沾蘸法浓度较高');
has(REGULATOR_APPLICATION.explore.variable, '2,4-D', '探索实验含2,4-D');
has(REGULATOR_APPLICATION.explore.control, '控制无关变量', '控制无关变量');
has(REGULATOR_APPLICATION.explore.plot, '以根的数目为纵坐标', '纵坐标根数目');

/* ── 21 乙烯利 ── */
sec('21 乙烯利');
has(REGULATOR_APPLICATION.ethylene.property, 'pH<3.5', 'pH阈值');
eq(REGULATOR_APPLICATION.ethylene.ph, 3.5, 'ph 数值');
has(REGULATOR_APPLICATION.ethylene.property, '分解释放出乙烯', '释放乙烯');
has(REGULATOR_APPLICATION.ethylene.effect, '诱导水果自身产生乙烯', '诱导自身产乙烯');
has(REGULATOR_APPLICATION.ethylene.safety, '遇到明火可燃烧', '防火');
has(REGULATOR_APPLICATION.ethylene.safety, '刺激性', '刺激性');
has(REGULATOR_APPLICATION.ethylene.why, '腐烂', '未熟采摘原因');

/* ── 22 第3节练习 ── */
sec('22 第3节练习');
eq(EXERCISE_3.judge.length, 2, '判断2题');
eq(EXERCISE_3.judge[0].answer, false, '判断1 调节剂就是激素 错');
has(EXERCISE_3.judge[0].why, '人工合成的', '判断1解析');
eq(EXERCISE_3.judge[1].answer, false, '判断2 一定提高产量 错');
has(EXERCISE_3.judge[1].why, '并不必然会增产', '判断2解析');
eq(EXERCISE_3.choice.length, 1, '选择1题');
eq(EXERCISE_3.choice[0].answer, null, '选择题答案不可推');
has(EXERCISE_3.choice[0].why, '曲线', '选择题 caveat');
eq(EXERCISE_3.choice[0].options.length, 4, '四选项');
eq(EXERCISE_3.extension.length, 2, '拓展2题');
has(EXERCISE_3.extension[0].answerInferred, '乙烯利', '拓展1乙烯利');
has(EXERCISE_3.extension[1].answerInferred, '预实验', '拓展2预实验');
has(EXERCISE_3.note, '截断', 'note 提截断');

/* ── 23 第4节问题探讨 ── */
sec('23 第4节问题探讨');
has(SECTION4_OPENING.section, '环境因素', '节名');
has(SECTION4_OPENING.case, '根向地生长', '根向地');
has(SECTION4_OPENING.case, '茎背地生长', '茎背地');
eq(SECTION4_OPENING.questions.length, 2, '两问');
has(SECTION4_OPENING.questions[1], '天宫二号', '天宫二号');
has(SECTION4_OPENING.conclusion, '光、温度、重力', '三类环境因素');
eq(SECTION4_OPENING.focus.length, 3, '三个聚焦问题');
eq(SECTION4_OPENING.answersInferred.length, 2, '两个推理答案');
has(SECTION4_OPENING.answersInferred[1], '微重力', '答案2微重力');
eq(SECTION4_OPENING.answerInferred, true, '答案 inferred');

/* ── 24 光对植物生长发育的调节 ── */
sec('24 光对植物生长发育的调节');
has(LIGHT_REGULATION.def, '光作为一种信号', '光是信号');
has(LIGHT_REGULATION.def, '全过程', '调控全过程');
has(LIGHT_REGULATION.notJustEnergy, '光只是起提供能量的作用吗', '不仅供能');
eq(LIGHT_REGULATION.cases.length, 3, '三组资料');
has(LIGHT_REGULATION.cases[0].content, '烟草和莴苣', '资料1烟草莴苣');
has(LIGHT_REGULATION.cases[0].note, '种子一般较小', '资料1小种子');
has(LIGHT_REGULATION.cases[1].content, '豆芽', '资料2豆芽');
has(LIGHT_REGULATION.cases[1].content, '不含叶绿素', '资料2无叶绿素');
has(LIGHT_REGULATION.cases[2].content, '菠菜', '资料3菠菜');
eq(LIGHT_REGULATION.spinachHours, 13, '菠菜13小时');
has(LIGHT_REGULATION.cases[2].content, '菊、水稻', '昼短才开花的植物');
eq(LIGHT_REGULATION.keyInferred, true, 'key inferred');

/* ── 25 光敏色素与反应机制 ── */
sec('25 光敏色素与反应机制');
has(LIGHT_REGULATION.phytochrome.nature, '色素—蛋白复合体', '色素蛋白复合体');
has(LIGHT_REGULATION.phytochrome.distribution, '各个部位', '分布各部位');
has(LIGHT_REGULATION.phytochrome.distribution, '分生组织', '分生组织丰富');
has(LIGHT_REGULATION.phytochrome.absorption, '红光和远红光', '吸收红光远红光');
has(LIGHT_REGULATION.phytochrome.otherReceptors, '感受蓝光的受体', '蓝光受体');
has(LIGHT_REGULATION.phytochrome.mechanism, '影响特定基因的表达', '影响基因表达');
eq(LIGHT_REGULATION.phytochrome.chain.length, 5, '反应链五步');
eq(LIGHT_REGULATION.phytochrome.chain[0], '光敏色素被激活，结构发生变化', '链1激活');
has(LIGHT_REGULATION.phytochrome.chain[2], '转录变化', '链3转录');
eq(LIGHT_REGULATION.phytochrome.chain[3], '翻译', '链4翻译');
has(LIGHT_REGULATION.figureCaveat, '打散', '图注 caveat');

/* ── 26 温度调节 ── */
sec('26 温度调节');
has(TEMPERATURE_GRAVITY.temperature.range, '一定的温度范围内', '温度范围');
has(TEMPERATURE_GRAVITY.temperature.distribution, '地域性', '地域性由温度决定');
eq(TEMPERATURE_GRAVITY.temperature.cases.length, 2, '两个温度案例');
has(TEMPERATURE_GRAVITY.temperature.cases[0].content, '年轮', '案例1年轮');
has(TEMPERATURE_GRAVITY.temperature.cases[0].reason, '春夏季细胞分裂快', '年轮春夏');
has(TEMPERATURE_GRAVITY.temperature.cases[0].reason, '颜色较浅', '年轮浅色');
has(TEMPERATURE_GRAVITY.temperature.cases[0].reason, '秋冬季细胞分裂慢', '年轮秋冬');
has(TEMPERATURE_GRAVITY.temperature.cases[0].reason, '颜色较深', '年轮深色');
has(TEMPERATURE_GRAVITY.temperature.cases[1].content, '春化作用', '案例2春化');
has(TEMPERATURE_GRAVITY.temperature.cases[1].content, '低温', '春化是低温');
has(TEMPERATURE_GRAVITY.temperature.cases[1].content, '冬小麦', '冬小麦');
has(TEMPERATURE_GRAVITY.temperature.cases[1].answerInferred, '避免在冬季来临前开花', '春化意义');

/* ── 27 重力调节与平衡石假说 ── */
sec('27 重力调节与平衡石假说');
has(TEMPERATURE_GRAVITY.gravity.def, '重力的调节下形成', '重力调节');
has(TEMPERATURE_GRAVITY.gravity.mechanism, '将重力信号转换成运输生长素的信号', '重力转生长素信号');
has(TEMPERATURE_GRAVITY.gravity.mechanism, '生长素分布的不均衡', '分布不均衡');
has(TEMPERATURE_GRAVITY.gravity.answerInferred, '深入土壤', '向地意义');
has(TEMPERATURE_GRAVITY.gravity.statolith.name, '淀粉—平衡石假说', '假说名');
has(TEMPERATURE_GRAVITY.gravity.statolith.def, '富含「淀粉体」的细胞', '平衡石细胞定义');
has(TEMPERATURE_GRAVITY.gravity.statolith.def, '平衡石细胞', '平衡石细胞');
has(TEMPERATURE_GRAVITY.gravity.statolith.process, '沿着重力方向沉降', '淀粉体沉降');
has(TEMPERATURE_GRAVITY.gravity.statolith.process, '不对称分布', '不对称分布');
has(TEMPERATURE_GRAVITY.experiment.title, '根冠', '实验验证根冠');
has(TEMPERATURE_GRAVITY.experiment.material, '玉米粒', '实验材料玉米');
eq(TEMPERATURE_GRAVITY.experiment.designInferredFlag, true, '实验设计 inferred');
eq(TEMPERATURE_GRAVITY.keyInferred, true, 'key inferred');

/* ── 28 整体调控三方面 ── */
sec('28 整体调控三方面');
has(OVERALL_REGULATION.three, '基因表达调控', '三方面1基因');
has(OVERALL_REGULATION.three, '激素调节', '三方面2激素');
has(OVERALL_REGULATION.three, '环境因素调节', '三方面3环境');
has(OVERALL_REGULATION.three, '共同完成', '共同完成');
eq(OVERALL_REGULATION.parts.length, 3, '三部分');
eq(OVERALL_REGULATION.parts.map(p => p.name), ['基因表达调控', '激素调节', '环境因素调节'], '三部分名称');
has(OVERALL_REGULATION.parts[0].detail, '全套基因', '基因全套');
has(OVERALL_REGULATION.parts[0].detail, '选择性表达', '选择性表达');
has(OVERALL_REGULATION.parts[1].detail, '影响细胞的基因表达', '激素影响基因表达');
has(OVERALL_REGULATION.parts[2].detail, '也受到环境因素的影响', '激素受环境影响');
eq(OVERALL_REGULATION.relationChain.length, 4, '关系链四步');
eq(OVERALL_REGULATION.relationChain[0], '环境变化', '链1环境');
eq(OVERALL_REGULATION.relationChain[3], '器官与个体水平的变化', '链4器官个体');
eq(OVERALL_REGULATION.keyInferred, true, 'key inferred');

/* ── 29 第4节练习 ── */
sec('29 第4节练习');
eq(EXERCISE_4.judge.length, 3, '判断3题');
eq(EXERCISE_4.judge[0].answer, false, '判断1 完全由激素控制 错');
has(EXERCISE_4.judge[0].why, '共同完成', '判断1解析');
eq(EXERCISE_4.judge[1].answer, true, '判断2 环境因素 对');
eq(EXERCISE_4.judge[2].answer, true, '判断3 基因表达调控 对');
eq(EXERCISE_4.choice.length, 0, '本节无选择题');
has(EXERCISE_4.chart.answerInferred, '概念图', '概念图答案');
eq(EXERCISE_4.lightTable.rows.length, 4, '莴苣表四行');
eq(EXERCISE_4.lightTable.rows[0].result, '不发芽', '行1不发芽');
eq(EXERCISE_4.lightTable.rows[1].result, '不发芽', '行2不发芽');
eq(EXERCISE_4.lightTable.rows[2].result, '发芽', '行3发芽');
eq(EXERCISE_4.lightTable.rows[3].result, '不发芽', '行4不发芽');
has(EXERCISE_4.lightTable.answersInferred[0], '最后一次照射', '结论最后一次照射');
has(EXERCISE_4.lightTable.answersInferred[1], '自然光', '答案2自然光');
eq(EXERCISE_4.lightTable.answerInferred, true, '表答案 inferred');
eq(EXERCISE_4.lightTable.caveatInferred, true, '表 caveat inferred');
eq(EXERCISE_4.extension.length, 1, '拓展1题');
has(EXERCISE_4.extension[0].answerInferred, '生物钟', '拓展生物钟');
has(EXERCISE_4.note, '残缺', 'note 提残缺');

/* ── 30 花期调控 ── */
sec('30 花期调控');
has(FLOWERING_CONTROL.title, '调控花期', '标题');
has(FLOWERING_CONTROL.fact, '菊花', '菊花例');
eq(FLOWERING_CONTROL.ways.length, 4, '四条途径');
eq(FLOWERING_CONTROL.ways.map(w => w.name), ['温度处理', '光照处理', '生长调节剂处理', '栽培措施处理'], '四途径名称');
has(FLOWERING_CONTROL.ways[3].detail, '修剪、摘心、水肥控制', '栽培措施细节');
eq(FLOWERING_CONTROL.cases.length, 2, '两个案例');
has(FLOWERING_CONTROL.cases[0].name, '月季', '案例1月季');
has(FLOWERING_CONTROL.cases[0].detail, '2008 年', '2008奥运会');
has(FLOWERING_CONTROL.cases[1].detail, '夜间补光', '案例2补光');
has(FLOWERING_CONTROL.significance, '错峰生产', '意义错峰');
has(FLOWERING_CONTROL.benefit, '收益', '效益');
eq(FLOWERING_CONTROL.keyInferred, true, 'key inferred');

/* ── 31 本章小结 ── */
sec('31 本章小结');
eq(PLANT_SKELETON.summaryPoints.length, 6, '小结六条');
eq(PLANT_SKELETON.goals.length, 5, '目标五条');
has(PLANT_SKELETON.summaryPoints[0], '传递信息', '小结1信息');
has(PLANT_SKELETON.summaryPoints[0], '微量', '小结1微量');
has(PLANT_SKELETON.summaryPoints[1], '生长素、赤霉素、细胞分裂素、乙烯和脱落酸', '小结2五类');
has(PLANT_SKELETON.summaryPoints[2], '浓度较低时促进生长', '小结3低浓度促');
has(PLANT_SKELETON.summaryPoints[3], '比例关系', '小结4比例');
has(PLANT_SKELETON.summaryPoints[3], '不是某种激素的绝对含量', '小结4非绝对含量');
has(PLANT_SKELETON.summaryPoints[4], '始终在环境因素的影响', '小结5环境');
has(PLANT_SKELETON.summaryPoints[5], '相互作用、协调配合', '小结6协调');
has(PLANT_SKELETON.goals[0], '科学探究', '目标1科学探究');
has(PLANT_SKELETON.goals[1], '适度与平衡', '目标2适度平衡');
has(PLANT_SKELETON.goals[4], '科学、技术、社会与环境', '目标5STS');

/* ── 32 三层骨架 ── */
sec('32 三层骨架');
eq(PLANT_SKELETON.threeLevels.length, 3, '三层');
eq(PLANT_SKELETON.threeLevels.map(l => l.level), ['discovery', 'substance', 'regulation'], '三层名称');
has(PLANT_SKELETON.threeLevels[0].answer, '达尔文', '第1层达尔文');
has(PLANT_SKELETON.threeLevels[0].answer, 'IAA', '第1层IAA');
has(PLANT_SKELETON.threeLevels[1].answer, '油菜素内酯', '第2层油菜素内酯');
has(PLANT_SKELETON.threeLevels[2].answer, '协同、拮抗、上下游、比例、顺序', '第3层五种方式');
has(PLANT_SKELETON.threeLevels[2].answer, '平衡石', '第3层平衡石');
eq(PLANT_SKELETON.threeLevels[0].unit, '实验与证据', '第1层单位');
eq(PLANT_SKELETON.threeLevels[1].unit, '激素种类与作用', '第2层单位');
eq(PLANT_SKELETON.threeLevels[2].unit, '网络与环境信号', '第3层单位');
has(PLANT_SKELETON.unitShift, '器官与浓度/比例', '观察单位切换');
eq(PLANT_SKELETON.unitShiftInferred, true, '单位切换 inferred');
eq(PLANT_SKELETON.keyInferred, true, 'key inferred');

/* ── 33 跨章链接 ── */
sec('33 跨章链接');
eq(PLANT_SKELETON.links.length, 4, '四条链接');
has(PLANT_SKELETON.links[0].to, '第3章', '链接到第3章');
has(PLANT_SKELETON.links[0].how, '信号转导', '链接1信号转导');
has(PLANT_SKELETON.links[1].to, '第4章', '链接到第4章');
has(PLANT_SKELETON.links[1].how, '网络调控', '链接2网络调控');
has(PLANT_SKELETON.links[2].to, '第6章', '链接到必修1第6章');
has(PLANT_SKELETON.links[2].how, '细胞分裂', '链接3细胞分裂');
has(PLANT_SKELETON.links[3].to, '第4章', '链接到必修2第4章');
has(PLANT_SKELETON.links[3].how, '基因表达', '链接4基因表达');
has(PLANT_SKELETON.linksNote, '信号—受体—基因表达', '链接注含通用链路');
eq(PLANT_SKELETON.linksNoteInferred, true, '链接注 inferred');

/* ── 34 复习选择题 ── */
sec('34 复习选择题');
eq(REVIEW_5.choice.length, 4, '四道选择题');
eq(REVIEW_5.choice[0].answer, 'B', '第1题答案B');
has(REVIEW_5.choice[0].why, '顶端优势', '第1题解析');
eq(REVIEW_5.choice[0].options.length, 4, '第1题四选项');
eq(REVIEW_5.choice[1].answer, 'C', '第2题答案C');
has(REVIEW_5.choice[1].why, '体细胞', '第2题解析');
has(REVIEW_5.choice[1].why, '无子西瓜', '第2题辨析无子西瓜');
eq(REVIEW_5.choice[2].answer, 'A', '第3题答案A');
has(REVIEW_5.choice[2].why, '脱落酸主要起抑制作用', '第3题解析');
eq(REVIEW_5.choice[3].answer, 'A', '第4题答案A');
has(REVIEW_5.choice[3].why, '赤霉素促进果实发育', '第4题解析');
has(REVIEW_5.choiceNote, '错位', '选项错位说明');
ok(REVIEW_5.choice.every(c => ['A', 'B', 'C', 'D'].includes(c.answer)), '四题答案都是ABCD之一');

/* ── 35 复习非选择题 ── */
sec('35 复习非选择题');
eq(REVIEW_5.nonChoice.length, 2, '两道非选择题');
const nc1 = REVIEW_5.nonChoice[0];
eq(nc1.treatments.length, 5, '豌豆实验五组');
eq(nc1.treatments.map(t => t.k), ['a', 'b', 'c', 'd', 'e'], '五组编号');
has(nc1.treatments[0].t, '赤霉素', 'a组赤霉素');
has(nc1.treatments[2].t, '细胞分裂素', 'c组细胞分裂素');
has(nc1.treatments[3].t, '生长素', 'd组生长素');
eq(nc1.questions.length, 3, '豌豆实验三问');
eq(nc1.answersInferred.length, 3, '三个推理答案');
has(nc1.answersInferred[0], '细胞分裂素', '答案1细胞分裂素');
has(nc1.answersInferred[1], '分生组织', '答案2分生组织');
has(nc1.answersInferred[2], '相对含量', '答案3相对含量');
eq(nc1.answerInferred, true, '答案 inferred');
eq(nc1.caveatInferred, true, 'caveat inferred');
const nc2 = REVIEW_5.nonChoice[1];
has(nc2.design, '11 株', '11株');
eq(nc2.groups.connected, '6~11 号', '相连组6~11');
eq(nc2.groups.unconnected, '1~5 号', '不连组1~5');
eq(nc2.groups.stimulated, '6 号', '刺激6号');
eq(nc2.questions.length, 4, '干旱实验四问');
eq(nc2.answersInferred.length, 4, '四个推理答案');
has(nc2.answersInferred[2], '地下部分', '答案3地下部分');
has(nc2.answersInferred[3], '脱落酸', '答案4脱落酸');
eq(nc2.answerInferred, true, '答案 inferred');
eq(nc2.caveatInferred, true, 'caveat inferred');
has(REVIEW_5.note, '配图全丢', 'note 提配图');

/* ── 36 易错点结构 ── */
sec('36 易错点结构');
ok(TRAPS.length >= 130, `易错点不少于 130 条（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => typeof t.q === 'string' && t.q.length > 0), '每条都有 q');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每条 answer 是布尔');
ok(TRAPS.every(t => typeof t.why === 'string' && t.why.length > 0), '每条都有 why');
ok(TRAPS.every(t => t.q !== t.why), 'q 与 why 不同');
const qs = TRAPS.map(t => t.q);
const dup = qs.filter((q, i) => qs.indexOf(q) !== i);
eq(dup.length, 0, `易错点无重复（重复：${dup.slice(0, 3).join(' | ')}）`);
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 0 && fCount > 0, '对错都非零');
ok(Math.min(tCount, fCount) / TRAPS.length > 0.2, '对错比例不过度失衡');
ok(TRAPS.every(t => t.q.endsWith('。') || t.q.endsWith('？') || t.q.endsWith('?')), '每句以标点结尾');

/* ── 37 函数 hormoneOf ── */
sec('37 函数 hormoneOf');
eq(hormoneOf('生长素').激素, '生长素', '生长素');
has(hormoneOf('生长素').合成部位, '芽、幼嫩的叶和发育中的种子', '生长素合成部位');
eq(hormoneOf('赤霉素').英文缩写, 'GA', '赤霉素缩写');
has(hormoneOf('赤霉素').合成部位, '未成熟的种子', '赤霉素合成部位');
eq(hormoneOf('细胞分裂素').激素, '细胞分裂素', '细胞分裂素');
eq(hormoneOf('乙烯').促抑倾向, '促', '乙烯促');
eq(hormoneOf('脱落酸').促抑倾向, '抑', '脱落酸抑');
eq(hormoneOf('脱落酸').主要作用.length, 4, '脱落酸四条作用');
has(hormoneOf('脱落酸').主要作用[1], '促进气孔关闭', '脱落酸促气孔关闭');
eq(hormoneOf('油菜素内酯').激素, '油菜素内酯', '油菜素内酯');
eq(hormoneOf('IAA').激素, '生长素', 'IAA 别名');
eq(hormoneOf('GA').激素, '赤霉素', 'GA 别名');
eq(hormoneOf('ABA').激素, '脱落酸', 'ABA 别名');
eq(hormoneOf('未知激素').合成部位, null, '未知返回 null 字段');
has(hormoneOf('未知激素').说明, '未匹配', '未知有说明');
eq(hormoneOf(''), null, '空串返回 null');
eq(hormoneOf(null), null, 'null 返回 null');
eq(hormoneOf(), null, '无参返回 null');

/* ── 38 函数 discoveryStepOf ── */
sec('38 函数 discoveryStepOf');
has(discoveryStepOf(1).内容, '达尔文', '第1步达尔文');
eq(discoveryStepOf(1).步数, 1, '步数1');
eq(discoveryStepOf(1).总步数, 5, '总步数5');
has(discoveryStepOf(2).内容, '琼脂片', '第2步琼脂片');
has(discoveryStepOf(3).内容, '分布不均匀', '第3步分布不均匀');
has(discoveryStepOf(4).内容, '生长素', '第4步命名');
has(discoveryStepOf(5).内容, 'IAA', '第5步IAA');
eq(discoveryStepOf(6).内容, null, '越界返回 null 字段');
has(discoveryStepOf(6).说明, '超出范围', '越界说明');
eq(discoveryStepOf(0).内容, null, '0 越界');
eq(discoveryStepOf(''), null, '空串返回 null');
eq(discoveryStepOf('abc'), null, '非数字返回 null');
eq(discoveryStepOf(null), null, 'null 返回 null');
ok(DISCOVERY_STEPS.every((s, i) => discoveryStepOf(i + 1).内容 === s), '每步内容与数组一致');

/* ── 39 函数 organSensitivityOf ── */
sec('39 函数 organSensitivityOf');
eq(organSensitivityOf('根').敏感程度, '最高', '根最敏感');
eq(organSensitivityOf('根').排序, 1, '根排1');
eq(organSensitivityOf('芽').敏感程度, '中等', '芽中等');
eq(organSensitivityOf('芽').排序, 2, '芽排2');
eq(organSensitivityOf('茎').敏感程度, '最低', '茎最低');
eq(organSensitivityOf('茎').排序, 3, '茎排3');
eq(organSensitivityOf('叶').敏感程度, null, '叶未匹配');
has(organSensitivityOf('叶').说明, '未匹配', '叶有说明');
eq(organSensitivityOf('根').依据Inferred, true, '依据 inferred');
eq(organSensitivityOf(''), null, '空串返回 null');
eq(organSensitivityOf(null), null, 'null 返回 null');
ok(organSensitivityOf('根').排序 < organSensitivityOf('芽').排序, '根比芽敏感');
ok(organSensitivityOf('芽').排序 < organSensitivityOf('茎').排序, '芽比茎敏感');

/* ── 40 函数 hormoneRelationOf ── */
sec('40 函数 hormoneRelationOf');
eq(hormoneRelationOf('生长素', '细胞分裂素').关系, '协同', '生长素+细胞分裂素协同');
has(hormoneRelationOf('生长素', '细胞分裂素').说明, '细胞核的分裂', '协同说明');
eq(hormoneRelationOf('赤霉素', '脱落酸').关系, '拮抗', '赤霉素+脱落酸拮抗');
has(hormoneRelationOf('赤霉素', '脱落酸').说明, '种子萌发', '拮抗说明');
eq(hormoneRelationOf('生长素', '乙烯').关系, '上下游（负反馈）', '生长素+乙烯上下游');
has(hormoneRelationOf('生长素', '乙烯').说明, '反过来会抑制', '负反馈说明');
eq(hormoneRelationOf('细胞分裂素', '脱落酸').关系, '拮抗', '细胞分裂素+脱落酸拮抗');
eq(hormoneRelationOf('油菜素内酯', '脱落酸').关系, '拮抗', '油菜素内酯+脱落酸拮抗');
eq(hormoneRelationOf('赤霉素', '乙烯').关系, '部分重叠', '赤霉素+乙烯部分重叠');
eq(hormoneRelationOf('生长素', '脱落酸').关系, null, '未描述关系返回 null 字段');
has(hormoneRelationOf('生长素', '脱落酸').说明, '未明确描述', '未描述有说明');
eq(hormoneRelationOf('生长素', '生长素').关系, null, '同类激素无关系');
has(hormoneRelationOf('生长素', '生长素').说明, '同一类激素', '同类激素说明');
eq(hormoneRelationOf('生长素', '未知物').关系, null, '未知激素无关系');
eq(hormoneRelationOf('', '生长素'), null, '空串返回 null');
eq(hormoneRelationOf('生长素', null), null, 'null 返回 null');
eq(hormoneRelationOf(), null, '无参返回 null');
eq(hormoneRelationOf('生长素', '细胞分裂素').关系, hormoneRelationOf('细胞分裂素', '生长素').关系, '顺序无关');

/* ── 41 函数 regulatorTypeOf ── */
sec('41 函数 regulatorTypeOf');
has(regulatorTypeOf('吲哚丁酸').类别, '与植物激素类似', '吲哚丁酸结构类似');
eq(regulatorTypeOf('吲哚丁酸').类别, '分子结构和生理效应与植物激素类似', '吲哚丁酸完整类别');
has(regulatorTypeOf('IBA').类别, '与植物激素类似', 'IBA 别名');
eq(regulatorTypeOf('NAA').类别, '分子结构与植物激素完全不同，但生理效应类似', 'NAA 结构不同');
has(regulatorTypeOf('萘乙酸').类别, '完全不同', '萘乙酸中文名');
eq(regulatorTypeOf('矮壮素').类别, '分子结构与植物激素完全不同，但生理效应类似', '矮壮素结构不同');
eq(regulatorTypeOf('2,4-D').类别, null, '2,4-D 教材未明确分类');
has(regulatorTypeOf('2,4-D').说明, '未明确分类', '2,4-D 有说明');
eq(regulatorTypeOf('乙烯利').类别, null, '乙烯利教材未明确分类');
eq(regulatorTypeOf(''), null, '空串返回 null');
eq(regulatorTypeOf(null), null, 'null 返回 null');
has(regulatorTypeOf('吲哚丁酸').依据, '教材原文', '依据为教材原文');

/* ── 42 函数 tropismOf ── */
sec('42 函数 tropismOf');
eq(tropismOf('单侧光照射').向性, '向光性', '向光性');
eq(tropismOf('单侧光照射').英文, 'phototropism', '向光性英文');
eq(tropismOf('单侧光照射').教材明确, true, '向光性教材明确');
has(tropismOf('单侧光照射').定义, '朝向光源方向生长', '向光性定义');
eq(tropismOf('根向下生长').向性, '向地性', '向地性');
has(tropismOf('根向下生长').感受部位, '根冠', '向地性感受部位');
eq(tropismOf('茎向上生长').向性, '背地性', '背地性');
eq(tropismOf('根向水').向性, '向水性', '向水性');
eq(tropismOf('根向水').教材明确, false, '向水性非教材明确');
eq(tropismOf('根向肥').向性, '向化性', '向化性');
eq(tropismOf('未知场景').向性, null, '未知返回 null 字段');
has(tropismOf('未知场景').说明, '未匹配', '未知有说明');
eq(tropismOf(''), null, '空串返回 null');
eq(tropismOf(null), null, 'null 返回 null');

/* ── 43 函数 hormoneByEffect ── */
sec('43 函数 hormoneByEffect');
eq(hormoneByEffect('促进果实成熟').激素, '乙烯', '促成熟=乙烯');
eq(hormoneByEffect('催熟').激素, '乙烯', '催熟=乙烯');
eq(hormoneByEffect('促进细胞伸长').激素, '赤霉素', '促伸长=赤霉素');
eq(hormoneByEffect('引起植株增高').激素, '赤霉素', '增高=赤霉素');
eq(hormoneByEffect('抑制细胞分裂').激素, '脱落酸', '抑分裂=脱落酸');
eq(hormoneByEffect('促进气孔关闭').激素, '脱落酸', '气孔关闭=脱落酸');
eq(hormoneByEffect('维持种子休眠').激素, '脱落酸', '维持休眠=脱落酸');
eq(hormoneByEffect('促进细胞分裂').激素, '细胞分裂素', '促分裂=细胞分裂素');
eq(hormoneByEffect('促进侧枝发育').激素, '细胞分裂素', '侧枝发育=细胞分裂素');
eq(hormoneByEffect('促进侧根发生').激素, '生长素', '侧根=生长素');
eq(hormoneByEffect('顶端优势').激素, '生长素', '顶端优势=生长素');
eq(hormoneByEffect('促进花粉管生长').激素, '油菜素内酯', '花粉管=油菜素内酯');
eq(hormoneByEffect('未知效果').激素, null, '未知效果返回 null 字段');
has(hormoneByEffect('未知效果').说明, '未匹配', '未知效果有说明');
eq(hormoneByEffect(''), null, '空串返回 null');
eq(hormoneByEffect(null), null, 'null 返回 null');

/* ── 44 函数 trapOf ── */
sec('44 函数 trapOf');
const t0 = TRAPS[0];
eq(trapOf(t0.q), t0, '精确命中');
eq(trapOf('单侧光会刺激胚芽鞘尖端产生生长素'), t0, '去句号命中');
eq(trapOf('这不是任何一条易错点'), null, '未匹配返回 null');
eq(trapOf(''), null, '空串返回 null');
eq(trapOf(null), null, 'null 返回 null');
eq(trapOf(undefined), null, 'undefined 返回 null');

/* ── 45 每条易错点自命中 ── */
sec('45 每条易错点自命中');
let allSelf = true;
const notSelf = [];
TRAPS.forEach((t) => { if (trapOf(t.q) !== t) { allSelf = false; notSelf.push(t.q); } });
ok(allSelf, `每条易错点都能被自身精确命中${allSelf ? '' : '；未命中：' + notSelf.slice(0, 3).join(' | ')}`);

/* ── 46 步骤数组与常量一致性 ── */
sec('46 步骤数组与常量一致性');
eq(HORMONE_TABLE.length, OTHER_HORMONES.hormones.length + 1, 'HORMONE_TABLE 比五类多一类（含生长素）');
ok(HORMONE_TABLE.every((h, i) => typeof h.name === 'string' && h.name.length > 0), 'HORMONE_TABLE 每项有 name');
ok(HORMONE_TABLE.every(h => Array.isArray(h.effects) && h.effects.length > 0), 'HORMONE_TABLE 每项有 effects');
ok(HORMONE_TABLE.every(h => typeof h.polarity === 'string'), 'HORMONE_TABLE 每项有促抑倾向');
const tableNames = HORMONE_TABLE.map(h => h.name);
eq(tableNames, ['生长素', '赤霉素', '细胞分裂素', '乙烯', '脱落酸', '油菜素内酯'], 'HORMONE_TABLE 六类顺序');
ok(OTHER_HORMONES.hormones.every(h => tableNames.includes(h.name)), '五类激素都能在 HORMONE_TABLE 找到');
ok(PHOTOTROPISM_DISCOVERY.steps.every((s, i) => s.n === i + 1), '发现史步序连续');
ok(DISCOVERY_STEPS.every((s, i) => PHOTOTROPISM_DISCOVERY.steps[i].who.split('（')[0] && s.includes(PHOTOTROPISM_DISCOVERY.steps[i].who.split('（')[0])), 'DISCOVERY_STEPS 与 steps 的人物一致');
ok(HORMONE_INTERACTION.modes.every(m => typeof m.mode === 'string' && typeof m.example === 'string'), '五种模式都有名称与举例');
ok(EXERCISE_1.judge.every((j, i) => j.n === i + 1), '练习1判断序号连续');
ok(EXERCISE_2.judge.every((j, i) => j.n === i + 1), '练习2判断序号连续');
ok(EXERCISE_4.judge.every((j, i) => j.n === i + 1), '练习4判断序号连续');
ok(REVIEW_5.choice.every((c, i) => c.n === i + 1), '复习选择题序号连续');
ok(REVIEW_5.nonChoice.every((c, i) => c.n === i + 1), '复习非选择题序号连续');

/* ── 47 Inferred 标注自检 ── */
sec('47 Inferred 标注自检');
const inferredFlags = [
  CHAPTER_OPENING.keyInferred,
  SECTION1_OPENING.answerInferred,
  PHOTOTROPISM_DISCOVERY.keyInferred,
  AUXIN_CHEMISTRY.keyInferred,
  AUXIN_FUNCTION.twoLevelsRelationInferred,
  AUXIN_FUNCTION.keyInferred,
  AUXIN_DOSE_RESPONSE.organOrderInferred,
  AUXIN_DOSE_RESPONSE.terminologyInferred,
  AUXIN_DOSE_RESPONSE.keyInferred,
  AUXIN_DOSE_RESPONSE.apicalDominance.keyInferred,
  PLANT_HORMONE_DEF.similaritiesInferred,
  PLANT_HORMONE_DEF.differencesInferred,
  PLANT_HORMONE_DEF.keyInferred,
  EVALUATE_DESIGN.answerInferred,
  EVALUATE_DESIGN.keyInferred,
  SECTION2_OPENING.answerInferred,
  OTHER_HORMONES.gibberellinHistory.lessonInferred,
  OTHER_HORMONES.figureCaveatInferred,
  OTHER_HORMONES.keyInferred,
  HORMONE_INTERACTION.keyInferred,
  SECTION3_OPENING.answerInferred,
  GROWTH_REGULATOR.keyInferred,
  REGULATOR_APPLICATION.keyInferred,
  SECTION4_OPENING.answerInferred,
  LIGHT_REGULATION.keyInferred,
  TEMPERATURE_GRAVITY.experiment.designInferredFlag,
  TEMPERATURE_GRAVITY.keyInferred,
  OVERALL_REGULATION.keyInferred,
  EXERCISE_4.lightTable.answerInferred,
  EXERCISE_4.lightTable.caveatInferred,
  FLOWERING_CONTROL.keyInferred,
  PLANT_SKELETON.unitShiftInferred,
  PLANT_SKELETON.linksNoteInferred,
  PLANT_SKELETON.keyInferred,
  REVIEW_5.nonChoice[0].answerInferred,
  REVIEW_5.nonChoice[0].caveatInferred,
  REVIEW_5.nonChoice[1].answerInferred,
  REVIEW_5.nonChoice[1].caveatInferred,
];
ok(inferredFlags.length >= 30, `Inferred 标记不少于 30 项（实际 ${inferredFlags.length}）`);
eq(inferredFlags.every(f => f === true), true, '所有推理项均已标注 inferred');
ok(inferredFlags.every(f => typeof f === 'boolean'), '所有 Inferred 标记都是布尔');
eq(EXERCISE_1.noteInferred, false, 'note 标注为非推理');
eq(EXERCISE_2.noteInferred, false, '练习2 note 非推理');
eq(EXERCISE_3.noteInferred, false, '练习3 note 非推理');
eq(EXERCISE_4.noteInferred, false, '练习4 note 非推理');
eq(REVIEW_5.noteInferred, false, '复习 note 非推理');

/* ── 48 空值与降级 ── */
sec('48 空值与降级');
const funcs = [hormoneOf, discoveryStepOf, organSensitivityOf, regulatorTypeOf, tropismOf, hormoneByEffect];
funcs.forEach((f, i) => {
  eq(f(''), null, `函数${i + 1} 空串返回 null`);
  eq(f(null), null, `函数${i + 1} null 返回 null`);
  eq(f(undefined), null, `函数${i + 1} undefined 返回 null`);
  eq(f(), null, `函数${i + 1} 无参返回 null`);
});
eq(hormoneRelationOf('', ''), null, '二元函数空串返回 null');
eq(hormoneRelationOf(null, null), null, '二元函数 null 返回 null');
eq(trapOf(''), null, 'trapOf 空串返回 null');
eq(trapOf(null), null, 'trapOf null 返回 null');
ok(hormoneOf('未知').合成部位 === null && typeof hormoneOf('未知').说明 === 'string', '未匹配返回对象含 null 字段与说明');
ok(discoveryStepOf(99).内容 === null && typeof discoveryStepOf(99).说明 === 'string', '越界返回对象含 null 字段与说明');
ok(tropismOf('未知').向性 === null && typeof tropismOf('未知').说明 === 'string', '向性未匹配返回对象');
eq(trapOf('完全不存在的一条易错点内容'), null, 'trapOf 未匹配返回 null 而非对象');

/* ── 49 数据一致性交叉校验 ── */
sec('49 数据一致性交叉校验');
ok(CHAPTER_OPENING.key.includes('基因表达调控'), '章首页骨架与整体调控一致');
ok(PLANT_SKELETON.summaryPoints[5].includes('基因控制'), '小结第6条含基因控制');
ok(OVERALL_REGULATION.three.includes('基因表达调控'), '整体调控三方面含基因表达调控');
ok(HORMONE_TABLE.find(h => h.name === '生长素').effects.some(e => e.includes('侧根')), 'HORMONE_TABLE 生长素含侧根');
ok(AUXIN_FUNCTION.organLevel.includes('侧根'), 'AUXIN_FUNCTION 器官水平含侧根');
ok(AUXIN_CHEMISTRY.transport.polarNature.includes('主动运输'), '极性运输是主动运输');
ok(EXERCISE_1.judge[1].why.includes('主动运输'), '练习1判断2解析含主动运输');
ok(HORMONE_TABLE.find(h => h.name === '脱落酸').effects.some(e => e.includes('气孔关闭')), 'HORMONE_TABLE 脱落酸含气孔关闭');
ok(TEMPERATURE_GRAVITY.gravity.statolith.process.includes('生长素'), '平衡石假说涉及生长素');
ok(PLANT_SKELETON.threeLevels[2].answer.includes('重力'), '第3层含重力');
ok(EXERCISE_4.judge[1].why.includes('重力'), '练习4判断2解析含重力');
ok(GROWTH_REGULATOR.categories[1].example.includes('NAA'), '第2类举例含 NAA');
ok(regulatorTypeOf('NAA').类别.includes('完全不同'), '函数与常量对 NAA 分类一致');
ok(REVIEW_5.choice[0].answer === 'B' && REVIEW_5.choice[0].why.includes('顶端优势'), '复习第1题答案与解析自洽');
ok(REVIEW_5.choice[1].answer === 'C' && REVIEW_5.choice[1].why.includes('体细胞'), '复习第2题答案与解析自洽');
ok(REVIEW_5.choice[2].answer === 'A' && REVIEW_5.choice[2].why.includes('脱落酸'), '复习第3题答案与解析自洽');
ok(REVIEW_5.choice[3].answer === 'A' && REVIEW_5.choice[3].why.includes('赤霉素'), '复习第4题答案与解析自洽');
ok(EXERCISE_2.choice[0].answer === 'A' && EXERCISE_2.choice[0].why.includes('乙烯的合成'), '练习2选择题答案与解析自洽');
ok(EXERCISE_1.judge[0].answer === false && EXERCISE_1.judge[0].why.includes('分布不均匀'), '练习1判断1答案与解析自洽');
ok(EXERCISE_1.judge[2].answer === false && EXERCISE_1.judge[2].why.includes('两重性'), '练习1判断3答案与解析自洽');
ok(HORMONE_INTERACTION.modes[3].example.includes('黄瓜'), '比例决定举例为黄瓜');
ok(OTHER_HORMONES.hormones[3].note.includes('抑制'), '脱落酸 note 含抑制');
ok(OTHER_HORMONES.hormones[2].note.includes('气体'), '乙烯 note 含气体');
ok(FLOWERING_CONTROL.ways.length === OVERALL_REGULATION.parts.length + 1, '花期四途径 = 三方面 + 1');

/* ── 汇总 ── */
console.log('\n' + '='.repeat(50));
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败`);
  console.log('失败清单：');
  fails.forEach((f, i) => console.log(`${i + 1}. ${f}`));
  process.exit(1);
}
