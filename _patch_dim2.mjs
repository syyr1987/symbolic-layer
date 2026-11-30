/**
 * 给「垂直于同一直线的两直线平行」标上 dim: 2。
 *
 * 为什么需要这个标记：
 *   这条定理是平面几何的（note 里自己写着「在同一平面内」），
 *   但它的 about 指向 `para_ll|平行` —— base 谓词，
 *   于是 lawsFrom 的 about 路径把它当通用知识拉进了立体层。
 *
 *   立体层里它就错得很直接：
 *     正方体里 AB ⊥ AA1、AD ⊥ AA1，按这条推 AB ∥ AD —— 实际它们互相垂直。
 *
 *   更糟的是它的前提全是 perp_ll，而立体层 perp_ll 满地都是，
 *   一放进来不是推出一两条，是把整层污染掉。
 *
 *   实测：cube 闭包多出 1342 条错结论，
 *   连 perp_ll(AB, AC)、para_ll(AB, BC) 这种一眼假的都在里面。
 *
 * 为什么不加 applies_to：
 *   applies_to 是按图形名筛的（cube / cuboid / pyramid…），
 *   这条定理不属于任何一个立体图形，写什么都挡不住 ——
 *   写 cube 挡不住 cuboid，写 cuboid 挡不住 cube。
 *   它缺的不是「适用图形」，是「适用维度」。
 *
 * 为什么只标这一条，不把所有平面定理都标：
 *   其他平面定理的前提是 ang_eq / ang_supp2 / diameter / on_circle /
 *   tangent_at / ang_bisector —— 立体层没有这些事实，压根不触发。
 *   只有这一条的前提（perp_ll）立体层大量持有。
 *   机制先建好，以后遇到同类直接标，不用回来改代码。
 *
 * 顺带一句：三角形面积、余弦定理、海伦公式、sq → len 这几条
 * 没有标 dim，因为它们**在空间里也成立** —— 立体层的三角形照样能算面积。
 * dim 标的是「只在平面成立」，不是「来源是平面」。
 */

import fs from 'fs';

const P = new URL('./core/sememes.json', import.meta.url);
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const KEY = 'plane_perp_same_line_para|垂直于同一直线的两直线平行';
const e = E[KEY];
if (!e) throw new Error(`库里没有 ${KEY}`);

if (e.dim === 2) {
  console.log('· 已是 dim: 2');
} else {
  e.dim = 2;
  console.log(`✓ ${KEY} 加 dim: 2`);
  console.log('  about:', e.about, '| for_calc:', e.for_calc);
}

J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1));
console.log(`义原写回：${J.count} 条`);
