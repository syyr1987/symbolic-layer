/* 元素周期律 + 化学键测试 —— 全部用必修1 第四章的原文和原题。
 *
 *   一、位置：周期、族、主族/副族（副族报缺不猜）
 *   二、原子半径：课本只有碱金属五个
 *   三、递变：同主族、同周期、跨区报缺
 *   四、化合价：最高正价 = 族序数、|正|+|负| = 8（自检用）
 *   五、化学键：三个定义 + 极性判据 + 课本练习第 2/3/4 题
 *   六、跨模块：同周期递变与九下活动性顺序一致
 */
import {
  positionOf, atomicRadius, metallicTrend,
  maxPositiveValence, minNegativeValence, valenceRuleCheck,
  MAIN_GROUP, GROUP_LABELS, ATOMIC_RADIUS,
} from './lib/chem/periodic.mjs';
import {
  BOND, bondTypeIn, bondPolarity, isIonicCompound, isCovalentCompound,
  isMetal, isNonmetal, CHEMICAL_BOND_CRITERIA,
} from './lib/chem/bond.mjs';
import { ACTIVITY_ORDER } from './lib/chem/activity.mjs';
import { chemCtx } from './lib/chem/registry.mjs';

let pass = 0, fail = 0;
const T = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) pass++; else { fail++; console.log(`  ✗ ${name}\n      got  ${g}\n      want ${w}`); }
};
const Ttrue = (name, cond, extra = '') => {
  if (cond) pass++; else { fail++; console.log(`  ✗ ${name} ${extra}`); }
};

/* ══════════ 一、位置 ══════════ */
console.log('一、位置');
{
  // 第 8477-8479 行：主族族序数 = 最外层电子数
  const cases = [
    ['H', 1, 'ⅠA', 1], ['Li', 2, 'ⅠA', 1], ['Na', 3, 'ⅠA', 1],
    ['Mg', 3, 'ⅡA', 2], ['Al', 3, 'ⅢA', 3], ['Si', 3, 'ⅣA', 4],
    ['P', 3, 'ⅤA', 5], ['S', 3, 'ⅥA', 6], ['Cl', 3, 'ⅦA', 7],
    ['Ar', 3, '0', 8], ['K', 4, 'ⅠA', 1], ['Ca', 4, 'ⅡA', 2],
    ['Br', 4, 'ⅦA', 7], ['I', 5, 'ⅦA', 7],
  ];
  for (const [e, per, grp, outer] of cases) {
    const p = positionOf(e);
    T(`${e} 周期`, p.period, per);
    T(`${e} 族`, p.group, grp);
    T(`${e} 最外层电子数`, p.valenceElectrons, outer);
    Ttrue(`${e} 是主族`, p.isMainGroup);
  }

  // 副族：族序数 ≠ 最外层电子数，报缺不猜
  for (const e of ['Fe', 'Cu', 'Zn', 'Mn', 'Ag']) {
    const p = positionOf(e);
    T(`${e} 不是主族`, p.isMainGroup, false);
    T(`${e} 族序数报缺`, p.group, null);
  }
  T('Fe 在第 4 周期', positionOf('Fe').period, 4);
  T('Cu 最外层 1 个电子但不是 ⅠA', positionOf('Cu').group, null);

  // 主族清单 44 个
  T('主族元素共 44 个', Object.keys(MAIN_GROUP).length, 44);
  const byGroup = {};
  for (const [e, g] of Object.entries(MAIN_GROUP)) (byGroup[g] ||= []).push(e);
  T('ⅠA 有 7 个', byGroup['ⅠA'].length, 7);
  T('ⅡA 有 6 个', byGroup['ⅡA'].length, 6);
  T('0 族有 6 个', byGroup['0'].length, 6);
}

/* ══════════ 二、原子半径 ══════════ */
console.log('二、原子半径');
{
  /* 课本图 4-7 只给碱金属五个。第 7039-7041 行：
   *   「随着核电荷数的增加……原子半径逐渐增大」—— 所以必须严格递增。 */
  const want = { Li: 0.152, Na: 0.186, K: 0.227, Rb: 0.248, Cs: 0.265 };
  for (const [e, v] of Object.entries(want)) T(`r(${e})`, atomicRadius(e).value, v);

  const seq = ['Li', 'Na', 'K', 'Rb', 'Cs'].map(e => atomicRadius(e).value);
  Ttrue('碱金属半径从 Li 到 Cs 严格递增',
    seq.every((v, i) => i === 0 || v > seq[i - 1]), seq.join(' < '));

  // 其余报缺，不拿外部数据填
  for (const e of ['Cl', 'Mg', 'C', 'Fe', 'F']) {
    T(`r(${e}) 报缺`, atomicRadius(e).ok, false);
  }
  T('报缺说明课本只有五个', atomicRadius('Cl').reason.includes('图 4-7'), true);
  T('半径带单位 nm', atomicRadius('Na').unit, 'nm');
}

