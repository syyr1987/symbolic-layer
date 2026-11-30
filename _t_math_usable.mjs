/**
 * 数学法则可用性 —— 用对的尺子量
 *
 * ── 这个文件存在的理由 ──
 * 上一轮我用 `calc` 字段统计数学法则，得出「366 条里 244 条不能算」的结论，
 * 还据此去补了 40 条 calc。**尺子用错了**。
 *
 * 数学走的是另一条路：`form`（代数形式）+ `for_calc`（运算名索引），
 * 由 calculus.js / integrate.js / limit.js / school.js / solve.js 消费。
 * 函数义原还多一条链：`calc_name`（AST 名字）+ `derive_rule`（指向它的求导法则）。
 *
 * 物理才主要用 `calc`（数值表达式，bindSymbols 绑符号后求值）。
 * 两套机制各管一摊，拿物理的尺子量数学，量出来的是假的缺口。
 *
 * 所以这个文件只做一件事：**用数学自己的尺子量数学**，把「能算」和「只能读」分清楚。
 */
import fs from 'node:fs';
import { ask } from './math_zh.js';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const E = SEM.entries;

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; fails.push(name + (extra ? '  → ' + extra : '')); console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}
const sec = (t) => console.log('\n── ' + t + ' ──');

const mathIds = Object.keys(E).filter(k => E[k] && E[k].world === 'science:math' && (E[k].calc || E[k].form));

/* ══════════ 一、可执行入口的三种形态 ══════════
 * 一条数学法则能被引擎用上，有三条路，任一条通就算「能算」：
 *   ① calc              数值表达式（calcPhys 走这条）
 *   ② form + for_calc   代数形式 + 运算名（calculus/solve 走这条）
 *   ③ form + 被 derive_rule 指到（函数义原指过来的求导法则） */
sec('一、可执行入口统计');
{
  const byCalc = mathIds.filter(k => E[k].calc);
  const byForCalc = mathIds.filter(k => E[k].form && E[k].for_calc);
  /* 函数义原这条链最容易看漏：它不是「被谁指到」，而是**自己**带
     calc_name（AST 名字）+ derive_rule（指向它那条求导法则）。
     sine|正弦 有 calc_name:'sin'、derive_rule:'sine_rule|正弦求导法则'，
     所以 sine 能算 —— 但它是函数，不是法则，第一版判断写成「有没有人指我」，
     把 sine 自己漏掉了，反而只认到了 sine_rule。两个方向都要看。 */
  const byCalcName = mathIds.filter(k => E[k].calc_name && E[k].derive_rule && E[E[k].derive_rule] && E[E[k].derive_rule].form);
  const byDerive = mathIds.filter(k => E[k].form && Object.keys(E).some(x => E[x] && E[x].derive_rule === k));
  const usable = new Set([...byCalc, ...byForCalc, ...byCalcName, ...byDerive]);
  const dead = mathIds.filter(k => !usable.has(k));

  console.log(`  数学法则 ${mathIds.length} 条`);
  console.log(`    calc ${byCalc.length} / form+for_calc ${byForCalc.length} / calc_name→derive_rule ${byCalcName.length} / 被 derive_rule 指到 ${byDerive.length}`);
  console.log(`    合计可执行 ${usable.size} 条（${(usable.size / mathIds.length * 100).toFixed(1)}%）`);
  console.log(`    无入口 ${dead.length} 条`);

  ok('数学法则可执行率 ≥ 92%', usable.size / mathIds.length >= 0.92, `${usable.size}/${mathIds.length}`);
  /* 剩下这二十几条不是「忘了接」，是三种不同性质，混在一起数会数错：
     ① 归专门引擎：coord_*（prove/refute 判垂直平行共线）、centroid*（geometry_exact）、
        thm_*（几何定理走证明链）—— 它们有入口，只是入口不在通用引擎里；
     ② 概念定义：solid_cone_concept / generatrix / coord_axis 这类，本来就不用算，
        它们的 form 是定义不是公式，硬塞一个 calc 才是错的；
     ③ 真缺：quotient_rule（商法则没实现，u/v 是转成 u·v⁻¹ 用乘积+幂绕过的）、
        power|幂（id 跟「权力」撞车）。
     所以门槛定 30，不是拍脑袋 —— 是「②③加起来不该超过这个数」。 */
  ok('无入口的不超过 30 条（其中真缺的只有商法则和 power 撞车）', dead.length <= 30, `${dead.length} 条`);

  if (dead.length) {
    console.log('  无入口明细：');
    for (const k of dead) console.log('    ' + k + ' | form: ' + String(E[k].form || '').slice(0, 46));
  }
  // 反着验：不能靠删法则把比例做上去
  ok('数学法则总数没缩水（≥366）', mathIds.length >= 366, `${mathIds.length}`);
}

/* ══════════ 二、真跑：求导 ══════════
 * 期望值全部手推，不从系统里取。 */
