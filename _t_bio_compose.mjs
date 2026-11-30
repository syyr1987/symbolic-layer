/**
 * _t_bio_compose.mjs —— 「每一个词都要有义原，看能不能组合起来」
 *
 * 这句话的后半句最容易做歪：如果理解成「用义原拼一段通顺的话」，
 * 那必然要套模板，拼出来的东西读着像人话、什么也没说。
 * 那就是「以组合起来为目的」。
 *
 * 这里测的是组合能力，不是组合表演。判据只有一条：
 *   部件挂的每条法则，它成立所需的前提，在这个部件的上下文里在不在场。
 *
 * 举个具体的：L-valve 说「单向阀把往复的压力差变成单向流动」。
 * 这句话里含着一个前提——得有压差。心脏原来挂 L-valve 却没挂任何
 * 跟压差有关的义原，它就只能说出「心脏有瓣膜」这个事实，
 * 说不出「心脏为什么必须有瓣膜」。这个缺口是自动查出来的，
 * 不是翻书翻出来的。
 *
 * 顺带还抓出三处义原挂错：
 *   · 大肠挂 L-reabsorb —— 大肠不滤过，谈不上重吸收
 *   · 尿液挂 L-reabsorb —— 尿液是产物，不是过程
 *   · 尿液挂 L-count —— 尿液不是结构，谈不上「个数与总量成正比」
 */

import { PART_MAP, PARTS, childrenOf, ancestorsOf } from './bio/body.mjs';
import { LAWS, LAW_MAP } from './bio/causal.mjs';
import { composeGaps, composeGapsAll, canCompose, sememeSet } from './bio/compose.mjs';
import { understand } from './bio/understand.mjs';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('✓', name); }
  else { fail++; console.log('✗', name, extra ? ` (${extra})` : ''); }
};

console.log('\n═══ 一、needs 表自身要立得住 ═══\n');

/* needs 指向的义原必须真实存在。指向一个不存在的 id，
   等于这条依赖永远不会被检查到——静默失效，和悬空义原同一个病。 */
const ghostNeeds = [];
for (const l of LAWS) {
  for (const n of l.needs || []) {
    if (!LAW_MAP.has(n)) ghostNeeds.push(`${l.id}→${n}`);
  }
}
ok('每条 needs 指向的义原都真实存在', ghostNeeds.length === 0, ghostNeeds.join('、'));

const selfNeeds = LAWS.filter(l => (l.needs || []).includes(l.id));
ok('needs 不能指向自己', selfNeeds.length === 0, selfNeeds.map(l => l.id).join('、'));

/* needs 不许成环：A 需要 B、B 需要 A，等于两条都永远不成立。 */
const cyc = [];
for (const l of LAWS) {
  for (const n of l.needs || []) {
    const back = LAW_MAP.get(n);
    if (back && (back.needs || []).includes(l.id)) cyc.push(`${l.id}↔${n}`);
  }
}
ok('needs 不成环', cyc.length === 0, cyc.join('、'));

const withNeeds = LAWS.filter(l => (l.needs || []).length);
ok('needs 只标在少数几条上（不是每条都硬编一个前置）',
  withNeeds.length > 0 && withNeeds.length < LAWS.length / 3,
  `${withNeeds.length}/${LAWS.length}`);

console.log('\n═══ 二、全模型依赖闭合 ═══\n');

const all = composeGapsAll();
ok('全模型没有依赖缺口', all.length === 0,
  all.map(g => `${g.part}:${g.has}缺${g.missing}`).join('、'));

/* 抽查几个关键的：这几个原来都有缺口或错配 */
const KEY = ['body:心脏', 'body:动脉', 'body:静脉', 'body:房室瓣', 'body:大肠', 'body:肾单位'];
for (const id of KEY) {
  const r = canCompose(id);
  ok(`${PART_MAP.get(id)?.name} 能组合（依赖闭合）`, r && r.closed === true,
    r ? r.note.slice(0, 60) : 'null');
}

console.log('\n═══ 三、借来的前提要报出来，不能悄悄算闭合 ═══\n');

