/**
 * 经典力学 动力学与守恒 —— 法则验算
 *
 * 除了逐条验算，这里还有一项别处没有的检查：**交叉验证**。
 *   同一个物理结论用两条不同的法则算，结果必须一致。
 *   单条法则算对了，只能说明那条公式抄对了；两条独立路径对得上，
 *   才说明它们描述的是同一个世界。这是「义原层要能算」真正的验收标准。
 */
import fs from 'fs';
import { setSememes, calcPhys, physLaw } from './school_phys.js';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
setSememes(SEM);

let pass = 0; const fails = [];
function ok(name, cond, info = '') {
  if (cond) pass++; else fails.push(name + (info ? '  → ' + info : ''));
}
function close(a, b, tol = 1e-9) {
  return typeof a === 'number' && Number.isFinite(a) && Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
}
const C = (fc, bind) => calcPhys(fc, bind);

const NEW = [
  'phys_momentum', 'phys_impulse', 'phys_impulse_momentum', 'phys_momentum_conservation',
  'phys_work', 'phys_power', 'phys_power_force_v',
  'phys_kinetic_energy', 'phys_grav_potential', 'phys_work_energy', 'phys_mech_energy',
  'phys_hooke', 'phys_elastic_potential', 'phys_gravitation', 'phys_g_surface',
];

for (const fc of NEW) {
  const L = physLaw(fc);
  ok('取到 ' + fc, !!L);
  ok('有 calc ' + fc, !!(L && L.calc));
  ok('有 form ' + fc, !!(L && L.form));
  ok('有 domain ' + fc, !!(L && L.domain && (L.domain.invalid_when || []).length));
  ok('有 note ' + fc, !!(L && L.note && L.note.length > 10));
}

/* 动量族 */
ok('momentum 求p', close(C('phys_momentum', { m: 2, v: 3 }).value, 6));
ok('momentum 求v', close(C('phys_momentum', { p: 6, m: 2 }).value, 3));
ok('impulse 求I', close(C('phys_impulse', { F: 4, t: 3 }).value, 12));
ok('impulse 求t', close(C('phys_impulse', { I: 12, F: 4 }).value, 3));
ok('impulse_momentum 求v', close(C('phys_impulse_momentum', { F: 4, t: 3, m: 2, v0: 1 }).value, 7));
ok('impulse_momentum 求F', close(C('phys_impulse_momentum', { t: 3, m: 2, v0: 1, v: 7 }).value, 4));
ok('impulse_momentum 求v0', close(C('phys_impulse_momentum', { F: 4, t: 3, m: 2, v: 7 }).value, 1));
ok('impulse_momentum 求t', close(C('phys_impulse_momentum', { F: 4, m: 2, v0: 1, v: 7 }).value, 3));

// 动量守恒：m1=2 v1=3, m2=4 v2=-1 → 总动量 2；取 u2=0 则 u1=1
{
  const r = C('phys_momentum_conservation', { m1: 2, v1: 3, m2: 4, v2: -1, u2: 0 });
  ok('动量守恒 求u1', close(r.value, 1), JSON.stringify(r).slice(0, 100));
  const back = C('phys_momentum_conservation', { m1: 2, v1: 3, m2: 4, v2: -1, u1: 1 });
  ok('动量守恒 求u2', close(back.value, 0));
  // 碰前总动量 = 碰后总动量
  ok('动量守恒 前后相等', close(2 * 3 + 4 * -1, 2 * 1 + 4 * 0));
}

/* 功与功率 */
ok('work 求W', close(C('phys_work', { F: 10, s: 5, theta: 60 }).value, 25));
ok('work θ=90 不做功', close(C('phys_work', { F: 10, s: 5, theta: 90 }).value, 0, 1e-12));
ok('work 求F', close(C('phys_work', { W: 25, s: 5, theta: 60 }).value, 10));
ok('power 求P', close(C('phys_power', { W: 100, t: 4 }).value, 25));
ok('power 求t', close(C('phys_power', { P: 25, W: 100 }).value, 4));
ok('power_force_v 求P', close(C('phys_power_force_v', { F: 10, v: 5 }).value, 50));
ok('power_force_v 求F', close(C('phys_power_force_v', { P: 50, v: 5 }).value, 10));

/* 能量 */
ok('kinetic 求Ek', close(C('phys_kinetic_energy', { m: 2, v: 3 }).value, 9));
ok('kinetic 求v', close(C('phys_kinetic_energy', { Ek: 9, m: 2 }).value, 3));
ok('grav_potential 求Ep', close(C('phys_grav_potential', { m: 2, g: 10, h: 5 }).value, 100));
ok('grav_potential 求h', close(C('phys_grav_potential', { Ep: 100, m: 2, g: 10 }).value, 5));
ok('work_energy 求W', close(C('phys_work_energy', { m: 2, v1: 1, v2: 3 }).value, 8));
ok('work_energy 求v2', close(C('phys_work_energy', { W: 8, m: 2, v1: 1 }).value, 3));
ok('work_energy 求v1', close(C('phys_work_energy', { W: 8, m: 2, v2: 3 }).value, 1));

