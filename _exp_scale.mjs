import { createSemanticLayer } from './loader.js';
import fs from 'fs';
const sl = createSemanticLayer();
const base = JSON.parse(fs.readFileSync('lexicon/base_zh.json','utf8')).entries;

const used = new Map();
let senseCnt = 0, totSem = 0;
for (const [w, arr] of Object.entries(base)) {
  if (!w || !Array.isArray(arr)) continue;
  senseCnt++; totSem += arr.length;
  for (const s of arr) used.set(s, (used.get(s)||0)+1);
}
console.log(`中文词条 ${senseCnt}`);
console.log(`平均每词挂 ${(totSem/senseCnt).toFixed(2)} 个义原`);
console.log(`词表用到的不同义原 ${used.size} / 3230 = ${(used.size/3230*100).toFixed(1)}%`);
const top = [...used.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);
console.log(`\n最高频12: ${top.map(([k,v])=>`${sl.label(k)}(${v})`).join(' ')}`);
const freq=[...used.values()];
console.log(`只用1次 ${freq.filter(x=>x===1).length}｜<10次 ${freq.filter(x=>x<10).length}｜>=1000次 ${freq.filter(x=>x>=1000).length}`);

// 义原未被词表用到的
const unused = Object.keys(sl.sememes).filter(k=>k && !used.has(k));
console.log(`\n词表从未用到的义原 ${unused.length} (${(unused.length/3230*100).toFixed(1)}%)`);
console.log(`样本: ${unused.slice(0,30).map(k=>sl.label(k)).join(' ')}`);
