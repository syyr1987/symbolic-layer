/* 挪法则第四批（弧相等）验证。
 *
 * 判定表里说「72 条只剩 1 条能干净拆」，指的就是这一条。做完它，
 * 「能拆进义原层的」就全部拆完了，剩下全是结构问题。
 *
 * arc_eq 的定义是「弧相等 ⟺ 所对圆心角相等」，一条 ang_eq 说完，无 calc。
 * 四个 on_circle 共用同一个 ?t，钉住「同一个圆」。
 *
 * 这一批的副作用：
 *   1. plane_circle_arc_eq_central 删了（定义进了 def.parts）
 *   2. arc_eq 从「没有义原」变成 derived —— 反读路径是新的
 *   3. arc_eq 和 ang_eq 互为反读出口，要确认没有把证明搞成同义反复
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
const V = S['arc_eq|弧相等'];
chk('arc_eq 是 derived', !!V && V.layer === 'derived' && V.pred === 'arc_eq' && V.arity === 5,
  V ? `layer=${V.layer} arity=${V.arity}` : '缺失');
chk('parts 四条 on_circle + 一条 ang_eq', !!V && V.def && V.def.parts.length === 5
  && V.def.parts.filter(x => x.startsWith('on_circle')).length === 4
  && V.def.parts.filter(x => x.startsWith('ang_eq')).length === 1,
  V && V.def ? JSON.stringify(V.def.parts) : '无 def');
chk('四条 on_circle 共用同一个 ?t', !!V && V.def
  && V.def.parts.filter(x => x.startsWith('on_circle')).every(x => x.includes(',?t)')));
chk('def 无 calc', !!V && V.def && (V.def.calc === null || V.def.calc === undefined));

/* ── 二、定义法则已删、等弦对等弧已挂 ── */
chk('plane_circle_arc_eq_central 已删', !S['plane_circle_arc_eq_central|同圆中等圆心角对等弧']);
const J = S['plane_circle_arc_eq_chord|同圆中等弦对等弧'];
chk('等弦对等弧挂 criterion', !!J && J.about === 'arc_eq|弧相等' && J.role === 'criterion'
  && (V.criterion || []).includes('plane_circle_arc_eq_chord|同圆中等弦对等弧'),
  J ? `about=${J.about} role=${J.role}` : '缺失');

/* ── 三、等弦对等弧真的能推 ── */
const r3 = run('arc_eq(A,B, C,D, O)',
  ['sq(A, B, v)', 'sq(C, D, v)', 'on_circle(A, O)', 'on_circle(B, O)', 'on_circle(C, O)', 'on_circle(D, O)']);
chk('等弦对等弧', r3.ok === true, `ok=${r3.ok} nodes=${r3.nodes}`);

/* ── 四、反读：给 arc_eq 能不能读出 ang_eq ── */
// 定义是 parts 的合取，实例成立 ⟹ 每个 part 成立，无条件
const r4 = run('ang_eq(A,O,B, C,O,D)', ['arc_eq(A,B, C,D, O)']);
chk('反读 arc_eq → ang_eq', r4.ok === true, `ok=${r4.ok} nodes=${r4.nodes}`);

/* ── 五、反向也通：给 ang_eq + 四条 on_circle，能推出 arc_eq ── */
const r5 = run('arc_eq(A,B, C,D, O)',
  ['ang_eq(A,O,B, C,O,D)', 'on_circle(A, O)', 'on_circle(B, O)', 'on_circle(C, O)', 'on_circle(D, O)']);
chk('等圆心角对等弧（反读出口直接给）', r5.ok === true, `ok=${r5.ok} nodes=${r5.nodes}`);

/* ── 六、不该推的不许推 ── */
const NO = [
  ['只有四条 on_circle ⟹ 不给弧相等', 'arc_eq(A,B, C,D, O)',
    ['on_circle(A, O)', 'on_circle(B, O)', 'on_circle(C, O)', 'on_circle(D, O)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
