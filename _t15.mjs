import { ask } from './math_zh.js';
for (const q of ['求曲线y=x^3在点(1,1)处的切线方程','求曲线y=x^2在点(2,4)处的切线方程','已知x>0，求x+1/x的最小值','已知x>0，求x+4/x的最小值','已知x>0，求x+2/x的最小值','求y=x^3在x=2处的切线方程'])
  { let r; try{r=ask(q);}catch(e){r={ok:false,why:e.message}}
    console.log(q,'→', r.ok===false?('[缺]'+(r.why||r.reason)):(r.text||'').slice(0,180)); }
