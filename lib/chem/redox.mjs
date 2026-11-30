/* 氧化还原反应 —— 人教版化学必修1 第一章 第三节
 *
 *   课本给的是三层递进（第 2453-2462 行「氧化还原反应概念的发展」）：
 *     得氧失氧        → 元素（宏观视角）
 *     元素化合价升降   → 元素（宏观视角）
 *     电子转移        → 电子（微观视角）
 *
 *   判定链（第 1950、2041-2046 行原文）：
 *     「反应前后有元素的化合价发生变化，是氧化还原反应的重要特征。」
 *     「氧化还原反应中一定存在着电子转移，有的是电子得失，
 *       有的是共用电子对偏移。这就是氧化还原反应的本质。」
 *     「元素的原子失去电子（或电子对偏离），则元素的化合价升高，物质被氧化；
 *       元素的原子得到电子（或电子对偏向），则元素的化合价降低，物质被还原。」
 *
 *   所以这个模块的**地基不是清单，是化合价**。
 *   只要能从化学式算出每个元素的价，氧化还原就是纯比较：
 *     升高 → 被氧化 → 该物质是还原剂
 *     降低 → 被还原 → 该物质是氧化剂
 *   写成「O2、Cl2、KMnO4 是氧化剂」的清单，换一道没见过的题就趴窝 ——
 *   那正是 R-C29 要防的。
 */

import { parseFormula, parseEquation } from './equation.mjs';
import { splitIonic } from './metathesis.mjs';

/* ══════════════════════════════════════════════════════════
 * 一、化合价推断
 * ══════════════════════════════════════════════════════════ */

/** 永远固定的价 —— 这几个元素在中学化学里没有第二副面孔。 */
const ALWAYS_FIXED = {
  F: -1,
  // 碱金属
  Li: 1, Na: 1, K: 1, Rb: 1, Cs: 1,
  // 碱土金属
  Be: 2, Mg: 2, Ca: 2, Sr: 2, Ba: 2,
  // 其余固定
  Al: 3, Zn: 2, Ag: 1,
};

const ALKALI = new Set(['Li', 'Na', 'K', 'Rb', 'Cs']);
const ALKALINE = new Set(['Be', 'Mg', 'Ca', 'Sr', 'Ba']);

/**
 * 在一个「电中性的片段」里求目标元素的价。
 *
 * @param {object} counts  元素→原子数，如 {H:2, O:2}
 * @param {number} charge  这个片段的总电荷（离子团用，中性分子传 0）
 * @param {string} target  目标元素符号
 *
 * 固定价的优先级，是**推演出来的**，不是抄的：
 *
 *   ① F 永远 -1（电负性最强，抢电子不含糊）
 *   ② 碱金属/碱土/Al/Zn/Ag 永远固定（只有一副面孔）
 *   ③ **有 H 且无金属 → 固定 H = +1，O 不固定**
 *        H₂O   H=+1 → O=-2 ✓
 *        H₂O₂  H=+1 → O=-1 ✓   ← 如果反过来固定 O=-2，这里就错了
 *        NH₃   H=+1 → N=-3 ✓
 *   ④ **无 H → 固定 O = -2**
 *        Fe₂O₃ 无 H → O=-2 → Fe=+3 ✓
 *        KMnO₄ 无 H → O=-2 → Mn=+7 ✓
 *        若这里也「O 不固定」，Fe₂O₃ 里 Fe 和 O 两个都未知，直接无解。
 *   ⑤ 剩唯一未知的反推
 *
 *   ③④ 这个分岔是关键：O 在 H₂O₂/Na₂O₂ 里是 -1 不是 -2，
 *   但 Fe₂O₃ 里必须有 O=-2 才解得开。分岔条件恰好是「有没有 H」。
 *
 *   反过来验证：
 *     NaH  Na 固定 +1 → H=-1 ✓（H 走反推，不预设 +1）
 *     OF₂  F 固定 -1  → O=+2 ✓（O 走反推，不预设 -2）
 *     Na₂O₂ Na 固定 +1 → O=-1 ✓
 *   三条都是「不预设就自动对」，说明优先级设计是自洽的。
 */
