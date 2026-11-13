// 求根公式不是知识，是配方的结果。
//
//   x = (-b ± √(b²-4ac)) / 2a
//
// 这条公式背下来能做题，可它为什么长这样，背的人是不知道的。
// 真正在用的只有两条规则：
//   ① 等式两边同做一件事，等式仍成立   ← 上一轮已经有
//   ② 开方是乘方的逆                    ← 这一轮补的
//
// 配方法干的事很朴素：把「x² 和 x 混在一起」拆开，
//   变成「(x + 某数)² = 某数」—— 平方项单独一边，然后开方。
//
//   x² - 5x + 6 = 0
//     两边同减 6          →  x² - 5x = -6
//     两边同加 (5/2)²     →  (x - 5/2)² = 1/4
//     两边开方            →  x - 5/2 = ±1/2
//     两边同加 5/2        →  x = 5/2 ± 1/2 = 3 或 2
//
// 开方本身也是「反过来问」：除法问「乘多少等于我」，开方问「平方等于我的是谁」。
//   减法是加法的逆，除法是乘法的逆，开方是乘方的逆 —— 三层逆，一个套路。

import { F, fStr } from './algebra_ops.js';

const F0 = F(0), F1 = F(1), F2 = F(2), F4 = F(4);
const addF = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const subF = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const mulF = (a, b) => F(a.n * b.n, a.d * b.d);
const divF = (a, b) => (b.n === 0 ? (() => { throw new Error('不能除以 0'); })() : F(a.n * b.d, a.d * b.n));
const negF = a => F(-a.n, a.d);
const isZero = a => a.n === 0;
const absF = a => F(Math.abs(a.n), a.d);

/* ---------------- 开方：乘方的逆 ---------------- */

/** 整数平方根。不是完全平方就返回 null —— 这是「开不尽」，不是「算不出来」 */
/** 能力声明 —— 见 algebra_ops.js 里的说明。二次层只管一个未知数、二次。 */
export const CAPABILITY = {
  name: 'quadratic_equation|一元二次方程',
  kind: 'single',
  unknowns: 1,
  degree: 2,
  solver: 'solveQuadratic',
};

/** 这个模块用到的概念 —— 见 algebra_ops.js 里的说明 */
export const CONCEPTS = ['配方', '完全平方', '判别式', '开方', '乘方', '方根', '一元二次方程'];

export function intSqrt(n) {
  if (n < 0) return null;
  if (n === 0) return 0;
  let lo = 0, hi = n;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    const sq = mid * mid;
    if (sq === n) return mid;
    if (sq < n) lo = mid + 1; else hi = mid - 1;
  }
  return null;
}

// 同一套算法原来在这里、field.js、school_solid.js、school_trig.js 各写了一份。
//   统一到 exact_num.js，这里起个别名让本文件原有的调用不用改。
import { squareFree as simplifyRad } from './exact_num.js';
// 注意这里要写 simplifyRad 不能写 squareFree —— 导入时已经改名了，
//   原名字不在本模块作用域里。写成 export { squareFree as simplifyRad }
//   会在链接期报 "Export 'squareFree' is not defined in module"，
//   而且这个错要等真有人 import 这个模块才暴露，回归不覆盖它就抓不到。
export { simplifyRad };

/**
 * 有理数开方。
 *   开得尽 → 返回有理数（√(9/4) = 3/2）
 *   开不尽 → 返回 { coef, inner }，表示 coef·√inner（√8 → 2√2）
 * 开不尽不是失败 —— 是十进制的分数写不下它，根号才是它的准确写法。
 */
