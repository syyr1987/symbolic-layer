/** 真实高考多问大题：多问分解能做到哪一步 */
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);

const QS = [
  '在△ABC中，内角A、B、C的对边分别为a、b、c，已知sinC=√2cosB，a^2+b^2-c^2=√2ab。求B；若a+c=2，求△ABC的面积',
  '已知数列{an}的前n项和为Sn，a1=1，Sn=2an+1。求{an}的通项公式；求{an}的前n项和',
  '已知椭圆C：x^2/4+y^2/3=1。求C的离心率；求C的焦点坐标',
  '棱长为2的正方体ABCD-A1B1C1D1。求其体积；求其外接球的表面积',
  '已知等差数列{an}中，a1=2，公差d=3。求a10；求前10项和S10',
];
for (const q of QS) {
  const r = trySchool(q);
  console.log('Q:', q);
  if (r && r.sector === 'multi') {
    for (const p of r.parts) {
      console.log(`   [${p.ok ? '✓' : '✗'}] ${p.q.slice(-30)}`);
      console.log(`        ${String(p.text || p.reason || '').replace(/\s+/g,' ').slice(0,100)}`);
    }
  } else {
    console.log('   [单问]', String(r && (r.text || r.reason) || 'null').replace(/\s+/g,' ').slice(0,110));
  }
  console.log('');
}
