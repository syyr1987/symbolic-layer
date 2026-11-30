import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);

let pass=0, fail=0;
const chk = (label, law, bind, want, tol=1e-6) => {
  const r = calcPhys(law, bind);
  if (!r.ok) { console.log(`✗ ${label}: ${r.reason}`); fail++; return; }
  const got = typeof r.value==='object' ? r.value : r.value;
  const ok = Math.abs(got-want) <= tol*Math.max(1,Math.abs(want));
  console.log(`${ok?'✓':'✗'} ${label.padEnd(34)} got=${got}  want=${want}`);
  ok?pass++:fail++;
};

console.log('=== 一、正解回归（不能变）===');
chk('work W: F10 s5 θ0', 'phys_work', {F:10,s:5,theta:0}, 50);
chk('work W: F10 s10 θ60', 'phys_work', {F:10,s:10,theta:60}, 50);
chk('incline Fgx: m2 g10 θ30', 'phys_incline_component', {m:2,g:10,theta:30}, 10);
chk('incline N: m2 g10 θ60', 'phys_incline_normal', {m:2,g:10,theta:60}, 10);
chk('static fmax: μ0.5 N20', 'phys_static_limit', {mu:0.5,N:20}, 10);
chk('shm x: A0.1 ω2 t0', 'phys_shm_x_t', {A:0.1,omega:2,t:0, phi: 0 }, 0.1);
chk('proj v: v0 15 g10 t2', 'phys_proj_v', {v0:15,g:10,t:2, theta: 0 }, 25);
chk('workE W: m2 v1 0 v2 10', 'phys_work_energy', {m:2,v1:0,v2:10}, 100);
chk('newton3 F_ba: F_ab 5', 'phys_newton3', {F_ab:5}, -5);
chk('theta_t: ω0 2 α2 t3', 'phys_kin_theta_t', {omega0:2,alpha:2,t:3}, 15);
chk('impulse_mom F: m2 v10 v0 0 t5', 'phys_impulse_momentum', {m:2,v:10,v0:0,t:5}, 4);
chk('momcons u_common', 'phys_momentum_conservation', {m1:1,v1:2,m2:1,v2:-2}, 0);

console.log('\n=== 二、新补的反解（原来全报凑不出）===');
chk('work θ: W50 F10 s10', 'phys_work', {W:50,F:10,s:10}, 60);
chk('work θ: 负功 W-50', 'phys_work', {W:-50,F:10,s:10}, 120);
chk('incline m: Fgx10 g10 θ30', 'phys_incline_component', {Fgx:10,g:10,theta:30}, 2);
chk('incline g: Fgx10 m2 θ30', 'phys_incline_component', {Fgx:10,m:2,theta:30}, 10);
chk('incline θ: Fgx10 m2 g10', 'phys_incline_component', {Fgx:10,m:2,g:10}, 30);
chk('normal m: N10 g10 θ60', 'phys_incline_normal', {N:10,g:10,theta:60}, 2);
chk('normal θ: N10 m2 g10', 'phys_incline_normal', {N:10,m:2,g:10}, 60);
chk('static μ: fmax10 N20', 'phys_static_limit', {fmax:10,N:20}, 0.5);
chk('static N: fmax10 μ0.5', 'phys_static_limit', {fmax:10,mu:0.5}, 20);
chk('shm A: x0.1 ω2 t0', 'phys_shm_x_t', {x:0.1,omega:2,t:0, phi: 0 }, 0.1);
chk('shm A: x0 ω2 tπ/4', 'phys_shm_x_t', {x:0,omega:2,t:Math.PI/4, phi: 0 }, 0);
chk('proj v0: v25 g10 t2', 'phys_proj_v', {v:25,g:10,t:2, theta: 0 }, 15);
chk('proj t: v25 v0 15 g10', 'phys_proj_v', {v:25,v0:15,g:10, theta: 0 }, 2);
chk('workE m: W100 v1 0 v2 10', 'phys_work_energy', {W:100,v1:0,v2:10}, 2);
chk('newton3 F_ab: F_ba -5', 'phys_newton3', {F_ba:-5}, 5);
chk('theta_t ω0: θ15 α2 t3', 'phys_kin_theta_t', {theta:15,alpha:2,t:3}, 2);
chk('theta_t α: θ15 ω0 2 t3', 'phys_kin_theta_t', {theta:15,omega0:2,t:3}, 2);
chk('impulse_mom m: F4 t5 v10 v0 0', 'phys_impulse_momentum', {F:4,t:5,v:10,v0:0}, 2);
chk('momcons m1', 'phys_momentum_conservation', {m2:1,v1:2,v2:-2,u1:0,u2:0}, 1);

console.log('\n=== 三、交叉验证：同一条结论两条独立路 ===');
// 斜面滑下：能量 √(2gh) vs 牛二+运动学
const g=10, h=5;
const vEnergy = Math.sqrt(2*g*h);
const a = g*Math.sin(30*Math.PI/180);
const vKin = Math.sqrt(2*a*(h/Math.sin(30*Math.PI/180)));
console.log(`能量路径 v=${vEnergy.toFixed(6)}  牛顿路径 v=${vKin.toFixed(6)}  ${Math.abs(vEnergy-vKin)<1e-9?'✓一致':'✗不一致'}`);
// 反解 θ 后回代
const th = calcPhys('phys_work',{W:50,F:10,s:10}).value;
const Wback = calcPhys('phys_work',{F:10,s:10,theta:th}).value;
console.log(`θ=${th.toFixed(4)}° 回代 W=${Wback.toFixed(6)}  ${Math.abs(Wback-50)<1e-9?'✓自洽':'✗'}`);

console.log(`\n结果: ${pass} 通过 / ${fail} 失败`);
process.exit(fail?1:0);
