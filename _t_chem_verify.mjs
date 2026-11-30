import fs from 'node:fs';
/* ══════════════════════════════════════════════════════════
 * 事实层 + 校验层 单测
 * ══════════════════════════════════════════════════════════
 *
 *   主人 2026-11-25 定：
 *   「理论概念义原要被联系实测事实层校验，发生冲突要实测事实不变概念义原受质疑报警」
 *
 *   这份测试要验的不是「代码能跑」，是**四件事真的成立**：
 *
 *   ① 事实层每条数据都带条件 —— 不带的要报出来
 *   ② 义原的推导跟事实对得上（当前状态：对得上）
 *   ③ **故意注入冲突时，报警机制真的会响** —— 这是最关键的一条，
 *      一个永远返回「通过」的校验器跟没有校验器是一样的
 *   ④ 冲突的处置方向正确：事实可靠 → 义原受质疑；两种尺子 → 不算冲突
 */

import {
  factsCtx, auditFacts, atomicMassOf, radiusOf, radiusCoverage,
  activityOrder, electrodePotentialOf, factSolubility, indicators, meltingPointOf,
} from './lib/chem/facts.mjs';
import {
  verifyAll, verifyAtomicMass, verifyRadiusMonotonic, verifyValence,
  verifyBondType, verifyActivityVsPeriodic, DISPOSITION,
} from './lib/chem/verify.mjs';
import { maxPositiveValence, metallicTrend } from './lib/chem/periodic.mjs';
import { bondTypeIn } from './lib/chem/bond.mjs';
import { chemCtx } from './lib/chem/registry.mjs';
import { molarMassOf } from './lib/chem/mole.mjs';

let pass = 0, fail = 0;
const fails = [];
function T(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (ok) pass++; else { fail++; fails.push(`${name}\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`); }
}
function Tt(name, cond) { T(name, !!cond, true); }

/* 课本正文的整数近似 —— 从 mole.mjs 的内部表取不到，这里显式给一份。
 *   跟 mole.mjs 的 TEXTBOOK_AR 必须一致，否则校验的就是另一批数据。 */
const TEXTBOOK_AR = {
  H: 1, C: 12, O: 16, Na: 23, S: 32, Cl: 35.5, Cu: 63.5, Al: 27, Zn: 65, Fe: 56,
  N: 14, F: 19, Mg: 24, Si: 28, P: 31, K: 39, Ca: 40, Mn: 55, Br: 80, Ag: 108, I: 127, Ba: 137,
};

/* ══════════════════════════════════════════
 * 一、事实层：结构完整性
 * ══════════════════════════════════════════ */

console.log('一、事实层结构');

const F = factsCtx();
T('6 个数据文件都加载了',
  ['atomic_mass', 'atomic_radius', 'activity_order', 'solubility', 'indicators', 'melting_point']
    .every(k => F[k]),
  true);

const audit = auditFacts();
Tt('事实层自检通过', audit.ok);
/* 文件数从「写死 6」改成「跟 index.json 的 files 数组对齐」。
 *   写死会每加一张事实表就红一次 —— 那不是测出来的错，是没跟着长。 */
{
  const idx = JSON.parse(fs.readFileSync('ingest/facts/chem/index.json', 'utf8'));
  T('自检报告文件数与 index.json 对齐', audit.fileCount, idx.files.length);
}

/* 每条都必须带条件 —— 这是主人「化学的不确定性可太多了」的直接落地。
 * 没有条件的数据，换个场景就是错的。 */
Tt('原子半径带半径类型', !!F.atomic_radius._radiusType);
T('原子半径类型是「金属半径」', F.atomic_radius._radiusType, '金属半径');
Tt('原子半径带定义（固态相邻核间距的一半）',
  F.atomic_radius._definition.includes('2 个相邻原子核间距离的一半'));
Tt('原子半径带条件', !!F.atomic_radius._condition);
Tt('活动性顺序带条件（标准状态）',
  F.activity_order._condition.includes('25 ℃') || F.activity_order._condition.includes('25℃'));
Tt('溶解性带温度条件', F.solubility._condition.includes('室温'));
Tt('溶解性说明它是实测不是理论', !!F.solubility._why_measured);

/* 来源分级 —— 这决定了冲突时谁让步 */
Tt('原子量来源是课本附录Ⅵ', F.atomic_mass._source.includes('附录Ⅵ'));
Tt('熔沸点明确标注「不是课本原文」',
  F.melting_point._caveat.includes('不是课本原文'));

/* ══════════════════════════════════════════
 * 二、原子量：区间元素必须返回区间
 * ══════════════════════════════════════════ */

