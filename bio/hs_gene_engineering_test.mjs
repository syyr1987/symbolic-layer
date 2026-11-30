/* 选必3 第3章 基因工程 —— 测试层
   判据：教材原文为准；跨常量一致性一律用 has，不要求字面完全相同。
*/
import * as M from './hs_gene_engineering.mjs';

let pass = 0;
const fails = [];
const ok = (c, label) => { if (c) pass++; else fails.push(label); };
const eq = (a, b, label) => ok(a === b, `${label}（期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}）`);
const has = (x, sub, label) => ok(String(x == null ? '' : x).includes(sub), `${label}（缺「${sub}」）`);
const arr = (x, label) => ok(Array.isArray(x) && x.length > 0, `${label}（非非空数组）`);
const str = (x, label) => ok(typeof x === 'string' && x.length > 4, `${label}（非有效字符串）`);
const obj = (x, label) => ok(x !== null && typeof x === 'object' && !Array.isArray(x), `${label}（非对象）`);
const num = (x, v, label) => ok(Number(x) === v, `${label}（期望 ${v}，实际 ${x}）`);
const pick = (x) => (Array.isArray(x) ? x.join('') : String(x == null ? '' : x));

/* ========== 01 导出完整性 ========== */
{
  const want = [
    'AGRI_APP', 'CHAPTER_OPENING', 'CHAPTER_SUMMARY', 'DETECTION', 'DNA_EXTRACTION',
    'DNA_LIGASE', 'EXERCISE_1A', 'EXERCISE_2A', 'EXERCISE_3', 'EXERCISE_4',
    'FOOD_APP', 'GENE_ENGINEERING_PROCEDURE', 'GENE_ENGINEERING_SKELETON',
    'GENE_EXPRESSION_VECTOR', 'MEDICAL_APP', 'PCR', 'PCR_EXPERIMENT',
    'PROTEIN_APP', 'PROTEIN_ENGINEERING', 'RESTRICTION_ENZYME', 'REVIEW_3',
    'SECTION1_OPENING', 'SECTION2_OPENING', 'SECTION3_OPENING', 'SECTION4_OPENING',
    'TARGET_GENE', 'TECH_ROAD', 'TRANSFORMATION', 'VECTOR', 'TRAPS',
  ];
  for (const k of want) ok(k in M, `缺常量 ${k}`);
  eq(want.length, 30, '常量清单应为 30 个');
  const fns = ['toolOf', 'endTypeOf', 'pcrStepOf', 'vectorPartOf', 'geneStepOf',
    'geneAppOf', 'proteinEngOf', 'receptorOf', 'detectOf', 'trapOf'];
  for (const f of fns) eq(typeof M[f], 'function', `${f} 应为函数`);
  eq(fns.length, 10, '函数清单应为 10 个');
  eq(Object.keys(M).length, 40, '导出总数应为 40');
}

/* ========== 02 章首 ========== */
{
  const C = M.CHAPTER_OPENING;
  obj(C, 'CHAPTER_OPENING 应为对象');
  has(C.scene, '棉铃虫', '章首场景含棉铃虫');
  has(C.scene, '三分之一', '章首场景含减产三分之一');
  has(C.problem, '农药', '章首问题含农药');
  has(C.problem, '污染', '章首问题含污染');
  arr(C.questions, '章首设问应为数组');
  has(pick(C.questions), '杂交育种', '章首设问涉及杂交育种');
  has(C.def, '赋予生物新的遗传特性', '基因工程定义');
  has(C.alias, '重组 DNA 技术', '基因工程别名');
  has(C.basis, '生物化学', '学科基础含生物化学');
  has(C.basis, '分子生物学', '学科基础含分子生物学');
  has(C.basis, '微生物学', '学科基础含微生物学');
  arr(C.levels, 'levels 应为数组');
  has(pick(C.levels), 'DNA 分子水平', '操作层次是 DNA 分子水平');
  str(C.key, '章首 key');
}

/* ========== 03 科技探索之路 ========== */
{
  const T = M.TECH_ROAD;
  arr(T.events, 'events 应为数组');
  eq(T.events.length, 20, '科技探索之路 20 条');
  for (const e of T.events) {
    ok('year' in e && 'who' in e && 'event' in e, `事件字段不全：${e.year}`);
    ok(String(e.year).length >= 4, `年份应至少 4 字符：${e.year}`);
  }
  const ys = T.events.map((e) => String(e.year));
  has(ys.join('|'), '1944', '含 1944 艾弗里');
  has(ys.join('|'), '1953', '含 1953 双螺旋');
  has(ys.join('|'), '1973', '含 1973 基因工程问世');
  has(ys.join('|'), '1982', '含 1982 重组人胰岛素');
  has(ys.join('|'), '1985', '含 1985 PCR');
  has(ys.join('|'), '1990', '含 1990 人类基因组计划');
  has(ys.join('|'), '2013', '含 2013 CRISPR');
  const all = T.events.map((e) => String(e.who) + String(e.event)).join('');
  has(all, '艾弗里', '含艾弗里');
  has(all, '桑格', '含桑格');
  has(all, '穆里斯', '含穆里斯');
  has(all, '张锋', '含张锋');
  has(all, '朱作言', '含朱作言转基因鱼');
  has(T.caveat, '桑格', 'caveat 说明桑格条目的 OCR 问题');
  has(T.caveat, '1953', 'caveat 指明取 1953');
  arr(T.branches, 'branches 应为数组');
  has(pick(T.branches), '重组 DNA', 'branches 含重组 DNA 技术');
  has(T.scienceTechEngineering, '科学提供', '科学、技术、工程与社会的关系');
  has(T.scienceTechEngineering, '工程', '含工程');
  str(T.key, 'TECH_ROAD key');
}

/* ========== 04 本章小结 ========== */
{
  const S = M.CHAPTER_SUMMARY;
  num(S.conceptCount, 4, '小结概念数 4');
  arr(S.concepts, 'concepts 应为数组');
  eq(S.concepts.length, 4, 'concepts 4 条');
  num(S.developmentCount, 2, '小结发展要求 2');
  arr(S.developments, 'developments 应为数组');
  eq(S.developments.length, 2, 'developments 2 条');
  has(pick(S.concepts), '赋予生物新的遗传特性', '小结第一条是定义');
  has(pick(S.concepts), '工具', '小结提到工具');
  has(pick(S.concepts), '蛋白质工程', '小结提到蛋白质工程');
  str(S.key, '小结 key');
}

/* ========== 05 本章骨架 ========== */
{
  const K = M.GENE_ENGINEERING_SKELETON;
  arr(K.layers, 'layers 应为数组');
  eq(K.layers.length, 4, '骨架四层');
  const names = K.layers.map((l) => l.layer);
  has(names.join('|'), '工具层', '第一层工具层');
  has(names.join('|'), '程序层', '第二层程序层');
  has(names.join('|'), '应用层', '第三层应用层');
  has(names.join('|'), '升级层', '第四层升级层');
  for (const l of K.layers) {
    str(l.core, `层「${l.layer}」的 core`);
    arr(l.techniques, `层「${l.layer}」的 techniques`);
    arr(l.applications, `层「${l.layer}」的 applications`);
  }
  has(pick(K.layers[0].techniques), '限制', '工具层含限制酶');
  has(pick(K.layers[0].techniques), '连接酶', '工具层含连接酶');
  has(pick(K.layers[0].techniques), '载体', '工具层含载体');
  has(pick(K.layers[1].applications), '目的基因', '程序层含目的基因');
  has(pick(K.layers[3].techniques), '蛋白质工程', '升级层含蛋白质工程');
  has(K.oneLine, 'DNA 分子水平', '一句话含 DNA 分子水平');
  has(K.oneLine, '蛋白质工程', '一句话含蛋白质工程');
  has(K.thread, '四节', '主线串起四节');
  has(K.key, '递进', 'key 指出四层是递进链');
  has(K.key, '改的仍然是基因', 'key 强调蛋白质工程改的仍是基因');
}

/* ========== 06 第1节节首 ========== */
{
  const S = M.SECTION1_OPENING;
  has(S.scene, '番木瓜', '节首场景含番木瓜');
  has(S.scene, '环斑病毒', '节首场景含环斑病毒');
  has(S.problem, '2 nm', 'DNA 双螺旋直径 2 nm');
  has(S.motto, '工欲善其事', '节首引用「工欲善其事，必先利其器」');
  has(S.process, '切割', '节首提到切割');
  arr(S.tools, 'tools 应为数组');
  eq(S.tools.length, 3, '三种基本工具');
  has(pick(S.tools), '分子手术刀', '含分子手术刀');
  has(pick(S.tools), '分子缝合针', '含分子缝合针');
  has(pick(S.tools), '分子运输车', '含分子运输车');
  arr(S.focus, 'focus 应为数组');
  str(S.key, '第1节节首 key');
}

