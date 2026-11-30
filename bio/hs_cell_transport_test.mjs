/**
 * bio/hs_cell_transport_test.mjs —— 高中必修1 第4章 细胞的物质输入和输出
 */
import {
  OSMOSIS, ANIMAL_CELL, PLANT_CELL, EXPERIMENT, PASSIVE,
  TRANSPORT_PROTEIN, CHANNEL_HISTORY, ACTIVE, BULK, COMPARE,
  SKELETON, TRAPS,
  transportOf, proteinTypeOf, waterFlowOf, canPassFreely, trapOf,
} from './hs_cell_transport.mjs';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, msg) {
  if (cond) { pass++; } else { fail++; fails.push(msg); }
}
function eq(a, b, msg) {
  if (a === b) { pass++; } else { fail++; fails.push(`${msg}（实际 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}）`); }
}
function has(str, sub, msg) {
  ok(String(str).includes(sub), `${msg}（应含「${sub}」）`);
}
function hasNot(str, sub, msg) {
  ok(!String(str).includes(sub), `${msg}（不应含「${sub}」）`);
}

/* ═══════ 一、渗透作用 ═══════ */
console.log('\n【渗透作用】');
eq(OSMOSIS.name.cn, '渗透作用', '渗透作用中文名');
eq(OSMOSIS.name.en, 'osmosis', 'osmosis');
has(OSMOSIS.def, '水分子（或其他溶剂分子）通过半透膜的扩散', '渗透作用定义');
has(OSMOSIS.direction, '水的相对含量高的一侧向水的相对含量低的一侧', '渗透方向：水相对含量高→低');
has(OSMOSIS.directionKey, '不是「溶质浓度」', '方向看水相对含量不看溶质浓度');

has(OSMOSIS.funnel.setup, '长颈漏斗', '长颈漏斗');
has(OSMOSIS.funnel.setup, '蔗糖溶液', '漏斗内蔗糖溶液');
has(OSMOSIS.funnel.material, '玻璃纸（又叫赛璐玢）是一种半透膜', '玻璃纸是半透膜');
has(OSMOSIS.funnel.material, '水分子可以自由透过它，而蔗糖分子则不能', '半透膜只让水过');
has(OSMOSIS.funnel.result, '漏斗管内的液面上升', '液面上升');

eq(OSMOSIS.questions.length, 3, '问题探讨三问');
has(OSMOSIS.questions[0].a, '静水压增大到与渗透压相等时', '不会无限升高：静水压平衡');
has(OSMOSIS.questions[1].a, '蔗糖分子也能自由通过', '纱布不是半透膜');
has(OSMOSIS.questions[1].key, '孔的大小只让溶剂过、不让溶质过', '半透膜关键在孔径选择');
has(OSMOSIS.questions[2].a, '两侧浓度相同，没有浓度差', '同浓度无净移动');

eq(OSMOSIS.conditions.length, 2, '渗透作用两条件');
ok(OSMOSIS.conditions[0].includes('半透膜'), '条件1 半透膜');
ok(OSMOSIS.conditions[1].includes('浓度差'), '条件2 浓度差');
has(OSMOSIS.conditionNote, '缺一不可', '两条件缺一不可');

/* ═══════ 二、动物细胞 ═══════ */
console.log('\n【动物细胞】');
has(ANIMAL_CELL.material, '红细胞', '材料是红细胞');
eq(ANIMAL_CELL.three.length, 3, '三种情况');
has(ANIMAL_CELL.three[0].when, '低', '情况1 外界浓度低');
eq(ANIMAL_CELL.three[0].what, '细胞吸水膨胀', '低→吸水膨胀');
has(ANIMAL_CELL.three[1].when, '高', '情况2 外界浓度高');
eq(ANIMAL_CELL.three[1].what, '细胞失水皱缩', '高→失水皱缩');
eq(ANIMAL_CELL.three[2].what, '细胞形态不变', '等→形态不变');
has(ANIMAL_CELL.principle, '都是通过渗透作用', '动物细胞靠渗透作用');

eq(ANIMAL_CELL.questions.length, 4, '思考题四问');
has(ANIMAL_CELL.questions[0].a, '血红蛋白相当于漏斗内的蔗糖', '血红蛋白相当于蔗糖');
has(ANIMAL_CELL.questions[2].a, '不一定', '低浓度不一定涨破');
has(ANIMAL_CELL.questions[3].a, '细胞内外溶液的浓度差', '取决于浓度差');

