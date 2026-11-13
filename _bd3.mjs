import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';
import { refute } from './refute.js';

/* 沉淀库生成器（可断点续跑版）
 *
 * 和 _bd2.mjs 的区别：每 200 个目标就落盘一次，并记录已处理的目标。
 * 被 kill 或超时之后再跑同一个命令会跳过已处理的，接着往下走。
 *
 * 为什么要这个：lp 批 1120 个目标要跑 15 分钟，第一次跑被 timeout 掐在
 * 600/1120，462 秒的成果全丢了 —— 因为只在最后写一次文件。
 */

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

const OUT = `/tmp/derived_${kind}.json`;
const DONE = `/tmp/done_${kind}_${phase}.json`;

const pool = new Set(facts);
const t0=Date.now();

// 并入本图形前序批次的沉淀
try {
  const prev = JSON.parse(fs.readFileSync(OUT,'utf8'));
  for (const f of prev) add(pool, f);
  console.log(`  并入前序沉淀 ${prev.length} 条`);
} catch {}

// 已处理目标（断点续跑）
let done = new Set();
try { done = new Set(JSON.parse(fs.readFileSync(DONE,'utf8'))); 
  if (done.size) console.log(`  跳过已处理 ${done.size} 个`); } catch {}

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

const flush = () => {
  const out = [...pool].filter(f => !facts.includes(f));
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  fs.writeFileSync(DONE, JSON.stringify([...done]));
};

let nf=0, nref=0, n=0, nskip=0;
for (const g of batch) {
  n++;
  if (done.has(g)) { nskip++; continue; }
  if (pool.has(g) || invalid(g)) { done.add(g); continue; }
  const rf = refute(g, [...pool], laws, {rounds:1});
  if (rf.refuted) { nref++; done.add(g); }
  else {
    const pr = prove(g, [...pool], laws, {maxDepth:d, maxNodes:1500, cache: new Map(), invalid});
    if (pr.ok) { add(pool, g); nf++; }
    done.add(g);
  }
  if (n % 200 === 0) { flush(); console.log(`  ${n}/${batch.length}  证伪 ${nref}  新增 ${nf}  ${Date.now()-t0}ms`); }
}
flush();
const out = [...pool].filter(f => !facts.includes(f));
console.log(`${kind} ${phase} 完成：跳过 ${nskip}，证伪 ${nref}，新增 ${nf}，池内派生 ${out.length}，${Date.now()-t0}ms`);
