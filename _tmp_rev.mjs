import { askTrigSimp, setSememes } from './school_trig_simp.js';
import fs from 'fs';
const raw = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url),'utf8'));
setSememes(raw);
const qs = [
  '化简 cos²α - sin²α',
  '化简 2sinαcosα',
  '化简 cos²α + sin²α',
  '化简 sin2α',
  '化简 1 - 2sin²α',
  '化简 2cos²α - 1',
  '化简 cos2α',
  '化简 sinαcosα',
];
for (const q of qs) {
  const r = askTrigSimp(q);
  console.log(q.padEnd(22), '→', r ? r.text : 'null');
}
