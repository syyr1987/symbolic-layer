import * as M from './hs_human_environment.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const near = (a, b, label) => ok(Math.abs(a - b) < 1e-6, `${label}（${a} vs ${b}）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);

// 01 导出完整性
{
  const keys = Object.keys(M);
  eq(keys.length, 61, '导出总数 61');
  const need = ['CARRYING_CAPACITY','CHAPTER_OPENING','CHAPTER_SUMMARY','CHERNOBYL','CONCEPT_SWAP','ECOLOGICAL_CIVILIZATION','ECOLOGICAL_FOOTPRINT','ENV_SURVEY','EXERCISE_1','FOOTPRINT_COMPONENTS','GLOBAL_PROBLEMS','GLOBAL_PROBLEM_DETAIL','POPULATION_PRESSURE','SAIHANBA','SECTION1_OPENING','BIODIVERSITY_DEF','BIODIVERSITY_LEVELS','VALUE_CASES','VALUE_TYPES','DIRECT_VALUE','INDIRECT_VALUE','POTENTIAL_VALUE','LOSS_CAUSES','HABITAT_LOSS','OVEREXPLOITATION','OTHER_LOSS_CAUSES','PROTECTION_TYPES','PROTECTION_MEASURES','RATIONAL_USE','EXERCISE_2','ECO_ETHICS','SECTION3_OPENING','ECO_ENGINEERING_DEF','ECO_PRINCIPLES','SELF_ORGANIZATION','CYCLE_PRINCIPLE','COORDINATION','INTEGRITY','SANGJI_POND','EXERCISE_3A','RURAL_ECO_ENGINEERING','WETLAND_ENGINEERING','MINING_ENGINEERING','ECO_PROSPECT','YARD_ECOSYSTEM','LIFE_SYSTEM_SUMMARY','EXERCISE_3B','CARBON_SINK','BIOGAS','REVIEW_4','HUMAN_ENV_SKELETON','TRAPS'];
  for (const k of need) ok(keys.includes(k), `导出含 ${k}`);
  const fns = ['footprintComponentOf','biodiversityLevelOf','valueTypeOf','lossCauseOf','protectionTypeOf','ecoPrincipleOf','globalProblemOf','trapOf'];
  for (const f of fns) eq(typeof M[f], 'function', `${f} 是函数`);
}

// 02 章首
{
  const c = M.CHAPTER_OPENING;
  str(c.claim, '章首主张');
  has(c.claim, '唯一家园', '章首含「唯一家园」');
  has(c.process, '数十亿年', '章首含数十亿年进化');
  has(c.stance, '只知索取', '章首含只知索取');
  has(c.stance, '可持续发展', '章首含可持续发展');
  has(c.stance, '唯一正确', '章首含唯一正确选择');
  eq(c.quotes.length, 2, '章首两处引文');
  has(JSON.stringify(c.quotes), '庄子', '含庄子');
  has(JSON.stringify(c.quotes), '布朗', '含布朗');
  has(JSON.stringify(c.quotes), '天地与我并生', '含庄子原文');
  has(JSON.stringify(c.quotes), '借用了儿孙的地球', '含布朗原文');
}

// 03 本章小结
{
  const s = M.CHAPTER_SUMMARY;
  eq(s.conceptCount, 5, '小结 5 条概念');
  eq(s.concepts.length, 5, '小结概念数组 5 项');
  eq(s.developmentCount, 3, '小结 3 条发展要求');
  eq(s.developments.length, 3, '小结发展数组 3 项');
  const all = s.concepts.join('');
  has(all, '生态赤字', '小结含生态赤字');
  has(all, '可持续发展', '小结含可持续发展');
  has(all, '间接价值', '小结含间接价值');
  has(all, '潜在价值', '小结含潜在价值');
  has(all, '就地保护', '小结含就地保护');
  ok(all.includes('整体') && all.includes('协调') && all.includes('循环') && all.includes('自生'), '小结含四原理');
  has(s.developments.join(''), '生态文明', '发展要求含生态文明');
}

// 04 生态足迹定义
{
  const f = M.ECOLOGICAL_FOOTPRINT;
  eq(f.name, '生态足迹', '生态足迹名称');
  has(f.def, '生态占用', '定义含别名生态占用');
  has(f.def, '土地及水域的面积', '定义含面积单位');
  has(f.image, '巨', '形象化说明含巨足');
  has(f.rule, '生态足迹的值越大', '含值越大影响越大规律');
  ok(f.answerInferredFlag === true, '牛肉题标 Inferred');
  has(f.answerInferred || JSON.stringify(f), '牛肉', '牛肉蔬菜对比有答案');
}

// 05 六组分
{
  const c = M.FOOTPRINT_COMPONENTS;
  eq(c.count, 6, '足迹组分 6 类');
  eq(c.components.length, 6, '组分数组 6 项');
  const names = c.components.map((x) => x.name);
  for (const n of ['林地','碳足迹','建设用地','草地','耕地','渔业用地']) ok(names.includes(n), `组分含 ${n}`);
  has(c.components.find((x) => x.name === '碳足迹').meaning, '化石燃料燃烧', '碳足迹含义含化石燃料燃烧');
  has(c.components.find((x) => x.name === '碳足迹').meaning, '森林面积', '碳足迹单位为森林面积');
  has(c.components.find((x) => x.name === '耕地').meaning, '饲料', '耕地含义含饲料');
  has(c.components.find((x) => x.name === '草地').meaning, '肉、奶、毛、皮', '草地含义含畜牧产品');
}

// 06 人口压力资料
{
  const p = M.POPULATION_PRESSURE;
  eq(p.materials.length, 4, '资料 4 份');
  const all = JSON.stringify(p);
  has(all, '70 亿', '含世界人口 70 亿');
  has(all, '增长了约 2 倍', '含足迹增长 2 倍');
  has(all, '30%', '含承载力提高 30%');
  has(all, '20 世纪 70 年代', '含生态超载起始年代');
  has(all, '0.028%', '含 1750 年 CO₂ 0.028%');
  has(all, '0.04%', '含 2016 年 CO₂ 0.04%');
  has(all, '2.2 全球公顷', '含 2007 年我国人均足迹');
  has(p.china.perCapita, '1/3', '我国人均耕地 1/3');
  has(p.china.perCapita, '1/4', '我国人均淡水 1/4');
  ok(p.answersInferredFlag === true, '人口压力四问标 Inferred');
}

// 07 承载力与赤字
{
  const c = M.CARRYING_CAPACITY;
  eq(c.numbers.footprintGrowth, 2, '足迹增长 2 倍');
  near(c.numbers.capacityGrowth, 0.3, '承载力增长 0.3');
  eq(c.numbers.baseYear, 1961, '基准年 1961');
  has(JSON.stringify(c), '生态承载力', '含生态承载力');
  has(JSON.stringify(c), '生态盈余', '含生态盈余');
  has(JSON.stringify(c), '生态赤字', '含生态赤字');
  has(JSON.stringify(c), '生态超载', '含生态超载');
}

