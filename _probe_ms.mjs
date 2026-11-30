import fs from 'node:fs';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum, rStr } from './school_trig.js';
import './lib/all_ops.mjs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
setProcLaws(E);

const MS = {
  zh:'归并排序探针', en:'merge_sort_probe',
  def:{ kind:'procedure', params:['A'], init:{ n:'len(A)' }, complexity:'O(n log n)',
    steps:[
      { op:'if', cond:'n <= 1', then:[{ op:'return', expr:'A' }] },
      { op:'set', var:'mid', expr:'floor(n / 2)' },
      { op:'set', var:'L', expr:'[]' },
      { op:'set', var:'Rr', expr:'[]' },
      { op:'set', var:'i', expr:'0' },
      { op:'while', cond:'i < n', body:[
        { op:'if', cond:'i < mid',
          then:[{ op:'push', list:'L', expr:'A[i]' }],
          else:[{ op:'push', list:'Rr', expr:'A[i]' }] },
        { op:'set', var:'i', expr:'i + 1' } ]},
      { op:'call', var:'L2', proc:'_probe_ms', args:{ A:'L' } },
      { op:'call', var:'R2', proc:'_probe_ms', args:{ A:'Rr' } },
      { op:'set', var:'out', expr:'[]' },
      { op:'set', var:'p', expr:'0' },
      { op:'set', var:'q', expr:'0' },
      { op:'while', cond:'p + q < n', body:[
        { op:'if', cond:'p < len(L2)',
          then:[
            { op:'if', cond:'q < len(R2)',
              then:[
                { op:'if', cond:'L2[p] <= R2[q]',
                  then:[{ op:'push', list:'out', expr:'L2[p]' }, { op:'set', var:'p', expr:'p + 1' }],
                  else:[{ op:'push', list:'out', expr:'R2[q]' }, { op:'set', var:'q', expr:'q + 1' }] } ],
              else:[{ op:'push', list:'out', expr:'L2[p]' }, { op:'set', var:'p', expr:'p + 1' }] } ],
          else:[{ op:'push', list:'out', expr:'R2[q]' }, { op:'set', var:'q', expr:'q + 1' }] } ]},
      { op:'return', expr:'out' } ] },
  about:'algorithm|算法' };

E['_probe_ms'] = MS;
setProcLaws(E);
const num = v => Array.isArray(v) ? v.map(num) : rToNum(v);
for (const A of [[5,2,9,1], [3,3,1,2,2], [1], [], [4,3,2,1,0]]) {
  try {
    const r = calcLaw(MS, { A });
    console.log(JSON.stringify(A), '→', JSON.stringify(num(r.value)), ` 步数 ${r.steps}`);
  } catch (e) { console.log(JSON.stringify(A), '→ ERR', e.message.slice(0,120)); }
}
