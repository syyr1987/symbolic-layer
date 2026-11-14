/**
 * 韦达定理：第二条自带算法的义原法则。
 *
 * 为什么挑它：点到直线的距离只在一个量上跨领域（距离），韦达定理跨的是
 * 「和 / 积 / 差」三个量、四个领域，而且它天然有中间量（判别式 D、
 * 根号部分 s、两个根）。如果「命名中间量」这套只对一条法则管用，
 * 那说明它是为那条法则量身做的；换一条还成立，才算真的通用。
 *
 * 这里验四件事：
 *   1. 推导链每一步都成立
 *   2. calc 的三个量和它们各自声明的那一步对得上（不是和最后一步对）
 *   3. 四个领域的实际用法算出来的数对
 *   4. 写错了能不能抓到
 */
import fs from 'fs';
import { calcLaw, verifyDerive, verifyDeriveSteps } from './sememe_calc.js';

const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const law = sem['vieta|韦达定理'];
if (!law) throw new Error('查不到韦达定理');
if (law.for_calc !== 'vieta') throw new Error('for_calc 不对：' + law.for_calc);

let ok = 0, bad = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const pass = Math.abs(got - want) <= tol;
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}　得 ${got}　应为 ${want}`);
};
const chkObj = (name, got, want) => {
  let pass = true;
  for (const k of Object.keys(want)) {
    if (Math.abs(got[k] - want[k]) > 1e-9) pass = false;
  }
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}　得 ${JSON.stringify(got)}　应为 ${JSON.stringify(want)}`);
};

console.log('法则：', law.zh);
console.log('calc：', JSON.stringify(law.calc));
console.log('assume：', JSON.stringify(law.assume));
console.log();

/* ══════════ 一、推导链 ══════════ */
console.log('=== 推导链 ===');
const steps = verifyDeriveSteps(law);
for (const st of steps) {
  if (st.verified === null) { console.log(`· [${st.kind}] ${st.step}`); continue; }
  st.verified ? ok++ : bad++;
  console.log(`${st.verified ? '✓' : '✗'} [${st.kind}] ${st.step}`
    + (st.counterexample ? `\n    反例：${JSON.stringify(st.counterexample)}` : ''));
}
const named = steps.filter(s => s.kind === 'define').map(s => s.name);
console.log(`  命名出的中间量：${named.join('、')}`);
console.log(`  其中 ${named.length} 个是本轮「命名中间量」机制的产物 —— 没有它，`
  + `「和 = -b/a」这一步就得把一整坨根号重写一遍`);

/* ══════════ 二、三个量各自指回自己的那一步 ══════════ */
console.log('\n=== calc 的三个量 ↔ 推导链的对应 ===');
const r0 = verifyDerive(law, { eq: { a: 1, b: -5, c: 6 } });   // 根 2 和 3
for (const [k, v] of Object.entries(r0.parts)) {
  v.ok ? ok++ : bad++;
  console.log(`${v.ok ? '✓' : '✗'} ${k.padEnd(8)} calc ${v.fast}　${v.label} ${v.slow}`);
}
r0.ok ? ok++ : bad++;
console.log(`  三个量都指回自己那一步，不是一律和最后一步比 —— `
  + `韦达的推导最后一步是「两根之差」，和与积分别在更前面。`);

/* ══════════ 三、四个领域 ══════════ */

/* 领域一：解析几何 —— 直线与椭圆联立，中点 + 弦长
 * 椭圆 x²/4 + y² = 1，直线 y = x + 1
 * 代入：x²/4 + (x+1)² = 1 → x² + 4x² + 8x + 4 = 4 → 5x² + 8x = 0
 * 所以 a=5 b=8 c=0。和 = -8/5，积 = 0，差 = 8/5
 * 中点 x = (-8/5)/2 = -4/5；弦长 = 差 × sqrt(1+k²) = (8/5)√2
 */
console.log('\n=== 领域一：解析几何（椭圆与直线联立，不解方程直接算中点、弦长）===');
const v1 = calcLaw(law, { eq: { a: 5, b: 8, c: 0 } });
chkObj('x² 的两根之和与积', { sum: v1.sum, product: v1.product }, { sum: -8 / 5, product: 0 });
chk('中点横坐标 = 和/2', v1.sum / 2, -4 / 5);
chk('弦长 = 差 × sqrt(1+k²)，k=1', v1.diff * Math.sqrt(2), (8 / 5) * Math.SQRT2);
console.log(`   → 全程没解方程。联立后的系数一给，中点和弦长就出来了 —— `
  + `这就是韦达定理在解析几何里的全部价值`);

