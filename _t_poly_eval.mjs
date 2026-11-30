/* evalExprPoly：多项式求值器
 *
 * 测的是「calc 能不能反着算」这件事。正向代入数值谁都会，
 *   反向要的是「未知量保持符号，整条表达式算下来是一个多项式」。
 *
 * 断言方式：不比对 polyStr 的印法（印法是给人看的，会变），
 *   改成把多项式拆成系数，验数值。印法变了测试不该红。
 */
import { evalExprPoly } from './sememe_calc.js';
import * as POLY from './poly.js';
import { str as fStr } from './field.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  console.log(`  ${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
  cond ? pass++ : fail++;
};
const P = (n) => POLY.PARAM(n);

// 把多项式在某点的值算出来，和一个期望数值比。
//   比数值而不是比结构 —— 结构对但算错，和结构错但碰巧算出对的，都要能抓。
const valAt = (poly, assign, want) => {
  const p = POLY.polyEval(poly, assign);
  const v = POLY.asConst(p);   // polyEval 返回的仍是多项式，代完只剩常数项才是数
  if (!v) throw new Error('代入后还有参数没消掉：' + POLY.polyStr(p));
  const got = v.a.n / v.a.d + (v.b.n / v.b.d) * Math.sqrt(v.n);
  return Math.abs(got - want) < 1e-9;
};

console.log('\n═══ 一、四则与幂 ═══');
{
  ok('(a+1)^2 在 a=2 得 9',
    valAt(evalExprPoly('(a+1)^2', { a: P('a') }), { a: POLY.intToField(2) }, 9));
  ok('(a+1)^2 在 a=3 得 16',
    valAt(evalExprPoly('(a+1)^2', { a: P('a') }), { a: POLY.intToField(3) }, 16));
  ok('a*a 在 a=5 得 25',
    valAt(evalExprPoly('a*a', { a: P('a') }), { a: POLY.intToField(5) }, 25));
  ok('2a+3a 在 a=4 得 20',
    valAt(evalExprPoly('2*a+3*a', { a: P('a') }), { a: POLY.intToField(4) }, 20));
  ok('(a+1)(a-1) 在 a=5 得 24',
    valAt(evalExprPoly('(a+1)*(a-1)', { a: P('a') }), { a: POLY.intToField(5) }, 24));
  ok('3(a+2) 在 a=1 得 9',
    valAt(evalExprPoly('3*(a+2)', { a: P('a') }), { a: POLY.intToField(1) }, 9));
  ok('(4a+2)/2 在 a=3 得 7',
    valAt(evalExprPoly('(4*a+2)/2', { a: P('a') }), { a: POLY.intToField(3) }, 7));
  ok('-(a-1) 在 a=5 得 -4',
    valAt(evalExprPoly('-(a-1)', { a: P('a') }), { a: POLY.intToField(5) }, -4));

  // 次数要对 —— 值对但次数错（比如 2a 算成 a^2 恰好 a=2 时也相等）要能抓
  const sq = evalExprPoly('a*a', { a: P('a') });
  const { A } = POLY.polyIn(sq, 'a');
  const Ac = POLY.asConst(A);
  ok('a*a 的二次项系数是 1（不是 a=2 时凑出来的）',
    Ac && Ac.a.n === 1 && Ac.a.d === 1 && Ac.b.n === 0, Ac ? fStr(Ac) : 'null');
}

console.log('\n═══ 二、点积形态（反解真正要用的）═══');
{
  ok('a^2+2b 在 (a=3,b=1) 得 11',
    valAt(evalExprPoly('a*a + b*2', { a: P('a'), b: P('b') }),
      { a: POLY.intToField(3), b: POLY.intToField(1) }, 11));

  // AB·CD，A(0,0) B(a,0) C(a,b) D(0,b)：AB=(a,0)，CD=(-a,0)，点积 -a^2
  ok('AB·CD = -a^2，在 a=3 得 -9',
    valAt(evalExprPoly('(a-0)*(0-a)+(0-0)*(b-b)', { a: P('a'), b: P('b') }),
      { a: POLY.intToField(3), b: POLY.intToField(2) }, -9));

  // 三维向量点积形态
  ok('三维点积在 (2,3,1)·(1,0,2) 得 4',
    valAt(evalExprPoly('x1*x2+y1*y2+z1*z2',
      { x1: P('x1'), y1: P('y1'), z1: P('z1'), x2: P('x2'), y2: P('y2'), z2: P('z2') }),
      { x1: POLY.intToField(2), y1: POLY.intToField(3), z1: POLY.intToField(1),
        x2: POLY.intToField(1), y2: POLY.intToField(0), z2: POLY.intToField(2) }, 4));
}