has(ANIMAL_CELL.saline.what, '0.9% 的氯化钠溶液', '生理盐水 0.9%');
has(ANIMAL_CELL.saline.why, '血浆渗透压相当', '生理盐水与血浆渗透压相当');
has(ANIMAL_CELL.saline.link, '第2章', '与第2章无机盐呼应');

/* ═══════ 三、植物细胞 ═══════ */
console.log('\n【植物细胞】');
eq(PLANT_CELL.differences.length, 2, '与动物细胞两处区别');
has(PLANT_CELL.differences[0], '细胞壁', '区别1 有细胞壁');
has(PLANT_CELL.differences[1], '中央液泡', '区别2 有中央液泡');

has(PLANT_CELL.wall.permeability, '细胞壁是全透性的', '细胞壁全透性');
has(PLANT_CELL.wall.role, '伸缩性比较小', '细胞壁伸缩性小');
has(PLANT_CELL.wall.key, '真正起半透膜作用的是里面的原生质层', '半透膜是原生质层不是细胞壁');

has(PLANT_CELL.vacuole.consequence, '液泡里面的细胞液', '细胞内液体主要是细胞液');
has(PLANT_CELL.vacuole.note, '主要是指水经过原生质层进出液泡', '水进出指经原生质层进液泡');

const pl = PLANT_CELL.protoplastLayer;
eq(pl.name.cn, '原生质层', '原生质层');
eq(pl.def, '细胞膜和液泡膜以及两层膜之间的细胞质称为原生质层', '原生质层定义');
eq(pl.parts.length, 3, '原生质层三部分');
ok(pl.parts.includes('细胞膜'), '含细胞膜');
ok(pl.parts.includes('液泡膜'), '含液泡膜');
ok(pl.parts.includes('两层膜之间的细胞质'), '含中间细胞质');
has(pl.exclude, '不包括细胞壁', '原生质层不含细胞壁');
has(pl.exclude, '不包括液泡里的细胞液', '原生质层不含细胞液');
has(pl.semipermeable, '相当于一层半透膜', '原生质层相当于半透膜');

const pm = PLANT_CELL.plasmolysis;
eq(pm.name.cn, '质壁分离', '质壁分离');
has(pm.out.when, '细胞液的浓度小于外界溶液的浓度', '失水条件');
has(pm.out.process, '细胞液中的水就透过原生质层进入外界溶液中', '失水过程');
has(pm.out.why, '原生质层比细胞壁的伸缩性大', '原生质层伸缩性大');
has(pm.out.key, '缩得更多', '原生质层缩得更多');
has(pm.back.when, '细胞液的浓度大于外界溶液的浓度', '吸水条件');
has(pm.back.result, '质壁分离的复原', '复原');
has(pm.note, '「质」指原生质层', '质壁的质指原生质层');

eq(PLANT_CELL.daily.length, 3, '生活现象三个');
has(PLANT_CELL.daily[0].what, '硬挺', '萎蔫菜叶泡清水变硬挺');
has(PLANT_CELL.daily[1].why, '细胞失水', '白菜放盐失水');
has(PLANT_CELL.daily[2].what, '烧苗', '施肥过多烧苗');

has(PLANT_CELL.whoCanPlasmolyze, '并不是该植物的所有活细胞都能发生质壁分离', '不是所有活细胞都能质壁分离');
has(PLANT_CELL.whoCanPlasmolyze, '大液泡', '需有大液泡');
has(PLANT_CELL.whoCanNote, '根尖分生区细胞没有大液泡', '根尖分生区无大液泡');

/* ═══════ 四、探究实验 ═══════ */
console.log('\n【探究实验】');
has(EXPERIMENT.title, '探究植物细胞的吸水和失水', '实验标题');
has(EXPERIMENT.question, '原生质层是否相当于一层半透膜', '实验问题');
has(EXPERIMENT.hypothesis.def, '假设是对问题所作的尝试性回答', '假设定义');
has(EXPERIMENT.hypothesis.how, '不是凭空猜测', '假设不是凭空猜');

eq(EXPERIMENT.designQuestions.length, 4, '设计四问');
has(EXPERIMENT.material.cell, '紫色的洋葱鳞片叶', '材料：紫色洋葱鳞片叶');
has(EXPERIMENT.material.whyPurple, '液泡是紫色的', '为什么用紫色：便于观察液泡');
eq(EXPERIMENT.material.reagents.length, 2, '两种试剂');
has(EXPERIMENT.material.reagents[0].name, '0.3 g/mL 的蔗糖溶液', '0.3 g/mL 蔗糖');
has(EXPERIMENT.material.reagents[1].name, '清水', '清水');
has(EXPERIMENT.material.whySucrose, '蔗糖分子不能透过原生质层', '蔗糖不能透过');
has(EXPERIMENT.material.whySucrose, '甘油、乙二醇', '甘油乙二醇能进入会复原');

