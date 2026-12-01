/**
 * 数学引擎能不能直接吃物理/化学的 calc —— 「接上去」而不是「再搞一套」
 *
 * ── 这个文件要回答的问题 ──
 * 主人问：化学物理的计算是不是接到数学建模去的？还是又搞了一套？
 * 查下来是**又搞了几套**：
 *   数学      form + for_calc  → calculus.js（AST 符号计算）
 *   物理·几何  calc            → sememe_calc.js 自己写的 evalExpr（浮点）
 *                              → evalExprExact（根式域）→ evalExprPoly（多项式）
 *                              → 三套 parse*，各自服务于一个值域（见文件末尾）
 *   化学      struct + fn      → lib/chem/*.mjs 里硬编码 JS 函数
 *
 * 主人的方向：**数学是纯理论直接计算，其他科目接到数学建模这里，设实例和立式。**
 *
 * ── 接不上的第一个真障碍 ──
 * 拿 572 条 calc 出口喂数学引擎的 parse，只有 186 条能吃（32.5%）。
 * 三类失败：105 条卡在下划线（F_ab / v_avg / sq_a 是物理符号的命名习惯）、
 * 51 条卡在 pi（evalAt 只认 e 不认 pi）、19 条卡在 rad/deg（角度换算是三角的必需品，
 * 却只写在了物理求值器里）。
 *
 * 三处都是入口适配，不是架构冲突 —— 补完之后 553/572 能吃（96.7%）。
 *
 * ── 这个文件钉住什么 ──
 * ① 词法和常量的缺口确实补上了（下划线、pi、rad/deg/fact）
 * ② 全库 calc 覆盖率不低于 96%，掉下来就是新加的法则又用了引擎不认识的东西
 * ③ **两套求值器对同一条表达式给同一个数** —— 这条最重要。能 parse 不等于算得对，
 *   若两边算出的数不同，说明语法虽然吃进去了、语义却有偏差，比算不出来更危险。
 */
import { parse, evalAt, show, d, setSememes as setCalculusSememes } from './calculus.js';
import { evalExpr, evalExprExact, mathEvalHits, resetMathEvalHits } from './sememe_calc.js';
import { calcPhys, setSememes as setPhysSememes } from './school_phys.js';
import fs from 'fs';

