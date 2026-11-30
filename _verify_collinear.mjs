/**
 * 合规验证 —— 「改义原，行为跟着变」（共线这一族）。
 *
 * 只动义原数据，代码一行不改。行为变了才算知识在数据里。
 *
 * 这一族是求值器加 `+` `-` 的第一个用户，所以要额外盯一件事：
 * 判据的「零」必须是真零，不能是靠数值碰巧凑出来的。
 * 三点共线是恒等式问题（16S² 展开后系数全为零），不是采样。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S0 = createSemanticLayer().sememes;
const clone = () => JSON.parse(JSON.stringify(S0));
const lawsOf = S => lawsFrom(S, ['plane_', 'thm_', 'prop_'])
  .filter(l => /congruent|similar|para_quad|rect_quad|rhombus_quad|square_quad|collinear/.test(l.key));
const run = (S, goal, facts) =>
  prove(goal, facts, lawsOf(S), { maxDepth: 6, maxNodes: 50000, sememes: S });

let allOk = true;
function show(tag, r, want) {
  const ok = r.ok === want;
  console.log(`${ok ? '✓' : '✗'} ${tag}  → ok=${r.ok}（期望 ${want}）| ${r.nodes ?? 0} 节点 | ${r.reason || (r.steps || []).map(s => s.by).join(' / ')}`);
  allOk &= ok;
  return r;
}
const chk = (tag, cond) => {
  console.log(`${cond ? '✓' : '✗'} ${tag}`);
  allOk &= cond;
};

/* ══ 基线 ══ */
console.log('── 基线：面积为零就是共线 ──');
// A(0,0) B(1,0) C(3,0)：v1=sqAB=1 v2=sqBC=4 v3=sqAC=9
const COLL = ['sq(A,B,1)', 'sq(B,C,4)', 'sq(A,C,9)'];
show('共线 0-1-3', run(S0, 'collinear(A,B,C)', COLL), true);
// 3-4-5 直角三角形：v1=25 v2=16 v3=9，16S²=576
show('反例：3-4-5 直角（不共线）', run(S0, 'collinear(A,B,C)', ['sq(A,B,25)', 'sq(B,C,16)', 'sq(A,C,9)']), false);
// 等边三角形 16S²=768
show('反例：等边三角形', run(S0, 'collinear(A,B,C)', ['sq(A,B,16)', 'sq(B,C,16)', 'sq(A,C,16)']), false);
// 中间点换人：C(0,0) A(1,0) B(3,0) → v1=sqCA=1 v2=sqAB=4 v3=sqCB=9，同一个式子照样 0
show('共线：换中间点（v=1,4,9 换名）', run(S0, 'collinear(A,B,C)', ['sq(A,B,4)', 'sq(B,C,9)', 'sq(A,C,1)']), true);
// 退化：B 与 A 重合（v1=0）
show('退化：两点重合（sqAB=0）', run(S0, 'collinear(A,B,C)', ['sq(A,B,0)', 'sq(B,C,4)', 'sq(A,C,4)']), true);
// 第三边未知：定义层算不了（calc 返回 null），退回搜索，搜索也没链。
//   注意 prove 顶层把「推不出」报成 ok=false，三值只活在定义层内部 ——
//   区别在 reason 文案：「算出不成立」对「知识网络连不出这条链」。
//   这不是共线的问题，是所有义原共同的顶层语义，记在这里免得下次当 bug 查。
{
  const r = run(S0, 'collinear(A,B,C)', ['sq(A,B,1)', 'sq(B,C,4)']);
  chk(`第三边未知 → 退回搜索，不是算出「不共线」（ok=${r.ok}，reason=${r.reason}）`,
    r.ok !== true && /连不出这条链/.test(r.reason || ''));
}

/* ══ 实验 1：改判据的右边 —— 正例立刻垮 ══ */
console.log('\n── 实验 1：calc 的 `== 0` 改成 `== 1` ──');
{
  const S = clone();
  for (const k of Object.keys(S)) if (S[k] && S[k].pred === 'collinear')
    S[k].def.calc = S[k].def.calc.replace('== 0', '== 1');
  show('共线正例不再成立', run(S, 'collinear(A,B,C)', COLL), false);
}

/* ══ 实验 2：只留一半算式（去掉减号那半）══ */
console.log('\n── 实验 2：算式只留前半（去掉 `− (v1²+v2²+v3²)`）──');
{
  const S = clone();
  for (const k of Object.keys(S)) if (S[k] && S[k].pred === 'collinear')
    S[k].def.calc = '2 * ?v1 * ?v2 + 2 * ?v2 * ?v3 + 2 * ?v3 * ?v1 == 0';
  // 1,4,9：前半 = 2(4+36+9) = 98 ≠ 0 → 共线判不出来
  show('共线正例不再成立', run(S, 'collinear(A,B,C)', COLL), false);
}

/* ══ 实验 3：换一条完全不相干的算式 —— 等腰被误判成共线 ══ */
console.log('\n── 实验 3：calc 换成 `?v1 == ?v2` ──');
{
  const S = clone();
  for (const k of Object.keys(S)) if (S[k] && S[k].pred === 'collinear')
    S[k].def.calc = '?v1 == ?v2';
  // 两边相等但不是共线（等腰 25,25,16）
  show('等腰被误判成共线', run(S, 'collinear(A,B,C)', ['sq(A,B,25)', 'sq(B,C,25)', 'sq(A,C,16)']), true);
}

/* ══ 实验 4：删掉一条 sq part —— 静态检查会挡，运行时也会变 ══ */
console.log('\n── 实验 4：删掉 `sq(?p,?r, ?v3)` ──');
{
  const S = clone();
  for (const k of Object.keys(S)) if (S[k] && S[k].pred === 'collinear')
    S[k].def.parts = ['sq(?p,?q, ?v1)', 'sq(?q,?r, ?v2)'];
  // ?v3 没绑 → calc 算不了 → 正例退回搜索，不再由定义直接算出
  const base = run(S0, 'collinear(A,B,C)', COLL);
  const r = run(S, 'collinear(A,B,C)', COLL);
  chk(`正例不再由定义直接算出（基线 ${base.nodes ?? 0} 节点 → 现在 ${r.nodes ?? 0} 节点，ok=${r.ok}）`,
    r.ok !== true || (r.nodes ?? 0) > (base.nodes ?? 0));
}

/* ══ 实验 5：删掉 layer:derived —— 只影响盲枚举剪枝 ══ */
console.log('\n── 实验 5：删掉 `layer: derived`（目标带未知点）──');
{
  const S = clone();
  for (const k of Object.keys(S)) if (S[k] && S[k].pred === 'collinear') delete S[k].layer;
  const G = 'collinear(A,B,C, ?x,?y,?z)';
  const base = run(S0, G, COLL);
  const r = run(S, G, COLL);
  chk(`节点数暴涨（基线 ${base.nodes ?? 0} → 现在 ${r.nodes ?? 0}）`, (r.nodes ?? 0) > (base.nodes ?? 0));
}

console.log(`\n${allOk ? '全部通过' : '有失败'}`);
process.exit(allOk ? 0 : 1);
