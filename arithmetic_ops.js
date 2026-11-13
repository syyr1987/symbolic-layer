// 数不是查表查出来的，是进制规则算出来的。
//
// 几何那一轮：图形不查表，算叉积点积。
// 这一轮算数：1+1=2 也不查表，走进位规则。
//
// 真的不可再分的只有两件事：
//   ① 符号顺序 —— 基数决定有哪几个符号，它们的先后就是大小
//   ② 加一     —— 把一位换成顺序里的下一个；到顶回绕，往高位进一
//
// 剩下全是它们的结果：
//   3 + 4 = 从 3 开始加一 4 次              → 7
//   9 + 1 = 本位回绕成 0，高位加一          → 10
//   1 + 1 = 本位 2，没到顶，不进位          → 2   十进制
//   1 + 1 = 本位回绕成 0，高位加一          → 10  二进制
//
// 「1+1=2」和「1+1=10」不是两条知识，是同一条规则换了个基数。
// 记住的不是结果，是规则。
//
// 负数：减法不是新运算，是「加相反数」。
//   有了相反数，减法就从运算表里消失了 —— a - b 就是 a + (-b)。
//   这跟「平行不是义原，是叉积为零」是同一件事：看着是两种，其实是一种。
//
// 小数：小数不是新数，是「整数除以 base 的幂」。
//   0.5 就是 5 ÷ 10，12.34 就是 1234 ÷ 100。
//   所以小数点不是特殊符号，是负指数位的写法：
//     12.34 = 1×10¹ + 2×10⁰ + 3×10⁻¹ + 4×10⁻²
//   二进制里 0.1 就是 1/2 —— 同一个规则，换了个基数。
//
// 边界：JS 的整数只用来「数次数」（循环计数），不用来表示被计算的数。
//   被计算的数是「数位串 + 基数 + 符号」。这是纯度和可实现性的分界。

/* ---------------- ① 符号顺序 ---------------- */

// 符号表不是知识，是书写约定。基数决定取前几个。
const SYM = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

/** 这个基数下有哪几个符号，顺序就是大小 */
export function symbols(base) {
  if (base < 2 || base > SYM.length) throw new Error(`基数 ${base} 不支持`);
  return SYM.slice(0, base);
}

/** 一位换成顺序里的下一个。到顶回绕，并告诉调用者要进位 */
export function nextSym(ch, base) {
  const i = SYM.indexOf(ch);
  if (i < 0 || i >= base) throw new Error(`「${ch}」不是 ${base} 进制的符号`);
  const j = i + 1;
  if (j < base) return { ch: SYM[j], carry: false };
  return { ch: SYM[0], carry: true };
}

/* ---------------- 数 = 数位串 + 基数 ---------------- */

/** 一串符号 → 一个数。低位在前，进位好写 */
export function num(str, base = 10) {
  let t = String(str).toUpperCase().trim();
  let neg = false;
  if (t[0] === '-') { neg = true; t = t.slice(1); }
  else if (t[0] === '+') t = t.slice(1);
  const ds = t.split('').reverse();
  for (const d of ds) {
    const i = SYM.indexOf(d);
    if (i < 0 || i >= base) throw new Error(`「${d}」不是 ${base} 进制的符号`);
  }
  const out = { base, ds: ds.length ? ds : [SYM[0]] };
  return trim({ ...out, neg });
}

/** 一个数的绝对值 —— 抹掉符号 */
export const abs = n => ({ base: n.base, ds: n.ds.slice(), neg: false });

/** 零没有符号 */
export function isZero(n) {
  return n.ds.length === 1 && n.ds[0] === SYM[0];
}

/** 相反数。关于 0 对称的那一个 —— 减法靠它才能从运算表里消失 */
export function neg(n) {
  if (isZero(n)) return trim(n);
  return { base: n.base, ds: n.ds.slice(), neg: !n.neg };
}

/** 一个数 → 字符串。给人看的顺序是高位在前 */
export function str(n) {
  const body = n.ds.slice().reverse().join('');
  return (n.neg && !isZero(n) ? '-' : '') + body;
}

/** 一个数 → 值。只用于最后输出和测试断言，不参与计算 */
export function value(n) {
  let v = 0;
  for (let i = n.ds.length - 1; i >= 0; i--) v = v * n.base + SYM.indexOf(n.ds[i]);
  return n.neg ? -v : v;
}

