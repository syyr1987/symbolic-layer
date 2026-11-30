import { calcLaw } from './sememe_calc.js';
import { physLaw, setSememes } from './school_phys.js';
import fs from 'fs';
const raw = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
setSememes(raw.entries);

console.log('=== 场景：卫星绕地（引力 = 向心力），两者都用 F ===');
const G=6.674e-11, M=5.965e24, r=6.771e6, m=1000;
// 引力
const g1 = calcLaw(physLaw('phys_gravitation'), {G, m1:M, m2:m, r});
console.log('引力 phys_gravitation:', JSON.stringify(g1));
// 向心力（用 v 求）
const v = Math.sqrt(G*M/r);
const c1 = calcLaw(physLaw('phys_circ_force'), {m, v, r});
console.log('向心力 phys_circ_force:', JSON.stringify(c1));
console.log('两者相等?', Math.abs(g1.value - c1.value) < 1e-3);

console.log('\n=== 若用统一 env 按符号名存 F（模拟自动绑定）===');
const env = {};
env.F = g1.value;   // 引力写进 F
console.log('env.F 写入引力后 =', env.F);
env.F = c1.value;   // 向心力覆盖
console.log('env.F 被向心力覆盖 =', env.F, '  ← 引力那个数没了');

console.log('\n=== phys_work 反解 θ 有没有出口 ===');
const w = physLaw('phys_work');
console.log('出口:', Object.keys(w.calc));
try { console.log(calcLaw(w,{W:50,F:10,s:10})); } catch(e){ console.log('缺出口报错:',e.message.slice(0,80)); }
