/**
 * 精确域 —— π、小数、初等函数、以及它们的边界
 *
 * 这一块测的不是「能不能算」，是**算不出的时候怎么办**。
 *   主人 11-25 定：「算具体值统一放到数学建模模块，落地才需要精确值，
 *   平常解题到无理数和分数就该停了。」
 *
 *   后来主人又纠正了一次用词：「怎么停不住？解题都不需要算尽的而是取表示精确，
 *   小数反而是不够精确，落地的时候才算的」。
 *   —— 「停不住」是我把「我的容器装不下」说成了「数学没有精确形式」，两件事。
 *   sin(1) 的精确表示就是 sin(1)，log₂3 就是 log₂3，它们全都有精确形式。
 *
 *   所以判据是三条：
 *     能化简的（分数、根式、π 的倍数、特殊角）必须化简到底；
 *     化简不了的保留原样（sin(1)、log(2,3)、1/pi），绝不偷偷变小数；
 *     真错的（除以 0、符号没绑定、tan 90°）才报错。
 *
 * 覆盖三处改动：
 *   ① 根式对象加 p 字段（π 的指数）—— 2πr、πr²、4πR² 这些几何公式的命门
 *   ② evalExprExact 认 pi 常量、收有限小数
 *   ③ callFnExact 接 rad/deg/sin/cos/tan/asin/acos/min/max/fact/C/P
 */
import { R, rAdd, rSub, rMul, rDiv, rNeg, rStr, rToNum, parseR, rat, sqrtRat } from './school_trig.js';
import { evalExprExact, calcLaw } from './sememe_calc.js';
import { vStr, isInert } from './exact_value.js';

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  const g = String(got), w = String(want);
  const hit = g === w;
  hit ? pass++ : fail++;
  console.log(`${hit ? '✓' : '✗'} ${label.padEnd(34)} ${hit ? g : `${g}   （应为 ${w}）`}`);
};
const throws = (label, fn, kw) => {
  try { const v = fn(); fail++; console.log(`✗ ${label.padEnd(34)} 没报错，算出 ${v}`); }
  catch (e) {
    const hit = !kw || e.message.includes(kw);
    hit ? pass++ : fail++;
    console.log(`${hit ? '✓' : '✗'} ${label.padEnd(34)} ${hit ? '报错：' + e.message.slice(0, 46) : '报错但措辞不对：' + e.message.slice(0, 60)}`);
  }
};
const PI = (n, d = 1) => R([{ coef: n, k: 1, p: 1 }], d);
// vStr 对纯 R 直接转 rStr，所以原来那些纯 R 的断言一个都不会变；
//   惰性节点才走新分支（rStr 拿到 inert 会崩，因为 inert add 用的是 items 不是 terms）。
const ex = (e, env) => vStr(evalExprExact(e, env || {}));

console.log('═══ 一、π 参与加减乘除 ═══');
ok('2π + 3π', rStr(rAdd(PI(2), PI(3))), '5pi');
ok('2π + 2（不是同类项，两项都留）', rStr(rAdd(PI(2), R([{ coef: 2, k: 1 }]))), '(2+2pi)');
ok('2π − 2π', rStr(rSub(PI(2), PI(2))), '0');
ok('2π · 3π', rStr(rMul(PI(2), PI(3))), '6pi^2');
ok('6π² / 2π', rStr(rDiv(R([{ coef: 6, k: 1, p: 2 }]), PI(2))), '3pi');
ok('2π / 3', rStr(rDiv(PI(2), R([{ coef: 3, k: 1 }]))), '2pi/3');
ok('3π / 6', rStr(rDiv(PI(3), R([{ coef: 6, k: 1 }]))), 'pi/2');
ok('π · √2', rStr(rMul(PI(1), R([{ coef: 1, k: 2 }]))), 'sqrt(2)pi');
ok('−2π（rNeg 要保住 p）', rStr(rNeg(PI(2))), '-2pi');
ok('rToNum(2π)', rToNum(PI(2)).toFixed(6), '6.283185');

console.log('\n═══ 二、π 的负幂进来了，根号还没有 ═══');
/* 负 p 原来是硬边界：「1/π 不在这个域里，报不闭合」。
 *   11-25 放开 —— 主人说「顺手把 1/π² 的负 p 补上，那个是域内扩展，不用新壳」。
 *   确实不用新壳：p 本来就是整数，取负不改变任何一条运算规则。 */
ok('2 / π（1/π = π^−1，在域里了）', rStr(rDiv(R([{ coef: 2, k: 1 }]), PI(1))), '2/pi');
ok('1 / π²', rStr(rDiv(R([{ coef: 1, k: 1 }]), rMul(PI(1), PI(1)))), '1/pi^2');
ok('1/π² · π² 约掉 = 1（放开负 p 的真正好处）',
  rStr(rMul(rDiv(R([{ coef: 1, k: 1 }]), rMul(PI(1), PI(1))), rMul(PI(1), PI(1)))), '1');
