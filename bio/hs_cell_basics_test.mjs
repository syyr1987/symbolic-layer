/**
 * hs_cell_basics_test.mjs —— 高中必修1 第1章 走近细胞 测试
 */
import {
  CELL_THEORY, INDUCTION, LIFE_SYSTEM, CELL_KINDS, MICROSCOPE, SKELETON, TRAPS,
  cellKindOf, levelOf, inductionOf, trapOf,
} from './hs_cell_basics.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);
const deep = (a, b, m) => eq(JSON.stringify(a), JSON.stringify(b), m);

console.log('── 一、细胞学说 ──');

eq(CELL_THEORY.founders.length, 2, '两位建立者');
eq(CELL_THEORY.founders[0].name, '施莱登', '施莱登');
eq(CELL_THEORY.founders[0].life, '1804—1881', '施莱登生卒');
eq(CELL_THEORY.founders[1].name, '施旺', '施旺');
eq(CELL_THEORY.founders[1].life, '1810—1882', '施旺生卒');
eq(CELL_THEORY.founders[0].country, '德国', '德国科学家');

/* 三要点 */
eq(CELL_THEORY.threePoints.length, 3, '三要点');
ok(/一切动植物都由细胞发育而来/.test(CELL_THEORY.threePoints[0]), '要点①一切动植物');
ok(/细胞和细胞产物所构成/.test(CELL_THEORY.threePoints[0]), '要点①细胞产物');
ok(/相对独立的单位/.test(CELL_THEORY.threePoints[1]), '要点②相对独立');
ok(/整体生命起作用/.test(CELL_THEORY.threePoints[1]), '要点②整体生命');
ok(/新细胞是由老细胞分裂产生的/.test(CELL_THEORY.threePoints[2]), '要点③分裂产生');

/* 关键：第三点是修正版 */
ok(/修正后的版本/.test(CELL_THEORY.thirdPointCaveat), '第三点标注为修正版');
ok(/魏尔肖 1858/.test(CELL_THEORY.thirdPointCaveat), '修正来自魏尔肖 1858');

/* 建立过程四步 */
eq(CELL_THEORY.history.length, 4, '建立过程四步');
eq(CELL_THEORY.history[0].title.includes('从器官到组织'), true, '第1步：器官→组织');
eq(CELL_THEORY.history[1].title.includes('显微观察'), true, '第2步：显微观察');
eq(CELL_THEORY.history[2].title.includes('归纳概括'), true, '第3步：归纳概括');
eq(CELL_THEORY.history[3].title.includes('修正'), true, '第4步：修正中前进');

/* 第1步的人 */
const h1 = CELL_THEORY.history[0];
ok(h1.who.some(w => w.name === '维萨里' && w.when === '1543 年'), '维萨里 1543');
ok(h1.who.some(w => /《人体构造》/.test(w.what)), '维萨里《人体构造》');
ok(h1.who.some(w => w.name === '比夏' && /组织构成/.test(w.what)), '比夏：器官由组织构成');

/* 第2步的人 */
const h2 = CELL_THEORY.history[1];
ok(h2.who.some(w => w.name === '罗伯特·胡克' && w.when === '1665 年'), '胡克 1665');
ok(h2.who.some(w => /cell/.test(w.what)), '胡克命名 cell');
ok(h2.who.some(w => w.name === '列文虎克' && /细菌、红细胞和精子/.test(w.what)), '列文虎克看细菌红细胞精子');
ok(h2.who.some(w => w.name === '马尔比基' && /细胞壁和细胞质/.test(w.what)), '马尔比基看细胞壁细胞质');
ok(/170 多年/.test(h2.limit), '170 多年没有归纳概括');

/* 第3步：这一步最关键 */
const h3 = CELL_THEORY.history[2];
ok(h3.who.some(w => w.name === '施莱登' && /植物细胞学说/.test(w.what)), '施莱登：植物细胞学说');
ok(h3.who.some(w => w.name === '施旺' && /受精卵/.test(w.what)), '施旺：个体发育从受精卵开始');
ok(/推倒了分隔动植物界的巨大屏障/.test(h3.key), '施旺的名言');
ok(/不在看得多，在于「归纳」这个动作/.test(h3.leap), '第3步的关键：从观察跳到概括');

