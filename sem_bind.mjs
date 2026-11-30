/**
 * 义原绑定层 —— 词 → 义原 → 关系原语
 *
 * 为什么要有这一层：
 *   原来 phys_lexicon.mjs 用词枚举认关系：
 *     { w: ['听到','看到','传到','到达'], rel: 'propagation_arrival' }
 *   这是四条例外。换一道题出现「闻到汽油味」就认不出 —— 正是「特例」的味道。
 *
 *   主人给的判断：
 *     「听到是一个事件，声音传播到达耳朵，是声音和耳朵的一种联系」
 *   ——「听到」不是一个词，是义原组合：
 *     [listen|听] + [sound|声] + [wave_motion|波动] + [arrive|到达]
 *
 *   一旦接上义原，规则就从「四条例外」变成「一条通解」：
 *     感官动词 + 它对应的信号 + 信号传播到达 → 传播到达关系
 *   感官有五觉（sense|感觉 的五个下位：舔/闻/看/摸/听），一条规则覆盖五个。
 *
 * 为什么单字义原只认词首词尾：
 *   「力」「动」「到」这种单字义原，无条件包含匹配会把一切词都接上，
 *   等于没有索引。只认词首/词尾，才能让「听到→听」「看到→看」成立，
 *   同时不让「作用力→力」这类误接扩散。
 */

import { createRequire } from "module";
const require = createRequire(import.meta.url);
const SEM = require("./core/sememes.json").entries;

/** 词 → 义原集合（zh 精确 / zh 包含 / cue 包含 / 单字词首词尾） */
export function toSem(word) {
  const out = [];
  for (const [k, v] of Object.entries(SEM)) {
    const zh = v.zh || "";
    const cue = (v.context && v.context.cue) || [];
    let hit = false;
    if (!zh) { /* 无 zh 的跳过 */ }
    else if (zh === word) hit = true;
    else if (zh.length >= 2 && zh.includes(word)) hit = true;
    else if (zh.length >= 2 && word.includes(zh)) hit = true;
    else if (zh.length === 1 && (word.startsWith(zh) || word.endsWith(zh))) hit = true;
    if (!hit && cue.some(c => c === word || (c.length >= 2 && (c.includes(word) || word.includes(c))))) hit = true;
    if (hit) out.push(k);
  }
  return out;
}

/**
 * 感官五觉 → 它接收的信号义原。
 * 这五个正好是 sense|感觉 的全部下位：savor|舔、smell|闻、look|看、feel|摸、listen|听。
 * 五觉各有各的信号，规则却是一条 —— 这就是通解。
 */
export const SENSE_SIGNAL = {
  "listen|听": { signal: "sound|声",    name: "声音" },
  "look|看":   { signal: "Light|光",    name: "光" },
  "smell|闻":  { signal: "odor",        name: "气味" },
  "feel|摸":   { signal: "contact",     name: "接触" },
  "savor|舔":  { signal: "taste",       name: "味道" },
};

/**
 * 义原类：一个位置可以由「这一类里的任一个」填上。
 * 把「声音」「光」「气味」当成三个特例写三遍，就是把一条机制写成枚举。
 * 归类之后，位置上是「信号源」这个类，五觉共用同一条规则。
 */
export const SEM_CLASS = {
  "信号源": ["sound|声", "Light|光", "odor", "contact", "taste"],
  "传播":   ["wave_motion|波动"],
  "到达":   ["arrive|到达"],
};

/**
 * 义原关系：某义原成立，物理前提是另一组义原类都在场。
 * 这是「义原之间的物理知识」—— 库里 4069 条义原有上下位，但没有这种「前提」边。
 *
 * 一条规则覆盖五觉：感知 = 信号源 + 传播 + 到达。
 * 五觉的差别只在信号源是哪一个，而信号源是 SEM_CLASS 里的成员，不是规则的分支。
 */
export const PERCEPTION_SEMES = ["listen|听", "look|看", "smell|闻", "feel|摸", "savor|舔"];

export const SEM_RELATION = [
  {
    from: PERCEPTION_SEMES,
    needs: ["信号源", "传播", "到达"],
    rel: "propagation_arrival",
    mean: "感知 = 信号源经波动传播到达感官。声、光、味皆同一条机制，差别只在信号源。",
  },
];

/** 某个义原类是否被这组义原满足 */
export function classHit(cls, sems) {
  return (SEM_CLASS[cls] || []).some(m => sems.includes(m));
}

/** 义原集合 → 关系原语（不看词，只看义原） */
export function semToRelation(sems) {
  const out = [];
  for (const r of SEM_RELATION) {
    const froms = Array.isArray(r.from) ? r.from : [r.from];
    const hit = froms.find(f => sems.includes(f));
    if (!hit) continue;
    // 前提是集合：每个类要么被满足，要么整条关系不成立
    const needs = r.needs || [];
    const sat = needs.filter(c => classHit(c, sems));
    out.push({ rel: r.rel, from: hit, needs, satisfied: sat, ok: sat.length === needs.length, mean: r.mean });
  }
  return out;
}

/** 一站式：词 → 关系原语（词表退役后的新入口） */
export function wordToRelation(word) {
  const sems = toSem(word);
  return { word, sems, relations: semToRelation(sems) };
}
