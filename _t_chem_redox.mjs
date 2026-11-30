/* 氧化还原反应 —— 人教版化学必修1 第一章 第三节
 *
 *   这个测试的重心不是「能不能判对几道题」，而是**化合价推断的边界**。
 *   因为氧化还原的判定完全建在化合价上：价错了，结论就错，而且错得看不出来。
 *   所以下面把「不预设就自动对」的那批（过氧化物、金属氢化物、OF₂、
 *   混合价态、同一式子里多价）逐个钉住。
 */

import {
  valenceInFormula, analyzeRedox, ROLE, COMMON_OXIDANTS, COMMON_REDUCTANTS,
  isCommonOxidant, isCommonReductant,
} from './lib/chem/redox.mjs';

const cases = [];
const T = (name, got, want) => cases.push({ name, got, want, ok: JSON.stringify(got) === JSON.stringify(want) });

/* ══════════════════════════════════════════════════════════
 * 一、化合价推断
 * ══════════════════════════════════════════════════════════ */
const V = (f, e) => { const r = valenceInFormula(f, e); return r.ok ? r.valences : null; };

// ── 单质一律 0 价（定义，不是查表）──
T('N2 的 N=0', V('N2','N'), [0]);
T('Cl2 的 Cl=0', V('Cl2','Cl'), [0]);
T('O2 的 O=0', V('O2','O'), [0]);
T('Fe 的 Fe=0', V('Fe','Fe'), [0]);
T('S8 的 S=0', V('S8','S'), [0]);
T('P4 的 P=0', V('P4','P'), [0]);

// ── 常见氧化物/酸/碱/盐 ──
T('H2O 的 O=-2', V('H2O','O'), [-2]);
T('CO2 的 C=+4', V('CO2','C'), [4]);
T('SO2 的 S=+4', V('SO2','S'), [4]);
T('SO3 的 S=+6', V('SO3','S'), [6]);
T('H2SO4 的 S=+6', V('H2SO4','S'), [6]);
T('HNO3 的 N=+5', V('HNO3','N'), [5]);
T('NH3 的 N=-3', V('NH3','N'), [-3]);
T('CH4 的 C=-4', V('CH4','C'), [-4]);
T('Fe2O3 的 Fe=+3', V('Fe2O3','Fe'), [3]);
T('FeO 的 Fe=+2', V('FeO','Fe'), [2]);
T('MnO2 的 Mn=+4', V('MnO2','Mn'), [4]);
T('KMnO4 的 Mn=+7', V('KMnO4','Mn'), [7]);
T('K2MnO4 的 Mn=+6', V('K2MnO4','Mn'), [6]);
T('KClO3 的 Cl=+5', V('KClO3','Cl'), [5]);
T('NaClO 的 Cl=+1', V('NaClO','Cl'), [1]);
T('HClO 的 Cl=+1', V('HClO','Cl'), [1]);
T('Al2O3 的 Al=+3', V('Al2O3','Al'), [3]);
T('ZnCl2 的 Zn=+2', V('ZnCl2','Zn'), [2]);
T('AgNO3 的 Ag=+1', V('AgNO3','Ag'), [1]);
T('CaCO3 的 C=+4', V('CaCO3','C'), [4]);
T('NaHCO3 的 C=+4', V('NaHCO3','C'), [4]);

// ── 盐按离子团拆：Fe 的 +2/+3 靠电荷反推，不是查表 ──
T('FeSO4 的 Fe=+2', V('FeSO4','Fe'), [2]);
T('Fe2(SO4)3 的 Fe=+3', V('Fe2(SO4)3','Fe'), [3]);
T('FeCl2 的 Fe=+2', V('FeCl2','Fe'), [2]);
T('FeCl3 的 Fe=+3', V('FeCl3','Fe'), [3]);
T('CuSO4 的 Cu=+2', V('CuSO4','Cu'), [2]);
T('CuCl2 的 Cu=+2', V('CuCl2','Cu'), [2]);

/* ── 边界①：过氧化物。O 是 -1 不是 -2 ──
 *   靠「H 钉住、O 反推」自动得到，不需要例外表。
 *   如果优先级写反（先固定 O=-2），这里会错。 */
