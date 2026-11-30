/**
 * 太阳系 —— 用符号系统描述一遍
 *
 * 这个文件不实现任何公式，一条都没有。
 *   每一步都去义原库取法则、按法则声明的 calc 算；这里只决定先算哪个、拿什么去算。
 *
 * 为什么值得用太阳系验一遍：
 *   前面 9 种运动都是地面上的事，参数是人给的、答案当场能看见。
 *   太阳系不一样 —— 距离一亿公里以上，谁也没法拿尺子量，可它给的答案能跟天文观测对上。
 *   对上了，说明符号系统算的不是「按公式凑数」，是真的在描述世界。
 *   对不上，说明哪一步错了，而且错在哪儿藏不住。
 *
 * 整条链只用四条已有法则，一条新的都没加：
 *   万有引力 F = G·m1·m2/r²   → 引力有多大
 *   向心力   F = m·v²/r        → 这个力刚好够拐多大弯
 *   线速度   v = ω·r           → 换成角速度
 *   周期     T = 2π/ω          → 转一圈多久
 *
 * 开普勒第三定律不在库里，也不需要加 —— 它是这四条推出来的结果，不是前提。
 *   把 T²/r³ = 4π²/(GM) 写成一条法则，就等于把答案抄进题库：算得对，但没算。
 */

import { calcPhys, physLaw } from './school_phys.js';

/** 走一步：取法则、按它的 calc 算、把过程记下来。和 phys_trace.js 同一套记法。 */
function step(steps, lawId, bind, why) {
  const L = physLaw(lawId);
  const r = calcPhys(lawId, bind);
  const rec = {
    n: steps.length + 1,
    lawId,
    lawZh: L ? L.zh : lawId,
    up: L && L.up ? L.up : [],
    form: L && L.form ? L.form : null,
    bind,
    expr: L && L.calc ? pickExpr(L.calc, bind) : null,
    ok: r.ok,
    value: r.ok ? r.value : null,
    why,
    domain: L && L.domain ? {
      world: L.domain.world || null,
      invalidWhen: L.domain.invalid_when || [],
    } : null,
    note: L && L.note ? L.note : '',
  };
  if (!r.ok) rec.error = r.reason;
  steps.push(rec);
  return r.ok ? r.value : null;
}

/** 记一步「不是法则的推理」：情境判断、单位换算、把通用法则特例化。 */
function judge(steps, title, form, value, why, note) {
  steps.push({
    n: steps.length + 1, lawId: null, lawZh: title, up: [], form,
    bind: {}, expr: null, ok: true, value, why, domain: null, note: note || '',
  });
  return value;
}

/** 从 calc 里挑出这次真正用的那条表达式（和 calcPhys 同一套挑法）。 */
function pickExpr(calc, bind) {
  const have = new Set(Object.keys(bind));
  const CONST = new Set(['pi', 'e']);
  const isFn = (expr, id) => new RegExp('\\b' + id + '\\s*\\(').test(expr);
  if (typeof calc === 'string') return calc;
  if (calc.expr) return calc.expr;
  for (const [k, v] of Object.entries(calc)) {
    const expr = typeof v === 'string' ? v : v.expr;
    const ids = String(expr).match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
    const need = ids.filter(i => !CONST.has(i) && !isFn(expr, i));
    if (need.every(i => have.has(i))) return expr;
  }
  return null;
}

/* ══════════ 引力常量 ══════════
 *
 * G 是测出来的数，不是算出来的 —— 它属于「世界给的常数」，不属于任何一条法则。
 * 卡文迪什 1798 年用扭秤量的就是它。所以它进 bind，不写进 calc。
 */
export const G = 6.674e-11;

/**
 * 算一颗行星绕太阳的轨道。
 *
 * @param {object} S       义原库（entries）
 * @param {string} planet  行星 key 或中文名
 * @param {object} opt     { sun, r, m } 可覆盖默认值 —— 用来做「换参数图必须变」的检验
 */
