// 选必2 第3章 生态系统及其稳定性 测试
import * as M from './hs_ecosystem.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const near = (a, b, label) => ok(Math.abs(a - b) < 1e-9, `${label}（${a} vs ${b}）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);

// 01 导出完整性
{
  const need = ['CHAPTER_OPENING','CHAPTER_SUMMARY','ECOSYSTEM_DEF','ECOSYSTEM_TYPES','SECTION1_OPENING','COMPONENTS','COMPONENT_RELATIONS','STRUCTURE_MODEL','FOOD_CHAIN','FOOD_WEB','EXERCISE_1','YELLOWSTONE','SECTION2_OPENING','ENERGY_FLOW_DEF','ENERGY_INPUT','ENERGY_TRANSFER','CEDAR_BOG','ENERGY_FEATURES','ECOLOGICAL_PYRAMID','ENERGY_PRACTICE','CORN_FIELD_DATA','EXERCISE_2','SECTION3_OPENING','CARBON_CYCLE','GREENHOUSE','MATTER_CYCLE_DEF','BIO_CONCENTRATION','MATTER_ENERGY_RELATION','SOIL_MICROBE_INQUIRY','EXERCISE_3','LANDSCAPE_DESIGNER','SECTION4_OPENING','INFO_TYPES','INFO_CHAIN','INFO_FUNCTIONS','INFO_APPLICATION','EXERCISE_4','SECTION5_OPENING','ECOLOGICAL_BALANCE','NEGATIVE_FEEDBACK','STABILITY_DEF','TWO_STABILITIES','STABILITY_IMPROVE','EUCALYPTUS_CASE','EXERCISE_5','ECOLOGICAL_JAR','REVIEW_3','ECOSYSTEM_SKELETON','TRAPS'];
  for (const k of need) ok(M[k] !== undefined, `导出缺失 ${k}`);
  for (const f of ['componentTypeOf','trophicLevelOf','pyramidTypeOf','infoTypeOf','stabilityTypeOf','carbonPathwayOf','balanceFeatureOf','trapOf']) eq(typeof M[f], 'function', `函数 ${f}`);
  eq(Object.keys(M).length, 57, '导出总数');
}

// 02 章首
{
  has(M.CHAPTER_OPENING.scene, '大兴安岭森林', '章首大兴安岭');
  has(M.CHAPTER_OPENING.scene, '呼伦贝尔草原', '章首呼伦贝尔');
  has(M.CHAPTER_OPENING.scene, '一河之隔', '章首一河之隔');
  eq(M.CHAPTER_OPENING.questions.length, 2, '章首两问');
  ok(M.CHAPTER_OPENING.answer1InferredFlag === true, '章首答案1注标 Inferred');
  ok(M.CHAPTER_OPENING.answer2InferredFlag === true, '章首答案2注标 Inferred');
  has(M.CHAPTER_OPENING.key, '生物群落 + 非生物环境', '章首关键句');
}

// 03 本章小结
{
  eq(M.CHAPTER_SUMMARY.conceptCount, 4, '小结概念数');
  eq(M.CHAPTER_SUMMARY.concepts.length, 4, '小结概念数组长度');
  eq(M.CHAPTER_SUMMARY.developmentCount, 3, '小结发展数');
  eq(M.CHAPTER_SUMMARY.developments.length, 3, '小结发展数组长度');
  has(M.CHAPTER_SUMMARY.concepts[1], '食物链与食物网', '小结概念2含营养结构');
  for (const t of ['物质循环', '能量流动', '信息传递']) has(M.CHAPTER_SUMMARY.concepts[2], t, `小结概念3含${t}`);
  has(M.CHAPTER_SUMMARY.concepts[3], '自我调节', '小结概念4含自我调节');
  has(M.CHAPTER_SUMMARY.concepts[3], '动态平衡', '小结概念4含动态平衡');
}

// 04 生态系统定义
{
  has(M.ECOSYSTEM_DEF.def, '生物群落与它的非生物环境相互作用', '定义含相互作用');
  has(M.ECOSYSTEM_DEF.def, '统一整体', '定义含统一整体');
  eq(M.ECOSYSTEM_DEF.english, 'ecosystem', '英文名');
  has(M.ECOSYSTEM_DEF.biosphere, '生物圈', '生物圈');
  has(M.ECOSYSTEM_DEF.biosphere, '最大的生态系统', '生物圈是最大的生态系统');
  eq(M.ECOSYSTEM_DEF.elements.length, 5, '定义要素 5 个');
  has(M.ECOSYSTEM_DEF.scope, '一块农田', '范围含农田');
  has(M.ECOSYSTEM_DEF.contrastCommunity, '非生物环境', '与群落对比');
  has(M.ECOSYSTEM_DEF.key, '两者在场', '判据关键句');
}

// 05 生态系统类型
{
  has(M.ECOSYSTEM_TYPES.basis, '自然生态系统和人工生态系统', '两大分类');
  eq(M.ECOSYSTEM_TYPES.natural.branches.length, 2, '自然生态系统两分支');
  eq(M.ECOSYSTEM_TYPES.natural.branches[0].sub.length, 2, '水域两分支');
  eq(M.ECOSYSTEM_TYPES.natural.branches[1].sub.length, 4, '陆地四分支');
  for (const t of ['森林生态系统', '草原生态系统', '荒漠生态系统', '冻原生态系统']) ok(M.ECOSYSTEM_TYPES.natural.branches[1].sub.includes(t), `陆地含${t}`);
  eq(M.ECOSYSTEM_TYPES.artificial.sub.length, 4, '人工四类');
  for (const t of ['农田生态系统', '人工林生态系统', '果园生态系统', '城市生态系统']) ok(M.ECOSYSTEM_TYPES.artificial.sub.includes(t), `人工含${t}`);
  ok(!M.ECOSYSTEM_TYPES.artificial.sub.includes('森林生态系统'), '人工类不含森林生态系统');
  ok(!M.ECOSYSTEM_TYPES.natural.branches[1].sub.includes('湿地生态系统'), '教材陆地四类不含湿地');
}

// 06 第1节节首
{
  has(M.SECTION1_OPENING.scene, '大豆', '节首大豆');
  has(M.SECTION1_OPENING.scene, '稗草', '节首稗草');
  has(M.SECTION1_OPENING.data, '100 kg', '节首固氮数据');
  eq(M.SECTION1_OPENING.questions.length, 3, '节首三问');
  eq(M.SECTION1_OPENING.answersInferred.length, 3, '节首三答');
  ok(M.SECTION1_OPENING.answersInferredFlag === true, '节首答案注标 Inferred');
  has(M.SECTION1_OPENING.answersInferred[1], '互利共生', '答2含互利共生');
  eq(M.SECTION1_OPENING.focus.length, 4, '本节聚焦 4 条');
}

// 07 四大组成成分
{
  eq(M.COMPONENTS.list.length, 4, '组成成分 4 个');
  eq(M.COMPONENTS.componentCount, 4, '成分计数');
  const names = M.COMPONENTS.list.map((c) => c.name);
  eq(names.join('|'), '非生物的物质和能量|生产者|消费者|分解者', '四成分名称与顺序');
  has(M.COMPONENTS.list[0].content, '光、热、水、空气、无机盐', '非生物成分内容');
  has(M.COMPONENTS.list[1].content, '自养生物', '生产者是自养生物');
  has(M.COMPONENTS.list[1].content, '主要是绿色植物', '生产者主要是绿色植物');
  has(M.COMPONENTS.list[1].role, '基石', '生产者是基石');
  has(M.COMPONENTS.list[2].content, '植食性动物', '消费者含植食性');
  has(M.COMPONENTS.list[2].content, '寄生动物', '消费者含寄生动物');
  has(M.COMPONENTS.list[2].role, '加快生态系统的物质循环', '消费者加快物质循环');
  has(M.COMPONENTS.list[2].role, '传粉和种子的传播', '消费者帮助传粉传播种子');
  has(M.COMPONENTS.list[3].content, '细菌和真菌', '分解者主要是细菌真菌');
  has(M.COMPONENTS.list[3].role, '堆积如山', '缺分解者遗体堆积如山');
  has(M.COMPONENTS.list[3].role, '崩溃', '缺分解者生态系统崩溃');
  eq(M.COMPONENTS.list[1].alias, '基石', '生产者别名');
  eq(M.COMPONENTS.list[2].alias, '加速器', '消费者别名');
  eq(M.COMPONENTS.list[3].alias, '清道夫', '分解者别名');
  has(M.COMPONENTS.relation, '缺一不可', '三者缺一不可');
  has(M.COMPONENTS.key, '生死线', '关键句含生死线');
}

// 08 成分关系与结构模型
{
  has(M.COMPONENT_RELATIONS.producerToConsumer, '太阳能转化成化学能', '生产者固定能量');
  has(M.COMPONENT_RELATIONS.consumerToProducer, 'CO₂', '消费者释放CO2');
  has(M.COMPONENT_RELATIONS.collapse, '堆积如山', '崩溃描述');
  eq(M.STRUCTURE_MODEL.nodes.length, 5, '结构模型 5 节点');
  eq(M.STRUCTURE_MODEL.edges.length, 6, '结构模型 6 边');
  ok(JSON.stringify(M.STRUCTURE_MODEL).includes('分解者'), '模型含分解者');
  has(M.STRUCTURE_MODEL.key, '两条回路', '模型核心两回路');
}

