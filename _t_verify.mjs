/**
 * 验证层测试 —— 能自动的自动，不能自动的留接口
 *
 * 四条开放规则（自由度、极限、数量级、假设）里，
 * 「判定机制」是确定的，「判定要用的知识」是凭经验的。
 * 所以机制全自动，知识做成声明式接口。
 *
 * 最关键的一条断言：**没验的地方必须列出来，不能静默放过。**
 */
import {
  modelWorld, addGiven, addEq, qty, derive,
  freedom, addRange, addLimit, addAssume, verify,
} from './world_model.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ══════════ ① 自由度：方程够不够 ══════════ */
console.log('\n【一】自由度：数够不够');
{
  const w = modelWorld('t');
  addGiven(w, 'a', qty(2, 'm/s²'));
  addEq(w, 'y', 'a * x');        // 未知：y、x（两个）

  const f = freedom(w);
  ok('方程数 1', f.equations === 1);
  ok('未知量 2 个', f.unknown.length === 2, f.unknown.join(','));
  ok('不够解（short = 1）', !f.enough && f.short === 1, `${f.enough}/${f.short}`);

  addGiven(w, 'x', qty(3, 'm'));
  const f2 = freedom(w);
  ok('补一个已知后够解', f2.enough && f2.short === 0, f2.unknown.join(','));
}

/* ══════════ ② 范围检查 ══════════ */
console.log('\n【二】范围：给个合理区间，自动判');
{
  const mk = (v) => {
    const w = modelWorld('t');
    addGiven(w, 'm', qty(2, 'kg'));
    addGiven(w, 'v', qty(v, 'm/s'));
    addEq(w, 'p', 'm * v');
    addRange(w, 'p', { min: 0, max: 100, why: '动量不可能为负、也不可能这么大' });
    return verify(w);
  };

  const good = mk(3);
  ok('p = 6 在 [0,100] 内', good.ok && good.passed === 1, good.summary);

  const bad = mk(-3);
  ok('p = −6 越界被抓', !bad.ok && bad.failed === 1, bad.summary);
  ok('越界时说明了为什么', bad.checks[0].why.includes('不可能为负'));
}

/* ══════════ ③ 极限：退化条件代进去，看退不退回特例 ══════════ */
console.log('\n【三】极限：通式在退化条件下该退回特例');
{
  const w = modelWorld('t');
  addLimit(w, {
    general: 'v0*t + a*t*t/2',
    when: { a: 0 },
    expect: 'v0*t',
    why: 'a=0 时匀加速退化为匀速',
  });
  const r = verify(w);
  ok('a=0 时确实退回 v0*t', r.ok && r.passed === 1, r.summary);

  const w2 = modelWorld('t');
  addLimit(w2, {
    general: 'v0*t + a*t*t/2',
    when: { a: 0 },
    expect: 'v0*t*2',          // 故意写错
    why: '错误的特例',
  });
  const r2 = verify(w2);
  ok('写错的退化关系被抓', !r2.ok && r2.failed === 1, r2.summary);
  ok('报出了哪组采样不一致', r2.checks[0].detail && r2.checks[0].detail.includes('≠'), r2.checks[0].detail);

  // 另一条真实退化：v0=0 时 x = ½at²
  const w3 = modelWorld('t');
  addLimit(w3, { general: 'v0*t + a*t*t/2', when: { v0: 0 }, expect: 'a*t*t/2', why: '从静止出发' });
  ok('v0=0 时退回 ½at²', verify(w3).ok);
}

/* ══════════ ④ 假设：三态（通过 / 不通过 / 判不了） ══════════ */
console.log('\n【四】假设：能判就判，判不了要说判不了');
{
  const w = modelWorld('t');
  addGiven(w, 'L', qty(2, 'm'));
  addGiven(w, 'd', qty(0.001, 'm'));
  addEq(w, 'ratio', 'L / d');
  addAssume(w, 'L > d', '远场近似');
  addAssume(w, 'L > d * 1e9', '故意不成立');
  addAssume(w, 'z > 0', 'z 根本不在模型里');

  const r = verify(w);
  ok('成立的那条通过', r.checks[0].pass === true);
  ok('不成立的那条不通过', r.checks[1].pass === false);
  ok('缺量的那条判不了（不是通过）', r.checks[2].pass === null, r.checks[2].detail);
  ok('判不了单独计数', r.unknown === 1, `unknown=${r.unknown}`);
  ok('有失败就不算 ok', !r.ok);
  ok('总结里同时报出失败和判不了', r.summary.includes('不通过'), r.summary);
}

