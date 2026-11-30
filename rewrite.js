/**
 * 重写引擎 —— 拿义原的 form 当规则，改写方程。
 *
 * 这个文件里没有一条「该怎么解题」的知识。
 * 它只会三件事：
 *   一、把 `u + v = c => u = c - v` 解析成 模式 → 模式
 *   二、拿目标方程去匹配模式，绑上 u / v / c
 *   三、代入右边、把纯数值的部分算掉
 *
 * 解题知识全在 core/sememes.json 的 form 字段里。加一条规则不用改这个文件。
 *
 * 和「写死解题步骤」的区别，用一条判据能查：
 *   把 sememes.json 里某条 form 删掉，解方程就解不出来 —— 说明知识在表里。
 *   如果删了照样能解，说明知识在代码里，form 只是装饰。
 */

import { readFileSync } from 'fs';

/* ══════════ 零、符号 ↔ 义原 id ══════════ */

/**
 * AST 里不存字符，存义原 id。
 *
 * 以前节点长这样：{ t: 'op', o: '+' }
 * 现在长这样：    { t: 'op', o: 'addition' }
 *
 * 为什么：`+` 只是个字符，它凭什么等于加法？这个问题以前没有答案。
 * 现在 `+` 指向 addition|加法（义原表里的 symbol 字段），表达式树上
 * 每个节点类型都是义原 id —— 公式才真的「用义原写」了。
 *
 * 兜底表是硬编码的，但它只做一件事：义原表还没装载时让 parseExpr 能用。
 * 装载之后被表覆盖。_t_symbol 会验兜底表里每一项都能在义原表里查到，
 * 所以它不会跟义原表漂开。
 */
const 兜底 = {
  '+': 'addition', '-': 'subtraction', '*': 'multiplication',
  '/': 'division', '^': 'exponentiation',
  'sqrt': 'square_root', 'sin': 'sine', 'cos': 'cosine', 'tan': 'tangent_function',
  'ln': 'natural_log', 'log': 'common_logarithm',
  'asin': 'arcsine', 'acos': 'arccosine', 'atan': 'arctangent',
  'exp': 'exponential_function', 'abs': 'abs',
};
export const 兜底表 = 兜底;
let 符到原 = { ...兜底 };
let 原到符 = Object.fromEntries(Object.entries(兜底).map(([k, v]) => [v, k]));

/** 符号 → 义原 id。认不出就原样返回，不让没登记的函数把解析搞崩。 */
const 原 = (s) => 符到原[s] || s;
/** 义原 id → 符号。认不出就原样返回。 */
const 符 = (id) => 原到符[id] || id;

/** 从义原表装载符号。role='op' 且 form_kind='符号' 的才进表。 */
export function 装载符号(S) {
  const a = {}, b = {};
  for (const [k, v] of Object.entries(S)) {
    if (!v.symbol || v.form_kind !== '符号' || v.role !== 'op') continue;
    const id = k.split('|')[0];
    if (a[v.symbol]) continue;          // 一个符号只认第一条，撞了靠 role 区分
    a[v.symbol] = id;
    b[id] = v.symbol;
  }
  符到原 = a;
  原到符 = b;
  return { 符号数: Object.keys(a).length };
}

/* ══════════ 一、词法 ══════════ */

const 函数名 = new Set([
  'ln', 'log', 'sqrt', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'exp', 'abs',
]);
// 多字母的常数。单字母除 e 外都是通配符 —— 这是 form 里最省事的写法约定。
const 常数名 = { pi: Math.PI, e: Math.E };

function lex(s) {
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[0-9]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out.push({ k: 'num', v: parseFloat(s.slice(i, j)) });
      i = j; continue;
    }
    if (/[a-zA-Z_]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z0-9_]/.test(s[j])) j++;
      out.push({ k: 'id', v: s.slice(i, j) });
      i = j; continue;
    }
    if ('+-*/^()=∨'.includes(c)) { out.push({ k: 'op', v: c }); i++; continue; }
    throw new Error(`form 里出现不认识的字符「${c}」（在 ${s} 里）`);
  }
  return out;
}

/* ══════════ 二、语法 → AST ══════════ */

