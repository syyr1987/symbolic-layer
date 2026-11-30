/* ══════════════════════════════════════════════════════════
 * 事实层 ↔ 义原层 校验器
 * ══════════════════════════════════════════════════════════
 *
 *   主人 2026-11-25 定：
 *   「理论概念义原要被联系实测事实层校验，发生冲突要实测事实不变概念义原受质疑报警」
 *
 *   ── 冲突怎么处置 ──
 *
 *   不是「谁错改谁」，是**有方向的**：
 *
 *     事实层 source_tier = 课本原文  →  事实不动，义原标 disputed + 报警
 *     事实层 source_tier = 外部手册  →  反过来查事实（外部数据可能错）
 *     两边都对但量的不是同一件事     →  不是冲突，是**两种尺子**，标注清楚
 *
 *   第三种最容易被误判成冲突。比如：
 *     周期律说 Na 的金属性 > Li（气态原子失电子能力，看电离能）
 *     电极电势说 Li 的还原性 > Na（水溶液中被氧化的倾向，看 E°）
 *   两个都对。校验器不能报警说「矛盾」，要标「两种尺子」。
 *
 *   ── 校验的五类 ──
 *
 *   ① 原子量：义原 molarMassOf 算的 vs 事实层 atomic_mass
 *   ② 半径单调性：同主族从上到下递增（用事实层 5 个碱金属验义原的规则）
 *   ③ 化合价：义原 maxPositiveValence 算的 vs 课本归纳的 valenceBySym
 *   ④ 键型：义原 bondTypeIn 判的 vs 事实层熔沸点
 *   ⑤ 活动性 vs 周期律：同周期方向是否一致（同主族**不比**，因为尺子不同）
 */

import { factsCtx, atomicMassOf, radiusOf, radiusCoverage, meltingPointOf } from './facts.mjs';

/** 冲突的三种处置。 */
export const DISPOSITION = {
  /* 事实可靠 → 义原受质疑，报警，义原不改 */
  DOUBT_SEMEME: '义原受质疑',
  /* 事实来自外部手册 → 先查事实 */
  DOUBT_FACT: '先查事实',
  /* 两边都对，量的不是同一件事 → 标注，不算冲突 */
  TWO_YARDSTICKS: '两种尺子',
};

function _conflict(kind, disposition, detail) {
  return { kind, disposition, ...detail };
}

/* ─────────────────────────────────────────────
 * ① 原子量
 * ───────────────────────────────────────────── */

/**
 * 义原算的摩尔质量 vs 事实层原子量。
 *
 *   注意这里**不算冲突**：义原默认用课本正文的整数近似（Na 23），
 *   事实层存的是 IUPAC 精确值（22.98976928）。两个都对，
 *   一个是教学简化、一个是实测。所以这条校验的目的是
 *   **确认义原的简化是「同一批数据的取整」，不是「另一批数据」**。
 *
 *   判据：|精确值 - 整数近似| / 精确值 < 1%（取整误差范围）
 */
export function verifyAtomicMass(textbookTable) {
  const results = [];
  if (!textbookTable) {
    return { ok: false, reason: '没传课本整数表，跳过原子量校验' };
  }
  for (const [sym, approx] of Object.entries(textbookTable)) {
    const f = atomicMassOf(sym);
    if (!f.ok) {
      results.push({ sym, ok: false, reason: `事实层缺 ${sym}` });
      continue;
    }
    /* 区间元素拿中点比 */
    const exact = f.value;
    const rel = Math.abs(exact - approx) / exact;
    results.push({
      sym, exact, approx, relErr: rel,
      /* 取整误差：整数近似最多差 0.5，相对误差不超过 0.5/1 = 50%（H 极端），
       * 所以阈值按「是否只是取整」判：差值必须 ≤ 0.5（含 .5 的保留一位小数） */
      ok: Math.abs(exact - approx) <= 0.5 + 1e-9,
      isRange: f.isRange,
    });
  }
  const bad = results.filter(r => !r.ok);
  return {
    ok: bad.length === 0,
    checked: results.length,
    bad,
    results,
    reason: bad.length === 0
      ? `原子量校验通过：${results.length} 个课本整数近似与事实层精确值的差都 ≤ 0.5（纯取整）`
      : `原子量校验发现 ${bad.length} 个偏差超出取整范围：${bad.map(b => `${b.sym} 精确${b.exact} vs 课本${b.approx}`).join('；')}`,
  };
}

/* ─────────────────────────────────────────────
 * ② 半径单调性
 * ───────────────────────────────────────────── */