/** 值 → 一个数。只用于输入，不参与计算 */
export function fromValue(v, base = 10) {
  const neg = v < 0;
  if (v === 0) return { base, ds: [SYM[0]] };
  const ds = [];
  let x = Math.abs(v);
  while (x > 0) { ds.push(SYM[x % base]); x = Math.floor(x / base); }
  return { base, ds, neg };
}

/** 去掉高位的 0 —— 007 就是 7 */
function trim(n) {
  const ds = n.ds.slice();
  while (ds.length > 1 && ds[ds.length - 1] === SYM[0]) ds.pop();
  const z = ds.length === 1 && ds[0] === SYM[0];
  return { base: n.base, ds, neg: z ? false : !!n.neg };
}

function sameBase(a, b) {
  if (a.base !== b.base) throw new Error(`基数不同：${a.base} vs ${b.base}`);
  return a.base;
}

/* ---------------- ② 加一 ---------------- */

/**
 * 加一。这是唯一的原始运算。
 * 本位换成下一个符号；到顶回绕就往高位进一，高位也到顶就继续往高位。
 * 这就是为什么 9+1=10：本位 9 的下一个是 0（回绕），高位从无到 0，再加一得 1。
 */
export function inc(n) {
  if (n.neg) return add(n, { base: n.base, ds: [SYM[1]], neg: false });
  const out = n.ds.slice();
  let i = 0;
  for (;;) {
    if (i >= out.length) out.push(SYM[0]);  // 高位本来没有，补一个 0
    const r = nextSym(out[i], n.base);
    out[i] = r.ch;
    if (!r.carry) break;
    i++;                                     // 本位回绕了，往高位进一
  }
  return trim({ base: n.base, ds: out, neg: false });
}

/* ---------------- 无符号：加、减、比（内部用） ---------------- */

/** 一位 + 一位。从 0 开始，数 ia 次，再数 ib 次，数到回绕就是进位 */
function addDigit(ia, ib, base) {
  let v = 0, carry = 0;
  for (let k = 0; k < ia; k++) { v++; if (v === base) { v = 0; carry++; } }
  for (let k = 0; k < ib; k++) { v++; if (v === base) { v = 0; carry++; } }
  return { v, carry };
}

/** 一位 - 一位。不够减就往高位借一，借来的就是 base */
function subDigit(ia, ib, base) {
  let v = ia - ib, borrow = 0;
  while (v < 0) { v += base; borrow++; }
  return { v, borrow };
}

/** 无符号加法：逐位加，满 base 进 1 —— 竖式的机器版 */
function addMag(a, b) {
  const base = a.base;
  const len = Math.max(a.ds.length, b.ds.length);
  const out = [];
  let carry = 0;
  for (let i = 0; i < len; i++) {
    const ia = i < a.ds.length ? SYM.indexOf(a.ds[i]) : 0;
    const ib = i < b.ds.length ? SYM.indexOf(b.ds[i]) : 0;
    const r = addDigit(ia, ib, base);
    let v = r.v + carry, c = r.carry;
    if (v >= base) { v -= base; c++; }
    out.push(SYM[v]);
    carry = c;
  }
  while (carry > 0) { out.push(SYM[carry % base]); carry = Math.floor(carry / base); }
  return trim({ base, ds: out, neg: false });
}

/** 无符号减法：要求 a >= b。不够减往高位借 1 当 base */
function subMag(a, b) {
  const base = a.base;
  const out = [];
  let borrow = 0;
  for (let i = 0; i < a.ds.length; i++) {
    const ia = SYM.indexOf(a.ds[i]);
    const ib = i < b.ds.length ? SYM.indexOf(b.ds[i]) : 0;
    const r = subDigit(ia, ib, base);
    let v = r.v - borrow, br = r.borrow;
    while (v < 0) { v += base; br++; }
    out.push(SYM[v]);
    borrow = br;
  }
  if (borrow) throw new Error('内部错误：subMag 要求 a >= b');
  return trim({ base, ds: out, neg: false });
}

/** 无符号比大小 */
function cmpMag(a, b) {
  const x = trim({ base: a.base, ds: a.ds, neg: false }).ds;
  const y = trim({ base: b.base, ds: b.ds, neg: false }).ds;
  if (x.length !== y.length) return x.length > y.length ? 1 : -1;
  for (let i = x.length - 1; i >= 0; i--) {
    const d = SYM.indexOf(x[i]) - SYM.indexOf(y[i]);
    if (d) return d > 0 ? 1 : -1;
  }
  return 0;
}

