import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;
const find=z=>Object.keys(all).find(k=>all[k]&&all[k].zh===z);

console.log('=== 待修义原的 key ===');
for(const z of ['美洲','已婚','未婚','翅','特定','专注','不直率','扼要','不稳','非自动','直','瘠','荒','经典','它','正统','全额','情绪','仇恨','忠孝','诉讼','国都','尖']){
  const k=find(z);
  if(!k){ console.log(z,'（无）'); continue; }
  const v=all[k];
  console.log(z.padEnd(6), k.padEnd(22), 'up=', JSON.stringify((v.up||[]).map(lab)));
}
console.log('');
console.log('=== 候选目标父 ===');
for(const z of ['大洲','婚姻','状态','器官','形状','性质','属性值','注意力','性格','数量','值']){
  const k=find(z);
  console.log(z.padEnd(6), k||'（无）', k?JSON.stringify({up:(all[k].up||[]).map(lab)}):'');
}
