/* 离子反应模块测试 —— 全部用课本必修1 第一章 第二节的原题和原文例子。
 *
 *   分五部分：
 *     一、shouldSplit（拆谁不拆谁）—— 课本第 1671-1673 行的判据
 *     二、isElectrolyte —— 课本练习第 2 题四个选项
 *     三、ionize —— 课本第 1593 行五例 + 思考与讨论三碱
 *     四、ionsCoexist —— 课本练习第 4 题型
 *     五、toIonicEquation —— 课本第 1670/1700/1707/1718 行 + 练习第 3 题四选项
 *     六、跨模块：铜不置换酸中氢，靠九下的金属活动性顺序判
 */
import {
  shouldSplit, isElectrolyte, ionize, ionCharge,
  ionPairCoexist, ionsCoexist, toIonicEquation,
  STRONG_ACIDS, STRONG_BASES, WEAK_ACIDS, WEAK_BASES, GASES, EXTRA_SOLUBLE_SALTS,
} from './lib/chem/ionic.mjs';
import { canDisplaceHydrogen } from './lib/chem/activity.mjs';
import { CATIONS, ANIONS } from './lib/chem/solubility.mjs';

/* 离子方程式的项顺序不作为判据 —— 课本自己也不统一
 *   （见 ionic.mjs 里 fmt() 的注释）。这里把两边各项排序后比较，
 *   保证「项对了、系数对了」但不纠结谁写在前面。 */
const norm = (ionic) => {
  const [l, r] = String(ionic).split(' = ');
  const side = (s) => s.split(' + ').sort().join(' + ');
  return `${side(l || '')} = ${side(r || '')}`;
};

let pass = 0, fail = 0;
const T = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log(`  ✗ ${name}\n      got  ${g}\n      want ${w}`); }
};
const Ttrue = (name, cond, extra = '') => {
  if (cond) { pass++; } else { fail++; console.log(`  ✗ ${name} ${extra}`); }
};

/* ══════════ 一、拆谁不拆谁 ══════════ */
console.log('一、shouldSplit');
{
  // 拆的
  for (const f of ['HCl', 'H2SO4', 'HNO3']) T(`${f} 强酸拆`, shouldSplit(f).split, true);
  for (const f of ['NaOH', 'KOH', 'Ba(OH)2', 'Ca(OH)2']) T(`${f} 强碱拆`, shouldSplit(f).split, true);
  for (const f of ['NaCl', 'KNO3', 'Na2CO3', 'CuSO4', 'AgNO3', 'BaCl2', 'Na2SO4', 'FeCl3']) {
    T(`${f} 可溶盐拆`, shouldSplit(f).split, true);
  }
  for (const f of ['CH3COONa', 'CH3COOK', 'CH3COONH4']) T(`${f} 有机酸盐拆`, shouldSplit(f).split, true);

  // 不拆的 —— 难溶
  for (const f of ['BaSO4', 'AgCl', 'CaCO3', 'BaCO3', 'Cu(OH)2', 'Fe(OH)3', 'Mg(OH)2']) {
    T(`${f} 难溶不拆`, shouldSplit(f).split, false);
  }
  // 不拆的 —— 弱电解质
  for (const f of ['CH3COOH', 'HClO', 'HF', 'H2S', 'NH3·H2O']) T(`${f} 弱电解质不拆`, shouldSplit(f).split, false);
  // 不拆的 —— 水、气体、单质
  T('H2O 不拆', shouldSplit('H2O').split, false);
  for (const f of ['CO2', 'SO2', 'H2', 'Cl2', 'NH3']) T(`${f} 气体不拆`, shouldSplit(f).split, false);
  for (const f of ['Cu', 'Fe', 'Zn', 'Ag']) T(`${f} 单质不拆`, shouldSplit(f).split, false);
  // 不拆的 —— 氧化物（恰好两种元素且含氧）
  for (const f of ['MgO', 'CuO', 'Fe2O3', 'Al2O3', 'H2O2']) T(`${f} 氧化物不拆`, shouldSplit(f).split, false);

  /* 关键反例：H2SO4 / CuSO4 都是「以 O 结尾」但不是氧化物。
   *   我第一版用正则 `/^(?:[A-Z][a-z]?\d*)+O\d*$/` 判，这两个全被吞成氧化物，
   *   于是 CuO + H2SO4 一个离子都没拆、输出等于输入 —— 不报错但答案悄悄错。
   *   这几条是那个 bug 的回归锁。 */
  T('H2SO4 不是氧化物（以 O 结尾但 3 种元素）', shouldSplit('H2SO4').kind, '强酸');
  T('CuSO4 不是氧化物（以 O 结尾但 3 种元素）', shouldSplit('CuSO4').kind, '可溶性盐');
  T('Na2CO3 不是氧化物', shouldSplit('Na2CO3').kind, '可溶性盐');
  T('CaCO3 不是氧化物（是难溶盐）', shouldSplit('CaCO3').split, false);
  T('CaCO3 走溶解性表判难溶', shouldSplit('CaCO3').kind.includes('难溶'), true);

  // H2CO3 特殊
  T('H2CO3 不拆', shouldSplit('H2CO3').split, false);
  T('H2CO3 的 reason 点出应写成 H2O + CO2', shouldSplit('H2CO3').reason.includes('CO₂'), true);

  // 报缺
  const unk = shouldSplit('XxYy2');
  T('未知物报缺', unk.ok, false);
  T('未知物报缺给理由', typeof unk.reason, 'string');
}

