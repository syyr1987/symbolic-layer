/* 挪法则第六批（结构先行之二：给 def 加 build）验证。
 *
 * 前五批之后剩 69 条，卡在三个结构问题。这一批解决第二个：
 * 「def.parts 写不出拼名 / 拆名」。
 *
 * build 原来是**法则**的字段（thm_midline 的 ?ef = line_of(?e,?f)），义原的 def 一直没有。
 * 卡住的是同一类情况：parts 里要出现一个模板变量算不出来的东西。
 *
 *   tangent_at(l, o, p)    parts 要 perp_ll(l, OP)，?op 得从圆心和切点拼
 *   perp_bisector(p, AB)   parts 要「p 到 A、B 等距」，?a/?b 得从线段名 AB 拆
 *
 * 这一批要验五件事：
 *   1. 两条义原立起来，build 写对了
 *   2. 正读：前提 → 定义谓词
 *   3. 反读：定义谓词 → 每条 parts。**这是关键** —— build 单向就够，
 *      因为反读的输入是 def 谓词的实例，模板变量全绑定，build 照正向算。
 *      反读要能顶住原来那两条性质法则（本轮删了它们）。
 *   4. 不该推的不许推
 *   5. buildFns 没注册时安静地推不出，不是报错、更不是造值
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';
import { PLANE_BUILD_FNS } from './plane_prove.js';

const S = createSemanticLayer().sememes;
const lawsAll = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_']);
const laws = lawsAll.filter(l => !l.applies_to);

// 注意这里必须传 buildFns —— 不传的话 evalBuild 找不到 line_of，
//   def.build 一律返回 null，定义整条失效（而且不报错）。
const run = (g, f, extra = {}) => prove(g, f, laws, {
  maxDepth: 6, maxNodes: 80000, sememes: S, buildFns: PLANE_BUILD_FNS, ...extra,
});

let ok = 0, tot = 0;
const chk = (name, pass, extra = '') => {
  tot++; if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、两条义原立起来了 ── */
const T = S['tangent_at|切线（谓词）'];
chk('tangent_at 是 derived，arity 3',
  !!T && T.layer === 'derived' && T.pred === 'tangent_at' && T.arity === 3,
  T ? `layer=${T.layer} arity=${T.arity}` : '缺失');
chk('tangent_at 的 parts = on_circle + perp_ll',
  !!T && T.def && T.def.parts.length === 2
  && T.def.parts[0] === 'on_circle(?r,?q)' && T.def.parts[1] === 'perp_ll(?p,?s)',
  T && T.def ? JSON.stringify(T.def.parts) : '无 def');
chk('tangent_at 的 build = ?s ← line_of(?q,?r)',
  !!T && T.def && T.def.build && T.def.build['?s'] === 'line_of(?q,?r)',
  T && T.def && T.def.build ? JSON.stringify(T.def.build) : '无 build');

const B = S['perp_bisector|垂直平分线（谓词）'];
chk('perp_bisector 是 derived，arity 2',
  !!B && B.layer === 'derived' && B.pred === 'perp_bisector' && B.arity === 2,
  B ? `layer=${B.layer} arity=${B.arity}` : '缺失');
chk('perp_bisector 的 parts = 两条 sq，值变量分开写',
  !!B && B.def && B.def.parts.length === 2
  && B.def.parts[0] === 'sq(?p,?a,?v1)' && B.def.parts[1] === 'sq(?p,?b,?v2)',
  B && B.def ? JSON.stringify(B.def.parts) : '无 def');
// 值变量分开、相等写进 calc —— 和 isosceles_triangle 同一套写法。
//   共用 ?v1 看着更简洁，但无 calc 的 def 走「parts 逐个查事实」，
//   sq(P,A,?v1) 带着变量查不到事实，递归到 base 的 sq 就 null 了，正读反读全断。
chk('perp_bisector 的 calc = ?v1 == ?v2',
  !!B && B.def && B.def.calc === '?v1 == ?v2',
  B && B.def ? String(B.def.calc) : '无 def');
chk('perp_bisector 的 build 拆出两个端点',
  !!B && B.def && B.def.build
  && B.def.build['?a'] === 'first_end(?q)' && B.def.build['?b'] === 'second_end(?q)',
  B && B.def && B.def.build ? JSON.stringify(B.def.build) : '无 build');

chk('两条定义法则已删',
  !S['plane_circle_tangent_judge|过半径外端且垂直的直线是切线']
  && !S['plane_perp_bisector_judge|到两端距离相等的点在垂直平分线上']);
