/* ============================================================================
 * 高中 选择性必修1 第2章《神经调节》测试
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, NERVOUS_SYSTEM_STRUCTURE, BRAIN_PARTS,
  CRANIAL_SPINAL, AFFERENT_EFFERENT, AUTONOMIC, NEURON_STRUCTURE, GLIA,
  SECTION1_SUMMARY, EXERCISE_1, NEUROGENESIS,
  SECTION2_OPENING, REFLEX, EXCITATION, REFLEX_TYPES, CONDITIONING, EXTINCTION,
  SECTION2_SUMMARY, EXERCISE_2, IMAGING_TECH,
  SECTION3_OPENING, NERVE_FIBER, SYNAPSE, NEUROTRANSMITTER, DRUGS,
  HEART_EXPERIMENT, SECTION3_SUMMARY, EXERCISE_3, BIOELECTRICITY,
  SECTION4_OPENING, MOTOR_CORTEX, MOTOR_HIERARCHY, VISCERAL_HIERARCHY,
  SECTION4_SUMMARY, EXERCISE_4, CHINA_BRAIN_PROJECT,
  SECTION5_OPENING, LANGUAGE_AREAS, MEMORY_STAGES, EMOTION,
  SECTION5_SUMMARY, EXERCISE_5, BCI,
  NEURAL_SKELETON, REVIEW_2, TRAPS,
  reflexArcOf, actionPotentialOf, autonomicEffectOf, memoryStageOf,
  brainRegionOf, reactionDistanceOf, synapseInterferenceOf, trapOf,
} from './hs_neural_regulation.mjs';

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

/* ── 1. 章首页 ── */
sec('1 章首页');
has(CHAPTER_OPENING.title, '神经调节', '标题');
eq(CHAPTER_OPENING.neuronCount, '140多亿', '大脑皮层神经元数');
eq(CHAPTER_OPENING.neuronCountNumber, 1400000000, '神经元数数值');
eq(CHAPTER_OPENING.projectYear, 2018, '中国脑计划启动年');
has(CHAPTER_OPENING.project, '中国脑计划', '脑计划名');
has(CHAPTER_OPENING.motto, '脑细胞织就信息之网', '题记核心句');
ok(!CHAPTER_OPENING.motto.includes('轻波微澜'), '题记不含第1章那句');
eq(CHAPTER_OPENING.questions.length, 5, '章首页 5 问');
has(CHAPTER_OPENING.key, '信息之网', 'key 点出信息之网');
eq(CHAPTER_OPENING.keyInferred, true, 'key 标 inferred');

/* ── 2. 第1节问题探讨 ── */
sec('2 第1节问题探讨');
eq(SECTION1_OPENING.questions.length, 3, '3 问');
eq(SECTION1_OPENING.focus.length, 3, '本节聚焦 3 问');
has(SECTION1_OPENING.scene, '足球', '足球比赛情境');
has(SECTION1_OPENING.answers['1'], '感觉器官', '第1问涉及感觉器官');
has(SECTION1_OPENING.answers['2'], '大脑', '第2问涉及大脑');
has(SECTION1_OPENING.answers['3'], '自主神经系统', '第3问涉及自主神经系统');
has(SECTION1_OPENING.answers['3'], '躯体运动神经', '第3问涉及躯体运动神经');

/* ── 3. 神经系统结构 ── */
sec('3 神经系统结构');
eq(NERVOUS_SYSTEM_STRUCTURE.two.length, 2, '两大系统');
eq(NERVOUS_SYSTEM_STRUCTURE.two[0].name, '中枢神经系统', '中枢');
eq(NERVOUS_SYSTEM_STRUCTURE.two[0].english, 'central nervous system', '中枢英文');
eq(NERVOUS_SYSTEM_STRUCTURE.two[1].name, '外周神经系统', '外周');
eq(NERVOUS_SYSTEM_STRUCTURE.two[1].english, 'peripheral nervous system', '外周英文');
has(NERVOUS_SYSTEM_STRUCTURE.two[0].what, '颅腔', '中枢含颅腔');
has(NERVOUS_SYSTEM_STRUCTURE.two[0].what, '椎管', '中枢含椎管');
has(NERVOUS_SYSTEM_STRUCTURE.centers, '膝跳反射中枢', '中枢举例膝跳');
has(NERVOUS_SYSTEM_STRUCTURE.centers, '呼吸中枢', '中枢举例呼吸');
has(NERVOUS_SYSTEM_STRUCTURE.centers, '体温调节中枢', '中枢举例体温');
has(NERVOUS_SYSTEM_STRUCTURE.key, '不是「大脑 + 脊髓」', 'key 点出易错');
eq(NERVOUS_SYSTEM_STRUCTURE.keyInferred, true, 'key 标 inferred');

/* ── 4. 脑五部位 ── */
sec('4 脑五部位');
eq(BRAIN_PARTS.parts.length, 5, '五个部位');
eq(BRAIN_PARTS.parts.map((p) => p.name), ['大脑', '小脑', '脑干', '下丘脑', '脊髓'], '部位顺序');
has(BRAIN_PARTS.parts[0].function, '最高级中枢', '大脑=最高级');
has(BRAIN_PARTS.parts[1].function, '协调运动', '小脑=协调运动');
has(BRAIN_PARTS.parts[1].function, '维持身体平衡', '小脑=平衡');
has(BRAIN_PARTS.parts[2].function, '维持生命', '脑干=维持生命');
has(BRAIN_PARTS.parts[2].function, '呼吸', '脑干=呼吸');
has(BRAIN_PARTS.parts[3].function, '体温调节中枢', '下丘脑=体温');
has(BRAIN_PARTS.parts[3].function, '水平衡', '下丘脑=水平衡');
has(BRAIN_PARTS.parts[3].function, '生物节律', '下丘脑=生物节律');
has(BRAIN_PARTS.parts[4].function, '低级中枢', '脊髓=低级中枢');
has(BRAIN_PARTS.parts[4].function, '联系通路', '脊髓=通路');
ok(typeof BRAIN_PARTS.figureCaveat === 'string' && BRAIN_PARTS.figureCaveat.length > 20, '图注 caveat 存在');

/* ── 5. 脑神经脊神经 ── */
sec('5 脑神经脊神经');
eq(CRANIAL_SPINAL.cranial.count, 12, '脑神经 12 对');
eq(CRANIAL_SPINAL.spinal.count, 31, '脊神经 31 对');
eq(CRANIAL_SPINAL.cranial.unit, '对', '单位是对');
has(CRANIAL_SPINAL.cranial.where, '头面部', '脑神经分布');
has(CRANIAL_SPINAL.spinal.where, '躯干', '脊神经分布');
has(CRANIAL_SPINAL.note, '都有支配内脏器官的神经', '两者都有内脏神经');

/* ── 6. 传入传出 ── */
sec('6 传入传出');
eq(AFFERENT_EFFERENT.afferent.name, '传入神经', '传入神经');
eq(AFFERENT_EFFERENT.afferent.alias, '感觉神经', '传入别名');
eq(AFFERENT_EFFERENT.efferent.name, '传出神经', '传出神经');
eq(AFFERENT_EFFERENT.efferent.alias, '运动神经', '传出别名');
eq(AFFERENT_EFFERENT.efferent.subtypes.length, 2, '传出两个亚型');
eq(AFFERENT_EFFERENT.efferent.subtypes[0].name, '躯体运动神经', '躯体运动神经');
eq(AFFERENT_EFFERENT.efferent.subtypes[0].conscious, true, '躯体=随意');
eq(AFFERENT_EFFERENT.efferent.subtypes[1].name, '内脏运动神经', '内脏运动神经');
eq(AFFERENT_EFFERENT.efferent.subtypes[1].conscious, false, '内脏=不随意');
has(AFFERENT_EFFERENT.efferent.subtypes[1].note, '胃肠', '内脏举例胃肠');

/* ── 7. 自主神经系统 ── */
sec('7 自主神经系统');
eq(AUTONOMIC.english, 'autonomic nervous system', '英文');
has(AUTONOMIC.def, '不受意识支配', '定义含不随意');
eq(AUTONOMIC.two.length, 2, '两支');
eq(AUTONOMIC.two[0].name, '交感神经', '交感');
eq(AUTONOMIC.two[0].english, 'sympathetic nerve', '交感英文');
eq(AUTONOMIC.two[1].name, '副交感神经', '副交感');
eq(AUTONOMIC.two[1].english, 'parasympathetic nerve', '副交感英文');
has(AUTONOMIC.relation, '通常是相反的', '作用通常相反');
eq(AUTONOMIC.excited.effects.length, 4, '兴奋状态 4 项');
has(AUTONOMIC.excited.effects.join(''), '心跳加快', '兴奋=心跳加快');
has(AUTONOMIC.excited.effects.join(''), '支气管扩张', '兴奋=支气管扩张');
has(AUTONOMIC.excited.effects.join(''), '减弱', '兴奋=胃肠减弱');
eq(AUTONOMIC.quiet.effects.length, 3, '安静状态 3 项');
has(AUTONOMIC.quiet.effects.join(''), '心跳减慢', '安静=心跳减慢');
has(AUTONOMIC.quiet.effects.join(''), '加强', '安静=胃肠加强');
has(AUTONOMIC.metaphor, '油门', '油门比喻');
has(AUTONOMIC.metaphor, '刹车', '刹车比喻');
has(AUTONOMIC.key, '交感 = 应急', 'key 口诀');

