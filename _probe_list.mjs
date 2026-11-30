import fs from 'node:fs';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import { rToNum, rStr } from './school_trig.js';
import './lib/all_ops.mjs';
const E = JSON.parse(fs.readFileSync('./core/sememes.json','utf8')).entries;
setProcLaws(E);
// 探针：列表字面量 + push + 递归 + 索引
const probe = {
  def: { kind:'procedure', params:['n'], init:{}, complexity:'O(n)',
    steps:[
      { op:'set', var:'A', expr:'[3, 1, 2]' },
      { op:'set', var:'out', expr:'[]' },
      { op:'set', var:'i', expr:'0' },
      { op:'while', cond:'i < len(A)', body:[
        { op:'push', list:'out', expr:'A[i] * 10' },
        { op:'set', var:'i', expr:'i + 1' } ]},
      { op:'return', expr:'out' } ] },
  zh:'probe', en:'probe' };
const r = calcLaw(probe, { n: 1 });
console.log('列表字面量 + push + 索引 →', JSON.stringify(r.value), ' 步数', r.steps);
