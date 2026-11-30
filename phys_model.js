/**
 * 物理域 —— 把 123 条法则注册成建模层的方程
 *
 * 定位：这一层是**插件**，不是核心。
 *   核心在 world_model.js（量、方程、实体、求解），它不认识物理。
 *   这一层只做一件事：把法则的 calc 翻译成方程，交给核心去解。
 *
 * 为什么是「翻译成方程」而不是「调用 calc」
 * ────────────────────────────────────────
 * 上一版 world_phys.js 直接调 calcPhys —— 那是「求值」：
 *   给了输入算输出，反向出口要人手写，写漏一个就解不出来，
 *   更糟的是它会顺手算另一个能算的出口，返回一个数量级完全不同的数还不报错。
 *
 * 方程是「关系」，双向都能用：
 *   `dE = E_m - E_n` 一条，顶 E_m/E_n/dE 三个手写出口，而且不会漏。
 *
 * 单位在这里只做一件事
 * ────────────────────
 * 公式里带字面量常数的出口（`E_n = -13.6/n^2`），那个 13.6 是 eV 制的。
 * 但世界内部全用 SI —— 所以这类出口要标「这个公式算出来的裸数是哪个单位」，
 * 转成 SI 再进环境。不标的出口（`dE = E_m - E_n`）公式里没有单位常数，
 * 变量本来就在 SI 里，直接算就是对的。
 *
 * 判断「要不要标」的准则：**公式里有没有带量纲的字面量**。
 *   -13.6/n²  有（eV）  → 标
 *   0.5^(t/T) 有（0.5 无量纲）→ 不标
 *   E_m - E_n 没有      → 不标
 * 拿不准的就不标 —— 不标最多是数值偏，标错了会把对的算错。
 */

import fs from 'fs';
import { setSememes, physLaw } from './school_phys.js';
import { modelWorld, simWorld, addEq, addGiven, addRange, qty, unitScale, fromSI } from './world_model.js';

/* ══════════ 零、把库装进来（惰性） ══════════ */
let _ENT = null;
function ensureSem() {
  if (_ENT) return _ENT;
  _ENT = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries;
  setSememes(_ENT);
  return _ENT;
}

/* ══════════ 一、世界的常量 ══════════ */
/**
 * 常量属于世界，不属于题面。
 * 「半衰期 110 分钟」是题面给的，「普朗克常量 6.626e-34」不是 ——
 * 换一道题还是这个数，它挂在「量子世界」上。
 *
 * 不分装的话，把 g 带进量子世界会让「凑得出出口」的判定变宽，
 * 一条本该缺参报错的法则被悄悄算出一个错值 —— 比报错难查得多。
 */
const WORLD_CONST = {
  'science:physics:quantum': {
    hp: [6.62607015e-34, 'J·s'], c: [299792458, 'm/s'], hbar: [1.054571817e-34, 'J·s'],
    me: [9.1093837015e-31, 'kg'], eV: [1.602176634e-19, 'J'],
  },
  'science:physics:classical': { g: [9.8, 'm/s²'], G: [6.67430e-11, '?'] },
  'science:physics:thermodynamics': {
    k: [1.380649e-23, 'J/K'], R: [8.314462618, 'J/(mol·K)'], NA: [6.02214076e23, '1/mol'],
  },
  'science:physics:electromagnetism': {
    k: [8.9875517923e9, '?'], eps0: [8.8541878128e-12, '?'], mu0: [1.25663706212e-6, '?'],
  },
  'science:physics:optics': { c: [299792458, 'm/s'] },
  'science:physics:nuclear': {
    hp: [6.62607015e-34, 'J·s'], c: [299792458, 'm/s'],
    eV: [1.602176634e-19, 'J'], u: [1.66053906660e-27, 'kg'],
  },
};

/* ══════════ 二、出口单位 ══════════ */
/**
 * 只标「公式里带量纲字面量」的出口。理由见文件头。
 * 加新条目时问一句：这个公式里的数字，是某个物理单位的数值吗？
 */
const OUT_UNIT = {
  'phys_hydrogen_level': { E_n: 'eV' },        // -13.6/n²，13.6 是 eV
  'phys_energy_level_transition': {},           // E_m - E_n，无字面量
  'phys_photon_energy': {},                     // hp*freq，无字面量
};

