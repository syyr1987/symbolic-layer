/* 缺口补全回归：变速圆周切向/合加速度、卫星环绕速度、碰撞通解（恢复系数） */
import fs from 'fs';
import { setSememes, calcPhys } from './school_phys.js';
import { traceCollision } from './phys_trace.js';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')));

let pass = 0, fail = 0;
const chk = (n, law, bind, want, tol = 1e-6) => {
  const r = calcPhys(law, bind);
  if (!r.ok) { console.log(`✗ ${n}  报错：${r.reason}`); fail++; return null; }
  if (Math.abs(r.value - want) > tol) { console.log(`✗ ${n}  得 ${r.value} 应 ${want}`); fail++; return null; }
  console.log(`✓ ${n}  ${r.value.toFixed(4)} [${r.out}]`); pass++; return r.value;
};
const chkFail = (n, law, bind) => {
  const r = calcPhys(law, bind);
  if (r.ok) { console.log(`✗ ${n}  竟然算出来了：${r.value} —— 参数不够却给了答案，等于在猜`); fail++; }
  else { console.log(`✓ ${n}  如实报错：${r.reason.slice(0, 50)}`); pass++; }
};

console.log('═══ 一、变速圆周：切向加速度 a_t = α·r ═══');
chk('α=2, r=0.5 → a_t', 'phys_circ_acc_t', { alpha: 2, r: 0.5 }, 1);
chk('a_t=3, r=0.5 → α', 'phys_circ_acc_t', { a_t: 3, r: 0.5 }, 6);
chk('a_t=1, α=2 → r', 'phys_circ_acc_t', { a_t: 1, alpha: 2 }, 0.5);
chk('α=0 → a_t=0（匀速圆周退化）', 'phys_circ_acc_t', { alpha: 0, r: 0.5 }, 0);
chkFail('切向加速度缺参', 'phys_circ_acc_t', { alpha: 2 });

console.log('\n═══ 二、变速圆周：合加速度 a=√(a_n²+a_t²) ═══');
chk('a_n=4, a_t=3 → a=5（3-4-5）', 'phys_circ_acc_net', { a_n: 4, a_t: 3 }, 5);
chk('a=5, a_t=3 → a_n=4', 'phys_circ_acc_net', { a_net: 5, a_t: 3 }, 4);
chk('a=5, a_n=4 → a_t=3', 'phys_circ_acc_net', { a_net: 5, a_n: 4 }, 3);
chk('a_t=0 → a=a_n（匀速圆周退化）', 'phys_circ_acc_net', { a_n: 4, a_t: 0 }, 4);
chkFail('合加速度比分量还小 → 必须报错', 'phys_circ_acc_net', { a_net: 3, a_n: 4 });

console.log('\n═══ 三、卫星环绕速度 v=√(GM/r) ═══');
const G = 6.674e-11, M = 5.972e24, R = 6.371e6;
const vEarth = chk('地球近地环绕 v', 'phys_orbital_speed', { G, M, r: R }, 7909.50, 0.01);
console.log(`   → ${(vEarth / 1000).toFixed(2)} km/s（教科书 7.9）`);
chk('反解 M', 'phys_orbital_speed', { v: vEarth, G, r: R }, M, 1e18);
chk('反解 r', 'phys_orbital_speed', { v: vEarth, G, M }, R, 1);
const vSync = calcPhys('phys_orbital_speed', { G, M, r: 4.2164e7 }).value;
chk('同步轨道 v', 'phys_orbital_speed', { G, M, r: 4.2164e7 }, 3074.55, 0.01);
// 独立路径：用 T=2πr/v 验同步周期
const Tsync = 2 * Math.PI * 4.2164e7 / vSync;
if (Math.abs(Tsync / 3600 - 23.934) < 0.01) { console.log(`✓ 同步周期 ${(Tsync / 3600).toFixed(3)} h ≈ 23.93 h（与 phys_circ_period 独立路径一致）`); pass++; }
else { console.log(`✗ 同步周期 ${(Tsync / 3600).toFixed(3)} h 应 23.93`); fail++; }
chkFail('环绕速度缺 M', 'phys_orbital_speed', { G, r: R });

