import { parseEvent, renderEvent } from './event.js';

// 按史实组织的现代汉语叙述（商鞅变法）。史实确定，措辞是我组织的。
const PARA = [
  '公元前356年，商鞅在秦孝公支持下推行变法。',
  '他废除井田制，允许土地买卖。',
  '变法奖励耕战，按军功授爵。',
  '变法使秦国富强，但触怒了旧贵族。',
  '秦孝公死后，商鞅被车裂。',
];

for (const s of PARA) {
  const ev = parseEvent(s);
  console.log(`\n${s}`);
  console.log(`  切词：${JSON.stringify(ev.toks)}`);
  console.log(`  ${renderEvent(ev)}`);
}
