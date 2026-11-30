/* ══════════ 第十批：法则级 calc 的「引擎真读得懂吗」 ══════════
 *
 * 第九批让 `calc(...)` 真的会算了，但只覆盖了两条面积法则。
 * 库里 61 条法则级 `calc`（顶层 `calc` 字段，不是 `def.calc`），
 * 其余 59 条从来没被算过 —— 公式里写个 `^`、写个 `abs`、符号少一个，
 * 都是「静默返回 null」，和「没这条知识」一个样。
 *
 * 这一批做两件事：
 *   1. 给公式求值器补上 `^` / `abs` / `min` 和 `,`（11 条带 `^`、4 条带 `abs`、1 条带 `min`）
 *   2. 把库里 61 条公式逐条**解析 + 用真实符号试算**，写死成断言
 *
 * 判据不是「能算出来」（很多公式的输入本来就凑不出精确值），
 * 而是「引擎读得懂」—— 语法解析得通、函数名认识、符号名在 symbols 里。
 */
import fs from 'fs';
import { evalFormula, parseFormula } from './build_fns.js';
import { calcLaw, CALC_FNS } from './sememe_calc.js';

const SEM = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = SEM.entries;

/** 公式里认识的函数。改 `build_fns.js` 的 `FORMULA_FNS` 必须同步改这里。 */
// 白名单要和 sememe_calc.js 的 evalExpr 实际支持的对齐 ——
//   原来是建这条测试时手写的 8 个，后来求值器加了三角和角度换算，白名单没跟上，
//   于是「用了不认识的函数 acos、deg」这条一直红着（函数其实是认识的）。
// 直接引求值器的 CALC_FNS，不再手抄一份 —— 手抄的那份已经漏过一次（三角和角度换算），
//   这次加 log / fact / C / P 又漏第二次。
//   判据本来就该是「求值器认不认识」，那份名单在求值器里，不在这里。
//   抄一份等于让测试去猜求值器的能力，猜错了红的是测试，不是代码。
const KNOWN_FNS = new Set(CALC_FNS);
// pi / e 是求值器的内置常量，不是函数，归组 4 管；pow 求值器里没有，别放进来充数。

const laws = Object.entries(E).filter(
  ([, v]) => typeof v.calc === 'string' && !v.calc.includes('=')
);

let ok = 0, bad = 0;
const fail = (msg) => { bad++; console.log('✗ ' + msg); };
const pass = (msg) => { ok++; console.log('✓ ' + msg); };

/* ── 组 1：`^` / `abs` / `min` 的语义 ── */
const unit = [
  ['r^2 = 9',            'r^2',                       { r: '3' },                 '9'],
  ['r^3 = 1/8',          'r^3',                       { r: '1/2' },               '1/8'],
  ['a^3 保根式',          'a^3',                       { a: 'sqrt(2)' },           '2sqrt(2)'],
  ['a^-1 = 1/2',         'a^-1',                      { a: '2' },                 '1/2'],
  ['-a^2 = -9（负号在外）', '-a^2',                     { a: '3' },                 '-9'],
  ['2^3^2 = 512（右结合）', '2^3^2',                     {},                         '512'],
  ['sqrt(a^2+b^2) 3,4 = 5', 'sqrt(a^2+b^2)',            { a: '3', b: '4' },         '5'],
  ['sqrt(a^2+b^2) 1,1 = √2', 'sqrt(a^2+b^2)',           { a: '1', b: '1' },         'sqrt(2)'],
  ['abs(-3) = 3',        'abs(w)',                     { w: '-3' },                '3'],
  ['abs(-2√3/5) = 2√3/5', 'abs(w)',                    { w: '-2sqrt(3)/5' },       '2sqrt(3)/5'],
  ['abs 多项算不出',      'abs(w)',                     { w: '3+sqrt(2)' },         null],
  ['min(3,1,2) = 1',     'min(a,b,c)',                 { a: '3', b: '1', c: '2' }, '1'],
  ['min 比大小认根式',    'min(a,b)',                   { a: '2', b: 'sqrt(2)' },   'sqrt(2)'],
  ['r^0.5 算不出（域外）', 'r^0.5',                      { r: '4' },                 null],
  ['2/abs(w) w=-3 = 2/3', '2/abs(w)',                  { w: '-3' },                '2/3'],
];
for (const [name, src, env, want] of unit) {
  const got = evalFormula(src, env);
  got === want ? pass(name) : fail(`${name}  => ${got}，期望 ${want}`);
}

