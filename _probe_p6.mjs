import fs from 'fs';
import { prove, lawsFrom } from './prove.js';
const SEM = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const laws = lawsFrom(SEM, ['solid_']);
const facts = ['para_ll(AA1, BB1)','para_ll(BB1, CC1)'];
console.log('laws 里 para 相关：', laws.filter(l=>/para/.test(l.concludes)).map(l=>l.key+':'+l.concludes+':'+JSON.stringify(l.premises)));
const r = prove('para_ll(AA1, CC1)', facts, laws, { debug: true });
console.log('=>', r.ok);
