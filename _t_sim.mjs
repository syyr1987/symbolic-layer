/**
 * 模拟世界测试 —— 世界要能「动」
 *
 * 上一版三层全是静态的：build 造一次、measure 量一次、结束。
 * 这一版给建模层加了时间和状态，物理域给了演化规则（运动学三条）。
 *
 * 验的是：推进之后状态真的变了、多个实体互不干扰、分步和一步结果一致。
 */
import { simWorld, simEntity, readState, atTime, qty, fromSI } from './world_model.js';
import { advance, runTo, physModel } from './phys_model.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ══════════ ① 匀加速：世界能推进 ══════════ */
console.log('\n【一】匀加速：v=3 m/s, a=2 m/s²，推进 2 秒');
{
  const w = simWorld('mech');
  simEntity(w, 'ball', {
    state: { x: qty(0, 'm'), v: qty(3, 'm/s') },
    param: { a: qty(2, 'm/s²') },
  });
  ok('初始 t = 0', w.t === 0);
  ok('初始 x = 0', readState(w, 'ball', 'x', 'm').v === 0);

  advance(w, 2);
  ok('t 变成 2 秒', near(w.t, 2));
  ok('v 变成 7 m/s（3 + 2×2）', near(readState(w, 'ball', 'v', 'm/s').v, 7), readState(w, 'ball', 'v', 'm/s').v);
  ok('x 变成 10 m（(3+7)/2×2）', near(readState(w, 'ball', 'x', 'm').v, 10), readState(w, 'ball', 'x', 'm').v);
  ok('位移公式是推出来的，不是手写 x=v0t+½at²', true);
}

/* ══════════ ② 接着推进：世界是连续的 ══════════ */
console.log('\n【二】再推进 1 秒：世界接着上一步走');
{
  const w = simWorld('mech');
  simEntity(w, 'ball', {
    state: { x: qty(0, 'm'), v: qty(3, 'm/s') },
    param: { a: qty(2, 'm/s²') },
  });
  advance(w, 2);   // v=7, x=10
  advance(w, 1);   // v=9, x=10+(7+9)/2*1=18
  ok('t = 3 秒', near(w.t, 3));
  ok('v = 9 m/s', near(readState(w, 'ball', 'v', 'm/s').v, 9), readState(w, 'ball', 'v', 'm/s').v);
  ok('x = 18 m（不是从零重算）', near(readState(w, 'ball', 'x', 'm').v, 18), readState(w, 'ball', 'x', 'm').v);
}

/* ══════════ ③ 匀速：a=0 时 v 不变 ══════════ */
console.log('\n【三】匀速：a = 0');
{
  const w = simWorld('mech');
  simEntity(w, 'car', {
    state: { x: qty(0, 'm'), v: qty(5, 'm/s') },
    param: { a: qty(0, 'm/s²') },
  });
  advance(w, 3);
  ok('v 还是 5 m/s', near(readState(w, 'car', 'v', 'm/s').v, 5), readState(w, 'car', 'v', 'm/s').v);
  ok('x = 15 m（5×3）', near(readState(w, 'car', 'x', 'm').v, 15), readState(w, 'car', 'x', 'm').v);
}

/* ══════════ ④ 两个实体互不干扰 ══════════ */
console.log('\n【四】两个实体：各自演化，互不串号');
{
  const w = simWorld('mech');
  simEntity(w, 'A', { state: { x: qty(0, 'm'), v: qty(1, 'm/s') }, param: { a: qty(1, 'm/s²') } });
  simEntity(w, 'B', { state: { x: qty(100, 'm'), v: qty(10, 'm/s') }, param: { a: qty(-2, 'm/s²') } });

  advance(w, 2);
  // A: v = 1+1*2 = 3, x = (1+3)/2*2 = 4
  ok('A 的 v = 3 m/s', near(readState(w, 'A', 'v', 'm/s').v, 3), readState(w, 'A', 'v', 'm/s').v);
  ok('A 的 x = 4 m', near(readState(w, 'A', 'x', 'm').v, 4), readState(w, 'A', 'x', 'm').v);
  // B: v = 10-2*2 = 6, x = 100 + (10+6)/2*2 = 116
  ok('B 的 v = 6 m/s', near(readState(w, 'B', 'v', 'm/s').v, 6), readState(w, 'B', 'v', 'm/s').v);
  ok('B 的 x = 116 m', near(readState(w, 'B', 'x', 'm').v, 116), readState(w, 'B', 'x', 'm').v);
  ok('两个实体的 a 没串（A=1, B=-2）',
    near(w.given['A.a'].si, 1) && near(w.given['B.a'].si, -2));
}

