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
const r = calcLaw(cand, { A: [8,3,5,1,9,2,7,4] });
const num = v => Array.isArray(v) ? v.map(num) : rToNum(v);
console.log('结果', JSON.stringify(num(r.value)), '步数', r.steps);
// 只看深度 0 的合并循环
const t0 = r.trace.filter(x => x.depth === 0);
console.log('\n深度 0 轨迹：');
for (const t of t0) console.log(` [${t.n}] ${t.op}  ${t.note}`);