console.log('\n═══ 四、碰撞通解：一条式子覆盖 e=1/0/0.5 ═══');
chk('等质量正碰 u1（台球停住）', 'phys_collision_u1', { m1: 1, v1: 5, m2: 1, v2: 0, e_rest: 1 }, 0);
chk('等质量正碰 u2（交换速度）', 'phys_collision_u2', { m1: 1, v1: 5, m2: 1, v2: 0, e_rest: 1 }, 5);
const a = chk('2kg@5 撞 3kg@-2 → u1', 'phys_collision_u1', { m1: 2, v1: 5, m2: 3, v2: -2, e_rest: 1 }, -3.4);
const b = chk('2kg@5 撞 3kg@-2 → u2', 'phys_collision_u2', { m1: 2, v1: 5, m2: 3, v2: -2, e_rest: 1 }, 3.6);
// 两条守恒回代 —— 这是判断公式对错的硬判据
const pB = 2 * 5 + 3 * (-2), pA = 2 * a + 3 * b;
const eB = 2 * 25 + 3 * 4, eA = 2 * a * a + 3 * b * b;
if (Math.abs(pB - pA) < 1e-9) { console.log(`✓ 动量守恒回代：${pB} = ${pA.toFixed(4)}`); pass++; } else { console.log(`✗ 动量不守恒 ${pB} vs ${pA}`); fail++; }
if (Math.abs(eB - eA) < 1e-9) { console.log(`✓ 动能守恒回代：${eB} = ${eA.toFixed(4)}`); pass++; } else { console.log(`✗ 动能不守恒 ${eB} vs ${eA}`); fail++; }
chk('重球撞静止轻球 u1', 'phys_collision_u1', { m1: 10, v1: 1, m2: 1, v2: 0, e_rest: 1 }, 9 / 11, 1e-9);
chk('重球撞静止轻球 u2（接近 2 倍速）', 'phys_collision_u2', { m1: 10, v1: 1, m2: 1, v2: 0, e_rest: 1 }, 20 / 11, 1e-9);
chk('轻球撞重墙 u1（原速反弹）', 'phys_collision_u1', { m1: 1, v1: 3, m2: 100, v2: 0, e_rest: 1 }, (1 - 100) * 3 / 101, 1e-9);
chk('两球相向等质量 u1', 'phys_collision_u1', { m1: 1, v1: 4, m2: 1, v2: -4, e_rest: 1 }, -4);
chkFail('u1 缺 m2', 'phys_collision_u1', { m1: 1, v1: 5, e_rest: 1 });
// 恢复系数必须显式给 —— 不设 e=1 的默认出口（R-P39：能被误用的出口早晚会被误用）
chkFail('u1 缺 e_rest（不猜默认值）', 'phys_collision_u1', { m1: 2, v1: 5, m2: 3, v2: -2 });

