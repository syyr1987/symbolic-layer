import { askTrigSimp, setSememes } from './school_trig_simp.js';
import fs from 'fs';
setSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url),'utf8')));
for (const q of [
  '化简 sinα/(1+cosα)',
  '化简 (1-cosα)/sinα',
  '化简 sinα/(1-cosα)',
  '化简 (1+cosα)/sinα',
  '化简 sin2α/(1+cos2α)',
  '化简 cos²α - sin²α',
  '化简 sinα',
]) {
  const r = askTrigSimp(q);
  console.log(q.padEnd(24), '→', r ? r.text : 'null');
}
