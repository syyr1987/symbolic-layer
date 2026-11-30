/**
 * 符号 → 3D：把 SHAPES 的几何体和闭包结论导出成可看、可量、可导入的标准资产。
 *
 * 为什么要有这一层
 * ────────────────
 * 系统现在有两条验证路径：
 *   ① 闭包（closure.js）—— 符号推理，靠义原法则推
 *   ② oracle（oracle.js）—— 向量夹角，靠坐标算
 *
 * 两条都是**数字**。对不对，只能看两个数字对不对得上。
 * 对上了，可能是两条路犯了同一个错（同源失效）；对不上，可能是两边都有问题。
 *
 * 缺的第三条是**能看见**。
 *
 * 看见不是好看。看见意味着：一个不懂谓词系统的人，也能指着屏幕说
 * 「这条线和这条线确实垂直」。那是外部锚点 —— 是符号系统自己长不出来的东西。
 * 符号系统能证明自己内部一致，但证明不了自己「对」。
 * 对，需要眼睛，或者一个不归它管的尺子。
 *
 * 导出什么
 * ────────
 *   1. .obj  —— 标准 3D 格式，Blender / Three.js / 系统看图器都能开
 *   2. .json —— 给 viewer.html 用的场景数据，带每条结论的实测夹角
 */

import { SHAPES, solidFacts, COORDS } from './solid_prove.js';
import { parse } from './prove.js';

/* 线 → 两个端点。项 line(A,B) 和串 'AB' 都认。
 *   项化之后闭包里存的是 line(A,D) 这种，老正则 /^perp_ll\(([^,]+), ([^)]+)\)$/
 *   第一参 [^,]+ 会停在 line(A 那个逗号上，拆出一堆垃圾。
 *   不靠正则了，走 parse 拿参数，再用这个函数拆端点。
 */
function lineEndsOf(x) {
  const t = String(x == null ? '' : x).trim();
  const m = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(t);
  if (m) return [m[1], m[2]];
  const ps = t.match(/[A-Z][0-9]*/g) || [];
  return ps.length === 2 ? ps : null;
}
import { measure } from './world_geom.js';
import { toNum, toFloat } from './solid_exact.js';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/* 精确坐标 → 浮点坐标。画图那条路必须走这一步。
 *
 * 为什么：正三棱柱的 C 点是 "√3"，直接乘加得到 NaN，凸包直接崩。
 *   而测量那条路不能转 —— 垂直判定靠点积恰为 0，浮点永远差一点。
 *   同一个坐标表，两条路各取一套，这个函数只服务画图。 */
export function toFloatCoords(C) {
  const F = {};
  for (const [name, p] of Object.entries(C)) {
    F[name] = p.map(x => (typeof x === 'number' ? x : toFloat(toNum(x))));
  }
  return F;
}

const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norm = v => { const l = Math.hypot(...v); return l ? v.map(x => x / l) : null; };

const VERT_RE = /[A-Z][0-9]*/g;
const EPS = 1e-9;

/** 一组点的平面法线。取第一个非退化的三点叉积。 */
function planeNormal(P) {
  for (let i = 1; i < P.length; i++) {
    for (let j = i + 1; j < P.length; j++) {
      const n = cross(sub(P[i], P[0]), sub(P[j], P[0]));
      if (Math.hypot(...n) > EPS) return norm(n);
    }
  }
  return null;
}

/**
 * 把一堆顶点排成绕行顺序，法线朝外。
 *
 * 为什么需要：in() 事实里的面名是 `DABC`、`D1ABC1`、`A1ACC1` ——
 *   那是**顶点集合的写法**，不是绕序。DABC 按字面连是 D→A→B→C，
 *   画出来是个自交的蝴蝶结，不是正方形。
 *   直接用会得到翻面错乱的东西 —— 渲染出来黑一块白一块，
 *   还以为是光照写错了。
 */
function orderRing(names, C, outward) {
  const P = names.map(n => C[n]);
  if (P.length < 3) return names;
  const c = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length);
  let n = outward || planeNormal(P);
  if (!n) return names;

  // u 取「质心→第一个点」在平面内的投影方向
  let u = sub(P[0], c);
  u = sub(u, n.map(x => x * dot(u, n)));
  u = norm(u);
  if (!u) return names;
  const v = cross(n, u);

  return names
    .map((name, i) => {
      const d = sub(P[i], c);
      return { name, a: Math.atan2(dot(d, v), dot(d, u)) };
    })
    .sort((x, y) => x.a - y.a)
    .map(o => o.name);
}

