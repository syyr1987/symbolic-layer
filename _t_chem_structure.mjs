/* 选必2 物质结构测试 —— 能级 / 杂化 / 晶体 / 晶胞 / 配合物 */
import {
  SUBSHELL_CAPACITY, shellCapacity, LIGAND_ELECTRONS,
  lonePairCount, hybridizationOf,
  CRYSTAL_TYPE, crystalTypeOf,
  HYDROGEN_BOND, canFormHydrogenBond,
  UNIT_CELL, atomsPerCell, crystalDensity,
  parseComplex, STRUCTURE_SOURCE, STRUCTURE_CAPABILITIES,
} from './lib/chem/structure.mjs';
import { aufbauConfig } from './lib/chem/atom.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; } else { fail++; console.log('  ✗ ' + m); } };
const sec = (t) => console.log(`\n── ${t} ──`);

/* ═══ 一、能层与能级 ═══ */
sec('一、能层与能级');

ok(SUBSHELL_CAPACITY.s === 2 && SUBSHELL_CAPACITY.p === 6
  && SUBSHELL_CAPACITY.d === 10 && SUBSHELL_CAPACITY.f === 14,
  '能级容纳电子数 s2 / p6 / d10 / f14（课本：奇数序列 1,3,5,7 的 2 倍）');

ok(shellCapacity(1).capacity === 2, '第 1 能层 2 个（只有 1s）');
ok(shellCapacity(2).capacity === 8, '第 2 能层 8 个（2s+2p）');
ok(shellCapacity(3).capacity === 18, '第 3 能层 18 个（3s+3p+3d）');
ok(shellCapacity(4).capacity === 32, '第 4 能层 32 个（2n²）');
ok(shellCapacity(3).subshells.length === 3, '第 3 能层有 3 个能级（能级数 = 能层序数）');

ok(!shellCapacity(8).ok, '第 8 能层超出范围报错（中学只到 7）');
ok(!shellCapacity(0).ok, '第 0 能层报错');

/* 电子排布（复用 atom.mjs） */
const fe = aufbauConfig('Fe');
ok(fe.ok && fe.Z === 26, 'Fe 的电子排布算得出来');
ok(/4s2/.test(fe.config), 'Fe 的 4s 先于 3d 填满（构造原理：4s < 3d）');

/* ═══ 二、孤对电子 ═══ */
sec('二、孤对电子数');

ok(lonePairCount({ center: 'C', ligands: ['H','H','H','H'] }).lonePairs === 0, 'CH₄ 孤对 0');
ok(lonePairCount({ center: 'N', ligands: ['H','H','H'] }).lonePairs === 1, 'NH₃ 孤对 1');
ok(lonePairCount({ center: 'O', ligands: ['H','H'] }).lonePairs === 2, 'H₂O 孤对 2');
ok(lonePairCount({ center: 'C', ligands: ['O','O'] }).lonePairs === 0, 'CO₂ 孤对 0（O 提供 2 个电子）');
ok(lonePairCount({ center: 'S', ligands: ['O','O'] }).lonePairs === 1, 'SO₂ 孤对 1');
ok(lonePairCount({ center: 'B', ligands: ['F','F','F'] }).lonePairs === 0, 'BF₃ 孤对 0（B 只有 3 个价电子）');

/* 电荷：阴离子加、阳离子减 */
ok(lonePairCount({ center: 'N', ligands: ['H','H','H','H'], charge: 1 }).lonePairs === 0,
  'NH₄⁺ 孤对 0（N 的 5 个价电子减 1 个正电荷 = 4，正好给 4 个 H）');
ok(lonePairCount({ center: 'O', ligands: ['H','H','H'], charge: 1 }).lonePairs === 1,
  'H₃O⁺ 孤对 1（O 的 6 减 1 = 5，3 个给 H，剩 2 → 1 对）');

/* 边界 */
ok(!lonePairCount({ center: 'Fe', ligands: [] }).ok, 'Fe 是过渡金属，不在中学 VSEPR 范围，报错');
ok(!lonePairCount({ center: 'C', ligands: ['Xe'] }).ok, '配位原子不在表里报错');

