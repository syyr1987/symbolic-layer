import { createSemanticLayer } from './loader.js';
import * as V from './sememe_vector.js';
const S = createSemanticLayer().sememes;

const groups = {
  '复合词（构词成分=语义成分）': ['货币','资本','失业','价格','时间','颜色','公司','政府','法律','数学','物理','化学','生物','地理','经济','政治','文化','历史','艺术','哲学'],
  '派生词（后缀字，中心语素在尾）': ['老师','医生','父亲','房子','金子','桌子','刀子','石头','木头','朋友'],
  '单纯词（一个语素）': ['水','鸟','树','人','手','山','河','云','火','土'],
};

for(const [name, ws] of Object.entries(groups)){
  let strongN=0, weakOnly=0, mute=0, upN=0;
  const detail=[];
  for(const w of ws){
    const f = V.fullView(w, S, {n:5});
    const hasStrong = f.near.some(x=>x.solid);
    const hasUp = f.up.length>0;
    if(hasStrong) strongN++; else if(f.near.length) weakOnly++; else mute++;
    if(hasUp) upN++;
    detail.push(`${w}${hasStrong?'●':f.near.length?'○':'×'}`);
  }
  console.log(`${name}  n=${ws.length}`);
  console.log(`  整词共 ${strongN}｜只有单字共 ${weakOnly}｜完全无话 ${mute}｜有上位链 ${upN}`);
  console.log(`  ${detail.join(' ')}`);
  console.log(`  图例：●整词共 ○只有单字共 ×无话\n`);
}
