/**
 * 解析几何 —— 圆锥曲线的标准方程与性质
 *
 * 这一块的所有结论都从两个数出发：a 和 b（抛物线只有一个 p）。
 *   c 不是第三个独立参数，它是 a 和 b 算出来的：
 *     椭圆   c² = a² - b²   （焦点在长轴内，所以 c < a）
 *     双曲线 c² = a² + b²   （焦点在实轴外，所以 c > a）
 *   这两条差一个符号，就是「焦点在图形里面还是外面」这一件事。
 *
 * 其余全是 c 的推论：
 *   离心率 e = c/a           （椭圆的 e<1、双曲线的 e>1，也是同一件事）
 *   准线   x = ±a²/c
 *   渐近线 y = ±(b/a)x       （只有双曲线有 —— 椭圆是闭合的，没有可以靠近的直线）
 *
 * 所以引擎不存「椭圆有几条性质」，只存 a、b、c，问什么算什么。
 */

import { fmtNum } from './solve.js';
import { exactStr } from './exact_num.js';
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
import { rat, rad, mul, div, add, sub, isZero, isNeg, approx, str as fstr, F } from './field.js';

/* ══════════ 零、义原法则 ══════════ */

// 和三角、数列、概率共用同一套查询器，差别只有前缀：这里是 conic_。
// 收 eq_ —— 圆锥曲线联立之后就是一个一元二次方程，判别式、求根、韦达定理
//   用的都是代数那边的法则，不是解析几何自己另有一套。
//   以前只收 conic_，于是「Δ>0 相交」和「Δ>0 两个不等实根」被当成两件事，
//   各写一遍 b*b-4*a*c；改一处另一处不会跟着动。
//   多前缀能力 makeLawSet 一直有（Array.isArray 那个分支），只是没人用上。
const LAW = makeLawSet(['conic_', 'eq_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

/** 查义原并算。查不到就抛 —— 不许兜底。
 *
 *  兜底最贵的代价是让「义原没接上」和「接上了但算错」变成同一件事。
 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 一、方程解析 ══════════ */

/**
 * 从题面里认出标准方程。
 *   中文题面写方程的变体不多：「x^2/25 + y^2/9 = 1」也可能写成「x²/25+y²/9=1」，
 *   或者「x^2/25+y^2/9=1（a>b>0）」。归一之后都是同一个形状。
 */
function parseConic(text) {
  const s = String(text)
    .replace(/²/g, '^2').replace(/（/g, '(').replace(/）/g, ')')
    .replace(/[，。？；]/g, ' ').replace(/\s+/g, '');

  // 椭圆 / 双曲线：x^2/A ± y^2/B = 1，两个方向都认。
  //   分母可以省略 —— 「x^2/4 + y^2 = 1」里的 y^2 就是 y^2/1，
  //   这种写法在题目里比写全还常见，不认的话整道联立题都进不来。
  let m = s.match(/x\^2(?:\/(\d+(?:\.\d+)?))?([+-])y\^2(?:\/(\d+(?:\.\d+)?))?=1/);
  if (m) return { type: m[2] === '+' ? 'ellipse' : 'hyperbola', first: 'x', A: m[1] ? Number(m[1]) : 1, B: m[3] ? Number(m[3]) : 1 };
  m = s.match(/y\^2(?:\/(\d+(?:\.\d+)?))?([+-])x\^2(?:\/(\d+(?:\.\d+)?))?=1/);
  if (m) return { type: m[2] === '+' ? 'ellipse' : 'hyperbola', first: 'y', A: m[1] ? Number(m[1]) : 1, B: m[3] ? Number(m[3]) : 1 };

  // 抛物线：y^2 = 2px / y^2 = 8x / x^2 = 2py
  m = s.match(/y\^2=(-?\d*(?:\.\d+)?)x/);
  if (m) return { type: 'parabola', axis: 'x', coef: m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : Number(m[1]) };
  m = s.match(/x\^2=(-?\d*(?:\.\d+)?)y/);
  if (m) return { type: 'parabola', axis: 'y', coef: m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : Number(m[1]) };

  return null;
}

/* ══════════ 一·五、只有量的关系，没有方程 ══════════
 *
 * 「虚轴长是实轴长的 √7 倍，求离心率」这类题，题面从头到尾不给方程。
 *   它给的是两个量的倍数关系，而每个量都是 a、b 的倍数：
 *     实轴长 = 2a，虚轴长 = 2b
 *   代进去就是 b = √7·a —— 参数比定了，形状就定了。
 *
 * 尺度和位置都不影响形状，所以设 a = 1 是无损的。
 *   这跟建系时「原点放在中心、实轴放在 x 轴」是同一个动作：
 *   归一不是偷懒，是承认形状只由比例决定。
 *
 * 归一之后比例直接变成 a²、b²，剩下的全交给 conicProps —— 那里已经有
 *   c² = a² ± b²、e = c/a、准线、渐近线，不需要再写第二套。
 */

/** 圆锥曲线的量 → 参数系数。k 是「这个量等于几倍的参数」。 */
const CONIC_QTY = {
  '实轴长':   { p: 'a', k: 2 },
  '虚轴长':   { p: 'b', k: 2 },
  '焦距':     { p: 'c', k: 2 },
  '长轴长':   { p: 'a', k: 2 },
  '短轴长':   { p: 'b', k: 2 },
  '实半轴长': { p: 'a', k: 1 },
  '虚半轴长': { p: 'b', k: 1 },
  '半焦距':   { p: 'c', k: 1 },
};

/** 「√7」「2√2」「√3/2」「3/2」「1.5」「3」→ 域里的数。认不出返回 null。 */
function parseScale(s) {
  const t = String(s).trim();
  let m = /^(\d+(?:\.\d+)?)?√(\d+)$/.exec(t);
  if (m) {
    const c = m[1] ? Number(m[1]) : 1;
    return mul(rat(F(c)), rad(Number(m[2])));
  }
  // √3/2 是 (√3)/2，不是 √(3/2) —— 中文题面里斜杠只切系数，不切根号里面。
  m = /^√(\d+)\/(\d+)$/.exec(t);
  if (m) return div(rad(Number(m[1])), rat(F(Number(m[2]))));
  m = /^(\d+)\/(\d+)$/.exec(t);
  if (m) return rat(F(Number(m[1]), Number(m[2])));
  if (/^\d+(?:\.\d+)?$/.test(t)) return rat(F(Number(t)));
  return null;
}

/** 从「A 是 B 的 k 倍」反推标准方程的两个分母。认不出返回 null。 */
export function conicFromScale(text) {
  const t = String(text).replace(/\s+/g, '').replace(/²/g, '^2');
  const type = /双曲线/.test(t) ? 'hyperbola' : /椭圆/.test(t) ? 'ellipse' : null;
  if (!type) return null;

  // 题面里出现的量按位置排：先出现的被描述，后出现的作基准。
  const hits = [];
  for (const name of Object.keys(CONIC_QTY)) {
    let i = t.indexOf(name);
    while (i >= 0) { hits.push({ name, i }); i = t.indexOf(name, i + 1); }
  }
  hits.sort((a, b) => a.i - b.i);
  if (hits.length < 2) return null;

  const [X, Y] = hits;
  const qx = CONIC_QTY[X.name], qy = CONIC_QTY[Y.name];
  if (qx.p === qy.p) return null;   // 同一个参数自比，没有信息

  // 倍数写在两个量之后：「…的 √7 倍」。
  //   带根号的分式要排在纯根号前面 —— 「√3/2」如果先被 √\d+ 吃掉，
  //   剩下的「/2倍」就接不上「倍」这个字，整句认不出来。
  const mk = /的(√\d+\/\d+|\d+√\d+|\d+\/\d+|√\d+|\d+(?:\.\d+)?)倍/.exec(t.slice(Y.i + Y.name.length));
  if (!mk) return null;
  const k = parseScale(mk[1]);
  if (!k) return null;

  // kx·pX = k·ky·pY  →  pX/pY = k·ky/kx
  const ratio = div(mul(k, rat(F(qy.k))), rat(F(qx.k)));
  const sq = v => mul(v, v);
  const t2 = sq(ratio);       // (pX/pY)²
  const ONE = rat(F(1));

  // 设 a² = 1，解 b²。三条关系 × 两种曲线，一共六种，都是同一件事的代入。
  const pair = [qx.p, qy.p].sort().join('');
  let B;
  if (pair === 'ab') {
    // b/a = ratio → b² = ratio²
    B = qx.p === 'b' ? t2 : div(ONE, t2);
  } else if (pair === 'ac') {
    // c/a = ratio → c² = ratio²（a²=1）
    //   双曲线 c²=a²+b² → b² = ratio²-1；椭圆 c²=a²-b² → b² = 1-ratio²
    B = type === 'hyperbola' ? sub(t2, ONE) : sub(ONE, t2);
  } else {
    // c/b = ratio → c² = ratio²·b²
    //   双曲线 ratio²b² = 1+b² → b² = 1/(ratio²-1)
    //   椭圆   ratio²b² = 1-b² → b² = 1/(ratio²+1)
    B = div(ONE, type === 'hyperbola' ? sub(t2, ONE) : add(t2, ONE));
  }
  if (isZero(B) || isNeg(B)) return null;   // 参数比自相矛盾

  return { type, first: 'x', A: 1, B: approx(B), b2exact: fstr(B), ratio: fstr(ratio) };
}

/* ══════════ 二、由 a、b 推出全部性质 ══════════ */

function conicProps(c) {
  if (c.type === 'parabola') {
    // y² = 2px，所以 2p = coef，p = coef/2 —— 这个除法在义原里。
    //   焦点在 (p/2, 0)、准线 x = -p/2，那两个 /2 是坐标派生，留在这一层。
    const p = calc('conic_parabola_p', { coef: c.coef });
    const onX = c.axis === 'x';
    return {
      type: 'parabola',
      p,
      focus: onX ? `(${fmtNum(p)}, 0)` : `(0, ${fmtNum(p)})`,
      directrix: onX ? `x = ${fmtNum(-p)}` : `y = ${fmtNum(-p)}`,
      vertex: '(0, 0)',
      axisLine: onX ? 'x 轴' : 'y 轴',
      e: 1,
    };
  }

  // 椭圆：a² 是大的那个分母；双曲线：a² 是带正号的那一项
  let a2, b2, onX;
  if (c.type === 'ellipse') {
    // 分母大的那个轴是长轴，焦点就在那个轴上
    if (c.first === 'x') { onX = c.A >= c.B; }
    else { onX = c.B >= c.A; }
    a2 = Math.max(c.A, c.B);
    b2 = Math.min(c.A, c.B);
  } else {
    // 双曲线：正号那一项是实轴，a² 就是它的分母
    if (c.first === 'x') { onX = true; a2 = c.A; b2 = c.B; }
    else { onX = false; a2 = c.A; b2 = c.B; }
  }

  // 半轴长是分母开方 —— 这是定义，不是公式，Math.sqrt 留在这一层。
  const a = Math.sqrt(a2), b = Math.sqrt(b2);
  // c 的两条公式差一个符号，那个符号就是「焦点在图形里面还是外面」，
  //   所以分成两条义原，而不是一条带符号参数的。a<b 的椭圆会抛 assume 错。
  let c2, cc;
  try {
    // 义原同时给 c² 和 c：c² 精确（分母相减，整数不丢），c 要开方。
    //   原来这里只取 c 再平方回来，双曲线 a2=4,b2=5 就得到 5.000000000000001。
    ({ c2, c: cc } = c.type === 'ellipse'
      ? calc('conic_c_ellipse', { a2, b2 })
      : calc('conic_c_hyperbola', { a2, b2 }));
  } catch { return null; }
  const e = calc('conic_eccentricity', { c: cc, a });

  const axisWord = onX ? 'x' : 'y';
  const other = onX ? 'y' : 'x';

  const out = {
    type: c.type, a, b, c: cc, e, onX,
    a2, b2, c2,
    focus: onX ? `(±${fmtNum(cc)}, 0)` : `(0, ±${fmtNum(cc)})`,
    directrix: onX ? `x = ±${fmtNum(calc('conic_directrix', { a2, c: cc }))}`
                   : `y = ±${fmtNum(calc('conic_directrix', { a2, c: cc }))}`,
    vertex: onX ? `(±${fmtNum(a)}, 0)` : `(0, ±${fmtNum(a)})`,
    axisLine: `${axisWord} 轴`,
  };
  if (c.type === 'ellipse') {
    out.majorAxis = 2 * a;
    out.minorAxis = 2 * b;
  } else {
    // 渐近线只有双曲线有。椭圆是闭合曲线，没有「趋近但不碰到」的直线。
    // 系数是分数时加括号 —— 「±4/3x」会被读成「±4/(3x)」，差一个量级。
    // 实轴在 x 轴时斜率是 b/a，在 y 轴时倒过来 —— 那个倒置不是公式的一部分，
    //   是「哪条轴是实轴」这个识别结果，所以义原只给 b/a，倒过来在这里做。
    const k = onX ? calc('conic_asymptote_k', { a, b })
                  : calc('conic_asymptote_k', { a: b, b: a });
    const ks = fmtNum(k);
    out.asymptote = onX ? `y = ±${/\//.test(ks) ? `(${ks})` : ks}x`
                        : `y = ±${/\//.test(ks) ? `(${ks})` : ks}x`;
  }
  return out;
}

/* ══════════ 二·五、直线与曲线联立 ══════════ */

/** 从题面抠直线。认 y = kx + m、y = m（水平）、x = c（竖直）。
 *  竖直线的斜率不存在，弦长公式要换成对 y 用，先不做 —— 但要说清楚是「没做」而不是「认不出」。
 */
function parseLine(text) {
  const s = String(text).replace(/\s+/g, '').replace(/²/g, '^2').replace(/[，。？；]/g, ',');
  // y = x/2、y = 3x/4、y = -x/3 —— 斜率写成分数，这是题目里极常见的一种。
  //   不认的话「双曲线与直线 y=x/2」会退到下一个分支，被认成 y = x（斜率 1），
  //   然后算出一个数学上没错、但和题目无关的答案 —— 这种错最危险，因为它不报错。
  const mf = /y[=＝](-?\d*\.?\d*)\*?x\/(\d+\.?\d*)/.exec(s);
  if (mf) {
    const num = mf[1] === '' || mf[1] === '+' ? 1 : mf[1] === '-' ? -1 : Number(mf[1]);
    const den = Number(mf[2]);
    if (isFinite(num) && isFinite(den) && den !== 0) return { k: num / den, m: 0, vertical: false };
  }
  // 必须排在「y = kx」前面：y=x 的正则会先吃掉 y=x/2 里的 y=x 部分，
  //   后面再判就永远走不到 —— 这不是正则写法问题，是分支顺序问题。
  let m = /y[=＝](-?\d*\.?\d*)\*?x([+-]\d+\.?\d*)?/.exec(s);
  if (m) {
    const k = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
    const b = m[2] ? Number(m[2]) : 0;
    if (isFinite(k) && isFinite(b)) return { k, m: b, vertical: false };
  }
  // y = m：水平线，k = 0
  m = /y[=＝](-?\d+\.?\d*)(?![\d^x])/.exec(s);
  if (m) return { k: 0, m: Number(m[1]), vertical: false };
  // x = c：竖直线
  //   原来要求 x= 前面是开头或逗号，但题面最常见的是「直线x=1与椭圆…」——
  //   x 前面是「线」字，两个条件都不满足，整条直线认不出来，
  //   于是这题退到 conicProps 去答「这个椭圆的 a、b、c 是多少」，答非所问。
  //   放宽成「前面不是字母数字」：既挡得住 yx=1 这种，也放得过「直线x=1」。
  m = /(?:^|[^a-zA-Z0-9^])x[=＝](-?\d+\.?\d*)(?![\d^])/.exec(s);
  if (m) return { vertical: true, c: Number(m[1]) };
  return null;
}

/** 直线与圆锥曲线联立：判别式定位置关系，韦达定理算弦长。
 *
 *  联立这一步没有「另一种做法」—— 代进去、整理成一元二次、看判别式，三块曲线都一样。
 *  差别只在整理出来的系数：
 *    椭圆   x²/A + y²/B = 1  →  (B + Ak²)x² + 2Akm·x + A(m² - B) = 0
 *    双曲线 x²/A - y²/B = 1  →  (B - Ak²)x² - 2Akm·x - A(m² + B) = 0
 *    抛物线 y² = cx         →  k²x² + (2km - c)x + m² = 0
 *  这三条不是三套公式，是同一个「代入 → 整理」在三处的结果。所以这里也只写一遍代入。
 */
function lineConic(text) {
  const s = String(text).replace(/\s+/g, '').replace(/²/g, '^2');
  if (!/直线|相交|相切|相离|弦|交点|位置关系|联立/.test(text)) return null;
  const line = parseLine(text);
  const c = parseConic(text);
  if (!line || !c) return null;
  if (line.vertical) {
    // 竖直线斜率不存在，弦长公式 sqrt(1+k²)|x1-x2| 用不了。
    //   但这不是「另一套做法」：代入 x=c 之后剩下的是 y 的一元二次，弦长就是 |y1-y2|
    //   （k→∞ 时 sqrt(1+1/k²)→1，本来就是同一个公式的极限）。
    //   所以照旧走义原，不手写 —— 手写就是「计算层长在外面」。
    const isPara = c.type === 'parabola';
    if (isPara && c.axis === 'y') {
      return { ok: false, kind: '缺条件',
        reason: 'x = c 与 x² = cf·y 只交于一点 —— 竖直线沿着开口方向穿过，没有弦' };
    }
    const vid = isPara ? 'conic_vertical_parabola' : 'conic_vertical';
    const L_V = lawOf(vid);
    if (!L_V) {
      return { ok: false, kind: 'not_implemented',
        reason: `义原库里缺「${isPara ? '竖直线与抛物线联立' : '竖直线与有心圆锥曲线联立'}」这条法则` };
    }
    const sgn = c.type === 'ellipse' ? 1 : -1;
    const y2 = isPara
      ? calcLaw(L_V, { cf: c.coef, c: line.c }).y2
      : calcLaw(L_V, { A: c.A, B: c.B, c: line.c, s: sgn }).y2;
    const dnV = v => (v === 1 ? '' : `/${v}`);
    const curveTxtV = isPara
      ? `抛物线 y² = ${c.coef}x`
      : `${c.type === 'ellipse' ? '椭圆' : '双曲线'} x²${dnV(c.A)} ${c.type === 'ellipse' ? '+' : '-'} y²${dnV(c.B)} = 1`;
    const subTxtV = `把 x = ${line.c} 代入 ${curveTxtV}`;
    const whyV = lawWhy(vid);
    const tolV = 1e-9;
    const y2Txt = Math.round(y2 * 1e6) / 1e6;
    if (y2 < -tolV) {
      return { ok: true, kind: '直线与圆锥曲线', position: '相离',
        text: `${subTxtV}，得 y² = ${y2Txt} < 0，没有实交点 —— 相离`
          + (whyV ? `（依据：${whyV}）` : '') };
    }
    if (Math.abs(y2) <= tolV) {
      return { ok: true, kind: '直线与圆锥曲线', position: '相切',
        text: `${subTxtV}，得 y² = 0，两个交点重合 —— 相切于 (${line.c}, 0)`
          + (whyV ? `（依据：${whyV}）` : '') };
    }
    if (/弦长|弦\b|求\s*\|?\s*AB/.test(text)) {
      const whyC = lawWhy('conic_chord');
      return { ok: true, kind: '直线与圆锥曲线', position: '相交于两点',
        chord: 2 * Math.sqrt(y2),
        text: `${subTxtV}，得 y² = ${y2Txt}，所以 y = ±${exactStr(Math.sqrt(y2))}。`
          + `弦长 |AB| = |y1 - y2| = ${exactStr(2 * Math.sqrt(y2))}`
          + (whyC ? `（依据：${whyC}${whyV ? '；' + whyV : ''}）` : (whyV ? `（依据：${whyV}）` : '')) };
    }
    return { ok: true, kind: '直线与圆锥曲线', position: '相交于两点',
      text: `${subTxtV}，得 y² = ${y2Txt} > 0，有两个交点 —— 相交`
        + (whyV ? `（依据：${whyV}）` : '') };
  }

  const L_INT = lawOf('conic_intersect'), L_POS = lawOf('conic_position'), L_CHORD = lawOf('conic_chord');
  const miss = [];
  if (!L_INT) miss.push('直线与圆锥曲线联立');
  if (!L_POS) miss.push('直线与圆锥曲线的位置关系');
  if (!L_CHORD) miss.push('弦长公式');
  if (miss.length) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺这几条解析几何法则：${miss.join('、')}。联立和弦长都算不出来` };
  }

  const k = line.k, mm = line.m;
  const lineTxt = k === 0 ? `y = ${mm}` : `y = ${k === 1 ? '' : k === -1 ? '-' : k}x${mm > 0 ? '+' + mm : mm < 0 ? String(mm) : ''}`;
  // 联立后的一元二次方程：qa·x² + qb·x + qc = 0
  let qa, qb, qc, curveTxt, subTxt;
  if (c.type === 'parabola') {
    const cf = c.coef;   // y² = cf·x 里的 cf
    if (c.axis === 'x') {
      qa = k * k; qb = 2 * k * mm - cf; qc = mm * mm;
      curveTxt = `抛物线 y² = ${cf}x`;
      subTxt = `把 ${lineTxt} 代入 y² = ${cf}x`;
    } else {
      // x² = cf·y，代入 y = kx+m → x² - cf·k·x - cf·m = 0
      qa = 1; qb = -cf * k; qc = -cf * mm;
      curveTxt = `抛物线 x² = ${cf}y`;
      subTxt = `把 ${lineTxt} 代入 x² = ${cf}y`;
    }
  } else {
    const A = c.A, B = c.B;   // A = a²，B = b²
    const name = c.type === 'ellipse' ? '椭圆' : '双曲线';
    const dn = v => (v === 1 ? '' : `/${v}`);
    curveTxt = `${name} x²${dn(A)} ${c.type === 'ellipse' ? '+' : '-'} y²${dn(B)} = 1`;
    subTxt = `把 ${lineTxt} 代入 ${curveTxt}`;
    if (c.type === 'ellipse') {
      qa = B + A * k * k; qb = 2 * A * k * mm; qc = A * (mm * mm - B);
    } else {
      qa = B - A * k * k; qb = -2 * A * k * mm; qc = -A * (mm * mm + B);
    }
  }

  const delta = qb * qb - 4 * qa * qc;
  const dTol = Math.abs(delta) < 1e-9 ? 0 : delta;

  // 印方程时不印系数 0 的项、不印 /1 的分母 —— 「5x² + 8x + 0 = 0」「y²/1」都是噪音
  const terms = [];
  if (qa !== 0) terms.push(`${qa === 1 ? '' : qa === -1 ? '-' : qa}x²`);
  if (qb !== 0) terms.push(`${qb > 0 ? '+' : '-'} ${Math.abs(qb) === 1 ? '' : Math.abs(qb)}x`);
  if (qc !== 0) terms.push(`${qc > 0 ? '+' : '-'} ${Math.abs(qc)}`);
  // 首项是负号时不能留「- 4x」这种空格 —— 减号是符号位，不是运算符
  const eqTxt = `${terms.join(' ').replace(/^([+-]) /, '$1')} = 0`;

  // 二次项系数为 0：方程退化成一次，只有一个交点。
  //   这不是相切 —— 相切是两个交点重合，退化是本来就只有一条解。
  //   还要再分一层：如果一次项系数也是 0，方程变成「常数 = 0」，
  //   那是直线平行于渐近线且不在曲线上 —— 零个交点，不是零个以外的数。
  //   第一版没分这一层，把 y = x/2 与 x²/4 - y² = 1 报成「一个交点」，
  //   而那条直线是渐近线，和双曲线一个交点都没有。
  if (qa === 0) {
    const why = lawWhy('conic_intersect');
    if (qb === 0) {
      const onCurve = qc === 0;
      return {
        ok: true, kind: '直线与圆锥曲线',
        position: onCurve ? '整条直线都在曲线上' : '无交点（直线平行于渐近线）',
        text: `${subTxt}，得 ${eqTxt}。二次项和一次项系数都是 0，方程退化成「常数 = 0」，`
          + (onCurve
            ? '这个等式恒成立，说明整条直线都落在曲线上'
            : '这个等式不成立，说明直线和曲线没有交点 —— 它是渐近线（或平行于对称轴且不含顶点）')
          + (why ? `（依据：${why}）` : ''),
      };
    }
    return {
      ok: true, kind: '直线与圆锥曲线', position: '退化成一个交点',
      text: `${subTxt}，得 ${eqTxt}。二次项系数是 0，方程退化成一次方程，`
        + `所以只有一个交点。这不叫相切 —— 相切是「两个交点重合」，这里是「本来就只有一条解」，`
        + `图形上是直线平行于渐近线（或对称轴）`
        + (why ? `（依据：${why}）` : ''),
    };
  }

  const pos = dTol > 0 ? '相交于两点' : dTol === 0 ? '相切' : '相离';
  const whyPos = lawWhy('conic_position');
  // 位置关系不是另一套判定 —— 它就是「判别式与实根个数」在几何上的说法。
  //   Δ>0 两个不等实根 ⇔ 两个交点，Δ=0 两个等根 ⇔ 相切，Δ<0 无实根 ⇔ 相离。
  //   以前这里自己算 delta、自己判 pos，跟解不等式那边各算各的；
  //   现在报依据时把两条都报出来，读者能看见它们其实是同一件事。
  const whyDisc = lawWhy('eq_discriminant');
  // qb 是负数时必须套括号：印成「-2²」会被读成 -(2²) = -4，而实际是 (-2)² = 4
  const deltaTxt = `Δ = ${qb < 0 ? `(${qb})` : qb}² - 4×(${qa})×(${qc}) = ${Math.round(delta * 1e6) / 1e6}`;
  const base = `${subTxt}，得 ${eqTxt}。${deltaTxt}${dTol > 0 ? ' > 0' : dTol === 0 ? ' = 0' : ' < 0'}，所以${pos}`
    + (whyDisc ? `（依据：${whyDisc}${whyPos ? '；' + whyPos : ''}）` : (whyPos ? `（依据：${whyPos}）` : ''));

  // 只有相交才问弦长 —— 相切时弦长是 0，相离时没有弦
  if (/弦长|弦\b|求\s*\|?\s*AB/.test(text) && dTol > 0) {
    const chord = Math.sqrt(1 + k * k) * Math.sqrt(dTol) / Math.abs(qa);
    const whyC = lawWhy('conic_chord');
    return {
      ok: true, kind: '直线与圆锥曲线', position: pos, delta: dTol, chord,
      text: `${base}。弦长 |AB| = sqrt(1 + k²)·sqrt(Δ)/|a| = sqrt(1 + ${k * k})·sqrt(${Math.round(dTol * 1e6) / 1e6})/${Math.abs(qa)}`
        + ` = ${exactStr(chord)}`
        + (whyC ? `（依据：${whyC}）` : ''),
    };
  }
  if (/弦长|求\s*\|?\s*AB/.test(text) && dTol <= 0) {
    return { ok: false, kind: '缺条件',
      reason: `联立后 ${deltaTxt}，${pos} —— 没有两个交点，就没有弦，弦长无从算起。`
        + (/相交/.test(text) ? '题面说「相交」，但代入后判别式是负的，这条直线和曲线并不相交' : '') };
  }

  return { ok: true, kind: '直线与圆锥曲线', position: pos, delta: dTol,
    // base 里已经带了依据，这里不再拼一次。
    text: base };
}

/* ══════════ 三、入口 ══════════ */

/** 一条路由：when 是粗筛（可省），run 是精判 + 执行，返回 null 表示「我不接」。
 *
 *  when 只是省算力，不是判据 —— 真正决定接不接的是 run 返回什么。
 *  所以 when 写宽了不出错，只会慢一点；写窄了才会漏题。
 *  没有 when 的路由每条都试，和原来「直接调」完全等价。
 */
const CONIC_ROUTES = [
  // 联立必须在 conicProps 前面 —— 它的题面里同时有「直线」和曲线方程，
  //   落到 conicProps 那条路上会去答「这个椭圆的离心率是多少」，答非所问。
  //   这句话原来是注释，现在顺序本身就是数据：数组顺序 = 优先级。
  { id: 'line_conic', label: '直线与圆锥曲线联立', run: lineConic },
  // when 里必须带「中点」两个字，不能只认「为中点」——
  //   最常见的写法是「弦AB的中点为(1,1)」，中间隔了一个「的」，
  //   「为中点」匹配不上。2026-11-18 用 collect-all 探针扫出来的：
  //   这条题原来一路落到 conic_props 去答离心率，答非所问，而且没人发现，
  //   因为它报 ok:true。when 宽一点不出错（midpointChord 内部还要 parseConic
  //   + 抠坐标，接不住会返回 null 继续试），when 窄了才漏题。
  { id: 'midpoint_chord', label: '中点弦', when: /中点弦|点差法|中点的弦|中点/, run: midpointChord },
  { id: 'conic_props', label: '圆锥曲线性质', run: conicPropsRoute },
];

export function askConic(raw) {
  const text = String(raw).trim();
  for (const r of CONIC_ROUTES) {
    if (r.when && !r.when.test(text)) continue;
    const out = r.run(text);
    if (out) return out;
  }
  return null;
}

/** 中点弦（点差法）。
 *
 *  从 askConic 里抽出来的 —— 原来它是一段 inline 的 if 块，准入条件和执行混在一起。
 *  抽出来之后，准入条件（「中点弦/点差法」这类词）进了路由表，这里只管执行。
 *  返回 null 表示「这题我接不了」，交给后面的路由 —— 现在这条永远返回结果，
 *  但签名统一了，以后加路由不用改这里。
 */
function midpointChord(text) {
  const cc = parseConic(text);
  if (!cc) {
    return { ok: false, kind: '缺条件',
      reason: '中点弦要先给曲线方程 —— 点差法用的是「两个交点都在曲线上」，没有方程就没有能相减的两式' };
  }
  // 中点坐标：取题面里第一个 (x, y)。题面通常写成 M(1,1) 或「以(1,1)为中点」。
  const pt = /[（(]\s*(-?\d+\.?\d*)\s*[,，]\s*(-?\d+\.?\d*)\s*[）)]/.exec(text);
  if (!pt) {
    return { ok: false, kind: '缺条件',
      reason: '要点名中点坐标，写成 M(1,1) 这种形式 —— 点差法解出来的斜率就是中点坐标的函数，没有中点就没有斜率' };
  }
  const x0 = Number(pt[1]), y0 = Number(pt[2]);
  const isPara = cc.type === 'parabola';
  const midId = isPara ? 'conic_midpoint_chord_parabola' : 'conic_midpoint_chord';
  const L_M = lawOf(midId);
  if (!L_M) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺「${isPara ? '中点弦（抛物线）' : '中点弦（椭圆与双曲线）'}」这条法则` };
  }
  if (isPara && y0 === 0) {
    return { ok: false, kind: '缺条件',
      reason: '中点在对称轴（y0 = 0）上时斜率不存在 —— 过顶点的那条竖直线和抛物线只有一个交点，不构成弦' };
  }
  if (!isPara && y0 === 0) {
    return { ok: false, kind: '缺条件',
      reason: '中点在 x 轴上（y0 = 0）时斜率不存在 —— 那条弦是竖直的，点差法给出的式子分母为 0' };
  }
  const sgn = cc.type === 'ellipse' ? 1 : -1;
  const k = isPara
    ? calcLaw(L_M, { cf: cc.coef, y0 }).k
    : calcLaw(L_M, { A: cc.A, B: cc.B, x0, y0, s: sgn }).k;
  const whyM = lawWhy(midId);
  const dnM = v => (v === 1 ? '' : `/${v}`);
  const curveTxtM = isPara
    ? `抛物线 y² = ${cc.coef}x`
    : `${cc.type === 'ellipse' ? '椭圆' : '双曲线'} x²${dnM(cc.A)} ${cc.type === 'ellipse' ? '+' : '-'} y²${dnM(cc.B)} = 1`;
  const ss = cc.type === 'ellipse' ? '+' : '-';
  // y - y0 = k(x - x0)  →  y = kx + (y0 - k*x0)
  const b = y0 - k * x0;
  const kTxt = k === 0 ? '' : `${fmtNum(k)}x`;
  const bTxt = b === 0 ? '' : `${b > 0 ? (kTxt ? '+' : '') : '-'}${fmtNum(Math.abs(b))}`;
  const lineTxtM = `y = ${kTxt}${bTxt}` || 'y = 0';
  const diffTxt = isPara
    ? `y1² = ${cc.coef}x1，y2² = ${cc.coef}x2，两式相减得 (y1-y2)(y1+y2) = ${cc.coef}(x1-x2)`
    : `x1²${dnM(cc.A)} ${ss} y1²${dnM(cc.B)} = 1，x2²${dnM(cc.A)} ${ss} y2²${dnM(cc.B)} = 1，两式相减得 (x1-x2)(x1+x2)${dnM(cc.A)} ${ss} (y1-y2)(y1+y2)${dnM(cc.B)} = 0`;
  return { ok: true, kind: '中点弦', slope: k,
    text: `${curveTxtM}，中点是 (${x0}, ${y0})。点差法：设两端点，${diffTxt}。`
      + `代入 x1+x2 = ${2 * x0}、y1+y2 = ${2 * y0}，得斜率 k = ${fmtNum(k)}。`
      + `所以弦所在直线：${lineTxtM}`
      + (whyM ? `（依据：${whyM}）` : '') };
}

