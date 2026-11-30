/* 元素周期律 —— 人教版化学必修1 第四章 第二节
 *
 *   课本这一节讲的是**一条因果链**，不是一堆结论：
 *
 *     核电荷数增加 → 电子层数增多 → 原子半径增大
 *                  → 原子核对最外层电子的引力减弱
 *                  → 失去最外层电子的能力增强
 *                  → 金属性增强（非金属性减弱）
 *
 *   原文（第 7039-7046 行）：
 *     「随着核电荷数的增加，碱金属元素原子的电子层数逐渐增多，原子半径
 *       逐渐增大，原子核对最外层电子的引力逐渐减弱，原子失去最外层电子
 *       的能力逐渐增强。即从锂到铯，金属性逐渐增强。」
 *
 *   同主族方向（第 7336-7339 行）：
 *     「同主族元素从上到下原子核外电子层数依次增多，原子半径逐渐增大，
 *       失电子能力逐渐增强，得电子能力逐渐减弱。所以，金属性逐渐增强，
 *       非金属性逐渐减弱。」
 *
 *   所以本模块的核心函数是 `metallicTrend(a, b)` —— 它给的不是「谁更强」，
 *   而是**这条链每一步的走向**。结论是链算出来的，不是查表查出来的。
 *
 *   ── 两条数据约束（R-C30）──
 *
 *   ① 主族清单：周期表结构有唯一权威全集（IUPAC 定版），所以**做全**
 *      —— 44 个主族元素，ⅠA~ⅦA + 0 族，一个不漏。
 *      为什么不从 shells 推：Cu 的最外层是 1，但它是 ⅠB 副族。
 *      电子排布判不出「d 区满壳但仍是副族」这种情况，只能靠周期表结构。
 *
 *   ② 原子半径：课本**只在图 4-7 给了碱金属五个**（Li 0.152、Na 0.186、
 *      K 0.227、Rb 0.248、Cs 0.265，单位 nm），没有完整表。
 *      按 R-C30 照课本抽并报缺 —— 不拿「我记得的半径」去填。
 *      课本还给了定义（第 6975 行）：
 *      「金属的原子半径指固态金属单质里 2 个相邻原子核间距离的一半。」
 *      —— 注意这是**金属**半径的定义，跟共价半径、范德华半径不是一回事，
 *      所以不同来源的半径数值不能直接比。
 */
import { chemCtx } from './registry.mjs';
/* 实测数据从事实层读 —— 义原层不再内置数值。
 *   主人 2026-11-25 定：实测数据和理论概念必须分开。
 *   原子半径是**测出来的**（X 射线衍射），不是推出来的，所以它在
 *   ingest/facts/chem/atomic_radius.json，不在这个文件里。 */
import { radiusOf, radiusCoverage } from './facts.mjs';

/* ══════════ 周期表结构（IUPAC 定版，做全） ══════════ */
export const GROUP_LABELS = ['ⅠA', 'ⅡA', 'ⅢA', 'ⅣA', 'ⅤA', 'ⅥA', 'ⅦA', '0'];

/** 主族元素 → 族。44 个，ⅠA~ⅦA + 0 族，一个不漏。 */
export const MAIN_GROUP = {
  /* ⅠA */
  H: 'ⅠA', Li: 'ⅠA', Na: 'ⅠA', K: 'ⅠA', Rb: 'ⅠA', Cs: 'ⅠA', Fr: 'ⅠA',
  /* ⅡA */
  Be: 'ⅡA', Mg: 'ⅡA', Ca: 'ⅡA', Sr: 'ⅡA', Ba: 'ⅡA', Ra: 'ⅡA',
  /* ⅢA */
  B: 'ⅢA', Al: 'ⅢA', Ga: 'ⅢA', In: 'ⅢA', Tl: 'ⅢA',
  /* ⅣA */
  C: 'ⅣA', Si: 'ⅣA', Ge: 'ⅣA', Sn: 'ⅣA', Pb: 'ⅣA',
  /* ⅤA */
  N: 'ⅤA', P: 'ⅤA', As: 'ⅤA', Sb: 'ⅤA', Bi: 'ⅤA',
  /* ⅥA */
  O: 'ⅥA', S: 'ⅥA', Se: 'ⅥA', Te: 'ⅥA', Po: 'ⅥA',
  /* ⅦA */
  F: 'ⅦA', Cl: 'ⅦA', Br: 'ⅦA', I: 'ⅦA', At: 'ⅦA',
  /* 0 族（稀有气体） */
  He: '0', Ne: '0', Ar: '0', Kr: '0', Xe: '0', Rn: '0',
};

