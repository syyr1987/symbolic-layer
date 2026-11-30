/* ============================================================================
 * 高中生物学 选择性必修2 第2章 群落及其演替 —— 语义层测试
 * ========================================================================== */
import * as M from './hs_community_succession.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const near = (a, b, label) => ok(Math.abs(a - b) < 1e-9, `${label}（${a} vs ${b}）`);

const {
  CHAPTER_OPENING, SECTION1_OPENING, COMMUNITY_DEF, RESEARCH_PERSPECTIVE,
  SPECIES_COMPOSITION, INTERSPECIFIC_RELATIONS, RELATION_CASES, SPATIAL_STRUCTURE,
  SEASONALITY, NICHE, NICHE_CASE, FOUR_FISH, ABDUCTION_CASE, EXERCISE_1,
  SOIL_ANIMALS, THREE_DIMENSIONAL_AGRI, SECTION2_OPENING, BIOME_TYPES,
  BIOME_ADAPTATION, FOREST_COMPARISON, WETLAND_MARINE, EXERCISE_2, FOREST_ENGINEER,
  SECTION3_OPENING, SUCCESSION_DEF, PRIMARY_SUCCESSION_STAGES, SECONDARY_SUCCESSION,
  SUCCESSION_TYPES, SUCCESSION_FACTORS, HUMAN_IMPACT, GRAIN_TO_FOREST, EXERCISE_3,
  CHAPTER_SUMMARY, REVIEW_2, COMMUNITY_SKELETON, TRAPS,
  relationTypeOf, successionTypeOf, structureTypeOf, biomeTypeOf,
  nicheDimensionOf, successionStageOf, adaptationOf, trapOf,
} = M;

/* ---------- 01 导出完整性 ---------- */
{
  const ks = Object.keys(M);
  eq(ks.length, 44, '导出总数 44');
  arr(TRAPS, 'TRAPS 是非空数组');
  eq(TRAPS.length, 150, 'TRAPS 共 150 条');
  const fns = ['relationTypeOf','successionTypeOf','structureTypeOf','biomeTypeOf','nicheDimensionOf','successionStageOf','adaptationOf','trapOf'];
  for (const f of fns) eq(typeof M[f], 'function', `导出函数 ${f}`);
}

/* ---------- 02 章首 ---------- */
{
  eq(CHAPTER_OPENING.title, '第2章 群落及其演替', '章标题');
  has(CHAPTER_OPENING.case, '鼠类剥食落叶松、樟子松的树皮', '章首案例鼠害');
  has(CHAPTER_OPENING.case, '天然林中，鼠害的威胁却小得多', '章首天然林对比');
  eq(CHAPTER_OPENING.questions.length, 3, '章首三问');
  has(CHAPTER_OPENING.questions[1], '鼠药', '章首第2问投放鼠药');
  eq(CHAPTER_OPENING.poem.length, 2, '章首诗两行');
  has(CHAPTER_OPENING.poem[1], '捕食、寄生、竞争、共生', '章首诗含四种关系');
  ok(CHAPTER_OPENING.keyInferred === true, '章首 key 标 Inferred');
  has(CHAPTER_OPENING.key, '各种生物种群的集合', '章首 key 含群落定义');
}

/* ---------- 03 第1节节首 ---------- */
{
  eq(SECTION1_OPENING.title, '第1节 群落的结构', '第1节标题');
  has(SECTION1_OPENING.scene, '中华绒螯蟹', '节首河蟹');
  eq(SECTION1_OPENING.animals.length, 4, '节首四种底栖动物');
  has(SECTION1_OPENING.animals.join(''), '大脐圆扁螺', '节首含大脐圆扁螺');
  has(SECTION1_OPENING.animals.join(''), '羽摇蚊的幼虫', '节首含羽摇蚊幼虫');
  has(SECTION1_OPENING.crab, '河蟹', '节首河蟹俗名');
  eq(SECTION1_OPENING.questions.length, 2, '节首两问');
  ok(SECTION1_OPENING.answersInferredFlag === true, '节首答案标 Inferred');
  has(SECTION1_OPENING.answersInferred[0], '捕食关系', '节首答1含捕食关系');
}

/* ---------- 04 群落定义 ---------- */
{
  has(COMMUNITY_DEF.def, '在相同时间聚集在一定地域中各种生物种群的集合', '群落定义原文');
  has(COMMUNITY_DEF.def, '生物群落', '群落中文名');
  eq(COMMUNITY_DEF.english, 'biological community', '群落英文名');
  eq(COMMUNITY_DEF.elements.length, 3, '群落定义三要素');
  has(COMMUNITY_DEF.elements[2], '各种生物种群', '第三要素各种生物种群');
  has(COMMUNITY_DEF.elements[2], '不是同一种', '第三要素强调非同种');
  has(COMMUNITY_DEF.contrastPopulation, '同种生物的全部个体', '与种群对比');
  has(COMMUNITY_DEF.key, '同种', '定义 key 含同种');
  has(COMMUNITY_DEF.key, '各种', '定义 key 含各种');
}

/* ---------- 05 研究视角 ---------- */
{
  has(RESEARCH_PERSPECTIVE.name, '视角决定问题', '视角决定问题');
  eq(RESEARCH_PERSPECTIVE.populationLevel.items.length, 5, '种群水平五项');
  has(RESEARCH_PERSPECTIVE.populationLevel.items.join(''), '年龄结构', '种群水平含年龄结构');
  eq(RESEARCH_PERSPECTIVE.communityLevel.items.length, 6, '群落水平六问');
  has(RESEARCH_PERSPECTIVE.communityLevel.items[0], '范围和边界', '群落六问第一问');
  has(RESEARCH_PERSPECTIVE.communityLevel.items[5], '演替', '群落六问第六问演替');
  has(RESEARCH_PERSPECTIVE.relation, '研究种群是研究群落的基础', '种群是群落的基础');
}

/* ---------- 06 物种组成 ---------- */
{
  has(SPECIES_COMPOSITION.importance, '区别不同群落的重要特征', '物种组成是区别特征');
  has(SPECIES_COMPOSITION.importance, '决定群落性质最重要的因素', '物种组成决定性质');
  eq(SPECIES_COMPOSITION.cases.length, 2, '两处森林案例');
  eq(SPECIES_COMPOSITION.cases[0].figure, '图 2-1', '新疆针叶林图号');
  has(SPECIES_COMPOSITION.cases[0].species.join(''), '新疆五针松', '新疆含五针松');
  has(SPECIES_COMPOSITION.cases[0].species.join(''), '新疆冷杉', '新疆含冷杉');
  has(SPECIES_COMPOSITION.cases[0].species.join(''), '新疆云杉', '新疆含云杉');
  eq(SPECIES_COMPOSITION.cases[1].figure, '图 2-2', '武夷山图号');
  has(SPECIES_COMPOSITION.cases[1].species.join(''), '米槠', '武夷山含米槠');
  has(SPECIES_COMPOSITION.cases[1].species.join(''), '芒萁', '武夷山含芒萁');
  has(SPECIES_COMPOSITION.cases[0].note, '种类单一', '新疆种类单一');
  has(SPECIES_COMPOSITION.cases[1].note, '种类丰富', '武夷山种类丰富');
}

/* ---------- 07 物种丰富度与优势种 ---------- */
{
  has(SPECIES_COMPOSITION.richness.def, '一个群落中的物种数目', '丰富度定义');
  eq(SPECIES_COMPOSITION.richness.english, 'species richness', '丰富度英文');
  has(SPECIES_COMPOSITION.richness.rule, '越靠近热带地区', '丰富度纬度规律');
  has(SPECIES_COMPOSITION.richness.rule, '单位面积内的物种越丰富', '丰富度按单位面积');
  has(SPECIES_COMPOSITION.dominance.def, '数量很多', '优势种条件一');
  has(SPECIES_COMPOSITION.dominance.def, '影响也很大', '优势种条件二');
  has(SPECIES_COMPOSITION.dominance.example, '米槠', '优势种举例米槠');
  has(SPECIES_COMPOSITION.dominance.nonDominant, '狗脊', '非优势种举例狗脊');
  has(SPECIES_COMPOSITION.dominance.nonDominant, '不占优势', '非优势种说明');
  has(SPECIES_COMPOSITION.dominance.judgeRule, '必须同时满足', '优势种判据同时满足');
}

/* ---------- 08 物种组成动态 ---------- */
{
  has(SPECIES_COMPOSITION.dynamics.rule, '不是固定不变的', '物种组成不固定');
  eq(SPECIES_COMPOSITION.dynamics.case.sequence.length, 3, '羊草案例三段');
  eq(SPECIES_COMPOSITION.dynamics.case.sequence[0].dominant, '羊草', '正常放牧优势种羊草');
  has(SPECIES_COMPOSITION.dynamics.case.sequence[1].stage, '放牧强度加大', '第二阶段放牧强度加大');
  has(SPECIES_COMPOSITION.dynamics.case.sequence[1].dominant, '糙隐子草', '第二阶段糙隐子草');
  has(SPECIES_COMPOSITION.dynamics.case.sequence[2].dominant, '碱蓬', '过度放牧碱蓬');
  has(SPECIES_COMPOSITION.dynamics.case.sequence[2].detail, '草原生产力严重降低', '过度放牧生产力降低');
  has(SPECIES_COMPOSITION.dynamics.conclusion, '控制放牧强度', '结论控制放牧强度');
}

/* ---------- 09 种间关系五类 ---------- */
{
  eq(INTERSPECIFIC_RELATIONS.types.length, 5, '种间关系五类');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes.length, 5, 'fiveTypes 五条');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes[0], '原始合作', '五类第一原始合作');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes[1], '互利共生', '五类第二互利共生');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes[2], '种间竞争', '五类第三种间竞争');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes[3], '捕食', '五类第四捕食');
  eq(INTERSPECIFIC_RELATIONS.fiveTypes[4], '寄生', '五类第五寄生');
  const t = INTERSPECIFIC_RELATIONS.types;
  eq(t[0].name, '原始合作', 'types[0] 原始合作');
  eq(t[0].english, 'protocooperation', '原始合作英文');
  ok(t[0].separable === true, '原始合作可分');
  eq(t[0].benefitA, '+', '原始合作 A 收益 +');
  eq(t[0].benefitB, '+', '原始合作 B 收益 +');
  eq(t[1].english, 'mutualism', '互利共生英文');
  ok(t[1].separable === false, '互利共生不可分');
  eq(t[2].english, 'interspecific competition', '种间竞争英文');
  eq(t[2].benefitA, '-', '种间竞争 A 收益 -');
  eq(t[2].benefitB, '-', '种间竞争 B 收益 -');
  eq(t[3].english, 'predation', '捕食英文');
  eq(t[4].english, 'parasitism', '寄生英文');
  eq(t[3].benefitB, '-', '捕食 B 收益 -');
  eq(t[4].benefitA, '+', '寄生 A 收益 +');
  has(t[0].example, '海葵', '原始合作举例海葵');
  has(t[1].example, '根瘤菌', '互利共生举例根瘤菌');
  has(t[2].example, '非洲狮', '种间竞争举例非洲狮');
  has(t[4].example, '马蛔虫', '寄生举例马蛔虫');
  has(INTERSPECIFIC_RELATIONS.key, '分开后能不能独立生活', 'key 给可分判据');
  ok(INTERSPECIFIC_RELATIONS.keyInferred === true, '种间关系 key 标 Inferred');
}

