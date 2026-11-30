/**
 * 两道开放题，测建模层的极限在哪。
 *
 * 题一（电梯）：结构不唯一 —— 有没有匀速段，要自己判断。
 *              能不能把「我选了哪个分支」写成一条可自动验的假设？
 * 题二（雨滴）：参数全给，但**模型本身不够**。
 *              开放题的真难点不是算不出，是不知道该用哪个模型。
 */
import { qty, dimOf, addEq, addGiven, addAssume, addRange, derive, verify } from './world_model.js';
import { physModel, registerLaw, applicable, typicalRange } from './phys_model.js';

let pass = 0, fail = 0;
const ok = (n, c, e = '') => { if (c) { pass++; console.log(`  ✓ ${n}`); } else { fail++; console.log(`  ✗ ${n}${e ? '  ← ' + e : ''}`); } };
const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* ═══════════════════════════════════════════════════════════
 * 题一：30 层楼的电梯，从 1 楼到 30 楼要多久？
 * ═══════════════════════════════════════════════════════════ */
console.log('\n══════ 题一：电梯运行时间 ══════');
console.log('  30 层 × 层高 3.2 m = 96 m；电梯最高 2.5 m/s，加/减速度 0.8 m/s²');
console.log('  开放点：没人告诉你「先加速到最高速再匀速」还是「加速完立刻减速」。');

function liftModel({ H = 96, vmax = 2.5, a = 0.8 } = {}) {
  const w = physModel('science:physics:classical');
  addGiven(w, 'H', H, 'm');
  addGiven(w, 'vmax', vmax, 'm/s');
  addGiven(w, 'a_acc', a, 'm/s^2');
  addGiven(w, 'v0', 0, 'm/s');

  // 分支判断：先按「有匀速段」建模，把「确实有匀速段」写成一条假设。
  // 假设不成立 → 分支选错了，模型自己会报警。
  // 加速段走过的距离：由速度-位移关系反解
  registerLaw(w, 'phys_kin_v_x', { rename: { v: 'vmax', v0: 'v0', a: 'a_acc', x: 'x_acc' }, only: ['x'] });
  // 加速段用时：由位移-时间关系反解 t
  registerLaw(w, 'phys_kin_x_t', { rename: { x: 'x_acc', v0: 'v0', a: 'a_acc', t: 't_acc' }, only: ['t'] });
  // 匀速段长度 = 总高 − 两端加速段
  addEq(w, 'x_cruise', 'H - 2 * x_acc');
  // 匀速段用时：平均速度就是 vmax
  registerLaw(w, 'phys_avg_v_def', { rename: { v_avg: 'vmax', x: 'x_cruise', t: 't_cruise' }, only: ['t'] });
  // 总时间 = 两段加速 + 匀速
  addEq(w, 't_total', '2 * t_acc + t_cruise');
  return w;
}

const w1 = liftModel();
const r1 = derive(w1);
console.log(`  x_acc=${r1.env.x_acc.toFixed(3)} m  t_acc=${r1.env.t_acc.toFixed(3)} s  x_cruise=${r1.env.x_cruise.toFixed(2)} m  t_total=${r1.env.t_total.toFixed(2)} s`);
ok('加速段距离 3.906 m', near(r1.env.x_acc, 6.25 / 1.6, 1e-9), `实得 ${r1.env.x_acc}`);
ok('加速段用时 3.125 s', near(r1.env.t_acc, 2.5 / 0.8, 1e-9), `实得 ${r1.env.t_acc}`);
ok('总时间 ≈ 41.5 s', near(r1.env.t_total, 6.25 + (96 - 7.8125) / 2.5, 1e-9), `实得 ${r1.env.t_total}`);

addRange(w1, 't_total', { min: 20, max: 90, why: '30 层电梯几十秒是常识' });
addRange(w1, 'x_cruise', { min: 0, max: 200, why: '匀速段不可能比楼还高' });
addAssume(w1, 'x_cruise > 0', '确实存在匀速段（否则该换成全程加减速的分支）');
const v1 = verify(w1, r1);
console.log(`  验证：${v1.summary}`);
ok('电梯这道题全过', v1.failed === 0 && v1.unknown === 0, v1.summary);

// 关键：楼太矮时，「有匀速段」这个分支就错了，假设自动报警
console.log('\n  ── 把楼缩到 6 m（低于两端加速段 7.81 m），假设该不成立 ──');
const w1b = liftModel({ H: 6 });
addAssume(w1b, 'x_cruise > 0', '确实存在匀速段');
const v1b = verify(w1b);
const bad = v1b.checks.find(c => c.kind === 'assume');
console.log(`  x_cruise = ${derive(w1b).env.x_cruise.toFixed(3)} m，假设 ${bad.pass ? '通过' : '不通过'}`);
ok('楼太矮时「有匀速段」假设自动不成立', bad.pass === false);
ok('不用人盯，分支选错会自己报警', v1b.ok === false);

