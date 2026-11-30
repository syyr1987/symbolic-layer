/**
 * bio/hs_gene_essence_test.mjs
 * 高中必修2 第3章 基因的本质 —— 数据自检
 */

import {
  CHAPTER_OPENING,
  DNA_OPENING,
  EARLY_SPECULATION,
  GRIFFITH,
  AVERY,
  ADD_SUBTRACT,
  HERSHEY_CHASE,
  RNA_AS_MATERIAL,
  EXERCISE_1,
  BIOINFORMATICS,
  DNA_STRUCT_OPENING,
  WATSON_CRICK,
  DOUBLE_HELIX,
  BUILD_MODEL,
  EXERCISE_2,
  DNA_FINGERPRINT,
  REPLICATION_OPENING,
  TWO_HYPOTHESES,
  MESELSON_STAHL,
  REPLICATION_PROCESS,
  EXERCISE_3,
  GENE_OPENING,
  GENE_EVIDENCE,
  DIVERSITY_SPECIFICITY,
  EXERCISE_4,
  SINGLE_CELL_SEQ,
  CAREER,
  GENE_SKELETON,
  REVIEW_3,
  TRAPS,
  baseComplementOf,
  baseCountOf,
  doubleStrandOf,
  geneCombinationsOf,
  semiconservativeBandsOf,
  conservativeBandsOf,
  n15FractionOf,
  controlPrincipleOf,
  geneticMaterialOf,
  trapOf,
} from './hs_gene_essence.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, msg) { if (cond) { pass++; } else { fail++; fails.push(msg); } }
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) { ok(String(str).includes(sub), `${msg}（应含「${sub}」）`); }
function hasNot(str, sub, msg) { ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`); }

/* ═══════ 1. 章首页 ═══════ */
has(CHAPTER_OPENING.morganQuote, '可爱的假设', '摩尔根「可爱的假设」');
has(CHAPTER_OPENING.morganQuote, '有机的化学实体', '基因代表有机的化学实体');
has(CHAPTER_OPENING.poem, '揭秘基因的化学本质', '诗第一句');
has(CHAPTER_OPENING.poem, '解析 DNA 的优美螺旋', '诗第二句');
has(CHAPTER_OPENING.poem, '验证 DNA 的精巧复制', '诗第三句');
has(CHAPTER_OPENING.poem, '测读 ATGC', '诗第四句');

/* ═══════ 2. 第1节问题探讨 ═══════ */
has(DNA_OPENING.given, '染色体主要是由蛋白质和 DNA 组成', '染色体成分');
eq(DNA_OPENING.questions.length, 2, '问题探讨两问');
eq(DNA_OPENING.focus.length, 3, '本节聚焦三点');

/* ═══════ 3. 早期推测 ═══════ */
eq(EARLY_SPECULATION.stage1920s.when, '20 世纪 20 年代', '1920s 时间');
has(EARLY_SPECULATION.stage1920s.conclusion, '蛋白质是生物体的遗传物质', '1920s 认为蛋白质是遗传物质');
has(EARLY_SPECULATION.stage1930s.when, '30 年代', '1930s 时间');
eq(EARLY_SPECULATION.stage1930s.four, '组成 DNA 的脱氧核苷酸有 4 种，每一种有一个特定的碱基', '四种脱氧核苷酸');
eq(EARLY_SPECULATION.stage1930s.bases.length, 4, '四种碱基');
has(EARLY_SPECULATION.stage1930s.stillProtein, '认为蛋白质是遗传物质的观点仍占主导地位', '30 年代蛋白质观点仍主导');
has(EARLY_SPECULATION.stage1930s.fourNucleotides.join(''), '腺嘌呤脱氧核苷酸', '腺嘌呤脱氧核苷酸');
eq(EARLY_SPECULATION.stage1930s.fourNucleotides.length, 4, '四种脱氧核苷酸名称');

/* ═══════ 4. 格里菲思 ═══════ */
eq(GRIFFITH.when, '1928 年', '格里菲思 1928');
has(GRIFFITH.who, '1877—1941', '格里菲思生卒');
has(GRIFFITH.bacteria.S.colony, '表面光滑', 'S 型菌落光滑');
has(GRIFFITH.bacteria.S.virulence, '有致病性', 'S 型有致病性');
has(GRIFFITH.bacteria.R.colony, '表面粗糙', 'R 型菌落粗糙');
has(GRIFFITH.bacteria.R.virulence, '无致病性', 'R 型无致病性');
has(GRIFFITH.bacteria.S.mechanism, '抵抗吞噬细胞的吞噬', '荚膜抵抗吞噬');
has(GRIFFITH.bacteria.capsuleNote, '胶状物质', '荚膜定义');
eq(GRIFFITH.groups.length, 4, '四组实验');
eq(GRIFFITH.groups[0].result, '小鼠不死亡', '第一组 R 型不致死');
eq(GRIFFITH.groups[2].result, '小鼠不死亡', '第三组死 S 菌不致死');
has(GRIFFITH.groups[3].result, '从小鼠体内分离出 S 型活细菌', '第四组分离出 S 型活菌');
has(GRIFFITH.conclusion, '转化因子', '格里菲思提出转化因子');
has(GRIFFITH.conclusion, '已经加热致死的 S 型细菌', '死 S 菌含转化因子');
has(GRIFFITH.leftover, '转化因子究竟是什么物质', '遗留问题');

/* ═══════ 5. 艾弗里 ═══════ */
has(AVERY.when, '40 年代', '艾弗里 1940s');
has(AVERY.who, '1877—1955', '艾弗里生卒');
has(AVERY.prep, '去除绝大部分糖类、蛋白质和脂质', '提取物制备');
eq(AVERY.groups.length, 5, '五组处理');
has(AVERY.groups[1].treatment, '蛋白酶', '蛋白酶处理');
eq(AVERY.groups[1].result, '仍具有转化活性', '蛋白酶处理后仍有活性');
has(AVERY.groups[2].treatment, 'RNA 酶', 'RNA 酶处理');
eq(AVERY.groups[2].result, '仍具有转化活性', 'RNA 酶处理后仍有活性');
has(AVERY.groups[3].treatment, '酯酶', '酯酶处理');
eq(AVERY.groups[3].result, '仍具有转化活性', '酯酶处理后仍有活性');
has(AVERY.groups[4].treatment, 'DNA 酶', 'DNA 酶处理');
eq(AVERY.groups[4].result, '失去转化活性', 'DNA 酶处理后失去活性');
has(AVERY.conclusion, 'DNA 才是使 R 型细菌产生稳定遗传变化的物质', '艾弗里结论');
eq(AVERY.principle, '减法原理', '艾弗里用减法原理');
has(AVERY.principleDef, '特异性地去除了一种物质', '减法原理定义');

/* ═══════ 6. 加法/减法原理 ═══════ */
has(ADD_SUBTRACT.addition.def, '人为增加某种影响因素', '加法原理定义');
has(ADD_SUBTRACT.addition.example, '过氧化氢', '加法原理例子是过氧化氢');
has(ADD_SUBTRACT.addition.example, 'FeCl3', '加法例子含 FeCl3');
has(ADD_SUBTRACT.subtraction.def, '人为去除某种影响因素', '减法原理定义');
has(ADD_SUBTRACT.subtraction.example, '艾弗里', '减法例子是艾弗里');
eq(controlPrincipleOf('用 DNA 酶处理细胞提取物'), '减法原理', 'controlPrincipleOf 减法');
eq(controlPrincipleOf('滴加肝脏研磨液'), '加法原理', 'controlPrincipleOf 加法');
eq(controlPrincipleOf('加温到 90 摄氏度'), '加法原理', 'controlPrincipleOf 加温');
eq(controlPrincipleOf('敲除该基因'), '减法原理', 'controlPrincipleOf 敲除');

/* ═══════ 7. 赫尔希和蔡斯 ═══════ */
eq(HERSHEY_CHASE.when, '1952 年', '赫尔希蔡斯 1952');
has(HERSHEY_CHASE.who, '1908—1997', '赫尔希生卒');
has(HERSHEY_CHASE.who, '1927—2003', '蔡斯生卒');
eq(HERSHEY_CHASE.phage.name, 'T2 噬菌体', 'T2 噬菌体');
has(HERSHEY_CHASE.phage.nature, '专门寄生在大肠杆菌体内的病毒', '噬菌体是病毒');
eq(HERSHEY_CHASE.phage.size, '100 nm', '噬菌体大小 100nm');
has(HERSHEY_CHASE.phage.composition, '60% 是蛋白质，40% 是 DNA', '噬菌体成分比例');
has(HERSHEY_CHASE.isotopeChoice.reasoning, '仅蛋白质分子中含有硫', '硫只在蛋白质');
has(HERSHEY_CHASE.isotopeChoice.reasoning, '磷几乎都存在于 DNA 分子中', '磷几乎只在 DNA');
eq(HERSHEY_CHASE.steps.length, 4, '四步流程');
has(HERSHEY_CHASE.stirAndSpin.stir, '使吸附在细菌上的噬菌体与细菌分离', '搅拌目的');
has(HERSHEY_CHASE.stirAndSpin.spin, '上清液中析出质量较轻的 T2 噬菌体颗粒', '离心目的');
eq(HERSHEY_CHASE.results.length, 2, '两组结果');
has(HERSHEY_CHASE.results[0].observation, '上清液的放射性很高', '35S 组上清液放射性高');
has(HERSHEY_CHASE.results[0].observation, '沉淀物的放射性很低', '35S 组沉淀物放射性低');
has(HERSHEY_CHASE.results[1].observation, '沉淀物的放射性很高', '32P 组沉淀物放射性高');
has(HERSHEY_CHASE.conclusion, 'DNA 进入细菌的细胞中', 'DNA 进入细菌');
has(HERSHEY_CHASE.conclusion, '蛋白质外壳仍留在细胞外', '蛋白质外壳留外面');
has(HERSHEY_CHASE.conclusion, 'DNA 才是噬菌体的遗传物质', 'DNA 是噬菌体遗传物质');
eq(HERSHEY_CHASE.discussion.length, 3, '思考讨论三问');
has(HERSHEY_CHASE.discussion[0].a, '结构简单', '选材优点第一条');

/* ═══════ 8. RNA 也是遗传物质 ═══════ */
has(RNA_AS_MATERIAL.case.name, '烟草花叶病毒', '烟草花叶病毒');
has(RNA_AS_MATERIAL.case.experiment, '提取的蛋白质，不能使烟草感染病毒', 'TMV 蛋白质不能感染');
has(RNA_AS_MATERIAL.case.experiment, '提取的 RNA，却能使烟草感染病毒', 'TMV RNA 能感染');
has(RNA_AS_MATERIAL.summary, '绝大多数生物的遗传物质是 DNA', '绝大多数是 DNA');
has(RNA_AS_MATERIAL.summary, 'DNA 是主要的遗传物质', 'DNA 是主要遗传物质');
eq(geneticMaterialOf('烟草花叶病毒'), 'RNA', 'TMV 遗传物质是 RNA');
eq(geneticMaterialOf('T2 噬菌体'), 'DNA', '噬菌体遗传物质是 DNA');
eq(geneticMaterialOf('大肠杆菌'), 'DNA', '大肠杆菌遗传物质是 DNA');
eq(geneticMaterialOf('流感病毒'), 'RNA', '流感病毒遗传物质是 RNA');

/* ═══════ 9. 第1节练习 ═══════ */
eq(EXERCISE_1.concept.length, 2, '第1节概念检测两题');
eq(EXERCISE_1.concept[0].answer, 'DNA', '枯草杆菌转化物质是 DNA');
eq(EXERCISE_1.concept[1].answer, 'DNA 是遗传物质', '第2题答案');
eq(EXERCISE_1.concept[1].options.filter(o => o.correct).length, 1, '第2题只有一个正确项');
has(EXERCISE_1.concept[1].options[2].label, '病毒中有 DNA，但没有蛋白质', '干扰项 C');
eq(EXERCISE_1.extension.length, 2, '第1节拓展应用两题');
has(EXERCISE_1.extension[0].a, '大肠杆菌', '子代外壳来自宿主');

/* ═══════ 10. 生物信息学 ═══════ */
has(BIOINFORMATICS.def, '核酸与蛋白质序列数据', '生物信息学定义');
has(BIOINFORMATICS.milestone, '现代人起源于非洲', '现代人起源于非洲');
has(BIOINFORMATICS.milestone, '2017 年 1 月', '2017 年 1 月');
has(BIOINFORMATICS.milestone, 'Nature', '自然杂志');
has(BIOINFORMATICS.databases[0], '3 000 份水稻基因组', '水稻基因组数据库');
has(BIOINFORMATICS.databases[1], 'GenBank', 'GenBank');
has(BIOINFORMATICS.databases[2], 'EMBL', 'EMBL');
has(BIOINFORMATICS.scale, '4.2 万种生物', '4.2 万种生物基因组');
has(BIOINFORMATICS.paradigm.when, '1991 年', '吉尔伯特 1991');
has(BIOINFORMATICS.paradigm.who, '吉尔伯特', '吉尔伯特');
has(BIOINFORMATICS.paradigm.quote, '理论的', '研究范式转向理论');

/* ═══════ 11. DNA 结构问题探讨 ═══════ */
has(DNA_STRUCT_OPENING.scene, '中关村高科技园区', '中关村 DNA 雕塑');
eq(DNA_STRUCT_OPENING.focus.length, 2, '第2节聚焦两点');

/* ═══════ 12. 沃森克里克 ═══════ */
has(WATSON_CRICK.who, '1928—', '沃森生于 1928');
has(WATSON_CRICK.who, '1916—2004', '克里克生卒');
eq(WATSON_CRICK.when, '1953 年', '双螺旋 1953');
has(WATSON_CRICK.meeting.when, '1951 年秋天', '1951 秋到剑桥');
has(WATSON_CRICK.meeting.where, '卡文迪什实验室', '卡文迪什实验室');
has(WATSON_CRICK.meeting.complement, '物理学家出身的克里克', '克里克是物理学家');
has(WATSON_CRICK.meeting.complement, '沃森可以帮助克里克理解生物学', '沃森帮克里克懂生物');
has(WATSON_CRICK.evidence.franklin.who, '1916—2004', '威尔金斯生卒');
has(WATSON_CRICK.evidence.franklin.who, '1920—1958', '富兰克林生卒');
has(WATSON_CRICK.evidence.franklin.interpretation, '「X」形意味着 DNA 分子是螺旋的', 'X 形意味着螺旋');
has(WATSON_CRICK.evidence.chargaff.who, '1905—2002', '查哥夫生卒');
has(WATSON_CRICK.evidence.chargaff.when, '1952 年春天', '查哥夫 1952 春访剑桥');
has(WATSON_CRICK.evidence.chargaff.info, '腺嘌呤（A）的量总是等于胸腺嘧啶（T）的量', 'A=T');
has(WATSON_CRICK.evidence.chargaff.info, '鸟嘌呤（G）的量总是等于胞嘧啶（C）的量', 'G=C');
has(WATSON_CRICK.finalModel.arrangement, '碱基安排在双链螺旋内部', '碱基在内');
has(WATSON_CRICK.finalModel.arrangement, '脱氧核糖—磷酸骨架安排在螺旋外部', '骨架在外');
has(WATSON_CRICK.finalModel.whyWorks, '具有相同的形状和直径', 'A-T 与 G-C 形状直径相同');
has(WATSON_CRICK.finalModel.whyWorks, '恒定的直径', '恒定直径');
has(WATSON_CRICK.publish.honor, '1962 年', '1962 诺奖');
has(WATSON_CRICK.publish.honor, '威尔金斯', '威尔金斯共同获奖');
has(WATSON_CRICK.publish.what, '《核酸的分子结构——脱氧核糖核酸的一个结构模型》', '论文题目');
eq(WATSON_CRICK.discussion.length, 2, '思考讨论两问');

/* ═══════ 13. 双螺旋三大特点 ═══════ */
eq(DOUBLE_HELIX.features.length, 3, '双螺旋三大特点');
has(DOUBLE_HELIX.features[0].text, '按反向平行方式盘旋成双螺旋结构', '特点1 反向平行');
has(DOUBLE_HELIX.features[1].text, '脱氧核糖和磷酸交替连接', '特点2 糖磷酸交替');
has(DOUBLE_HELIX.features[1].text, '构成基本骨架', '特点2 基本骨架');
has(DOUBLE_HELIX.features[1].text, '碱基排列在内侧', '特点2 碱基在内');
has(DOUBLE_HELIX.features[2].text, '通过氢键连接成碱基对', '特点3 氢键');
has(DOUBLE_HELIX.features[2].text, 'A（腺嘌呤）一定与 T（胸腺嘧啶）配对', 'A-T 配对');
has(DOUBLE_HELIX.features[2].text, 'G（鸟嘌呤）一定与 C（胞嘧啶）配对', 'G-C 配对');
eq(DOUBLE_HELIX.principle.name, '碱基互补配对原则', '碱基互补配对原则');
has(DOUBLE_HELIX.principle.def, '一一对应的关系', '互补配对是 一一对应');
has(DOUBLE_HELIX.direction.carbon, "1'-C", "1'-C");
has(DOUBLE_HELIX.direction.carbon, "5'-C", "5'-C");
has(DOUBLE_HELIX.direction.ends, '游离的磷酸基团', '5端有游离磷酸');
has(DOUBLE_HELIX.direction.ends, '羟基', '3端有羟基');
has(DOUBLE_HELIX.direction.antiparallel, '两条单链走向相反', '两链走向相反');

/* ═══════ 14. 制作模型 ═══════ */
eq(BUILD_MODEL.designQuestions.length, 3, '模型设计三问');
eq(BUILD_MODEL.discussion.length, 3, '模型讨论三问');
has(BUILD_MODEL.discussion[0].a, '排列顺序', '储存信息靠排列顺序');
has(BUILD_MODEL.materials, '曲别针', '材料含曲别针');

/* ═══════ 15. 第2节练习 ═══════ */
eq(EXERCISE_2.concept.length, 5, '第2节概念检测五题');
eq(EXERCISE_2.concept[0].answer, true, '1(1) 判断为正确');
eq(EXERCISE_2.concept[1].answer, true, '1(2) 判断为正确');
has(EXERCISE_2.concept[1].why, 'A+G = T+C', '1(2) 理由含 A+G=T+C');
eq(EXERCISE_2.concept[3].answer, '胞嘧啶为 a(1/2b - 1) 个', '第3题答案');
has(EXERCISE_2.concept[3].why, '总碱基数 = a/b', '第3题推导');
eq(EXERCISE_2.concept[4].answer, "5'-GGTATC-3'", '第4题答案');
has(EXERCISE_2.concept[4].why, '逐位互补', '第4题逐位互补');
has(EXERCISE_2.concept[4].why, '反转', '第4题需反转');
ok(EXERCISE_2.concept[2].caveat.length > 0, '第2题图缺已标 caveat');

/* ═══════ 16. 计算：互补链 ═══════ */
eq(baseComplementOf('GATACC'), 'GGTATC', "5'-GATACC-3' 的互补链");
eq(baseComplementOf("5'-GATACC-3'"), 'GGTATC', '带方向前缀也能处理');
eq(baseComplementOf('ATGC'), 'GCAT', 'ATGC 互补为 GCAT');
eq(baseComplementOf('AAAA'), 'TTTT', 'AAAA 互补为 TTTT');
eq(baseComplementOf('GGGG'), 'CCCC', 'GGGG 互补为 CCCC');
eq(baseComplementOf('AT'), 'AT', 'AT 互补仍为 AT（回文）');
eq(baseComplementOf('XYZ'), null, '非法序列返回 null');
/* 互补两次应还原 */
eq(baseComplementOf(baseComplementOf('GATACC')), 'GATACC', '互补两次还原');

/* ═══════ 17. 计算：碱基统计与双链比例 ═══════ */
const c1 = baseCountOf('AATTGGCC');
eq(c1.A, 2, 'AATTGGCC 的 A 数');
eq(c1.T, 2, 'AATTGGCC 的 T 数');
eq(c1.G, 2, 'AATTGGCC 的 G 数');
eq(c1.C, 2, 'AATTGGCC 的 C 数');
eq(c1.总数, 8, 'AATTGGCC 总数 8');
const d1 = doubleStrandOf('AATTGGCC');
eq(d1['(A+G)/(T+C)'], 1, '双链 (A+G)/(T+C) 恒等于 1');
eq(d1['(A+T)/(G+C)'], 1, 'AATTGGCC 双链 (A+T)/(G+C) = 1');
eq(d1.总数, 16, '双链总数 16');
const d2 = doubleStrandOf('AAAA');
eq(d2['(A+G)/(T+C)'], 1, '全 A 链双链比值仍为 1');
eq(d2['(A+T)/(G+C)'], null, '全 A 链 G+C=0，(A+T)/(G+C) 无定义');
const d3 = doubleStrandOf('ATGCATGC');
eq(d3['(A+G)/(T+C)'], 1, 'ATGCATGC 双链比值 1');
eq(d3['(A+T)/(G+C)'], 1, 'ATGCATGC 双链 (A+T)/(G+C)=1');

/* ═══════ 18. 计算：基因种类 4^n ═══════ */
eq(geneCombinationsOf(1), 4, '1 个碱基对 4 种');
eq(geneCombinationsOf(2), 16, '2 个碱基对 16 种');
eq(geneCombinationsOf(3), 64, '3 个碱基对 64 种');
eq(geneCombinationsOf(100), Math.pow(4, 100), '100 个碱基对 4^100 种');
ok(geneCombinationsOf(100) > 1e60, '4^100 是天文数字');

/* ═══════ 19. 计算：半保留复制条带 ═══════ */
const g0 = semiconservativeBandsOf(0);
eq(g0.重带, 1, '亲代只有重带');
eq(g0.中带, 0, '亲代无中带');
eq(g0.轻带, 0, '亲代无轻带');
eq(g0.含15N比例, 1, '亲代全部含 15N');
const g1 = semiconservativeBandsOf(1);
eq(g1.中带, 2, '第一代 2 个中带分子');
eq(g1.轻带, 0, '第一代无轻带');
eq(g1.重带, 0, '第一代无重带');
eq(g1.条带.length, 1, '第一代只有一条带');
has(g1.条带[0], '中带', '第一代唯一一条是中带');
eq(g1.含15N比例, 1, '第一代全部含 15N');
const g2 = semiconservativeBandsOf(2);
eq(g2.DNA分子数, 4, '第二代 4 个 DNA');
eq(g2.中带, 2, '第二代 2 个中带');
eq(g2.轻带, 2, '第二代 2 个轻带');
eq(g2.条带.length, 2, '第二代两条带');
eq(g2.含15N比例, 0.5, '第二代含 15N 占 1/2');
const g3 = semiconservativeBandsOf(3);
eq(g3.DNA分子数, 8, '第三代 8 个 DNA');
eq(g3.中带, 2, '第三代 2 个中带');
eq(g3.轻带, 6, '第三代 6 个轻带');
eq(g3.含15N分子数, 2, '第三代 2 个含 15N');
eq(g3.含15N比例, 0.25, '分裂 3 次含 15N 占 1/4');
eq(g3.中轻比, '2∶6', '第三代中轻比 2∶6');
/* 单调性交叉验证：中带恒为 2，轻带随代数增长 */
for (let n = 1; n <= 6; n++) {
  const r = semiconservativeBandsOf(n);
  eq(r.中带, 2, `第 ${n} 代中带恒为 2`);
  eq(r.轻带, Math.pow(2, n) - 2, `第 ${n} 代轻带 = 2^${n} - 2`);
  eq(r.含15N比例, 2 / Math.pow(2, n), `第 ${n} 代含 15N 比例 = 2/2^${n}`);
}

/* ═══════ 20. 计算：全保留复制条带（对照） ═══════ */
const cg1 = conservativeBandsOf(1);
eq(cg1.重带, 1, '全保留第一代 1 个重带');
eq(cg1.轻带, 1, '全保留第一代 1 个轻带');
eq(cg1.中带, 0, '全保留永远无中带');
eq(cg1.条带.length, 2, '全保留第一代两条带');
const cg2 = conservativeBandsOf(2);
eq(cg2.重带, 1, '全保留第二代 1 个重带');
eq(cg2.轻带, 3, '全保留第二代 3 个轻带');
eq(cg2.重轻比, '1∶3', '全保留第二代重轻比 1∶3');
/* 关键区分：第一代半保留 1 条带，全保留 2 条带 */
ok(semiconservativeBandsOf(1).条带.length === 1 && conservativeBandsOf(1).条带.length === 2,
  '第一代条带数即可区分两种假说');
eq(conservativeBandsOf(1).中带, 0, '全保留复制在任何一代都没有中带');

/* ═══════ 21. 计算：n15FractionOf ═══════ */
const f1 = n15FractionOf(1);
eq(f1.总数, 2, 'n15FractionOf(1) 总数 2');
eq(f1.含15N, 2, 'n15FractionOf(1) 含 15N 2 个');
eq(f1.比例, 1, 'n15FractionOf(1) 比例 1');
const f3 = n15FractionOf(3);
eq(f3.比例, 0.25, 'n15FractionOf(3) 比例 0.25');
for (let n = 1; n <= 5; n++) {
  eq(n15FractionOf(n).比例, semiconservativeBandsOf(n).含15N比例, `n15FractionOf(${n}) 与条带函数一致`);
}

/* ═══════ 22. DNA 指纹 ═══════ */
has(DNA_FINGERPRINT.uniqueness, '两个随机个体具有相同 DNA 序列的可能性微乎其微', 'DNA 指纹唯一性');
has(DNA_FINGERPRINT.procedure, '用合适的酶将待检测的样品 DNA 切成片段', '切成片段');
has(DNA_FINGERPRINT.procedure, '电泳的方法将这些片段按大小分开', '电泳按大小分开');
has(DNA_FINGERPRINT.sample, '一滴血、精液或是一根头发', '样品只需微量');
eq(DNA_FINGERPRINT.applications.length, 3, '三项应用');

/* ═══════ 23. 复制问题探讨 ═══════ */
has(REPLICATION_OPENING.quote, '碱基特异性配对方式', '沃森克里克原话');
has(REPLICATION_OPENING.quote, '暗示着遗传物质进行复制的一种可能的机制', '暗示复制机制');
eq(REPLICATION_OPENING.questions.length, 2, '复制问题探讨两问');
has(REPLICATION_OPENING.questions[1].a, '可能', '为什么用「可能」');
eq(REPLICATION_OPENING.focus.length, 3, '第3节聚焦三点');

/* ═══════ 24. 两种假说 ═══════ */
eq(TWO_HYPOTHESES.semiconservative.name, '半保留复制', '半保留复制');
has(TWO_HYPOTHESES.semiconservative.key, '都保留了原来 DNA 分子中的一条链', '半保留关键句');
has(TWO_HYPOTHESES.semiconservative.process, '互补的碱基之间的氢键断裂', '氢键断裂');
has(TWO_HYPOTHESES.conservative.process, '子代 DNA 的双链都是新合成的', '全保留关键句');
has(TWO_HYPOTHESES.distinguish.firstGen, '只有一条中带', '半保留第一代只有中带');
has(TWO_HYPOTHESES.distinguish.firstGen, '重带和轻带两条', '全保留第一代两条带');

/* ═══════ 25. 梅塞尔森-斯塔尔 ═══════ */
has(MESELSON_STAHL.who, '1930—', '梅塞尔森生于 1930');
has(MESELSON_STAHL.who, '1929—', '斯塔尔生于 1929');
eq(MESELSON_STAHL.when, '1958 年', '1958 年实验');
has(MESELSON_STAHL.principle.isotopes, '稳定同位素', '15N 14N 是稳定同位素');
has(MESELSON_STAHL.principle.isotopes, '相对原子质量不同', '相对原子质量不同');
has(MESELSON_STAHL.principle.isotopes, '密度大', '15N DNA 密度大');
eq(MESELSON_STAHL.steps.length, 3, '三步流程');
has(MESELSON_STAHL.steps[0], '15NH4Cl', '15NH4Cl 培养');
has(MESELSON_STAHL.steps[1], '14NH4Cl', '转到 14NH4Cl');
eq(MESELSON_STAHL.results.length, 3, '三阶段结果');
has(MESELSON_STAHL.results[0].bands, '位置靠近试管的底部', '亲代带在底部');
has(MESELSON_STAHL.results[1].bands, '位置居中', '第一代居中');
has(MESELSON_STAHL.results[2].bands, '出现两条带', '第二代两条带');
has(MESELSON_STAHL.results[2].identity, '14N/14N-DNA', '第二代含 14N/14N');
has(MESELSON_STAHL.conclusion, '半保留', '结论半保留');
has(MESELSON_STAHL.keyFinding, '排除了全保留复制', '第一代单带排除全保留');
eq(MESELSON_STAHL.predictions.ifSemiconservative.length, 4, '半保留预测四代');
eq(MESELSON_STAHL.predictions.ifConservative.length, 4, '全保留预测四代');
has(MESELSON_STAHL.predictions.ifSemiconservative[2].expect, '1 : 1', '半保留第二代中轻 1:1');
has(MESELSON_STAHL.predictions.ifConservative[2].expect, '1 : 3', '全保留第二代重轻 1:3');

/* ═══════ 26. 复制过程 ═══════ */
has(REPLICATION_PROCESS.def, '以亲代 DNA 为模板合成子代 DNA', '复制定义');
has(REPLICATION_PROCESS.when, '细胞分裂前的间期', '复制在间期');
eq(REPLICATION_PROCESS.steps.length, 3, '复制三步');
has(REPLICATION_PROCESS.steps[0].what, '解旋酶', '解旋酶解旋');
has(REPLICATION_PROCESS.steps[0].what, '在细胞提供的能量的驱动下', '解旋需能量');
has(REPLICATION_PROCESS.steps[1].what, 'DNA 聚合酶', 'DNA 聚合酶合成子链');
has(REPLICATION_PROCESS.steps[1].what, '游离的 4 种脱氧核苷酸为原料', '四种脱氧核苷酸为原料');
has(REPLICATION_PROCESS.steps[2].what, '盘绕成双螺旋结构', '盘绕成双螺旋');
eq(REPLICATION_PROCESS.conditions.count, '四个：模板、原料、能量、酶', '四个基本条件');
has(REPLICATION_PROCESS.conditions.template, '亲代 DNA 的两条链', '模板是两条链');
has(REPLICATION_PROCESS.conditions.material, '4 种脱氧核苷酸', '原料四种脱氧核苷酸');
has(REPLICATION_PROCESS.conditions.energy, 'ATP', '能量是 ATP');
has(REPLICATION_PROCESS.conditions.enzyme, '解旋酶', '酶含解旋酶');
has(REPLICATION_PROCESS.features[0], '边解旋边复制', '边解旋边复制');
has(REPLICATION_PROCESS.accuracy, '精确的模板', '双螺旋提供精确模板');
has(REPLICATION_PROCESS.meaning, '保持了遗传信息的连续性', '复制保持连续性');

/* ═══════ 27. 第3节练习 ═══════ */
eq(EXERCISE_3.concept.length, 4, '第3节概念检测四题');
eq(EXERCISE_3.concept[0].answer, false, '1(1) 判断为错');
eq(EXERCISE_3.concept[1].answer, false, '1(2) 判断为错');
has(EXERCISE_3.concept[1].why, '间期', '1(2) 复制在间期');
eq(EXERCISE_3.concept[2].answer, '碱基互补配对原则保证了复制的准确性', '第2题答案');
has(EXERCISE_3.concept[2].options[0].why, '线粒体和叶绿体', 'A 项错因');
has(EXERCISE_3.concept[2].options[3].why, 'DNA 聚合酶', 'D 项错因');
eq(EXERCISE_3.concept[3].answer, '含有 15N 的大肠杆菌占全部大肠杆菌的比例为 1/4', '第3题答案');
has(EXERCISE_3.concept[3].derive, '2^3 = 8', '第3题推导');
eq(EXERCISE_3.extension.length, 3, '第3节拓展应用三题');
has(EXERCISE_3.extension[0].a, '约产生 3 个错误', '31.6 亿 → 约 3 个错误');
has(EXERCISE_3.extension[1].a, '多个复制起点', '多起点复制');
has(EXERCISE_3.extension[2].a, '21 天', '单起点需约 21 天');

/* ═══════ 28. 第4节问题探讨 ═══════ */
has(GENE_OPENING.case, '转基因鲤鱼', '转基因鲤鱼');
has(GENE_OPENING.fact, '必须整合到受体细胞的 DNA 上', '外源基因须整合');
eq(GENE_OPENING.questions.length, 2, '第4节问题探讨两问');
eq(GENE_OPENING.focus.length, 3, '第4节聚焦三点');

/* ═══════ 29. 基因与 DNA 三则资料 ═══════ */
has(GENE_EVIDENCE.data1.dna, '4.7×10^6 个碱基对', '大肠杆菌 4.7e6 碱基对');
has(GENE_EVIDENCE.data1.genes, '4.4×10^3 个基因', '大肠杆菌 4.4e3 个基因');
has(GENE_EVIDENCE.data1.avgLength, '1×10^3 个碱基对', '平均基因长 1e3 碱基对');
has(GENE_EVIDENCE.data2.phenomenon, '5.17×10^3 个碱基对', 'GFP 基因 5.17e3 碱基对');
has(GENE_EVIDENCE.data2.experiment, '转基因鼠', '转基因鼠发光');
has(GENE_EVIDENCE.data3.total, '31.6 亿个碱基对', '人类基因组 31.6 亿碱基对');
has(GENE_EVIDENCE.data3.geneRatio, '不超过 2%', '基因碱基不超 2%');
has(GENE_EVIDENCE.data3.chromosomes, '24 条染色体', '24 条染色体');
has(GENE_EVIDENCE.data3.chromosomes, '22 条常染色体 + X + Y', '22 常 + X + Y');
eq(GENE_EVIDENCE.discussion.length, 3, '资料讨论三问');
has(GENE_EVIDENCE.discussion[2].a, '有遗传效应的 DNA 片段', '基因定义');
has(GENE_EVIDENCE.schrodinger.book, '《生命是什么》', '薛定谔《生命是什么》');
has(GENE_EVIDENCE.schrodinger.contribution, '第一个把遗传物质设定为一种信息分子', '薛定谔信息分子');

/* ═══════ 30. 多样性与特异性 ═══════ */
has(DIVERSITY_SPECIFICITY.calculation.premise, '4 种基因', '1 个碱基对 4 种');
has(DIVERSITY_SPECIFICITY.calculation.premise, '16（即 4×4）种基因', '2 个碱基对 16 种');
has(DIVERSITY_SPECIFICITY.calculation.premise, '64（即 4×4×4）种基因', '3 个碱基对 64 种');
has(DIVERSITY_SPECIFICITY.calculation.hundred, '4^100', '100 个碱基对 4^100');
has(DIVERSITY_SPECIFICITY.calculation.caveat, '从来不曾出现在生物体内', '4^n 只是假设');
has(DIVERSITY_SPECIFICITY.conclusion, '遗传信息蕴藏在 4 种碱基的排列顺序之中', '信息在排列顺序中');
has(DIVERSITY_SPECIFICITY.conclusion, 'DNA 的多样性和特异性是生物体多样性和特异性的物质基础', '多样特异是物质基础');
has(DIVERSITY_SPECIFICITY.diversity, '千变万化', '多样性来自千变万化');
has(DIVERSITY_SPECIFICITY.specificity, '特定的排列顺序', '特异性来自特定顺序');
has(DIVERSITY_SPECIFICITY.why, '从头至尾没有变化', '骨架从头到尾不变');
has(DIVERSITY_SPECIFICITY.analogy, '7 种音符', '音符类比');
has(DIVERSITY_SPECIFICITY.analogy, '26 个英文字母', '字母类比');
has(DIVERSITY_SPECIFICITY.geneDef.main, '基因通常是有遗传效应的 DNA 片段', '基因定义含「通常」');
has(DIVERSITY_SPECIFICITY.geneDef.rnaVirus, '有遗传效应的 RNA 片段', 'RNA 病毒的基因');
has(DIVERSITY_SPECIFICITY.geneDef.rnaVirus, '人类免疫缺陷病毒', 'HIV');
eq(DIVERSITY_SPECIFICITY.discussion.length, 3, '多样性讨论三问');

/* ═══════ 31. 第4节练习 ═══════ */
eq(EXERCISE_4.concept.length, 2, '第4节概念检测两题');
eq(EXERCISE_4.concept[0].answer, '农杆菌和番薯的基因都是 4 种碱基对的随机排列', '第1题选错误项');
eq(EXERCISE_4.concept[0].options.filter(o => o.correct).length, 3, '第1题三个正确表述');
has(EXERCISE_4.concept[0].options[1].why, '不是「随机排列」', 'B 项错因一');
has(EXERCISE_4.concept[0].options[1].why, '脱氧核苷酸', 'B 项错因二');
has(EXERCISE_4.concept[1].a, '染色体 > DNA > 基因', '三者关系式');
eq(EXERCISE_4.extension.length, 2, '第4节拓展应用两题');
has(EXERCISE_4.extension[0].a, 'DNA 指纹技术', '山羊肉检测方法');
has(EXERCISE_4.extension[1].a, '同卵双胞胎', '人脸识别需注意同卵双胞胎');

/* ═══════ 32. 单细胞基因组测序 ═══════ */
has(SINGLE_CELL_SEQ.milestone, '2014 年 11 月', '2014 年 11 月');
has(SINGLE_CELL_SEQ.milestone, '北京大学第三医院', '北医三院');
has(SINGLE_CELL_SEQ.logic, '患病概率是 50%', '常显遗传 50% 概率');
has(SINGLE_CELL_SEQ.logic, '极体', '极体测序');
has(SINGLE_CELL_SEQ.logic, '初级卵母细胞经过减数分裂', '初级卵母细胞减数分裂');
has(SINGLE_CELL_SEQ.difficulty, '皮克', '皮克级痕量');
eq(SINGLE_CELL_SEQ.applications.length, 2, '两项应用');

/* ═══════ 33. 测序工程师 ═══════ */
has(CAREER.employer, '医学分析和鉴定中心', '就业单位');
has(CAREER.duty, '测定其 DNA 或 RNA 的碱基序列', '职责是测序');
has(CAREER.education, '基因组学、分子生物学、遗传学或生物信息学', '相关专业');

/* ═══════ 34. 本章骨架 ═══════ */
eq(GENE_SKELETON.mainLines.length, 4, '四条主线对应四节');
has(GENE_SKELETON.mainLines[0].content, '减法原理', '主线1 含减法原理');
has(GENE_SKELETON.mainLines[1].content, '查哥夫', '主线2 含查哥夫');
has(GENE_SKELETON.mainLines[2].content, '梅塞尔森', '主线3 含梅塞尔森');
has(GENE_SKELETON.mainLines[3].content, '2%', '主线4 含 2%');
has(GENE_SKELETON.threeWhys.storeInfo, '4^n', '为什么能储存信息');
has(GENE_SKELETON.threeWhys.stable, '碱基互补配对', '为什么能稳定遗传');
has(GENE_SKELETON.threeWhys.mutate, '10^9', '为什么能变异');
has(GENE_SKELETON.methods.subtraction.statement, '减法原理', '方法论1 减法原理');
has(GENE_SKELETON.methods.isotope.statement, '同位素标记', '方法论2 同位素标记');
has(GENE_SKELETON.methods.isotope.why, 'S 只在蛋白质中', '为什么选 S 和 P');
has(GENE_SKELETON.methods.hypothesisDeductive.statement, '假说—演绎法', '方法论3 假说演绎');
has(GENE_SKELETON.methods.crossDiscipline.statement, '跨学科合作', '方法论4 跨学科');
has(GENE_SKELETON.links.ch2, '第2章', '与第2章的联系');
has(GENE_SKELETON.links.ch4, '转录', '与第4章的联系');

/* ═══════ 35. 本章小结（逐字） ═══════ */
eq(GENE_SKELETON.summaryPoints.length, 5, '本章小结五条');
has(GENE_SKELETON.summaryPoints[0], '亲代的遗传信息是通过 DNA 遗传给子代的', '小结1 前半');
has(GENE_SKELETON.summaryPoints[0], 'DNA 是主要的遗传物质', '小结1 后半');
has(GENE_SKELETON.summaryPoints[1], '按反向平行方式盘旋成双螺旋结构', '小结2 反向平行');
has(GENE_SKELETON.summaryPoints[1], '脱氧核糖和磷酸交替连接', '小结2 糖磷酸交替');
has(GENE_SKELETON.summaryPoints[1], '按照碱基互补配对原则连接成碱基对', '小结2 碱基配对');
has(GENE_SKELETON.summaryPoints[2], '为复制提供了精确的模板', '小结3 精确模板');
has(GENE_SKELETON.summaryPoints[2], '都保留了原来 DNA 分子中的一条链', '小结3 半保留');
has(GENE_SKELETON.summaryPoints[3], '碱基的排列顺序却是千变万化的', '小结4 排列顺序可变');
has(GENE_SKELETON.summaryPoints[3], '构成了每个 DNA 分子的特异性', '小结4 特异性');
has(GENE_SKELETON.summaryPoints[4], '对绝大多数生物来说', '小结5 绝大多数');
has(GENE_SKELETON.summaryPoints[4], '基因是有遗传效应的 DNA 片段', '小结5 基因定义');
eq(GENE_SKELETON.goals.length, 4, '发展目标四条');
has(GENE_SKELETON.goals[0], '肺炎链球菌的转化实验', '目标1 含转化实验');
has(GENE_SKELETON.goals[0], '假说—演绎法', '目标1 含假说演绎');
has(GENE_SKELETON.goals[1], '结构与功能相适应', '目标2 结构与功能');
has(GENE_SKELETON.goals[2], '同位素标记', '目标3 同位素标记');
has(GENE_SKELETON.goals[3], '多学科交叉渗透', '目标4 多学科交叉');

/* ═══════ 36. 复习与提高 ═══════ */
eq(REVIEW_3.choice.length, 4, '复习与提高四道选择题');
eq(REVIEW_3.choice[0].answer, '设法分别研究 DNA 和蛋白质各自的效应', '选择题1 答案');
eq(REVIEW_3.choice[0].options.filter(o => o.correct).length, 1, '选择题1 单一正确项');
has(REVIEW_3.choice[0].why, '只有赫尔希和蔡斯用了同位素标记', '选择题1 D 项错因');
eq(REVIEW_3.choice[1].answer, '氨基酸原料和酶来自细菌', '选择题2 答案');
eq(REVIEW_3.choice[2].answer, '能检测到 TMV 的 RNA 和蛋白质', '选择题3 答案');
eq(REVIEW_3.choice[3].answer, 'DNA 的碱基对有很多种不同的排列顺序', '选择题4 答案');
has(REVIEW_3.choice[3].why, '只有 4 种碱基本身不构成多样性', '选择题4 理由');
eq(REVIEW_3.nonChoice.length, 2, '复习与提高两道非选择题');
has(REVIEW_3.nonChoice[0].sub[0].a, '杂合双链区越多', '非选择题1 答案');
has(REVIEW_3.nonChoice[1].sub[0].a, '多样性和特异性', '非选择题2(1)');
has(REVIEW_3.nonChoice[1].sub[1].a, '同一个受精卵', '非选择题2(2) 有丝分裂');
has(REVIEW_3.nonChoice[1].sub[2].a, '共同的起源', '非选择题2(3) 共同起源');
ok(REVIEW_3.nonChoice[1].caveat.length > 0, '非选择题2 表格缺失已标 caveat');

/* ═══════ 37. 易错题自检 ═══════ */
ok(TRAPS.length >= 70, `易错题数量够（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => t.why && t.why.length > 10), '每题理由都够充分');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每题都有布尔答案');
const dupQ = TRAPS.map(t => t.q).filter((q, i, a) => a.indexOf(q) !== i);
eq(dupQ.length, 0, `无重复题干${dupQ.length ? '：' + dupQ[0] : ''}`);
const falseCount = TRAPS.filter(t => t.answer === false).length;
ok(falseCount >= 25, `错误命题够多（实际 ${falseCount}）`);
const trueCount = TRAPS.filter(t => t.answer === true).length;
ok(trueCount >= 25, `正确命题也够多（实际 ${trueCount}）`);
/* 不得出现「教材原文如此」这类空理由 */
const emptyWhy = TRAPS.filter(t => /^正确。教材原文(如此|数据)$/.test(t.why.trim()));
eq(emptyWhy.length, 0, `无空理由${emptyWhy.length ? '：' + emptyWhy[0].q : ''}`);

