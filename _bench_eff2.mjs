import { createSemanticLayer } from './loader.js';
import { d, setSememes, parse, simp } from './calculus.js';
import { integrateChecked, setSememes as setIntSem } from './integrate.js';

const S = createSemanticLayer().sememes;

function bench(fn, iters) {
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < iters; i++) fn(i);
  return Number(process.hrtime.bigint() - t0) / 1e6;
}
function med7(fn, iters) {
  const t = []; for (let r = 0; r < 7; r++) t.push(bench(fn, iters));
  t.sort((a, b) => a - b); return t[3];
}
function line(label, ms, iters) {
  const per = (ms / iters) * 1000;
  console.log(`${label.padEnd(26)} ${per.toFixed(2).padStart(7)}µs | ${(iters / ms * 1000).toFixed(0).padStart(7)} 次/秒`);
  return per;
}

const D = ['x^3','x^5','x^2+3*x','1/3*x^3','2*x^3','sin(x)','cos(x)','tan(x)','ln(x)','sqrt(x)','exp(x)','x*sin(x)','sin(2*x)','x^2*sin(x)','sin(3*x)+cos(2*x)'];
const I = ['x^2','x^3','sin(x)','cos(x)','x*e^x','ln(x)','x^2*e^x','1/(1+x^2)','1/sqrt(1-x^2)'];

// 预热
for (let i = 0; i < 3000; i++) { setSememes(null); d(D[i % D.length]); setSememes(S); d(D[i % D.length]); }

console.log('=== 求导（15 式 × 3000 × 中位 7）===');
setSememes(null); const da = line('计算器路径 if-else', med7(i => d(D[i % D.length]), 3000), 3000);
setSememes(S);    const db = line('义原路径（缓存 form）', med7(i => d(D[i % D.length]), 3000), 3000);
console.log(`  → 义原 / 计算器 = ${(db / da).toFixed(2)}x，每次多 ${(db - da).toFixed(2)}µs\n`);

console.log('=== 积分（9 式 × 800 × 中位 7）===');
setIntSem(null); const ia = line('原路径（无义原表）', med7(i => integrateChecked(I[i % I.length]), 800), 800);
setIntSem(S);    const ib = line('义原路径（查不可积表）', med7(i => integrateChecked(I[i % I.length]), 800), 800);
console.log(`  → 义原 / 原 = ${(ib / ia).toFixed(2)}x，每次多 ${(ib - ia).toFixed(2)}µs\n`);

console.log('=== 一次性开销 ===');
{
  const t0 = process.hrtime.bigint();
  const s2 = createSemanticLayer().sememes;
  const t1 = process.hrtime.bigint();
  console.log(`  加载义原库（${Object.keys(s2).length} 条）      ${(Number(t1 - t0) / 1e6).toFixed(1)}ms`);

  setSememes(null);
  const t2 = process.hrtime.bigint();
  setSememes(s2); d('x^3');            // 首次调用建索引 + 解析 form
  const t3 = process.hrtime.bigint();
  console.log(`  首次求导（建索引 + 解析 form）  ${(Number(t3 - t2) / 1e6).toFixed(2)}ms`);

  setIntSem(null);
  const t4 = process.hrtime.bigint();
  setIntSem(s2); integrateChecked('x^2');   // 首次建不可积索引
  const t5 = process.hrtime.bigint();
  console.log(`  首次积分（建不可积索引）        ${(Number(t5 - t4) / 1e6).toFixed(2)}ms`);
}
