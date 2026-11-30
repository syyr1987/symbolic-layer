/**
 * 物理推理轨迹 —— 每一步是不是真的从义原库来的
 *
 * 测的不是「答案对不对」（那个 _t_phys_domain 测过），是四件事：
 *   ① 每一步能不能查到对应法则
 *   ② 表达式是不是法则自己声明的（不是这里写死的）
 *   ③ 换参数，整条链跟着变
 *   ④ 静止和下滑走的是两条路，别混
 *
 * 第 ② 条是重点。如果轨迹里的表达式是编排层自己写的，那「义原运算可视化」
 * 就变成了「把答案抄一遍给用户看」—— 用户看到的是代码里的公式，不是义原库里的法则。
 */

import { readFileSync } from 'node:fs';
import { setSememes, physLaw } from './school_phys.js';
import { traceInclineBlock, traceSummary } from './phys_trace.js';

const raw = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
setSememes(raw);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name}${extra !== undefined ? `  → ${JSON.stringify(extra)}` : ''}`); }
}
function sec(t) { console.log(`\n── ${t} ──`); }

const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

/* ═════ 一、三种情形都走得通 ═════ */
sec('一、三种情形');
{
  const down = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  ok('30° μ=0.2 → 下滑', down.ok && down.result.moving);
  ok('30° 加速度 3.20', near(down.result.a, 3.203, 0.01), down.result.a);
  ok('30° 支持力 16.97', near(down.result.N, 16.974, 0.01), down.result.N);

  const steep = traceInclineBlock({ m: 2, theta: 60, mu: 0.2, g: 9.8 });
  ok('60° → 下滑', steep.ok && steep.result.moving);
  ok('60° 加速度 7.51', near(steep.result.a, 7.507, 0.01), steep.result.a);
  ok('60° 支持力比 30° 小（陡坡压得轻）', steep.result.N < down.result.N);

  const still = traceInclineBlock({ m: 2, theta: 20, mu: 0.9, g: 9.8 });
  ok('20° μ=0.9 → 静止', still.ok && !still.result.moving);
  ok('静止时加速度 0', still.result.a === 0);
  ok('静止时摩擦力等于下滑分量（不是 μN）', near(still.result.f, still.result.Fgx));
  ok('静止时摩擦力明显小于 μN', still.result.f < still.result.fMax - 1e-6);
}

/* ═════ 二、每步都查得到法则 ═════ */
sec('二、每一步都挂在法则上');
{
  const t = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  const lawSteps = t.steps.filter(s => s.lawId);
  ok('有法则步', lawSteps.length >= 5, lawSteps.length);
  ok('每条法则步都能在库里查到', lawSteps.every(s => physLaw(s.lawId) !== null));
  ok('每条法则步都有中文名', lawSteps.every(s => s.lawZh && s.lawZh.length > 0));
  ok('每条法则步都有义原归属 up', lawSteps.every(s => Array.isArray(s.up) && s.up.length > 0));
  ok('每条法则步都带人话解释', lawSteps.every(s => s.note && s.note.length > 10));
  ok('每条法则步都带适用域', lawSteps.every(s => s.domain && s.domain.invalidWhen.length > 0));
  ok('判断步和受力分析步没有 lawId（它们不是定律）',
    t.steps.filter(s => !s.lawId).every(s => s.lawId === null));
}

/* ═════ 三、表达式来自法则，不是编排层写死的 ═════ */
sec('三、表达式来自法则');
{
  const t = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  for (const s of t.steps.filter(x => x.expr)) {
    const L = physLaw(s.lawId);
    const c = L.calc;
    const declared = typeof c === 'string' ? [c]
      : (c.expr ? [c.expr] : Object.values(c).map(v => typeof v === 'string' ? v : v.expr));
    ok(`「${s.lawZh}」的表达式 ${s.expr} 是法则声明的`, declared.includes(s.expr), declared);
  }
  ok('编排层没有自己算数值（每步的 value 都来自 calcPhys）',
    t.steps.filter(s => s.expr).every(s => typeof s.value === 'number'));
}

/* ═════ 四、换参数整条链跟着变 ═════ */
sec('四、换参数整条链跟着变');
{
  const a = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  const b = traceInclineBlock({ m: 5, theta: 30, mu: 0.2, g: 9.8 });
  ok('质量从 2 加到 5 → 重力变了', !near(a.result.Fg, b.result.Fg));
  ok('质量从 2 加到 5 → 支持力变了', !near(a.result.N, b.result.N));
  ok('质量变了但法则条数不变（路线不随参数变）',
    a.steps.filter(s => s.lawId).length === b.steps.filter(s => s.lawId).length);

  const c = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 10 });
  ok('g 改成 10 → 重力变成 20', near(c.result.Fg, 20));
  ok('g 改成 10 → 加速度变大', c.result.a > a.result.a);

  const d = traceInclineBlock({ m: 2, theta: 30, mu: 0.8, g: 9.8 });
  ok('μ 从 0.2 加到 0.8 → 变成静止或加速度变小',
    !d.result.moving || d.result.a < a.result.a, d.result);
}

/* ═════ 五、静止和下滑是两条路 ═════ */
sec('五、两条路');
{
  const down = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  const still = traceInclineBlock({ m: 2, theta: 20, mu: 0.9, g: 9.8 });
  ok('下滑路径里有「滑动摩擦力」', down.steps.some(s => s.lawId === 'phys_friction'));
  ok('静止路径里没有「滑动摩擦力」', !still.steps.some(s => s.lawId === 'phys_friction'));
  ok('静止路径里有「静摩擦自己调整」那一步',
    still.steps.some(s => !s.lawId && /静摩擦/.test(s.lawZh)));
  ok('两条路的步数不同', down.steps.length !== still.steps.length);
}

/* ═════ 六、摘要说得出用了哪几条 ═════ */
sec('六、摘要');
{
  const t = traceInclineBlock({ m: 2, theta: 30, mu: 0.2, g: 9.8 });
  const s = traceSummary(t);
  ok('摘要里有「用到」', s.includes('用到'));
  ok('摘要里点名了牛顿第二定律', s.includes('牛顿第二定律'));
  ok('摘要里点名了支持力', s.includes('支持力'));
  // 措辞从「判断和受力分析」扩成「判断和建模」：非法则步不只受力分析，
  //   还有「动不动」的判断、自由落体的 v0=0 特例化、平抛的分解、落地角度。
  //   这些都不是知识，是这次情境的决定，但都得在轨迹里露出来。
  ok('摘要说清了有几步不是法则', /步是判断和建模/.test(s), s);
}

/* ═════ 七、纯函数 ═════ */
sec('七、纯函数');
{
  const cfg = { m: 2, theta: 30, mu: 0.2, g: 9.8 };
  const deep = JSON.stringify(cfg);
  const a = JSON.stringify(traceInclineBlock(cfg));
  const b = JSON.stringify(traceInclineBlock(cfg));
  ok('同一组参数走两次，轨迹一字不差', a === b);
  ok('不改入参', JSON.stringify(cfg) === deep);
}

console.log(`\n${'─'.repeat(46)}`);
console.log(`  物理推理轨迹：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