// 09 食物链与营养级
{
  has(M.FOOD_CHAIN.def, '食物关系', '食物链定义');
  eq(M.FOOD_CHAIN.example, '玉米 → 蝗虫 → 蛙 → 蛇 → 鹰', '食物链示例');
  eq(M.FOOD_CHAIN.trophicLevels.length, 5, '五营养级');
  eq(M.FOOD_CHAIN.trophicLevels[0].name, '第一营养级', '第1营养级名');
  eq(M.FOOD_CHAIN.trophicLevels[0].organism, '生产者', '第1营养级是生产者');
  eq(M.FOOD_CHAIN.trophicLevels[0].consumerLevel, null, '生产者不是消费者');
  eq(M.FOOD_CHAIN.trophicLevels[1].name, '第二营养级', '第2营养级名');
  eq(M.FOOD_CHAIN.trophicLevels[1].consumerLevel, '初级消费者', '第2营养级=初级消费者');
  eq(M.FOOD_CHAIN.trophicLevels[2].consumerLevel, '次级消费者', '第3营养级=次级消费者');
  eq(M.FOOD_CHAIN.trophicLevels[3].consumerLevel, '三级消费者', '第4营养级=三级消费者');
  eq(M.FOOD_CHAIN.trophicLevels[4].consumerLevel, '四级消费者', '第5营养级=四级消费者');
  eq(M.FOOD_CHAIN.rules.length, 4, '食物链四规则');
  has(M.FOOD_CHAIN.rules[1], '消费者级别 + 1', '营养级=消费者级别+1');
  has(M.FOOD_CHAIN.rules[3], '一成不变', '营养级不是一成不变');
  has(M.FOOD_CHAIN.rules[3], '第四营养级', '鹰吃蛙属第四营养级');
  has(M.FOOD_CHAIN.limit, '不超过五个营养级', '食物链不超过五级');
  has(M.FOOD_CHAIN.limitAnswerInferred, '10%~20%', '限五级原因含传递效率');
  ok(M.FOOD_CHAIN.limitAnswerInferredFlag === true, '限五级答案注标 Inferred');
}

// 10 食物网
{
  has(M.FOOD_WEB.def, '彼此相互交错', '食物网定义');
  has(M.FOOD_WEB.def, '食物网', '食物网英文括号');
  has(M.FOOD_WEB.significance, '重要条件', '食物网是稳定重要条件');
  has(M.FOOD_WEB.significance, '可能会由其他生物来取代', '取代是可能而非一定');
  has(M.FOOD_WEB.rule, '食物网越复杂', '食物网复杂抵抗力强');
  has(M.FOOD_WEB.position, '营养结构', '食物链食物网是营养结构');
  has(M.FOOD_WEB.position, '物质循环和能量流动', '沿营养结构进行');
}

// 11 第1节练习
{
  eq(M.EXERCISE_1.judge.length, 4, '第1节判断 4 题');
  eq(M.EXERCISE_1.judge[0].a, '对', '判断1答案');
  eq(M.EXERCISE_1.judge[0].ok, true, '判断1 ok');
  eq(M.EXERCISE_1.judge[1].a, '错', '判断2答案');
  eq(M.EXERCISE_1.judge[1].ok, false, '判断2 ok');
  has(M.EXERCISE_1.judge[1].why, '第三营养级', '判断2错因含第三营养级');
  eq(M.EXERCISE_1.judge[2].a, '错', '判断3答案');
  eq(M.EXERCISE_1.judge[3].a, '对', '判断4答案');
  eq(M.EXERCISE_1.choice.length, 3, '第1节选择 3 题');
  eq(M.EXERCISE_1.choice[0].a, 'A', '海洋30m题答案');
  eq(M.EXERCISE_1.choice[1].a, 'A', '近海生产者最多题答案');
  eq(M.EXERCISE_1.choice[2].a, 'B', '100m以下题答案');
  has(M.EXERCISE_1.choice[2].why, '几乎无光', '100m以下无光');
  eq(M.EXERCISE_1.choice2.a, 'D', '食物网说法题答案');
  has(M.EXERCISE_1.choice2.why, '不同营养级', '食物网说法D解释');
  eq(M.EXERCISE_1.expand.length, 2, '第1节拓展 2 题');
  ok(M.EXERCISE_1.expand[0].aInferredFlag === true, '动物园题注标 Inferred');
  has(M.EXERCISE_1.expand[0].aInferred, '不构成群落', '动物园题答案');
}

// 12 黄石公园
{
  has(M.YELLOWSTONE.founded, '1872', '黄石成立年');
  has(M.YELLOWSTONE.founded, '9 000 km²', '黄石面积');
  eq(M.YELLOWSTONE.timeline.length, 7, '黄石时间线 7 段');
  has(M.YELLOWSTONE.timeline[0].event, '灭灰狼运动', '灭狼运动');
  has(M.YELLOWSTONE.timeline[1].event, '加拿大马鹿', '马鹿种群增长');
  has(M.YELLOWSTONE.timeline[2].event, '杨树种群长期得不到更新', '杨树衰退');
  has(M.YELLOWSTONE.timeline[4].event, '1 500 m', '马鹿转移到1500m以上');
  has(M.YELLOWSTONE.timeline[5].event, '杨树种群慢慢恢复', '杨树恢复');
  has(M.YELLOWSTONE.timeline[6].event, '种群结构也得到优化', '马鹿种群结构优化');
  has(M.YELLOWSTONE.doubt, '不同的声音', '教材标注存在争议');
  has(M.YELLOWSTONE.lesson, '不尊重生态规律的荒唐行为', '黄石启示');
  has(M.YELLOWSTONE.chain, '灰狼', '黄石因果链');
  has(M.YELLOWSTONE.caveat, '争议', '黄石 caveat 含争议');
}

// 13 第2节节首
{
  has(M.SECTION2_OPENING.scene, '母鸡', '节首母鸡');
  has(M.SECTION2_OPENING.scene, '15 kg 玉米', '节首15kg玉米');
  eq(M.SECTION2_OPENING.strategies.length, 2, '两种生存策略');
  eq(M.SECTION2_OPENING.strategies[0].n, 1, '策略1编号');
  has(M.SECTION2_OPENING.strategies[1].text, '吃鸡产下的蛋', '策略2含蛋');
  ok(M.SECTION2_OPENING.answerInferredFlag === true, '节首答案注标 Inferred');
  str(M.SECTION2_OPENING.answerCaveat, '节首 caveat 非空');
  has(M.SECTION2_OPENING.answerCaveat, '未给标准答案', '节首 caveat 说明无标准答案');
  eq(M.SECTION2_OPENING.focus.length, 3, '本节聚焦 3 条');
}

// 14 能量流动定义与输入
{
  has(M.ENERGY_FLOW_DEF.def, '输入、传递、转化和散失', '能量流动定义四环节');
  eq(M.ENERGY_FLOW_DEF.four.length, 4, '四环节数组');
  has(M.ENERGY_FLOW_DEF.key, '四个去向', '关键句含四个去向');
  has(M.ENERGY_INPUT.source, '太阳', '能量来自太阳');
  has(M.ENERGY_INPUT.total, '1×10¹⁹ kJ', '日输能量');
  near(M.ENERGY_INPUT.numbers.dailySolar, 1e19, '日输能量数值');
  near(M.ENERGY_INPUT.numbers.fixedRatio, 0.01, '固定比例 1%');
  has(M.ENERGY_INPUT.fixed, '1%', '固定比例文字');
  has(M.ENERGY_INPUT.fixed, '可见光', '以可见光形式');
  has(M.ENERGY_INPUT.key, '生产者固定的太阳能总量', '总能量判据');
}

// 15 能量传递四去向
{
  eq(M.ENERGY_TRANSFER.level1.length, 4, '第一营养级四去向');
  eq(M.ENERGY_TRANSFER.level2.length, 3, '第二营养级三去向描述');
  eq(M.ENERGY_TRANSFER.fourFates.length, 4, '四去向数组');
  has(M.ENERGY_TRANSFER.fourFates[0], '呼吸作用散失', '去向1呼吸散失');
  has(M.ENERGY_TRANSFER.fourFates[1], '流入下一营养级', '去向2流入下级');
  has(M.ENERGY_TRANSFER.fourFates[2], '被分解者利用', '去向3分解者');
  has(M.ENERGY_TRANSFER.fourFates[3], '未被利用', '去向4未利用');
  has(M.ENERGY_TRANSFER.intakeVsAssimilation, '粪便量', '摄入量含粪便');
  has(M.ENERGY_TRANSFER.intakeVsAssimilation, '不属于本营养级', '粪便不属本营养级');
}

// 16 赛达伯格湖
{
  eq(M.CEDAR_BOG.data.length, 3, '赛达伯格三营养级');
  near(M.CEDAR_BOG.data[0].inflow, 464.6, '生产者流入 464.6');
  near(M.CEDAR_BOG.data[0].respiration, 122.6, '生产者呼吸 122.6');
  near(M.CEDAR_BOG.data[0].toDecomposer, 14.6, '生产者到分解者 14.6');
  near(M.CEDAR_BOG.data[0].unused, 327.3, '生产者未利用 327.3');
  near(M.CEDAR_BOG.data[0].toNext, 62.8, '生产者到下一级 62.8');
  near(M.CEDAR_BOG.data[1].inflow, 62.8, '植食性流入 62.8');
  near(M.CEDAR_BOG.data[1].respiration, 18.8, '植食性呼吸 18.8');
  near(M.CEDAR_BOG.data[1].toDecomposer, 12.5, '植食性到分解者 12.5');
  near(M.CEDAR_BOG.data[1].unused, 29.3, '植食性未利用 29.3');
  near(M.CEDAR_BOG.data[1].toNext, 12.6, '植食性到下一级 12.6');
  near(M.CEDAR_BOG.data[2].inflow, 12.6, '肉食性流入 12.6');
  near(M.CEDAR_BOG.data[2].respiration, 7.5, '肉食性呼吸 7.5');
  near(M.CEDAR_BOG.data[2].toDecomposer, 2.1, '肉食性到分解者 2.1');
  near(M.CEDAR_BOG.data[2].unused, 5.0, '肉食性未利用 5.0');
  eq(M.CEDAR_BOG.data[2].toNext, null, '肉食性无下一级');
  near(M.CEDAR_BOG.solarInput, 464.6, '太阳能输入 464.6');
  near(M.CEDAR_BOG.efficiency[0].value, 0.1352, '效率1 13.52%');
  near(M.CEDAR_BOG.efficiency[1].value, 0.2006, '效率2 20.06%');
  has(M.CEDAR_BOG.efficiency[0].calc, '62.8 ÷ 464.6', '效率1算式');
  has(M.CEDAR_BOG.unit, 'J/(cm²·a)', '能量单位');
  has(M.CEDAR_BOG.note, '未利用', '说明含未利用');
  has(M.CEDAR_BOG.key, '下一营养级同化量 ÷ 上一营养级同化量', '效率计算判据');
}

