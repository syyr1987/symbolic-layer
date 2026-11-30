/**
 * 运算层回归：微分 / 积分 / 极限
 *
 * 判据不是「看着对不对」，是数值对上：
 *   微分 —— 解析导数和中心差分比
 *   积分 —— 对结果求导，再跟被积函数比（积分唯一的验法）
 *   极限 —— 逼近序列稳定 + 解析值一致
 *
 * 还有一组「必须拒绝」的用例：算不出来就要说算不出来。
 */

import { d, getSememes, setSememes, parse, evalAt } from './calculus.js';
import { ask } from './math_zh.js';
import { integrateChecked } from './integrate.js';
import { limitChecked } from './limit.js';
import { hasSememe, setDefinitionSememes } from './definition.js';

const ok = s => `\x1b[32m✓\x1b[0m ${s}`;
const no = s => `\x1b[31m✗\x1b[0m ${s}`;

let pass = 0, total = 0;
function check(name, cond, detail) {
  total++;
  if (cond) { pass++; console.log('  ' + ok(name)); }
  else console.log('  ' + no(name + (detail ? '   → ' + detail : '')));
}

// definition.js 自己持有一份义原表，得显式注入 ——
//   原来靠 math_zh.js 的模块顶层顺手喂，那是隐式依赖，一改就断。
setDefinitionSememes(getSememes());

/* ══════════ 一、微分 ══════════ */
console.log('\n微分（中心差分验算）');

// 解析导数 vs 数值差分。原来用 calculus.js 的 checkByNumeric，
//   那东西被删了 —— 它把「验算」和「证明」混在一层。
//   验算就该验算：中心差分对一下，对了就是对了，不叫证明。
function checkByNumeric(src, v = 'x', at = 1) {
  const f = parse(src);
  const g = parse(d(src, v).text);
  const h = 1e-6;
  const num = (evalAt(f, { [v]: at + h }) - evalAt(f, { [v]: at - h })) / (2 * h);
  const sym = evalAt(g, { [v]: at, e: Math.E });
  return { at, numeric: num, symbolic: sym, ok: Math.abs(num - sym) < 1e-4 };
}

const DIFF = [
  'x^3+2x', 'x^2', 'x^3', 'sin(x)', 'cos(x)', 'e^x', 'ln(x)',
  'x^3*sin(x)', '(x^2+1)^3', '2x^2+3x+1', 'sqrt(x)', 'tan(x)',
  '3x^4-2x^2+5', 'x*ln(x)', 'sin(x^2)', 'e^(2x)', 'x^2*e^x',
  '(3x+1)^4', '1/x', 'atan(x)', 'x^x', 'cos(3x)', 'ln(x^2+1)',
  'x*e^(2x)', '(2x+1)^5', 'e^(-x^2)', 'ln(x)/x', '1/x^2',
];
for (const s of DIFF) {
  const r = checkByNumeric(s, 'x', 1.7);
  check(`d/dx(${s}) = ${d(s).text}`, r.ok, `解析 ${r.symbolic} vs 差分 ${r.numeric}`);
}
// asin/acos 定义域内单独测
for (const s of ['asin(x)', 'acos(x)']) {
  const r = checkByNumeric(s, 'x', 0.6);
  check(`d/dx(${s}) = ${d(s).text}`, r.ok, `解析 ${r.symbolic} vs 差分 ${r.numeric}`);
}

/* ══════════ 二、积分 ══════════ */
console.log('\n积分（求导反验）');
const INT = [
  'x^2', '2x', 'x^3+2x', '3x^4-2x^2+5', '1/x', '1/x^2', '1/x^3',
  'sin(x)', 'cos(x)', 'e^x', 'cos(3x)', 'sin(2x+1)', '(2x+1)^3',
  'sqrt(x)', 'ln(x)', '1/(1+x^2)', 'x*e^x', 'x*sin(x)', 'ln(x)/x',
  'x^2*e^x', 'tan(x)', '1/(2x+1)', 'e^(2x)', '5', 'x',
  'sin(x)^2', 'cos(x)^2', 'sin(3x)^2', '1/(2x^2)', 'x/(x+1)',
];
for (const s of INT) {
  const r = integrateChecked(s);
  check(`∫${s} dx = ${r.anti || '（无）'}`, r.ok, r.reason || `反验误差 ${r.maxErr}`);
}

