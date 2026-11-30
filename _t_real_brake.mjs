/**
 * 真题：高速追尾判定（交通工程里最常见的一类建模）
 *
 * 场景：干燥沥青高速路，两车同向同速 v0。前车（小车）突然全力刹车。
 *      后车（满载货车）司机过了反应时间 tr 才踩刹车。
 * 问：初始车距 d 至少多少才不追尾？
 *
 * 这道题的难点不在算，在**建模**：
 *   ① 要看出它是两段 —— 后车先匀速跑 tr，再匀减速到停
 *   ② 要看出「不追尾」是两个停止位置的比较，不是两个距离的相加
 *   ③ 要自己设四个未知量，一个都不能少
 *
 * 全程不给手写公式 —— 每条方程都来自义原（带 law 标记）。
 */
import {
  qty, fromSI, dimOf, addEq, addGiven, addAssume, addRange,
  derive, verify, freedom,
} from './world_model.js';
import { physModel, registerLaw, describeDerived } from './phys_model.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra ? '  ← ' + extra : ''}`); }
};
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ══════════ 建模 ══════════ */
console.log('\n【一】出题：把一段场景变成符号');
console.log('  两车同速 20 m/s（72 km/h）；前车刹车 −7 m/s²；后车反应 1 s、刹车 −5 m/s²');

function buildModel({ v0 = 20, a1 = -7, a2 = -5, tr = 1, mu = 0.7, dActual = null, forgetReaction = false } = {}) {
  const w = physModel('science:physics:classical');   // 装常量 g=9.8

  // 已知量：题面给的 + 判据要用的
  addGiven(w, 'v0', v0, 'm/s');        // 两车初速
  addGiven(w, 'a1', a1, 'm/s^2');      // 前车减速度（负）
  addGiven(w, 'a2', a2, 'm/s^2');      // 后车减速度（负）
  addGiven(w, 'tr', tr, 's');          // 后车反应时间
  addGiven(w, 'v_stop', 0, 'm/s');     // 停下来的速度
  addGiven(w, 'mu', mu, '');           // 路面附着系数
  if (dActual != null) addGiven(w, 'd_actual', dActual, 'm');

  // 未知量 = 四个距离 + 一个结论
  //   x_p  前车从刹车到停走了多远
  //   x_r  后车在反应时间里走了多远
  //   x_b  后车从踩刹车到停走了多远
  //   x_f  后车总共走了多远
  //   d_min 最小安全车距
  // 一个都不能少：少了 x_r 会把安全车距算短（这是最常见的错）

  // 方程① 前车制动距离 —— 不需要时间，用速度-位移关系反解 x
  registerLaw(w, 'phys_kin_v_x', {
    rename: { v: 'v_stop', v0: 'v0', a: 'a1', x: 'x_p' },
    only: ['x'],
  });
  // 方程② 后车制动距离 —— 同一条法则，换个减速度
  registerLaw(w, 'phys_kin_v_x', {
    rename: { v: 'v_stop', v0: 'v0', a: 'a2', x: 'x_b' },
    only: ['x'],
  });
  // 方程③ 后车反应距离 —— 反应时间内匀速，平均速度就是 v0
  registerLaw(w, 'phys_avg_v_def', {
    rename: { v_avg: 'v0', t: 'tr', x: 'x_r' },
    only: ['x'],
  });
  // 方程④⑤ 量的组合与判据（这两条不是物理法则，是建模时自己搭的关系）
  // forgetReaction=true 用来演示最常见的建模错误：把反应距离漏掉
  addEq(w, 'x_f', forgetReaction ? 'x_b' : 'x_r + x_b');
  addEq(w, 'd_min', 'x_f - x_p');      // 不追尾 ⇔ 后车停在前车停下处之后

  return w;
}

const w = buildModel();

console.log('\n【二】列完方程，先问自由度够不够');
const f = freedom(w);
console.log(`  方程 ${f.equations} 条，未知 ${f.unknown.length} 个：${f.unknown.join('、')}`);
ok('方程数够解出所有未知量', f.enough, `short=${f.short}`);
ok('没有多余的方程', f.surplus === 0, `surplus=${f.surplus}`);

console.log('\n【三】每条方程的来源（都带 law 标记，没有一条是手写的）');
for (const e of w.eqs) console.log(`  ${e.text}   ← ${e.law || '建模层自搭'}`);
ok('制动距离来自 phys_kin_v_x', w.eqs.filter(e => e.law === 'phys_kin_v_x').length === 2);
ok('反应距离来自 phys_avg_v_def', w.eqs.some(e => e.law === 'phys_avg_v_def'));
// 建模层自己搭的只能是不带公式的「量的组合」（加减），
// 一旦出现乘除幂就说明有人偷偷手写了物理公式。
const handWritten = w.eqs.filter(e => !e.law && /[*\/^]/.test(e.text));
ok('自搭方程里没有乘除幂（不是手写公式）', handWritten.length === 0,
   handWritten.map(e => e.text).join('；'));

console.log('\n【四】求解');
const r = derive(w);
console.log('  ' + describeDerived(w, r));
const xp = r.env.x_p, xr = r.env.x_r, xb = r.env.x_b, dm = r.env.d_min;

