/**
 * 精确值的统一域 —— R（根式）| Inert（惰性符号）。
 *
 * ══════════ 为什么需要这一层 ══════════
 *
 * 主人 11-25 纠正过一次表述：「怎么停不住？解题都不需要算尽的而是取表示精确，
 *   小数反而是不够精确，落地的时候才算的」。
 *
 * 那句话戳的是根式域的根本局限：它只装得下「有理数 + 根式 + π 的幂」。
 *   sin(37°) 装不进，ln(2) 装不进，2^√2 装不进，1/π² 也装不进。
 *   而我一直把「装不进」说成「数学停不住」—— 那是错的。
 *   sin(37°) 的精确表示就是 sin(37°) 本身，它停得住，只是停在我造的容器外面。
 *
 * ══════════ 惰性符号是什么 ══════════
 *
 * 一个算不出具体数值、但形式完整保留的表达式节点。它跟浮点是两个方向：
 *   浮点  sin(37°) → 0.6018150231520483   信息丢了，不可逆
 *   惰性  sin(37°) → sin(37°)             信息完整，随时能落地
 * 所以解题阶段遇到算不出的，正确动作是「保留」—— 不是报错，也不是转小数。
 *
 * ══════════ 跟复数同一个套路 ══════════
 *
 * 复数是包在 R 外面的壳（{ re, im }），根式域一个字节没改。
 *   惰性节点照这个来：rAdd/rMul/rDiv 原封不动，这一层按类型分派。
 *   全是 R 就直接走，有惰性节点才构造新节点。
 *
 * ══════════ 合并的边界 ══════════
 *
 * 只做「同类项」这一种化简，不做展开、不做因式分解、不做恒等变形：
 *   sin37° + sin37°  → 2sin37°      同类项，该合
 *   sin37° · sin37°  → sin37°^2     同底数，该合
 *   sin37° + cos37°  → 原样留着      不是同类项，不合
 *   sin²37° + cos²37° → 不做          那是恒等变形，要认公式，不在这一层
 *
 * 判据是「卷面会不会替你合」—— 会合的才合，不会合的原样留。
 */
import { R, rAdd, rSub, rMul, rDiv, rNeg, rStr, rToNum } from './school_trig.js';
/* 复数也归这一层分派。精确值三域：R | Complex | Inert ——
 *   复数在 complex.js 里已经算得干干净净，这一层只负责「什么时候该往那边走」。
 *   单向依赖：complex.js 只 import school_trig，不 import 这里，不会成环。 */
import {
  cReal, cAdd, cSub, cMul, cDiv, cNeg, cIsReal, cStr,
} from './complex.js';

/** 是不是根式对象。
 *  只认 terms 不够 —— 惰性 add 节点也带 terms（那是加项列表），
 *  光看 Array.isArray(v.terms) 会把 sin37+cos37 认成根式对象，
 *  rStr 拿到 den=undefined 一路算成 0，而且不报错。
 *  所以字段名分开了（加项叫 items），这里再加一道 t 的检查兜底。 */
export const isR = (v) => !!v && !v.t && Array.isArray(v.terms) && typeof v.den === 'number';
/** 是不是惰性节点。 */
export const isInert = (v) => !!v && v.t === 'inert';

/** 是不是复数。用 re/im 两个字段判定 —— 复数的 re、im 各自是 R，
 *  所以必须同时看这两个字段，不能只看 re 存在。 */
export const isC = (v) => !!v && !v.t && isR(v.re) && isR(v.im);

/* ── 复数与实数之间的升降 ──
 * 复数运算是闭在 C 里的（cAdd 之类只吃 {re, im}），所以 R 要先升上去。
 * 升上去算完，虚部为 0 就降回 R —— 不然 2+2 会印成 4 却带着个 0i 的壳，
 *   下游判 isR 会失手。 */
const up = (v) => (isC(v) ? v : cReal(v));
const down = (z) => (cIsReal(z) ? z.re : z);

/** 是数值域里的东西（实数或复数）—— 复数运算只吃这两种。
 *  惰性节点不是数值，塞进 cReal 会造出 {re: inert} 这种畸形，
 *  rAdd 拿到它直接崩（terms 不是数组）。所以要先判，别硬升。 */
const numeric = (v) => isR(v) || isC(v);

