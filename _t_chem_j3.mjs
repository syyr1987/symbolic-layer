/**
 * 九下四模块测试：金属活动性顺序 / 溶解性表 / 复分解条件 / pH
 *
 *   判据全部来自课本原文，每条测试都标注出处页码/单元。
 *   跑法：node _t_chem_j3.mjs
 */

import {
  ACTIVITY_ORDER, activityIndex, activityCompare, canDisplaceHydrogen,
  canDisplaceMetal, canReactWithDiluteAcid, activityLevel, activitySeries,
} from './lib/chem/activity.mjs';

import {
  SOLUBILITY, CATIONS, ANIONS, solubility, isPrecipitate,
  isSlightlySoluble, isVolatile, isWater, solubilityTable,
} from './lib/chem/solubility.mjs';

import {
  splitIonic, productCondition, canMetathesis, isAcidBaseSalt, ANION_CHARGE,
} from './lib/chem/metathesis.mjs';

import {
  phClass, phCompare, indicatorColor, phFromIndicatorColor, INDICATORS, readPhPaper,
} from './lib/chem/ph.mjs';

let pass = 0, fail = 0;
const fails = [];

function t(name, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (ok) pass++;
  else { fail++; fails.push({ name, actual, expected }); }
}
function tf(name, cond, note = '') {
  if (cond) pass++;
  else { fail++; fails.push({ name, actual: cond, expected: true, note }); }
}

/* ══════════════════════════════════════════════
 * 一、金属活动性顺序
 *   原文：K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au
 *   八下 第八单元 课题2
 * ══════════════════════════════════════════════ */

t('序列长度 15（含 H）', ACTIVITY_ORDER.length, 15);
t('序列首尾', [ACTIVITY_ORDER[0], ACTIVITY_ORDER[14]], ['K', 'Au']);
t('H 在第 10 位（下标 9）', activityIndex('H'), 9);
t('K 最活泼', activityIndex('K'), 0);

// 依据 1：位置越靠前越活泼
t('Fe 比 Cu 活泼', activityCompare('Fe', 'Cu'), 1);
t('Cu 比 Fe 弱', activityCompare('Cu', 'Fe'), -1);
t('同种金属相等', activityCompare('Fe', 'Fe'), 0);
t('不在序列里的报缺', activityCompare('Cs', 'Fe'), null);

// 依据 2：氢前面的金属能置换酸中的氢
t('Zn 能置换氢', canDisplaceHydrogen('Zn'), true);
t('Fe 能置换氢', canDisplaceHydrogen('Fe'), true);
t('Cu 不能置换氢', canDisplaceHydrogen('Cu'), false);
t('Ag 不能置换氢', canDisplaceHydrogen('Ag'), false);
t('Pb 在氢前', canDisplaceHydrogen('Pb'), true);
t('不在序列报缺', canDisplaceHydrogen('Cs'), null);

// 依据 3：前面金属置换后面金属
t('Fe 置换 Cu（第八单元 铁与硫酸铜）', canDisplaceMetal('Fe', 'Cu').ok, true);
t('Al 置换 Cu（实验 8-13 铝丝浸硫酸铜）', canDisplaceMetal('Al', 'Cu').ok, true);
t('Cu 置换 Ag（实验 8-14 铜丝浸硝酸银）', canDisplaceMetal('Cu', 'Ag').ok, true);
t('Cu 不能置换 Al（实验 8-15 铜丝浸硫酸铝）', canDisplaceMetal('Cu', 'Al').ok, false);
t('Cu 不能置换 Fe', canDisplaceMetal('Cu', 'Fe').ok, false);
t('同种金属不置换', canDisplaceMetal('Cu', 'Cu').ok, false);
t('Na 不置换 Cu（先与水反应）', canDisplaceMetal('Na', 'Cu').ok, false);
t('关掉水反应守卫后 Na 按序可置换', canDisplaceMetal('Na', 'Cu', { withWaterGuard: false }).ok, true);
t('不在序列报缺', canDisplaceMetal('Cs', 'Cu').ok, null);

