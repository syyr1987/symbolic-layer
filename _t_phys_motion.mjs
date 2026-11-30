/**
 * 运动类型轨迹验收
 *
 * 验三件事：
 *   ① 九种运动都能跑通，且每一步都取到了法则（不是靠文件里的公式）
 *   ② 数值对 —— 手算基准写在下面，逐个比
 *   ③ 交叉验证：同一结论走两条独立路径，结果必须一致
 *
 * 为什么第三条最重要：
 *   单条法则算对，只说明公式抄对了。两条独立路径对得上，才说明它们描述的是同一个世界。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sememes = JSON.parse(fs.readFileSync(path.join(here, 'core/sememes.json'), 'utf8'));

const { setSememes } = await import('./school_phys.js');
setSememes(sememes);

const T = await import('./phys_trace.js');
const {
  traceInclineBlock, traceUniformAccel, traceFreeFall, traceProjectile,
  traceCircular, traceSHM, tracePendulum, traceCollision, traceEnergySlide,
  traceSummary, SCENES,
} = T;

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, detail = '') {
  if (cond) { pass++; } else { fail++; fails.push(name + (detail ? ' — ' + detail : '')); }
}
function close(a, b, eps = 1e-6) {
  return a !== null && a !== undefined && Math.abs(a - b) < eps;
}

/* ══════════ 0. 场景登记表 ══════════ */
ok('登记了 9 个场景', SCENES.length === 9, `实际 ${SCENES.length}`);
for (const s of SCENES) {
  ok(`场景 ${s.id} 有中文名`, !!s.zh);
  ok(`场景 ${s.id} 有默认参数`, !!s.args && Object.keys(s.args).length > 0);
  const r = s.fn(s.args);
  ok(`场景 ${s.id} 能跑通`, r && r.ok, r && r.warn ? r.warn.join('；') : '返回空');
}

/* ══════════ 1. 斜面木块 ══════════ */
{
  const r = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  ok('斜面 跑通', r.ok);
  ok('斜面 Fg=19.6', close(r.result.Fg, 19.6));
  ok('斜面 Fgx=9.8', close(r.result.Fgx, 9.8));
  ok('斜面 N=16.9706', close(r.result.N, 2 * 9.8 * Math.cos(Math.PI / 6), 1e-9));
  ok('斜面 fmax=3.3941', close(r.result.fMax, 0.2 * 2 * 9.8 * Math.cos(Math.PI / 6), 1e-9));
  ok('斜面 判断为动', r.result.moving === true);
  ok('斜面 a=3.2029', close(r.result.a, (9.8 - 0.2 * 2 * 9.8 * Math.cos(Math.PI / 6)) / 2, 1e-9));

  // 静止分支
  const s = traceInclineBlock({ m: 2, theta: 10, mu: 0.9, g: 9.8 });
  ok('斜面小角 静止', s.result.moving === false);
  ok('斜面小角 a=0', s.result.a === 0);
  ok('静止时 f=Fgx', close(s.result.f, s.result.Fgx));

  // 每一步都有法则或明确标为判断
  for (const st of r.steps) {
    ok(`斜面第${st.n}步 有身份`, !!st.lawId || !!st.lawZh, '既没法则也没标题');
  }
}

/* ══════════ 2. 匀变速直线 ══════════ */
{
  const r = traceUniformAccel({ v0: 0, a: 2, t: 5 });
  ok('匀变速 路线A 跑通', r.ok);
  ok('匀变速 v=10', close(r.result.v, 10));
  ok('匀变速 x=25', close(r.result.x, 25));
  ok('匀变速 vavg=5', close(r.result.vavg, 5));

  // 路线 B：没给 t，给了 x
  const b = traceUniformAccel({ v0: 0, a: 2, x: 25 });
  ok('匀变速 路线B 跑通', b.ok);
  ok('匀变速 路线B v=10（与路线A一致）', close(b.result.v, 10), `实际 ${b.result.v}`);
  ok('匀变速 路线B t=5（与路线A一致）', close(b.result.t, 5), `实际 ${b.result.t}`);

  // 路线 C：只给初末速度
  const c = traceUniformAccel({ v0: 0, a: 2, v: 10 });
  ok('匀变速 路线C 跑通', c.ok);
  ok('匀变速 路线C x=25（与路线A一致）', close(c.result.x, 25), `实际 ${c.result.x}`);

  // 缺 a 要老实报错
  const d = traceUniformAccel({ v0: 0, t: 5 });
  ok('匀变速 缺 a 报错', d.ok === false);
  ok('匀变速 缺 a 有说明', d.warn.length > 0);

  // 减速：a 为负
  const e = traceUniformAccel({ v0: 20, a: -2, t: 5 });
  ok('匀减速 v=10', close(e.result.v, 10));
  ok('匀减速 x=75', close(e.result.x, 75), `实际 ${e.result.x}`);
}

