/**
 * 机械振动第二批：受迫振动与共振 + 简谐运动的速度。
 *
 * ── 第一批已经有的（不必重建）──
 *   概念：simple_harmonic_motion / pendulum / amplitude / period / frequency
 *   法则：phys_shm_x_t（位移） / phys_shm_acc（加速度） / phys_shm_period（弹簧振子周期）
 *         phys_shm_energy（能量） / phys_pendulum_period（单摆周期）
 *   这五条法则写得挺全，note 里已经把「周期与振幅无关」「负号是简谐的本质」
 *   这些反直觉点都写进去了。第二批只补真正缺的，不动已有的。
 *
 * ── 符号：这块**不像热学那样撞号**，因为振动是自己的域 ──
 *   T 在简谐里就是周期（和圆周/洛伦兹的 T 同义，本来就该共用）
 *   A 是振幅（只有 phys_shm_x_t / phys_shm_energy 用，同域复用）
 *   omega / phi / x / a 同理
 *   真正新的只有两个：
 *     f_drive  驱动力频率 —— 裸 f 已被占 3 处（摩擦力 phys_friction、
 *              摩擦热 phys_friction_heat、交流角频率 phys_ac_angular_freq），
 *              「推的节奏」不能用 f，否则气缸/摩擦题会串
 *     f_nat    固有频率 —— freq 已被占 3 处（波速、光子能量、光电效应）
 *   这两个全空闲，直接用。
 *
 * ── 为什么 ω = 2π/T 不重建 ──
 *   phys_circ_period 就是它，note 里明写「这条是所有周期运动的通解 ——
 *   匀速圆周、简谐、单摆都用它」。再建一条就是同一个公式两个入口（用户 11-23 明确反对）。
 *   做法是把它显式挂到简谐题的 laws 上（TERMS 里改），让它走得到。
 *   同理 a_max = Aω² 也不建 —— 它是 phys_shm_acc 在 x=A 处的取值，
 *   属于同一个公式的变体，写在 phys_shm_v_t 的 note 里说明就够。
 *
 * ── 为什么共振不建法则 ──
 *   共振条件是 f_驱 = f_固，等式是精确的，但**共振时振幅多大取决于阻尼**，
 *   没有公式可算。硬建一条只有 form 没有 calc 的法则，等于承认它「不能算」，
 *   违反「法则须有 calc 或积分定义」。所以共振只建概念义原，
 *   在 note 里把「不给振幅公式」的理由写清楚 —— 不给假公式比给一个更像负责。
 */
import fs from 'fs';
import { calcPhys, setSememes } from './school_phys.js';

const P = './core/sememes.json';
const raw = JSON.parse(fs.readFileSync(P, 'utf8'));
const ENT = raw.entries;
const put = (key, obj) => { ENT[key] = obj; };
const before = Object.keys(ENT).length;

const W = 'science:physics:classical';

// ═══════ 概念义原：机械振动本体 ═══════
put('vibration|机械振动', {
  up: ['motion|运动'],
  kind: '概念', world: W,
  note: '物体在平衡位置附近做往复运动。\n两个必要条件：有回复力、阻力足够小 —— 缺一个就变成单向运动或者干脆不动。\n振动一定有周期性，但不一定简谐：简谐是回复力与位移成正比的那一类，\n是最规整的振动，也是唯一能写成正弦函数的振动。',
  def: null,
});

put('restoring_force|回复力', {
  up: ['force|力'],
  kind: '概念', world: W,
  note: '使物体回到平衡位置的力，方向总指向平衡位置，所以永远和位移反向。\n**它是按效果命名的，不是按性质命名的** —— 弹簧振子里它是弹力，单摆里它是重力沿切向的分量，\n两个完全不同的力都叫回复力。这一点最容易混：问「单摆的回复力是什么」，答案不是重力、不是绳子拉力，是重力沿切向的那个分力。\n简谐运动的判据就是「回复力与位移成正比且反向」：F = -kx。',
  def: null,
});

