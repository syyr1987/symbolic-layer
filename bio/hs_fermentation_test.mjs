import * as M from './hs_fermentation.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const near = (a, b, label) => ok(Math.abs(a - b) < 1e-6, `${label}（${a} vs ${b}）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);

/* ---------- 01 导出完整性 ---------- */
{
  const expected = ['ACETIC_ACID_BACTERIA','AGRICULTURE_INDUSTRY','ASEPTIC_TECH','BEER','CHAPTER_OPENING','CHAPTER_SUMMARY','CONGO_RED','COUNT_METHODS','DISINFECTION_METHODS','ENGINEERING_STEPS','EXERCISE_2','EXERCISE_3','FERMENTATION_DEF','FERMENTATION_FEATURES','FERMENTATION_SKELETON','FERMENTER','FOOD_ADDITIVES','FOOD_INDUSTRY','FRUIT_VINEGAR','FRUIT_WINE','FURU','HEPATITIS_B_VACCINE','HIGH_THROUGHPUT','LACTIC_ACID_BACTERIA','MEDICINE_INDUSTRY','MEDIUM','MEDIUM_NUTRIENTS','MEDIUM_REQUIREMENTS','NITRITE','OTHER_APPLICATIONS','PAOCAI','PURE_CULTURE','REVIEW_1','SECTION1_OPENING','SECTION2_OPENING','SECTION3_OPENING','SELECTIVE_MEDIUM','SOIL_SAMPLING','SPREAD_PLATE','STERILIZATION_METHODS','STREAK_PLATE','TECH_ROAD','THERMUS_AQUATICUS','TRADITIONAL_DEF','TRADITIONAL_LIMITS','TRAPS','UREA_MEDIUM','YEAST'];
  const fns = ['applicationOf','countOf','engineeringStepOf','fermentationTypeOf','mediumOf','microbeOf','pureCultureOf','sterilizationOf','trapOf'];
  const keys = Object.keys(M);
  eq(keys.length, expected.length + fns.length, '导出总数 57');
  for (const k of expected) ok(keys.includes(k), `导出含常量 ${k}`);
  for (const k of fns) eq(typeof M[k], 'function', `导出含函数 ${k}`);
  arr(M.TRAPS, 'TRAPS 是非空数组');
}

/* ---------- 02 章首 ---------- */
{
  has(M.CHAPTER_OPENING.scene, '馒头夹着腐乳', '章首场景');
  eq(M.CHAPTER_OPENING.questions.length, 5, '章首五问');
  eq(M.CHAPTER_OPENING.products.length, 3, '章首三产品');
  has(M.CHAPTER_OPENING.def, '利用微生物的特定功能', '发酵工程定义');
  has(M.CHAPTER_OPENING.def, '规模化生产', '发酵工程定义含规模化');
  has(M.CHAPTER_OPENING.scope, '菌种的选育和培养', '涉及范围含菌种选育');
  has(M.CHAPTER_OPENING.scope, '产物的分离和提纯', '涉及范围含分离提纯');
  has(M.CHAPTER_OPENING.key, '现代工程技术', '骨架句');
}

/* ---------- 03 科技探索之路 ---------- */
{
  const ev = M.TECH_ROAD.events;
  eq(ev.length, 9, '科技探索之路 9 个节点');
  const years = ev.map((e) => e.year).join('|');
  has(years, '9 000 年前', '含 9000 年前');
  has(years, '1857', '含 1857');
  has(years, '1897', '含 1897');
  has(years, '1957', '含 1957');
  const e1857 = ev.find((e) => e.year === '1857');
  has(e1857.event, '活的酵母菌', '1857 事件内容');
  has(e1857.who, '法国微生物学家', '巴斯德国籍');
  has(e1857.who, '1822', '巴斯德生年');
  const e40 = ev.find((e) => e.year.includes('40 年代'));
  has(e40.event, '青霉素', '40 年代含青霉素');
  has(e40.event, '深层通气液体发酵技术', '40 年代含深层通气');
  has(M.TECH_ROAD.bacillusNote, '需氧型', '青霉素产生菌需氧');
  has(M.TECH_ROAD.geneNote, '人胰岛素', '基因工程产物含胰岛素');
  has(M.TECH_ROAD.early, '战国时期盛酒的铜器', '早期实物证据');
}

/* ---------- 04 本章小结 ---------- */
{
  eq(M.CHAPTER_SUMMARY.conceptCount, 4, '小结概念数 4');
  eq(M.CHAPTER_SUMMARY.concepts.length, 4, '小结概念数组 4 项');
  eq(M.CHAPTER_SUMMARY.developmentCount, 3, '小结素养数 3');
  eq(M.CHAPTER_SUMMARY.developments.length, 3, '小结素养数组 3 项');
  const c = M.CHAPTER_SUMMARY.concepts.join('');
  has(c, '混合菌种的固体发酵和半固体发酵', '小结含传统发酵形式');
  has(c, '获得微生物纯培养物是发酵工程的重要基础', '小结含纯培养是基础');
  has(c, '平板划线法和稀释涂布平板法', '小结含两种分离法');
  has(c, '选择培养基', '小结含选择培养基');
  has(c, '发酵工程在农业、食品工业、医药工业', '小结含应用领域');
  const d = M.CHAPTER_SUMMARY.developments.join('');
  has(d, '尝试运用传统发酵技术制作发酵食品', '素养 1');
  has(d, '认同我国有历史悠久的传统发酵技术', '素养 2');
  has(d, '发酵工程是在传统发酵技术的基础上发展起来的', '素养 3');
}

/* ---------- 05 本章骨架 ---------- */
{
  eq(M.FERMENTATION_SKELETON.layers.length, 3, '骨架三层');
  const ln = M.FERMENTATION_SKELETON.layers.map((x) => x.layer).join('|');
  has(ln, '菌种层', '骨架含菌种层');
  has(ln, '条件层', '骨架含条件层');
  has(ln, '工程层', '骨架含工程层');
  has(M.FERMENTATION_SKELETON.oneLine, '让对的微生物在对的条件下干活', '骨架一句话');
  has(M.FERMENTATION_SKELETON.oneLine, '菌种要纯', '骨架三主线之一');
  has(M.FERMENTATION_SKELETON.oneLine, '过程要净', '骨架三主线之二');
  has(M.FERMENTATION_SKELETON.oneLine, '条件要准', '骨架三主线之三');
  str(M.FERMENTATION_SKELETON.thread, '骨架主线说明');
}

/* ---------- 06 第1节节首 ---------- */
{
  has(M.SECTION1_OPENING.poem, '葡萄美酒夜光杯', '节首诗');
  eq(M.SECTION1_OPENING.poet, '唐·王翰', '节首诗作者');
  has(M.SECTION1_OPENING.question, '醇厚浓郁', '节首设问含酒的特征');
  has(M.SECTION1_OPENING.question, '酸味柔和', '节首设问含醋的特征');
  eq(M.SECTION1_OPENING.questions.length, 3, '节首三问');
}

/* ---------- 07 发酵定义 ---------- */
{
  eq(M.FERMENTATION_DEF.name, '发酵', '发酵名称');
  eq(M.FERMENTATION_DEF.english, 'fermentation', '发酵英文');
  has(M.FERMENTATION_DEF.def, '在适宜的条件下', '发酵定义含适宜条件');
  has(M.FERMENTATION_DEF.def, '通过微生物的代谢转化', '发酵定义含代谢转化');
  has(M.FERMENTATION_DEF.discoverer, '1857', '发酵发现年份');
  has(M.FERMENTATION_DEF.discoverer, '巴斯德', '发酵发现者');
  has(M.FERMENTATION_DEF.principle, '不同的微生物具有产生不同代谢物的能力', '发酵原理');
}

/* ---------- 08 传统发酵技术定义 ---------- */
{
  has(M.TRADITIONAL_DEF.def, '直接利用原材料中天然存在的微生物', '传统发酵定义前半');
  has(M.TRADITIONAL_DEF.def, '前一次发酵保存下来的', '传统发酵定义后半');
  has(M.TRADITIONAL_DEF.form, '混合菌种的固体发酵及半固体发酵', '传统发酵形式');
  has(M.TRADITIONAL_DEF.form, '家庭式或作坊式', '传统发酵规模');
  eq(M.TRADITIONAL_DEF.products.length, 7, '传统发酵产品 7 类');
  has(M.TRADITIONAL_DEF.products.join(''), '豆豉', '产品含豆豉');
  has(M.TRADITIONAL_DEF.products.join(''), '腐乳', '产品含腐乳');
}

