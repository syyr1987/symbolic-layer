/**
 * heredity_test.mjs —— 八下第七单元第二章测试
 */
import {
  TRAIT, CHROMOSOME, DOMINANCE, SEX, VARIATION, SKELETON, TRAPS,
  isRelativeTrait, phenotypeOf, crossOf, childSex, isHeritable, trapOf,
} from './heredity.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);
const deep = (a, b, m) => eq(JSON.stringify(a), JSON.stringify(b), m);

console.log('── 一、性状与基因 ──');

eq(TRAIT.heredity.def, '亲子间的相似性', '遗传 = 亲子间相似性');
ok(/差异/.test(TRAIT.variation.def), '变异 = 亲子间及子代个体间差异');
ok(/形态结构、生理和行为/.test(TRAIT.trait.def), '性状三类：形态结构、生理、行为');

/* 性状不都是肉眼可见——这是第一个坑 */
eq(TRAIT.trait.kinds.length, 3, '性状三类');
ok(TRAIT.trait.kinds.some(k => /血型/.test(k.example)), '生理特性：血型');
ok(/血型看不见/.test(TRAIT.trait.notAllVisible), '血型看不见，所以「性状都可肉眼观察」是错的');

/* 相对性状三条件 */
eq(TRAIT.relative.conditions.length, 3, '相对性状三条件');
deep(TRAIT.relative.conditions, ['同种生物', '同一性状', '不同表现形式'], '三条件：同种、同性状、不同表现');
/* 三个反例各缺一条 */
eq(TRAIT.relative.counter.length, 3, '三个反例');
ok(/不是同种生物/.test(TRAIT.relative.counter[0].why), '绵羊卷毛 vs 山羊直毛：不是同种');
ok(/不是不同表现形式/.test(TRAIT.relative.counter[1].why), '两个都是双眼皮：不是不同表现');
ok(/不是同一性状/.test(TRAIT.relative.counter[2].why), '身高 vs 体重：不是同一性状');

/* 转基因超级鼠 */
ok(/同胎/.test(TRAIT.transgenic.design), '实验设计的关键：同胎对照');
ok(/传下去的是控制性状的基因/.test(TRAIT.transgenic.keyInference), '传的是基因不是性状');
ok(/2~3 倍/.test(TRAIT.transgenic.what) && /大 1 倍/.test(TRAIT.transgenic.what), '超级鼠生长快 2~3 倍、体积大 1 倍');

/* 环境影响 */
ok(/基因和环境共同作用/.test(TRAIT.environment.core), '性状是基因和环境共同作用');
ok(/1~3 千克/.test(TRAIT.environment.another) && /6.5 千克/.test(TRAIT.environment.another), '甘蓝：北京 1~3kg → 西藏 6.5kg');
ok(/基因没变/.test(TRAIT.environment.anotherWhy), '甘蓝案例：基因没变，环境变了');

console.log('── 二、基因在亲子代间的传递 ──');

deep(CHROMOSOME.chain, ['细胞核', '染色体', 'DNA', '基因'], '包含关系：细胞核>染色体>DNA>基因');
ok(/有遗传效应的 DNA 片段/.test(CHROMOSOME.gene.def), '基因 = 有遗传效应的 DNA 片段');
ok(/螺旋形的梯子/.test(CHROMOSOME.dna.shape), 'DNA 像螺旋形的梯子');
ok(/DNA 分子和蛋白质分子/.test(CHROMOSOME.chromosome.composition), '染色体 = DNA + 蛋白质');
ok(/形态和数目都是一定的/.test(CHROMOSOME.chromosome.constancy), '每种生物染色体形态和数目一定');

/* 数目 */
eq(CHROMOSOME.numbers.human.pairs, 23, '人体细胞 23 对');
eq(CHROMOSOME.numbers.human.total, 46, '人体细胞 46 条');
const ex = CHROMOSOME.numbers.examples;
eq(ex.find(e => e.who === '玉米').gamete, '10 条', '玉米 20 条 → 生殖细胞 10 条');
eq(ex.find(e => e.who === '马').gamete, '32 条', '马 64 条 → 生殖细胞 32 条');
eq(ex.find(e => e.who === '马蛔虫').gamete, '2 条', '马蛔虫 2 对 → 生殖细胞 2 条');

/* 减半：不是任意一半 */
ok(/减少一半/.test(CHROMOSOME.reduction.what), '形成生殖细胞时染色体减半');
ok(/不是任意的一半/.test(CHROMOSOME.reduction.key), '关键：不是任意的一半，是每对各取一条');
ok(/翻一番/.test(CHROMOSOME.reduction.why), '为什么减半：不然受精时翻一番');
ok(/比耐登/.test(CHROMOSOME.reduction.evidence), '证据：比耐登的马蛔虫研究');