/* ══════════ 三、造世界、注册法则 ══════════ */
export function physModel(worldName = 'science:physics:quantum') {
  // 用 simWorld 而不是 modelWorld —— 物理世界本来就要能「过时间」。
  // 只解一次的世界（modelWorld）留着给纯静态推演用。
  const w = simWorld(worldName);
  for (const [k, [v, u]] of Object.entries(WORLD_CONST[worldName] || {})) {
    w.const[k] = qty(v, u);
  }
  w.unitHint = {};
  return w;
}

/**
 * 把一条法则的 calc 翻译成方程，注册进世界。
 *
 * calc 的每个出口都是一条独立的关系：
 *   { dE: 'E_m - E_n', freq: 'dE/hp' }  →  两条方程
 * 数组形式的出口是「同一个关系的不同入口」（如 E_ph = hp*freq 和 hp*c/lambda），
 * 各算一条，重复无害 —— 解出来的是同一个数。
 *
 * 手写的反解出口（如 `n: 'sqrt(-13.6/E_n)'`）也照收。
 * 方程层其实能自己解出来，但留着不会错，而且它带着「这个公式在 eV 制下」的信息。
 */
/** 按词边界替换符号名。长的先换，避免 `E_m` 被 `E` 吃掉。 */
function renameSymbols(expr, rename) {
  if (!rename) return expr;
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let out = expr;
  for (const k of Object.keys(rename).sort((a, b) => b.length - a.length)) {
    out = out.replace(new RegExp(`(?<![A-Za-z0-9_.])${esc(k)}(?![A-Za-z0-9_.])`, 'g'), rename[k]);
  }
  return out;
}

/**
 * 把一条法则的 calc 翻译成方程，注册进世界。
 *
 * calc 的每个出口都是一条独立的关系：
 *   { dE: 'E_m - E_n', freq: 'dE/hp' }  →  两条方程
 * 数组形式的出口是「同一个关系的不同入口」（如 E_ph = hp*freq 和 hp*c/lambda），
 * 各算一条，重复无害 —— 解出来的是同一个数。
 *
 * rename 解决同族多实例
 * ────────────────────
 * 一条法则注册一次，符号名是固定的（E_m、E_n）。三个能级要注册三次，
 * 不重命名的话第二次就把第一次的方程覆盖掉了。
 *
 * 所以给一个重命名表，把「法则里的符号」映射到「这个世界里的符号」：
 *   registerLaw(w, 'phys_hydrogen_level', { rename: { n: 'n3', E_n: 'E3' } })
 *   registerLaw(w, 'phys_energy_level_transition', { rename: { E_m: 'E3', E_n: 'E1', dE: 'dE31' } })
 *
 * 重命名表必须人给 —— 因为「哪个是高能级」是题面说的事（3→1），不是引擎能猜的。
 * 上一版要求人给的是「角色到符号的映射」（E_m 该填哪个），那个引擎能自己算；
 * 这一版要求人给的是「题面里的身份」（这是 E3、那是 E1），那个引擎猜不出来。
 * 两件事不一样，别混。
 */
export function registerLaw(w, name, opts = {}) {
  ensureSem();
  const L = physLaw(name);
  if (!L) return { ok: false, reason: `库里没有法则「${name}」` };
  if (!L.calc) return { ok: false, reason: `「${name}」没有 calc` };

  const rename = opts.rename || null;
  const rn = (x) => (rename && rename[x]) || x;
  const only = opts.only ? new Set(opts.only) : null;

  const added = [], skipped = [];
  for (const [out, v] of Object.entries(L.calc)) {
    if (only && !only.has(out)) continue;
    for (const expr of (Array.isArray(v) ? v : [v])) {
      if (typeof expr !== 'string') { skipped.push(`${out}: 不是字符串`); continue; }
      const lhs = rn(out);
      const rhs = renameSymbols(expr, rename);
      const text = `${lhs} = ${rhs}`;
      if (w.eqs.some(e => e.raw === text)) continue;
      try {
        const eq = addEq(w, lhs, rhs);
        eq.raw = text;
        eq.law = name;
        added.push(text);
      } catch (e) {
        skipped.push(`${text}（${e.message}）`);
      }
    }
  }
  // 出口单位跟着重命名走
  for (const [k, u] of Object.entries(OUT_UNIT[name] || {})) w.unitHint[rn(k)] = u;
  return { ok: true, added, skipped, law: name, zh: L.zh || name.split('|')[1] || name };
}