/* ---------- 09 腐乳 ---------- */
{
  eq(M.FURU.name, '腐乳', '腐乳名称');
  has(M.FURU.history, '公元 5 世纪', '腐乳历史世纪');
  has(M.FURU.history, '北魏', '腐乳历史朝代');
  eq(M.FURU.main, '毛霉', '腐乳主菌是毛霉');
  eq(M.FURU.microbes.length, 3, '腐乳参与微生物 3 类');
  has(M.FURU.mechanism, '小分子的肽和氨基酸', '腐乳机制');
  has(M.FURU.why, '味道鲜美', '腐乳味道');
  has(M.FURU.why, '易于消化吸收', '腐乳易消化');
}

/* ---------- 10 乳酸菌 ---------- */
{
  eq(M.LACTIC_ACID_BACTERIA.type, '厌氧细菌', '乳酸菌是厌氧细菌');
  has(M.LACTIC_ACID_BACTERIA.reaction, 'C6H12O6', '乳酸菌反应含葡萄糖');
  has(M.LACTIC_ACID_BACTERIA.reaction, 'C3H6O3', '乳酸菌反应含乳酸');
  ok(!M.LACTIC_ACID_BACTERIA.reaction.includes('CO2'), '乳酸菌反应不产 CO2');
  eq(M.LACTIC_ACID_BACTERIA.uses.length, 2, '乳酸菌两个用途');
  eq(M.LACTIC_ACID_BACTERIA.common.length, 2, '常见乳酸菌两种');
  has(M.LACTIC_ACID_BACTERIA.common.join(''), '乳酸链球菌', '含乳酸链球菌');
  has(M.LACTIC_ACID_BACTERIA.common.join(''), '乳酸杆菌', '含乳酸杆菌');
  has(M.LACTIC_ACID_BACTERIA.distribution, '肠道', '乳酸菌分布含肠道');
}

/* ---------- 11 酵母菌 ---------- */
{
  eq(M.YEAST.type, '一类单细胞真菌', '酵母菌是单细胞真菌');
  eq(M.YEAST.metabolism, '兼性厌氧微生物', '酵母菌兼性厌氧');
  has(M.YEAST.reaction, 'C2H5OH', '酵母菌反应含酒精');
  has(M.YEAST.reaction, '2CO2', '酵母菌反应含 CO2');
  has(M.YEAST.optimum, '28 ℃', '酵母菌最适温度');
  eq(M.YEAST.uses.length, 2, '酵母菌两个用途');
  has(M.YEAST.uses.join(''), '馒头', '用途含馒头');
}

/* ---------- 12 醋酸菌 ---------- */
{
  eq(M.ACETIC_ACID_BACTERIA.type, '好氧细菌', '醋酸菌是好氧细菌');
  has(M.ACETIC_ACID_BACTERIA.reactionSugar, 'CH3COOH', '有糖反应含乙酸');
  has(M.ACETIC_ACID_BACTERIA.reactionSugar, '2O2', '有糖反应含 O2');
  has(M.ACETIC_ACID_BACTERIA.reactionAlcohol, 'C2H5OH', '缺糖反应含乙醇');
  has(M.ACETIC_ACID_BACTERIA.condition, '乙醛', '缺糖途径含乙醛');
  has(M.ACETIC_ACID_BACTERIA.optimum, '30〜35 ℃', '醋酸菌最适温度');
}

/* ---------- 13 泡菜 ---------- */
{
  has(M.PAOCAI.principle, '植物体表面天然的乳酸菌', '泡菜原理');
  has(M.PAOCAI.acid, '0.4%〜0.8%', '泡菜乳酸最佳质量分数');
  has(M.PAOCAI.salt, '5%〜20%', '泡菜盐水质量分数');
  has(M.PAOCAI.fill, '八成满', '泡菜装八成满');
  has(M.PAOCAI.waterSeal, '水槽中注满水', '泡菜水封');
  eq(M.PAOCAI.questions.length, 2, '泡菜两个设问');
  eq(M.PAOCAI.answersInferred.length, 2, '泡菜两个推断答案');
  eq(M.PAOCAI.answersInferredFlag, true, '泡菜推断标记');
  has(M.PAOCAI.nitrite, '亚硝酸盐', '泡菜含亚硝酸盐');
}

/* ---------- 14 果酒 ---------- */
{
  has(M.FRUIT_WINE.principle, '果皮表面附着有大量的不同种类的野生酵母菌', '果酒原理');
  has(M.FRUIT_WINE.sterilize, '70%', '器具消毒酒精体积分数');
  has(M.FRUIT_WINE.wash, '冲洗 1〜2 次', '葡萄冲洗次数');
  has(M.FRUIT_WINE.space, '1/3', '果酒留 1/3 空间');
  has(M.FRUIT_WINE.temperature, '18〜30 ℃', '果酒温度');
  has(M.FRUIT_WINE.vent, '拧松', '果酒拧松瓶盖');
  has(M.FRUIT_WINE.vent, '不是打开瓶盖', '果酒强调不是打开');
  has(M.FRUIT_WINE.vent, '12 h', '果酒排气间隔');
  has(M.FRUIT_WINE.duration, '10〜12 d', '果酒发酵时长');
}

/* ---------- 15 果醋 ---------- */
{
  has(M.FRUIT_VINEGAR.principle, '有氧的条件下', '果醋需有氧');
  has(M.FRUIT_VINEGAR.step, '盖上一层纱布', '果醋盖纱布');
  has(M.FRUIT_VINEGAR.temperature, '30〜35 ℃', '果醋温度');
  has(M.FRUIT_VINEGAR.temperature, '7〜8 d', '果醋时长');
  has(M.FRUIT_VINEGAR.oxygen, '好氧细菌', '果醋通气原因');
  eq(M.FRUIT_VINEGAR.devices.includes('C 同学'), true, '果醋三种装置含 C 同学');
}

/* ---------- 16 亚硝酸盐 ---------- */
{
  eq(M.NITRITE.name, '亚硝酸盐', '亚硝酸盐名称');
  has(M.NITRITE.risk, '摄入过量', '亚硝酸盐风险');
  has(M.NITRITE.risk, '甚至死亡', '亚硝酸盐严重后果');
  has(M.NITRITE.experiment, '跟踪检测', '亚硝酸盐检测');
  str(M.NITRITE.caveat, '亚硝酸盐 OCR 缺注');
}

/* ---------- 17 传统发酵局限 ---------- */
{
  has(M.TRADITIONAL_LIMITS.problem, '菌种差异', '局限含菌种差异');
  has(M.TRADITIONAL_LIMITS.problem, '杂菌情况不明', '局限含杂菌不明');
  has(M.TRADITIONAL_LIMITS.problem, '缺乏标准', '局限含缺乏标准');
  has(M.TRADITIONAL_LIMITS.solution, '单一菌种', '解决方案是单一菌种');
  str(M.TRADITIONAL_LIMITS.question, '技术与工程的区别');
}

/* ---------- 18 第1节练习 ---------- */
{
  const j = M.EXERCISE_2.concept.judge[0];
  eq(j.items.length, 3, '第1节练习判断题 3 小问');
  eq(j.items[0].a, '错', '营养物质浓度越高越有利→错');
  eq(j.items[1].a, '对', '消毒和灭菌程度有差异→对');
  eq(j.items[2].a, '错', '纯培养物是不含代谢废物→错');
  const c = M.EXERCISE_2.concept.choice[0];
  eq(c.n, 2, '第1节选择题号 2');
  eq(c.sub.length, 3, '摇床转速题 3 小问');
  eq(c.aInferredFlag, true, '摇床转速题推断标记');
  eq(M.EXERCISE_2.extend.length, 6, '第1节拓展应用 6 题');
  const n4 = M.EXERCISE_2.extend.find((x) => x.n === 4);
  eq(n4.a, 'D', '稀释涂布计数原理选 D');
  eq(n4.choice.length, 4, '该题 4 个选项');
  const n3 = M.EXERCISE_2.extend.find((x) => x.n === 3);
  eq(n3.items.length, 3, '石油降解菌判断题 3 小问');
  eq(n3.items[0].a, '对', '石油培养基是选择培养基→对');
  eq(n3.items[2].a, '对', '被污染土壤更易分离→对');
}

/* ---------- 19 第2节节首 ---------- */
{
  has(M.SECTION2_OPENING.scene, '酸奶', '第2节节首场景');
  has(M.SECTION2_OPENING.problem, '杂菌混入', '第2节问题');
  eq(M.SECTION2_OPENING.questions.length, 3, '第2节三问');
  has(M.SECTION2_OPENING.premise, '发酵工程的重要基础', '前提句');
  eq(M.SECTION2_OPENING.twoTasks.length, 2, '两个任务');
  has(M.SECTION2_OPENING.microbeDef, '细菌、真菌、病毒', '微生物定义');
  has(M.SECTION2_OPENING.scope, '细菌和真菌', '本章范围');
}

