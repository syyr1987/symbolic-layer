/**
 * diversity_test.mjs —— 八上第六单元测试
 */
import {
  CLASSIFY, RANKS, BIODIVERSITY, THREATS, PROTECTION, TRAPS,
  rankOf, compareRank, threatOf, trapOf, plantGroupBy,
} from './diversity.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => c ? (pass++, true) : (fail++, console.log('  ✗', m), false);
const eq = (a, b, m) => ok(a === b, `${m}（期望 ${JSON.stringify(b)}，实得 ${JSON.stringify(a)}）`);

console.log('── 一、植物分类表解 ──');

/* 六类植物必须都能查到 */
const plantCases = [
  ['玉米', '单子叶植物'], ['向日葵', '双子叶植物'], ['油松', '裸子植物'],
  ['肾蕨', '蕨类植物'], ['葫芦藓', '苔藓植物'], ['水绵', '藻类植物'],
];
for (const [ex, want] of plantCases) {
  ok(CLASSIFY.plantKey.hasSeed.yes.covered.sub.some(s => s.example === ex && s.name === want)
    || CLASSIFY.plantKey.hasSeed.yes.naked.example === ex
    || CLASSIFY.plantKey.hasSeed.no.hasStem.yes.hasRoot.example === ex
    || CLASSIFY.plantKey.hasSeed.no.hasStem.yes.noRoot.example === ex
    || CLASSIFY.plantKey.hasSeed.no.hasStem.no.example === ex,
    `${ex} 在表解里，归 ${want}`);
}

/* 表解的两个分支必须互补，不能有重叠也不能漏 */
ok(/果皮包被/.test(CLASSIFY.plantKey.hasSeed.yes.covered.trait), '被子植物 = 种子有果皮包被');
eq(CLASSIFY.plantKey.hasSeed.yes.naked.name, '裸子植物', '裸子植物 = 种子无果皮包被');
ok(/假根/.test(CLASSIFY.plantKey.hasSeed.no.hasStem.yes.noRoot.trait), '苔藓只有假根，没有真根');
ok(/无根、茎、叶/.test(CLASSIFY.plantKey.hasSeed.no.hasStem.no.trait), '藻类无根茎叶分化');

/* 分类依据 */
ok(/花、果实和种子往往作为分类的重要依据/.test(CLASSIFY.criteria), '被子植物分类重要依据 = 花、果实、种子');
ok(/生理功能/.test(CLASSIFY.animalCriteria), '动物分类还要看生理功能');
ok(/环境影响/.test(CLASSIFY.whyFlower), '为什么看花果实种子：因为它们受环境影响小');
ok(/鲸/.test(CLASSIFY.whyFunction), '为什么动物看生理功能：鲸外形像鱼但胎生哺乳');

/* 出处性质必须标清：教材只给了结论，原因是我们推的（R-C29） */
eq(CLASSIFY.whyFlowerInferred, true, 'whyFlower 标注为推理，不是教材原文');
eq(CLASSIFY.whyFunctionInferred, true, 'whyFunction 标注为推理，不是教材原文');

/* 查询接口 */
eq(plantGroupBy('有种子，种子有果皮包被，叶脉为平行脉'), '单子叶植物', '平行脉 → 单子叶');
eq(plantGroupBy('有种子，种子有果皮包被，叶脉为网状脉'), '双子叶植物', '网状脉 → 双子叶');
eq(plantGroupBy('有种子，种子无果皮包被'), '裸子植物', '无果皮包被 → 裸子');
eq(plantGroupBy('无种子，有茎叶，有根'), '蕨类植物', '有茎叶有根 → 蕨类');
eq(plantGroupBy('无种子，有茎叶，无根'), '苔藓植物', '有茎叶无根 → 苔藓');
eq(plantGroupBy('无种子，无茎叶'), '藻类植物', '无茎叶 → 藻类');

console.log('── 二、分类等级 ──');

eq(RANKS.order.length, 7, '分类等级七级');
eq(RANKS.order.join(''), '界门纲目科属种', '顺序：界门纲目科属种');
eq(RANKS.basic, '种', '种是最基本的分类单位');
ok(/只有一种生物/.test(RANKS.basicNote), '每个种里只有一种生物');
ok(/亲缘关系是最密切/.test(RANKS.basicNote), '同种亲缘关系最密切');

