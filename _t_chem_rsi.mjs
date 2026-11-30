/**
 * 化学 RSI 测试：闭环是否真的活
 *
 *   最关键的两条不是「现在跑通了」，而是：
 *     ① 探测集跟着课本变 —— 课本多一个化学式，探测集就多一个
 *     ② 缺口真会被报出来 —— 喂一个缺数据的化学式，必须报缺，不能假装会
 */
import fs from 'node:fs';
import * as R from './lib/chem/rsi.mjs';
import { learnAtom } from './lib/chem/atom.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log(`  ✓ ${m}`); } else { fail++; console.log(`  ✗ ${m}`); } };

const t = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');

console.log('═══ 一、探测集：从课本自己抽，不手写清单 ═══\n');
/* validElements 用**原子结构**的键，不用原子量表。
 *   九上附录Ⅱ 在 PDF 里是图片，harvestAtomicMass 抽不到（返回空表），
 *   拿它当白名单会一个化学式都放不进来。rsiCycle 内部用的也是 A.shells
 *   （rsi.mjs:425），这里跟它保持一致，免得两套标准。 */
const valid = new Set(Object.keys(learnAtom(t).shells));
const P = R.harvestProbeSet(t, { validElements: valid });
ok(P.count >= 90, `抽到 ${P.count} 个化学式（≥90）`);
ok(P.formulas.includes('CaCO3') && P.formulas.includes('CO2') && P.formulas.includes('H2SO4'),
  '多元素化学式没被误杀（CaCO3 / CO2 / H2SO4 都在）');
ok(!P.formulas.includes('CU') && !P.formulas.includes('ZN'),
  '课本改错题的 CU / ZN 没被当成化学式');
ok(!P.formulas.includes('U'), '没凭空造出「铀」这个元素');
ok(P.formulas.includes('KI'), 'KI（碘化钾）没被误杀 —— 它也是纯大写两字母，但合法');

console.log('\n═══ 二、全链路：课本正文里的化学式全部算通 ═══\n');
const C = R.rsiCycle(t);
ok(C.stats.failed === 0, `真算不出 ${C.stats.failed} 个（应为 0）`);
ok(C.stats.solved === C.stats.formulas, `全通 ${C.stats.solved}/${C.stats.formulas}`);
ok(C.stats.elements >= 35, `涉及 ${C.stats.elements} 个元素`);

console.log('\n═══ 三、闭环真的补了东西 ═══\n');
ok(C.stats.beforeFix > 0, `补之前有 ${C.stats.beforeFix} 个算不出`);
ok(C.stats.afterFix === 0, `补之后 ${C.stats.afterFix} 个算不出 —— 闭环收敛`);
ok(C.stats.valenceInferred >= 3, `用「代数和为 0」反推出 ${C.stats.valenceInferred} 个元素的化合价`);

const iv = C.inferredValence.inferred;
ok(iv.Hg?.valences[0] === 2, `Hg 从 HgO 反推 = +2（氧化汞里汞是 +2 价）`);
ok(iv.I?.valences.includes(-1) && iv.I?.valences.includes(5),
  `I 从 KI 反推 -1、从 KIO3 反推 +5（碘酸钾里碘是 +5 价）`);
ok(iv.W?.valences[0] === 6, `W 从 WO3 反推 = +6（三氧化钨里钨是 +6 价）`);

console.log('\n═══ 四、两个独立来源对上了（比「课本补一个」更强） ═══\n');
ok(C.explicitZ.table.W === 74, '抽到课本原文「W 的原子序数为 74」');
/* 原来是「W 不在 shells 里 → 用课文明示值补进去」。
 *   现在周期表做全了，W 本来就在（Z=74）。断言的意义升级了：
 *   从「课本补了一个」变成「**两个独立来源对上了**」——
 *   课本原文说 74，周期表说 74，谁也没覆盖谁，交叉验证通过。
 *   哪天对不上，A.problems 会出现「原文明示 W=74 与已有 Z 冲突」。 */
ok(C.atom.shells.W?.Z === 74, 'W 的 Z=74：课本原文与周期表两个独立来源一致');
ok(!C.atom.problems.some(p => /W.*冲突|冲突.*W/.test(p)), 'W 没有 Z 冲突记录 —— 双源一致，不存在谁覆盖谁');

