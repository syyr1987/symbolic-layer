/**
 * animal_role_test.mjs —— 八上第五单元第三章「动物在生物圈中的作用」
 *
 * 这一章的重点不是记住「三大作用」，是**判对那两道判断题**。
 * 两道题都错在一个字上：
 *   「促进」被读成「必需」；
 *   「不利」被读成「总是不利」。
 * 所以测试把重心压在这两个字的边界上。
 */

import {
  BALANCE, ROLES, CASES, TRAPS, BIONICS,
  roleOf, caseOf, bionicOf, judgeTrap,
} from './animal_role.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}`)); };
const eq = (a, b, m) => {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  A === B ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}\n      得到 ${A}\n      期望 ${B}`));
};

console.log('\n═══ 一、生态平衡是三个维度，不是「数量不变」 ═══');
{
  eq(BALANCE.dims, ['生物的种类', '各种生物的数量', '所占的比例'], '生态平衡三个维度：种类、数量、比例');
  ok(/相对稳定/.test(BALANCE.def), '定义用的是「相对稳定」');
  ok(/不是「不变」/.test(BALANCE.key), '并且点明「相对稳定」不等于「不变」——动态平衡');

  const noKill = BALANCE.laws.find(l => l.q === '为什么不能随意灭杀某种动物');
  ok(!!noKill && /相互依赖、相互制约/.test(noKill.a), '不能随意灭杀的理由：生物之间相互依赖相互制约');
  ok(/麻雀/.test(noKill.a) && /狼/.test(noKill.a), '并且举了麻雀和狼两个教材案例作支撑');
}

console.log('\n═══ 二、三大作用：每一条都要有「怎么起作用的」和「证据」 ═══');
{
  eq(ROLES.map(r => r.name),
    ['维持生态平衡', '促进生态系统的物质循环', '帮助植物传粉、传播种子'], '三大作用');

  for (const r of ROLES) {
    ok(!!r.how, `${r.name} 有「怎么起作用」`);
    ok(!!r.evidence, `${r.name} 有教材证据`);
  }

  /* 物质循环这一条，关键词必须是「促进」 */
  const cycle = roleOf('物质循环');
  ok(/促进/.test(cycle.name), '物质循环那条的名字里就是「促进」——这是整章的题眼');
  ok(/分解者/.test(cycle.how), '物质循环的机制里包含分解者这一环');
  ok(/羊体内分解比堆放分解更快/.test(cycle.evidence), '证据是「羊体内分解比堆放快」——这才是「促进」的含义');

  /* 传粉传种那一条，必须带反面 */
  const plants = roleOf('传粉');
  ok(!!plants.downside, '帮助植物那条带了反面：数量过多会造成蝗灾、蚜虫害');
  ok(/蝗灾/.test(plants.downside), '反面例子是蝗灾');
}

console.log('\n═══ 三、三个资料：结论都指向「不能只看一面」 ═══');
{
  const sp = caseOf('麻雀');
  ok(/686 172/.test(sp.fact), '麻雀案例引了上海 5 天消灭 686172 只这个原话数字');
  ok(/害虫/.test(sp.why), '麻雀的翻案理由：它也吃大量害虫');

  const wolf = caseOf('狼');
  ok(/野兔/.test(wolf.fact) && /草场的退化/.test(wolf.fact), '狼案例：猎狼 → 野兔暴增 → 草场的退化');
  ok(/天敌/.test(wolf.why), '机制是天敌控制猎物数量');

  const ant = caseOf('蚂蚁');
  ok(/存活率/.test(ant.fact) && /高度/.test(ant.fact), '蚂蚁案例用存活率和幼苗高度两个指标');
  ok(!!ant.caveat, '蚂蚁案例标注了 OCR 数据不可靠，只引结论方向');
  ok(/不引具体数值/.test(ant.caveat), '明确不引具体数值（R-C29）');
  ok(/互利/.test(ant.why), '结论：这是互利关系');
}

console.log('\n═══ 四、两道判断题：本章的题眼 ═══');
{
  eq(TRAPS.length, 2, '两道必判判断题');

  const t1 = judgeTrap('动物直接或间接地以植物为食，这对植物的生长和繁殖总是不利的');
  eq(t1.answer, false, '「总是不利」→ 错');
  ok(/总是/.test(t1.why), '解释里点出了「总是」这个过头的词');
  ok(/传粉/.test(t1.why), '理由：动物还帮植物传粉、传播种子');

  const t2 = judgeTrap('没有动物，生态系统的物质循环就无法进行');
  eq(t2.answer, false, '「没有动物就无法进行」→ 错');
  ok(/促进/.test(t2.why) && /必需/.test(t2.why), '解释里把「促进」和「必需」摆在一起对比');
  ok(/分解者/.test(t2.why), '理由：没有动物，分解者照样能分解，只是慢一些');
  ok(/细菌、真菌/.test(t2.why), '并且点明分解者就是细菌、真菌');

  eq(judgeTrap('随便问一句'), null, '不在表里的问题返回 null，不硬判');
}

console.log('\n═══ 五、仿生：四组「从什么到什么」 ═══');
{
  ok(/模仿动物的某些结构和功能/.test(BIONICS.def), '仿生定义：模仿动物的结构和功能');
  eq(BIONICS.cases.length, 4, '四组仿生案例');

  const giraffe = bionicOf('长颈鹿');
  eq(giraffe.to, '抗荷服', '长颈鹿 → 抗荷服');
  ok(/皮肤紧致、厚实/.test(giraffe.feature), '长颈鹿的关键特征：皮肤紧致厚实箍住血管');
  ok(/脑部供血/.test(giraffe.how), '抗荷服的目的：保证脑部供血');

  const butterfly = bionicOf('蝴蝶');
  ok(/卫星/.test(butterfly.to), '蝴蝶 → 卫星控温系统');
  ok(/鳞片/.test(butterfly.feature), '蝴蝶的关键特征：鳞片调节体温');
  ok(/−200~2000 ℃/.test(butterfly.how), '并且记了卫星工作温度区间');

  ok(!!bionicOf('蝇') && /照相机/.test(bionicOf('蝇').to), '蝇复眼 → 蝇眼照相机');
  ok(!!bionicOf('蛋壳') && /薄壳/.test(bionicOf('蛋壳').to), '蛋壳 → 薄壳建筑');
}

console.log('\n═══ 六、出处全部合规 ═══');
{
  const all = [BALANCE, ...BALANCE.laws, ...ROLES, ...CASES, ...TRAPS, BIONICS, ...BIONICS.cases];
  const bad = all.filter(x => x && x.src && !/^八上·第五单元第三章/.test(x.src));
  eq(bad.length, 0, '所有 src 都指向「八上·第五单元第三章」');
  const fake = all.filter(x => x && x.src && /p\.\d+/.test(x.src));
  eq(fake.length, 0, '不许编页码');
}

console.log(`\n═══ ${fail === 0 ? '全过' : '有失败'} ${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail ? 1 : 0);
