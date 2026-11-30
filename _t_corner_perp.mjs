/**
 * 事实层该不该直接给 perp_ll？
 *
 * 现状：正方体 12 条棱之间，几何上有 48 对垂直关系。
 *   事实层直接给了 12 条 perp_ll（还含几条面对角线），命中 6 对，缺 42 对。
 *   闭包结果看着没问题，是因为 para_ll(AD, BC) 这种由 quadParas 直接给了 ——
 *   事实层把结论给了，法则推不出来也没人发现。
 *
 * 这个脚本验另一条路：不塞事实，给法则。
 *
 *   知识一：长方体/正方体的定义 —— 一个顶点引出的三条棱两两垂直。
 *     这就是现有的 corner(A, B, D, A1) 事实，8 条。
 *     配一条法则：corner(?a,?b,?c,?d) => perp_ll(line(?a,?b), line(?a,?c))
 *     三个组合各一条法则，共 3 条。8 × 3 = 24 对「共顶点」的垂直。
 *
 *   知识二：平行传递 —— 一条线垂直于某线，就垂直于它的所有平行线。
 *     库里已有 rule_para_perp|一垂则全垂，前提 para_ll(?a,?b) + perp_ll(?l,?a)。
 *     24 对经这一步扩到 48 对。
 *
 * 如果 8 条 corner + 4 条法则 能推出全部 48 对，
 * 那事实层就不该手写 perp_ll —— 那是把推理的活抢过来干了。
 */

import { parse, unify, instantiate, varsOf } from './prove.js';
import { solidFacts, COORDS } from './solid_prove.js';
import { createSemanticLayer } from './loader.js';

let pass = 0, fail = 0;
const ok = (c, name, extra) => {
  if (c) { pass++; console.log('  ✓', name); }
  else { fail++; console.log('  ✗', name, extra ?? ''); }
};

/* ---------- 线名 ⇄ 项 ---------- */

/** 按点名前缀拆线名。长的先试（A1 优先于 A）。 */
function splitLine(s, points) {
  const P = [...points].sort((a, b) => b.length - a.length);
  const hits = [];
  for (const p of P) {
    if (!s.startsWith(p)) continue;
    const rest = s.slice(p.length);
    if (rest && points.has(rest)) hits.push([p, rest]);
  }
  if (hits.length > 1) throw new Error(`线名 ${s} 拆法不唯一`);
  return hits[0] || null;
}

/** 一条事实里的线名全换成 line(A,B) 项；面名、点名不动。 */
function toTerm(fact, points) {
  const p = parse(fact);
  if (!p) return fact;
  const conv = (a) => {
    const e = splitLine(String(a), points);
    return e ? `line(${e[0]},${e[1]})` : a;
  };
  return `${p.pred}(${p.args.map(conv).join(', ')})`;
}

/** line(A,B) → 端点对的无序键。方向无关。 */
function lineKey(term) {
  const p = parse(term);
  if (!p || p.pred !== 'line' || p.args.length !== 2) return String(term);
  return [...p.args].sort().join('|');
}
const pairKey = (a, b) => [lineKey(a), lineKey(b)].sort().join('||');

/* ---------- 正向链 ---------- */

/** 从给定事实集枚举一组前提的所有绑定。不用全局 byPred，也不用 BUILD_CAP。 */
function enumFrom(premises, factSet) {
  const all = [...factSet];
  let binds = [{}];
  for (const prem of premises) {
    const next = [];
    for (const b of binds) {
      const inst = instantiate([prem], b)[0];
      if (!varsOf(inst).length) {
        if (factSet.has(inst)) next.push(b);
        continue;
      }
      for (const f of all) {
        const nb = unify(inst, f);
        if (nb) next.push({ ...b, ...nb });
      }
    }
    binds = next;
    if (!binds.length) break;
  }
  return binds;
}

/* 对称谓词：参数交换之后还是同一句话。
 *
 *   为什么要在事实集里双向展开，而不是靠 unify 的回溯：
 *     unify 只返回一个绑定 —— 正序成功就直接返回，不会再试反序。
 *     所以 `para_ll(?x,?y)` 对 `para_ll(CD, AB)` 只给出 ?x=CD、?y=AB，
 *     拿不到 ?x=AB、?y=CD 这一组。
 *     而「一垂则全垂」恰恰需要 ?x 是已经知道垂直的那条线 ——
 *     AA1 ⊥ AB 是已知的，AA1 ⊥ CD 是要推的，所以 ?x 必须是 AB。
 *     一组绑定不够用。
 *
 *   展开一次就够：事实集里 perp_ll(a,b) 和 perp_ll(b,a) 都在，
 *     后续每一轮 unify 的正序总能撞上一个方向。
 *     只展开顶层谓词，不去动 line(A,B) 里的参数 —— 那是项，不是事实。
 */
