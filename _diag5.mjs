import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
import { proveSolid, parseShape, parseGiven, parseGoal } from './solid_prove.js';
const SEM = JSON.parse(fs.readFileSync('core/sememes.json','utf8')).entries;
const q = '四棱锥 P-ABCD 中，PA ⊥ 平面 ABCD，求证 BD ⊥ 平面 PAC';
const sp = parseShape(q);
console.log('shape', sp);
console.log('goal', parseGoal(q));
console.log('given', parseGiven(q));
// 看 facts
const r0 = proveSolid(q, SEM, { debug: false });
console.log('facts', r0.facts);
// 单独看关键事实在不在
import { factsFromShape } from './solid_prove.js';
const mod = await import('./solid_prove.js');
