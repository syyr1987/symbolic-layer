// 几何判据不用容差。
//
// 上一轮菱形判不出来，查完是「测试坐标写了 1.732，√3 的截断值」。
// 那句话对，但把问题推给了用户 —— 用这个系统的人凭什么要先知道该写多少位小数？
//
// 容差 EPS 是「我算不准，所以允许差一点」。
//   容差消失 = 算得准。算得准的前提是坐标不能是 float。
//   所以这一层把坐标换成 field.js 的 a + b√n。
//
// 判零变成「a 是不是 0、b 是不是 0」—— 精确，没有「接近」。
//   平行 = 叉积为零，零就是零。
//   垂直 = 点积为零，零就是零。
//   等长 = 长度平方相等（不比长度，比长度的平方 —— 长度可能要开方，平方不用）。
//
// 一条边界要写清楚：
//   「判相等」用精确，「比大小」用近似。这不是妥协。
//     相等问的是「是不是同一个数」，有确定答案；
//     大小问的是「谁在前面」，两个数挨得足够近时，问的人自己也不知道要几位。
//   所以锐角钝角走近似，平行垂直等长走精确。

import * as D from './field.js';

const { F, add, sub, mul, div, neg, isZero, eq, approx, str: dstr, rat, num, rad } = D;

/* ---------------- 三个真义原，换成精确运算 ---------------- */

/** 这个模块用到的概念 —— 见 algebra_ops.js 里的说明 */
export const CONCEPTS = ['叉积', '点积', '平行', '垂直', '重心', '交点', '长度'];

export const psub = (p, q) => [sub(p[0], q[0]), sub(p[1], q[1])];
export const cross = (u, v) => sub(mul(u[0], v[1]), mul(u[1], v[0]));
export const dot = (u, v) => add(mul(u[0], v[0]), mul(u[1], v[1]));

/** 长度的平方。比长度更好用 —— 不用开方，还是精确的 */
export const lenSq = u => dot(u, u);

/* ---------------- 角：由边长平方组合，不是基础量 ----------------
 *
 * 余弦定理移项：2·BA·BC·cos∠ABC = sq(A,B) + sq(B,C) − sq(A,C)
 *   两边平方，再除以 4·sq(A,B)·sq(B,C)：
 *     cos²∠ABC = (sq(A,C) − sq(A,B) − sq(B,C))² / (4·sq(A,B)·sq(B,C))
 *
 * 这个公式里没有「角」。角不是基础义原，边长平方才是 ——
 *   把角当基础，「等边对等角」和「等角对等边」就得各写一条定理；
 *   拆成边长平方，正反都是同一个公式的推论（见 docs/架构_组合义原.md）。
 */

/** cos²∠ABC，只吃三条边的平方。全程有理数，不丢精度。 */
export function cos2Of(sqAB, sqBC, sqAC) {
  const t = sub(sub(sqAC, sqAB), sqBC);
  return div(mul(t, t), mul(rat(F(4)), mul(sqAB, sqBC)));
}

/** 从三个点算 cos²∠ABC。 */
export function cos2ByPoints(A, B, C) {
  return cos2Of(lenSq(psub(A, B)), lenSq(psub(B, C)), lenSq(psub(A, C)));
}

/**
 * 两个角相等 ⟺ 它们的 cos² 相等。
 *
 * 严格说是「相等或互补」—— cos² 相等只给出 |cos| 相等。
 *   但三角形内角都在 (0,π)，两角互补意味着第三角为 0，已经不是三角形了。
 *   所以对三角形，cos² 相等就是角相等。
 *   平角、优角要另判符号，这个函数不管。
 */
export function angEqByCos2(A, B, C, S, T, U) {
  return eq(cos2ByPoints(A, B, C), cos2ByPoints(S, T, U));
}

/**
 * 反解：已知两条边和夹角余弦平方，求第三条边的平方。
 *
 *   cos² = (sqAC − sqAB − sqBC)² / (4·sqAB·sqBC)
 *   ⟹ sqAC = sqAB + sqBC ± 2·√(sqAB·sqBC·cos²)
 *
 * 两个根对应「夹角是锐角还是钝角」—— cos 的符号由分子决定，
 *   平方之后符号丢了，所以要还两个候选。
 * 返回值是数组，调用方按几何情境挑；挑不出来就说明条件不足。
 */
export function resolveThirdSq(sqAB, sqBC, cos2) {
  const base = add(sqAB, sqBC);
  // 2·|BA·BC| = 2·√(sqAB·sqBC·cos²)
  const inner = mul(sqAB, mul(sqBC, cos2));
  const root = trySqrt(inner);
  if (root === null) return [base];       // 开不出方，说明这条信息定不住方向
  const delta = mul(rat(F(2)), root);
  return [add(base, delta), sub(base, delta)];
}

/**
 * 开平方，开得出才返回。
 *   精确域里能开方的很少 —— sqAB·sqBC·cos² 通常不是完全平方数。
 *   开不出来不代表错，代表「这条路走不到精确解」，调用方据此退。
 */
