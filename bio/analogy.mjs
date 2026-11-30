/**
 * bio/analogy.mjs —— 「像」：当场建同构猜测，不查现成答案
 *
 * 原来的做法是查表：understand.mjs 里硬编码了 5 条类比（心脏↔水泵等），
 * 问到的就答，问不到就说「模型里没有记录」。这有两个毛病：
 *
 *   ① 只有 5 条。教材和题目里说「像」的地方远不止 5 处，
 *      没进表的一律答不上来，看起来像「模型不认识类比」。
 *   ② 更要紧的是性质错了。查表是「已经有人猜过了，抄给你」；
 *      主人要的是「同构猜测联系启动」——当场把对应关系建起来，
 *      并明确标出哪些是猜的、哪些还没答。
 *
 * 所以这里不存任何一条具体类比。存的是**建对应关系的方法**：
 *
 *   第一步：把 A 拆成部件，收集每个部件挂了哪些义原。
 *           义原是跨域通用的（「壁厚与功成正比」不管在心脏还是在水泵上都成立），
 *           所以 A 的义原集合就等于「A 这个结构必须满足哪些功能要求」。
 *   第二步：每条义原生成一个问题——「在 B 上，哪一部分承担这件事？」
 *           这个问题答不上来的地方，就是同构断掉的地方。
 *   第三步：A 内部的关系边（谁给谁送东西）逐条生成同样的问题——
 *           「B 上这两个东西之间有没有同样的关系？」
 *   第四步：A 内部若有义原只被一个部件承担，那它就是「专有件」；
 *           在 B 上找不到专有件的对应物，就不能迁移依赖它的结论。
 *
 * 这个方法的产物不是一句「像」，是一张待填的对应表 + 一张关系表。
 * 表填完了，「像」才算成立；填不完，就只能说「在哪几处像」。
 *
 * ── 它和 L-sim 的关系 ──
 *   L-sim 说：类比是断言 A 与 B 之间存在结构对应，A 的部件能对应到 B 的部件，
 *   A 的关键关系在对应下保持不变。本文件就是这句话的操作化：
 *   「部件能对应」→ 第二步，「关系保持不变」→ 第三步。
 */

import { PART_MAP, childrenOf, ancestorsOf, LINKS } from './body.mjs';
import { LAW_MAP } from './causal.mjs';

/** id 是否在 root 的子树里（含 root 自己） */
function inSubtree(id, root) {
  if (id === root) return true;
  return ancestorsOf(id).some(x => x.id === root);
}

/**
 * 收集一个部件「依赖哪些义原」，以及每条义原由它的哪个下级承担。
 *
 * 为什么要连下级一起收：心脏整体挂 L-role（分工），
 * 但「单向阀」这条是房室瓣和动脉瓣承担的——
 * 只说「心脏依赖单向阀」没法在 B 上找对应物，必须说清是谁在承担。
 */
export function sememeSlots(partId, { includeAlso = true } = {}) {
  const root = PART_MAP.get(partId);
  if (!root) return null;

  const holders = new Map();   // sememeId -> [{ id, name, self }]
  const add = (sid, who, self) => {
    if (!holders.has(sid)) holders.set(sid, []);
    const arr = holders.get(sid);
    if (!arr.some(x => x.id === who.id)) arr.push({ id: who.id, name: who.name, self });
  };

  for (const s of root.sememes || []) add(s, root, true);

  /* 只下探一层。下探太深会把整个系统摊平，
     到时候「心脏像水泵」会变成「心肌细胞像不锈钢」这种没用的对应。 */
  for (const k of childrenOf(partId, includeAlso)) {
    for (const s of k.sememes || []) add(s, k, false);
  }

  return [...holders.entries()].map(([sid, who]) => {
    const law = LAW_MAP.get(sid);
    return {
      sememe: sid,
      form: law ? law.form : null,
      group: law ? law.group : null,
      holders: who,
      /* 只被一个部件承担 → 这是 A 的专有件。
         专有件在 B 上找不到对应物时，依赖它的结论不能迁移。 */
      specific: who.length === 1 && !who[0].self,
    };
  });
}

/**
 * 建同构猜测：A 是模型里的部件，B 只是一个名字（模型里没有）。
 *
 * 返回值里的 slots 每一项都有 ask 字段——那是一句具体的问题，
 * 不是「请分析」。问得越具体，答得上来的概率越高；
 * 问「它们像吗」是答不上来的，问「B 上哪一部分阻止倒流」才答得上。
 */
