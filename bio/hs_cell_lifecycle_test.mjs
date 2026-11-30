/**
 * bio/hs_cell_lifecycle_test.mjs
 * 高中必修1 第6章 细胞的生命历程 —— 断言测试
 */
import {
  OPENING, PROLIFERATION, CELL_CYCLE, MITOSIS, AMITOSIS, CANCER,
  ROOT_TIP_EXPERIMENT,
  BLOOD_OPENING, DIFFERENTIATION, TOTIPOTENCY, STEM_CELL,
  AGING_OPENING, AGING, CELL_DEATH, LIFESPAN_DATA, C_ELEGANS,
  LIFECYCLE, TRAPS,
  phaseOf, divisionTypeOf, totipotencyOf, agingFeatureOf, deathTypeOf, trapOf,
} from './hs_cell_lifecycle.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; fails.push(msg); }
}
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) {
  ok(String(str).includes(sub), `${msg}（应含「${sub}」）`);
}
function hasNot(str, sub, msg) {
  ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`);
}

/* ══════════════ 一、问题探讨：象与鼠 ══════════════ */
has(OPENING.case, '象与鼠', '问题探讨：象与鼠');
eq(OPENING.questions.length, 2, '问题探讨两问');
has(OPENING.questions[0].a, '主要取决于细胞数量的多少', '器官大小取决于细胞数量');
has(OPENING.questions[1].a, '既靠细胞生长增大细胞的体积', '长大既靠体积增大');
has(OPENING.questions[1].a, '靠细胞分裂增加细胞的数量', '长大更靠数量增多');

/* ══════════════ 二、细胞增殖 ══════════════ */
eq(PROLIFERATION.name.cn, '细胞增殖', '细胞增殖');
eq(PROLIFERATION.name.en, 'cell proliferation', 'cell proliferation');
has(PROLIFERATION.def, '通过细胞分裂增加细胞数量', '增殖定义');
eq(PROLIFERATION.who.length, 3, '增殖三种场合');
has(PROLIFERATION.who[0], '单细胞生物', '单细胞生物靠增殖繁衍');
has(PROLIFERATION.who[1], '受精卵', '多细胞生物从受精卵开始');
has(PROLIFERATION.who[2], '衰老、死亡', '补充衰老死亡的细胞');
has(PROLIFERATION.status, '生长、发育、繁殖、遗传的基础', '增殖是四大基础');
has(PROLIFERATION.notSimple.answer, '必须进行一定的物质准备', '分裂前必须物质准备');
has(PROLIFERATION.notSimple.answer, '遗传物质要进行复制', '物质准备的核心是遗传物质复制');
has(PROLIFERATION.notSimple.sequence, '物质准备—分裂—物质准备—再分裂', '增殖的循环序列');
has(PROLIFERATION.notSimple.conclusion, '具有周期性', '增殖具有周期性');

/* 细胞不能无限长大 */
has(PROLIFERATION.cannotGrowBig.modelExperiment.diffusion, '0.5 mm', '扩散深度 0.5 mm');
has(PROLIFERATION.cannotGrowBig.modelExperiment.what, '2 mm', '模型 2mm');
has(PROLIFERATION.cannotGrowBig.modelExperiment.what, '4 mm', '模型 4mm');
has(PROLIFERATION.cannotGrowBig.modelExperiment.what, '8 mm', '模型 8mm');
eq(PROLIFERATION.cannotGrowBig.modelExperiment.questions.length, 3, '模型三问');
has(PROLIFERATION.cannotGrowBig.answer, '相对表面积', '原因：相对表面积');
has(PROLIFERATION.cannotGrowBig.answer, '物质运输的效率就越低', '相对表面积小→运输效率低');
eq(PROLIFERATION.cannotGrowBig.lastQuestionInferred, true, '第三问答案是推理补的');

/* ══════════════ 三、细胞周期 ══════════════ */
eq(CELL_CYCLE.name.cn, '细胞周期', '细胞周期');
eq(CELL_CYCLE.name.en, 'cell cycle', 'cell cycle');
has(CELL_CYCLE.def, '从一次分裂完成时开始', '周期起点：分裂完成');
has(CELL_CYCLE.def, '到下一次分裂完成时为止', '周期终点：下次分裂完成');
has(CELL_CYCLE.startEndKey, '完成—完成', '口诀：完成—完成');
eq(CELL_CYCLE.stages.length, 2, '周期两阶段');
eq(CELL_CYCLE.stages[0], '分裂间期', '阶段1 间期');
eq(CELL_CYCLE.stages[1], '分裂期', '阶段2 分裂期');
eq(CELL_CYCLE.interphase.name.en, 'interphase', 'interphase');
has(CELL_CYCLE.interphase.share, '90%~95%', '间期占 90%~95%');
eq(CELL_CYCLE.interphase.threeTasks.length, 3, '间期三件事');
has(CELL_CYCLE.interphase.threeTasks[0], 'DNA', '间期：DNA 复制');
has(CELL_CYCLE.interphase.threeTasks[1], '蛋白质', '间期：蛋白质合成');
has(CELL_CYCLE.interphase.threeTasks[2], '适度的生长', '间期：适度生长');
eq(CELL_CYCLE.mitoticPhase.name.en, 'mitotic phase', 'mitotic phase');

/* 表 6-1 */
eq(CELL_CYCLE.table.length, 3, '表6-1 三行');
eq(CELL_CYCLE.tableUnit, 'h', '表6-1 单位 h');
has(CELL_CYCLE.table[0].cell, '蚕豆根尖分生区细胞', '第1行 蚕豆根尖');
eq(CELL_CYCLE.table[0].interphase, 15.3, '蚕豆 间期 15.3');
eq(CELL_CYCLE.table[0].mitotic, 2.0, '蚕豆 分裂期 2.0');
eq(CELL_CYCLE.table[0].total, 17.3, '蚕豆 合计 17.3');
has(CELL_CYCLE.table[1].cell, '小鼠十二指肠上皮细胞', '第2行 小鼠十二指肠');
eq(CELL_CYCLE.table[1].interphase, 13.5, '小鼠 间期 13.5');
eq(CELL_CYCLE.table[1].mitotic, 1.8, '小鼠 分裂期 1.8');
eq(CELL_CYCLE.table[1].total, 15.3, '小鼠 合计 15.3');
has(CELL_CYCLE.table[2].cell, '人的宫颈癌细胞', '第3行 宫颈癌');
eq(CELL_CYCLE.table[2].interphase, 20.5, '宫颈癌 间期 20.5');
eq(CELL_CYCLE.table[2].mitotic, 1.5, '宫颈癌 分裂期 1.5');
eq(CELL_CYCLE.table[2].total, null, '宫颈癌 合计 未取到（OCR 截断）');
has(CELL_CYCLE.tableCaveat, '未取到', '表6-1 合计缺失已标 caveat');
/* 前两行自洽验证 */
eq(CELL_CYCLE.table[0].interphase + CELL_CYCLE.table[0].mitotic, CELL_CYCLE.table[0].total, '蚕豆 15.3+2.0=17.3');
eq(CELL_CYCLE.table[1].interphase + CELL_CYCLE.table[1].mitotic, CELL_CYCLE.table[1].total, '小鼠 13.5+1.8=15.3');

/* ══════════════ 四、有丝分裂 ══════════════ */
eq(MITOSIS.name.cn, '有丝分裂', '有丝分裂');
eq(MITOSIS.name.en, 'mitosis', 'mitosis');
has(MITOSIS.status, '主要方式', '有丝分裂是真核主要方式');
eq(MITOSIS.fourPhases.length, 4, '四时期');
eq(MITOSIS.fourPhases[0], '前期', '四期1 前期');
eq(MITOSIS.fourPhases[1], '中期', '四期2 中期');
eq(MITOSIS.fourPhases[2], '后期', '四期3 后期');
eq(MITOSIS.fourPhases[3], '末期', '四期4 末期');
has(MITOSIS.orderBasis, '根据染色体的行为', '分期依据：染色体的行为');
eq(MITOSIS.plant.length, 4, '植物细胞四期明细');

/* 前期 */
has(MITOSIS.plant[0].chromosome, '螺旋缠绕，缩短变粗', '前期：螺旋缠绕缩短变粗');
has(MITOSIS.plant[0].chromosome, '两条并列的姐妹染色单体', '前期：两条姐妹染色单体');
has(MITOSIS.plant[0].chromosome, '共同的着丝粒连接', '前期：共用一个着丝粒');
has(MITOSIS.plant[0].nucleus, '核仁逐渐解体', '前期：核仁解体');
has(MITOSIS.plant[0].nucleus, '核膜逐渐消失', '前期：核膜消失');
has(MITOSIS.plant[0].spindle, '梭形的纺锤体', '前期：梭形纺锤体');

/* 中期 */
has(MITOSIS.plant[1].chromosome, '着丝粒排列在细胞中央的一个平面上', '中期：着丝粒排在中央平面');
has(MITOSIS.plant[1].plane, '类似于地球上赤道的位置', '中期：赤道板比喻');
has(MITOSIS.plant[1].plane, '称为赤道板', '中期：赤道板命名');
has(MITOSIS.plant[1].caveat, '不是细胞结构', '赤道板不是真实结构');

/* 后期 */
has(MITOSIS.plant[2].chromosome, '每个着丝粒分裂成两个', '后期：着丝粒分裂');
has(MITOSIS.plant[2].chromosome, '姐妹染色单体分开', '后期：单体分开');
has(MITOSIS.plant[2].result, '形态和数目完全相同', '后期：两极染色体完全相同');
has(MITOSIS.plant[2].key, '染色体数目暂时加倍', '后期：染色体数目暂时加倍');

/* 末期 */
has(MITOSIS.plant[3].chromosome, '细长而盘曲的染色质丝', '末期：染色体变回染色质');
has(MITOSIS.plant[3].nucleus, '出现了新的核膜和核仁', '末期：新核膜核仁');
has(MITOSIS.plant[3].plantOnly, '细胞板', '末期：出现细胞板');
has(MITOSIS.plant[3].plantOnly, '新的细胞壁', '末期：形成细胞壁');
has(MITOSIS.plant[3].result, '染色体数目与亲代细胞的相等', '末期：子细胞染色体数与亲代相等');

/* 动植差异 */
eq(MITOSIS.animalVsPlant.differences.length, 2, '动植差异只有两条');
has(MITOSIS.animalVsPlant.same, '基本相同', '动植基本相同');
has(MITOSIS.animalVsPlant.differences[0].animal, '中心体', '差异1：动物有中心体');
has(MITOSIS.animalVsPlant.differences[0].animal, '星射线', '差异1：星射线形成纺锤体');
has(MITOSIS.animalVsPlant.differences[0].animal, '在间期倍增', '差异1：中心粒在间期倍增');
has(MITOSIS.animalVsPlant.differences[0].plant, '从细胞的两极直接发出纺锤丝', '差异1：植物从两极发纺锤丝');
has(MITOSIS.animalVsPlant.differences[1].animal, '不形成细胞板', '差异2：动物不形成细胞板');
has(MITOSIS.animalVsPlant.differences[1].animal, '缢裂成两部分', '差异2：动物缢裂');
has(MITOSIS.animalVsPlant.differences[1].plant, '细胞板', '差异2：植物成细胞板');
eq(MITOSIS.animalVsPlant.differences[0].n, 1, '差异1 编号');
eq(MITOSIS.animalVsPlant.differences[1].n, 2, '差异2 编号');

/* 意义 */
has(MITOSIS.meaning, '精确地平均分配到两个子细胞中', '意义：精确平均分配');
has(MITOSIS.meaning, '关键是 DNA 的复制', '意义：关键是 DNA 复制');
has(MITOSIS.meaningChain, '保持了遗传的稳定性', '意义：保持遗传稳定性');
has(MITOSIS.meaningChain, '对于生物的遗传有重要意义', '意义：对遗传有意义');
has(MITOSIS.meaningKey, '不在「变多」，在「分得一样」', '意义：分得一样才是目的');

/* ══════════════ 五、无丝分裂 ══════════════ */
eq(AMITOSIS.name.cn, '无丝分裂', '无丝分裂');
has(AMITOSIS.process, '细胞核先延长', '无丝：核先延长');
has(AMITOSIS.process, '缢裂成为两个细胞核', '无丝：核缢裂成两个');
has(AMITOSIS.why, '没有出现纺锤丝和染色体的变化', '无丝：无纺锤丝无染色体变化');
has(AMITOSIS.example, '蛙的红细胞', '无丝：蛙的红细胞');
eq(AMITOSIS.contrastInferred, true, '无丝也要复制遗传物质是推理补的');

/* ══════════════ 六、癌细胞 ══════════════ */
has(CANCER.normalControl, '50~60 次', '体细胞一生分裂 50~60 次');
has(CANCER.normalControl, '精确调控', '正常分裂受精确调控');
has(CANCER.def, '致癌因子', '癌细胞：致癌因子');
has(CANCER.def, '遗传物质发生变化', '癌细胞：遗传物质变化');
has(CANCER.def, '不受机体控制', '癌细胞：不受控制');
has(CANCER.def, '恶性增殖', '癌细胞：恶性增殖');
eq(CANCER.threeFeatures.length, 3, '癌细胞三特征');

/* ══════════════ 七、根尖实验 ══════════════ */
eq(ROOT_TIP_EXPERIMENT.title, '观察根尖分生区组织细胞的有丝分裂', '实验标题');
has(ROOT_TIP_EXPERIMENT.whyRootTip, '根尖、芽尖等分生区细胞', '为什么看根尖');
has(ROOT_TIP_EXPERIMENT.whyStain, '碱性染料', '染色体易被碱性染料着色');
has(ROOT_TIP_EXPERIMENT.whyStain, '龙胆紫溶液', '甲紫旧称龙胆紫');
eq(ROOT_TIP_EXPERIMENT.materials.tools.length, 7, '七件工具');
has(ROOT_TIP_EXPERIMENT.materials.stains[0], '0.01 g/mL 或 0.02 g/mL 的甲紫溶液', '甲紫浓度两档');
has(ROOT_TIP_EXPERIMENT.materials.stains[0], '质量分数为 2% 的醋酸', '甲紫用 2% 醋酸配');
has(ROOT_TIP_EXPERIMENT.materials.stains[1], '醋酸洋红液', '醋酸洋红液');
has(ROOT_TIP_EXPERIMENT.materials.acid, '15% 的盐酸', '15% 盐酸');
has(ROOT_TIP_EXPERIMENT.materials.alcohol, '95% 的酒精', '95% 酒精');
has(ROOT_TIP_EXPERIMENT.culture.when, '3~4 d', '课前 3~4 d 培养');
has(ROOT_TIP_EXPERIMENT.culture.harvest, '根长约 5 cm', '根长 5 cm 时取材');

/* 四步 */
eq(ROOT_TIP_EXPERIMENT.steps.length, 4, '制片四步');
eq(ROOT_TIP_EXPERIMENT.steps[0].name, '解离', '步骤1 解离');
eq(ROOT_TIP_EXPERIMENT.steps[1].name, '漂洗', '步骤2 漂洗');
eq(ROOT_TIP_EXPERIMENT.steps[2].name, '染色', '步骤3 染色');
eq(ROOT_TIP_EXPERIMENT.steps[3].name, '制片', '步骤4 制片');
eq(ROOT_TIP_EXPERIMENT.stepOrder, '解离 → 漂洗 → 染色 → 制片', '流程顺序');
has(ROOT_TIP_EXPERIMENT.steps[0].when, '上午 10 时至下午 2 时', '取材时间上午10~下午2');
has(ROOT_TIP_EXPERIMENT.steps[0].how, '2~3 mm', '剪取根尖 2~3 mm');
has(ROOT_TIP_EXPERIMENT.steps[0].how, '1:1', '盐酸酒精 1:1');
eq(ROOT_TIP_EXPERIMENT.steps[0].time, '3~5 min', '解离 3~5 min');
has(ROOT_TIP_EXPERIMENT.steps[0].purpose, '细胞相互分离开来', '解离目的');
eq(ROOT_TIP_EXPERIMENT.steps[1].time, '约 10 min', '漂洗约 10 min');
has(ROOT_TIP_EXPERIMENT.steps[1].purpose, '防止解离过度', '漂洗目的');
eq(ROOT_TIP_EXPERIMENT.steps[2].time, '3~5 min', '染色 3~5 min');
has(ROOT_TIP_EXPERIMENT.steps[2].purpose, '使染色体着色', '染色目的');
has(ROOT_TIP_EXPERIMENT.steps[3].how, '镊子尖把根尖弄碎', '制片：弄碎根尖');
has(ROOT_TIP_EXPERIMENT.steps[3].how, '拇指轻轻地按压盖玻片', '制片：轻压盖玻片');
has(ROOT_TIP_EXPERIMENT.steps[3].purpose, '使细胞分散开来', '制片目的');
has(ROOT_TIP_EXPERIMENT.stepOrderKey, '漂洗必须在染色之前', '漂洗在染色前的理由');

/* 关键数字 */
has(ROOT_TIP_EXPERIMENT.keyNumbers.rootTipLength, '2~3 mm', '根尖 2~3 mm');
has(ROOT_TIP_EXPERIMENT.keyNumbers.acidAlcoholRatio, '1:1', '1:1 混合液');
has(ROOT_TIP_EXPERIMENT.keyNumbers.chromosomes, '8 对', '洋葱 8 对染色体');
has(ROOT_TIP_EXPERIMENT.keyNumbers.cycleLength, '12 h', '细胞周期约 12 h');
has(ROOT_TIP_EXPERIMENT.keyNumbers.viewCount, '50 个细胞', '视野约 50 个细胞');

/* 观察 */
has(ROOT_TIP_EXPERIMENT.observation.lowPower, '细胞呈正方形，排列紧密', '分生区细胞形态');
has(ROOT_TIP_EXPERIMENT.observation.highPower, '首先找出分裂中期的细胞', '先找中期细胞');
has(ROOT_TIP_EXPERIMENT.observation.last, '分裂间期的细胞', '最后看间期');
eq(ROOT_TIP_EXPERIMENT.observation.whyMidFirstInferred, true, '先找中期的理由是推理补的');

/* 数据 */
has(ROOT_TIP_EXPERIMENT.dataAnalysis.answer, '分裂间期的细胞最多', '间期细胞最多');
has(ROOT_TIP_EXPERIMENT.dataAnalysis.answer, '90%~95%', '因为占 90%~95%');
has(ROOT_TIP_EXPERIMENT.dataAnalysis.method, '数视野中各时期的细胞数目', '方法：数细胞数');

/* ══════════════ 八、分化 ══════════════ */
has(BLOOD_OPENING.facts.rbcLife, '120 d', '红细胞 120 d');
has(BLOOD_OPENING.facts.wbcLife, '5~7 d', '白细胞 5~7 d');
has(BLOOD_OPENING.facts.noDivision, '失去分裂能力', '血细胞失去分裂能力');
has(BLOOD_OPENING.facts.leukemia, '骨髓移植', '白血病靠骨髓移植');
eq(BLOOD_OPENING.questions.length, 2, '血细胞两问');
has(BLOOD_OPENING.questions[0].a, '造血干细胞', '血细胞不减因造血干细胞');

eq(DIFFERENTIATION.name.cn, '细胞分化', '细胞分化');
eq(DIFFERENTIATION.name.en, 'cell differentiation', 'cell differentiation');
has(DIFFERENTIATION.def, '由一个或一种细胞增殖产生的后代', '分化：同源');
has(DIFFERENTIATION.def, '形态、结构和生理功能上', '分化：三个层面');
has(DIFFERENTIATION.def, '稳定性差异', '分化：稳定性差异');
eq(DIFFERENTIATION.defParts.length, 3, '定义拆三块');
eq(DIFFERENTIATION.features.length, 3, '分化三特点');
eq(DIFFERENTIATION.features[0].name, '持久性', '特点1 持久性');
has(DIFFERENTIATION.features[0].detail, '直到死亡', '持久性：直到死亡');
eq(DIFFERENTIATION.features[1].name, '普遍性', '特点2 普遍性');
has(DIFFERENTIATION.features[1].detail, '生物个体发育的基础', '普遍性：个体发育基础');
eq(DIFFERENTIATION.features[2].name, '稳定性', '特点3 稳定性');
eq(DIFFERENTIATION.meaning.length, 2, '分化两条意义');
has(DIFFERENTIATION.meaning[0].detail, '不可能形成具有特定形态、结构和功能的组织和器官', '意义1：无分化就无组织器官');
has(DIFFERENTIATION.meaning[1].detail, '趋向专门化', '意义2：趋向专门化');
has(DIFFERENTIATION.meaning[1].detail, '提高生物体各种生理功能的效率', '意义2：提高效率');

/* 原因 */
has(DIFFERENTIATION.cause.answer, '基因选择性表达', '分化原因：基因选择性表达');
has(DIFFERENTIATION.cause.example, '血红蛋白', '例：血红蛋白基因开');
has(DIFFERENTIATION.cause.example, '抗体', '例：抗体基因关');
has(DIFFERENTIATION.cause.example, 'B 细胞', '例：B 细胞里相反');
has(DIFFERENTIATION.cause.key, '遗传信息完全相同', '遗传信息完全相同');
eq(DIFFERENTIATION.cause.whySameGenomeInferred, true, '基因组相同的原因是推理补的');

/* 植物三例 */
eq(DIFFERENTIATION.plantExamples.length, 3, '植物三种细胞');
eq(DIFFERENTIATION.plantExamples[0].cell, '叶肉细胞', '叶肉细胞');
has(DIFFERENTIATION.plantExamples[0].feature, '大量的叶绿体', '叶肉有大量叶绿体');
eq(DIFFERENTIATION.plantExamples[1].cell, '表皮细胞', '表皮细胞');
has(DIFFERENTIATION.plantExamples[1].feature, '角质层', '表皮有角质层');
has(DIFFERENTIATION.plantExamples[1].function, '保护功能', '表皮功能：保护');
eq(DIFFERENTIATION.plantExamples[2].cell, '储藏细胞', '储藏细胞');
has(DIFFERENTIATION.plantExamples[2].feature, '没有叶绿体，也没有角质层', '储藏细胞无叶绿体无角质层');
has(DIFFERENTIATION.plantExamplesKey, '同一群彼此相似的早期胚细胞', '三种细胞同源');

eq(DIFFERENTIATION.animalTissues.length, 4, '人体四种组织');
has(DIFFERENTIATION.animalTissues.join(''), '上皮组织', '上皮组织');
has(DIFFERENTIATION.animalTissues.join(''), '肌肉组织', '肌肉组织');
has(DIFFERENTIATION.animalTissues.join(''), '结缔组织', '结缔组织');
has(DIFFERENTIATION.animalTissues.join(''), '神经组织', '神经组织');

/* ══════════════ 九、全能性 ══════════════ */
eq(TOTIPOTENCY.name.cn, '细胞的全能性', '全能性');
eq(TOTIPOTENCY.name.en, 'totipotency', 'totipotency');
has(TOTIPOTENCY.def, '产生完整有机体', '全能性定义：完整有机体');
has(TOTIPOTENCY.def, '分化成其他各种细胞', '全能性定义：其他各种细胞');
has(TOTIPOTENCY.defKey, '潜能和特性', '有全能性≠已表现');

has(TOTIPOTENCY.carrot.who, '斯图尔德', '胡萝卜：斯图尔德');
eq(TOTIPOTENCY.carrot.when, '1958 年', '胡萝卜：1958 年');
has(TOTIPOTENCY.carrot.material, '韧皮部', '胡萝卜：韧皮部细胞');
has(TOTIPOTENCY.carrot.result, '长成了一株新的植株', '胡萝卜：长成新植株');
has(TOTIPOTENCY.carrot.conclusion, '高度分化的植物细胞仍然具有发育成完整植株的能力', '胡萝卜结论');
eq(TOTIPOTENCY.carrot.name2, '植物组织培养', '植物组织培养');

has(TOTIPOTENCY.xenopus.material, '非洲爪蟾', '爪蟾：非洲爪蟾');
has(TOTIPOTENCY.xenopus.how, '肠上皮细胞的核移植到去核的卵细胞中', '爪蟾：肠上皮核移植去核卵');
has(TOTIPOTENCY.xenopus.conclusion, '细胞核具有全能性', '爪蟾结论：细胞核有全能性');
has(TOTIPOTENCY.xenopus.limit, '还没有成功地将单个已分化的动物体细胞培养成新的个体', '爪蟾局限：动物体细胞未成功');
has(TOTIPOTENCY.xenopus.limitKey, '细胞核有全能性」≠「体细胞有全能性', '核≠整体');

eq(TOTIPOTENCY.whoHas.length, 6, '谁有全能性六条');
has(TOTIPOTENCY.whoHas[0].who, '受精卵', '受精卵最高');
eq(TOTIPOTENCY.whoHas[0].level, '最高', '受精卵 level 最高');
has(TOTIPOTENCY.whoHas[1].who, '早期胚胎细胞', '早期胚胎细胞');
has(TOTIPOTENCY.whoHas[2].who, '分生组织细胞', '分生组织细胞');
has(TOTIPOTENCY.whoHas[5].who, '动物体细胞（整体）', '动物体细胞整体');
has(TOTIPOTENCY.whoHas[5].level, '目前未能表达', '动物体细胞整体目前未能表达');

eq(TOTIPOTENCY.clones.length, 2, '克隆两例');
eq(TOTIPOTENCY.clones[0].year, '1996 年', '多莉 1996');
has(TOTIPOTENCY.clones[0].what, '多莉', '多莉羊');
eq(TOTIPOTENCY.clones[1].year, '2017 年', '中中华华 2017');
has(TOTIPOTENCY.clones[1].what, '中中', '中中');
has(TOTIPOTENCY.clones[1].what, '华华', '华华');
has(TOTIPOTENCY.cloneMethod, '将体细胞移植到去核的卵细胞中', '克隆方法');
has(TOTIPOTENCY.application.plant, '拯救濒危物种', '应用：拯救濒危物种');
has(TOTIPOTENCY.application.plant, '培养微型观赏植株', '应用：微型观赏植株');

/* ══════════════ 十、干细胞 ══════════════ */
eq(STEM_CELL.name.cn, '干细胞', '干细胞');
eq(STEM_CELL.name.en, 'stem cell', 'stem cell');
has(STEM_CELL.def, '分裂和分化能力', '干细胞：分裂+分化');
has(STEM_CELL.example, '造血干细胞', '例：造血干细胞');
has(STEM_CELL.cordBlood, '脐带血', '脐带血含干细胞');
has(STEM_CELL.cordBlood, '血液系统疾病', '脐带血治血液系统疾病');

has(STEM_CELL.marrowBank.disease, '骨髓造血干细胞恶性增殖', '白血病：骨髓干细胞恶性增殖');
has(STEM_CELL.marrowBank.milestone, '1956 年', '骨髓移植 1956 年');
has(STEM_CELL.marrowBank.milestone, '唐纳尔·托马斯', '唐纳尔·托马斯');
has(STEM_CELL.marrowBank.hla, 'HLA', 'HLA 配型');
has(STEM_CELL.marrowBank.hla, '人类白细胞抗原', 'HLA 全称');
has(STEM_CELL.marrowBank.hla, '排斥反应', '配型不同会排斥');
has(STEM_CELL.marrowBank.china, '2001 年', '中华骨髓库 2001 年');
has(STEM_CELL.marrowBank.scale, '2018 年 3 月', '截至 2018 年 3 月');
has(STEM_CELL.marrowBank.scale, '242 万人份', '入库超 242 万人份');
has(STEM_CELL.marrowBank.scale, '6 000 例', '捐献突破 6000 例');
has(STEM_CELL.marrowBank.safety, '一两周内', '捐献后一两周恢复');
has(STEM_CELL.marrowBank.safety, '不会影响自身健康', '捐献不影响健康');

/* ══════════════ 十一、衰老 ══════════════ */
has(AGING_OPENING.fact, '毛囊细胞合成黑色素的功能下降', '白头发的直接原因');
eq(AGING_OPENING.questions.length, 3, '衰老问题探讨三问');
has(AGING_OPENING.questions[0].a, '酪氨酸酶活性降低', '白发：酪氨酸酶活性降低');
has(AGING_OPENING.questions[1].a, '都有', '老年人有幼嫩细胞、年轻人有衰老细胞');
has(AGING_OPENING.key, '个体老 ≠ 所有细胞都老', '个体老≠细胞都老');

has(AGING.def, '生理状态和化学反应发生复杂变化', '衰老定义');
eq(AGING.featureCount, 5, '衰老五特征');
eq(AGING.features.length, 5, '五特征数组');
has(AGING.features[0].detail, '水分减少', '特征1 水分减少');
has(AGING.features[0].detail, '体积变小', '特征1 体积变小');
has(AGING.features[1].detail, '多种酶的活性降低', '特征2 酶活性降低');
has(AGING.features[1].detail, '呼吸速率减慢', '特征2 呼吸速率减慢');
has(AGING.features[2].detail, '色素逐渐积累', '特征3 色素积累');
has(AGING.features[3].detail, '细胞核的体积增大', '特征4 核体积增大');
has(AGING.features[3].detail, '核膜内折', '特征4 核膜内折');
has(AGING.features[3].detail, '染色质收缩', '特征4 染色质收缩');
has(AGING.features[4].detail, '细胞膜通透性改变', '特征5 膜通透性改变');
has(AGING.features[4].detail, '物质运输功能降低', '特征5 运输功能降低');

eq(AGING.notFeature.length, 3, '三条「不是衰老特征」');
has(AGING.notFeature[0].item, '细胞不能继续分化', '细胞不能分化不是衰老特征');
has(AGING.notFeature[1].item, '新陈代谢速率加快', '代谢加快不是衰老特征');
has(AGING.notFeature[2].item, '细胞体积变大', '细胞体积变大不是衰老特征');

eq(AGING.individualSigns.length, 2, '两个个体表现');
has(AGING.individualSigns[0].why, '酪氨酸酶活性降低', '白发机理');
has(AGING.individualSigns[1].why, '色素积累', '老年斑机理');

/* 两大假说 */
has(AGING.causes.status, '自由基学说和端粒学说', '两大假说');
has(AGING.causes.freeRadical.def, '异常活泼的带电分子或基团', '自由基定义');
has(AGING.causes.freeRadical.property, '未配对电子', '自由基有未配对电子');
has(AGING.causes.freeRadical.source, '水在电离辐射下便会产生自由基', '电离辐射产生自由基');
has(AGING.causes.freeRadical.worst, '产物同样是自由基', '最严重：产物仍是自由基');
has(AGING.causes.freeRadical.worst, '雪崩式的反应', '雪崩式反应');
has(AGING.causes.freeRadical.others[0], '攻击 DNA', '自由基攻击 DNA');
has(AGING.causes.freeRadical.others[0], '基因突变', '攻击 DNA 致基因突变');
has(AGING.causes.freeRadical.others[1], '攻击蛋白质', '自由基攻击蛋白质');

has(AGING.causes.telomere.def, 'DNA—蛋白质复合体', '端粒是 DNA-蛋白质复合体');
has(AGING.causes.telomere.shortening, '缩短一截', '端粒每次分裂缩短一截');
has(AGING.causes.telomere.progressive, '逐渐向内延伸', '截短部分向内延伸');
has(AGING.causes.telomere.damage, '端粒内侧正常基因的 DNA 序列就会受到损伤', '端粒短→内侧基因受损');
eq(AGING.causes.twoTheoryRelationInferred, true, '两学说关系是推理补的');

/* 个体衰老 */
has(AGING.relationToIndividual.singleCell, '细胞的衰老或死亡就是个体的衰老或死亡', '单细胞：等同');
has(AGING.relationToIndividual.multiCell, '并不是一回事', '多细胞：不是一回事');
has(AGING.relationToIndividual.overall, '个体衰老的过程也是组成个体的细胞普遍衰老的过程', '总体趋势一致');
has(AGING.relationToIndividual.oneLine, '单细胞：两者等同', '一句话：单细胞等同');

/* 年龄实验 */
has(AGING.ageExperiment.exp1.what, '胎儿、中年人和老年人的肺成纤维细胞', '实验1 三代人肺成纤维细胞');
has(AGING.ageExperiment.exp1.conclusion, '随着分裂次数的增多而衰老', '实验1 结论');
has(AGING.ageExperiment.exp2.what, '年轻人的体细胞去核后与老年人的细胞核融合', '实验2 年轻质+老年核');
has(AGING.ageExperiment.exp2.result, '前者不分裂', '实验2 前者不分裂');
has(AGING.ageExperiment.exp2.result, '后者分裂旺盛', '实验2 后者分裂旺盛');
has(AGING.ageExperiment.exp2.conclusion, '细胞核对细胞分裂的影响更大', '实验2 结论：核影响大');
has(AGING.ageExperiment.common, '最多分裂 50 次左右', '体外培养最多 50 次');
has(AGING.ageExperiment.clinical, '成骨细胞', '老年骨折愈合慢→成骨细胞衰老');

has(AGING.meaning.normal, '有利于机体更好地实现自我更新', '衰老的积极意义');
eq(AGING.meaning.examples.length, 2, '衰老意义两例');
has(AGING.meaning.examples[0], '生发层细胞', '例1 生发层细胞');
has(AGING.meaning.examples[1], '红细胞', '例2 红细胞更新');
has(AGING.meaning.bad, '免疫力下降', '衰老致免疫力下降');

has(AGING.agingSociety.data, '2015 年', '老龄化数据 2015 年');
has(AGING.agingSociety.data, '10.47%', '65 岁以上占 10.47%');

/* ══════════════ 十二、细胞死亡 ══════════════ */
eq(CELL_DEATH.kinds.length, 2, '死亡两种方式');
has(CELL_DEATH.status, '凋亡是细胞死亡的一种主要方式', '凋亡是主要方式');

eq(CELL_DEATH.apoptosis.name.cn, '细胞凋亡', '细胞凋亡');
eq(CELL_DEATH.apoptosis.name.en, 'apoptosis', 'apoptosis');
has(CELL_DEATH.apoptosis.etymology, '花瓣或树叶的脱落、凋零', 'apoptosis 词源');
has(CELL_DEATH.apoptosis.def, '由基因所决定的细胞自动结束生命的过程', '凋亡定义');
has(CELL_DEATH.apoptosis.also, '程序性死亡', '凋亡是程序性死亡');
has(CELL_DEATH.apoptosis.also, 'programmed cell death', 'programmed cell death');
eq(CELL_DEATH.apoptosis.examples.length, 3, '凋亡三个发育实例');
has(CELL_DEATH.apoptosis.examples[0].what, '经历有尾的阶段', '人胚胎有尾阶段');
has(CELL_DEATH.apoptosis.examples[1].case, '蝌蚪尾的消失', '蝌蚪尾消失');
has(CELL_DEATH.apoptosis.examples[2].what, '指间的细胞自动死亡', '胎儿手指间细胞死亡');
has(CELL_DEATH.apoptosis.scale.adult, '每小时约有 10 亿个细胞凋亡', '每小时 10 亿个');
has(CELL_DEATH.apoptosis.scale.nerve, '约有 50% 的细胞凋亡', '神经系统约 50% 凋亡');
has(CELL_DEATH.apoptosis.where, '被病原体感染的细胞的清除', '清除感染细胞也靠凋亡');
has(CELL_DEATH.apoptosis.meaning, '完成正常发育', '凋亡意义：正常发育');
eq(CELL_DEATH.apoptosis.meaningThree.length, 3, '凋亡意义三条');
has(CELL_DEATH.apoptosis.meaningThree[1], '维持内部环境的稳定', '意义2 稳态');
has(CELL_DEATH.apoptosis.meaningThree[2], '抵御外界各种因素的干扰', '意义3 抵御干扰');

eq(CELL_DEATH.necrosis.name.cn, '细胞坏死', '细胞坏死');
eq(CELL_DEATH.necrosis.name.en, 'necrosis', 'necrosis');
has(CELL_DEATH.necrosis.def, '极端的物理、化学因素或严重的病理性刺激', '坏死定义');
has(CELL_DEATH.necrosis.def, '正常代谢活动受损或中断', '坏死机理');
eq(CELL_DEATH.necrosis.threeCauses.length, 3, '坏死三原因');

eq(CELL_DEATH.compare.rows.length, 5, '凋亡vs坏死五行');
has(CELL_DEATH.compare.rows[0].apoptosis, '由基因决定的', '对比1 凋亡：基因决定');
has(CELL_DEATH.compare.rows[0].necrosis, '不利因素', '对比1 坏死：不利因素');
has(CELL_DEATH.compare.rows[1].apoptosis, '自然的生理过程', '对比2 凋亡：生理过程');
has(CELL_DEATH.compare.rows[1].necrosis, '病理性的损伤', '对比2 坏死：病理损伤');
has(CELL_DEATH.compare.oneLine, '按计划自己退场', '一句话：凋亡是退场');
has(CELL_DEATH.compare.judge, '有没有基因/程序参与', '判断依据1：有无程序');
has(CELL_DEATH.compare.judge, '对个体是有利还是有害', '判断依据2：利或害');

eq(CELL_DEATH.autophagy.name.cn, '细胞自噬', '细胞自噬');
eq(CELL_DEATH.autophagy.name.en, 'autophagy', 'autophagy');
has(CELL_DEATH.autophagy.plain, '细胞吃掉自身的结构和物质', '自噬通俗说');
has(CELL_DEATH.autophagy.def, '通过溶酶体降解后再利用', '自噬定义');
eq(CELL_DEATH.autophagy.organelle, '溶酶体', '自噬靠溶酶体');
eq(CELL_DEATH.autophagy.functions.length, 2, '自噬两功能');
has(CELL_DEATH.autophagy.functions[0].when, '营养缺乏', '功能1 营养缺乏时');
has(CELL_DEATH.autophagy.functions[1].when, '微生物入侵', '功能2 微生物入侵时');
has(CELL_DEATH.autophagy.danger, '可能诱导细胞凋亡', '激烈自噬可诱导凋亡');
has(CELL_DEATH.autophagy.disease, '细胞自噬发生障碍', '自噬障碍致病');
eq(CELL_DEATH.autophagy.relationToDeathInferred, true, '自噬不是死亡方式的判断是推理补的');

/* ══════════════ 十三、寿命数据 ══════════════ */
has(LIFESPAN_DATA.title, '人体不同细胞的寿命和分裂能力不同', '寿命数据标题');
eq(LIFESPAN_DATA.rows.length, 3, '寿命表三行');
has(LIFESPAN_DATA.rows[0].cell, '小肠上皮细胞', '小肠上皮细胞');
eq(LIFESPAN_DATA.rows[0].lifespan, '1~2 d', '小肠上皮 1~2 d');
eq(LIFESPAN_DATA.rows[1].lifespan, null, '平滑肌寿命未取到');
eq(LIFESPAN_DATA.rows[2].lifespan, '5~7 d', '5~7 d');
has(LIFESPAN_DATA.rowsNote, 'OCR', '寿命表 OCR 缺失已标');
eq(LIFESPAN_DATA.questions.length, 3, '寿命三问');
has(LIFESPAN_DATA.key, '寿命和分裂能力不是同一个维度', '寿命≠分裂能力');

/* ══════════════ 十四、线虫 ══════════════ */
has(C_ELEGANS.whyThis, '959 个体细胞', '线虫 959 个细胞');
has(C_ELEGANS.whyThis, '整个身体呈透明状', '线虫透明');
has(C_ELEGANS.keyNumbers.cells, '959', '关键数字 959');
has(C_ELEGANS.keyNumbers.apoptosis, '131', '关键数字 131 个凋亡');
eq(C_ELEGANS.who.length, 3, '线虫三位科学家');
has(C_ELEGANS.who[0].name, '布雷内', '布雷内');
has(C_ELEGANS.who[0].when, '20 世纪 60 年代初期', '布雷内 60 年代初');
has(C_ELEGANS.who[1].name, '霍维茨', '霍维茨');
has(C_ELEGANS.who[1].what, '控制细胞凋亡的关键基因', '霍维茨：发现关键基因');
has(C_ELEGANS.who[2].name, '苏尔斯顿', '苏尔斯顿');
has(C_ELEGANS.who[2].what, '细胞分裂和分化的具体过程', '苏尔斯顿：描述分裂分化过程');
has(C_ELEGANS.honor, '2002 年诺贝尔生理学或医学奖', '2002 诺奖');
has(C_ELEGANS.why, '哺乳动物又太复杂', '选线虫的理由');

/* ══════════════ 十五、本章骨架 ══════════════ */
eq(LIFECYCLE.fourStages.length, 4, '四段');
eq(LIFECYCLE.fourStages[0].stage, '增殖', '第1段 增殖');
eq(LIFECYCLE.fourStages[0].role, '数量', '增殖管数量');
eq(LIFECYCLE.fourStages[1].stage, '分化', '第2段 分化');
eq(LIFECYCLE.fourStages[1].role, '种类', '分化管种类');
eq(LIFECYCLE.fourStages[2].stage, '衰老', '第3段 衰老');
eq(LIFECYCLE.fourStages[2].role, '功能衰退', '衰老管功能衰退');
eq(LIFECYCLE.fourStages[3].stage, '死亡', '第4段 死亡');
eq(LIFECYCLE.fourStages[3].role, '退场', '死亡管退场');
has(LIFECYCLE.core, '同一份基因组', '核心：同一份基因组');
has(LIFECYCLE.core, '开关不同', '核心：开关不同');
has(LIFECYCLE.coreMeaning, '有多少', '核心问1 有多少');
has(LIFECYCLE.coreMeaning, '是什么', '核心问2 是什么');
has(LIFECYCLE.coreMeaning, '还能干多久', '核心问3 还能干多久');
has(LIFECYCLE.coreMeaning, '该不该留', '核心问4 该不该留');

has(LIFECYCLE.mechanisms.genomeConstancy.chain, '有丝分裂（基因组相同）', '机制链1 有丝分裂');
has(LIFECYCLE.mechanisms.genomeConstancy.chain, '基因选择性表达（表型不同）', '机制链2 选择性表达');
has(LIFECYCLE.mechanisms.genomeConstancy.chain, '全能性（潜能还在）', '机制链3 全能性');
has(LIFECYCLE.mechanisms.program.consequence, '周期失控→癌', '程序失控→癌');
eq(LIFECYCLE.mechanisms.program.consequenceInferred, true, '程序失控致病的推论是推理补的');
eq(LIFECYCLE.mechanisms.structureFunction.instances.length, 3, '结构决定功能三例');
has(LIFECYCLE.mechanisms.structureFunction.instances[0], '正方形', '例1 分生区细胞正方形');
has(LIFECYCLE.mechanisms.structureFunction.instances[2], '1~2 d', '例3 小肠上皮 1~2 d');

has(LIFECYCLE.methods.model, '3 个不同大小的立方体模型', '方法1 模型');
has(LIFECYCLE.methods.modelKey, '能算', '模型要能算');
has(LIFECYCLE.methods.sampling, '比例即时间比例', '方法2 空间推时间');
has(LIFECYCLE.methods.controlVariable, '去核+融合', '方法3 去核融合隔离变量');
has(LIFECYCLE.methods.material, '959 个细胞', '方法4 选材');

eq(LIFECYCLE.summaryPoints.length, 9, '本章小结九条');
has(LIFECYCLE.summaryPoints[0], '细胞通过分裂进行增殖', '小结1');
has(LIFECYCLE.summaryPoints[1], '分裂间期和分裂期', '小结2');
has(LIFECYCLE.summaryPoints[2], '平均分配到两个子细胞中', '小结3');
has(LIFECYCLE.summaryPoints[2], '遗传上的稳定性', '小结3 遗传稳定性');
has(LIFECYCLE.summaryPoints[3], '细胞分化', '小结4 分化');
has(LIFECYCLE.summaryPoints[4], '高度分化的植物细胞仍然具有全能性', '小结5 植物细胞全能性');
has(LIFECYCLE.summaryPoints[4], '动物细胞的细胞核具有全能性', '小结5 动物核全能性');
has(LIFECYCLE.summaryPoints[5], '细胞衰老的过程', '小结6 衰老');
has(LIFECYCLE.summaryPoints[6], '个体衰老与细胞衰老有密切关系', '小结7 个体与细胞衰老');
has(LIFECYCLE.summaryPoints[7], '与细胞坏死不同', '小结8 凋亡≠坏死');
has(LIFECYCLE.summaryPoints[8], '同时存在于多细胞生物体中', '小结9 产生与凋亡并存');

eq(LIFECYCLE.goals.length, 5, '发展目标五条');
has(LIFECYCLE.goals[0], '高倍显微镜', '目标1 高倍镜');
has(LIFECYCLE.goals[1], '增进人类健康', '目标2 增进健康');
has(LIFECYCLE.goals[2], '审美的视角', '目标3 审美视角');
has(LIFECYCLE.goals[3], '合作与奉献', '目标4 合作奉献');
has(LIFECYCLE.goals[4], '老龄化社会', '目标5 老龄化');

has(LIFECYCLE.links.ch2, '蛋白质', '接口：第2章蛋白质');
has(LIFECYCLE.links.ch3, '细胞核是代谢和遗传的控制中心', '接口：第3章细胞核');
has(LIFECYCLE.links.ch4, '通透性', '接口：第4章膜通透性');
has(LIFECYCLE.links.ch5, '呼吸速率减慢', '接口：第5章呼吸速率');

/* ══════════════ 十六、易错题 ══════════════ */
ok(TRAPS.length >= 70, `易错题不少于 70 道（实际 ${TRAPS.length}）`);
for (const t of TRAPS) {
  ok(typeof t.q === 'string' && t.q.length > 0, `题目非空：${t.q.slice(0, 12)}`);
  ok(typeof t.answer === 'boolean', `答案布尔：${t.q.slice(0, 12)}`);
  ok(typeof t.why === 'string' && t.why.length > 10, `理由充分：${t.q.slice(0, 12)}`);
}
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 20 && fCount > 20, `对错分布合理（对 ${tCount}，错 ${fCount}）`);

/* 逐题抽查 */
eq(trapOf('细胞体积越大，其相对表面积越大，物质运输效率越高。').answer, false, '相对表面积越大：错');
eq(trapOf('细胞周期是从一次分裂开始时开始，到下一次分裂开始时为止。').answer, false, '周期起点写错：错');
eq(trapOf('分裂间期细胞处于静止状态，不进行任何活动。').answer, false, '间期静止：错');
eq(trapOf('所有的细胞都有细胞周期。').answer, false, '所有细胞都有周期：错');
eq(trapOf('在显微镜下观察洋葱根尖细胞时，发现处于分裂期的细胞数量较多。').answer, false, '分裂期细胞多：错');
eq(trapOf('在细胞周期的分裂间期中，细胞要进行染色体复制，复制后染色体为 32 条。').answer, false, '复制后染色体32条：错');
eq(trapOf('洋葱根尖细胞中有 16 条染色体。').answer, true, '洋葱16条：对');
eq(trapOf('有丝分裂中期，着丝粒分裂，姐妹染色单体分开。').answer, false, '中期着丝粒分裂：错');
eq(trapOf('有丝分裂后期，染色体数目暂时加倍。').answer, true, '后期染色体加倍：对');
eq(trapOf('有丝分裂后期，DNA 数目加倍。').answer, false, '后期DNA加倍：错');
eq(trapOf('赤道板是细胞中的一个真实结构。').answer, false, '赤道板是结构：错');
eq(trapOf('动物细胞有丝分裂末期也是形成细胞板。').answer, false, '动物也成细胞板：错');
eq(trapOf('动物细胞的中心粒在分裂期倍增。').answer, false, '中心粒分裂期倍增：错');
eq(trapOf('有丝分裂是细胞增殖的唯一方式。').answer, false, '有丝是唯一方式：错');
eq(trapOf('蛙的红细胞通过有丝分裂增殖。').answer, false, '蛙红细胞有丝分裂：错');
eq(trapOf('观察根尖分生区细胞有丝分裂的制片流程是解离→染色→漂洗→制片。').answer, false, '流程顺序错：错');
eq(trapOf('观察根尖分生区细胞有丝分裂时，应剪取根尖 2~3 cm。').answer, false, '根尖2~3cm：错');
eq(trapOf('观察时应首先找出分裂前期的细胞。').answer, false, '先找前期：错');
eq(trapOf('细胞分化过程中，细胞内的遗传物质发生了改变。').answer, false, '分化改遗传物质：错');
eq(trapOf('细胞分化只发生在胚胎发育时期。').answer, false, '分化只在胚胎期：错');
eq(trapOf('同一植物体的叶肉细胞、表皮细胞和储藏细胞中的基因种类不同。').answer, false, '三种细胞基因种类不同：错');
eq(trapOf('细胞的全能性是指已经分化的细胞都能发育成完整的个体。').answer, false, '全能性=都能发育成个体：错');
eq(trapOf('已分化的动物体细胞具有全能性。').answer, false, '动物体细胞有全能性：错');
eq(trapOf('受精卵没有分化，所以没有全能性。').answer, false, '受精卵没全能性：错');
eq(trapOf('细胞的分化程度越高，表现出来的全能性越高。').answer, false, '分化越高全能性越高：错');
eq(trapOf('骨髓干细胞植入胰腺组织后分化为「胰岛样」细胞，说明其基因组成发生了改变。').answer, false, '胰岛样细胞基因组成改变：错');
eq(trapOf('捐献骨髓造血干细胞会严重影响捐献者自身健康。').answer, false, '捐献影响健康：错');
eq(trapOf('细胞衰老时，细胞核的体积会变小。').answer, false, '衰老核体积变小：错');
eq(trapOf('细胞不能继续分化是细胞衰老的特征之一。').answer, false, '不能分化是衰老特征：错');
eq(trapOf('衰老细胞的新陈代谢速率加快。').answer, false, '衰老代谢加快：错');
eq(trapOf('老年人头发变白，是因为毛囊细胞中的酪氨酸酶活性升高。').answer, false, '酪氨酸酶升高：错');
eq(trapOf('衰老的生物体中，细胞都处于衰老状态。').answer, false, '衰老个体细胞都老：错');
eq(trapOf('对多细胞生物来说，细胞的衰老和死亡与个体的衰老和死亡是一回事。').answer, false, '多细胞两者一回事：错');
eq(trapOf('自由基攻击生物膜的磷脂分子后，产物不再是自由基，反应就此终止。').answer, false, '自由基反应终止：错');
eq(trapOf('自由基只会攻击生物膜，不会攻击 DNA 和蛋白质。').answer, false, '自由基只攻击膜：错');
eq(trapOf('将年轻人的体细胞去核后与老年人的细胞核融合，融合细胞分裂旺盛。').answer, false, '年轻质+老年核分裂旺盛：错');
eq(trapOf('细胞死亡就是细胞凋亡。').answer, false, '死亡=凋亡：错');
eq(trapOf('细胞凋亡对生物体是有害的。').answer, false, '凋亡有害：错');
eq(trapOf('人在胚胎时期经历有尾阶段后尾部消失，是细胞坏死的结果。').answer, false, '尾消失是坏死：错');
eq(trapOf('细胞坏死是由基因决定的程序性死亡。').answer, false, '坏死是程序性死亡：错');
eq(trapOf('被病原体感染的细胞的清除是通过细胞坏死完成的。').answer, false, '清除感染细胞靠坏死：错');
eq(trapOf('细胞自噬只发生在营养缺乏的条件下。').answer, false, '自噬只在营养缺乏时：错');
eq(trapOf('细胞自噬一定会导致细胞凋亡。').answer, false, '自噬必致凋亡：错');
eq(trapOf('研究细胞凋亡选用线虫，是因为它结构简单、是原核生物。').answer, false, '线虫是原核生物：错');
eq(trapOf('哺乳动物成熟红细胞衰老后，控制其凋亡的基因开始表达。').answer, false, '成熟红细胞凋亡基因表达：错');
eq(trapOf('哺乳动物成熟红细胞在细胞呼吸过程中不产生二氧化碳。').answer, true, '成熟红细胞不产CO2：对');
eq(trapOf('细胞凋亡是一种程序性死亡。').answer, true, '凋亡是程序性死亡：对');
eq(trapOf('端粒受损可能会导致细胞衰老。').answer, true, '端粒受损致衰老：对');
eq(trapOf('秀丽隐杆线虫成虫总共只有 959 个体细胞。').answer, true, '线虫959：对');
eq(trapOf('布雷内、霍维茨和苏尔斯顿 3 人分享了 2002 年诺贝尔生理学或医学奖。').answer, true, '2002诺奖：对');
eq(trapOf('细胞自噬就是细胞吃掉自身的结构和物质，通过溶酶体降解后再利用。').answer, true, '自噬定义：对');

/* ══════════════ 十七、查询函数 ══════════════ */

/* phaseOf —— 四期 + 间期 */
eq(phaseOf('染色质丝螺旋缠绕，缩短变粗，成为染色体'), '前期', '螺旋缠绕→前期');
eq(phaseOf('核仁逐渐解体，核膜逐渐消失'), '前期', '核仁解体→前期');
eq(phaseOf('从细胞的两极发出纺锤丝，形成一个梭形的纺锤体'), '前期', '纺锤体形成→前期');
eq(phaseOf('使每条染色体的着丝粒排列在细胞中央的一个平面上'), '中期', '着丝粒排列→中期');
eq(phaseOf('这个平面与纺锤体的中轴相垂直，称为赤道板'), '中期', '赤道板→中期');
eq(phaseOf('每个着丝粒分裂成两个，姐妹染色单体分开'), '后期', '着丝粒分裂→后期');
eq(phaseOf('由纺锤丝牵引着分别向细胞的两极移动'), '后期', '移向两极→后期');
eq(phaseOf('在赤道板的位置出现一个细胞板，细胞板逐渐扩展'), '末期', '细胞板→末期');
eq(phaseOf('出现了新的核膜和核仁，形成两个新的细胞核'), '末期', '新核膜→末期');
eq(phaseOf('每条染色体逐渐变成细长而盘曲的染色质丝'), '末期', '染色质丝→末期');
eq(phaseOf('完成 DNA 分子的复制和有关蛋白质的合成'), '分裂间期', 'DNA复制→间期');
eq(phaseOf('无关描述'), null, '无关→null');

/* divisionTypeOf —— 先判无丝 */
eq(divisionTypeOf('细胞核先延长，核的中部向内凹陷，缢裂成为两个细胞核'), '无丝分裂', '核缢裂→无丝');
eq(divisionTypeOf('分裂过程中没有出现纺锤丝和染色体的变化'), '无丝分裂', '无纺锤丝→无丝');
eq(divisionTypeOf('蛙的红细胞的无丝分裂'), '无丝分裂', '蛙红细胞→无丝');
eq(divisionTypeOf('动物细胞由中心体发出星射线形成纺锤体'), '有丝分裂', '星射线→有丝');
eq(divisionTypeOf('每个着丝粒分裂成两个，姐妹染色单体分开'), '有丝分裂', '着丝粒分裂→有丝');
eq(divisionTypeOf('在赤道板的位置出现一个细胞板'), '有丝分裂', '细胞板→有丝');

/* totipotencyOf */
eq(totipotencyOf('受精卵').level, '最高', '受精卵 最高');
eq(totipotencyOf('动物和人体的早期胚胎细胞').level, '高', '早期胚胎细胞 高');
eq(totipotencyOf('植物体的分生组织细胞').level, '高', '分生组织细胞 高');
eq(totipotencyOf('胡萝卜韧皮部细胞').level, '有（可表达）', '韧皮部细胞 有可表达');
has(totipotencyOf('胡萝卜韧皮部细胞').note, '组织培养', '韧皮部细胞靠组织培养');
eq(totipotencyOf('已分化的动物体细胞的细胞核').level, '有', '动物体细胞核 有');
has(totipotencyOf('已分化的动物体细胞的细胞核').note, '核移植', '动物核靠核移植');
eq(totipotencyOf('已分化的动物体细胞').level, '目前未能表达', '动物体细胞 目前未能表达');
has(totipotencyOf('已分化的动物体细胞').note, '还没有成功', '动物体细胞未成功');
eq(totipotencyOf('未知细胞'), null, '未知→null');

/* agingFeatureOf —— 先判细胞核 */
eq(agingFeatureOf('细胞核的体积增大，核膜内折，染色质收缩'), '细胞核变化', '核体积增大→细胞核变化');
eq(agingFeatureOf('细胞内的水分减少，细胞萎缩，体积变小'), '水分减少', '水分减少→水分减少');
eq(agingFeatureOf('细胞内多种酶的活性降低，呼吸速率减慢'), '酶活性降低、代谢减慢', '酶活性降低→代谢减慢');
eq(agingFeatureOf('细胞内的色素逐渐积累，妨碍细胞内物质的交流'), '色素积累', '色素积累→色素积累');
eq(agingFeatureOf('细胞膜通透性改变，使物质运输功能降低'), '膜通透性改变', '膜通透性→膜通透性改变');
eq(agingFeatureOf('无关描述'), null, '无关→null');

/* deathTypeOf —— 先判自噬 */
eq(deathTypeOf('细胞会将受损或功能退化的细胞结构等，通过溶酶体降解后再利用'), '细胞自噬', '溶酶体降解→自噬');
eq(deathTypeOf('有些激烈的细胞自噬，可能诱导细胞凋亡'), '细胞自噬', '自噬诱导凋亡→先判自噬');
eq(deathTypeOf('由基因所决定的细胞自动结束生命的过程'), '细胞凋亡', '基因决定→凋亡');
eq(deathTypeOf('受到严格的由遗传机制决定的程序性调控'), '细胞凋亡', '程序性死亡→凋亡');
eq(deathTypeOf('在种种不利因素影响下，由细胞正常代谢活动受损或中断引起的细胞损伤和死亡'), '细胞坏死', '不利因素→坏死');
eq(deathTypeOf('极端的物理、化学因素或严重的病理性刺激'), '细胞坏死', '病理刺激→坏死');
eq(deathTypeOf('无关描述'), null, '无关→null');

/* ══════════════ 汇总 ══════════════ */
console.log(`\n${'='.repeat(50)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败\n`);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
