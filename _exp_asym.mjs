import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;
const upOf=k=>{const p=pat[k]; if(p&&p.up!==undefined) return p.up; return (all[k]&&all[k].up)||[];};

// 统计：down 里有 X 但 X 的 up 里没有父 的不对称
let pairs=0, broken=[];
for(const [k,v] of Object.entries(all)){
  for(const d of (v.down||[])){
    if(!all[d]) continue;
    pairs++;
    const du=upOf(d);
    if(!du.includes(k)) broken.push({parent:k,parentZh:v.zh,child:d,childZh:all[d].zh,childUp:du});
  }
}
console.log('down 边总数:', pairs);
console.log('不对称（down 有但 up 没有）:', broken.length, '=', (broken.length/pairs*100).toFixed(1)+'%');
console.log('');
// 按父聚合，看哪些父的 down 大量不被 up 承认
const byParent={};
for(const b of broken){ (byParent[b.parent]=byParent[b.parent]||[]).push(b); }
const top=Object.entries(byParent).sort((a,b)=>b[1].length-a[1].length).slice(0,20);
console.log('=== 不对称最多的父（前20）===');
for(const [p,arr] of top){
  console.log(' ', (all[p].zh||p).padEnd(10), 'down', (all[p].down||[]).length, '条，其中', arr.length, '条子义原的 up 不认它');
  console.log('     例:', arr.slice(0,5).map(x=>x.childZh).join(' '));
}
