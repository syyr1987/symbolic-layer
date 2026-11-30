/**
 * 性能对撞：原版递归解释器 vs 扁平节点表单遍 DP。
 *
 * 为什么扁平版可能更快：
 *   1. 原版 evalAt 是递归，每个节点一次函数调用 + 参数解构 + 字符串 switch；
 *      扁平版是一次数组遍历，节点类型在编译期就摊成了 6 个 mask 位。
 *   2. 批量喂 env 时，原版每次都要重新走一遍 AST，扁平版只重走 val 数组，
 *      结构信息（left/right/num/varIdx/fnIdx）全在编译期定好。
 *
 * 为什么扁平版可能更慢：
 *   每个节点无条件算 6 项（含 170 轮 factHW 连乘），而原版按需只算 1 项。
 *   这正是「运行时间不随数据变」的代价 —— 要的是可预测，不是最快。
 */

import { parse, evalAt } from '../calculus.js';
import { compile, evalHW, evalBatchHW } from './calculus_hw.mjs';

function bench(name, fn, iters) {
  // 预热
  for (let i = 0; i < Math.min(200, iters); i++) fn(i);
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < iters; i++) fn(i);
  const t1 = process.hrtime.bigint();
  const ns = Number(t1 - t0) / iters;
  console.log(`  ${name.padEnd(34)} ${ns.toFixed(4)} µs/次`);
  return ns;
}

const CASES = [
  { src: 'x',                      env: { x: 2 } },
  { src: 'x^2+3*x+1',              env: { x: 2 } },
  { src: 'sin(x)^2+cos(x)^2',      env: { x: 1.2 } },
  { src: 'sqrt(x^2+1)*ln(x+2)',    env: { x: 2 } },
  { src: 'atan(x/2)+exp(x/3)-x^0.5', env: { x: 3 } },
];

console.log('=== 单表达式单次求值（含 parse 开销 vs 不含） ===\n');

let sumOld = 0, sumNew = 0;
for (const { src, env } of CASES) {
  const ast = parse(src);
  const c = compile(ast);

  // 先确认两边同值
  const a = evalAt(ast, env);
  const b = evalHW(c, env);
  const same = (Number.isNaN(a) && Number.isNaN(b)) || Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a));
  if (!same) { console.log(`  ⚠ 值不一致 ${src}: ${a} vs ${b}`); }

  console.log(`「${src}」  节点数 ${c.n}`);
  const o = bench('原版 evalAt（AST 已解析）', () => evalAt(ast, env), 20000);
  const n = bench('可微版 evalHW（表已编译）', () => evalHW(c, env), 20000);
  console.log(`  → 倍数 ${(o / n).toFixed(2)}×\n`);
  sumOld += o; sumNew += n;
}
console.log(`合计：原版 ${sumOld.toFixed(4)} µs，可微版 ${sumNew.toFixed(4)} µs，${(sumOld / sumNew).toFixed(2)}×\n`);

console.log('=== 批量喂 env（10000 组，同一个表达式） ===\n');
const src = 'x^2+3*x+1';
const ast = parse(src);
const c = compile(ast);
const N = 10000;
const envs = Array.from({ length: N }, (_, i) => ({ x: (i % 200) / 10 - 10 }));

const t0 = process.hrtime.bigint();
for (let i = 0; i < N; i++) evalAt(ast, envs[i]);
const t1 = process.hrtime.bigint();
const oldBatch = Number(t1 - t0) / N;
console.log(`  原版 逐点 evalAt              ${oldBatch.toFixed(4)} µs/点`);

const t2 = process.hrtime.bigint();
evalBatchHW(c, envs);
const t3 = process.hrtime.bigint();
const newBatch = Number(t3 - t2) / N;
console.log(`  可微版 evalBatchHW（复用缓冲） ${newBatch.toFixed(4)} µs/点`);
console.log(`  → 倍数 ${(oldBatch / newBatch).toFixed(2)}×\n`);

console.log('=== 编译一次性成本 ===\n');
bench('compile（建节点表）', () => compile(parse('x^2+3*x+1')), 2000);

console.log('\n=== 结论 ===');
console.log('可微版的卖点不是单次更快，而是：');
console.log('  1. 单遍数组遍历，无递归 —— 节点再多也不会爆栈');
console.log('  2. 运行时间只与节点数有关，与节点类型、数值、是否提前退出无关');
console.log('  3. 结构在编译期固化，批量喂 env 时不用重走 AST');
