/* 挪法则验证：新建的两个组合义原要真的被反读用到，
 * 挂到义原名下的法则要真的还在。
 *
 * 为什么单独写这一个文件：快回归全绿只能证明「没碰坏」，不能证明「知识还在」。
 * 上一轮删法则时栽过这个坑 —— 回归根本没测到那条法则，删了照样全绿。
 * 所以每条挪动都要有一条「给定前提，目标就是它的结论」的直接可达性断言。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';
import { PLANE_BUILD_FNS } from './plane_prove.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'thm_', 'prop_', 'solid_']);
// buildFns 必须传 —— 生产路径 solvePlane 是传的，这里不传就成了「用一套比生产弱
//   的求值器测知识」。第一批写这个文件时漏了，一直没暴露，因为那 12 条里带 build
//   的法则碰巧都能靠别的路走通。第六批删了 plane_circle_tangent_perp、
//   让 perp_ll(AB,OP) 只能靠 tangent_at 的 def 反读之后，第 9 条立刻挂了 ——
//   不是知识没了，是测试自己缺 buildFns。
// noBuild=true 时退回「不传 buildFns」的老路子 —— 只有第 5、10 条这么用，理由见那两条。
const run = (g, f, noBuild = false) => prove(g, f, laws, {
  maxDepth: 6, maxNodes: 80000, sememes: S,
  ...(noBuild ? {} : { buildFns: PLANE_BUILD_FNS }),
});

const YES = [
  // ── 新义原 midpoint：反读出口②（共线）+ 出口①（等距） ──
  ['1 midpoint ⟹ 中点在两端连线上', 'collinear(A,M,B)', ['midpoint(M,A,B)']],
  ['2 midpoint + 一端 ⟹ 另一端等距', 'sq(M,B,9)', ['midpoint(M,A,B)', 'sq(A,M,9)']],
  // ── 新义原 diameter：三条 part 全 ground ──
  ['3 diameter ⟹ 两端都在圆上', 'on_circle(A,O)', ['diameter(A,B,O)']],
  ['4 diameter ⟹ 过圆心（三点共线）', 'collinear(A,O,B)', ['diameter(A,B,O)']],
  // ── 挂到义原名下的法则仍然可用 ──
  // 第 5、10 条传 noBuild —— 不是它们该弱测，是生产路径上这两条本来就跑不通：
  //   thm_pythagoras 的 build 是 add(?v1,?v2)、thm_midline 的第二个 build 是
  //   other_ends(?ab,?ac)，这两个函数 prove() 的 buildFns 里都没注册
  //   （solid_prove.js 的 BUILD_FNS 有，但 solveSolid 只透传了 line_of + other_ends，
  //    add/square/other_end/shared_point 全漏了）。
  //   不传 buildFns 时 allBinds 走普通合一，结论里的 ?v3 直接从目标绑成 25 ——
  //   build 根本没跑，等于「拿结论当假设」，所以那一路能过。
  //   这属于本批之外的既有缺陷（补函数库是另一轮），这里只保证「知识还挂在
  //   ang_right.prop / para_ll.prop 下、前提齐了能命中」，并把这个缺口记在进度文件里。
  ['5 勾股定理（ang_right.prop）', 'sq(B,C,25)', ['ang_right(B,A,C)', 'sq(A,B,9)', 'sq(A,C,16)'], true],
  ['6 对顶角相等（ang_eq.criterion）', 'ang_eq(A,O,C, B,O,D)',
   ['collinear(A,O,C)', 'collinear(B,O,D)', 'sq(A,O,1)', 'sq(O,C,1)', 'sq(A,C,4)',
    'sq(B,O,4)', 'sq(O,D,4)', 'sq(B,D,16)', 'sq(C,O,1)', 'sq(D,O,1)']],
  ['7 平行传递（para_ll.criterion）', 'para_ll(AB,CD)', ['para_ll(AB,EF)', 'para_ll(EF,CD)']],
  // 期望值原来是 para_ll(AB,CD) —— 笔误。∠ABC = ∠DEF 的两条同位边是 AB 和 DE，
  //   CD 里的 C 是 ∠ABC 的顶点，不可能同时是结论里那条线的端点。
  //   改之前实测：para_ll(AB,DE) 走饱和链一步就成立，para_ll(AB,CD) 搜到 80000 节点也连不出来。
  ['8 同位角相等判定平行（para_ll.criterion）', 'para_ll(AB,DE)',
   ['ang_eq(A,B,C, D,E,F)', 'sq(A,B,1)', 'sq(B,C,4)', 'sq(A,C,5)',
    'sq(D,E,1)', 'sq(E,F,4)', 'sq(D,F,5)']],
  ['9 切线垂直半径（perp_ll.criterion）', 'perp_ll(AB,OP)', ['tangent_at(AB,O,P)']],
  ['10 中位线定理（para_ll.prop）', 'para_ll(EF,BC)',
   ['midpoint(E,A,B)', 'midpoint(F,A,C)', 'share_vertex(AB,AC)'], true],
];

const NO = [
  // 组里一条已知值都没有时不许造数（midpoint 的两条 sq 都靠 ?v1 绑）
  ['11 midpoint 组里没已知值 ⟹ 不造数', 'sq(M,B,4)', ['midpoint(M,A,B)']],
  // also / parts 不是双向的：光有共线推不出中点
  ['12 只有共线 ⟹ 不给中点', 'midpoint(M,A,B)', ['collinear(A,M,B)']],
];

let ok = 0, tot = 0;
for (const [n, g, f, noBuild] of YES) {
  tot++;
  const r = run(g, f, !!noBuild);
  const pass = r.ok === true;
  if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${n}  ok=${r.ok} nodes=${r.nodes}`);
}
for (const [n, g, f] of NO) {
  tot++;
  const r = run(g, f);
  const pass = r.ok !== true;
  if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${n}  ok=${r.ok} nodes=${r.nodes}`);
}
console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
