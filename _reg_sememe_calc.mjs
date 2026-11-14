import fs from 'fs';
import { calcLaw, verifyDerive } from './sememe_calc.js';
import { makeLawSet } from './sememe_law.js';

const sem = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const LAW = makeLawSet(['line_']);
LAW.setSememes(sem);
const law = LAW.lawOf('line_point_distance');
if (!law) throw new Error('查不到法则');

console.log('法则：', law.zh);
console.log('calc：', law.calc);
console.log();

let ok = 0, bad = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const pass = Math.abs(got - want) <= tol;
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}`);
  console.log(`   得 ${got}　应为 ${want}`);
};

/* ── 领域一：直线与圆 —— 圆心到直线，判位置关系 ── */
// 圆 x²+y²-2x-4y+1=0 的圆心 (1,2)，到 3x+4y-5=0
// d = |3+8-5|/5 = 6/5；r = 2，d < r 所以相交
chk('直线与圆：圆心 (1,2) 到 3x+4y-5=0',
  calcLaw(law, { point: { x: 1, y: 2 }, line: { A: 3, B: 4, C: -5 } }), 6 / 5);

/* ── 领域二：圆锥曲线 —— 焦点到准线 ── */
// 椭圆 x²/25+y²/9=1，a=5 b=3 c=4，右焦点 (4,0)，右准线 x=25/4
// 一般式 x - 25/4 = 0，d = |4 - 6.25| = 9/4
chk('圆锥曲线：右焦点 (4,0) 到准线 x=25/4',
  calcLaw(law, { point: { x: 4, y: 0 }, line: { A: 1, B: 0, C: -25 / 4 } }), 9 / 4);

/* ── 领域三：平面几何 —— 角平分线判定 ── */
// ∠AOB 由 3x+4y=0 与 4x-3y=0 构成，点 P(7,1) 到两边距离应相等（都等于 5）
const d1 = calcLaw(law, { point: { x: 7, y: 1 }, line: { A: 3, B: 4, C: 0 } });
const d2 = calcLaw(law, { point: { x: 7, y: 1 }, line: { A: 4, B: -3, C: 0 } });
chk('平面几何：P(7,1) 到 OA 的距离', d1, 5);
chk('平面几何：P(7,1) 到 OB 的距离', d2, 5);
console.log(`   → 两边相等（${d1} = ${d2}），P 在角平分线上：${Math.abs(d1 - d2) < 1e-12 ? '成立' : '不成立'}`);

/* ── 领域四：同一题换写法，验证法向量覆盖竖直线 ── */
// 直线 x=3（B=0，斜率不存在），点 (0,0) 到它距离应为 3
chk('竖直线 x=3：点 (0,0) 到它的距离',
  calcLaw(law, { point: { x: 0, y: 0 }, line: { A: 1, B: 0, C: -3 } }), 3);

/* ── 两条路对账：derive 推的和 calc 直接算的是不是同一个数 ── */
console.log('\n=== derive 与 calc 对账 ===');
const cases = [
  ['直线与圆', { point: { x: 1, y: 2 }, line: { A: 3, B: 4, C: -5 } }],
  ['圆锥曲线', { point: { x: 4, y: 0 }, line: { A: 1, B: 0, C: -25 / 4 } }],
  ['平面几何', { point: { x: 7, y: 1 }, line: { A: 3, B: 4, C: 0 } }],
  ['竖直线', { point: { x: 0, y: 0 }, line: { A: 1, B: 0, C: -3 } }],
  ['斜线负截距', { point: { x: -2, y: 5 }, line: { A: 2, B: -1, C: 7 } }],
];
for (const [name, bind] of cases) {
  const r = verifyDerive(law, bind);
  r.ok ? ok++ : bad++;
  console.log(`${r.ok ? '✓' : '✗'} ${name}：calc ${r.fast}　derive ${r.slow}`);
}

console.log(`\n合计 ${ok} 通过，${bad} 失败`);
process.exit(bad ? 1 : 0);