/* 原子半径（nm）—— 从**事实层**读，这个文件不再存数值。
 *
 *   事实层：ingest/facts/chem/atomic_radius.json
 *   覆盖：只有碱金属五个（课本图 4-7 就给了这些）
 *   类型：**金属半径**（固态、相邻原子核间距的一半，第 6975 行）
 *
 *   ⚠ 这个「只有五个」不是我们偷懒，是课本只给了五个。
 *   按 R-C30：照课本抽并报缺，不拿外部数据填 ——
 *   填了看着完整，实际上把「课本覆盖」和「已知世界」混成一件事。
 *
 *   为什么不能换成共价半径：金属半径和共价半径差 20% 以上，
 *   Na 的共价半径是 0.154 nm，金属半径是 0.186 nm。不标类型就没法比。 */
export const ATOMIC_RADIUS = (() => {
  const out = {};
  try {
    for (const sym of radiusCoverage()) {
      const r = radiusOf(sym);
      if (r.ok) out[sym] = r.value;
    }
  } catch {
    /* 事实层不可用时给空表 —— 让 atomicRadius 全部报缺，
     * 而不是拿一份过期的硬编码数值顶上。 */
  }
  return out;
})();

export const ATOMIC_RADIUS_SOURCE =
  '事实层 ingest/facts/chem/atomic_radius.json（人教版化学必修1 图 4-7；金属半径定义见第 6975 行）';

/* ══════════ 位置 ══════════ */

/** 元素符号 → { period, group, groupLabel, isMainGroup, valenceElectrons } */
export function positionOf(sym) {
  const s = String(sym).trim();
  const shells = chemCtx().shells || {};
  const rec = shells[s];
  if (!rec) return { ok: false, reason: `周期表里没有「${s}」` };

  const period = rec.layers.length;
  const groupLabel = MAIN_GROUP[s] || null;
  const isMainGroup = groupLabel !== null;

  /* 主族：族序数 = 最外层电子数（第 8477-8479 行：
   *   「主族元素的最高正化合价等于它所处的族序数，
   *     因为族序数与最外层电子（价电子）数相同。」）
   * 副族：最外层电子数 ≠ 族序数（Fe 最外层 2，却是 Ⅷ 族），
   *   所以副族不给族序数，只报最外层电子数 —— 报缺而不是猜。 */
  return {
    ok: true,
    symbol: s,
    period,
    group: isMainGroup ? groupLabel : null,
    groupLabel: isMainGroup ? groupLabel : '副族',
    isMainGroup,
    layers: rec.layers,
    valenceElectrons: rec.outer,
    Z: rec.Z,
    reason: isMainGroup
      ? `${s} 在第 ${period} 周期、${groupLabel} 族，最外层 ${rec.outer} 个电子`
      : `${s} 在第 ${period} 周期，是副族元素（最外层 ${rec.outer} 个电子，但副族的族序数不等于最外层电子数，报缺不猜）`,
  };
}

/**
 * 原子半径（nm）。课本只给了碱金属五个，其余报缺。
 *
 *   返回里**必须带半径类型和条件** —— 光给 0.186 是没用的：
 *   别处的「Na 半径 0.154」也对，那是共价半径。不标类型就没法比。
 *   这两个字段直接来自事实层，义原层不自己拼。
 */
export function atomicRadius(sym) {
  const r = radiusOf(sym);
  if (!r.ok) return r;
  return {
    ok: true,
    value: r.value,
    unit: r.unit,
    radiusType: r.radiusType,       // 「金属半径」
    definition: r.definition,        // 「2 个相邻原子核间距离的一半」
    condition: r.condition,          // 「固态金属单质、室温」
    source: r.source,
    reason: r.reason,
  };
}

/* ══════════ 递变 ══════════ */

/**
 * 比较两个元素的金属性强弱，并给出**每一步的推导**。
 *   不给「谁更强」这个孤立结论，给整条链 —— 这样换一对元素也照样推。
 */