/* 等级大小与共同特征成反比 */
ok(/分类单位越大.*共同特征越少.*亲缘关系越远/.test(RANKS.rule), '单位越大 → 共同特征越少 → 亲缘关系越远');

eq(compareRank('界', '种'), 'larger', '界比种大');
eq(compareRank('种', '界'), 'smaller', '种比界小');
eq(compareRank('科', '科'), 'same', '同科一样大');
eq(compareRank('目', '科'), 'larger', '目比科大');
eq(compareRank('门', '不存在'), null, '不存在的等级返回 null');

eq(rankOf('界'), 0, '界在最前');
eq(rankOf('种'), 6, '种在最后');

/* 狼的七级必须齐全且顺序正确。
   注意方向：教材是从「种」往上讲（种→属→科→目→纲→门），
   所以 wolf 的等级序列必须是 order 的倒序。 */
eq(RANKS.wolf.length, 7, '狼的七级全列');
const wolfRanks = RANKS.wolf.map(w => w.rank);
eq(wolfRanks.join(''), [...RANKS.order].reverse().join(''),
  '狼的等级序列是界门纲目科属种的倒序（种→属→科→目→纲→门→界）');
/* 除界以外，每一级都必须有判据——只写结果不写判据是记不住的 */
for (const w of RANKS.wolf) {
  if (w.rank === '界') continue;
  ok(w.reason && w.reason.length > 10, `狼的「${w.rank}」写了判据，不是只写结果`);
}
/* 关键判据不能串 */
ok(/身体较长.*眶间部显著隆起/.test(RANKS.wolf[1].reason), '犬属的判据：身体较长、眶间部显著隆起');
ok(/颜面部较长.*吻端突出.*爪钝而不能伸缩/.test(RANKS.wolf[2].reason), '犬科的判据：颜面长、吻端突出、爪钝不能伸缩');
ok(/尖锐的犬齿/.test(RANKS.wolf[3].reason), '食肉目的判据：尖锐的犬齿（虎也在此）');
ok(/胎生、哺乳/.test(RANKS.wolf[4].reason), '哺乳纲的判据：胎生、哺乳（马兔蝙蝠也在此）');
ok(/脊椎骨构成的脊柱/.test(RANKS.wolf[5].reason), '脊索动物门的判据：有脊柱');

/* 同属必同科，反过来不成立 */
ok(/同属必然同科/.test(RANKS.laws.find(l => /同属的生物一定同科/.test(l.q)).a), '同属必同科');
ok(/狼和狐同科不同属/.test(RANKS.laws.find(l => /同属的生物一定同科/.test(l.q)).a), '同科不一定同属：狼和狐');

console.log('── 三、生物多样性三层次 ──');

eq(BIODIVERSITY.levels.length, 3, '三个层次');
eq(BIODIVERSITY.levels[0].name, '生物种类的多样性', '第一层：物种');
eq(BIODIVERSITY.levels[1].name, '基因的多样性', '第二层：基因');
eq(BIODIVERSITY.levels[2].name, '生态系统的多样性', '第三层：生态系统');

ok(/实质上是基因的多样性/.test(BIODIVERSITY.levels[0].note), '物种多样性实质上是基因多样性');
ok(/根本措施/.test(BIODIVERSITY.levels[2].note), '保护生态系统多样性是根本措施');

/* 核心因果 */
ok(/种类越丰富.*结构就越复杂.*能力就越强/.test(BIODIVERSITY.stability), '丰富 → 复杂 → 稳定');

/* 两个案例都指向同一件事 */
ok(BIODIVERSITY.cases.some(c => /美国大豆萎黄病/.test(c.who)), '案例：美国大豆萎黄病');
ok(BIODIVERSITY.cases.some(c => /袁隆平/.test(c.who)), '案例：袁隆平杂交水稻');
for (const c of BIODIVERSITY.cases) {
  ok(c.lesson && c.lesson.length > 5, `${c.who} 有落点，不是只讲故事`);
}

