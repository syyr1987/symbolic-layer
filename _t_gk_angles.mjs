/* 线面角 / 二面角 / 线线角的高考真题验证
 *
 * 为什么单独建这个文件：_t_world.mjs 用的是教材例题级别的判断（45°、60°），
 *   数字太整，算法写错了也可能凑出整角。真题的答案是「√70/14」「√3/3」这种
 *   不整齐的数，能算出对不上就说明真错了。
 *
 * 答案来源分三档，跟 _gaokao_2025_1.mjs 一致：
 *   官方 —— 从官方解析/多源交叉取到，参与对错统计
 *   自推 —— 自己推的，不参与统计（打印出来供核对）
 *
 * 每道题记「卷别 / 题号 / 题面 / 官方答案」，测的项是题面里的每个判断。
 */
import { build, measureShape, verify } from './world_geom.js';

let pass = 0, fail = 0, skip = 0;
const near = (a, b, tol = 0.02) => Math.abs(a - b) < tol;

function T(卷, 项, got, want, 说明 = '') {
  if (got == null) { console.log(`  ✗ [${卷}] ${项}  → null`); fail++; return; }
  const ok = near(got.deg, want);
  const tag = ok ? '✓' : '✗';
  console.log(`  ${tag} [${卷}] ${项}  ${got.deg.toFixed(2)}°  期望 ${want}°${说明 ? '  ' + 说明 : ''}`);
  ok ? pass++ : fail++;
}

/* ══════════ 2022 新高考Ⅰ卷（多选）══════════
 *
 * 已知正方体 ABCD-A1B1C1D1，则
 *   A. 直线 BC1 与 DA1 所成的角为 90°
 *   B. 直线 BC1 与 CA1 所成的角为 90°
 *   C. 直线 BC1 与平面 BB1D1D 所成的角为 45°
 *   D. 直线 BC1 与平面 ABCD 所成的角为 45°
 * 答案：ABD（C 错，实际是 30°）
 *
 * 为什么这道题值得先跑：四个选项全在标准顶点范围内，不用造辅助点，
 *   而且 C 是「错项」—— 验证的不只是能算对，还要能算错。
 *   一个只能确认对项的引擎，和只会附和的应声虫没区别。
 */
console.log('=== 2022 新高考Ⅰ卷（多选）正方体 ===');
const 卷A = '2022新高考Ⅰ';
T(卷A, 'A. BC1 与 DA1', measureShape('cube', { kind: 'angle_ll', l1: 'BC1', l2: 'DA1' }), 90, '答案 ABD');
T(卷A, 'B. BC1 与 CA1', measureShape('cube', { kind: 'angle_ll', l1: 'BC1', l2: 'CA1' }), 90);
// 平面 BB1D1D 是四点，法向量取 B、B1、D 三点就够 —— 三点不共线就定得住平面。
T(卷A, 'C. BC1 与面 BB1D1D', measureShape('cube', { kind: 'angle_lp', line: 'BC1', plane: 'BB1D' }), 30, 'C 错，应得 30°');
T(卷A, 'D. BC1 与面 ABCD', measureShape('cube', { kind: 'angle_lp', line: 'BC1', plane: 'ABCD' }), 45);

/* ══════════ 2021 全国乙卷（理）第 5 题 ══════════
 *
 * 在正方体 ABCD-A1B1C1D1 中，P 为 B1D1 的中点，则直线 PB 与 AD1 所成的角为
 *   A. π/2   B. π/3   C. π/4   D. π/6
 * 答案：D（π/6 = 30°）
 *
 * 这道题测的是「构造点」：P 不在顶点表里，得先算中点。
 *   手算复核：B1(1,0,1)、D1(0,1,1) → P(0.5,0.5,1)；B(1,0,0)，PB=(0.5,−0.5,−1)；
 *   AD1=(0,1,1)；cos = |0−0.5−1| / (√1.5·√2) = 1.5/1.7321 = 0.8660 → 30° ✓
 */
