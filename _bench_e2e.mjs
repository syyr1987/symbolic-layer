import { createSemanticLayer } from './loader.js';

const t0 = process.hrtime.bigint();
const before = process.memoryUsage().heapUsed;
const M = await import('./math_zh.js');
const sl = createSemanticLayer();
const loadMs = Number(process.hrtime.bigint() - t0) / 1e6;
global.gc?.();
const after = process.memoryUsage().heapUsed;

const n = Object.keys(sl.sememes).length;
console.log('=== 一次性开销 ===');
console.log(`  加载义原库（${n} 条）+ math_zh 模块   ${loadMs.toFixed(0)}ms`);
console.log(`  常驻堆内存                        ${((after - before) / 1048576).toFixed(1)}MB\n`);

// 端到端：中文问句 → 解析 → 运算 → 返回
const Q = [
  'x的立方的导数',
  'x的平方的导数',
  'sin(x)的导数',
  'x的平方加3x的导数',
  'e的x次方的导数',
  'x的平方的积分',
  'sin(x)的积分',
  'e的负x平方的积分',
];
// 预热
for (let i = 0; i < 200; i++) for (const q of Q) M.ask(q);

function timeIt(fn, iters) {
  const t = process.hrtime.bigint();
  for (let i = 0; i < iters; i++) fn(i);
  return Number(process.hrtime.bigint() - t) / iters / 1000; // µs
}
const rows = [];
for (const q of Q) {
  const samples = [];
  for (let r = 0; r < 7; r++) samples.push(timeIt(() => M.ask(q), 500));
  samples.sort((a, b) => a - b);
  rows.push([q, samples[3]]);
}
console.log('=== 端到端 ask() 耗时（中文问句全链路，7 轮取中位）===');
for (const [q, us] of rows) console.log(`  ${q.padEnd(20, '　')} ${us.toFixed(1)}µs`);
const all = rows.map(r => r[1]).sort((a, b) => a - b);
console.log(`  → 中位 ${all[Math.floor(all.length / 2)].toFixed(1)}µs，最慢 ${all[all.length - 1].toFixed(1)}µs`);

// 拆：解析占多少
const parseRows = [];
for (const q of ['x的立方的导数', 'e的负x平方的积分']) {
  const samples = [];
  for (let r = 0; r < 7; r++) samples.push(timeIt(() => M.parseZh(q), 500));
  samples.sort((a, b) => a - b);
  parseRows.push([q, samples[3]]);
}
console.log('\n=== 其中「中文 → 表达式」的解析耗时 ===');
for (const [q, us] of parseRows) console.log(`  ${q.padEnd(20, '　')} ${us.toFixed(1)}µs`);
