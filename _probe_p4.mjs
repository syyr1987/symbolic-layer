import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
const facts = [
  'perp_lp(BB1, ABCD)','in(AC, ABCD)','perp_ll(AC, BD)','meet(BD, BB1)',
  'in(BD, BB1D1D)','in(BB1, BB1D1D)',
];
prove('perp_lp(AC, BB1D1D)', facts, laws, { debug: true });