eq(EXPERIMENT.steps.length, 7, '实验七步');
has(EXPERIMENT.steps[0], '撕下表皮', '第1步 撕表皮');
has(EXPERIMENT.steps[3], '用吸水纸引流', '第4步 引流');
has(EXPERIMENT.steps[5], '滴入清水', '第6步 滴清水');

has(EXPERIMENT.principleOfDrain, '一侧滴液、另一侧用吸水纸吸', '引流原理');
eq(EXPERIMENT.observe.length, 3, '三个观察指标');
has(EXPERIMENT.cellSizeKey, '细胞整体大小几乎不变', '细胞整体大小不变');
has(EXPERIMENT.conclusion, '原生质层相当于一层半透膜', '实验结论');

/* ═══════ 五、被动运输 ═══════ */
console.log('\n【被动运输】');
eq(PASSIVE.name.cn, '被动运输', '被动运输');
has(PASSIVE.def, '不需要消耗细胞内化学反应所释放的能量', '被动运输不耗能');
eq(PASSIVE.kinds.length, 2, '被动运输两类');
ok(PASSIVE.kinds.includes('自由扩散'), '含自由扩散');
ok(PASSIVE.kinds.includes('协助扩散'), '含协助扩散');
has(PASSIVE.common, '顺浓度梯度', '共同点：顺浓度');
has(PASSIVE.rate, '还与转运蛋白的数量有关', '协助扩散受转运蛋白数量限制');
has(PASSIVE.rateKey, '会饱和', '协助扩散会饱和');

const fd = PASSIVE.freeDiffusion;
eq(fd.name.cn, '自由扩散', '自由扩散');
eq(fd.name.alias[0], '简单扩散', '又叫简单扩散');
has(fd.def, '通过简单的扩散作用进出细胞', '自由扩散定义');
eq(fd.who.length, 3, '三类能自由扩散的物质');
has(fd.who[0], '氧和二氧化碳', 'O2 CO2 自由扩散');
has(fd.who[1], '甘油、乙醇、苯', '甘油乙醇苯自由扩散');
eq(fd.examples.length, 2, '两个例子');
has(fd.examples[0].how, '肺泡内氧的浓度大于肺泡细胞内部氧的浓度', '肺泡氧进入细胞');
has(fd.examples[1].how, '二氧化碳便通过扩散作用排出细胞', '二氧化碳排出');
has(fd.q, '甘油、乙醇等分子为什么能以自由扩散', '思考题');
has(fd.a, '脂溶性', '答案：脂溶性');

const fcd = PASSIVE.facilitatedDiffusion;
eq(fcd.name.cn, '协助扩散', '协助扩散');
eq(fcd.name.alias[0], '易化扩散', '又叫易化扩散');
has(fcd.def, '借助膜上的转运蛋白', '协助扩散靠转运蛋白');
has(fcd.why, '葡萄糖、氨基酸等，不能自由地通过细胞膜', '葡萄糖氨基酸不能自由通过');
has(fcd.key, '仍然是「顺浓度梯度」', '协助扩散仍顺浓度');
has(fcd.key, '仍然「不消耗能量」', '协助扩散不耗能');

has(PASSIVE.water.oldView, '过去人们普遍认为', '旧观点：水只自由扩散');
has(PASSIVE.water.newView, '水分子更多的是借助细胞膜上的水通道蛋白', '新观点：更多靠水通道蛋白');
has(PASSIVE.water.both, '既可以通过自由扩散，也可以借助通道蛋白', '水两条路都走');

/* ═══════ 六、转运蛋白 ═══════ */
console.log('\n【转运蛋白】');
eq(TRANSPORT_PROTEIN.name.cn, '转运蛋白', '转运蛋白');
eq(TRANSPORT_PROTEIN.kinds.length, 2, '两类转运蛋白');
const carrier = TRANSPORT_PROTEIN.kinds[0];
const channel = TRANSPORT_PROTEIN.kinds[1];

eq(carrier.name, '载体蛋白', '载体蛋白');
eq(carrier.en, 'carrier protein', 'carrier protein');
has(carrier.def, '只容许与自身结合部位相适应的分子或离子通过', '载体有结合部位');
has(carrier.def, '每次转运时都会发生自身构象的改变', '载体转运要变构象');
has(carrier.mechanism, '结合 → 构象改变 → 释放', '载体机制四步');
has(carrier.saturation, '转运速率有上限', '载体有饱和');

