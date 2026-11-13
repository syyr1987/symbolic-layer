import { createSemanticLayer } from './loader.js';
import fs from 'fs';
const sl = createSemanticLayer();
const base = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries;

// 倒排：义原 → 挂哪些词
const inv = new Map();
for (const [w, arr] of Object.entries(base)) {
  if (!w || !Array.isArray(arr)) continue;
  for (const s of arr) {
    if (!inv.has(s)) inv.set(s, []);
    inv.get(s).push(w);
  }
}
console.log(`有词挂着的义原 ${inv.size} / 3230`);
const sizes = [...inv.values()].map(v=>v.length).sort((a,b)=>b-a);
console.log(`最大 ${sizes[0]}  中位 ${sizes[Math.floor(sizes.length/2)]}  最小 ${sizes[sizes.length-1]}`);
const b={'>1000':0,'101-1000':0,'11-100':0,'2-10':0,'1':0};
for (const n of sizes) { if(n>1000)b['>1000']++; else if(n>100)b['101-1000']++; else if(n>10)b['11-100']++; else if(n>1)b['2-10']++; else b['1']++; }
console.log('挂词数分布:', JSON.stringify(b));

console.log('\n=== 义原「人」挂了哪些词（前30）===');
console.log((inv.get('human|人')||[]).slice(0,30).join(' '));
console.log('\n=== 义原「教育」挂了哪些词（前30）===');
console.log((inv.get('education|教育')||[]).slice(0,30).join(' '));

// 边密度
console.log('\n=== 边密度 ===');
const deg = [];
for (const k of Object.keys(sl.sememes)) {
  if (!k) continue;
  const w = sl.worldOf(k); if (!w) continue;
  deg.push(w.out.length + w.in.length);
}
deg.sort((a,b)=>b-a);
const mean = deg.reduce((a,b)=>a+b,0)/deg.length;
console.log(`平均度数 ${mean.toFixed(2)}  中位 ${deg[Math.floor(deg.length/2)]}  最大 ${deg[0]}`);
console.log(`度数 >=10 的义原: ${deg.filter(x=>x>=10).length}  (${(deg.filter(x=>x>=10).length/deg.length*100).toFixed(1)}%)`);
