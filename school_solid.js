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
 *   不算二面角、线面角那些要建系求法向量的题 —— 那些是 world_geom.js 的活。
 *   world_geom 只做测量（给定图形和查询 → 数值），不带题面解析、不带渲染，
 *   也不带推理。三者分开，换一个世界（比如物理运动）时只有它换实现。
 */

import { fmtNum } from './solve.js';
import { loadClosure, judge, renderChain } from './closure.js';

/* ══════════ 一、精确印法 ══════════ */

// π 的倍数和根号这两样，三角板块也在用，统一放在 exact_num.js。
import { piCoefStr, piStr, radStr, exactStr } from './exact_num.js';
import { readFileSync } from 'fs';
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
// 数值只走这一条路：world_geom 是具体世界层的测量实现，这里不另算一遍。
//   本文件留着向量运算，只为把「怎么算的」印成中文，不参与判定。
import { measurePoints, numToExact } from './world_geom.js';
import { toNum as toNumE, toFloat as toFloatE } from './solid_exact.js';
// 构造点（中点）和测量层用的是同一个实现 —— 反解时条件里常出现「BC 的中点 M」，
//   自己再写一份 (pa+pb)/2 就会重犯「精确串碰原生算术」那个错。
import { midpointOf } from './solid_prove.js';
// 反解要解方程，方程得有「未知量」—— 见下面四棱锥分支的 linPts。
import * as POLY from './poly.js';
import { ZERO as FZERO, str as fieldStr, parse as fieldParse } from './field.js';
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

/* 义原库自己加载 —— 不再指望调用方注入。
 *
 * 原来 setSememes 是 export 出去让外面调的，但没有任何一个活的调用方调它，
 * 结果 askSolid 的空间角路由全线 not_implemented（报「义原库里缺二面角这条法则」）。
 * 正方体的题也一样 —— 那说明不是某个图形的问题，是这一层根本没装弹药。
 *
 * 惰性加载：第一次查法则时才读文件，读不到就保持 null，
 *   由调用方报「缺法则」—— 不能在这里抛，否则连不查法则的路径（体积表面积）都会被拖死。
 */
let _semTried = false;
function ensureSem() {
  if (_semTried) return;
  _semTried = true;
  try {
    const s = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
    LAW.setSememes(s);
  } catch { /* 读不到就留空，下面查不到会如实报缺 */ }
}

export const lawOf = id => { ensureSem(); return LAW.lawOf(id); };
export const lawText = id => { ensureSem(); return LAW.lawText(id); };
export const lawWhy = id => { ensureSem(); return LAW.lawWhy(id); };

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
 *  2026-11-13：式子搬进义原库了（solid_sphere_volume / solid_sphere_area），
 *  数值仍在这里算 —— 法则管「式子长什么样、依据是什么」，算数还是 JS 的事。
 *  查不到法则就返回 null，不回落硬编码公式。
 */
function ball(text) {
  const L_V = lawOf('solid_sphere_volume');
  const L_S = lawOf('solid_sphere_area');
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
    // 依据为空就不印括号 —— 「（依据：）」比不写依据更难看，
    //   而且它会让读的人以为依据被吞了。
    const withWhy = (t, fc) => { const w = whyOf(fc); return w ? `${t}（依据：${w}）` : t; };
    if (showV) items.push(withWhy(lawText('solid_sphere_volume', { r: 'r' }), 'solid_sphere_volume'));
    if (showS) items.push(withWhy(lawText('solid_sphere_area', { r: 'r' }), 'solid_sphere_area'));
    const title = wantV && !wantS ? '球的体积'
                : wantS && !wantV ? '球的表面积' : '球的体积和表面积';
    return { ok: true, kind: '球', formula: true, text: `${title}：${items.join('；')}` };
  }

  // 义原的 calc 已经把 π 乘进去了（4*pi*R^3/3），这一层不能再乘一次。
  //   之前按「义原给 π 的系数」处理：V 多乘一个 π，piStr 又把含 π 的数值当系数，
  //   于是 36π 印成 113.097π —— 数错了两道，卷面答案还原不回来。
  const cV = calc('solid_sphere_volume', { r });
  const cS = calc('solid_sphere_area', { r });
  const V = cV;
  const S = cS;
  const out = { ok: true, kind: '球', r, V, S,
                detail: { volume: piStr(cV / Math.PI), area: piStr(cS / Math.PI),
                          // 式子带着出处一起给 —— 用户问「凭什么」时有东西可答。
                          formula: lawText('solid_sphere_volume', { r: 'r' }),
                          why: lawWhy('solid_sphere_volume') } };
  if (wantV && !wantS) return { ...out, text: `V = ${piStr(cV / Math.PI)}`, value: V };
  if (wantS && !wantV) return { ...out, text: `S = ${piStr(cS / Math.PI)}`, value: S };
  return { ...out, text: `V = ${piStr(cV / Math.PI)}，S = ${piStr(cS / Math.PI)}` };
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
    V: cV, S: cAll,
    detail: { volume: piStr(cV / Math.PI), side: piStr(cSide / Math.PI), area: piStr(cAll / Math.PI) },
  };
  // 问哪一项答哪一项。全给会把答案淹在三个数里，而题目常常只问一个。
  const wantV = /体积/.test(text), wantS = /表面积|面积/.test(text);
  if (wantV && !wantS) return { ...out, text: `V = ${piStr(cV / Math.PI)}`, value: out.V };
  if (wantS && !wantV) {
    return { ...out, text: /全面积|表面积/.test(text)
      ? `全面积 ${piStr(cAll / Math.PI)}`
      : `侧面积 ${piStr(cSide / Math.PI)}，全面积 ${piStr(cAll / Math.PI)}`, value: out.S };
  }
  return { ...out, text: `V = ${piStr(cV / Math.PI)}，侧面积 ${piStr(cSide / Math.PI)}，全面积 ${piStr(cAll / Math.PI)}` };
}