function trySqrt(x) {
  const s = approx(x);
  if (s < 0) return null;
  const r = Math.sqrt(s);
  if (!Number.isFinite(r)) return null;
  const cand = rat(F(Math.round(r)));
  // 只认整根。分数根要走 rad()，而 rad 只吃整数 n。
  return eq(mul(cand, cand), x) ? cand : null;
}

/** 坐标：数字当有理数，字符串走 field 解析 */
export const P = (x, y) => [
  typeof x === 'string' ? D.parse(x) : rat(F(x)),
  typeof y === 'string' ? D.parse(y) : rat(F(y)),
];

/* ---------------- 边的状态 ---------------- */

export const OPS = {
  'edge|边': {
    of: ['polygon'],
    fn: poly => poly.n,
    why: '相邻两点连一条边，点的个数就是边的条数',
  },
  'parallel|平行': {
    of: ['edge', 'edge'],
    fn: (a, b) => isZero(cross(a.dir, b.dir)),
    why: '两条边的方向向量叉积为零',
  },
  'perpendicular|垂直': {
    of: ['edge', 'edge'],
    fn: (a, b) => isZero(dot(a.dir, b.dir)),
    why: '两条边的方向向量点积为零',
  },
  'right_angle|直角': {
    of: ['edge', 'edge'],
    fn: (a, b) => isZero(dot(a.dir, b.dir)),
    why: '夹角两边的方向向量点积为零',
  },
  'equal|相等': {
    of: ['edge', 'edge'],
    // 比长度的平方，不比长度。长度是 √(u·u)，可能开不尽；平方永远是域里的数，精确可比。
    fn: (a, b) => eq(lenSq(a.dir), lenSq(b.dir)),
    why: '两条边的长度平方相等',
  },
  'closed|封闭': {
    of: ['polygon'],
    fn: poly => {
      const n = poly.points.length;
      return isZero(lenSq(psub(poly.edges[n - 1].to, poly.edges[0].from)));
    },
    why: '最后一条边的终点回到第一条边的起点',
  },
  // 大小只能近似 —— 见文件头那条边界
  'acute_angle|锐角': {
    of: ['edge', 'edge'],
    fn: (a, b) => approx(dot(a.dir, b.dir)) > 0,
    why: '夹角余弦为正（大小比较走近似，见文件头）',
  },
  'obtuse_angle|钝角': {
    of: ['edge', 'edge'],
    fn: (a, b) => approx(dot(a.dir, b.dir)) < 0,
    why: '夹角余弦为负（大小比较走近似，见文件头）',
  },
};

/* ---------------- 点 → 边 ---------------- */

export function polygon(points) {
  const n = points.length;
  const edges = [];
  for (let i = 0; i < n; i++) {
    const from = points[i];
    const to = points[(i + 1) % n];
    edges.push({ i, from, to, dir: psub(to, from) });
  }
  return { points, edges, n };
}

/* ---------------- 条件落地 ---------------- */

export function checkCond(poly, cond) {
  const op = OPS[cond.s];
  if (!op) return { ok: null, why: `没有「${cond.s}」这个判定函数` };

  if (cond.s === 'edge|边') {
    const n = poly.n, need = cond.n || 1;
    return { ok: cond.exact ? n === need : n >= need, hit: n, need, how: op.why };
  }

  if (cond.s === 'closed|封闭') {
    const r = op.fn(poly);
    return { ok: r, hit: r ? 1 : 0, need: 1, how: op.why };
  }

  const pairs = [];
  for (let i = 0; i < poly.n; i++) {
    for (let j = i + 1; j < poly.n; j++) {
      const adjacent = (j === i + 1) || (i === 0 && j === poly.n - 1);
      pairs.push({ a: poly.edges[i], b: poly.edges[j], adjacent });
    }
  }

  let hit = 0;
  const hits = [];
  if (cond.s === 'parallel|平行') {
    const used = new Set();
    for (const p of pairs) {
      if (p.adjacent) continue;
      if (used.has(p.a.i) || used.has(p.b.i)) continue;
      if (op.fn(p.a, p.b)) { used.add(p.a.i); used.add(p.b.i); hit++; hits.push([p.a.i, p.b.i]); }
    }
  } else if (cond.s === 'equal|相等') {
    if (cond.rel === 'adjacent') {
      for (let i = 0; i < poly.n; i++) {
        const a = poly.edges[i], b = poly.edges[(i + 1) % poly.n];
        if (op.fn(a, b)) { hit++; hits.push(i); }
      }
    } else if (cond.rel === 'legs') {
      const a = poly.edges[1], b = poly.edges[3];
      if (a && b && op.fn(a, b)) { hit++; hits.push(1); }
    } else {
      // 按长度平方分组。key 用精确写法，不是 toFixed —— toFixed 又把精度问题请回来了
      const byLen = new Map();
      for (const e of poly.edges) {
        const L = dstr(lenSq(e.dir));
        byLen.set(L, (byLen.get(L) || 0) + 1);
      }
      hit = Math.max(0, ...byLen.values());
    }
  } else if (cond.s === 'right_angle|直角' || cond.s === 'acute_angle|锐角' || cond.s === 'obtuse_angle|钝角') {
    for (let i = 0; i < poly.n; i++) {
      const a = poly.edges[(i - 1 + poly.n) % poly.n];
      const b = poly.edges[i];
      const u = a.dir;
      const v = [neg(b.dir[0]), neg(b.dir[1])];
      if (op.fn({ dir: u }, { dir: v })) { hit++; hits.push(i); }
    }
  } else {
    for (const p of pairs) if (!p.adjacent && op.fn(p.a, p.b)) hit++;
  }

  const need = cond.n || 1;
  let ok;
  if (cond.exact) ok = hit === need;
  else ok = hit >= need;
  if (cond.only) ok = hit === need;
  return { ok, hit, need, how: op.why, at: hits };
}

