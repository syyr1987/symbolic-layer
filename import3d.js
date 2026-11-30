/**
 * 3D → 符号：从几何体反推这是什么图形。
 *
 * 为什么这是闭环的右半边
 * ──────────────────────
 * export3d.js 做的是「符号 → 几何体」：给定 `正方体 ABCD-A1B1C1D1`，
 *   算出顶点坐标，导出 OBJ。
 *
 * 但那条路是单向的。符号层说「这是正方体」，几何体只是它的一个投影。
 * 要是符号层说错了呢？OBJ 会忠实地把一个错误的正方体导出来 —— 看不出任何问题。
 *
 * 这一层反过来：**几何体没有名字，只有顶点和面。**
 *   从这些坐标和连接关系，反推「这到底是什么」。
 *
 * 关键在于：**几何体不认识 A、B、C。** 它只有一堆点。
 *   顶点名是符号层贴上去的标签，不是几何的一部分。
 *   正方体的 8 个顶点有 48 种等价标法（24 种旋转 × 2 种镜像），
 *   每一种都是同一个正方体。
 *
 *   这件事符号层是看不见的 —— 它拿到题面就假设「A 就是 A」。
 *   现实层能看见：**名字是有歧义的，形状不是。**
 *
 * 现在做到哪一步
 * ──────────────
 *   ✅ 读 OBJ（含 f 1/2/3 这种带斜杠的写法、负索引）
 *   ✅ 算拓扑（V/E/F、欧拉特征、每个面的边数分布）
 *   ✅ 按拓扑 + 度量识别是哪个图形
 *   ✅ 报告：拓扑相同但度量不同的情况（cube vs cuboid）
 *   ⬜ 顶点命名 —— 从形状反推哪个点该叫 A。这需要枚举对称群，
 *      留到真正要用的时候再做，现在先能认出「是什么」。
 */

const EPS = 1e-9;

/**
 * 读 OBJ。
 *
 * 支持：
 *   - `v x y z`（忽略后面的 w）
 *   - `f 1 2 3`、`f 1/1 2/2 3/3`、`f 1//1 2//2 3//3`、`f 1/1/1 ...`
 *   - 负索引（OBJ 规范里 -1 表示最后一个顶点）
 *
 * 不支持：多对象（o/g 分组）。真遇到多对象时，把所有顶点面合在一起读 ——
 *   对识别单图形没影响，对多图形会识别失败，那正是应该失败的时候。
 */
