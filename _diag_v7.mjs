import { loadClosure, traceChain, renderChain } from './closure.js';
const cube = loadClosure('cube');
const cub  = loadClosure('cuboid');
console.log('=== cube: perp_lp(BC1, CDA1B1) ===');
console.log(renderChain(traceChain('perp_lp(BC1, CDA1B1)', cube)));

console.log('\n=== cube: para_ll(AB1, DC1) 前 3 步 ===');
const ch = traceChain('para_ll(AB1, DC1)', cube).slice(0,4);
for (const s of ch) console.log(' ', s.goal, '←', s.law);

console.log('\n=== cuboid 缺不缺 perp_lp(BC1, CDA1B1) 的前提 ===');
const need = ['perp_ll(BC1, DA1)','perp_ll(BC1, A1B1)','meet(DA1, A1B1)','in(DA1, CDA1B1)','in(A1B1, CDA1B1)'];
for (const f of need) console.log(' ', f, '→', cub.set.has(f));
console.log('\ncube 里这些在不在：');
for (const f of need) console.log(' ', f, '→', cube.set.has(f));