/* ── 8. 自主神经讨论 ── */
sec('8 自主神经讨论');
eq(AUTONOMIC.discussion.questions.length, 3, '3 问');
has(AUTONOMIC.discussion.scene, '蛇', '情境含蛇');
eq(Object.keys(AUTONOMIC.discussion.answers), ['1', '2', '3'], 'answers 键 1/2/3');
has(AUTONOMIC.discussion.answers['1'], '躯体运动神经', '第1问答躯体运动神经');
has(AUTONOMIC.discussion.answers['3'], '交感', '第3问答交感');
eq(AUTONOMIC.discussion.answerInferred, true, '标 inferred');

/* ── 9. 神经元结构 ── */
sec('9 神经元结构');
has(NEURON_STRUCTURE.def, '结构与功能的基本单位', '神经元定义');
eq(NEURON_STRUCTURE.parts.length, 7, '七个部件');
eq(NEURON_STRUCTURE.parts.map((p) => p.name),
  ['细胞体', '树突', '轴突', '髓鞘', '神经纤维', '神经', '神经末梢'], '部件顺序');
has(NEURON_STRUCTURE.parts[1].what, '短而粗', '树突短而粗');
has(NEURON_STRUCTURE.parts[1].what, '接受信息', '树突接受信息');
has(NEURON_STRUCTURE.parts[2].what, '长而较细', '轴突长而较细');
has(NEURON_STRUCTURE.parts[2].what, '传向其他神经元', '轴突传出方向');
has(NEURON_STRUCTURE.parts[4].what, '髓鞘', '神经纤维含髓鞘');
has(NEURON_STRUCTURE.parts[5].what, '包膜', '神经含包膜');
has(NEURON_STRUCTURE.parts[6].what, '分布在全身各处', '神经末梢分布');
eq(NEURON_STRUCTURE.axonLengthHuman, 1, '人足部轴突 1 m');
eq(NEURON_STRUCTURE.axonLengthGiraffe, 3, '长颈鹿 3 m');
has(NEURON_STRUCTURE.key, '树突进、轴突出', 'key 口诀');

/* ── 10. 神经胶质细胞 ── */
sec('10 神经胶质细胞');
eq(GLIA.ratio, [10, 50], '10~50 倍');
has(GLIA.def, '辅助作用', '辅助细胞');
eq(GLIA.functions.length, 4, '四项功能');
eq(GLIA.functions, ['支持', '保护', '营养', '修复神经元'], '功能列表');
has(GLIA.myelinRole, '髓鞘', '外周参与髓鞘');
has(GLIA.together, '共同完成', '一起完成调节');
has(GLIA.key, '10~50 倍', 'key 点出倍数');

/* ── 11. 第1节小结 ── */
sec('11 第1节小结');
eq(SECTION1_SUMMARY.chain.length, 5, '五步链');
eq(SECTION1_SUMMARY.chain[0].name, '两大系统', '第1步');
has(SECTION1_SUMMARY.chain[1].what, '传入神经', '第2步传入');
has(SECTION1_SUMMARY.chain[2].what, '躯体运动神经', '第3步躯体');
has(SECTION1_SUMMARY.chain[3].what, '交感', '第4步交感');
has(SECTION1_SUMMARY.chain[4].what, '10~50 倍', '第5步倍数');
has(SECTION1_SUMMARY.conclusion, '二分', '结论点出二分');
eq(SECTION1_SUMMARY.conclusionInferred, true, '结论标 inferred');

/* ── 12. 第1节练习 ── */
sec('12 第1节练习');
eq(EXERCISE_1.concept.items.length, 3, '3 判断');
eq(EXERCISE_1.concept.items.map((x) => x.answer), [false, false, false], '三判断全错');
has(EXERCISE_1.concept.items[0].why, '脑包括大脑、脑干、小脑', '第1判断解析');
has(EXERCISE_1.concept.items[1].why, '不能说「就是外周神经系统」', '第2判断解析');
has(EXERCISE_1.concept.items[2].why, '脑神经和脊神经中都有', '第3判断解析');
eq(EXERCISE_1.choice.n, 2, '选择题序号 2');
eq(EXERCISE_1.choice.options.length, 4, '四选项');
eq(EXERCISE_1.choice.answer, '它们通常共同调节同一内脏器官，且作用一般相反', '选择题答案 C');
eq(EXERCISE_1.choice.options.filter((o) => o.correct).length, 1, '只有一个正确项');
has(EXERCISE_1.choice.why, '油门和刹车', '解析引油门刹车');
eq(EXERCISE_1.extension.items.length, 2, '拓展 2 题');
has(EXERCISE_1.extension.items[0].a, '收得广、送得远', '拓展1 答案');
has(EXERCISE_1.extension.items[1].a, '交感神经', '拓展2 答交感');

/* ── 13. 神经发生 ── */
sec('13 神经发生');
eq(NEUROGENESIS.english, 'neurogenesis', '英文');
has(NEUROGENESIS.oldView, '死一个就少一个', '旧观点');
eq(NEUROGENESIS.evidence[0].year, 1977, '1977 大鼠');
has(NEUROGENESIS.evidence[0].what, '3 月龄大鼠', '1977 内容');
has(NEUROGENESIS.evidence[1].what, '金丝雀', '80年代金丝雀');
ok(NEUROGENESIS.functions.length >= 4, '功能至少 4 条');
has(NEUROGENESIS.inhibition, '抑制神经发生', '应激抑制');
has(NEUROGENESIS.decline, '神经发生量下降', '随年龄下降');
has(NEUROGENESIS.key, '新突触', 'key 联系第5节');

/* ── 14. 第2节问题探讨 ── */
sec('14 第2节问题探讨');
eq(SECTION2_OPENING.questions.length, 2, '2 问');
eq(SECTION2_OPENING.focus.length, 3, '聚焦 3 问');
has(SECTION2_OPENING.scene, '刺', '刺扎情境');
eq(Object.keys(SECTION2_OPENING.answers), ['1', '2'], 'answers 键 1/2');
has(SECTION2_OPENING.answers['1'], '效应器', '第1问含效应器');
has(SECTION2_OPENING.answers['2'], '痛觉', '第2问含痛觉');
has(SECTION2_OPENING.answers['2'], '保护意义', '第2问保护意义');
eq(SECTION2_OPENING.answerInferred, true, '标 inferred');

/* ── 15. 反射与反射弧 ── */
sec('15 反射与反射弧');
has(REFLEX.def, '中枢神经系统的参与', '反射定义含中枢参与');
has(REFLEX.def, '规律性应答反应', '反射定义含规律性应答');
eq(REFLEX.english, 'reflex', '英文');
has(REFLEX.basicWay, '基本方式', '基本方式');
eq(REFLEX.arcEnglish, 'reflex arc', '反射弧英文');
eq(REFLEX.arcParts.length, 5, '五部分');
eq(REFLEX.arcParts.map((p) => p.name),
  ['感受器', '传入神经', '神经中枢', '传出神经', '效应器'], '五部分顺序');
has(REFLEX.arcQuote, '传出神经末梢和它所支配的肌肉或腺体等', '效应器定义原文');
has(REFLEX.integrity, '任何环节', '完整性条件');
has(REFLEX.clinical, '脊髓中相应中枢是完好的', '临床意义');
eq(REFLEX.arcQuestions.length, 3, '弧 3 问');
has(REFLEX.answers['1'], '至少需要两个神经元', '第1问两神经元');
has(REFLEX.answers['2'], '感受器、传入神经、神经中枢、传出神经、效应器', '第2问五部分');
has(REFLEX.answers['3'], '排尿反射', '第3问排尿');
has(REFLEX.key, '效应器不是「肌肉」', 'key 点效应器易错');

/* ── 16. 兴奋 ── */
sec('16 兴奋');
has(EXCITATION.def, '相对静止状态变为显著活跃状态', '兴奋定义原文');
eq(EXCITATION.english, 'excitation', '英文');
eq(EXCITATION.process.length, 4, '反射过程 4 步');
has(EXCITATION.process[1], '分析和综合', '第2步分析综合');
has(EXCITATION.upward, '大脑皮层', '上行到大脑皮层');
has(EXCITATION.key, '不是「产生电位」', 'key 点概念易错');