const SYM2 = new Set(['perp_ll', 'para_ll', 'perp_pp']);

/** 反复应用法则到不动点。 */
function closure(facts, laws, maxRound = 30) {
  const F = new Set(facts);
  for (const f of [...F]) {
    const p = parse(f);
    if (p && SYM2.has(p.pred) && p.args.length === 2) {
      F.add(`${p.pred}(${p.args[1]}, ${p.args[0]})`);
    }
  }
  let round = 0, changed = true;
  while (changed && round < maxRound) {
    changed = false; round++;
    for (const law of laws) {
      for (const b of enumFrom(law.premises, F)) {
        const c = instantiate([law.concludes], b)[0];
        if (!F.has(c)) {
          F.add(c); changed = true;
          /* 新推出来的对称谓词也要展开反向。
           *
           *   原来只在入口对初始事实展开一次，推出来的 para_ll 只有正序。
           *   「一垂则全垂」要两跳：AA1∥BB1 且 BB1⊥BC ⇒ AA1⊥BC，
           *   第二跳需要 para_ll(BB1, AA1) 这个反向 —— 入口没展开到它，
           *   于是侧棱垂直于异面底棱那 8 对全推不出来。
           *   这不是知识缺，是测试的展开漏了一轮。
           */
          const pc = parse(c);
          if (pc && SYM2.has(pc.pred) && pc.args.length === 2) {
            const rev = `${pc.pred}(${pc.args[1]}, ${pc.args[0]})`;
            if (!F.has(rev)) { F.add(rev); }
          }
        }
      }
    }
  }
  return { facts: F, rounds: round };
}

/* ---------- 法则 ---------- */

/* 法则从义原库读，不在测试里手写。
 *
 *   手写一份只能证明「这个思路可行」；读库才证明「义原库真的接上了」。
 *   2026-11-20 之前这两组法则是硬编码在测试里的，库里根本没有 ——
 *   那种测试通过一百遍，也不能说明义原层有这条知识。
 */
const E = createSemanticLayer().sememes;

const CORNER_LAWS = Object.entries(E)
  .filter(([, v]) => String(v.concludes || '').startsWith('perp_ll(')
    && (v.premises || []).some(p => String(p).startsWith('corner(')))
  .map(([k, v]) => ({ key: k, premises: v.premises, concludes: v.concludes }));

const PARA_PERP = Object.entries(E)
  .filter(([k]) => k.startsWith('rule_para_perp|'))
  .map(([k, v]) => ({ key: k, premises: v.premises, concludes: v.concludes }));

/* para_ll 现在也是推的 —— 事实层只给 para_quad，对边平行归义原。
 *   2026-11-20 删掉 quadParas 里那两行 para_ll 之后，solidFacts 里
 *   para_ll 是 0 条。这个测试第四节还在拿原始事实找 para_ll，
 *   自然一条都找不到，48 对就推不出来 —— 缺的 24 对不是知识没了，
 *   是测试没把「para_ll 从哪来」这条链带上。
 */
const PARA_QUAD_LAWS = Object.entries(E)
  .filter(([k]) => k.startsWith('rule_para_quad'))
  .map(([k, v]) => ({ key: k, premises: v.premises, concludes: v.concludes }));

console.log('=== 零、义原库里的法则 ===');
ok(CORNER_LAWS.length === 3, '义原库有 3 条 corner → perp_ll 法则', `得到 ${CORNER_LAWS.length}`);
for (const l of CORNER_LAWS) console.log('   ', l.key, '=>', l.concludes);
ok(PARA_PERP.length === 1, '义原库有「一垂则全垂」', `得到 ${PARA_PERP.length}`);
ok(E['solid_corner|直三棱结构'] !== undefined, '义原库有 corner 这个概念义原本身（法则挂在它下面）');
ok(PARA_QUAD_LAWS.length === 2, '义原库有 2 条 para_quad → para_ll 法则（对边平行）', `得到 ${PARA_QUAD_LAWS.length}`);
console.log();

/* ---------- 一、事实层现状 ---------- */
console.log('=== 一、事实层给了多少 ===');
const raw = solidFacts('cube');
const FACTS = Array.isArray(raw) ? raw : raw.facts;
const C = COORDS.cube;
const POINTS = new Set(Object.keys(C));
{
  const corners = FACTS.filter(f => f.startsWith('corner('));
  const perps = FACTS.filter(f => f.startsWith('perp_ll('));
  const paras = FACTS.filter(f => f.startsWith('para_ll('));
  console.log(`  corner ${corners.length} 条  perp_ll ${perps.length} 条  para_ll ${paras.length} 条`);
  ok(corners.length === 8, '正方体 8 个顶点各一条 corner', `得到 ${corners.length}`);
}