/* ---------- 20 培养基 ---------- */
{
  eq(M.MEDIUM.english, 'culture medium', '培养基英文');
  has(M.MEDIUM.def, '供其生长繁殖的营养基质', '培养基定义');
  has(M.MEDIUM.purpose, '培养、分离、鉴定、保存', '培养基用途四动词');
  has(M.MEDIUM.liquid, '不含凝固剂', '液体培养基');
  has(M.MEDIUM.agar, '琼脂固体培养基', '琼脂固体培养基');
  has(M.MEDIUM.colony, '肉眼可见的菌落', '菌落定义');
  has(M.MEDIUM.colony, 'colony', '菌落英文');
}

/* ---------- 21 培养基营养构成 ---------- */
{
  eq(M.MEDIUM_NUTRIENTS.components.length, 4, '营养构成表 4 项');
  eq(M.MEDIUM_NUTRIENTS.fourKinds.length, 4, '四大类营养');
  eq(M.MEDIUM_NUTRIENTS.fourKinds.join(''), '水碳源氮源无机盐', '四大类营养内容');
  const beef = M.MEDIUM_NUTRIENTS.components.find((x) => x.name === '牛肉膏');
  eq(beef.amount, '5 g', '牛肉膏 5 g');
  has(beef.provides, '磷酸盐', '牛肉膏提供磷酸盐');
  const pep = M.MEDIUM_NUTRIENTS.components.find((x) => x.name === '蛋白胨');
  eq(pep.amount, '10 g', '蛋白胨 10 g');
  has(pep.provides, '维生素', '蛋白胨提供维生素');
  has(M.MEDIUM_NUTRIENTS.table, '1 000 mL', '表题含 1000 mL');
  has(M.MEDIUM_NUTRIENTS.note, '来源于动物', '牛肉膏蛋白胨来源');
}

/* ---------- 22 培养基需求 ---------- */
{
  eq(M.MEDIUM_REQUIREMENTS.cases.length, 4, '培养需求 4 种情况');
  const m = M.MEDIUM_REQUIREMENTS.cases.map((x) => `${x.need}:${x.measure}`).join('|');
  has(m, '乳酸杆菌:需要在培养基中添加维生素', '乳酸杆菌需维生素');
  has(m, '霉菌:一般需要将培养基调至酸性', '霉菌需酸性');
  has(m, '细菌:一般需要将培养基调至中性或弱碱性', '细菌需中性或弱碱性');
  has(m, '厌氧微生物:需要提供无氧的条件', '厌氧需无氧');
  has(M.MEDIUM_REQUIREMENTS.base, 'pH', '需求含 pH');
}

/* ---------- 23 无菌技术总论 ---------- */
{
  has(M.ASEPTIC_TECH.core, '防止杂菌污染', '无菌技术核心');
  has(M.ASEPTIC_TECH.disinfection.def, '较为温和', '消毒是温和的');
  has(M.ASEPTIC_TECH.disinfection.def, '一部分微生物', '消毒杀一部分');
  has(M.ASEPTIC_TECH.sterilization.def, '强烈', '灭菌是强烈的');
  has(M.ASEPTIC_TECH.sterilization.def, '所有的微生物', '灭菌杀全部');
  has(M.ASEPTIC_TECH.sterilization.def, '芽孢和孢子', '灭菌含芽孢和孢子');
  eq(M.ASEPTIC_TECH.scope.length, 2, '无菌技术两方面');
  has(M.ASEPTIC_TECH.bench, '超净工作台', '超净工作台');
  has(M.ASEPTIC_TECH.bench, '酒精灯火焰附近', '酒精灯火焰附近');
  has(M.ASEPTIC_TECH.bioDisinfection, '寄生于多种细菌体内', '生物消毒举例');
}

/* ---------- 24 消毒方法 ---------- */
{
  eq(M.DISINFECTION_METHODS.all.length, 5, '消毒五法');
  has(M.DISINFECTION_METHODS.boiling.param, '100 ℃', '煮沸温度');
  has(M.DISINFECTION_METHODS.boiling.param, '5〜6 min', '煮沸时间');
  has(M.DISINFECTION_METHODS.boiling.effect, '营养细胞', '煮沸杀营养细胞');
  has(M.DISINFECTION_METHODS.boiling.effect, '一部分芽孢', '煮沸只杀一部分芽孢');
  has(M.DISINFECTION_METHODS.pasteurization.param, '62〜65 ℃', '巴氏低温段');
  has(M.DISINFECTION_METHODS.pasteurization.param, '80〜90 ℃', '巴氏高温段');
  has(M.DISINFECTION_METHODS.pasteurization.effect, '基本不会破坏牛奶的营养成分', '巴氏保营养');
  has(M.DISINFECTION_METHODS.chemical.param, '氯气', '化学消毒含氯气');
  has(M.DISINFECTION_METHODS.uv.param, '30 min', '紫外线 30 min');
  has(M.DISINFECTION_METHODS.uv.enhance, '石炭酸', '紫外线增效剂');
}

/* ---------- 25 灭菌方法 ---------- */
{
  eq(M.STERILIZATION_METHODS.all.length, 3, '灭菌三法');
  has(M.STERILIZATION_METHODS.moist.param, '100 kPa', '湿热压力');
  has(M.STERILIZATION_METHODS.moist.param, '121 ℃', '湿热温度');
  has(M.STERILIZATION_METHODS.moist.param, '15〜30 min', '湿热时间');
  has(M.STERILIZATION_METHODS.moist.note, '效果最好', '蒸汽灭菌效果最好');
  has(M.STERILIZATION_METHODS.dry.param, '160〜170 ℃', '干热温度');
  has(M.STERILIZATION_METHODS.dry.param, '2〜3 h', '干热时间');
  has(M.STERILIZATION_METHODS.dry.use, '培养皿', '干热用于培养皿');
  has(M.STERILIZATION_METHODS.flaming.param, '充分燃烧层', '灼烧在充分燃烧层');
  has(M.STERILIZATION_METHODS.flaming.effect, '迅速彻底', '灼烧迅速彻底');
  has(M.STERILIZATION_METHODS.flaming.extra, '试管口', '灼烧也用于试管口');
}

/* ---------- 26 纯培养 ---------- */
{
  has(M.PURE_CULTURE.def, '由单一个体繁殖所获得的微生物群体', '纯培养物定义');
  eq(M.PURE_CULTURE.steps.length, 5, '纯培养五步');
  eq(M.PURE_CULTURE.steps.join(''), '配制培养基灭菌接种分离培养', '五步内容');
  eq(M.PURE_CULTURE.methods.length, 2, '两种分离法');
  has(M.PURE_CULTURE.colonyDef, '肉眼可见的', '菌落定义含肉眼可见');
  has(M.PURE_CULTURE.singleColony, '单个微生物繁殖形成的纯培养物', '单菌落定义');
}

/* ---------- 27 平板划线 ---------- */
{
  has(M.STREAK_PLATE.principle, '连续划线', '平板划线原理');
  has(M.STREAK_PLATE.principle, '逐步稀释分散', '平板划线目的');
  eq(M.STREAK_PLATE.steps.length, 7, '平板划线 7 步');
  has(M.STREAK_PLATE.steps[0], '烧红', '第一步灼烧至烧红');
  has(M.STREAK_PLATE.steps[5], '三至五条平行线', '每次划三至五条');
  has(M.STREAK_PLATE.steps[6], '末端', '从末端开始下一次');
  has(M.STREAK_PLATE.repeat, '第三、四、五次', '重复划线');
  has(M.STREAK_PLATE.caution, '不要将最后一次的划线与第一次的划线相连', '划线警示');
}

/* ---------- 28 稀释涂布 ---------- */
{
  eq(M.SPREAD_PLATE.steps.length, 6, '稀释涂布 6 步');
  has(M.SPREAD_PLATE.steps[1], '10 g', '土样 10 g');
  has(M.SPREAD_PLATE.steps[1], '90 mL', '无菌水 90 mL');
  has(M.SPREAD_PLATE.steps[1], '9 mL', '稀释管 9 mL');
  has(M.SPREAD_PLATE.steps[2], '0.1 mL', '取 0.1 mL');
  eq(M.SPREAD_PLATE.dilution.length, 7, '稀释梯度 7 级');
  eq(M.SPREAD_PLATE.volume, '0.1 mL', '涂布体积');
  has(M.SPREAD_PLATE.culture, '30〜37 ℃', '涂布后培养温度');
  has(M.SPREAD_PLATE.culture, '1〜2 d', '涂布后培养时间');
  has(M.SPREAD_PLATE.caution, '以免引燃酒精', '涂布器酒精警示');
}

