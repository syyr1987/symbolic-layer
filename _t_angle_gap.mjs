/**
 * 义原层的缺口 —— 删掉代码里的解题步骤之后，还剩什么。
 *
 * 这个文件不测「能不能解」，测的是「解不出来，缺在哪」。
 *   上一版 `_t_angle_solve.mjs` 测的是「我的代码能反解」——
 *   那是把推导步骤提前写好，义原只贡献一个等式。
 *   用户一句话点破：这和作弊区别不大。
 *
 * 所以删掉那段代码，把缺口摆出来。这个文件是物证：
 *   义原知道「cos θ 等于两个向量的什么」，但不知道「已知 cos θ 怎么把未知量解出来」。
 */
import { lawOf } from './school_solid.js';
import { askSolid } from './school_solid.js';

let pass = 0, fail = 0;
const ok = (label, cond, extra) => {
  cond ? pass++ : fail++;
  console.log(`${cond ? '✓' : '✗'} ${label}${extra !== undefined ? `  ${extra}` : ''}`);
};

const Q = '在四棱锥P-ABCD中，底面ABCD是矩形，PD⊥底面ABCD，PD=DC=1，M为BC的中点，'
  + '二面角A-PM-B的正弦值为√70/14，求BC的长。';

console.log('═══ 一、义原知道什么 ═══');
const L = lawOf('solid_dihedral');
ok('solid_dihedral 有 calc', !!(L && L.calc), L && L.calc ? L.calc.slice(0, 46) + '...' : 'null');
ok('solid_dihedral 有 calc_eq', !!(L && L.calc_eq), L && L.calc_eq ? L.calc_eq.slice(0, 46) + '...' : 'null');
console.log('    它知道：cos θ = (u·v)/(|u||v|)，平方后是 (u·v)² − t²|u|²|v|² = 0');
console.log('    它不知道：已知 cos θ、u/v 里有未知量时，怎么把未知量解出来');

console.log('\n═══ 二、义原不知道什么 ═══');
const r = askSolid(Q);
const 拒 = !r.ok;
ok('这道题义原层答不出来', 拒, r.err || r.reason || 'ok');
console.log(`    ${(r.err || r.reason || '').slice(0, 90)}`);
console.log('    手算答案是 BC = √2。义原层给不出。');
console.log('    差别不在「它算错」，在「它不知道从等式走到答案的路」。');

console.log('\n═══ 三、缺的四样东西 ═══');
/* 这四样原来全在 school_solid.js 的反解段里，现在删了。
 *   删掉之后不是「坏了」，是「露出来了」—— 它们本来就不属于代码。
 */
const 缺口 = [
  ['投影 u = |e|²w − (w·e)e', '义原表里没有「在棱上取点、把向量沿棱的分量减掉」这条'],
  ['约掉公因子 (b²+2)', '法则里没有「提取公因子」—— 现在只有一个被删掉的 polyDivExact 循环'],
  ['换元降次 x = b²', '法则里没有「看到只有偶次就换元」'],
  ['二次求根', 'solveQuad 在 poly.js 里，是代码，不是义原'],
];
for (const [名, 说明] of 缺口) {
  console.log(`    · ${名}`);
  console.log(`      ${说明}`);
}
ok('四样缺口已列出（不是待修 bug，是架构缺件）', 缺口.length === 4);

console.log('\n═══ 四、结论 ═══');
console.log('    义原层现在是「名词 + 公式文本」。');
console.log('    能被查询、能被求值，不能被推理。');
console.log('    「可正可反」里的「正」接上了（calc 能算 cos），');
console.log('    「反」完全在代码里 —— 已删，现在反不了。');
console.log('    这不是退步。之前那个「能反解」是假的：义原只出题目，代码出全部步骤。');

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
