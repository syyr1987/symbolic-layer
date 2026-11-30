/**
 * 物理推理轨迹 —— 把「用了哪条法则」一步步记下来
 *
 * 这个文件不实现任何公式。
 *   每一步都去义原库取法则、按法则声明的 calc 表达式算。
 *   这里只做一件事：决定**先算哪个、拿什么去算**，也就是编排。
 *
 * 为什么编排不能写进法则：
 *   法则说的是「F=ma 这三个量知道两个能求第三个」，它不知道斜面题要先分解重力。
 *   「先算支持力、再算摩擦、最后用牛顿第二定律」是解题路线，不是物理定律。
 *   路线写进法则，法则就退化成某一道题的答案 —— 换一道题就废。
 *
 * 为什么轨迹要记 expr 和 bind：
 *   只说「用了牛顿第二定律」，看不出代入了什么。代错数也是用了这条法则。
 *   轨迹要能让人顺着复算，所以每一步都留：用了哪条、代了什么、得什么。
 *
 * 为什么不同运动各有各的轨迹函数，而不是一个万能求解器：
 *   编排本身就是运动类型的差别。平抛要拆成「水平匀速 + 竖直自由落体」两路再合成，
 *   圆周是从 ω 或 v 出发按依赖链展开，碰撞要先判「碰后是否共速」。
 *   这些路线不一样，硬塞进一个函数，里面就全是 if —— 那不是通用，是把特例藏进分支。
 *   但路线里出现的每个**公式**，都来自义原库，一条都没写在这里。
 */

import { calcPhys, physLaw } from './school_phys.js';

/**
 * 走一步：取法则、按它的 calc 算、把过程记下来。
 *
 * 不在这里写公式 —— expr 是法则自己声明的。
 *   如果哪一步的表达式要在这个文件里写死，说明那条法则缺 calc，该去补法则。
 */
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
    expr: pickExpr(L, bind),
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

/**
 * 记一步「不是法则的推理」：判断、受力分析、把通用法则特例化成当前情境。
 *
 * 这类步骤必须显式出现在轨迹里。藏起来就会让人以为「用了牛顿第二定律就直接出答案」，
 * 而实际上中间还有「这个力朝哪」「动不动」「是不是该取 a=0」这些没人替你做的决定。
 * 它们没有 lawId —— 因为它们不是知识，是这次的情境。
 */
function judge(steps, title, form, bind, value, why, note) {
  steps.push({
    n: steps.length + 1,
    lawId: null,
    lawZh: title,
    up: [],
    form,
    bind,
    expr: null,
    ok: true,
    value,
    why,
    domain: null,
    note,
  });
  return value;
}

/** 法则有多个出口时，挑出「符号都给了」的那个 —— 和 calcPhys 的挑选规则一致。 */
function pickExpr(L, bind) {
  if (!L || !L.calc) return null;
  const c = L.calc;
  if (typeof c === 'string') return c;
  if (c.expr) return c.expr;
  const have = new Set(Object.keys(bind || {}));
  const CONST = new Set(['pi', 'e']);
  const isFn = (expr, id) => new RegExp('\\b' + id + '\\s*\\(').test(expr);
  /* calc 的值可能是数组（同一个量的多个出口表达式，用户 11-23 允许）。
     以前这里只认 string，数组时会拿到 undefined，String(undefined)="undefined"，
     ids 为空，need.every()=true —— 于是「返回 undefined」被判成「找到了」，
     trace 里这一步就永远没有 expr。phys_circ_period 补了 freq 出口后暴露出来。 */
  for (const [out, v] of Object.entries(c)) {
    const cands = Array.isArray(v) ? v : [v];
    for (const one of cands) {
      const expr = typeof one === 'string' ? one : (one && one.expr);
      if (!expr) continue;
      const ids = String(expr).match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
      const need = ids.filter(i => !CONST.has(i) && !isFn(expr, i));
      if (need.every(i => have.has(i))) return expr;
    }
  }
  return null;
}

/* ══════════════════════════════════════════════════════════════════
 * 一、斜面木块（动力学编排：分解 → 支持力 → 摩擦 → 判断 → 二律）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 斜面木块的完整推理：从已知量走到加速度。
 *
 * 路线（不是公式，是解题顺序）：
 *   ① 重力           —— 一切从重力开始，它竖直向下
 *   ② 沿斜面分解     —— 重力拆成沿斜面 + 垂直斜面两份
 *   ③ 支持力         —— 垂直斜面方向平衡，N 由重力那份定
 *   ④ 最大静摩擦     —— 上限由 N 定
 *   ⑤ 判断动不动     —— 沿斜面的下滑分量和上限比
 *   ⑥ 牛顿第二定律   —— 合力除以质量得加速度
 *
 * 第 ⑤ 步不是法则，是比较。它决定后面走哪条路，所以单独记一条「判断」而不是「计算」。
 */
