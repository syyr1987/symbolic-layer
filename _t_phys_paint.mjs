/**
 * 图由义原算 —— 验收
 *
 * 为什么单独一个测试：
 *   图画得好看不代表它对。画函数自己凑一条抛物线，那条曲线永远是对的 ——
 *   义原把 g 读成 98，图上还是一条漂亮的抛物线，看不出来。
 *   所以这里验的不是「图画得怎么样」，是「图上每个点是不是义原给的」。
 *
 * 三件事：
 *   ① 每种运动画图要用的法则，库里都得有，且能算
 *   ② 轨迹层算出来的终值，和画图采样到最后一点，必须一样 ——
 *      两处对不上，说明有一处在自己算
 *   ③ 故意抽掉一条法则，采样必须报缺，不许悄悄用默认值顶上
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const sememes = JSON.parse(fs.readFileSync(path.join(here, 'core/sememes.json'), 'utf8'));

const { setSememes, calcPhys, physLaw } = await import('./school_phys.js');
setSememes(sememes);
const T = await import('./phys_trace.js');

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) pass++;
  else { fail++; fails.push(name + (detail ? '  → ' + detail : '')); }
}
const C = (n, b) => calcPhys(n, b);
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* ══════════ 一、每种运动画图要用的法则，一条不能少 ══════════
 * 这张表是「图依赖义原」的清单。加一种运动就得往这里加一行，
 *   缺一条这里立刻红 —— 不然图上少画一根线，没人会发现。 */
const PAINT_NEEDS = {
  uniform_accel: [['phys_kin_x_t', { v0: 0, a: 2, t: 1 }]],
  free_fall:     [['phys_kin_x_t', { v0: 0, a: 9.8, t: 1 }]],
  projectile:    [['phys_proj_x', { v0: 10, t: 1, theta: 0 }],
                  ['phys_proj_y', { v0: 10, g: 9.8, t: 1, theta: 0 }],
                  ['phys_kin_v_t', { v0: 0, a: 9.8, t: 1 }]],
  circular:      [['phys_kin_theta_t', { omega0: 3, alpha: 0, t: 1 }]],
  shm:           [['phys_shm_x_t', { A: 0.1, omega: 2, t: 1, phi: 0 }]],
  pendulum:      [['phys_pendulum_period', { L: 1, g: 9.8 }],
                  ['phys_circ_period', { T: 2.007 }],
                  ['phys_shm_x_t', { A: 0.34, omega: 3.13, t: 0, phi: 0 }]],
  collision:     [['phys_kin_x_t', { v0: 5, a: 0, t: 1 }]],
  energy_slide:  [['phys_kin_x_t', { v0: 0, a: 4.9, t: 1 }],
                  ['phys_kin_v_x', { v0: 0, a: 4.9, x: 1 }],
                  ['phys_grav_potential', { m: 2, g: 9.8, h: 1 }],
                  ['phys_kinetic_energy', { m: 2, v: 3 }],
                  ['phys_newton2', { F: 9.8, m: 2 }],
                  ['phys_incline_component', { m: 2, g: 9.8, theta: 30 }]],
};
for (const [scene, needs] of Object.entries(PAINT_NEEDS)) {
  for (const [lawId, bind] of needs) {
    const L = physLaw(lawId);
    ok(`${scene} 画图依赖 ${lawId} 在库里`, !!L, '库里没有这条');
    if (!L) continue;
    const r = C(lawId, bind);
    ok(`${scene} 的 ${lawId} 能算`, r.ok && isFinite(r.value),
       r.ok ? '算出 ' + r.value : r.reason);
  }
}

/* ══════════ 二、轨迹终值 == 采样最后一点 ══════════
 * 这是最要紧的一条。轨迹层算终值、画图层逐点采样，两处必须给出同一个答案。
 * 对不上就说明有一处在自己算 —— 那正是「图看着对、算错了看不出来」的来源。 */
function lastSample(lawId, base, total, n = 60) {
  let v = null;
  for (let i = 0; i <= n; i++) {
    const r = C(lawId, Object.assign({}, base, { t: total * i / n }));
    if (!r.ok) return { ok: false, reason: r.reason };
    v = r.value;
  }
  return { ok: true, value: v };
}

// 平抛：射程和落地速度
{
  const r = T.traceProjectile({ v0: 10, h: 20, g: 9.8 });
  const sx = lastSample('phys_proj_x', { v0: 10, theta: 0 }, r.result.t);
  const sy = lastSample('phys_proj_y', { v0: 10, g: 9.8, theta: 0 }, r.result.t);
  ok('平抛：采样到 T 时的水平位移 == 射程', sx.ok && near(sx.value, r.result.x, 1e-6),
     sx.ok ? `${sx.value} vs ${r.result.x}` : sx.reason);
  ok('平抛：采样到 T 时的竖直位移 == 高度', sy.ok && near(sy.value, r.result.h, 1e-6),
     sy.ok ? `${sy.value} vs ${r.result.h}` : sy.reason);
}

