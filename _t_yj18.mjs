/* 2021 全国乙卷（理）18 —— 四棱锥 + 构造点（BC 中点 M）+ 根号边长
 *
 * 题面：四棱锥 P-ABCD 的底面是矩形，PD⊥底面 ABCD，PD=DC=1，M 为 BC 的中点，
 *       且 PB⊥AM。(Ⅰ) 求 BC；(Ⅱ) 求二面角 A-PM-B 的正弦值。
 * 答案：(Ⅰ) √2　(Ⅱ) √70/14
 * 来源：http://zy.gdedu.gov.cn/studio/uploads/course/2023/10/25/16982366574546.pdf
 *
 * 这题走「直接给坐标表」，不走 buildFrame —— 两个原因：
 *   1. buildFrame 的参数正则 (\d+(?:\.\d+)?) 认不了 AD=√2
 *   2. 第(Ⅰ)问的 BC 是靠 PB⊥AM 反解出来的，不是题干直接给的，属于约束求解
 * 坐标按本层摆法（A 在原点，底面 A→B→C→D 逆时针，P 在 D 正上方）：
 */
import { measurePoints } from './world_geom.js';

const V = {
  A: [0, 0, 0],
  B: [1, 0, 0],
  C: [1, '√2', 0],
  D: [0, '√2', 0],
  P: [0, '√2', 1],
  M: [1, '√2/2', 0],   // BC 中点：B(1,0,0) 与 C(1,√2,0) 的中点
};

let pass = 0, fail = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const ok = Math.abs(got - want) < tol;
  ok ? pass++ : fail++;
  console.log(`  ${ok ? '✓' : '✗'} ${name}  got=${got}  want=${want}`);
};

// 前置自检：PB⊥AM 这个条件在坐标里真的成立（题目给的约束）
const r0 = measurePoints(V, { kind: 'angle_ll', l1: 'PB', l2: 'AM' });
console.log('前置：PB 与 AM 所成角 =', r0.deg.toFixed(6), '°（题设 PB⊥AM，应为 90）');
chk('PB⊥AM', r0.deg, 90, 1e-9);

// 第(Ⅱ)问：二面角 A-PM-B 的正弦值
const r = measurePoints(V, { kind: 'angle_di', P: 'A', edge: ['P', 'M'], Q: 'B' });
console.log('\n二面角 A-PM-B');
console.log('  精确分量   dot=' + r.exact.dot + '  nu=' + r.exact.nu + '  nv=' + r.exact.nv);
console.log('  余弦 =', r.cos.toFixed(12), '=', r.deg.toFixed(6) + '°', ' 3/√14 =', (3/Math.sqrt(14)).toFixed(12));
const sin = Math.sqrt(1 - r.cos * r.cos);
console.log('  正弦 =', sin.toFixed(12), ' 官方 √70/14 =', (Math.sqrt(70)/14).toFixed(12));
chk('sin(二面角 A-PM-B)', sin, Math.sqrt(70) / 14, 1e-12);

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
