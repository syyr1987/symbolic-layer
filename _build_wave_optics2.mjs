/**
 * 波动光学第二批：单缝衍射 + 光的偏振。
 *
 * 与第一批（双缝、薄膜）的分工：
 *   双缝：条纹等间距，靠 Δy = Lλ/d
 *   单缝：中央明纹最亮最宽，两侧越来越窄越暗 —— **不等间距**，
 *         这个区别是判断「这是双缝还是单缝」的第一眼依据。
 *
 * 单缝的「明显衍射条件」（缝宽与波长差不多或更小）是**定性**的，
 * 课本没有公式。不给精确临界值 —— 给了就是假精确（MEMORY 长期规则）。
 * 它写进 single_slit_diffraction 的 note，不建成 assume。
 *
 * 偏振是波动光学里唯一「证明光是横波」的那一块，和干涉衍射不是同一条线：
 * 干涉衍射证明「光是波」，偏振证明「光是横波」。
 */
import fs from 'fs';
import { calcPhys, setSememes } from './school_phys.js';

const P = './core/sememes.json';
const raw = JSON.parse(fs.readFileSync(P, 'utf8'));
const ENT = raw.entries;
const put = (key, obj) => { ENT[key] = obj; };
const del = key => { delete ENT[key]; };

const W = 'science:physics:optics';
const before = Object.keys(ENT).length;

del('phys_x'); // 占位：本批全新建，没有要删的

// ===== 概念义原 =====
put('diffraction|衍射', {
  up: ['wave_motion|波动'],
  kind: '概念',
  world: W,
  note: '波绕过障碍物、或穿过缝后偏离直线传播，绕到几何阴影区里去。\n一切波都能衍射，区别只在明不明显。',
  def: null,
});

put('single_slit_diffraction|单缝衍射', {
  up: ['diffraction|衍射'],
  kind: '概念',
  world: W,
  note: '缝宽 a 与波长相差不多或更小时，衍射明显；a 远大于 λ 时光近似走直线。\n「差不多或更小」是定性判据，课本没有精确临界值 —— 不给假阈值。\n条纹特征：中央明纹最亮最宽，两侧明纹宽度约为中央的一半且越来越暗。\n这个「不等间距」是和双缝干涉（等间距）最直接的区别。',
  def: null,
});

put('polarization|光的偏振', {
  up: ['optical_phenomenon|光学现象'],
  kind: '概念',
  world: W,
  note: '只有横波才有偏振现象 —— 纵波沿传播方向振动，没有「哪个方向振」可言。\n所以偏振是「光是横波」的直接证据；干涉衍射只证明「光是波」。',
  def: null,
});

put('polarized_light|偏振光', {
  up: ['polarization|光的偏振'],
  kind: '概念',
  world: W,
  note: '自然光在各方向振动均匀，通过偏振片后只剩某一方向的振动，成为偏振光。\n自然光过第一个偏振片后光强减半（各方向投影的平均），这是「减半」不是「不变」的原因。',
  def: null,
});

// ===== 法则义原 =====
put('phys_single_slit_dark|单缝衍射暗纹条件', {
  up: ['single_slit_diffraction|单缝衍射'],
  kind: '法则',
  symbols: { a_slit: 'a_slit', theta_diff: 'theta_diff',
             k_order: 'k_order', lambda: 'lambda' },
  /* k 从 1 起：k=0 是中央明纹中心，不是暗纹。求 k 时它正是待求量，
     前提含它 → 跳过（calcPhys 的 assume 过滤），求角/求波长时正常生效。 */
  assume: ['k_order > 0.5'],
  calc: {
    theta_diff: 'deg(asin(k_order*lambda/a_slit))',
    a_slit: 'k_order*lambda/sin(rad(theta_diff))',
    lambda: 'a_slit*sin(rad(theta_diff))/k_order',
    k_order: 'a_slit*sin(rad(theta_diff))/lambda',
  },
  form: 'a*sinθ = k*λ   （k = ±1, ±2 …）',
  math_form: 'sine|正弦',
  world: W,
  note: 'θ 是衍射角（偏离中心的方向）。\nk 从 1 开始 —— k=0 对应中央明纹中心，是亮的，不是暗纹。\n单缝暗纹条件和双缝明纹条件形式一样（都是 kλ），但含义完全不同：\n双缝里 kλ 是两束光的光程差；单缝里是缝内上下边缘光线的光程差。',
  def: null,
});

put('phys_central_max_width|中央明纹宽度', {
  up: ['single_slit_diffraction|单缝衍射'],
  kind: '法则',
  symbols: { w_central: 'w_central', L_screen: 'L_screen',
             lambda: 'lambda', a_slit: 'a_slit' },
  assume: ['L_screen > a_slit'],
  calc: {
    w_central: '2*L_screen*lambda/a_slit',
    lambda: 'w_central*a_slit/(2*L_screen)',
    a_slit: '2*L_screen*lambda/w_central',
    L_screen: 'w_central*a_slit/(2*lambda)',
  },
  form: 'w = 2*L*λ / a',
  math_form: 'rational_function|有理式',
  world: W,
  note: '中央明纹横跨 ±1 级暗纹之间，所以是两侧暗纹距离，要乘 2。\n近似条件同双缝：a ≪ L、θ 小。\n其余明纹宽度约为中央的一半 —— 这也是「不等间距」的体现。',
  def: null,
});