/* ========== 07 限制酶 ========== */
{
  const R = M.RESTRICTION_ENZYME;
  eq(R.name, '限制性内切核酸酶', '限制酶全名');
  has(R.english, 'restriction endonuclease', '限制酶英文');
  has(R.alias, '简称限制酶', '限制酶简称');
  has(R.metaphor, '分子手术刀', '限制酶比喻');
  has(R.source, '原核生物', '限制酶来源');
  has(R.count, '数千种', '限制酶有数千种');
  has(R.function, '识别双链 DNA 分子的特定核苷酸序列', '限制酶功能含识别');
  has(R.function, '磷酸二酯键', '限制酶功能含磷酸二酯键');
  eq(R.bond, '磷酸二酯键', '作用化学键');
  has(R.siteLength, '6 个核苷酸', '多数识别序列 6 个核苷酸');
  has(R.siteLength, 'EcoRⅠ', 'siteLength 举例 EcoRⅠ');
  has(R.siteLength, 'SmaⅠ', 'siteLength 举例 SmaⅠ');
  has(R.siteLength, '4 个', '少数 4 个核苷酸');
  has(R.siteLength, '8 个', '少数 8 个核苷酸');
  has(R.sticky, '黏性末端', 'sticky 定义');
  has(R.sticky, '中心轴线', 'sticky 含中心轴线');
  has(R.blunt, '平末端', 'blunt 定义');
  arr(R.ends, 'ends 应为数组');
  eq(R.ends.length, 2, '两种末端');
  has(pick(R.ends), '黏性末端', 'ends 含黏性末端');
  has(pick(R.ends), '平末端', 'ends 含平末端');
  arr(R.examples, 'examples 应为数组');
  eq(R.examples.length, 2, '两个示例');
  eq(R.examples[0].enzyme, 'EcoRⅠ', '示例1 是 EcoRⅠ');
  eq(R.examples[0].end, '黏性末端', 'EcoRⅠ 产生黏性末端');
  has(R.examples[0].cut, 'G', 'EcoRⅠ 在 G 处切');
  eq(R.examples[1].enzyme, 'SmaⅠ', '示例2 是 SmaⅠ');
  eq(R.examples[1].end, '平末端', 'SmaⅠ 产生平末端');
  has(R.examples[1].cut, 'C', 'SmaⅠ 在 C 处切');
  has(R.naming, '3 个字母', '命名规则 3 个字母');
  has(R.naming, '属名', '命名用属名');
  has(R.naming, '种加词', '命名用种加词');
  has(R.namingExample, 'Escherichia coli', '命名举例用大肠杆菌');
  has(R.namingExample, 'EcoRⅠ', '命名举例得出 EcoRⅠ');
  str(R.key, '限制酶 key');
}

/* ========== 08 DNA 连接酶 ========== */
{
  const L = M.DNA_LIGASE;
  eq(L.name, 'DNA 连接酶', '连接酶名称');
  has(L.english, 'ligase', '连接酶英文');
  has(L.metaphor, '分子缝合针', '连接酶比喻');
  has(L.function, '拼接成新的 DNA 分子', '连接酶功能');
  has(L.discovery, '1967', '1967 年发现');
  has(L.common, '恢复被限制酶切开的磷酸二酯键', '两类酶的共同点');
  arr(L.types, 'types 应为数组');
  eq(L.types.length, 2, '两类连接酶');
  has(pick(L.types), 'E.coli', '含 E.coli 连接酶');
  has(pick(L.types), 'T4', '含 T4 连接酶');
  has(L.ecoli.source, '大肠杆菌', 'E.coli 连接酶来源');
  has(L.ecoli.ability, '不能连接', 'E.coli 不能连平末端');
  has(L.ecoli.ability, '黏性末端', 'E.coli 能连黏性末端');
  eq(L.ecoli.sticky, true, 'E.coli 能连黏性末端（布尔）');
  eq(L.ecoli.blunt, false, 'E.coli 不能连平末端（布尔）');
  has(L.t4.source, 'T4 噬菌体', 'T4 连接酶来源');
  has(L.t4.ability, '黏性末端', 'T4 能连黏性末端');
  has(L.t4.ability, '平末端', 'T4 能连平末端');
  eq(L.t4.sticky, true, 'T4 能连黏性末端（布尔）');
  eq(L.t4.blunt, true, 'T4 能连平末端（布尔）');
  eq(L.t4.bluntEfficiency, '较低', 'T4 连平末端效率较低');
  str(L.key, '连接酶 key');
}

/* ========== 09 载体 ========== */
{
  const V = M.VECTOR;
  eq(V.name, '载体', '载体名称');
  has(V.english, 'vector', '载体英文');
  has(V.metaphor, '分子运输车', '载体比喻');
  has(V.def, '质粒', '载体常用质粒');
  has(V.plasmidDef, '环状双链 DNA', '质粒是环状双链 DNA');
  has(V.plasmidDef, '自我复制', '质粒能自我复制');
  has(V.plasmidDef, '独立于', '质粒独立于拟核/细胞核 DNA');
  arr(V.features, 'features 应为数组');
  eq(V.features.length, 2, '载体两个基本条件');
  has(pick(V.features), '限制酶切割位点', '条件一：切割位点');
  has(pick(V.features), '自我复制', '条件二：自我复制或整合');
  has(V.markers, '四环素抗性基因', '标记基因举例四环素抗性');
  has(V.markers, '氨苄青霉素抗性基因', '标记基因举例氨苄青霉素抗性');
  has(V.markers, '筛选', '标记基因用于筛选');
  has(V.artificial, '人工改造', '载体需人工改造');
  arr(V.others, 'others 应为数组');
  eq(V.others.length, 2, '其他载体两类');
  has(pick(V.others), '噬菌体', '其他载体含噬菌体');
  has(pick(V.others), '病毒', '其他载体含动植物病毒');
  has(V.othersDiff, '差别', '不同载体差别很大');
  arr(V.aInferred, 'aInferred 应为数组');
  eq(V.aInferred.length, 3, '推理补的载体条件 3 条');
  eq(V.aInferredFlag, true, 'conditionsInferred 标 Inferred');
  str(V.key, '载体 key');
}

/* ========== 10 第1节练习 ========== */
{
  const E = M.EXERCISE_1A;
  obj(E.concept, 'concept 应为对象');
  arr(E.concept.judge, 'judge 应为数组');
  eq(E.concept.judge.length, 2, '第1节概念检测 2 题');
  for (const j of E.concept.judge) {
    str(j.q, '判断题题干');
    arr(j.options, '判断题选项');
    ok(['A', 'B', 'C', 'D'].includes(j.a), `选择题答案应为 A-D：${j.a}`);
    str(j.why, '判断题解析');
  }
  has(E.concept.judge[0].q, 'DNA 连接酶', '第1题考连接酶');
  has(E.concept.judge[0].why, '磷酸二酯键', '第1题解析含磷酸二酯键');
  has(E.concept.judge[1].q, '载体', '第2题考载体');
  has(E.concept.judge[1].why, '质粒', '第2题解析含质粒');
  ok(Array.isArray(E.concept.choice), 'choice 应为数组（本节可为空）');
  arr(E.extend, 'extend 应为数组');
  eq(E.extend.length, 2, '第1节拓展应用 2 题');
  has(E.extend[0].q, '限制酶', '拓展1 考限制酶不切自身');
  eq(E.extend[0].aInferredFlag, true, '拓展1 标 Inferred');
  str(E.extend[0].aInferred, '拓展1 推理答案');
  str(E.extend[0].caveat, '拓展1 caveat');
  has(E.extend[1].q, 'SpeⅠ', '拓展2 涉及 SpeⅠ');
  eq(E.extend[1].aInferredFlag, true, '拓展2 标 Inferred');
  str(E.extend[1].caveat, '拓展2 caveat');
  str(E.key, '第1节练习 key');
}

/* ========== 11 DNA 的粗提取与鉴定 ========== */
{
  const D = M.DNA_EXTRACTION;
  has(D.name, '粗提取', '实验名称');
  arr(D.purpose, 'purpose 应为数组');
  has(D.principle, '物理和化学性质', '原理段提到理化性质差异');
  arr(D.principles, 'principles 应为数组');
  eq(D.principles.length, 3, '三条原理');
  has(pick(D.principles), '不溶于酒精', '原理一：DNA 不溶于酒精');
  has(pick(D.principles), 'NaCl', '原理二：DNA 溶于 NaCl 溶液');
  has(pick(D.principles), '二苯胺', '原理三：二苯胺显色');
  has(D.materials, '洋葱', '材料含洋葱');
  has(D.tools, '研钵', '工具含研钵');
  arr(D.steps, 'steps 应为数组');
  eq(D.steps.length, 4, '四步操作');
  has(pick(D.steps), '研磨', '步骤含研磨');
  has(pick(D.steps), '酒精', '步骤含加酒精');
  has(pick(D.steps), '二苯胺', '步骤含二苯胺');
  has(D.alcohol, '95%', '酒精体积分数 95%');
  has(D.alcohol, '预冷', '酒精需预冷');
  has(D.nacl, '2 mol/L', 'NaCl 浓度 2 mol/L');
  eq(D.color, '蓝色', '二苯胺显蓝色');
  has(D.waterbath, '5 min', '沸水浴 5 min');
  has(D.waterbath, '沸水', '沸水浴');
  str(D.key, 'DNA 提取 key');
}

/* ========== 12 第2节节首 ========== */
{
  const S = M.SECTION2_OPENING;
  has(S.scene, '1997', '节首提到 1997 年');
  has(S.scene, '抗虫棉', '节首提到抗虫棉');
  has(S.scene, '2015', '节首提到 2015 年');
  arr(S.questions, 'questions 应为数组');
  arr(S.fourSteps, 'fourSteps 应为数组');
  eq(S.fourSteps.length, 4, '基本操作程序四步');
  has(pick(S.fourSteps), '目的基因', '四步含目的基因');
  has(pick(S.fourSteps), '表达载体', '四步含表达载体');
  has(pick(S.fourSteps), '导入', '四步含导入');
  has(pick(S.fourSteps), '检测', '四步含检测');
  arr(S.focus, 'focus 应为数组');
  str(S.key, '第2节节首 key');
}

