/**
 * 物理域测试 —— 用建模层重做真题，验三件事
 *   ① 反向解（上一版做不到）
 *   ② 单位自动换算（上一版靠人写 scale）
 *   ③ 结果和上一版一致（不能为了新架构把对的算错）
 */
import { physModel, registerLaw, derive, readQ, describeDerived } from './phys_model.js';
import { addGiven, qty } from './world_model.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra); }
};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ══════════ ① 题一：2024 安徽 T1，三个跃迁哪个能量 > 3.11 eV ══════════ */
console.log('\n【一】题一：氢原子三个跃迁（2024 安徽 T1）');
{
  const w = physModel('science:physics:quantum');
  registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n1', E_n: 'E1' } });
  registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n2', E_n: 'E2' } });
  registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n3', E_n: 'E3' } });
  // 三个跃迁：只注册 dE 出口（题一不问频率）
  for (const [m, n, tag] of [[3, 1, '31'], [3, 2, '32'], [2, 1, '21']]) {
    registerLaw(w, 'phys_energy_level_transition', {
      rename: { E_m: 'E' + m, E_n: 'E' + n, dE: 'dE' + tag },
      only: ['dE'],
    });
  }
  addGiven(w, 'n1', 1);
  addGiven(w, 'n2', 2);
  addGiven(w, 'n3', 3);

  const r = derive(w);
  const eV = (k) => readQ(w, k, 'eV', r).v;

  ok('三个能级都算出来了', r.env.E1 != null && r.env.E2 != null && r.env.E3 != null,
    r.missing.join(','));
  ok('E1 = -13.6 eV', near(eV('E1'), -13.6, 1e-6), eV('E1'));
  ok('E2 = -3.4 eV', near(eV('E2'), -3.4, 1e-6), eV('E2'));
  ok('E3 = -1.5111 eV', near(eV('E3'), -1.5111, 1e-4), eV('E3'));

  ok('ΔE(3→1) = 12.0889 eV', near(eV('dE31'), 12.0889, 1e-4), eV('dE31'));
  ok('ΔE(3→2) = 1.8889 eV', near(eV('dE32'), 1.8889, 1e-4), eV('dE32'));
  ok('ΔE(2→1) = 10.2 eV', near(eV('dE21'), 10.2, 1e-6), eV('dE21'));

  const above = ['dE31', 'dE32', 'dE21'].filter(k => eV(k) > 3.11);
  ok('>3.11 eV 的有两个（31 和 21）', above.length === 2, above.join(','));
  ok('2024 安徽答案 B 对上了', above.includes('dE31') && above.includes('dE21'));
}

/* ══════════ ② 题五：三个跃迁频率，单位自动换算 ══════════ */
console.log('\n【二】题五：三个跃迁频率（2024 浙江 6 月 T10）');
{
  const w = physModel('science:physics:quantum');
  for (const n of [1, 2, 3]) {
    registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n' + n, E_n: 'E' + n } });
  }
  for (const [m, n, tag] of [[3, 1, '31'], [2, 1, '21'], [3, 2, '32']]) {
    registerLaw(w, 'phys_energy_level_transition', {
      rename: { E_m: 'E' + m, E_n: 'E' + n, dE: 'dE' + tag, freq: 'f' + tag },
      only: ['dE', 'freq'],
    });
  }
  for (const n of [1, 2, 3]) addGiven(w, 'n' + n, n);

  const r = derive(w);
  const nu = (k) => readQ(w, k, 'Hz', r).v;

  ok('三个频率都出来了', r.env.f31 != null && r.env.f21 != null && r.env.f32 != null,
    r.missing.join(','));
  // 期望值从公式算，不手写
  const EV = 1.602176634e-19, HP = 6.62607015e-34;
  for (const [tag, dEv] of [['31', 12.0889], ['21', 10.2], ['32', 1.8889]]) {
    const want = dEv * EV / HP;
    ok(`ν${tag} = ${want.toExponential(3)} Hz`, near(nu('f' + tag), want, 1e-4), nu('f' + tag));
  }
  ok('排序 ν31 > ν21 > ν32', nu('f31') > nu('f21') && nu('f21') > nu('f32'),
    `${nu('f31').toExponential(3)} / ${nu('f21').toExponential(3)} / ${nu('f32').toExponential(3)}`);
}

