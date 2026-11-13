/**
 * 坐标 oracle —— 用向量夹角全量校验闭包
 *
 * 这个文件只算几何，不碰闭包怎么建（cl 由调用方传进来），
 * 所以 closure.js 可以放心 import 它，不会成环。
 *
 * 为什么要有它：
 *   闭包判「假」靠的是闭合世界假设 —— 算穿了还没有，就是不存在。
 *   但这个假设有个致命前提：闭包必须完备。
 *   要是义原漏了一条法则，闭包就漏结论，就会把「真的」误判成「假」，
 *   而且系统自己不知道 —— 它只是照着算，算完发现没有。
 *
 *   所以需要一个独立于推理链的裁判。坐标就是最硬的裁判：
 *   它不管义原写了什么，只算向量夹角。两边对不上，必有一边错。
 *
 * 校验五项：
 *   perp_ll / para_ll  线线垂直、平行
 *   perp_lp            线面垂直
 *   perp_pp / para_pp  面面垂直、平行
 *
 * 有一类要小心：线在面内时 |d·n| 也等于 0，跟「线平行于面」长得一样。
 *   前者根本不是垂直命题，后者是真不垂直。混在一起会把「线在面内」误算成
 *   「应该判非垂直」，于是系统没错也报错。所以要单独判线上任一点在不在面内。
 */

import { COORDS, solidFacts } from './solid_prove.js';

const EPS = 1e-9;
// 顶点名正则 —— 必须和 closure.js 保持同一套。
//   硬编码 A/B/C/D 会让任何非正方体命名的图形在 oracle 这边静默失效：
//   解析出的顶点集合是空的，「线在面里」判不出、「同一根线两种写法」认不出，
//   而且不报错 —— 校验器安静地放过一切，比报错更危险。
const VERT_RE = /[A-Z][0-9]*/g;

const vec = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norm = v => { const l = Math.hypot(...v); return l ? v.map(x => x / l) : null; };

/** 从结构事实反推图形：有哪些线、哪些面、每个面由哪些顶点组成。 */
function shapeOf(kind) {
  const base = solidFacts(kind);
  const lines = new Set();
  const planes = new Set();
  const ptsOf = new Map();
  for (const f of base) {
    const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    lines.add(m[1]);
    planes.add(m[2]);
    if (!ptsOf.has(m[2])) ptsOf.set(m[2], new Set());
    for (const v of m[1].match(VERT_RE) || []) ptsOf.get(m[2]).add(v);
  }
  return { base, lines, planes, ptsOf };
}

/**
 * 跑一遍全量校验。
 * @returns {{kind, checked, bad, ok}}
 */
