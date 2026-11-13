/**
 * 关系层：义原在世界里的位置。
 *
 * core/sememe_roles 有 20702 个 (父义原, role, 子义原) 三元组，100 种 role。
 * 这是「动作框架」和「部件结构」的骨架，跟上下位（up/down）不是一回事：
 *   上下位：麻雀 → 鸟 → 动物        （它是什么）
 *   role  ：吃 → patient=食物       （它要什么）
 *
 * 用法一律从中文词进，内部自己落到义原：
 *   frameOf('吃')      → 施事/受事/工具/地点/时间
 *   partsOf('手')      → 它由什么组成
 *   wholesOf('手')     → 它属于什么
 *   hostsOf('年龄')    → 它长在什么东西上
 *   relBetween('吃','饭') → 这两个义原之间是什么 role
 */

import { createSemanticLayer } from './loader.js';

const sl = createSemanticLayer();

/** 中文词 → 义原 key（走 loader 的完整优先级链，含人工校准和骨架） */
function keysOf(word) {
  return sl.lookup(word).sememes || [];
}

/** 关系最全的那个义原（一个词挂多个义原时，取关系最多的） */
function richestKey(word) {
  let best = null, bestN = -1;
  for (const k of keysOf(word)) {
    const w = sl.worldOf(k);
    if (!w) continue;
    const n = w.out.length + w.in.length;
    if (n > bestN) { bestN = n; best = k; }
  }
  return best;
}

const label = k => (sl.sememes[k] && sl.sememes[k].zh) || k;

/* ==================== 动作框架 ==================== */

/** 动作框架里有意义的那几个槽位。剩下的 modifier/domain/scope 是修饰，不是论元 */
const FRAME_ROLES = [
  'agent', 'patient', 'instrument', 'location', 'time',
  'cause', 'purpose', 'result', 'manner', 'means',
];

/**
 * 是不是真动作：up 链里得有「行动」。
 *
 * 不筛的话，「功能词」有 10 个槽、「人」有 3 个槽 —— 虚词和名词都会冒充动词，
 * 一句话里先撞上「用」就当成了动词。筛完只剩 eat|吃、cut|切削、use|利用 这些真动作。
 */
export function isAction(k) {
  let cur = k;
  for (let i = 0; i < 12; i++) {
    if (cur === 'act|行动') return true;
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) return false;
    cur = s.up[0];
  }
  return false;
}

/** up 链里有没有 expression|词语 —— 有就是语言类，不当动作 */
function isWordy(k) {
  let cur = k;
  for (let i = 0; i < 12; i++) {
    if (cur === 'expression|词语') return true;
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) return false;
    cur = s.up[0];
  }
  return false;
}

/**
 * 一个动作要什么：谁做、对谁做、用什么做、在哪做、什么时候做。
 * 这是「吃」和「跑」的区别所在 —— 吃要食物，跑不要。
 *
 * 这里不按 act|行动 过滤。心理动词（喜欢/怕/想）在 HowNet 里归 mental|精神，
 * 不在 act 链上 ——「他喜欢音乐」按 act 筛就没动词了。词性把关交给调用方
 * 用义项的 pos 判：名词不当谓语，虚词由助词表拦。
 */
export function frameOf(word) {
  const out = [];
  for (const k of keysOf(word)) {
    // 语言类义原不当动作框架。「功能词」的 up 链走到 expression|词语，
    //   它有 9 个槽，不过滤就永远排第一 ——「去」的真框架 go|去 只有 2 个槽，被压下去。
    if (isWordy(k)) continue;
    const w = sl.worldOf(k);
    if (!w) continue;
    const slots = {};
    for (const e of w.out) {
      if (!FRAME_ROLES.includes(e.role)) continue;
      (slots[e.role] = slots[e.role] || []).push({ sem: e.to, label: e.toLabel, n: e.n });
    }
    if (Object.keys(slots).length) {
      out.push({ sememe: k, label: label(k), slots });
    }
  }
  // 关系多的排前面
  out.sort((a, b) => Object.keys(b.slots).length - Object.keys(a.slots).length);
  return out;
}

/* ==================== 部件结构 ==================== */

/** 哪些 role 表示「整体 → 部分」 */
const PART_ROLES = ['part', 'PartPosition', 'whole', 'component', 'material'];

/**
 * 它由什么组成。
 * 「手」是「部件」的 PartPosition，「人」的部件里有「手」——
 * 两个方向都收，因为 HowNet 两个方向都写过。
 */
export function partsOf(word) {
  const out = [];
  for (const k of keysOf(word)) {
    const w = sl.worldOf(k);
    if (!w) continue;
    // 方向一：我是整体，子义原是部分
    for (const e of w.out) {
      if (PART_ROLES.includes(e.role)) {
        out.push({ whole: k, wholeLabel: label(k), role: e.role, part: e.to, partLabel: e.toLabel, n: e.n });
      }
    }
    // 方向二：我是部分，父义原是整体
    for (const e of w.in) {
      if (PART_ROLES.includes(e.role)) {
        out.push({ whole: e.from, wholeLabel: e.fromLabel, role: e.role, part: k, partLabel: label(k), n: e.n });
      }
    }
  }
  return out;
}

/** 它属于什么（partsOf 的反向视角，只留「我是部分」那半边） */
export function wholesOf(word) {
  const out = [];
  for (const k of keysOf(word)) {
    const w = sl.worldOf(k);
    if (!w) continue;
    for (const e of w.in) {
      if (PART_ROLES.includes(e.role)) {
        out.push({ whole: e.from, wholeLabel: e.fromLabel, role: e.role, n: e.n });
      }
    }
  }
  return out;
}

/* ==================== 属性宿主 ==================== */

