/**
 * 物理世界层 —— 同族多实例能不能共存
 *
 * 测的不是「算得对不对」（那是 _t_real_nuclear.mjs 的事），是四件事：
 *   ① 三个能级能不能同时活在一个世界里（符号表装不下，世界装得下）
 *   ② 跃迁能不能吃两个实例引用（而不是两个手改过名的数）
 *   ③ 同族多实例对账能不能做（每个数都知道自己从哪来）
 *   ④ 一道真题的流程能不能全自动，不需要人手改名
 *
 * 第 ④ 条是判据：上一轮 R-P63 记的三条 GAP 全在「靠人改名」上。
 * 如果这里的题一不需要手写 E_m/E_n，那三条 GAP 就算降级了。
 */
import { build, spawn, measure, find, entitiesOf, family, familyOf,
         readRef, search, verify, describeWorld } from './world_phys.js';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); if (extra !== undefined) console.log('     ', JSON.stringify(extra).slice(0, 400)); }
}
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

console.log('\n── ① 世界基本：造、算、查、对账 ──');
{
  const w = build('science:physics:quantum', { n: 3 });
  const r = spawn(w, 'phys_hydrogen_level', { n: 3 }, { id: 'E3' });
  ok('spawn 出一个实例', r.ok === true, r);
  ok('实例带身份 E3', r.entity && r.entity.id === 'E3');
  ok('实例带来历（law + bind）', r.entity.law === 'phys_hydrogen_level' && r.entity.bind.n === 3);
  ok('E3 = −1.5111 eV', near(r.entity.value, -13.6 / 9, 1e-9), r.entity.value);
  ok('find 能查回来', find(w, 'E3') === r.entity);
  ok('readRef 能解析 @E3', near(readRef(w, '@E3'), -13.6 / 9, 1e-9));

  const v = verify(w);
  ok('对账通过', v.ok === true, v.bad);

  // 故意把世界改坏，看能不能抓住
  const w2 = build('x');
  spawn(w2, 'phys_hydrogen_level', { n: 2 }, { id: 'E2' });
  w2.entities[0].value = 999;
  const v2 = verify(w2);
  ok('值被篡改 → 对账报错', v2.ok === false && /对不上/.test(v2.bad[0].why), v2.bad);

  const w3 = build('x');
  spawn(w3, 'phys_hydrogen_level', { n: 2 }, { id: 'E2' });
  spawn(w3, 'phys_hydrogen_level', { n: 2 }, { id: 'E2' });
  const v3 = verify(w3);
  ok('同一身份出现两次 → 对账报错', v3.ok === false && /身份重复/.test(v3.bad.map(b => b.why).join()), v3.bad);
}

console.log('\n── ② 同族多实例：三个能级同时活在一个世界（题一）──');
{
  const w = build('science:physics:quantum', {});
  // 题面写 E3、E2、E1 —— 身份来自题面，不是引擎编的
  const made = familyOf(w, 'phys_hydrogen_level', { n: [1, 2, 3] }, b => 'E' + b.n);
  ok('一次造出三个能级', made.length === 3 && made.every(e => e.ok !== false), made.map(e => e.id));
  ok('三个能级都在世界里', entitiesOf(w, 'phys_hydrogen_level').length === 3);
  ok('E1 = −13.6', near(find(w, 'E1').value, -13.6, 1e-9));
  ok('E2 = −3.4', near(find(w, 'E2').value, -3.4, 1e-9));
  ok('E3 = −1.5111', near(find(w, 'E3').value, -13.6 / 9, 1e-9));
  ok('同族三个都是 E_n 出口（共用符号名）', family(w, 'E_n').length === 3);

  // 三个 ΔE —— bind 里写引用，不写手改过名的数
  const pairs = [[3, 1], [3, 2], [2, 1]];
  const dEs = {};
  for (const [m, n] of pairs) {
    const r = spawn(w, 'phys_energy_level_transition',
      { E_m: '@E' + m, E_n: '@E' + n }, { id: `dE${m}${n}` });
    ok(`ΔE(${m}→${n}) 算出来了`, r.ok === true, r.reason);
    dEs['' + m + n] = r.ok ? r.entity.value : null;
  }
  ok('ΔE(3→1) = 12.0889 eV', near(dEs[31], 12.0889, 1e-4), dEs[31]);
  ok('ΔE(3→2) = 1.8889 eV', near(dEs[32], 1.8889, 1e-4), dEs[32]);
  ok('ΔE(2→1) = 10.2 eV', near(dEs[21], 10.2, 1e-9), dEs[21]);

  const cnt = Object.values(dEs).filter(v => v > 3.11).length;
  ok('>3.11 eV 的有 2 种（2024 安徽官方答案 B）', cnt === 2, cnt);

  const v = verify(w);
  ok('整个世界对账通过（6 个实例）', v.ok === true && v.count === 6, v.bad);
}

