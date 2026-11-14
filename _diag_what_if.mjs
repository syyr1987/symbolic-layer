/**
 * 假设把 sq 当「题面给定」，搜出率变成多少。
 *
 * 为什么单独试这一个：sq 在全库 premises 里出现 64 次，是最高频的谓词。
 * 它断，等于地基断 —— 27 条搜不出的法则里有 11 条直接卡在它上面，
 * 而 congruent_tri、rhombus_quad 这些又都卡在 sq 的下游。
 *
 * 但 sq 有两重身份：题目给点坐标就能算（题面），也能由勾股定理推出来（推导）。
 * given_predicates 只能二选一，这是设计缺陷。先量清楚影响有多大，再决定怎么修。
 */
import fs from 'fs';
import { attention } from './sememe_attention.mjs';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = j.entries;
const withConc = Object.entries(E).filter(([, e]) => e.concludes);

const trials = [
  ['现状', []],
  ['sq 当给定', ['sq']],
  ['sq + congruent_tri 当给定', ['sq', 'congruent_tri']],
  ['sq + congruent_tri + rhombus_quad + square_quad', ['sq', 'congruent_tri', 'rhombus_quad', 'square_quad']],
];

console.log('=== 把哪些谓词当「题面给定」，搜出率怎么变 ===\n');
for (const [name, extra] of trials) {
  let found = 0, runnable = 0;
  for (const [, e] of withConc) {
    const r = attention(e.concludes, { given: extra });
    if (r.found) { found++; if (r.runnable) runnable++; }
  }
  const n = withConc.length;
  console.log(`  ${name.padEnd(44)} 搜得出 ${String(found).padStart(3)}/${n} ${(found / n * 100).toFixed(1).padStart(5)}%   能跑 ${runnable}`);
}

// sq 的产出者是谁，它们自己为什么断
console.log('\n=== sq 的产出者，以及它们自己卡在哪 ===');
for (const [k, e] of Object.entries(E)) {
  if (!e.concludes || !/^sq\s*\(/.test(e.concludes)) continue;
  const r = attention(e.concludes);
  console.log(`  ${k}`);
  console.log(`    前提：${(e.premises || []).join('  ') || '（空）'}`);
  console.log(`    自搜：${r.found ? r.chain.map(s => s.zh).join(' → ') : '✗ 搜不出'}`);
}
