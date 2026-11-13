import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');

const out = {};
for (const kind of ['cube','cuboid']) {
  const facts = solidFacts(kind);
  const invalid = makeInvalid(facts);
  const L=new Set(), P=new Set();
  for (const f of facts) { const m=/^in\(([^,]+), ([^)]+)\)$/.exec(f); if(m){L.add(m[1]);P.add(m[2]);} }
  const lines=[...L].sort(), planes=[...P].sort();
  const cache = new Map();
  const pool = new Set(facts);
  const SYM=new Set(['perp_ll','para_ll','meet','perp_pp','para_pp']);
  const add=(set,f)=>{set.add(f);const m=/^(\w+)\(([^,]+), ([^)]+)\)$/.exec(f);
    if(m&&SYM.has(m[1]))set.add(`${m[1]}(${m[3]}, ${m[2]})`);};

  const t0=Date.now();
  let round=0;
  // 迭代加深：d 从 4 到 6，每轮把证出的沉淀进池
  for (let d=4; d<=6; d++) {
    round++;
    const fresh=[];
    for (const [pred, gen] of [
      ['perp_ll', () => { const a=[]; for(let i=0;i<lines.length;i++) for(let j=i+1;j<lines.length;j++) a.push(`perp_ll(${lines[i]}, ${lines[j]})`); return a; }],
      ['para_ll', () => { const a=[]; for(let i=0;i<lines.length;i++) for(let j=i+1;j<lines.length;j++) a.push(`para_ll(${lines[i]}, ${lines[j]})`); return a; }],
      ['perp_lp', () => lines.flatMap(x=>planes.map(y=>`perp_lp(${x}, ${y})`))],
      ['para_lp', () => lines.flatMap(x=>planes.map(y=>`para_lp(${x}, ${y})`))],
      ['perp_pp', () => { const a=[]; for(let i=0;i<planes.length;i++) for(let j=i+1;j<planes.length;j++) a.push(`perp_pp(${planes[i]}, ${planes[j]})`); return a; }],
      ['para_pp', () => { const a=[]; for(let i=0;i<planes.length;i++) for(let j=i+1;j<planes.length;j++) a.push(`para_pp(${planes[i]}, ${planes[j]})`); return a; }],
    ]) {
      for (const g of gen()) {
        if (pool.has(g) || invalid(g)) continue;
        // 证伪先筛：假的直接跳，省下证明预算
        const rf = refute(g, [...pool], laws, {rounds:2});
        if (rf.refuted) continue;
        const pr = prove(g, [...pool], laws, {maxDepth:d, maxNodes:3000, cache, invalid});
        if (pr.ok) fresh.push(g);
      }
    }
    if (!fresh.length) break;
    for (const g of fresh) add(pool, g);
    console.log(`  ${kind} 轮 ${d}：新增 ${fresh.length}，池 ${pool.size}`);
  }
  out[kind] = [...pool].filter(f => !facts.includes(f));
  console.log(`${kind}：结构事实 ${facts.length}，派生结论 ${out[kind].length}，耗时 ${Date.now()-t0}ms`);
}
fs.writeFileSync('./core/derived.json', JSON.stringify(out, null, 1));
console.log('写入 core/derived.json');