function valenceInGroup(counts, charge, target) {
  const fixed = {};

  // ① F
  if (counts.F) fixed.F = -1;

  // ② 金属
  for (const e of Object.keys(counts)) {
    if (fixed[e] !== undefined) continue;
    if (ALWAYS_FIXED[e] !== undefined) fixed[e] = ALWAYS_FIXED[e];
  }

  /* ③ H 什么时候能钉成 +1 —— 三个条件取并集：
   *
   *    a) 无金属           → H 是 +1（H₂O、H₂O₂、H₂SO₄、NH₄⁺）
   *    b) 有金属**但有氧**  → H 也是 +1（NaHCO₃ 的 HCO₃⁻ 里 H 是 +1）
   *    c) 有金属且无氧      → H **不能**钉，必须反推（NaH、CaH₂ 里 H 是 -1）
   *
   *   为什么 b 要单独说：NaHCO₃ 里 Na 是金属，按 a 会「不钉 H」，
   *   于是 H、C 两个都未知，直接报缺 —— 但碳酸氢钠是必修1 的常规物质，不该缺。
   *   化学上区分得很清楚：**含氧酸根里的氢一定是 +1，金属氢化物里的氢才是 -1**，
   *   而金属氢化物不含氧。所以「有没有 O」正好是这两类的分界。
   *   NaH（无 O）→ H 反推得 -1 ✓
   *   NaHCO₃（有 O）→ H 钉 +1，C 反推得 +4 ✓
   *   NH₄⁺（无金属，无 O）→ 走 a，H 钉 +1，N 反推得 -3 ✓ */
  const hasMetal = Object.keys(counts).some(
    e => ALKALI.has(e) || ALKALINE.has(e) || ALWAYS_FIXED[e] !== undefined,
  );
  if (counts.H && (!hasMetal || counts.O)) fixed.H = 1;

  /* ④ 若固定完还剩两个以上未知、且其中有 O → 固定 O = -2。
   *
   *    这里的判据是「剩几个未知」，**不是「有没有 H」**。
   *    一开始按「有 H 就不固定 O、无 H 就固定 O」写，Na₂O₂ 和 OF₂ 都算错了：
   *      Na₂O₂  Na 已固定 +1 → 只剩 O 一个未知 → 应该反推得 -1
   *             但「无 H 就固定 O=-2」会把它钉成 -2，错。
   *      OF₂    F 已固定 -1 → 只剩 O 一个未知 → 应该反推得 +2
   *             同上被钉成 -2，错。
   *    真正的分岔是：
   *      只剩一个未知 → 反推（Na₂O₂→-1、OF₂→+2、H₂O₂→-1、NaH→-1 全靠这条）
   *      剩两个以上未知 → 必须有元素被钉住才能解，这时钉 O（Fe₂O₃、KMnO₄ 靠这条）
   *    两个条件不冲突，因为「只剩一个未知」时压根不需要钉 O。 */
  const unknownAfterH = Object.keys(counts).filter(e => fixed[e] === undefined);
  if (unknownAfterH.length >= 2 && counts.O && fixed.O === undefined) {
    fixed.O = -2;
  }

  // ⑤ 未知元素
  const unknown = Object.keys(counts).filter(e => fixed[e] === undefined);

  if (!unknown.includes(target)) {
    return { ok: true, valence: fixed[target], via: 'fixed' };
  }
  if (unknown.length > 1) {
    return {
      ok: false,
      reason: `片段里「${target}」以外的 ${unknown.filter(e => e !== target).join('、')} 也没有已知价，无从反推`,
      unknown,
    };
  }
  const knownSum = Object.entries(fixed)
    .reduce((a, [e, v]) => a + v * counts[e], 0);
  const v = (charge - knownSum) / counts[target];
  if (!Number.isInteger(v)) {
    /* 非整数不一定是算错 —— Fe₃O₄ 的 Fe 平均价是 +8/3，真实是
     * FeO·Fe₂O₃：两个 Fe³⁺ 一个 Fe²⁺。这叫**混合价态**，课本讲铁时会说。
     * 所以给平均价 + 上下界候选，让上层自己决定：
     *   判氧化还原时，若候选价全部同向变化（3Fe+2O₂=Fe₃O₄ 里 Fe 从 0 → +2/+3
     *   全部升高），结论是确定的；若候选价变化方向不一致，才需要报缺。 */
    const lo = Math.floor(v), hi = Math.ceil(v);
    return {
      ok: true, valence: v, via: 'mixed',
      mixed: true, candidates: [lo, hi],
      reason: `平均价 ${v}，非整数 —— 混合价态（如 Fe₃O₄ = FeO·Fe₂O₃）`,
    };
  }
  return { ok: true, valence: v, via: 'derived' };
}

