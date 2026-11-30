/* ============================================================================
 * 高中生物学 必修2 第5章 基因突变及其他变异 —— 数据与函数测试
 * ========================================================================== */

import {
  CHAPTER_OPENING, SECTION1_OPENING, VARIATION_TYPES, SICKLE_CELL, MUTATION_DEF,
  CANCER, INDUCED_MUTAGENS, MUTATION_FEATURES, MUTATION_EFFECTS, RECOMBINATION,
  CAUSALITY_DISCUSSION, EXERCISE_1, GENOME_EDITING, PRECISION_MEDICINE,
  SECTION2_OPENING, CHROMOSOME_VARIATION, CHROMOSOME_NUMBER, POLYPLOID,
  HAPLOID_BREEDING, LOW_TEMP_EXPERIMENT, CHROMOSOME_STRUCTURE, EXERCISE_2,
  SECTION3_OPENING, HUMAN_DISEASE, SURVEY, PREVENTION, GENE_THERAPY,
  EXERCISE_3, GENETIC_COUNSELOR, MUTATION_SKELETON, REVIEW_5, TRAPS,
  mutationTypeOf, sickleCellOf, isHeritable, chromosomeSetsOf, ploidyOf,
  ploidyWithOriginOf, recombinationTypeOf, diseaseClassOf, incidenceOf,
  xLinkedOffspringOf, haploidBreedingOf, trapOf,
} from './hs_mutation.mjs';

import { translateOf, CODON_TABLE, AA_NAME } from './hs_gene_expression.mjs';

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

/* ========================================================================== */
console.log('=== 1. 章首页 ===');
/* ========================================================================== */
eq(CHAPTER_OPENING.title, '第5章 基因突变及其他变异', '章标题');
has(CHAPTER_OPENING.scene, '白虎', '章首语提到白虎');
has(CHAPTER_OPENING.answer, 'SLC45A2', '答案提到 SLC45A2');
has(CHAPTER_OPENING.answer, '抑制了背景毛色黑色素的合成', 'SLC45A2 抑制背景黑色素');
has(CHAPTER_OPENING.answer, '不影响条纹部分黑色素的另一条合成通路', '不影响条纹通路');
has(CHAPTER_OPENING.scene, '白底黑纹', '场景描述白虎白底黑纹');
eq(CHAPTER_OPENING.focus.length, 4, '本节聚焦 4 问');
has(CHAPTER_OPENING.motto, '遗传造就生命延续的根基', '章首题记');
ok(CHAPTER_OPENING.keyInferred === true, '章首 key 标 inferred');

/* ========================================================================== */
console.log('=== 2. 第1节 问题探讨 ===');
/* ========================================================================== */
eq(SECTION1_OPENING.title, '第1节 基因突变和基因重组', '第1节标题');
has(SECTION1_OPENING.scene, '1987 年', '1987 年航天育种');
has(SECTION1_OPENING.scene, '返回式卫星', '返回式卫星');
has(SECTION1_OPENING.scene, '太空中的特殊环境诱导基因发生突变', '太空特殊环境诱导突变');
has(SECTION1_OPENING.result, '水稻、小麦、棉花、番茄、南瓜和青椒', '航天育种成果作物名单');
eq(SECTION1_OPENING.questions.length, 2, '问题探讨 2 问');
has(SECTION1_OPENING.questions[0], '生物学原理', '第1问问原理');
eq(SECTION1_OPENING.focus.length, 3, '第1节聚焦 3 问');

/* ========================================================================== */
console.log('=== 3. 变异的两种类型 ===');
/* ========================================================================== */
eq(VARIATION_TYPES.heritable.sources, ['基因突变', '基因重组', '染色体变异'], '可遗传变异三来源');
has(VARIATION_TYPES.heritable.def, '由亲代生殖细胞内遗传物质的改变引起的', '可遗传变异定义');
has(VARIATION_TYPES.nonHeritable.def, '仅仅是由环境的影响造成的', '不遗传变异定义');
has(VARIATION_TYPES.nonHeritable.def, '而不是由亲代遗传物质的改变引起的', '不遗传变异否定句');
eq(VARIATION_TYPES.nonHeritable.example.includes('水毛茛'), true, '不遗传举例含水毛茛');
eq(VARIATION_TYPES.nonHeritable.example.includes('残翅果蝇'), true, '不遗传举例含残翅果蝇');

/* ========================================================================== */
console.log('=== 4. 镰状细胞贫血（图 5-2）===');
/* ========================================================================== */
has(SICKLE_CELL.name, '镰状细胞贫血', '病名');
has(SICKLE_CELL.symptom, '中央微凹的圆饼状', '正常红细胞形态');
has(SICKLE_CELL.symptom, '弯曲的镰刀状', '异常红细胞形态');
has(SICKLE_CELL.symptom, '容易破裂', '红细胞易破裂');
has(SICKLE_CELL.symptom, '溶血性贫血', '溶血性贫血');
has(SICKLE_CELL.finding, '发生了氨基酸的替换', '氨基酸替换');
eq(SICKLE_CELL.figure52.normal.mRNA, 'GAG', '正常 mRNA 为 GAG');
eq(SICKLE_CELL.figure52.mutant.mRNA, 'GUG', '异常 mRNA 为 GUG');
eq(SICKLE_CELL.figure52.normal.aminoAcid, '谷氨酸', '正常氨基酸谷氨酸');
eq(SICKLE_CELL.figure52.mutant.aminoAcid, '缬氨酸', '异常氨基酸缬氨酸');
eq(SICKLE_CELL.figure52.normal.aaCode, 'E', '谷氨酸单字母 E');
eq(SICKLE_CELL.figure52.mutant.aaCode, 'V', '缬氨酸单字母 V');
has(SICKLE_CELL.figure52.position, '第 6 位', 'β 链第 6 位');
has(SICKLE_CELL.figure52.dnaNote, 'CTC', 'DNA 模板链 CTC');
has(SICKLE_CELL.figure52.dnaNote, 'CAC', 'DNA 模板链 CAC');
ok(SICKLE_CELL.figure52.dnaNoteInferred === true, 'DNA 链别标 inferred');
has(SICKLE_CELL.heritable, '常染色体隐性', '常染色体隐性遗传');
ok(SICKLE_CELL.keyInferred === true, '镰状细胞 key 标 inferred');

/* ========================================================================== */
console.log('=== 5. 基因突变定义 ===');
/* ========================================================================== */
has(MUTATION_DEF.def, 'DNA 分子中发生碱基的替换、增添或缺失', '突变定义前半');
has(MUTATION_DEF.def, '而引起的基因碱基序列的改变', '突变定义后半');
has(MUTATION_DEF.def, 'gene mutation', '英文名');
eq(MUTATION_DEF.threeTypes.map(t => t.name), ['替换', '增添', '缺失'], '三种类型顺序');
has(MUTATION_DEF.threeTypes[0].effect, '可能改变 1 个氨基酸', '替换效应');
has(MUTATION_DEF.threeTypes[1].effect, '移码', '增添导致移码');
has(MUTATION_DEF.threeTypes[2].effect, '移码', '缺失导致移码');
has(MUTATION_DEF.frameShift, '碱基的增添或缺失', '移码说明');
has(MUTATION_DEF.heritability.gamete, '将遵循遗传规律传递给后代', '配子突变可遗传');
has(MUTATION_DEF.heritability.somatic, '一般不能遗传', '体细胞突变一般不可遗传');
has(MUTATION_DEF.heritability.exception, '可以通过无性生殖遗传', '植物体细胞突变例外');
has(MUTATION_DEF.heritability.exception, '有些植物', '例外限定植物');

/* ========================================================================== */
console.log('=== 6. 细胞癌变 ===');
/* ========================================================================== */
has(CANCER.intro, '癌症是威胁人类健康最严重的疾病之一', '癌症引入');
eq(CANCER.colonModel.steps.length, 6, '结肠癌六步');
eq(CANCER.colonModel.steps[0], '正常结肠上皮细胞', '第1步正常上皮');
eq(CANCER.colonModel.steps[1], '抑癌基因Ⅰ突变', '第2步抑癌Ⅰ');
eq(CANCER.colonModel.steps[2], '原癌基因突变', '第3步原癌');
eq(CANCER.colonModel.steps[3], '抑癌基因Ⅱ突变', '第4步抑癌Ⅱ');
eq(CANCER.colonModel.steps[4], '抑癌基因Ⅲ突变', '第5步抑癌Ⅲ');
eq(CANCER.colonModel.steps[5], '癌细胞转移', '第6步转移');
eq(CANCER.colonModel.questions.length, 3, '结肠癌思考讨论 3 问');
has(CANCER.twoGenes.protoOncogene.normal, '细胞正常的生长和增殖所必需的', '原癌基因功能');
has(CANCER.twoGenes.protoOncogene.mutated, '活性过强', '原癌基因突变方向');
has(CANCER.twoGenes.tumorSuppressor.normal, '抑制细胞的生长和增殖', '抑癌基因功能');
has(CANCER.twoGenes.tumorSuppressor.normal, '促进细胞凋亡', '抑癌基因促凋亡');
has(CANCER.twoGenes.tumorSuppressor.mutated, '活性减弱或失去活性', '抑癌基因突变方向');
eq(CANCER.features.length, 4, '癌细胞四特征');
has(CANCER.features[0], '无限增殖', '特征1无限增殖');
has(CANCER.features[1], '形态结构发生显著变化', '特征2形态结构');
has(CANCER.features[2], '糖蛋白', '特征3糖蛋白减少');
has(CANCER.features[3], '黏着性显著降低', '特征4黏着性降低');
has(CANCER.features[3], '分散和转移', '特征4易转移');