export function guessIsomorphism(aPartId, bName) {
  const a = PART_MAP.get(aPartId);
  if (!a) return null;
  const b = String(bName || '').replace(/[?？吗呢。，,、]$/, '').trim();
  if (!b) return null;

  const slots = sememeSlots(aPartId) || [];
  const named = slots.map(s => ({
    ...s,
    ask: s.form
      ? `「${b}」上，哪一部分承担这件事：${s.form}`
      : `「${b}」上，哪一部分承担「${s.sememe}」`,
    /* 猜的部分：A 这边已经确定，B 那边空着。
       空着必须标出来，不能拿「一般来说应该也有吧」填上。 */
    answer: null,
  }));

  /* A 内部的物质/信号流向。这些边是「关系」，
     L-sim 要求关系在对应下保持不变——所以每条边也要在 B 上找对应。 */
  const edges = LINKS
    .filter(l => inSubtree(l.from, aPartId) && inSubtree(l.to, aPartId))
    .map(l => ({
      from: PART_MAP.get(l.from)?.name || l.from,
      to: PART_MAP.get(l.to)?.name || l.to,
      kind: l.kind || '',
      ask: `「${b}」上，「${PART_MAP.get(l.from)?.name || l.from}」对应的那一部分，`
        + `有没有一条把「${l.kind || '东西'}」送到「${PART_MAP.get(l.to)?.name || l.to}」对应部分的通路？`,
      answer: null,
    }));

  const specifics = named.filter(s => s.specific);

  return {
    a: { id: aPartId, name: a.name },
    b,
    /* 有没有现成答案？有的话要明确说是「查到的」，
       没填的槽位说明这张表还不完整，不能拿来下结论。 */
    filled: false,
    slots: named,
    edges,
    specifics,
    verdict: `还不能说「${a.name} 像 ${b}」。`
      + `要说它像，得先把下面 ${named.length} 个槽位和 ${edges.length} 条关系填完——`
      + `填得上的地方就是同构成立的地方，填不上的地方就是类比断掉的地方。`
      + (specifics.length
        ? `其中 ${specifics.map(s => s.holders[0].name).join('、')} 是 ${a.name} 的专有件`
          + `（各只有一处承担），${b} 上若找不到对应的东西，依赖它们的结论不能迁移。`
        : ''),
    howTo: '槽位逐个填「B 上谁来承担」，关系逐个填「有没有同样的通路」。'
      + '填完再回头看 A 上哪些结论只依赖已填上的那部分——那些才能迁移。',
  };
}

/**
 * B 也在模型里时，直接算两边的义原重合度。
 *
 * 这个数是可算的：交集 ÷ 并集。
 * 但它只说明「依赖的功能要求有多少重合」，
 * 不说明「结构真的对应」——所以返回里要同时给出
 * 重合的是哪几条、不重合的是哪几条，不能只丢一个百分比。
 */
export function isoScore(aId, bId) {
  const sa = sememeSlots(aId), sb = sememeSlots(bId);
  if (!sa || !sb) return null;
  const setA = new Set(sa.map(s => s.sememe));
  const setB = new Set(sb.map(s => s.sememe));
  const both = [...setA].filter(x => setB.has(x));
  const onlyA = [...setA].filter(x => !setB.has(x));
  const onlyB = [...setB].filter(x => !setA.has(x));
  const union = new Set([...setA, ...setB]);
  return {
    a: aId, b: bId,
    score: union.size ? both.length / union.size : 0,
    both, onlyA, onlyB,
    /* 只在一边出现的义原，恰恰是「不能迁移」的清单——
       这是这个函数比一个百分比更有用的地方。 */
    cannotMigrate: onlyA.map(x => ({ sememe: x, form: LAW_MAP.get(x)?.form || null })),
  };
}

/**
 * 把猜测结果渲染成人能读的一段话。
 * 刻意不写成「综上所述，A 像 B」——因为表还没填，结论就是没有。
 */
export function renderGuess(g) {
  if (!g) return '';
  const L = [];
  L.push(`【同构猜测】${g.a.name} 像 ${g.b}？`);
  L.push('');
  L.push(`先看 ${g.a.name} 依赖哪些功能要求（${g.slots.length} 条）：`);
  for (const s of g.slots) {
    const who = s.holders.map(h => h.name).join('/');
    L.push(`  · ${s.sememe}${s.form ? '：' + s.form : ''}`);
    L.push(`    这边由「${who}」承担${s.specific ? '（专有件）' : ''}`);
    L.push(`    待答 → ${s.ask}`);
  }
  if (g.edges.length) {
    L.push('');
    L.push(`再看内部关系（${g.edges.length} 条）：`);
    for (const e of g.edges) L.push(`  · ${e.from} → ${e.to}（${e.kind}）　待答 → ${e.ask}`);
  }
  L.push('');
  L.push(g.verdict);
  L.push(g.howTo);
  return L.join('\n');
}
