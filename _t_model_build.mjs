/**
 * 立式验证 —— 数学建模的机械部分能不能自动化
 *
 * 为什么做这个：
 *   _t_phys_gaokao_multi.mjs 跑出唯一一个 GAP：甲卷 24 第(2)问要自己列
 *   `340(41−t) = 100+20(t−10)`。我当时把它归成「求解器的事」，错了。
 *   实测：solveEquation('100 + 20*(T-10) = 340*(41-T)', 'T') → T = 39，
 *   求解器本来就能解。所以缺口不在求解，在**立式** —— 而这属于数学建模能力。
 *
 * 立式拆开是三件事：
 *   ① 选法则          —— 读题才知道用哪条，这是语义，归我
 *   ② 实例化表达式    —— 法则代入已知量、未知量保留，纯机械，可自动化
 *   ③ 令相等 / 消元    —— 两条都在表达同一个量，就令两边相等，纯机械，可自动化
 *
 * 这个文件验②③。②③通了，说明「义原层能立式」，缺的只是①的语义对齐。
 *
 * ── 一个必须记下来的坑 ──
 *   第一版拿 `form` 当模板，立刻挂了：phys_avg_v_def 的 form 写的是「v平均 = x/t」，
 *   v平均 是给人看的显示名，symbols 里的键是 v_avg。替换 v_avg 换不动 v平均，
 *   求解器拿到一个中文符号，报「能试的变形规则都用过了」。
 *   **form 是显示用的，calc 才是机器可读的方程模板** —— calc 里每个出口就是一个
 *   关于该量的表达式，符号名和 symbols 严格一致。立式必须走 calc。
 *
 * 跑法：node _t_model_build.mjs
 */
import { solveEquation, setSememes } from './solve.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
// 变形规则（eq_move_add 之类）挂在义原上，不注入的话求解器一条规则都没有，
//   表现为「能试的变形规则都用过了」—— 看着像能力不够，其实是没给规则。
setSememes(ENT);
const LAW = {};
for (const v of Object.values(ENT)) if (v.for_calc) LAW[v.for_calc] = v;

// ─────────────────────────────────────────────────────────────
// ② 实例化：从 calc 出口取表达式模板，已知的换数，换元的换表达式，其余留着
// ─────────────────────────────────────────────────────────────
/**
 * 把一条法则「关于某量 out 的表达式」实例化出来。
 *
 * @param {string} lawName  法则名
 * @param {string} out      要表达哪个量（必须是 calc 的键）
 * @param {object} known    已知量数值，如 {v0:20, a:0}
 * @param {object} subst    换元，如 {t:'T-10'} —— 这个 t 是「匀速段用时」，不是时刻 T
 * @returns {{ok:boolean, expr?:string, reason?:string}}
 */
function instCalc(lawName, out, known = {}, subst = {}) {
  const L = LAW[lawName];
  if (!L) return { ok: false, reason: `库里没有法则 ${lawName}` };
  if (!L.calc || typeof L.calc !== 'object') {
    return { ok: false, reason: `「${L.zh}」没有 calc 出口，立不了式` };
  }
  const tpl = L.calc[out];
  if (!tpl) {
    return { ok: false, reason: `「${L.zh}」没有「${out}」的出口，只能出 ${Object.keys(L.calc).join('/')}` };
  }

  let s = tpl;
  const all = { ...known, ...subst };
  // 按 key 长度倒序替换：先换 v0 再换 v，否则 v 会把 v0 拆成 (值)0。
  //   用 \b 卡词边界：不卡的话 t 会钻进 theta 里。
  for (const k of Object.keys(all).sort((a, b) => b.length - a.length)) {
    const v = all[k];
    const val = typeof v === 'number' ? String(v) : `(${v})`;
    s = s.replace(new RegExp('\\b' + k + '\\b', 'g'), val);
  }
  return { ok: true, expr: s };
}

