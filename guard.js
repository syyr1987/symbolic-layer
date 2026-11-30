/**
 * 守卫表达式求值。
 *
 * 守卫是什么：法则的「前提绑上了还不够，还得满足这个条件」。
 *   比如 coord_perp 要推 perp_ll(?ab,?cd)，光有两条斜率不够，
 *   还得 k1·k2 = -1。这个条件就是 guard。
 *
 * 为什么不用 eval / new Function：
 *   守卫是**数据**（写在 sememes.json 里），不是代码。用 eval 求值等于让数据变成
 *   代码 —— 一条写错的守卫能把整个进程带崩，而且崩在哪儿查不出来。
 *   语法又极简（四则 + 比较 + 与或），自己写递归下降比把 eval 放进来便宜得多。
 *
 * 为什么不用 calc_eval.js：
 *   那个是多项式求值器，只认算术，不认 == 和 &&。给它加比较运算会把
 *   「恒等式证明」那条路一起搅浑 —— 那条路的输入是纯多项式，不该出现布尔值。
 *
 * 为什么比较一律带容差：
 *   坐标、边长都是有限小数，但开方出来的无理数误差在 1e-15 量级。
 *   1e-9 对中学题足够，也不会把「差 1e-7 的两个数」误判成相等 ——
 *   中学题的坐标差至少是 1e-3 量级。
 *
 * 语法：
 *   expr    := or
 *   or      := and ('||' and)*
 *   and     := cmp ('&&' cmp)*
 *   cmp     := add (('=='|'!='|'<='|'>='|'<'|'>') add)?
 *   add     := mul (('+'|'-') mul)*
 *   mul     := unary (('*'|'/') unary)*
 *   unary   := '-' unary | primary
 *   primary := number | '?'ident | '(' expr ')'
 */

const TOL = 1e-9;

const CMP = new Set(['==', '!=', '<=', '>=', '<', '>']);

/** 绑定值 → 数字。
 *
 *  为什么不直接 Number()：坐标走根式域，`coord(A, 1/4, 0)` 里的值是 `1/4`，
 *  `Number('1/4')` 是 NaN，于是所有带分数的守卫都静默不通过。
 *  分数在坐标里太常见（中点、斜率 1/3 的截距），必须认。
 *
 *  根式串（`sqrt(2)`）仍然返回 NaN —— 它没有精确的十进制值，
 *  拿浮点去比 `==` 只会比出「不等」。要支持根式得先把两边平方，
 *  那是另一件事，等真需要再说，不在这里假装支持。
 */
export function numOf(x) {
  const t = String(x).trim();
  const m = /^(-?\d+)\/(\d+)$/.exec(t);
  if (m) return Number(m[1]) / Number(m[2]);
  // 根式串：坐标里 sqrt(3) 很常见（等边三角形的高、60° 角的两边）。
  //   不认的话，带根式坐标的那条法则永远过不了守卫，而且是静默的 ——
  //   NaN 参与任何比较都是 false，看起来像「条件不满足」，实际是「读不懂」。
  //   实测：coord_area 在 (0,0)(2,0)(0,sqrt(3)) 上一条都不推。
  //
  //   转浮点是可接受的：守卫只做**判断**，算出来的值仍然走根式域。
  //   两个根式的差至少是 1e-3 量级，1e-9 的容差判得清。
  const m2 = /^sqrt\(([^()]+)\)$/.exec(t);
  if (m2) {
    const v = numOf(m2[1]);
    return Number.isFinite(v) && v >= 0 ? Math.sqrt(v) : NaN;
  }
  // 带分母的根式：`sqrt(3)/2`、`-sqrt(3)/2`。
  //   等边三角形第三点写成 C(0.5, sqrt(3)/2) 是最常见的坐标题形态，
  //   不认这个写法，`coord_ang` 拿到 NaN，求 60° 角直接断。
  //   实测：这一步之前，「根式角」那条一直报「认出 3 个坐标点、要求 ∠BAC，但推不出来」——
  //   听起来像条件不够，实际是 numOf 读不懂那个数。
  const m3 = /^(-?(?:sqrt\([^()]+\)|\d+(?:\.\d+)?))\/(\d+(?:\.\d+)?)$/.exec(t);
  if (m3) {
    const a = numOf(m3[1]), b = Number(m3[2]);
    return Number.isFinite(a) && Number.isFinite(b) && b !== 0 ? a / b : NaN;
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : NaN;
}

/** 词法结果缓存。
 *
 *  守卫表达式是**数据**，全库就那么几十条，但求值次数是前向链的枚举量 ——
 *  坐标垂直判定有 4 个点前提，8 个点时一轮就是 8⁴ = 4096 次求值，
 *  12 轮五万次。每次都重新扫一遍字符串，实测 8 点题要 64 秒。
 *  缓存放这儿是最省的一刀：解析一次，后面全是查表。
 *
 *  不设上限：守卫条数由义原数量封顶，不会长。
 */
const TOK_CACHE = new Map();

function tokenize(s) {
  const hit = TOK_CACHE.get(s);
  if (hit) return hit;
  const t = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }

    const two = s.slice(i, i + 2);
    if (two === '&&' || two === '||' || CMP.has(two)) {
      t.push({ k: 'op', v: two }); i += 2; continue;
    }
    if ('+-*/<>()'.includes(c)) { t.push({ k: 'op', v: c }); i++; continue; }

    if (c === '?') {
      const m = /^\?([A-Za-z_][A-Za-z0-9_]*)/.exec(s.slice(i));
      if (!m) throw new Error(`守卫里 ? 后面没有变量名：${s.slice(i, i + 12)}`);
      t.push({ k: 'var', v: m[1] });
      i += m[0].length;
      continue;
    }

    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (m) { t.push({ k: 'num', v: Number(m[0]) }); i += m[0].length; continue; }

    throw new Error(`守卫里有不认识的字符「${c}」：${s}`);
  }
  TOK_CACHE.set(s, t);
  return t;
}

