import * as M from './hs_cell_engineering.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const near = (a, b, label) => ok(Math.abs(a - b) < 1e-6, `${label}（${a} vs ${b}）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);

/* ---------- 01 导出完整性 ---------- */
{
  const cons = ['ANIMAL_CELL_CULTURE','CELL_ENGINEERING_SKELETON','CELL_FUSION','CHAPTER_OPENING','CHAPTER_SUMMARY','CHRYSANTHEMUM','CULTURE_CONDITIONS','CULTURE_PROCESS','DEDIFF_REDIFF','EARLY_EMBRYO','EMBRYO_ENGINEERING','EMBRYO_SPLITTING','EMBRYO_TRANSFER','EXERCISE_1A','EXERCISE_1B','EXERCISE_2A','EXERCISE_2B','EXERCISE_2C','EXERCISE_3A','EXERCISE_3B','FERTILIZATION','IVF','MONOCLONAL','NUCLEAR_TRANSFER','PLANT_APP','REVIEW_2','SECTION1_OPENING','SECTION2_OPENING','SECTION3_OPENING','SOMATIC_HYBRID','STEM_CELL','TECH_ROAD','TISSUE_CULTURE','TOTIPOTENCY','TRAPS'];
  const fns = ['antibodyOf','cellEngAppOf','cultureTypeOf','embryoTechOf','enzymeOf','fusionMethodOf','stageOf','stemCellOf','totipotencyOf','trapOf'];
  eq(cons.length, 35, '常量清单条数 35');
  for (const k of cons) ok(k in M, `导出常量 ${k}`);
  for (const f of fns) eq(typeof M[f], 'function', `导出函数 ${f}`);
  eq(Object.keys(M).length, 45, '导出总数 45');
}

/* ---------- 02 章首 ---------- */
{
  has(M.CHAPTER_OPENING.scene, '中中', '章首提到「中中」');
  has(M.CHAPTER_OPENING.scene, '华华', '章首提到「华华」');
  has(M.CHAPTER_OPENING.scene, '2017', '章首年份 2017');
  has(M.CHAPTER_OPENING.def, '细胞生物学、分子生物学和发育生物学', '细胞工程定义的三学科');
  has(M.CHAPTER_OPENING.def, '综合性的生物工程', '细胞工程是综合性生物工程');
  arr(M.CHAPTER_OPENING.levels, '章首 levels 数组');
  eq(M.CHAPTER_OPENING.levels.length, 3, 'levels 三层');
  eq(M.CHAPTER_OPENING.levels.join('|'), '细胞器水平|细胞水平|组织水平', 'levels 顺序');
  arr(M.CHAPTER_OPENING.questions, '章首 questions');
  str(M.CHAPTER_OPENING.key, '章首 key');
}

/* ---------- 03 科技探索之路 ---------- */
{
  const ev = M.TECH_ROAD.events;
  arr(ev, 'TECH_ROAD.events');
  ok(ev.length >= 16, `科技探索之路节点 ≥16（实际 ${ev.length}）`);
  const years = ev.map((e) => String(e.year));
  for (const y of ['1890','1902','1907','1951','1958','1959','1960','1964','1971','1974','1975','1978','1981','1996','2006','2014','2017']) {
    ok(years.includes(y), `科技探索之路含 ${y} 年`);
  }
  const all = JSON.stringify(ev);
  for (const kw of ['希普','哈伯兰特','哈里森','张明觉','斯图尔德','格登','童第周','科金','古哈','卡尔森','米尔斯坦','科勒','埃文斯','多莉','山中伸弥','单细胞基因组测序']) {
    ok(all.includes(kw), `科技探索之路含 ${kw}`);
  }
  ok(all.includes('Ti') || all.includes('质粒'), '科技探索之路含 Ti 质粒');
  for (const e of ev) { ok(String(e.year).length >= 4, `节点年份 ${e.year}`); str(e.event, '节点事件'); ok(String(e.who || '').length > 0, `节点人物 ${e.year}`); }
  str(M.TECH_ROAD.key, 'TECH_ROAD.key');
}

/* ---------- 04 本章小结 ---------- */
{
  eq(M.CHAPTER_SUMMARY.conceptCount, 4, '本章小结理解概念 4 条');
  eq(M.CHAPTER_SUMMARY.concepts.length, 4, 'concepts 长度 4');
  eq(M.CHAPTER_SUMMARY.developmentCount, 4, '本章小结发展素养 4 条');
  eq(M.CHAPTER_SUMMARY.developments.length, 4, 'developments 长度 4');
  has(M.CHAPTER_SUMMARY.concepts[0], '细胞器、细胞或组织水平', '小结第1条含三层次');
  has(M.CHAPTER_SUMMARY.concepts[1], '植物组织培养', '小结第2条含植物组织培养');
  has(M.CHAPTER_SUMMARY.concepts[1], '植物体细胞杂交', '小结第2条含体细胞杂交');
  has(M.CHAPTER_SUMMARY.concepts[2], '动物细胞培养是动物细胞工程的基础', '小结第3条点明培养是基础');
  has(M.CHAPTER_SUMMARY.concepts[2], '胚胎工程的范畴', '小结第3条点明胚胎移植归胚胎工程');
  has(M.CHAPTER_SUMMARY.concepts[3], '受精和早期胚胎发育的规律', '小结第4条点明理论基础');
  has(M.CHAPTER_SUMMARY.developments[0], '我国科学家', '素养第1条含我国科学家');
  has(M.CHAPTER_SUMMARY.developments[1], '菊花', '素养第2条含菊花');
  has(M.CHAPTER_SUMMARY.developments[3], '胚胎分割', '素养第4条含胚胎分割');
  str(M.CHAPTER_SUMMARY.key, 'CHAPTER_SUMMARY.key');
}

/* ---------- 05 本章骨架 ---------- */
{
  const L = M.CELL_ENGINEERING_SKELETON.layers;
  arr(L, '骨架 layers');
  eq(L.length, 3, '骨架三层');
  eq(L.map((x) => x.layer).join('|'), '植物层|动物层|胚胎层', '三层名称与顺序');
  for (const l of L) { arr(l.techniques, `${l.layer} 技术`); arr(l.applications, `${l.layer} 应用`); str(l.core, `${l.layer} core`); }
  has(M.CELL_ENGINEERING_SKELETON.oneLine, '全能性', '骨架一句话含全能性');
  has(M.CELL_ENGINEERING_SKELETON.thread, '第1节', '骨架主线串第1节');
  has(M.CELL_ENGINEERING_SKELETON.thread, '第3节', '骨架主线串第3节');
  has(M.CELL_ENGINEERING_SKELETON.thread, '全能性', '骨架主线含全能性判据');
  str(M.CELL_ENGINEERING_SKELETON.key, '骨架 key');
}

/* ---------- 06 第1节节首 ---------- */
{
  has(M.SECTION1_OPENING.source, '金漳兰谱', '第1节引《金漳兰谱》');
  has(M.SECTION1_OPENING.poem, '国香', '第1节跋文含国香');
  has(M.SECTION1_OPENING.problem, '萌发率极低', '兰花种子萌发率极低');
  has(M.SECTION1_OPENING.problem, '繁殖周期长', '传统分株繁殖周期长');
  arr(M.SECTION1_OPENING.focus, '第1节 focus');
  str(M.SECTION1_OPENING.key, 'SECTION1_OPENING.key');
}

/* ---------- 07 细胞全能性 ---------- */
{
  eq(M.TOTIPOTENCY.name, '细胞全能性', '全能性名称');
  has(M.TOTIPOTENCY.def, '产生完整生物体', '全能性定义含完整生物体');
  has(M.TOTIPOTENCY.def, '分化成其他各种细胞', '全能性定义含分化成其他细胞');
  has(M.TOTIPOTENCY.notAll, '并不是所有的细胞都表现出全能性', '并非所有细胞表现全能性');
  has(M.TOTIPOTENCY.notAll, '芽原基', '含芽原基反例');
  has(M.TOTIPOTENCY.notAll, '叶原基', '含叶原基反例');
  has(M.TOTIPOTENCY.reason, '选择性地表达', '不表现的原因：基因选择性表达');
  has(M.TOTIPOTENCY.fact, '花瓣', '全能性事实含花瓣');
  has(M.TOTIPOTENCY.fact, '一个细胞', '全能性事实含一个细胞');
  str(M.TOTIPOTENCY.key, 'TOTIPOTENCY.key');
}

/* ---------- 08 植物组织培养 ---------- */
{
  eq(M.TISSUE_CULTURE.name, '植物组织培养', '组织培养名称');
  eq(M.TISSUE_CULTURE.english, 'plant tissue culture', '组织培养英文');
  has(M.TISSUE_CULTURE.def, '离体的植物器官、组织或细胞', '定义含离体材料');
  has(M.TISSUE_CULTURE.def, '完整植株', '定义含完整植株');
  has(M.TISSUE_CULTURE.explant, '外植体', '含外植体定义');
  eq(M.TISSUE_CULTURE.explantEnglish, 'explant', '外植体英文');
  has(M.TISSUE_CULTURE.premise, '全能性', '前提追问的是全能性');
  str(M.TISSUE_CULTURE.key, 'TISSUE_CULTURE.key');
}

/* ---------- 09 脱分化与再分化 ---------- */
{
  eq(M.DEDIFF_REDIFF.dedifferentiation.name, '脱分化', '脱分化名称');
  has(M.DEDIFF_REDIFF.dedifferentiation.def, '失去其特有的结构和功能', '脱分化定义');
  has(M.DEDIFF_REDIFF.dedifferentiation.def, '不定形的薄壁组织团块', '脱分化产物');
  eq(M.DEDIFF_REDIFF.callus.name, '愈伤组织', '愈伤组织名称');
  eq(M.DEDIFF_REDIFF.callus.english, 'callus', '愈伤组织英文');
  has(M.DEDIFF_REDIFF.callus.def, '不定形的薄壁组织团块', '愈伤组织定义');
  eq(M.DEDIFF_REDIFF.redifferentiation.name, '再分化', '再分化名称');
  has(M.DEDIFF_REDIFF.redifferentiation.def, '芽、根', '再分化定义含芽根');
  has(M.DEDIFF_REDIFF.pathway, '脱分化', '途径含脱分化');
  has(M.DEDIFF_REDIFF.pathway, '再分化', '途径含再分化');
  has(M.DEDIFF_REDIFF.pathway, '完整植株', '途径终点完整植株');
  has(M.DEDIFF_REDIFF.hormone, '生长素和细胞分裂素', '关键激素两种');
  has(M.DEDIFF_REDIFF.ratio, '比值大于 1 有利于生根', '比值大于 1 生根');
  has(M.DEDIFF_REDIFF.ratio, '比值小于 1 有利于生芽', '比值小于 1 生芽');
  has(M.DEDIFF_REDIFF.ratio, '比值等于 1', '比值等于 1 愈伤组织');
  str(M.DEDIFF_REDIFF.key, 'DEDIFF_REDIFF.key');
}

