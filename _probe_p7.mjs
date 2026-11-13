import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
const base = ['perp_lp(BB1, ABCD)','in(AC, ABCD)','perp_ll(AC, BD)','meet(BD, BB1)','in(BD, BB1D1D)','in(BB1, BB1D1D)'];
const facts = [...base, 'para_ll(AA1, BB1)', 'para_ll(BB1, CC1)'];
const r = prove('para_ll(AA1, CC1)', facts, laws, { debug: true });
console.log('=>', r.ok, r.reason||'');