// 08 六类全球性问题
{
  const g = M.GLOBAL_PROBLEMS;
  eq(g.list.length, 6, '全球性问题 6 类');
  const names = g.list.map((x) => (typeof x === 'string' ? x : x.name));
  for (const n of ['全球气候变化','水资源短缺','臭氧层破坏','土地荒漠化','生物多样性丧失','环境污染']) ok(names.includes(n), `问题含 ${n}`);
  has(JSON.stringify(g), '全球性', '含全球性表述');
}

// 09 全球性问题详解
{
  const d = M.GLOBAL_PROBLEM_DETAIL;
  eq(d.items.length, 6, '详解 6 项');
  near(d.items[1].numbers.freshRatio, 0.0253, '淡水占比 2.53%');
  has(d.items[1].numbers.usableRatio, '1/3', '可利用不到 1/3');
  eq(d.items[4].numbers.extinctionRate, 1000, '灭绝速率 1000 倍');
  const all = JSON.stringify(d);
  has(all, '氟氯烃', '含氟氯烃');
  has(all, '紫外线', '含紫外线');
  has(all, '南极冰盖', '含南极冰盖融化');
  has(all, '海平面', '含海平面上升');
  has(all, '雾霾', '含雾霾');
  has(all, '酸雨', '含酸雨');
  has(all, '南海子麋鹿苑', '含灭绝动物墓地');
  has(all, '除了南极洲', '含除了南极洲外各洲均有荒漠化');
}

// 10 切尔诺贝利
{
  const c = M.CHERNOBYL;
  eq(c.distance, '2 000 km', '核辐射粒子云 2000 km');
  has(JSON.stringify(c), '北欧', '含北欧');
  has(JSON.stringify(c), '全球性', '含全球性说明');
}

// 11 生态文明
{
  const c = M.ECOLOGICAL_CIVILIZATION;
  has(JSON.stringify(c), '全面协调可持续发展', '含全面协调可持续发展');
  has(JSON.stringify(c), '基本国策', '含基本国策');
  has(JSON.stringify(c), '绿水青山', '含绿水青山');
  ok(c.answerInferredFlag === true, '生态文明答案标 Inferred');
}

// 12 环境调查
{
  const e = M.ENV_SURVEY;
  const ind = e.indicators.join(',');
  for (const k of ['水温','pH','透明度','溶解氧','总磷','总氮']) ok(ind.includes(k), `指标含 ${k}`);
  eq(e.standard, 'GB3838-2002', '标准号 GB3838-2002');
  has(JSON.stringify(e), '空气质量', '含空气质量播报');
  has(JSON.stringify(e), '生态环境管理部门', '含向管理部门咨询');
}

// 13 辨别偷换概念
{
  const c = M.CONCEPT_SWAP;
  ok(c.answerInferredFlag === true, '偷换概念答案标 Inferred');
  has(JSON.stringify(c), '偷换概念', '含偷换概念');
}

// 14 第1节练习
{
  const e = M.EXERCISE_1;
  eq(e.concept.matching.pairs.length, 5, '匹配 5 组');
  const pairs = JSON.stringify(e.concept.matching.pairs);
  has(pairs, '劳动力不足', '含劳动力不足');
  has(pairs, '资源短缺', '含资源短缺');
  has(pairs, '人口老龄化', '含人口老龄化');
  has(pairs, '交通拥挤', '含交通拥挤');
  has(pairs, '环境恶化', '含环境恶化');
  eq(e.concept.choice[1].a, 'D', '绿色发展题答案 D');
  ok(e.concept.choice[2].aInferred, '亚洲象题有推理答案');
  has(e.concept.choice[2].aInferred, '碎片化', '亚洲象答案含碎片化');
  ok(e.concept.choice[0].caveat, '南极海冰题有 caveat');
  eq(e.expand.length, 3, '拓展题 3 题');
  for (const x of e.expand) ok(x.aInferredFlag === true, `拓展题${x.n} 标 Inferred`);
}

// 15 塞罕坝
{
  const s = M.SAIHANBA;
  has(s.location, '1 500 m', '海拔 1500 m');
  has(s.location, '–1.5 °C', '年均气温 -1.5 °C');
  has(s.location, '–43.3 °C', '极端最低 -43.3 °C');
  has(s.location, '72 d', '无霜期 72 d');
  for (const sp of ['华北落叶松','樟子松','云杉']) ok(s.mainSpecies.includes(sp), `主栽含 ${sp}`);
  for (const sp of ['兴安落叶松','长白落叶松','冷杉']) ok(s.otherSpecies.includes(sp), `其他含 ${sp}`);
  near(s.coverage.before, 0.114, '覆盖率 11.4%');
  near(s.coverage.after, 0.755, '覆盖率 75.5%');
  has(JSON.stringify(s), '荒原', '含荒原变林海');
}

// 16 第2节节首
{
  const s = M.SECTION2_OPENING;
  has(s.scene, '中华蛩蠊', '含中华蛩蠊');
  has(s.scene, '长白山', '含长白山');
  has(s.scene, '1986', '含 1986 年');
  has(s.scene, '一级保护', '含一级保护');
  eq(s.answersInferred.length, 2, '两问答案');
  ok(s.answersInferredFlag === true, '节首答案标 Inferred');
}

// 17 生物多样性定义
{
  const b = M.BIODIVERSITY_DEF;
  has(b.def, '全部基因', '定义含全部基因');
  has(b.def, '各种各样的生态系统', '定义含各种各样的生态系统');
  has(b.def, '植物、动物和微生物', '定义含三类生物');
  has(JSON.stringify(b), '全部基因', '定义含全部基因二次校验');
  eq(b.levelCount, 3, '定义处三层计数');
}

// 18 三层次
{
  const l = M.BIODIVERSITY_LEVELS;
  eq(l.levels.length, 3, '三层次');
  const names = l.levels.map((x) => x.name).join(',');
  has(names, '遗传', '含遗传多样性');
  has(names, '物种', '含物种多样性');
  has(names, '生态系统', '含生态系统多样性');
  const all = JSON.stringify(l);
  has(all, '基因多样性', '遗传多样性别名基因多样性');
  has(all, '遗传信息的总和', '遗传多样性单位是遗传信息总和');
  has(all, '独特性', '物种多样性定义含独特性');
  has(all, '随着时间变化', '生态系统多样性含随时间变化');
}

// 19 三价值总览
{
  const v = M.VALUE_TYPES;
  eq(v.list.length, 3, '三价值');
  const all = JSON.stringify(v);
  has(all, '直接价值', '含直接价值');
  has(all, '间接价值', '含间接价值');
  has(all, '潜在价值', '含潜在价值');
}

// 20 直接价值
{
  const d = M.DIRECT_VALUE;
  const all = JSON.stringify(d);
  has(all, '食用', '含食用');
  has(all, '药用', '含药用');
  has(all, '工业原料', '含工业原料');
  has(all, '旅游观赏', '含旅游观赏');
  has(all, '科学研究', '含科学研究');
  has(all, '文学艺术', '含文学艺术');
  has(all, '黄花蒿', '含黄花蒿');
  has(all, '青蒿素', '含青蒿素');
  has(all, '拟南芥', '含拟南芥');
  has(all, '模式生物', '含模式生物');
}

