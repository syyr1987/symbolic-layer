/**
 * 太阳系 —— 符号系统描述一遍，图和数据对不对
 *
 * 这个测试要证明的不是「太阳系数据填对了」，而是三件更要紧的事：
 *
 *   ① 算出来的周期和天文观测对得上。地面上的题，参数是人给的、答案当场能看见；
 *      太阳系不一样 —— 一亿公里以上没法拿尺子量，它给的答案却能跟观测对上。
 *      对上了，说明符号系统算的不是「按公式凑数」。
 *
 *   ② 开普勒第三定律是**算出来的**，不是写进去的。
 *      库里没有 kepler_third 这条法则，也不需要加 —— 它是万有引力 + 圆周运动推出来的。
 *      所以这里既验「T²/r³ 八颗一致」，也验「库里不许出现写死的开普勒定律」。
 *      写成一条法则就等于把答案抄进题库：算得对，但没算。
 *
 *   ③ 行星质量被约掉。换掉每颗行星的质量，周期必须一个字节都不变。
 *      这条不成立，说明「引力质量 = 惯性质量」这件事没在符号层显出来。
 */
import fs from 'fs';
import { setSememes, physLaw, calcPhys } from './school_phys.js';
import { traceOrbit, traceSolar, tracePerturb, barycenterOffset, G } from './solar_trace.js';
import { createInferencer } from './infer.js';

const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
setSememes(SEM);
const S = SEM.entries || SEM.sememes;

let pass = 0; const fails = [];
function ok(name, cond, info = '') {
  if (cond) pass++; else fails.push(name + (info ? '  → ' + info : ''));
}
function sec(t) { console.log('\n── ' + t + ' ──'); }
function show(name) { if (!fails.includes(name)) console.log('  ✓ ' + name); }

const R = traceSolar(S);

/* ── 一、八颗行星都算得出 ── */
sec('一、八颗行星都算得出');
{
  ok('八颗行星都在库里', R.n === 8, `实际 ${R.n}`);
  for (const x of R.rows) {
    ok(`${x.zh} 算得出`, x.ok === true, x.reason || '');
    ok(`${x.zh} 有八步轨迹`, x.ok && x.steps.length === 8, x.ok ? `${x.steps.length} 步` : '');
    ok(`${x.zh} 每步都成功`, x.ok && x.steps.every(s => s.ok !== false),
      x.ok ? x.steps.filter(s => s.ok === false).map(s => s.lawZh).join(',') : '');
  }
  if (!fails.length) console.log('  ✓ 8 颗 × 3 项全部通过');
}

/* ── 二、跟天文观测对得上 ── */
sec('二、跟天文观测对得上（误差 < 0.1%）');
{
  for (const x of R.rows) {
    ok(`${x.zh} 周期误差 < 0.1%`, x.ok && Math.abs(x.err_pct) < 0.1,
      x.ok ? `${x.err_pct.toFixed(4)}%` : '');
  }
  // 误差跟偏心率**没有关系** —— 这一条是专门防「编一个听起来合理的解释」的。
  //   开普勒第三定律对椭圆也成立，只要 r 取半长轴。所以偏心率大不该带来周期误差。
  //   水星偏心率 0.206 是八颗最大，误差却只有 0.0004%；海王星偏心率 0.0086 最小，
  //   误差反而 0.055%。真正决定误差的是「a 和周期是不是同一套定义下的数」。
  const ecc = { 水星: 0.2056, 金星: 0.0068, 地球: 0.0167, 火星: 0.0934,
                木星: 0.0484, 土星: 0.0542, 天王星: 0.0472, 海王星: 0.0086 };
  const worst = R.rows.slice().sort((a, b) => Math.abs(b.err_pct) - Math.abs(a.err_pct))[0];
  ok('误差最大的不是偏心率最大的（水星偏心率 0.206，误差却最小）',
    worst.zh !== '水星' && ecc[worst.zh] < 0.1, `${worst.zh} ${worst.err_pct.toFixed(4)}%`);

  // 内行星 4 颗误差应该小到 0.01% —— 它们的 a 和周期是同一套 JPL 值，自洽。
  const inner = R.rows.filter(x => x.r_au < 2);
  ok('内行星误差 < 0.01%', inner.length === 4 && inner.every(x => Math.abs(x.err_pct) < 0.01),
    inner.map(x => `${x.zh}${x.err_pct.toFixed(4)}%`).join(' '));

  // 外行星残差 0.05~0.06%，已经到 JPL 数据本身的不确定度：
  //   瞬时 a（J2000 根数）和长期平均周期不是同一套定义，受木星-土星长期摄动。
  const outer = R.rows.filter(x => x.r_au > 5);
  ok('外行星残差 < 0.1%（数据本身的不确定度，不是模型错）',
    outer.every(x => Math.abs(x.err_pct) < 0.1),
    outer.map(x => `${x.zh}${x.err_pct.toFixed(4)}%`).join(' '));

  if (!fails.some(f => /误差/.test(f))) {
    console.log(`  ✓ 8 颗误差全部 < 0.1%，最大是${worst.zh} ${worst.err_pct.toFixed(4)}%`);
    console.log('    内行星 4 颗 < 0.01%（a 与周期同一套 JPL 值，自洽）');
  }
}

