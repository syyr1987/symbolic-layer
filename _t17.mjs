import fs from 'fs';
import { trySchool, setSchoolSememes } from './school.js';
const sl = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
setSchoolSememes(sl.entries);
for (const q of ['在三角形ABC中，acosB=bcosA，判断三角形形状','在三角形ABC中，asinA=bsinB，判断三角形形状','在三角形ABC中，bcosB=ccosC，判断三角形形状','在三角形ABC中，已知a=2,b=3,C=60°，求c'])
  { let r=null; try{r=trySchool(q);}catch(e){r={ok:false,reason:e.message}}
    console.log(q,'→', r?(r.ok===false?('[缺]'+r.reason):r.text):'null'); }
