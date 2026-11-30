/**
 * 把光子能量合并成一条，并给两条法则补上可判的前提（assume）。
 *
 * 一、为什么合并
 *   E = hν 和 E = hc/λ 是同一个量的两个入口，不是两条知识。
 *   我上一轮拆成两条，理由是「calc 的 key 是求谁，E_ph 只能挂一个式子」——
 *   那是实现的限制，不是语义的边界。把实现限制当语义事实，就把一条知识
 *   劈成了两条，读的人得自己记住它们等价。主人一句话点破了这个错。
 *
 *   现在 calc 的值支持数组，一个出口挂多个等价写法，挑能算的那个。
 *   于是它回到一条法则：光子能量。入口有几个不影响它是几个东西。
 *
 * 二、为什么补 assume
 *   assume 机制早就在（23 条数学法则在用），物理一条没用过。
 *   两个「算得出但物理上不存在」的缺口，本质是同一件事：
 *   前提只写在 note 里 —— 写给人看，机器看不见。
 *
 *   ① 全反射：sin C = 1/n 的 n 必须是「入射侧相对出射侧」的折射率比。
 *      光疏射向光密（n_in < n_out）时这个角根本不存在。
 *   ② 光电效应：hν < W0 时没有光电子，方程给出负的「最大初动能」。
 *
 *   前提按出口裁（{expr, for}）：光电效应的阈值只对「求 Ekmax」有意义，
 *   求 W0 时 W0 是待求量，前提里含它，判不了。
 */
import fs from 'node:fs';

const P = 'core/sememes.json';
const db = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = db.entries;

const put = (key, val) => { E[key] = val; };
const has = k => k in E;

/* ══════════ 一、合并光子能量 ══════════ */
const OLD_WL = 'phys_photon_energy_wavelength|光子能量(波长式)';
if (has(OLD_WL)) {
  delete E[OLD_WL];
  console.log('删掉重复的「光子能量(波长式)」');
}

put('phys_photon_energy|光子能量', {
  up: ['photon|光子'],
  kind: '法则',
  symbols: { E_ph: 'E_ph', hp: 'hp', freq: 'freq', c: 'c', lambda: 'lambda' },
  calc: {
    /* 同一个量的两个入口：题面给频率走第一条，给波长走第二条。
       两条都不需要额外前提 —— 频率和波长都是正的，能量也就是正的。 */
    E_ph: ['hp*freq', 'hp*c/lambda'],
    freq: 'E_ph/hp',
    lambda: 'hp*c/E_ph',
    hp: ['E_ph/freq', 'lambda*E_ph/c'],
  },
  form: 'E = h*ν = h*c/λ',
  math_form: 'direct_proportion|正比',
  world: 'science:physics:quantum',
  note: '两条写法说的是同一个量。给频率用 hν，给波长用 hc/λ —— 不是两条法则。',
  def: null,
});

/* ══════════ 二、全反射加前提 ══════════ */
put('phys_total_reflection|全反射临界角', {
  up: ['total_reflection|全反射', 'refractive_index|折射率'],
  kind: '法则',
  symbols: { nref: 'nref', C_ang: 'C_ang' },
  /* nref 是「入射侧相对出射侧」的折射率比 n_in / n_out。
     光密射向光疏才有临界角 —— 反过来 sin C = n_out/n_in > 1，无解。
     这不是数值精度问题，是那个角在物理上不存在。 */
  assume: ['nref > 1'],
  calc: { C_ang: 'deg(asin(1/nref))', nref: '1/sin(rad(C_ang))' },
  form: 'sin C = 1 / n   （n = n_入射 / n_出射，且 n > 1）',
  math_form: 'sine|正弦',
  world: 'science:physics:optics',
  note: 'nref 必须是入射侧对出射侧的折射率比。光疏射向光密时没有临界角，assume 会挡住。',
  def: null,
});