/* ========================================================================== */
console.log('=== 7. 三类致癌因子 ===');
/* ========================================================================== */
has(INDUCED_MUTAGENS.history, '1927 年', '缪勒 1927');
has(INDUCED_MUTAGENS.history, 'H. J. Muller', '缪勒英文名');
has(INDUCED_MUTAGENS.history, '1890—1967', '缪勒生卒');
has(INDUCED_MUTAGENS.history, 'X 射线照射果蝇', 'X 射线照果蝇');
eq(INDUCED_MUTAGENS.threeKinds.length, 3, '三类致癌因子');
eq(INDUCED_MUTAGENS.threeKinds[0].name, '物理因素', '第1类物理');
has(INDUCED_MUTAGENS.threeKinds[0].examples, '紫外线', '物理含紫外线');
has(INDUCED_MUTAGENS.threeKinds[0].mechanism, '损伤细胞内的 DNA', '物理机制');
eq(INDUCED_MUTAGENS.threeKinds[1].name, '化学因素', '第2类化学');
has(INDUCED_MUTAGENS.threeKinds[1].examples, '亚硝酸盐', '化学含亚硝酸盐');
has(INDUCED_MUTAGENS.threeKinds[1].examples, '碱基类似物', '化学含碱基类似物');
has(INDUCED_MUTAGENS.threeKinds[1].mechanism, '改变核酸的碱基', '化学机制');
eq(INDUCED_MUTAGENS.threeKinds[2].name, '生物因素', '第3类生物');
has(INDUCED_MUTAGENS.threeKinds[2].examples, '某些病毒', '生物含病毒');
has(INDUCED_MUTAGENS.threeKinds[2].mechanism, '影响宿主细胞的 DNA', '生物机制');
has(INDUCED_MUTAGENS.spontaneous, 'DNA 复制偶尔发生错误', '自发突变原因');
has(INDUCED_MUTAGENS.mutationBreeding.def, '提高突变率', '诱变育种提高突变率');
has(INDUCED_MUTAGENS.mutationBreeding.example, '含油量高的大豆', '诱变育种大豆例');

/* ========================================================================== */
console.log('=== 8. 基因突变四特点 ===');
/* ========================================================================== */
eq(MUTATION_FEATURES.universality.name, '普遍性', '特点1普遍性');
eq(MUTATION_FEATURES.randomness.name, '随机性', '特点2随机性');
eq(MUTATION_FEATURES.undirectedness.name, '不定向性', '特点3不定向性');
eq(MUTATION_FEATURES.lowFrequency.name, '低频性', '特点4低频性');
eq(MUTATION_FEATURES.randomness.threeLevels.length, 3, '随机性三层次');
has(MUTATION_FEATURES.randomness.threeLevels[0], '任何时期', '层次1任何时期');
has(MUTATION_FEATURES.randomness.threeLevels[1], '不同的 DNA 分子', '层次2不同DNA分子');
has(MUTATION_FEATURES.randomness.threeLevels[2], '同一个 DNA 分子的不同部位', '层次3同一DNA不同部位');
has(MUTATION_FEATURES.undirectedness.text, '产生一个以上的等位基因', '不定向性→多个等位基因');
has(MUTATION_FEATURES.lowFrequency.text, '10^5~10^8', '低频性数量级');
eq(MUTATION_FEATURES.lowFrequency.range.high, 1e-5, '高频端 1e-5');
eq(MUTATION_FEATURES.lowFrequency.range.low, 1e-8, '低频端 1e-8');

/* ========================================================================== */
console.log('=== 9. 基因突变的意义 ===');
/* ========================================================================== */
eq(MUTATION_EFFECTS.harmful.name, '有害', '意义1有害');
has(MUTATION_EFFECTS.harmful.text, '破坏生物体与现有环境的协调关系', '有害判据');
eq(MUTATION_EFFECTS.beneficial.name, '有利', '意义2有利');
eq(MUTATION_EFFECTS.beneficial.examples.length, 3, '有利三例');
has(MUTATION_EFFECTS.beneficial.examples.join(''), '抗病性', '有利例1抗病');
has(MUTATION_EFFECTS.beneficial.examples.join(''), '耐旱性', '有利例2耐旱');
has(MUTATION_EFFECTS.beneficial.examples.join(''), '抗药性', '有利例3抗药');
eq(MUTATION_EFFECTS.neutral.name, '中性', '意义3中性');
has(MUTATION_EFFECTS.neutral.text, '不会导致新的性状出现', '中性判据');
eq(MUTATION_EFFECTS.core, '基因突变是产生新基因的途径', '核心句产生新基因');
has(MUTATION_EFFECTS.conclusion, '生物变异的根本来源', '结论根本来源');
has(MUTATION_EFFECTS.conclusion, '为生物的进化提供了丰富的原材料', '结论进化原材料');

/* ========================================================================== */
console.log('=== 10. 基因重组 ===');
/* ========================================================================== */
has(RECOMBINATION.def, '在生物体进行有性生殖的过程中', '重组定义前提');
has(RECOMBINATION.def, '控制不同性状的基因的重新组合', '重组定义核心');
has(RECOMBINATION.def, 'gene recombination', '重组英文名');
eq(RECOMBINATION.twoTypes.length, 2, '重组两类型');
eq(RECOMBINATION.twoTypes[0].name, '自由组合型', '类型1自由组合');
has(RECOMBINATION.twoTypes[0].when, '减数第一次分裂后期', '自由组合时期');
has(RECOMBINATION.twoTypes[0].how, '非同源染色体的自由组合', '自由组合机制');
eq(RECOMBINATION.twoTypes[1].name, '交叉互换型', '类型2交叉互换');
has(RECOMBINATION.twoTypes[1].when, '四分体时期', '交叉互换时期');
has(RECOMBINATION.twoTypes[1].how, '非姐妹染色单体之间的互换', '交叉互换机制');
has(RECOMBINATION.twoTypes[1].how, '同源染色体上的等位基因', '交叉互换位置');
has(RECOMBINATION.twoTypes[0].figure, '图 5-4', '图5-4');
has(RECOMBINATION.twoTypes[0].figure, '猫', '猫毛色');
has(RECOMBINATION.significance, '配子种类多样化', '重组意义配子多样');
has(RECOMBINATION.significance, '无法预测', '重组意义不可预测环境');
has(RECOMBINATION.position, '也是生物变异的来源之一', '重组地位');
has(RECOMBINATION.goldfish.ancestor, '野生鲫鱼', '金鱼祖先');
has(RECOMBINATION.goldfish.process, '人工杂交', '人工杂交');
eq(RECOMBINATION.goldfish.examples.length, 2, '金鱼两例');
has(RECOMBINATION.goldfish.examples[0], '五花鱼', '五花鱼');
has(RECOMBINATION.goldfish.examples[1], '朝天泡眼', '朝天泡眼');

/* ========================================================================== */
console.log('=== 11. 因果关系讨论 ===');
/* ========================================================================== */
eq(CAUSALITY_DISCUSSION.data.patients.total, 1303, '患者总数 1303');
eq(CAUSALITY_DISCUSSION.data.patients.smokers, 823, '患者中吸烟 823');
eq(CAUSALITY_DISCUSSION.data.patients.rate, '63.16%', '患者吸烟率 63.16%');
eq(CAUSALITY_DISCUSSION.data.controls.total, 1303, '对照总数 1303');
eq(CAUSALITY_DISCUSSION.data.controls.smokers, 509, '对照中吸烟 509');
eq(CAUSALITY_DISCUSSION.data.controls.rate, '39.06%', '对照吸烟率 39.06%');
eq(CAUSALITY_DISCUSSION.twoViews.length, 2, '两种观点');
eq(CAUSALITY_DISCUSSION.twoViews[0].who, '甲', '观点甲');
has(CAUSALITY_DISCUSSION.twoViews[0].view, '因果关系', '甲主张因果');
eq(CAUSALITY_DISCUSSION.twoViews[1].who, '乙', '观点乙');
has(CAUSALITY_DISCUSSION.twoViews[1].view, '只能说明二者之间具有较高的相关性', '乙主张相关');
has(CAUSALITY_DISCUSSION.乙的类比, '打火机', '打火机类比');
eq(CAUSALITY_DISCUSSION.questions.length, 2, '讨论 2 问');

/* 数据自洽：823/1303 与 509/1303 */
ok(Math.abs(823 / 1303 * 100 - 63.16) < 0.02, '823/1303 ≈ 63.16%');
ok(Math.abs(509 / 1303 * 100 - 39.06) < 0.02, '509/1303 ≈ 39.06%');

/* ========================================================================== */
console.log('=== 12. 第1节练习与应用 ===');
/* ========================================================================== */
has(EXERCISE_1.concept.background, '粳稻', '粳稻');
has(EXERCISE_1.concept.background, '籼稻', '籼稻');
has(EXERCISE_1.concept.background, 'bZIP73', 'bZIP73 基因');
has(EXERCISE_1.concept.background, '1 个脱氧核苷酸不同', '1 个脱氧核苷酸差异');
has(EXERCISE_1.concept.background, '1 个氨基酸的差异', '1 个氨基酸差异');
eq(EXERCISE_1.concept.items.length, 3, '概念检测 3 判断');
eq(EXERCISE_1.concept.items[0].answer, true, '判断(1)正确');
has(EXERCISE_1.concept.items[0].why, '碱基的替换', '判断(1)依据');
eq(EXERCISE_1.concept.items[1].answer, false, '判断(2)错误');
has(EXERCISE_1.concept.items[1].why, '基因重组只是把已有基因重新组合', '判断(2)依据');
eq(EXERCISE_1.concept.items[2].answer, false, '判断(3)错误');
has(EXERCISE_1.concept.items[2].why, '密码子简并', '判断(3)依据简并');
has(EXERCISE_1.extension.background, '非洲的疟疾高发地区', '疟疾高发区');
has(EXERCISE_1.extension.background, '杂合子', '杂合子');
has(EXERCISE_1.extension.background, '对疟疾具有较强的抵抗力', '杂合子抗疟');
eq(EXERCISE_1.extension.items.length, 3, '拓展应用 3 小问');
ok(EXERCISE_1.extension.items.every(i => i.inferred === true), '拓展三小问全标 inferred');

