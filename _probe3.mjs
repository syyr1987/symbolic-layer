import { sl } from './event.js';
for (const w of ['推行','治罪','看病','看书','吃饭','做饭','开门','写字','剪纸','讲故事','批改作业','看电影','下令','编成','告发','赏赐','藏匿','投降','惩罚','腰斩','刑罚','规定','分别','使','触怒']) {
  const ss = sl.sensesOf(w) || [];
  const r = sl.lookup(w);
  console.log(`${w.padEnd(6)} 义项${String(ss.length).padStart(2)} 动${ss.filter(x=>x.pos==='verb').length} 名${ss.filter(x=>x.pos==='noun').length} src=${r?r.source:'-'}`);
}