/** 圆锥：l = √(r²+h²)，V = πr²h/3，S = πr² + πrl */
function cone(text) {
  const r = pickNum(text, ['底面半径', '半径']);
  const h = pickNum(text, ['高']);
  if (!isFinite(r) || !isFinite(h)) return null;
  const l = calc('solid_cone_slant', { r, h });   // l 的 calc 不带 π，别跟着除
  const cV = calc('solid_cone_volume', { r, h });
  const cSide = calc('solid_cone_side', { r, l });
  const cAll = calc('solid_cone_surface', { r, l });
  return {
    ok: true, kind: '圆锥', r, h, l,
    text: `母线 l = ${radStr(l)}，V = ${piStr(cV / Math.PI)}，侧面积 ${piStr(cSide / Math.PI)}，全面积 ${piStr(cAll / Math.PI)}`,
    V: cV, S: cAll,
    detail: { slant: radStr(l), volume: piStr(cV / Math.PI), side: piStr(cSide / Math.PI), area: piStr(cAll / Math.PI) },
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
  // 数值从义原取，义原的 calc 已经含 π —— 和 ball() 里同一个做法。
  //   2026-11-17：这两行原来是 4*R*R 和 4/3*R**3 手写的。义原 solid_sphere_area /
  //   solid_sphere_volume 的 calc 里就写着同一个式子，于是一个文件里出现了两条路径：
  //   ball() 查表，sphereStr() 手抄。手抄那份一直在跑，查表那份只在外接球那条路上跑。
  //   这是「知识倒流」的温和版 —— 义原不是没有，是有，但只覆盖了一半调用点。
  //   改义原的时候，球本体跟着变、外接球不变，而两边答案都「对」，谁也不会报错。
  if (ask === '表面积' || ask === '面积') {
    const v = calc('solid_sphere_area', { r: R });
    return { text: `${label}表面积 ${piCoefStr(v / Math.PI)}`, value: v };
  }
  if (ask === '体积') {
    const v = calc('solid_sphere_volume', { r: R });
    return { text: `${label}体积 ${piCoefStr(v / Math.PI)}`, value: v };
  }
  // 什么都没说，或者只说了「半径」，答半径 —— 半径是球的直接参数，不算答非所问。
  return { text: `${label}半径 ${radStr(R)}`, value: R };
}


/* ══════════ 三·五、空间角（建系求向量） ══════════ */

/* 体积表面积是「公式套数」，角度题是「建系算向量」—— 两件事。
   前者只要认出形状、拿到参数；后者还要把题目里的顶点名翻译成坐标，
   再决定用哪种角对应的那条公式。所以这一块单独成段，不塞进上面几个函数里。 */

/* 向量运算走精确域，出口转浮点。
 *
 * 为什么不能直接减：正三棱柱的 C 点是 (a/2, a√3/2, 0)，精确写法是 "1/2√3"。
 *   `'1/2√3' - 0` 是 NaN，一路传染下去，法向量算不出来、面被判成共线。
 *   正方体长方体坐标都是整数，这个问题一直没暴露 —— 三棱柱第一次把它顶出来。
 *
 * 为什么出口转浮点：下面这些数只用来印中文（「法向量 (0, 0, 1)」），
 *   判定已经交给 world_geom 了。浮点在这里不承担对错，只承担好看。 */
const toF = x => (typeof x === 'number' ? x : toFloatE(toNumE(x)));
const sub = (a, b) => [0, 1, 2].map(i => toF(a[i]) - toF(b[i]));
const dot = (a, b) => [0, 1, 2].reduce((s, i) => s + toF(a[i]) * toF(b[i]), 0);
const len = a => Math.sqrt(Math.max(0, dot(a, a)));
const scale = (a, t) => a.map(x => toF(x) * t);
const cross = (a, b) => {
  const A = a.map(toF), B = b.map(toF);
  return [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
};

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
/**
 * 题面 → 坐标表。
 *
 * opts.scaleDefault：正方体没写棱长时用的尺度。
 *   为什么允许这个：角度是比值，和尺度无关 —— 「求二面角」这类题不写棱长是常态，
 *   卡在「请补棱长」上是拿体积题的要求套角度题。
 *   只对正方体生效：正方体三个方向必然相等，没给就是没给，默认 1 不引入任何猜测。
 *   长方体不行 —— 题面说了长方体，边长比未知，默认成 1×1×1 就是偷偷把它当正方体。
 */
/* ══════════ 反解：题面缺一个参数，靠一个几何条件解出来 ══════════
 *
 * 做法是符号求解，不是枚举：条件展开成关于参数的多项式，代入已知参数得到一元二次方程，
 *   用求根公式精确解出来（见 poly.js）。
 * 上一版是「候选枚举」——把 1、2、√2、√3/3 挨个代进去试。能跑通，但那是回避问题：
 *   条件本身就是一个方程。而且边界是硬的，解落在表外（7√2 这种）就解不出来。
 */

/**
 * 从题面里认一个「用来反解的条件」。
 *
 * 只认线线垂直 / 平行 —— 这两种在题面里的写法最固定（`PB⊥AM`），
 *   而且反解需要的条件通常就是这种。
 * 线面垂直（`PB⊥平面ABCD`）不做：它可能同时约束三条边，反解一个参数用不上，
 *   而且和 `PA⊥底面` 这个建系前提容易撞。
 */
function parseCond(t) {
  // 两侧必须都是两个顶点字母 —— `PD⊥底面ABCD` 里的「底」不是大写字母，不会被误抓
  let m = /([A-Z]1?[A-Z]1?)⊥([A-Z]1?[A-Z]1?)/.exec(t);
  if (m) return { kind: 'perp_ll', a: m[1], b: m[2] };
  m = /([A-Z]1?[A-Z]1?)∥([A-Z]1?[A-Z]1?)/.exec(t);
  if (m) return { kind: 'para_ll', a: m[1], b: m[2] };

  return null;
}

/**
 * 提取题面里的连等写法：`PD=DC=1` 展开成 { PD: 1, DC: 1 }。
 *
 * 为什么不能只写 /PD=(\d+)/ —— 连等里 `PD=` 后面紧跟的是 `DC`，不是数字，
 *   正则直接漏掉。而「PD=DC=1」是高考最常见的一种写法，漏了就等于这题缺参数。
 */
function eqTable(t) {
  const out = {};
  const re = /(?:[A-Z]{1,2}1?=)+(\d+(?:\.\d+)?)/g;
  let m;
  while ((m = re.exec(t))) {
    const names = m[0].slice(0, m[0].length - m[1].length).match(/[A-Z]{1,2}1?/g) || [];
    for (const n of names) if (!(n in out)) out[n] = Number(m[1]);
  }
  return out;
}

/** 从题面认出构造点：`M 为 BC 的中点` → { M: 'BC' }。 */
function midpointsIn(t) {
  const out = {};
  const re = /([A-Z])为([A-Z]1?)([A-Z]1?)的中点/g;
  let m;
  while ((m = re.exec(t))) out[m[1]] = m[2] + m[3];
  return out;
}

/**
 * 在坐标表上验一个条件。只认最基础的两种 —— 复杂条件宁可报不会，不能猜。
 *
 * 判据走精确域：垂直就是点积恰为零，平行就是 cos 的绝对值恰为 1。
 *   这里没有容差 —— 有容差就等于「差不多垂直」，而反解要的就是那个确切的数。
 */
function holdsOn(V, cond) {
  const r = measurePoints(V, { kind: 'angle_ll', l1: cond.a, l2: cond.b });
  if (!r) return false;
  if (cond.kind === 'perp_ll') return r.exact.dot === '0';
  // 平行：夹角 0° 或 180°，即 cos 恰为 ±1。
  //   同向时 dot = nu = nv；反向时 dot = -nu。两种都算平行 —— AB∥DC 是反向的。
  const d = r.exact.dot, nu = r.exact.nu;
  return r.exact.nu === r.exact.nv && (d === nu || d === '-' + nu);
}

export function buildFrame(text, opts = {}) {
  const t = String(text).replace(/\s+/g, '').replace(/₁/g, '1').replace(/₂/g, '2').replace(/₃/g, '3');
  const cube = /正方体|立方体/.test(t);
  const box = /长方体/.test(t);
  const prism3 = /正三棱柱/.test(t);
  const pyramid = /四棱锥/.test(t);
  if (!cube && !box && !prism3 && !pyramid) {
    // 认得出是三棱柱、但没说「正」的，给一句准话 —— 直三棱柱底面是任意三角形，
    //   少一个角度就定不下来，硬按正三角形建系会给出看着对其实错的答案。
    if (/三棱柱/.test(t)) {
      return { err: '只做了正三棱柱（底面正三角形）—— 直三棱柱的底面是任意三角形，'
        + '少一个边长或角度坐标就定不下来，先补「正三棱柱」' };
    }
    return null;
  }

  // ── 正三棱柱 ABC-A1B1C1 ──
  if (prism3) {
    if (!/ABC[-－]A1B1C1/.test(t)) {
      return { err: '正三棱柱的顶点要写成 ABC-A1B1C1 —— 换个标法建系就完全不同' };
    }
    const pick = (re) => { const m = re.exec(t); return m ? Number(m[1]) : null; };
    const a = pick(/(?:底面边长为|底边长为|底面边长|底边长)(\d+(?:\.\d+)?)/)
      ?? pick(/AB=(\d+(?:\.\d+)?)/);
    const h = pick(/(?:侧棱长为|侧棱长|高为)(\d+(?:\.\d+)?)/)
      ?? pick(/AA1=(\d+(?:\.\d+)?)/);
    const miss = [['底面边长', a], ['高', h]].filter(([, v]) => v === null).map(([k]) => k);
    if (miss.length) {
      // 这里不能像正方体那样默认 1 —— 正方体三个方向必然相等，角度只看形状；
      //   正三棱柱的角度取决于高和底边的**比值**，默认 1:1 就是替题目编了个条件。
      return { err: `正三棱柱缺 ${miss.join('、')} —— 二面角、线面角都和「高 : 底面边长」这个比值有关，`
        + '少一个就算不出确定的值，补「底面边长为 a，高为 h」' };
    }
    // C 在底面正三角形的第三个顶点：(a/2, a√3/2, 0)。
    //   精确串而不是浮点 —— 测量要用它算点积为零，浮点永远差一点。
    const half = numToExact(a / 2);
    const cy = `${half}√3`;
    const hz = numToExact(h);
    return {
      V: {
        A: [0, 0, 0], B: [numToExact(a), 0, 0], C: [half, cy, 0],
        A1: [0, 0, hz], B1: [numToExact(a), 0, hz], C1: [half, cy, hz],
      },
      a, b: a, c: h, cube: false, prism3: true,
    };
  }
  // ── 四棱锥 P-ABCD，PA⊥底面，底面矩形 ──
  if (pyramid) {
    if (!/P[-－]ABCD/.test(t)) {
      return { err: '四棱锥的顶点要写成 P-ABCD —— 换个标法建系就完全不同' };
    }
    // 顶点 P 落在哪个底面顶点的正上方 —— PA⊥底面 和 PD⊥底面 都是高考常见摆法
    //   （2021 全国乙卷理 18 就是 PD⊥底面），写死 A 的话那种题直接接不了。
    const mApex = /P([A-D])⊥(?:底面|平面)/.exec(t);
    if (!mApex) {
      // 没写「P 某点⊥底面」时，P 的坐标得靠别的条件反推（比如「PB⊥AM」反解底面边长），
      //   那是约束求解，不是建系。硬按 PA⊥底面 建系会给出看着对其实错的答案。
      return { err: '四棱锥要写成「PA⊥底面 ABCD」或「PD⊥底面 ABCD」这种 —— '
        + '顶点不垂直落到底面某个顶点上方时，P 的坐标要靠别的条件反推，那是另一条路' };
    }
    const foot = mApex[1];
    if (!/矩形|正方形/.test(t)) {
      // 底面是任意四边形时，四个顶点需要边长 + 角度才定得下来；
      //   少一个就是无穷多个形状，角度也就没有唯一值。
      return { err: '底面形状没说是矩形 —— 任意四边形 ABCD 少一个边长或角度就定不下来坐标，'
        + '先补「底面 ABCD 是矩形」' };
    }
    // 长度一律走连等表 —— 只有它认得 `PD=DC=1` 这种写法。
    const eq = eqTable(t);
    const num = k => (k in eq ? eq[k] : null);
    let a = num('AB');
    const b = num('AD');
    const h = num('P' + foot);
    // 矩形对边相等 —— 题面常写 DC 而不写 AB（2021 全国乙卷理 18 就是 DC=1）。
    //   不补这一步，「AB 缺失」就会被当成真的缺条件。
    if (a == null) a = num('DC');
    // 同理 BC = AD，题面写 BC 时底面的「宽」就是它。
    const b2 = b == null ? num('BC') : b;

    // 构造点（M 为 BC 的中点 这类）先认出来 —— 反解的条件里可能用到它们。
    const mids = midpointsIn(t);
    // numToExact 返回的是字符串（"1/2"），不是精确数对象 —— 坐标表和多项式要的是后者。
    //   传对象进来（反解出来的根）原样返回，传数字进来转精确数。
    const toField = v => (v && typeof v === 'object' && 'a' in v && 'b' in v && 'n' in v)
      ? v : fieldParse(String(numToExact(v)));
    const toExact = toField;
    const HALF = toField(0.5);

    // 坐标表：给定 AB、AD、高，摆出底面 A→B→C→D 环绕、P 竖直落在 foot 上方。
    const mkV = (AB, AD, PH) => {
      const xy = { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }[foot];
      const V = {
        A: [toExact(0), toExact(0), toExact(0)],
        B: [toExact(AB), toExact(0), toExact(0)],
        C: [toExact(AB), toExact(AD), toExact(0)],
        D: [toExact(0), toExact(AD), toExact(0)],
        P: [toExact(xy[0] ? AB : 0), toExact(xy[1] ? AD : 0), toExact(PH)],
      };
      for (const [n, seg] of Object.entries(mids)) {
        const p = midpointOf(V, seg);
        if (p) V[n] = p;
      }
      return V;
    };

    /* 参数线性式版的坐标表 —— 坐标是 a / b / h 的一次式，不是数。
     *
     * 为什么要另建一套：反解要解方程，而方程得先有「未知量」。把坐标写成 a 的一次式，
     *   向量相减、点积相乘就都是机械操作，条件自动展开成关于 (a,b,h) 的多项式，
     *   不用为每个几何体手推一遍垂直条件长什么样。
     *
     * 上一版是「候选枚举」——把 1、2、√2、√3/3 挨个代进去试。能跑通，但那是回避问题：
     *   条件本身就是一个方程。而且边界是硬的：解落在表外（√15/5 这种）就解不出来。
     *
     * 参数名不写死：这里只有三个（底面长、宽、高）。正方体只有一个、圆柱是 r 和 h，
     *   各自声明自己的参数名，poly.js 不关心叫什么。
     */
    const linPts = () => {
      const A = [POLY.CONST(FZERO), POLY.CONST(FZERO), POLY.CONST(FZERO)];
      const B = [POLY.PARAM('a'), POLY.CONST(FZERO), POLY.CONST(FZERO)];
      const C = [POLY.PARAM('a'), POLY.PARAM('b'), POLY.CONST(FZERO)];
      const D = [POLY.CONST(FZERO), POLY.PARAM('b'), POLY.CONST(FZERO)];
      const xy = { A: [0, 0], B: [1, 0], C: [1, 1], D: [0, 1] }[foot];
      const Pv = [
        xy[0] ? POLY.PARAM('a') : POLY.CONST(FZERO),
        xy[1] ? POLY.PARAM('b') : POLY.CONST(FZERO),
        POLY.PARAM('h'),
      ];
      const pts = { A, B, C, D, P: Pv };
      for (const [n, seg] of Object.entries(mids)) {
        const vs = seg.match(/[A-Z]1?/g) || [];
        if (vs.length !== 2 || !pts[vs[0]] || !pts[vs[1]]) continue;
        pts[n] = pts[vs[0]].map((c, i) => POLY.linScale(POLY.linAdd(c, pts[vs[1]][i]), HALF));
      }
      return pts;
    };

    /** 条件 → 多项式。垂直就是点积为零，平行就是叉积为零。 */
    const condPolyOf = (pts, cond) => {
      const v1 = cond.a.match(/[A-Z]1?/g), v2 = cond.b.match(/[A-Z]1?/g);
      if (!v1 || !v2 || v1.length !== 2 || v2.length !== 2) return null;
      const u = pts[v1[0]].map((c, i) => POLY.linSub(c, pts[v1[1]][i]));
      const v = pts[v2[0]].map((c, i) => POLY.linSub(c, pts[v2[1]][i]));
      if (cond.kind === 'perp_ll') return POLY.dotOf(u, v);
      // 平行：叉积为零向量。三个分量各是一个方程，取第一个不恒为零的 ——
      //   恒零的那个说明这对分量本来就共线，拿它解不出东西。
      const cross = [
        POLY.polySub(POLY.linMul(u[1], v[2]), POLY.linMul(u[2], v[1])),
        POLY.polySub(POLY.linMul(u[2], v[0]), POLY.linMul(u[0], v[2])),
        POLY.polySub(POLY.linMul(u[0], v[1]), POLY.linMul(u[1], v[0])),
      ];
      return cross.find(c => Object.keys(c).length) || cross[0];
    };

    const 缺 = [['AB', a], ['AD', b2], ['P' + foot, h]]
      .filter(([, v]) => v === null).map(([k]) => k);

    // 缺一个、题面又给了线线垂直/平行 —— 这是高考的常见写法，反解。
    //   （2021 全国乙卷理 18：PD=DC=1，M 为 BC 中点，且 PB⊥AM，求 BC）
    if (缺.length === 1) {
      const cond = parseCond(t);
      if (cond) {
        const 条件名 = `${cond.a}${cond.kind === 'perp_ll' ? '⊥' : '∥'}${cond.b}`;
        const pts = linPts();
        const 点名 = [...(cond.a.match(/[A-Z]1?/g) || []), ...(cond.b.match(/[A-Z]1?/g) || [])];
        const 无此点 = 点名.filter(n => !pts[n]);
        if (无此点.length) {
          return { err: `条件「${条件名}」里的 ${无此点.join('、')} 不在这个几何体上`
            + `（现有顶点 ${Object.keys(pts).join('、')}）—— 要么顶点标错了，`
            + '要么这个点得先在题面里定义出来（比如「M 为 BC 的中点」）' };
        }

        const key = 缺[0] === 'AB' ? 'a' : 缺[0] === 'AD' ? 'b' : 'h';
        const poly = condPolyOf(pts, cond);
        if (!poly) return { err: `条件「${条件名}」认不出来 —— 要写成 PB⊥AM 这种两字母对两字母` };

        // 代入已知参数，剩下的就是缺的那个的一元方程。
        const assign = {};
        if (key !== 'a') assign.a = toField(a);
        if (key !== 'b') assign.b = toField(b2);
        if (key !== 'h') assign.h = toField(h);
        const one = POLY.polyEval(poly, assign);

        const { A: pA, B: pB, C: pC } = POLY.polyIn(one, key);
        const A2 = POLY.asConst(pA), B1 = POLY.asConst(pB), C0 = POLY.asConst(pC);
        if (A2 === null || B1 === null || C0 === null) {
          return { err: `条件「${条件名}」展开后不是 ${缺[0]} 的一元方程 —— 还带着别的未知参数，`
            + '现在只会解一元，缺两个参数要解方程组' };
        }

        const r = POLY.solveQuad(A2, B1, C0);
        // 四种结果分开说 —— 混在一起会把「你的条件没约束」说成「我算不出来」。
        if (r.status === 'always') {
          return { err: `条件「${条件名}」对 ${缺[0]} 恒成立 —— 不是解不出来，是这个条件本身`
            + '约束不住它（换一个条件，或者直接把长度补上）' };
        }
        if (r.status === 'unsolvable') {
          return { err: `用「${条件名}」反解 ${缺[0]}：判别式开不尽，解不在这套数域里`
            + '（a+b√n 只能表示一个根号），需要更高次的域，现在不会' };
        }
        if (r.status === 'no-root') {
          return { err: `用「${条件名}」反解 ${缺[0]}：方程无实根 —— 条件写错了，或者这个条件本身就不成立` };
        }
        // 长度必须为正。两个正根说明条件管不住它，不替用户挑。
        const pos = POLY.dedupe(r.roots).filter(x => toFloatE(x) > 1e-12);
        if (!pos.length) {
          return { err: `用「${条件名}」反解 ${缺[0]}：解出来不是正数（${r.roots.map(x => fieldStr(x)).join('、')}），`
            + '长度必须大于 0 —— 检查一下条件里的顶点顺序' };
        }
        if (pos.length > 1) {
          return { err: `用「${条件名}」反解 ${缺[0]}：有两个正解（${pos.map(r => fieldStr(r)).join('、')}），`
            + '条件定不下是哪个 —— 补一个条件或者说明取哪一个' };
        }
        const val = pos[0];
        const v = { AB: a, AD: b2, PH: h };
        v[缺[0]] = val;
        const V = mkV(v.AB, v.AD, v.PH);
        // 代回去精确验一遍 —— 求解过程有任何一步错，这里会抓住。
        if (!holdsOn(V, cond)) {
          return { err: `用「${条件名}」解出 ${缺[0]} = ${fieldStr(val)}，但代回坐标表验不过 —— 求解环节有 bug` };
        }
        return {
          V, a: v.AB, b: v.AD, c: v.PH, foot, cube: false, pyramid_pa: true,
          反解: { 参数: 缺[0], 值: fieldStr(val), 条件: 条件名 },
        };
      }
    }

    if (缺.length) {
      // 和正三棱柱同理：角度取决于 AB : AD : P{foot} 三个的比值，
      //   少一个就不是「差不多的答案」，而是完全另一个角。
      return { err: `四棱锥缺 ${缺.join('、')} —— 线面角、二面角都取决于「AB : AD : P${foot}」这个比值，`
        + `少一个就算不出确定的值，补「底面 ABCD 是矩形，AB=a，AD=b，P${foot}=h」`
        + '；或者给一个线线垂直/平行条件（如「PB⊥AM」）让引擎反解' };
    }

    return { V: mkV(a, b2, h), a, b: b2, c: h, foot, cube: false, pyramid_pa: true };
  }
  // 顶点标注必须是 ABCD-A1B1C1D1 这个标准形式
  if (!/ABCD[-－]A1B1C1D1/.test(t)) {
    return { err: '顶点标注不是 ABCD-A1B1C1D1 这种标准摆法，坐标对应关系没法确定 —— '
      + '换个标法（比如三棱柱 ABC-A1B1C1）建系就完全不同，硬猜会给出看着对其实错的答案' };
  }

  let a, b, c;
  if (cube) {
    const m = /(?:棱长|边长|边长为|棱长为)(\d+(?:\.\d+)?)/.exec(t);
    if (!m) {
      if (opts.scaleDefault == null) {
        return { err: '正方体没给棱长 —— 角度和棱长无关（是比值），但坐标要有个尺度才能算，请补「棱长为 a」' };
      }
      a = b = c = opts.scaleDefault;
    } else {
      a = b = c = Number(m[1]);
    }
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
  [Math.SQRT2, '√2'], [Math.sqrt(3), '√3'], [Math.sqrt(5), '√5'],
  [Math.sqrt(6), '√6'], [Math.sqrt(7), '√7'], [Math.sqrt(10), '√10'],
  [Math.SQRT2 / 2, '√2/2'], [Math.sqrt(3) / 2, '√3/2'],
  [Math.sqrt(3) / 3, '√3/3'], [Math.sqrt(6) / 3, '√6/3'],
  [Math.sqrt(2) / 3, '√2/3'], [Math.sqrt(2) / 4, '√2/4'],
  [Math.sqrt(3) / 4, '√3/4'], [Math.sqrt(6) / 6, '√6/6'],
  [Math.sqrt(3) / 6, '√3/6'], [Math.sqrt(5) / 5, '√5/5'],
  [Math.sqrt(10) / 10, '√10/10'], [Math.sqrt(15) / 5, '√15/5'],
  [Math.sqrt(21) / 7, '√21/7'], [Math.sqrt(30) / 6, '√30/6'],
  [2 * Math.sqrt(5), '2√5'], [3 * Math.sqrt(2), '3√2'], [2 * Math.sqrt(2), '2√2'],
  [2 * Math.sqrt(3), '2√3'], [3 * Math.sqrt(3), '3√3'], [Math.sqrt(13), '√13'],
  [Math.sqrt(14), '√14'], [Math.sqrt(17), '√17'], [Math.sqrt(26), '√26'],
];
function gcd(a, b) { while (b) { [a, b] = [b, a % b]; } return a; }

function niceVal(v) {
  if (!isFinite(v)) return String(v);
  const A = Math.abs(v), s = v < 0 ? '-' : '';
  // ① 先查特殊值表 —— 空间角的余弦基本都在里面，命中最快。
  for (const [t, str] of NICE) {
    if (t === 0 ? A < 1e-9 : Math.abs(A - t) < 1e-9) return t === 0 ? '0' : s + str;
  }
  // ② 再试根式：v² 是有理数 p/q，则 v = √(p/q)。
  //   查表只够用整数坐标（正方体）；四棱锥的投影分量带根号（-3√2/5 这种），
  //   表里不可能穷举，得从数值反推形状。
  //   为什么要反推而不是让上游直接给精确值：这里的 v 是「讲怎么算的」那段话里的数，
  //   上游递过来的本来就是浮点，不在这条路上重算一遍 —— 判定早就走精确域了。
  if (A > 1e-9 && A < 1e3) {
    const v2 = A * A;
    for (let q = 1; q <= 64; q++) {
      const p = Math.round(v2 * q);
      if (p > 0 && Math.abs(p / q - v2) < 1e-11) {
        let m = p * q, k = 1;                    // √(p/q) = √(pq)/q
        for (let d = 2; d * d <= m; d++) while (m % (d * d) === 0) { m /= d * d; k *= d; }
        const g = gcd(k, q);
        const kk = k / g, qq = q / g;
        if (m === 1) return `${s}${kk}${qq === 1 ? '' : '/' + qq}`;
        return `${s}${kk === 1 ? '' : kk}√${m}${qq === 1 ? '' : '/' + qq}`;
      }
    }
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

  // 角度题不写棱长是常态，按 1 建系 —— 但只有正方体能这么默认：
  //   正方体三个方向必然相等，1 是唯一的尺度；长方体、正三棱柱、四棱锥的
  //   角度都取决于边长之间的**比值**，默认 1 就是替题目编条件，所以它们缺参数会报错。
  const fr = buildFrame(text, { scaleDefault: 1 });
  if (!fr) {
    return { ok: false, kind: 'not_implemented',
      reason: '空间角目前只做了正方体、长方体、正三棱柱、四棱锥（PA⊥底面）。'
        + '其他几何体的建系要另写一套坐标，还没做' };
  }
  if (fr.err) return { ok: false, kind: '缺条件', reason: fr.err };
  const V = fr.V;
  const P = n => {
    const k = n.toUpperCase();
    if (!V[k]) throw new Error('顶点 ' + n + ' 不在这个几何体的顶点表里');
    return V[k];
  };

  // ── 二面角 A-l-B：棱是 l 的两个端点，两个面各给一个点 ──
  if (isDih) {
    // 顶点名不能只认 A-D —— 四棱锥的顶点是 P，三棱柱还有 A1。放宽到大写字母。
    const m = /二面角([A-Z]1?)[-－—]([A-Z]1?)([A-Z]1?)[-－—]([A-Z]1?)/.exec(t0);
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
    // 判定交给具体世界层：投影同乘 |d|² 消掉除法，全程在精确域里算。
    //   这里的 u、v 只为下面那句话印出坐标，不参与结论。
    const M = measurePoints(V, { kind: 'angle_di', P: p1, edge: [e1, e2], Q: p2 });
    if (!M) {
      return { ok: false, kind: '缺条件',
        reason: `二面角 ${p1}-${e1}${e2}-${p2} 的两个投影里有一个是零向量，夹角定不出来` };
    }
    const cs = M.cos;
    const why = lawWhy('solid_dihedral');
    const vt = (n, w) => `在棱 ${e1}${e2} 上取 ${e1}，把向量 ${e1}${n} 里沿棱的分量减掉，得 (${w.map(niceVal).join(', ')})`;
    return {
      ok: true, kind: '二面角', cos: cs,
      // 把「问的是哪个角」一并递出去 —— 光有数字，看的人还得自己在图上找它。
      q: { kind: 'angle_di', P: p1, edge: [e1, e2], Q: p2 },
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
    const m = /(?:直线)?([A-Z]1?)([A-Z]1?)与平面([A-Z1]+?)(?:所成角|的夹角|成角)/.exec(t0);
    if (!m) return null;
    const [, s1, s2, pl] = m;
    const L2 = lawOf('solid_line_plane');
    if (!L2) return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「线面角」这条法则，算不出来' };
    const names = pl.match(/[A-Z]1?/g) || [];
    if (names.length < 3) return { ok: false, kind: '缺条件', reason: `平面 ${pl} 至少给三个点才能定法向量` };
    const n = planeNormal(names.map(P));
    if (!n) return { ok: false, kind: '缺条件', reason: `平面 ${pl} 给的几个点共线，法向量定不出来` };
    const l = sub(P(s2), P(s1));
    const M = measurePoints(V, { kind: 'angle_lp', line: s1 + s2, plane: pl });
    if (!M) return { ok: false, kind: '缺条件', reason: `直线 ${s1}${s2} 与平面 ${pl} 的线面角定不出来` };
    const sn = M.sin;
    const why = lawWhy('solid_line_plane');
    return {
      ok: true, kind: '线面角', sin: sn,
      q: { kind: 'angle_lp', line: s1 + s2, plane: pl },
      text: `直线 ${s1}${s2} 的方向向量 (${l.map(niceVal).join(', ')})，平面 ${pl} 的法向量 (${n.map(niceVal).join(', ')})。`
        + `sin = |l·n|/(|l||n|) = ${niceVal(Math.abs(dot(l, n)))}/(${niceVal(len(l))}×${niceVal(len(n))})，`
        + `${angleTxt('sin', sn)}。`
        + `这里用 sin 不用 cos —— 向量算出来的是「直线与法向量」的夹角，线面角和它互余`
        + (why ? `（依据：${why}）` : ''),
    };
  }

  // ── 异面直线所成角 ──
  const m = /异面直线([A-Z]1?)([A-Z]1?)与([A-Z]1?)([A-Z]1?)(?:所成角|的夹角|成角)/.exec(t0);
  if (!m) return null;
  const [, s1, s2, s3, s4] = m;
  const L3 = lawOf('solid_skew');
  if (!L3) return { ok: false, kind: 'not_implemented',
    reason: '义原库里缺「异面直线所成角」这条法则，算不出来' };
  const u = sub(P(s2), P(s1)), v = sub(P(s4), P(s3));
  const M = measurePoints(V, { kind: 'angle_ll', l1: s1 + s2, l2: s3 + s4 });
  if (!M) return { ok: false, kind: '缺条件', reason: `异面直线 ${s1}${s2} 与 ${s3}${s4} 的夹角定不出来` };
  const cs = M.cos;
  const why = lawWhy('solid_skew');
  return {
    ok: true, kind: '异面直线所成角', cos: cs,
    q: { kind: 'angle_ll', l1: s1 + s2, l2: s3 + s4 },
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

/** 一条路由：when 是准入正则，run 是执行。run 返回 null 才算「我不接」。
 *
 *  这张表原来是一个 `order` 数组，塞在 askSolid 里，形状是 [/正则/, 函数]。
 *  搬出来只改了三件事：
 *    1. 给每条起了 id —— 观察和测试要能指名道姓
 *    2. 把「命中正则但参数没给全」的兜底挪进 run —— 原来那是 for 循环里的
 *       一句 return，藏在循环体里，看代码的人很容易以为「返回 null 会继续试下一个」
 *    3. 空间角和证明题也进表 —— 原来它们是两段独立的 if，不在 order 里
 *
 *  ── 这张表说明了一件重要的事 ──
 *  六个几何体 handler 一个都不看题型名：cylinder 只找「半径」「高」，
 *  cone 也只找「半径」「高」，cube 和 tetra 都只找「棱长」。
 *  也就是说，判别力 100% 在这张表里，handler 自己零判别力。
 *  这不是设计失误 —— handler 只管算，认题是调度的事，分工本身是对的。
 *  问题是这份「认题知识」原来以「数组顺序 + 正则」的形式埋在函数体里，
 *  改一行顺序就能让答案变，而没有任何测试守着它。搬进表里之后，
 *  它可以被单独读、单独测、单独观察。
 *
 *  顺序不是随便排的：空间角在最前，因为它的题面里也带「正方体」「棱长」，
 *  落到 cube 会去答「体积是多少」。证明题同理 —— 「证明 AC 垂直于平面 BB1D1D」
 *  一个术语都不出现，一路落到 cube 就会答体积。
 */
const SOLID_ROUTES = [
  { id: 'spatial_angle', label: '空间角',
    when: /二面角|线面角|与平面.*所成角|异面直线/, run: spatialAngle },
  { id: 'prove', label: '位置关系证明',
    when: /线面垂直|面面垂直|线面平行|面面平行|垂直于平面|平行于平面|证明|求证/,
    run: t => {
      const pr = proveText(t);
      if (pr) return pr;
      return { ok: false, kind: 'not_implemented',
        reason: '看出是证明题，但抠不出要证的那条命题 —— 目前认「证明 A 垂直于平面 B」'
          + '「证明 A 平行 B」这几种写法。抠不出来宁可不答，不猜' };
    } },
  // 正四面体必须在正方体前面 —— 两个都吃「棱长」，只有题面写了「正四面体」
  //   才该走 tetra。反过来说，只要写了「正四面体」，就不该落到 cube 去答 V = a³。
  { id: 'tetra', label: '正四面体', when: /正四面体/,
    run: t => tetra(t) || { ok: false, reason: '认出是正四面体，但参数没给全（棱长）' } },
  { id: 'cube', label: '正方体', when: /正方体|立方体/,
    run: t => cube(t) || { ok: false, reason: '认出是正方体，但参数没给全（棱长）' } },
  { id: 'box', label: '长方体', when: /长方体/,
    run: t => box(t) || { ok: false, reason: '认出是长方体，但参数没给全（长 / 宽 / 高）' } },
  { id: 'cylinder', label: '圆柱', when: /圆柱/,
    run: t => cylinder(t) || { ok: false, reason: '认出是圆柱，但参数没给全（半径 / 高）' } },
  { id: 'cone', label: '圆锥', when: /圆锥/,
    run: t => cone(t) || { ok: false, reason: '认出是圆锥，但参数没给全（半径 / 高）' } },
  { id: 'ball', label: '球', when: /球/,
    run: t => ball(t) || { ok: false, reason: '认出是球，但参数没给全（半径）' } },
];

export function askSolid(raw) {
  const text = String(raw).trim();
  for (const r of SOLID_ROUTES) {
    if (r.when && !r.when.test(text)) continue;
    const out = r.run(text);
    if (out) return out;
  }
  return { ok: false, reason: '认不出是哪种几何体（球 / 圆柱 / 圆锥 / 正方体 / 长方体 / 正四面体）' };
}

export const CONCEPTS = ['球', '圆柱', '圆锥', '正方体', '长方体', '正四面体', '体积', '表面积'];

/* ══════════ probeAll：观察用，不是产品路径 ══════════
 *
 * 为什么单独一个函数、不改 askSolid：askSolid 是「先到先得」，跑完就返回，
 *   后面的 handler 根本没被调用过。想知道一道题有几条路能接、接出来分别是什么，
 *   只能绕过 first-match 把每条都跑一遍。
 *
 * 零行为变化：askSolid 一个字没动，这只是多了一个导出。
 *   观察完可以直接删掉这个函数，不留痕迹。
 *
 * 立体几何这版走 SOLID_ROUTES，**带 when 过滤** —— 和真实调度同一条准入。
 *   所以这里看到的多路 ok，就是真实路径上的抢题，不是假设。
 *   其它几个板块的准入还内联在 askXxx 的 if 链里，那边的 probeAll 是裸的，
 *   看的时候要记住这个差别。
 */
export function probeAll(raw) {
  const text = String(raw).trim();
  const out = [];
  for (const r of SOLID_ROUTES) {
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
