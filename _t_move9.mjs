/** 第九批：`calc(...)` 真的会算了。
 *
 *  ── 上一批留下的坑 ──
 *
 *  第八批把 `len`/`area` 建了、把 `triangle_area_sas` / `trig_area_sss` 挂到
 *  `area` 底下，义原层看着齐了。但两条法则的 build 是：
 *
 *      "?v4": "calc(trig_area_sas, ?v1, ?v2, ?v3)"
 *
 *  `calc` 这个函数在 `MATH_FNS` 和 `COMMON_BUILD_FNS` 里**都不存在**。
 *  `evalBuild` 找不到函数返回 null，`allBindsBuild` 跳过这个绑定，
 *  整条法则产不出结论 —— 不报错，只是证不出来，跟「本来就没这条知识」一个样。
 *
 *  这就是「规则拿到义原里」之后必须补的那一环：
 *  义原里记公式（`law.calc = "a*b*sin(rad(C))/2"`），引擎照公式算。
 *  不是给每条法则写一个 JS 函数 —— 那样公式又散回代码里，义原层记的成了摆设。
 *
 *  ── 这一批修了三处 ──
 *
 *  ① `build_fns.js` 加公式求值：词法 → 递归下降 → 根式域求值。
 *     值有两种：根式串（"2"、"sqrt(3)/2"）和度数 `{__deg:30}`。
 *     度数单独标是因为 `rad(x)` 不是数学运算，是**单位声明** ——
 *     `sin` 只接度数，接到裸数字就返回 null。宁可算不出，不许算错。
 *  ② `lawsFrom` 补传 `calc` / `symbols`：以前这两个字段没进法则对象，
 *     就算 `calc` 实现了也拿不到公式。
 *  ③ `build_fns.js` 的 `sub` 原来是错的（`rMul(rat(-1), B)` —— `rat` 给的是
 *     有理数对象，`rMul` 要根式对象，一进去就抛，被 catch 吃掉，永远 null）。
 *     第八批加进来时没测过，做 calc 时撞上。
 *
 *  ── 这个测试要守住什么 ──
 *
 *  算得出的必须精确（3·4·sin90°/2 = 6，不是 5.999999）；
 *  算不出的必须返回 null（非特殊角、符号量、开不出的根），不许退回小数糊过去；
 *  假值必须断（面积 6 不许推成 7）。
 */

import { prove, lawsFrom } from './prove.js';
import { evalFormula, evalLawCalc } from './build_fns.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_', 'rule_']).filter((l) => !l.applies_to);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, cond, extra = '') => {
  tot++;
  if (cond) ok++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、形态 ── */
const A = S['area|面积（谓词）'];
chk('area|面积 存在', !!A);
chk('area.layer = base', A?.layer === 'base', `layer=${A?.layer}`);
chk('area.arity = 4', A?.arity === 4, `arity=${A?.arity}`);
chk('area 挂在 Area|面积 底下', (A?.up || []).includes('Area|面积'), `up=${JSON.stringify(A?.up)}`);

/* ── 二、公式求值（单元） ── */
const f1 = evalFormula('a*b*sin(rad(C))/2', { a: '3', b: '4', C: '30' });
chk('3·4·sin30°/2 = 3', f1 === '3', `=> ${f1}`);

const f2 = evalFormula('a*b*sin(rad(C))/2', { a: '3', b: '4', C: '90' });
chk('3·4·sin90°/2 = 6', f2 === '6', `=> ${f2}`);

const f3 = evalFormula('a*b*sin(rad(C))/2', { a: '3', b: '4', C: '60' });
chk('3·4·sin60°/2 = 3√3（不是 5.196）', f3 === '3sqrt(3)', `=> ${f3}`);

const f4 = evalFormula('a*b*sin(rad(C))/2', { a: 'sqrt(2)', b: 'sqrt(2)', C: '90' });
chk('√2·√2·sin90°/2 = 1（根式精确）', f4 === '1', `=> ${f4}`);

const f5 = evalFormula('a*b*sin(rad(C))/2', { a: '3', b: '4', C: '37' });
chk('非特殊角 37° 返回 null（不许退回小数）', f5 === null, `=> ${f5}`);

const f6 = evalFormula('a*b', { a: 'x', b: '3' });
chk('符号量参与运算返回 null', f6 === null, `=> ${f6}`);

const f7 = evalFormula('sqrt(4)', {});
chk('sqrt(4) = 2（字面量化简）', f7 === '2', `=> ${f7}`);

const f8 = evalFormula('a-b', { a: '5', b: '2' });
chk('减法真的减（第八批 sub 是坏的）', f8 === '3', `=> ${f8}`);

/* ── 三、两边夹角求面积（正读） ── */
const areaSAS = (g, f, want) => {
  const r = run(g, f);
  chk(g, r.ok === want, `ok=${r.ok} nodes=${r.nodes}`);
};

areaSAS('area(P,Q,R,6)', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,90)'], true);
areaSAS('area(P,Q,R,3)', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,30)'], true);
areaSAS('area(P,Q,R,3sqrt(3))', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,60)'], true);

/* ── 四、海伦公式（三边） ── */
areaSAS('area(A,B,C,6)', ['len(A,B,3)', 'len(B,C,4)', 'len(A,C,5)'], true);
areaSAS('area(A,B,C,3sqrt(15)/4)', ['len(A,B,2)', 'len(B,C,3)', 'len(A,C,4)'], true);

/* ── 五、假绑必须断 ── */
//   这一组是核心：`calc` 一旦退化成「把目标的 ?v4 直接绑过去」，
//   下面全部会变成 true。它不是靠巧合成立的，是靠「真算」成立的。
areaSAS('area(P,Q,R,7) 不该成立', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,90)'], false);
areaSAS('area(P,Q,R,4) 不该成立', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,30)'], false);
areaSAS('area(P,Q,R,6) 非特殊角不该成立', ['tri(P,Q,R)', 'len(Q,R,3)', 'len(P,R,4)', 'ang(P,R,Q,37)'], false);
areaSAS('area(A,B,C,7) 不该成立', ['len(A,B,3)', 'len(B,C,4)', 'len(A,C,5)'], false);
areaSAS('缺一条边不该成立', ['len(A,B,3)', 'len(B,C,4)'], false);

/* ── 六、calc 的边界 ── */
const lawSAS = laws.find((l) => l.key.startsWith('triangle_area_sas'));
chk('法则对象带着 calc 公式', lawSAS?.calc === 'a*b*sin(rad(C))/2', `calc=${lawSAS?.calc}`);
chk('法则对象带着 symbols', !!lawSAS?.symbols, `symbols=${JSON.stringify(lawSAS?.symbols)}`);

const bad1 = evalLawCalc(lawSAS, ['3', '4']);
chk('实参个数对不上 → null', bad1 === null, `=> ${bad1}`);

const bad2 = evalLawCalc({ calc: 'a*b*c(d)', symbols: { a: 'a', b: 'b' } }, ['1', '2']);
chk('公式里不认识的函数 → null', bad2 === null, `=> ${bad2}`);

const bad3 = evalLawCalc({ calc: 'a+', symbols: { a: 'a' } }, ['1']);
chk('公式语法坏掉 → null（不抛）', bad3 === null, `=> ${bad3}`);

const bad4 = evalLawCalc(null, ['1']);
chk('没有法则 → null', bad4 === null, `=> ${bad4}`);

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
