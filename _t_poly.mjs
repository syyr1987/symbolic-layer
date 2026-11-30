// poly.js 的单测：多项式运算、精确开方、一元二次求根
import * as P from './poly.js';
import { rat, num, str, sub, isZero, div, mul } from './field.js';
import { F } from './algebra_ops.js';

let ok = 0, bad = 0;
function chk(name, cond, extra = '') {
  if (cond) { ok++; console.log(`  ✓ ${name}`); }
  else { bad++; console.log(`  ✗ ${name}   ${extra}`); }
}
const R = n => rat(F(n));

console.log('═══ 一、一次式与多项式 ═══');
{
  // (a + 1)(b + 2) = ab + 2a + b + 2
  const u = P.linAdd(P.PARAM('a'), P.CONST(R(1)));
  const v = P.linAdd(P.PARAM('b'), P.CONST(R(2)));
  const p = P.linMul(u, v);
  chk('(a+1)(b+2) 的 ab 项 = 1', isZero(sub(p['a*b'], R(1))));
  chk('(a+1)(b+2) 的 a 项 = 2', isZero(sub(p['a'], R(2))));
  chk('(a+1)(b+2) 的 b 项 = 1', isZero(sub(p['b'], R(1))));
  chk('(a+1)(b+2) 的常数项 = 2', isZero(sub(p[''], R(2))));

  // 同类项合并：a·b 和 b·a 必须进同一个键
  const p2 = P.polyAdd(P.linMul(P.PARAM('a'), P.PARAM('b')), P.linMul(P.PARAM('b'), P.PARAM('a')));
  chk('ab + ba = 2ab（同类项合上了）', isZero(sub(p2['a*b'], R(2))) && Object.keys(p2).length === 1);

  // a·a = a^2
  const p3 = P.linMul(P.PARAM('a'), P.PARAM('a'));
  chk('a·a = a^2', isZero(sub(p3['a^2'], R(1))));

  // 相减
  const d = P.linSub(P.PARAM('a'), P.PARAM('a'));
  chk('a - a = 0（系数全消）', Object.keys(d.coefs).length === 0 || isZero(d.coefs['a']));
}

console.log('\n═══ 二、代入已知参数 ═══');
{
  // (a - 1)² 展开 → a² - 2a + 1；代 a=1 得 0
  const t = P.linSub(P.PARAM('a'), P.CONST(R(1)));
  const p = P.linMul(t, t);
  chk('(a-1)² 的 a² 项 = 1', isZero(sub(p['a^2'], R(1))));
  chk('(a-1)² 的 a 项 = -2', isZero(sub(p['a'], R(-2))));
  chk('(a-1)² 的常数项 = 1', isZero(sub(p[''], R(1))));
  const at1 = P.polyEval(p, { a: R(1) });
  chk('(a-1)² 在 a=1 处 = 0', isZero(at1[''] || R(0)));

  // 代掉一个参数、留下另一个：ab - 1，代 b=2 → 2a - 1
  const p2 = P.polyAdd(P.linMul(P.PARAM('a'), P.PARAM('b')), P.polyConst(R(-1)));
  const e = P.polyEval(p2, { b: R(2) });
  chk('ab-1 代 b=2 → a 的系数 = 2', isZero(sub(e['a'], R(2))));
  chk('ab-1 代 b=2 → 常数项 = -1', isZero(sub(e[''], R(-1))));

  // 带根号的已知参数：a 代 √2
  const e2 = P.polyEval(p2, { b: num(F(0), F(1), 2) });
  chk('ab-1 代 b=√2 → a 的系数 = √2', isZero(sub(e2['a'], num(F(0), F(1), 2))));
}

console.log('\n═══ 三、精确开方 ═══');
{
  const cases = [
    [R(4), '2'],
    [R(9), '3'],
    [R(1), '1'],
    [R(0), '0'],
    [R(2), '√2'],
    [R(8), '2√2'],
    [num(F(3), F(2), 2), '1 + √2'],        // 3+2√2 = (1+√2)²
  ];
  for (const [x, want] of cases) {
    const r = P.sqrtExact(x);
    chk(`√(${str(x)}) = ${want}`, r && str(r) === want, r ? `得到 ${str(r)}` : '开不出');
  }
  // 3 + 2√2 的平方根
  const t = num(F(3), F(2), 2);
  const r = P.sqrtExact(t);
  chk('√(3+2√2) 平方回去等于 3+2√2', r && isZero(sub(mul(r, r), t)), r ? str(r) : '开不出');
  // 开不尽
  chk('√(1+√2) 开不出 → null', P.sqrtExact(num(F(1), F(1), 2)) === null);
  chk('√(-2) → null', P.sqrtExact(R(-2)) === null);
  // 分数
  chk('√(1/4) = 1/2', str(P.sqrtExact(rat(F(1, 4)))) === '1/2');
  chk('√(1/2) = √2/2', str(P.sqrtExact(rat(F(1, 2)))) === '√2/2');
}

