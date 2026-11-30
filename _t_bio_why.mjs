/**
 * _t_bio_why.mjs —— 「为什么」类问题：答案必须从义原组合出来
 *
 * 这一类原来是空的。「心脏为什么必须有瓣膜」被当成普通属性查询，
 * 答成「心脏的作用是血液循环的动力器官」——说了个事实，没答为什么。
 * 更糟的是看不出在猜：读着像答案，其实绕开了问题。
 *
 * 这一份测的就是：为什么类问题走的是不是义原这条路，
 * 以及走的时候有没有把「前提在不在场」说清楚。
 *
 * 「前提在场」是重点。L-valve 说「单向阀把往复的压力差变成单向流动」，
 * 这句话成立要有压差。心脏挂了 L-drive，所以心脏能答「为什么必须有瓣膜」；
 * 一个没挂 L-drive 的部件挂了 L-valve，就只能说「需要」，说不出「为什么」。
 * 这个区别必须能被测出来，否则「组合」只是把法则抄一遍。
 */

import { understand, explainWhy, explainWhyValue, PART_MAP } from './bio/understand.mjs';
import { LAW_MAP } from './bio/causal.mjs';
import { PARTS, ancestorsOf } from './bio/body.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('✓ ' + name); }
  else { fail++; fails.push(name + (detail ? '  (' + detail + ')' : '')); console.log('✗ ' + name + (detail ? '  (' + detail + ')' : '')); }
}
function sec(t) { console.log('\n═══ ' + t + ' ═══'); }

/* ══════════════════════════════════════════════════════════════════
   一、走的是义原这条路，不是查现成答案
   ══════════════════════════════════════════════════════════════════ */
sec('一、「为什么必须有 B」走义原解释');

const Q1 = '心脏为什么必须有瓣膜';
const r1 = understand(Q1);
ok('问「为什么」走 why 分支', r1.type === 'why', r1.type);
ok('答案不是「心脏的作用是……」这种绕开问题的答法',
  !/^心脏的作用是/.test(String(r1.ans || '')), String(r1.ans).slice(0, 40));
ok('答案引了瓣膜挂的义原（单向阀整流）',
  /单向阀|一个方向|倒流/.test(String(r1.ans)), String(r1.ans).slice(0, 60));

/* 答案里每条法则都必须真的在模型里，不能是编的 */
const cited = [...LAW_MAP.values()].filter(l => String(r1.ans || '').includes(l.form.slice(0, 8)));
ok('答案引的法则在法则层查得到', cited.length >= 1, cited.map(l => l.id).join('、'));

/* ══════════════════════════════════════════════════════════════════
   二、主宾不能颠倒
   ══════════════════════════════════════════════════════════════════ */
sec('二、问「A 为什么需要 B」，A 是主体');

const r2 = understand('心脏为什么需要动脉瓣');
ok('主体是心脏，不是动脉瓣',
  /^心脏/.test(String(r2.ans || '')) && !/^动脉瓣 必须有 心脏/.test(String(r2.ans || '')),
  String(r2.ans).slice(0, 30));

/* 这条的坑在 subjectOf：它的规则是「后面出现的是前面的下级，就以下级为准」。
   那适用于「左心室的壁有多厚」，但用在为什么类问题上就把主宾翻过来了。 */
const r2b = understand('心脏为什么需要房室瓣');
ok('换成房室瓣也不颠倒', /^心脏/.test(String(r2b.ans || '')), String(r2b.ans).slice(0, 30));

/* ══════════════════════════════════════════════════════════════════
   三、类别名按 kind 解析，不按属性名
   ══════════════════════════════════════════════════════════════════ */
sec('三、「瓣膜」这类类别名按 kind 解析');

/* 「瓣膜」不是任何部件名——模型里只有房室瓣和动脉瓣。
   但静脉有个属性就叫「瓣膜」，定位表会把它认成静脉，
   于是答成「心脏必须有静脉」，整个跑偏。 */
ok('「瓣膜」不被认成静脉', !/静脉/.test(String(r1.ans).slice(0, 20)), String(r1.ans).slice(0, 20));

const valveParts = PARTS.filter(p => p.kind === '瓣膜').map(p => p.name);
ok('模型里 kind=瓣膜 的成员是房室瓣和动脉瓣',
  valveParts.length === 2 && valveParts.includes('房室瓣') && valveParts.includes('动脉瓣'),
  valveParts.join('、'));

/* 类别名必须和主体沾边。kind「细胞」只有一个成员（神经元），
   跟红细胞毫无关系，不能因为问题里有「细胞」就拉进来。 */
const r3 = understand('红细胞为什么数量多');
ok('「红细胞为什么数量多」不被当成问「细胞」',
  !/必须有 细胞/.test(String(r3.ans || '')), String(r3.ans).slice(0, 40));

/* ══════════════════════════════════════════════════════════════════
   四、前提在场要说出来 —— 这一节是重点
   ══════════════════════════════════════════════════════════════════ */
sec('四、前提在不在场，必须显式说出来');

const valveLaw = LAW_MAP.get('L-valve');
ok('L-valve 标了 needs', Array.isArray(valveLaw.needs) && valveLaw.needs.length > 0,
  JSON.stringify(valveLaw.needs));
ok('L-valve 的前提是 L-drive（压差驱动）',
  valveLaw.needs.includes('L-drive'), JSON.stringify(valveLaw.needs));

const heart = PART_MAP.get('body:心脏');
ok('心脏挂了 L-drive，所以它答得出「为什么」',
  heart.sememes.includes('L-drive'), heart.sememes.join(','));