/* ========================================================================== */
console.log('=== 13. 基因组编辑 ===');
/* ========================================================================== */
has(GENOME_EDITING.name, '基因组编辑', '名称');
has(GENOME_EDITING.name, 'genome editing', '英文名');
has(GENOME_EDITING.milestone, '2013 年', '2013 年');
has(GENOME_EDITING.milestone, '张锋', '张锋');
has(GENOME_EDITING.milestone, 'CRISPR/Cas9', 'CRISPR/Cas9');
has(GENOME_EDITING.milestone, '哺乳动物细胞', '哺乳动物细胞');
eq(GENOME_EDITING.components.length, 2, '两组件');
has(GENOME_EDITING.components[0], '短链 RNA', '组件1短链RNA');
has(GENOME_EDITING.components[1], 'Cas9', '组件2 Cas9');
eq(GENOME_EDITING.mechanism.length, 4, '机制四步');
has(GENOME_EDITING.mechanism[0], '碱基互补配对', '机制1碱基互补配对');
has(GENOME_EDITING.mechanism[1], 'DNA 双链断裂', '机制2双链断裂');
has(GENOME_EDITING.mechanism[3], '模板 DNA', '机制4模板DNA');
has(GENOME_EDITING.knockout, '失去功能', '敲除说明');
eq(GENOME_EDITING.chinaFirst.length, 2, '中国两项第一');
has(GENOME_EDITING.chinaFirst[0], '2014 年', '2014 猴');
has(GENOME_EDITING.chinaFirst[0], '猴', '猴');
has(GENOME_EDITING.chinaFirst[1], '2016 年', '2016 癌症');
eq(GENOME_EDITING.risks.length, 2, '两大风险');
has(GENOME_EDITING.risks[0], '识别准确性', '风险1准确性');
has(GENOME_EDITING.risks[1], '伦理道德', '风险2伦理');

/* ========================================================================== */
console.log('=== 14. 精准医疗 ===');
/* ========================================================================== */
has(PRECISION_MEDICINE.def, '以患者基因组信息作为代表的组学信息为基础', '精准医疗定义前半');
has(PRECISION_MEDICINE.def, '量身设计出最佳的治疗方案', '量身设计方案');
has(PRECISION_MEDICINE.def, '治疗效果最大化', '效果最大化');
has(PRECISION_MEDICINE.def, '副作用最小化', '副作用最小化');
has(PRECISION_MEDICINE.cancerProblem.chemoRadio, '杀敌一千，自损八百', '化疗放疗比喻');
has(PRECISION_MEDICINE.cancerProblem.sameDiseaseDiffCause, '不同的基因突变造成的', '同病异因');
has(PRECISION_MEDICINE.twoParts.diagnosis, '基因测序平台', '精准诊断用测序');
has(PRECISION_MEDICINE.twoParts.treatment, '精确地寻找治疗靶点', '精准治疗找靶点');
eq(PRECISION_MEDICINE.difficulties.length, 2, '两大难题');
has(PRECISION_MEDICINE.difficulties[0], '大数据分析', '难题1大数据');
has(PRECISION_MEDICINE.difficulties[1], '隐私', '难题2隐私');

/* ========================================================================== */
console.log('=== 15. 第2节 染色体变异 ===');
/* ========================================================================== */
eq(SECTION2_OPENING.title, '第2节 染色体变异', '第2节标题');
has(SECTION2_OPENING.scene, '马铃薯和香蕉', '马铃薯和香蕉');
eq(SECTION2_OPENING.table.fields.length, 3, '表头三字段');
has(SECTION2_OPENING.table.fields[0], '体细胞染色体数', '字段1体细胞染色体数');
has(SECTION2_OPENING.table.fields[1], '体细胞非同源染色体', '字段2非同源染色体套数');
has(SECTION2_OPENING.table.fields[2], '配子染色体数', '字段3配子染色体数');
ok(SECTION2_OPENING.table.caveat.includes('缺失'), '表数值缺失标 caveat');
eq(SECTION2_OPENING.questions.length, 3, '问题探讨 3 问');
eq(SECTION2_OPENING.focus.length, 3, '本节聚焦 3 问');

has(CHROMOSOME_VARIATION.def, '体细胞或生殖细胞内', '染色体变异定义含两类细胞');
has(CHROMOSOME_VARIATION.def, 'chromosomal variation', '英文名');
eq(CHROMOSOME_VARIATION.twoKinds.length, 2, '两大类');
eq(CHROMOSOME_VARIATION.twoKinds[0].name, '染色体数目的变异', '第1类数目');
eq(CHROMOSOME_VARIATION.twoKinds[0].sub.length, 2, '数目变异两小类');
has(CHROMOSOME_VARIATION.twoKinds[0].sub[0], '个别染色体的增加或减少', '小类1个别增减');
has(CHROMOSOME_VARIATION.twoKinds[0].sub[1], '成倍地增加', '小类2成倍增减');
eq(CHROMOSOME_VARIATION.twoKinds[1].name, '染色体结构的变异', '第2类结构');
eq(CHROMOSOME_VARIATION.twoKinds[1].sub, ['缺失', '重复', '倒位', '易位'], '结构四类型');

/* ========================================================================== */
console.log('=== 16. 染色体组与倍性 ===');
/* ========================================================================== */
has(CHROMOSOME_NUMBER.chromosomeSet.def, '每套非同源染色体称为一个染色体组', '染色体组定义');
has(CHROMOSOME_NUMBER.chromosomeSet.example, '野生马铃薯', '野生马铃薯例');
has(CHROMOSOME_NUMBER.chromosomeSet.example, '12 条', '每组 12 条');
has(CHROMOSOME_NUMBER.chromosomeSet.example, '两个染色体组', '两个组');
eq(CHROMOSOME_NUMBER.diploid.name, '二倍体（diploid）', '二倍体名');
has(CHROMOSOME_NUMBER.diploid.def, '体细胞中含有两个染色体组', '二倍体定义');
has(CHROMOSOME_NUMBER.diploid.distribution, '几乎全部动物', '动物几乎全二倍体');
has(CHROMOSOME_NUMBER.diploid.distribution, '过半数的高等植物', '过半高等植物二倍体');
eq(CHROMOSOME_NUMBER.triploid.name, '三倍体', '三倍体名');
has(CHROMOSOME_NUMBER.triploid.consequence, '联会紊乱', '三倍体联会紊乱');
has(CHROMOSOME_NUMBER.triploid.consequence, '不能形成可育的配子', '三倍体不育');
has(CHROMOSOME_NUMBER.triploid.example, '香蕉', '香蕉例');
has(CHROMOSOME_NUMBER.triploid.example, '三倍体无子西瓜', '无子西瓜例');
eq(CHROMOSOME_NUMBER.tetraploid.name, '四倍体', '四倍体名');
has(CHROMOSOME_NUMBER.tetraploid.anotherWay, '染色体只复制未分离', '四倍体第二途径');
has(CHROMOSOME_NUMBER.tetraploid.gamete, '含有两个染色体组', '四倍体配子含2组');
has(CHROMOSOME_NUMBER.polyploid.def, '三个或三个以上染色体组', '多倍体定义');
has(CHROMOSOME_NUMBER.polyploid.distribution, '33%', '被子植物 33%');
has(CHROMOSOME_NUMBER.polyploid.distribution, '小麦', '小麦');
has(CHROMOSOME_NUMBER.polyploid.distributionAnimal, '植物中很常见', '植物常见');
has(CHROMOSOME_NUMBER.polyploid.distributionAnimal, '动物中极少见', '动物极少见');
has(CHROMOSOME_NUMBER.haploid.def, '与本物种配子染色体数目相同', '单倍体定义核心');
has(CHROMOSOME_NUMBER.haploid.example, '32 条', '蜂王工蜂 32');
has(CHROMOSOME_NUMBER.haploid.example, '16 条', '雄蜂 16');
has(CHROMOSOME_NUMBER.haploid.example, '图 5-6', '图5-6');
eq(CHROMOSOME_NUMBER.haploid.features.length, 2, '单倍体两特点');
has(CHROMOSOME_NUMBER.haploid.features[0], '弱小', '特点1弱小');
has(CHROMOSOME_NUMBER.haploid.features[1], '高度不育', '特点2高度不育');
has(CHROMOSOME_NUMBER.trap.statement, '不一定是 1', '陷阱：单倍体组数不一定是1');
has(CHROMOSOME_NUMBER.trap.detail, '四倍体的配子含 2 个组', '陷阱说明四倍体配子2组');

/* ========================================================================== */
console.log('=== 17. 多倍体与单倍体育种 ===');
/* ========================================================================== */
has(POLYPLOID.advantages, '茎秆粗壮', '多倍体茎秆粗壮');
has(POLYPLOID.advantages, '叶片、果实和种子都比较大', '器官大');
has(POLYPLOID.advantages, '糖类和蛋白质等营养物质的含量都有所增加', '营养增加');
eq(POLYPLOID.examples.length, 2, '多倍体两例');
has(POLYPLOID.examples[0], '四倍体葡萄', '四倍体葡萄');
has(POLYPLOID.examples[1], '维生素 C', '四倍体番茄维C');
eq(POLYPLOID.induction.methods, ['低温处理', '用秋水仙素处理'], '两种诱导方法');
has(POLYPLOID.induction.best, '最常用且最有效', '最常用最有效');
eq(POLYPLOID.colchicine.formula, 'C22H25O6N', '秋水仙素化学式');
has(POLYPLOID.colchicine.source, '百合科植物秋水仙', '秋水仙来源');
has(POLYPLOID.colchicine.appearance, '白色或淡黄色', '外观');
has(POLYPLOID.colchicine.appearance, '有剧毒', '有剧毒');
has(POLYPLOID.colchicine.mechanism, '抑制纺锤体的形成', '抑制纺锤体');
has(POLYPLOID.colchicine.mechanism, '不能移向细胞的两极', '不能移向两极');
has(POLYPLOID.colchicine.after, '继续进行有丝分裂', '加倍后继续有丝分裂');
has(POLYPLOID.achievements, '含糖量高的甜菜', '甜菜');
has(POLYPLOID.achievements, '三倍体无子西瓜', '无子西瓜');

has(HAPLOID_BREEDING.significance, '明显缩短育种年限', '缩短育种年限');
has(HAPLOID_BREEDING.method, '花药（或花粉）离体培养', '花药离体培养');
has(HAPLOID_BREEDING.method, '人工诱导使这些植株的染色体数目加倍', '人工诱导加倍');
has(HAPLOID_BREEDING.result, '每对染色体上成对的基因都是纯合的', '全纯合');
has(HAPLOID_BREEDING.result, '自交的后代不会发生性状分离', '自交不分离');
eq(HAPLOID_BREEDING.compareWithMutationBreeding.mutationBreeding.principle, '基因突变', '诱变育种原理');
has(HAPLOID_BREEDING.compareWithMutationBreeding.polyploidBreeding.principle, '染色体数目变异', '多倍体育种原理');
has(HAPLOID_BREEDING.compareWithMutationBreeding.haploidBreeding.principle, '染色体数目变异', '单倍体育种原理');
has(HAPLOID_BREEDING.compareWithMutationBreeding.note, '杂交育种=基因重组', '杂交育种原理');

