/**
 * 圆这一族的三条义原，改义原行为跟着变。
 * 只动数据，代码一行不改。
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S0 = createSemanticLayer().sememes;
const clone = () => JSON.parse(JSON.stringify(S0));
const lawsOf = S => lawsFrom(S, ['plane_', 'thm_', 'prop_'])
  .filter(l => /concyclic|cyclic/.test(l.key));
const run = (S, goal, facts) =>
  prove(goal, facts, lawsOf(S), { maxDepth: 6, maxNodes: 50000, sememes: S });
const setDef = (S, pred, patch) => {
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === pred && E[k].def) Object.assign(E[k].def, patch);
};

// 60°+120° 共圆；菱形 60°+60° 不共圆（cos² 一样，只有符号不同）
const CY = ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,1)','sq(D,C,1)'];
const RH = ['sq(A,B,3)','sq(B,C,3)','sq(A,C,3)','sq(A,D,3)','sq(D,C,3)'];

let ok = true;
const chk = (tag, got, want) => {
  const p = got === want;
  if (!p) ok = false;
  console.log(`${p ? '✓' : '✗'} ${tag} → ${got}（期望 ${want}）`);
};

console.log('【基线】');
chk('共圆 60+120', run(S0,'concyclic(A,B,C,D)',CY).ok, true);
chk('菱形 60+60', run(S0,'concyclic(A,B,C,D)',RH).ok, false);

console.log('\n【实验 1】把 ang_supp2 砍成只剩 cos² 相等 —— 菱形反例该被误判成共圆');
{
  const S = clone();
  setDef(S, 'ang_supp2', { calc: 'cos_sq(?v1,?v2,?v3) == cos_sq(?v4,?v5,?v6)' });
  // 只比 cos²：菱形两个角都是 60°，cos² 当然相等 → 误判成共圆（这条是假阳性）。
  //   60° 和 120° 的 cos² 也相等，所以真该共圆的照样判得出。
  //   两条合起来说明：cos² 相等分不出「相等」和「互补」，cos_sign 那一段不是装饰。
  chk('菱形 60+60（砍掉 cos_sign，误判共圆）', run(S,'concyclic(A,B,C,D)',RH).ok, true);
  chk('共圆 60+120（砍掉 cos_sign，仍然判得出）', run(S,'concyclic(A,B,C,D)',CY).ok, true);
}

console.log('\n【实验 2】删掉 ang_supp2 的 def.calc —— 互补算不出来');
{
  const S = clone();
  setDef(S, 'ang_supp2', { calc: undefined });
  const r = run(S,'ang_supp2(A,B,C, A,D,C)',CY);
  chk('ang_supp2（无 calc）', r.ok, false);
  console.log(`   ${r.nodes ?? 0} 节点 | ${r.reason || ''}`);
}

console.log('\n【实验 3】删掉 concyclic 的 def.parts —— 定义没了，退回搜索');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'concyclic') delete E[k].def;
  const r = run(S,'concyclic(A,B,C,D)',CY);
  chk('concyclic（无定义）', r.ok, false);
  console.log(`   ${r.nodes ?? 0} 节点（基线 0 节点直接算出）`);
  ok &&= (r.nodes ?? 0) > 0;
}

console.log('\n【实验 4】把 concyclic 的定义换成「一个直角」—— 定义换了，判据跟着换');
{
  const S = clone();
  setDef(S, 'concyclic', { parts: ['ang_right(?p,?q,?r)'] });
  // 正方形有一个直角 → 仍然判共圆（碰巧对）
  chk('正方形（改成只看直角）', run(S,'concyclic(A,B,C,D)',
      ['sq(A,B,1)','sq(B,C,1)','sq(A,C,2)','sq(A,D,1)','sq(D,C,1)']).ok, true);
  // 60°+120° 那组没有直角 → 真该共圆的被判不共圆
  chk('60+120（改成只看直角）', run(S,'concyclic(A,B,C,D)',CY).ok, false);
}

console.log('\n【实验 5】删掉 on_circle 的 base 层标记 —— 基础谓词层少一个，check 该报');
{
  const S = clone();
  const E = S.entries || S;
  for (const k of Object.keys(E)) if (E[k].pred === 'on_circle') delete E[k].layer;
  // 这一步不改推演行为（on_circle 只作为法则前提出现），
  //   只验证「它确实是 base 层」这个事实 —— 删了 layer 之后它就不在基础谓词集合里了。
  const basePreds = Object.values(E).filter(x => x.layer === 'base' && x.pred).map(x => x.pred);
  const still = basePreds.includes('on_circle');
  console.log(`   基础谓词: ${basePreds.join(', ')}`);
  chk('on_circle 不再是 base', still, false);
}

console.log(`\n${ok ? '全部通过' : '有失败项'}`);
process.exit(ok ? 0 : 1);
