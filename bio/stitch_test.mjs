/**
 * bio/stitch_test.mjs —— 拼接引擎的回归测试
 *
 * 这里验的不是「拼出来的链好看」，是三件事：
 *   ① 不加约束时不多补——「能动一次」不该被要求「能复位」
 *   ② 加约束时该补的必须补——往复要拮抗、方向恒定要单向阀
 *   ③ 自动推出的链，跟 trace.mjs 里手写的 DEMAND 对得上
 *
 * 第 ③ 条是整件事的判据。手写那六条链是我凭判断写的，
 * 如果自动推出的跟它们一致，说明「现象 → 约束 → 补丁 → 链」这条路径
 * 真的能替代手写；对不上，差异在哪就是法则标错或规则不够。
 */

import { DEMAND } from './trace.mjs';
import {
  GAP, PATCHER, CONSTRAINT, PHENOMENON_SPEC, NO_GAP,
  stitch, expand, derive, auditGaps,
} from './stitch.mjs';
import { LAW_MAP } from './causal.mjs';

let pass = 0, fail = 0;
const ok = (cond, name, detail) => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  ← ' + detail : ''}`); }
};
const eq = (a, b, name) => ok(
  JSON.stringify(a) === JSON.stringify(b), name,
  `期望 ${JSON.stringify(b)}，实际 ${JSON.stringify(a)}`);
const setEq = (a, b, name) => {
  const A = [...new Set(a)].sort(), B = [...new Set(b)].sort();
  ok(JSON.stringify(A) === JSON.stringify(B), name,
    `期望 ${JSON.stringify(B)}，实际 ${JSON.stringify(A)}`);
};

console.log('\n一、不加约束时不多补');
{
  const d = derive('主动位移');
  ok(!d.derived.includes('L-antagonist'),
    '主动位移不补 L-antagonist（能动一次不要求复位）');
  ok(d.added.length === 0, '主动位移没有新增法则');
  const d2 = derive('物质运输');
  ok(!d2.derived.includes('L-valve'),
    '物质运输不补 L-valve（不要求方向恒定）');
}

console.log('\n二、加约束时该补的必须补');
{
  const d = derive('往复位移');
  ok(d.derived.includes('L-antagonist'), '往复位移自动补 L-antagonist');
  eq(d.added, ['L-antagonist'], '往复位移只新增拮抗一条');

  const d2 = derive('血液循环');
  ok(d2.derived.includes('L-valve'), '血液循环自动补 L-valve');
  eq(d2.added, ['L-valve'], '血液循环只新增单向阀一条');
}

console.log('\n三、已满足的约束不能报成缺');
{
  const d = derive('血液循环');
  const t = d.trace.find(x => x.gap === 'G-drive-source');
  ok(t && t.action === 'already-present',
    '「有驱动源」判为已满足', JSON.stringify(t));
  ok(t && t.by.includes('L-drive'), '由 L-drive 提供驱动');
}

console.log('\n四、缺口分「必须」和「可选」');
{
  const d = derive('主动位移');
  const restore = d.openGaps.find(g => g.gap === 'G-restore');
  ok(restore && restore.required === false,
    '主动位移的 G-restore 是可选开口');

  const d2 = derive('自身收缩');
  const r2 = d2.openGaps.find(g => g.gap === 'G-restore');
  ok(r2 && r2.required === false, '自身收缩的 G-restore 也是可选');

  const st = stitch(['L-contract', 'L-transmit', 'L-pivot'], ['往复']);
  ok(st.open.some(o => o.gap === 'G-restore'),
    '往复约束下不装拮抗，stitch 报缺口未闭');
}

console.log('\n五、结构补：法则填不上的位置');
{
  const d = derive('主动位移');
  const axis = d.openGaps.find(g => g.gap === 'G-fixed-axis');
  ok(!!axis, '主动位移报出 G-fixed-axis');
  ok(axis.byStructure === true, 'G-fixed-axis 标为需结构补');
  ok(axis.law === 'L-pivot', 'G-fixed-axis 挂在 L-pivot 上');
  ok((axis.couldBe || []).length === 0, 'G-fixed-axis 没有法则能补');
}

console.log('\n六、外推指向未建的法则');
{
  const d = derive('自主节律收缩');
  ok(d.derived.includes('L-rhythm'), '自主节律收缩推出 L-rhythm');
  ok(d.allLawsExist === false, 'L-rhythm 在义原层里不存在，allLawsExist=false');
  ok(!LAW_MAP.get('L-rhythm'), '确认 LAW_MAP 里确实没有 L-rhythm');
}