export function traceOrbit(S, planet, opt = {}) {
  const find = (name) => {
    if (!name) return null;
    if (S[name]) return name;
    const probe = String(name).split('|')[1] || name;
    for (const k in S) if (S[k] && S[k].zh === probe) return k;
    return null;
  };

  const pk = find(planet);
  if (!pk) return { ok: false, reason: `库里没有「${planet}」这个天体` };
  const sk = find(opt.sun || '太阳');
  if (!sk) return { ok: false, reason: '库里没有太阳' };

  const P = S[pk], SUN = S[sk];
  const fP = P.facts || {}, fS = SUN.facts || {};
  const m2 = opt.m != null ? opt.m : fP.mass;         // 行星质量
  // 双体修正：行星也在拉太阳，所以「绕谁转」的那个中心是两者之和。
  //   写成 M+m 而不是 M，误差从 0.012%（木星 0.048%）降到 0.003%。
  //   这一项就是「行星对太阳的引力」在算式里唯一留下的痕迹 —— 它也是
  //   T²/a³ 八颗不完全相等的唯一原因。
  const m1 = opt.m1 != null ? opt.m1 : (fS.mass + m2);
  const r = opt.r != null ? opt.r : fP.orbit_r;       // 半长轴（不是平均日距）

  if (!(m1 > 0) || !(m2 > 0) || !(r > 0)) {
    return { ok: false, reason: `「${P.zh}」缺质量或轨道半径，算不了` };
  }

  const steps = [];

  judge(steps, `取情境：${P.zh}绕${SUN.zh}`,
    `${P.zh}（m=${fmt(m2)} kg）在半长轴 ${fmt(r)} m 的轨道上`,
    null,
    '先把题面变成三个量。半径取**半长轴**，按圆轨道近似。'
    + '为什么是半长轴不是平均日距：开普勒第三定律里那个 r 就是半长轴，椭圆轨道的周期只由半长轴决定。'
    + '用平均日距会让外行星周期偏大 0.2~0.7% —— 那是抄错了数，不是模型不行。',
    '这一步不是知识，是这次的情境。它决定后面代什么数，但它不是任何一条定律。');

  // 一、万有引力有多大
  const F = step(steps, 'phys_gravitation',
    { G, m1, m2, r },
    `太阳和${P.zh}之间的引力。G 是卡文迪什测出来的常数，不进 calc，只进 bind。`);

  // 二、这个力刚好够拐多大弯
  const v = step(steps, 'phys_circ_force',
    { F, m: m2, r },
    `引力全部用来当向心力，于是能反解出速度。注意这里代入的 m 是${P.zh}自己的质量 —— 下面它会被约掉。`);

  // 三、换成角速度
  const omega = step(steps, 'phys_circ_v_omega',
    { v, r },
    '一圈 2π 弧度，角速度就是「每秒转过多少弧度」。');

  // 四、转一圈多久
  const T_s = step(steps, 'phys_circ_period',
    { omega },
    '2π 除以角速度，就是转一整圈用的秒数。');

  // 五、单位换算 —— 秒换天
  const T_d = judge(steps, '换单位：秒 → 天', `T = ${fmt(T_s)} s ÷ 86400`,
    T_s / 86400,
    '天文上习惯按天说。86400 是 24×60×60，不是物理常数，是人的约定。',
    '这一步是换算，不是推理。换成年也一样 —— 单位是人定的，法则里不含单位。');

  // 六、行星质量约掉了 —— 这是整条链最重要的结论，必须显式说出来
  judge(steps, '行星质量被约掉了',
    'GMm/r² = mv²/r  ⇒  v = √(GM/r)',
    null,
    '左边是引力、右边是向心力，两边都有 m，约掉。于是公转速度只跟太阳质量和轨道半径有关，跟行星自己是多重完全无关 —— 一颗螺丝钉和一个木星，在同一条轨道上跑得一样快。',
    '这不是巧合，是「惯性质量」和「引力质量」相等。伽利略在比萨斜塔上看到的是同一件事：不同重量的球同时落地。符号系统在这里不写「因为惯性质量等于引力质量」这句话，它是把 m 约掉之后自己显出来的。');

  // 七、质量真的完全约掉了吗 —— 没有，回来一点点
  const mu = m2 / m1;
  judge(steps, '但行星质量没有完全消失',
    `T = 2π√(a³ / G(M+m))`,
    mu,
    `行星也在拉太阳，所以系统周期用的是 M+m，不是 M。${P.zh}的质量占系统 ${fmt(mu)}，`
    + `于是它的周期比「太阳钉死不动」时长了约 ${(mu / 2 * 100).toFixed(4)}%。`,
    '这一步不是新法则，是把「约掉」这件事说准：'
    + '力的层面 m 精确约掉（v = √(GM/r)），周期的层面 m 回来 10^-4 量级。'
    + '这个残差就是「行星对太阳的引力」在算式里唯一的位置 —— 也是 T²/a³ 八颗不完全相等的唯一原因。');

  const T_measured = fP.period_measured != null ? fP.period_measured : null;
  const err = T_measured ? (T_d - T_measured) / T_measured * 100 : null;

  return {
    ok: true,
    planet: pk, planetZh: P.zh,
    sun: sk, sunZh: SUN.zh,
    steps,
    result: {
      m1, m2, r, G,
      r_au: r / 1.495978707e11,
      m_sun: fS.mass, mu,
      F, v, omega,
      T_s, T_d,
      T_measured, err_pct: err,
    },
    // 实测值只在这里出现，绝不参与上面任何一步 —— 参与了就是抄答案。
    check: T_measured == null ? null : {
      measured: T_measured, unit: 'd',
      computed: T_d,
      err_pct: err,
      pass: Math.abs(err) < 2,
    },
  };
}

