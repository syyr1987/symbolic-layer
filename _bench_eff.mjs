import { createSemanticLayer } from './loader.js';
import { d, setSememes } from './calculus.js';

const S = createSemanticLayer().sememes;

const CASES = [
  'x^3', 'x^5', 'x^2+3*x', '1/3*x^3', '2*x^3',
  'sin(x)', 'cos(x)', 'tan(x)', 'ln(x)', 'sqrt(x)', 'exp(x)',
  'x*sin(x)', 'sin(2*x)', 'x^2*sin(x)', 'sin(3*x)+cos(2*x)',
];

function bench(fn, iters) {
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < iters; i++) fn(i % CASES.length);
  const t1 = process.hrtime.bigint();
  return Number(t1 - t0) / 1e6;
}

function run(label, iters = 3000) {
  const times = [];
  for (let r = 0; r < 7; r++) times.push(bench(i => d(CASES[i]), iters));
  times.sort((a, b) => a - b);
  const med = times[3];
  const per = (med / iters) * 1000;
  console.log(`${label.padEnd(24)} 总 ${med.toFixed(1).padStart(7)}ms | 每次 ${per.toFixed(1).padStart(6)}µs | ${(iters / med * 1000).toFixed(0).padStart(6)} 次/秒`);
  return per;
}

for (let i = 0; i < 3000; i++) { setSememes(null); d(CASES[i % CASES.length]); setSememes(S); d(CASES[i % CASES.length]); }

console.log('【求导】15 个式子 × 3000 轮 × 7 次取中位');
setSememes(null);
const a = run('计算器路径（if-else）');
setSememes(S);
const b = run('义原路径（查法则）');
console.log(`\n  义原 / 计算器 = ${(b / a).toFixed(2)}x  ${b > a ? '（慢）' : '（快）'}`);
console.log(`  每次多花 ${(b - a).toFixed(1)}µs`);