/* ══════════ 3. 自由落体 ══════════ */
{
  const r = traceFreeFall({ h: 20, g: 9.8 });
  ok('自由落体 跑通', r.ok);
  ok('自由落体 v=√(2gh)', close(r.result.v, Math.sqrt(2 * 9.8 * 20), 1e-9));
  ok('自由落体 t=v/g', close(r.result.t, Math.sqrt(2 * 9.8 * 20) / 9.8, 1e-9));
  ok('自由落体 vavg=v/2', close(r.result.vavg, Math.sqrt(2 * 9.8 * 20) / 2, 1e-9));

  // 特例化两步必须显式出现在轨迹里
  const jd = r.steps.filter(s => !s.lawId);
  ok('自由落体 有 2 步特例化', jd.length === 2, `实际 ${jd.length}`);
  ok('自由落体 第一步说 v0=0', /v0\s*=\s*0/.test(jd[0].form || ''));
  ok('自由落体 第二步说 a=g', /a\s*=\s*g/.test(jd[1].form || ''));

  // 和匀变速同一条路：取 v0=0、a=g、x=h 必须给出同一个数
  const k = traceUniformAccel({ v0: 0, a: 9.8, x: 20 });
  ok('自由落体 与匀变速一致', close(r.result.v, k.result.v, 1e-9),
    `自由落体 ${r.result.v} vs 匀变速 ${k.result.v}`);
}

/* ══════════ 4. 平抛运动 ══════════ */
{
  const r = traceProjectile({ v0: 10, h: 20, g: 9.8 });
  ok('平抛 跑通', r.ok);
  const t = Math.sqrt(2 * 20 / 9.8);
  ok('平抛 t=√(2h/g)', close(r.result.t, t, 1e-9));
  ok('平抛 x=v0·t', close(r.result.x, 10 * t, 1e-9));
  ok('平抛 vy=g·t', close(r.result.vy, 9.8 * t, 1e-9));
  ok('平抛 v=√(v0²+vy²)', close(r.result.v, Math.hypot(10, 9.8 * t), 1e-9));

  // 关键性质：水平速度不改变落地时间
  const slow = traceProjectile({ v0: 1, h: 20, g: 9.8 });
  const fast = traceProjectile({ v0: 100, h: 20, g: 9.8 });
  ok('平抛 落地时间与水平速度无关', close(slow.result.t, fast.result.t, 1e-12),
    `v0=1 得 ${slow.result.t}，v0=100 得 ${fast.result.t}`);
  ok('平抛 射程与水平速度成正比', close(fast.result.x / slow.result.x, 100, 1e-9));

  // 时间与自由落体一致
  const ff = traceFreeFall({ h: 20, g: 9.8 });
  ok('平抛 时间=自由落体时间', close(r.result.t, ff.result.t, 1e-9));
}

/* ══════════ 5. 匀速圆周 ══════════ */
{
  const r = traceCircular({ r: 2, m: 1, v: 6 });
  ok('圆周 跑通', r.ok);
  ok('圆周 ω=3', close(r.result.omega, 3));
  ok('圆周 T=2π/3', close(r.result.T, 2 * Math.PI / 3, 1e-9));
  ok('圆周 a_n=18', close(r.result.a_n, 18));
  ok('圆周 F=18', close(r.result.F, 18));

  // 从 ω 出发和从 T 出发必须一致
  const byOmega = traceCircular({ r: 2, m: 1, omega: 3 });
  const byT = traceCircular({ r: 2, m: 1, T: 2 * Math.PI / 3 });
  ok('圆周 从 ω 出发 v 一致', close(byOmega.result.v, 6, 1e-9), `实际 ${byOmega.result.v}`);
  ok('圆周 从 T 出发 v 一致', close(byT.result.v, 6, 1e-9), `实际 ${byT.result.v}`);
  ok('圆周 从 T 出发 a_n 一致', close(byT.result.a_n, 18, 1e-9));

  // 缺转速要报错
  const bad = traceCircular({ r: 2, m: 1 });
  ok('圆周 缺转速报错', bad.ok === false);
}