/**
 * 这个属性长在什么上。
 * 「年龄」的 host 是「生物」—— 这就是「苹果有没有年龄」的判据。
 */
export function hostsOf(word) {
  const out = [];
  for (const k of keysOf(word)) {
    const w = sl.worldOf(k);
    if (!w) continue;
    for (const e of w.out) {
      if (e.role === 'host') out.push({ attr: k, attrLabel: label(k), host: e.to, hostLabel: e.toLabel, n: e.n });
    }
  }
  return out;
}

/* ==================== 两点之间 ==================== */

/**
 * 两个义原之间是什么关系。
 * 不是上下位（那走 ancestors），是 role 三元组里直接连着的那条边。
 */
export function relBetween(aWord, bWord) {
  const out = [];
  const A = keysOf(aWord), B = keysOf(bWord);
  const bSet = new Set(B);
  const aSet = new Set(A);
  for (const a of A) {
    const w = sl.worldOf(a);
    if (!w) continue;
    for (const e of w.out) {
      if (bSet.has(e.to)) out.push({ dir: 'out', from: a, fromLabel: label(a), role: e.role, to: e.to, toLabel: e.toLabel, n: e.n });
    }
    for (const e of w.in) {
      if (bSet.has(e.from)) out.push({ dir: 'in', from: e.from, fromLabel: e.fromLabel, role: e.role, to: a, toLabel: label(a), n: e.n });
    }
  }
  return out;
}

/* ==================== 上下位 ==================== */

/** 它的上位链（走到顶） */
export function ancestorsOf(word, max = 12) {
  const k = richestKey(word) || keysOf(word)[0];
  if (!k) return null;
  const out = [k];
  let cur = k;
  for (let i = 0; i < max; i++) {
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) break;
    cur = s.up[0];
    out.push(cur);
  }
  return out.map(x => ({ sem: x, label: label(x) }));
}

/** 它的下位（直接子节点） */
export function childrenOf(word) {
  const out = [];
  for (const k of keysOf(word)) {
    const s = sl.sememes[k];
    if (!s) continue;
    const down = s.down || [];
    for (const d of down) out.push({ sem: d, label: label(d) });
  }
  return out;
}

/* ==================== 论元消歧 ==================== */

/** 义原的祖先链（key 形式） */
function ancestorsOfSem(k, max = 12) {
  const out = [];
  let cur = k;
  for (let i = 0; i < max; i++) {
    const s = sl.sememes[cur];
    if (!s || !s.up || !s.up.length) break;
    cur = s.up[0];
    out.push(cur);
  }
  return out;
}

/**
 * 论元消歧：给定动词和名词，判断名词该落到哪个义原。
 *
 * 「刀」有 12 个义原（名量/切削/材料/军/物形/破开/扎/姓/用具/武器/包扎/写），
 * 光看「刀」分不出来。但「用刀吃」里，吃 的 instrument 槽是「用具」——
 * 刀的候选里正好有 tool|用具，锁死。
 *
 * 这是关系层真正能帮消歧的地方：动作框架给了槽位，名词的候选去填。
 * 形容词没有框架，所以那条路走不通 —— 不是义原不行，是形容词不在框架里。
 */
export function pickArg(verb, noun) {
  const f = frameOf(verb);
  if (!f.length) return { ok: false, reason: '动词没有框架' };

  // 动词所有槽位的目标义原（含祖先），记下每个义原对应哪个槽
  const slotSems = new Map();
  for (const fr of f) {
    for (const [role, vals] of Object.entries(fr.slots)) {
      for (const v of vals) {
        if (!v.sem || v.sem.includes('|?') || v.sem === '?') continue;
        slotSems.set(v.sem, { role, n: v.n });
        for (const a of ancestorsOfSem(v.sem)) if (!slotSems.has(a)) slotSems.set(a, { role, n: v.n });
      }
    }
  }
  if (!slotSems.size) return { ok: false, reason: '动词的槽位没有具体义原' };

  // 论元槽的优先级：真正填进框架的排前面，修饰性的排后面。
  //   patient/instrument/agent 是「动作要的东西」，manner/means 是「怎么做的」。
  const ROLE_RANK = { agent: 1, patient: 1, instrument: 1, location: 2, time: 2, result: 2, purpose: 3, cause: 3, manner: 4, means: 4 };

  const scored = keysOf(noun).map(k => {
    let role = null, via = null, exact = false, n = 0;
    // 精确命中优先：义原自己就在槽里（刀 → 用具 就在「吃」的 instrument 里）
    if (slotSems.has(k)) {
      const s = slotSems.get(k);
      role = s.role; via = k; exact = true; n = s.n;
    } else {
      // 走祖先链只认近亲，太远的不算 ——
      //   否则「名量」会通过「特性」连上一切，把「用具」挤下去
      for (const a of ancestorsOfSem(k, 3)) {
        if (slotSems.has(a)) { const s = slotSems.get(a); role = s.role; via = a; n = s.n; break; }
      }
    }
    return { sem: k, label: label(k), role, via, exact, n, rank: role ? (ROLE_RANK[role] || 9) : 99 };
  });

  // 排序：精确命中 > 槽里出现次数多的 > 论元优先于修饰。
  //   「吃」的 patient 里有「材料(2)」，instrument 里有「用具(31)」——
  //   光看 role 分不出来，看次数就知道哪个才是常态。
  const matched = scored
    .filter(x => x.role)
    .sort((a, b) => (b.exact - a.exact) || (b.n - a.n) || (a.rank - b.rank));
  if (!matched.length) {
    return { ok: false, reason: '名词的义原没有一个能填进动词的槽', cands: scored };
  }
  return { ok: true, verb, noun, best: matched[0], all: matched, cands: scored };
}

export { sl, keysOf, richestKey, label, ancestorsOfSem };