// 21 间接价值
{
  const i = M.INDIRECT_VALUE;
  has(i.rank, '间接价值明显大于', '间接大于直接');
  const all = JSON.stringify(i);
  has(all, '防风固沙', '含防风固沙');
  has(all, '水土保持', '含水士保持'.replace('士', '土'));
  has(all, '蓄洪防旱', '含蓄洪防旱');
  has(all, '净化水质', '含净化水质');
  has(all, '调节气候', '含调节气候');
  has(all, '固碳', '含固碳');
  has(all, '供氧', '含供氧');
  has(all, '调节生态系统的功能', '含调节生态系统功能');
}

// 22 潜在价值
{
  const p = M.POTENTIAL_VALUE;
  has(p.def, '不太清楚', '定义含不太清楚');
  has(JSON.stringify(p), '不知名', '含不知名昆虫');
  has(JSON.stringify(p), '未来', '含未来可能');
}

// 23 价值案例
{
  const v = M.VALUE_CASES;
  eq(v.materials.length, 3, '价值案例 3 份资料');
  eq(v.questions.length, 3, '价值案例 3 问');
  eq(v.answersInferred.length, 3, '价值案例 3 答');
  const all = JSON.stringify(v);
  has(all, '红树林', '含红树林');
  has(all, '家蝇', '含家蝇');
  has(all, '蝇眼', '含蝇眼照相机');
  has(all, '抗病性', '含栽培品种抗病性差');
  ok(v.answersInferredFlag === true, '价值案例答案标 Inferred');
  ok(v.note, '价值案例有 note');
}

// 24 丧失原因五类
{
  const l = M.LOSS_CAUSES;
  eq(l.count, 5, '丧失原因 5 类');
  eq(l.causes.length, 5, '原因数组 5 项');
  const names = l.causes.join(',');
  has(names, '栖息地', '含栖息地');
  has(names, '掠夺式', '含掠夺式利用');
  has(names, '环境污染', '含环境污染');
  has(names, '单一化', '含品种单一化');
  has(names, '外来物种', '含外来物种');
  has(l.massExtinction, '五次', '含五次大灭绝');
  has(l.massExtinction, '三万年前', '含第六次始于三万年前');
  has(l.massExtinction, '人口增长', '含第六次原因');
  ok(l.note, '丧失原因有 note');
}

// 25 栖息地丧失
{
  const h = M.HABITAT_LOSS;
  eq(h.fragments, 6, '大熊猫 6 个山系');
  has(JSON.stringify(h), '青藏高原东侧', '含青藏高原东侧');
  has(JSON.stringify(h), '孤岛', '含孤岛');
  has(JSON.stringify(h), '高速公路', '含高速公路');
  has(JSON.stringify(h), '碎片化', '含碎片化');
}

// 26 掠夺式利用
{
  const o = M.OVEREXPLOITATION;
  has(JSON.stringify(o), '过度采伐', '含过度采伐');
  has(JSON.stringify(o), '滥捕乱猎', '含滥捕乱猎');
  has(JSON.stringify(o), '药用', '含药用动植物');
  has(JSON.stringify(o), '经济鱼类', '含经济鱼类');
}

// 27 其他丧失原因
{
  const o = M.OTHER_LOSS_CAUSES;
  const all = JSON.stringify(o);
  has(all, '协同进化', '品种单一化含协同进化');
  has(all, '遗传多样性', '品种单一化含遗传多样性');
  has(all, '盲目引入', '含盲目引入');
  has(all, '检疫', '含检疫');
}

// 28 保护类型
{
  const p = M.PROTECTION_TYPES;
  eq(p.firstReserve, '鼎湖山自然保护区', '第一个自然保护区鼎湖山');
  const all = JSON.stringify(p);
  has(all, '就地保护', '含就地保护');
  has(all, '易地保护', '含易地保护');
  has(all, '最有效', '就地保护最有效');
  has(all, '最后的生存机会', '易地保护是最后的生存机会');
  has(all, 'in situ', '含 in situ');
  has(all, 'ex situ', '含 ex situ');
  eq(p.types[0].rank, '最有效的保护', '就地保护 rank');
  has(p.types[1].rank, '最后的生存机会', '易地保护 rank');
  has(p.types[0].def, '国家公园', '就地保护定义含国家公园');
  eq(p.types.length, 2, '两大类保护');
}

// 29 保护措施
{
  const p = M.PROTECTION_MEASURES;
  const all = JSON.stringify(p);
  has(all, '精子库', '含精子库');
  has(all, '种子库', '含种子库');
  has(all, '基因库', '含基因库');
  has(all, '人工授精', '含人工授精');
  has(all, '组织培养', '含组织培养');
  has(all, '胚胎移植', '含胚胎移植');
  has(all, '生物安全法', '含生物安全法');
  has(all, '宣传教育', '含宣传教育');
  has(all, '控制人口增长', '含控制人口增长');
}

// 30 合理利用
{
  const r = M.RATIONAL_USE;
  has(r.slogan, '合理利用就是最好的保护', '口号原文');
  const all = JSON.stringify(r);
  has(all, '禁渔', '含禁渔');
  has(all, '休渔', '含休渔');
  has(all, '并不意味着禁止', '含并不意味着禁止开发利用');
  has(all, '掠夺式', '含反对掠夺式开发');
}

// 31 第2节练习
{
  const e = M.EXERCISE_2;
  eq(e.concept.choice[0].a, 'B', '江豚题答案 B');
  ok(e.concept.choice[1].caveat, '江豚说法题有 caveat');
  eq(e.concept.choice[2].matching.length, 6, '匹配 6 组');
  const m = JSON.stringify(e.concept.choice[2].matching);
  has(m, '芦苇是一种重要的造纸原料', '含芦苇造纸→直接');
  has(m, '间接', '含间接价值组');
  has(m, '潜在', '含潜在价值组');
  has(m, '鲁班', '含鲁班');
  has(m, '蝉蜕', '含蝉蜕');
  eq(e.expand.length, 2, '拓展题 2 题');
  for (const x of e.expand) ok(x.aInferredFlag === true, `第2节拓展${x.n} 标 Inferred`);
}

// 32 生态伦理
{
  const e = M.ECO_ETHICS;
  eq(e.cases.length, 3, '伦理案例 3 例');
  const all = JSON.stringify(e);
  has(all, '白头叶猴', '含白头叶猴');
  has(all, '600', '含白头叶猴 600 只');
  has(all, '千只', '含白头叶猴已达千只');
  has(all, '藏羚', '含青藏铁路藏羚');
  has(all, '不鸣笛', '含不鸣笛');
  has(all, '中华鲟', '含中华鲟研究所');
  has(e.discipline, '人类中心论', '含人类中心论');
  has(e.discipline, '非人类中心论', '含非人类中心论');
  ok(e.answerInferredFlag === true, '生态伦理答案标 Inferred');
}

