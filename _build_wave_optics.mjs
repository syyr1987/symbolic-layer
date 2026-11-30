/**
 * 波动光学第一批：双缝干涉 + 薄膜干涉。
 *
 * 为什么这批要单独立一个「近似前提」的说法：
 *   几何光学没有近似（纯代数），光量子没有近似（公式就是定义）。
 *   波动光学的每一条核心公式都靠近似撑着：
 *     Δy = Lλ/d        用了「d ≪ L」和「θ 很小 ⇒ sinθ ≈ tanθ ≈ θ」
 *     光程差 = d·sinθ  用了「缝到屏上一点的两条光线近似平行」
 *   这些近似不满足时，公式不是算不出，是**算得出但偏了** ——
 *   和 R-P55 的「角度单位」同类：数值有限、ok:true、一路错到底。
 *
 *   assume 只能判不等式，判不了「远小于」。所以这批的 assume 都是弱化的
 *   硬边界（d < L），真正的近似范围写进 note。这不是偷懒 ——
 *   「远小于」本身没有精确阈值，给一个假阈值比不给更危险。
 *
 * 符号冲突（建前查过占用，见 R-P55①）：
 *   d（双缝间距）  → d_slit    （d 已用于力臂、电势差距离）
 *   L（缝屏距离）  → L_screen  （L 已用于摆长/导线长度/自感，5 处）
 *   k（条纹级数）  → k_order   （k 已用于劲度系数、库仑常量，6 处！最容易撞）
 *   d（薄膜厚度）  → d_film
 *   θ（衍射角）    → theta_diff（theta 已用 10 处）
 *   λ              → lambda    （语义一致，直接复用）
 */
import fs from 'node:fs';

const P = 'core/sememes.json';
const db = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = db.entries;
const put = (key, val) => { E[key] = val; };

const W = 'science:physics:optics';

/* ══════════ 概念义原 ══════════ */

put('light_interference|光的干涉', {
  up: ['optical_phenomenon|光学现象'],
  kind: '概念',
  world: W,
  note: '两束相干光叠加，某些位置加强、某些位置减弱，出现稳定的明暗相间条纹。\n\n关键词是「稳定」：普通两个灯泡照同一处，也在叠加，但条纹每时每刻都在换位置，眼睛看到的是均匀亮度。要看到条纹，两束光的相位差必须恒定 —— 这就是相干条件。',
});

put('coherent_light|相干光', {
  up: ['light_interference|光的干涉'],
  kind: '概念',
  world: W,
  note: '频率相同、相位差恒定、振动方向相同。\n\n三个条件缺一不可，但课本题的实现方式只有一个：**把同一束光分成两束**（双缝、薄膜上下表面反射）。\n两个独立光源永远不相干 —— 不是因为技术不够，是因为原子发光的相位本身随机。',
});

put('double_slit_interference|双缝干涉', {
  up: ['light_interference|光的干涉'],
  kind: '概念',
  world: W,
  note: '单色光通过双缝后，在屏上形成等间距的明暗条纹。\n\n两缝到屏上某点的光程差 Δr 决定该点是明是暗：Δr = kλ 明，Δr = (2k+1)λ/2 暗。\n\n条纹间距 Δy = Lλ/d —— 这是把「光程差」和「屏上位置」用几何连起来的桥。它成立的两个近似：d ≪ L、θ 很小。',
});

put('fringe|干涉条纹', {
  up: ['light_interference|光的干涉'],
  kind: '概念',
  world: W,
  note: '双缝干涉的条纹是**等间距**的 —— 这是它和单缝衍射最明显的区别（衍射中央最宽最亮，越往外越窄越暗）。\n\n条纹间距和波长成正比：红光比紫光间距大。白光入射时中央是白色（各色光程差都为零，都加强），两侧是彩色 —— 紫在内、红在外。',
});

put('path_difference|光程差', {
  up: ['light_interference|光的干涉'],
  kind: '概念',
  world: W,
  note: '两束光到达同一点走过的路程之差。介质中要乘折射率（光在介质里慢，等效于走得更远）。\n\n它是干涉的**判据量**：先算 Δr，再看它是 λ 的整数倍（明）还是半整数倍（暗）。\n不是先看屏上哪点亮 —— 那是结果，不是原因。',
});

put('thin_film_interference|薄膜干涉', {
  up: ['light_interference|光的干涉'],
  kind: '概念',
  world: W,
  note: '光在薄膜上表面和下表面各反射一次，两束反射光叠加。\n\n光程差 ≈ 2nd（n 是膜折射率，d 是厚度），垂直入射时。\n**还要加上半波损失**：光从光疏射向光密时反射会附加 λ/2 的相位突变。肥皂膜（空气→膜、膜→空气）只有一次半波损失，所以总光程差是 2nd + λ/2。\n\n这一条最容易错的地方不是公式，是**数清楚有几次半波损失**。',
});

