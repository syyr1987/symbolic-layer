/**
 * 义原必须自带 calc —— 凡 build 算出数值的，calc 不能缺。
 *
 * ── 为什么要有这条 ──
 *
 * 2026-11-19 查 `sq_len` 时发现两件事：
 *
 *  ① 它只有 `build` 没有 `calc`。build 还调着外部函数 `sqrt_of` —— 义原成了
 *     「转换规则」，不是「能算的义原」。义原层要能算，这条是硬的。
 *  ② 更严重：`setSememes` 从来没人调，`SEM` 一直是 null，`lawOfCalc` 永远
 *     返回 null —— **整库的 calc 从建起来那天一次都没被执行过。** 义原有 calc
 *     字段只是摆着，实际算全靠 build 里的函数。那一层整个是绕过去的。
 *
 * ── 判据怎么定 ──
 *
 * 不看 `for_calc` 有没有值 —— 27 条只有 build 无 calc 的，绝大多数是构造类：
 *   `coord_perp` 构造 `line_of`、`thm_midline` 构造中位线、`plane_para_alt_judge`
 *   构造内错角关系。它们的 build 产出的是**关系事实**，不是数量。硬塞一个 calc
 *   进去是凑数，不增加任何能力。
 *
 * 看的是 build 的**最外层函数**：是数值函数 → 这条在算数，必须有 calc；
 *   是构造函数 → 这条在造事实，不需要。
 *
 * ── 守住什么 ──
 *
 * 一、build 用数值函数的，calc 必须存在
 * 二、calc 里出现的变量，symbols 必须声明（不然 bindSymbols 会抛）
 * 三、注入生效：createSemanticLayer 之后 lawOfCalc 查得到义原
 */

import { createSemanticLayer } from './loader.js';
import { lawOfCalc } from './sememe_infer.js';

const S = createSemanticLayer().sememes;
const E = S;