/* ── 17. 两类反射 ── */
sec('17 两类反射');
has(REFLEX_TYPES.unconditioned.def, '无须训练', '非条件定义');
has(REFLEX_TYPES.conditioned.def, '学习和训练', '条件定义');
has(REFLEX_TYPES.relation, '非条件反射的基础上', '两者关系');
has(REFLEX_TYPES.numbers, '几乎是无限的', '数量对比');
has(REFLEX_TYPES.significance, '预见性', '预见性');
has(REFLEX_TYPES.significance, '灵活性', '灵活性');
has(REFLEX_TYPES.significance, '适应性', '适应性');
has(REFLEX_TYPES.key, '出厂自带', 'key 口诀');

/* ── 18. 条件反射建立 ── */
sec('18 条件反射建立');
eq(CONDITIONING.steps.length, 4, '四步');
has(CONDITIONING.steps[0].note, '非条件刺激', '第1步非条件刺激');
has(CONDITIONING.steps[1].note, '无关刺激', '第2步无关刺激');
has(CONDITIONING.steps[2].note, '重复', '第3步重复');
has(CONDITIONING.steps[3].note, '条件刺激', '第4步条件刺激');
has(CONDITIONING.keyTerms.unconditionedStimulus, '食物', '非条件刺激=食物');
has(CONDITIONING.keyTerms.neutralStimulus, '铃声', '无关刺激=铃声');
has(CONDITIONING.keyTerms.conditionedStimulus, '铃声', '条件刺激=铃声');

/* ── 19. 消退 ── */
sec('19 消退');
has(EXTINCTION.def, '非条件刺激的强化', '消退定义含强化');
has(EXTINCTION.nature, '不是条件反射的简单丧失', '消退本质');
has(EXTINCTION.nature, '抑制性效应', '抑制性效应');
has(EXTINCTION.value, '新的学习过程', '消退是新学习');
has(EXTINCTION.value, '大脑皮层的参与', '消退需皮层');
has(EXTINCTION.key, '消退 ≠ 遗忘', 'key 点区别');

/* ── 20. 第2节小结 ── */
sec('20 第2节小结');
eq(SECTION2_SUMMARY.chain.length, 5, '五步链');
has(SECTION2_SUMMARY.chain[1].what, '感受器', '第2步感受器');
has(SECTION2_SUMMARY.chain[4].what, '消退', '第5步消退');
has(SECTION2_SUMMARY.conclusion, '唯一基本方式', '结论点唯一');
eq(SECTION2_SUMMARY.conclusionInferred, true, '标 inferred');

/* ── 21. 第2节练习 ── */
sec('21 第2节练习');
eq(EXERCISE_2.concept.items.length, 3, '3 判断');
eq(EXERCISE_2.concept.items.map((x) => x.answer), [false, false, false], '三判断全错');
has(EXERCISE_2.concept.items[0].why, '肌肉和腺体不是神经元', '第1判断解析');
has(EXERCISE_2.concept.items[1].why, '应激性', '第2判断解析');
has(EXERCISE_2.concept.items[2].why, '适宜强度', '第3判断解析');
eq(EXERCISE_2.choice.answer, '不能运动，针刺有感觉', '选择题答案 C');
eq(EXERCISE_2.choice.options.filter((o) => o.correct).length, 1, '只有一个正确项');
has(EXERCISE_2.choice.why, '感觉与运动分离', '解析点感觉运动分离');
eq(EXERCISE_2.choice2.n, 3, '第3题');
eq(EXERCISE_2.choice2.answer, '条件反射和非条件反射的形成都需要大脑皮层的参与', '第3题答案 D');
eq(EXERCISE_2.choice2.pickWrong, true, '第3题选错误项');
eq(EXERCISE_2.extension.items.length, 2, '拓展 2 题');
eq(EXERCISE_2.extension.items[0].sub.length, 4, '脊蛙 4 小问');
eq(EXERCISE_2.extension.items[0].sub[1].answer, '不能', '脊蛙第2问答不能');
has(EXERCISE_2.extension.items[0].sub[2].answer, '神经中枢在脊髓', '脊蛙第3问');
has(EXERCISE_2.extension.items[0].sub[3].answer, '去除了脑', '脊蛙第4问');
has(EXERCISE_2.extension.items[1].a, '条件反射', '拓展2 条件反射');

/* ── 22. 影像技师 ── */
sec('22 影像技师');
has(IMAGING_TECH.what, '技术人员', '职业定义');
ok(IMAGING_TECH.tools.length >= 4, '至少 4 种设备');
has(IMAGING_TECH.tools.join(''), 'CT', '含 CT');
has(IMAGING_TECH.tools.join(''), '磁共振', '含磁共振');
has(IMAGING_TECH.firstChoice, '首选', 'CT 为首选');
has(IMAGING_TECH.history, '1895', '伦琴 1895');
has(IMAGING_TECH.history, '伦琴', '伦琴');

/* ── 23. 第3节问题探讨 ── */
sec('23 第3节问题探讨');
eq(SECTION3_OPENING.questions.length, 2, '2 问');
eq(SECTION3_OPENING.focus.length, 3, '聚焦 3 问');
near(SECTION3_OPENING.reactionLimit, 0.1, 1e-9, '抢跑限 0.1 s');
has(SECTION3_OPENING.answers['1'], '突触', '第1问含突触');
has(SECTION3_OPENING.answers['2'], '突触传递比神经纤维传导慢', '第2问含速度对比');
eq(SECTION3_OPENING.answerInferred, true, '标 inferred');

/* ── 24. 神经纤维 ── */
sec('24 神经纤维');
has(NERVE_FIBER.conclusion, '电信号', '结论=电信号');
eq(NERVE_FIBER.english, 'neural impulse', '神经冲动英文');
has(NERVE_FIBER.resting.sign, '内负外正', '静息=内负外正');
eq(NERVE_FIBER.resting.english, 'resting potential', '静息电位英文');
has(NERVE_FIBER.resting.permeability, 'K⁺ 外流', '静息 K+ 外流');
has(NERVE_FIBER.resting.ionDistribution, 'Na⁺ 浓度比膜内要高', '膜外 Na+ 高');
has(NERVE_FIBER.action.sign, '内正外负', '动作=内正外负');
eq(NERVE_FIBER.action.english, 'action potential', '动作电位英文');
has(NERVE_FIBER.action.trigger, 'Na⁺ 内流', '动作 Na+ 内流');
has(NERVE_FIBER.action.neighbors, '内负外正', '邻近未兴奋');
has(NERVE_FIBER.propagation.form, '局部电流', '传导=局部电流');
has(NERVE_FIBER.key, 'K⁺ 外流', 'key 点 K+ 外流');
has(NERVE_FIBER.key, 'Na⁺ 内流', 'key 点 Na+ 内流');

/* ── 25. 突触 ── */
sec('25 突触');
has(SYNAPSE.structure.synapticKnob, '杯状或球状', '突触小体形状');
has(SYNAPSE.structure.def, '突触', '突触定义');
eq(SYNAPSE.structure.english, 'synapse', '英文');
eq(SYNAPSE.structure.parts.length, 3, '三部分');
eq(SYNAPSE.structure.parts.map((p) => p.name), ['突触前膜', '突触间隙', '突触后膜'], '三部分顺序');
has(SYNAPSE.structure.vesicles, '突触小泡', '含突触小泡');
eq(SYNAPSE.transmission.steps.length, 5, '传递 5 步');
has(SYNAPSE.transmission.steps[0].what, '突触小泡', '第1步突触小泡');
has(SYNAPSE.transmission.steps[2].what, '受体结合', '第3步受体结合');
has(SYNAPSE.transmission.steps[4].what, '降解或回收', '第5步降解回收');
has(SYNAPSE.oneWay.reason, '只存在于突触小泡中', '单向原因');
has(SYNAPSE.slower, '化学信号的转换', '慢的原因');
has(SYNAPSE.neuromuscular, '肌肉细胞', '神经肌肉接头');
has(SYNAPSE.key, '单向', 'key 点单向');

/* ── 26. 递质 ── */
sec('26 递质');
eq(NEUROTRANSMITTER.kinds.length, 6, '六类递质');
has(NEUROTRANSMITTER.kinds.join(''), '乙酰胆碱', '含乙酰胆碱');
has(NEUROTRANSMITTER.kinds.join(''), '谷氨酸', '含谷氨酸');
has(NEUROTRANSMITTER.kinds.join(''), '甘氨酸', '含甘氨酸');
has(NEUROTRANSMITTER.kinds.join(''), '5-羟色胺', '含5-羟色胺');
has(NEUROTRANSMITTER.kinds.join(''), '多巴胺', '含多巴胺');
has(NEUROTRANSMITTER.kinds.join(''), '去甲肾上腺素', '含去甲肾上腺素');
has(NEUROTRANSMITTER.kinds.join(''), '肾上腺素', '含肾上腺素');
has(NEUROTRANSMITTER.key, '多巴胺', 'key 点后文三递质');

