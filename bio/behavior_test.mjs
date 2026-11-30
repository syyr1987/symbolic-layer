/**
 * behavior_test.mjs —— 八上第五单元第二章「动物的运动和行为」
 *
 * 这章的考点集中在两个**判据**上，而且两个判据都反直觉：
 *   一、先天 / 学习，判据不是「复不复杂」。蜘蛛结网极复杂但属先天，蚯蚓走迷宫很简单但属学习。
 *   二、社会行为，判据不是「群不群居」。一群鱼同向游不算，得有分工。
 * 所以测试重点压在判据上，不压在名录上。
 */

import {
  MOTION, MOTION_CHAIN, BEHAVIOR_TYPES, BEHAVIOR_LAWS, SOCIAL, COMMUNICATION,
  behaviorOf, judgeBehavior, isSocial, askMotion, askBehavior, askSocial, askComm,
} from './behavior.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { c ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}`)); };
const eq = (a, b, m) => {
  const A = JSON.stringify(a), B = JSON.stringify(b);
  A === B ? (pass++, console.log(`  ✓ ${m}`)) : (fail++, console.log(`  ✗ ${m}\n      得到 ${A}\n      期望 ${B}`));
};

console.log('\n═══ 一、运动是一条链，四环不能少也不能换序 ═══');
{
  eq(MOTION_CHAIN.map(s => s.name), ['神经传来刺激', '骨骼肌收缩', '骨被牵拉', '骨绕关节转动'],
    '运动链四环节，顺序与教材一致');
  ok(/骨本身是不能运动/.test(MOTION_CHAIN[2].detail), '第三环点明「骨本身不能运动」——这是链的起点');

  eq(Object.keys(MOTION.parts), ['骨', '关节', '肌肉'], '运动系统三部分：骨、关节、肌肉');
  eq(Object.keys(MOTION.joint), ['关节头', '关节窝', '关节囊', '关节腔', '关节软骨'], '关节五结构');
  ok(/滑液/.test(MOTION.joint.关节腔) && /摩擦/.test(MOTION.joint.关节腔), '关节腔里的滑液作用是减少摩擦');
  eq(Object.keys(MOTION.muscle), ['肌腹', '肌腱'], '肌肉两段：肌腹 + 肌腱');
  ok(/绕过关节/.test(MOTION.muscle.肌腱), '肌腱可绕过关节连在不同的骨上——这是它能牵动骨的前提');

  eq(MOTION.numbers.骨的块数.v, 206, '人体骨骼 206 块');
  eq(MOTION.numbers.骨骼肌块数.v, 600, '人体骨骼肌 600 多块');
  ok(/20%/.test(MOTION.numbers.骨的块数.note), '骨约占体重 20%');
  ok(/40%/.test(MOTION.numbers.骨骼肌块数.note), '骨骼肌约占体重 40%');

  eq(MOTION.boneJoints.map(b => b.name), ['骨缝', '椎间盘', '关节'], '骨与骨三种连接方式');
  eq(MOTION.boneJoints.map(b => b.mobility),
    ['不能活动', '活动范围小', '能活动，多数骨之间是这种连接'], '三种连接的活动度递增');
}

console.log('\n═══ 二、运动部分的核心法则：三个「为什么」 ═══');
{
  const two = askMotion('为什么与骨连接的肌肉至少要有两组');
  ok(!!two && /只能收缩牵拉/.test(two.a) && /不能将骨复位/.test(two.a),
    '为什么至少两组肌肉：只能拉不能推');
  ok(/物理限制/.test(two.a), '并且点明了这是物理限制的后果，不是巧合');

  const elbow = askMotion('屈肘和伸肘分别是哪块肌肉在用力');
  ok(!!elbow && /肱三头肌收缩/.test(elbow.a), '伸肘时肱三头肌也在收缩');
  ok(/不是「放松让重力拉下来」/.test(elbow.a), '测试卡住了「伸肘靠重力」这个常见错解');

  const sys = askMotion('运动只靠运动系统就能完成吗');
  ok(!!sys && /神经/.test(sys.a) && /消化/.test(sys.a) && /呼吸/.test(sys.a) && /循环/.test(sys.a),
    '运动不只靠运动系统：神经调节 + 消化呼吸循环供能');

  const worm = askMotion('蚯蚓体内有肌肉但没有骨骼，这是它不能快速运动的原因吗');
  ok(!!worm && /杠杆/.test(worm.a), '蚯蚓慢是因为没有骨骼提供杠杆——和第一章的类群接上了');

  ok(!!askMotion('关节腔里的滑液有什么用'), '关节滑液的作用有单独一条');
  ok(!!askMotion('强大的运动能力对动物有什么意义'), '运动的意义有单独一条');
}

