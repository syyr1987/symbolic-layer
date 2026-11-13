import { askTrig } from './school_trig.js';
import fs from 'fs';
import { setSememes } from './school_trig.js';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of ['求sin75°的值','求tan75°的值','求cos75°的值','求sin15°的值','求sin105°的值','求sin30°的值','求tan15°的值'])
  { const r = askTrig(q); console.log(q,'→', r? (r.ok===false?'[缺]'+r.reason:r.text):'null'); }