/* ══════════ 6. 简谐运动 ══════════ */
{
  const r = traceSHM({ m: 1, k: 4, x: 0.1 });
  ok('简谐 跑通', r.ok);
  ok('简谐 T=2π√(m/k)=π', close(r.result.T, Math.PI, 1e-9));
  ok('简谐 ω=2', close(r.result.omega, 2, 1e-9));
  ok('简谐 a=-ω²x=-0.4', close(r.result.a, -0.4, 1e-9));

  // 周期与振幅无关
  const big = traceSHM({ m: 1, k: 4, x: 0.5 });
  ok('简谐 周期与振幅无关', close(big.result.T, r.result.T, 1e-12));
  ok('简谐 加速度与位移成正比', close(big.result.a / r.result.a, 5, 1e-9));
}

/* ══════════ 7. 单摆 ══════════ */
{
  const r = tracePendulum({ L: 1, g: 9.8, m: 0.5 });
  ok('单摆 跑通', r.ok);
  ok('单摆 T=2π√(L/g)', close(r.result.T, 2 * Math.PI * Math.sqrt(1 / 9.8), 1e-9));

  // 周期与质量无关
  const heavy = tracePendulum({ L: 1, g: 9.8, m: 50 });
  ok('单摆 周期与质量无关', close(heavy.result.T, r.result.T, 1e-12));

  // 摆长四倍，周期翻倍
  const long = tracePendulum({ L: 4, g: 9.8 });
  ok('单摆 摆长4倍周期2倍', close(long.result.T / r.result.T, 2, 1e-9));
}

/* ══════════ 8. 完全非弹性碰撞 ══════════ */
{
  const r = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2 });
  ok('碰撞 跑通', r.ok);
  ok('碰撞 类型=完全非弹性', r.result.type === '完全非弹性');
  ok('碰撞 e=0', close(r.result.e, 0));
  ok('碰撞 p总=4', close(r.result.pTotal, 4));
  ok('碰撞 u=0.8', close(r.result.u, 0.8));
  ok('碰撞 Ek前=31', close(r.result.EkBefore, 31));
  ok('碰撞 Ek后=1.6', close(r.result.EkAfter, 1.6));
  ok('碰撞 损失=29.4', close(r.result.loss, 29.4));

  // 共速必须等于「总动量 / 总质量」—— 这是守恒的定义
  ok('碰撞 u=p总/(m1+m2)', close(r.result.u, r.result.pTotal / 5, 1e-12));

  // 同向且速度相同时不该有损失
  const same = traceCollision({ m1: 2, v1: 3, m2: 3, v2: 3 });
  ok('碰撞 同速无损失', close(same.result.loss, 0, 1e-9), `实际 ${same.result.loss}`);

  // 弹性：动量守恒 + 动能守恒联立的闭式解已落库（11-23 补缺口）
  const el = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2, elastic: true });
  ok('弹性碰撞 已解出末速度', el.ok && el.result.solved === true);
  ok('弹性碰撞 无未解警告', el.warn.length === 0, `实际 ${el.warn.length} 条`);
  ok('弹性碰撞 e=1', close(el.result.e, 1));
  ok('弹性碰撞 恢复系数回代', close((el.result.u2 - el.result.u1) / (5 - (-2)), 1));
  ok('弹性碰撞 u1=-3.4', close(el.result.u1, -3.4));
  ok('弹性碰撞 u2=3.6', close(el.result.u2, 3.6));
  ok('弹性碰撞 动量仍守恒', close(el.result.pAfter, 4));
  ok('弹性碰撞 损失≈0', close(el.result.loss, 0, 1e-9),
     `实际 ${el.result.loss}`);
  ok('弹性碰撞 动能不损失', close(el.result.EkAfter, el.result.EkBefore, 1e-9),
     `${el.result.EkBefore} vs ${el.result.EkAfter}`);
}

/* ══════════ 9. 能量路径 ══════════ */
{
  const r = traceEnergySlide({ m: 2, theta: 30, mu: 0, g: 9.8, h: 3 });
  ok('能量斜面 跑通', r.ok);
  ok('能量斜面 守恒标记', r.result.conserved === true);
  ok('能量斜面 v=√(2gh)', close(r.result.v, Math.sqrt(2 * 9.8 * 3), 1e-9));

  // 有摩擦：必须走动能定理，不能走守恒
  const f = traceEnergySlide({ m: 2, theta: 30, mu: 0.2, g: 9.8, h: 3 });
  ok('能量斜面 有摩擦 跑通', f.ok);
  ok('能量斜面 有摩擦 不守恒', f.result.conserved === false);
  ok('能量斜面 有摩擦 速度更小', f.result.v < r.result.v,
    `光滑 ${r.result.v} vs 有摩擦 ${f.result.v}`);
}

/* ══════════ 10. 交叉验证：两条独立路径必须一致 ══════════
 *
 * 光滑斜面从高 h 滑到底：
 *   路径 A（能量）：机械能守恒 → v = √(2gh)
 *   路径 B（牛顿）：分解重力得 a=g·sinθ，斜面长 x=h/sinθ，再用 v²=2ax
 * 两条路的物理假设不同 —— A 用能量、B 用力与运动学。结果必须相同。
 * 对不上就说明某条法则写错了，或者两条的适用范围不一致。
 */
