// 二元一次方程组不是新东西 —— 它就是两条直线求交点。
//
//   a1x + b1y = c1
//   a2x + b2y = c2
//
// 解法不是套克莱姆法则，是消元。消元跟配方是同一套动作：
//   想办法让一个未知数消失。
//
//   ① 第一式乘 b2，第二式乘 b1      （两边同乘，等式仍成立）
//      a1b2 x + b1b2 y = c1b2
//      a2b1 x + b1b2 y = c2b1
//   ② 两式相减，y 消失              （两个等式相减，等式仍成立）
//      (a1b2 - a2b1) x = c1b2 - c2b1
//   ③ 两边同除 (a1b2 - a2b1)
//      x = (c1b2 - c2b1) / (a1b2 - a2b1)
//
// 那个分母 a1b2 - a2b1 眼熟吗？它就是两条直线方向向量的叉积：
//   直线一方向 (-b1, a1)，直线二方向 (-b2, a2)
//   叉积 = (-b1)(a2) - (a1)(-b2) = a1b2 - a2b1
//
// 所以：
//   分母 = 0  ⇔  叉积 = 0  ⇔  两条直线平行
//   平行时消元会消到「0 = 非零」（无解）或「0 = 0」（无穷多解）
//
// 「解方程组」和「求两直线交点」不是两件事，是同一个算式的两种说法。
//   这里两种算法都实现，回归里要求它们给出同一个点 —— 对不上就是有一边错了。

import * as D from './field.js';
import { intersect, P, pointStr } from './geometry_exact.js';

const { F, fStr, rat, add, sub, mul, div, neg, isZero, eq, str: dstr } = D;

const F0 = F(0), F1 = F(1);

/* ---------------- 解析 ---------------- */

/**
 * "2x+3y=7" → { a, b, c }
 * 常数项挪到右边：a1x + b1y = c1
 */
function parseLine(raw, vars = ['x', 'y']) {
  const m = String(raw).replace(/\s+/g, '').match(/^(.+?)=(.+)$/);
  if (!m) throw new Error(`「${raw}」不是一个等式`);
  const [vx, vy] = vars;

  // 解析出来的系数直接是 field 数（有理数域，n = 1），
  //   这样后面消元全程都在同一套运算里，不会在 F 和 field 之间来回倒。
  const val = (t) => {
    if (!t) return F1;
    if (t.includes('/')) { const [x, y] = t.split('/'); return F(Number(x), Number(y)); }
    if (t.includes('.')) { const [ip, fp = ''] = t.split('.'); return F(Number((ip || '0') + fp), Math.pow(10, fp.length)); }
    return F(Number(t));
  };
  const signed = (sg, v) => rat(F(sg * v.n, v.d));

  const side = (s) => {
    let a = D.ZERO, b = D.ZERO, c = D.ZERO;
    const parts = s.match(/[+-]?[^+-]+/g) || [];
    for (const p of parts) {
      const sg = p[0] === '-' ? -1 : 1;
      const body = p.replace(/^[+-]/, '');
      if (body.length > 1 && body.endsWith(vx)) { a = add(a, signed(sg, val(body.slice(0, -1)))); continue; }
      if (body === vx) { a = add(a, signed(sg, F1)); continue; }
      if (body.length > 1 && body.endsWith(vy)) { b = add(b, signed(sg, val(body.slice(0, -1)))); continue; }
      if (body === vy) { b = add(b, signed(sg, F1)); continue; }
      c = add(c, signed(sg, val(body)));
    }
    return { a, b, c };
  };

  const L = side(m[1]), R = side(m[2]);
  return { a: sub(L.a, R.a), b: sub(L.b, R.b), c: sub(R.c, L.c), raw };
}

/** 能力声明 —— 见 algebra_ops.js 里的说明。方程组层只管两个未知数、次数都是 1。 */
export const CAPABILITY = {
  name: 'linear_system|二元一次方程组',
  kind: 'system',
  unknowns: 2,
  degree: 1,
  solver: 'solveSystem',
};

/** 这个模块用到的概念 —— 见 algebra_ops.js 里的说明 */
export const CONCEPTS = ['消元', '代入', '方程组', '平行', '交点', '叉积', '二元一次方程组'];

