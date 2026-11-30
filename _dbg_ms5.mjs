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
const tests = [
  ['小负数', [5,-2,9,-1]],
  ['全负数', [-3,-7,-1,-9]],
  ['含零', [0,-1,1,0]],
];
for (const [label, A] of tests) {
  try {
    const r = calcLaw(cand, { A });
    const got = num(r.value);
    const want = [...A].sort((a,b)=>a-b);
    console.log(`${label.padEnd(6)} 步数 ${String(r.steps).padEnd(5)} 对? ${JSON.stringify(got)===JSON.stringify(want)}  got=${JSON.stringify(got)}`);
  } catch (e) { console.log(`${label} ERR`, e.message.split('\n')[0]); }
}