export function sqrtF(v) {
  if (v.n < 0) return null;
  const rn = intSqrt(v.n);
  const rd = intSqrt(v.d);
  if (rn !== null && rd !== null) return { kind: 'rat', v: F(rn, rd) };
  // 分子分母分开开，再把平方因子提出来
  const sn = simplifyRad(v.n);
  const sd = simplifyRad(v.d);
  // √(n/d) = √n/√d = (out_n√inner_n)/(out_d√inner_d) = (out_n·√(inner_n·inner_d))/(out_d·inner_d)
  const inner = sn.inner * sd.inner;
  const coef = F(sn.out, sd.out * sd.inner);
  const s2 = simplifyRad(inner);
  return { kind: 'rad', coef: mulF(coef, F(s2.out)), inner: s2.inner };
}

/** 根式写成人话：3、-1、√2、2√3、(√5)/2 */
export function rootStr(r) {
  if (r.kind === 'rat') return fStr(r.v);
  const { coef, inner } = r;
  const one = coef.d === 1 && coef.n === 1;
  const negOne = coef.d === 1 && coef.n === -1;
  const body = inner === 1 ? '' : `√${inner}`;
  if (inner === 1) return fStr(coef);
  if (one) return body;
  if (negOne) return `-${body}`;
  if (coef.d === 1) return `${coef.n}${body}`;
  // 分子是 1 就别写成 (1√2)/2 —— 分母直接跟在根号后面
  if (coef.n === 1) return `${body}/${coef.d}`;
  return `(${coef.n}${body})/${coef.d}`;
}

/* ---------------- 解析 ---------------- */

const SUP = ['', '', '²', '³'];

/** 一边的多项式 → { a, b, c }（x²、x、常数） */
function parsePoly(raw, v) {
  const s = raw.replace(/\s+/g, '');
  let a = F0, b = F0, c = F0;
  if (!s) return { a, b, c };
  const parts = s.match(/[+-]?[^+-]+/g) || [];
  for (const p of parts) {
    const sg = p[0] === '-' ? -1 : 1;
    const body = p.replace(/^[+-]/, '');
    const num = t => {
      if (!t) return F1;
      if (t.includes('/')) { const [x, y] = t.split('/'); return F(Number(x), Number(y)); }
      if (t.includes('.')) { const [ip, fp = ''] = t.split('.'); return F(Number((ip || '0') + fp), Math.pow(10, fp.length)); }
      return F(Number(t));
    };
    // x² 要在 x 之前判，否则 x² 会被当成 x
    const m2 = body.match(new RegExp(`^([-\\d./]*)${v}(?:²|\\^2)$`));
    if (m2) { a = addF(a, mulF(F(sg), num(m2[1]))); continue; }
    const m1 = body.match(new RegExp(`^([-\\d./]*)${v}$`));
    if (m1) { b = addF(b, mulF(F(sg), num(m1[1]))); continue; }
    c = addF(c, mulF(F(sg), num(body)));
  }
  return { a, b, c };
}

/** "x²-5x+6=0" → { a, b, c, v } */
export function parseQuadratic(eq, v = 'x') {
  const m = String(eq).replace(/\s+/g, '').match(/^(.+?)=(.+)$/);
  if (!m) throw new Error(`「${eq}」不是一个等式`);
  const L = parsePoly(m[1], v), R = parsePoly(m[2], v);
  return { a: subF(L.a, R.a), b: subF(L.b, R.b), c: subF(L.c, R.c), v };
}

/* ---------------- 解：配方 ---------------- */

/**
 * 解 ax² + bx + c = 0。
 * 不套求根公式 —— 一步一步配：
 *   除以 a → 减 c/a → 加 (b/2a)² → 开方 → 加 -b/2a
 * 每一步都说清用了哪条规则。
 */
