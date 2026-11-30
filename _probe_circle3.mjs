import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);
for (const q of [
  '求半径为2的圆的面积',
  '求半径为3的圆的周长',
  '求半径为2的圆的面积和周长',
  '圆的直径是6，求圆的面积',
  '已知圆的直径为10，求它的周长',
  '圆的半径为3，求面积',
  '半径为1/2的圆的面积',
  '已知圆的方程为x^2+y^2=4，求圆的面积',
  '已知圆的方程为x^2+y^2=4，求圆的面积和周长',
  '圆x^2+y^2-4x=0的面积',
  '求半径为2的球的表面积',
  '圆锥底面半径为2，求它的侧面积',
  '已知圆的方程，求圆的周长',
]) {
  const r = trySchool(q);
  console.log('Q:', q, '\n   ', r && r.sector, r && r.ok, '|', r && (r.text || r.reason), '\n');
}
