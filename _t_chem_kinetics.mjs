/* 选必1 反应原理测试 —— 热化学 / 速率 / 平衡 / 电离 / 沉淀 / 电化学 */
import {
  hessLaw, NEUTRALIZATION_HEAT, reactionRate, activationEnergy,
  equilibriumDirection, equilibriumConstant,
  phOfWeakAcid, phOfWeakBase, hydrolysisConstant,
  precipitationCheck, solubilityFromKsp,
  cellType, electrodePolarity,
} from './lib/chem/kinetics.mjs';
import {
  ionizationConstantOf, solubilityProductOf, waterIonProduct, auditFacts,
} from './lib/chem/facts.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('  ✗ ' + m); } };
const sec = (t) => console.log(`\n── ${t} ──`);

/* ═══ 一、盖斯定律 ═══ */
sec('一、盖斯定律');

/* 经典题：C(s) + 1/2O2(g) → CO(g) 的 ΔH
 *   已知：① C + O2 → CO2      ΔH1 = −393.5
 *        ② CO + 1/2O2 → CO2  ΔH2 = −283.0
 *   目标 = ① − ②  →  ΔH = −393.5 − (−283.0) = −110.5 */
const hess1 = hessLaw([
  { deltaH: -393.5, factor: 1, label: 'C+O2=CO2' },
  { deltaH: -283.0, factor: -1, label: 'CO+1/2O2=CO2 反写' },
]);
ok(hess1.ok, '盖斯定律算得出来');
ok(Math.abs(hess1.deltaH - (-110.5)) < 0.01,
  `C+1/2O2=CO 的 ΔH = −110.5 kJ/mol（实际 ${hess1.deltaH}）`);
ok(hess1.sign === '放热', 'ΔH < 0 判放热');

/* 乘系数：2H2 + O2 → 2H2O 的 ΔH 是 H2 + 1/2O2 → H2O 的两倍 */
const hess2 = hessLaw([{ deltaH: -285.8, factor: 2 }]);
ok(Math.abs(hess2.deltaH - (-571.6)) < 0.01,
  `乘系数 2 → ΔH 也乘 2（−571.6，实际 ${hess2.deltaH}）`);

/* 空输入要报错，不能返回 0 */
ok(!hessLaw([]).ok, '空步骤报错，不返回 0');

/* 中和热 */
ok(Math.abs(NEUTRALIZATION_HEAT.value - (-57.3)) < 0.01, '中和热 −57.3 kJ/mol');
ok(/25 ℃/.test(NEUTRALIZATION_HEAT.condition), '中和热带 25 ℃ 条件');
ok(/弱酸/.test(NEUTRALIZATION_HEAT.note), '中和热注明弱酸弱碱绝对值偏小（电离吸热抵消）');

/* ═══ 二、反应速率 ═══ */
sec('二、反应速率');

/* 2H2 + O2 → 2H2O，2 s 内 H2 从 2.0 降到 1.2（Δc = −0.8）
 * v(H2) = 0.8 / (2 × 2) = 0.2 */
const r1 = reactionRate({ dc: -0.8, dt: 2, nu: 2, species: 'H2' });
ok(r1.ok && Math.abs(r1.rate - 0.2) < 1e-9, `v(H2) = 0.2 mol/(L·s)（实际 ${r1.rate}）`);
ok(/必须说清/.test(r1.caveat), '速率带「必须说清以什么物质表示」的 caveat');

/* 同一反应，用 O2 表示速率是 H2 的一半 */
const r2 = reactionRate({ dc: -0.4, dt: 2, nu: 1, species: 'O2' });
ok(Math.abs(r2.rate - 0.2) < 1e-9, '同一反应换物质表示，速率数值随之变化（ν 已除掉）');

/* Δt = 0 要报错 */
ok(!reactionRate({ dc: -1, dt: 0 }).ok, 'Δt = 0 报错，不返回 Infinity');

