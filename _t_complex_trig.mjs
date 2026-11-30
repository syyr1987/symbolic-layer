/**
 * 复数三角表示回归 —— 人教A版必修第二册 7.3（标题带 * 号，选学）。
 *
 * ── 为什么选学也要测 ──
 * 选学不等于没用。辐角那套思想在复数乘除的几何意义和最值问题里经常出现，
 *   2020 北京卷、2023 北京卷都用过。而且义原层的规矩是法则必须有可执行形态，
 *   三角形式这几条在教材里有明确法则，就不能只写一句话放着。
 *
 * ── 判据仍然是「卷面上会不会要一个复数答案」 ──
 *   要 → 算出精确形式；不要但概念在教材里 → 至少留得下表示。
 *   所以 arg(1+i) 给 π/4，arg(1+2i) 给 null（atan2 没有初等精确值，上层保留惰性节点）。
 *
 * ── 主值范围按教材，不按大学 ──
 *   人教A版规定 0 ≤ θ < 2π；大学复变函数用 (−π, π]。我们是给高中生解题的，按教材。
 */
import fs from 'node:fs';
import { R, rStr, rToNum, rMul, rDiv, rAdd } from './school_trig.js';
import {
  C, cReal, I, cMul, cDiv, cStr, cAbs, cAdd, cConj,
  cArg, cTrigForm, cFromTrig, cPowTrig, cRootsOfUnity,
} from './complex.js';
import { calcStruct, structFnNames } from './sememe_calc.js';
/* 全库 struct 算子。下面「全库 struct 法则的 fn 都注册过」这条硬检查是全库口径，
 *   只 import 自己领域的话，别的领域一个都不在表里，检查必然误报。 */
import './lib/all_ops.mjs';

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  if (String(got) === String(want)) { pass++; console.log(`  ✓ ${label} = ${got}`); }
  else { fail++; console.log(`  ✗ ${label}  期望 ${want}，实际 ${got}`); }
};

const n = (x) => R([{ coef: x, k: 1 }]);
const z = (re, im) => C(n(re), n(im));
const SQ2 = () => R([{ coef: 1, k: 2 }]);
const SQ3 = () => R([{ coef: 1, k: 3 }]);
/** π 的分数倍 */
const pf = (num, den) => rDiv(R([{ coef: num, k: 1, p: 1 }]), n(den));
/** 辐角 → 字符串（null 印成 null） */
const argS = (v) => (v === null ? 'null' : rStr(v));
/** 复数 → 字符串，null 印成 null（不崩） */
const cS = (v) => (v === null ? 'null' : cStr(v));

console.log('\n═══ 一、辐角主值：四个轴上点 ═══');
/* 教材从「以 x 轴非负半轴为始边、射线 OZ 为终边」定义辐角，
 *   所以正实轴是 0，逆时针走一圈回到正实轴是 2π（不含）。
 *   轴上四点必须先判，因为 a²=b² 那套判据在 a 或 b 为 0 时会退化。 */
ok('arg(1)', argS(cArg(z(1, 0))), '0');
ok('arg(i)', argS(cArg(z(0, 1))), 'pi/2');
ok('arg(−1)', argS(cArg(z(-1, 0))), 'pi');
ok('arg(−i)', argS(cArg(z(0, -1))), '3pi/2');
ok('arg(3)（正实数是 0，不是 null）', argS(cArg(z(3, 0))), '0');
ok('arg(−5)', argS(cArg(z(-5, 0))), 'pi');
ok('arg(0)（教材不讨论 0 的辐角）', argS(cArg(z(0, 0))), 'null');

console.log('\n═══ 二、辐角主值：三个基准角 × 四个象限 ═══');
/* 第一象限基准角：tan θ₀ = b/a。教材里只出现 √3/3、1、√3 三种。
 *   象限搬运：I → θ₀、II → π−θ₀、III → π+θ₀、IV → 2π−θ₀。
 *   这样出来的角天然在 [0,2π)，不用再归一化。 */
