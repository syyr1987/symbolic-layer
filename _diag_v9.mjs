import { loadClosure } from './closure.js';
const cub = loadClosure('cuboid');
const need = [
  'para_lp(AC, DA1C1)', 'para_lp(AB1, DA1C1)',
  'para_ll(AC, A1C1)', 'in(A1C1, DA1C1)',
  'para_ll(AB1, DA1)', 'in(DA1, DA1C1)',
  'meet(AC, AB1)', 'in(AC, ACB1)', 'in(AB1, ACB1)',
];
for (const f of need) console.log(' ', f, '→', cub.set.has(f));
console.log('\nDA1C1 面内的线：', cub.facts.filter(f=>f.endsWith(', DA1C1)')).slice(0,12));
console.log('\nACB1 面内的线：', cub.facts.filter(f=>f.endsWith(', ACB1)')).slice(0,8));
