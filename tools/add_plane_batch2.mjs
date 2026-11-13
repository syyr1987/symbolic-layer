/**
 * 第二批平面几何法则 —— 全等判定补齐 + 相似三角形。
 *   课本八上「全等三角形」和九下「相似」两块，按判定定理一条一条对着写。
 *   判定与性质分开命名（_sss/_sas/_asa/_aas/_hl vs _prop_*），
 *   跟 Hilbert-Geo 的做法一致 —— 合在一起反向链就不知道该走哪条路。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const NEW = {
  // ── 全等判定 ──
  'plane_congruent_sas|边角边判定全等': {
    zh: '边角边判定全等',
    en: 'congruent_triangle_sas',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '两边及其夹角对应相等的两个三角形全等。夹角用 ang_eq 写，顶点是中间那个字母 —— ∠PQR 的顶点是 Q。写成 sq 共享变量 ?v1/?v2 来表达等长，跟 SSS 一致。',
    form: 'PQ=ST, ∠PQR=∠STU, QR=TU  =>  △PQR ≌ △STU',
    concludes: 'congruent_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
      'ang_eq(?p,?q,?r, ?s,?t,?u)',
      'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2)',
    ],
    for_calc: 'plane_congruent_sas',
    guard: 'none',
  },

  'plane_congruent_asa|角边角判定全等': {
    zh: '角边角判定全等',
    en: 'congruent_triangle_asa',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '两角及其夹边对应相等的两个三角形全等。两个角分别写在夹边两端：∠PQR（顶点 Q）和 ∠QRP（顶点 R），夹边 QR。',
    form: '∠PQR=∠STU, QR=TU, ∠QRP=∠TUS  =>  △PQR ≌ △STU',
    concludes: 'congruent_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'ang_eq(?p,?q,?r, ?s,?t,?u)',
      'sq(?q,?r, ?v1)', 'sq(?t,?u, ?v1)',
      'ang_eq(?q,?r,?p, ?t,?u,?s)',
    ],
    for_calc: 'plane_congruent_asa',
    guard: 'none',
  },

  'plane_congruent_aas|角角边判定全等': {
    zh: '角角边判定全等',
    en: 'congruent_triangle_aas',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '两角及其中一角的对边对应相等的两个三角形全等。和 ASA 的区别只在最后一条：等的是 PQ 这条非夹边，不是 QR。',
    form: '∠PQR=∠STU, ∠QRP=∠TUS, PQ=ST  =>  △PQR ≌ △STU',
    concludes: 'congruent_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'ang_eq(?p,?q,?r, ?s,?t,?u)',
      'ang_eq(?q,?r,?p, ?t,?u,?s)',
      'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
    ],
    for_calc: 'plane_congruent_aas',
    guard: 'none',
  },

  'plane_congruent_hl|斜边直角边判定全等': {
    zh: '斜边直角边判定全等',
    en: 'congruent_triangle_hl',
    up: ['congruent_triangle|全等三角形', 'right_triangle|直角三角形'],
    world: 'science:math',
    src: 'manual',
    note: '两个直角三角形斜边和一条直角边对应相等，则全等。只在直角三角形之间成立，所以前提里必须有两条 ang_right —— 少了这个限制，一般三角形里斜边直角边相等推不出全等。直角顶点是 Q 和 T，斜边是 PR 和 SU。',
    form: '∠PQR=∠STU=90°, PQ=ST, PR=SU  =>  △PQR ≌ △STU',
    concludes: 'congruent_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'ang_right(?p,?q,?r)', 'ang_right(?s,?t,?u)',
      'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
      'sq(?p,?r, ?v2)', 'sq(?s,?u, ?v2)',
    ],
    for_calc: 'plane_congruent_hl',
    guard: 'none',
  },

  // ── 相似判定 ──
  'plane_similar_aa|两角相等判定相似': {
    zh: '两角相等判定相似',
    en: 'similar_triangle_aa',
    up: ['similar_triangle|相似三角形'],
    world: 'science:math',
    src: 'manual',
    note: '两个角对应相等的两个三角形相似。只需两个角 —— 第三个角由内角和自动相等，不用再给。这是相似判定里最常用的一条。',
    form: '∠PQR=∠STU, ∠QRP=∠TUS  =>  △PQR ∽ △STU',
    concludes: 'similar_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'ang_eq(?p,?q,?r, ?s,?t,?u)',
      'ang_eq(?q,?r,?p, ?t,?u,?s)',
    ],
    for_calc: 'plane_similar_aa',
    guard: 'none',
  },

  // ── 相似性质：对应角相等（三个角各一条）──
  //   拆成三条而不是一条带变量的，是因为结论只能写一个。
  //   反向链要证哪个角，就调哪一条，三条各自独立。
  'plane_similar_prop_angle_q|相似三角形对应角相等（顶点Q）': {
    zh: '相似三角形对应角相等（顶点Q）',
    en: 'similar_triangle_property_angle_q',
    up: ['similar_triangle|相似三角形'],
    world: 'science:math',
    src: 'manual',
    note: '相似三角形的对应角相等。这条给的是顶点 Q 处的角（∠PQR = ∠STU）。',
    form: '△PQR ∽ △STU  =>  ∠PQR = ∠STU',
    concludes: 'ang_eq(?p,?q,?r, ?s,?t,?u)',
    premises: ['similar_tri(?p,?q,?r, ?s,?t,?u)'],
    for_calc: 'plane_similar_prop_angle_q',
    guard: 'none',
  },

  'plane_similar_prop_angle_r|相似三角形对应角相等（顶点R）': {
    zh: '相似三角形对应角相等（顶点R）',
    en: 'similar_triangle_property_angle_r',
    up: ['similar_triangle|相似三角形'],
    world: 'science:math',
    src: 'manual',
    note: '相似三角形的对应角相等。这条给的是顶点 R 处的角（∠QRP = ∠TUS）。',
    form: '△PQR ∽ △STU  =>  ∠QRP = ∠TUS',
    concludes: 'ang_eq(?q,?r,?p, ?t,?u,?s)',
    premises: ['similar_tri(?p,?q,?r, ?s,?t,?u)'],
    for_calc: 'plane_similar_prop_angle_r',
    guard: 'none',
  },

  'plane_similar_prop_angle_p|相似三角形对应角相等（顶点P）': {
    zh: '相似三角形对应角相等（顶点P）',
    en: 'similar_triangle_property_angle_p',
    up: ['similar_triangle|相似三角形'],
    world: 'science:math',
    src: 'manual',
    note: '相似三角形的对应角相等。这条给的是顶点 P 处的角（∠RPQ = ∠UST）。',
    form: '△PQR ∽ △STU  =>  ∠RPQ = ∠UST',
    concludes: 'ang_eq(?r,?p,?q, ?u,?s,?t)',
    premises: ['similar_tri(?p,?q,?r, ?s,?t,?u)'],
    for_calc: 'plane_similar_prop_angle_p',
    guard: 'none',
  },
};

let added = 0, skipped = 0;
for (const [k, v] of Object.entries(NEW)) {
  if (E[k]) { skipped++; continue; }
  E[k] = v;
  added++;
}
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 2));
console.log(`新增 ${added} 条，跳过 ${skipped} 条，总计 ${J.count} 条`);
