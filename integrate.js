/**
 * 符号积分引擎
 *
 * 核心设计：积分不靠"看对不对"，靠反验。
 *   算出 ∫f = F 之后，对 F 求导，跟 f 在多个点做数值比对。
 *   对不上就是错，不装。这是积分和微分最大的不同 ——
 *   微分永远有答案，积分可能根本没有初等原函数（e^(-x²) 就是）。
 *
 * 策略顺序（从便宜到贵）：
 *   1. 常数 / 变量 / 幂
 *   2. 逐项拆加法
 *   3. 提出常数因子
 *   4. 基本函数表 + 线性换元（f(ax+b)）
 *   5. 特殊形式（1/(1+x²) → atan，1/√(1-x²) → asin）
 *   6. 分部积分（LIATE 选 u）
 *   7. 算不出来就返回 null，绝不硬凑
 */

import {
  parse, simp, show, diff, evalAt,
  N, NF, V, ADD, MUL, POW, FN, NEG,
  F, F0, F1, fadd, fsub, fmul, fdiv, fneg, fisz, fone, fstr, isNum,
  setSememes as setCalcSememes,
} from './calculus.js';

/* ══════════ 不可初等积分：把「积不出来」拆成两种 ══════════ */

// 「积不出来」有两种，得分开说：
//   ① 被证明了没有初等原函数（刘维尔定理）—— 此路不通
//   ② 存在，但我没有对应的规则 —— 我还没走到
// 以前两种都返回 null，对用户是同一句话。可这两句的意思完全不同：
//   一句是数学的边界，一句是我的缺口。混着说就是在自欺。
//
// 判 ① 不靠猜 —— 数学上没有算法能判定「有没有初等原函数」，刘维尔定理本身就说明了这点。
//   所以只认已知的清单：每条都被证过，挂在义原库的 nonelementary_integral|不可初等积分
//   之下，带 integral_of 说明它是哪个式子的积分。清单外的一律归 ②，不假装知道。

let SEM = null;
let NONELEM = null;

/** 注入义原库。跟 calculus.js 那个 setSememes 分开 —— 这里只关心不可初等积分那张表。
 *
 *  和 calculus.js 一样收两种形状（整个库 / 只有 entries）：
 *    传整个库进来时，索引会去翻 block、version、count 这些顶层字段，
 *    不可初等积分那张表建不起来，于是所有积不出来的式子都被归成
 *    「可能只是我缺这条规则」，而分不清「数学上不可能」——
 *    那正好是这张表存在的全部意义，读错了比没有更糟。
 */
export function setSememes(s) {
  SEM = (s && s.entries && typeof s.entries === 'object') ? s.entries : s;
  NONELEM = null;
  // 验算要回代求导（diff 在 calculus.js 里），那条路也得有法则表。
  //   只注给本模块、不注给 calculus，回代就会报「缺幂函数求导法则」——
  //   而它明明刚积出来，看着像积分错了，其实是验算器没拿到库。
  setCalcSememes(SEM);
}

function nonelemIndexOf() {
  if (NONELEM) return NONELEM;
  NONELEM = new Map();
  if (SEM) {
    for (const [k, v] of Object.entries(SEM)) {
      if (!v || !v.integral_of) continue;
      for (const e of v.integral_of) {
        // 式子写成什么样都行，比的是化简后的规范形式 —— exp(-x²) 和 e^(-x²) 得算同一个。
        try { NONELEM.set(show(simp(parse(e))), k); } catch (_) { /* 写错了就跳过，不连累别的 */ }
      }
    }
  }
  return NONELEM;
}

/** 这个式子是不是已知的「不可初等积分」。是就返回它的义原 key。 */
function nonelemOf(ast) {
  try { return nonelemIndexOf().get(show(simp(ast))) || null; } catch (_) { return null; }
}

/* ══════════ 小工具 ══════════ */

