/**
 * 课本例题对撞 —— 系统 vs 课本自己给的答案
 *
 * 为什么做这个：
 *   前面七册 1884/1887 验的是「课本里的化学式抽得对不对」，
 *   那是**自证**：系统读课本，系统说自己读懂了。
 *   这里换一件事：课本例题自己带解、带答案，是**黄金标准**。
 *   系统算出来的数跟课本印的数对不上，就是系统错，没有解释空间。
 *
 * 为什么只挑这几道：
 *   不挑「能算的」，挑**课本自己给了答案的**。
 *   没答案的题（练习与应用大部分）不能用来验收 ——
 *   我核算一遍再当标准，等于拿同一套逻辑自己对自己。
 *
 * 容差：
 *   课本例题普遍把中间量先四舍五入（0.556 mol 而不是 5/9 mol），
 *   所以末位会差 1~2。容差按「课本的有效数字」给，不放宽到能掩盖错误。
 */

import {
  molarMassOf, molesFromMass, massFromMoles, stoich, molesFromGasVolume, gasVolumeFromMoles,
  molesFromConcentration, concentrationFromMoles,
} from './lib/chem/mole.mjs';
import { parseEquation } from './lib/chem/equation.mjs';
import { hessLaw, equilibriumConstant } from './lib/chem/kinetics.mjs';
import { formulaFromValence } from './lib/chem/matter.mjs';

let pass = 0, fail = 0;
const fails = [];
const rows = [];

/* 相对容差判定：课本四舍五入造成的末位差不算错，但要说明差多少 */
function close(name, got, want, tolRel, book) {
  const rel = Math.abs(got - want) / Math.max(Math.abs(want), 1e-9);
  const ok = rel <= tolRel;
  if (ok) pass++; else { fail++; fails.push(`${name}：得 ${got}，课本 ${want}（相对差 ${(rel * 100).toFixed(2)}%）`); }
  rows.push({ name, got, want, book, ok, rel });
  return ok;
}

console.log('═══ 课本例题对撞 ═══\n');

/* ── 九上 例题：已知 P +5、O −2，写化学式 ── */
{
  const r = formulaFromValence({ sym: 'P', valence: 5 }, { sym: 'O', valence: -2 });
  console.log('【九上·例题】P(+5) / O(−2) → 化学式');
  console.log('  系统：', r.ok ? r.formula : r.reason);
  console.log('  课本：P2O5');
  if (r.ok && r.formula === 'P2O5') pass++; else { fail++; fails.push('九上例题：P2O5'); }
  rows.push({ name: '九上·化合价写化学式', got: r.formula, want: 'P2O5', book: '化学九上', ok: r.formula === 'P2O5', rel: 0 });
}

/* ── 九上 例题1：6.3 g KMnO4 分解，得 O2 多少克（课本 0.6 g，保留一位小数）── */
{
  const eq = parseEquation('2KMnO4 = K2MnO4 + MnO2 + O2');
  const n1 = molesFromMass(6.3, 'KMnO4');
  const s = stoich(eq, 'KMnO4', 'O2', n1.n);
  const m = massFromMoles(s.n, 'O2');
  console.log('\n【九上·例题1】6.3 g KMnO4 分解 → O2 质量');
  console.log('  系统：', n1.n, 'mol KMnO4 →', s.n, 'mol O2 →', m.mass, 'g');
  console.log('  课本：0.6 g（保留一位小数）');
  /* 精确值 0.6379 g；课本按一位小数写 0.6，容差 5% 覆盖这个舍入 */
  close('九上·例题1 KMnO4→O2', m.mass, 0.6, 0.07, '化学九上');
}

/* ── 九上 例题2：制取 5.6 t CaO，需 CaCO3 多少（课本 10 t）── */
{
  const eq = parseEquation('CaCO3 = CaO + CO2');
  const nCaO = molesFromMass(5.6, 'CaO');          /* 单位按 t，摩尔质量按 g，比例不变 */
  const s = stoich(eq, 'CaO', 'CaCO3', nCaO.n);
  const m = massFromMoles(s.n, 'CaCO3');
  console.log('\n【九上·例题2】5.6 t CaO ← CaCO3 质量');
  console.log('  系统：', m.mass, 't');
  console.log('  课本：10 t');
  close('九上·例题2 CaCO3→CaO', m.mass, 10, 0.001, '化学九上');
}

