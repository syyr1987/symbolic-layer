import { createReasoner } from './reason.js';
const R = createReasoner();
const words = ['老师','医生','父亲','房子','苹果','螺丝刀','朋友','公司','政府',
  '货币','资本','失业','价格','战争','小说','法律','汽车','手机','金子','鸟','树','水','时间','颜色','音乐','病毒','物理','数学','坐标','三角形','通分'];

let ok=0, said=0;
for(const w of words){
  const p = R.pick(w); const L = p && p.left;
  if(!L){ console.log(`${w} —— 不作声`); continue; }
  said++; if(L.agree) ok++;
  const top = (L.senses||[]).slice(0,2);
  console.log(`${w}  [右脑：${L.pickZh}] ${L.agree?'✓':'✗'} 区=${L.zone||L.mode}`);
  for(const s of top){
    const roles = (s.roles||[]).filter(r=>r.c!=='~').map(r=>`${r.r}=${r.c.split('|').pop()}`).join(' ');
    console.log(`    ${s.rootZh}${s.chain.length?' → '+s.chain.join(' → '):''}${roles?'   〔'+roles+'〕':''}`);
  }
  const share = (L.near||[]).filter(x=>x.solid).slice(0,3).map(x=>x.zh);
  if(share.length) console.log(`    共字：${share.join('、')}`);
}
console.log(`\n=== ${words.length} 词：说话 ${said}｜对上 ${ok} ===`);
