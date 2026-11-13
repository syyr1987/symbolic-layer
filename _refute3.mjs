import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);

// 线：从 in 事实里收集
const L = new Set(), P = new Set();
for (const f of facts) {
  const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
  if (m) { L.add(m[1]); P.add(m[2]); }
}
const lines=[...L].sort(), planes=[...P].sort();
const cache = new Map();
const t0=Date.now();
let ok=0, ref=0, unk=0;
const unknown=[];
for (const l of lines) for (const p of planes) {
  const g = `perp_lp(${l}, ${p})`;
  if (invalid(g)) continue;
  const pr = prove(g, facts, laws, { maxDepth: 5, maxNodes: 3000, cache, invalid });
  if (pr.ok) { ok++; continue; }
  const rf = refute(g, facts, laws, { rounds: 1 });
  if (rf.refuted) { ref++; continue; }
  unk++; unknown.push(g);
}
const ms=Date.now()-t0;
console.log(`线 ${lines.length} × 面 ${planes.length}，剪枝后目标数 ${ok+ref+unk}`);
console.log(`  证出   ${ok}`);
console.log(`  证伪   ${ref}`);
console.log(`  不知道 ${unk}`);
console.log(`耗时 ${ms}ms`);
fs.writeFileSync('/tmp/perp_lp_unknown.txt', unknown.join('\n'));
fs.writeFileSync('/tmp/perp_lp_stat.json', JSON.stringify({ok, ref, unk, ms}));
console.log(`\n不知道的 ${unk} 个已写入 /tmp/perp_lp_unknown.txt`);