/* ══════════ 三、极限 ══════════ */
console.log('\n极限（数值收敛裁判）');
const LIM = [
  ['sin(x)/x', 0, '1'],
  ['(1-cos(x))/x^2', 0, '1/2'],
  ['(e^x-1)/x', 0, '1'],
  ['ln(1+x)/x', 0, '1'],
  ['tan(x)/x', 0, '1'],
  ['(1+x)^(1/x)', 0, 'e'],
  ['(x^2-1)/(x-1)', 1, '2'],
  ['(x^3-1)/(x-1)', 1, '3'],
  ['(1+1/x)^x', Infinity, 'e'],
  ['1/x', Infinity, '0'],
  ['(3x^2+2x)/(x^2-1)', Infinity, '3'],
  ['(x^2)/(x^3+1)', Infinity, '0'],
  ['sin(x)', 0, '0'],
  ['x^2+3x+1', 2, '11'],
  ['(e^(2x)-1)/x', 0, '2'],
  ['sin(3x)/x', 0, '3'],
  ['(1-cos(2x))/x^2', 0, '2'],
];
for (const [s, to, exp] of LIM) {
  const r = limitChecked(s, 'x', to);
  const label = `lim x→${to === Infinity ? '∞' : to} ${s} = ${r.text}`;
  check(label + `  [期望 ${exp}]`, r.ok && r.text === exp, r.reason || `得到 ${r.text}`);
}

/* ══════════ 四、该拒绝的必须拒绝 ══════════ */
console.log('\n拒绝能力（不装）');
const REFUSE = [
  ['sin(1/x)', 0, '振荡不收敛'],
  ['1/x', 0, '左右极限不等'],
];
for (const [s, to, why] of REFUSE) {
  const r = limitChecked(s, 'x', to);
  check(`lim x→${to} ${s} 应当拒绝（${why}）`, !r.ok, '居然给了值：' + r.text);
}
{
  const r = integrateChecked('e^(-x^2)');
  check('∫e^(-x^2) dx 应当拒绝（无初等原函数）', !r.ok, '居然给了：' + r.anti);
}


/* ══════════ 五、中文入口（义原听语义，引擎算） ══════════ */
console.log('\n中文入口');
const ZH = [
  ['x的立方加2x的导数', '3*x^2 + 2'],
  ['求x平方的导数', '2x'],
  ['x平方的导数', '2x'],
  ['sin(x)的积分', '-cos(x)'],
  ['x平方的积分', '1/3*x^3'],
  ['1除以x的积分', 'ln(x)'],
  ['ln(x)除以x的积分', '1/2*ln(x)^2'],
  ['e的x次方的导数', 'e^x'],
  // 常数倍法则：1/3*x³ 求导得 x²，不该停在 3/3*x² ——
  //   数学没错，但不是最简。根因是 splitTerm 不认「3^(-1) 是分数」。
  ['(1/3)x^3的导数', 'x^2'],
  // 「根号x」不带括号 —— 之前替换成 sqrt 后成了 sqrtx，被当变量名，求导静默得 0。
  //   算错还不报错，比报错更坏，必须钉住。
  ['根号x的导数', '1/(2sqrt(x))'],
  // 同一个东西三种写法，答案必须一模一样。
  //   x^0.5 和 x^(1/2) 都走 ^ 分支，原来套的是幂函数法则的模板，印成 (1/2)/(x^(1/2))；
  //   根号x 走 sqrt 分支，印成 1/(2sqrt(x))。数学等价，看着像两个答案。
  //   修法是在 ^ 分支入口把 1/2 次幂归一到 sqrt —— 它本来就不是幂，是开方。
  ['x^0.5的导数', '1/(2sqrt(x))'],
  ['x^(1/2)的导数', '1/(2sqrt(x))'],
  // 常用对数。这三条是补的 —— 原来 144 条里一条 log 都没有，
  //   所以 `log` 的 if-else 兜底把 du*u*(ln10)^(-1) 写成「x 乘上去」，
  //   印成 x/ln(10)，从「反比」变成「正比」，一直没人发现。
  //   两个表达式都是合法的，不报错，只是错的。这类 bug 只有用例能抓。
  ['log(x)的导数', '1/(x*ln(10))'],
  ['lg(x)的导数', '1/(x*ln(10))'],
  // 和差：常数的导数 0 要真的消失，不能印成 3*x^2 + 0
  ['x^3+1的导数', '3*x^2'],
  ['x^2+sin(x)的导数', '2x + cos(x)'],
  // 反三角。注意印法：simp 把 1−x² 排成 −x²+1，所以是 sqrt(-x^2 + 1)。
  //   数学上等价，读起来不如 1/√(1−x²) 顺 —— 这是显示层的排序策略，不是算错了。
  ['asin(x)的导数', '1/sqrt(-x^2 + 1)'],
  ['acos(x)的导数', '-1/(sqrt(-x^2 + 1))'],
  ['atan(x)的导数', '1/(x^2 + 1)'],
  // 复合：外层反三角 + 内层幂。验证义原的 form 模板能被链式正确套上
  ['asin(x^2)的导数', '2*x/sqrt(-x^4 + 1)'],
  // 常数乘一个加减式，显示时必须带括号 ——
  //   不带的话 2*(x·eˣ - eˣ) 会印成 2x·eˣ - eˣ，是两个完全不同的式子。
  //   AST 一直是对的，错的只是 show 的优先级判断，所以数值自验一直通过、肉眼却看着像算错。
  ['2x乘e的x次方的积分', '2*(x*e^x - e^x)'],
  ['2x的立方的导数', '6*x^2'],
  ['x趋于0时sin(x)/x的极限', '1'],
  ['x趋于0时(1减cos(x))除以x平方的极限', '1/2'],
  ['x趋于无穷时(3x平方加2x)除以(x平方减1)的极限', '3'],
];
for (const [q, exp] of ZH) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}
// 中文入口也要能正确拒绝
{
  const r = ask('x趋于0时1除以x的极限');
  check('「x趋于0时1除以x的极限」应当拒绝', !r.ok, '居然给了值：' + r.text);
}
{
  const r = ask('e的负x平方的积分');
  check('「e的负x平方的积分」应当拒绝', !r.ok, '居然给了：' + r.text);
}
// 义原确认：任务词必须真的对上义原
{
  const r = ask('x平方的导数');
  check('「导数」确认到 differentiation|求导 义原', r.sememeConfirmed === true, '义原没对上');
}