// 33 第3节节首
{
  const s = M.SECTION3_OPENING;
  eq(s.project, '奥林匹克森林公园', '项目名称');
  eq(s.timeline.design, 2002, '2002 招标设计');
  eq(s.timeline.start, 2005, '2005 开工');
  eq(s.timeline.done, 2008, '2008 建成');
  has(s.scene, '绿色奥运', '含绿色奥运');
  has(s.scene, '近自然林', '含近自然林系统');
  has(s.scene, '废物资源循环利用', '含废物资源循环利用');
  has(s.scene, '雨水收集', '含雨水收集');
  has(s.scene, '中水净化', '含中水净化');
  has(s.scene, '生态防渗', '含生态防渗');
  eq(s.questions.length, 3, '三问');
  eq(s.answersInferred.length, 3, '三答');
  ok(s.answersInferredFlag === true, '节首答案标 Inferred');
  ok(s.note, '节首有 note');
}

// 34 生态工程定义
{
  const d = M.ECO_ENGINEERING_DEF;
  eq(d.name, '生态工程', '名称');
  has(d.def, '生态学和系统学', '定义含生态学和系统学');
  has(d.def, '修复、重建', '定义含修复重建');
  has(d.def, '系统工程技术或综合工艺过程', '定义含系统工程');
  has(d.purpose, '经济效益和生态效益的同步发展', '目的含双效益同步');
  has(d.contrast, '少消耗', '对比含少消耗');
  has(d.contrast, '多效益', '对比含多效益');
  has(d.contrast, '可持续', '对比含可持续');
  has(d.base, '自组织', '基础含自组织');
  has(d.base, '自我调节', '基础含自我调节');
  for (const x of ['生态学','工程学','系统学','经济学']) ok(d.disciplines.includes(x), `学科含 ${x}`);
  has(d.origin, '人类能征服自然', '起源含错误观念');
}

// 35 四原理总览
{
  const p = M.ECO_PRINCIPLES;
  eq(p.count, 4, '四原理');
  eq(p.list.length, 4, '原理数组 4 项');
  const names = p.list.map((x) => x.name).join(',');
  for (const n of ['整体','协调','循环','自生']) ok(names.includes(n), `原理含 ${n}`);
  eq(p.order, '整体、协调、循环、自生', '原理顺序');
  for (const x of p.list) { str(x.core, `${x.name} 核心`); str(x.practice, `${x.name} 做法`); }
}

// 36 自生
{
  const s = M.SELF_ORGANIZATION;
  has(s.selfOrgDef, '没有外界信息指令', '自组织定义含没有外界指令');
  has(s.selfOrgDef, '由无序到有序', '自组织含由无序到有序');
  has(s.selfGenDef, '自我优化', '自生含自我优化');
  has(s.selfGenDef, '自我更新', '自生含自我更新');
  eq(s.requirements.length, 4, '自生做法 4 条');
  const all = JSON.stringify(s.requirements);
  has(all, '有效选择生物组分', '含有效选择生物组分');
  has(all, '互利共存', '含互利共存');
  has(all, '复合的群落', '含复合群落');
  has(all, '某个种群消亡', '含某个种群消亡');
  has(all, '生态位', '含生态位');
  has(all, '溶氧量', '含溶氧量');
}

// 37 循环
{
  const c = M.CYCLE_PRINCIPLE;
  has(c.def, '物质迁移与转化', '循环定义含物质迁移转化');
  has(c.def, '转化率较高', '循环含转化率较高');
  has(c.mechanism, '废物尽可能地被后一环节利用', '机制含废物被后一环节利用');
  has(c.ancient, '无废弃物农业', '含无废弃物农业');
  has(c.ancient, '氮、磷、钾', '含氮磷钾');
  has(c.ancient, '微量元素的循环利用', '含微量元素循环利用');
  has(c.soil, '化学肥料', '含依赖化学肥料');
  has(c.debate, '古文明中断', '含古文明中断设问');
  ok(c.debateInferredFlag === true, '辩论题标 Inferred');
  has(c.debateInferred, '多因素', '辩论答案含多因素');
}

// 38 协调
{
  const c = M.COORDINATION;
  has(c.def, '协调与适应', '协调定义含协调与适应');
  eq(c.rainfall, '450 mm', '降水量 450 mm');
  has(c.case, '小于 450 mm', '案例含小于 450 mm');
  has(c.case, '杨树', '案例含杨树');
  eq(c.nickname, '灰色长城', '绰号灰色长城');
  has(c.case, '半死不活', '案例含半死不活');
  has(c.capacity, '环境容纳量', '含环境容纳量');
  has(c.capacity, '环境承载力', '含环境承载力');
  has(c.question, '防护林', '设问含防护林');
  ok(c.answerInferredFlag === true, '协调设问标 Inferred');
  has(c.answerInferred, '乡土', '答案含乡土物种');
}

// 39 整体
{
  const i = M.INTEGRITY;
  has(i.def, '多组分', '整体定义含多组分');
  has(i.def, '整体观', '整体定义含整体观');
  has(i.nature, '协同进化', '含协同进化');
  has(i.nature, '不可分割的有机整体', '含不可分割有机整体');
  eq(i.requirements.length, 2, '整体做法 2 条');
  has(i.requirements[0], '适当的比例', '含适当比例');
  has(i.requirements[0], '有序的结构', '含有序结构');
  has(i.requirements[1], '社会—经济—自然', '含社会—经济—自然');
  has(i.forestry, '农民的生活问题', '含农民生活问题');
  has(i.forestry, '粮食、烧柴以及收入', '含粮食烧柴收入');
  eq(i.compound, '社会—经济—自然复合系统', '复合系统名称');
  has(i.institution, '法律制度', '含法律制度');
  has(i.conclusion, '当前与长远', '结论含当前与长远');
}

// 40 桑基鱼塘
{
  const s = M.SANGJI_POND;
  has(s.chain, '陆基种桑', '含陆基种桑');
  has(s.chain, '桑叶饲蚕', '含桑叶饲蚕');
  has(s.chain, '蚕沙喂鱼', '含蚕沙喂鱼');
  has(s.chain, '塘泥肥桑', '含塘泥肥桑');
  has(s.ratio, '三比七', '含三比七');
  has(s.ratio, '四比六', '含四比六');
  has(s.ratio, '三基七水', '含三基七水');
  has(s.polyculture, '四大家鱼', '含四大家鱼');
  eq(s.species.length, 6, '混养 6 种鱼');
  for (const f of ['鳙鱼','鲢鱼','草鱼','鲮鱼','鲤鱼','鲫鱼']) ok(s.species.includes(f), `鱼种含 ${f}`);
  has(s.waste, '疫病', '含蚕沙致病风险');
  has(s.waste, '交叉感染', '含交叉感染');
  has(s.origin, '明清时期', '起源含明清时期');
  has(s.extension, '甘蔗', '含甘蔗延伸');
  eq(s.questions.length, 3, '桑基鱼塘三问');
  eq(s.answersInferred.length, 3, '桑基鱼塘三答');
  ok(s.answersInferredFlag === true, '桑基鱼塘答案标 Inferred');
  has(s.answersInferred[2], '经济', '第3问答含经济');
}