console.log('=== 2021 全国乙卷（理）5 正方体 + 中点 ===');
const 卷B = '2021全国乙理5';
T(卷B, 'PB 与 AD1（P 为 B1D1 中点）',
  measureShape('cube', { kind: 'angle_ll', l1: 'PB', l2: 'AD1' }, { P: 'B1D1' }), 30, '答案 D = π/6');

/* ══════════ 2024 北京卷第 5 题 ══════════
 *
 * 正方体 ABCD-A1B1C1D1 的棱长为 2，则二面角 A-BD-A1 的余弦值为（ ）
 * 答案：A（解析说「该二面角为锐角，cos = √3/3，对应 A」）
 *
 * 选项数值在搜索结果里丢了，但解析文字给了「锐角」+「对应 A」两条线索。
 *   所以这里只核对「角度 = 54.736°（cos = √3/3）」和「是锐角」，
 *   不去断言 A 就是 √3/3 —— 选项表没取全，不能替它补。
 *
 * 棱长 2 不影响角度，所以用默认棱长的 cube 就能算。
 */
console.log('=== 2024 北京卷 5 正方体二面角 ===');
{
  const r = measureShape('cube', { kind: 'angle_di', P: 'A', edge: ['B', 'D'], Q: 'A1' });
  T('2024北京5', '二面角 A-BD-A1', r, 54.736, 'cos = √3/3 ≈ 0.5774');
  if (r) {
    const c = Math.cos(r.deg * Math.PI / 180);
    const ok = Math.abs(c - Math.sqrt(3) / 3) < 1e-3;
    console.log(`     cos = ${c.toFixed(6)}   期望 √3/3 = ${(Math.sqrt(3) / 3).toFixed(6)}  ${ok ? '✓' : '✗'}`);
    ok ? pass++ : fail++;
    if (r.deg > 90) { console.log(`     ✗ 解析说这是锐角，算出 ${r.deg.toFixed(2)}°`); fail++; }
    else { console.log(`     ✓ 锐角（解析原文「该二面角为锐角」）`); pass++; }
  }
}

/* ══════════ 2025 全国一卷（多选）正三棱柱 ══════════
 *
 * 在正三棱柱 ABC-A1B1C1 中，D 为 BC 的中点，则
 *   A. AD⊥AC        B. B1C1⊥平面 AA1D
 *   C. AD∥A1B       D. CC1∥平面 AA1D
 *
 * 答案没取到（搜索结果里只有题面）。这道题考的不是角度，是位置关系 ——
 *   正好拿来验 verify（实测谓词）这条路，而不是 measure。
 *   既然答案缺，就只打印实测结果，不计入对错统计。
 */
console.log('=== 2025 全国一卷（多选）正三棱柱 —— 答案未取到，只记录实测 ===');
{
  const inst = build('prism3', { D: 'BC' });
  const facts = verify(inst);
  // facts 是穷举出来的线段对，没有方向 —— 查的时候两边都试一次。
  const has = (pred, a, b) => facts.some(f => f.pred === pred
    && ((f.a === a && f.b === b) || (f.a === b && f.b === a)));
  const items = [
    ['A. AD⊥AC', has('perp_ll', 'AD', 'AC')],
    ['B. B1C1⊥面 AA1D（B1C1⊥AD 且 B1C1⊥AA1）', has('perp_ll', 'B1C1', 'AD') && has('perp_ll', 'B1C1', 'AA1')],
    ['C. AD∥A1B', has('para_ll', 'AD', 'A1B')],
    ['D. CC1∥面 AA1D（CC1∥AA1，AA1⊂面）', has('para_ll', 'CC1', 'AA1')],
  ];
  for (const [项, ok] of items) {
    console.log(`  · ${项}  → ${ok ? '实测成立' : '实测不成立'}`);
    skip++;   // 答案未取到，只记录不判分
  }
}

console.log(`\n通过 ${pass} / 失败 ${fail} / 跳过 ${skip}`);
process.exit(fail ? 1 : 0);
