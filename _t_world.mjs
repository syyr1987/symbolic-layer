import { build, measure, verify, measureShape } from './world_geom.js';

let pass = 0, fail = 0;
const near = (a, b, tol = 0.02) => Math.abs(a - b) < tol;

function T(name, got, want, tol) {
  if (got == null) { console.log(`  ✗ ${name}  → null`); fail++; return; }
  if (near(got.deg, want, tol)) { console.log(`  ✓ ${name}  ${got.deg.toFixed(2)}°`); pass++; }
  else { console.log(`  ✗ ${name}  ${got.deg.toFixed(2)}°  期望 ${want}°`); fail++; }
}

console.log('=== 线线角 ===');
T('正方体 A1B 与 AB', measureShape('cube', { kind: 'angle_ll', l1: 'A1B', l2: 'AB' }), 45);
T('正方体 AB1 与 BC1', measureShape('cube', { kind: 'angle_ll', l1: 'AB1', l2: 'BC1' }), 60);
T('正方体 A1B 与 B1C', measureShape('cube', { kind: 'angle_ll', l1: 'A1B', l2: 'B1C' }), 60);

console.log('=== 线面角 ===');
T('正方体 A1B 与底面', measureShape('cube', { kind: 'angle_lp', line: 'A1B', plane: 'ABCD' }), 45);
T('正方体 AC1 与底面', measureShape('cube', { kind: 'angle_lp', line: 'AC1', plane: 'ABCD' }), 35.264);
T('正方体 AC1 与面 ABB1A1', measureShape('cube', { kind: 'angle_lp', line: 'AC1', plane: 'ABB1A1' }), 35.264);

console.log('=== 两平面所成角（取锐角）===');
T('正方体 A1BD 与 ABCD', measureShape('cube', { kind: 'angle_pp', p1: 'A1BD', p2: 'ABCD' }), 54.736);
T('正方体 A1BC1 与 ABCD', measureShape('cube', { kind: 'angle_pp', p1: 'A1BC1', p2: 'ABCD' }), 54.736);
T('正方体 ABB1A1 与 ABCD', measureShape('cube', { kind: 'angle_pp', p1: 'ABB1A1', p2: 'ABCD' }), 90);

console.log('=== 二面角（有向，能出钝角）===');
T('正方体 A1-BD-C（钝）', measureShape('cube', { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'C' }), 125.264);
T('正方体 A1-BD-A（锐）', measureShape('cube', { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'A' }), 54.736);
T('正方体 A-BD-A1（同角另一写法）', measureShape('cube', { kind: 'angle_di', P: 'A', edge: ['B','D'], Q: 'A1' }), 54.736);
T('正方体 A1-BD-C1', measureShape('cube', { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'C1' }), 70.529);

console.log('=== 长方体 2×1×1 ===');
T('长方体 A1B 与 AB', measureShape('cuboid', { kind: 'angle_ll', l1: 'A1B', l2: 'AB' }), 26.565);
T('长方体 AC1 与底面', measureShape('cuboid', { kind: 'angle_lp', line: 'AC1', plane: 'ABCD' }), 24.095);

console.log('=== 正四棱锥（底 2 高 2）===');
T('棱锥 PA 与底面', measureShape('pyramid', { kind: 'angle_lp', line: 'PA', plane: 'ABCD' }), 54.736);
T('棱锥 P-AB-C', measureShape('pyramid', { kind: 'angle_di', P: 'P', edge: ['A','B'], Q: 'C' }), 63.435);

console.log('=== 距离 ===');
{
  const d = measureShape('cube', { kind: 'dist', points: ['A','C1'] });
  const want = Math.sqrt(3);
  if (d && Math.abs(d.len - want) < 1e-9) { console.log(`  ✓ 正方体 AC1  ${d.len.toFixed(6)}  len2=${d.len2S}`); pass++; }
  else { console.log(`  ✗ 正方体 AC1  ${d && d.len}  期望 ${want}`); fail++; }
  const d2 = measureShape('cuboid', { kind: 'dist', points: ['A','C1'] });
  const want2 = Math.sqrt(4 + 1 + 1);
  if (d2 && Math.abs(d2.len - want2) < 1e-9) { console.log(`  ✓ 长方体 AC1  ${d2.len.toFixed(6)}  len2=${d2.len2S}`); pass++; }
  else { console.log(`  ✗ 长方体 AC1  ${d2 && d2.len}  期望 ${want2}`); fail++; }
}

console.log('=== 构造点 ===');
{
  const e = measureShape('cube', { kind: 'angle_ll', l1: 'B1E', l2: 'AC' }, { E: 'BB1' });
  T('正方体 B1E 与 AC（E 为 BB1 中点）', e, 90);
}

console.log('=== verify：实测谓词 ===');
{
  const inst = build('cube');
  const fs = verify(inst);
  const has = (p, a, b) => fs.some(f => f.pred === p && ((f.a === a && f.b === b) || (f.a === b && f.b === a)));
  const checks = [
    ['perp_ll AB,AD', has('perp_ll', 'AB', 'AD')],
    ['perp_ll AB,AA1', has('perp_ll', 'AB', 'AA1')],
    ['perp_ll AC,BD', has('perp_ll', 'AC', 'BD')],
    ['para_ll AB,CD', has('para_ll', 'AB', 'CD')],
    ['para_ll AB,A1B1', has('para_ll', 'AB', 'A1B1')],
  ];
  for (const [n, ok] of checks) {
    if (ok) { console.log(`  ✓ ${n}`); pass++; } else { console.log(`  ✗ ${n}`); fail++; }
  }
  console.log(`  实测共 ${fs.length} 条谓词`);
}

console.log('=== 精确形式 ===');
{
  const r = measureShape('cube', { kind: 'angle_lp', line: 'AC1', plane: 'ABCD' });
  console.log(`  AC1 线面角 exact: dot=${r.exact.dot}  nu=${r.exact.nu}  nv=${r.exact.nv}  sin=${r.sin.toFixed(6)}`);
  const r2 = measureShape('cube', { kind: 'angle_di', P: 'A1', edge: ['B','D'], Q: 'C' });
  console.log(`  A1-BD-C  exact: dot=${r2.exact.dot}  nu=${r2.exact.nu}  nv=${r2.exact.nv}  cos=${r2.cos.toFixed(6)}`);
}

console.log(`\n${pass}/${pass + fail} 通过`);
process.exit(fail ? 1 : 0);
