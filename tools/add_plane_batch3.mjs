/**
 * 第三批 —— 相交线与平行线（七下）。
 *   这一章是初中几何的地基：后面三角形、四边形、相似全都要靠它。
 *   用到的三个新谓词：collinear（三点共线）、ang_supp2（两角互补）、
 *   以及用 build 把「∠ABC 的两边」算成线段名，才能说「这两条边平行」。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, up: [], world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  // ── 角的原始关系 ──
  'plane_vert_ang_eq|对顶角相等': W('对顶角相等', {
    en: 'vertical_angles_equal',
    up: ['vertical_angle|对顶角'],
    note: '两条直线相交，对顶角相等。用三点共线来表达「两条直线」——A、O、C 共线且 B、O、D 共线，O 是交点，那么 ∠AOB 和 ∠COD 就是对顶角。',
    form: 'A、O、C 共线，B、O、D 共线  =>  ∠AOB = ∠COD',
    concludes: 'ang_eq(?a,?o,?b, ?c,?o,?d)',
    premises: ['collinear(?a,?o,?c)', 'collinear(?b,?o,?d)'],
    for_calc: 'plane_vert_ang_eq',
  }),

  'plane_adj_supp|邻补角互补': W('邻补角互补', {
    en: 'adjacent_angles_supplementary',
    up: ['adjacent_angle|邻补角'],
    note: '两个角有一条公共边，另一边互为反向延长线，则两角互补（和为 180°）。',
    form: 'A、O、B 共线  =>  ∠AOC 与 ∠BOC 互补',
    concludes: 'ang_supp2(?a,?o,?c, ?b,?o,?c)',
    premises: ['collinear(?a,?o,?b)'],
    for_calc: 'plane_adj_supp',
  }),

  'plane_same_comp|同角的余角相等': W('同角的余角相等', {
    en: 'complements_of_same_angle_equal',
    up: ['complementary_angle|余角'],
    note: '两个角都是同一个角的余角，则这两个角相等。',
    form: '∠1 与 ∠3 互余，∠2 与 ∠3 互余  =>  ∠1 = ∠2',
    concludes: 'ang_eq(?a,?b,?c, ?d,?e,?f)',
    premises: [
      'ang_comp2(?a,?b,?c, ?g,?h,?i)',
      'ang_comp2(?d,?e,?f, ?g,?h,?i)',
    ],
    for_calc: 'plane_same_comp',
  }),

  'plane_same_supp|同角的补角相等': W('同角的补角相等', {
    en: 'supplements_of_same_angle_equal',
    up: ['supplementary_angle|补角'],
    note: '两个角都是同一个角的补角，则这两个角相等。',
    form: '∠1 与 ∠3 互补，∠2 与 ∠3 互补  =>  ∠1 = ∠2',
    concludes: 'ang_eq(?a,?b,?c, ?d,?e,?f)',
    premises: [
      'ang_supp2(?a,?b,?c, ?g,?h,?i)',
      'ang_supp2(?d,?e,?f, ?g,?h,?i)',
    ],
    for_calc: 'plane_same_supp',
  }),

  // ── 平行线的判定（角 → 平行）──
  'plane_para_corr_judge|同位角相等判定平行': W('同位角相等判定平行', {
    en: 'parallel_judgment_corresponding_angle',
    up: ['parallel_lines|平行线'],
    note: '两条直线被第三条直线所截，如果同位角相等，那么这两条直线平行。用 build 把「∠ABC 的边 AB」和「∠DEF 的边 DE」算成线段名，才能说它们平行 —— 角是三个点，平行是两条线，中间这一步必须显式算。',
    form: '∠ABC = ∠DEF，AB 与 DE 是同位边  =>  AB ∥ DE',
    concludes: 'para_ll(?ab, ?de)',
    premises: ['ang_eq(?a,?b,?c, ?d,?e,?f)'],
    build: { '?ab': 'line_of(?a,?b)', '?de': 'line_of(?d,?e)' },
    for_calc: 'plane_para_corr_judge',
  }),

  'plane_para_alt_judge|内错角相等判定平行': W('内错角相等判定平行', {
    en: 'parallel_judgment_alternate_angle',
    up: ['parallel_lines|平行线'],
    note: '两条直线被第三条直线所截，如果内错角相等，那么这两条直线平行。内错角共用一条截线：∠ABC 和 ∠BCD 共用 BC。',
    form: '∠ABC = ∠BCD  =>  AB ∥ CD',
    concludes: 'para_ll(?ab, ?cd)',
    premises: ['ang_eq(?a,?b,?c, ?b,?c,?d)'],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_para_alt_judge',
  }),

  'plane_para_ss_judge|同旁内角互补判定平行': W('同旁内角互补判定平行', {
    en: 'parallel_judgment_same_side_angle',
    up: ['parallel_lines|平行线'],
    note: '两条直线被第三条直线所截，如果同旁内角互补，那么这两条直线平行。',
    form: '∠ABC 与 ∠BCD 互补  =>  AB ∥ CD',
    concludes: 'para_ll(?ab, ?cd)',
    premises: ['ang_supp2(?a,?b,?c, ?b,?c,?d)'],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_para_ss_judge',
  }),

  // ── 平行线的性质（平行 → 角）──
  'plane_para_corr_prop|两直线平行同位角相等': W('两直线平行同位角相等', {
    en: 'parallel_property_corresponding_angle',
    up: ['parallel_lines|平行线'],
    note: '两条平行线被第三条直线所截，同位角相等。前提里必须同时给 AB∥DE 和 BC∥EF —— 只给一条的话，∠ABC 和 ∠DEF 可能只是碰巧相等，不构成同位角。',
    form: 'AB ∥ DE，BC ∥ EF  =>  ∠ABC = ∠DEF',
    concludes: 'ang_eq(?a,?b,?c, ?d,?e,?f)',
    premises: ['para_ll(?ab, ?de)', 'para_ll(?bc, ?ef)', 'ang(?a,?b,?c)', 'ang(?d,?e,?f)'],
    build: { '?ab': 'line_of(?a,?b)', '?de': 'line_of(?d,?e)',
             '?bc': 'line_of(?b,?c)', '?ef': 'line_of(?e,?f)' },
    for_calc: 'plane_para_corr_prop',
  }),

  'plane_para_alt_prop|两直线平行内错角相等': W('两直线平行内错角相等', {
    en: 'parallel_property_alternate_angle',
    up: ['parallel_lines|平行线'],
    note: '两条平行线被第三条直线所截，内错角相等。',
    form: 'AB ∥ CD  =>  ∠ABC = ∠BCD',
    concludes: 'ang_eq(?a,?b,?c, ?b,?c,?d)',
    premises: ['para_ll(?ab, ?cd)'],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_para_alt_prop',
  }),

  'plane_para_ss_prop|两直线平行同旁内角互补': W('两直线平行同旁内角互补', {
    en: 'parallel_property_same_side_angle',
    up: ['parallel_lines|平行线'],
    note: '两条平行线被第三条直线所截，同旁内角互补。',
    form: 'AB ∥ CD  =>  ∠ABC 与 ∠BCD 互补',
    concludes: 'ang_supp2(?a,?b,?c, ?b,?c,?d)',
    premises: ['para_ll(?ab, ?cd)'],
    build: { '?ab': 'line_of(?a,?b)', '?cd': 'line_of(?c,?d)' },
    for_calc: 'plane_para_ss_prop',
  }),

  'plane_perp_same_line_para|垂直于同一直线的两直线平行': W('垂直于同一直线的两直线平行', {
    en: 'two_lines_perpendicular_to_same_line_parallel',
    up: ['parallel_lines|平行线'],
    note: '在同一平面内，垂直于同一条直线的两条直线平行。这是七下判定平行的第四条路，做题时比同位角更直接。',
    form: 'AB ⊥ EF，CD ⊥ EF  =>  AB ∥ CD',
    concludes: 'para_ll(?ab, ?cd)',
    premises: ['perp_ll(?ab, ?ef)', 'perp_ll(?cd, ?ef)'],
    for_calc: 'plane_perp_same_line_para',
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
