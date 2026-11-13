/**
 * 第五批 —— 平行四边形（八下）。
 *   已有的是概念链（矩形/菱形/正方形是平行四边形）和几条性质，
 *   缺的是「判定」这一半：课本里判定有五条，我们一条都没有。
 *   判定比性质更要紧 —— 做题时先要能认出「这是个平行四边形」。
 *
 * 没写「对角线互相平分」的判定和性质：那条需要一个「两线交于点 O」的谓词，
 * 而现在的 meet 只表达「两条线相交」，不给出交点是谁。等 intersect 谓词补上再来。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  // ── 性质 ──
  'plane_para_quad_opp_sides_eq|平行四边形对边相等': W('平行四边形对边相等', {
    en: 'parallelogram_opposite_sides_equal',
    up: ['parallelogram|平行四边形'],
    note: '平行四边形的两组对边分别相等。已有 thm_para_quad_sides 给的是「对边平行」，这条给「对边相等」，两条合起来才是完整的定义性质。',
    form: '四边形 PQRS 是平行四边形  =>  PQ = SR',
    concludes: 'sq(?p,?q, ?v)',
    premises: ['para_quad(?p,?q,?r,?s)', 'sq(?r,?s, ?v)'],
    for_calc: 'plane_para_quad_opp_sides_eq',
  }),

  'plane_para_quad_opp_ang_eq|平行四边形对角相等': W('平行四边形对角相等', {
    en: 'parallelogram_opposite_angles_equal',
    up: ['parallelogram|平行四边形'],
    note: '平行四边形的两组对角分别相等。顶点 P 处的角（∠PQR）等于顶点 R 处的角（∠RSP）。',
    form: '四边形 PQRS 是平行四边形  =>  ∠PQR = ∠RSP',
    concludes: 'ang_eq(?p,?q,?r, ?r,?s,?p)',
    premises: ['para_quad(?p,?q,?r,?s)'],
    for_calc: 'plane_para_quad_opp_ang_eq',
  }),

  'plane_rect_diag_eq|矩形对角线相等': W('矩形对角线相等', {
    en: 'rectangle_diagonals_equal',
    up: ['rectangle|矩形'],
    note: '矩形的两条对角线相等。这是矩形区别于一般平行四边形的核心性质，也是「矩形」判定里最常用的一条。',
    form: '四边形 PQRS 是矩形  =>  PR = QS',
    concludes: 'sq(?p,?r, ?v)',
    premises: ['rect_quad(?p,?q,?r,?s)', 'sq(?q,?s, ?v)'],
    for_calc: 'plane_rect_diag_eq',
  }),

  'plane_rhombus_sides_eq|菱形四条边相等': W('菱形四条边相等', {
    en: 'rhombus_all_sides_equal',
    up: ['rhombus|菱形'],
    note: '菱形的四条边都相等。已有 prop_rhombus_diag_perp 给的是对角线垂直，这条给边相等。',
    form: '四边形 PQRS 是菱形  =>  PQ = QR',
    concludes: 'sq(?p,?q, ?v)',
    premises: ['rhombus_quad(?p,?q,?r,?s)', 'sq(?q,?r, ?v)'],
    for_calc: 'plane_rhombus_sides_eq',
  }),

  // ── 判定 ──
  'plane_para_quad_judge_sides_eq|两组对边分别相等判定平行四边形': W('两组对边分别相等判定平行四边形', {
    en: 'parallelogram_judgment_two_pairs_sides_equal',
    up: ['parallelogram|平行四边形'],
    note: '两组对边分别相等的四边形是平行四边形。注意必须是「两组」—— 只有一组对边相等说明不了什么（等腰梯形就是反例）。',
    form: 'PQ = SR，QR = SP  =>  四边形 PQRS 是平行四边形',
    concludes: 'para_quad(?p,?q,?r,?s)',
    premises: [
      'sq(?p,?q, ?v1)', 'sq(?r,?s, ?v1)',
      'sq(?q,?r, ?v2)', 'sq(?s,?p, ?v2)',
    ],
    for_calc: 'plane_para_quad_judge_sides_eq',
  }),

  'plane_para_quad_judge_one_side|一组对边平行且相等判定平行四边形': W('一组对边平行且相等判定平行四边形', {
    en: 'parallelogram_judgment_one_pair_parallel_equal',
    up: ['parallelogram|平行四边形'],
    note: '一组对边平行且相等的四边形是平行四边形。这条判定最好用 —— 平行和相等各给一半，合起来就够，不用管另一组对边。',
    form: 'PQ ∥ SR，PQ = SR  =>  四边形 PQRS 是平行四边形',
    concludes: 'para_quad(?p,?q,?r,?s)',
    premises: ['para_ll(?pq, ?rs)', 'sq(?p,?q, ?v)', 'sq(?r,?s, ?v)'],
    build: { '?pq': 'line_of(?p,?q)', '?rs': 'line_of(?r,?s)' },
    for_calc: 'plane_para_quad_judge_one_side',
  }),

  'plane_para_quad_judge_opp_ang|两组对角分别相等判定平行四边形': W('两组对角分别相等判定平行四边形', {
    en: 'parallelogram_judgment_two_pairs_angles_equal',
    up: ['parallelogram|平行四边形'],
    note: '两组对角分别相等的四边形是平行四边形。',
    form: '∠PQR = ∠RSP，∠QRS = ∠SPQ  =>  四边形 PQRS 是平行四边形',
    concludes: 'para_quad(?p,?q,?r,?s)',
    premises: [
      'ang_eq(?p,?q,?r, ?r,?s,?p)',
      'ang_eq(?q,?r,?s, ?s,?p,?q)',
    ],
    for_calc: 'plane_para_quad_judge_opp_ang',
  }),

  'plane_rect_judge_diag_eq|对角线相等的平行四边形是矩形': W('对角线相等的平行四边形是矩形', {
    en: 'rectangle_judgment_diagonals_equal',
    up: ['rectangle|矩形'],
    note: '对角线相等的平行四边形是矩形。前提里必须先有「平行四边形」—— 一般四边形对角线相等（等腰梯形）不是矩形。',
    form: '四边形 PQRS 是平行四边形，PR = QS  =>  四边形 PQRS 是矩形',
    concludes: 'rect_quad(?p,?q,?r,?s)',
    premises: ['para_quad(?p,?q,?r,?s)', 'sq(?p,?r, ?v)', 'sq(?q,?s, ?v)'],
    for_calc: 'plane_rect_judge_diag_eq',
  }),

  'plane_rhombus_judge_sides_eq|四条边相等的四边形是菱形': W('四条边相等的四边形是菱形', {
    en: 'rhombus_judgment_all_sides_equal',
    up: ['rhombus|菱形'],
    note: '四条边都相等的四边形是菱形。',
    form: 'PQ = QR = RS = SP  =>  四边形 PQRS 是菱形',
    concludes: 'rhombus_quad(?p,?q,?r,?s)',
    premises: [
      'sq(?p,?q, ?v1)', 'sq(?q,?r, ?v1)',
      'sq(?r,?s, ?v1)', 'sq(?s,?p, ?v1)',
    ],
    for_calc: 'plane_rhombus_judge_sides_eq',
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