// 酸的范围限定
t('Fe 与盐酸', canReactWithDiluteAcid('Fe', 'HCl').ok, true);
t('Fe 与稀硫酸', canReactWithDiluteAcid('Fe', 'H2SO4').ok, true);
t('Cu 与盐酸', canReactWithDiluteAcid('Cu', 'HCl').ok, false);
t('硝酸不在依据 2 范围', canReactWithDiluteAcid('Fe', 'HNO3').ok, null);

// 分级
tf('K 是「很活泼」', activityLevel('K').includes('很活泼'));
tf('Fe 是「较活泼」', activityLevel('Fe').includes('较活泼'));
tf('Cu 是「不活泼」', activityLevel('Cu').includes('不活泼'));
tf('Au 是「很不活泼」', activityLevel('Au').includes('很不活泼'));
t('分级覆盖 15 个', activitySeries().length, 15);
t('分级里 beforeH 数 = 9', activitySeries().filter((x) => x.beforeH).length, 9);

/* ══════════════════════════════════════════════
 * 二、溶解性表（附录Ⅰ，第 114 页）
 *   14 阳离子 × 5 阴离子 = 70 格
 * ══════════════════════════════════════════════ */

t('阳离子 14 种', CATIONS.length, 14);
t('阴离子 5 种', ANIONS.length, 5);
t('70 格全有值', solubilityTable().flatMap((r) => r.cells).filter((c) => c.value === null).length, 0);
t('表格总格数 70', CATIONS.length * ANIONS.length, 70);

// 逐条对课本原文抽查
t('BaSO4 不溶', solubility('Ba', 'SO4').value, '不');
t('AgCl 不溶', solubility('Ag', 'Cl').value, '不');
t('CaCO3 不溶', solubility('Ca', 'CO3').value, '不');
t('BaCO3 不溶', solubility('Ba', 'CO3').value, '不');
t('Ca(OH)2 微溶', solubility('Ca', 'OH').value, '微');
t('CaSO4 微溶', solubility('Ca', 'SO4').value, '微');
t('Ag2SO4 微溶', solubility('Ag', 'SO4').value, '微');
t('MgCO3 微溶', solubility('Mg', 'CO3').value, '微');
t('NaCl 溶', solubility('Na', 'Cl').value, '溶');
t('KNO3 溶', solubility('K', 'NO3').value, '溶');
t('Na2CO3 溶', solubility('Na', 'CO3').value, '溶');
t('Ba(OH)2 溶', solubility('Ba', 'OH').value, '溶');
t('AgNO3 溶', solubility('Ag', 'NO3').value, '溶');
t('AgOH 不存在', solubility('Ag', 'OH').value, '—');
t('Al2(CO3)3 不存在', solubility('Al', 'CO3').value, '—');
t('Fe2(CO3)3 不存在', solubility('Fe3', 'CO3').value, '—');
t('CuCO3 不存在', solubility('Cu', 'CO3').value, '—');

// H+ 行
t('H+ 与 OH- 生成水', solubility('H', 'OH').value, '水');
t('H+/OH- 那格标注 derived', solubility('H', 'OH').derived, true);
t('H+ 与 Cl- 溶、挥（浓盐酸挥发）', solubility('H', 'Cl').value, '溶、挥');
t('H+ 与 CO3 溶、挥（H2CO3 分解）', solubility('H', 'CO3').value, '溶、挥');
t('其他格都不是 derived', solubility('Na', 'Cl').derived, false);

// 分类函数
t('BaSO4 是沉淀', isPrecipitate('Ba', 'SO4'), true);
t('NaCl 不是沉淀', isPrecipitate('Na', 'Cl'), false);
t('Ca(OH)2 微溶不算沉淀', isPrecipitate('Ca', 'OH'), false);
t('Ca(OH)2 是微溶', isSlightlySoluble('Ca', 'OH'), true);
t('NH4OH 挥发', isVolatile('NH4', 'OH'), true);
t('H2CO3 挥发', isVolatile('H', 'CO3'), true);
t('NaCl 不挥发', isVolatile('Na', 'Cl'), false);
t('H+OH 是水', isWater('H', 'OH'), true);
t('不在表里报缺', solubility('Cs', 'Cl').value, null);