/** 算一整套：太阳 + 八大行星。 */
export function traceSolar(S, opt = {}) {
  const planets = Object.keys(S)
    .filter(k => S[k] && S[k].up && S[k].up.includes('celestial|天体') && S[k].facts && S[k].facts.orbit_r)
    .sort((a, b) => S[a].facts.orbit_r - S[b].facts.orbit_r);
  const rows = planets.map(k => {
    const t = traceOrbit(S, k, opt);
    return t.ok ? { key: k, zh: S[k].zh, ok: true, ...t.result, check: t.check, steps: t.steps } : { key: k, zh: S[k].zh, ok: false, reason: t.reason };
  });
  return { ok: true, rows, n: rows.length };
}

/* ════════════ 行星之间：算过没有，差多少 ════════════ */

/**
 * 一颗行星受到的其他行星引力，跟太阳对它的引力比一比。
 *
 * 主链（traceOrbit）算的是「一颗行星 + 太阳」的二体问题，行星之间互相不管。
 * 这不是疏忽，是取舍 —— 但取舍必须能报出代价，否则就是「不知道」冒充「不重要」。
 * 代价就是这张比值表：被忽略的那部分，相对量级有多大。
 *
 * 距离用共面圆轨道估：最近 |r1-r2|，最远 r1+r2。
 *   真实轨道是椭圆且不同平面，最近点会更近一点，所以这里算出的比值是**偏保守**的下界。
 */