// 机械能守恒：从 h=5 静止滑到 h=0，g=10 → v=10
ok('mech_energy 求v2', close(C('phys_mech_energy', { g: 10, h1: 5, v1: 0, h2: 0 }).value, 10));
ok('mech_energy 求h2', close(C('phys_mech_energy', { g: 10, h1: 5, v1: 0, v2: 10 }).value, 0));
ok('mech_energy 求v1', close(C('phys_mech_energy', { g: 10, h1: 5, v2: 10, h2: 0 }).value, 0, 1e-12));

/* 弹力与引力 */
ok('hooke 求F', close(C('phys_hooke', { k: 200, x: 0.1 }).value, 20));
ok('hooke 求k', close(C('phys_hooke', { F: 20, x: 0.1 }).value, 200));
ok('elastic_pe 求Ep', close(C('phys_elastic_potential', { k: 200, x: 0.1 }).value, 1));
ok('elastic_pe 求x', close(C('phys_elastic_potential', { Ep: 1, k: 200 }).value, 0.1));
ok('gravitation 求F', close(C('phys_gravitation', { G: 6.67e-11, m1: 1, m2: 1, r: 1 }).value, 6.67e-11));
ok('gravitation 求r', close(C('phys_gravitation', { F: 6.67e-11, G: 6.67e-11, m1: 1, m2: 1 }).value, 1));
{
  const g = C('phys_g_surface', { G: 6.67e-11, M: 6e24, r: 6.4e6 }).value;
  ok('g_surface ≈ 9.77', close(g, 9.77, 1e-3), String(g));
}

/* ══════════ 交叉验证：两条独立路径必须一致 ══════════
 *
 * 光滑斜面高 h、倾角 θ，从静止滑到底。
 *   路径 A：机械能守恒 → v = √(2gh)
 *   路径 B：牛顿第二定律求 a=g·sinθ，再用 v²=2ax，x=h/sinθ → v = √(2gh)
 * 两条路的物理假设不同（A 用能量、B 用力与运动学），结果必须相同。
 * 对不上就说明某条法则写错了，或者两条描述的适用范围不一致。
 */
for (const theta of [20, 30, 45, 60, 75]) {
  const h = 3, g = 9.8;
  const vA = C('phys_mech_energy', { g, h1: h, v1: 0, h2: 0 }).value;

  const aRes = C('phys_incline_component', { m: 1, g, theta });      // Gx = mg·sinθ
  const a = aRes.value / 1;                                          // m=1 → a = Gx/m
  const x = h / Math.sin(theta * Math.PI / 180);                     // 斜面长度
  const vB = C('phys_kin_v_x', { v0: 0, a, x }).value;

  ok(`交叉验证 θ=${theta}°`, close(vA, vB, 1e-7), `A=${vA.toFixed(6)} B=${vB.toFixed(6)}`);
}

/* 交叉验证 2：动能定理 vs 机械能守恒
   同一过程，W重力 = ΔEk 应等于 mgh */
{
  const m = 2, g = 9.8, h = 3;
  const Ep = C('phys_grav_potential', { m, g, h }).value;            // 重力做功 = mgh
  const W = C('phys_work_energy', { m, v1: 0, v2: Math.sqrt(2 * g * h) }).value;
  ok('动能定理 vs 重力做功', close(W, Ep, 1e-9), `${W} vs ${Ep}`);
}

/* 交叉验证 3：动量定理 vs 牛顿第二定律
   F=ma 与 Ft=mΔv 是同一个关系的两种写法，必须自洽 */
{
  const m = 3, a = 4, t = 2;
  const F1 = C('newton_second_law', { m, a }).value;                 // 12
  const dv = C('phys_kin_v_t', { v0: 0, a, t }).value;               // 8
  const F2 = C('phys_impulse_momentum', { t, m, v0: 0, v: dv }).value;
  ok('动量定理 vs 牛顿二律', close(F1, F2), `${F1} vs ${F2}`);
}

/* 交叉验证 4：向心力 vs 万有引力（卫星）
   近地卫星：mg = mv²/r → v = √(gr) */
{
  const g = 9.8, r = 6.4e6, m = 100;
  const Fg = C('phys_gravity', { m, g }).value;                      // 重力
  const v = C('phys_circ_force', { F: Fg, m, r }).value;             // 由向心力反解 v
  const vDirect = Math.sqrt(g * r);
  ok('卫星 v = √(gr)', close(v, vDirect, 1e-9), `${v} vs ${vDirect}`);
}

console.log(`\n${pass} 通过 / ${fails.length} 失败`);
if (fails.length) { for (const f of fails) console.log('  ✗ ' + f); process.exit(1); }