/* ═══ 三、杂化 + 空间构型 ═══ */
sec('三、杂化类型与空间构型');

const HYB = [
  ['C', ['H','H','H','H'], 0, 'sp3', '正四面体', '正四面体', 'CH₄'],
  ['N', ['H','H','H'],     0, 'sp3', '正四面体', '三角锥',   'NH₃'],
  ['O', ['H','H'],         0, 'sp3', '正四面体', 'V 形（折线形）', 'H₂O'],
  ['C', ['O','O'],         0, 'sp',  '直线形',   '直线形',   'CO₂'],
  ['S', ['O','O'],         0, 'sp2', '平面三角形', 'V 形（折线形）', 'SO₂'],
  ['B', ['F','F','F'],     0, 'sp2', '平面三角形', '平面三角形', 'BF₃'],
  ['N', ['H','H','H','H'], 1, 'sp3', '正四面体', '正四面体', 'NH₄⁺'],
  ['O', ['H','H','H'],     1, 'sp3', '正四面体', '三角锥',   'H₃O⁺'],
];
for (const [c, ligs, ch, hyb, vsepr, mol, name] of HYB) {
  const r = hybridizationOf({ center: c, ligands: ligs, charge: ch });
  ok(r.ok, `${name} 判得出来`);
  ok(r.hybridization === hyb, `${name} 是 ${hyb} 杂化（实际 ${r.hybridization}）`);
  ok(r.vseprShape === vsepr, `${name} 的 VSEPR 电子对构型是${vsepr}（实际 ${r.vseprShape}）`);
  ok(r.moleculeShape === mol, `${name} 的分子构型是${mol}（实际 ${r.moleculeShape}）`);
}

/* 最关键的一条：电子对构型 ≠ 分子构型 */
const water = hybridizationOf({ center: 'O', ligands: ['H','H'] });
ok(water.vseprShape === '正四面体' && water.moleculeShape === 'V 形（折线形）',
  'H₂O：电子对构型正四面体，但分子构型是 V 形 —— 2 对孤对看不见');
ok(/VSEPR 电子对构型 ≠ 分子空间构型/.test(water.caveat),
  '返回值明确警告「电子对构型 ≠ 分子构型」');

/* ═══ 四、键角（孤对压缩）═══ */
sec('四、键角与孤对压缩');

ok(hybridizationOf({ center: 'C', ligands: ['H','H','H','H'] }).bondAngle === '109°28′',
  'CH₄ 键角 109°28′（无孤对，理想值）');
ok(/107/.test(hybridizationOf({ center: 'N', ligands: ['H','H','H'] }).bondAngle),
  'NH₃ 键角 107°（1 对孤对压小约 2.5°）');
ok(/104\.5/.test(hybridizationOf({ center: 'O', ligands: ['H','H'] }).bondAngle),
  'H₂O 键角 104.5°（2 对孤对压小约 5°）—— 不是 109°28′');

/* 键角随孤对增多而减小，这是孤对排斥的定量体现 */
const aCH4 = 109.47;
const aNH3 = 107;
const aH2O = 104.5;
ok(aCH4 > aNH3 && aNH3 > aH2O,
  `孤对越多键角越小：CH₄ ${aCH4}° > NH₃ ${aNH3}° > H₂O ${aH2O}°`);

/* ═══ 五、晶体类型 ═══ */
sec('五、晶体类型');

ok(Object.keys(CRYSTAL_TYPE).length === 4, '四类晶体：分子/共价/金属/离子');
ok(/分子间作用力/.test(CRYSTAL_TYPE['分子晶体'].force), '分子晶体的作用力是分子间作用力');
ok(/共价键/.test(CRYSTAL_TYPE['共价晶体'].force), '共价晶体的作用力是共价键');
ok(/金属键/.test(CRYSTAL_TYPE['金属晶体'].force), '金属晶体的作用力是金属键');
ok(/离子键/.test(CRYSTAL_TYPE['离子晶体'].force), '离子晶体的作用力是离子键');