ok('2/π · π = 2', rStr(rMul(rDiv(R([{ coef: 2, k: 1 }]), PI(1)), PI(1))), '2');
ok('1/π + 1/π = 2/π（同类项照样合）',
  rStr(rAdd(rDiv(R([{ coef: 1, k: 1 }]), PI(1)), rDiv(R([{ coef: 1, k: 1 }]), PI(1)))), '2/pi');
ok('√π（底层 sqrtRat 还是开不出，返回 null）', String(sqrtRat(PI(1))), 'null');
/* 底层返回 null 是对的 —— 调用方自己决定怎么处置。
 *   evalExprExact 这一层不把 null 变成错误：保留成 sqrt(pi)。
 *   sqrt(pi) 是精确的，它不是 1.7724。 */
ok('exact: sqrt(pi)（保留根号）', ex('sqrt(pi)'), 'sqrt(pi)');
ok('exact: 1/pi^2（现在直接在域里算出来）', ex('1/pi^2'), '1/pi^2');
ok('exact: 1/pi^2*pi^2 约掉', ex('1/pi^2*pi^2'), '1');
/* 读写往返：rStr 印的 1/pi 必须能被 parseR 读回来，否则闭包是断的。 */
for (const [s, want] of [['1/pi', '1/pi'], ['2/pi', '2/pi'], ['1/pi^2', '1/pi^2'],
  ['sqrt(2)/pi', 'sqrt(2)/pi'], ['sqrt(3)/pi^2', 'sqrt(3)/pi^2']]) {
  const r = parseR(s);
  ok(`负幂往返 ${s}`, r ? rStr(r) : 'null', want);
}

console.log('\n═══ 三、π 的读写往返（rStr ↔ parseR 必须对称）═══');
// 期望值是「rStr 的规范写法」，不是输入原样 —— 手写 3*pi^2 和 rStr 的 3pi^2 是同一个数，
//   rStr 不印星号是既有约定（2sqrt(2) 也不印）。测的是读得回来，不是保留输入的写法。
const ROUND = [['pi', 'pi'], ['2pi', '2pi'], ['pi^2', 'pi^2'], ['pi/6', 'pi/6'], ['-pi/3', '-pi/3'],
  ['sqrt(2)pi/2', 'sqrt(2)pi/2'], ['2sqrt(2)pi/3', '2sqrt(2)pi/3'], ['3*pi^2', '3pi^2']];
for (const [s, want] of ROUND) {
  const o = parseR(s);
  ok(`parseR(${s}) → rStr`, o ? rStr(o) : 'null', want);
}
// 多项加括号是 rStr 的既有行为（2+2π 也印成 (2+2pi)），测的是能读回来，不是括号形式。
ok('parseR(2+3pi) → rStr（多项带括号）', rStr(parseR('2+3pi')), '(2+3pi)');

console.log('\n═══ 四、有限小数进精确域（13.6 = 68/5，一步浮点都不经过）═══');
ok('13.6', ex('13.6'), '68/5');
ok('-13.6 / n²  (n=2)', ex('-13.6/n^2', { n: '2' }), '-17/5');
ok('9.8', ex('9.8'), '49/5');
ok('0.25 · m · v²  (m=2,v=3)', ex('0.25*m*v^2', { m: '2', v: '3' }), '9/2');
ok('.5（前导点）', ex('.5'), '1/2');
throws('1e-7（科学计数法不收）', () => ex('r', { r: '1e-7' }), '表示不了');

console.log('\n═══ 五、几何/物理公式：π 在分子，这是最常见的形态 ═══');
ok('2πr  (r=3)', ex('2*pi*r', { r: '3' }), '6pi');
ok('πr²h  (r=2,h=5)', ex('pi*r^2*h', { r: '2', h: '5' }), '20pi');
ok('4πR²  (R=3)', ex('4*pi*R^2', { R: '3' }), '36pi');
ok('πr²h/3  (r=3,h=4)', ex('pi*r^2*h/3', { r: '3', h: '4' }), '12pi');
ok('2πr  (r=√2)', ex('2*pi*r', { r: 'sqrt(2)' }), '2sqrt(2)pi');

