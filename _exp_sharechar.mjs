import { createSemanticLayer } from './loader.js';
const sl = createSemanticLayer();
const S = sl.sememes;
const zhAll = Object.values(S).map(n=>n&&n.zh).filter(Boolean);

// 字 → 全库出现次数（IDF 用）
const df = new Map();
for(const z of zhAll) for(const ch of new Set(z)) df.set(ch,(df.get(ch)||0)+1);
const N = zhAll.length;
const idf = ch => Math.log(N/((df.get(ch)||1)+1));

// 全库共字召回：共的字按 IDF 加权，权重最高的前几个
function shareRecall(word, n=6){
  const ws = [...new Set(word)];
  const cands = [];
  for(const z of zhAll){
    if(z===word) continue;
    let score = 0, chars=[];
    for(const ch of ws) if(z.includes(ch)){ score += idf(ch); chars.push(ch); }
    if(score>0) cands.push({zh:z, score, chars:chars.join('')});
  }
  cands.sort((a,b)=>b.score-a.score);
  return cands.slice(0,n);
}

// up 链：最近的有中文名的祖先
function upChain(word, depth=3){
  const key = Object.keys(S).find(k=>S[k].zh===word);
  if(!key) return [];
  const out=[]; let cur=key;
  for(let i=0;i<depth;i++){
    const ups=(S[cur]&&S[cur].up)||[];
    if(!ups.length) break;
    cur=ups[0]; out.push(S[cur]?S[cur].zh:cur);
  }
  return out;
}

const words = ['苹果','鸟','树','水','金子','病毒','老师','医生','朋友','父亲','公司','政府',
  '汽车','手机','房子','螺丝刀','法律','货币','资本','失业','价格','战争','音乐','小说','数学','物理','时间','颜色'];

for(const w of words){
  const r = shareRecall(w,6);
  const up = upChain(w);
  console.log(`${w}`);
  console.log(`  共字：${r.map(x=>`${x.zh}[${x.chars}]`).join('、') || '（无）'}`);
  console.log(`  上位：${up.join(' → ') || '（无 up）'}`);
}