/* ========== 13 目的基因 ========== */
{
  const G = M.TARGET_GENE;
  has(G.def, '目的基因', '目的基因定义');
  has(G.def, '改变受体细胞性状', '目的基因作用');
  has(G.mainType, '编码蛋白质', '目的基因主要指编码蛋白质的基因');
  has(G.bt, '苏云金杆菌', 'Bt 来自苏云金杆菌');
  has(G.bt, '伴孢', '苏云金杆菌伴孢晶体');
  has(G.btGene, 'Bt 抗虫蛋白', 'Bt 基因产物');
  has(G.mechanism, '受体', '杀虫机制含受体');
  has(G.mechanism, '多肽', '杀虫机制含多肽');
  has(G.safety, '碱性', '安全性含碱性环境');
  has(G.safety, '酸性', '安全性含胃液酸性');
  has(G.selection, '结构和功能清晰', '筛选判据：结构和功能清晰');
  has(G.databases, 'GenBank', '数据库 GenBank');
  has(G.databases, 'BLAST', '比对工具 BLAST');
  arr(G.obtainMethods, 'obtainMethods 应为数组');
  eq(G.obtainMethods.length, 3, '三种获取方法');
  has(pick(G.obtainMethods), '人工合成', '含人工合成');
  has(pick(G.obtainMethods), 'PCR', '含 PCR 扩增');
  has(pick(G.obtainMethods), '基因文库', '含构建基因文库');
  str(G.key, '目的基因 key');
}

/* ========== 14 PCR ========== */
{
  const P = M.PCR;
  eq(P.name, 'PCR', 'PCR 名称');
  has(P.full, '聚合酶链式反应', 'PCR 中文全称');
  has(P.english, 'polymerase chain reaction', 'PCR 英文');
  has(P.def, '半保留复制', 'PCR 原理是半保留复制');
  has(P.def, '体外', 'PCR 在体外进行');
  has(P.def, '大量复制', 'PCR 目的');
  has(P.invention, '1985', '1985 年发明');
  has(P.invention, '1993', '1993 年获诺贝尔奖');
  has(P.invention, '穆里斯', '发明者穆里斯');
  obj(P.table, 'table 应为对象');
  has(P.table.title, 'DNA 复制所需的基本条件', '表 3-1 标题');
  arr(P.table.rows, 'table.rows 应为数组');
  eq(P.table.rows.length, 5, '表 3-1 五行');
  for (const r of P.table.rows) {
    ok(typeof r.item === 'string' && r.item.length > 0, `表行 item（${r.item}）`);
    ok(typeof r.role === 'string' && r.role.length > 3, `表行 role（${r.role}）`);
  }
  has(P.table.rows[0].item, '解旋酶', '第一行是解旋酶');
  has(P.table.rows[0].item, '高温', '体外用高温代替解旋酶');
  has(P.table.rows[0].role, '打开', '解旋酶作用');
  has(pick(P.table.rows.map((r) => r.item)), '引物', '表含引物');
  has(pick(P.table.rows.map((r) => r.item)), '脱氧核苷酸', '表含脱氧核苷酸');
  has(P.table.note, '高温', '表注强调高温替代解旋酶');
  has(P.conditions, '2 种引物', 'PCR 条件含 2 种引物');
  has(P.conditions, '耐高温的 DNA 聚合酶', 'PCR 条件含耐高温聚合酶');
  has(P.conditions, '缓冲溶液', 'PCR 需要缓冲溶液');
  has(P.mg, 'Mg2+', '需 Mg2+');
  has(P.mg, '激活', 'Mg2+ 激活聚合酶');
  has(P.primer, '20〜30 个核苷酸', '引物长度 20〜30 个核苷酸');
  has(P.primer, '互补配对', '引物靠互补配对');
  has(P.exponential, '2ⁿ', '指数扩增 2ⁿ');
  has(P.exponential, '增加一倍', '每循环增加一倍');
  arr(P.threeSteps, 'threeSteps 应为数组');
  eq(P.threeSteps.length, 3, 'PCR 三步');
  has(pick(P.threeSteps), '变性', '含变性');
  has(pick(P.threeSteps), '复性', '含复性');
  has(pick(P.threeSteps), '延伸', '含延伸');
  obj(P.temps, 'temps 应为对象');
  has(P.temps.denature.temp, '90', '变性温度超过 90 ℃');
  has(P.temps.denature.what, '解聚', '变性使双链解聚');
  has(P.temps.anneal.temp, '50', '复性温度 50 ℃ 左右');
  has(P.temps.anneal.what, '引物', '复性是引物结合');
  has(P.temps.extend.temp, '72', '延伸温度 72 ℃ 左右');
  has(P.temps.extend.what, '脱氧核苷酸', '延伸是接脱氧核苷酸');
  has(P.instrument, '琼脂糖凝胶电泳', '产物用电泳鉴定');
  has(P.instrument, 'PCR 仪', 'PCR 仪自动完成');
  str(P.key, 'PCR key');
}

/* ========== 15 基因表达载体 ========== */
{
  const V = M.GENE_EXPRESSION_VECTOR;
  has(V.why, '稳定存在', '为什么构建表达载体');
  has(V.status, '核心', '这一步是核心工作');
  has(V.def, '启动子', '表达载体定义含启动子');
  has(V.def, '终止子', '表达载体定义含终止子');
  arr(V.components, 'components 应为数组');
  eq(V.components.length, 4, '表达载体四个组分');
  has(pick(V.components), '目的基因', '组分含目的基因');
  has(pick(V.components), '标记基因', '组分含标记基因');
  has(pick(V.components), '启动子', '组分含启动子');
  has(pick(V.components), '终止子', '组分含终止子');
  has(V.promoter, '上游', '启动子在上游');
  has(V.promoter, '转录的起始位点', '启动子紧挨转录起始位点');
  has(V.promoter, 'RNA 聚合酶', '启动子是 RNA 聚合酶结合部位');
  has(V.promoter, '驱动基因转录', '启动子驱动转录');
  has(V.inducible, '诱导型启动子', '诱导型启动子');
  has(V.inducible, '激活或抑制', '诱导物可激活或抑制');
  has(V.terminator, '下游', '终止子在下游');
  has(V.terminator, '红色信号灯', '终止子比喻红灯');
  has(V.terminator, '停下来', '终止子使转录停止');
  has(V.build, '限制酶', '构建用限制酶');
  has(V.build, 'DNA 连接酶', '构建用连接酶');
  has(V.build, '相同末端', '可用产生相同末端的限制酶');
  str(V.key, '表达载体 key');
}

/* ========== 16 导入受体细胞 ========== */
{
  const T = M.TRANSFORMATION;
  has(T.def, '转化', '转化定义');
  has(T.def, '维持稳定和表达', '转化含维持稳定和表达');
  arr(T.plant, 'plant 应为数组');
  has(pick(T.plant), '花粉管通道法', '植物方法含花粉管通道法');
  has(pick(T.plant), '农杆菌转化法', '植物方法含农杆菌转化法');
  has(T.pollenTube, '微量注射器', '花粉管通道法用微量注射器');
  has(T.pollenTube, '子房', '注入子房');
  has(T.pollenTube, '花柱', '滴在花柱切面');
  has(T.pollenTube, '胚囊', '经花粉管通道进入胚囊');
  has(T.pollenTubeNote, '独创', '花粉管通道法是我国独创');
  has(T.agrobacterium, '双子叶', '农杆菌侵染双子叶');
  has(T.agrobacterium, '裸子植物', '农杆菌侵染裸子植物');
  has(T.agrobacterium, '单子叶', '农杆菌对单子叶的说明');
  has(T.agrobacterium, '没有侵染能力', '农杆菌对多数单子叶无侵染能力');
  has(T.ti, 'Ti 质粒', 'Ti 质粒');
  has(T.ti, 'T-DNA', 'T-DNA 可转移');
  has(T.ti, '染色体 DNA', 'T-DNA 整合到染色体 DNA');
  has(T.tiUse, 'T-DNA', '把目的基因插入 T-DNA');
  has(T.monoBreakthrough, '单子叶', '单子叶植物转化取得突破');
  has(T.animal, '显微注射', '动物用显微注射');
  has(T.animal, '受精卵', '注入受精卵');
  has(T.microbe, 'Ca2+', '微生物用 Ca2+ 处理');
  has(T.microbe, '能吸收周围环境中 DNA 分子', 'Ca2+ 使细胞能吸收周围 DNA');
  obj(T.byReceptor, 'byReceptor 应为对象');
  has(T.byReceptor['植物'], '农杆菌', '植物受体方法');
  has(T.byReceptor['动物'], '显微注射', '动物受体方法');
  has(T.byReceptor['微生物'], 'Ca2+', '微生物受体方法');
  str(T.key, '导入受体细胞 key');
}

