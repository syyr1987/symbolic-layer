/**
 * 合规验证 —— 「改义原，行为跟着变」。
 *
 * 不是测「跑通没有」，是测「知识到底存在哪」。
 * 每一处改动只动义原数据，代码一行不改；行为变了才算知识在数据里。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S0 = createSemanticLayer().sememes;
const clone = () => {
  const c = JSON.parse(JSON.stringify(S0));
  return c;
};
const lawsOf = S => lawsFrom(S, ['plane_', 'thm_', 'prop_'])
  .filter(l => /congruent|similar|para_quad|rect_quad|rhombus_quad|square_quad/.test(l.key));
const run = (S, goal, facts) =>
  prove(goal, facts, lawsOf(S), { maxDepth: 6, maxNodes: 50000, sememes: S });

const P_FACTS = ['para_ll(AB,CD)', 'para_ll(BC,AD)'];
const R_FACTS = [...P_FACTS, 'sq(A,B,9)', 'sq(B,C,16)', 'sq(A,C,25)'];

function show(tag, r, want) {
  const ok = r.ok === want;
  console.log(`${ok ? '✓' : '✗'} ${tag}  → ok=${r.ok}（期望 ${want}）| ${r.nodes ?? 0} 节点 | ${r.reason || (r.steps||[]).map(s=>s.by).join(' / ')}`);
  return ok;
}

let allOk = true;

// ── 基线 ──
console.log('【基线】');
allOk &= show('para_quad', run(S0, 'para_quad(A,B,C,D)', P_FACTS), true);
allOk &= show('ang_right', run(S0, 'ang_right(A,B,C)', ['sq(A,B,9)','sq(B,C,16)','sq(A,C,25)']), true);
allOk &= show('rect_quad', run(S0, 'rect_quad(A,B,C,D)', R_FACTS), true);

// ── 实验 1：删掉 para_quad 的 def.parts ──
console.log('\n【实验 1】删掉 para_quad 的 def.parts —— 定义没了，还能不能推出来？');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'para_quad') delete E[k].def;
  const r = run(S, 'para_quad(A,B,C,D)', P_FACTS);
  allOk &= show('para_quad（无定义）', r, false);
}

// ── 实验 2：把 para_quad 的定义改错（只要求一组对边平行）──
console.log('\n【实验 2】把 para_quad 的定义改成「只要 AB∥CD」—— 反例该变正例');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'para_quad') E[k].def.parts = ['para_ll(?p?q, ?r?s)'];
  // 反例：只有一组对边平行 —— 基线是 false，定义放宽后应该变 true
  allOk &= show('para_quad（放宽定义）', run(S, 'para_quad(A,B,C,D)', ['para_ll(AB,CD)']), true);
}

// ── 实验 3：删掉 ang_right 的 def.calc ──
console.log('\n【实验 3】删掉 ang_right 的 def.calc —— 直角还判得出来吗？');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'ang_right') delete E[k].def.calc;
  const r = run(S, 'ang_right(A,B,C)', ['sq(A,B,9)','sq(B,C,16)','sq(A,C,25)']);
  // 没有 calc 之后只剩 parts（三条 sq），parts 全在事实里 → 会误判成 true。
  // 这不是 bug，是「定义被抽掉了，剩下什么就按什么算」。要的是节点数变多或理由变。
  console.log(`   ok=${r.ok} | ${r.nodes ?? 0} 节点 | ${r.reason || (r.steps||[]).map(s=>s.by).join(' / ')}`);
  const changed = r.nodes !== 0 || r.ok !== true;
  console.log(changed ? '   ✓ 行为变了（不再是 0 节点直接算出）' : '   ✗ 行为没变');
  allOk &= changed;
}

// ── 实验 4：删掉 para_ll 的 argLine ──
console.log('\n【实验 4】删掉 para_ll 的 argLine —— 等价写法还认不认？');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'para_ll') delete E[k].argLine;
  // DA 和 AD 不再归一 → 第二条 part 查不到 → 推不出来
  const r = run(S, 'para_quad(A,B,C,D)', ['para_ll(AB,CD)', 'para_ll(BC,AD)']);
  allOk &= show('para_quad（无 argLine）', r, false);
}

// ── 实验 5：删掉 para_quad 的 layer ──
console.log('\n【实验 5】删掉 para_quad 的 layer:derived —— STRUCT 剪枝该失效（节点数暴涨）');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'para_quad') delete E[k].layer;
  // 目标带 3 个未知点，逼它枚举
  const r = run(S, 'para_quad(A,B,C, ?x,?y,?z)', P_FACTS);
  const base = run(S0, 'para_quad(A,B,C, ?x,?y,?z)', P_FACTS);
  console.log(`   基线 ${base.nodes ?? 0} 节点 / ok=${base.ok}  →  无 layer ${r.nodes ?? 0} 节点 / ok=${r.ok}`);
  const changed = (r.nodes ?? 0) > (base.nodes ?? 0) * 3;
  console.log(changed ? '   ✓ 节点数暴涨，剪枝确实靠 layer' : '   ✗ 节点数没明显变化');
  allOk &= changed;
}

// ── 实验 6：删掉 rhombus_quad 的 def.calc ──
console.log('\n【实验 6】删掉 rhombus_quad 的 def.calc —— 邻边相等这条就不查了');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'rhombus_quad') delete E[k].def.calc;
  // 反例：平行四边形但邻边 4≠5。
  //   没了 calc，parts 里的 sq(A,B, ?v1) 带个没绑定的值变量，既不在事实里也推不出来，
  //   于是整体退回 null → 走搜索。观察点不是「变成 true」，是「不再 0 节点直接算出」。
  const base = run(S0, 'rhombus_quad(A,B,C,D)', ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,4)','sq(B,C,5)']);
  const r = run(S, 'rhombus_quad(A,B,C,D)', ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,4)','sq(B,C,5)']);
  console.log(`   基线 ${base.nodes ?? 0} 节点「算出不成立」 → 无 calc ${r.nodes ?? 0} 节点「推不出来」`);
  const changed = (r.nodes ?? 0) > (base.nodes ?? 0) || (r.reason || '') !== (base.reason || '');
  console.log(changed ? '   ✓ 行为变了（不再是义原算出来的）' : '   ✗ 行为没变');
  allOk &= changed;
}

// ── 实验 7：把 square_quad 的 rect_quad 这条 part 删掉 ──
console.log('\n【实验 7】删掉 square_quad 的 rect_quad —— 菱形也该被判成正方形了');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'square_quad')
    E[k].def.parts = E[k].def.parts.filter(x => !x.startsWith('rect_quad'));
  // 菱形（无直角）：邻边相等，但两个角不是 90°。删掉矩形条件后会误判成正方形
  const r = run(S, 'square_quad(A,B,C,D)',
    ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,13)','sq(B,C,13)','sq(A,C,16)']);
  console.log(`   菱形 → ok=${r.ok}（期望 true 才算「行为变了」）| ${r.nodes ?? 0} 节点`);
  allOk &= r.ok === true;
}

// ── 实验 8：把 rhombus_quad 的 calc 改成恒真 ──
console.log('\n【实验 8】把 rhombus_quad 的 calc 改成 1 == 1 —— 任何平行四边形都成菱形');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'rhombus_quad') E[k].def.calc = '1 == 1';
  const r = run(S, 'rhombus_quad(A,B,C,D)', ['para_ll(AB,CD)','para_ll(BC,AD)','sq(A,B,4)','sq(B,C,5)']);
  console.log(`   反例（4≠5）→ ok=${r.ok}（期望 true）| ${r.nodes ?? 0} 节点`);
  allOk &= r.ok === true;
}

console.log(`\n${allOk ? '全部通过' : '有失败项'}`);
process.exit(allOk ? 0 : 1);
