/**
 * _t_bio_respire.mjs —— 呼吸章可算部分的验收
 *
 * 呼吸章只有一处教材给了公式：p.47「技能训练·测量和计算肺活量」。
 * 而那一处恰好是 OCR 乱码：
 *
 *   原文：「如果用 C 代表圆气球的最大周长,则圆气球的体积=1/6XCV13.14」
 *
 * `X` 是乘号，`V` 应该是上标 3，`13.14` 应该是 `÷3.14²`。这四样没一样是确定的。
 * 靠人眼猜没用——拿球体体积公式对撞才能定读法：
 *
 *   C = 2πr  →  r = C/(2π)  →  V = 4/3·π·r³ = C³/(6π²)
 *
 * 所以正确读法是 V = C³ ÷ (6 × 3.14²)。模型里两条路各算一遍，差必须是浮点误差。
 *
 * 这个测试盯四件事：
 *   ① 读法对：教材公式与球体公式同解（这是对 OCR 的机器校验）
 *   ② 关系对：体积随周长的三次方变，不是线性
 *   ③ 改参数能重算
 *   ④ 老实：教材没给标准肺活量值，模型不许假装能判断「够不够」
 */
import { solve, audit } from './bio/model.mjs';
import { VITAL_CAPACITY } from './bio/respire_model.mjs';
import { runChain, getChain, COVERAGE } from './bio/registry.mjs';
import { understand } from './bio/understand.mjs';

