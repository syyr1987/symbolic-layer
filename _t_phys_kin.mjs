/**
 * 经典力学运动学 —— 法则验算
 *
 * 只验三件事，不验别的：
 *   ① 法则在库里、带 calc 和 form（不是只写了个名字）
 *   ② 每个出口都能用一组合理输入算出与手算一致的值
 *   ③ 缺符号时老实报错，不返回一个看起来正常的数
 *
 * 为什么②要逐个出口验：多出口法则里最容易死的不是主出口，
 *   是反解那个（`a = (v-v0)/t` 这种）。主出口对了、反解写错，
 *   平时看着没事，一到「已知末速度求加速度」就静默给错数。
 */
import fs from 'fs';
import { setSememes, calcPhys, physLaw, domainText } from './school_phys.js';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
setSememes(SEM);

let pass = 0; const fails = [];
function ok(name, cond, info = '') {
  if (cond) pass++;
  else fails.push(name + (info ? '  → ' + info : ''));
}
function close(a, b, tol = 1e-9) {
  return typeof a === 'number' && Number.isFinite(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
}
function calc(fc, bind) {
  const r = calcPhys(fc, bind);
  return r;
}

/* ── ① 每条新法则都在库里、带 calc 和 form ── */
const NEW = [
  'phys_kin_v_t', 'phys_kin_x_t', 'phys_kin_v_x', 'phys_kin_avg_v',
  'phys_proj_x', 'phys_proj_y', 'phys_proj_v',
  'phys_circ_v_omega', 'phys_circ_period', 'phys_circ_acc', 'phys_circ_force',
  'phys_shm_acc', 'phys_shm_period', 'phys_pendulum_period',
];
for (const fc of NEW) {
  const L = physLaw(fc);
  ok('取到 ' + fc, !!L);
  ok('有 calc ' + fc, !!(L && L.calc));
  ok('有 form ' + fc, !!(L && L.form));
  ok('有 domain ' + fc, !!(L && L.domain && Array.isArray(L.domain.invalid_when) && L.domain.invalid_when.length));
  ok('有 note ' + fc, !!(L && L.note && L.note.length > 10));
}

/* ── ② 每个出口逐条验算 ── */
// 匀变速：v0=2, a=3, t=4 → v=14, x=32, v²=v0²+2ax=4+24=28
ok('kin_v_t 求v', close(calc('phys_kin_v_t', { v0: 2, a: 3, t: 4 }).value, 14));
ok('kin_v_t 求a', close(calc('phys_kin_v_t', { v: 14, v0: 2, t: 4 }).value, 3));
ok('kin_v_t 求t', close(calc('phys_kin_v_t', { v: 14, v0: 2, a: 3 }).value, 4));
ok('kin_v_t 求v0', close(calc('phys_kin_v_t', { v: 14, a: 3, t: 4 }).value, 2));

ok('kin_x_t 求x', close(calc('phys_kin_x_t', { v0: 2, a: 3, t: 4 }).value, 32));
ok('kin_x_t 求a', close(calc('phys_kin_x_t', { x: 32, v0: 2, t: 4 }).value, 3));
ok('kin_x_t 求v0', close(calc('phys_kin_x_t', { x: 32, a: 3, t: 4 }).value, 2));

ok('kin_v_x 求v', close(calc('phys_kin_v_x', { v0: 2, a: 3, x: 4 }).value, Math.sqrt(28)));
ok('kin_v_x 求a', close(calc('phys_kin_v_x', { v: Math.sqrt(28), v0: 2, x: 4 }).value, 3));
ok('kin_v_x 求x', close(calc('phys_kin_v_x', { v: Math.sqrt(28), v0: 2, a: 3 }).value, 4));
ok('kin_v_x 求v0', close(calc('phys_kin_v_x', { v: Math.sqrt(28), a: 3, x: 4 }).value, 2));

ok('kin_avg_v 求v_avg', close(calc('phys_kin_avg_v', { v0: 2, v: 14 }).value, 8));
ok('kin_avg_v 求v', close(calc('phys_kin_avg_v', { v0: 2, v_avg: 8 }).value, 14));
ok('kin_avg_v 求v0', close(calc('phys_kin_avg_v', { v: 14, v_avg: 8 }).value, 2));

// 平抛：v0=5, g=10, t=2 → x=10, y=20, v=√(25+400)=√425
ok('proj_x 求x', close(calc('phys_proj_x', { v0: 5, t: 2, theta: 0 }).value, 10));
ok('proj_x 求t', close(calc('phys_proj_x', { x: 10, v0: 5, theta: 0 }).value, 2));
ok('proj_y 求y', close(calc('phys_proj_y', { v0: 0, g: 10, t: 2, theta: 0 }).value, 20));
ok('proj_y 求t', close(calc('phys_proj_y', { v0: 0, y: 20, g: 10, theta: 0 }).value, 2));
ok('proj_v 求v', close(calc('phys_proj_v', { v0: 5, g: 10, t: 2, theta: 0 }).value, Math.sqrt(425)));

// 圆周：ω=2, r=3 → v=6；T=2π/2=π；a_n=v²/r=36/3=12；F=mv²/r=2*36/3=24
ok('circ_v_omega 求v', close(calc('phys_circ_v_omega', { omega: 2, r: 3 }).value, 6));
ok('circ_v_omega 求r', close(calc('phys_circ_v_omega', { v: 6, omega: 2 }).value, 3));
ok('circ_v_omega 求omega', close(calc('phys_circ_v_omega', { v: 6, r: 3 }).value, 2));
ok('circ_period 求T', close(calc('phys_circ_period', { omega: 2 }).value, Math.PI));
ok('circ_period 求omega', close(calc('phys_circ_period', { T: Math.PI }).value, 2));
ok('circ_acc 求a_n', close(calc('phys_circ_acc', { v: 6, r: 3 }).value, 12));
ok('circ_acc 求r', close(calc('phys_circ_acc', { v: 6, a_n: 12 }).value, 3));
ok('circ_force 求F', close(calc('phys_circ_force', { m: 2, v: 6, r: 3 }).value, 24));
ok('circ_force 求r', close(calc('phys_circ_force', { F: 24, m: 2, v: 6 }).value, 3));
ok('circ_force 求v', close(calc('phys_circ_force', { F: 24, m: 2, r: 3 }).value, 6));
ok('circ_force 求m', close(calc('phys_circ_force', { F: 24, v: 6, r: 3 }).value, 2));

// 简谐：ω=2, x=0.5 → a=-2；m=2, k=8 → T=2π√(1/4)=π
ok('shm_acc 求a', close(calc('phys_shm_acc', { omega: 2, x: 0.5 }).value, -2));
ok('shm_acc 求x', close(calc('phys_shm_acc', { a: -2, omega: 2 }).value, 0.5));
ok('shm_acc 求omega', close(calc('phys_shm_acc', { a: -2, x: 0.5 }).value, 2));
ok('shm_period 求T', close(calc('phys_shm_period', { m: 2, k: 8 }).value, Math.PI));
ok('shm_period 求k', close(calc('phys_shm_period', { T: Math.PI, m: 2 }).value, 8));
ok('shm_period 求m', close(calc('phys_shm_period', { T: Math.PI, k: 8 }).value, 2));

// 单摆：L=1, g=9.8 → T=2π√(1/9.8)=2.00641
const Tp = 2 * Math.PI * Math.sqrt(1 / 9.8);
ok('pendulum 求T', close(calc('phys_pendulum_period', { L: 1, g: 9.8 }).value, Tp));
ok('pendulum 求L', close(calc('phys_pendulum_period', { T: Tp, g: 9.8 }).value, 1, 1e-7));
ok('pendulum 求g', close(calc('phys_pendulum_period', { T: Tp, L: 1 }).value, 9.8, 1e-7));

/* ── ③ 缺符号老实报错 ── */
{
  const r = calc('phys_kin_v_t', { v: 14 });
  ok('缺符号报错', r.ok === false, JSON.stringify(r).slice(0, 120));
}
{
  const r = calc('phys_kin_v_t', { v0: 2, a: 3, t: 4 });
  ok('算完带回适用域', r.ok && typeof r.domain === 'string' && r.domain.includes('经典'));
}
{
  const r = calcPhys('newton_second_law', { m: 2, a: 3 });
  ok('旧的牛顿二律仍可算', r.ok && close(r.value, 6));
}

/* ── ④ 概念义原都在，up 都指向存在的条目 ── */
const CONCEPTS = [
  'displacement|位移', 'acceleration|加速度', 'angular_velocity|角速度',
  'period|周期', 'frequency|频率', 'amplitude|振幅',
  'uniform_linear_motion|匀速直线运动', 'uniformly_accelerated_motion|匀变速直线运动',
  'free_fall|自由落体', 'projectile_motion|平抛运动',
  'circular_motion|圆周运动', 'uniform_circular_motion|匀速圆周运动',
  'simple_harmonic_motion|简谐运动', 'pendulum|单摆', 'centripetal_force|向心力',
];
for (const k of CONCEPTS) {
  ok('概念在库 ' + k, !!SEM.entries[k]);
}

// 全库 up 悬空检查（只查本次新增的，别把历史欠账算进来）
const NEWKEYS = [...CONCEPTS, ...NEW.map(fc => Object.keys(SEM.entries).find(k => SEM.entries[k].for_calc === fc))];
for (const k of NEWKEYS) {
  const v = SEM.entries[k];
  if (!v) continue;
  for (const u of (v.up || [])) {
    ok('up 不悬空 ' + k + ' → ' + u, !!SEM.entries[u], u);
  }
}

/* ── ⑤ 世界坐标一致 ── */
for (const k of NEWKEYS) {
  const v = SEM.entries[k];
  if (!v) continue;
  ok('world 标了 ' + k, v.world === 'science:physics:classical', String(v.world));
}

console.log(`\n${pass} 通过 / ${fails.length} 失败`);
if (fails.length) {
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
