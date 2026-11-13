import fs from 'fs';
import { askTrig, setSememes } from './school_trig.js';
setSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of [
 '在三角形ABC中，已知a=2,b=√3,A=60°，求B',
 '在三角形ABC中，已知a=√3,b=2,A=60°，求B',
 '在三角形ABC中，已知a=2,b=3,C=60°，求c',
 '在三角形ABC中，已知a=3,b=4,c=5，求C',
]) { const r = askTrig(q); console.log(q,'\n  →', r? (r.ok===false?'[缺]'+r.reason:r.text):'null'); }