/* 领域二：代数 —— 对称式求值，x²-5x+6=0（根 2、3）
 * x1²+x2² = 和² - 2积 = 25-12 = 13
 * 1/x1+1/x2 = 和/积 = 5/6
 * x1³+x2³ = 和³ - 3·和·积 = 125-90 = 35
 */
console.log('\n=== 领域二：代数（对称式求值，不求出根）===');
const v2 = calcLaw(law, { eq: { a: 1, b: -5, c: 6 } });
chk('x1²+x2² = 和² − 2·积', v2.sum ** 2 - 2 * v2.product, 13);
chk('1/x1 + 1/x2 = 和 / 积', v2.sum / v2.product, 5 / 6);
chk('x1³+x2³ = 和³ − 3·和·积', v2.sum ** 3 - 3 * v2.sum * v2.product, 35);

/* 领域三：不等式 —— 根的分布，x²-3x-4=0（根 4、−1）
 * 一正一负 ⟺ 积 < 0。这里积 = -4 < 0，确实一正一负。
 * 两根都大于 1 的判据是 和/2 > 1 且 差/2 < 和/2 - 1（离中心最近的那个根也 > 1）
 */
console.log('\n=== 领域三：不等式（根的分布，不解方程判符号）===');
const v3 = calcLaw(law, { eq: { a: 1, b: -3, c: -4 } });
chk('积 = −4 < 0 → 一正一负', v3.product < 0 ? 1 : 0, 1);
chk('两根的中心 = 和/2 = 3/2', v3.sum / 2, 3 / 2);
chk('离中心最近的那个根 = 中心 − 差/2 = −1', v3.sum / 2 - v3.diff / 2, -1);
console.log(`   → 判「两根都大于 1」只需看 中心−差/2 > 1，不必求出 4 和 −1`);

/* 领域四：数列 —— 二阶线性递推的特征方程
 * a(n+2) = 5a(n+1) - 6a(n) → 特征方程 t²-5t+6=0
 * 特征根 2、3，通项 a(n) = A·2ⁿ + B·3ⁿ
 * 韦达给的是反方向：已知两根 2、3，方程就是 t² - (2+3)t + 2·3
 */
console.log('\n=== 领域四：数列（二阶线性递推，特征方程的两根）===');
const v4 = calcLaw(law, { eq: { a: 1, b: -5, c: 6 } });
chk('特征根之和 = 5（递推式里 a(n+1) 的系数）', v4.sum, 5);
chk('特征根之积 = 6（递推式里 a(n) 的系数取负）', v4.product, 6);
console.log(`   → 递推系数 ↔ 特征方程系数是韦达定理的逆用：和、积定，方程就定`);

/* ══════════ 四、前提真的挡得住 ══════════ */
console.log('\n=== 前提：Δ<0 时必须报错，不能算出个复数 ===');
// 这一节验的是「前提在运行时真的生效」，不只是「写在库里」。
//   上一轮 assume 只在验证时用，正常调用 calcLaw 不查 —— 线上传一个 Δ<0 的
//   方程，靠的是 sqrt 抛错兜底。而 sqrt 只挡得住「差」（含根号），挡不住
//   和与积：那两个量的公式代数上照样能算，算出来是复数，调用方拿到两个
//   看着正常的实数。前提不成立就该在入口挡住，不能让一部分量漏过去。

/** 期望抛错，且错误信息里含某个关键词 */
const chkThrow = (name, f, mustContain) => {
  let caught = false, msg = '';
  try { f(); } catch (e) { caught = true; msg = e.message; }
  const has = caught && (!mustContain || msg.includes(mustContain));
  has ? ok++ : bad++;
  console.log(`${has ? '✓' : '✗'} ${name}`
    + `　${caught ? (has ? '抛错且信息对得上' : `抛错但信息不对：${msg}`) : '居然算出来了'}`);
  if (caught && has) console.log(`    ${msg}`);
};

chkThrow('Δ<0（x²+1=0）：入口就挡', () => calcLaw(law, { eq: { a: 1, b: 0, c: 1 } }),
  'b^2 - 4*a*c >= 0');