export function solveQuadratic(eq, v = 'x') {
  const { a, b, c } = parseQuadratic(eq, v);
  const steps = [];
  if (isZero(a)) {
    return { ok: false, reason: '这不是二次方程 —— x² 的系数是 0，它是一次的', steps };
  }

  // ① 除以 a：把 x² 的系数变成 1
  let A = a, B = b, C = c;
  if (!(a.n === 1 && a.d === 1)) {
    steps.push({
      why: `两边同除 ${fStr(a)}`,
      rule: '两边同除一个非零数，等式仍成立',
      expr: `${polyStr(a, b, c, v)} = 0  →  ${polyStr(F1, divF(b, a), divF(c, a), v)} = 0`,
    });
    A = F1; B = divF(b, a); C = divF(c, a);
  }

  // ② 减 C：常数项挪到右边
  if (!isZero(C)) {
    steps.push({
      why: moveWord(C),
      rule: '两边同做一件事，等式仍成立',
      expr: `${polyStr(A, B, C, v)} = 0  →  ${polyStr(A, B, F0, v)} = ${fStr(negF(C))}`,
    });
    C = F0;
    const right = negF(divF(c, a));
    C = right;  // 右边就是 -c/a
  }

  // ③ 加 (B/2)²：把左边配成完全平方
  const half = divF(B, F2);
  const halfSq = mulF(half, half);
  const rightBefore = isZero(c) ? F0 : negF(divF(c, a));
  const rightAfter = addF(rightBefore, halfSq);
  if (!isZero(halfSq)) {
    steps.push({
      why: `两边同加 (${fStr(absF(half))})² = ${fStr(halfSq)}，把左边配成完全平方`,
      rule: '两边同加，等式仍成立',
      expr: `${polyStr(A, B, F0, v)} = ${fStr(rightBefore)}  →  (${binom(v, half)})² = ${fStr(rightAfter)}`,
    });
  } else {
    steps.push({
      why: 'x 的系数是 0，左边本来就是完全平方',
      rule: '无需操作',
      expr: `(${v})² = ${fStr(rightAfter)}`,
    });
  }

  // ④ 开方。右边是负的就没有实根 —— 平方不可能是负的，这不是「算不出」，是不存在
  if (rightAfter.n < 0) {
    return {
      ok: false,
      reason: `配方后右边是 ${fStr(rightAfter)}，是负数。任何数的平方都不会是负数，所以没有实数解`,
      steps,
      discriminant: subF(mulF(b, b), mulF(F4, mulF(a, c))),
    };
  }

  const sq = sqrtF(rightAfter);
  steps.push({
    why: `两边开方（右边 = ${fStr(rightAfter)}，开出来是 ${rootStr(sq)}）`,
    rule: '开方是乘方的逆 —— 反过来问「谁的平方等于我」',
    expr: `(${binom(v, half)})² = ${fStr(rightAfter)}  →  ${binom(v, half)} = ±${rootStr(sq)}`,
  });

  // ⑤ 减 half：孤立 x
  const negHalf = negF(half);
  const p = negHalf;

  // 开得尽就直接算出两个数 —— 「x = 5/2 ± 1/2」不是最终答案，3 和 2 才是。
  //   开不尽才保留根号，因为那两个数在有理数里根本写不出来。
  let roots;
  if (sq.kind === 'rat') {
    roots = [
      { p: addF(p, sq.v), q: F0, r: null, which: '+' },
      { p: subF(p, sq.v), q: F0, r: null, which: '−' },
    ];
  } else {
    roots = [
      { p, q: sq.coef, r: sq.inner, which: '+' },
      { p, q: negF(sq.coef), r: sq.inner, which: '−' },
    ];
  }

  steps.push({
    why: isZero(half) ? 'x 的系数是 0，不用再减' : moveWord(half),
    rule: isZero(half) ? '无需操作' : '两边同做一件事，等式仍成立',
    expr: isZero(sq.kind === 'rat' ? sq.v : sq.coef)
      ? `${v} = ${fStr(p)}`
      : isZero(p)
        ? `${v} = ±${rootStr(sq)}${sq.kind === 'rat' ? `  =  ${roots.map(r => fStr(r.p)).join(' 或 ')}` : ''}`
        : `${v} = ${fStr(p)} ± ${rootStr(sq)}${sq.kind === 'rat' ? `  =  ${roots.map(r => fStr(r.p)).join(' 或 ')}` : ''}`,
  });

  return {
    ok: true,
    roots,
    steps,
    discriminant: subF(mulF(b, b), mulF(F4, mulF(a, c))),
    degenerate: rightAfter.n === 0,
  };
}

