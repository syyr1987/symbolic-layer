/**
 * 义原 def.calc 的求值器。
 *
 * 为什么单独一个文件：义原上挂着 def.calc，如果代码里再写一份公式，就成了两套知识 ——
 *   义原说一套、代码做一套。改义原不生效，改代码义原不同步，早晚不一致。
 *   这里让代码退成执行器：公式从义原读，代码只负责算。
 *
 * 语法（够用就行，不追求通用）：
 *   表达式 := 和式 '==' 和式（多条用 '&&' 连接，全部成立才算成立）
 *   和式   := 项 (('+' | '-') 项)*
 *   项     := 因子 ('*' 因子)*
 *   因子   := 函数名 '(' 参数, ... ')' | '(' 和式 ')' | '-' 因子 | 变量 | 数字
 *   函数   := sq | cos_sign            ← 代码里的求值原语（sq 要查边长表，搬不走）
 *              | 任何在义原里用 impl + def.calc 登记过的名字（如 cos_sq）
 *   变量   := ?xxx
 *
 *   `+` / `-` / 括号分组是 2026-11-15 加的，为了共线（三点面积为零）。
 *   Heron 那一路得写成 16S² = 2(v1v2+v2v3+v3v1) − (v1²+v2²+v3²)，
 *   没有加减就只能退回「共线 = 面积为零」这条定理，知识又写回代码。
 *   加之前查过：现有 9 条 calc 里一条都不含加减号，所以这次扩展不可能改变既有行为。
 *
 *   `==` 判两边恒等。
 *
 *   互补原先有个 `opp` 运算符，靠「平方前分子异号」来判 —— 那是几何知识，
 *   不是求值。2026-11-16 搬回义原了：角互补写成
 *     cos_sq(A) == cos_sq(B) && cos_sign(A) + cos_sign(B) == 0
 *   符号判据不在代码里之后，`opp` 就没有合法用法了，一并删掉。
 *
 * 为什么是多项式而不是数值：AB=AC ⟹ ∠B=∠C 里 BC 谁也不知道多长，
 *   但它在两边 cos² 表达式里出现在同一位置，比较时自己消掉。
 *   数值采样只说明「这几个点碰巧相等」，要的是「不管 BC 多长都相等」——
 *   那是恒等式，得展开后系数全为零。
 */
import * as R from './ratio.js';

const C0 = R.parse('0'), C1 = R.parse('1'), C4 = R.parse('4');

/* ── 多项式：Map<单项式键, 有理系数> ──
 * 单项式键是变量名按字典序用 '*' 连起来，常数项键是空串。
 * 变量最多三个（三条边的平方），每边次数不超过 2，展开后项数很少。 */
const padd = (a, b) => {
  const o = new Map(a);
  for (const [k, v] of b) {
    const cur = o.get(k);
    const s = cur ? R.addR(cur, v) : v;
    if (R.eqR(s, C0)) o.delete(k); else o.set(k, s);
  }
  return o;
};
const pneg = a => new Map([...a].map(([k, v]) => [k, R.negR(v)]));
const psub = (a, b) => padd(a, pneg(b));
const pmul = (a, b) => {
  const o = new Map();
  for (const [k1, v1] of a) for (const [k2, v2] of b) {
    const k = [k1, k2].filter(Boolean).sort().join('*');
    const cur = o.get(k);
    const s = cur ? R.addR(cur, R.mulR(v1, v2)) : R.mulR(v1, v2);
    if (R.eqR(s, C0)) o.delete(k); else o.set(k, s);
  }
  return o;
};
const pconst = v => (R.eqR(v, C0) ? new Map() : new Map([['', v]]));
const pvar = n => new Map([[n, C1]]);

/** 两个多项式是不是同一个表达式。 */
const samePoly = (a, b) => {
  if (a.size !== b.size) return false;
  for (const [k, v] of a) if (!b.has(k) || !R.eqR(v, b.get(k))) return false;
  return true;
};

/** 多项式的符号：+1 / -1 / 0，带变量时返回 null。
 *  只认纯常数多项式 —— 带变量的表达式符号取决于变量取值，这种时候不该猜。 */
const signOf = poly => {
  if (poly.size === 0) return 0;
  if (poly.size === 1 && poly.has('')) {
    const v = poly.get('');
    if (R.eqR(v, C0)) return 0;
    return R.str(v).startsWith('-') ? -1 : 1;
  }
  return null;
};