/* 我国特点 */
ok(/居世界第三位/.test(BIODIVERSITY.china.plants), '苔藓蕨类种子植物居世界第三');
ok(/裸子植物的故乡/.test(BIODIVERSITY.china.gymnosperm), '裸子植物的故乡');
ok(/银杏.*银杉.*金钱松.*水杉/.test(BIODIVERSITY.china.gymnosperm), '四种特有裸子植物');

console.log('── 四、威胁四类 ──');

eq(THREATS.length, 4, '威胁四类');
const tNames = THREATS.map(t => t.name).join('|');
ok(/栖息地/.test(tNames), '有栖息地破坏');
ok(/偷猎|掠夺/.test(tNames), '有掠夺式开发');
ok(/污染/.test(tNames), '有环境污染');
ok(/外来物种/.test(tNames), '有外来物种入侵');

/* 栖息地破坏是主因 */
eq(THREATS.find(t => /栖息地/.test(t.name)).rank, '最主要的原因', '栖息地破坏是主要原因');

/* 每个威胁都有具体案例数据 */
for (const t of THREATS) {
  ok(t.detail && t.detail.length > 20, `${t.name} 有具体数据，不是空话`);
}

/* 外来物种那条必须解释「为什么疯长」 */
ok(/天敌/.test(THREATS.find(t => /外来/.test(t.name)).why), '外来物种疯长的原因：失去天敌制约');

/* 查询接口 */
ok(threatOf('森林减少') !== null || threatOf('栖息地') !== null, 'threatOf 能查到栖息地');
ok(threatOf('水葫芦') === null, 'threatOf 不硬判——水葫芦是案例名不是威胁名');

console.log('── 五、保护措施 ──');

eq(PROTECTION.measures.length, 3, '三类措施');
eq(PROTECTION.measures[0].level, '最为有效的措施', '就地保护（自然保护区）最有效');
ok(/迁地保护/.test(PROTECTION.measures[1].name), '第二类：迁地保护');
ok(/种质库/.test(PROTECTION.measures[2].name), '第三类：种质库');

/* 自然保护区的三个角色 */
const nr = PROTECTION.measures[0].roles.join('|');
ok(/天然基因库/.test(nr), '自然保护区是天然基因库');
ok(/天然实验室/.test(nr), '自然保护区是天然实验室');
ok(/活的自然博物馆/.test(nr), '自然保护区是活的自然博物馆');

/* 法律 */
eq(PROTECTION.legal.domestic.length, 3, '三部国内法规');
ok(/禁止一切形式的猎采和买卖/.test(PROTECTION.legal.keyClause), '关键条款：禁止一切形式的猎采和买卖');
ok(/生物多样性公约/.test(PROTECTION.legal.international), '国际《生物多样性公约》');

console.log('── 六、易错点 ──');

eq(TRAPS.length, 8, '八道易错题');

/* 最反直觉的两道 */
eq(TRAPS.find(t => /迁出原地/.test(t.q)).answer, false, '迁地保护不是最好的方法——就地保护才是');
ok(/近亲繁殖/.test(TRAPS.find(t => /迁出原地/.test(t.q)).why), '迁地保护的短板：种群小、近亲繁殖');

eq(TRAPS.find(t => /大力引进/.test(t.q)).answer, false, '大力引进外来物种是错的');
ok(/水葫芦/.test(TRAPS.find(t => /大力引进/.test(t.q)).why), '理由是水葫芦');

eq(TRAPS.find(t => /生物多样性是指生物种类的多样性/.test(t.q)).answer, false, '生物多样性 ≠ 只有物种多样性');

/* 判断题不能只说对错，必须说为什么 */
for (const t of TRAPS) {
  ok(t.why && t.why.length > 10, `「${t.q.slice(0, 12)}…」有解释`);
}

/* trapOf */
const r = trapOf('为了丰富我国的动植物资源，我国应大力引进一些外来物种');
ok(r !== null, 'trapOf 命中');
eq(r.answer, false, 'trapOf 返回答案');
eq(trapOf('随便问一句'), null, '不在表里的问题返回 null，不硬判');

console.log(`\n${fail === 0 ? '✅' : '❌'} ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
