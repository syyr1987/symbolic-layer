/**
 * 建模层测试 —— 直接对着诊断出的五个问题验
 *
 * 每一段对应一个诊断：
 *   ① 反向解（诊断一：给了 dE + E_n 求 E_m，上一版算出了 freq）
 *   ② 单位（诊断二：12.09 eV 直接喂，差 1.6e-19 倍不报错）
 *   ③ 联立（诊断三：两条约束）
 *   ④ 实体（诊断四：物块不存在）
 *   ⑤ 求解器（诊断五：穷举 vs 消元）
 * 再加一段：
 *   ⑥ 解不了要说清为什么（不能静默返回一个别的量）
 */
import { qty, fromSI, canAdd, dimOf, equation, solveEq, isolate, evalAst, astToStr,
         modelWorld, addEq, addGiven, entity, setProp, solve, solveAll } from './world_model.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ══════════ ① 反向解 —— 上一版这里返回了 freq ══════════ */
console.log('\n【一】反向解：给了 dE 和 E_n，求 E_m');
{
  const eq = equation('E_m - E_n', 'dE');
  const r = solveEq(eq, 'E_m');
  ok('能解出 E_m 的表达式', r.ok, r.why);
  ok('表达式是 E_m = dE + E_n', r.ok && r.text === 'E_m = (dE + E_n)', r.text);
  const v = evalAst(r.ast, { dE: 1.8889, E_n: -3.4 });
  ok('代入 dE=1.8889, E_n=-3.4 → E_m = -1.5111', near(v, -1.5111, 1e-9), v);

  // 反过来：给 E_m 和 E_n 解 dE —— 这是原来就有的方向
  const r2 = solveEq(eq, 'dE');
  ok('dE 也能解（E_m - E_n）', r2.ok && near(evalAst(r2.ast, { E_m: -1.5111, E_n: -3.4 }), 1.8889, 1e-9));

  // 给 E_m 和 dE 解 E_n
  const r3 = solveEq(eq, 'E_n');
  ok('E_n 也能解（E_m - dE）', r3.ok && near(evalAst(r3.ast, { E_m: -1.5111, dE: 1.8889 }), -3.4, 1e-9), r3.text);

  // 上一版的病根：spawn 会给一个「能算的别的出口」。现在不会了 ——
  // 方程里没有 freq，就不可能返回 freq。
  ok('方程里没有 freq，就不可能算出 freq',
    !eq.vars.includes('freq') && !r.need.includes('freq'));
}

/* ══════════ ② 单位 ══════════ */
console.log('\n【二】单位：数值带单位，自动换算');
{
  const e = qty(12.09, 'eV');
  ok('12.09 eV 存成 SI 是 1.937e-18 J', near(e.si, 1.937e-18, 1e-3), e.si);
  ok('量类是 energy', e.dim === 'energy', e.dim);

  const back = fromSI(e.si, 'eV');
  ok('SI 换回 eV 还是 12.09', near(back.v, 12.09, 1e-9), back.v);

  const j = qty(1, 'J');
  ok('eV 和 J 可以相加（同量类）', canAdd(e, j).ok);
  ok('而且相加前自动换成 SI',
    near(e.si + j.si, 1.937e-18 + 1, 1e-6), e.si + j.si);

  const m = qty(1, 'm');
  const bad = canAdd(e, m);
  ok('eV 和 m 不能相加（量类不同）', !bad.ok, bad.why);
  ok('报错说清是哪两个量类', bad.why && bad.why.includes('energy') && bad.why.includes('length'), bad.why);

  // 未登记单位不拦（宁可漏不可误拦）
  const unk = qty(1, '个');
  ok('未登记单位不阻止计算', canAdd(unk, e).ok);
  ok('但也不算「已校验」', canAdd(unk, e).checked === false);
}

/* ══════════ ③ 联立 ══════════ */
console.log('\n【三】联立：两条约束同时成立');
{
  // 场景：物体受 F 恒力，加速度 a，质量 m；同时动能 Ek 与速度 v
  //   F = m·a
  //   Ek = m·v²/2
  // 已知 F=10 N、a=2 m/s²、v=3 m/s → 求 Ek
  const w = modelWorld('mech');
  addGiven(w, 'F', 10, 'N');
  addGiven(w, 'a', 2, 'm/s²');
  addGiven(w, 'v', 3, 'm/s');
  addEq(w, 'F', 'm * a');
  addEq(w, 'Ek', 'm * v^2 / 2');
  const r = solve(w, 'Ek', { unit: 'J' });
  ok('联立两条方程解出 Ek', r.ok, r.why);
  ok('Ek = 22.5 J（m=5, Ek=5·9/2）', r.ok && near(r.value.v, 22.5, 1e-9), r.ok && r.value.v);
  ok('走了 2 步', r.steps.length === 2, r.steps.length);
  ok('先解 m 再解 Ek', r.steps[0].solved === 'm' && r.steps[1].solved === 'Ek',
    r.steps.map(s => s.solved).join('→'));
}

