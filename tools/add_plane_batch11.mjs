/**
 * 第十一批 —— 把「正方形对角线垂直」改写成带前提的形式。
 *
 * 原法则 square_diag_perp 是零前提 + applies_to:'square'：
 *   零前提 ⇒ proveSolid 主动滤掉（理由是不能让推理层第一步就证完）；
 *   applies_to:'square' ⇒ 正方体场景下 shape 是 'cube'，压根不匹配。
 * 两道过滤叠加，等于这条法则在立体几何里从来没生效过。
 * 于是「AC ⊥ BD」在正方体里推不出，而它是「AC ⊥ 平面 BB1D1D」的必需前提
 *   —— 线面垂直判定要两条相交线都垂直于目标线。
 *
 * 改写成 square_quad(?p,?q,?r,?s) => 对角线垂直：
 *   前提是正方形这个身份，不是「啥都没有」——语义上也更对，
 *   对角线垂直是正方形的性质，得有正方形才能用。
 *   对角线由 build 从顶点算出来，4 种轮换里总有一种给出题面那两条。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const NEW = {
  'prop_square_diag_perp|正方形对角线互相垂直': {
    zh: '正方形对角线互相垂直',
    en: 'square_diagonals_perpendicular',
    up: ['square|正方形'],
    world: 'science:math',
    src: 'manual',
    guard: 'none',
    note: '正方形（也是菱形）的对角线互相垂直。前提必须是 square_quad —— 光写 perp_ll(AC, BD) 当零前提法则，在立体几何里用不上：立体场景的 shape 是 cube，applies_to 对不上，而且零前提法则会被 proveSolid 滤掉。',
    form: '四边形 PQRS 是正方形  =>  对角线 PR ⊥ QS',
    concludes: 'perp_ll(?ac, ?bd)',
    premises: ['square_quad(?p, ?q, ?r, ?s)'],
    build: { '?ac': 'line_of(?p, ?r)', '?bd': 'line_of(?q, ?s)' },
    for_calc: 'prop_square_diag_perp',
  },
};

let added = 0, skipped = 0;
for (const [k, v] of Object.entries(NEW)) {
  if (E[k]) { skipped++; continue; }
  E[k] = v; added++;
}
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 2));
console.log(`新增 ${added} 条，跳过 ${skipped} 条，总计 ${J.count} 条`);
