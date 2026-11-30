/**
 * _t_bio_motion.mjs —— 运动系统：从部件树走到能答教材那几道题
 *
 * 这一份测的是八上第二章（动物的运动和行为）建完之后，
 * 教材上明写着的几句话能不能被模型说出来。
 *
 * 教材原文（八上p.45~48）：
 *   「关节周围由关节囊包裹着,内部形成密闭的关节腔。关节腔内含有滑液,
 *     可以减少骨与骨之间的摩擦。」
 *   「肌肉中间较粗的部分叫肌腹,两端较细的呈乳白色的部分叫肌腱,
 *     肌腱可绕过关节连在不同的骨上。」
 *   「骨的位置变化产生运动,但是骨本身是不能运动的。骨的运动要靠骨骼肌的牵拉。」
 *   「骨骼肌受神经传来的刺激收缩时,就会牵动骨绕关节活动」
 *   「一组骨骼肌只能收缩牵拉骨改变位置,而不能将骨复位,
 *     骨的复位要靠另一组骨骼肌的收缩牵拉」
 *   「运动并不是仅靠运动系统来完成的,还需要其他系统如神经系统的调节。
 *     运动所需的能量,有赖于消化系统、呼吸系统、循环系统等系统的配合。」
 *
 * 这一章建之前，上面每一句都答不出来：问「关节的作用」返回 none
 * （关节的 props 里只有「功能」没有「作用」，而 ④ 分支只看 role 字段）；
 * 问「怎样配合产生运动」答成「骨的作用是支撑身体」；
 * 问「运动需要哪些系统配合」返回 none（LINKS 里一条系统级边都没有）。
 */

import { understand, PART_MAP, locate } from './bio/understand.mjs';
import { LAW_MAP } from './bio/causal.mjs';
import { PARTS, LINKS, ancestorsOf, childrenOf } from './bio/body.mjs';

let pass = 0, fail = 0;
const fails = [];
function ok(name, cond, detail) {
  if (cond) { pass++; console.log('✓ ' + name); }
  else { fail++; fails.push(name + (detail ? '  (' + detail + ')' : '')); console.log('✗ ' + name + (detail ? '  (' + detail + ')' : '')); }
}
function sec(t) { console.log('\n═══ ' + t + ' ═══'); }
const A = q => String(understand(q).ans || '');

/* ══════════════════════════════════════════════════════════════════
   一、部件树按教材的层级建，不按自己方便
   ══════════════════════════════════════════════════════════════════ */
sec('一、部件树按教材的层级建');

const joint = PART_MAP.get('body:关节');
ok('关节存在', !!joint);
ok('关节 = 关节面、关节囊、关节腔（八上p.46）',
  childrenOf('body:关节').map(x => x.name).join('、') === '关节面、关节囊、关节腔',
  childrenOf('body:关节').map(x => x.name).join('、'));
ok('关节面 = 关节头、关节窝、关节软骨',
  childrenOf('body:关节面').map(x => x.name).join('、') === '关节头、关节窝、关节软骨',
  childrenOf('body:关节面').map(x => x.name).join('、'));

/* 关节软骨和关节腔都是为「摩擦」存在的。
   原来一个空着、一个挂 L-buffer（液体传压），都讲不出教材那句话。 */
ok('关节软骨挂 L-friction（减少摩擦）',
  (PART_MAP.get('body:关节软骨').sememes || []).includes('L-friction'),
  JSON.stringify(PART_MAP.get('body:关节软骨').sememes));
ok('关节腔挂 L-friction（滑液减摩，不是传压）',
  (PART_MAP.get('body:关节腔').sememes || []).includes('L-friction'),
  JSON.stringify(PART_MAP.get('body:关节腔').sememes));
ok('关节腔不再挂 L-buffer',
  !(PART_MAP.get('body:关节腔').sememes || []).includes('L-buffer'));

/* 关节囊包住关节头不让它脱出去，是「转轴位置固定」的落实者，
   不是「承压管道需要刚性支架」。 */
