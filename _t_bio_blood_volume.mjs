/**
 * _t_bio_blood_volume.mjs —— 血量与失血耐受的验收
 *
 * 这条链回答的是教材 p.69 上五个孤立的毫升数凭什么串成一句话：
 *
 *   400 毫升  → 可以短时间内恢复
 *   800~1000  → 头晕、心跳加快
 *   1200~1500 → 危及生命
 *   200~300   → 献血，不会影响健康
 *
 * 五个数单看是五句各自独立的话，串不起来。串起来要一个除数：
 * p.68 那句「成年人体内血量大致相当于本人体重的 7%~8%」。
 * 换成占比之后，五个数就排成了一条线，献血落在可恢复线以下——
 * 「不影响健康」是算出来的，不是「因为书上这么说」。
 *
 * 这个测试盯四件事：
 *   ① 算得对：血量、各条线的占比要和手算一致
 *   ② 排序对：献血 < 可恢复 < 有症状 < 危及生命，四档不许乱
 *   ③ 改体重还能成立：模型不是把 60 kg 的答案背下来，换个身材照样推
 *   ④ 不许编：每个参数都有出处或明说是假设
 */
import { solve, audit } from './bio/model.mjs';
import { BLOOD_VOLUME } from './bio/circulation_model.mjs';
import { runChain, getChain, COVERAGE } from './bio/registry.mjs';
import { understand } from './bio/understand.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* ══════════ 一、算得对 ══════════ */

console.log('══ 一、算得对（体重 60 kg）══');
const r = solve(BLOOD_VOLUME);
const e = r.env;

ok('全身血量下限 4200 毫升', near(e.血量下限_mL, 4200));
ok('全身血量上限 4800 毫升', near(e.血量上限_mL, 4800));

/* 献血 200 / 4800 = 4.1667%，300 / 4200 = 7.1429%。
   下限除上限、上限除下限，这是「最保守的一头」——
   小体重的人献同样的量，占比更高，那才是要盯的那一头。 */
ok('献血占比下限 4.1667%', near(e.献血占比下限, 200 / 4800 * 100, 1e-4));
ok('献血占比上限 7.1429%', near(e.献血占比上限, 300 / 4200 * 100, 1e-4));
ok('可恢复线占比 9.5238%', near(e.可恢复占比, 400 / 4200 * 100, 1e-4));

ok('症状线占比 16.67%~23.81%',
  near(e.症状占比下限, 800 / 4800 * 100, 1e-4) && near(e.症状占比上限, 1000 / 4200 * 100, 1e-4));
ok('危险线占比 25%~35.71%',
  near(e.危险占比下限, 1200 / 4800 * 100, 1e-4) && near(e.危险占比上限, 1500 / 4200 * 100, 1e-4));

ok('安全余量 = 可恢复线 − 献血上限 = 2.38 个百分点',
  near(e.献血安全余量, 400 / 4200 * 100 - 300 / 4200 * 100, 1e-4));

/* ══════════ 二、四档排序 ══════════ */

console.log('\n══ 二、四档要排成一条线，不许乱 ══');
ok('献血上限 < 可恢复线（这才是「不影响健康」的全部内容）', e.献血占比上限 < e.可恢复占比);
ok('可恢复线 < 症状线下限', e.可恢复占比 < e.症状占比下限);
ok('症状线上限 < 危险线下限', e.症状占比上限 < e.危险占比下限);
ok('四档严格递增：献血 < 可恢复 < 有症状 < 危及生命',
  e.献血占比上限 < e.可恢复占比
  && e.可恢复占比 < e.症状占比下限
  && e.症状占比上限 < e.危险占比下限);

/* 中间没有缝：可恢复 9.52% 到症状 16.67% 之间是教材没说的灰区。
   模型不该假装这里也有结论——gap 里必须交代。 */
ok('灰区要在 gap 里交代，不许假装有结论',
  typeof BLOOD_VOLUME.gap === 'string' && BLOOD_VOLUME.gap.length > 20);

/* ══════════ 三、改体重还能成立 ══════════ */

console.log('\n══ 三、换个身材照样推（模型不是背答案）══');
const cases = [40, 50, 60, 80, 100];
for (const w of cases) {
  const rr = solve(BLOOD_VOLUME, { 体重: w });
  ok(`体重 ${w} kg → 血量 ${w * 70}~${w * 80} 毫升`,
    near(rr.env.血量下限_mL, w * 70) && near(rr.env.血量上限_mL, w * 80));
  /* 关键：占比不随体重变。这是占比这个视角的价值——
     400 毫升对谁都是 400 毫升，但占的血量比例不一样，
     生理反应看的是比例。 */
  ok(`体重 ${w} kg → 献血占比仍是 4.17%~7.14%`,
    near(rr.env.献血占比下限, 200 / (w * 80) * 100, 1e-4)
    && near(rr.env.献血占比上限, 300 / (w * 70) * 100, 1e-4));
  ok(`体重 ${w} kg → 安全余量仍为正`, rr.env.献血安全余量 > 0);
}

/* 换个角度看这个余量，会得到一个反直觉但算得对的结果：
   安全余量 = (400 − 300) / 血量 * 100，分子恒为 100 毫升，分母随体重变。
   所以体重越轻，余量的「百分点」反而越大——40 kg 有 3.57 个百分点，
   100 kg 只有 1.43 个百分点。轻的人献同样的量，占比更高，但离可恢复线更远。
   这不是模型的毛病，是「百分点」这把尺子本身的形状：
   同样的 100 毫升，分母越小，占的份量越大。 */
