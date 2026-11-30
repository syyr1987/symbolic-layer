/**
 * 方程求根回归 —— 变形规则挂在义原上，和求导是同一套 form
 *
 * 判据分五层：
 *   一、高考真题里的求根（求导之后那一步，原来是全卷的断点）
 *   二、幂 / 指数 / 对数（未知数不在一次项上，靠取对数、开方请下来）
 *   三、多项式与分式（要归一化、去分母，还要扔掉增根）
 *   四、无解与边界（无实根不是算错，必须和「代回去不等」分开说）
 *   五、不误伤（求导 / 积分 / 极限 / 切线 / 不等式照旧）
 */

import { ask } from './math_zh.js';
import { solveEquation, pickEquation, _debug, numOf, withK, rootsIn, pickInterval, solveSystem } from './solve.js';

const ok = s => `\x1b[32m✓\x1b[0m ${s}`;
const no = s => `\x1b[31m✗\x1b[0m ${s}`;
let pass = 0, total = 0;
function check(name, cond, detail) {
  total++;
  if (cond) { pass++; console.log('  ' + ok(name)); }
  else console.log('  ' + no(name + (detail ? '   → ' + detail : '')));
}

const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;
const vals = r => (r.ok ? r.solutions.map(s => s.value) : []);
const hasRoot = (r, v) => vals(r).some(x => near(x, v));
// 2026-11-12 起三角方程给的是通解，一条解 = 一个解族（c + m*k*pi），不是周期内的一个点。
//   所以 count 数的是「几族解」，不是「几个根」—— 具体点要用 withK 展开。
const count = r => (r.ok ? r.solutions.length : 0);

/* ══════════ 一、高考真题里的求根 ══════════ */
console.log('\n高考真题里的求根');

// 求导之后必有一问是「令 f'(x)=0」。
//   在求根引擎接进来之前，这一步是全卷的断点：导数算得对，驻点一个也解不出。
{
  // f(x)=x^3-3x → f'(x)=3x^2-3，驻点 x=±1
  const r = solveEquation('3*x^2-3=0');
  check('f(x)=x^3-3x 的驻点 ±1', count(r) === 2 && hasRoot(r, -1) && hasRoot(r, 1),
        r.ok ? r.text : r.reason);

  // f(x)=x^3-3x 的极值，走完整条链：求导 → 令为零 → 求根 → 二阶导判型
  const e = ask('求f(x)=x^3-3x的极值');
  check('求 f(x)=x^3-3x 的极值', e.ok && /x=-1（极大/.test(e.text) && /x=1（极小/.test(e.text),
        e.ok ? e.text : e.reason);
}

{
  // f(x)=e^x-x → f'(x)=e^x-1，驻点 x=0。
  //   这条是「求根接进极值」的直接证据：e^x-1 不是多项式，
  //   旧代码到 polyCoeffs 就返回 null，报「导数不是多项式」。
  const e = ask('求f(x)=e^x-x的极值');
  check('求 f(x)=e^x-x 的极值（导数非多项式）', e.ok && /x=0（极小/.test(e.text),
        e.ok ? e.text : e.reason);
}

{
  // 2025 全国一卷压轴：f(x)=5cos(x)-cos(5x)，f'(x)=-5sin(x)+5sin(5x)。
  //   这条原来只用来演示断点（导数算得对，驻点解不出）。
  //   三角和差化积接进来之后它能解了，断言改成验结果。
  //   驻点：-5sin(x)+5sin(5x)=0 → sin5x=sinx → 2cos3x·sin2x=0
  //        → cos3x=0 给 x=±pi/6, ±pi/2；sin2x=0 给 x=0, ±pi/2
  //   x=-pi/6 和 pi/6 是极大，y=5cos(x)-cos(5x)=3sqrt(3)。
  const e = ask('求f(x)=5cos(x)-cos(5x)的极值');
  check('求 f(x)=5cos(x)-cos(5x) 的极值（压轴题）',
        e.ok && /x=-pi\/6（极大，y=3sqrt\(3\)）/.test(e.text) && /x=0（极小，y=4）/.test(e.text),
        e.ok ? e.text : e.reason);
}

