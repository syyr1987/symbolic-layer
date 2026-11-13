import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;
const upOf=k=>{const p=pat[k]; if(p&&p.up!==undefined) return p.up; return (all[k]&&all[k].up)||[];};

// 建 up 图
const upMap={};
for(const k of Object.keys(all)) upMap[k]=upOf(k).filter(u=>all[u]);

// 祖先集合（含自身不）
function ancestors(k, seen=new Set()){
  const out=new Set();
  const walk=(x,depth)=>{
    if(depth>20) return;
    for(const u of (upMap[x]||[])){
      if(out.has(u)) continue;
      out.add(u); walk(u,depth+1);
    }
  };
  walk(k,0);
  return out;
}

let redundCount=0; const redundList=[];
for(const k of Object.keys(all)){
  const ups=upMap[k];
  if(ups.length<2) continue;
  const drop=new Set();
  for(const a of ups){
    for(const b of ups){
      if(a===b) continue;
      if(ancestors(b).has(a)) drop.add(a);  // a 是 b 的祖先，冗余
    }
  }
  if(drop.size){ redundCount++; redundList.push({k,zh:all[k].zh,ups,drop:[...drop]}); }
}
console.log('存在 is-a 传递冗余的义原:', redundCount);
console.log('');
for(const r of redundList.slice(0,40)){
  console.log(' ', (r.zh||r.k).padEnd(10), 'up:', r.ups.map(lab).join(' / '), ' → 冗余:', r.drop.map(lab).join(' '));
}