console.log('\n── ③ 同族多实例：三个频率同时活在一个世界（题五）──');
{
  const w = build('science:physics:quantum', {});
  // 氢原子三条谱线：ν31、ν32、ν21 —— 三个不同频率，都叫 freq，靠下标区分
  familyOf(w, 'phys_hydrogen_level', { n: [1, 2, 3] }, b => 'E' + b.n);
  const lines = [['31', 3, 1], ['32', 3, 2], ['21', 2, 1]];
  const nu = {};
  for (const [tag, m, n] of lines) {
    const d = spawn(w, 'phys_energy_level_transition', { E_m: '@E' + m, E_n: '@E' + n }, { id: 'dE' + tag });
    ok(`ΔE(${m}→${n})`, d.ok === true, d.reason);
    /* 光子能量 = ΔE，再出频率。
       这里必须乘 EV 换成焦耳：ΔE 的 calc 是 E_m − E_n，而 E_n = −13.6/n² 的单位是 eV；
       hp 的单位是 J·s。eV 直接除 J·s 得到的是 eV/(J·s)，量纲错，数差 1e19 倍。
       这是**量纲**问题，不是身份问题 —— 世界层解决了「E3 和 E2 共存」，
       没解决「eV 和 J 混着算」。换算是编排层的活，必须显式，不能悄悄做。 */
    const EV = 1.602176634e-19;
    // 引用 + 换算：身份（来自 dE31）和量纲（eV→J）都留痕
    const ph = spawn(w, 'phys_photon_energy', { E_ph: { ref: '@dE' + tag, scale: EV } }, { id: 'ph' + tag });
    ok(`ν${tag} 算出频率`, ph.ok === true, ph.reason);
    nu[tag] = ph.ok ? ph.entity.value : null;
  }
  ok('三个频率都在世界里（同族 freq 三实例）', family(w, 'freq').length === 3, family(w, 'freq').map(e => e.id));
  // ΔE31(12.09) > ΔE21(10.2) > ΔE32(1.89)，ν 与 ΔE 成正比
  ok('ν31 > ν21 > ν32', nu['31'] > nu['21'] && nu['21'] > nu['32'], nu);
  ok('ν31 与 ν32 不相等（不同谱线）', Math.abs(nu['31'] - nu['32']) > 1e6, [nu['31'], nu['32']]);

  const v = verify(w);
  ok('对账通过（3 能级 + 3 ΔE + 3 频率）', v.ok === true && v.count === 9, v.bad);
}

console.log('\n── ④ 题二：Hβ 与电离能，同一世界两问 ──');
{
  const w = build('science:physics:quantum', {});
  familyOf(w, 'phys_hydrogen_level', { n: [1, 2, 4] }, b => 'E' + b.n);
  const hb = spawn(w, 'phys_energy_level_transition', { E_m: '@E4', E_n: '@E2' }, { id: 'Hbeta' });
  ok('Hβ 光子能量 = 2.55 eV', hb.ok && near(hb.entity.value, 2.55, 1e-6), hb.entity && hb.entity.value);

  // 基态→n=2 需要 10.2 eV，第二问在同一世界里问
  const ion = spawn(w, 'phys_energy_level_transition', { E_m: '@E2', E_n: '@E1' }, { id: 'need_E2' });
  ok('基态→n=2 需 10.2 eV', ion.ok && near(ion.entity.value, 10.2, 1e-9), ion.entity && ion.entity.value);
  ok('两问共用一个世界，不用重建', find(w, 'E4') && find(w, 'Hbeta') && find(w, 'need_E2'));
  ok('对账通过', verify(w).ok === true);
}

console.log('\n── ⑤ 搜索：从 n 自己找到 ΔE ──');
{
  const w = build('science:physics:quantum', {});
  familyOf(w, 'phys_hydrogen_level', { n: [1, 2, 3] }, b => 'E' + b.n);
  /* 不给 roles、不给 distinct —— 角色由量纲推理自己算（phys_dim.js）：
     `dE = E_m − E_n` 能相减 ⇒ E_m 与 E_n 同类 ⇒ E_n 的实例可以填 E_m 的位；
     「同一实例不能占两个符号位」也是自动判的（否则会算出 ΔE = 0）。 */
  const r = search(w, 'dE', { maxNodes: 2000 });
  ok('三个能级在场时搜到 dE', r.ok === true, { nodes: r.nodes });
  if (r.ok) {
    /* 只验「绝对值是三条谱线之一」，不验正负 ——
       搜索不知道哪个是高能级，dE = E_m − E_n 减反了就是负数。
       上一轮 R-P62⑧ 已经记过：符号方向靠题面，引擎判不出来。
       这里如果要求搜索出正数，就等于把题面判断塞进搜索，那是错的。 */
    const dE = r.path.find(e => e.out === 'dE');
    ok('搜出来的 |ΔE| 是三条谱线之一（12.09 / 10.2 / 1.89）',
      dE && [12.0889, 10.2, 1.8889].some(v => near(Math.abs(dE.value), v, 1e-3)),
      r.path.map(e => [e.id, e.value]));
    ok('路径里有能级实例', r.path.some(e => e.out === 'E_n'));
  }
}

console.log('\n── ⑥ 出话：世界说成人话 ──');
{
  const w = build('science:physics:quantum', {});
  familyOf(w, 'phys_hydrogen_level', { n: [1, 2, 3] }, b => 'E' + b.n);
  spawn(w, 'phys_energy_level_transition', { E_m: '@E3', E_n: '@E2' }, { id: 'dE32' });
  const txt = describeWorld(w);
  ok('说清了世界名', txt.includes('science:physics:quantum'));
  ok('说清了实例数', /推出 4 个/.test(txt));
  ok('说清了 E3 的来历', /E3 = .*能级/.test(txt), txt);
  ok('引用说成「E_m ← E3」而不是数字', txt.includes('E_m ← E3'), txt);
}

console.log('\n── ⑦ 引用写错要报得清（不能报成缺法则）──');
{
  const w = build('x', {});
  const r = spawn(w, 'phys_energy_level_transition', { E_m: '@E9', E_n: '@E1' }, { id: 'bad' });
  ok('引用不存在 → 报「世界里没有 E9」', r.ok === false && /世界里没有/.test(r.reason), r.reason);
  ok('没有把半个实例塞进世界', w.entities.length === 0);
}

console.log(`\n═══ 物理世界层：PASS ${pass} / FAIL ${fail} ═══`);
process.exit(fail ? 1 : 0);