/* ══════════ 二、幂 / 指数 / 对数 ══════════ */
console.log('\n幂 / 指数 / 对数');

{
  const r = solveEquation('x^4=16');
  check('x^4=16 得 ±2（偶次幂必须补负根）',
        count(r) === 2 && hasRoot(r, -2) && hasRoot(r, 2), r.ok ? r.text : r.reason);
}

{
  // 负底数开奇次方：Math.pow(-8,1/3) 在 JS 里是 NaN，
  //   但数学上 (-8)^(1/3) = -2。不补这一支，x^3=-8 会解成「无实根」。
  const r = solveEquation('x^3=-8');
  check('x^3=-8 得 -2（负底数奇次根）', count(r) === 1 && hasRoot(r, -2),
        r.ok ? r.text : r.reason);
}

{
  const r = solveEquation('2^x=8');
  check('2^x=8 得 3', count(r) === 1 && hasRoot(r, 3), r.ok ? r.text : r.reason);
}

{
  // ln(x)=3 的真值是 e^3≈20.0855。印成 20.08553692 读不出它是什么，
  //   所以数值不干净时印符号式。
  const r = solveEquation('ln(x)=3');
  const v = vals(r)[0];
  check('ln(x)=3 得 e^3', count(r) === 1 && near(v, Math.exp(3), 1e-6),
        r.ok ? r.text : r.reason);
  check('ln(x)=3 印成符号式 e^3 而非 20.08553692',
        r.ok && /e\^3/.test(r.text), r.ok ? r.text : r.reason);
}

{
  const r = solveEquation('log(x)=2');
  check('log(x)=2 得 100', count(r) === 1 && hasRoot(r, 100), r.ok ? r.text : r.reason);
}

{
  // 未知数自己挑：式子里没有 x，不能硬报「式子里没有未知数 x」
  const r = solveEquation('q^4=16');
  check('q^4=16 自动认出未知数是 q', count(r) === 2 && hasRoot(r, 2) && hasRoot(r, -2),
        r.ok ? r.text : r.reason);
}

/* ══════════ 二·五、三角 ══════════ */
console.log('\n三角');

