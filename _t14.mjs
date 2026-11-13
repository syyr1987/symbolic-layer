import { parse, evalAt } from './calculus.js';
const f = parse('1/(x-1)');
const ok = x => { try { return Number.isFinite(evalAt(f, { x })); } catch { return false; } };
console.log('ok(1)', ok(1), 'ok(0.9999)', ok(0.9999), 'ok(1.0001)', ok(1.0001));
const refine=(inside,outside)=>{let a=inside,b=outside;for(let i=0;i<90;i++){const m=(a+b)/2;if(ok(m))a=m;else b=m;}return a;};
console.log('refine', refine(0.99,1.01), 'clean', Math.round(refine(0.99,1.01)*1e6)/1e6);
console.log('log2', JSON.stringify(parse('log2(x-1)')).slice(0,120));
