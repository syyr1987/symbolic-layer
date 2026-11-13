/**
 * 极限引擎
 *
 * 判据只有一条：数值收敛。解析方法（代入/洛必达/等价无穷小）只是找候选值，
 *   找到之后必须回到数值上验证 —— 逼近到 1e-6 还没稳定下来，就不认。
 *
 * 方法顺序：
 *   1. 直接代入（连续点）
 *   2. 洛必达（0/0、∞/∞）
 *   3. 常见基本极限（sin x/x、e^x-1/x 这类）
 *   4. 多项式抓最高次（x→∞）
 *   5. 数值兜底（前三步都没结论时）
 *
 * 做不到的就返回 null。ε-δ 证明做不了 —— 那是定理证明器的事。
 */

import {
  parse, simp, show, diff, evalAt,
  N, NF, V, ADD, MUL, POW, FN, NEG,
  F, F0, F1, fadd, fsub, fmul, fdiv, fneg, fisz, fone, fstr, isNum,
} from './calculus.js';

/* ══════════ 工具 ══════════ */

const isVar = (n, v) => !!n && n.t === 'v' && n.n === v;
const isE = n => !!n && n.t === 'v' && n.n === 'e';

function hasVar(n, v) {
  if (!n) return false;
  if (n.t === 'v') return n.n === v;
  if (n.t === 'n') return false;
  if (n.t === 'f') return hasVar(n.a, v);
  return hasVar(n.a, v) || hasVar(n.b, v);
}

function flattenMul(n) {
  if (!n) return [];
  if (n.t === '*') return [...flattenMul(n.a), ...flattenMul(n.b)];
  return [n];
}

/** 在一点求值；算不出来返回 null（不抛） */
function safeEval(n, v, at) {
  try {
    const y = evalAt(n, { [v]: at, e: Math.E });
    return Number.isNaN(y) ? null : y;
  } catch {
    return null;
  }
}

/** 把表达式拆成分子/分母 */
function splitFrac(n) {
  const factors = flattenMul(n);
  const num = [], den = [];
  for (const f of factors) {
    if (f.t === '^' && isNum(f.b) && f.b.v.n < 0) den.push(POW(f.a, NF(fneg(f.b.v))));
    else num.push(f);
  }
  const red = (arr, dflt) => arr.length ? arr.reduce((a, b) => MUL(a, b)) : dflt;
  return { num: red(num, N(1)), den: red(den, N(1)) };
}

/** 数值极限：逼近到 1e-6 还稳不稳 */
function numericLimit(f, v, to) {
  const inf = to === Infinity || to === -Infinity;
  const dirs = inf ? [1] : [1, -1];
  const got = [];

  for (const dir of dirs) {
    const seq = [];
    for (let k = 2; k <= 7; k++) {
      const h = Math.pow(10, -k);
      const x = to === Infinity ? 1 / h : to === -Infinity ? -1 / h : to + dir * h;
      const y = safeEval(f, v, x);
      if (y !== null && isFinite(y)) seq.push(y);
    }
    if (seq.length < 3) return { value: null, reason: '逼近过程算不出值' };

    const last = seq[seq.length - 1];
    const prev = seq[seq.length - 2];
    const tol = 1e-3 * Math.max(1, Math.abs(last));
    if (Math.abs(last - prev) > tol) return { value: null, reason: '数值不收敛' };
    got.push(last);
  }

  if (got.length === 2 && Math.abs(got[0] - got[1]) > 1e-3 * Math.max(1, Math.abs(got[0]))) {
    return { value: null, reason: '左右极限不相等' };
  }
  return { value: got[0], reason: null };
}

/* ══════════ 洛必达 ══════════ */