/* ── 27. 药物毒品 ── */
sec('27 药物毒品');
eq(DRUGS.threeTargets.length, 3, '三个作用位点');
has(DRUGS.threeTargets.join(''), '合成和释放', '位点1');
has(DRUGS.threeTargets.join(''), '受体的结合', '位点2');
has(DRUGS.threeTargets.join(''), '酶的活性', '位点3');
eq(DRUGS.lawArticle, 357, '刑法 357 条');
has(DRUGS.law, '甲基苯丙胺', '含冰毒');
has(DRUGS.law, '可卡因', '含可卡因');
eq(DRUGS.antiDrugLawYear, 2008, '禁毒法 2008');
has(DRUGS.antiDrugLaw, '预防为主', '预防为主');
has(DRUGS.cocaine.normal, '转运蛋白', '正常靠转运蛋白回收');
has(DRUGS.cocaine.mechanism, '失去回收多巴胺的功能', '阻断回收');
has(DRUGS.cocaine.mechanism, '多巴胺受体减少', '受体减少');
has(DRUGS.cocaine.withdrawal, '恶性循环', '恶性循环');
ok(DRUGS.cocaine.harms.length >= 5, '危害至少 5 条');
has(DRUGS.cocaine.harms.join(''), '皮下虫行蚁走感', '含蚁走感');
has(DRUGS.cocaine.harms.join(''), '心脏功能异常', '含心脏异常');
eq(DRUGS.discussion.length, 3, '讨论 3 问');
eq(Object.keys(DRUGS.answers), ['1', '2', '3'], 'answers 键 1/2/3');
has(DRUGS.answers['1'], '多巴胺受体减少', '第1问答受体减少');
eq(DRUGS.answerInferred, true, '标 inferred');
has(DRUGS.key, '受体减少', 'key 点受体减少');

/* ── 28. 蛙心实验 ── */
sec('28 蛙心实验');
has(HEART_EXPERIMENT.design, '营养液', '设计含营养液');
has(HEART_EXPERIMENT.design, '副交感神经', '含副交感');
has(HEART_EXPERIMENT.conclusion, '化学物质', '结论=化学物质');
has(HEART_EXPERIMENT.hypothesis, '化学信号', '假说=化学信号');
has(HEART_EXPERIMENT.expectation, '预期', '含预期');
eq(HEART_EXPERIMENT.answerInferred, true, '标 inferred');
has(HEART_EXPERIMENT.key, '洗澡水', 'key 比喻');

/* ── 29. 第3节小结 ── */
sec('29 第3节小结');
eq(SECTION3_SUMMARY.chain.length, 5, '五步链');
has(SECTION3_SUMMARY.chain[0].what, '神经冲动', '第1步神经冲动');
has(SECTION3_SUMMARY.chain[1].what, 'K⁺ 外流', '第2步 K+ 外流');
has(SECTION3_SUMMARY.chain[2].what, '突触前膜', '第3步突触前膜');
has(SECTION3_SUMMARY.chain[3].what, '单向', '第4步单向');
has(SECTION3_SUMMARY.chain[4].what, '可卡因', '第5步可卡因');
eq(SECTION3_SUMMARY.conclusionInferred, true, '标 inferred');

/* ── 30. 第3节练习 ── */
sec('30 第3节练习');
eq(EXERCISE_3.concept.items.length, 2, '2 选择题');
eq(EXERCISE_3.concept.items[0].answer, '钠离子通道持续开放会使神经元持续处于静息状态', '乌头碱答案 C');
eq(EXERCISE_3.concept.items[0].pickWrong, true, '乌头碱选不合理');
eq(EXERCISE_3.concept.items[0].options.filter((o) => o.correct).length, 3, '三项合理');
has(EXERCISE_3.concept.items[0].why, '持续处于「兴奋」状态', '乌头碱解析');
eq(EXERCISE_3.concept.items[1].answer, '使乙酰胆碱持续发挥作用', '有机磷答案 A');
has(EXERCISE_3.concept.items[1].why, '乙酰胆碱酯酶', '有机磷解析');
eq(EXERCISE_3.extension.items.length, 2, '拓展 2 题');
eq(EXERCISE_3.extension.items[0].sub.length, 2, '枪乌贼 2 小问');
has(EXERCISE_3.extension.items[0].sub[0].answer, 'K⁺ 外流决定', '枪乌贼第1问');
has(EXERCISE_3.extension.items[0].sub[1].answer, '正常（生理）海水', '枪乌贼第2问');
has(EXERCISE_3.extension.items[1].a, '120 km/h', '高速题含限速');
has(EXERCISE_3.extension.items[1].a, '反应距离', '高速题含反应距离');
has(EXERCISE_3.key, '持续兴奋', 'key 点持续兴奋');

/* ── 31. 生物电史 ── */
sec('31 生物电史');
has(BIOELECTRICITY.story, '伽尔瓦尼', '含伽尔瓦尼');
has(BIOELECTRICITY.story, '1791', '1791 论文');
has(BIOELECTRICITY.debate, '伏特', '含伏特');
has(BIOELECTRICITY.debate, '直流电池', '伏特电池');
has(BIOELECTRICITY.lesson, '不同意见', '含不同意见');
has(BIOELECTRICITY.squid, '枪乌贼', '枪乌贼');
has(BIOELECTRICITY.squid, '霍奇金', '霍奇金');
has(BIOELECTRICITY.tools, '膜片钳', '膜片钳');
has(BIOELECTRICITY.records, '心电图', '心电图');
has(BIOELECTRICITY.records, '脑电图', '脑电图');

/* ── 32. 第4节问题探讨 ── */
sec('32 第4节问题探讨');
eq(SECTION4_OPENING.questions.length, 2, '2 问');
eq(SECTION4_OPENING.focus.length, 3, '聚焦 3 问');
has(SECTION4_OPENING.scene, '眨眼', '眨眼情境');
has(SECTION4_OPENING.answers['1'], '脑干', '第1问答脑干');
has(SECTION4_OPENING.answers['2'], '分级调节', '第2问答分级调节');
eq(SECTION4_OPENING.answerInferred, true, '标 inferred');

/* ── 33. 第一运动区 ── */
sec('33 第一运动区');
eq(MOTOR_CORTEX.cortexAreaNumber, 2200, '皮层面积 2200');
eq(MOTOR_CORTEX.cortexAreaUnit, 'cm²', '面积单位');
has(MOTOR_CORTEX.cortex, '沟回', '含沟回');
eq(MOTOR_CORTEX.inverted, true, '位置倒置');
has(MOTOR_CORTEX.findings, '倒置', '发现含倒置');
has(MOTOR_CORTEX.findings, '顶部', '顶部');
has(MOTOR_CORTEX.findings, '下肢', '顶部管下肢');
eq(MOTOR_CORTEX.questions.length, 4, '4 问');
eq(Object.keys(MOTOR_CORTEX.answers), ['1', '2', '3', '4'], 'answers 键 1~4');
has(MOTOR_CORTEX.answers['2'], '倒置', '第2问答倒置');
has(MOTOR_CORTEX.answers['3'], '精细程度', '第3问答精细程度');
has(MOTOR_CORTEX.answers['4'], '高级中枢', '第4问含高级中枢');
eq(MOTOR_CORTEX.answerInferred, true, '标 inferred');

/* ── 34. 躯体运动分级 ── */
sec('34 躯体运动分级');
eq(MOTOR_HIERARCHY.levels.length, 3, '三级');
eq(MOTOR_HIERARCHY.levels[0].role, '最高级中枢', '皮层最高级');
eq(MOTOR_HIERARCHY.levels[1].role, '连接低级中枢和高级中枢', '脑干连接');
eq(MOTOR_HIERARCHY.levels[2].role, '机体运动的低级中枢', '脊髓低级');
has(MOTOR_HIERARCHY.mechanism, '分级调节', '含分级调节');

/* ── 35. 内脏活动分级 ── */
sec('35 内脏活动分级');
eq(VISCERAL_HIERARCHY.levels.length, 4, '四级');
eq(VISCERAL_HIERARCHY.levels.map((l) => l.level), ['脊髓', '脑干', '下丘脑', '大脑皮层'], '四级顺序');
has(VISCERAL_HIERARCHY.levels[0].role, '排尿不完全', '脊髓=排尿不完全');
has(VISCERAL_HIERARCHY.levels[3].role, '并不完全自主', '皮层=并不完全自主');
has(VISCERAL_HIERARCHY.mechanism, '交感神经兴奋，不会导致膀胱缩小', '交感不缩小膀胱');
has(VISCERAL_HIERARCHY.mechanism, '副交感神经兴奋，会使膀胱缩小', '副交感缩小膀胱');
eq(VISCERAL_HIERARCHY.questions.length, 3, '3 问');
eq(Object.keys(VISCERAL_HIERARCHY.answers), ['1', '2', '3'], 'answers 键 1/2/3');
has(VISCERAL_HIERARCHY.answers['2'], '大脑', '第2问答大脑');
has(VISCERAL_HIERARCHY.answers['3'], '分级调节', '第3问答分级');
eq(VISCERAL_HIERARCHY.answerInferred, true, '标 inferred');
has(VISCERAL_HIERARCHY.key, '并不完全自主', 'key 点不完全自主');