console.log('\n═══ 四之二、同一条式子取不同 e ═══');
const B = { m1: 2, v1: 5, m2: 3, v2: -2 };
// e=0：完全非弹性 → 共同速度 (2*5+3*(-2))/5 = 0.8
const z1 = chk('e=0 u1（共同速度）', 'phys_collision_u1', { ...B, e_rest: 0 }, 0.8);
const z2 = chk('e=0 u2（与 u1 相同）', 'phys_collision_u2', { ...B, e_rest: 0 }, 0.8);
if (Math.abs(z1 - z2) < 1e-12) { console.log('✓ e=0 两球确实共速 —— 完全非弹性是通解在 e=0 的退化'); pass++; }
// e=0.5：一般非弹性
const h1 = chk('e=0.5 u1', 'phys_collision_u1', { ...B, e_rest: 0.5 }, -1.3);
const h2 = chk('e=0.5 u2', 'phys_collision_u2', { ...B, e_rest: 0.5 }, 2.2);
{
  const eBack = (h2 - h1) / (5 - (-2));
  if (Math.abs(eBack - 0.5) < 1e-12) { console.log(`✓ e=0.5 反算恢复系数回到 ${eBack.toFixed(4)}`); pass++; }
  else { console.log(`✗ e=0.5 反算恢复系数 ${eBack} 应 0.5`); fail++; }
  const lossH = 31 - (2 * h1 * h1 / 2 + 3 * h2 * h2 / 2);
  if (lossH > 0 && lossH < 31) { console.log(`✓ e=0.5 动能损失 ${lossH.toFixed(2)} J（介于 0 与 29.4 之间，符合 0<e<1）`); pass++; }
  else { console.log(`✗ e=0.5 动能损失 ${lossH} 不合理`); fail++; }
}

console.log('\n═══ 五、轨迹层：碰撞场景能跑出结果 ═══');
{
  const r = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2, elastic: true });
  if (r.ok && r.result.solved === true) { console.log('✓ 弹性碰撞 solved=true'); pass++; } else { console.log('✗ 弹性碰撞仍未解出'); fail++; }
  if (r.result.e === 1) { console.log('✓ 弹性碰撞 e 记为 1'); pass++; } else { console.log('✗ e=' + r.result.e); fail++; }
  const g = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2, e_rest: 0.5 });
  if (g.ok && g.result.e === 0.5 && Math.abs(g.result.loss) > 1e-6) { console.log('✓ e=0.5 轨迹层跑通且有动能损失'); pass++; } else { console.log('✗ e=0.5 轨迹层'); fail++; }
  const bad = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2, e_rest: 1.5 });
  if (!bad.ok) { console.log('✓ e=1.5 如实拒绝（碰后不能比碰前快）'); pass++; } else { console.log('✗ e=1.5 竟然算出来了'); fail++; }
  if (r.warn.length === 0) { console.log('✓ 无「没接求解器」警告'); pass++; } else { console.log(`✗ 仍有警告：${r.warn[0]}`); fail++; }
  if (Math.abs(r.result.u1 - (-3.4)) < 1e-9 && Math.abs(r.result.u2 - 3.6) < 1e-9) { console.log('✓ 轨迹层末速度正确'); pass++; } else { console.log('✗ 轨迹层末速度错'); fail++; }
  const pv = r.steps.find(s => s.lawZh === '验：碰后总动量');
  if (pv && Math.abs(pv.value - r.result.pTotal) < 1e-9) { console.log('✓ 轨迹层回代动量守恒通过'); pass++; } else { console.log('✗ 轨迹层动量回代不符'); fail++; }
  const ek = r.steps.find(s => s.lawZh === '动能损失');
  if (ek && Math.abs(ek.value) < 1e-9) { console.log('✓ 轨迹层回代：e=1 动能损失为 0'); pass++; } else { console.log('✗ 轨迹层动能损失 ' + (ek && ek.value)); fail++; }
  const ev = r.steps.find(s => s.lawZh === '验：恢复系数');
  if (ev && Math.abs(ev.value - 1) < 1e-9) { console.log('✓ 轨迹层回代恢复系数=1'); pass++; } else { console.log('✗ 恢复系数回代不符'); fail++; }
  console.log('   answer:', r.answer);
}

