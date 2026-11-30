/* 挪法则第五批（结构先行：given_predicates 入 base 层 + 直角三角形 1 条）验证。
 *
 * 前四批做完，「能拆的已经拆完了」—— 剩 70 条一条都拆不开，全卡在四个结构问题。
 * 这一批不再按条挪，先改结构：把 given_predicates 那 13 个谓词里还没有义原的
 * 9 个补成 base 义原。
 *
 * 为什么这能解锁东西：check_arch 第 4 项要求 def.parts 引用的谓词必须能「落到 base」。
 * tri 在 given_predicates 里（题面直接给），但不在义原层 —— parts 一引用就报
 * 「既不是基础谓词、也没有 def —— 落不到底」。补成 base 之后，它就是原子了。
 *
 * 补完立刻拆出第一条：right_tri。
 *
 * 这一批要验三件事：
 *   1. 9 个新 base 的 arity 和代码里 case 分支登记的一致（arity 错了 check_arch 查不出来）
 *   2. right_tri 拆得干净，正读反读都通
 *   3. given_predicates 里的东西进了义原层，但没从 given_predicates 里删掉 ——
 *      两者不是一回事：given_predicates 说「语义上不用往上推」，layer:base 说「结构上不可再分」
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';
import fs from 'fs';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const S = createSemanticLayer().sememes;
const lawsAll = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_']);
const laws = lawsAll.filter(l => !l.applies_to);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, pass, extra = '') => {
  tot++; if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、9 个新 base 义原立起来了，arity 和代码一致 ──
 *
 * arity 必须和 prove.js 的 case 分支对上。对不上时 check_arch 不会报 ——
 * 它只查「parts 里写的参数个数 = 义原登记的 arity」，不查「义原的 arity = 代码认识的个数」。
 * 所以这一条得靠断言钉死。
 *
 * 代码侧的 arity 是从 prove.js 的 set(a[i], ...) 数出来的：
 *   meet_planes 3 / tri 3 / central_ang 3 / inscribed_ang 4 / intersect 3
 *   point_in 2 / not_in 2 / share_vertex 2 / first_order_linear_recurrence 3
 */
const NEWBASE = [
  ['meet_planes', 3], ['tri', 3], ['central_ang', 3], ['inscribed_ang', 4],
  ['intersect', 3], ['point_in', 2], ['not_in', 2], ['share_vertex', 2],
  ['first_order_linear_recurrence', 3],
];
for (const [pred, ar] of NEWBASE) {
  const hit = Object.entries(S).find(([, v]) => v && v.pred === pred && v.layer === 'base');
  chk(`${pred} 是 base 义原，arity=${ar}`,
    !!hit && hit[1].arity === ar,
    hit ? `${hit[0]} arity=${hit[1].arity}` : '缺失');
}

/* ── 二、given_predicates 一个都没少 ──
 *
 * 这条是防我自己想岔：补 base 义原 ≠ 从 given_predicates 里移除。
 * given_predicates 是给 sememe_attention 用的「这个谓词不用往上推」，
 * 和 layer:base 的「结构上不可再分」是不同维度，可以共存。
 */
const GIVEN = new Set(j.given_predicates || []);
chk('given_predicates 仍是 13 条', GIVEN.size === 13, `实际 ${GIVEN.size}`);
chk('tri 同时在 given_predicates 和 base 层',
  GIVEN.has('tri') && Object.values(S).some(v => v && v.pred === 'tri' && v.layer === 'base'));

/* ── 三、right_tri 拆开了 ── */
const V = S['right_tri|直角三角形（谓词）'];
chk('right_tri 是 derived', !!V && V.layer === 'derived' && V.pred === 'right_tri' && V.arity === 3,
  V ? `layer=${V.layer} arity=${V.arity}` : '缺失');
chk('parts = tri + ang_right', !!V && V.def && V.def.parts.length === 2
  && V.def.parts[0] === 'tri(?p,?q,?r)' && V.def.parts[1] === 'ang_right(?q,?p,?r)',
  V && V.def ? JSON.stringify(V.def.parts) : '无 def');
chk('def 无 calc', !!V && V.def && (V.def.calc === null || V.def.calc === undefined));
chk('plane_right_tri_def 已删', !S['plane_right_tri_def|有一个角是直角的三角形是直角三角形']);

/* ── 四、正读：三角形 + 直角 ⟹ 直角三角形 ── */
const r4 = run('right_tri(P, Q, R)', ['tri(P, Q, R)', 'ang_right(Q, P, R)']);
chk('三角形 + ∠P 是直角 ⟹ 直角三角形', r4.ok === true, `ok=${r4.ok} nodes=${r4.nodes}`);

/* ── 五、反读：给 right_tri 能不能读出两条 parts ── */
const r5a = run('tri(P, Q, R)', ['right_tri(P, Q, R)']);
chk('反读 right_tri → tri', r5a.ok === true, `ok=${r5a.ok} nodes=${r5a.nodes}`);
const r5b = run('ang_right(Q, P, R)', ['right_tri(P, Q, R)']);
chk('反读 right_tri → ang_right', r5b.ok === true, `ok=${r5b.ok} nodes=${r5b.nodes}`);

/* ── 六、直角顶点位置对得上 ──
 *
 * right_tri(P,Q,R) 的 P 是直角顶点，parts 里 ang_right(?q,?p,?r) 的顶点在中间。
 * 如果反读读出的是 ang_right(P,Q,R)（顶点在 Q），说明位置错位 —— 这是
 * check_arch 查不出来的语义错误，只能靠断言。
 */
const r6 = run('ang_right(P, Q, R)', ['right_tri(P, Q, R)']);
chk('直角顶点不会错位（P 是顶点，不是 Q）', r6.ok !== true, `ok=${r6.ok} nodes=${r6.nodes}`);

/* ── 七、不该推的不许推 ── */
const NO = [
  ['只有 tri 不给直角三角形', 'right_tri(P, Q, R)', ['tri(P, Q, R)']],
  ['只有 ang_right 不给直角三角形', 'right_tri(P, Q, R)', ['ang_right(Q, P, R)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
