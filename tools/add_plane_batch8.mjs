/**
 * 第八批 —— 圆心角、弧、弦的关系（九上 24.1 定理）。
 *
 * 课本原话：「在同圆或等圆中，相等的圆心角所对的弧相等，所对的弦也相等。」
 * 这一整族四条是同一个定理的四个方向，课本合在一起讲，因为它们互为逆命题。
 *
 * 要写它们必须先有「弧相等」这个谓词 —— 点和线都表达不了弧：
 *
 *   arc_eq(A, B, C, D, O)   圆 O 中弧 AB = 弧 CD
 *
 * 为什么把圆心 O 也塞进参数里：同圆和等圆是两回事。
 *   「同圆中等圆心角对等弧」和「等圆中等圆心角对等弧」结论一样但前提不同，
 *   把 O 写进谓词，两段弧是不是同一个圆的就一目了然，不用另立一个 same_circle。
 *
 * 点与圆的位置关系（点在圆内/圆上/圆外）这一条没写：
 *   它要比较「圆心到点的距离」和半径，而我们的度量层只有平方、没有开方，
 *   也没有「半径」这个量。硬写只能得到一个推不动的空壳。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  'plane_circle_arc_eq_central|同圆中等圆心角对等弧': W('同圆中等圆心角对等弧', {
    en: 'equal_central_angles_equal_arcs',
    up: ['central_angle|圆心角'],
    note: '同圆中，相等的圆心角所对的弧相等。这一族四条里最本源的一条 —— 后面三条都是它换了个已知条件。',
    form: '∠AOB = ∠COD（同圆 O）  =>  弧 AB = 弧 CD',
    concludes: 'arc_eq(?a,?b, ?c,?d, ?o)',
    premises: [
      'central_ang(?a,?b,?o)', 'central_ang(?c,?d,?o)',
      'ang_eq(?a,?o,?b, ?c,?o,?d)',
    ],
    for_calc: 'plane_circle_arc_eq_central',
  }),

  'plane_circle_chord_eq_arc|同圆中等弧对等弦': W('同圆中等弧对等弦', {
    en: 'equal_arcs_equal_chords',
    up: ['chord|弦'],
    note: '同圆中，相等的弧所对的弦相等。从「弧」跨到「弦」的桥 —— 弧没法算长度，弦可以，所以这条是弧的结论真正能用的地方。',
    form: '弧 AB = 弧 CD（同圆 O）  =>  AB = CD',
    concludes: 'sq(?a,?b, ?v)',
    premises: ['arc_eq(?a,?b, ?c,?d, ?o)', 'sq(?c,?d, ?v)'],
    for_calc: 'plane_circle_chord_eq_arc',
  }),

  'plane_circle_arc_eq_chord|同圆中等弦对等弧': W('同圆中等弦对等弧', {
    en: 'equal_chords_equal_arcs',
    up: ['chord|弦'],
    note: '同圆中，相等的弦所对的弧相等。上一条的逆命题，从弦推回弧。',
    form: 'AB = CD（同圆 O）  =>  弧 AB = 弧 CD',
    concludes: 'arc_eq(?a,?b, ?c,?d, ?o)',
    premises: [
      'sq(?a,?b, ?v)', 'sq(?c,?d, ?v)',
      'on_circle(?a,?o)', 'on_circle(?b,?o)',
      'on_circle(?c,?o)', 'on_circle(?d,?o)',
    ],
    for_calc: 'plane_circle_arc_eq_chord',
  }),

  'plane_circle_central_eq_arc|同圆中等弧对等圆心角': W('同圆中等弧对等圆心角', {
    en: 'equal_arcs_equal_central_angles',
    up: ['central_angle|圆心角'],
    note: '同圆中，相等的弧所对的圆心角相等。这一族四条闭环的最后一环 —— 圆心角、弧、弦三者任意一个相等，另外两个就相等。',
    form: '弧 AB = 弧 CD（同圆 O）  =>  ∠AOB = ∠COD',
    concludes: 'ang_eq(?a,?o,?b, ?c,?o,?d)',
    premises: ['arc_eq(?a,?b, ?c,?d, ?o)', 'central_ang(?a,?b,?o)', 'central_ang(?c,?d,?o)'],
    for_calc: 'plane_circle_central_eq_arc',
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
