/**
 * bio/model.mjs —— 模型描述层：parm / var / curve / def 四件套
 *
 * 照着 HumMod 的 .DES 结构做的。它长这样：
 *
 *   <parm><name>Stiff</name><val>4.6</val></parm>          参数，外部给定，有值
 *   <var><name>R</name></var>                               变量，由方程算出，不写死
 *   <curve><point><x>2.2</x><y>12e5</y><slope>0</slope>     离散点表，教材只给表不给公式时用
 *   <def><name>RT</name><val>EXP(Stiff*L)-1</val></def>     方程
 *
 * 文件头还写数据出处：「P-V data is in Guyton, p.150, taken from Starling.」
 *
 * ── 为什么值得照抄 ──
 *
 * parm 和 def 分开，就不会出现「把结论写进参数」这种错。
 * 我原来在 body.mjs 里写：壁厚: { v: '厚', cmp: 3 }
 * cmp=3 不是我量到的，是我预设的「厚」对应的档位——比较结论被我藏进数字里，
 * 后面 diffProp 相减得出 2，看着像推理，其实差值是我自己塞进去的。
 *
 * 在这个结构里它无处安放：
 *   参数必须有 val 和 unit，还得有 src（或者明说 assumed）
 *   变量必须在 def 里有方程
 *   方程只能引用已声明的 parm / var / curve
 * 塞不进去，就写不出来。defineModel 会直接报错，不给糊弄的机会。
 *
 * ── curve 是干什么的 ──
 *
 * 教材最常干的事是「给一张表，不给公式」。比如肾那张成分表：
 *   血浆 / 肾小囊 / 尿液 三个采样点上，每种物质的浓度。
 *
 * 那不是「尿素浓缩 60 倍」这一句结论，那是三个点。
 * 存成 curve（离散点 + 插值），模型就能回答没被问过的问题：
 * 「如果原尿变成 200 升，尿素浓度会是多少」—— 原来的写法答不了。
 *
 * 当然，教材只给三个点，插值出来的是直线，不是真实曲线。这一点要标出来，
 * 不能假装三点能定出一条曲线。
 */

/* ═══════════ 表达式求值 ═══════════ */

const FUNCS = {
  SQRT: Math.sqrt,
  EXP: Math.exp,
  LN: Math.log,
  LOG: Math.log10,
  ABS: Math.abs,
  MIN: Math.min,
  MAX: Math.max,
  POW: Math.pow,
  ROUND: Math.round,
  FLOOR: Math.floor,
  CEIL: Math.ceil,
  PI: () => Math.PI,   // 数学常数，不是教材数据；写成函数是为了让表达式能显式引用
};

const RESERVED = new Set([...Object.keys(FUNCS), 'Math', 'undefined', 'null', 'true', 'false']);

/** 从表达式里抽出引用的标识符（先把数字字面量抹掉，免得把 12e5 的 e5 当变量名） */
export function identifiers(expr) {
  const s = String(expr).replace(/\d+(\.\d+)?([eE][+-]?\d+)?/g, ' ');
  const re = /[A-Za-z_\u4e00-\u9fa5][A-Za-z0-9_\u4e00-\u9fa5]*/g;
  const out = new Set();
  let m;
  while ((m = re.exec(s))) {
    if (RESERVED.has(m[0])) continue;
    out.add(m[0]);
  }
  return [...out];
}

function evalExpr(expr, env) {
  const enames = Object.keys(env);
  const clash = enames.filter(n => FUNCS[n]);
  if (clash.length) throw new Error(`参数名跟内置函数重名：${clash.join('、')}`);
  const fnames = Object.keys(FUNCS);
  let fn;
  try {
    fn = new Function(...fnames, ...enames, `"use strict"; return (${expr});`);
  } catch (e) {
    throw new Error(`方程「${expr}」语法不合法：${e.message}`);
  }
  return fn(...fnames.map(n => FUNCS[n]), ...enames.map(n => env[n]));
}

/* ═══════════ 曲线 ═══════════ */

/**
 * 离散点插值。
 * interp: 'linear'（默认）| 'step'（阶梯，用于「某个阈值以下不变」的情况）
 */
export function interpCurve(c, x) {
  const pts = [...c.points].sort((a, b) => a.x - b.x);
  if (!pts.length) return null;
  if (x <= pts[0].x) return pts[0].y;
  if (x >= pts[pts.length - 1].x) return pts[pts.length - 1].y;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    if (x >= a.x && x <= b.x) {
      if (c.interp === 'step') return a.y;
      const t = (x - a.x) / (b.x - a.x);
      return a.y + t * (b.y - a.y);
    }
  }
  return null;
}

/* ═══════════ 建模 ═══════════ */

/**
 * 定义一个模型。会做严格校验，不合格直接抛错：
 *   ① 每个参数必须有数值 val、有单位、有出处（src 或明说 assumed）
 *   ② 每个变量必须在 def 里有方程
 *   ③ 方程只能引用已声明的 parm / var / curve
 *
 * 这三条就是为了堵住「拍一个档位当参数」和「把结论写成变量」。
 */