ok('arg(1+i) = π/4', argS(cArg(z(1, 1))), 'pi/4');
ok('arg(1+√3i) = π/3', argS(cArg(C(n(1), SQ3()))), 'pi/3');
ok('arg(√3+i) = π/6', argS(cArg(C(SQ3(), n(1)))), 'pi/6');
ok('arg(−1+i) = 3π/4', argS(cArg(z(-1, 1))), '3pi/4');
ok('arg(−1+√3i) = 2π/3', argS(cArg(C(n(-1), SQ3()))), '2pi/3');
ok('arg(−√3+i) = 5π/6', argS(cArg(C(R([{ coef: -1, k: 3 }]), n(1)))), '5pi/6');
ok('arg(−1−i) = 5π/4', argS(cArg(z(-1, -1))), '5pi/4');
ok('arg(−1−√3i) = 4π/3', argS(cArg(C(n(-1), R([{ coef: -1, k: 3 }])))), '4pi/3');
ok('arg(−√3−i) = 7π/6', argS(cArg(C(R([{ coef: -1, k: 3 }]), n(-1)))), '7pi/6');
ok('arg(1−i) = 7π/4', argS(cArg(z(1, -1))), '7pi/4');
ok('arg(1−√3i) = 5π/3', argS(cArg(C(n(1), R([{ coef: -1, k: 3 }])))), '5pi/3');
ok('arg(√3−i) = 11π/6', argS(cArg(C(SQ3(), n(-1)))), '11pi/6');

console.log('\n═══ 三、非特殊角：不转小数，交上层保留 atan2 ═══');
/* 这一节是主人 11-25 那条判据的直接落地：
 *   「解题都不需要算尽的而是取表示精确，小数反而是不够精确，落地的时候才算的」。
 *   arctan2 没有初等精确值，但 arctan2 本身就是精确表示 ——
 *   这一层返回 null 不是「算不出」，是「这个值不属于根式域，让上层去保留」。 */
ok('arg(1+2i) = arctan2，不属于根式域', argS(cArg(z(1, 2))), 'null');
ok('arg(2+i) = arctan(1/2)，也不属于', argS(cArg(z(2, 1))), 'null');
ok('arg(3+4i) = arctan(4/3)，不属于', argS(cArg(z(3, 4))), 'null');
ok('arg(1+√2i) 不是特殊角（tan=√2 不在表里）', argS(cArg(C(n(1), SQ2()))), 'null');

console.log('\n═══ 四、三角形式 r(cosθ+isinθ) ═══');
ok('1+i → √2(cos π/4 + i sin π/4)', cTrigForm(z(1, 1))?.str, 'sqrt(2)(cos(pi/4)+isin(pi/4))');
ok('1+√3i → 2(cos π/3 + i sin π/3)', cTrigForm(C(n(1), SQ3()))?.str, '2(cos(pi/3)+isin(pi/3))');
ok('i → cos π/2 + i sin π/2（模 1 不印系数）', cTrigForm(z(0, 1))?.str, '(cos(pi/2)+isin(pi/2))');
ok('−1 → cos π + i sin π', cTrigForm(z(-1, 0))?.str, '(cos(pi)+isin(pi))');
ok('3 → 3(cos 0 + i sin 0)', cTrigForm(z(3, 0))?.str, '3(cos(0)+isin(0))');
ok('1+2i 非特殊角 → null（不硬凑）', cTrigForm(z(1, 2)), 'null');
ok('模和辐角分别取得到', (() => { const t = cTrigForm(z(1, 1)); return rStr(t.r) + ' | ' + rStr(t.arg); })(), 'sqrt(2) | pi/4');

console.log('\n═══ 五、三角形式 → 代数形式 ═══');
/* 2(cos π/3 + i sin π/3) = 2·(1/2) + i·2·(√3/2) = 1 + √3i
 *   全程精确：cos π/3 = 1/2、sin π/3 = √3/2 都是根式域里的数，不落浮点。 */