/* ========== 17 检测与鉴定 ========== */
{
  const D = M.DETECTION;
  has(D.why, '只有通过检测与鉴定才能知道', '为什么要检测');
  arr(D.levels, 'levels 应为数组');
  eq(D.levels.length, 2, '两个检测水平');
  has(pick(D.levels), '分子水平', '含分子水平');
  has(pick(D.levels), '个体生物学水平', '含个体生物学水平');
  arr(D.molecular, 'molecular 应为数组');
  eq(D.molecular.length, 3, '分子水平三层检测');
  has(pick(D.molecular), 'PCR', '第一层用 PCR 查 DNA');
  has(pick(D.molecular), 'mRNA', '第二层查 mRNA');
  has(pick(D.molecular), '抗原—抗体杂交', '第三层抗原—抗体杂交');
  has(D.individual, '棉铃虫', '个体水平饲喂棉铃虫');
  has(D.individual, '抗性的程度', '个体水平能定抗性程度');
  arr(D.chain, 'chain 应为数组');
  eq(D.chain.length, 4, '检测链四层');
  has(pick(D.chain), '插入', '链含是否插入');
  has(pick(D.chain), '转录', '链含是否转录');
  has(pick(D.chain), '翻译', '链含是否翻译');
  has(pick(D.chain), '性状', '链含是否表现性状');
  str(D.key, '检测 key');
}

/* ========== 18 四步总流程 ========== */
{
  const P = M.GENE_ENGINEERING_PROCEDURE;
  arr(P.steps, 'steps 应为数组');
  eq(P.steps.length, 4, '四步');
  eq(String(P.steps[0].no), '1', '第一步序号 1');
  has(P.steps[0].name, '目的基因', '第一步筛选与获取目的基因');
  has(P.steps[1].name, '表达载体', '第二步构建表达载体');
  has(P.steps[2].name, '导入', '第三步导入受体细胞');
  has(P.steps[3].name, '检测', '第四步检测与鉴定');
  for (const s of P.steps) { str(s.content, `第${s.no}步 content`); }
  const core = P.steps.filter((s) => s.core === true);
  eq(core.length, 1, '只有一步标为核心');
  has(core[0].name, '表达载体', '核心是构建表达载体');
  arr(P.flow, 'flow 应为数组');
  eq(P.flow.length, 5, '流程图五环节');
  has(pick(P.flow), '载体', '流程含载体');
  has(P.variable, '基因文库', '强调可构建基因文库获取目的基因');
  str(P.key, '四步 key');
}

/* ========== 19 PCR 实验 ========== */
{
  const E = M.PCR_EXPERIMENT;
  has(E.name, 'DNA 片段的扩增及电泳鉴定', '实验名称');
  arr(E.purpose, 'purpose 应为数组');
  has(E.principle, '热变性', 'PCR 利用热变性原理');
  has(E.principle, '30 次循环', '一次 PCR 约 30 次循环');
  has(E.electrophoresis, 'pH', '电泳原理含 pH');
  has(E.gel, '琼脂糖凝胶电泳', '用琼脂糖凝胶电泳');
  has(E.uv, '300 nm', '紫外灯 300 nm');
  has(E.uv, '染色', 'DNA 需染色');
  has(E.materials, '微量移液器', '材料含微量移液器');
  arr(E.recipe, 'recipe 应为数组');
  eq(E.recipe.length, 8, '配方八行');
  for (const r of E.recipe) {
    ok(typeof r.item === 'string' && r.item.length > 0, `配方 item（${r.item}）`);
    ok(typeof r.amount === 'string' && r.amount.length > 0, `配方 amount（${r.amount}）`);
  }
  const rec = E.recipe.map((r) => r.item + r.amount).join('|');
  has(rec, '5 μL', '扩增缓冲液 5 μL');
  has(rec, '2.5 μL', '引物各 2.5 μL');
  has(rec, '50 μL', '总体积 50 μL');
  has(rec, '脱氧核苷酸', '配方含 4 种脱氧核苷酸');
  has(rec, 'Taq', '配方含 Taq 酶');
  has(E.recipeNote, '1 pg〜1 μg', '模板用量 1 pg〜1 μg');
  has(E.program, '94', '程序含 94 ℃');
  has(E.program, '55', '程序含 55 ℃');
  has(E.program, '72', '程序含 72 ℃');
  has(E.programNote, '变性', '程序注释含变性');
  arr(E.steps, 'steps 应为数组');
  eq(E.steps.length, 10, '实验操作十步');
  has(pick(E.steps), '微量移液器', '步骤含加样');
  has(E.agarose, '0.8%〜1.2%', '琼脂糖浓度 0.8%〜1.2%');
  has(E.voltage, '1〜5 V/cm', '电压 1〜5 V/cm');
  arr(E.cautions, 'cautions 应为数组');
  eq(E.cautions.length, 4, '四条注意事项');
  has(pick(E.cautions), '高压灭菌', '注意一：高压灭菌');
  has(pick(E.cautions), '-20', '注意二：-20 ℃ 保存');
  has(pick(E.cautions), '枪头', '注意三：换枪头');
  has(pick(E.cautions), '手套', '注意四：戴手套');
  str(E.key, 'PCR 实验 key');
}

/* ========== 20 第2节练习 ========== */
{
  const E = M.EXERCISE_2A;
  arr(E.concept.judge, 'judge 应为数组');
  eq(E.concept.judge.length, 3, '第2节判断题 3 小问');
  for (const j of E.concept.judge) {
    str(j.q, '判断题题干');
    ok(['对', '错'].includes(j.a), `判断题答案应为对/错：${j.a}`);
    str(j.why, '判断题解析');
  }
  has(E.concept.judge[0].q, 'afp', '第1小问涉及 afp');
  eq(E.concept.judge[0].a, '对', 'afp 是目的基因——对');
  has(E.concept.judge[1].q, '核酸酶', '第2小问涉及核酸酶');
  eq(E.concept.judge[1].a, '错', '构建 Ti 质粒不需要核酸酶——错');
  eq(E.concept.judge[2].a, '错', '检测出 afp 不等于培育成功——错');
  arr(E.concept.choice, 'choice 应为数组');
  eq(E.concept.choice.length, 1, '第2节选择题 1 题');
  const c = E.concept.choice[0];
  has(c.q, 'PCR', '选择题考 PCR');
  arr(c.options, '选择题选项');
  eq(c.options.length, 4, '四个选项');
  eq(c.a, 'D', '选择题答案 D');
  has(c.why, '脱氧核苷酸', '解析含脱氧核苷酸');
  arr(E.extend, 'extend 应为数组');
  eq(E.extend.length, 2, '第2节拓展应用 2 题');
  for (const x of E.extend) {
    eq(x.aInferredFlag, true, '拓展题标 Inferred');
    str(x.aInferred, '拓展题推理答案');
    str(x.caveat, '拓展题 caveat');
  }
  has(E.extend[0].q, '卡那霉素', '拓展1 涉及卡那霉素抗性基因');
  has(E.extend[1].q, '棉铃虫', '拓展2 涉及棉铃虫');
  str(E.key, '第2节练习 key');
}

/* ========== 21 第3节节首 ========== */
{
  const S = M.SECTION3_OPENING;
  has(S.scene, '胰岛素', '节首场景是胰岛素');
  has(S.scene, '上千头牛', '供一位病人用一年要上千头牛');
  has(S.breakthrough, '1978', '1978 年导入大肠杆菌');
  has(S.breakthrough, '重组人胰岛素', '表达重组人胰岛素');
  str(S.question, '节首设问');
  arr(S.focus, 'focus 应为数组');
  str(S.key, '第3节节首 key');
}

/* ========== 22 农牧业应用 ========== */
{
  const A = M.AGRI_APP;
  has(A.overview, '1996', '概述含 1996');
  has(A.overview, '2017', '概述含 2017');
  has(A.stats, '8.2%', '杀虫剂减少 8.2%');
  has(A.stats, '6.6×10⁸ t', '产量增加 6.6×10⁸ t');
  has(A.usa, '90%', '美国种植面积占比超 90%');
  has(A.china, '第八位', '我国居世界第八位');
  has(A.china, '棉花', '商业化种植棉花');
  has(A.china, '番木瓜', '商业化种植番木瓜');
  has(A.salmon, '2015', '2015 年转基因大西洋鲑获批');
  has(A.salmon, '大西洋鲑', '转基因大西洋鲑');
  arr(A.aspects, 'aspects 应为数组');
  eq(A.aspects.length, 6, '六方面应用');
  num(A.aspectCount, 6, 'aspectCount 为 6');
  for (const x of A.aspects) {
    str(x.name, '方面名称');
    str(x.content, '方面内容');
    arr(x.examples, '方面实例');
  }
  const an = A.aspects.map((x) => x.name).join('|');
  has(an, '抗虫', '含抗虫');
  has(an, '抗病', '含抗病');
  has(an, '抗除草剂', '含抗除草剂');
  has(an, '品质', '含品质改良');
  has(an, '生长', '含生长速率');
  has(an, '畜产品', '含畜产品');
  const ae = A.aspects.map((x) => x.examples.join('')).join('|');
  has(ae, '矮牵牛', '实例含矮牵牛');
  has(ae, '鲤鱼', '实例含鲤鱼');
  has(ae, '乳糖酶', '实例含肠乳糖酶基因');
  str(A.key, '农牧业 key');
}