/* 反例 */
ok(/多一条 21 号染色体/.test(CHROMOSOME.trisomy21.what), '21 三体综合征：多一条 21 号染色体');
ok(/数目必须精确/.test(CHROMOSOME.trisomy21.lesson), '染色体数目必须精确');

console.log('── 三、显性和隐性 ──');

/* 孟德尔实验两代 */
ok(/子一代（F₁）全部是高茎/.test(DOMINANCE.experiment.step1), 'F₁ 全部高茎');
ok(/矮茎的要少得多/.test(DOMINANCE.experiment.step2), 'F₂ 有高有矮，矮的少得多');
/* 教材没给 3:1，我们不能补 */
eq(DOMINANCE.experiment.ratioCaveat, true, '教材未给具体比例，已标注');
ok(!/3:1/.test(DOMINANCE.experiment.ratio), '不引 3:1——教材只说「少得多」');

/* 四条规则 */
eq(DOMINANCE.rules.length, 4, '孟德尔四条解释');
ok(/子一代表现出的性状叫做显性性状/.test(DOMINANCE.rules[0].content), '规则①：F₁ 表现的叫显性');
ok(/大、小写/.test(DOMINANCE.rules[1].content), '规则②：大小写表示显隐');
ok(/体细胞中的基因是成对存在的/.test(DOMINANCE.rules[2].content), '规则③：体细胞成对，生殖细胞单个');
ok(/DD、Dd、dd 三种/.test(DOMINANCE.rules[3].content), '规则④：F₂ 有三种基因组成');

/* 核心结论 */
ok(/隐性基因控制的性状不表现，但它还会遗传下去/.test(DOMINANCE.core), '隐性不表现但会遗传');

/* 基因型 → 表现型 */
eq(phenotypeOf('DD', '高茎'), '高茎', 'DD → 高茎');
eq(phenotypeOf('Dd', '高茎'), '高茎', 'Dd → 高茎（隐性被掩盖）');
eq(phenotypeOf('dd', '高茎'), '隐性性状', 'dd → 矮茎');
eq(phenotypeOf('乱写', '高茎'), null, '非法基因型返回 null');
ok(/AA 或 Aa/.test(DOMINANCE.genotype.rule), '显性性状有两种基因组成：AA 或 Aa');
ok(/只能是 aa/.test(DOMINANCE.genotype.rule), '隐性性状只有一种：aa');

/* 杂交组合 */
deep(crossOf('DD', 'dd'), ['Dd'], 'DD × dd → 全是 Dd');
const f2 = crossOf('Dd', 'Dd').sort();
deep(f2, ['DD', 'Dd', 'dd'], 'Dd × Dd → DD、Dd、dd 三种');
deep(crossOf('dd', 'dd'), ['dd'], 'dd × dd → 全是 dd');
deep(crossOf('Dd', 'dd'), ['Dd', 'dd'], 'Dd × dd → Dd、dd');
eq(crossOf('乱写', 'Dd'), null, '非法输入返回 null');

/* 禁止近亲结婚 */
ok(/直系血亲和三代以内的旁系血亲/.test(DOMINANCE.inbreeding.law), '禁止直系血亲和三代以内旁系血亲结婚');
eq(DOMINANCE.inbreeding.logic.length, 4, '近亲结婚逻辑链四步');
ok(/杂合时，个体表现是无病的，却携带有隐性致病基因/.test(DOMINANCE.inbreeding.logic[1]), '关键：杂合子表现正常但携带致病基因');
ok(/隐性纯合的机会增加/.test(DOMINANCE.inbreeding.logic[3]), '近亲 → 隐性纯合机会增加');
ok(/不在「亲」，在「像」/.test(DOMINANCE.inbreeding.essence), '本质：不是亲，是像');

console.log('── 四、性别遗传 ──');

eq(SEX.chromosome.male.pair, 'XY', '男性 XY');
eq(SEX.chromosome.female.pair, 'XX', '女性 XX');
ok(/Y 染色体比 X 染色体小得多/.test(SEX.chromosome.difference), 'Y 比 X 小得多');

eq(SEX.gamete.results.length, 2, '两种受精结果');
eq(SEX.gamete.results[0].zygote, 'XX', 'XX → 女孩');
eq(SEX.gamete.results[1].zygote, 'XY', 'XY → 男孩');
ok(/机会均等/.test(SEX.gamete.sperm), '两种精子与卵细胞结合机会均等');

deep(childSex('X', 'X'), { zygote: 'XX', child: '女孩' }, 'X+X → 女孩');
deep(childSex('X', 'Y'), { zygote: 'XY', child: '男孩' }, 'X+Y → 男孩');
eq(childSex('Y', 'X'), null, '卵细胞不可能是 Y，返回 null');