T('H2O2 的 O=-1', V('H2O2','O'), [-1]);
T('Na2O2 的 O=-1', V('Na2O2','O'), [-1]);
T('BaO2 的 O=-1', V('BaO2','O'), [-1]);
T('H2O2 的 H=+1', V('H2O2','H'), [1]);

/* ── 边界②：金属氢化物。H 是 -1 不是 +1 ──
 *   靠「金属钉住、H 反推」自动得到。 */
T('NaH 的 H=-1', V('NaH','H'), [-1]);
T('CaH2 的 H=-1', V('CaH2','H'), [-1]);
T('NaH 的 Na=+1', V('NaH','Na'), [1]);

/* ── 边界③：OF₂ 里 O 是 +2（唯一正价氧）──
 *   靠「F 钉住、O 反推」自动得到。 */
T('OF2 的 O=+2', V('OF2','O'), [2]);
T('OF2 的 F=-1', V('OF2','F'), [-1]);

/* ── 边界④：同一式子里同种元素两个价 ──
 *   NH₄NO₃ 的 N 是 -3（铵根）和 +5（硝酸根）。
 *   不拆离子团的话整体算会得 +1，错。 */
T('NH4NO3 的 N=[-3,+5]', V('NH4NO3','N'), [-3, 5]);
T('NH4NO3 的 H=+1', V('NH4NO3','H'), [1]);
T('(NH4)2SO4 的 N=-3', V('(NH4)2SO4','N'), [-3]);
T('NH4Cl 的 N=-3', V('NH4Cl','N'), [-3]);

/* ── 边界⑤：混合价态（平均价非整数）──
 *   Fe₃O₄ = FeO·Fe₂O₃，两个 +3 一个 +2，平均 +8/3。
 *   不能报「算错」，要报「混合价态」并给上下界。 */
{
  const r = valenceInFormula('Fe3O4', 'Fe');
  T('Fe3O4 报混合价态', r.mixed, true);
  T('Fe3O4 候选价 [2,3]', r.candidates, [2, 3]);
  T('Fe3O4 平均价 8/3', Math.abs(r.valences[0] - 8/3) < 1e-9, true);
}
{
  const r = valenceInFormula('Pb3O4', 'Pb');
  T('Pb3O4 报混合价态', r.mixed, true);
}

/* ── 边界⑥：算不出来就报缺，不猜 ── */
{
  const r = valenceInFormula('FeS', 'Fe');
  T('FeS 的 Fe 报缺', r.ok, false);   // S 也没有固定价，无从反推
}
{
  const r = valenceInFormula('H2O', 'Fe');
  T('H2O 里没有 Fe', r.ok, false);
}

/* ══════════════════════════════════════════════════════════
 * 二、氧化还原判定
 * ══════════════════════════════════════════════════════════ */
const R = (eq) => analyzeRedox(eq);

// ── 课本第 1895-1940 行给的三个例子 ──
{
  const r = R('2CuO + C = 2Cu + CO2');
  T('CuO+C 是氧化还原', r.isRedox, true);
  T('CuO+C 氧化剂 CuO', r.oxidants, ['CuO']);
  T('CuO+C 还原剂 C', r.reductants, ['C']);
  T('CuO+C 电子平衡', r.electrons.balanced, true);
}
{
  const r = R('Fe2O3 + 3CO = 2Fe + 3CO2');
  T('Fe2O3+CO 氧化剂', r.oxidants, ['Fe2O3']);
  T('Fe2O3+CO 还原剂', r.reductants, ['CO']);
  T('Fe2O3+CO 电子 6/6', [r.electrons.up, r.electrons.down], [6, 6]);
}
{
  const r = R('Fe + CuSO4 = FeSO4 + Cu');
  T('Fe+CuSO4 氧化剂', r.oxidants, ['CuSO4']);
  T('Fe+CuSO4 还原剂', r.reductants, ['Fe']);
  T('Fe+CuSO4 Fe 0→+2', r.changes.find(c => c.elem === 'Fe').delta, 2);
  T('Fe+CuSO4 Cu +2→0', r.changes.find(c => c.elem === 'Cu').delta, -2);
}

