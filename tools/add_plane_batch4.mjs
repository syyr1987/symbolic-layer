/**
 * 第四批 —— 三角形（七下/八上）+ 轴对称（八上）。
 *
 * 三角形部分补的是「边角不等关系」和「三线」：
 *   大边对大角、等边对等角、等腰三角形三线合一（已有 solid_ 版本，这里补平面版）、
 *   三角形中位线（已有）、三角形外角定理。
 *
 * 轴对称部分补的是垂直平分线和角平分线的性质与判定 ——
 *   这两条是八上证明题的半壁江山，没有它们，等腰三角形和全等的题都得绕远路。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  // ── 三角形边角关系 ──
  'plane_tri_exterior_ang|三角形外角等于不相邻两内角之和': W('三角形外角等于不相邻两内角之和', {
    en: 'exterior_angle_theorem',
    up: ['exterior_angle|外角'],
    note: '三角形的一个外角等于与它不相邻的两个内角之和。用三点共线表达「外角」：A、C、D 共线且 C 在中间，则 ∠BCD 是 △ABC 在 C 处的外角，它等于 ∠A + ∠B。这里结论写成「外角 = ∠A + ∠B」的两角相加，用 ang_add 表达，因为我们的 ang 只有三点的形式，不能直接做减法。',
    form: 'A、C、D 共线，△ABC  =>  ∠BCD = ∠A + ∠B',
    concludes: 'ang_add(?b,?c,?d, ?a,?b,?c, ?a,?c,?d)',
    premises: ['collinear(?a,?c,?d)', 'tri(?a,?b,?c)'],
    for_calc: 'plane_tri_exterior_ang',
  }),

  'plane_iso_tri_base_ang|等边对等角': W('等边对等角', {
    en: 'isosceles_triangle_base_angles_equal',
    up: ['isosceles_triangle|等腰三角形'],
    note: '等腰三角形的两个底角相等。前提用 sq 表达两腰相等（AB = AC），结论是底角相等 ∠B = ∠C。注意顶角是 A，底边是 BC。',
    form: 'AB = AC  =>  ∠ABC = ∠ACB',
    concludes: 'ang_eq(?a,?b,?c, ?a,?c,?b)',
    premises: ['sq(?a,?b, ?v1)', 'sq(?a,?c, ?v1)'],
    for_calc: 'plane_iso_tri_base_ang',
  }),

  'plane_iso_tri_converse|等角对等边': W('等角对等边', {
    en: 'isosceles_triangle_converse',
    up: ['isosceles_triangle|等腰三角形'],
    note: '有两个角相等的三角形是等腰三角形。这是「等边对等角」的逆定理，八上判定等腰三角形就用它。',
    form: '∠ABC = ∠ACB  =>  AB = AC',
    concludes: 'sq(?a,?b, ?v)',
    premises: ['ang_eq(?a,?b,?c, ?a,?c,?b)', 'sq(?a,?c, ?v)'],
    for_calc: 'plane_iso_tri_converse',
  }),

  'plane_iso_tri_three_in_one|等腰三角形三线合一': W('等腰三角形三线合一', {
    en: 'isosceles_triangle_three_lines',
    up: ['isosceles_triangle|等腰三角形'],
    note: '等腰三角形顶角的平分线、底边上的中线、底边上的高互相重合。这条只给「中线即高」这一半：M 是 BC 中点且 AB = AC，则 AM ⊥ BC。另外两半（平分线即高、高即中线）需要角平分线的谓词，等补了再写。',
    form: 'AB = AC，M 是 BC 中点  =>  AM ⊥ BC',
    concludes: 'perp_ll(?am, ?bc)',
    premises: ['sq(?a,?b, ?v1)', 'sq(?a,?c, ?v1)', 'midpoint(?m,?b,?c)'],
    build: { '?am': 'line_of(?a,?m)', '?bc': 'line_of(?b,?c)' },
    for_calc: 'plane_iso_tri_three_in_one',
  }),

  // ── 垂直平分线（八上轴对称）──
  'plane_perp_bisector_prop|线段垂直平分线上的点到两端距离相等': W('线段垂直平分线上的点到两端距离相等', {
    en: 'perpendicular_bisector_property',
    up: ['perpendicular_bisector|垂直平分线'],
    note: '线段垂直平分线上的任意一点，到线段两个端点的距离相等。用「P 在 AB 的垂直平分线上」这个谓词表达位置，比用「过中点且垂直」两条前提更贴近课本的写法。',
    form: 'P 在 AB 的垂直平分线上  =>  PA = PB',
    concludes: 'sq(?p,?a, ?v)',
    premises: ['perp_bisector(?p, ?ab)', 'sq(?p,?b, ?v)'],
    build: { '?ab': 'line_of(?a,?b)' },
    for_calc: 'plane_perp_bisector_prop',
  }),

  'plane_perp_bisector_judge|到两端距离相等的点在垂直平分线上': W('到两端距离相等的点在垂直平分线上', {
    en: 'perpendicular_bisector_converse',
    up: ['perpendicular_bisector|垂直平分线'],
    note: '到线段两个端点距离相等的点，在这条线段的垂直平分线上。这是垂直平分线的判定，做图题和证明题都用它定位。',
    form: 'PA = PB  =>  P 在 AB 的垂直平分线上',
    concludes: 'perp_bisector(?p, ?ab)',
    premises: ['sq(?p,?a, ?v)', 'sq(?p,?b, ?v)'],
    build: { '?ab': 'line_of(?a,?b)' },
    for_calc: 'plane_perp_bisector_judge',
  }),

  // ── 角平分线（八上轴对称）──
  'plane_ang_bisector_prop|角平分线上的点到两边距离相等': W('角平分线上的点到两边距离相等', {
    en: 'angle_bisector_property',
    up: ['angle_bisector|角平分线'],
    note: '角平分线上的点到角两边的距离相等。「距离」是垂线段的长，所以结论给的是「从 P 向两边作的垂线段相等」—— 这里用 sq 存垂线段的平方，前提里必须同时声明这两条垂线分别垂直于两条边，否则长度相等说明不了距离相等。',
    form: 'P 在 ∠AOB 的平分线上，PM ⊥ OA，PN ⊥ OB  =>  PM = PN',
    concludes: 'sq(?p,?m, ?v)',
    premises: [
      'ang_bisector(?p, ?a,?o,?b)',
      'perp_ll(?pm, ?oa)', 'perp_ll(?pn, ?ob)',
      'sq(?p,?n, ?v)',
    ],
    build: { '?pm': 'line_of(?p,?m)', '?pn': 'line_of(?p,?n)',
             '?oa': 'line_of(?o,?a)', '?ob': 'line_of(?o,?b)' },
    for_calc: 'plane_ang_bisector_prop',
  }),

  'plane_ang_bisector_judge|到两边距离相等的点在角平分线上': W('到两边距离相等的点在角平分线上', {
    en: 'angle_bisector_converse',
    up: ['angle_bisector|角平分线'],
    note: '到角的两边距离相等的点，在这个角的平分线上。',
    form: 'PM ⊥ OA，PN ⊥ OB，PM = PN  =>  P 在 ∠AOB 的平分线上',
    concludes: 'ang_bisector(?p, ?a,?o,?b)',
    premises: [
      'perp_ll(?pm, ?oa)', 'perp_ll(?pn, ?ob)',
      'sq(?p,?m, ?v)', 'sq(?p,?n, ?v)',
    ],
    build: { '?pm': 'line_of(?p,?m)', '?pn': 'line_of(?p,?n)',
             '?oa': 'line_of(?o,?a)', '?ob': 'line_of(?o,?b)' },
    for_calc: 'plane_ang_bisector_judge',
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