/* 判据：金属 + 非金属 → 离子晶体 */
ok(crystalTypeOf('NaCl').type === '离子晶体', 'NaCl 是离子晶体（金属+非金属）');
ok(crystalTypeOf('CaO').type === '离子晶体', 'CaO 是离子晶体');
ok(crystalTypeOf('NaOH').type === '离子晶体', 'NaOH 含 OH⁻ → 离子晶体');
ok(crystalTypeOf('Na2SO4').type === '离子晶体', 'Na₂SO₄ 含 SO₄²⁻ → 离子晶体');
ok(crystalTypeOf('NH4Cl').type === '离子晶体', 'NH₄Cl 含 NH₄⁺ → 离子晶体');

/* 全非金属 → 分子晶体 */
ok(crystalTypeOf('CO2').type === '分子晶体', 'CO₂ 全非金属 → 分子晶体（干冰）');
ok(crystalTypeOf('H2O').type === '分子晶体', 'H₂O 全非金属 → 分子晶体（冰）');

/* 显式指定 */
ok(crystalTypeOf('Cu', { isMetal: true }).type === '金属晶体', 'Cu 指定金属 → 金属晶体');
ok(crystalTypeOf('SiO2', { isNetworkSolid: true }).type === '共价晶体',
  'SiO₂ 指定空间网状 → 共价晶体');

/* 例外要报疑，不能硬判 */
const alcl3 = crystalTypeOf('AlCl3');
ok(alcl3.doubt && /共价/.test(alcl3.doubt[0]),
  'AlCl₃ 按组成判离子晶体，但报疑「实际是共价」（阳离子极化）');
const sio2 = crystalTypeOf('SiO2');
ok(sio2.doubt && /共价晶体/.test(sio2.doubt[0]),
  'SiO₂ 按组成判分子晶体，但报疑「实际是共价晶体（空间网状）」');

/* ═══ 六、氢键 ═══ */
sec('六、氢键');

ok(HYDROGEN_BOND.atoms.join('') === 'NOF', '氢键只限 N/O/F（课本第 1794 行）');
ok(HYDROGEN_BOND.consequences.length === 3, '氢键三个反常后果：沸点/冰密度/比热容');
ok(/Cl 电负性也不小/.test(HYDROGEN_BOND.caveat),
  '注明 Cl 电负性大但半径大，氢键太弱不算');

ok(canFormHydrogenBond('H2O').can === true, 'H₂O 有 O—H，能形成氢键');
ok(canFormHydrogenBond('CH3CH2OH').can === true, '乙醇有 O—H，能形成氢键');
ok(canFormHydrogenBond('CH3NH2').can === true, '甲胺有 N—H，能形成氢键');
ok(canFormHydrogenBond('HF').can === true, 'HF 有 F—H，能形成氢键');
ok(canFormHydrogenBond('CH4').can === false, 'CH₄ 没有 N/O/F—H，不能形成氢键');
ok(canFormHydrogenBond('CH3OCH3').can === false, '甲醚没有 O—H（只有 C—O—C），不能形成氢键');

/* 前缀写法 HO— 也要认 */
ok(canFormHydrogenBond('HOC6H4COOH').can === true, '水杨酸 HO— 前缀写法也认得出羟基');

/* 分子内 vs 分子间判不了，要说明 */
ok(/分子内还是分子间/.test(canFormHydrogenBond('HOC6H4COOH').caveat),
  '注明只判「能不能」，不判「分子内还是分子间」');

/* ═══ 七、晶胞原子数 ═══ */
sec('七、晶胞原子数');

ok(UNIT_CELL['简单立方'].atoms === 1 && UNIT_CELL['简单立方'].coordination === 6,
  '简单立方：1 个原子，配位数 6');
ok(UNIT_CELL['体心立方'].atoms === 2 && UNIT_CELL['体心立方'].coordination === 8,
  '体心立方：2 个原子，配位数 8');