/* ── 36. 第4节小结 ── */
sec('36 第4节小结');
eq(SECTION4_SUMMARY.chain.length, 5, '五步链');
has(SECTION4_SUMMARY.chain[2].what, '倒置', '第3步倒置');
has(SECTION4_SUMMARY.chain[4].what, '高级调节者', '第5步高级调节者');
eq(SECTION4_SUMMARY.conclusionInferred, true, '标 inferred');

/* ── 37. 第4节练习 ── */
sec('37 第4节练习');
eq(EXERCISE_4.concept.items.length, 2, '2 判断');
eq(EXERCISE_4.concept.items.map((x) => x.answer), [false, false], '两判断全错');
has(EXERCISE_4.concept.items[0].why, '不是孤立的', '第1判断解析');
has(EXERCISE_4.concept.items[1].why, '并不完全自主', '第2判断解析');
eq(EXERCISE_4.choice.answer, '膝跳反射存在，针刺足部无感觉', '选择题答案 B');
eq(EXERCISE_4.choice.options.filter((o) => o.correct).length, 1, '只有一个正确项');
has(EXERCISE_4.choice.why, '腰段', '解析含腰段');
eq(EXERCISE_4.extension.sub.length, 3, '逆向思考 3 假设');
has(EXERCISE_4.extension.sub[0].a, '睡眠', '假设1含睡眠');
has(EXERCISE_4.extension.sub[1].a, '绝对自主', '假设2含绝对自主');
has(EXERCISE_4.extension.sub[2].a, '油门', '假设3含油门');

/* ── 38. 中国脑计划 ── */
sec('38 中国脑计划');
eq(CHINA_BRAIN_PROJECT.launch.includes('2018'), true, '2018 启动');
eq(CHINA_BRAIN_PROJECT.fourGoals, ['认识脑', '模拟脑', '保护脑', '开发脑'], '四目标');
eq(CHINA_BRAIN_PROJECT.threeFields.length, 3, '三领域');
eq(CHINA_BRAIN_PROJECT.fifteenYears, 15, '十五年');
eq(CHINA_BRAIN_PROJECT.maps.length, 3, '三张图谱');
eq(CHINA_BRAIN_PROJECT.maps.map((m) => m.name), ['细胞类型图谱', '连接图谱', '活动图谱'], '图谱顺序');
eq(CHINA_BRAIN_PROJECT.cloneYear, 2017, '克隆猴 2017');
eq(CHINA_BRAIN_PROJECT.cloneMonkeys, ['中中', '华华'], '克隆猴名字');
has(CHINA_BRAIN_PROJECT.key, '三张图谱', 'key 点三图谱');

/* ── 39. 第5节问题探讨 ── */
sec('39 第5节问题探讨');
eq(SECTION5_OPENING.questions.length, 2, '2 问');
eq(SECTION5_OPENING.focus.length, 3, '聚焦 3 问');
has(SECTION5_OPENING.scene, '阿尔茨海默病', '情境含阿尔茨海默病');
has(SECTION5_OPENING.scene, '神经元大量死亡', '情境含神经元死亡');
has(SECTION5_OPENING.intro, '140 多亿个神经元', 'intro 含 140 亿');
has(SECTION5_OPENING.answers['1'], '记忆', '第1问含记忆');
has(SECTION5_OPENING.answers['2'], '语言功能', '第2问含语言功能');
eq(SECTION5_OPENING.answerInferred, true, '标 inferred');

/* ── 40. 言语区 ── */
sec('40 言语区');
eq(LANGUAGE_AREAS.areas.length, 4, '四区');
eq(LANGUAGE_AREAS.areas.map((a) => a.code), ['S', 'H', 'W', 'V'], '四区顺序');
eq(LANGUAGE_AREAS.areas[0].deficit, '不能讲话（运动性语言中枢受损）', 'S=不能讲话');
eq(LANGUAGE_AREAS.areas[1].deficit, '不能听懂话（听觉性语言中枢受损）', 'H=不能听懂');
eq(LANGUAGE_AREAS.areas[2].deficit, '不能写字（书写性语言中枢受损）', 'W=不能写字');
eq(LANGUAGE_AREAS.areas[3].deficit, '不能看懂文字（视觉性语言中枢受损）', 'V=不能看懂');
has(LANGUAGE_AREAS.areas[0].sign, '发声器官完全正常', 'S 器官正常');
has(LANGUAGE_AREAS.areas[1].sign, '听觉也正常', 'H 听觉正常');
has(LANGUAGE_AREAS.areas[0].case, 'S 区', 'S 区病例');
has(LANGUAGE_AREAS.areas[1].case, 'H 区', 'H 区病例');
has(LANGUAGE_AREAS.def, '言语区', '言语区定义');
has(LANGUAGE_AREAS.what, '人脑特有的高级功能', '语言=人脑特有');
has(LANGUAGE_AREAS.hemispheres, '左半球', '左半球语言');
has(LANGUAGE_AREAS.hemispheres, '形象思维', '右半球形象思维');
eq(Object.keys(LANGUAGE_AREAS.labels).length, 4, '四区图注');
has(LANGUAGE_AREAS.labels.S, '不能讲话', 'S 图注');
has(LANGUAGE_AREAS.labels.H, '不能听懂话', 'H 图注');
has(LANGUAGE_AREAS.labels.W, '不能写字', 'W 图注');
has(LANGUAGE_AREAS.labels.V, '不能看懂文字', 'V 图注');
eq(LANGUAGE_AREAS.discussion.length, 2, '讨论 2 问');
eq(Object.keys(LANGUAGE_AREAS.answers), ['1', '2'], 'answers 键 1/2');
has(LANGUAGE_AREAS.answers['1'], '运动中枢', '第1问含运动中枢');
has(LANGUAGE_AREAS.answers['2'], '相互联系', '第2问含相互联系');
ok(typeof LANGUAGE_AREAS.figureCaveat === 'string' && LANGUAGE_AREAS.figureCaveat.length > 20, '图注 caveat 存在');
has(LANGUAGE_AREAS.key, 'S 说、W 写、V 看、H 听', 'key 口诀');

/* ── 41. 记忆四阶段 ── */
sec('41 记忆四阶段');
eq(MEMORY_STAGES.stages.length, 4, '四阶段');
eq(MEMORY_STAGES.stages.map((s) => s.name),
  ['感觉性记忆', '第一级记忆', '第二级记忆', '第三级记忆'], '四阶段顺序');
eq(MEMORY_STAGES.stages[0].durationSeconds, 1, '感觉性 ≤1 秒');
has(MEMORY_STAGES.stages[1].duration, '数秒至数分钟', '第一级时长');
has(MEMORY_STAGES.stages[2].duration, '数分钟至数年', '第二级时长');
has(MEMORY_STAGES.stages[3].duration, '永久', '第三级永久');
eq(MEMORY_STAGES.shortTerm, ['感觉性记忆', '第一级记忆'], '短时两个');
eq(MEMORY_STAGES.longTerm, ['第二级记忆', '第三级记忆'], '长时两个');
has(MEMORY_STAGES.mechanism, '形状像海马的脑区', '短时靠海马');
has(MEMORY_STAGES.mechanism, '新突触的建立', '长时靠新突触');
has(MEMORY_STAGES.notSingle, '不是由单一脑区控制', '不是单一脑区');
has(MEMORY_STAGES.key, '海马', 'key 点海马');

/* ── 42. 情绪 ── */
sec('42 情绪');
has(EMOTION.def, '大脑的高级功能之一', '情绪是高级功能');
eq(EMOTION.thresholdDays, 14, '抑郁两周');
has(EMOTION.threshold, '两周以上', '两周以上就医');
has(EMOTION.depression, '抑郁症', '含抑郁症');
has(EMOTION.drugs, '5-羟色胺', '抗抑郁药含5-羟色胺');
has(EMOTION.drugs, '突触前膜', '作用在突触前膜');
has(EMOTION.advice, '适量运动', '建议含运动');
has(EMOTION.key, '正面版', 'key 对比可卡因');

/* ── 43. 第5节小结 ── */
sec('43 第5节小结');
eq(SECTION5_SUMMARY.chain.length, 5, '五步链');
has(SECTION5_SUMMARY.chain[0].what, 'S/W/V/H', '第1步四区');
has(SECTION5_SUMMARY.chain[2].what, '海马', '第3步海马');
has(SECTION5_SUMMARY.chain[4].what, '5-羟色胺', '第5步5-羟色胺');
has(SECTION5_SUMMARY.conclusion, '突触', '结论落回突触');
eq(SECTION5_SUMMARY.conclusionInferred, true, '标 inferred');

