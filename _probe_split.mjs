/** 多问切分观察：切得对不对，只看切分，不看答案。
 *  切分逻辑本身在 school.js 里（splitQuestions），这里不复制一份 —— 不留两套。 */
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { splitQuestions, trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);

const QS = [
  '已知数列{an}满足a1=1，an+1=2an，求{an}的通项公式；求{an}的前n项和Sn',
  '棱长为2的正方体，求其体积；求半径为1的球的表面积',
  '在△ABC中，a=3，b=4，C=60°，求c；求三角形面积',
  '已知等差数列{an}中a1=1，d=2，求a10，并求S10',
  '正方体ABCD-A1B1C1D1中，证明AC垂直于平面BB1D1D；求异面直线AC与BD1所成的角',
  // 单问对照（不该被切）
  '已知a=1，求a+1',
  '已知椭圆x^2/4+y^2/3=1的离心率，求焦点坐标',
  '求半径为2的圆的面积',
];
for (const q of QS) {
  const parts = splitQuestions(q);
  console.log('Q:', q);
  if (!parts) { console.log('   → 单问，不切\n'); continue; }
  for (const p of parts) {
    const b = trySchool(p.bare);
    const r = (b && b.ok) ? b : trySchool(p.joined);   // 与生产代码同规则：裸跑 ok 就用裸跑
    console.log(`   · 裸: ${p.bare}`);
    console.log(`     拼: ${p.joined}`);
    console.log(`     → ${r && r.sector} / ${r && r.kind} / ok=${r && r.ok} :: ${String(r && (r.text||r.reason)||'null').replace(/\s+/g,' ').slice(0,70)}`);
  }
  console.log('');
}