/**
 * 凸包面 —— 图形真正的表面。
 *
 * 为什么不能把 in() 事实直接当面：
 *   in() 记录的是**平面**，不只表面。正方体 8 个顶点能张出 20 个平面 ——
 *   6 个表面 + 6 个对角面（A1ACC1 这种）+ 8 个切面三角形（ACB1 这种）。
 *   全画出来是个切面混乱的东西，不是正方体。
 *
 *   而 in() 区分不了「表面」和「辅助平面」—— 它本来就不该区分：
 *   平面是推理用的，表面是几何的。两件事混在一个谓词里，
 *   就得在出符号层的时候分开。
 *
 * 判据用凸包：所有点都在平面同侧 → 是表面。
 *   正方体/长方体/正四棱锥都是凸的，凸包就是表面，没有多余。
 *   凹多面体不适用 —— 现在没有，真要做的时候再说，别提前防。
 */
/* ══════════ 曲面离散化 ══════════
 *
 * 多面体的点是**几何事实**，曲面的网格点是**画图需要**。这个区分不能糊：
 *   球心 O 是事实（它能参与谓词、能被 measure），
 *   经纬网格上那个 (30°, 45°) 的点不是 —— 换个分段数它就不存在了。
 *
 * 所以网格点统一 _ 开头命名 + hidden:true：进 proj 表是为了让投影和深度排序算得出来，
 * 但不进标签、不进 bottomLabels、不进任何谓词。
 *
 * 分段数不写死在这里。调用方给 n，这里只负责按 n 生成并报出弦高误差 ——
 * 「这个球是不是够圆」是画图那条路要回答的问题，不是几何事实。
 */

/** 以 w 为轴建一组正交基。w 接近 ±z 时换参考轴，否则叉乘退化成零向量。 */
function basisOf(w) {
  const t = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
  const u = norm(cross(t, w));
  return [u, cross(w, u)];
}

/** 圆上 n 个点。prefix 决定名字，radiusOf 允许逐点变半径（圆台、旋转体要用）。 */
function ring(center, u, v, radiusOf, n, prefix) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const th = 2 * Math.PI * i / n;
    const r = radiusOf(i);
    if (r < EPS) { out.push({ name: `${prefix}_0`, p: center.slice(), hidden: true, dup: true }); continue; }
    out.push({
      name: `${prefix}_${i}`,
      p: [
        center[0] + r * (Math.cos(th) * u[0] + Math.sin(th) * v[0]),
        center[1] + r * (Math.cos(th) * u[1] + Math.sin(th) * v[1]),
        center[2] + r * (Math.cos(th) * u[2] + Math.sin(th) * v[2]),
      ],
      hidden: true,
    });
  }
  return out;
}

/** 环上的边：i → i+1。退化成一点的地方跳过。 */
function ringEdges(names, dupFlags) {
  const out = [];
  const n = names.length;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    if (dupFlags[i] && dupFlags[j]) continue;
    out.push({ a: names[i], b: names[j] });
  }
  return out;
}

