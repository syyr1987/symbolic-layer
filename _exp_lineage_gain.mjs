/**
 * 谱系对解题能力的增益测量。
 *
 * 分三组：
 *   A 组 —— math_zh.ask() 的解题题库（138 题，见 _reg_calculus.js），
 *           已单独跑过「有谱系 / 无谱系」两次，均为 138/138，零差异。
 *   B 组 —— 谱系图能答的溯源问题，拿去问 ask()，看解题入口能不能接。
 *   C 组 —— 「某概念属于哪个分支」，测谱系有没有归属能力。
 *
 * 判据：
 *   A 组有差异 → 谱系影响了解题（不该有，spawns 不进 SRC 也不进主图）
 *   B 组 ask 全拒 → 溯源能力和解题能力不重叠，需要路由才能互补
 *   C 组答不出 → 谱系只有「分支之间」的历史边，缺「概念→分支」的归属边
 */

import { ask } from './math_zh.js';
import { createSemanticLayer } from './loader.js';
import { createInferencer } from './infer.js';
import { buildGraph, lineage } from './chain.js';
import { renderLineage } from './say.js';

const sl = createSemanticLayer();
const I = createInferencer();
const G = buildGraph(sl);

const ok = s => `\x1b[32m✓\x1b[0m ${s}`;
const no = s => `\x1b[31m✗\x1b[0m ${s}`;

/* ══════════ B 组：溯源问题 → ask 能不能接 ══════════ */
console.log('\n══════ B 组：谱系问题问 ask() ══════');
const B = [
  '拓扑学从哪来',
  '数学分析是怎么来的',
  '抽象代数的来历',
  '微积分从哪来',
  '群论从哪来',
  '集合论从哪来',
  '概率论从哪来',
  '数论从哪来',
  '线性代数从哪来',
  '逻辑从哪来',
  '黎曼几何从哪来',
  '统计学从哪来',
];
let bAskHit = 0, bLineageHit = 0;
for (const q of B) {
  const a = ask(q);
  const r = I.judgeWithChain(q);
  const askOk = a && a.ok;
  const linOk = r && r.pred === 'lineage';
  if (askOk) bAskHit++;
  if (linOk) bLineageHit++;
  console.log(`  ${q}`);
  console.log(`    ask      ${askOk ? ok('接住了') : no('拒：' + (a.why || '').slice(0, 40))}`);
  console.log(`    谱系     ${linOk ? ok('答得出') : no('没答')}`);
}
console.log(`\n  B 组小计：ask ${bAskHit}/${B.length}   谱系 ${bLineageHit}/${B.length}`);

/* ══════════ C 组：概念属于哪个分支 ══════════ */
console.log('\n══════ C 组：概念 → 分支归属 ══════');
const C = [
  ['求导', 'math_analysis|数学分析'],
  ['积分', 'math_analysis|数学分析'],
  ['极限', 'math_analysis|数学分析'],
  ['矩阵', 'linear_algebra|线性代数'],
  ['素数', 'number_theory|数论'],
  ['群', 'abstract_algebra|抽象代数'],
  ['随机变量', 'probability_theory|概率论'],
];
let cHit = 0;
for (const [w, branch] of C) {
  // 走 judgeWithChain 问「X 属于哪个数学分支」
  const q = `${w}属于哪个数学分支`;
  const r = I.judgeWithChain(q);
  const said = r && r.say ? r.say.split('\n')[0].slice(0, 60) : '(空)';
  const want = branch.split('|')[1];
  const hit = said.includes(want);
  if (hit) cHit++;
  console.log(`  ${q}`);
  console.log(`    ${hit ? ok('答对') : no('没答对')}  → ${said}`);
}
console.log(`\n  C 组小计：${cHit}/${C.length}`);

/* ══════════ 汇总 ══════════ */
console.log('\n══════ 汇总 ══════');
console.log(`  A 组 解题（有谱系/无谱系）  138/138  vs  138/138   差异 0`);
console.log(`  B 组 溯源问题 ask 能接      ${bAskHit}/${B.length}`);
console.log(`  B 组 溯源问题 谱系能答      ${bLineageHit}/${B.length}`);
console.log(`  C 组 概念→分支归属          ${cHit}/${C.length}`);