/** 参与运算的三域提升：两边都是数值、且至少一个是复数，才全升到复数域算。
 *  有一边是惰性节点，就退到 normAdd/normMul —— 复数当原子项参与合并。 */
const hasC = (a, b) => numeric(a) && numeric(b) && (isC(a) || isC(b));

/** 造惰性节点。k 是种类：
 *    call  函数调用    { fn, args }
 *    add   和          { terms }
 *    mul   积          { factors }
 *    pow   幂          { base, exp }
 *    div   商          { num, den } */
const IN = (k, o) => ({ t: 'inert', k, ...o });

/** 造一个函数调用节点。求值器遇到算不出的函数就往这里扔 ——
 *  「算不出」不等于「错」，sin(37°) 的形式本身就是精确答案。 */
export const vCall = (fn, args) => IN('call', { fn, args });

/** 造一个符号常量节点。目前只有 e。
 *
 *  ── 为什么 e 不像 π 那样进 R ──
 *  π 能进 R 是因为它只以「π 的整数次幂」出现（2πr、πr²、π/6），
 *   而 e 一出现就是 e^x，x 不是整数（e^u、e^(-Ea/RT)、e^(-t/RC)）——
 *   那是「e 的某次幂」，不是「若干个 e 相乘」，进不了 R 的 terms 结构。
 *  所以 e 只能是符号常量，e^u 保留成幂节点。
 *  落地（数学建模）时用 Math.E 求值，那一步不在这里。 */
export const vConst = (name) => IN('const', { name });

/** 结构指纹 —— 判「是不是同一个东西」用。R 用 rStr 的规范写法，
 *  所以 2/4 和 1/2 是同一个 key，2sqrt(2) 和 2*sqrt(2) 也是。 */
export function vKey(v) {
  if (isR(v)) return 'R:' + rStr(v);
  if (isC(v)) return 'C:' + cStr(v);
  if (!isInert(v)) return 'X:' + String(v);
  switch (v.k) {
    case 'const': return `const:${v.name}`;
    case 'call': return `call(${v.fn};${v.args.map(vKey).join(',')})`;
    case 'add': return `add(${v.items.map(vKey).join('+')})`;
    case 'mul': return `mul(${v.factors.map(vKey).join('*')})`;
    case 'pow': return `pow(${vKey(v.base)}^${vKey(v.exp)})`;
    default: return `div(${vKey(v.num)}/${vKey(v.den)})`;
  }
}

/* ══════════ 加法 ══════════ */

/** 把一组加项整理成规范形态：R 项并成一个，同类惰性项按系数合并。
 *  返回「系数 R × 惰性节点」的列表 + 一个纯 R 的和。 */
function normAdd(terms) {
  const flat = [];
  for (const t of terms) {
    if (isInert(t) && t.k === 'add') flat.push(...t.items);   // 摊平嵌套
    else flat.push(t);
  }

  let rSum = null;                    // 纯 R 部分
  const groups = new Map();           // key → { base, coef }
  for (const t of flat) {
    if (isR(t)) { rSum = rSum ? rAdd(rSum, t) : t; continue; }

    /* 「系数 × 惰性」这一形态要拆出来单独算系数：
     *   2·sin37° + 3·sin37° = 5·sin37°，如果把它整个当一项，
     *   两次的 key 不同（系数在里面），永远合不上。 */
    let coef = null, base = t;
    if (t.k === 'mul') {
      const rs = t.factors.filter(isR);
      const rest = t.factors.filter((f) => !isR(f));
      if (rs.length === 1 && rest.length === 1) { coef = rs[0]; base = rest[0]; }
      else if (rs.length && rest.length === 0) { rSum = rSum ? rAdd(rSum, t) : t; continue; }
    }
    const key = vKey(base);
    const g = groups.get(key);
    if (g) g.coef = coef ? rAdd(g.coef, coef) : rAdd(g.coef, R([{ coef: 1, k: 1 }]));
    else groups.set(key, { base, coef: coef || R([{ coef: 1, k: 1 }]) });
  }

  const out = [];
  if (rSum && rToNum(rSum) !== 0) out.push(rSum);
  else if (rSum && groups.size === 0) out.push(rSum);   // 全是 0 也留个 0
  for (const { base, coef } of groups.values()) {
    const c = rToNum(coef);
    if (c === 0) continue;                       // 系数为 0 的项直接消掉
    if (c === 1) out.push(base);
    else if (c === -1) out.push(vNeg(base));
    else out.push(IN('mul', { factors: [coef, base] }));
  }
  if (!out.length) return R([{ coef: 0, k: 1 }]);
  if (out.length === 1) return out[0];
  return IN('add', { items: out });
}

