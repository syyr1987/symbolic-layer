/* _t_p5.mjs —— P5「闭环四步过程化」的验收测试
 *
 * PLAN 给 P5 三条判据：
 *   ① 给一个空概念（比如「选择排序」），符号系统自己产出候选义原、自己验证、自己落库
 *   ② 我只审 diff，不写代码
 *   ③ 全程轨迹可查：为什么选这个模板、验证过了哪几条、为什么判定不重复
 *
 * 实际达成情况写在 PLAN 的 P5 节。这份测试覆盖的是「四步各自真的在判」：
 *   缺口扫描不能把名词报成缺口、结构校验要能抓出错、对撞要比得出结果、
 *   查重要撞得出三种重复、落库不能顺手改别人。
 *
 * 判据②是过程性的，测不了 —— 它靠的是 run.mjs 默认不写库，人看过才 --write。
 */

import fs from 'node:fs';
import { rToNum } from './school_trig.js';
import { isR } from './exact_value.js';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import './lib/all_ops.mjs';
import { setSememes } from './solve.js';

import { scanOne, scanAll, findKey, findLaws, needsLaw, hasLaw } from './bootstrap/gap.mjs';
import { checkCandidate, checkComplexity, TEMPLATES } from './bootstrap/templates.mjs';
import { verifyBySibling, checkGrowth, norm, same, runProc } from './bootstrap/verify.mjs';
import { checkDup, similarity, shapeOf } from './bootstrap/dedupe.mjs';
import { loadLib, renderDiff } from './bootstrap/commit.mjs';

const lib = loadLib();
const E = lib.entries;
setSememes(E);
setProcLaws(E);

let pass = 0, fail = 0;
const ok = (name, got, want) => {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; }
  else { fail++; console.log(`  ✗ ${name}\n      得到 ${g}\n      期望 ${w}`); }
};
const okTrue = (name, cond, detail = '') => {
  if (cond) pass++;
  else { fail++; console.log(`  ✗ ${name}${detail ? '\n      ' + detail : ''}`); }
};
const sec = (s) => console.log(`\n── ${s} ──`);

const spec = (await import('./bootstrap/specs/merge_sort.mjs')).default;

/* ═══ ① 缺口扫描 ═══ */
sec('① 缺口扫描');

ok('归并排序已补全 → ok', scanOne(E, '归并排序').gap, 'ok');
ok('选择排序 → ok', scanOne(E, '选择排序').gap, 'ok');
ok('一次函数 → no_law（函数家族该有法则，但没写）', scanOne(E, '一次函数').gap, 'no_law');
ok('氢 → not_applicable（元素不需要 procedure）', scanOne(E, '氢').gap, 'not_applicable');
ok('库里没有的名字 → no_concept', scanOne(E, '薛定谔排序').gap, 'no_concept');

/* 名词不能被报成缺口 —— 这是第一版 scanAll 的坑：3277 条噪音里真正的几十条全淹了。 */
const all = scanAll(E);
okTrue('全库缺口数在两位数（不是 3277 那种噪音）', all.length < 100, `现在 ${all.length} 条`);
okTrue('缺口里没有化学元素', !all.some(g => /chemical_element/.test((E[g.conceptKey]?.up || []).join(','))),
  `元素类：${all.filter(g => /chemical_element/.test((E[g.conceptKey]?.up || []).join(','))).map(g => g.conceptKey).slice(0,3).join(',')}`);

/* hasLaw 的判据不能只看 for_calc —— procedure 义原根本不写 for_calc。 */
okTrue('procedure 义原算「有法则」', hasLaw(E['proc_selection_sort|选择排序']));
okTrue('纯概念义原不算「有法则」', !hasLaw(E['linear_function|一次函数']));
ok('findLaws 认「自己就是法则」的形态', findLaws(E, 'proc_selection_sort|选择排序'), ['proc_selection_sort|选择排序']);
ok('findLaws 认 about 指向的形态', findLaws(E, 'merge_sort|归并排序'), ['proc_merge_sort|归并排序']);
ok('needsLaw：算法家族该有', needsLaw(E, 'proc_selection_sort|选择排序').need, true);
ok('needsLaw：化学元素不该有', needsLaw(E, 'hydrogen|氢').need, false);

/* ═══ ② 模板校验 ═══ */
sec('② 模板校验');

ok('三条范式都在', Object.keys(TEMPLATES).sort(), ['nested_loop', 'recursive_divide', 'single_loop']);

const badUnbound = { kind: 'procedure', params: ['A'], init: {}, complexity: 'O(n)',
  steps: [{ op: 'set', var: 's', expr: 's + 1' }, { op: 'return', expr: 's' }] };