function parseExpr(tk, pos) {
  return parseSum(tk, pos);
}
function parseSum(tk, pos) {
  let a = parseTerm(tk, pos);
  while (pos.i < tk.length && (tk[pos.i].v === '+' || tk[pos.i].v === '-')) {
    const o = tk[pos.i].v; pos.i++;
    a = { t: 'op', o: 原(o), a, b: parseTerm(tk, pos) };
  }
  return a;
}
function parseTerm(tk, pos) {
  let a = parseUnary(tk, pos);
  for (;;) {
    if (pos.i >= tk.length) break;
    const c = tk[pos.i];
    if (c.k === 'op' && (c.v === '*' || c.v === '/')) {
      pos.i++;
      a = { t: 'op', o: 原(c.v), a, b: parseUnary(tk, pos) };
      continue;
    }
    // 隐式乘法：2x、2(x+1)、(a)(b)
    if (c.k === 'num' || (c.k === 'id') || (c.k === 'op' && c.v === '(')) {
      a = { t: 'op', o: 原('*'), a, b: parseUnary(tk, pos) };
      continue;
    }
    break;
  }
  return a;
}
function parseUnary(tk, pos) {
  if (pos.i < tk.length && tk[pos.i].k === 'op' && tk[pos.i].v === '-') {
    pos.i++;
    const 内 = parseUnary(tk, pos);
    // 负数字面量直接落成 num(-1)。不这么做的话 -1 是 op('-',0,1)，
    //   而 alg_rat_sub 的 form（u-v = u+(-1)*v）会把它变成 0+(-1)*1，
    //   里层那个 -1 又是 op('-',0,1) —— 无限套娃，栈直接爆。
    if (内.t === 'num') return { t: 'num', v: -内.v };
    return { t: 'op', o: 原('-'), a: { t: 'num', v: 0 }, b: 内 };
  }
  if (pos.i < tk.length && tk[pos.i].k === 'op' && tk[pos.i].v === '+') {
    pos.i++;
    return parseUnary(tk, pos);
  }
  return parsePower(tk, pos);
}
function parsePower(tk, pos) {
  const a = parseAtom(tk, pos);
  if (pos.i < tk.length && tk[pos.i].k === 'op' && tk[pos.i].v === '^') {
    pos.i++;
    // 右结合：2^3^2 = 2^(3^2)
    return { t: 'op', o: 原('^'), a, b: parseUnary(tk, pos) };
  }
  return a;
}
function parseAtom(tk, pos) {
  const c = tk[pos.i];
  if (!c) throw new Error('form 表达式意外结束');
  if (c.k === 'num') { pos.i++; return { t: 'num', v: c.v }; }
  if (c.k === 'op' && c.v === '(') {
    pos.i++;
    const e = parseSum(tk, pos);
    if (!tk[pos.i] || tk[pos.i].v !== ')') throw new Error('form 里括号不配对');
    pos.i++;
    return e;
  }
  if (c.k === 'id') {
    pos.i++;
    if (tk[pos.i] && tk[pos.i].k === 'op' && tk[pos.i].v === '(') {
      if (!函数名.has(c.v)) throw new Error(`form 里用了不认识的函数「${c.v}」`);
      pos.i++;
      const arg = parseSum(tk, pos);
      if (!tk[pos.i] || tk[pos.i].v !== ')') throw new Error(`form 里 ${c.v}( 的括号不配对`);
      pos.i++;
      return { t: 'fn', n: 原(c.v), a: arg };
    }
    if (常数名[c.v] !== undefined) return { t: 'num', v: 常数名[c.v] };
    return { t: 'var', n: c.v };
  }
  throw new Error(`form 解析到这里卡住：${JSON.stringify(c)}`);
}

function parseExprStr(s) {
  const tk = lex(s);
  const pos = { i: 0 };
  const e = parseExpr(tk, pos);
  if (pos.i < tk.length) throw new Error(`form 表达式没解析完：${s}`);
  return e;
}

/** `左边 => 右边` → { lhs: 方程, rhs: [方程...] } */
function parseForm(form) {
  const s = String(form).trim();
  if (s.includes('=>')) {
    const [左, 右] = s.split('=>').map(x => x.trim());
    if (!右) throw new Error(`form 里没有 =>：${form}`);
    return { lhs: parseEqStr(左), 解: 右.split('∨').map(x => parseEqStr(x.trim())), 是等价: false };
  }
  // 没有 => ：等价改写。A = B 意思是 A 能换成 B。
  //   运算律（a+b=b+a）都是这个形态 —— 它们不「解出」什么，只换写法。
  const eq = parseEqStr(s);
  return { lhs: eq, 解: [{ l: eq.r, r: { t: 'num', v: 0 } }], 是等价: true };
}

