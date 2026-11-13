import { loadClosure, traceChain, renderChain } from './closure.js';
const cube = loadClosure('cube', {force:true});
const cub = loadClosure('cuboid', {force:true});

console.log('=== cube 里 para_ll(AB1, DC1) 的链 ===');
console.log(renderChain(traceChain('para_ll(AB1, DC1)', cube)));

console.log('\n=== cuboid 里 para_ll(AB1, DC1) 在不在 ===', cub.set.has('para_ll(AB1, DC1)'));

console.log('\n=== cuboid 里跟 AB1 有关的平行 ===');
console.log(cub.facts.filter(f=>f.startsWith('para_ll(AB1')||f.startsWith('para_ll(DC1')||f.includes(', AB1)')||f.includes(', DC1)')).slice(0,20));

console.log('\n=== cube 里跟 AB1 有关的平行 ===');
console.log(cube.facts.filter(f=>f.startsWith('para_ll(AB1')||f.startsWith('para_ll(DC1')||f.includes(', AB1)')||f.includes(', DC1)')).slice(0,20));

console.log('\n=== 统计 ===');
console.log('cube', cube.facts.length, 'cuboid', cub.facts.length);
for (const p of ['perp_ll','para_ll','in','meet','meet_planes','perp_lp','perp_pp','para_lp','para_pp']) {
  const a = cube.facts.filter(f=>f.startsWith(p+'(')).length;
  const b = cub.facts.filter(f=>f.startsWith(p+'(')).length;
  console.log(`  ${p.padEnd(12)} cube ${String(a).padStart(4)}  cuboid ${String(b).padStart(4)}  diff ${b-a}`);
}