/* ══════════ 二、电解质（课本练习第 2 题） ══════════ */
console.log('二、isElectrolyte');
{
  /* 课本练习第 2 题四个选项，逐条判：
   *   A. KNO3 固体不导电，所以 KNO3 不是电解质     → 错
   *   B. 铜丝、石墨均能导电，所以它们都是电解质     → 错（单质）
   *   C. 熔融的 MgCl2 能导电，所以 MgCl2 是电解质   → 对
   *   D. NaCl 溶于水，在通电条件下才能发生电离      → 错（溶于水即电离）
   */
  T('A：KNO3 是电解质（固体不导电也是）', isElectrolyte('KNO3').isElectrolyte, true);
  T('B：Cu 不是电解质（单质）', isElectrolyte('Cu').isElectrolyte, false);
  T('B：石墨不是化合物 → C 也一样', isElectrolyte('C').isElectrolyte, false);
  T('C：MgCl2 是电解质', isElectrolyte('MgCl2').isElectrolyte, true);

  // 课本第 1479-1480 行明文六个
  for (const f of ['HCl', 'H2SO4', 'NaOH', 'Ca(OH)2', 'NaCl', 'KNO3']) {
    T(`课本明文 ${f} 是电解质`, isElectrolyte(f).isElectrolyte, true);
  }
  // 弱电解质也算电解质
  for (const f of ['CH3COOH', 'NH3·H2O']) T(`${f} 弱电解质也是电解质`, isElectrolyte(f).isElectrolyte, true);
  // 氧化物报缺（CO2 水溶液导电是因为生成酸，不是自身电离 —— 课本没明说）
  const co2 = isElectrolyte('CO2');
  T('CO2 报缺（不硬判）', co2.ok, false);
}

/* ══════════ 三、电离方程式（课本第 1593 行） ══════════ */
console.log('三、ionize');
{
  const want = {
    NaCl: 'NaCl = Na+ + Cl-',
    KNO3: 'KNO3 = K+ + NO3-',
    HCl: 'HCl = H+ + Cl-',
    H2SO4: 'H2SO4 = 2H+ + SO42-',
    HNO3: 'HNO3 = H+ + NO3-',
  };
  for (const [f, e] of Object.entries(want)) T(`${f} 电离式`, ionize(f).equation, e);

  // 思考与讨论：NaOH、Ca(OH)2、Ba(OH)2
  T('NaOH 电离式', ionize('NaOH').equation, 'NaOH = Na+ + OH-');
  T('Ca(OH)2 电离式', ionize('Ca(OH)2').equation, 'Ca(OH)2 = Ca2+ + 2OH-');
  T('Ba(OH)2 电离式', ionize('Ba(OH)2').equation, 'Ba(OH)2 = Ba2+ + 2OH-');

  // 从电离角度认识酸：阳离子全部是 H+
  T('H2SO4 电离出的阳离子只有 H', ionize('H2SO4').cation.sym, 'H');
  T('H2SO4 电离出 2 个 H+', ionize('H2SO4').cation.n, 2);
  T('H2SO4 的阴离子电荷 -2', ionize('H2SO4').anion.charge, -2);
  T('Na2CO3 电离出 2 个 Na+', ionize('Na2CO3').cation.n, 2);
  T('Na2CO3 的阴离子是 CO3', ionize('Na2CO3').anion.sym, 'CO3');
  T('CH3COONa 电离式', ionize('CH3COONa').equation, 'CH3COONa = Na+ + CH3COO-');
}