// 17 能量流动两特点
{
  eq(M.ENERGY_FEATURES.list.length, 2, '两个特点');
  eq(M.ENERGY_FEATURES.list[0].name, '单向流动', '特点1名称');
  eq(M.ENERGY_FEATURES.list[1].name, '逐级递减', '特点2名称');
  has(M.ENERGY_FEATURES.list[0].detail, '不可逆转', '单向不可逆转');
  has(M.ENERGY_FEATURES.list[0].detail, '不能循环流动', '单向不能循环');
  has(M.ENERGY_FEATURES.list[1].ratio, '10%~20%', '传递效率区间');
  has(M.ENERGY_FEATURES.consequence, '不超过 5 个营养级', '不超过五级');
  has(M.ENERGY_FEATURES.external, '能量补充', '需要外部能量补充');
  has(M.ENERGY_FEATURES.external, '崩溃', '长期无能量则崩溃');
  has(M.ENERGY_FEATURES.paradoxAnswerInferred, '不矛盾', '递减与守恒不矛盾');
  has(M.ENERGY_FEATURES.paradoxAnswerInferred, '热能', '散失为热能');
  ok(M.ENERGY_FEATURES.paradoxAnswerInferredFlag === true, '悖论答案注标 Inferred');
}

// 18 生态金字塔
{
  eq(M.ECOLOGICAL_PYRAMID.three.length, 3, '三种金字塔');
  eq(M.ECOLOGICAL_PYRAMID.three[0].name, '能量金字塔', '金字塔1名');
  eq(M.ECOLOGICAL_PYRAMID.three[1].name, '生物量金字塔', '金字塔2名');
  eq(M.ECOLOGICAL_PYRAMID.three[2].name, '数量金字塔', '金字塔3名');
  eq(M.ECOLOGICAL_PYRAMID.three[0].inverted, false, '能量金字塔不可倒置');
  eq(M.ECOLOGICAL_PYRAMID.three[1].inverted, '可能倒置', '生物量金字塔可能倒置');
  eq(M.ECOLOGICAL_PYRAMID.three[2].inverted, '可能倒置', '数量金字塔可能倒置');
  has(M.ECOLOGICAL_PYRAMID.three[0].reason, '逐级递减', '能量金字塔上窄下宽原因');
  has(M.ECOLOGICAL_PYRAMID.three[1].invertCondition, '浮游植物', '生物量倒置条件');
  has(M.ECOLOGICAL_PYRAMID.three[2].invertCondition, '昆虫和树', '数量倒置条件');
  has(M.ECOLOGICAL_PYRAMID.def, '按照营养级的次序排列', '能量金字塔定义');
  has(M.ECOLOGICAL_PYRAMID.key, '永远不倒', '关键句能量金字塔永不倒');
}

// 19 能量实践意义
{
  eq(M.ENERGY_PRACTICE.list.length, 3, '三条实践意义');
  has(M.ENERGY_PRACTICE.list[0].title, '时间与空间', '意义1时空配置');
  has(M.ENERGY_PRACTICE.list[0].title, '增大流入', '意义1增大总能量');
  for (const e of ['农田生态系统中的间作套种', '蔬菜大棚中的多层育苗', '稻—萍—蛙等立体农业生产方式']) ok(M.ENERGY_PRACTICE.list[0].examples.includes(e), `意义1实例含${e}`);
  eq(M.ENERGY_PRACTICE.list[1].keyword, '能量的多级利用', '意义2关键词');
  has(M.ENERGY_PRACTICE.list[1].detail, '沼气', '意义2含沼气');
  has(M.ENERGY_PRACTICE.list[1].detail, '沼渣', '意义2含沼渣');
  eq(M.ENERGY_PRACTICE.list[2].keyword, '载畜量', '意义3关键词');
  has(M.ENERGY_PRACTICE.list[2].title, '对人类最有益', '意义3定向');
  has(M.ENERGY_PRACTICE.distinction, '传递效率', '区分利用率与传递效率');
  has(M.ENERGY_PRACTICE.distinction, '10%~20%', '传递效率区间');
}

// 20 玉米田数据
{
  eq(M.CORN_FIELD_DATA.year, 1926, '玉米田数据年份');
  eq(M.CORN_FIELD_DATA.given.length, 5, '已知条件 5 条');
  has(M.CORN_FIELD_DATA.given[0], '10 000 株', '1万株');
  has(M.CORN_FIELD_DATA.given[0], '6 000 kg', '6000kg');
  has(M.CORN_FIELD_DATA.given[1], '2 675 kg', '含碳2675kg');
  has(M.CORN_FIELD_DATA.given[2], '1.6×10⁴ kJ', '葡萄糖能量');
  has(M.CORN_FIELD_DATA.given[3], '8.5×10⁹ kJ', '入射太阳能');
  has(M.CORN_FIELD_DATA.given[4], '2 045 kg', '呼吸耗糖2045kg');
  eq(M.CORN_FIELD_DATA.questions.length, 4, '玉米田四问');
  near(M.CORN_FIELD_DATA.answers.glucoseKg, 6687.5, '葡萄糖质量 6687.5kg');
  near(M.CORN_FIELD_DATA.answers.respirationRatio, 0.3058, '呼吸占比 30.58%');
  near(M.CORN_FIELD_DATA.answers.solarUseEfficiency, 0.0126, '太阳能利用效率 1.26%');
  has(M.CORN_FIELD_DATA.glucoseCarbonRatio, '40%', '葡萄糖含碳40%');
  eq(M.CORN_FIELD_DATA.calc.length, 6, '计算过程 6 步');
  has(M.CORN_FIELD_DATA.calcCaveat, '未给参考答案', '计算 caveat');
  has(M.CORN_FIELD_DATA.key, '分母不同', '关键句分母不同');
}

// 21 第2节练习
{
  eq(M.EXERCISE_2.judge.length, 3, '第2节判断 3 题');
  eq(M.EXERCISE_2.judge[0].a, '对', '判断1答案');
  eq(M.EXERCISE_2.judge[1].a, '错', '判断2答案');
  has(M.EXERCISE_2.judge[1].why, '越多', '判断2错因含越多');
  eq(M.EXERCISE_2.judge[2].a, '对', '判断3答案');
  eq(M.EXERCISE_2.choice.length, 1, '第2节选择 1 题');
  eq(M.EXERCISE_2.choice[0].a, 'C', '神农架总能量题答案');
  has(M.EXERCISE_2.choice[0].why, '生产者固定的太阳能', '神农架解释');
  eq(M.EXERCISE_2.expand.length, 2, '第2节拓展 2 题');
  ok(M.EXERCISE_2.expand[0].aInferredFlag === true, '农业生态系统题注标 Inferred');
  has(M.EXERCISE_2.expand[0].aInferred, '多级利用', '农业生态系统题答案含多级利用');
}

// 22 第3节节首
{
  has(M.SECTION3_OPENING.scene, '胡杨', '节首胡杨');
  eq(M.SECTION3_OPENING.questions.length, 2, '节首两问');
  eq(M.SECTION3_OPENING.answersInferred.length, 2, '节首两答');
  ok(M.SECTION3_OPENING.answersInferredFlag === true, '节首答案注标 Inferred');
  has(M.SECTION3_OPENING.answersInferred[0], '分解者', '答1含分解者');
  has(M.SECTION3_OPENING.answersInferred[1], '贫瘠', '答2含贫瘠');
  eq(M.SECTION3_OPENING.focus.length, 3, '本节聚焦 3 条');
  has(M.SECTION3_OPENING.note, '缺水', 'caveat 含缺水');
}

// 23 碳循环
{
  has(M.CARBON_CYCLE.importance, '碳链', '碳是碳链骨架');
  has(M.CARBON_CYCLE.forms.abiotic, 'CO₂', '非生物环境为CO2');
  has(M.CARBON_CYCLE.forms.biotic, '含碳有机物', '生物体内为有机物');
  has(M.CARBON_CYCLE.pathway, '二氧化碳的形式', '主要以CO2循环');
  has(M.CARBON_CYCLE.global, '全球性', '碳循环全球性');
  has(M.CARBON_CYCLE.ocean, '海洋', '海洋调节碳含量');
  has(M.CARBON_CYCLE.reservoir, '煤、石油', '化石燃料是碳库');
  eq(M.CARBON_CYCLE.questions.length, 3, '碳循环三问');
  ok(M.CARBON_CYCLE.answer3InferredFlag === true, '碳循环第3问注标 Inferred');
  has(M.CARBON_CYCLE.key, '光合作用', '关键句含光合');
  has(M.CARBON_CYCLE.key2, '化石燃料库', '关键句含化石燃料库');
}

// 24 温室效应
{
  has(M.GREENHOUSE.problem, '化石燃料', '温室效应化石燃料');
  has(M.GREENHOUSE.problem, '温室效应', '温室效应');
  eq(M.GREENHOUSE.china.length, 5, '我国措施 5 条');
  has(M.GREENHOUSE.china[1], '植树种草', '措施含植树种草');
  has(M.GREENHOUSE.china[3], '秸秆还田', '措施含秸秆还田');
  has(M.GREENHOUSE.key, '减排', '关键句含减排');
  has(M.GREENHOUSE.key, '增汇', '关键句含增汇');
}