/* ---------- 29 选择培养基 ---------- */
{
  eq(M.SELECTIVE_MEDIUM.english, 'selective medium', '选择培养基英文');
  has(M.SELECTIVE_MEDIUM.def, '允许特定种类的微生物生长', '选择培养基定义前半');
  has(M.SELECTIVE_MEDIUM.def, '抑制或阻止其他种类微生物生长', '选择培养基定义后半');
  has(M.SELECTIVE_MEDIUM.principle, '营养、温度和 pH', '选择三要素');
  has(M.SELECTIVE_MEDIUM.why, '不是优势种群', '需选择的理由');
}

/* ---------- 30 水生栖热菌 ---------- */
{
  eq(M.THERMUS_AQUATICUS.latin, 'Thermus aquaticus', '水生栖热菌拉丁名');
  has(M.THERMUS_AQUATICUS.discovery, '1973 年', '发现年份');
  has(M.THERMUS_AQUATICUS.discovery, '黄石国家公园', '发现地点');
  has(M.THERMUS_AQUATICUS.use, 'PCR', '用途含 PCR');
  has(M.THERMUS_AQUATICUS.use, '聚合酶链式反应', 'PCR 中文');
  has(M.THERMUS_AQUATICUS.why, '70〜80 ℃', '耐温范围');
}

/* ---------- 31 尿素培养基 ---------- */
{
  eq(M.UREA_MEDIUM.formula, 'CO(NH2)2', '尿素分子式');
  has(M.UREA_MEDIUM.property, '含氮量高', '尿素含氮量高');
  has(M.UREA_MEDIUM.enzyme, '脲酶', '尿素分解靠脲酶');
  has(M.UREA_MEDIUM.pathway, 'NH3', '尿素分解产 NH3');
  eq(M.UREA_MEDIUM.medium.尿素, '1.0 g', '尿素 1.0 g');
  eq(M.UREA_MEDIUM.medium.葡萄糖, '10.0 g', '葡萄糖 10.0 g');
  eq(M.UREA_MEDIUM.medium.琼脂, '15.0 g', '琼脂 15.0 g');
  eq(M.UREA_MEDIUM.medium.KH2PO4, '1.4 g', 'KH2PO4 1.4 g');
  eq(M.UREA_MEDIUM.medium.Na2HPO4, '2.1 g', 'Na2HPO4 2.1 g');
  has(M.UREA_MEDIUM.onlyNitrogen, '唯一氮源', '尿素是唯一氮源');
}

/* ---------- 32 计数方法 ---------- */
{
  has(M.COUNT_METHODS.spreadPlate.range, '30〜300', '涂布计数范围');
  has(M.COUNT_METHODS.spreadPlate.replicate, '3 个平板', '重复 3 个平板');
  has(M.COUNT_METHODS.spreadPlate.bias, '比活菌的实际数目少', '涂布偏小');
  eq(M.COUNT_METHODS.spreadPlate.direction, '偏小', '涂布方向偏小');
  has(M.COUNT_METHODS.spreadPlate.bias, '两个或多个细胞连在一起', '偏小原因');
  has(M.COUNT_METHODS.spreadPlate.result, '菌落数而不是用活菌数', '结果表示');
  has(M.COUNT_METHODS.microscope.bias, '活菌数和死菌数的总和', '显微计数含死菌');
  eq(M.COUNT_METHODS.microscope.direction, '偏大', '显微方向偏大');
  has(M.COUNT_METHODS.microscope.difference, '血细胞计数板比细菌计数板厚', '两种计数板差异');
  has(M.COUNT_METHODS.microscope.plates, '计数原理相同', '计数板原理相同');
}

/* ---------- 33 土壤取样 ---------- */
{
  has(M.SOIL_SAMPLING.depth, '3〜8 cm', '取样深度');
  has(M.SOIL_SAMPLING.method, '铲去表层土', '取样先铲表层');
  has(M.SOIL_SAMPLING.sterilize, '铁铲和取样纸袋', '取样工具灭菌');
  has(M.SOIL_SAMPLING.dilution, '1×10⁴', '细菌计数稀释下限');
  has(M.SOIL_SAMPLING.dilution, '1×10⁶', '细菌计数稀释上限');
  has(M.SOIL_SAMPLING.range, '1×10³〜1×10⁷', '初做放宽范围');
}

/* ---------- 34 刚果红 ---------- */
{
  has(M.CONGO_RED.property, '红色复合物', '刚果红复合物');
  has(M.CONGO_RED.property, '纤维二糖', '刚果红不反应于纤维二糖');
  has(M.CONGO_RED.phenomenon, '透明圈', '刚果红透明圈');
  has(M.CONGO_RED.background, '70 亿吨', '纤维素年产量');
  has(M.CONGO_RED.background, '40%〜60%', '纤维素被分解比例');
}

/* ---------- 35 高通量筛选 ---------- */
{
  has(M.HIGH_THROUGHPUT.fact, '1%', '可培养微生物不到 1%');
  has(M.HIGH_THROUGHPUT.carrier, '微孔板', '高通量载体');
  has(M.HIGH_THROUGHPUT.capacity, '上千份', '高通量规模');
  eq(M.HIGH_THROUGHPUT.objects.length, 3, '筛选对象三类');
  has(M.HIGH_THROUGHPUT.bioreactor, '100 mL', '微型反应器体积');
}

/* ---------- 36 第2节练习 ---------- */
{
  const j = M.EXERCISE_2.concept.judge[0];
  eq(j.items.length, 3, '第2节判断题 3 小问');
  eq(M.EXERCISE_2.extend.length, 6, '第2节拓展应用 6 题');
  const n1 = M.EXERCISE_2.extend.find((x) => x.n === 1);
  eq(n1.sub.length, 3, '洗手实验 3 小问');
  has(n1.aInferred[1], '接种', '按指尖相当于接种');
  const n4 = M.EXERCISE_2.extend.find((x) => x.n === 4);
  eq(n4.a, 'D', '稀释涂布原理题选 D');
  has(n4.choice[3].t, '一个菌落一般来源于样品稀释液中的一个活菌', 'D 选项内容');
}

/* ---------- 37 第3节节首 ---------- */
{
  has(M.SECTION3_OPENING.scene, '青霉素', '第3节节首是青霉素');
  has(M.SECTION3_OPENING.scene, '第一个应用于临床的抗生素', '青霉素地位');
  has(M.SECTION3_OPENING.change, '160 万单位', '青霉素规格');
  has(M.SECTION3_OPENING.change, '1 元左右', '青霉素现价');
  eq(M.SECTION3_OPENING.questions.length, 3, '第3节三问');
  has(M.SECTION3_OPENING.formation, '密闭式发酵罐', '发酵工程形成条件');
}

/* ---------- 38 发酵工程六环节 ---------- */
{
  eq(M.ENGINEERING_STEPS.count, 6, '六环节');
  eq(M.ENGINEERING_STEPS.steps.length, 6, '六环节数组');
  has(M.ENGINEERING_STEPS.order, '菌种的选育', '顺序含菌种选育');
  has(M.ENGINEERING_STEPS.order, '扩大培养', '顺序含扩大培养');
  has(M.ENGINEERING_STEPS.order, '接种', '顺序含接种');
  has(M.ENGINEERING_STEPS.order, '分离、提纯', '顺序含分离提纯');
  const s1 = M.ENGINEERING_STEPS.steps[0];
  eq(s1.name, '菌种的选育', '第1环节名称');
  has(s1.detail, '诱变育种', '选育含诱变育种');
  has(s1.detail, '基因工程育种', '选育含基因工程育种');
  has(s1.example, '黑曲霉', '选育例含黑曲霉');
  const s2 = M.ENGINEERING_STEPS.steps[1];
  eq(s2.name, '扩大培养', '第2环节名称');
  has(s2.detail, '几十立方米到几百立方米', '发酵罐体积');
  has(s2.detail, '几立方米到几十立方米', '接种量体积');
  const s3 = M.ENGINEERING_STEPS.steps[2];
  eq(s3.name, '培养基的配制、灭菌', '第3环节名称');
  has(s3.caution, '青霉素酶', '灭菌警示含青霉素酶');
  const s5 = M.ENGINEERING_STEPS.steps[4];
  eq(s5.name, '发酵', '第5环节名称');
  has(s5.detail, '中心环节', '发酵是中心环节');
  has(s5.example, '谷氨酸', '发酵例含谷氨酸');
  has(s5.example, 'N-乙酰谷氨酰胺', '谷氨酸酸性产物');
  const s6 = M.ENGINEERING_STEPS.steps[5];
  eq(s6.name, '产品的分离、提纯', '第6环节名称');
  has(s6.detail, '过滤、沉淀', '分离提纯含过滤沉淀');
}

