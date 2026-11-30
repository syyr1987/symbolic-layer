/**
 * 3D → 符号 测试 —— 几何体不认识名字，只认识形状。
 *
 * 这一组测的不是「能不能读 OBJ」，是**读进来的东西不是自己写的**时，还认不认得出。
 *
 * 为什么重要：export3d 导出的 OBJ，读回去当然能认出来 —— 那是自证。
 *   真正要测的是「别人建的模型」：顶点顺序乱、索引带斜杠、坐标带浮点误差、
 *   面绕序不一致。这些在 Blender 导出里全都常见。
 *
 *   如果只认自己写的格式，那这一层就不是「现实层」，
 *   是「自己跟自己对暗号」。
 */

import fs from 'fs';
import { toOBJ } from './export3d.js';
import { readOBJ, topology, edgeLengths, recognize, identify } from './import3d.js';

let pass = 0, fail = 0;
const fails = [];

function ok(cond, tag, extra) {
  if (cond) { pass++; return true; }
  fail++; fails.push(tag + (extra ? `  ${extra}` : ''));
  return false;
}

console.log('=== 读回自己导出的 ===');
for (const k of ['cube', 'cuboid', 'pyramid']) {
  const r = identify(fs.readFileSync(`out3d/${k}.obj`, 'utf8'));
  ok(r.match && r.kind === k, `${k} 读回识别`, r.match ? `认成 ${r.kind}` : r.reason);
}

console.log('=== 外部风格：乱序顶点 + 斜杠索引 + 浮点误差 ===');
/* 顶点顺序完全打乱，坐标带 6 位小数（Blender 默认精度）。
   面用 f v/vt/vn 格式 —— 导出时通常会带纹理和法线索引。 */
const extCube = `
# Blender 4.2 导出
# 这是一个 1×1×1 的正方体
o Cube

v 0.000000 0.000000 0.000000
v 1.000000 1.000000 1.000000
v 1.000000 0.000000 0.000000
v 0.000000 1.000000 0.000000
v 0.000000 0.000000 1.000000
v 1.000000 0.000000 1.000000
v 1.000000 1.000000 0.000000
v 0.000000 1.000000 1.000000

vt 0.0 0.0
vn 0.0 0.0 1.0

f 1/1/1 3/1/1 7/1/1 4/1/1
f 5/1/1 6/1/1 2/1/1 8/1/1
f 1/1/1 3/1/1 6/1/1 5/1/1
f 4/1/1 7/1/1 2/1/1 8/1/1
f 1/1/1 4/1/1 8/1/1 5/1/1
f 3/1/1 7/1/1 2/1/1 6/1/1
`;
{
  const r = identify(extCube);
  ok(r.match && r.kind === 'cube', '外部正方体识别', r.match ? `认成 ${r.kind}` : r.reason);
  ok(r.topo.V === 8 && r.topo.E === 12 && r.topo.F === 6, '外部正方体拓扑', JSON.stringify(r.topo && { V: r.topo.V, E: r.topo.E, F: r.topo.F }));
}

console.log('=== 负索引 ===');
/* OBJ 规范里 -1 表示最后一个顶点。有些工具导出时用负索引。 */
const negIdx = `
v 0 0 0
v 1 0 0
v 1 1 0
v 0 1 0
v 0 0 1
v 1 0 1
v 1 1 1
v 0 1 1
f -8 -7 -3 -4
f -4 -3 -2 -1
f -8 -7 -6 -5
f -4 -1 -2 -3
f -8 -5 -1 -4
f -7 -6 -2 -3
`;
{
  const r = identify(negIdx);
  ok(r.match && r.kind === 'cube', '负索引正方体识别', r.match ? `认成 ${r.kind}` : r.reason);
}

console.log('=== 非等边长方体 2×3×4 ===');
/* SHAPES 里的 cuboid 是 2×1×1（两个维度相等），棱长只分两组。
   这里造一个三组全不等的 —— 识别不能只认 SHAPES 那一份。 */