ok('关节囊挂 L-pivot，不是 L-support',
  (PART_MAP.get('body:关节囊').sememes || []).includes('L-pivot')
  && !(PART_MAP.get('body:关节囊').sememes || []).includes('L-support'),
  JSON.stringify(PART_MAP.get('body:关节囊').sememes));

/* 肌腱传拉力，不承内压。 */
ok('肌腱挂 L-transmit（力的传递），不是 L-support',
  (PART_MAP.get('body:肌腱').sememes || []).includes('L-transmit')
  && !(PART_MAP.get('body:肌腱').sememes || []).includes('L-support'),
  JSON.stringify(PART_MAP.get('body:肌腱').sememes));

/* 肌腹是整块肌肉里唯一会缩短的部分。原来空着，
   因为法则层没有「主动收缩」这一条——补了 L-contract 才挂得上。 */
ok('肌腹挂 L-contract（主动收缩）',
  (PART_MAP.get('body:肌腹').sememes || []).includes('L-contract'),
  JSON.stringify(PART_MAP.get('body:肌腹').sememes));
ok('L-contract 存在且写了三条推论',
  !!LAW_MAP.get('L-contract')
  && /只能拉不能推/.test(LAW_MAP.get('L-contract').why || '')
  && /需要刺激/.test(LAW_MAP.get('L-contract').why || '')
  && /耗能/.test(LAW_MAP.get('L-contract').why || ''));
ok('L-antagonist 的前提是 L-contract（单向做功才谈得上拮抗）',
  (LAW_MAP.get('L-antagonist').needs || []).includes('L-contract'),
  JSON.stringify(LAW_MAP.get('L-antagonist').needs));

/* ══════════════════════════════════════════════════════════════════
   二、「作用」「功能」「结构」「构成」是四个问法，不是一个
   ══════════════════════════════════════════════════════════════════ */
sec('二、作用 / 功能 / 结构 / 构成 要分开答');

/* 全模型只有 5 个部件有 role 字段，91 个部件把作用写在 props.功能 里。
   ④ 分支原来只看 role，于是「关节的作用是什么」返回 none——
   不是模型没记，是那条路没通到 props.功能。 */
ok('问「关节的作用」能答出来', understand('关节的作用是什么').type !== 'none',
  understand('关节的作用是什么').type);
ok('答的是关节的功能，不是别的部件',
  /既牢固又灵活/.test(A('关节的作用是什么')), A('关节的作用是什么').slice(0, 60));
ok('问「关节对骨的运动有什么意义」也走这条路',
  /既牢固又灵活/.test(A('关节对骨的运动有什么意义')),
  A('关节对骨的运动有什么意义').slice(0, 60));

/* 问构成时不能答作用。原来的模板把两件事粘在一句里：
   「X的作用是Y。它由Z构成。」问构成时前半句就是答非所问。 */
ok('问「关节由什么构成」只答构成',
  understand('关节由什么构成').type === 'compose'
  && !/作用/.test(A('关节由什么构成')),
  understand('关节由什么构成').type + ' / ' + A('关节由什么构成'));
ok('问「心脏的结构」答零件不答用途',
  understand('心脏的结构是什么').type === 'compose'
  && !/作用/.test(A('心脏的结构是什么')),
  A('心脏的结构是什么').slice(0, 60));
ok('心脏的构成里有四个腔',
  /左心房/.test(A('心脏由什么构成')) && /右心室/.test(A('心脏由什么构成')),
  A('心脏由什么构成').slice(0, 80));

/* 「功能」「作用」「结构」跟「位置」一样，值本身就是答案。
   硬配法则的后果：问「关节的功能」，后面接「不分工，每个部件都得从头做到尾」，
   两句之间没有任何推理关系，纯粹是抄了一段 L-role。 */
const rFn = understand('关节的功能是什么');
ok('问「关节的功能」不贴 L-role 那段消化道分工',
  !/每段由一个专门部件承担/.test(A('关节的功能是什么')),
  A('关节的功能是什么').slice(0, 120));

/* ══════════════════════════════════════════════════════════════════
   三、过程链：从 LINKS 走，不是编顺序
   ══════════════════════════════════════════════════════════════════ */
sec('三、过程链从 LINKS 走');