console.log('\n═══ 三、先天 / 学习的判据：不看复杂度，看要不要学 ═══');
{
  eq(BEHAVIOR_TYPES.map(t => t.name), ['先天性行为', '学习行为'], '行为两大类');
  ok(/生来就有.*遗传物质/.test(BEHAVIOR_TYPES[0].def), '先天性行为定义：生来就有、遗传物质决定');
  ok(/遗传因素的基础上.*环境因素.*生活经验和学习/.test(BEHAVIOR_TYPES[1].def),
    '学习行为定义：遗传基础上 + 环境作用 + 生活经验和学习');

  /* 最反直觉的两个：复杂的属先天，简单的属学习 */
  eq(behaviorOf('蜘蛛结网').type, '先天性行为', '蜘蛛结网 → 先天性（虽然极复杂，但幼蛛出生就会）');
  eq(behaviorOf('蚯蚓走迷宫').type, '学习行为', '蚯蚓走迷宫 → 学习（虽然简单，但要 200 次尝试）');
  ok(/毫不逊色/.test(behaviorOf('蜘蛛结网').detail), '蜘蛛结网这条记了教材原话「与成年蜘蛛相比毫不逊色」');

  eq(behaviorOf('菜青虫').type, '先天性行为', '菜青虫取食十字花科 → 先天性（滤纸实验证明靠遗传识别）');
  ok(/滤纸/.test(behaviorOf('菜青虫').detail), '菜青虫那条记了滤纸实验，这是它的判据来源');
  eq(behaviorOf('母袋鼠').type, '先天性行为', '母袋鼠幼仔爬进育儿袋 → 先天性');
  eq(behaviorOf('大山雀').type, '学习行为', '大山雀偷喝牛奶 → 学习');
  eq(behaviorOf('黑猩猩钓白蚁').type, '学习行为', '黑猩猩钓白蚁 → 学习（模仿）');
  eq(behaviorOf('黑猩猩堆木箱').type, '学习行为', '黑猩猩堆木箱摘香蕉 → 学习（利用经验解决问题）');
  eq(behaviorOf('婴儿吃奶').type, '先天性行为', '婴儿吃奶 → 先天性');

  /* 判据函数本身也要能判 */
  eq(judgeBehavior('生来就会，不用学'), '先天性行为', 'judgeBehavior 认「生来就会」');
  eq(judgeBehavior('经过多次尝试学会了'), '学习行为', 'judgeBehavior 认「尝试学会」');
  eq(judgeBehavior('说不清'), null, '判不出来就返回 null，不硬判');
}

console.log('\n═══ 四、先天性行为的局限：红雀喂鱼 ═══');
{
  const lim = askBehavior('先天性行为有没有局限性');
  ok(!!lim && /红雀/.test(lim.a), '局限性的例子是红雀喂鱼');
  ok(/认不出对象/.test(lim.a) && /固定的动作程序/.test(lim.a),
    '并解释了局限的来源：本能是固定动作程序，不看对象对不对');

  const rel = askBehavior('先天性行为和学习行为是什么关系');
  ok(!!rel && /基础/.test(rel.a), '先天性行为是学习行为的基础');

  const why1 = askBehavior('先天性行为对动物维持生存有什么意义');
  ok(!!why1 && /生存和繁殖后代/.test(why1.a), '先天性行为的意义：得以生存和繁殖后代');
  ok(/环境一变就失灵/.test(why1.a), '同时点出它的局限，和后面学习行为的意义形成对照');

  const why2 = askBehavior('学习行为对动物维持生存有什么意义');
  ok(!!why2 && /复杂环境的变化/.test(why2.a), '学习行为的意义：更好地适应复杂环境的变化');

  const lvl = askBehavior('不同动物的学习能力有差别吗');
  ok(!!lvl && /越高等.*学习能力越强/.test(lvl.a), '动物越高等，学习能力越强');
  ok(/200 次/.test(lvl.a), '并且拿蚯蚓 200 次 vs 小鼠对比，是教材原话');
}