/** 圆锥曲线性质：认出方程（或量的比例），按问的关键词给对应性质。
 *
 *  这一层是「解析 + 选属性」，原来也 inline 在 askConic 里。
 *  选属性那一段（离心率 / 渐近线 / 准线 / 焦点 / 顶点 / 轴）下一步会再拆成表，
 *  先只把它整体搬出来，保证行为零变化。
 */
/** 圆锥曲线「问哪一条性质」的表。顺序 = 优先级。
 *
 *  为什么单独抽出来：这一层管的是「哪种问法对应哪个量」，属于调度不属于计算 ——
 *  离心率怎么算在 conicProps 里，问「离心率」该给什么在表里。
 *  拆开之后，加一种问法 = 表里加一行，不用动 conicPropsRoute 的分支。
 *
 *  kw / unless / only 三个字段：
 *    kw     命中这个词就问这条
 *    unless 互斥词。「求焦点和准线」同时命中两条，抛物线那族要判「只有焦点」才答焦点 ——
 *           原来写成 /焦点/.test && !/准线/.test，现在拆成两个字段。
 *    only   只对这一类曲线成立（长轴短轴只有椭圆有）。不满足就跳过，落到后面的默认全套。
 */
const PROPS_PARABOLA = [
  { id: 'e', kw: /离心率/,
    get: (p, t, head) => ({ ...head, text: 'e = 1', value: 1 }) },
  { id: 'focus', kw: /焦点/, unless: /准线/,
    get: (p, t, head) => ({ ...head, text: `焦点 ${p.focus}`, value: p.focus }) },
  { id: 'directrix', kw: /准线/, unless: /焦点/,
    get: (p, t, head) => ({ ...head, text: `准线 ${p.directrix}`, value: p.directrix }) },
];

