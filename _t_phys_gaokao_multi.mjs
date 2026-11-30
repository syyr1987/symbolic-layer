/**
 * 高考物理真题 · 多步推理实测
 *
 * 为什么单独做这个文件：
 *   _t_phys_paper.py 那 10 道全是自造题，单场景、单步或两步。
 *   真题的价值在于「一步接一步，前一步的输出是后一步的输入」，
 *   而且每步中间量都有官方解析可对 —— 只对最终答案可能是碰巧，中间量对上才算真会推。
 *
 * 边界（写在最前面，不藏）：
 *   库里 59 条物理法则，**电磁 0 条**。高考卷电磁题约占 35%，本次全部跳过。
 *   热学、光学、近代物理同样没有法则，也跳过。
 *   只收力学计算题，题面和官方答案都从原始来源取；
 *   参数被网页吃掉、题面不完整的题一律 SKIP，不编题（沿用 _gaokao_2025_1.mjs 的原则）。
 *
 * 判定分四类，必须分开看：
 *   PASS    给了法则和参数，义原层算出来，且和官方中间量/答案对上
 *   FAIL    给了法则和参数，算错了或算不出来
 *   COMBINE 多步结果之间的加减、单位换算、分支判断 —— 编排层做的，不是义原层做的，单列不混算
 *   GAP     这一步需要的能力库里没有（自己列方程、无对应法则）—— 这是真缺口，不算错也不算过
 *
 * 跑法：node _t_phys_gaokao_multi.mjs
 */
import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

const DAY = 86400;
const G = 6.674e-11;
const M_SUN = 1.989e30;
const AU = 1.496e11;

