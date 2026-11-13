import { verifyClosure, report } from './oracle.js';
import { loadClosure } from './closure.js';

const cub = loadClosure('cuboid');

// 模拟「义原里混进了正方体专属法则」—— 给长方体闭包硬塞矩形对角线垂直
const poisoned = {
  ...cub,
  set: new Set([...cub.set, 'perp_ll(AC, BD)', 'perp_ll(BD, AC)']),
};
const res = verifyClosure('cuboid', poisoned);
console.log('注入一条错结论后：');
console.log(report('cuboid', res));
console.log('\nok =', res.ok, '（false 表示哨兵拦住了）');

// 真正 buildClosure 时会不会抛错
console.log('\n--- 模拟 buildClosure 的阻断 ---');
if (res.wrong.length) {
  const list = res.wrong.slice(0, 3).map(w => `  ${w.goal}　几何=否　闭包=是`).join('\n');
  console.log(`会抛：闭包有 ${res.wrong.length} 条错结论 —— 义原里混进了这个图形不成立的法则：\n${list}`);
}
