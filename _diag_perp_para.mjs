/**
 * 诊断：`plane_perp_same_line_para` 在 cube 上为什么一条都推不出来。
 *
 * 前提是
 *   perp_ll(?ab, ?ef)
 *   perp_ll(?cd, ?ef)
 *   in(?ab, ?f)  in(?cd, ?f)  in(?ef, ?f)
 *
 * 期望：AD ⊥ AB、BC ⊥ AB，AD 和 BC 都在底面 ABCD → AD ∥ BC。
 * 实测：proofMap 里这条法则推出 0 条。
 *
 * 逐步复现枚举，看断在哪一环。
 */

import { parse, unify, instantiate, varsOf } from './prove.js';
import { solidFacts } from './solid_prove.js';

const raw = solidFacts('cube');
const facts = Array.isArray(raw) ? raw : raw.facts;

// 复现 saturateCriterion 的等价写法闭包：对称谓词正反两份 + rotations。
//   这里只需要 perp_ll 的反序，别的先不管。
const SYM = new Set(['perp_ll', 'para_ll', 'meet', 'share_vertex']);
const factSet = new Set(facts);
const byPred = new Map();
const pushF = (p, s) => { if (!byPred.has(p)) byPred.set(p, []); byPred.get(p).push(s); };
for (const f of facts) {
  const p = parse(f);
  if (!p) continue;
  pushF(p.pred, f);
  if (SYM.has(p.pred) && p.args.length >= 2) {
    const a = p.args.slice();
    [a[0], a[1]] = [a[1], a[0]];
    pushF(p.pred, `${p.pred}(${a.join(',')})`);
  }
}
console.log('perp_ll 池（含反序）:', (byPred.get('perp_ll') || []).length);
console.log('in 池:', (byPred.get('in') || []).length);

/* 前提顺序是这次的真正发现。
 *
 *   按「先 ab、再 cd、最后 ef」写：
 *     in(?ab, ?f) 这一步有 159 条绑定（每条 perp_ll 绑定 × 每条线所在的每个面），
 *     截断到 64 —— 后面的绑定直接丢掉。
 *     实测截断后剩 8 条，全是 ?ab === ?cd 的自反，一条有用的都没留下。
 *     而且丢哪些是按事实顺序切的：换一下 solid_prove.js 里 edges 的排列，
 *     保留的就变了。这是「漏解漏得不规则」的典型。
 *
 *   把 in(?ef, ?f) 提到前面：
 *     ?ef 是两条线共同垂直的那条，它在两个 perp_ll 之后已经绑死，
 *     in(?ef, ?f) 每条绑定只剩 1-2 个面 → 24 条，不截断。
 *     后面两个 in 都是「检查已绑定的线在不在这个面里」，不产生新组合。
 *
 *   一般规则：把「已经绑死、候选少」的前提放前面。
 *     顺序不是写法问题，是正确性问题。
 */
const PREMISES = [
  'perp_ll(?ab, ?ef)',
  'perp_ll(?cd, ?ef)',
  'in(?ef, ?f)',
  'in(?ab, ?f)',
  'in(?cd, ?f)',
];

let binds = [{}];
for (const prem of PREMISES) {
  const next = [];
  for (const b of binds) {
    const inst = instantiate([prem], b)[0];
    // 变量全绑完之后，前提变成一条具体事实 —— 这时只是「检查它在不在」。
    //   之前这里直接 continue 了，于是 in(?cd,?f) 这种「?cd 已绑」的步骤
    //   一条都不产出，诊断结果就成了「0 条」，看着像引擎坏了，其实是脚本漏了。
    if (!varsOf(inst).length) {
      if (factSet.has(inst)) next.push(b);
      continue;
    }
    const ip = parse(inst);
    const pool = ip ? (byPred.get(ip.pred) || []) : facts;
    for (const f of pool) {
      const nb = unify(inst, f);
      if (nb) next.push({ ...b, ...nb });
    }
  }
  binds = next.slice(0, 64);
  console.log(`  ${prem.padEnd(30)} → ${next.length} 条（截断后 ${binds.length}）`);
}

console.log('\n=== 全部绑定（去自反）===');
const seen = new Set();
let selfCount = 0;
for (const b of binds) {
  if (b['?ab'] === b['?cd']) { selfCount++; continue; }
  const k = `${b['?ab']}|${b['?cd']}|${b['?ef']}|${b['?f']}`;
  if (seen.has(k)) continue;
  seen.add(k);
  console.log(`  ${b['?ab']} ∥ ${b['?cd']}   （都 ⊥ ${b['?ef']}，都在面 ${b['?f']}）`);
}
console.log(`\n自反绑定（?ab === ?cd）: ${selfCount} 条`);

console.log('\n=== 期望的那条在不在 ===');
const want = binds.filter(b => {
  const s = new Set([b['?ab'], b['?cd']]);
  return s.has('AD') && s.has('BC');
});
console.log('AD / BC 的绑定:', want.length ? JSON.stringify(want[0]) : '没有');
