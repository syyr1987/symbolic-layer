/**
 * 复数域回归 —— 高中必修第二册第七章。
 *
 * 判据只有一条：**卷面上会写什么，这里就得给什么。**
 *   不是「复数能算多少花样」，是「这道题要一个复数答案时，我们给不给得出」。
 *   所以不做复平面画图 —— 那是几何不是计算。
 *   1 的 n 次方根做了（cRootsOfUnity），在 _t_complex_trig.mjs 第九节：
 *   早先按「探究与发现栏目」判断不做，11-25 主人点过「多解是常态，少写还得扣分」
 *   之后改了 —— 栏目位置只影响优先级，不影响要不要有。
 *
 * ── 7.3 三角表示已经做了，在另一个文件 ──
 *   早先判断「7.3 带星号是选学，先不铺」，11-25 主人问「选学是不是理科才学」之后重新看了：
 *   选学不是理科专属（2019 课标后高中不分文理），而且辐角那套思想在乘除几何意义和
 *   最值问题里经常出现，2020/2023 北京卷都用过。教材里有明确法则的概念，义原层就得
 *   有可执行形态 —— 选学只影响优先级，不影响要不要有。
 *   那部分的回归在 `_t_complex_trig.mjs`（辐角、三角形式、互化、棣莫弗）。
 *
 * 每个断言都手算过一遍，答案写在右边注释里。
 */
import { R, rStr, parseR, rMul, rNeg } from './school_trig.js';
import {
  C, cReal, I, cAdd, cSub, cMul, cDiv, cNeg, cConj, cAbs, cStr,
  iPow, cSqrtNegative, solveQuadratic, cIsReal,
} from './complex.js';

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  if (String(got) === String(want)) { pass++; console.log(`  ✓ ${label} = ${got}`); }
  else { fail++; console.log(`  ✗ ${label}  期望 ${want}，实际 ${got}`); }
};
const throws = (label, fn, kw) => {
  try { fn(); fail++; console.log(`  ✗ ${label}  该抛错没抛`); }
  catch (e) {
    if (String(e.message).includes(kw)) { pass++; console.log(`  ✓ ${label}  报错含「${kw}」`); }
    else { fail++; console.log(`  ✗ ${label}  报错不对：${e.message}`); }
  }
};

/** 整数 → 根式对象 */
const n = (x) => R([{ coef: x, k: 1 }]);
/** 复数简写：z(1, 2) = 1+2i */
const z = (re, im) => C(n(re), n(im));

console.log('\n═══ 一、加减：实部对实部，虚部对虚部 ═══');
ok('i + i', cStr(cAdd(I(), I())), '2i');
ok('i + i + i', cStr(cAdd(cAdd(I(), I()), I())), '3i');
ok('(1+2i) + (3−i)', cStr(cAdd(z(1, 2), z(3, -1))), '4+i');
ok('(3+2i) − (1+5i)', cStr(cSub(z(3, 2), z(1, 5))), '2-3i');
ok('(2−i) + (−2+i) 归零', cStr(cAdd(z(2, -1), z(-2, 1))), '0');
ok('实数加复数不混：2 + (1+i)', cStr(cAdd(cReal(n(2)), z(1, 1))), '3+i');

console.log('\n═══ 二、乘法：i² = −1 代进去就是公式 ═══');
ok('i·i', cStr(cMul(I(), I())), '-1');
ok('i·i·i', cStr(cMul(cMul(I(), I()), I())), '-i');
ok('(1+i)(1−i)', cStr(cMul(z(1, 1), z(1, -1))), '2');
ok('(2+3i)(4−5i)', cStr(cMul(z(2, 3), z(4, -5))), '23+2i');   // 8+15=23，−10+12=2
ok('(1+i)²', cStr(cMul(z(1, 1), z(1, 1))), '2i');              // 1+2i−1
ok('(1+√2i)(1−√2i) 精确得 3，不是 3.0000', cStr(cMul(C(n(1), parseR('sqrt(2)')), C(n(1), parseR('-sqrt(2)')))), '3');
ok('(π+i)(π−i) = π²+1', cStr(cMul(C(parseR('pi'), n(1)), C(parseR('pi'), n(-1)))), '(1+pi^2)');

console.log('\n═══ 三、除法：分母实数化，乘共轭 ═══');
ok('(1+i)/(1−i)', cStr(cDiv(z(1, 1), z(1, -1))), 'i');        // 分子(1+i)²=2i，分母2
ok('(3+4i)/(1−2i)', cStr(cDiv(z(3, 4), z(1, -2))), '-1+2i');  // 分子(3+4i)(1+2i)=−5+10i，分母5
ok('1/i', cStr(cDiv(cReal(n(1)), I())), '-i');                 // 1/i = −i
ok('(4+2i)/2', cStr(cDiv(z(4, 2), cReal(n(2)))), '2+i');
ok('除以 0 返回 null，不给 NaN', String(cDiv(z(1, 1), cReal(n(0)))), 'null');

