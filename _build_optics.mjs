/* ═══════════════════════════════════════════════════════════════
   光学第一批：几何光学（折射 / 折射率 / 全反射）

   为什么先做几何光学：
     它是光学里唯一「纯代数、不涉及近似、答案唯一」的一块。
     干涉衍射有「近似条件」（缝远小于屏距），光电效应涉及量子假设 ——
     那些要先想清楚怎么表达前提，几何光学不用，直接能算。
     先把能算的打通，再看不能算的缺什么。

   ── 符号冲突（这是光学最贵的一课）──
   先查了引擎里符号的占用情况，五个课本符号全撞：

     课本  n（折射率）  → n 已是匝数（法拉第/峰值电动势）、元件个数（R-P52 刚用 n=2）
     课本  h（普朗克）  → h 已是高度（重力势能、液体压强）
     课本  d（双缝间距）→ d 已是力臂、沿场方向距离
     课本  L（缝屏距离）→ L 已是摆长、导线长度、自感长度
     课本  c（光速）    → c 是数学域的 cot 系数（world 不同，物理域没占）

   按 R-P42 的规矩：撞了就换名，并把「为什么不用课本符号」写进 note。
   这不是洁癖 —— R-P42 那次 `e` 撞自然对数底，算出 -10.6（应 -3.4）而 ok:true，
   一路错到底才发现。光学的 n/h/d/L 全是「同题可能共存」的量，
   不换名就是等着静默串号。

   换名表：
     n      → nref      （refractive index）
     h      → hp        （Planck）
     d      → d_slit    （双缝间距）
     L      → L_screen  （缝到屏）
     c      → c         （保留，物理域独占；数学域那个 world 不同）
     i / r  → i_ang / r_ang  （i 撞电流、r 撞半径）
     C      → C_ang     （C 撞电容）
     W0     → W0        （课本本来就写 W0，不冲突）
     lambda → lambda    （复用 phys_wave_speed）
     freq   → freq      （复用 phys_wave_speed）
   ═══════════════════════════════════════════════════════════════ */
import fs from 'fs';

const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = j.entries;

let n = 0;
const put = (k, v) => { E[k] = v; n++; };

/* ── 概念义原 ── */