console.log('\n═══ 五、社会行为：判据是分工，不是群居 ═══');
{
  eq(SOCIAL.features.length, 3, '社会行为三条特征');
  ok(/组织/.test(SOCIAL.features[0]) && /分工/.test(SOCIAL.features[1]) && /等级/.test(SOCIAL.features[2]),
    '三条分别是：组织、分工、等级（等级是「有的群体中」）');

  const q = askSocial('群居的动物就一定有社会行为吗');
  ok(!!q && /分工/.test(q.a), '群居 ≠ 社会行为，判据是分工');
  ok(/一群鱼/.test(q.a), '并且给了反例：一群鱼同向游不算');

  ok(isSocial('白蚁'), '白蚁是社会行为');
  ok(isSocial('狒狒'), '狒狒是社会行为');
  ok(!isSocial('鱼'), '鱼不是社会行为（教材没把它当社会行为例子）');

  const termite = SOCIAL.cases.find(c => c.who === '白蚁');
  ok(/产卵/.test(termite.division) && /保卫/.test(termite.division), '白蚁四类成员的分工写全了');
  eq(termite.level, '教材未讲等级', '白蚁走的是「分工」这条，教材没讲等级');

  /* 狒狒走的是另一条：有组织、有等级，但没有明确分工。
     拿「有没有分工」去判它会判错，这是社会行为判据的第二个坑。 */
  const baboon = SOCIAL.cases.find(c => c.who === '狒狒');
  ok(/个体大小.*力量强弱.*健康状况.*凶猛程度/.test(baboon.level),
    '狒狒的等级按四个维度分，不是按年龄');
  eq(baboon.division, '教材未讲分工', '狒狒走的是「等级」这条，教材没讲分工');
  ok(/优先享有食物和配偶/.test(baboon.level), '首领的特权写清了');

  /* 三条特征不一定全占：有分工就行，有等级也行 */
  const both = SOCIAL.cases.filter(c => c.division !== '教材未讲分工' || c.level !== '教材未讲等级');
  eq(both.length, 3, '三个案例各自至少占一条特征');

  const age = askSocial('具有社会行为的动物群体中，往往是年长者为首领吗');
  ok(!!age && /不是/.test(age.a) && /力量/.test(age.a), '首领不是年长者——狒狒按力量分');
}

console.log('\n═══ 六、信息交流：三种渠道 + 性外激素两种用法 ═══');
{
  ok(/通讯/.test(COMMUNICATION.def), '通讯有明确定义');
  eq(COMMUNICATION.channels.map(c => c.way), ['动作', '声音', '气味'], '三种渠道：动作、声音、气味');

  const monkey = COMMUNICATION.cases.find(c => c.who === '黑长尾猴');
  ok(/蛇/.test(monkey.what) && /豹/.test(monkey.what) && /鹰/.test(monkey.what),
    '黑长尾猴三种叫声对应蛇、豹、鹰三种敌害');

  const moth = askComm('怎么用性外激素防治农业害虫');
  ok(!!moth && /诱杀/.test(moth.a), '性外激素用法一：作引诱剂诱杀');
  ok(/干扰雌雄虫之间的信息交流/.test(moth.a), '性外激素用法二：干扰交配');
  ok(/不能交配/.test(moth.a), '并且说明了干扰的机制：雄虫判断不出位置就不能交配');

  const flow = askComm('物质流、能量流、信息流和生态系统的整体性是什么关系');
  ok(!!flow && /牵一发而动全身/.test(flow.a), '三流 → 牵一发而动全身 → 统一整体');
}

console.log('\n═══ 七、出处全部合规 ═══');
{
  const all = [
    ...MOTION_CHAIN, MOTION,
    ...BEHAVIOR_TYPES, ...BEHAVIOR_LAWS,
    SOCIAL, ...SOCIAL.cases, ...SOCIAL.laws,
    COMMUNICATION, ...COMMUNICATION.cases, ...COMMUNICATION.laws,
  ];
  const bad = all.filter(x => x && x.src && !/^八上·第五单元第二章第[一二三]节$/.test(x.src));
  eq(bad.length, 0, '所有条目 src 都是「八上·第五单元第二章第X节」');
  const withPage = all.filter(x => x && x.src && /p\.\d+/.test(x.src));
  eq(withPage.length, 0, '不许编页码');
}

console.log(`\n═══ ${fail === 0 ? '全过' : '有失败'} ${pass} 通过 / ${fail} 失败 ═══\n`);
process.exit(fail ? 1 : 0);