/* 第4步 */
const h4 = CELL_THEORY.history[3];
ok(h4.who.some(w => w.name === '耐格里' && /细胞分裂/.test(w.what)), '耐格里发现细胞分裂');
ok(h4.who.some(w => w.name === '魏尔肖' && w.when === '1858 年'), '魏尔肖 1858');
eq(h4.quote.text, '所有的细胞都来源于先前存在的细胞', '魏尔肖名言');
ok(/至今仍未被推翻/.test(h4.quote.note), '至今未被推翻');
ok(/理论不是一次成型的/.test(h4.meaning), '第4步的方法论意义');

/* 意义 */
ok(/揭示了动物和植物的统一性/.test(CELL_THEORY.significance.core), '核心：动植物统一性');
eq(CELL_THEORY.significance.chain.length, 4, '意义链条四环');
ok(/打破.*壁垒/.test(CELL_THEORY.significance.chain[1]), '打破植物学和动物学的壁垒');
ok(/催生了生物学的问世/.test(CELL_THEORY.significance.chain[3]), '催生生物学');
ok(/原子论之于化学/.test(CELL_THEORY.significance.analogy), '类比：原子论之于化学');
ok(/为后来生物进化论的确立埋下了伏笔/.test(CELL_THEORY.significance.evolution), '对进化论的伏笔');
ok(/每个细胞，每个生物，都是历史的产物/.test(CELL_THEORY.significance.evolution), '每个细胞都是历史的产物');
ok(/恩格斯/.test(CELL_THEORY.significance.engels), '恩格斯 19 世纪三大发现');
ok(/教材只点名了细胞学说和进化论两项/.test(CELL_THEORY.significance.engelsNote), '第三项教材未写，不补');

console.log('── 二、归纳法 ──');

ok(/由一系列具体事实推出一般结论/.test(INDUCTION.def), '归纳法定义');
eq(INDUCTION.kinds.length, 2, '两种归纳法');
eq(INDUCTION.kinds[0].name, '完全归纳法', '完全归纳法');
eq(INDUCTION.kinds[1].name, '不完全归纳法', '不完全归纳法');
ok(/观察了所有类型的对象/.test(INDUCTION.kinds[0].def), '完全归纳：穷尽所有');
ok(/只观察了部分对象/.test(INDUCTION.kinds[1].def), '不完全归纳：只看部分');

/* 教材对不完全归纳的评价：两头都说 */
ok(/很可能是可信的/.test(INDUCTION.value), '价值：很可能可信');
ok(/可以用来预测和判断/.test(INDUCTION.value), '能预测和判断');
ok(/需要注意存在例外的可能/.test(INDUCTION.risk), '风险：存在例外的可能');
ok(/科学研究中经常运用不完全归纳法/.test(INDUCTION.reality), '科研中经常用');

/* 施莱登案例 */
eq(INDUCTION.caseStudy.type, '不完全归纳法', '施莱登用的是不完全归纳');
ok(/花粉、胚珠、柱头/.test(INDUCTION.caseStudy.observed), '观察的是花粉胚珠柱头');

/* 教材原问题 */
ok(/这一结论可信吗/.test(INDUCTION.textbookQuestion), '教材原问题：可信吗');
ok(/可信，但只是「很可能」/.test(INDUCTION.textbookAnswer) && /不是「必然」/.test(INDUCTION.textbookAnswer), '答案：很可能但不是必然');
ok(/可信度和确定性是两件事/.test(INDUCTION.takeaway), '收获：可信度≠确定性');

/* inductionOf */
eq(inductionOf('观察了所有类型的植物细胞，发现都有细胞核'), '完全归纳法', '穷尽所有 → 完全归纳');
eq(inductionOf('观察了部分植物细胞，发现都有细胞核'), '不完全归纳法', '只看部分 → 不完全归纳');
eq(inductionOf('随便'), null, '判不出来返回 null');

console.log('── 三、生命系统层次 ──');

ok(/彼此间相互作用、相互依赖的组分有规律地结合/.test(LIFE_SYSTEM.systemDef), '系统定义');
eq(LIFE_SYSTEM.levels.length, 9, '九个层次');
deep(LIFE_SYSTEM.levels, ['细胞', '组织', '器官', '系统', '个体', '种群', '群落', '生态系统', '生物圈'], '九层次顺序');

