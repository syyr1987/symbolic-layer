import { ask } from './math_zh.js';
for (const q of ['什么是无理数','什么是有理数','无理数是什么','什么是质数','什么是等差数列'])
  { let r; try{r=ask(q);}catch(e){r={ok:false,why:e.message}}
    console.log(q,'→', JSON.stringify(r).slice(0,220)); }
