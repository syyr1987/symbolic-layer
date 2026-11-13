import { ask } from './math_zh.js';
for (const q of ['求函数y=x^2-2x+3的最小值','求y=-x^2+4x的最大值','求y=x^3的最小值','求y=x^2的最小值','计算√(9^2-6^2)','计算(-2)^3+|-3|','计算 2+3*4'])
  { let r; try{r=ask(q);}catch(e){r={ok:false,why:e.message}}
    console.log(q,'→', r.ok===false?('[缺]'+(r.why||r.reason)):(r.text||JSON.stringify(r)).slice(0,140)); }
