import { loadClosure } from './closure.js';
const cub = loadClosure('cuboid');
console.log('cuboid 闭包条数', cub.facts.length);
console.log('含 perp_ll(AC, BD) ?', cub.set.has('perp_ll(AC, BD)'));
console.log('origin:', cub.origin.get('perp_ll(AC, BD)'));
console.log('proofMap:', cub.proofMap.get('perp_ll(AC, BD)'));
// 看 AC 和 BD 相关的所有结论
console.log('\n跟 AC/BD 相关的 perp_ll：');
console.log(cub.facts.filter(f=>f.startsWith('perp_ll(AC')||f.startsWith('perp_ll(BD')).slice(0,10));
console.log('\ntrace:', cub.trace);