/* ══════════ 三、光电效应加前提（按出口） ══════════ */
put('phys_photoelectric|光电效应方程', {
  up: ['photoelectric_effect|光电效应', 'work_function|逸出功'],
  kind: '法则',
  symbols: { Ekmax: 'Ekmax', hp: 'hp', freq: 'freq', W0: 'W0' },
  /* 阈值前提只对「求最大初动能」有意义。
     求 W0 时 W0 是待求量，前提里含它 —— 判断不了，也不该判断：
     给了 ν 和 Ekmax 就能定 W0，Ekmax ≥ 0 是必然的，不需要额外条件。 */
  assume: [{ expr: 'hp*freq - W0 >= 0', for: ['Ekmax'] }],
  calc: {
    Ekmax: 'hp*freq - W0',
    W0: 'hp*freq - Ekmax',
    freq: '(Ekmax + W0)/hp',
  },
  form: 'Ekmax = h*ν - W0   （要求 h*ν >= W0）',
  math_form: 'linear_function|一次函数',
  world: 'science:physics:quantum',
  note: 'hν < W0 时没有光电子。不加前提会算出负的「最大初动能」，看着像个正常数。',
  def: null,
});

db.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(db, null, 2));
console.log('义原总数：', db.count);

/* ══════════ 验证 ══════════ */
import { setSememes, calcPhys } from './school_phys.js';
setSememes(E);

let pass = 0, fail = 0;
const t = (name, bind, want, tol = 1e-6) => {
  const r = calcPhys(name, bind);
  if (!r.ok) { console.log(`  ✗ ${name} ${JSON.stringify(bind)} → 失败：${r.reason}`); fail++; return; }
  const ok = Math.abs(r.value - want) <= Math.abs(want) * tol + 1e-30;
  console.log(`  ${ok ? '✓' : '✗'} ${name} ${JSON.stringify(bind)} → ${r.value}${ok ? '' : ` 期望 ${want}`}`);
  ok ? pass++ : fail++;
};
const tf = (name, bind, kw) => {
  const r = calcPhys(name, bind);
  const ok = !r.ok && String(r.reason).includes(kw);
  console.log(`  ${ok ? '✓' : '✗'} ${name} ${JSON.stringify(bind)} 应被前提挡住 → ${r.ok ? '算出 ' + r.value : r.reason}`);
  ok ? pass++ : fail++;
};

const H = 6.63e-34, C = 3e8;
console.log('\n一、光子能量一条法则、两个入口');
t('phys_photon_energy', { hp: H, freq: 5e14 }, H * 5e14);          // 给频率
t('phys_photon_energy', { hp: H, c: C, lambda: 4e-7 }, H * C / 4e-7); // 给波长
t('phys_photon_energy', { E_ph: 4.9725e-19, hp: H }, 4.9725e-19 / H); // 反求频率
/* 反求波长要走 BFS 的第二轮：第一轮先出 freq（E/h 够算），
       第二轮 freq 已在 known 里，skip 掉之后才轮到 lambda 出口。
       直接调不给 skip 时引擎挑第一个能算的出口，那是合理行为 —— 它不知道你要哪个。 */
{
  const E = 4.9725e-19, fr = E / H;
  const r = calcPhys('phys_photon_energy', { E_ph: E, hp: H, c: C, freq: fr },
    { skip: new Set(['E_ph', 'hp', 'c', 'freq']) });
  const ok = r.ok && Math.abs(r.value - H * C / E) < 1e-12;
  console.log(`  ${ok ? '✓' : '✗'} 第二轮 skip 掉 freq 后出 lambda → ${r.ok ? r.value : r.reason}`);
  ok ? pass++ : fail++;
}

console.log('\n二、全反射前提：nref = 入射侧/出射侧');
t('phys_total_reflection', { nref: 1.5 }, 41.810314895778596);
t('phys_total_reflection', { nref: 2.42 }, 24.407468917986588);
tf('phys_total_reflection', { nref: 1 / 1.33 }, '前提不成立'); // 空气→水

console.log('\n三、光电效应前提：只挡求 Ekmax');
t('phys_photoelectric', { hp: H, freq: 5e14, W0: 2e-19 }, H * 5e14 - 2e-19);
tf('phys_photoelectric', { hp: H, freq: 1e14, W0: 2e-19 }, '前提不成立'); // 低于截止
t('phys_photoelectric', { hp: H, freq: 5e14, Ekmax: H * 5e14 - 2e-19 }, 2e-19); // 求 W0 不被挡
t('phys_photoelectric', { hp: H, Ekmax: H * 5e14 - 2e-19, W0: 2e-19 }, 5e14);    // 求 freq 不被挡

console.log(`\n通过 ${pass} / 失败 ${fail}`);
process.exit(fail ? 1 : 0);