/* ══════════ 六、复合问法（切线 / 定积分 / 极值 / 函数值） ══════════ */
console.log('\n复合问法');
const ZH2 = [
  // 切线
  ['x的立方减3x在x=2处的切线斜率', '9'],
  ['f(x)=x的立方减3x在x=2处的切线斜率', '9'],
  ['y=x平方在x=4处的切线斜率', '8'],
  ['x的立方减3x在x=2处的切线方程', 'y = 9x - 16'],
  ['y=x平方在x=4处的切线方程', 'y = 8x - 16'],
  // 定积分
  ['x平方在0到1的积分', '1/3'],
  ['x平方在0到2的积分', '8/3'],
  ['sin(x)在0到pi的积分', '2'],
  ['1除以x在1到e的积分', '1'],
  // 极值
  ['x的立方减3x的极值点', 'x=-1（极大，y=2），x=1（极小，y=-2）'],
  ['x平方的极值点', 'x=0（极小，y=0）'],
  // 函数值
  ['f(x)=x的立方减3x求f(2)的函数值', '2'],
  ['f(x)=x的立方减3x求f(1)的函数值', '-2'],
  ['x平方在x=3的函数值', '9'],
];
for (const [q, exp] of ZH2) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}

// 该拒绝的也要拒绝
{
  // 这条原来断言「应当拒绝」，因为极值只解一次二次方程。
  //   2026-11-12 求根引擎接进来之后，四次导数的驻点 4x^3-3=0 是能解的，
  //   该拒绝的理由消失了。断言跟着改：现在要验的是它解得对。
  //   f'(x)=4x^3-3，唯一实根 x=(3/4)^(1/3)≈0.90856，f''=12x^2>0 是极小。
  const r = ask('x的四次方减3x的极值点');
  const want = Math.cbrt(0.75);
  check('四次多项式求极值现在能解（驻点 4x^3-3=0）',
    r.ok && Math.abs(r.roots[0] - want) < 1e-6 && /极小/.test(r.text),
    r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}
{
  const r = ask('x的立方减3x的切线斜率');
  check('切线不指定点应当拒绝', !r.ok, '居然给了：' + r.text);
}
{
  const r = ask('1除以x平方在-1到1的积分');
  check('跨奇点定积分应当拒绝', !r.ok, '居然给了：' + r.text);
}


/* ══════════ 七、不等式解集 / 偏导数 ══════════ */
console.log('\n不等式解集');
const INEQ = [
  ['x平方减4大于0的解集', 'x<-2 或 x>2'],
  ['x平方减4小于0的解集', '-2<x<2'],
  ['x平方减4大于等于0的解集', 'x≤-2 或 x≥2'],   // 原来漏了「的解集」—— 词表靠它认意图，漏了就变成「没听懂」
  ['x平方减4小于等于0的解集', '-2≤x≤2'],
  ['x平方减2x减3小于0的解集', '-1<x<3'],
  ['2x加1大于3的解集', 'x>1'],
  ['2x加1小于等于3的解集', 'x≤1'],
  ['x平方减4x加4大于0的解集', 'x≠2'],
  ['x平方减4x加4小于等于0的解集', 'x=2'],
  ['x平方加1大于0的解集', '全体实数'],
  ['x平方加1小于0的解集', '空集'],
];
for (const [q, exp] of INEQ) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}

