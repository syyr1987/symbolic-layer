/**
 * 符号微分引擎（第一版）
 *
 * 为什么单独一个文件：义原层解决「导数是什么」，这里解决「x² 的导数怎么算」。
 *   两层不通用 —— 义原再多也长不出运算，运算再强也解释不了概念。
 *
 * 三层：
 *   1. 解析：字符串 → AST（递归下降 + 隐式乘法）
 *   2. 微分：AST → AST（规则表，递归）
 *   3. 化简：AST → AST（常量折叠 + 恒等式 + 同类项合并）
 *
 * 系数用分数精确表示，不用浮点 —— 1/3 就是 1/3，不会变成 0.3333。
 */

/* ══════════ 分数 ══════════ */

const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; };
const F = (n, d = 1) => { if (d === 0) throw new Error('分母不能为 0'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
const fadd = (a, b) => F(a.n * b.d + b.n * a.d, a.d * b.d);
const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
const fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
const fneg = a => F(-a.n, a.d);
const fisz = a => a.n === 0;
const fone = a => a.n === 1 && a.d === 1;
const fstr = a => (a.d === 1 ? String(a.n) : `${a.n}/${a.d}`);

const F0 = F(0), F1 = F(1);

/* ══════════ AST ══════════ */

const N = v => ({ t: 'n', v: F(v) });          // 数字（分数）
const NF = v => ({ t: 'n', v });                // 数字（已是分数）
const V = n => ({ t: 'v', n });                 // 变量
const ADD = (a, b) => ({ t: '+', a, b });
const MUL = (a, b) => ({ t: '*', a, b });
const POW = (a, b) => ({ t: '^', a, b });
const FN = (n, a) => ({ t: 'f', n, a });
const NEG = a => MUL(N(-1), a);

/* ══════════ 词法 ══════════ */

function lex(src) {
  const s = String(src).replace(/\s+/g, '');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const t = s.slice(i, j);
      if ((t.match(/\./g) || []).length > 1) throw new Error(`数字写错了：「${t}」`);
      if (t.includes('.')) {
        const [ip, fp = ''] = t.split('.');
        out.push({ k: 'num', v: F(Number(ip + fp) || 0, Math.pow(10, fp.length)) });
      } else out.push({ k: 'num', v: F(Number(t)) });
      i = j; continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
      // 「log2(」「log3(」这类带底数的对数：底数紧贴在函数名后面。
      //   不收的话 log2(x-1) 会被拆成 log × 2 × (x-1)，变量表里多出一个 log，
      //   定义域算成「变量不止一个」—— 报错还算好的，更常见是静默算成另一道题。
      if (s[j] && /[0-9]/.test(s[j]) && s[j + 1] === '(') {
        let k = j;
        while (k < s.length && /[0-9]/.test(s[k])) k++;
        if (s[k] === '(') { out.push({ k: 'id', v: s.slice(i, k) }); i = k; continue; }
      }
      out.push({ k: 'id', v: s.slice(i, j) });
      i = j; continue;
    }
    if ('+-*/^()'.includes(c)) { out.push({ k: c }); i++; continue; }
    throw new Error(`看不懂的字符：「${c}」`);
  }
  return out;
}

/* ══════════ 语法（递归下降）══════════ */

//   expr  := term (('+'|'-') term)*
//   term  := unary (('*'|'/') unary)*  |  隐式乘法
//   unary := '-' unary | power
//   power := atom ('^' unary)?
//   atom  := num | id | id '(' expr ')' | '(' expr ')'

function parse(src) {
  const T = lex(src);
  let p = 0;
  const peek = () => T[p];
  const eat = k => { if (!T[p] || T[p].k !== k) throw new Error(`这里该是 ${k}，实到 ${T[p] ? T[p].k : '结尾'}`); return T[p++]; };
  const isAtomStart = t => t && (t.k === 'num' || t.k === 'id' || t.k === '(');

  function expr() {
    let a = term();
    while (peek() && (peek().k === '+' || peek().k === '-')) {
      const op = T[p++].k;
      const b = term();
      a = op === '+' ? ADD(a, b) : ADD(a, NEG(b));
    }
    return a;
  }

  function term() {
    let a = unary();
    for (;;) {
      if (peek() && (peek().k === '*' || peek().k === '/')) {
        const op = T[p++].k;
        const b = unary();
        a = op === '*' ? MUL(a, b) : MUL(a, POW(b, N(-1)));
        continue;
      }
      // 隐式乘法：2x、3(x+1)、x sin(x)
      if (isAtomStart(peek())) { a = MUL(a, unary()); continue; }
      break;
    }
    return a;
  }

  function unary() {
    if (peek() && peek().k === '-') { p++; return NEG(unary()); }
    if (peek() && peek().k === '+') { p++; return unary(); }
    return power();
  }

  function power() {
    const a = atom();
    if (peek() && peek().k === '^') { p++; return POW(a, unary()); }
    return a;
  }

  function atom() {
    const t = peek();
    if (!t) throw new Error('表达式没写完');
    if (t.k === 'num') { p++; return NF(t.v); }
    if (t.k === '(') { p++; const e = expr(); eat(')'); return e; }
    if (t.k === 'id') {
      p++;
      const name = t.v;
      if (peek() && peek().k === '(') {
        p++; const arg = expr(); eat(')');
        return FN(name, arg);
      }
      return V(name);
    }
    throw new Error(`这里不该出现 ${t.k}`);
  }

  const r = expr();
  if (p < T.length) throw new Error(`还有没解析完的：${T.slice(p).map(x => x.k).join('')}`);
  return r;
}

