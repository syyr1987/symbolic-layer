import { createSemanticLayer } from './loader.js';
import * as V from './sememe_vector.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zh = k => (S[k] && S[k].zh) || k;

// ── 义原区：词 → 义原（走桥）→ 在义原结构里找上位 ──
function sememeZone(word){
  let r;
  try { r = sl.sememesOfText(word); } catch(e){ return { err: e.message }; }
  const ids = (r && r.sememes) || [];
  const detail = ids.map(id => {
    const chain = V.upChain(zh(id), S, 3).chain;   // 义原的上位链
    return { id, zh: zh(id), chain };
  });
  return { ids, detail };
}

const words = ['老师','医生','父亲','房子','苹果','螺丝刀','朋友','公司','政府',
  '货币','资本','失业','价格','战争','小说','法律','汽车','手机','金子','鸟','树','水','时间','颜色','数学','物理','音乐','病毒'];

console.log('=== 义原区：走桥之后，左脑看到的是什么 ===\n');
for(const w of words){
  const z = sememeZone(w);
  if(z.err){ console.log(`${w}  桥断：${z.err}\n`); continue; }
  if(!z.ids.length){ console.log(`${w}  桥空\n`); continue; }
  const lines = z.detail.map(d => `${d.zh}${d.chain.length?' → '+d.chain.join(' → '):''}`);
  console.log(`${w}`);
  lines.forEach(l=>console.log(`   ${l}`));
  console.log('');
}
