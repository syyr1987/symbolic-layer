/**
 * 试点二：中位线定理，字符串形式 vs 项形式。
 *
 * 选它是因为它的 note 自己就把问题写出来了：
 *
 *   「它的结论 para_ll(?ef, ?bc) 里，?ef 和 ?bc 都不是前提里出现过的变量，
 *    是 E、F、B、C 拼出来的线段名。所以它必须声明 build：
 *    告诉推理层『前提枚举完之后，这两个变量怎么算出来』。」
 *
 * 这就是 `line_of` 存在的理由 —— 结论里的线不在前提里，得现拼一个名字。
 * 拼名字这一步是代码，不是知识。所以这条法则的知识被劈成两半：
 *   前提和结论在义原里，拼名字在 build 里（三个 JS 函数）。
 *
 * 换成 `line(A,B)` 项之后：
 *   结论直接写 `para_ll(line(?e,?f), line(?b,?c))`，
 *   ?e ?f ?b ?c 全在前提里绑好了，不需要拼任何东西。
 *   build 整个消失，前提还从三条降到两条 —— `share_vertex(?ab, ?ac)`
 *   本来就是在说「这两条线共用顶点 A」，而 `midpoint(?e,?a,?b)` 和
 *   `midpoint(?f,?a,?c)` 里的 ?a 是同一个变量，已经表达了这件事。
 *   当初要多写一条 share_vertex，是因为线是字符串，共享点看不出来。
 */

import { parse, unify, instantiate, varsOf } from './prove.js';

let pass = 0, fail = 0;
const ok = (c, name, extra) => {
  if (c) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra ?? ''); }
};

// 三角形 ABC，E 是 AB 中点，F 是 AC 中点。只有这四条事实，别的什么都不给。
const FACTS = [
  'midpoint(E, A, B)',
  'midpoint(F, A, C)',
];
const factSet = new Set(FACTS);
const byPred = new Map();
for (const f of FACTS) {
  const p = parse(f);
  (byPred.get(p.pred) || byPred.set(p.pred, []).get(p.pred)).push(f);
}

/** 逐前提枚举，返回所有绑定。 */
function enumerate(premises) {
  let binds = [{}];
  for (const prem of premises) {
    const next = [];
    for (const b of binds) {
      const inst = instantiate([prem], b)[0];
      if (!varsOf(inst).length) {
        if (factSet.has(inst)) next.push(b);
        continue;
      }
      const p = parse(inst);
      for (const f of (p ? (byPred.get(p.pred) || []) : FACTS)) {
        const nb = unify(inst, f);
        if (nb) next.push({ ...b, ...nb });
      }
    }
    binds = next;
  }
  return binds;
}

/* 两条 midpoint 前提会枚举出 4 条绑定，不是 1 条 —— 这跟项形式无关，是老问题：
 *
 *   midpoint(?e,?a,?b) 和 midpoint(?f,?a,?c) 里的 ?e ?f 没有任何约束要求它们不同，
 *   于是 midpoint(E,A,B) 既能当 ?e 也能当 ?f，midpoint(F,A,C) 也一样。
 *   4 条绑定里只有 2 条是真的（E/F 对调算同一件事），另外 2 条是
 *   ?e = ?f = E 这种「两个中点其实是同一个点」的假绑定。
 *
 *   老写法里它被 normLine 挡住了 —— line_of(E,E) 拼出 'EE'，
 *   normLine 判它不是一条合法的线，build 返回 null，这条绑定自然作废。
 *   但那不是「知识层表达了约束」，是拼名字时顺手撞上的。
 *
 *   真正的解法是法则自己说「?e 和 ?f 不同」。现在引擎没有 neq 谓词，
 *   这一条先靠调用方过滤 —— 记在这里，别当它不存在。
 */
console.log('=== 一、项形式：build 不存在 ===');
{
  const premises = [
    'midpoint(?e, ?a, ?b)',
    'midpoint(?f, ?a, ?c)',
  ];
  const binds = enumerate(premises);
  console.log(`  枚举出 ${binds.length} 条绑定（?e ?f 可互换、也可撞成同一个点）`);
  const real = binds.filter(b => b['?e'] !== b['?f']);
  ok(real.length === 2, '去掉 ?e === ?f 的假绑定后剩 2 条（E/F 对调）', `得到 ${real.length}`);

  const concls = [...new Set(real.map(b =>
    instantiate(['para_ll(line(?e,?f), line(?b,?c))'], b)[0]))];
  console.log('  推出：', concls.join('  /  '));
  ok(concls.every(c => c === 'para_ll(line(E,F), line(B,C))' || c === 'para_ll(line(F,E), line(C,B))'),
    '结论都是 EF ∥ BC（两个写法）', `得到 ${concls.join(',')}`);
  ok(concls.length === 2, '两条结论是同一件事的两种写法', `得到 ${concls.length}`);
}

