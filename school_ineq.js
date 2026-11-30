/**
 * 不等式 —— 一元二次（和一次）不等式的解集
 *
 * 这一块和前面几个板块有个根本区别：**答案是集合，不是数**。
 *   「x²-3x+2>0」的解是 x<1 或 x>2 —— 两个区间，装不进一个数里。
 *   义原的 calc 只能返回数值，所以这条法则的 calc 是空的，
 *   规则全部写在 ineq_quadratic 的 form 里，代码照着 form 分支。
 *
 * 为什么 calc 空着不算偷懒：
 *   不等式的解集本来就只有这几种形状（两根外侧 / 两根之间 / 除一点 / 全体 / 空集），
 *   把形状列全，比硬凑一条算不出集合的公式有用得多。
 *   能算的那两样（判别式、两个根）已经各是一条带 calc 的义原，
 *   这条法则要做的只是「拿 Δ 和根去选形状」—— 那件事本来就是查表，不是计算。
 *
 * 一个容易错的地方：a 的符号。
 *   a>0 时 >0 在两根外侧、a<0 时 >0 在两根之间 —— 看着像两条规则，
 *   其实是同一条：>0 永远是「抛物线在 x 轴上方的那一段」。
 *   按「上方」想就不会记反，按「外侧/内侧」记迟早会记混。
 */

import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
import { parse, setSememes as setCalcSememes } from './calculus.js';
import { astCoefs, numStr } from './school_deriv.js';

const LAW = makeLawSet(['ineq_', 'discriminant', 'eq_quadratic']);

export function setSememes(s) {
  LAW.setSememes(s);
  // 移项和抓系数走 calculus 的 AST 解析 —— 那条路不查法则，
  //   但保持和别的板块一样把库注进去，省得以后加了依赖才发现没注。
  setCalcSememes(s);
}
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawWhy = LAW.lawWhy;

function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

const PRE = /^((已知|求|解|计算|试求|则|得|可得|请|设)\s*)+/;
const TRAIL = /[。？?！，,、\s]*$/;

function clean(raw) {
  return String(raw)
    .replace(PRE, '')
    .replace(/^(下列|下面)?(不等式|式子)?\s*/, '')
    .replace(TRAIL, '')
    .replace(/[（]/g, '(').replace(/[）]/g, ')')
    .replace(/[×⋅·]/g, '*')
    .trim();
}

/** 印系数 → 卷面式子。系数 1 不写、0 项不印，和别处一个样子。 */
function polyStrOf(m, v = 'x') {
  const ks = [...m.keys()].sort((a, b) => b - a);
  const parts = [];
  for (const k of ks) {
    let c = m.get(k);
    if (Math.abs(c) < 1e-12) continue;
    const neg = c < 0;
    c = Math.abs(c);
    const cs = numStr(c);
    let body;
    if (k === 0) body = cs;
    else {
      const xs = k === 1 ? v : `${v}^${k}`;
      body = Math.abs(c - 1) < 1e-12 ? xs : `${cs}${xs}`;
    }
    parts.push((parts.length ? (neg ? ' - ' : ' + ') : (neg ? '-' : '')) + body);
  }
  return parts.length ? parts.join('') : '0';
}

/* ══════════ 一次不等式 ══════════
 *   bx + c > 0 这类。移项除以 b —— 注意 b<0 时不等号要翻转，
 *   这不是技巧，是「两边同乘负数，大小关系反过来」的直接结果。
 */
function solveLinear(b, c, op) {
  if (Math.abs(b) < 1e-12) return null;
  const x = -c / b;
  let flip = b < 0;
  const table = { '>': '<', '<': '>', '>=': '<=', '<=': '>=' };
  const eff = flip ? table[op] : op;
  const sym = { '>': '>', '<': '<', '>=': '≥', '<=': '≤' }[eff];
  return { ok: true, kind: '一次不等式', value: { op: eff, x },
    text: `${numStr(b)}x ${c >= 0 ? '+' : '-'} ${numStr(Math.abs(c))} ${sym === '>' || sym === '≥' ? '>' : '<'} 0 `
      + `⇔ x ${sym} ${numStr(x)}` };
}

/* ══════════ 二次不等式 ══════════ */

/**
 * 按 ineq_quadratic 的规则表选解集形状。
 *
 * 三个分支和 form 里写的三句一一对应：
 *   Δ>0 → 两根，按开口方向决定「外侧」还是「之间」
 *   Δ=0 → 重根，只有「除这一点」和「全体」两种
 *   Δ<0 → 无根，只有「全体」和「空集」两种
 */
