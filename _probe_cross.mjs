/**
 * 跨领域题现状摸底：sector 是单选，一道题只能落一个板块。
 *   这个探针只回答一个问题：题面里出现两个领域的东西时，现在会发生什么。
 */
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js']) {
  (await import(f)).setSememes(sem);
}

const QS = [
  // 单板块内部的跨（理论上能答）
  '棱长为2的正方体的外接球的体积',
  '已知椭圆x^2/4+y^2/3=1的离心率，求焦点坐标',
  // 真跨板块：需要 A 的输出当 B 的输入
  '在△ABC中，a=3，b=4，C=60°，求外接圆半径',
  '已知三角形三边长分别为3,4,5，求其面积和外接圆半径',
  '等差数列{an}中，a1=1，d=2，求a10，并求sin(a10)',
  '已知椭圆x^2/4+y^2/3=1，求其离心率，并求该椭圆内接正方形的面积',
  // 两问分属不同板块
  '已知正方体棱长为2，求其体积；已知球的半径为1，求其表面积',
  // 概率 + 数列
  '袋中有3红2白，有放回取3次，求恰有2次红球的概率，并求取到红球次数的期望',
];
for (const q of QS) {
  const r = trySchool(q);
  console.log('Q:', q);
  console.log('   sector =', r && r.sector, '| kind =', r && r.kind, '| ok =', r && r.ok);
  console.log('   →', String(r && (r.text || r.reason) || 'null').replace(/\s+/g,' ').slice(0, 130));
  console.log('');
}
