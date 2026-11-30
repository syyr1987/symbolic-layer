/* 一个 calc，两个方向。
 *
 * 这是「义原在算」和「代码在算」的分界线。
 *
 * 以前：二面角的正向在 measurePoints 里算，反向在 condPolyOf 里手工展开点积。
 *   同一个公式两处实现 —— 改一处漏一处，而且没人保证两边算的是同一个东西。
 *
 * 现在：义原的 calc 是唯一定义。
 *   正向 evalExprExact(calc)            → 得数
 *   反向 evalExprPoly(calc_eq) + 解方程  → 反求参数
 *   calc_eq 是 calc 的平方形式（消根号），一致性由测试守着。
 *
 * 这个文件同时守三件事：
 *   ① 正向算得对
 *   ② 反向解得出
 *   ③ calc 和 calc_eq 是同一个关系（把正向结果代进 calc_eq 必须得 0）
 */
import { evalExprExact, evalExprPoly, evalExpr } from './sememe_calc.js';
import { lawOfCalc } from './sememe_infer.js';
import { createSemanticLayer } from './loader.js';
import * as POLY from './poly.js';
import { num, rat, F, str as fStr } from './field.js';
import { rToNum, rStr } from './school_trig.js';

createSemanticLayer();   // 注入义原表

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  console.log(`  ${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
  cond ? pass++ : fail++;
};

const K = (i) => num(F(i), F(0), 1);
const SQ2H = num(F(0), F(1, 2), 2);   // √2/2

console.log('\n═══ 一、三条角度义原都有 calc 了 ═══');
for (const id of ['solid_dihedral', 'solid_line_plane', 'solid_skew']) {
  const L = lawOfCalc(id);
  ok(`${id} 查得到且带 calc`, !!L && !!L.calc, L ? (L.calc || '').slice(0, 40) : 'null');
  ok(`  ${id} 带 calc_eq`, !!L && !!L.calc_eq);
}

console.log('\n═══ 二、正向：evalExprExact 算二面角 ═══');
{
  const L = lawOfCalc('solid_dihedral');
  // u = (a, 0, 1)，v = (1, 0, 0)，a = 1
  //   cos = 1/(√2·1) = √2/2 → 45°
  // evalExprExact 的域是「根式对象 R」，认裸整数；evalExprPoly 的域是 field 数域对象。
  //   两个精确系统不一样，env 不能混传。
  const cos = evalExprExact(L.calc, {
    u1: 1, u2: 0, u3: 1,
    v1: 1, v2: 0, v3: 0,
  });
  ok('u=(1,0,1), v=(1,0,0) → cos = √2/2',
    Math.abs(rToNum(cos) - Math.SQRT1_2) < 1e-12, rStr(cos));
  // 判「是不是精确形式」看它有没有保留根号，不是看印成 √ 还是 sqrt()。
  //   根式域输出是 sqrt(2)/2 —— 和 build_fns.sqrt 配套，别处都按这个认。
  ok('  精确形式是 sqrt(2)/2（不是 0.7071…）',
    rStr(cos).includes('sqrt'), rStr(cos));

  // u = (1,0,0)，v = (0,1,0) → cos = 0 → 90°
  const cos90 = evalExprExact(L.calc, {
    u1: 1, u2: 0, u3: 0,
    v1: 0, v2: 1, v3: 0,
  });
  ok('u=(1,0,0), v=(0,1,0) → cos = 0', rToNum(cos90) === 0, rStr(cos90));
}

console.log('\n═══ 三、反向：evalExprPoly 解二面角方程 ═══');
{
  const L = lawOfCalc('solid_dihedral');
  // u = (a, 0, 1)，v = (1, 0, 0)
  //   cos = a/√(a²+1)
  //   已知 cos = √2/2 → a²/(a²+1) = 1/2 → a² = 1 → a = ±1
  const poly = evalExprPoly(L.calc_eq, {
    u1: POLY.PARAM('a'), u2: POLY.polyConst(K(0)), u3: POLY.polyConst(K(1)),
    v1: POLY.polyConst(K(1)), v2: POLY.polyConst(K(0)), v3: POLY.polyConst(K(0)),
    t: SQ2H,
  });
  const { A, B, C } = POLY.polyIn(poly, 'a');
  const sol = POLY.solveQuad(POLY.asConst(A), POLY.asConst(B), POLY.asConst(C));
  ok('解出方程', sol.status === 'ok' && sol.roots.length === 2, sol.roots.map(fStr).join(', '));
  const vals = sol.roots.map(r => r.a.n / r.a.d).sort((x, y) => x - y);
  ok('  两根是 ±1', vals.length === 2 && vals[0] === -1 && vals[1] === 1, vals.join(', '));

  // 闭环：把 a=1 代回正向，应该得 √2/2
  const back = evalExprExact(L.calc, {
    u1: 1, u2: 0, u3: 1,
    v1: 1, v2: 0, v3: 0,
  });
  ok('  反解出的 a=1 代回正向得 √2/2',
    Math.abs(rToNum(back) - Math.SQRT1_2) < 1e-12, rStr(back));
}

console.log('\n═══ 四、calc 和 calc_eq 是同一个关系（一致性）═══');
{
  const L = lawOfCalc('solid_dihedral');
  // 随便取几组 u、v，把正向算出的 cos 当 t 代进 calc_eq，必须得 0。
  //   这条不通过就说明两个式子各写各的 —— 那比没有 calc 更糟：
  //   正向和反向会给出不同的答案，而且都是「算出来的」，看不出谁错。
  const cases = [
    { u: [1, 0, 1], v: [1, 0, 0] },
    { u: [2, 3, 1], v: [1, -1, 2] },
    { u: [0, 0, 5], v: [3, 4, 0] },
    { u: [1, 2, 2], v: [2, 1, 2] },
  ];
  let allGood = true;
  for (const { u, v } of cases) {
    const envNum = {
      u1: u[0], u2: u[1], u3: u[2],
      v1: v[0], v2: v[1], v3: v[2],
    };
    const cos = rToNum(evalExprExact(L.calc, envNum));
    // calc_eq 用浮点求值器跑，t 给正向算出的值
    const eq = evalExpr(L.calc_eq, { ...envNum, t: cos });
    const good = Math.abs(eq) < 1e-9;
    if (!good) allGood = false;
    console.log(`    u=(${u}) v=(${v})  cos=${cos.toFixed(6)}  calc_eq=${eq.toExponential(2)}  ${good ? '✓' : '✗'}`);
  }
  ok('四组全部一致', allGood);
}

console.log('\n═══ 五、线面角、异面直线角同样能跑 ═══');
{
  const L2 = lawOfCalc('solid_line_plane');
  // 直线 (1,0,0)，法向量 (0,1,0) → sin = 0 → 线在平面内（或平行）
  const s0 = evalExprExact(L2.calc, {
    l1: 1, l2: 0, l3: 0, n1: 0, n2: 1, n3: 0,
  });
  ok('线面角 sin = 0（线平行于面）', rToNum(s0) === 0, rStr(s0));

  // 直线 (0,0,1)，法向量 (0,1,0) → sin = 0？不对，(0,0,1)·(0,1,0)=0
  // 换：(0,1,0) 与 (0,1,0) → sin = 1 → 线垂直于面
  const s90 = evalExprExact(L2.calc, {
    l1: 0, l2: 1, l3: 0, n1: 0, n2: 1, n3: 0,
  });
  ok('线面角 sin = 1（线垂直于面）', Math.abs(rToNum(s90) - 1) < 1e-12, rStr(s90));

  const L3 = lawOfCalc('solid_skew');
  const c90 = evalExprExact(L3.calc, {
    u1: 1, u2: 0, u3: 0, v1: 0, v2: 1, v3: 0,
  });
  ok('异面直线角 cos = 0', rToNum(c90) === 0, rStr(c90));
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
