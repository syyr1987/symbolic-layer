/**
 * evolution_test.mjs —— 八下第七单元第三章测试
 */
import {
  EVIDENCE_BOUNDARY, ORIGIN, FOSSIL, SELECTION, TRAPS,
  boundaryOf, fitnessOf, selectionTypeOf, dinoEvidence, trapOf,
} from './evolution.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);
const deep = (a, b, m) => eq(JSON.stringify(a), JSON.stringify(b), m);

console.log('── 一、骨架：三次推理三条边界 ──');

eq(EVIDENCE_BOUNDARY.steps.length, 3, '三次推理');
for (const s of EVIDENCE_BOUNDARY.steps) {
  ok(s.evidence && s.conclusion && s.boundary, `${s.name}：证据、结论、边界三样齐`);
}
ok(/只到有机物为止/.test(EVIDENCE_BOUNDARY.steps[0].boundary), '起源那步只到有机物');
ok(/顺序不等于机制/.test(EVIDENCE_BOUNDARY.steps[1].boundary), '化石那步只到顺序，不到机制');
ok(/只到「种群内比例变化」为止/.test(EVIDENCE_BOUNDARY.steps[2].boundary), '选择那步只到比例变化，不到新物种');

/* 教材自己承认的局限 */
ok(/还有很多问题没有弄清楚/.test(EVIDENCE_BOUNDARY.selfAwareness), '教材承认进化历程还有很多没弄清');
ok(/缺乏实验证据/.test(EVIDENCE_BOUNDARY.selfAwareness2), '教材承认有机物到生命缺乏实验证据');
ok(/证据和逻辑的运用/.test(EVIDENCE_BOUNDARY.skill), '本单元技能训练重点 = 证据和逻辑');

deep(boundaryOf('起源'), {
  conclusion: EVIDENCE_BOUNDARY.steps[0].conclusion,
  boundary: EVIDENCE_BOUNDARY.steps[0].boundary,
}, 'boundaryOf 能查');
eq(boundaryOf('不存在'), null, '查不到返回 null');

console.log('── 二、生命起源 ──');

ok(/不可能通过直接观察来获得/.test(ORIGIN.whySpeculation), '为什么只能推测：不能直接观察');
eq(ORIGIN.speculation.requirements.length, 3, '科学推测三要素');
ok(/确凿的证据/.test(ORIGIN.speculation.requirementsText), '要素①：确凿证据');
ok(/严密的逻辑/.test(ORIGIN.speculation.requirementsText), '要素②：严密逻辑');
ok(/丰富的联想和想象/.test(ORIGIN.speculation.requirementsText), '要素③：联想想象');

/* 原始大气 */
ok(/46 亿年前/.test(ORIGIN.earth.age), '地球 46 亿年前形成');
eq(ORIGIN.primitiveAtmosphere.gases.length, 6, '原始大气六种气体');
ok(ORIGIN.primitiveAtmosphere.gases.includes('甲烷'), '含甲烷');
ok(!ORIGIN.primitiveAtmosphere.gases.includes('氧气'), '原始大气成分里没有氧气');
ok(/原始大气中没有氧气/.test(ORIGIN.primitiveAtmosphere.key), '关键：原始大气没有氧气');

/* 米勒 */
eq(ORIGIN.miller.when, '1953 年', '米勒实验 1953 年');
deep(ORIGIN.miller.inputs, ['甲烷', '氨', '氢气', '水蒸气'], '米勒输入四种气体');
ok(/火花放电/.test(ORIGIN.miller.condition), '条件：火花放电模拟闪电');
ok(/多种氨基酸/.test(ORIGIN.miller.output), '产物：多种氨基酸');
ok(/不是蛋白质/.test(ORIGIN.miller.boundary), '边界：不是蛋白质，不是生命');

/* 陨石 */
ok(/默奇森镇/.test(ORIGIN.meteorite.where), '陨石落点：默奇森镇');
ok(/并非来自地球的氨基酸/.test(ORIGIN.meteorite.what), '陨石含非地球来源氨基酸');
ok(/两个不同的起源假说/.test(ORIGIN.meteorite.direction), '陨石证据指向另一个假说');

/* 海洋化学起源说 */
eq(ORIGIN.oceanTheory.path.length, 5, '海洋化学起源说五步');
ok(/10 亿年左右/.test(ORIGIN.oceanTheory.path[4]), '地球形成后 10 亿年左右出现原始生命');
ok(/稀薄的热汤/.test(ORIGIN.oceanTheory.path[3]), '原始海洋像一盆稀薄的热汤');
ok(/缺乏实验证据/.test(ORIGIN.oceanTheory.gap), '断点：有机物到生命缺实验证据');