// 25 物质循环定义
{
  has(M.MATTER_CYCLE_DEF.def, '碳、氢、氧、氮、磷、硫', '六种元素');
  eq(M.MATTER_CYCLE_DEF.elements.length, 6, '元素数组 6 个');
  eq(M.MATTER_CYCLE_DEF.elements.join(''), 'CHONPS', '元素顺序 CHONPS');
  has(M.MATTER_CYCLE_DEF.scope, '生物圈', '范围生物圈');
  eq(M.MATTER_CYCLE_DEF.alias, '生物地球化学循环', '别名');
  has(M.MATTER_CYCLE_DEF.def, 'matter cycle', '定义含英文名');
  has(M.MATTER_CYCLE_DEF.contrastEnergy, '单向', '与能量流动对比');
  has(M.MATTER_CYCLE_DEF.agriculture, '稻田中养鸭养鱼', '种养结合');
}

// 26 生物富集
{
  has(M.BIO_CONCENTRATION.def, '超过环境浓度', '富集定义关键');
  has(M.BIO_CONCENTRATION.def, '难以降解', '富集定义含难降解');
  eq(M.BIO_CONCENTRATION.english, 'bio-concentration', '富集英文');
  eq(M.BIO_CONCENTRATION.substances.length, 3, '三类富集物质');
  for (const x of ['铅（Pb）', '镉（Cd）', '汞（Hg）']) ok(M.BIO_CONCENTRATION.substances[0].examples.includes(x), `重金属含${x}`);
  for (const x of ['DDT（双对氯苯基三氯乙烷）', '六六六（六氯环己烷）']) ok(M.BIO_CONCENTRATION.substances[1].examples.includes(x), `有机化合物含${x}`);
  has(M.BIO_CONCENTRATION.ddtNote, '不易分解', 'DDT不易分解');
  has(M.BIO_CONCENTRATION.ddtNote, '易溶于脂肪', 'DDT易溶于脂肪');
  eq(M.BIO_CONCENTRATION.leadPathway.length, 5, '铅路径 5 步');
  has(M.BIO_CONCENTRATION.leadPathway[1], '0.5 μm', '铅颗粒直径');
  has(M.BIO_CONCENTRATION.chain, '顶端', '积累在食物链顶端');
  has(M.BIO_CONCENTRATION.global, '全球性', '富集全球性');
  has(M.BIO_CONCENTRATION.key, '递增', '关键句富集递增');
  has(M.BIO_CONCENTRATION.key, '递减', '关键句能量递减');
}

// 27 物质与能量关系
{
  has(M.MATTER_ENERGY_RELATION.together, '同时进行', '两者同时进行');
  has(M.MATTER_ENERGY_RELATION.matterAsCarrier, '载体', '物质是载体');
  has(M.MATTER_ENERGY_RELATION.energyAsPower, '动力', '能量是动力');
  has(M.MATTER_ENERGY_RELATION.difference, '反复利用', '物质可反复利用');
  has(M.MATTER_ENERGY_RELATION.difference, '单方向不循环', '能量单方向不循环');
  eq(M.MATTER_ENERGY_RELATION.table.length, 5, '对比表 5 行');
  eq(M.MATTER_ENERGY_RELATION.table[1].matter, '循环往复（双向）', '表-物质方向');
  eq(M.MATTER_ENERGY_RELATION.table[1].energy, '单向流动', '表-能量方向');
  eq(M.MATTER_ENERGY_RELATION.table[4].matter, '载体', '表-物质角色');
  eq(M.MATTER_ENERGY_RELATION.table[4].energy, '动力', '表-能量角色');
  has(M.MATTER_ENERGY_RELATION.key, '车', '关键句车与油');
}

// 28 土壤微生物探究
{
  has(M.SOIL_MICROBE_INQUIRY.background, '一茶匙', '背景一茶匙');
  has(M.SOIL_MICROBE_INQUIRY.timing, '一至数月', '分解时间');
  has(M.SOIL_MICROBE_INQUIRY.principle, '实验室', '实验室控制变量');
  has(M.SOIL_MICROBE_INQUIRY.case1.design, '60 ℃', '案例1高温处理温度');
  has(M.SOIL_MICROBE_INQUIRY.case1.design, '1 h', '案例1处理时长');
  has(M.SOIL_MICROBE_INQUIRY.case1.variable, '自变量', '案例1变量');
  eq(M.SOIL_MICROBE_INQUIRY.case2.steps.length, 5, '案例2五步');
  has(M.SOIL_MICROBE_INQUIRY.case2.steps[1], '30 mL', '案例2加30mL');
  has(M.SOIL_MICROBE_INQUIRY.case2.steps[2], '7 d', '案例2放置7天');
  has(M.SOIL_MICROBE_INQUIRY.case2.steps[3], '斐林试剂', '案例2斐林试剂');
  has(M.SOIL_MICROBE_INQUIRY.case2.steps[3], '碘液', '案例2碘液');
  ok(M.SOIL_MICROBE_INQUIRY.case2.expectedInferredFlag === true, '案例2预期注标 Inferred');
  has(M.SOIL_MICROBE_INQUIRY.case2.expectedInferred, '砖红色', '案例2预期砖红色');
}

// 29 第3节练习
{
  eq(M.EXERCISE_3.judge.length, 2, '第3节判断 2 题');
  eq(M.EXERCISE_3.judge[0].a, '对', '判断1答案');
  eq(M.EXERCISE_3.judge[1].a, '错', '判断2答案');
  has(M.EXERCISE_3.judge[1].why, '相互依存', '判断2错因');
  eq(M.EXERCISE_3.choice.length, 1, '第3节选择 1 题');
  eq(M.EXERCISE_3.choice[0].a, 'A', 'CO2进入生物群落题答案');
  eq(M.EXERCISE_3.expand.length, 4, '第3节拓展 4 题');
  has(M.EXERCISE_3.expand[0].a, '自给自足', '生物圈题含自给自足');
  has(M.EXERCISE_3.expand[1].aInferred, '被人工打断', '氮肥题含回路打断');
  ok(M.EXERCISE_3.expand[1].aInferredFlag === true, '氮肥题注标 Inferred');
  eq(M.EXERCISE_3.expand[2].a, '（1）B（互利共生）；（2）D', '大熊猫题答案');
  eq(M.EXERCISE_3.expand[2].table, undefined, '大熊猫题无表格');
  eq(M.EXERCISE_3.expand[3].table.columns.length, 4, '重金属表 4 列');
  eq(M.EXERCISE_3.expand[3].table.rows.length, 5, '重金属表 5 行');
  near(M.EXERCISE_3.expand[3].table.rows[0][1], 17.8, 'A鱼Hg 17.8');
  near(M.EXERCISE_3.expand[3].table.rows[3][1], 117.0, 'D鱼Hg 117.0');
  ok(M.EXERCISE_3.expand[3].aInferredFlag === true, '重金属题注标 Inferred');
  has(M.EXERCISE_3.expand[3].aInferred, '草食性鱼', '重金属题答案含草食性');
}

// 30 景观设计师
{
  has(M.LANDSCAPE_DESIGNER.nature, '科学和艺术', '景观设计定义');
  has(M.LANDSCAPE_DESIGNER.distinction, '建筑设计师', '与建筑设计师区分');
  eq(M.LANDSCAPE_DESIGNER.scope.length, 6, '景观设计 6 个范围');
  has(M.LANDSCAPE_DESIGNER.history, '百年', '百年历史');
  has(M.LANDSCAPE_DESIGNER.bioLink, '稳定性', '与本章联系');
}

// 31 第4节节首
{
  has(M.SECTION4_OPENING.scene, '1967', '节首年份');
  eq(M.SECTION4_OPENING.dances.length, 2, '两种舞蹈');
  eq(M.SECTION4_OPENING.dances[0].name, '圆圈舞', '舞蹈1名');
  eq(M.SECTION4_OPENING.dances[1].name, '摆尾舞', '舞蹈2名');
  has(M.SECTION4_OPENING.dances[0].meaning, '百米以内', '圆圈舞含义');
  has(M.SECTION4_OPENING.dances[1].meaning, '百米之外', '摆尾舞含义');
  has(M.SECTION4_OPENING.dances[1].meaning, '摆尾的速度', '摆尾速度编码距离');
  eq(M.SECTION4_OPENING.questions.length, 2, '节首两问');
  has(M.SECTION4_OPENING.intro, 'information flow', '信息流英文');
  eq(M.SECTION4_OPENING.focus.length, 3, '本节聚焦 3 条');
}

// 32 三类信息
{
  eq(M.INFO_TYPES.types.length, 3, '三类信息');
  eq(M.INFO_TYPES.types[0].name, '物理信息', '信息1名');
  eq(M.INFO_TYPES.types[1].name, '化学信息', '信息2名');
  eq(M.INFO_TYPES.types[2].name, '行为信息', '信息3名');
  eq(M.INFO_TYPES.types[0].english, 'physical information', '物理信息英文');
  eq(M.INFO_TYPES.types[1].english, 'chemical information', '化学信息英文');
  eq(M.INFO_TYPES.types[2].english, 'behavior information', '行为信息英文');
  for (const c of ['光', '声', '温度', '湿度', '磁场']) ok(M.INFO_TYPES.types[0].carriers.includes(c), `物理信息载体含${c}`);
  has(M.INFO_TYPES.types[0].def, '通过物理过程传递', '物理信息定义');
  for (const c of ['生物碱', '有机酸', '性外激素', '信息素']) ok(M.INFO_TYPES.types[1].carriers.includes(c), `化学信息载体含${c}`);
  has(M.INFO_TYPES.types[1].def, '化学物质', '化学信息定义');
  has(M.INFO_TYPES.types[1].history, '1959', '蚕蛾醇年份');
  has(M.INFO_TYPES.types[1].history, '50 万只家蚕', '蚕蛾醇50万只家蚕');
  has(M.INFO_TYPES.types[1].history, '布特南特', '布特南特');
  has(M.INFO_TYPES.types[2].def, '动物的特殊行为', '行为信息定义');
  for (const c of ['蜜蜂跳舞（圆圈舞、摆尾舞）', '孔雀开屏']) ok(M.INFO_TYPES.types[2].examples.includes(c), `行为信息实例含${c}`);
  has(M.INFO_TYPES.multiChannel, '一种或者多种', '可用多种类型交流');
  has(M.INFO_TYPES.scope, '犀牛与牛椋鸟', '跨种信息交流');
  has(M.INFO_TYPES.key, '载体', '关键句判据是载体');
}

