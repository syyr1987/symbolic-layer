/**
 * 出口完整性验收（R-P35）
 *
 * 查法：set(symbols) − set(calc.keys())，逐条判「该不该给」。
 * 为什么需要这个文件：出口不全不报错、不算错，只在「正好问到那个方向」时
 *   静默说「凑不出」—— 看上去像「这条法则不支持」，实际是「没写」。
 * 眼睛看 form 里的符号看不出这个差集，必须机器查。
 *
 * 三分判据：
 *   ① 可解且唯一        → 必须有出口，本文件逐个验数值
 *   ② 丢根 / 不适定     → 必须没有出口，且 calc_note 写清为什么
 *   ③ 恒约掉            → 必须没有出口
 */
import { calcPhys, setSememes, physLaw } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

let pass = 0, fail = 0;
const ok = (m) => { pass++; console.log('  ✓ ' + m); };
const no = (m) => { fail++; console.log('  ✗ ' + m); };

const chk = (label, law, bind, want, tol = 1e-6) => {
  const r = calcPhys(law, bind);
  if (!r.ok) return no(`${label} —— ${r.reason}`);
  const got = r.value;
  const good = Math.abs(got - want) <= tol * Math.max(1, Math.abs(want));
  good ? ok(`${label}  got=${got}`) : no(`${label}  got=${got} want=${want}`);
};

console.log('── 一、所有法则：symbols 里有、calc 里没的，必须都有交代 ──');
// 明确不给的清单（丢根/不适定/恒约掉），改这里就是改判据，必须同时改 calc_note
const DELIBERATE = {
  'phys_kin_theta_t': ['t'],        // 二次方程丢根
  'phys_shm_x_t': ['omega', 't', 'phi'],   // ω 不适定；t 用 acos 丢根；φ 与 -φ 同 cos 至少两解。φ 必给（无退化出口，R-P39）
  'phys_proj_x': ['theta'],   // θ 符号需求与 t 重合互抢；θ=0 时不可辨识；θ 必给（无退化出口，R-P39）
  'phys_proj_y': ['theta'],   // 同 proj_x
  'phys_proj_v': ['theta'],   // 同 proj_x
  'phys_mech_energy': ['m'],        // 两边都有 m，恒约掉
  // 碰撞通解只给正解，不给反解：等质量时 u1≡v2、u2≡v1，碰前速度不可辨识（R-P09 宁可不给）。
  //   两条法则各只有一个出口，是因为 u1/u2 的符号需求完全相同 —— 放一条里会被字典序抢先。
  'phys_collision_u1': ['m1', 'v1', 'm2', 'v2', 'e_rest'],
  'phys_collision_u2': ['m1', 'v1', 'm2', 'v2', 'e_rest'],
  /* ── 常量：题面从不给，反解它没有意义 ──
     这类量在 symbols 里是为了让表达式能求值（引擎按名字查常量表），
     不是为了当未知数解。列进来是「交代」，不是「缺口」。 */
  'phys_photon_energy': ['c'],          // 光速常量
  'phys_photoelectric': ['hp'],        // 普朗克常量（同族另一条给了 hp 出口，这里没给）
  'phys_ideal_gas_law': ['R_gas'],    // 普适气体常量 8.31
  'phys_molecular_count': ['NA'],     // 阿伏伽德罗常量 6.02e23
  'phys_molecular_mass': ['NA'],
  /* ── 简谐运动的速度：t 和 φ 只作输入 ──
     和 phys_shm_x_t 同一个理由：sin 一个值对应两个相位，反解 t 丢根；
     φ 与 π-φ 同 sin，单凭一个速度值分不出来，必须题面给。 */
  'phys_shm_v_t': ['t', 'phi'],
  /* ── 能级跃迁：hp、c 是常量，E_m/E_n 是「哪两个能级」这个前提 ──
     hp、c 和 phys_photon_energy 同一个理由：常量只作输入，反解它没有意义。
     E_m、E_n 不进出口，是因为「求某一个能级」在物理上不是好问法：
     题面给了 ΔE 和其中一个能级才求得出另一个，而哪个是高能级判不出来（符号全靠题面），
     反解出口只能给出「绝对值相等、正负待定」的伪答案。
     能级本身由 phys_hydrogen_level 从 n 算，那才是它该走的路。 */
  'phys_energy_level_transition': ['hp', 'c', 'E_m', 'E_n'],
};
for (const [k, v] of Object.entries(ENT)) {
  const fc = v.for_calc;
  if (!String(fc || '').startsWith('phys_')) continue;
  if (!v.calc || typeof v.calc !== 'object') continue;
  const syms = Object.keys(v.symbols || {});
  const outs = Object.keys(v.calc);
  const miss = syms.filter(s => !outs.includes(s));
  const delib = DELIBERATE[fc] || [];
  const unexpected = miss.filter(s => !delib.includes(s));
  if (unexpected.length) no(`${fc} 有未交代的缺口 ${unexpected.join(',')}`);
  const stale = delib.filter(s => !miss.includes(s));
  if (stale.length) no(`${fc} 的 DELIBERATE 过期了：${stale.join(',')} 已经有出口`);
  if (!unexpected.length && !stale.length) ok(`${fc} 出口完整（${outs.length} 个${miss.length ? '，故意不给 ' + miss.join('/') : ''}）`);
}

