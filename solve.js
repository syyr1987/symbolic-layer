/**
 * 方程求根 —— 不套公式，靠变形
 *
 * 为什么不是「一堆求根公式」：
 *   x^2=4 用求根公式，e^x=1 用另一个，ln x = 3 再用一个 —— 那是查表，不是解题。
 *   人解方程只有一件事：把等式换成另一个等价的等式，直到左边只剩未知数。
 *   每一步都是「两边同做一件事」，等价性由此保证。
 *
 * 所以这里的规则全是变形规则，挂在义原上，和求导的 form 是同一套机制：
 *   eq_move_add     u + v = c  =>  u = c - v
 *   eq_exponential  a^u = c    =>  u = ln(c)/ln(a)
 *   eq_zero_product u * v = 0  =>  u = 0 ∨ v = 0
 *
 * form 语法（比求导多两个记号）：
 *   `=>` 分隔前后，`=` 分隔等式两边，`∨` 分隔多解
 *   单字母（u v c n a …）是通配符，匹配时绑定实际子树；e 和 pi 是字面量
 *
 * guard 是规则的适用条件，也写在义原里：
 *   u_has_var  被解的那边必须含未知数（默认）
 *   none       无方向约束（零积原理）
 *   n_odd / n_even  幂次奇偶
 *   c_pos      另一边为正（值域限制）
 *
 * 引擎只做三件事：匹配形状、检查适用条件、代入产出。
 * 一条规则都不写死 —— 加新方程类型只加数据，不改这个文件。
 */
import { parse, simp, show, evalAt, NF, ADD, MUL, POW, V } from './calculus.js';
import { squareFree } from './exact_num.js';

let SEM = null, IDX = null;
export function setSememes(s) { SEM = s; IDX = null; }
export function getSememes() { return SEM; }

/* ══════════ 规则索引 ══════════ */

// 所有带 for_calc 且以 eq_ 开头的法则都是方程变形规则。
//   和求导共用一套索引逻辑：法则自己报名字，引擎不认识具体法则。
function eqIndexOf() {
  if (IDX) return IDX;
  IDX = [];
  if (SEM) {
    for (const [k, v] of Object.entries(SEM)) {
      if (!v || !v.form || !v.for_calc) continue;
      if (!v.for_calc.startsWith('eq_')) continue;
      IDX.push([k, v]);
    }
  }
  // 移项两条要排在变形类前面试：先拆开结构，才谈得上认出 a^u = c 这种形状。
  //   这不是优先级偏好，是解题顺序 —— 不先移项，e^x+1=2 永远匹配不到 a^u=c。
  IDX.sort((x, y) => {
    const r = s => s.startsWith('eq_move') ? 0 : s === 'eq_zero_product' ? 1 : 2;
    return r(x[1].for_calc) - r(y[1].for_calc);
  });
  return IDX;
}

/* ══════════ 树工具 ══════════ */

// k 不在通配符里 —— 它表示「任意整数」，是通解里的自由参数，不是待匹配的占位符。
//   放进 WILD 的话，模式里的 2*k*pi 会把目标里的任何东西绑到 k 上，周期项就变成任意值了。
const WILD = new Set(['u', 'v', 'c', 'n', 'a', 'b', 'm', 'p', 'q', 't', 'w']);
const LITERAL = new Set(['e', 'pi']);
// 通解的自由参数。它出现在解里，但不是未知数 —— 不能参与 pickVar，也不能参与 guard 的
//   「其余通配符不许含变量」判断（否则所有三角方程规则都会被自己的周期项否掉）。
const INTVAR = 'k';

function hasVar(n, v) {
  if (!n) return false;
  if (n.t === 'v') return n.n === v;
  if (n.t === 'n') return false;
  if (n.t === 'f') return hasVar(n.a, v);
  return hasVar(n.a, v) || hasVar(n.b, v);
}

function sameTree(a, b) {
  if (!a || !b) return false;
  try { return show(a) === show(b); } catch { return false; }
}

const ENV = { e: Math.E, pi: Math.PI };

/** 数值求值，算不出返回 NaN。用来读 guard 里的幂次和右边正负。 */
export function numOf(t) {
  // 含 k 的式子没有唯一数值 —— 它是无穷多解的集合，不是一个数。
  if (hasVar(t, INTVAR)) return NaN;
  try {
    const x = evalAt(t, ENV);
    return isFinite(x) ? x : NaN;
  } catch { return NaN; }
}

/** 代进去让 k 取某个整数，把通解化成一支具体解。验算和印法都要用。 */
export function withK(ast, k) {
  if (!hasVar(ast, INTVAR)) return ast;
  const sub = n => {
    if (!n) return n;
    if (n.t === 'v') return n.n === INTVAR ? { t: 'n', v: { n: k, d: 1 } } : n;
    if (n.t === 'n') return n;
    if (n.t === 'f') return { ...n, a: sub(n.a) };
    return { ...n, a: sub(n.a), b: sub(n.b) };
  };
  return sub(ast);
}

/* ══════════ form 解析与匹配 ══════════ */

const FCACHE = new Map();

function formOf(rule) {
  const f = rule.form;
  if (!f || !f.includes('=>')) return null;
  let c = FCACHE.get(f);
  if (c !== undefined) return c;

  const parts = f.split('=>');
  if (parts.length !== 2) { FCACHE.set(f, null); return null; }
  const lhs = parts[0].trim(), rhs = parts[1].trim();

  const li = lhs.indexOf('='), ri = rhs.indexOf('=');
  if (li < 0) { FCACHE.set(f, null); return null; }

  const branches = rhs.split('∨').map(s => {
    const t = s.trim();
    const i = t.indexOf('=');
    if (i < 0) return null;
    return { L: simp(parse(t.slice(0, i).trim())), R: simp(parse(t.slice(i + 1).trim())) };
  });
  if (branches.some(b => !b)) { FCACHE.set(f, null); return null; }

  c = {
    fromL: simp(parse(lhs.slice(0, li).trim())),
    fromR: simp(parse(lhs.slice(li + 1).trim())),
    // 模式和产出都先化简：`v^-1` 解析出来是 v^((-1)*1)，和实际式子的 v^(-1) 结构对不上，
    //   匹配会一路失败却看不出原因。化简把常数子表达式压平，模式才和目标同构。
    branches,
  };
  FCACHE.set(f, c);
  return c;
}