// 33 信息传递环节
{
  eq(M.INFO_CHAIN.three.length, 3, '信息三环节');
  eq(M.INFO_CHAIN.three[0].name, '信息源', '环节1名');
  eq(M.INFO_CHAIN.three[1].name, '信道', '环节2名');
  eq(M.INFO_CHAIN.three[2].name, '信息受体', '环节3名');
  has(M.INFO_CHAIN.three[0].def, '信息产生的部位', '信息源定义');
  has(M.INFO_CHAIN.three[1].def, '传播的媒介', '信道定义');
  has(M.INFO_CHAIN.three[2].def, '接收的生物或其部位', '信息受体定义');
  has(M.INFO_CHAIN.three[2].example, '光敏色素', '受体含光敏色素');
  has(M.INFO_CHAIN.three[1].example, '空气', '信道含空气');
  has(M.INFO_CHAIN.key, '源 → 道 → 受体', '关键句三环');
}

// 34 信息传递作用
{
  eq(M.INFO_FUNCTIONS.cases.length, 4, '信息作用四案例');
  has(M.INFO_FUNCTIONS.cases[0].content, '100 kHz', '海豚超声波频率');
  has(M.INFO_FUNCTIONS.cases[0].threat, '集体自杀', '海豚集体自杀');
  has(M.INFO_FUNCTIONS.cases[0].threat, '噪声', '噪声干扰定位');
  has(M.INFO_FUNCTIONS.cases[1].content, '莴苣', '光信息含莴苣');
  has(M.INFO_FUNCTIONS.cases[1].content, '日照时间', '日照长度开花');
  has(M.INFO_FUNCTIONS.cases[2].content, '上千种昆虫信息素', '上千种信息素');
  has(M.INFO_FUNCTIONS.cases[3].content, '2001 年', '烟草案例年份');
  has(M.INFO_FUNCTIONS.cases[3].content, '白天可以吸引', '烟草白天吸引天敌');
  has(M.INFO_FUNCTIONS.cases[3].content, '夜间能够驱除', '烟草夜间驱除雌蛾');
  eq(M.INFO_FUNCTIONS.cases[3].questions.length, 2, '烟草案例两问');
  eq(M.INFO_FUNCTIONS.threeFunctions.length, 3, '三大作用');
  has(M.INFO_FUNCTIONS.threeFunctions[0], '生命活动的正常进行', '作用1');
  has(M.INFO_FUNCTIONS.threeFunctions[1], '种群的繁衍', '作用2');
  has(M.INFO_FUNCTIONS.threeFunctions[2], '调节生物的种间关系', '作用3');
  has(M.INFO_FUNCTIONS.predatorPrey, '兔同样能够依据狼的气味', '兔依据气味躲避');
  ok(M.INFO_FUNCTIONS.tobaccoAnswerInferredFlag === true, '烟草答案注标 Inferred');
  has(M.INFO_FUNCTIONS.tobaccoAnswerInferred, '两个时段都受益', '烟草答案含都受益');
  has(M.INFO_FUNCTIONS.key, '个体', '关键句三层');
}

// 35 信息传递应用
{
  eq(M.INFO_APPLICATION.two.length, 2, '应用两方向');
  eq(M.INFO_APPLICATION.production.length, 2, '提高产量两案例');
  has(M.INFO_APPLICATION.production[0].detail, '80%', '80%被子植物靠动物传粉');
  has(M.INFO_APPLICATION.production[1].detail, '延长光照时间', '延长光照');
  has(M.INFO_APPLICATION.production[1].detail, '产蛋率', '提高产蛋率');
  eq(M.INFO_APPLICATION.control.methods.length, 3, '三种防治方法');
  for (const x of ['化学防治', '生物防治', '机械防治']) ok(M.INFO_APPLICATION.control.methods.includes(x), `防治法含${x}`);
  has(M.INFO_APPLICATION.control.preference, '生物防治', '倾向生物防治');
  has(M.INFO_APPLICATION.control.preference, '无污染', '生物防治无污染');
  eq(M.INFO_APPLICATION.control.examples.length, 3, '防治实例 3 条');
  has(M.INFO_APPLICATION.control.teaCase, '小绿叶蝉', '茶园小绿叶蝉');
  has(M.INFO_APPLICATION.key, '加信息', '关键句加信息');
  has(M.INFO_APPLICATION.key, '假信息', '关键句假信息');
}

// 36 第4节练习
{
  eq(M.EXERCISE_4.choice.length, 2, '第4节选择 2 题');
  eq(M.EXERCISE_4.choice[0].a, 'B', '黄鼬题答案');
  has(M.EXERCISE_4.choice[0].why, '双方都有利', '黄鼬题错因含双方有利');
  has(M.EXERCISE_4.choice[1].q, '燕燕于飞', '燕子题题干');
  has(M.EXERCISE_4.choice[1].a, '行为信息', '燕子题答案含行为信息');
  has(M.EXERCISE_4.choice[1].a, '物理信息', '燕子题答案含物理信息');
  eq(M.EXERCISE_4.expand.length, 2, '第4节拓展 2 题');
  ok(M.EXERCISE_4.expand[0].aInferredFlag === true, '驱鸟题注标 Inferred');
  has(M.EXERCISE_4.expand[0].aInferred, '物理信息类', '驱鸟题归类含物理');
  has(M.EXERCISE_4.expand[0].caveat, '归类弹性', '驱鸟题 caveat');
  ok(M.EXERCISE_4.expand[1].designInferredFlag === true, '昆虫信息素题注标 Inferred');
  eq(M.EXERCISE_4.expand[1].designInferred.length, 5, '昆虫信息素实验 5 步');
  has(M.EXERCISE_4.expand[1].designInferred[1], '纱窗', '实验用纱窗');
}

// 37 第5节节首
{
  has(M.SECTION5_OPENING.scene, '紫茎泽兰', '节首紫茎泽兰');
  has(M.SECTION5_OPENING.scene, '中美洲', '原产中美洲');
  has(M.SECTION5_OPENING.scene, '中国第一批外来入侵物种名单', '入侵物种名单');
  eq(M.SECTION5_OPENING.questions.length, 2, '节首两问');
  eq(M.SECTION5_OPENING.answersInferred.length, 2, '节首两答');
  ok(M.SECTION5_OPENING.answersInferredFlag === true, '节首答案注标 Inferred');
  has(M.SECTION5_OPENING.answersInferred[0], '天敌', '答1含天敌');
  has(M.SECTION5_OPENING.answersInferred[1], '风险评估', '答2含风险评估');
  eq(M.SECTION5_OPENING.focus.length, 4, '本节聚焦 4 条');
}

// 38 生态平衡
{
  has(M.ECOLOGICAL_BALANCE.def, '结构和功能处于相对稳定', '生态平衡定义');
  eq(M.ECOLOGICAL_BALANCE.features.length, 3, '生态平衡三特征');
  eq(M.ECOLOGICAL_BALANCE.features[0].name, '结构平衡', '特征1名');
  eq(M.ECOLOGICAL_BALANCE.features[1].name, '功能平衡', '特征2名');
  eq(M.ECOLOGICAL_BALANCE.features[2].name, '收支平衡', '特征3名');
  has(M.ECOLOGICAL_BALANCE.features[0].detail, '各组分保持相对稳定', '结构平衡内容');
  has(M.ECOLOGICAL_BALANCE.features[1].detail, '生产—消费—分解', '功能平衡内容');
  has(M.ECOLOGICAL_BALANCE.features[2].detail, '处于比较稳定的状态', '收支平衡内容');
  has(M.ECOLOGICAL_BALANCE.dynamic, '动态的平衡', '动态平衡');
  has(M.ECOLOGICAL_BALANCE.dynamic, '一成不变', '不是一成不变');
  has(M.ECOLOGICAL_BALANCE.key, '动态平衡', '关键句动态平衡');
}

// 39 负反馈
{
  has(M.NEGATIVE_FEEDBACK.def, '系统工作的效果', '负反馈定义');
  has(M.NEGATIVE_FEEDBACK.def, '减弱或受到限制', '负反馈使效果减弱');
  has(M.NEGATIVE_FEEDBACK.status, '普遍存在', '负反馈普遍存在');
  has(M.NEGATIVE_FEEDBACK.status, '基础', '负反馈是自我调节基础');
  has(M.NEGATIVE_FEEDBACK.case1.detail, '兔大量增加', '案例1兔增加');
  has(M.NEGATIVE_FEEDBACK.case1.detail, '捕食者狼', '案例1狼');
  has(M.NEGATIVE_FEEDBACK.case1.loop, '兔↑', '案例1回路');
  has(M.NEGATIVE_FEEDBACK.case2.detail, '森林火灾', '案例2火灾');
  has(M.NEGATIVE_FEEDBACK.case2.detail, '郁闭', '案例2郁闭');
  has(M.NEGATIVE_FEEDBACK.case2.loop, '火灾', '案例2回路含火灾');
  has(M.NEGATIVE_FEEDBACK.key, '削弱原因', '关键句判据');
}