/* ═══ 三、活化能 ═══ */
sec('三、活化能');

/* 300 K → 320 K，k 从 1e-3 涨到 1e-2
 * Ea = −8.314 × ln(10) / (1/320 − 1/300) ≈ 91.9 kJ/mol */
const ea = activationEnergy({ k1: 1e-3, T1: 300, k2: 1e-2, T2: 320 });
ok(ea.ok, '活化能算得出来');
ok(Math.abs(ea.Ea_kJ - 91.9) < 1.0, `Ea ≈ 91.9 kJ/mol（实际 ${ea.Ea_kJ?.toFixed(2)}）`);

/* 传摄氏度要报错 —— 这是最常犯的错 */
const eaBad = activationEnergy({ k1: 1e-3, T1: 27, k2: 1e-2, T2: 47 });
ok(!eaBad.ok && /摄氏度/.test(eaBad.reason),
  '传摄氏温度报错并提示换开尔文（27/47 明显是摄氏度）');

/* ═══ 四、平衡方向 ═══ */
sec('四、平衡方向（Q vs K）');

ok(equilibriumDirection({ K: 4, Q: 2 }).direction === 'forward', 'Q < K → 正向');
ok(equilibriumDirection({ K: 4, Q: 8 }).direction === 'reverse', 'Q > K → 逆向');
ok(equilibriumDirection({ K: 4, Q: 4 }).direction === 'equilibrium', 'Q = K → 平衡');

/* ═══ 五、平衡常数 ═══ */
sec('五、平衡常数');

/* H2 + I2 ⇌ 2HI，平衡时 c(H2)=0.5, c(I2)=0.5, c(HI)=2
 * K = 2² / (0.5 × 0.5) = 4/0.25 = 16 */
const k1 = equilibriumConstant({
  products: [{ c: 2, nu: 2, name: 'HI' }],
  reactants: [{ c: 0.5, nu: 1, name: 'H2' }, { c: 0.5, nu: 1, name: 'I2' }],
});
ok(k1.ok && Math.abs(k1.K - 16) < 1e-9, `K = 16（实际 ${k1.K}）`);
ok(/纯固体、纯液体不写进表达式/.test(k1.caveat),
  '平衡常数带「纯固纯液不进表达式」的 caveat');

/* 只给一边算不出 K */
ok(!equilibriumConstant({ products: [{ c: 1 }], reactants: [] }).ok,
  '只给生成物报错，不硬算');

/* ═══ 六、弱酸 pH ═══ */
sec('六、弱酸 pH');

/* 0.1 mol/L 醋酸，Ka = 1.75e-5
 * 精确：x² + Ka·x − Ka·c = 0 → x = (−Ka + √(Ka²+4Ka·c))/2 ≈ 1.314e-3
 * pH ≈ 2.88 */
const ph1 = phOfWeakAcid({ c: 0.1, formula: 'CH3COOH' });
ok(ph1.ok, '醋酸 pH 算得出来');
ok(Math.abs(ph1.pH - 2.88) < 0.02, `0.1 mol/L 醋酸 pH ≈ 2.88（实际 ${ph1.pH?.toFixed(2)}）`);
ok(/25 ℃/.test(ph1.KaSource), 'pH 计算注明 Ka 来自事实层的 25 ℃ 数据');

/* 极稀醋酸 —— 近似法在这里失效，精确解才对
 * 1e-4 mol/L：精确 pH ≈ 4.47；近似 −½lg(Ka·c) ≈ 4.38，差 0.09 */
const ph2 = phOfWeakAcid({ c: 1e-4, formula: 'CH3COOH' });
const approx = -0.5 * Math.log10(1.75e-5 * 1e-4);
ok(Math.abs(ph2.pH - 4.47) < 0.02,
  `1e-4 mol/L 醋酸 pH ≈ 4.47（精确解，实际 ${ph2.pH?.toFixed(2)}）`);