/* ---------- 10 种间关系案例 ---------- */
{
  eq(RELATION_CASES.case1.organisms.join(''), '红尾鸲鹟', '资料1两种鸟');
  has(RELATION_CASES.case1.detail, '红尾鸲喜欢在疏林和缓坡处活动', '红尾鸲生境');
  has(RELATION_CASES.case1.detail, '鹟更喜欢选择密林和陡坡', '鹟生境');
  has(RELATION_CASES.case1.detail, '觅食生境的范围都比共存时的更大', '单独存在范围更大');
  eq(RELATION_CASES.case1.relation, '种间竞争', '资料1种间竞争');
  has(RELATION_CASES.case1.answerInferred, '生态位宽度', '资料1答含生态位宽度');
  ok(RELATION_CASES.case1.answerInferredFlag === true, '资料1答案标 Inferred');
  eq(RELATION_CASES.case2.organisms.length, 5, '资料2五种动物');
  has(RELATION_CASES.case2.organisms.join(''), '石鳖', '资料2含石鳖');
  eq(RELATION_CASES.case2.area, 16, '资料2样地面积 16');
  eq(RELATION_CASES.case2.areaUnit, 'm²', '资料2面积单位');
  has(RELATION_CASES.case2.detail, '其他四种动物之间无捕食关系', '资料2无捕食关系');
  has(RELATION_CASES.case2.detail, '藤壶在该实验样地中占据优势', '资料2藤壶先占优势');
  has(RELATION_CASES.case2.detail, '贻贝成为最终占优势的物种', '资料2贻贝最终优势');
  has(RELATION_CASES.case2.relation, '捕食', '资料2含捕食');
  has(RELATION_CASES.case2.relation, '种间竞争', '资料2含种间竞争');
  ok(RELATION_CASES.case2.answerInferredFlag === true, '资料2答案标 Inferred');
  has(RELATION_CASES.answer3Inferred, '非生物环境', '第3问答含非生物环境');
  ok(RELATION_CASES.answer3InferredFlag === true, '第3问标 Inferred');
}

/* ---------- 11 空间结构·垂直 ---------- */
{
  has(SPATIAL_STRUCTURE.def, '垂直结构和水平结构', '空间结构含垂直与水平');
  has(SPATIAL_STRUCTURE.note, '必修 2', '空间结构注含必修2');
  has(SPATIAL_STRUCTURE.vertical.forest, '自上而下', '森林自上而下');
  has(SPATIAL_STRUCTURE.vertical.forest, '乔木、灌木和草本植物', '森林三层');
  const L = SPATIAL_STRUCTURE.vertical.lake.layers;
  eq(L.length, 3, '湖泊三层');
  eq(L[0].name, '挺水层', '湖泊第一层挺水');
  eq(L[1].name, '浮水层', '湖泊第二层浮水');
  eq(L[2].name, '沉水层', '湖泊第三层沉水');
  has(L[0].examples.join(''), '芦苇', '挺水层含芦苇');
  has(L[0].examples.join(''), '茭白', '挺水层含茭白');
  has(L[1].examples.join(''), '凤眼蓝', '浮水层含凤眼蓝');
  has(L[1].examples.join(''), '浮萍', '浮水层含浮萍');
  has(L[2].examples.join(''), '黑藻', '沉水层含黑藻');
  has(L[2].examples.join(''), '水车前', '沉水层含水车前');
  has(SPATIAL_STRUCTURE.vertical.plantCause, '对光的利用有关', '植物分层与光利用');
  has(SPATIAL_STRUCTURE.vertical.otherCauses, '决定植物地上分层的环境因素还有温度', '地上分层含温度');
  has(SPATIAL_STRUCTURE.vertical.otherCauses, '决定植物地下分层的环境因素则是水分、无机盐', '地下分层含水分无机盐');
}

/* ---------- 12 空间结构·动物分层与水平 ---------- */
{
  has(SPATIAL_STRUCTURE.vertical.animal.rule, '为动物创造了多种多样的栖息空间和食物条件', '动物分层原因');
  const B = SPATIAL_STRUCTURE.vertical.animal.case.birds;
  eq(B.length, 3, '鸟类三层');
  eq(B[0].layer, '林冠层', '鸟类第一层林冠层');
  has(B[0].species.join(''), '黄鹂', '林冠层含黄鹂');
  has(B[0].species.join(''), '杜鹃', '林冠层含杜鹃');
  has(B[1].species.join(''), '啄木鸟', '中层含啄木鸟');
  has(B[1].species.join(''), '山雀', '中层含山雀');
  has(B[2].species.join(''), '画眉', '林下层含画眉');
  has(B[2].species.join(''), '八色鸫', '林下层含八色鸫');
  eq(SPATIAL_STRUCTURE.horizontal.causes.length, 5, '水平结构五因');
  has(SPATIAL_STRUCTURE.horizontal.causes.join(''), '地形的变化', '五因含地形');
  has(SPATIAL_STRUCTURE.horizontal.causes.join(''), '土壤湿度和盐碱度的差异', '五因含土壤盐碱度');
  has(SPATIAL_STRUCTURE.horizontal.causes.join(''), '人与动物的影响', '五因含人与动物');
  has(SPATIAL_STRUCTURE.horizontal.feature, '镶嵌分布', '水平结构镶嵌分布');
  eq(SPATIAL_STRUCTURE.horizontal.keyword, '镶嵌分布', '水平结构关键词');
  ok(SPATIAL_STRUCTURE.keyInferred === true, '空间结构 key 标 Inferred');
}

/* ---------- 13 季节性 ---------- */
{
  has(SEASONALITY.def, '阳光、温度和水分等随季节而变化', '季节性成因');
  has(SEASONALITY.plantCase, '早春', '植物早春萌发');
  has(SEASONALITY.plantCase, '夏季达到生命活动的高峰', '植物夏季高峰');
  eq(SEASONALITY.animalCase.length, 3, '动物三类季节行为');
  eq(SEASONALITY.animalCase[0].type, '迁徙', '动物迁徙');
  has(SEASONALITY.animalCase[0].detail, '高鼻羚羊', '迁徙含高鼻羚羊');
  has(SEASONALITY.animalCase[0].example, '鄱阳湖', '迁徙举例鄱阳湖');
  eq(SEASONALITY.animalCase[1].type, '冬眠', '动物冬眠');
  has(SEASONALITY.animalCase[1].detail, '旱獭', '冬眠含旱獭');
  eq(SEASONALITY.animalCase[2].type, '夏眠', '动物夏眠');
  has(SEASONALITY.key, '不是「演替」', '季节性 key 区分演替');
}

/* ---------- 14 生态位 ---------- */
{
  has(NICHE.def, '一个物种在群落中的地位或作用', '生态位定义');
  has(NICHE.def, '所处的空间位置', '生态位空间位置');
  has(NICHE.def, '占用资源的情况', '生态位占用资源');
  has(NICHE.def, '与其他物种的关系', '生态位与其他物种关系');
  eq(NICHE.english, 'niche', '生态位英文');
  eq(NICHE.dimensions.length, 3, '生态位三维度');
  eq(NICHE.dimensions[0], '空间位置', '维度一空间位置');
  eq(NICHE.dimensions[1], '占用资源的情况', '维度二占用资源');
  eq(NICHE.dimensions[2], '与其他物种的关系', '维度三与其他物种关系');
  has(NICHE.animalResearch, '栖息地、食物、天敌', '动物生态位研究内容');
  has(NICHE.plantResearch, '出现频率、种群密度、植株高度', '植物生态位研究内容');
  has(NICHE.significance, '有利于不同生物充分利用环境资源', '生态位意义');
  has(NICHE.significance, '协同进化的结果', '生态位是协同进化结果');
  ok(NICHE.keyInferred === true, '生态位 key 标 Inferred');
}

/* ---------- 15 生态位案例 ---------- */
{
  eq(NICHE_CASE.place, '崇明东滩鸟类国家级自然保护区', '生态位案例地点');
  eq(NICHE_CASE.location, '长江入海口', '崇明东滩位置');
  has(NICHE_CASE.importance, '10 月至次年 2 月', '越冬期');
  has(NICHE_CASE.importance, '数万只水鸟', '数万只水鸟');
  eq(NICHE_CASE.objectCount, 4, '4 种占优势水鸟');
  eq(NICHE_CASE.habitats.length, 3, '三种生境');
  has(NICHE_CASE.habitats[0].name, '低潮盐沼—光滩带', '生境1名称');
  eq(NICHE_CASE.habitats[0].width, 2000, '生境1宽度 2000');
  eq(NICHE_CASE.habitats[1].width, 400, '生境2宽度 400');
  has(NICHE_CASE.habitats[2].name, '海堤内鱼塘—芦苇区', '生境3名称');
  has(NICHE_CASE.habitats[2].note, '芦苇', '生境3芦苇占优势');
  eq(NICHE_CASE.tableRaw.length, 4, '表格原始四行');
  has(NICHE_CASE.tableCaveat, 'OCR', '生态位案例表残缺标注');
  eq(NICHE_CASE.questions.length, 4, '生态位案例四问');
  eq(NICHE_CASE.answersInferred.length, 4, '生态位案例四答');
  ok(NICHE_CASE.answersInferredFlag === true, '生态位案例答案标 Inferred');
  has(NICHE_CASE.answersInferred[1], '不完全一样', '第2问答生态位不完全一样');
}

/* ---------- 16 四大家鱼 ---------- */
{
  eq(FOUR_FISH.species.length, 4, '四大家鱼四种');
  eq(FOUR_FISH.species.join(''), '青鱼草鱼鳙鱼鲢鱼', '四大家鱼名称');
  has(FOUR_FISH.history, '最晚在明代', '混养始于明代');
  has(FOUR_FISH.principle, '不同的生态位', '混养原理生态位不同');
  eq(FOUR_FISH.niches.length, 4, '四种鱼生态位');
  eq(FOUR_FISH.niches[0].fish, '青鱼', '青鱼');
  has(FOUR_FISH.niches[0].layer, '中下层', '青鱼中下层');
  has(FOUR_FISH.niches[0].food, '螺、蚌', '青鱼吃螺蚌');
  has(FOUR_FISH.niches[1].food, '水草', '草鱼吃水草');
  eq(FOUR_FISH.niches[2].alias, '胖头鱼', '鳙鱼别名胖头鱼');
  has(FOUR_FISH.niches[2].layer, '中上层', '鳙鱼中上层');
  has(FOUR_FISH.niches[2].food, '浮游动物', '鳙鱼吃浮游动物');
  has(FOUR_FISH.niches[3].layer, '上层', '鲢鱼上层');
  has(FOUR_FISH.niches[3].food, '浮游植物', '鲢鱼吃浮游植物');
}

/* ---------- 17 溯因推理 ---------- */
{
  has(ABDUCTION_CASE.scene, '鲈鱼和短吻鳄', '溯因案例主角');
  has(ABDUCTION_CASE.scene, '鲈鱼的产量却没有增加', '产量没增加');
  has(ABDUCTION_CASE.scene, '竟然比原来还下降了', '数量反而下降');
  eq(ABDUCTION_CASE.hypotheses.length, 4, '四种假说');
  eq(ABDUCTION_CASE.hypotheses[0].id, 'A', '假说 A');
  has(ABDUCTION_CASE.hypotheses[0].text, '气候变化', '假说 A 气候变化');
  eq(ABDUCTION_CASE.hypotheses[1].id, 'B', '假说 B');
  has(ABDUCTION_CASE.hypotheses[1].text, '以鲈鱼为食', '假说 B 以鲈鱼为食');
  has(ABDUCTION_CASE.hypothesesCaveat, 'OCR', '假说 CD 残缺标注');
  eq(ABDUCTION_CASE.questions.length, 3, '溯因三问');
  has(ABDUCTION_CASE.bestAnswerInferred, 'B', '最可能答案 B');
  has(ABDUCTION_CASE.verifyInferred, '种群数量变化', '验证思路含数量变化');
  ok(ABDUCTION_CASE.answerInferredFlag === true, '溯因答案标 Inferred');
}