/* ══════════════════════════════════════════════
 * 三、复分解条件（第十一单元 课题1）
 *   定义：两种化合物互相交换成分，生成另外两种化合物
 *   条件：有沉淀 / 有气体 / 有水
 * ══════════════════════════════════════════════ */

// 离子拆解 —— 电荷由电中性算
t('FeSO4 里 Fe 是 +2', splitIonic('FeSO4').cation.charge, 2);
t('Fe2(SO4)3 里 Fe 是 +3', splitIonic('Fe2(SO4)3').cation.charge, 3);
t('FeCl2 里 Fe 是 +2', splitIonic('FeCl2').cation.charge, 2);
t('FeCl3 里 Fe 是 +3', splitIonic('FeCl3').cation.charge, 3);
t('Ca(OH)2 拆出 Ca +2', splitIonic('Ca(OH)2').cation.charge, 2);
t('Ca(OH)2 的 OH 个数 2', splitIonic('Ca(OH)2').anion.n, 2);
t('Na2CO3 拆出 Na +1', splitIonic('Na2CO3').cation.charge, 1);
t('Na2CO3 的 Na 个数 2', splitIonic('Na2CO3').cation.n, 2);
t('H2SO4 拆出 H +1', splitIonic('H2SO4').cation.charge, 1);
t('Al2(SO4)3 拆出 Al +3', splitIonic('Al2(SO4)3').cation.charge, 3);
t('(NH4)2SO4 拆出 NH4', splitIonic('(NH4)2SO4').cation.sym, 'NH4');
t('NH4Cl 拆出 NH4', splitIonic('NH4Cl').cation.sym, 'NH4');
t('NaOH 拆出 OH', splitIonic('NaOH').anion.sym, 'OH');
t('HCl 拆出 Cl', splitIonic('HCl').anion.sym, 'Cl');
t('拆不开的报 unsupported', splitIonic('Fe').ok, false);

// 三条件
t('CuSO4 + NaOH → Cu(OH)2 沉淀', canMetathesis('CuSO4', 'NaOH').ok, true);
t('CuSO4 + BaCl2 → BaSO4 沉淀', canMetathesis('CuSO4', 'BaCl2').ok, true);
t('Na2CO3 + Ca(OH)2 → CaCO3 沉淀', canMetathesis('Na2CO3', 'Ca(OH)2').ok, true);
t('BaCl2 + Na2SO4 → BaSO4 沉淀', canMetathesis('BaCl2', 'Na2SO4').ok, true);
t('AgNO3 + NaCl → AgCl 沉淀', canMetathesis('AgNO3', 'NaCl').ok, true);
t('HCl + NaOH → 水', canMetathesis('HCl', 'NaOH').ok, true);
t('H2SO4 + Ca(OH)2 → 水', canMetathesis('H2SO4', 'Ca(OH)2').ok, true);
t('HCl + Na2CO3 → CO2 气体', canMetathesis('HCl', 'Na2CO3').ok, true);
t('H2SO4 + K2CO3 → CO2 气体', canMetathesis('H2SO4', 'K2CO3').ok, true);

// 不能反应的
t('NaCl + KNO3 不反应', canMetathesis('NaCl', 'KNO3').ok, false);
t('Na2SO4 + KNO3 不反应', canMetathesis('Na2SO4', 'KNO3').ok, false);
t('NaCl + Ca(NO3)2 不反应', canMetathesis('NaCl', 'Ca(NO3)2').ok, false);

// 产物与理由
const r1 = canMetathesis('Na2CO3', 'Ca(OH)2');
t('Na2CO3+Ca(OH)2 产物两种', r1.products.length, 2);
tf('理由提到沉淀', r1.reason.includes('沉淀'));
t('命中的是 CaCO3', r1.hits[0].name, 'CaCO3');

const r2 = canMetathesis('NaCl', 'KNO3');
tf('不反应的理由说都溶', r2.reason.includes('都可溶'));

// 酸碱盐分类
t('H2SO4 是酸', isAcidBaseSalt('H2SO4').kind, '酸');
t('HCl 是酸', isAcidBaseSalt('HCl').kind, '酸');
t('NaOH 是碱', isAcidBaseSalt('NaOH').kind, '碱');
t('Ca(OH)2 是碱', isAcidBaseSalt('Ca(OH)2').kind, '碱');
t('NaCl 是盐', isAcidBaseSalt('NaCl').kind, '盐');
t('Na2CO3 是盐', isAcidBaseSalt('Na2CO3').kind, '盐');
t('CuSO4 是盐', isAcidBaseSalt('CuSO4').kind, '盐');

