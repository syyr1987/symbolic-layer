import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);

const QS = [
  '求半径为2的圆的面积',
  '圆的半径为3，求面积',
  '半径为1/2的圆的面积',
  '已知圆的半径为5，求圆的面积',
  '圆的面积是多少，半径是4',
  '求半径为2的球的表面积',
  '圆锥底面半径为2，求它的侧面积',
  '已知圆的方程为x^2+y^2=4，求圆的面积',
];
for (const q of QS) {
  const r = trySchool(q);
  console.log('Q:', q);
  console.log('  sector=', r && r.sector, 'ok=', r && r.ok, '|', r && (r.text || r.reason));
}
