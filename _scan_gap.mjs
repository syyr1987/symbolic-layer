import fs from 'node:fs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const keys = Object.keys(E);
// 「有法则」的判据
const hasLaw = v =>
  !!v.for_calc ||
  (v.def && ['procedure','calc','sum','integral','formula'].includes(v.def.kind)) ||
  !!v.identity || !!v.form;
let withUp=0, noLaw=0, lawed=0;
const buckets = {};
for (const k of keys) {
  const v = E[k];
  if (!v) continue;
  const up = v.up || [];
  if (!up.length) continue;
  withUp++;
  if (hasLaw(v)) { lawed++; continue; }
  noLaw++;
  // 按第一个 up 分组
  const g = up[0];
  (buckets[g] = buckets[g] || []).push(k);
}
console.log(`总数 ${keys.length}  带 up ${withUp}  有法则 ${lawed}  无法则 ${noLaw}`);
const top = Object.entries(buckets).sort((a,b)=>b[1].length-a[1].length).slice(0,25);
console.log('\n=== 无法则义原按 up[0] 分组（前 25）===');
for (const [g,list] of top) console.log(`${String(list.length).padStart(4)}  ${g}   e.g. ${list.slice(0,4).join(', ')}`);
