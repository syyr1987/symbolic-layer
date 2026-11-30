/* 符号约束 + 量纲守卫 —— 化合价反推的两道闸
 *
 *   起因：选必2 剩 Be(BeCl2)、Cs(CsCl/CH3COOCs) 三个缺口。
 *   查下去发现不是「没规律」，是**方程有多个根**：
 *   Cl 在表4-2 里是 −1/+1/+5/+7 四个价，代数和方程列出来是四次的，
 *   解不出唯一值。但 Be 是金属、Cl 是非金属 —— Cl 在这个式子里只可能 −1，
 *   于是 Be = +2 唯一。
 *
 *   第一道闸（符号约束）：氧化数的定义 —— 电负性小的显正、大的显负。
 *     金属只显正价、非金属只显负价。**只筛符号，不定价态**。
 *
 *   第二道闸（量纲守卫）：反推踩到过假式子。
 *     必修1 原文「重铬酸根离子（Cr2O7²⁻）」，PDF 转文本把上标 2− 跟 7
 *     粘成 Cr2O27，方程照解：O −2 × 27 = −54，除以 2 个 Cr → Cr = +27。
 *     一个假式子污染两个元素（Cr +27 → CrAs 里 As −27），还会传给下一册。
 *     所以 |v| > 8 一律判「式子转录错误」，不写入。
 *
 *   两条闸都要防过头：
 *     符号约束不能变成「金属一定是最高正价」——那又回到 R-C28 的反推。
 *     量纲守卫不能变成「解不出就说是数据错」——真解不了要如实报 unsolvable。
 */
import fs from 'node:fs';
import { inferValenceFromFormulas } from './lib/chem/rsi.mjs';
import { learnAll } from './lib/chem/index.mjs';
import { octetBoundFromShell } from './lib/chem/atom.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, extra) {
  if (cond) { pass++; } else { fail++; fails.push(name + (extra ? ' :: ' + extra : '')); }
}
function eq(name, a, b) { ok(name, JSON.stringify(a) === JSON.stringify(b), `得到 ${JSON.stringify(a)}，期望 ${JSON.stringify(b)}`); }
function has(name, s, sub) { ok(name, String(s).includes(sub), `「${String(s).slice(0,120)}」不含「${sub}」`); }

const books = [
  ['化学九上', 'junior'], ['化学九下', 'junior'],
  ['化学必修1', 'senior'], ['化学必修2', 'senior'],
  ['化学选必1', 'senior'], ['化学选必2', 'senior'], ['化学选必3', 'senior'],
];
function rawOf(b) {
  const lp = `ingest/raw/${b}_layout.txt`, fp = `ingest/raw/${b}_flow.txt`;
  if (fs.existsSync(lp)) return fs.readFileSync(lp, 'utf8');
  if (fs.existsSync(fp)) return fs.readFileSync(fp, 'utf8');
  return null;
}

let base = null;
const per = {};
for (const [b, stage] of books) {
  base = learnAll(fs.readFileSync(`ingest/clean_${b}.txt`, 'utf8'), { base, stage, rawText: rawOf(b) });
  per[b] = base;
}
const shells = per['化学九上'].atom.shells;
const V2 = per['化学选必2'].rsi.valenceBySym;

console.log('\n【一】金属 / 非金属判据（符号约束的前提）');
{
  const cases = [['Be','metal'],['Cs','metal'],['Cl','nonmetal'],['O','nonmetal'],['Na','metal'],['C','either'],['H','nonmetal']];
  for (const [s, want] of cases) {
    const b = octetBoundFromShell(s, shells);
    ok(`${s} type = ${want}`, b.ok && b.type === want, b.ok ? `得到 ${b.type}` : b.reason);
  }
}

console.log('\n【二】符号约束解锁 BeCl2');
{
  const known = { Be: { vals: [] }, Cl: { vals: [-1, 1, 5, 7] } };
  const r = inferValenceFromFormulas(['BeCl2'], known, shells);
  eq('BeCl2 → Be 解出 [+2]', r.inferred.Be?.valences, [2]);
  eq('BeCl2 无 unsolvable', r.unsolvable.length, 0);
}

