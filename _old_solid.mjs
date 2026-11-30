/**
 * 立体几何 —— 常见几何体的体积与表面积
 *
 * 这一块看起来是一堆公式要背，其实只有两条地基：
 *   柱体的体积 = 底面积 × 高
 *   锥体的体积 = 柱体的 1/3
 *
 * 球是个例外 —— 4πr³/3 不是从柱锥推出来的，它要积分。
 *   所以球单独列，不假装它和别的同源。
 *
 * 表面积也是两条：
 *   展开成平面，算平面图形的面积。
 *     圆柱侧面展开是矩形（2πr × h）
 *     圆锥侧面展开是扇形（弧长 2πr、半径 l，面积 = ½·弧长·半径 = πrl）
 *   球的表面积 4πr² 又是积分的结果 —— 它恰好等于「四个大圆」，
 *   这个巧合有名字（阿基米德），但不是靠展开能看出来的。
 *
 * 一条边界：这里只算「已知基本参数求体积表面积」，
 *   不算二面角、线面角那些要建系求法向量的题 —— 那是空间向量的活，另一层。
 */

import { fmtNum } from './solve.js';
import { loadClosure, judge, renderChain } from './closure.js';

/* ══════════ 一、精确印法 ══════════ */

// π 的倍数和根号这两样，三角板块也在用，统一放在 exact_num.js。
import { piCoefStr, piStr, radStr, exactStr } from './exact_num.js';
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
export { piCoefStr, piStr, radStr };

/* ══════════ 二、参数抽取 ══════════ */

/* ══════════ 零、义原法则 ══════════ */

