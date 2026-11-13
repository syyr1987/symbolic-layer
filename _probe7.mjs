import { parseEvents, renderEvent } from './event.js';
import fs from 'fs';
const em=JSON.parse(fs.readFileSync('core/event_memory.json','utf8'));
for (const e of em.events) {
  if (!['接受','触怒','编成'].includes(e.verb)) continue;
  console.log(`\n【gold ${e.verb}】${e.text}`);
  for (const s of parseEvents(e.text)) console.log('  '+renderEvent(s));
}
