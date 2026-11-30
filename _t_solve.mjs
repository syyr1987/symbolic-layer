import { solveAngle } from './solid_prove.js';

let pass = 0, fail = 0;
const run = (q, wantDeg, label) => {
  const r = solveAngle(q);
  if (wantDeg === null) {
    const ok = r.ok === false;
    ok ? pass++ : fail++;
    console.log(`${ok ? '✅' : '❌'} ${label}`);
    console.log(`   题面: ${q}`);
    console.log(`   结果: ${r.ok ? `算出 ${r.deg.toFixed(2)}° (不该算出)` : `老实说不会 —— ${r.reason}`}`);
    return;
  }
  const ok = r.ok && Math.abs(r.deg - wantDeg) < 1e-3;
  ok ? pass++ : fail++;
  console.log(`${ok ? '✅' : '❌'} ${label}`);
  console.log(`   题面: ${q}`);
  if (r.ok) {
    console.log(`   答案: ${r.deg.toFixed(4)}°  cos = ${r.cos.toFixed(6)}`);
    console.log(`   目标: ${r.lines[0]} 与 ${r.lines[1]}   构造点: ${r.mids.length ? JSON.stringify(r.mids) : '无'}`);
  } else {
    console.log(`   失败: ${r.reason}`);
  }
};

run('在正方体 ABCD-A1B1C1D1 中，E 为棱 BB1 的中点，求异面直线 AE 与 CD1 所成角',
    Math.acos(Math.sqrt(10)/10)*180/Math.PI, '题1 正方体·BB1中点·AE与CD1');
run('在正方体 ABCD-A1B1C1D1 中，求直线 AB1 与 BC1 所成角', 60, '题2 正方体·体面对角线');
run('在正方体 ABCD-A1B1C1D1 中，M、N 分别是 AB、CD 的中点，求 MN 与 AC 所成角', 45, '题3 正方体·双中点');
run('在正方体 ABCD-A1B1C1D1 中，E 为 AA1 的中点，F 为 CC1 的中点，求 BE 与 DF 所成角',
    Math.acos(0.6)*180/Math.PI, '题4 正方体·两中点·BE与DF');
run('在四棱锥 P-ABCD 中，E 为 PA 的中点，求 BE 与 PC 所成角',
    Math.acos(3/(Math.sqrt(3.5)*Math.sqrt(6)))*180/Math.PI, '题5 四棱锥·PA中点');
run('在正方体 ABCD-A1B1C1D1 中，求二面角 A-BD-C 的大小', null, '题6 二面角（应老实说不会）');
run('在正方体 ABCD-A1B1C1D1 中，求直线 AE 与平面 ABCD 所成角', null, '题7 线面角（应老实说不会）');

console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