/**
 * sq(P,Q) —— 两条边的平方相等吗？这个函数要的是「点名」不是「值」。
 *   所以 raw:true：参数原样交给它，由它自己去查边长表。
 *   和 cos_sq 不一样 —— cos_sq 要的是三条边的平方值，那已经由 ?ab 之类的变量带过来了。
 */
const fnSq = (args, ctx) => {
  const name = src => {
    const t = String(src).trim();
    if (t.startsWith('?')) {
      const v = ctx.binds[t];
      // 绑到点名（?p → A）就用点名；绑到数值（?ab → 2）说明这里写错了，
      //   但也不要崩，退化成把值当符号。
      return v !== undefined ? String(v) : t;
    }
    return t;
  };
  const a = name(args[0]), b = name(args[1]);
  const val = ctx.val || new Map();
  const got = val.get(`${a}|${b}`) ?? val.get(`${b}|${a}`);
  if (got !== undefined) {
    try {
      const c = pconst(R.parse(got));
      return { num: c, den: pconst(C1), known: true };
    } catch {
      // 无理数（√2、π）：值已知，只是有理数域表达不了。符号化但 known 仍是 true。
      const pv = pvar('#' + String(got).replace(/[*,]/g, '_'));
      return { num: pv, den: pconst(C1), known: true };
    }
  }
  // 值未知：用「点对」当符号。同一个点对在两边出现就是同一个符号，
  //   相等关系守得住 —— 这正是 SSS 判定要的：不求具体长度，只求两边一致。
  const pv = pvar([a, b].sort().join('_'));
  return { num: pv, den: pconst(C1), known: false };
};

/**
 * cos 的符号（-1 / 0 / +1）—— 只吃三条边的平方，纯算术。
 *
 * 为什么要单独拎出来：cos² 把符号平方掉了，而「角相等」和「角互补」
 *   在 cos² 上长得一模一样（60° 和 120° 的 cos² 都是 1/4）。
 *   区分它们靠的是 cos 的正负，正负就是 (sq(P,R) − sq(P,Q) − sq(Q,R)) 的正负。
 *   以前这个判断藏在求值器里偷偷做 —— 义原写「cos² 相等」，
 *   代码实际比的是「cos 相等」，名不符实。现在摊到明面上：
 *   义原自己写 `cos_sq(A) == cos_sq(B) && cos_sign(A) == cos_sign(B)`，
 *   这里只负责算一个符号，不含任何几何知识。
 *
 * 边未知（符号）时返回 null：符号判不了，整条 calc 就该是 null 而不是猜一个。
 */
const fnCosSign = (x, y, z) => {
  if (x.known === false || y.known === false || z.known === false) return null;
  const raw = psub(psub(z.num, x.num), y.num);
  const sg = signOf(raw);
  if (sg === null) return null;
  const c = pconst(R.parse(String(sg)));
  return { num: c, den: pconst(C1), known: true };
};

/**
 * 从义原库建「函数名 → 定义式」表。
 *   条目长这样：{ impl: 'cos_sq', params: ['?x','?y','?z'], def: { calc: '?s := ...' } }
 *   参数按位置对，不按名字 —— 定义式里的 ?x 是形参，调用处的 cos_sq(A,B,C) 是实参。
 * 按 sem 对象缓存：一份义原库只建一次表。
 */
const DEF_CACHE = new WeakMap();
function defsFrom(sem) {
  if (!sem) return null;
  if (DEF_CACHE.has(sem)) return DEF_CACHE.get(sem);
  const m = new Map();
  const E = sem.entries || sem;
  for (const v of Object.values(E)) {
    if (!v || typeof v !== 'object') continue;
    if (!v.impl || !v.def || typeof v.def.calc !== 'string') continue;
    const c = v.def.calc;
    const i = c.indexOf(':=');
    if (i < 0) continue;
    m.set(v.impl, {
      params: Array.isArray(v.params) ? v.params : [],
      body: c.slice(i + 2).trim(),
    });
  }
  DEF_CACHE.set(sem, m);
  return m;
}

const FUNCS = {
  cos_sign: { raw: false, fn: fnCosSign },
  sq:       { raw: true,  fn: fnSq },
};