/* ========================================================================== */
console.log('=== 18. 低温诱导实验 ===');
/* ========================================================================== */
eq(LOW_TEMP_EXPERIMENT.title, '低温诱导植物细胞染色体数目的变化', '实验标题');
eq(LOW_TEMP_EXPERIMENT.purposes.length, 2, '实验目的 2 条');
has(LOW_TEMP_EXPERIMENT.materials, '蒜或洋葱', '材料蒜或洋葱');
has(LOW_TEMP_EXPERIMENT.materials, '16', '2n=16');
has(LOW_TEMP_EXPERIMENT.materials, '卡诺氏液', '卡诺氏液');
has(LOW_TEMP_EXPERIMENT.materials, '0.01 g/mL', '甲紫浓度');
has(LOW_TEMP_EXPERIMENT.materials, '甲紫', '甲紫');
has(LOW_TEMP_EXPERIMENT.materials, '龙胆紫', '旧称龙胆紫');
has(LOW_TEMP_EXPERIMENT.materials, '15% 的盐酸', '15% 盐酸');
has(LOW_TEMP_EXPERIMENT.materials, '95% 的酒精', '95% 酒精');
eq(LOW_TEMP_EXPERIMENT.steps.length, 4, '实验步骤 4 步');
has(LOW_TEMP_EXPERIMENT.steps[0].what, '4℃', '第一步 4℃');
has(LOW_TEMP_EXPERIMENT.steps[0].what, '约 25℃', '第一步 25℃');
has(LOW_TEMP_EXPERIMENT.steps[0].what, '约 1 cm', '第一步不定根 1cm');
has(LOW_TEMP_EXPERIMENT.steps[0].what, '48~72 h', '第一步 48~72h');
has(LOW_TEMP_EXPERIMENT.steps[1].what, '0.5~1 cm', '第二步根尖长度');
has(LOW_TEMP_EXPERIMENT.steps[1].what, '0.5~1 h', '第二步固定时间');
has(LOW_TEMP_EXPERIMENT.steps[1].what, '冲洗 2 次', '第二步冲洗2次');
has(LOW_TEMP_EXPERIMENT.steps[2].what, '解离、漂洗、染色和制片', '第三步四步骤');
has(LOW_TEMP_EXPERIMENT.steps[3].what, '低倍镜', '第四步低倍镜');
has(LOW_TEMP_EXPERIMENT.steps[3].what, '高倍镜', '第四步高倍镜');
has(LOW_TEMP_EXPERIMENT.discussion.a, '抑制纺锤体的形成', '讨论答案抑制纺锤体');

/* ========================================================================== */
console.log('=== 19. 染色体结构变异 ===');
/* ========================================================================== */
has(CHROMOSOME_STRUCTURE.example, '猫叫综合征', '猫叫综合征');
has(CHROMOSOME_STRUCTURE.example, '5 号染色体部分缺失', '5 号染色体部分缺失');
has(CHROMOSOME_STRUCTURE.example, '哭声轻', '哭声轻');
has(CHROMOSOME_STRUCTURE.example, '音调高', '音调高');
has(CHROMOSOME_STRUCTURE.example, '智力障碍', '智力障碍');
eq(CHROMOSOME_STRUCTURE.fourTypes.length, 4, '四类型');
eq(CHROMOSOME_STRUCTURE.fourTypes.map(t => t.name), ['缺失', '重复', '倒位', '易位'], '四类型顺序');
has(CHROMOSOME_STRUCTURE.fourTypes[0].what, '某一片段缺失', '缺失定义');
has(CHROMOSOME_STRUCTURE.fourTypes[1].what, '增加某一片段', '重复定义');
has(CHROMOSOME_STRUCTURE.fourTypes[2].what, '位置颠倒', '倒位定义');
has(CHROMOSOME_STRUCTURE.fourTypes[3].what, '移接到另一条非同源染色体上', '易位定义');
eq(CHROMOSOME_STRUCTURE.fourTypes.map(t => t.drosophila),
  ['果蝇缺刻翅的形成', '果蝇棒状眼的形成', '果蝇卷翅的形成', '果蝇花斑眼的形成'], '果蝇四例');
has(CHROMOSOME_STRUCTURE.effect, '基因数目或排列顺序发生改变', '结构变异后果');
has(CHROMOSOME_STRUCTURE.consequence, '大多数', '大多数不利');
has(CHROMOSOME_STRUCTURE.consequence, '导致生物体死亡', '有的致死');
has(CHROMOSOME_STRUCTURE.disease, '9 号染色体和 22 号染色体', '9和22号');
has(CHROMOSOME_STRUCTURE.disease, '易位', '属于易位');

/* ========================================================================== */
console.log('=== 20. 第2节练习与应用 ===');
/* ========================================================================== */
eq(EXERCISE_2.concept.length, 4, '概念检测 4 大题');
eq(EXERCISE_2.concept[0].sub.length, 3, '第1题 3 判断');
eq(EXERCISE_2.concept[0].sub[0].answer, false, '判断(1)错误');
has(EXERCISE_2.concept[0].sub[0].why, '体细胞或生殖细胞', '判断(1)依据');
eq(EXERCISE_2.concept[0].sub[1].answer, false, '判断(2)错误');
has(EXERCISE_2.concept[0].sub[1].why, '四倍体的配子含两个染色体组', '判断(2)依据');
eq(EXERCISE_2.concept[0].sub[2].answer, false, '判断(3)错误');
has(EXERCISE_2.concept[0].sub[2].why, '四倍体', '判断(3)依据');
eq(EXERCISE_2.concept[1].answer, '抑制细胞有丝分裂时纺锤体的形成', '秋水仙素原理答案');
eq(EXERCISE_2.concept[1].options.length, 4, '秋水仙素题 4 选项');
eq(EXERCISE_2.concept[1].options.filter(o => o.correct).length, 1, '秋水仙素题唯一正确');
eq(EXERCISE_2.concept[2].answer, '染色体结构变异', '白血病答案');
eq(EXERCISE_2.concept[2].options.length, 4, '白血病题 4 选项');
has(EXERCISE_2.concept[2].why, '易位', '白血病依据易位');
eq(EXERCISE_2.concept[3].fields.length, 5, '填表 5 字段');
ok(typeof EXERCISE_2.concept[3].caveat === 'string' && EXERCISE_2.concept[3].caveat.length > 20, '填表标 caveat');
eq(EXERCISE_2.extension.length, 2, '拓展应用 2 大题');
has(EXERCISE_2.extension[0].q, '单倍体', '拓展1单倍体');
eq(EXERCISE_2.extension[1].sub.length, 4, '无子西瓜 4 小问');
has(EXERCISE_2.extension[1].caveat, '秋水仙素', '无子西瓜 caveat 提及图注');

/* ========================================================================== */
console.log('=== 21. 第3节 人类遗传病 ===');
/* ========================================================================== */
eq(SECTION3_OPENING.title, '第3节 人类遗传病', '第3节标题');
has(SECTION3_OPENING.scene, 'ob', 'ob 基因');
has(SECTION3_OPENING.scene, '瘦素', '瘦素');
has(SECTION3_OPENING.scene, '食量减少、体重下降', '注射瘦素效果');
eq(SECTION3_OPENING.questions.length, 2, '问题探讨 2 问');
eq(SECTION3_OPENING.focus.length, 3, '本节聚焦 3 问');
has(SECTION3_OPENING.intro, '传染性疾病大多已经逐渐得到控制', '传染病已控制');
has(SECTION3_OPENING.intro, '发病率和死亡率却有逐年增高的趋势', '遗传病发病率增高');

has(HUMAN_DISEASE.def, '由遗传物质改变而引起的人类疾病', '遗传病定义');
has(HUMAN_DISEASE.def, '单基因遗传病、多基因遗传病和染色体异常遗传病', '三大类');
eq(HUMAN_DISEASE.threeTypes.length, 3, '三类');
has(HUMAN_DISEASE.threeTypes[0].def, '一对等位基因', '单基因一对');
has(HUMAN_DISEASE.threeTypes[0].count, '8 000 多种', '单基因 8000 多种');
eq(HUMAN_DISEASE.threeTypes[0].dominant.examples, ['多指', '并指', '软骨发育不全（图 5-8）'], '显性三例');
eq(HUMAN_DISEASE.threeTypes[0].recessive.examples, ['镰状细胞贫血', '白化病', '苯丙酮尿症'], '隐性三例');
has(HUMAN_DISEASE.threeTypes[1].def, '两对或两对以上', '多基因两对以上');
eq(HUMAN_DISEASE.threeTypes[1].examples, ['原发性高血压', '冠心病', '哮喘', '青少年型糖尿病'], '多基因四例');
has(HUMAN_DISEASE.threeTypes[1].feature, '发病率比较高', '多基因发病率高');
has(HUMAN_DISEASE.threeTypes[2].def, '由染色体变异引起', '染色体病定义');
has(HUMAN_DISEASE.threeTypes[2].count, '500 多种', '染色体病 500 多种');
has(HUMAN_DISEASE.threeTypes[2].example, '21 三体综合征', '21三体');
has(HUMAN_DISEASE.threeTypes[2].example, '多了一条 21 号染色体', '多一条21号');
has(HUMAN_DISEASE.threeTypes[2].example, '图 5-9', '图5-9');
has(HUMAN_DISEASE.trap.statement, '先天性疾病 ≠ 遗传病', '陷阱先天性≠遗传');

/* ========================================================================== */
console.log('=== 22. 调查人群中的遗传病 ===');
/* ========================================================================== */
eq(SURVEY.purposes.length, 3, '调查目的 3 条');
eq(SURVEY.steps.length, 5, '调查步骤 5 条');
has(SURVEY.steps[1], '4~10 个家庭', '4~10 个家庭');
has(SURVEY.steps[2], '红绿色盲', '红绿色盲');
has(SURVEY.steps[2], '白化病', '白化病');
has(SURVEY.steps[2], '高度近视', '高度近视');
has(SURVEY.steps[2], '600 度以上', '600 度以上');
has(SURVEY.steps[3], '班级和年级', '班级年级汇总');
has(SURVEY.formula, '某种遗传病的患者数', '公式分子');
has(SURVEY.formula, '某种遗传病的被调查人数', '公式分母');
has(SURVEY.formula, '× 100%', '公式乘100%');
eq(SURVEY.reference.highMyopia, '我国人群中高度近视的发病率为 2%', '高度近视 2%');
has(SURVEY.reference.colorBlindness, '4.71%', '红绿色盲男 4.71%');
has(SURVEY.reference.colorBlindness, '0.67%', '红绿色盲女 0.67%');
eq(SURVEY.discussions.length, 4, '讨论 4 问');