/** 模式 p 能不能对上目标 t。对上就把通配符绑进 bind。 */
function matchPat(p, t, bind) {
  if (!p || !t) return false;

  if (p.t === 'v') {
    if (LITERAL.has(p.n)) return t.t === 'v' && t.n === p.n;
    if (!WILD.has(p.n)) return t.t === 'v' && t.n === p.n;
    if (Object.prototype.hasOwnProperty.call(bind, p.n)) return sameTree(bind[p.n], t);
    bind[p.n] = t;
    return true;
  }

  // 模式是 k*X（k 是通配符）而目标就是 X：k 绑 1。
  //   1*X 和 X 是同一个式子，只因为印法把系数 1 省了就对不上，那是表示问题不是数学问题。
  //   没有这一条，`sin(x) + sin(2x)` 这种不带系数的和式匹配不到 `a*sin(u) + b*sin(v)`，
  //   同一套规则得写两份（带系数一份、不带一份）。
  //   限定 p.b 和 t 是同一个函数：这条扩展只服务于「省写系数 1」这一个场景
  //   （sin(x) 其实是 1*sin(x)）。放宽到「任何 X」会出大事 ——
  //   u*v=0 会把 sin(3x)-sin(x) 当成 1*(sin(3x)-sin(x)) 匹配上，
  //   然后按零积拆出「1=0」和原式两支，一支爆炸一支原地打转。
  if (p.t === '*' && p.a.t === 'v' && WILD.has(p.a.n)
      && p.b.t === 'f' && t.t === 'f' && p.b.n === t.n) {
    const snap = { ...bind };
    bind[p.a.n] = { t: 'n', v: { n: 1, d: 1 } };
    if (matchPat(p.b, t, bind)) return true;
    for (const k of Object.keys(bind)) delete bind[k];
    Object.assign(bind, snap);
    return false;
  }

  if (p.t !== t.t) return false;
  if (p.t === 'n') return Math.abs(p.v.n / p.v.d - t.v.n / t.v.d) < 1e-12;
  if (p.t === 'f') return p.n === t.n && matchPat(p.a, t.a, bind);
  return matchPat(p.a, t.a, bind) && matchPat(p.b, t.b, bind);
}

/** 用绑定把模板实例化成实际表达式。 */
function inst(ast, bind) {
  if (!ast) return ast;
  if (ast.t === 'v') {
    if (WILD.has(ast.n) && Object.prototype.hasOwnProperty.call(bind, ast.n)) return bind[ast.n];
    return ast;
  }
  if (ast.t === 'n') return ast;
  if (ast.t === 'f') return { ...ast, a: inst(ast.a, bind) };
  return { ...ast, a: inst(ast.a, bind), b: inst(ast.b, bind) };
}

/* ══════════ 多项式归一（给二次方程用） ══════════ */

/** 浮点 → 分数。系数必须是精确的，不然 1/3 会带着 0.333… 一路传下去。 */
function toFrac(x, maxDen = 1000) {
  for (let d = 1; d <= maxDen; d++) {
    const n = Math.round(x * d);
    if (Math.abs(x - n / d) < 1e-10) return { n, d };
  }
  return { n: Math.round(x * 1e6), d: 1e6 };
}

/** 把表达式展成 [c0, c1, c2, …] 的系数数组（按 v 的幂次）。展不开返回 null。 */
function polyCoeffs(n, v) {
  if (!n) return null;
  if (n.t === 'n') return [n.v.n / n.v.d];
  if (n.t === 'v') {
    if (n.n === v) return [0, 1];
    if (n.n === 'e') return [Math.E];
    return null;
  }
  if (n.t === '+') {
    const A = polyCoeffs(n.a, v), B = polyCoeffs(n.b, v);
    if (!A || !B) return null;
    const out = new Array(Math.max(A.length, B.length)).fill(0);
    for (let i = 0; i < A.length; i++) out[i] += A[i];
    for (let i = 0; i < B.length; i++) out[i] += B[i];
    return out;
  }
  if (n.t === '*') {
    const A = polyCoeffs(n.a, v), B = polyCoeffs(n.b, v);
    if (!A || !B) return null;
    const out = new Array(A.length + B.length - 1).fill(0);
    for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) out[i + j] += A[i] * B[j];
    return out;
  }
  if (n.t === '^') {
    if (n.b.t !== 'n') return null;
    const p = n.b.v;
    if (p.d !== 1 || p.n < 0 || p.n > 8) return null;
    const B = polyCoeffs(n.a, v);
    if (!B) return null;
    let out = [1];
    for (let k = 0; k < p.n; k++) {
      const nxt = new Array(out.length + B.length - 1).fill(0);
      for (let i = 0; i < out.length; i++) for (let j = 0; j < B.length; j++) nxt[i + j] += out[i] * B[j];
      out = nxt;
    }
    return out;
  }
  return null;
}

/**
 * 把 L = R 整理成 a·u^n + … + c = 0 的样子，把系数填进 bind。
 *
 * 这一步不是变形规则，是「准备输入」—— 二次方程在写成标准形之前，
 *   形状是 (x^2 - 3x) + 2 这种，直接模式匹配永远对不上 a*u^2+b*u+c。
 *   合并同类项是恒等变形，不改变解集，所以放在引擎里做，不占一条法则。
 *   公式本身仍然是义原的 form，引擎不知道判别式长什么样。
 */
function polyBind(L, R, v, deg) {
  const diffAst = simp({ t: '+', a: L, b: { t: '*', a: { t: 'n', v: { n: -1, d: 1 } }, b: R } });
  let c = polyCoeffs(diffAst, v);
  if (!c) return null;
  while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-12) c.pop();
  if (c.length - 1 !== deg) return null;

  const num = x => ({ t: 'n', v: toFrac(x) });
  const bind = { u: { t: 'v', n: v }, a: num(c[deg]) };
  if (deg >= 2) {
    bind.b = num(c[deg - 1]);
    bind.c = num(c[0]);
  } else {
    // 一次方程只有两项：a·u + b。b 是常数项，不是「次高项」——
    //   写成 c[deg-1] 会拿到 c[0]，和下面的 c 撞车，解出 u = 0。
    bind.b = num(c[0]);
  }
  return bind;
}

/* ══════════ 适用条件 ══════════ */