/* ══════════ 化简 ══════════ */

const isNum = n => n.t === 'n';

// 指数是不是 1/2？x^(1/2) 和 x^0.5 是同一个东西，只是写法不同。
//   1/2 这种写法解析出来不是数字节点，是「1 乘 2 的负一次方」，所以得多认一种形状。
//   认不出来就会掉到「一般情形 u^v = e^(v ln u)」，算出 1/2*(x^1/2)/x 这种谁也看不懂的东西。
function isHalfExpo(e) {
  if (!e) return false;
  if (isNum(e)) return e.v.d === 2 && e.v.n === 1;
  const t = simp(e);
  if (isNum(t)) return t.v.d === 2 && t.v.n === 1;
  // 1/2 的写法太多：0.5、1/2、1·2^(-1)…逐种认形状认不完，而且漏一种就掉回 u^v 那条路。
  //   纯常数直接求值 —— 值等于 0.5 就是它，怎么写的不重要。
  if (!/[a-zA-Z]/.test(show(t))) {
    try { return Math.abs(evalAt(t, {}) - 0.5) < 1e-12; } catch { return false; }
  }
  return false;
}

// 跟自变量无关的常数表达式。1/3 解析出来是 1*3^(-1)，不是单个数字节点 ——
//   但它在求导里就是个系数，该走常数倍法则，不该走乘积法则。
function isConst(ast, v) {
  if (!ast) return true;
  if (ast.t === 'n') return true;
  if (ast.t === 'v') return ast.n !== v;
  if (ast.t === 'f') return false;
  return isConst(ast.a, v) && isConst(ast.b, v);
}

/** 把一个项拆成「系数 × 基」—— 基是去掉系数之后的部分 */
function splitTerm(n) {
  if (n.t === 'n') return { coef: n.v, base: null };
  // 数字的负整数次方就是分数：3^(-1) 是 1/3，是系数不是基。
  //   不认它的话，(1/3)*(3x²) 拆出来是 coef=1、base=3^(-1)，两个数被当成「基」相乘，
  //   化简就停在 3/3*x² —— 数学没错，但不是最简。
  if (n.t === '^' && isNum(n.a) && isNum(n.b) && n.b.v.d === 1 && n.b.v.n < 0) {
    let c = F(1);
    for (let i = 0; i < -n.b.v.n; i++) c = fdiv(c, n.a.v);
    return { coef: c, base: null };
  }
  if (n.t === '*') {
    const l = splitTerm(n.a), r = splitTerm(n.b);
    const coef = fmul(l.coef, r.coef);
    if (!l.base && !r.base) return { coef, base: null };
    if (!l.base) return { coef, base: r.base };
    if (!r.base) return { coef, base: l.base };
    // 两边都有基：系数相乘，基也相乘。
    //   不这么做的话 3(x²+1)² · 2x 会拆不开，显示成 3(x² + 1)^2*2x 而不是 6x(x² + 1)^2。
    return { coef, base: MUL(l.base, r.base) };
  }
  return { coef: F1, base: n };
}

const joinCoef = (coef, base) => {
  if (!base) return NF(coef);
  if (fisz(coef)) return N(0);
  if (fone(coef)) return base;
  return MUL(NF(coef), base);
};

