/**
 * 惰性符号节点 —— 算不出具体形式，但形式本身精确。
 *
 * ══════════ 这一块解决什么问题 ══════════
 *
 * 主人 11-25 纠正过一次用词：「怎么停不住？解题都不需要算尽的而是取表示精确，
 *   小数反而是不够精确，落地的时候才算的」。
 *
 * 那句话戳的是根式域的根本局限：它只装得下「有理数 + 根式 + π 的幂」。
 *   sin(37°) 装不进，ln(2) 装不进，2^√2 装不进，1/π² 也装不进。
 *   而我之前把「装不进」说成「数学停不住」—— 那是错的。
 *   sin(37°) 的精确表示就是 sin(37°) 本身，它停得住，只是停在我造的容器外面。
 *
 * ══════════ 判据 ══════════
 *
 * 只做「同类项」这一种化简，不做展开、不做因式分解、不做恒等变形：
 *   sin37° + sin37°  → 2sin37°      同类项，该合
 *   sin37° · sin37°  → sin37°^2     同底数，该合
 *   sin37° + cos37°  → 原样留着      不是同类项，不合
 *   sin²37° + cos²37° → 不做          那是恒等变形，要认公式，不在这一层
 *
 * 判据是「卷面会不会替你合」—— 会合的才合，不会合的原样留。
 *
 * ══════════ 三域共存 ══════════
 *
 *   精确值 = R（根式）| Complex（复数）| Inert（惰性符号）
 *
 * 三个域之间按类型分派，都在 exact_value.js 里做。
 *   全 R 走老路（一分钱没多花），有复数升到复数域，有惰性节点就构造节点。
 */
import {
  R, rStr, parseR, rat,
} from './school_trig.js';
import {
  isR, isC, isInert, vAdd, vSub, vMul, vDiv, vNeg, vPow, vCall, vStr, vKey,
} from './exact_value.js';
import { C, cReal, cStr } from './complex.js';
import { evalExprExact } from './sememe_calc.js';

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  const g = String(got), w = String(want);
  const hit = g === w;
  hit ? pass++ : fail++;
  console.log(`${hit ? '✓' : '✗'} ${label.padEnd(38)} ${hit ? g : `${g}   （应为 ${w}）`}`);
};
const throws = (label, fn, kw) => {
  try { const v = fn(); fail++; console.log(`✗ ${label.padEnd(38)} 没报错，算出 ${vStr(v)}`); }
  catch (e) {
    const hit = !kw || e.message.includes(kw);
    hit ? pass++ : fail++;
    console.log(`${hit ? '✓' : '✗'} ${label.padEnd(38)} ${hit ? '报错：' + e.message.slice(0, 40) : '措辞不对：' + e.message.slice(0, 50)}`);
  }
};
/** 求值拿节点 —— 测合并逻辑时用这个。 */
const ev = (e, env) => evalExprExact(e, env || {});
/** 求值拿字符串 —— 测印法时用这个。 */
const ex = (e, env) => vStr(ev(e, env));
const n = (x) => R([{ coef: x, k: 1 }]);
/** 造一个「算不出」的节点，等价于 sin(37°) 在域里的样子。 */
const S37 = () => vCall('sin', [n(37)]);
const C37 = () => vCall('cos', [n(37)]);

console.log('═══ 一、惰性节点是什么形状 ═══');
{
  const v = S37();
  ok('isInert 认得出', isInert(v) ? '是' : '不是', '是');
  ok('isR 不认（t 字段挡住）', isR(v) ? '认成 R' : '不认', '不认');
  ok('isC 不认', isC(v) ? '认成复数' : '不认', '不认');
  ok('种类是 call', v.k, 'call');
  ok('函数名', v.fn, 'sin');
  ok('参数是一个 R', isR(v.args[0]) ? '是' : '不是', '是');
}
/* add 节点的加项字段叫 items，不叫 terms —— 这条不是洁癖：
 *   R 用的是 terms，如果 add 也叫 terms，isR 会把它认成根式对象，
 *   rStr 拿到 den=undefined 一路算成 0，而且不报错。
 *   第一版就是这么错的，sin37+cos37 印出 0。 */
{
  const v = vAdd(S37(), C37());
  ok('add 节点用 items 不用 terms', Array.isArray(v.items) && v.terms === undefined ? 'items' : '撞名了', 'items');
  ok('所以 isR 不会误判', isR(v) ? '误判' : '正确排除', '正确排除');
}

