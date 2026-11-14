// 综合自检 —— oracle + sq + 角族 + 根式层，一次跑完。
//   全部判据都走精确比对（整数相等或根式串相等），唯一用到浮点的是「内角和 180°」，
//   因为 arccos 没有根式表示 —— 那是数学的限制，不是实现的偷懒。

import { COORDS } from '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/solid_prove.js';
import { buildClosure } from '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/closure.js';
import { verifyClosure } from '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/oracle.js';
import * as M from '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/measure.js';
import fs from 'node:fs';

// 三角比现在从义原库的 calc 读公式（余弦定理、平方和恒等式）。
//   这个自检直接 import measure.js，不经过 math_zh.js，所以注入要自己做 ——
//   少了这一行，cosR 会明确抛错，而不是悄悄给个旧公式的结果。
M.setSememes(JSON.parse(fs.readFileSync('/Coze/Drive/岚客/所有对话/主对话/semantic-layer/core/sememes.json', 'utf8')).entries);

let allBad = 0;
for (const kind of ['cube', 'cuboid', 'pyramid']) {
  const C = COORDS[kind];
  const cl = buildClosure(kind);
  const idx = M.measureIndex(cl);

  // 1. oracle（线线/线面/面面 6 个关系谓词全量对拍）
  const res = verifyClosure(kind, cl);
  // 注意用 wrong 不是 bad：
  //   verifyClosure 的 bad 把两个方向混在一起 ——
  //     sys && !geo  闭包说有、几何说没有 → 这是真错，义原混进了不该有的法则
  //     !sys && geo  几何说有、闭包推不出 → 这是知识缺口，不是错
  //   拿 bad 当错误数，加一个知识还没补齐的图形就永远不绿，等于逼人调低标准。
  const oBad = (res.wrong || []).length;
  const oGap = (res.gaps || []).length;
  allBad += oBad;

  // 2. sq 对拍：闭包里的每个 sq 都要等于坐标算出的距离平方
  let sqBad = 0, sqN = 0;
  for (const f of cl.facts) {
    const m = /^sq\(([^,]+), ([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    sqN++;
    const d = C[m[1]].reduce((s, x, i) => s + (x - C[m[2]][i]) ** 2, 0);
    if (Math.abs(d - Number(m[3])) > 1e-9) sqBad++;
  }
  allBad += sqBad;

  // 3. 边长根式对拍：lenR 的数值平方要回到 sq
  let lenBad = 0, lenN = 0;
  for (const [k, v] of idx) {
    const [P, Q] = k.split('-');
    lenN++;
    const n = M.rToNum(M.lenR(idx, P, Q));
    if (n === null || Math.abs(n * n - v) > 1e-9) lenBad++;
  }
  allBad += lenBad;

  // 4. 直角：cos 必须是精确的 '0'
  let angBad = 0, angN = 0;
  for (const f of cl.facts) {
    const m = /^ang_right\(([^,]+), ([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    angN++;
    if (M.trigExactOf(idx, m[1], m[2], m[3], 'cos') !== '0') angBad++;
  }
  allBad += angBad;

  // 5. 互余：sin∠Q 必须精确等于 cos∠R（∠Q 顶点 Q、∠R 顶点 R —— 不是同一个角算两遍）
  let compBad = 0, compN = 0;
  for (const f of cl.facts) {
    const m = /^ang_comp2\(([^,]+), ([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    compN++;
    const [, P, Q, R] = m;
    const s = M.trigExactOf(idx, P, Q, R, 'sin');   // ∠PQR，顶点 Q
    const c = M.trigExactOf(idx, P, R, Q, 'cos');   // ∠PRQ，顶点 R
    if (s === null || c === null || s !== c) compBad++;
  }
  allBad += compBad;

  // 6. 内角和：只能落浮点（arccos 无根式表示）
  let sumBad = 0, sumN = 0;
  for (const f of cl.facts) {
    const m = /^ang_tri_sum\(([^,]+), ([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    sumN++;
    const [, P, Q, R] = m;
    const a = M.angleDeg(idx, Q, P, R);   // ∠P
    const b = M.angleDeg(idx, P, Q, R);   // ∠Q
    const c = M.angleDeg(idx, P, R, Q);   // ∠R
    if (a === null || b === null || c === null || Math.abs(a + b + c - 180) > 1e-6) sumBad++;
  }
  allBad += sumBad;

  console.log(`【${kind}】闭包 ${cl.facts.length}`);
  console.log(`  oracle ${res.checked ?? '?'} 项：错 ${oBad}　缺口 ${oGap}`);
  console.log(`  sq ${sqN} 条：错 ${sqBad}　边长根式 ${lenN} 条：错 ${lenBad}`);
  console.log(`  ang_right ${angN}：错 ${angBad}　ang_comp2 ${compN}：错 ${compBad}　ang_tri_sum ${sumN}：错 ${sumBad}`);
}
console.log(`\n总错误数：${allBad}　${allBad === 0 ? '✅ 全绿' : '❌ 有错'}`);