/* ══════════ 三、递变 ══════════ */
console.log('三、递变');
{
  /* 第 7336-7339 行：同主族从上到下金属性增强 */
  const sameGroup = [['Li', 'Na'], ['Na', 'K'], ['K', 'Rb'], ['Rb', 'Cs'], ['F', 'Cl'], ['Cl', 'Br'], ['Br', 'I']];
  for (const [up, low] of sameGroup) {
    const t = metallicTrend(up, low);
    T(`${up}→${low} 同主族`, t.relation, '同主族');
    T(`${up}→${low} 下面那个金属性强`, t.stronger, low);
  }

  // 碱金属完整链：Li < Na < K < Rb < Cs
  const alk = ['Li', 'Na', 'K', 'Rb', 'Cs'];
  for (let i = 0; i < alk.length - 1; i++) {
    T(`金属性 ${alk[i + 1]} > ${alk[i]}`, metallicTrend(alk[i], alk[i + 1]).stronger, alk[i + 1]);
  }

  /* 第 8585-8592 行练习第 1 题：第三周期从左到右金属性减弱 */
  const p3 = ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl'];
  for (let i = 0; i < p3.length - 1; i++) {
    const t = metallicTrend(p3[i], p3[i + 1]);
    T(`第三周期 ${p3[i]} > ${p3[i + 1]} 金属性`, t.stronger, p3[i]);
    T(`第三周期 ${p3[i]}→${p3[i + 1]} 是同周期`, t.relation, '同周期');
  }

  // 第三周期金属性最强（稀有气体除外）→ Na
  let strongest = p3[0];
  for (const e of p3.slice(1)) {
    const t = metallicTrend(strongest, e);
    if (t.ok && t.stronger === e) strongest = e;
  }
  T('第三周期金属性最强的是 Na', strongest, 'Na');

  // 步骤链完整（不是只给结论）
  const t = metallicTrend('Na', 'K');
  T('同主族给 5 步推导', t.steps.length, 5);
  Ttrue('第 1 步说电子层数', t.steps[0].includes('电子层数'));
  Ttrue('第 2 步说半径', t.steps[1].includes('半径'));
  Ttrue('最后一步给结论', t.steps[4].includes('K > Na'));

  /* K 与 Br 同在第 4 周期，**能判**（K 在左，金属性 K > Br）——
   *   这一条我第一版错放进「跨区报缺」，是测试写错不是代码错。
   *   同周期比较只要求 period 相同，不要求都是主族。 */
  T('K vs Br 是同周期，能判', metallicTrend('K', 'Br').relation, '同周期');
  T('K vs Br 金属性 K 更强', metallicTrend('K', 'Br').stronger, 'K');

  // 跨区报缺：既不同主族也不同周期
  for (const [a, b] of [['Na', 'Fe'], ['Cl', 'Cu'], ['K', 'Cl']]) {
    T(`${a} vs ${b} 跨区报缺`, metallicTrend(a, b).ok, false);
  }
  T('跨区报缺说明理由', metallicTrend('Na', 'Fe').reason.includes('既不同主族也不同周期'), true);

  /* Li/Na 与活动性顺序的分歧 —— 必须显式说明，不能装作没有 */
  const tLi = metallicTrend('Li', 'Na');
  T('周期律：Na > Li', tLi.stronger, 'Na');
  Ttrue('并且说明这跟活动性顺序的 Li > Na 不矛盾', !!tLi.note && tLi.note.includes('水合能'));
  T('其他组合不带这个 note', metallicTrend('Na', 'K').note, undefined);
}