console.log('\n── 一之二、积分类法则：没有 calc，检查网不能因此漏掉它 ──');
// 第一段用 `!v.calc` 就 continue，integral 法则会整条跳出检查 —— 那就等于新加的法则没人管。
//   积分法则没有代数反解（表达式不能当未知数解），但它有结构，结构错了照样静默算错。
let nInt = 0;
for (const [k, v] of Object.entries(ENT)) {
  if (!String(v.for_calc || '').startsWith('phys_')) continue;
  if (!v.def || v.def.kind !== 'integral') continue;
  nInt++;
  const D = v.def, syms = Object.keys(v.symbols || {});
  const bad = [];
  if (!D.of || !syms.includes(D.of)) bad.push(`被积函数符号 ${D.of} 不在 symbols`);
  if (!D.var || !syms.includes(D.var)) bad.push(`积分变量 ${D.var} 不在 symbols`);
  if (!D.result || !syms.includes(D.result)) bad.push(`结果 ${D.result} 不在 symbols`);
  if (D.from !== undefined && typeof D.from !== 'number' && !syms.includes(D.from)) bad.push(`下限 ${D.from} 不在 symbols`);
  if (D.to !== undefined && typeof D.to !== 'number' && !syms.includes(D.to)) bad.push(`上限 ${D.to} 不在 symbols`);
  if (D.plus && !syms.includes(D.plus)) bad.push(`常数项 ${D.plus} 不在 symbols`);
  if (v.calc) bad.push('integral 法则不该再写 calc（两条路并存就是 R-P39）');
  if (!/不给|反解|表达式/.test(v.calc_note || '')) bad.push('calc_note 没说清为什么不给反解');
  bad.length ? no(`${v.for_calc} ${bad.join('；')}`) : ok(`${v.for_calc} 结构完整（∫ ${D.of} d${D.var}，${D.from}→${D.to}，出 ${D.result}${D.plus ? ' + ' + D.plus : ''}）`);
}
if (nInt === 0) no('一条积分类法则都没有 —— 微积分接进来了却没有法则走它');
else ok(`积分类法则 ${nInt} 条，全在检查网内`);

console.log('\n── 二、故意不给的必须写明理由 ──');
for (const fc of Object.keys(DELIBERATE)) {
  const L = physLaw(fc);
  const cn = (L && L.calc_note) || '';
  const hasWhy = /不给|不适定|丢根|约掉/.test(cn);
  hasWhy ? ok(`${fc} calc_note 说明了为什么不给`) : no(`${fc} 缺 calc_note 说明`);
}

console.log('\n── 三、正解回归（补出口不许改原有行为）──');
chk('work W: F10 s5 θ0', 'phys_work', { F: 10, s: 5, theta: 0 }, 50);
chk('work W: F10 s10 θ60', 'phys_work', { F: 10, s: 10, theta: 60 }, 50);
chk('incline Fgx: m2 g10 θ30', 'phys_incline_component', { m: 2, g: 10, theta: 30 }, 10);
chk('incline N: m2 g10 θ60', 'phys_incline_normal', { m: 2, g: 10, theta: 60 }, 10);
chk('static fmax: μ.5 N20', 'phys_static_limit', { mu: 0.5, N: 20 }, 10);
chk('shm x: A.1 ω2 t0', 'phys_shm_x_t', { A: 0.1, omega: 2, t: 0, phi: 0 }, 0.1);
chk('proj v: v0 15 g10 t2', 'phys_proj_v', { v0: 15, g: 10, t: 2, theta: 0 }, 25);
chk('workE W: m2 v1 0 v2 10', 'phys_work_energy', { m: 2, v1: 0, v2: 10 }, 100);
chk('newton3 F_ba: F_ab 5', 'phys_newton3', { F_ab: 5 }, -5);
chk('theta_t: ω0 2 α2 t3', 'phys_kin_theta_t', { omega0: 2, alpha: 2, t: 3 }, 15);
chk('impulse_mom F: m2 v10 v0 0 t5', 'phys_impulse_momentum', { m: 2, v: 10, v0: 0, t: 5 }, 4);
chk('momcons u_common', 'phys_momentum_conservation', { m1: 1, v1: 2, m2: 1, v2: -2 }, 0);

