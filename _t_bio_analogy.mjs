/**
 * _t_bio_analogy.mjs —— 「像」这一层：同构猜测
 *
 * 这一层原来只有一张 5 条的硬编码表，查不到就回「模型里没有记录」。
 * 问题不在条数少，在性质错了：查表是「已经有人猜过了，抄给你」，
 * 而主人要的是「同构猜测联系启动」——当场把对应关系建起来，
 * 并明确标出哪些是猜的、哪些还没答。
 *
 * 所以这里测两类东西：
 *   ① 查得到时，表里的对应关系、能迁移、不能迁移，是不是都说清了；
 *   ② 查不到时，现场建的这张表，是不是真的能填——每条槽位都得是一句
 *      具体到能回答的问题，而不是「请分析它们像不像」。
 *
 * 另有一类专门的坑要守：「物像」「成像」「实像」「虚像」里的「像」
 * 不是类比，是名词。不排除的话，「物像落在视网膜前方」会被当成
 * 「视网膜像落在视网膜前方」，然后瞎截一段词去建表。
 */

import {
  PART_MAP, PARTS, childrenOf,
} from './bio/body.mjs';
import { LAW_MAP } from './bio/causal.mjs';
import { understand, explainAnalogy, ANALOGY } from './bio/understand.mjs';
import { guessIsomorphism, renderGuess, isoScore, sememeSlots } from './bio/analogy.mjs';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('✓', name); }
  else { fail++; console.log('✗', name, extra ? ` (${extra})` : ''); }
};

console.log('\n═══ 一、类比表自身要立得住 ═══\n');

/* 一条类比如果没有 break，就等于说「B 上什么都成立」——
   这是类比陷阱最典型的形态。所以 break 必须非空。 */
const noBreak = ANALOGY.filter(x => !Array.isArray(x.break) || x.break.length === 0);
ok('每条类比都写了「不能迁移什么」', noBreak.length === 0, noBreak.map(x => x.id).join('、'));

const noKeep = ANALOGY.filter(x => !Array.isArray(x.keep) || x.keep.length === 0);
ok('每条类比都写了「能迁移什么」', noKeep.length === 0, noKeep.map(x => x.id).join('、'));

const noMap = ANALOGY.filter(x => !Array.isArray(x.map) || x.map.length === 0);
ok('每条类比都有部件对应表', noMap.length === 0, noMap.map(x => x.id).join('、'));

const noVerdict = ANALOGY.filter(x => !x.verdict || x.verdict.length < 10);
ok('每条类比都有结论（≥10 字）', noVerdict.length === 0, noVerdict.map(x => x.id).join('、'));

/* a 必须真实存在。map 里以 body: 开头的 id 也必须真实存在——
   这是坑型 F（引用了不存在的 id，静默失效）在类比表上的变体。 */
const badA = ANALOGY.filter(x => !PART_MAP.has(x.a));
ok('每条类比的 A 都是模型里真实存在的部件', badA.length === 0, badA.map(x => x.a).join('、'));

const badMapIds = [];
for (const x of ANALOGY) {
  for (const [left] of x.map) {
    for (const id of left.split('|')) {
      if (id.startsWith('body:') && !PART_MAP.has(id)) badMapIds.push(`${x.id}:${id}`);
    }
  }
}
ok('对应表里点名的 body: 部件都真实存在', badMapIds.length === 0, badMapIds.join('、'));

/* 一条类比至少要 2 组对应——只有 1 组的「类比」其实只是「某处相似」，
   撑不起「结构同构」这个说法。 */
const thin = ANALOGY.filter(x => x.map.length < 2);
ok('每条类比至少 2 组对应关系', thin.length === 0, thin.map(x => `${x.id}(${x.map.length}组)`).join('、'));

console.log('\n═══ 二、查得到时，答得出来 ═══\n');

const heart = PART_MAP.get('body:心脏');
const r1 = explainAnalogy(heart, '水泵');
ok('心脏↔水泵：命中现成表', !!r1 && r1.chain.some(c => c.includes('ana:heart-pump')), r1?.chain?.join('|'));
ok('心脏↔水泵：答出了「单向阀必不可少」', !!r1 && r1.ans.includes('单向阀'), r1?.ans?.slice(0, 60));
ok('心脏↔水泵：答出了「功率恒定不能迁移」', !!r1 && r1.ans.includes('功率恒定'), r1?.ans?.slice(-60));

const joint = PART_MAP.get('body:关节');
const r2 = explainAnalogy(joint, '门轴');
ok('关节↔门轴：命中现成表', !!r2 && r2.chain.some(c => c.includes('ana:joint-door')), r2?.chain?.join('|'));
ok('关节↔门轴：答出了「转轴坏了整个动作失效」', !!r2 && r2.ans.includes('转轴'), r2?.ans?.slice(0, 60));
ok('关节↔门轴：答出了「门的动力在系统外」这个断点', !!r2 && r2.ans.includes('动力'), r2?.ans?.slice(-80));

/* 教材原问法：「如果用房间的门来打比方，它相当于门上的什么结构？」
   截出来是「门上的什么结构」，不带疑问词清洗就比不上「门轴」。 */
const r3 = understand('关节相当于门上的什么结构');
ok('教材原问法能命中（疑问词要被洗掉）', r3.type === 'analogy' && String(r3.ans).includes('门轴'), `${r3.type} / ${String(r3.ans).slice(0, 50)}`);

console.log('\n═══ 三、查不到时，当场建表 ═══\n');

