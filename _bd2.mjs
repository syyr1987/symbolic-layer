import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const SYM=new Set(['perp_ll','para_ll','meet','perp_pp','para_pp']);
const add=(set,f)=>{set.add(f);const m=/^(\w+)\(([^,]+), ([^)]+)\)$/.exec(f);
  if(m&&SYM.has(m[1]))set.add(`${m[1]}(${m[3]}, ${m[2]})`);};

const kind = process.argv[2] || 'cube';
const phase = process.argv[3] || 'll';
const facts = solidFacts(kind);
const invalid = makeInvalid(facts);
const L=new Set(), P=new Set();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m){L.add(m[1]);P.add(m[2]);} }
const lines=[...L].sort(), planes=[...P].sort();
const cache = new Map();
const pool = new Set(facts);
const t0=Date.now();

let batch=[], d=4;
if (phase==='ll') {
  for (let i=0;i<lines.length;i++) for (let j=i+1;j<lines.length;j++)
    { batch.push(`perp_ll(${lines[i]}, ${lines[j]})`); batch.push(`para_ll(${lines[i]}, ${lines[j]})`); }
} else if (phase==='lp') {
  d=5;
  for (const x of lines) for (const y of planes) { batch.push(`perp_lp(${x}, ${y})`); batch.push(`para_lp(${x}, ${y})`); }
} else {
  d=5;
  for (let i=0;i<planes.length;i++) for (let j=i+1;j<planes.length;j++)
    { batch.push(`perp_pp(${planes[i]}, ${planes[j]})`); batch.push(`para_pp(${planes[i]}, ${planes[j]})`); }
}
console.log(`${kind} ${phase}：${batch.length} 个目标`);

// 若已有前序沉淀，先并入池
try {
  const prev = JSON.parse(fs.readFileSync(`/tmp/derived_${kind}.json`,'utf8'));
  for (const f of prev) add(pool, f);
  console.log(`  并入前序沉淀 ${prev.length} 条`);
} catch {}

let nf=0, nref=0, n=0;
for (const g of batch) {
  n++;
  if (pool.has(g) || invalid(g)) continue;
  const rf = refute(g, [...pool], laws, {rounds:1});
  if (rf.refuted) { nref++; continue; }
  const pr = prove(g, [...pool], laws, {maxDepth:d, maxNodes:1500, cache, invalid});
  if (pr.ok) { add(pool, g); nf++; }
  if (n % 200 === 0) console.log(`  ${n}/${batch.length}  证伪 ${nref}  新增 ${nf}  ${Date.now()-t0}ms`);
}
const out = [...pool].filter(f => !facts.includes(f));
fs.writeFileSync(`/tmp/derived_${kind}.json`, JSON.stringify(out, null, 1));
console.log(`${kind} ${phase} 完成：证伪 ${nref}，新增 ${nf}，池内派生 ${out.length}，${Date.now()-t0}ms`);