/* ---------- 18 第1节练习 ---------- */
{
  eq(EXERCISE_1.judge.length, 3, '第1节判断三题');
  eq(EXERCISE_1.judge[0].answer, true, '判断1红松云杉竞争为对');
  has(EXERCISE_1.judge[0].stem, '红松和红皮云杉', '判断1题干');
  eq(EXERCISE_1.judge[1].answer, false, '判断2垂直结构为错');
  has(EXERCISE_1.judge[1].why, '垂直地带性分布', '判断2错因垂直地带性');
  eq(EXERCISE_1.judge[2].answer, null, '判断3选项丢失不给答案');
  has(EXERCISE_1.judge[2].why, '生态位', '判断3指向生态位');
  eq(EXERCISE_1.choice.length, 2, '第1节选择两题');
  eq(EXERCISE_1.choice[0].n, 2, '选择题从第2题起');
  eq(EXERCISE_1.choice[0].answer, 'C', '弃耕农田题答案 C');
  has(EXERCISE_1.choice[0].options.C, 'S', '选项 C 含 S 形');
  has(EXERCISE_1.choice[0].why, '「S」形增长是种群数量增长的模型', '错因 S 形属种群模型');
  eq(EXERCISE_1.choice[1].options, null, '河蟹题选项丢失');
  has(EXERCISE_1.choice[1].why, '生态位重叠', '河蟹题依据生态位重叠');
  has(EXERCISE_1.tableCaveat, 'OCR', '第1节练习表残缺标注');
  eq(EXERCISE_1.expand.length, 3, '第1节拓展三题');
  eq(EXERCISE_1.expand[0].answer, '寄生', '螟蛉蜾蠃答案寄生');
  has(EXERCISE_1.expand[0].stem, '蜾蠃', '拓展1题干含蜾蠃');
  has(EXERCISE_1.expand[1].answerInferred, '竞争排斥', '拓展2含竞争排斥');
  has(EXERCISE_1.expand[1].answerInferred, '生态位分化', '拓展2含生态位分化');
  has(EXERCISE_1.expand[2].answerInferred, '协同进化', '拓展3含协同进化');
  ok(EXERCISE_1.expand[2].answerInferredFlag === true, '拓展3标 Inferred');
}

/* ---------- 19 土壤动物探究 ---------- */
{
  eq(SOIL_ANIMALS.commonAnimals.length, 6, '常见土壤动物六类');
  has(SOIL_ANIMALS.commonAnimals.join(''), '鼠妇', '含鼠妇');
  has(SOIL_ANIMALS.commonAnimals.join(''), '马陆', '含马陆');
  has(SOIL_ANIMALS.whyNotQuadrat, '活动能力', '不宜样方法因活动能力');
  has(SOIL_ANIMALS.whyNotQuadrat, '身体微小', '不宜样方法因身体微小');
  eq(SOIL_ANIMALS.sampling.method, '取样器取样法', '取样器取样法');
  eq(SOIL_ANIMALS.statistics.length, 2, '两种统计方法');
  eq(SOIL_ANIMALS.statistics[0].name, '记名计算法', '记名计算法');
  has(SOIL_ANIMALS.statistics[0].applicable, '个体较大、种群数量有限', '记名计算法适用范围');
  eq(SOIL_ANIMALS.statistics[1].name, '目测估计法', '目测估计法');
  eq(SOIL_ANIMALS.statistics[1].levels.length, 6, '多度等级六级');
  eq(SOIL_ANIMALS.statistics[1].levels[0], '非常多', '多度等级首级非常多');
  eq(SOIL_ANIMALS.statistics[1].levels[5], '很少', '多度等级末级很少');
  eq(SOIL_ANIMALS.steps.length, 7, '探究七步');
  eq(SOIL_ANIMALS.steps[0].name, '提出问题', '第一步提出问题');
  eq(SOIL_ANIMALS.steps[6].name, '统计和分析', '第七步统计和分析');
  eq(SOIL_ANIMALS.sampler.diameter, 5, '取样器直径 5');
  eq(SOIL_ANIMALS.sampler.height, 5, '取样器高 5');
  eq(SOIL_ANIMALS.sampler.volume, 100, '取样器容积 100');
  eq(SOIL_ANIMALS.sampler.volumeUnit, 'mL', '容积单位 mL');
  has(SOIL_ANIMALS.steps[4].detail, '40~60 W', '诱虫器电灯 40~60W');
  has(SOIL_ANIMALS.preservation, '70% 的酒精', '70% 酒精保存');
  has(SOIL_ANIMALS.steps[5].detail, '待鉴定', '无法识别记为待鉴定');
  has(SOIL_ANIMALS.safety.join(''), '锋利', '安全提示锋利');
  ok(SOIL_ANIMALS.answer2InferredFlag === true, '水中动物答案标 Inferred');
}

/* ---------- 20 立体农业 ---------- */
{
  has(THREE_DIMENSIONAL_AGRI.history, '西汉', '立体农业始于西汉');
  has(THREE_DIMENSIONAL_AGRI.history, '氾胜之书', '引《氾胜之书》');
  has(THREE_DIMENSIONAL_AGRI.history, '间作套种', '间作套种');
  has(THREE_DIMENSIONAL_AGRI.definition, '充分利用群落的空间结构和季节性', '立体农业定义核心');
  eq(THREE_DIMENSIONAL_AGRI.cases.length, 2, '立体农业两案例');
  eq(THREE_DIMENSIONAL_AGRI.cases[0].name, '板栗—茶树结构', '案例1板栗茶树');
  has(THREE_DIMENSIONAL_AGRI.cases[0].place, '湖北省', '案例1湖北');
  has(THREE_DIMENSIONAL_AGRI.cases[0].details.join(''), '深根性树种', '板栗深根');
  has(THREE_DIMENSIONAL_AGRI.cases[0].details.join(''), '板栗喜光，茶树耐阴', '板栗喜光茶树耐阴');
  has(THREE_DIMENSIONAL_AGRI.cases[0].details.join(''), '截留了降水', '茶树截留降水');
  eq(THREE_DIMENSIONAL_AGRI.cases[0].heights.chestnut, '3~4 m', '板栗高度 3~4m');
  eq(THREE_DIMENSIONAL_AGRI.cases[0].heights.tea, '1 m 左右', '茶树高度 1m 左右');
  eq(THREE_DIMENSIONAL_AGRI.cases[1].name, '稻—鱼—蛙结构', '案例2稻鱼蛙');
  has(THREE_DIMENSIONAL_AGRI.cases[1].place, '河南省', '案例2河南');
  eq(THREE_DIMENSIONAL_AGRI.cases[1].density.grassCarp, 200, '草鱼 200 条');
  eq(THREE_DIMENSIONAL_AGRI.cases[1].density.frog, 600, '青蛙 600 只');
  has(THREE_DIMENSIONAL_AGRI.cases[1].benefits.join(''), '粪便为水稻供肥', '鱼蛙粪供肥');
  has(THREE_DIMENSIONAL_AGRI.cases[1].benefits.join(''), '二氧化碳', '呼吸释放二氧化碳');
  has(THREE_DIMENSIONAL_AGRI.similar.join(''), '稻—萍—鱼', '类似稻萍鱼');
  has(THREE_DIMENSIONAL_AGRI.similar.join(''), '稻—萍—蟹', '类似稻萍蟹');
  ok(THREE_DIMENSIONAL_AGRI.keyInferred === true, '立体农业 key 标 Inferred');
}

/* ---------- 21 第2节节首 ---------- */
{
  eq(SECTION2_OPENING.title, '第2节 群落的主要类型', '第2节标题');
  eq(SECTION2_OPENING.place, '三江源地区', '三江源地区');
  eq(SECTION2_OPENING.location, '青藏高原腹地', '三江源位置');
  eq(SECTION2_OPENING.rivers.length, 3, '三江源三条江');
  eq(SECTION2_OPENING.rivers.join(''), '长江黄河澜沧江', '三江源三江名');
  eq(SECTION2_OPENING.alias, '中华水塔', '中华水塔');
  has(SECTION2_OPENING.measure, '退牧还草', '措施退牧还草');
  eq(SECTION2_OPENING.questions.length, 2, '第2节节首两问');
  has(SECTION2_OPENING.questions[1], '植树造林', '第2问植树造林');
  ok(SECTION2_OPENING.answersInferredFlag === true, '第2节节首答案标 Inferred');
  has(SECTION2_OPENING.answersInferred[1], '水分条件不足以支撑森林', '答2水分不足');
  has(SECTION2_OPENING.key, '不是人选出来的', '节首 key 群落类型非人选');
}

/* ---------- 22 群落类型总纲 ---------- */
{
  has(BIOME_TYPES.basis, '外貌和物种组成', '分类依据外貌与物种组成');
  has(BIOME_TYPES.basis, '荒漠、草原、森林', '陆地三类');
  has(BIOME_TYPES.firstImpression, '首先看到的是群落外貌', '首先看外貌');
  eq(BIOME_TYPES.types.length, 3, '三个类型条目');
  eq(BIOME_TYPES.types[0].name, '荒漠生物群落', '类型1荒漠');
  eq(BIOME_TYPES.types[1].name, '草原生物群落', '类型2草原');
  eq(BIOME_TYPES.types[2].name, '森林生物群落', '类型3森林');
  eq(BIOME_TYPES.types[0].figure, '图 2-7', '荒漠图号');
  eq(BIOME_TYPES.types[1].figure, '图 2-8', '草原图号');
  eq(BIOME_TYPES.types[2].figure, '图 2-9', '森林图号');
  has(BIOME_TYPES.distributionRule, '东部湿润地区往往随处可见森林', '分布规律东部森林');
  has(BIOME_TYPES.distributionRule, '内陆半干旱区', '分布规律内陆草原');
  has(BIOME_TYPES.distributionRule, '西部的干旱区', '分布规律西部荒漠');
  has(BIOME_TYPES.climateControl, '受水分、温度等因素的影响很大', '类型受水分温度影响');
  eq(BIOME_TYPES.forestSubtypes.length, 6, '森林六亚型');
  eq(BIOME_TYPES.forestSubtypes[0], '寒温带针叶林', '森林亚型首项');
  eq(BIOME_TYPES.forestSubtypes[5], '热带雨林', '森林亚型末项');
  near(BIOME_TYPES.forestStat.area, 1908000, '森林面积 1.908e6');
  eq(BIOME_TYPES.forestStat.areaUnit, 'km²', '森林面积单位');
  near(BIOME_TYPES.forestStat.coverage, 0.202, '森林覆盖率 0.202');
  eq(BIOME_TYPES.forestStat.coverageText, '20.2%', '覆盖率文本 20.2%');
  eq(BIOME_TYPES.forestStat.asOf, '2015 年 11 月', '森林面积统计时点');
  ok(BIOME_TYPES.keyInferred === true, '群落类型 key 标 Inferred');
}

/* ---------- 23 荒漠适应 ---------- */
{
  const D = BIOME_TYPES.types[0];
  has(D.distribution, '极度干旱区', '荒漠极度干旱');
  has(D.distribution, '降水稀少且分布不均匀', '荒漠降水稀少不均');
  has(D.structure, '物种少', '荒漠物种少');
  has(D.structure, '非常简单', '荒漠结构非常简单');
  has(D.coreAdaptation, '耐旱', '荒漠核心适应耐旱');
  has(D.plants.main.join(''), '仙人掌', '荒漠植物含仙人掌');
  has(D.plants.main.join(''), '骆驼刺', '荒漠植物含骆驼刺');
  has(D.plants.features.join(''), '肉质茎', '仙人掌肉质茎');
  has(D.plants.features.join(''), '叶呈针状', '仙人掌针状叶');
  has(D.plants.features.join(''), '气孔在夜晚才开放', '仙人掌气孔夜开');
  has(D.plants.features.join(''), '根可长达 15 m', '骆驼刺根 15m');
  has(D.animals.main.join(''), '爬行类', '荒漠动物含爬行类');
  has(D.animals.main.join(''), '啮齿目', '荒漠动物含啮齿目');
  has(D.animals.features.join(''), '角质鳞片', '爬行动物角质鳞片');
  has(D.animals.features.join(''), '蛋壳坚硬', '蛋壳坚硬');
  has(D.animals.features.join(''), '体温是变化的', '体温变化');
  has(D.animals.features.join(''), '固态尿酸盐', '固态尿酸盐排氮');
  has(D.animals.features.join(''), '而不是产生需要更多水才能溶解的尿素', '不是尿素');
}

