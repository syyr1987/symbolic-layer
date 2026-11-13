import fs from 'fs';
import { lawsFrom, varsOf, parse } from './prove.js';
import { solidFacts } from './solid_prove.js';
import { forwardOnce } from './refute.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.key!=='rule_line_in_face|线在面内');
let cur = solidFacts('cube');
for (const l of laws) if (!l.premises.length && !varsOf(l.concludes).length) cur.push(l.concludes);
cur.push('perp_lp(A1B1, AB1D1)');

const origin = new Map();
for (let r=1;r<=3;r++){
  const added = forwardOnce(cur, laws, 400, origin);
  cur=[...cur,...added];
  const hit = cur.filter(x=>x==='para_ll(B1C1, B1D1)'||x==='para_ll(B1D1, B1C1)');
  console.log(`轮 ${r} 新增 ${added.length}  有 para_ll(B1C1,B1D1)? ${hit.length?'YES':'no'}`);
  if (hit.length) {
    console.log('  来源:', origin.get(hit[0]));
    // 反查：哪些 perp_lp 涉及 AB1D1
    console.log('  perp_lp(*, AB1D1):', cur.filter(x=>/^perp_lp\([^,]+, AB1D1\)$/.test(x)));
    console.log('  所有 para_ll 里带 B1C1 的:', cur.filter(x=>x.startsWith('para_ll')&&x.includes('B1C1')));
    break;
  }
}
