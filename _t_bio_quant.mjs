/**
 * _t_bio_quant.mjs —— 可算链（现在全部挂在 model 结构上）
 *
 * 测的不是「知不知道」，是三件事：
 *   一、每条链能不能算出量
 *   二、算出来的能不能和教材原话对上
 *   三、问哪种物质就答哪种，不念整张表
 *
 * 相比上一版，多测两样：
 *   四、参数改了能不能重算（老版本把 180 和 1.5 写死在函数里，改不了）
 *   五、每个参数是不是都有出处（老版本的参数只有 name/value，没有 src）
 */

import { CHAINS, runChain, audit, getChain, COVERAGE } from './bio/registry.mjs';
import { understand } from './bio/understand.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}

/* ══════════ 一、每条链能不能算出量 ══════════ */

console.log('══ 一、每条链能不能算出量 ══');
for (const c of CHAINS) {
  const r = runChain(c.id, '');
  ok(`${c.id} 有计算结果`, r.results.length > 0);
  ok(`${c.id} 有推导步骤`, r.steps.length > 0);
  ok(`${c.id} 有答案`, typeof r.answer === 'string' && r.answer.length > 30);
  const badNum = r.results.filter(x => x.value !== undefined && x.value !== null && !Number.isFinite(x.value));
  ok(`${c.id} 数值要么有限要么明确不适用`, badNum.length === 0);
}

/* ══════════ 二、验算：算出来的值要能对上教材的陈述 ══════════ */

console.log('\n══ 二、验算：算出来的值要能对上教材原话 ══');

const circ = runChain('q:circulation');
ok('哈维实验：每小时输出 245.4 千克', Math.abs(circ.results[1].value - 245.376) < 0.01);
ok('哈维实验：倍数落在「体重的三四倍」区间 → 验证通过', circ.verified === true);

const urine = runChain('q:urine-conc');
ok('重吸收率 99.17%', Math.abs(urine.results[1].value - 99.16667) < 0.001);
ok('重吸收率验证通过', urine.verified === true);

const gut = runChain('q:gut-area');
ok('小肠面积放大 405 倍', Math.abs(gut.results[2].value - 405) < 1);
ok('放大倍数验证通过', gut.verified === true);

const fluid = runChain('q:gut-fluid');
ok('消化道日进液量 8200 毫升', fluid.results[1].value === 8200);
ok('消化液是饮水的 5.83 倍', Math.abs(fluid.results[2].value - 5.8333) < 0.001);

const comp = runChain('q:urine-comp');
ok('成分链验证通过（葡萄糖全收回 + 蛋白质不滤过）', comp.verified === true);

/* ══════════ 三、缺数据要报缺，不许编 ══════════ */

console.log('\n══ 三、缺数据要报缺，不许编 ══');
ok('消化道重吸收率标了缺口', !!fluid.gap && fluid.gap.includes('粪便'));
for (const c of CHAINS) {
  const r = runChain(c.id, '');
  ok(`${c.id} 报出了模型缺口`, typeof r.gap === 'string' && r.gap.length > 10);
}

/* ══════════ 四、问哪种物质就答哪种（不念整张表）══════════ */

console.log('\n══ 四、问哪种物质就答哪种 ══');
const cases = [
  ['为什么尿液里没有葡萄糖？', '葡萄糖', ['蛋白质', '无机盐']],
  ['为什么尿液里没有蛋白质？', '蛋白质', ['葡萄糖', '尿素']],
  ['为什么尿液里尿素浓度那么高？', '尿素', ['葡萄糖', '蛋白质']],
];
for (const [q, must, mustNot] of cases) {
  const r = understand(q);
  const a = String(r.ans || '');
  ok(`「${q}」答到了${must}`, a.includes(must));
  ok(`「${q}」没跑题去讲别的物质`, mustNot.every(x => !a.includes(x)));
}

/* ══════════ 五、量和成分要分得开 ══════════ */

console.log('\n══ 五、量和成分要分得开 ══');
ok('问量走 q:urine-conc', understand('原尿180升，尿液只有1.5升，少掉的去哪了？').chainId === 'q:urine-conc');
ok('问物质走 q:urine-comp', understand('为什么尿液里没有葡萄糖，原尿里有？').chainId === 'q:urine-comp');
ok('问循环走 q:circulation', understand('血液为什么要在体内不停地循环流动？').chainId === 'q:circulation');
ok('问小肠面积走 q:gut-area', understand('小肠只有五六米，怎么吸收得过来？面积够吗').chainId === 'q:gut-area');
ok('问消化液走 q:gut-fluid', understand('一天只喝1.2升水，肠道里怎么会有那么多液体？').chainId === 'q:gut-fluid');

/* ══════════ 六、不许用拍的档位算差值 ══════════ */

console.log('\n══ 六、不许用拍的档位算差值 ══');
const r3 = understand('为什么左心室的壁比右心室厚？');
ok('壁厚只有序关系，不给假差值', !/差 -?\d/.test(String(r3.ans)));
ok('明确说明教材未给数值', (r3.chain || []).some(c => /教材.*(未给数值|只给定性描述)/.test(c)));