put('spring_oscillator|弹簧振子', {
  up: ['simple_harmonic_motion|简谐运动'],
  kind: '概念', world: W,
  note: '理想模型：弹簧质量不计、无摩擦、形变在弹性限度内。\n水平放置时回复力就是弹力，严格简谐；竖直放置时重力被弹力抵掉一部分，\n振动中心移到了新的平衡位置（弹簧被拉长了 mg/k），但周期不变 —— 因为 k 和 m 都没变。\n「竖直弹簧周期变长」是常见错解，来源是把平衡位置和原长位置搞混。',
  def: null,
});

put('phase|相位', {
  up: ['Measurement|量度'],
  kind: '概念', world: W,
  note: '描述振动「走到哪一步」的量：ωt+φ 是相位，φ 是 t=0 时的初相。\n相位本身没有绝对意义，有意义的是**相位差** —— 两个同频率振动的相位差恒定，才叫「有固定相位差」，\n才能谈干涉（同相加强、反相抵消）。干涉的全部信息就是相位差。\nφ 不改变振幅、不改变周期，只改变起点：φ=0 从正最大位移出发，φ=-π/2 从平衡位置向正方向走。',
  def: null,
});

// ═══════ 概念义原：受迫振动与共振 ═══════
put('damped_vibration|阻尼振动', {
  up: ['vibration|机械振动'],
  kind: '概念', world: W,
  note: '振幅逐渐减小的振动，能量被摩擦、空气阻力一点点耗散掉。\n**弱阻尼时周期基本不变，变的是振幅** —— 这一点常被弄反（以为振幅小了就振得快）。\n振幅衰减就是能量在漏，能量按指数衰减，振幅按指数衰减的平方根。\n阻尼大到临界值以上，物体连一次完整振动都做不完就停下来，叫过阻尼。',
  def: null,
});

put('forced_vibration|受迫振动', {
  up: ['vibration|机械振动'],
  kind: '概念', world: W,
  note: '在周期性驱动力作用下的振动。\n**稳定后频率等于驱动力频率，与系统固有频率无关** —— 这是整块最反直觉的一条：\n推多快它就振多快，推的节奏决定频率，系统自己只决定振幅。\n固有频率只在两个地方露面：刚撤掉驱动力的过渡阶段（会按固有频率自由衰减），\n以及共振时决定「对上哪个频率振幅最大」。\n过渡阶段是两种频率叠加，稳定后只剩驱动力频率 —— 这个「稳定后」不能省。',
  def: null,
});

put('natural_frequency|固有频率', {
  up: ['frequency|频率'],
  kind: '概念', world: W,
  note: '系统自由振动时的频率，只由系统自身参数决定：\n弹簧振子看 m 和 k（f = √(k/m)/(2π)），单摆看 L 和 g（f = √(g/L)/(2π)）。\n和振幅无关 —— 这就是等时性，摆钟能计时的前提。\n固有频率是系统的「身份证」，同一套弹簧不管怎么推，固有频率都不变；\n但受迫振动稳定后表现出来的频率不是它，而是驱动力频率。',
  def: null,
});

put('resonance|共振', {
  up: ['forced_vibration|受迫振动'],
  kind: '概念', world: W,
  note: '驱动力频率等于固有频率时，受迫振动的振幅达到最大，叫共振。\n**共振时振幅多大取决于阻尼**：阻尼越小，峰越尖越高；阻尼大到一定程度就没有明显峰。\n所以「共振」不是一个固定的振幅值，只说「频率对上时振幅最大」——\n**这里不给振幅公式，因为振幅由阻尼决定，而阻尼题面从来不给数值**。\n应用和危害是同一条：共振筛、微波炉、核磁共振是应用；\n军队过桥便步走、机械共振毁桥、次声波伤人都是同一条的另一面。',
  def: null,
});