/* ══════════ ③ 题二：Hβ 光子能量（2024 重庆） ══════════ */
console.log('\n【三】题二：Hβ 是 4→2，光子能量多少 eV');
{
  const w = physModel('science:physics:quantum');
  for (const n of [2, 4]) {
    registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n' + n, E_n: 'E' + n } });
  }
  registerLaw(w, 'phys_energy_level_transition', {
    rename: { E_m: 'E4', E_n: 'E2', dE: 'dE42' },
    only: ['dE'],
  });
  addGiven(w, 'n2', 2);
  addGiven(w, 'n4', 4);

  const r = derive(w);
  const dE = readQ(w, 'dE42', 'eV', r);
  ok('ΔE(4→2) 解出来了', dE != null);
  // -13.6/16 - (-13.6/4) = -0.85 + 3.4 = 2.55
  ok('ΔE(4→2) = 2.55 eV', dE && near(dE.v, 2.55, 1e-6), dE && dE.v);

  // 电离能：从基态到无穷远
  const w2 = physModel('science:physics:quantum');
  registerLaw(w2, 'phys_hydrogen_level', { rename: { n: 'n1', E_n: 'E1' } });
  addGiven(w2, 'n1', 1);
  const r2 = derive(w2);
  const E1 = readQ(w2, 'E1', 'eV', r2);
  ok('基态 -13.6 eV，电离能 13.6 eV', E1 && near(-E1.v, 13.6, 1e-6), E1 && -E1.v);
}

/* ══════════ ④ 反向解：上一版做不到的方向 ══════════ */
console.log('\n【四】反向解：给 ΔE 和 E2，求 E3');
{
  const w = physModel('science:physics:quantum');
  registerLaw(w, 'phys_energy_level_transition', {
    rename: { E_m: 'E3', E_n: 'E2', dE: 'dE32' },
    only: ['dE'],
  });
  addGiven(w, 'dE32', 1.8889, 'eV');
  addGiven(w, 'E2', -3.4, 'eV');

  const r = derive(w);
  const E3 = readQ(w, 'E3', 'eV', r);
  ok('给 ΔE 和 E2，解出 E3', E3 != null, r.missing.join(','));
  ok('E3 = -1.5111 eV', E3 && near(E3.v, -1.5111, 1e-4), E3 && E3.v);
  // freq 被算出来是合理的 —— dE 已知，freq = dE/hp 确实能算。
  // 上一版的病不是「算了 freq」，而是「把 freq 当成 E_m 返回」。
  // 所以要验的是「E3 的值对」，不是「freq 不存在」。
  const f = readQ(w, 'freq', 'Hz', r);
  const wantF = 1.8889 * 1.602176634e-19 / 6.62607015e-34;
  ok('顺带算出的 freq 也是对的（不是拿别的量顶替）', f && near(f.v, wantF, 1e-4), f && f.v);
}

/* ══════════ ⑤ 单位：eV 和 J 混着给 ══════════ */
console.log('\n【五】单位：同一道题里 eV 和 J 混着给');
{
  const w = physModel('science:physics:quantum');
  registerLaw(w, 'phys_photon_energy', { rename: { E_ph: 'E_ph', freq: 'freq' }, only: ['E_ph', 'freq'] });
  // E_ph 给 eV，公式是 hp*freq（hp 是 J·s）—— 单位不一致必须自动处理
  addGiven(w, 'E_ph', 2.55, 'eV');
  const r = derive(w);
  const f = readQ(w, 'freq', 'Hz', r);
  const want = 2.55 * 1.602176634e-19 / 6.62607015e-34;
  ok('给 2.55 eV 解出频率，单位自动换算', f && near(f.v, want, 1e-4), f && f.v);
  ok(`频率 = ${want.toExponential(3)} Hz`, f && near(f.v, want, 1e-6));
}

/* ══════════ ⑥ 缺参数要报清楚 ══════════ */
console.log('\n【六】缺参数要报清楚');
{
  const w = physModel('science:physics:quantum');
  registerLaw(w, 'phys_energy_level_transition', {
    rename: { E_m: 'E3', E_n: 'E2', dE: 'dE32' },
    only: ['dE'],
  });
  addGiven(w, 'E3', -1.5111, 'eV');
  const r = derive(w);
  ok('缺 E2 时解不出 dE32', r.env.dE32 === undefined);
  ok('报出缺的是 E2', r.missing.includes('E2'), r.missing.join(','));
}

/* ══════════ ⑦ 出话 ══════════ */
console.log('\n【七】出话');
{
  const w = physModel('science:physics:quantum');
  registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n1', E_n: 'E1' } });
  addGiven(w, 'n1', 1);
  const r = derive(w);
  const s = describeDerived(w, r);
  ok('出话含 E1', s.includes('E1'), s);
  ok('出话带单位 eV', s.includes('eV'), s);
}

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail ? 1 : 0);
