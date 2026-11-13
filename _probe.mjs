import { sl } from './event.js';
for (const w of ['推行','推','行','治罪','治','罪','腰斩','刑罚','规定','分别','检举','犯法','告发','赏赐','藏匿','投降','惩罚','支持','废除','允许','奖励','授','编成','监督','实行','接受','受到','斗殴','使','触怒','下令','处以','给予']) {
  const ss = sl.sensesOf(w) || [];
  const v = ss.filter(x=>x.pos==='verb').length;
  const n = ss.filter(x=>x.pos==='noun').length;
  const a = ss.filter(x=>x.pos==='adj').length;
  console.log(`${w.padEnd(5)} 义项${String(ss.length).padStart(2)} 动${v} 名${n} 形${a}  ${ss.slice(0,3).map(x=>x.pos+':'+(x.key||'')).join(' ')}`);
}