ok(/性别是由性染色体决定的/.test(SEX.verdict), '性别由性染色体决定');
ok(/责任不在女性/.test(SEX.blame), '责任不在女性');
ok(/独立事件/.test(SEX.ratio.why), '每次生育是独立事件，不是「该生男孩了」');
ok(/一小段 DNA/.test(SEX.yGene), 'Y 染色体上一小段 DNA 决定雄性性别');

console.log('── 五、变异与育种 ──');

eq(VARIATION.types.length, 2, '两种变异');
eq(VARIATION.types[0].heritable, true, '遗传物质变化 → 可遗传');
eq(VARIATION.types[1].heritable, false, '单纯环境 → 不遗传');

ok(/首先取决于遗传物质的不同，其次与环境也有关系/.test(VARIATION.causes.order), '变异原因有主次：遗传物质第一');
ok(/遗传物质是第一位/.test(VARIATION.causes.key), '主次不能颠倒');

eq(VARIATION.breeding.length, 3, '育种三法');
const sel = VARIATION.breeding.find(b => /选择/.test(b.name));
const hyb = VARIATION.breeding.find(b => /杂交/.test(b.name));
const mut = VARIATION.breeding.find(b => /诱变/.test(b.name));
ok(/没有产生新基因/.test(sel.essence), '选择育种：不产生新基因');
ok(/也没有产生新基因/.test(hyb.essence), '杂交育种：也不产生新基因');
ok(/只有这一种真正改变了遗传物质/.test(mut.essence), '诱变育种：唯一真正改变遗传物质的');
ok(/20%/.test(mut.example), '太空椒产量增长 20% 以上');

/* 花生实验 */
ok(/随机取样/.test(VARIATION.peanut.method.join()), '花生探究要随机取样');
ok(/不要少于 30 枚/.test(VARIATION.peanut.method.join()), '样本建议不要少于 30 枚');
ok(/结论就成了自己造的/.test(VARIATION.peanut.whyRandom), '为什么随机：不然结论是自己造的');
ok(/平均大小/.test(VARIATION.peanut.boundary), '品种决定的是平均大小，不是每一个的大小');

/* 可遗传判断 */
eq(isHeritable('染色体数目加倍'), true, '染色体数目变化 → 可遗传');
eq(isHeritable('工作环境日照不同'), false, '环境日照 → 不遗传');
eq(isHeritable('基因突变'), true, '基因突变 → 可遗传');
eq(isHeritable('随便一句'), null, '判不出来返回 null');

console.log('── 六、全章骨架 ──');

eq(SKELETON.steps.length, 4, '骨架四步');
ok(/两次减半和一次合并/.test(SKELETON.line), '主线：两次减半，一次合并');
ok(/每对中各取一条/.test(SKELETON.steps[1].state), '减半①：每对各取一条');
ok(/恢复到成对状态/.test(SKELETON.steps[2].state), '合并：恢复成对');
ok(/组合是新的/.test(SKELETON.steps[3].state), '子代组合是新的');

ok(/像双亲，又不像任何一方/.test(SKELETON.explains), '骨架解释了「像双亲又不像任何一方」');
eq(SKELETON.shared.length, 3, '三节共用这条链');

console.log('── 七、易错点 ──');

eq(TRAPS.length, 12, '十二道易错题');

/* 最反直觉的几道 */
eq(TRAPS.find(t => /都是肉眼可以观察到/.test(t.q)).answer, false, '性状不都肉眼可见');
eq(TRAPS.find(t => /每条染色体上会有很多个 DNA 分子/.test(t.q)).answer, false, '一条染色体一个 DNA 分子');
eq(TRAPS.find(t => /每一个基因一半来自父方/.test(t.q)).answer, false, '不是每个基因劈两半，是每对基因各一个');
eq(TRAPS.find(t => /出现频率高的性状是显性/.test(t.q)).answer, false, '频率和显隐无关');
eq(TRAPS.find(t => /隐性性状只有在子二代中才能表现出来/.test(t.q)).answer, false, 'aa 就表现，不限代');
eq(TRAPS.find(t => /由卵细胞含有的性染色体决定的/.test(t.q)).answer, false, '卵细胞只有 X，性别由精子定');
eq(TRAPS.find(t => /肯定是基因发生突变/.test(t.q)).answer, false, '「肯定」太满，也可能是隐性纯合');

/* 相对性状那道正例 */
eq(TRAPS.find(t => /A 型血和小刚的 B 型血/.test(t.q)).answer, true, 'A 型 vs B 型是相对性状');

/* 判断题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 12)}…」有解释`);
}

/* trapOf */
const r = trapOf('生物的性状都是肉眼可以观察到的特征');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里的问题返回 null，不硬判');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