/* ---------- 二、几何真值（坐标算） ---------- */
console.log('\n=== 二、几何上到底有多少对垂直 ===');
const EDGES = ['AB', 'BC', 'CD', 'DA', 'A1B1', 'B1C1', 'C1D1', 'D1A1', 'AA1', 'BB1', 'CC1', 'DD1'];
const dirOf = (l) => {
  const e = splitLine(l, POINTS);
  const v = [C[e[1]][0] - C[e[0]][0], C[e[1]][1] - C[e[0]][1], C[e[1]][2] - C[e[0]][2]];
  return v;
};
const dot = (u, w) => u[0] * w[0] + u[1] * w[1] + u[2] * w[2];
const TRUTH = [];
for (let i = 0; i < EDGES.length; i++) {
  for (let j = i + 1; j < EDGES.length; j++) {
    if (Math.abs(dot(dirOf(EDGES[i]), dirOf(EDGES[j]))) < 1e-9) TRUTH.push([EDGES[i], EDGES[j]]);
  }
}
console.log(`  12 条棱两两之间：${TRUTH.length} 对垂直`);
ok(TRUTH.length === 48, '48 对（每条棱垂直 8 条，12×8/2）', `得到 ${TRUTH.length}`);

/* ---------- 三、只靠 corner，能推几对 ---------- */
console.log('\n=== 三、8 条 corner + 3 条法则 => 多少对 ===');
const cornerFacts = FACTS.filter(f => f.startsWith('corner('));
let got1;
{
  const r = closure(cornerFacts, CORNER_LAWS);
  const perps = [...r.facts].filter(f => f.startsWith('perp_ll('));
  got1 = new Set(perps.map(f => { const p = parse(f); return pairKey(p.args[0], p.args[1]); }));
  console.log(`  推出 ${perps.length} 条 perp_ll，去重 ${got1.size} 对（${r.rounds} 轮）`);
  ok(got1.size === 24, '共顶点的垂直 24 对（8 顶点 × C(3,2)）', `得到 ${got1.size}`);
  console.log('  例：', perps.slice(0, 4).join('  '));
}

/* ---------- 四、加上平行传递，够不够 48 对 ---------- */
console.log('\n=== 四、再加 rule_para_perp|一垂则全垂 ===');
{
  const termFacts = [
    ...cornerFacts,
    ...FACTS.filter(f => f.startsWith('para_quad(')).map(f => toTerm(f, POINTS)),
    ...FACTS.filter(f => f.startsWith('para_ll(')).map(f => toTerm(f, POINTS)),
  ];
  const r = closure(termFacts, [...CORNER_LAWS, ...PARA_QUAD_LAWS, ...PARA_PERP]);
  const perps = [...r.facts].filter(f => f.startsWith('perp_ll('));
  const got2 = new Set(perps.map(f => { const p = parse(f); return pairKey(p.args[0], p.args[1]); }));
  console.log(`  推出 ${perps.length} 条 perp_ll，去重 ${got2.size} 对（${r.rounds} 轮）`);

  const truthKeys = new Set(TRUTH.map(([a, b]) => [lineKey(`line(${splitLine(a, POINTS)[0]},${splitLine(a, POINTS)[1]})`),
    lineKey(`line(${splitLine(b, POINTS)[0]},${splitLine(b, POINTS)[1]})`)].sort().join('||')));

  const missing = [...truthKeys].filter(k => !got2.has(k));
  const extra = [...got2].filter(k => !truthKeys.has(k));

  console.log(`  几何真值 ${truthKeys.size} 对，推出来 ${got2.size} 对`);
  console.log(`  缺 ${missing.length} 对：${missing.map(k => k.replace(/\|/g, '')).join(' ') || '无'}`);
  console.log(`  多 ${extra.length} 对：${extra.slice(0, 8).map(k => k.replace(/\|/g, '')).join(' ') || '无'}`);

  ok(missing.length === 0, '48 对全推出来了（不是塞进去的）', `缺 ${missing.length} 对`);
  ok(extra.length === 0, '没有多推出不该有的垂直', `多 ${extra.length} 对`);
}

/* ---------- 五、账 ---------- */
console.log('\n=== 五、算账 ===');
console.log('  手写事实：  48 条 perp_ll（现状只给了 6 对，其余靠别处补）');
console.log('  给法则：    8 条 corner（本来就有）+ 3 条 corner→perp_ll + 1 条一垂则全垂（已有）');
console.log('  差的那 42 对，全部由「两条知识」推出来，没有一条是手填的。');

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
