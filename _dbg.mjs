import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { solidFacts } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM,['solid_']).filter(l=>l.premises.length>0).filter(l=>l.key!=='rule_line_in_face|线在面内');
const facts = solidFacts('cube');
const r = prove('perp_pp(ABCD, BCC1B1)', facts, laws, { maxDepth: 5, maxNodes: 3000, debug: true });
console.log('===', r.ok ? r.steps.length : 'fail');