// 圆周：转满一圈，θ 必须正好 2π
{
  const r = T.traceCircular({ r: 2, m: 1, v: 6 });
  const th = lastSample('phys_kin_theta_t', { omega0: r.result.omega, alpha: 0 }, r.result.T, 720);
  ok('圆周：采样一整圈，θ 正好 2π', th.ok && near(th.value, 2 * Math.PI, 1e-6),
     th.ok ? `${th.value} vs ${2 * Math.PI}` : th.reason);
  ok('圆周：ω·T 也等于 2π（两条路对得上）',
     near(r.result.omega * r.result.T, 2 * Math.PI, 1e-9));
}

// 简谐：t=0 在振幅处，半个周期到反向振幅
{
  const r = T.traceSHM({ m: 1, k: 4, x: 0.1 });
  const x0 = C('phys_shm_x_t', { A: Math.abs(r.result.A), omega: r.result.omega, t: 0, phi: 0 });
  const xh = C('phys_shm_x_t', { A: Math.abs(r.result.A), omega: r.result.omega, t: r.result.T / 2, phi: 0 });
  ok('简谐：t=0 时位移等于振幅', x0.ok && near(x0.value, Math.abs(r.result.A), 1e-9),
     x0.ok ? `${x0.value} vs ${r.result.A}` : x0.reason);
  ok('简谐：半周期后到反向振幅', xh.ok && near(xh.value, -Math.abs(r.result.A), 1e-6),
     xh.ok ? `${xh.value}` : xh.reason);
}

// 单摆：ω 从周期反解，半周期后到反向摆角
{
  const r = T.tracePendulum({ L: 1, g: 9.8, m: 0.5 });
  const w = C('phys_circ_period', { T: r.result.T });
  ok('单摆：ω 能从周期反解', w.ok && near(w.value, 2 * Math.PI / r.result.T, 1e-9));
  const th = C('phys_shm_x_t', { A: 0.34, omega: w.value, t: r.result.T / 2, phi: 0 });
  ok('单摆：半周期后摆到反向', th.ok && near(th.value, -0.34, 1e-6),
     th.ok ? `${th.value}` : th.reason);
}

// 能量：采样出来的 Ep+Ek 必须守恒（光滑时），跟轨迹层的结论一致
{
  const r = T.traceEnergySlide({ m: 2, theta: 30, mu: 0, g: 9.8, h: 3 });
  const Ls = 3 / Math.sin(Math.PI / 6);
  const Tslide = Math.sqrt(2 * Ls / r.result.a);
  let worst = 0;
  for (let i = 0; i <= 20; i++) {
    const t = Tslide * i / 20;
    const d = C('phys_kin_x_t', { v0: 0, a: r.result.a, t });
    const vv = C('phys_kin_v_x', { v0: 0, a: r.result.a, x: d.value });
    const ep = C('phys_grav_potential', { m: 2, g: 9.8, h: 3 - d.value * Math.sin(Math.PI / 6) });
    const ek = C('phys_kinetic_energy', { m: 2, v: Math.abs(vv.value) });
    worst = Math.max(worst, Math.abs(ep.value + ek.value - 2 * 9.8 * 3));
  }
  ok('能量条：采样全程 Ep+Ek 守恒（误差 < 1e-9）', worst < 1e-9, '最大偏差 ' + worst);
}

// 碰撞：碰前两球位置按各自速度走，快的走得多
{
  const r = T.traceCollision({ m1: 2, v1: 5, m2: 3, v2: -2 });
  const SCALE = 0.42, tMeet = 0.9;
  const d1 = C('phys_kin_x_t', { v0: r.result.v1, a: 0, t: tMeet });
  const d2 = C('phys_kin_x_t', { v0: r.result.v2, a: 0, t: tMeet });
  ok('碰撞：快球走的距离比慢球长', Math.abs(d1.value) > Math.abs(d2.value),
     `${d1.value} vs ${d2.value}`);
  ok('碰撞：两个位移方向相反', d1.value * d2.value < 0);
}

