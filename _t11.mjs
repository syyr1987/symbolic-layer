import fs from 'fs';
import { trySchool, setSchoolSememes } from './school.js';
const sl = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
setSchoolSememes(sl.entries);
for (const q of ['已知等腰三角形两边长为3和7，求周长','已知等腰三角形两边长为5和6，求周长','已知等腰三角形两边长为4和4，求周长','求正五边形每个内角的度数','求六边形的内角和','求正十二边形每个内角的度数','求五边形的每个内角'])
  { let r=null; try{r=trySchool(q);}catch(e){r={ok:false,reason:e.message}}
    console.log(q,'→', r?(r.ok===false?('[缺]'+r.reason):r.text):'null'); }