/* 巴斯德 */
ok(/自然发生说|自发产生/.test(ORIGIN.pasteur.target), '巴斯德否定的是自然发生说');
ok(/加棉塞/.test(ORIGIN.pasteur.design), '对照设计：加棉塞 vs 开口');
ok(/来自瓶外/.test(ORIGIN.pasteur.conclusion), '结论：微生物来自瓶外');

eq(ORIGIN.nowImpossible.a, '不会', '现在不会再形成原始生命');
ok(ORIGIN.nowImpossible.why.length >= 2, '至少两条理由');

console.log('── 三、进化历程 ──');

ok(/遗体、遗物或生活痕迹/.test(FOSSIL.def), '化石三种形态：遗体、遗物、生活痕迹');
eq(FOSSIL.kinds.length, 3, '三种形态');
ok(/不是唯一证据/.test(FOSSIL.notOnly), '化石不是唯一证据');

eq(FOSSIL.methods.length, 2, '两类方法');
eq(FOSSIL.methods[0].name, '纵向比较', '方法①纵向比较');
eq(FOSSIL.methods[1].name, '横向比较', '方法②横向比较');
ok(/比较古老的地层/.test(FOSSIL.methods[0].example), '纵向：鱼类在古老地层');
ok(/共同的祖先进化而来/.test(FOSSIL.methods[1].example), '横向：马、蝙蝠、鹰有共同祖先');

ok(/细胞色素 c/.test(FOSSIL.molecular.method), '分子证据：细胞色素 c');
eq(FOSSIL.molecular.caveat !== undefined, true, '表格 OCR 串行，已标 caveat');

/* 过渡类型 */
ok(/既像鸟，又像爬行动物/.test(FOSSIL.transition.what), '郑氏始孔子鸟既像鸟又像爬行');
ok(/鸟类可能是由爬行类进化来/.test(FOSSIL.transition.inference), '推断：鸟类由爬行类进化来');

ok(/原核生物/.test(FOSSIL.earliest), '最早是原核生物，后来才有真核');

/* 总趋势：三句，不能加第四句 */
deep(FOSSIL.trend.three, ['由简单到复杂', '由低等到高等', '由水生到陆生'], '总趋势三句');
ok(/体型/.test(FOSSIL.trend.notIncluded), '「由小到大」不在趋势里，已标明');
ok(/并不意味着所有生物都朝着同一个方向走/.test(FOSSIL.trend.notLinear), '趋势不是所有生物都朝一个方向');

/* 恐龙两假说 */
eq(FOSSIL.dino.hypotheses.length, 2, '恐龙绝灭两假说');
eq(FOSSIL.dino.hypotheses[0].supports.length, 4, '假说 A 有四条支持证据');
eq(FOSSIL.dino.hypotheses[1].supports.length, 3, '假说 B 有三条支持证据');
ok(/有的支持假说，有的却不支持/.test(FOSSIL.dino.method), '方法：评价证据对假说的支持力度');
ok(/同一条时间线，两边都能拿来说话/.test(FOSSIL.dino.strengthNote), '同一批证据两边都能用');

/* dinoEvidence */
eq(dinoEvidence('恐龙灭绝的时间相对较短')?.hypothesis, 'dino.A', '「灭绝时间短」支持 A');
eq(dinoEvidence('恐龙还生存了几十万年')?.hypothesis, 'dino.B', '「还生存几十万年」支持 B');
eq(dinoEvidence('随便一句'), null, '查不到返回 null');

console.log('── 四、进化的原因 ──');

/* 桦尺蛾 */
eq(SELECTION.peppered.timeline.length, 2, '桦尺蛾两个时间点');
ok(/大多数.*浅色/.test(SELECTION.peppered.timeline[0].observation), '1850：浅色多');
ok(/深色.*常见类型/.test(SELECTION.peppered.timeline[1].observation), '1950：深色多');
ok(/杀死了地衣/.test(SELECTION.peppered.timeline[1].state), '原因：煤烟杀死地衣，树皮裸露变黑褐');
ok(/变的是树干的颜色/.test(SELECTION.peppered.key), '关键：不是蛾变了，是树干变了');
ok(/浅色桦尺蛾所剩无几/.test(SELECTION.peppered.experiment.result), '实验：浅色所剩无几');
ok(/不是有意识/.test(SELECTION.peppered.experiment.agent), '鸟不是有意识挑选品种');