// 41 第3节概念检测
{
  const e = M.EXERCISE_3A;
  eq(e.judge.length, 2, '判断 2 题');
  eq(e.judge[0].a, '错', '垃圾焚烧题判错');
  has(e.judge[0].why, '循环', '焚烧题解释含循环原理');
  eq(e.judge[1].a, '对', '园林题判对');
  has(e.judge[1].why, '整体原理', '园林题解释含整体原理');
  eq(e.choice[0].a, 'C', '人工湿地题答案 C');
  eq(e.choice[0].options.length, 4, '人工湿地四选项');
  has(e.choice[0].why, '环境容纳量', '解释含环境容纳量');
  eq(e.expand.length, 1, '拓展 1 题');
  ok(e.expand[0].aInferredFlag === true, '非军事区题标 Inferred');
  has(e.expand[0].q, '3 000 年', '题干含 3000 年农耕文明');
  has(e.expand[0].aInferred, '自然', '答案含自然恢复力');
}

// 42 农村综合发展型
{
  const r = M.RURAL_ECO_ENGINEERING;
  has(r.problem, '5.1 亿人', '含 5.1 亿农村人口');
  has(r.problem, '人多地少', '含人多地少');
  has(r.case, '沼气工程为中心', '含以沼气工程为中心');
  has(r.case, '食用菌', '含食用菌');
  has(r.case, '沼液', '含沼液');
  has(r.case, '沼渣', '含沼渣');
  has(r.case, '无公害蔬菜', '含无公害蔬菜');
  eq(r.threeShortages.length, 3, '三料 3 项');
  for (const x of ['饲料','燃料','肥料']) ok(r.threeShortages.includes(x), `三料含 ${x}`);
  has(r.benefits, '就业', '含创造就业');
  eq(r.terms.length, 2, '术语 2 个');
  has(r.terms.find((t) => t.name === '青贮').def, '厌氧发酵', '青贮含厌氧发酵');
  has(r.terms.find((t) => t.name === '氨化').def, '氨水或氮素化肥', '氨化含氨水或氮素化肥');
  eq(r.questions.length, 3, '三问');
  ok(r.answersInferredFlag === true, '农村工程答案标 Inferred');
}

// 43 湿地工程
{
  const w = M.WETLAND_ENGINEERING;
  has(w.survey, '5.36', '含面积 5.36');
  near(w.area, 5.36e7, '面积 5.36e7');
  has(w.survey, '世界第四', '世界第四');
  has(w.survey, '亚洲第一', '亚洲第一');
  has(w.features, '类型多', '含类型多');
  has(w.nickname, '肾', '地球的肾');
  for (const f of ['蓄洪防旱','调节区域气候','控制土壤侵蚀','自然净化污水']) ok(w.functions.includes(f), `功能含 ${f}`);
  has(w.damage, '80%', '含破坏 80%');
  has(w.loss, '地下水位下降', '含地下水位下降');
  has(w.loss, '迁飞鸟类绝迹', '含迁飞鸟类绝迹');
  has(w.measures, '缓冲带', '含缓冲带');
  has(w.measures, '自然演替', '含自然演替');
  eq(w.buffer, '缓冲带', 'buffer 字段');
  eq(w.case.name, '厦门筼筜湖', '案例厦门筼筜湖');
  eq(w.case.stages.length, 4, '案例 4 阶段');
  has(JSON.stringify(w.case), '引潮入湖', '含引潮入湖');
  has(JSON.stringify(w.case), '清挖湖底淤泥', '含清挖淤泥');
  has(JSON.stringify(w.case), '白鹭', '含白鹭翩飞');
}

// 44 矿区工程
{
  const m = M.MINING_ENGINEERING;
  for (const x of ['人工制造表土','多层覆盖','特殊隔离','土壤侵蚀控制','植被恢复工程']) ok(m.measures.includes(x), `措施含 ${x}`);
  has(m.keyMeasure, '土壤微生物群落的重建', '关键含土壤微生物群落重建');
  has(m.order, '平整压实土地', '顺序含平整压实土地');
  has(m.order, '植树种草', '顺序含植树种草');
  has(m.problem, '重金属污染', '含重金属污染');
  eq(m.case.name, '赤峰市元宝山矿区生态恢复工程', '案例名称');
  eq(m.case.numbers.mines, 20, '煤矿 20 余个');
  eq(m.case.numbers.farmlandLost, 5500, '挤占耕地 5500 hm²');
  eq(m.case.numbers.years, 3, '3 年多');
  eq(m.case.numbers.grassland, 750, '草地 750 hm²');
  eq(m.case.numbers.forage, 4000, '牧草 4000 t');
  eq(m.case.numbers.feedPlants, 3, '饲料厂 3 处');
  eq(m.case.numbers.feedCapacity, 8, '日加工 8 t');
}

// 45 发展前景
{
  const e = M.ECO_PROSPECT;
  has(e.caution, '大自然固有的强大的生态恢复力量', '含不要忘记自然恢复力');
  has(e.caution, '先污染、破坏，后治理', '含先污染后治理警告');
  eq(e.shortcomings.length, 4, '不足 4 条');
  const all = JSON.stringify(e.shortcomings);
  has(all, '定量化模型', '含缺乏定量化模型');
  has(all, '高科技含量', '含缺乏高科技含量');
  has(all, '监测技术', '含缺乏监测技术');
  has(all, '理论性指导', '含缺乏理论性指导');
  has(e.complication, '并发症', '含并发症');
  has(e.complication, '能源短缺', '含能源短缺');
  has(e.strategy, '经济、社会效益', '策略含经济社会效益');
  has(e.policy, '美丽中国', '含美丽中国');
  has(e.culture, '天人合一', '含天人合一');
  has(e.future, '乡愁', '含记得住乡愁');
}

// 46 庭院生态系统
{
  const y = M.YARD_ECOSYSTEM;
  has(y.model, '四位一体', '含四位一体');
  for (const c of ['猪禽舍','沼气池进料口','简易日光温室']) ok(y.components.includes(c), `组件含 ${c}`);
  has(y.intro, '沼气', '含沼气');
  has(y.task, '生态学原理', '任务含生态学原理');
}

// 47 生命系统总结
{
  const l = M.LIFE_SYSTEM_SUMMARY;
  eq(l.aspects.length, 4, '四问');
  eq(l.answersInferred.length, 4, '四答');
  const titles = l.aspects.map((a) => a.title).join(',');
  has(titles, '结构', '含结构');
  has(titles, '功能', '含功能');
  has(titles, '关系', '含关系');
  has(titles, '历史', '含历史');
  ok(l.answersInferredFlag === true, '四问答案标 Inferred');
  has(l.answersInferred[0], '嵌套', '结构答案含嵌套');
  has(l.answersInferred[1], '能量', '功能答案含能量');
  has(l.answersInferred[2], '开放系统', '关系答案含开放系统');
  has(l.answersInferred[3], '进化', '历史答案含进化');
}