function simp(n) {
  if (!n) return n;

  if (n.t === 'n') return n;
  if (n.t === 'v') return n;

  if (n.t === 'f') {
    const a = simp(n.a);
    // ln(e) = 1 —— 不化简的话 d(e^x) 会输出 e^x*ln(e)
    if (n.n === 'ln' && a.t === 'v' && a.n === 'e') return N(1);
    return FN(n.n, a);
  }

  if (n.t === '^') {
    const a = simp(n.a), b = simp(n.b);
    if (isNum(b)) {
      if (fisz(b.v)) return N(1);
      if (fone(b.v)) return a;
      if (fisz(b.v) === false && b.v.d === 1 && b.v.n === 0) return N(1);
    }
    if (isNum(a) && isNum(b) && b.v.d === 1 && b.v.n >= 0 && b.v.n <= 20) {
      // 常数幂：2^3 → 8
      const e = b.v.n;
      if (e >= 0 && e <= 20) {
        let r = F1;
        for (let i = 0; i < e; i++) r = fmul(r, a.v);
        return NF(r);
      }
    }
    if (isNum(a) && fone(a.v)) return N(1);
    // 幂的幂：(x²)^(-1) → x^(-2)
    if (a.t === '^' && isNum(a.b) && isNum(b)) return simp(POW(a.a, NF(fmul(a.b.v, b.v))));
    return POW(a, b);
  }

  if (n.t === '*') {
    const a = simp(n.a), b = simp(n.b);
    if (isNum(a) && isNum(b)) return NF(fmul(a.v, b.v));
    if (isNum(a) && fisz(a.v)) return N(0);
    if (isNum(b) && fisz(b.v)) return N(0);
    if (isNum(a) && fone(a.v)) return b;
    if (isNum(b) && fone(b.v)) return a;
    // 同底幂相乘：x^2 * x^3 → x^5
    if (a.t === '^' && b.t === '^' && show(a.a) === show(b.a) && isNum(a.b) && isNum(b.b)) {
      return simp(POW(a.a, NF(fadd(a.b.v, b.b.v))));
    }
    if (a.t === '^' && isNum(a.b) && show(a.a) === show(b)) {
      return simp(POW(b, NF(fadd(a.b.v, F1))));
    }
    if (b.t === '^' && isNum(b.b) && show(b.a) === show(a)) {
      return simp(POW(a, NF(fadd(b.b.v, F1))));
    }
    // 系数归到左边
    if (isNum(b) && !isNum(a)) return simp(MUL(b, a));
    // b 是以系数开头的乘法，a 不是数：把系数提上来
    //   cos(x²) * (2x) → 2 * (cos(x²) * x)
    if (b.t === '*' && isNum(b.a) && !isNum(a)) return simp(MUL(b.a, MUL(a, b.b)));
    // 反过来：a 是数、b 带系数，也要乘起来（3·(4·POW) → 12·POW）
    if (isNum(a) && b.t === '*' && isNum(b.a)) return simp(MUL(NF(fmul(a.v, b.a.v)), b.b));
    // 两边各自带系数就乘起来：3(x²+1)² · 2x → 6·(x·(x²+1)²)
    //   不合并的话 (x²+1)³ 的导数会显示成 3(x² + 1)^2*2x
    {
      const sa = splitTerm(a), sb = splitTerm(b);
      // 两边都只是数：直接乘成一个数。1/3 * 3 走这里。
      if (!sa.base && !sb.base) return NF(fmul(sa.coef, sb.coef));
      const c = fmul(sa.coef, sb.coef);
      // 系数都是 1 且两边都有基 —— 没有可合并的，原样返回。
      //   这里绝不能再 simp(MUL(...))，那会重进本分支无限递归。
      if (fone(c) && sa.base && sb.base) return MUL(a, b);   // 用 fone 不是 fisz：fisz 判的是等于 0
      // 有一边是纯系数：把系数乘进另一边。少了这一步，
      //   (1/3)*(3*x²) 化简出来是 3/3*x² —— 数学没错，但不是最简。
      if (!sa.base || !sb.base) return joinCoef(c, sa.base || sb.base);
      return joinCoef(c, simp(MUL(sa.base, sb.base)));
    }
  }

  if (n.t === '+') {
    // 拉平成一张加法表。
    //   注意只对子节点递归，不能对 n 自己再 simp —— 那会重新进这个分支，
    //   无限套下去（第一次实现就是这里栈溢出）。
    const flat = [];
    const push = x => {
      const s = simp(x);
      if (s.t === '+') { push(s.a); push(s.b); } else flat.push(s);
    };
    push(n.a); push(n.b);

    // 按基分组，系数相加
    const groups = new Map();
    const order = [];
    for (const t of flat) {
      const { coef, base } = splitTerm(t);
      const k = base ? show(base) : '§const';
      if (!groups.has(k)) { groups.set(k, { coef: F0, base }); order.push(k); }
      const g = groups.get(k);
      g.coef = fadd(g.coef, coef);
    }

    const parts = [];
    let constSum = F0;
    for (const k of order) {
      const g = groups.get(k);
      if (fisz(g.coef)) continue;
      if (k === '§const') { constSum = g.coef; continue; }
      parts.push(joinCoef(g.coef, g.base));
    }
    if (!fisz(constSum)) parts.push(NF(constSum));
    if (!parts.length) return N(0);
    if (parts.length === 1) return parts[0];
    // 常数项放最后
    parts.sort((x, y) => (isNum(x) ? 1 : 0) - (isNum(y) ? 1 : 0));
    let r = parts[0];
    for (let i = 1; i < parts.length; i++) r = ADD(r, parts[i]);
    return r;
  }

  return n;
}

/* ══════════ 输出 ══════════ */

const needParen = (n, prec) => {
  const P = { '+': 1, '*': 2, '^': 3, 'f': 4, 'n': 4, 'v': 4 };
  return (P[n.t] || 0) < prec;
};

