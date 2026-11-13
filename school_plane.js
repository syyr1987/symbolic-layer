/**
 * 平面几何（初中）：三角形三边关系、多边形内角。
 *
 * 为什么单独一块：这两类题在真题里一条任务词都没有 ——
 *   「已知等腰三角形两边长为3和7，求周长」里「周长」不在任何词表里，
 *   「求正五边形每个内角的度数」里「内角」也不在。
 *   靠板块词收永远漏，只能靠「等腰三角形」「正五边形」这种对象词 + 形状。
 *
 * 单轨：查义原。查不到就报缺，不回落硬编码。
 */

import { makeLawSet } from './sememe_law.js';

// 和各板块共用同一套查询器，差别只有前缀：这里是 plane_。
const LAW = makeLawSet(['plane_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

const CN = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

function cnNum(t) {
  const s = String(t).trim();
  if (/^\d+$/.test(s)) return Number(s);
  if (s === '十') return 10;
  const m = s.match(/^([一二两三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) return (m[1] ? CN[m[1]] : 1) * 10 + (m[2] ? CN[m[2]] : 0);
  if (s.length === 1 && s in CN) return CN[s];
  return NaN;
}

/** 三边能不能拼成三角形：只要验最长边那条，另两条自动成立。 */
const isTriangle = (a, b, c) => {
  const [x, y, z] = [a, b, c].sort((p, q) => p - q);
  return x + y > z + 1e-12;
};

const fmt = x => {
  const r = Math.round(x * 1e6) / 1e6;
  return Number.isInteger(r) ? String(r) : String(r);
};

/* ══════════ 等腰三角形给两边求周长 ══════════ */

/** 「已知等腰三角形两边长为3和7，求周长」
 *
 *  两个「谁是腰」都要试，而且要验三边关系 —— 3、3、7 拼不成三角形，
 *  那 13 这个周长根本不存在。只算一个就当答案，是最典型的丢分点。
 */
function isoscelesPerimeter(text) {
  const t = String(text);
  if (!/等腰三角形/.test(t)) return null;
  const m = /(?:两边|两条边|两边长|边长)[长为分别是为]*\s*(\d+(?:\.\d+)?)\s*和\s*(\d+(?:\.\d+)?)/.exec(t)
    || /(\d+(?:\.\d+)?)\s*和\s*(\d+(?:\.\d+)?)\s*(?:为两边|是两边)/.exec(t);
  if (!m) return null;
  const p = Number(m[1]), q = Number(m[2]);
  if (!(p > 0 && q > 0)) return null;

  const L = lawOf('plane_triangle_ineq');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「三角形三边关系」这条法则，判断不了这组边能不能成三角形' };
  }
  const why = lawWhy('plane_triangle_ineq');

  // 两种情形：腰 = p，或腰 = q。底边取另一个。
  //   两边相等时两支是同一组三边 —— 不去重会答出「周长 12；周长 12」，
  //   看着像有两个答案，其实只有一个。
  const cases = p === q
    ? [{ waist: p, base: q, sides: [p, p, q] }]
    : [{ waist: p, base: q, sides: [p, p, q] },
       { waist: q, base: p, sides: [q, q, p] }];
  const ok = [], bad = [];
  for (const c of cases) {
    const per = c.sides.reduce((s, x) => s + x, 0);
    if (isTriangle(...c.sides)) ok.push({ ...c, per });
    else bad.push(c);
  }

  if (!ok.length) {
    return { ok: false, kind: '不存在',
      reason: `两边长 ${fmt(p)} 和 ${fmt(q)} 无论哪条当腰都拼不成三角形`
        + `（${bad.map(c => `腰=${fmt(c.waist)} 时 ${fmt(c.waist)}+${fmt(c.waist)}=${fmt(2 * c.waist)} ≤ ${fmt(c.base)}`).join('；')}），`
        + `所以这样的等腰三角形不存在，周长也不存在` };
  }
  if (ok.length === 1) {
    const c = ok[0];
    const [x, y, z] = c.sides;
    return { ok: true, kind: '等腰三角形周长', value: c.per,
      text: `若腰 = ${fmt(c.waist)}、底 = ${fmt(c.base)}，三边 ${fmt(x)}、${fmt(y)}、${fmt(z)}，`
        + `${fmt(x)}+${fmt(y)} = ${fmt(x + y)} > ${fmt(z)}，能构成三角形，周长 = ${fmt(c.per)}。`
        + (bad.length
          ? `另一支腰 = ${fmt(bad[0].waist)}、底 = ${fmt(bad[0].base)} 时，`
            + `${fmt(bad[0].waist)}+${fmt(bad[0].waist)} = ${fmt(2 * bad[0].waist)} ≤ ${fmt(bad[0].base)}，`
            + `拼不成三角形，舍。`
          : '')
        + `所以周长 = ${fmt(c.per)}`
        + (why ? `（依据：${why}）` : '') };
  }
  // 两种都成立：3、3 和 3 不对，但 5、5、6 和 6、6、5 都对
  return { ok: true, kind: '等腰三角形周长', value: ok.map(c => c.per),
    text: `两种腰都可能：腰=${fmt(ok[0].waist)} 时周长 ${fmt(ok[0].per)}；`
      + `腰=${fmt(ok[1].waist)} 时周长 ${fmt(ok[1].per)}。`
      + `两组三边都满足两边之和大于第三边，所以周长有两个答案`
      + (why ? `（依据：${why}）` : '') };
}

/* ══════════ 多边形内角 ══════════ */

/** 「求正五边形每个内角的度数」「求六边形的内角和」
 *
 *  正多边形才能求单个内角 —— 「相等」是「正」字给的。
 *  一般多边形只能求内角和，求单个角是做不到的，要如实说。
 */
function polygonAngle(text) {
  const t = String(text);
  const m = /(正?)\s*([一二两三四五六七八九十\d]{1,2})\s*边形/.exec(t);
  if (!m) return null;
  const regular = m[1] === '正';
  const n = cnNum(m[2]);
  if (!Number.isInteger(n) || n < 3) return null;

  const L = lawOf('plane_polygon_angle');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「多边形内角和」这条法则，算不出来' };
  }
  const why = lawWhy('plane_polygon_angle');
  const sum = (n - 2) * 180;

  const wantSingle = /每个|每一个|各个|每个内角|一角/.test(t) || regular;
  if (wantSingle && !regular) {
    return { ok: false, kind: '缺条件',
      reason: `一般 ${n} 边形只能求内角和 = (${n}-2)×180° = ${sum}°，`
        + `求单个内角要「正 ${n} 边形」这个条件（正的多边形内角才相等）` };
  }
  if (wantSingle) {
    const one = sum / n;
    return { ok: true, kind: '正多边形内角', value: one,
      text: `正 ${n} 边形内角和 = (${n}-2)×180° = ${sum}°，`
        + `每个内角相等，所以每个内角 = ${sum}°÷${n} = ${fmt(one)}°`
        + (why ? `（依据：${why}）` : '') };
  }
  return { ok: true, kind: '多边形内角和', value: sum,
    text: `${n} 边形内角和 = (${n}-2)×180° = ${sum}°`
      + (why ? `（依据：${why}）` : '') };
}

/* ══════════ 入口 ══════════ */

export function askPlane(q) {
  const raw = String(q).trim();

  const iso = isoscelesPerimeter(raw);
  if (iso) return iso;

  const poly = polygonAngle(raw);
  if (poly) return poly;

  return null;
}
