/**
 * 重写引擎 —— 义原的 form 能不能自己解方程。
 *
 * 这个测试要回答的不是「引擎好不好用」，是「解题知识在哪」。
 *   判据：把某条 form 从表里剔掉，同一道题就解不出来。
 *   剔掉还照样解，说明知识在代码里，form 只是装饰。
 *
 * 两类 form，两套判据：
 *   重写类（eq_*）——解出未知量。剔掉 eq_quadratic，二次方程就解不动。
 *   规范类（alg_*）——只换写法，不解方程。剔掉 alg_rat_sub，减法题就解不动。
 *
 * 这个文件里没有一个方程是代码解出来的 —— 全是 rewrite.js 拿 form 一条条改出来的。
 */
import { loadRules, solve } from './rewrite.js';

const R = loadRules('./core/sememes.json');
const 全部 = [...R.重写, ...R.规范];
let pass = 0, fail = 0;
const ok = (n, c, x = '') => { if (c) { pass++; console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}  ${x}`); } };
const 近似 = (a, b) => Math.abs(a - b) < 1e-6;

console.log(`\n═══ 一、从义原表读到的规则 ═══`);
ok(`读到 ${全部.length} 条（重写 ${R.重写.length} + 规范 ${R.规范.length}）`, 全部.length >= 25);
ok('每条都带 guard', 全部.every(r => r.guard));
const 有守卫 = 全部.filter(r => r.guard !== 'none');
console.log(`     带条件的 ${有守卫.length} 条: ` + 有守卫.map(r => `${r.id}(${r.guard})`).join(' '));
console.log(`     规范类: ` + R.规范.map(r => r.id).join('  '));

console.log('\n═══ 二、解方程（规则来自 form，代码里没有解题步骤）═══');
const 题 = [
  // 基础移项
  ['2*x + 3 = 7',        [2],      '移项 + 除系数'],
  ['3*x - 5 = 7',        [4],      '减法靠 alg_rat_sub 转成加法'],
  ['5*x + 1 = 16',       [3],      '两步'],
  // 换写法
  ['3 + 2*x = 7',        [2],      '加法交换律把未知换到左边'],
  ['7 = 2*x + 3',        [2],      '未知在右边'],
  ['7 = 3 + 2*x',        [2],      '未知在右边，且加在被加数后'],
  ['x/2 = 3',            [6],      '除法靠 alg_rat_div 转成乘倒数'],
  ['x/3 = 2',            [6],      '同上'],
  ['2/x = 4',            [0.5],    '未知在分母'],
  // 同类项
  ['2*x + 3*x = 10',     [2],      '同类项合并：alg_factor'],
  ['2*x - x = 6',        [6],      '减法 + 同类项合并'],
  ['5*x - 2*x + 1 = 10', [3],      '合并后再移项'],
  // 括号
  ['2*(x + 1) = 6',      [2],      '去括号后移项'],
  ['3*(x + 2) = 12',     [2],      '同上'],
  ['2*(x + 1) + 3 = 9',  [2],      '括号 + 移项'],
  // 两边都有未知
  ['2*x + 3 = x + 3',    [0],      '移项后两边归一（eq_both_sides）'],
  ['x + 3 = 2*x',        [3],      '未知在两边'],
  ['2*x + 1 = x + 4',    [3],      '未知在两边'],
  ['4*x + 5 = 2*x + 13', [4],      '未知在两边，系数不同'],
  ['3*x - 2 = x + 6',    [4],      '未知在两边，带减号'],
  // 幂与超越
  ['x^2 = 4',            [2, -2],  '偶次幂两个根'],
  ['x^3 = 8',            [2],      '奇次幂一个根（guard n_odd 拦住负根）'],
  ['x^4 = 16',           [2, -2],  '四次幂'],
  ['x^2 + 1 = 5',        [2, -2],  '先移项再开方'],
  ['x^2 - 3*x + 2 = 0',  [2, 1],   '二次方程，一步'],
  ['2^x = 8',            [3],      '指数方程'],
  ['sqrt(x) = 3',        [9],      '无理方程'],
  ['ln(x) = 1',          [Math.E], '对数方程'],
];
for (const [式, 期望, 说明] of 题) {
  const r = solve(式, R, { maxStep: 20 });
  const 对 = r.ok && 期望.every(e => r.值集.some(v => 近似(v, e)));
  ok(`${式}  →  [${r.ok ? r.值集.map(v => Math.round(v * 1e6) / 1e6).join(', ') : '解不动'}]   （${说明}）`, 对,
     r.ok ? `期望 [${期望.join(', ')}]` : r.停在);
  if (r.ok) console.log(`     ${r.轨迹.map(t => t.规则).join(' → ')}`);
}

console.log('\n═══ 三、判据一：剔掉重写 form，同一道题还解得完整吗 ═══');
const 判据重写 = [
  ['eq_move_add',   '2*x + 3 = 7',       [2]],
  ['eq_div_coef',   '2*x + 3 = 7',       [2]],
  ['eq_quadratic',  'x^2 - 3*x + 2 = 0', [2, 1]],
  ['eq_power_even', 'x^2 = 4',           [2, -2]],
  ['eq_both_sides', '2*x + 3 = x + 3',   [0]],
];
for (const [剔, 式, 期望] of 判据重写) {
  const r = solve(式, { 重写: R.重写.filter(x => x.id !== 剔), 规范: R.规范 }, { maxStep: 20 });
  const 全 = r.ok && 期望.every(e => r.值集.some(v => 近似(v, e)));
  ok(`剔掉 ${剔}：${式} 解不完整了`, !全,
     `竟然还给了完整答案 [${r.ok ? r.值集.join(',') : ''}]`);
  console.log(`     剩下: ${r.ok ? '[' + r.值集.join(', ') + ']' : '解不动'}`);
}

console.log('\n═══ 四、判据二：剔掉规范 form，换写法的题就解不动 ═══');
const 判据规范 = [
  ['alg_rat_sub',  '3*x - 5 = 7',         '减法转加法'],
  ['alg_rat_div',  'x/2 = 3',             '除法转乘倒数'],
  ['alg_add_comm', '3 + 2*x = 7',         '加法交换'],
  ['alg_factor',   '2*x + 3*x = 10',      '提取公因式（同类项合并）'],
  ['alg_distrib',  '2*x + 1 = x + 4',     '分配律展开括号'],
  ['alg_add_assoc', '2*x + 3 = x + 3',    '结合律把常数攒到一处'],
];
for (const [剔, 式, 说明] of 判据规范) {
  const r = solve(式, { 重写: R.重写, 规范: R.规范.filter(x => x.id !== 剔) }, { maxStep: 20 });
  ok(`剔掉 ${剔}：${式} 解不动了（${说明}）`, !r.ok,
     `竟然还解出来了 [${r.ok ? r.值集.join(',') : ''}]`);
  console.log(`     剩下: ${r.ok ? '[' + r.值集.join(', ') + ']' : '解不动 ' + r.停在}`);
}

console.log('\n═══ 五、法则层：eq_both_* 有 form 但引擎不启用 ═══');
const 法则 = ['eq_both_add', 'eq_both_sub', 'eq_both_mul', 'eq_both_div'];
const 载入的id = new Set(全部.map(r => r.id));
ok('四条法则都补了 form', 法则.every(x => !载入的id.has(x)));
console.log(`     ${法则.join(' / ')} —— 方向是展开（u=v → u+w=v+w），没有终点，只当法则记录`);
console.log(`     它们反过来的形态才是可执行规则：eq_move_add / eq_div_coef / eq_both_sides`);

console.log('\n═══ 六、解不动的（缺口，如实报）═══');
for (const [式, 说明] of [['sin(x) = 0.5', '解族：右边有自由变量 k，引擎只给数不给解族']]) {
  const r = solve(式, R);
  console.log(`  ${式}  ${r.ok ? '→ ' + r.值集.join(',') : '解不动'}   （${说明}）`);
}

console.log(`\n${fail === 0 ? '全部通过' : '有失败'}  ${pass}/${pass + fail}`);
process.exit(fail ? 1 : 0);