const PROPS_CENTERED = [
  { id: 'e', kw: /离心率/,
    get: (p, t, head) => {
      // c/a 和 e 化简后常常是同一个分数，写两遍是噪音。
      //   a = 1 时也不写「/1」—— 分母是 1 的分数不是分数，是这个数本身。
      const ca = p.a === 1 ? fmtNum(p.c) : `${fmtNum(p.c)}/${fmtNum(p.a)}`, es = fmtNum(p.e);
      return { ...head, text: ca === es ? `e = ${es}` : `e = c/a = ${ca} = ${es}`, value: p.e };
    } },
  { id: 'asymptote', kw: /渐近线/,
    get: (p, t, head) => (p.asymptote
      ? { ...head, text: `渐近线 ${p.asymptote}`, value: p.asymptote }
      : { ...head, ok: false, reason: '椭圆没有渐近线 —— 它是闭合曲线，不存在「无限接近但不碰到」的直线' }) },
  { id: 'directrix', kw: /准线/,
    get: (p, t, head) => ({ ...head, text: `准线 ${p.directrix}`, value: p.directrix }) },
  { id: 'focus', kw: /焦点/,
    get: (p, t, head) => ({ ...head, text: `焦点 ${p.focus}，c = ${fmtNum(p.c)}`, value: p.focus }) },
  { id: 'vertex', kw: /顶点/,
    get: (p, t, head) => ({ ...head, text: `顶点 ${p.vertex}`, value: p.vertex }) },
  { id: 'axes', kw: /长轴|短轴/, only: 'ellipse',
    get: (p, t, head) => ({ ...head, text: `长轴长 ${fmtNum(p.majorAxis)}，短轴长 ${fmtNum(p.minorAxis)}`,
                            value: p.majorAxis }) },
];