/* ══════════ 乘法 ══════════ */

function normMul(factors) {
  const flat = [];
  for (const f of factors) {
    if (isInert(f) && f.k === 'mul') flat.push(...f.factors);
    else flat.push(f);
  }

  let rProd = null;
  const groups = new Map();           // key → { base, exp: R }
  for (const f of flat) {
    if (isR(f)) {
      if (rToNum(f) === 0) return R([{ coef: 0, k: 1 }]);   // 乘 0 直接归零
      rProd = rProd ? rMul(rProd, f) : f;
      continue;
    }
    // 「x^n」这种要按底数归并：sin37°^2 · sin37° = sin37°^3
    let base = f, exp = R([{ coef: 1, k: 1 }]);
    if (f.k === 'pow') { base = f.base; exp = f.exp; }
    const key = vKey(base);
    const g = groups.get(key);
    if (g) g.exp = rAdd(g.exp, exp);
    else groups.set(key, { base, exp });
  }

  const out = [];
  if (rProd) {
    const c = rToNum(rProd);
    if (c !== 1 || groups.size === 0) out.push(rProd);
  }
  for (const { base, exp } of groups.values()) {
    const e = rToNum(exp);
    if (e === 0) continue;                        // 指数 0 就是 1
    if (e === 1) out.push(base);
    else out.push(IN('pow', { base, exp }));
  }
  if (!out.length) return R([{ coef: 1, k: 1 }]);
  if (out.length === 1) return out[0];
  return IN('mul', { factors: out });
}

/* ══════════ 对外的统一运算 ══════════ */

export function vAdd(a, b) {
  if (isR(a) && isR(b)) return rAdd(a, b);
  if (hasC(a, b)) return down(cAdd(up(a), up(b)));
  return normAdd([a, b]);
}

export function vSub(a, b) {
  if (isR(a) && isR(b)) return rSub(a, b);
  if (hasC(a, b)) return down(cSub(up(a), up(b)));
  return normAdd([a, vNeg(b)]);
}

export function vMul(a, b) {
  if (isR(a) && isR(b)) return rMul(a, b);
  if (hasC(a, b)) return down(cMul(up(a), up(b)));
  return normMul([a, b]);
}

export function vNeg(a) {
  if (isR(a)) return rNeg(a);
  if (isC(a)) return down(cNeg(a));
  if (isInert(a) && a.k === 'mul') {
    /* 系数翻号，不要在外面套一层 −1 倍的乘法。
     *   套外层会印成 -(2sin(37))：vStr 的 mul 分支看见外层系数 −1 就印减号，
     *   再给内层 mul 加括号，读起来像「−1 乘以括号里一整个乘积」，
     *   而实际就是 −2sin(37)。翻系数才是对的。 */
    const rs = a.factors.filter(isR);
    const rest = a.factors.filter((f) => !isR(f));
    if (rs.length === 1) {
      const c = rNeg(rs[0]);
      if (rest.length === 0) return c;
      if (rest.length === 1 && rToNum(c) === 1) return rest[0];      // −(−sin) → sin
      return IN('mul', { factors: [c, ...rest] });
    }
  }
  return IN('mul', { factors: [R([{ coef: -1, k: 1 }]), a] });
}

/** 除法。R/R 能闭合就走 rDiv；不闭合（1/π² 这种）或带惰性节点的，
 *  保留成分式 —— 分式本身就是精确形式，不用算成小数。 */
export function vDiv(a, b) {
  if (isR(b) && rToNum(b) === 0) throw new Error('除以 0');
  if (isR(a) && isR(b)) {
    const q = rDiv(a, b);
    if (q) return q;
  }
  /* 复数除法：分母实数化走 cDiv。cDiv 返回 null 表示根式域不闭合
   *   （比如 1/(3+√2i)），那就退回保留分式，不转小数。 */
  if (hasC(a, b)) {
    const q = cDiv(up(a), up(b));
    if (q) return down(q);
  }
  // 分子分母都还是 R，说明只是域不闭合，保留成分式
  return IN('div', { num: a, den: b });
}