function parseEqStr(s) {
  const 半 = s.split('=');
  if (半.length !== 2) throw new Error(`不是等式：${s}`);
  return { l: parseExprStr(半[0]), r: parseExprStr(半[1]) };
}

/* ══════════ 三、匹配 ══════════ */

// 通配符：单字母（a-z），但 e 是自然常数，不当通配符。
const 是通配符 = n => /^[a-z]$/.test(n) && n !== 'e';

function matchExpr(pat, tgt, bind) {
  if (pat.t === 'var' && 是通配符(pat.n)) {
    const 已有 = bind[pat.n];
    if (已有) return 同构(已有, tgt);
    bind[pat.n] = tgt;
    return true;
  }
  // 隐式系数 1：模式 `a * X` 遇到目标 `X`（没有乘号），把 a 绑成 1。
  //   这是「乘以 1 不改变」，不是解题知识 —— 但 form 里 `a*u^2` 写不出「a 可以省」，
  //   不认这一步，x^2 - 3x + 2 = 0 就匹配不上 eq_quadratic，只会走 eq_power_even 岔路。
  if (pat.t === 'op' && pat.o === 原('*') && !(tgt.t === 'op' && tgt.o === 原('*'))) {
    const b1 = { ...bind };
    if (matchExpr(pat.a, { t: 'num', v: 1 }, b1) && matchExpr(pat.b, tgt, b1)) {
      Object.assign(bind, b1);
      return true;
    }
    return false;
  }
  if (pat.t !== tgt.t) return false;
  if (pat.t === 'num') return Math.abs(pat.v - tgt.v) < 1e-12;
  if (pat.t === 'var') return pat.n === tgt.n;
  if (pat.t === 'fn') return pat.n === tgt.n && matchExpr(pat.a, tgt.a, bind);
  if (pat.t === 'op') {
    if (pat.o !== tgt.o) return false;
    const b1 = { ...bind };
    if (!matchExpr(pat.a, tgt.a, b1)) return false;
    if (!matchExpr(pat.b, tgt.b, b1)) return false;
    Object.assign(bind, b1);
    return true;
  }
  return false;
}

function matchEq(pat, tgt, bind) {
  const b1 = { ...bind };
  if (!matchExpr(pat.l, tgt.l, b1)) return false;
  if (!matchExpr(pat.r, tgt.r, b1)) return false;
  Object.assign(bind, b1);
  return true;
}

/** 两个 AST 结构是否相同（用来判断「这条规则改了等于没改」） */
function 同构(a, b) {
  if (a.t !== b.t) return false;
  if (a.t === 'num') return Math.abs(a.v - b.v) < 1e-12;
  if (a.t === 'var') return a.n === b.n;
  if (a.t === 'fn') return a.n === b.n && 同构(a.a, b.a);
  if (a.t === 'op') return a.o === b.o && 同构(a.a, b.a) && 同构(a.b, b.b);
  return false;
}

/* ══════════ 四、代入 ══════════ */

function substExpr(e, bind) {
  if (e.t === 'var' && 是通配符(e.n) && bind[e.n]) return bind[e.n];
  if (e.t === 'op') return { t: 'op', o: e.o, a: substExpr(e.a, bind), b: substExpr(e.b, bind) };
  if (e.t === 'fn') return { t: 'fn', n: e.n, a: substExpr(e.a, bind) };
  return e;
}
function substEq(eq, bind) {
  return { l: substExpr(eq.l, bind), r: substExpr(eq.r, bind) };
}

/* ══════════ 五、求值 ══════════ */

