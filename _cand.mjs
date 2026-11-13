import { parseEvent, sl } from './event.js';

const P = [
  '卫鞅下令把百姓十家编成一什，五家编成一伍，让他们互相监督检举，实行连坐，一家犯法，十家连带治罪。',
  '不告发奸恶者处以腰斩，告发奸恶者给予与斩获敌人首级相同的赏赐，藏匿奸恶者给予与投降敌人相同的惩罚。',
  '有军功的人，按规定接受更高的爵位；因为私事斗殴的，根据情节的轻重分别受到大小不同的刑罚。',
];

for (const s of P) {
  const ev = parseEvent(s);
  console.log(`\n「${s.slice(0,20)}…」`);
  ev.toks.forEach((t, i) => {
    const ss = sl.sensesOf(t) || [];
    const v = ss.filter(x => x.pos === 'verb').length;
    const n = ss.filter(x => x.pos === 'noun').length;
    const mark = v > 0 && v >= n ? '← 动词候选' : '';
    if (mark) console.log(`   [${i}] ${t}  动${v}/名${n} ${mark}`);
  });
}
