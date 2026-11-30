/**
 * 义原 def.calc 的求值器。
 *
 * 为什么单独一个文件：义原上挂着 def.calc，如果代码里再写一份公式，就成了两套知识 ——
 *   义原说一套、代码做一套。改义原不生效，改代码义原不同步，早晚不一致。
 *   这里让代码退成执行器：公式从义原读，代码只负责算。
 *
 * 语法（够用就行，不追求通用）：
 *   表达式 := 项 ('==' | 'opp') 项
 *   项     := 函数名 '(' 参数, ... ')' | 变量 | 数字
 *   函数   := cos_sq | cos_sign | sq
 *   变量   := ?xxx
 *
 *   `==` 判相等，`opp` 判互补。
 *   为什么要两个运算符：cos² 相等有两种可能 —— 角相等，或者角互补。
 *   `polyEq` 里已经用「平方前那个分子的符号」区分了一次（同号才算相等）；
 *   `polyOpp` 是同一条判据的另一半（异号才算互补）。
 *   互补在几何里天天用（圆内接四边形对角互补），不写出来就只能当定理硬塞，
 *   那又是把知识写回代码。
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
 * cos²∠PQR —— 只吃三条边的平方，全程有理数。
 *   cos² = (sq(P,R) − sq(P,Q) − sq(Q,R))² / (4·sq(P,Q)·sq(Q,R))
 * raw 是平方之前那个式子，判符号必须用它 —— 平方之后符号就没了。
 */
const fnCos2 = (x, y, z) => {
  // 参数是「边的平方」，本身是纯数（den 恒为 1），取 num 参与多项式运算。
  const nx = x.num, ny = y.num, nz = z.num;
  const raw = psub(psub(nz, nx), ny);
  // known 要往下传：三条边里有一条是「不知道多长的符号」，
  //   整个 cos² 就只是符号表达式，判不了具体值。
  const known = x.known !== false && y.known !== false && z.known !== false;
  return { num: pmul(raw, raw), den: pmul(pconst(C4), pmul(nx, ny)), raw, known };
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
      return { num: c, den: pconst(C1), raw: c, known: true };
    } catch {
      // 无理数（√2、π）：值已知，只是有理数域表达不了。符号化但 known 仍是 true。
      const pv = pvar('#' + String(got).replace(/[*,]/g, '_'));
      return { num: pv, den: pconst(C1), raw: pv, known: true };
    }
  }
  // 值未知：用「点对」当符号。同一个点对在两边出现就是同一个符号，
  //   相等关系守得住 —— 这正是 SSS 判定要的：不求具体长度，只求两边一致。
  const pv = pvar([a, b].sort().join('_'));
  return { num: pv, den: pconst(C1), raw: pv, known: false };
};

/**
 * cos 的符号（-1 / 0 / +1）。2026-11-16 补：
 *   新版的符号判据从 polyEq 搬进了义原（cos_sign），这份旧基线要能算出新 calc，
 *   否则对比会报「旧 null / 新 true」—— 那不是语义变了，是旧基线不认识新函数。
 *   补进来的是纯算术，旧 polyEq 里那条符号判据一个字没动，
 *   所以这次对比验证的正是「判据搬家前后结果一致」。
 */
const fnCosSign = (x, y, z) => {
  if (x.known === false || y.known === false || z.known === false) return null;
  const raw = psub(psub(z.num, x.num), y.num);
  const sg = signOf(raw);
  if (sg === null) return null;
  const c = pconst(R.parse(String(sg)));
  return { num: c, den: pconst(C1), raw: c, known: true };
};

const FUNCS = {
  cos_sq:   { raw: false, fn: fnCos2 },
  cos_sign: { raw: false, fn: fnCosSign },
  sq:       { raw: true,  fn: fnSq },
};

