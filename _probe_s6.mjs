import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>!l.applies_to||l.applies_to==='cube');
console.log('2 facts:', prove('perp_ll(AC, BB1)', ['perp_lp(BB1, ABCD)','in(AC, ABCD)'], laws, {maxNodes:50000}).ok);
console.log('2 facts + 干扰面:', prove('perp_ll(AC, BB1)', ['perp_lp(BB1, ABCD)','in(AC, ABCD)','in(AC, ABB1A1)','in(AC, BCC1B1)'], laws, {maxNodes:50000}).ok);
const r = prove('perp_ll(AC, BB1)', ['perp_lp(BB1, ABCD)','in(AC, ABCD)','in(AC, ABB1A1)'], laws, {maxNodes:50, debug:true});