export function metallicTrend(a, b) {
  const A = positionOf(a), B = positionOf(b);
  if (!A.ok) return A;
  if (!B.ok) return B;

  /* 判据一：同主族（纵向）—— 第 7336-7339 行 */
  if (A.isMainGroup && B.isMainGroup && A.group === B.group) {
    const down = A.period < B.period ? [A, B] : [B, A];
    const [up, low] = down;
    return {
      ok: true,
      relation: '同主族',
      stronger: low.symbol,
      weaker: up.symbol,
      steps: [
        `从上到下：${up.symbol}（第 ${up.period} 周期）→ ${low.symbol}（第 ${low.period} 周期），电子层数增多`,
        '原子半径增大',
        '原子核对最外层电子的引力减弱',
        '失电子能力增强',
        `金属性：${low.symbol} > ${up.symbol}`,
      ],
      basis: '第 7336-7339 行：同主族从上到下电子层数依次增多，原子半径逐渐增大，失电子能力增强',
      /* 一处必须说清的分歧 —— Li 与 Na。
       *
       *   周期律：Na 的金属性 > Li（同主族，Na 在下面，半径更大，更易失电子）。
       *   九下的金属活动性顺序：Li 排在 Na **前面**（Li 更活泼）。
       *
       *   两个说法都对，因为量的不是同一件事：
       *   周期律的「金属性」= 气态原子失电子的能力（电离能），Na 的电离能确实比 Li 小；
       *   活动性顺序的「活泼」= 在水溶液里被氧化的倾向（电极电势），
       *   而 Li⁺ 半径极小、水合能特别大，把 Li 的标准电极电势拉到 −3.04 V，
       *   比 Na 的 −2.71 V 更负，所以水里 Li 更凶。
       *
       *   这不是矛盾，是**两种尺子**。所以本模块不拿活动性顺序校验同主族递变 ——
       *   只在同周期方向两者一致（K > Ca、Na > Mg 都对得上）。
       *
       *   ── 一处必须纠正的说法 ──
       *
       *   上一版这条 note 写的是「九下的金属活动性顺序里 Li 排在 Na 前面」。
       *   **这是错的** —— 课本的活动性顺序（K Ca Na Mg Al Zn Fe Sn Pb H Cu Hg Ag Pt Au）
       *   里**根本没有 Li**，只有 15 个常见金属。
       *
       *   真正的原因是：Li 的 E° = −3.04 V 比 K 的 −2.93 V 还负，
       *   按 E° 排 Li 该在 K 前面。但那样一来「从上到下金属性增强」的直觉就断了 ——
       *   课本索性不把 Li 放进去。
       *
       *   这个错是事实层建起来之后才被发现的：以前 note 只是段文字，
       *   没有数据跟它对账；现在 activity_order.json 里 _omitted_li 白纸黑字写着
       *   「课本这个顺序里没有 Li」，一比对就露馅了。
       *   ——这正是主人要的「义原被事实校验」。 */
      note: (up.symbol === 'Li' || low.symbol === 'Li')
        ? '注意：这里说的是「气态原子失电子能力」（周期律的定义），所以 Na > Li。'
          + '课本九下的金属活动性顺序里**没有 Li** —— 15 个常见金属里不含它。'
          + '原因：Li 的 E° = −3.04 V 比 K 的 −2.93 V 还负，按电极电势排它该在最前面，'
          + '但那样会打乱「从上到下金属性增强」的直觉。两种尺子：周期律看电离能，活动性顺序看电极电势；'
          + 'Li⁺ 半径极小、水合能特别大，把 E° 拉到 −3.04 V。'
        : undefined,
    };
  }

  /* 判据二：同周期（横向）—— 第 8585-8592 行练习题的结论 */
  if (A.period === B.period) {
    const left = A.valenceElectrons < B.valenceElectrons ? A : B;
    const right = left === A ? B : A;
    if (left.valenceElectrons === right.valenceElectrons) {
      return { ok: false, reason: `同周期但最外层电子数相同（${left.symbol}/${right.symbol}），判不出` };
    }
    return {
      ok: true,
      relation: '同周期',
      stronger: left.symbol,
      weaker: right.symbol,
      steps: [
        `同在第 ${A.period} 周期：${left.symbol} 最外层 ${left.valenceElectrons} 个，${right.symbol} 最外层 ${right.valenceElectrons} 个`,
        '从左到右：核电荷数增加，电子层数不变',
        '原子半径减小（核电荷对最外层引力增强）',
        '失电子能力减弱、得电子能力增强',
        `金属性：${left.symbol} > ${right.symbol}（非金属性：${right.symbol} > ${left.symbol}）`,
      ],
      basis: '第 8585-8592 行练习题：第三周期从左到右原子半径逐渐减小，金属性逐渐减弱，非金属性逐渐增强',
    };
  }

  /* 既不同主族也不同周期 —— 课本没给跨区比较的判据 */
  return {
    ok: false,
    reason: `${A.symbol}（第 ${A.period} 周期 ${A.groupLabel}）与 ${B.symbol}（第 ${B.period} 周期 ${B.groupLabel}）既不同主族也不同周期，课本没有给跨区比较的判据 —— 报缺，不硬判`,
  };
}