/** 取模。只对整数有定义 —— 「实数取余」不是数学概念，是编程习惯，
 *  这里按数学惯例办：两侧都得能算成整数，结果非负。
 *
 *  为什么结果要非负：JS 的 -12 % 18 给 -12。辗转相除里出现负余数会让
 *  gcd(-12, 18) 死循环，而数学上 -12 ≡ 6 (mod 18)，余数就该是 6。
 */
/** 单项整数的精确取值 —— 返回 BigInt，取不到返回 null。
 *
 *  为什么不走 rToNum：rToNum 给 Number，而 Number 只能精确到 2^53。
 *  快速幂里 a 到 1e9 时 a² 是 1e18，过了这条线，末几位静默丢掉，
 *  取模结果整片偏 —— 而且不报错。模运算必须全程整数精确，所以这里用 BigInt。 */
function exactInt(v) {
  if (!isR(v) || v.den !== 1 || v.terms.length !== 1) return null;
  const t = v.terms[0];
  if (t.k !== 1 || (t.p || 0) !== 0) return null;
  if (typeof t.coef === 'bigint') return t.coef;
  if (Number.isInteger(t.coef)) return BigInt(t.coef);
  return null;
}

/** BigInt → R。能装进安全整数就退回 Number，省得下游到处处理 BigInt。 */
const intR = (b) => {
  const SAFE = 9007199254740991n;
  if (b >= -SAFE && b <= SAFE) return R([{ coef: Number(b), k: 1 }]);
  return R([{ coef: b, k: 1 }]);
};

export function vMod(a, b) {
  if (!isR(a) || !isR(b)) {
    throw new Error('取模 % 两侧都得是数 —— 符号值（sin37° 这种）不能取模');
  }
  const x = exactInt(a);
  const y = exactInt(b);
  if (x === null || y === null) {
    throw new Error(`取模 % 两侧必须是整数，现在是 ${rStr(a)} 和 ${rStr(b)}`);
  }
  if (y === 0n) throw new Error('取模 % 的除数是 0');
  let r = x % y;
  if (r < 0n) r += y < 0n ? -y : y;      // 数学惯例：结果非负
  return intR(r);
}

/** 幂。整数指数且有 R 底数就走老的循环（精确）；
 *  其余保留成幂节点 —— 2^√2、sin37°^2 都在这里。 */
export function vPow(base, exp) {
  /* 复数底数的整数次幂：循环乘。i^n 也走这条（底数是 I()），
   *   结果自然按周期 4 收敛，不用另判。 */
  if (isC(base) && isR(exp)) {
    const e = rToNum(exp);
    if (Number.isInteger(e) && Math.abs(e) <= 64) {
      let out = cReal(R([{ coef: 1, k: 1 }]));
      for (let k = 0; k < Math.abs(e); k++) out = cMul(out, base);
      if (e >= 0) return down(out);
      const q = cDiv(cReal(R([{ coef: 1, k: 1 }])), out);
      if (q) return down(q);
    }
  }
  if (isR(base) && isR(exp)) {
    const e = rToNum(exp);
    if (Number.isInteger(e) && Math.abs(e) <= 64) {
      let out = R([{ coef: 1, k: 1 }]);
      for (let k = 0; k < Math.abs(e); k++) out = rMul(out, base);
      if (e >= 0) return out;
      const q = rDiv(R([{ coef: 1, k: 1 }]), out);
      if (q) return q;
      return IN('pow', { base, exp });   // 负次幂不闭合，保留
    }
  }
  // 指数为 1 或 0 可以直接定
  if (isR(exp)) {
    const e = rToNum(exp);
    if (e === 0) return R([{ coef: 1, k: 1 }]);
    if (e === 1) return base;
  }
  return IN('pow', { base, exp });
}

/* ══════════ 印法 ══════════ */

/** 惰性节点印成人看的形式。规则就一条：**跟卷面写的一致**。
 *  · 加项：负项用减号连，不写 +−3
 *  · 乘项：数字在前，符号在后（2sin(37°)，不是 sin(37°)*2）
 *  · 幂：底数带运算符时加括号
 *  · 分式：印成 a/b，不印 a*b^-1 */