/**
 * 求一个项，返回 { num, den, known }。
 *   binds：变量 -> 已知值字符串（如 '2'、'1/3'、'√2'）
 *   syms ：变量 -> 符号名（未绑定时用）。必须是「点对名」不是变量名 ——
 *          同一个 sq(B,C) 在两个角里可能是 ?bc 和 ?ef，用变量名当符号就会
 *          把同一个量当成两个未知量，明明相等却判不等。
 */
/**
 * 两个项相乘。有理函数相乘：分子乘分子，分母乘分母。
 *
 * 为什么需要：比例式没有除法也得写出来。
 *   「三组对应边成比例」AB/DE = BC/EF 交叉相乘就是 AB·EF = BC·DE，
 *   左边两项都是边长平方的乘积 —— 不做乘法就表达不了相似的定义，
 *   只能退回「相似就是两角相等」那条判定，而那是定理不是定义。
 */
const mulTerm = (a, b) => ({
  num: pmul(a.num, b.num),
  den: pmul(a.den, b.den),
  known: a.known !== false && b.known !== false,
});

/** 按顶层 * 切分，再逐个求值相乘。 */
/**
 * 除法（2026-11-16 加）。
 *   为什么要它：余弦定理 cos²∠PQR = (sqPR − sqPQ − sqQR)² / (4·sqPQ·sqQR)，
 *   分母没法写成乘法。原来这条公式只能在代码里算 —— 语法装不下，就只能写死在函数里。
 *   分母带着多项式走（不约分、不化简），交给 polyEq 交叉相乘去消 ——
 *   交叉相乘本来就不在乎分母长什么样，只要能乘。
 */
const divTerm = (a, b) => ({
  num: pmul(a.num, b.den),
  den: pmul(a.den, b.num),
  known: a.known !== false && b.known !== false,
});

function evalDiv(src, ctx) {
  const parts = splitTop(src, '/');
  if (parts.length === 0) return null;
  let acc = evalAtom(parts[0], ctx);
  if (!acc) return null;
  for (let i = 1; i < parts.length; i++) {
    const t = evalAtom(parts[i], ctx);
    if (!t) return null;
    acc = divTerm(acc, t);
  }
  return acc;
}

function evalMul(src, ctx) {
  // 因子往下走 evalDiv 而不是 evalAtom —— 除法的优先级比乘法低、
  //   比加减高，所以乘法剥完之后，每一段里还可能藏着 '/'.
  const parts = splitTop(src, '*');
  if (parts.length === 0) return null;
  let acc = evalDiv(parts[0], ctx);
  if (!acc) return null;
  for (let i = 1; i < parts.length; i++) {
    const t = evalDiv(parts[i], ctx);
    if (!t) return null;
    acc = mulTerm(acc, t);
  }
  return acc;
}

/** 按顶层分隔符切分（括号内的不算）。 */
function splitTop(s, sep) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (depth === 0 && ch === sep) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}

/**
 * 原子：函数调用 / 括号分组 / 变量 / 数字。不含 * + - 这些运算符 ——
 *   运算符由 evalAdd / evalMul 按优先级剥掉，剥到只剩原子才进这里。
 */
