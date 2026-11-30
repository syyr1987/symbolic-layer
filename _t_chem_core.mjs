/**
 * 化学守恒层的自测。
 *
 * 只测一件事：**判对错准不准**。
 *   化学跟物理不一样，物理的验证靠人填常识（范围/极限/假设），
 *   化学的验证靠守恒 —— 判据本身是知识的一部分，不需要人喂。
 *   所以这一层必须做到：对的式子必过，错的式子必挂，写错的式子判「判不了」。
 *
 * 三态必须分清（物理那边 R-M64 的教训）：
 *   化学式写错  → pass: null（判不了）
 *   系数配错    → pass: false（不对）
 *   完全正确    → pass: true
 */
import {
  Rat, parseFormula, parseEquation, checkBalance,
  solveBalance, molarMass, stoichiometry,
} from './lib/chem/equation.mjs';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra ? ' — ' + extra : ''}`); }
};
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* ── 一、化学式解析 ───────────────────────── */
console.log('\n一、化学式解析');
{
  const h2o = parseFormula('H2O');
  ok('H2O', h2o.ok && h2o.counts.H === 2 && h2o.counts.O === 1);

  const cao = parseFormula('Ca(OH)2');
  ok('Ca(OH)2 → Ca1 O2 H2', cao.ok && cao.counts.Ca === 1 && cao.counts.O === 2 && cao.counts.H === 2,
     JSON.stringify(cao.counts));

  const fes = parseFormula('Fe2(SO4)3');
  ok('Fe2(SO4)3 → Fe2 S3 O12', fes.ok && fes.counts.Fe === 2 && fes.counts.S === 3 && fes.counts.O === 12,
     JSON.stringify(fes.counts));

  const cuso4 = parseFormula('CuSO4·5H2O');
  ok('CuSO4·5H2O → Cu1 S1 O9 H10', cuso4.ok && cuso4.counts.Cu === 1 && cuso4.counts.O === 9 && cuso4.counts.H === 10,
     JSON.stringify(cuso4.counts));

  // 元素符号大小写敏感：CO 是一氧化碳，Co 是钴。
  const co = parseFormula('CO');
  const cobalt = parseFormula('Co');
  ok('CO 与 Co 是两种东西', co.counts.C === 1 && co.counts.O === 1 && cobalt.counts.Co === 1);

  const bad = parseFormula('Xx2');
  ok('假元素不硬认（Xx 不在真元素表里也能解析，但只是语法层）', bad.ok === true);
}

/* ── 二、方程式解析 ───────────────────────── */
console.log('\n二、方程式解析');
{
  const eq = parseEquation('Fe + CuSO4 = Cu + FeSO4');
  ok('标准式：Fe + CuSO4 = Cu + FeSO4', eq.ok && eq.left.length === 2 && eq.right.length === 2);

  const eq2 = parseEquation('CaCO3 = CaO + CO2');
  ok('三物质式', eq2.ok && eq2.left.length === 1 && eq2.right.length === 2);

  // pdftotext 常把条件词插到式子中间
  const eq3 = parseEquation('CaCO3高温CaO + CO2');
  ok('条件词插在中间也能拆开', eq3.ok && eq3.cond === '高温' && eq3.left.length === 1,
     JSON.stringify({ ok: eq3.ok, cond: eq3.cond, reason: eq3.reason }));

  const eq4 = parseEquation('2KMnO4K2MnO4 + MnO2 + O2');
  ok('箭头被吃掉时认不出（诚实失败，不硬猜）', eq4.ok === false);

  const eq5 = parseEquation('2KMnO4 = K2MnO4 + MnO2 + O2');
  ok('补上等号就能解析', eq5.ok && eq5.left[0].coef === 2);
}

/* ── 三、守恒检验：三态 ───────────────────── */
console.log('\n三、守恒检验（三态）');
{
  const good = parseEquation('Fe + CuSO4 = Cu + FeSO4');
  const rg = checkBalance(good);
  ok('正确的式子：pass = true', rg.pass === true);

  const badCoef = parseEquation('H2 + O2 = H2O');
  const rb = checkBalance(badCoef);
  ok('没配平的式子：pass = false', rb.pass === false);
  ok('能指出差在氧', rb.detail.includes('O'), rb.detail);

  const fixed = parseEquation('2H2 + O2 = 2H2O');
  ok('配平后通过', checkBalance(fixed).pass === true);

  // 关键：化学式写错 ≠ 系数配错
  const broken = parseEquation('H2 + O2 = (H2O');
  const rr = checkBalance(broken);
  ok('化学式本身写错 → pass = null（判不了，不是不对）', rr.pass === null,
     JSON.stringify(rr));
}

/* ── 四、配平求解 ─────────────────────────── */
console.log('\n四、配平求解');
{
  const r1 = solveBalance(['Fe', 'O2'], ['Fe3O4']);
  ok('Fe + O2 → Fe3O4 配出 3,2,1', r1.ok && r1.coefs.join(',') === '3,2,1',
     r1.ok ? r1.coefs.join(',') : r1.reason);
  ok('印成教材写法', r1.ok && r1.text === '3Fe + 2O2 = Fe3O4', r1.text);

  const r2 = solveBalance(['KMnO4'], ['K2MnO4', 'MnO2', 'O2']);
  ok('KMnO4 分解配出 2,1,1,1', r2.ok && r2.coefs.join(',') === '2,1,1,1',
     r2.ok ? r2.coefs.join(',') : r2.reason);

  const r3 = solveBalance(['C3H8', 'O2'], ['CO2', 'H2O']);
  ok('C3H8 燃烧配出 1,5,3,4', r3.ok && r3.coefs.join(',') === '1,5,3,4',
     r3.ok ? r3.coefs.join(',') : r3.reason);

  // 元素对不上时必须诚实失败，不能给出个瞎凑的答案
  const r4 = solveBalance(['Na'], ['Cl2']);
  ok('元素对不上 → 诚实失败', r4.ok === false, r4.ok ? r4.coefs.join(',') : '');

  // 配出来的解必须真的守恒 —— 自我验证
  const back = checkBalance({ ok: true, left: r3.left, right: r3.right });
  ok('解出来的式子回头过守恒检验', back.pass === true, JSON.stringify(back.diff));
}

/* ── 五、相对分子质量 ─────────────────────── */
console.log('\n五、相对分子质量');
{
  // 表从课本附录来，不内置
  const T = { H: 1, O: 16, C: 12, Ca: 40, K: 39, Mn: 55, Fe: 56, Cu: 64, S: 32 };

  const h2o = molarMass('H2O', T);
  ok('H2O = 18', h2o.ok && near(h2o.value, 18));

  const kmno4 = molarMass('KMnO4', T);
  ok('KMnO4 = 158', kmno4.ok && near(kmno4.value, 158));

  const caco3 = molarMass('CaCO3', T);
  ok('CaCO3 = 100', caco3.ok && near(caco3.value, 100));

  const missing = molarMass('NaCl', T);
  ok('表里没 Na/Cl → 诚实失败，不猜', missing.ok === false && missing.missing.includes('Na'),
     JSON.stringify(missing.missing));
}

/* ── 六、化学计量 ─────────────────────────── */
console.log('\n六、化学计量（课本第五单元例题）');
{
  const T = { H: 1, O: 16, C: 12, Ca: 40, K: 39, Mn: 55, Fe: 56, Cu: 64, S: 32, Na: 23, Cl: 35.5 };

  // 课本原题：加热分解 6.3 g 高锰酸钾，可以得到多少克氧气？
  const bal = solveBalance(['KMnO4'], ['K2MnO4', 'MnO2', 'O2']);
  const st = stoichiometry(bal, { from: 'KMnO4', mass: 6.3, to: 'O2', atomTable: T });
  // 课本印的是 0.6 g —— 那是保留一位有效数字（6.3 g 本身只有两位）。
  //   精确值是 0.638 g。断言按精确值判，否则「算对」和「算错」都被舍入掩掉了。
  ok('6.3 g KMnO4 分解得 0.638 g O2（课本印 0.6，是舍入）', st.ok && near(st.to.m, 0.638, 1e-3),
     st.ok ? st.to.m.toFixed(4) : st.reason);
  ok('中间量摩尔数也给出（R-M63：验中间量）', st.ok && st.steps.length === 3);

  // 课本原题：需要多少碳酸钙才能得到 5.6 t 氧化钙？
  const bal2 = solveBalance(['CaCO3'], ['CaO', 'CO2']);
  const st2 = stoichiometry(bal2, { from: 'CaO', mass: 5.6e6, to: 'CaCO3', atomTable: T });
  ok('5.6 t CaO 需要 10 t CaCO3（课本答案）', st2.ok && near(st2.to.m, 1e7, 1),
     st2.ok ? st2.to.m.toExponential(3) : st2.reason);
}

/* ── 七、有理数（配平的精度基础）────────────── */
console.log('\n七、有理数');
{
  const a = new Rat(1, 3), b = new Rat(1, 6);
  ok('1/3 + 1/6 = 1/2', a.add(b).toString() === '1/2', a.add(b).toString());
  ok('1/3 × 3 = 1', a.mul(Rat.of(3)).toString() === '1');
  ok('1/3 不等于 0.333（无浮点误差）', !a.isZero() && a.eq(new Rat(1, 3)));
}

console.log(`\n${pass}/${fail}`);
if (fail > 0) process.exit(1);
