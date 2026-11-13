import fs from 'fs';
import { trySchool, setSchoolSememes } from './school.js';
const sl = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
setSchoolSememes(sl.entries);
const qs = [
 '在三角形ABC中，已知a=2,b=√3,A=60°，求B',
 '在三角形ABC中，已知a=2,b=sqrt(3),A=60°，求B',
 '在三角形ABC中，已知a=2,b=1.732,A=60°，求B',
 '已知sinα=3/5，α为第二象限角，求cosα',
 '已知sinα=3/5，求cosα',
 '已知tanα=2，求sin2α',
 '求sin75°的值',
 '求tan75°的值',
];
for (const q of qs) {
  let r=null; try{r=trySchool(q);}catch(e){r={err:e.message}}
  console.log(q, '\n  →', r ? (r.ok===false?'[缺]'+r.reason:r.text).slice(0,180) : 'null');
}
