import fs from 'fs';
import { parse, instantiate, varsOf, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { forwardOnce } from './refute.js';

/* 「能不能合并」的检验器 v2
 *
 * v1 犯的错：想「给定结论反查前提」，但法则里的中间变量（比如「一垂则全垂」里的 ?a）
 *   没法反查 —— 它是自由的，得枚举。结果一条都匹配不上。
 *
 * v2 换成正向推：从结构事实出发，每轮跑一次 forwardOnce，记录新增结论。
 *   然后对照沉淀库，看每条沉淀是在第几轮冒出来的。
 *
 * 这个实验回答的是：沉淀到底是「新知识」还是「已有法则的实例」？
 *   第 1 轮就出现 → 已有法则的直接实例，理论上不需要沉淀，只是搜索没找到
 *   第 N 轮出现   → N 步推论
 *   从没出现     → 义原真的缺东西
 */

const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const arr = Array.isArray(SEM) ? SEM : Object.values(SEM);
const laws = lawsFrom(arr, ['solid_']).filter(l => l.key !== 'rule_line_in_face|线在面内');

const SYM = new Set(['perp_ll','para_ll','meet','perp_pp','para_pp']);
const withSym = f => {
  const out=[f]; const p=parse(f);
  if (p && SYM.has(p.pred) && p.args.length===2 && p.args[0]!==p.args[1])
    out.push(`${p.pred}(${p.args[1]}, ${p.args[0]})`);
  return out;
};

const base = solidFacts('cube');
const derived = JSON.parse(fs.readFileSync('/tmp/derived_cube.json','utf8'));
const target = new Set();
for (const f of derived) for (const g of withSym(f)) target.add(g);

// 公理先摊开
const axioms = [];
for (const law of laws) {
  if (law.premises.length) continue;
  if (varsOf(law.concludes).length) continue;
  axioms.push(...withSym(law.concludes));
}

let cur = [...new Set([...base, ...axioms])];
console.log(`起点：结构事实 ${base.length} + 零前提公理 ${axioms.length} = ${cur.length}`);
console.log(`待检验沉淀（对称展开）${target.size}\n`);

// 第 0 轮：沉淀里本来就有的
const level = new Map();
for (const f of target) if (cur.includes(f)) level.set(f, 0);

let round = 0;
const MAX = 8;
while (round < MAX) {
  round++;
  const added = forwardOnce(cur, laws, 400);
  if (!added.length) { console.log(`第 ${round} 轮无新增，收敛`); break; }
  cur = [...cur, ...added];
  let hit = 0;
  for (const f of added) if (target.has(f) && !level.has(f)) { level.set(f, round); hit++; }
  console.log(`第 ${round} 轮：新增 ${added.length} 条结论，其中命中沉淀 ${hit} 条  （池 ${cur.length}）`);
}

const missed = [...target].filter(f => !level.has(f));
const byLevel = {};
for (const [, v] of level) byLevel[v] = (byLevel[v]||0)+1;
console.log(`\n沉淀按「几步推出」分布：`, byLevel);
console.log(`推不出的 ${missed.length} 条`);

// 按「第 1 轮的法则」归并 —— 这就是合并的样子
const byLaw = {};
for (const [f, v] of level) {
  if (v === 0) { byLaw['结构事实已有'] = (byLaw['结构事实已有']||0)+1; continue; }
}

if (missed.length) {
  console.log('\n推不出的样例：');
  for (const f of missed.slice(0, 30)) console.log(`  ${f}`);
}