export function vStr(v) {
  if (isR(v)) return rStr(v);
  if (isC(v)) return cStr(v);
  if (!isInert(v)) return String(v);

  switch (v.k) {
    case 'const':
      return v.name;

    case 'call':
      return `${v.fn}(${v.args.map(vStr).join(', ')})`;

    case 'add': {
      let out = '';
      v.items.forEach((t, idx) => {
        const neg = isR(t) ? rToNum(t) < 0
          : (isInert(t) && t.k === 'mul' && t.factors.length === 2
            && isR(t.factors[0]) && rToNum(t.factors[0]) < 0);
        const body = neg ? vStr(vNeg(t)) : vStr(t);
        if (idx === 0) out += (neg ? '-' : '') + body;
        else out += (neg ? '-' : '+') + body;
      });
      return out;
    }

    case 'mul': {
      const rs = v.factors.filter(isR);
      const rest = v.factors.filter((f) => !isR(f));
      const parts = [];
      if (rs.length) {
        const c = rs.reduce((acc, x) => rMul(acc, x), R([{ coef: 1, k: 1 }]));
        const cv = rToNum(c);
        // 系数 1 不印（sin 不印 1sin），系数 −1 印成减号（−sin，不印 −1sin）
        if (cv === -1 && rest.length) parts.push('-');
        else if (!(cv === 1 && rest.length)) parts.push(coefStr(rStr(c)));
      }
      /* 符号常量后面还接着别的因子时要括起来：
       *   e·sin(37°) 印成 esin(37)，'esin' 是一个词，看不出是两个东西。
       *   写成 (e)sin(37) 就没有歧义。
       *   最后一个是常量就不用括 —— 2e、sin(37)e 都读得通。 */
      rest.forEach((f, idx) => {
        const last = idx === rest.length - 1;
        if (isInert(f) && f.k === 'const' && !last) parts.push(`(${vStr(f)})`);
        else parts.push(wrap(f));
      });
      return parts.join('');
    }

    case 'pow':
      return `${wrap(v.base)}^${wrapExp(v.exp)}`;

    default:
      return `${wrap(v.num)}/${wrap(v.den)}`;
  }
}

/** 系数后面紧接字母或括号时，什么样的写法不会读串。
 *
 *  ── 三种读得通的 ──
 *    2sin(37)        纯整数，跟字母之间不会有歧义
 *    sqrt(2)sin(37)  以 ')' 结尾，括号本身就把系数界住了
 *    -2sin(37)       负整数同理
 *
 *  ── 读不通的必须加括号 ──
 *    49/5sin(37)   → (49/5)sin(37)     会被读成 49/(5sin(37))
 *    pisin(37)     → (pi)sin(37)       'pisin' 是一个词，看不出是两个
 *    pi^2(1/pi^2)  → (pi^2)(1/pi^2)    幂的边界不清
 *
 * 判据不是「好看」，是「不加括号会不会被读成另一个东西」。 */
function coefStr(cs) {
  if (/^-?\d+$/.test(cs)) return cs;    // 2、-2
  if (cs.endsWith(')')) return cs;       // sqrt(2)、(-1+2pi)
  return `(${cs})`;
}

/** 指数位置要不要加括号。
 *
 *  2^3、2^(-1) 这种单整数读得通，不加；
 *  2^2sqrt(2) 读不通 —— 会被读成 (2^2)·sqrt(2)，实际是 2^(2√2)。含根号、含 π、含分母的都括起来。
 *  判据只有一条：这个指数串里有没有「比幂更高」的运算符号。有就括。 */
function wrapExp(v) {
  const s = vStr(v);
  if (isR(v)) {
    const t = v.terms;
    const plain = t.length === 1 && t[0].k === 1 && !t[0].p && v.den === 1;
    return plain ? s : `(${s})`;
  }
  if (isInert(v) && (v.k === 'add' || v.k === 'mul' || v.k === 'div')) return `(${s})`;
  return s;
}

/** 拼接到别的表达式里时要不要加括号 —— 只有「优先级比自己低的」才要。 */
function wrap(v) {
  const s = vStr(v);
  if (isR(v)) return rToNum(v) < 0 ? `(${s})` : s;
  if (isC(v)) return `(${s})`;   // 复数当乘数/底数一律括号：i^2 不写成 0+1i^2
  if (isInert(v) && (v.k === 'add' || v.k === 'div')) return `(${s})`;
  if (isInert(v) && v.k === 'mul' && v.factors.length > 1) return `(${s})`;
  return s;
}