function show(n, prec = 0) {
  if (!n) return '?';
  if (n.t === 'n') {
    const s = fstr(n.v);
    return (n.v.n < 0 && prec >= 2) ? `(${s})` : s;
  }
  if (n.t === 'v') return n.n;
  if (n.t === 'f') {
    // exp(u) 写成 e^u —— 数学上一样，但跟输入的 e^x 对齐，读起来才不别扭
    if (n.n === 'exp') {
      const inner = show(n.a);
      const wrap = (n.a.t === '+' || n.a.t === '*' || n.a.t === '^');
      return wrap ? `e^(${inner})` : `e^${inner}`;
    }
    return `${n.n}(${show(n.a)})`;
  }
  if (n.t === '^') {
    const a = needParen(n.a, 4) ? `(${show(n.a)})` : show(n.a);
    // 负指数写成分数：x^(-1) → 1/x，cos(x)^(-2) → 1/cos(x)^2
    if (n.b.t === 'n' && n.b.v.n < 0) {
      const pos = fneg(n.b.v);          // 分数对象，不是 AST
      if (pos.n === 1 && pos.d === 1) return `1/${a}`;
      const ps = show(NF(pos), 4);
      return `1/${a}^${ps.includes('/') ? `(${ps})` : ps}`;
    }
    // 指数只要不是单个原子，就得括号。
    //   ^ 是右结合，2^(x^2) 不加括号就印成 2^x^2 —— 读起来像 (2^x)^2，是另一个式子。
    //   原来这里只判了 + 和 *，漏了 ^ 本身。而漏的恰恰是幂叠幂这一种：
    //   链式法则最常产出的形状（e^(x^2)、(x^2+1)^(1/2)）全在它上面。
    let bs = (n.b.t === '+' || n.b.t === '*' || n.b.t === '^')
      ? `(${show(n.b)})` : show(n.b, 4);
    if (n.b.t === 'n' && n.b.v.d !== 1) bs = `(${bs})`;   // 分数指数必须加括号
    return `${a}^${bs}`;
  }
  if (n.t === '*') {
    // 分数乘以 π：写 π/6、5π/6、-π/2，不写 1/6π、5/6π、-1/2π。
    //   系数写在符号前面，对普通变量没歧义（1/6x 就是六分之一 x），
    //   但 π 是符号不是数：1/6π 到底是 (1/6)π 还是 1/(6π) 说不清，而 π/6 没有第二种读法。
    //   三角方程的通解全是这个形状，印错了整条解都读不动。
    if (n.a.t === 'n' && n.a.v.d !== 1 && n.b.t === 'v' && n.b.n === 'pi') {
      const { n: nn, d } = n.a.v;
      const sg = nn < 0 ? '-' : '';
      const a = Math.abs(nn);
      const head = a === 1 ? '' : String(a);
      const body = `${sg}${head}pi/${d}`;
      return prec >= 2 ? `(${body})` : body;
    }
    // 负系数把负号提到最前面：-3·sin(3x) → -3sin(3x)，不写成 (-3)sin(3x)
    if (n.a.t === 'n' && n.a.v.n < 0) {
      const inner = show(n.b, 3);
      const c = -n.a.v.n;
      const cs = fstr(F(c, n.a.v.d));
      // -1/2 · (1/x²) → -1/(2x²)，别写成 -1/21/x²
      if (inner.startsWith('1/')) {
        // -(c/d)·(1/X) = -c/(d·X)，分子是 c，分母是 d·X
        const num = c, den = n.a.v.d;
        const body = (den === 1 ? '' : String(den)) + inner.slice(2);
        const head = `-${num}/(${body})`;
        return prec >= 2 ? `(${head})` : head;
      }
      const head = (cs === '1') ? `-${inner}` : `-${cs}${inner}`;
      return prec >= 2 ? `(${head})` : head;
    }
    const L = show(n.a, 2), R = show(n.b, 2);
    // X · (1/Y) 直接写成分式：2x · 1/(x²+1) → 2x/(x² + 1)
    if (R.startsWith('1/')) return L.includes('/') ? `(${L})/(${R.slice(2)})` : `${L}/${R.slice(2)}`;
    // 数字挨着变量/括号时省略乘号：2x、2(x+1)
    if (n.a.t === 'n' && (n.b.t === 'v' || n.b.t === 'f')) return `${L}${R}`;
    // 但后面跟的是分数形态（1/x）时不能省，否则 1/2 · 1/√x 会粘成 1/21/√x
    if (n.a.t === 'n' && n.b.t === '^') return `${L}*${R}`;
    return `${L}*${R}`;
  }
  if (n.t === '+') {
    const A = show(n.a, 1);
    const Bn = n.b;
    let body;
    // a + (-1*b) 写成 a - b
    if (Bn.t === '*' && Bn.a.t === 'n' && Bn.a.v.n < 0) {
      const pos = fneg(Bn.a.v);
      const inner = fone(pos) ? show(Bn.b, 1) : show(MUL(NF(pos), Bn.b), 1);
      body = `${A} - ${inner}`;
    } else if (Bn.t === 'n' && Bn.v.n < 0) {
      body = `${A} - ${show(NF(fneg(Bn.v)), 1)}`;
    } else {
      body = `${A} + ${show(Bn, 1)}`;
    }
    // 加减法优先级最低，被乘法/乘方当操作数时必须带括号。
    //   不带的话 2*(x-1) 会显示成 2*x - 1 —— 这是两个完全不同的式子。
    //   之前漏了这个判断，积分结果里的 2*(x·eˣ - eˣ) 全被显示成 2x·eˣ - eˣ，
    //   看着像算错了，其实 AST 是对的，只是印错了。
    return prec >= 2 ? `(${body})` : body;
  }
  return '?';
}

/** 负号写好看点：+ -3 → - 3 */
function pretty(n) {
  return show(n).replace(/\+ -/g, '- ').replace(/\* 1\/|\s+/g, m => m).replace(/\s+/g, ' ').trim();
}

/* ══════════ 微分 ══════════ */

const D = { x: null };  // 当前对谁求导

/* ══════════ 义原法则 ══════════ */