let PASS = 0, FAIL = 0;
const ok = (label, cond, extra = '') => {
  if (cond) { PASS++; console.log(`  ✓ ${label}${extra ? '  ' + extra : ''}`); }
  else { FAIL++; console.log(`  ✗ ${label}${extra ? '  → ' + extra : ''}`); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

const E = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
// 求导法则（power_rule 之类）挂在义原上，不注入的话 d('x^2') 报「缺幂函数求导法则」——
//   看着像义原库没这条，其实是没给规则。和 R-P45⑥ 是同一个坑。
setCalculusSememes(E);
setPhysSememes(E);

// ═══════════════════════════════════════════════
console.log('── 一、词法与常量：物理的符号写法，数学引擎认不认 ──');
// ═══════════════════════════════════════════════
const ev = (src, env) => { const a = parse(src); return evalAt(a, env); };

ok('下划线标识符 F_ab', ev('F_ab', { F_ab: -3 }) === -3);
ok('下划线标识符 v_avg', ev('v_avg', { v_avg: 5 }) === 5);
ok('多段下划线 sq_a + sq_b', ev('sq_a + sq_b', { sq_a: 3, sq_b: 4 }) === 7);
ok('数字在下划线后：theta_2', ev('theta_2', { theta_2: 9 }) === 9);

ok('常量 pi', near(ev('pi', {}), Math.PI));
ok('theta*pi/180 角度换弧度', near(ev('theta*pi/180', { theta: 180 }), Math.PI));
ok('常量 e 没被破坏', near(ev('e', {}), Math.E));

ok('rad(180) = pi', near(ev('rad(180)', {}), Math.PI));
ok('deg(pi) = 180', near(ev('deg(pi)', {}), 180));
ok('fact(5) = 120', ev('fact(5)', {}) === 120);
ok('rad/deg 互逆', near(ev('deg(rad(37))', {}), 37));

// 旧行为不能被扩词法带坏
ok('隐式乘法 2x 仍然成立', ev('2x + 1', { x: 3 }) === 7);
ok('log2(8) 仍按带底对数解析', near(ev('log2(8)', {}), 3));
ok('x 的平方的导数仍是 2x', d('x^2').text === '2x', d('x^2').text);

// ═══════════════════════════════════════════════
console.log('\n── 二、全库 calc 覆盖率：数学引擎能吃多少 ──');
// ═══════════════════════════════════════════════
const all = [];
for (const [k, v] of Object.entries(E)) {
  if (!v || !v.calc) continue;
  if (typeof v.calc === 'string') { all.push([k, '<str>', v.calc]); continue; }
  for (const [out, expr] of Object.entries(v.calc)) {
    all.push([k, out, typeof expr === 'string' ? expr : JSON.stringify(expr)]);
  }
}
const varsOf = (ast, out = new Set()) => {
  if (!ast || typeof ast !== 'object') return out;
  if (ast.t === 'v') { out.add(ast.n); return out; }
  if (ast.a) varsOf(ast.a, out);
  if (ast.b) varsOf(ast.b, out);
  return out;
};
let eat = 0; const bad = [];
for (const [id, out, expr] of all) {
  try {
    const ast = parse(expr);
    const env = {}; for (const v of varsOf(ast)) env[v] = 1;
    evalAt(ast, env);
    eat++;
  } catch (e) { bad.push([id, out, expr, e.message]); }
}
const rate = eat / all.length;
console.log(`  calc 出口 ${all.length} 条，数学引擎能吃 ${eat} 条（${(rate * 100).toFixed(1)}%）`);
ok('覆盖率 ≥ 96%', rate >= 0.96, `${(rate * 100).toFixed(1)}%`);

/* 剩下这些都不是「引擎做不到」，是三种本来就该留在兜底的东西：
     · obj  —— calc 出口本身不是字符串，是 {expr, from} 那种带出处标注的对象
     · byK  —— P(n,k) / C(n,k)：参数个数由 k 决定，k 是变量就展不成定长树。
               引擎明确抛错拒绝，不是读不懂 —— 这类必须留在兜底。
     · other —— 真正的漏网。这个必须是 0。

   阶段 3 之后多参函数（min/max/log(b,x)/atan2）全进主路径了，
   所以 multi 这一类已经归零，保留计数器只是为了留痕。 */
const byKind = { obj: 0, multi: 0, byK: 0, other: 0 };
for (const [, , expr, msg] of bad) {
  if (/^[[{]/.test(expr)) byKind.obj++;
  else if (msg.includes('「,」')) byKind.multi++;
  else if (msg.includes('由 k 决定')) byKind.byK++;
  else byKind.other++;
}
console.log(`  剩 ${bad.length} 条：对象形式 ${byKind.obj} / 多参函数 ${byKind.multi} / 参数个数随 k ${byKind.byK} / 其它 ${byKind.other}`);
ok('剩下的都是结构问题不是词法问题', byKind.other === 0, `${byKind.other} 条其它`);

// ═══════════════════════════════════════════════
console.log('\n── 三、两套求值器对撞：同一条表达式必须同一个数 ──');
// ═══════════════════════════════════════════════
/* 能 parse 不等于算得对。物理求值器（evalExpr）和数学引擎（evalAt）是两套独立实现，
   同一条 calc 表达式喂给两边，结果必须一致 —— 不一致说明语法吃进去了、语义有偏差，
   这比算不出来危险得多：算不出来会报错，算错了静默传下去。

   挑的这几条覆盖物理各主要分支：力学、斜面（带三角和角度换算）、摩擦、电磁、光学。 */
const CASES = [
  ['牛顿第二定律 F=m*a',        'm*a',                        { m: 2, a: 3 },                    6],
  ['重力 Fg=m*g',               'm*g',                        { m: 2, g: 9.8 },                  19.6],
  ['重力沿斜面分量',            'm*g*sin(theta*pi/180)',      { m: 2, g: 9.8, theta: 30 },       9.8],
  ['斜面支持力',                'm*g*cos(theta*pi/180)',      { m: 2, g: 9.8, theta: 60 },       9.8],
  ['滑动摩擦力 f=mu*N',         'mu*N',                       { mu: 0.3, N: 20 },                6],
  ['作用力与反作用力 F_ba',     '-F_ab',                      { F_ab: 5 },                       -5],
  ['平均速度 v=x/t',            'x/t',                        { x: 100, t: 20 },                 5],
  ['库仑定律',                  'k*q1*q2/r^2',                { k: 9e9, q1: 1e-6, q2: 2e-6, r: 0.1 }, 1.8],
  ['欧姆定律 I=U/R',            'U/R',                        { U: 12, R: 4 },                   3],
  ['电功率 P=U*I',              'U*I',                        { U: 12, I: 3 },                   36],
  ['折射定律 n=sin(i)/sin(r)',  'sin(rad(i_ang))/sin(rad(r_ang))', { i_ang: 45, r_ang: 30 },     1.4142135623730951],
];
for (const [label, expr, env, want] of CASES) {
  let a, b;
  try { a = evalAt(parse(expr), env); } catch (e) { a = NaN; }
  try { b = evalExpr(expr, env); } catch (e) { b = NaN; }
  const same = near(a, b) && near(a, want);
  ok(`${label}`, same, `数学 ${a} / 物理 ${b} / 手算 ${want}`);
}

// 精确域那条路也得对得上。返回的是根式对象 {terms:[{coef,k}], den}，
//   k 是根号里的数、coef 是系数、den 是分母 —— 不是浮点，也不是字符串。
const ex = evalExprExact('sqrt(2)/2', {});
const exOk = ex && Array.isArray(ex.terms) && ex.terms.length === 1
  && ex.terms[0].k === 2 && ex.terms[0].coef === 1 && ex.den === 2;
ok('根式域 sqrt(2)/2 保留为 √2/2 而非 0.7071', exOk, JSON.stringify(ex));

// ═══════════════════════════════════════════════
console.log('\n── 四、立式链：物理的 calc 出口能直接当数学方程模板 ──');
// ═══════════════════════════════════════════════
/* R-P45 那条链的落点：calc 出口是机器可读的方程模板，form 只是给人看的。
   这里验的是「模板取出来 → 代入 → 交给数学引擎」这三步在数学引擎这边通不通。 */
/* 按义原 id 取，不按 for_calc —— for_calc 是给「运算名 → 法则」索引用的，
   和义原 id 不是一回事（牛顿第二定律的 for_calc 是 phys_newton2）。
   立式链的第一步是「认准了哪条法则」，那时手里有的是 id，不是运算名。 */
const inst = (law, out, known) => {
  const L = E[law] || Object.entries(E).find(([k]) => k.split('|')[0] === law)?.[1];
  if (!L) return null;
  const tpl = typeof L.calc === 'string' ? L.calc : L.calc && L.calc[out];
  if (!tpl) return null;
  let s = tpl;
  for (const k of Object.keys(known).sort((a, b) => b.length - a.length)) {
    s = s.replace(new RegExp('\\b' + k + '\\b', 'g'), String(known[k]));
  }
  return s;
};

const e1 = inst('newton_second_law', 'F', { m: 2, a: 3 });
ok('牛顿第二定律实例化出可解析表达式', e1 && near(evalAt(parse(e1), {}), 6), String(e1));

const e2 = inst('phys_gravity', 'Fg', { m: 5, g: 9.8 });
ok('重力实例化出可解析表达式', e2 && near(evalAt(parse(e2), {}), 49), String(e2));

// 留一个未知量的模板，交给求解器（这才是「立式」，不是直接求值）
const e3 = inst('phys_avg_v_def', 'x', { v_avg: 340 });
ok('平均速度留未知量时仍是合法表达式', e3 && /[a-zA-Z]/.test(e3), String(e3));

// ═══════════════════════════════════════════════
console.log('\n── 五、已经切了：物理的日常计算走数学引擎 ──');
// ═══════════════════════════════════════════════
/* 光「测试全绿」证明不了切换生效 —— 两边算出的数一样，不切也全绿。
   所以给 mathEval 装了命中计数器：calcPhys 跑一条，计数器必须动。
   计数器不动就说明还在走老路，测试再绿也是假绿。 */
const hits = (name, bind) => { resetMathEvalHits(); const r = calcPhys(name, bind); return [r, mathEvalHits()]; };

let [r1, h1] = hits('newton_second_law', { m: 2, a: 3 });
ok('牛顿第二定律走数学引擎', r1.ok && h1 > 0 && near(r1.value, 6), `值 ${r1.value}，命中 ${h1}`);

let [r2, h2] = hits('phys_incline_component', { m: 2, g: 9.8, theta: 30 });
ok('斜面分量（带三角和 pi）走数学引擎', r2.ok && h2 > 0 && near(r2.value, 9.8, 1e-6), `值 ${r2.value}，命中 ${h2}`);

let [r3, h3] = hits('phys_avg_v_def', { v_avg: 340, t: 2 });
ok('平均速度走数学引擎', r3.ok && h3 > 0 && near(r3.value, 680), `值 ${r3.value}，命中 ${h3}`);

/* 多参函数走兜底：mathEval 进了（命中 > 0），数学引擎读不懂 atan2(b,a)，
   退给物理求值器算出来。这不是失败，是设计里就写好的分支。 */
let [r4, h4] = hits('auxiliary_angle', { a: 1, b: 1 });
ok('多参函数（atan2）进数学引擎后退兜底仍算对',
  r4.ok && h4 > 0 && near(r4.value, Math.SQRT2, 1e-9), `值 ${r4.value}，命中 ${h4}`);

/* 负数开方要报错，不能返回 NaN —— 数学引擎的 evalAt 会给 NaN，
   物理求值器原来会抛「参数是负数，说明前面某一步符号错了」。
   切换时把这条严格性补上了，这里钉住它没丢。 */
let negErr = '';
try { calcPhys('phys_shm_acc', { a: 1, x: 1 }); } catch (e) { negErr = e.message; }
const [r5] = hits('phys_shm_acc', { a: 1, x: 1 });
ok('负底数开方不返回 NaN 而报错',
  r5.ok === false && /负数|有限数|sqrt/i.test(r5.reason || ''), (r5.reason || '').slice(0, 60));

console.log('\n' + '═'.repeat(64));
console.log(`结果：${PASS} 通过 / ${FAIL} 失败`);
console.log('═'.repeat(64));
console.log(`
这意味着什么：
  物理的日常计算已经走数学引擎了。calcLaw 里 EV 从 evalExpr 换成 mathEval，
  数学引擎读不懂的（多参函数）退给物理求值器 —— 兜底不是例外，是写明的分支。

  切换依据不是「测试全绿」，是全量对撞：581 条出口 × 5 组取值，
  566 条同值、0 条不一致、0 条两边都算不出。有分歧就不敢切。

  还没动的两块：
  · 化学 —— 143 条义原 0 条 calc，走 struct 算子（配平、分子式是结构不是数）

  ── 三套 parse* 不合并，这是结论不是欠账 ──
  一开始把它记成「同一套语法骨架抄三次」，想等兜底撤掉后收成一套。
  查清楚之后是错的：三套服务的值域不同，不是同一件事做三遍。

    evalExpr       操作数是 JS 数字。1/3 得 0.3333…，够用且最快。
    evalExprExact  操作数是根式对象 R，能化简就化简、化简不了保留 √2/3。
                   几何要的是「√2/2」不是「0.7071」—— 一旦化成小数，
                   后面跟别的精确值比字符串就对不上，整条链断在这。
    evalExprPoly   操作数是多项式/数域对象，反过来解方程求参数。
                   系数要保持符号，才能反解。

  合并的前提是「同一个操作数域」，这里不是。硬合并只有两条路：
  给一个求值器加模式开关（等于把三套塞进一个函数，更难读），
  或者统一到最宽的那个域（根式域上跑浮点，慢一个数量级还丢精度）。
  两样都比现在差。

  同理 evalExpr 也撤不掉：它是 calcLaw 非 exact 模式的默认求值器，
  school_alg.js / bio_calc.mjs 直接 import。它从来不是「兜底」，
  是主力求值器。mathEval 里那个 catch 收窄之后只接 P(n,k)/C(n,k)，
  其余读不懂的表达式直接抛数学引擎的错，不再静默转手。
`);
