import { ask } from './math_zh.js';
for (const q of ['求f(x)=x^3-3x的导数','求f(x)=x·e^x的导数','求f(x)=x^2·lnx的导数','求∫x^2dx','求∫sinxdx','求lim sin(x)/x 当x趋于0','求 y=x^2 的导数','x^3 的导数'])
  { let r; try{r=ask(q);}catch(e){r={ok:false,why:e.message}}
    console.log(q,'→', r.ok===false?('[缺]'+(r.why||r.reason)):(r.text||JSON.stringify(r)).slice(0,120)); }
