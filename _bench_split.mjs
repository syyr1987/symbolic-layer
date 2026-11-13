import { createSemanticLayer } from './loader.js';
import { d, setSememes } from './calculus.js';
const S = createSemanticLayer({ blocks: ['core'] }).sememes;

const GROUPS = {
  '纯幂': ['x^3','x^5','x^7','x^10'],
  '纯三角/指数': ['sin(x)','cos(x)','tan(x)','exp(x)','ln(x)','sqrt(x)'],
  '乘法（走乘积/常数倍）': ['x*sin(x)','2*x^3','1/3*x^3','x^2*sin(x)','x*cos(x)','3*x*ln(x)'],
  '加法（走和差）': ['x^2+3*x','sin(x)+cos(x)','x^3+x^2+x','ln(x)+exp(x)'],
  '链式嵌套': ['sin(2*x)','sin(x^2)','exp(3*x)','ln(x^2+1)','sin(3*x)+cos(2*x)'],
};
function run(list, on, N) {
  setSememes(on ? S : null);
  const t = process.hrtime.bigint();
  for (let i = 0; i < N; i++) d(list[i % list.length]);
  return Number(process.hrtime.bigint() - t) / N / 1000;
}
const med = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)];
console.log('组'.padEnd(24), 'if-else'.padStart(9), '义原'.padStart(9), '比值'.padStart(8));
for (const [name, list] of Object.entries(GROUPS)) {
  run(list, false, 3000); run(list, true, 3000);
  const A = [], B = [];
  for (let r = 0; r < 9; r++) {
    if (r % 2 === 0) { A.push(run(list, false, 5000)); B.push(run(list, true, 5000)); }
    else { B.push(run(list, true, 5000)); A.push(run(list, false, 5000)); }
  }
  const a = med(A), b = med(B);
  console.log(name.padEnd(22), a.toFixed(2).padStart(9), b.toFixed(2).padStart(9), (b / a).toFixed(2).padStart(8));
}