console.log('\n═══ 五、排布补全之后，边界只剩「学科边界」 ═══\n');
/* 原来这里验的是「图3-12 只画到 Ar，后面的元素记 notes 不算缺口」。
 *   现在构造原理把 118 个排布全补上了，「课本未提供电子层」这种边界不存在了。
 *   剩下的边界只有一种：**规律管不到的元素**（非主族）。
 *   两种边界必须分清 —— 前者是工程缺口（能补），后者是学科边界（补了也没用）。 */
ok(C.stats.notes === 0, `没有「课本未提供电子层」的记录了（构造原理全补，实际 ${C.stats.notes}）`);
ok(C.gaps.every(g => g.type !== 'NO_SHELL'), '没有 NO_SHELL 缺口 —— 118 个排布全在');
{
  const { valenceScope } = await import('./lib/chem/atom.mjs');
  const outOfScope = Object.keys(C.atom.shells).filter(s => !valenceScope(s).inScope);
  ok(outOfScope.length === 68, `68 个非主族元素报「规律管不到」（实际 ${outOfScope.length}）`);
  ok(outOfScope.every(s => C.atom.shells[s].layers), '它们**有**排布，但仍然报 outOfScope —— 边界是学科边界，不是数据缺口');
}

console.log('\n═══ 六、喂新东西：探测集必须跟着变 ═══\n');
/* 在课本末尾追加一个新化学式，探测集应该自动包含它 */
const cutAt = t.lastIndexOf('相对原子质量表');
const fake = t.slice(0, cutAt) + '\n  某新型材料 BaTiO3 由钛酸钡构成。\n' + t.slice(cutAt);
const P2 = R.harvestProbeSet(fake, { validElements: valid });
ok(P2.formulas.includes('BaTiO3'), `课本多一个 BaTiO3，探测集就多一个（${P.count} → ${P2.count}）`);

console.log('\n═══ 七、喂缺口：必须真报缺，不能假装会 ═══\n');
/* 造一个含「体系完全没有数据」元素的化学式，缺口必须被报出来 */
const ctx = { shells: C.atom.shells, masses: { ...C.atom.masses }, valenceBySym: {} };
const probe = R.probeFormula('Xx2O3', ctx);
ok(!probe.ok, '虚构元素 Xx 的化学式被判为算不出（没有硬凑答案）');
ok(probe.gaps.some(g => g.type === 'NO_Z'), '缺口类型报的是「缺质子数」');
ok(probe.gaps.some(g => g.seek && g.seek.includes('周期表')), '缺口带「回课本找什么」的指引');

/* 再试一个：元素有 Z 和相对原子质量，但化合价两条路都断 */
const ctx2 = { shells: { ...C.atom.shells }, masses: { ...C.atom.masses }, valenceBySym: {} };
ctx2.shells['Zz'] = { sym: 'Zz', Z: 999, layers: null, outer: null };
ctx2.masses['Zz'] = 1000;
const probe2 = R.probeFormula('ZzO', ctx2);
ok(probe2.gaps.some(g => g.type === 'NO_VALENCE'), '有 Z 有质量但没化合价 → 报「化合价两条路都走不通」');

console.log('\n═══ 八、诊断分桶：缺口能自己分类并给下一步 ═══\n');
const gaps = R.diagnoseGaps([probe, probe2]);
ok(gaps.length >= 2, `分出 ${gaps.length} 类缺口`);
ok(gaps.every(g => g.label && g.nextAction), '每类缺口都有名称和「下一步」');
const rep = R.formatGapReport({ stats: C.stats, gaps });
ok(rep.includes('探测集'), '报告能直接读');

console.log('\n═══ 九、三层串起来：物质 → 原子 → 化学式 → 配平 ═══\n');
import('./lib/chem/matter.mjs').then(async M => {
  const eq = await import('./lib/chem/equation.mjs');
  const cases = [
    ['2H2 + O2 = 2H2O', 'H2O'],
    ['CaCO3 = CaO + CO2', 'CaCO3'],
    ['2KClO3 = 2KCl + 3O2', 'KClO3'],
  ];
  for (const [e, probe] of cases) {
    const parsed = eq.parseEquation(e);
    const bal = parsed.ok ? eq.checkBalance(parsed) : { pass: false, detail: parsed.reason };
    const cls = M.classifyMatter(probe);
    ok(bal.pass === true && cls.ok, `${e.padEnd(22)} 配平 ✓ 且 ${probe} 由${cls.particles}构成`);
  }

  console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败 ═══`);
  process.exit(fail ? 1 : 0);
});