function 求值(e) {
  if (e.t === 'num') return e.v;
  if (e.t === 'var') throw new Error(`求值时还剩未知量 ${e.n}`);
  if (e.t === 'op') {
    const a = 求值(e.a), b = 求值(e.b);
    switch (e.o) {
      case 'addition': return a + b;
      case 'subtraction': return a - b;
      case 'multiplication': return a * b;
      case 'division': return a / b;
      case 'exponentiation': return Math.pow(a, b);
      default: throw new Error(`不认识的运算符 ${e.o}（${符(e.o)}）`);
    }
  }
  if (e.t === 'fn') {
    const a = 求值(e.a);
    switch (e.n) {
      case 'square_root': return Math.sqrt(a);
      case 'natural_log': return Math.log(a);
      case 'common_logarithm': return Math.log10(a);
      case 'sine': return Math.sin(a);
      case 'cosine': return Math.cos(a);
      case 'tangent_function': return Math.tan(a);
      case 'arcsine': return Math.asin(a);
      case 'arccosine': return Math.acos(a);
      case 'arctangent': return Math.atan(a);
      case 'exponential_function': return Math.exp(a);
      case 'abs': return Math.abs(a);
      default: throw new Error(`不认识的函数 ${e.n}（${符(e.n)}）`);
    }
  }
  throw new Error('求值遇到坏 AST');
}

/** 把 AST 里纯数值的子树先算掉 —— 只做算术，不做代数。 */
function 化简(e) {
  if (e.t === 'num' || e.t === 'var') return e;
  if (e.t === 'fn') {
    const a = 化简(e.a);
    if (a.t === 'num') return { t: 'num', v: 求值({ t: 'fn', n: e.n, a }) };
    return { t: 'fn', n: e.n, a };
  }
  const a = 化简(e.a), b = 化简(e.b);
  if (a.t === 'num' && b.t === 'num') return { t: 'num', v: 求值({ t: 'op', o: e.o, a, b }) };
  // 恒等元消掉。不消的话 eq_both_sides 每用一次就多一个 +0，
  //   而同构检查认得出「多了个 +0 就不一样」，于是同一条规则无限复用，式子越走越长。
  // 常数连乘折叠：(k1) * (k2 * X) → (k1*k2) * X
  //   减法转加法会产生 (-1)*(3*x) 这种，不折叠的话 eq_quadratic 的 b*u 对不上
  //   —— 它看到的是 b 绑 -1、u 绑 3*x，而 u 已经被绑成 x 了，冲突。
  if (e.o === 'multiplication') {
    if (a.t === 'num' && b.t === 'op' && b.o === 'multiplication' && b.a.t === 'num') {
      return 化简({ t: 'op', o: 'multiplication', a: { t: 'num', v: a.v * b.a.v }, b: b.b });
    }
    if (b.t === 'num' && a.t === 'op' && a.o === 'multiplication' && a.a.t === 'num') {
      return 化简({ t: 'op', o: 'multiplication', a: { t: 'num', v: a.a.v * b.v }, b: a.b });
    }
  }
  const 是零 = x => x.t === 'num' && x.v === 0;
  const 是一 = x => x.t === 'num' && x.v === 1;
  if (e.o === 'addition') {
    if (是零(a)) return b;
    if (是零(b)) return a;
  }
  if (e.o === 'multiplication') {
    if (是零(a) || 是零(b)) return { t: 'num', v: 0 };
    if (是一(a)) return b;
    if (是一(b)) return a;
  }
  if (e.o === 'division') {
    if (是一(b)) return a;
  }
  if (e.o === 'exponentiation') {
    if (是一(b)) return a;
    if (是零(b)) return { t: 'num', v: 1 };
  }
  return { t: 'op', o: e.o, a, b };
}
function 化简Eq(eq) { return { l: 化简(eq.l), r: 化简(eq.r) }; }

/* ══════════ 六、自由变量 ══════════ */

function 自由变量(e, out = new Set()) {
  if (e.t === 'var') out.add(e.n);
  else if (e.t === 'op') { 自由变量(e.a, out); 自由变量(e.b, out); }
  else if (e.t === 'fn') 自由变量(e.a, out);
  return out;
}
function 含变量(e, name) {
  if (e.t === 'var') return e.n === name;
  if (e.t === 'op') return 含变量(e.a, name) || 含变量(e.b, name);
  if (e.t === 'fn') return 含变量(e.a, name);
  return false;
}

/* ══════════ 七、读规则 ══════════ */

/**
 * 模式的具体度 —— 数非通配符节点。
 *
 * 为什么要它：规则必须按具体度降序试。
 *   `eq_move_add`（u + v = c）什么方程都能套，具体度 1；
 *   `eq_quadratic`（a*u^2 + b*u + c = 0）只认二次，具体度 7。
 *   通用规则抢在前面，二次方程会被移项移成 x = (-2+3x)^0.5 —— 每一步都合法，
 *   合起来是错的。这不是哪条规则写错了，是它们被试的顺序错了。
 */
