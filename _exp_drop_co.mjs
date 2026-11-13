import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;

const cands=[];
for(const [k,v] of Object.entries(be)){
  if(!v||!v.up_src||typeof v.up_src!=='object') continue;
  if(pat[k]&&pat[k].up!==undefined) continue;  // 已 patch 的跳过
  const ups=v.up||[];
  const co=ups.filter(u=>v.up_src[u]==='cooccur');
  const keep=ups.filter(u=>v.up_src[u]!=='cooccur');
  if(co.length>=2 && keep.length>=1) cands.push({k,zh:v.zh,keep,co,downN:(v.down||[]).length});
}
console.log('可删 cooccur 父（保留人工父）:', cands.length);
console.log('');
for(const c of cands){
  console.log(' ', (c.zh||c.k).padEnd(9), '留:', c.keep.map(lab).join('+').padEnd(16), '删:', c.co.map(lab).join(' '));
}