/* ══════════ ⑤ uncovered：没验的要列出来 ══════════ */
console.log('\n【五】没验的地方必须说出来');
{
  const w = modelWorld('t');
  addGiven(w, 'm', qty(2, 'kg'));
  addGiven(w, 'v', qty(3, 'm/s'));
  addEq(w, 'p', 'm * v');
  addEq(w, 'Ek', 'm * v * v / 2');
  addRange(w, 'p', { min: 0, max: 100, why: '动量范围' });
  // Ek 没给任何检查

  const r = verify(w);
  ok('p 被覆盖了', !r.uncovered.includes('p'), r.uncovered.join(','));
  ok('Ek 没验，列进 uncovered', r.uncovered.includes('Ek'), r.uncovered.join(','));
  ok('given 的量不算没验（题面给的不用验）',
    !r.uncovered.includes('m') && !r.uncovered.includes('v'), r.uncovered.join(','));
}

/* ══════════ ⑥ 真实场景：物理题带假设和范围 ══════════ */
console.log('\n【六】真实场景：匀加速推进 + 两条检查');
{
  const w = modelWorld('mech');
  addGiven(w, 'v0', qty(3, 'm/s'));
  addGiven(w, 'a', qty(2, 'm/s²'));
  addGiven(w, 'dt', qty(2, 's'));
  addEq(w, 'dx', 'v0*dt + a*dt*dt/2');
  addEq(w, 'v', 'v0 + a*dt');

  addRange(w, 'v', { min: 0, max: 340, why: '速度不可能超过声速（这道题的前提）' });
  addRange(w, 'dx', { min: 0, max: 1e4, why: '位移合理范围' });
  addAssume(w, 'dt > 0', '时间是正的');
  addLimit(w, { general: 'v0*dt + a*dt*dt/2', when: { a: 0 }, expect: 'v0*dt', why: 'a=0 退化为匀速' });

  const r = derive(w);
  ok('解出 v = 7', near(r.env.v, 7), r.env.v);
  ok('解出 dx = 10', near(r.env.dx, 10), r.env.dx);

  const v = verify(w, r);
  ok('四项检查全过', v.ok && v.passed === 4 && v.failed === 0, v.summary);
  ok('没有没验的量', v.uncovered.length === 0, v.uncovered.join(','));

  // 换个超速的值，范围应该抓出来
  const w2 = modelWorld('mech');
  addGiven(w2, 'v0', qty(300, 'm/s'));
  addGiven(w2, 'a', qty(100, 'm/s²'));
  addGiven(w2, 'dt', qty(2, 's'));
  addEq(w2, 'v', 'v0 + a*dt');
  addRange(w2, 'v', { min: 0, max: 340, why: '超过声速' });
  const v2 = verify(w2);
  ok('v = 500 超速被抓', !v2.ok && v2.failed === 1, v2.summary);
}

/* ══════════ ⑦ 检查器的检查：能自动的都别靠人 ══════════ */
console.log('\n【七】接口是「填一行」，不是「写代码」');
{
  const w = modelWorld('t');
  addGiven(w, 'x', qty(5, 'm'));
  addEq(w, 'y', 'x * 2');

  // 一行声明，自动验
  addRange(w, 'y', { min: qty(0, 'm'), max: qty(100, 'm'), why: '带单位的范围' });
  const r = verify(w);
  ok('范围可以用 qty 带单位给', r.ok, r.summary);
  ok('比对时按 SI 比（5m × 2 = 10m 在 0~100m 内）', r.checks[0].value === 10, r.checks[0].value);
}

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail ? 1 : 0);
