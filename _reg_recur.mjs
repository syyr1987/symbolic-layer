/**
 * 一阶线性递推：第三条自带算法的义原法则，也是第一条带「归纳」的。
 *
 * 挑它的理由是前两条都没有的东西：它的结论是「对所有 n≥1 成立」，
 * 而不是「对所有取值成立」。这是归纳命题，随机取值验不了 —— 你得先知道
 * 它为什么对所有 n 成立。
 *
 * 结论：归纳不需要新机制。
 *
 *   基例       n=1 时通项给回 a1        一个普通等式（p⁰=1 这一步）
 *   归纳步     若 n=k 成立则 n=k+1 成立   一个带自由变量 k 的普通等式
 *
 * 两条都是 identity 步，现有验证器直接能验。归纳的「对所有 n」不是靠
 * 多试几个 n 得来的，是靠这两步把无穷多的情况压成两个。
 *
 * 但确实加了新东西：int 字段。下标、幂次必须取整数，取成 2.37 的话
 * p^(n-1) 在 p<0 时直接 NaN —— 那验的不是公式错，是「这个值本来没定义」。
 */
import fs from 'fs';
import { calcLaw, verifyDerive, verifyDeriveSteps } from './sememe_calc.js';

const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const law = sem['recur_linear|一阶线性递推'];
if (!law) throw new Error('查不到一阶线性递推');