// ─────────────────────────────────────────────────────────────
// 题库
// ─────────────────────────────────────────────────────────────
const PAPERS = [
  // ═══ 2024 全国甲卷 24 ═══
  {
    id: '2024全国甲卷·24',
    src: '教育部考试院官方答案 https://static-gkcx.gaokao.cn/upload/zhenti/20240827/1724721910_6147.pdf',
    stem: '为抢救病人，一辆救护车紧急出发，鸣着笛沿水平直路从 t=0 时由静止开始做匀加速运动，'
        + '加速度大小 a=2 m/s²，在 t1=10 s 时停止加速开始做匀速运动，之后某时刻救护车停止鸣笛，'
        + 't2=41 s 时在救护车出发处的人听到救护车发出的最后的鸣笛声。已知声速 v0=340 m/s，求：'
        + '(1)救护车匀速运动时的速度大小；(2)在停止鸣笛时救护车距出发处的距离。',
    official: '(1) 20 m/s  (2) 680 m',
    steps: [
      { n: 1, what: '(1)匀速速度 v = a·t1', law: 'phys_kin_v_t',
        bind: { v0: 0, a: 2, t: 10 }, want: 20 },
      { n: 2, what: '加速段位移 s1 = ½a·t1²（中间量，官方解析有）', law: 'phys_kin_x_t',
        bind: { v0: 0, a: 2, t: 10 }, want: 100 },
      { n: 3, what: '解停笛时刻 t：声波追及 340(41−t) = 100+20(t−10)', law: null,
        want: 39,
        why: '需要自己建模列一次方程并求解。库里有「声速×时间=路程」的量，但没有「两个运动体的位置相等」这条关系，'
           + '也没有通用代数求解入口 —— 义原层能给闭式反解，不能自己立方程。' },
      { n: 4, what: '验算：t=39 时匀速段位移 20×(39−10)', law: 'phys_kin_x_t',
        bind: { v0: 20, a: 0, t: 29 }, want: 580,
        note: '这一步是「已知答案代回去验」，不是「自己求出来」' },
      { n: 5, what: '交叉验算：声波 340×2 秒', law: 'phys_avg_v_def',
        bind: { v_avg: 340, t: 2 }, want: 680,
        note: '和 s1+580=680 两侧对上，说明答案自洽' },
      { n: 6, what: '(2)停笛时距出发处 s = 100 + 580', law: 'COMBINE',
        expr: '100 + 580', want: 680 },
    ],
  },

  // ═══ 2025 河南卷 14 ═══
  {
    id: '2025河南卷·14',
    src: '题面与答案 https://enjoyphysics.cn/ShowPaper/1655',
    stem: '在一段水平光滑直道上每间隔 l1=3m 铺设有宽度为 l2=2.4m 的防滑带。'
        + '在最左端防滑带的左边缘静止有质量为 m1=2kg 的小物块 P，'
        + '另一质量为 m2=4kg 的小物块 Q 以 v0=7m/s 的速度向右运动并与 P 发生正碰，且碰撞时间极短。'
        + '已知碰撞后瞬间 P 的速度大小为 v=7m/s，P、Q 与防滑带间的动摩擦因数均为 μ=0.5，'
        + '重力加速度大小 g=10 m/s²。求：(1)该碰撞过程中损失的机械能；(2)P 从开始运动到静止经历的时间。',
    official: '(1) 24.5 J  (2) 5 s',
    steps: [
      { n: 1, what: '动量守恒求 Q 碰后速度 u1（Q:4kg/7m·s⁻¹，P:2kg/0，碰后 P 为 7）',
        law: 'phys_momentum_conservation',
        bind: { m1: 4, v1: 7, m2: 2, v2: 0, u2: 7 }, want: 3.5 },
      { n: 2, what: '碰前总动能 ½·4·7²', law: 'phys_kinetic_energy',
        bind: { m: 4, v: 7 }, want: 98 },
      { n: 3, what: '碰后 P 动能 ½·2·7²', law: 'phys_kinetic_energy',
        bind: { m: 2, v: 7 }, want: 49 },
      { n: 4, what: '碰后 Q 动能 ½·4·3.5²', law: 'phys_kinetic_energy',
        bind: { m: 4, v: 3.5 }, want: 24.5 },
      { n: 5, what: '(1)损失机械能 = 98 − 49 − 24.5', law: 'COMBINE',
        expr: '98 - 49 - 24.5', want: 24.5 },
      { n: 6, what: 'P 的支持力 N = m·g = 2×10', law: 'phys_gravity',
        bind: { m: 2, g: 10 }, want: 20 },
      { n: 7, what: 'P 受滑动摩擦力 f = μ·N = 0.5×20', law: 'phys_friction',
        bind: { mu: 0.5, N: 20 }, want: 10 },
      { n: 8, what: 'P 的加速度 a = f/m = 10/2', law: 'phys_newton2',
        bind: { F: 10, m: 2 }, want: 5 },
      { n: 9, what: '第1条防滑带穿出速度 v²=7²+2(−5)(2.4)', law: 'phys_kin_v_x',
        bind: { v0: 7, a: -5, x: 2.4 }, want: 5 },
      { n: 10, what: '第1条防滑带用时 (5−7)/(−5)', law: 'phys_kin_v_t',
        bind: { v0: 7, v: 5, a: -5 }, want: 0.4 },
      { n: 11, what: '第1个光滑段 3m 匀速 5m/s 用时', law: 'phys_avg_v_def',
        bind: { x: 3, v_avg: 5 }, want: 0.6 },
      { n: 12, what: '第2条防滑带穿出速度 v²=5²+2(−5)(2.4)', law: 'phys_kin_v_x',
        bind: { v0: 5, a: -5, x: 2.4 }, want: 1 },
      { n: 13, what: '第2条防滑带用时 (1−5)/(−5)', law: 'phys_kin_v_t',
        bind: { v0: 5, v: 1, a: -5 }, want: 0.8 },
      { n: 14, what: '第2个光滑段 3m 匀速 1m/s 用时', law: 'phys_avg_v_def',
        bind: { x: 3, v_avg: 1 }, want: 3 },
      { n: 15, what: '第3条防滑带内停下距离 (0−1²)/(2(−5))', law: 'phys_kin_v_x',
        bind: { v0: 1, v: 0, a: -5 }, want: 0.1 },
      { n: 16, what: '判断 0.1 < 2.4 → 停在第3条防滑带内（不是穿出）', law: 'COMBINE',
        expr: '0.1 < 2.4', want: true,
        note: '分支判断。义原层不算这个，得外面看着数值走' },
      { n: 17, what: '第3条防滑带用时 (0−1)/(−5)', law: 'phys_kin_v_t',
        bind: { v0: 1, v: 0, a: -5 }, want: 0.2 },
      { n: 18, what: '(2)总时间 0.4+0.6+0.8+3+0.2', law: 'COMBINE',
        expr: '0.4 + 0.6 + 0.8 + 3 + 0.2', want: 5 },
    ],
  },

  // ═══ 2025 河南卷 3（选择题，但含完整数值计算）═══
  {
    id: '2025河南卷·3',
    src: '题面与答案 https://enjoyphysics.cn/ShowPaper/1655',
    stem: '研究发现，太阳系外行星 Gliese12b 绕其母恒星做圆周运动的轨道半径约为日地距离的 1/14，'
        + '其母恒星质量约为太阳质量的 2/7，则 Gliese12b 绕其母恒星做圆周运动的周期约为（ ）'
        + 'A. 13 天  B. 5 天  C. 36 天  D. 100 天',
    official: 'A（约 13 天）',
    steps: [
      { n: 1, what: '母恒星引力参数 GM：G·M·1/1²（m2=1kg、r=1m 是提取手法）',
        law: 'phys_gravitation',
        bind: { G: G, m1: 2 / 7 * M_SUN, m2: 1, r: 1 }, want: G * 2 / 7 * M_SUN },
      { n: 2, what: '轨道半径 r = AU/14', law: 'COMBINE',
        expr: '1.496e11 / 14', want: 1.496e11 / 14 },
      { n: 3, what: '该半径处单位质量受到的引力 F = GM·1/r²', law: 'phys_gravitation',
        bind: { G: G, m1: 2 / 7 * M_SUN, m2: 1, r: AU / 14 }, want: G * 2 / 7 * M_SUN / (AU / 14) ** 2 },
      { n: 4, what: '引力=向心力，反解线速度 v=√(F·r/m)', law: 'phys_circ_force',
        bind: { F: G * 2 / 7 * M_SUN / (AU / 14) ** 2, m: 1, r: AU / 14 },
        want: Math.sqrt(G * 2 / 7 * M_SUN / (AU / 14)),
        note: '「引力=向心力」这个等号是物理判断，不是法则给的' },
      { n: 5, what: '角速度 ω = v/r', law: 'phys_circ_v_omega',
        bind: { v: Math.sqrt(G * 2 / 7 * M_SUN / (AU / 14)), r: AU / 14 },
        want: Math.sqrt(G * 2 / 7 * M_SUN / (AU / 14) ** 3) },
      { n: 6, what: '周期 T = 2π/ω', law: 'phys_circ_period',
        bind: { omega: Math.sqrt(G * 2 / 7 * M_SUN / (AU / 14) ** 3) },
        want: 2 * Math.PI / Math.sqrt(G * 2 / 7 * M_SUN / (AU / 14) ** 3) },
      { n: 7, what: '秒换天 T/86400 ≈ 13.04 天 → 选 A', law: 'COMBINE',
        expr: '(2*Math.PI/Math.sqrt(6.674e-11*2/7*1.989e30/(1.496e11/14)**3))/86400',
        want: 13.04, tol: 0.02,
        note: '绕了 4 条法则才出来，看着笨。但 R-P30 定死了：开普勒第三定律 / 圆轨道周期闭式不许进库 —— '
            + '四条法则联立本来就该自己显出 T²/r³=4π²/(GM)，写成一条法则等于把答案抄进题库，算得对但没算。' },
    ],
  },
];