const g = guessIsomorphism('body:心脏', '水泵');
ok('现场建表能建出来', !!g, 'null');
ok('现场建表的槽位不为空', g && g.slots.length > 0, String(g?.slots?.length));
ok('每个槽位都有具体问题（不是「请分析」）',
  g.slots.every(s => s.ask && s.ask.includes('水泵')), g.slots.map(s => s.ask).join('|').slice(0, 80));
ok('每个槽位都标了「这边谁承担」',
  g.slots.every(s => s.holders.length > 0), '有空槽位');
/* 最要紧的一条：不许自己把答案填上。
   填上就等于用「一般来说应该也有吧」冒充同构。 */
ok('槽位答案一律留空（不许替 B 猜）',
  g.slots.every(s => s.answer === null), g.slots.filter(s => s.answer !== null).map(s => s.sememe).join('、'));
ok('结论明确说「还不能说像」', g.verdict.includes('还不能说'), g.verdict.slice(0, 40));
ok('结论给出了填表方法', !!g.howTo && g.howTo.length > 10, g.howTo);

/* 关系边也要建。L-sim 要求「关系在对应下保持不变」，
   只对部件不对关系，等于只做了一半。 */
ok('内部关系边也建了', Array.isArray(g.edges), String(g.edges));
ok('每条关系边都有具体问题',
  g.edges.every(e => e.ask && e.ask.includes('水泵')), g.edges.map(e => e.ask).join('|').slice(0, 80));
ok('关系边的答案也留空', g.edges.every(e => e.answer === null), '有边被填了');

const txt = renderGuess(g);
ok('渲染出来带标题', txt.includes('同构猜测'), txt.slice(0, 30));
ok('渲染出来带了「待答」', txt.includes('待答'), '缺待答标记');
ok('渲染出来不假装有结论', !txt.includes('综上所述'), '出现了「综上所述」');

console.log('\n═══ 四、专有件要单独标出来 ═══\n');

/* 只被一个下级承担的义原 = 专有件。
   专有件在 B 上找不到对应物时，依赖它的结论不能迁移——这是判断
   「这个类比能走多远」的关键，不能混在一堆槽位里不区分。 */
const gk = guessIsomorphism('body:肾脏', '筛子');
ok('肾脏↔筛子：建出表', !!gk, 'null');
const spec = gk.slots.filter(s => s.specific);
ok('专有件被单独标记了', Array.isArray(gk.specifics), '没有 specifics 字段');
ok('专有件数量与槽位标记一致', spec.length === gk.specifics.length, `${spec.length} vs ${gk.specifics.length}`);

console.log('\n═══ 五、两边都在模型里时，义原可对撞 ═══\n');

const sc = isoScore('body:心脏', 'body:血管');
ok('义原重合度能算出来', !!sc && typeof sc.score === 'number', String(sc?.score));
ok('重合度在 0~1 之间', sc.score >= 0 && sc.score <= 1, String(sc.score));
ok('给了「只在 A 出现」的清单', Array.isArray(sc.onlyA), '缺 onlyA');
ok('只在 A 出现的义原被标成「不能迁移」',
  sc.cannotMigrate.length === sc.onlyA.length, `${sc.cannotMigrate.length} vs ${sc.onlyA.length}`);

console.log('\n═══ 六、义原槽位：下探一层，不多不少 ═══\n');

const ks = sememeSlots('body:肾脏');
ok('肾脏的槽位包含肾单位的义原（下探一层）',
  ks.some(s => s.sememe === 'L-filter'), ks.map(s => s.sememe).join(','));
ok('肾脏的槽位里，L-filter 由肾单位承担（不是肾脏自己）',
  ks.find(s => s.sememe === 'L-filter')?.holders.some(h => h.name === '肾单位'),
  JSON.stringify(ks.find(s => s.sememe === 'L-filter')?.holders));
ok('槽位里的承担者都是真实存在的部件',
  ks.every(s => s.holders.every(h => PART_MAP.has(h.id))), '有不存在的承担者');

console.log('\n═══ 七、「像」不许把光学名词当类比 ═══\n');

/* 这四个词都含「像」，但都不是类比。它们是光学名词。 */
const OPTICAL = [
  '物像落在视网膜前方是什么意思',
  '眼睛成像是怎么成像的',
  '实像和虚像有什么区别',
  '图像是怎么形成的',
];
for (const q of OPTICAL) {
  const r = understand(q);
  ok(`不误判成类比：${q}`, r.type !== 'analogy', r.type);
}

/* 反过来，真类比不能因为排除太狠被误杀 */
const REAL_ANA = ['关节像门轴吗', '心脏像水泵', '肺泡像气球'];
for (const q of REAL_ANA) {
  const r = understand(q);
  ok(`真类比没被误杀：${q}`, r.type === 'analogy', r.type);
}

console.log('\n═══ 八、每条类比都要引 L-sim ═══\n');

const law = LAW_MAP.get('L-sim');
ok('L-sim 存在', !!law, 'null');
ok('L-sim 讲的是「结构对应」', !!law && law.form.includes('结构对应'), law?.form?.slice(0, 40));
ok('L-sim 说了「关系要保持不变」', !!law && law.form.includes('保持不变'), law?.form?.slice(0, 60));

const r4 = explainAnalogy(heart, '水泵');
ok('答类比时显式引用了 L-sim', r4.chain.some(c => c.includes('L-sim')), r4.chain.join('|'));

const g2 = guessIsomorphism('body:肺', '气球');
const r5 = understand('肺像气球吗');
ok('现场建表时也引用了 L-sim', r5.chain.some(c => c.includes('L-sim')), r5.chain.join('|'));

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══\n`);
process.exit(fail ? 1 : 0);