const longBox = `
v 0 0 0
v 2 0 0
v 2 3 0
v 0 3 0
v 0 0 4
v 2 0 4
v 2 3 4
v 0 3 4
f 1 2 3 4
f 5 6 7 8
f 1 2 6 5
f 4 3 7 8
f 1 4 8 5
f 2 3 7 6
`;
{
  const r = identify(longBox);
  ok(r.match && r.kind === 'cuboid', '2×3×4 识别为长方体', r.match ? `认成 ${r.kind}` : r.reason);
  ok(r.edgeGroups.length === 3, '2×3×4 棱长分三组', `分成 ${r.edgeGroups && r.edgeGroups.length} 组`);
  ok(r.edgeGroups.map(g => g.n).join('/') === '4/4/4', '2×3×4 每组四条', r.edgeGroups && r.edgeGroups.map(g => g.n).join('/'));
}

console.log('=== 拓扑对不上的要报错，不能硬认 ===');
/* 正四面体：4 顶点、6 棱、4 个三角面。和任何内置图形都不一样。 */
const tetra = `
v 0 0 0
v 1 0 0
v 0.5 0.866 0
v 0.5 0.289 0.816
f 1 2 3
f 1 2 4
f 2 3 4
f 1 3 4
`;
{
  const r = identify(tetra);
  ok(!r.match, '正四面体不该被认成已知图形', r.match ? `误认成 ${r.kind}` : '');
  ok(r.reason && r.reason.includes('拓扑'), '正四面体报拓扑不符', r.reason || '');
}

console.log('=== 缺面要报错 ===');
/* 8 个顶点、6 个面里少一个 —— 拓扑变成 8/12/5，欧拉特征 1。 */
{
  const obj = toOBJ('cube').split('\n').filter(l => l.startsWith('f ')).slice(0, 5).join('\n');
  const full = toOBJ('cube').split('\n').filter(l => !l.startsWith('f ')).join('\n');
  const broken = full + '\n' + obj + '\n';
  const r = identify(broken);
  ok(!r.match, '少一个面不该被认成正方体', r.match ? `误认成 ${r.kind}` : '');
}

console.log('=== 空 / 只有点 ===');
{
  let threw = false;
  try { identify('v 0 0 0\nv 1 0 0\n'); } catch (e) { threw = /没有面/.test(e.message); }
  ok(threw, '只有顶点没有面要报错');
}
{
  let threw = false;
  try { identify(''); } catch (e) { threw = /没有顶点/.test(e.message); }
  ok(threw, '空文件要报错');
}

console.log('=== 棱长聚类容差 ===');
/* 同一批坐标，加一点浮点抖动 —— 不该因为 1e-9 的误差被分成两组。 */
{
  const jitter = (x, e) => (x + e).toFixed(9);
  const lines = ['v 0 0 0'];
  const base = [[1,0,0],[1,1,0],[0,1,0],[0,0,1],[1,0,1],[1,1,1],[0,1,1]];
  base.forEach((p, i) => lines.push(`v ${jitter(p[0], 1e-8*(i+1))} ${jitter(p[1], -1e-8*(i+1))} ${jitter(p[2], 1e-9*(i+1))}`));
  lines.push('f 1 2 3 4', 'f 5 6 7 8', 'f 1 2 6 5', 'f 4 3 7 8', 'f 1 4 8 5', 'f 2 3 7 6');
  const r = identify(lines.join('\n'));
  ok(r.match && r.kind === 'cube', '浮点抖动不影响识别', r.match ? `认成 ${r.kind}` : r.reason);
  ok(r.edgeGroups && r.edgeGroups.length === 1, '浮点抖动后棱长仍是一组',
     r.edgeGroups && r.edgeGroups.length + ' 组');
}

console.log();
if (fail) {
  console.log(`失败 ${fail} 条：`);
  fails.forEach(f => console.log('  ✗', f));
} else {
  console.log(`全部通过 ${pass}/${pass}`);
}
process.exit(fail ? 1 : 0);
