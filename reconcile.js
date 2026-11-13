/* ══════════ 对账：把「记下来的」拿去验 ══════════
 *
 * 认知循环的闭环在这一步：算 → 记 → 判定 → 校准。
 *   前面三步都在「我以为」的范围内：我以为算对了、我以为记住了。
 *   只有对账是拿另一条路回来验 —— ∫f 再求导，看能不能回到 f。
 *
 * 为什么用积分而不是重跑一遍求导：
 *   重跑一遍求导，错的地方会以同样的方式错一遍，两边一对，一致，通过。
 *   那不叫验证，叫自说自话。积分是另一套规则、另一条代码路径，
 *   它能回来，才说明这条推导不是自洽的幻觉。
 */

import { d, parse, simp, show, evalAt } from './calculus.js';
import { integrateChecked } from './integrate.js';
import { unverified, verify } from './memory.js';

/**
 * 两个写法不同但等价的式子算不算同一个？
 *   sqrt(x) 和 x^(1/2) 是同一个东西，只比字符串会把它们判成不同。
 *   先比化简后的写法，再在几个点上比数值 —— 数值一致才认等价。
 *   点选得不多不少：0.37/1.13/2.71/3.79，都在定义域里且不撞特殊值。
 */
function sameExpr(a, b, v = 'x') {
  try { if (show(simp(parse(a))) === show(simp(parse(b)))) return true; } catch (_) { return false; }
  const pts = [0.37, 1.13, 2.71, 3.79];
  let compared = 0;
  for (const p of pts) {
    try {
      const x = evalAt(parse(a), { [v]: p });
      const y = evalAt(parse(b), { [v]: p });
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      compared++;
      if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x))) return false;
    } catch (_) { return false; }
  }
  return compared > 0;
}

/**
 * 把还没对过账的记录挨个验一遍。
 *   验过的会标 verified —— 之后命中就可以直接复用，不用再跑。
 *   验不过的留在 unverified 里，带着失败原因，等人来看。
 */
export function reconcile(limit = 100) {
  const out = { checked: 0, passed: 0, failed: 0, skipped: 0, details: [] };

  for (const rec of unverified().slice(0, limit)) {
    out.checked++;

    // 积不回去的，验不了 —— 不是它错，是这条路走不通。
    //   算「跳过」不算「失败」：验不了和验不过，是两件事。
    const F = integrateChecked(rec.input);
    if (!F.ok) {
      out.skipped++;
      out.details.push({ input: rec.input, status: 'skip', why: `积不回去（${F.kind || '缺规则'}），对不了账` });
      continue;
    }

    // 记 false：对账本身也在算，那些演算不是「我回答过的」，不能进经验池。
    const back = d(F.anti, rec.var, { remember: false });
    const ok = sameExpr(rec.input, show(back.ast), rec.var);
    const a = show(simp(parse(rec.input)));
    const b = show(simp(back.ast));

    verify(rec.input, rec.var, ok, ok
      ? `∫f = ${F.anti}，再求导回到 ${back.text}`
      : `∫f = ${F.anti}，再求导得 ${back.text}，与原式 ${rec.input} 不符`);

    if (ok) out.passed++;
    else {
      out.failed++;
      out.details.push({ input: rec.input, status: 'fail', expect: a, got: b });
    }
  }

  return out;
}