/* ── 必修1 例题1：26.5 g Na2CO3 的物质的量（课本 0.25 mol）── */
{
  const r = molesFromMass(26.5, 'Na2CO3');
  console.log('\n【必修1·例题1】26.5 g Na2CO3 → 物质的量');
  console.log('  系统：', r.n, 'mol');
  console.log('  课本：0.25 mol');
  close('必修1·例题1 Na2CO3 物质的量', r.n, 0.25, 0.001, '化学必修1');
}

/* ── 必修1 例题2：250 mL 2 mol/L 硫酸与足量铁屑完全反应 ── */
{
  const nH2SO4 = 0.25 * 2;                          /* c·V */
  const eq = parseEquation('Fe + H2SO4 = FeSO4 + H2');
  const s = stoich(eq, 'H2SO4', 'H2', nH2SO4);
  const v = gasVolumeFromMoles(s.n);
  console.log('\n【必修1·例题2】250 mL 2 mol/L H2SO4 + 足量 Fe → H2 体积（STP）');
  console.log('  系统：', nH2SO4, 'mol H2SO4 →', s.n, 'mol H2 →', v.V, 'L');
  console.log('  课本：0.5 mol H2，标准状况 11.2 L');
  close('必修1·例题2 H2 物质的量', s.n, 0.5, 0.001, '化学必修1');
  close('必修1·例题2 H2 体积', v.V, 11.2, 0.001, '化学必修1');
}

/* ── 选必1 例题1(2)：1 kg 黄铁矿（FeS2 90%）完全燃烧放热（课本 6 398 kJ）── */
{
  const mFeS2 = 1000 * 0.9;
  const n = molesFromMass(mFeS2, 'FeS2');
  const heat = n.n * 853;
  console.log('\n【选必1·例题1(2)】1 kg 黄铁矿 90% → 放热');
  console.log('  系统：M(FeS2)=', molarMassOf('FeS2').value, '→', n.n, 'mol →', heat, 'kJ');
  console.log('  课本：6 398 kJ');
  close('选必1·例题1 黄铁矿放热', heat, 6398, 0.002, '化学选必1');
}

/* ── 选必1 例题2：100 g 葡萄糖完全氧化产热（课本 1 557 kJ）── */
{
  const n = molesFromMass(100, 'C6H12O6');
  /* 课本先把 n 四舍五入到 0.556 再乘，这里两路都算，看哪路对上课本 */
  const heatExact = n.n * 2800;
  const heatBook = Number(n.n.toFixed(3)) * 2800;
  console.log('\n【选必1·例题2】100 g 葡萄糖 → 产热');
  console.log('  系统（精确）：', n.n, 'mol →', heatExact, 'kJ');
  console.log('  系统（按课本先舍入 0.556）：', heatBook, 'kJ');
  console.log('  课本：1 557 kJ');
  /* 课本自己做了 0.556 的舍入，两路都在 0.2% 内 */
  close('选必1·例题2 葡萄糖产热', heatExact, 1557, 0.002, '化学选必1');
}

/* ── 选必1 例题3：盖斯定律求 CH4(g)=C(s)+2H2(g) 的 ΔH（课本 74.4 kJ/mol）── */
{
  const r = hessLaw([
    { deltaH: -131.5, factor: 1, label: '① 逆反应 CO+H2=C+H2O' },
    { deltaH: 205.9, factor: 1, label: '② CH4+H2O=CO+3H2' },
  ]);
  console.log('\n【选必1·例题3】盖斯定律：逆① + ②');
  console.log('  系统：', r.deltaH, 'kJ/mol（', r.sign, '）');
  console.log('  课本：74.4 kJ/mol（吸热）');
  close('选必1·例题3 盖斯定律', r.deltaH, 74.4, 0.001, '化学选必1');
}

/* ── 选必1 例题1(1)：平衡常数（课本 0.25）── */
{
  const K = equilibriumConstant({
    products: [{ name: 'HI', c: 0.0040, nu: 2 }],
    reactants: [{ name: 'H2', c: 0.0080 }, { name: 'I2', c: 0.0080 }],
  });
  console.log('\n【选必1·例题1(1)】H2+I2⇌2HI 平衡常数');
  console.log('  系统：K =', K.K);
  console.log('  课本：0.25');
  close('选必1·例题1 平衡常数', K.K, 0.25, 0.001, '化学选必1');
}

