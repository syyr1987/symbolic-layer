import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const lab = k => (S[k]&&S[k].zh)||k;
const kids = {};
for (const [k,v] of Object.entries(S)) {
  if (!v || !v.up) continue;
  for (const u of v.up) (kids[u]=kids[u]||[]).push(k);
}

console.log('=== 含「领域/学科/门类/范围」的义原 ===');
for (const [k,v] of Object.entries(S)) {
  if (!v||!v.zh) continue;
  if (/领域|学科|门类|范围|分支/.test(v.zh)) console.log(`  ${k}  up=${JSON.stringify((v.up||[]).map(lab))}  孩子=${(kids[k]||[]).length}`);
}

console.log('\n=== 社会活动 的孩子（前25）===');
console.log((kids['social_activity|社会活动']||[]).slice(0,25).map(lab).join(' '));
console.log(`共 ${(kids['social_activity|社会活动']||[]).length} 个`);

console.log('\n=== 经济 的孩子 ===');
console.log((kids['economy|经济']||kids['economic|经济']||[]).slice(0,20).map(lab).join(' '));

console.log('\n=== 人文 的孩子 ===');
console.log((kids['human_affairs|人文']||[]).slice(0,20).map(lab).join(' '));

console.log('\n=== 医 的 in 边（按 role 聚合）===');
const w = sl.worldOf('medical|医');
const agg = new Map();
for (const e of w.in) agg.set(e.role, (agg.get(e.role)||0)+e.n);
console.log([...agg.entries()].sort((a,b)=>b[1]-a[1]).slice(0,6).map(([r,n])=>`${r}(${n})`).join(' '));
console.log('医 的 out 边:', w.out.length);