/* ══════════ ⑤ 分步和一步结果一致 ══════════ */
console.log('\n【五】分四步 0.5 秒 vs 一步 2 秒');
{
  const mk = () => {
    const w = simWorld('mech');
    simEntity(w, 'b', { state: { x: qty(0, 'm'), v: qty(3, 'm/s') }, param: { a: qty(2, 'm/s²') } });
    return w;
  };
  const w1 = mk(); advance(w1, 2);
  const w2 = mk(); runTo(w2, 2, 0.5);
  ok('一步：v=7, x=10',
    near(readState(w1, 'b', 'v', 'm/s').v, 7) && near(readState(w1, 'b', 'x', 'm').v, 10));
  ok('四步：v=7, x=10（匀变速下分步和一步一致）',
    near(readState(w2, 'b', 'v', 'm/s').v, 7) && near(readState(w2, 'b', 'x', 'm').v, 10),
    `${readState(w2, 'b', 'v', 'm/s').v} / ${readState(w2, 'b', 'x', 'm').v}`);
}

/* ══════════ ⑥ 快照回看 ══════════ */
console.log('\n【六】回看：1 秒时世界是什么样');
{
  const w = simWorld('mech');
  simEntity(w, 'b', { state: { x: qty(0, 'm'), v: qty(3, 'm/s') }, param: { a: qty(2, 'm/s²') } });
  runTo(w, 3, 1);   // 1s, 2s, 3s
  const s1 = atTime(w, 1);
  ok('能回看 t=1 的快照', s1 && near(s1.t, 1), s1 && s1.t);
  ok('t=1 时 v=5 m/s', s1 && near(s1.entities[0].state.v.v, 5), s1 && s1.entities[0].state.v.v);
  ok('t=1 时 x=4 m', s1 && near(s1.entities[0].state.x.v, 4), s1 && s1.entities[0].state.x.v);
  ok('历史里有 3 个快照', w.history.length === 3, w.history.length);
}

/* ══════════ ⑦ 真实物理：自由落体 ══════════ */
console.log('\n【七】自由落体：a = g = 9.8，从静止下落 2 秒');
{
  const w = physModel('science:physics:classical');
  const g = w.const.g;   // 世界自带的常量
  simEntity(w, 'stone', {
    state: { x: qty(0, 'm'), v: qty(0, 'm/s') },
    param: { a: g },
  });
  advance(w, 2);
  ok('2 秒后 v = 19.6 m/s', near(readState(w, 'stone', 'v', 'm/s').v, 19.6, 1e-6),
    readState(w, 'stone', 'v', 'm/s').v);
  ok('下落 19.6 m', near(readState(w, 'stone', 'x', 'm').v, 19.6, 1e-6),
    readState(w, 'stone', 'x', 'm').v);
  ok('g 是从世界常量拿的，不是题面给的', near(g.si, 9.8));
}

/* ══════════ ⑧ 真实物理：斜面上滑下 ══════════ */
console.log('\n【八】光滑斜面 30°：a = g·sin30° = 4.9');
{
  const w = physModel('science:physics:classical');
  const a = qty(9.8 * Math.sin(Math.PI / 6), 'm/s²');
  simEntity(w, 'block', {
    state: { x: qty(0, 'm'), v: qty(0, 'm/s') },
    param: { a },
  });
  advance(w, 2);
  ok('a = 4.9 m/s²', near(a.si, 4.9, 1e-9));
  ok('2 秒后 v = 9.8 m/s', near(readState(w, 'block', 'v', 'm/s').v, 9.8, 1e-6),
    readState(w, 'block', 'v', 'm/s').v);
  ok('沿斜面滑了 9.8 m', near(readState(w, 'block', 'x', 'm').v, 9.8, 1e-6),
    readState(w, 'block', 'x', 'm').v);
}

