/**
 * 化学义原 × 符号系统
 *
 * 验的不是「能算」—— 那个 _t_chem_* 已经验过。这里验的是**在符号系统里有没有身份**：
 *   查得到吗？挂得上 up 吗？进得了 world 索引吗？有 def 的能不能走 calcLaw 算？
 *   没有 calc 的，有没有写明为什么没有（否则就是空壳，违反「义原层要能算」）？
 */
import fs from 'node:fs';
import { calcLaw, structFnNames } from './sememe_calc.js';
import './lib/chem/registry.mjs';
import { makeLawSet } from './sememe_law.js';

let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log(`  ✓ ${m}`); } else { fail++; console.log(`  ✗ ${m}`); } };

const SEM = JSON.parse(fs.readFileSync('core/sememes.json', 'utf8'));
const E = SEM.entries;

const CHEM = Object.entries(E).filter(([, v]) => v.world === 'science:chemistry' && v.for_calc);
const ALL_CHEM = Object.entries(E).filter(([, v]) => v.world === 'science:chemistry');

console.log('═══ 一、义原在库里，不是散在模块里 ═══\n');
ok(CHEM.length >= 11, `science:chemistry 带 for_calc 的义原 ${CHEM.length} 条（≥11）`);
ok(ALL_CHEM.length >= 130, `science:chemistry 总数 ${ALL_CHEM.length} 条（原 119 + 新增）`);
const before = 119;
ok(ALL_CHEM.length - before >= 13, `新增 ${ALL_CHEM.length - before} 条，与 RELATIONS 的 13 条唯一义原对得上`);

console.log('\n═══ 二、每条都有身份：up / about / 原文 ═══\n');
const mine = Object.entries(E).filter(([k]) => k.startsWith('chem_'));
/* 两类义原，要求不同 —— 不是放松，是分类：
 *   课本来的 → 必须有 text + anchors，能回溯到课本哪一句；
 *   常识补的（chem_why_*）→ 课本九上**根本没讲**价态的成因，
 *     所以不要求它假装有原文，但**必须**写 explain.src_note 交代来源。
 *   「不要求有原文」和「允许来源不明」是两回事。
 *
 * 解释义原的名单写在这里，是为了让「加了没登记」能被抓住：
 *   库里有 explain 的条数必须等于这份名单，不等就说明有人往库里塞了解释义原
 *   却没进名单（那样它不会被任何断言覆盖，等于没测）。 */
const WHY_IDS = [
  'chem_why_multi_valence',                                        // 通则
  'chem_why_fe_valence', 'chem_why_cu_valence',                    // 来路一：多层电子可动
  'chem_why_mn_valence', 'chem_why_sn_valence',
  'chem_why_c_valence', 'chem_why_n_valence', 'chem_why_p_valence', // 来路二：价电子多于 1
  'chem_why_s_valence', 'chem_why_cl_valence',
];
const BOOK_COUNT = 14;   // 课本九上直接抽出来的（matter 9 + atom 5，去重后 13 + naming 1）
const fromBook = mine.filter(([, v]) => !v.explain);
const fromSense = mine.filter(([, v]) => !!v.explain);
ok(fromBook.length === BOOK_COUNT, `课本来的 chem_ 义原 ${fromBook.length} 条（=${BOOK_COUNT}）`);
ok(fromSense.length === WHY_IDS.length,
   `常识补的解释义原 ${fromSense.length} 条（=${WHY_IDS.length}，与名单一致）`);
ok(mine.length === BOOK_COUNT + WHY_IDS.length,
   `chem_ 前缀义原共 ${mine.length} 条（=${BOOK_COUNT + WHY_IDS.length}）`);

let noUp = [], noAbout = [], noText = [], noAnchors = [], noSrc = [];
for (const [k, v] of mine) {
  if (!v.up?.length) noUp.push(k);
  if (!v.about) noAbout.push(k);
  if (v.explain) {
    if (!v.explain.src_note) noSrc.push(k);
  } else {
    if (!v.text) noText.push(k);
    if (!v.anchors?.length) noAnchors.push(k);
  }
}
ok(noUp.length === 0, `全部挂上了 up（缺：${noUp.join(',') || '无'}）`);
ok(noAbout.length === 0, `全部指向了 about 概念义原（缺：${noAbout.join(',') || '无'}）`);
ok(noText.length === 0, `课本来的都保留了原文（缺：${noText.join(',') || '无'}）`);
ok(noAnchors.length === 0, `课本来的都带原文锚点（缺：${noAnchors.join(',') || '无'}）`);
ok(noSrc.length === 0, `常识补的都交代了来源（缺：${noSrc.join(',') || '无'}）`);

console.log('\n═══ 三、up 指向的义原真的存在，不是断链 ═══\n');
const broken = [];
for (const [k, v] of mine) {
  for (const u of v.up || []) if (!E[u]) broken.push(`${k} → ${u}`);
  if (v.about && !E[v.about]) broken.push(`${k} → about ${v.about}`);
}
ok(broken.length === 0, `没有断链（${broken.join('；') || '全部可达'}）`);