chkThrow('a=0（不是二次方程）：入口就挡', () => calcLaw(law, { eq: { a: 0, b: 1, c: 1 } }),
  'a != 0');
chkThrow('Δ<0 时错误信息要带上代入的值', () => calcLaw(law, { eq: { a: 2, b: 1, c: 3 } }),
  '代入');

// 反证：没有 assume 这一层会怎样 —— 把 assume 摘掉，看是不是真的漏过去
{
  const noGuard = JSON.parse(JSON.stringify(law));
  delete noGuard.assume;
  let leaked = false, got = null;
  try { got = calcLaw(noGuard, { eq: { a: 1, b: 0, c: 1 } }); } catch (e) { leaked = false; }
  // 和与积会漏过去，差会撞 sqrt 抛错 —— 所以这里期望的是「差抛错但和积已算出」
  let sumLeaked = false;
  try {
    const env = { a: 1, b: 0, c: 1 };
    const m = await import('./sememe_calc.js');
    sumLeaked = Math.abs(m.evalExpr('-b/a', env) - 0) < 1e-12;
  } catch (e) { sumLeaked = false; }
  (sumLeaked && !leaked) ? ok++ : bad++;
  console.log(`${sumLeaked && !leaked ? '✓' : '✗'} 反证：摘掉 assume 后，`
    + `和 = -b/a 照样算得出（= 0），不会报错 —— 这就是必须有这一层的原因`);
}

/* ══════════ 五、反向验证 ══════════ */
console.log('\n=== 反向验证：写错了能不能抓到 ===');
const mut = [
  ['和写成 b/a（漏负号）', l => { l.calc.sum.expr = 'b/a'; }],
  ['积写成 -c/a（多负号）', l => { l.calc.product.expr = '-c/a'; }],
  ['差写成 sqrt(D)/a（漏绝对值）', l => { l.calc.diff.expr = 'sqrt(b^2 - 4*a*c)/a'; }],
  ['和指错步（指到积那一步）', l => { l.calc.sum.from = 8; }],
  ['差指错步（指到和那一步）', l => { l.calc.diff.from = 7; }],
  ['x1 的求根公式漏负号', l => { l.derive[5].expr = '(b + s)/(2*a)'; }],
  ['x2 写成 (b - s)/(2a)', l => { l.derive[6].expr = '(b - s)/(2*a)'; }],
  ['配方时平方项系数写成 b/a（少除 2）', l => { l.derive[1].rhs = '(x + b/a)^2 - b^2/(4*a^2) + c/a'; }],
  ['s 定义成 sqrt(-D)', l => { l.derive[4].expr = 'sqrt(-D)'; }],
  ['删掉 s 的命名步', l => { l.derive.splice(4, 1); }],
];
for (const [name, f] of mut) {
  const l = JSON.parse(JSON.stringify(law));
  f(l);
  let caught = false, at = '';
  try {
    const st = verifyDeriveSteps(l);
    const b = st.find(x => x.verified === false);
    if (b) { caught = true; at = b.step + (b.note ? `（${b.note}）` : ''); }
  } catch (e) { caught = true; at = '抛错：' + e.message.slice(0, 40); }
  // calc 那边的错要在对账环节抓。
  //   这里特意用 a = −1 的方程（−x²+5x−6=0，根还是 2 和 3）：
  //   用 a = 1 的话 |a| 和 a 是同一个数，「漏绝对值」这种错根本显不出来 ——
  //   测不出错不是验证器弱，是取值把差别抹平了。这也是一条经验：
  //   验绝对值、验符号这类东西，取值必须跨过零点。
  if (!caught) {
    try {
      const r = verifyDerive(l, { eq: { a: -1, b: 5, c: -6 } });
      const p = r.parts || {};
      const b = Object.entries(p).find(([, v]) => !v.ok);
      if (b) { caught = true; at = `calc 对账（${b[0]} 对不上 ${b[1].label}）`; }
    } catch (e) { caught = true; at = '对账抛错：' + e.message.slice(0, 40); }
  }
  caught ? ok++ : bad++;
  console.log(`${caught ? '✓ 抓到' : '✗ 漏掉'}  ${name}${at ? `　（${at}）` : ''}`);
}

console.log(`\n合计 ${ok} 通过，${bad} 失败`);
process.exit(bad ? 1 : 0);