// ─────────────────────────────────────────────────────────────
// 跑
// ─────────────────────────────────────────────────────────────
let PASS = 0, FAIL = 0, COMBINE = 0, GAP = 0;
const fails = [], gaps = [];

const close = (a, b, tol) => {
  if (typeof a === 'boolean' || typeof b === 'boolean') return a === b;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
};

for (const p of PAPERS) {
  console.log('\n' + '═'.repeat(78));
  console.log(`${p.id}   官方答案：${p.official}`);
  console.log(`来源：${p.src}`);
  console.log('═'.repeat(78));

  for (const s of p.steps) {
    const tag = `  [步${String(s.n).padStart(2)}] ${s.what}`;

    if (s.law === 'COMBINE') {
      // eslint-disable-next-line no-eval
      const got = eval(s.expr);
      const good = close(got, s.want, s.tol ?? 1e-6);
      if (good) { COMBINE++; console.log(`${tag}\n         COMBINE ✓  got=${got}`); }
      else { FAIL++; fails.push(`${p.id} 步${s.n}`); console.log(`${tag}\n         COMBINE ✗  got=${got} want=${s.want}`); }
      if (s.note) console.log(`         ↳ ${s.note}`);
      continue;
    }

    if (s.law === null) {
      GAP++; gaps.push({ paper: p.id, step: s.n, what: s.what, why: s.why });
      console.log(`${tag}\n         GAP ⚠  官方值=${s.want}`);
      console.log(`         ↳ ${s.why}`);
      continue;
    }

    const r = calcPhys(s.law, s.bind);
    if (!r.ok) {
      FAIL++; fails.push(`${p.id} 步${s.n}（${r.reason}）`);
      console.log(`${tag}\n         FAIL ✗  ${s.law} → ${r.reason}`);
      continue;
    }
    const good = close(r.value, s.want, s.tol ?? 1e-6);
    if (good) {
      PASS++;
      console.log(`${tag}\n         PASS ✓  ${s.law} → ${r.value}`);
    } else {
      FAIL++; fails.push(`${p.id} 步${s.n}（got ${r.value} want ${s.want}）`);
      console.log(`${tag}\n         FAIL ✗  ${s.law} → got=${r.value} want=${s.want}`);
    }
    if (s.note) console.log(`         ↳ ${s.note}`);
  }
}

// ─────────────────────────────────────────────────────────────
// 汇总
// ─────────────────────────────────────────────────────────────
const total = PASS + FAIL + COMBINE + GAP;
console.log('\n' + '═'.repeat(78));
console.log(`合计 ${total} 步：PASS ${PASS} ｜ COMBINE ${COMBINE} ｜ FAIL ${FAIL} ｜ GAP ${GAP}`);
console.log('═'.repeat(78));

if (fails.length) {
  console.log('\n失败项：');
  fails.forEach((f) => console.log('  ✗ ' + f));
}
if (gaps.length) {
  console.log('\n缺口项（义原层没有这个能力，不是算错）：');
  gaps.forEach((g) => console.log(`  ⚠ ${g.paper} 步${g.step}：${g.what}`));
}

console.log('\n分档说明：');
console.log('  PASS    = 给法则+参数，义原层自己算对，且对上官方中间量/答案');
console.log('  COMBINE = 加减、换算、分支判断，编排层做的，不算义原层能力');
console.log('  GAP     = 库里没有对应能力（列方程、无此法则）');
console.log(`  义原层净通过率（只算 PASS/FAIL）：${PASS}/${PASS + FAIL}`);

process.exit(FAIL > 0 ? 1 : 0);
