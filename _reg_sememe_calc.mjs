import fs from 'fs';
import { calcLaw, verifyDerive, verifyDeriveSteps } from './sememe_calc.js';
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

/* ── 前提：A 和 B 不能同时为 0，否则不是直线 ── */
// 这条前提原来硬编码在验证器里，现在写在法则自己的 assume 上，
// 而且 calcLaw 在运行时也真的检查 —— 不是只写在库里给人看。
console.log('\n=== 前提在运行时生效 ===');
{
  let caught = false, msg = '';
  try { calcLaw(law, { point: { x: 0, y: 0 }, line: { A: 0, B: 0, C: 1 } }); }
  catch (e) { caught = true; msg = e.message; }
  caught ? ok++ : bad++;
  console.log(`${caught ? '✓' : '✗'} A=B=0 不是直线，应当拒绝　${msg}`);
}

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

/* ── derive 的每一步能不能被机器验证 ── */
console.log('\n=== derive 逐步验证 ===');
const steps = verifyDeriveSteps(law);
for (const st of steps) {
  if (st.verified === null) {
    console.log(`· [${st.kind}] ${st.step}`);
    continue;
  }
  st.verified ? ok++ : bad++;
  console.log(`${st.verified ? '✓' : '✗'} [${st.kind}] ${st.step}`
    + (st.counterexample ? `\n    反例：${JSON.stringify(st.counterexample)}` : ''));
}
const idSteps = steps.filter(s => s.kind === 'identity');
const defSteps = steps.filter(s => s.kind === 'define');
console.log(`  等式步 ${idSteps.length} 个、命名步 ${defSteps.length} 个，全部通过：`
  + `${[...idSteps, ...defSteps].every(s => s.verified)}`);

/* ── 链的连贯性：每一步用到的符号，都得有来处 ──
 *
 * 这一条比「上一步 rhs 等于这一步 lhs」实用。真实推导不是一条直线：
 * 第 4 步验的是「t 这个解代回去归零」，第 5 步用的是「t 的解」而不是第 4 步那个 0。
 * 硬连成一条线只能造假式子。而「符号必须先定义」抓的正好是真正的断点 ——
 * 某一步凭空用了一个前面没算出来的量。人在推导里断链，断的就是这个。
 */
console.log('\n=== 链的连贯性：有没有凭空冒出来的量 ===');
const declared = new Set(Object.keys(law.symbols));
let chainOk = true;
for (const st of law.derive) {
  if (st.kind === 'define') {
    if (declared.has(st.name)) { console.log(`✗ 命名步重复定义 ${st.name}`); chainOk = false; }
    declared.add(st.name);
    console.log(`· 定义 ${st.name} = ${st.expr}`);
  } else if (st.kind === 'identity') {
    // free 里声明的也是「有来处」—— 它代表这一步里任意取值的位置变量，
    //   不是凭空冒出来的常量。
    const here = new Set([...declared, ...(st.free || [])]);
    const freeInExpr = new Set();
    const re = /[A-Za-z_][A-Za-z0-9_]*/g;
    for (const src of [st.lhs, st.rhs]) {
      let m; re.lastIndex = 0;
      while ((m = re.exec(String(src)))) {
        if (['abs', 'sqrt', 'min', 'max', 'pi', 'e'].includes(m[0])) continue;
        if (String(src)[re.lastIndex] === '(') continue;
        freeInExpr.add(m[0]);
      }
    }
    const undef = [...freeInExpr].filter(n => !here.has(n));
    if (undef.length) {
      console.log(`✗ 「${st.step}」用了没定义的 ${undef.join('、')}`);
      chainOk = false;
    } else {
      console.log(`· 「${st.step}」用到的符号都有来处（${[...freeInExpr].sort().join(' ')}）`);
    }
  }
}
chainOk ? ok++ : bad++;
console.log(`${chainOk ? '✓' : '✗'} 整条链没有凭空冒出来的量`);

/* ── 反向验证：把 derive 写错，验证器必须抓到 ── */
console.log('\n=== 反向验证：写错了能不能抓到 ===');
const mutateCases = [
  ['第3步 t 的系数写成 A+B（少乘自己）', l => { l.derive[2].rhs = '(A*x0 + B*y0 + C) + t*(A + B)'; }],
  ['第3步 少一个 B 的项', l => { l.derive[2].lhs = 'A*(x0 + A*t) + C'; }],
  ['第4步 解 t 时漏掉负号', l => { l.derive[3].expr = '(A*x0 + B*y0 + C)/(A^2 + B^2)'; }],
  ['第4步 check 的右边写成 1', l => { l.derive[3].check.rhs = '1'; }],
  ['第5步 分母去掉 sqrt', l => { l.derive[4].rhs = 'abs(A*x0 + B*y0 + C) / (A^2 + B^2)'; }],
  ['第5步 漏掉绝对值', l => { l.derive[4].lhs = '-(A*x0 + B*y0 + C)/(A^2 + B^2) * sqrt(A^2 + B^2)'; }],
  // 断链：后面用了一个前面没算出来的量
  ['第5步 用了一个没定义的 t_solution（拼错）', l => { l.derive[4].lhs = 'abs(t_solution)*sqrt(A^2 + B^2)'; }],
  // 断链：把命名步整段删掉，后面就无源可溯
  ['删掉第4步的命名步，第5步无源可溯', l => { l.derive.splice(3, 1); }],
];
for (const [name, mutate] of mutateCases) {
  const l = JSON.parse(JSON.stringify(law));
  mutate(l);
  let caught = false, at = '';
  try {
    const st = verifyDeriveSteps(l);
    const b = st.find(x => x.verified === false);
    if (b) { caught = true; at = b.step; }
  } catch (e) { caught = true; at = '抛错'; }
  caught ? ok++ : bad++;
  console.log(`${caught ? '✓ 抓到' : '✗ 漏掉'}  ${name}${at ? `　（挂在：${at}）` : ''}`);
}

console.log(`\n合计 ${ok} 通过，${bad} 失败`);
process.exit(bad ? 1 : 0);