/* ══════════ 四、离子共存（课本练习第 4 题型） ══════════ */
console.log('四、ionsCoexist');
{
  const cases = [
    [['H+', 'Na+', 'SO42-', 'Cl-'], true, '都强电解质且不生成沉淀气体水'],
    [['K+', 'NO3-', 'Na+', 'Cl-'], true, '全可溶'],
    [['H+', 'CO32-', 'Na+', 'Cl-'], false, 'H+ + CO32- 放 CO2'],
    [['H+', 'HCO3-', 'Na+', 'Cl-'], false, 'H+ + HCO3- 放 CO2'],
    [['Ba2+', 'SO42-', 'H+', 'Cl-'], false, 'BaSO4 沉淀'],
    [['Cu2+', 'OH-', 'Na+', 'Cl-'], false, 'Cu(OH)2 沉淀'],
    [['Ag+', 'Cl-', 'Na+', 'NO3-'], false, 'AgCl 沉淀'],
    [['H+', 'OH-', 'Na+', 'Cl-'], false, 'H2O'],
    [['NH4+', 'OH-', 'Na+', 'Cl-'], false, 'NH3·H2O'],
    [['H+', 'CH3COO-', 'Na+', 'Cl-'], false, 'CH3COOH 弱酸'],
    [['Fe2+', 'Cl-', 'Na+', 'SO42-'], true, 'FeCl2 可溶、Na2SO4 可溶'],
    [['Mg2+', 'NO3-', 'K+', 'Cl-'], true, '全可溶'],
  ];
  for (const [set, want, why] of cases) {
    const r = ionsCoexist(set);
    T(`共存 ${set.join(' ')}（${why}）`, r.ok && r.coexist, want);
  }

  // 沉淀产物要报出来
  const cu = ionPairCoexist('Cu2+', 'OH-');
  T('Cu2+ + OH- 判沉淀', cu.kind, '沉淀');
  const ba = ionPairCoexist('Ba2+', 'SO42-');
  T('Ba2+ + SO42- 判沉淀', ba.kind, '沉淀');
  // 同号不反应
  T('Na+ 与 K+ 同号共存', ionPairCoexist('Na+', 'K+').coexist, true);
  T('Cl- 与 NO3- 同号共存', ionPairCoexist('Cl-', 'NO3-').coexist, true);
  // 报缺
  const unk = ionPairCoexist('Fe3+', 'SCN-');
  T('Fe3+ + SCN- 报缺（SCN 不在溶解性表）', unk.ok, false);
}

/* ══════════ 五、离子方程式（四步法） ══════════ */
console.log('五、toIonicEquation');
{
  const cases = [
    /* 课本第 1670 行原例 */
    ['Na2SO4 + BaCl2 = 2NaCl + BaSO4', 'Ba2+ + SO42- = BaSO4'],
    /* 课本第 1718 行原例：Zn 与稀硫酸 */
    ['Zn + H2SO4 = ZnSO4 + H2', 'Zn + 2H+ = Zn2+ + H2'],
    /* 课本第 1700 行四个中和，离子方程式全相同 */
    ['HCl + NaOH = NaCl + H2O', 'H+ + OH- = H2O'],
    ['HCl + KOH = KCl + H2O', 'H+ + OH- = H2O'],
    ['H2SO4 + 2NaOH = Na2SO4 + 2H2O', 'H+ + OH- = H2O'],
    ['H2SO4 + 2KOH = K2SO4 + 2H2O', 'H+ + OH- = H2O'],
    /* 其余常规 */
    ['CaCO3 + 2HCl = CaCl2 + H2O + CO2', 'CaCO3 + 2H+ = CO2 + Ca2+ + H2O'],
    ['Na2CO3 + 2HCl = 2NaCl + H2O + CO2', 'CO32- + 2H+ = CO2 + H2O'],
    ['Cu + 2AgNO3 = Cu(NO3)2 + 2Ag', '2Ag+ + Cu = 2Ag + Cu2+'],
    ['CuO + H2SO4 = CuSO4 + H2O', 'CuO + 2H+ = Cu2+ + H2O'],
    ['Fe2O3 + 6HCl = 2FeCl3 + 3H2O', 'Fe2O3 + 6H+ = 2Fe3+ + 3H2O'],
    ['CH3COOH + NaOH = CH3COONa + H2O', 'CH3COOH + OH- = CH3COO- + H2O'],
  ];
  for (const [eq, want] of cases) {
    const r = toIonicEquation(eq);
    T(`离子式 ${eq}`, r.ok ? norm(r.ionic) : `缺:${r.reason}`, norm(want));
    Ttrue(`电荷守恒 ${eq}`, r.ok && r.charge.balanced, r.ok ? `${r.charge.left}/${r.charge.right}` : r.reason);
  }

  /* 课本第 1703-1706 行：「4 个中和反应化学方程式不同，
   *   但它们的离子方程式却是相同的」—— 这是「离子方程式表示一类反应」的证据。 */
  const neutrals = [
    'HCl + NaOH = NaCl + H2O',
    'HCl + KOH = KCl + H2O',
    'H2SO4 + 2NaOH = Na2SO4 + 2H2O',
    'H2SO4 + 2KOH = K2SO4 + 2H2O',
  ].map(e => norm(toIonicEquation(e).ionic));
  T('四个中和的离子式全相同', new Set(neutrals).size, 1);
  T('四个中和的离子式就是 H+ + OH- = H2O', neutrals[0], norm('H+ + OH- = H2O'));

  /* 课本练习第 3 题四个选项，逐条判错在哪 */
  // A. Cu + 2H+ = Cu2+ + H2↑ —— 铜不置换酸中氢
  T('练习3-A：Cu 不能置换酸中氢（所以 A 错）', canDisplaceHydrogen('Cu'), false);
  // B. MgO + 2H+ = Mg2+ + H2O —— 对，我们算出来的就是它（顺序不同）
  const mg = toIonicEquation('MgO + 2HCl = MgCl2 + H2O');
  Ttrue('练习3-B：MgO + 2H+ = Mg2+ + H2O 能算出来', mg.ok);
  T('练习3-B：含 MgO、Mg2+、H2O 三样',
    ['MgO', 'Mg2+', 'H2O'].every(x => mg.ionic.includes(x)), true);
  // C. Cu + Ag+ = Cu2+ + Ag —— 电荷不平（左 +1，右 +2）
  T('练习3-C：左电荷 +1', ionCharge('Ag+'), 1);
  T('练习3-C：右电荷 +2（与左不等，所以 C 错）', ionCharge('Cu2+'), 2);
  // D. CaCO3 + 2H+ = Ca2+ + H2CO3 —— H2CO3 应写成 H2O + CO2
  T('练习3-D：H2CO3 不该以分子形式出现',
    shouldSplit('H2CO3').reason.includes('CO₂'), true);
  const dRight = toIonicEquation('CaCO3 + 2HCl = CaCl2 + H2O + CO2');
  Ttrue('练习3-D：正确写法含 H2O 和 CO2 而不含 H2CO3',
    dRight.ok && dRight.ionic.includes('CO2') && !dRight.ionic.includes('H2CO3'));
}

