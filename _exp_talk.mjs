import { createReasoner } from './reason.js';

const R = createReasoner();

const words = ['苹果','鸟','树','水','金子','病毒','老师','医生','朋友','父亲','公司','政府',
  '汽车','手机','房子','螺丝刀','法律','货币','资本','失业','价格','战争','音乐','小说','数学','物理','时间','颜色'];

let said=0, mute=0, agreeN=0;
for(const w of words){
  const p = R.pick(w);
  const left = p && p.left;
  if(!left){ mute++; console.log(`${w}  —— 左脑不作声`); continue; }
  said++;
  if(left.agree) agreeN++;
  const up = (left.up&&left.up.length) ? left.up.join(' → ') : '—';
  const near = left.near.map(x=>`${x.zh}${x.solid?'':'?'}`).join('、') || '—';
  console.log(`${w}  [右脑定：${left.pickZh}]  ${left.agree?'✓一致':'✗分歧'}`);
  console.log(`   上位 ${up}`);
  console.log(`   一带 ${near}`);
}
console.log(`\n=== 28 词：说话 ${said}｜不作声 ${mute}｜对上 ${agreeN} ===`);
