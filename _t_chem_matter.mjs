/**
 * 第零层测试：物质由什么构成
 */
import fs from 'node:fs';
import * as M from './lib/chem/matter.mjs';
import { learnAtom, ionFromShell } from './lib/chem/atom.mjs';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log(`  ✓ ${m}`); } else { fail++; console.log(`  ✗ ${m}`); } };

const t = fs.readFileSync('ingest/raw/化学九上_layout.txt', 'utf8');
const A = learnAtom(t);
const L = M.learnMatter(t, { shells: A.shells });

console.log('═══ 一、学：物质构成层的义原 ═══\n');
ok(L.ok, `整层学成功（义原 ${L.stats.relationsFound}/${L.stats.relationsTotal}）`);
for (const r of L.relations) {
  ok(r.found, `${r.name}`);
}
console.log('\n  已知边界（不是错，是课本不涉及）：');
for (const c of L.caveats) console.log(`    · ${c}`);

console.log('\n═══ 二、算：给定化学式判断由什么粒子构成 ═══\n');
const cases = [
  ['Fe', 'atomic', '铁：金属，元素符号即化学式'],
  ['Cu', 'atomic', '铜：金属'],
  ['He', 'atomic', '氦：稀有气体'],
  ['C', 'atomic', '碳：固态非金属（金刚石）'],
  ['O2', 'molecular', '氧气：气态非金属，写 O2'],
  ['H2O', 'molecular', '水：非金属之间'],
  ['CO2', 'molecular', '二氧化碳'],
  ['H2SO4', 'molecular', '硫酸：共价化合物'],
  ['NaCl', 'ionic', '氯化钠：金属 + 非金属'],
  ['CuO', 'ionic', '氧化铜'],
  ['CaCO3', 'ionic', '碳酸钙'],
  ['NH4NO3', 'ionic', '硝酸铵：含铵根，无金属但仍是离子化合物'],
];
for (const [f, want, why] of cases) {
  const c = M.classifyMatter(f);
  ok(c.type === want, `${f.padEnd(8)} → 由${c.particles}构成（${why}）`);
}

/* ══ 图3-18「多种多样的物质及其组成」对照（九上 p61，读图抽出） ══
 *
 *   图的结构：
 *     元素 ──组成──> 物质
 *     物质 ──构成──> 分子 | 原子 | 离子（三选一，图上画了双向箭头可互相转化）
 *       分子：氧气、氢气、氮
 *       原子：铁、汞、金刚石
 *       离子：硫酸铜、氯化钠
 *
 *   文字层是内嵌字体乱码，这八个例子是从图上读出来的 —— 它们是**课本给的
 *   对照答案**，不是我们挑的。八个全对才算这张图抽完了。
 *
 *   「三者可互相转化」（图上的双向箭头）**不新建义原**：
 *     分子→原子 由 chem_atom_indivisible（化学变化中分子可分、原子不可分）覆盖，
 *     原子⇄离子 由 ionFromShell（得失电子）覆盖。
 *     组合推论不是新事实 —— 为它单建一条就是长脂肪（R-C29）。 */
console.log('\n═══ 二·补、图3-18 的八个例子（课本给的对照答案） ═══\n');
const fig318 = [
  ['O2', 'molecular', '氧气'], ['H2', 'molecular', '氢气'],
  ['N2', 'molecular', '氮'],   ['Fe', 'atomic', '铁'],
  ['Hg', 'atomic', '汞'],      ['C', 'atomic', '金刚石'],
  ['CuSO4', 'ionic', '硫酸铜'], ['NaCl', 'ionic', '氯化钠'],
];
for (const [f, want, why] of fig318) {
  const c = M.classifyMatter(f);
  ok(c.type === want, `${f.padEnd(8)} → 由${c.particles}构成（图3-18：${why}）`);
}

console.log('\n═══ 三、算：一个分子由几个原子构成 ═══\n');
const mol = [
  ['H2O', 3, '2 个 H + 1 个 O'],
  ['CO2', 3, '1 个 C + 2 个 O'],
  ['O2', 2, '2 个 O'],
  ['NH3', 4, '1 个 N + 3 个 H'],
  ['C6H12O6', 24, '6 + 12 + 6'],
];
for (const [f, n, why] of mol) {
  const m = M.moleculeAtoms(f);
  ok(m.total === n && m.hasMolecule, `${f.padEnd(10)} 共 ${m.total} 个原子（${why}）`);
}
ok(!M.moleculeAtoms('NaCl').hasMolecule, 'NaCl 不存在分子 —— 说「1 个 NaCl 分子」是错的');

