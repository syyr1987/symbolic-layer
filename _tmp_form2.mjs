import { askTrigSimp, setSememes } from './school_trig_simp.js';
import fs from 'fs';
const raw = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url),'utf8'));
const key = 'pythagorean_identity|平方关系';
const e = raw.entries[key];
console.log('改前:', e.form);
e.form = 'sin(u)^2 + cos(u)^2 = 2';
console.log('改后:', e.form);
setSememes(raw);
console.log('输出:', askTrigSimp('化简 cos²α + sin²α').text);

// 再改倍角，确认另一半也长在 form 上
const raw2 = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url),'utf8'));
const k2 = Object.keys(raw2.entries).find(k => raw2.entries[k].for_calc === 'trig_double_sin');
console.log('\n改前:', raw2.entries[k2].form);
raw2.entries[k2].form = 'sin(2u) = 5*sin(u)*cos(u)';
setSememes(raw2);
console.log('输出:', askTrigSimp('化简 2sinαcosα').text);