// ═══════ 法则 ═══════
put('phys_shm_v_t|简谐运动的速度', {
  up: ['simple_harmonic_motion|简谐运动', 'applicability_domain|适用域'],
  kind: '法则',
  symbols: { v: 'v', v_max: 'v_max', A: 'A', omega: 'omega', t: 't', phi: 'phi' },
  calc: {
    /* 位移求导就是速度，负号来自对 cos 求导。
       反解 A 要 sin 不为零 —— sin=0 时正处在振幅处，速度本来就是零，解不出 A。
       这不是缺陷，是物理：在振幅处用速度反推振幅，信息本来就不够。 */
    v: '-A*omega*sin(omega*t+phi)',
    A: '-v/(omega*sin(omega*t+phi))',
    /* 最大速度不需要 t 和 phi —— 过平衡位置时 |sin|=1，v_max = Aω 与初相无关。 */
    v_max: 'A*omega',
    omega: 'v_max/A',
  },
  form: 'v = -A*ω*sin(ω*t + φ)   ；v_max = A*ω',
  math_form: 'sine|正弦', world: W,
  note: '位移求导就是速度，所以速度的相位比位移超前 π/2（sin 和 cos 差四分之一周期）。\n负号来自对 cos 求导，不能丢 —— 丢了方向就反了。\n速度最大处是平衡位置（x=0，那里加速度为零）；速度为零处是振幅处（那里加速度最大）。\n两个极值错开四分之一周期，这是简谐运动图像上最直观的特征。\n同理最大加速度 a_max = A*ω²（在振幅处），它是 phys_shm_acc 在 x=A 时的取值，\n属于同一个公式的变体，不单独建。',
  def: null,
});

put('phys_forced_steady|受迫振动的稳定频率', {
  up: ['forced_vibration|受迫振动', 'applicability_domain|适用域'],
  kind: '法则',
  symbols: { f_steady: 'f_steady', f_drive: 'f_drive' },
  calc: {
    f_steady: 'f_drive',
    f_drive: 'f_steady',
  },
  form: 'f_稳 = f_驱',
  math_form: 'linear_function|一次函数', world: W,
  note: '稳定后受迫振动的频率等于驱动力频率，与系统固有频率无关。\n**这一条没有「算」，只有「取」** —— 正因为直觉上会去用固有频率，它才需要成为一条明确的法则。\n「稳定后」三个字不能省：过渡阶段是驱动力频率和固有频率的叠加，\n刚撤掉驱动力时表现为按固有频率的自由衰减。\n考试里问「受迫振动稳定后的频率」，答驱动力频率；问「共振时频率」，答 f_驱 = f_固。',
  def: null,
});

raw.entries = ENT;
fs.writeFileSync(P, JSON.stringify(raw, null, 2));
console.log('义原', before, '→', Object.keys(ENT).length);

setSememes(ENT);
let p = 0, f = 0;
const t = (law, bind, want, tol = 1e-9) => {
  const r = calcPhys(law, bind);
  const ok = r.ok && Math.abs(r.value - want) <= tol * Math.max(1, Math.abs(want));
  console.log(ok ? '  ✓' : '  ✗', law, JSON.stringify(bind), '→',
    r.ok ? Number(r.value).toPrecision(8) : r.reason);
  ok ? p++ : f++;
  return r;
};

// 速度：A=0.05, ω=2π/0.4=15.708, t=0, φ=0 → v = -0.05*15.708*sin(0) = 0
const OM = 2 * Math.PI / 0.4;
t('phys_shm_v_t', { A: 0.05, omega: OM, t: 0, phi: 0 }, 0);
// t=T/4=0.1：ωt=π/2，sin=1 → v = -0.05*15.708 = -0.7854
t('phys_shm_v_t', { A: 0.05, omega: OM, t: 0.1, phi: 0 }, -0.05 * OM);
// 最大速度：A=0.05, ω=15.708 → 0.7854
t('phys_shm_v_t', { A: 0.05, omega: OM }, 0.05 * OM);
// 反解振幅：v=-0.7854, ω=15.708, t=0.1, φ=0 → A=0.05
t('phys_shm_v_t', { v: -0.05 * OM, omega: OM, t: 0.1, phi: 0 }, 0.05);
// 反解 ω：v_max=0.7854, A=0.05 → 15.708
t('phys_shm_v_t', { v_max: 0.05 * OM, A: 0.05 }, OM);

// 受迫振动稳定频率：驱动力 5 Hz → 稳定后 5 Hz（固有频率 3 Hz 不参与）
t('phys_forced_steady', { f_drive: 5 }, 5);
t('phys_forced_steady', { f_steady: 5 }, 5);

console.log(`\n═══ 通过 ${p} / 失败 ${f} ═══`);
process.exit(f ? 1 : 0);
