/* 用装好的记忆模块试试推理 */

const C = await import('./calculus.js');
const { createSemanticLayer } = await import('./loader.js');
const MEM = await import('./memory.js');
const RC = await import('./reconcile.js');

const S = createSemanticLayer({ blocks: ['core'] }).sememes;
C.setSememes(S);
const memData = MEM.loadMemory('./core/calc_memory.json') || { records: {}, stats: {} };
MEM.setMemory(memData, './core/calc_memory.json');
C.setMemoryHooks(MEM);

const KNOWN = ['x^3','x^5','sin(x)','cos(x)','tan(x)','ln(x)','sqrt(x)','exp(x)','x*sin(x)','sin(2*x)','x^2*sin(x)','1/3*x^3','x^2+3*x'];
console.log('【一】先算一批，让记忆有东西\n');
for (const e of KNOWN) C.prove(e);
console.log(`  记住 ${MEM.memStats().records} 条\n`);

console.log('【二】对账 —— 拿积分反推回来验');
const rc = RC.reconcile();
console.log(`  验 ${rc.checked} 条：过 ${rc.passed}，败 ${rc.failed}，跳过 ${rc.skipped}\n`);

console.log('【三】推理 A：这套求导体系的根是什么');
const rootCount = new Map();
const ruleCount = new Map();
for (const r of Object.values(memData.records)) {
  for (const k of r.roots || []) rootCount.set(k, (rootCount.get(k) || 0) + 1);
  for (const k of r.rules || []) ruleCount.set(k, (ruleCount.get(k) || 0) + 1);
}
const byN = m => [...m.entries()].sort((a, b) => b[1] - a[1]);
console.log('  根（推导最后落在哪）：');
for (const [k, n] of byN(rootCount)) console.log(`    ${k}  ← ${n} 条推导都收到它`);
console.log('  用得最多的法则：');
for (const [k, n] of byN(ruleCount).slice(0, 4)) console.log(`    ${k}  ${n} 次`);

console.log('\n【四】推理 B：给没算过的式子，看能不能推出来');
for (const q of ['x^4*sin(x)', 'sqrt(x)*ln(x)', 'tan(3*x)']) {
  const r = C.prove(q);
  const knownRules = r.why.filter(w => ruleCount.has(w.ruleKey));
  const newRules = r.why.filter(w => !ruleCount.has(w.ruleKey));
  console.log(`\n  ${q} → ${r.text}`);
  console.log(`    根：${r.roots.join('、')}`);
  console.log(`    用的法则 ${r.why.length} 条，其中 ${knownRules.length} 条以前用过、${newRules.length} 条第一次用`);
  if (newRules.length) console.log(`    新用上的：${newRules.map(w => w.zh).join('、')}`);
}

console.log('\n【五】推理 C：记忆里哪些地方是空白');
const used = new Set([...ruleCount.keys()]);
const all = Object.entries(S).filter(([, v]) => v && v.up && v.up.includes('derivation_rule|求导法则'));
// 元法则不进「用过/没用过」的统计 —— 它不是一个能套的公式，永远不会出现在 why 里。
//   把它算成「从没碰过的空白」是口径错，不是真的漏了一条法则。
const metaKeys = all.filter(([, v]) => v.meta).map(([k]) => k);
const applyKeys = all.filter(([, v]) => !v.meta).map(([k]) => k);
const never = applyKeys.filter(k => !used.has(k));
console.log(`  ${applyKeys.length} 条可套用法则里，用过 ${used.size} 条，从没碰过 ${never.length} 条：`);
for (const k of never) console.log(`    ${k}`);
if (!never.length) console.log('    （一条不漏）');
if (metaKeys.length) {
  console.log(`  另有 ${metaKeys.length} 条元法则（不进 why，是所有法则的共同结构）：`);
  for (const k of metaKeys) {
    const who = Object.entries(S).filter(([, v]) => v && (v.from || []).includes(k)).map(([kk, v]) => v.zh || kk);
    console.log(`    ${S[k].zh || k}  ← 被 ${who.length} 条法则继承`);
  }
}

// 落盘。记忆只在内存里，关掉就没了 —— 那不叫记忆，叫草稿纸。
//   这一步之后，下次开机会认得「这条我算过、对过账」。
const saved = MEM.saveMemory();
console.log(`\n【六】落盘  ${saved ? '已写入 core/calc_memory.json' : '没有变化，不重复写'}`);
const st = MEM.memStats();
console.log(`  记录 ${st.records} 条，验证过 ${st.verified} 条，冲突 ${st.conflicts || 0} 条`);