/* ========================================================================== */
console.log('=== 23. 遗传病的检测和预防 ===');
/* ========================================================================== */
has(PREVENTION.burden, '20%~25%', '我国 20%~25%');
has(PREVENTION.burden, '60 万人以上', '唐氏 60 万');
has(PREVENTION.approach, '在一定程度上能够有效地预防', '在一定程度上');
eq(PREVENTION.counseling.steps.length, 4, '遗传咨询四步');
has(PREVENTION.counseling.steps[0], '身体检查', '第1步身体检查');
has(PREVENTION.counseling.steps[0], '家族病史', '第1步家族病史');
has(PREVENTION.counseling.steps[1], '分析遗传病的传递方式', '第2步传递方式');
has(PREVENTION.counseling.steps[2], '再发风险率', '第3步再发风险率');
has(PREVENTION.counseling.steps[3], '终止妊娠', '第4步终止妊娠');
has(PREVENTION.prenatal.def, '羊水检查', '羊水检查');
has(PREVENTION.prenatal.def, 'B 超检查', 'B超');
has(PREVENTION.prenatal.def, '孕妇血细胞检查', '孕妇血细胞检查');
has(PREVENTION.prenatal.def, '基因检测', '基因检测');
has(PREVENTION.prenatal.amniocentesis, '染色体分析', '羊水染色体分析');
has(PREVENTION.geneTest.def, '通过检测人体细胞中的 DNA 序列', '基因检测定义');
eq(PREVENTION.geneTest.samples.length, 5, '样本 5 类');
eq(PREVENTION.geneTest.uses.length, 3, '用途 3 条');
has(PREVENTION.geneTest.uses[0], '精确地诊断病因', '用途1诊断');
has(PREVENTION.geneTest.uses[1], '预测个体患病的风险', '用途2预测');
has(PREVENTION.geneTest.uses[2], '预测后代患这种疾病的概率', '用途3后代概率');
has(PREVENTION.geneTest.controversy, '就业、保险', '争议就业保险');
eq(PREVENTION.geneTest.discussion.length, 3, '基因检测讨论 3 问');

/* ========================================================================== */
console.log('=== 24. 基因治疗 ===');
/* ========================================================================== */
has(GENE_THERAPY.def, '用正常基因取代或修补患者细胞中有缺陷的基因', '基因治疗定义');
has(GENE_THERAPY.def, '达到治疗疾病的目的', '治疗目的');
eq(GENE_THERAPY.firstCase.year, '1990 年', '1990 年');
eq(GENE_THERAPY.firstCase.where, '美国', '美国');
has(GENE_THERAPY.firstCase.who, '艾姗蒂·德席尔瓦', '患者姓名');
has(GENE_THERAPY.firstCase.who, 'Ashanthi DeSilva', '患者英文名');
eq(GENE_THERAPY.firstCase.age, '4 岁小姑娘', '4 岁');
eq(GENE_THERAPY.firstCase.disease, '严重复合型免疫缺陷疾病', '病名');
has(GENE_THERAPY.firstCase.cause, '腺苷酸脱氨酶', 'ADA 中文');
has(GENE_THERAPY.firstCase.cause, 'ADA', 'ADA 缩写');
has(GENE_THERAPY.firstCase.procedure, '从她体内取出白细胞', '取出白细胞');
has(GENE_THERAPY.firstCase.procedure, '转入能够合成 ADA 的正常基因', '转入正常基因');
has(GENE_THERAPY.firstCase.procedure, '输入她体内', '输回体内');
has(GENE_THERAPY.followUp, '稳定性和安全性', '稳定性安全性问题');
has(GENE_THERAPY.compareWithEditing.geneTherapy, '换零件', '基因治疗=换零件');
has(GENE_THERAPY.compareWithEditing.genomeEditing, '改原件', '基因组编辑=改原件');

/* ========================================================================== */
console.log('=== 25. 第3节练习与应用 ===');
/* ========================================================================== */
eq(EXERCISE_3.concept.length, 2, '概念检测 2 大题');
eq(EXERCISE_3.concept[0].sub.length, 3, '第1题 3 判断');
eq(EXERCISE_3.concept[0].sub[0].answer, false, '判断(1)错误');
has(EXERCISE_3.concept[0].sub[0].why, '孕期感染', '判断(1)依据孕期感染');
eq(EXERCISE_3.concept[0].sub[1].answer, false, '判断(2)错误');
has(EXERCISE_3.concept[0].sub[1].why, '多指', '判断(2)依据多指');
eq(EXERCISE_3.concept[0].sub[2].answer, false, '判断(3)错误');
has(EXERCISE_3.concept[0].sub[2].why, '在一定程度上能够有效地预防', '判断(3)依据');
eq(EXERCISE_3.concept[1].answer, '产前诊断可初步确定胎儿是否患猫叫综合征', '选择题答案');
eq(EXERCISE_3.concept[1].options.length, 4, '4 选项');
eq(EXERCISE_3.concept[1].options.filter(o => o.correct).length, 1, '唯一正确');
has(EXERCISE_3.concept[1].options[0].why, '杜绝', 'A项错在杜绝');
has(EXERCISE_3.concept[1].options[1].why, '确定', 'B项错在确定');
has(EXERCISE_3.concept[1].options[3].why, '所有', 'D项错在所有');
eq(EXERCISE_3.extension.length, 3, '拓展应用 3 大题');
has(EXERCISE_3.extension[0].q, '白化病', '拓展1白化病');
has(EXERCISE_3.extension[1].q, '唐氏综合征', '拓展2唐氏');
eq(EXERCISE_3.extension[1].sub.length, 3, '唐氏 3 小问');
has(EXERCISE_3.extension[2].q, '基因都是平等的', '拓展3基因平等');

/* ========================================================================== */
console.log('=== 26. 遗传咨询师 ===');
/* ========================================================================== */
eq(GENETIC_COUNSELOR.name, '遗传咨询师', '职业名');
has(GENETIC_COUNSELOR.work, '婚姻、生育、治疗', '工作三方面');
has(GENETIC_COUNSELOR.requirements, '扎实的专业知识', '素质1专业知识');
has(GENETIC_COUNSELOR.requirements, '良好的职业道德', '素质2职业道德');
has(GENETIC_COUNSELOR.requirements, '沟通交流能力', '素质3沟通');
eq(GENETIC_COUNSELOR.employment, '医院或计划生育部门', '就业单位');
has(GENETIC_COUNSELOR.education, '本科及以上学历', '学历要求');

/* ========================================================================== */
console.log('=== 27. 本章小结（逐字）===');
/* ========================================================================== */
eq(MUTATION_SKELETON.summaryPoints.length, 5, '小结 5 条');
has(MUTATION_SKELETON.summaryPoints[0], '有的仅仅是由环境的影响造成的', '小结1不遗传变异');
has(MUTATION_SKELETON.summaryPoints[0], '基因突变、基因重组和染色体变异是可遗传变异的来源', '小结1三来源');
has(MUTATION_SKELETON.summaryPoints[1], 'DNA 分子中发生碱基的替换、增添或缺失', '小结2突变定义');
has(MUTATION_SKELETON.summaryPoints[1], '它为生物进化提供了丰富的原材料', '小结2进化原材料');
has(MUTATION_SKELETON.summaryPoints[2], '控制不同性状的基因的重新组合', '小结3重组定义');
has(MUTATION_SKELETON.summaryPoints[3], '染色体数目的增减和染色体结构的改变', '小结4染色体变异');
has(MUTATION_SKELETON.summaryPoints[3], '人工诱导多倍体', '小结4人工诱导多倍体');
has(MUTATION_SKELETON.summaryPoints[4], '由遗传物质改变而引起的人类疾病', '小结5遗传病定义');
has(MUTATION_SKELETON.summaryPoints[4], '在一定程度上能够有效地预防', '小结5在一定程度上');
eq(MUTATION_SKELETON.goals.length, 3, '发展目标 3 条');
has(MUTATION_SKELETON.goals[0], 'DNA 复制的精确性都是相对的', '目标1精确性相对');
has(MUTATION_SKELETON.goals[0], '辩证地认识自然和社会', '目标1辩证');
has(MUTATION_SKELETON.goals[1], '关爱遗传病患者', '目标2关爱患者');
has(MUTATION_SKELETON.goals[2], '一把双刃剑', '目标3双刃剑');
has(MUTATION_SKELETON.goals[2], '社会伦理道德', '目标3伦理');
has(MUTATION_SKELETON.skeleton, '换字母', '骨架换字母');
has(MUTATION_SKELETON.skeleton, '重新洗牌', '骨架重新洗牌');
has(MUTATION_SKELETON.skeleton, '整段或整条增减', '骨架整段增减');
ok(MUTATION_SKELETON.threeLevels.mutation.newGene === true, '突变产生新基因');
ok(MUTATION_SKELETON.threeLevels.recombination.newGene === false, '重组不产生新基因');
ok(MUTATION_SKELETON.threeLevels.chromosome.newGene === false, '染色体变异不产生新基因');
has(MUTATION_SKELETON.links.ch4, '镰状细胞贫血', '链接第4章');
has(MUTATION_SKELETON.links.ch6, '原材料', '链接第6章');

/* ========================================================================== */
console.log('=== 28. 复习与提高 ===');
/* ========================================================================== */
eq(REVIEW_5.choice.length, 4, '选择题 4 道（第5条实为填空，已归入非选择题）');
eq(REVIEW_5.nonChoice.length, 5, '非选择题 5 道');

/* 第1题：选项全丢 */
has(REVIEW_5.choice[0].q, '下列能产生新基因的是', '第1题题干');
eq(REVIEW_5.choice[0].answer, '基因突变', '第1题答案基因突变');
has(REVIEW_5.choice[0].caveat, '全部缺失', '第1题 caveat 说明选项缺失');