function 具体度(e) {
  if (e.t === 'num') return 1;
  if (e.t === 'var') return 是通配符(e.n) ? 0 : 1;
  if (e.t === 'fn') return 1 + 具体度(e.a);
  if (e.t === 'op') return 1 + 具体度(e.a) + 具体度(e.b);
  return 0;
}
function 规则度(r) {
  return 具体度(r.lhs.l) + 具体度(r.lhs.r) + 具体度(r.解[0].l) + 具体度(r.解[0].r);
}

/**
 * 从义原表里读出所有能当「解方程规则」用的 form。
 *
 * 筛选条件是形态，不是白名单：
 *   有 form、能解析成 `模式 => 解`、且模式左边含一个通配符 u。
 * 也就是说，加一条新规则只要在表里按同样的写法写 form，不用改这里。
 */
/**
 * 规范白名单：只启用这四条做「换写法」。
 *
 *   alg_add_comm    u+v = v+u         未知被加在右边时，换到左边
 *   alg_rat_div     u/v = u*v^-1      除法换成乘倒数
 *   alg_rat_sub     u-v = u+(-1)*v    减法换成加相反数
 *   alg_sub_to_add  u+v-w = u+v+(-1)*w  同上，但要求前面是加法
 *
 * 没进白名单的也有 form 了，只是引擎暂不启用：
 *   alg_mul_comm     换了之后 eq_quadratic 的 b*u 反而对不上（系数×变量是标准写法）
 *   alg_distrib / alg_add_assoc / alg_mul_assoc   会无限展开
 */
/** 这些等价规则允许反向用。其余的只单向 —— 反了要么重复，要么无限。 */
const 可反向 = new Set(['alg_add_assoc', 'alg_mul_assoc']);

/** 有 form 但不启用：展开方向没有终点，留着当法则记录，不当规则用。 */
const 不启用 = new Set(['eq_both_add', 'eq_both_sub', 'eq_both_mul', 'eq_both_div']);

const 规范白名单 = new Set([
  'alg_add_comm', 'alg_rat_div', 'alg_rat_sub', 'alg_sub_to_add', 'alg_factor',
  // 结合律：把散在树里的常数攒到一处。
  //   (x+3)+(-3) 不重组就永远是 (x+3)+(-3)，塌不成 x —— eq_move_add 移完项就卡在这。
  //   不会无限重组：规整递归到子节点时，子节点不再是 (u+v)+w 的形状，规则自然匹配不上。
  'alg_add_assoc', 'alg_mul_assoc',
  // 分配律：(-1)*(x+3) 这种必须先摊开，才谈得上合并同类项。
  //   不摊开，2x-(x+3) 就永远卡在那儿 —— 引擎看得见括号，却打不开。
  'alg_distrib',
]);

export function loadRules(sememesPath) {
  const S = JSON.parse(readFileSync(sememesPath, 'utf8')).entries;
  装载符号(S);   // AST 从这一刻起用义原 id
  const out = [];
  for (const [k, v] of Object.entries(S)) {
    if (!v.form) continue;
    // form_kind='符号' 是「这个运算符长什么样」，不是可执行规则。
    //   addition 的 form 就是 `u + v` —— 它定义符号本身，没法拿它去改别人。
    //   这层留着是为了让 `+` 有个义原主人（见 符号表）。
    if (v.form_kind === '符号') continue;
    const f = String(v.form);
    if (/⇔|⇒/.test(f)) continue;
    if (/[\u4e00-\u9fa5]/.test(f)) continue;
    const id = k.split('|')[0];
    // eq_both_* 是「两边同做一件事」本身，方向是展开（u=v → u+w=v+w）。
    //   展开没有终点，引擎用不了。它们留在表里是法则，不是可执行规则。
    //   真正能解方程的是它们反过来的形态 —— eq_move_add / eq_div_coef 那些样例。
    if (不启用.has(id)) continue;
    const 是规范 = 规范白名单.has(id);
    if (!是规范 && !/=>/.test(f)) continue;
    let r;
    try { r = parseForm(f); } catch { continue; }
    if (是规范) {
      out.push({ id, zh: v.zh, guard: v.guard || 'none', 类: '规范', form: f, ...r });
      continue;
    }
    if (!含变量(r.lhs.l, 'u') && !含变量(r.lhs.r, 'u')) continue;
    out.push({ id, zh: v.zh, guard: v.guard || 'none', 类: '重写', form: f, ...r });
  }
  const 重写 = out.filter(r => r.类 === '重写');
  // 具体度降序；同度时解多的在前（eq_power_even 两个解优先于 eq_power_odd 一个解）
  重写.sort((x, y) => {
    const d = 规则度(y) - 规则度(x);
    return d !== 0 ? d : y.解.length - x.解.length;
  });
  const 规范 = out.filter(r => r.类 === '规范');
  // 具体度降序：alg_factor（v*u+w*u，度 3）要排在 alg_add_comm（u+v，度 1）前面，
  //   否则加法交换先把 2x+3x 换乱，同类项就合并不了了。
  规范.sort((x, y) => 规则度(y) - 规则度(x));
  return { 重写, 规范 };
}

