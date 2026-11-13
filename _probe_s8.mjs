import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { factsFromShape } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const facts = factsFromShape('cube');
const laws = lawsFrom(SEM,['solid_']).filter(l=>!l.applies_to||l.applies_to==='cube');
const r = prove('perp_ll(AC, BB1)', facts, laws, { maxNodes: 5000, debug: true });
console.log('=>', r.ok);