// ── 课本第 2156 行：2Na + Cl2 = 2NaCl ──
{
  const r = R('2Na + Cl2 = 2NaCl');
  T('Na+Cl2 氧化剂 Cl2', r.oxidants, ['Cl2']);
  T('Na+Cl2 还原剂 Na', r.reductants, ['Na']);
  T('Na+Cl2 电子 2/2', [r.electrons.up, r.electrons.down], [2, 2]);
}

/* ── 课本复习题第 3 题（第 2537-2544 行）：黑火药 ──
 *   原题：「S + 2KNO₃ + 3C = K₂S + N₂↑ + 3CO₂↑
 *          在该反应中，还原剂是___，氧化剂是___。」
 *   答案：还原剂 C，氧化剂 S 和 KNO₃。 */
{
  const r = R('S + 2KNO3 + 3C = K2S + N2 + 3CO2');
  T('黑火药 还原剂=C', r.reductants, ['C']);
  T('黑火药 氧化剂含 S', r.oxidants.includes('S'), true);
  T('黑火药 氧化剂含 KNO3', r.oxidants.includes('KNO3'), true);
  T('黑火药 电子 12/12', [r.electrons.up, r.electrons.down], [12, 12]);
  T('黑火药 S 0→-2', r.changes.find(c => c.elem === 'S').delta, -2);
  T('黑火药 N +5→0', r.changes.find(c => c.elem === 'N').delta, -5);
  T('黑火药 C 0→+4', r.changes.find(c => c.elem === 'C').delta, 4);
}

/* ── 课本复习题第 2 题（第 2531-2535 行）：维生素 C 把 Fe³⁺ 变 Fe²⁺ ──
 *   原题：「能帮助人体将食物中摄取的、不易吸收的 Fe³⁺ 转变为易吸收的 Fe²⁺，
 *          这说明维生素 C 具有___（填"氧化性"或"还原性"）。」
 *   答案：还原性。
 *   Fe³⁺→Fe²⁺ 是**降低**，所以维生素 C 是**还原剂**、具有还原性。 */
{
  const r = R('2FeCl3 + C6H8O6 = 2FeCl2 + C6H6O6 + 2HCl');
  if (r.ok) {
    T('维C 还原 Fe3+→Fe2+', r.changes.find(c => c.elem === 'Fe').delta, -1);
    T('维C 是还原剂', r.reductants.length > 0, true);
  } else {
    // 有机物价算不出时不该硬判，报缺也算对
    T('维C 有机物报缺不硬判', r.ok, false);
  }
}

// ── 非氧化还原：四大基本反应里的复分解和部分分解 ──
T('NaOH+HCl 非氧化还原', R('NaOH + HCl = NaCl + H2O').isRedox, false);
T('CaCO3 分解非氧化还原', R('CaCO3 = CaO + CO2').isRedox, false);
T('Na2CO3+2HCl 非氧化还原', R('Na2CO3 + 2HCl = 2NaCl + H2O + CO2').isRedox, false);

// ── 置换反应一定是氧化还原（图 1-14 的关系）──
T('Zn+H2SO4 是氧化还原', R('Zn + H2SO4 = ZnSO4 + H2').isRedox, true);
T('2Al+6HCl 是氧化还原', R('2Al + 6HCl = 2AlCl3 + 3H2').isRedox, true);
T('Fe+2HCl 是氧化还原', R('Fe + 2HCl = FeCl2 + H2').isRedox, true);

// ── 歧化反应：同一物质既氧化又还原 ──
{
  const r = R('Cl2 + H2O = HCl + HClO');
  T('Cl2+H2O 是氧化还原', r.isRedox, true);
  T('Cl2+H2O 歧化', r.ambiguous, ['Cl2']);
  T('Cl2+H2O 不列氧化剂', r.oxidants, []);
  T('Cl2+H2O 净值标 netOnly', r.electrons.netOnly, true);
}
{
  const r = R('2H2O2 = 2H2O + O2');
  T('H2O2 分解歧化', r.ambiguous, ['H2O2']);
}

// ── 同种元素一个变价、另一个不变 ──
{
  const r = R('Cu + 2H2SO4 = CuSO4 + SO2 + 2H2O');
  T('Cu+浓硫酸 氧化剂 H2SO4', r.oxidants, ['H2SO4']);
  T('Cu+浓硫酸 还原剂 Cu', r.reductants, ['Cu']);
  T('Cu+浓硫酸 S +6→+4', r.changes.find(c => c.elem === 'S').delta, -2);
  T('Cu+浓硫酸 电子 2/2', [r.electrons.up, r.electrons.down], [2, 2]);
}

