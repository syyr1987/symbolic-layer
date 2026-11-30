import { trySchool, setSchoolSememes } from './school.js';
import fs from 'fs';
setSchoolSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url),'utf8')));
for (const q of [
  '化简 sin15°',
  '化简 sin15°的值',
  '已知cosα=1/2，求sin(α/2)',
  '化简 sinα+sinβ',
  '化简 asinα+bcosα',
  '化简 tanα',
  '化简 1',
]) {
  const r = trySchool(q);
  console.log(q.padEnd(22), '→', r && r.ok ? String(r.text).slice(0,70) : ('（' + (r && (r.task||r.reason||'未接')) + '）'));
}
