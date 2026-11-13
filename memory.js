/* ══════════ 演算记忆：我算过的历史 ══════════
 *
 * 跟 math_lineage 同在事件层 —— 两边都是「发生过的事」，但必须隔离：
 *   那边是人类数学史（谁在哪个年代想出了什么），这边是我自己的演算记录。
 *   把演算记录当成史实，就等于把自己算过的当成数学上成立的。
 *
 * 记忆不是缓存。缓存命中就返回，出错了也照样返回；记忆必须能被判定、被推翻。
 *   所以每条带 verified：
 *     verified = true   对过账（∫f 再求导回到原式），命中可直接复用
 *     verified = false  没验证过，命中也要重算比对；不一致就记冲突，不静默采信
 *
 * 认知循环就落在这三个动作上：
 *   算 → 记（remember）→ 下次重算比对（recall 的 miss/hit）→ 不一致就报（conflict）→ 校准
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parse, simp, show } from './calculus.js';

let MEM = null;          // { records: {...}, stats: {...} }
let FILE = null;
let DIRTY = false;

/** 把 core/calc_memory.json 的内容交给记忆模块。不接也能跑，只是记不住。 */
export function setMemory(data, file = null) {
  MEM = data && typeof data === 'object' ? data : null;
  if (MEM && !MEM.records) MEM.records = {};
  if (MEM && !MEM.stats) MEM.stats = { records: 0, verified: 0, conflicts: 0 };
  FILE = file;
  DIRTY = false;
}

/** 规范化成记忆的键：式子写成什么样都行，比的是化简后的规范形式。 */
export function memKey(src, v = 'x') {
  try { return show(simp(parse(src))) + '@' + v; } catch (_) { return null; }
}

/** 查一条记忆。没接过记忆模块时永远返回 null —— 那就是每次重算。 */
export function recall(src, v = 'x') {
  if (!MEM) return null;
  const k = memKey(src, v);
  if (!k) return null;
  return MEM.records[k] || null;
}

/**
 * 记一条演算。
 *   已经有的记录不覆盖结果，只累加次数 —— 结果该由重算决定，不由「上次是什么」决定。
 *   如果这次算出来的跟记忆里不一样，那就是冲突：要么当时错了，要么现在错了。
 *   不静默采信任何一边，两边都留着，等人来判。
 */
export function remember(src, v, result, rules = [], roots = []) {
  if (!MEM) return null;
  const k = memKey(src, v);
  if (!k) return null;
  const now = new Date().toISOString();
  const old = MEM.records[k];

  if (!old) {
    MEM.records[k] = {
      input: src, var: v, result,
      rules: [...new Set(rules)],
      roots: [...new Set(roots)],
      count: 1,
      verified: false,
      first_at: now, last_at: now,
    };
    MEM.stats.records = Object.keys(MEM.records).length;
    DIRTY = true;
    return { kind: 'new' };
  }

  old.count++;
  old.last_at = now;
  DIRTY = true;

  if (old.result !== result) {
    // 冲突：同一个式子两次算出不同结果。
    //   不覆盖、不报警式地改，只记下来 —— 这是「被判定」环节，得由对账来裁。
    old.conflict = old.conflict || [];
    old.conflict.push({ at: now, was: old.result, now: result });
    MEM.stats.conflicts = (MEM.stats.conflicts || 0) + 1;
    return { kind: 'conflict', was: old.result, now: result };
  }

  // 结果一致但还没对过账 —— 一致性不等于正确，两个一样的错也是错。
  //   只把这次用到的法则并进去，不改 verified。
  for (const r of rules) if (!old.rules.includes(r)) old.rules.push(r);
  for (const r of roots) if (!old.roots.includes(r)) old.roots.push(r);
  return { kind: old.verified ? 'hit_verified' : 'hit_unverified' };
}

/**
 * 对账结果回填。只有这里能把 verified 置 true。
 *   为什么卡这么死：记忆一旦被当成可信，错的就会一直错下去。
 *   唯一能升格的路径是「拿积分反推回来对上了」—— 那是独立于求导本身的检验。
 */
export function verify(src, v, ok, note = '') {
  if (!MEM) return false;
  const k = memKey(src, v);
  if (!k || !MEM.records[k]) return false;
  const rec = MEM.records[k];
  if (ok) {
    if (!rec.verified) MEM.stats.verified = (MEM.stats.verified || 0) + 1;
    rec.verified = true;
    rec.verified_at = new Date().toISOString();
    if (note) rec.verified_note = note;
  } else {
    rec.verified = false;
    rec.failed_at = new Date().toISOString();
    if (note) rec.failed_note = note;
  }
  DIRTY = true;
  return true;
}

/** 还没对过账的记录 —— 这些是「我以为会了，但没验过」的部分。 */
export function unverified() {
  if (!MEM) return [];
  return Object.entries(MEM.records)
    .filter(([, r]) => !r.verified)
    .map(([k, r]) => ({ key: k, ...r }));
}

/** 出过冲突的记录 —— 这些是「我两次算得不一样」的部分。 */
export function conflicts() {
  if (!MEM) return [];
  return Object.entries(MEM.records)
    .filter(([, r]) => r.conflict && r.conflict.length)
    .map(([k, r]) => ({ key: k, ...r }));
}

export function memStats() {
  if (!MEM) return null;
  return { ...MEM.stats, records: Object.keys(MEM.records).length };
}

/** 落盘。只在显式调用时写，不在每次 d() 时写 —— 每次运算都写文件是另一种浪费。 */
export function saveMemory(file = FILE) {
  if (!MEM || !file || !DIRTY) return false;
  const out = { ...MEM, stats: memStats() };
  writeFileSync(file, JSON.stringify(out, null, 2), 'utf-8');
  DIRTY = false;
  return true;
}

/** 从文件读。文件不在就当空记忆 —— 第一次跑本来就什么都还没记住。 */
export function loadMemory(file) {
  if (!existsSync(file)) return null;
  try { return JSON.parse(readFileSync(file, 'utf-8')); } catch (_) { return null; }
}