export function parseSystem(eq1, eq2, vars = ['x', 'y']) {
  return { e1: parseLine(eq1, vars), e2: parseLine(eq2, vars), vars };
}

/* ---------------- 解：消元 ---------------- */

/**
 * 解二元一次方程组。消元，不套公式。
 * 返回 { ok, x, y, steps } 或 { ok:false, reason, steps }
 */
export function solveSystem(eq1, eq2, vars = ['x', 'y']) {
  const { e1, e2 } = parseSystem(eq1, eq2, vars);
  const [vx, vy] = vars;
  const { a: a1, b: b1, c: c1 } = e1;
  const { a: a2, b: b2, c: c2 } = e2;
  const steps = [];

  const lineStr = (a, b, c) => {
    const t = (coef, sym) => {
      if (isZero(coef)) return '';
      const negv = coef.a.n < 0;
      const abs = F(Math.abs(coef.a.n), coef.a.d);
      const s = abs.n === 1 && abs.d === 1 ? '' : fStr(abs);
      return (negv ? '-' : '+') + s + sym;
    };
    let out = t(a, vx) + t(b, vy);
    if (out.startsWith('+')) out = out.slice(1);
    if (isZero(c)) return out + ' = 0';
    return out + ' = ' + dstr(c);
  };

  // ① 选消哪个未知数。
  //    优先挑「系数本来就一样」的那个 —— 那样一步都不用乘，直接相减。
  //    都不一样的，挑乘数绝对值小的那个，少算一点。
  const cost = (u, v) => Math.abs((u.a.n / u.a.d) * (v.a.n / v.a.d));
  let target;
  if (eq(a1, a2)) target = vx;
  else if (eq(b1, b2)) target = vy;
  else target = cost(a1, a2) <= cost(b1, b2) ? vx : vy;

  const killX = target === vx;
  const p1 = killX ? a1 : b1, p2 = killX ? a2 : b2;   // 要消掉的那个未知数的系数
  const q1 = killX ? b1 : a1, q2 = killX ? b2 : a2;   // 留下来的那个未知数的系数
  const keep = killX ? vy : vx;

  const m1 = p2, m2 = p1;

  if (!(m1.a.n === 1 && m1.a.d === 1)) {
    steps.push({
      why: `第一式两边同乘 ${dstr(m1)}`,
      rule: '两边同乘一个非零数，等式仍成立',
      expr: `${lineStr(a1, b1, c1)}  →  ${lineStr(mul(a1, m1), mul(b1, m1), mul(c1, m1))}`,
    });
  }
  if (!(m2.a.n === 1 && m2.a.d === 1)) {
    steps.push({
      why: `第二式两边同乘 ${dstr(m2)}`,
      rule: '两边同乘一个非零数，等式仍成立',
      expr: `${lineStr(a2, b2, c2)}  →  ${lineStr(mul(a2, m2), mul(b2, m2), mul(c2, m2))}`,
    });
  }

  const A1 = mul(a1, m1), B1 = mul(b1, m1), C1 = mul(c1, m1);
  const A2 = mul(a2, m2), B2 = mul(b2, m2), C2 = mul(c2, m2);

  // 减负数写成减括号，别让人读「-12 - -2」
  const minus = (x, y) => `(${dstr(x)} - ${y.a.n < 0 ? `(${dstr(y)})` : dstr(y)})`;

  steps.push({
    why: `两式相减，${target} 的系数一样了，减掉就没了`,
    rule: '两个等式相减，等式仍成立',
    // 消掉的是 target，留下来的是 keep —— 所以系数要用 keep 那一组
    expr: (() => {
      const kk = killX ? sub(B1, B2) : sub(A1, A2);
      const lhs = `${minus(killX ? B1 : A1, killX ? B2 : A2)}${keep} = ${dstr(sub(C1, C2))}`;
      // 差算出来了就直接给结果，别让人自己去减 (2 - 2)
      return isZero(kk) ? `${lhs}  即  0·${keep} = ${dstr(sub(C1, C2))}` : `${lhs}  即  ${dstr(kk)}${keep} = ${dstr(sub(C1, C2))}`;
    })(),
  });

  const K = killX ? sub(B1, B2) : sub(A1, A2);
  const C = sub(C1, C2);

  if (isZero(K)) {
    // 消完那个未知数也没了 —— 两条直线平行。剩下的常数项决定是「无解」还是「无穷多解」
    const sameLine = isZero(C);
    return {
      ok: false,
      reason: sameLine
        ? '消元后两边都变成 0 —— 两个方程说的是同一条直线，线上任何点都是解'
        : `消元后变成 0 = ${dstr(C)}，这是矛盾的 —— 两条直线平行，没有交点`,
      steps,
      determinant: F0,
    };
  }

  const keepVal = div(C, K);
  steps.push({
    why: `两边同除 ${dstr(K)}`,
    rule: '两边同除一个非零数，等式仍成立',
    expr: `${dstr(K)}${keep} = ${dstr(C)}  →  ${keep} = ${dstr(keepVal)}`,
  });

  // ② 代回去求另一个 —— 代回原式比再消一次省事，也更容易验算
  // a1·x + b1·y = c1
  //   已知 y 求 x  →  x = (c1 - b1·y) / a1     ← 减的是 b1·y，除的是 a1
  //   已知 x 求 y  →  y = (c1 - a1·x) / b1
  const other = killX
    ? solveOther(b1, a1, c1, keepVal)   // 消了 x，已知 y，求 x
    : solveOther(a1, b1, c1, keepVal);  // 消了 y，已知 x，求 y

  steps.push({
    why: `把 ${keep} = ${dstr(keepVal)} 代回第一式`,
    rule: '解出来的值代回原等式，等式仍成立',
    expr: `${lineStr(a1, b1, c1)}  →  ${killX ? vx : vy} = ${dstr(other)}`,
  });

  const x = killX ? other : keepVal;
  const y = killX ? keepVal : other;
  return { ok: true, x, y, steps, determinant: K };
}

