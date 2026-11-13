import fs from 'fs';
const base = JSON.parse(fs.readFileSync('core/sememes.json','utf8'));
const ext  = JSON.parse(fs.readFileSync('core/sememes_ext.json','utf8'));
const be=base.entries||base, ee=ext.entries||{}, pat=ext.patches||{};
const all={...be,...ee};
const lab=k=>(all[k]&&all[k].zh)?all[k].zh:k;
const show=k=>{
  const v=all[k]; if(!v) return console.log(k,'（不存在）');
  const p = pat[k]&&pat[k].up!==undefined ? pat[k].up : v.up;
  console.log(k.padEnd(20),'up=',JSON.stringify((p||[]).map(lab)),'| 孩子',(v.down||[]).length, (v.down||[]).slice(0,6).map(lab).join(' '));
};
for(const k of ['exercise|锻炼','match|比赛','SportTool|运动器材','family|家庭','time|时间','relative|亲属','process|过程','state|状态','feeling|情绪','ill|病态','disease|疾病','phenomena|现象','change|变化','AlterProperty|变特性']) show(k);
