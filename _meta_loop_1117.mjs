/**
 * 元认知循环 —— 最小验证（2026-11-17）
 *
 * 要验证的一件事：长链能不能由系统自己走出来。
 *
 * 反例（不做）：人写死一条链
 *     f(-3/4) → 偶函数 → f(3/4) → 周期 → f(11/4) → 代入
 *   那是把流程写进代码，系统只是在执行。
 *
 * 这一版（做）：系统只知道两件事 ——
 *   ① 目标：让自变量落进定义域，落进去了才能代入
 *   ② 手上有哪些变换（从义原库读，不写死）
 *   每轮自己判「现在差什么、哪个变换能推进」，走到目标为止。
 *
 * 变换全部来自 core/sememes.json 的 kind:'operator' 条目：
 *   even_function      ?x -> -?x
 *   periodic_function  ?x -> ?x + ?T
 * 本文件不新增任何一条变换知识。要加新变换，往义原库里加，不改这里。
 *
 * 语言层的活（抽条件）在这版里是硬编码的，因为它不是本实验要验的东西：
 *   period=2 / even=true / 定义域 [2,3] / 表达式 5-2x / 求 f(-3/4)
 * 硬编码的地方都标了「语言层」，跑通之后再谈怎么从题面切。
 */
import { readFileSync } from 'fs';

const LIB = JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const E = LIB.entries;

/* ── 从义原库读出所有「操作型」义原 ──
 * 判据是 kind === 'operator' 且 def.calc 里有 '->'。
 * 不按名字挑，所以以后库里加一条新变换，这里自动就能用上。 */
const OPERATORS = Object.entries(E)
  .filter(([, v]) => v && v.kind === 'operator' && v.def && typeof v.def.calc === 'string' && v.def.calc.includes('->'))
  .map(([key, v]) => ({
    key,
    zh: v.zh,
    params: Array.isArray(v.params) ? v.params : [],
    // '?x -> -?x' 拆成 { from: '?x', to: '-?x' }
    ...(() => {
      const [from, to] = v.def.calc.split('->').map(s => s.trim());
      return { from, to };
    })(),
    note: v.def.note || '',
  }));

/* ── 变换表达式求值 ──
 * 只允许数字、四则、括号、小数点。其余一律拒绝 ——
 * 这里不能放开 eval，变换表达式来自数据文件，数据文件是可以被改的。 */
function evalExpr(expr, bind) {
  let s = String(expr);
  for (const [k, v] of Object.entries(bind)) s = s.split(k).join(`(${v})`);
  if (/\?/.test(s)) return null;                       // 还有没绑上的变量
  if (!/^[\d\s+\-*/().]+$/.test(s)) return null;       // 只允许算术
  try {
    const v = Function(`"use strict";return (${s})`)();
    return Number.isFinite(v) ? v : null;
  } catch { return null; }
}

/* ── 把一个义原实例化成若干「具体变换」 ──
 * 这一步是参数绑定，不是选择 —— 选哪个由下面的循环做。
 * 方向对称的变换（周期、偶函数）两个方向都实例化：
 *   周期 T=2 → 一条 +2、一条 −2
 *   偶函数   → 自反，一条就够（再走一次会回到原地，循环器自己会剪掉）
 */
function instancesOf(op, ctx) {
  const k = op.key;
  if (k.startsWith('even_function')) {
    if (!ctx.even) return [];
    return [{ bind: {}, label: '偶函数', why: 'f 是偶函数 ⟹ f(−x) = f(x)' }];
  }
  if (k.startsWith('periodic_function')) {
    if (ctx.period == null) return [];
    return [
      { bind: { '?T': ctx.period }, label: `周期 +${ctx.period}`, why: `f 的周期是 ${ctx.period} ⟹ f(x+T) = f(x)` },
      { bind: { '?T': -ctx.period }, label: `周期 −${ctx.period}`, why: `f 的周期是 ${ctx.period} ⟹ f(x−T) = f(x)` },
    ];
  }
  // 未知的操作型义原：按 params 里除了 ?x 之外的参数没法绑，先跳过。
  //   以后要加新变换（比如对称轴、反函数），在这里补绑定规则，或者在义原里
  //   把「参数从哪来」写清楚 —— 但**不要**在这里写死具体是哪条变换。
  return [];
}

const fmt = n => (Number.isInteger(n) ? String(n) : String(Math.round(n * 1e6) / 1e6));
const keyOf = n => String(Math.round(n * 1e9) / 1e9);

/* ── 循环本体 ──
 * BFS，但不是「搜证明链」，是「搜状态」：
 *   状态 = 当前自变量 x
 *   目标 = x 落进定义域
 *   动作 = 义原提供的变换
 * 每一轮系统自己问：我现在这个 x，能用哪些变换把它推进定义域？
 */