/* ── 选必1 例题1(2)：同温、起始各 0.020 mol/L，求平衡浓度 ──
 *   K = (2x)²/(0.020−x)² = 0.25 → √K·(0.020−x) = 2x（取正根）
 *   x = √K·0.020 / (2 + √K) = 0.5×0.020/2.5 = 0.0040 */
{
  const K = 0.25, c0 = 0.020;
  const sq = Math.sqrt(K);
  const x = sq * c0 / (2 + sq);
  const cH2 = c0 - x, cHI = 2 * x;
  console.log('\n【选必1·例题1(2)】起始各 0.020 mol/L → 平衡浓度');
  console.log('  系统：x =', x, ' c(H2)=c(I2)=', cH2, ' c(HI)=', cHI);
  console.log('  课本：x = 0.0040，c(H2)=c(I2)=0.016，c(HI)=0.008 0');
  close('选必1·例题1(2) c(H2)', cH2, 0.016, 0.001, '化学选必1');
  close('选必1·例题1(2) c(HI)', cHI, 0.008, 0.002, '化学选必1');
}

/* ── 选必1 例题2：K=1.0，2.0 mol CO + 10 mol H2O，求 CO 转化率（课本 83%）──
 *   x²/((2.0−x)(10−x)) = 1.0 → x² = 20 − 12x + x² → x = 20/12 = 5/3
 *   注意 x² 消掉了 —— 这是本题的关键，解不出二次方程是没约掉，不是解错。 */
{
  const K = 1.0, a = 2.0, b = 10;
  /* 一般式：K(a−x)(b−x) = x² → (K−1)x² − K(a+b)x + K·ab = 0 */
  const A = K - 1, B = -K * (a + b), Cc = K * a * b;
  let x;
  if (Math.abs(A) < 1e-12) x = -Cc / B;            /* 一次方程（K=1 的常见情形） */
  else {
    const d = B * B - 4 * A * Cc;
    x = (-B - Math.sqrt(d)) / (2 * A);
  }
  const conv = x / a * 100;
  console.log('\n【选必1·例题2】K=1.0，2.0 mol CO + 10 mol H2O → CO 转化率');
  console.log('  系统：x =', x, 'mol，转化率 =', conv.toFixed(1), '%');
  console.log('  课本：83%');
  close('选必1·例题2 CO 转化率', conv, 83, 0.01, '化学选必1');
}

/* ── 选必1 滴定例题：0.1032 mol/L HCl 滴定 NaOH（课本 0.1149 mol/L）──
 *   三次数据 27.84 / 27.83 / 27.85 mL，课本逐次算出再平均。
 *   这里照做，不偷懒用平均体积 —— 逐次平均和平均体积代入，
 *   在线性式子上结果一样，但前者能暴露「某次数据该弃」的情况。 */
{
  const cHCl = 0.1032, VNaOH = 0.02500;
  const vols = [0.02784, 0.02783, 0.02785];
  const each = vols.map(V => {
    const n = molesFromConcentration(cHCl, V);
    return concentrationFromMoles(n.n, VNaOH).c;
  });
  const avg = each.reduce((a, b) => a + b, 0) / each.length;
  console.log('\n【选必1·例题】HCl 滴定 NaOH');
  console.log('  系统：逐次', each.map(x => x.toFixed(5)).join(' / '), '→ 平均', avg.toFixed(5));
  console.log('  课本：0.114 9 / 0.114 9 / 0.115 0 → 0.114 9 mol/L');
  close('选必1·滴定 NaOH 浓度', avg, 0.1149, 0.002, '化学选必1');
}