/* ══════════ 四、化合价 ══════════ */
console.log('四、化合价');
{
  /* 第 8477-8479 行：主族最高正价 = 族序数 */
  const posCases = [['Na', 1], ['Mg', 2], ['Al', 3], ['Si', 4], ['P', 5], ['S', 6], ['Cl', 7], ['H', 1]];
  for (const [e, v] of posCases) T(`${e} 最高正价`, maxPositiveValence(e).value, v);

  /* F 无正价 —— 电负性最强的推论，不是特殊规定 */
  const f = maxPositiveValence('F');
  T('F 无正价', f.ok, false);
  T('F 的理由是电负性', f.reason.includes('电负性'), true);

  // O 通常 −2，OF₂ 里 +2
  T('O 最高 +2', maxPositiveValence('O').value, 2);
  Ttrue('O 的说明提到 OF₂', maxPositiveValence('O').note.includes('OF'), true);

  /* 最低负价 = 最外层 − 8（ⅣA~ⅦA） */
  const negCases = [['C', -4], ['Si', -4], ['N', -3], ['P', -3], ['S', -2], ['O', -2], ['Cl', -1], ['F', -1]];
  for (const [e, v] of negCases) T(`${e} 最低负价`, minNegativeValence(e).value, v);

  // ⅠA~ⅢA 不显负价
  for (const e of ['Na', 'Mg', 'Al']) T(`${e} 不显负价`, minNegativeValence(e).ok, false);

  /* 第 8497 行：|最高正价| + |最低负价| = 8（**自检用，不反推**） */
  for (const e of ['C', 'Si', 'N', 'P', 'S', 'Cl']) {
    const c = valenceRuleCheck(e);
    Ttrue(`${e} 的 8 关系成立`, c.ok && c.passes, JSON.stringify(c));
  }
  T('Cl 的 8 关系 = 8', valenceRuleCheck('Cl').sum, 8);
  // F 凑不齐（无正价）→ 报缺，不硬凑
  T('F 凑不齐正负价，报缺', valenceRuleCheck('F').ok, false);

  // 副族报缺
  T('Fe 最高正价报缺', maxPositiveValence('Fe').ok, false);
}

/* ══════════ 五、化学键 ══════════ */
console.log('五、化学键');
{
  /* 极性判据（第 8944-8955 行）：只看两端是不是同种原子 */
  T('H—H 非极性', bondPolarity('H', 'H').type, BOND.NONPOLAR);
  T('Cl—Cl 非极性', bondPolarity('Cl', 'Cl').type, BOND.NONPOLAR);
  T('H—Cl 极性', bondPolarity('H', 'Cl').type, BOND.POLAR);
  T('O—H 极性', bondPolarity('O', 'H').type, BOND.POLAR);
  T('C—O 极性', bondPolarity('C', 'O').type, BOND.POLAR);

  /* 课本练习第 2 题（第 9061-9068 行）：只含非极性共价键的是 */
  const q2 = {
    NaOH: false,   // 离子键 + O—H 极性键
    NaCl: false,   // 离子键
    H2: true,      // 只有 H—H 非极性键
    H2S: false,    // S—H 极性键
  };
  for (const [f, want] of Object.entries(q2)) {
    const r = bondTypeIn(f);
    const onlyNonpolar = r.ok && r.bonds.length > 0 && r.bonds.every(b => b.type === BOND.NONPOLAR);
    T(`练习2 ${f} 只含非极性键？`, onlyNonpolar, want);
  }

  /* 课本练习第 3 题（第 9070-9079 行）：含有极性共价键的是 */
  const q3 = { I2: false, MgCl2: false, KBr: false, H2O: true };
  for (const [f, want] of Object.entries(q3)) {
    const r = bondTypeIn(f);
    const hasPolar = r.ok && r.bonds.some(b => b.type === BOND.POLAR);
    T(`练习3 ${f} 含极性键？`, hasPolar, want);
  }

  /* 课本第 8797-8799 行五个离子化合物 —— 一个都不能漏 */
  for (const f of ['KCl', 'MgCl2', 'CaCl2', 'ZnSO4', 'NaOH']) {
    T(`${f} 是离子化合物`, isIonicCompound(f).value, true);
  }
  /* 其中 NaOH、ZnSO4 同时含共价键 —— 这是练习第 2 题 A 项的坑 */
  Ttrue('NaOH 有离子键', bondTypeIn('NaOH').bonds.some(b => b.type === BOND.IONIC));
  Ttrue('NaOH 还有极性共价键', bondTypeIn('NaOH').bonds.some(b => b.type === BOND.POLAR));
  Ttrue('ZnSO4 有离子键', bondTypeIn('ZnSO4').bonds.some(b => b.type === BOND.IONIC));
  Ttrue('ZnSO4 的 SO4 内部有共价键', bondTypeIn('ZnSO4').bonds.some(b => b.type === BOND.POLAR || b.type === BOND.NONPOLAR));

  /* 共价化合物（第 8865-8866 行举例 H2O、CO2） */
  for (const f of ['H2O', 'CO2', 'CH4', 'NH3', 'HCl', 'H2S', 'H2O2']) {
    T(`${f} 是共价化合物`, isCovalentCompound(f).value, true);
  }

  /* 单质 */
  for (const f of ['H2', 'Cl2', 'O2', 'N2', 'F2', 'Br2', 'I2']) {
    const r = bondTypeIn(f);
    Ttrue(`${f} 只有非极性键`, r.ok && r.bonds.every(b => b.type === BOND.NONPOLAR));
    T(`${f} 不是离子化合物`, r.isIonic, false);
  }

  /* 稀有气体单原子，无化学键（第 9092 行练习题） */
  for (const f of ['He', 'Ne', 'Ar']) {
    const r = bondTypeIn(f);
    T(`${f} 无化学键`, r.bonds.length, 0);
    T(`${f} 既非离子也非共价`, [r.isIonic, r.isCovalent], [false, false]);
  }

  /* Na2O2：离子键 + O—O 非极性键 */
  const n2o2 = bondTypeIn('Na2O2');
  Ttrue('Na2O2 有离子键', n2o2.bonds.some(b => b.type === BOND.IONIC));
  Ttrue('Na2O2 有 O—O 非极性键', n2o2.bonds.some(b => b.type === BOND.NONPOLAR && b.between === 'O—O'));

  /* H2O2：O—O 非极性 + O—H 极性 */
  const h2o2 = bondTypeIn('H2O2');
  Ttrue('H2O2 同时有非极性和极性', h2o2.bonds.some(b => b.type === BOND.NONPOLAR) && h2o2.bonds.some(b => b.type === BOND.POLAR));

  /* NH4Cl：离子键 + N—H 极性键 */
  const nh4cl = bondTypeIn('NH4Cl');
  Ttrue('NH4Cl 有离子键', nh4cl.bonds.some(b => b.type === BOND.IONIC));
  Ttrue('NH4Cl 有 N—H 极性键', nh4cl.bonds.some(b => b.type === BOND.POLAR && b.between === 'N—H'));

  /* 反例报缺：AlCl3 由金属+非金属组成，但它是共价化合物 */
  const al = bondTypeIn('AlCl3');
  T('AlCl3 报缺不硬判', al.ok, false);
  Ttrue('AlCl3 的报缺说明它是共价化合物', al.reason.includes('共价化合物'));

  /* BCl3：B 是准金属，中学按非金属 → 共价 */
  T('B 不算金属', isMetal('B'), false);
  T('BCl3 是共价化合物', bondTypeIn('BCl3').isCovalent, true);

  /* 化学键三要素（第 8956-8959 行） */
  T('化学键三要素齐全', Object.keys(CHEMICAL_BOND_CRITERIA).length, 4);  // adjacent/betweenAtoms/strong/source
}