ok(Math.abs(ph2.pH - approx) > 0.05,
  `极稀时精确解与近似解差 > 0.05（精确 ${ph2.pH?.toFixed(2)} vs 近似 ${approx.toFixed(2)}）—— 近似在 c/Ka<500 时失效`);

/* 电离度随稀释增大（越稀越电离） */
ok(ph2.alpha > ph1.alpha,
  `越稀越电离：1e-4 电离度 ${(ph2.alpha * 100).toFixed(1)}% > 0.1 的 ${(ph1.alpha * 100).toFixed(1)}%`);

/* 强酸不该走这个函数（没有 Ka 数据） */
ok(!phOfWeakAcid({ c: 0.1, formula: 'HCl' }).ok, 'HCl 是强酸，事实层没 Ka，报错不硬算');

/* ═══ 七、弱碱 pH ═══ */
sec('七、弱碱 pH');

/* 0.1 mol/L 氨水，Kb = 1.8e-5 → pOH ≈ 2.88，pH ≈ 11.12 */
const ph3 = phOfWeakBase({ c: 0.1, formula: 'NH3·H2O' });
ok(ph3.ok && Math.abs(ph3.pH - 11.12) < 0.02,
  `0.1 mol/L 氨水 pH ≈ 11.12（实际 ${ph3.pH?.toFixed(2)}）`);
ok(ph3.ohConc > 0 && ph3.ohConc < 0.01, '氨水 c(OH⁻) 远小于总浓度（弱碱）');

/* 弱酸不能当弱碱用 */
ok(!phOfWeakBase({ c: 0.1, formula: 'CH3COOH' }).ok, '醋酸不是弱碱，报错不硬算');

/* ═══ 八、水解常数 ═══ */
sec('八、水解常数');

/* 醋酸根 Kh = Kw/Ka = 1.01e-14 / 1.75e-5 = 5.77e-10 */
const kh1 = hydrolysisConstant({ acid: 'CH3COOH' });
ok(kh1.ok && Math.abs(kh1.Kh - 5.77e-10) / 5.77e-10 < 0.02,
  `醋酸根 Kh ≈ 5.77e-10（实际 ${kh1.Kh?.toExponential(2)}）`);

/* 铵根 Kh = Kw/Kb = 1.01e-14 / 1.8e-5 = 5.61e-10 */
const kh2 = hydrolysisConstant({ base: 'NH3·H2O' });
ok(kh2.ok && Math.abs(kh2.Kh - 5.61e-10) / 5.61e-10 < 0.02,
  `铵根 Kh ≈ 5.61e-10（实际 ${kh2.Kh?.toExponential(2)}）`);

/* 越弱越水解：HCN 的 Ka(6.2e-10) 比 CH3COOH(1.75e-5) 小 5 个数量级
 * → CN⁻ 的 Kh 比 CH3COO⁻ 大 5 个数量级 */
const khCN = hydrolysisConstant({ acid: 'HCN' });
ok(khCN.Kh > kh1.Kh * 1e4,
  `越弱越水解：CN⁻ Kh(${khCN.Kh?.toExponential(2)}) 比 CH₃COO⁻ Kh(${kh1.Kh?.toExponential(2)}) 大 4 个数量级以上`);
ok(/不是口诀是公式推论/.test(khCN.rule), '「越弱越水解」注明是公式推论不是口诀');

/* 语义防错：传弱碱给 acid 参数要报错 */
ok(!hydrolysisConstant({ acid: 'NH3·H2O' }).ok, '把弱碱传给 acid 参数报错，不硬算');
ok(!hydrolysisConstant({ acid: 'CH3COOH', base: 'NH3·H2O' }).ok, 'acid 和 base 同时给报错');

/* ═══ 九、溶度积判沉淀 ═══ */
sec('九、溶度积判沉淀');