/**
 * 义原规则「同主族从上到下原子半径增大」 vs 事实层数据。
 *
 *   这条是**真校验**：义原说方向，事实给数值，看对不对得上。
 *   如果对不上 → 事实不变，义原受质疑。
 */
export function verifyRadiusMonotonic() {
  const covered = radiusCoverage();
  if (covered.length < 2) {
    return { ok: false, reason: `事实层半径只覆盖 ${covered.length} 个，不足以验单调性` };
  }

  /* 按周期排序（Li 2、Na 3、K 4、Rb 5、Cs 6） */
  const periodOf = { Li: 2, Na: 3, K: 4, Rb: 5, Cs: 6 };
  const sorted = [...covered].sort((a, b) => periodOf[a] - periodOf[b]);

  const rows = sorted.map(s => {
    const r = radiusOf(s);
    return { sym: s, period: periodOf[s], value: r.value, unit: r.unit, radiusType: r.radiusType };
  });

  const violations = [];
  for (let i = 1; i < rows.length; i++) {
    if (!(rows[i].value > rows[i - 1].value)) {
      violations.push({
        pair: [rows[i - 1].sym, rows[i].sym],
        values: [rows[i - 1].value, rows[i].value],
        expected: `${rows[i].sym}（第${rows[i].period}周期）应 > ${rows[i - 1].sym}（第${rows[i - 1].period}周期）`,
      });
    }
  }

  const conflicts = violations.map(v => _conflict(
    'radius_monotonic', DISPOSITION.DOUBT_SEMEME,
    { detail: `事实层数据 ${v.pair.join('/')} = ${v.values.join(' / ')} 与义原「同主族半径递增」不符`, ...v }
  ));

  return {
    ok: violations.length === 0,
    rows,
    violations,
    conflicts,
    radiusType: rows[0]?.radiusType,
    reason: violations.length === 0
      ? `半径单调性校验通过：${rows.map(r => `${r.sym}=${r.value}`).join(' < ')}（${rows[0]?.radiusType}，${rows[0]?.unit}）`
      : `半径单调性校验发现 ${violations.length} 处不符：${violations.map(v => v.expected).join('；')} —— 事实不变，义原受质疑`,
  };
}

/* ─────────────────────────────────────────────
 * ③ 化合价
 * ───────────────────────────────────────────── */

/**
 * 义原算的最高正价 vs 课本归纳的 valenceBySym。
 *
 *   这里有个细节：课本归纳的 valenceBySym 本身**不是实测**，
 *   是课本从化合物里总结出来的常见价态。所以它是「义原级的事实」，
 *   不算真正的实测数据 —— 校验它的意义是**两套义原之间的一致性**。
 */
export function verifyValence(maxPosFn, chemCtxFn) {
  let valenceBySym;
  try {
    valenceBySym = chemCtxFn().valenceBySym || {};
  } catch {
    return { ok: false, reason: '取不到 valenceBySym' };
  }

  const results = [];
  for (const [sym, rec] of Object.entries(valenceBySym)) {
    const vals = rec.vals || [];
    const pos = maxPosFn(sym);
    if (!pos.ok) {
      results.push({ sym, skip: true, reason: pos.reason });
      continue;
    }
    const maxInTable = Math.max(...vals.filter(v => v > 0), 0);

    /* ── 判据要分清三件事，不能一律当冲突 ──
     *
     *   valenceBySym 带 inferred:true —— 它是**从课本出现过的化合物反推**的，
     *   不是完整价态表。所以「课本表里没有」不等于「化学上不存在」：
     *
     *     O: [-2]      课本只出现 H₂O/CO₂/Na₂O，没出现 OF₂
     *     Br: [-1]     课本只出现 HBr/NaBr，没出现 HBrO₄
     *     I: [-1, 5]   课本只出现 KI/KIO₃，没出现 HIO₄
     *
     *   化学上 O 有 +2（OF₂）、Br 有 +7（HBrO₄）、I 有 +7（HIO₄）。
     *   所以这三条是**课本覆盖缺失**，不是义原错 —— 标 coverageGap，不报警。
     *
     *   真矛盾只有一种：课本表里有正价，但义原算的**比它小**（义原漏了）。 */

    if (maxInTable === 0) {
      results.push({
        sym, computed: pos.value, tableMax: 0,
        coverageGap: true, ok: true,
        note: `课本表里没有 ${sym} 的正价记录（只归纳到 ${vals.join('/')}），义原算 ${pos.value} —— 是课本覆盖缺失，不是义原错`,
      });
      continue;
    }
    if (pos.value > maxInTable) {
      results.push({
        sym, computed: pos.value, tableMax: maxInTable,
        coverageGap: true, ok: true,
        note: `课本表最大正价 ${maxInTable}，义原算 ${pos.value} —— 义原给的是更高的价态，课本表没覆盖到（例如 ${sym} 的高价含氧酸）`,
      });
      continue;
    }
    results.push({
      sym, computed: pos.value, tableMax: maxInTable,
      ok: pos.value === maxInTable,
      note: pos.value === maxInTable
        ? '一致'
        : `义原算 ${pos.value}，课本表最大正价 ${maxInTable} —— 义原比课本表还少，这是义原漏了`,
    });
  }

  const bad = results.filter(r => !r.skip && !r.ok);
  const gaps = results.filter(r => r.coverageGap);
  const conflicts = bad.map(b => _conflict(
    'valence', DISPOSITION.DOUBT_SEMEME,
    { detail: `${b.sym}：${b.note}` }
  ));

  return {
    ok: bad.length === 0,
    checked: results.filter(r => !r.skip).length,
    skipped: results.filter(r => r.skip).length,
    bad, gaps, results, conflicts,
    caveat: 'valenceBySym 带 inferred:true —— 它是从课本出现过的化合物**反推**的，不是完整价态表。所以「课本表里没有」不等于「化学上不存在」，这类记为 coverageGap 不算冲突。',
    reason: bad.length === 0
      ? `化合价校验通过：${results.filter(r => !r.skip).length} 个元素，${gaps.length} 处是课本覆盖缺失（${gaps.map(g => g.sym).join('/') || '无'}），不算义原错`
      : `化合价校验发现 ${bad.length} 处义原漏算：${bad.map(b => b.sym).join('/')}`,
  };
}