console.log('\n【三】符号约束解锁 CsCl');
{
  const known = { Cs: { vals: [] }, Cl: { vals: [-1, 1, 5, 7] } };
  const r = inferValenceFromFormulas(['CsCl'], known, shells);
  eq('CsCl → Cs 解出 [+1]', r.inferred.Cs?.valences, [1]);
}

console.log('\n【四】对照：Cl 本来就单价时也能解 —— 符号约束是「解锁」不是「替代」');
{
  const known = { Be: { vals: [] }, Cl: { vals: [-1] } };
  const r = inferValenceFromFormulas(['BeCl2'], known, shells);
  eq('Cl 只有 −1 时 Be 也是 +2（结果一致）', r.inferred.Be?.valences, [2]);
}

console.log('\n【五】符号约束不能过头：真解不了的仍解不了');
{
  /* C 是 either 类型（最外层 4），不筛符号 → 多价 → 解不了 */
  const known = { Cs: { vals: [] }, C: { vals: [-4, 2, 4] } };
  const r = inferValenceFromFormulas(['Cs4C'], known, shells);
  eq('C 多价且不筛符号 → 无解', r.inferred.Cs, undefined);
  ok('报 unsolvable', r.unsolvable.length === 1, JSON.stringify(r.unsolvable));
  has('理由说明是「筛完仍多个」', r.unsolvable[0]?.why || '', '仍有多个价态');
}
{
  /* 两个未知 → 方程不唯一，直接跳过，不许硬猜 */
  const known = { Be: { vals: [] }, Cl: { vals: [-1,1,5,7] }, Xx: { vals: [] } };
  const r = inferValenceFromFormulas(['BeCl2'], { Be: { vals: [] }, Cl: { vals: [] } }, shells);
  eq('两个未知 → 无解', Object.keys(r.inferred).length, 0);
}

console.log('\n【六】量纲守卫：假式子不许污染');
{
  const known = { Cr: { vals: [] }, O: { vals: [-2] } };
  const r = inferValenceFromFormulas(['Cr2O27'], known, shells);
  eq('Cr2O27 不写入 Cr', r.inferred.Cr, undefined);
  ok('报 unsolvable', r.unsolvable.length === 1, JSON.stringify(r.unsolvable));
  has('理由是「转录错误」', r.unsolvable[0]?.why || '', '转录错误');
  has('理由点名 Cr2O7²⁻', r.unsolvable[0]?.why || '', 'Cr2O7');
  has('理由报出解出的值 27', r.unsolvable[0]?.why || '', '27');
}

console.log('\n【七】量纲守卫的边界：8 放行、9 拦下');
{
  const k8 = { Y: { vals: [] }, O: { vals: [-2] } };
  const r8 = inferValenceFromFormulas(['Y2O8'], k8, shells);
  eq('解出 +8 放行', r8.inferred.Y?.valences, [8]);
  const r9 = inferValenceFromFormulas(['Y2O9'], k8, shells);
  eq('解出 +9 拦下', r9.inferred.Y, undefined);
  has('+9 报转录错误', r9.unsolvable[0]?.why || '', '转录错误');
}

console.log('\n【八】真实式子仍能解，且解得对');
{
  const known = { K: { vals: [1] }, Cr: { vals: [] }, O: { vals: [-2] } };
  const r = inferValenceFromFormulas(['K2Cr2O7'], known, shells);
  eq('K2Cr2O7 → Cr = +6', r.inferred.Cr?.valences, [6]);
}

console.log('\n【九】跑完七册：Cr 是 +6 不是 +27，As 没被污染');
{
  const cr = V2.Cr;
  ok('Cr 有化合价', !!cr, JSON.stringify(cr));
  eq('Cr = [+6]', cr?.vals, [6]);
  ok('Cr 来自 K2Cr2O7', JSON.stringify(cr?.inferredFrom || {}).includes('K2Cr2O7'), JSON.stringify(cr?.inferredFrom));
  const as = V2.As;
  const asVals = as?.vals || [];
  ok('As 不含 −27', !asVals.includes(-27), JSON.stringify(asVals));
  ok('As 不含 +27', !asVals.includes(27), JSON.stringify(asVals));
  const vals = Object.values(V2);
  const bad = [];
  for (const [sym, r] of Object.entries(V2)) {
    for (const v of (r.vals || [])) if (Math.abs(v) > 8) bad.push(`${sym}=${v}`);
  }
  eq('全库没有 |价| > 8 的元素', bad, []);
}

