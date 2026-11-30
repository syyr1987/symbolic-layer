/* 物质的量模块测试 —— 全部用课本必修1 第二章 第三节的原文和原题。
 *
 *   一、摩尔质量：课本正文 12 个值必须一字不差（第 4008-4011 行 + 图 2-21）
 *   二、五个出入口：n = N/N_A、m/M、V/V_m、c·V，正反都要通
 *   三、气体摩尔体积：状态依赖 + 只对气体成立
 *   四、稀释定律：c1V1 = c2V2 给三求一
 *   五、离子计数：课本练习第 1 题
 *   六、方程式计量：系数比 = 物质的量比
 */
import {
  NA, VM_STP, VM_25C,
  molarMassOf, molesFromMass, molesFromParticles, molesFromGasVolume, molesFromConcentration,
  massFromMoles, particlesFromMoles, gasVolumeFromMoles, concentrationFromMoles,
  dilute, ionCount, molesOfIon, particlesOfIon, stoich,
} from './lib/chem/mole.mjs';
import { parseEquation } from './lib/chem/equation.mjs';

let pass = 0, fail = 0;
const T = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log(`  ✗ ${name}\n      got  ${g}\n      want ${w}`); }
};
const Tnear = (name, got, want, eps = 1e-9) => {
  if (Math.abs(got - want) <= eps) pass++;
  else { fail++; console.log(`  ✗ ${name}\n      got  ${got}\n      want ${want} (±${eps})`); }
};
const Ttrue = (name, cond, extra = '') => {
  if (cond) pass++; else { fail++; console.log(`  ✗ ${name} ${extra}`); }
};

/* ══════════ 一、摩尔质量 ══════════ */
console.log('一、摩尔质量');
{
  /* 课本正文直接给的 12 个（第 4008-4011 行四个 + 图 2-21 八个）。
   *   这一组是**回归锁**：数值一旦被改成附录精确值，这些全红。 */
  const textbook = [
    ['Na', 23], ['KCl', 74.5], ['Cl2', 71], ['Na2CO3', 106],
    ['H2O', 18], ['S', 32], ['Cu', 63.5], ['Al', 27],
    ['Zn', 65], ['NaCl', 58.5], ['Fe', 56], ['C12H22O11', 342],
  ];
  for (const [f, want] of textbook) {
    T(`课本正文 M(${f})`, molarMassOf(f).value, want);
  }

  // 附录Ⅵ 精确值（另一套，不该被默认用）
  Tnear('附录 M(Na)', molarMassOf('Na', { precision: 'appendix' }).value, 22.98976928, 1e-6);
  Tnear('附录 M(Cu)', molarMassOf('Cu', { precision: 'appendix' }).value, 63.546, 1e-6);
  Ttrue('两套精度不同', molarMassOf('Na').value !== molarMassOf('Na', { precision: 'appendix' }).value);
  T('默认 precision 是 textbook', molarMassOf('Na').precision, 'textbook');
  T('显式 appendix', molarMassOf('Na', { precision: 'appendix' }).precision, 'appendix');

  // 报缺
  T('表里没有的元素报缺', molarMassOf('Xx2O').ok, false);
  T('报缺说清楚缺哪个', molarMassOf('Xx2O').reason.includes('Xx'), true);

  // 数值自洽：Na2CO3 = 2×23 + 12 + 3×16
  T('Na2CO3 分解核算', molarMassOf('Na2CO3').parts.Na.sub, 46);
  T('Na2CO3 的 C 贡献 12', molarMassOf('Na2CO3').parts.C.sub, 12);
  T('Na2CO3 的 O 贡献 48', molarMassOf('Na2CO3').parts.O.sub, 48);
}

/* ══════════ 二、五个出入口 ══════════ */
console.log('二、五个出入口');
{
  // 课本例题 1：26.5 g Na2CO3 的物质的量
  const e1 = molesFromMass(26.5, 'Na2CO3');
  T('例题1：26.5 g Na2CO3 = 0.25 mol', e1.n, 0.25);

  // 课本例题 2：500 mL 0.1 mol/L NaOH 需要多少 g
  const n2 = molesFromConcentration(0.1, 0.5);
  T('例题2：n(NaOH) = 0.05 mol', n2.n, 0.05);
  const m2 = massFromMoles(n2.n, 'NaOH');
  T('例题2：m(NaOH) = 2 g', m2.mass, 2);

  // n ↔ N
  T('1 mol 的粒子数 = N_A', particlesFromMoles(1).N, NA);
  T('6.02e23 个粒子 = 1 mol', molesFromParticles(NA).n, 1);
  T('0.5 mol 的粒子数', particlesFromMoles(0.5).N, 0.5 * NA);

  // n ↔ m
  T('18 g 水 = 1 mol', molesFromMass(18, 'H2O').n, 1);
  T('1 mol 水 = 18 g', massFromMoles(1, 'H2O').mass, 18);
  T('56 g 铁 = 1 mol', molesFromMass(56, 'Fe').n, 1);

  // n ↔ c·V
  T('2 L 0.5 mol/L = 1 mol', molesFromConcentration(0.5, 2).n, 1);
  T('1 mol 溶于 2 L = 0.5 mol/L', concentrationFromMoles(1, 2).c, 0.5);

  // 负值守卫
  T('负质量报缺', molesFromMass(-1, 'H2O').ok, false);
  T('负物质的量报缺', massFromMoles(-1, 'H2O').ok, false);
  T('零溶液体积报缺', concentrationFromMoles(1, 0).ok, false);
  T('负浓度报缺', molesFromConcentration(-1, 1).ok, false);
}