for (const theta of [20, 30, 45, 60, 75]) {
  const h = 3, g = 9.8, m = 2;
  const A = traceEnergySlide({ m, theta, mu: 0, g, h });
  const inc = traceInclineBlock({ m, theta, mu: 0, g });
  const x = h / Math.sin(theta * Math.PI / 180);
  const B = traceUniformAccel({ v0: 0, a: inc.result.a, x });
  ok(`交叉验证 θ=${theta}° 能量路径=牛顿路径`,
    close(A.result.v, B.result.v, 1e-9),
    `能量 ${A.result.v.toFixed(6)} vs 牛顿 ${B.result.v.toFixed(6)}`);
}

/* 交叉验证二：平抛的竖直分量就是自由落体 */
{
  const p = traceProjectile({ v0: 10, h: 5, g: 9.8 });
  const f = traceFreeFall({ h: 5, g: 9.8 });
  ok('交叉验证 平抛竖直分量=自由落体速度', close(p.result.vy, f.result.v, 1e-9),
    `平抛 vy ${p.result.vy} vs 自由落体 ${f.result.v}`);
  ok('交叉验证 平抛竖直分量用时=自由落体用时', close(p.result.t, f.result.t, 1e-12));
}

/* 交叉验证三：碰撞的共速 = 动量守恒（动量守恒用另一条路算） */
{
  const c = traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2 });
  const p1 = c.steps.find(s => s.lawId === 'phys_momentum' && s.n === 1).value;
  const p2 = c.steps.find(s => s.lawId === 'phys_momentum' && s.n === 2).value;
  ok('交叉验证 碰撞 共速=(p1+p2)/(m1+m2)', close(c.result.u, (p1 + p2) / 5, 1e-12));
}

/* 交叉验证四：圆周运动的向心力 = 牛顿第二定律（F=ma） */
{
  const c = traceCircular({ r: 2, m: 1, v: 6 });
  const a = c.result.a_n;
  const FbyNewton = a * 1;   // F = m·a，m=1
  ok('交叉验证 向心力=ma', close(c.result.F, FbyNewton, 1e-12),
    `F=${c.result.F} vs ma=${FbyNewton}`);
}

/* ══════════ 11. 每条轨迹都要能说出用了哪几条法则 ══════════ */
for (const s of SCENES) {
  const r = s.fn(s.args);
  const sum = traceSummary(r);
  ok(`摘要 ${s.id} 说得出法则`, /用到 \d+ 条法则/.test(sum), sum);
  const laws = r.steps.filter(x => x.lawId);
  ok(`摘要 ${s.id} 至少用了 1 条法则`, laws.length >= 1);
  for (const st of laws) {
    ok(`摘要 ${s.id} 第${st.n}步 法则有 form`, !!st.form, st.lawId);
    ok(`摘要 ${s.id} 第${st.n}步 有 expr`, !!st.expr, st.lawId);
    ok(`摘要 ${s.id} 第${st.n}步 算出值`, st.ok, st.error || '');
  }
}

/* ══════════ 守恒式的共速出口 ══════════
 *
 * u_common 是「两体碰后共速」时动量守恒式的化简，不是新法则。
 * 它必须满足守恒本身 —— 用总动量除以总质量反算一遍，两条路要对得上。
 */
{
  const { physLaw, calcPhys } = await import('./school_phys.js');
  const C = (name, bind) => calcPhys(name, bind);
  const law = physLaw('phys_momentum_conservation');
  ok('守恒式有 u_common 出口', !!(law && law.calc && law.calc.u_common), JSON.stringify(law && law.calc));
  for (const [m1, v1, m2, v2] of [[2, 5, 3, -2], [1, 4, 1, 0], [0.5, 10, 2, -1], [3, 2, 1, 2], [4, 0, 2, 0]]) {
    const r = C('phys_momentum_conservation', { m1, v1, m2, v2 });
    const manual = (m1 * v1 + m2 * v2) / (m1 + m2);
    ok(`u_common m1=${m1},v1=${v1},m2=${m2},v2=${v2}`,
      r.ok && Math.abs(r.value - manual) < 1e-9,
      r.ok ? `${r.value} vs ${manual}` : r.reason);
  }
}

/* ══════════ 输出 ══════════ */
console.log(`\n通过 ${pass} / 失败 ${fail}`);
if (fail) {
  console.log('\n失败项：');
  for (const f of fails) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('全部通过 ✓');