/* ══════════ 七点五、守卫 ══════════ */

/**
 * 守卫 = 这条规则什么时候能用。义原表里本来就有这个字段。
 *
 * 不读它的后果很具体：x^3 = 8 会走 eq_power_even（它左边和 eq_power_odd 一模一样，
 * 只多了个负根），给出 [2, -2] —— 而 3 次幂在实数上是一一映射，-2 是错的。
 * 表里 eq_power_even 的 guard 写着 n_even+c_pos，就是拦这个的。
 *
 * 多条件是 `+` 连接（n_even+c_pos = n 是偶数 且 c>0），全部满足才放行。
 */
function 单个守卫(g, bind, 未知) {
  if (g === 'n_odd') {
    const n = bind.n;
    return !!n && n.t === 'num' && Math.abs(n.v % 2) === 1;
  }
  if (g === 'n_even') {
    const n = bind.n;
    return !!n && n.t === 'num' && n.v % 2 === 0;
  }
  if (g === 'c_pos') {
    const c = bind.c;
    return !!c && c.t === 'num' && c.v > 0;
  }
  if (g === 'u_has_var') {
    return !!bind.u && 含变量(bind.u, 未知);
  }
  if (g === 'c_no_var') {
    // 右边已经不含未知量 —— 除系数/乘系数只对这时候有意义
    return !!bind.c && !含变量(bind.c, 未知);
  }
  if (g === 'c_has_var') {
    // 「右边还有变量」才值得两边归一 —— 否则 x-3=0 这种本来就快解完了
    return !!bind.c && 含变量(bind.c, 未知);
  }
  if (g === 'w_nonzero') {
    const w = bind.w;
    return !!w && w.t === 'num' && Math.abs(w.v) > 1e-12;
  }
  if (g === 'none' || !g) return true;
  // 不认识的守卫一律不放行 —— 放行等于用一条不知道自己前提的规则
  return false;
}
function 过守卫(guard, bind, 未知) {
  if (!guard || guard === 'none') return true;
  return String(guard).split('+').every(g => 单个守卫(g.trim(), bind, 未知));
}

/* ══════════ 七点八、规范形 ══════════ */

/**
 * 规范形 —— 把方程摆成规则认得的姿势。
 *
 * 这一层是语法，不是解题：
 *   加法交换律 `a + b = b + a` 说的是同一件事，摆哪边都是它。
 *   规则写的是 `u + v = c`，只认未知量在左；3 + 2x = 7 只是把 2x 放右边了，
 *   方程没变，但字面形态变了 —— 不归位就一条规则都匹配不上。
 *
 * 三件事：
 *   一、右边含未知、左边不含 → 整体交换（7 = 2x + 3 → 2x + 3 = 7）
 *   二、加/乘里未知量在右 → 换成在左（3 + 2x → 2x + 3）
 *   三、除法 a / b（b 含未知）→ a * b^-1，好让 eq_clear_denom 认得
 *
 * 这些都不改变方程的解。改的是写法，不是内容。
 */