function conicPropsRoute(text) {
  let c = parseConic(text);
  let fromScale = null;
  if (!c) {
    // 没有方程，但给了量的关系 —— 「虚轴长是实轴长的 √7 倍」。
    //   这条路的终点和标准方程那条完全一样，都是 conicProps：
    //   方程直接给 a²、b²，比例要先归一才得到 a²、b²。
    //   以前只认方程，于是这类题在第一步就报「没认出标准方程」——
    //   它说的没错，只是这题本来就不该有方程。
    const s = conicFromScale(text);
    if (s) { c = s; fromScale = s; }
  }
  if (!c) {
    return { ok: false,
      reason: '没认出标准方程，也没认出量的倍数关系。方程要写成 x^2/a^2 + y^2/b^2 = 1 这种形式；只有关系的话要写成「虚轴长是实轴长的 √7 倍」这种形式' };
  }
  const p = conicProps(c);
  if (!p) return { ok: false, reason: '这个方程不是圆锥曲线（椭圆的 a 要大于 b）' };

  const name = p.type === 'ellipse' ? '椭圆' : p.type === 'hyperbola' ? '双曲线' : '抛物线';
  const head = { ok: true, kind: name, ...p, curve: name };
  if (fromScale) {
    // 把「为什么能算」写出来：题面只给比例，比例怎么变成分母，这一步不能藏。
    //   分母是分数时要加括号 —— 「y^2/3/4」会被读成 (y^2/3)/4，差一个平方。
    const b2s = /\//.test(fromScale.b2exact) ? `(${fromScale.b2exact})` : fromScale.b2exact;
    const sign = fromScale.type === 'hyperbola' ? '-' : '+';
    head.derived = `题面没给方程，给的是比例 ${fromScale.ratio}。`
      + `设 a = 1（尺度和位置不影响形状），得 a² = 1、b² = ${fromScale.b2exact}，`
      + `即 x^2/1 ${sign} y^2/${b2s} = 1。`;
  }

  // 问哪一条 —— 表里顺序就是优先级。
  //   原来是七个 if 竖着排，谁先谁后是隐式知识：「求焦点和准线」先命中准线，
  //   就只答准线，不答焦点。那个行为是调过的，表里顺序原样保留。
  //   抛物线是另一族问法（没有渐近线、没有 a/b/c 那套），单开一张表。
  const table = p.type === 'parabola' ? PROPS_PARABOLA : PROPS_CENTERED;
  for (const r of table) {
    if (!r.kw.test(text)) continue;
    if (r.unless && r.unless.test(text)) continue;
    if (r.only && p.type !== r.only) continue;
    return r.get(p, text, head);
  }

  // 没问具体哪一条：把这一族曲线的全套性质一起给出来。
  //   解析几何题常常一句「求该椭圆的离心率和焦点」，问法很宽，默认给全套最省事。
  if (p.type === 'parabola') {
    return { ...head, text: `焦点 ${p.focus}，准线 ${p.directrix}`, value: p.focus };
  }
  const bits = [`a = ${fmtNum(p.a)}`, `b = ${fmtNum(p.b)}`, `c = ${fmtNum(p.c)}`,
                `e = ${fmtNum(p.e)}`, `焦点 ${p.focus}`];
  if (p.asymptote) bits.push(`渐近线 ${p.asymptote}`);
  return { ...head, text: bits.join('，'), value: p.e };
}


export const CONCEPTS = ['椭圆', '双曲线', '抛物线', '离心率', '焦点', '准线', '渐近线'];

/* ══════════ probeAll：观察用，不是产品路径 ══════════
 *
 * 圆锥曲线 已经是表驱动的，这里直接把整张表跑一遍，不短路。
 *   askConic 遇到第一个非 null 就返回，probeAll 要的是「每条都给出什么」。
 *
 * 零行为变化：askConic 一个字没动。
 */
export function probeAll(raw) {
  const text = String(raw).trim();
  const out = [];
  for (const r of CONIC_ROUTES) {
    // gated 记的是「真实调度里这条会不会被准入正则放行」。
    //   gated=false 时 still 不跑 run —— run 里的兜底会让它必接，
    //   跑了只会得到一句「认出是 XX 但参数没给全」，对观察没帮助。
    const gated = !(r.when && !r.when.test(text));
    if (!gated) { out.push({ id: r.id, gated: false, r: null }); continue; }
    let got;
    try { got = r.run(text); }
    catch (e) { got = { ok: false, kind: 'throw', reason: String(e && e.message || e) }; }
    out.push({ id: r.id, gated: true, r: got });
  }
  return out;
}