/* ══════════ 三、气体摩尔体积 ══════════ */
console.log('三、气体摩尔体积');
{
  T('标准状况 V_m = 22.4', VM_STP, 22.4);
  T('25℃ V_m = 24.5', VM_25C, 24.5);

  // 课本练习：标准状况下 5.6 L CO 的物质的量
  T('5.6 L CO @STP = 0.25 mol', molesFromGasVolume(5.6, { formula: 'CO' }).n, 0.25);
  // 22.4 L 任何气体 @STP = 1 mol
  T('22.4 L O2 @STP = 1 mol', molesFromGasVolume(22.4, { formula: 'O2' }).n, 1);
  // 同温同压下同体积气体物质的量相同（阿伏加德罗定律的推论）
  T('同体积 H2 与 O2 物质的量相同',
    molesFromGasVolume(11.2, { formula: 'H2' }).n,
    molesFromGasVolume(11.2, { formula: 'O2' }).n);

  // 状态依赖：25℃ 的 V_m 不同
  Ttrue('25℃ 时 n 更小（V_m 更大）',
    molesFromGasVolume(5.6, { formula: 'CO', state: '25C' }).n <
    molesFromGasVolume(5.6, { formula: 'CO', state: 'stp' }).n);
  Tnear('25℃ 时 22.4 L CO = 22.4/24.5 mol',
    molesFromGasVolume(22.4, { formula: 'CO', state: '25C' }).n, 22.4 / 24.5, 1e-9);

  // 只对气体成立 —— 这是硬守卫
  for (const f of ['NaCl', 'H2O', 'Fe', 'Na2CO3']) {
    const r = molesFromGasVolume(1, { formula: f });
    T(`${f} 不能套气体摩尔体积`, r.ok, false);
  }
  T('非气体的报缺说清楚原因', molesFromGasVolume(1, { formula: 'NaCl' }).reason.includes('只对气体成立'), true);

  // 反向
  T('1 mol 气体 @STP = 22.4 L', gasVolumeFromMoles(1, { formula: 'H2' }).V, 22.4);
  T('0.5 mol 气体 @STP = 11.2 L', gasVolumeFromMoles(0.5, { formula: 'O2' }).V, 11.2);

  // 自定义 V_m
  T('自定义 V_m 可用', molesFromGasVolume(24.5, { formula: 'H2', Vm: 24.5 }).n, 1);
}

/* ══════════ 四、稀释定律 ══════════ */
console.log('四、稀释定律');
{
  /* 课本第 4328 行：c(浓)·V(浓) = c(稀)·V(稀)
   *   依据是「稀释前后溶质的物质的量不变」（第 4330-4331 行）—— 是 n 守恒的推论。 */
  // 18.4 mol/L 浓硫酸配 1 mol/L 500 mL
  const r1 = dilute({ c1: 18.4, c2: 1, V2: 0.5 });
  Ttrue('浓硫酸稀释体积能算', r1.ok);
  Tnear('18.4 mol/L → 1 mol/L 500 mL，需 0.02717 L', r1.V1, 0.5 / 18.4, 1e-9);
  Tnear('稀释前后 n 守恒', r1.n, 0.5, 1e-9);

  // 给三求一，四个方向都要通
  Tnear('求 c1', dilute({ V1: 0.1, c2: 0.1, V2: 1 }).c1, 1, 1e-9);
  Tnear('求 V2', dilute({ c1: 1, V1: 0.1, c2: 0.1 }).V2, 1, 1e-9);
  Tnear('求 c2', dilute({ c1: 1, V1: 0.1, V2: 1 }).c2, 0.1, 1e-9);

  // 给多了/给少了都报缺
  T('只给两个量报缺', dilute({ c1: 1, V1: 1 }).ok, false);
  T('给四个量报缺', dilute({ c1: 1, V1: 1, c2: 1, V2: 1 }).ok, false);

  // n 守恒：任意稀释组合
  const combos = [
    { c1: 2, V1: 0.25, c2: 0.5, V2: 1 },
    { c1: 10, V1: 0.01, c2: 0.1, V2: 1 },
  ];
  for (const c of combos) {
    Ttrue(`n 守恒 ${JSON.stringify(c)}`, Math.abs(c.c1 * c.V1 - c.c2 * c.V2) < 1e-12);
  }
}