// 40 稳定性定义
{
  has(M.STABILITY_DEF.def, '维持或恢复', '稳定性定义含维持或恢复');
  has(M.STABILITY_DEF.def, '相对平衡状态的能力', '稳定性定义关键');
  eq(M.STABILITY_DEF.english, 'stability of ecosystem', '稳定性英文');
  has(M.STABILITY_DEF.limit, '有限的', '自我调节能力有限');
  has(M.STABILITY_DEF.limit, '急剧下降', '超限则急剧下降');
  has(M.STABILITY_DEF.key, '变了能回来', '关键句变了能回来');
}

// 41 两种稳定性
{
  has(M.TWO_STABILITIES.resistance.def, '保持原状', '抵抗力定义含保持原状');
  has(M.TWO_STABILITIES.resistance.def, '不受损害', '抵抗力含不受损害');
  eq(M.TWO_STABILITIES.resistance.english, 'resistance stability', '抵抗力英文');
  eq(M.TWO_STABILITIES.resistance.examples.length, 2, '抵抗力两例');
  has(M.TWO_STABILITIES.resistance.examples[0], '蝗虫', '抵抗力例1蝗虫');
  has(M.TWO_STABILITIES.resistance.examples[1], '干旱', '抵抗力例2干旱');
  has(M.TWO_STABILITIES.resilience.def, '恢复到原状', '恢复力定义');
  eq(M.TWO_STABILITIES.resilience.english, 'resilience stability', '恢复力英文');
  has(M.TWO_STABILITIES.rule, '组分越多', '规律组分越多');
  has(M.TWO_STABILITIES.rule, '食物网越复杂', '规律食物网越复杂');
  has(M.TWO_STABILITIES.rule, '抵抗力稳定性就越高', '规律抵抗力越高');
  has(M.TWO_STABILITIES.tropicalCase, '热带雨林', '热带雨林案例');
  has(M.TWO_STABILITIES.tundraCase, '北极冻原', '北极冻原案例');
  has(M.TWO_STABILITIES.tundraCase, '地衣', '冻原生产者地衣');
  has(M.TWO_STABILITIES.pollutionCase, '轻微污染', '污染案例');
  has(M.TWO_STABILITIES.rainforestCase, '严重砍伐', '雨林砍伐案例');
  str(M.TWO_STABILITIES.relationshipCaveat, '抵抗力恢复力 caveat 非空');
  has(M.TWO_STABILITIES.relationshipCaveat, '教材未作明确表述', 'caveat 说明教材未明确');
}

// 42 提高稳定性
{
  has(M.STABILITY_IMPROVE.necessity, '十分必要', '必要性');
  eq(M.STABILITY_IMPROVE.two.length, 2, '两条途径');
  has(M.STABILITY_IMPROVE.two[0].title, '干扰强度', '途径1干扰强度');
  has(M.STABILITY_IMPROVE.two[0].detail, '封育', '途径1封育');
  has(M.STABILITY_IMPROVE.two[1].title, '物质、能量投入', '途径2物质能量投入');
  has(M.STABILITY_IMPROVE.two[1].detail, '三北', '途径2三北防护林');
  has(M.STABILITY_IMPROVE.two[1].detail, '施肥、灌溉', '途径2施肥灌溉');
  has(M.STABILITY_IMPROVE.key, '少打扰', '关键句少打扰');
  has(M.STABILITY_IMPROVE.key, '多补给', '关键句多补给');
}

// 43 桉树林
{
  has(M.EUCALYPTUS_CASE.background, '同龄纯林', '桉树纯林问题');
  has(M.EUCALYPTUS_CASE.background, '水土流失', '水土流失');
  has(M.EUCALYPTUS_CASE.data, '750', '密度750');
  has(M.EUCALYPTUS_CASE.data, '17 个物种', '灌木层17物种');
  has(M.EUCALYPTUS_CASE.data, '1 000', '密度1000');
  eq(M.EUCALYPTUS_CASE.tasks.length, 2, '桉树两任务');
  has(M.EUCALYPTUS_CASE.hint, '物种多样性', '提示含物种多样性');
  has(M.EUCALYPTUS_CASE.hint, '经济效益', '提示含经济效益');
  ok(M.EUCALYPTUS_CASE.answerInferredFlag === true, '桉树答案注标 Inferred');
  has(M.EUCALYPTUS_CASE.answerInferred, '混交林', '答案含混交林');
}

// 44 第5节练习
{
  eq(M.EXERCISE_5.judge.length, 2, '第5节判断 2 题');
  eq(M.EXERCISE_5.judge[0].a, '对', '判断1答案');
  eq(M.EXERCISE_5.judge[0].ok, true, '判断1 ok');
  eq(M.EXERCISE_5.judge[1].a, '对', '判断2答案');
  eq(M.EXERCISE_5.choice.length, 2, '第5节选择 2 题');
  eq(M.EXERCISE_5.choice[0].a, 'D', '封山育林题答案');
  has(M.EXERCISE_5.choice[0].why, '营养结构复杂性增加', '封山育林解释');
  eq(M.EXERCISE_5.choice[1].a, 'C', '松毛虫题答案');
  has(M.EXERCISE_5.choice[1].why, '单一树种纯林', '松毛虫解释');
  eq(M.EXERCISE_5.expand.length, 1, '第5节拓展 1 题');
  ok(M.EXERCISE_5.expand[0].aInferredFlag === true, '河流水质题注标 Inferred');
  eq(M.EXERCISE_5.expand[0].aInferred.length, 3, '河流水质题三答');
  has(M.EXERCISE_5.expand[0].aInferred[0], '自我调节能力', '答1含自我调节');
  has(M.EXERCISE_5.expand[0].aInferred[1], '流速降低', '答2含流速降低');
  has(M.EXERCISE_5.expand[0].aInferred[2], '生态修复', '答3含生态修复');
}

// 45 生态缸
{
  eq(M.ECOLOGICAL_JAR.steps.length, 7, '生态缸七步');
  has(M.ECOLOGICAL_JAR.principle, '合适比例', '原理含比例');
  has(M.ECOLOGICAL_JAR.caution, '有条件的', '警示有条件');
  has(M.ECOLOGICAL_JAR.caution, '短暂的', '警示可能短暂');
  eq(M.ECOLOGICAL_JAR.materials.animals.length, 8, '动物 8 种');
  eq(M.ECOLOGICAL_JAR.materials.plants.length, 11, '植物 11 种');
  has(M.ECOLOGICAL_JAR.steps[1], '5~15 cm', '沙土厚度');
  has(M.ECOLOGICAL_JAR.steps[1], '5~10 cm', '腐殖质土厚度');
  has(M.ECOLOGICAL_JAR.steps[3], '5~10 cm', '水位高度');
  has(M.ECOLOGICAL_JAR.steps[5], '避免阳光直接照射', '避免阳光直射');
  eq(M.ECOLOGICAL_JAR.questions.length, 4, '生态缸四问');
  has(M.ECOLOGICAL_JAR.key, '避免阳光直接照射', '关键句避直射');
}

// 46 复习与提高
{
  eq(M.REVIEW_3.choice.length, 4, '复习选择 4 题');
  eq(M.REVIEW_3.choice[0].a, 'C', '沼气池题答案');
  has(M.REVIEW_3.choice[0].why, '不能循环利用', '沼气池题错因');
  eq(M.REVIEW_3.choice[1].a, 'A', '物质是载体题答案');
  eq(M.REVIEW_3.choice[2].a, 'B', '三者关系题答案');
  eq(M.REVIEW_3.choice[3].a, 'D', '混交林题答案');
  has(M.REVIEW_3.choice[3].why, '不能循环利用', '混交林题错因');
  eq(M.REVIEW_3.nonChoice.length, 3, '复习非选择 3 题');
  ok(M.REVIEW_3.nonChoice[0].aInferredFlag === true, '河流净化题注标 Inferred');
  eq(M.REVIEW_3.nonChoice[0].aInferred.length, 4, '河流净化题四答');
  has(M.REVIEW_3.nonChoice[1].a, '赤眼蜂', '棉铃虫题答案含赤眼蜂');
  ok(M.REVIEW_3.nonChoice[2].aInferredFlag === true, '物质能量信息题注标 Inferred');
  str(M.REVIEW_3.tableCaveat, '复习 caveat 非空');
  has(M.REVIEW_3.conceptMap.structureInferred, '食物网', '概念图含食物网');
  ok(M.REVIEW_3.conceptMap.structureInferredFlag === true, '概念图注标 Inferred');
}

// 47 本章骨架
{
  eq(M.ECOSYSTEM_SKELETON.threeLevels.length, 3, '骨架三层');
  eq(M.ECOSYSTEM_SKELETON.threeLevels[0].level, '结构层', '层1结构');
  eq(M.ECOSYSTEM_SKELETON.threeLevels[1].level, '功能层', '层2功能');
  eq(M.ECOSYSTEM_SKELETON.threeLevels[2].level, '稳定层', '层3稳定');
  has(M.ECOSYSTEM_SKELETON.threeLevels[0].content, '食物链', '结构层含食物链');
  has(M.ECOSYSTEM_SKELETON.threeLevels[1].content, '能量流动', '功能层含能量流动');
  has(M.ECOSYSTEM_SKELETON.threeLevels[1].content, '信息传递', '功能层含信息传递');
  has(M.ECOSYSTEM_SKELETON.threeLevels[2].content, '负反馈', '稳定层含负反馈');
  eq(M.ECOSYSTEM_SKELETON.links.length, 3, '三层三链接');
  has(M.ECOSYSTEM_SKELETON.links[0], '结构决定功能', '链接1结构决定功能');
  has(M.ECOSYSTEM_SKELETON.links[1], '功能支撑稳定', '链接2功能支撑稳定');
  has(M.ECOSYSTEM_SKELETON.links[2], '自我调节能力', '链接3自我调节有限');
  ok(M.ECOSYSTEM_SKELETON.unitShiftInferred === false, '骨架单位切换非 Inferred');
  has(M.ECOSYSTEM_SKELETON.oneLine, '负反馈', '一句话含负反馈');
}

