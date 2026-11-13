import fs from 'fs';
import { ask } from './math_zh.js';
for (const q of ['求函数y=1/(x-1)的定义域','求函数y=sqrt(x-2)的定义域','求函数y=log2(x-1)的定义域','求函数y=x^2的定义域','求f(x)=x^3-3x的单调区间','求y=x^2-2x的单调区间'])
  { let r; try{r=ask(q);}catch(e){r={ok:false,why:e.message}}
    console.log(q,'→', r.ok===false?('[缺]'+(r.why||r.reason)):(r.text||'').slice(0,200)); }
