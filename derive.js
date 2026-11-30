/** 前向推导：从已知事实跑到目标出现为止。
 *
 *  和 refute 的区别只有一个字 —— 方向。
 *    refute  拿目标**取反**塞进事实集，跑前向，看能不能撞矛盾。
 *    derive  拿目标当**靶子**，跑前向，看目标本身能不能被推出来。
 *
 *  为什么需要它：坐标化之后，一道题至少两步 ——
 *    coord(A,0,0) + coord(B,3,4) --[coord_dist_sq]--> sq(A,B,25)
 *                                --[sq_len]--------> len(A,B,5)
 *  单步法则匹配（execute.js 的 solveGoal）走不到第二步，因为它只问
 *  「题面里出现了哪条知识的中文名」。用户不会在题面里写「两点距离平方（坐标）」。
 *
 *  为什么不复用 closure.js 的 buildClosure：那是立体域专用 ——
 *    solidFacts(kind) 造基础事实、applies_to 按图形过滤、最后拿坐标 oracle
 *    全量验一遍（错的炸、缺的记）。平面坐标题没有「图形种类」这个维度，
 *    也不该在每道题上都跑一次 oracle 校验。
 *    这里只保留那个 while 循环本身。
 */

import { forwardOnce } from './refute.js';
import { parse } from './prove.js';

const isVar = s => /^\?/.test(String(s));

/** 目标模板匹配。goal 里带 `?` 的是待求变量，其余必须字面相等。
 *
 *  `len(A,B,?v)` 匹配 `len(A,B,5)`，绑 v=5。
 *  `para_ll(AB,CD)` 是零变量目标 —— 匹配到任何一条就成立。
 *
 *  返回 null 表示没匹配上，不是错。
 */
export function matchGoal(facts, goal) {
  const g = parse(goal);
  if (!g) return null;
  for (const f of facts) {
    const p = parse(f);
    if (!p || p.pred !== g.pred || p.args.length !== g.args.length) continue;
    let ok = true;
    const bind = {};
    for (let i = 0; i < g.args.length; i++) {
      if (isVar(g.args[i])) bind[g.args[i].slice(1)] = p.args[i];
      else if (g.args[i] !== p.args[i]) { ok = false; break; }
    }
    if (ok) return { fact: f, bind, pred: p.pred, args: p.args };
  }
  return null;
}

/**
 * @param {string[]} facts  已知事实
 * @param {object[]} laws   法则（必须已 attachBuildFns）
 * @param {object}   opts   { goal, rounds=12, cap=5000 }
 * @returns {{ok:boolean, hit?:object, facts:string[], origin:Map, proofMap:Map, trace:object[], rounds:number}}
 */
export function derive(facts, laws, { goal, rounds = 12, cap = 5000 } = {}) {
  let cur = [...new Set(facts)];
  const origin = new Map();     // 结论 → 法则名
  const proofMap = new Map();   // 结论 → { law, premises }
  const trace = [];

  // 第 0 轮：目标本来就在事实里（题面直接给了答案，或者问的就是已知条件）。
  //   不判这一步的话会白跑一轮前向链 —— 12 轮 × 5000 上限，代价不小。
  const h0 = goal ? matchGoal(cur, goal) : null;
  if (h0) return { ok: true, hit: h0, facts: cur, origin, proofMap, trace, rounds: 0 };

  for (let r = 1; r <= rounds; r++) {
    const added = forwardOnce(cur, laws, cap, origin, proofMap);
    if (!added.length) break;
    cur = [...cur, ...added];
    trace.push({ round: r, added: added.length, total: cur.length });
    const h = goal ? matchGoal(cur, goal) : null;
    if (h) return { ok: true, hit: h, facts: cur, origin, proofMap, trace, rounds: r };
  }

  return { ok: false, facts: cur, origin, proofMap, trace, rounds: trace.length };
}

/** 把推出来的目标回溯成一条人话链子。
 *
 *  只回溯到事实集里已有的东西为止 —— 那才是「凭什么」的根。
 *  proofMap 是 forwardOnce 顺手记的，不用重跑。
 */
export function explain(res, baseFacts) {
  const base = new Set(baseFacts);
  const out = [];
  const seen = new Set();

  const walk = (fact, depth) => {
    if (depth > 8 || seen.has(fact) || base.has(fact)) return;
    seen.add(fact);
    const pf = res.proofMap.get(fact);
    if (!pf) return;
    for (const p of pf.premises) walk(p, depth + 1);
    out.push({ fact, law: pf.law, premises: pf.premises, depth });
  };

  if (res.hit) walk(res.hit.fact, 0);
  return out;
}
