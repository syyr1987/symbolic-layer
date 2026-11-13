import { frameOf, keysOf } from './relation.js';
for (const w of ['使','触怒','推行','治罪','规定','分别','腰斩','刑罚','支持','奖励','授']) {
  const ks = keysOf(w) || [];
  const f = frameOf(w) || [];
  console.log(`${w.padEnd(5)} 义原=${ks.slice(0,3).join(',')} frames=${f.length} ${f.map(x=>x.key||Object.keys(x.slots||{}).join('/')).join(' ')}`);
}