/* ══════════ 六、跨模块 ══════════ */
console.log('六、跨模块');
{
  /* 同周期方向：周期律与九下活动性顺序必须一致。
   *   活动性顺序是跨主族混排的（ⅠA 和 ⅡA 交错），
   *   所以只验同周期的相邻对 —— 那部分两者不该打架。 */
  const pairs = [['K', 'Ca'], ['Na', 'Mg'], ['Mg', 'Al']];
  for (const [a, b] of pairs) {
    const ia = ACTIVITY_ORDER.indexOf(a), ib = ACTIVITY_ORDER.indexOf(b);
    if (ia < 0 || ib < 0) { T(`活动性顺序含 ${a}/${b}`, false, true); continue; }
    const actStronger = ia < ib ? a : b;          // 活动性顺序里靠前 = 更活泼
    const perStronger = metallicTrend(a, b).stronger;
    T(`${a}/${b}：周期律与活动性顺序一致`, perStronger, actStronger);
  }

  /* 主族清单必须覆盖所有课本出现的元素（必修1 的 97 个） */
  const shells = chemCtx().shells || {};
  const missing = [];
  for (const sym of Object.keys(MAIN_GROUP)) {
    if (!shells[sym]) missing.push(sym);
  }
  T('主族清单里每个元素都在 shells 里', missing, []);

  /* 每个主族的 valenceElectrons 都等于族序数（除 0 族是 8、He 是 2） */
  const bad = [];
  for (const [sym, g] of Object.entries(MAIN_GROUP)) {
    const p = positionOf(sym);
    if (g === '0') {
      const ok = sym === 'He' ? p.valenceElectrons === 2 : p.valenceElectrons === 8;
      if (!ok) bad.push(`${sym} 0族 outer=${p.valenceElectrons}`);
      continue;
    }
    const gnum = GROUP_LABELS.indexOf(g) + 1;
    if (p.valenceElectrons !== gnum) bad.push(`${sym} ${g} outer=${p.valenceElectrons}`);
  }
  T('所有主族的最外层电子数 = 族序数', bad, []);
}

console.log(`\n═══ 周期律+化学键：${pass} 通过 / ${fail} 失败 ═══`);
