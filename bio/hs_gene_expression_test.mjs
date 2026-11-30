/**
 * bio/hs_gene_expression_test.mjs
 * 高中必修2 第4章 基因的表达 —— 全量断言
 */
import {
  CHAPTER_OPENING,
  SYNTHESIS_OPENING,
  TRANSCRIPTION,
  TRANSLATION,
  CENTRAL_DOGMA,
  EXERCISE_1,
  CODE_BREAKING,
  EXPRESSION_OPENING,
  GENE_TO_TRAIT,
  SELECTIVE_EXPRESSION,
  EPIGENETICS,
  COMPLEXITY,
  EXERCISE_2,
  GENE_ENGINEERING,
  CODON_TABLE,
  AA_NAME,
  START_CODONS,
  START_CODONS_PROKARYOTE,
  STOP_CODONS,
  EXPRESSION_SKELETON,
  REVIEW_4,
  TRAPS,
  transcribeOf,
  reverseTranscribeOf,
  codonsOf,
  anticodonOf,
  translateOf,
  baseCountForAminoAcids,
  codonCombinationsOf,
  expressesIn,
  isEpigenetic,
  flowAllowed,
  trapOf,
} from './hs_gene_expression.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(cond, msg) { if (cond) { pass++; } else { fail++; fails.push(msg); } }
function eq(a, b, msg) {
  if (a === b) { pass++; }
  else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) { ok(String(str).includes(sub), `${msg}（应含「${sub}」）`); }
