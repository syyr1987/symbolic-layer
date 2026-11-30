/**
 * 把「垂直于同一直线的两直线平行」从 `dim: 2` 改成显式前提「三条线共面」。
 *
 * 上一版的做法是给这条法则打 `dim: 2`，让立体层整条不加载。
 * 那是错的 —— 错在两点：
 *
 *   一、它在说「这条定理只属于平面」，可它其实在立体里也能用：
 *       正方体底面 ABCD 内，AB ⊥ BC、CD ⊥ BC，于是 AB ∥ CD，这就是它。
 *       打 dim: 2 等于把这条知识从立体层删掉，底面内能用的地方也用不上了。
 *
 *   二、`dim` 是**外挂标签**，不是义原。「在同一平面内」是这条定理的前提，
 *       前提就该写在 premises 里 —— 那是法则自己的话，不是调用方打的补丁。
 *
 * 所以改回前提。库里已经有 `in|线在面内` 这个谓词，事实层也已经在生成
 *   `in(AB, ABCD)` 这种事实（solid_prove.js 第 848 行），直接拿来用。
 *
 * 为什么是三条线都在同一个面，而不是只要 ab、cd 共面：
 *   正方体里 AB ⊥ AA1、AD ⊥ AA1，AB 和 AD 也共面（都在底面），
 *   但 AB ⊥ AD，不平行。
 *   原因是 AA1 不在底面内 —— 「垂直于同一直线」里的那条直线必须也在
 *   同一个平面里，否则它可能垂直于这个平面（AA1 就是），
 *   这时面内所有线都「垂直于它」，结论就无从谈起。
 *   所以 ?f 要同时是 ab、cd、ef 所在的平面。
 *
 * 前提顺序不能改：perp_ll 在前。
 *   perp_ll(?ab, ?ef) 有 24 条候选，一轮下来 ?ab ?ef 定死；
 *   第二个 perp_ll 因为 ?ef 已绑定，每条只剩一两个候选；
 *   后面三个 in 都是「检查已绑定的线在不在面里」。
 *   反过来先写 in：面 × 线 先铺开，第一轮就接近 BUILD_CAP。
 */

import fs from 'fs';

const P = new URL('./core/sememes.json', import.meta.url);
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const KEY = 'plane_perp_same_line_para|垂直于同一直线的两直线平行';
const e = E[KEY];
if (!e) throw new Error(`库里没有 ${KEY}`);

e.premises = [
  'perp_ll(?ab, ?ef)',
  'perp_ll(?cd, ?ef)',
  'in(?ab, ?f)',
  'in(?cd, ?f)',
  'in(?ef, ?f)',
];

e.note = [
  '在同一平面 f 内，垂直于同一条直线的两条直线平行。这是七下判定平行的第四条路，做题时比同位角更直接。',
  '',
  '「在同一平面内」不是修饰语，是前提 —— 三条直线都在同一个面里，缺一条就不成立：',
  '  正方体里 AB ⊥ AA1、AD ⊥ AA1，AB 和 AD 都在底面 ABCD 内，',
  '  但 AA1 不在底面内（AA1 ⊥ 底面）。',
  '  这时 AB 和 AD 是垂直的，不是平行。',
  '  所以 ef 也必须在这个面里 —— 它要是不在面里，很可能就是垂直于这个面，',
  '  那面内所有线都「垂直于它」，这条定理就成了废话。',
].join('\n');

e.form = 'AB ⊥ EF，CD ⊥ EF，AB/CD/EF ⊂ 平面 f  =>  AB ∥ CD';

if ('dim' in e) {
  delete e.dim;
  console.log('✓ 删掉 dim: 2');
}
console.log('✓ premises:', JSON.stringify(e.premises));

J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 1));
console.log(`义原写回：${J.count} 条`);