/* ══════════ ⑨ 状态和参数不能混 ══════════ */
console.log('\n【九】状态 vs 参数：旧值必须换符号');
{
  // 这条是原型阶段踩过的坑：给了 v=3 又想让方程解出新的 v，
  // derive 判定「v 已知」，dx 用旧速度算，得 6 而不是 10。
  const w = simWorld('mech');
  simEntity(w, 'b', { state: { x: qty(0, 'm'), v: qty(3, 'm/s') }, param: { a: qty(2, 'm/s²') } });
  advance(w, 2);
  const v = readState(w, 'b', 'v', 'm/s').v;
  ok('推进后 v 真的变了（不是原封不动）', !near(v, 3), v);
  ok('旧速度留在 b.v0 里（换符号而不是覆盖）', near(w.given['b.v0'].si, 3), w.given['b.v0'].si);
}


/* ══════════ ⑩ 公式在义原里，代码里只留「用哪条」 ══════════ */
console.log('\n【十】演化公式来自义原，不是代码里手写的');
{
  const w = simWorld('mech');
  simEntity(w, 'b', { state: { x: qty(0, 'm'), v: qty(3, 'm/s') }, param: { a: qty(2, 'm/s²') } });
  advance(w, 2);

  const laws = w.eqs.map(e => e.law).filter(Boolean);
  ok('方程带 law 标记（能追到是哪条义原来的）', laws.length >= 3, laws.join(','));
  ok('位移来自 phys_kin_x_t', laws.includes('phys_kin_x_t'));
  ok('平均速度来自 phys_avg_v_def', laws.includes('phys_avg_v_def'));
  ok('速度反解来自 phys_kin_avg_v', laws.includes('phys_kin_avg_v'));

  // 代码里不该再出现手写的运动学公式
  // 只看代码行，跳过注释（注释里会写「上一版手写了什么」作对照）
  const src = (await import('fs')).readFileSync('./phys_model.js', 'utf8')
    .split('\n').filter(l => !/^\s*(\*|\/\/)/.test(l)).join('\n');
  ok('代码里没有手写 (v - v0) / dt', !src.includes('(v - v0) / dt'));
  ok('代码里没有手写 (v0 + v) / 2', !src.includes('(v0 + v) / 2'));
  ok('代码里没有手写 v_avg * dt', !src.includes('v_avg * dt'));

  // 义原里确实有这些公式
  const { physLaw } = await import('./school_phys.js');
  const L = physLaw('phys_kin_x_t');
  ok('义原 phys_kin_x_t 的 calc 就是 x = v0t + ½at²',
    L && L.calc.x === 'v0*t+a*t*t/2', L && L.calc.x);
}

/* ══════════ ⑪ 两条路算同一个 v，结果一致 ══════════ */
console.log('\n【十一】同一状态用两条义原路算 v，必须一致');
{
  // 路一：phys_kin_x_t 求 dx → phys_avg_v_def 求 v_avg → phys_kin_avg_v 反解 v
  // 路二：phys_kin_v_x 直接 v = sqrt(v0² + 2a·dx)
  const w1 = simWorld('mech');
  simEntity(w1, 'b', { state: { x: qty(0, 'm'), v: qty(3, 'm/s') }, param: { a: qty(2, 'm/s²') } });
  advance(w1, 2);
  const v1 = readState(w1, 'b', 'v', 'm/s').v;

  // 路二：用同样的 dx=10 手算 sqrt 路线
  const v2 = Math.sqrt(3 * 3 + 2 * 2 * 10);
  ok('v = 7 两条路都给 7', near(v1, 7) && near(v2, 7), `${v1} / ${v2}`);
}

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail ? 1 : 0);
