import { createSemanticLayer } from './loader.js';
import * as V from './sememe_vector.js';
const sl = createSemanticLayer();
const S = sl.sememes;

const words = ['苹果','鸟','树','水','金子','病毒','老师','医生','朋友','父亲','公司','政府',
  '汽车','手机','房子','螺丝刀','法律','货币','资本','失业','价格','战争','音乐','小说','数学','物理','时间','颜色'];

let said=0, silent=0;
for(const w of words){
  const v = V.fullView(w, S, {n:5});
  if(v.hasSay) said++; else silent++;
  const up = v.up.length ? v.up.join(' → ') : '（无上位）';
  const near = v.near.map(x=>`${x.zh}${x.solid?'':'?'}`).join('、') || '（无）';
  console.log(`${w}  ${v.hasSay?'':'⚠ 无话可说'}`);
  console.log(`   上位：${up}`);
  console.log(`   这一带：${near}`);
}
console.log(`\n=== 28 个词：能说 ${said}｜说不出 ${silent} ===`);
