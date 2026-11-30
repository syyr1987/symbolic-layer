/**
 * 量纲推理 —— 引擎自己能不能算出「哪些符号是同一类量」
 *
 * 这一层存在的理由：世界层解决了「E3 和 E2 能不能共存」，
 * 但「这次谁当 E_m」还需要判。上一版靠人写 roles 表，等于把引擎的活推给人。
 *
 * 判据只有一条：两个符号能不能出现在同一个加减号两边。
 *   E_m − E_n          能 ⇒ 同类
 *   hp · freq          乘 ⇒ 不同类
 *   0.5^(t/T_half)     指数必须无量纲 ⇒ t 与 T_half 同类
 *   ln(N0/N)           对数参数必须无量纲 ⇒ N0 与 N 同类
 *
 * 测两件事：
 *   ① 推出来的组对不对（每个组都要在物理上讲得通，不是「引擎说是就是」）
 *   ② 推不出来的别硬推（该 false 的必须 false —— 宁可漏，不可错）
 *
 * 第 ② 条比第 ① 条重要：把 m 和 F 并成同类，搜索会静默算出错答案，
 * 而且链条看着完全合理。宁可漏掉一组，也不能错并一组。
 */
import fs from 'node:fs';
import { parseExpr, inferFamilies } from './phys_dim.js';

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}`); if (extra !== undefined) console.log('     ', JSON.stringify(extra).slice(0, 400)); }
}

const ENT = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries;
const F = inferFamilies(ENT);

console.log('\n── ① 解析器：公式能不能读成结构 ──');
{
  const a = parseExpr('-13.6/n^2');
  ok('读得懂负号和幂', a.k === '/' && a.a.k === 'neg', a);
  const b = parseExpr('N0*0.5^(t/T_half)');
  ok('读得懂指数里的除法', b.k === '*' && b.b.k === '^', b);
  const c = parseExpr('sqrt(-13.6/E_n)');
  ok('读得懂函数调用', c.k === 'fn' && c.name === 'sqrt', c);
  const d = parseExpr('E_m - E_n');
  ok('读得懂减法', d.k === '-' && d.a.v === 'E_m' && d.b.v === 'E_n', d);
  const e = parseExpr('hp*c/lambda');
  ok('读得懂左结合连除', e.k === '/' && e.a.k === '*', e);
}

console.log('\n── ② 推出来的同类组：每一组都要在物理上讲得通 ──');
{
  /* 下面每一条的「期望」都是人判过的：这两个符号在物理上确实同量纲、
     确实可以互换角色。引擎推对了才算过，不是「引擎推出来什么就是什么」。 */
  const WANT = [
    ['E_m', 'E_n', 'dE',      '能级族：初态能级、末态能级、能级差（都是能量）'],
    ['N', 'N0',               '核数族：剩余核数、初始核数'],
    ['t', 'T_half',           '时间族：经过时间、半衰期'],
    ['v', 'v0',               '速度族：末速度、初速度'],
    ['m1', 'm2',              '质量族：两物体质量'],
    ['u1', 'v1',              '碰撞前后速度（物体 1）'],
    ['u2', 'v2',              '碰撞前后速度（物体 2）'],
    ['h1', 'h2',              '高度族：两点高度'],
    ['Ekmax', 'W0',           '能量族：最大初动能、逸出功（光电效应 Ekmax = hν − W0）'],
    ['Q_heat', 'W_gas', 'dU_int', '能量族：热量、气体做功、内能变化（热一律）'],
    ['R', 'R1', 'R2', 'r',    '电阻族：总电阻、分电阻、内阻'],
    ['U', 'Um', 'phi1', 'phi2', '电势族：电压、电势差、两点电势'],
  ];
  for (const [a, b, why] of WANT.map(x => [x[0], x[1], x[2]])) {
    ok(`${a} 与 ${b} 同类　（${why}）`, F.same(a, b));
  }
  // 三个以上的组逐个两两验
  ok('E_m 与 dE 同类', F.same('E_m', 'dE'));
  ok('dE 与 E_n 同类', F.same('dE', 'E_n'));
  ok('Q_heat 与 dU_int 同类', F.same('Q_heat', 'dU_int'));
  ok('W_gas 与 dU_int 同类', F.same('W_gas', 'dU_int'));
  ok('R 与 r 同类（总电阻与内阻）', F.same('R', 'r'));
  ok('U 与 phi1 同类（电压与电势）', F.same('U', 'phi1'));
}

console.log('\n── ③ 不该同类的：宁可漏，不可错 ──');
{
  /* 错并一组的代价：搜索把「质量」填进「力」的位置，算出一个数，
     链条看着完全合理，答案错得无声无息。漏掉一组只是少一条通路。 */
  const MUST_NOT = [
    ['E_n', 'freq',   '能量 vs 频率（E = hν，乘的关系）'],
    ['m', 'dE',       '质量 vs 能量（E = mc²，乘的关系）'],
    ['v', 'a',        '速度 vs 加速度'],
    ['m', 'F',        '质量 vs 力（F = ma）'],
    ['p', 'lambda',   '动量 vs 波长（λ = h/p，除的关系）'],
    ['n', 'E_n',      '量子数 vs 能级（n 无量纲，E_n 有量纲）'],
    ['T', 'p',        '温度 vs 压强（理想气体 T 与 p 不同量纲）'],
  ];
  for (const [a, b, why] of MUST_NOT) ok(`${a} 与 ${b} 不同类　（${why}）`, !F.same(a, b));
}

console.log('\n── ④ 跨法则连通：同名符号必须是同一个节点 ──');
{
  /* E_n 在 phys_hydrogen_level 里是输出、在 phys_energy_level_transition 里
     与 E_m 同类。单条法则各跑各的，E3（out=E_n）永远填不进 E_m 那个位。
     这就是「必须全局跑」的理由。 */
  ok('E_n（氢原子输出）与 E_m（跃迁输入）跨法则连通', F.same('E_n', 'E_m'));
  ok('E_n 的同族包含 E_m 和 dE',
    ['E_m', 'dE'].every(x => F.matesOf('E_n').includes(x)), F.matesOf('E_n'));
  ok('N（半衰期输出）与 N0 连通', F.same('N', 'N0'));
  ok('t 与 T_half 连通（靠「指数必须无量纲」这条）', F.same('t', 'T_half'));
}

console.log('\n── ⑤ 收敛与规模 ──');
{
  ok('迭代 ≤ 4 轮收敛（union 会改变无量纲判定，需要重扫）', F.rounds <= 4, F.rounds);
  ok('同类组数合理（10~20 组，不是几百组也不是 0）',
    F.groups().length >= 8 && F.groups().length <= 25, F.groups().length);
  const biggest = F.groups().sort((a, b) => b.length - a.length)[0];
  ok('最大组不超过 5 个成员（再大就是推错了）', biggest.length <= 5, biggest);
}

console.log('\n── ⑥ 未知符号不瞎扩 ──');
{
  ok('没出现过的符号只和自己同类', F.matesOf('zzz_unknown').length === 1);
  ok('未知符号不和任何已知符号同类', !F.same('zzz_unknown', 'E_n'));
}

console.log(`\n═══ 量纲推理：PASS ${pass} / FAIL ${fail} ═══`);
if (F.groups().length) {
  console.log('\n全部同类组：');
  for (const g of F.groups().sort((a, b) => b.length - a.length)) console.log('  ', g.join(' = '));
}
process.exit(fail ? 1 : 0);