eq(channel.name, '通道蛋白', '通道蛋白');
eq(channel.en, 'channel protein', 'channel protein');
has(channel.def, '直径和形状相适配、大小和电荷相适宜', '通道有尺寸电荷要求');
has(channel.key2, '不需要与通道蛋白结合', '通道不结合');
has(channel.mechanism, '开 → 过 → 关', '通道机制');

has(TRANSPORT_PROTEIN.difference, '载体蛋白转运时会发生自身构象的改变', '差异：载体变构象');
has(TRANSPORT_PROTEIN.difference, '通道蛋白转运时不需要与被转运的物质结合', '差异：通道不结合');
has(TRANSPORT_PROTEIN.specificity, '一种转运蛋白往往只适合转运特定的物质', '转运蛋白专一性');
has(TRANSPORT_PROTEIN.core, '这也是细胞膜具有选择透过性的结构基础', '选择透过性的结构基础');
has(TRANSPORT_PROTEIN.core, '转运蛋白的种类和数量', '基础是转运蛋白种类数量');

/* ═══════ 七、通道蛋白探索史 ═══════ */
console.log('\n【通道蛋白史】');
has(CHANNEL_HISTORY.whyDoubted, '水分子比较小', '当初不信有通道：水分子小');
has(CHANNEL_HISTORY.clue, '远大于自由扩散的速率', '线索：肾脏水运输速率过快');

eq(CHANNEL_HISTORY.timeline.length, 7, '科学史七个节点');
const tl = CHANNEL_HISTORY.timeline;
eq(tl[0].when, '1950 年', '1950');
has(tl[0].what, '氢的同位素标记的水分子', '1950 用氢同位素标记水');
has(tl[0].what, '速率高于通过人工膜', '1950 天然膜快于人工膜');
has(tl[0].inference, '并没有真正鉴定出', '1950 只推断未证实');

has(tl[1].what, '钾离子的通道', '1960s 提出钾通道');
has(tl[1].limit, '缺乏有效的研究工具', '1960s 缺工具');

eq(tl[2].who, '德国科学家内尔和萨克曼', '内尔和萨克曼');
has(tl[2].what, '膜片钳法', '膜片钳法');
has(tl[2].honor, '1991 年的诺贝尔生理学或医学奖', '膜片钳获 1991 诺奖');

has(tl[3].what, '蚕豆保卫细胞', '1980s 蚕豆保卫细胞钾通道');

eq(tl[4].when, '1988 年', '1988');
has(tl[4].who, '阿格雷（P. Agre）', '阿格雷');
has(tl[4].what, '分离出来', '1988 分离出水通道蛋白');
has(tl[4].key, '「推断」变成「证实」', '1988 推断变证实');

eq(tl[5].when, '1998 年', '1998');
has(tl[5].who, '麦金农（R. MacKinnon）', '麦金农');
has(tl[5].what, '立体结构', '1998 解析钾通道立体结构');

has(tl[6].when, '2003 年 10 月 8 日', '2003-10-08');
has(tl[6].what, '诺贝尔化学奖', '2003 诺贝尔化学奖');

has(CHANNEL_HISTORY.numbers.human, '13 种水通道蛋白', '人体 13 种水通道蛋白');
has(CHANNEL_HISTORY.numbers.humanRole, '肾小管的重吸收', '水通道与肾小管重吸收');
has(CHANNEL_HISTORY.numbers.arabidopsis, '35 种', '拟南芥 35 种');
has(CHANNEL_HISTORY.lesson, '中间卡的不是想法，是工具', '方法论：卡的是工具');

/* ═══════ 八、主动运输 ═══════ */
console.log('\n【主动运输】');
eq(ACTIVE.name.cn, '主动运输', '主动运输');
has(ACTIVE.def, '逆浓度梯度进行跨膜运输', '主动运输逆浓度');
has(ACTIVE.def, '需要载体蛋白的协助', '主动运输需载体');
has(ACTIVE.def, '消耗细胞内化学反应所释放的能量', '主动运输耗能');
eq(ACTIVE.three.length, 3, '主动运输三要素');

has(ACTIVE.intro.case, '甲状腺滤泡上皮细胞吸收碘', '问题探讨：甲状腺吸碘');
has(ACTIVE.intro.fact, '高 20~25 倍', '碘浓度高 20~25 倍');
eq(ACTIVE.intro.questions.length, 3, '问题探讨三问');
has(ACTIVE.intro.questions[0].a, '不是', '不是被动运输');
has(ACTIVE.intro.questions[1].a, '逆水行舟', '逆水行舟比喻');
has(ACTIVE.intro.questions[2].a, '有普遍性', '有普遍性');

