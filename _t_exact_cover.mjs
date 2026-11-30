/**
 * 精确域覆盖率 —— 三档口径，不是两档。
 *
 * ══════════ 为什么口径要改 ══════════
 *
 * 原来是两档：「能精确算出具体形式」和「算不出」。
 *   算不出的全算失败，于是 42 条被记成「缺口」。
 *
 * 主人 11-25 纠正：「怎么停不住？解题都不需要算尽的而是取表示精确，
 *   小数反而是不够精确，落地的时候才算的」。
 *   —— 那 42 条里绝大多数不是缺口，是我把「容器装不下」说成了「数学没有精确形式」。
 *
 * 所以现在是三档：
 *   ① 化简到底   给出 R 或 Complex —— 分数、根式、π 的幂、特殊角、复数
 *   ② 保留形式   给出 Inert —— sin(37°)、ln(2)、2^√2。**这不是失败**，
 *                它比 0.6018 更精确，因为信息一点没丢
 *   ③ 真算不出   抛错 —— 只有这档才是缺口
 *
 * ══════════ 取值怎么给 ══════════
 *
 * 每个出口的 symbols 造一组值，跑一遍。取值用 3 和 5 轮换，
 *   因为 2 太容易撞上特殊角（sin(rad(30)) 是特殊角，sin(rad(37)) 不是），
 *   全给 2 会把真实分布掩盖掉。
 *
 * 这个数字只用来观察趋势，不是验收门槛 —— 每道真题的取值不同，
 *   覆盖率高低不直接等于能力高低。真正的验收在 _t_real_*.mjs。
 */
import fs from 'node:fs';
import { evalExprExact } from './sememe_calc.js';
import { isR, isC, isInert, vStr } from './exact_value.js';

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = raw.entries;

let a = 0, b = 0, c = 0;
const gaps = [];

/** 造一组取值。用 3 和 5 轮换，避开 2 这种容易撞特殊角的数。 */
function envFor(symbols) {
  const env = {};
  const pool = ['3', '5', '7', '11', '13'];
  let i = 0;
  for (const k of Object.keys(symbols || {})) env[k] = pool[i++ % pool.length];
  return env;
}

/** 把一个出口的所有表达式取出来（calc 可能是字符串、{expr}、数组、对象）。 */
function exprsOf(c) {
  const out = [];
  const push = (v) => {
    if (typeof v === 'string') { out.push(v); return; }
    if (Array.isArray(v)) { v.forEach(push); return; }
    if (v && typeof v === 'object' && typeof v.expr === 'string') out.push(v.expr);
  };
  push(c);
  return out;
}

const rows = [];
for (const [id, e] of Object.entries(E)) {
  if (!e || e.world !== 'science:math') continue;
  if (!e.calc) continue;
  const ex = exprsOf(e.calc);
  if (!ex.length) continue;
  const env = envFor(e.symbols);
  let hit = 0, keep = 0, err = 0, lastErr = '';
  for (const s of ex) {
    try {
      const v = evalExprExact(s, env);
      if (isR(v) || isC(v)) hit++;
      else if (isInert(v)) keep++;
      else err++;
    } catch (er) { err++; lastErr = er.message; }
  }
  rows.push({ id, hit, keep, err, lastErr, ex: ex[0] });
  if (err) { c++; gaps.push({ id, ex: ex[0], why: lastErr.slice(0, 70) }); }
  else if (keep) b++;
  else a++;
}

const total = a + b + c;
const pct = (x) => ((x / total) * 100).toFixed(1);
console.log(`═══ 数学出口精确域覆盖（${total} 条）═══`);
console.log(`① 化简到底（R / Complex）  ${String(a).padStart(4)}  ${pct(a)}%`);
console.log(`② 保留精确形式（Inert）    ${String(b).padStart(4)}  ${pct(b)}%`);
console.log(`③ 真算不出（抛错）         ${String(c).padStart(4)}  ${pct(c)}%`);
console.log(`\n「不丢信息」= ①+② = ${a + b} 条，${pct(a + b)}%`);

if (gaps.length) {
  console.log(`\n═══ ③ 真算不出的 ${gaps.length} 条 ═══`);
  for (const g of gaps) console.log(`  ${g.id.padEnd(30)} ${g.ex.slice(0, 34).padEnd(36)} ${g.why}`);
}

/* 抽查：惰性档里都长什么样，确认保留的是「该保留的」而不是「什么都保留」。 */
const keeps = rows.filter(r => r.keep && !r.err).slice(0, 6);
if (keeps.length) {
  console.log('\n═══ ② 抽查（这些不是失败，是保留）═══');
  for (const k of keeps) {
    try {
      const v = evalExprExact(k.ex, envFor(E[k.id].symbols));
      console.log(`  ${k.id.padEnd(28)} ${k.ex.slice(0, 30).padEnd(32)} → ${vStr(v)}`);
    } catch { /* 上面已经统计过了 */ }
  }
}