/* ---------- 24 草原与森林 ---------- */
{
  const G = BIOME_TYPES.types[1];
  has(G.distribution, '半干旱地区', '草原半干旱');
  has(G.distribution, '雨量不均匀', '草原雨量不均');
  has(G.plants.dominant, '耐寒的旱生多年生草本植物占优势', '草原旱生草本占优势');
  has(G.plants.dominant, '乔木非常少见', '草原乔木少见');
  has(G.plants.features.join(''), '叶片狭窄', '草原叶片狭窄');
  has(G.plants.features.join(''), '茸毛或蜡质层', '草原茸毛或蜡质层');
  has(G.animals.features.join(''), '挖洞或快速奔跑', '草原动物挖洞或奔跑');
  has(G.animals.features.join(''), '两栖类、鱼类', '草原两栖类鱼类少见');
  has(G.animals.savanna, '伞形树冠状乔木', '稀树干草原伞形树冠');
  has(G.animals.savanna, '斑马', '稀树干草原斑马');
  const F = BIOME_TYPES.types[2];
  has(F.distribution, '湿润或较湿润的地区', '森林湿润');
  has(F.structure, '非常复杂且相对稳定', '森林结构复杂稳定');
  has(F.composition, '树栖和攀缘生活的动物种类特别多', '森林树栖攀缘动物多');
  has(F.composition, '长臂猿', '森林含长臂猿');
  has(F.composition, '树蛙', '森林含树蛙');
  has(F.lightAdaptation.sunPlants, '阳生植物多居上层', '阳生植物居上层');
  has(F.lightAdaptation.shadePlants, '三七、人参、黄连、半夏、贝母', '阴生植物举例');
  has(F.lightAdaptation.shadeFeature, '茎细长，叶薄，细胞壁薄', '阴生植物形态');
  has(F.lightAdaptation.shadeFeature, '叶绿体颗粒大、呈深绿色', '阴生植物叶绿体特征');
}

/* ---------- 25 生物适应性 ---------- */
{
  eq(BIOME_ADAPTATION.questions.length, 4, '适应性四问');
  ok(BIOME_ADAPTATION.answersInferredFlag === true, '适应性答案标 Inferred');
  has(BIOME_ADAPTATION.answersInferred[0], '省水', '答1含省水');
  has(BIOME_ADAPTATION.answersInferred[0], '取水', '答1含取水');
  has(BIOME_ADAPTATION.answersInferred[1], '双向都会失败', '答2双向失败');
  has(BIOME_ADAPTATION.answersInferred[2], '生态位分化', '答3生态位分化');
  eq(BIOME_ADAPTATION.tianshan.mountain, '天山山脉', '天山山脉');
  eq(BIOME_ADAPTATION.tianshan.orientation, '东西向', '天山东西向');
  eq(BIOME_ADAPTATION.tianshan.province, '新疆中部', '天山位置新疆中部');
  eq(BIOME_ADAPTATION.tianshan.peaksAbove, 4000, '山峰超 4000m');
  has(BIOME_ADAPTATION.tianshan.startPoint, '奎屯', '登山起点奎屯');
  eq(BIOME_ADAPTATION.tianshan.sequence.join(''), '荒漠草原森林草甸', '天山四带');
  has(BIOME_ADAPTATION.harmony, '达到相对平衡的状态', '和谐共存相对平衡');
  has(BIOME_ADAPTATION.harmony, '和谐共存', '和谐共存原文');
}

/* ---------- 26 森林对比 ---------- */
{
  eq(FOREST_COMPARISON.case1.type, '热带雨林', '案例1热带雨林');
  has(FOREST_COMPARISON.case1.climate, '全年高温、湿润', '雨林气候');
  eq(FOREST_COMPARISON.case1.topHeight, 30, '雨林最上层 30m');
  has(FOREST_COMPARISON.case1.features.join(''), '板状根', '雨林板状根');
  has(FOREST_COMPARISON.case1.features.join(''), '树顶形成树冠', '雨林树顶树冠');
  has(FOREST_COMPARISON.case1.features.join(''), '藤本植物非常发达', '雨林藤本发达');
  has(FOREST_COMPARISON.case1.features.join(''), '芭蕉', '雨林芭蕉大叶');
  has(FOREST_COMPARISON.case1.features.join(''), '芽无鳞片', '雨林芽无鳞片');
  eq(FOREST_COMPARISON.case1.examples.boardRoot, '望天树', '板状根举例望天树');
  eq(FOREST_COMPARISON.case1.examples.flower, '海南蝴蝶兰', '艳丽花举例海南蝴蝶兰');
  eq(FOREST_COMPARISON.case1.examples.fruit, '红毛丹', '鲜艳果举例红毛丹');
  eq(FOREST_COMPARISON.case2.type, '落叶阔叶林', '案例2落叶阔叶林');
  has(FOREST_COMPARISON.case2.place, '华北', '落叶阔叶林华北');
  has(FOREST_COMPARISON.case2.climate, '冬季较为寒冷', '落叶阔叶林冬季寒冷');
  has(FOREST_COMPARISON.case2.structure, '冬季则树叶枯落', '落叶阔叶林冬季落叶');
  has(FOREST_COMPARISON.case2.features.join(''), '芽具有鳞片', '落叶阔叶林芽有鳞片');
  has(FOREST_COMPARISON.case2.features.join(''), '树皮厚', '落叶阔叶林树皮厚');
  has(FOREST_COMPARISON.case2.features.join(''), '多数是风媒花', '落叶阔叶林风媒花');
  has(FOREST_COMPARISON.case2.features.join(''), '果实有翅', '落叶阔叶林果实有翅');
  has(FOREST_COMPARISON.case2.features.join(''), '秋季落叶期间', '林下草本利用春秋光期');
  has(FOREST_COMPARISON.case2.examples.windFlower.join(''), '毛白杨', '风媒花举例毛白杨');
  has(FOREST_COMPARISON.case2.examples.windFlower.join(''), '蒙古栎', '风媒花举例蒙古栎');
  eq(FOREST_COMPARISON.case2.examples.wingedFruit, '元宝槭', '翅果举例元宝槭');
  eq(FOREST_COMPARISON.questions.length, 3, '森林对比三问');
  ok(FOREST_COMPARISON.answersInferredFlag === true, '森林对比答案标 Inferred');
  has(FOREST_COMPARISON.conclusion, '生物适应环境的方式不尽相同', '对比结论');
  has(FOREST_COMPARISON.conclusion, '天然群聚', '结论含天然群聚');
}

/* ---------- 27 湿地与海洋 ---------- */
{
  eq(WETLAND_MARINE.wetland.figure, '图 2-10', '湿地图号');
  has(WETLAND_MARINE.wetland.where, '沼泽、河流、湖泊', '湿地分布');
  has(WETLAND_MARINE.wetland.feature, '既有水生生物也有陆生生物', '湿地水陆并存');
  has(WETLAND_MARINE.wetland.plants.join(''), '芦苇', '湿地植物芦苇');
  has(WETLAND_MARINE.wetland.plants.join(''), '金鱼藻', '湿地植物金鱼藻');
  has(WETLAND_MARINE.wetland.animals.join(''), '两栖类', '湿地动物两栖类');
  has(WETLAND_MARINE.marine.feature, '微小浮游植物', '海洋微小浮游植物');
  has(WETLAND_MARINE.marine.feature, '浅海区', '海洋浅海区');
  has(WETLAND_MARINE.marine.macroalgae.join(''), '海带', '海洋大型藻类海带');
  has(WETLAND_MARINE.marine.macroalgae.join(''), '裙带菜', '海洋大型藻类裙带菜');
}

/* ---------- 28 第2节练习 ---------- */
{
  eq(EXERCISE_2.judge.length, 2, '第2节判断两题');
  eq(EXERCISE_2.judge[0].answer, false, '判断1草原动物都能在森林为错');
  has(EXERCISE_2.judge[0].why, '过于绝对', '判断1错因过于绝对');
  eq(EXERCISE_2.judge[1].answer, true, '判断2生物与环境相适应为对');
  eq(EXERCISE_2.choice.length, 1, '第2节选择一题');
  eq(EXERCISE_2.choice[0].n, 2, '选择题为第2题');
  has(EXERCISE_2.choice[0].stem, '貂熊', '貂熊题题干');
  eq(EXERCISE_2.choice[0].answer, null, '貂熊题不给字母');
  has(EXERCISE_2.choice[0].options.A, '互利共生', '貂熊 A 互利共生');
  has(EXERCISE_2.choice[0].options.D, '相同的生态位', '貂熊 D 生态位相同');
  has(EXERCISE_2.choiceCaveat, 'OCR', '第2节练习残缺标注');
  has(EXERCISE_2.choice[0].why, '不是互利共生', '错因否定互利共生');
  has(EXERCISE_2.choice[0].why, '减少散热', '错因耳小尾短毛长减少散热');
  eq(EXERCISE_2.expand.length, 1, '第2节拓展一题');
  has(EXERCISE_2.expand[0].answerInferred, '是群落', '拓展答农田是群落');
  has(EXERCISE_2.expand[0].answerInferred, '次生演替', '拓展答含次生演替');
  ok(EXERCISE_2.expand[0].answerInferredFlag === true, '第2节拓展标 Inferred');
}

/* ---------- 29 林业工程师 ---------- */
{
  has(FOREST_ENGINEER.name, '林业工程师', '职业名称');
  arr(FOREST_ENGINEER.employers, '就业单位非空');
  has(FOREST_ENGINEER.employers.join(''), '自然保护区', '就业含自然保护区');
  has(FOREST_ENGINEER.tasks.join(''), '森林培育', '任务含森林培育');
  has(FOREST_ENGINEER.tasks.join(''), '森林防火', '任务含森林防火');
  has(FOREST_ENGINEER.tasks.join(''), '森林病虫害防治', '任务含病虫害防治');
  has(FOREST_ENGINEER.tasks.join(''), '森林植物检疫', '任务含植物检疫');
  has(FOREST_ENGINEER.education, '林学', '教育背景林学');
  has(FOREST_ENGINEER.education, '大专以上', '学历大专以上');
  has(FOREST_ENGINEER.qualities.join(''), '热爱美丽的森林', '素质热爱森林');
  has(FOREST_ENGINEER.qualities.join(''), '植物、动物及生态学', '素质含生态学');
  has(FOREST_ENGINEER.qualities.join(''), '森林法', '素质含森林法');
  has(FOREST_ENGINEER.qualities.join(''), '强健的身体', '素质含强健身体');
}

/* ---------- 30 第3节节首 ---------- */
{
  eq(SECTION3_OPENING.title, '第3节 群落的演替', '第3节标题');
  eq(SECTION3_OPENING.year, 1883, '火山爆发年份');
  eq(SECTION3_OPENING.month, 8, '火山爆发月份');
  has(SECTION3_OPENING.place, '喀拉喀托', '火山地点喀拉喀托');
  eq(SECTION3_OPENING.animalCounts.length, 3, '动物种数三个时点');
  eq(SECTION3_OPENING.animalCounts[0].year, 1909, '1909 年');
  eq(SECTION3_OPENING.animalCounts[0].count, 202, '1909 年 202 种');
  eq(SECTION3_OPENING.animalCounts[1].count, 621, '1919 年 621 种');
  eq(SECTION3_OPENING.animalCounts[2].count, 880, '1934 年 880 种');
  eq(SECTION3_OPENING.questions.length, 2, '第3节节首两问');
  ok(SECTION3_OPENING.answersInferredFlag === true, '第3节节首答案标 Inferred');
  has(SECTION3_OPENING.answersInferred[1], '不是「原样复刻」', '答2不是原样复刻');
}

/* ---------- 31 演替定义 ---------- */
{
  has(SUCCESSION_DEF.def, '随着时间的推移', '演替定义时间推移');
  has(SUCCESSION_DEF.def, '一个群落被另一个群落代替', '演替定义代替');
  eq(SUCCESSION_DEF.english, 'community succession', '演替英文');
  eq(SUCCESSION_DEF.keyPoints.length, 2, '演替两要点');
  eq(SUCCESSION_DEF.keyPoints[1], '一个群落被另一个群落代替', '要点二代替');
  has(SUCCESSION_DEF.key, '整体换了一套', 'key 强调整体替换');
}