/* 房室瓣不自己造压差，它在有压差的心脏里工作。
   要求它自己挂 L-drive 是不对的——那是把常识判成数据缺口。
   但借来的必须标出来，否则「心脏缺 L-drive」这种真缺口就查不出了。 */
const mv = canCompose('body:房室瓣');
ok('房室瓣依赖闭合', mv.closed === true, mv.note.slice(0, 50));
ok('房室瓣的 L-drive 标成「从心脏借的」',
  mv.borrowed.some(b => b.need === 'L-drive' && b.from === '心脏'),
  JSON.stringify(mv.borrowed));
ok('借来的前提在说明里被点出来', mv.note.includes('借'), mv.note.slice(0, 80));

/* 反过来：心脏自己必须挂 L-drive，不能也靠别人借 */
ok('心脏自己挂了 L-drive（不是借来的）',
  (PART_MAP.get('body:心脏').sememes || []).includes('L-drive'),
  (PART_MAP.get('body:心脏').sememes || []).join(','));
ok('心脏的 L-drive 不是借的',
  !canCompose('body:心脏').borrowed.some(b => b.need === 'L-drive'),
  JSON.stringify(canCompose('body:心脏').borrowed));

console.log('\n═══ 四、检查器真的能抓错（不是空转） ═══\n');

/* 这一段是整份测试的重点。一个永远返回「通过」的检查器，
   和没有检查器是一样的。所以要证明它抓得住三类错：

   a) 挂了结论、缺前提     —— 心脏挂 L-valve 缺 L-drive
   b) 前提在祖先那里       —— 房室瓣（这种情况不该报缺口）
   c) 义原归错了门         —— 大肠挂 L-reabsorb

   a 和 c 现在已经修好了，没法直接在真模型上复现。
   所以这里用「反证」：把修好的东西改回去，看检查器报不报。 */

/* a) 模拟：把心脏的 L-drive 摘掉，检查器必须报缺口 */
const heartSem = PART_MAP.get('body:心脏').sememes;
const idx = heartSem.indexOf('L-drive');
ok('心脏原来确实挂了 L-drive（下面要临时摘掉）', idx >= 0, heartSem.join(','));
heartSem.splice(idx, 1);
const g1 = composeGaps('body:心脏');
ok('摘掉 L-drive 后，检查器报出「L-valve 缺 L-drive」',
  g1.some(g => g.has === 'L-valve' && g.missing === 'L-drive'),
  g1.map(g => `${g.has}缺${g.missing}`).join('、'));
heartSem.splice(idx, 0, 'L-drive');   // 放回去
ok('放回 L-drive 后，缺口消失', composeGaps('body:心脏').length === 0,
  composeGaps('body:心脏').map(g => g.missing).join('、'));

/* c) 模拟：把大肠的 L-exchange 换回 L-reabsorb，检查器必须报「缺 L-filter」 */
const gutSem = PART_MAP.get('body:大肠').sememes;
const ex = gutSem.indexOf('L-exchange');
ok('大肠现在挂的是 L-exchange（不是 L-reabsorb）', ex >= 0 && !gutSem.includes('L-reabsorb'), gutSem.join(','));
gutSem[ex] = 'L-reabsorb';
const g2 = composeGaps('body:大肠');
ok('换回 L-reabsorb 后，检查器报出「缺 L-filter」',
  g2.some(g => g.has === 'L-reabsorb' && g.missing === 'L-filter'),
  g2.map(g => `${g.has}缺${g.missing}`).join('、'));
gutSem[ex] = 'L-exchange';   // 换回来
ok('换回 L-exchange 后，缺口消失', composeGaps('body:大肠').length === 0,
  composeGaps('body:大肠').map(g => g.missing).join('、'));

console.log('\n═══ 五、L-drive：循环系统缺的那一条 ═══\n');

