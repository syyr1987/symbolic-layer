/**
 * animals_test.mjs —— 八上第五单元第一章「动物的主要类群」
 *
 * 这一章最容易出的错不是漏，是**串**：
 * 把「有口无肛门」记成只有腔肠有、把龟当两栖、把蜘蛛当昆虫、把鲸当鱼。
 * 所以测试的重点不在「有没有这个类群」，在「它和别的类群的分界对不对」。
 */

import {
  PHYLA, SYMMETRY, GUT_THROUGH, BACKBONE, THERMOREG,
  phylumOf, featuresOf, symmetryOf, gutOf, backboneOf, thermoOf, lawsOf, ask,
} from './animals.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}`)); };
const eq = (a, b, m) => {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  A === B ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}\n      得到 ${A}\n      期望 ${B}`));
};

console.log('\n═══ 一、11 个类群齐全，主要特征逐字对教材 ═══');
{
  const expect = [
    ['腔肠动物', '身体呈辐射对称；体表有刺细胞；有口无肛门'],
    ['扁形动物', '身体呈两侧对称；背腹扁平；有口无肛门'],
    ['线形动物', '身体细长，呈圆柱形；体表有角质层；有口有肛门'],
    ['环节动物', '身体呈圆筒形，由许多彼此相似的体节组成；靠刚毛或疣足辅助运动'],
    ['软体动物', '柔软的身体表面有外套膜；大多具有贝壳；运动器官是足'],
    ['节肢动物', '体表有坚韧的外骨骼；身体和附肢都分节'],
    ['鱼', '生活在水中；体表常有鳞片覆盖；用鳃呼吸；通过尾部和躯干部的摆动以及鳍的协调作用游泳'],
    ['两栖动物', '幼体生活在水中，用鳃呼吸；成体大多生活在陆地上，也可在水中游泳，用肺呼吸，皮肤可辅助呼吸'],
    ['爬行动物', '体表覆盖角质的鳞片或甲；用肺呼吸；在陆地上产卵，卵表面有坚韧的卵壳'],
    ['鸟', '体表覆羽；前肢变成翼；有喙无齿；有气囊辅助肺呼吸'],
    ['哺乳动物', '体表被毛；胎生，哺乳；牙齿有门齿、犬齿和臼齿的分化'],
  ];
  eq(PHYLA.map(p => p.name), expect.map(e => e[0]), '11 个类群，顺序按教材');
  for (const [name, txt] of expect) {
    const p = phylumOf(name);
    eq(p.features.join('；'), txt, `${name} 主要特征与教材原话一致`);
  }
}

console.log('\n═══ 二、四条骨架自身自洽 ═══');
{
  eq(SYMMETRY.length, 2, '对称性两态：辐射 / 两侧');
  /* 辐射对称只有腔肠一家——这不是巧合：附着不动才不需要分前后 */
  eq(SYMMETRY.find(s => s.name === '辐射对称').who, ['腔肠动物'], '辐射对称只有腔肠动物');
  const bi = SYMMETRY.find(s => s.name === '两侧对称');
  eq(bi.who.length, 10, '两侧对称 10 个类群（除腔肠外全部）');
  ok(!bi.who.includes('腔肠动物'), '两侧对称不含腔肠动物');
  ok(/定向运动/.test(bi.why), '两侧对称的因果链里必须有「定向运动」——这是它比辐射对称强的关键');

  eq(GUT_THROUGH.length, 2, '消化道两态：有口无肛门 / 有口有肛门');
  eq(GUT_THROUGH.find(g => g.name === '有口无肛门').who, ['腔肠动物', '扁形动物'], '有口无肛门只有腔肠 + 扁形');
  eq(GUT_THROUGH.find(g => g.name === '有口有肛门').who.length, 9, '有口有肛门 9 个类群（线形往后全部）');

  eq(BACKBONE.length, 2, '脊柱两态：无脊椎 / 脊椎');
  eq(BACKBONE.find(b => b.name === '无脊椎动物').who.length, 6, '无脊椎 6 个类群（前六节）');
  eq(BACKBONE.find(b => b.name === '脊椎动物').who.length, 5, '脊椎 5 个类群（鱼往后）');
  ok(/95%/.test(BACKBONE.find(b => b.name === '无脊椎动物').share), '无脊椎占 95%');
  ok(/5%/.test(BACKBONE.find(b => b.name === '脊椎动物').share), '脊椎占 5%');

  eq(THERMOREG.length, 2, '体温两态：变温 / 恒温');
  eq(THERMOREG.find(t => t.name === '变温动物').who, ['鱼', '两栖动物', '爬行动物'], '变温：鱼、两栖、爬行');
  eq(THERMOREG.find(t => t.name === '恒温动物').who, ['鸟', '哺乳动物'], '恒温：鸟、哺乳');
  ok(/扩大.*分布范围/.test(THERMOREG.find(t => t.name === '恒温动物').consequence), '恒温的意义是扩大分布范围');
}

console.log('\n═══ 三、骨架 × 类群交叉校验：不能有矛盾 ═══');
{
  /* 骨架表里的 who 和类群自己的 features 必须互相印证。
     两边对不上，说明有一边写错了——这是最容易藏错的地方。 */
  for (const p of PHYLA) {
    const sym = symmetryOf(p.name);
    const inSym = SYMMETRY.find(s => s.name === sym);
    ok(inSym && inSym.who.includes(p.name), `${p.name} 的对称方式「${sym}」与骨架表一致`);

    const gut = gutOf(p.name);
    const inGut = GUT_THROUGH.find(g => g.name === gut);
    ok(inGut && inGut.who.includes(p.name), `${p.name} 的消化道「${gut}」与骨架表一致`);

    const back = backboneOf(p.name);
    const inBack = BACKBONE.find(b => b.name === back);
    ok(inBack && inBack.who.includes(p.name), `${p.name} 的「${back}」与骨架表一致`);

    const th = thermoOf(p.name);
    if (th) {
      const inTh = THERMOREG.find(t => t.name === th);
      ok(inTh && inTh.who.includes(p.name), `${p.name} 的「${th}」与骨架表一致`);
    }
  }

  /* 无脊椎的类群不该有体温分型——变温/恒温是脊椎动物才讲的 */
  const invert = BACKBONE.find(b => b.name === '无脊椎动物').who;
  eq(invert.filter(n => thermoOf(n) !== null), [], '无脊椎动物不该被标变温/恒温（那是脊椎动物才讲的）');

  /* 有口无肛门的两个类群，必须都是无脊椎 */
  const oneHole = GUT_THROUGH.find(g => g.name === '有口无肛门').who;
  ok(oneHole.every(n => backboneOf(n) === '无脊椎动物'), '有口无肛门的都是无脊椎动物');
}

console.log('\n═══ 四、代表动物归属（含易错项） ═══');
{
  eq(phylumOf('水螅').name, '腔肠动物', '水螅 → 腔肠动物');
  eq(phylumOf('涡虫').name, '扁形动物', '涡虫 → 扁形动物');
  eq(phylumOf('蛔虫').name, '线形动物', '蛔虫 → 线形动物');
  eq(phylumOf('蚯蚓').name, '环节动物', '蚯蚓 → 环节动物');
  eq(phylumOf('河蚌').name, '软体动物', '河蚌 → 软体动物');
  eq(phylumOf('蝗虫').name, '节肢动物', '蝗虫 → 节肢动物');
  eq(phylumOf('鲫鱼').name, '鱼', '鲫鱼 → 鱼');
  eq(phylumOf('青蛙').name, '两栖动物', '青蛙 → 两栖动物');
  eq(phylumOf('蜥蜴').name, '爬行动物', '蜥蜴 → 爬行动物');
  eq(phylumOf('家鸽').name, '鸟', '家鸽 → 鸟');
  eq(phylumOf('兔').name, '哺乳动物', '兔 → 哺乳动物');

  /* 教材练习里的原题，全是坑 */
  eq(phylumOf('龟').name, '爬行动物', '龟 → 爬行动物（不是两栖，虽然它也能下水）');
  eq(phylumOf('蛇').name, '爬行动物', '蛇 → 爬行动物（没有四肢也是爬行动物）');
  eq(phylumOf('蜘蛛').name, '节肢动物', '蜘蛛 → 节肢动物（不是昆虫）');
  eq(phylumOf('蜈蚣').name, '节肢动物', '蜈蚣 → 节肢动物（不是昆虫）');
  eq(phylumOf('虾').name, '节肢动物', '虾 → 节肢动物（不是鱼）');
  eq(phylumOf('鲸').name, '哺乳动物', '鲸 → 哺乳动物（不是鱼）');
  eq(phylumOf('蝙蝠').name, '哺乳动物', '蝙蝠 → 哺乳动物（会飞不是鸟）');
  eq(phylumOf('企鹅').name, '鸟', '企鹅 → 鸟（不会飞也是鸟）');
  eq(phylumOf('鸵鸟').name, '鸟', '鸵鸟 → 鸟（不会飞也是鸟）');

  /* 软体动物里那几个名字带「鱼」的 */
  eq(phylumOf('乌贼').name, '软体动物', '乌贼 → 软体动物（不是鱼）');
  eq(phylumOf('章鱼'), null, '章鱼不在名录里——教材没把它列进软体动物的代表，不硬塞');
}

console.log('\n═══ 五、法则覆盖：每个类群都要有主要特征 + 至少一条 why ═══');
{
  for (const p of PHYLA) {
    const hasFeature = p.laws.some(l => /主要特征/.test(l.q));
    ok(hasFeature, `${p.name} 有「主要特征」这条法则`);
    const whys = p.laws.filter(l => l.type === 'why');
    ok(whys.length >= 1, `${p.name} 至少一条 why 法则（当前 ${whys.length} 条）`);
  }

  /* 几个关键 why 必须存在——它们是整章的推导链，不是可有可无的补充 */
  ok(!!ask('腔肠动物', '为什么腔肠动物是辐射对称'), '腔肠动物有「为什么辐射对称」');
  ok(!!ask('两栖动物', '两栖动物为什么离不开水'), '两栖动物有「为什么离不开水」');
  ok(!!ask('爬行动物', '为什么说爬行动物是真正适应陆地环境的脊椎动物'), '爬行动物有「为什么真正适应陆地」');
  ok(!!ask('节肢动物', '外骨骼给节肢动物带来了什么，又拿走了什么'), '节肢动物有「外骨骼的代价」');
  ok(!!ask('鸟', '气囊怎么提高呼吸效率'), '鸟有「气囊怎么提高呼吸效率」');
  ok(!!ask('哺乳动物', '胎生、哺乳为什么能提高后代的成活率'), '哺乳动物有「胎生哺乳为什么提高成活率」');
}

console.log('\n═══ 六、易错点专项：几个「不是」必须能答出来 ═══');
{
  const spider = ask('节肢动物', '蜘蛛为什么不是昆虫');
  ok(!!spider && /4对足/.test(spider.a) && /触角/.test(spider.a), '蜘蛛不是昆虫：4 对足、没触角');

  const turtle = ask('两栖动物', '既能在水中又能在陆地生活的动物就是两栖动物吗');
  ok(!!turtle && /龟/.test(turtle.a), '龟不是两栖动物，教材拿它当反例');

  const whale = ask('哺乳动物', '鲸为什么是哺乳动物而不是鱼');
  ok(!!whale && /胎生/.test(whale.a), '鲸是哺乳动物：胎生哺乳');

  const snake = ask('爬行动物', '蛇没有四肢，为什么还是爬行动物');
  ok(!!snake && /鳞片/.test(snake.a), '蛇没有四肢仍是爬行动物：看鳞片和卵，不看四肢');

  const shell = ask('软体动物', '软体动物都生有贝壳吗');
  ok(!!shell && /乌贼/.test(shell.a), '软体动物不是都有贝壳：乌贼退化了');

  const noGut = ask('腔肠动物', '水螅的消化和排泄怎么完成');
  ok(!!noGut && /残渣仍从口排出/.test(noGut.a), '腔肠动物同一个口进出');
}

console.log('\n═══ 七、出处全部合规 ═══');
{
  const bad = PHYLA.filter(p => !/^八上·第五单元第一章第[一二三四五六七]节$/.test(p.src));
  eq(bad.map(p => p.name), [], '每个类群的 src 都是「八上·第五单元第一章第X节」格式');
  const badSym = SYMMETRY.filter(s => !/八上/.test(s.src));
  eq(badSym.length, 0, '对称性条目都有八上出处');
  /* 不允许编页码：教材这一章在 OCR 里页码不可靠，全部用章节名 */
  const withPage = [...PHYLA, ...SYMMETRY, ...GUT_THROUGH, ...BACKBONE, ...THERMOREG]
    .filter(x => /p\.\d+/.test(x.src || ''));
  eq(withPage.length, 0, '不许编页码——八上这章 OCR 页码不可靠，一律用章节名');
}

console.log(`\n═══ ${fail === 0 ? '全过' : '有失败'} ${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail ? 1 : 0);