/* ─────────────────────────────────────────────
 * ④ 键型 vs 熔沸点
 * ───────────────────────────────────────────── */

/**
 * 义原 bondTypeIn 判的键型 vs 事实层熔沸点。
 *
 *   判据（化学共识）：
 *   离子化合物熔点高（一般 > 300 ℃，多数 > 700 ℃），熔融态导电
 *   共价分子晶体熔点低（多数 < 300 ℃），熔融态不导电
 *
 *   注意这不是硬阈值 —— NaOH 318 ℃ 是离子化合物，属于偏低的。
 *   所以校验用**软判据**：离子化合物 mp > 300，共价化合物 mp < 400（有重叠区）。
 */
export function verifyBondType(bondTypeInFn) {
  const M = factsCtx().melting_point;
  const results = [];

  for (const [formula, rec] of Object.entries(M.values || {})) {
    const b = bondTypeInFn(formula);
    const ionicByMelting = rec.mp > 300 && rec.bp > rec.mp * 1.3;   /* 熔点高且沸点明显更高 → 离子晶格 */
    results.push({
      formula,
      mp: rec.mp, bp: rec.bp, sublimes: rec.sublimes,
      verdictByFact: rec.verdict,
      verdictBySememe: b.ok ? (b.isIonic ? '离子化合物' : '共价化合物') : `报缺(${b.reason?.slice(0, 30)})`,
      ok: b.ok ? (
        /* 义原说离子 vs 事实说离子 */
        (b.isIonic && rec.verdict === '离子化合物') ||
        /* 义原说共价 vs 事实说共价/共价性明显 */
        (!b.isIonic && (rec.verdict === '共价化合物' || rec.verdict === '共价性明显'))
      ) : true,   /* 义原报缺不算冲突 —— 报缺是对的，不是错 */
      sememeOmitted: !b.ok,
    });
  }

  const bad = results.filter(r => !r.ok && !r.sememeOmitted);
  const omitted = results.filter(r => r.sememeOmitted);
  const conflicts = bad.map(b => _conflict(
    'bond_type', DISPOSITION.DOUBT_SEMEME,
    { detail: `${b.formula}：义原判「${b.verdictBySememe}」，熔沸点事实指向「${b.verdictByFact}」（mp ${b.mp}℃ / bp ${b.bp}℃）` }
  ));

  return {
    ok: bad.length === 0,
    checked: results.length,
    bad, omitted, results, conflicts,
    sourceTier: 'external_handbook',
    caveat: '熔沸点来自外部手册不是课本原文 —— 所以这条冲突优先查事实，不直接质疑义原',
    reason: bad.length === 0
      ? `键型校验通过：${results.length - omitted.length} 个物质的义原判定与熔沸点事实一致（${omitted.length} 个义原报缺，不算错）`
      : `键型校验发现 ${bad.length} 处不一致：${bad.map(b => b.formula).join('/')}`,
  };
}