/**
 * 求某元素在某个化学式里的化合价。
 *
 * 返回 { ok, valences: number[], via, reason }
 *   valences 是**数组**，因为同一化学式里同种元素可能有两个价：
 *     NH₄NO₃ 的 N 是 [-3, +5]
 *     Cl₂ + H₂O = HCl + HClO 是歧化反应，但那是跨物质的
 *   所以不返回单值。调用方要单值时自己判断 length === 1。
 */
export function valenceInFormula(formula, elem) {
  const f = String(formula).trim();

  // ① 单质 → 0 价。这是定义，不是查表。
  const pf = parseFormula(f);
  if (!pf.ok) return { ok: false, valences: [], reason: `「${f}」不是合法化学式` };
  const counts = pf.counts;
  const elems = Object.keys(counts);
  if (elems.length === 1) {
    if (elems[0] !== elem) {
      return { ok: false, valences: [], reason: `${f} 里没有 ${elem}` };
    }
    return { ok: true, valences: [0], via: 'element', reason: '单质，化合价为 0' };
  }

  if (!counts[elem]) {
    return { ok: false, valences: [], reason: `${f} 里没有 ${elem}` };
  }

  /* ② 先试离子团拆分。
   *   NH₄NO₃ 这种必须拆：整体算的话 H=+4、O=-6 → N 总价 +2 → 每个 N 得 +1，
   *   而真实是 NH₄⁺ 里 -3、NO₃⁻ 里 +5。拆开各自带电荷算才准。 */
  const sp = splitIonic(f);
  if (sp.ok) {
    const cCounts = parseFormula(sp.cation.sym);
    const aCounts = parseFormula(sp.anion.sym);
    const parts = [];
    if (cCounts.ok && cCounts.counts[elem]) {
      parts.push(valenceInGroup(cCounts.counts, sp.cation.charge, elem));
    }
    if (aCounts.ok && aCounts.counts[elem]) {
      parts.push(valenceInGroup(aCounts.counts, sp.anion.charge, elem));
    }
    if (parts.length && parts.every(p => p.ok)) {
      return {
        ok: true,
        valences: parts.map(p => p.valence),
        via: 'ionic-group',
        reason: `按离子团拆开算（${sp.cation.sym}${sp.cation.n > 1 ? sp.cation.n : ''} / ${sp.anion.sym}${sp.anion.n > 1 ? sp.anion.n : ''}）`,
      };
    }
  }

  // ③ 整体算
  const g = valenceInGroup(counts, 0, elem);
  if (!g.ok) return { ok: false, valences: [], reason: g.reason };
  if (g.mixed) {
    return {
      ok: true, valences: [g.valence], via: g.via,
      mixed: true, candidates: g.candidates, reason: g.reason,
    };
  }
  return { ok: true, valences: [g.valence], via: g.via };
}

/* ══════════════════════════════════════════════════════════
 * 二、氧化还原判定
 * ══════════════════════════════════════════════════════════ */

/** 物质在某反应里的角色 —— 课本第 2488-2492 行那张表 */
export const ROLE = {
  氧化剂: { 电子: '得到电子（或电子对偏向）', 化合价: '降低', 本身: '被还原', 反应: '还原反应' },
  还原剂: { 电子: '失去电子（或电子对偏离）', 化合价: '升高', 本身: '被氧化', 反应: '氧化反应' },
};

/**
 * 判定一个反应是不是氧化还原，以及谁氧化谁还原。
 *
 * 返回 {
 *   ok, isRedox,
 *   changes: [{ elem, from, to, delta, side }],   逐元素
 *   oxidants: [物质], reductants: [物质],
 *   ambiguous: [物质],   既升又降（歧化/归中）
 *   electrons,           转移电子数（按最小公倍数）
 *   reason,
 * }
 */