/* AgCl：c(Ag⁺)=1e-5, c(Cl⁻)=1e-5 → Q=1e-10 < Ksp 1.8e-10 → 不饱和 */
const p1 = precipitationCheck({ formula: 'AgCl', concentrations: { 'Ag+': 1e-5, 'Cl-': 1e-5 } });
ok(p1.ok && p1.verdict === 'unsaturated', 'AgCl Q=1e-10 < Ksp → 不饱和不沉淀');

/* AgCl：c=1e-4 各 → Q=1e-8 > Ksp → 过饱和 */
const p2 = precipitationCheck({ formula: 'AgCl', concentrations: { 'Ag+': 1e-4, 'Cl-': 1e-4 } });
ok(p2.verdict === 'supersaturated', 'AgCl Q=1e-8 > Ksp → 过饱和沉淀');

/* Mg(OH)₂：c(Mg²⁺)=1e-3, c(OH⁻)=1e-3 → Q = 1e-3 × (1e-3)² = 1e-9
 * Ksp = 5.6e-12 → Q > Ksp → 沉淀 */
const p3 = precipitationCheck({ formula: 'Mg(OH)2', concentrations: { 'Mg2+': 1e-3, 'OH-': 1e-3 } });
ok(p3.ok, 'Mg(OH)₂ 判得出来');
ok(/c\(OH-\)\^2/.test(p3.expression), 'Mg(OH)₂ 的表达式里 OH⁻ 是平方（计量数）');
ok(Math.abs(p3.Q - 1e-9) / 1e-9 < 0.01, `Mg(OH)₂ 的 Q = 1e-9（实际 ${p3.Q?.toExponential(2)}）`);
ok(p3.verdict === 'supersaturated', 'Mg(OH)₂ Q=1e-9 > Ksp → 沉淀');

/* Fe(OH)₃ 是 AB₃ 型，OH⁻ 要立方 */
const p4 = precipitationCheck({ formula: 'Fe(OH)3', concentrations: { 'Fe3+': 1e-5, 'OH-': 1e-5 } });
ok(/c\(OH-\)\^3/.test(p4.expression), 'Fe(OH)₃ 的表达式里 OH⁻ 是立方');
ok(Math.abs(p4.Q - 1e-20) / 1e-20 < 0.01, `Fe(OH)₃ 的 Q = 1e-20（实际 ${p4.Q?.toExponential(2)}）`);

/* 缺离子浓度要报错，不能默认 0 */
ok(!precipitationCheck({ formula: 'AgCl', concentrations: { 'Ag+': 1e-5 } }).ok,
  '缺 Cl⁻ 浓度报错，不默认 0 硬算');

/* ═══ 十、溶解度反算 ═══ */
sec('十、溶解度反算');

/* AgCl AB 型：s = √(1.8e-10) ≈ 1.34e-5 */
const s1 = solubilityFromKsp({ formula: 'AgCl' });
ok(Math.abs(s1.solubility - 1.342e-5) / 1.342e-5 < 0.02,
  `AgCl 溶解度 s ≈ 1.34e-5 mol/L（实际 ${s1.solubility?.toExponential(3)}）`);

/* Ag₂S A₂B 型：s = ∛(6.3e-50/4) ≈ 2.5e-17 */
const s2 = solubilityFromKsp({ formula: 'Ag2S' });
ok(s2.solubility < 1e-15, `Ag₂S 溶解度比 AgCl 小 12 个数量级（实际 ${s2.solubility?.toExponential(2)}）`);

/* ═══ 十一、电化学 ═══ */
sec('十一、电化学');

ok(cellType({ externalPower: true }).type === '电解池', '有外接电源 → 电解池');
ok(cellType({ externalPower: false, spontaneousRedox: true }).type === '原电池',
  '无外接电源 + 自发氧化还原 → 原电池');
ok(cellType({ externalPower: false, spontaneousRedox: false }).type === '无反应',
  '无外接电源 + 非自发 → 无反应');
ok(/化学能 → 电能/.test(cellType({}).energy), '原电池能量方向：化学能→电能');

