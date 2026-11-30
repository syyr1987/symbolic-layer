/**
 * repro_test.mjs —— 八下第七单元第一章测试
 */
import {
  PLANT_REPRO, INSECT, AMPHIBIAN, BIRD, SKELETON, TRAPS,
  reproTypeOf, metamorphosisOf, stagesOf, trapOf,
} from './repro.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);

console.log('── 一、植物的生殖 ──');

/* 判据：受精卵 */
ok(/两性生殖细胞结合形成受精卵/.test(PLANT_REPRO.sexual.def), '有性生殖的判据：两性生殖细胞结合形成受精卵');
ok(/不经过两性生殖细胞的结合/.test(PLANT_REPRO.asexual.def), '无性生殖的判据：不经过两性生殖细胞的结合');
eq(PLANT_REPRO.sexual.heredity, '有性生殖的后代，具有双亲的遗传特性', '有性生殖后代有双亲特性');
eq(PLANT_REPRO.asexual.heredity, '无性生殖产生的后代，只具有母体的遗传特性', '无性生殖后代只有母体特性');

/* 三个无性生殖例子，方式不能串 */
eq(PLANT_REPRO.asexual.examples.length, 3, '三个无性生殖例子');
ok(/地下茎/.test(PLANT_REPRO.asexual.examples.find(e => e.who === '竹').how), '竹 → 地下茎');
ok(/叶/.test(PLANT_REPRO.asexual.examples.find(e => e.who === '椒草').how), '椒草 → 叶');
ok(/块茎/.test(PLANT_REPRO.asexual.examples.find(e => e.who === '马铃薯').how), '马铃薯 → 块茎');

/* 三种应用 */
eq(PLANT_REPRO.applications.length, 3, '三种应用：扦插、嫁接、组织培养');
const graft = PLANT_REPRO.applications.find(a => a.name === '嫁接');
ok(/形成层紧密结合/.test(graft.key), '嫁接关键：形成层紧密结合');
ok(/分生组织/.test(graft.whyKey), '为什么：形成层是分生组织');
ok(/保持植株的优良特性.*加快开花结实/.test(graft.benefit), '嫁接好处：保持优良特性 + 加快开花结实');
ok(/6~8 年.*3~4 年/.test(graft.evidence), '嫁接证据：柿树 6~8 年 → 3~4 年');

/* 扦插的切口方向容易记反 */
const cut = PLANT_REPRO.applications.find(a => a.name === '扦插');
ok(/下方.*斜向/.test(cut.detail) && /上方.*水平/.test(cut.detail), '扦插切口：下方斜切、上方平切');

/* 组织培养 */
const tc = PLANT_REPRO.applications.find(a => a.name === '组织培养');
ok(/无性生殖原理/.test(tc.def), '组织培养原理是无性生殖');
ok(/脱去病毒/.test(tc.advantages.join()), '组织培养能脱毒');
eq(tc.whyNoVirusInferred, true, '脱毒原理标注为推理，不是教材原文');

/* 查询 */
eq(reproTypeOf('桃树开花结果，由种子繁殖后代'), '有性生殖', '开花结果 → 有性');
eq(reproTypeOf('用马铃薯的块茎种植'), '无性生殖', '块茎 → 无性');
eq(reproTypeOf('嫁接繁育优良品种'), '无性生殖', '嫁接 → 无性');
eq(reproTypeOf('随便一句'), null, '判不出来返回 null，不硬判');

console.log('── 二、昆虫 ──');

ok(/幼体与成体的形态结构和生活习性差异很大/.test(INSECT.metamorphosis.def), '变态发育的判据是差异很大，不是有没有蛹');

eq(INSECT.complete.stages.join(''), '卵幼虫蛹成虫', '完全变态四期');
eq(INSECT.incomplete.stages.join(''), '卵若虫成虫', '不完全变态三期');
eq(INSECT.complete.stages.length, 4, '完全变态 4 期');
eq(INSECT.incomplete.stages.length, 3, '不完全变态 3 期');