function evalAtom(src, ctx) {
  const s = String(src).trim();
  const binds = ctx.binds || {};

  // 括号分组：(a + b) * c 里那对括号不是函数调用，是纯分组。
  //   判据：第一个字符是 '('，且跟它配对的那个 ')' 正好在末尾。
  //   函数调用走下面那条 fn 分支（它要求 '(' 前面有函数名），两条不打架。
  if (s[0] === '(') {
    let depth = 0, close = -1;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') { depth--; if (depth === 0) { close = i; break; } }
    }
    if (close === s.length - 1) return evalAdd(s.slice(1, -1), ctx);
  }

  const fn = s.match(/^([a-z_][a-z0-9_]*)\s*\(([\s\S]*)\)$/i);
  if (fn) {
    const name = fn[1];
    const fd = FUNCS[name];
    if (fd) {
      const raw = splitArgs(fn[2]);
      // raw 型函数自己处理点名（sq 要查表，得知道是哪两个点）；
      //   普通函数先求值再算（cos_sign 要的是三条边的平方值）。
      if (fd.raw) return fd.fn(raw, ctx);
      const args = raw.map(a => evalAdd(a, ctx));
      if (args.some(a => a === null)) return null;
      return fd.fn(...args);
    }
    // FUNCS 里没有 —— 查义原里登记的定义式。
    //   这才是「自由组合」的落点：cos_sq 不再是代码里的黑盒，是义原里的一条定义，
    //   谁都能读、能改、能引用。代码只剩求值原语（sq 得查边长表，搬不走）。
    const df = ctx.defs && ctx.defs.get(name);
    if (df) {
      const args = splitArgs(fn[2]).map(a => evalAdd(a, ctx));
      if (args.some(a => a === null)) return null;
      const locals = Object.create(null);
      df.params.forEach((p, i) => { locals[p] = args[i]; });
      return evalAdd(df.body, { ...ctx, locals });
    }
    return null;
  }

  if (s.startsWith('?')) {
    // 定义式展开时的形参：先把 ?x 换成实参求出来的值，别的都不用动。
    const loc = ctx.locals && ctx.locals[s];
    if (loc) return loc;
    const v = binds[s];
    if (v !== undefined) {
      try {
        const c = pconst(R.parse(v));
        return { num: c, den: pconst(C1), known: true };
      }
      catch {
        // 无理数（√2、π）—— 有理数域解析不了。
        //   用「值本身」当符号名：同一个值字符串就是同一个符号，相等关系守得住。
        const p = pvar('#' + String(v).replace(/[*,]/g, '_'));
        return { num: p, den: pconst(C1), known: true };
      }
    }
    // 没绑定 = 这个量未知。用点对当符号（同一量同一符号），但标记 known:false。
    const p = pvar((ctx.syms || {})[s] || s);
    return { num: p, den: pconst(C1), known: false };
  }

  // 裸数字
  try {
    const c = pconst(R.parse(s));
    return { num: c, den: pconst(C1), known: true };
  } catch { return null; }
}

/* ── 加减（2026-11-15 加） ──
 *
 * 为什么现在才加：在共线之前，义原层的算式全是「平方值之间的乘、相等、互补」，
 *   没有一条需要加法。共线要靠 Heron 公式：16S² = 2(v1v2+v2v3+v3v1) − (v1²+v2²+v3²)，
 *   三点共线就是 S=0。没有加减只能把它当定理塞进代码，那正是要避免的事。
 *
 * 分母怎么办：现在语法里没有除法，所有项的分母恒为 1（pconst(C1)）。
 *   所以加减不真做通分，只要求两边分母一致 —— 不一致就返回 null（算不了），
 *   宁可不说，不能乱说。将来真加了除法，这里再补通分。
 */
const negTerm = a => ({
  num: pneg(a.num), den: a.den, known: a.known,
});

const addTerm = (a, b, sign) => {
  // 通分：a.num/a.den ± b.num/b.den = (a.num·b.den ± b.num·a.den) / (a.den·b.den)
  //   2026-11-16 之前这里写的是「分母不一致就返回 null」—— 那是语法里没有除法时的
  //   保守做法（所有项分母恒为 1，不一致说明出了错）。现在分母真的会不一样了
  //   （余弦定理的 4·x·y），必须真通分，否则加减一碰带分母的项就算不了。
  const n1 = pmul(a.num, b.den);
  const n2 = pmul(b.num, a.den);
  return {
    num: sign === '-' ? psub(n1, n2) : padd(n1, n2),
    den: pmul(a.den, b.den),
    known: a.known !== false && b.known !== false,
  };
};

/**
 * 按顶层 + / - 切分，记下每段前面的符号。
 *
 * 「一元还是二元」的判据：前面已经有内容（cur 非空）才算二元。
 *   所以 `-?v1 * ?v2` 开头的那个 '-' 不切，留在第一段里，交给 evalAdd 的
 *   前导负号分支处理。
 */
