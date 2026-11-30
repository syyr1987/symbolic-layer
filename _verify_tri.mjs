/**
 * 合规验证 —— 「改义原，行为跟着变」（等腰 / 等边这一族）。
 *
 * 只动义原数据，代码一行不改。行为变了才算知识在数据里。
 *
 * 这一族跟前面几族有个不一样的地方：定义里只点名前两条边，第三条不点。
 *   所以「第三边完全不给也能判」本身就是一条要验的性质 —— 如果哪天有人
 *   为了「更严谨」把三边都写进 parts，等腰的判定就会凭空多出一个前置条件。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S0 = createSemanticLayer().sememes;
const clone = () => JSON.parse(JSON.stringify(S0));
const lawsOf = S => lawsFrom(S, ['plane_', 'thm_', 'prop_'])
  .filter(l => /congruent|similar|para_quad|rect_quad|rhombus_quad|square_quad/.test(l.key));
const run = (S, goal, facts) =>
  prove(goal, facts, lawsOf(S), { maxDepth: 6, maxNodes: 50000, sememes: S });

function show(tag, r, want) {
  const ok = r.ok === want;
  console.log(`${ok ? '✓' : '✗'} ${tag}  → ok=${r.ok}（期望 ${want}）| ${r.nodes ?? 0} 节点 | ${r.reason || (r.steps || []).map(s => s.by).join(' / ')}`);
  return ok;
}
function changed(tag, base, r) {
  const ok = (r.nodes ?? 0) > (base.nodes ?? 0) || (r.reason || '') !== (base.reason || '');
  console.log(`${ok ? '✓' : '✗'} ${tag}  → 基线 ${base.nodes ?? 0} 节点 → 现在 ${r.nodes ?? 0} 节点 | ${r.reason || ''}`);
  return ok;
}

let allOk = true;

// ── 基线 ──
console.log('【基线】');
allOk &= show('等腰 AB=BC=5', run(S0, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,5)']), true);
allOk &= show('等腰 反例 AB=5,BC=6', run(S0, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,6)']), false);
allOk &= show('等腰 第三边不给', run(S0, 'isosceles_triangle(A,B,C)', ['sq(A,B,3k)', 'sq(B,C,3k)']), true);
allOk &= show('等边 4,4,4', run(S0, 'equilateral_triangle(A,B,C)', ['sq(A,B,4)', 'sq(B,C,4)', 'sq(A,C,4)']), true);
allOk &= show('等边 反例 4,4,5', run(S0, 'equilateral_triangle(A,B,C)', ['sq(A,B,4)', 'sq(B,C,4)', 'sq(A,C,5)']), false);

// ── 实验 1：把「两边相等」放宽成「两边都存在」 ──
console.log('\n【实验 1】把 isosceles_triangle 的 calc 改成 ?v1 == ?v1 —— 等于只要求两条边都量得出来');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'isosceles_triangle') E[k].def.calc = '?v1 == ?v1';
  allOk &= show('反例 AB=5,BC=6 该被误判成等腰',
    run(S, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,6)']), true);
}

// ── 实验 2：把 calc 里的 ?v1 换成 ?v3（第三边没被 parts 点名，绑不上） ──
console.log('\n【实验 2】把 isosceles_triangle 的 calc 改成 ?v1 == ?v3 —— 引用了没被 parts 绑定的变量');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'isosceles_triangle') E[k].def.calc = '?v1 == ?v3';
  const base = run(S0, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,5)']);
  const r = run(S, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,5)']);
  // ?v3 没被任何 part 绑 → evalTerm 拿不到值 → 整体 null → 退回搜索。
  //   观察点不是「变 false」，是「不再由义原 0 节点直接算出」。
  allOk &= changed('正例不再由义原算出', base, r);
}

// ── 实验 3：等边少写一条 part —— 对应的 ?v3 就绑不上 ──
console.log('\n【实验 3】删掉 equilateral_tri 里 sq(?p,?r,?v3) 这条 part —— 三边相等退化成一件事');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'equilateral_triangle')
    E[k].def.parts = E[k].def.parts.filter(x => !x.includes('?v3'));
  const base = run(S0, 'equilateral_triangle(A,B,C)', ['sq(A,B,4)', 'sq(B,C,4)', 'sq(A,C,5)']);
  const r = run(S, 'equilateral_triangle(A,B,C)', ['sq(A,B,4)', 'sq(B,C,4)', 'sq(A,C,5)']);
  allOk &= changed('反例 4,4,5 不再算出「不成立」', base, r);
}

// ── 实验 4：把等边的 && 改成只比前两条 ──
console.log('\n【实验 4】equilateral_triangle 的 calc 去掉 && ?v2 == ?v3 —— 等腰就被当成等边');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'equilateral_triangle') E[k].def.calc = '?v1 == ?v2';
  allOk &= show('反例 4,4,5 该被误判成等边',
    run(S, 'equilateral_triangle(A,B,C)', ['sq(A,B,4)', 'sq(B,C,4)', 'sq(A,C,5)']), true);
}

// ── 实验 5：加一条「没被 calc 引用的 sq part」—— 一点影响都没有 ──
console.log('\n【实验 5】给 isosceles_triangle 加一条 sq(?p,?r,?v3) part（calc 不引用 ?v3）—— 该完全没影响');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'isosceles_triangle')
    E[k].def.parts = ['sq(?p,?q, ?v1)', 'sq(?q,?r, ?v2)', 'sq(?p,?r, ?v3)'];
  const base = run(S0, 'isosceles_triangle(A,B,C)', ['sq(A,B,3k)', 'sq(B,C,3k)']);
  const r = run(S, 'isosceles_triangle(A,B,C)', ['sq(A,B,3k)', 'sq(B,C,3k)']);
  const same = r.ok === base.ok && (r.nodes ?? 0) === (base.nodes ?? 0);
  console.log(`   基线 ok=${base.ok} / ${base.nodes ?? 0} 节点  →  加 part 后 ok=${r.ok} / ${r.nodes ?? 0} 节点`);
  console.log(same
    ? '   ✓ 一模一样 —— 说明 calc 型定义里，sq part 只负责给 calc 绑变量，不是前置条件'
    : '   ✗ 变了，说明 sq part 也被当成了前置条件');
  allOk &= same;
}

// ── 实验 6：换成非 sq 的 part —— 立刻变成真的前置条件 ──
console.log('\n【实验 6】把 isosceles_triangle 的 parts 换成 [perp_ll, sq, sq] —— 非 sq 的 part 是真前置条件');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'isosceles_triangle')
    E[k].def.parts = ['perp_ll(?p?q,?q?r)', 'sq(?p,?q, ?v1)', 'sq(?q,?r, ?v2)'];
  // 事实里没有 AB⊥BC。加了这条 part，正例就该算不出来了。
  const r = run(S, 'isosceles_triangle(A,B,C)', ['sq(A,B,5)', 'sq(B,C,5)']);
  const ok = r.ok !== true;
  console.log(`   ok=${r.ok} / ${r.nodes ?? 0} 节点 | ${r.reason || ''}`);
  console.log(ok ? '   ✓ 正例不再成立 —— 非 sq 的 part 走的是「必须在事实里或在能推出来的集合里」' : '   ✗ 还是 true，非 sq 的 part 没生效');
  allOk &= ok;
}

// ── 实验 7：删掉 layer:derived —— STRUCT 剪枝失效，节点数暴涨 ──
console.log('\n【实验 7】删掉 isosceles_triangle 的 layer:derived —— 目标带未知点时就该开始盲枚举');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'isosceles_triangle') delete E[k].layer;
  const goal = 'isosceles_triangle(A,B,C, ?x,?y,?z)';   // 参数超长，逼它枚举
  const facts = ['sq(A,B,5)', 'sq(B,C,5)', 'sq(A,C,8)'];
  const base = run(S0, goal, facts);
  const r = run(S, goal, facts);
  const changed = (r.nodes ?? 0) > (base.nodes ?? 0) * 3;
  console.log(`   基线 ${base.nodes ?? 0} 节点  →  无 layer ${r.nodes ?? 0} 节点`);
  console.log(changed ? '   ✓ 节点数暴涨，剪枝确实靠 layer' : '   ✗ 节点数没明显变化');
  allOk &= changed;
}

console.log(allOk ? '\n全部通过' : '\n有失败项');
process.exit(allOk ? 0 : 1);