function guardOk(rule, bind, v) {
  const g = rule.guard || 'u_has_var';
  if (g === 'none') return true;

  // 和差化积这类规则，两边都含未知数是正常的（sin5x 和 sinx 都含 x），
  //   下面那条「其余通配符不许含变量」对它们不适用。
  let skipVarCheck = false;

  for (const part of g.split('+')) {
    if (part === 'u_has_var') {
      if (!bind.u || !hasVar(bind.u, v)) return false;
    } else if (part === 'n_odd') {
      const n = numOf(bind.n);
      if (!(Number.isInteger(n) && Math.abs(n % 2) === 1)) return false;
    } else if (part === 'n_even') {
      const n = numOf(bind.n);
      if (!(Number.isInteger(n) && n % 2 === 0)) return false;
    } else if (part === 'c_pos') {
      if (!(numOf(bind.c) > 0)) return false;
    } else if (part === 'b_eq_a' || part === 'b_eq_neg_a') {
      // 和差化积要求两项系数相同（或互为相反数）才能把系数提出来。
      //   两个位置用不同通配符 a、b，靠这条条件绑死关系 ——
      //   写成一个通配符 a 是不行的：`-a*sin(v)` 解析出来是 `(-1)*(a*sin(v))`，
      //   多出一层乘法，而实际式子 `-5*sin(x)` 是 `(-5)*sin(x)`，只有一层。
      //   同一个意思两种结构，模式永远对不上。
      const av = numOf(bind.a), bv = numOf(bind.b);
      if (!isFinite(av) || !isFinite(bv)) return false;
      const want = part === 'b_eq_a' ? av : -av;
      if (Math.abs(bv - want) > 1e-12) return false;
      skipVarCheck = true;
    } else if (part === 'c_has_var') {
      // 反过来：右边必须含未知数。这是「两边归一」专用的条件 ——
      //   右边没有未知数时还去归一，只会把 x = 5 变成 x - 5 = 0，原地打转。
      if (!bind.c || !hasVar(bind.c, v)) return false;
      // 这条条件本身就要求 c 含变量，下面那条「其余通配符不许含变量」必然冲突，
      //   不跳过的话 sin(x)=sin(5x) 永远归不了一，因为 5x 里当然有 x。
      skipVarCheck = true;
    }
  }

  if (skipVarCheck) return true;

  // 除被解的那边以外，其余通配符都不许含未知数 ——
  //   否则变形没让式子更接近答案，只是换了个写法（1+x=2 变成 1=2-x 就是这种）。
  for (const [k, t] of Object.entries(bind)) {
    if (k === 'u') continue;
    if (hasVar(t, v)) return false;
  }
  return true;
}

/* ══════════ 求解 ══════════ */

const MAX_DEPTH = 10;

/**
 * 解一条等式。返回 [{ ast, chain }] —— ast 是未知数的取值表达式，chain 是走过的规则。
 * 解不出返回 null（不是空数组：空数组表示「真的无解」，两者必须分开）。
 */
function solveOne(L, R, v, depth, chain) {
  if (depth > MAX_DEPTH) return null;

  L = simp(L); R = simp(R);

  // 已经解出来了：左边就是未知数本身，右边不含未知数
  if (L.t === 'v' && L.n === v && !hasVar(R, v)) return [{ ast: R, chain: [...chain] }];
  // 未知数跑到右边去了，换边
  if (R.t === 'v' && R.n === v && !hasVar(L, v)) return [{ ast: L, chain: [...chain] }];

  for (const [key, rule] of eqIndexOf()) {
    const f = formOf(rule);
    if (!f) continue;

    let bind = null;
    if (rule.solver === 'quadratic') {
      // 公式类规则匹配不了形状（标准形要先把同类项合并），走归一化填 bind。
      //   但产出仍然从 form 的 branches 读 —— 引擎不知道判别式怎么写。
      bind = polyBind(L, R, v, 2);
      if (!bind) continue;
    } else if (rule.solver === 'linear') {
      bind = polyBind(L, R, v, 1);
      if (!bind) continue;
    } else {
      const b = {};
      if (!matchPat(f.fromL, L, b)) continue;
      if (!matchPat(f.fromR, R, b)) continue;
      if (!guardOk(rule, b, v)) continue;
      bind = b;
    }

    const out = [];
    for (const br of f.branches) {
      const nL = simp(inst(br.L, bind));
      const nR = simp(inst(br.R, bind));
      const sub = solveOne(nL, nR, v, depth + 1, [...chain, key]);
      if (sub) out.push(...sub);
    }
    if (out.length) return out;
  }

  return null;
}

/* ══════════ 印法 ══════════ */

/* ══════════ 通解的印法：折叠常数、展开系数 ══════════ */

/** 把 x 认成有理数 n/d。认不出返回 null。 */
export function ratOf(x, maxDen = 360) {
  if (!isFinite(x)) return null;
  for (let d = 1; d <= maxDen; d++) {
    const n = x * d;
    if (Math.abs(n - Math.round(n)) < 1e-9) return { n: Math.round(n), d };
  }
  return null;
}

/** 除 e、pi 之外没有别的变量。反三角的括号里得是这种才算得出来。 */
function noFreeVar(n) {
  if (!n) return true;
  if (n.t === 'n') return true;
  if (n.t === 'v') return LITERAL.has(n.n);
  if (n.t === 'f') return noFreeVar(n.a);
  return noFreeVar(n.a) && noFreeVar(n.b);
}

/**
 * 数值 → AST 节点。优先认成 π 的有理倍。
 *   三角方程的解天生是 π 的有理倍。印成 0.5236 等于把「这是 π/6」这条信息扔了 ——
 *   数值本身是对的，但读的人没法拿它跟别的角比大小、也没法看出它落在哪个象限。
 */
function numNode(val) {
  const tp = ratOf(val / Math.PI, 24);
  if (tp && tp.n !== 0 && Math.abs(tp.n) <= 12) return MUL(NF(tp), { t: 'v', n: 'pi' });
  const tr = ratOf(val, 360);
  if (tr) return NF(tr);
  return NF({ n: Math.round(val * 1e9), d: 1e9 });
}

const INV_TRIG = new Set(['asin', 'acos', 'atan']);

/**
 * 把反三角套常数的部分算成一个具体的角。
 *   通解 = 一个具体角 + k 的倍数。那个具体角本该是一个数（asin(1/2) 就是 π/6），
 *   但变形链上它一直以「函数调用」的形式挂着，谁也没去算它 ——
 *   印出来就是 asin(1/2) + 2kπ，看着像没解完。
 *   只认反三角，不做通用求值：sqrt(3) 折成 1.732 是退步，它不是待求的式子。
 */
function foldConst(n) {
  if (!n) return n;
  if (n.t === 'f' && INV_TRIG.has(n.n) && noFreeVar(n.a)) {
    try {
      const val = evalAt(n, ENV);
      // 只有特殊角才折。asin(1/2) 折成 pi/6 是「把没算的算出来」；
      //   asin(3/5) 折成 0.6435 是「把精确值换成近似值」—— 方向反了。
      //   非特殊角的高考答案就该写成 arcsin(3/5)，折了反而丢分。
      if (isFinite(val) && ratOf(val / Math.PI, 24)) return numNode(val);
    } catch { /* 算不动就留着 */ }
  }
  if (n.t === 'n' || n.t === 'v') return n;
  if (n.t === 'f') return { ...n, a: foldConst(n.a) };
  return { ...n, a: foldConst(n.a), b: foldConst(n.b) };
}

/**
 * c*(a + b) 展开成 c*a + c*b。
 *   不展开的话通解印成 1/3*(-π/2 + 2kπ)：周期被包在括号里，看不出「每 π 重复」还是「每 2π/3 重复」。
 *   展开之后周期项单独成项，一眼能读出来。
 */