// 和三角、数列、概率、解析几何共用同一套查询器，差别只有前缀：这里是 solid_。
//   体积表面积那些公式还在本文件的函数里，没搬进义原库 —— 那些是「背下来的公式」，
//   而角度这一块的三条法则（二面角 / 线面角 / 异面直线）是「怎么算」的推导规则，
//   两者性质不同，后者才需要记「为什么」。
//
//   2026-11-13：球是例外，搬了两条（ball_volume / ball_surface_area）。
//   它跟柱锥长方体不同 —— 4πr³/3 既不是定义、也不是从柱锥推出来的，是定积分算的。
//   所以它的 from 指得出去（定积分），问「凭什么」答得出来；
//   柱锥长方体的体积是定义，from 只能指回自己，搬进去等于挂个空依据，比不搬更坏。
//   这个区别就是「该搬不该搬」的判据：看 from 能不能指到一条有 form 的上游。
const LAW = makeLawSet(['solid_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

/** 查义原并算。查不到就抛 —— 不许兜底。 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

const N = '(\\d+(?:\\.\\d+)?|sqrt\\(\\d+\\))';

function pickNum(text, words) {
  for (const w of words) {
    const m = new RegExp(`${w}\\s*(?:为|是|=|长)?\\s*${N}`).exec(text);
    if (m) {
      const t = m[1];
      if (t.startsWith('sqrt')) return Math.sqrt(Number(t.slice(5, -1)));
      return Number(t);
    }
  }
  return NaN;
}

/* ══════════ 三、各几何体 ══════════ */

/** 球：V = 4πr³/3，S = 4πr²。这两条都是积分结果，不从柱锥推。
 *
 *  2026-11-13：式子搬进义原库了（ball_volume / ball_surface_area），
 *  数值仍在这里算 —— 法则管「式子长什么样、依据是什么」，算数还是 JS 的事。
 *  查不到法则就返回 null，不回落硬编码公式。
 */
function ball(text) {
  const L_V = lawOf('solid_ball_volume');
  const L_S = lawOf('solid_ball_surface');
  if (!L_V || !L_S) return null;

  const wantV = /体积/.test(text), wantS = /表面积|面积/.test(text);
  const r = pickNum(text, ['半径', '球的半径']);

  // 没给半径、问的是公式本身 —— 印式子加出处，不印数。
  //   原来这条路落到「参数没给全」，可问公式本来就不需要参数。
  if (!isFinite(r)) {
    if (!/公式/.test(text)) return null;
    const whyOf = fc => (lawWhy(fc) || '').split('←').slice(1).join('←').trim();
    // 问哪条印哪条；两条都问、或都没问，就两条都印。
    const showV = wantV || !wantS;
    const showS = wantS || !wantV;
    const items = [];
    if (showV) items.push(`${lawText('solid_ball_volume', { r: 'r' })}（依据：${whyOf('solid_ball_volume')}）`);
    if (showS) items.push(`${lawText('solid_ball_surface', { r: 'r' })}（依据：${whyOf('solid_ball_surface')}）`);
    const title = wantV && !wantS ? '球的体积'
                : wantS && !wantV ? '球的表面积' : '球的体积和表面积';
    return { ok: true, kind: '球', formula: true, text: `${title}：${items.join('；')}` };
  }

  // 义原给的是 π 的系数（4/3·r³ 和 4r²），π 在这一层乘 ——
  //   乘进去就变成无限小数，卷面上的 36π 就还原不回来了。
  const cV = calc('solid_ball_volume', { r });
  const cS = calc('solid_ball_surface', { r });
  const V = cV * Math.PI;
  const S = cS * Math.PI;
  const out = { ok: true, kind: '球', r, V, S,
                detail: { volume: piStr(cV), area: piStr(cS),
                          // 式子带着出处一起给 —— 用户问「凭什么」时有东西可答。
                          formula: lawText('solid_ball_volume', { r: 'r' }),
                          why: lawWhy('solid_ball_volume') } };
  if (wantV && !wantS) return { ...out, text: `V = ${piStr(cV)}`, value: V };
  if (wantS && !wantV) return { ...out, text: `S = ${piStr(cS)}`, value: S };
  return { ...out, text: `V = ${piStr(cV)}，S = ${piStr(cS)}` };
}

/** 圆柱：V = πr²h，S = 2πr² + 2πrh */
function cylinder(text) {
  const r = pickNum(text, ['底面半径', '半径']);
  const h = pickNum(text, ['高', '母线']);
  if (!isFinite(r) || !isFinite(h)) return null;
  const cV = calc('solid_cylinder_volume', { r, h });
  const cSide = calc('solid_cylinder_side', { r, h });
  const cAll = calc('solid_cylinder_surface', { r, h });
  const out = {
    ok: true, kind: '圆柱', r, h,
    V: cV * Math.PI, S: cAll * Math.PI,
    detail: { volume: piStr(cV), side: piStr(cSide), area: piStr(cAll) },
  };
  // 问哪一项答哪一项。全给会把答案淹在三个数里，而题目常常只问一个。
  const wantV = /体积/.test(text), wantS = /表面积|面积/.test(text);
  if (wantV && !wantS) return { ...out, text: `V = ${piStr(cV)}`, value: out.V };
  if (wantS && !wantV) {
    return { ...out, text: /全面积|表面积/.test(text)
      ? `全面积 ${piStr(cAll)}`
      : `侧面积 ${piStr(cSide)}，全面积 ${piStr(cAll)}`, value: out.S };
  }
  return { ...out, text: `V = ${piStr(cV)}，侧面积 ${piStr(cSide)}，全面积 ${piStr(cAll)}` };
}

/** 圆锥：l = √(r²+h²)，V = πr²h/3，S = πr² + πrl */
function cone(text) {
  const r = pickNum(text, ['底面半径', '半径']);
  const h = pickNum(text, ['高']);
  if (!isFinite(r) || !isFinite(h)) return null;
  const l = calc('solid_cone_slant', { r, h });
  const cV = calc('solid_cone_volume', { r, h });
  const cSide = calc('solid_cone_side', { r, l });
  const cAll = calc('solid_cone_surface', { r, l });
  return {
    ok: true, kind: '圆锥', r, h, l,
    text: `母线 l = ${radStr(l)}，V = ${piStr(cV)}，侧面积 ${piStr(cSide)}，全面积 ${piStr(cAll)}`,
    V: cV * Math.PI, S: cAll * Math.PI,
    detail: { slant: radStr(l), volume: piStr(cV), side: piStr(cSide), area: piStr(cAll) },
  };
}

/**
 * 正方体：V = a³，S = 6a²。
 *   外接球半径 √3a/2 —— 球心在体心，到顶点是体对角线的一半。
 *   内切球半径 a/2 —— 球心在体心，到面是棱长的一半。
 *   这两条不用背，画个截面就出来了。
 */
function cube(text) {
  const a = pickNum(text, ['棱长', '边长']);
  if (!isFinite(a)) return null;
  const R = calc('solid_cube_circumsphere', { a });
  const ri = calc('solid_cube_insphere', { a });
  const V = calc('solid_cube_volume', { a });
  const S = calc('solid_cube_surface', { a });
  const out = {
    ok: true, kind: '正方体', a,
    text: `V = ${fmtNum(V)}，S = ${fmtNum(S)}，外接球半径 ${radStr(R)}，内切球半径 ${fmtNum(ri)}`,
    V, S,
    detail: { volume: fmtNum(V), area: fmtNum(S), circumR: radStr(R), inR: fmtNum(ri) },
  };
  if (/外接球/.test(text) && !/内切/.test(text)) {
    const sp = sphereStr(R, text, '外接球');
    return { ...out, text: sp.text, value: sp.value };
  }
  if (/内切球/.test(text) && !/外接球/.test(text)) {
    const sp = sphereStr(ri, text, '内切球');
    return { ...out, text: sp.text, value: sp.value };
  }
  if (/体积/.test(text) && !/表面|外接|内切/.test(text)) return { ...out, text: `V = ${fmtNum(V)}`, value: V };
  if (/表面积/.test(text) && !/体积|外接|内切/.test(text)) return { ...out, text: `S = ${fmtNum(S)}`, value: S };
  return out;
}

/** 正四面体：棱长 a，V = √2a³/12，S = √3a²，外接球 R = √6a/4 */
function tetra(text) {
  const a = pickNum(text, ['棱长', '边长']);
  if (!isFinite(a)) return null;
  const V = calc('solid_tetra_volume', { a });
  const S = calc('solid_tetra_surface', { a });
  const R = calc('solid_tetra_circumsphere', { a });
  const out = {
    ok: true, kind: '正四面体', a,
    text: `V = ${radStr(V)}，S = ${radStr(S)}，外接球半径 ${radStr(R)}`,
    V, S,
    detail: { volume: radStr(V), area: radStr(S), circumR: radStr(R) },
  };
  // 问哪一项答哪一项 —— 和正方体同一个道理。只问外接球却把 V、S 一起印出来，
  //   答案会被淹在三个数里，而且 V 和 S 是中间量，题目没问。
  if (/外接球/.test(text)) {
    const sp = sphereStr(R, text, '外接球');
    return { ...out, text: sp.text, value: sp.value };
  }
  if (/体积/.test(text) && !/表面|面积/.test(text)) return { ...out, text: `V = ${radStr(V)}`, value: V };
  if (/表面积|面积/.test(text) && !/体积/.test(text)) return { ...out, text: `S = ${radStr(S)}`, value: S };
  return out;
}

/** 长方体：V = abc，S = 2(ab+bc+ca)，外接球 R = √(a²+b²+c²)/2 */
function box(text) {
  const a = pickNum(text, ['长']);
  const b = pickNum(text, ['宽']);
  const c = pickNum(text, ['高']);
  if (!isFinite(a) || !isFinite(b) || !isFinite(c)) return null;
  const R = calc('solid_box_circumsphere', { a, b, c });
  const V = calc('solid_box_volume', { a, b, c });
  const S = calc('solid_box_surface', { a, b, c });
  const out = {
    ok: true, kind: '长方体', a, b, c,
    text: `V = ${fmtNum(V)}，S = ${fmtNum(S)}，外接球半径 ${radStr(R)}`,
    V, S,
    detail: { volume: fmtNum(V), area: fmtNum(S), circumR: radStr(R) },
  };
  if (/外接球/.test(text)) {
    const sp = sphereStr(R, text, '外接球');
    return { ...out, text: sp.text, value: sp.value };
  }
  if (/体积/.test(text) && !/表面|面积|外接/.test(text)) return { ...out, text: `V = ${fmtNum(V)}`, value: V };
  if (/表面积|面积/.test(text) && !/体积|外接/.test(text)) return { ...out, text: `S = ${fmtNum(S)}`, value: S };
  return out;
}

/* ══════════ 三·五、球被问的是什么 ══════════ */

/** 球被问的是半径、表面积还是体积。
 *
 *  判据是「外接球」这三个字**后面紧跟**的是什么，不是整句里有没有「表面积」。
 *  反例：「正方体的表面积和外接球半径」—— 那个「表面积」属于正方体，不属于球。
 *  按整句判断会把这道题答成「外接球表面积」，而题目问的是半径。
 */
function sphereStr(R, text, label) {
  const m = new RegExp(`${label}(?:的)?\\s*(表面积|面积|体积|半径)?`).exec(text);
  const ask = m ? m[1] : '';
  if (ask === '表面积' || ask === '面积') {
    return { text: `${label}表面积 ${piCoefStr(4 * R * R)}`, value: 4 * Math.PI * R * R };
  }
  if (ask === '体积') {
    return { text: `${label}体积 ${piCoefStr(4 / 3 * R ** 3)}`, value: 4 / 3 * Math.PI * R ** 3 };
  }
  // 什么都没说，或者只说了「半径」，答半径 —— 半径是球的直接参数，不算答非所问。
  return { text: `${label}半径 ${radStr(R)}`, value: R };
}


/* ══════════ 三·五、空间角（建系求向量） ══════════ */

/* 体积表面积是「公式套数」，角度题是「建系算向量」—— 两件事。
   前者只要认出形状、拿到参数；后者还要把题目里的顶点名翻译成坐标，
   再决定用哪种角对应的那条公式。所以这一块单独成段，不塞进上面几个函数里。 */

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.sqrt(dot(a, a));
const scale = (a, t) => [a[0] * t, a[1] * t, a[2] * t];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** 把向量 w 里沿 d 的那一截减掉，只留垂直于 d 的分量。
 *  二面角必须这么取 —— 法向量夹角是「两面夹角」，而二面角是「两个半平面的夹角」，
 *  两者互补还是相等，取决于两个半平面在棱的同侧还是异侧，光看法向量分不出来。
 *  垂直于棱的两个向量，夹角就是二面角本身，不用再判补角。 */
function perpTo(w, d) {
  const dd = dot(d, d);
  if (dd < 1e-12) return null;
  return sub(w, scale(d, dot(w, d) / dd));
}

/** 平面的法向量。从给定的点里找一组不共线的三点。
 *  不能死取前三个 —— 「平面ABCD」取 A、B、C 没问题，但「平面A1BD」如果按顺序取
 *  A1、B、D 也对；真正要防的是题面里点写重了或者顺序被打乱。 */
function planeNormal(pts) {
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++)
      for (let k = j + 1; k < pts.length; k++) {
        const n = cross(sub(pts[j], pts[i]), sub(pts[k], pts[i]));
        if (len(n) > 1e-9) return n;
      }
  return null;
}

/** 把题面里的顶点名解析成坐标。只支持「底面 ABCD、顶面 A1B1C1D1」这种标准摆法。
 *  换别的摆法（比如 ABC-A1B1C1 三棱柱、或者底面不是 ABCD 而是 PQRS）
 *  坐标对应关系就变了，硬猜会给出一个看着对、其实错的答案 —— 所以直接报缺。 */
function buildFrame(text) {
  const t = String(text).replace(/\s+/g, '').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
  const cube = /正方体|立方体/.test(t);
  const box = /长方体/.test(t);
  if (!cube && !box) return null;
  // 顶点标注必须是 ABCD-A1B1C1D1 这个标准形式
  if (!/ABCD[-－]A1B1C1D1/.test(t)) {
    return { err: '顶点标注不是 ABCD-A1B1C1D1 这种标准摆法，坐标对应关系没法确定 —— '
      + '换个标法（比如三棱柱 ABC-A1B1C1）建系就完全不同，硬猜会给出看着对其实错的答案' };
  }

  let a, b, c;
  if (cube) {
    const m = /(?:棱长|边长|边长为|棱长为)(\d+(?:\.\d+)?)/.exec(t);
    if (!m) return { err: '正方体没给棱长 —— 角度和棱长无关（是比值），但坐标要有个尺度才能算，请补「棱长为 a」' };
    a = b = c = Number(m[1]);
  } else {
    const g = k => {
      const m = new RegExp(k + '=(\\d+(?:\\.\\d+)?)').exec(t);
      return m ? Number(m[1]) : null;
    };
    a = g('AB'); b = g('AD'); c = g('AA1');
    const miss = [['AB', a], ['AD', b], ['AA1', c]].filter(([, v]) => v === null).map(([k]) => k);
    if (miss.length) return { err: `长方体缺棱长 ${miss.join('、')} —— 三个方向都要给，少一个坐标就定不下来` };
  }

  return {
    V: {
      A: [0, 0, 0], B: [a, 0, 0], C: [a, b, 0], D: [0, b, 0],
      A1: [0, 0, c], B1: [a, 0, c], C1: [a, b, c], D1: [0, b, c],
    },
    a, b, c, cube,
  };
}

/** 把数值还原成带根号 / 分数的精确写法。
 *  为什么不用 exactStr：它认的是「这个数能写成 p/q 或 sqrt(n)/q」这种结构，
 *  而向量算出来的 cos 是浮点，0.5773502691... 在它眼里不是根式。
 *  这里反过来查表 —— 空间角的余弦值只可能是少数几个数（角度都是特殊角），
 *  挨个比一遍比反过来做连分数分解可靠得多。查不到就老实印数值。 */
const NICE = [
  [0, '0'], [1, '1'],
  [1 / 2, '1/2'], [1 / 3, '1/3'], [2 / 3, '2/3'], [1 / 4, '1/4'], [3 / 4, '3/4'],
  [1 / 5, '1/5'], [2 / 5, '2/5'], [3 / 5, '3/5'], [4 / 5, '4/5'],
  [Math.SQRT2, 'sqrt(2)'], [Math.sqrt(3), 'sqrt(3)'], [Math.sqrt(5), 'sqrt(5)'],
  [Math.sqrt(6), 'sqrt(6)'], [Math.sqrt(7), 'sqrt(7)'], [Math.sqrt(10), 'sqrt(10)'],
  [Math.SQRT2 / 2, 'sqrt(2)/2'], [Math.sqrt(3) / 2, 'sqrt(3)/2'],
  [Math.sqrt(3) / 3, 'sqrt(3)/3'], [Math.sqrt(6) / 3, 'sqrt(6)/3'],
  [Math.sqrt(2) / 3, 'sqrt(2)/3'], [Math.sqrt(2) / 4, 'sqrt(2)/4'],
  [Math.sqrt(3) / 4, 'sqrt(3)/4'], [Math.sqrt(6) / 6, 'sqrt(6)/6'],
  [Math.sqrt(3) / 6, 'sqrt(3)/6'], [Math.sqrt(5) / 5, 'sqrt(5)/5'],
  [Math.sqrt(10) / 10, 'sqrt(10)/10'], [Math.sqrt(15) / 5, 'sqrt(15)/5'],
  [Math.sqrt(21) / 7, 'sqrt(21)/7'], [Math.sqrt(30) / 6, 'sqrt(30)/6'],
  [2 * Math.sqrt(5), '2sqrt(5)'], [3 * Math.sqrt(2), '3sqrt(2)'], [2 * Math.sqrt(2), '2sqrt(2)'],
  [2 * Math.sqrt(3), '2sqrt(3)'], [3 * Math.sqrt(3), '3sqrt(3)'], [Math.sqrt(13), 'sqrt(13)'],
  [Math.sqrt(14), 'sqrt(14)'], [Math.sqrt(17), 'sqrt(17)'], [Math.sqrt(26), 'sqrt(26)'],
];
function niceVal(v) {
  if (!isFinite(v)) return String(v);
  const A = Math.abs(v), s = v < 0 ? '-' : '';
  for (const [t, str] of NICE) {
    if (t === 0 ? A < 1e-9 : Math.abs(A - t) < 1e-9) return t === 0 ? '0' : s + str;
  }
  return String(Math.round(v * 1e6) / 1e6);
}

/** 角度的呈现：精确值 + 角度数值。
 *  只给精确值不行（学生看不出多大），只给数值也不行（考试要的是精确值）。
 *  两个都给了但精确值和数值是同一个字符串时，不印「≈」—— 那是句废话。 */
function angleTxt(kind, v) {
  const num = Math.round(v * 1e6) / 1e6;
  const deg = Math.round(Math.acos(kind === 'cos' ? num : Math.sqrt(Math.max(0, 1 - num * num))) * 180 / Math.PI * 100) / 100;
  // 用原值查表，不用四舍五入后的 num —— sqrt(3)/3 和 0.57735 差 2.7e-7，
  //   拿 round 过的数去比会全部漏掉，精确值就退化成小数了。
  const ex = niceVal(v);
  return `${kind} θ = ${ex}${ex === String(num) ? '' : ` ≈ ${num}`}，θ ≈ ${deg}°`;
}

function spatialAngle(text) {
  const t0 = String(text).replace(/\s+/g, '').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
  const isDih = /二面角/.test(t0);
  const isLP = /线面角|与平面.*所成角/.test(t0);
  const isSkew = /异面直线/.test(t0);
  if (!isDih && !isLP && !isSkew) return null;

  const fr = buildFrame(text);
  if (!fr) {
    return { ok: false, kind: 'not_implemented',
      reason: '空间角目前只做了正方体和长方体（顶点按 ABCD-A1B1C1D1 标）。'
        + '其他几何体的建系要另写一套坐标，还没做' };
  }
  if (fr.err) return { ok: false, kind: '缺条件', reason: fr.err };
  const V = fr.V;
  const P = n => {
    const k = n.toUpperCase();
    if (!V[k]) throw new Error('顶点 ' + n + ' 不在 ABCD-A1B1C1D1 里');
    return V[k];
  };

  // ── 二面角 A-l-B：棱是 l 的两个端点，两个面各给一个点 ──
  if (isDih) {
    const m = /二面角([A-D]1?)[-－—]([A-D]1?)([A-D]1?)[-－—]([A-D]1?)/.exec(t0);
    if (!m) return null;
    const [, p1, e1, e2, p2] = m;
    const L1 = lawOf('solid_dihedral');
    if (!L1) return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「二面角」这条法则，算不出来' };

    const O = P(e1), d = sub(P(e2), O);
    const onLine = n => len(perpTo(sub(P(n), O), d)) < 1e-9;
    if (onLine(p1) || onLine(p2)) {
      return { ok: false, kind: '缺条件',
        reason: `二面角的两个面各要一个不在棱上的点，而 ${onLine(p1) ? p1 : p2} 就在棱 ${e1}${e2} 上 —— `
          + '投影会是零向量，夹角定不出来' };
    }
    const u = perpTo(sub(P(p1), O), d), v = perpTo(sub(P(p2), O), d);
    const cs = dot(u, v) / (len(u) * len(v));
    const why = lawWhy('solid_dihedral');
    const vt = (n, w) => `在棱 ${e1}${e2} 上取 ${e1}，把向量 ${e1}${n} 里沿棱的分量减掉，得 (${w.map(niceVal).join(', ')})`;
    return {
      ok: true, kind: '二面角', cos: cs,
      text: `二面角 ${p1}-${e1}${e2}-${p2}：${vt(p1, u)}，${vt(p2, v)}。`
        + `cos = (u·v)/(|u||v|) = ${niceVal(dot(u, v))}/(${niceVal(len(u))}×${niceVal(len(v))})，`
        + `${angleTxt('cos', cs)}。`
        + `注意这里不能用两个平面的法向量直接夹 —— 法向量夹角和二面角互补还是相等，`
        + `取决于两个半平面在棱的同侧还是异侧，而垂直于棱的两个向量不用判这一层`
        + (why ? `（依据：${why}）` : ''),
    };
  }

  // ── 线面角：直线两端 + 平面上的点 ──
  if (isLP) {
    const m = /(?:直线)?([A-D]1?)([A-D]1?)与平面([A-D1]+?)(?:所成角|的夹角|成角)/.exec(t0);
    if (!m) return null;
    const [, s1, s2, pl] = m;
    const L2 = lawOf('solid_line_plane');
    if (!L2) return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「线面角」这条法则，算不出来' };
    const names = pl.match(/[A-D]1?/g) || [];
    if (names.length < 3) return { ok: false, kind: '缺条件', reason: `平面 ${pl} 至少给三个点才能定法向量` };
    const n = planeNormal(names.map(P));
    if (!n) return { ok: false, kind: '缺条件', reason: `平面 ${pl} 给的几个点共线，法向量定不出来` };
    const l = sub(P(s2), P(s1));
    const sn = Math.abs(dot(l, n)) / (len(l) * len(n));
    const why = lawWhy('solid_line_plane');
    return {
      ok: true, kind: '线面角', sin: sn,
      text: `直线 ${s1}${s2} 的方向向量 (${l.map(niceVal).join(', ')})，平面 ${pl} 的法向量 (${n.map(niceVal).join(', ')})。`
        + `sin = |l·n|/(|l||n|) = ${niceVal(Math.abs(dot(l, n)))}/(${niceVal(len(l))}×${niceVal(len(n))})，`
        + `${angleTxt('sin', sn)}。`
        + `这里用 sin 不用 cos —— 向量算出来的是「直线与法向量」的夹角，线面角和它互余`
        + (why ? `（依据：${why}）` : ''),
    };
  }

  // ── 异面直线所成角 ──
  const m = /异面直线([A-D]1?)([A-D]1?)与([A-D]1?)([A-D]1?)(?:所成角|的夹角|成角)/.exec(t0);
  if (!m) return null;
  const [, s1, s2, s3, s4] = m;
  const L3 = lawOf('solid_skew');
  if (!L3) return { ok: false, kind: 'not_implemented',
    reason: '义原库里缺「异面直线所成角」这条法则，算不出来' };
  const u = sub(P(s2), P(s1)), v = sub(P(s4), P(s3));
  const cs = Math.abs(dot(u, v)) / (len(u) * len(v));
  const why = lawWhy('solid_skew');
  return {
    ok: true, kind: '异面直线所成角', cos: cs,
    text: `异面直线 ${s1}${s2} 的方向向量 (${u.map(niceVal).join(', ')})，${s3}${s4} 的方向向量 (${v.map(niceVal).join(', ')})。`
      + `cos = |u·v|/(|u||v|) = ${niceVal(Math.abs(dot(u, v)))}/(${niceVal(len(u))}×${niceVal(len(v))})，`
      + `${angleTxt('cos', cs)}。`
      + `取绝对值是因为方向向量的正负是任选的 —— 不加绝对值会算出钝角，而异面直线所成角按定义只取锐角或直角`
      + (why ? `（依据：${why}）` : ''),
  };
}

/* ══════════ 四、证明题：闭包查表 ══════════ */

/*
 * 为什么证明题走闭包而不走 prove()：
 *   prove() 是反向链，反查不了中间变量，实测 49% 证不出（连「A1B1 ⊥ AD」都连不起来）。
 *   闭包是正向算穿：立方体 906 条结论，1.4 秒建好，之后每次判定 121 毫秒查表。
 *
 * 判定的三种结果不是「对 / 错」，是「真 / 假 / 不知道」——
 *   不知道不是失败，是「这条超出我能管的范围」。把它说成「假」才是失败。
 */

let _closure = null;

function getClosure() {
  if (!_closure) _closure = loadClosure('cube');
  return _closure;
}

// 顶点用非捕获组 —— 写成 'A1|B1|...' 再拼 '+' 的话，'+' 只作用于最后一项，
//   变成「A1 或 B1 或 ... 或 任意多个 D」，匹配会乱窜。
const VP = '(?:A1|B1|C1|D1|A|B|C|D)';
const LINE = `(${VP})(${VP})`;             // 线：AB / AC1 / A1B1
// 面名放宽 —— 认不出的（比如 XYZ）也让它进来，交给 judge 说「不知道」，
//   比在这里直接拒绝更诚实：拒绝等于说「这题不算题」，而它只是「我管不着」。
const PLANE = '([A-Z][A-Z0-9]{1,7})';

/** 「AC1」是不是一条合法的线 —— 两个顶点必须不同。 */
function asLine(a, b) {
  return (a && b && a !== b) ? a + b : null;
}

/** 判一条命题，印成人话。 */
function answer(goal, human) {
  const cl = getClosure();
  const r = judge(goal, cl);

  if (r.verdict === '真') {
    return {
      ok: true, kind: '证明', verdict: '真', goal,
      text: `${human} —— 成立。\n${r.note}\n推理链：\n${renderChain(r.chain)}`,
    };
  }
  if (r.verdict === '假') {
    return {
      ok: true, kind: '证明', verdict: '假', goal,
      text: `${human} —— 不成立。\n${r.note}`,
    };
  }
  return { ok: false, kind: '不知道', goal, reason: r.note };
}

/**
 * 从题面里抠出要证的命题。
 * 抠不出就返回 null —— 不硬猜，猜错了比答不上来更糟。
 */
export function proveText(raw) {
  const src = String(raw);
  // 先截到「证明」之后 —— 「正方体ABCD-A1B1C1D1中，」这一串全是顶点字母，
  //   不切掉的话线名的正则会在前缀里乱匹配，把「平面BDA1」读成「平面B」。
  const cut = /(?:求证|证明|试证|请证)[:：]?/.exec(src);
  const body = cut ? src.slice(cut.index + cut[0].length) : src;
  const t = body.replace(/\s/g, '')
    .replace(/⊥/g, '垂直').replace(/∥/g, '平行')
    .replace(/^[:：]+/, '');

  // 面 ⊥ 面 / 面 ∥ 面
  let m = new RegExp(`平面${PLANE}(垂直|平行)于?平面${PLANE}`).exec(t);
  if (m && m[1] !== m[3]) {
    const pred = m[2] === '垂直' ? 'perp_pp' : 'para_pp';
    return answer(`${pred}(${m[1]}, ${m[3]})`, `平面 ${m[1]} ${m[2]} 平面 ${m[3]}`);
  }

  // 线 ⊥ 面 / 线 ∥ 面
  m = new RegExp(`${LINE}(垂直|平行)于?平面${PLANE}`).exec(t);
  if (m) {
    const l = asLine(m[1], m[2]);
    if (l) {
      const pred = m[3] === '垂直' ? 'perp_lp' : 'para_lp';
      return answer(`${pred}(${l}, ${m[4]})`, `直线 ${l} ${m[3]} 平面 ${m[4]}`);
    }
  }

  // 线 ⊥ 线 / 线 ∥ 线
  m = new RegExp(`${LINE}(垂直|平行)于?${LINE}`).exec(t);
  if (m) {
    const l1 = asLine(m[1], m[2]);
    const l2 = asLine(m[4], m[5]);
    if (l1 && l2 && l1 !== l2) {
      const pred = m[3] === '垂直' ? 'perp_ll' : 'para_ll';
      return answer(`${pred}(${l1}, ${l2})`, `直线 ${l1} ${m[3]} 直线 ${l2}`);
    }
  }

  return null;
}

/* ══════════ 五、入口 ══════════ */

export function askSolid(raw) {
  const text = String(raw).trim();

  // 空间角放在最前面 —— 它的题面里也带「正方体」「棱长」，
  //   落到下面 cube() 那条路上会去答「体积是多少」，答非所问。
  const ang = spatialAngle(text);
  if (ang) return ang;

  // 线面垂直 / 面面垂直的判定是证明题，不是算数值 —— 证明链要另写。
  //   判据不能只认「线面垂直」这个术语：题面写的是「证明 AC 垂直于平面 BB1D1D」，
  //   一个术语都不出现，却明摆着是证明题，会一路落到 cube() 去答体积。
  //   「证明」「求证」两个字本身就是最强的信号 —— 求值的题不会这么写。
  if (/线面垂直|面面垂直|线面平行|面面平行|垂直于平面|平行于平面|证明|求证/.test(text)) {
    const pr = proveText(text);
    if (pr) return pr;
    return { ok: false, kind: 'not_implemented',
      reason: '看出是证明题，但抠不出要证的那条命题 —— 目前认「证明 A 垂直于平面 B」'
        + '「证明 A 平行 B」这几种写法。抠不出来宁可不答，不猜' };
  }
  // 顺序有讲究：正四面体和正方体都吃「棱长」，必须具体形状优先于泛称。
  const order = [
    [/正四面体/, tetra],
    [/正方体|立方体/, cube],
    [/长方体/, box],
    [/圆柱/, cylinder],
    [/圆锥/, cone],
    [/球/, ball],
  ];
  for (const [re, fn] of order) {
    if (!re.test(text)) continue;
    const r = fn(text);
    if (r) return r;
    return { ok: false, reason: `认出是${re.source.replace(/[|\\^$]/g, '')}，但参数没给全（半径 / 高 / 棱长）` };
  }
  return { ok: false, reason: '认不出是哪种几何体（球 / 圆柱 / 圆锥 / 正方体 / 长方体 / 正四面体）' };
}

export const CONCEPTS = ['球', '圆柱', '圆锥', '正方体', '长方体', '正四面体', '体积', '表面积'];