export function readOBJ(text) {
  const verts = [];
  const faces = [];
  let lineNo = 0;

  for (const raw of String(text).split('\n')) {
    lineNo++;
    const l = raw.trim();
    if (!l || l.startsWith('#')) continue;

    if (l.startsWith('v ')) {
      const parts = l.split(/\s+/).slice(1);
      const p = parts.slice(0, 3).map(Number);
      if (p.length < 3 || p.some(x => isNaN(x))) {
        throw new Error(`第 ${lineNo} 行顶点坐标读不出来：${l}`);
      }
      verts.push(p);
      continue;
    }

    if (l.startsWith('f ')) {
      const idx = l.split(/\s+/).slice(1)
        .map(t => parseInt(t.split('/')[0], 10))
        .filter(x => !isNaN(x))
        .map(i => (i > 0 ? i - 1 : verts.length + i));
      if (idx.some(i => i < 0 || i >= verts.length)) {
        throw new Error(`第 ${lineNo} 行面索引越界：${l}`);
      }
      if (idx.length >= 3) faces.push(idx);
    }
  }

  if (!verts.length) throw new Error('这个 OBJ 里没有顶点');
  if (!faces.length) throw new Error('这个 OBJ 里没有面 —— 只有点的文件认不出形状');
  return { verts, faces };
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const len = v => Math.hypot(v[0], v[1], v[2]);

/** 拓扑：顶点数、棱数、面数、欧拉特征、面的边数分布。 */
export function topology(mesh) {
  const edgeSet = new Set();
  for (const f of mesh.faces) {
    for (let i = 0; i < f.length; i++) {
      const a = f[i], b = f[(i + 1) % f.length];
      edgeSet.add(Math.min(a, b) + '-' + Math.max(a, b));
    }
  }
  const deg = {};
  for (const f of mesh.faces) deg[f.length] = (deg[f.length] || 0) + 1;

  return {
    V: mesh.verts.length,
    E: edgeSet.size,
    F: mesh.faces.length,
    euler: mesh.verts.length - edgeSet.size + mesh.faces.length,
    deg,
    edges: [...edgeSet].map(s => s.split('-').map(Number)),
  };
}

/**
 * 棱长分组。
 *
 * 为什么要分组：正方体和长方体的拓扑完全一样（8 顶点、12 棱、6 个四边形面），
 *   区别只在**棱长**。正方体 12 条全等；长方体分三组，每组 4 条。
 *   拓扑识别不出这个区别 —— 必须量长度。
 *
 * 分组用容差聚类，不是精确相等：OBJ 里的坐标可能带浮点误差（Blender 导出常见）。
 */
export function edgeLengths(mesh, topo) {
  const L = topo.edges.map(([a, b]) => len(sub(mesh.verts[a], mesh.verts[b])));
  const groups = [];
  for (const x of L) {
    let hit = groups.find(g => Math.abs(g.val - x) < Math.max(1e-6, x * 1e-6));
    if (hit) hit.n++;
    else groups.push({ val: x, n: 1 });
  }
  groups.sort((a, b) => a.val - b.val);
  return { lengths: L, groups };
}

/**
 * 内置图形的签名 —— 拓扑 + 度量判据。
 *
 * 度量不能写死成「几组」，因为长方体本身就分好几种：
 *   2×3×1 → 三组各 4 条；2×1×1 → 两组（8 条 1、4 条 2）。
 *   SHAPES 里的 cuboid 恰好是 2×1×1，写死 [4,4,4] 会连自己的导出都认不出。
 *   第一版就是这么错的：cube 认出来了，cuboid 报「棱长分成 2 组」。
 *
 * 所以度量写成谓词：cube = 全等，cuboid = 不全等，其余交给拓扑。
 */
const SIGNATURES = [
  {
    kind: 'cube',
    cn: '立方体',
    V: 8, E: 12, F: 6,
    deg: { 4: 6 },
    metric: g => g.length === 1,          // 12 条棱全等
    why: '12 条棱全等',
  },
  {
    kind: 'cuboid',
    cn: '长方体',
    V: 8, E: 12, F: 6,
    deg: { 4: 6 },
    metric: g => g.length >= 2,           // 不全等就是长方体
    why: '棱长不全等',
  },
  {
    kind: 'pyramid',
    cn: '正四棱锥',
    V: 5, E: 8, F: 5,
    deg: { 3: 4, 4: 1 },                  // 4 个三角侧面 + 1 个四边形底面
    metric: g => g.length <= 2,           // 底棱一组、侧棱一组（全等时也认）
    why: '底面四棱全等、侧棱全等',
  },
];

function degMatch(a, b) {
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  if (ka.join() !== kb.join()) return false;
  return ka.every(k => a[k] === b[k]);
}

/**
 * 识别几何体是什么。
 *
 * 返回 { kind, cn, match, candidates, reason }
 *   match=true 表示唯一命中；false 时 candidates 列出拓扑相同但度量不同的候选。
 *
 * 为什么可能不唯一：cube 和 cuboid 的拓扑一模一样。
 *   如果棱长量出来是三组各 4 条但**三组相等**，那其实是正方体，
 *   该报 cube 还是 cuboid？—— 报 cube（更具体的描述优先）。
 *   但反过来，如果是三组不等，那就是 cuboid，不能报 cube。
 */
export function recognize(mesh) {
  const topo = topology(mesh);
  const { groups } = edgeLengths(mesh, topo);

  // 拓扑先筛
  const topoHit = SIGNATURES.filter(s =>
    s.V === topo.V && s.E === topo.E && s.F === topo.F && degMatch(s.deg, topo.deg));

  if (!topoHit.length) {
    return {
      match: false,
      kind: null,
      candidates: [],
      topo,
      reason: `拓扑对不上任何已知图形：${topo.V} 顶点 / ${topo.E} 棱 / ${topo.F} 面，` +
              `面的边数分布 ${JSON.stringify(topo.deg)}，欧拉特征 ${topo.euler}`,
    };
  }

  // 度量再筛
  const metricHit = topoHit.filter(s => s.metric(groups));

  if (!metricHit.length) {
    return {
      match: false,
      kind: null,
      candidates: topoHit.map(s => s.kind),
      topo,
      edgeGroups: groups,
      reason: `拓扑像 ${topoHit.map(s => s.cn).join(' 或 ')}，` +
              `但棱长分成了 ${groups.length} 组（${groups.map(g => g.n).join('/')}），` +
              `不满足任何一个的判据（${topoHit.map(s => s.why).join('、')}）`,
    };
  }

  // 多个命中时取第一个 —— SIGNATURES 里 cube 排在 cuboid 前面，
  //   所以「三组棱长恰好相等」会判成 cube，这是对的：更具体的优先。
  const hit = metricHit[0];
  return {
    match: true,
    kind: hit.kind,
    cn: hit.cn,
    candidates: metricHit.map(s => s.kind),
    topo,
    edgeGroups: groups,
  };
}

/**
 * 端到端：一段 OBJ 文本 → 这是什么。
 */
export function identify(objText) {
  return recognize(readOBJ(objText));
}