const drive = LAW_MAP.get('L-drive');
ok('L-drive 存在', !!drive, 'null');
ok('L-drive 讲的是压差驱动', !!drive && drive.form.includes('压力差'), drive?.form?.slice(0, 40));
ok('L-drive 说了「压差消失则流动停止」', !!drive && drive.form.includes('停止'), drive?.form?.slice(0, 60));
ok('L-drive 的可证伪处写出来了', !!drive && drive.why.includes('可证伪'), drive?.why?.slice(-40));

/* 循环系统的每个部件都该挂上它——「血为什么会流」这个问题，
   在心脏、动脉、静脉、主动脉、肺动脉、肺静脉上答案都是同一条。 */
const CIRC = ['body:心脏', 'body:血管', 'body:动脉', 'body:静脉',
  'body:主动脉', 'body:肺动脉', 'body:肺静脉'];
const noDrive = CIRC.filter(id => !(PART_MAP.get(id)?.sememes || []).includes('L-drive'));
ok('循环系统每个部件都挂了 L-drive', noDrive.length === 0, noDrive.join('、'));

/* L-valve 的前提必须是 L-drive，不能是 L-pressure。
   L-pressure 讲的是「承压管道的壁厚」，不是压差本身——
   这两条混了，就等于用「管子够厚」解释「为什么需要单向阀」。 */
ok('L-valve 的前提是 L-drive', (LAW_MAP.get('L-valve').needs || []).includes('L-drive'),
  (LAW_MAP.get('L-valve').needs || []).join(','));
ok('L-valve 的前提不是 L-pressure（那是讲壁厚的）',
  !(LAW_MAP.get('L-valve').needs || []).includes('L-pressure'),
  (LAW_MAP.get('L-valve').needs || []).join(','));

console.log('\n═══ 六、三处义原错配已经改掉 ═══\n');

ok('大肠不挂 L-reabsorb', !(PART_MAP.get('body:大肠').sememes || []).includes('L-reabsorb'),
  (PART_MAP.get('body:大肠').sememes || []).join(','));
ok('大肠挂 L-exchange（浓度差驱动收水）',
  (PART_MAP.get('body:大肠').sememes || []).includes('L-exchange'),
  (PART_MAP.get('body:大肠').sememes || []).join(','));
ok('尿液不挂任何义原（产物不是结构）',
  (PART_MAP.get('body:尿液').sememes || []).length === 0,
  (PART_MAP.get('body:尿液').sememes || []).join(','));

/* 通用守门：挂 L-reabsorb 的部件，上游或自己必须有 L-filter。
   没有滤过，就没有「收回来」这回事。 */
const reabs = PARTS.filter(p => (p.sememes || []).includes('L-reabsorb'));
const badReabs = reabs.filter(p => {
  const ctx = [p, ...ancestorsOf(p.id), ...childrenOf(p.id, true)];
  return !ctx.some(x => (x.sememes || []).includes('L-filter'));
});
ok('挂 L-reabsorb 的部件，上下文里必须有滤过环节',
  badReabs.length === 0, badReabs.map(p => p.name).join('、'));

console.log('\n═══ 七、组合出来的东西要能回答问题 ═══\n');

/* 光检查依赖闭合还不够——得看它有没有真的让回答变好。
   「心脏为什么必须有瓣膜」这个问题，修之前只能说「因为有瓣膜防止倒流」，
   修之后要能说出「因为心脏给的是间歇压差，不是稳定水流」。 */
const q1 = understand('心脏为什么必须有瓣膜');
ok('能答「心脏为什么必须有瓣膜」', !!q1.ans, q1.ans ? '' : JSON.stringify(q1.chain));
ok('答案提到了压差（不只是「防止倒流」）',
  !!q1.ans && (q1.ans.includes('压差') || q1.ans.includes('压力差')),
  q1.ans?.slice(0, 80));

const q2 = understand('血液为什么能在血管里流动');
ok('能答「血液为什么能在血管里流动」', !!q2.ans, JSON.stringify(q2.chain));
ok('答案提到了压差驱动', !!q2.ans && (q2.ans.includes('压差') || q2.ans.includes('压力差')),
  q2.ans?.slice(0, 80));

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══\n`);
process.exit(fail ? 1 : 0);