put('geometric_optics|几何光学', {
  zh: '几何光学', en: 'geometric optics',
  up: ['optical_phenomenon|光学现象'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:optics',
  layer: 'entity',
  note: '用「光线」这个模型处理光的传播：直线传播、反射、折射、全反射。\n\n它成立的前提是波长远小于障碍物尺度 —— 这时衍射可以忽略，光才「走直线」。这个前提在高中题里默认满足，所以几何光学这一支不需要额外声明。一旦题面把缝宽做到波长量级（单缝衍射），几何光学就失效了，那时要用波动光学。\n\n和波动光学分开建，是因为它们的适用域互斥：几何光学假设「无衍射」，波动光学研究的恰恰是衍射本身。把两者塞进一个义原，BFS 会拿折射定律去算干涉条纹。',
  context: { cue: ['光线', '光路', '折射', '反射', '全反射', '透镜'], note: '物理关系。' },
});

put('refraction|折射', {
  zh: '折射', en: 'refraction',
  up: ['geometric_optics|几何光学'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:optics',
  layer: 'entity',
  note: '光从一种介质斜射入另一种介质时传播方向改变。方向改变的原因是两种介质里光速不同 —— 这是折射的物理根，不是「角度有个公式」。\n\n所以折射定律（角度关系）和折射率定义（光速比）必须成对存在：只有角度公式的话，n 是个凭空来的数；只有光速定义的话，题面给的入射角折射角用不上。',
  context: { cue: ['折射', '斜射', '射入', '进入水中', '进入玻璃'], note: '物理关系。' },
});

put('refractive_index|折射率', {
  zh: '折射率', en: 'refractive index',
  up: ['refraction|折射'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:optics',
  layer: 'entity',
  note: 'n = c/v，也等于 sin i / sin r。两个定义等价，因为光速变化正是角度变化的原因。\n\n符号用 nref 不用 n：引擎里 n 已经是匝数（法拉第定律、峰值电动势）和元件个数（n 个相同电阻串联，R-P52 刚用 n=2）。同题不换名就会静默串号，参见 R-P42。\n\nn 恒大于 1（真空为 1）。小于 1 说明算错了 —— 不是「另一种介质」，是符号串了或者角度代反了（入射角折射角互换）。',
  context: { cue: ['折射率', '绝对折射率', 'n='], note: '物理关系。' },
});

put('total_reflection|全反射', {
  zh: '全反射', en: 'total internal reflection',
  up: ['geometric_optics|几何光学', 'refraction|折射'],
  up_src: 'manual', src: 'manual',
  world: 'science:physics:optics',
  layer: 'entity',
  note: '光从光密介质射向光疏介质、且入射角大于等于临界角时，折射光完全消失。\n\n两个条件缺一不可：\n  · 方向必须是「密 → 疏」。反过来（疏 → 密）任何角度都有折射光，不存在全反射。\n  · 角度必须够大。临界角 sinC = 1/n，n 越大 C 越小，越容易全反射 —— 这就是钻石（n≈2.42，C≈24.4°）比玻璃（n≈1.5，C≈41.8°）闪的原因。\n\n只写 sinC = 1/n 是不够的：它只给了角度条件。方向条件要靠义原的适用域约束，否则「光从空气射入水中，求临界角」这种题会被算出 41.8° —— 数学上对，物理上不存在。',
  context: { cue: ['全反射', '临界角', '光密', '光疏', '恰好发生全反射'], note: '物理关系。' },
});

/* ── 法则 ── */

put('phys_refraction_law|折射定律', {
  zh: '折射定律', en: "Snell's law",
  up: ['refraction|折射', 'refractive_index|折射率'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { nref: 'nref', i_ang: 'i_ang', r_ang: 'r_ang' },
  calc: {
    nref: 'sin(rad(i_ang))/sin(rad(r_ang))',
    i_ang: 'deg(asin(nref*sin(rad(r_ang))))',
    r_ang: 'deg(asin(sin(rad(i_ang))/nref))',
  },
  form: 'n = sin i / sin r',
  math_form: 'sine|正弦',
  world: 'science:physics:optics',
  note: 'n = sin i / sin r，i 是入射角、r 是折射角，都相对法线量。\n\n符号换名：i 撞电流、r 撞半径，所以用 i_ang / r_ang。角度单位是度 —— 引擎的 sin/cos 吃弧度，所以式子外面套 rad()、结果外面套 deg()。不套的话 30° 会被当成 30 弧度算，得一个荒谬但有限的值，ok:true 一路错到底（R-P42 同类坑）。\n\n反向求角用 asin：r = asin(n·sin i)。这里没有 ± 分支 —— 高中题都是「从疏到密」或「从密到疏」的单一方向，不涉及全反射时的多解。真要做全反射临界判定，走 phys_total_reflection。',
  def: null,
});

put('phys_refractive_index|折射率与光速', {
  zh: '折射率与光速', en: 'refractive index and speed of light',
  up: ['refractive_index|折射率', 'wave_speed|波速'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { nref: 'nref', c: 'c', v: 'v' },
  calc: { nref: 'c/v', c: 'nref*v', v: 'c/nref' },
  form: 'n = c / v',
  math_form: 'inverse_proportion|反比',
  world: 'science:physics:optics',
  note: 'n = c/v：光在介质中的速度是真空中光速的 1/n。\n\n这条是折射定律的物理根。为什么光进入介质会偏折？因为速度变了，波前在界面上的推进不同步。角度关系是现象，速度比是原因。\n\nc 保留课本符号：数学域 trig_cot_quotient 等用了 c 当 cot 系数，但那些法则的 world 是 science:math，和这里 science:physics:optics 不在一道题里。物理域 c 是空着的，没必要为跨域冲突改名。\n\n注意 nref 恒 ≥ 1，所以 v ≤ c。算出 v > c 一定是符号串了。',
  def: null,
});

put('phys_total_reflection|全反射临界角', {
  zh: '全反射临界角', en: 'critical angle for total internal reflection',
  up: ['total_reflection|全反射', 'refractive_index|折射率'],
  up_src: 'manual', src: 'manual', kind: '法则',
  symbols: { nref: 'nref', C_ang: 'C_ang' },
  calc: { C_ang: 'deg(asin(1/nref))', nref: '1/sin(rad(C_ang))' },
  form: 'sin C = 1 / n',
  math_form: 'sine|正弦',
  world: 'science:physics:optics',
  note: 'sin C = 1/n，C 是临界角。n 越大 C 越小。\n\n为什么是 1/n：临界角处折射角恰好 90°，sin 90° = 1，代进折射定律 n = sin C / sin 90° 就得到。所以这条不是新公式，是折射定律在 r = 90° 时的特例 —— 记住这一点，就不会把它和折射定律当成两条要分别记的东西。\n\nC_ang 用 C_ang 不用 C：C 撞电容。\n\n【这条只给角度，不给方向条件】「光密射向光疏」这个前提不在公式里 —— 公式对任何 n 都能算出数，但光从疏到密时不存在全反射。判方向靠 total_reflection 义原的语境，不靠这条法则。所以 BFS 单靠这条算出 C 是正常的，它算的是「如果发生全反射，临界角多大」，不是「一定会发生」。',
  def: null,
});

j.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`写入 ${n} 处；总数 ${j.count}`);

/* ── 验证 ── */
import('./school_phys.js').then(async (M) => {
  M.setSememes(E);
  const t = (name, bind, want) => {
    const r = M.calcPhys(name, bind);
    const got = r.ok ? r.value : 'FAIL:' + (r.reason || r.missing);
    const okk = r.ok && (want === undefined || Math.abs(r.value - want) < 1e-6);
    console.log(` ${okk ? '✓' : '✗'} ${name}(${JSON.stringify(bind)}) → ${got}${want !== undefined ? `  (期望 ${want})` : ''}`);
  };
  console.log('── 折射定律 ──');
  // n = 1.5，入射 30° → sin r = sin30/1.5 = 0.3333 → r = 19.4712°
  t('phys_refraction_law', { nref: 1.5, i_ang: 30 }, undefined);
  t('phys_refraction_law', { i_ang: 30, r_ang: 19.471220634490695 }, 1.5);
  t('phys_refraction_law', { nref: 1.5, i_ang: 30 }, 19.471220634490695);
  t('phys_refraction_law', { nref: 1.5, r_ang: 19.471220634490695 }, 30);

  console.log('── 折射率与光速 ──');
  t('phys_refractive_index', { nref: 1.5, c: 3e8 }, 2e8);
  t('phys_refractive_index', { c: 3e8, v: 2e8 }, 1.5);
  t('phys_refractive_index', { nref: 1.5, v: 2e8 }, 3e8);

  console.log('── 全反射临界角 ──');
  // asin(1/1.5) = 41.8103°
  t('phys_total_reflection', { nref: 1.5 }, 41.810314895778596);
  t('phys_total_reflection', { nref: 2.42 }, 24.407468917986588);
  t('phys_total_reflection', { C_ang: 41.810314895778596 }, 1.5);

  console.log('── 反向验证：角度单位套错会怎样 ──');
  const bad = M.calcPhys('phys_refraction_law', { nref: 1.5, i_ang: 30 });
  console.log('   正常（deg/rad 套对）:', bad.ok ? bad.value : bad.reason);
});
