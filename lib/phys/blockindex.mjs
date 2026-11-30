// 事实层块索引 + 两跳线索扩充检索
//
// 为什么需要这个：route.mjs 的 pickRoute 是「query → 单个 route」单跳，
// 一道题往往涉及多个知识块，单 route 表达不了。但直接对全部块做 BM25 也不行 ——
// 结构块（ROUTES / LAYERS / CONCEPT_MAP）天生是术语罗列，词密度高，稳定占住第 2-3 名，
// 把真正的知识块往后挤一位。
//
// 关键认识（2026-11-30 主人指出）：结构块不是噪声，是索引。
// 命中结构块 = 拿到地图 —— ROUTES 带 151 条 terms，LAYERS 的判据是一串 | 分隔的词，
// CONCEPT_MAP 带 35 个概念词。把这些线索里被 query 命中的词拼回 query，
// 再只在内容块上排序，实测（选必1 四章 65 题）：
//   R@5  40.0% → 53.8%（+13.8 点）
//   R@12 76.9% → 84.6%（+7.7 点）
//   候选精确率 12.7% → 17.9%
// 比「直接过滤掉结构块」还好（过滤版 R@12 = 78.5%）。
//
// 所以结构块一个都不删，它专职当索引。

import { tokenize, BM25 } from "../../../dsh-linghun-assembler/bm25.js";

// 结构块：只当索引，不进最终候选
// 注意 UNIT_.* 里 UNIT_OPENING 是单元开篇、属于内容，这里一并排掉是已知误伤，待细分
export const STRUCT_RE = /^(ROUTES|LAYERS|HINT|CONCEPT_MAP|NUM_LIST|LFF|NMF|Q4F|TF|UNIT_.*|CROSS_LAYER)$/;

/** 把任意导出值拍平成可检索文本。 */
export function toText(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(toText).join(" ");
  if (typeof v === "object") return Object.entries(v).map(([k, x]) => `${k}${toText(x)}`).join(" ");
  return String(v);
}

function walkStrings(v, out) {
  if (v == null) return;
  if (typeof v === "string") { out.push(v); return; }
  if (Array.isArray(v)) { for (const x of v) walkStrings(x, out); return; }
  if (typeof v === "object") { for (const x of Object.values(v)) walkStrings(x, out); return; }
}

/**
 * 从一章的导出里抽线索词。
 *
 * 五个来源，按覆盖度排序 —— 39 章里只有 9 章有 ROUTES，所以后三个才是主力：
 *   1. ROUTES[].terms        —— 触发词表（9 章有）
 *   2. LAYERS[].判据          —— | 分隔的词串（9 章有）
 *   3. CONCEPT_MAP 递归       —— 字段名各章不统一（概念 / center+branches / 中心概念+上游+下游+关键量），
 *                                所以不能按字段名取，只能递归抽所有字符串
 *   4. TERM_LIST[].术语       —— 术语定义表（39 章全有，最稳）
 *   5. UNIT_SUMMARY.items[].name —— 章后小结条目名
 *
 * 长句按标点切碎再收，长度限 2-12 —— 太短会乱触发，太长 query 里不会原样出现。
 */
export function collectClues(M) {
  const raw = [];
  if (Array.isArray(M.ROUTES)) {
    for (const r of M.ROUTES) if (Array.isArray(r.terms)) raw.push(...r.terms);
  }
  if (Array.isArray(M.LAYERS)) {
    for (const L of M.LAYERS) if (L && L.判据) raw.push(...String(L.判据).split("|"));
  }
  if (M.CONCEPT_MAP) walkStrings(M.CONCEPT_MAP, raw);
  if (Array.isArray(M.TERM_LIST)) {
    for (const t of M.TERM_LIST) if (t && t.术语) raw.push(String(t.术语));
  }
  if (M.UNIT_SUMMARY && Array.isArray(M.UNIT_SUMMARY.items)) {
    for (const it of M.UNIT_SUMMARY.items) if (it && it.name) raw.push(String(it.name));
  }

  const out = new Set();
  for (const s of raw) {
    const t = String(s).trim();
    if (!t) continue;
    const parts = t.length <= 12 ? [t] : t.split(/[，、；：。|｜（）()「」【】]/);
    for (const p of parts) {
      const w = p.trim();
      // 纯编号（13.2 / 4.1.3）不是线索词，扩充进去只会污染 query
      if (/^[\d.．\-－]+$/.test(w)) continue;
      if (w.length >= 2 && w.length <= 12) out.add(w);
    }
  }
  return [...out];
}

/**
 * 建一章的块索引。
 * SECTION_*（节摘要）和 EXERCISES_*（题目）不进索引 —— 前者是目录级摘要，后者是 query 来源。
 */
export function buildIndex(M, { file = "" } = {}) {
  const blocks = [];
  for (const k of Object.keys(M)) {
    if (typeof M[k] === "function") continue;
    // 题目集合有两种命名：EXERCISES_41（xb1）和 S1_EXERCISES / REVIEW_EXERCISES（8a、9）
    // 节摘要有 SECTION_41（xb1）和 S1_INTRO（8a）—— 前者是目录级摘要不进索引，
    // 后者是节导语、有内容，保留。
    if (k.startsWith("EXERCISES_") || k.startsWith("SECTION_")) continue;
    if (/_EXERCISES$/.test(k) || k === "REVIEW_EXERCISES") continue;
    const text = toText(M[k]);
    if (text.trim().length < 20) continue;
    blocks.push({ key: k, text, struct: STRUCT_RE.test(k) });
  }
  const bm = new BM25(blocks.map((b) => b.text));
  return {
    file,
    blocks,
    bm,
    clues: collectClues(M),
    contentIdx: blocks.map((b, i) => (b.struct ? -1 : i)).filter((i) => i >= 0),
  };
}

/**
 * 两跳检索。
 *
 * 一跳：全块 BM25 取 top `expandTop`。
 * 若其中命中结构块 → 从线索池取被 query 命中的词，拼回 query。
 * 二跳：用扩充后的 query 只在内容块上排序，返回 top `k`。
 *
 * 返回里保留 expanded / firstHop / structHit，方便调用方看全链路、也方便调试「为什么这次没扩充」。
 */
export function search(index, query, { k = 12, expandTop = 5 } = {}) {
  const { bm, blocks, clues, contentIdx } = index;
  const qt = tokenize(query);
  const s1 = blocks.map((_, i) => bm.score(qt, i));
  const order1 = blocks
    .map((_, i) => i)
    .filter((i) => s1[i] > 0)
    .sort((a, b) => s1[b] - s1[a]);
  const firstHop = order1.slice(0, expandTop);
  const structHit = firstHop.some((i) => blocks[i].struct);

  const expanded = structHit ? clues.filter((c) => query.includes(c)) : [];
  const qt2 = expanded.length ? tokenize(query + " " + expanded.join(" ")) : qt;

  const s2 = blocks.map((_, i) => bm.score(qt2, i));
  const hits = contentIdx
    .filter((i) => s2[i] > 0)
    .sort((a, b) => s2[b] - s2[a])
    .slice(0, k)
    .map((i, n) => ({ key: blocks[i].key, score: s2[i], rank: n + 1 }));

  return {
    hits,
    expanded,
    firstHop: firstHop.map((i) => blocks[i].key),
    structHit,
  };
}