eq(ACTIVE.againstGradient.length, 4, '逆浓度四个例子');
has(ACTIVE.againstGradient[1], 'K+ 的浓度比血浆高 30 倍', '红细胞 K+ 高 30 倍');
has(ACTIVE.againstGradient[2], '比周围水环境高 63 倍', '轮藻 K+ 高 63 倍');
has(ACTIVE.againstGradient[3], '高 20~25 倍', '甲状腺碘高 20~25 倍');

eq(ACTIVE.mechanism.length, 4, '主动运输机制四步');
has(ACTIVE.mechanism[0], '与膜上载体蛋白的特定部位结合', '第1步 结合');
has(ACTIVE.mechanism[1], '载体蛋白的空间结构发生变化', '第2步 变构象');
has(ACTIVE.mechanism[3], '恢复原状', '第4步 恢复原状');
has(ACTIVE.specificity, '一种载体蛋白通常只适合与一种或一类离子或分子结合', '载体专一性');
has(ACTIVE.energy, 'ATP 水解为 ADP 和 Pi', '能量来自 ATP');
has(ACTIVE.meaning, '选择吸收所需要的物质', '主动运输意义：选择吸收');
has(ACTIVE.meaningKey, '由细胞说了算', '主动运输是细胞的选择权');

has(ACTIVE.disease.case, '囊性纤维化', '囊性纤维化');
has(ACTIVE.disease.cause, '转运氯离子的载体蛋白的功能发生异常', '囊性纤维化是载体蛋白异常');
has(ACTIVE.disease.cause, '黏液增多', '黏液增多');

/* ═══════ 九、胞吞胞吐 ═══════ */
console.log('\n【胞吞胞吐】');
has(BULK.why, '对于像蛋白质和多糖这样的生物大分子的运输却无能为力', '转运蛋白对大分子无能为力');
has(BULK.whyDeep, '要求分子小到能进结合部位或通道', '大分子进不去的原因');

eq(BULK.endocytosis.name.cn, '胞吞', '胞吞');
eq(BULK.endocytosis.name.en, 'endocytosis', 'endocytosis');
has(BULK.endocytosis.def, '细胞膜内陷形成小囊', '胞吞：膜内陷');
has(BULK.endocytosis.def, '小囊从细胞膜上分离下来，形成囊泡', '胞吞：分离成囊泡');
eq(BULK.endocytosis.steps.length, 4, '胞吞四步');
has(BULK.endocytosis.note, '可以被溶酶体降解', '胞吞囊泡可被溶酶体降解');

eq(BULK.exocytosis.name.cn, '胞吐', '胞吐');
eq(BULK.exocytosis.name.en, 'exocytosis', 'exocytosis');
has(BULK.exocytosis.def, '与细胞膜融合，将大分子排出细胞', '胞吐：与膜融合排出');
eq(BULK.exocytosis.steps.length, 4, '胞吐四步');

has(BULK.common, '也需要消耗细胞呼吸所释放的能量', '胞吞胞吐耗能');
has(BULK.common, '是普遍存在的现象', '胞吞胞吐普遍存在');
has(BULK.notCrossMembrane, '物质没有穿过膜', '胞吞胞吐不是穿过膜');
has(BULK.relationToMembrane, '膜的流动性', '胞吞胞吐靠流动性');

eq(BULK.examples.length, 5, '五个例子');
has(BULK.examples[0].case, '变形虫', '例：变形虫摄取');
has(BULK.examples[2].case, '乳腺细胞', '例：乳腺细胞分泌蛋白');
has(BULK.examples[4].case, '消化酶', '例：消化酶分泌');

has(BULK.dysentery.what, '痢疾内变形虫', '痢疾内变形虫');
has(BULK.dysentery.what, '阿米巴痢疾', '阿米巴痢疾');
has(BULK.dysentery.double, '两个方向都用上了', '痢疾内变形虫两个方向都用了');
has(BULK.dysentery.prevention, '注意个人饮食卫生', '预防：饮食卫生');

has(BULK.a1, '离不开膜的流动性', '思考题1答案');
has(BULK.a2, '直接进入内质网腔', '思考题2答案：进内质网腔');

