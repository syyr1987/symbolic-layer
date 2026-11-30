/* 斜抛真题验收：改之前算错 2.41 倍，现在必须算对 */
import fs from 'fs';
import { setSememes, calcPhys, physLaw } from './school_phys.js';
setSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')));

const g = 10;
console.log('═══ 题一：v0=20 仰角30° 从 h=5m 抛出，求落地时间 ═══');
const t1 = calcPhys('phys_proj_y', { y: 5, v0: 20, theta: 30, g });
console.log(`  通解：t = ${t1.value.toFixed(4)} s   [${t1.out}]`);
// 通解化后：不传 θ 不猜「按平抛算」，直接报错 —— 这正是当初算错 2.41 倍的根
const old = calcPhys('phys_proj_y', { y: 5, g });
console.log(`  不传 θ：${old.ok ? '✗ 竟然按平抛算出了 ' + old.value : '✓ 如实报错 —— ' + old.reason.slice(0, 46)}`);
console.log(`  手算：5 = -20sin30·t + 5t² → t = 1+√2 = ${(1 + Math.SQRT2).toFixed(4)} s`);
console.log(`  → ${Math.abs(t1.value - (1 + Math.SQRT2)) < 1e-9 ? '✓ 算对了' : '✗ 还是错'}\n`);

console.log('═══ 题二：v0=20 仰角30° 从地面抛出，求射程 ═══');
const T = calcPhys('phys_proj_y', { y: 0, v0: 20, theta: 30, g });
const X = calcPhys('phys_proj_x', { v0: 20, theta: 30, t: T.value });
console.log(`  飞行时间 t = ${T.value.toFixed(4)} s`);
console.log(`  射程 x = ${X.value.toFixed(4)} m`);
console.log(`  手算：t=2s，x=20·cos30·2 = ${(20 * Math.cos(Math.PI / 6) * 2).toFixed(4)} m`);
console.log(`  → ${Math.abs(X.value - 20 * Math.cos(Math.PI / 6) * 2) < 1e-9 ? '✓' : '✗'}\n`);

console.log('═══ 题三：v0=10 仰角45°，落地速度应等于 v0（对称）═══');
const T3 = calcPhys('phys_proj_y', { y: 0, v0: 10, theta: 45, g });
const V3 = calcPhys('phys_proj_v', { v0: 10, theta: 45, g, t: T3.value });
console.log(`  t = ${T3.value.toFixed(4)} s，落地速度 v = ${V3.value.toFixed(4)} m/s`);
console.log(`  → ${Math.abs(V3.value - 10) < 1e-9 ? '✓ 回到 10，对称性成立' : '✗'}\n`);

console.log('═══ 题四：简谐从平衡位置释放（旧版给 0，正确 0.1）═══');
const shmOld = calcPhys('phys_shm_x_t', { A: 0.1, omega: 2, t: Math.PI / 4 });
const shmNew = calcPhys('phys_shm_x_t', { A: 0.1, omega: 2, t: Math.PI / 4, phi: -Math.PI / 2 });
console.log(`  不传 φ：${shmOld.ok ? '✗ 竟然按 φ=0 算出了 ' + shmOld.value : '✓ 如实报错 —— ' + shmOld.reason.slice(0, 46)}`);
console.log(`  新（φ=-π/2，从平衡位置起）：x = ${shmNew.value.toFixed(6)}`);
console.log(`  手算：A·sin(ωt) = 0.1·sin(π/2) = 0.1`);
console.log(`  → ${Math.abs(shmNew.value - 0.1) < 1e-9 ? '✓ 算对了' : '✗'}\n`);

console.log('═══ 概念层：变速圆周已建、法则已改挂 ═══');
const L = physLaw('phys_kin_theta_t');
console.log(`  phys_kin_theta_t up[0] = ${L.up[0]}`);
console.log(`  → ${L.up[0].startsWith('variable_circular_motion') ? '✓ 不再挂在匀速下' : '✗'}`);