const chk1 = checkCandidate(badUnbound);
okTrue('抓出「表达式里用了未绑定的变量」', chk1.errors.some(e => /里的 s 没绑定/.test(e)), chk1.errors.join(' / '));

/* 首次赋值不算「未绑定」—— 早先这条判据写反了，归并排序的 mid / left / out 全被拦下。 */
const firstAssign = { kind: 'procedure', params: ['n'], init: {}, complexity: 'O(n)',
  steps: [{ op: 'set', var: 'mid', expr: 'floor(n / 2)' }, { op: 'return', expr: 'mid' }] };
const chk2 = checkCandidate(firstAssign);
okTrue('首次赋值不被误判成「未绑定」', !chk2.errors.some(e => /mid/.test(e)), chk2.errors.join(' / '));

const badCall = { kind: 'procedure', params: ['n'], init: {}, complexity: 'O(n)',
  steps: [{ op: 'call', var: 'x', proc: 'proc_不存在的', args: {} }, { op: 'return', expr: 'x' }] };
const chk3 = checkCandidate(badCall, { knownProcs: new Set(['proc_merge_sort|归并排序']) });
okTrue('抓出 call 指向不存在的过程', chk3.errors.some(e => /不在过程表里/.test(e)), chk3.errors.join(' / '));

const noWhile = { kind: 'procedure', params: ['n'], init: {}, complexity: 'O(1)',
  steps: [{ op: 'return', expr: 'n' }] };
const chk4 = checkCandidate(noWhile);
okTrue('没有循环也套不进任何范式', chk4.errors.some(e => /三条范式都对不上/.test(e)));

const chkGood = checkCandidate(spec.def, { key: spec.lawKey, knownProcs: new Set([spec.lawKey, 'proc_bubble_sort|冒泡排序']) });
ok('归并排序的 def 通过结构校验', chkGood.ok, true);
ok('归并排序匹配 recursive_divide（不是最松的 single_loop）', chkGood.template, 'recursive_divide');
okTrue('复杂度格式错误能抓', !!checkComplexity('recursive_divide', 'nlogn'));
ok('复杂度格式正确不报错', checkComplexity('recursive_divide', 'O(n log n)'), null);

/* ═══ ③ 验证 ═══ */
sec('③ 验证（与兄弟算法对撞）');

const candEntry = { ...E[spec.lawKey] };
delete candEntry.key;

const v = verifyBySibling({ E, candidate: candEntry, candidateKey: spec.lawKey,
  siblingKey: spec.verify.sibling, cases: spec.verify.cases });
ok('8 组全部和冒泡一致', [v.pass, v.total], [8, 8]);

/* 对撞要跑两次（候选一次、兄弟一次），用的是同一份输入。
 *   求值器的 wrap 会原地把元素换成 R —— 第一次跑完输入就被改了，
 *   第二次兄弟拿到的是 R 对象数组，比出来的结果没有意义。 */
const probe = [{ A: [5, 2, 9, 1] }];
const snapshot = JSON.stringify(probe[0].A);
verifyBySibling({ E, candidate: candEntry, candidateKey: spec.lawKey, siblingKey: spec.verify.sibling, cases: probe });
ok('对撞后输入数组没被 wrap 污染', JSON.stringify(probe[0].A), snapshot);

/* 复杂度实测：n 32→64，O(n log n) 该涨约 2.3 倍（2 倍规模 × 7/6 层）。 */
let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed; };
const gen = (n) => ({ A: Array.from({ length: n }, () => (rnd() % 200) - 100) });
const gr = checkGrowth({ E, candidate: candEntry, candidateKey: spec.lawKey, gen, n1: 32, n2: 64, expect: 'O(n log n)' });
okTrue('复杂度实测落在 O(n log n) 判据带里', gr.ok, gr.why);

/* 归并 vs 选择排序：比**增长率**，不比绝对步数。
 *   绝对步数比不了 —— 过程通道里每次 call 都 tick 一次，递归的调用开销被放大，
 *   n=64 时归并 4943 步反而比选择排序 4632 步多。步数在这里度量的是「解释器跑了多少条指令」，
 *   不是「算法做了多少工作」。增长率才是复杂度的直接体现：
 *   O(n log n) 规模翻倍涨 ~2.3 倍，O(n^2) 涨 ~4 倍。 */
const A32 = Array.from({ length: 32 }, (_, i) => (i * 37 + 11) % 100);
const A64 = Array.from({ length: 64 }, (_, i) => (i * 37 + 11) % 100);
const sMerge32 = runProc(E, spec.lawKey, { A: A32 }).steps;
const sMerge64 = runProc(E, spec.lawKey, { A: A64 }).steps;
const sSel32 = runProc(E, 'proc_selection_sort|选择排序', { A: A32 }).steps;
const sSel64 = runProc(E, 'proc_selection_sort|选择排序', { A: A64 }).steps;
const rMerge = sMerge64 / sMerge32, rSel = sSel64 / sSel32;
okTrue('规模翻倍时归并的步数增长明显慢于选择排序', rMerge < rSel * 0.75,
  `归并 ${rMerge.toFixed(2)}× vs 选择 ${rSel.toFixed(2)}×`);