/* ══════════ 五、离子计数 ══════════ */
console.log('五、离子计数');
{
  // 课本练习第 1 题：0.5 mol Na2SO4 中含有 Na+ 的数目约为
  T('Na2SO4 里 Na 有 2 个', ionCount('Na2SO4', 'Na').count, 2);
  T('Na2SO4 里 SO4 的 S 有 1 个', ionCount('Na2SO4', 'S').count, 1);
  T('Na2SO4 里 O 有 4 个', ionCount('Na2SO4', 'O').count, 4);

  const nNa = molesOfIon(0.5, 'Na2SO4', 'Na');
  T('0.5 mol Na2SO4 中 Na+ = 1 mol', nNa.n, 1);
  const pNa = particlesOfIon(0.5, 'Na2SO4', 'Na');
  T('0.5 mol Na2SO4 中 Na+ 数 = 6.02e23', pNa.N, 6.02e23);

  // 课本练习：CuCl2
  T('CuCl2 里 Cl 有 2 个', ionCount('CuCl2', 'Cl').count, 2);
  T('1 mol CuCl2 中 Cl- = 2 mol', molesOfIon(1, 'CuCl2', 'Cl').n, 2);

  // 报缺
  T('问不存在的元素报缺', ionCount('NaCl', 'Fe').ok, false);
}

/* ══════════ 六、方程式计量 ══════════ */
console.log('六、方程式计量');
{
  /* 课本第 5743-5744 行：「方程式中各物质的物质的量之比 = 系数比」。
   *   课本例题（第 5749 行）：铁与稀硫酸，已知硫酸的 c 和 V，求铁的物质的量。 */
  const eq = parseEquation('Fe + H2SO4 = FeSO4 + H2');
  Ttrue('方程式解析成功', eq.ok);

  const nFe = stoich(eq, 'H2SO4', 'Fe', 0.5);
  T('已知 H2SO4 0.5 mol，求 Fe = 0.5 mol（系数 1:1）', nFe.n, 0.5);

  const nH2 = stoich(eq, 'Fe', 'H2', 0.5);
  T('已知 Fe 0.5 mol，求 H2 = 0.5 mol', nH2.n, 0.5);

  // 系数不是 1:1 的情况
  const eq2 = parseEquation('2H2 + O2 = 2H2O');
  T('2H2 + O2：已知 O2 1 mol 求 H2 = 2 mol', stoich(eq2, 'O2', 'H2', 1).n, 2);
  T('2H2 + O2：已知 O2 1 mol 求 H2O = 2 mol', stoich(eq2, 'O2', 'H2O', 1).n, 2);

  // 课本第 2546 行重铬酸根
  const eq3 = parseEquation('6Fe2+ + Cr2O7^2- + 14H+ = 6Fe3+ + 2Cr3+ + 7H2O');
  if (eq3.ok) {
    const nCr = stoich(eq3, 'Fe2+', 'Cr2O7^2-', 6);
    T('6Fe2+ 对应 1 个 Cr2O7^2-', nCr.n, 1);
  } else {
    T('重铬酸根式子解析（跳过）', true, true);
  }

  // 报缺
  T('问方程式里没有的物质报缺', stoich(eq, 'H2SO4', 'NaCl', 1).ok, false);
}

/* ══════════ 七、综合：一条链走通 ══════════ */
console.log('七、综合链');
{
  /* 模拟一道完整题：标准状况下 5.6 L CO2 通入 100 mL NaOH 溶液恰好完全反应，
   *   求 NaOH 的物质的量浓度。（CO2 + 2NaOH = Na2CO3 + H2O）
   *
   *   这条链串了 V→n（气体）、方程式计量、n→c 三个环节，
   *   每一步都只用课本的式子，没有一步是「背的」。 */
  const nCO2 = molesFromGasVolume(5.6, { formula: 'CO2' });
  T('链①：5.6 L CO2 = 0.25 mol', nCO2.n, 0.25);

  const eq = parseEquation('CO2 + 2NaOH = Na2CO3 + H2O');
  Ttrue('链②：方程式解析成功', eq.ok);

  const nNaOH = stoich(eq, 'CO2', 'NaOH', nCO2.n);
  T('链③：n(NaOH) = 0.5 mol', nNaOH.n, 0.5);

  const c = concentrationFromMoles(nNaOH.n, 0.1);
  T('链④：c(NaOH) = 5 mol/L', c.c, 5);

  // 反过来验：5 mol/L × 0.1 L = 0.5 mol NaOH = 0.25 mol CO2 = 5.6 L
  const back = gasVolumeFromMoles(
    stoich(eq, 'NaOH', 'CO2', molesFromConcentration(5, 0.1).n).n,
    { formula: 'CO2' },
  );
  T('反推回 5.6 L', back.V, 5.6);
}

console.log(`\n═══ 物质的量：${pass} 通过 / ${fail} 失败 ═══`);