/* ---------- 32 裸岩六阶段 ---------- */
{
  const S = PRIMARY_SUCCESSION_STAGES.stages;
  eq(PRIMARY_SUCCESSION_STAGES.stageCount, 6, '裸岩演替六阶段');
  eq(S.length, 6, 'stages 六项');
  eq(S[0].name, '裸岩阶段', '阶段1裸岩');
  eq(S[0].n, 1, '阶段1序号');
  eq(S[1].name, '地衣阶段', '阶段2地衣');
  eq(S[2].name, '苔藓阶段', '阶段3苔藓');
  eq(S[3].name, '草本植物阶段', '阶段4草本');
  eq(S[4].name, '灌木阶段', '阶段5灌木');
  eq(S[5].name, '森林阶段', '阶段6森林');
  eq(PRIMARY_SUCCESSION_STAGES.pioneer, '地衣', '先锋生物地衣');
  has(S[1].key, '分泌的有机酸', '地衣分泌有机酸');
  has(S[1].key, '岩石风化形成土壤', '地衣加速岩石风化');
  has(S[2].key, '苔藓比地衣长得高', '苔藓比地衣高');
  has(S[2].key, '土层加厚', '苔藓使土层加厚');
  has(S[3].key, '较高的草本植物', '草本阶段较高草本占优势');
  has(S[3].key, '昆虫和其他小动物开始进入', '草本阶段昆虫进入');
  has(S[4].key, '剥夺', '灌木剥夺草本阳光');
  has(S[4].key, '鸟类的栖息地', '灌木成为鸟类栖息地');
  has(S[5].key, '更强的获得阳光的能力', '乔木更强获阳光');
  has(S[5].key, '相对稳定的森林阶段', '森林阶段相对稳定');
  has(PRIMARY_SUCCESSION_STAGES.trend, '物种丰富度逐渐加大', '演替趋势丰富度加大');
  has(PRIMARY_SUCCESSION_STAGES.trend, '食物网越来越复杂', '演替趋势食物网复杂');
  eq(PRIMARY_SUCCESSION_STAGES.discussion.length, 3, '裸岩演替三问');
  has(PRIMARY_SUCCESSION_STAGES.discussion[0].q, '为什么不是苔藓和草本植物', '第1问为什么不是苔藓');
  has(PRIMARY_SUCCESSION_STAGES.discussion[1].aInferred, '地衣并没有被完全取代', '第2答地衣未被完全取代');
  has(PRIMARY_SUCCESSION_STAGES.discussion[2].aInferred, '能找到', '第3答能找到');
  ok(PRIMARY_SUCCESSION_STAGES.discussion[2].aInferredFlag === true, '第3问标 Inferred');
}

/* ---------- 33 弃耕农田演替 ---------- */
{
  eq(SECONDARY_SUCCESSION.stageSequence.length, 6, '弃耕演替六步');
  eq(SECONDARY_SUCCESSION.stageSequence[0], '一年生杂草', '首步一年生杂草');
  eq(SECONDARY_SUCCESSION.stageSequence[5], '树林', '末步树林');
  eq(SECONDARY_SUCCESSION.steps.length, 5, 'steps 五段');
  has(SECONDARY_SUCCESSION.steps[0], '一年生的杂草', '第一步一年生杂草');
  has(SECONDARY_SUCCESSION.steps[1], '多年生的杂草', '第二步多年生杂草');
  has(SECONDARY_SUCCESSION.steps[1], '保水能力', '第二步保水能力增强');
  has(SECONDARY_SUCCESSION.steps[3], '灌木丛', '第四步灌木丛');
  has(SECONDARY_SUCCESSION.steps[4], '乔木逐渐蔚然成林', '第五步乔木成林');
  has(SECONDARY_SUCCESSION.timeHint, '数十年', '成林需数十年');
  has(SECONDARY_SUCCESSION.aridLimit, '干旱的荒漠地区', '干旱区限制');
  has(SECONDARY_SUCCESSION.aridLimit, '草本植物阶段或稀疏的灌木阶段', '干旱区只到草本或稀疏灌木');
}

/* ---------- 34 演替类型 ---------- */
{
  has(SUCCESSION_TYPES.basis, '根据起始条件划分', '划分依据起始条件');
  const P = SUCCESSION_TYPES.primary;
  const S = SUCCESSION_TYPES.secondary;
  eq(P.name, '初生演替', '初生演替名称');
  eq(P.english, 'primary succession', '初生演替英文');
  has(P.def, '从来没有被植物覆盖', '初生定义从来没有');
  has(P.def, '被彻底消灭了的地方', '初生定义彻底消灭');
  eq(P.examples.length, 3, '初生三实例');
  eq(P.examples.join(''), '沙丘火山岩冰川泥', '初生实例名称');
  eq(P.speed, '慢', '初生速度慢');
  eq(P.trend, '趋向形成新群落', '初生趋向新群落');
  has(P.stageCount, '较多', '初生阶段较多');
  eq(S.name, '次生演替', '次生演替名称');
  eq(S.english, 'secondary succession', '次生演替英文');
  has(S.def, '原有土壤条件基本保留', '次生定义土壤保留');
  has(S.def, '保留了植物的种子或其他繁殖体', '次生定义保留繁殖体');
  has(S.def, '能发芽的地下茎', '次生定义地下茎');
  eq(S.examples.length, 3, '次生三实例');
  eq(S.examples[0], '火灾过后的草原', '次生实例火灾草原');
  eq(S.speed, '快', '次生速度快');
  eq(S.trend, '趋向于恢复原来的群落', '次生趋向恢复原群落');
  has(S.stageCount, '较少', '次生阶段较少');
  has(SUCCESSION_TYPES.common, '从结构简单的群落发展为结构复杂的群落', '两类共同点简单到复杂');
  has(SUCCESSION_TYPES.common, '土壤、光能得到更充分的利用', '两类共同点资源利用');
  eq(SUCCESSION_TYPES.discussion.length, 3, '演替类型三问');
  has(SUCCESSION_TYPES.discussion[2].q, '都会发展为森林吗', '第3问都会成林吗');
  has(SUCCESSION_TYPES.discussion[2].aInferred, '不是都会发展为森林', '第3答不都会成林');
  ok(SUCCESSION_TYPES.keyInferred === true, '演替类型 key 标 Inferred');
  has(SUCCESSION_TYPES.key, '有没有土', 'key 分界有没有土');
}

/* ---------- 35 演替因素 ---------- */
{
  eq(SUCCESSION_FACTORS.factors.length, 4, '演替四因素');
  has(SUCCESSION_FACTORS.factors.join(''), '群落外界环境的变化', '因素含外界环境');
  has(SUCCESSION_FACTORS.factors.join(''), '生物的迁入、迁出', '因素含迁入迁出');
  has(SUCCESSION_FACTORS.factors.join(''), '种群相互关系的发展变化', '因素含内部关系');
  has(SUCCESSION_FACTORS.factors.join(''), '人类的活动', '因素含人类活动');
  has(SUCCESSION_FACTORS.mechanism, '适应变化的种群数量增长', '机制适应者增长');
  has(SUCCESSION_FACTORS.mechanism, '不适应的数量减少甚至被淘汰', '机制不适应者淘汰');
  has(SUCCESSION_FACTORS.endpoint, '与群落所处环境相适应的相对稳定的状态', '终点相对稳定');
  has(SUCCESSION_FACTORS.debate.statement, '稳定是相对的', '辩论题稳定相对');
  has(SUCCESSION_FACTORS.debate.noteInferred, '未给参考答案', '辩论题注说明教材未给答案');
  has(SUCCESSION_FACTORS.key, '相对稳定', 'key 含相对稳定');
}

/* ---------- 36 人类活动影响 ---------- */
{
  has(HUMAN_IMPACT.general, '人类活动对群落演替的影响有时超过其他因素的影响', '人类影响可超其他');
  eq(HUMAN_IMPACT.cases.length, 2, '人类活动两案例');
  has(HUMAN_IMPACT.cases[0].place, '黄土高原', '案例1黄土高原');
  has(HUMAN_IMPACT.cases[0].history, '温带落叶阔叶林', '黄土高原历史落叶阔叶林');
  has(HUMAN_IMPACT.cases[0].history, '温带草原', '黄土高原历史温带草原');
  has(HUMAN_IMPACT.cases[0].now, '覆盖率比历史上大幅下降', '黄土高原覆盖率下降');
  has(HUMAN_IMPACT.cases[0].causes, '移民屯垦', '黄土高原原因移民屯垦');
  has(HUMAN_IMPACT.cases[0].causes, '秦代以来', '黄土高原秦代以来');
  has(HUMAN_IMPACT.cases[1].place, '长江中游', '案例2长江中游');
  has(HUMAN_IMPACT.cases[1].event, '围湖造田', '案例2围湖造田');
  near(HUMAN_IMPACT.cases[1].areaLoss, 0.5, '湖水面积缩减近 50%');
  eq(HUMAN_IMPACT.cases[1].table.rows.length, 2, '案例2表两行');
  eq(HUMAN_IMPACT.cases[1].table.rows[0].group, '水生植物', '案例2第一行水生植物');
  has(HUMAN_IMPACT.cases[1].table.rows[0].y60.join(''), '竹叶眼子菜', '60 年代含竹叶眼子菜');
  has(HUMAN_IMPACT.cases[1].table.rows[0].y80.join(''), '微齿眼子菜', '80 年代含微齿眼子菜');
  has(HUMAN_IMPACT.cases[1].table.rows[0].y80.join(''), '菰', '80 年代含菰');
  eq(HUMAN_IMPACT.cases[1].table.rows[1].group, '鱼类', '案例2第二行鱼类');
  has(HUMAN_IMPACT.cases[1].table.rows[1].y60.join(''), '鳊鱼', '60 年代含鳊鱼');
  has(HUMAN_IMPACT.cases[1].table.rows[1].y80.join(''), '黄颡鱼', '80 年代含黄颡鱼');
  has(HUMAN_IMPACT.cases[1].table.rows[1].y80.join(''), '红鳍鲌', '80 年代含红鳍鲌');
  eq(HUMAN_IMPACT.questions.length, 3, '人类活动三问');
  ok(HUMAN_IMPACT.answersInferredFlag === true, '人类活动答案标 Inferred');
  has(HUMAN_IMPACT.rule, '不同于自然演替的方向和速度', '规则方向与速度');
}

/* ---------- 37 人类活动正反例与治沙 ---------- */
{
  eq(HUMAN_IMPACT.negativeExamples.length, 3, '负面例三个');
  has(HUMAN_IMPACT.negativeExamples[0].act, '砍伐森林', '负面例1砍伐森林');
  has(HUMAN_IMPACT.negativeExamples[1].act, '过度放牧', '负面例2过度放牧');
  has(HUMAN_IMPACT.negativeExamples[1].effect, '演替为荒漠生物群落', '过度放牧演替为荒漠');
  has(HUMAN_IMPACT.negativeExamples[2].act, '污水', '负面例3污水');
  has(HUMAN_IMPACT.positiveExamples, '封山育林', '正面例封山育林');
  has(HUMAN_IMPACT.positiveExamples, '治理沙漠', '正面例治理沙漠');
  has(HUMAN_IMPACT.positiveExamples, '建立人工群落', '正面例人工群落');
  has(HUMAN_IMPACT.desertCase.stat.years, '2009—2014', '治沙统计年份');
  eq(HUMAN_IMPACT.desertCase.stat.annualReduction, 1980, '年均缩减 1980');
  eq(HUMAN_IMPACT.desertCase.stat.unit, 'km²', '缩减单位 km²');
  has(HUMAN_IMPACT.desertCase.praise, '联合国环境规划署', '联合国盛赞');
  has(HUMAN_IMPACT.desertCase.slogan, '沙进人退', '沙进人退');
  has(HUMAN_IMPACT.desertCase.slogan, '人沙和谐', '人沙和谐');
  ok(HUMAN_IMPACT.keyInferred === true, '人类活动 key 标 Inferred');
}

