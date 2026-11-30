/**
 * 从事实层挖关系，并判定每条候选的性质。
 *
 * 挖的是集合包含：P 的每个实例都被 Q 覆盖。
 *   但集合包含不等于蕴含 —— 56 个三角形和 56 条内角和一一对应，
 *   于是 ang_tri_sum ⇒ tri 也"成立"。这不是法则，是样本里没有反例。
 *   所以每条候选都要过一遍推导记录，看它有没有推导支撑。
 *
 * 三类：
 *   derived  Q 的每条实例都是被 P（或含 P 的法则）推出来的 → 有推导支撑
 *   reversed P 的每条实例都是被 Q 推出来的 → 方向反了，这条是伪的
 *   chance   两边都没有推导记录 → 集合巧合，需要反例集才能判
 */
import { buildClosure } from '../closure.js';
import fs from 'node:fs';

const kind = process.argv[2] || 'cube';
const cl = buildClosure(kind);

const ATOM = /^[A-Za-z][A-Za-z0-9_]*$/;

const byPred = new Map();
for (const f of cl.facts) {
  const m = /^([a-z_0-9]+)\(([^)]*)\)$/.exec(f);
  if (!m) continue;
  const args = m[2].split(',').map(s => s.trim());
  if (!args.every(a => ATOM.test(a))) continue;
  if (!byPred.has(m[1])) byPred.set(m[1], new Set());
  byPred.get(m[1]).add(args.join(','));
}

/** 这条事实是谁推出来的：返回法则名，基础事实返回 null */
function makerOf(fact) {
  const pm = cl.proofMap.get(fact);
  return pm ? pm.law : null;
}

/** 这条法则的前提里有没有用到谓词 pred */
function lawUses(law, pred) {
  return (law.premises || []).some(p => p.startsWith(pred + '('));
}

const lawByName = new Map();
for (const [, v] of cl.proofMap) if (!lawByName.has(v.law)) lawByName.set(v.law, v);

const preds = [...byPred.keys()].filter(p => byPred.get(p).size >= 3);
const rows = [];

for (const p of preds) {
  const P = byPred.get(p);
  for (const q of preds) {
    if (p === q) continue;
    const Q = byPred.get(q);
    let hit = 0;
    for (const inst of P) if (Q.has(inst)) hit++;
    if (hit !== P.size) continue;

    // 判定：看 Q 的实例是不是 P 推出来的
    let qFromP = 0, qKnown = 0, pFromQ = 0, pKnown = 0;
    for (const inst of P) {
      const law = makerOf(`${q}(${inst})`);
      if (law) {
        qKnown++;
        if (lawUses(lawByName.get(law), p)) qFromP++;
      }
      const law2 = makerOf(`${p}(${inst})`);
      if (law2) pKnown++;
      if (law2 && lawUses(lawByName.get(law2), q)) pFromQ++;
    }
    let verdict;
    if (qKnown && qFromP === qKnown) verdict = 'derived';
    else if (pKnown && pFromQ === pKnown) verdict = 'reversed';
    else verdict = 'chance';

    rows.push({ p, q, n: P.size, m: Q.size, verdict,
      detail: { qKnown, qFromP, pKnown, pFromQ } });
  }
}

const order = { derived: 0, chance: 1, reversed: 2 };
rows.sort((a, b) => order[a.verdict] - order[b.verdict] || b.n - a.n);

const label = { derived: '有推导支撑', chance: '集合巧合', reversed: '方向反了' };
console.log(`═══ ${kind}：原子谓词 ${preds.length} 个，候选 ${rows.length} 条\n`);
for (const r of rows) {
  console.log(`  [${label[r.verdict]}] ${r.p} ⇒ ${r.q}   |P|=${r.n}  |Q|=${r.m}`);
}

fs.writeFileSync(new URL(`./mine_${kind}.json`, import.meta.url),
  JSON.stringify({ kind, total: cl.facts.length, rows }, null, 1));