function solveQuadIneq(a, b, c, op) {
  const D = calc('discriminant', { a, b, c });
  const wantPositive = op === '>' || op === '>=';
  const strict = op === '>' || op === '<';
  const above = a > 0;                       // 开口向上：抛物线大部分在 x 轴上方
  const lhs = `${polyStrOf(new Map([[2, a], [1, b], [0, c]]))} `
    + { '>': '>', '<': '<', '>=': '≥', '<=': '≤' }[op] + ' 0';
  const why = lawWhy('ineq_quadratic');
  const tail = why ? `（依据：${why}）` : '';
  const head = `${lhs}，a = ${numStr(a)} 开口向${above ? '上' : '下'}，Δ = ${numStr(D)}`;

  /* Δ < 0：抛物线和 x 轴没有交点，整条都在轴的同一边。
   *   开口向上 ⇒ 恒正；开口向下 ⇒ 恒负。要的方向和它一致就全体，否则空集。 */
  if (D < -1e-12) {
    if (wantPositive === above) {
      return { ok: true, kind: '二次不等式', value: 'R',
        text: `${head}，恒${above ? '正' : '负'}，解集为全体实数${tail}` };
    }
    return { ok: true, kind: '二次不等式', value: '∅',
      text: `${head}，恒${above ? '正' : '负'}，与要求相反，解集为空集${tail}` };
  }

  /* Δ = 0：抛物线和 x 轴切于一点 x₀。
   *   要的方向和开口一致：严格不等号要挖掉 x₀（那里正好等于 0），带等号则 x₀ 也算。
   *   方向相反：整条只在 x₀ 处碰到轴，别处都不满足 —— 严格时全空，
   *   带等号时只剩 x₀ 一个点。 */
  if (Math.abs(D) < 1e-12) {
    const x0 = -b / (2 * a);
    if (wantPositive === above) {
      if (strict) {
        return { ok: true, kind: '二次不等式', value: { ne: x0 },
          text: `${head}，重根 x = ${numStr(x0)}，解集为 x ≠ ${numStr(x0)}${tail}` };
      }
      return { ok: true, kind: '二次不等式', value: 'R',
        text: `${head}，重根 x = ${numStr(x0)}，解集为全体实数${tail}` };
    }
    if (strict) {
      return { ok: true, kind: '二次不等式', value: '∅',
        text: `${head}，重根 x = ${numStr(x0)}，只在这一点取到 0，解集为空集${tail}` };
    }
    return { ok: true, kind: '二次不等式', value: { point: x0 },
      text: `${head}，重根 x = ${numStr(x0)}，只在这一点满足，解集为 {${numStr(x0)}}${tail}` };
  }

  /* Δ > 0：两个根 x₁ < x₂。
   *   >0 是「抛物线在 x 轴上方」，开口向上时在两段外侧、开口向下时在中间那一段。
   *   所以 outside = (开口向上) 与 (要正值) 同向。 */
  const r = calc('eq_quadratic', { a, b, c });
  const x1 = Math.min(r.x1, r.x2), x2 = Math.max(r.x1, r.x2);
  const outside = wantPositive === above;

  /* 定下「外侧」还是「之间」之后，符号就定了 —— 和原来的 op 没有关系。
   *   外侧永远是「小于小根 或 大于大根」，之间永远是「小根 < x < 大根」。
   *   op 只用来选这两者之一，不参与印答案。
   *
   *   这里踩过一个坑：原来把 op 的符号直接带进输出，于是
   *     -x^2+4x-3>0（开口向下、要正值 ⇒ 两根之间）印成「1 > x > 3」。
   *   正确是 1 < x < 3。形状对了、符号错了，看着像「小于号和大于号用反了」，
   *   其实是「形状和符号是两件事，却共用了一个来源」。
   *   带等号时同理，只是 < 变 ≤、> 变 ≥。 */
  const sym = strict ? ['<', '>'] : ['≤', '≥'];

  if (outside) {
    return { ok: true, kind: '二次不等式', value: { outside: [x1, x2] },
      text: `${head}，两根 x₁ = ${numStr(x1)}、x₂ = ${numStr(x2)}，`
        + `解集为 x ${sym[0]} ${numStr(x1)} 或 x ${sym[1]} ${numStr(x2)}${tail}` };
  }
  return { ok: true, kind: '二次不等式', value: { between: [x1, x2] },
    text: `${head}，两根 x₁ = ${numStr(x1)}、x₂ = ${numStr(x2)}，`
      + `解集为 ${numStr(x1)} ${sym[0]} x ${sym[0]} ${numStr(x2)}${tail}` };
}

/* ══════════ 入口 ══════════ */

export function askIneq(raw) {
  const q = String(raw || '').trim();
  if (!q) return null;
  // 不带「不等式」三个字也要接 —— 「解x^2-3x+2>0」是很常见的写法。
  //   判据靠不等号，不靠词：式子里有 > < ≥ ≤ 且两边能解析成多项式，就是不等式。
  if (!/[><≥≤]/.test(q)) return null;
  // 排除「求 y=x^2-4x+3 的最小值」这类：它有最值词但没有不等号，前面已经挡住了。
  //   但「求函数 f(x)=x^2+1 在 x>0 时的最小值」这种带不等号的要放行给别的板块 ——
  //   它问的是最值不是解集，所以带最值词就交出去。
  if (/最小值|最大值|极值|值域|范围/.test(q)) return null;

  const s = clean(q);
  const m = /^(.+?)\s*(>=|<=|≥|≤|>|<)\s*(.+)$/.exec(s);
  if (!m) return null;
  const [, lhs, opRaw, rhs] = m;
  const op = ({ '≥': '>=', '≤': '<=' })[opRaw] || opRaw;

  let co;
  try {
    const L = astCoefs(parse(lhs));
    const R = astCoefs(parse(rhs));
    if (!L || !R) return null;
    // 移项：全部挪到左边，右边归零。不等号不变 —— 移项是两边同减，不是乘负数。
    co = new Map(L);
    for (const [k, v] of R) co.set(k, (co.get(k) || 0) - v);
  } catch {
    return null;
  }

  const deg = Math.max(0, ...co.keys());
  if (deg > 2) return null;
  const a = co.get(2) || 0, b = co.get(1) || 0, c = co.get(0) || 0;

  if (Math.abs(a) < 1e-12) return solveLinear(b, c, op);
  return solveQuadIneq(a, b, c, op);
}