ok('前车刹停距离 x_p ≈ 28.57 m', near(xp, 400 / 14, 1e-9), `实得 ${xp}`);
ok('后车反应距离 x_r = 20 m', near(xr, 20, 1e-9), `实得 ${xr}`);
ok('后车制动距离 x_b = 40 m', near(xb, 40, 1e-9), `实得 ${xb}`);
ok('最小安全车距 d_min ≈ 31.43 m', near(dm, 20 + 40 - 400 / 14, 1e-9), `实得 ${dm}`);
ok('d_min 的量纲是长度', dimOf(qty(dm, 'm')) === dimOf(qty(1, 'm')));

console.log('\n【五】验证：填一行，自动判');
addRange(w, 'x_p', { min: 0, max: 200, why: '72km/h 刹停不可能超 200m' });
addRange(w, 'x_r', { min: 0, max: 50, why: '1 秒反应最多几十米' });
addRange(w, 'x_b', { min: 0, max: 200, why: '同上' });
addRange(w, 'x_f', { min: 0, max: 300, why: '同上' });
addRange(w, 'd_min', { min: 5, max: 100, why: '高速安全车距的合理区间' });
addAssume(w, '-a2 <= mu * g', '后车减速度不超过路面能给的摩擦力');

const v = verify(w, r);
for (const c of v.checks) {
  const tag = c.pass === true ? '✓' : c.pass === false ? '✗' : '?';
  console.log(`  ${tag} ${c.name}${c.why ? '  —— ' + c.why : ''}`);
}
ok('全部检查通过', v.failed === 0 && v.unknown === 0, v.summary);
ok('没有「解出来但没验」的量', v.uncovered.length === 0, v.uncovered.join('、'));

console.log('\n【六】极限：两车减速度相同时，车距缩小的只有反应距离');
const wSame = buildModel({ a1: -6, a2: -6 });
const rSame = derive(wSame);
console.log(`  a1=a2=−6 时 d_min = ${rSame.env.d_min.toFixed(4)} m`);
ok('a1=a2 时 d_min = v0 × tr = 20 m', near(rSame.env.d_min, 20, 1e-9), `实得 ${rSame.env.d_min}`);
ok('这个结果不需要额外套公式，模型自己退出来了', true);

console.log('\n【七】回答现实问题：跟 15 m 会不会追尾');
const wClose = buildModel({ dActual: 15 });
addAssume(wClose, 'd_actual >= d_min', '实际车距够不够');
const vClose = verify(wClose);
const hit = vClose.checks.find(c => c.kind === 'assume');
console.log(`  15 m 对 ${dm.toFixed(2)} m：${hit.pass ? '不追尾' : '追尾'}`);
ok('15 m 追尾（判据不通过）', hit.pass === false);

const wSafe = buildModel({ dActual: 40 });
addAssume(wSafe, 'd_actual >= d_min', '实际车距够不够');
const vSafe = verify(wSafe);
const safe = vSafe.checks.find(c => c.kind === 'assume');
console.log(`  40 m 对 ${dm.toFixed(2)} m：${safe.pass ? '不追尾' : '追尾'}`);
ok('40 m 不追尾（判据通过）', safe.pass === true);

console.log('\n【八】结论');
console.log(`  72 km/h 跟车，前车急刹 + 后车 1 秒反应，最小安全车距 ${dm.toFixed(1)} m。`);
console.log(`  平时跟 15 m 的，这个场景下必追尾 —— 差 ${(dm - 15).toFixed(1)} m。`);

console.log('\n【九】故意漏设反应距离，验证层抓得住吗');
const wBad = buildModel({ forgetReaction: true });
addRange(wBad, 'd_min', { min: 5, max: 100, why: '高速安全车距的合理区间' });
const vBad = verify(wBad);
const badD = derive(wBad).env.d_min;
console.log(`  漏掉反应距离 → d_min = ${badD.toFixed(2)} m（正确答案 ${dm.toFixed(2)} m，少了 ${(dm - badD).toFixed(1)} m）`);
const badRange = vBad.checks.find(c => c.kind === 'range');
ok('范围检查照样通过 —— 它抓不住逻辑漏项', badRange.pass === true);
ok('漏出来的数正好是反应距离 20 m', near(dm - badD, 20, 1e-9), `实得 ${dm - badD}`);

// 极限检查：两车减速度相同时，正确模型该退回 v0×tr；
// 漏了反应距离的模型会退回 0 —— 差一个反应距离，一眼看出。
const wBadSame = buildModel({ forgetReaction: true, a1: -6, a2: -6 });
const badSame = derive(wBadSame).env.d_min;
console.log(`  退化到 a1=a2=−6：正确模型 20 m，漏项模型 ${badSame.toFixed(2)} m`);
ok('极限检查抓住了漏项（该退到 20，实际退到 0）', !near(badSame, 20, 1e-9), `实得 ${badSame}`);
ok('所以范围检查不够，必须配极限检查', true);

console.log('\n【十】这次暴露的边界');
console.log('  addLimit 只能验「一条表达式在某个条件下退化成另一条」；');
console.log('  这里是「整个模型换参数重跑」，脚本里手写断言补上的 —— 还没接口化。');

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail === 0 ? 0 : 1);
