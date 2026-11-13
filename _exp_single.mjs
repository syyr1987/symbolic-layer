import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;

const list=[];
for(const [k,v] of Object.entries(be)){
  if(!v||!v.up_src||typeof v.up_src!=='object') continue;
  if(pat[k]&&pat[k].up!==undefined) continue;
  const ups=v.up||[];
  if(ups.length!==1) continue;
  if(v.up_src[ups[0]]!=='cooccur') continue;
  list.push({k, zh:v.zh, up:ups[0], upZh:lab(ups[0]), downN:(v.down||[]).length});
}
console.log('单父 cooccur 待修:', list.length);
console.log('');
// 按父聚合
const byP={};
for(const x of list) (byP[x.up]=byP[x.up]||[]).push(x);
const sorted=Object.entries(byP).sort((a,b)=>b[1].length-a[1].length);
for(const [p,arr] of sorted){
  console.log('【'+lab(p)+'】'+arr.length+' 个:', arr.map(x=>x.zh).join(' '));
}