// 48 第3节练习
{
  const e = M.EXERCISE_3B;
  eq(e.judge.length, 4, '判断 4 题');
  eq(e.judge[0].a, '错', '物质能量循环判错');
  has(e.judge[0].why, '单向', '解释含能量单向');
  eq(e.judge[1].a, '错', '同一模式判错');
  has(e.judge[1].why, '因地制宜', '解释含因地制宜');
  eq(e.judge[2].a, '对', '缓冲带判对');
  eq(e.judge[3].a, '对', '矿区公园化判对');
  eq(e.choice[0].a, 'C', '秸秆题答案 C');
  has(e.choice[0].why, '焚烧', '解释含焚烧');
  ok(e.choice[0].caveat, '秸秆题有 caveat');
  eq(e.expand.length, 1, '莱茵河 1 题');
  ok(e.expand[0].aInferredFlag === true, '莱茵河题标 Inferred');
  has(e.expand[0].q, '莱茵河', '题干含莱茵河');
  has(e.expand[0].q, '鲑鱼', '题干含鲑鱼');
  has(e.expand[0].aInferred, '鱼道', '答案含鱼道');
}

// 49 固碳效应
{
  const c = M.CARBON_SINK;
  near(c.numbers.annualSink, 2.01e8, '年均固碳 2.01 亿吨');
  near(c.numbers.offsetRatio, 0.141, '抵消 14.1%');
  near(c.numbers.forestShare, 0.8, '森林贡献 80%');
  near(c.numbers.engineeringShare, 0.368, '生态工程 36.8%');
  near(c.numbers.strawShare, 0.099, '秸秆还田 9.9%');
  eq(c.numbers.plots, 17000, '样方 17000 多个');
  near(c.numbers.samples, 6e5, '样品 60 万份');
  has(c.findings[0], '2.01 亿吨', '结论含 2.01 亿吨');
  has(c.findings[0], '14.1%', '结论含 14.1%');
  has(c.findings[0], '80%', '结论含 80%');
  has(c.findings[1], '36.8%', '结论含 36.8%');
  has(c.findings[1], '9.9%', '结论含 9.9%');
  has(c.findings[2], '生物多样性', '结论含生物多样性');
  has(c.release, '2018 年 4 月 17 日', '发布时间');
  has(c.team, '350 多名', '含 350 多名科研人员');
  has(c.team, '35 家', '含 35 家研究机构');
  has(c.team, '方精云', '含方精云');
  has(c.team, '于贵瑞', '含于贵瑞');
}

// 50 沼气工程
{
  const b = M.BIOGAS;
  has(b.def, '厌氧发酵', '定义含厌氧发酵');
  has(b.def, '甲烷', '定义含甲烷');
  near(b.numbers.capacity2015, 1.58e10, '2015 年产气 1.58e10');
  near(b.numbers.coalSaved, 1.1e7, '替代 1.1e7 t 标准煤');
  eq(b.numbers.coalHeat, 29300, '1 kg 标准煤 29300 kJ');
  eq(b.numbers.price, '1.0~1.2 元 / m³', '沼气价格');
  eq(b.numbers.coverageGain, 6, '森林覆盖率提高 6 个百分点');
  has(b.units.standardCoal, '29 300 kJ', '标准煤单位含 29300 kJ');
  has(b.units.biomass, '二氧化碳和水', '生物质含二氧化碳和水');
  has(b.history, '三料', '历史含三料');
  has(b.policy, '1983 年', '政策含 1983 年');
  has(b.policy, '20 kg 标准煤', '试点县 20 kg 标准煤');
  eq(b.uses.length, 4, '用途 4 条');
  has(b.trend, '联村', '趋势含联村供气');
}

// 51 复习与提高
{
  const r = M.REVIEW_4;
  eq(r.choice.length, 3, '选择 3 题');
  eq(r.choice[0].a, 'D', '袁隆平题答案 D');
  has(r.choice[0].why, '遗传', '解释含遗传多样性');
  eq(r.choice[1].a, 'D', '城市生态工程题答案 D');
  has(r.choice[1].why, '整体原理', '解释含整体原理');
  ok(r.choice[2].caveat, '哈尼梯田题有 caveat');
  has(r.choice[2].q, '哈尼梯田', '题干含哈尼梯田');
  has(r.choice[2].q, '稻—鱼—鸭', '题干含稻鱼鸭');
  has(r.choice[2].subAnswers.second, '分层分级', '第2问答含分层分级');
  eq(r.nonChoice.length, 4, '非选择 4 题');
  for (const x of r.nonChoice) ok(x.aInferredFlag === true, `非选择${x.n} 标 Inferred`);
  has(r.nonChoice[0].q, '野生动物', '非选择1 含野生动物');
  has(r.nonChoice[1].q, '恶性循环', '非选择2 含恶性循环');
  ok(r.nonChoice[2].caveat, '威胁原因表有 caveat');
  eq(r.nonChoice[2].table.raw.length, 8, '表格 8 个百分数');
  ok(r.tableCaveat, '有 tableCaveat');
}

// 52 本章骨架
{
  const s = M.HUMAN_ENV_SKELETON;
  eq(s.threeLevels.length, 3, '三层骨架');
  eq(s.threeLevels[0].level, '影响层', '第一层影响层');
  eq(s.threeLevels[1].level, '价值层', '第二层价值层');
  eq(s.threeLevels[2].level, '修复层', '第三层修复层');
  has(s.threeLevels[0].content, '生态足迹', '影响层含生态足迹');
  has(s.threeLevels[1].content, '间接', '价值层含间接');
  has(s.threeLevels[2].content, '自生', '修复层含自生');
  eq(s.links.length, 3, '层间联系 3 条');
  has(s.oneLine, '生态足迹', '一句话含生态足迹');
  has(s.oneLine, '恢复力', '一句话含恢复力');
  has(s.unitShift, '面积', '单位切换含面积');
}

// 53 footprintComponentOf 逐分支
{
  eq(M.footprintComponentOf('木材、纸浆、薪柴等林木产品').组分, '林地', '足迹-林地');
  eq(M.footprintComponentOf('化石燃料燃烧排放的二氧化碳').组分, '碳足迹', '足迹-碳');
  eq(M.footprintComponentOf('交通设施、住房、工业建筑物').组分, '建设用地', '足迹-建设用地');
  eq(M.footprintComponentOf('肉、奶、毛、皮等畜牧产品').组分, '草地', '足迹-草地');
  eq(M.footprintComponentOf('作物、油料、橡胶').组分, '耕地', '足迹-耕地');
  eq(M.footprintComponentOf('水产品生产').组分, '渔业用地', '足迹-渔业用地');
  eq(M.footprintComponentOf(''), null, '足迹-空串 null');
  eq(M.footprintComponentOf(null), null, '足迹-null null');
  eq(M.footprintComponentOf(undefined), null, '足迹-undefined null');
  ok(M.footprintComponentOf('火星土壤').组分 === null, '足迹-未匹配返回对象');
  ok(M.footprintComponentOf('火星土壤').说明, '足迹-未匹配有说明');
  has(M.footprintComponentOf('木材').含义, '木材', '足迹林地含义含木材');
  eq(M.footprintComponentOf('木材').单位, '林地面积', '足迹林地单位');
  has(M.footprintComponentOf('木材').判据, '林木产品', '足迹林地判据');
}