let ok = 0, tot = 0;
const chk = (name, cond, extra = '') => {
  tot++;
  if (cond) ok++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ══ 函数分类 ══
 *
 * 数值函数：调用一次得到一个数。这类 build 就是在算数。
 * 构造函数：调用一次得到一个几何对象或关系事实（线段、中点、另一个端点、比值）。
 *
 * 两张表要和 build_fns.js 的 COMMON_BUILD_FNS / MATH_FNS 与 sememe_infer.js 的
 * INFER_FNS 对齐。新增 build 函数时两边一起改 —— 漏了这边，新函数会被当成
 * 构造函数放过，那条例外的义原就永远不会被这条检查盯住。
 */
const NUM_FNS = new Set([
  // build_fns 的 COMMON_BUILD_FNS 里的算术
  'add', 'sub', 'mul', 'div', 'square', 'sqrt',
  'coord_dist_sq', 'coord_area_tri', 'coord_slope',
  // build_fns 的 MATH_FNS
  'rad', 'sin', 'cos', 'tan', 'abs', 'min', 'max', 'pow',
  // sememe_infer 的 INFER_FNS
  'calc', 'calc_field', 'ang_third', 'sqrt_of', 'acos_deg', 'asin_deg', 'coord_ang',
  /* 常量。sememe_calc.js 第 124 行明确支持 pi，第 767 行还认 e。
   * 之前 6 条面积体积公式的 calc 都漏了 π，所以这一条从没被触发过 ——
   * 缺口一直在这儿，只是没人踩。 */
  'pi', 'e',
]);

const CTOR_FNS = new Set([
  'line_of', 'first_end', 'second_end', 'other_ends', 'other_end',
  'shared_point', 'ratio_sub', 'midpoint_of',
]);

const outerFn = (v) => {
  const m = /^([a-z_][a-z0-9_]*)\s*\(/i.exec(String(v).trim());
  return m ? m[1] : null;
};

/* ══ 一、build 算数值的，calc 不能缺 ══ */
console.log('\n═══ 一、build 算数值 → 必须有 calc ═══');

const missing = [];
const unknown = [];
let numericLaws = 0;
for (const [k, v] of Object.entries(E)) {
  const b = v.build;
  if (!b || typeof b !== 'object') continue;
  const fns = Object.values(b).map(outerFn).filter(Boolean);
  const numFns = fns.filter((f) => NUM_FNS.has(f));
  const ctorFns = fns.filter((f) => CTOR_FNS.has(f));
  // 两张表都不认识的函数名 —— 要么是新加的，要么是拼错了。都要报。
  for (const f of fns) if (!NUM_FNS.has(f) && !CTOR_FNS.has(f)) unknown.push(`${k} → ${f}()`);
  if (!numFns.length) continue;
  numericLaws++;
  if (!v.calc) missing.push(`${k}（build 用 ${numFns.join('、')}）`);
}

chk(`算数值的义原 ${numericLaws} 条，全部自带 calc`, missing.length === 0,
  missing.length ? `\n    缺 ${missing.length} 条：\n      ${missing.join('\n      ')}` : '');
chk('build 里没有分类不明的函数', unknown.length === 0,
  unknown.length ? `\n    不认识：\n      ${unknown.join('\n      ')}` : '');

/* ══ 二、calc 的变量都在 symbols 里 ══ */
console.log('\n═══ 二、calc 的变量都在 symbols 里 ══');

const symBad = [];
let calcLaws = 0;
for (const [k, v] of Object.entries(E)) {
  const c = v.calc;
  if (typeof c !== 'string' || c.includes('=')) continue;   // 等式型不是 calc 表达式
  calcLaws++;
  const declared = new Set(Object.keys(v.symbols || {}));
  // 去掉函数调用，剩下的标识符都是变量
  const ids = [...c.replace(/[A-Za-z_][A-Za-z0-9_]*\s*\(/g, '(')
    .matchAll(/([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]);
  const bad = [...new Set(ids)].filter((x) => !declared.has(x) && !NUM_FNS.has(x));
  if (bad.length) symBad.push(`${k} 用了没声明的 ${bad.join('、')}`);
}
chk(`calc 表达式 ${calcLaws} 条，变量全部声明`, symBad.length === 0,
  symBad.length ? `\n    ${symBad.join('\n    ')}` : '');

/* ══ 三、注入生效 ══ */
console.log('\n═══ 三、setSememes 注入生效 ═══');

chk('lawOfCalc(sq_len) 查得到', !!lawOfCalc('sq_len'), lawOfCalc('sq_len')?.zh || 'null');
chk('lawOfCalc(solid_len_square) 查得到', !!lawOfCalc('solid_len_square'));
chk('lawOfCalc(coord_ang) 查得到', !!lawOfCalc('coord_ang'));

/* 抽查几条数值义原的 calc 真的能算 —— 不抽全部，那要造一堆合理参数。 */
import { calcById } from './sememe_infer.js';
const spot = [
  ['sq_len', [25], 5],
  ['solid_len_square', [3], 9],
  ['solid_len_square', ['sqrt(2)'], 2],
  ['coord_dist_sq', [0, 0, 3, 4], 25],
  ['coord_slope', [0, 0, 2, 4], 2],
  ['coord_area_tri', [0, 0, 4, 0, 0, 3], 6],
  ['coord_ang', [1, 0, 0, 0, 0, 1], 90],
];
for (const [id, args, want] of spot) {
  let got, err = '';
  try { got = calcById(id, ...args); } catch (e) { err = e.message; }
  chk(`${id}(${args.join(',')}) = ${want}`, !err && Math.abs(got - want) < 1e-9,
    err ? `ERR ${err}` : `got=${got}`);
}

/* ══ 四、覆盖面：整库到底有多少条能算 ══
 *
 * 这一段**不判对错**，只报数。原因：
 *
 *   `for_calc` 混了两种语义。
 *   ① 数值计算：`trig_area_sas` → 面积。这类必须有 calc。
 *   ② 推理或变形动作：`solid_criterion_lpp`（线面垂直判定）从两条垂直推出面垂直；
 *      `eq_move_add`（移项）把一个式子变成另一个。这类没有「一个数值结果」，
 *      硬塞 calc 是凑数。
 *
 * 2026-11-19 实测：`for_calc` 有值但 calc 空的 210 条里，
 *   solid 那 36 条几乎全是判定/性质定理 —— 本来就不该有 calc。
 *   所以「for_calc 有值就必须有 calc」这条硬断言会误伤一大片，
 *   只能报数，让人知道覆盖面在哪，而不是假装已经全了。
 *
 * 上一轮这里漏了一整类：判据只看「build 的最外层是不是数值函数」，
 *   而三条角度义原的 build 是 null，压根没进检查 ——
 *   它们是空壳，检查器看不见空壳。这就是为什么要有下面这个数字。
 */
console.log('\n═══ 四、整库覆盖面 ═══');

const allEntries = Object.entries(S).filter(([, v]) => v && typeof v === 'object');
const totalN = allEntries.length;
const calcN = allEntries.filter(([, v]) => v.calc).length;
const fcNoCalc = allEntries.filter(([, v]) => v.for_calc && !v.calc);

console.log(`  总义原 ${totalN}`);
console.log(`  有 calc ${calcN}（${(calcN * 100 / totalN).toFixed(1)}%）`);
console.log(`  for_calc 有值但 calc 空 ${fcNoCalc.length}（多数是判定/性质定理，不该有 calc）`);

// 底线：能算的不能少于 90 条。这不是目标值，是防倒退 ——
//   曾经整库的 calc 一次都没被执行过（setSememes 没人调），
//   那时这个数字看着还是 95，但一条都跑不通。所以下面还要抽查真能算。
chk(`整库有 calc 的义原不少于 90 条（防倒退底线）`, calcN >= 90, `实际 ${calcN}`);

// 三条角度义原必须同时有 calc 和 calc_eq —— 它们是「一个公式两个方向」的样板。
//   缺 calc_eq 就只剩正向，反解又得在代码里手工展开一遍。
for (const id of ['solid_dihedral', 'solid_line_plane', 'solid_skew']) {
  const L = lawOfCalc(id);
  chk(`${id} 有 calc 且有 calc_eq`, !!(L && L.calc && L.calc_eq),
    L ? `calc=${!!L.calc} calc_eq=${!!L.calc_eq}` : 'null');
}

console.log(`\n═══ ${ok}/${tot} ═══`);
process.exit(ok === tot ? 0 : 1);