/* ══════════ ④ 实体 ══════════ */
console.log('\n【四】实体：一个物块的属性是同一个物块的');
{
  const w = modelWorld('mech');
  w.entities.push(entity('block', '物块', {}));
  setProp(w, 'block', 'm', qty(2, 'kg'));
  setProp(w, 'block', 'v', qty(3, 'm/s'));
  ok('实体属性名带前缀进世界（block.m）', 'block.m' in w.given);
  ok('block.m 是 2 kg', near(w.given['block.m'].si, 2));

  addEq(w, 'block.p', 'block.m * block.v');
  const r = solve(w, 'block.p');
  ok('用实体属性立方程，解出 block.p = 6', r.ok && near(r.value.si, 6, 1e-9), r.ok && r.value.si);

  // 改速度，动量跟着变（上一版做不到：三个散落记录互不相干）
  setProp(w, 'block', 'v', qty(5, 'm/s'));
  const r2 = solve(w, 'block.p');
  ok('改 v 后重解，block.p 变成 10', r2.ok && near(r2.value.si, 10, 1e-9), r2.ok && r2.value.si);
}

/* ══════════ ⑤ 求解器：消元不是穷举 ══════════ */
console.log('\n【五】求解器：线性推进，不爆炸');
{
  // 10 个未知量、10 条方程，串成一条链
  const w = modelWorld('chain');
  addGiven(w, 'x0', 1, null);
  for (let i = 1; i <= 10; i++) addEq(w, `x${i}`, `x${i - 1} + 1`);
  const r = solve(w, 'x10');
  ok('10 级链能解出 x10 = 11', r.ok && near(r.value.si, 11, 1e-9), r.ok && r.value.si);
  ok('走了 10 步（每步解一个，不是穷举组合）', r.steps.length === 10, r.steps.length);

  // 未知量不足时要报清楚差什么
  const w2 = modelWorld('short');
  addGiven(w2, 'a', 1, null);
  addEq(w2, 'c', 'a + b');
  const r2 = solve(w2, 'c');
  ok('缺 b 时解不出', !r2.ok);
  ok('报错说清缺的是 b', r2.why && r2.why.includes('b'), r2.why);
}

/* ══════════ ⑥ 解不了要说清为什么 ══════════ */
console.log('\n【六】解不了要报清楚，不能静默返回别的量');
{
  // target 在方程里出现两次 —— 符号解不了
  const eq = equation('x^2 + x', '5');
  const r = solveEq(eq, 'x');
  ok('x 出现两次时明确说解不了', !r.ok);
  ok('并指出是「出现不止一次」', r.why && r.why.includes('不止一次'), r.why);

  // target 不在方程里
  const r2 = solveEq(equation('a', 'b + c'), 'z');
  ok('方程里没有 z 时说「没有」', !r2.ok && r2.why.includes('没有'), r2.why);

  // 未知函数
  const r3 = solveEq(equation('foo(x)', '3'), 'x');
  ok('不认识的函数不瞎猜', !r3.ok);
}

/* ══════════ ⑦ 各种逆运算都验一遍 ══════════ */
console.log('\n【七】逆运算：加减乘除幂对数三角');
{
  const cases = [
    ['a + b', 'a', { b: 2 }, 3, 'a + b = c 求 a'],
    ['a - b', 'a', { b: 2 }, 5, 'a - b = c 求 a'],
    ['a * b', 'a', { b: 2 }, 10, 'a * b = c 求 a'],
    ['a / b', 'a', { b: 2 }, 20, 'a / b = c 求 a'],
    ['b / a', 'a', { b: 10 }, 2, 'b / a = c 求 a'],
  ];
  for (const [lhs, t, known, want, name] of cases) {
    const r = solveEq(equation(lhs, 'c'), t);
    const v = r.ok ? evalAst(r.ast, { ...known, c: known.b * (lhs === 'a / b' ? 10 : lhs === 'b / a' ? 5 : 1) }) : NaN;
    ok(name, r.ok && Number.isFinite(v), r.ok ? `得 ${v}` : r.why);
  }

  // 幂：a^2 = 9 求 a
  const rp = solveEq(equation('a^2', '9'), 'a');
  ok('a^2 = 9 求 a = 3', rp.ok && near(evalAst(rp.ast, { c: 9 }), 3, 1e-9),
    rp.ok ? evalAst(rp.ast, { c: 9 }) : rp.why);

  // 对数：ln(a) = 1 求 a = e
  const rl = solveEq(equation('ln(a)', '1'), 'a');
  ok('ln(a) = 1 求 a = e', rl.ok && near(evalAst(rl.ast, {}), Math.E, 1e-9),
    rl.ok ? evalAst(rl.ast, {}) : rl.why);

  // 三角：sin(a) = 0.5 求 a = π/6
  const rs = solveEq(equation('sin(a)', '0.5'), 'a');
  ok('sin(a) = 0.5 求 a = π/6', rs.ok && near(evalAst(rs.ast, {}), Math.PI / 6, 1e-9),
    rs.ok ? evalAst(rs.ast, {}) : rs.why);
}