// 54 biodiversityLevelOf 逐分支
{
  eq(M.biodiversityLevelOf('基因差异').层次, '遗传多样性（基因多样性）', '层次-遗传');
  eq(M.biodiversityLevelOf('物种数目').层次, '物种多样性', '层次-物种');
  eq(M.biodiversityLevelOf('森林与湿地类型').层次, '生态系统多样性', '层次-生态系统');
  eq(M.biodiversityLevelOf('森林中的物种数目').层次, '物种多样性', '层次-森林中物种不误判');
  eq(M.biodiversityLevelOf(''), null, '层次-空串 null');
  eq(M.biodiversityLevelOf(null), null, '层次-null null');
  ok(M.biodiversityLevelOf('天气').层次 === null, '层次-未匹配返回对象');
  ok(M.biodiversityLevelOf('天气').说明, '层次-未匹配有说明');
  eq(M.biodiversityLevelOf('基因差异').单位, '基因（遗传信息）', '层次遗传单位');
  eq(M.biodiversityLevelOf('物种数目').单位, '物种', '层次物种单位');
}

// 55 valueTypeOf 逐分支
{
  eq(M.valueTypeOf('防风固沙').价值, '间接价值', '价值-间接');
  eq(M.valueTypeOf('青蒿素治病').价值, '直接价值', '价值-直接（治病）');
  eq(M.valueTypeOf('药用植物').价值, '直接价值', '价值-直接（药用）');
  eq(M.valueTypeOf('某种不知名昆虫').价值, '潜在价值', '价值-潜在');
  eq(M.valueTypeOf('旅游观赏').价值, '直接价值', '价值-直接（观赏）');
  eq(M.valueTypeOf(''), null, '价值-空串 null');
  eq(M.valueTypeOf(null), null, '价值-null null');
  ok(M.valueTypeOf('吃饭').价值 === null, '价值-未匹配返回对象');
  ok(M.valueTypeOf('吃饭').说明, '价值-未匹配有说明');
  has(M.valueTypeOf('防风固沙').定义, '调节生态系统的功能', '间接价值定义');
  has(M.valueTypeOf('某种不知名昆虫').定义, '尚不清楚', '潜在价值定义');
}

// 56 lossCauseOf 逐分支
{
  eq(M.lossCauseOf('栖息地碎片化').原因, '栖息地丧失和碎片化', '丧失-栖息地');
  eq(M.lossCauseOf('滥捕乱猎').原因, '掠夺式利用', '丧失-掠夺式');
  eq(M.lossCauseOf('外来物种入侵').原因, '外来物种的盲目引入（外来物种入侵）', '丧失-外来物种');
  eq(M.lossCauseOf('品种单一化').原因, '农业和林业品种的单一化', '丧失-单一化');
  eq(M.lossCauseOf('农药污染').原因, '环境污染', '丧失-污染');
  eq(M.lossCauseOf(''), null, '丧失-空串 null');
  eq(M.lossCauseOf(null), null, '丧失-null null');
  ok(M.lossCauseOf('下雨').原因 === null, '丧失-未匹配返回对象');
  ok(M.lossCauseOf('下雨').说明, '丧失-未匹配有说明');
  has(M.lossCauseOf('栖息地碎片化').机制, '斑块', '栖息地机制含斑块');
}

// 57 protectionTypeOf 逐分支
{
  eq(M.protectionTypeOf('建立自然保护区').类型, '就地保护', '保护-就地');
  eq(M.protectionTypeOf('建立动物园繁育中心').类型, '易地保护', '保护-易地');
  eq(M.protectionTypeOf('建立精子库种子库').类型, '基因层面的保护措施', '保护-基因');
  eq(M.protectionTypeOf('禁渔区和休渔期').类型, '配套保障措施', '保护-配套');
  eq(M.protectionTypeOf(''), null, '保护-空串 null');
  eq(M.protectionTypeOf(null), null, '保护-null null');
  ok(M.protectionTypeOf('写作业').类型 === null, '保护-未匹配返回对象');
  ok(M.protectionTypeOf('写作业').说明, '保护-未匹配有说明');
  eq(M.protectionTypeOf('建立自然保护区').有效性, '对生物多样性最有效的保护', '就地有效性');
  has(M.protectionTypeOf('建立动物园繁育中心').有效性, '最后的生存机会', '易地有效性');
}

// 58 ecoPrincipleOf 逐分支
{
  eq(M.ecoPrincipleOf('构建复合群落互利共存').原理, '自生', '原理-自生');
  eq(M.ecoPrincipleOf('蚕沙喂鱼塘泥肥桑').原理, '循环', '原理-循环');
  eq(M.ecoPrincipleOf('西北降水量450mm种杨树').原理, '协调', '原理-协调');
  eq(M.ecoPrincipleOf('社会—经济—自然复合系统').原理, '整体', '原理-整体');
  eq(M.ecoPrincipleOf(''), null, '原理-空串 null');
  eq(M.ecoPrincipleOf(null), null, '原理-null null');
  ok(M.ecoPrincipleOf('打篮球').原理 === null, '原理-未匹配返回对象');
  ok(M.ecoPrincipleOf('打篮球').说明, '原理-未匹配有说明');
  has(M.ecoPrincipleOf('蚕沙喂鱼塘泥肥桑').核心, '物质迁移', '循环核心含物质迁移');
  has(M.ecoPrincipleOf('西北降水量450mm种杨树').核心, '环境容纳量', '协调核心含环境容纳量');
}

// 59 globalProblemOf 逐分支
{
  eq(M.globalProblemOf('南极冰盖融化海平面上升').问题, '全球气候变化', '问题-气候');
  eq(M.globalProblemOf('淡水资源短缺').问题, '水资源短缺', '问题-水');
  eq(M.globalProblemOf('氟氯烃破坏臭氧层').问题, '臭氧层破坏', '问题-臭氧');
  eq(M.globalProblemOf('干旱半干旱土地退化').问题, '土地荒漠化', '问题-荒漠化');
  eq(M.globalProblemOf('物种灭绝速率').问题, '生物多样性丧失', '问题-多样性');
  eq(M.globalProblemOf('雾霾酸雨').问题, '环境污染', '问题-污染');
  eq(M.globalProblemOf(''), null, '问题-空串 null');
  eq(M.globalProblemOf(null), null, '问题-null null');
  ok(M.globalProblemOf('数学考试').问题 === null, '问题-未匹配返回对象');
  ok(M.globalProblemOf('数学考试').说明, '问题-未匹配有说明');
  has(M.globalProblemOf('氟氯烃破坏臭氧层').成因, '氟氯烃', '臭氧成因含氟氯烃');
  has(M.globalProblemOf('南极冰盖融化海平面上升').危害, '海平面', '气候危害含海平面');
}

// 60 trapOf 逐行为
{
  eq(M.trapOf(''), null, 'trapOf 空串 null');
  eq(M.trapOf(null), null, 'trapOf null null');
  eq(M.trapOf(undefined), null, 'trapOf undefined null');
  eq(M.trapOf('完全不存在xyz123'), null, 'trapOf 未匹配 null');
  const t = M.TRAPS[0];
  eq(M.trapOf(t.q).q, t.q, 'trapOf 精确命中');
  eq(M.trapOf(t.q.slice(0, 12)).q, t.q, 'trapOf 前缀命中');
}