/** 已知一个未知数，求另一个：coefA·known + coefB·unknown = c */
function solveOther(coefKnown, coefUnknown, c, knownVal) {
  if (isZero(coefUnknown)) return D.ZERO;
  return div(sub(c, mul(coefKnown, knownVal)), coefUnknown);
}

/* ---------------- 和几何对照 ---------------- */

/**
 * 把 a·x + b·y = c 变成几何层的两点式。
 *   方向向量是 (-b, a)，随便找一个点就能定直线。
 */
export function lineToPoints(L) {
  const { a, b, c } = L;
  let base;
  if (!isZero(a)) base = [div(c, a), D.ZERO];       // y = 0 → x = c/a
  else if (!isZero(b)) base = [D.ZERO, div(c, b)];  // x = 0 → y = c/b
  else throw new Error('这不是一条直线');
  const dir = [neg(b), a];
  const second = [add(base[0], dir[0]), add(base[1], dir[1])];
  return [base, second];
}

/**
 * 用几何层的 intersect 解同一个方程组。
 * 两条路算出来必须是同一个点 —— 对不上就是有一边错了。
 */
export function solveByGeometry(eq1, eq2, vars = ['x', 'y']) {
  const { e1, e2 } = parseSystem(eq1, eq2, vars);
  const [p1, p2] = lineToPoints(e1);
  const [p3, p4] = lineToPoints(e2);
  return intersect(p1, p2, p3, p4);
}

/* ---------------- 说给人听 ---------------- */

export function explainSystem(eq1, eq2, vars = ['x', 'y']) {
  const r = solveSystem(eq1, eq2, vars);
  const [vx, vy] = vars;
  const out = ['', `  ${eq1}`, `  ${eq2}`, ''];
  for (const s of r.steps) {
    out.push(`  ${s.why}（${s.rule}）`);
    out.push(`    ${s.expr}`);
  }
  out.push('');
  if (!r.ok) {
    out.push(`  ${r.reason}`);
  } else {
    out.push(`  ${vx} = ${dstr(r.x)},  ${vy} = ${dstr(r.y)}`);
    const g = solveByGeometry(eq1, eq2, vars);
    if (g.ok) out.push(`  几何层求交点：${pointStr(g.p)}${eq(g.p[0], r.x) && eq(g.p[1], r.y) ? ' —— 对上了' : ' —— 对不上，有一边错了'}`);
  }
  return out.join('\n');
}