ok('2(cos π/3+i sin π/3) = 1+√3i', cS(cFromTrig(n(2), pf(1, 3))), '1+sqrt(3)i');
ok('√2(cos π/4+i sin π/4) = 1+i', cS(cFromTrig(SQ2(), pf(1, 4))), '1+i');
ok('1(cos π/2+i sin π/2) = i', cS(cFromTrig(n(1), pf(1, 2))), 'i');
ok('3(cos π+i sin π) = −3', cS(cFromTrig(n(3), pf(1, 1))), '-3');
ok('2(cos 5π/6+i sin 5π/6) = −√3+i', cS(cFromTrig(n(2), pf(5, 6))), '-sqrt(3)+i');
ok('2(cos 2π/3+i sin 2π/3) = −1+√3i', cS(cFromTrig(n(2), pf(2, 3))), '-1+sqrt(3)i');
ok('cos 0 + i sin 0 = 1', cS(cFromTrig(n(1), pf(0, 1))), '1');
ok('θ 非特殊角 → null（cos θ 本身没精确形式）', cFromTrig(n(1), pf(1, 5)), 'null');
ok('θ 不是 π 的倍数（1 弧度）→ null', cFromTrig(n(1), n(1)), 'null');

console.log('\n═══ 六、棣莫弗：(r(cosθ+isinθ))ⁿ = rⁿ(cos nθ + i sin nθ) ═══');
/* 教材这条法则的价值是「一步出」，代数形式算 (1+i)^8 要展开八次。 */
ok('(1+i)^2 = 2i', cS(cPowTrig(z(1, 1), 2)), '2i');
ok('(1+i)^4 = −4', cS(cPowTrig(z(1, 1), 4)), '-4');
ok('(1+i)^8 = 16', cS(cPowTrig(z(1, 1), 8)), '16');
ok('(1+√3i)^3 = −8（模 2³=8，辐角 3·π/3=π）', cS(cPowTrig(C(n(1), SQ3()), 3)), '-8');
ok('(1+√3i)^6 = 64（辐角 6·π/3=2π，转回正实轴）', cS(cPowTrig(C(n(1), SQ3()), 6)), '64');
/* 虚部系数带分母时必须加括号：'1/2i' 会被读成 1/(2i) 而不是 (1/2)i。
 *   卷面上写「1/2 − 1/2 i」中间有空格，串里没有，所以只能靠括号界住。 */
ok('(1+i)^−1 = 1/2−(1/2)i', cS(cPowTrig(z(1, 1), -1)), '1/2-(1/2)i');
ok('i^2023 = −i（2023 ≡ 3 mod 4）', cS(cPowTrig(z(0, 1), 2023)), '-i');
ok('(1+2i)^0 = 1', cS(cPowTrig(z(1, 2), 0)), '1');
ok('非整数指数 → null（分数指数牵出多值，不在正文）', cPowTrig(z(1, 1), 0.5), 'null');

console.log('\n═══ 七、乘除的三角法则跟代数法则必须一致 ═══');
/* 三角法则说的是「模相乘、辐角相加」。这跟代数形式的展开是同一个运算的两种算法，
 *   结果必然相同 —— 所以这里对撞，不是各测各的。
 *   对不上就说明其中一条实现错了。 */
{
  const a = z(1, 1), b = z(1, -1);
  ok('|(1+i)(1−i)| = |1+i|·|1−i|', rStr(cAbs(cMul(a, b))), rStr(rMul(cAbs(a), cAbs(b))));
  ok('(1+i)(1−i) = 2（辐角 π/4 + (−π/4) = 0）', cStr(cMul(a, b)), '2');
}
{
  const a = z(1, 1), b = I();
  ok('(1+i)·i = −1+i（乘 i 就是逆时针转 90°）', cStr(cMul(a, b)), '-1+i');
  ok('乘 i 后模不变', rStr(cAbs(cMul(a, b))), rStr(cAbs(a)));
}
{
  const a = C(n(2), n(0)), b = z(0, 1);
  ok('2 ÷ i = −2i', cStr(cDiv(a, b)), '-2i');
  ok('|2÷i| = |2|÷|i|', rStr(cAbs(cDiv(a, b))), rStr(rDiv(cAbs(a), cAbs(b))));
}
{
  const a = C(n(2), SQ3()), b = C(n(1), n(1));
  ok('(2+√3i)(1+i) 模 = 两边模相乘', rStr(cAbs(cMul(a, b))), rStr(rMul(cAbs(a), cAbs(b))));
}

console.log('\n═══ 八、印法：虚部系数怎么跟 i 拼（判据是会不会读串）═══');
/* 判据跟 exact_value 的 coefStr 是同一条：不加括号会不会被读成另一个东西。
 *   复数这边多一个特殊点 —— 虚部后面永远跟一个 i，所以分母要格外小心。 */