/* ---------- 39 发酵罐 ---------- */
{
  eq(M.FERMENTER.parts.length, 10, '发酵罐 10 个部件');
  const p = M.FERMENTER.parts.join('|');
  has(p, '搅拌叶轮', '部件含搅拌叶轮');
  has(p, '冷却夹层', '部件含冷却夹层');
  has(p, '生物传感器装置', '部件含生物传感器');
  has(p, '温度传感器和控制装置', '部件含温度传感器');
  has(M.FERMENTER.control, '计算机控制系统', '发酵罐计算机控制');
  has(M.FERMENTER.control, '反馈控制', '反馈控制');
  has(M.FERMENTER.control, '罐压', '控制参数含罐压');
}

/* ---------- 40 发酵工程特点 ---------- */
{
  eq(M.FERMENTATION_FEATURES.count, 4, '发酵工程四特点');
  eq(M.FERMENTATION_FEATURES.list.length, 4, '四特点数组');
  const l = M.FERMENTATION_FEATURES.list.join('|');
  has(l, '生产条件温和', '特点 1');
  has(l, '原料来源丰富且价格低廉', '特点 2');
  has(l, '产物专一', '特点 3');
  has(l, '废弃物对环境的污染小和容易处理', '特点 4');
  eq(M.FERMENTATION_FEATURES.fields.length, 3, '应用三大领域');
}

/* ---------- 41 食品工业 ---------- */
{
  eq(M.FOOD_INDUSTRY.count, 3, '食品工业三方面');
  eq(M.FOOD_INDUSTRY.aspects.length, 3, '三方面数组');
  has(M.FOOD_INDUSTRY.rank, '最早开发和应用', '食品工业地位');
  has(M.FOOD_INDUSTRY.rank, '居于发酵工业的首位', '产量产值第一');
  const a1 = M.FOOD_INDUSTRY.aspects[0];
  has(a1.detail, '黑曲霉', '酱油用黑曲霉');
  has(a1.detail, '小分子的肽和氨基酸', '酱油机制');
  const a2 = M.FOOD_INDUSTRY.aspects[1];
  has(a2.example, '柠檬酸', '添加剂例含柠檬酸');
  has(a2.example, '谷氨酸棒状杆菌', '味精用谷氨酸棒状杆菌');
  const a3 = M.FOOD_INDUSTRY.aspects[2];
  has(a3.detail, '50 多种', '酶制剂 50 多种');
  has(a3.detail, 'α-淀粉酶', '酶制剂例含 α-淀粉酶');
}

/* ---------- 42 啤酒 ---------- */
{
  has(M.BEER.raw, '大麦', '啤酒原料大麦');
  eq(M.BEER.stages.length, 2, '啤酒两段发酵');
  eq(M.BEER.stages.join(''), '主发酵后发酵', '两段名称');
  has(M.BEER.mainStage, '大部分糖的分解', '主发酵内容');
  has(M.BEER.afterStage, '低温、密闭', '后发酵条件');
  has(M.BEER.afterStage, '澄清、成熟', '后发酵效果');
  eq(M.BEER.flow.length, 8, '啤酒流程 8 步');
  has(M.BEER.flow[1], '加热杀死种子胚但不使淀粉酶失活', '第二步关键');
  has(M.BEER.flow[4], '啤酒花', '第五步加啤酒花');
  has(M.BEER.craft, '不添加食品添加剂', '精酿特点');
}

/* ---------- 43 食品添加剂 ---------- */
{
  eq(M.FOOD_ADDITIVES.categories.length, 5, '食品添加剂五类');
  const t = M.FOOD_ADDITIVES.categories.map((x) => x.type).join('|');
  has(t, '酸度调节剂', '含酸度调节剂');
  has(t, '增味剂', '含增味剂');
  has(t, '着色剂', '含着色剂');
  has(t, '增稠剂', '含增稠剂');
  has(t, '防腐剂', '含防腐剂');
  const acid = M.FOOD_ADDITIVES.categories.find((x) => x.type === '酸度调节剂');
  eq(acid.examples.length, 3, '酸度调节剂 3 例');
  has(acid.examples.join(''), '柠檬酸', '含柠檬酸');
  const pres = M.FOOD_ADDITIVES.categories.find((x) => x.type === '防腐剂');
  has(pres.examples.join(''), '溶菌酶', '防腐剂含溶菌酶');
}

/* ---------- 44 医药工业 ---------- */
{
  has(M.MEDICINE_INDUSTRY.path, '青霉素的发现和产业化生产', '医药工业起点');
  has(M.MEDICINE_INDUSTRY.genePower, '将植物或动物的基因转移到微生物中', '基因工程改造');
  const s = M.MEDICINE_INDUSTRY.somatostatin;
  has(s.name, '生长激素释放抑制激素', '激素名称');
  has(s.use, '肢端肥大症', '激素用途');
  has(s.before, '50 万个羊脑', '提取羊脑数');
  has(s.before, '5 mg', '提取量 5 mg');
  has(s.after, '7.5 L', '发酵培养液 7.5 L');
  has(s.price, '几百分之一', '价格降幅');
  has(M.MEDICINE_INDUSTRY.future, '紫杉醇', '未来含紫杉醇');
  has(M.MEDICINE_INDUSTRY.future, '青蒿素前体', '未来含青蒿素前体');
}

/* ---------- 45 乙肝疫苗 ---------- */
{
  has(M.HEPATITIS_B_VACCINE.method, '乙型肝炎病毒的抗原基因', '乙肝疫苗抗原基因');
  has(M.HEPATITIS_B_VACCINE.method, '酵母菌', '乙肝疫苗宿主酵母菌');
  has(M.HEPATITIS_B_VACCINE.principle, '表达产物就可以作为疫苗使用', '疫苗原理');
}

/* ---------- 46 农牧业 ---------- */
{
  eq(M.AGRICULTURE_INDUSTRY.count, 3, '农牧业三方面');
  eq(M.AGRICULTURE_INDUSTRY.aspects.length, 3, '三方面数组');
  const a1 = M.AGRICULTURE_INDUSTRY.aspects[0];
  has(a1.name, '微生物肥料', '方面 1 名称');
  eq(a1.examples.length, 2, '肥料两例');
  has(a1.examples.join(''), '根瘤菌肥', '含根瘤菌肥');
  has(a1.examples.join(''), '固氮菌肥', '含固氮菌肥');
  const a2 = M.AGRICULTURE_INDUSTRY.aspects[1];
  has(a2.name, '微生物农药', '方面 2 名称');
  eq(a2.examples.length, 3, '农药三例');
  has(a2.examples[0], '80 多种', '苏云金杆菌 80 多种');
  has(a2.examples[1], '玉米螟', '白僵菌防玉米螟');
  has(a2.examples[2], '井冈霉素', '含井冈霉素');
  has(a2.examples[2], '水稻枯纹病', '井冈霉素防水稻枯纹病');
  const a3 = M.AGRICULTURE_INDUSTRY.aspects[2];
  has(a3.name, '微生物饲料', '方面 3 名称');
  has(a3.detail, '60%〜80%', '细菌蛋白占比');
  has(a3.detail, '单细胞蛋白', '含单细胞蛋白');
  has(a3.extra, '青贮饲料', '含青贮饲料');
  has(M.AGRICULTURE_INDUSTRY.singleCellProtein, '糖类、脂质和维生素', '单细胞蛋白成分');
}

/* ---------- 47 其他应用 ---------- */
{
  has(M.OTHER_APPLICATIONS.energy, '纤维废料', '其他应用含纤维废料');
  has(M.OTHER_APPLICATIONS.energy, '乙烯', '其他应用含乙烯');
  has(M.OTHER_APPLICATIONS.extreme, '嗜热菌', '极端微生物含嗜热菌');
  has(M.OTHER_APPLICATIONS.extreme, '嗜低温菌', '极端微生物含嗜低温菌');
  has(M.OTHER_APPLICATIONS.scale, '2 900 亿元', '2015 年产值');
  has(M.OTHER_APPLICATIONS.scale, '世界第一', '产品总量世界第一');
}

/* ---------- 48 第3节练习 ---------- */
{
  const j = M.EXERCISE_3.concept.judge[0];
  eq(j.items.length, 4, '第3节判断题 4 小问');
  eq(j.items[0].a, '错', '最大区别是前者利用微生物→错');
  eq(j.items[1].a, '对', '产品含代谢物酶菌体→对');
  eq(j.items[2].a, '对', '发酵条件影响代谢途径→对');
  eq(j.items[3].a, '错', '从微生物细胞提取单细胞蛋白→错');
  eq(M.EXERCISE_3.extend.length, 2, '第3节拓展应用 2 题');
  const n1 = M.EXERCISE_3.extend.find((x) => x.n === 1);
  eq(n1.sub.length, 2, '青霉素两问题');
  has(n1.sub[0], '血红蛋白', '第1问提示血红蛋白');
  has(n1.sub[1], '共同的前体', '第2问共同前体');
  eq(n1.aInferredFlag, true, '青霉素题推断标记');
  const n2 = M.EXERCISE_3.extend.find((x) => x.n === 2);
  has(n2.q, '乙醇汽油', '第2题乙醇汽油');
  eq(n2.aInferredFlag, true, '燃料乙醇题推断标记');
}

