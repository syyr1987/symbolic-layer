/**
 * bio/kidney.mjs —— 肾单位模型（旧版，手写函数形态）
 *
 * ⚠ 已被 kidney_model.mjs 取代（2026-11-26）。生产路径走 registry.mjs → kidney_model.mjs。
 *   这个文件留着只作对照：_t_kidney.mjs 还在跑它，用来看「手写函数版」和
 *   「parm/var/def 版」算出来的数是否一致。确认一致后可以归档到 _archive/。
 *
 * 为什么单独建这个文件：
 *
 *   前面 body.mjs 里 40 个部件是「清单」——每个部件写了几句描述，
 *   属性值是「厚/薄」这种档位，cmp 还是我拍的。那不叫建模。
 *   拿太阳系对照就清楚了：太阳系模型每个天体有 r、v、T、mass，
 *   系统能算出没被输入过的周期，而且和实测值对得上（err < 0.04 天）。
 *   我那个「人体模型」算不出任何新量，比较结果全是我预先塞进去的档位。
 *
 *   所以这里照太阳系的标准重做第一个子系统：肾单位。
 *   教材给了足够的数据，能算出教材没直接写的量：
 *     · 重吸收率（180 L → 1.5 L，教材没算这个百分比）
 *     · 各物质的滤过率（从血浆和肾小囊的浓度反推谁过得去）
 *     · 各物质的浓缩倍数（从原尿和尿液的浓度反推谁被重吸收）
 *     · 尿素总量守恒检查（这一步会报出教材数据的不自洽，属于「报疑」）
 *
 *   数据全部照抄教材 p.74 的资料分析表，不加工（R-C29）。
 */

/* ══════════════════════════════════════════════════════════════════
   一、教材原始数据（七下 p.74「资料分析」）
   单位：g/100mL（质量分数 %）
   ══════════════════════════════════════════════════════════════════ */

export const COMPOSITION = {
  src: '七下p.74 资料分析表',
  unit: 'g/100mL',
  rows: [
    { name: '水',     plasma: 90,   capsule: 98,   urine: 96 },
    { name: '蛋白质', plasma: 8,    capsule: 0.03, urine: 0 },
    { name: '葡萄糖', plasma: 0.1,  capsule: 0.1,  urine: 0 },
    { name: '无机盐', plasma: 0.72, capsule: 0.72, urine: 1 },
    { name: '尿素',   plasma: 0.03, capsule: 0.03, urine: 1.8 },
  ],
};

/* 每天形成的原尿和排出的尿液（七下 p.74） */
export const VOLUME = {
  src: '七下p.74',
  primary: 180,   // 原尿，升/天
  final: 1.5,     // 尿液，升/天
};

/* 每个肾脏的肾单位数量（七下 p.73） */
export const NEPHRON_COUNT = {
  perKidney: 1e6,
  kidneys: 2,
  src: '七下p.73「每个肾脏包括大约100万个结构和功能单位，叫做肾单位」',
};

/* 不同途径散失的水分（七下 p.76 练习 2，单位毫升/天） */
export const WATER_LOSS = {
  src: '七下p.76 练习2',
  rest:   { sweat: 100,  urine: 1800, breath: 300 },
  active: { sweat: 2000, urine: 500,  breath: 600 },
};

/* ══════════════════════════════════════════════════════════════════
   二、计算（教材没直接给、但数据能推出来的量）
   ══════════════════════════════════════════════════════════════════ */

/** 重吸收率：原尿里有多少比例的水被肾小管收回了 */
export function reabsorptionRate() {
  const kept = VOLUME.primary - VOLUME.final;
  return {
    value: kept / VOLUME.primary,
    kept,
    primary: VOLUME.primary,
    final: VOLUME.final,
    text: `原尿 ${VOLUME.primary} 升，最终排出 ${VOLUME.final} 升，`
      + `被重吸收 ${kept.toFixed(1)} 升，重吸收率 ${((kept / VOLUME.primary) * 100).toFixed(2)}%。`,
    src: '由 p.74 的 180 升和 1.5 升算得，教材未直接给出百分比',
  };
}

/**
 * 每种物质从血浆到肾小囊的通过率。
 * 这是判断「肾小球滤过什么」的唯一依据——教材没有列清单，是让学生从数据反推的。
 */
export function filtrationRates() {
  return COMPOSITION.rows
    .filter(r => r.name !== '水')
    .map(r => ({
      name: r.name,
      plasma: r.plasma,
      capsule: r.capsule,
      rate: r.plasma === 0 ? null : r.capsule / r.plasma,
    }));
}