ok('2i（纯整数直接拼）', cStr(C(n(0), n(2))), '2i');
ok('sqrt(2)i（以 ) 结尾，括号已界住）', cStr(C(n(0), SQ2())), 'sqrt(2)i');
ok('(1/2)i（分母要括，否则读成 1/(2i)）', cStr(C(n(0), rDiv(n(1), n(2)))), '(1/2)i');
ok('(sqrt(2)/2)i（同上）', cStr(C(n(0), rDiv(SQ2(), n(2)))), '(sqrt(2)/2)i');
ok('2pi*i（系数以 pi 结尾，加星号防读成 2pii）', cStr(C(n(0), R([{ coef: 2, k: 1, p: 1 }]))), '2pi*i');
ok('1+2i（实部虚部都正常）', cStr(z(1, 2)), '1+2i');
ok('1−(1/2)i（负虚部并进中间）', cStr(C(n(1), rDiv(n(-1), n(2)))), '1-(1/2)i');

console.log('\n═══ 九、n 次单位根：x^n = 1 的解必须写全 ═══');
/* 主人 11-25 的话是这一节的根据：「多解是常态，少写还得扣分」。
 *   判据不是「会不会要复数答案」（那说法把复数当稀罕东西），
 *   而是「题目没限定实数域时，解必须写全到复数域」。 */
/* 写不成根式、或 n 不是正整数，都抛错 —— 报疑而不是静默给 null。
 *   主人 11-25：「没出问题就不要写限制」；反过来，真出问题就得报出来。 */
const rootsS = (n) => {
  try { return cRootsOfUnity(n).map(cStr).join(' | '); }
  catch (e) { return '抛错'; }
};
/** 该抛错的用例单独记 —— 只比对「抛错」两个字太弱，看的是确实抛了。 */
const rootsThrows = (label, n) => {
  try { const v = cRootsOfUnity(n).map(cStr).join(' | '); fail++; console.log(`  ✗ ${label}  该抛错却返回了 ${v}`); }
  catch (e) { pass++; console.log(`  ✓ ${label} 抛错：${e.message}`); }
};
ok('x^1 = 1（只有 1）', rootsS(1), '1');
ok('x^2 = 1（±1，都是实数）', rootsS(2), '1 | -1');
ok('x^3 = 1（1、ω、ω²）', rootsS(3), '1 | -1/2+(sqrt(3)/2)i | -1/2-(sqrt(3)/2)i');
ok('x^4 = 1（1、i、−1、−i）', rootsS(4), '1 | i | -1 | -i');
ok('x^6 = 1（六个，正六边形顶点）', rootsS(6), '1 | 1/2+(sqrt(3)/2)i | -1/2+(sqrt(3)/2)i | -1 | -1/2-(sqrt(3)/2)i | 1/2-(sqrt(3)/2)i');
/* 72°、360/7° 的 cos 没有初等根式表示 → 整组报错，不给半套。
 *   部分结果比没有结果更危险：它看起来是完整的。 */
rootsThrows('x^5 = 1（72° 没有初等根式表示）', 5);
rootsThrows('x^7 = 1（同上）', 7);
rootsThrows('x^11 = 1（同上）', 11);
rootsThrows('n = 0（不是正整数）', 0);
rootsThrows('n = 2.5（不是整数）', 2.5);

/* ── 性质验证：不是比对字符串，是验数学本身 ── */
/* 每个根的 n 次方都必须回到 1 —— 这是「它是根」的定义，比形状可靠。 */
/* 只有根式闭合的 n 能验（5、7、11 会抛错，跳过 —— 跳过不是漏，是那几个 n 没有根式答案）。 */
const closable = [];
for (let deg = 1; deg <= 12; deg++) {
  try { closable.push([deg, cRootsOfUnity(deg)]); } catch { /* 根式不闭合，跳过 */ }
}
let allPow = true;
for (const [deg, rs] of closable) {
  for (const r of rs) if (cStr(cPowTrig(r, deg)) !== '1') allPow = false;
}
ok('每个根的 n 次方都回到 1', allPow, 'true');

