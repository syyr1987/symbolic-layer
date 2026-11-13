import { createSemanticLayer } from './loader.js';
import { d, setSememes } from './calculus.js';
import { integrateChecked, setSememes as setIntSem } from './integrate.js';

const S = createSemanticLayer().sememes;
function bench(fn, iters) {
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < iters; i++) fn(i);
  return Number(process.hrtime.bigint() - t0) / 1e6;
}
const D = ['x^3','x^5','x^2+3*x','1/3*x^3','2*x^3','sin(x)','cos(x)','tan(x)','ln(x)','sqrt(x)','exp(x)','x*sin(x)','sin(2*x)','x^2*sin(x)','sin(3*x)+cos(2*x)'];
const I = ['x^2','x^3','sin(x)','cos(x)','x*e^x','ln(x)','x^2*e^x','1/(1+x^2)','1/sqrt(1-x^2)'];

// 交替跑，消除 JIT 顺序偏差：每轮先 A 后 B，下一轮先 B 后 A
const A = [], B = [];
for (let r = 0; r < 8; r++) {
  const order = r % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
  for (const who of order) {
    if (who === 'A') { setSememes(null); A.push(bench(i => d(D[i % D.length]), 3000)); }
    else { setSememes(S); B.push(bench(i => d(D[i % D.length]), 3000)); }
  }
}
const m = a => { const x = [...a].sort((p, q) => p - q); return x[Math.floor(x.length / 2)]; };
const ma = m(A), mb = m(B);
console.log('=== 求导（交替顺序，各 8 轮 × 3000 次）===');
console.log(`  计算器 if-else   ${(ma / 3000 * 1000).toFixed(2)}µs  样本 ${A.map(x=>(x/3000*1000).toFixed(2)).join(' ')}`);
console.log(`  义原路径         ${(mb / 3000 * 1000).toFixed(2)}µs  样本 ${B.map(x=>(x/3000*1000).toFixed(2)).join(' ')}`);
console.log(`  → ${(mb / ma).toFixed(2)}x，每次多 ${((mb - ma) / 3000 * 1000).toFixed(2)}µs\n`);

const IA = [], IB = [];
for (let r = 0; r < 8; r++) {
  const order = r % 2 === 0 ? ['A', 'B'] : ['B', 'A'];
  for (const who of order) {
    if (who === 'A') { setIntSem(null); IA.push(bench(i => integrateChecked(I[i % I.length]), 500)); }
    else { setIntSem(S); IB.push(bench(i => integrateChecked(I[i % I.length]), 500)); }
  }
}
const mia = m(IA), mib = m(IB);
console.log('=== 积分（交替顺序，各 8 轮 × 500 次）===');
console.log(`  原路径           ${(mia / 500 * 1000).toFixed(2)}µs`);
console.log(`  义原路径         ${(mib / 500 * 1000).toFixed(2)}µs`);
console.log(`  → ${(mib / mia).toFixed(2)}x\n`);

// 不可积式子：义原路径应该显著快，因为清单命中就短路
const N = ['e^(-x^2)', 'sin(x)/x', '1/ln(x)', 'x^x', 'e^x/x', 'sin(x^2)'];
const NA = [], NB = [];
for (let r = 0; r < 6; r++) {
  setIntSem(null); NA.push(bench(i => integrateChecked(N[i % N.length]), 200));
  setIntSem(S);    NB.push(bench(i => integrateChecked(N[i % N.length]), 200));
}
const mna = m(NA), mnb = m(NB);
console.log('=== 不可积式子（6 个 × 200 次）===');
console.log(`  原路径（跑到算不出为止）  ${(mna / 200 * 1000).toFixed(2)}µs`);
console.log(`  义原路径（清单命中即短路） ${(mnb / 200 * 1000).toFixed(2)}µs`);
console.log(`  → ${(mnb / mna).toFixed(2)}x`);