/* ═══════ 十、四类对比 ═══════ */
console.log('\n【四类对比】');
eq(COMPARE.rows.length, 4, '四种方式');
const r0 = COMPARE.rows[0], r1 = COMPARE.rows[1], r2 = COMPARE.rows[2], r3 = COMPARE.rows[3];
eq(r0.way, '自由扩散', '第1行 自由扩散');
eq(r0.direction, '顺浓度梯度', '自由扩散顺浓度');
eq(r0.protein, '不需要', '自由扩散不需蛋白');
eq(r0.energy, '不消耗', '自由扩散不耗能');
has(r0.examples, 'O2、CO2', '自由扩散例：O2 CO2');

eq(r1.way, '协助扩散', '第2行 协助扩散');
eq(r1.direction, '顺浓度梯度', '协助扩散顺浓度');
has(r1.protein, '需要', '协助扩散需蛋白');
eq(r1.energy, '不消耗', '协助扩散不耗能');
has(r1.examples, '葡萄糖进红细胞', '协助扩散例：葡萄糖进红细胞');

eq(r2.way, '主动运输', '第3行 主动运输');
eq(r2.direction, '逆浓度梯度', '主动运输逆浓度');
has(r2.protein, '需要（载体）', '主动运输需载体');
eq(r2.energy, '消耗', '主动运输耗能');
has(r2.examples, '碘进甲状腺细胞', '主动运输例：碘进甲状腺');

eq(r3.way, '胞吞胞吐', '第4行 胞吞胞吐');
eq(r3.energy, '消耗', '胞吞胞吐耗能');
has(r3.examples, '蛋白质、多糖', '胞吞胞吐例：蛋白质多糖');

eq(COMPARE.criteria.length, 3, '三条判据');
has(COMPARE.criteria[0], '先看是不是大分子', '判据1 先判大分子');
has(COMPARE.criteria[1], '顺浓度', '判据2 看方向');
has(COMPARE.criteria[2], '要不要转运蛋白', '判据3 看要不要蛋白');
has(COMPARE.trap, '不等于', '需转运蛋白不等于主动运输');
has(COMPARE.trap, '分界是「耗不耗能 / 顺不顺浓度」', '分界是耗能和方向');

has(COMPARE.conclusion, '这也是细胞膜具有选择透过性的结构基础', '收口句：选择透过性结构基础');
has(COMPARE.conclusion, '离不开膜上磷脂双分子层的流动性', '收口句：离不开流动性');
has(COMPARE.linkCh3, '第3章', '与第3章接口');

/* ═══════ 十一、骨架 ═══════ */
console.log('\n【本章骨架】');
has(SKELETON.line, '能量消耗是分界线', '骨架：能量消耗是分界线');
eq(SKELETON.corrections.length, 4, '四个「不是特例是普遍」');
has(SKELETON.corrections[0].oldView, '水分子都是通过自由扩散', '纠正1 旧观点水只自由扩散');
has(SKELETON.corrections[0].newView, '水通道蛋白', '纠正1 新观点水通道蛋白');
has(SKELETON.corrections[1].newView, '普遍存在于动植物和微生物细胞中', '纠正2 主动运输普遍');
has(SKELETON.corrections[2].newView, '大部分细胞', '纠正3 胞吞胞吐普遍');
has(SKELETON.corrections[3].oldView, '细胞膜相当于一层半透膜', '纠正4 旧观点膜=半透膜');
has(SKELETON.corrections[3].newView, '细胞膜与半透膜是有区别的', '纠正4 新观点膜≠半透膜');
has(SKELETON.correctionLesson, '先给一个简化模型，再用新证据说「其实更复杂」', '方法论：简化模型→修正');
has(SKELETON.correctionLesson, '第3章', '与第3章假说修正呼应');

has(SKELETON.selectivity.def, '选择透过性', '选择透过性');
has(SKELETON.selectivity.basis, '转运蛋白的种类和数量', '选择透过性的基础');
has(SKELETON.selectivity.oneLine, '物理载体就是那一堆转运蛋白', '选择透过性的物理载体');
has(SKELETON.method, '先固定一个条件看结果', '方法论：固定条件再看变化');
eq(SKELETON.goals.length, 3, '三个发展目标');
has(SKELETON.goals[0], '认同生命的自主性', '目标1 生命自主性');
has(SKELETON.goals[1], '蔬菜腌制', '目标2 解释蔬菜腌制');