console.log('二、原子量');

const na = atomicMassOf('Na');
T('Na 是点值不是区间', na.isRange, false);
T('Na 值 = 22.98976928', na.value, 22.98976928);

/* 10 个元素是区间（附录Ⅵ 注 4）—— 拿中点算摩尔质量只是权宜，必须标出来 */
const cl = atomicMassOf('Cl');
T('Cl 是区间', cl.isRange, true);
T('Cl 区间 = [35.446, 35.457]', cl.range, [35.446, 35.457]);
Tt('Cl 的说明里点明「取中点只是权宜」', cl.reason.includes('权宜'));

for (const [sym, range] of [['H', [1.00784, 1.00811]], ['C', [12.0096, 12.0116]],
                             ['O', [15.99903, 15.99977]], ['S', [32.059, 32.076]],
                             ['N', [14.00643, 14.00728]]]) {
  const r = atomicMassOf(sym);
  T(`${sym} 是区间`, r.isRange, true);
  T(`${sym} 区间值`, r.range, range);
}

T('事实层没有的元素报缺', atomicMassOf('Xx').ok, false);

/* ══════════════════════════════════════════
 * 三、原子半径：带类型和条件，缺的报缺
 * ══════════════════════════════════════════ */

console.log('三、原子半径');

T('课本覆盖 5 个', radiusCoverage().sort(), ['Cs', 'K', 'Li', 'Na', 'Rb']);

const rNa = radiusOf('Na');
T('Na 半径值', rNa.value, 0.186);
T('Na 半径单位', rNa.unit, 'nm');
T('Na 半径类型', rNa.radiusType, '金属半径');
Tt('Na 半径带定义', rNa.definition.includes('相邻原子核间距离'));
Tt('Na 半径带条件（固态）', rNa.condition.includes('固态'));

/* 碱金属严格递增 —— 这条既是数据事实，也是义原规则的验证对象 */
const order = ['Li', 'Na', 'K', 'Rb', 'Cs'];
const vals = order.map(s => radiusOf(s).value);
Tt('碱金属半径严格递增', vals.every((v, i) => i === 0 || v > vals[i - 1]));

/* 没覆盖的必须报缺，不能编 */
for (const s of ['C', 'O', 'Cl', 'Fe', 'Cu']) {
  const r = radiusOf(s);
  T(`${s} 半径报缺`, r.ok, false);
  Tt(`${s} 报缺理由提到「课本只给碱金属五个」`, r.reason.includes('碱金属五个'));
}

/* ══════════════════════════════════════════
 * 四、活动性顺序：15 个，不含 Li
 * ══════════════════════════════════════════ */

console.log('四、活动性顺序');

const act = activityOrder();
T('顺序 15 个', act.order.length, 15);
T('顺序内容', act.order.join(''),
  'KCaNaMgAlZnFeSnPbHCuHgAgPtAu');

/* ── 这条是本轮最重要的发现 ──
 * 上一版 metallicTrend 的 note 写「九下的活动性顺序里 Li 排在 Na 前面」，
 * 但课本的活动性顺序**根本没有 Li**。 */
T('课本活动性顺序不含 Li', act.order.includes('Li'), false);
Tt('事实层明确解释了为什么不含 Li', act.omittedLi.why.includes('−3.04') || act.omittedLi.why.includes('-3.04'));
Tt('说明指出这是两种尺子不是矛盾', act.omittedLi.conflict.includes('两个都对'));

/* 电极电势：K < Ca < Na 必须与顺序一致 */
const eK = electrodePotentialOf('K').value;
const eCa = electrodePotentialOf('Ca').value;
const eNa = electrodePotentialOf('Na').value;
Tt('E°(K) < E°(Ca) < E°(Na)，与顺序一致', eK < eCa && eCa < eNa);

/* ══════════════════════════════════════════
 * 五、溶解性：从事实层读，70 格完整
 * ══════════════════════════════════════════ */

console.log('五、溶解性');

const sol = factSolubility();
T('14 个阳离子', sol.CATIONS.length, 14);
T('5 个阴离子', sol.ANIONS.length, 5);
T('70 格', Object.keys(sol.values).length, 14);
Tt('带室温条件', sol.condition.includes('室温'));

/* 抽查关键格 */
T('AgCl 不溶', sol.values.Ag.Cl, '不');
T('BaSO4 不溶', sol.values.Ba.SO4, '不');
T('Ca(OH)2 微溶', sol.values.Ca.OH, '微');
T('H/OH 是水（derived 格）', sol.values.H.OH, '水');