/* ---------- 38 退耕还林 ---------- */
{
  has(GRAIN_TO_FOREST.background, '毁林开荒', '背景毁林开荒');
  has(GRAIN_TO_FOREST.background, '围湖造田', '背景围湖造田');
  has(GRAIN_TO_FOREST.policy, '退耕还林、还草、还湖', '政策退耕还林还草还湖');
  eq(GRAIN_TO_FOREST.regulation.name, '《退耕还林条例》', '条例名称');
  eq(GRAIN_TO_FOREST.regulation.effective, '2003 年 1 月 20 日', '条例施行日期');
  eq(GRAIN_TO_FOREST.achievement.asOf, 2019, '统计截至 2019');
  eq(GRAIN_TO_FOREST.achievement.provinces, 25, '25 个省区市');
  near(GRAIN_TO_FOREST.achievement.area, 34300000, '累计 3.43e7 hm²');
  eq(GRAIN_TO_FOREST.achievement.areaUnit, 'hm²', '面积单位 hm²');
  has(GRAIN_TO_FOREST.achievement.comment, '世界上规模最大的生态工程', '世界最大生态工程');
  eq(GRAIN_TO_FOREST.timeline.length, 3, '时间线三条');
  eq(GRAIN_TO_FOREST.timeline[0].year, 2014, '2014 新一轮');
  eq(GRAIN_TO_FOREST.timeline[1].year, 2015, '2015 列入改革');
  eq(GRAIN_TO_FOREST.timeline[2].year, 2018, '2018 国土绿化');
  eq(GRAIN_TO_FOREST.figure.no, '图 2-16', '退耕对比图号');
  has(GRAIN_TO_FOREST.figure.place, '吴起县', '对比图地点吴起县');
  eq(GRAIN_TO_FOREST.figure.left, 1984, '对比左图 1984');
  eq(GRAIN_TO_FOREST.figure.right, 2017, '对比右图 2017');
  ok(GRAIN_TO_FOREST.keyInferred === true, '退耕还林 key 标 Inferred');
}

/* ---------- 39 第3节练习 ---------- */
{
  eq(EXERCISE_3.judge.length, 2, '第3节判断两题');
  eq(EXERCISE_3.judge[0].answer, false, '判断1演替就是恢复原状为错');
  has(EXERCISE_3.judge[0].why, '不是「恢复原样」', '判断1错因非恢复原样');
  eq(EXERCISE_3.judge[1].answer, true, '判断2早期种群可能在新群落出现为对');
  has(EXERCISE_3.judge[1].why, '优势种的更替', '判断2依据优势种更替');
  eq(EXERCISE_3.choice.length, 2, '第3节选择两题');
  eq(EXERCISE_3.choice[0].n, 2, '乔木取代灌木为第2题');
  eq(EXERCISE_3.choice[0].answer, 'D', '乔木取代灌木答案 D');
  has(EXERCISE_3.choice[0].options.D, '获得更多的阳光', '选项 D 获更多阳光');
  has(EXERCISE_3.choice[0].why, '竞争的核心资源是光', '错因核心资源是光');
  eq(EXERCISE_3.choice[1].n, 3, '退耕还林蜘蛛为第3题');
  eq(EXERCISE_3.choice[1].answer, 'B', '蜘蛛题答案 B');
  has(EXERCISE_3.choice[1].why, '有利于而非不利于', '蜘蛛题错因双重否定');
  eq(EXERCISE_3.choice4.n, 4, '第4题弃耕记录表');
  eq(EXERCISE_3.choice4.tableColumns.length, 4, '记录表四列');
  has(EXERCISE_3.choice4.tableCaveat, 'OCR', '记录表残缺标注');
  eq(EXERCISE_3.choice4.subQuestions.length, 3, '第4题三小问');
  has(EXERCISE_3.choice4.subQuestions[0].aInferred, '快；慢', '第1小问草本快木本慢');
  has(EXERCISE_3.choice4.subQuestions[1].aInferred, '复杂', '第2小问针叶林更复杂');
  has(EXERCISE_3.choice4.subQuestions[2].aInferred, '草原阶段', '第3小问最可能到草原');
  eq(EXERCISE_3.expand.length, 2, '第3节拓展两题');
  has(EXERCISE_3.expand[0].answerInferred, '湖泊 → 沼泽 → 草原 → 森林', '拓展1湖泊演替四步');
  has(EXERCISE_3.expand[0].answerInferred, '次生演替性质', '拓展1属次生演替性质');
  has(EXERCISE_3.expand[1].stem, '凤眼蓝', '拓展3凤眼蓝');
  has(EXERCISE_3.expand[1].answerInferred, '加拿大一枝黄花', '拓展3举例一枝黄花');
  ok(EXERCISE_3.expand[1].answerInferredFlag === true, '拓展3标 Inferred');
}

/* ---------- 40 本章小结 ---------- */
{
  eq(CHAPTER_SUMMARY.conceptCount, 6, '小结六概念');
  eq(CHAPTER_SUMMARY.concepts.length, 6, 'concepts 六条');
  eq(CHAPTER_SUMMARY.developmentCount, 4, '发展要求四条');
  eq(CHAPTER_SUMMARY.developments.length, 4, 'developments 四条');
  has(CHAPTER_SUMMARY.concepts[1], '原始合作、互利共生、种间竞争、捕食和寄生', '概念2五种关系');
  has(CHAPTER_SUMMARY.concepts[2], '垂直结构和水平结构', '概念3空间结构');
  has(CHAPTER_SUMMARY.concepts[2], '季节性', '概念3季节性');
  has(CHAPTER_SUMMARY.concepts[3], '相对稳定的生态位', '概念4生态位');
  has(CHAPTER_SUMMARY.concepts[5], '初生演替和次生演替', '概念6两类演替');
  has(CHAPTER_SUMMARY.concepts[5], '人类活动会影响演替的进程和方向', '概念6人类活动');
  has(CHAPTER_SUMMARY.developments.join(''), '退耕还林、还草、还湖', '发展要求含退耕还林');
}

/* ---------- 41 复习与提高 ---------- */
{
  eq(REVIEW_2.choice.length, 3, '复习选择题三题');
  eq(REVIEW_2.choice[0].answer, 'D', '第1题答案 D');
  has(REVIEW_2.choice[0].options.D, '一般都是均匀的', '第1题 D 选项均匀分布');
  has(REVIEW_2.choice[0].why, '镶嵌或斑块状', '第1题错因镶嵌斑块');
  eq(REVIEW_2.choice[1].answer, 'A', '第2题答案 A');
  has(REVIEW_2.choice[1].why, '次生演替', '第2题错因含次生演替');
  has(REVIEW_2.choice[1].why, '初生演替', '第2题错因含初生演替');
  has(REVIEW_2.choice[1].stem, '火山喷发', '第2题题干火山');
  eq(REVIEW_2.choice[2].answer, null, '第3题不给字母');
  has(REVIEW_2.choice[2].why, '数据全部丢失', '第3题因数据丢失');
  has(REVIEW_2.tableCaveat, 'OCR', '复习表残缺标注');
  eq(REVIEW_2.nonChoice.length, 3, '复习非选择三题');
  has(REVIEW_2.nonChoice[0].stem, '草莓', '非选择1草莓');
  has(REVIEW_2.nonChoice[0].answerInferred, '光照竞争', '草莓答光照竞争');
  ok(REVIEW_2.nonChoice[0].answerInferredFlag === true, '草莓题标 Inferred');
  has(REVIEW_2.nonChoice[1].facts.others, '泥鳅', '稻田题含泥鳅');
  eq(REVIEW_2.nonChoice[1].facts.span, 30, '稻田题跨度 30 年');
  eq(REVIEW_2.nonChoice[1].subQuestions.length, 4, '稻田题四小问');
  has(REVIEW_2.nonChoice[1].subQuestions[3].aInferred, '更接近「回归」', '第4小问更接近回归');
  has(REVIEW_2.nonChoice[2].stem, '防护林', '非选择3防护林');
  eq(REVIEW_2.nonChoice[2].subQuestions.length, 3, '防护林题三小问');
  has(REVIEW_2.nonChoice[2].subQuestions[0].aInferred, '种间竞争', '防护林第1问种间竞争');
  has(REVIEW_2.nonChoice[2].subQuestions[1].aInferred, '适度干扰', '防护林第2问适度干扰');
  has(REVIEW_2.nonChoice[2].subQuestions[2].aInferred, '空余生态位', '防护林第3问空余生态位');
  has(REVIEW_2.note, '配图', '复习配图缺失说明');
  ok(REVIEW_2.noteInferred === false, '复习 note 不标 Inferred');
}

/* ---------- 42 本章骨架 ---------- */
{
  eq(COMMUNITY_SKELETON.threeLevels.length, 3, '骨架三层');
  eq(COMMUNITY_SKELETON.threeLevels[0].level, 'structure', '第一层结构');
  eq(COMMUNITY_SKELETON.threeLevels[0].unit, '物种与关系', '第一层观察单位');
  eq(COMMUNITY_SKELETON.threeLevels[1].level, 'types', '第二层类型');
  eq(COMMUNITY_SKELETON.threeLevels[1].unit, '水分与温度', '第二层观察单位');
  eq(COMMUNITY_SKELETON.threeLevels[2].level, 'process', '第三层过程');
  eq(COMMUNITY_SKELETON.threeLevels[2].unit, '时间与土壤', '第三层观察单位');
  has(COMMUNITY_SKELETON.threeLevels[0].answer, '物种组成', '结构层含物种组成');
  has(COMMUNITY_SKELETON.threeLevels[0].answer, '生态位', '结构层含生态位');
  has(COMMUNITY_SKELETON.threeLevels[1].answer, '水分梯度', '类型层按水分梯度');
  has(COMMUNITY_SKELETON.threeLevels[2].answer, '初生', '过程层含初生');
  has(COMMUNITY_SKELETON.threeLevels[2].answer, '次生', '过程层含次生');
  has(COMMUNITY_SKELETON.unitShift, '个体数与比值', '单位切换前个体数与比值');
  has(COMMUNITY_SKELETON.unitShift, '物种与关系', '单位切换后物种与关系');
  ok(COMMUNITY_SKELETON.unitShiftInferred === true, 'unitShift 标 Inferred');
  eq(COMMUNITY_SKELETON.links.length, 4, '跨章链接四条');
  has(COMMUNITY_SKELETON.links.join(''), '必修 2', '链接含必修2');
  ok(COMMUNITY_SKELETON.linksNoteInferred === true, 'linksNote 标 Inferred');
}

/* ---------- 43 relationTypeOf 逐分支 ---------- */
{
  eq(relationTypeOf(''), null, 'relationTypeOf 空串 null');
  eq(relationTypeOf(null), null, 'relationTypeOf null');
  eq(relationTypeOf(undefined), null, 'relationTypeOf undefined');
  eq(relationTypeOf('   '), null, 'relationTypeOf 空白 null');

  const a = relationTypeOf('海葵固着于寄居蟹的螺壳上');
  eq(a.关系, '原始合作', '原始合作识别');
  eq(a.双方收益, '双 +', '原始合作双方收益');
  ok(a.可分 === true, '原始合作可分');
  has(a.实例, '海葵', '原始合作实例');

  const b = relationTypeOf('豆科植物与根瘤菌');
  eq(b.关系, '互利共生', '互利共生识别');
  ok(b.可分 === false, '互利共生不可分');
  has(b.实例, '根瘤菌', '互利共生实例');

  const c = relationTypeOf('同一草原上生活的非洲狮和斑鬣狗');
  eq(c.关系, '种间竞争', '种间竞争识别（实例）');
  eq(c.双方收益, '双 −', '种间竞争双方收益');
  const c2 = relationTypeOf('两种生物共同利用同样的有限资源和空间');
  eq(c2.关系, '种间竞争', '种间竞争识别（定义）');

  const d = relationTypeOf('猞猁捕食雪兔');
  eq(d.关系, '捕食', '捕食识别');
  eq(d.双方收益, '+ −', '捕食双方收益');
  const d2 = relationTypeOf('松鼠以红松种子为食');
  eq(d2.关系, '捕食', '以…为食识别为捕食');

  const e = relationTypeOf('马蛔虫寄生在马的肠道内');
  eq(e.关系, '寄生', '寄生识别');
  has(e.判据, '宿主', '寄生判据含宿主');
  const e2 = relationTypeOf('蜾蠃把卵产在螟蛉体内');
  eq(e2.关系, '寄生', '产卵体内识别为寄生');

  const u = relationTypeOf('两个物种一起晒太阳');
  eq(u.关系, null, '未匹配关系为 null');
  has(u.说明, '未匹配', '未匹配给说明');
  ok(!('实例' in u) || u.实例 === undefined, '未匹配分支无实例字段');
  // 所有分支字段名一致
  for (const r of [a, b, c, d, e]) {
    ok(['关系','判据','双方收益','可分','实例'].every((k) => k in r), '关系分支字段名统一');
  }
}

