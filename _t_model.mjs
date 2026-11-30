/**
 * _t_model.mjs —— 测 parm/var/curve/def 这套结构本身站不站得住
 *
 * 不测「知不知道肾是干什么的」，只测三件事：
 *   一、这套结构能不能挡住「拍参数」
 *   二、改输入能不能重算输出（这是「能算」的定义）
 *   三、算出来的东西能不能和教材原话对上
 */

import { defineModel, solve, render, audit, interpCurve } from './bio/model.mjs';
import {
  KIDNEY, WATER, KIDNEY_MODELS,
  pathwayOf, answerTextbookQuestions, selfAudit,
} from './bio/kidney_model.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) { pass++; }
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}

/* ══════════ 一、结构能不能挡住假参数 ══════════ */

console.log('══ 一、结构必须挡住「拍一个档位当参数」══');

function throws(fn) { try { fn(); return false; } catch { return true; } }

ok('参数没数值 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: { 壁厚: { v: '厚', unit: '档', src: '拍的' } }, def: {} })));

ok('参数没出处 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: { 壁厚: { val: 3, unit: '档' } }, def: {} })));

ok('参数标了 assumed 就放行（假设要明说）',
  !throws(() => defineModel({ id: 'x', parm: { 壁厚: { val: 3, unit: '档', assumed: true } }, def: {} })));

ok('参数没单位 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: { 壁厚: { val: 3, src: 'p.1' } }, def: {} })));

ok('声明了变量但没方程 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: {}, var: ['甲'], def: {} })));

ok('方程引用了没声明的东西 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: {}, def: { 甲: '乙 * 2' } })));

ok('曲线没出处 → 拒绝',
  throws(() => defineModel({ id: 'x', parm: {}, curve: { c: { points: [{ x: 0, y: 1 }] } }, def: {} })));

/* 反证：原来 body.mjs 那种写法在这套结构里写不出来 */
console.log('\n   反证：原来那句「壁厚: { v: \'厚\', cmp: 3 }」在这里过不了校验');
const oldStyle = throws(() => defineModel({
  id: 'body:左心室',
  parm: { 壁厚: { v: '厚', cmp: 3 } },
  def: {},
}));
ok('旧写法（cmp 档位）被拒绝', oldStyle);

/* ══════════ 二、两个模型本身合法 ══════════ */

console.log('\n══ 二、模型定义合法 ══');
for (const m of KIDNEY_MODELS) {
  const a = audit(m);
  ok(`${m.id} 参数 ${a.parmCount} 个 / 变量 ${a.varCount} 个 / 曲线 ${a.curveCount} 条`, a.parmCount > 0);
  ok(`${m.id} 没有结构性毛病`, a.issues.length === 0, a.issues.join('；'));
  if (a.warnings.length) console.log(`   ${m.id} 已知局限：${a.warnings.join('；')}`);
}

/* ══════════ 三、能算出量 ══════════ */

console.log('\n══ 三、肾模型能算出量 ══');
const r = solve(KIDNEY);
ok('没有算不出来的变量', r.missing.length === 0, r.missing.join('、'));
ok('重吸收量 178.5 L/天', Math.abs(r.env['重吸收量'] - 178.5) < 1e-9);
ok('重吸收率 99.17%', Math.abs(r.env['重吸收率'] - 99.16667) < 0.001);
ok('每个肾单位每天处理 0.09 mL', Math.abs(r.env['每个肾单位每天处理'] - 0.09) < 1e-9);
ok('蛋白质通过率 0.375%', Math.abs(r.env['蛋白质_通过率'] - 0.375) < 1e-9);
ok('葡萄糖通过率 100%', Math.abs(r.env['葡萄糖_通过率'] - 100) < 1e-9);
ok('尿素浓缩 60 倍', Math.abs(r.env['尿素_浓缩倍数'] - 60) < 1e-9);
ok('无机盐浓缩 1.3889 倍', Math.abs(r.env['无机盐_浓缩倍数'] - 1.38889) < 0.001);

/* ══════════ 四、改输入能重算（「能算」的真正判据）══════════ */

console.log('\n══ 四、改一个输入，所有依赖它的量跟着变 ══');

const r2 = solve(KIDNEY, { 原尿量: 200 });
ok('原尿改成 200 L，重吸收量变 198.5', Math.abs(r2.env['重吸收量'] - 198.5) < 1e-9);
ok('重吸收率仍是 99.25%', Math.abs(r2.env['重吸收率'] - 99.25) < 1e-9);
ok('每个肾单位负荷跟着变到 0.1 mL', Math.abs(r2.env['每个肾单位每天处理'] - 0.1) < 1e-9);
ok('尿素滤出总量跟着变到 60 g', Math.abs(r2.env['尿素_滤出总量'] - 60) < 1e-9);

const r3 = solve(KIDNEY, { 尿液量: 2.0 });
ok('尿液改成 2 L，重吸收量降到 178', Math.abs(r3.env['重吸收量'] - 178) < 1e-9);
ok('重吸收率降到 98.89%', Math.abs(r3.env['重吸收率'] - 98.88889) < 0.001);

const r4 = solve(KIDNEY, { 肾单位总数: 1e6 });
ok('肾单位减半，每个的负荷翻倍', Math.abs(r4.env['每个肾单位每天处理'] - 0.18) < 1e-9);

/* 这几条是原来 kidney.mjs 答不了的：它把 180 和 1.5 写死在函数里，改不了 */
ok('原来的写法改不了输入，现在能改', r2.env['重吸收量'] !== r.env['重吸收量']);

/* ══════════ 五、算出来的和教材原话对得上 ══════════ */

console.log('\n══ 五、验算：算出来的要能对上教材陈述 ══');

const qs = answerTextbookQuestions();
ok('教材三道讨论题都给出了答案', qs.length === 3);
for (const q of qs) {
  ok(`「${q.q.slice(0, 12)}…」答案不是空的`, typeof q.a === 'string' && q.a.length > 40);
  ok(`「${q.q.slice(0, 12)}…」标了依据`, Array.isArray(q.basis) && q.basis.length > 0);
}
ok('讨论题① 点出了「选择性」', qs[0].a.includes('选择性'));
ok('讨论题② 点出了「重吸收」', qs[1].a.includes('重吸收'));
ok('讨论题② 分清了蛋白质和葡萄糖两种不同原因',
  qs[1].a.includes('蛋白质') && qs[1].a.includes('没滤过') && qs[1].a.includes('葡萄糖'));
ok('讨论题③ 给出的差值是 178.5 升', qs[2].a.includes('178.5'));

/* ══════════ 六、两种「尿液里没有」必须分开 ══════════ */

console.log('\n══ 六、同样是「尿液里没有」，原因完全不同 ══');

const pProt = pathwayOf({ name: '蛋白质', pass: '蛋白质_通过率', conc: '蛋白质_浓缩倍数' });
const pGlu = pathwayOf({ name: '葡萄糖', pass: '葡萄糖_通过率', conc: '葡萄糖_浓缩倍数' });
const pUrea = pathwayOf({ name: '尿素', pass: '尿素_通过率', conc: '尿素_浓缩倍数' });
const pSalt = pathwayOf({ name: '无机盐', pass: '无机盐_通过率', conc: '无机盐_浓缩倍数' });

ok('蛋白质走「压根没滤过」，卡在肾小球', pProt.kind === 'not-filtered' && pProt.at === '肾小球');
ok('葡萄糖走「滤过后全收回」，卡在肾小管', pGlu.kind === 'fully-reabsorbed' && pGlu.at === '肾小管');
ok('尿素走「滤过去了、浓度涨到 60 倍」', pUrea.kind === 'filtered' && Math.abs(pUrea.conc - 60) < 1e-9);
ok('无机盐也是「滤过去了」，浓度只涨到 1.39 倍', pSalt.kind === 'filtered' && Math.abs(pSalt.conc - 1.38889) < 0.001);
ok('机制只有三种（没滤过 / 全收回 / 滤过去了）', new Set([pProt.kind, pGlu.kind, pUrea.kind, pSalt.kind]).size === 3);
ok('但浓度变化差 43 倍——数字自己说话，不用我加标签',
  Math.abs(pUrea.conc / pSalt.conc - 43.2) < 0.2);

/* ══════════ 七、总量账：模型要自己发现数据对不上 ══════════ */

console.log('\n══ 七、自检：教材数据哪里对不上 ══');
const notes = selfAudit();
for (const n of notes) console.log(`   [${n.level}] ${n.text}`);

ok('蛋白质的差额被判为「没滤过」而不是「被重吸收」',
  notes.find(n => n.sub === '蛋白质').level === 'explained');
ok('尿素的差额被报疑（不是硬解释过去）',
  notes.find(n => n.sub === '尿素').level === 'doubt');
ok('葡萄糖总量守恒（滤过 180 g，排出 0 g，差额被重吸收）',
  Math.abs(r.env['葡萄糖_差额'] - (-180)) < 1e-9);

/* ══════════ 八、曲线：教材只给表不给公式 ══════════ */

console.log('\n══ 八、失水模型：两点之间插值 ══');

const w0 = solve(WATER, { 活动强度: 0 });
const w1 = solve(WATER, { 活动强度: 1 });
const w05 = solve(WATER, { 活动强度: 0.5 });

ok('休息：总失水 2200 mL', Math.abs(w0.env['总失水'] - 2200) < 1e-9);
ok('运动：总失水 3100 mL', Math.abs(w1.env['总失水'] - 3100) < 1e-9);
ok('半强度：插值到 2650 mL', Math.abs(w05.env['总失水'] - 2650) < 1e-9);
ok('休息时排尿占 81.8%', Math.abs(w0.env['排尿占比'] - 81.81818) < 0.001);
ok('运动时排尿只占 16.1%', Math.abs(w1.env['排尿占比'] - 16.12903) < 0.001);
ok('运动比休息多失 900 mL', Math.abs((w1.env['总失水'] - w0.env['总失水']) - 900) < 1e-9);

/* 曲线自审：两个点必须被标记出来 */
const wa = audit(WATER);
ok('两点曲线进的是 warnings 不是 issues（不是我的错，是数据的边界）',
  wa.warnings.some(i => i.includes('直线')) && !wa.issues.some(i => i.includes('直线')));

/* 边界：超出采样点范围不外推 */
ok('活动强度 -1 取端点值，不外推', interpCurve(WATER.curve.出汗, -1) === 100);
ok('活动强度 5 取端点值，不外推', interpCurve(WATER.curve.出汗, 5) === 2000);

/* ══════════ 九、缺口必须报出来，不许编 ══════════ */

console.log('\n══ 九、教材没给的必须报缺 ══');
ok('肾模型标了缺口', KIDNEY.gap && KIDNEY.gap.length >= 3);
ok('缺口里提到分子直径算不了', KIDNEY.gap.some(g => g.includes('分子')));
ok('缺口里提到肾小管没分段', KIDNEY.gap.some(g => g.includes('各段')));
ok('缺口里提到分泌作用没讲', KIDNEY.gap.some(g => g.includes('分泌')));
ok('失水模型标了缺口', WATER.gap && WATER.gap.length >= 1);
ok('失水缺口提到水平衡算不了', WATER.gap.some(g => g.includes('水平衡')));

/* ══════════ 十、输出人话 ══════════ */

console.log('\n══ 十、渲染出来的样子 ══');
console.log(render(r));

/* ══════════ 汇总 ══════════ */

console.log(`\n${'═'.repeat(52)}`);
console.log(`通过 ${pass} / ${pass + fail}`);
if (fail) { console.log('失败项：'); bad.forEach(b => console.log('  ✗ ' + b)); }
process.exit(fail ? 1 : 0);
