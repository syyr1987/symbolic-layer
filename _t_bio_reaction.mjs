/**
 * _t_bio_reaction.mjs —— 测定反应速度的验收
 *
 * 教材 p.94 的技能训练把实验方法写得很细，但停在「刻度值的大小
 * 就可以反映您的反应速度」这句话上——「反映」两个字背后是一条公式，
 * 教材没给。所以学生测完只知道「我夹在 18 厘米，他夹在 23 厘米」，
 * 谁快是知道了，快多少毫秒不知道。
 *
 * 补上这一步靠自由落体 h = ½gt² → t = √(2h/g)。
 * 这是跨科引用，不是从教材抄的，所以 gap 里必须老实写。
 *
 * 这个测试盯七件事：
 *   ① 算得对：几档刻度对应的时间要和手算一致
 *   ② 反代自洽：t 代回 h = ½gt² 能还原刻度——这一条能抓单位错、漏 ½、平方开方搞反
 *   ③ 单调性：读数越大时间越长；但 1 厘米值的时间越少（开方不是线性）
 *   ④ 参数不许编：g 标了出处，典型读数明说是假设
 *   ⑤ 走完整链路，缺口四条都在
 *   ⑥ 教材三道思考题都要有答案，不能漏
 *   ⑦ 路由能命中，不被别的链抢答
 */
import { solve, audit } from './bio/model.mjs';
import { REACTION_TIME } from './bio/reaction_model.mjs';
import { runChain, getChain, CHAINS, COVERAGE } from './bio/registry.mjs';
import { understand } from './bio/understand.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

const G = 980;
const at = h => solve(REACTION_TIME, { 刻度读数_cm: h });
const tOf = h => Math.sqrt(2 * h / G) * 1000;   // 手算对照，毫秒

/* ══════════ 一、算得对 ══════════ */

console.log('══ 一、算得对 ══');

const r20 = at(20);
ok('默认读数 20 厘米', REACTION_TIME.parm.刻度读数_cm.val === 20);
ok('20 厘米 → 202.03 毫秒', near(r20.env.反应时间_ms, tOf(20), 1e-9), String(r20.env.反应时间_ms));
ok('20 厘米 → 0.2020 秒', near(r20.env.反应时间_s, tOf(20) / 1000, 1e-9));

/* 手算：√(2×20/980) = √0.0408163 = 0.2020305 s */
ok('手算对照 √(40/980) = 0.2020305 秒',
  near(Math.sqrt(40 / 980), 0.20203050891044214, 1e-12), String(Math.sqrt(40 / 980)));

/* 几档对照，每一档都独立算一遍，不许查表 */
const TABLE = [
  [5, 101.0], [10, 142.9], [15, 175.0],
  [20, 202.0], [25, 225.9], [30, 247.4],
];
for (const [h, expect] of TABLE) {
  ok(`${h} 厘米 → ${expect} 毫秒`,
    Math.abs(at(h).env.反应时间_ms - tOf(h)) < 1e-9
    && Math.abs(tOf(h) - expect) < 0.1,
    at(h).env.反应时间_ms.toFixed(2));
}

/* 夹住时尺速 v = gt */
ok('20 厘米处尺速 197.99 厘米/秒', near(r20.env.夹住时尺速_cm_s, G * Math.sqrt(40 / G), 1e-9),
  String(r20.env.夹住时尺速_cm_s));

/* ══════════ 二、反代自洽 ══════════ */

console.log('\n══ 二、反代自洽（抓单位错、漏 ½、平方开方搞反）══');

/* 这一节是整个模型的守门人。三种典型错法：
   a) 把厘米当米：g 用 9.8 而 h 用厘米 → 时间差 √100 = 10 倍
   b) 漏掉 ½：t = √(h/g) → 时间差 √2 ≈ 1.414 倍
   c) 平方开方搞反：t = 2h/g → 20 厘米给 0.041 秒，明显不是人的反应时间
   三种错都会让「反代还原不出刻度」。 */
for (const h of [5, 10, 15, 20, 25, 30]) {
  const t = at(h).env.反应时间_s;
  const back = 0.5 * G * t * t;
  ok(`h = ${h} 厘米反代能还原`, near(back, h, 1e-9), `还原成 ${back}`);
}