// 61 TRAPS 自检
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
  }
}

// 62 Inferred 递归自检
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
  ok(out.includes('SECTION3_OPENING.answersInferredFlag'), 'Inferred 含第3节节首');
  ok(out.includes('COORDINATION.answerInferredFlag'), 'Inferred 含协调设问');
  ok(out.includes('EXERCISE_3A.expand[0].aInferredFlag'), 'Inferred 含非军事区题');
  ok(out.includes('LIFE_SYSTEM_SUMMARY.answersInferredFlag'), 'Inferred 含生命系统四问');
  ok(out.includes('REVIEW_4.nonChoice[0].aInferredFlag'), 'Inferred 含非选择1');
  ok(out.includes('CYCLE_PRINCIPLE.debateInferredFlag'), 'Inferred 含循环辩论题');
}

// 63 OCR 残缺标注齐全
{
  ok(M.EXERCISE_1.concept.choice[0].caveat, '南极海冰题 caveat');
  ok(M.EXERCISE_2.concept.choice[1].caveat, '江豚说法题 caveat');
  ok(M.EXERCISE_3B.choice[0].caveat, '秸秆题 caveat');
  ok(M.REVIEW_4.choice[2].caveat, '哈尼梯田题 caveat');
  ok(M.REVIEW_4.nonChoice[2].caveat, '威胁原因表 caveat');
  ok(M.REVIEW_4.tableCaveat, 'tableCaveat');
  ok(M.LOSS_CAUSES.note, '丧失原因 note');
  ok(M.SECTION1_OPENING.note, '第1节节首 note');
  ok(M.SECTION2_OPENING.note, '第2节节首 note');
  ok(M.SECTION3_OPENING.note, '第3节节首 note');
  ok(M.SANGJI_POND.note, '桑基鱼塘 note');
  ok(M.EXERCISE_1.concept.choice[2].aInferredFlag === true, '亚洲象题标 Inferred');
}

// 64 跨常量一致性（函数与常量互验）
{
  eq(M.FOOTPRINT_COMPONENTS.components.length, M.FOOTPRINT_COMPONENTS.count, '组分数组与计数一致');
  const compNames = M.FOOTPRINT_COMPONENTS.components.map((x) => x.name);
  eq(M.footprintComponentOf('木材').组分, compNames[0], '足迹函数林地与常量一致');
  eq(M.BIODIVERSITY_LEVELS.levels.length, 3, '层次数 3');
  ok(M.biodiversityLevelOf('物种数目').层次.includes(M.BIODIVERSITY_LEVELS.levels.find((x) => x.name === '物种多样性').name), '层次函数物种与常量一致');
  ok(M.biodiversityLevelOf('基因差异').层次.includes(M.BIODIVERSITY_LEVELS.levels[0].name), '层次函数遗传与常量一致');
  eq(M.valueTypeOf('防风固沙').价值, '间接价值', '价值函数间接与常量一致');
  has(M.INDIRECT_VALUE.rank, '间接价值明显大于', '间接大于直接常量');
  eq(M.LOSS_CAUSES.causes.length, M.LOSS_CAUSES.count, '丧失原因数组与计数一致');
  eq(M.ECO_PRINCIPLES.list.length, M.ECO_PRINCIPLES.count, '四原理数组与计数一致');
  const pnames = M.ECO_PRINCIPLES.list.map((x) => x.name);
  eq(M.ecoPrincipleOf('构建复合群落互利共存').原理, pnames.find((n) => n === '自生'), '原理函数自生与常量一致');
  const gnames = M.GLOBAL_PROBLEMS.list.map((x) => (typeof x === 'string' ? x : x.name));
  eq(M.globalProblemOf('雾霾酸雨').问题, gnames.find((n) => n.includes('环境污染')), '问题函数污染与常量一致');
  eq(M.MINING_ENGINEERING.measures.length, 5, '矿区措施 5 条');
  eq(M.RURAL_ECO_ENGINEERING.threeShortages.length, 3, '三料 3 项');
  eq(M.SANGJI_POND.species.length, 6, '混养 6 种');
  eq(M.WETLAND_ENGINEERING.case.stages.length, 4, '筼筜湖 4 阶段');
  eq(M.ECO_ENGINEERING_DEF.contrastPoints.length, 3, '对比三点');
}

// 65 数值与单位一致性
{
  near(M.CARRYING_CAPACITY.numbers.footprintGrowth, 2, '足迹增长 2 倍');
  near(M.CARRYING_CAPACITY.numbers.capacityGrowth, 0.3, '承载力 30%');
  near(M.GLOBAL_PROBLEM_DETAIL.items[1].numbers.freshRatio, 0.0253, '淡水 2.53%');
  eq(M.GLOBAL_PROBLEM_DETAIL.items[4].numbers.extinctionRate, 1000, '灭绝 1000 倍');
  near(M.SAIHANBA.coverage.after - M.SAIHANBA.coverage.before, 0.641, '塞罕坝覆盖率提升 64.1 个百分点');
  ok(M.SAIHANBA.coverage.after > M.SAIHANBA.coverage.before, '塞罕坝覆盖率上升');
  near(M.WETLAND_ENGINEERING.area, 5.36e7, '湿地面积');
  near(M.CARBON_SINK.numbers.offsetRatio * 1e2, 14.1, '抵消比例 14.1%');
  near(M.CARBON_SINK.numbers.forestShare * 1e2, 80, '森林贡献 80%');
  near(M.CARBON_SINK.numbers.engineeringShare * 1e2, 36.8, '生态工程 36.8%');
  near(M.CARBON_SINK.numbers.strawShare * 1e2, 9.9, '秸秆还田 9.9%');
  ok(M.CARBON_SINK.numbers.engineeringShare + M.CARBON_SINK.numbers.strawShare < 1, '两项贡献合计小于 1');
  near(M.BIOGAS.numbers.capacity2015, 1.58e10, '沼气产能');
  near(M.BIOGAS.numbers.coalSaved, 1.1e7, '替代标准煤');
  eq(M.BIOGAS.numbers.coalHeat, 29300, '标准煤热值');
  ok(M.MINING_ENGINEERING.case.numbers.grassland < M.MINING_ENGINEERING.case.numbers.farmlandLost, '恢复草地小于挤占耕地');
  eq(M.COORDINATION.rainfall, '450 mm', '协调降水量');
}

// 66 三层结构完整性
{
  const s = M.HUMAN_ENV_SKELETON;
  for (const lv of s.threeLevels) { str(lv.content, `${lv.level} 内容`); str(lv.question, `${lv.level} 问题`); }
  const all = JSON.stringify(s);
  has(all, '生态赤字', '骨架含生态赤字');
  has(all, '就地', '骨架含就地保护');
  has(all, '生态工程', '骨架含生态工程');
  has(all, '种群', '单位切换含种群');
  has(all, '群落', '单位切换含群落');
  has(all, '生态系统', '单位切换含生态系统');
}

const total = pass + fails.length;
console.log(`通过 ${pass}　失败 ${fails.length}　共 ${total}`);
if (fails.length) { console.log('--- 失败项 ---'); fails.forEach((f) => console.log('· ' + f)); }