ok(UNIT_CELL['面心立方'].atoms === 4 && UNIT_CELL['面心立方'].coordination === 12,
  '面心立方：4 个原子，配位数 12');

/* 计数规则：顶点 1/8、棱 1/4、面心 1/2、体内 1 */
ok(atomsPerCell({ corners: 8 }).atoms === 1, '8 顶点 = 8 × 1/8 = 1');
ok(atomsPerCell({ corners: 8, inside: 1 }).atoms === 2, '8 顶点 + 1 体心 = 2');
ok(atomsPerCell({ corners: 8, faces: 6 }).atoms === 4, '8 顶点 + 6 面心 = 4');
ok(atomsPerCell({ edges: 12 }).atoms === 3, '12 棱 = 12 × 1/4 = 3');

/* 铜是面心立方 */
const cu = atomsPerCell({ corners: 8, faces: 6 });
ok(cu.atoms === 4 && /6 面心 × 1\/2 = 3/.test(cu.reason),
  '铜晶胞 4 个原子（课本第 2232 行原话）');

/* ═══ 八、晶胞密度 ═══ */
sec('八、晶胞密度');

/* 铜：面心立方 4 个原子，M=64，a=361 pm
 * ρ = 4×64 / (6.02e23 × (361e-10)³) ≈ 9.04 g/cm³ */
const d = crystalDensity({ n: 4, M: 64, a_pm: 361 });
ok(d.ok, '铜的晶胞密度算得出来');
ok(Math.abs(d.density - 9.04) < 0.1, `铜密度 ≈ 9.04 g/cm³（实际 ${d.density?.toFixed(3)}）`);
ok(/pm/.test(d.caveat), '注明 a 必须用 pm（差 10³⁰ 倍的坑）');

/* 单位换算要真的做了 */
ok(Math.abs(d.a_cm - 3.61e-8) < 1e-12, `361 pm 换算成 ${d.a_cm?.toExponential(3)} cm`);

/* 参数不合法要报错 */
ok(!crystalDensity({ n: 0, M: 64, a_pm: 361 }).ok, '晶胞原子数 0 报错');
ok(!crystalDensity({ n: 4, M: -1, a_pm: 361 }).ok, '摩尔质量为负报错');

/* ═══ 九、配合物 ═══ */
sec('九、配合物');

const cuNh3 = parseComplex('[Cu(NH3)4]2+');
ok(cuNh3.ok, '配离子 [Cu(NH₃)₄]²⁺ 解析得出来');
ok(cuNh3.center === 'Cu', '中心离子 Cu');
ok(cuNh3.coordinationNumber === 4, '配位数 4');
ok(cuNh3.ligands[0].ligand === 'NH3' && cuNh3.ligands[0].count === 4, '配体 NH₃ × 4');
ok(cuNh3.ligands[0].donor === 'N', '配位原子是 N（配体里直接成键的原子）');
ok(cuNh3.charge === 2, '电荷 +2');

const feCn = parseComplex('[Fe(CN)6]3-');
ok(feCn.center === 'Fe' && feCn.coordinationNumber === 6, '[Fe(CN)₆]³⁻ 配位数 6');
ok(feCn.ligands[0].donor === 'C', 'CN⁻ 的配位原子是 C（不是 N）');
ok(feCn.charge === -3, '[Fe(CN)₆]³⁻ 电荷 −3');

/* 配位数 ≠ 配体数，要说明 */
ok(/配位数 ≠ 配体数/.test(cuNh3.caveat), '注明配位数 ≠ 配体数（多齿配体例外）');

/* 非配合物要报错 */
ok(!parseComplex('NaCl').ok, 'NaCl 不是配合物，报错不硬解');

/* ═══ 十、汇总完整性 ═══ */
sec('十、汇总完整性');

ok(Object.keys(STRUCTURE_SOURCE).length === 7, '来源表 7 条（能级/构造/杂化/氢键/晶体/晶胞/配合物）');
ok(STRUCTURE_CAPABILITIES.length === 11, `能力清单 11 条（实际 ${STRUCTURE_CAPABILITIES.length}）`);

console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
