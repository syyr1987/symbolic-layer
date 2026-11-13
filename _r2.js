import { createReasoner } from './reason.js';
const R = createReasoner();
const S = R.sememes;

for (const w of ['北京','西欧','首都','长安','玄奘','唐','元素','的','不是','鲸鱼','鲸','鱼']) {
  const r = R.sl.lookup(w);
  console.log(`${w.padEnd(4)} 候选${r.sememes.length}: ${r.sememes.map(s=>`${s}(zh=${S[s]?.zh||'?'})`).join(' | ') || '无'}`);
}
console.log('\n--- 反查：这些义原在不在表里 ---');
for (const k of ['Beijing|北京','western_europe|西欧','capital|首都','ChangAn|长安','xuanzang|玄奘','Tang|唐','element|元素','neg|否','not|否','de|的','of|的','鲸|鲸','鲸鱼|鲸鱼','whale|鲸']) {
  console.log(k.padEnd(22), S[k] ? `在  zh=${S[k].zh} up=${JSON.stringify(S[k].up)}` : '不在');
}
