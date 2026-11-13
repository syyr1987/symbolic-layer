/**
 * RSI 闭环 —— 让知识库自己长大。
 *
 * 两条路，方向相反：
 *
 *   证成功了  →  harvest：证明过程本身就是知识。
 *               这次用到的东西里，如果有还硬写在代码里的定理，
 *               捞出来、翻成义原草案，问用户要不要正式入库。
 *
 *   证不出来  →  diagnose：把失败现场摊开。
 *               哪个目标一条路都走不通、试过哪些法则、连法则都没有还是前提凑不齐。
 *               缺口说清楚了，才知道该补定理还是该补事实。
 *
 * 关键取舍：只沉淀「这次证明真的用上了」的东西。
 *   把一堆没走到的分支也翻成义原，库会膨胀成一堆没人用的死条目 ——
 *   那不是长知识，是长脂肪。
 */

/** 证成功了 —— 从证明里捞出还写在代码里的定理，转成义原草案。 */
export function harvestSolid(res) {
  if (!res.ok) return [];
  const used = new Set(res.steps.map(s => s.goal));
  const out = [];
  const seen = new Set();
  for (const d of (res.derived || [])) {
    // in / not_in 这种结构事实不值得进库 —— 它们是「这个点在不在这个面上」，
    //   不是定理。真正该沉淀的是能推出新关系的那些。
    if (d.silent) continue;
    // 这次证明压根没走到它，沉淀了也是死条目
    if (!used.has(d.fact)) continue;
    const cand = toSememe(d);
    if (!cand || seen.has(cand.key)) continue;
    seen.add(cand.key);
    out.push(cand);
  }
  return out;
}

/** 一条派生事实 → 义原草案。认不出的返回 null。 */
function toSememe(d) {
  const by = String(d.by || '');

  if (by === '三角形中位线定理') {
    return {
      key: 'thm_midline|三角形中位线定理',
      zh: '三角形中位线定理',
      form: 'E、F 分别是 AB、AC 的中点  =>  EF ∥ BC',
      concludes: 'para_ll(?ef, ?bc)',
      premises: ['midpoint(?e, ?ab)', 'midpoint(?f, ?ac)', 'share_vertex(?ab, ?ac)'],
      for_calc: 'solid_thm_midline',
      applies_to: null,
      // 这条定理现在进不去义原库 —— 义原层根本没有「点」这个概念。
      //   诚实标出来，比假装能写进去有用。
      needs: [
        ['midpoint(点, 线段)', '「E 是 AB 的中点」—— 中点现在只活在 parseMidpoints 的正则里'],
        ['share_vertex(线段, 线段)', '「AB 和 AC 共顶点 A」—— 用来保证 E、F 在同一个三角形里'],
      ],
      note: d.note || null,
    };
  }
  return null;
}

/** 把候选义原印成一段能让人做决定的话。 */
export function formatProposal(cands) {
  if (!cands.length) return '';
  const out = ['', '这次证出来，用上了一条还硬写在代码里的定理 —— 义原库不知道它：'];
  for (const c of cands) {
    out.push('', `「${c.zh}」`);
    out.push(`  形如：${c.form}`);
    out.push(`  结论：${c.concludes}`);
    out.push(`  前提：${c.premises.join('、')}`);
    if (c.needs && c.needs.length) {
      out.push('', '  但它现在还进不去 —— 义原层缺这几个谓词：');
      for (const [p, why] of c.needs) out.push(`    ${p}    ${why}`);
      out.push('', '  确认加入的话，我先补谓词，再落库，然后重跑这道题看步数有没有变少。');
    } else {
      out.push('', '  确认加入的话，我直接落库，然后重跑这道题验证。');
    }
  }
  return out.join('\n');
}

/** 证不出来 —— 把失败现场摊成一份缺口报告。 */
export function diagnoseSolid(res) {
  if (res.ok) return null;
  const gaps = res.gaps || [];
  if (!gaps.length) {
    return {
      goal: res.goal,
      verdict: 'no_trace',
      lines: ['证不出来，而且没留下失败轨迹 —— 这通常意味着目标在解析阶段就没认出来，或者预算在最外层就烧光了。'],
    };
  }

  // 分两类，性质完全不同：
  //   noLaw  —— 没有任何法则的结论能匹配这个谓词。这是真缺定理。
  //   stuck   —— 法则有一堆，但前提凑不齐。这是缺事实，或者缺一条中间结论。
  const noLaw = gaps.filter(g => !g.tried.length);
  const stuck = gaps.filter(g => g.tried.length);

  const lines = [];
  lines.push(`证不出来：${res.goal}`);

  if (noLaw.length) {
    lines.push('', '① 这些目标，一条法则都够不着（缺定理）：');
    for (const g of noLaw.slice(0, 6)) lines.push(`   ${g.goal}`);
    lines.push('   → 义原库里没有任何法则能推出这个谓词。要么补一条判定/性质定理，');
    lines.push('     要么这个谓词根本不该出现（题面读错了）。');
  }

  if (stuck.length) {
    lines.push('', '② 这些目标，法则在但前提凑不齐（缺事实或中间结论）：');
    for (const g of stuck.slice(0, 6)) {
      lines.push(`   ${g.goal}`);
      lines.push(`     试过：${g.tried.slice(0, 6).join('、')}${g.tried.length > 6 ? ` 等 ${g.tried.length} 条` : ''}`);
    }
    lines.push('   → 定理是有的，差的是喂给它的前提。要么题面少读了条件，');
    lines.push('     要么需要先证一条中间结论 —— 那条中间结论就是该补的东西。');
  }

  return {
    goal: res.goal,
    verdict: noLaw.length ? 'missing_theorem' : 'missing_fact',
    noLaw: noLaw.map(g => g.goal),
    stuck: stuck.map(g => ({ goal: g.goal, tried: g.tried })),
    lines,
  };
}

/** 缺口报告印成人话。 */
export function formatGapReport(res) {
  const d = diagnoseSolid(res);
  if (!d) return '';
  return d.lines.join('\n');
}