// 这两条性质法则本来和 def 反读说同一件事 —— 留着就是两套知识。
//   删之前量过：tangent_at / perp_bisector 在五个回归里一次都没出现，代价 0。
chk('两条性质法则已删（反读接管）',
  !S['plane_circle_tangent_perp|切线垂直于过切点的半径']
  && !S['plane_perp_bisector_prop|线段垂直平分线上的点到两端距离相等']);

/* ── 二、正读 ── */
const r2a = run('tangent_at(L, O, P)', ['on_circle(P, O)', 'perp_ll(L, OP)']);
chk('切点在圆上 + 垂直半径 ⟹ 切线', r2a.ok === true, `ok=${r2a.ok} nodes=${r2a.nodes}`);

const r2b = run('perp_bisector(P, AB)', ['sq(P, A, 2)', 'sq(P, B, 2)']);
chk('到两端等距 ⟹ 在垂直平分线上', r2b.ok === true, `ok=${r2b.ok} nodes=${r2b.nodes}`);

/* ── 三、反读 —— 这一批的核心 ──
 *
 * build 是单向的，反读不反解：反读的输入是 def 谓词的**实例**，
 * 模板变量全绑定，build 照正向算就行。
 *
 *   tangent_at(L,O,P)    → ?s = line_of(O,P) = OP → 查 perp_ll(L, OP)
 *   perp_bisector(P,AB)  → ?a = first_end(AB) = A、?b = second_end(AB) = B
 *                          → 查 sq(P,A,?v1)、sq(P,B,?v2)，?v1 == ?v2
 *
 * 后两条要带一个已知值：反读的出口 ① 是「组里任一条值已知，其余全等于它」，
 * 一条都不知道就没法出 —— 那不是缺陷，是「等距」这个关系本身没给长度。
 */
const r3a = run('on_circle(P, O)', ['tangent_at(L, O, P)']);
chk('反读 tangent_at → on_circle（切点在圆上）', r3a.ok === true, `ok=${r3a.ok} nodes=${r3a.nodes}`);
const r3b = run('perp_ll(L, OP)', ['tangent_at(L, O, P)']);
chk('反读 tangent_at → perp_ll(l, OP)（build 拼出来的线名）', r3b.ok === true, `ok=${r3b.ok} nodes=${r3b.nodes}`);
const r3c = run('sq(P, A, 3)', ['perp_bisector(P, AB)', 'sq(P, B, 3)']);
chk('反读 perp_bisector + sq(P,B,3) → sq(P,A,3)', r3c.ok === true, `ok=${r3c.ok} nodes=${r3c.nodes}`);
const r3d = run('sq(P, B, 3)', ['perp_bisector(P, AB)', 'sq(P, A, 3)']);
chk('反读 perp_bisector + sq(P,A,3) → sq(P,B,3)', r3d.ok === true, `ok=${r3d.ok} nodes=${r3d.nodes}`);

/* ── 四、不该推的不许推 ── */
const NO = [
  ['只有 on_circle 不给切线', 'tangent_at(L, O, P)', ['on_circle(P, O)']],
  ['只有一条 sq 不给垂直平分线', 'perp_bisector(P, AB)', ['sq(P, A, 2)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 五、公共构造函数兜底 ──
 *
 * 这条原来测的是反的：「不传 buildFns 时推不出（不报错、不造值）」——
 *   那时候 `line_of` 只在 PLANE_BUILD_FNS 里，prove() 拿不到，
 *   `tangent_at` 的 build 全部算不出，于是推不出。当时把它当护栏，
 *   意思是「宁可推不出，也不许造值」。
 *
 * 2026-11-16 把构造函数收进 build_fns.js 的 COMMON_BUILD_FNS，prove() 默认就能拿到，
 *   这条护栏的前提没了 —— 现在不传 buildFns 也应该推得出，而且推得对。
 *   所以断言反过来：**兜底生效**。
 *
 * 「不造值」这条护栏本身没有丢，它在 build_fns.js 的 square/add/mul 里：
 *   算不出来返回 null，evalBuild 跳过绑定，整条法则产不出结论。
 *   兜底的是「函数找得到」，不是「找不到也硬算」。
 */
const r5 = prove('tangent_at(L, O, P)', ['on_circle(P, O)', 'perp_ll(L, OP)'], laws,
  { maxDepth: 6, maxNodes: 80000, sememes: S });
chk('不传 buildFns 时公共构造兜底（line_of 从 build_fns 拿）', r5.ok === true, `ok=${r5.ok} nodes=${r5.nodes}`);

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
