// lib/phys/blockindex.mjs 自检 —— 两跳线索扩充是否真的把金标往前提
//
// 金标：教材目录（SECTION_XX.小节）↔ 块名（ROUTES.name）最长公共子串 ≥ 4
// 这套金标零人工标注，规则可复算，65 题有效。

import { buildIndex, search, toText } from "./lib/phys/blockindex.mjs";
import { tokenize, BM25 } from "../dsh-linghun-assembler/bm25.js";

const dir = "./phys";
const FILES = ["phys_xb1_u1.mjs", "phys_xb1_u2.mjs", "phys_xb1_u3.mjs", "phys_xb1_u4.mjs"];

let pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log("  ✗ " + msg); } };

function lcs(a, b) {
  let best = 0;
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < b.length; j++) {
      let k = 0;
      while (a[i + k] && a[i + k] === b[j + k]) k++;
      if (k > best) best = k;
    }
  return best;
}

const cases = [];
for (const FILE of FILES) {
  const M = await import(`file://${process.cwd()}/${dir}/${FILE}`);
  const idx = buildIndex(M, { file: FILE });

  // 索引基本形状
  ok(idx.blocks.length > 20, `${FILE} 块数过少: ${idx.blocks.length}`);
  ok(idx.blocks.some((b) => b.struct), `${FILE} 没识别出结构块`);
  ok(idx.blocks.some((b) => !b.struct), `${FILE} 没有内容块`);
  ok(idx.clues.length > 50, `${FILE} 线索池过小: ${idx.clues.length}`);
  ok(!idx.blocks.some((b) => b.key.startsWith("EXERCISES_")), `${FILE} 题目混进索引`);
  ok(!idx.blocks.some((b) => b.key.startsWith("SECTION_")), `${FILE} 节摘要混进索引`);

  // 金标：节 → 内容块
  const nameOf = new Map((M.ROUTES || []).map((r) => [r.key, r.name]));
  const secs = Object.keys(M).filter((k) => k.startsWith("SECTION_"));
  const sec2blocks = new Map();
  for (const sk of secs) {
    const topics = Array.isArray(M[sk].小节) ? M[sk].小节 : [];
    const bl = new Set();
    for (const b of idx.blocks) {
      if (b.struct) continue;
      const nm = nameOf.get(b.key);
      if (!nm) continue;
      for (const tp of topics) if (lcs(nm, tp) >= 4) { bl.add(b.key); break; }
    }
    sec2blocks.set(sk, [...bl]);
  }

  // 题 → 金标
  for (const k of Object.keys(M)) {
    const m = k.match(/^EXERCISES_(\d{2})$/);
    if (!m || !Array.isArray(M[k])) continue;
    const gold = sec2blocks.get(`SECTION_${m[1]}`) || [];
    if (!gold.length) continue;
    for (const it of M[k]) if (it.question) cases.push({ q: it.question, gold: new Set(gold), idx });
  }
}

console.log(`自检题: ${cases.length}`);

// 两跳 vs 单跳对照
function evalRun(label, fn) {
  const hh = { 1: 0, 3: 0, 5: 0, 8: 0, 12: 0 };
  let prec = 0;
  for (const c of cases) {
    const keys = fn(c);
    const first = keys.findIndex((k) => c.gold.has(k));
    const rank = first >= 0 ? first + 1 : Infinity;
    for (const k of [1, 3, 5, 8, 12]) if (rank <= k) hh[k]++;
    prec += keys.filter((k) => c.gold.has(k)).length / Math.max(1, keys.length);
  }
  const n = cases.length;
  const r = {};
  for (const k of [1, 3, 5, 8, 12]) r[k] = +(hh[k] / n * 100).toFixed(1);
  console.log(`  ${label}: ` + [1, 3, 5, 8, 12].map((k) => `R@${k}=${r[k]}%`).join("  ") + `  精确=${(prec / n * 100).toFixed(1)}%`);
  return { r, prec: prec / n * 100 };
}

console.log("\n【对照】");
const single = evalRun("单跳 top12（全部块）", (c) => {
  const { bm, blocks } = c.idx;
  const qt = tokenize(c.q);
  const s = blocks.map((_, i) => bm.score(qt, i));
  return blocks.map((_, i) => i).filter((i) => s[i] > 0).sort((a, b) => s[b] - s[a]).slice(0, 12).map((i) => blocks[i].key);
});
const two = evalRun("两跳（blockindex.search）", (c) => search(c.idx, c.q, { k: 12 }).hits.map((h) => h.key));

// 判据：两跳必须显著优于单跳
ok(two.r[5] > single.r[5] + 5, `R@5 提升不足: ${single.r[5]} → ${two.r[5]}`);
ok(two.r[12] > single.r[12] + 3, `R@12 提升不足: ${single.r[12]} → ${two.r[12]}`);
ok(two.prec > single.prec, `候选精确率没提升: ${single.prec.toFixed(1)} → ${two.prec.toFixed(1)}`);

// 边界
console.log("\n【边界】");
{
  const idx = cases[0].idx;
  const empty = search(idx, "", { k: 12 });
  ok(empty.hits.length === 0, "空 query 不该有命中");
  ok(empty.expanded.length === 0, "空 query 不该扩充");

  const gibberish = search(idx, "zzzzqqqxxx", { k: 12 });
  ok(gibberish.hits.length === 0, "乱码不该有命中");

  const noStruct = search(idx, "折射率", { k: 12, expandTop: 1 });
  ok(Array.isArray(noStruct.firstHop) && noStruct.firstHop.length <= 1, "expandTop=1 时一跳只该有 1 个");

  const r = search(idx, "筷子在水里看起来弯折", { k: 12 });
  ok(Array.isArray(r.expanded), "expanded 必须是数组");
  ok(r.hits.every((h) => h.rank >= 1), "rank 必须从 1 开始");
  ok(r.hits.every((h, i) => i === 0 || h.score <= r.hits[i - 1].score), "命中必须按分数降序");
  ok(r.hits.every((h) => idx.blocks.find((b) => b.key === h.key).struct === false), "结果里不许出现结构块");
}

console.log(`\n${fail === 0 ? "✓ 全绿" : "✗ 有失败"}  ${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
