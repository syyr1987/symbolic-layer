/** 第十二批：`rat()` 类型统一 —— 有理数不再是一个单独的对象类型。
 *
 *  主人 2026-11-16 14:01：「rat() 类型统一」
 *
 *  ── 改之前是什么样 ──
 *
 *  `school_trig.js` 里有**两种**数值对象：
 *    · 有理数  `rat(3,4)`  →  `{ num: 3, den: 4 }`
 *    · 根式    `R(...)`    →  `{ terms: [{coef,k}], den }`
 *
 *  两者都有 `den` 字段，长得像。混用时 `A.terms` 是 `undefined` ——
 *  要么抛 `TypeError`（多半被上层 `catch` 吞掉），要么算出 `NaN`。
 *  **都不会报「你传错类型了」。**
 *
 *  这个坑踩了三次：
 *    · 第九批  `sub` 写成 `rAdd(A, rMul(rat(-1), B))` —— sub 永远返回 null
 *    · 第十批  幂运算的累乘子写成 `rat(1)` —— 同上，`^` 一直没生效
 *    · 第十一批 `build_fns` 的 `sqrtR` 里 `rDiv(rat(c), rat(d))` ——
 *              `sqrt('sqrt(4)')` 静默 null
 *
 *  ── 改之后 ──
 *
 *  库里只剩**一种**数值对象 `{ terms, den }`，有理数是它 `k = 1` 的特例。
 *  `ratAdd / ratSub / ratMul` 底下直接走 `rAdd / rSub / rMul`，
 *  `sqrtRat` 也改成接根式对象。
 *
 *  ── 这个测试要守住什么 ──
 *
 *  ① `rat()` 的返回值**不许**再带 `num` 字段（类型统一的直接断言）
 *  ② 有理数运算结果正确（约分、符号、分母为正）
 *  ③ 原来那三个坑现在**不炸也不静默错**
 *  ④ 上层（measure / 勾股 / 余弦）没退化
 */

import * as T from './school_trig.js';
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';
import { COMMON_BUILD_FNS as F } from './build_fns.js';

const { rat, ratAdd, ratSub, ratMul, ratEq, ratToNum, ratStr, parseRat, sqrtRat, R, rStr } = T;

