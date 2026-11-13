import fs from 'fs';
import { lawsFrom, varsOf } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { forwardOnce } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
let cur = solidFacts('cube');
// 公理
for (const l of laws) if (!l.premises.length && !varsOf(l.concludes).length) cur.push(l.concludes);
console.log('公理补完:', cur.filter(x=>x.startsWith('perp_lp')).length, '条 perp_lp');
console.log(cur.filter(x=>x.startsWith('perp_lp')).slice(0,8));
for (let r=1;r<=4;r++){
  const added = forwardOnce(cur, laws.map(l=>l.build?{...l,_buildFns:{}}:l));
  cur=[...cur,...added];
  const hit = cur.filter(x=>x==='perp_lp(A1C1, BB1D1D)');
  console.log(`轮 ${r} 新增 ${added.length}  有 perp_lp(A1C1,BB1D1D)? ${hit.length?'YES':'no'}`);
  if (r===1) console.log('  新 perp_ll 样例:', added.filter(x=>x.startsWith('perp_ll')).slice(0,6));
  if (r===1) console.log('  新 perp_lp 样例:', added.filter(x=>x.startsWith('perp_lp')).slice(0,6));
}
console.log('\n所有 perp_lp:', cur.filter(x=>x.startsWith('perp_lp')).length);
console.log(cur.filter(x=>x.startsWith('perp_lp')).join('\n'));