/* ---------- 49 复习与提高 ---------- */
{
  eq(M.REVIEW_1.nonChoice.length, 2, '复习与提高 2 道大题');
  const r1 = M.REVIEW_1.nonChoice[0];
  eq(r1.n, 1, '第1题号');
  has(r1.q, '化合物 A', '第1题化合物 A');
  eq(r1.sub.length, 6, '第1题 6 小问');
  eq(r1.aInferred.length, 6, '第1题 6 个推断答案');
  eq(r1.aInferredFlag, true, '第1题推断标记');
  str(r1.caveat, '第1题 OCR 缺注');
  const r2 = M.REVIEW_1.nonChoice[1];
  eq(r2.n, 2, '第2题号');
  has(r2.q, '伊红—亚甲蓝', '第2题含伊红—亚甲蓝');
  has(r2.q, '大肠杆菌', '第2题大肠杆菌');
  eq(r2.sub.length, 3, '第2题 3 小问');
  eq(r2.aInferredFlag, true, '第2题推断标记');
  has(r2.aInferred[0], '不同意', '第2题第1小问推断');
}

/* ---------- 50 fermentationTypeOf 逐分支 ---------- */
{
  eq(M.fermentationTypeOf(''), null, '空串返回 null');
  eq(M.fermentationTypeOf(null), null, 'null 返回 null');
  eq(M.fermentationTypeOf(undefined), null, 'undefined 返回 null');
  eq(M.fermentationTypeOf('泡菜').类型, '乳酸发酵', '泡菜→乳酸发酵');
  eq(M.fermentationTypeOf('腌菜').类型, '乳酸发酵', '腌菜→乳酸发酵');
  eq(M.fermentationTypeOf('酸奶').类型, '乳酸发酵', '酸奶→乳酸发酵');
  eq(M.fermentationTypeOf('葡萄酒').类型, '酒精发酵', '葡萄酒→酒精发酵');
  eq(M.fermentationTypeOf('馒头').类型, '酒精发酵', '馒头→酒精发酵');
  eq(M.fermentationTypeOf('葡萄醋').类型, '醋酸发酵', '葡萄醋→醋酸发酵');
  eq(M.fermentationTypeOf('食醋').类型, '醋酸发酵', '食醋→醋酸发酵');
  eq(M.fermentationTypeOf('腐乳').类型, '腐乳发酵', '腐乳→腐乳发酵');
  eq(M.fermentationTypeOf('泡菜').代谢类型, '厌氧细菌', '泡菜代谢类型');
  eq(M.fermentationTypeOf('果酒').代谢类型, '兼性厌氧（单细胞真菌）', '果酒代谢类型');
  eq(M.fermentationTypeOf('果醋').代谢类型, '好氧细菌', '果醋代谢类型');
  has(M.fermentationTypeOf('泡菜').反应, 'C3H6O3', '泡菜反应含乳酸');
  has(M.fermentationTypeOf('果酒').反应, 'C2H5OH', '果酒反应含酒精');
  has(M.fermentationTypeOf('果醋').条件, '30〜35 ℃', '果醋条件温度');
  has(M.fermentationTypeOf('果酒').条件, '18〜30 ℃', '果酒条件温度');
  const r = M.fermentationTypeOf('完全不相干的xyz');
  eq(r.类型, null, '未匹配→类型 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 51 microbeOf 逐分支 ---------- */
{
  eq(M.microbeOf(''), null, '空串返回 null');
  eq(M.microbeOf(null), null, 'null 返回 null');
  eq(M.microbeOf('乳酸菌').名称, '乳酸菌', '乳酸菌');
  eq(M.microbeOf('乳酸杆菌').名称, '乳酸菌', '乳酸杆菌归乳酸菌');
  eq(M.microbeOf('酵母菌').名称, '酵母菌', '酵母菌');
  eq(M.microbeOf('酿酒酵母').名称, '酵母菌', '酿酒酵母归酵母菌');
  eq(M.microbeOf('醋酸菌').名称, '醋酸菌', '醋酸菌');
  eq(M.microbeOf('毛霉').名称, '毛霉', '毛霉');
  eq(M.microbeOf('水生栖热菌').名称, '水生栖热菌', '水生栖热菌');
  eq(M.microbeOf('黑曲霉').名称, '黑曲霉', '黑曲霉');
  eq(M.microbeOf('谷氨酸棒状杆菌').名称, '谷氨酸棒状杆菌', '谷氨酸棒状杆菌');
  eq(M.microbeOf('苏云金杆菌').名称, '苏云金杆菌', '苏云金杆菌');
  eq(M.microbeOf('白僵菌').名称, '白僵菌', '白僵菌');
  eq(M.microbeOf('井冈霉素').名称, '井冈霉素', '井冈霉素');
  eq(M.microbeOf('乳酸菌').代谢类型, '厌氧细菌', '乳酸菌代谢');
  eq(M.microbeOf('醋酸菌').代谢类型, '好氧细菌', '醋酸菌代谢');
  eq(M.microbeOf('酵母菌').代谢类型, '兼性厌氧微生物', '酵母菌代谢');
  has(M.microbeOf('水生栖热菌').特点, '70〜80 ℃', '水生栖热菌耐温');
  has(M.microbeOf('黑曲霉').应用.join(''), '柠檬酸', '黑曲霉产柠檬酸');
  has(M.microbeOf('井冈霉素').应用.join(''), '微生物农药', '井冈霉素是农药');
  const r = M.microbeOf('完全不认识的菌xyz');
  eq(r.名称, null, '未匹配→名称 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 52 sterilizationOf 逐分支 ---------- */
{
  eq(M.sterilizationOf(''), null, '空串返回 null');
  eq(M.sterilizationOf(null), null, 'null 返回 null');
  eq(M.sterilizationOf('培养基').类别, '灭菌', '培养基→灭菌');
  eq(M.sterilizationOf('培养基').方法, '湿热灭菌（高压蒸汽灭菌）', '培养基→湿热灭菌');
  eq(M.sterilizationOf('培养皿').方法, '干热灭菌', '培养皿→干热灭菌');
  eq(M.sterilizationOf('吸管').方法, '干热灭菌', '吸管→干热灭菌');
  eq(M.sterilizationOf('接种环').方法, '灼烧灭菌', '接种环→灼烧灭菌');
  eq(M.sterilizationOf('涂布器').方法, '灼烧灭菌', '涂布器→灼烧灭菌');
  eq(M.sterilizationOf('牛奶').类别, '消毒', '牛奶→消毒');
  eq(M.sterilizationOf('牛奶').方法, '巴氏消毒法', '牛奶→巴氏消毒');
  eq(M.sterilizationOf('煮沸').方法, '煮沸消毒法', '煮沸→煮沸消毒');
  eq(M.sterilizationOf('紫外线').方法, '紫外线消毒', '紫外线→紫外线消毒');
  eq(M.sterilizationOf('酒精擦拭双手').方法, '化学药物消毒', '酒精→化学药物消毒');
  eq(M.sterilizationOf('生物消毒').方法, '生物消毒法', '生物→生物消毒');
  has(M.sterilizationOf('培养基').参数, '100 kPa', '湿热参数含 100 kPa');
  has(M.sterilizationOf('培养皿').参数, '160〜170 ℃', '干热参数');
  has(M.sterilizationOf('牛奶').参数, '62〜65 ℃', '巴氏参数');
  has(M.sterilizationOf('消毒和灭菌的区别').判据, '一部分', '区别句含一部分');
  has(M.sterilizationOf('消毒和灭菌的区别').判据, '芽孢和孢子', '区别句含芽孢孢子');
  const r = M.sterilizationOf('完全不相干的xyz');
  eq(r.类别, null, '未匹配→类别 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 53 mediumOf 逐分支 ---------- */
{
  eq(M.mediumOf(''), null, '空串返回 null');
  eq(M.mediumOf(null), null, 'null 返回 null');
  eq(M.mediumOf('琼脂').类型, '固体培养基', '琼脂→固体');
  eq(M.mediumOf('液体培养基').类型, '液体培养基', '液体→液体');
  eq(M.mediumOf('石油').类型, '选择培养基', '石油→选择');
  eq(M.mediumOf('尿素').类型, '选择培养基', '尿素→选择');
  eq(M.mediumOf('伊红—亚甲蓝').类型, '鉴别培养基', '伊红—亚甲蓝→鉴别');
  eq(M.mediumOf('刚果红').类型, '鉴别培养基', '刚果红→鉴别');
  eq(M.mediumOf('牛肉膏蛋白胨').类型, '基础培养基（含四大类营养）', '牛肉膏蛋白胨→基础');
  eq(M.mediumOf('培养霉菌').类型, '培养条件调整（非培养基类型）', 'pH 类→条件调整');
  has(M.mediumOf('伊红—亚甲蓝').判据, '深紫色', '鉴别判据含深紫色');
  has(M.mediumOf('石油').判据, '唯一碳源', '选择判据含唯一碳源');
  const r = M.mediumOf('完全不相干的xyz');
  eq(r.类型, null, '未匹配→类型 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 54 pureCultureOf 逐分支 ---------- */
{
  eq(M.pureCultureOf(''), null, '空串返回 null');
  eq(M.pureCultureOf(null), null, 'null 返回 null');
  eq(M.pureCultureOf('接种环连续划线').方法, '平板划线法', '划线→平板划线法');
  eq(M.pureCultureOf('稀释涂布').方法, '稀释涂布平板法', '稀释涂布→涂布法');
  eq(M.pureCultureOf('选择培养基').方法, '选择培养基筛选', '选择培养基→筛选');
  eq(M.pureCultureOf('计数板').方法, '显微镜直接计数（不是纯化方法）', '计数板→显微计数');
  eq(M.pureCultureOf('纯培养').方法, '纯培养（总论）', '纯培养→总论');
  has(M.pureCultureOf('接种环连续划线').关键操作, '不要将最后一次的划线与第一次的划线相连', '划线关键操作');
  has(M.pureCultureOf('稀释涂布').关键操作, '0.1 mL', '涂布关键操作含 0.1 mL');
  const r = M.pureCultureOf('完全不相干的xyz');
  eq(r.方法, null, '未匹配→方法 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 55 countOf 逐分支 ---------- */
{
  eq(M.countOf(''), null, '空串返回 null');
  eq(M.countOf(null), null, 'null 返回 null');
  eq(M.countOf('稀释涂布平板法').偏差, '偏小', '稀释涂布偏小');
  eq(M.countOf('显微镜直接计数').偏差, '偏大', '显微计数偏大');
  eq(M.countOf('菌落数').方法, '稀释涂布平板法（活菌计数）', '菌落数→活菌计数');
  eq(M.countOf('计数板').方法, '显微镜直接计数', '计数板→显微计数');
  has(M.countOf('稀释涂布平板法').计数范围, '30〜300', '计数范围 30〜300');
  has(M.countOf('稀释涂布平板法').重复, '3 个平板', '重复 3 平板');
  has(M.countOf('显微镜直接计数').原因, '活菌数和死菌数', '偏大原因');
  eq(M.countOf('统计数量').方法, '两种方法并存', '泛问→两种并存');
  const r = M.countOf('完全不相干的xyz');
  eq(r.方法, null, '未匹配→方法 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 56 engineeringStepOf 逐分支 ---------- */
{
  eq(M.engineeringStepOf(''), null, '空串返回 null');
  eq(M.engineeringStepOf(null), null, 'null 返回 null');
  eq(M.engineeringStepOf('筛选产酸量高的黑曲霉').环节, '菌种的选育', '筛选黑曲霉→选育');
  eq(M.engineeringStepOf('筛选产酸量高的黑曲霉').序号, 1, '选育序号 1');
  eq(M.engineeringStepOf('扩大培养').环节, '扩大培养', '扩大培养');
  eq(M.engineeringStepOf('扩大培养').序号, 2, '扩大培养序号 2');
  eq(M.engineeringStepOf('培养基灭菌').环节, '培养基的配制、灭菌', '培养基灭菌');
  eq(M.engineeringStepOf('培养基灭菌').序号, 3, '序号 3');
  eq(M.engineeringStepOf('接种').环节, '接种', '接种');
  eq(M.engineeringStepOf('接种').序号, 4, '接种序号 4');
  eq(M.engineeringStepOf('发酵过程控制温度pH').环节, '发酵', '发酵控制');
  eq(M.engineeringStepOf('发酵过程控制温度pH').序号, 5, '发酵序号 5');
  eq(M.engineeringStepOf('分离提纯').环节, '产品的分离、提纯', '分离提纯');
  eq(M.engineeringStepOf('分离提纯').序号, 6, '序号 6');
  eq(M.engineeringStepOf('基本环节').序号, 0, '泛问→序号 0');
  has(M.engineeringStepOf('发酵过程控制温度pH').要点, '中心环节', '发酵要点含中心环节');
  has(M.engineeringStepOf('培养基灭菌').要点, '青霉素酶', '灭菌要点含青霉素酶');
  has(M.engineeringStepOf('扩大培养').要点, '几十立方米到几百立方米', '扩培要点含罐体积');
  const r = M.engineeringStepOf('完全不相干的xyz');
  eq(r.环节, null, '未匹配→环节 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 57 applicationOf 逐分支 ---------- */
{
  eq(M.applicationOf(''), null, '空串返回 null');
  eq(M.applicationOf(null), null, 'null 返回 null');
  eq(M.applicationOf('酱油').领域, '食品工业', '酱油→食品');
  eq(M.applicationOf('柠檬酸').领域, '食品工业', '柠檬酸→食品');
  eq(M.applicationOf('青霉素').领域, '医药工业', '青霉素→医药');
  eq(M.applicationOf('乙肝疫苗').领域, '医药工业', '乙肝疫苗→医药');
  eq(M.applicationOf('根瘤菌肥').领域, '农牧业', '根瘤菌肥→农牧');
  eq(M.applicationOf('苏云金杆菌').领域, '农牧业', '苏云金杆菌→农牧');
  eq(M.applicationOf('单细胞蛋白').领域, '农牧业', '单细胞蛋白→农牧');
  eq(M.applicationOf('纤维废料生产酒精').领域, '其他方面', '纤维废料→其他');
  eq(M.applicationOf('嗜热菌').领域, '其他方面', '嗜热菌→其他');
  has(M.applicationOf('青霉素').判据, '7.5 L', '医药判据含 7.5 L');
  has(M.applicationOf('根瘤菌肥').判据, '60%〜80%', '农牧判据含蛋白占比');
  const r = M.applicationOf('完全不相干的xyz');
  eq(r.领域, null, '未匹配→领域 null');
  str(r.说明, '未匹配→有说明');
}

/* ---------- 58 trapOf 逐行为 ---------- */
{
  eq(M.trapOf(''), null, 'trapOf 空串 null');
  eq(M.trapOf(null), null, 'trapOf null null');
  eq(M.trapOf(undefined), null, 'trapOf undefined null');
  eq(M.trapOf('完全不相干的问题abc'), null, 'trapOf 未匹配 null');
  const t0 = M.TRAPS[0];
  const r0 = M.trapOf(t0.q);
  eq(r0.q, t0.q, 'trapOf 精确命中');
  const t1 = M.TRAPS[1];
  const r1 = M.trapOf(t1.q.slice(0, 20));
  ok(r1 !== null, 'trapOf 子串命中');
  const longQ = M.TRAPS[5].q + '另外补充一句话';
  const r2 = M.trapOf(longQ);
  ok(r2 !== null, 'trapOf 长句包含命中');
}

/* ---------- 59 TRAPS 自检 ---------- */
{
  ok(M.TRAPS.length >= 150, `TRAPS 总数 ≥150（实际 ${M.TRAPS.length}）`);
  let bad = 0;
  for (const t of M.TRAPS) { const r = M.trapOf(t.q); if (!r || r.q !== t.q) bad++; }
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
    ok(typeof t.why === 'string' && t.why.length > 2, `TRAPS why 有效 ${t.q.slice(0, 8)}`);
    ok(typeof t.ok === 'boolean', `TRAPS ok 布尔 ${t.q.slice(0, 8)}`);
    ok(t.a === '对' || t.a === '错', `TRAPS a 取值 ${t.q.slice(0, 8)}`);
  }
  const cnt = M.TRAPS.filter((t) => t.ok).length;
  ok(cnt > 50 && cnt < M.TRAPS.length - 50, `对错分布均衡（对 ${cnt} / 错 ${M.TRAPS.length - cnt}）`);
}

/* ---------- 60 Inferred 递归自检 ---------- */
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
  ok(out.length >= 8, `Inferred 标记数量（实际 ${out.length}）`);
  ok(out.includes('PAOCAI.answersInferredFlag'), 'Inferred 含泡菜设问');
  ok(out.includes('EXERCISE_2.concept.choice[0].aInferredFlag'), 'Inferred 含摇床转速题');
  ok(out.includes('EXERCISE_3.extend[0].aInferredFlag'), 'Inferred 含青霉素题');
  ok(out.includes('REVIEW_1.nonChoice[0].aInferredFlag'), 'Inferred 含复习第1题');
  ok(out.includes('REVIEW_1.nonChoice[1].aInferredFlag'), 'Inferred 含复习第2题');
}

/* ---------- 61 OCR 残缺标注齐全 ---------- */
{
  str(M.NITRITE.caveat, '亚硝酸盐曲线 OCR 缺注');
  str(M.REVIEW_1.nonChoice[0].caveat, '复习第1题图缺注');
  str(M.EXERCISE_2.concept.choice[0].caveat, '摇床转速曲线缺注');
  const n1 = M.REVIEW_1.nonChoice[0];
  has(n1.aInferred[2], '涂布平板法应得到分布均匀的分散菌落', '第1题(3)按原理推断');
}

/* ---------- 62 跨常量一致性 ---------- */
{
  eq(M.ENGINEERING_STEPS.steps.length, M.ENGINEERING_STEPS.count, '环节数组与计数一致');
  eq(M.FOOD_INDUSTRY.aspects.length, M.FOOD_INDUSTRY.count, '食品方面与计数一致');
  eq(M.AGRICULTURE_INDUSTRY.aspects.length, M.AGRICULTURE_INDUSTRY.count, '农牧方面与计数一致');
  eq(M.FERMENTATION_FEATURES.list.length, M.FERMENTATION_FEATURES.count, '特点与计数一致');
  eq(M.CHAPTER_SUMMARY.concepts.length, M.CHAPTER_SUMMARY.conceptCount, '小结概念与计数一致');
  eq(M.CHAPTER_SUMMARY.developments.length, M.CHAPTER_SUMMARY.developmentCount, '小结素养与计数一致');
  eq(M.MEDIUM_NUTRIENTS.fourKinds.length, 4, '四大营养 4 项');
  eq(M.DISINFECTION_METHODS.all.length, 5, '消毒五法');
  eq(M.STERILIZATION_METHODS.all.length, 3, '灭菌三法');
  eq(M.PURE_CULTURE.steps.length, 5, '纯培养五步');
  eq(M.PURE_CULTURE.methods.length, 2, '分离两法');
  eq(M.FERMENTER.parts.length, 10, '发酵罐 10 部件');
  eq(M.FERMENTATION_SKELETON.layers.length, 3, '骨架三层');
  eq(M.FOOD_ADDITIVES.categories.length, 5, '添加剂五类');
  eq(M.REVIEW_1.nonChoice.length, 2, '复习两大题');
  // 函数与常量互验
  eq(M.fermentationTypeOf('泡菜').菌种.includes('乳酸菌'), true, '泡菜函数菌种与常量一致');
  eq(M.microbeOf('乳酸菌').代谢类型, M.LACTIC_ACID_BACTERIA.type, '乳酸菌代谢类型与常量一致');
  eq(M.microbeOf('酵母菌').代谢类型, M.YEAST.metabolism, '酵母菌代谢类型与常量一致');
  eq(M.microbeOf('醋酸菌').代谢类型, M.ACETIC_ACID_BACTERIA.type, '醋酸菌代谢类型与常量一致');
  eq(M.mediumOf('尿素').类型, M.SELECTIVE_MEDIUM.name, '尿素培养基与选择培养基常量一致');
  eq(M.countOf('稀释涂布平板法').偏差, M.COUNT_METHODS.spreadPlate.direction, '涂布偏差与常量一致');
  eq(M.countOf('显微镜直接计数').偏差, M.COUNT_METHODS.microscope.direction, '显微偏差与常量一致');
  eq(M.engineeringStepOf('扩大培养').序号, M.ENGINEERING_STEPS.steps[1].n, '扩大培养序号一致');
  eq(M.engineeringStepOf('分离提纯').序号, M.ENGINEERING_STEPS.steps[5].n, '分离提纯序号一致');
  eq(M.applicationOf('青霉素').领域, M.FERMENTATION_FEATURES.fields[1], '医药领域与常量一致');
  eq(M.applicationOf('根瘤菌肥').领域, M.FERMENTATION_FEATURES.fields[2], '农牧领域与常量一致');
  eq(M.sterilizationOf('培养基').方法, '湿热灭菌（高压蒸汽灭菌）', '培养基对应湿热');
  ok(M.STERILIZATION_METHODS.all.includes('湿热灭菌'), '灭菌常量含湿热灭菌');
}

/* ---------- 63 数值与单位一致性 ---------- */
{
  has(M.PAOCAI.salt, '5%', '盐水下限');
  has(M.PAOCAI.salt, '20%', '盐水上限');
  has(M.PAOCAI.acid, '0.4%', '乳酸下限');
  has(M.PAOCAI.acid, '0.8%', '乳酸上限');
  has(M.FRUIT_WINE.space, '1/3', '果酒留 1/3');
  has(M.FRUIT_WINE.vent, '12 h', '排气 12 h');
  has(M.FRUIT_WINE.duration, '10', '果酒 10 d');
  has(M.FRUIT_WINE.duration, '12 d', '果酒 12 d');
  has(M.FRUIT_VINEGAR.temperature, '7〜8 d', '果醋 7〜8 d');
  has(M.SPREAD_PLATE.steps[1], '1 mL', '取 1 mL 上清');
  eq(M.SPREAD_PLATE.volume, '0.1 mL', '涂布 0.1 mL');
  has(M.MEDIUM_NUTRIENTS.components[2].amount, '5 g', 'NaCl 5 g');
  has(M.STERILIZATION_METHODS.moist.param, '15〜30 min', '湿热 15〜30 min');
  has(M.STERILIZATION_METHODS.dry.param, '2〜3 h', '干热 2〜3 h');
  has(M.DISINFECTION_METHODS.boiling.param, '5〜6 min', '煮沸 5〜6 min');
  has(M.DISINFECTION_METHODS.uv.param, '30 min', '紫外 30 min');
  has(M.SOIL_SAMPLING.depth, '3〜8 cm', '取样 3〜8 cm');
  has(M.COUNT_METHODS.spreadPlate.range, '30〜300', '计数 30〜300');
  has(M.CONGO_RED.background, '70 亿吨', '纤维素 70 亿吨');
  has(M.HIGH_THROUGHPUT.bioreactor, '100 mL', '微型反应器 100 mL');
  has(M.MEDICINE_INDUSTRY.somatostatin.before, '50 万个', '羊脑 50 万个');
  has(M.MEDICINE_INDUSTRY.somatostatin.after, '7.5 L', '培养液 7.5 L');
  has(M.AGRICULTURE_INDUSTRY.aspects[2].detail, '60%〜80%', '细菌蛋白 60%〜80%');
  has(M.OTHER_APPLICATIONS.scale, '2 900 亿元', '产值 2900 亿元');
  has(M.UREA_MEDIUM.medium.H2O, '1 000 mL', '尿素培养基定容 1000 mL');
}

/* ---------- 64 三层结构完整性 ---------- */
{
  // 每节都有节首 + 核心常量
  str(M.SECTION1_OPENING.poem, '第1节节首');
  str(M.SECTION2_OPENING.scene, '第2节节首');
  str(M.SECTION3_OPENING.scene, '第3节节首');
  // 每节都有练习
  ok(M.EXERCISE_2.concept.judge.length > 0, '第2节有概念检测');
  ok(M.EXERCISE_3.concept.judge.length > 0, '第3节有概念检测');
  ok(M.REVIEW_1.nonChoice.length > 0, '有复习与提高');
  // 每章都有骨架
  str(M.FERMENTATION_SKELETON.oneLine, '骨架一句话');
  str(M.CHAPTER_SUMMARY.key, '小结要点');
  str(M.CHAPTER_OPENING.key, '章首要点');
  // 8 个函数都能对本章核心概念给出非空答案
  const probes = [
    ['fermentationTypeOf', '泡菜', '类型'],
    ['microbeOf', '乳酸菌', '名称'],
    ['sterilizationOf', '培养基', '方法'],
    ['mediumOf', '琼脂', '类型'],
    ['pureCultureOf', '稀释涂布', '方法'],
    ['countOf', '稀释涂布平板法', '偏差'],
    ['engineeringStepOf', '扩大培养', '环节'],
    ['applicationOf', '青霉素', '领域'],
  ];
  for (const [f, x, field] of probes) {
    const r = M[f](x);
    ok(r && r[field] != null, `${f}('${x}') 返回非空 ${field}`);
  }
}

/* ---------- 汇总 ---------- */
console.log(`通过 ${pass}　失败 ${fails.length}`);
if (fails.length) {
  console.log('--- 失败清单 ---');
  fails.forEach((f) => console.log('✗', f));
}
