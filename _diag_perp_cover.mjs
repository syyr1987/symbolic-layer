/**
 * 诊断：事实层给全了「两条线垂直」吗？
 *
 * 起因：把「垂直于同一直线的两直线平行」改成项形式（`line(A,B)`）之后，
 *   在正方体上一条都推不出来。追下去发现不是项形式的问题，是**事实层没给全**。
 *
 *   正方体底面 DABC 是个正方形，四条边两两相邻的角都是直角：
 *     DA ⊥ AB、AB ⊥ BC、BC ⊥ CD、CD ⊥ DA  —— 四对。
 *   事实层只给了 `perp_ll(AD, AB)` 一对，另外三对没有。
 *
 *   于是「AD ⊥ AB、BC ⊥ AB，两条都在底面 → AD ∥ BC」这条推理链
 *   在第二步就断了 —— 不是法则错，是它手里的前提不够。
 *
 *   闭包结果看着没问题，是因为 `para_ll(AD, BC)` 由 `quadParas` 直接给了。
 *   事实层把结论直接给了，法则推不出来也没人发现。
 *   这正是「事实层替推理做了」的又一个例子。
 *
 * 这个脚本不验闭包，只验事实层的覆盖度 —— 它回答的是
 *   「推理层想用的时候，手上有没有这条知识」。
 */

import { parse } from './prove.js';
import { solidFacts } from './solid_prove.js';

let pass = 0, fail = 0;
const ok = (c, name, extra) => {
  if (c) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra ?? ''); }
};

/** 线名 → 两个端点。按点名拆，长的优先（A1 优先于 A）。 */
function endsOf(line, points) {
  const P = [...points].sort((a, b) => b.length - a.length);
  for (const p of P) {
    if (!line.startsWith(p)) continue;
    const rest = line.slice(p.length);
    if (rest && points.has(rest)) return [p, rest];
  }
  return null;
}

/** 从坐标算两条线是否垂直。 */
function perpByCoord(l1, l2, C) {
  const e1 = endsOf(l1, new Set(Object.keys(C)));
  const e2 = endsOf(l2, new Set(Object.keys(C)));
  if (!e1 || !e2) return null;
  const v = (a, b) => [C[b][0] - C[a][0], C[b][1] - C[a][1], C[b][2] - C[a][2]];
  const u = v(e1[0], e1[1]), w = v(e2[0], e2[1]);
  const dot = u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
  return Math.abs(dot) < 1e-9;
}

console.log('=== 一、正方体：相邻棱两两垂直，事实层给全了吗 ===');
{
  const raw = solidFacts('cube');
  const facts = Array.isArray(raw) ? raw : raw.facts;
  const C = (await import('./solid_prove.js')).COORDS.cube;

  // 正方体 12 条棱
  const EDGES = [
    'AB', 'BC', 'CD', 'DA',
    'A1B1', 'B1C1', 'C1D1', 'D1A1',
    'AA1', 'BB1', 'CC1', 'DD1',
  ];

  // 哪些棱对几何上真的垂直
  const should = [];
  for (let i = 0; i < EDGES.length; i++) {
    for (let j = i + 1; j < EDGES.length; j++) {
      if (perpByCoord(EDGES[i], EDGES[j], C)) should.push([EDGES[i], EDGES[j]]);
    }
  }

  // 事实层给了哪些
  const given = facts.filter(f => f.startsWith('perp_ll('))
    .map(f => { const p = parse(f); return [p.args[0], p.args[1]]; });

  /* 线的名字没有方向 —— `AD` 和 `DA` 是同一条线。
   *   事实层里两种写法都有（`perp_ll(AD, AB)`、`perp_ll(BA1, BC)`），
   *   直接比字符串会漏掉一半匹配。归一成端点集合再比。
   *   这也正是「线不该是字符串名字」的又一个小证据 —— 见 _t_line_term.mjs。
   */
  const norm = (l) => {
    const e = endsOf(l, new Set(Object.keys(C)));
    return e ? [...e].sort().join('|') : l;
  };
  const key = (a, b) => [norm(a), norm(b)].sort().join('||');

  const givenSet = new Set(given.map(([a, b]) => key(a, b)));

  /* 只查「该有的给了没有」，不查反向 ——
   *   事实层里的 `perp_ll(AA1, AC)`、`perp_ll(AD1, AB)` 含面对角线，
   *   它们也是真的垂直（AA1 ⊥ 底面 ⇒ AA1 ⊥ 底面内任一线），
   *   不在 EDGES 的 48 对里，但不能算「多给的」。
   */
  const missing = should.filter(([a, b]) => !givenSet.has(key(a, b)));

  console.log(`  12 条棱两两之间，几何上该有 ${should.length} 对垂直`);
  console.log(`  事实层共给 ${given.length} 条 perp_ll（含面对角线），其中命中 ${should.length - missing.length} 对`);
  console.log(`  缺 ${missing.length} 对：${missing.map(x => x.join('⊥')).join('  ')}`);

  /* 这一条现在是红的，而且是有意留红的 ——
   *   它不是「项形式引入的新问题」，是老问题，被这次试点撞出来的。
   *   48 对里只给了 6 对，闭包看着没事是因为 quadParas 直接给了结论。
   *   等事实层补全（或者干脆改成由法则从 corner 推），这条会转绿。
   *   现在留红，是为了别让它再被「闭包条数没变」掩盖过去。
   */
  ok(missing.length === 0, '棱与棱的垂直关系给全',
    `48 对里缺 ${missing.length} 对`);
}

console.log('\n=== 二、长方体：直角顶点引出的三条棱两两垂直 ===');
{
  const raw = solidFacts('cuboid');
  const facts = Array.isArray(raw) ? raw : raw.facts;
  const C = (await import('./solid_prove.js')).COORDS.cuboid;
  const corners = facts.filter(f => f.startsWith('corner('));
  ok(corners.length === 8, 'corner 事实 8 条（8 个顶点各一条）', `得到 ${corners.length}`);

  // corner(A,B,D,A1) 说的是 AB、AD、AA1 两两垂直 —— 这 3 对在 perp_ll 里吗
  let missing = 0;
  for (const f of corners) {
    const p = parse(f);
    const [a, b, c, d] = p.args;
    for (const [x, y] of [[b, c], [b, d], [c, d]]) {
      const l1 = a + x, l2 = a + y;
      const has = facts.some(g => {
        if (!g.startsWith('perp_ll(')) return false;
        const q = parse(g);
        const s = new Set([q.args[0], q.args[1]]);
        return s.has(l1) && s.has(l2);
      });
      if (!has && perpByCoord(l1, l2, C)) missing++;
    }
  }
  console.log(`  corner 说了 8 × 3 = 24 对垂直，perp_ll 事实里缺 ${missing} 对`);
  ok(missing === 0, 'corner 说的垂直关系 perp_ll 里都有',
    `缺 ${missing} 对 —— corner 和 perp_ll 两套事实对不上`);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
console.log('\n注：失败项是事实层的覆盖度问题，不是项形式的缺陷。');
console.log('    项形式本身在 _t_line_term（17 项）和 _t_line_midline（9 项）里验过。');
process.exit(fail ? 1 : 0);
