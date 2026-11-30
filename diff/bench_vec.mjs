/**
 * 阶段 1 性能对撞：可微版不能比原版慢。
 *
 * 注意比法：
 *   vecOf 原版带递归 cache，单次查表命中是 O(1) 对象拷贝；
 *   可微版把整表预建成 Float64Array，单次是 O(9) 连续读。
 *   所以既要看「单次」，也要看「建表摊销后」。
 */

import fs from 'node:fs';
import { AXES, DIM, vecOf, euclid, classify } from '../sememe_vector.js';
import {
  encodeWord, charDeltaHW, buildVecTable, vecAt,
  cosineHW, euclidHW, classifyScoresHW, argmaxClass,
} from './sememe_vector_hw.mjs';

const raw = JSON.parse(fs.readFileSync(new URL('../core/sememes.json', import.meta.url), 'utf8'));
const S = raw.entries || raw;
const keys = Object.keys(S);
const words = [];
for (const k of keys) { const z = S[k] && S[k].zh; if (z && z.length >= 2) words.push(z); }

const toArr = v => AXES.map(a => v[a.key] || 0);
function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const ax of AXES) { const x = a[ax.key], y = b[ax.key]; dot += x * y; na += x * x; nb += y * y; }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

function time(label, n, fn) {
  fn(); // 预热
  const t0 = process.hrtime.bigint();
  const r = fn();
  const t1 = process.hrtime.bigint();
  const ms = Number(t1 - t0) / 1e6;
  console.log(`${label.padEnd(34)} ${ms.toFixed(2).padStart(9)} ms  ${(ms / n * 1000).toFixed(3)} µs/次`);
  return { ms, r };
}

console.log(`义原 ${keys.length} · 词 ${words.length}\n`);

// ① 建表（一次性）
const tBuild = time('buildVecTable（一次性）', keys.length, () => buildVecTable(S));
const tbl = tBuild.r;

// ② 单次查坐标（都传输出缓冲，公平比）
{
  const buf = new Float64Array(DIM);
  // 冷 cache：每次都是真算，这才是可微版要替掉的那条路
  time('vecOf 单次（冷 cache）', 2000, () => {
    for (let i = 0; i < 2000; i++) vecOf(keys[i % keys.length], S, new Map());
  });
  time('vecAt 单次（传 buf）', 1e5, () => {
    for (let i = 0; i < 1e5; i++) vecAt(tbl, i % keys.length, buf);
  });
}

// ③ 全表批量：原版冷 cache vs 可微版（建表摊销已算过，这里只看读）
{
  time('vecOf 全表（冷 cache）', keys.length, () => {
    const c = new Map();
    for (const k of keys) vecOf(k, S, c);
  });
  time('vecAt 全表（读）', keys.length, () => {
    for (let i = 0; i < keys.length; i++) vecAt(tbl, i);
  });
}

// ④ charDelta
{
  time('charDeltaHW 全部词', words.length, () => {
    for (const w of words) charDeltaHW(encodeWord(w));
  });
}

// ⑤ cosine 3000 对
{
  const N = 3000;
  const c = new Map();
  time('cosine 原版', N, () => {
    for (let i = 0; i < N; i++) cosine(vecOf(keys[i % keys.length], S, c), vecOf(keys[(i * 7 + 3) % keys.length], S, c));
  });
  const buf = new Float64Array(DIM);
  time('cosineHW', N, () => {
    for (let i = 0; i < N; i++) cosineHW(vecAt(tbl, i % keys.length, buf), vecAt(tbl, (i * 7 + 3) % keys.length, buf));
  });
}

// ⑥ euclid 3000 对
{
  const N = 3000;
  const c = new Map();
  time('euclid 原版', N, () => {
    for (let i = 0; i < N; i++) euclid(vecOf(keys[i % keys.length], S, c), vecOf(keys[(i * 11 + 5) % keys.length], S, c));
  });
  const buf = new Float64Array(DIM);
  time('euclidHW', N, () => {
    for (let i = 0; i < N; i++) euclidHW(vecAt(tbl, i % keys.length, buf), vecAt(tbl, (i * 11 + 5) % keys.length, buf));
  });
}

// ⑦ classify
{
  time('classify 原版（全部词）', words.length, () => {
    for (const w of words) classify(w, S);
  });
  const zh2key = new Map();
  for (const k of keys) { const z = S[k] && S[k].zh; if (z && !zh2key.has(z)) zh2key.set(z, k); }
  const buf = new Float64Array(DIM);
  time('classifyScoresHW（全部词）', words.length, () => {
    for (const w of words) { const k = zh2key.get(w); if (k) classifyScoresHW(vecAt(tbl, tbl.idx.get(k), buf)); }
  });
}

console.log(`\n建表 ${tBuild.ms.toFixed(1)} ms，摊销到 ${keys.length} 次查询 = ${(tBuild.ms / keys.length * 1000).toFixed(3)} µs/次`);