console.log('\n═══ 二、加法：同类项该合 ═══');
ok('sin37 + sin37', vStr(vAdd(S37(), S37())), '2sin(37)');
ok('sin37 + sin37 + sin37', vStr(vAdd(vAdd(S37(), S37()), S37())), '3sin(37)');
ok('2sin37 + 3sin37', vStr(vAdd(vMul(n(2), S37()), vMul(n(3), S37()))), '5sin(37)');
ok('sin37 − sin37（系数归零，整项消掉）', vStr(vSub(S37(), S37())), '0');
ok('5sin37 − 5sin37', vStr(vSub(vMul(n(5), S37()), vMul(n(5), S37()))), '0');
ok('sin37 + 3（同类项之外的部分留着）', vStr(vAdd(S37(), n(3))), '3+sin(37)');
ok('3 + sin37（常数在前）', vStr(vAdd(n(3), S37())), '3+sin(37)');
ok('嵌套摊平：(sin37+cos37)+(sin37+cos37)',
  vStr(vAdd(vAdd(S37(), C37()), vAdd(S37(), C37()))), '2sin(37)+2cos(37)');
/* 负 p 放开之后 1/π² 不再需要惰性节点承载 —— 它就是 R 里 p = −2 的一项，
 *   两个相加直接在域内合成 2/π²。这条留着是提醒：它曾经是 Inert。 */
ok('1/pi^2 + 1/pi^2（现在域内就能合）', vStr(vAdd(ev('1/pi^2'), ev('1/pi^2'))), '2/pi^2');

console.log('\n═══ 三、加法：不是同类项就不合 ═══');
/* 这一节是「不该做什么」的护栏。
 *   只要有一条被合了，就说明化简越界了 —— 越界比不化简更危险，
 *   因为卷面上不合并的东西被合并，等于凭空改了表达式。 */
ok('sin37 + cos37（不同函数）', vStr(vAdd(S37(), C37())), 'sin(37)+cos(37)');
ok('sin37 + sin38（同函数不同角）', vStr(vAdd(S37(), vCall('sin', [n(38)]))), 'sin(37)+sin(38)');
ok('sin37 + sin(37)^2（同底不同次）', vStr(vAdd(S37(), vPow(S37(), n(2)))), 'sin(37)+sin(37)^2');
ok('sin(2·37) 跟 sin37 不同（角不同）', vStr(vAdd(S37(), vCall('sin', [n(74)]))), 'sin(37)+sin(74)');
ok('2 + 2√2（都是 R，走老路合成一项）', vStr(vAdd(n(2), vMul(n(2), parseR('sqrt(2)')))), '(2+2sqrt(2))');

console.log('\n═══ 四、乘法：同底数合并指数 ═══');
ok('sin37 · sin37', vStr(vMul(S37(), S37())), 'sin(37)^2');
ok('sin37² · sin37', vStr(vMul(vPow(S37(), n(2)), S37())), 'sin(37)^3');
ok('sin37² · sin37³', vStr(vMul(vPow(S37(), n(2)), vPow(S37(), n(3)))), 'sin(37)^5');
ok('sin37 · sin38（不同底，不合）', vStr(vMul(S37(), vCall('sin', [n(38)]))), 'sin(37)sin(38)');
ok('2 · sin37（数字在前）', vStr(vMul(n(2), S37())), '2sin(37)');
ok('sin37 · 2（交换后仍是数字在前）', vStr(vMul(S37(), n(2))), '2sin(37)');
ok('√2 · sin37', vStr(vMul(parseR('sqrt(2)'), S37())), 'sqrt(2)sin(37)');
ok('2^√2 · 2^√2（同底数，指数相加）',
  vStr(vMul(ev('2^sqrt(2)'), ev('2^sqrt(2)'))), '2^(2sqrt(2))');