export function expand(def, shapeDefs) {
  const out = [];
  if (def.extends && shapeDefs[def.extends]) out.push(...expand(shapeDefs[def.extends], shapeDefs));
  for (const a of (def.add || [])) out.push(a);
  return out;
}

export function classify(points, shapeDefs, zhOf) {
  const poly = polygon(points);
  const out = [];
  for (const [id, def] of Object.entries(shapeDefs)) {
    const conds = expand(def, shapeDefs);
    const rs = conds.map(c => ({ cond: c, r: checkCond(poly, c) }));
    if (rs.some(x => x.r.ok === null)) continue;
    if (rs.every(x => x.r.ok)) {
      out.push({ id, zh: zhOf ? zhOf(id) : id, conds: rs.length, detail: rs });
    }
  }
  out.sort((a, b) => b.conds - a.conds);
  return { poly, hits: out };
}

/** 一条边的长度，写成人话（含根号形式） */
export function edgeLenStr(e) {
  const s = lenSq(e.dir);
  // 长度 = √(lenSq)。能开尽就开，开不尽就写 √
  return '√(' + dstr(s) + ')';
}

/* ---------------- 几何问题 → 代数方程 ---------------- */

/**
 * 两条直线求交点。
 *
 * 这是打通的那一步：几何问「这两条线在哪儿碰头」，
 *   答案是解一个一次方程 —— 几何问题变成代数问题，解完再回到几何。
 *
 *   直线一：P = P1 + t·u      （u = P2 - P1）
 *   直线二：Q = P3 + s·v      （v = P4 - P3）
 *   碰头就是 P = Q：  P1 + t·u = P3 + s·v
 *   两边叉乘 v（把 s·v 这一项叉掉）：
 *     t·(u × v) = (P3 - P1) × v
 *     t = ((P3 - P1) × v) / (u × v)
 *
 * u × v = 0 就是平行（或重合）—— 分母是 0，没有唯一交点。
 *   这跟算术里「不能除以 0」是同一件事，不是特例。
 */
export function intersect(p1, p2, p3, p4) {
  const u = psub(p2, p1);
  const v = psub(p4, p3);
  const den = cross(u, v);
  if (isZero(den)) {
    // 平行。可能是重合（同一条线），也可能真的不相交
    const same = isZero(cross(psub(p3, p1), u));
    return { ok: false, why: same ? '两条线重合 —— 交点是整条线，不是一点' : '两条线平行，不相交' };
  }
  const t = div(cross(psub(p3, p1), v), den);
  const x = add(p1[0], mul(t, u[0]));
  const y = add(p1[1], mul(t, u[1]));
  return { ok: true, p: [x, y], t };
}

/** 两点是不是同一个点 */
export const samePoint = (p, q) => eq(p[0], q[0]) && eq(p[1], q[1]);

/** 交点写成人话 */
export function pointStr(p) {
  return `(${dstr(p[0])}, ${dstr(p[1])})`;
}

/**
 * 三角形的重心：三条中线的交点。
 *   中点 = 两端平均；中线 = 顶点到对边中点。
 *   三条中线交于一点 —— 这件事用代数算出来，不是背的。
 */
export function centroid(A, B, C) {
  const TWO = rat(F(2));
  const mid = (p, q) => [div(add(p[0], q[0]), TWO), div(add(p[1], q[1]), TWO)];

  const r1 = intersect(A, mid(B, C), B, mid(A, C));
  const r2 = intersect(A, mid(B, C), C, mid(A, B));
  if (!r1.ok || !r2.ok) return { ok: false, why: '中线居然不交 —— 这不可能是三角形' };
  // 点相等要两个坐标分别比 —— 一个点不是一个数，是一对数
  const same = eq(r1.p[0], r2.p[0]) && eq(r1.p[1], r2.p[1]);
  // 三线共点是算出来的结论：任意两条的交，第三条也过它
  return { ok: true, p: r1.p, concurrent: same };
}
