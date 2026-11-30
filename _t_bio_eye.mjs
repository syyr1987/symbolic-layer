/**
 * _t_bio_eye.mjs —— 眼球成像的验收
 *
 * 这条链要回答的是：教材 p.78~80 那三句定性话中间缺的那一环。
 *
 *   「晶状体像双凸透镜」          ← 定性
 *   「曲度过大且不易恢复原大小」  ← 定性
 *   「物像就会落到视网膜的前方」  ← 结论
 *
 * 三句话各自都对，但从「曲度大」到「像落前面」是怎么连的，教材没写。
 * 连起来靠凸透镜成像公式 1/f = 1/u + 1/v：曲度大 = 更凸 = f 小；
 * u 不变、f 小，v 就小；v < 轴长，像就落前面了。
 * 这一步把物理公式引进来，不是凭记忆编生物数据——
 * 所以 gap 里要写清「公式来自物理，教材没写」，不能含糊过去。
 *
 * 这个测试盯八件事：
 *   ① 算得对：三组对照的数要和手算一致
 *   ② 焦距变小像距也变小（这是整条推导的骨架）
 *   ③ 近视眼确实落在视网膜前面——教材原话能对上
 *   ④ 近点随焦距变化，正视眼没有近点
 *   ⑤ 参数不许编：每个参数都有出处或明说是假设
 *   ⑥ 走完整链路能跑通，缺口老实交代
 *   ⑦ 路由能命中，不会被别的链抢答
 *   ⑧ 教材 p.85 那道判断题（视网膜产生视觉）必须判错
 */
import { solve, audit } from './bio/model.mjs';
import { EYE_IMAGING } from './bio/eye_model.mjs';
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

console.log('══ 一、算得对 ══');

const rNormal = solve(EYE_IMAGING, {});
const e = rNormal.env;

ok('物距 33 厘米 = 330 毫米', near(e.物距_mm, 330));
ok('正视眼实际焦距 = 轴长 = 24 毫米', near(e.实际焦距_mm, 24));

/* 看清所需焦距 = 1/(1/330 + 1/24) = 22.3729… */
ok('看 33 厘米所需焦距 22.3729 毫米',
  near(e.看清所需焦距_mm, 1 / (1 / 330 + 1 / 24), 1e-9),
  String(e.看清所需焦距_mm));

/* 像距 = 1/(1/24 − 1/330) = 25.8824… */
ok('正视眼放松看 33 厘米，像距 25.8824 毫米',
  near(e.像距_mm, 1 / (1 / 24 - 1 / 330), 1e-9),
  String(e.像距_mm));

ok('像距偏移 = 像距 − 轴长 = 1.8824 毫米', near(e.像距偏移_mm, 1 / (1 / 24 - 1 / 330) - 24, 1e-9));

/* 焦距差 = 24 − 22.3729 = 1.6271。这个数是「眼睛看近处要使多大劲」的量化说法 */
ok('焦距差 1.6271 毫米', near(e.焦距差_mm, 24 - 1 / (1 / 330 + 1 / 24), 1e-9));

/* 正视眼放松时 f = 轴长，近点解出来是 1/(1/24 − 1/24) = 1/0 = Infinity。
   这不是 bug，是「正视眼没有近点限制、能看无穷远」的正确表达。 */
ok('正视眼近点是 Infinity（能看无穷远，没有近点限制）', e.近点_mm === Infinity, String(e.近点_mm));

/* ══════════ 二、焦距变小 → 像距也变小 ══════════ */

console.log('\n══ 二、焦距变小，像距也变小（整条推导的骨架）══');

/* 这一节是整个模型的地基。教材说「曲度过大 → 像落视网膜前」，
   中间那一跳就是「f 小 → v 小」。要是这一跳不成立，教材那句话就没有依据。
   单调性不能只测两点，得扫一串。 */
const fs = [20, 21, 22, 23, 24, 25, 26];
const vs = fs.map(f => solve(EYE_IMAGING, { 焦距偏差_mm: f - 24, 物距_cm: Infinity }).env.像距_mm);
let mono = true;
for (let i = 1; i < vs.length; i++) if (!(vs[i] > vs[i - 1])) mono = false;
ok('焦距 20→26 递增时像距也严格递增', mono, vs.map(x => x.toFixed(2)).join(' → '));