console.log('\n偏导数');
const PD = [
  ['x平方加y平方对x的偏导数', '2x'],
  ['x平方加y平方对y的偏导数', '2y'],
  ['x平方乘y对x的偏导', '2*x*y'],
  ['x平方加y平方的偏导数', '2x'],
];
for (const [q, exp] of PD) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}

// 该拒绝的
{
  const r = ask('x的三次方减3x大于0的解集');
  check('三次不等式应当拒绝（只解一次二次）', !r.ok, '居然给了：' + r.text);
}
{
  const r = ask('sin(x)大于0的解集');
  check('三角不等式应当拒绝', !r.ok, '居然给了：' + r.text);
}


/* ══════════ 八、梯度 / 方向导数 ══════════ */
console.log('\n梯度');
const GRAD = [
  ['x平方加y平方在(1,2)处的梯度', '(2, 4)'],
  ['x平方加y平方在点(1,2)的梯度', '(2, 4)'],
  ['x平方加y平方在x=1,y=2处的梯度', '(2, 4)'],
  ['x乘y在(2,3)处的梯度', '(3, 2)'],
];
for (const [q, exp] of GRAD) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}

console.log('\n方向导数');
const DIR = [
  ['x平方加y平方在(1,2)处沿(3,4)方向的方向导数', '4.4'],
  ['x平方加y平方在(1,2)处沿(1,0)方向的方向导数', '2'],
  ['x平方加y平方在(1,2)处沿(0,1)方向的方向导数', '4'],
];
for (const [q, exp] of DIR) {
  let r = null;
  try { r = ask(q); } catch (e) { check(q, false, '崩了：' + e.message); continue; }
  check(`${q}  → ${exp}`, r.ok && r.text === exp, r.ok ? `得到 ${r.text}` : (r.reason || r.why));
}

// 该拒绝的
{
  const r = ask('x平方加y平方的梯度');
  check('梯度不指定点应当拒绝', !r.ok, '居然给了：' + r.text);
}
{
  const r = ask('x平方加y平方在(1,2)处沿(0,0)方向的方向导数');
  check('零向量方向应当拒绝', !r.ok, '居然给了：' + r.text);
}
{
  const r = ask('x平方加y平方加z平方在(1,2)处的梯度');
  check('三元函数只给两个坐标应当拒绝', !r.ok, '居然给了：' + r.text);
}

/* ══════════ 九、依据链的完整性 ══════════ */
console.log('\n依据链');