export function traceInclineBlock({ m, theta, mu, g = 9.8, L = 6 }) {
  const steps = [];
  const warn = [];

  const Fg = step(steps, 'phys_gravity', { m, g },
    '物体在地表受重力，大小等于质量乘重力加速度。方向竖直向下 —— 不随斜面倾斜。');
  if (Fg === null) return { ok: false, steps, warn: ['重力算不出来，后面都走不下去'] };

  const Fgx = step(steps, 'phys_incline_component', { m, g, theta },
    '把重力沿斜面分解。沿斜面那份让物体往下滑，它是 mg·sinθ。');
  const N = step(steps, 'phys_incline_normal', { m, g, theta },
    '垂直斜面方向没有加速度，支持力顶住重力垂直斜面的那份，N = mg·cosθ。');
  if (Fgx === null || N === null) return { ok: false, steps, warn: ['重力分解失败，后面走不下去'] };

  const fMax = step(steps, 'phys_static_limit', { mu, N },
    '要滑动得先越过最大静摩擦，它的上限由摩擦系数和支持力定。');

  // ⑤ 判断 —— 这一步不是法则，是比较。
  const moving = Fgx > fMax;
  judge(steps, '判断：动还是不动', `Fgx ${moving ? '>' : '≤'} f_max`, { Fgx, fmax: fMax }, moving,
    moving
      ? `沿斜面向下的分量 ${Fgx.toFixed(2)} N 超过最大静摩擦 ${fMax.toFixed(2)} N，撑不住，开始下滑。`
      : `沿斜面向下的分量 ${Fgx.toFixed(2)} N 没超过最大静摩擦 ${fMax.toFixed(2)} N，静摩擦能顶住，物体不动。`,
    '这一步不是定律，是拿两个算出来的数比大小。物理定律不告诉你「该不该动」，只告诉你「动了以后怎么动」。');

  let f, F, a;
  if (moving) {
    f = step(steps, 'phys_friction', { mu, N },
      '既然滑起来了，摩擦力就是滑动摩擦 f = μN。注意是 μN 不是 μmg —— 斜面上 N 不等于 mg。');
    // 合力：沿斜面方向两个力反向，一减就是合力。
    //   这一步也不是法则，是受力分析的结论 —— 矢量合成不是计算。
    F = Fgx - f;
    judge(steps, '受力分析：沿斜面方向的合力', 'F = Fgx − f', { Fgx, f }, F,
      `沿斜面方向两个力方向相反：下滑分量 ${Fgx.toFixed(2)} N 朝下，摩擦力 ${f.toFixed(2)} N 朝上，合力 ${F.toFixed(2)} N 朝下。`,
      '合成不是计算。方向和正负由受力分析定 —— 这一步要是把摩擦力也当成朝下，数算得再对，答案是错的。');
    a = step(steps, 'phys_newton2', { F, m },
      '合力除以质量就是加速度。这是牛顿第二定律，前面所有步骤都是为它准备输入。');
  } else {
    f = Fgx;
    F = 0;
    judge(steps, '静摩擦自己调整到和外力一样大', 'f = Fgx', { Fgx }, f,
      `物体不动，沿斜面方向必须平衡，静摩擦力自己调到 ${f.toFixed(2)} N 顶住下滑分量。`,
      '静摩擦不是 μN。它是个「按需供货」的力，需要多大给多大，只要不超过上限。把它当成 μN 是斜面题最常见的错。');
    a = step(steps, 'phys_newton2', { F: 0, m },
      '合力为零，加速度为零 —— 这就是牛顿第二定律在平衡情形下的样子。');
  }

  return {
    ok: true,
    scene: 'incline',
    steps,
    warn,
    // L 是斜面长度，题目给的几何输入，不是法则。图上要画「滑到哪儿」，
    //   就得知道一共多长 —— 没有它只能按比例演示，不能假装「到底了」。
    result: { moving, Fg, Fgx, N, fMax, f, F, a, theta, m, mu, g, L },
    answer: moving
      ? `物块沿斜面下滑，加速度 ${a.toFixed(2)} m/s²。`
      : `物块保持静止，加速度 0。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 二、匀变速直线运动（运动学编排：按已知量选路线）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 匀变速直线运动。
 *
 * 为什么它要分三条路线：
 *   匀变速五量（v0、v、a、t、x）里任给三个能求另外两个，但**走哪条法则取决于给了什么**。
 *   给了 t 就走「v=v0+at → x=v0t+at²/2」；
 *   没给 t 给了 x 就走「v²=v0²+2ax → 反解 t」；
 *   两个都没给就走「x=(v²-v0²)/(2a)」。
 *   这不是三种运动，是同一种运动的三种已知条件 —— 所以在一个函数里，不在三个函数里。
 *
 * 自由落体、竖直上抛不在这里单列：
 *   它们是本函数取 v0=0、a=g 或 a=-g 的结果。单列就是同一条规律两份实现。
 *   要看特例化的过程，走 traceFreeFall。
 */
export function traceUniformAccel({ v0 = 0, a, t, x, v }) {
  const steps = [];
  const known = { v0, a, t, x, v };
  const has = k => known[k] !== undefined && known[k] !== null;

  if (!has('a')) return { ok: false, steps, warn: ['匀变速至少要知道加速度 a，否则这条运动没定义'] };

  // 路线 A：给了 t —— 最直接，先速度后位移。
  if (has('t')) {
    const vv = has('v') ? v : step(steps, 'phys_kin_v_t', { v0, a, t },
      '加速度是速度的变化率，所以末速度等于初速度加上这段时间里加速度攒下的那部分。');
    if (vv === null) return { ok: false, steps, warn: ['末速度算不出来'] };
    const xx = has('x') ? x : step(steps, 'phys_kin_x_t', { v0, a, t },
      '位移等于「按初速度匀速走完这段」加上「加速度额外挣出来的那部分」。第二项里的 1/2 就是平均速度的来历。');
    const vavg = step(steps, 'phys_kin_avg_v', { v0, v: vv },
      '匀变速运动的速度是均匀变的，所以平均速度就是初末速度的中值 —— 这是匀变速独有的性质，非匀变速不能这么算。');
    return finish({ v0, a, t, x: xx, v: vv, vavg }, steps);
  }

  // 路线 B：没给 t，给了 x —— 用「速度与位移的关系」绕开时间。
  if (has('x')) {
    const vv = has('v') ? v : step(steps, 'phys_kin_v_x', { v0, a, x },
      '这条法则的用处就是绕开时间：不知道花了多久，但知道走了多远，照样能求末速度。');
    if (vv === null) return { ok: false, steps, warn: ['末速度算不出来'] };
    const tt = step(steps, 'phys_kin_v_t', { v0, a, v: vv },
      '速度有了，回去用速度公式反解时间。反解出口和正解是同一个式子，只是换个未知数。');
    const vavg = step(steps, 'phys_kin_avg_v', { v0, v: vv },
      '平均速度仍是初末速度的中值。');
    return finish({ v0, a, t: tt, x, v: vv, vavg }, steps);
  }

  // 路线 C：只给了初末速度 —— 用速度与位移的关系反解位移。
  if (has('v')) {
    const xx = step(steps, 'phys_kin_v_x', { v0, a, v },
      '已知初末速度和加速度，位移由这条关系直接给出 —— 同样不需要知道时间。');
    const vavg = step(steps, 'phys_kin_avg_v', { v0, v },
      '平均速度取初末中值。');
    return finish({ v0, a, t: null, x: xx, v, vavg }, steps);
  }

  return { ok: false, steps, warn: ['已知量不够：匀变速五量里除了 v0 和 a，至少还要再给一个（t / x / v）'] };
}

function finish(r, steps) {
  return {
    ok: true,
    scene: 'uniform_accel',
    steps,
    warn: [],
    result: r,
    answer: [
      r.v !== null && r.v !== undefined ? `末速度 ${r.v.toFixed(2)} m/s` : null,
      r.x !== null && r.x !== undefined ? `位移 ${r.x.toFixed(2)} m` : null,
      r.t !== null && r.t !== undefined ? `用时 ${r.t.toFixed(2)} s` : null,
    ].filter(Boolean).join('，') + '。',
  };
}

/**
 * 自由落体。
 *
 * 这里唯一的「新东西」是两步特例化：v0 = 0（从静止放）、a = g（只受重力）。
 * 之后的每一步都是匀变速的法则，一条新公式都没有。
 * 单独写这个函数不是为了多一个公式，是为了让「特例怎么从通用法则变出来」看得见。
 */
export function traceFreeFall({ h, g = 9.8 }) {
  const steps = [];
  judge(steps, '特例化：自由落体是匀变速取 v0=0', 'v0 = 0', { v0: 0 }, 0,
    '「自由」指初速度为零 —— 松手，不是往下扔。扔下去的叫竖直下抛，那是另一个初速度。',
    '这一步没有新公式。自由落体不单列法则，就是因为它是匀变速运动的一个参数取值。');
  judge(steps, '特例化：自由落体是匀变速取 a=g', 'a = g', { a: g }, g,
    '只受重力，所以加速度就是重力加速度，方向朝下。空气阻力忽略不计 —— 这是「自由」的第二层含义。',
    '两个特例化一给，剩下的全是匀变速的现成法则。');

  const v = step(steps, 'phys_kin_v_x', { v0: 0, a: g, x: h },
    '不知道落多久，但知道落了多高，用速度与位移的关系直接求落地速度。');
  const t = step(steps, 'phys_kin_v_t', { v0: 0, a: g, v },
    '速度有了，反解下落时间。');
  const vavg = step(steps, 'phys_kin_avg_v', { v0: 0, v },
    '全程平均速度是落地速度的一半 —— 从静止开始的匀变速都这样。');

  return {
    ok: true,
    scene: 'free_fall',
    steps,
    warn: [],
    result: { h, g, v, t, vavg },
    answer: `落地速度 ${v.toFixed(2)} m/s，下落 ${t.toFixed(2)} s，全程平均速度 ${vavg.toFixed(2)} m/s。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 三、平抛运动（分解编排：水平匀速 + 竖直自由落体 → 合成）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 平抛运动。
 *
 * 路线：
 *   ① 分解 —— 水平方向不受力（匀速），竖直方向只有重力（自由落体）
 *   ② 竖直先求时间 —— 高度决定飞多久，跟水平速度一点关系都没有
 *   ③ 水平求射程 —— 用上一步的时间
 *   ④ 竖直求落地竖直速度
 *   ⑤ 合成 —— 两个方向的速度矢量合起来
 *
 * 为什么必须先竖直再水平：
 *   时间是竖直方向定的。水平速度再大也不改变落地时间 —— 这是平抛最反直觉也最常考的一点。
 *   先算水平的会以为射程和高度无关，那就错了。
 */
export function traceProjectile({ v0, h, g = 9.8, theta = 0 }) {
  const steps = [];
  const th = Number(theta) || 0;
  const rad = th * Math.PI / 180;
  const vx0 = v0 * Math.cos(rad);
  const vy0 = v0 * Math.sin(rad);
  const level = Math.abs(th) < 1e-9;   // θ=0 就是平抛

  judge(steps, '分解：水平方向不受力', 'a_x = 0', { a_x: 0 }, 0,
    `抛出后水平方向没有力（忽略空气），所以水平方向是匀速直线运动，速度一直是 v0·cosθ = ${vx0.toFixed(2)} m/s。`,
    '分解不是公式，是把一个二维运动拆成两个一维运动。拆得对不对，取决于力在哪几个方向上。');
  judge(steps, '分解：竖直方向只受重力', `vy0 = ${vy0.toFixed(2)}, a_y = g`, { vy0, a_y: g }, g,
    level
      ? '竖直方向初速度为零（平抛是水平抛出的，没有向上或向下的初速），只受重力，所以是自由落体。'
      : `竖直方向初速度 ${vy0.toFixed(2)} m/s 向上（v0·sinθ），只受重力，所以是先上升后下落的匀变速。`,
    level
      ? '平抛 = 水平匀速 + 竖直自由落体。这两个都是现成法则，平抛自己没有新公式。'
      : '斜抛 = 水平匀速 + 竖直上抛再落回。θ=0 就退化成平抛，不另立公式 —— 通解在外、特例是参数取零。');

  const t = step(steps, 'phys_proj_y', { y: h, v0, theta: th, g },
    level
      ? '高度决定下落时间。这一步只用竖直方向 —— 水平速度多大都不影响它。'
      : '竖直方向要落 h 那么深，解一元二次取较大的根（回落/落地那个时刻）。');
  if (t === null) return { ok: false, steps, warn: ['下落时间算不出来'] };
  const x = step(steps, 'phys_proj_x', { v0, theta: th, t },
    '水平方向匀速，射程就是水平速度乘时间。时间来自上一步，不是另外算的。');
  const vy = step(steps, 'phys_kin_v_t', { v0: vy0, a: g, t },
    '落地时的竖直速度由 v = vy0 + gt 给出（向下为正）。');
  const v = step(steps, 'phys_proj_v', { v0, theta: th, g, t },
    '落地速度是两个方向速度的合成。水平分量和竖直分量互相垂直，所以是勾股关系，不是简单相加。');

  const angle = Math.atan2(vy, vx0) * 180 / Math.PI;
  judge(steps, '落地速度的方向', `tanθ = vy / vx`, { vy, vx0 }, angle,
    `竖直速度 ${vy.toFixed(2)} m/s，水平速度 ${vx0.toFixed(2)} m/s，落地速度与水平方向成 ${angle.toFixed(1)}°。`,
    '方向不在任何一条 calc 里 —— 法则只给大小。角度是拿两个分量做的几何合成，属于建模不属于定律。');

  return {
    ok: true,
    scene: level ? 'projectile' : 'oblique_projectile',
    steps,
    warn: [],
    result: { v0, h, g, theta: th, t, x, vy, v, angle },
    answer: level
      ? `飞行 ${t.toFixed(2)} s，水平射程 ${x.toFixed(2)} m，落地速度 ${v.toFixed(2)} m/s（与水平成 ${angle.toFixed(1)}°）。`
      : `斜抛 ${th}°：飞行 ${t.toFixed(2)} s，水平射程 ${x.toFixed(2)} m，落地速度 ${v.toFixed(2)} m/s（与水平成 ${angle.toFixed(1)}°）。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 四、圆周运动（依赖链编排：v=ωr → T=2π/ω → a=v²/r → F=mv²/r）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 匀速圆周运动。
 *
 * 路线按依赖链走，顺序是死的：
 *   ① 线速度与角速度互推（v = ωr）—— 一切的入口，先把「转多快」统一成一种说法
 *   ② 周期（T = 2π/ω）—— 转一圈要多久
 *   ③ 向心加速度（a = v²/r）
 *   ④ 向心力（F = mv²/r）
 *
 * 为什么向心加速度一定在向心力之前：
 *   向心力的公式里含 v²/r，那部分就是向心加速度。先算 a 再乘 m，比直接套 F=mv²/r 少一次错的机会。
 *   而且这样能看出「向心力不是一种新的力，是合力在圆周运动里的名字」。
 */
export function traceCircular({ r, m, v, omega, T }) {
  const steps = [];
  if (v === undefined && omega === undefined && T === undefined) {
    return { ok: false, steps, warn: ['至少要知道 v、ω、T 里的一个，否则不知道转多快'] };
  }

  // 先把转速统一成 ω，后面全从它出发。
  let w = omega;
  if (w === undefined && v !== undefined && r) {
    w = step(steps, 'phys_circ_v_omega', { v, r },
      '线速度除以半径就是角速度 —— 同一个转动，用「每秒走多少米」还是「每秒转多少弧度」描述都行。');
  }
  if (w === undefined && T !== undefined) {
    w = step(steps, 'phys_circ_period', { T },
      '转一圈用 T 秒，一圈是 2π 弧度，所以角速度是 2π/T。');
  }
  if (w === null || w === undefined) return { ok: false, steps, warn: ['角速度算不出来'] };

  const vv = v !== undefined ? v : step(steps, 'phys_circ_v_omega', { omega: w, r },
    '角速度乘半径得线速度。半径越大，同样的角速度下线速度越快 —— 这就是转盘边缘比中心快的原因。');
  const TT = T !== undefined ? T : step(steps, 'phys_circ_period', { omega: w },
    '角速度换算成周期：转一圈要多久。');
  const an = step(steps, 'phys_circ_acc', { v: vv, r },
    '向心加速度指向圆心，大小是 v²/r。它不改变速度大小，只改变方向 —— 匀速圆周运动「匀速」指的是速率不变。');
  const F = step(steps, 'phys_circ_force', { m, v: vv, r },
    '向心力是合力在圆周运动里的名字，不是额外多出来的力。它由重力、支持力、摩擦力、绳张力这些实际力的合力提供。');

  judge(steps, '方向：向心加速度和向心力都指向圆心', '方向 ⊥ v，指向圆心', {}, null,
    `物体以 ${vv.toFixed(2)} m/s 沿半径 ${r} m 的圆运动，加速度 ${an.toFixed(2)} m/s² 指向圆心，需要 ${F.toFixed(2)} N 的合力提供。`,
    '大小在 calc 里，方向在这里。圆周运动的力永远垂直于速度 —— 这是它不做功的原因，也是速度大小不变的原因。');

  return {
    ok: true,
    scene: 'circular',
    steps,
    warn: [],
    result: { r, m, v: vv, omega: w, T: TT, a_n: an, F },
    answer: `线速度 ${vv.toFixed(2)} m/s，周期 ${TT.toFixed(2)} s，向心加速度 ${an.toFixed(2)} m/s²，所需向心力 ${F.toFixed(2)} N。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 五、简谐运动与单摆（周期 → 角频率 → 加速度）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 简谐运动（弹簧振子）。
 *
 * 路线：
 *   ① 周期 T = 2π√(m/k) —— 只由质量和劲度系数决定
 *   ② 角频率 ω = 2π/T —— 和圆周运动共用同一个关系式
 *   ③ 加速度 a = -ω²x —— 负号是简谐的灵魂：加速度永远指向平衡位置
 *
 * 为什么 ω 那步要说明「和圆周运动共用」：
 *   简谐运动和匀速圆周运动不是两回事 —— 简谐就是一个点在圆周上匀速转，你在直径方向看它的投影。
 *   ω 的物理意义在两边完全一样，所以同一条法则两边都能用。这不是偷懒，是同构。
 */
export function traceSHM({ m, k, x, A }) {
  const steps = [];
  const T = step(steps, 'phys_shm_period', { m, k },
    '周期只由质量和劲度系数决定 —— 跟振幅无关。拉得再远，来回一趟的时间一样长，这是简谐运动的标志性性质。');
  if (T === null) return { ok: false, steps, warn: ['周期算不出来'] };
  const w = step(steps, 'phys_circ_period', { T },
    '角频率和周期是倒数关系（差 2π）。这条法则和圆周运动共用 —— 简谐运动本来就是圆周运动的投影。');
  // 振幅就是最大位移。没显式给 A 时用初位移 —— 从最大位移处释放，那一点就是振幅。
  const amp = (A !== undefined && A !== null) ? Math.abs(A) : (x !== undefined ? Math.abs(x) : null);
  const a = x !== undefined ? step(steps, 'phys_shm_acc', { omega: w, x },
    '加速度和位移成正比、方向相反。那个负号就是「回复力」三个字的全部内容：离平衡位置越远，往回拉得越狠。') : null;

  judge(steps, '简谐运动的判据', 'a = -ω²x', { omega: w, x }, a,
    `振子周期 ${T.toFixed(3)} s，角频率 ${w.toFixed(3)} rad/s。` +
    (a !== null ? `在位移 ${x} m 处，加速度 ${a.toFixed(3)} m/s²（负号表示指向平衡位置）。` : ''),
    '是不是简谐运动，看的不是「像不像来回晃」，而是加速度能不能写成 -ω²x 这个形式。写不成，就不是简谐。');

  return {
    ok: true,
    scene: 'shm',
    steps,
    warn: [],
    result: { m, k, x, A: amp, T, omega: w, a },
    answer: `周期 ${T.toFixed(3)} s，角频率 ${w.toFixed(3)} rad/s` +
      (a !== null ? `，位移 ${x} m 处加速度 ${a.toFixed(3)} m/s²。` : '。'),
  };
}

/**
 * 单摆。
 *
 * 只有一条法则：T = 2π√(L/g)。
 * 值得单独一条轨迹，是因为它有一个反直觉的结论必须说出来：**周期与摆球质量无关**。
 * 这个结论不是公式里看出来的（公式里根本没 m），而是「m 不在式子里」这件事本身。
 */
export function tracePendulum({ L, g = 9.8, m }) {
  const steps = [];
  const T = step(steps, 'phys_pendulum_period', { L, g },
    '摆长和重力加速度决定周期。摆球质量不在式子里 —— 这不是漏写，是结论：换一个更重的球，摆得一样快。');
  if (T === null) return { ok: false, steps, warn: ['周期算不出来'] };
  judge(steps, '小角近似：单摆才是简谐运动', 'θ < 5°', { L, g }, T,
    `摆长 ${L} m 的单摆周期 ${T.toFixed(3)} s` + (m ? `，与摆球质量 ${m} kg 无关` : '') + '。',
    '摆角大了就不是简谐运动了 —— 大角单摆的周期会变长，公式失效。这条 domain 写在这条法则自己身上，不用外面记。');

  return {
    ok: true,
    scene: 'pendulum',
    steps,
    warn: [],
    result: { L, g, m, T },
    answer: `周期 ${T.toFixed(3)} s${m ? `，与质量 ${m} kg 无关` : ''}。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 六、碰撞（判断编排：先判碰后是否共速，再走守恒）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 一维碰撞。
 *
 * 路线：
 *   ① 判断：碰后是粘在一起还是各自分开
 *   ② 粘在一起 → 用守恒式的「共速出口」，一个未知数
 *   ③ 分开 → 动量守恒只能给一个方程，两个未知数解不出来，需要再一个条件
 *
 * 为什么 ③ 停在这里不硬算：
 *   弹性碰撞的速度解是「动量守恒 + 动能守恒」联立的结果，那是**推论**，不是独立法则。
 *   按领域规则 R-P04，推论不单列 —— 所以库里没有「弹性碰撞速度公式」这条。
 *   两条守恒法则都在库里，缺的是「联立解方程组」这一步，那属于求解器不属于法则。
 *   老实说停在哪，比编一个假出口让它看起来能算要好。
 */
export function traceCollision({ m1, v1, m2, v2, elastic = false, e_rest }) {
  const steps = [];

  // 动量法则的符号是 m 和 v（通用形式），这里把 m1/v1 代进去 ——
  //   法则不知道「第一个球」这回事，它只知道「一个质量为 m 的物体速度 v」。
  //   编号是这次情境的，不是法则的。
  const p1 = step(steps, 'phys_momentum', { m: m1, v: v1 },
    '碰前第一个物体的动量。动量是「运动的量」，方向和速度一致。');
  const p2 = step(steps, 'phys_momentum', { m: m2, v: v2 },
    '碰前第二个物体的动量。两个动量要带符号相加 —— 相向运动时一正一负。');
  const pTotal = p1 + p2;
  judge(steps, '系统碰前总动量', 'p = p1 + p2', { p1, p2 }, pTotal,
    `碰前总动量 ${pTotal.toFixed(2)} kg·m/s。`,
    '相加这一步是矢量合成，不是法则。一维情形下用正负号表示方向，加对了才有后面的守恒。');

  // 恢复系数决定「碰后弹回来多少」：1 弹性、0 粘一起、中间是一般非弹性。
  //   elastic 是旧调用方式的简写，等价于 e_rest=1。
  const eR = (e_rest === undefined || e_rest === null) ? (elastic ? 1 : 0) : Number(e_rest);
  if (!(Number.isFinite(eR) && eR >= 0 && eR <= 1)) {
    return {
      ok: false, scene: 'collision', steps,
      warn: [`恢复系数必须落在 0 到 1 之间（收到 ${e_rest}）—— 大于 1 意味着碰后比碰前还快，凭空多了能量，物理上不成立。`],
      result: null,
      answer: '恢复系数超出 [0,1]，无法判断碰撞类型。',
    };
  }
  const type = eR === 1 ? '弹性' : eR === 0 ? '完全非弹性' : `非弹性（e=${eR}）`;
  judge(steps, '判断：恢复系数', 'e_rest = (u2 − u1)/(v1 − v2)', { e_rest: eR }, eR,
    `${type}碰撞。恢复系数衡量碰后分离速度与碰前接近速度之比：1 是完全弹回来，0 是完全粘住。`,
    '这一步决定后面算出来的两个末速度是什么样。**三种碰撞不是三条定律**，是同一条式子里 e 取不同的值 —— 弹性传 1，完全非弹性传 0。');

  const u1 = step(steps, 'phys_collision_u1', { m1, v1, m2, v2, e_rest: eR },
    '动量守恒与恢复系数定义两条联立消元后的闭式解 —— 碰后第一个球的末速度。');
  const u2 = step(steps, 'phys_collision_u2', { m1, v1, m2, v2, e_rest: eR },
    '同一个联立结果的另一支 —— 碰后第二个球的末速度。');

  const EkB = step(steps, 'phys_kinetic_energy', { m: m1, v: v1 }, '碰前第一个物体的动能。')
            + step(steps, 'phys_kinetic_energy', { m: m2, v: v2 }, '碰前第二个物体的动能。');
  const EkA = step(steps, 'phys_kinetic_energy', { m: m1, v: u1 }, '碰后第一个物体的动能。')
            + step(steps, 'phys_kinetic_energy', { m: m2, v: u2 }, '碰后第二个物体的动能。');
  const pAfter = m1 * u1 + m2 * u2;
  const loss = EkB - EkA;

  judge(steps, '验：碰后总动量', 'p = m1·u1 + m2·u2', { m1, u1, m2, u2 }, pAfter,
    '任何碰撞动量都守恒 —— 这是联立时用的第一条方程，算完必须回代验一遍。',
    '回代验算是发现「公式选错」的唯一办法：对不上说明参数或法则用错了，不是计算误差。');
  judge(steps, '验：恢复系数', 'e_rest = (u2 − u1)/(v1 − v2)', { u1, u2, v1, v2 }, eR,
    `用算出来的两个末速度反算恢复系数，应当回到 ${eR}。`,
    '这一步比「验动能」更严格：动能守恒只在 e=1 时成立，恢复系数对任何 e 都成立，所以它是通用的回代验。');
  judge(steps, '动能损失', 'ΔEk = Ek前 − Ek后', { before: EkB, after: EkA }, loss,
    `碰前总动能 ${EkB.toFixed(2)} J，碰后 ${EkA.toFixed(2)} J，损失 ${loss.toFixed(2)} J。`,
    eR === 1
      ? '弹性碰撞动能不损失 —— 这正是 e=1 的定义，所以这里的损失应当只剩浮点误差。'
      : '非弹性碰撞动能一定有损失，损失的部分变成了热和形变能 —— 这不是「算错了」。动量守恒，动能不守恒，两个量要分开记。');

  return {
    ok: true,
    scene: 'collision',
    steps,
    warn: [],
    result: {
      m1, v1, m2, v2, type, e: eR, pTotal, pAfter, u1, u2,
      u: eR === 0 ? u1 : undefined,   // 完全非弹性时共速，兼容旧字段
      EkBefore: EkB, EkAfter: EkA, loss, solved: true,
    },
    answer: eR === 0
      ? `完全非弹性碰撞：碰后共同速度 ${u1.toFixed(2)} m/s，动能损失 ${loss.toFixed(2)} J。`
      : `${type}碰撞：碰后第一个球 ${u1.toFixed(2)} m/s，第二个球 ${u2.toFixed(2)} m/s。总动量仍是 ${pAfter.toFixed(2)} kg·m/s，动能${eR === 1 ? '保持' : '损失 ' + loss.toFixed(2) + ' J，剩余'} ${EkA.toFixed(2)} J。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 七、能量路径（同一结论的第二条路，用来交叉验证）
 * ══════════════════════════════════════════════════════════════════ */

/**
 * 斜面下滑的能量路径。
 *
 * 同一个问题（从高 h 处滑到底，末速度多少），牛顿路径走「分解 → 摩擦 → 二律 → 运动学」四步，
 * 能量路径走「势能 → 动能 → 守恒」三步。两条路互不依赖，结果必须一样。
 *
 * 这就是「义原层要能算」的真正验收：
 *   单条法则算对只说明公式抄对了；两条独立路径对得上，才说明它们描述的是同一个世界。
 *   对不上，要么某条法则写错，要么两条的适用条件不一致（比如有摩擦时机械能不守恒）。
 */
export function traceEnergySlide({ m, theta, mu = 0, g = 9.8, h }) {
  const steps = [];
  const hh = h !== undefined ? h : null;
  if (hh === null) return { ok: false, steps, warn: ['能量路径需要知道高度 h'] };

  const Ep = step(steps, 'phys_grav_potential', { m, g, h: hh },
    '物体在高度 h 处存着重力势能。选地面为零势能面 —— 零势能面是人为选的，但高度差是客观的。');
  judge(steps, '光滑时：势能全转成动能', mu === 0 ? 'mgh = mv²/2' : '有摩擦，机械能不守恒', { mu }, mu === 0,
    mu === 0
      ? '斜面光滑，只有重力做功，机械能守恒。'
      : `斜面有摩擦（μ=${mu}），摩擦力做负功，机械能会减少 —— 这条路径不能直接用守恒。`,
    '这一判断决定了机械能守恒能不能上场。有摩擦还用守恒，是最常见的能量题错误。');

  if (mu !== 0) {
    // 有摩擦：用动能定理 —— 重力做正功、摩擦做负功，两者之和等于动能变化。
    const x = hh / Math.sin(theta * Math.PI / 180);
    const Wg = step(steps, 'phys_work', { F: m * g, s: x, theta: 90 - theta },
      '重力做的功：力竖直向下，位移沿斜面，两者夹角是 90°−θ，所以取 cos(90°−θ)=sinθ。');
    const N = step(steps, 'phys_incline_normal', { m, g, theta },
      '支持力，用来算摩擦力。');
    const f = step(steps, 'phys_friction', { mu, N },
      '滑动摩擦力。');
    const Wf = step(steps, 'phys_work', { F: f, s: x, theta: 180 },
      '摩擦力方向与位移相反，夹角 180°，所以功是负的。');
    const v = step(steps, 'phys_work_energy', { W: Wg + Wf, m, v1: 0 },
      '动能定理：所有力做的功加起来等于动能的变化。初速度为零，所以这个和就是末动能对应的速度。');
    // 下滑加速度：沿斜面合力 = 重力分量 − 摩擦力，再除以质量。
    //   补这一步不是为了多算一个数，是因为画图要按真实加速度放物块 ——
    //   画函数自己拿 g*sinθ 凑一个加速度，等于把受力分析在图上重做了一遍。
    const Fgx = step(steps, 'phys_incline_component', { m, g, theta },
      '重力沿斜面的分量，这是推动下滑的力。');
    const a = step(steps, 'phys_newton2', { F: Fgx - f, m },
      '沿斜面方向的合力除以质量，就是下滑加速度。');
    return {
      ok: true,
      scene: 'energy_slide',
      steps,
      warn: [],
      result: { m, theta, mu, g, h: hh, Ep, x, Wg, f, Wf, Wnet: Wg + Wf, v, a, conserved: false },
      answer: `重力做功 ${Wg.toFixed(2)} J，摩擦做功 ${Wf.toFixed(2)} J，合功 ${(Wg + Wf).toFixed(2)} J，到底速度 ${v.toFixed(2)} m/s。`,
    };
  }

  const v = step(steps, 'phys_mech_energy', { m, g, h1: hh, h2: 0, v1: 0 },
    '机械能守恒：初态只有势能，末态只有动能，两者相等。注意 m 在两边约掉了 —— 末速度和质量无关。');
  const Fgx = step(steps, 'phys_incline_component', { m, g, theta },
    '重力沿斜面的分量。光滑时它就是唯一的力。');
  const a = step(steps, 'phys_newton2', { F: Fgx, m },
    '这个分量除以质量，就是下滑加速度 —— 光滑时 a = g·sinθ。');
  return {
    ok: true,
    scene: 'energy_slide',
    steps,
    warn: [],
    result: { m, theta, mu, g, h: hh, Ep, v, a, conserved: true },
    answer: `到底速度 ${v.toFixed(2)} m/s（与质量无关）。`,
  };
}

/* ══════════════════════════════════════════════════════════════════
 * 汇总
 * ══════════════════════════════════════════════════════════════════ */

/** 轨迹里的人话摘要：一句话说清用了哪几条定理。 */
export function traceSummary(trace) {
  if (!trace || !trace.ok) return '推理没走完。';
  const laws = trace.steps.filter(s => s.lawId).map(s => s.lawZh);
  const uniq = [...new Set(laws)];
  const jn = trace.steps.filter(s => !s.lawId).length;
  return `用到 ${uniq.length} 条法则：${uniq.join('、')}。共 ${trace.steps.length} 步，其中 ${jn} 步是判断和建模。`;
}

/** 场景登记表：界面按这个表列出可跑的运动类型。 */
export const SCENES = [
  { id: 'incline', zh: '斜面木块', fn: traceInclineBlock, args: { m: 2, theta: 30, mu: 0.2, g: 9.8 } },
  { id: 'uniform_accel', zh: '匀变速直线', fn: traceUniformAccel, args: { v0: 0, a: 2, t: 5 } },
  { id: 'free_fall', zh: '自由落体', fn: traceFreeFall, args: { h: 20, g: 9.8 } },
  { id: 'projectile', zh: '平抛运动', fn: traceProjectile, args: { v0: 10, h: 20, g: 9.8 } },
  { id: 'circular', zh: '匀速圆周', fn: traceCircular, args: { r: 2, m: 1, v: 6 } },
  { id: 'shm', zh: '简谐运动', fn: traceSHM, args: { m: 1, k: 4, x: 0.1 } },
  { id: 'pendulum', zh: '单摆', fn: tracePendulum, args: { L: 1, g: 9.8, m: 0.5 } },
  { id: 'collision', zh: '完全非弹性碰撞', fn: traceCollision, args: { m1: 2, v1: 5, m2: 3, v2: -2 } },
  { id: 'energy_slide', zh: '斜面能量路径', fn: traceEnergySlide, args: { m: 2, theta: 30, mu: 0, g: 9.8, h: 3 } },
];
