import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
let pass=0,fail=0;
const chk=(l,law,b,w,tol=1e-6)=>{const r=calcPhys(law,b);
 if(!r.ok){console.log(`✗ ${l}: ${r.reason}`);fail++;return;}
 const ok=Math.abs(r.value-w)<=tol*Math.max(1,Math.abs(w));
 console.log(`${ok?'✓':'✗'} ${l.padEnd(32)} got=${r.value}  want=${w}`); ok?pass++:fail++;};

chk('proj_v g: v25 v0 15 t2','phys_proj_v',{v:25,v0:15,t:2, theta: 0 },10);
chk('proj_v 回归: v0 15 g10 t2','phys_proj_v',{v0:15,g:10,t:2, theta: 0 },25);
chk('mech g: v1 0 h1 5 v2 10 h2 0','phys_mech_energy',{v1:0,h1:5,v2:10,h2:0},10);
chk('mech 回归: h1 5 h2 0 v1 0','phys_mech_energy',{h1:5,h2:0,v1:0,g:10},10);
chk('grav G: F=G*1*1/1 反解','phys_gravitation',{F:6.674e-11,m1:1,m2:1,r:1},6.674e-11);
chk('grav 回归','phys_gravitation',{G:6.674e-11,m1:1,m2:1,r:1},6.674e-11);
chk('gsurf G: g10 r1e7 M6e24','phys_g_surface',{g:10,r:1e7,M:6e24},10*1e14/6e24);
chk('gsurf 回归: G M r','phys_g_surface',{G:6.674e-11,M:5.965e24,r:6.371e6},9.82,1e-3);

console.log('\n=== 太阳系回归（R-P30/R-P34 守卫）===');
const G=6.674e-11, Msun=1.9885e30;
const aMer=5.7909e10;
const v=Math.sqrt(G*Msun/aMer);
const T=2*Math.PI*aMer/v;
console.log(`水星周期 ${(T/86400).toFixed(3)} 天（观测 87.969）${Math.abs(T/86400-87.969)<0.05?'✓':'✗'}`);
console.log(`\n${pass} 通过 / ${fail} 失败`);