// 依据链也是元数据，也得验。
//   前三轮栽的都是同一件事：描述「验过了」的东西本身没人验 ——
//   「推不了」清单没跑、对账标签指向虚空。依据链是第三个。
//   空依据不报错、不崩溃，只是让「为什么」变成空白，用户看不出来。
{
  const why = q => { try { return (d(q, 'x', { remember: false }).why || []).map(w => w.zh); }
                     catch { return null; } };

  // 复合函数：链式法则是主因，缺了它依据链就漏了最关键的一环
  for (const q of ['sin(x^2)', 'e^(x^2)', 'ln(sin(x))', '(x^2+1)^(1/2)', 'asin(x^2)', 'sin(2x)']) {
    const w = why(q);
    check(`${q.padEnd(15)} 依据链含链式法则`, !!w && w.includes('链式法则'),
          w ? `只有 ${w.join('、') || '(空)'}` : '崩了');
  }

  // x^x 以前依据全空（走兜底，兜底不记依据）。现在它落到「一般幂求导法则」这一条上。
  //   why 只报这一条是对的 —— 它确实只用了这一条法则。
  //   那这条法则凭什么成立？顺着 from 展开看 roots，指数恒等式应该在里面。
  const wx = why('x^x');
  check('x^x 依据含「一般幂求导法则」',
        !!wx && wx.includes('一般幂求导法则'), wx ? wx.join('、') : '崩了');
  // prove() 和它的 roots 一起删了 —— 求导不产出证明链。
  //   改成直接查义原：一般幂求导法则这条法则的 from 链里有没有指数恒等式。
  const powRule = Object.keys(getSememes()).find(k => k.includes('一般幂求导'));
  const xr = powRule ? (getSememes()[powRule].from || []) : [];
  check('一般幂求导法则的依据含指数恒等式',
        xr.some(k => String(k).startsWith('exponential_identity')),
        xr.length ? xr.join(',') : '崩了');

  // 简单式子不该被硬塞链式 —— 过度标注和漏标一样是错
  const wp = why('x^2');
  check('x^2 不塞链式法则（它不是复合）', !!wp && !wp.includes('链式法则'),
        wp ? wp.join('、') : '崩了');

  // 每条依据都得指向真实存在的义原 —— 同对账标签那条，假依据比没依据更坏
  const broken = [];
  for (const q of ['sin(x^2)', 'x^x', 'asin(x)', 'log(x)', 'x^2*sin(x)', 'x^3+1']) {
    const r = d(q, 'x', { remember: false });
    for (const w of (r.why || [])) if (!hasSememe(w.ruleKey)) broken.push(`${q}:${w.ruleKey}`);
  }
  check('所有依据的 ruleKey 都指向真实义原', broken.length === 0, broken.join(' '));
}

/* ══════════ 十、没有兜底 ══════════ */
console.log('\n没有兜底');

// 这一组验的是「拆掉兜底」这件事本身。
//   为什么要专门验：兜底的特点是「你不用它的时候它一直在，你用的时候它悄悄算」。
//   不验证它真的没了，就只是相信它没了 —— 而相信不是验证。
{
  // 一、义原库里没有的函数，必须报错，不许给结果
  for (const q of ['sec(x)', 'csc(x)', 'cot(x)', 'sinh(x)', 'cosh(x)', 'arcsec(x)', 'sgn(x)']) {
    let text = null, err = null;
    try { text = d(q, 'x', { remember: false }).text; } catch (e) { err = e.message; }
    check(`${q.padEnd(10)} 义原库没有 ⇒ 报错`, !!err && !text,
          text ? `居然给了 ${text}` : '');
  }

  // 二、抽掉一条法则的 form，对应函数必须立刻失效。
  //   这一条比上面硬：上面验的是「没实现的函数不给结果」，
  //   这里验的是「实现的函数也靠义原库，不靠代码里写死的公式」。
  //   抽掉正弦法则的 form，如果 sin(x) 还能算出来，说明代码里还留着一份硬编码。
  const ORIG = getSememes();
  const MUT = { ...ORIG, 'sine_rule|正弦求导法则': { ...ORIG['sine_rule|正弦求导法则'] } };
  delete MUT['sine_rule|正弦求导法则'].form;
  setSememes(MUT);
  let sineThrew = false, sineText = null;
  try { sineText = d('sin(x)', 'x', { remember: false }).text; } catch { sineThrew = true; }
  setSememes(ORIG);

  check('抽掉正弦法则的 form ⇒ sin(x) 报错（代码里没留硬编码）',
        sineThrew, sineText ? `居然算出 ${sineText}` : '');

  // 三、抽掉幂法则，x^2 也必须失效 —— 顺带验 ^ 分支没有另一条手写公式
  const MUT2 = { ...ORIG, 'power_rule|幂函数求导法则': { ...ORIG['power_rule|幂函数求导法则'] } };
  delete MUT2['power_rule|幂函数求导法则'].form;
  setSememes(MUT2);
  let powThrew = false, powText = null;
  try { powText = d('x^2', 'x', { remember: false }).text; } catch { powThrew = true; }
  setSememes(ORIG);

  check('抽掉幂法则的 form ⇒ x^2 报错', powThrew, powText ? `居然算出 ${powText}` : '');

  // 四、抽掉一般幂法则，x^x 必须失效（这条以前走的就是兜底）
  const MUT3 = { ...ORIG, 'general_power_rule|一般幂求导法则': { ...ORIG['general_power_rule|一般幂求导法则'] } };
  delete MUT3['general_power_rule|一般幂求导法则'].form;
  setSememes(MUT3);
  let gpThrew = false, gpText = null;
  try { gpText = d('x^x', 'x', { remember: false }).text; } catch { gpThrew = true; }
  setSememes(ORIG);

  check('抽掉一般幂法则的 form ⇒ x^x 报错', gpThrew, gpText ? `居然算出 ${gpText}` : '');

  // 五、恢复之后必须还能算 —— 抽掉/恢复这组动作本身不能有副作用
  check('义原库恢复后 sin(x) 照常', d('sin(x)', 'x', { remember: false }).text === 'cos(x)');
  check('义原库恢复后 x^x 照常', d('x^x', 'x', { remember: false }).text === 'x^x*(ln(x) + 1)');
}

