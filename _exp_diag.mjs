import { createSemanticLayer } from './loader.js';
import * as V from './sememe_vector.js';

const sl = createSemanticLayer();
const S = sl.sememes;

// ① CHAR_HINTS 里哪些字在非数学词里高频出现（误判源排名）
const hintChars = Object.keys(V.CHAR_HINTS);
const zhAll = Object.values(S).map(n => n && n.zh).filter(Boolean);
const rows = [];
for (const ch of hintChars) {
  const hit = zhAll.filter(z => z.includes(ch));
  // 这个字挂了什么轴
  const h = V.CHAR_HINTS[ch];
  const axes = Object.entries(h).map(([k,v])=>`${k}${v}`).join(',');
  rows.push({ ch, n: hit.length, axes, sample: hit.slice(0,6).join('/') });
}
rows.sort((a,b)=>b.n-a.n);
console.log('=== CHAR_HINTS 35 字的全库覆盖率（前 15）===');
rows.slice(0,15).forEach(r=>console.log(`  「${r.ch}」${r.axes}  全库 ${r.n} 词  例：${r.sample}`));

// ② 有多少义原根本没有 up（分类无处可依）
const noUp = Object.entries(S).filter(([k,v])=>!(v&&v.up&&v.up.length)).length;
const hasNote = Object.entries(S).filter(([k,v])=>v&&(v.def||v.note)).length;
console.log(`\n=== 全库结构 ===`);
console.log(`  义原 ${Object.keys(S).length}｜无 up 的根 ${noUp}（${(noUp/Object.keys(S).length*100).toFixed(0)}%）｜有 def/note 的 ${hasNote}`);