/**
 * 每种物质从原尿到尿液的浓缩倍数。
 * 大于 1 = 水被重吸收得比它多（被浓缩）；等于 0 = 被全部重吸收回去。
 */
export function concentrationRatios() {
  return COMPOSITION.rows
    .filter(r => r.name !== '水')
    .map(r => ({
      name: r.name,
      capsule: r.capsule,
      urine: r.urine,
      ratio: r.capsule === 0 ? null : r.urine / r.capsule,
    }));
}

/**
 * 总量守恒检查：某种物质每天滤出多少、排出多少。
 * 如果排出量 > 滤出量，说明有肾小管的分泌作用（教材未提，属超纲）；
 * 如果差得离谱，说明教材的百分比是近似值，不能当严格定量用。
 *
 * 这一步是模型自己发现问题的能力，不是我去核对教材。
 */
export function massBalance(name) {
  const row = COMPOSITION.rows.find(r => r.name === name);
  if (!row) return null;
  /* g/100mL → g/L 乘 10；体积按升 */
  const inPrimary = row.capsule * 10 * VOLUME.primary;
  const inUrine = row.urine * 10 * VOLUME.final;
  const diff = inUrine - inPrimary;
  const passRate = row.plasma === 0 ? null : row.capsule / row.plasma;

  /* 关键分辨：「尿液里没有」有两种完全不同的原因，不能混成一句。
       蛋白质：压根没滤过去（通过率 0.38%）—— 缺口在肾小球。
       葡萄糖：滤过去了，又被全部收回（通过率 100%，尿液 0）—— 缺口在肾小管。
     教材那道讨论题真正要考的，就是这个分辨。 */
  let verdict;
  if (Math.abs(diff) < inPrimary * 0.05) {
    verdict = '基本守恒';
  } else if (diff > 0) {
    verdict = '排出多于滤出（教材未提分泌作用，或数据为近似值）';
  } else if (passRate !== null && passRate < 0.01) {
    verdict = `不是被重吸收，是根本没滤过去（通过率仅 ${(passRate * 100).toFixed(2)}%）`;
  } else {
    verdict = '滤过去了又被收回（差额在肾小管被重吸收）';
  }

  return {
    name, inPrimary, inUrine, diff, passRate,
    ratio: inPrimary === 0 ? null : inUrine / inPrimary,
    verdict,
  };
}

/** 每天两个肾的肾单位总数，以及单个肾单位每天处理的量 */
export function nephronLoad() {
  const total = NEPHRON_COUNT.perKidney * NEPHRON_COUNT.kidneys;
  const perUnit = (VOLUME.primary * 1000) / total;   // 毫升/个/天
  return {
    total,
    perUnitMl: perUnit,
    text: `两个肾约 ${total.toExponential(0)} 个肾单位，`
      + `每天形成 ${VOLUME.primary} 升原尿，平均每个肾单位处理 ${perUnit.toFixed(3)} 毫升。`,
  };
}

