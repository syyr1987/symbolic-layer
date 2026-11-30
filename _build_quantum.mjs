/* ═══════════════════════════════════════════════════════════════
   光量子（选必三 第四章）

   为什么排在几何光学后面：
     几何光学是「光是什么形状走的」，光量子是「光是什么」。
     前者纯代数、无近似、答案唯一；后者公式也明确，但要先接受一个假设 ——
     光的能量是一份一份的（hν）。这个假设没法在义原里证明，只能声明。
     所以这一批的 note 里必须写清「这是个假设」，不能写成「这是个公式」。

   ── 符号冲突（延续 R-P55①）──
     课本 h（普朗克）  → hp        （h 已是高度）
     课本 e（电子电荷）→ qe        （e 是自然对数底，R-P42 踩过）
     课本 E（光子能量）→ E_ph      （E 已是电动势、场强、能量）
     课本 Ek（最大初动能）→ Ekmax  （Ek 已是 ½mv²，且这里是「最大」初动能）
     课本 ν（频率）    → freq      （统一走 freq，题面的 ν 抽成 nu 后由 alias 映射）
     课本 W0（逸出功） → W0        （课本本来就写 W0，不冲突）
     课本 Uc（遏止电压）→ Uc       （U 已是电势差，加 c 区分）
     课本 p（动量）    → p         （复用 phys_momentum）

   ── 两条光子能量法则，不是一个 ──
     E = hν 和 E = hc/λ 是同一个量的两种入口，但 calc 里一个符号只能有一个出口。
     写成一条的话，题面给 λ 求 E 就断链（E 的式子要 freq，freq 没有）。
     所以拆两条：一条从 ν 进，一条从 λ 进。这不是重复，是两条不同的路。
   ═══════════════════════════════════════════════════════════════ */
import fs from 'fs';

const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = j.entries;

let n = 0;
const put = (k, v) => { E[k] = v; n++; };

/* ── 概念义原 ── */

