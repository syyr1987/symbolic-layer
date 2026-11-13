import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, pat=ext.patches||{};
const lab=k=>(be[k]&&be[k].zh)?be[k].zh:k;
// 动物 的 children 里那些可疑的，看它们的 up_src
for (const z of ['姿势','智慧','兽','啃咬','身','排出','排泄','人','口','皮','动物界']) {
  const k=Object.keys(be).find(x=>be[x]&&be[x].zh===z);
  if(!k) continue;
  const v=be[k];
  console.log(z.padEnd(6), k.padEnd(18), 'src=', JSON.stringify(v.up_src||null), '| 全部up=', JSON.stringify((v.up||[]).map(lab)));
}
