// 边的状态不是查表，是算出来的。
//
// 上一轮我把「平行」「垂直」「直角」当义原补进了库里 —— 那是拿词当义原的第二层错误。
//   「平行」不是不可再分的东西，它是「两条边的方向向量叉积为零」这件事的名字。
//   「垂直」是点积为零。「相等」是长度差为零。
//   真的不可再分的只有三个：向量减法、叉积、点积。剩下全是它们的结果。
//
// 这就是解析几何的做法：图形不是画出来的形状，是坐标加约束。
//   边有坐标 → 能算方向向量 → 能算叉积点积 → 边是什么状态就出来了。
//   义原在这一层才落地：不是「平行」这个词，是叉积这个函数。

const EPS = 1e-9;

/* ---------------- 三个真义原：减、叉、点 ---------------- */

/** 两点之差就是一条边的方向向量 */
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];

/** 叉积。为零 ⇔ 两向量共线 ⇔ 平行 */
export const cross = (u, v) => u[0] * v[1] - u[1] * v[0];

/** 点积。为零 ⇔ 两向量垂直 */
export const dot = (u, v) => u[0] * v[0] + u[1] * v[1];

/** 长度。不是义原，是点积开方 —— len² = u·u */
export const len = u => Math.sqrt(dot(u, u));

const isZero = x => Math.abs(x) < EPS;

/* ---------------- 边的状态：全是函数，不是词 ---------------- */

export const OPS = {
  // 边数不是算出来的，是数的 —— 但「数」也是函数，不是查表。
  'edge|边': {
    of: ['polygon'],
    fn: (poly) => poly.n,
    count: true,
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
    fn: (a, b) => isZero(len(a.dir) - len(b.dir)),
    why: '两条边的长度差为零',
  },
  'closed|封闭': {
    of: ['polygon'],
    fn: (poly) => {
      const n = poly.points.length;
      const last = poly.edges[n - 1];
      const first = poly.edges[0];
      return isZero(len(sub(last.to, first.from)));
    },
    why: '最后一条边的终点回到第一条边的起点',
  },
  'acute_angle|锐角': {
    of: ['edge', 'edge'],
    fn: (a, b) => dot(a.dir, b.dir) > EPS,
    why: '夹角余弦为正',
  },
  'obtuse_angle|钝角': {
    of: ['edge', 'edge'],
    fn: (a, b) => dot(a.dir, b.dir) < -EPS,
    why: '夹角余弦为负',
  },
};

/* ---------------- 点 → 边 ---------------- */

/**
 * 一串点围成一个多边形。
 * 边不是写出来的，是相邻两点减出来的 —— 这跟课本「首尾相接」是同一件事。
 */
export function polygon(points) {
  const n = points.length;
  const edges = [];
  for (let i = 0; i < n; i++) {
    const from = points[i];
    const to = points[(i + 1) % n];
    edges.push({ i, from, to, dir: sub(to, from) });
  }
  return { points, edges, n };
}

/* ---------------- 把 shape_defs 的条件落到这个多边形上 ---------------- */

/**
 * 判一条条件成不成立。
 *   cond 来自 shape_defs：{ s: 义原id, n: 个数, only: 恰好, exact: 恰好n个 }
 * 返回 { ok, hit, need, how }
 */
export function checkCond(poly, cond) {
  const op = OPS[cond.s];
  if (!op) return { ok: null, why: `没有「${cond.s}」这个判定函数` };

  // 边数是数出来的，不是判出来的
  if (cond.s === 'edge|边') {
    const n = poly.n, need = cond.n || 1;
    return { ok: cond.exact ? n === need : n >= need, hit: n, need, how: op.why };
  }

  // 封闭是整条多边形的事，不是两条边之间的事
  if (cond.s === 'closed|封闭') {
    const r = op.fn(poly);
    return { ok: r, hit: r ? 1 : 0, need: 1, how: op.why };
  }

  // 平行：只数「对边」—— 相邻边天然相交，不算
  //   这不是特例，是几何事实：相邻两边共点，不平行；对边才可能平行。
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
    // 平行数「组」：一条边只算一次，不重复计
    const used = new Set();
    for (const p of pairs) {
      if (p.adjacent) continue;
      if (used.has(p.a.i) || used.has(p.b.i)) continue;
      if (op.fn(p.a, p.b)) { used.add(p.a.i); used.add(p.b.i); hit++; hits.push([p.a.i, p.b.i]); }
    }
  } else if (cond.s === 'equal|相等') {
    // 「邻边相等」不是「任意两条边相等」。
    //   矩形两条长也相等，可它不是菱形 —— 限定错了，矩形就被判成菱形。
    if (cond.rel === 'adjacent') {
      for (let i = 0; i < poly.n; i++) {
        const a = poly.edges[i], b = poly.edges[(i + 1) % poly.n];
        if (op.fn(a, b)) { hit++; hits.push(i); }
      }
    } else if (cond.rel === 'legs') {
      // 两腰：夹在两条平行边之间的那两条 —— 四边形里就是第 1 和第 3 条
      const a = poly.edges[1], b = poly.edges[3];
      if (a && b && op.fn(a, b)) { hit++; hits.push(1); }
    } else {
      // 不限定就是按长度分组，每组 k 条算 k 条边相等
      const byLen = new Map();
      for (const e of poly.edges) {
        const L = len(e.dir).toFixed(6);
        byLen.set(L, (byLen.get(L) || 0) + 1);
      }
      hit = Math.max(0, ...byLen.values());
    }
  } else if (cond.s === 'right_angle|直角' || cond.s === 'acute_angle|锐角' || cond.s === 'obtuse_angle|钝角') {
    // 角数「顶点」：相邻两边在公共顶点上夹的角
    for (let i = 0; i < poly.n; i++) {
      const a = poly.edges[(i - 1 + poly.n) % poly.n];
      const b = poly.edges[i];
      // 顶点处的两条边要指向外，不能一条进一条出 —— 把后一条翻过来
      const u = a.dir;
      const v = [-b.dir[0], -b.dir[1]];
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

/* ---------------- 一个多边形，能归到哪些图形 ---------------- */

/**
 * 拿 shape_defs 逐条试。条件全过的就是它。
 * 返回按「条件最多」排 —— 正方形满足矩形也满足四边形，它是正方形。
 */
export function classify(points, shapeDefs, zhOf) {
  const poly = polygon(points);
  const out = [];
  for (const [id, def] of Object.entries(shapeDefs)) {
    const conds = expand(def, shapeDefs);
    const rs = conds.map(c => ({ cond: c, r: checkCond(poly, c) }));
    if (rs.some(x => x.r.ok === null)) continue;  // 有判不了的，不算
    if (rs.every(x => x.r.ok)) {
      out.push({ id, zh: zhOf ? zhOf(id) : id, conds: rs.length, detail: rs });
    }
  }
  out.sort((a, b) => b.conds - a.conds);
  return { poly, hits: out };
}

/** 沿 extends 展开成完整条件表 */
export function expand(def, shapeDefs) {
  const out = [];
  if (def.extends && shapeDefs[def.extends]) out.push(...expand(shapeDefs[def.extends], shapeDefs));
  for (const a of (def.add || [])) out.push(a);
  return out;
}