/**
 * 求一条守卫。
 *
 * @param {string} expr     守卫表达式，如 "?k1 * ?k2 == -1"
 * @param {object} bindings 绑定表，键带问号（和 refute.js 里 full 的格式一致）
 * @returns {boolean}       未绑定的变量按 NaN 处理 → 比较恒为 false → 这条跳过
 */
export function evalGuard(expr, bindings) {
  const toks = tokenize(String(expr));
  let p = 0;

  const peek = () => toks[p];
  const eat = v => { if (toks[p] && toks[p].v === v) { p++; return true; } return false; };

  function or() {
    let v = and();
    while (peek() && peek().v === '||') { p++; const r = and(); v = v || r; }
    return v;
  }

  function and() {
    let v = cmp();
    while (peek() && peek().v === '&&') { p++; const r = cmp(); v = v && r; }
    return v;
  }

  function cmp() {
    const a = add();
    const t = peek();
    if (!t || !CMP.has(t.v)) return a;
    p++;
    const b = add();
    switch (t.v) {
      case '==': return Math.abs(a - b) <= TOL;
      case '!=': return Math.abs(a - b) > TOL;
      case '<=': return a <= b + TOL;
      case '>=': return a >= b - TOL;
      case '<': return a < b - TOL;
      case '>': return a > b + TOL;
      default: return false;
    }
  }

  function add() {
    let v = mul();
    for (;;) {
      const t = peek();
      if (t && t.v === '+') { p++; v += mul(); }
      else if (t && t.v === '-') { p++; v -= mul(); }
      else return v;
    }
  }

  function mul() {
    let v = unary();
    for (;;) {
      const t = peek();
      if (t && t.v === '*') { p++; v *= unary(); }
      else if (t && t.v === '/') { p++; v /= unary(); }
      else return v;
    }
  }

  function unary() {
    if (eat('-')) return -unary();
    return primary();
  }

  function primary() {
    const t = peek();
    if (!t) throw new Error(`守卫表达式不完整：${expr}`);
    if (t.k === 'num') { p++; return t.v; }
    if (t.k === 'var') {
      p++;
      const raw = bindings && bindings['?' + t.v];
      // 未绑定 → NaN。NaN 参与任何比较都是 false，正好是「这条不成立」，
      //   不用另写一个「未绑定就跳过」的分支。
      if (raw === undefined || raw === null || raw === '') return NaN;
      return numOf(raw);
    }
    if (t.v === '(') {
      p++;
      const v = or();
      if (!eat(')')) throw new Error(`守卫括号不配对：${expr}`);
      return v;
    }
    throw new Error(`守卫里有不认识的记号「${t.v}」：${expr}`);
  }

  const r = or();
  if (p < toks.length) {
    throw new Error(`守卫表达式有多余内容（第 ${p} 个记号起）：${expr}`);
  }
  return !!r;
}

/**
 * 只做语法检查，不求值。
 *
 * 用途：加守卫的时候先扫一遍全库，把写错的表达式挑出来。
 *   守卫写错是**静默失效** —— 永远不通过，也不报错，和之前
 *   `sq(D,A, 1)` 那个字符串比对 bug 同一种病。
 *   这个函数就是防它的第一道闸。
 */
export function checkGuard(expr) {
  const toks = tokenize(String(expr));
  if (!toks.length) throw new Error('守卫表达式是空的');
  // 用一个「所有变量都绑到 1」的假绑定跑一遍，只验证语法和括号
  const probe = {};
  for (const t of toks) if (t.k === 'var') probe['?' + t.v] = 1;
  evalGuard(expr, probe);
  return true;
}