// 求导规则本来全是 diff() 里的 if-else。搬到义原库之后，规则变成节点：
//   能查（这个函数有没有法则）、能挂依据（from 指回定义或别的法则）、
//   能被别的规则引用（正切的法则 from 就挂着正弦和余弦两条）。
//   这里只做两件事：把法则的 form 模板解析成 AST，把模板变量换成实际的子表达式。
//   规则本身一条不写死 —— 以后加新函数只加数据，不改这个文件。
//
// 单轨（2026-11-12 拆完兜底）：义原里查不到法则就是查不到，不再回落到硬编码。
//   留着兜底最贵的代价不是代码量，是它让人以为「义原没接上」和「义原接上了但算错」
//   是同一件事 —— 补记九里修 log 就修在已经死掉的那份 if-else 上。

let SEM = null;
let CALC_IDX = null;

// 演算记忆的钩子。用注入而不是直接 import ——
//   memory.js 要 import calculus.js 的 parse/simp，直接互相 import 会成环。
//   不接也能跑，只是记不住：这条链路必须在「没记忆」时也成立。
let MEMORY = null;
export function setMemoryHooks(h) { MEMORY = h; }

// 从定义推的钩子。同样用注入：definition.js 要 import 本文件的 parse/isNum，
//   直接互相 import 会成环。不接也能跑，只是证明链停在「依据某法则」，落不到定义。
let DEFINITION = null;
export function setDefinitionHooks(h) { DEFINITION = h; }

/** 注入义原库。换库要重建索引，不然 calc_name 还指着旧的那份。 */
export function setSememes(s) {
  SEM = s;
  CALC_IDX = null;
}

// AST 里的名字 → 义原 key。两类：
//   函数义原带 calc_name（sin → sine|正弦），法则本身带 for_calc（pow → 幂函数法则）。
//   运算节点（+、*、^）没有对应的函数义原，所以法则得自己报名字。
function calcIndexOf() {
  if (CALC_IDX) return CALC_IDX;
  CALC_IDX = new Map();
  if (SEM) {
    // 索引里直接存解析好的命中结果，不存 key ——
    //   不然每次求导都要「先拿到 key，再去 SEM 里翻一遍」，两次查表。
    //   这类开销单看不值一提，可它落在每一次求导上。
    for (const [k, v] of Object.entries(SEM)) {
      if (!v) continue;
      // 运算法则自己报名字（+ * ^ 在 AST 里是运算符，没有函数义原可挂）
      if (v.form && v.for_calc) {
        CALC_IDX.set(v.for_calc, { sem: null, ruleKey: k, rule: v });
      }
      // 函数义原顺着 derive_rule 找它那条法则
      if (v.calc_name && v.derive_rule) {
        const rule = SEM[v.derive_rule];
        if (rule && rule.form) {
          CALC_IDX.set(v.calc_name, { sem: k, ruleKey: v.derive_rule, rule });
        }
      }
    }
  }
  return CALC_IDX;
}

/** 取出当前注入的义原库。回归要临时抽掉一条法则来验证「没有兜底」，需要它。 */
export function getSememes() { return SEM; }

/** 查一个 AST 名字对应的求导法则。查不到返回 null —— 调用方必须报错，不许兜底。 */
function ruleOfCalcName(name) {
  return calcIndexOf().get(name) || null;
}

/** 往依据链里记一条。记不上就返回 false，调用方不关心。
 *
 *  为什么不直接 trace.push：义原库可能没有这一条（比如兜底路径），
 *  散在各处写 SEM && SEM[key] 判断容易漏，漏了就成了一条看不见的缺项。
 */
function pushRule(trace, key, extra) {
  if (!trace) return false;
  const R = SEM && SEM[key];
  if (!R) return false;
  trace.push({ ruleKey: key, zh: R.zh, form: R.form, why: R.note, from: R.from, sem: R, ...extra });
  return true;
}

/** 把法则的 form 套到实际表达式上。
 *
 * 一条法则可以给两种写法：form 是通例，form_num 是「系数是数字」时的写法。
 *   常数倍法则就是这样：数字系数写前面（3x²），字母系数写后面（2xy）。
 *   数学上一样，写出来不一样 —— 而人看的是写出来的那个。
 *   哪种用哪个，法则自己在义原库里声明，代码不认具体法则。
 */
// 法则的 form 是常量字符串，解析结果可以一直留着 —— 不然每次求导都要把
//   'n*u^(n-1)*du' 重新解析一遍。这是义原路径比 if-else 慢的主要来源。
/** 把 form 里的占位符（u / du / n / c / v）换成实际的 AST 子树。 */
function subst(ast, map) {
  if (!ast) return ast;
  if (ast.t === 'v') return Object.prototype.hasOwnProperty.call(map, ast.n) ? map[ast.n] : ast;
  if (ast.t === 'n') return ast;
  if (ast.t === 'f') return { ...ast, a: subst(ast.a, map) };
  return { ...ast, a: subst(ast.a, map), b: subst(ast.b, map) };
}

const FORM_AST = new Map();
function formAst(s) {
  let a = FORM_AST.get(s);
  if (!a) { a = parse(s); FORM_AST.set(s, a); }
  return a;
}