/* ══════════ 化合价 ══════════ */

/**
 * 最高正化合价。
 *   第 8477-8479 行：「主族元素的最高正化合价等于它所处的族序数，
 *   因为族序数与最外层电子（价电子）数相同。」
 *
 *   **F 和 O 是例外**，但理由不同：
 *   - F 电负性最强，在化合物里只显 −1 价，没有正价；
 *   - O 通常 −2，只在 OF₂ 里显 +2（因为 F 比 O 更抓电子）。
 *   课本正文没点这两条例外，但它们不是「特殊规定」而是
 *   「电负性排序」的直接推论 —— F > O > 其他，所以 F 抓不到别人的电子就
 *   只能显负价。所以这里给的是**带说明的报缺**，不是硬塞一个 7。
 */
export function maxPositiveValence(sym) {
  const s = String(sym).trim();
  const p = positionOf(s);
  if (!p.ok) return p;
  if (!p.isMainGroup) {
    return { ok: false, reason: `${s} 是副族元素，课本没给副族最高正价与族序数的关系` };
  }
  if (s === 'F') {
    return {
      ok: false,
      reason: 'F 电负性最强，在化合物里只显 −1 价，没有正化合价 —— 这是电负性排序的推论，不是特殊规定',
    };
  }
  if (s === 'O') {
    return {
      ok: true, value: 2, note: 'O 通常显 −2 价；唯一显正价的情况是 OF₂ 中的 +2（因为 F 比 O 更抓电子）',
    };
  }
  if (s === 'He' || s === 'Ne') {
    return { ok: false, reason: `${s} 最外层已满，通常不成键，谈不上正化合价` };
  }
  const g = GROUP_LABELS.indexOf(p.group) + 1;   // ⅠA→1 … ⅦA→7；0 族→8
  if (p.group === '0') return { ok: false, reason: `${s} 是稀有气体，通常不成键，没有正化合价` };
  return { ok: true, value: g, note: `最高正价 = 族序数 = ${g}` };
}

/** 最低负化合价 = 最外层电子数 − 8（ⅣA~ⅦA）。 */
export function minNegativeValence(sym) {
  const s = String(sym).trim();
  const p = positionOf(s);
  if (!p.ok) return p;
  if (!p.isMainGroup) return { ok: false, reason: `${s} 是副族元素，课本没给副族负价规则` };
  if (p.valenceElectrons <= 3) {
    return { ok: false, reason: `${s} 最外层只有 ${p.valenceElectrons} 个电子，通常显正价，不显负价` };
  }
  if (p.group === '0') return { ok: false, reason: `${s} 是稀有气体，通常不成键` };
  return {
    ok: true,
    value: p.valenceElectrons - 8,
    note: `最低负价 = 最外层电子数 − 8 = ${p.valenceElectrons} − 8`,
  };
}

/**
 * 自检：非金属的 |最高正价| + |最低负价| 是否等于 8。
 *
 *   **这是自检，不是推导依据**（R-C28）。
 *   第 8491-8499 行：「非金属元素的最高正化合价和它的负化合价的绝对值之和等于 8。」
 *   成立的前提是「最高正价 + 最低负价」这一对，不是任意价态 ——
 *   Cl 在 HClO 里是 +1，1+1=2 ≠ 8，但 +1 不是最高正价，不违反这条。
 *   所以这里只拿它**回头验** maxPositiveValence / minNegativeValence 算得对不对，
 *   绝不拿它去**反推**某个具体化合物里元素的价 —— 那是 R-C28 明令禁止的。
 */
export function valenceRuleCheck(sym) {
  const s = String(sym).trim();
  const pos = maxPositiveValence(s), neg = minNegativeValence(s);
  if (!pos.ok || !neg.ok) {
    return { ok: false, reason: `凑不齐 ${s} 的最高正价和最低负价（${pos.reason || ''}${neg.reason || ''}）` };
  }
  const sum = Math.abs(pos.value) + Math.abs(neg.value);
  return {
    ok: true, sum, passes: sum === 8,
    reason: `|${pos.value}| + |${neg.value}| = ${sum}${sum === 8 ? '，符合第 8497 行' : '，不符合第 8497 行'}`,
  };
}
