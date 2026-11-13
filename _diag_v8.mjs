import { loadClosure, traceChain, renderChain } from './closure.js';
const cube = loadClosure('cube');
const cub  = loadClosure('cuboid');
console.log('=== cube: perp_ll(BC1, CB1) ===');
console.log(renderChain(traceChain('perp_ll(BC1, CB1)', cube)));

console.log('\n=== cube: perp_lp(AB, BCC1B1) 的前提在 cuboid 里？ ===');
for (const f of ['perp_ll(AB, BC)','perp_ll(AB, BB1)','meet(BC, BB1)','in(BC, BCC1B1)','in(BB1, BCC1B1)','perp_lp(AB, BCC1B1)','in(BC1, BCC1B1)'])
  console.log(' ', f, 'cube:', cube.set.has(f), 'cuboid:', cub.set.has(f));

console.log('\n=== meet 事实条数 ===');
console.log('cube', cube.facts.filter(f=>f.startsWith('meet(')).length, 'cuboid', cub.facts.filter(f=>f.startsWith('meet(')).length);
console.log('meet(DA1, A1B1) cube:', cube.set.has('meet(DA1, A1B1)'), 'cuboid:', cub.set.has('meet(DA1, A1B1)'));
console.log('cuboid 里含 DA1 的 meet:', cub.facts.filter(f=>f.startsWith('meet(DA1')||f.endsWith(', DA1)')).slice(0,6));