const rProc = understand('骨、关节和肌肉怎样配合产生运动');
ok('问「怎样配合产生运动」走 process 分支', rProc.type === 'process', rProc.type);
ok('顺序是 骨骼肌 → 骨 → 关节（教材p.47 的语序）',
  /骨骼肌 → 骨 → 关节/.test(String(rProc.ans)), String(rProc.ans).slice(0, 60));
ok('第一步是骨骼肌经肌腱牵拉骨', /牵拉/.test(String(rProc.ans)));
ok('第二步是骨绕关节转动', /绕关节转动/.test(String(rProc.ans)));

/* 每一步背后的道理只取这条边自己标了的义原。
   原来是「把参与部件挂的义原全倒出来」，骨骼肌挂四条
   （L-role / L-count / L-contract / L-antagonist），
   L-count（600 多块）和 L-role（分工）跟「牵拉」这一步没关系。 */
ok('牵拉这一步的道理是 L-contract 或 L-transmit',
  /L-contract|L-transmit/.test(String(rProc.ans)));
ok('牵拉这一步不贴 L-count（600 多块与拉力无关）',
  !/L-count/.test(String(rProc.ans)),
  String(rProc.ans).slice(0, 200));

/* 「肌肉」这个词要能定位到骨骼肌。教材在运动系统这一章通篇说「肌肉」，
   模型里只有「骨骼肌」这个全名，于是「骨、关节和肌肉怎样配合」
   只定位到骨和关节，「肌肉」整个丢了。 */
ok('「肌肉」能定位到骨骼肌',
  locate('肌肉').some(h => h.part.id === 'body:骨骼肌'),
  locate('肌肉').map(h => h.name).join(','));
ok('「心肌」「平滑肌」不会被「肌肉」抢走',
  locate('心肌').every(h => h.part.id !== 'body:骨骼肌'),
  locate('心肌').map(h => h.name).join(','));

/* ══════════════════════════════════════════════════════════════════
   四、系统依赖：LINKS 里必须有系统级的边
   ══════════════════════════════════════════════════════════════════ */
sec('四、系统依赖走 LINKS');

const deps = LINKS.filter(l => l.to === 'body:运动系统');
ok('LINKS 里有指向运动系统的边', deps.length >= 4, '实际 ' + deps.length);
ok('神经系统 → 运动系统（调节）',
  deps.some(l => l.from === 'body:神经系统' && l.kind === '调节'));
ok('消化系统 → 运动系统（供能）',
  deps.some(l => l.from === 'body:消化系统' && l.kind === '供能'));
ok('呼吸系统 → 运动系统（供氧）',
  deps.some(l => l.from === 'body:呼吸系统' && l.kind === '供氧'));
ok('循环系统 → 运动系统（运输）',
  deps.some(l => l.from === 'body:循环系统' && l.kind === '运输'));

const rDep = understand('运动需要哪些系统配合');
ok('问「运动需要哪些系统配合」能答出来', rDep.type === 'depend', rDep.type);
ok('答案里四个系统都在',
  ['神经系统', '消化系统', '呼吸系统', '循环系统'].every(n => String(rDep.ans).includes(n)),
  String(rDep.ans).slice(0, 120));

/* ══════════════════════════════════════════════════════════════════
   五、「为什么不能」问的是法则的限制，不是缺了哪个零件
   ══════════════════════════════════════════════════════════════════ */
sec('五、「为什么不能」走 limits');

/* 原来「骨骼肌为什么不能把骨复位」被 explainWhy 接走，
   答成「骨骼肌必须有骨，理由是骨承担的那一段…」——主宾颠倒，
   引的还是 L-role 讲的消化道分工。 */
const rCan = understand('骨骼肌为什么不能把骨复位');
ok('问「为什么不能」走 cannot 分支', rCan.type === 'cannot', rCan.type);
ok('答案不答成「必须有骨」', !/必须有骨/.test(String(rCan.ans)),
  String(rCan.ans).slice(0, 80));
ok('答案说的是「不能主动伸长」', /不能主动伸长/.test(String(rCan.ans)),
  String(rCan.ans).slice(0, 120));
