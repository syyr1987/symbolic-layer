/**
 * microbe_test.mjs —— 八上第五单元第四章「细菌和真菌」
 *
 * 这章的考点全是**分辨**，不是记忆：
 *   芽孢 vs 孢子、原核 vs 真核、寄生 vs 共生、杀死 vs 抑制。
 * 所以测试重心放在「两组东西能不能分清」上。
 */

import {
  BACTERIA, FUNGI, CELL_COMPARE, IN_NATURE, HUMAN_USE, SUPERBUG, TRAPS,
  shapeOf, fermentationOf, natureRoleOf, trapOf, cellType,
} from './microbe.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}`)); };
const eq = (a, b, m) => {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  A === B ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}\n      得到 ${A}\n      期望 ${B}`));
};

console.log('\n═══ 一、细菌：三个形态、四个都有、两个「有的有」 ═══');
{
  eq(BACTERIA.shapes.map(s => s.name), ['球菌', '杆菌', '螺旋菌'], '细菌三种形态');
  ok(!!shapeOf('金黄色葡萄球菌') && shapeOf('金黄色葡萄球菌').name === '球菌', '金黄色葡萄球菌 → 球菌');
  ok(!!shapeOf('大肠杆菌') && shapeOf('大肠杆菌').name === '杆菌', '大肠杆菌 → 杆菌');

  eq(BACTERIA.structure.common, ['细胞壁', '细胞膜', '细胞质', 'DNA 集中的区域'], '细菌四个共同结构');
  ok(/没有成形的细胞核/.test(BACTERIA.structure.keyDifference), '关键区别：没有成形的细胞核');
  ok(/原核生物/.test(BACTERIA.structure.keyDifference), '所以叫原核生物');
  eq(Object.keys(BACTERIA.structure.optional), ['荚膜', '鞭毛'], '两个「有的有」：荚膜、鞭毛');
  ok(/保护/.test(BACTERIA.structure.optional.荚膜), '荚膜管保护');
  ok(/致病性/.test(BACTERIA.structure.optional.荚膜), '并且与致病性有关');
  ok(/游动/.test(BACTERIA.structure.optional.鞭毛), '鞭毛管游动');
  ok(/没有叶绿体/.test(BACTERIA.structure.noChloroplast), '细菌没有叶绿体');
  ok(/分解者/.test(BACTERIA.structure.noChloroplast), '所以是分解者');
}

console.log('\n═══ 二、芽孢不是孢子：本章最容易错的一点 ═══');
{
  ok(BACTERIA.reproduction.way === '分裂生殖', '细菌靠分裂生殖');
  ok(/不到半小时/.test(BACTERIA.reproduction.detail), '环境适宜时不到半小时分裂一次');

  const sp = BACTERIA.reproduction.spore;
  eq(sp.name, '芽孢', '细菌的特殊结构叫芽孢');
  ok(/休眠体/.test(sp.what), '芽孢是休眠体');
  ok(/抵抗能力/.test(sp.what), '对不良环境有较强抵抗能力');
  ok(/不是生殖细胞/.test(sp.notReproduction), '明确写出芽孢不是生殖细胞');
  ok(/数量没有增加/.test(sp.notReproduction), '理由：数量没有增加');
  ok(/一个孢子能长成一个新个体/.test(sp.notReproduction), '并且和真菌的孢子做了对照');

  /* 计算题：4 小时 = 8 代 */
  eq(BACTERIA.reproduction.calc.a.includes('25 600'), true, '4 小时细菌数 = 100 × 2⁸ = 25600');
  ok(/8 代/.test(BACTERIA.reproduction.calc.a), '推导里写清了 4 小时 = 8 代');
}

console.log('\n═══ 三、真菌：真核，这是分水岭 ═══');
{
  ok(/细胞核/.test(FUNGI.structure.keyDifference), '真菌有细胞核');
  ok(/真核生物/.test(FUNGI.structure.keyDifference), '所以是真核生物');
  ok(/没有叶绿体/.test(FUNGI.structure.noChloroplast), '真菌也没有叶绿体');
  ok(/单细胞/.test(FUNGI.kinds.single.desc), '酵母菌是单细胞');
  ok(/菌丝/.test(FUNGI.kinds.multi.desc), '霉菌、蘑菇是多细胞，由菌丝构成');

  eq(Object.keys(FUNGI.hypha), ['直立菌丝', '营养菌丝'], '菌丝两种');
  ok(/顶端.*孢子/.test(FUNGI.hypha.直立菌丝), '直立菌丝顶端长孢子，管繁殖');
  ok(/吸收有机物/.test(FUNGI.hypha.营养菌丝), '营养菌丝吸收有机物，管吃饭');

  ok(FUNGI.reproduction.way === '孢子生殖', '真菌靠孢子生殖');
  ok(/发育成一个新个体/.test(FUNGI.reproduction.detail), '孢子能发育成新个体');
  ok(/出芽生殖/.test(FUNGI.reproduction.yeast), '酵母菌还能出芽生殖');
  ok(/孢子是繁殖，芽孢不是/.test(FUNGI.reproduction.vsBacillus), '一句话点透两者的区别');

  ok(/没有叶绿体/.test(FUNGI.laws.find(l => l.q === '为什么蘑菇不是植物').a), '蘑菇不是植物：没有叶绿体');
}

console.log('\n═══ 四、三类细胞对照：区别不在细胞壁，在细胞核 ═══');
{
  eq(CELL_COMPARE.rows.length, 8, '对照表八行');
  const nucleus = CELL_COMPARE.rows.find(r => r.part === '成形的细胞核');
  eq([nucleus.bacteria, nucleus.fungi, nucleus.plant, nucleus.animal], [false, true, true, true],
    '成形的细胞核：细菌无，真菌/植物/动物有');

  const wall = CELL_COMPARE.rows.find(r => r.part === '细胞壁');
  eq([wall.bacteria, wall.fungi, wall.plant, wall.animal], [true, true, true, false],
    '细胞壁：细菌有、真菌有、植物有、动物无');

  const chloro = CELL_COMPARE.rows.find(r => r.part === '叶绿体');
  eq([chloro.bacteria, chloro.fungi, chloro.plant, chloro.animal], [false, false, true, false],
    '叶绿体：只有植物有');

  const q1 = CELL_COMPARE.laws.find(l => l.q === '细菌与植物细胞最主要的区别是什么');
  ok(/没有成形的细胞核/.test(q1.a), '细菌与植物细胞的主要区别 = 没有成形的细胞核');
  ok(/不能说「细菌没有细胞壁」/.test(q1.a), '并且明确排除了「细菌没有细胞壁」这个错误答案');

  eq(cellType(false, false), '细菌（原核）', '无核无叶绿体 → 细菌');
  eq(cellType(true, false), '真菌或动物（真核，异养）', '有核无叶绿体 → 真菌或动物');
  eq(cellType(true, true), '植物（真核，自养）', '有核有叶绿体 → 植物');
}

console.log('\n═══ 五、在自然界：分解者、寄生、共生 ═══');
{
  eq(IN_NATURE.map(r => r.name), ['作为分解者参与物质循环', '引起动植物和人患病', '与动植物共生'], '三大作用');

  const dec = natureRoleOf('分解者');
  ok(/二氧化碳、水和无机盐/.test(dec.detail), '分解产物：二氧化碳、水和无机盐');
  ok(/堆积如山/.test(dec.counterfactual), '反证：没有分解者遗体就堆积如山');

  const sym = natureRoleOf('共生');
  eq(sym.examples.length, 4, '共生四个例子：地衣、根瘤、食草动物胃肠、人体肠道');
  const lichen = sym.examples.find(e => e.who === '地衣');
  eq(lichen.pair, '真菌 + 藻类', '地衣 = 真菌 + 藻类');
  ok(/光合作用/.test(lichen.how), '藻类管光合给有机物');
  ok(/水和无机盐/.test(lichen.how), '真菌管给水和无机盐');
  ok(/不是一种生物/.test(lichen.note), '地衣不是一种生物，是共生体');

  const nodule = sym.examples.find(e => e.who === '根瘤');
  eq(nodule.pair, '根瘤菌 + 豆科植物', '根瘤 = 根瘤菌 + 豆科植物');
  ok(/固氮|氮/.test(nodule.how), '根瘤菌管固氮');

  const gut = sym.examples.find(e => e.who === '人体肠道菌');
  ok(/B12/.test(gut.how) && /K/.test(gut.how), '肠道菌制造维生素 B12 和 K');
}

console.log('\n═══ 六、人类利用：发酵、防腐、抗生素、清洁能源 ═══');
{
  const yeast = fermentationOf('馒头');
  eq(yeast.microbe, '酵母菌', '馒头用酵母菌');
  ok(/酒精/.test(yeast.reaction) && /二氧化碳/.test(yeast.reaction), '酵母菌：葡萄糖 → 酒精 + CO2');

  const lacto = fermentationOf('酸奶');
  eq(lacto.microbe, '乳酸菌', '酸奶用乳酸菌');
  ok(/乳酸/.test(lacto.reaction), '乳酸菌：葡萄糖 → 乳酸');

  ok(/二氧化碳/.test(HUMAN_USE.fermentationNotes.馒头为什么膨大), '馒头膨大靠 CO2 撑出小孔');
  ok(/挥发/.test(HUMAN_USE.fermentationNotes.酒味为什么没了), '酒精在蒸烤时挥发，所以吃不出酒味');

  ok(/杀死/.test(HUMAN_USE.preservation.principle) && /抑制/.test(HUMAN_USE.preservation.principle),
    '防腐原理：杀死或抑制');
  ok(HUMAN_USE.preservation.methods.杀死.length > 0, '「杀死」类方法有');
  ok(HUMAN_USE.preservation.methods.抑制.length >= 5, '「抑制」类方法至少五种');

  ok(/杀死或抑制某些致病细菌/.test(HUMAN_USE.medicine.antibiotic), '抗生素定义：杀死或抑制致病细菌');
  ok(/弗莱明/.test(HUMAN_USE.medicine.first), '青霉素是弗莱明发现的');
  ok(/大肠杆菌/.test(HUMAN_USE.medicine.geneEngineering), '基因工程：把胰岛素基因转入大肠杆菌');

  ok(/甲烷菌/.test(HUMAN_USE.energy.methane), '沼气靠甲烷菌');
  ok(/没有氧气/.test(HUMAN_USE.energy.methane), '并且是无氧环境');
  ok(/净化/.test(HUMAN_USE.energy.sewage), '污水处理靠细菌净化');
}

console.log('\n═══ 七、超级细菌：是选择，不是学习 ═══');
{
  ok(/变异/.test(SUPERBUG.mechanism), '超级细菌由普通细菌变异而来');
  ok(/滥用/.test(SUPERBUG.mechanism), '根本原因是滥用抗生素');
  ok(/留下/.test(SUPERBUG.mechanism), '机制：抗生素杀死普通细菌，留下耐药菌');
  ok(/选择，不是学习/.test(SUPERBUG.core), '一句话点透：这是选择，不是学习');
  ok(/几十单位/.test(SUPERBUG.evidence) && /几百万单位/.test(SUPERBUG.evidence),
    '证据：过去几十单位青霉素，现在几百万单位也可能无效');
  ok(SUPERBUG.timeline.length >= 4, '时间线至少四步');
}

console.log('\n═══ 八、十二道易错题逐条判对 ═══');
{
  eq(TRAPS.length, 12, '十二道易错题');
  const t = (kw) => TRAPS.find(x => x.q.includes(kw));

  eq(t('没有细胞壁').answer, false, '「细菌没有细胞壁」→ 错（细菌有细胞壁）');
  eq(t('放大镜').answer, false, '「放大镜能观察细菌」→ 错');
  eq(t('原核生物').answer, false, '「真菌是原核生物」→ 错');
  eq(t('没有叶绿体').answer, true, '「真菌没有叶绿体」→ 对');
  eq(t('菌丝构成').answer, true, '「蘑菇由菌丝构成」→ 对');
  eq(t('就会生病').answer, false, '「有菌就生病」→ 错');
  eq(t('绝大多数').answer, true, '「绝大多数是分解者」→ 对');
  eq(t('光合作用').answer, false, '「分解有机物是光合作用」→ 错（是呼吸作用）');
  eq(t('不同的种类').answer, true, '「不同发酵食品用不同菌」→ 对');
  eq(t('腌肉').answer, true, '「腌肉靠盐抑制细菌」→ 对');
  eq(t('不会腐败变质').answer, false, '「抗生素药品不会变质」→ 错');
  eq(t('尽早服用').answer, false, '「生病尽早吃抗生素」→ 错');

  /* 那道选择题的解释要点 */
  const photo = t('光合作用');
  ok(/呼吸作用/.test(photo.why), '并给出了正确归类：呼吸作用');
  ok(/合成有机物/.test(photo.why), '并且对比了光合作用的特征：合成有机物');

  eq(trapOf('随便问一句'), null, '不在表里的返回 null');
}

console.log('\n═══ 九、出处合规 ═══');
{
  const all = [BACTERIA, ...BACTERIA.laws, FUNGI, ...FUNGI.laws, ...CELL_COMPARE.laws, ...IN_NATURE, SUPERBUG];
  const bad = all.filter(x => x && x.src && !/^八上·第五单元第四章/.test(x.src));
  eq(bad.length, 0, '所有 src 指向「八上·第五单元第四章」');
  const fake = all.filter(x => x && x.src && /p\.\d+/.test(x.src));
  eq(fake.length, 0, '不编页码');
}

console.log(`\n═══ ${fail === 0 ? '全过' : '有失败'} ${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail ? 1 : 0);
