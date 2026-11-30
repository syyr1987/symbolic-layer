import fs from 'node:fs';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum } from './school_trig.js';
import './lib/all_ops.mjs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const spec = (await import('./bootstrap/specs/merge_sort.mjs')).default;
const cand = { zh:'归并排序', en:'merge sort', kind:'法则', symbols:{}, world:'science:math',
  up:['algorithm|算法'], def: spec.def, text:'', scope:'', note:'', src:'bootstrap', verified:'2026-11-26' };
const pool = { ...E, [spec.lawKey]: cand };
setProcLaws(pool);
const num = v => Array.isArray(v) ? v.map(num) : rToNum(v);
const cases = [
  { A: Array.from({length:64}, (_,i) => (i*37+11) % 100) },
  { A: Array.from({length:64}, (_,i) => (i*37+11) % 200 - 100) },
];
for (const c of cases) {
  try {
    const r = calcLaw(cand, c);
    const got = num(r.value);
    const want = [...c.A].sort((a,b)=>a-b);
    console.log(`n=${c.A.length} 步数 ${r.steps} 对? ${JSON.stringify(got)===JSON.stringify(want)}`);
    if (JSON.stringify(got)!==JSON.stringify(want)) {
      console.log(' got 前10:', got.slice(0,10), ' want 前10:', want.slice(0,10));
    }
  } catch (e) { console.log('ERR', e.message.slice(0,200)); }
}