/* n 个根之和恒为 0（n≥2）：韦达定理，n 次方程一次项系数为 0。 */
let sumZero = true;
for (const [deg, rs] of closable) {
  if (deg < 2) continue;
  let s = cReal(n(0));
  for (const r of rs) s = cAdd(s, r);
  if (Math.abs(rToNum(s.re)) > 1e-9 || Math.abs(rToNum(s.im)) > 1e-9) sumZero = false;
}
ok('n 个根之和恒为 0（n≥2，韦达）', sumZero, 'true');

/* 1 是实数 → 其余根成共轭对。这不是巧合，是实系数方程的必然。 */
let conjPairs = true;
for (const [deg, rs] of closable) {
  if (deg < 3) continue;
  for (let i = 1; i < rs.length; i++) {
    const want = cConj(rs[i]);
    if (!rs.some((r) => cStr(r) === cStr(want))) conjPairs = false;
  }
}
ok('除 1 之外的根都成共轭对', conjPairs, 'true');

/* ω 的经典性质：ω³=1 且 ω≠1 ⇒ ω²+ω+1=0。这条是课本原题。 */
const omega = cRootsOfUnity(3)[1];
const omegaSq = cMul(omega, omega);
ok('ω² = 另一个复根', cStr(omegaSq), '-1/2-(sqrt(3)/2)i');
ok('ω² + ω + 1 = 0', cS(cAdd(cAdd(omegaSq, omega), cReal(n(1)))), '0');

console.log('\n═══ 十、接义原层：7 条新法则真能派发 ═══');
{
  const E = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
  const CASES = [
    ['complex_argument|复数的辐角', (v) => rStr(v), 'pi/4'],
    ['complex_trig_form|复数的三角形式', (v) => v.str, 'sqrt(2)(cos(pi/4)+isin(pi/4))'],
    ['complex_trig_to_alg|三角形式化代数形式', (v) => cStr(v), '1+sqrt(3)i'],
    ['complex_pow_trig|复数乘方的三角表示', (v) => cStr(v), '2i'],
  ];
  const VAL = {
    z: z(1, 1),
    r: n(2),
    theta: pf(1, 3),
    n: n(2),
  };
  for (const [key, fmt, want] of CASES) {
    const law = E[key];
    if (!law) { fail++; console.log(`  ✗ ${key} 义原不存在`); continue; }
    const bind = {};
    for (const a of law.def.args) bind[a] = VAL[a];
    try { ok(key.replace('|', ' → '), fmt(calcStruct(law, bind)), want); }
    catch (e) { fail++; console.log(`  ✗ ${key} 派发失败：${e.message}`); }
  }

  /* n 次单位根返回的是数组不是复数，不走上面那张表。
   *   这里验的是「义原层的 n 传进来（R 形式 n(3)）也能派发」。 */
  {
    const law = E['complex_roots_of_unity|n 次单位根'];
    if (!law) { fail++; console.log('  ✗ complex_roots_of_unity 义原不存在'); }
    else {
      try {
        const r = calcStruct(law, { n: n(3) });
        ok('n 次单位根 → 三个根', r.map(cStr).join(' | '), '1 | -1/2+(sqrt(3)/2)i | -1/2-(sqrt(3)/2)i');
      } catch (e) { fail++; console.log(`  ✗ n 次单位根派发失败：${e.message}`); }
    }
  }

  // 乘除两条三角法则复用 cMul/cDiv，单独验一下确实指向同一批函数
  ok('复数乘法的三角表示 → cMul', E['complex_mul_trig|复数乘法的三角表示']?.def?.fn, 'cMul');
  ok('复数除法的三角表示 → cDiv', E['complex_div_trig|复数除法的三角表示']?.def?.fn, 'cDiv');

  // 全库硬检查
  const have = new Set(structFnNames());
  const missing = [];
  for (const [k, e] of Object.entries(E)) {
    if (e.def && e.def.kind === 'struct' && e.def.fn && !have.has(e.def.fn)) missing.push(k + ' → ' + e.def.fn);
  }
  ok('全库 struct 法则的 fn 都注册过', missing.length ? missing.slice(0, 3).join('; ') : '全部命中', '全部命中');
  ok('义原条数跟 count 字段一致', Object.keys(E).length, JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).count);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