export function analyzeRedox(equation) {
  const eq = parseEquation(equation);
  if (!eq.ok) return { ok: false, reason: `式子解析失败：${eq.reason || equation}` };

  /* 把两边所有「元素 + 价」摊平。
   *   同一物质里同种元素有多个价（NH₄NO₃）时，逐个列出。 */
  const collect = (side) => {
    const out = [];
    for (const item of side) {
      for (const elem of Object.keys(item.counts)) {
        const v = valenceInFormula(item.formula, elem);
        if (!v.ok) {
          out.push({ formula: item.formula, elem, ok: false, reason: v.reason });
          continue;
        }
        for (const val of v.valences) {
          out.push({ formula: item.formula, elem, ok: true, valence: val });
        }
      }
    }
    return out;
  };

  const L = collect(eq.left);
  const R = collect(eq.right);

  // 有算不出价的元素就报缺，不猜
  const bad = [...L, ...R].filter(x => !x.ok);
  if (bad.length) {
    const uniq = [...new Set(bad.map(x => `${x.formula} 的 ${x.elem}`))];
    return {
      ok: false,
      reason: `这些元素的价算不出来，无法判定：${uniq.slice(0, 6).join('、')}`,
      missing: uniq,
    };
  }

  /* 按元素比对。
   *   同一元素在左边可能有多个价（NH₄NO₃ 的 N 是 -3 和 +5），
   *   右边也可能。所以按「值的多重集」比：
   *   取左边每个价，看右边是否有对应的高/低价。 */
  const byElem = new Map();
  for (const x of L) {
    if (!byElem.has(x.elem)) byElem.set(x.elem, { left: [], right: [] });
    byElem.get(x.elem).left.push({ v: x.valence, f: x.formula });
  }
  for (const x of R) {
    if (!byElem.has(x.elem)) byElem.set(x.elem, { left: [], right: [] });
    byElem.get(x.elem).right.push({ v: x.valence, f: x.formula });
  }

  const changes = [];
  for (const [elem, { left, right }] of byElem) {
    if (!left.length || !right.length) continue;   // 只在一侧出现，不可能变价
    const lv = [...new Set(left.map(x => x.v))].sort((a, b) => a - b);
    const rv = [...new Set(right.map(x => x.v))].sort((a, b) => a - b);
    if (lv.length === 1 && rv.length === 1) {
      if (lv[0] !== rv[0]) {
        changes.push({
          elem,
          from: lv[0], to: rv[0],
          delta: rv[0] - lv[0],
          direction: rv[0] > lv[0] ? '升高' : '降低',
        });
      }
      continue;
    }
    /* 多价情况（歧化/归中/同物质多价）。
     *   取左边最小值和右边最大值比，再取左边最大值和右边最小值比，
     *   两个方向都可能变 —— 直接全列，交给调用方看。 */
    const lMin = lv[0], lMax = lv[lv.length - 1];
    const rMin = rv[0], rMax = rv[rv.length - 1];
    if (lMin < rMax) {
      changes.push({ elem, from: lMin, to: rMax, delta: rMax - lMin, direction: '升高', note: '多价' });
    }
    if (lMax > rMin) {
      changes.push({ elem, from: lMax, to: rMin, delta: rMin - lMax, direction: '降低', note: '多价' });
    }
  }

  if (!changes.length) {
    return { ok: true, isRedox: false, changes: [], oxidants: [], reductants: [], ambiguous: [],
      reason: '所有元素化合价都没变，不是氧化还原反应' };
  }

  /* 谁被氧化 / 谁被还原 —— 落到**物质**层面。
   *   课本：「所含元素的化合价升高……的物质是还原剂」
   *   所以含「升高元素」的物质 = 还原剂，含「降低元素」的物质 = 氧化剂。
   *   同一物质两个角色都有 = 歧化（如 Cl₂ + H₂O），单独列，不硬判。 */
  const upElems = new Set(changes.filter(c => c.direction === '升高').map(c => c.elem));
  const downElems = new Set(changes.filter(c => c.direction === '降低').map(c => c.elem));

  const roles = new Map();
  const touch = (f) => {
    if (!roles.has(f)) roles.set(f, { up: false, down: false });
    return roles.get(f);
  };
  for (const x of L) {
    if (upElems.has(x.elem)) touch(x.formula).up = true;
    if (downElems.has(x.elem)) touch(x.formula).down = true;
  }

  const oxidants = [], reductants = [], ambiguous = [];
  for (const [f, r] of roles) {
    if (r.up && r.down) ambiguous.push(f);
    else if (r.up) reductants.push(f);
    else if (r.down) oxidants.push(f);
  }

  /* 转移电子数 —— 用**总价差**算，不是逐条 delta 相加。
   *
   *   一开始写成「每条变价的 delta × 该元素总原子数」相加，2KMnO₄ 分解那里崩了：
   *     Mn 左边全是 +7（2 个原子），右边 K₂MnO₄ 里 +6、MnO₂ 里 +4。
   *     逐条算只知道「有 7→6、有 7→4」，**不知道各有几个原子**，
   *     于是算成 3×2=6，而 O 那边算出 16，16/6 明显不平 —— 但方程式其实是对的。
   *
   *   正解是**代数和**：某元素在一边的「总价」= Σ(价 × 原子数 × 系数)。
   *   右边总价 - 左边总价 = 该元素净得失的电子数（正=失，负=得）。
   *   这个算法不需要知道「几个变 +6、几个变 +4」，
   *   因为总和本身就是答案：7×2=14 → 6+4=10，净得 4。O 那边 -16 → -12，净失 4。平。
   *
   *   多价元素的「总价」按原子数均分：
   *     NH₄NO₃ 的 N 是 [-3, +5]，counts.N=2 → 平均 1 × 2 = 2（正好 -3+5）
   *     N₂O₄ 的 N 是 [+4]，counts.N=2 → 4 × 2 = 8
   *   所以是「平均价 × 原子数」，不是「价之和」。
   *
   *   这个字段的真正用途是**自检**：up ≠ down 说明要么方程式没配平、
   *   要么化合价推错了 —— 两种都是真问题，不该悄悄吞掉。 */
  const totalValence = (side, elem) => {
    let sum = 0;
    for (const item of side) {
      const c = item.counts[elem];
      if (!c) continue;
      const v = valenceInFormula(item.formula, elem);
      if (!v.ok) return null;
      const avg = v.valences.reduce((a, b) => a + b, 0) / v.valences.length;
      sum += avg * c * item.coef;
    }
    return sum;
  };

  let totalUp = 0, totalDown = 0;
  for (const elem of byElem.keys()) {
    const lv = totalValence(eq.left, elem);
    const rv = totalValence(eq.right, elem);
    if (lv === null || rv === null) continue;
    const d = rv - lv;
    if (d > 0) totalUp += d;
    else if (d < 0) totalDown += -d;
  }

  return {
    ok: true,
    isRedox: true,
    changes,
    oxidants,
    reductants,
    ambiguous,
    /* electrons.up / down 是**净**得失：右边总价 - 左边总价。
     *   歧化反应（Cl₂+H₂O、2H₂O₂ 分解、2KMnO₄ 分解）净值为 0，
     *   因为同一元素自己升自己降、正好抵消。
     *   但「转移电子数」在课本语境里问的是**内部转移量**（Cl₂+H₂O 是 1），
     *   不是净值。这两个数在歧化时不同，所以：
     *     净值 → electrons.up / down（用于自检配平，必须相等）
     *     内部量 → 看 ambiguous 非空，说明这个反应有内部转移，
     *             具体多少要按歧化的那个物质单独算（本模块不代算，报疑） */
    electrons: {
      up: totalUp, down: totalDown,
      balanced: totalUp === totalDown,
      netOnly: ambiguous.length > 0,
    },
    reason: `${changes.map(c => `${c.elem} ${c.from}→${c.to}`).join('，')}`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 三、单质/化合物的角色速判（课本第 2178-2180 行）
 * ══════════════════════════════════════════════════════════ */

/* 课本明文的常用清单 —— 这是**课本给的举例**，不是全集。
 *   原文：「在中学化学中，常用作氧化剂的物质有 O₂、Cl₂、浓硫酸、HNO₃、
 *          KMnO₄、FeCl₃ 等；常用作还原剂的物质有活泼的金属单质如 Al、Zn、Fe，
 *          以及 C、H₂、CO、KI 等。」
 *   注意「等」字 —— 是举例。所以这张表只用来「快速认出常见物」，
 *   真正的判定必须走 analyzeRedox。 */
export const COMMON_OXIDANTS = ['O2', 'Cl2', 'H2SO4', 'HNO3', 'KMnO4', 'FeCl3'];
export const COMMON_REDUCTANTS = ['Al', 'Zn', 'Fe', 'C', 'H2', 'CO', 'KI'];

export function isCommonOxidant(formula) {
  return COMMON_OXIDANTS.includes(String(formula).trim());
}
export function isCommonReductant(formula) {
  return COMMON_REDUCTANTS.includes(String(formula).trim());
}