ok('f = 20 时像距 20 毫米（小于轴长，落视网膜前）', near(vs[0], 20, 1e-9));
ok('f = 24 时像距 24 毫米（等于轴长，正好落在视网膜上）', near(vs[4], 24, 1e-9));
ok('f = 26 时像距 26 毫米（大于轴长，落视网膜后）', near(vs[6], 26, 1e-9));

/* ══════════ 三、近视眼落在视网膜前面 ══════════ */

console.log('\n══ 三、近视眼确实落在视网膜前面（教材 p.80 原话）══');

const rMyopia = solve(EYE_IMAGING, { 焦距偏差_mm: -2, 物距_cm: Infinity });
ok('近视眼（f = 22）看远处，像距 22 毫米', near(rMyopia.env.像距_mm, 22, 1e-9));
ok('像距偏移 −2 毫米（负 = 视网膜前方）', near(rMyopia.env.像距偏移_mm, -2, 1e-9));
ok('偏移为负 = 教材说的「物像落到视网膜的前方」', rMyopia.env.像距偏移_mm < 0);

const rHyper = solve(EYE_IMAGING, { 焦距偏差_mm: 2 });
ok('远视眼（f = 26）看 33 厘米，像距 28.22 毫米', near(rHyper.env.像距_mm, 1 / (1 / 26 - 1 / 330), 1e-9));
ok('远视眼像距偏移为正（落视网膜后方）', rHyper.env.像距偏移_mm > 0);

/* 偏差越大，落得越前——「曲度过大且不易恢复原大小」这句话里
   「过大」是有程度的，程度越大越看不清 */
const offsets = [-1, -2, -3, -4].map(d => solve(EYE_IMAGING, { 焦距偏差_mm: d, 物距_cm: Infinity }).env.像距偏移_mm);
ok('曲度偏得越多，像落得越靠前（偏移更负）',
  offsets[0] > offsets[1] && offsets[1] > offsets[2] && offsets[2] > offsets[3],
  offsets.join(' , '));

/* ══════════ 四、近点 ══════════ */

console.log('\n══ 四、近点随焦距变化 ══');

/* 近点 = 1/(1/f − 1/轴长)。这是「近视眼还能看清多近」，教材没有这个数。
   f = 22 → 1/(1/22 − 1/24) = 264 毫米 = 26.4 厘米
   f = 23 → 1/(1/23 − 1/24) = 552 毫米 = 55.2 厘米
   f 越接近轴长，近点越远——越接近正视眼，能看越远。 */
ok('近视 f=22 的近点 26.4 厘米', near(rMyopia.env.近点_cm, 26.4, 1e-6), String(rMyopia.env.近点_cm));

const rMild = solve(EYE_IMAGING, { 焦距偏差_mm: -1, 物距_cm: Infinity });
ok('轻度近视 f=23 的近点 55.2 厘米', near(rMild.env.近点_cm, 55.2, 1e-6), String(rMild.env.近点_cm));
ok('近视越轻，近点越远（f=23 的 55.2 > f=22 的 26.4）', rMild.env.近点_cm > rMyopia.env.近点_cm);

/* 反过来：远视眼的「远点」受限——它连远处都看不清。
   模型里 f > 轴长 时，1/f − 1/轴长 为负，近点算出来是负数，
   这个负数没有物理意义（不能看负距离），所以不拿它下结论。 */
ok('远视眼近点算出负数（无物理意义，不拿来下结论）', rHyper.env.近点_mm < 0 || !Number.isFinite(rHyper.env.近点_mm));

/* ══════════ 五、参数不许编 ══════════ */

console.log('\n══ 五、参数不许编 ══');

ok('物距有教材出处', !!EYE_IMAGING.parm.物距_cm.src && EYE_IMAGING.parm.物距_cm.src.includes('七下p.81'));
ok('物距是教材给的值 33', EYE_IMAGING.parm.物距_cm.val === 33);
ok('眼球轴长明说是假设值', EYE_IMAGING.parm.眼球轴长_mm.assumed === true);
ok('焦距偏差明说是假设值', EYE_IMAGING.parm.焦距偏差_mm.assumed === true);

