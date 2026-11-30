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
import { calcLaw } from './sememe_calc.js';
import { piCoefStr } from './exact_num.js';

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

/** 三边能不能拼成三角形。
 *
 *  这里原来写的是「排序后验最长边那一条」—— 那是把「三角形三边关系」
 *  这条法则的算法抄在了法则外面。抄一份的代价不是代码量，是它和义原
 *  会各自演化：哪天义原里改成验三条，这份还是验一条，两边说的就不是一回事了。
 *
 *  现在只做一件事：把三边交给义原，问它余量是正还是负。
 *  余量的定义（三条 a+b-c 取最小）写在义原的 calc_note 里，不在这里。
 */
const isTriangle = (a, b, c) => {
  const L = lawOf('plane_triangle_ineq');
  if (!L || !L.calc) return false;
  try { return calcLaw(L, { a, b, c }) > 0; }
  catch { return false; }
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
  // 俗称：「三角形」不是「三边形」，「正方形」不是「四边形」。
  //   不认俗称，「求三角形的内角和」直接掉出去 —— 而这是初中出现最多的一句。
  const ALIAS_SHAPE = {
    三角形: [3, false], 正方形: [4, true], 长方形: [4, false],
    矩形: [4, false], 菱形: [4, false], 梯形: [4, false],
  };
  let regular = false, n = NaN;
  const m = /(正?)\s*([一二两三四五六七八九十\d]{1,2})\s*边形/.exec(t);
  if (m) {
    regular = m[1] === '正';
    n = cnNum(m[2]);
  } else {
    const a = Object.keys(ALIAS_SHAPE).find(k => t.includes(k));
    if (!a) return null;
    n = ALIAS_SHAPE[a][0];
    // 「正三角形」「正方形」自带「正」。注意「正方形」的「正」在字面里，
    //   但它是形状名的一部分，不是「正多边形」那个正 —— 不过两者结论一样
    //   （正方形确实是正四边形），所以这里当 regular 处理不出错。
    regular = /正(三角形|方形)/.test(t) || ALIAS_SHAPE[a][1];
  }
  if (!Number.isInteger(n) || n < 3) return null;

  const L = lawOf('plane_polygon_angle');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「多边形内角和」这条法则，算不出来' };
  }
  const why = lawWhy('plane_polygon_angle');
  // (n-2)*180 这个式子原来硬写在这里 —— 公式在义原，算法在文件，
  //   那就是两个地方说同一件事。现在公式和算法都在义原的 calc 里，
  //   这里只负责把 n 递进去、把两个量取出来。
  //   义原同时给 sum 和 each：each 只在「正」字成立时有意义，
  //   那个条件由下面的 wantSingle / regular 判，不归公式管。
  const { sum, each } = calcLaw(L, { n });

  const wantSingle = /每个|每一个|各个|每个内角|一角/.test(t) || regular;
  if (wantSingle && !regular) {
    return { ok: false, kind: '缺条件',
      reason: `一般 ${n} 边形只能求内角和 = (${n}-2)×180° = ${sum}°，`
        + `求单个内角要「正 ${n} 边形」这个条件（正的多边形内角才相等）` };
  }
  if (wantSingle) {
    const one = each;
    return { ok: true, kind: '正多边形内角', value: one,
      text: `正 ${n} 边形内角和 = (${n}-2)×180° = ${sum}°，`
        + `每个内角相等，所以每个内角 = ${sum}°÷${n} = ${fmt(one)}°`
        + (why ? `（依据：${why}）` : '') };
  }
  return { ok: true, kind: '多边形内角和', value: sum,
    text: `${n} 边形内角和 = (${n}-2)×180° = ${sum}°`
      + (why ? `（依据：${why}）` : '') };
}

/* ══════════ 圆的面积与周长 ══════════ */

/** 「求半径为 2 的圆的面积」「圆的半径为 3，求周长」「面积和周长都求」。
 *
 *  为什么得单独一条：「半径」是「直线与圆」板块的词表词，长词优先会把
 *  这类题判给 line —— 而 line 管的是圆方程、弦长、位置关系这些解析几何。
 *  「半径给了、求面积」是平面图形的度量，跟圆心在哪、圆方程长什么样都无关。
 *  路由那边加了一条形状判据（见 school.js 的 trySchoolOne），这里负责算。
 *
 *  π 不取近似：半径 2 印 4π，不印 12.566。系数走 piCoefStr，和圆柱体积、
 *  球表面积是同一套印法 —— 同一个数在几个板块里长得一样，才对得上。
 *
 *  面积和周长放同一个 handler，是因为题面经常一句问两个
 *  （「求圆的面积和周长」）。拆成两条路由的话，先命中的那条只答一半就返回，
 *  另一半静默丢掉 —— 而「问了两样只答一样还报成功」正是这一块最不能有的错。
 */