console.log('\n═══ 四、算：元素符号的双重含义 ═══\n');
const sm = M.symbolMeaning('O', A);
ok(sm.macro.includes('元素') && sm.micro.includes('原子'), 'O 既表示氧元素，又表示 1 个氧原子');
ok(sm.atomInfo.Z === 8, 'O 的原子信息来自 atom 层：核电荷数 8');
ok(sm.withNumber.includes('2O'), '加数字后只剩微观含义：2O 不能说「2 个氧元素」');

console.log('\n═══ 五、算：化合价推化学式（课本例题） ═══\n');
const v1 = M.formulaFromValence({ sym: 'P', valence: 5 }, { sym: 'O', valence: -2 });
ok(v1.formula === 'P2O5', `P(+5) + O(-2) → ${v1.formula}（课本例题答案）`);
ok(v1.balanced, `代数和为 0：${v1.check}`);
const v2 = M.formulaFromValence({ sym: 'Al', valence: 3 }, { sym: 'O', valence: -2 });
ok(v2.formula === 'Al2O3', `Al(+3) + O(-2) → ${v2.formula}`);
const v3 = M.formulaFromValence({ sym: 'Na', valence: 1 }, { sym: 'Cl', valence: -1 });
ok(v3.formula === 'NaCl', `Na(+1) + Cl(-1) → ${v3.formula}（原子数比 1:1 时省略数字）`);
const v4 = M.formulaFromValence({ sym: 'Ca', valence: 2 }, { sym: 'Cl', valence: -1 });
ok(v4.formula === 'CaCl2', `Ca(+2) + Cl(-1) → ${v4.formula}`);
ok(v1.caveat.includes('确实存在'), '课本第二个条件如实标出：代数和为 0 不保证物质存在');

console.log('\n═══ 六、跨层：离子化合物的形成链 ═══\n');
/* 最硬的一条：由离子构成的物质，阳离子和阴离子应该正好是
 *   「金属失电子」+「非金属得电子」，且电荷比决定化学式。 */
for (const [a, b, want] of [['Na', 'Cl', 'NaCl'], ['Mg', 'Cl', 'MgCl2'], ['Al', 'O', 'Al2O3'], ['Ca', 'O', 'CaO']]) {
  const ia = ionFromShell(a, A.shells);
  const ib = ionFromShell(b, A.shells);
  if (!ia.ok || !ib.ok) { console.log(`  · ${a}/${b} 跳过：${ia.reason || ib.reason}`); continue; }
  const f = M.formulaFromValence({ sym: a, valence: ia.charge }, { sym: b, valence: ib.charge });
  ok(f.formula === want, `${a}→${ia.ion} + ${b}→${ib.ion} ⇒ ${f.formula}`);
}

console.log('\n═══ 七、跨层：由原子构成的物质应是什么元素 ═══\n');
/* 由原子直接构成的单质，课本只列了三类：金属、固态非金属、稀有气体。
 *   所以 classifyMatter 判成 atomic 的元素，在 atom 层应该：
 *     要么是稀有气体（最外层满）
 *     要么是金属（事实层名单）
 *     要么是固态非金属（C Si S P）
 *   反过来说：判成 atomic 的不该是 H N O F Cl 这些气态非金属。 */
const ATOMIC_OK = new Set(['C', 'Si', 'S', 'P', 'B', ...M.METALS]);
const atomicSyms = ['Fe', 'Cu', 'C', 'Si', 'S', 'He', 'Ne', 'Ar'];
for (const s of atomicSyms) {
  const c = M.classifyMatter(s);
  const rec = A.shells[s];
  const isNoble = rec && rec.outer === (rec.layers?.length === 1 ? 2 : 8);
  ok(c.type === 'atomic' && (isNoble || ATOMIC_OK.has(s)),
    `${s} 判为原子构成，且${isNoble ? '是稀有气体（最外层已满）' : '在金属/固态非金属名单内'}`);
}
for (const s of ['H', 'N', 'O', 'F', 'Cl']) {
  const c = M.classifyMatter(s);
  ok(!c.ok && c.suggestion === `${s}2`,
    `传元素符号「${s}」会被拒并提示单质化学式是 ${s}2 —— 不误判成原子构成`);
  ok(M.classifyMatter(`${s}2`).type === 'molecular',
    `${s}2 由分子构成（1 个分子 = 2 个 ${s} 原子）`);
}

console.log('\n═══ 八、课本原题：核电荷数少于核外电子数的一定是 ═══\n');
const anion = ionFromShell('Cl', A.shells);
ok(anion.electrons > anion.protons, `Cl− 质子 ${anion.protons} < 电子 ${anion.electrons} → 阴离子`);
const cation = ionFromShell('Na', A.shells);
ok(cation.electrons < cation.protons, `Na+ 质子 ${cation.protons} > 电子 ${cation.electrons} → 阳离子`);

console.log(`\n═══ 结果：${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
