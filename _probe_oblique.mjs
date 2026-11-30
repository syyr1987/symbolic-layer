import { calcPhys, setSememes, physLaw } from './school_phys.js';
import fs from 'fs';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);

console.log('=== 题：v0=20 仰角30° 从 h=5m 抛出，求落地时间 ===');
const v0=20, th=30, h=5, g=10;
// 正确解：5 = 10t + 5t²  →  5t²+10t-5=0 → t=(-10+√(100+100))/10 = 0.4142
const tTrue = (-v0*Math.sin(th*Math.PI/180) + Math.sqrt((v0*Math.sin(th*Math.PI/180))**2 + 2*g*h))/g;
console.log('正确 t =', tTrue.toFixed(4), 's');

// 若被平抛法则硬套：phys_proj_y 反解 t=√(2y/g)
const r = calcPhys('phys_proj_y', {y:h, g, theta: 0 });
console.log('平抛法则硬套 t =', r.ok ? r.value.toFixed(4) : r.reason, 's   ← 差了', r.ok?(r.value/tTrue).toFixed(2)+'倍':'');

console.log('\n=== invalid_when 会不会被 calcPhys 拦？ ===');
const L = physLaw('phys_proj_y');
console.log('phys_proj_y invalid_when:', L.domain.invalid_when);
console.log('calcPhys 仍然返回:', JSON.stringify(calcPhys('phys_proj_y',{y:5,g:10, theta: 0 })));
console.log('→ calcPhys 只带出 domain 信息，不拦。判不判靠上层。');

console.log('\n=== 斜抛概念有几条法则 ===');
let n=0;
const E=JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
for (const k in E) if ((E[k].up||[]).includes('oblique_projectile|斜抛运动')) { n++; console.log('  ',E[k].for_calc||k); }
console.log('  共', n, '条');

console.log('\n=== 同理：简谐从平衡位置释放 ===');
console.log('题：单摆从平衡位置以角速度2 rad/s 经过，A=0.1，求 t=π/4 时位移');
const r2 = calcPhys('phys_shm_x_t', {A:0.1, omega:2, t:Math.PI/4, phi: 0 });
console.log('phys_shm_x_t（默认从振幅处起）:', r2.value);
console.log('正确（从平衡位置起，应为 A*sin(ωt)）:', (0.1*Math.sin(2*Math.PI/4)).toFixed(6));
console.log('→ 0.0000 vs 0.1000，差 100%');