/* 第2题：不可能是 */
has(REVIEW_5.choice[1].q, 'AaBb', '第2题 AaBb');
has(REVIEW_5.choice[1].q, '不可能是', '第2题问不可能');
eq(REVIEW_5.choice[1].answer, 'aaBB', '第2题答案 aaBB');
eq(REVIEW_5.choice[1].options.map(o => o.label), ['ab', 'Ab', 'aaBB', 'AaBb'], '第2题四选项');
eq(REVIEW_5.choice[1].options.filter(o => o.correct).map(o => o.label), ['aaBB'], '第2题唯一正确');

/* 第3题：pickWrong */
ok(REVIEW_5.choice[2].pickWrong === true, '第3题 pickWrong');
has(REVIEW_5.choice[2].q, '错误的是', '第3题问错误');
eq(REVIEW_5.choice[2].answer, '癌细胞只有原癌基因没有抑癌基因', '第3题答案B');
eq(REVIEW_5.choice[2].options.filter(o => o.correct).length, 3, '第3题三项正确表述');
eq(REVIEW_5.choice[2].options.filter(o => !o.correct).length, 1, '第3题一项错误表述');

/* 第4题：pickWrong */
ok(REVIEW_5.choice[3].pickWrong === true, '第4题 pickWrong');
has(REVIEW_5.choice[3].q, '错误的是', '第4题问错误');
eq(REVIEW_5.choice[3].answer, '纯合子自交因基因重组导致子代性状分离', '第4题答案D');
eq(REVIEW_5.choice[3].options.filter(o => o.correct).length, 3, '第4题三项正确');
has(REVIEW_5.choice[3].options[3].why, '不发生性状分离', '第4题D项依据');

/* 非选择题 */
has(REVIEW_5.nonChoice[0].q, '概念图', '非选1概念图');
ok(typeof REVIEW_5.nonChoice[0].caveat === 'string', '非选1 caveat');
eq(REVIEW_5.nonChoice[0].known.branches, ['基因突变', '基因重组', '染色体变异'], '概念图三支');

has(REVIEW_5.nonChoice[1].q, 'X 染色体上携带一对隐性致病基因', '非选2 X连锁');
has(REVIEW_5.nonChoice[1].a, '全部患病', '非选2儿子全患病');
has(REVIEW_5.nonChoice[1].a, '携带者但不患病', '非选2女儿全携带');

has(REVIEW_5.nonChoice[2].q, '链孢霉', '非选3链孢霉');
has(REVIEW_5.nonChoice[2].q, 'X 射线', '非选3 X射线');
has(REVIEW_5.nonChoice[2].q, '维生素', '非选3维生素');
has(REVIEW_5.nonChoice[2].a, '营养缺陷型', '非选3营养缺陷型');

has(REVIEW_5.nonChoice[3].q, '三倍体', '非选4三倍体');
has(REVIEW_5.nonChoice[3].q, '枯萎病', '非选4枯萎病');
has(REVIEW_5.nonChoice[3].a, '遗传多样性', '非选4遗传多样性');

has(REVIEW_5.nonChoice[4].q, 'BRCA1', '非选5 BRCA1');
has(REVIEW_5.nonChoice[4].a, '抑癌基因', '非选5抑癌基因');
has(REVIEW_5.nonChoice[4].a, '常染色体显性', '非选5常染色体显性');

has(REVIEW_5.note, 'OCR', '复习与提高总 note 说明 OCR');