console.log('\n── 四、反解（补之前全部报「凑不出」）──');
chk('work θ: W50 F10 s10', 'phys_work', { W: 50, F: 10, s: 10 }, 60);
chk('work θ: 负功 W-50 → 120°', 'phys_work', { W: -50, F: 10, s: 10 }, 120);
chk('incline m: Fgx10 g10 θ30', 'phys_incline_component', { Fgx: 10, g: 10, theta: 30 }, 2);
chk('incline g: Fgx10 m2 θ30', 'phys_incline_component', { Fgx: 10, m: 2, theta: 30 }, 10);
chk('incline θ: Fgx10 m2 g10', 'phys_incline_component', { Fgx: 10, m: 2, g: 10 }, 30);
chk('normal m: N10 g10 θ60', 'phys_incline_normal', { N: 10, g: 10, theta: 60 }, 2);
chk('normal g: N10 m2 θ60', 'phys_incline_normal', { N: 10, m: 2, theta: 60 }, 10);
chk('normal θ: N10 m2 g10', 'phys_incline_normal', { N: 10, m: 2, g: 10 }, 60);
chk('static μ: fmax10 N20', 'phys_static_limit', { fmax: 10, N: 20 }, 0.5);
chk('static N: fmax10 μ.5', 'phys_static_limit', { fmax: 10, mu: 0.5 }, 20);
chk('shm A: x.1 ω2 t0', 'phys_shm_x_t', { x: 0.1, omega: 2, t: 0, phi: 0 }, 0.1);
chk('proj v0: v25 g10 t2', 'phys_proj_v', { v: 25, g: 10, t: 2, theta: 0 }, 15);
chk('proj t: v25 v0 15 g10', 'phys_proj_v', { v: 25, v0: 15, g: 10, theta: 0 }, 2);
chk('proj g: v25 v0 15 t2', 'phys_proj_v', { v: 25, v0: 15, t: 2, theta: 0 }, 10);
chk('workE m: W100 v1 0 v2 10', 'phys_work_energy', { W: 100, v1: 0, v2: 10 }, 2);
chk('newton3 F_ab: F_ba -5', 'phys_newton3', { F_ba: -5 }, 5);
chk('theta_t ω0: θ15 α2 t3', 'phys_kin_theta_t', { theta: 15, alpha: 2, t: 3 }, 2);
chk('theta_t α: θ15 ω0 2 t3', 'phys_kin_theta_t', { theta: 15, omega0: 2, t: 3 }, 2);
chk('impulse_mom m: F4 t5 v10', 'phys_impulse_momentum', { F: 4, t: 5, v: 10, v0: 0 }, 2);
chk('momcons m1', 'phys_momentum_conservation', { m2: 1, v1: 2, v2: -2, u1: 0, u2: 0 }, 1);
chk('mech g: v1 0 h1 5 v2 10 h2 0', 'phys_mech_energy', { v1: 0, h1: 5, v2: 10, h2: 0 }, 10);
chk('grav G', 'phys_gravitation', { F: 6.674e-11, m1: 1, m2: 1, r: 1 }, 6.674e-11);
chk('gsurf G', 'phys_g_surface', { g: 10, r: 1e7, M: 6e24 }, 10 * 1e14 / 6e24);

console.log('\n── 五、反解自洽：解出来代回去必须回到原值 ──');
const th = calcPhys('phys_work', { W: 50, F: 10, s: 10 }).value;
const back = calcPhys('phys_work', { F: 10, s: 10, theta: th }).value;
Math.abs(back - 50) < 1e-9 ? ok(`θ=${th.toFixed(4)}° 回代 W=${back.toFixed(6)}`) : no(`θ 回代不自洽 ${back}`);
const m1 = calcPhys('phys_momentum_conservation', { m2: 2, v1: 3, v2: -1, u1: 1, u2: 0 }).value;
const pBack = m1 * 3 + 2 * -1;
const pAfter = m1 * 1 + 2 * 0;
Math.abs(pBack - pAfter) < 1e-9 ? ok(`m1=${m1} 代回碰前=${pBack} 碰后=${pAfter}`) : no(`动量反解不自洽`);

console.log(`\n结果：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