function hasNot(str, sub, msg) { ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`); }
function section(t) { /* 仅用于阅读 */ }

/* ══════════ 1. 章首页 ══════════ */
section('章首页');
has(CHAPTER_OPENING.case, '苏云金杆菌抗虫蛋白基因', '章首案例是 Bt 抗虫棉');
has(CHAPTER_OPENING.case, '转入的是基因，得到的却是蛋白质', '章首设问');
has(CHAPTER_OPENING.answer, '基因可以控制蛋白质的合成', '章首答案');
has(CHAPTER_OPENING.poem, '从信息到物质，从蓝图到现实', '章首诗');

/* ══════════ 2. 第1节 问题探讨 ══════════ */
section('第1节问题探讨');
has(SYNTHESIS_OPENING.scene, '侏罗纪公园', '恐龙复活');
has(SYNTHESIS_OPENING.given, '琥珀中的昆虫体内提取出了 DNA', '琥珀取 DNA');
has(SYNTHESIS_OPENING.whyRNA.location, 'DNA 主要存在于细胞核中，而蛋白质的合成是在细胞质中进行的', 'DNA 在核、蛋白质在质');
has(SYNTHESIS_OPENING.whyRNA.messenger, '在 DNA 和蛋白质之间，还有一种中间物质充当信使', '中间信使');
has(SYNTHESIS_OPENING.whyRNA.messenger, '它就是 RNA', '信使是 RNA');

section('RNA 与 DNA 三处区别');
eq(SYNTHESIS_OPENING.rnaVsDna.sugar, 'RNA 与 DNA 的不同之处在于，它的五碳糖是核糖而不是脱氧核糖', '核糖 vs 脱氧核糖（逐字）');
has(SYNTHESIS_OPENING.rnaVsDna.base, '碱基组成中没有 T（胸腺嘧啶），而替换成 U（尿嘧啶）', 'U 替 T');
has(SYNTHESIS_OPENING.rnaVsDna.strand, 'RNA 一般是单链，而且比 DNA 短', '单链较短');
has(SYNTHESIS_OPENING.rnaVsDna.strand, '能够通过核孔，从细胞核转移到细胞质中', '能过核孔');

section('三种 RNA');
eq(SYNTHESIS_OPENING.threeRNA.length, 3, '三种 RNA');
eq(SYNTHESIS_OPENING.threeRNA[0].abbr, 'mRNA', '第一种是 mRNA');
eq(SYNTHESIS_OPENING.threeRNA[1].abbr, 'tRNA', '第二种是 tRNA');
eq(SYNTHESIS_OPENING.threeRNA[2].abbr, 'rRNA', '第三种是 rRNA');
eq(SYNTHESIS_OPENING.threeRNA[0].cn, '信使 RNA', 'mRNA 中文名');
eq(SYNTHESIS_OPENING.threeRNA[1].cn, '转运 RNA', 'tRNA 中文名');
eq(SYNTHESIS_OPENING.threeRNA[2].cn, '核糖体 RNA', 'rRNA 中文名');
has(SYNTHESIS_OPENING.threeRNA[1].role, '搬运工', 'tRNA 是搬运工');
has(SYNTHESIS_OPENING.threeRNA[1].note, '每种 tRNA 只能识别并转运一种氨基酸', 'tRNA 专一性');
has(SYNTHESIS_OPENING.threeRNA[2].note, '这两种 RNA 本身不会翻译为蛋白质', 'tRNA/rRNA 不翻译');
eq(SYNTHESIS_OPENING.focus.length, 3, '本节聚焦三条');

/* ══════════ 3. 转录 ══════════ */
section('转录');
eq(TRANSCRIPTION.def,
  'RNA 是在细胞核中，通过 RNA 聚合酶以 DNA 的一条链为模板合成的，这一过程叫作转录（transcription）',
  '转录定义（逐字）');
eq(TRANSCRIPTION.steps.length, 4, '转录四步');
has(TRANSCRIPTION.steps[0].what, 'DNA 双链解开，DNA 双链的碱基得以暴露', '第1步解旋');
has(TRANSCRIPTION.steps[1].what, '游离的核糖核苷酸与 DNA 模板链上的碱基互补配对', '第2步配对');
has(TRANSCRIPTION.steps[1].what, 'RNA 聚合酶', '第2步 RNA 聚合酶');
has(TRANSCRIPTION.steps[2].what, '新结合的核糖核苷酸连接到正在合成的 mRNA 分子上', '第3步连接');
has(TRANSCRIPTION.steps[3].what, '合成的 mRNA 从 DNA 链上释放。而后，DNA 双螺旋恢复', '第4步释放与复原');
eq(TRANSCRIPTION.enzyme, 'RNA 聚合酶', '酶是 RNA 聚合酶');
has(TRANSCRIPTION.template, '一条链', '模板是一条链');
has(TRANSCRIPTION.material, '核糖核苷酸', '原料是核糖核苷酸');
has(TRANSCRIPTION.location, '细胞核', '场所细胞核');

section('转录与复制比较');
ok(TRANSCRIPTION.compareWithReplication.same.length >= 5, '共同点至少 5 条');
ok(TRANSCRIPTION.compareWithReplication.different.length >= 6, '不同点至少 6 条');
eq(TRANSCRIPTION.compareWithReplication.basePairing.replication, 'A—T、T—A、G—C、C—G', '复制的配对');
eq(TRANSCRIPTION.compareWithReplication.basePairing.transcription, 'A—U、T—A、G—C、C—G', '转录的配对');
has(TRANSCRIPTION.compareWithReplication.basePairing.key, '模板链上的 A，在复制中配 T，在转录中配 U', '关键差别');

section('转录讨论题');
eq(TRANSCRIPTION.discussion.length, 3, '三道讨论题');
has(TRANSCRIPTION.discussion[0].a, '碱基互补配对保证了 mRNA 的碱基序列与 DNA 模板链严格互补', '讨论1答案');
has(TRANSCRIPTION.discussion[1].a, '与非模板链（编码链）：碱基序列基本相同', '讨论2答案');
has(TRANSCRIPTION.discussion[2].a, '复制需要解旋酶和 DNA 聚合酶等，转录只需要 RNA 聚合酶', '讨论3答案');

/* ══════════ 4. 翻译 ══════════ */
section('翻译定义与实质');
eq(TRANSLATION.def,
  '游离在细胞质中的各种氨基酸，就以 mRNA 为模板合成具有一定氨基酸顺序的蛋白质，这一过程叫作翻译（translation）',
  '翻译定义（逐字）');
eq(TRANSLATION.essence, '翻译的实质是将 mRNA 的碱基序列翻译为蛋白质的氨基酸序列', '翻译实质（逐字）');
has(TRANSLATION.analogy, '英汉词典', '类比查词典');

section('4/16/64 推算');
has(TRANSLATION.reasoning.premise, '组成蛋白质的氨基酸有 21 种', '21 种氨基酸');
has(TRANSLATION.reasoning.one, '4 种碱基只能决定 4 种氨基酸，这显然是不够的', '1 个碱基 → 4 种不够');
has(TRANSLATION.reasoning.two, '16（即 4²）种氨基酸，还是不够', '2 个碱基 → 16 种不够');
has(TRANSLATION.reasoning.three, '64（即 4³）种氨基酸', '3 个碱基 → 64 种够');
has(TRANSLATION.reasoning.caveat, '上述推测只是破解遗传密码过程中的一步', '推测只是第一步');
eq(codonCombinationsOf(1), 4, '4^1 = 4');
eq(codonCombinationsOf(2), 16, '4^2 = 16');
eq(codonCombinationsOf(3), 64, '4^3 = 64');
eq(codonCombinationsOf(4), 256, '4^4 = 256');
ok(codonCombinationsOf(2) < 21, '2 个碱基不够编 21 种');
ok(codonCombinationsOf(3) > 21, '3 个碱基够编 21 种');

section('密码子');
eq(TRANSLATION.codon.def, 'mRNA 上 3 个相邻的碱基决定 1 个氨基酸。每 3 个这样的碱基叫作 1 个密码子', '密码子定义（逐字）');
has(TRANSLATION.codon.count, '64 个密码子', '64 个密码子');
has(TRANSLATION.codon.start, 'AUG', '起始密码子 AUG');
has(TRANSLATION.codon.start, 'GUG 也可以作起始密码子', '原核 GUG 也可起始');
has(TRANSLATION.codon.stop, 'UAA、UAG、UGA', '三个终止密码子');
has(TRANSLATION.codon.special, 'UGA 可以编码硒代半胱氨酸', 'UGA 特例');

section('密码子两个特点');
eq(TRANSLATION.features.degeneracy.name, '密码子的简并', '简并名称');
has(TRANSLATION.features.degeneracy.def, '绝大多数氨基酸都有几个密码子', '简并定义');
has(TRANSLATION.features.degeneracy.answer, '降低了突变对生物体的危害', '简并意义');
eq(TRANSLATION.features.universality.name, '密码子的通用性', '通用性名称');
has(TRANSLATION.features.universality.fact, '几乎所有的生物体都共用上述密码子表', '通用性事实');
has(TRANSLATION.features.universality.answer, '共同的起源', '通用性推论');

section('tRNA');
has(TRANSLATION.tRNA.specificity, '每种 tRNA 只能识别并转运一种氨基酸', 'tRNA 专一');
has(TRANSLATION.tRNA.structure, '三叶草的叶形', '三叶草结构');
has(TRANSLATION.tRNA.structure, '一端是携带氨基酸的部位，另一端有 3 个相邻的碱基', '两端分工');
eq(TRANSLATION.tRNA.anticodon,
  '每个 tRNA 的这 3 个碱基可以与 mRNA 上的密码子互补配对，叫作反密码子', '反密码子定义（逐字）');
has(TRANSLATION.tRNA.countNote, 'tRNA 有 61 种', '61 种 tRNA');

section('翻译五步');
eq(TRANSLATION.process.sites, '核糖体与 mRNA 的结合部位会形成 2 个 tRNA 的结合位点', '2 个 tRNA 位点（逐字）');
eq(TRANSLATION.process.steps.length, 5, '翻译五步');
has(TRANSLATION.process.steps[0].what, 'mRNA 进入细胞质，与核糖体结合', '第1步');
has(TRANSLATION.process.steps[1].what, '携带甲硫氨酸的 tRNA', '第2步甲硫氨酸');
has(TRANSLATION.process.steps[1].what, '位点 1', '第2步进位点1');
has(TRANSLATION.process.steps[3].what, '甲硫氨酸与这个氨基酸形成肽键', '第4步成肽键');
has(TRANSLATION.process.steps[4].what, '核糖体沿 mRNA 移动', '第5步核糖体移动');
has(TRANSLATION.process.terminate, '终止密码子', '终止密码子');
has(TRANSLATION.process.fold, '盘曲折叠成具有特定空间结构和功能的蛋白质分子', '折叠成功能蛋白');
has(TRANSLATION.process.direction, '沿着 mRNA 移动', '核糖体沿 mRNA 移动');

section('多聚核糖体');
has(TRANSLATION.polyribosome.fact, 'mRNA 分子上可以相继结合多个核糖体，同时进行多条肽链的合成', '多聚核糖体事实');
has(TRANSLATION.polyribosome.fact, '少量的 mRNA 分子就可以迅速合成大量的蛋白质', '多聚核糖体意义');
has(TRANSLATION.polyribosome.key, '合成的是同一种肽链', '多条肽链同种');

/* ══════════ 5. 中心法则 ══════════ */
section('中心法则');
has(CENTRAL_DOGMA.when, '1957 年', '克里克 1957');
has(CENTRAL_DOGMA.timing, '在蛋白质的合成过程完全弄清楚之前', '提出时机');
has(CENTRAL_DOGMA.original, '遗传信息可以从 DNA 流向 DNA', '原始内容 DNA→DNA');
has(CENTRAL_DOGMA.original, '也可以从 DNA 流向 RNA，进而流向蛋白质', '原始内容 DNA→RNA→蛋白质');
has(CENTRAL_DOGMA.supplement, '少数生物（如一些 RNA 病毒）', '补充的对象');
has(CENTRAL_DOGMA.supplement, '从 RNA 流向 RNA 以及从 RNA 流向 DNA', '补充的两条路径');
eq(CENTRAL_DOGMA.flows.length, 5, '五条信息流');
const flowNames = CENTRAL_DOGMA.flows.map(f => f.name);
ok(flowNames.includes('DNA 的复制'), '有 DNA 复制');
ok(flowNames.includes('转录'), '有转录');
ok(flowNames.includes('翻译'), '有翻译');
ok(flowNames.includes('RNA 的复制'), '有 RNA 复制');
ok(flowNames.includes('逆转录'), '有逆转录');
has(CENTRAL_DOGMA.forbidden, '遗传信息不能从蛋白质流向蛋白质', '蛋白质→蛋白质禁止');
has(CENTRAL_DOGMA.unity, '生命是物质、能量和信息的统一体', '三者统一体（逐字）');
has(CENTRAL_DOGMA.diagramNote, '虚线表示少数生物的遗传信息的流向', '虚线含义');

section('flowAllowed 判定');
eq(flowAllowed('DNA', 'DNA').allowed, true, 'DNA→DNA 允许');
eq(flowAllowed('DNA', 'RNA').allowed, true, 'DNA→RNA 允许');
eq(flowAllowed('RNA', 'RNA').allowed, true, 'RNA→RNA 允许');
eq(flowAllowed('RNA', 'DNA').allowed, true, 'RNA→DNA 允许');
eq(flowAllowed('RNA', '蛋白质').allowed, true, 'RNA→蛋白质 允许');
eq(flowAllowed('蛋白质', 'DNA').allowed, false, '蛋白质→DNA 禁止');
eq(flowAllowed('蛋白质', 'RNA').allowed, false, '蛋白质→RNA 禁止');
eq(flowAllowed('蛋白质', '蛋白质').allowed, false, '蛋白质→蛋白质 禁止');
eq(flowAllowed('DNA', '蛋白质').allowed, false, 'DNA→蛋白质 禁止（必须先转录）');
has(flowAllowed('蛋白质', 'DNA').why, '不能从蛋白质流向核酸', '禁止理由');
has(flowAllowed('DNA', '蛋白质').why, '必须先转录成 RNA', 'DNA→蛋白质 的理由');

/* ══════════ 6. 第1节练习 ══════════ */
section('第1节练习');
eq(EXERCISE_1.concept.length, 3, '概念检测 3 题');
eq(EXERCISE_1.concept[0].answer, false, '1(1) 错');
has(EXERCISE_1.concept[0].why, '与 mRNA 序列基本相同的是另一条链（非模板链/编码链）', '1(1) 理由');
eq(EXERCISE_1.concept[1].answer, false, '1(2) 错');
has(EXERCISE_1.concept[1].why, '甲硫氨酸 AUG、色氨酸 UGG', '1(2) 反例');
eq(EXERCISE_1.concept[2].answer, 'mRNA 上 3 个相邻的碱基', '密码子定义选 D');
eq(EXERCISE_1.concept[2].options.length, 4, '四个选项');
eq(EXERCISE_1.concept[2].options.filter(o => o.correct).length, 1, '唯一正确选项');
eq(EXERCISE_1.extension.length, 1, '拓展应用 1 题');
eq(EXERCISE_1.extension[0].table.length, 3, '三种抗菌药物');
has(EXERCISE_1.extension[0].table[0].mechanism, '抑制肽链的延伸', '红霉素机制');
has(EXERCISE_1.extension[0].table[1].mechanism, '抑制细菌 DNA 的复制', '环丙沙星机制');
has(EXERCISE_1.extension[0].table[2].mechanism, '抑制细菌 RNA 聚合酶的活性', '利福平机制');

/* ══════════ 7. 遗传密码的破译 ══════════ */
section('遗传密码的破译');
eq(CODE_BREAKING.questions.length, 3, '三个问题');
has(CODE_BREAKING.premise, '不能只靠理论推导，必须拿出实验证据', '必须实验证据');
has(CODE_BREAKING.crick.when, '1961 年', '克里克 1961');
has(CODE_BREAKING.crick.material, 'T4 噬菌体', 'T4 噬菌体');
has(CODE_BREAKING.crick.finding, '增加或删除 1 个或 2 个碱基，无法产生具有正常功能的蛋白质', '加1或2个失活');
has(CODE_BREAKING.crick.finding, '当增加或删除 3 个碱基时，却合成了具有正常功能的蛋白质', '加3个恢复');
has(CODE_BREAKING.crick.conclusion, '第一个用实验证明遗传密码中 3 个碱基编码 1 个氨基酸', '克里克第一人');
has(CODE_BREAKING.crick.extra, '从一个固定的起点开始，以非重叠的方式阅读，密码子之间没有分隔符', '三点特征');
has(CODE_BREAKING.crick.limit, '无法说明由 3 个碱基排列成的 1 个密码子对应的究竟是哪一个氨基酸', '克里克的局限');

has(CODE_BREAKING.nirenberg.who, '尼伦伯格（M. W. Nirenberg，1927—2010）', '尼伦伯格生卒');
has(CODE_BREAKING.nirenberg.who, '马太（J. H. Matthaei，1929—）', '马太生卒');
has(CODE_BREAKING.nirenberg.setup, '除去了 DNA 和 mRNA 的细胞提取液', '去 DNA/mRNA 的提取液');
has(CODE_BREAKING.nirenberg.setup, '人工合成的 RNA 多聚尿嘧啶核苷酸', '多聚 U');
has(CODE_BREAKING.nirenberg.result, '加入苯丙氨酸的试管中出现了多聚苯丙氨酸的肽链', '多聚苯丙氨酸');
has(CODE_BREAKING.nirenberg.conclusion, '与苯丙氨酸对应的密码子应该是 UUU', 'UUU = 苯丙氨酸');
has(CODE_BREAKING.nirenberg.conclusion, '第一个密码子被破译了', '第一个被破译');
has(CODE_BREAKING.aftermath, '破译了全部 64 个密码子', '破译全部 64 个');
has(CODE_BREAKING.unity, '共同的起源', '共同起源');

/* ══════════ 8. 第2节 问题探讨 ══════════ */
section('第2节问题探讨');
has(EXPRESSION_OPENING.scene, '水毛茛', '水毛茛');
has(EXPRESSION_OPENING.scene, '裸露在空气中的叶和浸在水中的叶', '两种叶形');
eq(EXPRESSION_OPENING.questions.length, 2, '两个问题');
has(EXPRESSION_OPENING.questions[0].a, '基因组成相同', '两型叶基因相同');
has(EXPRESSION_OPENING.questions[1].a, '由环境因素', '差异由环境');
eq(EXPRESSION_OPENING.focus.length, 4, '本节聚焦四条');

/* ══════════ 9. 基因 → 性状两条路径 ══════════ */
section('间接控制：酶路径');
eq(GENE_TO_TRAIT.indirect.name, '基因通过控制酶的合成来控制代谢过程，进而控制生物体的性状', '间接控制定义（逐字）');
has(GENE_TO_TRAIT.indirect.case1.mechanism[0], '皱粒豌豆的 DNA 中插入了一段外来 DNA 序列', '插入外来 DNA');
has(GENE_TO_TRAIT.indirect.case1.mechanism[0], '打乱了编码淀粉分支酶的基因', '打乱淀粉分支酶基因');
has(GENE_TO_TRAIT.indirect.case1.mechanism[1], '淀粉分支酶出现异常，活性大大降低', '酶活性降低');
has(GENE_TO_TRAIT.indirect.case1.mechanism[3], '淀粉在细胞中具有保留水分的作用', '淀粉保水');
has(GENE_TO_TRAIT.indirect.case1.mechanism[3], '淀粉含量低的豌豆由于失水而皱缩', '失水皱缩');
has(GENE_TO_TRAIT.indirect.case2.mechanism, '编码酪氨酸酶的基因异常', '白化病酪氨酸酶');
has(GENE_TO_TRAIT.indirect.case2.mechanism, '能将酪氨酸转变为黑色素', '酪氨酸→黑色素');
has(GENE_TO_TRAIT.indirect.case2.mechanism, '不能合成黑色素', '不能合成黑色素');

section('直接控制：结构路径');
eq(GENE_TO_TRAIT.direct.name, '基因还能通过控制蛋白质的结构直接控制生物体的性状', '直接控制定义（逐字）');
has(GENE_TO_TRAIT.direct.case.background, '北美白种人中常见的一种遗传病', '囊性纤维化背景');
has(GENE_TO_TRAIT.direct.case.mechanism[0], '编码 CFTR 蛋白（一种转运蛋白）的基因缺失了 3 个碱基', 'CFTR 缺 3 碱基');
has(GENE_TO_TRAIT.direct.case.mechanism[1], '第 508 位缺少苯丙氨酸', '第 508 位');
has(GENE_TO_TRAIT.direct.case.mechanism[2], 'CFTR 转运氯离子的功能出现异常', '氯离子转运异常');
has(GENE_TO_TRAIT.direct.case.mechanism[3], '支气管中黏液增多', '黏液增多');
has(GENE_TO_TRAIT.direct.case.key, '缺 3 个碱基 = 缺 1 个密码子 = 缺 1 个氨基酸', '3碱基=1密码子=1氨基酸');

section('两条路径对比');
has(GENE_TO_TRAIT.twoPaths.indirect, '基因 → 酶 → 代谢过程 → 性状', '间接路径');
has(GENE_TO_TRAIT.twoPaths.direct, '基因 → 蛋白质结构 → 性状', '直接路径');
has(GENE_TO_TRAIT.twoPaths.key, '基因都是通过蛋白质起作用的', '共同点');

/* ══════════ 10. 选择性表达 ══════════ */
section('三种细胞检测表');
eq(SELECTIVE_EXPRESSION.experiment.cells.length, 3, '三种细胞');
eq(SELECTIVE_EXPRESSION.experiment.items.length, 4, '四行检测');
eq(SELECTIVE_EXPRESSION.experiment.items[0].results.join(''), '+++', '三种细胞 DNA 都有三个基因');
eq(SELECTIVE_EXPRESSION.experiment.items[1].results.join(''), '+--', '只有输卵管有卵清蛋白 mRNA');
eq(SELECTIVE_EXPRESSION.experiment.items[2].results.join(''), '-+-', '只有红细胞有珠蛋白 mRNA');
eq(SELECTIVE_EXPRESSION.experiment.items[3].results.join(''), '--+', '只有胰岛有胰岛素 mRNA');
has(SELECTIVE_EXPRESSION.experiment.legend, '「+」表示检测发现相应的分子', '图例');
eq(SELECTIVE_EXPRESSION.experiment.questions.length, 2, '两个讨论题');

section('expressesIn 判定（9 格全对）');
eq(expressesIn('输卵管细胞', '卵清蛋白'), true, '输卵管 × 卵清蛋白 = 表达');
eq(expressesIn('输卵管细胞', '珠蛋白'), false, '输卵管 × 珠蛋白 = 不表达');
eq(expressesIn('输卵管细胞', '胰岛素'), false, '输卵管 × 胰岛素 = 不表达');
eq(expressesIn('红细胞', '卵清蛋白'), false, '红细胞 × 卵清蛋白 = 不表达');
eq(expressesIn('红细胞', '珠蛋白'), true, '红细胞 × 珠蛋白 = 表达');
eq(expressesIn('红细胞', '胰岛素'), false, '红细胞 × 胰岛素 = 不表达');
eq(expressesIn('胰岛细胞', '卵清蛋白'), false, '胰岛 × 卵清蛋白 = 不表达');
eq(expressesIn('胰岛细胞', '珠蛋白'), false, '胰岛 × 珠蛋白 = 不表达');
eq(expressesIn('胰岛细胞', '胰岛素'), true, '胰岛 × 胰岛素 = 表达');
eq(expressesIn('肝细胞', '卵清蛋白'), null, '未收录的细胞返回 null');
eq(expressesIn('输卵管细胞', '酪氨酸酶'), null, '未收录的基因返回 null');

section('两类基因');
has(SELECTIVE_EXPRESSION.twoKinds.housekeeping.what, '维持细胞基本生命活动所必需的', '管家基因作用');
ok(SELECTIVE_EXPRESSION.twoKinds.housekeeping.examples.includes('核糖体蛋白基因'), '管家基因例1');
ok(SELECTIVE_EXPRESSION.twoKinds.housekeeping.examples.includes('ATP 合成酶基因'), '管家基因例2');
ok(SELECTIVE_EXPRESSION.twoKinds.luxury.examples.includes('卵清蛋白基因'), '奢侈基因例1');
ok(SELECTIVE_EXPRESSION.twoKinds.luxury.examples.includes('胰岛素基因'), '奢侈基因例2');
eq(SELECTIVE_EXPRESSION.conclusion, '细胞分化的本质就是基因的选择性表达。基因的选择性表达与基因表达的调控有关', '分化本质（逐字）');

/* ══════════ 11. 表观遗传 ══════════ */
section('表观遗传：柳穿鱼');
has(EPIGENETICS.case1.gene, 'Lcyc 基因', 'Lcyc 基因');
has(EPIGENETICS.case1.sameSeq, '它们体内 Lcyc 基因的序列相同', '两株序列相同');
has(EPIGENETICS.case1.sameSeq, '植株 A 的 Lcyc 基因在开花时表达，植株 B 的 Lcyc 基因不表达', '表达不同');
has(EPIGENETICS.case1.cause, '被高度甲基化', '高度甲基化');
has(EPIGENETICS.case1.cross, 'F1 的花与植株 A 的相似', 'F1 似 A');
has(EPIGENETICS.case1.cross, '少部分植株的花与植株 B 的相似', 'F2 少部分似 B');

section('表观遗传：Avy 小鼠');
has(EPIGENETICS.case2.gene, 'Avy 为显性基因，表现为黄色体毛', 'Avy 显性黄色');
has(EPIGENETICS.case2.gene, 'a 为隐性基因，表现为黑色体毛', 'a 隐性黑色');
has(EPIGENETICS.case2.cross, '子一代小鼠的基因型都是 Avy a', '子一代基因型');
has(EPIGENETICS.case2.cross, '介于黄色和黑色之间的一系列过渡类型', '过渡类型');
has(EPIGENETICS.case2.mechanism, '甲基化程度越高，Avy 基因的表达受到的抑制越明显', '甲基化程度越高抑制越强');
has(EPIGENETICS.case2.mechanism, '小鼠体毛的颜色就越深', '颜色越深');

section('表观遗传定义');
eq(EPIGENETICS.def,
  '生物体基因的碱基序列保持不变，但基因表达和表型发生可遗传变化的现象，叫作表观遗传（epigenetic inheritance）',
  '表观遗传定义（逐字）');
has(EPIGENETICS.common, '碱基序列没有变化，但部分碱基发生了甲基化修饰', '共同点');
has(EPIGENETICS.common, '这种 DNA 甲基化修饰可以遗传给后代', '甲基化可遗传');
has(EPIGENETICS.otherModifications, '组蛋白发生甲基化、乙酰化', '组蛋白修饰');
has(EPIGENETICS.universality.statement, '普遍存在于生物体的生长、发育和衰老的整个生命活动过程中', '普遍性（逐字）');
eq(EPIGENETICS.universality.examples.length, 2, '两个普遍性例子');
has(EPIGENETICS.universality.examples[0], '同卵双胞胎', '同卵双胞胎');
has(EPIGENETICS.universality.examples[1], '蜂王和工蜂', '蜂王与工蜂');
has(EPIGENETICS.smoking.finding, '吸烟会使人的体细胞内 DNA 的甲基化水平升高', '吸烟升甲基化');
has(EPIGENETICS.smoking.more, '精子中 DNA 的甲基化水平明显升高', '精子甲基化升高');
eq(EPIGENETICS.discussion.length, 3, '三个讨论题');

section('isEpigenetic 三要件');
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: true }).result, true,
  '三要件齐备 → 是表观遗传');
eq(isEpigenetic({ sequenceChanged: true, expressionOrPhenotypeChanged: true, heritable: true }).result, false,
  '序列改变 → 不是表观遗传');
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: false, heritable: true }).result, false,
  '表达未变 → 不是表观遗传');
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: false }).result, false,
  '不可遗传 → 不是表观遗传');
has(isEpigenetic({ sequenceChanged: true, expressionOrPhenotypeChanged: true, heritable: true }).why, '基因突变', '序列改变的理由');
has(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: false }).why, '不可遗传的变异', '不可遗传的理由');

/* ══════════ 12. 复杂性 ══════════ */
section('基因与性状的复杂性');
has(COMPLEXITY.manyGenesOneTrait.example, '人的身高是由多个基因决定的', '多因一效：身高');
has(COMPLEXITY.oneGeneManyTraits.example, 'Ghd7 基因', '一因多效：Ghd7');
has(COMPLEXITY.oneGeneManyTraits.example, '不仅参与了开花的调控', 'Ghd7 参与开花');
has(COMPLEXITY.oneGeneManyTraits.example, '对水稻的生长、发育和产量都有重要作用', 'Ghd7 影响产量');
has(COMPLEXITY.environment.examples[0], '后天的营养和体育锻炼', '营养锻炼');
has(COMPLEXITY.environment.examples[1], '水毛茛', '水毛茛');
has(COMPLEXITY.network, '错综复杂的网络', '网络调控（逐字）');
has(COMPLEXITY.evaluationAnswer, '性状是基因与环境共同作用的结果', '评价答案核心');
eq(COMPLEXITY.evaluation.length, 2, '两个评价问题');
has(COMPLEXITY.hypothesisExercise.fact, '31 ℃ 的环境中培养', '31℃ 培养');
has(COMPLEXITY.hypothesisExercise.fact, '这些翅长接近正常的果蝇在正常环境温度下产生的后代仍然是残翅果蝇', '后代仍残翅');
has(COMPLEXITY.hypothesisExercise.hint, '酶与温度的关系', '提示酶与温度');
has(COMPLEXITY.hypothesisExercise.hypothesis, '遗传物质没有改变', '假说核心：遗传物质未变');

/* ══════════ 13. 第2节练习 ══════════ */
section('第2节练习');
eq(EXERCISE_2.concept.length, 4, '概念检测 4 题');
eq(EXERCISE_2.concept[0].answer, false, '1(1) 一一对应 → 错');
eq(EXERCISE_2.concept[1].answer, true, '1(2) 分化因表达差异 → 对');
eq(EXERCISE_2.concept[2].answer, '该羊分泌的乳汁中含有人的凝血因子基因', '转基因羊选 C');
eq(EXERCISE_2.concept[2].options.length, 4, '四个选项');
eq(EXERCISE_2.concept[2].options.filter(o => !o.correct).length, 1, '唯一错误选项');
has(EXERCISE_2.concept[2].why, '乳汁是分泌物，含蛋白质不含基因', 'C 错的原因');
has(EXERCISE_2.concept[3].q, 'XO（黄色）和 XB（黑色）', '猫毛色 XO/XB');
has(EXERCISE_2.concept[3].a, 'X 染色体失活', 'X 失活机制');
eq(EXERCISE_2.extension.length, 2, '拓展应用 2 题');
has(EXERCISE_2.extension[0].q, '基因是导演，蛋白质是演员', '导演演员比喻');
has(EXERCISE_2.extension[1].q, '山柳菊', '山柳菊');
has(EXERCISE_2.extension[1].a, '所选性状受多对基因控制', '原因1');
has(EXERCISE_2.extension[1].a, '存在致死基因型', '原因2');
has(EXERCISE_2.extension[1].a, '同一结论只在相同的前提条件', '可重复性的条件');

/* ══════════ 14. 基因工程 ══════════ */
section('基因工程的应用');
has(GENE_ENGINEERING.def, '把一种生物的某个基因提取出来，加以改造，然后转移到另一种生物的细胞里', '基因工程定义');
has(GENE_ENGINEERING.agriculture.cotton, '1993 年', '1993 抗虫棉');
has(GENE_ENGINEERING.agriculture.cotton, '抗棉铃虫的转基因抗虫棉', '抗棉铃虫');
has(GENE_ENGINEERING.agriculture.cotton, '苏云金杆菌', '苏云金杆菌');
has(GENE_ENGINEERING.agriculture.more, '抗病毒的番木瓜', '抗病毒番木瓜');
has(GENE_ENGINEERING.agriculture.more, '抗除草剂的玉米', '抗除草剂玉米');
has(GENE_ENGINEERING.agriculture.benefit, '减少了农药的用量', '减少农药');
has(GENE_ENGINEERING.agriculture.benefit, '减少了农药对环境的污染', '减少污染');
has(GENE_ENGINEERING.medicine.insulin.solution, '1978 年', '1978 胰岛素');
has(GENE_ENGINEERING.medicine.insulin.solution, '转入大肠杆菌中', '转入大肠杆菌');
has(GENE_ENGINEERING.medicine.insulin.problem, '产量低、价格昂贵', '传统方法缺陷');
has(GENE_ENGINEERING.medicine.others, '干扰素、白细胞介素、乙肝疫苗', '三种药物');
has(GENE_ENGINEERING.food.solution, '1990 年', '1990 凝乳酶');
has(GENE_ENGINEERING.food.solution, '牛的凝乳酶基因', '牛凝乳酶基因');
has(GENE_ENGINEERING.environment, '降解有毒有害的化合物', '降解有毒化合物');
has(GENE_ENGINEERING.environment, '分解泄漏的石油', '分解石油');

/* ══════════ 15. 密码子表完整性 ══════════ */
section('密码子表 64 个');
const codonKeys = Object.keys(CODON_TABLE);
eq(codonKeys.length, 64, '共 64 个密码子');
ok(codonKeys.every(k => /^[AUGC]{3}$/.test(k)), '所有密码子都是 3 个碱基');
const stops = codonKeys.filter(k => CODON_TABLE[k] === '*');
eq(stops.sort().join(','), 'UAA,UAG,UGA', '三个终止密码子');
eq(stops.length, 3, '终止密码子 3 个');
eq(codonKeys.length - stops.length, 61, '编码氨基酸的密码子 61 个');
eq(STOP_CODONS.slice().sort().join(','), 'UAA,UAG,UGA', 'STOP_CODONS 常量一致');
eq(START_CODONS.join(','), 'AUG', '真核起始密码子只有 AUG');
eq(START_CODONS_PROKARYOTE.slice().sort().join(','), 'AUG,GUG', '原核起始 AUG 和 GUG');

section('密码子表逐项抽查');
eq(CODON_TABLE.AUG, 'M', 'AUG = 甲硫氨酸');
eq(CODON_TABLE.UGG, 'W', 'UGG = 色氨酸');
eq(CODON_TABLE.UUU, 'F', 'UUU = 苯丙氨酸');
eq(CODON_TABLE.UUC, 'F', 'UUC = 苯丙氨酸');
eq(CODON_TABLE.GGG, 'G', 'GGG = 甘氨酸');
eq(CODON_TABLE.CCC, 'P', 'CCC = 脯氨酸');
eq(CODON_TABLE.AAA, 'K', 'AAA = 赖氨酸');
eq(CODON_TABLE.UUA, 'L', 'UUA = 亮氨酸');

section('每个氨基酸的密码子数');
function countOf(aa) { return codonKeys.filter(k => CODON_TABLE[k] === aa).length; }
eq(countOf('L'), 6, '亮氨酸 6 个密码子');
eq(countOf('S'), 6, '丝氨酸 6 个密码子');
eq(countOf('R'), 6, '精氨酸 6 个密码子');
eq(countOf('I'), 3, '异亮氨酸 3 个密码子');
eq(countOf('V'), 4, '缬氨酸 4 个密码子');
eq(countOf('T'), 4, '苏氨酸 4 个密码子');
eq(countOf('A'), 4, '丙氨酸 4 个密码子');
eq(countOf('P'), 4, '脯氨酸 4 个密码子');
eq(countOf('G'), 4, '甘氨酸 4 个密码子');
eq(countOf('F'), 2, '苯丙氨酸 2 个密码子');
eq(countOf('M'), 1, '甲硫氨酸 1 个密码子');
eq(countOf('W'), 1, '色氨酸 1 个密码子');
eq(countOf('*'), 3, '终止 3 个密码子');
const aaSet = new Set(codonKeys.map(k => CODON_TABLE[k]).filter(a => a !== '*'));
eq(aaSet.size, 20, '标准表覆盖 20 种氨基酸（教材说 21 种，第 21 种为硒代半胱氨酸，由 UGA 特殊情况编码）');
ok(countOf('M') === 1 && countOf('W') === 1, '只有甲硫氨酸和色氨酸各只有 1 个密码子');

section('AA_NAME 对照');
eq(AA_NAME.AUG || AA_NAME.M, '甲硫氨酸', 'M 的中文名');
eq(AA_NAME.W, '色氨酸', 'W 的中文名');
eq(AA_NAME.F, '苯丙氨酸', 'F 的中文名');
eq(AA_NAME.L, '亮氨酸', 'L 的中文名');
eq(AA_NAME['*'], '终止', '终止的中文名');
eq(Object.keys(AA_NAME).length, 21, '20 种氨基酸 + 终止 = 21 项');

/* ══════════ 16. 计算函数 ══════════ */
section('transcribeOf：DNA 模板链 → mRNA');
eq(transcribeOf('TACGGA'), 'UCCGUA', 'TACGGA → UCCGUA');
eq(transcribeOf('ATGC'), 'GCAU', 'ATGC → GCAU');
eq(transcribeOf('AAAA'), 'UUUU', 'AAAA → UUUU');
eq(transcribeOf('GGGG'), 'CCCC', 'GGGG → CCCC');
eq(transcribeOf('ATAT'), 'AUAU', 'ATAT → AUAU');
eq(transcribeOf('TATATA'), 'UAUAUA', 'TATATA → UAUAUA（交替）');
eq(transcribeOf('XYZ'), null, '非法碱基返回 null');
eq(transcribeOf('AUG'), null, 'U 不是 DNA 碱基，返回 null');
hasNot(transcribeOf('TACGGA'), 'T', '转录产物中没有 T');
hasNot(transcribeOf('ATGC'), 'T', '转录产物中没有 T（2）');

section('reverseTranscribeOf：mRNA → DNA 双链');
const rt = reverseTranscribeOf('AUGCCU');
eq(rt.模板链, 'AGGCAT', '模板链按 5\'→3\' 写');
eq(rt.编码链, 'ATGCCT', '编码链 U→T');
hasNot(rt.模板链, 'U', '模板链里没有 U');
hasNot(rt.编码链, 'U', '编码链里没有 U');
eq(transcribeOf(rt.模板链), 'AUGCCU', '与 transcribeOf 互逆');
eq(reverseTranscribeOf('XYZ'), null, '非法输入返回 null');
eq(reverseTranscribeOf('ATGC'), null, 'DNA 碱基 T 不是 mRNA 碱基，返回 null');

section('codonsOf');
eq(codonsOf('AUGCCUUAA').join(','), 'AUG,CCU,UAA', '9 个碱基 → 3 个密码子');
eq(codonsOf('AUGCCUUA').join(','), 'AUG,CCU', '末尾不足 3 个丢弃');
eq(codonsOf('AUG').join(','), 'AUG', '刚好 3 个');
eq(codonsOf('AU').length, 0, '不足 3 个返回空数组');
eq(codonsOf('XYZ'), null, '非法返回 null');

section('anticodonOf');
eq(anticodonOf('AUG'), 'UAC', 'AUG → UAC');
eq(anticodonOf('UUU'), 'AAA', 'UUU → AAA');
eq(anticodonOf('GCA'), 'CGU', 'GCA → CGU');
eq(anticodonOf('UAA'), 'AUU', 'UAA → AUU');
eq(anticodonOf('AUGG'), null, '长度不是 3 返回 null');
eq(anticodonOf('ATG'), null, '含 T 返回 null');

section('translateOf');
const t1 = translateOf('AUGCCUUAA');
eq(t1.氨基酸序列, 'MP', 'AUG CCU UAA → M P（终止）');
eq(t1.氨基酸数, 2, '2 个氨基酸');
eq(t1.终止, true, '遇到终止');
const t2 = translateOf('UUUUUU');
eq(t2.氨基酸序列, 'FF', 'UUU UUU → 苯丙氨酸 苯丙氨酸');
eq(t2.终止, false, '无终止密码子');
const t3 = translateOf('AUGUUUUAA', { requireStart: true });
eq(t3.氨基酸序列, 'MF', '从 AUG 起始 → M F');
const t4 = translateOf('CCCAUGUUUUAA', { requireStart: true });
eq(t4.氨基酸序列, 'MF', '跳过前面 CCC 从 AUG 起始');
const t5 = translateOf('CCCUUU', { requireStart: true });
eq(t5.氨基酸序列, '', '没有起始密码子，序列为空');
const t6 = translateOf('GUGUUUUAA', { requireStart: true, proKaryote: true });
eq(t6.氨基酸序列, 'VF', '原核 GUG 可作起始');
const t7 = translateOf('GUGUUUUAA', { requireStart: true });
eq(t7.氨基酸序列, '', '真核 GUG 不作起始');
eq(translateOf('XYZ'), null, '非法返回 null');
/* 教材复习题第2题：500 个氨基酸 */
eq(translateOf('AUG' + 'UUU'.repeat(499) + 'UAA').氨基酸数, 500, 'AUG + 499 个 UUU + UAA = 500 个氨基酸');

section('baseCountForAminoAcids');
const b500 = baseCountForAminoAcids(500);
eq(b500.mRNA碱基数, 1500, '500 氨基酸 → mRNA 1500 个碱基');
eq(b500.DNA碱基数, 3000, '500 氨基酸 → DNA 3000 个碱基');
eq(b500.DNA碱基对数, 1500, 'DNA 1500 个碱基对');
eq(baseCountForAminoAcids(1).mRNA碱基数, 3, '1 氨基酸 → mRNA 3 个碱基');
eq(baseCountForAminoAcids(1).DNA碱基数, 6, '1 氨基酸 → DNA 6 个碱基');
eq(baseCountForAminoAcids(0).mRNA碱基数, 0, '0 氨基酸 → 0');
eq(baseCountForAminoAcids(-1), null, '负数返回 null');
eq(baseCountForAminoAcids('abc'), null, '非数字返回 null');
/* 比例 6:3:1 */
for (const n of [10, 50, 200, 500, 1000]) {
  const r = baseCountForAminoAcids(n);
  eq(r.DNA碱基数 / r.氨基酸数, 6, `${n} 个氨基酸时 DNA:氨基酸 = 6:1`);
  eq(r.mRNA碱基数 / r.氨基酸数, 3, `${n} 个氨基酸时 mRNA:氨基酸 = 3:1`);
  eq(r.DNA碱基数, r.mRNA碱基数 * 2, `${n} 个氨基酸时 DNA = mRNA × 2`);
}

/* ══════════ 17. 本章骨架 ══════════ */
section('本章骨架');
has(EXPRESSION_SKELETON.line, '两节是两个问题', '两节两个问题');
has(EXPRESSION_SKELETON.core, '第一级是「抄」', '第一级抄');
has(EXPRESSION_SKELETON.core, '第二级是「译」', '第二级译');
has(EXPRESSION_SKELETON.core, '什么时候表达、在哪种细胞表达、表达多少，都受调控', '三层调控');
eq(EXPRESSION_SKELETON.mainLines.length, 4, '四条主线');
eq(EXPRESSION_SKELETON.mainLines[0].name, '转录：DNA → RNA', '主线1');
eq(EXPRESSION_SKELETON.mainLines[1].name, '翻译：mRNA → 蛋白质', '主线2');
eq(EXPRESSION_SKELETON.mainLines[2].name, '中心法则：信息的路线图', '主线3');
eq(EXPRESSION_SKELETON.mainLines[3].name, '基因表达与性状：两条路径 + 一层调控', '主线4');
eq(Object.keys(EXPRESSION_SKELETON.threeHows).length, 3, '三个「怎么」');
eq(Object.keys(EXPRESSION_SKELETON.methods).length, 4, '四条方法论');
has(EXPRESSION_SKELETON.methods.informationCapacity.evidence, '4¹=4 不够、4²=16 不够、4³=64 够了', '信息容量证据');
has(EXPRESSION_SKELETON.methods.frameShiftEvidence.evidence, '加或删 1、2 个碱基 → 蛋白质失去功能', '移码证据');
has(EXPRESSION_SKELETON.methods.inVitroSynthesis.evidence, '多聚 U + 细胞提取液 → 多聚苯丙氨酸', '体外合成证据');
has(EXPRESSION_SKELETON.methods.comparativeDetection.evidence, '三种 DNA 都有三个基因，但各自只有一种 mRNA', '比较检测证据');

section('本章小结（逐字）');
eq(EXPRESSION_SKELETON.summaryPoints.length, 3, '本章小结三条');
has(EXPRESSION_SKELETON.summaryPoints[0], '基因的表达是指基因通过 mRNA 指导蛋白质的合成', '小结1 开头');
has(EXPRESSION_SKELETON.summaryPoints[0], '转录是以 DNA 的一条链为模板，按照碱基互补配对原则，在细胞核内合成 mRNA 的过程', '小结1 转录');
has(EXPRESSION_SKELETON.summaryPoints[0], '翻译是以 mRNA 为模板，按照密码子和氨基酸之间的对应关系，在核糖体上合成具有一定氨基酸顺序的蛋白质的过程', '小结1 翻译');
has(EXPRESSION_SKELETON.summaryPoints[1], '基因通过其表达产物——蛋白质来控制性状', '小结2 开头');
has(EXPRESSION_SKELETON.summaryPoints[1], '其实质是基因的选择性表达', '小结2 选择性表达');
has(EXPRESSION_SKELETON.summaryPoints[1], '这就是表观遗传', '小结2 表观遗传');
has(EXPRESSION_SKELETON.summaryPoints[2], '基因与性状之间并不是简单的一一对应的关系', '小结3 一一对应');
has(EXPRESSION_SKELETON.summaryPoints[2], '一般来说，性状是基因和环境共同作用的结果', '小结3 结尾');

section('发展目标');
eq(EXPRESSION_SKELETON.goals.length, 4, '四条发展目标');
has(EXPRESSION_SKELETON.goals[0], '生命是物质、能量和信息的统一体', '目标1');
has(EXPRESSION_SKELETON.goals[1], '共同的起源', '目标2');
has(EXPRESSION_SKELETON.goals[2], '摈弃简单机械的线性决定论的思维模式', '目标3');
has(EXPRESSION_SKELETON.goals[3], '人们对自然界的探究永无止境', '目标4');

section('跨章接口');
has(EXPRESSION_SKELETON.links.ch3, '第3章', '链到第3章');
has(EXPRESSION_SKELETON.links.ch5, '镰状细胞贫血', '链到第5章镰状细胞贫血');
has(EXPRESSION_SKELETON.links.ch6, '密码子的通用性', '链到第6章');

/* ══════════ 18. 复习与提高 ══════════ */
section('复习与提高：选择题');
eq(REVIEW_4.choice.length, 5, '5 道选择题');
eq(REVIEW_4.choice[0].answer, '无法确定（在 0~40% 之间）', '第1题答案：无法确定');
has(REVIEW_4.choice[0].why, 'mRNA 中的 C 数只等于「模板链」上的 G 数', '第1题理由');
ok(REVIEW_4.choice[0].caveat, '第1题标了 caveat（D 选项缺失）');
eq(REVIEW_4.choice[1].answer, '1 500 个和 3 000 个', '第2题：1500 / 3000');
eq(REVIEW_4.choice[1].options.filter(o => o.correct).length, 1, '第2题唯一正确');
eq(REVIEW_4.choice[2].answer, '遗传信息既可以从 DNA 流向蛋白质，也可以从蛋白质流向 DNA', '第3题选 C');
has(REVIEW_4.choice[2].why, '从蛋白质流向核酸', '第3题理由');
eq(REVIEW_4.choice[3].answer, '生物体的性状主要是由基因决定的', '第4题选 A');
eq(REVIEW_4.choice[3].options.filter(o => o.correct).length, 1, '第4题唯一正确');
eq(REVIEW_4.choice[4].answer, 'mRNA 不同', '第5题选 C');
has(REVIEW_4.choice[4].why, '基因选择性表达', '第5题理由');
/* 每道选择题都必须四个选项、唯一正确 */
REVIEW_4.choice.forEach((c, i) => {
  eq(c.options.length, 4, `第 ${i + 1} 题四个选项`);
  if (c.pickWrong) {
    eq(c.options.filter(o => !o.correct).length, 1, `第 ${i + 1} 题（选错误项）唯一答案`);
  } else {
    eq(c.options.filter(o => o.correct).length, 1, `第 ${i + 1} 题唯一正确选项`);
  }
  ok(c.why && c.why.length > 15, `第 ${i + 1} 题理由够充分`);
});

section('复习与提高：非选择题');
eq(REVIEW_4.nonChoice.length, 2, '2 道非选择题');
eq(REVIEW_4.nonChoice[0].sub.length, 3, '第1题三小问');
has(REVIEW_4.nonChoice[0].sub[0].a, '转录出 mRNA', '第1题(1) 转录');
has(REVIEW_4.nonChoice[0].sub[1].a, '否', '第1题(2) 答否');
has(REVIEW_4.nonChoice[0].sub[1].a, '基因的选择性表达', '第1题(2) 选择性表达');
has(REVIEW_4.nonChoice[0].sub[2].a, '不能感知磁场方向', '第1题(3) 行为变化');
has(REVIEW_4.nonChoice[0].sub[2].a, '实验组用基因敲除', '第1题(3) 实验思路');
ok(REVIEW_4.nonChoice[1].caveat, '第2题标了 caveat（代谢图打散）');
eq(REVIEW_4.nonChoice[1].sub.length, 3, '第2题三小问');
has(REVIEW_4.nonChoice[1].sub[0].a, '酪氨酸酶', '第2题(1) 酪氨酸酶');
has(REVIEW_4.nonChoice[1].sub[0].a, '尿黑酸', '第2题(1) 尿黑酸');
has(REVIEW_4.nonChoice[1].sub[1].a, '基因通过控制酶的合成来控制代谢过程', '第2题(2) 核心');
has(REVIEW_4.nonChoice[1].sub[2].a, '不含苯丙氨酸的特殊奶粉', '第2题(3) 特殊奶粉');
has(REVIEW_4.nonChoice[1].sub[2].a, '基因与环境共同作用', '第2题(3) 基因与环境');

/* ══════════ 19. 易错题 ══════════ */
section('易错题质量门槛');
ok(TRAPS.length >= 70, `易错题数量够（实际 ${TRAPS.length}）`);
ok(TRAPS.every(t => t.why && t.why.length > 10), '每题理由都够充分');
ok(TRAPS.every(t => typeof t.answer === 'boolean'), '每题都有布尔答案');
const dupQ = TRAPS.map(t => t.q).filter((q, i, a) => a.indexOf(q) !== i);
eq(dupQ.length, 0, `无重复题干${dupQ.length ? '：' + dupQ[0] : ''}`);
const falseCount = TRAPS.filter(t => t.answer === false).length;
const trueCount = TRAPS.filter(t => t.answer === true).length;
ok(falseCount >= 25, `错误命题够多（实际 ${falseCount}）`);
ok(trueCount >= 25, `正确命题也够多（实际 ${trueCount}）`);
const emptyWhy = TRAPS.filter(t => /^正确。教材原文(如此|数据)$/.test(t.why.trim()));
eq(emptyWhy.length, 0, `无空理由${emptyWhy.length ? '：' + emptyWhy[0].q : ''}`);

section('trapOf 三段式');
const tq1 = trapOf('密码子是指 mRNA 上 3 个相邻的碱基。');
ok(tq1 !== null, '精确命中');
eq(tq1.answer, true, '密码子在 mRNA 上 → 对');
const tq2 = trapOf('转录是以 DNA 的两条链为模板合成 RNA 的过程。');
ok(tq2 !== null, '精确命中 2');
eq(tq2.answer, false, '转录两条链 → 错');
const tq3 = trapOf('中心法则中，遗传信息可以从蛋白质流向 DNA。');
ok(tq3 !== null, '精确命中 3');
eq(tq3.answer, false, '蛋白质→DNA → 错');
const tq4 = trapOf('细胞分化的本质是基因的选择性表达。');
ok(tq4 !== null, '精确命中 4');
eq(tq4.answer, true, '分化本质 → 对');
const tq5 = trapOf('表观遗传是指基因的碱基序列发生改变，导致基因表达和表型发生可遗传变化的现象。');
ok(tq5 !== null, '精确命中 5');
eq(tq5.answer, false, '表观遗传序列改变 → 错');
/* 截断式命中 */
const tq6 = trapOf('细胞分化的本质');
ok(tq6 !== null, '截断式命中');
eq(tq6.answer, true, '截断命中的答案正确');
/* 查不到返回 null */
eq(trapOf('这是一道完全不存在于本章的题干'), null, '查不到返回 null');

section('易错题主题覆盖');
const trapText = TRAPS.map(t => t.q + t.why).join('|');
has(trapText, '核糖', '覆盖核糖 vs 脱氧核糖');
has(trapText, '核糖核苷酸', '覆盖转录原料');
has(trapText, '反密码子', '覆盖反密码子');
has(trapText, '简并', '覆盖密码子简并');
has(trapText, 'Ghd7', '覆盖一因多效');
has(trapText, '甲基化', '覆盖表观遗传');
has(trapText, '囊性纤维化', '覆盖结构路径');
has(trapText, '水毛茛', '覆盖环境影响');
has(trapText, '苏云金杆菌', '覆盖基因工程');
has(trapText, '1957', '覆盖克里克 1957');

/* ══════════ 20. 交叉一致性 ══════════ */
section('交叉一致性');

/* ① 转录的配对规则与 transcribeOf 一致 */
ok(transcribeOf('T').includes('A'), '模板 T → mRNA A（与「T—A」一致）');
ok(transcribeOf('A').includes('U'), '模板 A → mRNA U（与「A—U」一致）');
ok(transcribeOf('G').includes('C'), '模板 G → mRNA C');
ok(transcribeOf('C').includes('G'), '模板 C → mRNA G');

/* ② 3 个碱基 = 1 个氨基酸：任意 n 个氨基酸对应 3n 个 mRNA 碱基 */
for (const n of [1, 5, 17, 100]) {
  const mrna = 'AUG' + 'UUU'.repeat(Math.max(0, n - 1)) + (n > 1 ? 'UAA' : '');
  const r = translateOf(mrna, { requireStart: true });
  eq(r.氨基酸数, n, `${n} 个氨基酸的 mRNA 翻译出 ${n} 个氨基酸`);
  eq(mrna.length, n * 3 + (n > 1 ? 3 : 0), `${n} 个氨基酸的 mRNA 长度符合 3n${n > 1 ? '+3' : ''}`);
}

/* ③ 密码子表的每个氨基酸都能被 translateOf 正确读出 */
const sampleCodons = ['AUG', 'UUU', 'GGG', 'CCC', 'AAA', 'UGG', 'UUA', 'GCU'];
sampleCodons.forEach(c => {
  eq(translateOf(c).氨基酸序列, CODON_TABLE[c], `${c} 翻译结果与表一致`);
});

/* ④ 终止密码子不进氨基酸序列 */
STOP_CODONS.forEach(c => {
  const r = translateOf('AUG' + c);
  eq(r.氨基酸序列, 'M', `${c} 前只有甲硫氨酸，终止密码子不计入`);
  eq(r.终止, true, `${c} 触发终止`);
});

/* ⑤ 反密码子与密码子互补，且二次互补还原 */
['AUG', 'UUU', 'GCA', 'CUG', 'AGG'].forEach(c => {
  eq(anticodonOf(anticodonOf(c)), c, `${c} 两次取反密码子还原`);
});

/* ⑥ 教材第2题：500 氨基酸 ↔ mRNA 1500 ↔ DNA 3000，与 baseCountForAminoAcids 一致 */
const r500 = baseCountForAminoAcids(500);
eq(r500.mRNA碱基数, 1500, '与复习题第2题 mRNA 1500 一致');
eq(r500.DNA碱基数, 3000, '与复习题第2题 DNA 3000 一致');
eq(r500.DNA碱基数, 2 * r500.mRNA碱基数, 'DNA 碱基数 = mRNA × 2（双链）');

/* ⑦ 表观遗传的三个案例都能通过 isEpigenetic 检验 */
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: true }).result, true,
  '柳穿鱼 Lcyc 高度甲基化 → 表观遗传');
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: true }).result, true,
  'Avy 小鼠甲基化 → 表观遗传');
eq(isEpigenetic({ sequenceChanged: false, expressionOrPhenotypeChanged: true, heritable: false }).result, false,
  '果蝇 31℃ 翅长接近正常（不可遗传）→ 不是表观遗传');

/* ⑧ 三种细胞检测表与 expressesIn 完全对齐 */
SELECTIVE_EXPRESSION.experiment.cells.forEach((cell, ci) => {
  const geneNames = ['卵清蛋白', '珠蛋白', '胰岛素'];
  geneNames.forEach((gene, gi) => {
    const expected = SELECTIVE_EXPRESSION.experiment.items[gi + 1].results[ci] === '+';
    eq(expressesIn(cell, gene), expected, `${cell} × ${gene} 与检测表第 ${gi + 2} 行第 ${ci + 1} 列一致`);
  });
});

/* ⑨ 三条 RNA 各司其职，且只有 mRNA 是模板 */
eq(SYNTHESIS_OPENING.threeRNA.filter(r => r.abbr === 'mRNA').length, 1, 'mRNA 只有一个');
has(SYNTHESIS_OPENING.threeRNA[0].role, '模板', 'mRNA 是模板');
hasNot(SYNTHESIS_OPENING.threeRNA[2].role, '模板', 'rRNA 不是模板');

/* ⑩ 中心法则五条流与 flowAllowed 一致 */
CENTRAL_DOGMA.flows.forEach(f => {
  eq(flowAllowed(f.from, f.to).allowed, true, `${f.from}→${f.to}（${f.name}）在 flowAllowed 中允许`);
});
/* ⑪ 两条被禁止的流 */
eq(flowAllowed('蛋白质', 'DNA').allowed, false, '蛋白质→DNA 禁止');
eq(flowAllowed('蛋白质', 'RNA').allowed, false, '蛋白质→RNA 禁止');
eq(flowAllowed('DNA', '蛋白质').allowed, false, 'DNA→蛋白质 禁止');

/* ⑫ 复习题第5题的答案与「细胞分化本质」一致 */
has(REVIEW_4.choice[4].answer, 'mRNA', '第5题答 mRNA');
has(SELECTIVE_EXPRESSION.conclusion, '基因的选择性表达', '与分化本质一致');

/* ⑬ 复习题第4题 A 与「性状是基因和环境共同作用」不矛盾 */
has(REVIEW_4.choice[3].answer, '主要', '第4题答案含「主要」这个限定词');
has(COMPLEXITY.evaluationAnswer, '共同作用的结果', '与「主要」不矛盾');

/* ⑭ 密码子的 4^n 推算与 codonCombinationsOf 一致 */
eq(codonCombinationsOf(1), 4, '4^1');
eq(codonCombinationsOf(2), 16, '4^2');
eq(codonCombinationsOf(3), 64, '4^3');
eq(codonCombinationsOf(3), codonKeys.length, '4^3 = 64 = 密码子总数');

/* ⑮ 教材原文三处时间点 */
has(GENE_ENGINEERING.agriculture.cotton, '1993', '抗虫棉 1993');
has(GENE_ENGINEERING.medicine.insulin.solution, '1978', '胰岛素 1978');
has(GENE_ENGINEERING.food.solution, '1990', '凝乳酶 1990');
has(CENTRAL_DOGMA.when, '1957', '中心法则 1957');
has(CODE_BREAKING.crick.when, '1961', '密码破译 1961');

/* ⑯ 第2节练习中「一一对应 → 错」与复杂性一节一致 */
eq(EXERCISE_2.concept[0].answer, false, '一一对应 → 错');
has(COMPLEXITY.evaluation[1], '并不是简单的一一对应的关系', '与复杂性一节一致');

/* ══════════ 输出 ══════════ */
console.log(`\n${'═'.repeat(60)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过，${fail} 失败`);
  fails.forEach((f, i) => console.log(`  ${i + 1}. ${f}`));
}
console.log(`${'═'.repeat(60)}\n`);
process.exit(fail === 0 ? 0 : 1);