let ok = 0, tot = 0;
const chk = (name, cond, extra = '') => {
  tot++;
  if (cond) ok++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ══ 一、`rat()` 的返回形态（6 条） ══ */
{
  const q = rat(3, 4);
  chk('rat(3,4) 有 terms 字段（根式对象）', Array.isArray(q?.terms), JSON.stringify(q));
  chk('rat(3,4) 没有 num 字段（不再是独立类型）', q?.num === undefined, `num=${q?.num}`);
  chk('rat(3,4).terms[0].k === 1（有理数是 k=1 的特例）', q?.terms?.[0]?.k === 1,
    JSON.stringify(q?.terms));
  chk('rat(2,4) 约分成 1/2', rStr(rat(2, 4)) === '1/2', rStr(rat(2, 4)));
  chk('rat(1,-2) 分母取正 → -1/2', rStr(rat(1, -2)) === '-1/2', rStr(rat(1, -2)));
  chk('rat(1,0) 返回 null（除零不静默）', rat(1, 0) === null, String(rat(1, 0)));
}

/* ══ 二、有理数运算走根式域（8 条） ══ */
{
  chk('ratStr(rat(3,4)) = 3/4', ratStr(rat(3, 4)) === '3/4', ratStr(rat(3, 4)));
  chk('ratAdd(1/2, 1/3) = 5/6', rStr(ratAdd(rat(1, 2), rat(1, 3))) === '5/6',
    rStr(ratAdd(rat(1, 2), rat(1, 3))));
  chk('ratSub(1/2, 1/3) = 1/6', rStr(ratSub(rat(1, 2), rat(1, 3))) === '1/6',
    rStr(ratSub(rat(1, 2), rat(1, 3))));
  chk('ratMul(2/3, 3/4) = 1/2', rStr(ratMul(rat(2, 3), rat(3, 4))) === '1/2',
    rStr(ratMul(rat(2, 3), rat(3, 4))));
  chk('ratEq(2/4, 1/2) 为真（同一数不同写法）', ratEq(rat(2, 4), rat(1, 2)) === true);
  chk('ratEq(1/2, 1/3) 为假', ratEq(rat(1, 2), rat(1, 3)) === false);
  chk('ratToNum(3/4) = 0.75', ratToNum(rat(3, 4)) === 0.75, String(ratToNum(rat(3, 4))));
  chk('rat(0) 印成 0（不是 0/1）', rStr(rat(0)) === '0', rStr(rat(0)));
}

/* ══ 三、`sqrtRat` 改成接根式对象（6 条） ══ */
{
  const S1 = [
    ['sqrtRat(25) = 5', rat(25), '5'],
    ['sqrtRat(1/4) = 1/2', rat(1, 4), '1/2'],
    ['sqrtRat(4/9) = 2/3', rat(4, 9), '2/3'],
    ['sqrtRat(2) = sqrt(2)（开不出留符号）', rat(2), 'sqrt(2)'],
    ['sqrtRat(1/3) = sqrt(3)/3（分母有理化）', rat(1, 3), 'sqrt(3)/3'],
  ];
  for (const [name, q, want] of S1) {
    const got = rStr(sqrtRat(q));
    chk(name, got === want, `got=${got}`);
  }
  chk('sqrtRat(-4) = null（负平方不开）', sqrtRat(rat(-4)) === null, String(sqrtRat(rat(-4))));
}

/* ══ 四、原来那三个坑，现在不炸也不静默错（5 条） ══ */
{
  // 坑①：第九批 `sub` 里 `rMul(rat(-1), B)`
  const p1 = rStr(T.rMul(rat(-1), R([{ coef: 1, k: 2 }])));
  chk('坑① rMul(rat(-1), √2) = -sqrt(2)（第九批 sub 那个坑）', p1 === '-sqrt(2)', p1);

  // 坑②：第十批幂运算的累乘子 `rat(1)`
  let acc = rat(1);
  for (let i = 0; i < 3; i++) acc = T.rMul(acc, rat(2));
  chk('坑② 用 rat(1) 当累乘子连乘 3 次得 8（第十批 ^ 那个坑）', rStr(acc) === '8', rStr(acc));

  // 坑③：第十一批 sqrtR 里 `rDiv(rat(c), rat(d))`
  const p3 = rStr(T.rDiv(rat(6), rat(3)));
  chk('坑③ rDiv(rat(6), rat(3)) = 2（第十一批 sqrtR 那个坑）', p3 === '2', p3);

  // 三个坑的共同形状：把 rat() 的返回值直接塞进根式函数，以前抛 TypeError
  let threw = false;
  try { T.rAdd(rat(1, 2), rat(1, 3)); } catch { threw = true; }
  chk('把 rat() 结果直接喂 rAdd 不再抛 TypeError', threw === false);

  // 反向：混算有理数和根式
  const mix = rStr(T.rAdd(rat(1), R([{ coef: 1, k: 2 }])));
  // 两项相加 rStr 会加括号，这是既有写法（`(1+sqrt(2))`），不是这一批引入的
  chk('rat(1) + √2 = (1+sqrt(2))（同一类型才能混算）', mix === '(1+sqrt(2))', mix);
}

/* ══ 五、`parseRat` 跟着统一（4 条） ══ */
{
  const a = parseRat('3/4');
  chk('parseRat("3/4") 返回根式对象（无 num 字段）', a?.num === undefined && Array.isArray(a?.terms),
    JSON.stringify(a));
  chk('parseRat("3/4") 印成 3/4', ratStr(a) === '3/4', ratStr(a));
  chk('parseRat("-2/3") 印成 -2/3', ratStr(parseRat('-2/3')) === '-2/3', ratStr(parseRat('-2/3')));
  chk('parseRat("abc") = null（不静默变 NaN）', parseRat('abc') === null, String(parseRat('abc')));
}

/* ══ 六、上层没退化（5 条） ══ */
{
  const S = createSemanticLayer().sememes;
  const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_', 'rule_']).filter((l) => !l.applies_to);
  const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

  const r1 = run('len(B,C,5)', ['len(A,B,3)', 'len(A,C,4)', 'ang_right(B,A,C)']);
  chk('勾股 len→len 仍通（类型统一没伤到饱和链）', r1.ok === true, `ok=${r1.ok} nodes=${r1.nodes}`);

  const r2 = run('len(A,B,√2)', ['sq(A,B,2)']);
  chk('sq→len 仍通，√2 留符号', r2.ok === true, `ok=${r2.ok} nodes=${r2.nodes}`);

  const r3 = run('len(P,Q,5)', ['tri(P,Q,R)', 'len(Q,R,4)', 'len(P,R,3)', 'ang(P,R,Q,90)']);
  chk('余弦定理 3,4,90° 仍交出去边', r3.ok === true, `ok=${r3.ok} nodes=${r3.nodes}`);

  chk('build 的 sqrt 仍工作（COMMON_BUILD_FNS.sqrt("25") = 5）', F.sqrt('25') === '5', F.sqrt('25'));
  chk('build 的 sqrt 开不出仍留符号（sqrt("2") = sqrt(2)）', F.sqrt('2') === 'sqrt(2)', F.sqrt('2'));
}

console.log(`\n${ok}/${tot}`);
