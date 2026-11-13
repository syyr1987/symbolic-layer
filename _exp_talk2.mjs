import { createReasoner } from './reason.js';
const R = createReasoner();

const words = ['老师','医生','父亲','房子','苹果','螺丝刀','朋友','公司','政府',
  '货币','资本','失业','价格','战争','小说','法律','汽车','手机','金子','鸟','树','水','时间','颜色','音乐','病毒','物理','数学'];

let said=0, mute=0, agreeN=0;
for(const w of words){
  const p = R.pick(w);
  const L = p && p.left;
  if(!L){ mute++; console.log(`${w}  —— 不作声`); continue; }
  said++; if(L.agree) agreeN++;
  const head = `${w}  [右脑定：${L.pickZh}]  ${L.agree?'✓':'✗'}  区=${L.zone||L.mode}`;
  console.log(head);
  if(L.senses && L.senses.length){
    for(const s of L.senses.slice(0,4)){
      console.log(`     ${s.zh}${s.chain.length?' → '+s.chain.join(' → '):''}${s.solid?'':'（孤）'}`);
    }
  } else if(L.up && L.up.length){
    console.log(`     上位 ${L.up.join(' → ')}`);
  }
  if(L.near && L.near.length){
    console.log(`     字面 ${L.near.map(x=>x.zh+(x.solid?'':'?')).join('、')}`);
  }
}
console.log(`\n=== ${words.length} 词：说话 ${said}｜不作声 ${mute}｜对上 ${agreeN} ===`);
