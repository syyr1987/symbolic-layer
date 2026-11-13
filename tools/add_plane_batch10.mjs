/**
 * 第十批 —— 补一条概念包含，不是新定理。
 *
 * 为什么需要它：正方体六个面全是正方形，structureFacts 只生成 square_quad，
 * 一条 para_quad 都没有。而「对边平行」要从 para_quad 推（thm_para_quad_sides）。
 * 于是「AA1 ∥ BB1」这条正方体最基本的性质，得绕
 *   square_quad → rect_quad → para_quad → para_ll
 * 三步才能拿到 —— 而它本来是定义就有的东西。
 *
 * 已有 concept_rect_is_para（矩形是平行四边形）、concept_square_is_rect（正方形是矩形），
 * 缺的正是这条把正方形直接连到平行四边形的短路。
 * 补上之后链短一步，但语义没变：正方形本来就是平行四边形，这不是新知识。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const NEW = {
  'concept_square_is_para|正方形是平行四边形': {
    zh: '正方形是平行四边形',
    en: 'square_is_parallelogram',
    up: ['square|正方形'],
    world: 'science:math',
    src: 'manual',
    guard: 'none',
    note: '正方形是平行四边形。这条不是定理，是概念包含 —— 正方形定义里就写着「四边相等且四个角是直角」，对边自然平行。单独写出来是因为正方体的六个面全是正方形，一条 para_quad 都没有；不短路的话「AA1 ∥ BB1」要绕正方形→矩形→平行四边形三步。',
    form: '四边形 PQRS 是正方形  =>  四边形 PQRS 是平行四边形',
    concludes: 'para_quad(?p, ?q, ?r, ?s)',
    premises: ['square_quad(?p, ?q, ?r, ?s)'],
    for_calc: 'concept_square_is_para',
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