ok(/同种生物的所有个体/.test(LIFE_SYSTEM.levelDefs.种群), '种群定义');
ok(/不同种群相互作用/.test(LIFE_SYSTEM.levelDefs.群落), '群落定义');
ok(/群落与无机环境相互作用/.test(LIFE_SYSTEM.levelDefs.生态系统), '生态系统定义');
ok(/地球上所有的生态系统相互关联/.test(LIFE_SYSTEM.levelDefs.生物圈), '生物圈定义');

ok(/细胞这个生命系统都属于最基本的层次/.test(LIFE_SYSTEM.whyBasic), '细胞是最基本层次');
ok(/生态系统的能量流动和物质循环也不例外/.test(LIFE_SYSTEM.whyBasic), '连能量流动也不例外');

/* 三类生命活动的细胞基础 */
eq(LIFE_SYSTEM.cellBasis.length, 3, '三类生命活动');
ok(LIFE_SYSTEM.cellBasis.some(x => /细胞代谢/.test(x.basis)), '生理活动靠细胞代谢');
ok(LIFE_SYSTEM.cellBasis.some(x => /细胞增殖、分化/.test(x.basis)), '生长发育靠增殖分化');
ok(LIFE_SYSTEM.cellBasis.some(x => /基因的传递和变化/.test(x.basis)), '遗传变异靠基因传递');

/* 层次空档：这是最容易错的 */
ok(/植物没有「系统」/.test(LIFE_SYSTEM.gaps.plant), '植物无系统层次');
ok(/单细胞生物没有「组织、器官、系统」/.test(LIFE_SYSTEM.gaps.unicellular), '单细胞无组织器官系统');
ok(/细胞、组织、器官、个体/.test(LIFE_SYSTEM.gaps.consequence), '共有层次只有四个');

/* 分子算不算 */
ok(/是系统.*但不是生命系统/.test(LIFE_SYSTEM.moleculeAnswer), '分子是系统但不是生命系统');
ok(/生命系统的最低层次是细胞/.test(LIFE_SYSTEM.moleculeAnswer), '最低层次是细胞');

/* levelOf */
eq(levelOf('一个种群'), '种群', '一个种群 → 种群');
eq(levelOf('所有生物'), '群落', '所有生物 → 群落');
eq(levelOf('无机环境'), '生态系统', '无机环境 → 生态系统');
eq(levelOf('随便'), null, '判不出来返回 null');

console.log('── 四、原核与真核 ──');

ok(/有无以核膜为界限的细胞核/.test(CELL_KINDS.criterion), '判据：有无以核膜为界限的细胞核');
ok(/判据只有一条/.test(CELL_KINDS.criterionNote), '强调判据只有一条');
ok(/不是「有没有细胞壁」/.test(CELL_KINDS.criterionNote), '细胞壁不是判据');

/* 真核 */
deep(CELL_KINDS.eukaryote.members, ['植物', '动物', '真菌'], '真核三类');

/* 原核 */
ok(/原核生物主要是分布广泛的各种细菌/.test(CELL_KINDS.prokaryote.main), '原核主要是细菌');
ok(CELL_KINDS.prokaryote.members.includes('蓝细菌（旧称蓝藻）'), '蓝细菌旧称蓝藻');
ok(CELL_KINDS.prokaryote.members.includes('支原体'), '支原体是原核');
ok(/教材正文只点名了细菌和蓝细菌/.test(CELL_KINDS.prokaryote.membersNote), '成员来源已标');

/* 细菌结构 */
deep(CELL_KINDS.bacteria.has, ['细胞壁', '细胞膜', '细胞质'], '细菌有的三样');
ok(CELL_KINDS.bacteria.hasNot.includes('由核膜包被的细胞核'), '细菌无核膜包被的核');
ok(CELL_KINDS.bacteria.hasNot.includes('染色体'), '细菌无染色体');
ok(/环状的 DNA 分子/.test(CELL_KINDS.bacteria.instead), '有环状 DNA');
ok(/拟核/.test(CELL_KINDS.bacteria.instead), 'DNA 位于拟核');
ok(/0\.5~5\.0 µm/.test(CELL_KINDS.bacteria.size), '细菌直径 0.5~5.0 µm');