console.log('\n═══ 六、角度换算与三角函数 ═══');
ok('rad(30)', ex('rad(30)'), 'pi/6');
ok('rad(180)', ex('rad(180)'), 'pi');
ok('deg(pi/6)', ex('deg(pi/6)'), '30');
ok('sin(π/6)', ex('sin(pi/6)'), '1/2');
ok('cos(π/4)', ex('cos(pi/4)'), 'sqrt(2)/2');
ok('tan(π/3)', ex('tan(pi/3)'), 'sqrt(3)');
ok('sin(rad(150))（第二象限）', ex('sin(rad(150))'), '1/2');
ok('cos(pi)（负号）', ex('cos(pi)'), '-1');
ok('½ab·sinC  (a=3,b=4,C=30)', ex('a*b*sin(rad(C))/2', { a: '3', b: '4', C: '30' }), '3');
ok('余弦定理  (a=3,b=4,C=60)', ex('sqrt(a^2+b^2-2*a*b*cos(rad(C)))', { a: '3', b: '4', C: '60' }), 'sqrt(13)');

console.log('\n═══ 七、三角函数算不出就保留形式，不变小数 ═══');
/* 这一节原来全是 throws。改成 ok 是因为判据换了：
 *   以前「算不出 = 错」，现在「算不出 = 保留」。sin(1) 保留成 sin(1)，
 *   它比 0.8414709848 更精确 —— 后者把信息丢了，不可逆。
 *   只有 tan(90°) 仍然抛错，那个是真不存在，不是算不出。 */
ok('sin(1)（1 弧度不是 π 的倍数）', ex('sin(1)'), 'sin(1)');
ok('sin(π/7)（25.7°，不是特殊角）', ex('sin(pi/7)'), 'sin(pi/7)');
ok('sin(rad(37))（37° 不是特殊角，rad 先精确成 37π/180）', ex('sin(rad(37))'), 'sin(37pi/180)');
throws('tan(90°)（这个是真不存在，不是算不出）', () => ex('tan(rad(90))'), '不存在');
ok('deg(1.5)（1.5 弧度要除以 π）', ex('deg(1.5)'), 'deg(3/2)');

console.log('\n═══ 八、反三角：只认特殊值，值是 π 的分数 ═══');
ok('asin(1/2)', ex('asin(1/2)'), 'pi/6');
ok('asin(-1/2)', ex('asin(-1/2)'), '-pi/6');
ok('acos(1/2)', ex('acos(1/2)'), 'pi/3');
ok('acos(-1)', ex('acos(-1)'), 'pi');
ok('deg(asin(1/2))', ex('deg(asin(1/2))'), '30');
ok('asin(1/2)·180/π（π 上下约掉）', ex('asin(1/2)*180/pi'), '30');
ok('asin(0.3)（17.46°，超越数，保留形式）', ex('asin(0.3)'), 'asin(3/10)');

console.log('\n═══ 九、计数：阶乘/组合/排列，整数运算天然闭合 ═══');
ok('fact(5)', ex('fact(5)'), '120');
ok('fact(0)', ex('fact(0)'), '1');
ok('C(5,2)', ex('C(5,2)'), '10');
ok('P(5,2)', ex('P(5,2)'), '20');
ok('C(200,3)（连乘连除，不溢出）', ex('C(200,3)'), '1313400');
throws('fact(2.5)', () => ex('fact(2.5)'), '只收非负整数');

console.log('\n═══ 十、min/max：比较只看数值，返回值还是精确对象 ═══');
ok('max(-1, min(1, 1/2))', ex('max(-1,min(1,1/2))'), '1/2');
ok('min(√2, √3)', ex('min(sqrt(2),sqrt(3))'), 'sqrt(2)');
ok('max(2π, 6)', ex('max(2*pi,6)'), '2pi');

console.log('\n═══ 十一、老功能不能退（改 π 时最容易踩坏这里）═══');
ok('rat(3,4)', rStr(rat(3, 4)), '3/4');
ok('1/√2 → 分母有理化', ex('1/sqrt(2)'), 'sqrt(2)/2');
ok('6/3·2 左结合', ex('6/3*2'), '4');
ok('sqrt(4)', ex('sqrt(4)'), '2');
ok('sqrtRat(-4)（实数域开不出）', String(sqrtRat(rat(-4))), 'null');
ok('(b+c−a)/(2√b·√c)  (2,3,5)', ex('(b+c-a)/(2*sqrt(b)*sqrt(c))', { a: '2', b: '3', c: '5' }), 'sqrt(15)/5');

console.log('\n═══ 十二、负数开方：给 2i，不判错也不报疑 ═══');
/* 主人 11-25：「负底数开方，平方等于负数那不是虚数吗？虚数高中也提了一下的」。
 *   前一版把 √(−4) 判成「符号搞反了」—— 判错（R-C28 说的就是这种）。
 *   后来改成「报疑」—— 也只对一半：报疑只说了「我不确定」，没说答案。
 *   答案是有的：2i，必修二第七章整章讲这个。所以现在直接给答案。 */
