/* ============================================================================
 * 高中生物学 选择性必修1 第3章 体液调节 —— 断言测试
 * 47 常量 + 8 函数 + 166 条易错点
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, GLAND_TYPES, SECRETIN_STORY,
  SECRETIN_DISCUSSION, INSULIN_DISCOVERY, TESTOSTERONE_DISCOVERY,
  HORMONE_RESEARCH_METHODS, ENDOCRINE_SYSTEM, ENDOCRINE_GLANDS,
  HORMONE_CHEMISTRY, RABBIT_HYPOTHESIS, SECTION1_SUMMARY, EXERCISE_1,
  SECTION2_OPENING, BLOOD_SUGAR_SOURCES, ISLET_CELLS, INSULIN_ACTION,
  GLUCAGON_ACTION, FEEDBACK_REGULATION, BLOOD_SUGAR_NERVOUS, DIABETES,
  THYROID_EXPERIMENTS, THYROID_AXIS, HIERARCHICAL_REGULATION,
  HORMONE_FEATURES, HORMONE_SYNERGY, SECTION2_SUMMARY, EXERCISE_2,
  HORMONE_DRUGS_DEBATE, SECTION3_OPENING, HUMORAL_DEF, HUMORAL_VS_NERVOUS,
  THERMOREGULATION_HEAT, THERMOREGULATION_COLD, THERMOREGULATION_HOT,
  NEURO_HUMORAL_DEF, WATER_SALT_BALANCE, OSMOTIC_REGULATION, ALDOSTERONE,
  POTASSIUM, NEURO_ENDOCRINE_LINKS, SECTION3_SUMMARY, EXERCISE_3,
  HUMORAL_SKELETON, REVIEW_3, TRAPS,
  bloodSugarStateOf, isletResponseOf, thermoregulationOf, osmoticResponseOf,
  hormoneAxisOf, hormoneRelationOf, hormoneFeatureOf, trapOf,
} from './hs_humoral_regulation.mjs';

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

/* ══════════════════ 1. 章首页 ══════════════════ */
sec('1 章首页');
eq(CHAPTER_OPENING.title, '第3章 体液调节', '章标题');
has(CHAPTER_OPENING.insulinPump, '胰岛素泵', '胰岛素泵');
has(CHAPTER_OPENING.insulinPump, '人工智能控制', '人工智能控制');
has(CHAPTER_OPENING.insulinPump, '模拟胰岛功能', '模拟胰岛功能');
eq(CHAPTER_OPENING.questions.length, 4, '四个问题');
has(CHAPTER_OPENING.questions[0], '胰岛素是如何降低血糖', '问题1');
has(CHAPTER_OPENING.questions[1], '血糖为什么能维持平衡', '问题2');
has(CHAPTER_OPENING.motto, '细胞行动的号角', '题记号角');
has(CHAPTER_OPENING.motto, '微量', '题记微量');
has(CHAPTER_OPENING.motto, '精准、高效', '题记精准高效');
ok(!CHAPTER_OPENING.motto.includes('信息之网'), '题记不含第2章那句');
eq(CHAPTER_OPENING.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 2. 第1节问题探讨 ══════════════════ */
sec('2 第1节问题探讨');
has(SECTION1_OPENING.case, 'hGH', 'hGH');
has(SECTION1_OPENING.case, '侏儒症', '侏儒症');
has(SECTION1_OPENING.case, '生长激素分泌不足', '病因');
eq(SECTION1_OPENING.questions.length, 2, '两个问题');
has(SECTION1_OPENING.questions[0], '成年时', '问题1问成年');
has(SECTION1_OPENING.questions[1], '青少年', '问题2问青少年');
eq(SECTION1_OPENING.focus.length, 3, '本节聚焦三条');
eq(SECTION1_OPENING.answersInferred.length, 2, '两条推断答案');
has(SECTION1_OPENING.answersInferred[0], '骨骺', '成年不能缓解的理由');
eq(SECTION1_OPENING.answerInferred, true, '已标 inferred');

/* ══════════════════ 3. 腺体类型 ══════════════════ */
sec('3 腺体类型');
eq(GLAND_TYPES.exocrine.name, '外分泌腺', '外分泌腺名');
has(GLAND_TYPES.exocrine.def, '经由导管', '外分泌腺判据');
eq(GLAND_TYPES.exocrine.examples.length, 3, '外分泌腺三例');
ok(GLAND_TYPES.exocrine.examples.includes('汗腺'), '含汗腺');
ok(GLAND_TYPES.exocrine.examples.includes('唾液腺'), '含唾液腺');
ok(GLAND_TYPES.exocrine.examples.includes('胃腺'), '含胃腺');
eq(GLAND_TYPES.exocrine.feature, '有导管', '外分泌腺特征');
eq(GLAND_TYPES.endocrine.name, '内分泌腺', '内分泌腺名');
has(GLAND_TYPES.endocrine.def, '没有导管', '内分泌腺判据');
has(GLAND_TYPES.endocrine.def, '直接进入腺体内的毛细血管', '直接入毛细血管');
ok(GLAND_TYPES.endocrine.examples.includes('垂体'), '含垂体');
ok(GLAND_TYPES.endocrine.examples.includes('甲状腺'), '含甲状腺');
ok(GLAND_TYPES.endocrine.examples.includes('肾上腺'), '含肾上腺');
has(GLAND_TYPES.hghSource, '垂体分泌', '生长激素由垂体分泌');
has(GLAND_TYPES.diseaseNote, '糖尿病', '病变举例糖尿病');
has(GLAND_TYPES.diseaseNote, '甲亢', '病变举例甲亢');
eq(GLAND_TYPES.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 4. 促胰液素发现 ══════════════════ */
sec('4 促胰液素发现');
has(SECRETIN_STORY.background, '20世纪之前', '时间背景');
has(SECRETIN_STORY.background, '一切生理活动都是由神经系统调节', '旧定论');
has(SECRETIN_STORY.phenomenon, '胰腺能分泌胰液', '现象');
eq(SECRETIN_STORY.actors.length, 3, '三位人物');
eq(SECRETIN_STORY.actors[0].name, '囿于定论的沃泰默', '人物1名');
has(SECRETIN_STORY.actors[0].person, '法国学者沃泰默', '沃泰默国籍');
eq(SECRETIN_STORY.actors[0].experiments.length, 3, '沃泰默三个实验');
has(SECRETIN_STORY.actors[0].experiments[0], '上段小肠肠腔', '实验1部位');
has(SECRETIN_STORY.actors[0].experiments[1], '直接将稀盐酸注入狗的血液中则不会', '实验2对照');
has(SECRETIN_STORY.actors[0].experiments[2], '切除了通向该段小肠的神经', '实验3切神经');
has(SECRETIN_STORY.actors[0].explanation, '十分顽固的反射', '沃泰默解释');
has(SECRETIN_STORY.actors[0].explanation, '微小的神经难以剔除干净', '顽固的原因');
eq(SECRETIN_STORY.actors[1].name, '另辟蹊径的斯他林和贝利斯', '人物2名');
has(SECRETIN_STORY.actors[1].person, '英国科学家', '斯他林国籍');
has(SECRETIN_STORY.actors[1].hypothesis, '化学调节', '假设是化学调节');
has(SECRETIN_STORY.actors[1].experiment, '刮下黏膜', '刮黏膜');
has(SECRETIN_STORY.actors[1].experiment, '磨碎', '磨碎');
has(SECRETIN_STORY.actors[1].experiment, '注射到同一条狗的静脉中', '注射静脉');
has(SECRETIN_STORY.actors[1].conclusion, '促胰液素', '命名促胰液素');
has(SECRETIN_STORY.actors[1].cleverness, '把「神经」这个变量彻底去掉了', '巧妙之处');
eq(SECRETIN_STORY.actors[2].name, '巴甫洛夫的感慨', '人物3名');
has(SECRETIN_STORY.actors[2].person, '诺贝尔奖获得者', '巴甫洛夫诺奖');
has(SECRETIN_STORY.actors[2].quote, '人家是对的', '巴甫洛夫原话');
has(SECRETIN_STORY.actors[2].quote, '失去了一个发现真理的机会', '失去机会');
has(SECRETIN_STORY.firstHormone, '第一种激素', '第一种激素');
has(SECRETIN_STORY.firstHormone, 'hormonal regulation', '英文名');
eq(SECRETIN_STORY.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 5. 促胰液素讨论 ══════════════════ */
sec('5 促胰液素讨论');
eq(SECRETIN_DISCUSSION.questions.length, 3, '三个讨论题');
has(SECRETIN_DISCUSSION.questions[2], '机遇只偏爱那种有准备的头脑', '第三问引语');
eq(SECRETIN_DISCUSSION.answersInferred.length, 3, '三条推断答案');
has(SECRETIN_DISCUSSION.answersInferred[0], '提取液', '答案1提到提取液');
has(SECRETIN_DISCUSSION.answersInferred[1], '较缓慢', '答案2体液较缓慢');
has(SECRETIN_DISCUSSION.answersInferred[1], '比较局限', '答案2神经局限');
eq(SECRETIN_DISCUSSION.answerInferred, true, '已标 inferred');

/* ══════════════════ 6. 胰岛素发现 ══════════════════ */
sec('6 胰岛素发现');
has(INSULIN_DISCOVERY.title, '实例1', '实例1标题');
eq(INSULIN_DISCOVERY.timeline.length, 7, '七条时间线');
eq(INSULIN_DISCOVERY.timeline[0].year, 1869, '1869 发现胰岛');
has(INSULIN_DISCOVERY.timeline[0].what, '聚集成岛状的细胞堆', '岛状细胞堆');
eq(INSULIN_DISCOVERY.timeline[1].year, 1889, '1889 切除胰腺');
has(INSULIN_DISCOVERY.timeline[1].what, '假说', '1889 提出假说');
eq(INSULIN_DISCOVERY.timeline[2].year, 1916, '1916 命名');
has(INSULIN_DISCOVERY.timeline[2].what, '没有人能精确地证实', '1916 未证实');
eq(INSULIN_DISCOVERY.timeline[4].year, 1920, '1920 班廷启示');
has(INSULIN_DISCOVERY.timeline[4].what, '结扎胰管', '1920 结扎胰管');
has(INSULIN_DISCOVERY.timeline[4].what, '胰岛却保持完好', '胰岛完好');
eq(INSULIN_DISCOVERY.timeline[5].year, 1921, '1921 成功提取');
has(INSULIN_DISCOVERY.timeline[5].what, '血糖迅速下降', '血糖下降');
has(INSULIN_DISCOVERY.timeline[6].what, '抑制胰蛋白酶的活性', '抑制胰蛋白酶');
has(INSULIN_DISCOVERY.whyFailed, '胰蛋白酶', '失败原因胰蛋白酶');
has(INSULIN_DISCOVERY.whyFailed, '分解', '被分解');
eq(INSULIN_DISCOVERY.whyFailedInferred, true, 'whyFailed 已标 inferred');
eq(INSULIN_DISCOVERY.subtractionAddition.subtraction.length, 2, '减法两条');
eq(INSULIN_DISCOVERY.subtractionAddition.addition.length, 1, '加法一条');
has(INSULIN_DISCOVERY.key, '换了一个取材方式', 'key 的洞见');
eq(INSULIN_DISCOVERY.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 7. 睾酮研究 ══════════════════ */
sec('7 睾酮研究');
has(TESTOSTERONE_DISCOVERY.title, '实例2', '实例2标题');
has(TESTOSTERONE_DISCOVERY.background, '一千多年', '阉割一千多年');
has(TESTOSTERONE_DISCOVERY.experiment, '1849年', '1849 年');
has(TESTOSTERONE_DISCOVERY.experiment, '摘除睾丸', '摘除睾丸');
has(TESTOSTERONE_DISCOVERY.experiment, '鸡冠逐渐萎缩', '鸡冠萎缩');
has(TESTOSTERONE_DISCOVERY.experiment, '不再啼鸣', '不再啼鸣');
has(TESTOSTERONE_DISCOVERY.experiment, '重新移植回去', '移植回去');
has(TESTOSTERONE_DISCOVERY.conclusion, '睾酮', '睾酮');
has(TESTOSTERONE_DISCOVERY.conclusion, '雄激素', '雄激素');
eq(TESTOSTERONE_DISCOVERY.subtractionAddition.subtraction.length, 1, '减法一条');
eq(TESTOSTERONE_DISCOVERY.subtractionAddition.addition.length, 2, '加法两条');

/* ══════════════════ 8. 研究方法 ══════════════════ */
sec('8 研究方法');
eq(HORMONE_RESEARCH_METHODS.questions.length, 4, '四个问题');
has(HORMONE_RESEARCH_METHODS.questions[3], '减法原理', '问题4减法');
has(HORMONE_RESEARCH_METHODS.questions[3], '加法原理', '问题4加法');
eq(HORMONE_RESEARCH_METHODS.answersInferred.length, 4, '四条答案');
has(HORMONE_RESEARCH_METHODS.answersInferred[0], '胰蛋白酶', '答案1胰蛋白酶');
has(HORMONE_RESEARCH_METHODS.answersInferred[2], '从「相关」走到「因果」', '答案3因果');
eq(HORMONE_RESEARCH_METHODS.answerInferred, true, '已标 inferred');

/* ══════════════════ 9. 内分泌系统 ══════════════════ */
sec('9 内分泌系统');
has(ENDOCRINE_SYSTEM.def, '相对独立的内分泌腺', '内分泌腺');
has(ENDOCRINE_SYSTEM.def, '兼有内分泌功能的细胞', '兼有功能的细胞');
has(ENDOCRINE_SYSTEM.forms, '小肠黏膜', '小肠黏膜举例');
has(ENDOCRINE_SYSTEM.forms, '下丘脑中的某些神经细胞', '下丘脑神经细胞');
has(ENDOCRINE_SYSTEM.role, '维持内环境稳定', '功能1');
has(ENDOCRINE_SYSTEM.role, '调节物质和能量代谢', '功能2');
has(ENDOCRINE_SYSTEM.role, '调控生长发育和生殖', '功能3');
has(ENDOCRINE_SYSTEM.key, '不是「是不是一个独立的器官」', 'key 的判据');
eq(ENDOCRINE_SYSTEM.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 10. 七大内分泌腺 ══════════════════ */
sec('10 七大内分泌腺');
eq(ENDOCRINE_GLANDS.glands.length, 7, '七个内分泌腺');
eq(ENDOCRINE_GLANDS.glands.map((g) => g.name), ['下丘脑', '垂体', '甲状腺', '肾上腺', '胰岛', '卵巢', '睾丸'], '七腺顺序');
ok(ENDOCRINE_GLANDS.glands[0].hormones.includes('促甲状腺激素释放激素（TRH）'), '下丘脑分泌 TRH');
ok(ENDOCRINE_GLANDS.glands[0].hormones.includes('促性腺激素释放激素（GnRH）'), '下丘脑分泌 GnRH');
ok(ENDOCRINE_GLANDS.glands[0].hormones.includes('促肾上腺皮质激素释放激素（CRH）'), '下丘脑分泌 CRH');
has(ENDOCRINE_GLANDS.glands[0].targets, '作用于垂体', '下丘脑靶点是垂体');
ok(ENDOCRINE_GLANDS.glands[1].hormones.includes('生长激素'), '垂体分泌生长激素');
ok(ENDOCRINE_GLANDS.glands[1].hormones.includes('促甲状腺激素（TSH）'), '垂体分泌 TSH');
has(ENDOCRINE_GLANDS.glands[1].effect, '调节生长发育', '垂体调节生长发育');
ok(ENDOCRINE_GLANDS.glands[2].hormones.includes('甲状腺激素'), '甲状腺分泌甲状腺激素');
has(ENDOCRINE_GLANDS.glands[2].effect, '提高神经的兴奋性', '甲状腺激素提高兴奋性');
has(ENDOCRINE_GLANDS.glands[2].effect, '促进生长和发育', '甲状腺激素促进生长发育');
eq(ENDOCRINE_GLANDS.glands[3].parts.length, 2, '肾上腺两部分');
eq(ENDOCRINE_GLANDS.glands[3].parts[0].part, '皮质', '肾上腺皮质');
ok(ENDOCRINE_GLANDS.glands[3].parts[0].hormones.includes('醛固酮'), '皮质分泌醛固酮');
ok(ENDOCRINE_GLANDS.glands[3].parts[0].hormones.includes('皮质醇'), '皮质分泌皮质醇');
eq(ENDOCRINE_GLANDS.glands[3].parts[1].part, '髓质', '肾上腺髓质');
ok(ENDOCRINE_GLANDS.glands[3].parts[1].hormones.includes('肾上腺素'), '髓质分泌肾上腺素');
eq(ENDOCRINE_GLANDS.glands[4].parts.length, 2, '胰岛两种细胞');
has(ENDOCRINE_GLANDS.glands[4].parts[0].part, 'B 细胞', '胰岛B细胞');
ok(ENDOCRINE_GLANDS.glands[4].parts[0].hormones.includes('胰岛素'), 'B细胞分泌胰岛素');
has(ENDOCRINE_GLANDS.glands[4].parts[1].part, 'A 细胞', '胰岛A细胞');
ok(ENDOCRINE_GLANDS.glands[4].parts[1].hormones.includes('胰高血糖素'), 'A细胞分泌胰高血糖素');
ok(ENDOCRINE_GLANDS.glands[5].hormones.includes('雌激素'), '卵巢分泌雌激素');
ok(ENDOCRINE_GLANDS.glands[5].hormones.includes('孕激素'), '卵巢分泌孕激素');
ok(ENDOCRINE_GLANDS.glands[6].hormones.includes('雄激素（主要是睾酮）'), '睾丸分泌雄激素');
has(ENDOCRINE_GLANDS.glands[6].effect, '精子细胞的生成', '睾丸促进精子生成');
has(ENDOCRINE_GLANDS.key, '三条轴', 'key 提三条轴');
eq(ENDOCRINE_GLANDS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 11. 激素化学本质 ══════════════════ */
sec('11 激素化学本质');
eq(HORMONE_CHEMISTRY.insulinAminoAcids, 51, '胰岛素 51 个氨基酸');
has(HORMONE_CHEMISTRY.insulin, '蛋白质', '胰岛素是蛋白质');
has(HORMONE_CHEMISTRY.sexHormone, '类固醇', '性激素是类固醇');
has(HORMONE_CHEMISTRY.key, '口服会被消化道蛋白酶分解', '口服被分解');
has(HORMONE_CHEMISTRY.key, '可以口服', '类固醇可口服');
eq(HORMONE_CHEMISTRY.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 12. 家兔假说实验 ══════════════════ */
sec('12 家兔假说实验');
eq(RABBIT_HYPOTHESIS.hypotheses.length, 2, '两个假说');
has(RABBIT_HYPOTHESIS.hypotheses[0].text, '发育出雄性器官需要来自睾丸', '假说1');
has(RABBIT_HYPOTHESIS.hypotheses[1].text, '发育出雌性器官需要来自卵巢', '假说2');
has(RABBIT_HYPOTHESIS.design, '摘除', '摘除性腺');
has(RABBIT_HYPOTHESIS.design, '性染色体组成及外生殖器', '观察指标');
eq(RABBIT_HYPOTHESIS.results.length, 4, '四组结果');
eq(RABBIT_HYPOTHESIS.questions.length, 2, '两个问题');
has(RABBIT_HYPOTHESIS.answersInferred[0], '假说1', '验证假说1');
has(RABBIT_HYPOTHESIS.answersInferred[0], '不符', '假说2不符');
has(RABBIT_HYPOTHESIS.answersInferred[1], '睾酮', '补睾酮');
has(RABBIT_HYPOTHESIS.resultsCaveat, 'OCR', '结果表已标 caveat');
eq(RABBIT_HYPOTHESIS.answerInferred, true, '已标 inferred');

/* ══════════════════ 13. 第1节小结 ══════════════════ */
sec('13 第1节小结');
eq(SECTION1_SUMMARY.chain.length, 4, '四步链');
has(SECTION1_SUMMARY.chain[0].what, '有导管的是外分泌腺', '第1步');
has(SECTION1_SUMMARY.chain[1].what, '促胰液素', '第2步');
has(SECTION1_SUMMARY.chain[2].what, '结扎胰管', '第3步');
has(SECTION1_SUMMARY.chain[3].what, '兼有内分泌功能的细胞', '第4步');
has(SECTION1_SUMMARY.conclusion, '建档', '结论提建档');
eq(SECTION1_SUMMARY.conclusionInferred, true, '结论已标 inferred');

/* ══════════════════ 14. 第1节练习 ══════════════════ */
sec('14 第1节练习');
eq(EXERCISE_1.judge.length, 3, '三判断');
eq(EXERCISE_1.judge[0].answer, true, '判断1 对');
eq(EXERCISE_1.judge[1].answer, false, '判断2 错');
eq(EXERCISE_1.judge[2].answer, true, '判断3 对');
has(EXERCISE_1.judgeStem, '阻断实验动物垂体与下丘脑之间的血液联系', '判断题干');
has(EXERCISE_1.judge[1].why, '间接控制', '判断2理由是间接');
eq(EXERCISE_1.choice.length, 1, '一选择');
eq(EXERCISE_1.choice[0].answer, 'B', '选择答案 B');
has(EXERCISE_1.choice[0].why, '相关不等于因果', '解析提相关不等于因果');
has(EXERCISE_1.extension.stem, '糖尿病分为1型和2型', '拓展题干');
has(EXERCISE_1.extension.answerInferred, '胰岛素抵抗', '拓展答案提抵抗');

/* ══════════════════ 15. 第2节问题探讨 ══════════════════ */
sec('15 第2节问题探讨');
has(SECTION2_OPENING.case, '马拉松', '马拉松');
has(SECTION2_OPENING.case, '300 g糖类', '300 g 糖类');
has(SECTION2_OPENING.case, '3.9 ~ 6.1 mmol/L', '血糖范围');
has(SECTION2_OPENING.case, '5 L', '血量 5 L');
eq(SECTION2_OPENING.data.sugarPerHourG, 300, '数据 300');
eq(SECTION2_OPENING.data.bloodVolumeL, 5, '数据 5 L');
eq(SECTION2_OPENING.data.glucoseMolarMass, 180, '葡萄糖摩尔质量');
near(SECTION2_OPENING.data.bloodSugarLow * SECTION2_OPENING.data.bloodVolumeL, 19.5, 1e-9, '低值 mmol 总量');
near(SECTION2_OPENING.data.bloodSugarHigh * SECTION2_OPENING.data.bloodVolumeL, 30.5, 1e-9, '高值 mmol 总量');
near(19.5 * 180 / 1000, 3.51, 1e-9, '低值折算克');
near(30.5 * 180 / 1000, 5.49, 1e-9, '高值折算克');
near(5.49 / 300 * 60, 1.098, 1e-3, '高值可跑分钟');
eq(SECTION2_OPENING.answersInferred.length, 2, '两条答案');
has(SECTION2_OPENING.answersInferred[0], '不到1分钟', '答案1结论');
has(SECTION2_OPENING.answersInferred[1], '胰高血糖素', '答案2提胰高血糖素');
eq(SECTION2_OPENING.answerInferred, true, '已标 inferred');

/* ══════════════════ 16. 血糖来源与去路 ══════════════════ */
sec('16 血糖来源与去路');
eq(BLOOD_SUGAR_SOURCES.normalRange, '3.9 ~ 6.1 mmol/L', '正常范围');
eq(BLOOD_SUGAR_SOURCES.normalRangeLow, 3.9, '下限 3.9');
eq(BLOOD_SUGAR_SOURCES.normalRangeHigh, 6.1, '上限 6.1');
eq(BLOOD_SUGAR_SOURCES.sources.length, 3, '三来源');
has(BLOOD_SUGAR_SOURCES.sources[0], '食物中的糖类', '来源1食物');
has(BLOOD_SUGAR_SOURCES.sources[1], '空腹时血糖的重要来源', '来源2空腹');
has(BLOOD_SUGAR_SOURCES.sources[2], '非糖物质', '来源3非糖物质');
eq(BLOOD_SUGAR_SOURCES.sinks.length, 3, '三去路');
has(BLOOD_SUGAR_SOURCES.sinks[0], '氧化分解', '去路1氧化分解');
has(BLOOD_SUGAR_SOURCES.sinks[1], '肝糖原和肌糖原', '去路2糖原');
has(BLOOD_SUGAR_SOURCES.sinks[2], '甘油三酯', '去路3甘油三酯');
has(BLOOD_SUGAR_SOURCES.principle, '来源和去向', '原理来源去路');
has(BLOOD_SUGAR_SOURCES.key, '肌糖原不能', 'key 提肌糖原不能');
eq(BLOOD_SUGAR_SOURCES.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 17. 胰岛两种细胞 ══════════════════ */
sec('17 胰岛两种细胞');
eq(ISLET_CELLS.bCell.name, '胰岛 B 细胞', 'B细胞名');
has(ISLET_CELLS.bCell.hormone, '胰岛素', 'B细胞激素');
eq(ISLET_CELLS.bCell.effect, '降低血糖', 'B细胞降糖');
eq(ISLET_CELLS.aCell.name, '胰岛 A 细胞', 'A细胞名');
has(ISLET_CELLS.aCell.hormone, '胰高血糖素', 'A细胞激素');
eq(ISLET_CELLS.aCell.effect, '升高血糖', 'A细胞升糖');
has(ISLET_CELLS.key, '拮抗', 'key 提拮抗');
eq(ISLET_CELLS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 18. 胰岛素作用 ══════════════════ */
sec('18 胰岛素作用');
has(INSULIN_ACTION.trigger, '血糖浓度升高', '触发条件');
eq(INSULIN_ACTION.promote.length, 3, '三个促进');
has(INSULIN_ACTION.promote[0], '氧化分解', '促进1');
has(INSULIN_ACTION.promote[1], '合成糖原', '促进2');
has(INSULIN_ACTION.promote[2], '甘油三酯', '促进3');
eq(INSULIN_ACTION.inhibit.length, 2, '两个抑制');
has(INSULIN_ACTION.inhibit[0], '抑制肝糖原的分解', '抑制1');
has(INSULIN_ACTION.inhibit[1], '抑制非糖物质转变成葡萄糖', '抑制2');
has(INSULIN_ACTION.unique, '唯一能够降低血糖浓度的激素', '唯一降糖');
has(INSULIN_ACTION.key, '双向的', 'key 提双向');
eq(INSULIN_ACTION.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 19. 胰高血糖素 ══════════════════ */
sec('19 胰高血糖素');
has(GLUCAGON_ACTION.trigger, '血糖浓度降低', '触发条件');
eq(GLUCAGON_ACTION.mainTarget, '主要作用于肝', '主要靶点肝');
eq(GLUCAGON_ACTION.promote.length, 2, '两个促进');
has(GLUCAGON_ACTION.promote[0], '肝糖原分解', '促进1');
has(GLUCAGON_ACTION.promote[1], '非糖物质转变成糖', '促进2');
has(GLUCAGON_ACTION.otherHormones, '糖皮质激素', '其他升糖激素');
has(GLUCAGON_ACTION.otherHormones, '肾上腺素', '肾上腺素');
has(GLUCAGON_ACTION.otherHormones, '甲状腺激素', '甲状腺激素');
has(GLUCAGON_ACTION.key, '唯一', 'key 提唯一');
eq(GLUCAGON_ACTION.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 20. 反馈调节 ══════════════════ */
sec('20 反馈调节');
has(FEEDBACK_REGULATION.def, '系统本身工作的效果', '定义前半');
has(FEEDBACK_REGULATION.def, '反过来又作为信息调节该系统的工作', '定义后半');
has(FEEDBACK_REGULATION.def, 'feedback regulation', '英文');
has(FEEDBACK_REGULATION.instance, '胰岛素的作用结果会反过来影响胰岛素的分泌', '血糖实例');
has(FEEDBACK_REGULATION.significance, '非常普遍的调节机制', '普遍性');
has(FEEDBACK_REGULATION.crossRef, '选择性必修2', '跨册引用');
has(FEEDBACK_REGULATION.key, '效果 → 反过来调节原因', 'key 判据');
eq(FEEDBACK_REGULATION.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 21. 血糖的神经调节 ══════════════════ */
sec('21 血糖的神经调节');
has(BLOOD_SUGAR_NERVOUS.pathway, '下丘脑', '下丘脑');
has(BLOOD_SUGAR_NERVOUS.pathway, '交感神经', '交感神经');
has(BLOOD_SUGAR_NERVOUS.pathway, '胰岛A细胞', '胰岛A细胞');
has(BLOOD_SUGAR_NERVOUS.other, '甲状腺和肾上腺', '其他途径');
has(BLOOD_SUGAR_NERVOUS.key, '激素为主、神经为辅', 'key 主次');
eq(BLOOD_SUGAR_NERVOUS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 22. 糖尿病 ══════════════════ */
sec('22 糖尿病');
has(DIABETES.def, '高血糖和尿糖', '表现');
eq(DIABETES.commonSigns.length, 3, '三个共同表现');
ok(DIABETES.commonSigns.includes('多饮'), '多饮');
ok(DIABETES.commonSigns.includes('多尿'), '多尿');
ok(DIABETES.commonSigns.includes('多食'), '多食');
has(DIABETES.type1.cause, '胰岛功能减退', '1型病因');
has(DIABETES.type1.onset, '青少年时期', '1型发病年龄');
near(DIABETES.type1.incidenceValue, 0.00001, 1e-12, '1型发病率数值');
has(DIABETES.type1.incidence, '十万分之一', '1型发病率文字');
eq(DIABETES.type1.treatment, '注射胰岛素', '1型治疗');
has(DIABETES.type2.cause, '确切发病机理目前仍不明确', '2型机理不明');
eq(DIABETES.type2.riskFactors.length, 3, '2型三危险因素');
ok(DIABETES.type2.riskFactors.includes('肥胖'), '含肥胖');
has(DIABETES.type2.trend, '发病年龄也在降低', '发病年轻化');
has(DIABETES.key, '胰岛素够不够', 'key 判据');
eq(DIABETES.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 23. 甲状腺实验证据 ══════════════════ */
sec('23 甲状腺实验证据');
has(THYROID_EXPERIMENTS.clinical, '甲状腺机能亢进', '甲亢');
has(THYROID_EXPERIMENTS.clinical, 'TSH的水平降低', '甲亢TSH低');
has(THYROID_EXPERIMENTS.clinical, '甲状腺功能减退', '甲减');
has(THYROID_EXPERIMENTS.clinical, 'TSH的水平升高', '甲减TSH高');
eq(THYROID_EXPERIMENTS.evidences.length, 3, '三条证据');
has(THYROID_EXPERIMENTS.evidences[0].what, '摘除大鼠的垂体', '证据1摘垂体');
has(THYROID_EXPERIMENTS.evidences[0].what, '甲状腺将萎缩', '证据1甲状腺萎缩');
has(THYROID_EXPERIMENTS.evidences[1].what, '促甲状腺激素释放激素（TRH）', '证据2 TRH');
has(THYROID_EXPERIMENTS.evidences[2].what, '下丘脑中分泌TRH的区域损毁', '证据3损毁TRH区');
has(THYROID_EXPERIMENTS.evidences[2].conclusion, '负反馈', '证据3负反馈');
eq(THYROID_EXPERIMENTS.questions.length, 2, '两个问题');
has(THYROID_EXPERIMENTS.answersInferred[0], '三级分级调控', '答案1三级');
has(THYROID_EXPERIMENTS.answersInferred[1], '分级调节 + 负反馈调节', '答案2两条机制');
eq(THYROID_EXPERIMENTS.answerInferred, true, '已标 inferred');

/* ══════════════════ 24. 甲状腺轴 ══════════════════ */
sec('24 甲状腺轴');
has(THYROID_AXIS.trigger, '寒冷', '触发寒冷');
eq(THYROID_AXIS.steps.length, 4, '四步');
eq(THYROID_AXIS.steps[0].where, '下丘脑', '第1步下丘脑');
has(THYROID_AXIS.steps[0].what, 'TRH', '第1步 TRH');
eq(THYROID_AXIS.steps[1].where, '垂体', '第2步垂体');
has(THYROID_AXIS.steps[1].what, 'TSH', '第2步 TSH');
eq(THYROID_AXIS.steps[2].where, '甲状腺', '第3步甲状腺');
has(THYROID_AXIS.steps[2].what, '合成和分泌', '第3步合成分泌');
eq(THYROID_AXIS.steps[3].where, '靶细胞', '第4步靶细胞');
has(THYROID_AXIS.steps[3].what, '几乎作用于体内所有的细胞', '第4步全身细胞');
has(THYROID_AXIS.negativeFeedback, '抑制下丘脑和垂体', '负反馈抑制');
has(THYROID_AXIS.both, '既存在分级调节，也存在反馈调节', '两者并存');
has(THYROID_AXIS.coldShiver, '骨骼肌战栗', '战栗产热');
has(THYROID_AXIS.key, '正向三级、反向两级', 'key 记法');
eq(THYROID_AXIS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 25. 分级调节 ══════════════════ */
sec('25 分级调节');
has(HIERARCHICAL_REGULATION.def, '下丘脑、垂体和靶腺体之间', '定义');
eq(HIERARCHICAL_REGULATION.axes.length, 3, '三条轴');
eq(HIERARCHICAL_REGULATION.axes[0].target, '甲状腺', '轴1靶腺');
eq(HIERARCHICAL_REGULATION.axes[0].releasingHormone, 'TRH', '轴1释放激素');
eq(HIERARCHICAL_REGULATION.axes[0].stimulatingHormone, 'TSH', '轴1促激素');
eq(HIERARCHICAL_REGULATION.axes[1].target, '肾上腺皮质', '轴2靶腺');
eq(HIERARCHICAL_REGULATION.axes[1].releasingHormone, 'CRH', '轴2释放激素');
eq(HIERARCHICAL_REGULATION.axes[1].stimulatingHormone, 'ACTH', '轴2促激素');
has(HIERARCHICAL_REGULATION.axes[2].target, '性腺', '轴3靶腺');
eq(HIERARCHICAL_REGULATION.axes[2].releasingHormone, 'GnRH', '轴3释放激素');
has(HIERARCHICAL_REGULATION.significance, '放大激素的调节效应', '意义放大');
has(HIERARCHICAL_REGULATION.significance, '有利于精细调控', '意义精细');
has(HIERARCHICAL_REGULATION.significance, '多级反馈调节', '意义多级反馈');
eq(HIERARCHICAL_REGULATION.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 26. 激素四条特点 ══════════════════ */
sec('26 激素四条特点');
eq(HORMONE_FEATURES.features.length, 4, '四条特点');
eq(HORMONE_FEATURES.features[0].name, '通过体液进行运输', '特点1名');
has(HORMONE_FEATURES.features[0].detail, '内分泌腺没有导管', '特点1细节');
has(HORMONE_FEATURES.features[0].application, '抽取血样', '特点1应用');
eq(HORMONE_FEATURES.features[1].name, '作用于靶器官、靶细胞', '特点2名');
has(HORMONE_FEATURES.features[1].detail, '特异性受体', '特点2受体');
has(HORMONE_FEATURES.features[1].example, 'TSH 只作用于甲状腺', '特点2例');
eq(HORMONE_FEATURES.features[2].name, '作为信使传递信息', '特点3名');
has(HORMONE_FEATURES.features[2].detail, '起作用后就失活了', '特点3失活');
eq(HORMONE_FEATURES.features[3].name, '微量和高效', '特点4名');
near(HORMONE_FEATURES.concentrationLow, 1e-12, 1e-18, '浓度下限');
near(HORMONE_FEATURES.concentrationHigh, 1e-9, 1e-15, '浓度上限');
has(HORMONE_FEATURES.features[3].detail, '10⁻¹² ~ 10⁻⁹ mol/L', '特点4浓度');
has(HORMONE_FEATURES.summary, '既不组成细胞结构', '总述不组成结构');
has(HORMONE_FEATURES.summary, '又不提供能量', '总述不提供能量');
has(HORMONE_FEATURES.summary, '也不起催化作用', '总述不催化');
has(HORMONE_FEATURES.discussionAnswerInferred, '信息分子', '讨论答案信息分子');
has(HORMONE_FEATURES.key, '抽血查激素→体液运输', 'key 场景对应');
eq(HORMONE_FEATURES.keyInferred, true, 'key 已标 inferred');
eq(HORMONE_FEATURES.discussionAnswerInferred !== undefined, true, '讨论答案已标 inferred');

/* ══════════════════ 27. 协同与拮抗 ══════════════════ */
sec('27 协同与拮抗');
eq(HORMONE_SYNERGY.raise.length, 3, '三个升糖激素');
ok(HORMONE_SYNERGY.raise.includes('胰高血糖素'), '升糖含胰高血糖素');
ok(HORMONE_SYNERGY.raise.includes('甲状腺激素'), '升糖含甲状腺激素');
ok(HORMONE_SYNERGY.raise.includes('肾上腺素'), '升糖含肾上腺素');
eq(HORMONE_SYNERGY.lower.length, 1, '一个降糖激素');
eq(HORMONE_SYNERGY.lower[0], '胰岛素', '降糖是胰岛素');
has(HORMONE_SYNERGY.synergy, '协同作用', '协同');
has(HORMONE_SYNERGY.antagonism, '相抗衡', '拮抗');
has(HORMONE_SYNERGY.key, '效果方向是否一致', 'key 判据');
eq(HORMONE_SYNERGY.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 28. 第2节小结 ══════════════════ */
sec('28 第2节小结');
eq(SECTION2_SUMMARY.chain.length, 5, '五步链');
has(SECTION2_SUMMARY.chain[0].what, '3.9~6.1 mmol/L', '第1步基准');
has(SECTION2_SUMMARY.chain[1].what, '唯一降糖', '第2步唯一');
has(SECTION2_SUMMARY.chain[2].what, '反馈调节', '第3步闭环');
has(SECTION2_SUMMARY.chain[3].what, 'TRH', '第4步 TRH');
has(SECTION2_SUMMARY.chain[4].what, '微量高效', '第5步四特点');
has(SECTION2_SUMMARY.conclusion, '方向相反的一对', '结论拮抗对');
eq(SECTION2_SUMMARY.conclusionInferred, true, '结论已标 inferred');

/* ══════════════════ 29. 第2节练习 ══════════════════ */
sec('29 第2节练习');
eq(EXERCISE_2.choice.length, 2, '两选择');
eq(EXERCISE_2.choice[0].answer, 'C', '第1题答案 C');
has(EXERCISE_2.choice[0].why, '激素不催化代谢', '第1题解析');
eq(EXERCISE_2.choice[1].answer, 'B', '第2题答案 B');
eq(Object.keys(EXERCISE_2.choice[1].options).length, 4, '第2题四选项');
has(EXERCISE_2.extension.stem, '甲状腺癌', '拓展1题干');
has(EXERCISE_2.extension.answerInferred, '没有可作用的细胞', '拓展1答案');
has(EXERCISE_2.extension2.stem, '12时血糖浓度', '拓展2题干');
has(EXERCISE_2.extension2.answerInferred, '肝糖原分解', '拓展2答案');
has(EXERCISE_2.note, 'OCR', '已标 OCR 说明');
eq(EXERCISE_2.noteInferred, true, 'note 已标 inferred');

/* ══════════════════ 30. 激素类药物利弊 ══════════════════ */
sec('30 激素类药物利弊');
has(HORMONE_DRUGS_DEBATE.title, '评价应用激素类药物的利与弊', '标题');
eq(HORMONE_DRUGS_DEBATE.cases.length, 10, '十个事例');
has(HORMONE_DRUGS_DEBATE.cases[0].text, '注射胰岛素', '事例1');
has(HORMONE_DRUGS_DEBATE.cases[1].text, '促性腺激素', '事例2');
has(HORMONE_DRUGS_DEBATE.cases[3].text, '保幼激素', '事例4');
has(HORMONE_DRUGS_DEBATE.cases[4].text, '环境激素', '事例5');
has(HORMONE_DRUGS_DEBATE.cases[5].text, '睾酮衍生物', '事例6');
has(HORMONE_DRUGS_DEBATE.cases[6].text, '侏儒症', '事例7');
has(HORMONE_DRUGS_DEBATE.cases[7].text, '糖皮质激素', '事例8');
has(HORMONE_DRUGS_DEBATE.cases[8].text, '口服避孕药', '事例9');
has(HORMONE_DRUGS_DEBATE.cases[8].text, '张明觉', '事例9张明觉');
has(HORMONE_DRUGS_DEBATE.cases[9].text, '性外激素', '事例10');
has(HORMONE_DRUGS_DEBATE.key, '三条', 'key 三判据');
eq(HORMONE_DRUGS_DEBATE.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 31. 第3节问题探讨 ══════════════════ */
sec('31 第3节问题探讨');
has(SECTION3_OPENING.case, '过山车', '过山车');
has(SECTION3_OPENING.case, '肾上腺素含量也会明显升高', '肾上腺素升高');
eq(SECTION3_OPENING.questions.length, 2, '两个问题');
eq(SECTION3_OPENING.focus.length, 3, '三条聚焦');
has(SECTION3_OPENING.answersInferred[1], '神经—体液调节', '答案2');
eq(SECTION3_OPENING.answerInferred, true, '已标 inferred');

/* ══════════════════ 32. 体液调节定义 ══════════════════ */
sec('32 体液调节定义');
has(HUMORAL_DEF.def, '通过体液传送的方式', '定义');
has(HUMORAL_DEF.mainContent, '激素调节是体液调节的主要内容', '主要内容');
has(HUMORAL_DEF.otherFactors, '组胺', '组胺');
has(HUMORAL_DEF.otherFactors, 'NO', 'NO');
has(HUMORAL_DEF.otherFactors, 'CO₂', 'CO₂');
has(HUMORAL_DEF.co2Example, '调节呼吸运动的重要体液因子', 'CO₂调呼吸');
eq(HUMORAL_DEF.co2Percent, 5, '5% CO₂');
has(HUMORAL_DEF.clinical, '5%左右的CO₂', '临床混合气体');
has(HUMORAL_DEF.evolution, '一些低等动物只有体液调节', '低等动物');
has(HUMORAL_DEF.key, '体液调节 ≠ 激素调节', 'key 判据');
eq(HUMORAL_DEF.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 33. 体液 vs 神经比较 ══════════════════ */
sec('33 体液 vs 神经比较');
eq(HUMORAL_VS_NERVOUS.table.length, 5, '五行');
eq(HUMORAL_VS_NERVOUS.table[0].nervous, '神经递质', '信息分子-神经');
eq(HUMORAL_VS_NERVOUS.table[1].nervous, '反射弧', '作用途径-神经');
eq(HUMORAL_VS_NERVOUS.table[1].humoral, '体液运输', '作用途径-体液');
eq(HUMORAL_VS_NERVOUS.table[2].nervous, '迅速', '速度-神经');
eq(HUMORAL_VS_NERVOUS.table[2].humoral, '较缓慢', '速度-体液');
eq(HUMORAL_VS_NERVOUS.table[3].nervous, '准确、比较局限', '范围-神经');
eq(HUMORAL_VS_NERVOUS.table[3].humoral, '较广泛', '范围-体液');
eq(HUMORAL_VS_NERVOUS.table[4].nervous, '短暂', '时间-神经');
eq(HUMORAL_VS_NERVOUS.table[4].humoral, '比较长', '时间-体液');
has(HUMORAL_VS_NERVOUS.tableCaveat, 'OCR', '已标 caveat');
has(HUMORAL_VS_NERVOUS.key, '方向不要写反', 'key 提方向');
eq(HUMORAL_VS_NERVOUS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 34. 产热与散热 ══════════════════ */
sec('34 产热与散热');
has(THERMOREGULATION_HEAT.principle, '产热和散热过程保持动态平衡', '动态平衡');
has(THERMOREGULATION_HEAT.heatProduction, '安静状态下', '安静状态');
has(THERMOREGULATION_HEAT.heatProduction, '肝、脑', '安静时肝脑');
has(THERMOREGULATION_HEAT.heatProduction, '运动时，骨骼肌', '运动时骨骼肌');
has(THERMOREGULATION_HEAT.heatLoss, '皮肤是人体最主要的散热器官', '皮肤散热');
has(THERMOREGULATION_HEAT.heatLoss, '辐射', '辐射');
has(THERMOREGULATION_HEAT.heatLoss, '传导', '传导');
has(THERMOREGULATION_HEAT.heatLoss, '对流', '对流');
has(THERMOREGULATION_HEAT.heatLoss, '蒸发', '蒸发');
has(THERMOREGULATION_HEAT.methods, '生理性调节', '生理性调节');
has(THERMOREGULATION_HEAT.methods, '行为性调节', '行为性调节');
has(THERMOREGULATION_HEAT.methods, '生理性调节是基本的调节方式', '生理为主');
eq(THERMOREGULATION_HEAT.normalTemp, 37, '正常体温 37');
eq(THERMOREGULATION_HEAT.normalTempUnit, '℃', '温度单位');
has(THERMOREGULATION_HEAT.key, '随状态切换', 'key 切换');
eq(THERMOREGULATION_HEAT.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 35. 寒冷时的调节 ══════════════════ */
sec('35 寒冷时的调节');
has(THERMOREGULATION_COLD.sensors, '冷觉感受器和热觉感受器', '两种感受器');
eq(THERMOREGULATION_COLD.pathway.length, 6, '六步通路');
has(THERMOREGULATION_COLD.pathway[0].what, '冷觉感受器受到刺激并产生兴奋', '第1步');
has(THERMOREGULATION_COLD.pathway[1].what, '下丘脑的体温调节中枢', '第2步中枢');
has(THERMOREGULATION_COLD.pathway[2].what, '皮肤血管收缩', '第3步血管收缩');
has(THERMOREGULATION_COLD.pathway[3].what, '汗腺的分泌量减少', '第4步汗腺减少');
has(THERMOREGULATION_COLD.pathway[4].what, '骨骼肌战栗', '第5步战栗');
has(THERMOREGULATION_COLD.pathway[5].what, '甲状腺激素、肾上腺素', '第6步激素');
has(THERMOREGULATION_COLD.result, '产热和散热的平衡', '结果平衡');
has(THERMOREGULATION_COLD.key, '两条并行的产热途径', 'key 两条途径');
eq(THERMOREGULATION_COLD.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 36. 炎热时的调节 ══════════════════ */
sec('36 炎热时的调节');
has(THERMOREGULATION_HOT.pathway, '热觉感受器兴奋', '热觉感受器');
has(THERMOREGULATION_HOT.pathway, '自主神经系统', '自主神经系统');
has(THERMOREGULATION_HOT.pathway, '皮肤的血管舒张', '血管舒张');
has(THERMOREGULATION_HOT.pathway, '汗液的分泌增多', '汗液增多');
has(THERMOREGULATION_HOT.summary, '神经调节和体液调节共同实现', '共同实现');
has(THERMOREGULATION_HOT.limitation, '能力是有限的', '能力有限');
has(THERMOREGULATION_HOT.limitation, '危及生命', '危及生命');
has(THERMOREGULATION_HOT.discussionAnswerInferred, '不是', '讨论答案');
has(THERMOREGULATION_HOT.key, '镜像', 'key 镜像');
eq(THERMOREGULATION_HOT.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 37. 神经—体液调节 ══════════════════ */
sec('37 神经—体液调节');
has(NEURO_HUMORAL_DEF.def, '通过神经影响激素的分泌', '定义前半');
has(NEURO_HUMORAL_DEF.def, '再由激素对机体功能实施调节', '定义后半');
has(NEURO_HUMORAL_DEF.instance, '甲状腺激素、肾上腺素', '实例');
has(NEURO_HUMORAL_DEF.key, '神经先动、激素后动', 'key 判据');
eq(NEURO_HUMORAL_DEF.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 38. 水盐平衡表 ══════════════════ */
sec('38 水盐平衡表');
eq(WATER_SALT_BALANCE.waterSources.length, 3, '三个水源');
ok(WATER_SALT_BALANCE.waterSources.includes('饮水'), '饮水');
ok(WATER_SALT_BALANCE.waterSources.includes('代谢中产生的水'), '代谢水');
eq(WATER_SALT_BALANCE.table.intake.length, 3, '摄入三条');
eq(WATER_SALT_BALANCE.table.output.length, 4, '排出四条');
eq(WATER_SALT_BALANCE.table.intakeTotalMl, 2500, '摄入合计 2500');
eq(WATER_SALT_BALANCE.table.outputTotalMl, 2500, '排出合计 2500');
eq(WATER_SALT_BALANCE.table.intake.reduce((a, b) => a + b.volumeMl, 0), 2500, '摄入三项加和 2500');
eq(WATER_SALT_BALANCE.table.output.reduce((a, b) => a + b.volumeMl, 0), 2500, '排出四项加和 2500');
eq(WATER_SALT_BALANCE.table.output[0].volumeMl, 1500, '尿液 1500');
eq(WATER_SALT_BALANCE.table.output[1].volumeMl, 500, '汗液 500');
eq(WATER_SALT_BALANCE.table.output[2].volumeMl, 400, '呼吸 400');
eq(WATER_SALT_BALANCE.table.output[3].volumeMl, 100, '粪便 100');
has(WATER_SALT_BALANCE.tableCaveat, 'OCR', '表格已标 caveat');
has(WATER_SALT_BALANCE.sodium, 'Na⁺的主要来源是食盐', '钠来源');
has(WATER_SALT_BALANCE.principle, '渗透压调节', '渗透压调节');
has(WATER_SALT_BALANCE.principle, '主要是通过肾完成的', '通过肾');
eq(WATER_SALT_BALANCE.minimumUrineMl, 500, '最低尿量 500');
eq(WATER_SALT_BALANCE.wastePerDayG, [35, 50], '代谢废物 35~50');
has(WATER_SALT_BALANCE.minimumUrine, '中毒', '尿少中毒');
has(WATER_SALT_BALANCE.key, '调节尿量', 'key 调节尿量');
eq(WATER_SALT_BALANCE.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 39. 渗透压调节 ══════════════════ */
sec('39 渗透压调节');
has(OSMOTIC_REGULATION.sensors, '下丘脑中的渗透压感受器', '感受器在下丘脑');
has(OSMOTIC_REGULATION.highOsmosis.trigger, '饮水不足或吃的食物过咸', '升高触发');
eq(OSMOTIC_REGULATION.highOsmosis.branches.length, 2, '两条分支');
has(OSMOTIC_REGULATION.highOsmosis.branches[0], '大脑皮层', '分支1皮层');
has(OSMOTIC_REGULATION.highOsmosis.branches[0], '渴觉', '分支1渴觉');
has(OSMOTIC_REGULATION.highOsmosis.branches[1], '抗利尿激素增加', '分支2激素');
has(OSMOTIC_REGULATION.highOsmosis.branches[1], '肾小管和集合管', '分支2靶点');
has(OSMOTIC_REGULATION.lowOsmosis.trigger, '饮水过多或盐分丢失过多', '降低触发');
has(OSMOTIC_REGULATION.lowOsmosis.result, '肾排出的水分就会增加', '降低结果');
eq(OSMOTIC_REGULATION.adhSource, '下丘脑分泌、垂体释放', 'ADH 来源');
eq(OSMOTIC_REGULATION.adhTarget, '肾小管和集合管', 'ADH 靶点');
has(OSMOTIC_REGULATION.adhEffect, '促进对水分的重吸收', 'ADH 作用');
has(OSMOTIC_REGULATION.key, '分泌」在下丘脑，「释放」在垂体', 'key 错位考点');
eq(OSMOTIC_REGULATION.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 40. 醛固酮 ══════════════════ */
sec('40 醛固酮');
has(ALDOSTERONE.trigger, '血钠含量降低', '触发');
eq(ALDOSTERONE.source, '肾上腺皮质', '来源');
has(ALDOSTERONE.effect, '促进肾小管和集合管对Na⁺的重吸收', '作用');
has(ALDOSTERONE.reverse, '钠含量升高时', '反向');
has(ALDOSTERONE.key, '醛固酮管「盐」', 'key 盐');
eq(ALDOSTERONE.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 41. 钾离子 ══════════════════ */
sec('41 钾离子');
has(POTASSIUM.role, '维持细胞内液的渗透压', 'K⁺细胞内液');
has(POTASSIUM.role, '维持心肌舒张', 'K⁺心肌舒张');
has(POTASSIUM.role, '保持心肌正常兴奋', 'K⁺心肌兴奋');
has(POTASSIUM.source, '蔬菜和水果', 'K⁺来源');
has(POTASSIUM.lossCase, '生理盐水', '补生理盐水');
has(POTASSIUM.key, 'Na⁺ 管细胞外液', 'key Na外K内');
eq(POTASSIUM.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 42. 神经与内分泌联系 ══════════════════ */
sec('42 神经与内分泌联系');
eq(NEURO_ENDOCRINE_LINKS.aspects.length, 2, '两个方面');
has(NEURO_ENDOCRINE_LINKS.aspects[0].direction, '神经系统 → 内分泌系统', '方向1');
has(NEURO_ENDOCRINE_LINKS.aspects[0].example, '肾上腺髓质受交感神经支配', '例1');
has(NEURO_ENDOCRINE_LINKS.aspects[1].direction, '内分泌系统 → 神经系统', '方向2');
has(NEURO_ENDOCRINE_LINKS.aspects[1].example, '幼年时缺乏甲状腺激素会影响脑的发育', '例2');
has(NEURO_ENDOCRINE_LINKS.aspects[1].example, '兴奋性降低', '例2兴奋性');
has(NEURO_ENDOCRINE_LINKS.conclusion, '内环境的稳态才得以维持', '结论');
has(NEURO_ENDOCRINE_LINKS.key, '只答一个方向', 'key 失分点');
eq(NEURO_ENDOCRINE_LINKS.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 43. 第3节小结 ══════════════════ */
sec('43 第3节小结');
eq(SECTION3_SUMMARY.chain.length, 4, '四步链');
has(SECTION3_SUMMARY.chain[0].what, 'CO₂', '第1步CO₂');
has(SECTION3_SUMMARY.chain[1].what, '准确局限', '第2步比较');
has(SECTION3_SUMMARY.chain[2].what, '抗利尿激素管水', '第3步水盐');
has(SECTION3_SUMMARY.chain[3].what, '交感神经支配肾上腺髓质', '第4步接口');
has(SECTION3_SUMMARY.conclusion, '双向的', '结论双向');
eq(SECTION3_SUMMARY.conclusionInferred, true, '结论已标 inferred');

/* ══════════════════ 44. 第3节练习 ══════════════════ */
sec('44 第3节练习');
eq(EXERCISE_3.judge.length, 3, '三判断');
eq(EXERCISE_3.judge[0].answer, false, '判断1 错');
eq(EXERCISE_3.judge[1].answer, false, '判断2 错');
eq(EXERCISE_3.judge[2].answer, true, '判断3 对');
has(EXERCISE_3.judge[0].why, '动态平衡', '判断1理由');
has(EXERCISE_3.judge[1].why, '并非各自独立', '判断2理由');
eq(EXERCISE_3.choice.length, 1, '一选择');
eq(EXERCISE_3.choice[0].answer, 'C', '选择答案 C');
has(EXERCISE_3.choice[0].why, '抗利尿激素应减少', '解析A错');
eq(EXERCISE_3.extension.length, 3, '三拓展');
has(EXERCISE_3.extension[0].stem, '春捂秋冻', '拓展1');
has(EXERCISE_3.extension[1].stem, '肾上腺素', '拓展2');
has(EXERCISE_3.extension[2].stem, '洄游鱼类', '拓展3');
has(EXERCISE_3.extension[1].answerInferred, '神经—体液调节', '拓展2答案');
has(EXERCISE_3.note, 'OCR', '已标 OCR');
eq(EXERCISE_3.noteInferred, true, 'note 已标 inferred');

/* ══════════════════ 45. 本章小结 ══════════════════ */
sec('45 本章小结');
eq(HUMORAL_SKELETON.summaryPoints.length, 5, '五条小结');
has(HUMORAL_SKELETON.summaryPoints[0], '体液调节主要指激素调节', '小结1');
has(HUMORAL_SKELETON.summaryPoints[1], '兼有内分泌功能的细胞', '小结2');
has(HUMORAL_SKELETON.summaryPoints[2], '下丘脑—垂体—靶腺轴', '小结3');
has(HUMORAL_SKELETON.summaryPoints[3], '虽然微量，但在发挥作用时却很高效', '小结4');
has(HUMORAL_SKELETON.summaryPoints[4], '紧密联系，密切配合', '小结5');
eq(HUMORAL_SKELETON.goals.length, 5, '五条发展目标');
has(HUMORAL_SKELETON.goals[0], '信息的角度', '目标1');
has(HUMORAL_SKELETON.goals[1], '加法原理', '目标2');
has(HUMORAL_SKELETON.goals[2], '不迷信权威', '目标3');
has(HUMORAL_SKELETON.goals[3], '反馈调节和分级调节', '目标4');
has(HUMORAL_SKELETON.goals[4], '健康生活', '目标5');

/* ══════════════════ 46. 三层骨架 ══════════════════ */
sec('46 三层骨架');
eq(Object.keys(HUMORAL_SKELETON.threeLevels).length, 3, '三层');
has(HUMORAL_SKELETON.threeLevels.source.answer, '兼有内分泌功能的细胞', '来源层');
has(HUMORAL_SKELETON.threeLevels.mechanism.answer, '负反馈闭环', '机制层闭环');
has(HUMORAL_SKELETON.threeLevels.mechanism.answer, '三级放大', '机制层三级');
has(HUMORAL_SKELETON.threeLevels.coordination.answer, '交感神经支配肾上腺髓质', '协调层神经到内分泌');
has(HUMORAL_SKELETON.threeLevels.coordination.answer, '甲状腺激素影响脑发育', '协调层内分泌到神经');
has(HUMORAL_SKELETON.unitShift, '腺体与激素浓度', '观察单位');
has(HUMORAL_SKELETON.unitShift, '前者靠线路，后者靠受体', '单位切换洞见');
eq(HUMORAL_SKELETON.unitShiftInferred, true, 'unitShift 已标 inferred');
has(HUMORAL_SKELETON.key, '两个机制模板', 'key 两模板');
eq(HUMORAL_SKELETON.keyInferred, true, 'key 已标 inferred');

/* ══════════════════ 47. 跨章链接 ══════════════════ */
sec('47 跨章链接');
eq(Object.keys(HUMORAL_SKELETON.links).length, 6, '六条链接');
has(HUMORAL_SKELETON.links.ch1, '神经—体液—免疫调节网络', '链第1章');
has(HUMORAL_SKELETON.links.ch2, '下丘脑', '链第2章');
has(HUMORAL_SKELETON.links.ch4, '细胞因子', '链第4章');
has(HUMORAL_SKELETON.links.ch5, '植物没有神经系统', '链第5章');
has(HUMORAL_SKELETON.links.ch2ofB1, '51个氨基酸', '链必修1第2章');
has(HUMORAL_SKELETON.links.ch4ofB1, '水通道蛋白', '链必修1第4章');
has(HUMORAL_SKELETON.linksNote, '非教材原文', '已标非原文');
eq(HUMORAL_SKELETON.linksNoteInferred, true, 'linksNote 已标 inferred');

/* ══════════════════ 48. 复习选择题 ══════════════════ */
sec('48 复习选择题');
eq(REVIEW_3.choice.length, 4, '四道选择');
eq(REVIEW_3.choice[0].answer, 'B', '第1题 B');
has(REVIEW_3.choice[0].why, '捂汗', '第1题解析提捂汗');
eq(REVIEW_3.choice[1].n, 2, '第2题号');
has(REVIEW_3.choice[1].answer, '峰值更高', '第2题答案文本');
eq(REVIEW_3.choice[2].answer, 'B', '第3题 B');
has(REVIEW_3.choice[2].why, '负反馈', '第3题解析');
eq(REVIEW_3.choice[3].answer, 'A', '第4题 A');
has(REVIEW_3.choice[3].why, '血钾升高', '第4题解析');
eq(Object.keys(REVIEW_3.choice[3].options).length, 4, '第4题四选项');
has(REVIEW_3.choiceNote, 'OCR', '已标 OCR');
eq(REVIEW_3.nonChoice.length, 3, '三道非选择');
has(REVIEW_3.nonChoice[0].design, '摘除甲状腺', '非选择1设计');
has(REVIEW_3.nonChoice[1].answer, 'A', '非选择2答案');
has(REVIEW_3.nonChoice[2].answer, '下丘脑病变', '非选择3答案');
has(REVIEW_3.nonChoice[2].caveat, 'OCR', '非选择3已标 caveat');
has(REVIEW_3.note, 'OCR', '总说明');
eq(REVIEW_3.noteInferred, true, 'note 已标 inferred');

/* ══════════════════ 49. 易错点结构 ══════════════════ */
sec('49 易错点结构');
ok(TRAPS.length >= 150, `易错点不少于 150 条（实际 ${TRAPS.length}）`);
ok(TRAPS.every((t) => typeof t.q === 'string' && t.q.length > 0), '每条都有 q');
ok(TRAPS.every((t) => typeof t.answer === 'boolean'), '每条 answer 是布尔');
ok(TRAPS.every((t) => typeof t.why === 'string' && t.why.length > 0), '每条都有 why');
ok(TRAPS.every((t) => t.q !== t.why), 'q 与 why 不同');
const qs = TRAPS.map((t) => t.q);
const dup = qs.filter((q, i) => qs.indexOf(q) !== i);
eq(dup.length, 0, `易错点 q 不重复${dup.length ? '；重复：' + dup.slice(0, 3).join(' | ') : ''}`);
const tCount = TRAPS.filter((t) => t.answer === true).length;
const fCount = TRAPS.filter((t) => t.answer === false).length;
ok(tCount > 0 && fCount > 0, `对错两类都有（对${tCount} 错${fCount}）`);
ok(Math.min(tCount, fCount) / TRAPS.length > 0.2, '对错比例不过度失衡');

/* ══════════════════ 50. 函数 bloodSugarStateOf ══════════════════ */
sec('50 函数 bloodSugarStateOf');
eq(bloodSugarStateOf(3.0).状态, '低血糖', '3.0 低血糖');
eq(bloodSugarStateOf(3.9).状态, '正常范围', '3.9 正常下界');
eq(bloodSugarStateOf(5.0).状态, '正常范围', '5.0 正常');
eq(bloodSugarStateOf(6.1).状态, '正常范围', '6.1 正常上界');
eq(bloodSugarStateOf(6.2).状态, '高于正常范围', '6.2 偏高');
eq(bloodSugarStateOf(11.1).状态, '高于正常范围', '11.1 偏高');
has(bloodSugarStateOf(8.0).说明, '重复测定', '偏高提示重复测定');
has(bloodSugarStateOf(3.0).说明, '胰高血糖素', '低血糖提胰高血糖素');
eq(bloodSugarStateOf(5).单位, 'mmol/L', '单位');
eq(bloodSugarStateOf(5).正常范围, '3.9 ~ 6.1 mmol/L', '正常范围文本');

/* ══════════════════ 51. 函数 isletResponseOf ══════════════════ */
sec('51 函数 isletResponseOf');
eq(isletResponseOf('血糖升高').分泌激素, '胰岛素', '升高→胰岛素');
eq(isletResponseOf('血糖升高').优势细胞, '胰岛 B 细胞', '升高→B细胞');
eq(isletResponseOf('血糖降低').分泌激素, '胰高血糖素', '降低→胰高血糖素');
eq(isletResponseOf('血糖降低').优势细胞, '胰岛 A 细胞', '降低→A细胞');
eq(isletResponseOf('餐后血糖升高').方向, '降低血糖', '餐后→降糖');
eq(isletResponseOf('空腹').方向, '升高血糖', '空腹→升糖');
eq(isletResponseOf('运动消耗').方向, '升高血糖', '运动消耗→升糖');
has(isletResponseOf('血糖升高').机制, '抑制肝糖原分解', '胰岛素抑制肝糖原');
has(isletResponseOf('血糖降低').机制, '主要作用于肝', '胰高血糖素作用肝');
eq(isletResponseOf('未知状态').优势细胞, null, '未匹配返回 null 字段');

/* ══════════════════ 52. 函数 thermoregulationOf ══════════════════ */
sec('52 函数 thermoregulationOf');
eq(thermoregulationOf('寒冷环境').感受器, '冷觉感受器（皮肤）', '寒冷感受器');
eq(thermoregulationOf('寒冷环境').中枢, '下丘脑体温调节中枢', '寒冷中枢');
ok(thermoregulationOf('寒冷环境').减少散热.includes('皮肤血管收缩'), '寒冷血管收缩');
ok(thermoregulationOf('寒冷环境').增加产热.includes('骨骼肌战栗'), '寒冷战栗');
ok(thermoregulationOf('寒冷环境').增加产热.includes('甲状腺激素释放增加'), '寒冷甲状腺激素');
eq(thermoregulationOf('寒冷环境').类型, '神经—体液调节', '寒冷类型');
eq(thermoregulationOf('炎热环境').感受器, '热觉感受器（皮肤）', '炎热感受器');
eq(thermoregulationOf('炎热环境').中枢, '下丘脑体温调节中枢', '炎热中枢');
ok(thermoregulationOf('炎热环境').增加散热.includes('皮肤血管舒张'), '炎热血管舒张');
ok(thermoregulationOf('炎热环境').增加散热.includes('汗液分泌增多'), '炎热汗液增多');
eq(thermoregulationOf('炎热环境').类型, '神经—体液调节', '炎热类型');

/* ══════════════════ 53. 函数 osmoticResponseOf ══════════════════ */
sec('53 函数 osmoticResponseOf');
eq(osmoticResponseOf('细胞外液渗透压升高').抗利尿激素, '分泌和释放增加', '升高→ADH增');
eq(osmoticResponseOf('细胞外液渗透压升高').尿量, '减少', '升高→尿少');
has(osmoticResponseOf('细胞外液渗透压升高').渴觉, '有', '升高→有渴觉');
eq(osmoticResponseOf('细胞外液渗透压升高').感受器, '下丘脑渗透压感受器', '升高感受器');
eq(osmoticResponseOf('体内失水过多').尿量, '减少', '失水过多→尿少');
eq(osmoticResponseOf('饮水过多').抗利尿激素, '分泌和释放减少', '饮水过多→ADH减');
eq(osmoticResponseOf('饮水过多').尿量, '增加', '饮水过多→尿多');
eq(osmoticResponseOf('细胞外液渗透压下降').尿量, '增加', '下降→尿多');
has(osmoticResponseOf('细胞外液渗透压升高').说明, '肾小管和集合管', '升高说明靶点');
eq(osmoticResponseOf('未知').抗利尿激素, null, '未匹配返回 null 字段');

/* ══════════════════ 54. 函数 hormoneAxisOf ══════════════════ */
sec('54 函数 hormoneAxisOf');
eq(hormoneAxisOf('甲状腺').轴, '下丘脑—垂体—甲状腺轴', '甲状腺轴');
eq(hormoneAxisOf('甲状腺').释放激素, 'TRH（促甲状腺激素释放激素）', '甲状腺释放激素');
eq(hormoneAxisOf('甲状腺').促激素, 'TSH（促甲状腺激素）', '甲状腺促激素');
eq(hormoneAxisOf('肾上腺皮质').轴, '下丘脑—垂体—肾上腺皮质轴', '皮质轴');
eq(hormoneAxisOf('肾上腺皮质').促激素, 'ACTH（促肾上腺皮质激素）', '皮质促激素');
eq(hormoneAxisOf('性腺').轴, '下丘脑—垂体—性腺轴', '性腺轴');
eq(hormoneAxisOf('卵巢').轴, '下丘脑—垂体—性腺轴', '卵巢归性腺轴');
eq(hormoneAxisOf('睾丸').轴, '下丘脑—垂体—性腺轴', '睾丸归性腺轴');
eq(hormoneAxisOf('胰岛').轴, null, '胰岛不在轴上');
has(hormoneAxisOf('胰岛').说明, '主要受血糖浓度直接调节', '胰岛说明');
eq(hormoneAxisOf('肾上腺髓质').轴, null, '髓质不在轴上');
has(hormoneAxisOf('肾上腺髓质').说明, '交感神经直接支配', '髓质说明');
has(hormoneAxisOf('甲状腺').负反馈, '抑制下丘脑和垂体', '甲状腺负反馈');

/* ══════════════════ 55. 函数 hormoneRelationOf ══════════════════ */
sec('55 函数 hormoneRelationOf');
eq(hormoneRelationOf('胰高血糖素', '肾上腺素').关系, '协同', '胰高+肾上=协同');
eq(hormoneRelationOf('胰高血糖素', '甲状腺激素').关系, '协同', '胰高+甲状腺=协同');
eq(hormoneRelationOf('胰岛素', '胰高血糖素').关系, '拮抗', '胰岛素+胰高=拮抗');
eq(hormoneRelationOf('胰岛素', '肾上腺素').关系, '拮抗', '胰岛素+肾上=拮抗');
eq(hormoneRelationOf('胰高血糖素', '胰岛素').关系, '拮抗', '顺序无关');
eq(hormoneRelationOf('肾上腺素', '甲状腺激素').关系, '协同', '肾上+甲状腺=协同');
has(hormoneRelationOf('胰岛素', '胰高血糖素').说明, '方向相反', '拮抗说明');
has(hormoneRelationOf('胰高血糖素', '肾上腺素').说明, '不同环节', '协同说明');
eq(hormoneRelationOf('生长激素', '甲状腺激素').关系, null, '未匹配返回 null');

/* ══════════════════ 56. 函数 hormoneFeatureOf ══════════════════ */
sec('56 函数 hormoneFeatureOf');
eq(hormoneFeatureOf('激素通过体液运输').特点, '通过体液进行运输', '体液运输');
eq(hormoneFeatureOf('临床上抽取血样检测激素水平').特点, '通过体液进行运输', '抽血检测');
eq(hormoneFeatureOf('TSH只作用于甲状腺').特点, '作用于靶器官、靶细胞', '靶器官');
eq(hormoneFeatureOf('激素与靶细胞上的特异性受体结合').特点, '作用于靶器官、靶细胞', '受体');
eq(hormoneFeatureOf('激素起作用后失活需要源源不断产生').特点, '作为信使传递信息', '失活');
eq(hormoneFeatureOf('激素不提供能量也不起催化作用').特点, '作为信使传递信息', '不供能不催化');
eq(hormoneFeatureOf('10⁻¹² mol/L 却效果显著').特点, '微量和高效', '微量高效');
eq(hormoneFeatureOf('血液中激素浓度很低但作用显著').特点, '微量和高效', '浓度低');
eq(hormoneFeatureOf('未知场景').特点, null, '未匹配返回 null 字段');

/* ══════════════════ 57. 函数 trapOf ══════════════════ */
sec('57 函数 trapOf');
eq(trapOf('胰岛素是唯一能够降低血糖浓度的激素').answer, true, '精确命中');
eq(trapOf('外分泌腺和内分泌腺的区别是有没有导管').answer, true, '精确命中2');
eq(trapOf('胰岛素').q !== undefined, true, '包含命中');
eq(trapOf('这不是任何一条易错点'), null, '未匹配返回 null');
ok(trapOf('抗利尿激素由垂体分泌') !== null, '抗利尿激素条目存在');
eq(trapOf('抗利尿激素由垂体分泌').answer, false, '抗利尿激素垂体分泌是错的');
eq(trapOf('甲状腺激素分泌存在分级调节').answer, true, '甲状腺分级调节是对的');

/* ══════════════════ 58. 每条易错点自命中 ══════════════════ */
sec('58 每条易错点自命中');
let allSelf = true;
const notSelf = [];
TRAPS.forEach((t) => {
  if (trapOf(t.q) !== t) { allSelf = false; notSelf.push(t.q); }
});
ok(allSelf, `每条易错点都能被自身精确命中${allSelf ? '' : '；未命中：' + notSelf.slice(0, 3).join(' | ')}`);

/* ══════════════════ 59. Inferred 标注自检 ══════════════════ */
sec('59 Inferred 标注自检');
const inferredFlags = [
  CHAPTER_OPENING.keyInferred,
  SECTION1_OPENING.answerInferred,
  GLAND_TYPES.keyInferred,
  SECRETIN_STORY.keyInferred,
  SECRETIN_DISCUSSION.answerInferred,
  INSULIN_DISCOVERY.whyFailedInferred,
  INSULIN_DISCOVERY.keyInferred,
  HORMONE_RESEARCH_METHODS.answerInferred,
  ENDOCRINE_SYSTEM.keyInferred,
  ENDOCRINE_GLANDS.keyInferred,
  HORMONE_CHEMISTRY.keyInferred,
  RABBIT_HYPOTHESIS.answerInferred,
  SECTION1_SUMMARY.conclusionInferred,
  SECTION2_OPENING.answerInferred,
  BLOOD_SUGAR_SOURCES.keyInferred,
  ISLET_CELLS.keyInferred,
  INSULIN_ACTION.keyInferred,
  GLUCAGON_ACTION.keyInferred,
  FEEDBACK_REGULATION.keyInferred,
  BLOOD_SUGAR_NERVOUS.keyInferred,
  DIABETES.keyInferred,
  THYROID_EXPERIMENTS.answerInferred,
  THYROID_AXIS.keyInferred,
  HIERARCHICAL_REGULATION.keyInferred,
  HORMONE_FEATURES.keyInferred,
  HORMONE_FEATURES.discussionAnswerInferred !== undefined ? true : false,
  HORMONE_SYNERGY.keyInferred,
  SECTION2_SUMMARY.conclusionInferred,
  EXERCISE_2.noteInferred,
  HORMONE_DRUGS_DEBATE.keyInferred,
  SECTION3_OPENING.answerInferred,
  HUMORAL_DEF.keyInferred,
  HUMORAL_VS_NERVOUS.keyInferred,
  THERMOREGULATION_HEAT.keyInferred,
  THERMOREGULATION_COLD.keyInferred,
  THERMOREGULATION_HOT.keyInferred,
  NEURO_HUMORAL_DEF.keyInferred,
  WATER_SALT_BALANCE.keyInferred,
  OSMOTIC_REGULATION.keyInferred,
  ALDOSTERONE.keyInferred,
  POTASSIUM.keyInferred,
  NEURO_ENDOCRINE_LINKS.keyInferred,
  SECTION3_SUMMARY.conclusionInferred,
  EXERCISE_3.noteInferred,
  HUMORAL_SKELETON.unitShiftInferred,
  HUMORAL_SKELETON.keyInferred,
  HUMORAL_SKELETON.linksNoteInferred,
  REVIEW_3.noteInferred,
];
eq(inferredFlags.every((f) => f === true), true, '所有推理项均已标注 inferred');

/* ══════════════════ 60. 空值与降级 ══════════════════ */
sec('60 空值与降级');
eq(bloodSugarStateOf(), null, 'bloodSugarStateOf 无参');
eq(bloodSugarStateOf(''), null, 'bloodSugarStateOf 空串');
eq(bloodSugarStateOf(null), null, 'bloodSugarStateOf null');
eq(bloodSugarStateOf(-1), null, 'bloodSugarStateOf 负值');
eq(bloodSugarStateOf('abc'), null, 'bloodSugarStateOf 非数字');
eq(isletResponseOf(), null, 'isletResponseOf 无参');
eq(isletResponseOf(''), null, 'isletResponseOf 空串');
eq(thermoregulationOf(), null, 'thermoregulationOf 无参');
eq(thermoregulationOf(''), null, 'thermoregulationOf 空串');
eq(osmoticResponseOf(), null, 'osmoticResponseOf 无参');
eq(osmoticResponseOf(''), null, 'osmoticResponseOf 空串');
eq(hormoneAxisOf(), null, 'hormoneAxisOf 无参');
eq(hormoneAxisOf(''), null, 'hormoneAxisOf 空串');
eq(hormoneRelationOf(), null, 'hormoneRelationOf 无参');
eq(hormoneRelationOf('', ''), null, 'hormoneRelationOf 双空串');
eq(hormoneRelationOf('胰岛素', ''), null, 'hormoneRelationOf 单空串');
eq(hormoneFeatureOf(), null, 'hormoneFeatureOf 无参');
eq(hormoneFeatureOf(''), null, 'hormoneFeatureOf 空串');
eq(trapOf(), null, 'trapOf 无参');
eq(trapOf(''), null, 'trapOf 空串');
eq(trapOf(null), null, 'trapOf null');

/* ══════════════════ 汇总 ══════════════════ */
console.log('\n' + '='.repeat(60));
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败`);
  console.log('\n失败清单：');
  fails.forEach((f, i) => console.log(`${i + 1}. ${f}`));
}
console.log('='.repeat(60));