function applyForm(rule, bind) {
  // 系数化简后是个纯数字吗？1/3 解析出来是 1*3^(-1)，simp 之后是 3^(-1)，
  //   不是单个数字节点 —— 所以不能只看 t === 'n'，要看化简后的样子里有没有字母。
  //   只有声明了 form_num 的法则才需要算这个（现在就常数倍法则一条）。
  const useNum = rule.form_num && bind.c && !/[a-zA-Z]/.test(show(simp(bind.c)));
  return subst(formAst(useNum ? rule.form_num : rule.form), bind);
}

function diff(n, v, trace) {
  if (n.t === 'n') return N(0);
  if (n.t === 'v') return n.n === v ? N(1) : N(0);

  if (n.t === '+') {
    // 减法在 AST 里是 a + (−1)·b，所以这一支把和、差都管了。
    const R = ruleOfCalcName('add');
    if (!R) throw new Error('缺「和差求导法则」：义原库里 sum_rule 没有 form，或没声明 for_calc: add');
    if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from });
    return applyForm(R.rule, { du: diff(n.a, v, trace), dv: diff(n.b, v, trace) });
  }

  if (n.t === '*') {
    // 常数乘：一边是纯数字。这是乘积法则的特例，单列出来 ——
    //   不然 1/3*x³ 求导报「乘积法则」，数学上没错，但看不出「常数提出来」这回事。
    const cst = isConst(n.a, v) ? n.a : (isConst(n.b, v) ? n.b : null);
    if (cst) {
      const R = ruleOfCalcName('cst');
      if (!R) throw new Error('缺「常数倍求导法则」：义原库里 constant_multiple_rule 没有 form，或没声明 for_calc: cst');
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from });
      const other = isConst(n.a, v) ? n.b : n.a;
      return applyForm(R.rule, { c: cst, u: other, du: diff(other, v, trace) });
    }
    const R = ruleOfCalcName('mul');
    if (!R) throw new Error('缺「乘积求导法则」：义原库里 product_rule 没有 form，或没声明 for_calc: mul');
    if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from });
    return applyForm(R.rule, {
      u: n.a, v: n.b, du: diff(n.a, v, trace), dv: diff(n.b, v, trace),
    });
  }

  if (n.t === '^') {
    const base = n.a, exp = n.b;

    // x^(1/2) 就是 √x。同一个东西两种写法，不该给两个形态的答案。
    //   归一放在入口，不是给幂法则打特例补丁 —— 它压根不是「幂」，是开方。
    //   不归一的话，x^0.5 套 power_rule 印成 (1/2)/(x^(1/2))，
    //   而 根号x 套 sqrt_rule 印成 1/(2sqrt(x))。数学等价，看着像两个答案，
    //   用户会以为其中一个是错的。这种「都对但不一样」比错更让人困惑。
    // 底或指数里含 v、而且不是纯变量 ⇒ 复合。链式法则是主因，先记。
    //   x^2 不算复合（底就是 x，内层没东西可拆）；(x^2+1)^(1/2) 算。
    const baseIsVar = base.t === 'v' && base.n === v;
    const expIsVar = exp.t === 'v' && exp.n === v;
    if (!baseIsVar && !expIsVar) pushRule(trace, 'chain_rule|链式法则');

    // 以下四路，每一路都必须落到一条义原法则上。
    //   原来这四路里三路有 if-else 兜底，兜底不记依据、也从不被验证 ——
    //   log 的 x/ln(10) 就是在兜底里躺了十几轮。现在缺了就抛，不许静默算。
    if (isHalfExpo(exp)) {
      const R = ruleOfCalcName('sqrt');
      if (!R) throw new Error('缺「平方根求导法则」：义原库里 sqrt_rule 没有 form');
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, sem: R.sem });
      const du = diff(base, v, trace);
      return applyForm(R.rule, { u: base, du });
    }

    if (isNum(exp)) {
      // 幂函数：底在变、指数是常数。这是最典型的一条，义原里叫 power_rule。
      const R = ruleOfCalcName('pow');
      if (!R) throw new Error('缺「幂函数求导法则」：义原库里 power_rule 没有 form，或没声明 for_calc: pow');
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, n: fstr(exp.v) });
      return applyForm(R.rule, {
        n: NF(exp.v), u: base, du: diff(base, v, trace),
      });
    }
    if (base.t === 'v' && base.n === 'e') {
      // e^u 就是 exp(u)，同一条法则。底数是 e 的时候 ln(e)=1，那一项直接消失。
      const R = ruleOfCalcName('exp');
      if (!R) throw new Error('缺「指数函数求导法则」：义原库里 exp_rule 没有 form');
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, sem: R.sem });
      return applyForm(R.rule, { u: exp, du: diff(exp, v, trace) });
    }
    if (isNum(base)) {
      // 底是常数、指数在变 —— 跟幂法则正好反过来。2^x 这类。
      const R = ruleOfCalcName('genexp');
      if (!R) throw new Error('缺「一般指数求导法则」：义原库里 general_exponential_rule 没有 form');
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, sem: R.sem });
      return applyForm(R.rule, { a: base, u: exp, du: diff(exp, v, trace) });
    }
    // 一般情形：底和指数都在变（x^x）。幂法则和指数法则都不适用。
    const R = ruleOfCalcName('genpow');
    if (!R) throw new Error('缺「一般幂求导法则」：义原库里 general_power_rule 没有 form');
    if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, sem: R.sem });
    return applyForm(R.rule, {
      u: base, v: exp, du: diff(base, v, trace), dv: diff(exp, v, trace),
    });
  }

  if (n.t === 'f') {
    // lg 就是 log —— 中文教材里两个都指底 10。同一个东西两种写法，
    //   不该一个走义原、一个掉进 if-else 兜底（兜底不记依据，用户看到的是「为什么」空白）。
    //   归一放在入口，和 x^(1/2) 认成 sqrt 是同一个做法。
    if (n.n === 'lg') n = { ...n, n: 'log' };
    const u = n.a;
    // 内层不是自变量 ⇒ 这是复合函数，链式法则是主因，得先记下来。
    //   不记这一条，sin(x^2) 的依据就只剩「正弦求导法则、幂函数求导法则」——
    //   看起来像两个法则各自单独用过，而真正把它们接起来的那条反而消失了。
    //   依据链缺了主因，比缺细节更糟：读者会以为这题不需要链式。
    if (!(u.t === 'v' && u.n === v)) pushRule(trace, 'chain_rule|链式法则');
    const du = diff(u, v, trace);
    // 先看义原库里有没有这个函数的求导法则
    const R = ruleOfCalcName(n.n);
    if (R) {
      if (trace) trace.push({ ruleKey: R.ruleKey, zh: R.rule.zh, form: R.rule.form, why: R.rule.note, from: R.rule.from, sem: R.sem });
      return applyForm(R.rule, { u, du });
    }
    // 这里原来是一整排 if-else：sin/cos/tan/ln/log/sqrt/exp/asin/acos/atan 各一条硬编码公式。
    //   那是「计算器」的样子 —— 公式写死在代码里，义原库里有没有那条法则无所谓。
    //   问题不在于它会算错，而在于它绕开了义原：兜底算出来的结果不带依据，
    //   也不受「义原库里 form 对不对」这套检查约束。log 的 x/ln(10) 就是这么躺了十几轮。
    //   现在拆掉 —— 义原库里没有，就明说没有。
    throw new Error(`缺「${n.n}」的求导法则：义原库里没有哪个函数义原的 calc_name 是 ${n.n}，`
      + `或者它指向的 derive_rule 没有 form`);
  }

  throw new Error('微分：看不懂的节点');
}