const isVar = (n, v) => !!n && n.t === 'v' && n.n === v;
const isE = n => !!n && n.t === 'v' && n.n === 'e';

/** 这棵树里有没有变量 v */
function hasVar(n, v) {
  if (!n) return false;
  if (n.t === 'v') return n.n === v;
  if (n.t === 'n') return false;
  if (n.t === 'f') return hasVar(n.a, v);
  return hasVar(n.a, v) || hasVar(n.b, v);
}

/** 把乘法拆成一串因子 */
function flattenMul(n) {
  if (!n) return [];
  if (n.t === '*') return [...flattenMul(n.a), ...flattenMul(n.b)];
  return [n];
}

/** 拆出所有不含 x 的因子，返回 {c: 分数, rest: 含 x 的部分} */
function peelConst(n, v) {
  if (n.t === '*') {
    const l = peelConst(n.a, v), r = peelConst(n.b, v);
    return { c: fmul(l.c, r.c), rest: simp(MUL(l.rest, r.rest)) };
  }
  if (!hasVar(n, v)) {
    if (isNum(n)) return { c: n.v, rest: N(1) };
    return { c: F1, rest: n };   // e 这类符号常数，留在 rest 里
  }
  return { c: F1, rest: n };
}

/** 识别线性式 ax+b，不是线性的返回 null */
function linearOf(n, v) {
  if (n.t === 'v') return n.n === v ? { a: F1, b: F0 } : null;
  if (n.t === 'n') return { a: F0, b: n.v };
  if (n.t === '+') {
    const l = linearOf(n.a, v), r = linearOf(n.b, v);
    if (!l || !r) return null;
    return { a: fadd(l.a, r.a), b: fadd(l.b, r.b) };
  }
  if (n.t === '*') {
    const l = linearOf(n.a, v), r = linearOf(n.b, v);
    if (!l || !r) return null;
    if (fisz(l.a) && fisz(r.a)) return { a: F0, b: fmul(l.b, r.b) };
    if (fisz(l.a)) return { a: fmul(l.b, r.a), b: fmul(l.b, r.b) };
    if (fisz(r.a)) return { a: fmul(r.b, l.a), b: fmul(r.b, l.b) };
    return null;
  }
  return null;
}

/** 试几个常见分数，看 a/b 是不是其中某个常数。是就返回它，不是返回 null */
const CANDS = [F1, F(-1), F(2), F(-2), F(3), F(-3), F(4), F(-4), F(1, 2), F(-1, 2), F(1, 3), F(-1, 3), F(2, 3), F(3, 2)];
function ratioIfConst(a, b, v) {
  const pts = [0.7, 1.3, 2.1];
  const vals = [];
  for (const p of pts) {
    let av, bv;
    try {
      av = evalAt(a, { [v]: p, e: Math.E });
      bv = evalAt(b, { [v]: p, e: Math.E });
    } catch { return null; }
    if (!isFinite(av) || !isFinite(bv) || Math.abs(bv) < 1e-10) return null;
    vals.push(av / bv);
  }
  for (const c of CANDS) {
    const cv = c.n / c.d;
    if (vals.every(x => Math.abs(x - cv) < 1e-7 * Math.max(1, Math.abs(cv)))) return c;
  }
  return null;
}

/** 把 ax+b 还原成 AST */
function linToAst(lin, v) {
  const parts = [];
  if (!fisz(lin.a)) {
    const c = fone(lin.a) ? V(v) : MUL(NF(lin.a), V(v));
    parts.push(c);
  }
  if (!fisz(lin.b)) parts.push(NF(lin.b));
  if (!parts.length) return N(0);
  return parts.reduce((x, y) => ADD(x, y));
}

/* ══════════ 主积分 ══════════ */