function solve(ctx, maxDepth = 6) {
  const inDomain = x => x >= ctx.domain[0] && x <= ctx.domain[1];
  const queue = [{ x: ctx.target, path: [] }];
  const seen = new Set([keyOf(ctx.target)]);

  while (queue.length) {
    const cur = queue.shift();

    if (inDomain(cur.x)) {
      const y = evalExpr(ctx.expr, { '?x': cur.x });
      return { ok: true, path: cur.path, x: cur.x, y, ops: OPERATORS.length };
    }
    if (cur.path.length >= maxDepth) continue;

    for (const op of OPERATORS) {
      for (const inst of instancesOf(op, ctx)) {
        const next = evalExpr(op.to, { ...inst.bind, '?x': cur.x });
        if (next == null) continue;
        const kk = keyOf(next);
        if (seen.has(kk)) continue;
        seen.add(kk);
        queue.push({
          x: next,
          path: [...cur.path, { op: op.zh, label: inst.label, why: inst.why, from: cur.x, to: next }],
        });
      }
    }
  }
  return { ok: false, reason: `从 ${fmt(ctx.target)} 出发，${maxDepth} 步内没走进定义域 [${ctx.domain}]` };
}

/* ══════════ 第 5 题 ══════════
 * 设 f(x) 是定义在 R 上且周期为 2 的偶函数，
 * 当 2≤x≤3 时 f(x)=5−2x，则 f(−3/4)=
 * 下面这些是「语言层」的产物，本实验硬编码。 */
const CTX = {
  period: 2,               // 语言层：从「周期为2」读出
  even: true,              // 语言层：从「偶函数」读出
  domain: [2, 3],          // 语言层：从「当2≤x≤3时」读出
  expr: '5 - 2*?x',        // 语言层：从「f(x)=5-2x」读出
  target: -3 / 4,          // 语言层：从「求 f(-3/4)」读出
};

console.log('\n═══ 元认知循环 · 第 5 题 ═══\n');
console.log(`义原库里的操作型义原：${OPERATORS.length} 条`);
for (const op of OPERATORS) console.log(`  · ${op.zh.padEnd(6)} ${op.from} -> ${op.to}   参数 ${op.params.join(' ')}`);
console.log();
console.log(`已知：周期 ${CTX.period}，偶函数 ${CTX.even}，定义域 [${CTX.domain}]，式 ${CTX.expr}`);
console.log(`目标：f(${fmt(CTX.target)})`);
console.log();

const r = solve(CTX);
if (!r.ok) {
  console.log('✗ 走不通：', r.reason);
  process.exit(1);
}

console.log('走出来的路（每一步由系统自己判，没有预设）：');
console.log(`  起点 x = ${fmt(CTX.target)}  —— 不在 [${CTX.domain}] 里，不能直接代入`);
for (const [i, s] of r.path.entries()) {
  const inD = s.to >= CTX.domain[0] && s.to <= CTX.domain[1];
  console.log(`  ${i + 1}. 用「${s.label}」：x = ${fmt(s.from)} → ${fmt(s.to)}`
    + `  ${inD ? '← 进定义域了' : '（还不在，继续）'}`);
  console.log(`     依据：${s.why}`);
}
console.log(`  终点 x = ${fmt(r.x)} ∈ [${CTX.domain}]，代入 ${CTX.expr}`);
console.log();
console.log(`f(${fmt(CTX.target)}) = ${fmt(r.y)}`);
console.log(`（第 5 题标准答案 −1/2）`);
console.log();

/* ══════════ 泛化检查：换参数、换条件，看是不是只会那一题 ══════════ */
const VARIANTS = [
  { name: '周期3，求 f(-5/2)',   ctx: { ...CTX, period: 3, target: -5 / 2 } },
  { name: '只有偶函数，无周期',   ctx: { ...CTX, period: null, target: -5 / 2 } },
  { name: '只有周期2，无偶函数',  ctx: { ...CTX, even: false, target: 7 } },
  { name: '周期4 + 偶函数，求 f(-5/4)', ctx: { ...CTX, period: 4, target: -5 / 4 } },
  // 下面这条**本来就无解**，故意留着：-13/4 ≡ 3/4 (mod 4)，而 [2,3] 里没有
  //   模 4 余 3/4 或 13/4 的数。循环器该报走不进去，不该硬凑一个值出来。
  { name: '周期4，求 f(-13/4)（无解，应报错）', ctx: { ...CTX, period: 4, target: -13 / 4 }, expectFail: true },
];

console.log('═══ 泛化检查 ═══\n');
for (const v of VARIANTS) {
  const rr = solve(v.ctx);
  if (!rr.ok) {
    console.log(`· ${v.name}\n    ✗ ${rr.reason}\n`);
    continue;
  }
  const chain = rr.path.map(s => s.label).join(' → ') || '（不用变换）';
  console.log(`· ${v.name}`);
  console.log(`    ${chain}`);
  console.log(`    x = ${fmt(v.ctx.target)} → ${fmt(rr.x)}，f = ${fmt(rr.y)}`);
  // 用「暴力枚举」独立核对：把 x 平移 k 个周期、翻不翻转，全试一遍，看有没有别的落点
  const cands = [];
  for (let k = -6; k <= 6; k++) {
    for (const flip of v.ctx.even ? [1, -1] : [1]) {
      const x = v.ctx.target * flip + (v.ctx.period || 0) * k;
      if (x >= v.ctx.domain[0] && x <= v.ctx.domain[1]) cands.push(x);
    }
  }
  const uniq = [...new Set(cands)];
  const ys = uniq.map(x => evalExpr(v.ctx.expr, { '?x': x }));
  console.log(`    暴力核对：能落进定义域的 x 有 ${uniq.length} 个 → f 值 ${[...new Set(ys.map(fmt))].join(' / ')}`);
  console.log();
}