ok('答案说的是「复位要靠方向相反的另一块」',
  /复位必须由方向相反的另一块完成/.test(String(rCan.ans)),
  String(rCan.ans).slice(0, 200));

/* 顺序必须按 needs 排：先说「只能拉不能推」，再说「所以复位要靠另一块」。
   反过来说就成了「因为它有拮抗肌所以它不能复位」，因果倒了。 */
const idxContract = String(rCan.ans).indexOf('不能主动伸长');
const idxAntag = String(rCan.ans).indexOf('复位必须由方向相反');
ok('L-contract 的限制排在 L-antagonist 之前（因果不倒）',
  idxContract >= 0 && idxAntag >= 0 && idxContract < idxAntag,
  'contract@' + idxContract + ' antag@' + idxAntag);

ok('骨本身为什么不能运动：答的是「杆不能自己绕自己转」',
  /杆不能自己绕自己转/.test(A('骨本身为什么不能运动')),
  A('骨本身为什么不能运动').slice(0, 100));

/* ══════════════════════════════════════════════════════════════════
   六、既 A 又 B：两个词要拆开答，不能只答一半
   ══════════════════════════════════════════════════════════════════ */
sec('六、既 A 又 B 要拆开');

const rBoth = understand('关节为什么既牢固又灵活');
ok('「既牢固又灵活」走 why', rBoth.type === 'why', rBoth.type);
ok('牢固和灵活都答到了',
  /牢固/.test(String(rBoth.ans)) && /灵活/.test(String(rBoth.ans)),
  String(rBoth.ans).slice(0, 100));
ok('牢固来自 L-pivot（转轴位置固定）',
  /绕固定轴转动|转轴位置固定/.test(String(rBoth.ans)));
ok('灵活来自 L-friction（减摩）',
  /摩擦|润滑/.test(String(rBoth.ans)));

/* 单值问题不能套多值的收尾语——只有一件事，
   「这两件事同时成立不是巧合」就成了废话。 */
ok('单值问题不加「两件事同时成立」',
  !/两件事同时成立/.test(A('肺泡为什么必须很薄')),
  A('肺泡为什么必须很薄').slice(0, 100));

/* ══════════════════════════════════════════════════════════════════
   七、不许把别的分支挤掉
   ══════════════════════════════════════════════════════════════════ */
sec('七、别的分支不能被挤掉');

const keep = [
  ['心脏为什么必须有瓣膜', 'why'],
  ['肺泡为什么必须很薄', 'why'],
  ['大肠为什么这么长', 'why'],
  ['小肠为什么这么长', 'why'],
  ['心脏的位置在哪', 'prop'],
  ['大肠有多长', 'prop'],
  ['心脏像水泵', 'analogy'],
  ['左心室的壁比右心室厚', null],
];
for (const [q, want] of keep) {
  const r = understand(q);
  const bad = want ? r.type !== want : false;
  ok(`不误抢：${q}`, !bad, r.type);
}

/* 「运动」现在能定位到运动系统，但不能让它把「运动时心率加快」
   这种问题从心血管那边抢走。 */
const rHr = understand('运动时心率为什么会加快');
ok('「运动时心率加快」不会被答成运动系统的功能',
  !/运动系统的作用是/.test(String(rHr.ans)),
  String(rHr.ans).slice(0, 80));

/* ══════════════════════════════════════════════════════════════════
   八、覆盖度：这一章的教材原句都要有路可走
   ══════════════════════════════════════════════════════════════════ */
sec('八、教材原句都要有路可走');

const must = [
  '关节的作用是什么',
  '关节对骨的运动有什么意义',
  '关节由什么构成',
  '骨、关节和肌肉怎样配合产生运动',
  '运动需要哪些系统配合',
  '骨骼肌为什么不能把骨复位',
  '关节为什么既牢固又灵活',
  '骨本身为什么不能运动',
];
for (const q of must) {
  const r = understand(q);
  ok(`能答：${q}`, r.type !== 'none' && !!r.ans, r.type);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
if (fail) { console.log('失败项：'); for (const f of fails) console.log('  · ' + f); process.exit(1); }
