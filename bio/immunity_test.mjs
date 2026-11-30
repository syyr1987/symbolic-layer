/**
 * immunity_test.mjs —— 八下第八单元第一章测试
 */
import {
  INFECTIOUS, IMMUNITY, VACCINE, AIDS, SKELETON, TRAPS,
  preventTypeOf, sourceOrPathogen, immunityTypeOf, antibodyRelation, trapOf,
} from './immunity.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);
const deep = (a, b, m) => eq(JSON.stringify(a), JSON.stringify(b), m);

console.log('── 一、传染病 ──');

ok(/由病原体.*引起的、能在人与人之间或人与动物之间传播/.test(INFECTIOUS.def), '传染病定义');
deep(INFECTIOUS.pathogen.kinds, ['细菌', '病毒', '寄生虫'], '病原体三类');
ok(/病原体 ≠ 传染源/.test(INFECTIOUS.pathogen.notSameAsSource), '病原体 ≠ 传染源');

/* 近视 vs 结膜炎 */
deep(INFECTIOUS.contrast.pair, ['近视', '病毒性结膜炎'], '对照：近视 vs 病毒性结膜炎');
ok(/自身眼部结构发生变化/.test(INFECTIOUS.contrast.why), '近视：自身结构变化');
ok(/外来的致病病毒/.test(INFECTIOUS.contrast.why), '结膜炎：外来病毒');
ok(/看病名不看器官/.test(INFECTIOUS.contrast.lesson), '判据：看病名不看器官');

/* 三环节 */
eq(INFECTIOUS.threeLinks.length, 3, '三个基本环节');
deep(INFECTIOUS.threeLinks.map(l => l.name), ['传染源', '传播途径', '易感人群'], '环节顺序');
ok(/人或动物/.test(INFECTIOUS.threeLinks[0].def), '传染源 = 人或动物');
ok(/一个活体/.test(INFECTIOUS.threeLinks[0].note), '传染源必须是活体');
deep(INFECTIOUS.threeLinks[1].kinds, ['空气传播', '饮食传播', '生物媒介传播'], '传播途径三类');
ok(/缺乏免疫力/.test(INFECTIOUS.threeLinks[2].def), '易感人群 = 缺乏免疫力');

/* 枢纽那条 */
ok(/必须同时具备/.test(INFECTIOUS.key), '三环节必须同时具备');
ok(/缺少其中任何一个环节，传染病就流行不起来/.test(INFECTIOUS.key), '缺一不可');

/* 预防三类 */
eq(INFECTIOUS.prevent.length, 3, '预防措施三类');
deep(INFECTIOUS.prevent.map(p => p.name), ['控制传染源', '切断传播途径', '保护易感人群'], '三类名称');
ok(/综合措施和重点措施相结合/.test(INFECTIOUS.strategy.principle), '策略：综合 + 重点');
eq(INFECTIOUS.strategy.cases.length, 3, '三个病种各有重点');
ok(/保护易感人群/.test(INFECTIOUS.strategy.cases[0].focus), '麻疹脊灰：重点保护易感人群');
ok(/切断传播途径/.test(INFECTIOUS.strategy.cases[1].focus), '蛔虫病：重点切断传播途径');

/* preventTypeOf */
eq(preventTypeOf('对病禽进行焚毁处理'), '控制传染源', '焚毁病禽 → 控制传染源');
eq(preventTypeOf('隔离患者'), '控制传染源', '隔离患者 → 控制传染源');
eq(preventTypeOf('餐具严格消毒'), '切断传播途径', '消毒餐具 → 切断传播途径');
eq(preventTypeOf('流感流行时戴口罩'), '切断传播途径', '戴口罩 → 切断传播途径');
eq(preventTypeOf('接种疫苗'), '保护易感人群', '接种疫苗 → 保护易感人群');
eq(preventTypeOf('体育锻炼'), '保护易感人群', '体育锻炼 → 保护易感人群');
eq(preventTypeOf('随便一句'), null, '判不出来返回 null');

/* sourceOrPathogen */
eq(sourceOrPathogen('艾滋病病毒'), '病原体', '艾滋病病毒 → 病原体');
eq(sourceOrPathogen('乙肝病毒的携带者'), '传染源', '携带者 → 传染源');
eq(sourceOrPathogen('结核杆菌'), '病原体', '结核杆菌 → 病原体');
eq(sourceOrPathogen('患手足口病的儿童'), '传染源', '患病儿童 → 传染源');
eq(sourceOrPathogen('携带 H5N1 的鸡'), '传染源', '病鸡 → 传染源');
eq(sourceOrPathogen('随便'), null, '判不出来返回 null');

