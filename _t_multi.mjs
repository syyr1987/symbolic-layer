/** 多问分解验证：能答的必须一样能答，多问的必须比原来答得多 */
import fs from 'fs';
const sem = JSON.parse(fs.readFileSync('./core/sememes.json','utf8'));
const { trySchool } = await import('./school.js');
for (const f of ['./school_conic.js','./school_plane.js','./school_solid.js','./school_trig.js','./school_prob.js','./school_seq.js','./school_line.js','./school_vec.js']) (await import(f)).setSememes(sem);

const QS = [
  // 多问：期望全部问都答出
  //   第 1 条只有 1 问能答 —— 递推这块只算通项，「前 n 项和」现在**明确报缺**。
  //   原来它是静默丢掉第 2 问还报 ok:true，那比报缺坏得多：报缺至少知道自己不会。
  ['已知数列{an}满足a1=1，an+1=2an，求{an}的通项公式；求{an}的前n项和Sn', 1],
  ['已知椭圆C：x^2/4+y^2/3=1，求C的离心率；求C的焦点坐标', 2],
  ['棱长为2的正方体，求其体积；求其外接球半径', 2],
  ['在△ABC中，a=3，b=4，C=60°，求c；求三角形面积', 2],
  ['已知等差数列{an}中a1=1，d=2，求a10，并求S10', 2],
  // 单问：不能被切碎
  ['已知a=1，求a+1', 0],
  ['已知椭圆x^2/4+y^2/3=1的离心率，求焦点坐标', 0],
  ['求半径为2的圆的面积', 'ok'],
  ['已知sinα=3/5，求cos2α', 'ok'],
  ['棱长为3的正方体的体积', 'ok'],
];
let bad = 0;
for (const [q, want] of QS) {
  const r = trySchool(q);
  const isMulti = r && r.sector === 'multi';
  const n = isMulti ? (r.parts || []).filter(p => p.ok).length : 0;
  // want 的三种取值：
  //   0    只守「不许被切碎」—— 结构判据。原来只有这一种，
  //        于是 ['求半径为2的圆的面积', 0] 答不出也一直绿：它确实没被切碎，
  //        但「没被切碎」和「答得出」是两件事。
  //   'ok' 不切碎 **并且** 答得出 —— 能答的题该用这一档，别再只守结构。
  //   n    多问，至少答出 n 问。
  const ok = want === 0 ? !isMulti
    : want === 'ok' ? (!isMulti && !!(r && r.ok))
    : (isMulti && n >= want);
  if (!ok) bad++;
  console.log(`${ok ? '✓' : '✗'} 期望${want === 0 ? '单问(不切碎)' : want === 'ok' ? '单问(答得出)' : want + '问'} 实得${isMulti ? n + '问' : '单问'}`);
  console.log(`   ${q}`);
  if (isMulti) console.log(`   → ${String(r.text).replace(/\n/g, ' ⏎ ').slice(0, 160)}`);
  else console.log(`   → ${String(r && (r.text || r.reason) || 'null').replace(/\s+/g, ' ').slice(0, 110)}`);
  console.log('');
}
console.log(bad === 0 ? '全部通过 ✓' : `失败 ${bad} 条`);