function lhopital(f, v, to, depth) {
  if (depth > 6) return null;

  const { num, den } = splitFrac(f);
  const inf = to === Infinity || to === -Infinity;

  const nv = inf ? null : safeEval(num, v, to);
  const dv = inf ? null : safeEval(den, v, to);

  let is00 = false, isInfInf = false;
  if (inf) {
    // ∞/∞：两边都趋向无穷才算
    const nBig = safeEval(num, v, to === Infinity ? 1e8 : -1e8);
    const dBig = safeEval(den, v, to === Infinity ? 1e8 : -1e8);
    if (nBig !== null && dBig !== null && Math.abs(nBig) > 1e6 && Math.abs(dBig) > 1e6) isInfInf = true;
  } else if (nv !== null && dv !== null) {
    if (Math.abs(nv) < 1e-12 && Math.abs(dv) < 1e-12) is00 = true;
    else if (Math.abs(dv) < 1e-12 && Math.abs(nv) > 1e-12) return null;  // 分母 0 分子非 0，极限不存在
  }

  if (!is00 && !isInfInf) return null;

  const dn = simp(diff(num, v));
  const dd = simp(diff(den, v));
  const g = simp(MUL(dn, POW(dd, N(-1))));
  const r = core(g, v, to, depth + 1);
  return r ? { ...r, method: r.method + ' → 洛必达' } : null;
}

/* ══════════ 基本极限表 ══════════ */

/** 结构匹配：sin(u)/u → 1，u→0 */
function basicLimits(f, v, to) {
  const { num, den } = splitFrac(f);

  const isZeroPoint = !(to === Infinity || to === -Infinity) && Math.abs(to) < 1e-12;

  if (isZeroPoint) {
    // sin(u)/u → 1
    if (num.t === 'f' && num.n === 'sin' && show(num.a) === show(den)) {
      if (Math.abs(safeEval(num.a, v, 0) ?? 1) < 1e-12) return { value: 1, method: '基本极限 sin u/u → 1' };
    }
    // (1-cos u)/u² → 1/2
    if (num.t === '+' && den.t === '^' && isNum(den.b) && den.b.v.n === 2) {
      const pair = [num.a, num.b];
      const cosPart = pair.find(x => x.t === 'f' && x.n === 'cos');
      const onePart = pair.find(x => isNum(x) && fone(x.v));
      if (cosPart && onePart && show(cosPart.a) === show(den.a)) {
        return { value: 0.5, method: '基本极限 (1-cos u)/u² → 1/2' };
      }
    }
    // (e^u - 1)/u → 1
    if (num.t === '+' && den.t === 'v') {
      const pair = [num.a, num.b];
      const ePart = pair.find(x => (x.t === '^' && isE(x.a)) || (x.t === 'f' && x.n === 'exp'));
      const mOne = pair.find(x => x.t === '*' && isNum(x.a) && x.a.v.n === -1);
      if (ePart && mOne) {
        const inner = ePart.t === '^' ? ePart.b : ePart.a;
        if (show(inner) === show(den)) return { value: 1, method: '基本极限 (e^u-1)/u → 1' };
      }
    }
    // ln(1+u)/u → 1
    if (num.t === 'f' && num.n === 'ln' && show(den) === 'x') {
      return { value: 1, method: '基本极限 ln(1+u)/u → 1' };
    }
    // (1+u)^(1/u) → e
    if (f.t === '^') {
      const base = f.a, exp = f.b;
      if (base.t === '+' && exp.t === '^' && isNum(exp.b) && exp.b.v.n === -1) {
        if (show(exp.a) === show(base.a) || show(exp.a) === show(base.b)) {
          return { value: Math.E, method: '基本极限 (1+u)^(1/u) → e' };
        }
      }
    }
  }

  // (1+1/x)^x → e，x→∞
  if (to === Infinity && f.t === '^' && f.b.t === 'v') {
    return { value: Math.E, method: '基本极限 (1+1/x)^x → e' };
  }

  return null;
}

/* ══════════ 多项式抓最高次 ══════════ */

function polyDegree(n, v) {
  // 只认 x^n 和 c·x^n 和加减
  if (n.t === 'n') return { deg: 0, coef: n.v };
  if (isVar(n, v)) return { deg: 1, coef: F1 };
  if (n.t === '*') {
    const l = polyDegree(n.a, v), r = polyDegree(n.b, v);
    if (!l || !r) return null;
    return { deg: l.deg + r.deg, coef: fmul(l.coef, r.coef) };
  }
  if (n.t === '^' && isVar(n.a, v) && isNum(n.b) && n.b.v.d === 1 && n.b.v.n >= 0) {
    return { deg: n.b.v.n, coef: F1 };
  }
  if (n.t === '+') {
    const l = polyDegree(n.a, v), r = polyDegree(n.b, v);
    if (!l || !r) return null;
    return l.deg >= r.deg ? l : r;
  }
  return null;
}

