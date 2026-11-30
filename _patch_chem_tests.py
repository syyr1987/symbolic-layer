import io

# ═══════════════════════════════════════════
# A. _t_chem_atom.mjs：43 → 118，并把「来源分档」和「主族零例外」验起来
# ═══════════════════════════════════════════
p = '_t_chem_atom.mjs'
s = io.open(p, encoding='utf-8').read()

oldA = """/* 42 个来自周期表节选（p162），Sn 是 SHELLS_EXTRA 建的（周期表节选没印到它）。
 *   这条数字会随 SHELLS_EXTRA 增长 —— 涨的时候必须红一次，逼人确认新加的那条是什么、
 *   为什么加，而不是让「42」这个数字悄悄变成假的。 */
ok(A.stats.shellsTotal === 43, `合并后覆盖 43 个元素的质子数（42 周期表 + Sn 补建，实际 ${A.stats.shellsTotal}）`);"""

newA = """/* 11-25 04:57 主人定「周期表做全」—— 从 43 涨到 118。
 *
 *   这条数字以前是 43，涨一次红一次，逼人确认新加的是什么。
 *   现在不用红了：118 是**结构上限**（周期表就 118 号），不会再有第 119 个。
 *   但红的意义变了 —— 从「确认新增」变成「确认没漏」：
 *   118 条必须一条不少，少一条就是抽样，抽样破坏规律（R-C30）。 */
ok(A.stats.shellsTotal === 118, `合并后覆盖全 118 号元素的质子数（实际 ${A.stats.shellsTotal}）`);

/* 排布来源必须能分档 —— 「课本说的」和「规则推的」混成一份，
 *   以后就分不清哪句有原文撑腰了（SHELLS_EXTRA 时代的老规矩，继续守）。 */
{
  const fromBook = Object.values(A.shells).filter(r => !r.from).length;
  const fromAufbau = Object.values(A.shells).filter(r => r.from === 'aufbau' || r.from === 'aufbau+exc').length;
  ok(fromBook === 18, `图3-12 抽到的 18 个带原文、没被覆盖（实际 ${fromBook}）`);
  ok(fromAufbau === 100, `构造原理补的 100 个标了 from:'aufbau'（实际 ${fromAufbau}）`);
  ok(fromBook + fromAufbau === 118, '两档加起来正好 118，没有第三种来源混进来');
}

/* 构造原理对**主族零例外** —— 这不是巧合，正是八隅体规则能对主族成立的原因。
 *   例外（Cr/Cu/Pd/La/Au/Lr…）全部落在 d 区、f 区。
 *   所以「主族价态边界可从最外层电子数推」这句话，现在覆盖 50 个而不是 5 个。 */
{
  const main = Object.keys(A.shells).filter(s => valenceScope(s).inScope);
  const mainExc = main.filter(s => (A.shells[s].from || '').includes('exc'));
  ok(main.length === 50, `主族 50 个（实际 ${main.length}）`);
  ok(mainExc.length === 0, `主族零例外 —— 例外全在 d/f 区（实际主族例外 ${mainExc.length} 个）`);
}"""

assert s.count(oldA) == 1, 'A 未唯一命中'
s = s.replace(oldA, newA)
io.open(p, 'w', encoding='utf-8').write(s)
print('✅ _t_chem_atom.mjs 已改')

# ═══════════════════════════════════════════
# B. _t_chem_rsi.mjs：第四、五组语义升级
# ═══════════════════════════════════════════
p = '_t_chem_rsi.mjs'
s = io.open(p, encoding='utf-8').read()

oldB = """console.log('\\n═══ 四、课本明示的事实优先于读图 ═══\\n');
ok(C.explicitZ.table.W === 74, '抽到课本原文「W 的原子序数为 74」');
ok(C.zFromText.includes('W'), 'W 用课本明示值补入，没去猜周期表图片');

console.log('\\n═══ 五、课本边界如实记账，不当缺口 ═══\\n');
ok(C.stats.notes > 0, `${C.stats.notes} 处记为「课本未提供电子层」（图3-12 只画到 Ar）`);
ok(C.gaps.every(g => g.type !== 'NO_SHELL'), '缺电子层没被算成缺口 —— 那是课本没画，不是我学错');"""

newB = """console.log('\\n═══ 四、两个独立来源对上了（比「课本补一个」更强） ═══\\n');
ok(C.explicitZ.table.W === 74, '抽到课本原文「W 的原子序数为 74」');
/* 原来是「W 不在 shells 里 → 用课文明示值补进去」。
 *   现在周期表做全了，W 本来就在（Z=74）。断言的意义升级了：
 *   从「课本补了一个」变成「**两个独立来源对上了**」——
 *   课本原文说 74，周期表说 74，谁也没覆盖谁，交叉验证通过。
 *   哪天对不上，A.problems 会出现「原文明示 W=74 与已有 Z 冲突」。 */
ok(C.atom.shells.W?.Z === 74, 'W 的 Z=74：课本原文与周期表两个独立来源一致');
ok(!C.atom.problems.some(p => /W.*冲突|冲突.*W/.test(p)), 'W 没有 Z 冲突记录 —— 双源一致，不存在谁覆盖谁');

console.log('\\n═══ 五、排布补全之后，边界只剩「学科边界」 ═══\\n');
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
}"""

assert s.count(oldB) == 1, 'B 未唯一命中'
s = s.replace(oldB, newB)
io.open(p, 'w', encoding='utf-8').write(s)
print('✅ _t_chem_rsi.mjs 已改')