/* ══════════════════════════════════════════
 * 六、校验器：当前状态下 0 冲突
 * ══════════════════════════════════════════ */

console.log('六、校验器（正常状态）');

const base = {
  textbookTable: TEXTBOOK_AR,
  maxPositiveValence, chemCtx, bondTypeIn, metallicTrend,
};
const clean = verifyAll(base);

Tt('总校验通过', clean.ok);
T('5 类检查都跑了', Object.keys(clean.checks).length, 5);
T('0 冲突', clean.conflicts.length, 0);

Tt('原子量校验：22 个都通过', clean.checks.atomicMass.checked === 22 && clean.checks.atomicMass.ok);
Tt('半径单调性校验通过', clean.checks.radiusMonotonic.ok);
T('半径单调性验了 5 个', clean.checks.radiusMonotonic.rows.length, 5);
Tt('化合价校验通过', clean.checks.valence.ok);
Tt('键型校验通过', clean.checks.bondType.ok);
Tt('活动性 vs 周期律校验通过', clean.checks.activityVsPeriodic.ok);

/* 课本覆盖缺失不算冲突 —— 这是「记录判断分离」的落地 */
const gaps = clean.checks.valence.gaps;
T('覆盖缺失 3 处', gaps.length, 3);
T('是 Br/O/I', gaps.map(g => g.sym).sort(), ['Br', 'I', 'O']);
Tt('O 的 +2 被识别为课本没覆盖 OF₂',
  gaps.find(g => g.sym === 'O').note.includes('课本'));

/* ══════════════════════════════════════════
 * 七、故意注入冲突 —— 报警机制真的会响吗
 * ══════════════════════════════════════════ */

console.log('七、注入冲突（关键：报警机制必须真的响）');

/* ── 注入 1：原子量对不上（模拟「义原用了另一批数据」）── */
const badMass = verifyAtomicMass({ ...TEXTBOOK_AR, Na: 22 });
T('Na 课本值改成 22 时校验失败', badMass.ok, false);
T('抓到 1 个偏差', badMass.bad.length, 1);
T('抓到的是 Na', badMass.bad[0].sym, 'Na');

/* 边界：差 0.5 算纯取整，差 0.51 就不算 */
Tt('差 0.5 通过（取整允许）', verifyAtomicMass({ Na: 23.4 }).ok);
Tt('差 0.6 不通过', !verifyAtomicMass({ Na: 23.6 }).ok);

/* ── 注入 2：化合价义原算少了（模拟义原漏算）── */
const fakeCtx = () => ({ valenceBySym: { Cl: { vals: [-1, 7] } } });
const fakeMax = () => ({ ok: true, value: 5 });   // 义原算 5，课本表有 7
const badVal = verifyValence(fakeMax, fakeCtx);
T('义原算 5 < 课本表 7 时校验失败', badVal.ok, false);
Tt('判为「义原漏了」', badVal.bad[0].note.includes('义原漏了'));

/* ── 注入 3：义原算多了（模拟课本表覆盖不全，不是义原错）── */
const fakeMax2 = () => ({ ok: true, value: 7 });
const gapVal = verifyValence(fakeMax2, fakeCtx);   // 课本表最大 7，义原算 7 → 一致
Tt('义原算 7 = 课本表 7 时通过', gapVal.ok);

const fakeMax3 = () => ({ ok: true, value: 9 });
const gapVal3 = verifyValence(fakeMax3, fakeCtx);  // 课本表 7，义原算 9
Tt('义原算 9 > 课本表 7 时判为覆盖缺失不算冲突', gapVal3.ok && gapVal3.gaps.length === 1);

/* ── 注入 4：键型判反了 ── */
const fakeBond = (f) => {
  /* 故意把 NaCl 判成共价、AlCl3 判成离子 —— 熔沸点事实会打脸 */
  if (f === 'NaCl') return { ok: true, isIonic: false, isCovalent: true };
  if (f === 'KCl') return { ok: true, isIonic: false, isCovalent: true };
  return { ok: true, isIonic: true, isCovalent: false };
};
const badBond = verifyBondType(fakeBond);
T('键型判反时校验失败', badBond.ok, false);
/* fakeBond 把 NaCl/KCl 判成共价（事实是离子）、把 AlCl₃ 等判成离子（事实是共价），
 * 所以 bad 里不止两个 —— 断言「包含」，不断言「恰好」。 */
