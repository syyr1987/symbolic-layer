import fs from 'node:fs';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum } from './school_trig.js';
import { isR } from './exact_value.js';
import './lib/all_ops.mjs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const spec = (await import('./bootstrap/specs/merge_sort.mjs')).default;
const cand = { zh:'归并排序', en:'merge sort', kind:'法则', symbols:{}, world:'science:math',
  up:['algorithm|算法'], def: spec.def, text:'', scope:'', note:'', src:'bootstrap', verified:'2026-11-26' };
const pool = { ...E, [spec.lawKey]: cand };
setProcLaws(pool);
const num = v => Array.isArray(v) ? v.map(num) : (isR(v) ? rToNum(v) : v);
for (const n of [8, 16, 32, 64]) {
  const A = Array.from({length:n}, (_,i) => (i*37+11) % 100);
  try {
    const r = calcLaw(cand, { A });
    const got = num(r.value);
    const want = [...A].sort((a,b)=>a-b);
    const ok = JSON.stringify(got)===JSON.stringify(want);
    console.log(`n=${String(n).padEnd(3)} 步数 ${String(r.steps).padEnd(6)} 对? ${ok}`);
    if (!ok) console.log('   got:', JSON.stringify(got).slice(0,120), '\n   want:', JSON.stringify(want).slice(0,120));
  } catch (e) { console.log(`n=${n} ERR`, e.message.split('\n')[0]); }
}