function 规整(e, 未知, 规范表) {
  if (e.t !== 'op') return e;
  const a = 规整(e.a, 未知, 规范表);
  const b = 规整(e.b, 未知, 规范表);
  const cur = 化简({ t: 'op', o: e.o, a, b });

  // 拿义原里的 form 来变。引擎自己不知道「减法就是加相反数」，
  //   它只知道：找一条左边能对上的 form，把右边代进去，看是不是往目标方向走。
  for (const r of 规范表) {
    // 等价规则两个方向都试。
    //   (x+3)+(-3) → x+(3-3) 靠正向；x+(-2x+3) → (x+-2x)+3 靠反向。
    //   只试一个方向的话，括号攒到哪边就只能认哪边。
    const 候选 = [];
    { const b = {}; if (matchExpr(r.lhs.l, cur, b)) 候选.push({ bind: b, 新式: r.解[0].l, 反向: false }); }
    if (可反向.has(r.id)) {
      const b = {};
      if (matchExpr(r.解[0].l, cur, b)) 候选.push({ bind: b, 新式: r.lhs.l, 反向: true });
    }
    for (const { bind, 新式, 反向 } of 候选) {
    const 新 = 化简(substExpr(新式, bind));
    if (同构(新, cur)) continue;
    // 交换律的 form 两边对称，必须挑方向，否则 2*x 会被换回 x*2 来回打转。
    //   判据不是解题知识：solve 的目标就是「未知在左边」，交换只服务于这个目标。
    if (r.id === 'alg_add_comm' || r.id === 'alg_mul_comm') {
      if (含变量(cur.a, 未知) || !含变量(新.a, 未知)) continue;
    }
    // 结合律只用来「把常数攒到一处」，不是随便重排。
    //   (x+3)+(-3) → x+(3-3) → x    有用
    //   (x^2 + -3x)+2 → x^2+(-3x+2) 有害：eq_quadratic 要的是扁平三项，一重排就认不出了
    //   判据：右边那两项都是常数，才值得重组。
    if (r.id === 'alg_add_assoc' || r.id === 'alg_mul_assoc') {
      if (反向) {
        // 反向是「把括号摊到外面」，只为了把常数项提出来：x+(-2x+3) → (x+-2x)+3
        if (!(bind.w && bind.w.t === 'num')) continue;
      } else {
        if (!(bind.v && bind.v.t === 'num' && bind.w && bind.w.t === 'num')) continue;
      }
    }
    // 分配律只摊开「常数 × 括号」。系数带未知的时候摊开只会越摊越乱（x*(y+1) → xy+x）。
    if (r.id === 'alg_distrib') {
      if (!(bind.u && bind.u.t === 'num')) continue;
    }
    return 规整(新, 未知, 规范表);
    }
  }
  return cur;
}
function 规范(eq, 未知, 规范表) {
  let l = eq.l, r = eq.r;
  if (!含变量(l, 未知) && 含变量(r, 未知)) { const t = l; l = r; r = t; }
  return { l: 规整(l, 未知, 规范表), r: 规整(r, 未知, 规范表) };
}

/* ══════════ 八、解 ══════════ */

/**
 * 解一个方程。规则全部来自 form。
 *
 * 走的是「一条规则给出几个分支，每个分支继续解」——
 *   eq_quadratic 的 form 右边是 `u = ... ∨ u = ...`，那是两个解，不是两个候选；
 *   eq_power_even 同理。只取第一个分支，就等于把二次方程的两个根砍成一个。
 *
 * 停止条件：左边是孤立未知量、右边不含它。解出来就收集，不往下走。
 * 走不动就停在那条支路上，不假装解完了。
 */