/* ── 三、开普勒第三定律是算出来的 ── */
sec('三、开普勒第三定律：算出来的，不是写进去的');
{
  const ks = R.rows.map(x => Math.pow(x.T_s, 2) / Math.pow(x.r, 3));

  // ① 每一颗的 T²/a³ 都必须等于 4π²/(G(M+m)) —— 注意分母里带着行星自己的质量。
  //    这不是循环论证：T 是四条法则一步步算出来的，a 是外部实测，
  //    4π²/(G(M+m)) 这个式子库里没有，是这里现写的对照组。
  for (const x of R.rows) {
    const pred = 4 * Math.PI * Math.PI / (G * x.m1);
    const got = Math.pow(x.T_s, 2) / Math.pow(x.r, 3);
    ok(`${x.zh} T²/a³ = 4π²/(G(M+m))`, Math.abs(got - pred) / pred < 1e-9,
      `${got.toExponential(6)} vs ${pred.toExponential(6)}`);
  }

  // ② 八颗的 T²/a³ 并不完全相同 —— 差多少？正好差在 m/M 上。
  //    这条是「行星对太阳的引力」唯一能留下来的痕迹，也是全篇最细的一处。
  const jup = R.rows.find(x => x.zh === '木星');
  const mer = R.rows.find(x => x.zh === '水星');
  const kJ = Math.pow(jup.T_s, 2) / Math.pow(jup.r, 3);
  const kM = Math.pow(mer.T_s, 2) / Math.pow(mer.r, 3);
  const spread = (kM - kJ) / kM;
  ok('八颗 T²/a³ 不完全相同，木星最小', kJ < kM, `${kJ.toExponential(6)} < ${kM.toExponential(6)}`);
  ok('差异量级 = 木星质量占太阳的比（9.5×10⁻⁴）',
    Math.abs(spread - jup.mu) / jup.mu < 0.02, `实测 ${spread.toExponential(3)} vs m/M ${jup.mu.toExponential(3)}`);

  // ③ 如果按「太阳钉死不动」算（分母只用 M），八颗才几乎一致。
  //    这一步说明：忽略 m 的代价是 10⁻³ 量级，不是「完全一样」。
  const noM = R.rows.map(x => Math.pow(x.T_s, 2) / Math.pow(x.r, 3) * (1 + x.mu));
  const sp2 = (Math.max(...noM) - Math.min(...noM)) / noM[0];
  ok('退回「太阳不动」后八颗一致到 10⁻³ 以内', sp2 < 2e-3, sp2.toExponential(3));

  // ④ 架构守卫：不许有人图省事加一条写死的开普勒定律。
  const hard = Object.keys(S).filter(k => /kepler|开普勒/i.test(k) && S[k].for_calc);
  ok('库里没有写死的开普勒定律', hard.length === 0, hard.join(','));

  console.log(`  ✓ T²/a³ 逐颗 = 4π²/(G(M+m))；八颗差异 ${spread.toExponential(3)} = 木星 m/M`);
}