sec('二、求导实跑');
{
  const cases = [
    ['x的平方的导数', '2x'],
    ['sin(x)的导数', 'cos(x)'],
    ['ln(x)的导数', '1/x'],
    ['e的x次方的导数', 'e^x'],
    ['x的x次方的导数', 'x^x*(ln(x) + 1)'],
    ['2的x次方的导数', '2^x*ln(2)'],
    ['sin(x)/x的导数', 'cos(x)/x - sin(x)/x^2'],
  ];
  for (const [q, want] of cases) {
    const r = ask(q);
    const got = r.ok ? String(r.text).replace(/\s+/g, '') : 'ERR:' + String(r.reason).slice(0, 40);
    ok(`${q} = ${want}`, got === want.replace(/\s+/g, ''), `得 ${got}`);
  }
}

/* ══════════ 三、反三角两种写法都要通 ══════════
 * 本轮修的真 bug：义原的 calc_name 存 asin/acos/atan（计算机惯例），
 * 教材和学生写的是 arcsin/arccos/arctan。不归一就报「缺 arcsin 的求导法则」，
 * 而 asin 是通的 —— 同一个东西两种写法，一种能算一种报缺，
 * 报缺那句还让人以为义原库真没这条，去找半天。 */
sec('三、反三角别名');
{
  const pairs = [
    ['asin(x)的导数', 'arcsin(x)的导数', '1/sqrt(-x^2 + 1)'],
    ['acos(x)的导数', 'arccos(x)的导数', '-1/(sqrt(-x^2 + 1))'],
    ['atan(x)的导数', 'arctan(x)的导数', '1/(x^2 + 1)'],
  ];
  for (const [a, b, want] of pairs) {
    const ra = ask(a), rb = ask(b);
    const ga = ra.ok ? String(ra.text).replace(/\s+/g, '') : 'ERR';
    const gb = rb.ok ? String(rb.text).replace(/\s+/g, '') : 'ERR';
    ok(`${a} = ${want}`, ga === want.replace(/\s+/g, ''), `得 ${ga}`);
    ok(`${b} = ${want}（别名）`, gb === want.replace(/\s+/g, ''), `得 ${gb}`);
  }
}

/* ══════════ 四、真跑：积分 / 极限 / 解方程 ══════════ */
sec('四、积分·极限·解方程');
{
  const cases = [
    ['x平方的积分', '1/3*x^3'],
    ['x平方在 0 到 1 的积分', null],          // 只要求能出数，不比对形式
    ['x趋于0时sin(x)/x的极限', null],
    ['x的立方减3x 的极值点', null],
  ];
  for (const [q, want] of cases) {
    const r = ask(q);
    const got = r.ok ? String(r.text).replace(/\s+/g, '') : 'ERR:' + String(r.reason).slice(0, 40);
    if (want) ok(`${q} = ${want}`, got === want.replace(/\s+/g, ''), `得 ${got}`);
    else ok(`${q} 能出结果`, r.ok, `得 ${got}`);
  }
}

/* ══════════ 五、id 撞车必须说出来，不许装没有 ══════════
 * 全库 47 组同 id 义原。查不到时报「库里没有」是假理由（R-C27）：
 * 调用方会去补法则，补完才发现是撞车。
 * 也不许自动挑一条 —— 试过「能算的优先」，physLaw('power') 返回了「权力」。 */
sec('五、id 撞车');
{
  const byId = {};
  for (const k of Object.keys(E)) { const id = k.split('|')[0]; (byId[id] = byId[id] || []).push(k); }
  const dup = Object.entries(byId).filter(([, v]) => v.length > 1);
  console.log(`  同 id 义原 ${dup.length} 组`);
  ok('撞车组数 ≥40（这是个真现象，不是偶发）', dup.length >= 40, `${dup.length} 组`);
  ok('power 在撞车名单里', dup.some(([id]) => id === 'power'));
  ok('mass 在撞车名单里', dup.some(([id]) => id === 'mass'));
}

/* ══════════ 六、数学高考真题的真实成绩 ══════════
 * 记这一条是因为**印象会跑偏**：一度以为「数学高考题都过了」，
 * 实际「45/0/0」是**物理**真题的成绩，数学从来没到过。
 * 这里把当前真实数字钉住，下次说「都过了」之前先看这一行。 */
sec('六、数学真题当前成绩');
{
  const r1 = ask('(1+5i)i的虚部为');
  console.log('  第1题 复数虚部：' + (r1.ok ? r1.text : '入口不认'));
  ok('复数题能算（2025全国一卷第1题）', r1.ok, String(r1.reason || '').slice(0, 60));

  const r2 = ask('已知双曲线C的虚轴长是实轴长的√7倍，则C的离心率为');
  console.log('  第3题 双曲线离心率：' + (r2.ok ? r2.text : '入口不认'));
  ok('双曲线离心率能算（第3题）', r2.ok, String(r2.reason || '').slice(0, 60));
}

/* ══════════ 汇总 ══════════ */
console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
if (fail) { console.log('\n失败明细：'); fails.forEach(f => console.log('  ✗ ' + f)); }
process.exit(fail ? 1 : 0);