function distribute(n) {
  if (!n) return n;
  if (n.t === '*' && (n.a.t === '+' || n.b.t === '+')) {
    const C = distribute(n.a.t === '+' ? n.b : n.a);
    const S = n.a.t === '+' ? n.a : n.b;
    return simp(ADD(simp(MUL(C, distribute(S.a))), simp(MUL(C, distribute(S.b)))));
  }
  if (n.t === 'f') return { ...n, a: distribute(n.a) };
  if (n.t === '*' || n.t === '+' || n.t === '^') {
    return { ...n, a: distribute(n.a), b: distribute(n.b) };
  }
  return n;
}

/** 通解整理：折叠具体的角，展开系数，再化简一次。 */
const tidy = n => simp(distribute(foldConst(n)));

/**
 * 解族的形状：c + m*k*pi。c 是 k=0 那一支，m 是每走一步 k 增加的长度（周期）。
 *   同一个解族可以有无数种写法：k*pi 和 -k*pi 是同一个集合（k 取遍整数，正负都覆盖）；
 *   pi/2 + k*pi 和 -pi/2 - k*pi 也是同一个集合。
 *   不归一化就会把同一个解族列好几遍，读的人会以为有那么多组解。
 */
function familyOf(sol) {
  let ast = sol.ast;
  let c = sol.value;                            // k=0 那一支
  let step = numOf(withK(ast, 1)) - c;
  if (!isFinite(c) || !isFinite(step) || Math.abs(step) < 1e-12) return null;
  // k 的系数取正：c + (-m)k*pi 和 c + m*k*pi 是同一个集合（k 取遍整数，正负都覆盖）。
  //   不统一的话同一个解族在两道题里印成两种样子，看的人会以为是两回事。
  if (step < 0) {
    ast = simp(MUL(NF({ n: -1, d: 1 }), ast));
    c = -c; step = -step;
  }
  // 偏移只需知道落在周期的哪一段：相差整数个周期就是同一个族
  const off = ((c % step) + step) % step;
  return { ast, c, step, off };
}

/** 数值 → 分数节点，认不出就用小数。 */
const fracNode = x => NF(ratOf(x, 1000) || { n: Math.round(x * 1e6), d: 1e6 });

/**
 * 解族 → 规范写法 off + step*k*pi。
 *   step 和 off 都按 π 的有理倍写：三角方程的解天生是 π 的整数倍分之一，
 *   写成 3141593/1000000*k*pi 是把「周期是 2π」这条信息埋进浮点误差里 ——
 *   数值没错，但读不出周期到底是多少，也就没法判断它是不是另一族的子集。
 */
const piTerm = ({ n, d }, withK) => {
  const parts = [];
  const a = Math.abs(n);
  if (a !== 1) parts.push(String(a));
  if (withK) parts.push(INTVAR);
  parts.push('pi');
  let out = parts.join('*');
  if (d !== 1) out += `/${d}`;
  // 负数不能直接拼成「-pi/6」再 parse —— 解析器的负号优先级会把整串读成「(-pi)/6」，
  //   印出来就是 (-pi)/6。写成 -(pi/6)，parse 出来是 -1*(pi/6)，show 走负系数分支，
  //   负号提到最前面，正好是 -pi/6。
  return n < 0 ? `-(${out})` : out;
};

const canonAst = f => {
  const sPi = ratOf(f.step / Math.PI, 360);
  // 偏移折进 (-step/2, step/2] 而不是 [0, step)：
  //   11π/6 + 2kπ 和 -π/6 + 2kπ 是同一个解族，但前者要读的人自己减一圈才知道它在第四象限。
  //   折到零附近，符号本身就是象限信息。5π/6 这类留在正侧不动 —— 它在半周期以内。
  let off = ((f.off % f.step) + f.step) % f.step;
  if (off > f.step / 2 + 1e-12) off -= f.step;
  const oPi = ratOf(off / Math.PI, 360);
  // 拼字符串再 parse：AST 手工搭出来的乘法嵌套顺序会影响印法（k*2pi 还是 2k*pi），
  //   而 parse 走的是输入时的解析路径，印出来天然就是人写的顺序。
  const stepStr = sPi ? piTerm(sPi, true) : `${fmtNum(f.step)}*${INTVAR}`;
  const hasOff = Math.abs(off) > 1e-12;
  // 偏移认不出 π 的有理倍（arcsin(3/5) 这种非特殊角）：保留原 AST。
  //   拼字符串会把 0.6435 写成 64350111/100000000 —— 那是把精确值先近似、再写成分数，
  //   两重失真。原式里的 asin(3/5) 才是答案。
  if (hasOff && !oPi) return f.ast;
  const offStr = hasOff ? piTerm(oPi, false) : '';
  const src = hasOff ? `${offStr} + ${stepStr}` : stepStr;
  try { return parse(src); } catch { return fracNode(off); }
};

/* ══════════ 区间内求根 ══════════ */

/**
 * 从题面里抠出区间。
 *   中文题面写区间的形式就那么几种：「在[0,2pi)内」「在区间(0,1)上」「x∈[0,3]」。
 *   抓的是括号对本身，不是「在…内」这种词 —— 词会变，括号不会。
 */
export function pickInterval(text) {
  const s = String(text)
    .replace(/π/g, 'pi')
    .replace(/［/g, '[').replace(/］/g, ']')
    .replace(/（/g, '(').replace(/）/g, ')')
    .replace(/，/g, ',');
  // 前面可能带「变量∈」：「α∈(0,π)」里的 α∈ 也要一起吃掉 ——
  //   只切括号的话，剩下的「α∈」会被当成式子的一部分，右边变成「3/5x」，方程当场变味。
  const m = s.match(/(?:[a-zA-Z]\s*∈\s*)?([\[\(])\s*([^,()\[\]]+?)\s*,\s*([^,()\[\]]+?)\s*([\]\)])/);
  if (!m) return null;
  const read = src => {
    try { return evalAt(parse(src), ENV); } catch { return NaN; }
  };
  const lo = read(m[2]), hi = read(m[3]);
  if (!isFinite(lo) || !isFinite(hi) || hi <= lo) return null;
  // index / length 是给调用方切掉区间段用的：区间留在式子里会被当成等式右边的一部分，
  //   parse 当场撞上「[」。切掉之后剩下的中文由 pickEquation 统一清掉。
  return { lo, hi, closedLo: m[1] === '[', closedHi: m[4] === ']',
           raw: m[0], index: m.index, length: m[0].length };
}

