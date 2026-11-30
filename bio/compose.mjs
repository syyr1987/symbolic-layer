/**
 * bio/compose.mjs —— 「每一个词都要有义原看能不能组合起来」
 *
 * 这句话里最容易被做错的是后半句的落点。如果把它理解成
 * 「用义原拼出一段话给人看」，那必然要套模板，拼出来的东西
 * 读着通顺、什么也没说——这就是「以组合起来为目的」。
 *
 * 所以这里不做散文生成。做的是**组合能力检查**：
 *
 *   法则不是孤立成立的。L-valve 说「单向阀把往复的压力差变成单向流动」，
 *   这句话里就含着一个前提——得有压力差。一个部件若挂了 L-valve
 *   却没挂 L-pressure，它其实说不清自己为什么需要阀：
 *   「心脏有瓣膜」是事实，「心脏为什么必须有瓣膜」要靠压力差才讲得通。
 *
 * 这个缺口是可自动查的：给法则标 needs（成立时需要哪些概念同时在场），
 * 再看部件的义原集合闭不闭合。查出来的缺口才是真缺口——
 * 要么补义原，要么说明这条法则在这个部件上不适用。
 *
 * 为什么 needs 只标了几条而不是全部 76 条：
 *   大部分法则（如 L-thick「壁厚与功成正比」）自身就成立，没有前置。
 *   硬给每条都编一个前置，编出来的就是拍脑袋的依赖关系——
 *   那比不标更糟，因为它看起来像结论。
 */

import { PART_MAP, childrenOf, ancestorsOf } from './body.mjs';
import { LAW_MAP } from './causal.mjs';

/** 一个部件（含下级）实际挂到的全部义原 */
export function sememeSet(partId, { includeAlso = true, deep = true } = {}) {
  const root = PART_MAP.get(partId);
  if (!root) return null;
  const set = new Set(root.sememes || []);
  const walk = (pid, depth) => {
    for (const k of childrenOf(pid, includeAlso)) {
      for (const s of k.sememes || []) set.add(s);
      if (deep && depth > 0) walk(k.id, depth - 1);
    }
  };
  walk(partId, deep ? 3 : 0);
  return set;
}

/**
 * 查一个部件的义原依赖缺口。
 *
 * 返回每条缺口都带上「谁引用了谁」和「为什么需要」——
 * 只说「缺 L-pressure」是没用的，得说清是 L-valve 引出来的，
 * 而且要说清为什么没有它 L-valve 就说不通。
 */
export function composeGaps(partId) {
  const own = sememeSet(partId);
  if (!own) return null;

  /* 依赖可以从祖先借。房室瓣不自己造压差，它在有压差的心脏里工作——
     要求它自己挂 L-drive 是不对的，那会把「瓣膜在心脏里」这个常识
     判成数据缺口。所以先看祖先有没有挂；借来的要标出来，
     不能悄悄算作「闭合」，否则「心脏缺 L-drive」这种真缺口就查不出了。 */
  const inherited = new Map();   // sememeId -> 提供它的祖先名
  for (const a of ancestorsOf(partId)) {
    for (const s of a.sememes || []) {
      if (!inherited.has(s)) inherited.set(s, a.name);
    }
  }

  const gaps = [];
  for (const sid of own) {
    const law = LAW_MAP.get(sid);
    for (const need of law?.needs || []) {
      if (own.has(need)) continue;
      if (inherited.has(need)) continue;   // 祖先提供了，不算缺口
      const nl = LAW_MAP.get(need);
      gaps.push({
        part: PART_MAP.get(partId).name,
        has: sid,
        hasForm: law.form,
        missing: need,
        missingForm: nl ? nl.form : null,
        why: `挂了「${sid}」（${law.form}），但这句成立的前提是「${need}」`
          + (nl ? `（${nl.form}）` : '')
          + `——没有它，这个部件说不出自己为什么需要 ${sid}。`,
      });
    }
  }
  return gaps;
}

/** 全模型扫一遍 */
export function composeGapsAll() {
  const out = [];
  for (const p of PART_MAP.values()) {
    const g = composeGaps(p.id);
    if (g && g.length) out.push(...g);
  }
  return out;
}

/**
 * 判断一个部件「能不能组合起来」——不是能不能拼出话，
 * 而是它挂的义原彼此是否讲得通（依赖闭合）。
 */
export function canCompose(partId) {
  const g = composeGaps(partId);
  if (!g) return null;

  /* 报出「哪些前提是借的」。借来的前提说明这个部件不能单独讲通——
     它得放在祖先那个环境里才有意义。房室瓣就是这种：
     它自己不说压力差，但它在心脏里，心脏说。 */
  const own = sememeSet(partId);
  const borrowed = [];
  for (const sid of own) {
    for (const need of LAW_MAP.get(sid)?.needs || []) {
      if (own.has(need)) continue;
      for (const a of ancestorsOf(partId)) {
        if ((a.sememes || []).includes(need)) {
          borrowed.push({ need, from: a.name, forSememe: sid });
          break;
        }
      }
    }
  }

  return {
    part: PART_MAP.get(partId).name,
    closed: g.length === 0,
    gaps: g,
    borrowed,
    note: g.length === 0
      ? (borrowed.length
        ? `义原依赖闭合，但有 ${borrowed.length} 条前提是从祖先借的（`
          + borrowed.map(b => `${b.need} 来自 ${b.from}`).join('、')
          + '）——这个部件不能单独讲通，得放在祖先那个环境里。'
        : '义原依赖闭合：挂的每条法则，它需要的前提也都在场。')
      : `有 ${g.length} 处依赖没闭合：挂了结论，但支撑结论的前提不在场。`,
  };
}
