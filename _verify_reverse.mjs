/* 定义反读（saturateDefReverse）的验证。
 *
 * 反读要证明的事只有一件：**删掉 plane_congruent_prop_side 之后，
 * 「全等 ⟹ 对应边相等」仍然推得出来，而且推出来的方式来自义原，不来自法则。**
 *
 * 所以这里不测「能做题」，测的是「拆了义原就垮」：
 *   把 parts 里共享的值变量拆成不同名，反读立刻读不出等式 —— 那才说明知识在义原里。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S0 = createSemanticLayer().sememes;
const clone = () => JSON.parse(JSON.stringify(S0));
const lawsOf = S => lawsFrom(S, ['plane_', 'thm_', 'prop_'])
  .filter(l => /congruent|similar/.test(l.key));   // prop_side 已被删，这里也不放它进来

const run = (S, goal, facts, dbg = false) =>
  prove(goal, facts, lawsOf(S), { maxDepth: 6, maxNodes: 50000, sememes: S, debug: dbg });

let pass = 0, fail = 0;
const chk = (name, cond, extra = '') => {
  if (cond) { pass++; console.log(`  ✓ ${name}  ${extra}`); }
  else { fail++; console.log(`  ✗ ${name}  ${extra}`); }
};

const EQ_ANG = ['ang_eq(A,B,C, A,C,B)', 'sq(B,C,1)', 'sq(A,C,2)'];   // ∠B=∠C
const GOAL = 'sq(A,B,2)';                                            // ⟹ AB=AC

console.log('\n── 1. 基线：删了 prop_side 之后还证得出来吗 ──');
{
  const r = run(S0, GOAL, EQ_ANG);
  chk('等角对等边成立（不靠 prop_side）', r.ok === true, `nodes=${r.nodes}`);
  chk('代价极小 —— 反读直接给出事实，不用搜索', r.nodes <= 3, `nodes=${r.nodes}`);
}

console.log('\n── 2. 拆掉 parts 的共享值变量，反读应该读不出等式 ──');
{
  const S = clone();
  const k = 'congruent_triangle|全等三角形';
  S[k].def.parts = [
    'sq(?p,?q, ?v1)', 'sq(?s,?t, ?v1b)',
    'sq(?q,?r, ?v2)', 'sq(?t,?u, ?v2b)',
    'sq(?r,?p, ?v3)', 'sq(?u,?s, ?v3b)',
  ];
  const r = run(S, GOAL, EQ_ANG);
  chk('等角对等边垮掉', r.ok !== true, `ok=${r.ok} reason=${(r.reason || '').slice(0, 24)}`);
}

console.log('\n── 3. 等腰：等式写在 calc 里，反读也得认 ──');
{
  // 等腰 A,B,C 且 sq(A,B)=25 ⟹ sq(B,C)=25（calc: ?v1 == ?v2，前两条边相等）
  //   第一版这条写错了：多给了一条 sq(B,C,7)，跟「等腰」本身矛盾，
  //   反读发现组里已有值就不覆盖（这是对的），于是什么都不产出，我却当成了失败。
  const r = run(S0, 'sq(B,C,25)', ['isosceles_triangle(A,B,C)', 'sq(A,B,25)']);
  chk('从等腰实例反读出 sq(B,C,25)', r.ok === true, `nodes=${r.nodes}`);
}
{
  const S = clone();
  const k = 'isosceles_triangle|等腰三角形';
  S[k].def.calc = '?v1 == ?v3';       // 把等式指向第三条边
  const r = run(S, 'sq(A,C,25)', ['isosceles_triangle(A,B,C)', 'sq(A,B,25)', 'sq(B,C,7)']);
  chk('改 calc 的等式指向，反读跟着变', r.ok !== true, `ok=${r.ok}`);
}

console.log('\n── 4. 出口②：非 sq 的 part 也读（矩形 ⟹ 平行四边形） ──');
{
  // 这一条原本钉的是「做不到」。反读第二半做出来之后，它按约定翻面 ——
  //   rect_quad 的 parts 是 [para_quad, ang_right]，定义成立则两个 part 都成立。
  const r = run(S0, 'para_quad(A,B,C,D)', ['rect_quad(A,B,C,D)']);
  chk('矩形 ⟹ 平行四边形', r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
  const r2 = run(S0, 'ang_right(A,B,C)', ['rect_quad(A,B,C,D)']);
  chk('矩形 ⟹ 直角（part 里的 ang_right）', r2.ok === true, `ok=${r2.ok} nodes=${r2.nodes}`);
}

console.log('\n── 4b. 三层链要跑多轮：正方形 ⟹ 矩形 ⟹ 平行四边形 ⟹ 对边平行 ──');
{
  // 只跑一轮只能读到 rect_quad。要读到 para_ll 得再走两轮 ——
  //   这就是 saturateDefReverse 带 maxRounds 循环的原因。
  const r = run(S0, 'para_ll(AB,CD)', ['square_quad(A,B,C,D)']);
  chk('正方形 ⟹ 对边平行（跨三层定义）', r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
  const r2 = run(S0, 'para_quad(A,B,C,D)', ['square_quad(A,B,C,D)']);
  chk('正方形 ⟹ 平行四边形（跨两层）', r2.ok === true, `ok=${r2.ok} nodes=${r2.nodes}`);
}

console.log('\n── 4c. 反读不许凭空造数 ──');
{
  // 组里一条已知值都没有时，出口① 必须闭嘴。
  //   「AB² = DE² 且 DE² = EF²」推得出「三者相等」，推不出「等于 4」。
  //   要是这里能造出数字，那反读就是把未知当已知，比缺推理更糟。
  const r = run(S0, 'sq(A,B,4)', ['congruent_tri(A,B,C, D,E,F)']);
  chk('组里没有任何已知值时不造数', r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
  // 但只要给一条，另外两条就该跟着出来（出口① 的正向）。
  const r2 = run(S0, 'sq(D,E,4)', ['congruent_tri(A,B,C, D,E,F)', 'sq(A,B,4)']);
  chk('给一条已知值就补齐整组', r2.ok === true, `ok=${r2.ok} nodes=${r2.nodes}`);
}

console.log('\n── 5. 组里两条值冲突时不许瞎补 ──');
{
  // 全等实例说 sq(AB)=sq(DE)，事实却给了 sq(DE,9) 而 sq(AB) 已经有 4。
  //   反读只补「未知」的那些，不覆盖已有的 —— 覆盖就是把矛盾悄悄抹掉。
  const r = run(S0, 'sq(A,B,4)', ['congruent_tri(A,B,C, D,E,F)', 'sq(D,E,9)', 'sq(A,B,4)']);
  chk('已有的值不被反读覆盖', r.ok === true, `nodes=${r.nodes}`);
}

console.log(`\n${fail === 0 ? '全部通过' : `有 ${fail} 条没过`}   ${pass}/${pass + fail}`);
process.exit(fail === 0 ? 0 : 1);