/* audit 会把所有 assumed 参数报成 warning，这是对的——不是错，是要提醒引用时说明 */
const a = audit(EYE_IMAGING);
ok('audit 无 error', a.issues.length === 0, a.issues.join('；'));
ok('audit 把两个假设参数报成 warning',
  a.warnings.filter(w => w.includes('假设值')).length === 2,
  a.warnings.join('；'));

/* ══════════ 六、走完整链路 ══════════ */

console.log('\n══ 六、走完整链路 ══');

const chain = getChain('q:eye-imaging');
ok('链存在', !!chain);
ok('链指向 eye_model', chain && chain.model === EYE_IMAGING);

const out = runChain('q:eye-imaging');
ok('runChain 有结果', !!out);
ok('steps 至少 6 步', out.steps.length >= 6, String(out.steps.length));
ok('results 至少 5 项', out.results.length >= 5, String(out.results.length));
ok('answer 提到了 1/f = 1/u + 1/v', out.answer.includes('1/f = 1/u + 1/v'));
ok('answer 提到了教材页码 p.78~80', out.answer.includes('p.78~80'));
ok('answer 点出了「视网膜不产生视觉」这道判断题', out.answer.includes('产生视觉的部位是视网膜'));

/* results 里每一项都必须是有限数——区间、Infinity、NaN 都不许塞进来 */
ok('results 全是有限数', out.results.every(x => Number.isFinite(x.value)),
  out.results.filter(x => !Number.isFinite(x.value)).map(x => x.name).join('、'));

ok('verify 通过（正视眼看远处像距偏移 0）', out.verified === true, String(out.verified));

/* 缺口要老实：这四条缺一条都算漏交代 */
const gap = out.gap || '';
ok('缺口交代了轴长是假设值', gap.includes('24 mm'));
ok('缺口交代了公式来自物理不是教材', gap.includes('物理'));
ok('缺口交代了真实眼球是多层介质', gap.includes('多层介质'));
ok('缺口交代了没有度数换算', gap.includes('度数'));

/* ══════════ 七、路由 ══════════ */

console.log('\n══ 七、路由 ══════════');

/* 这几句都是学生真会问的问法，得能命中这条链 */
const ROUTES = [
  '近视眼为什么看不清远处',
  '晶状体曲度过大会怎么样',
  '物像落在视网膜前方是什么意思',
  '眼睛成像是怎么成像的',
];
let routeHit = 0;
for (const q of ROUTES) {
  const u = understand(q);
  const hit = u && u.chain && String(u.chain).includes('eye-imaging');
  if (hit) routeHit++;
  ok(`路由命中：${q}`, hit, u ? String(u.chain).slice(0, 60) : 'null');
}
ok('四条问法至少命中三条', routeHit >= 3, `${routeHit}/4`);

/* 反过来：问别的东西不许被这条链抢答 */
const notEye = understand('尿液是怎么形成的');
ok('问尿液不被眼球链抢答',
  !notEye || !String(notEye.chain).includes('eye-imaging'),
  notEye ? String(notEye.chain).slice(0, 60) : 'null');

/* ══════════ 八、教材那道判断题 ══════════ */

console.log('\n══ 八、教材 p.85 判断题：产生视觉的部位是视网膜 ══');

/* 这条单拎出来测，因为它是本册最容易被「看图说话」答错的一道：
   视网膜上确实成像，但成像 ≠ 产生视觉。
   模型里 body:视网膜 的 props 明确写了「本身不产生视觉」，
   链路 answer 也必须把这句话说出来，否则学生看完还是以为在视网膜。 */
const { PART_MAP } = await import('./bio/body.mjs');
const retina = PART_MAP.get('body:视网膜');
ok('视网膜部件存在', !!retina);
ok('视网膜的 props 写明不产生视觉',
  JSON.stringify(retina.props).includes('不产生视觉'),
  Object.keys(retina.props).join('、'));
ok('链路 answer 说了视觉在大脑形成', out.answer.includes('大脑'));

/* ══════════ 汇总 ══════════ */

console.log('\n' + '═'.repeat(60));
if (fail) {
  console.log(`✗ 通过 ${pass}，失败 ${fail}`);
  for (const b of bad) console.log('  ✗ ' + b);
  process.exit(1);
} else {
  console.log(`✓ 眼球成像：${pass} 项全过`);
}
