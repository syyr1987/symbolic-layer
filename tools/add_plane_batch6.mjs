/**
 * 第六批 —— 圆（九上）。
 *
 * 圆这一章和前面几章不一样：它需要一整套新谓词，因为「点在某圆上」「某条弦是直径」
 * 「某个角是圆周角」这些关系在点线面的语言里根本表达不出来。
 * 先把最小谓词集立起来，再往上写定理：
 *
 *   on_circle(P, O)          点 P 在圆 O 上
 *   diameter(A, B, O)        AB 是圆 O 的直径
 *   inscribed_ang(P, A, B, O) ∠APB 是圆 O 的圆周角（P、A、B 都在圆上）
 *   central_ang(A, B, O)     ∠AOB 是圆 O 的圆心角
 *   tangent_at(L, O, P)      直线 L 在点 P 处与圆 O 相切
 *
 * 垂径定理和切线长定理这次没写：
 *   前者要「弦与直径的交点」，后者要「两条切线从同一点引出」，
 *   都需要一个能给出交点的谓词（intersect），而现在的 meet 只说明相交、不给交点。
 *   硬写会写出推不动的空壳，不如留着。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  'plane_circle_inscribed_eq|同弧所对的圆周角相等': W('同弧所对的圆周角相等', {
    en: 'inscribed_angles_same_arc_equal',
    up: ['inscribed_angle|圆周角'],
    note: '同弧所对的圆周角相等。两个角的顶点 P、Q 都在圆上，都对着同一段弧 AB —— 这是圆里用得最多的一条，几乎所有角度相等的题最后都落到它身上。',
    form: '∠APB 与 ∠AQB 都是圆 O 的圆周角，对着同一段弧 AB  =>  ∠APB = ∠AQB',
    concludes: 'ang_eq(?a,?p,?b, ?a,?q,?b)',
    premises: ['inscribed_ang(?p,?a,?b,?o)', 'inscribed_ang(?q,?a,?b,?o)'],
    for_calc: 'plane_circle_inscribed_eq',
  }),

  'plane_circle_central_double|同弧所对圆心角是圆周角的两倍': W('同弧所对圆心角是圆周角的两倍', {
    en: 'central_angle_double_inscribed',
    up: ['central_angle|圆心角'],
    note: '同弧所对的圆心角等于圆周角的两倍。这是圆周角定理的本体，上面那条「圆周角相等」是它的推论。角度关系用 ang_double 表达 —— 我们没有角的数值，只能记「谁是谁的两倍」这个关系。',
    form: '∠AOB 是圆心角，∠APB 是对同弧的圆周角  =>  ∠AOB = 2∠APB',
    concludes: 'ang_double(?a,?o,?b, ?a,?p,?b)',
    premises: ['central_ang(?a,?b,?o)', 'inscribed_ang(?p,?a,?b,?o)'],
    for_calc: 'plane_circle_central_double',
  }),

  'plane_circle_diameter_right|直径所对的圆周角是直角': W('直径所对的圆周角是直角', {
    en: 'angle_in_semicircle_right',
    up: ['diameter|直径'],
    note: '半圆（或直径）所对的圆周角是直角。这是圆周角定理最常用的推论，也是把「圆」和「直角」连起来的唯一一条路 —— 题里见到直径，第一反应就该是找直角。',
    form: 'AB 是圆 O 的直径，∠APB 是圆周角  =>  ∠APB = 90°',
    concludes: 'ang_right(?a,?p,?b)',
    premises: ['diameter(?a,?b,?o)', 'inscribed_ang(?p,?a,?b,?o)'],
    for_calc: 'plane_circle_diameter_right',
  }),

  'plane_circle_right_diameter|90°的圆周角所对的弦是直径': W('90°的圆周角所对的弦是直径', {
    en: 'semicircle_converse_diameter',
    up: ['diameter|直径'],
    note: '90° 的圆周角所对的弦是直径。上一条的逆定理，用来从直角反推直径。',
    form: '∠APB = 90°，P、A、B 都在圆 O 上  =>  AB 是圆 O 的直径',
    concludes: 'diameter(?a,?b,?o)',
    premises: [
      'ang_right(?a,?p,?b)',
      'on_circle(?p,?o)', 'on_circle(?a,?o)', 'on_circle(?b,?o)',
    ],
    for_calc: 'plane_circle_right_diameter',
  }),

  'plane_circle_tangent_perp|切线垂直于过切点的半径': W('切线垂直于过切点的半径', {
    en: 'tangent_perpendicular_radius',
    up: ['tangent_line|切线'],
    note: '圆的切线垂直于经过切点的半径。这是切线的核心性质 —— 见到切线就作半径，见到半径就找垂直。',
    form: '直线 L 在 P 处与圆 O 相切  =>  L ⊥ OP',
    concludes: 'perp_ll(?l, ?op)',
    premises: ['tangent_at(?l, ?o, ?p)'],
    build: { '?op': 'line_of(?o,?p)' },
    for_calc: 'plane_circle_tangent_perp',
  }),

  'plane_circle_tangent_judge|过半径外端且垂直的直线是切线': W('过半径外端且垂直的直线是切线', {
    en: 'tangent_judgment_perpendicular_radius',
    up: ['tangent_line|切线'],
    note: '经过半径的外端并且垂直于这条半径的直线是圆的切线。判定的关键是「外端」—— 必须点在圆上，只说垂直不够。',
    form: 'P 在圆 O 上，L ⊥ OP  =>  L 在 P 处与圆 O 相切',
    concludes: 'tangent_at(?l, ?o, ?p)',
    premises: ['on_circle(?p,?o)', 'perp_ll(?l, ?op)'],
    build: { '?op': 'line_of(?o,?p)' },
    for_calc: 'plane_circle_tangent_judge',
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