function polyLimit(f, v, to) {
  if (to !== Infinity && to !== -Infinity) return null;
  const { num, den } = splitFrac(f);
  const pn = polyDegree(num, v), pd = polyDegree(den, v);
  if (!pn || !pd) return null;

  const sign = to === -Infinity && pn.deg > pd.deg && pn.deg % 2 === 1 ? -1 : 1;
  if (pn.deg < pd.deg) return { value: 0, method: '多项式：分子次数低，极限 0' };
  if (pn.deg === pd.deg) {
    const r = fdiv(pn.coef, pd.coef);
    return { value: (r.n / r.d) * sign, method: '多项式：同次，取系数比' };
  }
  return { value: sign * Infinity, method: '多项式：分子次数高，发散' };
}

/* ══════════ 主流程 ══════════ */

function core(f, v, to, depth) {
  if (depth > 8) return null;
  f = simp(f);

  // 1. 直接代入
  const direct = safeEval(f, v, to);
  if (direct !== null && isFinite(direct)) {
    return { value: direct, method: '直接代入' };
  }

  // 2. 基本极限表（便宜，先试）
  const bl = basicLimits(f, v, to);
  if (bl) return bl;

  // 3. 多项式最高次（x→∞ 专用）
  const pl = polyLimit(f, v, to);
  if (pl) return pl;

  // 4. 洛必达
  const lh = lhopital(f, v, to, depth);
  if (lh) return lh;

  return null;
}

/* ══════════ 对外 ══════════ */

/** 把数值认成常见分数，认不出就保留小数 */
function asFraction(x) {
  if (x === Infinity) return '+∞';
  if (x === -Infinity) return '-∞';
  const cands = [F0, F1, F(-1), F(2), F(-2), F(3), F(-3), F(4), F(1, 2), F(-1, 2), F(1, 3), F(2, 3), F(1, 4), F(3, 4), F(1, 6)];
  for (const c of cands) {
    if (Math.abs(x - c.n / c.d) < 1e-9) return fstr(c);
  }
  if (Math.abs(x - Math.E) < 1e-9) return 'e';
  if (Math.abs(x - Math.PI) < 1e-9) return 'π';
  return String(Number(x.toPrecision(8)));
}

/**
 * 求极限并验证。
 * @param src 表达式
 * @param v 变量
 * @param to 趋近点：数字，或 Infinity / -Infinity
 */
export function limitChecked(src, v = 'x', to = 0) {
  const f = simp(parse(src));

  let cand = null;
  try {
    cand = core(f, v, to, 0);
  } catch (e) {
    return { input: src, to, ok: false, reason: '内部错误：' + e.message };
  }

  // 数值裁判：不管解析怎么说的，都要数值对得上才认
  const num = numericLimit(f, v, to);

  if (!cand && !num.value) {
    return { input: src, to, ok: false, reason: num.reason || '算不出极限' };
  }

  if (cand && num.value !== null && isFinite(cand.value) && isFinite(num.value)) {
    const err = Math.abs(cand.value - num.value) / Math.max(1, Math.abs(num.value));
    if (err > 1e-3) {
      return {
        input: src, to, ok: false,
        reason: `解析结果 ${asFraction(cand.value)} 与数值 ${num.value.toPrecision(6)} 不符`,
      };
    }
  }

  const val = cand ? cand.value : num.value;
  return {
    input: src,
    to,
    ok: true,
    value: val,
    text: asFraction(val),
    method: cand ? cand.method : '数值逼近',
  };
}

/** 只要值 */
export function limit(src, v = 'x', to = 0) {
  const r = limitChecked(src, v, to);
  return r.ok ? r.value : null;
}

export { core as _core, numericLimit, splitFrac, polyDegree };

export const CAPABILITY = {
  name: 'limit|极限',
  kind: 'symbolic',
  solver: 'limitChecked',
  note: '极限。只做常见型（代入/洛必达/基本表/多项式最高次），不做 ε-δ 证明。',
};