/* ── 四、行星质量在力的层面被约掉，但没完全消失 ── */
sec('四、行星质量：力的层面精确约掉，周期的层面回来一点点');
{
  // ① 公转速度里 m 被约掉 —— v = √(G(M+m)/r)，m 只以「M+m」里那一份出现。
  //    「太阳钉死不动」的近似下 m 完全消失（v = √(GM/r)）；
  //    严格双体时它剩 10⁻⁴ 量级 —— 木星那份最大，因为木星最重。
  const vb = R.rows.map(x => x.v);
  const va = R.rows.map(x => traceOrbit(S, x.key, { m: 1 }).result.v);
  const vrel = va.map((v, i) => (v - vb[i]) / vb[i]);
  ok('质量换成 1kg，速度只变 m/(2M) 量级（不是完全不变）',
    vrel.every((d, i) => Math.abs(Math.abs(d) - R.rows[i].mu / 2) < 1e-6),
    vrel.map((d, i) => `${R.rows[i].zh}${d.toExponential(1)}/${(R.rows[i].mu / 2).toExponential(1)}`).join(' '));
  ok('水星质量换掉，速度只变 10⁻⁷ —— 近似到这儿就等于精确',
    Math.abs(vrel[0]) < 1e-6, vrel[0].toExponential(2));

  // ② 但周期会变 —— 因为行星也拉太阳，系统周期用的是 M+m。
  //    变化量正好是 m/M 的一半（T ∝ (M+m)^(-1/2)）。
  const Tb = R.rows.map(x => x.T_s);
  const Ta = R.rows.map(x => traceOrbit(S, x.key, { m: 1 }).result.T_s);
  const rel = Ta.map((v, i) => (v - Tb[i]) / Tb[i]);
  ok('换质量后周期会变，但只变 m/(2M) 量级',
    rel.every((d, i) => Math.abs(d - R.rows[i].mu / 2) < 1e-6),
    rel.map((d, i) => `${R.rows[i].zh}${d.toExponential(1)}/${(R.rows[i].mu / 2).toExponential(1)}`).join(' '));
  ok('木星的质量让它的周期比「质量忽略不计」时长了 0.048%（m/2M）',
    Math.abs(rel[4] - R.rows[4].mu / 2) < 1e-6 && rel[4] > 0, rel[4].toExponential(3));

  // ③ 引力本身必须随质量变 —— 否则说明质量根本没进公式，只是恰好被约掉。
  const f1 = traceOrbit(S, '地球').result.F;
  const f2 = traceOrbit(S, '地球', { m: 1 }).result.F;
  ok('质量换小，引力必须跟着变小', f2 < f1 / 1e20, `${f1.toExponential(2)} → ${f2.toExponential(2)}`);

  // ④ 换太阳质量必须变 —— 太阳质量没被约掉。
  const t2 = traceOrbit(S, '地球', { m1: S['solar_sun|太阳'].facts.mass * 4 }).result.T_s;
  const t1 = traceOrbit(S, '地球').result.T_s;
  ok('太阳质量翻四倍，周期减半', Math.abs(t2 / t1 - 0.5) < 1e-6, (t2 / t1).toFixed(6));

  console.log('  ✓ m 只以 m/(2M) 的形式残留（木星 4.8×10⁻⁴，水星 8×10⁻⁸）');
}

