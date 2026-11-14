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

/* ══════════ 二、由 a、b 推出全部性质 ══════════ */

function conicProps(c) {
  if (c.type === 'parabola') {
    // y² = 2px，所以 2p = coef，p = coef/2。焦点在 (p/2, 0)，准线 x = -p/2。
    const p = c.coef / 2;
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

  const a = Math.sqrt(a2), b = Math.sqrt(b2);
  const c2 = c.type === 'ellipse' ? a2 - b2 : a2 + b2;
  if (c2 < 0) return null;
  const cc = Math.sqrt(c2);
  const e = cc / a;

  const axisWord = onX ? 'x' : 'y';
  const other = onX ? 'y' : 'x';

  const out = {
    type: c.type, a, b, c: cc, e, onX,
    a2, b2, c2,
    focus: onX ? `(±${fmtNum(cc)}, 0)` : `(0, ±${fmtNum(cc)})`,
    directrix: onX ? `x = ±${fmtNum(a2 / cc)}` : `y = ±${fmtNum(a2 / cc)}`,
    vertex: onX ? `(±${fmtNum(a)}, 0)` : `(0, ±${fmtNum(a)})`,
    axisLine: `${axisWord} 轴`,
  };
  if (c.type === 'ellipse') {
    out.majorAxis = 2 * a;
    out.minorAxis = 2 * b;
  } else {
    // 渐近线只有双曲线有。椭圆是闭合曲线，没有「趋近但不碰到」的直线。
    // 系数是分数时加括号 —— 「±4/3x」会被读成「±4/(3x)」，差一个量级。
    const k = onX ? b / a : a / b;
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
  m = /(?:^|,)x[=＝](-?\d+\.?\d*)(?![\d^])/.exec(s);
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
    return { ok: false, kind: 'not_implemented',
      reason: '竖直线（x = c）与曲线的联立还没做 —— 它斜率不存在，弦长公式要换成对 y 用。'
        + '目前能做的是 y = kx + m 形式的直线' };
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

export function askConic(raw) {
  const text = String(raw).trim();

  // 联立放在最前面 —— 它的题面里同时有「直线」和曲线方程，
  //   落到下面 conicProps 那条路上会去答「这个椭圆的离心率是多少」，答非所问。
  const lc = lineConic(text);
  if (lc) return lc;

  // 中点弦（点差法）是另一套做法，还没写
  if (/中点弦|点差法/.test(text)) {
    return { ok: false, kind: 'not_implemented',
      reason: '中点弦（点差法）还没做。目前能做的是直线与曲线联立、判别式判位置关系、弦长' };
  }
  const c = parseConic(text);
  if (!c) {
    return { ok: false,
      reason: '没认出标准方程。要写成 x^2/a^2 + y^2/b^2 = 1、x^2/a^2 - y^2/b^2 = 1 或 y^2 = 2px 这样的形式' };
  }
  const p = conicProps(c);
  if (!p) return { ok: false, reason: '这个方程不是圆锥曲线（椭圆的 a 要大于 b）' };

  const name = p.type === 'ellipse' ? '椭圆' : p.type === 'hyperbola' ? '双曲线' : '抛物线';
  const head = { ok: true, kind: name, ...p, curve: name };

  if (p.type === 'parabola') {
    if (/离心率/.test(text)) return { ...head, text: `e = 1`, value: 1 };
    if (/焦点/.test(text) && !/准线/.test(text)) return { ...head, text: `焦点 ${p.focus}`, value: p.focus };
    if (/准线/.test(text) && !/焦点/.test(text)) return { ...head, text: `准线 ${p.directrix}`, value: p.directrix };
    return { ...head, text: `焦点 ${p.focus}，准线 ${p.directrix}`, value: p.focus };
  }

  if (/离心率/.test(text)) {
    // c/a 和 e 化简后常常是同一个分数，写两遍是噪音
    const ca = `${fmtNum(p.c)}/${fmtNum(p.a)}`, es = fmtNum(p.e);
    return { ...head, text: ca === es ? `e = ${es}` : `e = c/a = ${ca} = ${es}`, value: p.e };
  }
  if (/渐近线/.test(text)) {
    if (!p.asymptote) return { ...head, ok: false, reason: '椭圆没有渐近线 —— 它是闭合曲线，不存在「无限接近但不碰到」的直线' };
    return { ...head, text: `渐近线 ${p.asymptote}`, value: p.asymptote };
  }
  if (/准线/.test(text)) return { ...head, text: `准线 ${p.directrix}`, value: p.directrix };
  if (/焦点/.test(text)) return { ...head, text: `焦点 ${p.focus}，c = ${fmtNum(p.c)}`, value: p.focus };
  if (/顶点/.test(text)) return { ...head, text: `顶点 ${p.vertex}`, value: p.vertex };
  if (/长轴|短轴/.test(text) && p.type === 'ellipse') {
    return { ...head, text: `长轴长 ${fmtNum(p.majorAxis)}，短轴长 ${fmtNum(p.minorAxis)}`,
             value: p.majorAxis };
  }

  // 没问具体哪一条：把这一族曲线的全套性质一起给出来。
  //   解析几何题常常一句「求该椭圆的离心率和焦点」，问法很宽，默认给全套最省事。
  const bits = [`a = ${fmtNum(p.a)}`, `b = ${fmtNum(p.b)}`, `c = ${fmtNum(p.c)}`,
                `e = ${fmtNum(p.e)}`, `焦点 ${p.focus}`];
  if (p.asymptote) bits.push(`渐近线 ${p.asymptote}`);
  return { ...head, text: bits.join('，'), value: p.e };
}

export const CONCEPTS = ['椭圆', '双曲线', '抛物线', '离心率', '焦点', '准线', '渐近线'];