export function verifyClosure(kind, cl) {
  const C = COORDS[kind];
  if (!C) throw new Error(`没有 ${kind} 的坐标表，oracle 用不了`);

  const { lines, planes, ptsOf } = shapeOf(kind);

  const dirOf = l => {
    const m = /^([A-Z]\d?)([A-Z]\d?)$/.exec(l);
    return (m && C[m[1]] && C[m[2]]) ? vec(C[m[2]], C[m[1]]) : null;
  };

  const normalOf = p => {
    const pts = [...(ptsOf.get(p) || [])];
    for (let i = 1; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const n = norm(cross(vec(C[pts[i]], C[pts[0]]), vec(C[pts[j]], C[pts[0]])));
        if (n) return n;
      }
    }
    return null;
  };

  /** 这条线是不是整条躺在面里（两端点都在面上）。 */
  const liesIn = (l, p, n) => {
    const m = /^([A-Z]\d?)([A-Z]\d?)$/.exec(l);
    if (!m || !n) return false;
    const pts = [...(ptsOf.get(p) || [])];
    if (!pts.length) return false;
    const d0 = dot(n, C[pts[0]]);
    return Math.abs(dot(n, C[m[1]]) - d0) < EPS && Math.abs(dot(n, C[m[2]]) - d0) < EPS;
  };

  const bad = [];
  let checked = 0;

  // ── 线线 ──
  // BC1 和 CB1 是同一条线段，只是写法反过来。方向相反，|cos| 会是 1，
  //   于是「BC1 ∥ CB1」被算成几何成立 —— 自己跟自己平行，是 oracle 在瞎报。
  //   按顶点集合判同一性，跳过。
  const sameLine = (a, b) => (a.match(VERT_RE) || []).sort().join('|')
                          === (b.match(VERT_RE) || []).sort().join('|');
  const L = [...lines];
  for (let i = 0; i < L.length; i++) {
    for (let j = i + 1; j < L.length; j++) {
      if (sameLine(L[i], L[j])) continue;
      const d1 = dirOf(L[i]), d2 = dirOf(L[j]);
      if (!d1 || !d2) continue;
      const cs = Math.abs(dot(norm(d1), norm(d2)));
      const geoPerp = cs < EPS;
      const geoPara = cs > 1 - EPS;
      const sPerp = cl.set.has(`perp_ll(${L[i]}, ${L[j]})`) || cl.set.has(`perp_ll(${L[j]}, ${L[i]})`);
      const sPara = cl.set.has(`para_ll(${L[i]}, ${L[j]})`) || cl.set.has(`para_ll(${L[j]}, ${L[i]})`);
      checked += 2;
      if (geoPerp !== sPerp) bad.push({ pred: 'perp_ll', goal: `perp_ll(${L[i]}, ${L[j]})`, pair: `${L[i]}/${L[j]}`, geo: geoPerp, sys: sPerp });
      if (geoPara !== sPara) bad.push({ pred: 'para_ll', goal: `para_ll(${L[i]}, ${L[j]})`, pair: `${L[i]}/${L[j]}`, geo: geoPara, sys: sPara });
    }
  }

  // ── 线面 ──
  for (const l of lines) {
    for (const p of planes) {
      const d = dirOf(l), n = normalOf(p);
      if (!d || !n) continue;
      if (liesIn(l, p, n)) continue;              // 线在面内，不是垂直命题
      const geo = Math.abs(Math.abs(dot(norm(d), n)) - 1) < EPS;
      const sys = cl.set.has(`perp_lp(${l}, ${p})`);
      checked++;
      if (geo !== sys) bad.push({ pred: 'perp_lp', goal: `perp_lp(${l}, ${p})`, pair: `${l}/${p}`, geo, sys });
    }
  }

  // ── 面面 ──
  const P = [...planes];
  for (let i = 0; i < P.length; i++) {
    for (let j = i + 1; j < P.length; j++) {
      const n1 = normalOf(P[i]), n2 = normalOf(P[j]);
      if (!n1 || !n2) continue;
      const cs = Math.abs(dot(n1, n2));
      const geoPerp = cs < EPS;
      const geoPara = cs > 1 - EPS;
      const sPerp = cl.set.has(`perp_pp(${P[i]}, ${P[j]})`) || cl.set.has(`perp_pp(${P[j]}, ${P[i]})`);
      const sPara = cl.set.has(`para_pp(${P[i]}, ${P[j]})`) || cl.set.has(`para_pp(${P[j]}, ${P[i]})`);
      checked += 2;
      if (geoPerp !== sPerp) bad.push({ pred: 'perp_pp', goal: `perp_pp(${P[i]}, ${P[j]})`, pair: `${P[i]}/${P[j]}`, geo: geoPerp, sys: sPerp });
      if (geoPara !== sPara) bad.push({ pred: 'para_pp', goal: `para_pp(${P[i]}, ${P[j]})`, pair: `${P[i]}/${P[j]}`, geo: geoPara, sys: sPara });
    }
  }

  // ok 只看错结论 ——
  //   「闭包说有、几何说没有」是把假的当真的，逻辑错了，必须阻断。
  //   「几何说有、闭包推不出」是知识不全，属于待补，不该阻断，但也不能装看不见：
  //     judge 会把这种命题判成「假」，而它其实是真的。所以这些要降级成「不知道」。
  const wrong = bad.filter(b => b.sys && !b.geo);
  const gaps = bad.filter(b => b.geo && !b.sys);
  return { kind, checked, bad, wrong, gaps, ok: wrong.length === 0 };
}

/** 直接跑并打印。命令行入口。 */
export function report(kind, res) {
  const lines = [];
  const wrong = res.bad.filter(b => b.sys && !b.geo);   // 闭包有、几何无 —— 错结论
  const gaps  = res.bad.filter(b => b.geo && !b.sys);   // 几何有、闭包无 —— 知识缺口
  lines.push(`【${kind}】校验 ${res.checked} 项`);
  lines.push(`  错结论 ${wrong.length} 项（闭包说有，几何说没有）`);
  lines.push(`  知识缺口 ${gaps.length} 项（几何说有，闭包推不出）`);
  const byPred = {};
  for (const b of res.bad) (byPred[b.pred] = byPred[b.pred] || []).push(b);
  for (const [pred, arr] of Object.entries(byPred)) {
    lines.push(`  ${pred}：${arr.length} 项`);
    for (const b of arr.slice(0, 8)) {
      lines.push(`    ${b.pair}　几何=${b.geo ? '是' : '否'}　闭包=${b.sys ? '是' : '否'}`);
    }
    if (arr.length > 8) lines.push(`    ……还有 ${arr.length - 8} 项`);
  }
  return lines.join('\n');
}

// 直接 node verify.js 就跑一遍