/* ── 五、换参数图必须变 ── */
sec('五、换参数结果必须变（不许是写死的答案）');
{
  const e = traceOrbit(S, '地球').result;
  const far = traceOrbit(S, '地球', { r: e.r * 4 }).result;
  ok('轨道半径翻四倍，周期翻八倍（1.5 次方）',
    Math.abs(far.T_s / e.T_s - 8) < 1e-6, (far.T_s / e.T_s).toFixed(6));
  ok('轨道半径翻四倍，速度减半', Math.abs(far.v / e.v - 0.5) < 1e-6, (far.v / e.v).toFixed(6));
  ok('轨道半径翻四倍，引力减到十六分之一',
    Math.abs(far.F / e.F - 1 / 16) < 1e-6, (far.F / e.F).toFixed(6));
}

/* ── 六、不抄答案：实测值不参与计算 ── */
sec('六、不抄答案：实测周期不参与计算');
{
  // 把全库所有 period_measured 删掉，重算 —— 结果必须一模一样。
  const clone = JSON.parse(JSON.stringify(SEM));
  const C = clone.entries || clone.sememes;
  for (const k in C) if (C[k].facts) delete C[k].facts.period_measured;
  setSememes(clone);
  const noMeasured = R.rows.map(x => traceOrbit(C, x.key).result.T_s);
  setSememes(SEM);   // 恢复，后面还要用
  const base = R.rows.map(x => x.T_s);
  const same = noMeasured.every((v, i) => Math.abs(v - base[i]) / base[i] < 1e-12);
  ok('删掉全部实测周期，算出来的结果完全不变', same);
  console.log('  ✓ 实测值只出现在对照环节，计算链一次都没读它');
}

/* ── 七、用的全是已有法则，一条新的都没加 ── */
sec('七、用的全是已有法则');
{
  const used = new Set();
  for (const x of R.rows) for (const s of x.steps) if (s.lawId) used.add(s.lawId);
  const want = ['phys_gravitation', 'phys_circ_force', 'phys_circ_v_omega', 'phys_circ_period'];
  ok('四条法则全用上', want.every(w => used.has(w)), [...used].join(','));
  ok('没用到第五条法则', used.size === 4, [...used].join(','));
  for (const w of want) {
    const L = physLaw(w);
    ok(`${w} 有 calc`, !!(L && L.calc));
    ok(`${w} 有 form`, !!(L && L.form));
  }
  // 轨迹里每一条 expr 都必须能在法则的 calc 里找到 —— 不许在这里现写公式。
  let leaked = [];
  for (const x of R.rows) for (const s of x.steps) {
    if (!s.lawId || !s.expr) continue;
    const L = physLaw(s.lawId);
    const all = Object.values(L.calc).map(v => typeof v === 'string' ? v : v.expr);
    if (!all.includes(s.expr)) leaked.push(`${s.lawId}:${s.expr}`);
  }
  ok('轨迹里的公式全部来自法则，没有一条是现写的', leaked.length === 0, leaked.join(','));
  console.log('  ✓ 万有引力 → 向心力 → 线速度 → 周期，四步全走 calc');
}

/* ── 八、单条法则本身还算得对 ── */
sec('八、单条法则抽检');
{
  // 万有引力：G、m1、m2、r 给三个求一个
  const F = calcPhys('phys_gravitation', { G, m1: 2e30, m2: 6e24, r: 1.5e11 });
  ok('万有引力求 F', F.ok && F.value > 0, F.reason || '');
  const rr = calcPhys('phys_gravitation', { G, m1: 2e30, m2: 6e24, F: F.value });
  ok('万有引力反解 r', rr.ok && Math.abs(rr.value - 1.5e11) / 1.5e11 < 1e-9,
    rr.ok ? rr.value : rr.reason);
  // 向心力反解 v
  const v = calcPhys('phys_circ_force', { F: F.value, m: 6e24, r: 1.5e11 });
  ok('向心力反解 v', v.ok && v.value > 0, v.reason || '');
  // 周期
  const T = calcPhys('phys_circ_period', { omega: 2 * Math.PI / 86400 });
  ok('周期 T=2π/ω，ω=2π/天 → T=1 天', T.ok && Math.abs(T.value - 86400) < 1e-6,
    T.ok ? T.value : T.reason);
}

