/**
 * 第十三批测试 —— `sin2` / `cos2` / `tan2` 同名不同义，改名收口。
 *
 * 改之前一个名字压在三种语义上：
 *   · 谓词 `sin2(P,Q,R,v)`       = sin²∠Q = v        （prove.js 登记 arity）
 *   · calc 函数 `cos2(a,b,c)`    = 余弦定理算 cos²∠   （calc_eval.js 的 FUNCS）
 *   · 数学记号 `sin2α`           = sin(2α) 二倍角     （school_trig.js）
 *
 * 前两个读起来是「sin 的平方」，第三个读起来是「sin 二倍角」—— 而写法一模一样。
 * 改名：谓词和 calc 函数都改成 `*_sq`，二倍角 `sin2α` 一个字不动（它是数学记号）。
 *
 * 这组测试要证明的不是「能跑」，是**边界划对了**：
 *   改到的确实改了、没改的确实没被误伤、旧名确实不再被认（不是「两种都能用」）。
 */
import fs from 'fs';
import { createSemanticLayer } from './loader.js';

import { prove, lawsFrom } from './prove.js';
import { evalCalc } from './calc_eval.js';
import * as TRIG from './school_trig.js';

const S = createSemanticLayer().sememes;
let ok = 0, bad = 0;
const chk = (tag, got, want) => {
  const pass = JSON.stringify(got) === JSON.stringify(want);
  if (pass) { ok++; console.log(`✓ ${tag}`); }
  else { bad++; console.log(`✗ ${tag}  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`); }
};

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
const E = raw;

/* ── 一、库里的名字 ── */
console.log('\n── 一、谓词条目改名 ──');
chk('sin_sq|正弦平方（谓词）存在', !!E['sin_sq|正弦平方（谓词）'], true);
chk('cos_sq|余弦平方（谓词）存在', !!E['cos_sq|余弦平方（谓词）'], true);
chk('tan_sq|正切平方（谓词）存在', !!E['tan_sq|正切平方（谓词）'], true);
chk('旧名 sin2|正弦平方（谓词）已不存在', E['sin2|正弦平方（谓词）'], undefined);
chk('旧名 cos2 / tan2 也已不存在',
  [E['cos2|余弦平方（谓词）'], E['tan2|正切平方（谓词）']], [undefined, undefined]);
chk('pred 字段跟着改（sin_sq）', E['sin_sq|正弦平方（谓词）'].pred, 'sin_sq');
// 原来写死 3878，每补一条义原就红一次 —— 那条断言想防的是「义原被误删」，
//   不是「不许加」。改成下限：低于 3878 才说明删漏了。
chk('条目总数不少于 3878（防误删，当前不设上限）',
  Object.keys(E).length >= 3878, true);

/* ── 二、法则里的引用 ── */
console.log('\n── 二、法则引用同步 ──');
chk('plane_trig_comp 的前提用 cos_sq(',
  E['plane_trig_comp|互余两角的正余弦关系'].premises.some(p => p.includes('cos_sq(')), true);
chk('plane_trig_comp 的结论用 sin_sq(',
  E['plane_trig_comp|互余两角的正余弦关系'].concludes.includes('sin_sq('), true);
chk('plane_trig_pythagorean 的前提用 sin_sq(',
  E['plane_trig_pythagorean|同角正余弦平方和为一'].premises.some(p => p.includes('sin_sq(')), true);
chk('plane_trig_pythagorean 的结论用 cos_sq(',
  E['plane_trig_pythagorean|同角正余弦平方和为一'].concludes.includes('cos_sq('), true);
chk('ang_eq 的 calc 用 cos_sq(',
  E['ang_eq|角相等'].def.calc.includes('cos_sq('), true);
chk('ang_eq 的 calc 显式判符号（cos_sign 相等）',
  /cos_sign\([^)]*\)\s*==\s*cos_sign\(/.test(E['ang_eq|角相等'].def.calc), true);
chk('ang_right 的 calc 一个代码函数都不用（勾股逆定理，纯算术）',
  !/(cos_sq|cos_sign|sq)\s*\(/.test(E['ang_right|直角'].def.calc), true);
chk('ang_supp2 的 calc 用 cos_sq(',
  E['ang_supp2|角互补'].def.calc.includes('cos_sq('), true);
chk('ang_supp2 的 calc 用「cos_sign 之和为零」判互补',
  /cos_sign\([^)]*\)\s*\+\s*cos_sign\([^)]*\)\s*==\s*0/.test(E['ang_supp2|角互补'].def.calc), true);