export function defineModel(spec) {
  const parm = spec.parm || {};
  const curve = spec.curve || {};
  const def = spec.def || {};
  const vars = spec.var || Object.keys(def);
  const errs = [];

  for (const [k, p] of Object.entries(parm)) {
    if (typeof p.val !== 'number') errs.push(`参数「${k}」没有数值 val`);
    if (!p.src && !p.assumed) errs.push(`参数「${k}」没标出处 src，也没标 assumed`);
    if (!p.unit && !p.dimensionless) errs.push(`参数「${k}」没单位（无单位的请标 dimensionless: true）`);
  }
  for (const v of vars) {
    if (!(v in def)) errs.push(`变量「${v}」声明了但 def 里没有方程`);
  }
  const known = new Set([...Object.keys(parm), ...Object.keys(curve), ...Object.keys(def)]);
  for (const [k, expr] of Object.entries(def)) {
    for (const id of identifiers(expr)) {
      if (!known.has(id)) errs.push(`方程「${k}」引用了没声明的「${id}」`);
    }
  }
  for (const [k, c] of Object.entries(curve)) {
    if (!Array.isArray(c.points) || !c.points.length) errs.push(`曲线「${k}」没有 points`);
    if (!c.src && !c.assumed) errs.push(`曲线「${k}」没标出处 src`);
    if (c.points.length < 3) {
      // 不是错误，但要记下来——两点只能定直线
      (c._warn || (c._warn = [])).push(`只有 ${c.points.length} 个采样点，插值出来是直线，不是真实趋势`);
    }
  }

  if (errs.length) {
    throw new Error(`模型 ${spec.id} 不合法：\n  - ${errs.join('\n  - ')}`);
  }
  return { ...spec, var: vars, def, parm, curve };
}

/**
 * 求解。按依赖关系拓扑排序，参数先入环境，方程按序求值。
 *
 * overrides 可以临时改参数值——这是「能算」的证明：
 * 改一个输入，看输出怎么变。教材那道讨论题问「如果……会怎样」，靠这个答。
 */
export function solve(m, overrides = {}) {
  const env = {};
  const trace = [];
  const missing = [];

  for (const [k, p] of Object.entries(m.parm)) {
    const over = k in overrides;
    const v = over ? overrides[k] : p.val;
    env[k] = v;
    trace.push({
      name: k, kind: 'parm', value: v, unit: p.unit || '',
      src: p.src || (p.assumed ? '（假设，非教材数据）' : ''),
      overridden: over,
    });
  }
  for (const [k, c] of Object.entries(m.curve)) {
    env[k] = x => interpCurve(c, x);
  }

  const pending = new Set(Object.keys(m.def));
  let guard = 0;
  while (pending.size && guard++ < 500) {
    let progressed = false;
    for (const k of [...pending]) {
      const need = identifiers(m.def[k]).filter(n => !(n in env) && pending.has(n));
      if (need.length) continue;
      env[k] = evalExpr(m.def[k], env);
      trace.push({ name: k, kind: 'def', value: env[k], expr: m.def[k] });
      pending.delete(k);
      progressed = true;
    }
    if (!progressed) break;
  }
  for (const k of pending) missing.push(k);

  const results = {};
  for (const k of (m.out || Object.keys(m.def))) {
    if (k in env) results[k] = env[k];
  }
  return { model: m.id, env, trace, results, missing, gap: m.gap, overrides };
}

/* ═══════════ 输出 ═══════════ */

function fmt(v) {
  if (typeof v !== 'number') return String(v);
  if (!Number.isFinite(v)) return String(v);
  if (Number.isInteger(v)) return String(v);
  if (Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0)) return v.toExponential(3);
  return String(Math.round(v * 1e4) / 1e4);
}

/** 把一次求解排成人能读的形式 */
export function render(r) {
  const lines = [];
  lines.push(`【${r.model}】`);
  lines.push('  ── 参数（外部给定） ──');
  for (const t of r.trace.filter(x => x.kind === 'parm')) {
    lines.push(`    ${t.name} = ${fmt(t.value)}${t.unit ? ' ' + t.unit : ''}`
      + `${t.overridden ? '  ← 本次改写' : ''}  [${t.src}]`);
  }
  if (Object.keys(r.env).length) {
    lines.push('  ── 方程（算出来的） ──');
    for (const t of r.trace.filter(x => x.kind === 'def')) {
      lines.push(`    ${t.name} = ${t.expr} = ${fmt(t.value)}`);
    }
  }
  if (r.missing.length) lines.push(`  ⚠ 没算出来：${r.missing.join('、')}（依赖不满足）`);
  if (r.gap) {
    const gs = Array.isArray(r.gap) ? r.gap : [r.gap];
    lines.push('  ⚠ 缺口：');
    for (const g of gs) lines.push(`     · ${g}`);
  }
  return lines.join('\n');
}

/**
 * 自审：这套结构里有没有藏假东西。
 *
 * issues  = 真毛病（假设值冒充教材数据之类），要修
 * warnings = 已知局限（比如只有两个采样点），要报但不改
 *
 * 两者分开，是因为「教材只给了两个点」不是我的错，是数据本身的边界；
 * 而「把假设值写成教材数据」是我的错。混在一起就没法判断该修什么。
 */
export function audit(m) {
  const issues = [];
  const warnings = [];

  for (const [k, p] of Object.entries(m.parm)) {
    if (p.assumed) warnings.push(`参数「${k}」是假设值，不是教材数据${p.src ? '（' + p.src + '）' : ''}——引用时要说明`);
  }
  for (const [k, c] of Object.entries(m.curve)) {
    for (const w of (c._warn || [])) warnings.push(`曲线「${k}」：${w}`);
  }

  /* 只有显式声明了 out 才检查「算了没人用」；没声明就视为所有方程都是输出 */
  if (Array.isArray(m.out)) {
    const refd = identifiers(Object.values(m.def).join(' '));
    const unused = m.var.filter(v => !refd.includes(v) && !m.out.includes(v));
    if (unused.length) issues.push(`变量「${unused.join('、')}」算了但没人用也没输出`);
  }

  return {
    model: m.id,
    parmCount: Object.keys(m.parm).length,
    varCount: m.var.length,
    curveCount: Object.keys(m.curve).length,
    issues,
    warnings,
  };
}
