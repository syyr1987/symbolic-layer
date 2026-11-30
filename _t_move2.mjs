/* 挪法则第二批（立体几何）验证。
 *
 * 这一批跟前一批不一样：A 块建的是 derived（能拆成已有谓词），
 *   这一批建的 5 个全是 base（para_lp / para_pp / perp_lp / perp_pp / in）——
 *   因为线面平行、面面垂直这些东西的定义里带全称或否定，def.parts 写不出来。
 *
 * 所以这一批不改反读、不改组合，只做两件事：
 *   1. 把 5 个新 base 立起来（pred / arity / 对称性）
 *   2. 把 13 条法则挂到它们名下 —— 这一步有真实副作用：
 *      role=criterion 的法则会被 saturateCriterion 正向饱和跑，之前 role 是 null 不跑。
 *
 * 因此每条断言都要真的走一遍 prove，不能只查字段。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
// 按调用约定筛掉 applies_to 的法则 —— 这一批测的是通用判定定理，
//   题目里没有正方体，所以 cube 的固有事实不该在场。
//   不筛的后果实测过：prove('para_ll(AB, CD)', ['para_lp(AB, PL1)']) 会被
//   cube_edges_parallel 一步「证出来」—— 名字撞上正方体的对棱了。
//   面名一律用 PL1/PL2/PL3（两个点，canonPlane 不动它），
//   线名用 PQ/RS/LM（点序表里没有，canonLine 原样返回），避开这类误撞。
const lawsAll = lawsFrom(S, ['solid_', 'plane_', 'thm_', 'prop_']);
const laws = lawsAll.filter(l => !l.applies_to);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });
// cube 那两条本来就是「正方体里成立」，得在带 cube 法则的集合里测
const runCube = (g, f) => prove(g, f, lawsAll, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, pass, extra = '') => {
  tot++; if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、五个 base 义原立起来了 ── */
const BASE = {
  'para_lp|线面平行': ['para_lp', 2, false],
  'para_pp|面面平行': ['para_pp', 2, true],
  'perp_lp|线面垂直': ['perp_lp', 2, false],
  'perp_pp|面面垂直': ['perp_pp', 2, true],
  'in|线在面内': ['in', 2, false],
};
for (const [k, [pred, arity, sym]] of Object.entries(BASE)) {
  const v = S[k];
  chk(`base ${k}`, !!v && v.layer === 'base' && v.pred === pred && v.arity === arity
    && !!v.symmetric === sym,
    v ? `layer=${v.layer} pred=${v.pred} arity=${v.arity} sym=${!!v.symmetric}` : '缺失');
}

/* ── 二、13 条法则的归属双向对上（check_arch 查同一件事，这里只确认条数没漏）── */
const OWNED = ['criterion_lpar|线面平行判定', 'prop_ppar_lp|面面平行推线面平行',
  'criterion_ppar|面面平行判定', 'rule_ppar_trans|面面平行传递',
  'prop_one_line_perp_two_planes|同一条线垂直于两个平面则两平面平行',
  'criterion_lpp|线面垂直判定', 'prop_ppp_lp|面面垂直性质',
  'rule_para_perp_lp|平行线一垂则面垂', 'rule_perp_lp_ppar|垂直两平行面之一则垂直另一个',
  'cube_edge_perp_base|正方体侧棱垂直底面',
  'criterion_ppp|面面垂直判定', 'cube_faces_perp|正方体相邻面垂直',
  'rule_line_in_face|线在面内'];
const bad = OWNED.filter(k => {
  const v = S[k]; if (!v || !v.about) return true;
  const host = S[v.about]; if (!host) return true;
  return !(host[v.role] || []).includes(k);
});
chk('13 条法则双向归属一致', bad.length === 0, bad.length ? bad.join('、') : '');

/* ── 三、判定定理真的能推（saturateCriterion 现在会跑它们）── */
const YES = [
  ['线面平行判定', 'para_lp(AB, PL1)',
    ['para_ll(AB, CD)', 'in(CD, PL1)', 'not_in(AB, PL1)']],
  ['线面垂直判定', 'perp_lp(L, PL1)',
    ['perp_ll(L, A)', 'perp_ll(L, B)', 'meet(A, B)', 'in(A, PL1)', 'in(B, PL1)']],
  ['面面平行判定', 'para_pp(PL1, PL2)',
    ['in(A, PL2)', 'in(B, PL2)', 'meet(A, B)', 'para_lp(A, PL1)', 'para_lp(B, PL1)']],
  ['面面垂直判定', 'perp_pp(PL1, PL2)',
    ['perp_lp(L, PL1)', 'in(L, PL2)']],
  ['线在面内', 'in(PQ, PL1)',
    ['point_in(P, PL1)', 'point_in(Q, PL1)']],
  ['面面平行传递', 'para_pp(PL1, PL3)',
    ['para_pp(PL1, PL2)', 'para_pp(PL2, PL3)']],
  ['一垂则面垂', 'perp_lp(B, PL1)',
    ['para_ll(A, B)', 'perp_lp(A, PL1)']],
  ['垂直两平行面之一则垂直另一个', 'perp_lp(L, PL2)',
    ['perp_lp(L, PL1)', 'para_pp(PL1, PL2)']],
  ['面面垂直性质', 'perp_lp(A, PL2)',
    ['perp_pp(PL1, PL2)', 'in(A, PL1)', 'meet_planes(PL1, PL2, C)', 'perp_ll(A, C)']],
  ['面面平行推线面平行', 'para_lp(A, PL2)',
    ['in(A, PL1)', 'para_pp(PL1, PL2)']],
  ['同一条线垂直于两个平面', 'para_pp(PL1, PL2)',
    ['perp_lp(A, PL1)', 'perp_lp(A, PL2)']],
  ['正方体侧棱垂直底面', 'perp_lp(AA1, ABCD)', []],
  ['正方体相邻面垂直', 'perp_pp(ABB1A1, ABCD)', []],
];
for (const [name, g, f] of YES) {
  const r = name.startsWith('正方体') ? runCube(g, f) : run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 四、对称性真的生效（para_pp / perp_pp 都是 symmetric）── */
const SYMCASES = [
  ['para_pp 反序', 'para_pp(PL2, PL1)', ['para_pp(PL1, PL2)']],
  ['perp_pp 反序', 'perp_pp(PL2, PL1)', ['perp_pp(PL1, PL2)']],
];
for (const [name, g, f] of SYMCASES) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 五、不该推的不许推（base 谓词之间没有 def，别让搜索乱连）── */
const NO = [
  ['只有线面平行 ⟹ 不给线线平行', 'para_ll(AB, CD)', ['para_lp(AB, PL1)']],
  ['只有面面垂直 ⟹ 不给面面平行', 'para_pp(PL1, PL2)', ['perp_pp(PL1, PL2)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