/* ══════════ 三·五、常识：从库里查，不是临时填 ══════════ */
/**
 * 上一版的做法是建模时手填范围：`addRange(w,'v_imp',{min:0,max:15})`。
 * 那 15 是填的人脑子里的常识 —— **系统自己没有**。换个人、换一天，可能就是 30。
 *
 * 这一版改成从义原查：范围写在「雨滴」这个义原的 typical 里，
 * 建模时只要说「这个量是雨滴的终端速度」，数字自己出来。
 * 这样常识有出处、能改、能复用，验证报告里也能写明「这个 6~9 是文献值」。
 */
export function typicalRange(w, sym, sememe, prop, opts = {}) {
  ensureSem();
  const e = _ENT[sememe];
  if (!e) return { ok: false, reason: `库里没有义原「${sememe}」` };
  const t = e.typical && e.typical[prop];
  if (!t) return { ok: false, reason: `「${e.zh || sememe}」没有典型属性「${prop}」` };
  if (t.value != null) return { ok: false, reason: `「${prop}」是单值不是范围` };
  const c = addRange(w, sym, {
    min: t.min != null ? qty(t.min, t.unit) : null,
    max: t.max != null ? qty(t.max, t.unit) : null,
    why: opts.why || `${e.zh || sememe}的${prop}典型范围`,
    src: `${sememe}.${prop}${t.note ? '（' + t.note + '）' : ''}`,
  });
  return { ok: true, check: c, min: t.min, max: t.max, unit: t.unit };
}

/**
 * 适用域检查 —— 「这个模型能不能用」。
 *
 * `phys_air_drag` 的 breaks 里列了它会让哪些法则失效。模型里只要用到了其中
 * 任何一条，就说明：**场景里出现了这个东西，而这些法则的适用域被打破了。**
 *
 * 这是「空气有阻力」这条常识的可执行版本 —— 不用人记得，查一下就知道。
 * 注意：它只能告诉你「有冲突」，说不清冲突有多大（阻力是大到 20 倍还是只差 1%）。
 * 那要靠数量级（typicalRange）来判断。
 */
export function applicable(w, sememe) {
  ensureSem();
  const e = _ENT[sememe];
  if (!e) return { ok: false, reason: `库里没有义原「${sememe}」` };
  const breaks = e.breaks || [];
  const used = [...new Set(w.eqs.map(x => x.law).filter(Boolean))];
  const broken = used.filter(l => breaks.includes(l));
  return {
    ok: true,
    sememe,
    zh: e.zh || sememe,
    breaks,
    used,
    broken,
    verdict: broken.length
      ? `${e.zh || sememe}会让 ${broken.join('、')} 失效`
      : `没有法则被${e.zh || sememe}打破`,
  };
}

/* ══════════ 四、推演 ══════════ */
// derive 在建模层（world_model.js）—— 它是「解所有量」，不是物理专用。
// 这里只做转出，调用方不用管它在哪一层。
import { derive } from './world_model.js';
export { derive };   // 再转发出去，同时本模块内也能直接用

/** 从推演结果里取一个量，按指定单位返回。 */
export function readQ(w, name, unit = null, result = null) {
  const r = result || derive(w);
  if (!(name in r.env)) return null;
  return fromSI(r.env[name], unit);
}

/** 世界里所有解出来的量，出成一句人话。 */
export function describeDerived(w, result = null) {
  const r = result || derive(w);
  const parts = Object.entries(r.env).map(([k, v]) => {
    if (r.from && r.from[k] === 'const') return null;
    const u = w.unitHint[k] || '';
    return `${k} = ${Number(v).toPrecision(6)}${u ? ' ' + u : ''}`;
  }).filter(Boolean);
  return parts.join('，');
}

/* ══════════ 五、演化：让世界动起来 ══════════ */