/* ========== 23 医药卫生应用 ========== */
{
  const M0 = M.MEDICAL_APP;
  has(M0.overview, '生产药物', '医药领域总述');
  has(M0.drugs, '细胞因子', '药物含细胞因子');
  has(M0.drugs, '抗体', '药物含抗体');
  has(M0.drugs, '疫苗', '药物含疫苗');
  has(M0.drugs, '激素', '药物含激素');
  has(M0.chinaDrugs, '干扰素', '我国生产的基因工程药物含干扰素');
  has(M0.interferon.def, '干扰病毒复制', '干扰素定义');
  has(M0.interferon.def, '糖蛋白', '干扰素是糖蛋白');
  has(M0.interferon.old, '300 L', '每 300 L 血液提取 1 mg');
  has(M0.interferon.neo, '20〜40 mg', '1 kg 培养物得 20〜40 mg');
  has(M0.interferon.china, '1993', '1993 年批准生产');
  has(M0.interferon.china, '第一个基因工程药物', '是我国第一个基因工程药物');
  has(M0.interferon.who, '侯云德', '侯云德院士');
  has(M0.bioreactor.name, '乳腺生物反应器', '乳腺生物反应器');
  has(M0.bioreactor.def, '显微注射', '用显微注射导入受精卵');
  has(M0.bioreactor.key1, '乳腺中特异表达的基因的启动子', '关键是乳腺特异启动子');
  eq(M0.bioreactor.method, '显微注射', 'bioreactor.method 为显微注射');
  has(M0.bioreactor.products, '抗凝血酶', '产品含抗凝血酶');
  has(M0.bioreactor.products, '血清白蛋白', '产品含血清白蛋白');
  has(M0.organ.problem, '短缺', '器官短缺');
  has(M0.organ.whyPig, '极为相似', '猪器官与人的极为相似');
  has(M0.organ.obstacle, '免疫排斥', '最大难题是免疫排斥');
  has(M0.organ.solution, '抗原决定基因', '解决办法涉及抗原决定基因');
  str(M0.key, '医药 key');
}

/* ========== 24 食品工业应用 ========== */
{
  const F = M.FOOD_APP;
  has(F.overview, '食品工业用酶', '还能生产食品工业用酶');
  has(F.gmoDef, '基因工程菌', '基因工程菌定义');
  has(F.gmoDef, '高效表达', '外源基因高效表达');
  has(F.aspartame, '天冬氨酸', '阿斯巴甜含天冬氨酸');
  has(F.aspartame, '苯丙氨酸', '阿斯巴甜含苯丙氨酸');
  has(F.rennet.what, '奶酪', '凝乳酶用于奶酪');
  has(F.rennet.old, '第四胃', '传统方法取第四胃黏膜');
  has(F.rennet.old, '未断奶的小牛', '杀死未断奶的小牛');
  has(F.rennet.neo, '大肠杆菌', '导入大肠杆菌');
  has(F.rennet.neo, '黑曲霉', '导入黑曲霉');
  has(F.rennet.neo, '酵母菌', '导入酵母菌');
  has(F.rennet.market, '1990', '1990 年投入市场');
  has(F.rennet.market, '2008', '2008 年占 80% 以上');
  has(F.enzymes, '淀粉酶', '含淀粉酶');
  has(F.enzymes, '脂肪酶', '含脂肪酶');
  has(F.advantage, '纯度更高', '纯度更高');
  has(F.advantage, '生产成本', '成本降低');
  str(F.key, '食品 key');
}

/* ========== 25 第3节练习 ========== */
{
  const E = M.EXERCISE_3;
  ok(Array.isArray(E.concept.judge), 'concept.judge 应为数组（本节为空）');
  eq(E.concept.judge.length, 0, '本节无判断题');
  arr(E.concept.choice, 'choice 应为数组');
  eq(E.concept.choice.length, 2, '第3节选择题 2 题');
  for (const c of E.concept.choice) {
    str(c.q, '选择题题干');
    arr(c.options, '选择题选项');
    eq(c.options.length, 4, '四个选项');
    ok(['A', 'B', 'C', 'D'].includes(c.a), `答案应为 A-D：${c.a}`);
    str(c.why, '选择题解析');
  }
  has(E.concept.choice[0].q, '生长激素', '第1题考人生长激素');
  eq(E.concept.choice[0].a, 'C', '第1题答案 C');
  has(E.concept.choice[0].why, 'RNA 聚合酶', '解析含 RNA 聚合酶');
  has(E.concept.choice[0].why, '次生代谢', '解析含次生代谢物');
  eq(E.concept.choice[1].a, 'A', '第2题答案 A');
  has(E.concept.choice[1].why, '青霉素', '第2题解析含青霉素');
  arr(E.extend, 'extend 应为数组');
  eq(E.extend.length, 2, '第3节拓展应用 2 题');
  for (const x of E.extend) {
    eq(x.aInferredFlag, true, '拓展题标 Inferred');
    str(x.aInferred, '拓展题推理答案');
    str(x.caveat, '拓展题 caveat');
  }
  has(E.extend[0].q, '草甘膦', '拓展1 涉及草甘膦');
  has(E.extend[0].caveat, 'OCR', '拓展1 caveat 说明 OCR 缺失');
  str(E.key, '第3节练习 key');
}

/* ========== 26 第4节节首 ========== */
{
  const S = M.SECTION4_OPENING;
  has(S.scene, '细菌', '节首场景是用细菌画画');
  has(S.scene, '荧光', '荧光蛋白');
  has(S.application, '肿瘤', '应用于肿瘤示踪');
  str(S.question, '节首设问');
  arr(S.focus, 'focus 应为数组');
  str(S.key, '第4节节首 key');
}

/* ========== 27 蛋白质工程 ========== */
{
  const P = M.PROTEIN_ENGINEERING;
  eq(P.name, '蛋白质工程', '蛋白质工程名称');
  has(P.def, '结构规律', '定义含结构规律');
  has(P.def, '改造或合成基因', '定义含改造或合成基因');
  has(P.def, '改造现有蛋白质', '定义含改造现有蛋白质');
  has(P.status, '第二代基因工程', '是第二代基因工程');
  has(P.status, '多学科', '涉及多学科');
  has(P.reason, '只能生产自然界中已存在的蛋白质', '基因工程的局限');
  has(P.reason, '不一定完全符合', '天然蛋白质不一定符合人类需要');
  has(P.lysineCase, '352', '赖氨酸案例第 352 位');
  has(P.lysineCase, '104', '赖氨酸案例第 104 位');
  has(P.lysineCase, '异亮氨酸', '换成异亮氨酸');
  has(P.lysineCase, '5 倍', '叶片游离赖氨酸提高 5 倍');
  has(P.lysineCase, '2 倍', '种子游离赖氨酸提高 2 倍');
  has(P.goal, '设计改造', '目标是对结构设计改造');
  has(P.geneBasis, '基因决定蛋白质', '基因决定蛋白质');
  has(P.centralDogma, '中心法则', '天然过程按中心法则');
  has(P.centralDogma, '高级结构', '含高级结构');
  has(P.reverse, '预期的蛋白质功能', '反向思路从预期功能出发');
  has(P.reverse, '脱氧核苷酸序列', '反向思路落到脱氧核苷酸序列');
  arr(P.reverseSteps, 'reverseSteps 应为数组');
  eq(P.reverseSteps.length, 5, '反向思路五步');
  has(pick(P.reverseSteps), '功能', '第一步是功能');
  has(pick(P.reverseSteps), '结构', '第二步是结构');
  has(pick(P.reverseSteps), '氨基酸序列', '第三步是氨基酸序列');
  has(pick(P.reverseSteps), '基因', '第四步是基因');
  has(pick(P.reverseSteps), '蛋白质', '第五步获得蛋白质');
  arr(P.tools, 'tools 应为数组');
  eq(P.tools.length, 3, '三种技术手段');
  has(pick(P.tools), '计算机', '含计算机建模');
  has(pick(P.tools), 'X 射线衍射', '含 X 射线衍射');
  has(pick(P.tools), '定点突变', '含定点突变');
  has(P.difficulty, '高级结构', '难点在高级结构');
  has(P.difficulty, '十分复杂', '高级结构十分复杂');
  str(P.key, '蛋白质工程 key');
}

/* ========== 28 蛋白质工程应用 ========== */
{
  const A = M.PROTEIN_APP;
  has(A.insulin.problem, '六聚体', '胰岛素易形成六聚体');
  has(A.insulin.problem, '二聚体', '胰岛素易形成二聚体');
  has(A.insulin.structure, 'B 链', '结构含 B 链');
  has(A.insulin.structure, '20〜29', '关键区域第 20〜29 位');
  has(A.insulin.result, 'B28', '改造 B28 位');
  has(A.insulin.result, '脯氨酸', '脯氨酸替换');
  has(A.insulin.result, '天冬氨酸', '换成天冬氨酸');
  has(A.interferon, '半胱氨酸', '干扰素改半胱氨酸');
  has(A.interferon, '丝氨酸', '变成丝氨酸');
  has(A.interferon, '延长保存时间', '延长保存时间');
  has(A.antibody, '嫁接', '单抗人源化用嫁接');
  has(A.antibody, '小鼠', '小鼠抗体');
  has(A.antibody, '人的抗体', '嫁接到人的抗体');
  has(A.enzyme, '枯草杆菌蛋白酶', '枯草杆菌蛋白酶');
  has(A.enzyme, '洗涤剂', '用于洗涤剂工业');
  has(A.enzyme, '丝绸', '用于丝绸工业');
  has(A.agriculture, '光合作用', '改造光合作用相关酶');
  arr(A.fields, 'fields 应为数组');
  eq(A.fields.length, 3, '三个应用领域');
  has(pick(A.fields), '医药', '含医药工业');
  has(pick(A.fields), '工业', '含其他工业');
  has(pick(A.fields), '农业', '含农业');
  str(A.key, '蛋白质工程应用 key');
}