export function tessellate(surface, Cf, nIn) {
  const n = nIn || 48;
  const verts = [];
  const faces = [];
  const edges = [];
  let err = { n, chord: 0, r: 1 };

  const push = (list) => { for (const x of list) verts.push(x); };
  const names = (list) => list.map(x => x.name);
  const dups = (list) => list.map(x => !!x.dup);

  switch (surface.type) {
    /* ── 球 ──
     * 经纬网格。nu 条经线、nv 圈纬线。球对称，不用管轴朝哪。
     * 极点是单点，所以最上最下两圈是三角形，中间是四边形。
     * 误差看纬线方向：nv 越大，两极附近的折面越贴球面。 */
    case 'sphere': {
      const c = Cf[surface.c];
      const r = surface.r;
      const nu = n;
      const nv = Math.max(6, Math.round(n / 2));
      const N = '_s_N', S = '_s_S';
      verts.push({ name: N, p: [c[0], c[1], c[2] + r], hidden: true });
      verts.push({ name: S, p: [c[0], c[1], c[2] - r], hidden: true });

      for (let i = 0; i < nu; i++) {
        const th = 2 * Math.PI * i / nu;
        for (let j = 1; j < nv; j++) {
          const ph = Math.PI * j / nv;
          verts.push({
            name: `_s_${i}_${j}`,
            p: [
              c[0] + r * Math.sin(ph) * Math.cos(th),
              c[1] + r * Math.sin(ph) * Math.sin(th),
              c[2] + r * Math.cos(ph),
            ],
            hidden: true,
          });
        }
      }
      const at = (i, j) => `_s_${(i % nu + nu) % nu}_${j}`;

      for (let i = 0; i < nu; i++) {
        faces.push([N, at(i, 1), at(i + 1, 1)]);
        faces.push([S, at(i + 1, nv - 1), at(i, nv - 1)]);
        for (let j = 1; j < nv - 1; j++) {
          faces.push([at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]);
        }
      }
      // 纬线
      for (let j = 1; j < nv; j++) {
        for (let i = 0; i < nu; i++) edges.push({ a: at(i, j), b: at(i + 1, j) });
      }
      // 经线
      for (let i = 0; i < nu; i++) {
        edges.push({ a: N, b: at(i, 1) });
        for (let j = 1; j < nv - 1; j++) edges.push({ a: at(i, j), b: at(i, j + 1) });
        edges.push({ a: at(i, nv - 1), b: S });
      }
      err = { n: nv, chord: r * (1 - Math.cos(Math.PI / nv)), r };
      break;
    }

    /* ── 圆锥 ──
     * 顶点 P、底面圆心 O、半径 r。轴 PO⊥底面。
     * 侧面是 n 个三角形（P + 相邻两底点）—— 这是唯一诚实的画法：
     *   侧面本来就是曲面，三角形是它的近似，近似到什么程度由 n 决定。 */
    case 'cone': {
      const P = Cf[surface.apex], O = Cf[surface.base];
      const r = surface.r;
      const w = norm(sub(P, O));
      const [u, v] = basisOf(w);
      const base = ring(O, u, v, () => r, n, '_c');
      push(base);
      const bn = names(base);

      for (let i = 0; i < n; i++) {
        faces.push([surface.apex, bn[i], bn[(i + 1) % n]]);
      }
      faces.push(bn.slice());
      edges.push(...ringEdges(bn, dups(base)));
      for (let i = 0; i < n; i++) edges.push({ a: surface.apex, b: bn[i] });
      err = { n, chord: r * (1 - Math.cos(Math.PI / n)), r };
      break;
    }

    /* ── 圆柱 / 圆台 ──
     * 上下两个圆，侧面 n 个四边形。圆台只是上下半径不同，共用一条实现。 */
    case 'cylinder':
    case 'frustum': {
      const A = Cf[surface.a], B = Cf[surface.b];
      const r1 = surface.type === 'cylinder' ? surface.r : surface.r1;
      const r2 = surface.type === 'cylinder' ? surface.r : surface.r2;
      const w = norm(sub(B, A));
      const [u, v] = basisOf(w);
      const lo = ring(A, u, v, () => r1, n, '_d');
      const hi = ring(B, u, v, () => r2, n, '_u');
      push(lo); push(hi);
      const ln = names(lo), hn = names(hi);

      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        faces.push([ln[i], ln[j], hn[j], hn[i]]);
      }
      faces.push(ln.slice());
      faces.push(hn.slice());
      edges.push(...ringEdges(ln, dups(lo)));
      edges.push(...ringEdges(hn, dups(hi)));
      for (let i = 0; i < n; i++) edges.push({ a: ln[i], b: hn[i] });
      err = { n, chord: Math.max(r1, r2) * (1 - Math.cos(Math.PI / n)), r: Math.max(r1, r2) };
      break;
    }

    /* ── 旋转体 ──
     * 母线折线绕轴旋转一周。这是最通用的那个：圆柱是矩形绕边、
     * 圆锥是直角三角形绕直角边、圆台是直角梯形绕直角腰、球是半圆绕直径。
     *
     * profile 是 [半径, 沿轴高度] 折线。半径 0 的点落在轴上，
     * 旋转一整圈还是那一个点 —— 不能生成 n 个重合点，否则面会退化。 */
    case 'revolution': {
      const A = Cf[surface.axis[0]], B = Cf[surface.axis[1]];
      const w = norm(sub(B, A));
      const [u, v] = basisOf(w);
      const prof = surface.profile;
      const m = prof.length;

      const grid = [];
      for (let k = 0; k < m; k++) {
        const [rr, zz] = prof[k];
        const center = [A[0] + w[0] * zz, A[1] + w[1] * zz, A[2] + w[2] * zz];
        const row = ring(center, u, v, () => rr, n, `_r${k}`);
        // 轴上点整行合并成一个
        if (rr < EPS) {
          verts.push({ name: `_r${k}_0`, p: center.slice(), hidden: true });
          grid.push(new Array(n).fill(`_r${k}_0`));
        } else {
          push(row);
          grid.push(names(row));
        }
      }

      for (let k = 0; k < m - 1; k++) {
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n;
          const q = [grid[k][i], grid[k][j], grid[k + 1][j], grid[k + 1][i]];
          const uniq = [...new Set(q)];
          if (uniq.length >= 3) faces.push(uniq);
        }
      }
      for (let k = 0; k < m; k++) {
        for (let i = 0; i < n; i++) {
          const a = grid[k][i], b = grid[k][(i + 1) % n];
          if (a !== b) edges.push({ a, b });
        }
      }
      for (let k = 0; k < m - 1; k++) {
        for (let i = 0; i < n; i++) {
          const a = grid[k][i], b = grid[k + 1][i];
          if (a !== b) edges.push({ a, b });
        }
      }
      const rmax = Math.max(...prof.map(p => p[0]));
      err = { n, chord: rmax * (1 - Math.cos(Math.PI / n)), r: rmax };
      break;
    }

    default:
      throw new Error(`不认识的曲面类型 ${surface.type}`);
  }

  return { verts, faces, edges, err };
}

