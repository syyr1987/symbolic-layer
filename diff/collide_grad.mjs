/**
 * 梯度对撞：解析梯度 vs 数值差分 vs 手写解析值。
 *
 * 三路而不是两路，因为每两路都会一起错：
 *   · 解析梯度 vs 数值差分 —— 两边都从同一个 AST 出发，AST 理解错了就一起错。
 *   · 解析梯度 vs 手写解析值 —— 手写值是人算的，人算错了对撞也会过。
 *   三路同时对上，才说明这条梯度链是通的。
 *
 * 判据分两档：
 *   · 对数值差分：relErr < 1e-6。差分本身有 h² 量级的截断误差，
 *     卡更严没有意义 —— 卡 1e-12 只会让正确实现报错。
 *   · 对手写值：relErr < 1e-12。手写值和解析梯度都是精确公式，
 *     对不上就是实现错了，没有「差分精度」这个借口。
 */

import { parse, evalAt } from '../calculus.js';
import { compile, evalHW, gradHW } from './calculus_hw.mjs';

const CASES = [
  // ── 物理公式：可微化的真实用途在这里 ──
  {
    src: '1/2*m*v^2', env: { m: 2, v: 3 },
    want: { m: 4.5, v: 6 },
    why: '动能：∂/∂m = v²/2，∂/∂v = mv',
  },
  {
    src: 'm*g*h', env: { m: 2, g: 9.8, h: 5 },
    want: { m: 49, g: 10, h: 19.6 },
    why: '重力势能：三个符号各一次',
  },
  {
    src: '1/2*a*t^2+v0*t', env: { a: 2, t: 3, v0: 1 },
    want: { a: 4.5, t: 7, v0: 3 },
    why: '匀变速位移：∂/∂t = at + v₀',
  },
  {
    src: '2*pi*sqrt(L/g)', env: { L: 1, g: 9.8 },
    // ∂/∂L = π/(g·√(L/g))；∂/∂g = -πL/(g²·√(L/g))
    want: {
      L: Math.PI / (9.8 * Math.sqrt(1 / 9.8)),
      g: -Math.PI * 1 / (9.8 * 9.8 * Math.sqrt(1 / 9.8)),
    },
    why: '单摆周期：链式法则过 sqrt 和除法',
  },
  {
    src: '(m1-m2)/(m1+m2)*v', env: { m1: 3, m2: 1, v: 2 },
    // 值 = 0.5*2 = 1
    // ∂/∂m1 = 2m2/(m1+m2)²·v = 2/16*2 = 0.25
    // ∂/∂m2 = -2m1/(m1+m2)²·v = -6/16*2 = -0.75
    want: { m1: 0.25, m2: -0.75, v: 0.5 },
    why: '一维弹性碰撞：商的求导',
  },

  // ── 数学：函数表逐个验 ──
  {
    src: 'sin(x)^2+cos(x)^2', env: { x: 0.7 },
    want: { x: 0 },
    why: '恒等式：梯度必须是 0（两路导数精确抵消）',
  },
  {
    src: 'ln(x)*exp(x)', env: { x: 1 },
    want: { x: Math.E },
    why: '乘积法则：∂ = e^x/x + ln(x)e^x',
  },
  {
    src: 'sqrt(x^2+1)', env: { x: 3 },
    want: { x: 3 / Math.sqrt(10) },
    why: '链式法则过 sqrt',
  },
  {
    src: 'x*x', env: { x: 3 },
    want: { x: 6 },
    why: '共享子表达式：同一变量两次出现，伴随必须累加（写成 = 会给 3）',
  },
  {
    src: 'x^3', env: { x: 2 },
    want: { x: 12 },
    why: '幂：∂ = 3x²',
  },
  {
    src: 'e^x', env: { x: 1 },
    want: { x: Math.E },
    why: '指数：e 是常量节点，不进梯度',
  },
  {
    src: 'atan(x/2)', env: { x: 2 },
    want: { x: 0.25 },
    why: 'atan 导数 1/(1+u²) 乘内层 1/2',
  },
  {
    src: 'abs(x)', env: { x: -3 },
    want: { x: -1 },
    why: 'abs 在负半轴导数为 -1',
  },
  {
    src: 'log(2,x)', env: { x: 8 },
    want: { x: 1 / (8 * Math.LN2) },
    why: '换底：∂/∂x = 1/(x·ln2)',
  },

  // ── 分段函数：次梯度 ──
  {
    src: 'atan2(y,x)', env: { y: 1, x: 1 },
    // ∂/∂y = x/(x²+y²) = 1/2；∂/∂x = −y/(x²+y²) = −1/2
    want: { y: 0.5, x: -0.5 },
    why: 'atan2 第一象限：两参都有梯度',
  },
  {
    src: 'atan2(y,x)', env: { y: 1, x: -1 },
    // x²+y² = 2；∂/∂y = −1/2，∂/∂x = −1/2
    want: { y: -0.5, x: -0.5 },
    why: 'atan2 第二象限：x 为负时梯度符号跟着翻（atan(y/x) 做不到）',
  },
  {
    src: 'max(-1,min(1,x))', env: { x: 0.5 },
    want: { x: 1 },
    why: '钳位区间内：梯度原样通过',
  },
  {
    src: 'max(-1,min(1,x))', env: { x: 2 },
    want: { x: 0 },
    why: '钳位饱和：梯度被截断成 0',
  },
  {
    src: 'max(-1,min(1,x))', env: { x: -2 },
    want: { x: 0 },
    why: '钳位下饱和：梯度同样截断',
  },
];