/* ═══════ 十二、易错题 ═══════ */
console.log('\n【易错题】');
ok(TRAPS.length >= 38, `易错题不少于 38 道（实际 ${TRAPS.length}）`);
for (const t of TRAPS) {
  ok(typeof t.q === 'string' && t.q.length > 0, `题目非空：${t.q.slice(0, 12)}`);
  ok(typeof t.answer === 'boolean', `答案布尔：${t.q.slice(0, 12)}`);
  ok(typeof t.why === 'string' && t.why.length > 10, `理由充分：${t.q.slice(0, 12)}`);
}
const tCount = TRAPS.filter(t => t.answer === true).length;
const fCount = TRAPS.filter(t => t.answer === false).length;
ok(tCount > 8 && fCount > 8, `对错分布合理（对 ${tCount}，错 ${fCount}）`);

eq(trapOf('相对分子质量小的物质或离子都可以通过自由扩散进入细胞内').answer, false, '离子自由扩散：错');
eq(trapOf('大分子有机物要通过转运蛋白的作用才能进入细胞内').answer, false, '大分子靠转运蛋白：错');
eq(trapOf('被动运输都是顺浓度梯度进行的，既不消耗能量，也不需要借助膜上的转运蛋白').answer, false, '被动运输都不需蛋白：错');
eq(trapOf('主动运输都是逆浓度梯度进行的').answer, true, '主动运输三要素：对');
eq(trapOf('水分子进入细胞，是通过自由扩散方式进行的').answer, false, '水只自由扩散：错');
eq(trapOf('载体蛋白和通道蛋白在转运分子和离子时，其作用机制是一样的').answer, false, '载体通道机制一样：错');
eq(trapOf('果脯在腌制中慢慢变甜').answer, false, '果脯变甜是主动运输：错');
eq(trapOf('脂溶性物质较易通过自由扩散进出细胞').answer, true, '脂溶性易通过：对');
eq(trapOf('葡萄糖进入红细胞需要借助转运蛋白').answer, true, '葡萄糖进红细胞协助扩散：对');
eq(trapOf('大肠杆菌吸收 K+ 既消耗能量').answer, true, '大肠杆菌吸 K+ 主动运输：对');
eq(trapOf('细胞内的生物大分子（如胃蛋白酶原）运出细胞的方式是胞吐').answer, true, '胃蛋白酶原胞吐：对');
eq(trapOf('胞吞、胞吐过程不需要消耗能量').answer, false, '胞吞胞吐不耗能：错');
eq(trapOf('胞吞、胞吐体现了细胞膜的选择透过性').answer, false, '胞吞胞吐体现选择透过性：错');
eq(trapOf('质壁分离实验能证明水分子可以通过通道蛋白进入细胞').answer, false, '质壁分离证明通道蛋白：错');
eq(trapOf('质壁分离实验可以证明成熟植物细胞的死活').answer, true, '质壁分离证明死活：对');
eq(trapOf('将发生质壁分离的紫色洋葱鳞片叶外表皮细胞置于清水中，细胞吸水直至涨破').answer, false, '植物细胞涨破：错');
eq(trapOf('将发生质壁分离的细胞置于清水中，细胞体积明显增大').answer, false, '细胞体积明显增大：错');
eq(trapOf('红苋菜叶片放清水中水不变红').answer, false, '红苋菜是细胞壁失选择透过性：错');
eq(trapOf('草履虫放入蒸馏水中，伸缩泡的活动会加快').answer, true, '草履虫蒸馏水加快：对');
eq(trapOf('草履虫放入海水中，伸缩泡的活动会加快').answer, false, '草履虫海水加快：错');
eq(trapOf('2 mol/L 蔗糖溶液中的植物细胞，原生质体体积会先减小后自动恢复').answer, false, '蔗糖溶液自动恢复：错');
eq(trapOf('原生质层包括细胞膜、液泡膜、两层膜之间的细胞质以及液泡中的细胞液').answer, false, '原生质层含细胞液：错');
eq(trapOf('细胞膜与半透膜完全是一回事').answer, false, '细胞膜=半透膜：错');
eq(trapOf('协助扩散需要转运蛋白，因此属于主动运输').answer, false, '协助扩散属主动运输：错');
eq(trapOf('胞吞、胞吐过程中，物质穿过了磷脂双分子层').answer, false, '胞吞胞吐穿过磷脂双分子层：错');
eq(trapOf('甲状腺滤泡上皮细胞吸收碘是顺浓度梯度进行的').answer, false, '甲状腺吸碘顺浓度：错');
eq(trapOf('囊性纤维化的原因是氯离子通道蛋白功能异常').answer, false, '囊性纤维化是通道蛋白：错');