console.log('\n═══ 四、有 calc 的走 calcLaw 真能算 ═══\n');
const cases = [
  ['chem_three_particles', { formula: 'NaCl' }, r => r.particles === '离子', 'NaCl → 离子'],
  ['chem_three_particles', { formula: 'CO2' }, r => r.particles === '分子', 'CO2 → 分子'],
  ['chem_three_particles', { formula: 'Fe' }, r => r.particles === '原子', 'Fe → 原子'],
  ['chem_molecule_from_atoms', { formula: 'H2O' }, r => r.total === 3, 'H2O 共 3 个原子'],
  ['chem_symbol_means', { sym: 'O' }, r => /这种元素/.test(r.macro) && /1 个 O 原子/.test(r.micro), 'O 的双重含义'],
  ['chem_valence_to_formula', { posSym: 'P', posVal: 5, negSym: 'O', negVal: -2 },
    r => r.formula === 'P2O5', 'P(+5) + O(-2) → P2O5'],
  ['chem_charge_equal', { sym: 'Na' }, r => r === 11, 'Na 质子数 11'],
  ['chem_mass_approx', { sym: 'C' }, r => r === 6, 'C 中子数 6（Ar 12 − Z 6）'],
  ['chem_outer_shell', { sym: 'Fe' }, r => JSON.stringify(r.valences) === '[2,3]',
    'Fe 化合价 [2,3] —— 最外层规则给不出，走查表'],
  ['chem_stable_shell', { sym: 'Ne' }, r => r === 8, 'Ne 最外层 8'],
  ['chem_atom_indivisible', { equation: '3Fe+2O2→Fe3O4' }, r => r.pass === true, 'Fe3O4 配平通过'],
  ['chem_atom_indivisible', { equation: 'Fe+O2→Fe3O4' }, r => r.pass === false, '没配平会被判错'],
];
for (const [id, bind, pred, label] of cases) {
  const key = Object.keys(E).find(k => k.startsWith(id + '|'));
  const law = E[key];
  let r, err = null;
  try { r = calcLaw(law, bind); } catch (e) { err = e.message; }
  ok(!err && pred(r), `${label}${err ? ` —— 抛了：${err}` : ''}`);
}

console.log('\n═══ 五、没有 calc 的必须写明为什么 ═══\n');
const noCalc = mine.filter(([, v]) => !v.def && !v.calc);
const pureConcept = noCalc.filter(([, v]) => !v.explain);
const explainChain = noCalc.filter(([, v]) => !!v.explain);
ok(pureConcept.length === 2, `纯概念无 calc ${pureConcept.length} 条（分子定义 / 粒子运动）—— 回答「是什么」不回答「算多少」`);
ok(explainChain.length === WHY_IDS.length, `解释链无 calc ${explainChain.length} 条（chem_why_*）—— 回答「为什么」不回答「算出什么」`);
const noWhy = noCalc.filter(([, v]) => !/为什么没有 calc/.test(v.note || ''));
ok(noWhy.length === 0, `全部写明了理由（缺：${noWhy.map(([k]) => k).join(',') || '无'}）`);

console.log('\n═══ 六、缺参数要抛，不兜底 ═══\n');
{
  const key = Object.keys(E).find(k => k.startsWith('chem_three_particles|'));
  let msg = null;
  try { calcLaw(E[key], {}); } catch (e) { msg = e.message; }
  ok(msg && /缺参数/.test(msg), `不给 formula 直接抛「缺参数」（${msg}）`);
}
{
  const key = Object.keys(E).find(k => k.startsWith('chem_outer_shell|'));
  let msg = null;
  try { calcLaw(E[key], { sym: 'U' }); } catch (e) { msg = e.message; }
  ok(msg && /U/.test(msg), `U 没有电子层分布时如实报错，不编（${msg}）`);
}

console.log('\n═══ 七、进得了前缀索引 —— 和物理同一套查询器 ═══\n');
const LAW = makeLawSet(['chem_']);
LAW.setSememes(SEM);
const byPrefix = Object.entries(E).filter(([, v]) => v.for_calc && v.for_calc.startsWith('chem_'));
ok(byPrefix.length >= 12, `chem_ 前缀法则 ${byPrefix.length} 条`);
ok(!!LAW.lawOf('chem_three_particles'), '按 for_calc 查得到 chem_three_particles');
ok(!!LAW.lawOf('chem_valence_to_formula'), '按 for_calc 查得到 chem_valence_to_formula');
ok(LAW.lawOf('chem_molecule_smallest') == null, '概念义原不进法则索引（它没有 for_calc）');

console.log('\n═══ 八、物理没被带坏 ═══\n');
const PHYS = makeLawSet(['phys_']);
PHYS.setSememes(SEM);
const physN = Object.entries(E).filter(([, v]) => v.for_calc && v.for_calc.startsWith('phys_')).length;
ok(physN >= 60, `phys_ 法则仍有 ${physN} 条`);
ok(!!PHYS.lawOf('phys_newton2'), '物理法则查得到');
const { calcPhys } = await import('./school_phys.js');
const S = await import('./school_phys.js');
S.setSememes(SEM);
const F = calcPhys('phys_newton2', { m: 2, a: 3 });
ok(F === 6 || F?.F === 6 || F?.value === 6, `F=ma：2×3=${JSON.stringify(F)}`);

console.log('\n═══ 九、模块与库对账 —— 两边不能各说各话 ═══\n');
const { verifySememes } = await import('./lib/chem/index.mjs');
const V = verifySememes();
ok(V.ok, `模块 ${V.moduleCount} 条 ↔ 库 ${V.libCount} 条，零缺口零多余`);
ok(V.missing.length === 0, `模块里有、库里没有：${V.missing.join(',') || '无'}`);
ok(V.extra.length === 0, `库里有、模块里没有：${V.extra.join(',') || '无'}`);
ok(V.rows.every(r => r.hasUp && r.hasAnchors), '每条都挂了 up 且带原文锚点');
ok(V.structFns >= 15, `结构算子 ${V.structFns} 个可用`);
ok(V.rows.filter(r => !r.hasDef).length === 2,
  `只有 ${V.rows.filter(r => !r.hasDef).length} 条是纯概念（分子定义 / 粒子运动）`);

console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