function integ(n, v, depth = 0) {
  if (depth > 6) return null;
  n = simp(n);
  if (!n) return null;

  /* 1. 常数 */
  if (!hasVar(n, v)) return simp(MUL(n, V(v)));

  /* 2. 变量本身 ∫x dx = x²/2 */
  if (isVar(n, v)) return MUL(NF(F(1, 2)), POW(V(v), N(2)));

  /* 3. 逐项拆 */
  if (n.t === '+') {
    const a = integ(n.a, v, depth + 1);
    if (!a) return null;
    const b = integ(n.b, v, depth + 1);
    if (!b) return null;
    return simp(ADD(a, b));
  }

  /* 4. 提出常数因子 */
  {
    const { c, rest } = peelConst(n, v);
    if (!fone(c)) {
      const r = integ(rest, v, depth + 1);
      return r ? simp(MUL(NF(c), r)) : null;
    }
    // rest 比 n 简单（真的提出去了东西）就按 rest 走
    if (rest.t !== n.t || rest !== n) {
      if (show(rest) !== show(n)) {
        const r = integ(rest, v, depth + 1);
        if (r) return r;
      }
    }
  }

  /* 5. 幂 ∫x^p dx */
  if (n.t === '^') {
    // x^p
    if (isVar(n.a, v) && isNum(n.b)) {
      const p = n.b.v;
      if (p.d === 1 && p.n === -1) return FN('ln', V(v));        // ∫1/x = ln x
      const np = fadd(p, F1);
      if (fisz(np)) return FN('ln', V(v));
      return simp(MUL(NF(fdiv(F1, np)), POW(V(v), NF(np))));
    }
    // e^(ax+b)
    if (isE(n.a)) {
      const lin = linearOf(n.b, v);
      if (lin && !fisz(lin.a)) {
        const u = linToAst(lin, v);
        return simp(MUL(NF(fdiv(F1, lin.a)), FN('exp', u)));
      }
    }
    // (ax+b)^p
    {
      const lin = linearOf(n.a, v);
      if (lin && !fisz(lin.a) && isNum(n.b)) {
        const p = n.b.v;
        const u = linToAst(lin, v);
        if (p.d === 1 && p.n === -1) {
          return simp(MUL(NF(fdiv(F1, lin.a)), FN('ln', u)));
        }
        const np = fadd(p, F1);
        if (fisz(np)) return simp(MUL(NF(fdiv(F1, lin.a)), FN('ln', u)));
        const coef = fdiv(F1, fmul(lin.a, np));
        return simp(MUL(NF(coef), POW(u, NF(np))));
      }
    }
    // 1/(c·X) → (1/c)·(1/X)，比如 1/(2x²) = 1/2 · x^(-2)
    if (isNum(n.b) && n.b.v.d === 1 && n.b.v.n === -1) {
      const { c, rest } = peelConst(n.a, v);
      if (!fone(c) && rest !== n.a && show(rest) !== show(n.a)) {
        const r = integ(POW(rest, N(-1)), v, depth + 1);
        if (r) return simp(MUL(NF(fdiv(F1, c)), r));
      }
    }

    // 1/(1+x²) → atan x
    if (isNum(n.b) && n.b.v.d === 1 && n.b.v.n === -1) {
      const den = simp(n.a);
      // 1+x² 或 x²+1
      const onePlusX2 = (d) => {
        if (d.t !== '+') return false;
        const pair = [simp(d.a), simp(d.b)];
        return pair.some(x => isNum(x) && fone(x.v)) &&
               pair.some(x => x.t === '^' && isVar(x.a, v) && isNum(x.b) && x.b.v.n === 2 && x.b.v.d === 1);
      };
      if (onePlusX2(den)) return FN('atan', V(v));

      // 1/√(1-x²) → asin x
      //   这是 asin 的定义式反过来用。文件头注释里一直写着这条，代码里却没实现 ——
      //   正好是「缺规则」的活样本：它积不出来不是因为不可能，是我漏了。
      if (den.t === 'f' && den.n === 'sqrt') {
        const inner = simp(den.a);
        if (inner.t === '+') {
          const pair = [simp(inner.a), simp(inner.b)];
          const one = pair.some(x => isNum(x) && fone(x.v));
          const negX2 = pair.some(x => x.t === '*' && isNum(x.a) && x.a.v.n === -1 && x.a.v.d === 1
            && x.b.t === '^' && isVar(x.b.a, v) && isNum(x.b.b) && x.b.b.v.n === 2 && x.b.b.v.d === 1);
          if (one && negX2) return FN('asin', V(v));
        }
      }
    }
  }

  /* 5.5 降幂 ∫sin² / cos² */
  {
    const pr = powerReduce(n, v);
    if (pr) return pr;
  }

  /* 6. 基本函数表 + 线性换元 */
  if (n.t === 'f') {
    const lin = linearOf(n.a, v);
    if (lin && !fisz(lin.a)) {
      const u = linToAst(lin, v);
      const inv = fdiv(F1, lin.a);
      const wrap = ast => simp(MUL(NF(inv), ast));
      switch (n.n) {
        case 'sin': return wrap(NEG(FN('cos', u)));
        case 'cos': return wrap(FN('sin', u));
        case 'tan': return wrap(NEG(FN('ln', FN('cos', u))));
        case 'exp': return wrap(FN('exp', u));
        case 'sqrt': return wrap(MUL(NF(F(2, 3)), POW(u, NF(F(3, 2)))));
        case 'ln': return wrap(ADD(MUL(u, FN('ln', u)), NEG(u)));
        default: break;
      }
    }
  }

  /* 7. 换元（比分部便宜，先试） */
  if (n.t === '*') {
    const r = uSub(n, v);
    if (r) return r;
  }

  /* 8. 分部积分 */
  if (n.t === '*') {
    const r = byParts(n, v, depth);
    if (r) return r;
  }

  return null;
}