/**
 * 运动学三条 —— 这是「世界怎么变」的最小公共部分。
 *
 * 注意这三条不是新写的公式，是 phys_avg_v_def 和 phys_accel_def 的变形：
 *   a     = (v − v0) / dt      ← phys_accel_def
 *   v_avg = (v0 + v) / 2       ← phys_avg_v_def（匀变速下平均速度就是两端平均）
 *   dx    = v_avg · dt         ← phys_avg_v_def
 *
 * **匀加速位移公式 x = v0t + ½at² 是这三条推出来的，不是手写的。**
 * 两条方程联立消掉 v_avg，自然得到 v0·dt + ½a·dt²。
 * 这正是建模层比「调公式」强的地方：不用为每个公式单独写一条法则。
 */
/**
 * 演化用哪几条法则 —— 只记「用哪条」，公式本体在义原里。
 *
 * 上一版我在这里硬编码了三条 KINEMATICS（a=(v−v0)/dt、v_avg=(v0+v)/2、dx=v_avg·dt），
 * 还说自己「推出了位移公式」。**这是错的 —— 库里的 phys_kin_x_t 就是
 * x = v0·t + a·t²/2，我等于把义原里的公式抄了一遍到代码里。**
 * 主人一句话点破：「规则公式还是放物理的概念义原里面」。
 *
 * 现在这里只声明「演化要哪几条关系、出口叫什么」，
 * 公式本体全部由 registerLaw 从义原读。
 * advance 只做建模该做的事：设符号、注册、解、写回、时间前进。
 */
const EVOLVE_LAWS = [
  // dx = v0·dt + a·dt²/2     ← phys_kin_x_t（义原原式，只取 x 这个出口）
  { law: 'phys_kin_x_t', out: 'x', map: { x: 'dx', t: 'dt', v0: 'v0', a: 'a' } },
  // v_avg = dx / dt          ← phys_avg_v_def
  { law: 'phys_avg_v_def', out: 'v_avg', map: { x: 'dx', t: 'dt', v_avg: 'v_avg' } },
  // v_avg = (v0 + v) / 2     ← phys_kin_avg_v（用它反解 v，不用 sqrt 那条，避免丢负号）
  { law: 'phys_kin_avg_v', out: 'v_avg', map: { v0: 'v0', v: 'v', v_avg: 'v_avg' } },
];
// 注意 map 里必须有 v_avg —— 它是中间量，但**中间量也会跨实体共用**。
// 漏了它，A 的 v_avg=2 会顶掉 B 的 v_avg=8，B 的 v 反解成 2×2−10=−6（不报错）。
// 规律：注册法则时，方程里出现的每个符号都要带前缀，输出和中间量一视同仁。

export function advance(w, dt, opts = {}) {
  const d = qty(dt, opts.unit || 's');
  const moved = [];

  for (const e of w.entities) {
    const p = e.id + '.';
    // ① 旧状态换符号：x → x0，v → v0
    for (const [k, v] of Object.entries(e.state)) w.given[p + k + '0'] = v;
    // 参数照原样
    for (const [k, v] of Object.entries(e.param)) w.given[p + k] = v;
    w.given[p + 'dt'] = d;

    // ② 演化法则：公式从义原读，这里只说「用哪几条」
    for (const R of EVOLVE_LAWS) {
      const rename = {};
      for (const [k, v] of Object.entries(R.map)) rename[k] = p + v;
      registerLaw(w, R.law, { rename, only: [R.out] });
    }

    // ③ 解
    const r = derive(w);

    // ④ 写回
    const nv = r.env[p + 'v'];
    const dx = r.env[p + 'dx'];
    if (nv != null) {
      const u = e.state.v && e.state.v.u;
      e.state.v = fromSI(nv, u);
      if (e.state.x != null && dx != null) {
        e.state.x = qty(e.state.x.si + dx, e.state.x.u);
      }
      moved.push({ id: e.id, v: e.state.v.v, x: e.state.x && e.state.x.v });
    }
  }

  w.t += d.si;
  w.history.push({ t: w.t, entities: w.entities.map(e => ({ id: e.id, state: { ...e.state } })) });
  return moved;
}

/** 推进到指定时刻（可以分多步）。 */
export function runTo(w, t, step = null, opts = {}) {
  const target = qty(t, opts.unit || 's').si;
  const dt = step != null ? qty(step, opts.unit || 's').si : (target - w.t);
  const log = [];
  let guard = 0;
  while (w.t < target - 1e-12 && guard++ < 10000) {
    const use = Math.min(dt, target - w.t);
    log.push({ t0: w.t, dt: use, moved: advance(w, use, opts) });
  }
  return log;
}