console.log('\n═══ 四、共轭与模 ═══');
ok('共轭 3+4i', cStr(cConj(z(3, 4))), '3-4i');
ok('共轭 i', cStr(cConj(I())), '-i');
ok('共轭实数不变', cStr(cConj(cReal(n(5)))), '5');
ok('|3+4i|', rStr(cAbs(z(3, 4))), '5');
ok('|1+i|', rStr(cAbs(z(1, 1))), 'sqrt(2)');
ok('|i|', rStr(cAbs(I())), '1');
ok('|1+√2i|', rStr(cAbs(C(n(1), parseR('sqrt(2)')))), 'sqrt(3)');
ok('|0|', rStr(cAbs(z(0, 0))), '0');
{ // z·z̄ = |z|²：复数域里唯一一个「乘法变实数」的恒等式
  const zz = z(3, 4);
  ok('(3+4i)(3−4i) = |3+4i|² = 25', cStr(cMul(zz, cConj(zz))), '25');
}

console.log('\n═══ 五、i 的幂：周期 4 ═══');
ok('i¹', cStr(iPow(1)), 'i');
ok('i²', cStr(iPow(2)), '-1');
ok('i³', cStr(iPow(3)), '-i');
ok('i⁴', cStr(iPow(4)), '1');
ok('i⁵ = i¹（周期回来）', cStr(iPow(5)), 'i');
ok('i²⁰²⁶ = i²', cStr(iPow(2026)), '-1');   // 2026 ÷ 4 余 2
ok('i⁻¹ = i³', cStr(iPow(-1)), '-i');

console.log('\n═══ 六、负实数开方 —— 主人 11-25 问的那一条 ═══');
ok('√(−4) = 2i', cStr(cSqrtNegative(n(-4))), '2i');
ok('√(−1) = i', cStr(cSqrtNegative(n(-1))), 'i');
ok('√(−3) = √3·i', cStr(cSqrtNegative(n(-3))), 'sqrt(3)i');
ok('√(−9) = 3i', cStr(cSqrtNegative(n(-9))), '3i');
/* 虚部系数带分母要括：(1/2)i。写成 '1/2i' 会被读成 1/(2i)。 */
ok('√(−1/4) = i/2', cStr(cSqrtNegative(R([{ coef: -1, k: 1 }], 4))), '(1/2)i');
ok('正数不走这条（返回 null，让实数域自己处理）', String(cSqrtNegative(n(4))), 'null');
ok('0 也不走这条', String(cSqrtNegative(n(0))), 'null');

console.log('\n═══ 七、二次方程：Δ<0 也给得出答案 ═══');
{
  const r = solveQuadratic(n(1), n(0), n(-4));           // x²−4=0
  ok('x²−4=0 的 kind', r.kind, 'two-real');
  ok('x²−4=0 的根', r.roots.map(cStr).join(','), '2,-2');
}
{
  const r = solveQuadratic(n(1), n(-2), n(-3));          // x²−2x−3=0
  ok('x²−2x−3=0 的根', r.roots.map(cStr).sort().join(','), '-1,3');
}
{
  const r = solveQuadratic(n(1), n(2), n(1));            // x²+2x+1=0
  ok('x²+2x+1=0 是重根', r.kind, 'double');
  ok('x²+2x+1=0 的根', cStr(r.roots[0]), '-1');
}
{
  const r = solveQuadratic(n(1), n(0), n(1));            // x²+1=0
  ok('x²+1=0 是复根', r.kind, 'complex');
  ok('x²+1=0 的根', r.roots.map(cStr).join(','), 'i,-i');
}
{
  const r = solveQuadratic(n(1), n(2), n(5));            // x²+2x+5=0
  ok('x²+2x+5=0 的根', r.roots.map(cStr).join(','), '-1+2i,-1-2i');
}
{
  const r = solveQuadratic(n(1), n(2), n(11));           // x²+2x+11=0
  ok('x²+2x+11=0 的根带根式', r.roots.map(cStr).join(','), '-1+sqrt(10)i,-1-sqrt(10)i');
}
{
  const r = solveQuadratic(n(2), n(3), n(4));            // 2x²+3x+4=0
  ok('2x²+3x+4=0 的根', r.roots.map(cStr).join(','), '-3/4+(sqrt(23)/4)i,-3/4-(sqrt(23)/4)i');
}
{ // 复根成对：实部相同、虚部相反。实系数方程的必然，不是巧合。
  const r = solveQuadratic(n(1), n(4), n(13));
  const sameRe = rStr(r.roots[0].re) === rStr(r.roots[1].re);
  const oppIm = rStr(r.roots[0].im) === rStr(rNeg(r.roots[1].im));
  ok('复根必成共轭对', sameRe && oppIm ? '共轭' : '不共轭', '共轭');
}
throws('a=0 要报错（那是二次项系数）', () => solveQuadratic(n(0), n(2), n(1)), '二次项系数');