/** 数值兜底：解析路径解不出时，扫一遍找符号变化，再二分。 */
function numericRoots(L, R, v, lo, hi, seg = 4000) {
  const g = x => {
    try { return evalAt(ADD(L, MUL(NF({ n: -1, d: 1 }), R)), { ...ENV, [v]: x }); }
    catch { return NaN; }
  };
  const out = [];
  const step = (hi - lo) / seg;
  let px = lo, pv = g(lo);
  for (let i = 1; i <= seg; i++) {
    const x = lo + i * step;
    const y = g(x);
    if (isFinite(pv) && isFinite(y)) {
      if (pv === 0) out.push(px);
      else if (pv * y < 0) {
        // 跨过渐近线也会变号（tan 在 pi/2 两侧），二分到底再验一次值
        let a = px, b = x;
        for (let it = 0; it < 80; it++) {
          const mid = (a + b) / 2;
          const mv = g(mid);
          if (!isFinite(mv)) break;
          if (mv === 0) { a = b = mid; break; }
          if (g(a) * mv < 0) b = mid; else a = mid;
        }
        const r = (a + b) / 2;
        if (Math.abs(g(r)) < 1e-6) out.push(r);
      }
    }
    px = x; pv = y;
  }
  return out;
}

/**
 * 区间内求根。
 *   通解是「一族点」，问「区间内有几个」就是问这一族有几个落进区间 ——
 *   把 k 从能落进区间的最小整数取到最大整数，数出来。
 *   这一步只有拿到通解才做得干净：主值时代只能答「这个区间里恰好包含的主值」，
 *   落在边界外的那一支就永久丢了。
 */