console.log('\n═══ 四、一元二次求根 ═══');
{
  // x² - 3x + 2 = 0 → 1, 2
  const S = P.solveQuad;
  let r = S(R(1), R(-3), R(2));
  chk('x²-3x+2 两根', r.status === 'ok' && r.roots.length === 2
    && r.roots.some(x => isZero(sub(x, R(1)))) && r.roots.some(x => isZero(sub(x, R(2)))),
    r.roots.map(str).join(', '));

  // x² - 2 = 0 → ±√2
  r = S(R(1), R(0), R(-2));
  chk('x²-2 两根 = ±√2', r.status === 'ok' && r.roots.length === 2
    && r.roots.some(x => str(x) === '√2') && r.roots.some(x => str(x) === '-√2'),
    r.roots.map(str).join(', '));

  // 18 题：-2a² + 1 = 0 → a = ±√2/2
  r = S(R(-2), R(0), R(1));
  chk('-2a²+1 两根 = ±√2/2', r.status === 'ok' && r.roots.length === 2 && r.roots.some(x => str(x) === '√2/2'),
    r.roots.map(str).join(', '));

  // x² + 1 = 0 → 无实根
  r = S(R(1), R(0), R(1));
  chk('x²+1 无实根 → no-root', r.status === 'no-root');

  // x² - 2x + 1 = 0 → 重根 1
  r = S(R(1), R(-2), R(1));
  chk('x²-2x+1 重根 1', r.status === 'ok' && r.roots.length === 1 && isZero(sub(r.roots[0], R(1))));

  // 一次退化：2x - 3 = 0 → 3/2
  r = S(R(0), R(2), R(-3));
  chk('2x-3 = 0 → 3/2', r.status === 'ok' && r.roots.length === 1 && isZero(sub(r.roots[0], rat(F(3, 2)))));

  // 0 = 0 恒等式 —— 不是「解不出来」，是条件没有约束
  r = S(R(0), R(0), R(0));
  chk('0=0 恒等式 → always', r.status === 'always');

  // 0 = 1 矛盾
  r = S(R(0), R(0), R(1));
  chk('0=1 矛盾 → no-root', r.status === 'no-root');

  // x² - x - 1 = 0 → (1±√5)/2
  r = S(R(1), R(-1), R(-1));
  chk('x²-x-1 两根含 √5', r.status === 'ok' && r.roots.length === 2 && r.roots.some(x => str(x).includes('√5')),
    r.roots.map(str).join(', '));

  // 判别式带根号且开得出：x² - 2√2·x + 1 = 0 → √2±1
  r = S(R(1), num(F(0), F(-2), 2), R(1));
  chk('x²-2√2x+1 → √2±1', r.status === 'ok' && r.roots.length === 2
    && r.roots.some(x => str(x) === '1 + √2') && r.roots.some(x => str(x) === '-1 + √2'),
    r.roots.map(str).join(', '));

  // 判别式带根号且开不出：x² - √2·x + 1 = 0 → D = 2-4 = -2 < 0，换成 x²-√3x+1 → D=3-4<0
  //   构造一个 D = √2 的：x² - 2x + (1-√2/2)·... 太绕，直接测 sqrtExact 已经覆盖了。
}

console.log('\n═══ 五、按参数拆分 ═══');
{
  // a²b - 2ab + b = b·(a² - 2a + 1)，按 a 拆
  const a2 = P.linMul(P.PARAM('a'), P.PARAM('a'));       // a^2
  const ab = P.linMul(P.PARAM('a'), P.PARAM('b'));       // ab
  let p = P.polyMulPoly(a2, P.linToPoly(P.PARAM('b')));  // a^2 b
  p = P.polyAdd(p, P.polyScale(ab, R(-2)));              // - 2ab
  p = P.polyAdd(p, P.linToPoly(P.PARAM('b')));           // + b
  const { A, B, C } = P.polyIn(p, 'a');
  chk('按 a 拆：A = b', isZero(sub(A['b'], R(1))));
  chk('按 a 拆：B = -2b', isZero(sub(B['b'], R(-2))));
  chk('按 a 拆：C = b', isZero(sub(C['b'], R(1))));
}

console.log(`\n═══ 通过 ${ok} / 失败 ${bad} ═══`);
process.exit(bad ? 1 : 0);