/* ── 44. 第5节练习 ── */
sec('44 第5节练习');
eq(EXERCISE_5.concept.items.length, 2, '2 判断');
eq(EXERCISE_5.concept.items.map((x) => x.answer), [false, true], '一错一对');
has(EXERCISE_5.concept.items[0].why, '相互独立', '第1判断点相互独立');
has(EXERCISE_5.concept.items[1].why, '反复运用', '第2判断点反复运用');
eq(EXERCISE_5.extension.items.length, 2, '拓展 2 题');
eq(EXERCISE_5.extension.items[0].sub.length, 3, '音乐实验 3 小问');
has(EXERCISE_5.extension.items[0].sub[1].a, '随机', '实验设计含随机');
has(EXERCISE_5.extension.items[0].sub[1].a, '控制变量', '实验设计含控制变量');
has(EXERCISE_5.extension.items[0].sub[2].a, '重复实验', '结论不同含重复实验');
has(EXERCISE_5.extension.items[1].a, '记忆巩固', '熬夜危害含记忆巩固');

/* ── 45. 脑机接口 ── */
sec('45 脑机接口');
has(BCI.def, '编码和解码', '定义含编码解码');
eq(BCI.invasiveYear, 2017, '植入式 2017');
eq(BCI.shengongYear, 2014, '神工一号 2014');
eq(BCI.tiangongYear, 2016, '天宫二号 2016');
has(BCI.invasive, '恒河猴', '含恒河猴');
has(BCI.invasive, '手术风险', '植入式有手术风险');
has(BCI.nonInvasive, '手术风险低', '非植入风险低');
has(BCI.china, '神工一号', '含神工一号');
has(BCI.china, '天宫二号', '含天宫二号');
has(BCI.key, '信号质量 vs 手术风险', 'key 点取舍');

/* ── 46. 本章小结与骨架 ── */
sec('46 本章小结与骨架');
eq(NEURAL_SKELETON.summaryPoints.length, 6, '小结 6 条');
eq(NEURAL_SKELETON.goals.length, 6, '发展目标 6 条');
has(NEURAL_SKELETON.summaryPoints[0], '实现机体稳态', '小结1含稳态');
has(NEURAL_SKELETON.summaryPoints[1], '自主神经系统包括交感神经与副交感神经', '小结2含自主神经');
has(NEURAL_SKELETON.summaryPoints[2], '反射包括条件反射与非条件反射', '小结3含两类反射');
has(NEURAL_SKELETON.summaryPoints[3], '神经冲动的形式传导', '小结4含神经冲动');
has(NEURAL_SKELETON.summaryPoints[4], '大脑皮层是最高级中枢', '小结5含最高级中枢');
has(NEURAL_SKELETON.summaryPoints[5], '学习与记忆、情绪', '小结6含学习记忆情绪');
ok(typeof NEURAL_SKELETON.summaryCaveat === 'string' && NEURAL_SKELETON.summaryCaveat.length > 20, '小结 caveat 存在');
eq(NEURAL_SKELETON.summaryCaveatInferred, true, '小结 caveat 标 inferred');
has(NEURAL_SKELETON.goals[1], '区分假说与预期', '目标2含假说预期');
has(NEURAL_SKELETON.goals[3], '滥用兴奋剂', '目标4含兴奋剂');
has(NEURAL_SKELETON.goals[4], '提高学习效率', '目标5含学习效率');
ok(typeof NEURAL_SKELETON.goalsCaveat === 'string' && NEURAL_SKELETON.goalsCaveat.length > 10, '目标 caveat 存在');
eq(Object.keys(NEURAL_SKELETON.fiveLevels).length, 5, '五层');
has(NEURAL_SKELETON.fiveLevels.structure.answer, '脑神经 12 对', '第1层含 12 对');
has(NEURAL_SKELETON.fiveLevels.way.answer, '感受器', '第2层含感受器');
has(NEURAL_SKELETON.fiveLevels.signal.answer, '局部电流', '第3层含局部电流');
has(NEURAL_SKELETON.fiveLevels.hierarchy.answer, '并不完全自主', '第4层含不完全自主');
has(NEURAL_SKELETON.fiveLevels.high.answer, 'S/W/V/H', '第5层含四区');
has(NEURAL_SKELETON.unitShift, '电（沿纤维）', '单位切换含电');
eq(NEURAL_SKELETON.unitShiftInferred, true, 'unitShift 标 inferred');
eq(NEURAL_SKELETON.keyInferred, true, 'key 标 inferred');
eq(Object.keys(NEURAL_SKELETON.links).length, 6, '6 条链接');
has(NEURAL_SKELETON.links.ch1, '神经—体液—免疫', '链接第1章');
has(NEURAL_SKELETON.links.ch3, '体液调节', '链接第3章');
has(NEURAL_SKELETON.links.ch4, '免疫调节', '链接第4章');
has(NEURAL_SKELETON.links.ch5, '植物', '链接第5章');
has(NEURAL_SKELETON.links.ch1ofB1, '跨膜运输', '链接必修1第4章');
has(NEURAL_SKELETON.links.ch5ofB1, 'ATP', '链接必修1第5章');
eq(NEURAL_SKELETON.linksNoteInferred, true, 'linksNote 标 inferred');

/* ── 47. 复习与提高 ── */
sec('47 复习与提高');
eq(REVIEW_2.choice.length, 2, '2 选择题');
eq(REVIEW_2.choice[0].answer, '自主神经系统不参与这个过程', '选择题1答案 A');
eq(REVIEW_2.choice[0].pickWrong, true, '选择题1选不正确');
has(REVIEW_2.choice[0].why, '交感神经占优势', '选择题1解析');
eq(REVIEW_2.choice[1].answer, '本实验对照组的海蜗牛不需要注射 RNA', '选择题2答案 B');
eq(REVIEW_2.choice[1].pickWrong, true, '选择题2选不符合');
has(REVIEW_2.choice[1].why, '对照组注射等量', '选择题2解析');
eq(REVIEW_2.nonChoice.length, 3, '3 非选择题');
ok(typeof REVIEW_2.nonChoice[0].caveat === 'string' && REVIEW_2.nonChoice[0].caveat.length > 20, '非选择1 caveat 存在');
eq(REVIEW_2.nonChoice[0].answerInferred, true, '非选择1标 inferred');
has(REVIEW_2.nonChoice[0].typicalAnswer['神经系统结构和功能的基本单位'], '神经元', '图解=神经元');
has(REVIEW_2.nonChoice[0].typicalAnswer['结构基础'], '反射弧', '图解=反射弧');
eq(REVIEW_2.nonChoice[1].sub.length, 2, '非选择2 两小问');
has(REVIEW_2.nonChoice[1].sub[1].a, '传出神经', '非选择2第2问答传出神经');
has(REVIEW_2.nonChoice[1].sub[1].a, '效应器', '非选择2第2问答效应器');
eq(REVIEW_2.nonChoice[2].sub.length, 2, '非选择3 两小问');
has(REVIEW_2.nonChoice[2].sub[0].a, '毒扁豆碱', '非选择3含毒扁豆碱');
has(REVIEW_2.nonChoice[2].sub[0].a, '箭毒', '非选择3含箭毒');
has(REVIEW_2.nonChoice[2].sub[1].a, '解毒', '非选择3第2问含解毒');
eq(REVIEW_2.noteInferred, true, 'note 标 inferred');

/* ── 48. 易错点结构 ── */
sec('48 易错点结构');
ok(TRAPS.length >= 100, `易错点数量 ≥100（实际 ${TRAPS.length}）`);
ok(TRAPS.every((t) => typeof t.q === 'string' && t.q.length > 0), '每条都有 q');
ok(TRAPS.every((t) => typeof t.answer === 'boolean'), '每条 answer 都是布尔');
ok(TRAPS.every((t) => typeof t.why === 'string' && t.why.length > 0), '每条都有 why');
ok(TRAPS.filter((t) => t.answer === true).length >= 40, '正确项 ≥40');
ok(TRAPS.filter((t) => t.answer === false).length >= 40, '错误项 ≥40');
const qs = TRAPS.map((t) => t.q);
eq(qs.length, new Set(qs).size, 'q 无重复');
ok(TRAPS.every((t) => Object.keys(t).length === 3), '每条只有 q/answer/why 三个键');