function splitTopSigns(s) {
  const out = [];
  let depth = 0, cur = '', sign = '+';
  // 开头就是 + / - 时，那是第一段的一元符号，不是分隔符。
  //   必须记成 sign 而不是留在 cur 里 —— 留在 cur 里就会变成
  //   「先把整个和式求出来、再整体取负」，`-a + b` 会被算成 `-(a + b)`。
  let start = 0;
  if (s[0] === '+' || s[0] === '-') { sign = s[0]; start = 1; }
  for (let i = start; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (depth === 0 && (ch === '+' || ch === '-') && cur.trim()) {
      out.push({ sign, body: cur.trim() });
      sign = ch; cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push({ sign, body: cur.trim() });
  return out;
}

/** 和式：先剥顶层加减，每段再走乘法，最后落到原子。 */
function evalAdd(src, ctx) {
  const s = String(src).trim();
  if (!s) return null;
  const toks = splitTopSigns(s);
  if (toks.length === 0) return null;
  const first = evalMul(toks[0].body, ctx);
  if (!first) return null;
  // 只有一段时，那个一元符号还得补上（-?v1 * ?v2）。
  if (toks.length === 1) return toks[0].sign === '-' ? negTerm(first) : first;
  let acc = toks[0].sign === '-' ? negTerm(first) : first;
  for (let i = 1; i < toks.length; i++) {
    const t = evalMul(toks[i].body, ctx);
    if (!t) return null;
    acc = addTerm(acc, t, toks[i].sign);
    if (!acc) return null;
  }
  return acc;
}

/** 老名字保留：evalCalc 和 _internals 都在用。求值入口就是 evalAdd。 */
function evalTerm(src, ctx) { return evalAdd(src, ctx); }

function splitArgs(s) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; continue; }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out;
}

/**
 * 判断两边是否恒等 —— 只比「值」，不比符号。
 *   交叉相乘而不是真做除法 —— 分母是符号表达式，除不了。
 *
 * 2026-11-16：这里原本还夹着一条「平方前分子同号才算相等」的判据。
 *   那条判据是几何知识，不是求值 —— 它把「cos² 相等」偷偷换成了「cos 相等」，
 *   于是义原写的是 cos²、代码比的是 cos，名不符实，角互补的情形被就地吞掉。
 *   现在判据搬回义原：
 *     角相等  cos_sq(A) == cos_sq(B) && cos_sign(A) == cos_sign(B)
 *     角互补  cos_sq(A) == cos_sq(B) && cos_sign(A) + cos_sign(B) == 0
 *   这里退成纯粹的「两个有理式是否恒等」，不再知道什么叫角。
 */
function polyEq(L, Rt) {
  if (L.den.size === 0 || Rt.den.size === 0) return null;
  const diff = psub(pmul(L.num, Rt.den), pmul(Rt.num, L.den));
  if (diff.size !== 0) {
    // 多项式不等，本来可以直接判 false。
    //   但如果两边都掺着「不知道多长的边」，那只说明表达式长得不一样，
    //   不说明值不一样 —— 全等判定里三边全未知时就是这种情形，
    //   判 false 会误杀（明明只是数据不够）。这种情况交给别的路，返回 null。
    if (L.known === false || Rt.known === false) return null;
    return false;
  }
  return true;
}


/**
 * 执行一句 def.calc。返回 true / false / null（算不了）。
 *   calc 形如 'cos_sq(?ab,?bc,?ac) == cos_sq(?de,?ef,?df)'
 */
/**
 * 求值 def.calc。
 *
 * 支持 `A == B` 和 `A == B && C == D`（合取）。
 *   合取是给 congruent_tri 用的：三组对应边都要相等，少一组就不全等。
 *   以前这里只认单等式，所以 congruent_triangle 的 calc 只能写成
 *   「所有 parts 同时成立」这种自然语言 —— 那是装饰品，不是知识。
 *
 * val 是边长表（'A|B' -> 值），只有 sq(...) 用得上。
 */
export function evalCalc(calc, binds, syms, val, sem) {
  const s = String(calc || '').trim();
  if (!s) return null;
  // sem 是义原库 —— 函数名对应的公式在义原里，不在代码里。
  const ctx = { binds, syms, val, defs: defsFrom(sem) };

  const parts = splitConj(s);
  if (parts.length === 0) return null;

  let allTrue = true;
  for (const part of parts) {
    const i = part.indexOf('==');
    if (i < 0) return null;
    const L = evalTerm(part.slice(0, i), ctx);
    const Rt = evalTerm(part.slice(i + 2), ctx);
    if (!L || !Rt) return null;
    const r = polyEq(L, Rt);
    if (r === false) return false;   // 有一项不成立，整体就不成立
    if (r === null) allTrue = false; // 有一项算不了，整体算不了
  }
  return allTrue ? true : null;
}

/** 按顶层 && 切分。 */
function splitConj(s) {
  const out = [];
  let depth = 0, cur = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    if (depth === 0 && ch === '&' && s[i + 1] === '&') {
      out.push(cur); cur = ''; i++;
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}

export const _internals = { evalTerm, polyEq, padd, psub, pmul, pconst, pvar };
