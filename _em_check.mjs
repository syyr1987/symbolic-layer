import { parseEvents, renderEvent } from './event.js';
import fs from 'fs';
const em = JSON.parse(fs.readFileSync('core/event_memory.json','utf8'));
const byDoc = {};
for (const e of em.events) (byDoc[e.doc] ||= []).push(e);

for (const doc of Object.keys(byDoc)) {
  console.log(`\n═══ ${doc} ═══`);
  const seen = new Set();
  for (const g of byDoc[doc]) {
    if (seen.has(g.sent)) continue; seen.add(g.sent);
    const sys = parseEvents(g.text);
    console.log(`\n【句${g.sent}】${g.text}`);
    console.log(`  gold: ${renderEvent({verb:g.verb, ...g.slots})}`);
    for (const s of sys) console.log(`  sys : ${renderEvent(s)}`);
  }
}