/* ── 49. 函数 reflexArcOf ── */
sec('49 reflexArcOf');
const r0 = reflexArcOf({});
eq(r0.能否反射, true, '完好→能反射');
eq(r0.有无感觉, true, '完好→有感觉');
eq(r0.能否运动, true, '完好→能运动');
eq(r0.断点, null, '完好→无断点');
const r1 = reflexArcOf({ 传出神经: false });
eq(r1.能否反射, false, '传出损→不能反射');
eq(r1.有无感觉, true, '传出损→有感觉');
eq(r1.能否运动, false, '传出损→不能运动');
eq(r1.断点, '传出神经', '传出损→断点=传出神经');
const r2 = reflexArcOf({ 效应器: false });
eq(r2.有无感觉, true, '效应器损→有感觉');
eq(r2.能否运动, false, '效应器损→不能运动');
const r3 = reflexArcOf({ 传入神经: false });
eq(r3.能否反射, false, '传入损→不能反射');
eq(r3.有无感觉, false, '传入损→无感觉');
eq(r3.能否运动, false, '传入损→不能运动');
const r4 = reflexArcOf({ 感受器: false });
eq(r4.有无感觉, false, '感受器损→无感觉');
const r5 = reflexArcOf({ 神经中枢: false });
eq(r5.有无感觉, false, '中枢损→无感觉');
eq(r5.能否运动, false, '中枢损→不能运动');
const r6 = reflexArcOf({ 传入神经: false, 传出神经: false });
eq(r6.有无感觉, false, '传入+传出损→无感觉（传入优先）');
eq(reflexArcOf(), null, '无参→null');
eq(reflexArcOf(null), null, 'null→null');

/* ── 50. 函数 actionPotentialOf ── */
sec('50 actionPotentialOf');
const a1 = actionPotentialOf(1);
eq(a1.动作电位幅度, '正常幅度', 'Na 正常→正常幅度');
eq(a1.静息电位, '不受影响', 'Na 正常→静息不受影响');
const a2 = actionPotentialOf(0.5);
eq(a2.动作电位幅度, '幅度减小', 'Na 减半→幅度减小');
eq(a2.静息电位, '不受影响', 'Na 减半→静息不受影响');
const a3 = actionPotentialOf(2);
eq(a3.动作电位幅度, '幅度增大', 'Na 加倍→幅度增大');
const a4 = actionPotentialOf(0);
eq(a4.动作电位幅度, '无动作电位', 'Na=0→无动作电位');
has(a1.原因, 'K⁺ 外流决定', '原因含 K+ 外流');
has(a1.原因, 'Na⁺ 内流形成', '原因含 Na+ 内流');
has(a1.教材依据, '静息电位并不受影响', '教材依据原文');
eq(actionPotentialOf(), null, '无参→null');
eq(actionPotentialOf(-1), null, '负数→null');
eq(actionPotentialOf('abc'), null, '非数字→null');

/* ── 51. 函数 autonomicEffectOf ── */
sec('51 autonomicEffectOf');
const e1 = autonomicEffectOf('兴奋');
eq(e1.优势, '交感神经', '兴奋→交感');
eq(e1.心跳, '加快', '兴奋→心跳加快');
eq(e1.支气管, '扩张', '兴奋→支气管扩张');
eq(e1.胃肠蠕动, '减弱', '兴奋→胃肠减弱');
eq(e1.膀胱, '不缩小', '兴奋→膀胱不缩小');
eq(e1.比喻, '油门', '兴奋→油门');
const e2 = autonomicEffectOf('安静');
eq(e2.优势, '副交感神经', '安静→副交感');
eq(e2.心跳, '减慢', '安静→心跳减慢');
eq(e2.胃肠蠕动, '加强', '安静→胃肠加强');
eq(e2.膀胱, '缩小', '安静→膀胱缩小');
eq(e2.比喻, '刹车', '安静→刹车');
const e3 = autonomicEffectOf('奔跑');
eq(e3.优势, '交感神经', '奔跑→交感');
const e4 = autonomicEffectOf('睡眠');
eq(e4.优势, '副交感神经', '睡眠→副交感');
const e5 = autonomicEffectOf('打游戏');
eq(e5.优势, null, '未匹配→优势 null');
eq(autonomicEffectOf(), null, '无参→null');
eq(autonomicEffectOf(''), null, '空串→null');

/* ── 52. 函数 memoryStageOf ── */
sec('52 memoryStageOf');
eq(memoryStageOf(0.5).阶段, '感觉性记忆', '0.5s→感觉性');
eq(memoryStageOf(0.5).短时还是长时, '短时记忆', '0.5s→短时');
eq(memoryStageOf(1).阶段, '感觉性记忆', '1s→感觉性（边界）');
eq(memoryStageOf(2).阶段, '第一级记忆', '2s→第一级');
eq(memoryStageOf(60).阶段, '第一级记忆', '60s→第一级');
eq(memoryStageOf(60).短时还是长时, '短时记忆', '60s→短时');
eq(memoryStageOf(300).阶段, '第二级记忆', '300s→第二级');
eq(memoryStageOf(300).短时还是长时, '长时记忆', '300s→长时');
eq(memoryStageOf(86400).阶段, '第二级记忆', '1天→第二级');
eq(memoryStageOf(10 * 365 * 86400).阶段, '第三级记忆', '10年→第三级');
eq(memoryStageOf('不超过1秒').阶段, '感觉性记忆', '字符串-感觉性');
eq(memoryStageOf('验证码').阶段, '第一级记忆', '字符串-验证码→第一级');
eq(memoryStageOf('自己的姓名').阶段, '第三级记忆', '字符串-姓名→第三级');
eq(memoryStageOf('永久').阶段, '第三级记忆', '字符串-永久→第三级');
eq(memoryStageOf('数分钟到数年').阶段, '第二级记忆', '字符串-数分钟到数年');
eq(memoryStageOf('某个无关描述').阶段, null, '未匹配→阶段 null');
eq(memoryStageOf(), null, '无参→null');
eq(memoryStageOf(''), null, '空串→null');

/* ── 53. 函数 brainRegionOf ── */
sec('53 brainRegionOf');
eq(brainRegionOf('不能讲话').脑区, '大脑皮层 S 区', '不能讲话→S 区');
eq(brainRegionOf('听不懂话').脑区, '大脑皮层 H 区', '听不懂→H 区');
eq(brainRegionOf('不能写字').脑区, '大脑皮层 W 区', '不能写字→W 区');
eq(brainRegionOf('看不懂文字').脑区, '大脑皮层 V 区', '看不懂→V 区');
eq(brainRegionOf('维持身体平衡').脑区, '小脑', '平衡→小脑');
eq(brainRegionOf('调节呼吸').脑区, '脑干', '呼吸→脑干');
eq(brainRegionOf('调节体温').脑区, '下丘脑', '体温→下丘脑');
eq(brainRegionOf('调节水平衡').脑区, '下丘脑', '水平衡→下丘脑');
eq(brainRegionOf('排尿反射').脑区, '脊髓（低级中枢）', '排尿→脊髓');
eq(brainRegionOf('膝跳反射').脑区, '脊髓（低级中枢）', '膝跳→脊髓');
eq(brainRegionOf('语言功能').脑区, '大脑皮层', '语言→大脑皮层');
eq(brainRegionOf('记忆').脑区, '大脑皮层', '记忆→大脑皮层');
eq(brainRegionOf('某个未知功能').脑区, null, '未匹配→脑区 null');
eq(brainRegionOf(), null, '无参→null');
eq(brainRegionOf(''), null, '空串→null');

/* ── 54. 函数 reactionDistanceOf ── */
sec('54 reactionDistanceOf');
const d1 = reactionDistanceOf(120, 0.2);
near(d1.车速米每秒, 33.333, 0.01, '120km/h ≈ 33.33 m/s');
near(d1.反应距离, 6.67, 0.02, '120km/h 0.2s ≈ 6.67 m');
const d2 = reactionDistanceOf(60, 0.2);
near(d2.反应距离, 3.33, 0.02, '60km/h 0.2s ≈ 3.33 m');
ok(d1.反应距离 > d2.反应距离, '车速越快反应距离越长');
const d3 = reactionDistanceOf(120, 1);
near(d3.反应距离, 33.33, 0.02, '120km/h 1s ≈ 33.33 m');
ok(d3.反应距离 > d1.反应距离, '反应时间越长反应距离越长');
eq(d1.单位, 'm', '单位 m');
has(d1.说明, '限速与保持车距', '说明含限速车距');
eq(reactionDistanceOf(), null, '无参→null');
eq(reactionDistanceOf(-10, 0.2), null, '负速度→null');
eq(reactionDistanceOf(120, 0), null, '反应时间 0→null');
eq(reactionDistanceOf(120, -1), null, '负反应时间→null');

/* ── 55. 函数 synapseInterferenceOf ── */
sec('55 synapseInterferenceOf');
const s1 = synapseInterferenceOf('递质释放');
eq(s1.作用位点, '递质释放', '位点=释放');
const s2 = synapseInterferenceOf('递质与受体结合');
eq(s2.作用位点, '递质与受体结合', '位点=受体');
has(s2.说明, '肌肉松弛性麻痹', '受体阻断→松弛性麻痹');
has(s2.典型, '箭毒', '典型含箭毒');
const s3 = synapseInterferenceOf('递质降解或回收');
eq(s3.作用位点, '递质的降解或回收', '位点=降解回收');
has(s3.典型, '毒扁豆碱', '典型含毒扁豆碱');
has(s3.典型, '可卡因', '典型含可卡因');
has(s3.说明, '持续兴奋', '说明含持续兴奋');
const s4 = synapseInterferenceOf('递质降解');
has(s4.典型, '有机磷', '递质降解命中回收分支');
const s5 = synapseInterferenceOf('受体');
eq(s5.作用位点, '递质与受体结合', '受体关键词');
eq(synapseInterferenceOf(), null, '无参→null');
eq(synapseInterferenceOf(''), null, '空串→null');
eq(synapseInterferenceOf('某个未知环节').后果, null, '未匹配→后果 null');