ok('−sin37（系数 −1 印成减号，不印 −1sin）', vStr(vNeg(S37())), '-sin(37)');
ok('−2sin37（系数翻号，不套外层括号）', vStr(vNeg(vMul(n(2), S37()))), '-2sin(37)');
ok('−(−2sin37) 翻回来', vStr(vNeg(vNeg(vMul(n(2), S37())))), '2sin(37)');

console.log('\n═══ 五、零和一 ═══');
ok('sin37 · 0', vStr(vMul(S37(), n(0))), '0');
ok('0 · sin37', vStr(vMul(n(0), S37())), '0');
ok('sin37^0', vStr(vPow(S37(), n(0))), '1');
ok('sin37^1', vStr(vPow(S37(), n(1))), 'sin(37)');
ok('sin37 + 0（0 不进和）', vStr(vAdd(S37(), n(0))), 'sin(37)');
ok('sin37 − sin37 + sin37', vStr(vAdd(vSub(S37(), S37()), S37())), 'sin(37)');

console.log('\n═══ 六、印法：不加括号会被读成另一个东西 ═══');
/* 这一节全是「读串」问题，跟 cStr 那个 2pii 同一类。
 *   印法错不报错，但卷面看不懂等于没算出来。 */
ok('9.8sin(37°) → (49/5)sin(...) 不是 49/5sin(...)',
  ex('g*sin(rad(37))', { g: '9.8' }), '(49/5)sin(37pi/180)');
ok('πsin(37°) → (pi)sin(...) 不是 pisin(...)', ex('pi*sin(37)'), '(pi)sin(37)');
ok('2^(2√2) 要括号，不写 2^2sqrt(2)', ex('2^sqrt(2)*2^sqrt(2)'), '2^(2sqrt(2))');
ok('2^3 不用括号', ex('2^3'), '8');
ok('纯整数系数不加括号', ex('2*sin(37)'), '2sin(37)');
ok('根式系数不加括号（括号已经界住了）', ex('sqrt(2)*sin(37)'), 'sqrt(2)sin(37)');
ok('加项里负项用减号连', ex('sin(37)-cos(37)'), 'sin(37)-cos(37)');
ok('分式印成 a/b 不印 a*b^-1', ex('sin(37)/2'), 'sin(37)/2');

console.log('\n═══ 七、跟复数域共存（三域分派）═══');
ok('sqrt(-4) 给 2i，不给惰性节点', ex('sqrt(-4)'), '2i');
ok('sqrt(-4) + sqrt(-4)', ex('sqrt(-4)+sqrt(-4)'), '4i');
ok('sqrt(-4) · sqrt(-4) = −4（虚部消掉，退回实数域）', ex('sqrt(-4)*sqrt(-4)'), '-4');
ok('2·sqrt(-4) + 3', ex('2*sqrt(-4)+3'), '3+4i');
ok('(sqrt(-4))^2', ex('(sqrt(-4))^2'), '-4');
ok('i 的周期 4：i^4', ex('sqrt(-1)^4'), '1');
ok('复数退回实数域后 isR 认得出',
  isR(evalExprExact('sqrt(-4)*sqrt(-4)', {})) ? '是 R' : '还是复数壳', '是 R');
ok('真复数不会退回', isC(evalExprExact('sqrt(-4)', {})) ? '是复数' : '被降级了', '是复数');
/* 复数和惰性混在一起：复数当原子参与，不合也不崩。 */
ok('2i + sin37（复数当原子项，不合也不崩）', ex('2*sqrt(-1)+sin(37)'), '2i+sin(37)');
ok('sin37 + 2i', ex('sin(37)+2*sqrt(-1)'), 'sin(37)+2i');