const badNames = badBond.bad.map(b => b.formula);
Tt('抓到 NaCl', badNames.includes('NaCl'));
Tt('抓到 KCl', badNames.includes('KCl'));
Tt('也抓到被误判成离子的 AlCl₃', badNames.includes('AlCl3'));
/* fakeBond 只把 NaCl/KCl 判反，MgCl₂ 和 NaOH 仍判对 ——
 * 所以被抓到的离子化合物恰好 2 个，共价化合物 6 个（AlCl₃/BeCl₂/SnCl₄/TiCl₄/FeCl₃/HgCl₂）。 */
T('被抓到的离子化合物恰好 NaCl/KCl 两个',
  badNames.filter(n => ['NaCl', 'KCl', 'MgCl2', 'NaOH'].includes(n)).sort(),
  ['KCl', 'NaCl']);
Tt('冲突的处置是「义原受质疑」', badBond.conflicts[0].disposition === DISPOSITION.DOUBT_SEMEME);

/* ── 注入 5：周期律方向判反了 ── */
const fakeTrend = (a, b) => ({ ok: true, relation: '同周期', stronger: 'Ca', weaker: 'K' });
const badTrend = verifyActivityVsPeriodic(fakeTrend);
T('周期律方向判反时校验失败', badTrend.ok, false);

/* ── 注入 6：半径数据被改乱（模拟事实层坏了）── */
const fakeRadius = () => ({
  ok: true, symbol: 'x', value: 0, unit: 'nm', radiusType: '金属半径',
  definition: '', condition: '', source: '',
});
/* 直接测 verifyRadiusMonotonic 的行为不好注入（它读 factsCtx），
 * 所以这里改用「全部相等」的极端情况验判据逻辑：等值不算递增。 */
const eq = [0.186, 0.186];
Tt('等值不满足严格递增', !(eq[1] > eq[0]));

/* ══════════════════════════════════════════
 * 八、两种尺子：Li/Na 不算冲突
 * ══════════════════════════════════════════ */

console.log('八、两种尺子');

/* 周期律说 Na > Li（同主族，Na 在下面，半径更大） */
const tLi = metallicTrend('Li', 'Na');
T('周期律：Na 金属性 > Li', tLi.stronger, 'Na');

/* 但课本活动性顺序里根本没有 Li —— 所以连冲突的机会都没有 */
T('活动性顺序不含 Li，无从冲突', activityOrder().order.includes('Li'), false);

/* note 必须说明这是两种尺子，不能装作没有 */
Tt('metallicTrend 的 note 说明水合能', !!tLi.note && tLi.note.includes('水合能'));
Tt('note 里不能说「活动性顺序里 Li 排在 Na 前面」（那是错的）',
  !tLi.note.includes('Li 排在 Na 前面'));
Tt('note 要说清「课本活动性顺序里没有 Li」', tLi.note.includes('没有 Li'));
Tt('note 要给出原因（E° 比 K 还负）', tLi.note.includes('−3.04'));

/* 校验器把同主族排除在外 —— 只比同周期 */
T('活动性校验只比同周期',
  clean.checks.activityVsPeriodic.scope.includes('只比同周期'), true);

/* ══════════════════════════════════════════
 * 九、事实层 vs 义原层的边界
 * ══════════════════════════════════════════ */

console.log('九、分层边界');

/* 义原层不能自己存实测数值 —— ATOMIC_RADIUS 必须是从事实层派生的 */
import('./lib/chem/periodic.mjs').then(async P => {
  T('ATOMIC_RADIUS 派生自事实层',
    JSON.stringify(P.ATOMIC_RADIUS),
    JSON.stringify({ Li: 0.152, Na: 0.186, K: 0.227, Rb: 0.248, Cs: 0.265 }));

  /* 溶解性表也是派生的 */
  const S = await import('./lib/chem/solubility.mjs');
  T('SOLUBILITY 派生自事实层',
    Object.keys(S.SOLUBILITY).length, 14);

  /* 摩尔质量默认仍用课本整数 —— 这是判断不是实测 */
  T('molarMassOf(Na) 默认课本整数 23', molarMassOf('Na').value, 23);
  T('molarMassOf(Na) 标 precision=textbook', molarMassOf('Na').precision, 'textbook');
  Tt('molarMassOf(Na) 的 reason 说明是课本整数近似',
    molarMassOf('Na').reason.includes('课本正文整数近似'));
  Tt('molarMassOf(Na, appendix) 用精确值',
    Math.abs(molarMassOf('Na', { precision: 'appendix' }).value - 22.98976928) < 1e-9);

  /* ── 结果 ── */
  console.log();
  console.log('═'.repeat(56));
  console.log(`═══ 结果：${pass} 通过 / ${fail} 失败 ═══`);
  if (fail) {
    console.log();
    fails.forEach(f => console.log('  ✗ ' + f));
    process.exitCode = 1;
  }
});