/* 顺手把三种错法验一遍，确认反代真的抓得住 */
/* 注意：「h/100 配 9.8」不是错法——h/100/9.8 恒等于 h/980，结果一模一样。
   真错法是「h 用厘米、g 用米制」，两者不配套。 */
const wrong = [
  ['刻度用厘米但 g 用米制', h => Math.sqrt(2 * h / 9.8)],
  ['漏掉 ½', h => Math.sqrt(h / G)],
  ['平方开方搞反', h => 2 * h / G],
];
for (const [name, f] of wrong) {
  const t = f(20);
  const back = 0.5 * G * t * t;
  ok(`反代抓得住「${name}」这种错`, Math.abs(back - 20) > 1, `反代成 ${back.toFixed(3)}`);
}

/* ══════════ 三、单调性与非线性 ══════════ */

console.log('\n══ 三、单调性，但 1 厘米不是等值 ══');

const hs = [5, 10, 15, 20, 25, 30];
const ts = hs.map(h => at(h).env.反应时间_ms);
let mono = true;
for (let i = 1; i < ts.length; i++) if (!(ts[i] > ts[i - 1])) mono = false;
ok('读数递增时反应时间也递增', mono, ts.map(x => x.toFixed(1)).join(' → '));

/* t = √(2h/g)，对 h 是开方关系，不是正比。
   所以同样差 5 厘米，在 5~10 厘米之间差 42 毫秒，在 25~30 厘米之间只差 21 毫秒。 */
const d1 = at(10).env.反应时间_ms - at(5).env.反应时间_ms;
const d2 = at(30).env.反应时间_ms - at(25).env.反应时间_ms;
ok('同样是 5 厘米，低刻度区差得多（42 vs 21 毫秒）',
  d1 > d2 * 1.9 && d1 < d2 * 2.1,
  `${d1.toFixed(1)} vs ${d2.toFixed(1)}`);
ok('开方关系：5→10 厘米的时间差是 25→30 厘米的约 2 倍', Math.abs(d1 / d2 - 2) < 0.1, String(d1 / d2));

/* 每 1 厘米值多少毫秒，随读数递减 */
const perCm = hs.map(h => at(h).env.每厘米毫秒_ms);
let dec = true;
for (let i = 1; i < perCm.length; i++) if (!(perCm[i] < perCm[i - 1])) dec = false;
ok('每 1 厘米值的时间随读数递减', dec, perCm.map(x => x.toFixed(2)).join(' → '));
ok('5 厘米处 1 厘米值 10.1015 毫秒', near(perCm[0], 10.1015, 1e-3), String(perCm[0]));
ok('20 厘米处 1 厘米值 5.05 毫秒', near(perCm[3], 5.0508, 1e-3), String(perCm[3]));

/* 两指间距 1 厘米造成的读数误差 */
ok('两指间距 1 厘米 → 20 厘米处误差 5.05 毫秒',
  near(r20.env.读数误差_ms, r20.env.每厘米毫秒_ms * 1, 1e-9));

/* ══════════ 四、参数不许编 ══════════ */

console.log('\n══ 四、参数不许编 ══');

ok('g = 980 厘米/秒²', REACTION_TIME.parm.重力加速度.val === 980);
ok('g 标了出处且说明是跨科引用',
  !!REACTION_TIME.parm.重力加速度.src && REACTION_TIME.parm.重力加速度.src.includes('跨科'),
  REACTION_TIME.parm.重力加速度.src);
ok('g 不是 assumed（它是物理常数，有确切值）', REACTION_TIME.parm.重力加速度.assumed !== true);
ok('两指间距 1 厘米有教材出处',
  REACTION_TIME.parm.两指间距_cm.src.includes('七下p.94'),
  REACTION_TIME.parm.两指间距_cm.src);
ok('典型读数明说是假设值', REACTION_TIME.parm.刻度读数_cm.assumed === true);

const a = audit(REACTION_TIME);
ok('audit 无 error', a.issues.length === 0, a.issues.join('；'));
ok('audit 只把刻度读数报成假设（g 是常数不该报）',
  a.warnings.filter(w => w.includes('假设值')).length === 1,
  a.warnings.join('；'));

/* ══════════ 五、走完整链路 ══════════ */

console.log('\n══ 五、走完整链路 ══');

const chain = getChain('q:reaction-time');
ok('链存在', !!chain);
ok('链指向 reaction_model', chain && chain.model === REACTION_TIME);