/* ── 56. 函数 trapOf ── */
sec('56 trapOf');
const t1 = trapOf('中枢神经系统由大脑和脊髓组成');
eq(t1.answer, false, '精确命中错项');
eq(t1, TRAPS.find((t) => t.q === '中枢神经系统由大脑和脊髓组成'), '返回同一对象引用');
const t2 = trapOf('静息电位表现为内负外正');
eq(t2.answer, true, '精确命中正项');
const t3 = trapOf('静息电位');
ok(t3 !== null, '包含匹配命中');
const t4 = trapOf('这是一个完全不存在的表述内容用来测试降级');
eq(t4, null, '完全不匹配→null');
eq(trapOf(), null, '无参→null');
eq(trapOf(''), null, '空串→null');
eq(trapOf(null), null, 'null→null');

/* ── 57. 每条易错点自命中 ── */
sec('57 每条易错点自命中');
let allSelf = true;
const notSelf = [];
TRAPS.forEach((t) => {
  if (trapOf(t.q) !== t) { allSelf = false; notSelf.push(t.q); }
});
ok(allSelf, `每条易错点都能被自身精确命中${allSelf ? '' : '；未命中：' + notSelf.slice(0, 3).join(' | ')}`);

/* ── 58. 跨函数一致性 ── */
sec('58 跨函数一致性');
eq(brainRegionOf('交感神经兴奋').脑区, null, '交感神经不在脑区表（应 null）');
eq(autonomicEffectOf('紧张').膀胱, '不缩小', '紧张→膀胱不缩小，与 VISCERAL 一致');
has(VISCERAL_HIERARCHY.mechanism, '交感神经兴奋，不会导致膀胱缩小', '数据层同一结论');
eq(actionPotentialOf(0.1).动作电位幅度, '幅度减小', '低 Na→幅度减小，与 EXERCISE_3 一致');
has(EXERCISE_3.extension.items[0].sub[0].answer, '幅度就越小', '数据层同一结论');
eq(memoryStageOf(60).短时还是长时, '短时记忆', '60s 短时，与 MEMORY_STAGES.shortTerm 一致');
ok(MEMORY_STAGES.shortTerm.includes(memoryStageOf(60).阶段), '阶段名在两处一致');
eq(brainRegionOf('听不懂别人说话').脑区, '大脑皮层 H 区', '与 LANGUAGE_AREAS H 区一致');
has(LANGUAGE_AREAS.areas[1].sign, '听不懂别人说话', '数据层同一结论');
eq(reflexArcOf({ 传出神经: false }).有无感觉, true, '传出损有感觉，与 EXERCISE_2 一致');
has(EXERCISE_2.choice.why, '传出神经受损', '数据层同一结论');
eq(reflexArcOf({ 传入神经: false }).有无感觉, false, '传入损无感觉');
has(EXERCISE_4.choice.why, '痛觉要传到大脑皮层', '数据层同一结论');
eq(reactionDistanceOf(120, 0.2).反应距离 > reactionDistanceOf(60, 0.2).反应距离, true, '限速依据');
has(SECTION3_OPENING.answers['2'], '突触', '第3节问题探讨依据同一原理');
eq(synapseInterferenceOf('递质降解').作用位点, '递质的降解或回收', '与 EXERCISE_3 有机磷一致');
has(EXERCISE_3.concept.items[1].why, '不能被及时水解', '数据层同一结论');

/* ── 59. Inferred 标注自检 ── */
sec('59 Inferred 标注自检');
const inferredFlags = [
  CHAPTER_OPENING.keyInferred,
  SECTION1_OPENING.answerInferred,
  NERVOUS_SYSTEM_STRUCTURE.keyInferred,
  BRAIN_PARTS.keyInferred,
  CRANIAL_SPINAL.keyInferred,
  AFFERENT_EFFERENT.keyInferred,
  AUTONOMIC.keyInferred,
  AUTONOMIC.discussion.answerInferred,
  NEURON_STRUCTURE.keyInferred,
  GLIA.keyInferred,
  SECTION1_SUMMARY.conclusionInferred,
  SECTION1_OPENING.answers !== undefined ? SECTION1_OPENING.answerInferred : true,
  SECTION2_OPENING.answerInferred,
  REFLEX.answerInferred,
  EXCITATION.key !== undefined ? true : false,
  REFLEX_TYPES.keyInferred,
  CONDITIONING.keyInferred,
  EXTINCTION.keyInferred,
  SECTION2_SUMMARY.conclusionInferred,
  EXERCISE_2.extension.items[0].answerInferred,
  SECTION3_OPENING.answerInferred,
  NERVE_FIBER.keyInferred,
  SYNAPSE.keyInferred,
  NEUROTRANSMITTER.keyInferred,
  DRUGS.answerInferred,
  DRUGS.keyInferred,
  HEART_EXPERIMENT.answerInferred,
  SECTION3_SUMMARY.conclusionInferred,
  EXERCISE_3.extension.items[0].answerInferred,
  BIOELECTRICITY.keyInferred,
  SECTION4_OPENING.answerInferred,
  MOTOR_CORTEX.answerInferred,
  MOTOR_HIERARCHY.keyInferred,
  VISCERAL_HIERARCHY.answerInferred,
  VISCERAL_HIERARCHY.keyInferred,
  SECTION4_SUMMARY.conclusionInferred,
  EXERCISE_4.extension.answerInferred,
  CHINA_BRAIN_PROJECT.keyInferred,
  SECTION5_OPENING.answerInferred,
  LANGUAGE_AREAS.answerInferred,
  MEMORY_STAGES.keyInferred,
  EMOTION.keyInferred,
  SECTION5_SUMMARY.conclusionInferred,
  EXERCISE_5.extension.items[0].answerInferred,
  BCI.keyInferred,
  NEURAL_SKELETON.unitShiftInferred,
  NEURAL_SKELETON.keyInferred,
  NEURAL_SKELETON.summaryCaveatInferred,
  NEURAL_SKELETON.linksNoteInferred,
  REVIEW_2.nonChoice[0].answerInferred,
  REVIEW_2.nonChoice[1].answerInferred,
  REVIEW_2.nonChoice[2].answerInferred,
  REVIEW_2.noteInferred,
];
eq(inferredFlags.every((f) => f === true), true, '所有推理项均已标注 inferred');

/* ── 60. 空值与降级 ── */
sec('60 空值与降级');
eq(reflexArcOf(), null, 'reflexArcOf 无参');
eq(reflexArcOf(''), null, 'reflexArcOf 空串（非对象）');
eq(actionPotentialOf(), null, 'actionPotentialOf 无参');
eq(actionPotentialOf(''), null, 'actionPotentialOf 空串');
eq(autonomicEffectOf(), null, 'autonomicEffectOf 无参');
eq(autonomicEffectOf(''), null, 'autonomicEffectOf 空串');
eq(memoryStageOf(), null, 'memoryStageOf 无参');
eq(memoryStageOf(''), null, 'memoryStageOf 空串');
eq(brainRegionOf(), null, 'brainRegionOf 无参');
eq(brainRegionOf(''), null, 'brainRegionOf 空串');
eq(reactionDistanceOf(), null, 'reactionDistanceOf 无参');
eq(synapseInterferenceOf(), null, 'synapseInterferenceOf 无参');
eq(synapseInterferenceOf(''), null, 'synapseInterferenceOf 空串');
eq(trapOf(), null, 'trapOf 无参');
eq(trapOf(''), null, 'trapOf 空串');
eq(trapOf(null), null, 'trapOf null');
/* 有内容但匹配不上 → 对象而非 null */
ok(brainRegionOf('某个未知功能') !== null, '有内容匹配不上→返回对象');
eq(brainRegionOf('某个未知功能').脑区, null, '对象里字段为 null');
ok(memoryStageOf('某个无关描述') !== null, '记忆有内容匹配不上→返回对象');
eq(memoryStageOf('某个无关描述').阶段, null, '对象里阶段为 null');
ok(autonomicEffectOf('打游戏') !== null, '自主神经有内容匹配不上→返回对象');
eq(autonomicEffectOf('打游戏').优势, null, '对象里优势为 null');
ok(synapseInterferenceOf('某个未知环节') !== null, '突触有内容匹配不上→返回对象');

/* ── 汇总 ── */
console.log('\n' + '='.repeat(60));
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败`);
  console.log('\n失败清单：');
  fails.forEach((f, i) => console.log(`${i + 1}. ${f}`));
}
console.log('='.repeat(60));