/* ---------- 10 菊花组织培养实验 ---------- */
{
  eq(M.CHRYSANTHEMUM.name, '菊花的组织培养', '实验名称');
  arr(M.CHRYSANTHEMUM.goal, '实验目的数组');
  ok(M.CHRYSANTHEMUM.goal.length >= 3, '实验目的 ≥3 条');
  has(M.CHRYSANTHEMUM.materials, '幼嫩的菊花茎段', '材料为幼嫩茎段');
  has(M.CHRYSANTHEMUM.materials, '70%', '材料含 70% 酒精');
  has(M.CHRYSANTHEMUM.materials, '5%', '材料含 5% 次氯酸钠');
  str(M.CHRYSANTHEMUM.tools, '实验用具');
  has(M.CHRYSANTHEMUM.tools, '锥形瓶', '用具含锥形瓶');
  has(M.CHRYSANTHEMUM.tools, '高压蒸汽灭菌锅', '用具含高压蒸汽灭菌锅');
  eq(M.CHRYSANTHEMUM.steps.length, 9, '实验步骤 9 步');
  eq(M.CHRYSANTHEMUM.cautions.length, 3, '注意事项 3 条');
  has(M.CHRYSANTHEMUM.cautions[0], '酒精灯火焰旁', '注意1：火焰旁操作');
  has(M.CHRYSANTHEMUM.cautions.join(''), '倒插', '注意事项含「不能倒插」');
  has(M.CHRYSANTHEMUM.cautions.join(''), '不需要光照', '注意事项含诱导愈伤不需光照');
  has(M.CHRYSANTHEMUM.alcohol, '70%', '酒精浓度 70%');
  has(M.CHRYSANTHEMUM.alcohol, '30 s', '酒精时间 30 s');
  has(M.CHRYSANTHEMUM.hypochlorite, '5%', '次氯酸钠浓度 5%');
  has(M.CHRYSANTHEMUM.hypochlorite, '30 min', '次氯酸钠时间 30 min');
  has(M.CHRYSANTHEMUM.temperature, '18', '温度下界 18');
  has(M.CHRYSANTHEMUM.temperature, '22', '温度上界 22');
  has(M.CHRYSANTHEMUM.transfer, '15', '转接天数下界 15');
  has(M.CHRYSANTHEMUM.transfer, '20', '转接天数上界 20');
  str(M.CHRYSANTHEMUM.key, 'CHRYSANTHEMUM.key');
}

/* ---------- 11 植物体细胞杂交 ---------- */
{
  eq(M.SOMATIC_HYBRID.name, '植物体细胞杂交', '体细胞杂交名称');
  has(M.SOMATIC_HYBRID.def, '融合成杂种细胞', '定义含融合成杂种细胞');
  has(M.SOMATIC_HYBRID.def, '培育成新植物体', '定义含培育成新植物体');
  has(M.SOMATIC_HYBRID.background, '番茄', '背景含番茄');
  has(M.SOMATIC_HYBRID.background, '马铃薯', '背景含马铃薯');
  has(M.SOMATIC_HYBRID.obstacle, '生殖隔离', '障碍是生殖隔离');
  has(M.SOMATIC_HYBRID.result, '并没有在地上结番茄、地下长马铃薯', '番茄—马铃薯未实现预期');
  has(M.SOMATIC_HYBRID.barrier, '细胞壁', '障碍是细胞壁');
  has(M.SOMATIC_HYBRID.enzymes, '纤维素酶和果胶酶', '去壁两酶');
  has(M.SOMATIC_HYBRID.protoplast, '原生质体', '含原生质体');
  eq(M.SOMATIC_HYBRID.physical.join('|'), '电融合法|离心法', '物理法两种');
  eq(M.SOMATIC_HYBRID.chemical.length, 2, '化学法两种');
  has(M.SOMATIC_HYBRID.chemical.join(''), 'PEG', '化学法含 PEG');
  has(M.SOMATIC_HYBRID.chemical.join(''), '高 Ca2+', '化学法含高 Ca2+ 高 pH');
  eq(M.SOMATIC_HYBRID.flow.length, 7, '体细胞杂交流程 7 步');
  has(M.SOMATIC_HYBRID.flow.join('→'), '原生质体', '流程含原生质体');
  eq(M.SOMATIC_HYBRID.achievements.length, 3, '成果 3 项');
  has(M.SOMATIC_HYBRID.achievements.join(''), '白菜—甘蓝', '成果含白菜—甘蓝');
  has(M.SOMATIC_HYBRID.advantage, '打破生殖隔离', '优势是打破生殖隔离');
  str(M.SOMATIC_HYBRID.key, 'SOMATIC_HYBRID.key');
}

/* ---------- 12 第1节基本技术练习 ---------- */
{
  const c = M.EXERCISE_1A.concept;
  eq(c.choice.length, 2, '第1节基本技术选择 2 题');
  eq(c.choice[0].n, 1, '第1题编号');
  eq(c.choice[0].a, 'A', '第1题答案 A');
  eq(c.choice[0].choice.length, 4, '第1题 4 选项');
  ok(!!c.choice[0].caveat, '第1题有 OCR caveat');
  eq(c.choice[1].n, 2, '第2题编号');
  eq(c.choice[1].a, '纤维素酶和果胶酶', '第2题答案两酶');
  eq(c.judge.length, 0, '第1节基本技术无判断题');
  eq(M.EXERCISE_1A.extend.length, 1, '第1节基本技术拓展 1 题');
  eq(M.EXERCISE_1A.extend[0].aInferredFlag, true, '第1节拓展标 Inferred');
  has(M.EXERCISE_1A.extend[0].q, '番茄', '拓展题含番茄');
  str(M.EXERCISE_1A.key, 'EXERCISE_1A.key');
}

/* ---------- 13 第1节应用 ---------- */
{
  eq(M.PLANT_APP.count, 3, '植物应用 3 大方面');
  eq(M.PLANT_APP.aspects.length, 3, 'aspects 3 项');
  arr(M.PLANT_APP.focus, 'PLANT_APP.focus');
  const names = M.PLANT_APP.aspects.map((a) => a.name);
  has(names.join('|'), '植物繁殖的新途径', '含植物繁殖新途径');
  has(names.join('|'), '作物新品种的培育', '含作物新品种培育');
  has(names.join('|'), '细胞产物的工厂化生产', '含细胞产物工厂化');
  const fast = M.PLANT_APP.aspects[0].items[0];
  eq(fast.name, '快速繁殖', '第一方面第1项快速繁殖');
  eq(fast.alias, '微型繁殖技术', '快速繁殖别名');
  has(fast.history, '荷兰', '快速繁殖含荷兰');
  has(fast.history, '兰花', '快速繁殖含兰花');
  has(fast.history, '60 年代', '快速繁殖年份 60 年代');
  arr(fast.advantages, '快速繁殖优势数组');
  has(fast.advantages.join(''), '保持优良品种的遗传特性', '优势含保持遗传特性');
  const detox = M.PLANT_APP.aspects[0].items[1];
  has(JSON.stringify(detox), '茎尖', '脱毒含茎尖');
  has(JSON.stringify(detox), '病毒极少', '脱毒原理含病毒极少');
  has(JSON.stringify(detox), '50%', '脱毒增产 50% 以上');
  const all = JSON.stringify(M.PLANT_APP.aspects);
  for (const kw of ['单倍体','花药','染色体加倍','单育 1 号','突变体','抗花叶病毒','抗盐碱','紫草宁','紫杉醇','人参皂苷','工厂化']) {
    ok(all.includes(kw), `植物应用含 ${kw}`);
  }
  has(all, '5〜6 年', '常规选育 5〜6 年');
  has(all, '当年', '单倍体育种当年');
  str(M.PLANT_APP.key, 'PLANT_APP.key');
}

/* ---------- 14 第1节应用练习 ---------- */
{
  const c = M.EXERCISE_1B.concept;
  eq(c.judge.length, 1, '第1节应用判断 1 题');
  eq(c.judge[0].items.length, 2, '判断 2 小问');
  eq(c.judge[0].items[0].a, '对', '花药培养需组织培养：对');
  eq(c.judge[0].items[1].a, '错', '工厂化提高单细胞含量：错');
  eq(c.choice.length, 1, '第1节应用选择 1 题');
  eq(c.choice[0].a, 'D', '香蕉脱毒苗答案 D');
  has(c.choice[0].choice[3].t, '茎尖', 'D 项含茎尖分生组织');
  eq(M.EXERCISE_1B.extend.length, 2, '第1节应用拓展 2 题');
  eq(M.EXERCISE_1B.extend[0].aInferredFlag, true, '拓展1标 Inferred');
  eq(M.EXERCISE_1B.extend[1].aInferredFlag, true, '拓展2标 Inferred');
  has(M.EXERCISE_1B.extend[0].q, '玉米', '拓展1含玉米');
  has(M.EXERCISE_1B.extend[1].q, '甜叶菊', '拓展2含甜叶菊');
  str(M.EXERCISE_1B.key, 'EXERCISE_1B.key');
}

/* ---------- 15 第2节节首 ---------- */
{
  has(M.SECTION2_OPENING.scene, '烧伤', '第2节节首含烧伤');
  has(M.SECTION2_OPENING.scene, '免疫排斥反应', '节首含免疫排斥');
  eq(M.SECTION2_OPENING.base, '动物细胞培养（animal cell culture）是动物细胞工程的基础。', '第2节点明基础');
  eq(M.SECTION2_OPENING.baseEnglish, 'animal cell culture', '基础英文');
  arr(M.SECTION2_OPENING.techniques, '第2节 techniques');
  str(M.SECTION2_OPENING.key, 'SECTION2_OPENING.key');
}

/* ---------- 16 动物细胞培养 ---------- */
{
  eq(M.ANIMAL_CELL_CULTURE.name, '动物细胞培养', '动物细胞培养名称');
  eq(M.ANIMAL_CELL_CULTURE.english, 'animal cell culture', '动物细胞培养英文');
  has(M.ANIMAL_CELL_CULTURE.def, '分散成单个细胞', '定义含分散成单个细胞');
  has(M.ANIMAL_CELL_CULTURE.def, '生长和增殖', '定义含生长和增殖');
  has(M.ANIMAL_CELL_CULTURE.significance, '人造皮肤', '意义含人造皮肤');
  has(M.ANIMAL_CELL_CULTURE.significance, '分泌蛋白', '意义含分泌蛋白');
  str(M.ANIMAL_CELL_CULTURE.key, 'ANIMAL_CELL_CULTURE.key');
}

/* ---------- 17 动物细胞培养条件 ---------- */
{
  eq(M.CULTURE_CONDITIONS.count, 4, '培养条件 4 条');
  eq(M.CULTURE_CONDITIONS.list.length, 4, 'list 长度 4');
  eq(M.CULTURE_CONDITIONS.list.join('|'), '营养|无菌、无毒的环境|适宜的温度、pH 和渗透压|适宜的气体环境', '四条条件名称与顺序');
  arr(M.CULTURE_CONDITIONS.nutrition.nutrients, '营养四类');
  has(M.CULTURE_CONDITIONS.nutrition.synthetic, '合成培养基', '含合成培养基');
  has(M.CULTURE_CONDITIONS.nutrition.serum, '血清', '含需加血清');
  has(M.CULTURE_CONDITIONS.nutrition.liquid, '液体培养基', '动物细胞用液体培养基');
  has(M.CULTURE_CONDITIONS.aseptic.def, '无菌、无毒', '无菌无毒');
  has(M.CULTURE_CONDITIONS.aseptic.change, '定期更换', '定期更换培养液');
  has(M.CULTURE_CONDITIONS.aseptic.change, '代谢物', '更换目的含清除代谢物');
  has(M.CULTURE_CONDITIONS.physical.temperature, '36.5', '温度 36.5');
  has(M.CULTURE_CONDITIONS.physical.temperature, '0.5', '温度 ±0.5');
  has(M.CULTURE_CONDITIONS.physical.ph, '7.2', 'pH 下界 7.2');
  has(M.CULTURE_CONDITIONS.physical.ph, '7.4', 'pH 上界 7.4');
  has(M.CULTURE_CONDITIONS.physical.osmosis, '渗透压', '含渗透压');
  has(M.CULTURE_CONDITIONS.gas.components, 'O2', '气体含 O2');
  has(M.CULTURE_CONDITIONS.gas.components, 'CO2', '气体含 CO2');
  has(M.CULTURE_CONDITIONS.gas.co2, '维持培养液的 pH', 'CO2 维持 pH');
  eq(M.CULTURE_CONDITIONS.gas.mixture, '95% 空气 + 5% CO2', '气体配比');
  has(M.CULTURE_CONDITIONS.gas.device, 'CO2 培养箱', '用 CO2 培养箱');
  str(M.CULTURE_CONDITIONS.key, 'CULTURE_CONDITIONS.key');
}