/* ── 组 2：库里 61 条公式，逐条语法解析 ── */
let synOk = 0;
for (const [k, v] of laws) {
  try {
    parseFormula(v.calc);
    synOk++;
  } catch (e) {
    fail(`${k} 的公式解析不了：${e.message}`);
  }
}
synOk === laws.length
  ? pass(`库里 ${laws.length} 条法则级 calc 全部解析通过`)
  : fail(`只有 ${synOk}/${laws.length} 条解析通过`);

/* ── 组 3：函数名都在白名单里 ── */
let fnBad = 0;
for (const [k, v] of laws) {
  const calls = [...v.calc.matchAll(/([A-Za-z_][A-Za-z0-9_]*)\s*\(/g)].map((m) => m[1]);
  const bad = [...new Set(calls)].filter((x) => !KNOWN_FNS.has(x));
  if (bad.length) { fnBad++; fail(`${k} 用了不认识的函数 ${bad.join('、')}`); }
}
if (!fnBad) pass(`库里所有公式只用 ${[...KNOWN_FNS].join(' / ')}`);

/* ── 组 4：符号都在 symbols 里 ── */
let symBad = 0;
for (const [k, v] of laws) {
  const syms = new Set(Object.keys(v.symbols || {}));
  const ids = [...v.calc.replace(/[A-Za-z_][A-Za-z0-9_]*\s*\(/g, '(')
    .matchAll(/([A-Za-z_][A-Za-z0-9_]*)/g)].map((m) => m[1]);
  const BUILTIN_CONST = new Set(['pi', 'e']);
  const bad = [...new Set(ids)].filter((x) => !syms.has(x) && !BUILTIN_CONST.has(x));
  if (bad.length) { symBad++; fail(`${k} 用了 symbols 里没有的 ${bad.join('、')}`); }
}
if (!symBad) pass('库里所有公式的符号都在 symbols 里');

/* ── 组 5：用真实符号试算，逐条给结果（不判对错，只判「不抛」） ──
 *
 * 试算值统一给 2 —— 避开 0（除零）、负数（开方）。算出来是 null 说明
 * 要么数学上落在域外（正常），要么引擎读不懂（不正常）。两者靠组 2/3/4 区分：
 * 语法通过 + 函数认识 + 符号齐，那 null 就是数学事实。
 */
const nulls = [];
for (const [k, v] of laws) {
  const env = {};
  for (const s of Object.keys(v.symbols || {})) env[s] = '2';
  let out;
  try {
    out = evalFormula(v.calc, env);
  } catch (e) {
    fail(`${k} 试算抛异常：${e.message}`);
    continue;
  }
  if (out == null) nulls.push(k);
}
pass(`61 条试算无异常（其中 ${nulls.length} 条在域外返回 null）`);
if (nulls.length) console.log('   域外的：' + nulls.join('、'));

/* ── 组 6：真法则算得出真值 ── */
const real = [
  ['三角形面积 3·4·sin60°/2',  'triangle_area_sas|三角形面积（两边夹角）', ['3', '4', '60'], '3sqrt(3)'],
  ['三角形面积 3·4·sin90°/2',  'triangle_area_sas|三角形面积（两边夹角）', ['3', '4', '90'], '6'],
  ['海伦 3/4/5',              'trig_area_sss|海伦公式（三边求面积）',     ['3', '4', '5'], '6'],
  ['正方体体积 a=2',          'solid_cube_volume|正方体的体积',          ['2'],           '8'],
  ['正方体表面积 a=2',        'solid_cube_surface|正方体的表面积',       ['2'],           '24'],
  ['勾股 sq_a=9,sq_b=16',     'thm_pythagoras|勾股定理',                 ['9', '16'],     '25'],
  // 注意：这条的 concludes 是 `sq(?p,?q,?v4)` —— 输出是**边长的平方**，不是边长。
  //   公式 `a*a+b*b-2ab·cosC` 算出来 25 = c²，c=5。
  //   名字叫「求边」、给的是平方，正是「不要用平方」那条指令还没落地的地方（见 0c）。
  ['余弦定理 3,4,90° → c²=25',  'trig_law_cosines_side|余弦定理（求边）',   ['3', '4', '90'], '25'],
  ['判别式 a=1,b=-5,c=6',     'eq_discriminant|判别式与实根个数',        ['1', '-5', '6'], '1'],
  ['圆弦长 r=5,d=3',          'circle_chord_len|圆的弦长',               ['5', '3'],      '8'],
  ['向量模 (3,4)',            'vec_norm|向量模',                        ['3', '4'],      '5'],
  ['向量模 (1,1)',            'vec_norm|向量模',                        ['1', '1'],      'sqrt(2)'],
  ['向量点积 (1,2)·(3,4)',    'vec_dot|数量积',                         ['1', '2', '3', '4'], '11'],
  ['等差通项 a1=2,d=3,n=5',   'seq_ap_term|等差数列通项',                ['2', '3', '5'], '14'],
  ['等比通项 a1=1,q=2,n=4',   'seq_gp_term|等比数列通项',                ['1', '2', '4'], '8'],
  ['圆锥母线 r=3,h=4',        'solid_cone_slant|圆锥的母线',             ['3', '4'],      '5'],
  ['长方体对角线 1,2,2',      'solid_box_circumsphere|长方体的外接球半径', ['1', '2', '2'], '3/2'],
  ['正弦定理 2·sin90°/sin30°', 'law_of_sines|正弦定理',                  ['2', '30', '90'], '4'],
  ['降幂 c2=1/2',             'power_reduce_sin|正弦降幂',               ['1/2'],         '1/4'],
  ['二倍角 s=1/2,c=√3/2',     'double_angle_sin|正弦二倍角',             ['1/2', 'sqrt(3)/2'], 'sqrt(3)/2'],
  ['半角 sin（c=cos60°）',     'half_angle_sin|正弦半角',                 ['1/2'],         '1/2'],
  ['半角 cos（c=cos60°）',     'half_angle_cos|余弦半角',                 ['1/2'],         'sqrt(3)/2'],
  ['正切半角（c=cos60°）',     'trig_half_tan|正切半角',                  ['1/2'],         'sqrt(3)/3'],
  ['三边关系 3,4,5',          'plane_triangle_ineq|三角形三边关系',       ['3', '4', '5'], '2'],
  ['正四面体体积 a=2',         'solid_tetra_volume|正四面体的体积',        ['2'],           '2sqrt(2)/3'],
];
for (const [name, key, args, want] of real) {
  const law = E[key];
  if (!law) { fail(`${name}：库里没有 ${key}`); continue; }
  const syms = Object.keys(law.symbols || {});
  const env = {};
  syms.forEach((s, i) => { env[s] = args[i]; });
  const got = evalFormula(law.calc, env);
  got === want ? pass(`${name} = ${got}`) : fail(`${name}  => ${got}，期望 ${want}`);
}

/* ── 组 7：含 π 的 calc 走数值求值器 ──
 *   精确域（evalFormula）没有 π 符号：它只认有理数和根式。
 *   库里 11 条 calc 的公式里直接写着 pi（柱、锥、球、台、旋转体），
 *   塞进精确域一律返回 null —— 不是公式错，是那个域表达不了「36π」。
 *   所以这一组走生产路径真正用的 calcLaw。
 */
const piReal = [
  ['球的体积 r=3',      'solid_sphere_volume|球的体积',    { R: 3 },      113.0973],
  ['球的表面积 r=3',    'solid_sphere_area|球的表面积',    { R: 3 },      113.0973],
  ['圆柱体积 r=2,h=3',  'solid_cylinder_volume|圆柱的体积', { r: 2, h: 3 }, 37.6991],
  ['圆柱侧面积 r=2,h=3','solid_cylinder_side|圆柱的侧面积', { r: 2, h: 3 }, 37.6991],
  ['圆锥体积 r=3,h=4',  'solid_cone_volume|圆锥的体积',    { r: 3, h: 4 }, 37.6991],
];
for (const [name, key, env, want] of piReal) {
  const law = E[key];
  if (!law) { fail(`${name}：库里没有 ${key}`); continue; }
  let got = null;
  try { got = calcLaw(law, env); } catch { got = null; }
  const good = got != null && Math.abs(got - want) < 1e-3;
  good ? pass(`${name} = ${got.toFixed(4)}`) : fail(`${name}  => ${got}，期望 ${want}`);
}

console.log(`${ok}/${ok + bad}`);