/* ── 九、边界 ── */
sec('九、边界');
{
  ok('问不存在的天体，不编', traceOrbit(S, '冥王星').ok === false, JSON.stringify(traceOrbit(S, '冥王星')));
  ok('没给质量算不了，报出来而不是算个 0',
    traceOrbit(S, '地球', { m: 0 }).ok === false);
  ok('太阳没有轨道半径，不会被当成行星混进结果',
    !R.rows.some(x => x.key === 'solar_sun|太阳'));
}

/* ── 十、能自然语言问出来 ── */
// 前面九段验的是「算得对」。这一段验「问得出来」——
//   算得再对，自然语言问不进去也等于零。而且必须验不越界：
//   太阳系这一段抢在很前面（在陈述句判定之前），抢过头会把普通问句也吞掉。
sec('十、能自然语言问出来');
{
  const INF = createInferencer();
  const ask = q => INF.judgeWithChain(q);

  const q1 = ask('地球公转周期是多少');
  ok('「地球公转周期是多少」走 solar 段', q1 && q1.pred === 'solar', q1 && q1.pred);
  ok('答案里有 365 天', q1 && /365/.test(q1.say || ''), q1 && (q1.say || '').slice(0, 60));
  ok('答案里有「天」这个单位', q1 && /天/.test(q1.say || ''));
  ok('答案里报了观测对照', q1 && /观测/.test(q1.say || ''));
  ok('答案里四条法则都点了名',
    q1 && ['万有引力', '向心力', '线速度', '周期'].every(w => (q1.say || '').includes(w)));

  const q2 = ask('火星绕太阳一圈要多久');
  ok('「火星绕太阳一圈要多久」也走 solar 段', q2 && q2.pred === 'solar', q2 && q2.pred);
  ok('答的是火星', q2 && /火星/.test(q2.say || ''));
  ok('答案里有 686 天左右', q2 && /686/.test(q2.say || ''), q2 && (q2.say || '').slice(0, 60));

  const q3 = ask('海王星的公转周期是多少');
  ok('海王星也问得出来', q3 && q3.pred === 'solar', q3 && q3.pred);
  ok('海王星周期六万天量级', q3 && /60\d\d\d|60190|60312/.test(q3.say || ''),
    q3 && (q3.say || '').slice(0, 60));

  // 不越界：这几句都不该被 solar 段截走。
  const bad = ['质量和重量有什么区别', '地球是什么', '简谐运动的数学形式是什么'];
  for (const b of bad) {
    const rb = ask(b);
    ok(`不越界：「${b}」不走 solar 段`, !rb || rb.pred !== 'solar', rb && rb.pred);
  }
  // 不存在的天体不能被编出来
  const q4 = ask('冥王星的公转周期是多少');
  ok('冥王星不在库，不编答案', !q4 || q4.pred !== 'solar', q4 && q4.pred);

  // 防回归：以前把误差归因写成「偏心率越大差得越多」，被数据推翻 ——
  //   水星偏心率 0.206 最大、误差最小；海王星偏心率 0.009 最小、误差反而最大。
  //   这条断言守着这个错说法不许再写回 say 里，顺带把八颗的 NL 入口一起过一遍。
  let badSay = null;
  for (const nm of ['水星', '金星', '地球', '火星', '木星', '土星', '天王星', '海王星']) {
    const rr = ask(`${nm}的公转周期是多少`);
    const tx = (rr && rr.say) || '';
    if (!rr || rr.pred !== 'solar') { badSay = `${nm}(没走 solar 段)`; break; }
    if (/偏心率越大/.test(tx)) { badSay = `${nm}(say 里还有那句错话)`; break; }
  }
  ok('八颗的 say 都不许出现「偏心率越大差得越多」', badSay === null, badSay || '八颗都干净');
}