/* 前提在场时，答案必须把这一步说出来。不说，
   就只是把法则抄了一遍，读者看不出「组合」发生在哪。 */
ok('前提在场时答案明确写出「前提是在场的」',
  /前提.*在场/.test(String(r1.ans)), String(r1.ans).slice(-60));

/* 反过来：前提不在场时不许硬说「为什么」。
   造一个假部件试——只挂 L-valve，不挂 L-drive。 */
const fake = { id: 'fake:valve', name: '假瓣膜', sememes: ['L-valve'] };
const rw = explainWhy({ id: 'fake:x', name: '假腔', sememes: [] }, fake);
ok('前提不在场时，答案只能停在「需要」，说不出「为什么」',
  rw && !/前提是在场的/.test(String(rw.ans)), rw ? String(rw.ans).slice(-50) : 'null');
ok('前提不在场时，chain 里明确标注了「不在场」',
  rw && rw.chain.some(c => /不在场/.test(c)), rw ? rw.chain.join(' | ') : 'null');

/* ══════════════════════════════════════════════════════════════════
   五、属性值类：问的是尺寸为什么取这个值
   ══════════════════════════════════════════════════════════════════ */
sec('五、「A 为什么这么薄 / 这么长」——属性值的原因');

const r5 = understand('肺泡为什么必须很薄');
ok('肺泡薄走 why', r5.type === 'why', r5.type);
ok('答案是「扩散时间与距离成正比」（L-dist）',
  /扩散/.test(String(r5.ans)) && /距离/.test(String(r5.ans)), String(r5.ans).slice(0, 50));
ok('肺泡确实挂了 L-dist',
  PART_MAP.get('body:肺泡').sememes.includes('L-dist'),
  PART_MAP.get('body:肺泡').sememes.join(','));

const r6 = understand('小肠为什么有很多皱褶');
ok('小肠皱褶走 why', r6.type === 'why', r6.type);
ok('答案是「交换量与接触面积成正比」（L-area）',
  /面积/.test(String(r6.ans)), String(r6.ans).slice(0, 50));

/* 「长」不能只给一条法则。管道长是阻力（L-tube），
   肠道长是停留时间和面积（L-flow / L-area）。
   给单条会在肠道上答成「阻力与长度成正比」，那跟吸收没关系。 */
const r7 = understand('大肠为什么这么长');
ok('大肠长走 L-tube（管道阻力）', /阻力/.test(String(r7.ans)), String(r7.ans).slice(0, 50));
const r8 = understand('小肠为什么这么长');
ok('小肠长不走 L-tube，走停留时间或面积',
  !/阻力/.test(String(r8.ans)) && /停留|面积/.test(String(r8.ans)), String(r8.ans).slice(0, 50));

/* 泛词不能单独用：「多」「大」不配形态词就不是在问面积 */
const r9 = understand('红细胞为什么数量多');
ok('「数量多」不配形态词，不走面积这条路',
  !/接触面积/.test(String(r9.ans || '')), String(r9.ans).slice(0, 40));

/* ══════════════════════════════════════════════════════════════════
   六、不许自解释
   ══════════════════════════════════════════════════════════════════ */
sec('六、主体和解释对象不能是同一个');

const r10 = explainWhy({ id: 'body:神经', name: '神经', sememes: ['L-route'] },
  { id: 'body:神经', name: '神经', sememes: ['L-route'] });
ok('自己解释自己直接返回 null', r10 === null, JSON.stringify(r10));

const r11 = understand('神经为什么是一束');
ok('「神经为什么是一束」不会答成「神经必须有神经」',
  !/神经 必须有 神经/.test(String(r11.ans || '')), String(r11.ans).slice(0, 30));

/* ══════════════════════════════════════════════════════════════════
   七、报缺不硬编
   ══════════════════════════════════════════════════════════════════ */
sec('七、说不清就报缺，不许拿一个像答案的东西顶上');

const r12 = explainWhyValue({ id: 'body:红细胞', name: '红细胞', sememes: ['L-count'] }, '红细胞为什么这么薄');
ok('红细胞没挂 L-dist，问「为什么薄」报缺不硬编',
  r12 && r12.ans === null && r12.gap, r12 ? String(r12.ans) : 'null');

/* 报缺时不能截胡后续分支。红细胞没挂 L-dist，
   但「数量多」这个问题用属性法则答得很好——
   拿一个 ans:null 把它截住，等于把能答的问题变成答不上。 */
ok('报缺时后续分支还能接上', String(r9.ans || '').length > 0, String(r9.ans).slice(0, 30));

/* ══════════════════════════════════════════════════════════════════
   八、不能因为加了为什么分支，把别的分支挤掉
   ══════════════════════════════════════════════════════════════════ */
sec('八、别的分支不能被挤掉');

const keep = [
  ['心脏的位置在哪', 'prop'],
  ['大肠有多长', 'prop'],
  ['心脏像水泵', 'analogy'],
  ['肺像气球吗', 'analogy'],
  ['像这样的结构有什么特点', 'prop'],
  ['物像落在视网膜前方是什么意思', null],
];
for (const [q, want] of keep) {
  const r = understand(q);
  const bad = want ? r.type !== want : r.type === 'analogy';
  ok(`不误抢：${q}`, !bad, r.type);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
if (fail) { console.log('\n失败项：'); fails.forEach(f => console.log('  - ' + f)); process.exit(1); }
