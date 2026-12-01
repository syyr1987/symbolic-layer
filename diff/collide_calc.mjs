/**
 * calculus.js 数值出口对撞：evalAt vs evalHW
 *
 * 覆盖 6 种节点类型（n / v / + / * / ^ / f）和 16 个函数。
 * 判据：相对误差 < 1e-12，或两边同为 NaN（NaN 是「数学上无实数值」的真实语义，
 * 比如负数开偶次根，必须一致地给 NaN，不能一边 NaN 一边有值）。
 */

import { parse, evalAt } from '../calculus.js';
import { compile, evalHW, evalStrHW, evalBatchHW } from './calculus_hw.mjs';

const EXPRS = [
  // 数字与常量
  '3', '0', 'e', 'pi', '2*e',
  // 变量
  'x', 'y', 'x+y', 'x-y',
  // 四则
  'x+1', 'x*2', 'x+1*2', '(x+1)*2', 'x*y+1',
  // 幂
  'x^2', 'x^3', 'x^0.5', 'x^(-1)', '2^3', '2^0.5', 'e^x', '(-2)^3', '(-2)^2',
  // 函数
  'sin(x)', 'cos(x)', 'tan(x)', 'ln(x)', 'log(x)', 'log2(x)', 'lg(x)',
  'sqrt(x)', 'exp(x)', 'asin(x)', 'acos(x)', 'atan(x)', 'abs(x)',
  'rad(x)', 'deg(x)',
  // 复合
  'sin(x)^2+cos(x)^2', 'x^2+3*x+1', '(x+1)*(x-1)', 'pi*x',
  'sqrt(x^2+1)', 'ln(exp(x))', 'atan(x/2)',
  // 二元函数（min/max/logb）—— 阶段 3 新增，把几何里最常见的两级钳位收进主路径
  'min(x,2)', 'max(x,2)', 'min(x,y,3)', 'max(x,y,3)',
  'max(-1,min(1,x))', 'max(-1,min(1,x/3))',
  'log(2,8)', 'log(10,1000)', 'log(x,100)',
  'deg(acos(max(-1,min(1,x))))',
  'min(a+b-c, a+c-b, b+c-a)',
  // atan2：辅助角公式的 φ 靠它判象限。化简成 atan(y/x) 会在 x<0 时差 π，
  //   所以要单独验它，而且必须带 x<0 的 env（ENVS 里 x=-3 那组）。
  'atan2(y,x)', 'atan2(1,x)', 'deg(atan2(y,x))',
];

const ENVS = [
  { x: 0.5, y: 2 },
  { x: 2, y: -1 },
  { x: -3, y: 0.25 },
  { x: 0, y: 1 },
  { x: 1, y: 1 },
  { x: 10, y: 0.1 },
  // a/b/c 是三角形三边的名字，专给「三边关系」那条表达式用。
  //   三条都带 x/y，是因为求值器对缺失变量的处理是「报错」而不是「当 0」——
  //   带上了才不会让别的表达式在这组 env 上炸。
  { x: 0.5, y: 2, a: 3, b: 4, c: 5 },
  { x: 2, y: -1, a: 1, b: 1, c: 5 },
];

const relErr = (a, b) => {
  if (Number.isNaN(a) && Number.isNaN(b)) return 0;
  if (Number.isNaN(a) || Number.isNaN(b)) return Infinity;
  if (!isFinite(a) || !isFinite(b)) return a === b ? 0 : Infinity;
  const m = Math.max(Math.abs(a), Math.abs(b), 1e-300);
  return Math.abs(a - b) / m;
};

let pass = 0, fail = 0;
const fails = [];

for (const src of EXPRS) {
  let ast, c;
  try {
    ast = parse(src);
    c = compile(ast);
  } catch (e) {
    console.log(`⚠️  编译失败 ${src}: ${e.message}`);
    fail++;
    fails.push(src + ' [compile]');
    continue;
  }
  let worst = 0, worstEnv = null, cnt = 0;
  for (const env of ENVS) {
    let a, b;
    try { a = evalAt(ast, env); } catch (e) { a = 'ERR'; }
    try { b = evalHW(c, env); } catch (e) { b = 'ERR'; }
    if (typeof a === 'string' || typeof b === 'string') {
      // 一边报错一边不报，也算不一致
      if (a !== b) { worst = Infinity; worstEnv = env; }
      continue;
    }
    const d = relErr(a, b);
    if (d > worst) { worst = d; worstEnv = env; }
    cnt++;
  }
  if (worst < 1e-12) { pass++; }
  else { fail++; fails.push(`${src}  差 ${worst.toExponential(2)} @ ${JSON.stringify(worstEnv)}`); }
  console.log(`${worst < 1e-12 ? '✅' : '❌'} ${src.padEnd(22)} 最大相对差 ${worst.toExponential(2)}  (${cnt} 组 env)`);
}

// 批量：同一表达式多个 env
{
  const c = compile(parse('x^2+3*x+1'));
  const envs = [];
  for (let i = 0; i < 1000; i++) envs.push({ x: i / 100 });
  const batch = evalBatchHW(c, envs);
  let worst = 0;
  const ast = parse('x^2+3*x+1');
  for (let i = 0; i < 1000; i++) worst = Math.max(worst, relErr(evalAt(ast, envs[i]), batch[i]));
  console.log(`\n批量 1000 点  x^2+3x+1  最大相对差 ${worst.toExponential(2)}  ${worst < 1e-12 ? '✅' : '❌'}`);
  if (worst >= 1e-12) fails.push('batch');
}

console.log(`\n${fail === 0 ? `全部通过（${pass} 个表达式）` : `失败 ${fail} 项`}`);
if (fails.length) { console.log('---'); fails.forEach(f => console.log('  ' + f)); }
process.exit(fail === 0 ? 0 : 1);