function hullFaces(verts, C) {
  const n = verts.length;
  const seen = new Set();
  const out = [];

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      for (let k = j + 1; k < n; k++) {
        const A = verts[i].p, B = verts[j].p, Cc = verts[k].p;
        let nrm = cross(sub(B, A), sub(Cc, A));
        if (Math.hypot(...nrm) < EPS) continue;      // 三点共线，张不出平面
        nrm = norm(nrm);
        const d0 = dot(nrm, A);

        let above = 0, below = 0;
        const on = [];
        for (let m = 0; m < n; m++) {
          const dd = dot(nrm, verts[m].p) - d0;
          if (dd > EPS) above++;
          else if (dd < -EPS) below++;
          else on.push(m);
        }
        if (above && below) continue;                // 点分布在两侧 → 不是表面

        // 同一个面会被多个三点组合重复生成，按顶点集合去重
        const key = on.slice().sort((a, b) => a - b).join('|');
        if (seen.has(key)) continue;
        seen.add(key);

        // 法线朝外。
        //   dd = dot(n, p) - d0，所有点 dd ≤ 0 说明全部落在 n 的**负侧**，
        //   也就是 n 指着图形外面 —— 这已经是朝外的，不用动。
        //   反过来 below === 0（全在正侧），n 指着内部，得翻。
        //   第一版写反了，症状是所有面法线朝里，渲染出来黑一块白一块。
        const outward = below === 0 ? nrm.map(x => -x) : nrm;
        out.push({
          idx: on,
          names: on.map(m => verts[m].name),
          normal: outward,
        });
      }
    }
  }

  // 排序之后必须验一遍绕序：极角排序只保证「绕着一个方向转」，
  //   不保证转的方向就是外法线的方向。反了的话，渲染器按右手定则算出的面法线朝里，
  //   表现是整块面被背面剔除掉 —— 看着像「这个面没画」，其实是画在背面了。
  //   这种错最难查：几何数据全对，只是顶点顺序反了。
  return out.map(f => {
    let verts = orderRing(f.names, C, f.normal);
    if (verts.length >= 3) {
      const P = verts.map(v => C[v]);
      let nw = [0, 0, 0];
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        nw[0] += (a[1] - b[1]) * (a[2] + b[2]);
        nw[1] += (a[2] - b[2]) * (a[0] + b[0]);
        nw[2] += (a[0] - b[0]) * (a[1] + b[1]);
      }
      if (dot(nw, f.normal) < 0) verts = verts.slice().reverse();
    }
    return { verts, normal: f.normal };
  });
}

/**
 * in() 事实推出来的**所有**平面 —— 包括表面、对角面、切面。
 *
 * 这些不是渲染用的表面，是推理用的平面。
 *   但它们在 3D 里是有意义的：`perp_lp(AA1, A1ACC1)` 这条结论，
 *   高亮的时候得知道 A1ACC1 是个什么样的片。
 */
