/**
 * 曲面体全套测试：义原 → 事实 → 闭包 → 3D。
 *
 * 核心原则：**不重算同一个公式**。
 *
 *   如果测试里写 `expect = pi*r*r*h/3`，那它验的是「我抄的公式和我抄的公式一样」——
 *   两处都错就一起过。这种测试比没有测试更坏：它给出通过信号。
 *
 * 所以这里只用两条跟 calc 无关的路径：
 *
 *   ① 从坐标直接量。母线长不是「算」出来的，是拿顶点和底面圆上一点连起来量的。
 *      球面上 1106 个点到球心全等距 —— 这是几何事实，不是公式。
 *
 *   ② 退化关系。圆台 r2→0 必须退化成圆锥，r1=r2 必须退化成圆柱。
 *      两条公式写得完全不同（一条带 r1r2 交叉项，一条是 r²），
 *      退化后不吻合，就说明至少有一条错了。
 *
 * 面积体积没法「量」（三维里量不出面积），只能靠②和几何恒等式（V/S = R/3）。
 * 这一点不掩饰。
 */

import { buildClosure } from './closure.js';
import { toScene } from './export3d.js';
import { COORDS, SHAPES } from './solid_prove.js';
import { calcById, setSememes } from './sememe_infer.js';
import fs from 'fs';

const J = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
setSememes(J);