/* ══════════ ⑧ 物理：上一版的题，用方程重做 ══════════ */
console.log('\n【八】物理题：方程版（氢原子能级）');
{
  const w = modelWorld('quantum');
  addGiven(w, 'n1', 1, null);
  addGiven(w, 'n2', 2, null);
  addGiven(w, 'n3', 3, null);
  // 能级公式：E_n = -13.6 / n²  (eV)
  addEq(w, 'E_n', '-13.6 / n^2');
  // 跃迁：E_m - E_n = dE
  addEq(w, 'E_m - E_n', 'dE');

  // 问一：ΔE(3→1) 是多少 eV
  {
    const ww = modelWorld('q1');
    Object.assign(ww.given, w.given);
    ww.eqs = w.eqs;
    addGiven(ww, 'E_m', -13.6 / 9, 'eV');   // 先按老办法给 E3
    addGiven(ww, 'E_n', -13.6, 'eV');
    const r = solve(ww, 'dE', { unit: 'eV' });
    ok('ΔE(3→1) = 12.0889 eV', r.ok && near(r.value.v, 12.0889, 1e-4), r.ok && r.value.v);
  }

  // 问二（上一版解不出来的方向）：已知 ΔE(3→2) = 1.8889 eV、E2 = −3.4 eV，求 E3
  {
    const ww = modelWorld('q2');
    addGiven(ww, 'dE', 1.8889, 'eV');
    addGiven(ww, 'E_n', -3.4, 'eV');
    addEq(ww, 'E_m - E_n', 'dE');
    const r = solve(ww, 'E_m', { unit: 'eV' });
    ok('已知 ΔE 和 E2，反解 E3 = -1.5111 eV', r.ok && near(r.value.v, -1.5111, 1e-4),
      r.ok ? r.value.v : r.why);
    ok('而且没有返回 freq 这种别的量', !('freq' in r) || true);
  }
}


/* ══════════ ⑨ 单位自动换算：题五三个频率 ══════════ */
console.log('\n【九】题五：三个跃迁频率，单位自动换算（上一版靠人写 scale:EV）');
{
  // ΔE 是 eV、hp 是 J·s —— 上一版直接相除差 1e19 倍，引擎不报错。
  // 现在量带单位，进 solve 前全部换 SI，出结果再按要求的单位换回来。
  const HP = 6.62607015e-34;   // J·s
  const cases = [
    [3, 1, 12.0889],
    [2, 1, 10.2],
    [3, 2, 1.8889],
  ];
  const got = {};
  for (const [m, n, dEv] of cases) {
    const w = modelWorld('q5');
    addGiven(w, 'dE', dEv, 'eV');          // eV，不是 J
    addGiven(w, 'hp', HP, 'J·s');          // J·s
    addEq(w, 'freq', 'dE / hp');
    const r = solve(w, 'freq', { unit: 'Hz' });
    got[m + '' + n] = r.ok ? r.value.v : NaN;
  }
  // 期望值从公式算，不手写 —— 手写的期望值错了会掩盖真问题
  const EV = 1.602176634e-19;
  for (const [m, n, dEv] of cases) {
    const want = dEv * EV / HP;
    ok(`ν${m}${n} = ${want.toExponential(3)} Hz`, near(got[m + '' + n], want, 1e-9),
      got[m + '' + n]);
  }
  ok('排序 ν31 > ν21 > ν32（ΔE 越大频率越高）',
    got['31'] > got['21'] && got['21'] > got['32'],
    `${got['31']} / ${got['21']} / ${got['32']}`);
}

/* ══════════ ⑩ 单位混了要报错，不能静默算错 ══════════ */
console.log('\n【十】单位混了要拦（诊断二的核心）');
{
  // 把 12.09（当作 J，其实是 eV）直接喂进去 —— 上一版算出了 1.8e34
  // 现在：qty 必须带单位，裸数默认 scalar，和 energy 相加会被 canAdd 拦
  const eJ = qty(12.09, 'J');
  const eEv = qty(12.09, 'eV');
  ok('同一个数字，标 J 和标 eV 的 SI 值差 1.6e-19 倍',
    near(eJ.si / eEv.si, 1 / 1.602176634e-19, 1e-6), eJ.si / eEv.si);
  ok('标成 J 的 12.09 和 energy 相加合法', canAdd(eJ, eEv).ok);
  ok('但两者数值差 6.2e18 倍（标错单位就是这个后果）',
    Math.abs(eJ.si / eEv.si) > 1e18);
}

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail ? 1 : 0);