export function allPlanes(kind) {
  const C = COORDS[kind];
  if (!C) throw new Error(`没有 ${kind} 的坐标表`);
  const base = solidFacts(kind);
  const sets = new Map();
  for (const f of base) {
    const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    const face = m[2];
    if (!sets.has(face)) sets.set(face, new Set());
    for (const v of m[1].match(VERT_RE) || []) sets.get(face).add(v);
  }
  return [...sets].map(([name, s]) => ({
    name,
    verts: orderRing([...s], C, null),
  }));
}

/** 导出 OBJ。 */
export function toOBJ(kind) {
  /* 直接复用 toScene —— 原来这里是独立算一遍 hullFaces，
   * 曲面体接进来之后就分岔了：OBJ 只会写出有名点，网格一个不写，
   * 导进 Blender 只剩个球心。同一条数据不该有两个来源。 */
  const sc = toScene(kind);
  const SH = SHAPES[kind];
  const idx = new Map(sc.verts.map((v, i) => [v.name, i + 1]));

  const L = [];
  L.push(`# ${SH.cn}（${kind}）—— 由 semantic-layer 从结构事实导出`);
  if (sc.mesh) {
    L.push(`# 离散化：${sc.mesh.n} 段，弦高 ${sc.mesh.chord.toFixed(4)}（世界单位）`);
    L.push(`# 顶点 ${sc.verts.length}，表面 ${sc.faces.length}，棱 ${sc.edges.length}`);
  } else {
    L.push(`# 顶点 ${sc.verts.length}，表面 ${sc.faces.length}`);
  }
  L.push('');
  for (const v of sc.verts) {
    L.push(`# ${v.name}`);
    L.push(`v ${v.p.join(' ')}`);
  }
  L.push('');
  for (const f of sc.faces) {
    L.push(`f ${f.map(n => idx.get(n)).join(' ')}`);
  }
  L.push('');
  for (const e of sc.edges) {
    L.push(`l ${idx.get(e.a)} ${idx.get(e.b)}`);
  }
  return L.join('\n') + '\n';
}

/** 两条线段的方向向量夹角（度）。 */
function angleBetween(a, b, C) {
  const d1 = sub(C[a[1]], C[a[0]]), d2 = sub(C[b[1]], C[b[0]]);
  const n1 = norm(d1), n2 = norm(d2);
  if (!n1 || !n2) return null;
  return Math.acos(Math.max(-1, Math.min(1, dot(n1, n2)))) * 180 / Math.PI;
}

/**
 * 场景 JSON —— 给 viewer.html 用。
 *
 * 带实测夹角，是为了让「看见」变成「量过」：
 *   面板上写「AB ⊥ AD，实测 90.0°」，这句话是渲染时从顶点坐标现算的，
 *   不是从闭包里抄的。两个数字并排，谁错了一眼看出来。
 */
/**
 * 场景 JSON。
 *
 * points 可以不传 —— 不传就用 SHAPES 的标准坐标（边长 1 的正方体那种）。
 * 传了就用传进来的坐标表，这是给题面层用的：题面说「棱长为 2」，
 *   它自己建好系，这里照它给的坐标画，不去猜。
 *
 * cl 传 null 时不算 claims —— 自定义坐标没有对应的闭包，
 *   硬套标准图形的结论会印出一堆「实测 45°、期望 90°」的假红。
 */