// ─────────────────────────────────────────────────────────────
// ③ 令相等：两个表达式描述同一个量，就令它们相等
// ─────────────────────────────────────────────────────────────
const equate = (exprA, exprB) => `${exprA} = ${exprB}`;

// ─────────────────────────────────────────────────────────────
// 复现甲卷 24 第(2)问的立式过程
// ─────────────────────────────────────────────────────────────
console.log('═══ 立式验证：2024 全国甲卷 24 第(2)问 ═══\n');

let PASS = 0, FAIL = 0;
const chk = (label, got, want, tol = 1e-9) => {
  const good = Math.abs(got - want) <= tol * Math.max(1, Math.abs(want));
  if (good) { PASS++; console.log(`  ✓ ${label}  got=${got}`); }
  else { FAIL++; console.log(`  ✗ ${label}  got=${got} want=${want}`); }
};

console.log('① 选法则（语义，归我）：');
console.log('   匀速段位置 → phys_kin_x_t    （v0=20, a=0，t 是匀速段用时 T-10）');
console.log('   声波传播   → phys_avg_v_def  （v_avg=340，t 是传播用时 41-T）');
console.log('   共同量     → x（车距出发处的距离 = 声波走过的距离）\n');

console.log('② 实例化表达式（从 calc 出口取模板）：');
const e1 = instCalc('phys_kin_x_t', 'x', { v0: 20, a: 0 }, { t: 'T-10' });
const e2 = instCalc('phys_avg_v_def', 'x', { v_avg: 340 }, { t: '41-T' });
if (!e1.ok || !e2.ok) {
  console.log(`   ✗ ${e1.reason || e2.reason}`);
  process.exit(1);
}
console.log(`   phys_kin_x_t   → ${e1.expr}`);
console.log(`   phys_avg_v_def → ${e2.expr}\n`);

console.log('③ 加起点：匀速段从 100 m 处开始（加速段走过的）');
const e1off = `100 + ${e1.expr}`;
console.log(`   x = ${e1off}\n`);

console.log('④ 令相等（车的位置 = 声波走过的距离）：');
const eq = equate(e1off, e2.expr);
console.log(`   ${eq}\n`);

console.log('⑤ 交给求解器（未知量只有 T）：');
const r = solveEquation(eq, 'T');
console.log(`   → ${r.ok ? r.text : '失败：' + r.reason}\n`);
if (!r.ok) { FAIL++; }
else {
  const Tval = Number(r.solutions.find((s) => !s.general)?.value);
  chk('停笛时刻 T（官方解析：39 s）', Tval, 39);

  console.log('\n⑥ 回代求距离：');
  const s1 = solveEquation(`x = 100 + 20*(${Tval}-10)`, 'x');
  const s2 = solveEquation(`x = 340*(41-${Tval})`, 'x');
  if (s1.ok) chk('车侧算距离（官方答案：680 m）',
    Number(s1.solutions.find((s) => !s.general)?.value), 680);
  else { FAIL++; console.log(`  ✗ 车侧回代失败：${s1.reason}`); }
  if (s2.ok) chk('声波侧交叉验算（应同为 680 m）',
    Number(s2.solutions.find((s) => !s.general)?.value), 680);
  else { FAIL++; console.log(`  ✗ 声波侧回代失败：${s2.reason}`); }
}

console.log('\n' + '═'.repeat(64));
console.log(`结果：${PASS} 通过 / ${FAIL} 失败`);
console.log('═'.repeat(64));
console.log(`
这说明什么：
  ② 实例化、③ 加起点、④ 令相等、⑤ 求解、⑥ 回代 —— 全链机械可跑，一个数没手算。
  「义原层能立式」成立，卡的不是引擎能力，是第①步：
  **读题认出「哪两条法则在描述同一个量」**。那一步是语义对齐，归我。

  所以甲卷 24 那个 GAP 应当记成「数学建模能力缺语义对齐层」：
  不是「求解器做不到」（它能解），也不是「缺法则」（补法则补不了这个）。
`);
