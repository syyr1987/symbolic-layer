/**
 * 3D 导出层测试 —— 符号 → 可看、可量、可导入。
 *
 * 这一层验的不是「渲染好不好看」，是**几何数据对不对**：
 *   ① 凸包面数对不对（多面体表面数 = 顶点数 - 棱数 + 2，欧拉公式）
 *   ② 每个面的绕序是不是朝外（反了的话渲染翻面，但数据「看起来」没问题）
 *   ③ OBJ 的顶点/面/线行数和结构对得上
 *   ④ 每条闭包结论在空间里量出来，是否符合预期
 *
 * 第 ④ 条是重点。它不是「再算一遍」——
 *   闭包走谓词法则，这里走向量夹角，两边独立。
 *   对不上，就有一边错。
 */

import { SHAPES, COORDS, solidFacts } from './solid_prove.js';
import { buildClosure } from './closure.js';
import { toOBJ, toScene, allPlanes, EXPORT_KINDS } from './export3d.js';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, tag, extra) {
  if (cond) { pass++; return true; }
  fail++; fails.push(tag + (extra ? `  ${extra}` : ''));
  return false;
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];

/* 欧拉公式：V - E + F = 2。用来确认凸包没有多算也没有漏算。
   正方体 8 - 12 + 6 = 2 ✓；正四棱锥 5 - 8 + 5 = 2 ✓ */
const EULER = { cube: { V: 8, E: 12, F: 6 }, cuboid: { V: 8, E: 12, F: 6 }, pyramid: { V: 5, E: 8, F: 5 }, prism3: { V: 6, E: 9, F: 5 }, pyramid_pa: { V: 5, E: 8, F: 5 } };

console.log('=== 凸包面 / 网格拓扑 ===');
for (const k of EXPORT_KINDS) {
  const sc = toScene(k);
  const e = EULER[k];

  if (e) {
    ok(sc.verts.length === e.V, `${k} 顶点数`, `得到 ${sc.verts.length}，应 ${e.V}`);
    ok(sc.faces.length === e.F, `${k} 面数`, `得到 ${sc.faces.length}，应 ${e.F}`);
    ok(e.V - e.E + e.F === 2, `${k} 欧拉公式自检`);

    // 绕序：Newell 法线必须和外法线同向
    const C = COORDS[k];
    const all = sc.verts.map(v => v.p);
    const gc = [0, 1, 2].map(i => all.reduce((s, p) => s + p[i], 0) / all.length);
    let allOut = true;
    for (const f of sc.faces) {
      const P = f.map(n => C[n]);
      let nw = [0, 0, 0];
      for (let i = 0; i < P.length; i++) {
        const a = P[i], b = P[(i + 1) % P.length];
        nw[0] += (a[1] - b[1]) * (a[2] + b[2]);
        nw[1] += (a[2] - b[2]) * (a[0] + b[0]);
        nw[2] += (a[0] - b[0]) * (a[1] + b[1]);
      }
      const fc = [0, 1, 2].map(i => P.reduce((s, p) => s + p[i], 0) / P.length);
      const outward = [0, 1, 2].map(i => fc[i] - gc[i]);
      if (dot(nw, outward) <= 0) allOut = false;
    }
    ok(allOut, `${k} 所有面绕序朝外`);
  } else {
    /* 曲面体：V/E/F 是离散化产物，没有「应该多少」这个数 ——
       换个段数全变。所以不能验具体数字，只能验拓扑。
       闭合曲面的欧拉特征必须是 2，这才是「网格真的闭起来了」的判据。

       统计口径跟 viewer 一致：只算出现在某个面上的点。
       球心 O 不在任何面上（它在体内部），算进去会把 2 顶成 3；
       而圆锥顶点 P 在每个侧面上，必须算 —— 所以不能简单按 hidden 过滤。 */
    const used = new Set();
    for (const f of sc.faces) for (const n of f) used.add(n);
    const V = sc.verts.filter(v => used.has(v.name)).length;
    const E = sc.edges.length, F = sc.faces.length;
    ok(V - E + F === 2, `${k} 网格欧拉 ${V}−${E}+${F}`, `得到 ${V - E + F}，应 2`);
    ok(!!sc.mesh && sc.mesh.chord > 0, `${k} 有离散化报告`, JSON.stringify(sc.mesh));
    ok(sc.mesh && sc.mesh.chord < 0.02, `${k} 弦高误差 < 0.02`, `chord=${sc.mesh && sc.mesh.chord}`);
    /* 网格点必须都带 hidden —— 不然 viewer 会给上千个点标坐标。 */
    ok(sc.verts.filter(v => v.hidden).length === sc.verts.length - Object.keys(COORDS[k]).length,
      `${k} 网格点全部带 hidden`);
  }
}