/* 若虫的三个差异必须全在 */
const ny = INSECT.incomplete.nymph;
ok(/三对足/.test(ny.def) && /一对触角/.test(ny.def), '若虫有三对足、一对触角（和成虫一样）');
ok(/身体较小/.test(ny.diff), '差异①身体较小');
ok(/生殖器官没有发育成熟/.test(ny.diff), '差异②生殖器官未成熟');
ok(/翅芽/.test(ny.diff), '差异③只有翅芽');
eq(INSECT.incomplete.nymph.molts, '若虫经过 5 次蜕皮，身体逐渐长大，不经过蛹期，就发育成有翅能飞的成虫', '若虫蜕皮 5 次');
ok(/跳蝻/.test(ny.alias), '蝗虫若虫又叫跳蝻');

/* 变态判断 */
eq(metamorphosisOf('经过卵、幼虫、蛹、成虫四个时期'), '完全变态', '有蛹 → 完全变态');
eq(metamorphosisOf('经过卵、若虫、成虫三个时期，不经过蛹期'), '不完全变态', '「不经过蛹期」不能误判为完全变态');
eq(metamorphosisOf('随便一句'), null, '判不出来返回 null');

/* 诗那道题 */
ok(/没有死/.test(INSECT.poem.problem), '蚕吐完丝没有死，是变成蛹');
ok(/春蚕到蛹丝方尽/.test(INSECT.poem.fix), '改法：春蚕到蛹丝方尽');

console.log('── 三、两栖动物 ──');

eq(AMPHIBIAN.frog.stages.join('→'), '受精卵→蝌蚪→幼蛙→成蛙', '青蛙四期');
ok(/有尾、用鳃呼吸/.test(AMPHIBIAN.frog.tadpole), '蝌蚪像鱼：有尾、用鳃呼吸');
/* 顺序最容易记反 */
ok(/先长出后肢，再长出前肢/.test(AMPHIBIAN.frog.change), '先长后肢，再长前肢');
ok(/在水中完成受精/.test(AMPHIBIAN.frog.fertilize), '受精在水中完成（体外受精）');

/* 核心：水 */
ok(/必须在水中进行/.test(AMPHIBIAN.waterDependence.core), '生殖和幼体发育都必须在水中');
ok(/鳃呼吸/.test(AMPHIBIAN.waterDependence.why), '为什么：蝌蚪用鳃呼吸');

/* 由盛到衰 */
eq(AMPHIBIAN.decline.table.length, 2, '两栖动物兴衰两段');
ok(/繁盛/.test(AMPHIBIAN.decline.table[0].status), '3.45亿~2.25亿年前繁盛');
ok(/衰退/.test(AMPHIBIAN.decline.table[1].status), '2.25亿年至今衰退');
ok(/水域密布/.test(AMPHIBIAN.decline.table[0].env), '繁盛期：水域密布');
ok(/干旱和沙漠/.test(AMPHIBIAN.decline.table[1].env), '衰退期：干旱和沙漠');

/* 畸形蛙：不是单一原因 */
ok(/寄生虫/.test(AMPHIBIAN.deformedFrogs.cause), '畸形蛙与寄生虫有关');
ok(/生活污水/.test(AMPHIBIAN.deformedFrogs.cause), '污水增加寄生虫数量');
ok(/间接/.test(AMPHIBIAN.deformedFrogs.logic), '逻辑：污水通过寄生虫间接致畸');
ok(/推测不是定论/.test(AMPHIBIAN.deformedFrogs.caveat), '标注为推测不是定论');

/* 查询 */
eq(stagesOf('青蛙').join('→'), '受精卵→蝌蚪→幼蛙→成蛙', 'stagesOf 青蛙');
eq(stagesOf('家蚕').join('→'), '卵→幼虫→蛹→成虫', 'stagesOf 家蚕');
eq(stagesOf('蝗虫').join('→'), '卵→若虫→成虫', 'stagesOf 蝗虫');
eq(stagesOf('随便'), null, 'stagesOf 不硬判');

console.log('── 四、鸟 ──');