/* ═══════════════════════════════════════════════════════════
 * 题二：2000 m 高的云里掉下一滴雨，会砸死人吗？
 *
 * 上一版这一节靠人填 `addRange(...,{min:0,max:15})` —— 那 15 是人脑子里的常识。
 * 这一版一个字都不填：空气有阻力、雨滴该多快，全从义原里查。
 * ═══════════════════════════════════════════════════════════ */
console.log('\n══════ 题二：雨滴会砸死人吗 ══════');
console.log('  2000 m 云层，雨滴落地的速度是多少？');
console.log('  开放点：没人告诉你该不该考虑空气阻力 —— 这才是真难点。');

function rainNoDrag({ h = 2000 } = {}) {
  const w = physModel('science:physics:classical');
  addGiven(w, 'h', h, 'm');
  addGiven(w, 'v0', 0, 'm/s');
  // 先天真地用匀变速公式算：v² = 2gh
  registerLaw(w, 'phys_kin_v_x', { rename: { v: 'v_imp', v0: 'v0', a: 'g', x: 'h' }, only: ['v'] });
  return w;
}

const w2 = rainNoDrag();
const r2 = derive(w2);
const vImp = r2.env.v_imp;
console.log(`  无阻力模型：v = ${vImp.toFixed(1)} m/s = ${(vImp * 3.6).toFixed(0)} km/h`);
ok('无阻力模型算出约 198 m/s', near(vImp, Math.sqrt(2 * 9.8 * 2000), 1e-6), `实得 ${vImp}`);

console.log('\n  ── 系统自己查：这个模型还能用吗 ──');
const app = applicable(w2, 'phys_air_drag|空气阻力');
console.log(`  模型用到的法则：${app.used.join('、')}`);
console.log(`  ${app.zh}会让这些失效：${app.breaks.join('、')}`);
console.log(`  → ${app.verdict}`);
ok('系统自己发现 phys_kin_v_x 被空气阻力打破', app.broken.includes('phys_kin_v_x'));
ok('没有任何人提醒它「空气有阻力」', app.broken.length > 0);

console.log('\n  ── 系统自己查：那该是多少 ──');
const tr = typicalRange(w2, 'v_imp', 'phys_raindrop|雨滴', 'terminal_speed');
console.log(`  雨滴终端速度：${tr.min}~${tr.max} ${tr.unit}`);
console.log(`  出处：${w2.checks.at(-1).src}`);
ok('范围是从库里查的，不是人填的', tr.ok === true && tr.min === 6 && tr.max === 9);

const v2 = verify(w2, r2);
const rg = v2.checks.find(c => c.kind === 'range');
console.log(`  范围检查：${rg.pass ? '通过' : '不通过'}（实得 ${vImp.toFixed(1)}，上限 ${tr.max}）`);
ok('范围检查判不通过', rg.pass === false);
ok('检查结果带出处，能追溯到哪条义原', !!rg.src && rg.src.includes('phys_raindrop'));

console.log(`\n  差 ${(vImp / tr.max).toFixed(1)} 倍 → 阻力绝对不能忽略`);
ok('差了 20 倍以上', vImp / tr.max > 15);

console.log('\n  ── 拿错模型下结论 ──');
const mDrop = (4 / 3) * Math.PI * Math.pow(0.001, 3) * 1000;
const ek = 0.5 * mDrop * vImp * vImp;
console.log(`  雨滴质量 ≈ ${(mDrop * 1e6).toFixed(2)} mg，落地动能 ≈ ${ek.toFixed(4)} J`);
console.log(`  → 结论「不砸死人」是**对的**（0.08 J 打在皮肤上没感觉）`);
ok('错模型居然给出了对的结论', ek < 1);
console.log('  ⚠ 这就是最危险的情况：**只看结论，模型错了也发现不了。**');
console.log('    速度 198 m/s 荒谬到不可能，但结论恰好对 —— 中间量错了，结论蒙对了。');
console.log('    所以验证必须验**中间量**，不能只验结论。');

console.log('\n══════ 极限在哪 ══════');
console.log('  题一能做完：结构判断可以写成假设（x_cruise > 0），选错分支自动报警。');
console.log('  题二做不完：能发现模型不够（范围检查不通过），但补不上（缺变加速度积分）。');
console.log('  ✓ 已补：空气有阻力、雨滴该多快 —— 现在是查出来的，不是人填的。');
console.log('    applicable(w, \'phys_air_drag|空气阻力\') → 报出 phys_kin_v_x 被打破');
console.log('    typicalRange(w, \'v_imp\', \'phys_raindrop|雨滴\', \'terminal_speed\') → 6~9 m/s，带出处');
console.log('  ⚠ 仍缺：applicable 只说「有冲突」，说不清冲突多大。');
console.log('    1 m 高落下也报冲突，但那时阻力只差几个百分点，不影响结论。');
console.log('    「大到什么程度」要靠数量级判，而数量级又依赖典型值 —— 典型值库现在只有 1 条。');

console.log(`\n${pass}/${fail}  ${fail === 0 ? '全过' : '有挂'}`);
process.exit(fail === 0 ? 0 : 1);