console.log('\n═══ 八、真错还得报（不能拿「保留形式」当万能挡箭牌）═══');
/* 这一节是防止「什么都保留」把真错误藏起来。
 *   拼错的函数名、除以 0、符号没绑定、语法错 —— 这些不是「算不出」，是「写错了」。
 *   分不清这两件事，惰性机制就变成了错误吸收器。 */
throws('sinn(37)（拼错）', () => ex('sinn(37)'), '没有函数 sinn');
throws('1/0（除以 0）', () => ex('1/0'), '分母不能是 0');
throws('a+1（符号没绑定）', () => ex('a+1'), '没有绑定值');
throws('sin(（语法错）', () => ex('sin('), '看不懂');
throws('sqrt(2（缺右括号）', () => ex('sqrt(2'), '缺右括号');
throws('tan(90°)（真不存在，不是算不出）', () => ex('tan(rad(90))'), '不存在');
throws('fact(2.5)（阶乘只收整数）', () => ex('fact(2.5)'), '只收非负整数');

console.log('\n═══ 九、端到端：物理公式里真会出 sin37° ═══');
/* 斜面下滑力 F = mg·sinθ，θ = 37°。这是高中物理最常出的「非特殊角」。
 *   以前这里抛错，现在保留成精确形式，能继续往下算。 */
ok('mg·sin(37°)  m=2, g=9.8', ex('m*g*sin(rad(37))', { m: '2', g: '9.8' }), '(98/5)sin(37pi/180)');
ok('再乘位移 s=5', ex('m*g*sin(rad(37))*s', { m: '2', g: '9.8', s: '5' }), '98sin(37pi/180)');
ok('特殊角照旧算到底：mg·sin(30°)', ex('m*g*sin(rad(30))', { m: '2', g: '9.8' }), '49/5');
ok('ln(2) 保留，不变 0.6931', ex('ln(2)'), 'ln(2)');
ok('log(2,3) 保留', ex('log(2,3)'), 'log(2, 3)');
ok('1/π²（负 p 已进域，是 R 不是惰性）', isInert(ev('1/pi^2')) ? '惰性' : 'R', 'R');
ok('1/π² 的写法照旧', ex('1/pi^2'), '1/pi^2');
ok('√π 保留', ex('sqrt(pi)'), 'sqrt(pi)');
ok('sin(1)（1 弧度）保留', ex('sin(1)'), 'sin(1)');
ok('asin(3/10) 保留', ex('asin(0.3)'), 'asin(3/10)');

console.log('\n═══ 十、结构指纹 vKey ═══');
/* vKey 是「判这两个是不是同一个东西」的依据，合并全靠它。
 *   两个限制要知道，不能当它万能：
 *   ① 加法顺序敏感：sin37+cos37 和 cos37+sin37 指纹不同，所以不合。
 *      卷面也不会替你合，这个限制是对的。
 *   ② 只做结构比对，不做代数恒等：sin37 和 cos(53°) 指纹不同，
 *      虽然它们相等 —— 认这个要查三角恒等式表，不在这一层。 */
ok('同一个东西指纹相同', vKey(S37()) === vKey(S37()) ? '同' : '不同', '同');
ok('sin37 和 sin38 指纹不同', vKey(S37()) === vKey(vCall('sin', [n(38)])) ? '同' : '不同', '不同');
ok('sin37 和 cos37 指纹不同', vKey(S37()) === vKey(C37()) ? '同' : '不同', '不同');
ok('R 的指纹用 rStr 规范写法（2/4 和 1/2 同）',
  vKey(rat(2, 4)) === vKey(rat(1, 2)) ? '同' : '不同', '同');
ok('加法顺序敏感（已知限制，卷面也不合）',
  vKey(ev('sin(37)+cos(37)')) === vKey(ev('cos(37)+sin(37)')) ? '同' : '不同', '不同');
ok('sin37 和 cos(53°) 指纹不同（不认三角恒等）',
  vKey(S37()) === vKey(vCall('cos', [n(53)])) ? '同' : '不同', '不同');

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