/* ---------------- 带符号：减法是加相反数 ---------------- */

/** 比大小。负数在左，正数在右，同号比绝对值 */
export function cmp(a, b) {
  sameBase(a, b);
  const an = !!a.neg, bn = !!b.neg;
  if (an !== bn) return an ? -1 : 1;
  const c = cmpMag(abs(a), abs(b));
  return an ? -c : c;
}

export const eq = (a, b) => cmp(a, b) === 0;

/**
 * 加法。只有两种情况：
 *   同号 —— 绝对值相加，符号不变
 *   异号 —— 绝对值大减小，取大的那个的符号
 * 没有第三种。这就是全部。
 */
export function add(a, b) {
  const base = sameBase(a, b);
  const an = !!a.neg, bn = !!b.neg;
  if (an === bn) return trim({ base, ds: addMag(abs(a), abs(b)).ds, neg: an });
  const c = cmpMag(abs(a), abs(b));
  if (c === 0) return trim({ base, ds: [SYM[0]], neg: false });
  if (c > 0) return trim({ base, ds: subMag(abs(a), abs(b)).ds, neg: an });
  return trim({ base, ds: subMag(abs(b), abs(a)).ds, neg: bn });
}

/**
 * 减法。不实现减法 —— 减 b 就是加 b 的相反数。
 *   有了相反数，减法从运算表里消失了。
 */
export function sub(a, b) {
  return add(a, neg(b));
}

/* ---------------- 乘法 = 重复加法（竖式） ---------------- */

/** 一个数 × 一位。就是把这个数加自己 d 次 —— d < base，最多 base-1 次 */
function mulDigit(a, d, base) {
  let out = { base, ds: [SYM[0]], neg: false };
  for (let k = 0; k < d; k++) out = addMag(out, a);
  return out;
}

/** 左移 i 位 = 乘 base 的 i 次方 = 后面补 i 个 0 */
function shift(a, i) {
  const ds = new Array(i).fill(SYM[0]).concat(a.ds);
  return { base: a.base, ds, neg: false };
}

/**
 * 乘法：竖式。
 * b 的每一位 d，a × d 就是 a 加自己 d 次；再左移对应的位；最后全加起来。
 * 符号单独算：正正得正，正负得负 —— 符号不影响绝对值怎么算。
 */
export function mul(a, b) {
  const base = sameBase(a, b);
  const A = abs(a), B = abs(b);
  let out = { base, ds: [SYM[0]], neg: false };
  for (let i = 0; i < B.ds.length; i++) {
    const d = SYM.indexOf(B.ds[i]);
    if (d === 0) continue;
    out = addMag(out, shift(mulDigit(A, d, base), i));
  }
  return trim({ base, ds: out.ds, neg: (!!a.neg) !== (!!b.neg) });
}

/* ---------------- 除法 = 重复减法（试商） ---------------- */

/**
 * 除法：找最大的 q 使 |b|×q ≤ |a|。
 * q 从 0 往上试，每试一次减一遍 —— 这就是竖式除法在干的事，
 *   只不过课本叫「试商」，它没说的是试的其实是「减多少次还够减」。
 * 余数跟着被除数的符号走 —— 这是带余除法的约定，不是新规则。
 */
export function divmod(a, b) {
  const base = sameBase(a, b);
  const B = abs(b);
  if (isZero(B)) throw new Error('除数为 0');
  const one = { base, ds: [SYM[1]], neg: false };
  let rest = abs(a);
  let qn = { base, ds: [SYM[0]], neg: false };   // 商本身也是数，不能靠 JS 计数
  let q = 0;                                      // 只用于「减了几次」这个计数
  while (cmpMag(rest, B) >= 0) { rest = subMag(rest, B); qn = addMag(qn, one); q++; }
  // 商的符号是「异号为负」，余数跟被除数走 —— 这是带余除法的约定。
  //   忘了给商带符号，-7÷2 会算出 3 余 -1，3×2+(-1)=5 对不上。
  const negQ = (!!a.neg) !== (!!b.neg);
  return {
    q: negQ ? -q : q,
    qn: negQ ? neg(qn) : qn,
    r: trim({ base, ds: rest.ds, neg: !!a.neg }),
  };
}

/* ---------------- 一条式子：算给人看，也说清用了哪条规则 ---------------- */

/**
 * 算一条算式，返回结果和每一步的依据。
 * 这不是装饰 —— 「9+1=10」之所以是 10，是因为本位回绕了，不是背下来的。
 */