console.log('\n【十】Be / Cs 在七册跑完后有价态');
{
  eq('Be = [+2]', V2.Be?.vals, [2]);
  eq('Cs = [+1]', V2.Cs?.vals, [1]);
  ok('Be 来自 BeCl2', JSON.stringify(V2.Be?.inferredFrom || {}).includes('BeCl2'), JSON.stringify(V2.Be?.inferredFrom));
  ok('Cs 来自 CsCl', JSON.stringify(V2.Cs?.inferredFrom || {}).includes('CsCl'), JSON.stringify(V2.Cs?.inferredFrom));
}

console.log('\n【十一】端到端：选必2 只剩 Pr 一个缺口');
{
  const r2 = per['化学选必2'];
  const gaps = [];
  for (const g of (r2.rsi.gaps || [])) for (const it of (g.items || [])) gaps.push(it);
  eq('选必2 缺口数 = 1', gaps.length, 1);
  eq('缺口元素是 Pr', gaps[0]?.element, 'Pr');
  has('Pr 的理由是法则判不了', gaps[0]?.detail || '', '法则判不了');
  ok('BeCl2 不在缺口里', !gaps.some(g => g.formula === 'BeCl2'));
  ok('CsCl 不在缺口里', !gaps.some(g => g.formula === 'CsCl'));
}

console.log('\n【十二】缺口归口：式子错了不许报成「缺化合价」');
{
  const r1 = per['化学必修1'];
  const all = [];
  for (const g of (r1.rsi.gaps || [])) for (const it of (g.items || [])) all.push(it);
  const cr = all.find(x => x.formula === 'Cr2O27');
  ok('Cr2O27 仍在缺口里（没被偷偷剔掉）', !!cr, JSON.stringify(all.map(x => x.formula)));
  eq('Cr2O27 归口 SUSPECT_FORMULA', cr?.type, 'SUSPECT_FORMULA');
  has('理由说「不是缺 Cr 的化合价」', cr?.detail || '', '不是缺 Cr 的化合价');
  ok('理由不再说「表4-2 没有」', !String(cr?.detail).includes('表4-2 没有'), cr?.detail);
  has('seek 指向回原书核对式子', cr?.seek || '', '核对');
  ok('Cr 本身有 +6（式子错不代表元素没价）', JSON.stringify(V2.Cr?.vals) === '[6]', JSON.stringify(V2.Cr?.vals));
}

console.log('\n【十三】统计');
{
  let totS = 0, totF = 0;
  for (const [b] of books) { totS += per[b].rsi.stats.solved; totF += per[b].rsi.stats.formulas; }
  console.log(`  七册 ${totS}/${totF} (${(totS/totF*100).toFixed(1)}%)`);
  ok('七册 ≥ 1884/1887', totS >= 1884 && totF === 1887, `${totS}/${totF}`);

  /* 分母从 1892 掉到 1887 是**剔除了 5 个图标签假式子**，不是丢了真数据。
   *   BAl / SiGe / AsSb / TePo 来自图 4-13 的同族竖列，
   *   HLi 来自选必2 历史周期表图的相邻符号。
   *   它们之前全报 NO_VALENCE，把真缺口淹了。 */
  const allF = new Set();
  for (const [b] of books) for (const f of (per[b].rsi.probeSet.formulas || [])) allF.add(f);
  for (const bad of ['BAl', 'SiGe', 'AsSb', 'TePo', 'HLi']) {
    ok(`图标签 ${bad} 已剔除`, !allF.has(bad));
  }

  /* 防误杀 —— 判据是「同主族 + 上一周期在前 + 无下标」，
   *   方向这条不能省：SiC（碳化硅）里 Si 第 3 周期在前、C 第 2 周期在后，
   *   方向反，必须留着。只按「同族无下标」判会一次误杀 38 个式子。 */
  ok('真式子 SiC 未被误杀', allF.has('SiC'));
  ok('真式子 SO2 未被误杀（同族但有下标）', allF.has('SO2'));
}

console.log(`\n═══ 符号约束+量纲守卫：${pass} 通过 / ${fail} 失败 ═══`);
if (fail) { console.log('\n失败项：'); for (const f of fails) console.log('  ✗ ' + f); process.exit(1); }
