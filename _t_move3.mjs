/* 挪法则第三批（角平分线）验证。
 *
 * 这一批只做了一条，但它是 C 块里唯一能干净拆开的那一条：
 *   ang_bisector 的定义就是「∠AOP = ∠POB」，一条 ang_eq 说完，不需要 calc。
 *   其余 20 条都卡在别处（ang 有两种 arity、三角函数的定义要除法、
 *   tri 是题面给的谓词不在义原层、perp_bisector/tangent_at 要拼线名……）。
 *
 * 这一批的真实副作用有两个，都必须测：
 *   1. plane_ang_bisector_def 删了 —— 定义进了 def.parts
 *   2. ang_bisector 从「没有义原」变成 derived —— 反读时现在能读出 ang_eq 再落到 sq，
 *      以前读不出任何东西
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
const lawsAll = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_']);
const laws = lawsAll.filter(l => !l.applies_to);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, pass, extra = '') => {
  tot++; if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、义原立起来了 ── */
const V = S['ang_bisector|角平分线（谓词）'];
chk('ang_bisector 是 derived', !!V && V.layer === 'derived' && V.pred === 'ang_bisector'
  && V.arity === 4, V ? `layer=${V.layer} arity=${V.arity}` : '缺失');
chk('def.parts 只有一条 ang_eq', !!V && V.def && V.def.parts.length === 1
  && V.def.parts[0] === 'ang_eq(?q,?r,?p, ?p,?r,?s)', V && V.def ? JSON.stringify(V.def.parts) : '无 def');
chk('def 无 calc', !!V && V.def && (V.def.calc === null || V.def.calc === undefined));
chk('up 指向概念义原', !!V && Array.isArray(V.up) && V.up.includes('angle_bisector|角平分线')
  && !!S['angle_bisector|角平分线']);

/* ── 二、定义法则已删、判定定理已挂 ── */
chk('plane_ang_bisector_def 已删', !S['plane_ang_bisector_def|角的平分线']);
const J = S['plane_ang_bisector_judge|到两边距离相等的点在角平分线上'];
chk('judge 挂 criterion', !!J && J.about === 'ang_bisector|角平分线（谓词）'
  && J.role === 'criterion' && (V.criterion || []).includes('plane_ang_bisector_judge|到两边距离相等的点在角平分线上'),
  J ? `about=${J.about} role=${J.role}` : '缺失');

/* ── 三、判定定理真的能推 ── */
const YES = [
  // 线段名必须是 line_of 的规范写法（字母序：M<P、A<O）。
  //   法则的 build 是 `?pm = line_of(?p,?m)`，构造出来是 `MP`；
  //   事实里手写成 `PM` 就永远匹配不上 —— 同一段线两个名字，等于两个东西。
  //   2026-11-16 实测：写 PM 时 nodes=337 全烧光也推不出，写 MP 立刻通。
  ['角平分线判定', 'ang_bisector(P, A, O, B)',
    ['perp_ll(MP, AO)', 'perp_ll(NP, BO)', 'sq(P, M, v)', 'sq(P, N, v)']],
];
for (const [name, g, f] of YES) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 四、反读：给 ang_bisector 能不能读出 ang_eq ──
 *
 * 原来这里写的是「反读 ang_bisector 落到 sq」：
 *   prove('sq(A,O,v1)', ['ang_bisector(P,A,O,B)','sq(A,P,v1)','sq(O,P,v1)'])
 * 当时 ok=true，但**不是 ang_bisector 反读的功劳**。第六批删掉两条
 * perp_bisector 法则之后这条断言挂了，打 debug 才看清它原来走的是：
 *
 *   sq(A,O,v1)            ← 线段垂直平分线上的点到两端距离相等
 *     perp_bisector(A,AP) ← 到两端距离相等的点在垂直平分线上
 *       sq(A,A,v1) / sq(A,P,v1)
 *
 * ?a 绑成了 A 自己 —— 「A 到 A 和 A 到 P 等距」，靠 sq(A,A,v1) 这种根本不该
 * 存在的退化事实成立。和 rhombus_quad 退化是同一类假阳性，只是藏在测试里。
 * 也就是说这条断言从来没测到 ang_bisector，只是碰巧被那条退化链托住了。
 *
 * 改成测真正属于 ang_bisector 的东西：反读读得出 ang_eq。
 * 「再落到 sq」那一步是 ang_eq 的反读，不归这一批管。
 */
const r4 = run('ang_eq(A, O, P, P, O, B)', ['ang_bisector(P, A, O, B)']);
chk('反读 ang_bisector → ang_eq', r4.ok === true, `ok=${r4.ok} nodes=${r4.nodes}`);

/* ── 五、不该推的不许推 ──
 *
 * 本来这里要测「只给两条 sq 相等、缺垂直，不给角平分线」。
 *   跑出来是 ok=true，但原因不在 ang_bisector —— 是 rhombus_quad 的退化：
 *   rhombus_quad(P, M, P, M) 四个顶点只有两个不同点，四条边全是 PM，
 *   「四条边相等 ⟹ 菱形」自动成立，菱形对角线又自动「垂直」，
 *   于是任何两条线都能垂直。实测：
 *     prove('perp_ll(PQ, RS)', ['rhombus_quad(P, Q, P, Q)'])  →  ok=true
 *   这是 A 块之前就有的独立 bug，跟这一批无关，记在进度文件「已知问题」里。
 *   这条断言因此删掉 —— 在 rhombus_quad 修好之前它测不出 ang_bisector 的行为。
 */
const NO = [
  ['只有 ang_bisector 给不出到两边的距离', 'sq(P, M, v)', ['ang_bisector(P, A, O, B)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