console.log('\n═══ 三、该抛错的地方要抛错 ═══');
{
  const mustThrow = (name, fn, keyword) => {
    try {
      fn();
      ok(name, false, '没有抛错');
    } catch (e) {
      const msg = String(e.message || e);
      ok(name, msg.includes(keyword), msg.slice(0, 70));
    }
  };
  mustThrow('sqrt 要抛错', () => evalExprPoly('sqrt(a)', { a: P('a') }), '平方');
  mustThrow('除以参数要抛错', () => evalExprPoly('1/a', { a: P('a') }), '分式');
  mustThrow('sin 要抛错', () => evalExprPoly('sin(a)', { a: P('a') }), '不闭合');
  mustThrow('未知符号要抛错', () => evalExprPoly('x+1', {}), '没有绑定值');
  mustThrow('小数要抛错', () => evalExprPoly('0.5*a', { a: P('a') }), '分数');
  mustThrow('负指数要抛错', () => evalExprPoly('a^-1', { a: P('a') }), '自然数');
  mustThrow('参数当指数要抛错', () => evalExprPoly('2^a', { a: P('a') }), '指数');
}

console.log('\n═══ 四、解方程（反解闭环）═══');
{
  // a^2 - 2 = 0 → a = ±√2
  {
    const poly = evalExprPoly('a^2-2', { a: P('a') });
    const { A, B, C } = POLY.polyIn(poly, 'a');
    const sol = POLY.solveQuad(POLY.asConst(A), POLY.asConst(B), POLY.asConst(C));
    ok('a^2-2=0 解得出', sol.status === 'ok' && sol.roots.length === 2,
      sol.roots.map(fStr).join(', '));
    // √2 的表示是 0 + 1√2 —— b 是 1 不是 0，按数值判而不是按结构判。
    const numOf = r => r.a.n / r.a.d + (r.b.n / r.b.d) * Math.sqrt(r.n);
    const good = sol.roots.every(r => Math.abs(Math.abs(numOf(r)) - Math.SQRT2) < 1e-12);
    ok('  两根是 ±√2', good, sol.roots.map(fStr).join(', '));
  }

  // a^2 - 5a + 6 = 0 → 2, 3
  {
    const poly = evalExprPoly('a^2-5*a+6', { a: P('a') });
    const { A, B, C } = POLY.polyIn(poly, 'a');
    const sol = POLY.solveQuad(POLY.asConst(A), POLY.asConst(B), POLY.asConst(C));
    const got = sol.roots.map(r => r.a.n / r.a.d).sort((x, y) => x - y);
    ok('a^2-5a+6=0 → 2, 3', sol.status === 'ok' && got[0] === 2 && got[1] === 3, got.join(', '));
  }

  // 真正的高考形态：AB=7、PA=1，PC⊥DM → b = 7√2
  //   PC=(7,b,-1)，DM=(7,-b/2,0)，点积 49 - b²/2 = 0
  {
    const poly = evalExprPoly('7*7 + b*(-1/2*b)', { b: P('b') });
    const { A, B, C } = POLY.polyIn(poly, 'b');
    const sol = POLY.solveQuad(POLY.asConst(A), POLY.asConst(B), POLY.asConst(C));
    ok('49 - b²/2 = 0 解得 b', sol.status === 'ok' && sol.roots.length === 2,
      sol.roots.map(fStr).join(', '));
    const good = sol.roots.some(r => r.b.n !== 0 && r.n === 2 && Math.abs(r.b.n / r.b.d - 7) < 1e-12);
    ok('  有一个根是 7√2', good, sol.roots.map(fStr).join(', '));
  }
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