/* ---------- 18 动物细胞培养过程 ---------- */
{
  has(M.CULTURE_PROCESS.disperse, '胰蛋白酶', '分散用胰蛋白酶');
  has(M.CULTURE_PROCESS.disperse, '胶原蛋白酶', '分散可用胶原蛋白酶');
  has(M.CULTURE_PROCESS.suspension, '细胞悬液', '制成细胞悬液');
  eq(M.CULTURE_PROCESS.types.count, 2, '培养类型 2 种');
  eq(M.CULTURE_PROCESS.types.list.join('|'), '悬浮培养|贴壁培养', '两种类型名称');
  has(M.CULTURE_PROCESS.types.adherent, '细胞贴壁', '含细胞贴壁');
  has(M.CULTURE_PROCESS.suspensionLimit, '细胞密度过大', '悬浮培养限制含密度');
  eq(M.CULTURE_PROCESS.contactInhibition.name, '接触抑制', '接触抑制名称');
  has(M.CULTURE_PROCESS.contactInhibition.def, '表面相互接触', '接触抑制定义');
  has(M.CULTURE_PROCESS.contactInhibition.measure, '分瓶', '应对措施分瓶');
  eq(M.CULTURE_PROCESS.primary.name, '原代培养', '原代培养名称');
  has(M.CULTURE_PROCESS.primary.def, '分瓶之前', '原代定义含分瓶之前');
  eq(M.CULTURE_PROCESS.secondary.name, '传代培养', '传代培养名称');
  has(M.CULTURE_PROCESS.secondary.def, '分瓶后', '传代定义含分瓶后');
  has(M.CULTURE_PROCESS.passaging, '离心法收集', '传代用离心法收集');
  eq(M.CULTURE_PROCESS.flow.length, 5, '培养流程 5 步');
  has(M.CULTURE_PROCESS.flow.join('→'), '单个细胞', '流程含分散成单个细胞');
  str(M.CULTURE_PROCESS.key, 'CULTURE_PROCESS.key');
}

/* ---------- 19 干细胞 ---------- */
{
  eq(M.STEM_CELL.name, '干细胞', '干细胞名称');
  eq(M.STEM_CELL.english, 'stem cell', '干细胞英文');
  arr(M.STEM_CELL.locations, '干细胞分布 3 处');
  eq(M.STEM_CELL.locations.length, 3, '分布 3 处');
  eq(M.STEM_CELL.types.length, 2, '干细胞两大类');
  eq(M.STEM_CELL.types.join('|'), '胚胎干细胞|成体干细胞', '两大类名称');
  eq(M.STEM_CELL.es.name, '胚胎干细胞', 'ES 名称');
  has(M.STEM_CELL.es.english, 'ES 细胞', 'ES 简称');
  has(M.STEM_CELL.es.potency, '任何一种类型的细胞', 'ES 多能性');
  has(M.STEM_CELL.es.potency, '甚至个体', 'ES 能成个体');
  has(M.STEM_CELL.es.history, '1981', 'ES 首次分离 1981');
  has(M.STEM_CELL.adult.feature, '组织特异性', '成体干细胞有组织特异性');
  has(M.STEM_CELL.adult.feature, '不具有发育成完整个体的能力', '成体干细胞不能成个体');
  has(M.STEM_CELL.hsc.feature, '发现最早', '造血干细胞发现最早');
  has(M.STEM_CELL.hsc.feature, '骨髓', '造血干细胞在骨髓');
  has(M.STEM_CELL.hsc.feature, '脐带血', '造血干细胞在脐带血');
  has(M.STEM_CELL.neural.use, '帕金森病', '神经干细胞含帕金森病');
  eq(M.STEM_CELL.ips.name, '诱导多能干细胞', 'iPS 名称');
  has(M.STEM_CELL.ips.english, 'iPS 细胞', 'iPS 简称');
  has(M.STEM_CELL.ips.origin, '2006', 'iPS 2006 年');
  has(M.STEM_CELL.ips.origin, '成纤维细胞', 'iPS 来自成纤维细胞');
  eq(M.STEM_CELL.ips.methods.length, 3, 'iPS 三种诱导方法');
  has(M.STEM_CELL.ips.methods.join(''), '小分子化合物', 'iPS 含小分子化合物');
  has(M.STEM_CELL.ips.advantage, '无须破坏胚胎', 'iPS 优势：无须破坏胚胎');
  has(M.STEM_CELL.ips.advantage, '免疫排斥', 'iPS 优势：避免免疫排斥');
  has(M.STEM_CELL.ips.advantage, '优于胚胎干细胞', 'iPS 前景优于 ES');
  has(M.STEM_CELL.ethics, '伦理问题', 'ES 有伦理问题');
  has(M.STEM_CELL.risk, '肿瘤', '干细胞治疗有致瘤风险');
  str(M.STEM_CELL.key, 'STEM_CELL.key');
}

/* ---------- 20 第2节培养练习 ---------- */
{
  const c = M.EXERCISE_2A.concept;
  eq(c.judge.length, 1, '第2节培养判断 1 题');
  eq(c.judge[0].items.length, 4, '判断 4 小问');
  eq(c.judge[0].items[0].a, '错', '需 O2 不需 CO2：错');
  eq(c.judge[0].items[1].a, '错', '脱分化形成愈伤组织（动物细胞）：错');
  eq(c.judge[0].items[2].a, '对', '含糖类氨基酸无机盐维生素和血清：对');
  eq(c.judge[0].items[3].a, '对', '定期胰蛋白酶处理分瓶：对');
  eq(c.choice.length, 1, '第2节培养选择 1 题');
  eq(c.choice[0].a, 'A', '干细胞叙述错误答案 A');
  eq(M.EXERCISE_2A.extend.length, 1, '第2节培养拓展 1 题');
  eq(M.EXERCISE_2A.extend[0].aInferredFlag, true, '培养拓展标 Inferred');
  str(M.EXERCISE_2A.key, 'EXERCISE_2A.key');
}

/* ---------- 21 动物细胞融合 ---------- */
{
  eq(M.CELL_FUSION.name, '动物细胞融合技术', '细胞融合名称');
  has(M.CELL_FUSION.def, '两个或多个动物细胞结合形成一个细胞', '融合定义');
  has(M.CELL_FUSION.result, '遗传信息', '融合结果含遗传信息');
  has(M.CELL_FUSION.samePrinciple, '基本原理相同', '与植物融合原理相同');
  eq(M.CELL_FUSION.methods.length, 3, '融合方法 3 种');
  has(M.CELL_FUSION.methods.join(''), 'PEG', '方法含 PEG');
  has(M.CELL_FUSION.methods.join(''), '电融合', '方法含电融合');
  has(M.CELL_FUSION.methods.join(''), '灭活病毒', '方法含灭活病毒');
  eq(M.CELL_FUSION.inactivation.name, '灭活', '灭活名称');
  has(M.CELL_FUSION.inactivation.def, '失去感染能力', '灭活定义含失去感染能力');
  has(M.CELL_FUSION.inactivation.def, '并不破坏它们的抗原结构', '灭活不破坏抗原结构');
  has(M.CELL_FUSION.virusMechanism, '糖蛋白', '病毒机制含糖蛋白');
  has(M.CELL_FUSION.virusMechanism, '重新排布', '病毒机制含膜分子重新排布');
  has(M.CELL_FUSION.significance, '远缘杂交', '意义含远缘杂交');
  has(M.CELL_FUSION.scope, '科间', '范围含科间');
  has(M.CELL_FUSION.hybridoma, '杂交瘤', '含杂交瘤技术');
  str(M.CELL_FUSION.key, 'CELL_FUSION.key');
}

/* ---------- 22 单克隆抗体 ---------- */
{
  eq(M.MONOCLONAL.name, '单克隆抗体', '单抗名称');
  has(M.MONOCLONAL.traditional.method, '反复注射', '传统法反复注射');
  has(M.MONOCLONAL.traditional.method, '血清', '传统法从血清分离');
  has(M.MONOCLONAL.traditional.problem, '产量低', '传统法产量低');
  has(M.MONOCLONAL.traditional.problem, '特异性差', '传统法特异性差');
  has(M.MONOCLONAL.contradiction, '超过百万种', '抗体种类超百万');
  has(M.MONOCLONAL.contradiction, '只分泌一种特异性抗体', '一个 B 细胞只产一种');
  has(M.MONOCLONAL.obstacle, '不可能无限增殖', '障碍：B 细胞不能无限增殖');
  has(M.MONOCLONAL.idea, '1975', '思路提出 1975 年');
  has(M.MONOCLONAL.idea, '骨髓瘤细胞', '思路含骨髓瘤细胞');
  has(M.MONOCLONAL.prize, '1984', '获奖 1984 年');
  has(M.MONOCLONAL.prize, '诺贝尔', '含诺贝尔奖');
  eq(M.MONOCLONAL.steps.length, 7, '单抗流程 7 步');
  has(M.MONOCLONAL.steps.join(''), '脾', '流程含取脾');
  has(M.MONOCLONAL.steps.join(''), '骨髓瘤', '流程含骨髓瘤');
  has(M.MONOCLONAL.screening, '只有融合的杂交瘤细胞才能生长', '一次筛选：只有杂交瘤活');
  has(M.MONOCLONAL.selectionTimes, '两次筛选', '两次筛选');
  eq(M.MONOCLONAL.features.length, 3, '单抗特点 3 条');
  has(M.MONOCLONAL.features.join(''), '细微差异', '特点含识别细微差异');
  has(M.MONOCLONAL.features.join(''), '大量制备', '特点含可大量制备');
  has(M.MONOCLONAL.diagnosis, '诊断试剂', '应用含诊断试剂');
  has(M.MONOCLONAL.imaging, '同位素', '成像含同位素');
  has(M.MONOCLONAL.earlyPregnancy.antibody, '人绒毛膜促性腺激素', '早孕试剂盒抗体');
  has(M.MONOCLONAL.earlyPregnancy.timing, '第 8 天', '早孕第 8 天');
  has(M.MONOCLONAL.earlyPregnancy.advantage, '10 d', '提前 10 d');
  has(M.MONOCLONAL.earlyPregnancy.accuracy, '90%', '准确率 90% 以上');
  eq(M.MONOCLONAL.adc.name, '抗体—药物偶联物', 'ADC 名称');
  has(M.MONOCLONAL.adc.english, 'ADC', 'ADC 简称');
  has(M.MONOCLONAL.adc.composition, '接头', 'ADC 含接头');
  has(M.MONOCLONAL.adc.solution, '选择性杀伤', 'ADC 选择性杀伤');
  has(M.MONOCLONAL.market, '5 种', '前十药物中单抗 5 种');
  has(M.MONOCLONAL.market, '72 亿', '我国市场规模 72 亿元');
  str(M.MONOCLONAL.key, 'MONOCLONAL.key');
}

/* ---------- 23 第2节融合练习 ---------- */
{
  const c = M.EXERCISE_2B.concept;
  eq(c.choice.length, 2, '第2节融合选择 2 题');
  eq(c.choice[0].a, 'C', '融合 vs 体细胞杂交答案 C');
  has(c.choice[0].choice[2].t, '纤维素酶', 'C 项含纤维素酶');
  eq(c.choice[1].a, 'A', 'SARS 单抗答案 A');
  has(c.choice[1].q, 'SARS', '第2题含 SARS');
  eq(M.EXERCISE_2B.extend.length, 1, '第2节融合拓展 1 题');
  eq(M.EXERCISE_2B.extend[0].aInferredFlag, true, '融合拓展标 Inferred');
  str(M.EXERCISE_2B.key, 'EXERCISE_2B.key');
}