ok('sqrt(-4)', ex('sqrt(-4)'), '2i');
ok('sqrt(-1)', ex('sqrt(-1)'), 'i');
/* 虚部带分母要括：(1/2)i。'1/2i' 会被读成 1/(2i)，跟 exact_value 的 coefStr 同一条判据。 */
ok('sqrt(-1/4)', ex('sqrt(-1/4)'), '(1/2)i');
ok('sqrt(-pi)（开不成根式，退回保留形式）', ex('sqrt(-pi)'), 'sqrt(-pi)');
{
  const v = evalExprExact('sqrt(-4)', {});
  ok('给的是复数不是惰性节点', isInert(v) ? '惰性' : '复数', '复数');
}

console.log('\n═══ 十三、指数位置不吃分数字面量（真算错过的坑）═══');
/* ── 这个 bug 长什么样 ──
 *
 *   a^3/12  本意是 (a³)/12。可 3 后面跟着 /12，被当成分数字面量 3/12 = 1/4，
 *   于是整个式子读成 a^(1/4) —— **不报错，值差得离谱**。
 *
 *   正四面体体积 √2·a³/12，a=3 该给 9√2/4，实际给 √2·3^(1/4)。
 *   11-25 量化覆盖率时才撞出来：以前没人拿 a^3/12 这种写法测过。
 *
 * ── 为什么要分数字面量，不能干脆取消 ──
 *   6/3*2 必须算成 4（左结合），1/2 必须是 1/2 而不是 1÷2 之后剩个 .5。
 *   但 1/sqrt(2) 又必须留给 parseTerm 走 rDiv 做分母有理化。
 *   所以规则是「只在操作数开头合成，指数位置不合」。 */
ok('a^3/12（a=3）→ 9/4，不是 a^(1/4)', ex('a^3/12', { a: '3' }), '9/4');
ok('√2·a³/12（正四面体体积，a=3）', ex('sqrt(2)*a^3/12', { a: '3' }), '9sqrt(2)/4');
ok('x^2/4（x=3）', ex('x^2/4', { x: '3' }), '9/4');
ok('a^(3/12)（括号里该合成分数）', ex('2^(3/12)'), '2^(1/4)');
ok('6/3*2 左结合不能退', ex('6/3*2'), '4');
ok('1/2+1/3', ex('1/2+1/3'), '5/6');
ok('1/sqrt(2) 仍走分母有理化', ex('1/sqrt(2)'), 'sqrt(2)/2');

console.log('\n═══ 十四、e 是符号常量，不是数字 ═══');
/* e 不能像 π 那样进 R：π 只以整数次幂出现（2πr、πr²、π/6），
 *   e 一出现就是 e^x，x 不是整数（e^u、e^(-Ea/RT)）——
 *   那是「e 的某次幂」不是「若干个 e 相乘」，进不了 terms 结构。
 * 所以 e 是符号常量节点，e^u 保留成幂。落地时用 Math.E。 */
ok('e^u（u=3）', ex('e^u', { u: '3' }), 'e^3');
ok('e^1 直接是 e', ex('e^1'), 'e');
ok('e^0 是 1', ex('e^0'), '1');
ok('2e（系数在前）', ex('2*e'), '2e');
ok('e·e → e²（同底合并）', ex('e*e'), 'e^2');
ok('e 和 sin 不同底，不合（常量要括，不然 esin 是一个词）', ex('e*sin(37)'), '(e)sin(37)');
ok('ln(e) 还是保留（不认恒等式，那一层不做）', ex('ln(e)'), 'ln(e)');

console.log('\n═══ 十五、calcLaw 要跳过 calc 里的元信息字段 ═══');
{
  // recur_linear 的 calc 里混着 from: 3（对应 derive 第几步），不是表达式。
  //   以前这里把数字当 cand.expr 取成 undefined，报「符号 undefined 没有绑定值」。
  const law = { zh: '测试', calc: { expr: '2*a', from: 3 }, symbols: { a: 'a' }, assume: [] };
  let got = null, err = null;
  try { got = calcLaw(law, { a: '3' }, { exact: true }); } catch (e) { err = e.message; }
  // calc 带 expr 字段时走「单表达式」分支，直接返回一个值，不是对象。
  ok('calc: { expr, from:3 } 只算 expr', err ? '抛错 ' + err.slice(0, 30) : rStr(got), '6');
}
{
  const law = { zh: '测试', calc: { from: 3 }, symbols: {}, assume: [] };
  throws('calc 全是元信息 → 明确报错', () => calcLaw(law, {}, { exact: true }), '没有一个能求值');
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