console.log('── 二、三道防线 ──');

eq(IMMUNITY.lines.length, 3, '三道防线');
eq(IMMUNITY.lines[0].type, '非特异性', '第一道 = 非特异性');
eq(IMMUNITY.lines[1].type, '非特异性', '第二道 = 非特异性');
eq(IMMUNITY.lines[2].type, '特异性', '第三道 = 特异性');

deep(IMMUNITY.lines[0].parts, ['皮肤', '黏膜'], '第一道：皮肤和黏膜');
ok(/纤毛/.test(IMMUNITY.lines[0].how), '第一道含纤毛清扫');
ok(/90% 以上的链球菌/.test(IMMUNITY.lines[0].evidence), '证据：皮肤上 90% 链球菌被消灭');

ok(/溶菌酶/.test(IMMUNITY.lines[1].how), '第二道含溶菌酶');
ok(/吞噬细胞/.test(IMMUNITY.lines[1].parts.join()), '第二道含吞噬细胞');
ok(/破坏细菌的细胞壁/.test(IMMUNITY.lines[1].detail.溶菌酶), '溶菌酶：破坏细胞壁');
ok(/淋巴结、脾脏、肝脏/.test(IMMUNITY.lines[1].how), '吞噬细胞分布：淋巴结、脾脏、肝脏');

ok(/胸腺、淋巴结和脾/.test(IMMUNITY.lines[2].parts.join()), '第三道：免疫器官');
ok(/淋巴细胞/.test(IMMUNITY.lines[2].parts.join()), '第三道：淋巴细胞');
ok(/一把钥匙开一把锁/.test(IMMUNITY.lines[2].key), '抗体抗原结合 = 一把钥匙开一把锁');

/* 两类免疫 */
ok(/不针对某一种特定的病原体/.test(IMMUNITY.innate.features.join()), '非特异性：不针对特定病原体');
ok(/只针对某一特定的病原体/.test(IMMUNITY.adaptive.features.join()), '特异性：只针对特定病原体');
ok(/患过天花的人只获得对天花病毒的免疫力/.test(IMMUNITY.adaptive.example), '例：天花免疫不对麻疹');

/* 判据那条 */
eq(IMMUNITY.innate.criterion, '不针对特定病原体', '非特异性判据');
eq(IMMUNITY.adaptive.criterion, '只针对特定病原体', '特异性判据');
ok(/只是伴随现象，不是判据/.test(IMMUNITY.criterionNote), '「天生/后天」不是判据');

/* 三大功能 */
eq(IMMUNITY.functions.length, 3, '免疫三大功能');
deep(IMMUNITY.functions.map(f => f.name), ['防御', '清除', '监视'], '三功能名称');
ok(/肿瘤细胞/.test(IMMUNITY.functions[2].content), '监视功能：清肿瘤细胞');

/* 免疫不总有益 */
ok(/免疫并不总是对人体有益/.test(IMMUNITY.downside.principle), '免疫不总是有益');
eq(IMMUNITY.downside.cases.length, 2, '两个反面案例');
ok(/排斥/.test(IMMUNITY.downside.cases[0].what), '案例①器官移植排斥');
ok(/免疫功能过强/.test(IMMUNITY.downside.cases[1].what), '案例②过敏 = 功能过强');
ok(/不是免疫力低，是免疫力「过强」/.test(IMMUNITY.downside.cases[1].note), '过敏不是免疫力低');

console.log('── 三、计划免疫 ──');

ok(/失活的或减毒的病原体/.test(VACCINE.what), '疫苗 = 失活或减毒病原体');
ok(/产生相应的抗体/.test(VACCINE.how), '接种后产生相应抗体');
ok(/演习/.test(VACCINE.analogy), '疫苗 = 免疫系统的一次演习');

eq(VACCINE.plan.examples.length, 3, '三个疫苗例子');
ok(/卡介苗/.test(VACCINE.plan.examples[0].vaccine) && /结核病/.test(VACCINE.plan.examples[0].prevents), '卡介苗 → 结核病');
ok(/百白破/.test(VACCINE.plan.examples[1].vaccine), '百白破疫苗');
ok(/白喉/.test(VACCINE.plan.examples[1].prevents), '百白破预防白喉（OCR「白只」已订正）');
ok(/百日咳/.test(VACCINE.plan.examples[1].prevents) && /破伤风/.test(VACCINE.plan.examples[1].prevents), '百白破三种病');
eq(VACCINE.plan.caveat !== undefined, true, 'OCR 误识已标 caveat');
ok(/不是所有传染病都能靠疫苗预防/.test(VACCINE.limit), '疫苗有边界');