// ── 氨的催化氧化（电子数大，验系数乘法）──
{
  const r = R('4NH3 + 5O2 = 4NO + 6H2O');
  T('NH3氧化 氧化剂 O2', r.oxidants, ['O2']);
  T('NH3氧化 还原剂 NH3', r.reductants, ['NH3']);
  T('NH3氧化 电子 20/20', [r.electrons.up, r.electrons.down], [20, 20]);
}

/* ── 电子平衡自检：所有上面判过的 redox 都必须平 ── */
{
  const eqs = [
    'Fe + CuSO4 = FeSO4 + Cu', '2Na + Cl2 = 2NaCl', 'S + 2KNO3 + 3C = K2S + N2 + 3CO2',
    '2CuO + C = 2Cu + CO2', 'Fe2O3 + 3CO = 2Fe + 3CO2', '3Fe + 2O2 = Fe3O4',
    'Zn + H2SO4 = ZnSO4 + H2', '2KMnO4 = K2MnO4 + MnO2 + O2',
    'Cu + 2H2SO4 = CuSO4 + SO2 + 2H2O', '4NH3 + 5O2 = 4NO + 6H2O',
    '2Al + 6HCl = 2AlCl3 + 3H2', 'C + O2 = CO2', '2FeCl3 + Cu = 2FeCl2 + CuCl2',
  ];
  const bad = [];
  for (const eq of eqs) {
    const r = R(eq);
    if (!r.ok) { bad.push(`${eq}:缺`); continue; }
    if (r.isRedox && !r.electrons.balanced) bad.push(`${eq}:${r.electrons.up}/${r.electrons.down}`);
  }
  T('全部 redox 电子平衡', bad, []);
}

/* ══════════════════════════════════════════════════════════
 * 三、课本第 2488-2492 行那张四行对照表
 * ══════════════════════════════════════════════════════════ */
T('氧化剂 电子=得到', ROLE.氧化剂.电子.includes('得到'), true);
T('氧化剂 化合价=降低', ROLE.氧化剂.化合价, '降低');
T('氧化剂 本身=被还原', ROLE.氧化剂.本身, '被还原');
T('氧化剂 反应=还原反应', ROLE.氧化剂.反应, '还原反应');
T('还原剂 电子=失去', ROLE.还原剂.电子.includes('失去'), true);
T('还原剂 化合价=升高', ROLE.还原剂.化合价, '升高');
T('还原剂 本身=被氧化', ROLE.还原剂.本身, '被氧化');
T('还原剂 反应=氧化反应', ROLE.还原剂.反应, '氧化反应');

/* ══════════════════════════════════════════════════════════
 * 四、课本第 2178-2180 行的常用清单
 *   原文：「常用作氧化剂的物质有 O₂、Cl₂、浓硫酸、HNO₃、KMnO₄、FeCl₃ 等；
 *          常用作还原剂的物质有活泼的金属单质如 Al、Zn、Fe，以及 C、H₂、CO、KI 等。」
 *   「等」字说明是举例，所以这组函数只做「快速认出常见物」，不做判定。
 * ══════════════════════════════════════════════════════════ */
T('清单 6 个氧化剂', COMMON_OXIDANTS.length, 6);
T('清单 7 个还原剂', COMMON_REDUCTANTS.length, 7);
T('KMnO4 是常用氧化剂', isCommonOxidant('KMnO4'), true);
T('H2SO4 是常用氧化剂', isCommonOxidant('H2SO4'), true);
T('KI 是常用还原剂', isCommonReductant('KI'), true);
T('CO 是常用还原剂', isCommonReductant('CO'), true);
T('Cu 不在还原剂清单', isCommonReductant('Cu'), false);

let p = 0, f = 0;
for (const c of cases) {
  if (c.ok) p++; else { f++; console.log(`  ✗ ${c.name}: got ${JSON.stringify(c.got)} want ${JSON.stringify(c.want)}`); }
}
console.log(`\n═══ 氧化还原：${p} 通过 / ${f} 失败 ═══`);