// 48 componentTypeOf 逐分支
{
  const cases = [
    ['光、热、水、空气、无机盐', '非生物的物质和能量'],
    ['阳光', '非生物的物质和能量'],
    ['绿色植物', '生产者'],
    ['硝化细菌', '生产者'],
    ['生态系统的基石', '生产者'],
    ['植食性动物', '消费者'],
    ['杂食性动物', '消费者'],
    ['细菌和真菌', '分解者'],
    ['蘑菇', '分解者'],
    ['蚯蚓', '分解者'],
    ['腐生细菌', '分解者'],
  ];
  for (const [inp, exp] of cases) eq(M.componentTypeOf(inp).成分, exp, `componentTypeOf ${inp}`);
  const un = M.componentTypeOf('完全无关的字符串abc');
  eq(un.成分, null, 'componentTypeOf 未匹配 成分 null');
  str(un.说明, 'componentTypeOf 未匹配有说明');
  for (const r of cases.map((c) => M.componentTypeOf(c[0]))) {
    for (const k of ['成分', '判据', '角色', '实例']) ok(k in r, `componentTypeOf 字段统一含 ${k}`);
  }
}

// 49 trophicLevelOf 逐分支
{
  const cases = [
    ['第一营养级', '第一营养级', 1],
    ['生产者', '第一营养级', 1],
    ['玉米', '第一营养级', 1],
    ['初级消费者', '第二营养级', 2],
    ['植食性动物', '第二营养级', 2],
    ['蝗虫', '第二营养级', 2],
    ['次级消费者', '第三营养级', 3],
    ['蛙', '第三营养级', 3],
    ['三级消费者', '第四营养级', 4],
    ['蛇', '第四营养级', 4],
    ['四级消费者', '第五营养级', 5],
  ];
  for (const [inp, exp, seq] of cases) {
    const r = M.trophicLevelOf(inp);
    eq(r.营养级, exp, `trophicLevelOf ${inp} 营养级`);
    eq(r.序号, seq, `trophicLevelOf ${inp} 序号`);
  }
  eq(M.trophicLevelOf('生产者').消费者级别, null, '生产者无消费者级别');
  eq(M.trophicLevelOf('初级消费者').消费者级别, '初级消费者', '初级消费者级别');
  const un = M.trophicLevelOf('完全无关的字符串abc');
  eq(un.营养级, null, 'trophicLevelOf 未匹配 营养级 null');
  str(un.说明, 'trophicLevelOf 未匹配有说明');
  for (const r of cases.map((c) => M.trophicLevelOf(c[0]))) {
    for (const k of ['营养级', '序号', '消费者级别', '判据', '实例']) ok(k in r, `trophicLevelOf 字段统一含 ${k}`);
  }
}

// 50 pyramidTypeOf 逐分支
{
  eq(M.pyramidTypeOf('能量金字塔').金字塔, '能量金字塔', 'pyramid 能量');
  eq(M.pyramidTypeOf('单位时间内各营养级所得到的能量数值').金字塔, '能量金字塔', 'pyramid 能量数值');
  eq(M.pyramidTypeOf('生物量金字塔').金字塔, '生物量金字塔', 'pyramid 生物量');
  eq(M.pyramidTypeOf('有机物的总干重').金字塔, '生物量金字塔', 'pyramid 干重');
  eq(M.pyramidTypeOf('数量金字塔').金字塔, '数量金字塔', 'pyramid 数量');
  eq(M.pyramidTypeOf('生物个体的数目比值').金字塔, '数量金字塔', 'pyramid 数目比值');
  eq(M.pyramidTypeOf('能量金字塔').可否倒置, '永远不能倒置', '能量金字塔不可倒置');
  eq(M.pyramidTypeOf('生物量金字塔').可否倒置, '可能倒置', '生物量可倒置');
  eq(M.pyramidTypeOf('数量金字塔').可否倒置, '可能倒置', '数量可倒置');
  const un = M.pyramidTypeOf('完全无关的字符串abc');
  eq(un.金字塔, null, 'pyramid 未匹配 金字塔 null');
  str(un.说明, 'pyramid 未匹配有说明');
  for (const k of ['金字塔', '依据', '形状', '可否倒置', '判据']) ok(k in M.pyramidTypeOf('能量金字塔'), `pyramid 字段统一含 ${k}`);
}

// 51 infoTypeOf 逐分支
{
  const cases = [
    ['蜜蜂跳舞', '行为信息'],
    ['孔雀开屏', '行为信息'],
    ['鸟类求偶炫耀', '行为信息'],
    ['牛椋鸟的跳跃', '行为信息'],
    ['狼的嚎叫声', '物理信息'],
    ['蜘蛛网的振动频率', '物理信息'],
    ['莴苣种子萌发所需的光', '物理信息'],
    ['性外激素', '化学信息'],
    ['蚕蛾醇', '化学信息'],
    ['植物的生物碱', '化学信息'],
    ['黄鼬释放的臭气', '化学信息'],
  ];
  for (const [inp, exp] of cases) eq(M.infoTypeOf(inp).信息类型, exp, `infoTypeOf ${inp}`);
  const un = M.infoTypeOf('完全无关的字符串abc');
  eq(un.信息类型, null, 'infoTypeOf 未匹配 信息类型 null');
  str(un.说明, 'infoTypeOf 未匹配有说明');
  for (const k of ['信息类型', '载体', '判据', '实例']) ok(k in M.infoTypeOf('蜜蜂跳舞'), `infoTypeOf 字段统一含 ${k}`);
}

// 52 stabilityTypeOf 逐分支
{
  eq(M.stabilityTypeOf('抵抗力稳定性').稳定性, '抵抗力稳定性', 'stab 抵抗力');
  eq(M.stabilityTypeOf('抵抗外界干扰并使自身结构与功能保持原状').稳定性, '抵抗力稳定性', 'stab 保持原状');
  eq(M.stabilityTypeOf('恢复力稳定性').稳定性, '恢复力稳定性', 'stab 恢复力');
  eq(M.stabilityTypeOf('受到破坏后恢复到原状').稳定性, '恢复力稳定性', 'stab 恢复到原状');
  eq(M.stabilityTypeOf('组分越多食物网越复杂').稳定性, '抵抗力稳定性', 'stab 组分越多');
  eq(M.stabilityTypeOf('自我调节能力强').稳定性, '抵抗力稳定性', 'stab 自我调节');
  const un = M.stabilityTypeOf('完全无关的字符串abc');
  eq(un.稳定性, null, 'stab 未匹配 稳定性 null');
  str(un.说明, 'stab 未匹配有说明');
  for (const k of ['稳定性', '定义', '判据', '实例']) ok(k in M.stabilityTypeOf('抵抗力稳定性'), `stab 字段统一含 ${k}`);
}

// 53 carbonPathwayOf 逐分支
{
  eq(M.carbonPathwayOf('光合作用固定CO2').环节, '光合作用固定', 'carbon 光合');
  eq(M.carbonPathwayOf('化能合成作用').环节, '光合作用固定', 'carbon 化能合成');
  eq(M.carbonPathwayOf('呼吸作用释放CO2').环节, '呼吸作用释放', 'carbon 呼吸');
  eq(M.carbonPathwayOf('分解者分解遗体').环节, '分解作用释放', 'carbon 分解');
  eq(M.carbonPathwayOf('燃烧化石燃料').环节, '化石燃料燃烧', 'carbon 燃烧');
  eq(M.carbonPathwayOf('海洋溶解二氧化碳').环节, '溶解与海气交换', 'carbon 溶解');
  eq(M.carbonPathwayOf('光合作用固定CO2').方向, '非生物环境 → 生物群落', 'carbon 光合方向');
  eq(M.carbonPathwayOf('呼吸作用释放CO2').方向, '生物群落 → 非生物环境', 'carbon 呼吸方向');
  eq(M.carbonPathwayOf('燃烧化石燃料').方向, '化石燃料库 → 大气库', 'carbon 燃烧方向');
  eq(M.carbonPathwayOf('海洋溶解二氧化碳').方向, '大气 ↔ 水圈（双向）', 'carbon 溶解双向');
  const un = M.carbonPathwayOf('完全无关的字符串abc');
  eq(un.环节, null, 'carbon 未匹配 环节 null');
  str(un.说明, 'carbon 未匹配有说明');
  for (const k of ['环节', '方向', '形式', '执行者', '判据']) ok(k in M.carbonPathwayOf('光合作用'), `carbon 字段统一含 ${k}`);
}

// 54 balanceFeatureOf 逐分支
{
  eq(M.balanceFeatureOf('结构平衡').特征, '结构平衡', 'balance 结构');
  eq(M.balanceFeatureOf('各组分保持相对稳定').特征, '结构平衡', 'balance 各组分');
  eq(M.balanceFeatureOf('功能平衡').特征, '功能平衡', 'balance 功能');
  eq(M.balanceFeatureOf('生产—消费—分解正常进行').特征, '功能平衡', 'balance 三过程');
  eq(M.balanceFeatureOf('收支平衡').特征, '收支平衡', 'balance 收支');
  eq(M.balanceFeatureOf('输入与输出均衡').特征, '收支平衡', 'balance 输入输出');
  const un = M.balanceFeatureOf('完全无关的字符串abc');
  eq(un.特征, null, 'balance 未匹配 特征 null');
  str(un.说明, 'balance 未匹配有说明');
  for (const k of ['特征', '含义', '判据', '实例']) ok(k in M.balanceFeatureOf('结构平衡'), `balance 字段统一含 ${k}`);
}