console.log('\n═══ 八、印法：卷面怎么写就怎么印 ═══');
ok('实部为 0 只印虚部', cStr(z(0, 2)), '2i');
ok('虚部为 0 只印实部（不印 4+0i）', cStr(cReal(n(4))), '4');
ok('虚部系数 1 不印（i 不印 1i）', cStr(I()), 'i');
ok('虚部系数 −1 印 −i', cStr(cNeg(I())), '-i');
ok('虚部为负时负号并进中间', cStr(z(1, -2)), '1-2i');
ok('两项都非零', cStr(z(-1, 3)), '-1+3i');
ok('虚部带根式', cStr(C(n(0), parseR('sqrt(2)'))), 'sqrt(2)i');
ok('虚部带 π 要加星号（不然 2pi+i 会读成 2pii）', cStr(C(null, rMul(n(2), parseR('pi')))), '2pi*i');
ok('分数实部', cStr(C(R([{ coef: 1, k: 1 }], 2), n(1))), '1/2+i');

console.log('\n═══ 九、判「其实是实数」 ═══');
ok('3+0i 是实数', cIsReal(cReal(n(3))), 'true');
ok('3+2i 不是实数', cIsReal(z(3, 2)), 'false');
ok('(1+i)(1−i) 是实数', cIsReal(cMul(z(1, 1), z(1, -1))), 'true');


console.log('\n═══ 十、义原层接上了：法则的 fn 真的能派发 ═══');
{
  const { calcStruct, structFnNames } = await import('./sememe_calc.js');
  // 全库 struct 算子。下面的硬检查问的是「所有 struct 法则都能派发」，
  //   只 import 自己领域的话别的领域一个都不在表里，检查必然误报。
  await import('./lib/all_ops.mjs');
  const raw = JSON.parse((await import('node:fs')).readFileSync('./core/sememes.json', 'utf8'));
  const E = raw.entries;

  // 参数取值表：按 def.args 里的名字给值
  const VAL = {
    z1: C(n(1), n(2)),      // 1+2i
    z2: C(n(3), n(-1)),     // 3-i
    z: C(n(3), n(4)),       // 3+4i
    a: n(1), b: n(2), c: n(5),   // x²+2x+5=0
  };

  const CASES = [
    ['complex_add|复数加法',            (o) => cStr(o),            '4+i'],
    ['complex_sub|复数减法',            (o) => cStr(o),            '-2+3i'],
    ['complex_mul|复数乘法',            (o) => cStr(o),            '5+5i'],
    ['complex_div|复数除法',            (o) => cStr(o),            '1/10+(7/10)i'],
    ['complex_conjugate|共轭复数',      (o) => cStr(o),            '3-4i'],
    ['complex_modulus|复数的模',        (o) => rStr(o),            '5'],
    ['quadratic_complex_root|二次方程的复根', (o) => o.kind + ':' + o.roots.map(cStr).join(','), 'complex:-1+2i,-1-2i'],
  ];
  for (const [key, fmt, want] of CASES) {
    const law = E[key];
    if (!law) { fail++; console.log(`  ✗ ${key} 义原不存在`); continue; }
    const bind = {};
    for (const a of law.def.args) bind[a] = VAL[a];
    try { ok(key.replace('|', ' → '), fmt(calcStruct(law, bind)), want); }
    catch (e) { fail++; console.log(`  ✗ ${key} 派发失败：${e.message}`); }
  }

  // 全库硬检查：所有 def.kind='struct' 的义原，fn 必须真注册过
  const have = new Set(structFnNames());
  const missing = [];
  for (const [k, e] of Object.entries(E)) {
    if (e.def && e.def.kind === 'struct' && e.def.fn && !have.has(e.def.fn)) missing.push(k + ' → ' + e.def.fn);
  }
  ok('全库 struct 法则的 fn 都注册过', missing.length ? missing.slice(0, 3).join('; ') : '全部命中', '全部命中');
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