/* 蓝细菌 */
const cy = CELL_KINDS.cyanobacteria;
eq(cy.oldName, '蓝藻', '蓝细菌旧称蓝藻');
ok(/藻蓝素和叶绿素/.test(cy.key), '含藻蓝素和叶绿素');
ok(/自养生物/.test(cy.key), '蓝细菌是自养');
ok(/10 µm/.test(cy.size), '蓝细菌直径约 10 µm');
ok(/70 µm/.test(cy.size), '颤蓝细菌可达 70 µm');
ok(/没有叶绿体/.test(cy.noChloroplast), '蓝细菌没有叶绿体');
ok(/光合色素.*不在叶绿体里/.test(cy.noChloroplast), '色素不在叶绿体里');

/* 水华 */
eq(cy.bloom.name, '水华', '水华');
ok(/富营养化/.test(cy.bloom.cause), '水华原因：富营养化');
ok(/影响水质和水生动物的生活/.test(cy.bloom.effect), '水华影响水质');

/* 发菜 */
eq(cy.faCai.name, '发菜', '发菜');
ok(/西北草地/.test(cy.faCai.fact), '发菜产于西北草地');
ok(/国家一级重点保护生物/.test(cy.faCai.status), '发菜是国家一级保护');

/* 统一性 */
ok(/相似的细胞膜和细胞质/.test(CELL_KINDS.unity), '统一性：相似细胞膜和细胞质');
ok(/都以 DNA 作为遗传物质/.test(CELL_KINDS.unity), '都以 DNA 为遗传物质');
ok(/不在「长得像」/.test(CELL_KINDS.unityCore), '统一性不在长得像');
ok(/细胞核或拟核/.test(CELL_KINDS.summary), '遗传物质集中区域 = 细胞核或拟核');

/* cellKindOf */
eq(cellKindOf('草履虫'), '真核生物', '草履虫 → 真核');
eq(cellKindOf('酵母菌'), '真核生物', '酵母菌 → 真核');
eq(cellKindOf('大肠杆菌'), '原核生物', '大肠杆菌 → 原核');
eq(cellKindOf('蓝细菌'), '原核生物', '蓝细菌 → 原核');
eq(cellKindOf('支原体'), '原核生物', '支原体 → 原核');
eq(cellKindOf('发菜'), '原核生物', '发菜 → 原核');
eq(cellKindOf('噬菌体'), '非细胞生物（病毒）', '噬菌体 → 病毒');
eq(cellKindOf('随便'), null, '判不出来返回 null');

/* 关键区分：衣藻 vs 蓝细菌 */
eq(cellKindOf('衣藻'), '真核生物', '衣藻是真核（低等植物），不是蓝细菌');
eq(cellKindOf('水绵'), '真核生物', '水绵是真核（丝状绿藻）');

console.log('── 五、显微镜 ──');

eq(MICROSCOPE.highPowerSteps.length, 4, '高倍镜四步');
ok(/转动反光镜使视野明亮/.test(MICROSCOPE.highPowerSteps[0]), '第①步：反光镜');
ok(/移至视野中央/.test(MICROSCOPE.highPowerSteps[1]), '第②步：先移中央');
ok(/转动转换器/.test(MICROSCOPE.highPowerSteps[2]), '第③步：转换器');
ok(/细准焦螺旋/.test(MICROSCOPE.highPowerSteps[3]), '第④步：细准焦');
ok(/视野范围变小/.test(MICROSCOPE.why2), '为什么先移中央：视野变小');
ok(/容易压碎装片/.test(MICROSCOPE.why4), '为什么用细准焦：怕压碎装片');
ok(MICROSCOPE.materials.length >= 5, '观察材料至少五类');
eq(MICROSCOPE.ecoli.sem, '放大 10 000 倍', '大肠杆菌扫描电镜 10000 倍');
eq(MICROSCOPE.ecoli.tem, '放大 12 000 倍', '大肠杆菌透射电镜 12000 倍');

console.log('── 六、骨架 ──');