/* ══════════ 对外 ══════════ */

/**
 * 求导。返回 { ast, text, steps }
 *   d('x^3+2x')  →  '3x^2 + 2'
 */
/* ══════════ 证明：把法则的依据一路展开到底 ══════════ */

// 一条法则凭什么成立？`from` 字段写着它引了谁。
//   顺着 from 一路走，能走到两种终点：
//     ① 导数（定义）—— 证明的根，不再往下
//     ② 定理（如二项式定理）—— 数学上已经证过的东西
//   这条路是自动走出来的，不是我手写的推导稿 —— 义原库里怎么记，就怎么展开。
//
// 正则方案给不出这个：它只有结果，没有「凭什么」。要让它能解释，
//   就得把每条法则的依据也写进代码，那时候它就不是计算器了，是另一套义原库。

const PROOF_DEPTH_MAX = 6;

function lineageOf(key, depth = 0, path = new Set(), seen = new Set(), out = []) {
  // 只在「同一条路径上」防环，不在整棵树里全局去重。
  //   全局去重会出事：余弦法则和正弦法则都依据导数，正弦先展开把导数占了，
  //   余弦那边就显示成「余弦法则不依据导数」—— 看着像漏了依据，其实是被人占了位。
  if (path.has(key) || depth > PROOF_DEPTH_MAX) return out;
  const n = SEM && SEM[key];
  if (!n) { out.push({ key, depth, missing: true }); return out; }
  // 同一个依据在一棵树里只展开一次，后面再遇到就只记一笔「见上」。
  //   不标的话，一条证明里「导数」会重复出现七八次，看不出层次，只剩噪音。
  const done = seen.has(key);
  out.push({
    key, depth,
    ref: done,
    zh: n.zh || key.split('|')[1],
    note: n.note || '',
    up: n.up || [],
    isRule: !!n.form,
    // 元法则：有 form，但 form 里的占位符套不出来（链式法则的 df 不是占位符）。
    //   它不是一个能直接套的公式，是十条法则的共同结构 —— 每条法则的 form 里那个 du 就是它。
    meta: !!n.meta,
    // 走到底了：不再有 from，或者 from 已经指不出东西
    terminal: !(n.from && n.from.length),
  });
  if (done) return out;
  seen.add(key);
  const next = new Set(path); next.add(key);
  for (const f of n.from || []) lineageOf(f, depth + 1, next, seen, out);
  return out;
}

/**
 * 求导 + 证明展开。
 *   返回的 proof 里，每条法则都带一条 chain：它依据什么，那些依据又依据什么。
 *   链尾是「导数」（定义）或某条定理 —— 那就是这条法则的根。
 */