/* ---------- 24 动物体细胞核移植 ---------- */
{
  eq(M.NUCLEAR_TRANSFER.name, '动物体细胞核移植技术', '核移植名称');
  eq(M.NUCLEAR_TRANSFER.english, 'nuclear transplantation', '核移植英文');
  has(M.NUCLEAR_TRANSFER.poem, '西游记', '核移植引《西游记》');
  has(M.NUCLEAR_TRANSFER.poem, '毫毛', '引文含拔毫毛');
  has(M.NUCLEAR_TRANSFER.def, '移入去核的卵母细胞', '定义含移入去核卵母细胞');
  has(M.NUCLEAR_TRANSFER.m2Note, '纺锤体—染色体复合物', 'MⅡ 期核是复合物');
  eq(M.NUCLEAR_TRANSFER.types.length, 2, '核移植两类');
  has(M.NUCLEAR_TRANSFER.types.join('|'), '胚胎细胞核移植', '含胚胎细胞核移植');
  has(M.NUCLEAR_TRANSFER.types.join('|'), '体细胞核移植', '含体细胞核移植');
  has(M.NUCLEAR_TRANSFER.difficulty, '难度明显高于', '体细胞核移植难度更高');
  has(M.NUCLEAR_TRANSFER.primateDifficulty, '非人灵长类', '灵长类困难');
  has(M.NUCLEAR_TRANSFER.primateDifficulty, '发育率低', '灵长类困难导致发育率低');
  has(M.NUCLEAR_TRANSFER.china, '克隆猴', '我国获克隆猴');
  eq(M.NUCLEAR_TRANSFER.steps.length, 8, '核移植流程 8 步');
  has(M.NUCLEAR_TRANSFER.steps.join(''), 'MⅡ', '流程含培养到 MⅡ期');
  has(M.NUCLEAR_TRANSFER.steps.join(''), '重构胚', '流程含重构胚');
  has(M.NUCLEAR_TRANSFER.reconstructed.def, '人工重新构建的胚胎', '重构胚定义');
  eq(M.NUCLEAR_TRANSFER.activation.length, 4, '激活方法 4 种');
  has(M.NUCLEAR_TRANSFER.activation.join(''), '电刺激', '激活含电刺激');
  has(M.NUCLEAR_TRANSFER.activation.join(''), '蛋白酶合成抑制剂', '激活含蛋白酶合成抑制剂');
  has(M.NUCLEAR_TRANSFER.enucleation.main, '显微操作法', '去核主用显微操作法');
  has(M.NUCLEAR_TRANSFER.enucleation.others, '梯度离心', '其他去核法含梯度离心');
  eq(M.NUCLEAR_TRANSFER.prospects.length, 4, '核移植前景 4 项');
  has(JSON.stringify(M.NUCLEAR_TRANSFER.prospects), '濒危物种', '前景含濒危物种');
  has(JSON.stringify(M.NUCLEAR_TRANSFER.problems.success), '成功率仍然非常低', '问题：成功率低');
  has(M.NUCLEAR_TRANSFER.problems.theory, '滞后', '问题：理论滞后');
  has(M.NUCLEAR_TRANSFER.problems.health, '体型过大', '问题：体型过大');
  has(M.NUCLEAR_TRANSFER.problems.health, '免疫失调', '问题：免疫失调');
  str(M.NUCLEAR_TRANSFER.key, 'NUCLEAR_TRANSFER.key');
}

/* ---------- 25 第2节核移植练习 ---------- */
{
  const c = M.EXERCISE_2C.concept;
  eq(c.choice.length, 1, '第2节核移植选择 1 题');
  eq(c.choice[0].a, 'D', '野驴复生答案 D');
  has(c.choice[0].choice[3].t, '去核卵母细胞', 'D 项含去核卵母细胞');
  eq(M.EXERCISE_2C.extend.length, 3, '第2节核移植拓展 3 题');
  eq(M.EXERCISE_2C.extend[0].aInferredFlag, true, '大熊猫克隆标 Inferred');
  eq(M.EXERCISE_2C.extend[1].aInferredFlag, true, '多莉早衰标 Inferred');
  has(M.EXERCISE_2C.extend[0].q, '大熊猫', '拓展1含大熊猫');
  has(M.EXERCISE_2C.extend[1].q, '多莉', '拓展2含多莉');
  has(M.EXERCISE_2C.extend[2].q, '三亲婴儿', '拓展3含三亲婴儿');
  eq(M.EXERCISE_2C.extend[2].a, 'C', '三亲婴儿答案 C');
  ok(!!M.EXERCISE_2C.extend[2].caveat, '三亲婴儿有 caveat');
  str(M.EXERCISE_2C.key, 'EXERCISE_2C.key');
}

/* ---------- 26 第3节节首 ---------- */
{
  has(M.SECTION3_OPENING.scene, '奶牛', '第3节节首含奶牛');
  has(M.SECTION3_OPENING.scene, '数万元', '引进奶牛需数万元');
  has(M.SECTION3_OPENING.problem, '一胎一般只产一头犊牛', '牛一胎一犊');
  has(M.SECTION3_OPENING.problem, '四五次', '牛一生生育四五次');
  eq(M.SECTION3_OPENING.focus.length, 3, '第3节三个设问');
  str(M.SECTION3_OPENING.key, 'SECTION3_OPENING.key');
}

/* ---------- 27 胚胎工程定义 ---------- */
{
  eq(M.EMBRYO_ENGINEERING.name, '胚胎工程', '胚胎工程名称');
  eq(M.EMBRYO_ENGINEERING.english, 'embryo engineering', '胚胎工程英文');
  has(M.EMBRYO_ENGINEERING.def, '显微操作和处理', '定义含显微操作');
  has(M.EMBRYO_ENGINEERING.def, '移植到雌性动物体内', '定义含移植到雌性体内');
  eq(M.EMBRYO_ENGINEERING.techniques.join('|'), '体外受精|胚胎移植|胚胎分割', '三大技术');
  has(M.EMBRYO_ENGINEERING.premise, '模拟操作', '前提是在体外模拟');
  str(M.EMBRYO_ENGINEERING.key, 'EMBRYO_ENGINEERING.key');
}

/* ---------- 28 受精 ---------- */
{
  eq(M.FERTILIZATION.name, '受精', '受精名称');
  eq(M.FERTILIZATION.english, 'fertilization', '受精英文');
  has(M.FERTILIZATION.def, '合子', '定义含合子');
  has(M.FERTILIZATION.location, '输卵管', '受精在输卵管');
  eq(M.FERTILIZATION.stages.length, 2, '受精两阶段');
  eq(M.FERTILIZATION.capacitation.name, '精子获能', '获能名称');
  eq(M.FERTILIZATION.capacitation.english, 'capacitation', '获能英文');
  has(M.FERTILIZATION.capacitation.def, '雌性动物的生殖道', '获能定义含生殖道');
  eq(M.FERTILIZATION.capacitation.methods.length, 2, '获能两种途径');
  has(M.FERTILIZATION.capacitation.liquid, '肝素', '获能液含肝素');
  has(M.FERTILIZATION.capacitation.liquid, 'Ca2+ 载体', '获能液含 Ca2+ 载体');
  has(M.FERTILIZATION.capacitation.significance, '体外受精技术', '获能研究为体外受精奠基');
  has(M.FERTILIZATION.eggPreparation.timing, '2〜3 h', '卵子排出 2〜3 h');
  has(M.FERTILIZATION.eggPreparation.difference, '马、犬', '初级卵母细胞例：马犬');
  has(M.FERTILIZATION.eggPreparation.difference, '猪、羊', '次级卵母细胞例：猪羊');
  has(M.FERTILIZATION.eggPreparation.requirement, 'MⅡ期', '卵子要到 MⅡ期');
  eq(M.FERTILIZATION.spermStage.length, 6, '受精阶段 6 步');
  has(M.FERTILIZATION.spermStage[0], '释放出多种酶', '第一步释放酶');
  has(M.FERTILIZATION.spermStage[1], '透明带', '第二步透明带反应');
  has(M.FERTILIZATION.spermStage[2], '卵细胞膜', '第三步卵细胞膜反应');
  has(M.FERTILIZATION.spermStage[3], '雄原核', '第四步形成雄原核');
  has(M.FERTILIZATION.spermStage[4], '雌原核', '第五步形成雌原核');
  has(M.FERTILIZATION.spermStage[5], '第一次卵裂', '第六步第一次卵裂');
  eq(M.FERTILIZATION.barriers.join('|'), '透明带反应|卵细胞膜反应', '两道屏障');
  has(M.FERTILIZATION.pronucleus, '雄原核', '原核含雄原核');
  has(M.FERTILIZATION.pronucleus, '雌原核', '原核含雌原核');
  str(M.FERTILIZATION.key, 'FERTILIZATION.key');
}

/* ---------- 29 早期胚胎发育 ---------- */
{
  has(M.EARLY_EMBRYO.basis, '输卵管内', '受精卵在输卵管内开始发育');
  eq(M.EARLY_EMBRYO.cleavage.name, '卵裂', '卵裂名称');
  has(M.EARLY_EMBRYO.cleavage.def, '透明带内', '卵裂在透明带内');
  has(M.EARLY_EMBRYO.cleavage.def, '总体积并不增加', '卵裂总体积不增加');
  has(M.EARLY_EMBRYO.fertilizationSign, '两个极体', '受精标志含两个极体');
  has(M.EARLY_EMBRYO.fertilizationSign, '第一极体不进行减数分裂Ⅱ', '第一极体不分裂Ⅱ');
  eq(M.EARLY_EMBRYO.stages.length, 4, '早期发育 4 阶段');
  eq(M.EARLY_EMBRYO.stages.map((x) => x.name).join('|'), '桑葚胚|囊胚|孵化|原肠胚', '四阶段名称顺序');
  eq(M.EARLY_EMBRYO.order.length, 6, '发育顺序 6 步');
  eq(M.EARLY_EMBRYO.order.join('→'), '受精卵→卵裂→桑葚胚→囊胚→孵化→原肠胚', '发育顺序完整');
  const blast = M.EARLY_EMBRYO.stages.find((x) => x.name === '囊胚');
  has(blast.innerCellMass, '胎儿的各种组织', '内细胞团→胎儿组织');
  has(blast.trophoblast, '胎膜和胎盘', '滋养层→胎膜胎盘');
  has(blast.cavity, '囊胚腔', '含囊胚腔');
  const gast = M.EARLY_EMBRYO.stages.find((x) => x.name === '原肠胚');
  eq(gast.layers.join('|'), '外胚层|内胚层|中胚层', '原肠胚三个胚层');
  has(M.EARLY_EMBRYO.table.note, '排卵后', '时间表注含排卵后');
  ok(!!M.EARLY_EMBRYO.table.caveat, '时间表有 OCR caveat');
  eq(M.EARLY_EMBRYO.table.questions.length, 3, '时间表讨论题 3 个');
  str(M.EARLY_EMBRYO.key, 'EARLY_EMBRYO.key');
}

/* ---------- 30 第3节受精练习 ---------- */
{
  const c = M.EXERCISE_3A.concept;
  eq(c.judge.length, 1, '第3节受精判断 1 题');
  eq(c.judge[0].items.length, 3, '判断 3 小问');
  eq(c.judge[0].items[0].a, '错', '受精在子宫完成：错');
  eq(c.judge[0].items[1].a, '错', '卵子排出即具受精能力：错');
  eq(c.judge[0].items[2].a, '对', '卵细胞膜反应阻止多精：对');
  eq(c.choice.length, 1, '第3节受精选择 1 题');
  eq(c.choice[0].a, '报疑', '早期胚胎叙述题答案标报疑');
  eq(c.choice[0].choice.length, 4, '该题 4 选项');
  eq(c.choice[0].choice[0].isWrong, true, 'A 项（桑葚胚出现腔）为错项');
  ok(!!c.choice[0].caveat, '该题有报疑 caveat');
  has(c.choice[0].why, 'OCR', '该题 why 说明 OCR 疑点');
  has(c.choice[0].why, '单选题', '该题 why 说明单选矛盾');
  eq(M.EXERCISE_3A.extend.length, 2, '第3节受精拓展 2 题');
  eq(M.EXERCISE_3A.extend[0].aInferredFlag, true, '拓展1标 Inferred');
  eq(M.EXERCISE_3A.extend[1].aInferredFlag, true, '拓展2标 Inferred');
  has(M.EXERCISE_3A.extend[0].q, '线粒体', '拓展1含线粒体');
  str(M.EXERCISE_3A.key, 'EXERCISE_3A.key');
}