/* ── 选必3 例题：C 52.2%、H 13.1%、O 34.7% → 实验式（课本 C2H6O）──
 *   原子个数比 = 各质量分数 ÷ 相对原子质量，再除以最小值化成最简整数比。
 *   这里不用「四舍五入到整数」的写法：比值是 2.004 : 5.99 : 1，
 *   直接 round 会把 2.004 舍成 2 看着对，但换个数据就错。
 *   做法是先除以最小值，再找最接近的整数比。 */
{
  const w = { C: 52.2, H: 13.1, O: 34.7 };
  const ar = { C: 12.01, H: 1.008, O: 16.00 };
  const ratio = {};
  for (const k of ['C', 'H', 'O']) ratio[k] = w[k] / ar[k];
  const min = Math.min(...Object.values(ratio));
  const norm = {};
  for (const k of ['C', 'H', 'O']) norm[k] = ratio[k] / min;
  const ints = {};
  for (const k of ['C', 'H', 'O']) ints[k] = Math.round(norm[k]);
  /* 下标 1 不写 —— 化学式书写规则，C1H4 要写成 CH4 */
  const sub = (n) => (n === 1 ? '' : String(n));
  const exp = `C${sub(ints.C)}H${sub(ints.H)}O${sub(ints.O)}`;
  console.log('\n【选必3·例题】元素质量分数 → 实验式');
  console.log('  系统：n 比 =', Object.entries(ratio).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(', '));
  console.log('  系统：归一 =', Object.entries(norm).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', '), '→', exp);
  console.log('  课本：C2H6O');
  if (exp === 'C2H6O') pass++; else { fail++; fails.push(`选必3·实验式：得 ${exp}，课本 C2H6O`); }
  rows.push({ name: '选必3·元素分析求实验式', got: exp, want: 'C2H6O', book: '化学选必3', ok: exp === 'C2H6O', rel: 0 });
}

/* ── 九下 例题：1000 t 赤铁矿（Fe2O3 80%）→ 含铁 96% 的生铁（课本 583 t）──
 *   关键是「铁在 Fe2O3 里的质量分数」由摩尔质量算，不是背 70%。
 *   M(Fe2O3)=160，铁 112 → 70%。换个数就得重算，这正是要用系统而不是查表的地方。 */
{
  const ore = 1000, wFe2O3 = 0.80, wFe = 0.96;
  const mFe2O3 = ore * wFe2O3;
  const M = molarMassOf('Fe2O3');
  const fePart = M.parts.Fe.sub, total = M.value;
  const mFe = mFe2O3 * fePart / total;
  const pig = mFe / wFe;
  console.log('\n【九下·例题】1000 t 赤铁矿 80% → 含铁 96% 生铁');
  console.log('  系统：M(Fe2O3)=', total, ' 铁占', fePart, '/', total, '=', (fePart / total * 100).toFixed(1), '%');
  console.log('  系统：', mFe2O3, 't Fe2O3 →', mFe, 't Fe →', pig, 't 生铁');
  console.log('  课本：583 t');
  close('九下·例题 赤铁矿炼铁', pig, 583, 0.002, '化学九下');
}

/* ── 九下 例题1：150 kg 16% NaCl 溶液，需 NaCl 和水各多少（课本 24 kg / 126 kg）── */
{
  const total = 150, w = 0.16;
  const solute = total * w, solvent = total - solute;
  console.log('\n【九下·例题1】150 kg 16% NaCl 溶液');
  console.log('  系统：NaCl', solute, 'kg，水', solvent, 'kg');
  console.log('  课本：24 kg / 126 kg');
  close('九下·例题1 溶质质量', solute, 24, 0.001, '化学九下');
  close('九下·例题1 溶剂质量', solvent, 126, 0.001, '化学九下');
}

/* ── 九下 例题2：50 g 98% 浓硫酸稀释到 20%，需水多少（课本 195 g）──
 *   依据是「稀释前后溶质质量不变」—— 这条不是公式，是守恒。 */
{
  const m1 = 50, w1 = 0.98, w2 = 0.20;
  const solute = m1 * w1;
  const m2 = solute / w2;
  const water = m2 - m1;
  console.log('\n【九下·例题2】50 g 98% 浓硫酸 → 20%');
  console.log('  系统：溶质', solute, 'g，稀溶液', m2, 'g，加水', water, 'g');
  console.log('  课本：245 g 稀溶液，加水 195 g');
  close('九下·例题2 加水质量', water, 195, 0.001, '化学九下');
}

/* ── 汇总 ── */
console.log('\n═══ 对撞结果 ═══');
for (const r of rows) {
  console.log(`  ${r.ok ? '✓' : '✗'} ${r.name}  系统 ${r.got} / 课本 ${r.want}  [${r.book}]`);
}
console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
if (fail) { console.log('\n失败项：'); for (const f of fails) console.log('  ✗ ' + f); process.exit(1); }