/* ========================================================================== */
console.log('=== 29. 易错点 ===');
/* ========================================================================== */
ok(TRAPS.length >= 100, `易错点条数 ≥ 100（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => typeof t.q === 'string' && t.q.length > 0), '每条都有题干');
ok(TRAPS.every(t => t.answer !== undefined && t.answer !== null), '每条都有答案');
ok(TRAPS.every(t => typeof t.why === 'string' && t.why.length > 5), '每条都有依据');
ok(TRAPS.every(t => !t.why.includes('教材原文如此')), 'why 不含「教材原文如此」空话');

/* 分类计数 */
const trapGroups = {
  变异类型: TRAPS.filter(t => /变异.*可遗传|不遗传|环境引起/.test(t.q)).length,
  突变定义: TRAPS.filter(t => /基因突变的定义|三种类型|移码|3 个碱基/.test(t.q)).length,
  突变特点: TRAPS.filter(t => /普遍性|随机性|不定向|低频/.test(t.q)).length,
  癌变: TRAPS.filter(t => /原癌|抑癌|癌细胞|致癌因子/.test(t.q)).length,
  重组: TRAPS.filter(t => /基因重组/.test(t.q)).length,
  染色体: TRAPS.filter(t => /染色体组|单倍体|二倍体|多倍体|秋水仙素/.test(t.q)).length,
  遗传病: TRAPS.filter(t => /遗传病|产前诊断|遗传咨询|基因检测/.test(t.q)).length,
};
console.log('  易错点分布：', JSON.stringify(trapGroups));
ok(Object.values(trapGroups).every(n => n >= 3), '各分类至少 3 条');

/* ========================================================================== */
console.log('=== 30. 函数 mutationTypeOf ===');
/* ========================================================================== */
{
  const t = mutationTypeOf('CTC', 'CAC');
  eq(t.type, '替换', 'CTC→CAC 是替换');
  eq(t.diffs.length, 1, 'CTC→CAC 一个位点');
  eq(t.diffs[0].pos, 2, 'CTC→CAC 第 2 位');
  eq(t.diffs[0].from, 'T', 'CTC→CAC 原为 T');
  eq(t.diffs[0].to, 'A', 'CTC→CAC 新为 A');
  ok(t.frameShift === false, '替换不移码');

  const t2 = mutationTypeOf('GAG', 'GUG');
  eq(t2.type, '替换', 'GAG→GUG 是替换');
  eq(t2.diffs[0].pos, 2, 'GAG→GUG 第 2 位');

  const t3 = mutationTypeOf('ATGGCC', 'ATGGGCC');
  eq(t3.type, '增添', 'ATGGCC→ATGGGCC 是增添');
  eq(t3.added, 1, '增添 1 个');
  ok(t3.frameShift === true, '增添 1 个移码');

  const t4 = mutationTypeOf('ATGGGCC', 'ATGGCC');
  eq(t4.type, '缺失', '反向是缺失');
  eq(t4.deleted, 1, '缺失 1 个');
  ok(t4.frameShift === true, '缺失 1 个移码');

  const t5 = mutationTypeOf('ATGGCCAAA', 'ATGAAA');
  eq(t5.type, '缺失', '缺 3 个');
  eq(t5.deleted, 3, '缺失 3 个');
  ok(t5.frameShift === false, '缺失 3 个不移码');

  const t6 = mutationTypeOf('ATGAAA', 'ATGGCCAAA');
  eq(t6.type, '增添', '增 3 个');
  eq(t6.added, 3, '增添 3 个');
  ok(t6.frameShift === false, '增添 3 个不移码');

  const t7 = mutationTypeOf('ATGC', 'ATGC');
  eq(t7.type, '无变化', '相同序列无变化');

  eq(mutationTypeOf('', 'ATG'), null, '空序列返回 null');
  eq(mutationTypeOf(null, 'ATG'), null, 'null 输入返回 null');

  const t8 = mutationTypeOf('atg', 'acg');
  eq(t8.type, '替换', '小写输入也识别');

  const t9 = mutationTypeOf('ATGC', 'ATAA');
  eq(t9.type, '多点替换', '两位点改变');
  eq(t9.diffs.length, 2, '多点替换 diffs 2');
}

/* ========================================================================== */
console.log('=== 31. 函数 sickleCellOf ===');
/* ========================================================================== */
{
  const n = sickleCellOf('GAG');
  eq(n.密码子, 'GAG', 'GAG 密码子');
  eq(n.氨基酸, 'E', 'GAG 编码 E');
  eq(n.氨基酸名, '谷氨酸', 'GAG 谷氨酸');
  ok(n.是否致病 === false, 'GAG 不致病');
  has(n.表型, '正常血红蛋白', 'GAG 正常血红蛋白');

  const m = sickleCellOf('GUG');
  eq(m.氨基酸, 'V', 'GUG 编码 V');
  eq(m.氨基酸名, '缬氨酸', 'GUG 缬氨酸');
  ok(m.是否致病 === true, 'GUG 致病');
  has(m.表型, '异常血红蛋白', 'GUG 异常血红蛋白');

  const o = sickleCellOf('AUG');
  eq(o.氨基酸, 'M', 'AUG 编码 M');
  ok(o.与镰状细胞贫血无关 === true, 'AUG 与镰状细胞贫血无关');

  eq(sickleCellOf('GA'), null, '长度不足返回 null');
  eq(sickleCellOf(''), null, '空串返回 null');

  /* 与第4章 translateOf 交叉验证 */
  eq(translateOf('GAG').氨基酸序列, 'E', '第4章 translateOf(GAG)=E');
  eq(translateOf('GUG').氨基酸序列, 'V', '第4章 translateOf(GUG)=V');
  eq(AA_NAME[CODON_TABLE['GAG']], '谷氨酸', 'AA_NAME 查 GAG');
  eq(AA_NAME[CODON_TABLE['GUG']], '缬氨酸', 'AA_NAME 查 GUG');
}

/* ========================================================================== */
console.log('=== 32. 函数 isHeritable ===');
/* ========================================================================== */
{
  const a = isHeritable({ geneticMaterialChanged: false });
  ok(a.result === false, '遗传物质未变→不遗传');
  has(a.why, '不可遗传', '不遗传理由');

  const b = isHeritable({ geneticMaterialChanged: true, cellType: 'gamete' });
  ok(b.result === true, '配子突变→可遗传');
  has(b.why, '遵循遗传规律传递给后代', '配子理由');

  const c = isHeritable({ geneticMaterialChanged: true, cellType: 'somatic', organism: 'animal' });
  ok(c.result === false, '动物体细胞突变→不可遗传');

  const d = isHeritable({ geneticMaterialChanged: true, cellType: 'somatic', organism: 'plant' });
  ok(d.result === true, '植物体细胞突变→可通过无性生殖遗传');
  has(d.why, '无性生殖', '植物理由');
  has(d.备注, '不能通过有性生殖', '植物例外备注');

  const e = isHeritable({ geneticMaterialChanged: true, cellType: 'unknown' });
  eq(e.result, null, '未知细胞类型→null');

  const f = isHeritable({});
  ok(f.result === false, '空对象→不遗传（遗传物质未变）');

  const g = isHeritable(null);
  ok(g.result === false, 'null 输入安全');
}

/* ========================================================================== */
console.log('=== 33. 函数 chromosomeSetsOf / ploidyOf ===');
/* ========================================================================== */
{
  const a = chromosomeSetsOf(32, 16);
  eq(a.sets, 2, '32/16=2 组');
  eq(a.gameteTotal, 16, '配子 16 条');
  eq(a.gameteSets, 1, '配子 1 组');
  has(a.倍性, '二倍体', '32条16/组是二倍体');

  const b = chromosomeSetsOf(24, 12);
  eq(b.sets, 2, '马铃薯 24/12=2 组');

  const c = chromosomeSetsOf(48, 12);
  eq(c.sets, 4, '48/12=4 组');
  has(c.倍性, '四倍体', '48条四倍体');

  const d = chromosomeSetsOf(36, 12);
  eq(d.sets, 3, '36/12=3 组');
  has(d.倍性, '三倍体', '36条三倍体');

  const e = chromosomeSetsOf(16, 16);
  eq(e.sets, 1, '16/16=1 组');
  has(e.倍性, '单倍体', '1 组标单倍体');

  const f = chromosomeSetsOf(25, 12);
  eq(f.sets, null, '25/12 不整除→null');

  eq(chromosomeSetsOf(0, 12), null, '总数 0 返回 null');
  eq(chromosomeSetsOf(-1, 12), null, '负数返回 null');
  eq(chromosomeSetsOf(24, 0), null, '组大小 0 返回 null');

  eq(ploidyOf(1), '单倍体（1 个染色体组）', 'ploidyOf(1)');
  eq(ploidyOf(2), '二倍体', 'ploidyOf(2)');
  eq(ploidyOf(3), '三倍体', 'ploidyOf(3)');
  eq(ploidyOf(4), '四倍体', 'ploidyOf(4)');
  eq(ploidyOf(6), '6 倍体（多倍体）', 'ploidyOf(6)');
  eq(ploidyOf(8), '8 倍体（多倍体）', 'ploidyOf(8)');
  eq(ploidyOf(0), null, 'ploidyOf(0)=null');
}

/* ========================================================================== */
console.log('=== 34. 函数 ploidyWithOriginOf（含发育来源）===');
/* ========================================================================== */
{
  const a = ploidyWithOriginOf({ sets: 2, fromFertilizedEgg: true });
  eq(a.ploidy, '二倍体', '受精卵+2组=二倍体');

  const b = ploidyWithOriginOf({ sets: 2, fromFertilizedEgg: false });
  eq(b.ploidy, '单倍体', '配子+2组=单倍体（四倍体的单倍体）');
  has(b.why, '不是「含一个染色体组」', '单倍体定义纠正');

  const c = ploidyWithOriginOf({ sets: 1, fromFertilizedEgg: false });
  eq(c.ploidy, '单倍体', '配子+1组=单倍体');

  const d = ploidyWithOriginOf({ sets: 4, fromFertilizedEgg: true });
  has(d.ploidy, '四倍体', '受精卵+4组=四倍体');

  const e = ploidyWithOriginOf({ sets: 3, fromFertilizedEgg: true });
  has(e.ploidy, '三倍体', '受精卵+3组=三倍体');

  const f = ploidyWithOriginOf({ sets: 2 });
  eq(f.ploidy, null, '未给来源→无法判定');
  has(f.why, '还需知道是否由受精卵发育而来', '提示需要来源');

  eq(ploidyWithOriginOf(null), null, 'null 输入返回 null');
}

/* ========================================================================== */
console.log('=== 35. 函数 recombinationTypeOf ===');
/* ========================================================================== */
{
  const a = recombinationTypeOf('减数第一次分裂后期，非同源染色体自由组合');
  eq(a.type, '自由组合型', '自由组合型识别');
  eq(a.when, '减数第一次分裂后期', '自由组合时期');
  eq(a.newGene, false, '自由组合不产生新基因');

  const b = recombinationTypeOf('四分体时期非姐妹染色单体交叉互换');
  eq(b.type, '交叉互换型', '交叉互换型识别');
  has(b.when, '四分体时期', '交叉互换时期');
  eq(b.newGene, false, '交叉互换不产生新基因');

  const c = recombinationTypeOf('非等位基因自由组合');
  eq(c.type, '自由组合型', '简写也能识别自由组合');

  const d = recombinationTypeOf('减数第一次分裂前期');
  eq(d.type, '交叉互换型', '只写前期→交叉互换');

  const e = recombinationTypeOf('有丝分裂');
  eq(e.type, null, '有丝分裂不是重组');

  eq(recombinationTypeOf(''), null, '空串返回 null');
  eq(recombinationTypeOf(null), null, 'null 返回 null');
}

/* ========================================================================== */
console.log('=== 36. 函数 diseaseClassOf ===');
/* ========================================================================== */
{
  const cases = [
    ['多指', '单基因遗传病', '显性'],
    ['并指', '单基因遗传病', '显性'],
    ['软骨发育不全', '单基因遗传病', '显性'],
    ['镰状细胞贫血', '单基因遗传病', '隐性'],
    ['白化病', '单基因遗传病', '隐性'],
    ['苯丙酮尿症', '单基因遗传病', '隐性'],
    ['原发性高血压', '多基因遗传病', null],
    ['冠心病', '多基因遗传病', null],
    ['哮喘', '多基因遗传病', null],
    ['青少年型糖尿病', '多基因遗传病', null],
    ['唐氏综合征', '染色体异常遗传病', null],
    ['21三体综合征', '染色体异常遗传病', null],
    ['猫叫综合征', '染色体异常遗传病', null],
  ];
  cases.forEach(([name, cat, dom]) => {
    const r = diseaseClassOf(name);
    eq(r.类别, cat, `${name} → ${cat}`);
    if (dom) eq(r.显隐性, dom, `${name} 显隐性 ${dom}`);
  });

  const r = diseaseClassOf('红绿色盲');
  eq(r.类别, '单基因遗传病', '红绿色盲单基因');
  has(r.显隐性, 'X 连锁', '红绿色盲 X 连锁');

  const u = diseaseClassOf('感冒');
  eq(u.类别, null, '未知病名返回 null 类别');
  has(u.说明, '不要凭名称猜', '未知病名提示不猜');
}

/* ========================================================================== */
console.log('=== 37. 函数 incidenceOf ===');
/* ========================================================================== */
{
  const a = incidenceOf(823, 1303);
  eq(a.患者数, 823, '患者 823');
  eq(a.被调查人数, 1303, '总 1303');
  eq(a.百分比, '63.16%', '823/1303=63.16%');

  const b = incidenceOf(509, 1303);
  eq(b.百分比, '39.06%', '509/1303=39.06%');

  const c = incidenceOf(2, 100);
  eq(c.百分比, '2.00%', '2/100=2.00%');
  eq(c.发病率, 0.02, '2/100 小数 0.02');

  const d = incidenceOf(471, 10000);
  eq(d.百分比, '4.71%', '471/10000=4.71%');

  const e = incidenceOf(67, 10000);
  eq(e.百分比, '0.67%', '67/10000=0.67%');

  eq(incidenceOf(0, 100).百分比, '0.00%', '0 患者');
  eq(incidenceOf(5, 0), null, '总人数 0 返回 null');
  eq(incidenceOf(-1, 100), null, '负患者返回 null');
  eq(incidenceOf('x', 100), null, '非数字返回 null');
  has(a.公式, '× 100%', '公式含乘100%');
}

/* ========================================================================== */
console.log('=== 38. 函数 xLinkedOffspringOf ===');
/* ========================================================================== */
{
  /* 复习题2：女方 X^aX^a 患者，男方 X^AY 正常 */
  const a = xLinkedOffspringOf('aa', 'A');
  eq(a.母亲, 'XaXa', '母亲基因型');
  eq(a.父亲, 'XAY', '父亲基因型');
  eq(a.儿子.length, 2, '儿子两种可能');
  ok(a.儿子.every(s => s.表现 === '患病'), '儿子全患病');
  eq(a.女儿.length, 2, '女儿两种可能');
  ok(a.女儿.every(d => d.表现.includes('携带')), '女儿全为携带者');
  has(a.结论, '儿子全部患病', '结论儿子全患病');
  has(a.结论, '女儿全部为携带者但不患病', '结论女儿全携带');

  /* 携带者母亲 × 正常父亲 */
  const b = xLinkedOffspringOf('Aa', 'A');
  has(b.结论, '儿子 1/2 正常、1/2 患病', '携带者母儿子半患');
  has(b.结论, '女儿 1/2 为携带者、1/2 正常非携带者', '携带者母女儿半携带');
  eq(b.儿子.filter(s => s.表现 === '患病').length, 1, '一个儿子患病');
  eq(b.女儿.filter(d => d.表现 === '正常（非携带者）').length, 1, '一个女儿非携带');

  /* 正常母亲 × 患病父亲 */
  const c = xLinkedOffspringOf('AA', 'a');
  ok(c.儿子.every(s => s.表现 === '正常'), '正常母儿子全正常');
  ok(c.女儿.every(d => d.表现.includes('携带')), '患病父女儿全携带');
  has(c.结论, '儿子全部正常', '结论儿子全正常');

  /* 携带者母亲 × 患病父亲 */
  const d = xLinkedOffspringOf('Aa', 'a');
  eq(d.女儿.filter(x => x.表现 === '患病').length, 1, '一女儿患病');
  eq(d.女儿.filter(x => x.表现.includes('携带')).length, 1, '一女儿携带');

  /* 双患 */
  const e = xLinkedOffspringOf('aa', 'a');
  ok(e.儿子.every(s => s.表现 === '患病'), '双患儿子全病');
  ok(e.女儿.every(d => d.表现 === '患病'), '双患女儿全病');

  /* 带 X 前缀也能解析 */
  const f = xLinkedOffspringOf('XAXa', 'XAY');
  eq(f.母亲, 'XAXa', '带X前缀解析');
  eq(f.父亲, 'XAY', '带X前缀父亲');

  eq(xLinkedOffspringOf('A', 'A'), null, '母亲只给一条返回 null');
  eq(xLinkedOffspringOf('Aa', 'Aa'), null, '父亲给两条返回 null');
  eq(xLinkedOffspringOf('', ''), null, '空串返回 null');
  eq(xLinkedOffspringOf(null, null), null, 'null 返回 null');
}

/* ========================================================================== */
console.log('=== 39. 函数 haploidBreedingOf ===');
/* ========================================================================== */
{
  const a = haploidBreedingOf('AaBb');
  eq(a.对数, 2, 'AaBb 两对');
  eq(a.花粉种类数, 4, '四种花粉');
  eq(a.花粉种类.sort(), ['AB', 'Ab', 'aB', 'ab'].sort(), '花粉 AB/Ab/aB/ab');
  eq(a.加倍后.sort(), ['AABB', 'AAbb', 'aaBB', 'aabb'].sort(), '加倍后四种纯合子');
  has(a.优点, '缩短育种年限', '优点缩短年限');
  has(a.优点, '性状分离', '优点不分离');

  const b = haploidBreedingOf('Aa');
  eq(b.花粉种类数, 2, '一对 2 种花粉');
  eq(b.加倍后.sort(), ['AA', 'aa'].sort(), '一对加倍 AA/aa');

  const c = haploidBreedingOf('AaBbCc');
  eq(c.花粉种类数, 8, '三对 8 种花粉');
  eq(c.加倍后.length, 8, '三对 8 种纯合子');

  const d = haploidBreedingOf('AABB');
  eq(d.花粉种类数, 1, '纯合子只有 1 种花粉');
  eq(d.加倍后, ['AABB'], '纯合子加倍后仍是 AABB');

  const e = haploidBreedingOf('AaXx');
  eq(e.错误, undefined, 'AaXx 正常处理（X 视为另一基因）');
  eq(e.花粉种类数, 4, 'AaXx 四种花粉');

  const f = haploidBreedingOf('Ab');
  ok(typeof f.错误 === 'string', 'Ab 不是杂合子→报错');
  has(f.错误, '不是同一基因的等位基因', '报错说明');

  eq(haploidBreedingOf('AaB'), null, '奇数长度返回 null');
  eq(haploidBreedingOf(''), null, '空串返回 null');
  eq(haploidBreedingOf(null), null, 'null 返回 null');

  /* 与第2节复习题交叉：AaBb 花粉不含 aaBB */
  const g = haploidBreedingOf('AaBb');
  ok(!g.花粉种类.includes('aaBB'), '花粉中无 aaBB');
  ok(g.加倍后.includes('aaBB'), '加倍后有 aaBB');
  has(REVIEW_5.choice[1].why, 'aaBB', '第2题 why 提及 aaBB');
}

/* ========================================================================== */
console.log('=== 40. 函数 trapOf ===');
/* ========================================================================== */
{
  const a = trapOf('基因突变是生物变异的根本来源');
  ok(a !== null, '精确匹配命中');
  eq(a.answer, true, '精确匹配答案 true');

  const b = trapOf('基因突变是生物变异的根本来源吗');
  ok(b !== null, '包含匹配命中');

  const c = trapOf('单倍体一定只含一个染色体组吗');
  ok(c !== null, '单倍体问题命中');
  eq(c.answer, false, '单倍体不一定一组');

  const d = trapOf('基因重组能产生新基因');
  ok(d !== null, '重组产生新基因命中');
  eq(d.answer, false, '重组不产生新基因');

  const e = trapOf('基因重组能产生新基因吗');
  ok(e !== null, '带「吗」也能命中');

  const f = trapOf('今天天气不错');
  eq(f, null, '无关问题返回 null');

  const g = trapOf('');
  eq(g, null, '空串返回 null');

  const h = trapOf(null);
  eq(h, null, 'null 返回 null');

  /* 每条 TRAPS 都能被自己精确命中 */
  let allSelf = true;
  TRAPS.forEach((t) => { if (trapOf(t.q) !== t) allSelf = false; });
  ok(allSelf, '每条易错点都能被自身精确命中');
}

/* ========================================================================== */
console.log('=== 41. 跨章一致性检查 ===');
/* ========================================================================== */
{
  /* 镰状细胞贫血：第5章数据 vs 第4章函数 */
  eq(SICKLE_CELL.figure52.normal.mRNA, 'GAG', '数据 GAG');
  eq(translateOf(SICKLE_CELL.figure52.normal.mRNA).氨基酸序列, SICKLE_CELL.figure52.normal.aaCode, 'GAG 翻译结果与数据一致');
  eq(translateOf(SICKLE_CELL.figure52.mutant.mRNA).氨基酸序列, SICKLE_CELL.figure52.mutant.aaCode, 'GUG 翻译结果与数据一致');
  eq(AA_NAME[translateOf('GAG').氨基酸序列], SICKLE_CELL.figure52.normal.aminoAcid, 'GAG 氨基酸名与数据一致');
  eq(AA_NAME[translateOf('GUG').氨基酸序列], SICKLE_CELL.figure52.mutant.aminoAcid, 'GUG 氨基酸名与数据一致');

  /* sickleCellOf 与数据一致 */
  eq(sickleCellOf('GAG').氨基酸名, SICKLE_CELL.figure52.normal.aminoAcid, 'sickleCellOf(GAG) 与数据一致');
  eq(sickleCellOf('GUG').氨基酸名, SICKLE_CELL.figure52.mutant.aminoAcid, 'sickleCellOf(GUG) 与数据一致');

  /* DNA 模板链 → mRNA：用第4章 transcribeOf 反推 */
  const { transcribeOf } = await import('./hs_gene_expression.mjs');
  eq(transcribeOf('CTC'), 'GAG', 'transcribeOf(CTC)=GAG');
  eq(transcribeOf('CAC'), 'GUG', 'transcribeOf(CAC)=GUG');

  /* mutationTypeOf 判定镰状细胞贫血属于替换 */
  const t = mutationTypeOf('CTC', 'CAC');
  eq(t.type, '替换', '镰状细胞贫血是替换');
  ok(t.frameShift === false, '镰状细胞贫血不移码');

  /* 三种变异的 newGene 标志与骨架一致 */
  ok(MUTATION_SKELETON.threeLevels.mutation.newGene === true, '突变 newGene=true');
  ok(MUTATION_SKELETON.threeLevels.recombination.newGene === false, '重组 newGene=false');
  ok(MUTATION_SKELETON.threeLevels.chromosome.newGene === false, '染色体 newGene=false');

  /* 复习题答案与函数一致 */
  eq(REVIEW_5.choice[1].answer, 'aaBB', '复习题2答案');
  ok(!haploidBreedingOf('AaBb').花粉种类.includes('aaBB'), '花粉中确实无 aaBB');

  /* 遗传病分类与教材三例一致 */
  eq(diseaseClassOf('多指').显隐性, '显性', '多指显性');
  eq(diseaseClassOf('白化病').显隐性, '隐性', '白化隐性');
  eq(diseaseClassOf('唐氏综合征').类别, '染色体异常遗传病', '唐氏染色体病');

  /* 发病率与调查数据一致 */
  eq(incidenceOf(823, 1303).百分比, CAUSALITY_DISCUSSION.data.patients.rate, '患者发病率与数据一致');
  eq(incidenceOf(509, 1303).百分比, CAUSALITY_DISCUSSION.data.controls.rate, '对照发病率与数据一致');

  /* 染色体组数与教材数据一致：蜂王工蜂 32、雄蜂 16 */
  eq(chromosomeSetsOf(32, 16).gameteTotal, 16, '32 条体细胞的配子 16 条=雄蜂');
  eq(chromosomeSetsOf(16, 16).sets, 1, '雄蜂 16 条=1 组');

  /* 秋水仙素化学式与数据一致 */
  eq(POLYPLOID.colchicine.formula, 'C22H25O6N', '秋水仙素化学式一致');

  /* 低温实验材料染色体数与染色体组一致 */
  has(LOW_TEMP_EXPERIMENT.materials, '16', '蒜 2n=16');
  eq(chromosomeSetsOf(16, 8).sets, 2, '16 条 2n 若每组 8 条则为 2 组');
}

/* ========================================================================== */
console.log('=== 42. 数据完整性抽查 ===');
/* ========================================================================== */
{
  /* 所有 why 都不为空且不含空话 */
  const allWhy = [];
  EXERCISE_1.concept.items.forEach(i => allWhy.push(i.why));
  EXERCISE_2.concept[0].sub.forEach(i => allWhy.push(i.why));
  EXERCISE_2.concept[1].options.forEach(o => o.why && allWhy.push(o.why));
  EXERCISE_2.concept[2].options.forEach(o => o.why && allWhy.push(o.why));
  EXERCISE_3.concept[0].sub.forEach(i => allWhy.push(i.why));
  EXERCISE_3.concept[1].options.forEach(o => allWhy.push(o.why));
  REVIEW_5.choice.forEach(c => allWhy.push(c.why));
  ok(allWhy.length >= 15, `收集到 15+ 条 why（实际 ${allWhy.length}）`);
  ok(allWhy.every(w => typeof w === 'string' && w.length > 8), '所有 why 长度 > 8');
  ok(allWhy.every(w => !w.includes('教材原文如此')), 'why 无空话');

  /* 所有带 inferred 的条目确实标了 */
  ok(EXERCISE_1.extension.items.every(i => i.inferred === true), '拓展题全标 inferred');
  ok(SICKLE_CELL.keyInferred === true, '镰状细胞 key 标 inferred');
  ok(CHAPTER_OPENING.keyInferred === true, '章首 key 标 inferred');
  ok(MUTATION_DEF.keyInferred === true, '突变定义 key 标 inferred');
  ok(RECOMBINATION.keyInferred === true, '重组 key 标 inferred');

  /* 复习题三道 pickWrong 全标 */
  const pickWrongCount = REVIEW_5.choice.filter(c => c.pickWrong === true).length;
  eq(pickWrongCount, 2, '两道 pickWrong（第3、4题）');

  /* 每道复习题都有答案 */
  ok(REVIEW_5.choice.every(c => c.answer), '选择题全有答案');
  ok(REVIEW_5.nonChoice.every(c => c.a || c.caveat), '非选择题都有答案或 caveat');
}

/* ========================================================================== */
console.log('\n' + '='.repeat(60));
console.log(`通过 ${pass}  失败 ${fail}`);
if (fail > 0) {
  console.log('\n失败明细：');
  fails.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exitCode = 1;
} else {
  console.log('全部通过 ✅');
}