export function evalExpr(aStr, op, bStr, base = 10) {
  const a = num(aStr, base), b = num(bStr, base);
  let r, why;
  switch (op) {
    case '+':
      r = add(a, b);
      why = `逐位相加，满 ${base} 进 1`;
      break;
    case '-':
      // 减法已经不是一条独立规则了 —— 减 b 就是加 b 的相反数。
      //   所以这里说的是「转成加法」，不是「借位」：借位是加法的进位在另一边照出来的影子。
      r = sub(a, b);
      why = `减 ${str(b)} 就是加 ${str(neg(b))}，然后按加法规则算`;
      break;
    case '×': case '*':
      r = mul(a, b);
      why = `逐位乘（乘一位就是加自己那么多次），左移，再相加`;
      break;
    case '÷': case '/': {
      const dm = divmod(a, b);
      r = fromValue(dm.q, base);
      // 「减了几次」是个次数，不带符号 —— 符号在商上，不在次数上。
      why = `反复减 ${str(abs(b))}，减了 ${str(abs(r))} 次${isZero(dm.r) ? '' : `，余 ${str(dm.r)}`}`;
      break;
    }
    default: throw new Error(`不认识的运算符「${op}」`);
  }
  return { a: str(a), b: str(b), op, base, r: str(r), why };
}

/* ---------------- 教会：不只是算出结果，要说清为什么 ---------------- */

const POS = ['个位', '十位', '百位', '千位', '万位'];

/**
 * 加法的逐位过程。
 * 这不是「满 base 进 1」这句规则的重述 —— 是把每一位实际发生了什么摊开：
 *   9+1 的个位为什么写 0，为什么多出一个 1 跑到前面去。
 * 记住规则能做题，看懂过程才叫会算。
 */
export function traceAdd(aStr, bStr, base = 10) {
  const a = num(aStr, base), b = num(bStr, base);
  const lines = [];
  const len = Math.max(a.ds.length, b.ds.length);
  let carry = 0;
  const out = [];
  for (let i = 0; i < len; i++) {
    const ia = i < a.ds.length ? SYM.indexOf(a.ds[i]) : 0;
    const ib = i < b.ds.length ? SYM.indexOf(b.ds[i]) : 0;
    // 摊开给人看的是「真实的和」，不是回绕之后的那一位。
    //   9+1 要写成「9 + 1 = 10，满了 10，本位写 0」，不能写成「9 + 1 = 0」。
    const raw = ia + ib + carry;
    const r = addDigit(ia, ib, base);
    let v = raw, c = r.carry + (carry ? 0 : 0);
    c = 0;
    while (v >= base) { v -= base; c++; }
    const pos = POS[i] || `第${i + 1}位`;
    const tail = c
      ? `，满了 ${base}，本位写 ${SYM[v]}，往高位进 ${c}`
      : `，没满 ${base}，本位写 ${SYM[v]}`;
    lines.push(`  ${pos}：${ia} + ${ib}${carry ? ` + 进位${carry}` : ''} = ${raw}${tail}`);
    out.push(SYM[v]);
    carry = c;
  }
  while (carry > 0) { out.push(SYM[carry % base]); carry = Math.floor(carry / base); }
  return { r: str(trim({ base, ds: out })), lines };
}

/** 一条算式，从规则讲到结果 */
export function explainArith(aStr, op, bStr, base = 10) {
  const out = [`${aStr} ${op} ${bStr}   （${base} 进制）`, ''];
  if (op === '+') {
    const t = traceAdd(aStr, bStr, base);
    out.push(...t.lines);
    out.push(`  → ${t.r}`);
    out.push('');
    if (base === 10) {
      if (aStr === '1' && bStr === '1') out.push('  1+1=2 不是背下来的：个位 1 的下一个符号就是 2，没到 10 的顶，不进位。');
      if (aStr === '9' && bStr === '1') out.push('  9+1=10：个位 9 的下一个符号回绕成 0，所以写 0，多出来的 1 往高位进。');
    } else if (base === 2) {
      out.push(`  二进制里没有 2 这个符号 —— 位到 1 就顶了，再加一只能回绕成 0，把 1 送进高位。`);
      out.push(`  所以 1+1=10 和十进制的 1+1=2 是同一条规则，只是符号表长短不同。`);
    }
    return out.join('\n');
  }
  const r = evalExpr(aStr, op, bStr, base);
  out.push(`  ${r.why}`);
  out.push(`  → ${r.r}`);
  return out.join('\n');
}