console.log('\n七、自动推出的链 vs 手写 DEMAND');
{
  const names = Object.keys(DEMAND).filter(p => PHENOMENON_SPEC[p]);
  eq(names.length, 6, '六个现象全部有外推规格');

  for (const p of names) {
    const hand = DEMAND[p].needs.map(n => n.cap);
    const auto = derive(p).derived;
    setEq(auto, hand, `${p}：自动链 == 手写链`);
  }
}

console.log('\n八、缺口表自洽');
{
  /* 每条缺口 id 必须唯一指向一组补丁，不能一条法则既补又不补 */
  for (const [lawId, gaps] of Object.entries(GAP)) {
    for (const g of gaps) {
      ok(Array.isArray(g.patch), `${lawId}/${g.id} 有 patch 字段`);
      ok(typeof g.what === 'string' && g.what.length > 6,
        `${lawId}/${g.id} 有缺口描述`);
      ok(!(g.patch || []).includes(lawId),
        `${lawId}/${g.id} 的补丁不包含自己`);
    }
  }

  /* 每条补丁法则必须真实存在（L-rhythm / L-negative-feedback 是故意留的洞） */
  const missing = [];
  for (const [gid, patchers] of Object.entries(PATCHER)) {
    for (const p of patchers) {
      if (!LAW_MAP.get(p)) missing.push(`${gid}→${p}`);
    }
  }
  setEq(missing,
    ['G-needs-stimulus→L-rhythm', 'G-negative-feedback→L-negative-feedback'],
    '只有两条补丁指向未建法则（L-rhythm / L-negative-feedback）');
}

console.log('\n九、约束必须挂在真实的缺口上');
{
  for (const [cname, spec] of Object.entries(CONSTRAINT)) {
    for (const gid of spec.gaps) {
      const exists = Object.values(GAP).some(gs => gs.some(g => g.id === gid));
      ok(exists, `约束「${cname}」指向的 ${gid} 真实存在`);
    }
  }
}

console.log('\n十、缺口覆盖率：不许把「没读」混成「没问题」');
{
  const a = auditGaps();
  eq(a.unreviewed, [], '80 条法则全部审过，没有未审的');
  eq(a.contradiction, [], '没有既标缺口又判无缺口的法则');
  eq(a.ghost, [], '两张表里没有不存在的法则');
  eq(a.marked + a.cleared, a.total, '已标 + 判过 = 总数');
  ok(a.ok === true, '审计通过');
}

console.log('\n十一、第二批标的缺口');
{
  ok((PATCHER['G-ph-stability'] || []).includes('L-buffer'),
    'L-ph 的 pH 稳定性由 L-buffer 补');
  setEq(PATCHER['G-junction'] || [], ['L-route'],
    'L-role 的接口缺口由 L-route 补');
  setEq(PATCHER['G-no-alternative'] || [], ['L-regulate'],
    'L-path 的唯一通路缺口由 L-regulate 补');
  setEq(PATCHER['G-what-to-become'] || [], ['L-differentiate'],
    'L-source 由 L-differentiate 补');
  setEq(PATCHER['G-cannot-revert'] || [], ['L-source'],
    'L-differentiate 由 L-source 补');

  /* 真互为补丁的一对：两个缺口是两件事，各标各的 */
  const src = (GAP['L-source'] || []).map(g => g.id);
  const dif = (GAP['L-differentiate'] || []).map(g => g.id);
  ok(src.includes('G-what-to-become') && dif.includes('G-cannot-revert'),
    'L-source / L-differentiate 各标各的缺口（不是同一缺口写两遍）');
}

console.log('\n十二、同一个缺口可以被多条法则共享');
{
  const holders = Object.entries(GAP)
    .filter(([, gs]) => gs.some(g => g.id === 'G-negative-feedback'))
    .map(([id]) => id);
  setEq(holders, ['L-balance', 'L-demand', 'L-feedback'],
    'L-balance / L-demand / L-feedback 三条都缺负反馈');
  setEq(PATCHER['G-negative-feedback'] || [], ['L-negative-feedback'],
    '负反馈缺口的补丁只有一条未建法则');
}

console.log('\n十三、结构补的第二例：L-transmit 两端同锚');
{
  const g = (GAP['L-transmit'] || []).find(x => x.id === 'G-both-ends-same');
  ok(!!g, 'L-transmit 标了 G-both-ends-same');
  ok(g && g.byStructure === true, '标为需结构补');
  ok(g && (g.patch || []).length === 0, '没有法则能补');
  ok(g && /p\.47/.test(g.src || ''), '出处标到八上p.47');
}

console.log('\n十四、补丁侧不标缺口');
{
  ok(!GAP['L-antagonist'],
    'L-antagonist 不标缺口（它是补丁，不是缺口持有者）');
  const cleared = Object.values(NO_GAP).flatMap(c => c.laws);
  ok(cleared.includes('L-antagonist'), 'L-antagonist 归入「补丁侧」分类');
}

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