export function toScene(kind, cl, points) {
  const C = points || COORDS[kind];
  if (!C) throw new Error(`没有 ${kind} 的坐标表`);
  const SH = SHAPES[kind] || { cn: kind, edges: [] };

  /* 渲染要浮点，测量要精确 —— 两套坐标在这里分岔。
   *
   * 为什么不能只留一套：三棱柱的 C 点是 (a/2, a√3/2, 0)，精确串是 "1/2√3"，
   *   拿去算屏幕坐标会得到 NaN；而如果一律用浮点，measure 里的精确零判定就废了
   *   （垂直要靠点积精确为 0，浮点永远差一点）。
   *   所以 Cf 只喂给画图那条路，C 原样喂给 measure。
   */
  const Cf = toFloatCoords(C);

  /* 特殊点（正四棱锥底面中心 O 这类）有坐标，但不是顶点 —— 不进 OBJ。
   *
   *   它必须有坐标：claims 里要算 AC ⊥ PO 的夹角，angleBetween 拿的是 Cf。
   *   但它不能当顶点：OBJ 的顶点表决定面索引，多一个点，面索引就整体错位，
   *   而且金字塔会多出一个「第六个顶点」，看着像图形定义错了。
   *
   *   白名单写在 SHAPES[kind].specialPoints，和 solid_prove 里挡 structureFacts
   *   用的是同一份 —— 一处定义，两处生效。
   */
  const SPECIAL = new Set(SH.specialPoints || []);
  const verts = Object.entries(Cf).filter(([n]) => !SPECIAL.has(n)).map(([name, p]) => ({ name, p }));

  /* 两条路分岔：多面体走凸包，曲面体走离散化。
   *
   * 为什么不能统一：hullFaces 是 O(n³)，对 8 个顶点没问题，
   *   对球的上千个网格点会当场跑不完；而且曲面体的面本来就不是凸包面 ——
   *   球面上任意三个点张出的平面都把球切成两半，凸包会认为「没有面」。
   */
  let faces, edges, mesh = null;
  if (SH.surface) {
    const m = tessellate(SH.surface, Cf, SH.surface.n);
    verts.push(...m.verts);
    faces = m.faces;
    edges = m.edges;
    mesh = m.err;
  } else {
    faces = hullFaces(verts, Cf).map(f => f.verts);
    edges = SH.edges.map(([a, b]) => ({ a, b }));
  }

  /* 去重：perp_ll(BD, AC) 和 perp_ll(AC, BD) 是同一个命题。
     闭包里两条都存，是因为它们从不同前提推出来 —— 那是推理链的事，
     但摊在面板上，同一个事实出现两次只会让人以为数错了。
     按「谓词 + 端点集合」去重，保留先出现的（推理深度浅的那条）。 */
  const claims = [];
  const seen = new Set();
  if (cl && cl.set) {
    for (const f of cl.set) {
      const p = parse(f);
      if (!p || (p.pred !== 'perp_ll' && p.pred !== 'para_ll')) continue;
      const e1 = lineEndsOf(p.args[0]), e2 = lineEndsOf(p.args[1]);
      if (!e1 || !e2) continue;
      const ang = angleBetween(e1, e2, Cf);
      if (ang === null) continue;
      /* 去重键用端点集合，不用字符串 —— line(A,D) 和 line(D,A) 是同一条，
       *   字符串排一下也能对，但 line(A,D) 和 line(D,A) 排完都是 'line(A,D)'，
       *   所以直接对参数排就够了。 */
      const key = (p.pred === 'perp_ll' ? 'perp|' : 'para|')
        + [[...e1].sort().join(''), [...e2].sort().join('')].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      claims.push({
        f, pred: p.pred,
        a: e1.join(''), b: e2.join(''),
        measured: +ang.toFixed(4),
        expect: p.pred === 'perp_ll' ? 90 : 0,
      });
    }
  }

  /* ── 曲面体推导出的量 ──
   *
   * 为什么不放进 claims：claims 是「两条线是否垂直」这种可判真假的命题，
   *   viewer 的 checkAll 会拿 90° 去验；derived 是「母线长 2.236」这种量，
   *   没有真假，只有值。混在一起会让 checkAll 拿 90° 的标准去判 2.236，
   *   永远「对不上」—— 而且报错的地方完全不对，查起来要绕一大圈。
   *
   * 这里的数值直接来自闭包，不做二次加工。要验它对不对，去 _t_surface.mjs：
   *   那里用「从坐标直接量」和「几何退化关系」两条独立路径验，不重算同一个公式。
   */
  const derived = [];
  if (cl && cl.set) {
    const take = (f, re, n) => {
      const m = re.exec(f);
      if (!m) return;
      const args = m.slice(2, n + 1);   // m[1] 是谓词名本身，参数从 m[2] 起
      const value = +m[n + 1];
      if (!Number.isFinite(value)) return;
      /* 不截断精度。toFixed(6) 是显示需要，不是数据需要 ——
       * 数据层截断会让「量出来的 2.236067977」和「推出来的 2.236068」差 2.3e-8，
       * 而这两者本来是同一个数。测试拿它当独立锚点时，截断就成了假差异。 */
      derived.push({ f, pred: m[0].slice(0, m[0].indexOf('(')), of: args.join(','), value });
    };
    for (const f of cl.set) {
      /* 三个参数（两个点名 + 一个值）*/
      take(f, /^(slant_cone|vol_cone|lat_cone|tot_cone)\(([^,]+), ([^,]+), ([^)]+)\)$/, 3);
      take(f, /^(vol_cyl|lat_cyl|tot_cyl|gen_cyl)\(([^,]+), ([^,]+), ([^)]+)\)$/, 3);
      take(f, /^(slant_frustum|vol_frustum|lat_frustum)\(([^,]+), ([^,]+), ([^)]+)\)$/, 3);
      /* 两个参数（一个点名 + 一个值）*/
      take(f, /^(vol_sphere|area_sphere)\(([^,]+), ([^)]+)\)$/, 2);
      /* 旋转体：母线上每个拐点转一圈的轨迹圆周长。
         参数是拐点名（G0、G1……），不是几何顶点 —— 它们只在事实层存在。 */
      take(f, /^(orbit_c)\(([^,]+), ([^)]+)\)$/, 2);
      /* 正方体：体积、表面积、外接球、内切球。
         这四个谓词只有一个数值参数，没有点名可挂 —— 因为正方体只有一个
         「a」这个量，不像圆锥要用 (P, O) 认出「同一个圆锥」。
         of 会是空串，显示层按 pred 认，不用 of。 */
      take(f, /^(vol_cube|area_cube|R_cube|r_cube|vol_box|area_box|R_box)\(([^)]+)\)$/, 1);
    }
  }

  return {
    kind,
    cn: SH.cn,
    verts,
    faces,
    edges,
    /* 曲面的离散化报告：n 是分段数，chord 是弦高误差（世界单位）。
     * 多面体没有这个字段 —— 它们的顶点就是顶点，不存在「近似」。 */
    mesh,
    /* 曲面体算出来的量（母线长、侧面积、体积……）。多面体这里是空数组。 */
    derived,
    claims,
    measures: measuresOf(kind, C),
  };
}

