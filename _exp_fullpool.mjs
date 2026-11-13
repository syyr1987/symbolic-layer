import { createSemanticLayer } from './loader.js';
import * as V from './sememe_vector.js';

const sl = createSemanticLayer();
const S = sl.sememes;

// 方位词不进池子（数学层那边的老规矩，这里沿用）
const SKIP = new Set(['前','下','中位','东','外','内','周围','西']);
function fullPool(S){
  const out=[];
  for(const k of Object.keys(S)){
    const n=S[k]; if(!n||!n.zh) continue;
    if(SKIP.has(n.zh)) continue;
    out.push(k);
  }
  return out;
}

const pool = fullPool(S);
console.log('全库池子:', pool.length, '（数学层原来是 ~100）\n');

const cache = new Map();
const clsCache = new Map();

const words = [
  // 生物 / 自然
  '苹果','鸟','树','水','金子','病毒',
  // 人 / 社会
  '老师','医生','朋友','父亲','公司','政府',
  // 人造物
  '汽车','手机','房子','螺丝刀',
  // 抽象
  '法律','货币','资本','失业','价格','战争','音乐','小说','数学','物理','时间','颜色',
];

let bad = 0;
for(const w of words){
  const c = V.classify(w,S);
  const r = V.recall(w,S,{pool, n:6, cache, clsCache});
  const near = r.hits.map(h=>`${h.zh}(${h.why})`).join('、');
  const flag = r.hits.length && r.hits.every(h=>h.why==='向量') ? ' ← 全靠坐标' : '';
  console.log(`${w} → ${c.cls}｜${c.axis} ${c.value.toFixed(1)}`);
  console.log(`   这一带：${near || '（空）'}${flag}\n`);
}