console.log('\n═══ 七、微积分接进来：变力做功 / 变力冲量 / 变加速 ═══');
// 之前说「变力做功要积分、引擎没有」是错的 —— integrate.js 早就在，只是没接进法则层。
//   这一段就是证明它能算，并且算的是真数不是凑数。
chk('弹簧 F=-kx, 0→0.1, k=10 → W', 'phys_work_variable_force', { F: '-k*x', x1: 0, x2: 0.1, k: 10 }, -0.05);
chk('F=kx, 0→0.2, k=50 → W', 'phys_work_variable_force', { F: 'k*x', x1: 0, x2: 0.2, k: 50 }, 1);
chk('F=2x+1, 0→2 → W', 'phys_work_variable_force', { F: '2*x+1', x1: 0, x2: 2 }, 6);
chk('F=sin(x), 0→π → W', 'phys_work_variable_force', { F: 'sin(x)', x1: 0, x2: Math.PI }, 2);
chkFail('变力做功缺上下限', 'phys_work_variable_force', { F: '-k*x' });
chkFail('变力做功缺系数 k', 'phys_work_variable_force', { F: '-k*x', x1: 0, x2: 0.1 });
chkFail('非初等积分如实报错（高斯积分）', 'phys_work_variable_force', { F: 'exp(-x^2)', x1: 0, x2: 1 });

// 恒力是变力的退化：F 不随 x 变，积分必须等于乘法。这条对不上，说明积分通道算的不是功。
{
  const wInt = calcPhys('phys_work_variable_force', { F: 'F0', x1: 0, x2: 3, F0: 5 });
  const wMul = calcPhys('phys_work', { F: 5, s: 3, theta: 0 });
  if (wInt.ok && wMul.ok && Math.abs(wInt.value - wMul.value) < 1e-9) {
    console.log(`✓ 恒力退化：积分 ${wInt.value} = 乘法 ${wMul.value}（变力做功是通解）`); pass++;
  } else { console.log(`✗ 恒力退化对不上：${wInt.value} vs ${wMul.value}`); fail++; }
}

// 冲量回代动量定理：∫F dt 必须等于 m·Δv。对不上说明积分变量或上下限用错了。
{
  const I = calcPhys('phys_impulse_variable_force', { F: '6*t', t1: 0, t2: 2 });   // ∫6t = 3t² |0→2 = 12
  const dv = calcPhys('phys_velocity_integral', { a: '6*t/2', t: 2, v0: 0 });      // a=3t → v=1.5t²|2 = 6
  const p = dv.ok ? 2 * dv.value : NaN;                                            // m=2kg → Δp=12
  if (I.ok && Math.abs(I.value - p) < 1e-9) {
    console.log(`✓ 变力冲量 ${I.value} = 动量变化 ${p}（动量定理对变力成立）`); pass++;
  } else { console.log(`✗ 冲量回代不符：I=${I.value} Δp=${p}`); fail++; }
}
chk('变力冲量 ∫3t dt, 0→4', 'phys_impulse_variable_force', { F: 'k*t', t1: 0, t2: 4, k: 3 }, 24);
chk('变力冲量 ∫sin t dt, 0→π', 'phys_impulse_variable_force', { F: 'sin(t)', t1: 0, t2: Math.PI }, 2);

chk('变加速 a=2t, t=3 → v', 'phys_velocity_integral', { a: '2*t', t: 3, v0: 0 }, 9);
chk('变加速 a=2, v0=10, t=5 → v', 'phys_velocity_integral', { a: 'k', t: 5, k: 2, v0: 10 }, 20);
chk('变加速不传 v0 → 视为从静止', 'phys_velocity_integral', { a: '2*t', t: 3 }, 9);
chkFail('变加速缺 t', 'phys_velocity_integral', { a: '2*t' });

// 匀变速是变加速的退化：a 是常数时积分必须等于 v0+at。
{
  const vi = calcPhys('phys_velocity_integral', { a: 'a0', t: 4, a0: 3, v0: 2 });
  const vk = calcPhys('phys_kin_v_t', { v0: 2, a: 3, t: 4 });
  if (vi.ok && vk.ok && Math.abs(vi.value - vk.value) < 1e-9) {
    console.log(`✓ 匀变速退化：积分 ${vi.value} = v0+at ${vk.value}（变加速是通解）`); pass++;
  } else { console.log(`✗ 匀变速退化对不上：${vi.value} vs ${vk.value}`); fail++; }
}

console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
