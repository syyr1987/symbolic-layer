import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';
const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'thm_', 'prop_', 'solid_']);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });
const CASES = [
  ['A 平行四边形 ⟹ 对边平行', 'para_ll(AB,CD)', ['para_quad(A,B,C,D)']],
  ['B 菱形 + 一边 ⟹ 邻边相等', 'sq(A,B,5)', ['rhombus_quad(A,B,C,D)', 'sq(B,C,5)']],
  ['C 正方形 ⟹ 邻边垂直', 'perp_ll(AB,BC)', ['square_quad(A,B,C,D)']],
  ['D 矩形 ⟹ 邻边垂直', 'perp_ll(AB,BC)', ['rect_quad(A,B,C,D)']],
  ['E 直角 ⟹ 垂直（义原桥）', 'perp_ll(AB,BC)', ['ang_right(A,B,C)']],
  ['F 垂直 + 相交 ⟹ 直角（反向仍走法则）', 'ang_right(A,B,C)', ['perp_ll(AB,BC)', 'meet(AB,BC)']],
];
let ok = 0;
for (const [n, g, f] of CASES) {
  const r = run(g, f);
  console.log(`${r.ok === true ? '✓' : '✗'} ${n}  ok=${r.ok} nodes=${r.nodes}`);
  if (r.ok === true) ok++;
}
// 否定断言：also 是单向的，光有垂直不给直角（perp_ll 没说两条线在哪儿相交）
{
  const r = run('ang_right(A,B,C)', ['perp_ll(AB,BC)']);
  const pass = r.ok !== true;
  console.log(`${pass ? '✓' : '✗'} G 只有垂直、没有相交 ⟹ 不给直角（also 单向）  ok=${r.ok}`);
  if (pass) ok++;
}
console.log(`\n${ok}/${CASES.length + 1}`);