/**
 * 换元：∫ g·g' dx = g²/2
 *   ln(x)/x 就是这一型（g = ln x，g' = 1/x）。
 *   不先试这条的话，分部积分会绕回自己，白转一圈。
 */
function uSub(n, v) {
  if (n.t !== '*') return null;
  const factors = flattenMul(n);
  for (let i = 0; i < factors.length; i++) {
    const g = factors[i];
    if (!hasVar(g, v)) continue;
    const dg = simp(diff(g, v));
    if (!hasVar(dg, v)) continue;
    const rest = factors.filter((_, j) => j !== i).reduce((a, b) => MUL(a, b), N(1));
    const c = ratioIfConst(rest, dg, v);
    if (!c) continue;
    // ∫ c·g·g' dx = c·g²/2
    return simp(MUL(NF(fmul(c, F(1, 2))), POW(g, N(2))));
  }
  return null;
}

/** 降幂：∫sin²(ax+b) = (ax+b)/(2a) - sin(2ax+2b)/(4a)，cos² 同理取正 */
function powerReduce(n, v) {
  if (n.t !== '^' || !isNum(n.b)) return null;
  if (!(n.b.v.d === 1 && n.b.v.n === 2)) return null;
  if (n.a.t !== 'f' || (n.a.n !== 'sin' && n.a.n !== 'cos')) return null;
  const lin = linearOf(n.a.a, v);
  if (!lin || fisz(lin.a)) return null;

  const A = lin.a;
  const t = linToAst(lin, v);
  const t2 = linToAst({ a: fmul(A, F(2)), b: fmul(lin.b, F(2)) }, v);
  const term1 = MUL(NF(fdiv(F(1, 2), A)), t);
  const term2 = MUL(NF(fdiv(F(1, 4), A)), FN('sin', t2));
  return n.a.n === 'sin' ? simp(ADD(term1, NEG(term2))) : simp(ADD(term1, term2));
}