/* ═══════ 十三、查询函数 ═══════ */
console.log('\n【查询函数】');
/* transportOf */
eq(transportOf('葡萄糖进入红细胞需要借助转运蛋白，但不消耗能量，属于协助扩散'), '协助扩散', '葡萄糖进红细胞→协助扩散');
eq(transportOf('大肠杆菌吸收 K+ 既消耗能量，又需要借助膜上的载体蛋白，属于主动运输'), '主动运输', '大肠杆菌吸 K+→主动运输');
eq(transportOf('氧气通过自由扩散进入肺泡细胞'), '自由扩散', '氧气进肺泡→自由扩散');
eq(transportOf('水分子借助水通道蛋白以协助扩散方式进出细胞'), '协助扩散', '水经水通道→协助扩散');
eq(transportOf('变形虫通过胞吞摄取水中的有机物颗粒'), '胞吞', '变形虫摄取颗粒→胞吞');
eq(transportOf('消化腺细胞分泌的消化酶通过胞吐排出细胞'), '胞吐', '消化酶排出→胞吐');
eq(transportOf('甲状腺滤泡上皮细胞逆浓度梯度吸收碘'), '主动运输', '甲状腺逆浓度吸碘→主动运输');
eq(transportOf('钾离子通过钾离子通道蛋白出细胞'), '协助扩散', 'K+经通道→协助扩散');
eq(transportOf('小肠上皮细胞逆浓度吸收氨基酸'), '主动运输', '小肠逆浓度吸氨基酸→主动运输');
eq(transportOf('完全无关的描述'), null, '无关描述→null');

/* proteinTypeOf */
eq(proteinTypeOf('载体蛋白只容许与自身结合部位相适应的分子或离子通过，而且每次转运时都会发生自身构象的改变'), '载体蛋白', '构象改变→载体蛋白');
eq(proteinTypeOf('分子或离子通过通道蛋白时，不需要与通道蛋白结合'), '通道蛋白', '不结合→通道蛋白');
eq(proteinTypeOf('通道蛋白只容许与自身通道的直径和形状相适配、大小和电荷相适宜的分子或离子通过'), '通道蛋白', '直径形状适配→通道蛋白');
eq(proteinTypeOf('无关描述'), null, '无关→null');

/* waterFlowOf */
eq(waterFlowOf('外界溶液的浓度比细胞质的浓度低'), '吸水', '外界浓度低→吸水');
eq(waterFlowOf('外界溶液的浓度比细胞质的浓度高'), '失水', '外界浓度高→失水');
eq(waterFlowOf('外界溶液的浓度与细胞质的浓度相同'), '净移动为零', '等浓度→净移动为零');
eq(waterFlowOf('农作物施肥过多'), '失水', '施肥过多→失水');
eq(waterFlowOf('草履虫放入蒸馏水中'), '吸水', '蒸馏水→吸水');
eq(waterFlowOf('放入海水中'), '失水', '海水→失水');
eq(waterFlowOf('无关'), null, '无关→null');

/* canPassFreely */
eq(canPassFreely('O2'), '能（自由扩散）', 'O2 能自由通过');
eq(canPassFreely('CO2'), '能（自由扩散）', 'CO2 能自由通过');
eq(canPassFreely('甘油'), '能（自由扩散）', '甘油能自由通过');
eq(canPassFreely('乙醇'), '能（自由扩散）', '乙醇能自由通过');
eq(canPassFreely('苯'), '能（自由扩散）', '苯能自由通过');
eq(canPassFreely('K+'), '不能（需转运蛋白）', 'K+ 需转运蛋白');
eq(canPassFreely('Na+'), '不能（需转运蛋白）', 'Na+ 需转运蛋白');
eq(canPassFreely('葡萄糖'), '不能（需转运蛋白）', '葡萄糖需转运蛋白');
eq(canPassFreely('氨基酸'), '不能（需转运蛋白）', '氨基酸需转运蛋白');
eq(canPassFreely('蔗糖'), '不能（需转运蛋白）', '蔗糖需转运蛋白');
eq(canPassFreely('蛋白质'), '不能（大分子，需胞吞胞吐）', '蛋白质需胞吞胞吐');
eq(canPassFreely('多糖'), '不能（大分子，需胞吞胞吐）', '多糖需胞吞胞吐');
eq(canPassFreely('未知物'), null, '未知→null');

/* ═══════ 汇总 ═══════ */
console.log(`\n${'='.repeat(50)}`);
if (fail === 0) {
  console.log(`✅ 全部通过：${pass} 断言，0 失败`);
} else {
  console.log(`❌ ${pass} 通过 / ${fail} 失败\n`);
  fails.forEach(f => console.log('  ✗ ' + f));
  process.exitCode = 1;
}