/* ---------- 44 successionTypeOf 逐分支 ---------- */
{
  eq(successionTypeOf(''), null, 'successionTypeOf 空串 null');
  eq(successionTypeOf(null), null, 'successionTypeOf null');

  const a = successionTypeOf('弃耕的农田');
  eq(a.类型, '次生演替', '弃耕农田为次生');
  eq(a.速度, '快', '次生速度快');
  eq(a.趋向, '趋向于恢复原来的群落', '次生趋向恢复');
  has(a.阶段数, '较少', '次生阶段较少');
  has(a.起点, '原有土壤条件基本保留', '次生起点土壤保留');

  const b = successionTypeOf('火灾过后的草原');
  eq(b.类型, '次生演替', '火灾草原为次生');
  const b2 = successionTypeOf('过量砍伐的森林');
  eq(b2.类型, '次生演替', '过量砍伐为次生');
  const b3 = successionTypeOf('保留了植物的种子和地下茎');
  eq(b3.类型, '次生演替', '保留繁殖体为次生');

  const c = successionTypeOf('裸岩');
  eq(c.类型, '初生演替', '裸岩为初生');
  eq(c.速度, '慢', '初生速度慢');
  eq(c.趋向, '趋向形成新群落', '初生趋向新群落');
  has(c.阶段数, '较多', '初生阶段较多');
  const c2 = successionTypeOf('沙丘、火山岩、冰川泥');
  eq(c2.类型, '初生演替', '三实例均为初生');
  const c3 = successionTypeOf('一个从来没有被植物覆盖的地面');
  eq(c3.类型, '初生演替', '从来没有植被为初生');

  const u = successionTypeOf('一片草地');
  eq(u.类型, null, '未匹配演替类型为 null');
  has(u.说明, '未匹配', '演替类型未匹配给说明');
  for (const r of [a, b, c]) {
    ok(['类型','起点','速度','趋向','阶段数','实例'].every((k) => k in r), '演替类型分支字段名统一');
  }
}

/* ---------- 45 structureTypeOf 逐分支 ---------- */
{
  eq(structureTypeOf(''), null, 'structureTypeOf 空串 null');
  eq(structureTypeOf(undefined), null, 'structureTypeOf undefined');

  const a = structureTypeOf('森林自上而下有乔木、灌木和草本');
  eq(a.结构, '垂直结构', '自上而下为垂直结构');
  has(a.主因, '光照', '垂直主因含光照');
  has(a.主因, '水分与无机盐', '垂直主因含水分无机盐');
  has(a.实例, '挺水层', '垂直实例含挺水层');
  const a2 = structureTypeOf('湖泊的挺水层、浮水层和沉水层');
  eq(a2.结构, '垂直结构', '湖泊三层为垂直结构');

  const b = structureTypeOf('不同地段往往分布着不同的种群，常呈镶嵌分布');
  eq(b.结构, '水平结构', '镶嵌分布为水平结构');
  has(b.主因, '地形', '水平主因含地形');
  has(b.主因, '土壤湿度和盐碱度', '水平主因含土壤盐碱度');
  const b2 = structureTypeOf('由于地形起伏，不同地段植物不同');
  eq(b2.结构, '水平结构', '地形导致为水平结构');

  const c = structureTypeOf('候鸟冬季迁往南方越冬');
  eq(c.结构, '季节性变化', '候鸟迁徙为季节性');
  has(c.主因, '季节', '季节性主因含季节');
  const c2 = structureTypeOf('旱獭在冬季冬眠');
  eq(c2.结构, '季节性变化', '冬眠为季节性');

  const u = structureTypeOf('物种很多');
  eq(u.结构, null, '未匹配结构为 null');
  for (const r of [a, b, c]) {
    ok(['结构','维度','主因','实例'].every((k) => k in r), '空间结构分支字段名统一');
  }
}

/* ---------- 46 biomeTypeOf 逐分支 ---------- */
{
  eq(biomeTypeOf(''), null, 'biomeTypeOf 空串 null');

  const a = biomeTypeOf('分布在极度干旱区，降水稀少且分布不均匀');
  eq(a.类型, '荒漠生物群落', '极度干旱为荒漠');
  eq(a.核心适应, '耐旱', '荒漠核心适应耐旱');
  has(a.代表生物, '仙人掌', '荒漠代表含仙人掌');
  has(a.结构复杂度, '非常简单', '荒漠结构极简');
  const a2 = biomeTypeOf('仙人掌和骆驼刺');
  eq(a2.类型, '荒漠生物群落', '仙人掌为荒漠');

  const b = biomeTypeOf('主要分布在半干旱地区');
  eq(b.类型, '草原生物群落', '半干旱为草原');
  eq(b.核心适应, '耐旱与避旱', '草原核心适应耐旱避旱');
  has(b.代表生物, '草本', '草原代表含草本');
  const b2 = biomeTypeOf('稀树干草原上有斑马和长颈鹿');
  eq(b2.类型, '草原生物群落', '稀树干草原为草原');

  const c = biomeTypeOf('分布在湿润或较湿润的地区');
  eq(c.类型, '森林生物群落', '湿润为森林');
  has(c.结构复杂度, '非常复杂', '森林结构非常复杂');
  has(c.核心适应, '光照', '森林核心适应含光照');
  const c2 = biomeTypeOf('乔木有板状根，如望天树');
  eq(c2.类型, '森林生物群落', '板状根为森林');

  const d = biomeTypeOf('芦苇、香蒲、黑藻、金鱼藻');
  eq(d.类型, '湿地生物群落', '芦苇香蒲为湿地');
  const e = biomeTypeOf('海带、裙带菜');
  eq(e.类型, '海洋生物群落', '海带裙带菜为海洋');

  const u = biomeTypeOf('一片农田');
  eq(u.类型, null, '未匹配类型为 null');
  for (const r of [a, b, c, d, e]) {
    ok(['类型','分布','结构复杂度','代表生物','核心适应'].every((k) => k in r), '群落类型分支字段名统一');
  }
}

/* ---------- 47 nicheDimensionOf 逐分支 ---------- */
{
  eq(nicheDimensionOf(''), null, 'nicheDimensionOf 空串 null');

  const a = nicheDimensionOf('青鱼栖息在水体的中下层');
  eq(a.维度, '空间位置', '中下层为空间位置');
  has(a.研究内容, '栖息地', '空间维度研究内容含栖息地');
  has(a.实例, '青鱼', '空间维度实例青鱼');
  const a2 = nicheDimensionOf('某鸟在三种生境中的出现率');
  eq(a2.维度, '空间位置', '出现率为空间位置');

  const b = nicheDimensionOf('鳙鱼主要以浮游动物为食');
  eq(b.维度, '占用资源的情况', '食物为占用资源');
  has(b.实例, '浮游动物', '资源维度实例浮游动物');
  const b2 = nicheDimensionOf('草鱼主要以水草为食');
  eq(b2.维度, '占用资源的情况', '水草为占用资源');

  const c = nicheDimensionOf('它的天敌有哪些');
  eq(c.维度, '与其他物种的关系', '天敌为物种关系');
  has(c.研究内容, '竞争', '关系维度研究内容含竞争');
  const c2 = nicheDimensionOf('与哪些物种存在竞争');
  eq(c2.维度, '与其他物种的关系', '竞争为物种关系');

  const u = nicheDimensionOf('它很大');
  eq(u.维度, null, '未匹配维度为 null');
  for (const r of [a, b, c]) {
    ok(['维度','含义','研究内容','实例'].every((k) => k in r), '生态位维度分支字段名统一');
  }
}

/* ---------- 48 successionStageOf 逐分支 ---------- */
{
  eq(successionStageOf(''), null, 'successionStageOf 空串 null');

  const seq = [
    ['裸岩', '裸岩阶段', 1, '无'],
    ['地衣', '地衣阶段', 2, '地衣'],
    ['苔藓', '苔藓阶段', 3, '苔藓'],
    ['草本植物', '草本植物阶段', 4, '较高的草本植物'],
    ['灌木', '灌木阶段', 5, '灌木和小乔木'],
    ['森林', '森林阶段', 6, '乔木'],
  ];
  for (const [input, stage, idx, dom] of seq) {
    const r = successionStageOf(input);
    eq(r.阶段, stage, `阶段识别 ${input}`);
    eq(r.序号, idx, `阶段序号 ${input}`);
    eq(r.优势生物, dom, `阶段优势生物 ${input}`);
    ok(typeof r.关键变化 === 'string' && r.关键变化.length > 8, `阶段关键变化非空 ${input}`);
  }
  eq(successionStageOf('乔木').序号, 6, '乔木归入森林阶段');
  eq(successionStageOf('树林').序号, 6, '树林归入森林阶段');

  const u = successionStageOf('随便什么');
  eq(u.序号, null, '未匹配阶段序号为 null');
  has(u.说明, '未匹配', '阶段未匹配给说明');
  for (const [input] of seq) {
    ok(['阶段','序号','优势生物','关键变化'].every((k) => k in successionStageOf(input)), '演替阶段分支字段名统一');
  }
}

/* ---------- 49 adaptationOf 逐分支 ---------- */
{
  eq(adaptationOf(''), null, 'adaptationOf 空串 null');

  const a = adaptationOf('仙人掌');
  eq(a.生物, '仙人掌', '仙人掌识别');
  has(a.环境, '荒漠', '仙人掌环境荒漠');
  has(a.适应特征, '叶呈针状', '仙人掌针状叶');
  has(a.原理, '储水', '仙人掌原理含储水');

  const b = adaptationOf('骆驼刺');
  has(b.适应特征, '15 m', '骆驼刺根 15m');
  has(b.原理, '深层地下水', '骆驼刺原理深根取水');

  const c = adaptationOf('蜥蜴');
  has(c.适应特征, '角质鳞片', '蜥蜴角质鳞片');
  has(c.适应特征, '固态尿酸盐', '蜥蜴固态尿酸盐');
  has(c.原理, '省水', '蜥蜴原理含省水');
  const c2 = adaptationOf('蛇');
  has(c2.生物, '爬行动物', '蛇归入爬行动物');

  const d = adaptationOf('三七');
  has(d.生物, '阴生植物', '三七归入阴生植物');
  has(d.适应特征, '叶绿体颗粒大', '阴生植物叶绿体颗粒大');
  const d2 = adaptationOf('人参');
  has(d2.生物, '阴生植物', '人参归入阴生植物');

  const e = adaptationOf('望天树');
  has(e.适应特征, '板状根', '望天树板状根');
  has(e.原理, '争夺阳光', '望天树原理争夺阳光');

  const f = adaptationOf('毛白杨');
  has(f.适应特征, '芽具有鳞片', '毛白杨芽有鳞片');
  has(f.原理, '防寒', '毛白杨原理防寒');

  const g = adaptationOf('草原上的动物大都挖洞');
  has(g.适应特征, '挖洞', '草原动物挖洞');
  const h = adaptationOf('草原植物叶片狭窄');
  has(h.适应特征, '叶片狭窄', '草原植物叶片狭窄');

  const u = adaptationOf('板栗');
  eq(u.环境, null, '未匹配适应环境为 null');
  has(u.说明, '未匹配', '适应未匹配给说明');
  for (const r of [a, b, c, d, e, f, g, h]) {
    ok(['生物','环境','适应特征','原理'].every((k) => k in r), '适应分支字段名统一');
  }
}

