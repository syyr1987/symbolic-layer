import fs from 'node:fs';
import { runProcedure } from './lib/proc/interp.mjs';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum } from './school_trig.js';
import { evalExprExact } from './sememe_calc.js';
import './lib/all_ops.mjs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
const spec = (await import('./bootstrap/specs/merge_sort.mjs')).default;
const cand = { zh:'归并排序', en:'merge sort', kind:'法则', symbols:{}, world:'science:math',
  up:['algorithm|算法'], def: spec.def, text:'', scope:'', note:'', src:'bootstrap', verified:'2026-11-26' };
const pool = { ...E, [spec.lawKey]: cand };
setProcLaws(pool);
const R = v => (v && v.terms ? rToNum(v) : v);
for (const n of [8, 16, 32, 64]) {
  const A = Array.from({length:n}, (_,i) => (i*37+11) % 100);
  try {
    const r = runProcedure(cand, { A }, { evalExpr: evalExprExact, lookupProc: k => pool[k] && pool[k].def && pool[k].def.kind==='procedure' ? pool[k] : null, maxSteps: 500000 });
    const got = r.value.map(R);
    const want = [...A].sort((a,b)=>a-b);
    console.log(`n=${String(n).padEnd(3)} 步数 ${String(r.steps).padEnd(7)} 对? ${JSON.stringify(got)===JSON.stringify(want)}`);
  } catch (e) { console.log(`n=${n} ERR`, e.message.slice(0,100)); }
}
