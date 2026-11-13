import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be = base.entries||base, ee = ext.entries||{}, pat = ext.patches||{};
const all = {...be, ...ee};
const lab = k => (all[k]&&all[k].zh) ? all[k].zh : k;
const upOf = k => { const p=pat[k]; if(p&&p.up!==undefined) return p.up; return (all[k]&&all[k].up)||[]; };

// 全库统计
let total=0, root=0, coSingle=0, coMulti=0, patchedCo=0;
const coList=[];
for (const k of Object.keys(all)) {
  total++;
  const ups = upOf(k);
  const v = all[k]||{};
  const src = (pat[k]&&pat[k].up!==undefined) ? null : v.up_src;
  const co = (src&&typeof src==='object') ? Object.entries(src).filter(([u,s])=>s==='cooccur').map(([u])=>u) : [];
  if (ups.length===0) root++;
  if (co.length===1) coSingle++;
  if (co.length>=2) { coMulti++; if(pat[k]&&pat[k].up!==undefined) patchedCo++; else coList.push({k,zh:v.zh,co,ups,downN:(v.down||[]).length}); }
}
console.log('义原总数', total);
console.log('  up 空（孤根）:', root);
console.log('  单父 cooccur:', coSingle);
console.log('  多父 cooccur:', coMulti, '（已 patch', patchedCo, '，待修', coList.length, '）');
console.log('');
console.log('=== 待修多父 cooccur 完整清单（'+coList.length+'）===');
for (const m of coList.sort((a,b)=>b.co.length-a.co.length)) {
  console.log(' ', (m.zh||m.k).padEnd(10), '父:', m.co.map(lab).join(' / '), m.downN?('| 孩子'+m.downN):'');
}