/* ══════════ 三、抽掉法则，采样必须报缺 ══════════
 * 这条防的是「缺了就用默认值顶上」。默认值顶上去，图还是完整的，
 *   但那个完整是假的 —— 用户看不出这里本来没算出来。 */
{
  const broken = JSON.parse(JSON.stringify(sememes));
  delete broken.entries['phys_shm_x_t|简谐运动的位移'];
  setSememes(broken);
  const r = C('phys_shm_x_t', { A: 0.1, omega: 2, t: 1, phi: 0 });
  ok('抽掉法则后，算不出就是算不出（不会悄悄给个数）', !r.ok, JSON.stringify(r).slice(0, 120));
  setSememes(sememes);   // 还原，后面还要用
  const back = C('phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: 0 });
  ok('还原后能算回来', back.ok && near(back.value, 0.1, 1e-9));
}

/* ══════════ 四·五、斜面长度是输入，不是画法常量 ══════════
 * 动画要表现「滑到底」，就得知道一共多长。原来拿画图用的 GEO.L 顶替，
 *   那是画法常量 —— 换个 h 或 θ，物理长度就变了，图上还按老长度走。 */
{
  const a6 = T.traceInclineBlock({ m: 2, theta: 30, mu: 0.2 });
  ok('斜面轨迹把长度 L 交出来（默认 6 m）', a6.result.L === 6, 'L=' + a6.result.L);
  const a10 = T.traceInclineBlock({ m: 2, theta: 30, mu: 0.2, L: 10 });
  ok('改 L 图上的行程跟着改', a10.result.L === 10, 'L=' + a10.result.L);
}

/* ══════════ 四、参数变了，采样跟着变 ══════════
 * 图必须对参数敏感。改 g 图不变，说明图根本没读 g。 */
{
  const a = C('phys_proj_y', { v0: 0, g: 9.8, t: 1, theta: 0 });
  const b = C('phys_proj_y', { v0: 0, g: 98, t: 1, theta: 0 });
  ok('g 改成十倍，下落距离也十倍', near(b.value / a.value, 10, 1e-9),
     `${a.value} → ${b.value}`);
  const c = C('phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: 0 });
  const d = C('phys_shm_x_t', { A: 0.5, omega: 2, t: 0, phi: 0 });
  ok('振幅改成五倍，t=0 的位移也五倍', near(d.value / c.value, 5, 1e-9),
     `${c.value} → ${d.value}`);
}

/* ══════════ 五、图的尺子 ══════════
 * 图要能当尺子用，三个条件缺一不可：
 *   ① 每格代表多少米是明确的、写在图上的
 *   ② 位置按米换算，同一 unit 下 1 米就是固定几格
 *   ③ 换场景能换尺子，不然 0.1 米的振幅和 20 米的高度没法同框
 */
{
  const S = await import('./paint_scale.js');

  ok('档位覆盖五个数量级', S.UNIT_STEPS[0] === 0.01 && S.UNIT_STEPS[S.UNIT_STEPS.length - 1] === 100,
     S.UNIT_STEPS.join(','));

  // 自动挑尺子：物体占 6 格左右
  const cases = [
    [0.6, 0.1], [1, 0.2], [3, 0.5], [6, 1], [20, 5], [25, 5], [4, 0.5],
  ];
  let unitOK = true, unitBad = '';
  for (const [span, want] of cases) {
    const got = S.pickUnit(span);
    if (got !== want) { unitOK = false; unitBad = `span=${span} 期望 ${want} 实得 ${got}`; }
  }
  ok('自动挑尺子落在预期档位', unitOK, unitBad);

  // 挑出来的尺子必须让物体落在 4~9 格之间，不然图要么看不清要么撑爆
  let rangeOK = true, rangeBad = '';
  for (const span of [0.1, 0.3, 1, 2.5, 6, 12, 25, 60, 100]) {
    const u = S.pickUnit(span);
    const cells = span / u;
    if (cells < 4 || cells > 9) { rangeOK = false; rangeBad = `span=${span} u=${u} → ${cells.toFixed(1)} 格`; }
  }
  ok('挑出来的尺子让物体占 4~9 格', rangeOK, rangeBad);

  // 换算：同一 unit 下，1 米就是固定几格 —— 这是「能读数」的全部含义
  ok('1 格 = 1 m 时，3 米 = 3 格', S.toWorld(3, 1) === 3);
  ok('1 格 = 0.5 m 时，3 米 = 6 格', S.toWorld(3, 0.5) === 6);
  ok('1 格 = 5 m 时，20 米 = 4 格', S.toWorld(20, 5) === 4);
  ok('unit 缺省按 1 走', S.toWorld(2, 0) === 2 && S.toWorld(2, undefined) === 2);

  // 尺子必须跟场景的物理尺寸走，不能跟画法常量走
  ok('简谐按振幅挑尺子', S.spanOf('shm', { A: 0.1 }) === 0.2,
     String(S.spanOf('shm', { A: 0.1 })));
  ok('自由落体按高度挑尺子', S.spanOf('free_fall', { h: 20 }) === 20);
  ok('斜面按斜面长度挑尺子', S.spanOf('incline', { L: 6 }) === 6);
  ok('圆周按直径挑尺子', S.spanOf('circular', { r: 2 }) === 4);

  /* 同场景不同参数，尺子必须跟着变 —— 尺子不跟参数走，
     换个 h 图上就量不出东西了。 */
  const u1 = S.pickUnit(S.spanOf('free_fall', { h: 2 }));
  const u2 = S.pickUnit(S.spanOf('free_fall', { h: 50 }));
  ok('h 从 2 米到 50 米，尺子跟着换档', u1 !== u2, `${u1} → ${u2}`);
  ok('换档后两者都还在 4~9 格', (2 / u1) >= 4 && (2 / u1) <= 9 && (50 / u2) >= 4 && (50 / u2) <= 9,
     `2m→${(2 / u1).toFixed(1)}格 50m→${(50 / u2).toFixed(1)}格`);
}

/* ══════════ 六、示意对象也有真实尺寸 ══════════
 * 图上的球不是「一个点」，是一颗有半径的球。它多大是米，不是格 ——
 *   所以换尺子它必须跟着变。钉死成固定格数，等于把尺度信息抹掉：
 *   同一颗球在粗尺子和细尺子下一样大，那尺子就白给了。
 *
 * 这里验的是关系，不是具体数值：
 *   尺子细一半，球在图上大一半。
 */
{
  const S = await import('./paint_scale.js');
  /* 复刻 workspace.html 里的 demoSize —— 那是内联的，测试拿不到。
     两边公式必须一致，不一致就是两套尺子。 */
  const demoBall = (scene, r) => Math.max(S.spanOf(scene, r) / 30, 0.005);

  const ballM = demoBall('shm', { A: 0.1 });
  ok('球的半径是米，不是格', ballM > 0 && ballM < 1, ballM + ' m');

  /* 同一颗球，三档尺子 */
  /* cells[i] 是「这档尺子下球占几格」。尺子越细（unit 小），球占的格越多。 */
  const cells = [0.02, 0.05, 0.2].map((u) => ballM / u);
  ok('尺子细 2.5 倍，球大 2.5 倍', near(cells[0] / cells[1], 2.5, 1e-9),
     `0.05m→${cells[1].toFixed(3)}格  0.02m→${cells[0].toFixed(3)}格`);
  ok('尺子粗 4 倍，球小 4 倍', near(cells[1] / cells[2], 4, 1e-9),
     `0.05m→${cells[1].toFixed(3)}格  0.2m→${cells[2].toFixed(3)}格`);
  ok('球的大小随尺子单调变', cells[0] > cells[1] && cells[1] > cells[2],
     cells.map((c) => c.toFixed(3)).join(' > '));

  /* 自动档下球要看得见：约占 0.15 格（直径 0.3 格），不能小到 1 像素 */
  let visOK = true, visBad = '';
  for (const [scene, r] of [['shm', { A: 0.1 }], ['free_fall', { h: 20 }],
                            ['circular', { r: 2 }], ['pendulum', { L: 1 }],
                            ['incline', { L: 6 }]]) {
    const u = S.pickUnit(S.spanOf(scene, r));
    const c = demoBall(scene, r) / u;
    if (c < 0.08 || c > 0.32) { visOK = false; visBad = `${scene} ${c.toFixed(3)} 格`; }
  }
  ok('自动档下球占 0.08~0.32 格（看得见又不抢戏）', visOK, visBad);

  /* 球不能因为场景尺度变化就消失：20 米和 0.1 米振幅，
     自动档下都该在同一个格数区间 —— 因为它跟着跨度一起缩放。 */
  const a = demoBall('free_fall', { h: 20 }) / S.pickUnit(S.spanOf('free_fall', { h: 20 }));
  const b = demoBall('shm', { A: 0.1 }) / S.pickUnit(S.spanOf('shm', { A: 0.1 }));
  ok('跨两个数量级的场景，球的格数接近', Math.abs(a - b) < 0.08,
     `20m→${a.toFixed(3)}格 0.1m→${b.toFixed(3)}格`);
}

/* ══════════ 输出 ══════════ */
console.log('');
if (fail) {
  console.log('失败项：');
  for (const f of fails) console.log('  ✗ ' + f);
  console.log('');
}
console.log(`图由义原算：${pass} 通过 / ${fail} 失败`);
if (!fail) console.log('全部通过 ✓');
process.exit(fail ? 1 : 0);
