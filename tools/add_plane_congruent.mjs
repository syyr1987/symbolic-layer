#!/usr/bin/env node
/**
 * 按课本补平面几何法则 —— 第一批：全等三角形。
 *
 * 为什么用 plane_ 前缀：
 *   closure.js 只加载 solid_ 前缀的法则做正向闭包。全等判定有 6 个点变量，
 *   正向枚举是组合爆炸；而且它的用途是「证某个具体结论」时的反向拆解，
 *   不是「枚举所有可能」。放 plane_ 前缀，闭包不碰，prove 按需加载。
 *
 * 为什么用 sq 不用长度：
 *   a²+b²=c² 在平方层面是整数加法。换成边长就是 √2 这种无理数串，
 *   闭包是字符串集合、unify 是精确匹配，两处各算一次浮点就可能差最后一位。
 *
 * 用法：node tools/add_plane_congruent.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const P = path.join(ROOT, 'core/sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

/** 全等三角形第一批 —— 边边边判定 + 两条性质。 */
const NEW = {
  'plane_congruent_sss|边边边判定全等': {
    zh: '边边边判定全等',
    en: 'congruent_triangle_sss',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '三边对应相等的两个三角形全等。用 sq 而不是长度：长度可能是无理数，闭包是字符串集合、unify 是精确匹配，浮点差最后一位就推不出；平方在整数域上精确。8 个前提超过 forwardOnce 的 7 条上限，所以它不进正向闭包 —— 这正合适，全等判定是反向拆解用的，不是枚举用的。',
    form: 'PQ=ST, QR=TU, RP=US  =>  △PQR ≌ △STU',
    concludes: 'congruent_tri(?p,?q,?r, ?s,?t,?u)',
    premises: [
      'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1)',
      'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2)',
      'sq(?r,?p, ?v3)', 'sq(?u,?s, ?v3)',
    ],
    for_calc: 'plane_congruent_sss',
    guard: 'none',
  },

  'plane_congruent_prop_side|全等三角形对应边相等': {
    zh: '全等三角形对应边相等',
    en: 'congruent_triangle_property_side_equal',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '全等三角形的性质：对应边相等。写成 sq 形式跟判定定理对齐。反向链里这条是「已知全等，求边长关系」的出口。',
    form: '△PQR ≌ △STU, ST 的平方是 v  =>  PQ 的平方是 v',
    concludes: 'sq(?p,?q, ?v)',
    premises: ['congruent_tri(?p,?q,?r, ?s,?t,?u)', 'sq(?s,?t, ?v)'],
    for_calc: 'plane_congruent_prop_side',
    guard: 'none',
  },

  'plane_congruent_prop_angle|全等三角形对应角相等': {
    zh: '全等三角形对应角相等',
    en: 'congruent_triangle_property_angle_equal',
    up: ['congruent_triangle|全等三角形'],
    world: 'science:math',
    src: 'manual',
    note: '全等三角形的性质：对应角相等。角度不是数值，只能靠 ang_eq 这个关系谓词传递 —— 三个点写全，因为我们的 ang 是三点的，不能把「角」当对象引用。',
    form: '△PQR ≌ △STU  =>  ∠QPR = ∠TSU',
    concludes: 'ang_eq(?q,?p,?r, ?t,?s,?u)',
    premises: ['congruent_tri(?p,?q,?r, ?s,?t,?u)'],
    for_calc: 'plane_congruent_prop_angle',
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
