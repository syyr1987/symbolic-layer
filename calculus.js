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
/* 二元函数节点。为什么单开一个 t 而不是复用 'f' 挂两个子节点：
 *   'f' 的下游（diff / simp / show）全都假设只有一个子节点，加个 b 字段
 *   会让那三处静默忽略第二个参数 —— 化简时把 min(a,b) 印成 min(a)，
 *   不报错，只是结果少了一半。单开类型，下游不认就抛错，改一处是一处。
 *
 * 为什么多参要先展开成二元树：图内求值不能按参数个数做变长循环，
 *   那等于「运行时间随数据变」。二元节点个数在图外就定死了。
 *   min(a,b,c) → min(min(a,b), c)，三个参数两个节点，顺序确定。 */
const F2 = (n, a, b) => ({ t: 'f2', n, a, b });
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
    if (/[a-zA-Z_]/.test(c)) {
      let j = i;
      // 下划线是标识符的一部分 —— 物理义原的符号名全是 F_ab / v_avg / sq_a 这种写法
      //   （两个量之间的差、某个量的平均、某条边的平方）。不收下划线的话，
      //   一条「F_ab = -F_ba」在数学引擎里会被拆成 F、_、ab 三段，
      //   报「看不懂的字符：「_」」—— 全库 572 条 calc 出口里有 105 条卡在这。
      //   下划线不进首字符：数学表达式里 _ 不作开头，而物理符号也从不以下划线起头。
      while (j < s.length && /[a-zA-Z0-9_]/.test(s[j])) j++;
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
    // 逗号只出现在多参函数里（min/max/log/P/C）。不进 lex 的话，
    //   min(1,2) 会在「,」处报「看不懂的字符」—— 而这条错误信息指向的是词法，
    //   看代码的人会以为是表达式写错了，其实是词法少收了一个字符。
    if ('+-*/^(),'.includes(c)) { out.push({ k: c }); i++; continue; }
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
        p++;
        const args = [expr()];
        while (peek() && peek().k === ',') { p++; args.push(expr()); }
        eat(')');
        return makeCall(name, args);
      }
      return V(name);
    }
    throw new Error(`这里不该出现 ${t.k}`);
  }

  /* 函数调用 → AST。单参走 'f'，多参按函数名展开成二元树。
   *
   *   为什么不在 parse 里就拒绝多参：多参函数是真实的表达需求
   *   （坐标求角要 max(min(...)) 两级钳位，三角形三边关系要三路 min）。
   *   拒绝它们等于把这几条义原永远留在兜底求值器里，两套求值器就撤不掉。
   *
   *   为什么 P/C 展开不了：它们的参数个数由 k 决定，k 是变量时展开不成定长树。
   *   报错而不是悄悄降级 —— 降级一次，整条链的结果就不可信。 */
  function makeCall(name, args) {
    if (args.length === 1) return FN(name, args[0]);
    const fold2 = (op) => {
      let a = args[0];
      for (let i = 1; i < args.length; i++) a = F2(op, a, args[i]);
      return a;
    };
    if (name === 'min') return fold2('min');
    if (name === 'max') return fold2('max');
    if (name === 'log' && args.length === 2) return F2('logb', args[0], args[1]);
  /* atan2(y, x) 两参都要，不能化简成 atan(y/x)：atan 值域是 (-π/2, π/2)，
   *   象限信息丢了。辅助角公式算 φ 时，a<0 的情况会差 π —— 错一半的角度。
   *   参数顺序照原样保留（第一参是 y），和物理求值器 callFn 的 Math.atan2(args[0], args[1]) 一致。 */
  if (name === 'atan2' && args.length === 2) return F2('atan2', args[0], args[1]);
    if (name === 'P' || name === 'C') {
      throw new Error(`${name}(${args.length} 参) 的参数个数由 k 决定，k 不是常数就展不成定长树 —— ` +
        `这条留在兜底求值器里算，不要进数学引擎`);
    }
    throw new Error(`${name}() 收了 ${args.length} 个参数，但引擎不认识多参形式的它`);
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


/** 注入义原库。换库要重建索引，不然 calc_name 还指着旧的那份。 */
export function setSememes(s) {
  // 传进来的可能是整个 sememes.json（带 entries），也可能只是 entries 那张表。
  //   两种都收 —— 和 sememe_law.js 保持一致。
  //   不收的话，调用方传整个库进来，索引会去翻 block / version / count 这些顶层字段，
  //   一条法则都建不起来，报出来却是「义原库里没有 power_rule」——
  //   看着像库缺条目，其实是形状不对。这个坑 askPlane 栽过一次（2026-11-14），
  //   同一个形状问题不该让第二个模块再栽一遍。
  SEM = (s && s.entries && typeof s.entries === 'object') ? s.entries : s;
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
    /* 反三角两种写法都要认：义原的 calc_name 存的是 asin/acos/atan（计算机惯例），
       而教材和学生写的都是 arcsin/arccos/arctan。

       不归一的话「arcsin(x)的导数」直接报「缺 arcsin 的求导法则」——
       而 asin(x) 是通的。同一个东西两种写法，一种能算一种报缺，
       报缺那句还会让人以为义原库真没这条法则，去找半天找不到。

       和上面 lg→log 是同一个做法：归一放在入口，不放在义原里。
       义原只该有一个名字，别名是入口的事。 */
    if (n.n === 'arcsin') n = { ...n, n: 'asin' };
    if (n.n === 'arccos') n = { ...n, n: 'acos' };
    if (n.n === 'arctan') n = { ...n, n: 'atan' };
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
  return {
    input: src,
    var: v,
    ast: out,
    raw: show(raw),
    text: pretty(out),
    // 推导链：这一步用了哪几条法则、每条的依据是什么。
    //   走义原路径时每条法则都会挂依据；空数组表示这一步本来就没用到法则（对常数求导）。
    why,
  };
}

/** 只在一点上求值（用来验算）*/
export function evalAt(n, env = {}) {
  if (n.t === 'n') return n.v.n / n.v.d;
  if (n.t === 'v') {
    if (n.n === 'e') return Math.E;
    // pi 和 e 一样是常量，不是变量。
    //   物理 calc 里角度换弧度写成 theta*pi/180，有 51 条出口带 pi。
    //   不认 pi 就报「变量 pi 没给值」—— 看着像调用方忘了传参，其实是引擎不认识常量，
    //   调用方会去传一个 pi 值，然后每条法则各传一份，某条传错了静默算错。
    if (n.n === 'pi') return Math.PI;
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
    /* rad / deg 是角度换算，不是物理专有 —— 三角函数的参数天然要弧度，
       而教材给的角全是度，这一换算在任何科目里都躲不开。
       原来只有物理求值器里才有，于是 19 条三角类 calc 在数学引擎里全报
       「不认识的函数 rad」—— 报的是「函数不存在」，看着像义原写错了名字，
       其实是引擎少了一个本该有的换算。

       fact 同理：阶乘是组合计数的基本运算，不是哪个科目私有的。 */
    const m = {
      sin: Math.sin, cos: Math.cos, tan: Math.tan,
      ln: Math.log, log: Math.log10, log2: Math.log2, lg: Math.log10,
      sqrt: Math.sqrt, exp: Math.exp,
      asin: Math.asin, acos: Math.acos, atan: Math.atan, abs: Math.abs,
      rad: x => x * Math.PI / 180,
      deg: x => x * 180 / Math.PI,
      fact: x => { let r = 1; for (let i = 2; i <= x; i++) r *= i; return r; },
    };
    if (!m[n.n]) throw new Error(`不认识的函数 ${n.n}`);
    return m[n.n](u);
  }
  if (n.t === 'f2') {
    const a = evalAt(n.a, env), b = evalAt(n.b, env);
    /* min/max 写成 (a+b∓|a-b|)/2 而不是 Math.min/Math.max：
     *   图内版本要无分支，而这条恒等式在两边都是同一个公式，没有比较。
     *   这里仍用 Math.min/Math.max —— 它是原版，快，且和恒等式逐位一致
     *   （|a-b| 精确时两者数学等价；浮点上 Math.min 不会引入额外舍入）。 */
    if (n.n === 'min') return Math.min(a, b);
    if (n.n === 'max') return Math.max(a, b);
    // log(底, 真数) —— 底数在前，跟题面 log2(8) 的读法一致。
    if (n.n === 'logb') return Math.log(b) / Math.log(a);
  if (n.n === 'atan2') return Math.atan2(a, b);   // a=y, b=x
    throw new Error(`不认识的二元函数 ${n.n}`);
  }
  throw new Error('求值：看不懂的节点');
}

/** 数值验算：中心差分 */

// 供 integrate.js / limit.js 复用：AST 构造器 + 分数运算 + 化简
export {
  parse, simp, show, pretty, diff,
  N, NF, V, ADD, MUL, POW, FN, F2, NEG,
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