export function rootsIn(text, lo, hi, opts = {}) {
  const eps = 1e-9;
  const inRange = x => {
    if (!isFinite(x)) return false;
    if (x < lo - eps || x > hi + eps) return false;
    if (opts.closedLo === false && x < lo + eps) return false;
    if (opts.closedHi === false && x > hi - eps) return false;
    return true;
  };

  const eq = solveEquation(text);
  // 每条解都带 AST：区间里的点要印成 asin(3/5) 还是 0.6435，取决于它有没有精确形式。
  //   只留数值的话，「已知 sinα=3/5，α∈(0,π)」会答成 0.6435 —— 那是近似值不是答案。
  let raw = [];

  if (eq.ok) {
    for (const s of eq.solutions) {
      if (!s.general) {
        if (inRange(s.value)) raw.push({ value: s.value, ast: s.ast });
        continue;
      }
      if (!s.fam) continue;
      const { off, step } = s.fam;
      if (!isFinite(off) || !isFinite(step) || step < 1e-12) continue;
      // k 的取值范围：off + k*step 落进 [lo, hi] 的那些 k
      const kLo = Math.ceil((lo - off) / step - 1e-9);
      const kHi = Math.floor((hi - off) / step + 1e-9);
      for (let k = kLo; k <= kHi; k++) {
        const x = off + k * step;
        // withK 只替换节点不化简：k=0 时周期项会留成「2*0*pi」。
        //   它是 0，但印出来像还挂着一段，读的人得自己算一遍。
        if (inRange(x)) raw.push({ value: x, ast: simp(withK(s.ast, k)) });
      }
    }
  } else {
    // 解析解不出（高次、超越方程），退回数值扫描。
    //   这不是「换个算法蒙答案」—— 数值根同样代回原方程验，验不过就扔。
    const pe = pickEquation(text);
    if (!pe) return { ok: false, kind: eq.kind, reason: eq.reason || '没找到等式' };
    let L, R;
    try { L = parse(pe.L); R = parse(pe.R); } catch { return { ok: false, kind: 'parse', reason: '式子读不懂' }; }
    const v = pickVar(L, R);
    if (!v) return { ok: false, kind: 'no_var', reason: '式子里没有未知数' };
    raw = numericRoots(L, R, v, lo, hi).filter(inRange).map(value => ({ value }));
  }

  // 去重：不同解族会在同一点碰头（kπ/2 和 π/6+kπ/3 都能给出 π/2）
  const seen = new Set();
  const pts = raw.filter(o => {
    const key = o.value.toFixed(9);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).sort((a, b) => a.value - b.value);

  const iv = `${opts.closedLo === false ? '(' : '['}${labelOf({ value: lo })}, ${labelOf({ value: hi })}${opts.closedHi === false ? ')' : ']'}`;
  const roots = pts.map(o => o.value);
  if (pts.length === 0) {
    return { ok: true, count: 0, roots: [], points: [], text: `在 ${iv} 内没有解`, interval: iv };
  }
  // 印法：有 AST 的走 AST（asin(3/5) 保留精确形式），没有的退回数值
  const body = pts.map(o => labelOf(o.ast ? { value: o.value, exact: show(o.ast) } : { value: o.value })).join('，');
  return {
    ok: true, count: pts.length, roots, points: pts, interval: iv,
    text: `在 ${iv} 内有 ${pts.length} 个解：${body}`,
    equation: eq.ok ? `${eq.var} 的 ${eq.solutions.length} 个解族` : null,
  };
}

/* ══════════ 解集求交 ══════════ */

const gcdInt = (a, b) => (b ? gcdInt(b, a % b) : Math.abs(a));
const lcmInt = (a, b) => (a === 0 || b === 0 ? 0 : Math.abs(a * b) / gcdInt(a, b));

/**
 * 有理数的 gcd / lcm。
 *   gcd(a/b, c/d) = gcd(a,c) / lcm(b,d)；lcm(a/b, c/d) = lcm(a,c) / gcd(b,d)。
 *   通分到整数再算，然后分子分母各自取对 —— 这样 2π 和 π 的 gcd 才是 π，不是 π 的浮点近似。
 */
const gcdRat = (x, y) => ({ n: gcdInt(x.n * y.d, y.n * x.d), d: lcmInt(x.d, y.d) });
const lcmRat = (x, y) => ({ n: lcmInt(x.n * y.d, y.n * x.d), d: gcdInt(x.d, y.d) });

/** 扩展欧几里得求模逆。gcd(a,m) 必须为 1。 */
function modInv(a, m) {
  let [old_r, r] = [a, m];
  let [old_s, s] = [1, 0];
  while (r !== 0) {
    const q = Math.floor(old_r / r);
    [old_r, r] = [r, old_r - q * r];
    [old_s, s] = [s, old_s - q * s];
  }
  return ((old_s % m) + m) % m;
}

/**
 * 两个解族的公共点集。
 *   解族是等差数列形式的离散格点：off + k*step。两个等差数列的公共部分还是等差数列，
 *   步长是两者的最小公倍数，所以「求交」的结果可以原样写成一个解族，不用逐项比。
 *
 *   有解的条件是丢番图方程 off1 + m*s1 = off2 + n*s2 有整数解，
 *   也就是 (off2-off1) 能被 gcd(s1,s2) 整除 —— 这和整数同余「a ≡ b (mod g)」是同一件事。
 */
export function familyMeet(f1, f2) {
  const p1 = ratOf(f1.step / Math.PI, 360);
  const p2 = ratOf(f2.step / Math.PI, 360);
  const q = ratOf((f2.off - f1.off) / Math.PI, 360);
  if (!p1 || !p2 || !q) return null;

  // 通分到公共分母，把「π 的有理倍」变成纯整数同余 A*m ≡ B (mod M)
  const D = lcmInt(lcmInt(p1.d, p2.d), q.d);
  const A = p1.n * (D / p1.d);
  const M = p2.n * (D / p2.d);
  const B = q.n * (D / q.d);
  if (M === 0) return null;

  const g = gcdInt(A, M);
  if (B % g !== 0) return null;               // 两个格点错开，永远碰不上

  const M2 = Math.abs(M / g);
  const A2 = ((A / g) % M2 + M2) % M2;
  const B2 = ((B / g) % M2 + M2) % M2;
  if (M2 === 1) {
    // 步长的 gcd 等于其中一个步长，公共点就是较粗那一族本身
  }
  const m0 = M2 === 1 ? 0 : (B2 * modInv(A2, M2)) % M2;

  const off = f1.off + m0 * f1.step;
  const st = lcmRat(p1, p2);
  const step = (st.n / st.d) * Math.PI;
  const o = ((off % step) + step) % step;
  return { off: o, step, c: o };
}

/**
 * 同时满足两个方程的解集。
 *   「sin x = 1/2 且 cos x = √3/2」这类题问的是两个解集的交集，
 *   答案仍然是一个解族（或空集）—— 因为两个等差数列的交还是等差数列。
 */
export function solveSystem(eqA, eqB) {
  const A = solveEquation(eqA);
  if (!A.ok) return { ok: false, reason: `第一个方程解不出：${A.reason}` };
  const B = solveEquation(eqB);
  if (!B.ok) return { ok: false, reason: `第二个方程解不出：${B.reason}` };

  const famsA = A.solutions.filter(s => s.general && s.fam).map(s => s.fam);
  const famsB = B.solutions.filter(s => s.general && s.fam).map(s => s.fam);
  const ptsA = A.solutions.filter(s => !s.general).map(s => s.value);
  const ptsB = B.solutions.filter(s => !s.general).map(s => s.value);

  const out = [];
  // 通解 × 通解：两个格点求交
  for (const f1 of famsA) for (const f2 of famsB) {
    const f = familyMeet(f1, f2);
    if (f) out.push({ fam: f });
  }
  // 具体解 × 通解：代回另一个方程验，验得过就留
  const inFam = (x, f) => {
    const r = (x - f.off) / f.step;
    return Math.abs(r - Math.round(r)) < 1e-9;
  };
  const varName = A.var || B.var;
  for (const x of ptsA) if (famsB.some(f => inFam(x, f))) out.push({ value: x });
  for (const y of ptsB) if (famsA.some(f => inFam(y, f))) out.push({ value: y });
  // 两边都是具体解
  for (const x of ptsA) for (const y of ptsB) if (Math.abs(x - y) < 1e-9) out.push({ value: x });

  // 去重
  const seen = new Set();
  const keep = out.filter(o => {
    const key = o.fam ? `g${o.fam.step.toFixed(9)}|${o.fam.off.toFixed(9)}` : `p${o.value.toFixed(9)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  if (keep.length === 0) {
    return { ok: true, count: 0, solutions: [], text: '两个解集没有公共解',
             setA: A.text, setB: B.text };
  }
  const sols = keep.map(o => {
    if (o.fam) {
      const ast = canonAst(o.fam);
      return { general: true, ast, exact: show(ast), value: o.fam.off, fam: o.fam };
    }
    return { general: false, value: o.value, exact: labelOf({ value: o.value }) };
  });
  const body = sols.map(s => `${varName} = ${s.exact}`).join(' 或 ');
  return {
    ok: true, count: sols.length, solutions: sols, var: varName,
    // 只给结果：两边的解集是过程，塞进正文会把答案淹掉。
    text: body,
    setA: A.text, setB: B.text,
  };
}

/** 数值 → 人写的样子。先试整数，再试常见分数，最后才用小数。 */
export function fmtNum(x) {
  if (!isFinite(x)) return String(x);
  const r = Math.round(x);
  if (Math.abs(x - r) < 1e-10) return String(r);

  for (const den of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    const t = x * den;
    if (Math.abs(t - Math.round(t)) < 1e-10) return `${Math.round(t)}/${den}`;
  }

  // 平方根：x² 是有理数就写成 √k。
  //   化简这一步不能省 —— √8 和 2√2 是同一个数，但只有后者是人写的样子。
  //   双曲线「虚轴长是实轴长的 √7 倍，求离心率」，e = √8 是对的，
  //   可标准答案写的是 2√2，不化简读者得自己再算一遍才能对上。
  //   根号里是分数时，√(k/d) = √(k·d)/d，先上下同乘再提平方因子。
  const sq = x * x;
  for (const den of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
    if (Math.abs(sq * den - Math.round(sq * den)) < 1e-10) {
      const k = Math.round(sq * den);
      const sign = x < 0 ? '-' : '';
      if (den === 1) {
        if (k === 1) return `${sign}1`;
        const { out, inner } = squareFree(k);
        return out === 1 ? `${sign}sqrt(${k})` : `${sign}${out}sqrt(${inner})`;
      }
      const { out, inner } = squareFree(k * den);
      if (inner === 1) return `${sign}${fmtNum(out / den)}`;
      // out/den 除不尽时，把分母留成显式分数 —— 「0.5sqrt(2)」是能读但没人这么写，
      //   人写的是「sqrt(2)/2」。数字当系数放在根号前只对整数成立。
      //   除得尽也要约分：√5/2 的原始形态是 2sqrt(5)/4，那个 4 是 den=4 留下的，
      //   不约分就是把中间计算步骤直接印出来。
      const g = gcdInt(out, den);
      const c2 = out / g, d2 = den / g;
      if (d2 === 1) return `${sign}${c2 === 1 ? '' : c2}sqrt(${inner})`;
      return `${sign}${c2 === 1 ? '' : c2}sqrt(${inner})/${d2}`;
    }
  }

  return String(Number(x.toFixed(8)));
}

/* ══════════ 对外入口 ══════════ */

/** 从一句中文里把等式剥出来。剥不出返回 null。 */
export function pickEquation(text) {
  let s = String(text)
    // 全角等号先归一：中文题面里「2^x＝8」和「2^x=8」是同一件事，
    //   只认半角会让整道题在第一步就变成「没找到等式」。
    .replace(/＝/g, '=')
    // ∈ 是集合论符号，不属于式子。留着它 parse 会当场撞上「看不懂的字符」，
    //   「α∈(0,π)」这类题面就整道读不进去。
    .replace(/[∈∉]/g, ' ')
    .replace(/[，。？、；：]/g, ' ')
    .replace(/[\u4e00-\u9fa5]/g, ' ')
    .replace(/\s+/g, '');
  const i = s.indexOf('=');
  if (i <= 0 || i === s.length - 1) return null;
  const L = s.slice(0, i), R = s.slice(i + 1);
  if (!L || !R) return null;
  return { L, R };
}

/** 从式子里找出未知数。排除 e 和 pi —— 它们是常数，不是待解的变量。 */
export function pickVar(L, R) {
  const seen = [];
  const walk = n => {
    if (!n) return;
    if (n.t === 'v') {
      // k 是通解的自由参数，不是未知数 —— 把它当成未知数，pickVar 会返回 'k'
      if (n.n !== INTVAR && !LITERAL.has(n.n) && !seen.includes(n.n)) seen.push(n.n);
      return;
    }
    if (n.t === 'n') return;
    if (n.t === 'f') return walk(n.a);
    walk(n.a); walk(n.b);
  };
  walk(L); walk(R);
  return seen[0] || null;
}

/**
 * 解方程。返回 { ok, text, solutions, steps, why }。
 * 验解方式只有一种：代回原方程，两边算出来相等。
 */
export function solveEquation(text, v = null) {
  const eq = pickEquation(text);
  if (!eq) return { ok: false, kind: 'not_equation', reason: '没找到等式 —— 求根要有一条「左边 = 右边」' };

  let L, R;
  try {
    L = parse(eq.L); R = parse(eq.R);
  } catch (e) {
    return { ok: false, kind: 'parse', reason: '式子读不懂：' + e.message };
  }

  if (!v) v = pickVar(L, R);
  if (!v) {
    return { ok: false, kind: 'no_var', reason: '式子里没有未知数，这不是方程' };
  }
  if (!hasVar(L, v) && !hasVar(R, v)) {
    return { ok: false, kind: 'no_var', reason: `式子里没有未知数 ${v}，这不是方程` };
  }

  const raw = solveOne(L, R, v, 0, []);
  if (!raw) {
    return {
      ok: false, kind: 'cannot_solve',
      reason: `解不出 ${show(L)} = ${show(R)} —— 能试的变形规则都用过了`,
      from: show(L), to: show(R),
    };
  }

  // 数值化 + 代回验算
  const sols = [];
  for (const r of raw) {
    // 通解含自由参数 k，没有唯一数值。取 k=0 那一支当代表验算。
    //   这不是「只验一支就够」—— 能这么验是因为每一步变形都是两边同做一件事，
    //   等价性由变形保证；代回只是抓「某一步不等价」的漏，抓一个代表就够。
    const general = hasVar(r.ast, INTVAR);
    const ast = general ? tidy(r.ast) : r.ast;
    const val = numOf(general ? withK(ast, 0) : ast);
    const chk = checkRoot(L, R, v, val);
    sols.push({ ast, exact: show(ast), value: val, general,
                chain: r.chain, ok: chk.ok, lv: chk.lv, rv: chk.rv });
  }

  // 去重（同一支可能被不同路径解出来）
  const seen = new Set();
  const uniq = [];
  for (const s of sols) {
    // 通解按符号式去重 —— 2k*pi/5 和 4k*pi/5 是不同的解族，数值化之后都是 0，会被误并。
    const key = s.general ? s.exact : (isFinite(s.value) ? s.value.toFixed(9) : s.exact);
    if (seen.has(key)) continue;
    seen.add(key);
    uniq.push(s);
  }
  // 通解按解族归一：c + m*k*pi 里 m 的正负不影响解集，c 只须知道落在周期的哪一段。
  //   不归一的话 sin(x)=sin(5x) 会同时列出 pi/2+k*pi 和 -pi/2-k*pi，那是同一个解族。
  const fam = new Map();
  for (const s of uniq) {
    if (!s.general) continue;
    const f = familyOf(s);
    if (!f) continue;
    s.fam = f;
    const key = `g${f.step.toFixed(9)}|${f.off.toFixed(9)}`;
    if (!fam.has(key)) fam.set(key, s);
  }
  const all = [...fam.values()];

  // 吸收子集：步长是别人整数倍、偏移又落在别人格点上的解族，整个是别人的一部分。
  //   cos(x)-cos(3x)=0 会解出 k*pi、-2k*pi、-pi-2k*pi、pi/2+k*pi 四条，
  //   但后两条的每一项都是 k*pi 的某一项（2kπ 也是 π 的整数倍），实际只有两个解族。
  const eaten = new Set();
  for (const A of all) {
    for (const B of all) {
      if (A === B || !A.fam || !B.fam) continue;
      const r = A.fam.step / B.fam.step;
      const n = Math.round(r);
      if (n < 2 || Math.abs(r - n) > 1e-9) continue;
      const off = ((A.fam.c - B.fam.c) % B.fam.step + B.fam.step) % B.fam.step;
      if (Math.min(off, B.fam.step - off) < 1e-9) eaten.add(A);
    }
  }

  // 合并互补族：同一步长、偏移正好差半个步长的两族，交替填满一个更密的格点，其实是一族。
  //   sin(x)+sin(2x)=0 解出 pi+4kπ 和 -pi+4kπ，看着两族，
  //   实际合起来就是 pi+2kπ —— 漏了这一步，解的数量会多报一倍。
  let merged = true;
  while (merged) {
    merged = false;
    const live = all.filter(a => !eaten.has(a));
    for (let i = 0; i < live.length && !merged; i++) {
      for (let j = i + 1; j < live.length && !merged; j++) {
        const A = live[i], B = live[j];
        if (Math.abs(A.fam.step - B.fam.step) > 1e-9) continue;
        const d = Math.abs(A.fam.off - B.fam.off);
        if (Math.abs(d - A.fam.step / 2) > 1e-9) continue;
        const ns = A.fam.step / 2;
        const no = ((Math.min(A.fam.off, B.fam.off) % ns) + ns) % ns;
        A.fam = { c: no, step: ns, off: no };
        A.ast = canonAst(A.fam);
        A.exact = show(A.ast);
        A.value = no;
        eaten.add(B);
        merged = true;
      }
    }
  }

  const kept = uniq.filter(s => !s.general || !eaten.has(s));
  // 规范写法：族用 off + step*k*pi，和合并出来的新族格式统一。
  for (const s of kept) {
    if (!s.general || !s.fam) continue;
    s.ast = canonAst(s.fam);
    s.exact = show(s.ast);
    s.value = s.fam.off;
  }
  // 族内去重（吸收、合并之后可能撞成同一族）
  const seenFam = new Set();
  const kept2 = kept.filter(s => {
    if (!s.general || !s.fam) return true;
    const key = `g${s.fam.step.toFixed(9)}|${s.fam.off.toFixed(9)}`;
    if (seenFam.has(key)) return false;
    seenFam.add(key);
    return true;
  });

  // 具体解在前、解族在后：具体的是「这个点」，通解是「这一类点」，读的时候先给确定的。
  kept2.sort((a, b) => {
    if (!!a.general !== !!b.general) return a.general ? 1 : -1;
    if (a.general && b.general) {
      // 按 off 排不按 c 排：c 是 k=0 那一支的原始值，可能是 -pi/6 这种负的；
      //   off 才是它在周期里的位置。按 c 排会让 -pi/6 跑到 pi/6 前面。
      return (a.fam.step - b.fam.step) || (a.fam.off - b.fam.off);
    }
    return (a.value || 0) - (b.value || 0);
  });
  const uniq2 = kept2;

  // 解出来全是 NaN：不是变形错了，是解落在实数范围外（开方开负数、对数真数非正）。
  //   这和「代回去不等」是两回事，必须分开说 —— 前者是题本身无实根，后者是我算错了。
  if (uniq2.length && uniq2.every(s => !isFinite(s.value))) {
    return {
      ok: false, kind: 'no_real_root',
      reason: '在实数范围内无解 —— 开方开出负数，或对数的真数不为正',
      equation: `${show(L)} = ${show(R)}`,
    };
  }

  const bad = uniq2.filter(s => !s.ok);
  if (uniq2.length && bad.length === uniq2.length) {
    return {
      ok: false, kind: 'check_failed',
      reason: '解出来了但代回去两边不等 —— 变形过程中有一步不等价',
      detail: bad.map(s => `${v}=${fmtNum(s.value)}：左 ${fmtNum(s.lv)} 右 ${fmtNum(s.rv)}`).join('；'),
    };
  }

  const good = uniq2.filter(s => s.ok);
  // 印法优先数值（0 比 ln(1)/ln(e) 好读），数值不干净才退回符号式（e^3 比 20.0855 好读）。
  const shown = good.map(s => `${v} = ${labelOf(s)}`).join(' 或 ');

  // 依据链：按规则出现顺序去重，保留第一次用到的位置
  const chain = [];
  for (const s of good) {
    for (const k of s.chain) if (!chain.includes(k)) chain.push(k);
  }

  return {
    ok: true,
    text: shown,
    var: v,
    // general / ast / fam 必须一起带出去：调用方要知道这条解是「一个点」还是「一族点」，
    //   极值那条路径就得拿 ast 把 k 展开成具体驻点。只给 value，通解会被当成一个点用。
    solutions: good.map(s => ({
      value: s.value, text: fmtNum(s.value), exact: s.exact,
      general: !!s.general, ast: s.ast, fam: s.fam, chain: s.chain,
    })),
    chain,
    why: chain.map(k => {
      const r = SEM && SEM[k];
      return { ruleKey: k, zh: r && r.zh, form: r && r.form, why: r && r.note, from: r && r.from };
    }),
    equation: `${show(L)} = ${show(R)}`,
  };
}

/** 一个解怎么印：数值干净就用数值，否则用符号式。 */
export function labelOf(s) {
  const val = s.value;
  // 精确形式优先：算不出特殊角时，arcsin(3/5) 才是答案，0.6435 只是它的近似值。
  //   这一支只在含反三角时生效 —— 别的形状（sqrt(3)、2/3）走数值路径印得一样好。
  if (!s.general && s.exact && /asin|acos|atan/.test(s.exact)) return s.exact;
  // 通解直接印符号式：它是一族数，压成 k=0 那个数值就把周期信息丢了。
  if (s.general) {
    try {
      const e = show(s.ast);
      if (e) return e;
    } catch { /* 落到下面 */ }
  }
  if (isFinite(val)) {
    const r = Math.round(val);
    if (Math.abs(val - r) < 1e-10) return String(r);

    for (const den of [2, 3, 4, 6, 8, 12]) {
      const t = val * den;
      if (Math.abs(t - Math.round(t)) < 1e-10) return `${Math.round(t)}/${den}`;
    }

    // π 的有理倍：三角方程的解天然带 π。
    //   不识别这一支，asin(1/2) 就永远停在「反三角没算」——数值明明算出来了
    //   （0.5236），印出来却还是个没求值的函数名，等于没解。
    //   π 的倍数不会被上面的分数判据吃掉（π*2=6.28 不是整数），放在这里不冲突。
    for (const den of [1, 2, 3, 4, 6, 12]) {
      const t = val * den / Math.PI;
      if (Math.abs(t - Math.round(t)) < 1e-10) {
        const n = Math.round(t);
        const sg = n < 0 ? '-' : '';
        const a = Math.abs(n);
        const head = a === 1 ? '' : String(a);
        return den === 1 ? `${sg}${head}pi` : `${sg}${head}pi/${den}`;
      }
    }

    // 平方根：val² 是有理数就写 √k。√2 比 1.4142136 好读得多。
    const sq = val * val;
    for (const den of [1, 2, 3]) {
      if (Math.abs(sq * den - Math.round(sq * den)) < 1e-10) {
        let k = Math.round(sq * den);
        if (k > 1) {
          const sg = val < 0 ? '-' : '';
          // 提取平方因子：sqrt(27) 写成 3sqrt(3)。
          //   27 和 3 是同一个数，但 sqrt(27) 读不出「它是 3 倍根号 3」，
          //   而下一步要拿它跟别的根号比大小的时候，这个形式才是能用的。
          let out = 1;
          for (let f = 2; f * f <= k; f++) {
            while (k % (f * f) === 0) { k /= f * f; out *= f; }
          }
          const head = out > 1 ? String(out) : '';
          return den === 1 ? `${sg}${head}sqrt(${k})` : `${sg}${head}sqrt(${k}/${den})`;
        }
      }
    }
  }
  // 数值不干净：符号式更准，也更能看出它是什么（e^3、pi/6）
  try {
    const e = show(s.ast);
    if (e && e.length <= 24 && !/\d{6,}/.test(e)) return e;
  } catch { /* 用数值兜底 */ }
  return fmtNum(val);
}

/** 代回验算：两边各算一遍。这是唯一的判对方式，不看推导过程。 */
function checkRoot(L, R, v, val) {
  if (!isFinite(val)) return { ok: false, lv: NaN, rv: NaN };
  try {
    const lv = evalAt(L, { ...ENV, [v]: val });
    const rv = evalAt(R, { ...ENV, [v]: val });
    const tol = 1e-7 * Math.max(1, Math.abs(lv), Math.abs(rv));
    return { ok: Math.abs(lv - rv) <= tol, lv, rv };
  } catch { return { ok: false, lv: NaN, rv: NaN }; }
}

/** 调试用：把内部件暴露出来，回归和排查时要看匹配过程。 */
export const _debug = { formOf, matchPat, inst, polyBind, eqIndexOf, guardOk };