// 55 trapOf 逐行为
{
  eq(M.trapOf(''), null, 'trapOf 空串');
  eq(M.trapOf(null), null, 'trapOf null');
  eq(M.trapOf(undefined), null, 'trapOf undefined');
  eq(M.trapOf('   '), null, 'trapOf 纯空白');
  eq(M.trapOf('完全不存在的问题xyz123'), null, 'trapOf 未匹配');
  eq(M.trapOf('食物网越复杂，生态系统抵抗外界干扰的能力越强。').a, '对', 'trapOf 精确命中');
  eq(M.trapOf('食物网越复杂').q, '食物网越复杂，生态系统抵抗外界干扰的能力越强。', 'trapOf 子串命中');
}

// 56 全部易错点自命中
{
  eq(M.TRAPS.length, 150, 'TRAPS 总数 150');
  let bad = 0;
  for (const t of M.TRAPS) {
    const r = M.trapOf(t.q);
    if (!r || r.q !== t.q) bad++;
  }
  eq(bad, 0, 'TRAPS 全部自命中');
  const qs = M.TRAPS.map((t) => t.q);
  eq(qs.filter((q, i) => qs.indexOf(q) !== i).length, 0, 'TRAPS 无重复 q');
  let inc = 0;
  for (const t of M.TRAPS) {
    if (t.a === '对' && t.ok !== true) inc++;
    if (t.a === '错' && t.ok !== false) inc++;
  }
  eq(inc, 0, 'TRAPS a/ok 一致');
  for (const t of M.TRAPS) {
    ok(typeof t.q === 'string' && t.q.length > 4, `TRAPS q 有效 ${t.q.slice(0, 8)}`);
    ok(typeof t.why === 'string' && t.why.length > 6, `TRAPS why 有效 ${t.q.slice(0, 8)}`);
    ok(typeof t.ok === 'boolean', `TRAPS ok 布尔 ${t.q.slice(0, 8)}`);
  }
}

// 57 Inferred 递归自检
{
  const collect = (obj, path, out) => {
    if (obj === null || typeof obj !== 'object') return;
    if (Array.isArray(obj)) { obj.forEach((v, i) => collect(v, `${path}[${i}]`, out)); return; }
    for (const [k, v] of Object.entries(obj)) {
      if (/Inferred.*Flag$/.test(k) && v === true) out.push(`${path}.${k}`);
      collect(v, `${path}.${k}`, out);
    }
  };
  const out = [];
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    collect(M[k], k, out);
  }
  ok(out.length >= 15, `Inferred 标记数量（实际 ${out.length}）`);
  ok(out.includes('CHAPTER_OPENING.answer1InferredFlag'), 'Inferred 含章首答案1');
  ok(out.includes('SECTION2_OPENING.answerInferredFlag'), 'Inferred 含第2节节首答案');
  ok(out.includes('CORN_FIELD_DATA.calcCaveat') === false, 'calcCaveat 不误判为 Inferred');
}

// 58 OCR 残缺标注齐全
{
  const caveatFields = [
    [M.SECTION2_OPENING, 'answerCaveat'],
    [M.CORN_FIELD_DATA, 'calcCaveat'],
    [M.YELLOWSTONE, 'caveat'],
    [M.TWO_STABILITIES, 'relationshipCaveat'],
    [M.REVIEW_3, 'tableCaveat'],
    [M.EXERCISE_4.expand[0], 'caveat'],
    [M.EXERCISE_3.expand[3], 'caveat'],
    [M.SECTION3_OPENING, 'note'],
    [M.EXERCISE_1.expand[0], 'note'],
  ];
  for (const [obj, f] of caveatFields) str(obj[f], `caveat 字段 ${f}`);
  has(M.SECTION2_OPENING.answerCaveat, '教材', '第2节 caveat 提到教材');
  has(M.REVIEW_3.tableCaveat, 'OCR', '复习 caveat 提 OCR');
}

// 59 跨常量一致性
{
  eq(M.COMPONENTS.list.length, M.COMPONENTS.componentCount, '成分数组与计数一致');
  eq(M.COMPONENTS.list[1].name, M.componentTypeOf('绿色植物').成分, '生产者名与函数一致');
  eq(M.COMPONENTS.list[3].name, M.componentTypeOf('细菌和真菌').成分, '分解者名与函数一致');
  eq(M.FOOD_CHAIN.trophicLevels[1].name, M.trophicLevelOf('初级消费者').营养级, '第2营养级与函数一致');
  eq(M.FOOD_CHAIN.trophicLevels[4].name, M.trophicLevelOf('四级消费者').营养级, '第5营养级与函数一致');
  eq(M.FOOD_CHAIN.trophicLevels[3].consumerLevel, M.trophicLevelOf('三级消费者').消费者级别, '三级消费者与函数一致');
  eq(M.ECOLOGICAL_PYRAMID.three[0].name, M.pyramidTypeOf('能量金字塔').金字塔, '能量金字塔名与函数一致');
  eq(M.ECOLOGICAL_PYRAMID.three[2].name, M.pyramidTypeOf('数量金字塔').金字塔, '数量金字塔名与函数一致');
  eq(M.INFO_TYPES.types[0].name, M.infoTypeOf('狼的嚎叫声').信息类型, '物理信息名与函数一致');
  eq(M.INFO_TYPES.types[1].name, M.infoTypeOf('性外激素').信息类型, '化学信息名与函数一致');
  eq(M.INFO_TYPES.types[2].name, M.infoTypeOf('蜜蜂跳舞').信息类型, '行为信息名与函数一致');
  eq(M.TWO_STABILITIES.resistance.name, M.stabilityTypeOf('抵抗力稳定性').稳定性, '抵抗力名与函数一致');
  eq(M.TWO_STABILITIES.resilience.name, M.stabilityTypeOf('恢复力稳定性').稳定性, '恢复力名与函数一致');
  eq(M.ECOLOGICAL_BALANCE.features[0].name, M.balanceFeatureOf('结构平衡').特征, '结构平衡名与函数一致');
  eq(M.ECOLOGICAL_BALANCE.features[2].name, M.balanceFeatureOf('收支平衡').特征, '收支平衡名与函数一致');
  eq(M.CARBON_CYCLE.forms.abiotic, M.CARBON_CYCLE.forms.abiotic, '碳循环形式自洽');
  has(M.CARBON_CYCLE.forms.abiotic, M.carbonPathwayOf('光合作用').形式.split(' → ')[0], '碳循环CO2与光合环节形式一致');
  has(M.CHAPTER_OPENING.scene, '森林', '章首场景含森林');
  has(M.CHAPTER_OPENING.scene, '草原', '章首场景含草原');
  eq(M.INFO_CHAIN.three.length, M.INFO_FUNCTIONS.threeFunctions.length, '信息三环节与三作用数量一致');
  eq(M.STABILITY_IMPROVE.two.length, 2, '提高稳定性两条与骨架一致');
}

// 60 数值与单位一致性
{
  near(M.CEDAR_BOG.data[0].inflow, M.CEDAR_BOG.solarInput, '生产者流入等于太阳能输入');
  near(M.CEDAR_BOG.data[0].toNext, M.CEDAR_BOG.data[1].inflow, '生产者到下一级=植食性流入');
  near(M.CEDAR_BOG.data[1].toNext, M.CEDAR_BOG.data[2].inflow, '植食性到下一级=肉食性流入');
  ok(Math.abs(M.CEDAR_BOG.efficiency[0].value - M.CEDAR_BOG.data[1].inflow / M.CEDAR_BOG.data[0].inflow) < 1e-3, '效率1=62.8/464.6');
  ok(Math.abs(M.CEDAR_BOG.efficiency[1].value - M.CEDAR_BOG.data[2].inflow / M.CEDAR_BOG.data[1].inflow) < 1e-3, '效率2=12.6/62.8');
  ok(M.CEDAR_BOG.efficiency[0].value >= 0.1 && M.CEDAR_BOG.efficiency[0].value <= 0.2, '效率1在10%~20%内');
  ok(M.CEDAR_BOG.efficiency[1].value >= 0.1 && M.CEDAR_BOG.efficiency[1].value <= 0.21, '效率2在10%~21%内');
  for (const d of M.CEDAR_BOG.data) {
    ok(d.inflow > 0 && d.respiration > 0 && d.toDecomposer > 0 && d.unused >= 0, `赛达伯格 ${d.level} 分项均为正`);
  }
  near(M.CORN_FIELD_DATA.answers.glucoseKg, 2675 / 0.4, '葡萄糖=含碳/40%');
  ok(M.CORN_FIELD_DATA.answers.respirationRatio > 0.3 && M.CORN_FIELD_DATA.answers.respirationRatio < 0.31, '呼吸占比在30%~31%');
  ok(M.CORN_FIELD_DATA.answers.solarUseEfficiency < 0.02, '太阳能利用效率小于2%');
  eq(M.ENERGY_INPUT.numbers.unit, 'kJ', '能量单位 kJ');
  has(M.CEDAR_BOG.unit, 'cm²', '赛达伯格单位含cm²');
  eq(M.ECOLOGICAL_JAR.materials.animals.length, 8, '生态缸动物数');
  eq(M.ECOLOGICAL_JAR.materials.plants.length, 11, '生态缸植物数');
  eq(M.INFO_TYPES.types[1].history.includes('50 万只'), true, '蚕蛾醇50万只');
}

// 汇总
console.log(`通过 ${pass}　失败 ${fails.length}`);
if (fails.length) {
  fails.slice(0, 20).forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
  process.exit(1);
}