let ok = 0, bad = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const pass = Math.abs(got - want) <= tol * Math.max(1, Math.abs(want));
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}　得 ${got}　应为 ${want}`);
};

console.log('法则：', law.zh);
console.log('calc：', law.calc.expr);
console.log('assume：', JSON.stringify(law.assume));
console.log();

/* ══════════ 一、推导链 ══════════ */
console.log('=== 推导链 ===');
for (const st of verifyDeriveSteps(law)) {
  if (st.verified === null) { console.log(`· [${st.kind}] ${st.step.slice(0, 50)}`); continue; }
  st.verified ? ok++ : bad++;
  console.log(`${st.verified ? '✓' : '✗'} [${st.kind}] ${st.step.slice(0, 50)}`
    + (st.counterexample ? `\n    反例：${JSON.stringify(st.counterexample)}` : ''));
}

/* ══════════ 二、通项算出来的数对不对 ══════════ */
console.log('\n=== 具体数列：通项 vs 逐项递推 ===');
const cases = [
  ['a(n+1)=2a(n)+3, a1=1（通项 4·2ⁿ⁻¹−3）', { a1: 1, p: 2, q: 3 }],
  ['a(n+1)=3a(n)−4, a1=2', { a1: 2, p: 3, q: -4 }],
  ['a(n+1)=0.5a(n), a1=5（等比，q=0）', { a1: 5, p: 0.5, q: 0 }],
  ['a(n+1)=0.5a(n)+3, a1=1（收敛到 6）', { a1: 1, p: 0.5, q: 3 }],
  ['a(n+1)=5, a1=7（p=0，常数列）', { a1: 7, p: 0, q: 5 }],
];
for (const [name, base] of cases) {
  // 逐项递推算出来的「真值」
  let cur = base.a1;
  let allMatch = true;
  for (let n = 1; n <= 8; n++) {
    if (n > 1) cur = base.p * cur + base.q;
    const got = calcLaw(law, { seq: { ...base, n } });
    if (Math.abs(got - cur) > 1e-8 * Math.max(1, Math.abs(cur))) allMatch = false;
  }
  allMatch ? ok++ : bad++;
  console.log(`${allMatch ? '✓' : '✗'} ${name}　n=1..8 全部吻合`);
}

/* ══════════ 三、归纳为什么必要：只验前几项不够 ══════════
 *
 * 造一个假通项：真通项 + (n-1)(n-2)(n-3)(n-4)(n-5)×0.001
 * 它在 n=1..5 上恒等于真通项（那一坨乘积含零因子），n=6 起开始偏。
 *
 * 如果「通项对不对」靠「多算几项看看」，前五项全对，会判定它是对的。
 * 归纳步能抓 —— 因为它验的是「这个式子自己满足递推」，不是「它和真值
 * 在前几项上碰巧一样」。
 */
console.log('\n=== 归纳为什么必要：只验前几项会漏 ===');
{
  const { a1, p, q } = { a1: 1, p: 2, q: 3 };
  const c = q / (1 - p);
  const trueF = n => (a1 - c) * Math.pow(p, n - 1) + c;
  const delta = n => (n - 1) * (n - 2) * (n - 3) * (n - 4) * (n - 5) * 0.001;
  const fakeF = n => trueF(n) + delta(n);

  let frontMatch = true;
  for (let n = 1; n <= 5; n++) if (Math.abs(fakeF(n) - trueF(n)) > 1e-12) frontMatch = false;
  frontMatch ? ok++ : bad++;
  console.log(`${frontMatch ? '✓' : '✗'} 假通项在前 5 项上和真通项完全相同`
    + `（n=6 起差 ${delta(6)}）—— 只验前几项的话，它会被当成对的`);

  // 归纳步：fake(k+1) 是否等于 p·fake(k)+q
  let firstFail = null;
  for (let k = 1; k <= 10; k++) {
    const lhs = fakeF(k + 1), rhs = p * fakeF(k) + q;
    if (Math.abs(lhs - rhs) > 1e-9 * Math.max(1, Math.abs(lhs))) { firstFail = k; break; }
  }
  (firstFail === 5) ? ok++ : bad++;
  console.log(`${firstFail === 5 ? '✓' : '✗'} 归纳步在 k=${firstFail} 处抓到它`
    + `　（k≤4 时两边都是 0 差，照样通过 —— 所以随机取 k 的范围必须够大）`);

  // 真通项的归纳步处处成立
  let trueAllOk = true;
  for (let k = 1; k <= 10; k++) {
    const lhs = trueF(k + 1), rhs = p * trueF(k) + q;
    if (Math.abs(lhs - rhs) > 1e-9 * Math.max(1, Math.abs(lhs))) trueAllOk = false;
  }
  trueAllOk ? ok++ : bad++;
  console.log(`${trueAllOk ? '✓' : '✗'} 真通项的归纳步 k=1..10 处处成立（不误伤）`);
}

/* ══════════ 四、前提 ══════════ */
console.log('\n=== 前提：p=1 是等差，不在这一支里 ===');
{
  let caught = false, msg = '';
  try { calcLaw(law, { seq: { a1: 1, p: 1, q: 2, n: 3 } }); }
  catch (e) { caught = true; msg = e.message; }
  caught ? ok++ : bad++;
  console.log(`${caught ? '✓' : '✗'} p=1 被挡　${msg}`);
}

/* ══════════ 五、跨领域 ══════════ */

/* 金融：等额本息
 * 第 n 期初余额 B(n)，月利率 r，每月还 M：
 *   B(n+1) = (1+r)·B(n) - M
 * 就是 p=1+r、q=-M。c = q/(1-p) = -M/(1-1-r) = M/r
 *   B(n) = (P - M/r)·(1+r)^(n-1) + M/r
 * 贷款 10 万、月利率 0.5%、每月还 1000：
 *   c = 1000/0.005 = 200000
 *   B(1) = 100000，B(2) = 99500
 */
console.log('\n=== 跨领域一：金融（等额本息，第 n 期余额）===');
{
  const P = 100000, r = 0.005, M = 1000;
  chk('B(1) = 本金', calcLaw(law, { seq: { a1: P, p: 1 + r, q: -M, n: 1 } }), P);
  chk('B(2) = P(1+r) − M', calcLaw(law, { seq: { a1: P, p: 1 + r, q: -M, n: 2 } }), P * (1 + r) - M);
  chk('B(12) 与逐月递推一致', calcLaw(law, { seq: { a1: P, p: 1 + r, q: -M, n: 12 } }),
    (() => { let b = P; for (let i = 1; i < 12; i++) b = b * (1 + r) - M; return b; })());
  console.log(`   → 通项里 (P − M/r) 这个量就是「初始余额比稳态欠款多了多少」，`
    + `稳态是 M/r = 20 万，所以 10 万的贷款会一直往 20 万爬 —— 还得太少`);
}

/* 生物：种群 + 迁入
 * N(t+1) = λ·N(t) + 迁入量 μ
 * λ=1.2、N(0)=50、μ=10
 */
console.log('\n=== 跨领域二：生物（种群增长 + 持续迁入）===');
{
  const N0 = 50, lam = 1.2, mu = 10;
  chk('N(1) = N₀（通项的第 1 项就是首项）', calcLaw(law, { seq: { a1: N0, p: lam, q: mu, n: 1 } }), N0);
  chk('N(2) = λN₀ + μ', calcLaw(law, { seq: { a1: N0, p: lam, q: mu, n: 2 } }), lam * N0 + mu);
  chk('N(10) 与逐年递推一致', calcLaw(law, { seq: { a1: N0, p: lam, q: mu, n: 10 } }),
    (() => { let x = N0; for (let i = 1; i < 10; i++) x = lam * x + mu; return x; })());
  console.log(`   → λ>1 时种群指数增长，迁入量 μ 只改变起点（c = μ/(1-λ) < 0），`
    + `不改变增长率 —— 这一点从通项 (N₀−c)λᵗ⁻¹ + c 一眼能看出来`);
}

/* ══════════ 六、反向验证 ══════════ */
console.log('\n=== 反向验证 ===');
const mut = [
  ['c 写成 q/(1+p)（分母符号错）', l => { l.derive[1].expr = 'q/(1+p)'; }],
  ['c 的 check 写成 -p*c - c = q', l => { l.derive[1].check.lhs = '-p*c - c'; }],
  ['平移那步写成 p*(a+c)', l => { l.derive[2].rhs = 'p*(a + c)'; }],
  ['通项里 (a1−c) 写成 (a1+c)', l => { l.derive[3].lhs = '(a1 + c)*p^(n-1) + c'; }],
  ['通项里 p^(n-1) 写成 p^n', l => { l.derive[3].lhs = '(a1 - c)*p^n + c'; }],
  ['基例写成 n=2', l => { l.derive[4].lhs = '(a1 - c)*p^(2-1) + c'; }],
  ['归纳步漏掉 +q', l => { l.derive[5].rhs = 'p*((a1 - c)*p^(k-1) + c)'; }],
  ['归纳步指数写成 k+2', l => { l.derive[5].lhs = '(a1 - c)*p^((k+2)-1) + c'; }],
  ['删掉基例那一步（少一条腿，不是某步写错）', l => { l.derive.splice(4, 1); }],
  ['calc 漏掉 +c', l => { l.calc.expr = '(a1 - q/(1-p))*p^(n-1)'; }],
];
for (const [name, f] of mut) {
  const l = JSON.parse(JSON.stringify(law));
  f(l);
  let caught = false, at = '';
  try {
    const st = verifyDeriveSteps(l);
    const b = st.find(x => x.verified === false);
    if (b) { caught = true; at = b.step.slice(0, 24) + (b.note ? `（${b.note}）` : ''); }
  } catch (e) { caught = true; at = '抛错：' + e.message.slice(0, 40); }
  if (!caught) {
    try {
      const r = verifyDerive(l, { seq: { a1: 1, p: 2, q: 3, n: 5 } });
      if (!r.ok) { caught = true; at = `calc 对账（对不上 ${r.label}）`; }
    } catch (e) { caught = true; at = '对账抛错：' + e.message.slice(0, 40); }
  }
  caught ? ok++ : bad++;
  console.log(`${caught ? '✓ 抓到' : '✗ 漏掉'}  ${name}${at ? `　（${at}）` : ''}`);
}

console.log(`\n合计 ${ok} 通过，${bad} 失败`);
process.exit(bad ? 1 : 0);