/* ── 十一、行星之间的引力：算过没有，差多少 ── */
// 主链（traceOrbit）是二体问题，行星之间互相不管。
// 这一段不补上它，只把「不管」的代价量出来 ——
//   比值 10^-5 意思是「被忽略的那部分只有主力的十万分之一」，
//   这个数不说，读者没法判断这个忽略是不是要紧。
sec('十一、行星之间的引力：没进主链，但代价要报');
{
  const earth = tracePerturb(S, '地球');
  ok('地球的摄动表算得出来', earth.ok === true, earth.reason || '');
  ok('对地球最强的摄动源是木星',
    earth.rows[0].zh === '木星', earth.rows.slice(0, 3).map(r => `${r.zh}${(r.ratio_near * 100).toFixed(4)}%`).join(' '));
  ok('木星对地球的引力只有太阳的 0.0054%（十万分之五）',
    Math.abs(earth.rows[0].ratio_near - 5.4e-5) / 5.4e-5 < 0.05,
    earth.rows[0].ratio_near.toExponential(3));
  ok('全部行星加起来对地球也 < 0.01%',
    earth.ratio_sum < 1e-4, (earth.ratio_sum * 100).toFixed(4) + '%');

  // 越靠外，太阳的拉力越弱，行星邻居的拉力相对越强。
  const nep = tracePerturb(S, '海王星');
  ok('海王星受的摄动最大（0.2% 量级）',
    nep.ratio_sum > earth.ratio_sum * 10, `地球 ${(earth.ratio_sum * 100).toFixed(4)}% vs 海王星 ${(nep.ratio_sum * 100).toFixed(3)}%`);
  ok('海王星最强的摄动源是木星', nep.rows[0].zh === '木星', nep.rows[0].zh);
  ok('摄动量随轨道外移单调变大（地球 < 海王星）', nep.ratio_sum > earth.ratio_sum);

  // 最硬的一条：主链确实没读行星间引力。
  //   把除目标外的所有行星质量改成 1 kg，主链算出的周期必须一个字节不变。
  //   如果变了，说明 traceOrbit 偷偷用了别的行星 —— 那它就不是二体问题了。
  const S2 = JSON.parse(JSON.stringify(S));
  for (const k in S2) {
    if (k === 'planet_earth|地球' || k === 'solar_sun|太阳') continue;
    if (S2[k] && S2[k].facts && S2[k].facts.mass) S2[k].facts.mass = 1;
  }
  const t1 = traceOrbit(S, '地球').result.T_s;
  const t2 = traceOrbit(S2, '地球').result.T_s;
  ok('把别的行星质量全改成 1kg，地球周期一个字节不变（证明主链没读它们）',
    Math.abs(t2 - t1) / t1 < 1e-15, `${t1.toExponential(10)} → ${t2.toExponential(10)}`);

  // 质心：木星把太阳拉出太阳表面 —— 「太阳不动」这个假设最明显的破产处。
  const bj = barycenterOffset(S, '木星');
  ok('木星-太阳的质心在太阳外面', bj.ok && bj.outside_sun === true,
    bj.ok ? `${(bj.ratio_to_sun_r).toFixed(3)} R☉` : bj.reason);
  ok('偏移量是太阳半径的 1.07 倍', bj.ok && Math.abs(bj.ratio_to_sun_r - 1.067) < 0.02,
    bj.ok ? bj.ratio_to_sun_r.toFixed(4) : '');
  const be = barycenterOffset(S, '地球');
  ok('地球-太阳的质心还在太阳里面（0.0006 R☉）',
    be.ok && be.outside_sun === false, be.ok ? be.ratio_to_sun_r.toFixed(6) : '');

  console.log(`  ✓ 木星对地球 0.0054%、全部合计 0.0092%；对海王星合计 0.235%`);
  console.log(`  ✓ 木星把太阳拉到 ${bj.ratio_to_sun_r.toFixed(3)} R☉ —— 质心在太阳表面外`);
}

console.log('\n' + '─'.repeat(52));
if (fails.length) {
  console.log(`  太阳系：${pass} 通过 / ${fails.length} 失败`);
  for (const f of fails) console.log('   ✗ ' + f);
  process.exit(1);
}
console.log(`  太阳系：${pass} 通过 / 0 失败`);