let pass = 0, fail = 0;
const bad = [];
function ok(name, cond, extra = '') {
  if (cond) pass++;
  else { fail++; bad.push(name + (extra ? `  (${extra})` : '')); }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* ══════════ 一、读法对：教材公式 ≡ 球体公式 ══════════ */

console.log('══ 一、教材那个乱码公式怎么读 ══');
const r = solve(VITAL_CAPACITY);
const e = r.env;

/* 这是全篇最要紧的一条断言：两条路必须同解。
   教材的 C³/(6×3.14²) 和球体的 4/3·π·r³ 是两条独立路径——
   一条直接把 C 代进立方，一条先求 r 再立方。
   同解说明「V 是 C 的三次方」这个读法成立；
   要是 OCR 其实是 C²，两条路就差一个数量级，这里立刻炸。 */
ok('教材公式与球体公式同解（对 OCR 的机器校验）',
  near(e.两式之差_mL, 0, 1e-6), `差 ${e.两式之差_mL}`);

ok('半径 = 周长 / (2×3.14)', near(e.半径_cm, 60 / 6.28, 1e-6));
ok('体积 = 60³ / (6×3.14²) = 3651.26 毫升',
  near(e.体积_mL, 216000 / (6 * 3.14 * 3.14), 1e-6));
ok('体积换算成升 = 3.65 升', near(e.体积_L, e.体积_mL / 1000, 1e-9));

/* ══════════ 二、三次方关系 ══════════ */

console.log('\n══ 二、体积随周长三次方变，不是线性 ══');
/* 线性的话周长 ×2 体积也 ×2；三次方是 ×8。这一条能直接把「线性」排除掉。 */
const r2 = solve(VITAL_CAPACITY, { 气球周长: 120 });
ok('周长 ×2 → 体积 ×8（三次方，不是线性）',
  near(r2.env.体积_mL / e.体积_mL, 8, 1e-6), `${r2.env.体积_mL / e.体积_mL}`);

const r11 = solve(VITAL_CAPACITY, { 气球周长: 66 });
ok('周长 +10% → 体积 +33.1%（1.1³ = 1.331）',
  near(r11.env.体积_mL / e.体积_mL, 1.331, 1e-6));

/* 误差放大：量周长差 1 厘米，体积差 5%。
   这就是「气球法只能粗测」的量化理由，不是一句「不太准」。 */
const r61 = solve(VITAL_CAPACITY, { 气球周长: 61 });
const pct = (r61.env.体积_mL / e.体积_mL - 1) * 100;
ok('周长差 1 厘米 → 体积差 5.08%（误差被放大）',
  near(pct, 5.08, 0.01), `${pct.toFixed(2)}%`);

/* ══════════ 三、改参数能重算 ══════════ */

console.log('\n══ 三、改周长能重算（不是背答案）══');
for (const c of [40, 50, 60, 70, 80]) {
  const rr = solve(VITAL_CAPACITY, { 气球周长: c });
  ok(`周长 ${c} cm → 体积 ${Math.round(c ** 3 / (6 * 3.14 * 3.14))} 毫升`,
    near(rr.env.体积_mL, c ** 3 / (6 * 3.14 * 3.14), 1e-6));
  ok(`周长 ${c} cm → 两式仍同解`, near(rr.env.两式之差_mL, 0, 1e-6));
}

/* ══════════ 四、参数不许编 ══════════ */

console.log('\n══ 四、参数不许编 ══');
const noSrc = [];
const assumed = [];
for (const [k, p] of Object.entries(VITAL_CAPACITY.parm)) {
  if (!p.src && !p.assumed) noSrc.push(k);
  if (p.assumed) assumed.push(k);
  if (typeof p.val !== 'number') noSrc.push(`${k}(无数值)`);
  if (!p.unit && !p.dimensionless) noSrc.push(`${k}(无单位)`);
}
ok('每个参数都有出处或标了假设', noSrc.length === 0, noSrc.join('、'));
ok('只有气球周长是假设值，3.14 是教材写的',
  assumed.length === 1 && assumed[0] === '气球周长', assumed.join('、'));

const a = audit(VITAL_CAPACITY);
ok('audit 无 issue', a.issues.length === 0, a.issues.join('；'));

/* ══════════ 五、走完整链路 ══════════ */

console.log('\n══ 五、走完整链路 ══');
ok('链已注册', !!getChain('q:vital-capacity'));
const out = runChain('q:vital-capacity');
ok('结果里每个量都是有限数', out.results.every(x => Number.isFinite(x.value)));
ok('验算通过', out.verified === true);
ok('答案交代了 OCR 乱码怎么读', /乱码|OCR|1\/6XCV13\.14/.test(out.answer));
ok('答案交代了三次方关系', /三次方/.test(out.answer));
ok('答案老实说教材没给标准值', /没给.*标准|回答不了/.test(out.answer), out.answer.slice(-40));
ok('答案里不许出现内部变量名', !/两式之差_mL|体积_mL|半径_cm/.test(out.answer));

/* ══════════ 六、路由 ══════════ */

console.log('\n══ 六、路由 ══');
const HIT = [
  '用气球测肺活量，周长60厘米是多少毫升？',
  '肺活量怎么算？',
  '怎么用气球测肺活量？',
];
for (const q of HIT) {
  const rr = understand(q);
  ok(`命中 q:vital-capacity：${q}`, rr.chainId === 'q:vital-capacity', rr.chainId || rr.type);
}
/* 不许抢肺泡的题：「肺泡」里含「肺」，但问的是气体交换，不是测肺活量。 */
const rrAlv = understand('肺泡为什么适合进行气体交换？');
ok('不许抢肺泡的题', rrAlv.chainId !== 'q:vital-capacity', rrAlv.chainId || rrAlv.type);

/* ══════════ 七、缺口要老实 ══════════ */

console.log('\n══ 七、缺口要老实 ══');
ok('模型 gap 说清没有标准值', /标准值/.test(VITAL_CAPACITY.gap));
ok('模型 gap 说清气球法只是粗估', /粗略|粗测|不规则/.test(VITAL_CAPACITY.gap));
ok('覆盖表写明气体成分表 OCR 丢失',
  (COVERAGE.notComputable || []).some(x => x.system === '呼吸' && /OCR/.test(x.why)));
ok('覆盖表写明肺活量无标准值',
  (COVERAGE.notComputable || []).some(x => x.system === '呼吸' && /标准值/.test(x.why)));

/* ══════════ 汇总 ══════════ */

console.log('\n' + '═'.repeat(52));
console.log(`通过 ${pass} / ${pass + fail}`);
if (fail) {
  console.log('失败项：');
  for (const b of bad) console.log('  ✗ ' + b);
  process.exitCode = 1;
} else {
  console.log('呼吸章可算部分：全绿。');
}
