import fs from 'fs';
import { parse, varsOf, lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { forwardOnce } from './refute.js';

const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const arr = Array.isArray(SEM) ? SEM : Object.values(SEM);
const laws = lawsFrom(arr, ['solid_']).filter(l => l.key !== 'rule_line_in_face|线在面内');
const SYM = new Set(['perp_ll','para_ll','meet','perp_pp','para_pp']);
const withSym = f => { const out=[f]; const p=parse(f);
  if (p && SYM.has(p.pred) && p.args.length===2 && p.args[0]!==p.args[1])
    out.push(`${p.pred}(${p.args[1]}, ${p.args[0]})`);
  return out; };

const base = solidFacts('cube');
const derived = JSON.parse(fs.readFileSync('/tmp/derived_cube.json','utf8'));
const target = new Set();
for (const f of derived) for (const g of withSym(f)) target.add(g);

const axioms = [];
for (const law of laws) { if (law.premises.length) continue;
  if (varsOf(law.concludes).length) continue; axioms.push(...withSym(law.concludes)); }

function run(seed) {
  let cur = [...new Set([...base, ...axioms, ...seed])];
  const level = new Map(); const byLaw = new Map(); const origin = new Map();
  for (const f of target) if (cur.includes(f)) level.set(f, 0);
  let round = 0;
  while (round < 8) {
    round++;
    const added = forwardOnce(cur, laws, 20000, origin);
    if (!added.length) break;
    cur = [...cur, ...added];
    for (const f of added) if (target.has(f) && !level.has(f)) {
      level.set(f, round);
      const law = origin.get(f) || '?';
      byLaw.set(law, (byLaw.get(law)||0)+1);
    }
  }
  return { level, byLaw, missed: [...target].filter(f=>!level.has(f)) };
}

const A = run([]);
console.log('=== 不加任何前置 ===');
const byL = {}; for (const [,v] of A.level) byL[v]=(byL[v]||0)+1;
console.log('按步数分布', byL, ' 推不出', A.missed.length);
console.log('\n第 1 轮覆盖沉淀最多的法则（这就是「合并成几条」的答案）：');
for (const [k,v] of [...A.byLaw].sort((a,b)=>b[1]-a[1])) console.log(`  ${v} 条  ←「${k}」`);

// 决定性验证：把 8 个体对角线结论当作已知，看 63 条能推出多少
const BODY = [
  'perp_lp(AC1, BDA1)','perp_lp(AC1, CB1D1)','perp_lp(BD1, ACB1)','perp_lp(BD1, DA1C1)',
  'perp_lp(CA1, AB1D1)','perp_lp(CA1, BDC1)','perp_lp(DB1, ACD1)','perp_lp(DB1, BA1C1)'
];
const seed = [];
for (const f of BODY) for (const g of withSym(f)) seed.push(g);

const B = run(seed);
console.log('\n=== 加上 8 个体对角线结论之后 ===');
const byL2 = {}; for (const [,v] of B.level) byL2[v]=(byL2[v]||0)+1;
console.log('按步数分布', byL2, ' 推不出', B.missed.length);
if (B.missed.length) { console.log('仍推不出：'); for (const f of B.missed) console.log('  '+f); }
