import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const L=new Set(), P=new Set();
for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m){L.add(m[1]);P.add(m[2]);} }
const lines=[...L].sort(), planes=[...P].sort();
const targets = ['perp_lp(AC1, BDA1)','perp_lp(BD1, ACB1)','perp_lp(CA1, AB1D1)','perp_lp(DB1, ACD1)',
                 'perp_lp(AC1, CB1D1)','perp_lp(BD1, DA1C1)','perp_lp(CA1, BDC1)','perp_lp(DB1, BA1C1)'];

// 池：先沉淀所有 perp_ll / para_ll（这些是浅的）
const pool = new Set(facts);
const cache = new Map();
const SYM=new Set(['perp_ll','para_ll','meet']);
const add=(set,f)=>{set.add(f);const m=/^(\w+)\(([^,]+), ([^)]+)\)$/.exec(f);
  if(m&&SYM.has(m[1]))set.add(`${m[1]}(${m[3]}, ${m[2]})`);};

const t0=Date.now();
// 轮 1：所有 perp_ll / para_ll（深度 4 内）
let n1=0;
const BODY = ['AC1','BD1','CA1','DB1'];
for (const b of BODY) for (const x of lines) {
  if (x === b) continue;
  for (const pred of ['perp_ll','para_ll']) {
    const g = pred === 'perp_ll' ? `perp_ll(${b}, ${x})` : `para_ll(${b}, ${x})`;
    if (pool.has(g)) continue;
    const r=prove(g, [...pool], laws, {maxDepth:4, maxNodes:2500, cache, invalid});
    if (r.ok) { add(pool,g); n1++; }
  }
}
console.log(`沉淀 perp_ll/para_ll：${n1} 条，池 ${facts.length} → ${pool.size}，${Date.now()-t0}ms`);

// 轮 2：8 个目标
let ok=0;
for (const g of targets) {
  const t=Date.now();
  const r=prove(g, [...pool], laws, {maxDepth:5, maxNodes:4000, cache, invalid});
  console.log(`  ${g}  ${Date.now()-t}ms  ${r.ok?r.steps.length+'步 ✓':'失败'}`);
  if (r.ok) ok++;
}
console.log(`\n8 个目标：证出 ${ok} 个，总耗时 ${Date.now()-t0}ms`);