put('ar_coating|增透膜', {
  up: ['thin_film_interference|薄膜干涉'],
  kind: '概念',
  world: W,
  note: '镜头表面镀一层膜，让反射光相消、透射光加强。\n\n要求两束反射光的光程差等于半波长的奇数倍。垂直入射、且只计一次半波损失时，化简成 2nd = λ/2，即 d = λ/(4n) —— **最小厚度**。\n\n「最小」对应 k=0。更厚的 3λ/(4n)、5λ/(4n) 也满足条件，但镀膜越薄越好，所以题目问的是最小厚度。',
});

/* ══════════ 法则 ══════════ */

put('phys_fringe_spacing|双缝干涉条纹间距', {
  up: ['double_slit_interference|双缝干涉', 'fringe|干涉条纹'],
  kind: '法则',
  symbols: { dy_fringe: 'dy_fringe', L_screen: 'L_screen', lambda: 'lambda', d_slit: 'd_slit' },
  /* 近似前提 d ≪ L。assume 只能判不等式，判不了「远小于」——
     这里只挡最荒谬的（缝间距比屏距还大），真正的适用范围在 note 里。 */
  assume: ['L_screen > d_slit'],
  calc: {
    dy_fringe: 'L_screen*lambda/d_slit',
    lambda: 'dy_fringe*d_slit/L_screen',
    d_slit: 'L_screen*lambda/dy_fringe',
    L_screen: 'dy_fringe*d_slit/lambda',
  },
  form: 'Δy = L*λ / d',
  math_form: 'rational_function|有理式',
  world: W,
  note: '近似条件：d ≪ L（两缝到屏的距离近似相等）、θ 很小（sinθ ≈ tanθ ≈ θ）。\n不满足时公式不是算不出，是算出来偏大 —— 且不会报错。',
  def: null,
});

put('phys_constructive|明纹条件', {
  up: ['double_slit_interference|双缝干涉', 'path_difference|光程差'],
  kind: '法则',
  symbols: { dr_path: 'dr_path', k_order: 'k_order', lambda: 'lambda' },
  calc: {
    dr_path: 'k_order*lambda',
    k_order: 'dr_path/lambda',
    lambda: 'dr_path/k_order',
  },
  form: 'Δr = k*λ   （k = 0, ±1, ±2 …）',
  math_form: 'direct_proportion|正比',
  world: W,
  note: '光程差是波长的整数倍 → 两束光同相 → 加强 → 明纹。\nk=0 是中央明纹（光程差为零，两缝对称）。',
  def: null,
});

put('phys_destructive|暗纹条件', {
  up: ['double_slit_interference|双缝干涉', 'path_difference|光程差'],
  kind: '法则',
  symbols: { dr_path: 'dr_path', k_order: 'k_order', lambda: 'lambda' },
  calc: {
    dr_path: '(2*k_order+1)*lambda/2',
    lambda: '2*dr_path/(2*k_order+1)',
    k_order: '(2*dr_path/lambda - 1)/2',
  },
  form: 'Δr = (2k+1)*λ/2   （k = 0, ±1, ±2 …）',
  math_form: 'linear_function|一次函数',
  world: W,
  note: '光程差是半波长的奇数倍 → 两束光反相 → 抵消 → 暗纹。',
  def: null,
});

put('phys_path_difference|双缝光程差', {
  up: ['double_slit_interference|双缝干涉', 'path_difference|光程差'],
  kind: '法则',
  symbols: { dr_path: 'dr_path', d_slit: 'd_slit', theta_diff: 'theta_diff',
             y_fringe: 'y_fringe', L_screen: 'L_screen' },
  /* 两个写法：精确的 sin 式、小角度的 y/L 式。
     题面给角度走前者，给屏上位置走后者 —— 这是同一个量的两个入口（R-P57）。 */
  calc: {
    dr_path: ['d_slit*sin(rad(theta_diff))', 'd_slit*y_fringe/L_screen'],
    d_slit: ['dr_path/sin(rad(theta_diff))', 'dr_path*L_screen/y_fringe'],
    theta_diff: 'deg(asin(dr_path/d_slit))',
    y_fringe: 'dr_path*L_screen/d_slit',
  },
  form: 'Δr = d*sinθ ≈ d*y / L',
  math_form: 'sine|正弦',
  world: W,
  note: 'sin 式是精确的；y/L 式用了 tanθ ≈ sinθ（θ 小）。\nθ 不小的时候两个式子会分叉 —— 分叉就是近似失效的信号。',
  def: null,
});