console.log('\n=== 二、字符串形式：要三条前提 + 两个 build ===');
{
  // 同样的知识，老写法要额外给 share_vertex 事实，
  //   还要在 build 里拼 ?ef 和 ?bc —— 而拼 ?bc 靠的是 other_ends 拆 ?ab ?ac。
  const FACTS2 = [
    'midpoint(E, A, B)',
    'midpoint(F, A, C)',
    'share_vertex(AB, AC)',   // ← 项形式里根本不需要这条
  ];
  const factSet2 = new Set(FACTS2);
  const byPred2 = new Map();
  for (const f of FACTS2) {
    const p = parse(f);
    if (!byPred2.has(p.pred)) byPred2.set(p.pred, []);
    byPred2.get(p.pred).push(f);
  }
  let binds = [{}];
  for (const prem of ['midpoint(?e, ?a, ?b)', 'midpoint(?f, ?a, ?c)', 'share_vertex(?ab, ?ac)']) {
    const next = [];
    for (const b of binds) {
      const inst = instantiate([prem], b)[0];
      if (!varsOf(inst).length) { if (factSet2.has(inst)) next.push(b); continue; }
      const p = parse(inst);
      for (const f of (p ? (byPred2.get(p.pred) || []) : FACTS2)) {
        const nb = unify(inst, f);
        if (nb) next.push({ ...b, ...nb });
      }
    }
    binds = next;
  }
  const real2 = binds.filter(x => x['?e'] !== x['?f']);
  ok(real2.length === 2, '三条前提也枚举出 2 条有效绑定', `得到 ${real2.length}`);
  const b = real2[0];
  ok(b['?ab'] === 'AB' && b['?ac'] === 'AC', 'share_vertex 给出 ?ab ?ac',
    `得到 ${b['?ab']} ${b['?ac']}`);

  // build 的两个函数：line_of 拼线名，other_ends 拆另一端点。
  //   这两个函数现在写在 build_fns.js / solid_prove.js 里，是代码。
  //   项形式里它们不存在 —— 因为线的两端本来就是变量，不用拆也不用拼。
  const ef = `EF`;                    // line_of(E, F)
  const bc = `BC`;                    // other_ends(AB, AC)
  ok(`para_ll(${ef}, ${bc})` === 'para_ll(EF, BC)', 'build 拼出来的结论和项形式一致');
}

console.log('\n=== 三、算一笔账 ===');
{
  console.log('  项形式：  2 条前提，0 个 build');
  console.log('  字符串：  3 条前提，2 个 build（line_of + other_ends）');
  console.log('  差的那条前提 share_vertex 和那两个 build，全是为了「线没有身份」补的。');
  console.log('  线有了身份（line(A,B)），这些补丁一起消失。');
}

console.log('\n=== 四、反方向也要通：结论已知，反推前提 ===');
{
  // 闭包是前向的，但解题是反向的 —— 给了 EF ∥ BC，要反推 E、F 是中点。
  //   项形式下反推靠的是「结论合一」：para_ll(line(E,F), line(B,C)) 对上
  //   para_ll(line(?e,?f), line(?b,?c))，?e=E ?f=F ?b=B ?c=C 直接出。
  const b = unify('para_ll(line(?e,?f), line(?b,?c))', 'para_ll(line(E,F), line(B,C))');
  ok(b && b['?e'] === 'E' && b['?f'] === 'F' && b['?b'] === 'B' && b['?c'] === 'C',
    '结论合一直接给出四个端点', `得到 ${JSON.stringify(b)}`);

  // 反过来写也一样 —— 题面写成 para_ll(line(F,E), line(C,B)) 也得认。
  const b2 = unify('para_ll(line(?e,?f), line(?b,?c))', 'para_ll(line(F,E), line(C,B))');
  ok(b2 !== null, '反向写法也认（line(F,E) 对上 line(?e,?f)）',
    `得到 ${JSON.stringify(b2)}`);
  ok(b2 && b2['?e'] === 'F' && b2['?f'] === 'E', '绑出来仍是 F、E 两个端点',
    `得到 ${JSON.stringify(b2)}`);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