put('light_quantum|光量子', {
  zh: '光量子', en: 'light quantum',
  up: ['optical_phenomenon|光学现象'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:quantum',
  layer: 'entity',
  note: '光不仅是一种波，它的能量还是一份一份的，每一份叫一个光量子（光子）。\n\n这是**假设**，不是推导出来的结论。普朗克为了解释黑体辐射先提出「能量量子化」，爱因斯坦再把它用到光上解释光电效应。义原层没法证明这个假设，只能声明 —— 所以它下面的法则都必须带「前提是这份能量整份被吸收」。\n\n它和几何光学是同一个物理对象的两面：几何光学管「光往哪走」（波长远小于尺度），光量子管「光有多少能量」（波长对应一份多大）。两者不冲突，但适用域不同 —— 几何光学题里不需要 h，光量子题里不需要折射。',
  context: { cue: ['光子', '光量子', '一份一份', '能量子', '量子化'], note: '物理关系。' },
});

put('photon|光子', {
  zh: '光子', en: 'photon',
  up: ['light_quantum|光量子'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:quantum',
  layer: 'entity',
  note: '光量子的具体个体。它有两个量：能量 E = hν、动量 p = h/λ。\n\n注意「光子的动量」和「实物粒子的动量」是同一个符号 p、同一个关系 λ = h/p —— 这不是巧合，德布罗意正是把这个关系从光子推广到实物粒子。所以义原层只需要一条 phys_de_broglie，不需要为光子单独建一条。\n\n光子静质量为零，所以它没有「½mv²」这种动能表达式 —— 光子的能量只能走 hν。这一点必须记住：拿 phys_kinetic_energy 算光子动能会得到 0（m=0）。',
  context: { cue: ['光子', '光子的能量', '光子动量'], note: '物理关系。' },
});

put('photoelectric_effect|光电效应', {
  zh: '光电效应', en: 'photoelectric effect',
  up: ['light_quantum|光量子'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:quantum',
  layer: 'entity',
  note: '光照射金属表面，电子吸收光子能量后逸出。\n\n四个实验规律，每条都只能用「一份一份」解释，用波动说解释不了：\n  · 存在截止频率 —— 频率低于它，再强的光也不出电子（波动说预测「能量积累够了就出」）\n  · 最大初动能随频率线性增大，与光强无关（波动说预测「光越强动能越大」）\n  · 光电流强度与光强成正比（这条波动说也能解释）\n  · 响应时间极短（<10⁻⁹s），不需要积累能量\n\n所以这个义原的价值不是「有光电效应这回事」，是**它把波动说排除了**。题面出现「无论光多强都不产生光电子」这类描述时，它指向的是截止频率，不是光强。',
  context: { cue: ['光电效应', '光电子', '逸出功', '遏止电压', '截止频率', '饱和电流', '光电流'], note: '物理关系。' },
});

put('work_function|逸出功', {
  zh: '逸出功', en: 'work function',
  up: ['photoelectric_effect|光电效应'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:quantum',
  layer: 'entity',
  note: '电子从金属表面逸出所需的最小能量 W0。它是金属的固有属性，不同金属不同。\n\n「最小」两个字是关键：金属内部电子能量有高有低，表面那些能量最高的电子逸出时只需要 W0，所以对应的是**最大**初动能 Ekmax = hν − W0。\n\n这就是为什么光电效应方程里是 Ekmax 不是 Ek —— 方程算的是「跑得最快那个电子」的动能，不是所有电子的。写成 Ek 会让「最大初动能」和「某个电子的动能」混成一个量。',
  context: { cue: ['逸出功', '逸出功为', 'W0'], note: '物理关系。' },
});

put('matter_wave|物质波', {
  zh: '物质波', en: 'matter wave',
  up: ['light_quantum|光量子'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:quantum',
  layer: 'entity',
  note: '德布罗意假设：实物粒子也有波动性，波长 λ = h/p。\n\n这是把光子的关系 λ = h/p 反向推广到实物粒子 —— 光子有动量有波长，那电子、质子、甚至宏观物体是不是也有？德布罗意的回答是「都有」，波长由动量决定。\n\n宏观物体波长小到测不出（1kg 物体 1m/s，λ ≈ 6.6×10⁻³⁴ m），所以日常看不到波动性。电子被 100V 加速后 λ ≈ 1.2×10⁻¹⁰ m，和原子间距同量级 —— 所以电子衍射能观察到。这个数量级对比是物质波这一节的核心，不是公式本身。',
  context: { cue: ['德布罗意', '物质波', '德布罗意波', '电子衍射'], note: '物理关系。' },
});

/* ── 法则 ── */

put('phys_photon_energy|光子能量', {
  zh: '光子能量', en: 'photon energy',
  up: ['photon|光子'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { E_ph: 'E_ph', hp: 'hp', freq: 'freq' },
  calc: { E_ph: 'hp*freq', freq: 'E_ph/hp', hp: 'E_ph/freq' },
  form: 'E = h*ν',
  math_form: 'direct_proportion|正比',
  world: 'science:physics:quantum',
  note: 'E = hν。能量和频率成正比 —— 这是光量子假设的全部内容。\n\n符号：hp 是普朗克常量（h 已被高度占用），freq 是频率（题面的 ν 抽成 nu 后由 alias 映射过来）。\n\n为什么不是 E = hc/λ 那一条：calc 里一个符号只能有一个出口。这条走 ν，波长那条单独建（phys_photon_energy_wavelength）。两条不是重复 —— 题面给频率走这条，给波长走那条，都给了任一条都能算。\n\n【不要用 phys_kinetic_energy 算光子动能】光子静质量为零，½mv² 会得 0。光子的能量只有 hν 这一个来源。',
  def: null,
});

put('phys_photon_energy_wavelength|光子能量(波长式)', {
  zh: '光子能量（波长式）', en: 'photon energy from wavelength',
  up: ['photon|光子', 'wave_speed|波速'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { E_ph: 'E_ph', hp: 'hp', c: 'c', lambda: 'lambda' },
  calc: { E_ph: 'hp*c/lambda', lambda: 'hp*c/E_ph' },
  form: 'E = h*c/λ',
  math_form: 'inverse_proportion|反比',
  world: 'science:physics:quantum',
  note: 'E = hc/λ。由 E = hν 和 c = λν 联立得到，不是新公式。\n\n为什么要单独建一条：E 在 phys_photon_energy 里的出口是 hp*freq，题面只给波长时 freq 未知，那条链走不通。这条的 E 出口是 hp*c/lambda，直接吃波长。\n\nc 在这里是真空光速。如果光在介质中，要用 v = c/n，那时频率不变、波长变短 —— 但光电效应用的是真空中的关系（金属表面在空气里，n≈1）。\n\n注意 λ 的单位：题面常写 400nm，抽参时已换算成 4e-7 m（LEN_SCALE）。不换算的话算出的能量会小 10⁹ 倍。',
  def: null,
});

put('phys_photoelectric|光电效应方程', {
  zh: '光电效应方程', en: 'photoelectric equation',
  up: ['photoelectric_effect|光电效应', 'work_function|逸出功'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { Ekmax: 'Ekmax', hp: 'hp', freq: 'freq', W0: 'W0' },
  calc: {
    Ekmax: 'hp*freq - W0',
    W0: 'hp*freq - Ekmax',
    freq: '(Ekmax + W0)/hp',
  },
  form: 'Ekmax = h*ν - W0',
  math_form: 'linear_function|一次函数',
  world: 'science:physics:quantum',
  note: 'Ekmax = hν − W0：光子能量减去逸出功，剩下的全变成电子的最大初动能。\n\n为什么是 Ekmax 不是 Ek：金属里电子能量有分布，表面能量最高的那些只需要 W0 就能逸出，所以算出来的是「跑得最快的电子」的动能。写成 Ek 会和 phys_kinetic_energy 的 Ek（½mv²）混成一个量 —— 那是同一个符号两个意思，R-P42 的坑。\n\n【光子能量不够就一个电子也出不来】hν < W0 时 Ekmax 为负。物理上这意味着不发生光电效应，但式子照样能算出负数，ok:true。这个前提要靠 photoelectric_effect 义原的截止频率约束，不在这条法则里 —— 和全反射「密→疏」是同一类：公式只给数值关系，前提在义原。',
  def: null,
});

put('phys_cutoff_frequency|截止频率', {
  zh: '截止频率', en: 'cutoff frequency',
  up: ['photoelectric_effect|光电效应', 'work_function|逸出功'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { nu_c: 'nu_c', W0: 'W0', hp: 'hp' },
  calc: { nu_c: 'W0/hp', W0: 'hp*nu_c', hp: 'W0/nu_c' },
  form: 'νc = W0 / h',
  math_form: 'direct_proportion|正比',
  world: 'science:physics:quantum',
  note: 'νc = W0/h：能让电子逸出的最低频率。它是光电效应方程的 Ekmax = 0 特例。\n\n这条是**判据**不是**计算**：题面问「能否发生光电效应」，比较的是 ν 和 νc（或 λ 和对应波长），不是算出一个数就完事。\n\n为什么这条重要：它是波动说被排除的直接证据。波动说认为光强够大、照射够久总能积累出足够能量，那么就不该有截止频率。实测有，而且只跟频率有关 —— 所以光的能量必须是一份一份的，一份不够就是不够，光再强只是份数多。',
  def: null,
});

put('phys_stopping_voltage|遏止电压', {
  zh: '遏止电压', en: 'stopping voltage',
  up: ['photoelectric_effect|光电效应'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { Uc: 'Uc', Ekmax: 'Ekmax', qe: 'qe' },
  calc: { Uc: 'Ekmax/qe', Ekmax: 'qe*Uc', qe: 'Ekmax/Uc' },
  form: 'e*Uc = Ekmax',
  math_form: 'direct_proportion|正比',
  world: 'science:physics:quantum',
  note: 'eUc = Ekmax：加反向电压，让最快的电子也刚好到不了阳极，这个电压就是遏止电压。\n\n符号 qe 是电子电荷量（e 是自然对数底，R-P42 踩过 —— 写成 e 会被当 2.718 算）。Uc 用 Uc 不用 U：U 已是电势差。\n\n这条把「能量」翻译成「电压」，是实验测量的桥梁 —— 光电效应的 Ekmax 不能直接测，但遏止电压能测。所以课本实验里画的是 Uc–ν 图：斜率 h/e、截距 −W0/e。\n\n【Uc 与光强无关】这是实验规律，不是这条公式推出来的。公式里没有光强，看起来显然，但波动说会预测「光越强 Uc 越大」，实测不变 —— 所以这是光量子假设的证据之一。',
  def: null,
});

put('phys_de_broglie|德布罗意波长', {
  zh: '德布罗意波长', en: 'de Broglie wavelength',
  up: ['matter_wave|物质波', 'photon|光子'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { lambda: 'lambda', hp: 'hp', p: 'p' },
  calc: { lambda: 'hp/p', p: 'hp/lambda', hp: 'lambda*p' },
  form: 'λ = h / p',
  math_form: 'inverse_proportion|反比',
  world: 'science:physics:quantum',
  note: 'λ = h/p：动量越大，波长越短。\n\n这一条同时管两件事，所以 up 同时挂 matter_wave 和 photon：\n  · 光子：p = h/λ，光子动量和波长反比\n  · 实物粒子：德布罗意假设同样的关系成立\n这不是把两个东西塞进一条，是它们本来就是一个关系 —— 德布罗意的工作正是「把光子的关系推广到实物粒子」。按同族禁留特例的原则，建一条就够。\n\np 复用 phys_momentum 的符号（p = mv）。所以链条可以是：\n  m、v → p（phys_momentum）→ λ（这条）\n这条链是物质波题的标准解法，BFS 能自己连起来。\n\n数量级检查：宏观物体 λ 小到 10⁻³⁴ m，测不出；电子 100V 加速后 λ ≈ 1.2×10⁻¹⁰ m，和原子间距同量级，所以能衍射。算出宏观物体有可测波长一定是符号串了。',
  def: null,
});

j.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`写入 ${n} 处；总数 ${j.count}`);

/* ── 验证 ── */
import('./school_phys.js').then((M) => {
  M.setSememes(E);
  const t = (name, bind, want, tol = 1e-6) => {
    const r = M.calcPhys(name, bind);
    const got = r.ok ? r.value : 'FAIL:' + (r.reason || r.missing);
    const okk = r.ok && (want === undefined || Math.abs(r.value - want) <= tol * Math.max(1, Math.abs(want)));
    console.log(` ${okk ? '✓' : '✗'} ${name}(${JSON.stringify(bind)}) → ${got}${want !== undefined ? `  (期望 ${want})` : ''}`);
  };

  const h = 6.63e-34, c = 3e8, qe = 1.6e-19;

  console.log('── 光子能量（频率式）──');
  t('phys_photon_energy', { hp: h, freq: 5e14 }, 3.315e-19);
  t('phys_photon_energy', { E_ph: 3.315e-19, hp: h }, 5e14);
  t('phys_photon_energy', { E_ph: 3.315e-19, freq: 5e14 }, h);

  console.log('── 光子能量（波长式）──');
  // λ=400nm → E = 6.63e-34*3e8/4e-7 = 4.9725e-19
  t('phys_photon_energy_wavelength', { hp: h, c, lambda: 4e-7 }, 4.9725e-19);
  t('phys_photon_energy_wavelength', { E_ph: 4.9725e-19, hp: h, c }, 4e-7);

  console.log('── 光电效应方程 ──');
  // Ekmax = 3.315e-19 - 2e-19 = 1.315e-19
  t('phys_photoelectric', { hp: h, freq: 5e14, W0: 2e-19 }, 1.315e-19);
  t('phys_photoelectric', { hp: h, freq: 5e14, Ekmax: 1.315e-19 }, 2e-19);

  console.log('── 截止频率 ──');
  // νc = 2e-19/6.63e-34 = 3.016591...e14
  t('phys_cutoff_frequency', { W0: 2e-19, hp: h }, 2e-19 / 6.63e-34);

  console.log('── 遏止电压 ──');
  // Uc = 1.315e-19/1.6e-19 = 0.821875
  t('phys_stopping_voltage', { Ekmax: 1.315e-19, qe }, 0.821875);
  t('phys_stopping_voltage', { Uc: 0.821875, qe }, 1.315e-19);

  console.log('── 德布罗意 ──');
  // 电子 m=9.11e-31, v=1e7 → p=9.11e-24 → λ=7.2777e-11
  t('phys_de_broglie', { hp: h, p: 9.11e-31 * 1e7 }, h / (9.11e-31 * 1e7));
  t('phys_de_broglie', { hp: h, lambda: h / (9.11e-31 * 1e7) }, 9.11e-31 * 1e7);

  console.log('── 负值检查：hν < W0 时会算出负动能 ──');
  const neg = M.calcPhys('phys_photoelectric', { hp: h, freq: 1e14, W0: 2e-19 });
  console.log('   ν=1e14（低于截止频率）→', neg.ok ? `${neg.value}（负值，物理上不发生光电效应）` : neg.reason);
});