const relErr = (a, b) => {
  if (Number.isNaN(a) && Number.isNaN(b)) return 0;
  if (Number.isNaN(a) || Number.isNaN(b)) return Infinity;
  if (!isFinite(a) || !isFinite(b)) return a === b ? 0 : Infinity;
  const m = Math.max(Math.abs(a), Math.abs(b), 1e-300);
  return Math.abs(a - b) / m;
};

/** 中心差分。用原版 evalAt —— 拿可微版当基准等于自己跟自己比。 */
function numericGrad(ast, env, name) {
  const h = 1e-6;
  const up = { ...env }, dn = { ...env };
  up[name] = env[name] + h;
  dn[name] = env[name] - h;
  return (evalAt(ast, up) - evalAt(ast, dn)) / (2 * h);
}

let pass = 0, fail = 0, worstNum = 0, worstHand = 0;

for (const c of CASES) {
  const ast = parse(c.src);
  const compiled = compile(ast);
  const { value, grad } = gradHW(compiled, c.env);

  // 值本身先对一遍（梯度对了但值错了没意义）
  const v0 = evalAt(ast, c.env);
  const vErr = relErr(value, v0);

  let caseOk = vErr < 1e-12;
  const notes = [];
  for (const name of Object.keys(c.want)) {
    const gNum = numericGrad(ast, c.env, name);
    const eNum = relErr(grad[name], gNum);
    const eHand = relErr(grad[name], c.want[name]);
    worstNum = Math.max(worstNum, eNum);
    worstHand = Math.max(worstHand, eHand);
    if (eNum > 1e-6) { caseOk = false; notes.push(`∂${name} 与差分差 ${eNum.toExponential(1)}`); }
    if (eHand > 1e-12) { caseOk = false; notes.push(`∂${name} 与手写差 ${eHand.toExponential(1)}（得 ${grad[name]}，应 ${c.want[name]}）`); }
  }

  if (caseOk) {
    pass++;
    console.log(`✅ ${c.src.padEnd(20)} @ ${JSON.stringify(c.env)}`);
  } else {
    fail++;
    console.log(`❌ ${c.src.padEnd(20)} @ ${JSON.stringify(c.env)}`);
    for (const n of notes) console.log(`     ${n}`);
  }
}

console.log(`\n${'═'.repeat(64)}`);
console.log(`梯度对撞：${pass} 通过 / ${fail} 失败（共 ${CASES.length} 例）`);
console.log(`  对数值差分最大相对差：${worstNum.toExponential(2)}`);
console.log(`  对手写解析值最大相对差：${worstHand.toExponential(2)}`);

// ── 梯度下降实测：能不能真的把参数推向目标 ──
console.log(`\n${'═'.repeat(64)}`);
console.log('梯度下降实测：拟合 v 使 1/2*m*v^2 接近目标动能 50（m=2 固定）\n');

/* 学习率取 1e-3 而不是 0.05。
 *
 *   这不是调参运气：损失 L = (E−50)²，梯度 dL/dv = 2(E−50)·∂E/∂v = 2(E−50)·m·v。
 *   起点 v=1 时 |dL/dv| = 196，lr=0.05 一步就跳到 v=10.8，E 从 1 冲到 117，
 *   下一步梯度变成 2877，跳回负值 —— 二次损失的梯度随 v 线性增长，
 *   lr 必须小于 1/(2m·v²) 量级才不震荡。取 1e-3 留了 30 倍余量。
 *
 *   为什么留着这段实测而不只是对撞：梯度算对了不等于梯度能用。
 *   方向反了、量纲错了、累加漏了，对撞都可能过（只要期望值也是那么算的），
 *   但走一步损失就会上升。单调性断言就是那道闸。 */
const fitAst = parse('1/2*m*v^2');
const fitC = compile(fitAst);
let v = 1.0;
const target = 50;
const lr = 1e-3;
let prevLoss = Infinity;
let monotone = true;

for (let step = 0; step < 400; step++) {
  const { value, grad } = gradHW(fitC, { m: 2, v });
  const err = value - target;
  const loss = err * err;
  if (loss > prevLoss + 1e-12) monotone = false;
  prevLoss = loss;
  v -= lr * 2 * err * grad.v;
  if (step % 80 === 0 || step === 399) {
    console.log(`  步 ${String(step).padStart(3)}  v=${v.toFixed(6)}  E=${value.toFixed(6)}  损失=${loss.toFixed(6)}`);
  }
}
const finalV = Math.sqrt(target / 0.5 / 2);   // √(2·50/2)
const convErr = Math.abs(v - finalV) / finalV;
console.log(`\n  收敛到 v=${v.toFixed(6)}，解析解 √(2·50/2)=${finalV.toFixed(6)}`);
console.log(`  相对误差 ${convErr.toExponential(2)}`);
console.log(`  损失单调下降：${monotone ? '是 ✅' : '否 ❌（梯度方向或量纲有问题）'}`);

const convOk = convErr < 1e-4 && monotone;
console.log(`\n=== 结论 ===`);
if (fail === 0 && convOk) {
  console.log('梯度链是通的：三路（解析梯度 / 数值差分 / 手写公式）全部对上，');
  console.log('且沿梯度走 400 步损失单调下降、收敛到解析解。');
  console.log('');
  console.log('这意味着可微化不只是「算得一样」—— 它真的能驱动优化。');
} else if (fail > 0) {
  console.log('梯度链有断点，见上面失败项。');
} else {
  console.log('梯度值对，但梯度下降没收敛或损失不单调 —— 方向/量纲有问题。');
}
process.exit(fail === 0 && convOk ? 0 : 1);
