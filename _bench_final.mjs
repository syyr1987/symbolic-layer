import { createSemanticLayer } from './loader.js';
import { d, setSememes } from './calculus.js';

const S = createSemanticLayer({ blocks: ['core'] }).sememes;
const D = ['x^3','x^5','x^2+3*x','1/3*x^3','2*x^3','sin(x)','cos(x)','tan(x)','ln(x)','sqrt(x)','exp(x)','x*sin(x)','sin(2*x)','x^2*sin(x)','sin(3*x)+cos(2*x)'];
const N = 20000;

function run(on) {
  setSememes(on ? S : null);
  const t = process.hrtime.bigint();
  for (let i = 0; i < N; i++) d(D[i % D.length]);
  return Number(process.hrtime.bigint() - t) / N / 1000;
}
// 预热
run(true); run(false); run(true); run(false);

const A = [], B = [];
for (let r = 0; r < 15; r++) {
  if (r % 2 === 0) { A.push(run(false)); B.push(run(true)); }
  else { B.push(run(true)); A.push(run(false)); }
}
const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
const a = med(A), b = med(B);
console.log(`计算器 if-else   ${a.toFixed(3)}µs/次   (${(1e6/a/1000).toFixed(0)}k 次/秒)`);
console.log(`义原路径         ${b.toFixed(3)}µs/次   (${(1e6/b/1000).toFixed(0)}k 次/秒)`);
console.log(`→ ${(b/a).toFixed(2)}x，每次多 ${(b-a).toFixed(3)}µs`);
console.log(`样本 A: ${A.map(x=>x.toFixed(2)).join(' ')}`);
console.log(`样本 B: ${B.map(x=>x.toFixed(2)).join(' ')}`);