/* ══════════ 十一、印法 ══════════ */
console.log('\n印法');

// 印法也是元数据 —— 这是第四种。
//   前三种验的是「算得对不对」（数值）、「推不了清单对不对」、「依据链对不对」。
//   印法验的是「印出来的东西能不能被读成另一个式子」。
//   这类错最阴：AST 是对的、数值是对的、依据也是对的，只有写出来那句话是错的。
//   2^(x^2) 印成 2^x^2 就是 —— 括号没了，读者看到的是 (2^x)^2。
//
// 判据不用字符串比对（那要维护一堆期望值，改一处排版挂一片），
//   用往返：把印出来的字符串重新解析，数值必须等于原 AST。
//   这才是「印对了」的定义 —— 印出来的东西不能有第二种读法。
{
  const CASES = [
    // 指数本身是幂：^ 右结合，不加括号就读成另一棵树的左边
    '2^(x^2)', 'e^(x^2)', '2^(x^(x^2))', 'x^(x^2)',
    // 指数是和 / 积 / 商 / 负
    '2^(x+1)', '2^(x*3)', '2^(1/x)', '2^(-x)',
    // 底本身是幂：底要括号，否则 (x^2)^3 读成 x^(2^3)
    '(x^2)^3',
    // 对照：简单幂不该被加多余括号
    'x^2', 'sin(x)^2', 'x^x',
  ];
  for (const q of CASES) {
    const r = d(q, 'x', { remember: false });
    let bad = null;
    try {
      const back = parse(r.text);           // 印出来的字符串重新解析
      for (const x of [0.6, 1.4, 2.2]) {
        const A = evalAt(r.ast, { x, e: Math.E });
        const B = evalAt(back, { x, e: Math.E });
        if (!(Math.abs(A - B) < 1e-9 * Math.max(1, Math.abs(A)))) {
          bad = `x=${x} 原 ${A} vs 重读 ${B}`; break;
        }
      }
    } catch (e) { bad = '重读失败：' + e.message; }
    check(`${q.padEnd(14)} 印出来 → ${r.text.padEnd(28)} 可原样读回`, !bad, bad || '');
  }

  // 具体几条：不能出现歧义写法
  const t1 = d('2^(x^2)', 'x', { remember: false }).text;
  check('2^(x^2) 的指数带括号（不印成 2^x^2）', /2\^\(x\^2\)/.test(t1), t1);
  const t2 = d('(x^2)^3', 'x', { remember: false }).text;
  check('(x^2)^3 化简成单项，不涉及嵌套印法', !/\^\(/.test(t2), t2);
  const t3 = d('sin(x)^2', 'x', { remember: false }).text;
  check('sin(x)^2 的指数不加多余括号', !/sin\(x\)\^\(/.test(t3), t3);
  const t4 = d('x^2', 'x', { remember: false }).text;
  check('x^2 印成 2x 而非 2*x', t4 === '2x', t4);
}

/* ══════════ 汇总 ══════════ */
console.log(`\n运算层回归：${pass}/${total}`);
if (pass !== total) process.exitCode = 1;