/* ========== 29 第4节练习 ========== */
{
  const E = M.EXERCISE_4;
  arr(E.concept.judge, 'judge 应为数组');
  eq(E.concept.judge.length, 3, '第4节判断题 3 小问');
  eq(E.concept.judge[0].a, '错', '蛋白质工程不需要操作基因——错');
  eq(E.concept.judge[1].a, '错', '需要改变所有氨基酸序列——错');
  eq(E.concept.judge[2].a, '对', '可改造酶提高热稳定性——对');
  for (const j of E.concept.judge) { str(j.q, '判断题题干'); str(j.why, '判断题解析'); }
  arr(E.concept.choice, 'choice 应为数组');
  eq(E.concept.choice.length, 3, '第4节选择题 3 题');
  eq(E.concept.choice[0].a, 'B', '第1题答案 B');
  has(E.concept.choice[0].q, '水蛭素', '第1题涉及水蛭素');
  has(E.concept.choice[0].why, '基因', '第1题解析落到基因');
  eq(E.concept.choice[1].a, 'D', '第2题答案 D');
  eq(E.concept.choice[2].a, '报疑', '第3题报疑不判对错');
  has(E.concept.choice[2].caveat, '报疑', '第3题 caveat 说明报疑');
  has(E.concept.choice[2].caveat, '残缺', '第3题 caveat 说明 OCR 残缺');
  arr(E.extend, 'extend 应为数组');
  eq(E.extend.length, 1, '第4节拓展应用 1 题');
  has(E.extend[0].q, 'T4 溶菌酶', '拓展题涉及 T4 溶菌酶');
  has(E.extend[0].a, '蛋白质工程', '拓展题答案是蛋白质工程');
  has(E.extend[0].caveat, '教材未给参考答案', '拓展题 caveat 说明开放性');
  str(E.key, '第4节练习 key');
}

/* ========== 30 复习与提高 ========== */
{
  const R = M.REVIEW_3;
  arr(R.nonChoice, 'nonChoice 应为数组');
  eq(R.nonChoice.length, 3, '复习题三道非选择题');
  for (const x of R.nonChoice) {
    str(x.q, '复习题题干');
    arr(x.sub, '复习题小问');
    arr(x.aInferred, '复习题推理答案');
    eq(x.aInferredFlag, true, '复习题标 Inferred');
    str(x.caveat, '复习题 caveat');
  }
  has(R.nonChoice[0].q, '大肠杆菌', '第1题涉及大肠杆菌');
  has(pick(R.nonChoice[0].aInferred), '限制酶', '第1题答案涉及限制酶');
  has(pick(R.nonChoice[0].caveat), 'OCR', '第1题 caveat 说明配图未还原');
  has(R.nonChoice[1].q, 'iPS', '第2题涉及 iPS 细胞');
  has(pick(R.nonChoice[1].aInferred), 'iPS', '第2题答案含 iPS');
  has(R.nonChoice[2].q, '固氮', '第3题涉及固氮');
  ok(Array.isArray(R.choice), 'choice 应为数组');
  eq(R.choice.length, 0, '本章复习无选择题');
  str(R.key, '复习题 key');
}

/* ========== 31 toolOf 逐分支 ========== */
{
  const f = M.toolOf;
  eq(f(''), null, 'toolOf 空串返回 null');
  eq(f(null), null, 'toolOf null 返回 null');
  eq(f('   '), null, 'toolOf 纯空白返回 null');
  let r = f('限制酶能识别特定序列并切开磷酸二酯键');
  eq(r['工具'], '限制性内切核酸酶（限制酶）', 'toolOf 识别限制酶');
  has(r['作用'], '磷酸二酯键', '限制酶作用含磷酸二酯键');
  has(r['关键'], '6 个核苷酸', '限制酶关键含 6 个核苷酸');
  str(r['判据'], '限制酶判据');
  r = f('EcoRⅠ 切割后产生黏性末端');
  eq(r['工具'], '限制性内切核酸酶（限制酶）', 'toolOf 从 EcoRⅠ 认出限制酶');
  r = f('DNA 连接酶把两个片段缝起来');
  eq(r['工具'], 'DNA 连接酶', 'toolOf 识别连接酶');
  has(r['作用'], '恢复被限制酶切开的磷酸二酯键', '连接酶作用');
  has(r['关键'], 'E.coli', '连接酶关键含 E.coli');
  has(r['关键'], 'T4', '连接酶关键含 T4');
  r = f('T4 连接酶能缝平末端');
  eq(r['工具'], 'DNA 连接酶', 'toolOf 从 T4 认出连接酶');
  r = f('质粒作为载体把基因运进细胞');
  eq(r['工具'], '载体', 'toolOf 识别载体');
  has(r['关键'], '标记基因', '载体关键含标记基因');
  r = f('噬菌体也能当载体');
  eq(r['工具'], '载体', 'toolOf 从噬菌体认出载体');
  r = f('完全无关的一句话');
  ok(r !== null && typeof r === 'object', 'toolOf 未匹配返回对象');
  eq(Object.keys(r).length, 5, 'toolOf 未匹配返回 5 键');
  eq(r['工具'], null, 'toolOf 未匹配工具为 null');
  str(r['说明'], 'toolOf 未匹配有说明');
}

/* ========== 32 endTypeOf 逐分支 ========== */
{
  const f = M.endTypeOf;
  eq(f(''), null, 'endTypeOf 空串返回 null');
  let r = f('在识别序列中心轴线两侧切开，产生黏性末端');
  eq(r['末端'], '黏性末端', 'endTypeOf 识别黏性末端');
  has(r['原因'], '错开', '黏性末端原因含切口错开');
  has(r['连接'], '互补配对', '黏性末端能互补配对');
  has(r['连接'], 'E.coli', '黏性末端 E.coli 也能连');
  str(r['判据'], '黏性末端判据');
  r = f('在中心轴线处切开，产生平末端');
  eq(r['末端'], '平末端', 'endTypeOf 识别平末端');
  has(r['原因'], '齐平', '平末端原因含齐平');
  has(r['连接'], 'T4', '平末端只能用 T4');
  has(r['连接'], '效率', '平末端连接效率低');
  r = f('平末端连接效率低');
  eq(r['末端'], '平末端', 'endTypeOf 从「效率低」认出平末端');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'endTypeOf 未匹配 5 键');
  eq(r['末端'], null, 'endTypeOf 未匹配末端 null');
  str(r['说明'], 'endTypeOf 未匹配说明');
}

/* ========== 33 pcrStepOf 逐分支 ========== */
{
  const f = M.pcrStepOf;
  eq(f(''), null, 'pcrStepOf 空串返回 null');
  let r = f('变性时温度超过 90 ℃，双链解开');
  eq(r['步骤'], '变性', 'pcrStepOf 识别变性');
  has(r['温度'], '90', '变性温度含 90');
  has(r['变化'], '解聚为单链', '变性使双链解聚');
  str(r['判据'], '变性判据');
  r = f('复性时温度降到 50 ℃ 左右');
  eq(r['步骤'], '复性', 'pcrStepOf 识别复性');
  has(r['温度'], '50', '复性温度含 50');
  has(r['变化'], '引物', '复性是引物结合');
  r = f('延伸时温度升到 72 ℃');
  eq(r['步骤'], '延伸', 'pcrStepOf 识别延伸');
  has(r['温度'], '72', '延伸温度含 72');
  has(r['变化'], '脱氧核苷酸', '延伸接脱氧核苷酸');
  has(r['变化'], 'DNA 聚合酶', '延伸靠聚合酶');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'pcrStepOf 未匹配 5 键');
  eq(r['步骤'], null, 'pcrStepOf 未匹配步骤 null');
}

/* ========== 34 vectorPartOf 逐分支 ========== */
{
  const f = M.vectorPartOf;
  eq(f(''), null, 'vectorPartOf 空串返回 null');
  let r = f('启动子位于基因上游');
  eq(r['组分'], '启动子', 'vectorPartOf 识别启动子');
  has(r['位置'], '上游', '启动子位置在上游');
  has(r['作用'], 'RNA 聚合酶', '启动子作用含 RNA 聚合酶');
  str(r['判据'], '启动子判据');
  r = f('终止子位于基因下游');
  eq(r['组分'], '终止子', 'vectorPartOf 识别终止子');
  has(r['位置'], '下游', '终止子位置在下游');
  has(r['作用'], '停下来', '终止子使转录停止');
  r = f('标记基因便于筛选');
  eq(r['组分'], '标记基因', 'vectorPartOf 识别标记基因');
  has(r['作用'], '筛选', '标记基因用于筛选');
  r = f('目的基因是我们要搬的那段');
  eq(r['组分'], '目的基因', 'vectorPartOf 识别目的基因');
  has(r['作用'], '改变受体细胞性状', '目的基因作用');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'vectorPartOf 未匹配 5 键');
  eq(r['组分'], null, 'vectorPartOf 未匹配组分 null');
}