/* ══════════ 六、跨模块自检 ══════════ */
console.log('六、跨模块');
{
  // 溶解性表 14 阳 × 5 阴，符号翻译表必须全覆盖（否则共存判定会有洞）
  const catSym = { H: 'H+', NH4: 'NH4+', K: 'K+', Na: 'Na+', Ag: 'Ag+', Ba: 'Ba2+', Ca: 'Ca2+', Mg: 'Mg2+', Mn: 'Mn2+', Zn: 'Zn2+', Cu: 'Cu2+', Fe2: 'Fe2+', Fe3: 'Fe3+', Al: 'Al3+' };
  const anSym = { OH: 'OH-', NO3: 'NO3-', Cl: 'Cl-', SO4: 'SO42-', CO3: 'CO32-' };
  const missC = CATIONS.filter(c => ionCharge(catSym[c]) === null);
  const missA = ANIONS.filter(a => ionCharge(anSym[a]) === null);
  T('14 个阳离子符号全能翻出电荷', missC, []);
  T('5 个阴离子符号全能翻出电荷', missA, []);

  /* 电荷数值必须和溶解性表里隐含的电荷一致 ——
   *   阳离子键名里的数字就是电荷（Fe2→2、Fe3→3、Ba→2），
   *   这条能抓住「电荷表抄错」这种低级但致命的错。 */
  const catCharge = { H: 1, NH4: 1, K: 1, Na: 1, Ag: 1, Ba: 2, Ca: 2, Mg: 2, Mn: 2, Zn: 2, Cu: 2, Fe2: 2, Fe3: 3, Al: 3 };
  const badC = CATIONS.filter(c => ionCharge(catSym[c]) !== catCharge[c]);
  T('阳离子电荷与键名一致', badC, []);

  /* 全部 70 格都能判共存（不报缺）—— 除了溶解性表标 '—' 的那几格
   *   （那些是「不存在或遇水分解」，报不共存也是对的）。 */
  let gaps = [];
  for (const c of CATIONS) for (const a of ANIONS) {
    const r = ionPairCoexist(catSym[c], anSym[a]);
    if (!r.ok) gaps.push(`${c}-${a}: ${r.reason}`);
  }
  T('70 格离子对全能判（无报缺）', gaps, []);

  // 课本第 1710-1714 行：离子反应条件 = 复分解条件，与九下 metathesis 一致
  T('Cu2+ + OH- 与 metathesis 判的一致（都判不共存）',
    ionPairCoexist('Cu2+', 'OH-').coexist, false);
}

console.log(`\n═══ 离子反应：${pass} 通过 / ${fail} 失败 ═══`);