/* ═══ ④ 查重 ═══ */
sec('④ 查重');

const dupKey = checkDup(E, { key: spec.lawKey, zh: '归并排序', en: 'merge sort', def: spec.def });
okTrue('重键能撞出来', dupKey.hits.some(h => h.kind === '重键'), dupKey.hits.map(h => h.kind).join(','));

const dupName = checkDup(E, { key: 'proc_merge_sort_v2|归并排序', zh: '归并排序', en: 'merge sort v2' });
okTrue('重名能撞出来', dupName.hits.some(h => h.kind === '重名'), dupName.hits.map(h => h.kind).join(','));

/* 重结构：拿选择排序的 def 换个名字再交一次，必须判重复。 */
const dupShape = checkDup(E, { key: 'proc_foo|假算法', zh: '假算法', en: 'fake', def: E['proc_selection_sort|选择排序'].def });
okTrue('重结构（换个名字抄一遍）能撞出来', dupShape.hits.some(h => h.kind === '重结构'), dupShape.hits.map(h => h.kind).join(','));

ok('自己和自己相似度 = 1', similarity(E, { def: spec.def }, spec.lawKey).ratio, 1);
const simBubble = similarity(E, { def: spec.def }, 'proc_bubble_sort|冒泡排序');
okTrue('和冒泡的相似度 < 0.5（说明不是抄的）', simBubble.ratio < 0.5, simBubble.note);

/* ═══ ⑤ 落库结果 ═══ */
sec('⑤ 落库结果');

okTrue('概念义原已在库里', !!E['merge_sort|归并排序']);
okTrue('法则义原已在库里', !!E[spec.lawKey]);
ok('概念义原的 up 指向算法', E['merge_sort|归并排序'].up, ['algorithm|算法']);
ok('法则义原的 about 指向概念', E[spec.lawKey].def.about, 'merge_sort|归并排序');
okTrue('两条都标了 bootstrap 来源', E['merge_sort|归并排序'].src === 'bootstrap' && E[spec.lawKey].src === 'bootstrap');

/* setProcLaws 会挂 key 字段，那是运行时索引，不该落盘 —— 落盘后 22 条老 procedure 也会被带上。
 *   注意要**重新读文件**检查：内存里的 E 刚被 setProcLaws 挂过 key，查它等于自己查自己。 */
const onDisk = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const procs = Object.keys(onDisk).filter(k => onDisk[k] && onDisk[k].def && onDisk[k].def.kind === 'procedure');
const polluted = procs.filter(k => 'key' in onDisk[k]);
okTrue('落盘的 procedure 没有残留的运行时 key 字段', polluted.length === 0, polluted.slice(0, 3).join(','));

ok('库的 count 字段和实际条数一致', lib.count, Object.keys(E).length);

/* ═══ ⑥ 产物能跑 ═══ */
sec('⑥ 产物能跑');

const num = (x) => Array.isArray(x) ? x.map(num) : (isR(x) ? rToNum(x) : x);
const cases = [[], [1], [2, 1], [5, 2, 9, 1], [3, 3, 1, 2, 2], A64];
let allOk = true;
for (const A of cases) {
  const want = [...A].sort((a, b) => a - b);
  const got = num(calcLaw(E[spec.lawKey], { A: [...A] }).value);
  if (!same(got, want)) { allOk = false; console.log(`    n=${A.length} 得到 ${JSON.stringify(got).slice(0, 80)}`); }
}
okTrue('归并排序 6 组输入（含空表、单元素、重复、n=64）全对', allOk);

/* 稳定性的直接证据：等值元素在合并时左边先出。 */
const stab = num(calcLaw(E[spec.lawKey], { A: [3, 1, 3, 1, 3] }).value);
ok('重复元素排完仍是 [1,1,3,3,3]', stab, [1, 1, 3, 3, 3]);

/* renderDiff 能印出可读的 diff（判据③：人审的东西得看得懂）。 */
const d = renderDiff(spec.lawKey, E[spec.lawKey]);
okTrue('diff 第一行是 + key', d.split('\n')[0].startsWith('+ proc_merge_sort'), d.split('\n')[0]);
okTrue('diff 里能看见 steps 的条数', /steps: \[\d+ 项\]/.test(d), d.split('\n').find(l => /steps/.test(l)));

console.log(`\n═══ P5：通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
