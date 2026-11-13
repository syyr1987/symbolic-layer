import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { factsFromShape } from './solid_prove.js';

const sem = JSON.parse(fs.readFileSync('core/sememes.json','utf8')).entries;
const laws = lawsFrom(sem, ['solid_']).filter(l => l.premises.length > 0);
const facts = factsFromShape('cube');
const factSet = new Set(facts);
console.log('facts', facts.length, 'laws', laws.length);

const POINT_RE = /[A-Z][0-9]*/g;
const ptsIn = new Map();
for (const f of facts) {
  const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
  if (!m) continue;
  const [, l, face] = m;
  if (!ptsIn.has(face)) ptsIn.set(face, new Set());
  for (const pt of l.match(POINT_RE) || []) ptsIn.get(face).add(pt);
}
const invalid = goal => {
  const m = /^perp_lp\(([^,]+), ([^)]+)\)$/.exec(String(goal));
  if (!m) return false;
  const [, l, face] = m;
  const pts = l.match(POINT_RE) || [];
  const fp = ptsIn.get(face);
  if (!fp || pts.length !== 2) return false;
  return pts.every(x => fp.has(x));
};

for (const g of ['perp_lp(BB1, ABCD)', 'perp_ll(AC, BB1)', 'perp_lp(AC, BB1D1D)']) {
  const t0 = Date.now();
  const r = prove(g, facts, laws, { invalid, maxNodes: 50000 });
  console.log(`\n${g}  ${Date.now()-t0}ms  ok=${r.ok}`);
  if (r.ok) console.log(r.steps.map((s,i)=>`  ${i+1}. ${s.goal} —— ${s.by}`).join('\n'));
}
