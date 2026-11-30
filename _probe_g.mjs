import { calcPhys } from './school_phys.js';
import { setSememes } from './school_phys.js';
import fs from 'fs';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);

const T = (label, law, bind) => {
  const r = calcPhys(law, bind);
  console.log(`${label.padEnd(38)} ${r.ok ? 'OK  ' + JSON.stringify(r.value) : '✗ ' + r.reason}`);
};

console.log('=== 出口不全的实际后果 ===');
T('phys_work 求 W（已知F,s,θ）', 'phys_work', {F:10,s:5,theta:0});
T('phys_work 求 θ（已知W,F,s）', 'phys_work', {W:50,F:10,s:10});
T('phys_incline_component 求Fgx', 'phys_incline_component', {m:2,g:10,theta:30});
T('phys_incline_component 求θ', 'phys_incline_component', {Fgx:10,m:2,g:10});
T('phys_static_limit 求μ', 'phys_static_limit', {fmax:10,N:20});
T('phys_shm_x_t 求A', 'phys_shm_x_t', {x:0.1,omega:2,t:0, phi: 0 });
T('phys_proj_v 求v0', 'phys_proj_v', {v:25,g:10,t:2, theta: 0 });
T('phys_work_energy 求m', 'phys_work_energy', {W:100,v1:0,v2:10});
T('phys_newton3 求F_ab', 'phys_newton3', {F_ba:-5});

console.log('\n=== 机械能守恒 有摩擦时是否被挡 ===');
const me = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
for (const k in me) if (me[k].for_calc==='phys_mech_energy') console.log('invalid_when:', me[k].domain?.invalid_when);

console.log('\n=== 变速转动：phys_kin_theta_t 的父概念 ===');
for (const k in me) if (me[k].for_calc==='phys_kin_theta_t') console.log('up[0] =', me[k].up[0], '| form =', me[k].form);
T('求 theta（α=0 匀速）', 'phys_kin_theta_t', {omega0:2,alpha:0,t:3});
T('求 theta（α=2 变速）', 'phys_kin_theta_t', {omega0:2,alpha:2,t:3});
T('反解 omega0', 'phys_kin_theta_t', {theta:10,alpha:2,t:3});