/* ========== 35 geneStepOf 逐分支 ========== */
{
  const f = M.geneStepOf;
  eq(f(''), null, 'geneStepOf 空串返回 null');
  let r = f('先筛选并获取目的基因');
  has(r['步骤'], '目的基因的筛选与获取', 'geneStepOf 识别第一步');
  has(r['内容'], '已知结构和功能清晰', '第一步内容');
  str(r['关键'], '第一步关键');
  str(r['判据'], '第一步判据');
  r = f('构建基因表达载体是核心');
  has(r['步骤'], '基因表达载体的构建', 'geneStepOf 识别第二步');
  has(r['关键'], '核心', '第二步是关键');
  has(r['关键'], '启动子', '第二步关键含启动子');
  r = f('导入受体细胞');
  has(r['步骤'], '导入受体细胞', 'geneStepOf 识别第三步');
  has(r['内容'], '花粉管通道法', '第三步含花粉管通道法');
  has(r['内容'], '显微注射', '第三步含显微注射');
  has(r['内容'], 'Ca²⁺', '第三步含 Ca²⁺');
  r = f('检测与鉴定是否表达');
  has(r['步骤'], '检测与鉴定', 'geneStepOf 识别第四步');
  has(r['关键'], '不表达', '第四步关键强调插入不等于表达');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'geneStepOf 未匹配 5 键');
  eq(r['步骤'], null, 'geneStepOf 未匹配步骤 null');
}

/* ========== 36 geneAppOf 逐分支 ========== */
{
  const f = M.geneAppOf;
  eq(f(''), null, 'geneAppOf 空串返回 null');
  let r = f('培育抗虫棉属于农牧业应用');
  eq(r['领域'], '农牧业', 'geneAppOf 识别农牧业');
  has(r['实例'], '抗虫棉', '农牧业实例含抗虫棉');
  has(r['实例'], '鲤鱼', '农牧业实例含鲤鱼');
  str(r['判据'], '农牧业判据');
  r = f('用乳腺生物反应器生产药物');
  eq(r['领域'], '医药卫生', 'geneAppOf 识别医药卫生');
  has(r['实例'], '干扰素', '医药实例含干扰素');
  has(r['实例'], '器官', '医药实例含移植器官');
  r = f('基因工程菌生产凝乳酶');
  eq(r['领域'], '食品工业', 'geneAppOf 识别食品工业');
  has(r['实例'], '凝乳酶', '食品实例含凝乳酶');
  has(r['实例'], '阿斯巴甜', '食品实例含阿斯巴甜');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'geneAppOf 未匹配 5 键');
  eq(r['领域'], null, 'geneAppOf 未匹配领域 null');
}

/* ========== 37 proteinEngOf 逐分支 ========== */
{
  const f = M.proteinEngOf;
  eq(f(''), null, 'proteinEngOf 空串返回 null');
  let r = f('蛋白质工程从预期功能出发');
  has(r['环节'], '功能', 'proteinEngOf 识别功能起点');
  has(r['内容'], '特定需求', '功能环节内容');
  str(r['判据'], '功能环节判据');
  r = f('借助计算机建立三维结构模型');
  has(r['环节'], '结构', 'proteinEngOf 识别结构设计');
  has(r['内容'], 'X 射线衍射', '结构环节含 X 射线衍射');
  r = f('把第 352 位苏氨酸换成异亮氨酸');
  has(r['环节'], '氨基酸序列', 'proteinEngOf 识别序列推测');
  has(r['实例'], '352', '序列环节实例含 352');
  r = f('速效胰岛素改造 B 链');
  has(r['环节'], '氨基酸序列', 'proteinEngOf 从胰岛素认出序列环节');
  has(r['实例'], 'B28', '实例含 B28');
  r = f('单抗人源化');
  has(r['环节'], '氨基酸序列', 'proteinEngOf 从单抗人源化认出序列环节');
  r = f('用定点突变改变基因碱基');
  has(r['环节'], '基因', 'proteinEngOf 识别改基因环节');
  has(r['内容'], '基因决定蛋白质', '改基因环节内容');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'proteinEngOf 未匹配 5 键');
  eq(r['环节'], null, 'proteinEngOf 未匹配环节 null');
}

/* ========== 38 receptorOf 逐分支 ========== */
{
  const f = M.receptorOf;
  eq(f(''), null, 'receptorOf 空串返回 null');
  let r = f('植物受体用农杆菌转化法');
  eq(r['受体'], '植物细胞', 'receptorOf 识别植物');
  has(r['方法'], '花粉管通道法', '植物方法含花粉管通道法');
  has(r['原理'], 'Ti 质粒', '植物原理含 Ti 质粒');
  str(r['判据'], '植物判据');
  r = f('动物受精卵用显微注射');
  eq(r['受体'], '动物受精卵', 'receptorOf 识别动物');
  has(r['方法'], '显微注射', '动物方法含显微注射');
  has(r['原理'], '受精卵', '动物原理含受精卵');
  r = f('大肠杆菌用 Ca2+ 处理');
  has(r['受体'], '微生物', 'receptorOf 识别微生物');
  has(r['方法'], 'Ca²⁺', '微生物方法含 Ca²⁺');
  has(r['原理'], '生理状态', '微生物原理含生理状态');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'receptorOf 未匹配 5 键');
  eq(r['受体'], null, 'receptorOf 未匹配受体 null');
}

/* ========== 39 detectOf 逐分支 ========== */
{
  const f = M.detectOf;
  eq(f(''), null, 'detectOf 空串返回 null');
  let r = f('用 PCR 检测是否插入');
  eq(r['层次'], '分子水平', 'detectOf 识别分子水平');
  has(r['检测对象'], '插入', '检测对象含是否插入');
  has(r['判据'], '只查这一层不够', '第一层判据提醒不够');
  r = f('检测是否转录出 mRNA');
  eq(r['层次'], '分子水平', 'mRNA 检测属分子水平');
  has(r['手段'], 'mRNA', '手段含 mRNA');
  r = f('抗原—抗体杂交检测蛋白质');
  eq(r['层次'], '分子水平', '蛋白质检测属分子水平');
  has(r['手段'], '抗原—抗体杂交', '手段含抗原—抗体杂交');
  r = f('饲喂棉铃虫做个体水平鉴定');
  eq(r['层次'], '个体生物学水平', 'detectOf 识别个体水平');
  has(r['检测对象'], '抗性', '检测对象含抗性');
  r = f('无关描述');
  eq(Object.keys(r).length, 5, 'detectOf 未匹配 5 键');
  eq(r['层次'], null, 'detectOf 未匹配层次 null');
}

/* ========== 40 trapOf 逐行为 ========== */
{
  const f = M.trapOf;
  eq(f(''), null, 'trapOf 空串返回 null');
  eq(f(null), null, 'trapOf null 返回 null');
  eq(f(undefined), null, 'trapOf undefined 返回 null');
  eq(f('    '), null, 'trapOf 纯空白返回 null');
  const t = M.TRAPS[0];
  eq(f(t.q), t, 'trapOf 精确命中');
  eq(f(t.q.replace(/。/g, '')), t, 'trapOf 容忍句末标点差异');
  eq(f(t.q.slice(0, 12)), t, 'trapOf 短输入双向包含命中');
  const long = t.q + '（附加说明文字）';
  eq(f(long), t, 'trapOf 长输入包含命中');
  eq(f('今天天气不错我要去打球了'), null, 'trapOf 不匹配返回 null');
}

/* ========== 41 TRAPS 自检 ========== */
{
  const T = M.TRAPS;
  arr(T, 'TRAPS 应为数组');
  eq(T.length, 230, 'TRAPS 共 230 条');
  let badA = 0, badOk = 0, badWhy = 0, badQ = 0;
  const seen = new Set();
  for (const t of T) {
    if (!['对', '错'].includes(t.a)) badA++;
    if (typeof t.ok !== 'boolean') badOk++;
    if (t.a === '对' && t.ok !== true) badOk++;
    if (t.a === '错' && t.ok !== false) badOk++;
    if (typeof t.why !== 'string' || t.why.length < 4) badWhy++;
    if (typeof t.q !== 'string' || t.q.length < 6) badQ++;
    if (seen.has(t.q)) badQ++;
    seen.add(t.q);
  }
  eq(badA, 0, 'TRAPS 答案只允许「对/错」');
  eq(badOk, 0, 'TRAPS ok 与答案一致');
  eq(badWhy, 0, 'TRAPS 每条都有解析');
  eq(badQ, 0, 'TRAPS 题干有效且不重复');
  const dui = T.filter((t) => t.ok).length;
  const cuo = T.length - dui;
  ok(dui > 50, `对错分布：对 ${dui} 应 > 50`);
  ok(dui < T.length - 50, `对错分布：对 ${dui} 应 < ${T.length - 50}`);
  ok(cuo > 50, `对错分布：错 ${cuo} 应 > 50`);
  let miss = 0;
  for (const t of T) { const r = M.trapOf(t.q); if (!r || r.q !== t.q) miss++; }
  eq(miss, 0, 'TRAPS 全部可被 trapOf 自命中');
}

/* ========== 42 Inferred 递归自检 ========== */
{
  const hits = [];
  const walk = (v, path) => {
    if (v === null || typeof v !== 'object') return;
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
    if (v.aInferredFlag === true) hits.push({ path, o: v });
    for (const k of Object.keys(v)) walk(v[k], `${path}.${k}`);
  };
  for (const k of Object.keys(M)) {
    if (k === 'TRAPS') continue;
    walk(M[k], k);
  }
  ok(hits.length >= 8, `Inferred 标记应至少 8 处，实际 ${hits.length}`);
  for (const h of hits) {
    const a = h.o.aInferred;
    const okA = (typeof a === 'string' && a.length > 10)
      || (Array.isArray(a) && a.length > 0 && a.every((z) => typeof z === 'string' && z.length > 5));
    ok(okA, `${h.path} 有 aInferred`);
    ok(typeof h.o.caveat === 'string' && h.o.caveat.length > 5, `${h.path} 有 caveat`);
  }
  const paths = hits.map((h) => h.path).join('|');
  has(paths, 'EXERCISE_1A', 'Inferred 覆盖第1节练习');
  has(paths, 'EXERCISE_2A', 'Inferred 覆盖第2节练习');
  has(paths, 'EXERCISE_3', 'Inferred 覆盖第3节练习');
  has(paths, 'REVIEW_3', 'Inferred 覆盖复习题');
  has(paths, 'VECTOR', 'Inferred 覆盖载体条件');
}