put('phys_thin_film|薄膜干涉光程差', {
  up: ['thin_film_interference|薄膜干涉', 'path_difference|光程差'],
  kind: '法则',
  symbols: { dr_path: 'dr_path', nref: 'nref', d_film: 'd_film', lambda: 'lambda' },
  assume: ['nref > 1'],
  calc: {
    /* 两种：计一次半波损失（肥皂膜反射）、不计（如膜两侧折射率介于中间时两次损失抵消）。
       哪个对取决于题面 —— 不是引擎能判的，所以两个出口都留，调用方选。 */
    dr_path: ['2*nref*d_film + lambda/2', '2*nref*d_film'],
    d_film: ['(dr_path - lambda/2)/(2*nref)', 'dr_path/(2*nref)'],
  },
  form: 'Δr = 2*n*d + λ/2   （一次半波损失）',
  math_form: 'linear_function|一次函数',
  world: W,
  note: '垂直入射。nref 是膜相对周围介质的折射率。\n半波损失次数：光疏→光密有、光密→光疏无。肥皂膜（空气/膜/空气）只有上表面那一次，所以 +λ/2。\n这个 λ/2 是最容易漏的一项 —— 漏了明暗纹正好反过来。',
  def: null,
});

put('phys_ar_coating|增透膜最小厚度', {
  up: ['ar_coating|增透膜', 'thin_film_interference|薄膜干涉'],
  kind: '法则',
  symbols: { d_film: 'd_film', lambda: 'lambda', nref: 'nref' },
  assume: ['nref > 1'],
  calc: {
    d_film: 'lambda/(4*nref)',
    lambda: '4*nref*d_film',
    nref: 'lambda/(4*d_film)',
  },
  form: 'd = λ / (4n)   （最小厚度，k=0）',
  math_form: 'inverse_proportion|反比',
  world: W,
  note: '让反射光相消的条件是 2nd = (2k+1)λ/2，取 k=0 得最小厚度 λ/(4n)。\n注意 n 是膜的折射率，不是玻璃的。',
  def: null,
});

db.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(db, null, 2));
console.log('义原总数：', db.count);

/* ══════════ 验证 ══════════ */
import { setSememes, calcPhys } from './school_phys.js';
setSememes(E);

let pass = 0, fail = 0;
const t = (name, bind, want, tol = 1e-9) => {
  const r = calcPhys(name, bind);
  if (!r.ok) { console.log(`  ✗ ${name} ${JSON.stringify(bind)} → ${r.reason}`); fail++; return; }
  const ok = Math.abs(r.value - want) <= Math.abs(want) * tol + 1e-30;
  console.log(`  ${ok ? '✓' : '✗'} ${name} ${JSON.stringify(bind)} → ${r.value}${ok ? '' : `  期望 ${want}`}`);
  ok ? pass++ : fail++;
};
const tf = (name, bind, kw) => {
  const r = calcPhys(name, bind);
  const ok = !r.ok && String(r.reason).includes(kw);
  console.log(`  ${ok ? '✓' : '✗'} ${name} ${JSON.stringify(bind)} 应被前提挡住 → ${r.ok ? r.value : r.reason}`);
  ok ? pass++ : fail++;
};

console.log('\n一、双缝条纹间距 Δy = Lλ/d');
t('phys_fringe_spacing', { L_screen: 1, lambda: 5e-7, d_slit: 0.5e-3 }, 1e-3);
t('phys_fringe_spacing', { dy_fringe: 1e-3, lambda: 5e-7, d_slit: 0.5e-3 }, 1);      // 反求屏距
t('phys_fringe_spacing', { dy_fringe: 1e-3, L_screen: 1, d_slit: 0.5e-3 }, 5e-7);     // 反求波长
t('phys_fringe_spacing', { dy_fringe: 1e-3, L_screen: 1, lambda: 5e-7 }, 0.5e-3);     // 反求缝距
tf('phys_fringe_spacing', { L_screen: 1e-4, lambda: 5e-7, d_slit: 1e-3 }, '前提不成立'); // 缝距 > 屏距

console.log('\n二、明暗纹条件');
t('phys_constructive', { k_order: 2, lambda: 5e-7 }, 1e-6);
t('phys_destructive', { k_order: 1, lambda: 5e-7 }, 7.5e-7);   // (2*1+1)*λ/2
t('phys_constructive', { dr_path: 1e-6, lambda: 5e-7 }, 2);    // 反求级数

console.log('\n三、光程差的两个入口（sin 式 / y-L 式）');
t('phys_path_difference', { d_slit: 1e-3, theta_diff: 30 }, 5e-4);
t('phys_path_difference', { d_slit: 1e-3, y_fringe: 0.5, L_screen: 1 }, 5e-4);
t('phys_path_difference', { dr_path: 5e-4, d_slit: 1e-3 }, 30);      // 反求角度

console.log('\n四、薄膜干涉');
t('phys_thin_film', { nref: 1.33, d_film: 1e-7, lambda: 5e-7 }, 2 * 1.33 * 1e-7 + 2.5e-7);
t('phys_ar_coating', { lambda: 5e-7, nref: 1.5 }, 5e-7 / 6);
tf('phys_ar_coating', { lambda: 5e-7, nref: 0.8 }, '前提不成立');

console.log(`\n通过 ${pass} / 失败 ${fail}`);
process.exit(fail ? 1 : 0);