eq(BIRD.egg.parts.length, 5, '鸡卵五个结构');
const partNames = BIRD.egg.parts.map(p => p.name).join('|');
for (const n of ['卵壳', '卵壳膜', '卵白', '卵黄', '胚盘']) {
  ok(partNames.includes(n), `鸡卵有「${n}」`);
}

/* 最容易混的一对 */
const germ = BIRD.egg.parts.find(p => p.name === '胚盘');
ok(/细胞核/.test(germ.func), '胚盘含细胞核');
ok(/将来发育成雏鸟/.test(germ.func), '胚盘将来发育成雏鸟');
ok(/卵黄是「营养」，胚盘是「发育」/.test(BIRD.egg.confusion), '卵黄 vs 胚盘：营养 vs 发育');

/* 气室在钝端 */
ok(/钝端/.test(BIRD.egg.airCell), '气室在钝端（大头）');

/* 卵壳气孔 */
ok(/气孔/.test(BIRD.egg.parts.find(p => p.name === '卵壳').func), '卵壳上有气孔，用于气体交换');

/* 落点：有利于在陆地上繁殖 */
ok(/减少水分的丢失/.test(BIRD.adapt.core), '鸟卵能减少水分丢失');
ok(/在陆地上繁殖后代/.test(BIRD.adapt.keyPhrase), '落点：有利于在陆地上繁殖后代');
eq(BIRD.adapt.vsAmphibianInferred, true, '与两栖对比标注为推理');

/* 六个阶段 + 「一般」 */
eq(BIRD.behavior.stages.length, 6, '繁殖行为六阶段');
eq(BIRD.behavior.stages.join(''), '求偶交配筑巢产卵孵卵育雏', '六阶段顺序');
ok(/一般包括/.test(BIRD.behavior.caveat), '教材说的是「一般包括」，不是「一定」');
ok(/杜鹃/.test(BIRD.behavior.caveat), '例外：杜鹃不筑巢不孵卵不育雏');

console.log('── 五、全章骨架 ──');

eq(SKELETON.rows.length, 4, '骨架四行：植物/昆虫/两栖/鸟');
ok(/能不能离开水/.test(SKELETON.divide), '真正的分界：生殖过程能不能离开水');
/* 两栖和鸟的对比必须是这条线 */
const amph = SKELETON.rows.find(r => /两栖/.test(r.who));
const bird = SKELETON.rows.find(r => /鸟/.test(r.who));
ok(/离不开水/.test(amph.reach), '两栖：离不开水');
ok(/摆脱了水域限制/.test(bird.reach), '鸟：摆脱水域限制');

console.log('── 六、易错点 ──');

eq(TRAPS.length, 11, '十一道易错题');

/* 最反直觉的四道 */
eq(TRAPS.find(t => /有性生殖的后代只具有母体/.test(t.q)).answer, false, '有性生殖后代有双亲特性，不是只有母体');
eq(TRAPS.find(t => /家蚕的发育过程是不完全变态/.test(t.q)).answer, false, '家蚕是完全变态');
eq(TRAPS.find(t => /先长出前肢再长出后肢/.test(t.q)).answer, false, '蝌蚪先长后肢');
eq(TRAPS.find(t => /将来发育成雏鸟的结构是卵黄/.test(t.q)).answer, false, '是胚盘不是卵黄');

/* 「一般」那道 */
eq(TRAPS.find(t => /所有的鸟都有求偶/.test(t.q)).answer, false, '不是所有鸟都经历六个阶段');

/* 商场鸡蛋 */
eq(TRAPS.find(t => /商场买回来的鸡蛋/.test(t.q)).answer, false, '商场鸡蛋孵不出小鸡——没受精');
ok(/受精/.test(TRAPS.find(t => /商场买回来的鸡蛋/.test(t.q)).why), '理由：没有受精');

/* 判断题都要有解释 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 12)}…」有解释`);
}

/* trapOf */
const r = trapOf('鸟卵中将来发育成雏鸟的结构是卵黄');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里的问题返回 null，不硬判');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