put('phys_malus|马吕斯定律', {
  up: ['polarized_light|偏振光', 'polarization|光的偏振'],
  kind: '法则',
  symbols: { I_int: 'I_int', I0_int: 'I0_int', theta_pol: 'theta_pol' },
  calc: {
    /* cos²θ 直接写两次乘法，不依赖引擎认不认 ^ —— 认不认都得能跑。 */
    I_int: 'I0_int*cos(rad(theta_pol))*cos(rad(theta_pol))',
    I0_int: 'I_int/(cos(rad(theta_pol))*cos(rad(theta_pol)))',
    theta_pol: 'deg(acos(sqrt(I_int/I0_int)))',
  },
  form: 'I = I0*cos²θ',
  math_form: 'cosine|余弦',
  world: W,
  note: 'θ 是偏振化方向之间的夹角，不是光线方向的夹角。\n自然光过第一个偏振片后光强减半（I0 = I自然/2），再过第二个才用这个公式。\n反求 θ 只给 0~90° 的解 —— cos²θ 关于 90° 对称，θ 和 180°-θ 光强相同，\n单凭光强分不出来。要区分得靠题面说的「顺时针转」这类信息。',
  def: null,
});

raw.entries = ENT;
fs.writeFileSync(P, JSON.stringify(raw, null, 2));
console.log('义原', before, '→', Object.keys(ENT).length);

setSememes(ENT);
const t = (law, bind, want, tol = 1e-9) => {
  const r = calcPhys(law, bind);
  const ok = r.ok && Math.abs(r.value - want) <= tol * Math.max(1, Math.abs(want));
  console.log(ok ? '  ✓' : '  ✗', law, JSON.stringify(bind), '→',
    r.ok ? Number(r.value).toPrecision(8) : r.reason);
  return ok;
};
let p = 0, f = 0;
const ck = (b) => b ? p++ : f++;

// 单缝暗纹：a=1e-4, λ=5e-7, k=2 → sinθ = 2*5e-7/1e-4 = 0.01
// 期望角自己算，不手写近似值 —— 手写的 0.5729° 差了 5e-5 相对误差，
// 会被误当成引擎算错。这种「手算期望值本身不准」是测试最常见的假失败。
const TH = Math.asin(0.01) * 180 / Math.PI;
ck(t('phys_single_slit_dark', { a_slit: 1e-4, lambda: 5e-7, k_order: 2 }, TH));
ck(t('phys_single_slit_dark', { a_slit: 1e-4, theta_diff: TH, k_order: 2 }, 5e-7));
ck(t('phys_single_slit_dark', { a_slit: 1e-4, theta_diff: TH, lambda: 5e-7 }, 2));
// 反求 a：k=2, λ=5e-7, θ=asin(0.01) → a=1e-4
ck(t('phys_single_slit_dark', { theta_diff: TH, lambda: 5e-7, k_order: 2 }, 1e-4));

// 中央明纹宽度：2*1*5e-7/1e-4 = 1e-2
ck(t('phys_central_max_width', { L_screen: 1, lambda: 5e-7, a_slit: 1e-4 }, 0.01));
ck(t('phys_central_max_width', { w_central: 0.01, lambda: 5e-7, a_slit: 1e-4 }, 1));
// 前提：a > L 被挡
{
  const r = calcPhys('phys_central_max_width', { L_screen: 1e-4, lambda: 5e-7, a_slit: 1e-3 });
  console.log(!r.ok && /前提不成立/.test(String(r.reason)) ? '  ✓' : '  ✗',
    'a > L 被前提挡住 —', r.ok ? `仍算出 ${r.value}` : r.reason);
  ck(!r.ok && /前提不成立/.test(String(r.reason)));
}

// 马吕斯：I0=1, θ=60° → I=0.25
ck(t('phys_malus', { I0_int: 1, theta_pol: 60 }, 0.25));
ck(t('phys_malus', { I_int: 0.25, theta_pol: 60 }, 1));
// 反求 θ：I0=1, I=0.25 → 60°
ck(t('phys_malus', { I0_int: 1, I_int: 0.25 }, 60));
// θ=0 全透、θ=90 全消
ck(t('phys_malus', { I0_int: 1, theta_pol: 0 }, 1));
ck(t('phys_malus', { I0_int: 1, theta_pol: 90 }, 0, 1e-12));

console.log(`\n═══ 通过 ${p} / 失败 ${f} ═══`);
process.exit(f ? 1 : 0);