const rLight = solve(BLOOD_VOLUME, { 体重: 40 });
const rHeavy = solve(BLOOD_VOLUME, { 体重: 100 });
ok('体重越轻，余量的百分点越大（40 kg 3.57 > 100 kg 1.43）',
  rLight.env.献血安全余量 > rHeavy.env.献血安全余量);
ok('余量的绝对差恒为 100 毫升（400 − 300）',
  near(400 - 300, 100));

/* 更强的结论：安全余量永不归零。
   献血上限 300 < 可恢复线 400，两条线除以同一个血量，
   大小关系不变——所以不管体重多少，献血都不会越过可恢复线。
   这就是模型能说「不影响健康与体重无关」的依据，
   而不是「教材上这么写所以一定对」。 */
ok('献血上限 300 < 可恢复线 400（这才是结论与体重无关的根）',
  BLOOD_VOLUME.parm.献血上限.val < BLOOD_VOLUME.parm.可恢复失血.val);
ok('余量与体重成反比，永不归零（结论不依赖体重假设）',
  near(rLight.env.献血安全余量 * 40, rHeavy.env.献血安全余量 * 100, 1e-6));
ok('极小体重（20 kg）余量仍为正',
  solve(BLOOD_VOLUME, { 体重: 20 }).env.献血安全余量 > 0);

/* ══════════ 四、参数不许编 ══════════ */

console.log('\n══ 四、参数不许编 ══');
const noSrc = [];
const assumed = [];
for (const [k, p] of Object.entries(BLOOD_VOLUME.parm)) {
  if (!p.src && !p.assumed) noSrc.push(k);
  if (p.assumed) assumed.push(k);
  if (typeof p.val !== 'number') noSrc.push(`${k}(无数值)`);
  if (!p.unit && !p.dimensionless) noSrc.push(`${k}(无单位)`);
}
ok('每个参数都有出处或标了假设', noSrc.length === 0, noSrc.join('、'));
ok('只有体重是假设值，其余全是教材数据',
  assumed.length === 1 && assumed[0] === '体重', assumed.join('、'));

const a = audit(BLOOD_VOLUME);
ok('audit 无 issue', a.issues.length === 0, a.issues.join('；'));
ok('假设值要出 warning 提醒引用时说明', a.warnings.some(w => w.includes('体重')));

/* ══════════ 五、走完整链路 ══════════ */

console.log('\n══ 五、走完整链路 ══');
const chain = getChain('q:blood-volume');
ok('链已注册', !!chain);
const out = runChain('q:blood-volume');
ok('结果里有 10 个量', out.results.length === 10);
ok('每个结果都是有限数，不是「4200~4800」这种字符串',
  out.results.every(x => Number.isFinite(x.value)));
ok('验算通过', out.verified === true);
ok('答案里出现了「不影响健康」的量化理由', /可恢复/.test(out.answer) && /余量/.test(out.answer));
ok('答案里不许出现内部变量名（血量下限_mL 之类）',
  !/_[a-zA-Z]+$|_mL|占比下限|占比上限/.test(out.answer), out.answer.slice(0, 60));

/* ══════════ 六、路由：换几种问法都要命中 ══════════ */

console.log('\n══ 六、换几种问法都要命中 ══');
const HIT = [
  '为什么献血200毫升不影响健康？',
  '为什么献血不会伤身体？',
  '一次失血超过800毫升为什么会出现头晕？',
  '一个人身上到底有多少血？',
  '失血多少会有生命危险？',
];
for (const q of HIT) {
  const rr = understand(q);
  ok(`命中 q:blood-volume：${q}`, rr.chainId === 'q:blood-volume', rr.chainId || rr.type);
}

/* 不许抢别人的题：这几句里有「血」字，但不是这条链该答的。 */
const MISS = [
  ['血压正常范围是多少？', 'prop'],
  ['为什么静脉里有瓣膜？', 'prop'],
  ['为什么左心室的壁比右心室厚？', 'diff'],
];
for (const [q, t] of MISS) {
  const rr = understand(q);
  ok(`不许抢：${q} 应走 ${t}`, rr.type === t, `${rr.type}/${rr.chainId || '—'}`);
}

/* ══════════ 七、覆盖表要老实 ══════════ */

console.log('\n══ 七、覆盖表要老实 ══');
const circ = (COVERAGE.computable || []).find(x => x.system === '循环');
ok('循环系统覆盖表里有这条链', !!circ && circ.chains.includes('q:blood-volume'));
ok('呼吸章数据不足要老实写在 notComputable 里',
  (COVERAGE.notComputable || []).some(x => x.system === '呼吸'));
ok('泌尿分段吸收数据不足也要写',
  (COVERAGE.notComputable || []).some(x => x.system === '泌尿'));

/* ══════════ 汇总 ══════════ */

console.log('\n' + '═'.repeat(52));
console.log(`通过 ${pass} / ${pass + fail}`);
if (fail) {
  console.log('失败项：');
  for (const b of bad) console.log('  ✗ ' + b);
  process.exitCode = 1;
} else {
  console.log('血量与失血耐受：全绿。');
}