/**
 * 求一个项，返回 { num, den, raw }。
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
  raw: pmul(a.raw, b.raw),
  known: a.known !== false && b.known !== false,
});

/** 按顶层 * 切分，再逐个求值相乘。 */
function evalMul(src, ctx) {
  const parts = splitTop(src, '*');
  if (parts.length === 0) return null;
  let acc = evalTerm(parts[0], ctx);
  if (!acc) return null;
  for (let i = 1; i < parts.length; i++) {
    const t = evalTerm(parts[i], ctx);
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

function evalTerm(src, ctx) {
  const s = String(src).trim();
  const binds = ctx.binds || {};

  // 乘法优先：有 * 就先按 * 切开，逐项求值再乘。
  if (splitTop(s, '*').length > 1) return evalMul(s, ctx);

  const fn = s.match(/^([a-z_][a-z0-9_]*)\s*\(([\s\S]*)\)$/i);
  if (fn) {
    const name = fn[1];
    const fd = FUNCS[name];
    if (!fd) return null;
    const raw = splitArgs(fn[2]);
    // raw 型函数自己处理点名（sq 要查表，得知道是哪两个点）；
    //   普通函数先求值再算（cos_sq 要的是三条边的平方值）。
    if (fd.raw) return fd.fn(raw, ctx);
    const args = raw.map(a => evalTerm(a, ctx));
    if (args.some(a => a === null)) return null;
    return fd.fn(...args);
  }

  if (s.startsWith('?')) {
    const v = binds[s];
    if (v !== undefined) {
      try {
        const c = pconst(R.parse(v));
        return { num: c, den: pconst(C1), raw: c, known: true };
      }
      catch {
        // 无理数（√2、π）—— 有理数域解析不了。
        //   用「值本身」当符号名：同一个值字符串就是同一个符号，相等关系守得住。
        const p = pvar('#' + String(v).replace(/[*,]/g, '_'));
        return { num: p, den: pconst(C1), raw: p, known: true };
      }
    }
    // 没绑定 = 这个量未知。用点对当符号（同一量同一符号），但标记 known:false。
    const p = pvar((ctx.syms || {})[s] || s);
    return { num: p, den: pconst(C1), raw: p, known: false };
  }

  // 裸数字
  try {
    const c = pconst(R.parse(s));
    return { num: c, den: pconst(C1), raw: c, known: true };
  } catch { return null; }
}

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
 * 判断两边是否恒等。
 *   交叉相乘而不是真做除法 —— 分母是符号表达式，除不了。
 *   cos² 相等还不够：|cos| 相等有两种可能，角相等或角互补（60° 和 120° 的
 *   cos² 都是 1/4）。分母恒正，所以 cos 的符号就是平方前那个分子的符号，
 *   同号才是真相等。符号定不下来就返回 null —— 宁可不说，不能乱说。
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
  if (samePoly(L.raw, Rt.raw)) return true;
  const sa = signOf(L.raw), sb = signOf(Rt.raw);
  if (sa === null || sb === null) return null;
  return sa === sb;
}

/**
 * 判断两个项是不是「平方值相等、但平方前符号相反」—— 也就是角互补。
 *
 * 为什么单独一个函数而不是给 polyEq 加参数：
 *   两者的前半段（平方值相等）一样，后半段（同号 / 异号）正好相反。
 *   合成一个函数就得带 mode 参数，mode 是代码里的分支，跟知识无关；
 *   拆成两个函数，每个函数表达一条完整的判据，读起来就是数学本身。
 *
 * 直角和直角算互补（90° + 90° = 180°）：这时两边 raw 都是 0，
 *   `pneg(0) == 0`，第一个判据就成立，不用特判。
 */
function polyOpp(L, Rt) {
  if (L.den.size === 0 || Rt.den.size === 0) return null;
  const diff = psub(pmul(L.num, Rt.den), pmul(Rt.num, L.den));
  if (diff.size !== 0) {
    // 平方值不等，本来可以直接判 false。
    //   但掺着「不知道多长的边」时，表达式长得不一样不代表值不一样 —— 交给别的路。
    if (L.known === false || Rt.known === false) return null;
    return false;
  }
  // 平方值相等，看平方前那个分子是不是正好相反。
  if (samePoly(L.raw, pneg(Rt.raw))) return true;
  const sa = signOf(L.raw), sb = signOf(Rt.raw);
  if (sa === null || sb === null) return null;
  // 一个 0 一个非 0：0 的 cos 是直角，非 0 是别的角，加起来不是 180°。
  return sa !== sb && sa !== 0 && sb !== 0;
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
export function evalCalc(calc, binds, syms, val) {
  const s = String(calc || '').trim();
  if (!s) return null;
  const ctx = { binds, syms, val };

  const parts = splitConj(s);
  if (parts.length === 0) return null;

  let allTrue = true;
  for (const part of parts) {
    // opp 要先判 —— 它里面不含 '=='，但两者都可能在同一个 calc 里出现（合取）。
    const oi = part.indexOf(' opp ');
    const i = part.indexOf('==');
    let L, Rt, r;
    if (oi >= 0 && (i < 0 || oi < i)) {
      L = evalTerm(part.slice(0, oi), ctx);
      Rt = evalTerm(part.slice(oi + 5), ctx);
      if (!L || !Rt) return null;
      r = polyOpp(L, Rt);
    } else {
      if (i < 0) return null;
      L = evalTerm(part.slice(0, i), ctx);
      Rt = evalTerm(part.slice(i + 2), ctx);
      if (!L || !Rt) return null;
      r = polyEq(L, Rt);
    }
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

export const _internals = { evalTerm, polyEq, polyOpp, padd, psub, pmul, pconst, pvar };
