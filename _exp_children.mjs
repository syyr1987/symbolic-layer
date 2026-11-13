import fs from 'fs';
import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const be = base.entries||base;

console.log('=== childrenOf 示例 ===');
for (const k of ['organ|器官','ill|病态','sport|体育','religion|宗教','time|时间','exercise|锻炼','body|身体']) {
  const c = sl.childrenOf(k);
  if (!c) { console.log(k,'（不存在）'); continue; }
  console.log(' ', c.label, '('+c.children.length+'):', c.children.map(x=>x.label).join(' '));
}
console.log('');
console.log('=== 旧 down vs 新 childrenOf 差异（抽样）===');
let totalOld=0, totalNew=0, onlyOld=0, onlyNew=0;
const samples=[];
for (const [k,v] of Object.entries(be)) {
  const oldD = new Set((v.down||[]).filter(d=>be[d]));
  const newD = new Set((sl.childrenOf(k)||{children:[]}).children.map(x=>x.sememe));
  totalOld += oldD.size; totalNew += newD.size;
  const o=[...oldD].filter(x=>!newD.has(x));
  const n=[...newD].filter(x=>!oldD.has(x));
  onlyOld+=o.length; onlyNew+=n.length;
  if (o.length && samples.length<8) samples.push({zh:v.zh, oldOnly:o.slice(0,6).map(x=>be[x]?be[x].zh:x), newOnly:n.slice(0,6).map(x=>be[x]?be[x].zh:x)});
}
console.log('旧 down 边:', totalOld, '| 新 children 边:', totalNew);
console.log('只有旧 down 有:', onlyOld, '| 只有新 children 有:', onlyNew);
console.log('');
for (const s of samples) console.log(' ', s.zh.padEnd(8), '旧独有:', s.oldOnly.join(' '), '| 新独有:', s.newOnly.join(' '));