function polyStr(a, b, c, v) {
  const parts = [];
  // 符号要自己带：第一项带负号，后面每项都带 + 或 -。
  //   漏了这一步，「x²+2x」会印成「x²2x」—— 一个加号没了，式子就读错了。
  // 只有 x² 和 x 的系数 1 能省 —— 常数项的 1 省了，式子就变成「x²+2x+」。
  const term = (coef, sym, omitOne = true) => {
    if (isZero(coef)) return;
    const neg = coef.n < 0;
    const av = F(Math.abs(coef.n), coef.d);
    const s = omitOne && av.d === 1 && av.n === 1 ? '' : fStr(av);
    parts.push((parts.length === 0 ? (neg ? '-' : '') : (neg ? '-' : '+')) + s + sym);
  };
  term(a, v + '²');
  term(b, v);
  term(c, '', false);
  return parts.join('') || '0';
}

/** 「同减 v」—— v 是负数就说「同加」，别让人读「减负五」 */
const moveWord = v => (v.n < 0 ? `两边同加 ${fStr(negF(v))}` : `两边同减 ${fStr(v)}`);

/** 括号里的小数：x + (-5/2) 要写成 x - 5/2 */
const pmWord = v => (isZero(v) ? '' : v.n < 0 ? `- ${fStr(negF(v))}` : `+ ${fStr(v)}`);

/** x + 某数 —— 某数是 0 就不带尾巴，别印「(x + 0)²」 */
const binom = (x, k) => (isZero(k) ? x : `${x} ${pmWord(k)}`);

/** 一个根写成人话 */
export function rootText(rt) {
  const { p, q, r } = rt;
  if (r === null) return fStr(p);
  const head = fStr(p);
  if (isZero(q)) return head;
  const s = q.n === 1 && q.d === 1 ? '' : q.n === -1 && q.d === 1 ? '-' : q.d === 1 ? String(q.n) : `(${q.n}/${q.d})`;
  const body = `${s}√${r}`;
  if (isZero(p)) return body;
  return q.n < 0 ? `${head} - ${body.replace('-', '')}` : `${head} + ${body}`;
}

/** 把根代回去，看两边是不是 0 */
export function verifyQuadratic(eq, rt, v = 'x') {
  const { a, b, c } = parseQuadratic(eq, v);
  // x = p + q√r，代进 ax²+bx+c 要能算 —— 只在 r 为 null 时做数值验算
  if (rt.r !== null) return { ok: null, why: '含根号的根，代数验算需要根式运算，这里不展开' };
  const x = rt.p;
  const val = addF(addF(mulF(a, mulF(x, x)), mulF(b, x)), c);
  return { ok: isZero(val), val };
}

/* ---------------- 说给人听 ---------------- */

export function explainQuadratic(eq, v = 'x') {
  const r = solveQuadratic(eq, v);
  const out = [eq, ''];
  for (const s of r.steps) {
    out.push(`  ${s.why}（${s.rule}）`);
    out.push(`    ${s.expr}`);
  }
  out.push('');
  if (!r.ok) {
    out.push(`  ${r.reason}`);
    return out.join('\n');
  }
  const txt = r.roots.map(rootText);
  const same = txt[0] === txt[1];
  out.push(`  ${v} = ${same ? txt[0] : txt.join('  或  ')}${same ? '（两个根一样，叫重根）' : ''}`);
  const vs = r.roots.map(rt => verifyQuadratic(eq, rt)).filter(x => x.ok !== null);
  if (vs.length) out.push(`  代回去：${vs.map(x => fStr(x.val)).join(' / ')}${vs.every(x => x.ok) ? '，都是 0' : '，有不为 0 的 —— 解错了'}`);
  return out.join('\n');
}
