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
import { parse } from './prove.js';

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
  /* 用 parse，不用正则。
   *
   *   /^in\(([^,]+), ([^)]+)\)$/ 的 `[^,]+` 不含逗号，而线改成项之后参数是
   *   `line(A,B)`，第一个逗号在 `line(A` 里面 —— 正则停在那儿，一条也匹配不到。
   *   于是 lines / planes 全空，verifyClosure 的两个大循环一次都不进，
   *   checked 恒为 0，报「0 错 0 缺」。
   *
   *   这是本次改造里第三次遇到同一个模式（closure 的论域、oracle 的 dirOf、
   *   还有这里）。教训：项化之后，凡是拿正则拆参数的地方都要过一遍。
   */
  for (const f of base) {
    const p = parse(f);
    if (!p || p.pred !== 'in' || p.args.length !== 2) continue;
    const lineArg = p.args[0], planeArg = p.args[1];
    lines.add(lineArg);
    planes.add(planeArg);
    if (!ptsOf.has(planeArg)) ptsOf.set(planeArg, new Set());
    for (const v of String(lineArg).match(VERT_RE) || []) ptsOf.get(planeArg).add(v);
  }
  return { base, lines, planes, ptsOf };
}

/**
 * 跑一遍全量校验。
 * @returns {{kind, checked, bad, ok}}
 */
export function verifyClosure(kind, cl) {
  /* 坐标数值化 —— prism3 的 C 分量故意存精确串 '√3'。
   *
   *   谓词层（perp_ll / para_ll 的判定）靠精确零，所以 solid_prove 里
   *   C 点写 '√3' 不写 1.7320508。但 oracle 是拿浮点算几何的，字符串参与
   *   减法变 NaN，norm 对 NaN 返回 null，dot 在 null 上取下标直接抛错 ——
   *   异常被外层 catch 吃掉，报出来是 skipped，看着像没事，实际 prism3
   *   一项都没验。这是「校验器坏了还报平安」的第二个版本。
   *
   *   只在读取时转，不动 COORDS 本身，精确性留给谓词层。
   *   转不动的（'1/2*a*√3' 这类符号式）留给 NaN，由 dirOf / normalOf 挡掉。
   */
  const toNum = (v) => {
    if (typeof v === 'number') return v;
    const s = String(v).trim();
    if (s === '√3') return Math.sqrt(3);
    if (s === '-√3') return -Math.sqrt(3);
    return Number(s);
  };
  const rawC = COORDS[kind];
  const C = {};
  for (const k of Object.keys(rawC)) {
    const v = rawC[k];
    C[k] = Array.isArray(v) ? v.map(toNum) : v;
  }
  if (!C) throw new Error(`没有 ${kind} 的坐标表，oracle 用不了`);

  /* 论域从闭包结果 cl.set 取，不从 solidFacts 取。
   *
   *   shapeOf(kind) 读的是原始事实层，prism3 的 solidFacts 只有 254 条、
   *   一条 in 都没有（三棱柱的平面关系全靠闭包推）—— 于是 lines 空、
   *   checked 恒为 0，oracle 对 prism3 完全没工作。
   *
   *   而且「两点在面内 ⇒ 线在面内」补上之后，事实层本来就不该再有 in，
   *   拿事实层当论域来源这条路会越来越空。闭包推出来的 in 才是全的。
   */
  const lines = new Set();
  const planes = new Set();
  const ptsOf = new Map();
  for (const f of cl.set) {
    const p = parse(f);
    if (!p || p.pred !== 'in' || p.args.length !== 2) continue;
    const lineArg = p.args[0], planeArg = p.args[1];
    lines.add(lineArg);
    planes.add(planeArg);
    if (!ptsOf.has(planeArg)) ptsOf.set(planeArg, new Set());
    for (const v of String(lineArg).match(VERT_RE) || []) ptsOf.get(planeArg).add(v);
  }

  /* 一条线拆成两个端点 —— 项和字符串都认。
   *
   *   原来这里写 /^([A-Z]\d?)([A-Z]\d?)$/，只认 'AB' 这种纯字符串。
   *   线改成 line(A,B) 项之后这个正则一条也匹配不到，dirOf 全返回 null，
   *   下面所有线线、线面的循环直接 continue —— checked 恒等于 0，
   *   oracle 从项化那天起就在空转，报出来的「0 错 0 缺」是因为什么都没验。
   *
   *   这是「按字符串拆线名」这个模式第三次咬人：solid_prove 的 toLineTerms、
   *   export3d 的 toScene、closure 的论域提取，都栽在同一处。
   *   项化的意义就是让结构不再编码在字符串里，所以每处拆字符串的地方都得改。
   */
  const lineEndsOf = (l) => {
    const t = String(l == null ? '' : l).trim();
    const m = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(t);
    if (m) return [m[1], m[2]];
    const ps = t.match(/[A-Z]\d?/g) || [];
    return ps.length === 2 ? ps : null;
  };

  const dirOf = l => {
    const e = lineEndsOf(l);
    if (!e || !C[e[0]] || !C[e[1]]) return null;
    const d = vec(C[e[1]], C[e[0]]);
    return d.every(Number.isFinite) ? d : null;
  };

  const normalOf = p => {
    const pts = [...(ptsOf.get(p) || [])];
    for (let i = 1; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const n = norm(cross(vec(C[pts[i]], C[pts[0]]), vec(C[pts[j]], C[pts[0]])));
        if (n && n.every(Number.isFinite)) return n;
      }
    }
    return null;
  };

  /** 这条线是不是整条躺在面里（两端点都在面上）。 */
  const liesIn = (l, p, n) => {
    const e = lineEndsOf(l);
    if (!e || !n) return false;
    const pts = [...(ptsOf.get(p) || [])];
    if (!pts.length) return false;
    const d0 = dot(n, C[pts[0]]);
    return Math.abs(dot(n, C[e[0]]) - d0) < EPS && Math.abs(dot(n, C[e[1]]) - d0) < EPS;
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
