import { shapeWithPoints, angleLL, parseGoal, parseMidpoints, SHAPES } from './solid_prove.js';
import { toFloat } from './solid_exact.js';

let pass = 0, fail = 0;
const chk = (name, got, want, tol = 1e-3) => {
  const ok = got !== null && Math.abs(got - want) < tol;
  if (ok) pass++; else fail++;
  console.log(`${ok ? '✅' : '❌'} ${name}: got=${got === null ? 'null' : got.toFixed(4)} want=${want}`);
};

console.log('═══ 题 1：E 为 BB1 中点，求 AE 与 CD1 所成角 ═══');
const Q1 = '在正方体 ABCD-A1B1C1D1 中，E 为棱 BB1 的中点，求异面直线 AE 与 CD1 所成角';
console.log('  解析中点:', JSON.stringify(parseMidpoints(Q1)));
console.log('  解析目标:', parseGoal(Q1));
const s1 = shapeWithPoints('cube', { E: 'BB1' });
chk('E 坐标 x', toFloat(s1.points.E[0]), 1);
chk('E 坐标 z', toFloat(s1.points.E[2]), 0.5);
chk('AE与CD1 角', angleLL(s1.points, 'AE', 'CD1').deg, Math.acos(Math.sqrt(10)/10)*180/Math.PI);

console.log('\n═══ 题 2：正方体 AB1 与 BC1 所成角 ═══');
const p = SHAPES.cube.points;
chk('AB1与BC1', angleLL(p, 'AB1', 'BC1').deg, 60);

console.log('\n═══ 题 3：M、N 分别是 AB、CD 中点，求 MN 与 AC 所成角 ═══');
const Q3 = '在正方体 ABCD-A1B1C1D1 中，M、N 分别是 AB、CD 的中点，求 MN 与 AC 所成角';
console.log('  解析中点:', JSON.stringify(parseMidpoints(Q3)));
const s3 = shapeWithPoints('cube', { M: 'AB', N: 'CD' });
chk('M 坐标', toFloat(s3.points.M[0]), 0.5);
chk('N 坐标 y', toFloat(s3.points.N[1]), 1);
chk('MN与AC 角', angleLL(s3.points, 'MN', 'AC').deg, 45);

console.log('\n═══ 题 4：E、F 是 AA1、CC1 中点，求 BE 与 DF 所成角 ═══');
const s4 = shapeWithPoints('cube', { E: 'AA1', F: 'CC1' });
chk('BE与DF 角', angleLL(s4.points, 'BE', 'DF').deg, Math.acos(0.6)*180/Math.PI);

console.log('\n═══ 题 5：长方体 2×1×1，E 为 BB1 中点，求 AE 与 CD1 ═══');
const s5 = shapeWithPoints('cuboid', { E: 'BB1' });
// 长方体: A(0,0,0) B(2,0,0) C(2,1,0) D(0,1,0) A1(0,0,1) B1(2,0,1) C1(2,1,1) D1(0,1,1)
// E=(2,0,0.5). AE=(2,0,0.5). CD1=D1-C=(-2,0,1). dot=-4+0.5=-3.5
// |AE|=√4.25=2.0616, |CD1|=√5=2.2361 → cos=3.5/4.6098=0.7593
chk('长方体 AE与CD1', angleLL(s5.points, 'AE', 'CD1').deg, Math.acos(3.5/(Math.sqrt(4.25)*Math.sqrt(5)))*180/Math.PI);

console.log('\n═══ 题 6：正四棱锥 P-ABCD，E 为 PA 中点，求 BE 与 PC 所成角 ═══');
// A(0,0,0) B(2,0,0) C(2,2,0) D(0,2,0) P(1,1,2)
// E=(0.5,0.5,1). BE=(-1.5,0.5,1). PC=(1,1,-2)
// dot=-1.5+0.5-2=-3. |BE|=√(2.25+0.25+1)=√3.5=1.8708, |PC|=√6=2.4495
// cos=3/(1.8708*2.4495)=3/4.5826=0.6547
const s6 = shapeWithPoints('pyramid', { E: 'PA' });
chk('棱锥 BE与PC', angleLL(s6.points, 'BE', 'PC').deg, Math.acos(3/(Math.sqrt(3.5)*Math.sqrt(6)))*180/Math.PI);

console.log(`\n═══ ${pass} 通过 / ${fail} 失败 ═══`);
process.exit(fail ? 1 : 0);