/** ∫u dv = uv - ∫v du，按 LIATE 顺序挑 u（对数 > 反三角 > 代数 > 三角 > 指数） */
function byParts(n, v, depth) {
  const factors = flattenMul(n);
  if (factors.length < 2) return null;

  const rank = f => {
    if (f.t === 'f') {
      if (f.n === 'ln' || f.n === 'log') return 1;
      if (f.n === 'asin' || f.n === 'acos' || f.n === 'atan') return 2;
      return 4;
    }
    if (isE(f)) return 5;
    if (f.t === '^' && isE(f.a)) return 5;
    if (f.t === 'v') return 3;
    if (f.t === '^' && f.a.t === 'v') return 3;
    return 3;
  };

  // 每个因子都试一遍当 u，按 rank 排序优先
  const idx = factors.map((f, i) => ({ i, r: rank(f) })).sort((a, b) => a.r - b.r);

  for (const { i } of idx) {
    const u = factors[i];
    const dv = factors.filter((_, j) => j !== i).reduce((x, y) => MUL(x, y));
    const V_ = integ(dv, v, depth + 1);
    if (!V_) continue;
    const du = simp(diff(u, v));
    const rem = simp(MUL(V_, du));
    // 剩下的部分不含 x 就不用再积了
    const R = hasVar(rem, v) ? integ(rem, v, depth + 1) : simp(MUL(rem, V(v)));
    if (R === null) continue;
    return simp(ADD(MUL(u, V_), NEG(R)));
  }
  return null;
}

/* ══════════ 对外接口 ══════════ */

/** 多点数值比对：f 和 g 是不是同一个函数 */
function sameNumeric(f, g, v) {
  const pts = [0.6, 1.1, 1.9, 2.7, 4.3];
  let maxErr = 0, tested = 0;
  for (const p of pts) {
    let a, b;
    try {
      a = evalAt(f, { [v]: p, e: Math.E });
      b = evalAt(g, { [v]: p, e: Math.E });
    } catch { continue; }
    if (!isFinite(a) || !isFinite(b)) continue;
    const e = Math.abs(a - b) / Math.max(1, Math.abs(a));
    maxErr = Math.max(maxErr, e);
    tested++;
  }
  return { ok: tested > 0 && maxErr < 1e-6, maxErr, tested };
}

/**
 * 求不定积分并自验。
 * @returns {{input, anti, back, ok, maxErr, reason?}}
 */
export function integrateChecked(src, v = 'x') {
  const f = simp(parse(src));
  let F = null;
  try {
    F = integ(f, v);
  } catch (e) {
    return { input: src, ok: false, reason: '内部错误：' + e.message };
  }
  if (!F) {
    // 积不出来。先问一句：是「不可能」，还是「我没找到」？
    const key = nonelemOf(f);
    if (key) {
      const n = SEM[key] || {};
      return {
        input: src,
        ok: false,
        kind: 'nonelementary',
        sem: key,
        by: 'liouville_theorem|刘维尔定理',
        reason: `积不出来，而且是被证明了的 —— 这是${n.zh || key.split('|')[1]}。${n.note || ''}`,
      };
    }
    return {
      input: src,
      ok: false,
      kind: 'missing_rule',
      reason: '积不出来。但我不知道它到底有没有初等原函数 —— 可能只是我缺这条规则，不是它不可能。',
    };
  }

  F = simp(F);
  const back = simp(diff(F, v));
  const chk = sameNumeric(f, back, v);
  return {
    input: src,
    anti: show(F),
    back: show(back),
    ok: chk.ok,
    maxErr: chk.maxErr,
  };
}

/** 只要结果 */
export function integrate(src, v = 'x') {
  const r = integrateChecked(src, v);
  return r.ok ? r.anti : null;
}

export { integ, sameNumeric, hasVar, linearOf, linToAst, peelConst };

export const CAPABILITY = {
  name: 'integration|积分',
  kind: 'symbolic',
  solver: 'integrateChecked',
  note: '符号积分。可能没有初等原函数，算不出来就返回 null，不硬凑。',
};