/* ══════════ 七、参数改了能重算（老版本做不到）══════════ */

console.log('\n══ 七、参数改了能重算 ══');
const c = getChain('q:urine-conc');
const { solve } = await import('./bio/model.mjs');
const r200 = solve(c.model, { 原尿量: 200 });
ok('原尿改 200 升 → 重吸收量变 198.5', Math.abs(r200.env.重吸收量 - 198.5) < 1e-9);
ok('重吸收率跟着变到 99.25%', Math.abs(r200.env.重吸收率 - 99.25) < 1e-9);
ok('每个肾单位负荷跟着变', Math.abs(r200.env.每个肾单位每天处理 - 0.1) < 1e-9);

const c2 = getChain('q:circulation');
const rFast = solve(c2.model, { 心率: 100 });
ok('心率改 100 → 每分输出 5.68 升', Math.abs(rFast.env.每分输出_L - 5.68) < 1e-9);
ok('体重倍数跟着升到 4.87', Math.abs(rFast.env.体重倍数 - 4.8686) < 0.001);

/* ══════════ 八、每个参数都有出处 ══════════ */

console.log('\n══ 八、每个参数都有出处，不许拍 ══');
let noSrc = [];
let assumedList = [];
for (const c of CHAINS) {
  for (const [k, p] of Object.entries(c.model.parm)) {
    if (!p.src && !p.assumed) noSrc.push(`${c.model.id}.${k}`);
    if (p.assumed) assumedList.push(`${c.model.id}.${k}`);
    if (typeof p.val !== 'number') noSrc.push(`${c.model.id}.${k}(无数值)`);
  }
}
ok('所有参数都有出处或标了假设', noSrc.length === 0, noSrc.join('、'));
ok('假设值被单独列出，不混进教材数据', assumedList.length > 0);
console.log(`   假设值（非教材数据）：${assumedList.join('、')}`);

/* ══════════ 九、教材值 vs 现代值并存 ══════════ */

console.log('\n══ 九、教材值和现代值要能并存，差距要报 ══');
ok('循环链报了两套数据', circ.extra && circ.extra.textbook && circ.extra.modern);
ok('教材每分输出 4.09 升', Math.abs(circ.extra.textbook.cardiacOutput_L - 4.0896) < 1e-9);
ok('现代每分输出 5.6 升', Math.abs(circ.extra.modern.cardiacOutput_L - 5.6) < 1e-9);
ok('差距算出来了（-27%）', Math.abs(circ.extra.gapPct.cardiacOutput + 27) < 1);
ok('答案里说明了差距来源', String(circ.answer).includes('哈维'));

/* ══════════ 十、覆盖范围自述 ══════════ */

console.log('\n══ 十、覆盖范围要说清楚 ══');
/* 能算的几个系统：泌尿、循环、消化、神经、眼。
   数量不写死——写死了每加一条链都要回来改测试，改的时候顺手把数改了，
   等于没测。改成两条更硬的：
     a) 至少四个系统能算（低于这个数说明可算范围萎缩了，得查）
     b) COVERAGE 里列的每条链都真实存在于 CHAINS（不悬空）
   后者才是真守门：写了个链 id 但链没建，读表的人会以为能算。 */
ok('COVERAGE 列了能算的', COVERAGE.computable.length >= 4,
  COVERAGE.computable.map(x => x.system).join('、'));
ok('COVERAGE 列的每条链都真实存在',
  COVERAGE.computable.every(c => c.chains.every(id => CHAINS.some(x => x.id === id))),
  COVERAGE.computable.flatMap(c => c.chains).filter(id => !CHAINS.some(x => x.id === id)).join('、'));
ok('每条链都在 COVERAGE 里被登记过（不许有黑户链）',
  CHAINS.every(c => COVERAGE.computable.some(g => g.chains.includes(c.id))),
  CHAINS.filter(c => !COVERAGE.computable.some(g => g.chains.includes(c.id))).map(c => c.id).join('、'));
ok('COVERAGE 列了算不了的', COVERAGE.notComputable.length >= 4);
ok('算不了的每条都写了原因', COVERAGE.notComputable.every(x => x.why && x.why.length > 5));

/* 链数量不写死——写死了每加一条链就得改一次测试，
   改的时候顺手把数改了，等于没测。改成跟 CHAINS 对齐，
   测的是「每条链都验上了」这件事本身。 */
const auditAll = audit();
ok('全部链验算通过', auditAll.length === CHAINS.length && auditAll.every(x => x.ok === true),
  auditAll.filter(x => !x.ok).map(x => x.id).join('、'));

/* ══════════ 汇总 ══════════ */

console.log(`\n${'═'.repeat(52)}`);
console.log(`通过 ${pass} / ${pass + fail}`);
if (fail) { console.log('失败项：'); bad.forEach(b => console.log('  ✗ ' + b)); }
process.exit(fail ? 1 : 0);