// 三角方程和别的方程不一样：解天然是 π 的有理倍，而且一个周期里通常有不止一个。
//   所以这里既验解对不对，也验印法 —— 印成 asin(1/2) 等于没算。
{
  const r = solveEquation('sin(x)=1/2');
  check('sin(x)=1/2 得 pi/6 和 5pi/6', count(r) === 2 && hasRoot(r, Math.PI / 6) && hasRoot(r, 5 * Math.PI / 6),
        r.ok ? r.text : r.reason);
  check('sin(x)=1/2 印成 pi/6 而非 asin(1/2)', r.ok && /pi\/6/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // cos 一个周期里有两处取到 0（pi/2 和 -pi/2），但每隔 pi 就重复一次 ——
  //   两支合起来正好是「pi/2 + k*pi」，一族解，不是两族。
  const r = solveEquation('cos(x)=0');
  check('cos(x)=0 得 pi/2 + k*pi（两支合成一族）',
        count(r) === 1 && /pi\/2 \+ k\*pi/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 正切一个周期内单调，只给一支 —— 这是它和正余弦的区别。
  //   但周期是 pi 不是 2pi：tan(x+pi)=tan(x)。
  const r = solveEquation('tan(x)=1');
  check('tan(x)=1 得 pi/4 + k*pi（正切一支，周期 pi）',
        count(r) === 1 && /pi\/4 \+ k\*pi/.test(r.text), r.ok ? r.text : r.reason);
}

// 和差化积：把和式拆成积，再用零积原理分成两支。
//   这是「解 sinA=sinB」的唯一通路 —— 和式等于零拆不动，积等于零才拆得动。
{
  // sin5x=sinx 的两族解：5x=x+2kπ → x=kπ/2；5x=π-x+2kπ → x=π/6+kπ/3。
  //   原来给的是周期内的 4 个代表点，现在给的是这两族本身。
  const r = solveEquation('sin(5*x)-sin(x)=0');
  check('sin5x-sinx=0 得 pi/6+k*pi/3 和 k*pi/2（两族）',
        count(r) === 2 && /pi\/6 \+ k\*pi\/3/.test(r.text) && /k\*pi\/2/.test(r.text),
        r.ok ? r.text : r.reason);
  // 依据链要能看出它是靠和差化积拆开的 —— 只验数值等于让出题人自己批卷
  check('sin5x-sinx=0 的依据链里有和差化积',
        r.ok && r.chain.some(k => k.includes('sum_to_product')), r.ok ? r.chain.join(' → ') : r.reason);
}

{
  // sin x + sin 2x = 0 → 2sin(3x/2)cos(x/2)=0 → x=2kπ/3 或 x=π+2kπ。
  //   化积时最内层给的是 2kπ/3 的间隔，合并互补族之后才是两族。
  const r = solveEquation('sin(x)+sin(2*x)=0');
  check('sinx+sin2x=0 得 2k*pi/3 和 pi+2k*pi（两族）',
        count(r) === 2 && /2k\*pi\/3/.test(r.text) && /pi \+ 2k\*pi/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // cosx=cos3x → x=kπ/2。中间会解出 kπ、2kπ、π+2kπ、π/2+kπ 四条，
  //   前三条都是 kπ 的一部分（2kπ 也是 π 的整数倍），吸收之后只剩两族，再合并成 kπ/2。
  const r = solveEquation('cos(x)-cos(3*x)=0');
  check('cosx-cos3x=0 得 k*pi/2（吸收 + 合并后只剩一族）',
        count(r) === 1 && /k\*pi\/2/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 两边都是函数时，先用「两边归一」变成 和式=0，再化积。
  //   这条链是：eq_both_sides → trig_sum_to_product → eq_zero_product → eq_cosine → eq_div_coef
  //   和 sin5x-sinx=0 是同一道题，解必须一致 —— 两边谁在左不该影响答案。
  const r = solveEquation('sin(x)=sin(5*x)');
  check('sinx=sin5x 得 pi/6+k*pi/3 和 k*pi/2（归一 + 化积 + 零积）',
        count(r) === 2 && /pi\/6 \+ k\*pi\/3/.test(r.text) && /k\*pi\/2/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 带系数的和差化积：系数互为相反数才提得出来
  const r = solveEquation('5*sin(5*x)-5*sin(x)=0');
  check('5sin5x-5sinx=0 得 pi/6+k*pi/3 和 k*pi/2（带系数和差化积）',
        count(r) === 2 && /pi\/6 \+ k\*pi\/3/.test(r.text) && /k\*pi\/2/.test(r.text),
        r.ok ? r.text : r.reason);

  // 系数不等就化不了积 —— 不许硬给答案
  const bad = solveEquation('2*sin(5*x)-3*sin(x)=0');
  check('2sin5x-3sinx=0 系数不等，不给假答案', !bad.ok, bad.ok ? bad.text : '正确拒绝');
}

/* ══════════ 二·六、通解 ══════════ */
console.log('\n通解');

{
  // 主值没用：sin(x)=1/2 在实数上有无穷多解，给一个 pi/6 等于只答了其中一亿分之一。
  const r = solveEquation('sin(x)=1/2');
  check('sin(x)=1/2 给通解 pi/6+2k*pi 和 5pi/6+2k*pi',
        r.ok && /pi\/6 \+ 2k\*pi/.test(r.text) && /5pi\/6 \+ 2k\*pi/.test(r.text),
        r.ok ? r.text : r.reason);
  check('每条解都标了 general（是解族不是单点）',
        r.ok && r.solutions.every(s => s.general === true),
        r.ok ? JSON.stringify(r.solutions.map(s => s.general)) : r.reason);
}

{
  // 周期跟着变形走：sin(2x)=1/2 → 2x=pi/6+2kπ → x=pi/12+kπ。
  //   系数 2 是 eq_div_coef 除掉的，它不知道周期这回事，但它把 k 一起除了 ——
  //   所以周期不用另外维护，变形自然带过去。
  const r = solveEquation('sin(2*x)=1/2');
  check('sin(2x)=1/2 的周期被 2 除（pi/12 + k*pi）',
        r.ok && /pi\/12 \+ k\*pi/.test(r.text) && /5pi\/12 \+ k\*pi/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 通解要能代回：k 取遍整数都成立，不只是 k=0
  const r = solveEquation('cos(3*x)=0');
  let allOk = r.ok === true;
  if (r.ok) {
    for (const s of r.solutions) {
      for (const kk of [-2, -1, 0, 1, 2, 7]) {
        const x = numOf(withK(s.ast, kk));
        if (!isFinite(x) || Math.abs(Math.cos(3 * x)) > 1e-9) allOk = false;
      }
    }
  }
  check('cos(3x)=0 的通解 k 取 -2..7 都代回成立', allOk, r.ok ? r.text : r.reason);
}

{
  // 同一个解族不许重复列：k*pi 和 -k*pi 是同一个集合（k 取遍整数，正负都覆盖）
  const r = solveEquation('cos(x)-cos(3*x)=0');
  check('解族归一后不重复列同一族', count(r) === 1, r.ok ? r.text : r.reason);
}

{
  // 极值那条路径要能把通解展开成具体驻点 —— 它拿不到 general 就会只算一族一个点，
  //   压轴题本来 4 个驻点会退化成 2 个。
  const e = ask('求f(x)=5cos(x)-cos(5x)的极值');
  const pts = e.ok && e.detail ? e.detail.length : 0;
  check('压轴题的驻点从通解展开成 4 个具体点', pts === 4, e.ok ? e.text : (e.reason || e.why));
}

/* ══════════ 三、多项式与分式 ══════════ */
console.log('\n多项式与分式');

{
  const r = solveEquation('x^2-3*x+2=0');
  check('x^2-3x+2=0 得 1 和 2（公式来自义原的 eq_quadratic）',
        count(r) === 2 && hasRoot(r, 1) && hasRoot(r, 2), r.ok ? r.text : r.reason);
}

{
  const r = solveEquation('2*x=5');
  check('2x=5 得 5/2（系数化一）', count(r) === 1 && hasRoot(r, 2.5),
        r.ok ? r.text : r.reason);
}

{
  // x=2x+2 得 x=-2。这条曾经解出 x=0 并通过「看起来像答案」的检查，
  //   实际代回去两边不等 —— 现在每一步都回代验算，错解进不了结果。
  const r = solveEquation('x=2*x+2');
  check('x=2x+2 得 -2', count(r) === 1 && hasRoot(r, -2), r.ok ? r.text : r.reason);
}

{
  // 分式方程：先两边同乘分母，解完必须回代 —— 让分母为零的那个解是增根。
  const r = solveEquation('x/(x+1)=2');
  check('x/(x+1)=2 得 -2（去分母后回代验算）',
        count(r) === 1 && hasRoot(r, -2), r.ok ? r.text : r.reason);
}

{
  const r = solveEquation('x^2+2*x+1=0');
  check('x^2+2x+1=0 得重根 -1', count(r) >= 1 && hasRoot(r, -1),
        r.ok ? r.text : r.reason);
}

/* ══════════ 四、无解与边界 ══════════ */
console.log('\n无解与边界');

{
  // x^2+1=0 在实数里无解。这必须和「代回去不等」分开报 ——
  //   前者是题本身没有实根，后者是我算错了，两件事混一起就分不清谁的责任。
  const r = solveEquation('x^2+1=0');
  check('x^2+1=0 报无实根', !r.ok && r.kind === 'no_real_root', r.reason);
}

{
  // 指数函数值域是正数，右边非正就是无解 —— guard 里的 c_pos 挡在前面
  const r = solveEquation('2^x=-1');
  check('2^x=-1 报无解（指数值域为正）', !r.ok, r.ok ? r.text : (r.reason || r.kind));
}

{
  const r = solveEquation('ln(x)=-1');
  const v = vals(r)[0];
  check('ln(x)=-1 得 e^-1', count(r) === 1 && near(v, 1 / Math.E, 1e-6),
        r.ok ? r.text : r.reason);
}

{
  // 剥题面：中文、空格、全角等号都得能处理。
  //   pickEquation 只管「从题面里切出等式两边」，补 =0 是 askSolve 的事，
  //   两件事分开测，不然一条挂了分不清是谁的责任。
  const p = pickEquation('解方程 x^2 - 3x + 2 = 0');
  check('pickEquation 剥中文和空格', p && p.L === 'x^2-3x+2' && p.R === '0',
        JSON.stringify(p));

  const p2 = pickEquation('已知方程 2^x＝8');
  check('pickEquation 认全角等号', p2 && p2.L === '2^x' && p2.R === '8', JSON.stringify(p2));

  // 补 =0 走完整入口验：题面只写「零点」，没有等号
  const r = ask('求f(x)=x^2-3x+2的零点');
  check('只写「零点」也能补出 =0 再解', r.ok && /x = 1/.test(r.text) && /x = 2/.test(r.text),
        r.ok ? r.text : (r.reason || r.why));
}

/* ══════════ 五、不误伤 ══════════ */
console.log('\n不误伤');

// 求根引擎接进来最怕的是把别的路截走。
//   不等式、切线、函数值都含「方程」「解」这类字，一条都不能被求根劫持。
const KEEP = [
  ['求f(x)=x^2的导数', '2x'],
  ['x平方的积分', '1/3*x^3'],
  ['x趋于0时sin(x)/x的极限', '1'],
  ['求f(x)=x^3-3x的极值', 'x=-1（极大，y=2），x=1（极小，y=-2）'],
  ['x平方在x=3的函数值', '9'],
];
for (const [q, want] of KEEP) {
  const r = ask(q);
  check(`${q} → ${want}`, r.ok && r.text === want, r.ok ? r.text : (r.reason || r.why));
}

// 不等式必须走不等式，不能因为含「解」字就被当成方程
{
  const CASES = [
    ['x平方减4大于0的解集', 'x<-2 或 x>2'],
    ['x平方减4小于0的解集', '-2<x<2'],
    ['2x加1大于3的解集', 'x>1'],
  ];
  for (const [q, want] of CASES) {
    const r = ask(q);
    check(`${q} → ${want}`, r.ok && r.text === want, r.ok ? r.text : (r.reason || r.why));
  }
}

// 切线方程里也有「方程」两个字，它必须走切线
{
  const r = ask('x的立方减3x在x=2处的切线方程');
  check('切线方程不被求根劫持', r.ok && /y = 9x/.test(r.text), r.ok ? r.text : (r.reason || r.why));
}

/* ══════════ 六、规则确实挂在义原上 ══════════ */
console.log('\n规则挂在义原上');

// 这一组验的不是算得对，是「法则来自数据」。
//   抽掉义原里的 form，求根必须立刻失效 —— 如果抽掉了还能算，
//   说明算它的另有其人（硬编码），义原只是摆设。
{
  const idx = _debug.eqIndexOf();
  // 变形/归一 7 + 求根公式 6 + 超越方程 6 + 和差化积 8 = 27
  //   原来写 26，是注释自己算漏了一条（漏的是 eq_discriminant，判别式与实根个数）。
  //   实测：改之前的两份备份库里就已经是 27 条，不是后来加的，也不是
  //   for_calc 改多值改出来的 —— 那一次只动了 thm_isosceles_three_in_one。
  check('义原里有 27 条求根法则', idx.length === 27, `实际 ${idx.length} 条`);

  // 索引的键是「eq_xxx|中文名」，取竖线前面那截比对
  const keys = idx.map(([k]) => String(k).split('|')[0]);
  const want = ['eq_move_add', 'eq_move_mul', 'eq_zero_product', 'eq_power_odd',
                'eq_power_even', 'eq_exponential', 'eq_ln', 'eq_log10',
                'eq_sine', 'eq_cosine', 'eq_div_coef', 'eq_quadratic',
                'eq_sqrt', 'eq_power_frac', 'eq_clear_denom', 'eq_both_sides',
                'eq_linear', 'eq_tangent', 'eq_discriminant',
                // 这八条键名不带 eq_ 前缀（它们先是恒等式，其次才被求根用），
                //   靠 for_calc 的 eq_ 前缀进索引 —— 键名和 for_calc 不是一回事。
                'trig_sum_to_product_sin_m', 'trig_sum_to_product_sin_p',
                'trig_sum_to_product_cos_m', 'trig_sum_to_product_cos_p',
                'trig_sum_to_product_sin_m_a', 'trig_sum_to_product_sin_p_a',
                'trig_sum_to_product_cos_m_a', 'trig_sum_to_product_cos_p_a'];
  const miss = want.filter(k => !keys.includes(k));
  check('27 条法则一条不缺', miss.length === 0, miss.join(','));

  // 每条都得有 note —— 说明它为什么对，不是只有一条式子
  const noNote = idx.filter(([k, v]) => !v.note || v.note.length < 10).map(([k]) => k);
  check('每条法则都写了为什么', noNote.length === 0, noNote.join(','));

  // 二次方程的产出必须来自 form，不能是引擎里写死的公式
  const q = idx.find(([k]) => String(k).split('|')[0] === 'eq_quadratic');
  check('eq_quadratic 的公式写在 form 里',
        q && /sqrt\(b\^2 - 4\*a\*c\)/.test(q[1].form), q ? q[1].form.slice(0, 40) : 'missing');
}

/* ══════════ 二·七、区间求根与解集求交 ══════════ */
console.log('\n区间求根与解集求交');

{
  // 通解是一族点，问「区间内有几个」就是问这一族有几个落进来。
  //   这一步只有拿到通解才做得干净：主值时代只能答「这个区间里恰好包含的主值」，
  //   落在边界外的那一支就永久丢了。
  const r = rootsIn('sin(x)=1/2', 0, 2 * Math.PI, { closedLo: true, closedHi: false });
  check('sin(x)=1/2 在 [0,2pi) 内有 2 个解',
        r.ok && r.count === 2, r.ok ? r.text : r.reason);
}

{
  // 这道题是分水岭：通解归一 + 合并互补族之后，两族展开到 [0,2π) 正好 8 个。
  //   少一族就是 4 个，多报一倍就是 12 个 —— 数字对不上说明解族归一出错了。
  const r = rootsIn('sin(5*x)-sin(x)=0', 0, 2 * Math.PI, { closedLo: true, closedHi: false });
  check('sin5x-sinx=0 在 [0,2pi) 内有 8 个解',
        r.ok && r.count === 8, r.ok ? r.text : r.reason);
}

{
  // 开区间：cos(3x)=0 的 6 个解里，0 和 pi 本来就不是解，区间开闭不影响；
  //   真正要验的是边界上的点被正确排除 —— 下面那条用 [0,pi/6) 验。
  const r = rootsIn('cos(3*x)=0', 0, Math.PI, { closedLo: false, closedHi: false });
  check('cos(3x)=0 在 (0,pi) 内有 3 个解',
        r.ok && r.count === 3, r.ok ? r.text : r.reason);
}

{
  // 开区间的右端点必须排除：pi/6 是解，但区间右端开着，不算。
  //   这一条专门抓「把 <= 写成 <」这类差一错误 —— 差一个解在高考里就是丢分。
  const r = rootsIn('sin(x)=1/2', 0, Math.PI / 6, { closedLo: true, closedHi: false });
  check('sin(x)=1/2 在 [0,pi/6) 内没有解（右端开，pi/6 排除）',
        r.ok && r.count === 0, r.ok ? r.text : r.reason);

  const r2 = rootsIn('sin(x)=1/2', 0, Math.PI / 6, { closedLo: true, closedHi: true });
  check('同一个区间改成闭区间就多出 1 个（pi/6 回来了）',
        r2.ok && r2.count === 1, r2.ok ? r2.text : r2.reason);
}

{
  // 正切的周期是 pi 不是 2pi —— [0,pi) 内只有一个解。
  //   如果周期写成 2pi，这里会错成「半个解」或者答「没有」。
  const r = rootsIn('tan(x)=1', 0, Math.PI, { closedLo: true, closedHi: false });
  check('tan(x)=1 在 [0,pi) 内有 1 个解（周期 pi）',
        r.ok && r.count === 1, r.ok ? r.text : r.reason);
}

{
  // 非三角方程走同一条路径：解族只有一族、步长 0 时退化成有限个点。
  const r = rootsIn('x^3-x=0', -2, 2, { closedLo: true, closedHi: true });
  check('x^3-x=0 在 [-2,2] 内有 3 个解',
        r.ok && r.count === 3, r.ok ? r.text : r.reason);
}

{
  // 区间的中文写法五花八门，抓的是括号对本身，不是「在…内」这类词。
  const cases = [
    ['在[0,2pi)内', 0, 2 * Math.PI, true, false],
    ['在区间(0,1)上', 0, 1, false, false],
    ['x∈[0,3]', 0, 3, true, true],
    ['在[0,2π)范围内', 0, 2 * Math.PI, true, false],
  ];
  let bad = null;
  for (const [txt, lo, hi, cl, ch] of cases) {
    const iv = pickInterval(txt);
    if (!iv || !near(iv.lo, lo) || !near(iv.hi, hi) || iv.closedLo !== cl || iv.closedHi !== ch) bad = txt;
  }
  check('四种区间写法都能抠出来', bad === null, bad || '');
}

{
  // 解集求交：两个等差数列的交还是等差数列，所以结果能原样写成一个解族。
  //   sin x = 1/2 的两族是 pi/6+2kπ 和 5pi/6+2kπ；cos x = √3/2 的两族是 ±pi/6+2kπ。
  //   四组两两相交，只有 pi/6+2kπ 这一组碰得上。
  const r = solveSystem('sin(x)=1/2', 'cos(x)=sqrt(3)/2');
  check('sinx=1/2 ∩ cosx=√3/2 得 pi/6+2k*pi',
        r.ok && r.count === 1 && /pi\/6 \+ 2k\*pi/.test(r.text), r.ok ? r.text : r.reason);
  check('求交结果仍然是解族（可以再展开成点）',
        r.ok && r.solutions[0] && r.solutions[0].general === true,
        r.ok ? JSON.stringify(r.solutions.map(s => s.general)) : r.reason);
}

{
  // cos x = 0 和 sin x = 0 永不同时成立 —— 两个格点错开半个周期。
  //   这一步靠的是「偏移差不是步长 gcd 的整数倍」，不是逐项比。
  const r = solveSystem('cos(x)=0', 'sin(x)=0');
  check('cosx=0 ∩ sinx=0 无公共解',
        r.ok && r.count === 0, r.ok ? r.text : r.reason);
}

{
  // cos x = 1/2 的解在 ±pi/3+2kπ；cos 2x = 1/2 的解在 ±pi/6+kπ。
  //   pi/3 离 pi/6 差 pi/6，不是 pi 的整数倍 —— 两族确实碰不上。
  //   这一条抓的是「步长 gcd 判据」有没有算对，肉眼很容易以为它们有交。
  const r = solveSystem('cos(x)=1/2', 'cos(2*x)=1/2');
  check('cosx=1/2 ∩ cos2x=1/2 无公共解（半步错开）',
        r.ok && r.count === 0, r.ok ? r.text : r.reason);
}

{
  // tan x = 1 是 pi/4+kπ（步长 pi），sin x = √2/2 是 pi/4+2kπ 或 3pi/4+2kπ（步长 2pi）。
  //   交集步长取 lcm(pi,2pi)=2pi，落在 pi/4+2kπ —— 比原来那一族稀疏，这是对的。
  const r = solveSystem('tan(x)=1', 'sin(x)=sqrt(2)/2');
  check('tanx=1 ∩ sinx=√2/2 得 pi/4+2k*pi（步长取 lcm）',
        r.ok && r.count === 1 && /pi\/4 \+ 2k\*pi/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 端到端：题面写「有几个解」，入口要认出来并在区间内数，不能答成通解。
  const r = ask('方程sin(5*x)-sin(x)=0在[0,2pi)内有几个解');
  check('「有几个解」问法走区间求根，不答成通解',
        r.ok && /有 8 个解/.test(r.text || ''), r.ok ? (r.text || r.answer) : (r.why || r.reason));

  const r2 = ask('求方程x^2-3x+2=0在[0,3]内的解');
  check('「在…内的解」问法同样走区间求根',
        r2.ok && /有 2 个解/.test(r2.text || ''), r2.ok ? (r2.text || r2.answer) : (r2.why || r2.reason));
}

/* ══════════ 二·八、已知三角函数值求角 ══════════ */
console.log('\n已知三角函数值求角');

{
  // 这类题的本质是区间求根，但题面里一个求根任务词都没有 ——
  //   只有「已知…」「∈」「求α」。所以靠形状认（∈ + 等式），不靠词表。
  const r = ask('已知sinα=3/5，α∈(0,π)，求α');
  check('sinα=3/5，α∈(0,π)：两个解，且保留 asin(3/5) 的精确形式',
        r.ok && /asin\(3\/5\)/.test(r.text) && /pi - asin\(3\/5\)/.test(r.text),
        r.ok ? r.text : r.reason);
  check('不把精确解印成小数（0.6435 不是答案）',
        r.ok && !/0\.64/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 象限把两支砍成一支：α 在第二象限，只有 π - asin(3/5)
  const r = ask('已知sinα=3/5，α∈(π/2,π)，求α');
  check('α 落在第二象限时只剩 pi - asin(3/5)',
        r.ok && /pi - asin\(3\/5\)/.test(r.text) && !/asin\(3\/5\)，/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 特殊角要算成具体的角，不是停在 arccos(-1/2)
  const r = ask('已知cosα=-1/2，α∈(0,2π)，求α');
  check('cosα=-1/2，α∈(0,2π) 得 2pi/3 和 4pi/3（特殊角要算出来）',
        r.ok && /2pi\/3/.test(r.text) && /4pi\/3/.test(r.text) && !/acos/.test(r.text),
        r.ok ? r.text : r.reason);
}

{
  // 正切一个周期只有一个解，区间卡在 (0,π) 正好取到那一个
  const r = ask('已知tanα=1，α∈(0,π)，求α');
  check('tanα=1，α∈(0,π) 得 pi/4',
        r.ok && /pi\/4/.test(r.text), r.ok ? r.text : r.reason);
}

{
  // 希腊字母归一：α 和 x 是同一个未知数，答案不该因为写法不同而变
  const a = ask('已知sinα=1/2，α∈[0,pi/2]，求α');
  const b = ask('解方程sin(x)=1/2在[0,pi/2]内');
  check('sinα 与 sin(x) 在同一个区间上给出同一个解',
        a.ok && b.ok && /pi\/6/.test(a.text) && /pi\/6/.test(b.text),
        a.ok ? a.text : a.reason);
}

console.log(`\n求根回归：${pass}/${total}`);
process.exit(pass === total ? 0 : 1);