// 阴离子电荷定义
t('OH 电荷 -1', ANION_CHARGE.OH, -1);
t('SO4 电荷 -2', ANION_CHARGE.SO4, -2);
t('CO3 电荷 -2', ANION_CHARGE.CO3, -2);

/* ══════════════════════════════════════════════
 * 四、pH 与指示剂（第十单元 课题1/课题2）
 * ══════════════════════════════════════════════ */

t('pH 3 酸性', phClass(3).kind, '酸性');
t('pH 6.9 酸性', phClass(6.9).kind, '酸性');
t('pH 7 中性', phClass(7).kind, '中性');
t('pH 7.1 碱性', phClass(7.1).kind, '碱性');
t('pH 11 碱性', phClass(11).kind, '碱性');
t('pH 0 合法', phClass(0).kind, '酸性');
t('pH 14 合法', phClass(14).kind, '碱性');
t('pH 15 超范围', phClass(15).kind, null);
t('pH -1 超范围', phClass(-1).kind, null);
t('pH 非数值', phClass('7').kind, null);

// 强弱比较
t('pH 1 比 pH 5 酸性强', phCompare(1, 5).stronger, 'a');
t('pH 5 比 pH 1 酸性弱', phCompare(5, 1).stronger, 'b');
t('pH 13 比 pH 9 碱性强', phCompare(13, 9).stronger, 'a');
t('pH 9 比 pH 13 碱性弱', phCompare(9, 13).stronger, 'b');
t('跨侧不能比', phCompare(3, 11).sameSide, false);
t('都是中性', phCompare(7, 7).equal, true);
t('pH 相同同侧', phCompare(5, 5).equal, true);

// 指示剂
t('石蕊在酸性显红', indicatorColor('石蕊', 3).color, '红色');
t('石蕊在中性显紫', indicatorColor('石蕊', 7).color, '紫色');
t('石蕊在碱性显蓝', indicatorColor('石蕊', 11).color, '蓝色');
t('酚酞在酸性无色', indicatorColor('酚酞', 3).color, '无色');
t('酚酞在中性无色', indicatorColor('酚酞', 7).color, '无色');
t('酚酞在碱性显红', indicatorColor('酚酞', 11).color, '红色');
t('未收录指示剂报缺', indicatorColor('甲基橙', 3).color, null);

// 反推
t('石蕊红 → 酸性', phFromIndicatorColor('石蕊', '红色').candidates, ['酸性']);
t('石蕊蓝 → 碱性', phFromIndicatorColor('石蕊', '蓝色').candidates, ['碱性']);
t('石蕊紫 → 中性', phFromIndicatorColor('石蕊', '紫色').candidates, ['中性']);
t('酚酞红 → 碱性', phFromIndicatorColor('酚酞', '红色').candidates, ['碱性']);
t('酚酞无色 → 酸或中', phFromIndicatorColor('酚酞', '无色').candidates, ['酸性', '中性']);
t('不可能的颜色报错', phFromIndicatorColor('石蕊', '无色').candidates.length, 0);

// 试纸操作
t('润湿有问题', readPhPaper({ wetted: true }).ok, false);
t('直接浸入有问题', readPhPaper({ dipped: true }).ok, false);
t('小数读数有问题', readPhPaper({ reading: 3.5 }).ok, false);
t('正确操作通过', readPhPaper({ reading: 3 }).ok, true);

/* ══════════════════════════════════════════════
 * 汇总
 * ══════════════════════════════════════════════ */

console.log(`\n九下四模块：${pass} 通过 / ${fail} 失败`);
if (fail) {
  console.log('\n失败明细：');
  for (const f of fails) {
    console.log(`  ✗ ${f.name}`);
    console.log(`     实际 ${JSON.stringify(f.actual)}  期望 ${JSON.stringify(f.expected)}`);
    if (f.note) console.log(`     ${f.note}`);
  }
}