export function prove(src, v = 'x') {
  const r = d(src, v);
  // 每条法则各展开各的 —— 共用一张 seen 会让后面的法则漏掉前面已经走过的依据，
  //   看着像「幂法则不依据导数」，其实是被人占了位。
  const proof = r.why.map(w => ({ ...w, chain: lineageOf(w.ruleKey) }));
  // 证明的根 —— 这条推导最后落在哪几个不可再推的东西上。
  //   记进记忆：以后问「这条凭什么」不用重走一遍链，根就在记录里。
  const roots = [...new Set(proof.flatMap(w => w.chain.filter(c => c.terminal).map(c => c.key)))];
  const mem = MEMORY ? MEMORY.remember(src, v, show(r.ast), r.why.map(w => w.ruleKey), roots) : null;
  // 从定义推一遍。能推就带上，推不了就带上为什么推不了 ——
  //   不给的话，证明链只到「依据导数」这句声明，落不到 f'(x)=lim[...]/h 上。
  const definition = DEFINITION ? DEFINITION.deriveFromDefinition(src, v) : null;
  return { ...r, proof, roots, mem, definition };
}

export function d(src, v = 'x', opts = {}) {
  const ast = parse(src);
  const trace = [];
  const raw = diff(ast, v, trace);
  const out = simp(raw);
  // 推导链：同一条法则在一条链里只报一次，按第一次触发的顺序排。
  //   递归时同一法则会被不同分支各触发一次（x² 求导里幂法则走两遍），平铺着报出去是噪音。
  //   留一条就够 —— 说清「用了哪些法则」比说清「用了多少次」有用。
  const seen = new Set();
  const why = trace.filter(w => {
    if (seen.has(w.ruleKey)) return false;
    seen.add(w.ruleKey);
    return true;
  });
  // opts.remember === false 时不记 —— 对账过程本身也在算，那些演算不是「我回答过的」，
  //   记进去会把经验池搅浑：每验一次就多一批「为了验而算」的记录。
  const mem = (MEMORY && opts.remember !== false)
    ? MEMORY.remember(src, v, show(out), why.map(w => w.ruleKey), []) : null;
  return {
    input: src,
    var: v,
    ast: out,
    raw: show(raw),
    text: pretty(out),
    // 推导链：这一步用了哪几条法则、每条的依据是什么。
    //   走义原路径时每条法则都会挂依据；空数组表示这一步本来就没用到法则（对常数求导）。
    why,
    // 记一笔：算过什么、用了哪些法则。注意这里只是「记」，不拿记忆去替代计算 ——
    //   记忆当缓存用就退化成缓存了，出错了照样返回。每次都算，算完跟记忆比。
    mem,
  };
}

/** 只在一点上求值（用来验算）*/
export function evalAt(n, env = {}) {
  if (n.t === 'n') return n.v.n / n.v.d;
  if (n.t === 'v') {
    if (n.n === 'e') return Math.E;
    if (!(n.n in env)) throw new Error(`变量 ${n.n} 没给值`);
    return env[n.n];
  }
  if (n.t === '+') return evalAt(n.a, env) + evalAt(n.b, env);
  if (n.t === '*') return evalAt(n.a, env) * evalAt(n.b, env);
  if (n.t === '^') {
    const b = evalAt(n.a, env), e = evalAt(n.b, env);
    // 负数开奇次方：Math.pow(-8, 1/3) 给 NaN，但数学上是 -2。
    //   Math.pow 对负底数的分数幂只定义了非实数情形，这里把实数那一支补上。
    //   不补的话 x^3 = -1 会解成「无实根」，而它明摆着有根。
    if (b < 0 && !Number.isInteger(e)) {
      const inv = 1 / e;
      const k = Math.round(inv);
      if (Math.abs(inv - k) < 1e-9 && Math.abs(k % 2) === 1) return -Math.pow(-b, e);
    }
    return Math.pow(b, e);
  }
  if (n.t === 'f') {
    const u = evalAt(n.a, env);
    const m = { sin: Math.sin, cos: Math.cos, tan: Math.tan, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, exp: Math.exp, asin: Math.asin, acos: Math.acos, atan: Math.atan, abs: Math.abs, log2: Math.log2, lg: Math.log10 };
    if (!m[n.n]) throw new Error(`不认识的函数 ${n.n}`);
    return m[n.n](u);
  }
  throw new Error('求值：看不懂的节点');
}

/** 数值验算：中心差分 */
export function checkByNumeric(src, v = 'x', at = 1) {
  const f = parse(src);
  const g = simp(diff(f, v));
  const h = 1e-6;
  const num = (evalAt(f, { [v]: at + h }) - evalAt(f, { [v]: at - h })) / (2 * h);
  const sym = evalAt(g, { [v]: at, e: Math.E });
  return { at, numeric: num, symbolic: sym, ok: Math.abs(num - sym) < 1e-4 };
}

// 供 integrate.js / limit.js 复用：AST 构造器 + 分数运算 + 化简
export {
  parse, simp, show, pretty, diff,
  N, NF, V, ADD, MUL, POW, FN, NEG,
  F, F0, F1, fadd, fsub, fmul, fdiv, fneg, fisz, fone, fstr,
  isNum,
};

const isZero = n => isNum(n) && fisz(n.v);

export const CAPABILITY = {
  name: 'differentiation|求导',
  kind: 'symbolic',
  solver: 'd',
  note: '符号微分。照着规则算，永远有答案。',
};