/* 保护色 */
ok(/体色与周围环境的色彩非常相似/.test(SELECTION.camouflage.def), '保护色定义');
ok(/不要特意寻找某种颜色/.test(SELECTION.camouflage.simulation.bias), '模拟实验关键：不能特意找某色');
ok(/产生 3 个后代/.test(SELECTION.camouflage.simulation.reproduce), '每个幸存者产生 3 个后代');
ok(/至少 4 次/.test(SELECTION.camouflage.simulation.rounds), '重复至少 4 次');

/* 达尔文五步 */
eq(SELECTION.darwin.chain.length, 5, '自然选择五步');
deep(SELECTION.darwin.chain.map(s => s.name), ['过度繁殖', '生存斗争', '遗传和变异', '适者生存', '不适者被淘汰'], '五步顺序不能乱');
eq(SELECTION.darwin.year, 1859, '《物种起源》1859 年');
ok(/适应者生存，不适应者被淘汰/.test(SELECTION.darwin.def), '自然选择定义');
ok(/变异是不定向的，选择是定向的/.test(SELECTION.darwin.notDirected), '核心区分：变异不定向，选择定向');
ok(/不是环境让生物「产生」/.test(SELECTION.darwin.notDirected), '不是环境「产生」有利变异，是「筛」出来');
ok(/并不能进行科学的解释/.test(SELECTION.darwin.limit), '达尔文的局限：解释不了遗传变异的原因');

/* 长颈鹿 */
ok(/颈的长短是可以遗传的/.test(SELECTION.giraffe.premise), '长颈鹿前提：颈长短可遗传');
ok(/颈短的就被淘汰/.test(SELECTION.giraffe.result), '结果：颈短被淘汰');
ok(/用进废退/.test(SELECTION.giraffe.wrong), '常见错解 = 用进废退，不是自然选择');

/* fitnessOf：环境决定有利还是不利 */
eq(fitnessOf('深色', '黑褐色树干'), '有利', '深色 + 黑褐树干 → 有利');
eq(fitnessOf('浅色', '黑褐色树干'), '不利', '浅色 + 黑褐树干 → 不利');
eq(fitnessOf('浅色', '长满地衣的树干'), '有利', '浅色 + 地衣树干 → 有利');
eq(fitnessOf('深色', '长满地衣的树干'), '不利', '深色 + 地衣树干 → 不利');
eq(fitnessOf('随便', '随便'), null, '判不出来返回 null');

/* selectionTypeOf */
eq(selectionTypeOf('人们根据需要有选择地培育家鸽'), '人工选择', '人工选择');
eq(selectionTypeOf('环境变化使耐药菌存活下来'), '自然选择', '自然选择');
eq(selectionTypeOf('随便一句'), null, '判不出来返回 null');

console.log('── 五、易错点 ──');

ok(TRAPS.length >= 10, `易错题 ${TRAPS.length} 道（≥10）`);

const t1 = TRAPS.find(t => /原始大气中存在着氧气/.test(t.q));
eq(t1.answer, false, '原始大气没有氧气');

const t2 = TRAPS.find(t => /蛋白质等有机物/.test(t.q));
eq(t2.answer, false, '米勒合成氨基酸不是蛋白质');
ok(/单位不等于蛋白质/.test(t2.why), '解释要点：氨基酸是单位，蛋白质是整体');

const t3 = TRAPS.find(t => /唯一证据/.test(t.q));
eq(t3.answer, false, '化石不是唯一证据');

const t4 = TRAPS.find(t => /较晚近的地层中不可能找到低等生物/.test(t.q));
eq(t4.answer, false, '晚近地层也能找到低等生物化石');

const t5 = TRAPS.find(t => /永远都有利于/.test(t.q));
eq(t5.answer, false, '「永远有利」错，环境会变');

const t6 = TRAPS.find(t => /箭毒蛙/.test(t.q));
eq(t6.answer, false, '箭毒蛙能用自然选择解释（警戒色）');

const t7 = TRAPS.find(t => /一定都有利于适应环境/.test(t.q));
eq(t7.answer, false, '变异不定向，多数中性');

const t8 = TRAPS.find(t => /不合理的是/.test(t.q));
eq(t8.answer, 'B', '进化总趋势不含「体型小到大」');

/* 超级细菌联动：这条必须串起来 */
const t9 = TRAPS.find(t => /青霉素/.test(t.q));
ok(/筛/.test(t9.answer), '青霉素：是筛出来，不是学会');
ok(/超级细菌/.test(t9.link), '和八上第四章超级细菌是同一机制');

/* 判断题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 14)}…」有解释`);
}

/* trapOf */
const r = trapOf('化石是研究生物进化的唯一证据');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里返回 null');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
