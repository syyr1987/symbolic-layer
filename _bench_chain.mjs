import { createSemanticLayer } from './loader.js';
const M = await import('./math_zh.js');
const C = await import('./calculus.js');

const Q = ['x的立方的导数','sin(2*x)的导数','x的平方加3x的导数','e的负x平方的积分','x的平方的积分'];
const N = 3000;
function t(fn) {
  for (let i = 0; i < 500; i++) fn(i);   // 预热
  const s = process.hrtime.bigint();
  for (let i = 0; i < N; i++) fn(i);
  return Number(process.hrtime.bigint() - s) / N / 1000;
}

console.log('=== 端到端链路拆解（5 个中文问句，各 3000 次）===\n');

// 全链路
const e2e = t(i => M.ask(Q[i % Q.length]));
// 只到表达式
const exprOnly = t(i => M.toExpr(Q[i % Q.length].replace(/的导数|的积分/, '')));
// 只算（给现成 AST）
const asts = Q.map(q => C.parse('x^3'));
const calcOnly = t(i => C.d('x^3'));
const calcSin = t(i => C.d('sin(2*x)'));

console.log(`  ① 中文 → 表达式（toExpr）        ${exprOnly.toFixed(1)}µs`);
console.log(`  ② 表达式 → 求导结果（d）           ${calcOnly.toFixed(1)}µs  (x^3) / ${calcSin.toFixed(1)}µs (sin(2x))`);
console.log(`  ①+② 合计                        ${(exprOnly + calcOnly).toFixed(1)}µs`);
console.log(`  全链路 ask()                     ${e2e.toFixed(1)}µs`);
console.log(`  → 任务识别 + 义原确认 + 剥词 等     ${(e2e - exprOnly - calcOnly).toFixed(1)}µs\n`);

// 任务识别开销：每次 ask 都重建 TASKS 词表并排序
const TASKS = M.TASKS || null;
console.log(`  其中「找任务」每轮重建词表排序 —— ${TASKS ? TASKS.length + ' 个任务' : '（未导出，无法单独测）'}`);
