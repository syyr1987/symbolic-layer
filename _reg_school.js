/**
 * 中学数学回归 —— 复数 / 集合，以及「入口有没有接上」
 *
 * 判据分三层：
 *   一、真做对的题（用 2025 全国一卷第 1、2 题原文，答案来自官方解析）
 *   二、算得对不对（复数四则、集合交并补）
 *   三、入口认不认得出（没实现的板块必须明确报缺，不许回「没听懂」）
 */

import { ask } from './math_zh.js';
import { trySchool, SECTORS, cEval, cStr } from './school.js';

const ok = s => `\x1b[32m✓\x1b[0m ${s}`;
const no = s => `\x1b[31m✗\x1b[0m ${s}`;
let pass = 0, total = 0;
function check(name, cond, detail) {
  total++;
  if (cond) { pass++; console.log('  ' + ok(name)); }
  else console.log('  ' + no(name + (detail ? '   → ' + detail : '')));
}

/* ══════════ 一、高考真题 ══════════ */
console.log('\n高考真题（2025 全国一卷）');

// 第 1 题：(1+5i)i 的虚部。官方答案 C = 1。
//   这题小，但它验的是整条链路：中文剥词 → 复数解析 → 运算 → 取虚部。
{
  const r = ask('(1+5i)i的虚部');
  check('第1题 (1+5i)i 的虚部 = 1', r.ok && r.text === '1', r.ok ? r.text : r.reason);
  // 中间那步也要对：(1+5i)i = 5i² + i = -5 + i
  const s = ask('(1+5i)i');
  check('第1题 中间步骤 (1+5i)i = -5 + i', s.ok && s.text === '-5 + i', s.ok ? s.text : s.reason);
}

// 第 2 题：U={小于9的正整数}，A={1,3,5}，∁UA 的元素个数。官方答案 C = 5。
//   U 是描述法，不是列举 —— 这一条才是真正的门槛。
{
  const r = ask('已知集合U={x|x是小于9的正整数}，A={1,3,5}，则∁UA中元素的个数为');
  check('第2题 ∁UA 的元素个数 = 5', r.ok && r.text === '5', r.ok ? r.text : r.reason);
  const s = ask('已知集合U={x|x是小于9的正整数}，A={1,3,5}，求∁UA');
  check('第2题 ∁UA = {2,4,6,7,8}', s.ok && s.text === '{2, 4, 6, 7, 8}', s.ok ? s.text : s.reason);
}

/* ══════════ 二、复数 ══════════ */
console.log('\n复数');

const C_CASES = [
  ['(3+4i)(3-4i)', '25', '共轭相乘得实数'],
  ['1/i', '-i', '倒数'],
  ['(1+i)^2', '2i', '平方'],
  ['(1+i)/(1-i)', 'i', '除法'],
  ['i^3', '-i', '虚数单位幂'],
  ['(2+3i)+(4-5i)', '6 - 2i', '加法'],
  ['(2+3i)-(4-5i)', '-2 + 8i', '减法'],
  ['(1+5i)i', '-5 + i', '隐式乘法'],
  ['3(1+i)', '3 + 3i', '数字乘括号'],
];
for (const [q, want, why] of C_CASES) {
  const r = trySchool(q);
  check(`${q.padEnd(16)} = ${want.padEnd(9)}（${why}）`, r && r.ok && r.text === want, r ? (r.ok ? r.text : r.reason) : 'null');
}

// 虚部 / 实部 / 共轭 / 模 —— 四个取法各验一次
check('(3+4i) 的虚部 = 4', trySchool('3+4i的虚部')?.text === '4');
check('(3+4i) 的实部 = 3', trySchool('3+4i的实部')?.text === '3');
check('(3+4i) 的共轭 = 3 - 4i', trySchool('3+4i的共轭')?.text === '3 - 4i');
check('(3+4i) 的模 = 5', trySchool('3+4i的模')?.text === '5');

// 印法：系数 1 不写成 1i，负虚部用减号
check('虚数单位印成 i 而不是 1i', cStr(cEval('1i')) === 'i', cStr(cEval('1i')));
check('负虚数单位印成 -i', cStr(cEval('-i')) === '-i', cStr(cEval('-i')));
check('纯实数不带虚部尾巴', cStr(cEval('5+0i')) === '5', cStr(cEval('5+0i')));

/* ══════════ 三、集合 ══════════ */
console.log('\n集合');

const S_CASES = [
  ['A={1,2,3}，B={2,3,4}，求A∩B', '{2, 3}'],
  ['A={1,2,3}，B={2,3,4}，求A∪B', '{1, 2, 3, 4}'],
  ['U={1,2,3,4,5}，A={1,3}，求∁UA', '{2, 4, 5}'],
  ['A={1,2}，求子集个数', '4'],
  ['A={1,2,3}，求真子集个数', '7'],
];
for (const [q, want] of S_CASES) {
  const r = trySchool(q);
  check(`${q.slice(0, 26).padEnd(28)} = ${want}`, r && r.ok && r.text === want, r ? (r.ok ? r.text : r.reason) : 'null');
}

// 子集判定
check('{1,2} ⊆ {1,2,3}', trySchool('A={1,2}，B={1,2,3}，判断A⊆B')?.text === '是');
check('{1,5} ⊄ {1,2,3}', trySchool('A={1,5}，B={1,2,3}，判断A⊆B')?.text === '否');

// 描述法只认几种常见模式。认不出来要说不认识，不许猜一个集合出来。
check('描述法「小于9的正整数」展开正确', (() => {
  const r = trySchool('U={x|x是小于9的正整数}，求U');
  return r && r.ok && r.text === '{1, 2, 3, 4, 5, 6, 7, 8}';
})());
check('认不出的描述法不瞎猜', (() => {
  const r = trySchool('U={x|x是质数}，A={2}，求∁UA');
  return !r || !r.ok;
})());

/* ══════════ 四、入口 ══════════ */
console.log('\n入口');

// 没实现的板块，必须明确说「认得出、但没做、缺什么」，
//   不能回「没听懂要做什么运算」—— 那句话把「题超纲」和「我缺功能」混成一件事。
const NOT_YET = [
  // 「解方程x^4=16」原来在缺功能名单里。2026-11-12 求根引擎接进来后它已经能解，
  //   所以从这张表里移走，改到下面 SOLVE_OK 里验结果 —— 缺功能的名单必须跟着实现走，
  //   不然它只会证明「我曾经不会」。
  // 2026-11-12 第二轮：数列、概率统计、解析几何、立体几何、向量五块做完了，同样移走。
  // 2026-11-12 第三轮：三角做完了，最后一个也移走。
  //   这张表现在是空的 —— 空表不是「没东西可测」，是「没有板块停在没做这一层了」。
  //   下次再有新板块加进来（比如导数、不等式、立体几何的建系），往这里加一条。
];
for (const [q, key] of NOT_YET) {
  const r = ask(q);
  const s = SECTORS.find(x => x.key === key);
  check(`${s.name.padEnd(6)} 入口认得出、报缺`, r && r.ok === false && r.kind === 'not_implemented',
        r ? (r.reason || JSON.stringify(r).slice(0, 80)) : 'null');
  check(`${s.name.padEnd(6)} 报缺时说清了缺什么`, r && r.reason && r.reason.includes(s.need));
}