chk('全库再没有 calc 依赖 opp 运算符（符号判据已搬进义原）',
  Object.values(E).filter(v => v && v.def && typeof v.def.calc === 'string' && v.def.calc.includes(' opp ')).length, 0);
chk('三条 calc 里再没有旧名 cos2(',
  ['ang_eq|角相等', 'ang_right|直角', 'ang_supp2|角互补']
    .filter(k => E[k].def.calc.includes('cos2(')).length, 0);

/* ── 三、推得动 / 旧名推不动 ── */
console.log('\n── 三、新名能推，旧名不再被认 ──');
const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_', 'rule_']).filter(l => !l.applies_to);
const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

const G = ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(P,Q,4)'];
const rNew = run('sin_sq(P,Q,R,1/4)', G);
chk(`新名 sin_sq(P,Q,R,1/4) 正向推得动（ok=${rNew.ok}）`, rNew.ok === true, true);

let rOld = null;
try { rOld = run('sin2(P,Q,R,1/4)', G); } catch (e) { rOld = { ok: false, err: e.message }; }
chk(`旧名 sin2(P,Q,R,1/4) 推不动（ok=${rOld && rOld.ok}）`, !rOld || rOld.ok !== true, true);

const rCos = run('cos_sq(P,Q,R,1/4)', ['ang_right(P,R,Q)', 'sq(Q,R,1)', 'sq(P,Q,4)']);
chk(`cos_sq 也推得动，改名没把法则推崩（ok=${rCos.ok}）`, rCos.ok === true, true);

/* ── 四、calc 函数名 ── */
console.log('\n── 四、calc 函数名 ──');
// 2026-11-16：cos_sq 的公式从 fnCos2 搬进义原（cos_sq_def 的定义式），
//   求值器查 FUNCS 查不到就查义原定义表 —— 所以这里要把义原库传进去。
//   不传 sem 就等于「只有求值原语可用」，cos_sq 会算成 null（这是明确语义，不是 bug）。
chk('evalCalc 认 cos_sq(9,16,25) == 0（公式在义原里，不在代码里）',
  evalCalc('cos_sq(9,16,25) == 0', {}, {}, null, S), true);
chk('evalCalc 认不出旧名 cos2(9,16,25)', evalCalc('cos2(9,16,25) == 0', {}), null);

/* ── 五、二倍角没被误伤 ── */
console.log('\n── 五、二倍角 sin2α 一个字没动 ──');
chk('double_angle_sin 条目还在', !!E['double_angle_sin|正弦二倍角'], true);
chk('它的 calc_note 还是 sin2α = 2sinαcosα',
  E['double_angle_sin|正弦二倍角'].calc_note.startsWith('sin2α = 2sinαcosα'), true);
chk('trig_universal 的 calc 里 sin2 那一支还在',
  !!E['trig_universal|万能公式'].calc && 'sin2' in E['trig_universal|万能公式'].calc, true);

TRIG.setSememes(S);
const d = TRIG.askTrig('已知 sinα=3/5，求 sin2α');
const dInfo = d && d.ok ? `${d.kind} sin2=${TRIG.exactStr(d.values.sin2)}` : 'null';
chk(`中文题「已知 sinα=3/5，求 sin2α」照样算得出 24/25（${dInfo}）`,
  !!(d && d.ok === true && d.kind === '二倍角' && TRIG.exactStr(d.values.sin2) === '24/25'), true);

/* ── 六、变量名没被误改（谓词名 ≠ 变量名） ── */
console.log('\n── 六、变量名保留原样 ──');
const pyt = E['trig_pythagorean|同角三角函数平方关系'];
chk('trig_pythagorean 的 symbols.cos2 还是 cos2（它是变量名）', pyt.symbols.cos2, 'cos2');
chk('trig_pythagorean 的 calc.sin2 这个 key 还在（变量名，不是谓词）',
  'sin2' in pyt.calc, true);
chk('trig_pythagorean 的 calc.sin = sqrt(1 - cos2)（公式没被改名波及）',
  pyt.calc.sin, 'sqrt(1 - cos2)');

console.log(`\n${ok}/${ok + bad}`);
process.exit(bad ? 1 : 0);