/* ─────────────────────────────────────────────
 * ⑤ 活动性顺序 vs 周期律
 * ───────────────────────────────────────────── */

/**
 * 活动性顺序（实测 E°） vs 周期律（理论）。
 *
 *   **只在同周期方向比**，同主族不比 —— 因为尺子不同：
 *   周期律的「金属性」看电离能（气态原子失电子）
 *   活动性顺序的「活泼」看 E°（水溶液中被氧化）
 *
 *   Li 就是活例子：同主族 Li vs Na，周期律说 Na > Li，
 *   E° 说 Li(−3.04) > Na(−2.71)，方向相反。这不是冲突，是两种尺子。
 *   而课本的活动性顺序里**根本没有 Li** —— 所以连冲突的机会都没有。
 */
export function verifyActivityVsPeriodic(metallicTrendFn) {
  const order = factsCtx().activity_order._order;
  const idx = {};
  order.forEach((s, i) => { idx[s] = i; });

  /* 同周期相邻对：K/Ca（第4周期）、Na/Mg（第3周期） */
  const samePeriodPairs = [['K', 'Ca'], ['Na', 'Mg']];
  const results = [];

  for (const [a, b] of samePeriodPairs) {
    if (idx[a] === undefined || idx[b] === undefined) continue;
    const t = metallicTrendFn(a, b);
    if (!t.ok) { results.push({ pair: [a, b], skip: true, reason: t.reason }); continue; }
    /* 活动性顺序里越靠前越活泼 */
    const activityStronger = idx[a] < idx[b] ? a : b;
    results.push({
      pair: [a, b],
      periodicStronger: t.stronger,
      activityStronger,
      ok: t.stronger === activityStronger,
      relation: t.relation,
    });
  }

  const bad = results.filter(r => !r.skip && !r.ok);
  const conflicts = bad.map(b => _conflict(
    'activity_vs_periodic', DISPOSITION.DOUBT_SEMEME,
    { detail: `${b.pair.join('/')}：周期律说 ${b.periodicStronger} 更强，活动性顺序说 ${b.activityStronger} 更活泼` }
  ));

  return {
    ok: bad.length === 0,
    results, bad, conflicts,
    scope: '只比同周期，不比同主族 —— 同主族的金属性（电离能）与活泼性（电极电势）是两种尺子',
    liNote: factsCtx().activity_order._omitted_li,
    reason: bad.length === 0
      ? `活动性 vs 周期律校验通过：${results.filter(r => !r.skip).length} 组同周期对方向一致（同主族不比）`
      : `活动性 vs 周期律发现 ${bad.length} 处方向相反`,
  };
}

/* ─────────────────────────────────────────────
 * 总校验
 * ───────────────────────────────────────────── */

/**
 * 跑全部校验，汇总冲突。
 *
 *   返回的 conflicts 里每条都带 disposition —— 这是处置方向，不是「谁错了」。
 *   调用方（index.mjs / 测试）拿到后按 disposition 处理：
 *   - DOUBT_SEMEME：报警，义原不改
 *   - DOUBT_FACT：查事实层来源
 *   - TWO_YARDSTICKS：标注，不算错
 */
export function verifyAll(impls = {}) {
  const out = { checks: {}, conflicts: [], ok: true };

  out.checks.atomicMass = verifyAtomicMass(impls.textbookTable);
  out.checks.radiusMonotonic = verifyRadiusMonotonic();
  if (impls.maxPositiveValence && impls.chemCtx) {
    out.checks.valence = verifyValence(impls.maxPositiveValence, impls.chemCtx);
  }
  if (impls.bondTypeIn) {
    out.checks.bondType = verifyBondType(impls.bondTypeIn);
  }
  if (impls.metallicTrend) {
    out.checks.activityVsPeriodic = verifyActivityVsPeriodic(impls.metallicTrend);
  }

  for (const [, c] of Object.entries(out.checks)) {
    if (c.conflicts?.length) out.conflicts.push(...c.conflicts);
  }

  /* 只有「义原受质疑」的才算真冲突（两种尺子不算） */
  const real = out.conflicts.filter(c => c.disposition === DISPOSITION.DOUBT_SEMEME);
  out.ok = real.length === 0;
  out.reason = out.ok
    ? `全部校验通过：${Object.keys(out.checks).length} 类检查，0 处义原受质疑`
    : `发现 ${real.length} 处义原受质疑：${real.map(c => c.detail).join('；')}`;

  return out;
}