const out = runChain('q:reaction-time');
ok('runChain 有结果', !!out);
ok('steps 至少 8 步', out.steps.length >= 8, String(out.steps.length));
ok('results 至少 5 项', out.results.length >= 5, String(out.results.length));
ok('results 全是有限数', out.results.every(x => Number.isFinite(x.value)),
  out.results.filter(x => !Number.isFinite(x.value)).map(x => x.name).join('、'));
ok('verify 通过（反代能还原刻度）', out.verified === true, String(out.verified));

/* 缺口五条，缺一条都算漏交代 */
const gap = out.gap || '';
ok('缺口交代了公式来自物理', gap.includes('物理'));
ok('缺口交代了 g 是物理常数', gap.includes('物理常数'));
ok('缺口交代了读数是假设值', gap.includes('假设值'));
ok('缺口交代了测的是整条链不是纯神经传导', gap.includes('整体反应时'));
ok('缺口交代了一阶微分近似', gap.includes('一阶'));

/* ══════════ 六、教材三道思考题 ══════════ */

console.log('\n══ 六、教材三道思考题都要有答案 ══');

/* p.94 思考题原文（OCR）：
   「① 怎样读取刻度值？每次测量时，读取数值的方法应当一样吗？
     ② 做同一项运动时，反应速度会不会随着练习次数的增加而提高？
     ③ 接尺子的活动是否属于反射？」
   三道题教材都只提问不给答案，让小组讨论。模型必须逐条答上。 */
ok('答了「怎样读取刻度值 / 读法要一样吗」', out.answer.includes('怎样读取刻度值'));
ok('给了量化理由（1 厘米值几毫秒）',
  out.answer.includes('5.05') || out.answer.includes('5.0'),
  '');
ok('答了「练习次数增加会不会提高」', out.answer.includes('练习'));
ok('把「提高」量化成毫秒', out.answer.includes('23.8'));
ok('答了「接尺子是否属于反射」', out.answer.includes('属于'));
ok('说清了是复杂反射不是简单反射',
  out.answer.includes('复杂反射') && out.answer.includes('简单反射'));
ok('把反射弧五环节都点了名',
  ['感受器', '传入神经', '神经中枢', '传出神经', '效应器'].every(x => out.answer.includes(x)),
  ['感受器', '传入神经', '神经中枢', '传出神经', '效应器'].filter(x => !out.answer.includes(x)).join('、'));

/* ══════════ 七、路由 ══════════ */

console.log('\n══ 七、路由 ══');

const ROUTES = [
  '测定反应速度的尺子刻度怎么换算',
  '夹住尺子20厘米反应时间是多少',
  '反应速度和练习次数有关系吗',
];
let hit = 0;
for (const q of ROUTES) {
  const u = understand(q);
  const got = u && u.chain && String(u.chain).includes('reaction-time');
  if (got) hit++;
  ok(`路由命中：${q}`, got, u ? String(u.chain).slice(0, 70) : 'null');
}
ok('三条问法至少命中两条', hit >= 2, `${hit}/3`);

/* 反向：问近视不许被反应链抢答 */
const notThis = understand('近视眼看远处为什么模糊');
ok('问近视不被反应链抢答',
  !notThis || !String(notThis.chain).includes('reaction-time'),
  notThis ? String(notThis.chain).slice(0, 70) : 'null');

/* ══════════ 八、COVERAGE 登记 ══════════ */

console.log('\n══ 八、COVERAGE 登记 ══');

const covNerve = COVERAGE.computable.find(x => x.system === '神经');
ok('COVERAGE 里神经系统登记了 q:reaction-time',
  !!covNerve && covNerve.chains.includes('q:reaction-time'));
ok('说了为什么可算（教材给了方法只差换算）',
  !!covNerve && covNerve.why.includes('p.94'));
const nc = COVERAGE.notComputable.filter(x => x.system === '神经');
ok('神经系统也登记了算不了的（传导速度、单环节耗时、标准值）', nc.length >= 3, String(nc.length));

/* ══════════ 汇总 ══════════ */

console.log('\n' + '═'.repeat(60));
if (fail) {
  console.log(`✗ 通过 ${pass}，失败 ${fail}`);
  for (const b of bad) console.log('  ✗ ' + b);
  process.exit(1);
} else {
  console.log(`✓ 反应速度：${pass} 项全过`);
}