// 五块补记：2026-11-12 做完的数列、概率、解析几何、立体几何、向量。
//   验的是结果对不对，不是「认得出」—— 认得出只是入口通了，不等于算对了。
{
  const FIVE = [
    // 数列：条件联立和直接给，两条路都要通
    ['等差数列a1=2，d=3，求通项公式', t => t.includes('3n') && t.includes('- 1')],
    ['等差数列a3=5，a7=13，求通项公式', t => t.includes('2n') && t.includes('- 1')],
    ['等差数列a1=2，S5=30，求d', t => t.includes('d = 2')],
    ['等比数列a1=2，q=3，求a5', t => t.includes('162')],
    ['等比数列a2=6，a4=24，求通项公式', t => t.includes('3') && t.includes('2^(n-1)')],
    // 系数 1 不写出来：1(1 - q^n) 里的 1 是纯噪音
    ['等比数列a1=1，q=1/2，求前n项和', t => t.includes('Sn =') && !t.includes('1(1')],

    // ── 递推数列求通项 ──
    // 一条公式包三种情况，只在 p=1 处岔开。三种都要测 ——
    //   只测一阶线性的话，等差等比两条分支退化成什么都不会被发现。
    ['a1=1，an+1=an+2，求an', t => t.includes('公差 d = 2') && t.includes('1 + (n-1)·2')],
    ['a1=1，an+1=2an，求an', t => t.includes('公比 q = 2') && t.includes('2^(n-1)')],
    // 一阶线性：要验「配成等比」这一步，不是验最终那条公式。
    //   a(n+1) = 2a(n) + 1 配成 a(n+1)+1 = 2(a(n)+1)，首项 3 —— 所以是 3·2^(n-1) - 1
    ['a1=2，an+1=2an+1，求an', t => t.includes('a(n+1) + 1 = 2(a(n) + 1)') && t.includes('3·2^(n-1) - 1')],
    ['a1=3，a(n+1)=3a(n)-2，求通项', t => t.includes('2·3^(n-1) + 1')],
    // 累加：a(n+1)-a(n) = n 不是常数，等差那条走不通
    // 排版说明：幂和模板代入 m=n-1 后印成「(n-1)*n/2」而不是「n(n-1)/2」——
    //   同一个式子的两种写法，断言认数学结构，不认某一种印法。
    ['a1=1，an+1=an+n，求an', t => t.includes('(n-1)*n/2') && t.includes('累加法')],
    // 差是 c·n（c≠1）：这是从真题里抓出来的答错，不是缺功能 ——
    //   原来的判据靠「正则里有没有 +n」，而抓系数时只看到「+2」，后面那个 n 它不管，
    //   于是 a(n+1)=a(n)+2n 被当成 d=2 的等差数列，答 1+(n-1)·2，正确是 n²-n+1。
    ['a1=1，an+1=an+2n，求an', t => t.includes('2·(n-1)*n/2') && t.includes('不是等差数列') && !t.includes('公差 d = 2')],
    // 系数为负时首项拼接不能出「+ -3·…」：加号后面紧跟负号，下游会当成两个符号。
    ['a1=1，an+1=an-3n，求an', t => t.includes('- 3·(n-1)*n/2') && !t.includes('+ -')],
    // 由 Sn 求 an：n≥2 用 Sn-S(n-1)，n=1 用 S1 单独算，再查是否合并
    ['已知Sn=n^2+n，求an', t => t.includes('a(n) = 2n') && t.includes('两者一致')],
    // a1 和公式在 n=1 处对不上时必须分段写，不能强行合并
    ['已知Sn=n^2+2n+1，求an', t => t.includes('通项要分段写') && t.includes('a1 = 4')],
    ['等差数列前n项和Sn=n^2，求a5', t => t.includes('a5 = 25 - 16 = 9')],
    // 常数列：公差 0 和公比 1 都成立，不能当成「题目没给全」
    ['a1=5，an+1=an，求an', t => t.includes('a(n) = 5') && t.includes('常数列')],
    // 三种写法都要归一化成同一个形状：an+1 / a(n+1) / a_{n+1}
    //   下标写法是最容易串味的 —— a_{n+1}=2a_n+3 里，右边的 a_n 不能被当成 n+1
    ['a_1=1，a_{n+1}=2a_n+3，求通项', t => t.includes('4·2^(n-1) - 3')],

    // ── 求和技巧：裂项相消 / 错位相减 ──
    // 裂项的关键不是公式，是「抵消剩几项」：
    //   k = A（两个因子差一格）→ 整串抵消，只剩头尾
    //   k = mA（差 m 格）→ 隔项抵消，头 m 项 + 尾 m 项都留下
    // 这两类必须分开测 —— 第一版按 k=A 的公式硬套，1/(n(n+1)) 和 1/((2n-1)(2n+1)) 都对，
    //   1/(n(n+2)) 却算出 (1/2)(1-1/(n+2))，而正确是 (1/2)(3/2 - 1/(n+1) - 1/(n+2))。
    ['an=1/(n(n+1))，求前n项和', t => t.includes('1 - 1/(n+1)') && !t.includes('≠')],
    ['an=1/((2n-1)(2n+1))，求前n项和', t => t.includes('(1/2)·(1 - 1/(2n+1))') && !t.includes('≠')],
    // 隔项抵消：头 2 项留下来，尾 2 项也留下来
    ['an=1/(n(n+2))，求前n项和', t => t.includes('隔 2 项') && t.includes('3/2') && t.includes('1/(n+1) + 1/(n+2)') && !t.includes('≠')],
    // 错位相减：S(n) = (pn+r)q^n + s，p、r 由 S(n)-S(n-1)=a(n) 定
    ['an=(2n-1)·2^n，求前n项和', t => t.includes('(4n - 6)·2^n + 6') && !t.includes('≠')],
    ['an=n·2^n，求Sn', t => t.includes('(2n - 2)·2^n + 2') && !t.includes('≠')],

    // 概率：计数、古典概型、分布列、二项分布
    ['C(5,2)', t => t.includes('10')],
    ['A(5,3)', t => t.includes('60')],
    ['从5个不同元素中任取2个，有多少种取法', t => t.includes('C(5,2)') && t.includes('10')],
    ['袋中有3个红球2个白球，任取2个，求都是红球的概率', t => t.includes('3/10')],
    ['袋中有3个红球2个白球，任取2个，求恰有1个红球的概率', t => t.includes('3/5')],
    ['袋中有3个红球2个白球，任取2个，求至少有1个红球的概率', t => t.includes('9/10')],
    ['X的分布列为P(X=0)=0.2，P(X=1)=0.3，P(X=2)=0.5，求E(X)和D(X)', t => t.includes('1.3') && t.includes('0.61')],
    ['X~B(10,0.3)，求E(X)和D(X)', t => t.includes('3') && t.includes('2.1')],

    // 独立性检验：K² = n(ad-bc)²/((a+b)(c+d)(a+c)(b+d))
    //   四个边际和缺一不可 —— 它把样本量从差异里除掉，不然样本越大 K² 越大，永远显著。
    ['列联表a=20,b=10,c=15,d=25，求K^2', t => t.includes('5.833') && t.includes('3.841')],
    // 把握 = 1-α，K² 越大能过越严的档。第一版取了 α 最大的那一档，方向反了，算出 90%。
    ['独立性检验：a=30,b=20,c=15,d=35，问能否在犯错误概率不超过0.05的前提下认为有关',
     t => t.includes('9.091') && t.includes('可以在犯错误概率不超过 0.05 的前提下认为两者有关')],
    // K²=4 > 3.841 但 < 6.635：0.05 档能过，0.01 档过不了。
    //   这两档必须分开判 —— 只测一档的话，档位搞反了也看不出来
    ['独立性检验：a=20,b=30,c=30,d=20，能否在犯错误概率不超过0.01的前提下认为有关',
     t => t.includes('K² = 100×500²/6250000 = 4') && t.includes('不能在犯错误概率不超过 0.01 的前提下认为两者有关')],
    // 完全无关的数据：K² 必须是 0，不是「接近 0」
    ['独立性检验：a=25,b=25,c=25,d=25', t => t.includes('= 0。') && t.includes('没有理由认为它们有关')],

    // ── 直线与圆锥曲线联立 ──
    // 联立的产出是「一元二次 + 判别式」，弦长再由韦达定理出来。
    //   断言要盯系数和判别式，只盯弦长的话，系数错、判别式错、弦长碰巧对也能过。
    ['直线y=x+1与椭圆x^2/4+y^2=1相交，求弦长',
     t => t.includes('5x² + 8x = 0') && t.includes('8sqrt(2)/5')],
    ['直线y=x+1与椭圆x^2/16+y^2/9=1相交，求弦长',
     t => t.includes('25x² + 32x - 128 = 0') && t.includes('96sqrt(3)/25')],
    // 抛物线：qa = k²，不是 B + Ak² —— 三块曲线的系数各不相同，必须各测一条
    ['直线y=x-2与抛物线y^2=4x相交，求弦长',
     t => t.includes('x² - 8x + 4 = 0') && t.includes('4sqrt(6)')],
    // 相切：Δ = 0，判别式要能算出精确的 0，不能是 1e-16
    ['直线y=x+1与抛物线y^2=4x，判断位置关系', t => t.includes('Δ = (-2)²') || t.includes('Δ = -2²')],
    // 退化：一次项系数也 0 时，是「无交点」不是「一个交点」。
    //   这条差点漏掉 —— y = x/2 是双曲线的渐近线，一个交点都没有
    ['直线y=0.5x与双曲线x^2/4-y^2=1，判断位置关系',
     t => t.includes('没有交点') && t.includes('渐近线')],
    // 退化但一次项不为 0：一个交点，不是相切
    ['直线y=1与抛物线y^2=4x，判断位置关系',
     t => t.includes('只有一个交点') && t.includes('这不叫相切')],
    // 分类列举：「从 4 名男生 3 名女生中取 2 人」总数是 7 不是 4
    ['从4名男生3名女生中任取2人，有多少种取法', t => t.includes('C(7,2)') && t.includes('21')],
    // 被问的颜色要从问句里抠：第一个是红，但问的是白
    ['袋中有5个红球3个白球，任取2个，求恰有1个白球的概率', t => t.includes('15/28') && t.includes('白球')],
    // 解析几何：椭圆、双曲线、抛物线各自的判据
    ['椭圆x^2/25+y^2/9=1的离心率', t => t.includes('4/5')],
    ['椭圆x^2/9+y^2/25=1的焦点坐标', t => t.includes('0, ±4')],
    ['双曲线x^2/9-y^2/16=1的渐近线方程', t => t.includes('4/3')],
    ['双曲线x^2/9-y^2/16=1的离心率', t => t.includes('5/3')],
    ['抛物线y^2=8x的焦点坐标和准线方程', t => t.includes('(4, 0)') && t.includes('x = -4')],
    // 中点弦：判据不能只认「为中点」——
    //   最常见的写法是「弦AB的中点为(1,1)」，中间隔一个「的」。
    //   2026-11-18 用 collect-all 探针扫出来的：这条原来一路落到「椭圆性质」去答离心率，
    //   而且报 ok:true，所以从来没人发现。修的是路由的 when，不是 handler。
    ['已知椭圆x^2/4+y^2/3=1的弦AB的中点为(1,1)，求直线AB的方程',
     t => t.includes('点差法') && t.includes('k =') && !t.includes('离心率')],
    ['已知双曲线x^2/4-y^2=1，弦AB中点为(2,1)，求直线AB的方程',
     t => t.includes('点差法') && t.includes('双曲线')],
    // 多问分解（2026-11-18）。一道题两问，原来只答第一问，第二问静默丢掉还报 ok:true。
    //   这四条守的是：两问都得答，且第二问不能被题干里的板块词污染。
    ['棱长为2的正方体，求其体积；求半径为1的球的表面积',
     // 第二问裸跑是 solid/球 → S = 4π；拼上「正方体」题干会答成 S = 24（正方体的表面积）
     t => t.includes('V = 8') && t.includes('S = 4π')],
    ['已知等差数列{an}中a1=1，d=2，求a10，并求S10',
     t => t.includes('a10 = 19') && t.includes('S10 = 100')],
    ['在△ABC中，a=3，b=4，C=60°，求c；求三角形面积',
     // 第二问裸跑没条件，必须拼题干才答得出
     t => t.includes('sqrt(13)') && t.includes('3sqrt(3)')],
    // 单问不能被切碎：「，求」不是分隔符，「的离心率，求焦点坐标」是一句话
    ['已知sinα=3/5，求cos2α', t => t.includes('7/25')],
    // 立体几何：π 要留着，不能折成小数
    ['半径为3的球的体积和表面积', t => t.includes('36π')],
    ['半径为1的球的体积', t => t.includes('(4/3)π')],
    ['底面半径为3，高为4的圆锥的体积', t => t.includes('12π') && t.includes('l = 5')],
    // 只问全面积就只答全面积，不要把体积也塞进来
    ['底面半径为2，高为3的圆柱的全面积', t => t.includes('20π') && !t.includes('V =')],
    ['棱长为2的正方体的外接球半径', t => t.includes('sqrt(3)')],
    // 球被问的是表面积还是半径 —— 上一轮圆柱做了「问哪个答哪个」，正方体没做，
    //   于是「求外接球表面积」只答了半径。半径是中间量，不是答案。
    ['正方体棱长3，求外接球表面积', t => t.includes('27π') && !t.includes('半径')],
    ['正方体棱长3，求外接球半径', t => t.includes('3sqrt(3)/2')],
    // 球体积的系数带根号时 piStr 认不出有理数，会退化成 70.1481…π
    ['正方体棱长3，求外接球体积', t => t.includes('sqrt(3)') && t.includes('π') && !t.includes('70.1')],
    // 「正方体的表面积和外接球半径」里那个「表面积」属于正方体，不属于球 ——
    //   判据要盯「外接球」后面紧跟的词，不是整句里有没有「表面积」。
    ['正四面体棱长2，求外接球表面积', t => t.includes('6π')],
    ['棱长为2的正四面体的体积', t => t.includes('2sqrt(2)/3')],

    // ── 空间角（建系求向量）──
    // 二面角不能用两个法向量直接夹：法向量夹角和二面角互补还是相等，
    //   取决于两个半平面在棱的同侧还是异侧。所以 A1-BD-A 和 A1-BD-C 必须成对测 ——
    //   两个面的点换了位置，同一个棱上的二面角一个是锐角一个是钝角，
    //   只会夹法向量的实现会给出同一个正数，两条都「看着对」。
    ['正方体ABCD-A1B1C1D1棱长为2，求二面角A1-BD-A的余弦值',
     t => t.includes('sqrt(3)/3') && !t.includes('-sqrt(3)/3') && t.includes('54.74')],
    ['正方体ABCD-A1B1C1D1棱长为2，求二面角A1-BD-C的余弦值',
     t => t.includes('-sqrt(3)/3') && t.includes('125.26')],
    // 线面角用 sin 不用 cos —— 向量算的是与法向量的夹角，两者互余。
    //   写成 cos 会得到 45° 这个「碰巧一样」的答案（因为 A1B 与底面正好 45°），
    //   所以这条不能只看角度，要盯 sin 这个字。
    ['正方体ABCD-A1B1C1D1棱长为1，求直线A1B与平面ABCD所成角的正弦值',
     t => t.includes('sin θ') && t.includes('sqrt(2)/2') && t.includes('45°')],
    // 对角面 BB1D1D：法向量是 (-1,-1,0)，A1B 与它成 30°
    ['正方体ABCD-A1B1C1D1棱长为1，求直线A1B与平面BB1D1D所成角',
     t => t.includes('sin θ = 1/2') && t.includes('30°')],
    // 异面直线要取绝对值 —— 方向向量正负是任选的，不取会算出 120° 这种钝角，
    //   而按定义只取锐角或直角
    ['正方体ABCD-A1B1C1D1棱长为1，求异面直线A1B与B1C所成角',
     t => t.includes('1/2') && t.includes('60°')],
    // 长方体：三个方向棱长不同，坐标不再是 (0/a)，AB、AD、AA1 弄反了也能算出个角
    ['长方体ABCD-A1B1C1D1中，AB=2,AD=3,AA1=4，求异面直线A1B与B1C所成角',
     t => t.includes('(2, 0, -4)') && t.includes('(0, 3, -4)')],
    // 向量：四个真操作加各自的推论
    ['已知向量a=(1,2)，b=(3,4)，求a·b', t => t.includes('11')],
    ['向量a=(3,4)的模', t => t.includes('5')],
    ['向量a=(1,2)与b=(2,-1)的夹角', t => t.includes('90°')],
    ['向量a=(1,2)，b=(3,6)，判断是否平行', t => t.includes('平行') && !t.includes('不平行')],
    ['向量a=(1,2)，b=(3,4)，求2a-b', t => t.includes('(-1, 0)')],
    // 三角：求值要精确形式，解三角形要按问句筛，图象性质不能见 sin 就答
    ['sin(π/6)', t => t.includes('1/2') && !t.includes('周期')],
    ['cos(60°)', t => t.includes('1/2')],
    ['已知sinα=3/5，求sin2α', t => t.includes('24/25')],
    ['已知tanα=2，求tan2α', t => t.includes('-4/3')],
    ['y=sinx+√3cosx', t => t.includes('2') && t.includes('pi/3')],
    // 断言要看等号右边：公式里必然出现 "2pi/|2|"，不能拿 "2pi" 当失败标志
    // 只看结尾：公式里必然出现 "T = 2pi/|2|"，中间那个 2pi 不是答案
    // 断言不能写 endsWith —— 现在答案末尾挂着依据链「（依据：正弦型函数周期 ← 三角恒等式）」。
    //   这两条原来是全文件唯一写死结尾的，加了依据链之后它们变红，但答案本身是对的。
    //   这正是「断言要判事实，不要判格式」的代价：格式会随功能长，事实不会。
    ['y=2sin(2x+π/3)的最小正周期', t => t.includes('T = 2pi/|2| = pi') && t.includes('依据：正弦型函数周期')],
    ['y=2sin(2x+π/3)的振幅和周期', t => t.includes('振幅 2') && t.includes('pi')],
    ['a=2，b=3，C=60°，求c', t => t.includes('sqrt(7)') && !t.includes('A =')],
    ['a=2，A=30°，B=60°，求b', t => t.includes('2sqrt(3)')],
    ['a=3，b=4，c=5，求C', t => t.includes('C = 90°') && !t.includes('A =')],
    ['a=2，b=3，C=60°，求三角形面积', t => t.includes('3sqrt(3)/2')],
    // 反例：带 sin 但不是三角图象题，不能被抢走
    ['x趋于0时sin(x)/x的极限', t => t.includes('1') && !t.includes('周期')],
    // 正弦定理的多解：两解 / 一解 / 无解，三种都要说清楚
    ['a=2，b=3，A=30°，求B', t => t.includes('48.59') && t.includes('131.41')],
    ['a=2，b=1，A=60°，求B', t => t.includes('25.66') && t.includes('舍')],
    ['a=2，b=5，A=30°，求B', t => t.includes('无解')],
    // tan 的周期是 π 不是 2π，对称中心是 kπ/(2ω)
    ['y=tan(x)的最小正周期', t => t.includes('T = pi/|1| = pi') && t.includes('依据：正切型函数周期')],
    ['y=tan(2x)的对称中心', t => t.includes('k*pi/4')],
    // 单调区间的位置会跑到分母 12 上，不能印成度数
    ['y=2sin(2x+π/3)的单调区间', t => t.includes('pi/12') && !t.includes('°')],

    // ── 恒等变形：半角 / 降幂 / 积化和差 / 和差化积 ──
    // 这四条不是「算一个值」，是「换一个形状」。所以断言要盯形状，不能只盯数值 ——
    //   数值对而形状错，说明用的是别的公式凑出来的，下次换个角就崩。

    // 半角：sin(α/2) 恒非负（α/2 落在 (0,π)），cos(α/2) 只看 α 在上半还是下半。
    ['已知cosα=3/5，α为锐角，求sin(α/2)', t => t.includes('sqrt(5)/5') && t.includes('恒非负')],
    ['已知cosα=3/5，α为第三象限角，求cos(α/2)', t => t.includes('-2sqrt(5)/5') && t.includes('取负')],
    // 半角三支的印法现在从义原 forms.pos/neg 取，不再手抄 sqrt((1∓cos)/2)。
    //   第一条守的是「sin 支只印一遍公式」—— 改之前 lawText 的返回值拿去 replace，
    //   而 replace 目标在 form 里不存在，于是公式印了两遍，前一遍还带 ±（sin 恒非负，那个 ± 是错的）。
    ['已知cosα=3/5，且α在第一象限，求sin(α/2)', t => t.includes('sqrt(5)/5') && !t.includes('±')],
    ['已知cosα=3/5，且α在第一象限，求tan(α/2)', t => t.includes('1/2')],

    // 降幂：先把 cos2α 算出来，再代进 (1∓cos2α)/2
    ['已知cosα=1/2，求sin²α', t => t.includes('3/4') && t.includes('cos2α = 2cos²α - 1')],
    ['已知sinα=3/5，求sin²α', t => t.includes('9/25')],

    // 同角关系三条绝对值现在全从义原读（平方关系两支 + 由正切求正余弦 + 商数关系）。
    //   这几条断言守的不是答案（手写时也对），是「三条路径都还在」：
    //   只给 sin、只给 cos、只给 tan 各走一条义原，任何一条断链都该在这里露头。
    ['已知sinα=3/5，求cosα和tanα', t => t.includes('±4/5') && t.includes('±3/4')],
    ['已知cosα=3/5，求sinα', t => t.includes('±4/5')],
    ['已知tanα=3/4，求sinα', t => t.includes('±3/5') && t.includes('4/5')],

    // 积化和差：cc 和 ss 都是「差角在前」，写反了 75°/15° 这组还能凑巧对，换成别的角就错
    ['化简sin75°cos15°', t => t.includes('sin(90°)') && t.includes('sqrt(3)/2')],
    ['化简cos75°cos15°', t => t.includes('cos(60°)') && t.includes('1/4')],
    ['化简sin75°sin15°', t => t.includes('1/4') && !t.includes('-0')],

    // 和差化积：四条是同一个形状 coef·f1((u+v)/2)·f2((u-v)/2)。
    //   第一版把 sin-sin 那支的参数顺序写反，算出 √6/2（正确是 √2/2）——
    //   这四条必须一起测，只测 sin+sin 那条的话，写反了也是对的。
    ['化简sin75°+sin15°', t => t.includes('sqrt(6)/2')],
    ['化简sin75°-sin15°', t => t.includes('sqrt(2)/2') && !t.includes('sqrt(6)')],
    ['化简cos75°+cos15°', t => t.includes('sqrt(6)/2')],
    // 余弦差化积是四条里唯一带负号的，漏了符号就全反
    ['化简cos75°-cos15°', t => t.includes('-sqrt(2)/2')],
  ];
  for (const [q, ok] of FIVE) {
    const r = ask(q);
    check(q.slice(0, 30).padEnd(30), r && r.ok && ok(r.text || ''), r ? (r.text || r.reason) : 'null');
  }
  //   具体项数（求 S5）和通式（求前 n 项和）是两个问题，答案也不一样：
  //   前者要数字，后者要式子。原来只认后者，「求S5」答了通项就 ok:true 出去了。
  {
    const r = ask('已知数列{an}满足a1=1，an+1=2an，求S5');
    check('问 S5 要给出具体值不是通式'.padEnd(32),
          r && r.ok === true && /S5 = 31/.test(r.text || ''),
          r ? (r.text || r.reason) : 'null');
  }
  {
    const r = ask('已知数列{an}满足a1=1，an+1=an+2，求S10');
    check('等差问 S10 要给出具体值'.padEnd(32),
          r && r.ok === true && /S10 = 100/.test(r.text || ''),
          r ? (r.text || r.reason) : 'null');
  }

  // ── 问句核对（2026-11-18）──
  // handler 的「问哪个答哪个」都写在算完之后，算不出来的问句在它们眼里等于「没问」，
  //   于是走默认分支把能算的全塞出来，还报 ok:true。
  //   「求外接圆半径」答了面积、c、cosB、B、cosC，唯独没有外接圆半径。
  //   这比答错难发现：答错至少数不对，答非所问连错都看不出来。
  //
  //   下面这几条守的**不是答对**（这几问确实还没做），是「不装作答了」。
  //
  //   「前 n 项和」原来也在这张表里 —— 递推数列只给通项，题面问 Sn 就报缺。
  //   11-18 补了 recurSumTail / linearSumStr 之后真答得出了，所以它从
  //   「不装作答了」升级成「要真答出」：ok 为真，且答案里得有 Sn =。
  {
    const r = ask('已知数列{an}满足a1=1，an+1=2an，求{an}的前n项和Sn');
    check('递推数列问前 n 项和要真答出'.padEnd(32),
          r && r.ok === true && /Sn = /.test(r.text || ''),
          r ? (r.text || r.reason) : 'null');
  }
  //   一阶线性（a(n+1)=2a(n)+1）那条单独守一遍：它的 Sn 是「等比 + 常数」
  //   两段拼的，比纯等比多一处会写错的地方。
  {
    const r = ask('已知数列{an}满足a1=1，an+1=2an+1，求通项公式和前n项和');
    check('一阶线性问前 n 项和要真答出'.padEnd(32),
          r && r.ok === true && /Sn = 2\(2\^n - 1\) - n/.test(r.text || ''),
          r ? (r.text || r.reason) : 'null');
  }

  const NOT_ANSWERED = [
    ['已知椭圆x^2/4+y^2/3=1的离心率，求焦点坐标', '焦点坐标'],
    ['已知椭圆x^2/4+y^2/3=1，求其内接正方形的面积', '内接正方形'],
  ];
  for (const [q, what] of NOT_ANSWERED) {
    const r = ask(q);
    check(`问了「${what}」时不装作答了`.padEnd(32),
          r && r.ok === false && /算不出/.test(r.reason || ''),
          r ? (r.text || r.reason) : 'null');
  }

  // 外接圆半径原来是「答非所问」的样板题：面积、c、cosB、B、cosC 全给了，
  //   唯独没有外接圆半径，还报 ok:true。补完两处断链（printOne 不认 circumradius
  //   这个 goal；缺「由余弦值求角」的法则，正弦定理要 4 参数 ang 拿不到）之后能答了。
  //   守住三件事：答的是它、式子印符号不印具体数、只印一条（三条边各能算一次）。
  {
    const r = ask('在△ABC中，a=3，b=4，C=60°，求外接圆半径');
    const t = (r && r.text) || '';
    check('求外接圆半径：答对且只一条',
          r && r.ok === true && /外接圆半径 R/.test(t) && /sqrt\(39\)\/3/.test(t)
            && (t.match(/外接圆半径 R/g) || []).length === 1,
          t || (r && r.reason) || 'null');
    check('求外接圆半径：式子印符号不印数字',
          /R = a \/ \(2\*sinA\)/.test(t),
          t || 'null');
  }

  // 内切圆半径：r = S/p。这条原来是「缺知识」—— inradius 在义原库里出现 0 次，
  //   和外接圆半径的「缺管道」是两回事。建了 trig_inradius 之后能算了。
  //   3-4-5 直角三角形 r = (3+4-5)/2 = 1，正好是个能手算核对的数。
  {
    const r = ask('在△ABC中，a=3，b=4，c=5，求内切圆半径');
    const t = (r && r.text) || '';
    check('求内切圆半径：3-4-5 得 r = 1',
          r && r.ok === true && /内切圆半径 r/.test(t) && /=\s*1\b/.test(t),
          t || (r && r.reason) || 'null');
    const r2 = ask('在△ABC中，a=3，b=4，C=60°，求内切圆半径');
    check('求内切圆半径：两边夹角也答得出',
          r2 && r2.ok === true && /内切圆半径 r/.test(r2.text || ''),
          (r2 && (r2.text || r2.reason)) || 'null');
    check('内切圆半径：式子印符号不印数字',
          /r = 2S \/ \(a\+b\+c\)/.test(t), t || 'null');
  }

  // 两问都要答：第 1 问 c，第 2 问外接圆半径。
  {
    const r = ask('在△ABC中，a=3，b=4，C=60°，求c；求外接圆半径');
    const t = (r && r.text) || '';
    check('求c和外接圆半径：两问都答',
          r && r.ok === true && /sqrt\(13\)/.test(t) && /sqrt\(39\)\/3/.test(t),
          t || (r && r.reason) || 'null');
  }
  // 反向守一条：同样的词出现在**条件**里而不是问句里，不能误伤。
  //   「外接圆半径为 R，求 c」问的是 c，答 c 是对的。
  //   核对只看「求 …」后面的宾语，就是为这一条。
  {
    const r = ask('在△ABC中，a=3，b=4，C=60°，外接圆半径为R，求c');
    check('外接圆半径是给定条件不是问句，照常答 c',
          r && r.ok === true && /sqrt\(13\)/.test(r.text || ''),
          r ? (r.text || r.reason) : 'null');
  }

  // 差是 n²：Σn² 还没做，必须报缺。不能因为 p=1、q=0 就落到「常数列」——
  //   那是把「差里有东西」当成「差是 0」，答出 a(n)=1，比报缺彻底。
  {
    // 这条原来断言「报缺」——那时累加只认一次式。sum 形态（幂和公式）落地后
    //   Σk² 有了闭式，二次差能算，所以断言从「报缺」改成「算对」。
    //   断言该跟着能力走，不能把「当时不会」钉成永久契约。
    const q = 'a1=1，an+1=an+n^2，求an';
    const r = ask(q);
    check('差是 n² 时用幂和闭式算对，不误答常数列',
          r && r.ok === true && (r.text||'').includes('(2n-1)/6') && !/常数列/.test(r.text||''),
          r ? (r.text || r.reason) : 'null');
  }
  {
    // 幂和闭式只覆盖 0~3 次，四次以上要 Bernoulli 数，超纲。这条守住「不瞎算」。
    const r = ask('a1=1，an+1=an+n^5，求an');
    check('差是 n^5 时报幂和公式没有这次闭式',
          r && r.ok === false && /幂和公式/.test(r.reason || ''),
          r ? (r.reason || r.text) : 'null');
  }

  // 空间角：正方体没给棱长要报缺，不能默认成 1 ——
  //   角度本身和棱长无关（是比值），但坐标要有个尺度才建得起来，
  //   默认 1 会给出一个数值对、但没经过题面确认的答案。
  {
    const q = '正方体ABCD-A1B1C1D1中，求二面角A1-BD-A的余弦值';
    const r = ask(q);
    check('正方体角度题缺棱长时明确说缺',
          r && r.ok === false && r.kind === '缺条件' && /棱长/.test(r.reason || ''),
          r ? (r.reason || r.text) : 'null');
  }

  // 非标准摆法（三棱柱、正四面体）不能硬套 ABCD-A1B1C1D1 的坐标 ——
  //   那会给出一个看着对其实错的答案，比报缺更糟。
  {
    const q = '正四面体ABCD棱长为2，求异面直线AB与CD所成角';
    const r = ask(q);
    check('非标准摆法的空间角如实报缺，不硬套正方体坐标',
          r && r.ok === false && r.kind === 'not_implemented',
          r ? (r.reason || r.text) : 'null');
  }

  // 垂直判定是证明题，不是算数值 —— 不能落进体积分支答「V = …」
  //   这条用例原来期望「报证明题没做」，因为那时 prove.js 还没接进 ask()。
  //   现在接上了，能证出来：底面 ⊥ 对角面 BB1D1D，交线是 BD，
  //   AC ⊥ BD，由面面垂直性质得 AC ⊥ 平面 BB1D1D。结论是对的。
  //   所以判据从「报没做」改成「证出来 + 结论对 + 不误答体积」。
  {
    const q = '正方体ABCD-A1B1C1D1棱长为2，证明AC垂直于平面BB1D1D';
    const r = ask(q);
    const body = (r && (r.text || '')) || '';
    check('垂直判定走证明通道，结论正确且不误答体积',
          r && r.ok === true && /成立/.test(body) && /perp_lp\(AC/.test(body) && !/V\s*=/.test(body),
          r ? (r.text || r.reason) : 'null');
  }

  // 题面说「相交」但算出来相离：必须指出题面矛盾，不能顺着题面把弦长硬算出来。
  {
    const q = '直线y=2x+1与抛物线y^2=4x相交，求弦长';
    const r = ask(q);
    check('题面说相交但判别式为负时，指出矛盾而不是硬算弦长',
          r && r.ok === false && /相离/.test(r.reason || '') && /题面说「相交」/.test(r.reason || ''),
          r ? (r.reason || r.text) : 'null');
  }

  // 独立性检验缺格：四个频数缺一个都不能默认成 0 ——
  //   默认 0 会算出一个看着很合理的错数，比报错更糟。
  {
    const q = '独立性检验：a=10,b=40,c=30';
    const r = ask(q);
    check('列联表缺格时明确说缺，不默认成 0',
          r && r.ok === false && r.kind === '缺条件',
          r ? (r.reason || r.text) : 'null');
  }

  // 分组求和：通项是 n 的多项式时，拆成各次幂查幂和闭式再加。
  //   这条断言原来钉的是「报缺」——那时 sum_power 还没落地。
  //   现在能算，断言跟着能力走：认结果，也认「不误报要说明是等差还是等比」。
  {
    const q = 'an=n(n+1)，求前n项和';
    const r = ask(q);
    const txt = r ? (r.text || r.reason || '') : '';
    check('多项式通项走分组求和，不误报「要说明是等差还是等比」',
          r && r.ok === true && /分组求和/.test(txt) && /n\(n\+1\)\(2n\+1\)\/6/.test(txt),
          txt);
  }
  // 倒序相加：通项一次式时，要给出「两式相加得 2Sn = n(a1+an)」这个过程，
  //   而不只是把 Sn 公式抄一遍 —— 题面点名方法，要的就是这个过程。
  {
    const r = ask('用倒序相加法求an=n的前n项和');
    const txt = r ? (r.text || r.reason || '') : '';
    check('倒序相加给出推导过程，且结果 n²/2 + n/2',
          r && r.ok === true && /2Sn/.test(txt) && /n²\/2 \+ n\/2/.test(txt),
          txt);
  }
  // 倒序相加的前提是「首尾两项之和恒定」，等价于通项是一次式。
  //   二次以上首尾和随位置变，倒过来加消不掉 —— 必须报缺而不是硬套。
  {
    const r = ask('an=n^2，用倒序相加法求前n项和');
    const txt = r ? (r.text || r.reason || '') : '';
    check('通项二次时倒序相加报缺，指出首尾和不恒定',
          r && r.ok === false && /首尾/.test(txt),
          txt);
  }

  // 递推缺首项：只给递推关系，通项是一族不是一个，必须拒绝而不是猜。
  {
    const q = 'an+1=2an，求an';
    const r = ask(q);
    check('递推缺首项时明确说缺，不默认给 1',
          r && r.ok === false && r.kind === '缺条件',
          r ? (r.reason || r.text) : 'null');
  }

  // 半角缺象限：这是唯一必须拒绝、不能猜的地方。
  //   默认取正会把答案锁死在一支上，而正确的答案本来就是两支 ——
  //   猜对了是运气，猜错了用户没有线索能发现。所以宁可报缺条件。
  //   单独拿出来测，因为 FIVE 的判据是「必须成功」，放进去等于要求它算出一个它算不出的东西。
  {
    const q = '已知cosα=1/2，求cos(α/2)';
    const r = ask(q);
    check('半角缺象限时明确说缺，不默认取正',
          r && r.ok === false && r.kind === '缺条件',
          r ? (r.reason || r.text) : 'null');
  }
}

// 已经做出来的板块：验结果，不是验「报缺」
{
  const CASES = [
    ['解方程x^4=16', ['x = -2', 'x = 2']],
    ['解方程x^2-3x+2=0', ['x = 1', 'x = 2']],
    ['求方程2^x=8的解', ['x = 3']],
    ['解方程x^2+1=0', null],          // 无实根：ok 是 false，但 kind 必须是 no_real_root 不是 not_implemented
  ];
  for (const [q, want] of CASES) {
    const r = ask(q);
    if (want) {
      check(`${q} 解得对`, r.ok && want.every(w => r.text.includes(w)),
            r.ok ? r.text : (r.reason || r.why));
    } else {
      check(`${q} 报无实根而非缺功能`, r.ok === false && r.kind === 'no_real_root',
            JSON.stringify(r).slice(0, 80));
    }
  }
}

// 板块表里每一条都得有 name / need / words，不然接进来的入口是半截的
check('板块表结构完整', SECTORS.every(s => s.key && s.name && s.need && s.words.length));

/* ══════════ 五、不误伤微积分 ══════════ */
console.log('\n不误伤');

// 加板块入口最怕的是把原来的路截走。
//   sin(x) 里有字母 i —— 复数兜底识别会去试解析，试不通必须原样放行。
const KEEP = [
  ['求f(x)=x^2的导数', '2x'],
  ['x平方的积分', '1/3*x^3'],
  ['x趋于0时sin(x)/x的极限', '1'],
  ['求f(x)=x^3-3x的极值', 'x=-1（极大，y=2），x=1（极小，y=-2）'],
  ['求f(x)=e^x+x在x=0处的切线方程', 'y = 2x + 1'],
];
for (const [q, want] of KEEP) {
  const r = ask(q);
  check(`${q.slice(0, 30).padEnd(32)} 照旧`, r.ok && r.text === want, r.ok ? r.text : r.reason);
}

/* ══════════ 四、区间上的最值 ══════════ */
console.log('\n区间上的最值');

{
  // 最值和极值不是一回事：极值只看驻点，最值还要跟端点比。
  //   x^2 在 [0,1] 上一个驻点都没有（0 是边界），只看驻点会得出「没有极值」，
  //   可最大值明明在 1 处。这是最容易错的一类。
  const r = ask('求f(x)=x^2在[0,1]上的最值');
  check('x^2 在 [0,1] 上：最大 1 在右端，最小 0 在左端',
        r.ok && /最大值 f\(1\)=1/.test(r.text) && /最小值 f\(0\)=0/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 端点赢过驻点：f(-1)=2、f(2)=2、f(1)=-2。
  //   最大值在端点 -1 而不是驻点 1 —— 只比驻点会错选成 1。
  const r = ask('求f(x)=x^3-3x在[-1,2]上的最值');
  check('x^3-3x 在 [-1,2] 上：最大 2 在端点 -1，最小 -2 在驻点 1',
        r.ok && /最大值 f\(-1\)=2/.test(r.text) && /最小值 f\(1\)=-2/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 开区间：端点取不到，必须说「无最大值 / 上确界」，
  //   直接报 f(1)=1 是把取不到的值当成取到了。
  const r = ask('求f(x)=x^2在(0,1)上的最值');
  check('x^2 在 (0,1) 上：无最大值，上确界趋近 1',
        r.ok && /无最大值/.test(r.text) && /上确界趋近于 1/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 三角函数的区间最值：驻点来自通解，得先展开成区间内的具体点
  const r = ask('求f(x)=sin(x)在[0,pi/2]上的最大值');
  check('sin x 在 [0,pi/2] 上最大值 1（在 pi/2）',
        r.ok && /最大值 f\(pi\/2\)=1/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 只问最大值就只答最大值，别把最小值也塞进去
  const r = ask('求f(x)=x^3-3x在[-1,2]上的最小值');
  check('只问最小值时不给最大值',
        r.ok && /最小值 f\(1\)=-2/.test(r.text) && !/最大值/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 值域是最值加一层壳：端点取不到就是开区间
  const r = ask('求f(x)=x^2-4x+3在[0,3]上的值域');
  check('x^2-4x+3 在 [0,3] 上值域 [-1,3]',
        r.ok && /值域 \[-1, 3\]/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 三次以上没给区间就谈不上全局最值 —— 两端趋向无穷，那是极限的活，别硬算。
  //   （二次是例外：抛物线顶点唯一确定极值，不需要区间。）
  const r = ask('求f(x)=x^3的最值');
  check('三次函数缺区间时明确说缺，不给假答案',
        !r.ok && /区间/.test(r.reason || ''), r.ok ? r.text : r.reason);
  const r2 = ask('求f(x)=x^2-2x+3的最值');
  check('二次函数不用区间，靠顶点直接定最值',
        r2.ok && /最小值是 2/.test(r2.text || ''), r2.ok ? r2.text : r2.reason);
}

{
  // 极值这条老路不能被新引擎抢走：极值只报驻点，不报端点
  const r = ask('求f(x)=x^3-3x的极值');
  check('极值仍然只报驻点（不被最值引擎抢走）',
        r.ok && /x=-1（极大，y=2）/.test(r.text) && !/最大值/.test(r.text),
        r.ok ? r.text : r.reason);

  // ── 义原路由：分支由义原上挂的法则决定，不再由表里写死的 engine 决定 ──
  //   这几条验的是「法则和任务对上了」—— 每条答案旁边都得说得出凭什么。

  {
    const r = ask('求 y=ln(x)+x 的单调区间');
    // ln(x) 的定义域是 x>0，增区间里出现负数段就是错答案。
    //   以前扫描范围写死 [-30,30]，报出「(-∞, -1)、(0, +∞)」——
    //   形式上很像正常答案，但 (-∞,-1) 那一段 ln(x) 根本没定义。
    check('单调区间不越出定义域（ln(x)+x 的增区间不含负数段）',
          r.ok && /增区间：\(0, \+∞\)/.test(r.text) && !/-∞/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 y=x^3 的极值');
    // x³ 在 0 处 f'=f''=0，二阶导判定失效。正确答案是「导数不变号，没有极值」，
    //   不是「需进一步判断」—— 后者等于把问题原样退回给提问的人。
    check('二阶导失效时退回变号判定（x³ 没有极值）',
          r.ok && /没有极值/.test(r.text) && !/需进一步判断/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 y=x^4 的极值');
    // 同样是 f'=f''=0，x⁴ 却是极小 —— 说明这里必须真去比符号，不能按「二阶导为零就无解」一刀切。
    check('二阶导失效时退回变号判定（x⁴ 是极小）',
          r.ok && /极小/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('f(x)=x^2+1，求 f(3)');
    // 考卷上最常见的写法，题面里一个任务词都没有。以前直接回「没听懂」。
    check('f(x)= 定义 + f(3) 调用认成求函数值',
          r.ok && String(r.text).trim() === '10' && [].concat(r.why || []).includes('代入求函数值'),
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 y=x^2 在 x=0 处的切线方程');
    // 系数为 0 或 1 要化简，不能印「y = 0x + 0」—— 答案对，但没人这么写。
    check('切线方程系数为 0 时化简（y = 0）',
          r.ok && r.text === 'y = 0',
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 y=x^2 在 x=2 处的切线方程');
    check('切线方程带依据链（导数的几何意义 + 代入求值）',
          r.ok && r.text === 'y = 4x - 4'
            && [].concat(r.why || []).includes('切线方程与导数的几何意义')
            && [].concat(r.why || []).includes('代入求函数值'),
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 y=x^2-4x+3 的最小值');
    // 最值和极值是两个义原：极值只看驻点，最值要带端点。
    //   以前最值那条任务挂的是 extremum|极值，义原上根本没说清这两件事的差别。
    check('最值走独立义原（maximum_minimum）',
          r.ok && /最小值是 -1/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  // ── 多元微分：偏导 → 梯度 → 方向导数，三条法则串成一条链 ──

  {
    const r = ask('求 f(x,y)=x^2*y 的偏导数');
    check('偏导数：其余变量当常数',
          r.ok && r.text === '2*x*y',
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 f(x,y)=x^2+y^2 在(1,2)处的梯度');
    check('梯度：偏导数打包成向量',
          r.ok && r.text === '(2, 4)',
          r.ok ? r.text : r.reason);
  }

  {
    const r = ask('求 f(x,y)=x^2+y^2 在(1,2)处沿(3,4)方向的方向导数');
    // 方向必须单位化：(3,4) 的模是 5，不除就会得到 22 而不是 4.4。
    check('方向导数：梯度点乘单位方向向量（(3,4) 要除以 5）',
          r.ok && Math.abs(Number(r.text) - 4.4) < 1e-9,
          r.ok ? r.text : r.reason);
  }

  {
    // f(x,y)= 以前 parseDef 不认，多元题在抽表达式那步就死在「看不懂的字符：=」。
    const r = ask('求 f(x,y)=x*y 的偏导');
    check('多元函数定义 f(x,y)= 能抽出来',
          r.ok && r.text === 'y',
          r.ok ? r.text : r.reason);
  }

  // ── 极限：三条路各是一条法则 ──

  {
    const r = ask('求 lim sin(x)/x 当 x 趋于 0 的极限');
    check('基本极限表：sin(x)/x → 1',
          r.ok && r.text === '1',
          r.ok ? r.text : r.reason);
  }

  {
    // 0/0 型，代入算不出，必须走洛必达或结构约分。
    const r = ask('求 lim (x^2-1)/(x-1) 当 x 趋于 1 的极限');
    check('洛必达 / 未定式：(x²-1)/(x-1) → 2',
          r.ok && r.text === '2',
          r.ok ? r.text : r.reason);
  }

  {
    // 连续点直接代入 —— 这条最基础，但它是「代进去就是答案」的唯一合法前提。
    const r = ask('求 lim (x^2+1) 当 x 趋于 2 的极限');
    check('连续点代入：x²+1 在 2 处 → 5',
          r.ok && r.text === '5',
          r.ok ? r.text : r.reason);
  }

  // ── 积分：每条法则是一段路，不是一道关卡 ──

  {
    // 定积分以前根本进不来：抽掉 [0,1] 后还剩「在…上」，
    //   toExpr 当场报「看不懂的字符：上」—— 而这是定积分最标准的写法。
    const r = ask('求 x^2 在 [0,1] 上的定积分');
    check('牛顿-莱布尼茨：∫[0,1] x² dx = 1/3',
          r.ok && r.text === '1/3'
            && [].concat(r.why || []).includes('牛顿-莱布尼茨公式'),
          r.ok ? r.text : r.reason);
  }

  {
    // n=-1 时幂公式的分母变成 0，必须跳出幂函数族走 ln|x|。
    const r = ask('求 1/x 的不定积分');
    check('幂公式在 n=-1 失效，∫1/x = ln(x)',
          r.ok && r.text === 'ln(x)',
          r.ok ? r.text : r.reason);
  }

  {
    // 线性换元的 1/a 因子最容易漏：∫e^(2x) 是 e^(2x)/2，不是 e^(2x)。
    const r = ask('求 e^(2*x) 的不定积分');
    check('线性换元带上 1/a：∫e^(2x) = e^(2x)/2',
          r.ok && r.text === '1/2e^(2x)',
          r.ok ? r.text : r.reason);
  }

  {
    // 乘积不能直接拆，要转成另一对函数的积分。
    const r = ask('求 x*e^x 的不定积分');
    check('分部积分：∫x·e^x = x·e^x - e^x',
          r.ok && r.text === 'x*e^x - e^x',
          r.ok ? r.text : r.reason);
  }

  {
    // 积不出来分两种：被证明不可能的（这里）和我缺规则的。
    //   混成一句就是在自欺 —— 前者是数学的边界，后者是我的缺口。
    const r = ask('求 sin(x)/x 的不定积分');
    check('非初等积分报「被证明不可能」，不报「我缺规则」',
          !r.ok && r.kind === 'nonelementary' && /刘维尔|证明/.test(r.reason || ''),
          r.ok ? r.text : (r.kind + '：' + r.reason));
  }

  // ── 求导：义原爬链接上 22 条法则族，why 统一成名字数组 ──

  {
    // 「求导」和「求导法则」在库里是兄弟不是父子，只比一层 up 永远接不上，
    //   于是「求导」只能靠 TASKS 里写死的 engine 兜底，义原层是空的。
    //   改成沿 up 爬祖先链之后，幂函数 / 和差 / 常数倍这几条都接上了。
    const r = ask('求 y=x^3-3x 的导数');
    check('求导走 prove 通道，依据能报出具体法则名',
          r.ok && r.text === '3*x^2 - 3'
            && [].concat(r.why || []).includes('和差求导法则')
            && [].concat(r.why || []).includes('幂函数求导法则'),
          r.ok ? r.text + ' | ' + [].concat(r.why || []).join('、') : r.reason);
  }

  {
    // 「求 y=sin(x)*cos(x) 的导数」含 sin/cos，以前被三角板块先截走，
    //   报「认出是三角题，但落不到任何一条路上」—— 答案能算，被板块词抢了。
    const r = ask('求 y=sin(x)*cos(x) 的导数');
    check('含三角函数的求导题不被三角板块抢走',
          r.ok && /cos\(x\)\*cos\(x\)/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    // TASKS 里的 engine 兜底已经全删了，走哪段代码完全由「义原上挂的法则」决定。
    //   这条把 13 个义原挨个走一遍：任何一个接不上执行分支，
    //   都会立刻报「这个义原上还没挂执行分支」—— 缺口藏不住了。
    //   以前每条都带 engine，接不上也照样能算，于是「义原到底接没接上」永远看不出来。
    const cases = [
      ['求 f(x,y)=x^2+y^2 在(1,2)处沿(3,4)方向的方向导数', '方向导数'],
      ['求 f(x,y)=x^2+y^2 在(1,2)处的梯度', '梯度'],
      ['求 f(x,y)=x^2*y 的偏导数', '偏导数'],
      ['求 y=x^2 在 x=2 处的切线方程', '切线'],
      ['求 y=x^3-3x 的极值', '极值'],
      ['求 y=x^2-4x+3 的最小值', '最值'],
      ['f(x)=x^2+1，求 f(3)', '函数值'],
      ['求 y=x^3-3x 的导数', '求导'],
      ['求 x^2 的不定积分', '积分'],
      ['求 lim sin(x)/x 当 x 趋于 0 的极限', '极限'],
      ['解不等式 x^2-3*x+2>0', '不等式'],
      ['求 y=1/(x-1) 的定义域', '定义域'],
      ['求 y=x^3-3x 的单调区间', '单调性'],
    ];
    const dead = cases.filter(([q]) => !ask(q).ok).map(([, n]) => n);
    check('13 个义原全部接上执行分支（engine 兜底已删）',
          dead.length === 0,
          dead.length ? '接不上的：' + dead.join('、') : '13/13');
  }

  /* ── 直线与圆：这一块以前连入口都没有 ── */

  {
    // 斜率不存在不是「无穷大」—— 无穷大还能参与运算，不存在就是写不出来。
    //   这个区别决定了竖直线永远写不成 y = kx + b，只能写 x = x0。
    const r1 = ask('求过点 (1,2) 和 (1,5) 的直线的斜率');
    check('竖直线斜率报「不存在」，不报无穷大',
          r1.ok && r1.slope === null && /不存在/.test(r1.text),
          r1.ok ? r1.text : r1.reason);

    const r2 = ask('求过点 (1,2) 和 (1,5) 的直线方程');
    check('两点式在竖直线处失效，退回 x = x0',
          r2.ok && /x = 1/.test(r2.text),
          r2.ok ? r2.text : r2.reason);
  }

  {
    // 斜截式 y = 2x + 3 是中学出现频率最高的写法。
    //   第一版 parseLineEq 假设「等号右边是常数」，于是这类题全部报
    //   「题面里没有能算的东西」—— 式子就在眼前，最难看的一种失败。
    const r = ask('求直线 y=2x+3 的斜率');
    check('斜截式 y=2x+3 能读进来（右边不是常数）',
          r.ok && r.slope === 2,
          r.ok ? r.text : r.reason);
  }

  {
    // 点到直线距离：必须先把直线化成一般式，分母是 sqrt(A²+B²) 不是 A²+B²。
    //   结果要印成 3sqrt(5)/5，不是 1.34164079 —— 后者对得上答案，对不上标准答案。
    const r = ask('求点 (0,0) 到直线 y=2x+3 的距离');
    check('点到直线距离：3/sqrt(5) 有理化成 3sqrt(5)/5',
          r.ok && /3sqrt\(5\)\/5/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    // 平行要求斜率相等「且截距不同」；系数完全相同是重合，不是平行。
    //   只说「平行或重合」等于没判，而题目问的就是这两者的区别。
    const r1 = ask('判断直线 y=x+1 与直线 y=x+5 的位置关系');
    check('斜率相等但截距不同 → 平行（不是重合）',
          r1.ok && r1.relation === '平行',
          r1.ok ? r1.text : r1.reason);

    const r2 = ask('判断直线 2x+3y-1=0 与直线 4x+6y-2=0 的位置关系');
    check('化简后系数完全相同 → 重合',
          r2.ok && r2.relation === '重合',
          r2.ok ? r2.text : r2.reason);

    // k1·k2 用分数写：4/9 看得出离 -1 有多远，0.44444444 看不出。
    const r3 = ask('判断直线 2x-y+1=0 与直线 x+2y-3=0 的位置关系');
    check('垂直判据 k1·k2 = -1，斜率印成分数',
          r3.ok && r3.relation === '垂直' && /-1\/2/.test(r3.text),
          r3.ok ? r3.text : r3.reason);
  }

  {
    // 一条竖直一条水平时也垂直，但 k1k2 = -1 用不上（竖直的斜率不存在）。
    //   这是「两直线垂直」这类题最常漏的前提。
    const r = ask('判断直线 x=1 与直线 y=3 的位置关系');
    check('竖直 + 水平垂直，但不能用 k1·k2 = -1 判',
          r.ok && r.relation === '垂直' && /斜率不存在/.test(r.text),
          r.ok ? r.text : r.reason);
  }

  {
    // 圆的一般式不一定表示圆：配方后 r² 必须为正。
    //   等于 0 是一个点，小于 0 没有实点（虚圆）。
    const r1 = ask('求圆 x^2+y^2-2x-4y+1=0 的圆心和半径');
    check('圆的一般式配方：圆心 (1,2)，r = 2',
          r1.ok && r1.radius === 2 && r1.center[0] === 1 && r1.center[1] === 2,
          r1.ok ? r1.text : r1.reason);

    const r2 = ask('求圆 x^2+y^2+2x+2y+2=0 的圆心');
    check('r² = 0 报「不是圆」，不硬算圆心半径',
          !r2.ok && /不是圆/.test(r2.reason || ''),
          r2.ok ? r2.text : (r2.kind + '：' + r2.reason));
  }

  {
    // 直线与圆的位置关系：d 与 r 比，和圆锥曲线那边用 Δ 判是同一件事。
    //   圆有更省事的算法（一条点到直线距离公式），不用联立展开。
    const r = ask('求直线 3x+4y-5=0 与圆 x^2+y^2=4 的位置关系');
    check('直线与圆：d = 1 < r = 2，相交于两点',
          r.ok && r.position === '相交于两点' && Math.abs(r.distance - 1) < 1e-9,
          r.ok ? r.text : r.reason);

    // 弦长靠勾股：半弦、圆心距、半径成直角三角形。
    const r2 = ask('求直线 3x+4y-5=0 与圆 x^2+y^2=4 的弦长');
    check('弦长 = 2sqrt(r²-d²)，化简成 2sqrt(3) 不印 sqrt(12)',
          r2.ok && /2sqrt\(3\)/.test(r2.text),
          r2.ok ? r2.text : r2.reason);
  }

  {
    // 圆上一点的切线：半径方向就是法向量，点法式直接给出方程。
    //   依据要报「圆的切线」，不能报「直线与圆的位置关系」——
    //   后者是判定（已知直线问关系），前者是构造（怎么作出这条直线）。
    const r = ask('求圆 x^2+y^2=4 在点 (2,0) 处的切线方程');
    check('圆上一点的切线：x - 2 = 0，依据报「圆的切线」',
          r.ok && /x - 2 = 0/.test(r.text) && /圆的切线/.test(r.text),
          r.ok ? r.text : r.reason);

    // 圆外一点有两条切线，系数常带根号。
    //   走「设斜率解二次方程 + 化简成一般式」会印出 577x-1000y-2309=0 这种精度垃圾，
    //   所以改走「先求切点，再套圆上切线公式」，答案直接是 x ± sqrt(3)y = 4。
    const r2 = ask('求过点 (4,0) 作圆 x^2+y^2=4 的切线方程');
    check('圆外一点的切线：两条，系数保留根号',
          r2.ok && /sqrt\(3\)/.test(r2.text) && !/577/.test(r2.text),
          r2.ok ? r2.text : r2.reason);
  }

  {
    // 过一点作已知直线的平行线 / 垂线，是「平行垂直条件」反过来用。
    const r1 = ask('求过点 (2,3) 且与直线 2x+y-1=0 平行的直线方程');
    check('过点作平行线：斜率相同，得 2x+y-7=0',
          r1.ok && /2x \+ y - 7 = 0/.test(r1.text),
          r1.ok ? r1.text : r1.reason);

    const r2 = ask('求过点 (2,3) 且与直线 2x+y-1=0 垂直的直线方程');
    check('过点作垂线：斜率互为负倒数，得 x-2y+4=0',
          r2.ok && /x - 2y \+ 4 = 0/.test(r2.text),
          r2.ok ? r2.text : r2.reason);
  }

  {
    // 「圆」「直线」这些单字会跟「椭圆」「圆锥」抢题面。
    //   routeSector 是长词优先，加上板块顺序，圆锥曲线和立体几何的题不能被抢走。
    const conic = ask('求椭圆 x^2/25+y^2/9=1 的离心率');
    const solid = ask('求棱长为 2 的正方体的外接球体积');
    check('直线与圆板块不抢圆锥曲线、立体几何的题',
          conic.ok && /e = 4\/5/.test(conic.text || '') && solid.ok,
          (conic.ok ? conic.text : conic.reason) + ' | ' + (solid.ok ? solid.text : solid.reason));
  }

  // 「单调递减区间」是「单调递减」+「区间」两个词拼出来的，词表里原来只有
  //   「单调递减」和「单调区间」两条，剥掉前者后尾巴剩「区间」，
  //   「区」一路进 toExpr 报「看不懂的字符」—— 路由是对的，式子读不了。
  //   这类组合写法是卷面主流（「单调递增区间」比「单调性」更常见），必须能剥干净。
  {
    const r = ask('y=x^2-4x+1的单调递减区间');
    const txt = r ? (r.text || r.reason || '') : '';
    check('「单调递减区间」剥词剥干净，不报看不懂的字符',
          r && r.ok === true && /减区间：\(-∞, 2\)/.test(txt) && !/看不懂/.test(txt), txt);
  }
  {
    const r = ask('求f(x)=x^3-3x的单调递增区间');
    const txt = r ? (r.text || r.reason || '') : '';
    check('「单调递增区间」同样剥干净，三次函数算对',
          r && r.ok === true && /增区间：\(-∞, -1\)、\(1, \+∞\)/.test(txt) && !/看不懂/.test(txt), txt);
  }

  // 对称轴 / 对称中心从义原读，不再在 school_trig 里手写一遍。
  //   验收点不是「答案对不对」（手写时也对），是「改义原答案跟着变」——
  //   这一条在 _t_axis4 里单独验过：把义原的 ?b 从 π/2 改成 π/3，k=0 的位置跟着挪。
  //   这里守的是「印出来的位置」和「依据挂上了」两件事。
  {
    const r = ask('y=2sin(2x+π/3)的对称轴');
    const txt = r ? (r.text || r.reason || '') : '';
    check('正弦型对称轴从义原读：x = pi/12 + k*pi/2',
          r && r.ok === true && /x = pi\/12 \+ k\*pi\/2/.test(txt) && /正弦型函数对称轴/.test(txt), txt);
  }
  {
    // cos 的对称轴是 ωx+φ = kπ（不是 sin 的 π/2+kπ）。两者共用一条义原，
    //   差别只在 ?b —— 这条断言守的是「cos 没被按 sin 的式子算」。
    const r = ask('y=cos(2x)的对称轴');
    const txt = r ? (r.text || r.reason || '') : '';
    check('cos 的对称轴按 k*pi 算，不套 sin 的 pi/2',
          r && r.ok === true && /x = k\*pi\/2/.test(txt) && !/pi\/4/.test(txt), txt);
  }
  {
    // 最值是第八条 solve 形态义原。free 为空、solution 是 abs(?A) —— 只写 JSON 就通，
    //   执行器一行没改。这是「同一形态装新问题」的边际成本样本。
    const r = ask('y=2sin(2x+π/3)的最大值');
    const txt = r ? (r.text || r.reason || '') : '';
    check('正弦型最大值从义原读，得 |A| = 2',
          r && r.ok === true && /最大值 2/.test(txt) && /正弦型函数最大值/.test(txt), txt);
  }
  {
    // A 带负号时最大值仍是 |A|：y=-3sin x 最大 3，不是 -3。
    //   这是「振幅是 |A|」和「最大值是 |A|」必须分开记的原因。
    const r = ask('y=-3sin(x)的最大值');
    const txt = r ? (r.text || r.reason || '') : '';
    check('A 为负时最大值仍是 |A|，不是 A',
          r && r.ok === true && /最大值 3/.test(txt) && !/最大值 -3/.test(txt), txt);
  }
  {
    // 「在 [0,pi/2] 上的最大值」是闭区间最值，要比端点，不是 |A|。
    //   这类题不能被三角图象那条路抢走 —— 抢走就会答成「最大值 1」，恰好对但理由错，
    //   换个函数就错（sin x 在 [pi/6,pi/2] 上最大还是 1，在 [pi/6,pi/3] 上就不是了）。
    const r = ask('sin x 在 [0,pi/2] 上的最大值');
    const txt = r ? (r.text || r.reason || '') : '';
    check('闭区间最值不被三角图象抢走，按端点比较算',
          r && r.ok === true && /f\(pi\/2\)/.test(txt) && !/振幅/.test(txt), txt);
  }
}

/* ══════════ 圆的面积与周长（11-18） ══════════
 *
 * 这一组是补完 plane_circle_area / plane_circle_circumference /
 * plane_circle_diam_radius 之后加的。之前全库既没有「圆的面积」这条义原，
 * 也没有任何代码路径算它 —— 所以这几条题以前一条都答不出，而且没人发现：
 * _t_multi 里那条 ['求半径为2的圆的面积', 0] 守的是「不被切碎」，不是「答得出」。
 */
console.log('\n圆的面积与周长');
{
  for (const [q, want] of [
    ['求半径为2的圆的面积', '4π'],
    ['求半径为3的圆的周长', '6π'],
    ['圆的直径是6，求圆的面积', '9π'],
    ['圆的半径为3，求面积', '9π'],
    ['已知圆的方程为x^2+y^2=4，求圆的面积', '4π'],
    ['圆x^2+y^2-4x=0的面积', '4π'],
    // r = √5，r² = 5 —— 印 5π 而不是 15.708，验的是 piCoefStr 那一步
    ['已知圆的方程为x^2+y^2=5，求圆的面积', '5π'],
  ]) {
    const r = trySchool(q);
    check(`${q} → ${want}`,
          r && r.ok && String(r.text).includes(want), r ? (r.text || r.reason) : 'null');
  }

  // 依据不能串：问周长时印的是圆的周长，不能印成圆的面积。
  //   执行层不印「依据」（它的依据就是自己的名字），所以判据是
  //   「没印依据」或「印了就是圆的周长」—— 不能要求必须印，
  //   那是板块的印法习惯，不是正确性要求。
  {
    const r = trySchool('求半径为3的圆的周长');
    const t = String((r && r.text) || '');
    const okWhy = !/依据：/.test(t) || /依据：[^）]*圆的周长/.test(t);
    check('只问周长时依据印圆的周长，不印圆的面积',
          r && r.ok && okWhy && !/依据：[^）]*圆的面积/.test(t), t || (r && r.reason));
  }

  // 不该抢：球、圆锥各有自己的义原，「圆」字出现在它们身上很正常
  {
    const r = trySchool('求半径为2的球的表面积');
    check('球的表面积不被圆的面积抢',
          r && r.ok && String(r.text).includes('16π'), r && (r.text || r.reason));
  }

  // 跨板块：前半截数列、后半截平面几何。板块各报各的缺，执行层能串起来。
  //   这条守的是「入口不再按板块切」这件事 —— 一旦有人把兜底拆了，它会红。
  {
    const r = trySchool('已知a10=19，求以a10为半径的圆的面积');
    check('跨板块：数列的量当半径用',
          r && r.ok && String(r.text).includes('361π'), r && (r.text || r.reason));
  }

  // 一句问两个，两个都得答 —— 拆成两条路由的话，先命中的只答一半就返回了
  {
    const r = trySchool('求半径为2的圆的面积和周长');
    const txt = r && r.text ? r.text : '';
    check('面积和周长同时问，两个都答',
          r && r.ok && txt.includes('4π') && txt.includes('周长'), txt || (r && r.reason));
  }

}

/* ══════════ 汇总 ══════════ */
console.log(`\n中学数学回归：${pass}/${total}`);
if (pass !== total) process.exitCode = 1;