export function solve(eqStr, rules, opts = {}) {
  // rules 可以是老形态（数组，全当重写规则），也可以是 loadRules 返回的 {重写, 规范}
  const 重写表 = Array.isArray(rules) ? rules : (rules.重写 || []);
  const 规范表 = Array.isArray(rules) ? [] : (rules.规范 || []);
  const maxStep = opts.maxStep || 20;
  const 起点 = parseEqStr(eqStr);
  const 未知集 = 自由变量(起点.l);
  for (const n of 自由变量(起点.r)) 未知集.add(n);
  if (未知集.size !== 1) {
    throw new Error(`方程里有 ${未知集.size} 个未知量（${[...未知集].join(',')}），这个引擎只解一元`);
  }
  const 未知 = [...未知集][0];
  const 结果 = [];
  let 最后停 = '';

  const 走 = (cur, depth, 路) => {
    if (depth > maxStep) return;
    cur = 规范(化简Eq(cur), 未知, 规范表);
    if (opts.debug) console.log('  '.repeat(depth) + '式: ' + 串(cur));
    if (cur.l.t === 'var' && cur.l.n === 未知 && !含变量(cur.r, 未知)) {
      let v;
      try { v = 求值(cur.r); } catch { return; }
      if (Number.isFinite(v)) 结果.push({ 值: v, 路 });
      return;
    }
    for (const rule of 重写表) {
      const bind = {};
      if (!matchEq(rule.lhs, cur, bind)) continue;
      // u 必须含未知量：否则这条规则匹配的是常数部分，改了等于没改
      if (bind.u && !含变量(bind.u, 未知) && rule.id !== 'eq_both_sides') continue;
      if (!过守卫(rule.guard, bind, 未知)) { if (opts.debug) console.log('  '.repeat(depth) + '  守卫挡: ' + rule.id); continue; }
      const 分支 = rule.解.map(s => 化简Eq(substEq(s, bind)));
      const 有效 = 分支.filter(新 => !(同构(新.l, cur.l) && 同构(新.r, cur.r)));
      if (opts.debug) console.log('  '.repeat(depth) + '  命中 ' + rule.id + ' → ' + 分支.map(串).join(' | ') + (有效.length ? '' : '（判定为无变化）'));
      if (!有效.length) continue;
      for (const 新 of 有效) 走(新, depth + 1, [...路, { 规则: rule.id, 式: 串(新) }]);
      最后停 = 串(cur);
      return;
    }
    最后停 = 串(cur);
  };
  走(起点, 0, []);

  const 去 = [];
  for (const r of 结果) if (!去.some(x => Math.abs(x.值 - r.值) < 1e-9)) 去.push(r);
  return 去.length
    ? { ok: true, 未知, 值集: 去.map(x => x.值), 轨迹: 去[0].路 }
    : { ok: false, 未知, 停在: 最后停 };
}

export function 串(eq) {
  const p = e => {
    if (e.t === 'num') return String(Math.round(e.v * 1e10) / 1e10);
    if (e.t === 'var') return e.n;
    if (e.t === 'fn') return `${e.n}(${p(e.a)})`;
    const 左 = e.a.t === 'op' ? `(${p(e.a)})` : p(e.a);
    const 右 = e.b.t === 'op' ? `(${p(e.b)})` : p(e.b);
    return `${左}${符(e.o)}${右}`;
  };
  return `${p(eq.l)} = ${p(eq.r)}`;
}

export { matchEq, parseEqStr, 过守卫, 含变量 };

/**
 * 符号表：字符 → 义原。
 *
 * 这张表回答一个之前没人回答的问题：`+` 是谁？
 *
 * 以前 form 里写 `u + v = v + u`，`+` 只是个字符，没有义原主人。
 * 现在 `+` 指向 addition|加法，`*` 指向 multiplication|乘法 ——
 * 公式里的每个运算符都能追到义原，这才叫「公式用义原写」。
 *
 * 一个符号可能对应多条义原（`^` 既是乘方动作，也是幂这个结果），
 * 所以返回 Map<字符, 义原数组>，不强行一对一。
 */
export function 符号表(sememesPath) {
  const S = JSON.parse(readFileSync(sememesPath, 'utf8')).entries;
  const m = new Map();
  for (const [k, v] of Object.entries(S)) {
    if (!v.symbol || v.form_kind !== '符号') continue;
    if (!m.has(v.symbol)) m.set(v.symbol, []);
    m.get(v.symbol).push({
      id: k.split('|')[0], zh: v.zh, role: v.role || null,
      form: v.form, calc: v.calc || null,
    });
  }
  return m;
}

/**
 * 查 form 里用到的运算符，哪些在符号表里没有主人。
 * 这是「公式用义原写」的可验证判据 —— 返回空数组才算做到了。
 */
export function 未登记的符号(form, 表) {
  //   sqrt 先摘出来，不然 s/q/r/t 会被当成字母
  const 候选 = new Set();
  const s = String(form);
  if (/sqrt/.test(s)) 候选.add('sqrt');
  for (const ch of s) {
    if ('+-*/^'.includes(ch)) 候选.add(ch);
  }
  return [...候选].filter(c => !表.has(c));
}