function circleMeasure(text) {
  const t = String(text);
  if (!/圆/.test(t)) return null;
  const wantArea = /面积/.test(t);
  const wantPeri = /周长/.test(t);
  if (!wantArea && !wantPeri) return null;
  // 扇形、弓形、圆锥/圆柱/圆台的侧面和全面积、球的表面积 —— 各有各的义原，别抢
  if (/扇形|弓形|圆锥|圆柱|圆台|球/.test(t)) return null;

  const r = readRadius(t);
  if (r == null) return null;

  const lines = [];
  const miss = [];
  let area = null, peri = null;

  if (wantArea) {
    const L = lawOf('plane_circle_area');
    if (!L) miss.push('圆的面积');
    else {
      area = calcLaw(L, { r });
      lines.push(`面积 S = πr² = π×${fmt(r)}² = ${piCoefStr(area)}`);
    }
  }
  if (wantPeri) {
    const L = lawOf('plane_circle_circumference');
    if (!L) miss.push('圆的周长');
    else {
      peri = calcLaw(L, { r });
      lines.push(`周长 C = 2πr = 2π×${fmt(r)} = ${piCoefStr(peri)}`);
    }
  }

  if (!lines.length) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺「${miss.join('」「')}」这条法则，算不出来` };
  }

  // 依据按实际算出来的量印，不固定印面积那条 ——
  //   只问周长时印「依据：圆的面积」是错的，题面里压根没问面积。
  const whys = [];
  if (area != null) { const w = lawWhy('plane_circle_area'); if (w) whys.push(w); }
  if (peri != null) { const w = lawWhy('plane_circle_circumference'); if (w) whys.push(w); }
  const why = whys.join('；');
  const kind = area != null && peri != null ? '圆的面积与周长'
    : area != null ? '圆的面积' : '圆的周长';

  return { ok: true, kind,
    ...(area != null ? { area } : {}),
    ...(peri != null ? { circumference: peri } : {}),
    value: area != null && peri != null ? { area, circumference: peri }
      : area != null ? area : peri,
    text: `半径 r = ${fmt(r)}，` + lines.join('，')
      + (why ? `（依据：${why}）` : '')
      + (miss.length ? `。另外「${miss.join('」「')}」这条义原还没建` : '') };
}

/** 从题面里读半径。「半径为2」「半径是 3」「半径 = 1/2」「半径1.5」都认。
 *  只给直径时先换半径 —— 换算是义原 plane_circle_diam_radius 的活，
 *  不在这儿写 d/2：定义写在公式外面，两处就会各自演化。
 *
 *  分数要单独走一趟：Number('1/2') 是 NaN，而半径给分数在题里不算少见
 *  （「半径为 1/2 的圆」）。转成 0.5 之后 piCoefStr 会印回 (1/4)π —— 不丢精度。
 */
function readRadius(t) {
  const num = (s) => {
    const v = String(s).replace(/\s+/g, '');
    if (v.includes('/')) {
      const [a, b] = v.split('/').map(Number);
      return b > 0 ? a / b : null;
    }
    const x = Number(v);
    return x > 0 ? x : null;
  };

  const m = /半径\s*(?:为|是|等于|=|取)?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/.exec(t);
  if (m) return num(m[1]);

  const dm = /直径\s*(?:为|是|等于|=|取)?\s*(\d+(?:\.\d+)?(?:\s*\/\s*\d+)?)/.exec(t);
  if (!dm) return null;
  const d = num(dm[1]);
  if (d == null) return null;
  const L = lawOf('plane_circle_diam_radius');
  if (!L) return null;
  const r = calcLaw(L, { d });
  return typeof r === 'number' && r > 0 ? r : null;
}

/* ══════════ 入口 ══════════ */

/** 一条路由：when 是粗筛（可省），run 是精判 + 执行，返回 null 表示「我不接」。
 *
 *  和 school_conic.js 的 CONIC_ROUTES 同一个形状 —— 8 个板块最终都长这样，
 *  最后才好合成一个通用调度器。
 *
 *  说实话：这一张只有两条，表本身的收益接近零，两个 if 已经够清楚。
 *  摆成表纯粹是为了「形状一致」，让最后合成调度器时不用为每个板块写一套适配。
 *
 *  when 写的是各 handler 准入条件的超集，只用来省几次正则，不参与判定。
 */
const PLANE_ROUTES = [
  { id: 'iso_perimeter', label: '等腰三角形周长', when: /等腰三角形/, run: isoscelesPerimeter },
  { id: 'polygon_angle', label: '多边形内角和',
    when: /边形|三角形|正方形|长方形|矩形|菱形|梯形/, run: polygonAngle },
  // when 只写 /圆/ 是故意的：圆锥、圆柱、球这些也含「圆」字，
  //   粗筛放进来、circleArea 内部再挡掉，比在这里写一长串排除式更好改。
  { id: 'circle_measure', label: '圆的面积与周长', when: /圆/, run: circleMeasure },
];

export function askPlane(q) {
  const text = String(q).trim();
  for (const r of PLANE_ROUTES) {
    if (r.when && !r.when.test(text)) continue;
    const out = r.run(text);
    if (out) return out;
  }
  return null;
}

/* ══════════ probeAll：观察用，不是产品路径 ══════════
 *
 * 平面几何 已经是表驱动的，这里直接把整张表跑一遍，不短路。
 *   askPlane 遇到第一个非 null 就返回，probeAll 要的是「每条都给出什么」。
 *
 * 零行为变化：askPlane 一个字没动。
 */
export function probeAll(raw) {
  const text = String(raw).trim();
  const out = [];
  for (const r of PLANE_ROUTES) {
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