console.log('── 四、艾滋病 ──');

eq(AIDS.abbr, 'AIDS', 'AIDS');
eq(AIDS.pathogen, '人类免疫缺陷病毒（HIV）', '病原体 HIV');
ok(AIDS.existsIn.includes('血液'), '存在于血液');
ok(/瓦解人体的免疫系统/.test(AIDS.mechanism), '机制：瓦解免疫系统');
ok(/艾滋病本身不直接杀死人/.test(AIDS.key), '关键：不是病毒直接杀人');
ok(/真正致死的是「原本不致命的普通感染」/.test(AIDS.key), '死于普通感染');

eq(AIDS.routes.length, 5, '五条传播途径');
ok(AIDS.routes.some(r => /静脉注射毒品/.test(r.way)), '途径：静脉注射毒品');
ok(AIDS.routes.some(r => /分娩、哺乳/.test(r.way)), '途径：母婴');
ok(AIDS.notTransmit.some(t => /握手/.test(t)), '握手不传播');
ok(/不应歧视/.test(AIDS.attitude), '不应歧视');
eq(AIDS.day, '每年的 12 月 1 日', '世界艾滋病日 12 月 1 日');

console.log('── 五、骨架 ──');

eq(SKELETON.escalation.length, 3, '三道防线三级递进');
deep(SKELETON.escalation.map(e => e.strategy), ['挡在外面', '进来就地消灭', '记住这个敌人，下次快速反应'], '三级策略');
ok(/第一次遇到时来不及/.test(SKELETON.escalation[2].fails), '第三道的短板：第一次来不及');
ok(/易感人群/.test(SKELETON.bridge), '桥梁：「易感人群」这一环就是免疫在管的');
ok(/只看一条：针不针对特定病原体/.test(SKELETON.oneCriterion), '一条判据贯穿');

/* immunityTypeOf */
eq(immunityTypeOf('第一道'), '非特异性', '第一道 → 非特异性');
eq(immunityTypeOf('第三道'), '特异性', '第三道 → 特异性');
eq(immunityTypeOf('不存在'), null, '查不到返回 null');

/* antibodyRelation */
ok(/特异性/.test(antibodyRelation('抗体', '抗原')), '抗体/抗原关系');
eq(antibodyRelation('随便', '随便'), null, '判不出来返回 null');

console.log('── 六、易错点 ──');

eq(TRAPS.length, 12, '十二道易错题');

eq(TRAPS.find(t => /不属于传染源/.test(t.q)).answer, 'B', '艾滋病病毒不是传染源');
eq(TRAPS.find(t => /焚毁处理/.test(t.q)).answer, 'B', '焚毁病禽 = 控制传染源');
eq(TRAPS.find(t => /流行性感冒的传播途径/.test(t.q)).answer, 'C', '流感 = 空气和飞沫');
eq(TRAPS.find(t => /都是人天生就有的/.test(t.q)).answer, false, '特异性免疫不是天生的');
eq(TRAPS.find(t => /抗体是淋巴细胞受到抗原刺激后才产生的/.test(t.q)).answer, true, '抗体是受刺激后才产生');
eq(TRAPS.find(t => /都可以通过接种疫苗来预防/.test(t.q)).answer, false, '不是所有传染病都有疫苗');
eq(TRAPS.find(t => /免疫力低下/.test(t.q)).answer, false, '过敏是免疫力过强，不是低下');
eq(TRAPS.find(t => /直接破坏人体细胞/.test(t.q)).answer, false, 'HIV 瓦解免疫系统，不直接杀细胞');
eq(TRAPS.find(t => /握手、共同进餐/.test(t.q)).answer, false, '握手不传播');
eq(TRAPS.find(t => /近视和病毒性结膜炎/.test(t.q)).answer, false, '近视不是传染病');
eq(TRAPS.find(t => /缺少一个也可能流行/.test(t.q)).answer, false, '缺一个就流行不起来');
eq(TRAPS.find(t => /抓住一个环节就够了/.test(t.q)).answer, false, '要综合措施 + 重点措施');

/* 判断题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 14)}…」有解释`);
}

const r = trapOf('所有的传染病都可以通过接种疫苗来预防');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里返回 null');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