const ORDER = ['K', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb', 'H', 'Cu', 'Hg', 'Ag', 'Pt', 'Au'];

/* Zn-Cu 原电池：Zn 活动性强 → 负极 */
const e1 = electrodePolarity({ anodeCandidate: 'Zn', cathodeCandidate: 'Cu', activityOrder: ORDER });
ok(e1.ok && e1.negative === 'Zn' && e1.positive === 'Cu', 'Zn-Cu：Zn 做负极，Cu 做正极');
ok(/两种尺子/.test(e1.caveat), '正负极判据注明「两种尺子」（活动性 vs 电极电势，Li 是例外）');

/* 反过来传也要判对 */
const e2 = electrodePolarity({ anodeCandidate: 'Cu', cathodeCandidate: 'Zn', activityOrder: ORDER });
ok(e2.negative === 'Zn', '参数顺序反过来也判 Zn 为负极（不靠参数位置靠活动性）');

/* 同种材料构不成电池 */
ok(!electrodePolarity({ anodeCandidate: 'Zn', cathodeCandidate: 'Zn', activityOrder: ORDER }).ok,
  '两个电极材料相同报错（没有电势差）');

/* ═══ 十二、事实层完整性 ═══ */
sec('十二、事实层完整性');

const audit = auditFacts();
ok(audit.ok, `事实层自检：${audit.reason}`);

/* 附录Ⅱ 12 个弱电解质全部读得到 */
const ACIDS = ['H2CO3', 'H2C2O4', 'HCN', 'HClO', 'HF', 'HNO2',
  'H3PO4', 'H2S', 'H2SO3', 'HCOOH', 'CH3COOH', 'NH3·H2O'];
let ac = 0;
for (const f of ACIDS) if (ionizationConstantOf(f).ok) ac++;
ok(ac === 12, `附录Ⅱ 12 个弱电解质全部可读（实际 ${ac}）`);

/* 多元酸分级 Ka 都在 */
const h3po4 = ionizationConstantOf('H3PO4');
ok(h3po4.levels === 3, `H₃PO₄ 三级 Ka 都在（实际 ${h3po4.levels} 级）`);
ok(h3po4.Ka1 > h3po4.Ka2 && h3po4.Ka2 > h3po4.Ka3,
  '多元酸 Ka1 > Ka2 > Ka3（逐级电离越来越难）');

/* 附录Ⅲ 18 个难溶物全部读得到 */
const SP = ['AgCl', 'AgBr', 'AgI', 'Ag2S', 'Ag2SO4', 'BaSO4', 'BaCO3', 'CaCO3',
  'CaSO4', 'CuS', 'ZnS', 'PbS', 'FeS', 'HgS', 'Cu(OH)2', 'Mg(OH)2', 'Fe(OH)2', 'Fe(OH)3'];
let spc = 0;
for (const f of SP) if (solubilityProductOf(f).ok) spc++;
ok(spc === 18, `附录Ⅲ 18 个难溶物全部可读（实际 ${spc}）`);

/* Kw 温度依赖：100 ℃ 是 25 ℃ 的约 54 倍 */
const kw25 = waterIonProduct(25);
const kw100 = waterIonProduct(100);
ok(kw100.Kw / kw25.Kw > 50, `100 ℃ 的 Kw 是 25 ℃ 的 ${(kw100.Kw / kw25.Kw).toFixed(0)} 倍（升温右移）`);
ok(Math.abs(kw25.neutralPh - 7.0) < 0.01, '25 ℃ 中性 pH = 7.00');
ok(kw100.neutralPh < 6.5, `100 ℃ 中性 pH = ${kw100.neutralPh.toFixed(2)}（不是 7 —— 中性 pH 随温度变）`);

/* 表里没有的温度要报缺，不插值 */
ok(!waterIonProduct(37).ok, '37 ℃ 不在 Kw 表里，报缺不插值');

console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