/* ═══════ 38. trapOf 三段式 ═══════ */
ok(trapOf('DNA 是由两条单链组成的，这两条链按反向平行方式盘旋成双螺旋结构。') !== null, 'trapOf 精确命中');
ok(trapOf('所有生物的遗传物质都是 DNA。') !== null, 'trapOf 包含命中');
ok(trapOf('完全不相干的一句话') === null, 'trapOf 未命中返回 null');
const t1 = trapOf('所有生物的遗传物质都是 DNA。');
eq(t1.answer, false, '所有生物遗传物质都是 DNA → 错');
const t2 = trapOf('S 型肺炎链球菌有荚膜，菌落表面光滑，有致病性。');
eq(t2.answer, true, 'S 型有荚膜有致病性 → 对');
const t3 = trapOf('艾弗里实验的基本思路是加法原理。');
eq(t3.answer, false, '艾弗里用加法原理 → 错');

/* ═══════ 39. 交叉一致性 ═══════ */
/* ① 半保留与全保留在第一代必须可区分 */
ok(semiconservativeBandsOf(1).中带 > 0 && conservativeBandsOf(1).中带 === 0,
  '第一代中带的有无是两种假说的分界');
/* ② 半保留各代 DNA 总数符合 2^n */
for (let n = 0; n <= 5; n++) {
  eq(semiconservativeBandsOf(n).DNA分子数, Math.pow(2, n), `半保留第 ${n} 代 DNA 数 = 2^${n}`);
  eq(conservativeBandsOf(n).DNA分子数, Math.pow(2, n), `全保留第 ${n} 代 DNA 数 = 2^${n}`);
}
/* ③ 中带 + 轻带 = 总数（n ≥ 1） */
for (let n = 1; n <= 5; n++) {
  const r = semiconservativeBandsOf(n);
  eq(r.中带 + r.轻带 + r.重带, r.DNA分子数, `第 ${n} 代条带分子数之和 = 总数`);
}
/* ④ 教材第3题数据：分裂 3 次 1/4 */
eq(semiconservativeBandsOf(3).含15N比例, 0.25, '教材第3题 1/4 对得上');
/* ⑤ 大肠杆菌基因总长应接近但小于 DNA 总长 */
const geneTotal = 4.4e3 * 1e3;
const dnaTotal = 4.7e6;
ok(geneTotal < dnaTotal, '大肠杆菌基因总碱基对小于 DNA 总碱基对');
ok(geneTotal / dnaTotal > 0.9, '大肠杆菌基因总长占 DNA 总长九成以上');
/* ⑥ 人类基因组：31.6 亿 × 2% 与 4.4e3×1e3 数量级对照 */
ok(3.16e9 * 0.02 > 1e7, '人类基因碱基总量超过千万级');
/* ⑦ 互补链与模板链碱基数相同 */
eq(baseCountOf(baseComplementOf('GATACC')).总数, baseCountOf('GATACC').总数, '互补链长度与模板链相同');
/* ⑧ 双链 (A+G)/(T+C) 对任意序列都等于 1 */
['AATTGGCC', 'ATGCATGC', 'AAAA', 'GGGG', 'ACGT', 'AACCGGTT'].forEach(s => {
  eq(doubleStrandOf(s)['(A+G)/(T+C)'], 1, `${s} 双链比值恒为 1`);
});

/* ═══════ 汇总 ═══════ */
console.log(`\n✅ 断言 ${pass + fail} 条，通过 ${pass}，失败 ${fail}`);
if (fail) {
  console.log('\n失败明细：');
  fails.forEach((m, i) => console.log(`${i + 1}. ${m}`));
  process.exit(1);
}
