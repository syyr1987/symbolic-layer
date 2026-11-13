import fs from 'fs';
import { trySchool, setSchoolSememes, routeSector } from './school.js';
setSchoolSememes(JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries);
for (const q of ['求复数(1+i)/(1-i)','求复数(2+3i)(1-i)']) {
  console.log(q, '→ sector:', routeSector(q)?.key, '| trySchool:', JSON.stringify(trySchool(q)));
}