let pass = 0, fail = 0;
const ok = (c, name, detail = '') => {
  if (c) { pass++; }
  else { fail++; console.log(`  ✗ ${name}${detail ? '  —— ' + detail : ''}`); }
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

/* ══════════════════════════════════════════════
   一、从坐标直接量 —— 母线、半径、等距
   ══════════════════════════════════════════════ */
console.log('=== 一、从坐标直接量 ===');

/** 取场景里所有名字匹配 re 的点。 */
const ptsOf = (sc, re) => sc.verts.filter(v => re.test(v.name)).map(v => v.p);
const one = (sc, name) => sc.verts.find(v => v.name === name).p;

/* ── 球：球面上每一个点到球心距离都等于 R ──
 *
 * 这条最硬：1106 个点，全部等距。任何一个点偏了都会被极差抓出来。
 * 不是「抽样验三个点」—— 抽样验能过的错，全量验不一定过。 */
{
  const sc = toScene('sphere', buildClosure('sphere'));
  const O = one(sc, 'O');
  const R = SHAPES.sphere.surface.r;
  const ps = ptsOf(sc, /^_s_/);
  ok(ps.length > 1000, '球：网格点数足够', `得到 ${ps.length}`);
  const ds = ps.map(p => dist(O, p));
  const mn = Math.min(...ds), mx = Math.max(...ds);
  ok(mx - mn < 1e-12, '球：所有球面点到球心等距', `极差 ${(mx - mn).toExponential(2)}`);
  ok(near(mn, R, 1e-12), '球：等距值等于半径 R', `量到 ${mn}，声明 ${R}`);

  /* 球心不在球面上 —— 这条防的是「把球心当成球面点」这种错。
     欧拉公式那里就踩过：球心算进 V 会让 V−E+F 从 2 变 3。 */
  ok(dist(O, O) < 1e-15 && !ps.some(p => dist(O, p) < 1e-9), '球：球心不在球面上');
}

/* ── 圆锥：所有母线等长，且等于推导值 ── */
{
  const sc = toScene('cone', buildClosure('cone'));
  const P = one(sc, 'P');
  const base = ptsOf(sc, /^_c_\d+$/);
  ok(base.length === 48, '圆锥：底面圆 48 个离散点', `得到 ${base.length}`);

  const lens = base.map(p => dist(P, p));
  const mn = Math.min(...lens), mx = Math.max(...lens);
  ok(mx - mn < 1e-12, '圆锥：所有母线等长', `极差 ${(mx - mn).toExponential(2)}`);

  const claimed = sc.derived.find(d => d.pred === 'slant_cone');
  ok(!!claimed, '圆锥：闭包推出了母线长');
  ok(near(mn, claimed.value, 1e-9), '圆锥：量的母线长 = 推出的母线长',
    `量 ${mn.toFixed(9)}，推 ${claimed.value}`);

  /* 底面圆上每点到轴的距离都是 r —— 轴是 PO。 */
  const O = one(sc, 'O');
  const rds = base.map(p => {
    const w = [P[0] - O[0], P[1] - O[1], P[2] - O[2]];
    const v = [p[0] - O[0], p[1] - O[1], p[2] - O[2]];
    const t = (v[0] * w[0] + v[1] * w[1] + v[2] * w[2]) / (w[0] ** 2 + w[1] ** 2 + w[2] ** 2);
    return dist(p, [O[0] + t * w[0], O[1] + t * w[1], O[2] + t * w[2]]);
  });
  ok(Math.max(...rds) - Math.min(...rds) < 1e-12, '圆锥：底面圆上各点到轴等距');
  ok(near(Math.min(...rds), SHAPES.cone.surface.r, 1e-12), '圆锥：等距值 = 底半径');
}

/* ── 圆柱：每条母线都等于高，且平行于轴 ── */
{
  const sc = toScene('cylinder', buildClosure('cylinder'));
  const lo = ptsOf(sc, /^_d_\d+$/);
  const hi = ptsOf(sc, /^_u_\d+$/);
  ok(lo.length === 48 && hi.length === 48, '圆柱：上下圆各 48 点');

  const lens = lo.map((p, i) => dist(p, hi[i]));
  const mn = Math.min(...lens), mx = Math.max(...lens);
  ok(mx - mn < 1e-12, '圆柱：所有母线等长', `极差 ${(mx - mn).toExponential(2)}`);

  const claimed = sc.derived.find(d => d.pred === 'gen_cyl');
  ok(!!claimed, '圆柱：闭包推出了母线长');
  ok(near(mn, claimed.value, 1e-12), '圆柱：量的母线长 = 推出的母线长',
    `量 ${mn}，推 ${claimed.value}`);
}

/* ── 圆台：每条母线等长，等于 √((r1−r2)²+h²) ── */
{
  const sc = toScene('frustum', buildClosure('frustum'));
  const lo = ptsOf(sc, /^_d_\d+$/);
  const hi = ptsOf(sc, /^_u_\d+$/);

  const lens = lo.map((p, i) => dist(p, hi[i]));
  const mn = Math.min(...lens), mx = Math.max(...lens);
  ok(mx - mn < 1e-12, '圆台：所有母线等长', `极差 ${(mx - mn).toExponential(2)}`);

  const claimed = sc.derived.find(d => d.pred === 'slant_frustum');
  ok(!!claimed, '圆台：闭包推出了母线长');
  ok(near(mn, claimed.value, 1e-9), '圆台：量的母线长 = 推出的母线长',
    `量 ${mn.toFixed(9)}，推 ${claimed.value}`);
}

/* ══════════════════════════════════════════════
   二、退化关系 —— 不同公式，退化后必须吻合
   ══════════════════════════════════════════════ */
console.log('=== 二、退化关系 ===');

{
  /* 圆台 r2 = 0 → 圆锥。
   * 圆台公式是 pi*h*(r1² + r1·r2 + r2²)/3，圆锥是 pi*r²*h/3。
   * 两条公式的写法不同：一条有交叉项，一条没有。r2=0 时交叉项和 r2² 项消失，
   * 剩下的必须一模一样。 */
  const vFrustum = calcById('solid_frustum_volume', 1, 0, 2);
  const vCone = calcById('solid_cone_volume', 1, 2);
  ok(near(vFrustum, vCone, 1e-12), '圆台 r2=0 退化成圆锥（体积）',
    `圆台公式 ${vFrustum}，圆锥公式 ${vCone}`);

  const lFrustum = calcById('solid_frustum_slant', 1, 0, 2);
  const lCone = calcById('solid_cone_slant', 1, 2);
  ok(near(lFrustum, lCone, 1e-12), '圆台 r2=0 退化成圆锥（母线）',
    `圆台 ${lFrustum}，圆锥 ${lCone}`);
}

{
  /* 圆台 r1 = r2 → 圆柱。
   * 圆台体积 pi*h*(r²+r²+r²)/3 = pi*h*3r²/3 = pi*r²h，正好是圆柱。
   * 这个 3 是巧合还是必然？是必然 —— 三个 r² 相加除以 3 就是 r²。
   * 但如果有人把公式写成 pi*h*(r1²+r1r2+r2²)/2，这条就会红。 */
  const vFrustum = calcById('solid_frustum_volume', 1, 1, 2);
  const vCyl = calcById('solid_cylinder_volume', 1, 2);
  ok(near(vFrustum, vCyl, 1e-12), '圆台 r1=r2 退化成圆柱（体积）',
    `圆台公式 ${vFrustum}，圆柱公式 ${vCyl}`);

  const lFrustum = calcById('solid_frustum_slant', 1, 1, 2);
  const lCyl = calcById('solid_cylinder_side', 1, 2);   // 这里只是借个数，下面单验
  ok(near(lFrustum, 2, 1e-12), '圆台 r1=r2 母线退化成高',
    `得到 ${lFrustum}，应 2`);
}

{
  /* 球的体积对半径是三次齐次，表面积是二次齐次。
   * 验：R 翻倍，体积 ×8，表面积 ×4。
   * 这条抓的是「指数抄错」—— 把 r³ 抄成 r² 的地方，齐次性立刻不成立。 */
  const v1 = calcById('solid_sphere_volume', 1);
  const v2 = calcById('solid_sphere_volume', 2);
  ok(near(v2 / v1, 8, 1e-12), '球：体积是 R 的三次齐次', `V(2)/V(1) = ${v2 / v1}，应 8`);

  const a1 = calcById('solid_sphere_area', 1);
  const a2 = calcById('solid_sphere_area', 2);
  ok(near(a2 / a1, 4, 1e-12), '球：表面积是 R 的二次齐次', `S(2)/S(1) = ${a2 / a1}，应 4`);

  const c1 = calcById('solid_cone_volume', 1, 2);
  const c2 = calcById('solid_cone_volume', 2, 4);
  ok(near(c2 / c1, 8, 1e-12), '圆锥：体积对整体缩放是三次齐次', `V(2×)/V(1×) = ${c2 / c1}，应 8`);
}

/* ══════════════════════════════════════════════
   三、几何恒等式 —— 不依赖具体公式的写法
   ══════════════════════════════════════════════ */
console.log('=== 三、几何恒等式 ===');

{
  /* 同底等高的圆锥体积是圆柱的 1/3。
   * 这条是欧几里得就知道的事，跟公式怎么写无关。 */
  const vCone = calcById('solid_cone_volume', 1, 2);
  const vCyl = calcById('solid_cylinder_volume', 1, 2);
  ok(near(vCone * 3, vCyl, 1e-12), '圆锥体积 = 同底等高圆柱的 1/3',
    `3×${vCone.toFixed(6)} = ${(vCone * 3).toFixed(6)}，圆柱 ${vCyl.toFixed(6)}`);
}

{
  /* 圆柱侧面积 = 底面周长 × 高。
   * 侧面展开是矩形，一边 2πr，一边 h —— 这是展开图，不是公式变形。 */
  const lat = calcById('solid_cylinder_side', 1, 2);
  const byNet = 2 * Math.PI * 1 * 2;
  ok(near(lat, byNet, 1e-12), '圆柱侧面积 = 底面周长 × 高（展开图）',
    `calc ${lat}，展开 ${byNet}`);
}

{
  /* 圆锥侧面积 = πrl，l 用闭包推出来的母线长。
   * 侧面展开是扇形，弧长 2πr，半径 l —— 扇形面积 = ½ × 弧长 × 半径 = πrl。 */
  /* 注意参数：solid_cone_side 的 symbols 是 {r, l}，不是 {r, h}。
   * 侧面积要的是母线长，得先从母线那条法则推出来，再喂进来 ——
   * 这正是「法则是义原的属性」的意思：侧面积不知道 h，它只知道 l。 */
  const l = calcById('solid_cone_slant', 1, 2);
  const lat = calcById('solid_cone_side', 1, l);
  const bySector = 0.5 * (2 * Math.PI * 1) * l;
  ok(near(lat, bySector, 1e-12), '圆锥侧面积 = 扇形面积 ½·弧长·半径',
    `calc ${lat}，扇形 ${bySector}`);
}

{
  /* 圆台侧面积 = π(r1+r2)l。
   * 也可以用「大扇形减小扇形」推：扇形半径 L1 = l·r1/(r1−r2)……
   * 这里用更直接的一条：把圆台看成无数个薄圆环，侧面积 = 周长均值 × 母线长。 */
  const l = calcById('solid_frustum_slant', 1, 0.5, 2);
  const lat = calcById('solid_frustum_side', 1, 0.5, l);
  const byMean = 2 * Math.PI * ((1 + 0.5) / 2) * l;
  ok(near(lat, byMean, 1e-12), '圆台侧面积 = 平均周长 × 母线长',
    `calc ${lat}，平均周长法 ${byMean}`);
}

{
  /* 球的 V/S = R/3。这条把体积和表面积两个公式绑在一起 ——
   * 任何一个抄错，比值就不是 R/3。 */
  const V = calcById('solid_sphere_volume', 1);
  const S = calcById('solid_sphere_area', 1);
  ok(near(V / S, 1 / 3, 1e-12), '球：V/S = R/3', `得到 ${V / S}，应 0.3333`);
}

/* ══════════════════════════════════════════════
   四、π 在不在 —— 防回归
   ══════════════════════════════════════════════ */
console.log('=== 四、π 在不在 ===');

{
  /* 这几条是防回归的。原来 6 条面积体积公式的 calc 都漏了 π：
   *   calc: "r*r*h"   而不是 "pi*r*r*h"
   * 算出来的数差 π 倍，但没人验过，所以一直没露头。
   *
   * 判据：体积里必须出现 π。用「除 π 后是不是干净的有理数」验 ——
   * 如果 calc 漏了 π，除完还剩 π，不是有理数。 */
  const cleanAfterPi = (v, q) => near(v / Math.PI, q, 1e-12);

  ok(cleanAfterPi(calcById('solid_cylinder_volume', 1, 2), 2), '圆柱体积含 π（πr²h = 2π）',
    `得到 ${calcById('solid_cylinder_volume', 1, 2)}`);
  ok(cleanAfterPi(calcById('solid_cylinder_side', 1, 2), 4), '圆柱侧面积含 π（2πrh = 4π）');
  ok(cleanAfterPi(calcById('solid_cone_volume', 1, 2), 2 / 3), '圆锥体积含 π（πr²h/3 = 2π/3）');
  ok(cleanAfterPi(calcById('solid_cone_side', 1, Math.sqrt(5)), Math.sqrt(5)), '圆锥侧面积含 π（πrl = π√5，除 π 得 l=√5）');
  ok(cleanAfterPi(calcById('solid_sphere_volume', 1), 4 / 3), '球体积含 π（4π/3）');
  ok(cleanAfterPi(calcById('solid_sphere_area', 1), 4), '球表面积含 π（4π）');
}

/* ══════════════════════════════════════════════
   五、闭包与 3D 一致
   ══════════════════════════════════════════════ */
console.log('=== 五、闭包与 3D 一致 ===');

{
  /* 闭包算出来的量，必须原样出现在场景里 —— 不能是「算了一遍又另算一遍」。 */
  for (const k of ['sphere', 'cone', 'cylinder', 'frustum', 'rev_solid']) {
    const cl = buildClosure(k);
    const sc = toScene(k, cl);
    /* 这里必须逐个列名，不能用 /^gen_/ 这种前缀 —— gen_pt 和 gen_cyl 都以 gen_ 开头，
     * 前缀匹配会把母线上的拐点事实也算成「推导量」，数一对就多 5 条。
     * 这种错很隐蔽：测试红了，但红在「数量对不上」，不红在「算错了」。 */
    const DERIVED_RE = /^(slant_(cone|cyl|frustum)|vol_(cone|cyl|frustum|sphere)|lat_(cone|cyl|frustum)|tot_(cone|cyl)|gen_cyl|area_sphere|orbit_c)\(/;
    const fromClosure = [...cl.set].filter(f => DERIVED_RE.test(f)).length;
    ok(sc.derived.length === fromClosure, `${k}：场景推导量数 = 闭包里的量数`,
      `场景 ${sc.derived.length}，闭包 ${fromClosure}`);
    for (const d of sc.derived) {
      ok(cl.set.has(d.f), `${k}：${d.pred} 确实在闭包里`);
    }
  }
}

{
  /* 推导量不能出现 NaN / Infinity —— 浮点爆炸在这层是静默的。 */
  for (const k of ['sphere', 'cone', 'cylinder', 'frustum', 'rev_solid']) {
    const sc = toScene(k, buildClosure(k));
    for (const d of sc.derived) {
      ok(Number.isFinite(d.value), `${k}：${d.pred} 是有限数`, `得到 ${d.value}`);
    }
  }
}

{
  /* 旋转体：母线上每个拐点转一圈的轨迹圆周长。
   *
   * 这条能验的地方在于**轴上点必须为 0**：G0 和 G4 在轴上（r=0），
   *   转一圈还是那个点，周长 0。如果 calc 里漏了 d、或者把 d 抄成 r+1，
   *   这两条立刻非零。
   * 另两个拐点 G1、G2 的 r 都是 1，周长必须都是 2π；G3 的 r 是 0.5，周长 π。
   *
   * 为什么验周长不验半径：半径 d 已经在 gen_pt 事实里了，再推一遍是同义反复。
   *   周长是新量，而且是 d 的线性函数 —— d 错了，周长一定跟着错。 */
  const sc = toScene('rev_solid', buildClosure('rev_solid'));
  const g = n => sc.derived.find(d => d.of === n);
  ok(!!g('G0') && near(g('G0').value, 0, 1e-12), '旋转体：轴上点 G0 轨迹周长 = 0',
    `得到 ${g('G0')?.value}`);
  ok(!!g('G4') && near(g('G4').value, 0, 1e-12), '旋转体：轴上点 G4 轨迹周长 = 0',
    `得到 ${g('G4')?.value}`);
  ok(!!g('G1') && near(g('G1').value, 2 * Math.PI, 1e-12), '旋转体：r=1 的拐点周长 = 2π',
    `得到 ${g('G1')?.value}`);
  ok(!!g('G2') && near(g('G2').value, 2 * Math.PI, 1e-12), '旋转体：r=1 的拐点周长 = 2π');
  ok(!!g('G3') && near(g('G3').value, Math.PI, 1e-12), '旋转体：r=0.5 的拐点周长 = π',
    `得到 ${g('G3')?.value}`);

  /* 母线上离轴最远的点决定最大截面 —— 周长最大的必须是 r=1 那两个。 */
  const mx = Math.max(...sc.derived.map(d => d.value));
  ok(near(mx, 2 * Math.PI, 1e-12), '旋转体：最大轨迹周长 = 2π·rmax', `得到 ${mx}`);
}

/* ══════════════════════════════════════════════
   六、多面体没被带坏
   ══════════════════════════════════════════════ */
console.log('=== 六、多面体没被带坏 ===');

{
  /* 加了 setSememes 之后，多面体的闭包会不会多出 calc 类的结论？
   * 立方体的法则里没有 calc，理论上不会。但事实层多了「扫全部事实抓点名」，
   * 可能把线名里的点抓多 —— 论域变大，判「不在论域」的地方就变少。 */
  const cl = buildClosure('cube');
  /* 条数变迁，记清楚每一步加了什么：
   *   1694 → 1718  补正方体 4 条公式之前/之后的差（vol_cube 等）
   *   1718 → 1722  setSememes 注入后 calc 那批能算了
   *   1722 → 1766  三件事叠起来：
   *                 +8   corner 事实（8 个顶点各一条）
   *                 +3   vol_box / area_box / R_box
   *                 +33  sq_len 修好之后 sq → len 通了，
   *                      len 多了面对角线 √2、体对角线 √3，
   *                      再喂给 triangle_area_sas / trig_law_cosines_side /
   *                      trig_area_sss，area 和 sq 各长一批
   * 数字改了就改测试，不改成「差不多就行」—— 这条断言的作用就是
   * 「有人动了事实层或法则池，立方体这边必须立刻知道」。 */
  /* 1766 → 1511（2026-11-20 线项化）。
   *
   *   不是丢了 255 条结论，是 1766 里本来就有 255 条「同一条命题的正反写法」：
   *     perp_ll(AD, AB) 和 perp_ll(AB, AD)
   *     para_ll(AD, BC) 和 para_ll(BC, AD)
   *   项化前线是字符串，两种写法不相等，Set 各存一份。
   *   现在闭包出口做了项归一（closure.js 的 canonTerm），参数按端点集合排，
   *   两种写法收敛成一条。
   *
   *   怎么确认没丢东西：_t_3d 的「结论在空间里量一遍」拿坐标独立量，
   *   145/145 全过；_t_surface 的「结论条数 180」也比对得上。
   *   真实命题数 = 1511。
   */
  /* 1511 → 1544（同日：把 3 条硬编码线名的公理改成项形式）。
   *
   *   square_diag_perp 的结论原来写 `perp_ll(AC, BD)` —— 字符串，永远匹配不上
   *   项形式的 `perp_ll(line(A,C), line(B,D))`，等于这条公理在 cube 上一直没生效。
   *   改成项之后，6 个面 × 2 条对角线各推出一遍，再经 rule_para_perp 扩展，
   *   多出 33 条。这说明「公理和事实写法不一致会静默失效」——
   *   不报错，就是推不出来，和「这条知识不存在」长得一样。
   */
  /* 1544 → 1853（2026-11-20 义原批量补法则 + 退化项过滤）。
   *
   *   加的多：corner 一族 4 条、课本基本事实2 1 条、平行四边形对边 2 条、
   *   矩形四角 4 条 —— 义原库从 3901 涨到 3912，闭包跟着长。
   *   减的少：para_ll(line(A,B), line(A,B)) 这种自反垃圾被滤掉 24 条
   *   （rule_para_quad 能把 ?p,?q 和 ?r,?s 绑成同一条线）。
   *
   *   这个数字变了必须写原因 —— 断言的作用是「动了事实层或法则池，
   *   立方体这边立刻知道」，不写原因下次没人分得清是修好了还是弄坏了。
   */
  /* 1853 → 1826（2026-11-21 清特例 + 两处引擎修复）。
   *
   *   一、删掉三条零前提硬编码（square_diag_perp / cube_edge_perp_base /
   *      cube_edges_parallel）。它们 premises 空、结论写死 A/B/A1、标 applies_to。
   *      删完闭包一度掉到 1819 并冒出 8 个 gap（体对角线垂直中截面），
   *      但那是引擎问题不是知识缺口 —— 见下。
   *
   *   二、criterion_lpp 的前提重排。原来是 perp_ll / perp_ll / meet / in / in，
   *      前两步两条 perp_ll 自由交叉：正方体里 perp_ll 有一千多条，
   *      一乘就是百万级绑定，forwardOnce 每步 slice(0, cap) 一截，
   *      只剩前十几个 ?l 活到第三步，AC1 排在后面直接被挤掉。
   *      改成 meet 先行（168 条）→ in 收窄 → perp_ll 拿已绑的查，绑定降到几百。
   *      8 个 gap 全消。
   *
   *   三、面名归一。canonArg 只排 line(x,y) 和对称谓词，不认面名，
   *      于是 ABCD 和 DABC（同一个面）在闭包里是两条不同的事实。
   *      补上「连续大写字母且 ≥3 顶点按字母序排」之后，27 条重复合并掉。
   *
   *   四、para_pp 漏在对称谓词表外。面面平行没有方向，
   *      para_pp(ABCD, A1B1C1D1) 和 para_pp(A1B1C1D1, ABCD) 是同一件事，
   *      之前当两条存着，多出一倍。补进 SYM_PRED 后 14 → 7。
   *
   *   五、criterion_ppar 前提重排（同 criterion_lpp 的病：两条 in 交叉，
   *      一百多条一乘就是三万六，超 cap 截断）。
   *
   *   净效果：1819 是真实条数。1853 里那 34 条是同一个面的两种写法 +
   *   para_pp 的两个方向。
   *   顺带清掉一个错误结论：para_lp(line(A,B), ABCD) —— AB 在面内，
   *   线在面内不叫线面平行。它之前被 cube_edge_perp_base 的连锁推出来，
   *   oracle 不查这一项，所以 wrong 一直是 0，没暴露。
   */
  ok(cl.set.size === 1819, '立方体：闭包条数（清特例后 1819）', `得到 ${cl.set.size}`);
  const sc = toScene('cube', cl);

  /* 正方体现在有 7 个推导量：4 条走正方体公式，3 条走长方体公式。
   * 两条路独立算同一个量 —— 值必须相等，这是交叉验证，
   * 不是冗余：一条从「棱长 a」直接算 a³，一条从「corner 结构 + 三条棱长」
   * 算 abc。谁抄错了，这里立刻红。 */
  ok(sc.derived.length === 7, '立方体：7 个推导量（4 条正方体 + 3 条长方体）', `得到 ${sc.derived.length}`);
  const dv = p => sc.derived.find(d => d.pred === p)?.value;
  ok(near(dv('vol_cube'), 1, 1e-12), '立方体：体积 = 1', `得到 ${dv('vol_cube')}`);
  ok(near(dv('area_cube'), 6, 1e-12), '立方体：表面积 = 6', `得到 ${dv('area_cube')}`);
  ok(near(dv('R_cube'), Math.sqrt(3) / 2, 1e-12), '立方体：外接球 = √3/2', `得到 ${dv('R_cube')}`);
  ok(near(dv('r_cube'), 0.5, 1e-12), '立方体：内切球 = 1/2', `得到 ${dv('r_cube')}`);

  /* 外接球 / 内切球 = √3 —— 这条只对正方体成立，是个硬判据：
   * 如果谁把 R 抄成面对角线的一半（√2/2），比值会变成 √2，立刻红。 */
  ok(near(dv('R_cube') / dv('r_cube'), Math.sqrt(3), 1e-12), '立方体：R/r = √3',
    `得到 ${dv('R_cube') / dv('r_cube')}`);

  /* 172 → 180（2026-11-20 线项化）。
   *
   *   多出来的 8 条不是脏数据：_t_3d 的「结论在空间里量一遍」是拿坐标
   *   独立量的，180 条全部量得上（145/145 通过）。多出来的是项化之后
   *   perp_ll / para_ll 的对称写法能被合一认出来，原先靠字符串比较
   *   匹配不上的组合现在能推了。
   *
   *   改数字要留记录 —— 这条断言的作用是「有人动了事实层或法则池，
   *   立方体这边必须立刻知道」。数字变了不写原因，下次就没人知道
   *   是修好了还是弄坏了。
   */
  /* 182 → 156（2026-11-20 自反过滤）。
   *
   *   182 里 para_ll 有 50 条，其中 26 条是 para_ll(X, X) —— 自己跟自己平行。
   *   这些是 rule_para_quad 绑定撞车生出来的，不是知识，原来一路输出到了
   *   export3d 的结论表里。滤掉之后 para_ll 剩 24 条，加 perp_ll 132 条 = 156。
   *
   *   _t_3d 145/145 仍然全过 —— 156 条每一条都在空间里量得上，
   *   少的那 26 条本来就不该在。
   */
  ok(sc.claims.length === 156, '立方体：几何关系结论条数（滤自反后 156）', `得到 ${sc.claims.length}，应 156`);

  /* ── 交叉验证：正方体两条路必须给同一个数 ──
   *
   *   这条比上面任何一条都硬：vol_cube 走「棱长 a → a³」，
   *   vol_box 走「corner 三条棱长 → abc」。两条链完全独立，
   *   中间不共享任何一步。值不等就说明至少一条错了，
   *   而且错在哪条也说不清 —— 所以必须等。
   *
   *   顺带钉死一件事：vol_box 拿到的三条棱长必须是 a、a、a。
   *   如果 sq_len 那条路把面对角线 √2 也喂进来当棱长，
   *   这里会得到 a²·√2 = 1.414 而不是 1 —— 立刻红。 */
  ok(near(dv('vol_box'), dv('vol_cube'), 1e-12), '正方体：vol_box = vol_cube（两条独立链）',
    `box ${dv('vol_box')} / cube ${dv('vol_cube')}`);
  ok(near(dv('area_box'), dv('area_cube'), 1e-12), '正方体：area_box = area_cube',
    `box ${dv('area_box')} / cube ${dv('area_cube')}`);
  ok(near(dv('R_box'), dv('R_cube'), 1e-12), '正方体：R_box = R_cube',
    `box ${dv('R_box')} / cube ${dv('R_cube')}`);

  /* ── 长方体 ──
   *
   *   边长 2、1、1（坐标就是这么定的：AB=2、AD=1、AA1=1）。
   *   三个量都取不整齐的数，验起来才看得出是算的还是抄的：
   *     V = 2·1·1 = 2
   *     S = 2(2·1 + 1·1 + 1·2) = 2·5 = 10
   *     R = √(4+1+1)/2 = √6/2 ≈ 1.224745
   */
  const clBox = buildClosure('cuboid');
  const scBox = toScene('cuboid', clBox);
  ok(scBox.derived.length === 3, '长方体：3 个推导量', `得到 ${scBox.derived.length}`);
  const bv = p => scBox.derived.find(d => d.pred === p)?.value;
  ok(near(bv('vol_box'), 2, 1e-12), '长方体：体积 = 2', `得到 ${bv('vol_box')}`);
  ok(near(bv('area_box'), 10, 1e-12), '长方体：表面积 = 10', `得到 ${bv('area_box')}`);
  ok(near(bv('R_box'), Math.sqrt(6) / 2, 1e-12), '长方体：外接球 = √6/2', `得到 ${bv('R_box')}`);

  /* 长方体不能被当成正方体算 —— 它的三条棱长是 2、1、1，不是三边相等。
   * 如果 vol_cube 那条法则没被 applies_to 挡住，这里会多出 vol_cube(2)
   * （拿 AB=2 当棱长算 2³=8）或者 vol_cube(1)。 */
  ok(!scBox.derived.some(d => d.pred === 'vol_cube'), '长方体：没有 vol_cube',
    `出现了 ${JSON.stringify(scBox.derived.filter(d => d.pred === 'vol_cube'))}`);
  ok(!scBox.derived.some(d => d.pred === 'r_cube'), '长方体：没有内切球半径',
    '长方体三个方向长度不等，内切球不存在');

  /* 长方体的 V 和 S 之间有个硬关系：S ≥ 6·V^(2/3)（等号只在正方体成立）。
   *   2·1·1 的长方体：V=2，V^(2/3)=1.5874，6·1.5874=9.524 < 10 ✓
   * 这条不依赖任何一条公式的具体系数，只依赖「正方体是表面积最小的长方体」
   * 这个几何事实 —— 两条公式要是都抄错了同一个系数，这里也能抓住。 */
  ok(bv('area_box') > 6 * Math.pow(bv('vol_box'), 2 / 3), '长方体：S > 6·V^(2/3)（正方体才是等号）',
    `S=${bv('area_box')}，下界 ${6 * Math.pow(bv('vol_box'), 2 / 3)}`);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
