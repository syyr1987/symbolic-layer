import fs from 'fs';
import { prove, lawsFrom, parse } from './prove.js';
import { solidFacts, makeInvalid } from './solid_prove.js';

const J = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const arr = Array.isArray(J.entries) ? J.entries : Object.values(J.entries);
const laws = lawsFrom(arr, ['solid_']);
const facts = solidFacts('cube');
const invalid = makeInvalid(facts);
const derived = JSON.parse(fs.readFileSync('/tmp/derived_cube.json','utf8'));

// 对称去重：只测一个方向
const SYM = new Set(['perp_ll','para_ll','meet','perp_pp','para_pp']);
const seen = new Set();
const goals = [];
for (const f of derived) {
  const p = parse(f);
  if (p && SYM.has(p.pred) && p.args.length===2 && p.args[0] > p.args[1]) continue;
  if (seen.has(f)) continue;
  seen.add(f); goals.push(f);
}
console.log(`待测目标 ${goals.length} 条（对称去重后）`);

const t0 = Date.now();
const rec = [];
const cache = new Map();
for (let i=0;i<goals.length;i++) {
  const g = goals[i];
  const r = prove(g, [...facts], laws, { maxDepth: 8, maxNodes: 20000, cache, invalid });
  const p = parse(g);
  rec.push({ g, pred: p? p.pred : '?', ok: r.ok, nodes: r.nodes||0, steps: r.ok? r.steps.length : 0 });
  if ((i+1)%50===0) console.log(`  ${i+1}/${goals.length}  ${Date.now()-t0}ms`);
}
console.log(`\n总耗时 ${Date.now()-t0}ms`);

// 按谓词汇总
const by = {};
for (const x of rec) {
  if (!by[x.pred]) by[x.pred] = [];
  by[x.pred].push(x);
}
const pct = (a,q) => { const s=[...a].sort((x,y)=>x-y); return s[Math.min(s.length-1, Math.floor(s.length*q))]; };
console.log('\n谓词  n   成功  P50   P90   P95   max   平均步数');
for (const [k,v] of Object.entries(by)) {
  const okv = v.filter(x=>x.ok);
  const ns = okv.map(x=>x.nodes);
  console.log(`${k.padEnd(8)} ${String(v.length).padEnd(4)} ${String(okv.length).padEnd(4)} ${String(pct(ns,.5)).padEnd(5)} ${String(pct(ns,.9)).padEnd(5)} ${String(pct(ns,.95)).padEnd(5)} ${String(Math.max(...ns)).padEnd(5)} ${(okv.reduce((s,x)=>s+x.steps,0)/okv.length).toFixed(2)}`);
}
const allN = rec.filter(x=>x.ok).map(x=>x.nodes);
console.log(`\n全部：P50=${pct(allN,.5)}  P90=${pct(allN,.9)}  P95=${pct(allN,.95)}  P99=${pct(allN,.99)}  max=${Math.max(...allN)}`);
const fail = rec.filter(x=>!x.ok);
console.log(`失败 ${fail.length} 条`, fail.slice(0,5).map(x=>x.g).join(' '));
fs.writeFileSync('/tmp/ledger_raw.json', JSON.stringify(rec,null,1));
