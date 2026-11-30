/* 第二批：浮力 / 压强 / 液体压强 / 波速 / 力矩 / 角动量
 * 只验三件事：正解对、反解对、概念挂载对
 */
import fs from 'fs';
import { setSememes, calcPhys, physLaw } from './school_phys.js';
setSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')));

let pass = 0, fail = 0;
const close = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));
function chk(name, law, bind, want) {
  const r = calcPhys(law, bind);
  if (!r.ok) { console.log(`✗ ${name}  报错：${r.reason}`); fail++; return; }
  if (!close(r.value, want)) { console.log(`✗ ${name}  got=${r.value} want=${want} out=${r.out}`); fail++; }
  else { console.log(`✓ ${name} = ${+r.value.toFixed(6)} [${r.out}]`); pass++; }
}

console.log('\n═══ 一、正解（对教材答案）═══');
// 铁块 0.001 m³ 全浸水中，ρ水=1000，g=10 → 浮力 = 排开水的重力 = 1000*10*0.001 = 10 N
chk('浮力 Fb', 'phys_buoyancy', { rho: 1000, g: 10, V: 0.001 }, 10);
// 100 N 压在 0.01 m² 上 → 10000 Pa
chk('压强 press', 'phys_pressure', { F: 100, S: 0.01 }, 10000);
// 水深 2 m，ρ=1000，g=10 → 20000 Pa（约 0.2 个大气压）
chk('液体压强 press', 'phys_liquid_pressure', { rho: 1000, g: 10, h: 2 }, 20000);
// λ=2 m, f=340 Hz → v=680 m/s
chk('波速 v', 'phys_wave_speed', { lambda: 2, freq: 340 }, 680);
// F=50 N 力臂 0.2 m → τ=10 N·m
chk('力矩 tau', 'phys_torque', { F: 50, d: 0.2 }, 10);
// I=2, ω=3 → L=6
chk('角动量 L', 'phys_angular_momentum', { I_rot: 2, omega: 3 }, 6);

console.log('\n═══ 二、反解（R-P08：反解最容易错）═══');
chk('浮力反解 V', 'phys_buoyancy', { Fb: 10, rho: 1000, g: 10 }, 0.001);
chk('浮力反解 ρ', 'phys_buoyancy', { Fb: 10, g: 10, V: 0.001 }, 1000);
chk('浮力反解 g', 'phys_buoyancy', { Fb: 10, rho: 1000, V: 0.001 }, 10);
chk('压强反解 S', 'phys_pressure', { press: 10000, F: 100 }, 0.01);
chk('压强反解 F', 'phys_pressure', { press: 10000, S: 0.01 }, 100);
chk('液压力反解 h', 'phys_liquid_pressure', { press: 20000, rho: 1000, g: 10 }, 2);
chk('波速反解 λ', 'phys_wave_speed', { v: 680, freq: 340 }, 2);
chk('波速反解 f', 'phys_wave_speed', { v: 680, lambda: 2 }, 340);
chk('力矩反解 d', 'phys_torque', { tau: 10, F: 50 }, 0.2);
chk('角动量反解 ω', 'phys_angular_momentum', { L_ang: 6, I_rot: 2 }, 3);

console.log('\n═══ 三、交叉验证（R-P10：两条独立路径必须一致）═══');
// 浮力 vs 液体压强：边长 0.1 m 的立方体全浸，上下表面压力差
//   底面深 0.2 m、顶面深 0.1 m → 压差 = ρg(0.2-0.1) = 1000 Pa，乘底面积 0.01 m² = 10 N
{
  const fb = calcPhys('phys_buoyancy', { rho: 1000, g: 10, V: 0.001 }).value;
  const p1 = calcPhys('phys_liquid_pressure', { rho: 1000, g: 10, h: 0.2 }).value;
  const p2 = calcPhys('phys_liquid_pressure', { rho: 1000, g: 10, h: 0.1 }).value;
  const diff = (p1 - p2) * 0.01;
  if (close(fb, diff)) { console.log(`✓ 浮力 = 上下表面压力差（${fb} N = ${diff.toFixed(1)} N）`); pass++; }
  else { console.log(`✗ 浮力 ${fb} ≠ 压差力 ${diff}`); fail++; }
}
// 波速 vs 周期：v = λf 且 f = 1/T，两条路一致
{
  const v = calcPhys('phys_wave_speed', { lambda: 2, freq: 340 }).value;
  const v2 = 2 / (1 / 340);
  if (close(v, v2)) { console.log(`✓ 波速 v=λf 与 v=λ/T 一致（${v}）`); pass++; }
  else { console.log('✗ 波速两路不一致'); fail++; }
}

console.log('\n═══ 四、概念挂载（R-P16：法则不能跨运动类型用）═══');
const upChk = [
  ['phys_buoyancy', 'buoyancy|浮力'],
  ['phys_pressure', 'pressure|压力'],
  ['phys_liquid_pressure', 'liquid_pressure|液体压强'],
  ['phys_wave_speed', 'wave_speed|波速'],
  ['phys_torque', 'torque|力矩'],
  ['phys_angular_momentum', 'angular_momentum|角动量'],
];
for (const [law, up] of upChk) {
  const L = physLaw(law);
  if (L && L.up && L.up[0] === up) { console.log(`✓ ${law} → ${up}`); pass++; }
  else { console.log(`✗ ${law} up[0]=${L && L.up && L.up[0]}，期望 ${up}`); fail++; }
}

console.log('\n═══ 五、失效条件不许空（R-P06）═══');
for (const [law] of upChk) {
  const L = physLaw(law);
  const inv = (L && L.domain && L.domain.invalid_when) || [];
  if (inv.length) { console.log(`✓ ${law} 有 ${inv.length} 条失效条件`); pass++; }
  else { console.log(`✗ ${law} 失效条件为空`); fail++; }
}

console.log(`\n${fail === 0 ? '全部通过' : '有失败'}：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
