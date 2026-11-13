import fs from 'fs';
import { trySchool, setSchoolSememes } from './school.js';
setSchoolSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of ['求复数(1+i)/(1-i)','求复数(2+3i)(1-i)','求复数(1+i)/(1-i)的模','复数z=3+4i的虚部'])
  { const r=trySchool(q); console.log(q,'→', r? (r.ok===false?'[缺]'+(r.reason||r.why):(r.text||JSON.stringify(r))):'null'); }