/** 不同状态下失水总量与补水需求 */
export function waterBudget() {
  const sum = o => o.sweat + o.urine + o.breath;
  const r = sum(WATER_LOSS.rest), a = sum(WATER_LOSS.active);
  return {
    rest: r, active: a, delta: a - r,
    text: `休息一天共失水 ${r} 毫升（汗 ${WATER_LOSS.rest.sweat} + 尿 ${WATER_LOSS.rest.urine} + 呼出 ${WATER_LOSS.rest.breath}），`
      + `运动一天共失水 ${a} 毫升，多失 ${a - r} 毫升。`
      + `其中汗液多了 ${WATER_LOSS.active.sweat - WATER_LOSS.rest.sweat} 毫升，尿液少了 ${WATER_LOSS.rest.urine - WATER_LOSS.active.urine} 毫升——`
      + `总量要守住，汗出得多，尿就必须少。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
   三、从数据反推结论（教材的推理题，由模型自己得出）
   ══════════════════════════════════════════════════════════════════ */

/**
 * 教材 p.74 那三个讨论题，答案不在任何表里，要从数据推。
 * 这里把推导过程写死成可检验的判定，而不是写死结论文字。
 */
export function derive() {
  const out = [];
  const f = Object.fromEntries(filtrationRates().map(x => [x.name, x]));
  const c = Object.fromEntries(concentrationRatios().map(x => [x.name, x]));

  /* ① 谁不能通过肾小球：通过率接近 0 */
  const blocked = Object.values(f).filter(x => x.rate !== null && x.rate < 0.01);
  const passed = Object.values(f).filter(x => x.rate !== null && x.rate >= 0.9);
  out.push({
    q: '肾小球和肾小囊内壁的过滤作用有什么特点？',
    calc: blocked.map(x => `${x.name} ${x.plasma}→${x.capsule}（通过率 ${(x.rate * 100).toFixed(2)}%）`).join('；')
      + ' ｜ ' + passed.map(x => `${x.name} ${x.plasma}→${x.capsule}（通过率 ${(x.rate * 100).toFixed(0)}%）`).join('；'),
    ans: `蛋白质从血浆的 ${f['蛋白质']?.plasma} 降到肾小囊的 ${f['蛋白质']?.capsule}，`
      + `通过率只有 ${((f['蛋白质']?.rate || 0) * 100).toFixed(2)}%，几乎过不去；`
      + `葡萄糖、无机盐、尿素的浓度在血浆和肾小囊里完全一样，说明它们自由通过。`
      + `所以过滤作用是有选择性的——按分子大小筛，血细胞和大分子蛋白质留下。`,
  });

  /* ② 谁被全部重吸收：原尿里有、尿液里没有 */
  const fully = Object.values(c).filter(x => x.urine === 0 && x.capsule > 0);
  out.push({
    q: '肾小囊中出现葡萄糖而尿液中并没有，说明肾小管有什么作用？',
    calc: fully.map(x => `${x.name} 原尿 ${x.capsule} → 尿液 ${x.urine}`).join('；'),
    ans: `葡萄糖在原尿里是 ${c['葡萄糖']?.capsule}，在尿液里是 0——不是没滤过，是滤过之后又被全部收回了。`
      + `肾小管的重吸收是有选择性的：葡萄糖全部收回，水和无机盐只收回一部分。`,
  });

  /* ③ 谁被浓缩：倍数远大于 1 */
  const conc = Object.values(c).filter(x => x.ratio !== null && x.ratio > 1.2);
  out.push({
    q: '尿液比原尿少了许多，少掉的水去哪了？剩下的物质为什么浓度变高？',
    calc: conc.map(x => `${x.name} 浓缩 ${x.ratio.toFixed(2)} 倍`).join('；')
      + ` ｜ 体积 ${VOLUME.primary} → ${VOLUME.final} 升`,
    ans: `体积从 ${VOLUME.primary} 升降到 ${VOLUME.final} 升，水被大量收回；`
      + `尿素浓度涨到 ${c['尿素']?.ratio.toFixed(0)} 倍，说明尿素基本没被收回，水走了它就浓了。`
      + `浓缩不是「加了尿素」，是「抽走了水」。`,
  });

  return out;
}

/** 自检：模型自己发现的数据问题（R-C28 报疑 > 否决） */
export function selfCheck() {
  const issues = [];
  const u = massBalance('尿素');
  if (u && Math.abs(u.diff) > u.inPrimary * 0.05) {
    issues.push({
      level: '报疑',
      where: '尿素总量',
      detail: `原尿含尿素 ${u.inPrimary.toFixed(2)} g，尿液含 ${u.inUrine.toFixed(2)} g，`
        + `相差 ${u.diff.toFixed(2)} g（${((u.diff / u.inPrimary) * 100).toFixed(0)}%）。`
        + `教材表的百分比是近似值，不能当严格定量守恒用；`
        + `也可能是肾小管有分泌作用（教材本章未讲）。`,
    });
  }
  const water = COMPOSITION.rows.find(r => r.name === '水');
  if (water && water.plasma < water.capsule) {
    issues.push({
      level: '可解释',
      where: '水从 90% 升到 98%',
      detail: `血浆里水占 90%、肾小囊里占 98%，水的比例升高不是因为水变多，`
        + `而是因为蛋白质被滤掉了——分母变小，比例就变大。`,
    });
  }
  return issues;
}

export const KIDNEY_SUMMARY = {
  parts: ['肾小球', '肾小囊', '肾小管'],
  computable: [
    '重吸收率', '各物质滤过率', '各物质浓缩倍数',
    '尿素总量守恒', '肾单位负荷', '失水总量与补水需求',
  ],
  notComputable: [
    '单个肾小球的实际滤过面积（教材未给）',
    '肾小管各段分别吸收多少（教材未给分段数据）',
    '血压对滤过率的定量影响（教材未给）',
  ],
};