eq(SKELETON.twoRounds.length, 2, '两节各走一遍多样→统一');
eq(SKELETON.twoRounds[0].tool, '不完全归纳法', '第1节的工具：不完全归纳');
ok(/1543/.test(SKELETON.twoRounds[0].span), '第1节跨度从 1543 起');
eq(SKELETON.threeKeys.length, 3, '三个考点');
eq(SKELETON.threeKeys[0].what, '细胞学说的三要点和建立过程', '考点①细胞学说');
eq(SKELETON.threeKeys[1].what, '原核与真核的判据', '考点②原核真核判据');
eq(SKELETON.threeKeys[2].what, '生命系统九个层次', '考点③生命系统层次');

/* 教材总结的科学发现四特点 */
eq(SKELETON.scienceFeatures.length, 4, '科学发现四特点');
ok(/重视观察与实证/.test(SKELETON.scienceFeatures[0]), '特点①观察与实证');
ok(/需要归纳和概括/.test(SKELETON.scienceFeatures[1]), '特点②归纳概括');
ok(/依赖于技术的进步/.test(SKELETON.scienceFeatures[2]), '特点③依赖技术');
ok(/不断修正完善/.test(SKELETON.scienceFeatures[3]), '特点④不断修正');
ok(/是因为有显微镜/.test(SKELETON.techDependence), '技术依赖的证据');

console.log('── 七、易错点 ──');

ok(TRAPS.length >= 18, `易错题 ${TRAPS.length} 道（≥18）`);

eq(TRAPS.find(t => /一切生物都由细胞发育而来/.test(t.q)).answer, false, '「一切生物」错，应是「一切动植物」');
ok(/病毒没有细胞结构/.test(TRAPS.find(t => /一切生物都由细胞发育而来/.test(t.q)).why), '理由：病毒无细胞结构');

eq(TRAPS.find(t => /新细胞是从老细胞的细胞核中产生的/.test(t.q)).answer, false, '「从细胞核产生」是施莱登的错误观点');
eq(TRAPS.find(t => /细胞学说揭示了细胞的多样性/.test(t.q)).answer, false, '细胞学说揭示的是统一性');
eq(TRAPS.find(t => /观察了所有动植物的组织/.test(t.q)).answer, false, '他们没观察所有组织');
eq(TRAPS.find(t => /不完全归纳法得出的结论不可信/.test(t.q)).answer, false, '不完全归纳仍可用');
eq(TRAPS.find(t => /有无细胞壁/.test(t.q)).answer, false, '细胞壁不是判据');
eq(TRAPS.find(t => /蓝细菌是植物/.test(t.q)).answer, false, '蓝细菌不是植物');
eq(TRAPS.find(t => /蓝细菌因为没有叶绿体，所以不能进行光合作用/.test(t.q)).answer, false, '无叶绿体也能光合');
eq(TRAPS.find(t => /原核生物都是单细胞生物，真核生物都是多细胞生物/.test(t.q)).answer, false, '真核也有单细胞');
eq(TRAPS.find(t => /原核细胞结构简单，所以不具有多样性/.test(t.q)).answer, false, '原核也有多样性');
eq(TRAPS.find(t => /不具有统一性/.test(t.q)).answer, false, '原核真核有统一性');
eq(TRAPS.find(t => /除病毒外，生物体都是由细胞构成的/.test(t.q)).answer, true, '除病毒外都由细胞构成 → 对');
eq(TRAPS.find(t => /植物体和动物体共有的生命系统层次/.test(t.q)).answer, false, '植物没有系统层次');
eq(TRAPS.find(t => /一个分子也是一个生命系统/.test(t.q)).answer, false, '分子不是生命系统');
eq(TRAPS.find(t => /生态系统不属于生命系统/.test(t.q)).answer, false, '生态系统是生命系统');
eq(TRAPS.find(t => /人体每个细胞都能单独完成各项生命活动/.test(t.q)).answer, false, '多细胞生物的细胞必须合作');
eq(TRAPS.find(t => /生物进化的观点仍能被普遍接受/.test(t.q)).answer, false, '没有细胞分裂就没有进化论基础');
eq(TRAPS.find(t => /人工制造了生命/.test(t.q)).answer, false, '合成病毒不等于制造生命');

/* 每题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 12)}…」有解释`);
}

const r = trapOf('细胞学说揭示了细胞的多样性');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里返回 null');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
