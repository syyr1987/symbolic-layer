/**
 * 第十二批 —— 正方形邻边垂直。
 *
 * 为什么不能靠 prop_rect_adjacent_perp 推：
 *   它的前提是 rect_quad，而 quadParas 对正方形只给 square_quad，rect_quad 是推出来的。
 *   allBindsBuild 绑定时是「先枚举前提、再算 build」，前提全自由时它只从事实库里找
 *   rect_quad —— 事实库一条都没有，绑定阶段就空手而归，根本轮不到 solve 去证
 *   rect_quad(A,B,C,D)。于是「BC ⊥ AB」这条正方形最基础的性质推不出，
 *   四棱锥那道 BC ⊥ 平面 PAB 就卡在这里。
 *
 * 和 prop_square_diag_perp 同一个处理：直接吃 square_quad 这个事实层真有的谓词。
 * 不是绕路，是让法则的前提落在「事实层确实给得出的东西」上。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const NEW = {
  'prop_square_adjacent_perp|正方形邻边互相垂直': {
    zh: '正方形邻边互相垂直',
    en: 'square_adjacent_sides_perpendicular',
    up: ['square|正方形', 'perpendicular|垂直'],
    world: 'science:math',
    src: 'manual',
    guard: 'none',
    note: '正方形的四个角都是直角，任意一组邻边互相垂直。和「矩形邻边垂直」是同一条性质，但前提必须是 square_quad —— 事实层对正方形只给 square_quad，rect_quad 得先推一步；而带 build 的法则在绑定阶段只认事实库，推不出来的前提绑不上。',
    form: '四边形 PQRS 是正方形  =>  PQ ⊥ QR',
    concludes: 'perp_ll(?pq, ?qr)',
    premises: ['square_quad(?p, ?q, ?r, ?s)'],
    build: { '?pq': 'line_of(?p, ?q)', '?qr': 'line_of(?q, ?r)' },
    for_calc: 'plane_square_adjacent_perp',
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