/* ========== 43 OCR 残缺标注齐全 ========== */
{
  has(M.TECH_ROAD.caveat, 'OCR', 'TECH_ROAD 标了 OCR 混排');
  has(M.EXERCISE_3.extend[0].caveat, 'OCR', '草甘膦题标了 OCR 丢失');
  has(M.EXERCISE_3.extend[1].caveat, '图', '卡通图题标了配图未还原');
  has(pick(M.REVIEW_3.nonChoice[0].caveat), 'OCR', '复习第1题标了配图未还原');
  has(pick(M.REVIEW_3.nonChoice[1].caveat), '教材未给参考答案', '复习第2题标了无参考答案');
  has(pick(M.REVIEW_3.nonChoice[2].caveat), '教材未给参考答案', '复习第3题标了无参考答案');
  has(M.EXERCISE_4.concept.choice[2].caveat, '报疑', '水蛭素题标了报疑');
  eq(M.EXERCISE_4.concept.choice[2].a, '报疑', '水蛭素题不判对错');
  has(M.EXERCISE_1A.extend[0].caveat, '教材未给参考答案', '第1节拓展1 标了无参考答案');
  has(M.EXERCISE_2A.extend[0].caveat, '教材未给参考答案', '第2节拓展1 标了无参考答案');
}

/* ========== 44 跨常量一致性 ========== */
{
  has(M.CHAPTER_OPENING.def, '赋予生物新的遗传特性', '章首定义与小结一致');
  has(pick(M.CHAPTER_SUMMARY.concepts), '赋予生物新的遗传特性', '小结复述章首定义');
  has(M.RESTRICTION_ENZYME.metaphor, '分子手术刀', '三种工具比喻一致（手术刀）');
  has(M.DNA_LIGASE.metaphor, '分子缝合针', '三种工具比喻一致（缝合针）');
  has(M.VECTOR.metaphor, '分子运输车', '三种工具比喻一致（运输车）');
  has(pick(M.SECTION1_OPENING.tools), '分子手术刀', '节首工具与常量一致');
  has(M.GENE_EXPRESSION_VECTOR.def, '启动子', '表达载体定义与组分一致');
  has(pick(M.GENE_EXPRESSION_VECTOR.components), '启动子', '组分清单与定义一致');
  has(M.GENE_EXPRESSION_VECTOR.build, '同种限制酶', '构建方式与「相同末端」说法一致');
  has(M.TRANSFORMATION.byReceptor['植物'], '花粉管通道法', '受体表与正文一致');
  has(M.TRANSFORMATION.pollenTube, '花粉管通道法', '正文与受体表一致');
  has(M.DETECTION.individual, '棉铃虫', '检测正文与个体水平一致');
  has(pick(M.DETECTION.chain), '性状', '检测链与个体水平一致');
  has(M.PROTEIN_ENGINEERING.reverse, '预期的蛋白质功能', '蛋白质工程反向思路与节首一致');
  has(M.PROTEIN_APP.insulin.result, 'B28', '胰岛素改造与蛋白质工程实例一致');
  has(pick(M.GENE_ENGINEERING_PROCEDURE.steps.map((s) => s.name)), '表达载体', '四步与第2节四步一致');
  has(M.GENE_ENGINEERING_SKELETON.oneLine, '搬一个基因', '骨架一句话与章首定义一致');
  has(pick(M.GENE_ENGINEERING_SKELETON.layers.map((l) => l.layer)), '升级层', '骨架四层含升级层');
  has(M.MEDICAL_APP.bioreactor.key1, '启动子', '乳腺生物反应器与表达载体概念一致');
  has(M.FOOD_APP.gmoDef, '基因工程菌', '食品应用与基因工程菌定义一致');
}

/* ========== 45 数值与单位一致性 ========== */
{
  num(M.PCR.table.rows.length, 5, '表 3-1 五行');
  num(M.PCR.threeSteps.length, 3, 'PCR 三步');
  num(M.PCR.reverseSteps === undefined ? 0 : M.PCR.reverseSteps.length, 0, 'PCR 无 reverseSteps 字段');
  num(M.PROTEIN_ENGINEERING.reverseSteps.length, 5, '蛋白质工程反向五步');
  num(M.PROTEIN_ENGINEERING.tools.length, 3, '蛋白质工程三手段');
  num(M.DNA_EXTRACTION.steps.length, 4, 'DNA 提取四步');
  num(M.DNA_EXTRACTION.principles.length, 3, 'DNA 提取三原理');
  num(M.PCR_EXPERIMENT.recipe.length, 8, 'PCR 配方八行');
  num(M.PCR_EXPERIMENT.steps.length, 10, 'PCR 实验十步');
  num(M.PCR_EXPERIMENT.cautions.length, 4, 'PCR 四条注意事项');
  num(M.AGRI_APP.aspects.length, 6, '农牧业六方面');
  num(M.GENE_ENGINEERING_PROCEDURE.flow.length, 5, '流程五环节');
  num(M.DETECTION.molecular.length, 3, '分子水平三层');
  num(M.DETECTION.chain.length, 4, '检测链四层');
  num(M.REVIEW_3.nonChoice.length, 3, '复习题三道');
  num(M.EXERCISE_2A.concept.judge.length, 3, '第2节判断三小问');
  num(M.EXERCISE_4.concept.judge.length, 3, '第4节判断三小问');
  num(M.EXERCISE_4.concept.choice.length, 3, '第4节选择三题');
  num(M.TECH_ROAD.events.length, 20, '科技探索 20 条');
  num(M.CHAPTER_SUMMARY.conceptCount, 4, '小结四条概念');
  num(M.VECTOR.aInferred.length, 3, '载体推理条件三条');
  has(M.PCR.conditions, '2 种引物', '引物数量 2 种');
  has(M.PCR.primer, '20〜30', '引物长度 20〜30');
  has(M.DNA_EXTRACTION.nacl, '2 mol/L', 'NaCl 2 mol/L');
  has(M.PCR_EXPERIMENT.voltage, '1〜5', '电压 1〜5 V/cm');
  has(M.PCR_EXPERIMENT.agarose, '0.8%〜1.2%', '琼脂糖 0.8%〜1.2%');
}

/* ========== 46 四层结构完整性 ========== */
{
  const K = M.GENE_ENGINEERING_SKELETON;
  const L = K.layers;
  has(L[0].core, 'DNA 分子水平', '工具层在 DNA 分子水平动手');
  has(L[1].core, '四步', '程序层是四步');
  has(L[2].core, '农业', '应用层覆盖农业');
  has(L[3].core, '基因', '升级层落到改基因');
  has(pick(L[1].applications), '筛选', '程序层含筛选');
  has(pick(L[1].applications), '载体', '程序层含构建载体');
  has(pick(L[1].applications), '显微注射', '程序层含导入方法');
  has(pick(L[1].applications), '性状', '程序层含个体水平检测');
  has(pick(L[2].techniques), '医药', '应用层含医药');
  has(pick(L[2].techniques), '食品', '应用层含食品');
  has(pick(L[3].applications), '速效胰岛素', '升级层含速效胰岛素');
  has(K.thread, '工具', '主线从工具开始');
  has(K.thread, '程序', '主线经过程序');
  has(K.thread, '动了手能干什么', '主线经过应用');
  has(K.thread, '现成的不够用', '主线收在蛋白质工程');
  has(K.key, '不是并列', 'key 强调四层不是并列');
}

/* ========== 47 接口约定 ========== */
{
  const fns = ['toolOf', 'endTypeOf', 'pcrStepOf', 'vectorPartOf', 'geneStepOf',
    'geneAppOf', 'proteinEngOf', 'receptorOf', 'detectOf'];
  for (const fn of fns) {
    const f = M[fn];
    eq(f(''), null, `${fn} 空串 → null`);
    eq(f(null), null, `${fn} null → null`);
    eq(f(undefined), null, `${fn} undefined → null`);
    eq(f('     '), null, `${fn} 纯空白 → null`);
    const r = f('这是一个与本章完全无关的描述');
    ok(r !== null && typeof r === 'object', `${fn} 不匹配 → 对象`);
    eq(Object.keys(r).length, 5, `${fn} 不匹配 → 5 键`);
    const vals = Object.entries(r).filter(([k]) => k !== '说明').map(([, v]) => v);
    eq(vals.filter((v) => v === null).length, 4, `${fn} 不匹配 → 4 个业务字段全 null`);
    str(r['说明'], `${fn} 不匹配 → 有说明`);
  }
  eq(M.trapOf(''), null, 'trapOf 空串 → null（例外：不返回对象）');
  eq(M.trapOf('与本章完全无关的描述'), null, 'trapOf 不匹配 → null');
}

/* ========== 汇总 ========== */
console.log(`通过 ${pass}　失败 ${fails.length}`);
if (fails.length) {
  console.log('--- 失败清单 ---');
  fails.forEach((f) => console.log('✗', f));
}
