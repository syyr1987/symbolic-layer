import * as NEWM from './school_solid.js';
import * as OLDM from './_old_solid.mjs';
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
NEWM.setSememes(sem); OLDM.setSememes(sem);

const QS = [
  '棱长为2的正方体的外接球表面积',
  '棱长为2的正方体的外接球体积',
  '棱长为2的正方体的外接球半径',
  '棱长为2的正方体的外接球',
  '棱长为2的正方体的内切球体积',
  '棱长为2的正方体的内切球表面积',
  '棱长为1的正方体的外接球表面积',
  '长宽高分别为1,2,3的长方体的外接球表面积',
  '长宽高分别为1,2,3的长方体的外接球体积',
  '正四面体棱长为2的外接球表面积',
  '正四面体棱长为2的内切球体积',
  '球的半径是3，求表面积',
  '球的半径是3，求体积',
  '球的体积公式',
  '正方体的表面积和外接球半径',
  '随便说点什么',
];
/* 声明化（order 表 → SOLID_ROUTES）的**有意**差异：兜底文案。
 *   旧文案是把正则 source 里的 | 删掉拼出来的：「认出是正方体立方体」，
 *   而且参数提示写死成「（半径 / 高 / 棱长）」，长方体题也这么报。
 *   新文案每条自己写，说的是这条真正需要的参数。
 *   这两处只影响「命中了几何体名但参数不全」时的那句话，不影响任何算出来的值。
 */
const EXPECT_REASON_CHANGE = [
  '长宽高分别为1,2,3的长方体的外接球表面积',
  '长宽高分别为1,2,3的长方体的外接球体积',
  '正方体的表面积和外接球半径',
];

/* 新版**新做出来的能力**：旧版对「球的半径是3，求表面积」答不出（它只从题面认出了
 *   「球」，没把 3 当半径），新版接上了。这类差异是好事，不算回归。
 *   但必须显式列出来 —— 否则「有差异就放过」会让真正的回归混进去。
 */
const EXPECT_NEW_CAPABILITY = [
  '球的半径是3，求表面积',
  '球的半径是3，求体积',
  '球的体积公式',
];

let bad=0, intended=0;
for (const q of QS) {
  const a = OLDM.askSolid(q), b = NEWM.askSolid(q);
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa === sb) { console.log('same:', q, '→', ((b&&(b.text||b.reason))||'null').slice(0,62)); continue; }
  const onlyReason = a && b && a.ok === b.ok && a.ok === false
    && a.kind === b.kind && !('text' in a) && !('text' in b);
  if (EXPECT_REASON_CHANGE.includes(q) && onlyReason) {
    intended++;
    console.log('有意改:', q, '（只换兜底文案）');
    console.log('   old:', String(a.reason).slice(0,90));
    console.log('   new:', String(b.reason).slice(0,90));
    continue;
  }
  // 旧版答不出、新版答得出 —— 能力增量，不是回归
  if (EXPECT_NEW_CAPABILITY.includes(q) && a && a.ok === false && b && b.ok === true) {
    intended++;
    console.log('能力增量:', q, '→', String(b.text).slice(0, 60));
    continue;
  }
  bad++; console.log('DIFF:', q); console.log('  old:', (sa||'null').slice(0,260)); console.log('  new:', (sb||'null').slice(0,260));
}
console.log(bad===0 ? `无意外差异 ✓（有意改动 ${intended} 条，其余全一致）` : `意外差异 ${bad} 条`);