/**
 * 每个图形要量哪些角。
 *
 * 为什么写死在这里而不是让调用方传：viewer 是给人看的，人打开就想看到
 * 「这个图能问什么」。列一批有代表性的角，比留一个空输入框有用得多。
 *
 * 每一项是 world_geom.measure 的 query，加上渲染需要的 lines（要高亮的线段）
 * 和 plane（要填色的面，可选）。
 *
 * 值可以是数组，也可以是 (V) => 数组 —— 顶点位置会变的图形（四棱锥）必须用后者，
 *   否则侧棱名字一换，清单就指到别的棱上去了。
 */
const MEASURES = {
  cube: [
    { q: { kind: 'angle_ll', l1: 'AB1', l2: 'BC1' }, lines: [['A','B1'],['B','C1']] },
    { q: { kind: 'angle_lp', line: 'AC1', plane: 'ABCD' }, lines: [['A','C1']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_pp', p1: 'A1BD', p2: 'ABCD' }, lines: [['A1','B'],['B','D'],['D','A1']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'C' }, lines: [['B','D'],['A1','B'],['A1','D'],['C','B'],['C','D']] },
    { q: { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'A' }, lines: [['B','D'],['A1','B'],['A1','D'],['A','B'],['A','D']] },
  ],
  cuboid: [
    { q: { kind: 'angle_ll', l1: 'AB1', l2: 'BC1' }, lines: [['A','B1'],['B','C1']] },
    { q: { kind: 'angle_lp', line: 'AC1', plane: 'ABCD' }, lines: [['A','C1']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_pp', p1: 'A1BD', p2: 'ABCD' }, lines: [['A1','B'],['B','D'],['D','A1']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'C' }, lines: [['B','D'],['A1','B'],['A1','D'],['C','B'],['C','D']] },
  ],
  prism3: [
    { q: { kind: 'angle_lp', line: 'AC1', plane: 'ABC' }, lines: [['A','C1']], plane: ['A','B','C'] },
    // 二面角 A1-BC-A 和面面角 A1BC-ABC 是同一个角的两条算法 ——
    //   一条在棱上投影，一条拿两个法向量。两个数对得上，说明这两条路没走岔。
    { q: { kind: 'angle_di', P: 'A1', edge: ['B','C'], Q: 'A' }, lines: [['B','C'],['A1','B'],['A1','C'],['A','B'],['A','C']] },
    { q: { kind: 'angle_pp', p1: 'A1BC', p2: 'ABC' }, lines: [['A1','B'],['B','C'],['C','A1']], plane: ['A','B','C'] },
    { q: { kind: 'angle_ll', l1: 'AB1', l2: 'BC1' }, lines: [['A','B1'],['B','C1']] },
  ],
  /* 四棱锥（顶点竖直落在某个底面顶点正上方）的测量清单 —— 动态生成。
   *
   * 为什么不写死：PA⊥底面 和 PD⊥底面 都是高考常见摆法，
   *   顶点在 D 上方时侧棱叫 PD、PA、PB、PC，写死 PA 那条会指到一条斜棱上去，
   *   算出来是个看着合理其实答错题的角。
   *
   * 顶点从坐标里认，不从名字认：底面在 z=0，唯一不在 z=0 上的点就是顶点。
   *   竖直落点 = 与顶点只差 z 的那个底面点，它和顶点的连线就是「高」。
   */
  pyramid_pa: (V) => {
    if (!V) return [];
    const names = Object.keys(V);
    const apex = names.find(n => Math.abs(toFloat(V[n][2])) > 1e-9);
    if (!apex) return [];
    const base = names.filter(n => n !== apex);
    const planeName = base.join('');
    const foot = base.find(n =>
      Math.abs(toFloat(V[apex][0]) - toFloat(V[n][0])) < 1e-9 &&
      Math.abs(toFloat(V[apex][1]) - toFloat(V[n][1])) < 1e-9);

    const out = [];
    // 高与底面成 90° —— 这一条是定义自检：
    //   算不出 90°，说明「直线与平面所成角」的算法和「顶点在底面某点正上方」这个前提对不上。
    if (foot) {
      out.push({ q: { kind: 'angle_lp', line: apex + foot, plane: planeName },
        lines: [[apex, foot]], plane: base });
    }
    // 其余三条侧棱与底面的线面角 —— 高考最常问这个，且三条互不相同
    //   （各个底面顶点到垂足的距离不一样）。
    for (const n of base) {
      if (n === foot) continue;
      out.push({ q: { kind: 'angle_lp', line: apex + n, plane: planeName },
        lines: [[apex, n]], plane: base });
    }
    // 底面每条棱上的二面角。Q 取棱外的任一底面顶点 —— 矩形的另两个顶点在棱的同一侧，
    //   所以取哪个都是同一个角，不用特意挑。
    for (let i = 0; i < base.length; i++) {
      const e1 = base[i], e2 = base[(i + 1) % base.length];
      const q = base.find(n => n !== e1 && n !== e2);
      if (!q) continue;
      out.push({ q: { kind: 'angle_di', P: apex, edge: [e1, e2], Q: q },
        lines: [[e1, e2], [apex, e1], [apex, e2]] });
    }
    return out;
  },
  pyramid: [
    { q: { kind: 'angle_lp', line: 'PA', plane: 'ABCD' }, lines: [['P','A']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_lp', line: 'PB', plane: 'ABCD' }, lines: [['P','B']], plane: ['A','B','C','D'] },
    { q: { kind: 'angle_di', P: 'P', edge: ['A','B'], Q: 'C' }, lines: [['A','B'],['P','A'],['P','B'],['C','B']] },
    { q: { kind: 'angle_di', P: 'P', edge: ['A','B'], Q: 'D' }, lines: [['A','B'],['P','A'],['P','B'],['D','A']] },
  ],
};

/** 给一个图形量出预置的那批角。 */
function measuresOf(kind, points) {
  // 大多数图形的清单是静态数组；四棱锥的清单随顶点位置变，写成函数。
  const spec = MEASURES[kind];
  const P = points || COORDS[kind];
  const list = typeof spec === 'function' ? spec(P) : (spec || []);
  const out = [];
  for (const it of list) {
    const r = measure({ kind, points: P }, it.q);
    if (!r) continue;
    out.push({
      q: it.q,
      label: labelOf(it.q),
      deg: +r.deg.toFixed(4),
      ratioName: r.ratioName,
      ratioVal: +(r.ratioName === 'sin' ? r.sin : r.cos).toFixed(6),
      signed: !!r.signed,
      exact: r.exact,
      lines: it.lines || [],
      plane: it.plane || null,
    });
  }
  return out;
}

/** 查询翻成人话 —— 侧栏直接显示这个，不用让人读 JSON。 */
function labelOf(q) {
  if (q.kind === 'angle_ll') return `${q.l1} 与 ${q.l2}`;
  if (q.kind === 'angle_lp') return `${q.line} 与平面 ${q.plane}`;
  if (q.kind === 'angle_pp') return `平面 ${q.p1} 与平面 ${q.p2}`;
  if (q.kind === 'angle_di') return `二面角 ${q.P}-${q.edge.join('')}-${q.Q}`;
  return q.kind;
}

export const EXPORT_KINDS = Object.keys(SHAPES);