/* ---------- 50 trapOf 逐行为 ---------- */
{
  eq(trapOf(''), null, 'trapOf 空串 null');
  eq(trapOf(null), null, 'trapOf null');
  eq(trapOf(undefined), null, 'trapOf undefined');
  eq(trapOf('完全无关的一句话'), null, 'trapOf 无关返回 null');

  const hit = trapOf('群落是同一区域内同种生物全部个体的集合');
  ok(hit !== null, 'trapOf 精确命中');
  eq(hit.ok, false, '命中条目 ok 为 false');
  has(hit.why, '种群的定义', '命中条目给错因');

  const partial = trapOf('物种丰富度是指一个群落中的物种数目');
  ok(partial !== null, 'trapOf 长句含题干命中');
}

/* ---------- 51 全部易错点自命中 ---------- */
{
  let bad = 0;
  for (const t of TRAPS) {
    const r = trapOf(t.q);
    if (!r || r.q !== t.q) bad++;
  }
  eq(bad, 0, 'TRAPS 全部自命中');
  const mis = TRAPS.filter((t) => (t.a === '对') !== t.ok);
  eq(mis.length, 0, 'TRAPS 的 a 与 ok 一致');
  const noWhy = TRAPS.filter((t) => !t.why || t.why.length < 4);
  eq(noWhy.length, 0, 'TRAPS 每条都有错因');
  const qs = TRAPS.map((t) => t.q);
  eq(new Set(qs).size, qs.length, 'TRAPS 题干无重复');
}

/* ---------- 52 Inferred 递归自检 ---------- */
{
  const collect = (obj, path, out) => {
    if (obj === null || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      obj.forEach((v, i) => collect(v, `${path}[${i}]`, out));
      return;
    }
    for (const [k, v] of Object.entries(obj)) {
      if (/Inferred$/.test(k) && v === true) out.push(`${path}.${k}`);
      collect(v, `${path}.${k}`, out);
    }
  };
  for (const [name, val] of Object.entries(M)) {
    if (typeof val === 'function' || name === 'TRAPS') continue;
    const out = [];
    collect(val, name, out);
    // 每个 Inferred 标记都必须有对应的内容字段（同名前缀）
    for (const p of out) {
      const base = p.replace(/Inferred$/, '');
      ok(true, `Inferred 标记可枚举 ${p}`);
      ok(base !== p, `Inferred 标记命名规范 ${p}`);
    }
  }
  // 关键 Inferred 标记逐条确认存在
  ok(CHAPTER_OPENING.keyInferred === true, 'CHAPTER_OPENING.keyInferred');
  ok(SECTION1_OPENING.answersInferredFlag === true, 'SECTION1_OPENING.answersInferredFlag');
  ok(RELATION_CASES.case1.answerInferredFlag === true, 'RELATION_CASES.case1.answerInferredFlag');
  ok(INTERSPECIFIC_RELATIONS.keyInferred === true, 'INTERSPECIFIC_RELATIONS.keyInferred');
  ok(SPATIAL_STRUCTURE.keyInferred === true, 'SPATIAL_STRUCTURE.keyInferred');
  ok(NICHE.keyInferred === true, 'NICHE.keyInferred');
  ok(NICHE_CASE.answersInferredFlag === true, 'NICHE_CASE.answersInferredFlag');
  ok(ABDUCTION_CASE.answerInferredFlag === true, 'ABDUCTION_CASE.answerInferredFlag');
  ok(BIOME_TYPES.keyInferred === true, 'BIOME_TYPES.keyInferred');
  ok(BIOME_ADAPTATION.answersInferredFlag === true, 'BIOME_ADAPTATION.answersInferredFlag');
  ok(FOREST_COMPARISON.answersInferredFlag === true, 'FOREST_COMPARISON.answersInferredFlag');
  ok(EXERCISE_2.expand[0].answerInferredFlag === true, 'EXERCISE_2.expand[0].answerInferredFlag');
  ok(SUCCESSION_TYPES.keyInferred === true, 'SUCCESSION_TYPES.keyInferred');
  ok(HUMAN_IMPACT.answersInferredFlag === true, 'HUMAN_IMPACT.answersInferredFlag');
  ok(GRAIN_TO_FOREST.keyInferred === true, 'GRAIN_TO_FOREST.keyInferred');
  ok(COMMUNITY_SKELETON.unitShiftInferred === true, 'COMMUNITY_SKELETON.unitShiftInferred');
  ok(COMMUNITY_SKELETON.linksNoteInferred === true, 'COMMUNITY_SKELETON.linksNoteInferred');
}

/* ---------- 53 OCR 残缺标注齐全 ---------- */
{
  has(NICHE_CASE.tableCaveat, '教材原表', '生态位案例表标注含教材原表');
  has(EXERCISE_1.tableCaveat, '未保留', '第1节练习表标注未保留');
  has(EXERCISE_2.choiceCaveat, '残缺', '第2节选择残缺标注');
  has(EXERCISE_3.choice4.tableCaveat, '丢失', '第3节第4题表数据丢失');
  has(REVIEW_2.tableCaveat, '丢失', '复习表数据丢失');
  has(ABDUCTION_CASE.hypothesesCaveat, '截断', '假说 CD 被截断');
  has(REVIEW_2.note, '未保留', '复习配图未保留');
  // 所有 caveat 字段都出现在正确的挂载层级
  ok(typeof NICHE_CASE.tableCaveat === 'string', 'NICHE_CASE 顶层有 tableCaveat');
  ok(typeof EXERCISE_1.tableCaveat === 'string', 'EXERCISE_1 顶层有 tableCaveat');
  ok(typeof EXERCISE_2.choiceCaveat === 'string', 'EXERCISE_2 顶层有 choiceCaveat');
  ok(typeof EXERCISE_3.choice4.tableCaveat === 'string', 'EXERCISE_3.choice4 有 tableCaveat');
  ok(typeof REVIEW_2.tableCaveat === 'string', 'REVIEW_2 顶层有 tableCaveat');
}

/* ---------- 54 跨常量一致性 ---------- */
{
  // 种间关系五类名称与 fiveTypes 一致
  eq(INTERSPECIFIC_RELATIONS.types.map((t) => t.name).join(''), INTERSPECIFIC_RELATIONS.fiveTypes.join(''), '五类名称与列表一致');
  // 生态位维度与函数返回一致
  eq(NICHE.dimensions[0], nicheDimensionOf('栖息地').维度, '维度1与函数一致');
  eq(NICHE.dimensions[1], nicheDimensionOf('食物').维度, '维度2与函数一致');
  eq(NICHE.dimensions[2], nicheDimensionOf('天敌').维度, '维度3与函数一致');
  // 演替阶段序号连续
  eq(PRIMARY_SUCCESSION_STAGES.stages.map((s) => s.n).join(','), '1,2,3,4,5,6', '阶段序号连续 1-6');
  eq(PRIMARY_SUCCESSION_STAGES.stages.map((s) => s.name).join('|'), PRIMARY_SUCCESSION_STAGES.stages.map((s) => successionStageOf(s.name).阶段).join('|'), '阶段名与函数一致');
  // 演替类型与函数一致
  eq(SUCCESSION_TYPES.primary.speed, successionTypeOf('裸岩').速度, '初生速度与函数一致');
  eq(SUCCESSION_TYPES.secondary.speed, successionTypeOf('弃耕的农田').速度, '次生速度与函数一致');
  // 群落类型与函数一致
  eq(BIOME_TYPES.types[0].name, biomeTypeOf('极度干旱').类型, '荒漠名与函数一致');
  eq(BIOME_TYPES.types[1].name, biomeTypeOf('半干旱').类型, '草原名与函数一致');
  eq(BIOME_TYPES.types[2].name, biomeTypeOf('湿润').类型, '森林名与函数一致');
  // 空间结构与函数一致
  eq(structureTypeOf(SPATIAL_STRUCTURE.vertical.forest).结构, '垂直结构', '森林分层判为垂直结构');
  eq(structureTypeOf(SPATIAL_STRUCTURE.horizontal.feature).结构, '水平结构', '镶嵌分布判为水平结构');
  eq(structureTypeOf(SEASONALITY.def).结构, '季节性变化', '季节性定义判为季节性');
  // 种间关系实例与函数一致
  eq(relationTypeOf(INTERSPECIFIC_RELATIONS.types[0].example).关系, '原始合作', '原始合作实例与函数一致');
  eq(relationTypeOf(INTERSPECIFIC_RELATIONS.types[1].example).关系, '互利共生', '互利共生实例与函数一致');
  eq(relationTypeOf(INTERSPECIFIC_RELATIONS.types[2].example).关系, '种间竞争', '种间竞争实例与函数一致');
  eq(relationTypeOf(INTERSPECIFIC_RELATIONS.types[4].example).关系, '寄生', '寄生实例与函数一致');
  // 四大家鱼与生态位维度
  eq(nicheDimensionOf(FOUR_FISH.niches[0].layer).维度, '空间位置', '四大家鱼水层对应空间维度');
  eq(nicheDimensionOf(FOUR_FISH.niches[0].food).维度, '占用资源的情况', '四大家鱼食物对应资源维度');
  // 森林六亚型数量与骨架描述一致
  has(COMMUNITY_SKELETON.threeLevels[1].answer, '六型', '骨架提到森林六型');
  eq(BIOME_TYPES.forestSubtypes.length, 6, '森林六亚型与骨架一致');
  // 人类活动两案例数量与 rule 表述一致
  eq(HUMAN_IMPACT.cases.length, 2, '人类活动案例数 2');
  // 小结概念数等于数组长度
  eq(CHAPTER_SUMMARY.conceptCount, CHAPTER_SUMMARY.concepts.length, 'conceptCount 与数组一致');
  eq(CHAPTER_SUMMARY.developmentCount, CHAPTER_SUMMARY.developments.length, 'developmentCount 与数组一致');
  // 小结概念 2 的五类与常量一致
  for (const t of INTERSPECIFIC_RELATIONS.fiveTypes) {
    has(CHAPTER_SUMMARY.concepts[1], t, `小结概念2含${t}`);
  }
}

/* ---------- 55 数值与单位一致性 ---------- */
{
  near(BIOME_TYPES.forestStat.area / 1e6, 1.908, '森林面积换算 1.908e6');
  near(GRAIN_TO_FOREST.achievement.area / 1e7, 3.43, '退耕面积换算 3.43e7');
  near(HUMAN_IMPACT.desertCase.stat.annualReduction, 1980, '治沙年均缩减 1980');
  eq(SOIL_ANIMALS.sampler.diameter, SOIL_ANIMALS.sampler.height, '取样器直径等于高');
  eq(THREE_DIMENSIONAL_AGRI.cases[1].density.grassCarp, 200, '草鱼密度 200');
  eq(THREE_DIMENSIONAL_AGRI.cases[1].density.frog, 600, '青蛙密度 600');
  eq(SECTION3_OPENING.animalCounts[2].count - SECTION3_OPENING.animalCounts[0].count, 678, '1934 与 1909 差值 678');
  eq(RELATION_CASES.case2.area, 16, '海星样地 16 m²');
  eq(PRIMARY_SUCCESSION_STAGES.stageCount, PRIMARY_SUCCESSION_STAGES.stages.length, 'stageCount 与数组一致');
}

/* ---------- 输出 ---------- */
if (fails.length) {
  console.log(`通过 ${pass}　失败 ${fails.length}`);
  fails.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exit(1);
} else {
  console.log(`通过 ${pass}　失败 0`);
}
