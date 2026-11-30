import * as NEWM from './school_plane.js';
import * as OLDM from './_old_plane.mjs';
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
NEWM.setSememes(sem); OLDM.setSememes(sem);

const QS = [
  '已知等腰三角形两边长为3和7，求周长',
  '等腰三角形两边长为5和5，求周长',
  '已知等腰三角形两边长分别为2和2，求周长',
  '求正五边形每个内角的度数',
  '求正五边形的内角和',
  '求三角形的内角和',
  '求正方形的内角和',
  '求长方形的每个内角',
  '求八边形的内角和',
  '求正十二边形的每个内角',
  '求一个普通五边形的每个内角',
  '等腰三角形',
  '求梯形内角和',
  '随便说点什么',
  '求正三边形的内角和',
];
let bad=0;
for (const q of QS) {
  const a = OLDM.askPlane(q), b = NEWM.askPlane(q);
  const sa = JSON.stringify(a), sb = JSON.stringify(b);
  if (sa !== sb) { bad++; console.log('DIFF:', q); console.log('  old:', (sa||'null').slice(0,220)); console.log('  new:', (sb||'null').slice(0,220)); }
  else console.log('same:', q, '→', ((b&&(b.text||b.reason))||'null').slice(0,60));
}
console.log(bad===0 ? '全部一致 ✓' : `不一致 ${bad} 条`);