console.log('=== OBJ ===');
for (const k of EXPORT_KINDS) {
  const obj = toOBJ(k);
  const vs = obj.split('\n').filter(l => l.startsWith('v '));
  const fs = obj.split('\n').filter(l => l.startsWith('f '));
  const ls = obj.split('\n').filter(l => l.startsWith('l '));
  /* 曲面体的行数由离散化决定，没有「应该多少」这个数。
     拿 toScene 的实际结果当基准 —— 这一段验的是
     「OBJ 有没有把场景完整写出去」，不是「场景本身对不对」（上一段已经验过）。 */
  const e = EULER[k];
  const sc0 = e ? null : toScene(k);
  const nV = e ? e.V : sc0.verts.length;
  const nF = e ? e.F : sc0.faces.length;
  const nE = e ? e.E : sc0.edges.length;
  ok(vs.length === nV, `${k} OBJ 顶点行`, `得到 ${vs.length}，应 ${nV}`);
  ok(fs.length === nF, `${k} OBJ 面行`, `得到 ${fs.length}，应 ${nF}`);
  ok(ls.length === nE, `${k} OBJ 棱行`, `得到 ${ls.length}，应 ${nE}`);
  // 面索引必须都在 1..V
  const badIdx = fs.some(l => l.split(' ').slice(1).some(x => +x < 1 || +x > nV));
  ok(!badIdx, `${k} OBJ 面索引越界`);
  // 顶点坐标必须是三个数
  const badV = vs.some(l => l.split(' ').length !== 4 || l.split(' ').slice(1).some(x => isNaN(+x)));
  ok(!badV, `${k} OBJ 顶点格式`);
}

console.log('=== 平面表 ===');
for (const k of EXPORT_KINDS) {
  const planes = allPlanes(k);
  const base = solidFacts(k);
  const inFacts = new Set();
  for (const f of base) {
    const m = /^in\([^,]+, ([^)]+)\)$/.exec(f);
    if (m) inFacts.add(m[1]);
  }
  ok(planes.length === inFacts.size, `${k} 平面数 = in() 里出现的面名数`,
     `得到 ${planes.length}，应 ${inFacts.size}`);
  // 每个平面至少 3 个顶点
  ok(planes.every(p => p.verts.length >= 3), `${k} 每个平面至少 3 顶点`);
}

console.log('=== 结论在空间里量一遍 ===');
for (const k of EXPORT_KINDS) {
  const cl = buildClosure(k);
  const sc = toScene(k, cl);

  // 去重：同一个「谓词 + 端点集合」只留一条
  const keys = sc.claims.map(c => c.pred + '|' + [c.a, c.b].sort().join('|'));
  ok(new Set(keys).size === keys.length, `${k} 结论已去重`);

  let good = 0, bad = [];
  for (const c of sc.claims) {
    const e = c.pred === 'perp_ll'
      ? Math.abs(c.measured - 90)
      : Math.min(c.measured, Math.abs(180 - c.measured));
    if (e < 0.01) good++;
    else bad.push(`${c.f} 实测 ${c.measured}°`);
  }
  ok(bad.length === 0, `${k} ${good}/${sc.claims.length} 条结论实测符合`,
     bad.slice(0, 3).join('; '));

  // 至少要有几条，不然「全符合」是空的
  /* 曲面体目前没有谓词结论 —— structureFacts 只从棱生成事实，曲面体没有棱。
     这是已知缺口，不该用测试掩盖（写个 0/0 通过等于自欺）。
     所以「结论非空」只对多面体要求；曲面体只要求「有结论时全对」。 */
  if (EULER[k]) ok(sc.claims.length > 0, `${k} 结论非空`);
}

console.log('=== 去重前后 ===');
for (const k of EXPORT_KINDS) {
  const cl = buildClosure(k);
  let raw = 0;
  for (const f of cl.set) if (/^(perp_ll|para_ll)\(/.test(f)) raw++;
  const dedup = toScene(k, cl).claims.length;
  // 闭包里每条命题存了正反两个方向，去重后应约为一半
  ok(dedup <= raw && dedup >= raw / 2 - 2, `${k} 去重比例合理`, `原始 ${raw} → 去重 ${dedup}`);
}

console.log();
if (fail) {
  console.log(`失败 ${fail} 条：`);
  fails.forEach(f => console.log('  ✗', f));
} else {
  console.log(`全部通过 ${pass}/${pass}`);
}
process.exit(fail ? 1 : 0);
