import * as NEWM from './school_trig.js';
import * as OLDM from './_old_trig.mjs';
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
NEWM.setSememes(sem); OLDM.setSememes(sem);

const QS = [
  '已知cosα=3/5，且α在第一象限，求sin(α/2)',
  '已知cosα=3/5，且α在第一象限，求cos(α/2)',
  '已知cosα=3/5，且α在第一象限，求tan(α/2)',
  '已知cosα=-3/5，且α在第三象限，求sin(α/2)',
  '已知cosα=-3/5，且α在第三象限，求cos(α/2)',
  '已知cosα=-3/5，且α在第三象限，求tan(α/2)',
  '已知cosα=1/2，求cos(α/2)',
  '已知cosα=0，且α在第一象限，求sin(α/2)',
  '已知cosα=-1，且α在第二象限，求tan(α/2)',
  '已知cosα=4/5，α是锐角，求cos(α/2)',
];
// sin 支的差异是**有意**的：改之前 lawText 的返回值拿去做 replace，
//   而 replace 的目标在 form 里不存在，于是公式印两遍，前一遍还带 ±（sin 恒非负，那个 ± 是错的）。
//   所以这几条不要求文本相同，只要求 value 相同、且新文本里没有 ±。
const EXPECT_TEXT_CHANGE = [
  '已知cosα=3/5，且α在第一象限，求sin(α/2)',
  '已知cosα=-3/5，且α在第三象限，求sin(α/2)',
  '已知cosα=-3/5，且α在第三象限，求sin(α/2)',
  '已知cosα=0，且α在第一象限，求sin(α/2)',
];
let bad=0, intended=0;
for (const q of QS) {
  const a = OLDM.askTrig(q), b = NEWM.askTrig(q);
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa === sb) { console.log('same:', q, '→', ((b&&(b.text||b.reason))||'null').slice(0,70)); continue; }
  const valSame = a && b && a.value === b.value && a.ok === b.ok;
  const noPm = !(b && String(b.text).includes('±'));
  if (EXPECT_TEXT_CHANGE.includes(q) && valSame && noPm) {
    intended++;
    console.log('有意改:', q, '（value 不变，去掉重复公式与错误的 ±）');
    continue;
  }
  bad++;
  console.log('DIFF:', q);
  console.log('  old:', (sa||'null').slice(0,300));
  console.log('  new:', (sb||'null').slice(0,300));
}
console.log(bad===0
  ? `无意外差异 ✓（有意改动 ${intended} 条，其余全一致）`
  : `意外差异 ${bad} 条`);
