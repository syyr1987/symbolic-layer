/**
 * 第七批 —— 补齐圆（九上）剩下的 8 条。
 *
 * 上一批卡在没有交点谓词。这一批先立 intersect，再写垂径定理那一族：
 *
 *   intersect(P, L1, L2)   点 P 是直线 L1 与 L2 的交点
 *
 * 为什么不复用 meet：meet(L1, L2) 只说明「相交」，不说交在哪。
 *   垂径定理要说「弦 CD 与直径 AB 交于 M」，光有「相交」写不出 M 是谁，
 *   结论 midpoint(M, C, D) 里的 M 就永远绑不上。
 *
 * 这一批同时补上相交弦定理和圆内接四边形 —— 它们都是中考高频，之前一条没有。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  // ── 垂径定理（九上 24.1）──
  'plane_circle_perp_chord_bisect|垂径定理': W('垂径定理', {
    en: 'perpendicular_diameter_bisects_chord',
    up: ['perpendicular_diameter|垂径'],
    note: '垂直于弦的直径平分这条弦。课本原话是「垂直于弦的直径平分弦，并且平分弦所对的两条弧」，这里只写平分弦这一半 —— 弧的相等需要一个弧谓词，这一批没立。前提里必须有 intersect，否则 M 是谁说不出来，结论里的 midpoint(M,...) 永远绑不上。',
    form: 'AB 是直径，AB ⊥ CD，AB 与 CD 交于 M  =>  M 是 CD 中点',
    concludes: 'midpoint(?m, ?c, ?d)',
    premises: [
      'diameter(?a,?b,?o)',
      'on_circle(?c,?o)', 'on_circle(?d,?o)',
      'perp_ll(?ab, ?cd)',
      'intersect(?m, ?ab, ?cd)',
    ],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_circle_perp_chord_bisect',
  }),

  'plane_circle_chord_bisect_perp|垂径定理推论': W('垂径定理推论', {
    en: 'diameter_perpendicular_to_bisected_chord',
    up: ['perpendicular_diameter|垂径'],
    note: '平分弦（不是直径）的直径垂直于弦。注意括号里那句 —— 被平分的如果本身就是直径，两条直径互相平分但不垂直，所以课本特意排除了这种情况。',
    form: 'AB 是直径，AB 与 CD 交于 M，M 是 CD 中点  =>  AB ⊥ CD',
    concludes: 'perp_ll(?ab, ?cd)',
    premises: [
      'diameter(?a,?b,?o)',
      'on_circle(?c,?o)', 'on_circle(?d,?o)',
      'midpoint(?m, ?c, ?d)',
      'intersect(?m, ?ab, ?cd)',
    ],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_circle_chord_bisect_perp',
  }),

  // ── 相交弦（九上 24.1 推论）──
  'plane_circle_chord_product|相交弦定理': W('相交弦定理', {
    en: 'intersecting_chords_theorem',
    up: ['intersecting_chords|相交弦'],
    note: '圆内两条相交弦，被交点分成的两段乘积相等：PA·PB = PC·PD。乘积在平方域里是 sq 的乘积，用 sq_mul 谓词记「两个平方的积等于另两个平方的积」—— 我们没法直接算乘积，只能把关系本身当成一个谓词。',
    form: '弦 AB 与 CD 交于 P  =>  PA·PB = PC·PD',
    concludes: 'sq_mul(?p,?a, ?p,?b, ?p,?c, ?p,?d)',
    premises: [
      'on_circle(?a,?o)', 'on_circle(?b,?o)',
      'on_circle(?c,?o)', 'on_circle(?d,?o)',
      'intersect(?p, ?ab, ?cd)',
    ],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_circle_chord_product',
  }),

  // ── 圆内接四边形（九上 24.1）──
  'plane_circle_cyclic_quad_supp|圆内接四边形对角互补': W('圆内接四边形对角互补', {
    en: 'cyclic_quadrilateral_opposite_angles_supplementary',
    up: ['cyclic_quadrilateral|圆内接四边形'],
    note: '圆内接四边形的对角互补。这是「圆 → 角」方向最有用的一条：题里给了圆内接四边形，就等于白送两组互补。',
    form: '四边形 ABCD 内接于圆 O  =>  ∠ABC 与 ∠ADC 互补',
    concludes: 'ang_supp2(?a,?b,?c, ?a,?d,?c)',
    premises: [
      'on_circle(?a,?o)', 'on_circle(?b,?o)',
      'on_circle(?c,?o)', 'on_circle(?d,?o)',
    ],
    for_calc: 'plane_circle_cyclic_quad_supp',
  }),

  'plane_circle_cyclic_quad_judge|对角互补的四边形内接于圆': W('对角互补的四边形内接于圆', {
    en: 'cyclic_quadrilateral_judgment',
    up: ['cyclic_quadrilateral|圆内接四边形'],
    note: '对角互补的四边形内接于圆。上一条的逆定理，用来判定四点共圆 —— 四点共圆是圆里证明角相等的一条捷径。',
    form: '∠ABC 与 ∠ADC 互补  =>  A、B、C、D 四点共圆',
    concludes: 'concyclic(?a,?b,?c,?d)',
    premises: ['ang_supp2(?a,?b,?c, ?a,?d,?c)'],
    for_calc: 'plane_circle_cyclic_quad_judge',
  }),

  'plane_circle_concyclic_inscribed|同侧等角四点共圆': W('同侧等角四点共圆', {
    en: 'concyclic_same_side_equal_angles',
    up: ['concyclic|四点共圆'],
    note: '若线段 AB 同侧的两个点 P、Q 满足 ∠APB = ∠AQB，则 A、B、P、Q 四点共圆。这是四点共圆最常用的判定，比对角互补更常出现在压轴题里。',
    form: '∠APB = ∠AQB，P、Q 在 AB 同侧  =>  A、B、P、Q 四点共圆',
    concludes: 'concyclic(?a,?b,?p,?q)',
    premises: ['ang_eq(?a,?p,?b, ?a,?q,?b)'],
    for_calc: 'plane_circle_concyclic_inscribed',
  }),

  'plane_circle_concyclic_ang_eq|四点共圆则同弧圆周角相等': W('四点共圆则同弧圆周角相等', {
    en: 'concyclic_implies_equal_inscribed_angles',
    up: ['concyclic|四点共圆'],
    note: 'A、B、P、Q 四点共圆，则 ∠APB = ∠AQB（对着同一段弧 AB）。这条把 concyclic 和 ang_eq 连起来，四点共圆判定出来的结论才有地方用。',
    form: 'A、B、P、Q 四点共圆  =>  ∠APB = ∠AQB',
    concludes: 'ang_eq(?a,?p,?b, ?a,?q,?b)',
    premises: ['concyclic(?a,?b,?p,?q)'],
    for_calc: 'plane_circle_concyclic_ang_eq',
  }),

  'plane_circle_tangent_length|切线长定理': W('切线长定理', {
    en: 'tangent_segments_from_external_point',
    up: ['tangent_line|切线'],
    note: '从圆外一点引圆的两条切线，它们的切线长相等。前提要表达「两条切线都从 P 出发」—— 用 intersect(P, PA, PB) 不行（那是同一点的两条线，不构成交点）。这里换一种写法：两条切线的线名都以 P 开头，由 build 保证 P 确实是这两条线的端点。',
    form: 'PA、PB 都是圆 O 的切线，切于 A、B  =>  PA = PB',
    concludes: 'sq(?p,?a, ?v)',
    premises: [
      'tangent_at(?pa, ?o, ?a)', 'tangent_at(?pb, ?o, ?b)',
      'sq(?p,?b, ?v)',
    ],
    build: { '?pa': 'line_of(?p,?a)', '?pb': 'line_of(?p,?b)' },
    for_calc: 'plane_circle_tangent_length',
  }),
};

let added = 0, skipped = 0;
for (const [k, v] of Object.entries(NEW)) {
  if (E[k]) { skipped++; continue; }
  E[k] = v; added++;
}
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 2));
console.log(`新增 ${added} 条，跳过 ${skipped} 条，总计 ${J.count} 条`);