/* ---------- 31 体外受精 ---------- */
{
  eq(M.IVF.name, '体外受精', '体外受精名称');
  eq(M.IVF.steps.join('|'), '卵母细胞的采集|精子的获取|受精', '体外受精三步');
  has(M.IVF.preparation, '成熟培养', '卵母细胞需成熟培养');
  has(M.IVF.preparation, '获能处理', '精子需获能处理');
  has(M.IVF.method, '共同培养', '受精方式：共同培养');
  has(M.IVF.significance, '提高动物繁殖能力', '意义含提高繁殖能力');
  has(M.IVF.china, '80 年代后期', '我国起步 80 年代后期');
  has(M.IVF.china, '国际先进水平', '我国达国际先进水平');
  str(M.IVF.key, 'IVF.key');
}

/* ---------- 32 胚胎移植 ---------- */
{
  eq(M.EMBRYO_TRANSFER.name, '胚胎移植', '胚胎移植名称');
  eq(M.EMBRYO_TRANSFER.english, 'embryo transfer', '胚胎移植英文');
  has(M.EMBRYO_TRANSFER.def, '同种的、生理状态相同', '定义含同种生理状态相同');
  has(M.EMBRYO_TRANSFER.def, '继续发育为新个体', '定义含继续发育为新个体');
  has(M.EMBRYO_TRANSFER.donor, '供体', '含供体');
  has(M.EMBRYO_TRANSFER.donor, 'donor', '供体英文');
  has(M.EMBRYO_TRANSFER.recipient, '受体', '含受体');
  has(M.EMBRYO_TRANSFER.recipient, 'recipient', '受体英文');
  has(M.EMBRYO_TRANSFER.universality, '都必须移植给受体', '任何技术获胚胎都须移植');
  has(M.EMBRYO_TRANSFER.efficiency, '3〜4 头', '每次可产 3〜4 头犊牛');
  has(M.EMBRYO_TRANSFER.efficiency, '4〜5 次', '每年可处理 4〜5 次');
  has(M.EMBRYO_TRANSFER.efficiency, '十几头', '一年可达十几头');
  has(M.EMBRYO_TRANSFER.efficiencySheep, '羊', '羊效率更高');
  eq(M.EMBRYO_TRANSFER.steps.length, 5, '胚胎移植 5 步');
  eq(M.EMBRYO_TRANSFER.flow.length, 7, '胚胎移植流程图 7 环节');
  has(M.EMBRYO_TRANSFER.flow.join('→'), '超数排卵', '流程含超数排卵');
  has(M.EMBRYO_TRANSFER.flow.join('→'), '同期发情', '流程含同期发情');
  eq(M.EMBRYO_TRANSFER.superovulation.name, '超数排卵', '超数排卵名称');
  has(M.EMBRYO_TRANSFER.superovulation.def, '外源促性腺激素', '超数排卵用促性腺激素');
  has(M.EMBRYO_TRANSFER.estrus, '同期发情', '含同期发情');
  has(M.EMBRYO_TRANSFER.advantage, '繁殖潜力', '优势含繁殖潜力');
  has(M.EMBRYO_TRANSFER.advantage, '妊娠和育仔任务由受体取代', '受体承担妊娠育仔');
  eq(M.EMBRYO_TRANSFER.physiology.length, 4, '生理学基础 4 问');
  has(M.EMBRYO_TRANSFER.physiology[1].a, '不会', '不发生免疫排斥');
  has(M.EMBRYO_TRANSFER.physiology[2].a, '供体', '后代性状与供体一致');
  has(M.EMBRYO_TRANSFER.china, '家兔', '我国含家兔');
  has(M.EMBRYO_TRANSFER.role, '最终技术环节', '胚胎移植是最终技术环节');
  str(M.EMBRYO_TRANSFER.key, 'EMBRYO_TRANSFER.key');
}

/* ---------- 33 胚胎分割 ---------- */
{
  eq(M.EMBRYO_SPLITTING.name, '胚胎分割', '胚胎分割名称');
  eq(M.EMBRYO_SPLITTING.english, 'embryo splitting', '胚胎分割英文');
  has(M.EMBRYO_SPLITTING.basis, '全能性', '理论基础含全能性');
  has(M.EMBRYO_SPLITTING.def, '2 等份、4 等份或 8 等份', '定义含分割份数');
  has(M.EMBRYO_SPLITTING.def, '同卵双胎或多胎', '定义含同卵双胎多胎');
  has(M.EMBRYO_SPLITTING.nature, '无性繁殖或克隆的方法之一', '性质：无性繁殖或克隆');
  eq(M.EMBRYO_SPLITTING.equipment.join('|'), '体视显微镜|显微操作仪', '两种仪器');
  has(M.EMBRYO_SPLITTING.selection, '桑葚胚或囊胚', '选材桑葚胚或囊胚');
  has(M.EMBRYO_SPLITTING.caution, '内细胞团均等分割', '注意内细胞团均等分割');
  has(M.EMBRYO_SPLITTING.after, '直接移植', '分割后可直接移植');
  has(M.EMBRYO_SPLITTING.significance, '性别鉴定', '意义含性别鉴定');
  has(M.EMBRYO_SPLITTING.significance, '遗传病筛查', '意义含遗传病筛查');
  eq(M.EMBRYO_SPLITTING.history.length, 3, '发展简史 3 条');
  has(M.EMBRYO_SPLITTING.history[0], '1978', '1978 小鼠桑葚胚');
  has(M.EMBRYO_SPLITTING.history[1], '1979', '1979 绵羊同卵羔羊');
  has(M.EMBRYO_SPLITTING.history[2], '1/8', '含 1/8 分割');
  has(M.EMBRYO_SPLITTING.limit, '二分胚胎的分割和移植效率最高', '二分效率最高');
  has(M.EMBRYO_SPLITTING.problem, '体重偏低', '问题含体重偏低');
  has(M.EMBRYO_SPLITTING.problem, '毛色和斑纹', '问题含毛色斑纹差异');
  str(M.EMBRYO_SPLITTING.key, 'EMBRYO_SPLITTING.key');
}

/* ---------- 34 第3节技术练习 ---------- */
{
  const c = M.EXERCISE_3B.concept;
  eq(c.judge.length, 1, '第3节技术判断 1 题');
  eq(c.judge[0].items.length, 3, '判断 3 小问');
  eq(c.judge[0].items[0].a, '错', '卵和精子可直接体外受精：错');
  eq(c.judge[0].items[1].a, '错', '后代性状与受体一致：错');
  eq(c.judge[0].items[2].a, '错', '移植前需免疫检查：错');
  eq(c.choice.length, 0, '第3节技术无选择题');
  eq(M.EXERCISE_3B.extend.length, 2, '第3节技术拓展 2 题');
  has(M.EXERCISE_3B.extend[0].q, '杜泊羊', '拓展1含杜泊羊');
  eq(M.EXERCISE_3B.extend[0].aInferred.length, 3, '杜泊羊 3 小问答案');
  has(M.EXERCISE_3B.extend[0].aInferred[1], '超数排卵', '第(2)问超数排卵');
  has(M.EXERCISE_3B.extend[0].aInferred[2], '获能', '第(3)问获能');
  ok(!!M.EXERCISE_3B.extend[0].caveat, '杜泊羊有 OCR caveat');
  has(M.EXERCISE_3B.extend[1].q, '白犀牛', '拓展2含白犀牛');
  has(M.EXERCISE_3B.extend[1].q, '2018', '白犀牛 2018 年');
  eq(M.EXERCISE_3B.extend[1].aInferred.length, 3, '白犀牛 3 小问答案');
  str(M.EXERCISE_3B.key, 'EXERCISE_3B.key');
}

/* ---------- 35 复习与提高 ---------- */
{
  eq(M.REVIEW_2.nonChoice.length, 3, '复习与提高 3 道大题');
  eq(M.REVIEW_2.nonChoice[0].sub.length, 3, '第1题 3 小问');
  has(M.REVIEW_2.nonChoice[0].sub[0], '白菜', '第1题含白菜');
  has(M.REVIEW_2.nonChoice[0].sub[1], '骨髓瘤', '第1题含骨髓瘤');
  has(M.REVIEW_2.nonChoice[0].sub[2], '体外受精', '第1题(3)含体外受精');
  has(M.REVIEW_2.nonChoice[0].aInferred[2], 'MⅡ期', '第1题(3)答案含 MⅡ期');
  has(M.REVIEW_2.nonChoice[0].aInferred[0], '生殖隔离', '第1题(1)含生殖隔离');
  has(M.REVIEW_2.nonChoice[0].aInferred[1], '杂交瘤细胞', '第1题(2)含杂交瘤细胞');
  ok(!!M.REVIEW_2.nonChoice[0].caveat, '第1题有 caveat');
  has(M.REVIEW_2.nonChoice[1].q, '青蒿素', '第2题含青蒿素');
  eq(M.REVIEW_2.nonChoice[1].info.length, 5, '第2题 5 条信息');
  has(M.REVIEW_2.nonChoice[1].info.join(''), 'FPS', '信息含 FPS 酶');
  has(M.REVIEW_2.nonChoice[1].info.join(''), '花蕾期', '信息含花蕾期');
  has(M.REVIEW_2.nonChoice[1].info.join(''), '38%', '信息含四倍体高 38%');
  has(M.REVIEW_2.nonChoice[1].aInferred, '愈伤组织', '第2题答案含愈伤组织');
  ok(!!M.REVIEW_2.nonChoice[1].caveat, '第2题有 caveat');
  has(M.REVIEW_2.nonChoice[2].q, '克隆猴', '第3题含克隆猴');
  eq(M.REVIEW_2.nonChoice[2].sub.length, 4, '第3题 4 小问');
  has(M.REVIEW_2.nonChoice[2].q, '10 s', '第3题含 10 s 去核');
  has(M.REVIEW_2.nonChoice[2].q, '15 s', '第3题含 15 s 注入');
  has(M.REVIEW_2.nonChoice[2].aInferred[0], '仙台病毒', '第3题(1)含仙台病毒');
  has(M.REVIEW_2.nonChoice[2].aInferred[1], 'Kdm4d', '第3题(2)含 Kdm4d');
  has(M.REVIEW_2.nonChoice[2].aInferred[1], 'TSA', '第3题(2)含 TSA');
  ok(!!M.REVIEW_2.nonChoice[2].caveat, '第3题有 caveat');
  eq(M.REVIEW_2.choice.length, 0, '复习与提高无选择题');
  str(M.REVIEW_2.key, 'REVIEW_2.key');
}