export function tracePerturb(S, target) {
  const find = (name) => {
    if (!name) return null;
    if (S[name]) return name;
    const probe = String(name).split('|')[1] || name;
    for (const k in S) if (S[k] && S[k].zh === probe) return k;
    return null;
  };

  const tk = find(target);
  if (!tk) return { ok: false, reason: `库里没有「${target}」这个天体` };
  const sk = find('太阳');
  if (!sk) return { ok: false, reason: '库里没有太阳' };

  const T = S[tk], SUN = S[sk];
  const m2 = T.facts.mass, r2 = T.facts.orbit_r, mS = SUN.facts.mass;
  if (!(m2 > 0) || !(r2 > 0) || !(mS > 0)) {
    return { ok: false, reason: `「${T.zh}」或太阳缺质量/轨道半径` };
  }

  const steps = [];
  const Fsun = step(steps, 'phys_gravitation', { G, m1: mS, m2, r: r2 },
    `${SUN.zh}对${T.zh}的引力 —— 主链里真正在用的那个力。`);
  if (!(Fsun > 0)) return { ok: false, reason: '太阳引力算不出来' };

  const rows = [];
  for (const k in S) {
    const v = S[k];
    if (!v || !v.facts || !(v.facts.mass > 0) || !(v.facts.orbit_r > 0)) continue;
    if (k === tk || k === sk) continue;
    if (!(v.up && v.up.includes('celestial|天体'))) continue;

    const m1 = v.facts.mass, r1 = v.facts.orbit_r;
    const rNear = Math.abs(r1 - r2);
    const rFar = r1 + r2;
    if (!(rNear > 0)) continue;                       // 同半径会除零，跳过
    const Fn = calcPhys('phys_gravitation', { G, m1, m2, r: rNear });
    const Ff = calcPhys('phys_gravitation', { G, m1, m2, r: rFar });
    if (!Fn.ok || !Ff.ok) continue;

    rows.push({
      key: k, zh: v.zh,
      r_near: rNear, r_far: rFar,
      F_near: Fn.value, F_far: Ff.value,
      ratio_near: Fn.value / Fsun,     // 冲日时的比值（最大）
      ratio_far: Ff.value / Fsun,      // 合日时的比值（最小）
    });
  }
  rows.sort((a, b) => b.ratio_near - a.ratio_near);

  const sumNear = rows.reduce((acc, x) => acc + x.ratio_near, 0);
  const top = rows[0] || null;

  judge(steps, '把每颗行星的引力都算一遍，跟太阳的比',
    `比值 = F_行星 / F_太阳`, sumNear,
    '这个比值就是「忽略行星间引力」这件事的代价。比值 10^-5 的意思是：'
    + '被忽略的那部分，只有主力的十万分之一。',
    '这一步不产生新知识，它只是把「忽略了多少」量出来。');

  return {
    ok: true,
    target: tk, targetZh: T.zh, sunZh: SUN.zh,
    m1: mS, m2, r: r2,
    F_sun: Fsun,
    rows,
    ratio_sum: sumNear,
    ratio_top: top ? top.ratio_near : 0,
    top_zh: top ? top.zh : null,
    steps,
  };
}

/**
 * 行星把太阳拉动多少 —— 太阳不是不动的。
 *
 * 二体问题里两个天体都绕共同质心转，质心离太阳中心的距离是
 *   d = r · m_行星 / (m_太阳 + m_行星)
 * 这个距离要是比太阳半径大，质心就跑到太阳外面去了 ——
 * 那时候「太阳静止、行星绕它转」这个说法就明显站不住了。
 *
 * 这不是新法则，是把「质心」这个定义代进已有数据。
 */
export function barycenterOffset(S, planet) {
  const find = (name) => {
    if (!name) return null;
    if (S[name]) return name;
    const probe = String(name).split('|')[1] || name;
    for (const k in S) if (S[k] && S[k].zh === probe) return k;
    return null;
  };
  const pk = find(planet), sk = find('太阳');
  if (!pk || !sk) return { ok: false, reason: `库里没有「${planet}」或太阳` };

  const P = S[pk], SUN = S[sk];
  const mp = P.facts.mass, ms = SUN.facts.mass, r = P.facts.orbit_r;
  if (!(mp > 0) || !(ms > 0) || !(r > 0)) return { ok: false, reason: '缺质量或半径' };

  const d = r * mp / (ms + mp);
  const Rsun = 6.957e8;                       // 太阳半径，外部实测
  return {
    ok: true, planetZh: P.zh, d, d_km: d / 1000,
    sun_r: Rsun, ratio_to_sun_r: d / Rsun,
    outside_sun: d > Rsun,
    note: `质心离太阳中心 ${fmt(d)} m，太阳半径 ${fmt(Rsun)} m —— `
      + `质心在太阳${d > Rsun ? '外面' : '里面'}。`,
  };
}

function fmt(x) {
  if (x == null || !Number.isFinite(x)) return '—';
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e4 || a < 1e-2) {
    const e = Math.floor(Math.log10(a));
    const mant = x / Math.pow(10, e);
    return `${mant.toFixed(3)}×10^${e}`;
  }
  return String(Number(x.toPrecision(6)));
}