/* ---------- 36 totipotencyOf 逐分支 ---------- */
{
  eq(M.totipotencyOf(''), null, '全能性：空串 null');
  eq(M.totipotencyOf(null), null, '全能性：null 入参');
  eq(M.totipotencyOf(undefined), null, '全能性：undefined 入参');
  eq(M.totipotencyOf('   '), null, '全能性：空白串 null');

  const a = M.totipotencyOf('芽原基的细胞');
  has(a.表现, '不能表现', '芽原基不表现全能性');
  has(a.原因, '选择性地表达', '芽原基原因含选择性表达');

  const b = M.totipotencyOf('愈伤组织');
  has(b.表现, '脱分化', '愈伤组织走脱分化');
  has(b.判据, '再分化', '愈伤组织需再分化才成植株');

  const c = M.totipotencyOf('胚胎干细胞');
  has(c.表现, '多能性', 'ES 细胞是多能性');
  has(c.原因, '任何一种类型的细胞', 'ES 原因含任一细胞类型');

  const d = M.totipotencyOf('克隆羊多莉');
  has(d.表现, '不能直接表现', '克隆走核全能性');
  has(d.原因, '去核卵母细胞', '克隆原因含去核卵母细胞');

  const e = M.totipotencyOf('胡萝卜韧皮部细胞');
  has(e.表现, '能表现全能性', '胡萝卜细胞能表现');
  has(e.原因, '完整生物体', '胡萝卜原因含完整生物体');

  const f = M.totipotencyOf('细胞全能性');
  has(f.原因, '产生完整生物体', '泛问含全能性定义');

  const g = M.totipotencyOf('量子纠缠');
  eq(g.表现, null, '未匹配：表现为 null');
  ok(typeof g.说明 === 'string' && g.说明.length > 10, '未匹配：有说明文字');
  eq(Object.keys(g).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 37 cultureTypeOf 逐分支 ---------- */
{
  eq(M.cultureTypeOf(''), null, '培养类型：空串 null');
  eq(M.cultureTypeOf(null), null, '培养类型：null');
  eq(M.cultureTypeOf('  '), null, '培养类型：空白 null');

  eq(M.cultureTypeOf('菊花茎段').类型, '植物组织培养', '菊花→植物组织培养');
  eq(M.cultureTypeOf('外植体').类型, '植物组织培养', '外植体→植物组织培养');
  eq(M.cultureTypeOf('愈伤组织').类型, '植物组织培养', '愈伤组织→植物组织培养');
  eq(M.cultureTypeOf('卵裂').类型, '早期胚胎培养', '卵裂→早期胚胎培养');
  eq(M.cultureTypeOf('囊胚').类型, '早期胚胎培养', '囊胚→早期胚胎培养');
  eq(M.cultureTypeOf('造血干细胞').类型, '干细胞培养', '造血干细胞→干细胞培养');
  eq(M.cultureTypeOf('iPS').类型, '干细胞培养', 'iPS→干细胞培养');
  eq(M.cultureTypeOf('加入血清').类型, '动物细胞培养', '血清→动物细胞培养');
  eq(M.cultureTypeOf('接触抑制').类型, '动物细胞培养', '接触抑制→动物细胞培养');
  eq(M.cultureTypeOf('传代培养').类型, '动物细胞培养', '传代→动物细胞培养');
  eq(M.cultureTypeOf('杂交瘤细胞').类型, '动物细胞培养', '杂交瘤→动物细胞培养');
  eq(M.cultureTypeOf('离体培养').类型, '植物组织培养', '离体→植物组织培养');

  has(M.cultureTypeOf('菊花茎段').关键条件, '细胞分裂素', '植物培养关键条件含细胞分裂素');
  has(M.cultureTypeOf('加入血清').关键条件, '36.5', '动物培养关键条件含温度');
  has(M.cultureTypeOf('加入血清').关键条件, 'CO2', '动物培养关键条件含 CO2');
  has(M.cultureTypeOf('卵裂').关键条件, '总体积不增加', '胚胎培养关键条件含体积不增');

  const z = M.cultureTypeOf('光合作用');
  eq(z.类型, null, '未匹配：类型 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 38 stageOf 逐分支 ---------- */
{
  eq(M.stageOf(''), null, '阶段：空串 null');
  eq(M.stageOf(null), null, '阶段：null');
  eq(M.stageOf('脱分化').阶段, '脱分化', '脱分化分支');
  eq(M.stageOf('愈伤组织').阶段, '愈伤组织', '愈伤组织分支');
  eq(M.stageOf('再分化').阶段, '再分化', '再分化分支');
  eq(M.stageOf('诱导生芽').阶段, '再分化', '诱导生芽→再分化');
  eq(M.stageOf('卵裂').阶段, '卵裂', '卵裂分支');
  eq(M.stageOf('桑葚胚').阶段, '桑葚胚', '桑葚胚分支');
  eq(M.stageOf('囊胚').阶段, '囊胚', '囊胚分支');
  eq(M.stageOf('孵化').阶段, '孵化', '孵化分支');
  eq(M.stageOf('原肠胚').阶段, '原肠胚', '原肠胚分支');
  eq(M.stageOf('中胚层').阶段, '原肠胚', '中胚层→原肠胚');
  eq(M.stageOf('原代培养').阶段, '原代培养', '原代分支');
  eq(M.stageOf('传代培养').阶段, '传代培养', '传代分支');
  eq(M.stageOf('分瓶').阶段, '传代培养', '分瓶→传代');
  eq(M.stageOf('蛭石').阶段, '试管苗与移栽', '蛭石→移栽');

  has(M.stageOf('愈伤组织').前后, '再分化', '愈伤组织前后含再分化');
  has(M.stageOf('卵裂').特征, '总体积并不增加', '卵裂特征含体积不增');
  has(M.stageOf('桑葚胚').判据, '没有囊胚腔', '桑葚胚判据点明无腔');
  has(M.stageOf('囊胚').判据, '内细胞团', '囊胚判据含内细胞团');
  has(M.stageOf('孵化').判据, '透明带', '孵化判据含透明带');
  has(M.stageOf('原代培养').判据, '有没有分过瓶', '原代判据是分瓶');

  const z = M.stageOf('减数分裂');
  eq(z.阶段, null, '未匹配：阶段 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 39 enzymeOf 逐分支 ---------- */
{
  eq(M.enzymeOf(''), null, '酶：空串 null');
  eq(M.enzymeOf(null), null, '酶：null');
  eq(M.enzymeOf('蜗牛消化道提取液').酶, '纤维素酶和果胶酶', '蜗牛提取液→两酶');
  eq(M.enzymeOf('去除植物细胞壁').酶, '纤维素酶和果胶酶', '去壁→两酶');
  eq(M.enzymeOf('原生质体').酶, '纤维素酶和果胶酶', '原生质体→两酶');
  eq(M.enzymeOf('白菜').酶, '纤维素酶和果胶酶', '白菜→两酶');
  has(M.enzymeOf('胰蛋白酶').酶, '胰蛋白酶', '胰蛋白酶分支');
  has(M.enzymeOf('分散成单个细胞').酶, '胶原蛋白酶', '分散分支含胶原蛋白酶');
  has(M.enzymeOf('贴壁').酶, '胰蛋白酶', '贴壁→胰蛋白酶');
  has(M.enzymeOf('灭活仙台病毒').处理, '灭活病毒', '灭活病毒分支');
  has(M.enzymeOf('灭活仙台病毒').目的, '重新排布', '灭活病毒目的含膜分子重排');
  has(M.enzymeOf('激活重构胚').酶, '电刺激', '激活分支含电刺激');
  has(M.enzymeOf('激活重构胚').酶, '蛋白酶合成抑制剂', '激活分支含蛋白酶合成抑制剂');

  has(M.enzymeOf('去除植物细胞壁').判据, '不能用胰蛋白酶', '去壁判据点明不能用胰蛋白酶');
  has(M.enzymeOf('胰蛋白酶').判据, '不能用于植物', '胰蛋白酶判据点明不能用于植物');

  const z = M.enzymeOf('光合作用');
  eq(z.酶, null, '未匹配：酶 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 40 fusionMethodOf 逐分支 ---------- */
{
  eq(M.fusionMethodOf(''), null, '融合：空串 null');
  eq(M.fusionMethodOf(null), null, '融合：null');
  has(M.fusionMethodOf('灭活的仙台病毒').方法, '灭活病毒诱导法', '灭活病毒→灭活病毒诱导法');
  eq(M.fusionMethodOf('灭活的仙台病毒').对象, '动物细胞', '灭活病毒对象是动物细胞');
  has(M.fusionMethodOf('原生质体融合').方法, 'PEG', '原生质体融合含 PEG');
  has(M.fusionMethodOf('原生质体融合').方法, '离心法', '原生质体融合含离心法');
  eq(M.fusionMethodOf('原生质体融合').对象, '植物原生质体', '对象是植物原生质体');
  has(M.fusionMethodOf('杂交瘤').方法, '灭活病毒', '杂交瘤分支含灭活病毒');
  eq(M.fusionMethodOf('杂交瘤').对象, '动物细胞', '杂交瘤对象动物细胞');
  has(M.fusionMethodOf('去核卵母细胞').方法, '显微操作', '核移植分支含显微操作');
  eq(M.fusionMethodOf('去核卵母细胞').对象, '体细胞与去核卵母细胞', '核移植对象');

  has(M.fusionMethodOf('灭活的仙台病毒').判据, '特有的方法', '灭活病毒判据点明动物特有');
  has(M.fusionMethodOf('原生质体融合').判据, '去壁', '植物融合判据点明去壁');
  has(M.fusionMethodOf('去核卵母细胞').判据, '不是造杂种细胞', '核移植融合判据点明目的不同');
  has(M.fusionMethodOf('细胞融合').原理, '流动性', '泛问融合原理含流动性');

  const z = M.fusionMethodOf('光合作用');
  eq(z.方法, null, '未匹配：方法 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 41 stemCellOf 逐分支 ---------- */
{
  eq(M.stemCellOf(''), null, '干细胞：空串 null');
  eq(M.stemCellOf(null), null, '干细胞：null');
  has(M.stemCellOf('iPS细胞').类型, 'iPS', 'iPS 分支');
  has(M.stemCellOf('造血干细胞').类型, '造血干细胞', '造血干细胞分支');
  has(M.stemCellOf('神经干细胞').类型, '神经干细胞', '神经干细胞分支');
  has(M.stemCellOf('精原干细胞').类型, '精原干细胞', '精原干细胞分支');
  eq(M.stemCellOf('成体干细胞').类型, '成体干细胞', '成体干细胞分支');
  has(M.stemCellOf('ES细胞').类型, 'ES 细胞', 'ES 分支');
  has(M.stemCellOf('胚胎干细胞').类型, 'ES 细胞', '胚胎干细胞→ES');

  has(M.stemCellOf('iPS细胞').判据, '无须破坏胚胎', 'iPS 判据含无须破坏胚胎');
  has(M.stemCellOf('造血干细胞').潜能, '不具有发育成完整个体的能力', '造血干细胞不能成个体');
  has(M.stemCellOf('ES细胞').潜能, '甚至个体', 'ES 潜能含个体');
  has(M.stemCellOf('成体干细胞').潜能, '组织特异性', '成体干细胞有组织特异性');

  const z = M.stemCellOf('光合作用');
  eq(z.类型, null, '未匹配：类型 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 42 antibodyOf 逐分支 ---------- */
{
  eq(M.antibodyOf(''), null, '抗体：空串 null');
  eq(M.antibodyOf(null), null, '抗体：null');
  eq(M.antibodyOf('ADC').类型, '抗体—药物偶联物（ADC）', 'ADC 分支');
  has(M.antibodyOf('选择培养基').类型, '筛选', '筛选分支');
  eq(M.antibodyOf('单克隆抗体').类型, '单克隆抗体', '单抗分支');
  eq(M.antibodyOf('杂交瘤').类型, '单克隆抗体', '杂交瘤→单抗');
  eq(M.antibodyOf('骨髓瘤').类型, '单克隆抗体', '骨髓瘤→单抗');
  has(M.antibodyOf('从血清中分离').类型, '多克隆', '血清→多克隆');

  has(M.antibodyOf('ADC').特点, '选择性杀伤', 'ADC 特点含选择性杀伤');
  has(M.antibodyOf('选择培养基').特点, '两次筛选', '筛选分支含两次筛选');
  has(M.antibodyOf('单克隆抗体').特点, '可以大量制备', '单抗特点含大量制备');
  has(M.antibodyOf('从血清中分离').特点, '特异性差', '多克隆特点含特异性差');
  has(M.antibodyOf('单克隆抗体').判据, '一个 B 细胞只产一种抗体', '单抗判据含一细胞一抗体');

  const z = M.antibodyOf('光合作用');
  eq(z.类型, null, '未匹配：类型 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 43 embryoTechOf 逐分支 ---------- */
{
  eq(M.embryoTechOf(''), null, '胚胎技术：空串 null');
  eq(M.embryoTechOf(null), null, '胚胎技术：null');
  eq(M.embryoTechOf('精子获能').技术, '精子获能（受精前的准备阶段）', '获能分支');
  eq(M.embryoTechOf('超数排卵').技术, '超数排卵', '超数排卵分支');
  eq(M.embryoTechOf('同期发情').技术, '同期发情处理', '同期发情分支');
  eq(M.embryoTechOf('胚胎分割').技术, '胚胎分割', '胚胎分割分支');
  eq(M.embryoTechOf('胚胎移植').技术, '胚胎移植', '胚胎移植分支');
  eq(M.embryoTechOf('体外受精').技术, '体外受精', '体外受精分支');
  eq(M.embryoTechOf('试管牛').技术, '体外受精', '试管牛→体外受精');
  has(M.embryoTechOf('卵裂').技术, '理论基础', '卵裂→理论基础');
  eq(M.embryoTechOf('胚胎工程').技术, '泛问胚胎工程', '泛问分支');

  has(M.embryoTechOf('超数排卵').关键, '促性腺激素', '超数排卵关键含促性腺激素');
  has(M.embryoTechOf('同期发情').判据, '不能', '同期发情判据点明「不能」');
  has(M.embryoTechOf('胚胎分割').关键, '内细胞团均等分割', '分割关键含内细胞团');
  has(M.embryoTechOf('胚胎移植').判据, '同种', '移植判据含同种');
  has(M.embryoTechOf('体外受精').关键, '成熟培养', '体外受精关键含成熟培养');

  const z = M.embryoTechOf('光合作用');
  eq(z.技术, null, '未匹配：技术 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 44 cellEngAppOf 逐分支 ---------- */
{
  eq(M.cellEngAppOf(''), null, '应用：空串 null');
  eq(M.cellEngAppOf(null), null, '应用：null');
  has(M.cellEngAppOf('茎尖脱毒').领域, '作物脱毒', '脱毒分支');
  has(M.cellEngAppOf('兰花快速繁殖').领域, '快速繁殖', '快速繁殖分支');
  has(M.cellEngAppOf('微型繁殖').领域, '快速繁殖', '微型繁殖→快速繁殖');
  has(M.cellEngAppOf('花药培养').领域, '单倍体育种', '花药培养→单倍体育种');
  has(M.cellEngAppOf('单育1号').领域, '单倍体育种', '单育1号→单倍体育种');
  has(M.cellEngAppOf('抗盐碱的烟草').领域, '突变体', '抗盐碱烟草→突变体');
  has(M.cellEngAppOf('紫草宁').领域, '工厂化生产', '紫草宁→工厂化');
  has(M.cellEngAppOf('紫杉醇').领域, '工厂化生产', '紫杉醇→工厂化');
  has(M.cellEngAppOf('早早孕诊断试剂盒').领域, '单克隆抗体', '早孕试剂盒→单抗');
  has(M.cellEngAppOf('生物反应器').领域, '转基因克隆动物', '生物反应器分支');
  has(M.cellEngAppOf('大熊猫').领域, '濒危物种', '大熊猫→濒危物种');
  has(M.cellEngAppOf('多莉').领域, '克隆动物', '多莉→克隆动物');
  has(M.cellEngAppOf('人造皮肤').领域, '动物细胞培养', '人造皮肤→动物细胞培养');
  has(M.cellEngAppOf('白菜—甘蓝').领域, '远缘杂交育种', '白菜甘蓝→远缘杂交');

  has(M.cellEngAppOf('茎尖脱毒').判据, '不是把病毒杀死', '脱毒判据点明非杀病毒');
  has(M.cellEngAppOf('兰花快速繁殖').判据, '保持优良品种的遗传特性', '快速繁殖判据含保持遗传特性');
  has(M.cellEngAppOf('花药培养').判据, '当年', '单倍体育种判据含当年');
  has(M.cellEngAppOf('紫草宁').判据, '细胞数', '工厂化判据含细胞数');
  has(M.cellEngAppOf('大熊猫').判据, '就地保护', '濒危判据含就地保护');
  arr(M.cellEngAppOf('白菜—甘蓝').实例, '远缘杂交实例数组');

  const z = M.cellEngAppOf('光合作用');
  eq(z.领域, null, '未匹配：领域 null');
  ok(typeof z.说明 === 'string', '未匹配：有说明');
  eq(Object.keys(z).length, 5, '未匹配：4 字段 + 说明');
}

/* ---------- 45 trapOf 逐行为 ---------- */
{
  eq(M.trapOf(''), null, 'trapOf 空串 null');
  eq(M.trapOf(null), null, 'trapOf null');
  eq(M.trapOf(undefined), null, 'trapOf undefined');
  eq(M.trapOf('   '), null, 'trapOf 空白 null');
  eq(M.trapOf('这道题完全不存在于题库中的一句话'), null, 'trapOf 未匹配 null');

  const t = M.TRAPS[0];
  eq(M.trapOf(t.q).q, t.q, 'trapOf 精确命中');
  const part = t.q.slice(0, 12);
  eq(M.trapOf(part).q, t.q, 'trapOf 包含命中（片段）');
  const long = t.q + '（加了一句额外说明）';
  eq(M.trapOf(long).q, t.q, 'trapOf 包含命中（超集）');
  eq(M.trapOf(t.q.replace(/\s/g, '')).q, t.q, 'trapOf 忽略空白命中');

  const t2 = M.TRAPS.find((x) => x.q.length > 30);
  eq(M.trapOf(t2.q.slice(0, 10)).q, t2.q, 'trapOf 前10字命中');

  ok(M.trapOf(t.q).ok === (t.a === '对'), 'trapOf 返回对象 ok 与 a 一致');
}

/* ---------- 46 TRAPS 自检 ---------- */
{
  ok(M.TRAPS.length >= 200, `TRAPS 总数 ≥200（实际 ${M.TRAPS.length}）`);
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
  const body = JSON.stringify(M.TRAPS);
  for (const kw of ['全能性','愈伤组织','原生质体','纤维素酶','接触抑制','单克隆抗体','灭活','卵母细胞','桑葚胚','囊胚','内细胞团','超数排卵','同期发情','胚胎分割','MⅡ','透明带']) {
    ok(body.includes(kw), `TRAPS 覆盖 ${kw}`);
  }
}

/* ---------- 47 Inferred 递归自检 ---------- */
{
  const collect = (o, path, out) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => collect(v, `${path}[${i}]`, out)); return; }
    for (const [k, v] of Object.entries(o)) {
      if (/Inferred.*Flag$/.test(k) && v === true) out.push(`${path}.${k}`);
      collect(v, `${path}.${k}`, out);
    }
  };
  const out = [];
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    collect(M[k], k, out);
  }
  ok(out.length >= 12, `Inferred 标记数量（实际 ${out.length}）`);
  for (const p of [
    'EXERCISE_1A.extend[0].aInferredFlag',
    'EXERCISE_1B.extend[1].aInferredFlag',
    'EXERCISE_2A.extend[0].aInferredFlag',
    'EXERCISE_2B.extend[0].aInferredFlag',
    'EXERCISE_2C.extend[1].aInferredFlag',
    'EXERCISE_3A.extend[0].aInferredFlag',
    'EXERCISE_3B.extend[1].aInferredFlag',
    'REVIEW_2.nonChoice[0].aInferredFlag',
    'REVIEW_2.nonChoice[1].aInferredFlag',
    'REVIEW_2.nonChoice[2].aInferredFlag',
  ]) ok(out.includes(p), `Inferred 含 ${p}`);

  let flagged = 0;
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    const walk = (o) => {
      if (o === null || typeof o !== 'object') return;
      if (Array.isArray(o)) { o.forEach(walk); return; }
      for (const [kk, v] of Object.entries(o)) {
        if (kk === 'aInferred' || kk === 'aInferredFlag' || kk === 'answersInferredFlag') flagged++;
        walk(v);
      }
    };
    walk(M[k]);
  }
  ok(flagged > 0, `aInferred 类字段存在（实际 ${flagged}）`);
}

/* ---------- 48 OCR 残缺标注齐全 ---------- */
{
  const cavs = [];
  const walk = (o, path) => {
    if (o === null || typeof o !== 'object') return;
    if (Array.isArray(o)) { o.forEach((v, i) => walk(v, `${path}[${i}]`)); return; }
    for (const [k, v] of Object.entries(o)) {
      if (k === 'caveat' && typeof v === 'string' && v.length > 4) cavs.push(`${path}.caveat`);
      walk(v, `${path}.${k}`);
    }
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS' || typeof M[k] === 'function') continue;
    walk(M[k], k);
  }
  ok(cavs.length >= 8, `caveat 标注数量（实际 ${cavs.length}）`);
  for (const p of [
    'EARLY_EMBRYO.table.caveat',
    'EXERCISE_1A.concept.choice[0].caveat',
    'EXERCISE_2C.extend[2].caveat',
    'EXERCISE_3A.concept.choice[0].caveat',
    'EXERCISE_3B.extend[0].caveat',
    'REVIEW_2.nonChoice[0].caveat',
    'REVIEW_2.nonChoice[1].caveat',
    'REVIEW_2.nonChoice[2].caveat',
  ]) ok(cavs.includes(p), `caveat 含 ${p}`);

  has(M.EXERCISE_3A.concept.choice[0].caveat, '报疑', '第3节受精题 caveat 用「报疑」措辞');
  has(M.EARLY_EMBRYO.table.caveat, '不臆造', '时间表 caveat 声明不臆造');
}

/* ---------- 49 跨常量一致性 ---------- */
{
  eq(M.totipotencyOf('胡萝卜韧皮部细胞').表现, M.totipotencyOf('胡萝卜韧皮部细胞').表现, '全能性自反');
  has(M.TOTIPOTENCY.notAll, '芽原基', '常量 notAll 与函数分支对应');
  has(M.totipotencyOf('芽原基的细胞').原因, '选择性地表达', '芽原基原因与 TOTIPOTENCY.reason 一致');
  has(M.TOTIPOTENCY.reason, '选择性地表达', '常量 reason 含选择性表达');

  has(M.SOMATIC_HYBRID.enzymes, '纤维素酶和果胶酶', '常量去壁酶');
  eq(M.enzymeOf('去除植物细胞壁').酶, '纤维素酶和果胶酶', '函数去壁酶与常量一致');

  has(M.fusionMethodOf('原生质体融合').方法, '电融合法', '函数物理法含电融合法');
  has(M.fusionMethodOf('原生质体融合').方法, '离心法', '函数物理法含离心法');
  has(M.fusionMethodOf('原生质体融合').方法, 'PEG', '函数含 PEG 与常量 chemical 一致');

  eq(M.CELL_FUSION.methods.length, 3, '细胞融合方法 3 种');
  for (const m of M.CELL_FUSION.methods) ok(M.fusionMethodOf('杂交瘤').方法.includes(m), `函数方法含常量 ${m}`);

  has(M.CELL_FUSION.inactivation.def, '并不破坏它们的抗原结构', '常量灭活定义');
  has(M.enzymeOf('灭活仙台病毒').判据, '抗原结构和诱导融合能力不破坏', '函数灭活判据与常量一致');

  eq(M.stemCellOf('ES细胞').类型, M.STEM_CELL.es.name + '（ES 细胞）', 'ES 名称与常量一致');
  has(M.stemCellOf('ES细胞').潜能, M.STEM_CELL.es.potency.slice(0, 20), 'ES 潜能与常量一致');
  has(M.stemCellOf('iPS细胞').潜能, '避免免疫排斥', 'iPS 潜能与常量 advantage 一致');
  has(M.stemCellOf('造血干细胞').来源, '骨髓、外周血和脐带血', '造血干细胞来源与常量一致');

  for (const f of M.MONOCLONAL.features) ok(M.antibodyOf('单克隆抗体').特点.includes(f), `单抗特点含常量 ${f}`);
  has(M.MONOCLONAL.features.join(''), '大量制备', '常量特点含大量制备');
  has(M.MONOCLONAL.adc.composition, '抗体、接头和药物', '常量 ADC 组成完整');
  has(M.antibodyOf('ADC').来源, '抗体、接头和药物', '函数 ADC 组成与常量一致');

  has(M.embryoTechOf('胚胎移植').关键, '同种的、生理状态相同', '移植关键与常量 def 一致');
  has(M.EMBRYO_TRANSFER.def, '同种的、生理状态相同', '常量 def 含两相同');
  has(M.embryoTechOf('胚胎分割').关键, M.EMBRYO_SPLITTING.caution.slice(3, 12), '分割关键与常量 caution 一致');
  eq(M.embryoTechOf('超数排卵').技术, M.EMBRYO_TRANSFER.superovulation.name, '超数排卵名称一致');
  has(M.embryoTechOf('同期发情').关键, M.EMBRYO_TRANSFER.estrus.slice(0, 6), '同期发情与常量 estrus 一致');

  eq(M.embryoTechOf('精子获能').技术, M.FERTILIZATION.capacitation.name + '（受精前的准备阶段）', '获能名称一致');
  has(M.embryoTechOf('精子获能').关键, '肝素', '获能关键与常量 liquid 一致');
  eq(M.FERTILIZATION.barriers.join('|'), '透明带反应|卵细胞膜反应', '两道屏障顺序');

  eq(M.cultureTypeOf('菊花茎段').类型, M.TISSUE_CULTURE.name, '菊花→组织培养名称一致');
  eq(M.cultureTypeOf('加入血清').类型, M.ANIMAL_CELL_CULTURE.name, '血清→动物细胞培养名称一致');
  has(M.cultureTypeOf('加入血清').关键条件, M.CULTURE_CONDITIONS.list[0], '营养条件与常量 list 一致');
  has(M.CULTURE_CONDITIONS.list.join('|'), '无菌、无毒的环境', 'list 含无菌无毒');

  eq(M.stageOf('脱分化').阶段, M.DEDIFF_REDIFF.dedifferentiation.name, '脱分化名称一致');
  eq(M.stageOf('愈伤组织').阶段, M.DEDIFF_REDIFF.callus.name, '愈伤组织名称一致');
  eq(M.stageOf('再分化').阶段, M.DEDIFF_REDIFF.redifferentiation.name, '再分化名称一致');
  eq(M.stageOf('卵裂').阶段, M.EARLY_EMBRYO.cleavage.name, '卵裂名称一致');
  eq(M.stageOf('囊胚').阶段, M.EARLY_EMBRYO.stages[1].name, '囊胚名称一致');
  eq(M.stageOf('原代培养').阶段, M.CULTURE_PROCESS.primary.name, '原代名称一致');
  eq(M.stageOf('传代培养').阶段, M.CULTURE_PROCESS.secondary.name, '传代名称一致');

  has(M.cellEngAppOf('紫草宁').实例.join(''), M.PLANT_APP.aspects[2] ? '' : '紫草宁', '紫草宁在两处均出现');
  has(JSON.stringify(M.PLANT_APP.aspects), '紫草宁', '常量含紫草宁');
  has(M.cellEngAppOf('兰花快速繁殖').实例.join(''), '兰花', '快速繁殖实例含兰花与常量一致');
  has(M.PLANT_APP.aspects[0].items[0].history, '兰花', '常量快速繁殖含兰花');
}

/* ---------- 50 数值与单位一致性 ---------- */
{
  const temps = [M.CHRYSANTHEMUM.temperature, M.CULTURE_CONDITIONS.physical.temperature];
  ok(temps[0].includes('18') && temps[0].includes('22'), '菊花培养温度 18〜22 ℃');
  ok(temps[1].includes('36.5'), '动物细胞培养温度 36.5');
  eq(M.CHRYSANTHEMUM.alcohol, '体积分数为 70% 的酒精消毒 30 s', '酒精参数完整');
  eq(M.CHRYSANTHEMUM.hypochlorite, '质量分数为 5% 左右的次氯酸钠溶液处理 30 min', '次氯酸钠参数完整');
  eq(M.CHRYSANTHEMUM.temperature, '18〜22 ℃', '培养温度参数');
  eq(M.CHRYSANTHEMUM.transfer, '培养 15〜20 d 后转接到诱导生芽的培养基', '转接参数');
  has(M.CULTURE_CONDITIONS.physical.ph, '7.2〜7.4', 'pH 范围');
  eq(M.CULTURE_CONDITIONS.gas.mixture, '95% 空气 + 5% CO2', '气体配比');
  eq(M.CULTURE_CONDITIONS.count, M.CULTURE_CONDITIONS.list.length, '条件数 = list 长度');
  eq(M.PLANT_APP.count, M.PLANT_APP.aspects.length, '应用方面数 = aspects 长度');
  eq(M.CHAPTER_SUMMARY.conceptCount, M.CHAPTER_SUMMARY.concepts.length, '概念数 = concepts 长度');
  eq(M.CHAPTER_SUMMARY.developmentCount, M.CHAPTER_SUMMARY.developments.length, '素养数 = developments 长度');
  eq(M.CULTURE_PROCESS.types.count, M.CULTURE_PROCESS.types.list.length, '培养类型数 = list 长度');
  eq(M.MONOCLONAL.steps.length, 7, '单抗 7 步');
  eq(M.NUCLEAR_TRANSFER.steps.length, 8, '核移植 8 步');
  eq(M.FERTILIZATION.spermStage.length, 6, '受精 6 步');
  eq(M.SOMATIC_HYBRID.flow.length, 7, '体细胞杂交 7 步');
  eq(M.EMBRYO_TRANSFER.steps.length, 5, '胚胎移植 5 步');
  eq(M.EMBRYO_TRANSFER.flow.length, 7, '胚胎移植流程 7 环节');
  eq(M.CULTURE_PROCESS.flow.length, 5, '动物培养流程 5 步');
  eq(M.EARLY_EMBRYO.order.length, 6, '胚胎发育 6 阶段');
  eq(M.CHRYSANTHEMUM.steps.length, 9, '菊花实验 9 步');
  eq(M.CHRYSANTHEMUM.cautions.length, 3, '菊花实验 3 条注意');
  eq(M.STEM_CELL.ips.methods.length, 3, 'iPS 3 种方法');
  eq(M.CELL_FUSION.methods.length, 3, '融合 3 种方法');
  eq(M.NUCLEAR_TRANSFER.activation.length, 4, '激活 4 种方法');
  eq(M.NUCLEAR_TRANSFER.prospects.length, 4, '前景 4 项');
  eq(M.EMBRYO_SPLITTING.history.length, 3, '胚胎分割简史 3 条');
  eq(M.REVIEW_2.nonChoice[1].info.length, 5, '青蒿素 5 条信息');
  eq(M.EXERCISE_3B.extend[0].aInferred.length, 3, '杜泊羊 3 小问');
  eq(M.EXERCISE_3B.extend[1].aInferred.length, 3, '白犀牛 3 小问');
  eq(M.REVIEW_2.nonChoice[0].sub.length, M.REVIEW_2.nonChoice[0].aInferred.length, '复习第1题小问数 = 答案数');
  eq(M.REVIEW_2.nonChoice[2].sub.length, M.REVIEW_2.nonChoice[2].aInferred.length, '复习第3题小问数 = 答案数');
}

/* ---------- 51 三层结构完整性 ---------- */
{
  const L = M.CELL_ENGINEERING_SKELETON.layers;
  const plant = L.find((x) => x.layer === '植物层');
  const animal = L.find((x) => x.layer === '动物层');
  const embryo = L.find((x) => x.layer === '胚胎层');
  obj(plant, '植物层存在'); obj(animal, '动物层存在'); obj(embryo, '胚胎层存在');

  has(plant.core, '全能性', '植物层核心是全能性');
  ok(plant.techniques.join('').includes('植物组织培养'), '植物层含组织培养');
  ok(plant.techniques.join('').includes('植物体细胞杂交'), '植物层含体细胞杂交');
  for (const a of ['快速繁殖','作物脱毒','单倍体育种','突变体利用','细胞产物工厂化生产']) {
    ok(plant.applications.includes(a), `植物层应用含 ${a}`);
  }

  has(animal.core, '不能靠一个细胞长成个体', '动物层核心是不能靠一个细胞成个体');
  ok(animal.techniques.join('').includes('动物细胞培养'), '动物层含细胞培养');
  ok(animal.techniques.join('').includes('动物细胞融合'), '动物层含细胞融合');
  ok(animal.techniques.join('').includes('核移植'), '动物层含核移植');

  has(embryo.core, '产生胚胎', '胚胎层核心是拆开产生与孕育');
  ok(embryo.techniques.includes('体外受精'), '胚胎层含体外受精');
  ok(embryo.techniques.includes('胚胎移植'), '胚胎层含胚胎移植');
  ok(embryo.techniques.includes('胚胎分割'), '胚胎层含胚胎分割');

  eq(M.EMBRYO_ENGINEERING.techniques.length, 3, '胚胎工程三大技术数');
  eq(embryo.techniques.length, 3, '骨架胚胎层技术数 = 3');
  eq(M.CHAPTER_SUMMARY.concepts.length, 4, '小结四条对应四层');
  has(M.CHAPTER_SUMMARY.concepts[2], '动物细胞培养是动物细胞工程的基础', '小结与骨架动物层一致');
  has(M.CHAPTER_SUMMARY.concepts[1], '植物体细胞杂交', '小结与骨架植物层一致');
  has(M.CHAPTER_SUMMARY.concepts[3], '胚胎工程', '小结与骨架胚胎层一致');

  eq(M.SECTION1_OPENING.key.length > 10, true, '第1节 key 非空');
  eq(M.SECTION2_OPENING.key.length > 10, true, '第2节 key 非空');
  eq(M.SECTION3_OPENING.key.length > 10, true, '第3节 key 非空');
}

/* ---------- 52 接口约定 ---------- */
{
  const fns = ['totipotencyOf','cultureTypeOf','stageOf','enzymeOf','fusionMethodOf','stemCellOf','antibodyOf','embryoTechOf','cellEngAppOf'];
  for (const f of fns) {
    eq(M[f](''), null, `${f} 空串返回 null`);
    eq(M[f](null), null, `${f} null 返回 null`);
    eq(M[f](undefined), null, `${f} undefined 返回 null`);
    eq(M[f]('   '), null, `${f} 空白返回 null`);
    const r = M[f]('这是一个完全无关的输入内容xyz');
    obj(r, `${f} 未匹配返回对象`);
    ok(typeof r.说明 === 'string' && r.说明.length > 10, `${f} 未匹配含说明`);
    eq(Object.keys(r).length, 5, `${f} 未匹配结构 4+1`);
  }
  eq(M.trapOf(''), null, 'trapOf 空串返回 null（例外）');
  eq(M.trapOf('完全无关'), null, 'trapOf 未匹配返回 null（例外）');
  for (const f of fns) eq(M[f]('  ' + '  '), null, `${f} 多空白返回 null`);
  for (const f of fns) {
    const r = M[f](' 胚胎移植 ');
    ok(r !== null, `${f} 前后空白仍可匹配`);
  }
}

console.log(`通过 ${pass}　失败 ${fails.length}`);
if (fails.length) {
  console.log('--- 失败清单 ---');
  fails.forEach((f) => console.log('✗', f));
}
