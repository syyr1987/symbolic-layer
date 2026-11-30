/**
 * 建模层 —— 场景 → 量 → 方程 → 解
 *
 * 为什么要有这一层（而不是继续在 world_phys 上加）
 * ────────────────────────────────────────────────
 * 上一版 world_phys.js 存的是「出口」：`calc: { dE: 'E_m - E_n' }`。
 * 那是「怎么算 dE」，不是「E_m、E_n、dE 满足这个关系」。差别是致命的：
 *
 *   给了 dE = 1.8889 和 E_n = −3.4，问 E_m 是多少？
 *   有「关系」的话：E_m − E_n = dE ⇒ E_m = dE + E_n = −1.5111
 *   只有「出口」的话：没有 `E_m = ...` 这个出口，解不出来 ——
 *     更糟的是它不报错，而是顺手算了能算的另一个出口（freq），
 *     返回一个数量级完全不同的数。错得无声无息。
 *
 * 建模的核心是**方程**，不是**计算**：
 *   计算是单向的（给了输入算输出），方程是双向的（知道任意几个就能解剩下的）
 *   计算要人穷举每种组合，方程只要消元
 *
 * 三层结构
 * ────────
 *   量    数值 + 单位。单位自动换算到 SI，量纲不一致直接报错。
 *         上一版靠人写 `{ref:'@dE31', scale:EV}` —— 忘一次就差 1e19 倍，
 *         而且引擎不提示。单位必须长在量上，不能长在调用处。
 *
 *   方程  存关系 `E_m − E_n = dE`，不存出口。
 *         任意变量都能解：移项、开方、取对数，按 AST 结构逆推。
 *         一个方程顶原来好几个手写出口，而且不会漏。
 *
 *   实体  世界里的东西。一个物块有 m、v、p，它们是**同一个物块**的属性。
 *         上一版只有散落的实例（m=2、v=3、p=6 三个互不相干的记录），
 *         改一个另两个不跟着变 —— 因为「这是同一个物块」这件事没地方存。
 *
 * 和物理的关系
 * ────────────
 * 这一层不认识物理。它只认量、方程、实体。
 * 123 条物理法则是「往这里注册方程」的插件 —— 域在上，核心在下。
 * 上一版把物理法则当核心（world_phys 直接调 calcPhys），顺序反了。
 */

import { parseExpr } from './phys_dim.js';

/* ══════════════════════════════════════════════════════════
 * 一、单位与量
 * ══════════════════════════════════════════════════════════ */

/**
 * 单位表：单位 → { dim: 量类, s: 换算到 SI 基本单位的系数 }
 *
 * 用「量类」而不是 SI 七维指数向量，理由：
 *   七维向量能推出 J = kg·m²/s²，但也要求每个单位都标全七维。
 *   高中物理真正要判的是「这两个能不能相加」—— 量类就够了，
 *   而且错了能一眼看出是哪个单位标错了。
 *
 * 量类不写全（只写高频的），缺的单位用 `dim: '?'` 兜底：
 * 未知量类不参与校验，但也不阻止计算 —— 宁可漏检，不可误拦。
 */
const UNITS = {
  // 长度
  m: { dim: 'length', s: 1 }, cm: { dim: 'length', s: 0.01 }, mm: { dim: 'length', s: 0.001 },
  km: { dim: 'length', s: 1000 }, nm: { dim: 'length', s: 1e-9 }, 'μm': { dim: 'length', s: 1e-6 },
  // 时间
  s: { dim: 'time', s: 1 }, ms: { dim: 'time', s: 1e-3 }, min: { dim: 'time', s: 60 },
  h: { dim: 'time', s: 3600 }, '小时': { dim: 'time', s: 3600 }, '分钟': { dim: 'time', s: 60 },
  '秒': { dim: 'time', s: 1 }, d: { dim: 'time', s: 86400 }, '天': { dim: 'time', s: 86400 },
  '年': { dim: 'time', s: 31536000 },
  // 质量
  kg: { dim: 'mass', s: 1 }, g: { dim: 'mass', s: 1e-3 }, mg: { dim: 'mass', s: 1e-6 },
  u: { dim: 'mass', s: 1.66053906660e-27 },
  // 能量
  J: { dim: 'energy', s: 1 }, kJ: { dim: 'energy', s: 1000 }, eV: { dim: 'energy', s: 1.602176634e-19 },
  keV: { dim: 'energy', s: 1.602176634e-16 }, MeV: { dim: 'energy', s: 1.602176634e-13 },
  // 频率 / 波长
  Hz: { dim: 'frequency', s: 1 }, kHz: { dim: 'frequency', s: 1e3 }, MHz: { dim: 'frequency', s: 1e6 },
  // 力 / 压强
  N: { dim: 'force', s: 1 }, kN: { dim: 'force', s: 1000 },
  Pa: { dim: 'pressure', s: 1 }, kPa: { dim: 'pressure', s: 1000 }, MPa: { dim: 'pressure', s: 1e6 },
  atm: { dim: 'pressure', s: 101325 }, cmHg: { dim: 'pressure', s: 1333.22 },
  // 电
  C: { dim: 'charge', s: 1 }, V: { dim: 'voltage', s: 1 }, A: { dim: 'current', s: 1 },
  'Ω': { dim: 'resistance', s: 1 }, 'kΩ': { dim: 'resistance', s: 1000 },
  W: { dim: 'power', s: 1 }, kW: { dim: 'power', s: 1000 },
  F: { dim: 'capacitance', s: 1 }, 'μF': { dim: 'capacitance', s: 1e-6 },
  T: { dim: 'magfield', s: 1 }, Wb: { dim: 'flux', s: 1 }, H: { dim: 'inductance', s: 1 },
  // 热
  K: { dim: 'temperature', s: 1 }, '℃': { dim: 'temperature_c', s: 1 },
  // 速度 / 加速度
  'm/s': { dim: 'speed', s: 1 }, 'km/h': { dim: 'speed', s: 1 / 3.6 },
  'm/s²': { dim: 'accel', s: 1 },
  // 其它
  mol: { dim: 'amount', s: 1 }, rad: { dim: '?', s: 1 }, '°': { dim: '?', s: Math.PI / 180 },
  'J·s': { dim: 'action', s: 1 }, 'J/(kg·K)': { dim: '?', s: 1 },
};

/** 单位的换算系数。不认识的单位按 1 处理（不阻止计算）。 */
export function unitScale(u) {
  const meta = u ? UNITS[u] : null;
  return meta ? meta.s : 1;
}

/** 造一个量。单位不认识就当无量纲（不阻止计算，只不做校验）。 */
export function qty(value, unit = null) {
  const u = unit || null;
  const meta = u ? UNITS[u] : null;
  return {
    v: Number(value),
    u,
    dim: meta ? meta.dim : (u ? '?' : 'scalar'),
    // SI 值：所有计算都在 SI 里做，只有进出口换单位
    si: meta ? Number(value) * meta.s : Number(value),
  };
}

/** 把 SI 值换回某个单位。 */
export function fromSI(si, unit) {
  const meta = unit ? UNITS[unit] : null;
  return qty(meta ? si / meta.s : si, unit);
}

export function dimOf(x) {
  return typeof x === 'object' && x && x.dim ? x.dim : 'scalar';
}

/**
 * 量纲校验：两个量能不能相加。
 *
 * 判据是量类相同。'?' 和 'scalar' 不参与校验 ——
 *   未知量类硬拦会误杀（某个单位没登记，整道题算不了），
 *   硬放又会漏检。折中：不拦，但也不当成「已校验」。
 */
export function canAdd(a, b) {
  const da = dimOf(a), db = dimOf(b);
  if (da === '?' || db === '?' || da === 'scalar' || db === 'scalar') return { ok: true, checked: false };
  return { ok: da === db, checked: true, why: `量类不同：${da} ≠ ${db}` };
}

/* ══════════════════════════════════════════════════════════
 * 二、表达式求值
 * ══════════════════════════════════════════════════════════ */

const FN = {
  ln: Math.log, log: Math.log10, lg: Math.log10, exp: Math.exp,
  sqrt: Math.sqrt, sin: Math.sin, cos: Math.cos, tan: Math.tan,
  abs: Math.abs, asin: Math.asin, acos: Math.acos, atan: Math.atan,
};

/** 在环境里算一个 AST。env 的值是数（不是量）—— 量的换算在外面做完。 */
export function evalAst(n, env) {
  if (!n) return NaN;
  switch (n.k) {
    case 'num': return parseFloat(n.v);
    case 'sym': {
      if (n.v in env) return env[n.v];
      throw new Error(`「${n.v}」没有值`);
    }
    case 'neg': return -evalAst(n.a, env);
    case '+': return evalAst(n.a, env) + evalAst(n.b, env);
    case '-': return evalAst(n.a, env) - evalAst(n.b, env);
    case '*': return evalAst(n.a, env) * evalAst(n.b, env);
    case '/': return evalAst(n.a, env) / evalAst(n.b, env);
    case '^': return Math.pow(evalAst(n.a, env), evalAst(n.b, env));
    case 'fn': {
      const f = FN[n.name];
      if (!f) throw new Error(`不认识函数「${n.name}」`);
      return f(...n.args.map(a => evalAst(a, env)));
    }
    default: return NaN;
  }
}

/** AST 里出现哪些符号。 */
export function symbolsOf(n, out = new Set()) {
  if (!n) return out;
  if (n.k === 'sym') out.add(n.v);
  else if (n.k === 'fn') n.args.forEach(a => symbolsOf(a, out));
  else { if (n.a) symbolsOf(n.a, out); if (n.b) symbolsOf(n.b, out); }
  return out;
}

const contains = (n, s) => symbolsOf(n).has(s);

/** AST → 字符串（调试和报错用）。 */
export function astToStr(n) {
  if (!n) return '?';
  if (n.k === 'num') return n.v;
  if (n.k === 'sym') return n.v;
  if (n.k === 'neg') return `(-${astToStr(n.a)})`;
  if (n.k === 'fn') return `${n.name}(${n.args.map(astToStr).join(',')})`;
  const op = n.k === '^' ? '^' : n.k;
  return `(${astToStr(n.a)} ${op} ${astToStr(n.b)})`;
}

/* ══════════════════════════════════════════════════════════
 * 三、解方程 —— 这一层真正的核心
 * ══════════════════════════════════════════════════════════ */

/**
 * 把 `node = rhs` 解成 `target = ...`。
 *
 * 思路：从外层往里剥。每剥一层，用逆运算把 rhs 换掉：
 *   a + b = rhs，求 a  →  a = rhs − b
 *   a − b = rhs，求 a  →  a = rhs + b
 *   a · b = rhs，求 a  →  a = rhs / b
 *   a / b = rhs，求 a  →  a = rhs · b
 *   a ^ b = rhs，求 a  →  a = rhs^(1/b)
 *   a ^ b = rhs，求 b  →  b = ln(rhs) / ln(a)
 *
 * 前提是 target 在 node 里只出现一次，且在同一分支上。
 * 出现两次（比如 `x² + x = 5`）就解不了 —— 返回 null，让人用数值法。
 * 这个限制要说清：**符号解只做「target 唯一出现」的情形，其余交给数值**。
 *
 * 为什么不全用数值法：数值法给的是近似值，而物理题要的是「2.55 eV」这种精确关系。
 * 符号解能保持精确（−13.6/9 就是 −13.6/9，不是 −1.51111111）。
 * 数值法留作兜底，不是主力。
 */
export function isolate(node, target, rhs) {
  if (!node) return null;

  // 已经到了：target 单独一个符号
  if (node.k === 'sym' && node.v === target) return rhs;

  // 不含 target，这一支不用剥
  if (!contains(node, target)) return null;

  const L = contains(node.a, target), R = node.b ? contains(node.b, target) : false;

  // target 同时在两边 —— 解不了（如 x² + x = 5）
  if (L && R) return null;

  switch (node.k) {
    case 'neg':
      return isolate(node.a, target, { k: 'neg', a: rhs });

    case '+':
      if (L) return isolate(node.a, target, { k: '-', a: rhs, b: node.b });
      return isolate(node.b, target, { k: '-', a: rhs, b: node.a });

    case '-':
      if (L) return isolate(node.a, target, { k: '+', a: rhs, b: node.b });
      // a − target = rhs  ⇒  target = a − rhs
      return isolate(node.b, target, { k: '-', a: node.a, b: rhs });

    case '*':
      if (L) return isolate(node.a, target, { k: '/', a: rhs, b: node.b });
      return isolate(node.b, target, { k: '/', a: rhs, b: node.a });

    case '/':
      if (L) return isolate(node.a, target, { k: '*', a: rhs, b: node.b });
      // a / target = rhs  ⇒  target = a / rhs
      return isolate(node.b, target, { k: '/', a: node.a, b: rhs });

    case '^':
      if (L) {
        // target^b = rhs  ⇒  target = rhs^(1/b)
        return isolate(node.a, target, {
          k: '^', a: rhs, b: { k: '/', a: { k: 'num', v: '1' }, b: node.b },
        });
      }
      // a^target = rhs  ⇒  target = ln(rhs)/ln(a)
      return isolate(node.b, target, {
        k: '/',
        a: { k: 'fn', name: 'ln', args: [rhs] },
        b: { k: 'fn', name: 'ln', args: [node.a] },
      });

    case 'fn': {
      // f(target) = rhs ⇒ target = f⁻¹(rhs)
      const INV = {
        ln: (x) => ({ k: 'fn', name: 'exp', args: [x] }),
        log: (x) => ({ k: '^', a: { k: 'num', v: '10' }, b: x }),
        lg: (x) => ({ k: '^', a: { k: 'num', v: '10' }, b: x }),
        exp: (x) => ({ k: 'fn', name: 'ln', args: [x] }),
        sqrt: (x) => ({ k: '^', a: x, b: { k: 'num', v: '2' } }),
        sin: (x) => ({ k: 'fn', name: 'asin', args: [x] }),
        cos: (x) => ({ k: 'fn', name: 'acos', args: [x] }),
        tan: (x) => ({ k: 'fn', name: 'atan', args: [x] }),
      };
      const inv = INV[node.name];
      if (!inv) return null;
      if (node.args.length !== 1) return null;
      return isolate(node.args[0], target, inv(rhs));
    }

    default:
      return null;
  }
}

/* ══════════════════════════════════════════════════════════
 * 四、方程
 * ══════════════════════════════════════════════════════════ */

/**
 * 一条方程：`lhs = rhs`。
 * 存关系，不存出口 —— 这是和上一版最根本的差别。
 */
export function equation(lhsStr, rhsStr = null, opts = {}) {
  let lhs, rhs;
  if (rhsStr == null) {
    // 支持 'a = b' 一次写完
    const s = String(lhsStr);
    const i = s.indexOf('=');
    if (i < 0) throw new Error(`方程要写成「左 = 右」：「${s}」`);
    lhs = parseExpr(s.slice(0, i));
    rhs = parseExpr(s.slice(i + 1));
  } else {
    lhs = parseExpr(String(lhsStr));
    rhs = parseExpr(String(rhsStr));
  }
  return {
    lhs, rhs,
    vars: [...new Set([...symbolsOf(lhs), ...symbolsOf(rhs)])],
    text: `${astToStr(lhs)} = ${astToStr(rhs)}`,
    ...opts,
  };
}

/** 用这条方程解 target。返回 {ok, ast, need} 或 {ok:false, why}。 */
export function solveEq(eq, target) {
  if (!eq.vars.includes(target)) return { ok: false, why: `方程里没有「${target}」` };
  const r = isolate(eq.lhs, target, eq.rhs) || isolate(eq.rhs, target, eq.lhs);
  if (!r) {
    return {
      ok: false,
      why: `「${target}」在方程里出现不止一次（或结构解不了）：${eq.text}`,
    };
  }
  const need = [...symbolsOf(r)].filter(s => s !== target);
  return { ok: true, ast: r, need, text: `${target} = ${astToStr(r)}` };
}

/* ══════════════════════════════════════════════════════════
 * 五、实体
 * ══════════════════════════════════════════════════════════ */

/**
 * 实体：世界里的东西。
 *
 * 上一版只有「实例」（一次计算的记录），没有「东西」。
 * 物块的 m=2、v=3、p=6 是三条互不相干的记录 ——
 * 改 v 不会让 p 跟着变，因为「这三个属于同一个物块」没地方存。
 *
 * 实体就是那个地方：`{ id, kind, props: { m: qty(2,'kg'), v: qty(3,'m/s') } }`。
 * 属性是量（带单位），不是裸数。
 */
export function entity(id, kind = null, props = {}) {
  return { id, kind, props: { ...props }, };
}

/** 给实体加/改一个属性。返回改了哪些 —— 改一个属性可能要连带重算别的。 */
export function setProp(world, eid, name, q) {
  const e = world.entities.find(x => x.id === eid);
  if (!e) throw new Error(`世界里没有实体「${eid}」`);
  e.props[name] = q;
  // 属性名要能当符号用：实体 id 作前缀，避免两个物块的 m 撞车
  world.given[`${eid}.${name}`] = q;
  return { entity: e, name };
}

/* ══════════════════════════════════════════════════════════
 * 六、世界与求解
 * ══════════════════════════════════════════════════════════ */

export function modelWorld(name = 'model', opts = {}) {
  return {
    name,
    const: { ...(opts.const || {}) },  // 常量（带量）
    given: { ...(opts.given || {}) },  // 已知量（带量）
    entities: [],
    eqs: [],
    log: [],
  };
}

export function addEq(w, lhsStr, rhsStr, opts) {
  const eq = rhsStr && typeof rhsStr === 'object' && !Array.isArray(rhsStr) && rhsStr.k
    ? equation(lhsStr, null, opts)   // 已经解析过的 AST 走不到这
    : equation(lhsStr, rhsStr, opts);
  w.eqs.push(eq);
  return eq;
}

export function addGiven(w, name, value, unit = null) {
  // 接受两种写法：addGiven(w,'m',2,'kg') 或 addGiven(w,'m',qty(2,'kg'))。
  // 之前只认第一种，传 qty 对象会变成 Number(对象)=NaN —— 不报错，
  // 后面每个量都是 NaN，derive 一路算不出东西。同一个库里两种写法就该都能用。
  const isQty = value && typeof value === 'object' && 'si' in value && 'dim' in value;
  w.given[name] = isQty ? value : qty(value, unit);
  return w.given[name];
}

/**
 * 解一个量：反复扫所有方程，能解一个就解一个，直到 target 出来或没有进展。
 *
 * 这就是「消元」而不是「穷举」：
 *   每一步都是「这条方程现在能解哪个未知量」，不是「这条法则 × 这种取值组合」。
 *   方程数固定，未知量每次少一个 —— 线性推进，不爆炸。
 *
 * 单位在这里处理：所有量先换 SI，解完按 target 要求的单位换回来。
 */
export function solve(w, target, opts = {}) {
  const unit = opts.unit || null;
  // 已知量换 SI
  const env = {};
  const dims = {};
  for (const [k, q] of Object.entries(w.given)) { env[k] = q.si; dims[k] = q.dim; }
  for (const [k, q] of Object.entries(w.const)) { env[k] = q.si; dims[k] = q.dim; }

  const steps = [];
  let progress = true, round = 0;
  while (progress && round < 200) {
    progress = false; round++;
    if (target in env) break;
    for (const eq of w.eqs) {
      const unknown = eq.vars.filter(v => !(v in env));
      if (unknown.length !== 1) continue;      // 还剩不止一个未知量，这条方程解不动
      const u = unknown[0];
      const r = solveEq(eq, u);
      if (!r.ok) continue;
      try {
        env[u] = evalAst(r.ast, env);
      } catch { continue; }
      dims[u] = dims[u] || '?';
      steps.push({ eq: eq.text, solved: u, value: env[u], via: r.text });
      progress = true;
      if (u === target) break;
    }
  }

  if (!(target in env)) {
    return {
      ok: false,
      why: `解不出「${target}」：扫了 ${round} 轮、${w.eqs.length} 条方程，还差 ${w.eqs
        .flatMap(e => e.vars).filter(v => !(v in env)).filter((v, i, a) => a.indexOf(v) === i).join('、')}`,
      steps,
    };
  }
  return {
    ok: true,
    value: fromSI(env[target], unit),
    steps,
    rounds: round,
  };
}

/** 一次解一批量，共用同一个环境（同一道题的多问）。 */
export function solveAll(w, targets) {
  return targets.map(t => ({ target: typeof t === 'string' ? t : t.name, ...solve(w, typeof t === 'string' ? t : t.name, typeof t === 'string' ? {} : t) }));
}

/* ══════════════════════════════════════════════════════════
 * 七、模拟世界 —— 时间与状态
 * ══════════════════════════════════════════════════════════ */

/**
 * 建模层原来只有「解一次」：给已知量，解出所有量，结束。
 * 那是**计算**，不是**世界** —— 世界要能「过一段时间」。
 *
 * 加了时间之后，最关键的一条区分是 **状态 vs 参数**：
 *
 *   参数（m、a、k）不随时间变，符号固定，一直待在 given 里。
 *   状态（x、v）随时间变，每一步都是新值 —— 所以旧值必须换符号（v → v0），
 *   新值才叫 v。不然方程层看到 given 里已经有 v，就当它已知，直接跳过，
 *   推进完了 v 还是原来那个数 —— 不报错，世界原地不动。
 *
 * 这个坑原型阶段就踩了一次：给了 ball.v=3 又想让方程解出新的 ball.v，
 * derive 判定「v 已知」，于是 dx 用旧速度算，得 6 而不是 10。
 * **状态量的旧值必须显式换名，这是「世界会变」的硬前提。**
 */
export function simWorld(name = 'sim', opts = {}) {
  const w = modelWorld(name, opts);
  w.t = 0;          // 世界当前时间（秒）
  w.history = [];   // 每步的快照，用来回看「什么时候变成了什么」
  return w;
}

/**
 * 造一个有状态的实体。
 *   state: 随时间变的量（x、v）
 *   param: 不随时间变的量（m、a、k、F）
 */
export function simEntity(w, id, { state = {}, param = {} } = {}) {
  const e = { id, state: { ...state }, param: { ...param } };
  w.entities.push(e);
  return e;
}

/** 读一个实体的当前状态（按指定单位）。 */
export function readState(w, id, name, unit = null) {
  const e = w.entities.find(x => x.id === id);
  if (!e || !(name in e.state)) return null;
  const q = e.state[name];
  return unit ? fromSI(q.si, unit) : q;
}

/** 回看：世界在某一时刻的状态。 */
export function atTime(w, t) {
  return w.history.filter(h => h.t <= t + 1e-12).pop() || null;
}

/* ══════════════════════════════════════════════════════════
 * 七、推演 —— 把所有能解的量都解出来
 * ══════════════════════════════════════════════════════════ */

/**
 * 把所有能解的量都解出来（不只一个 target）。
 *
 * 和 solve 的差别：solve 盯着一个 target，derive 扫全部。
 * 扫法一样 —— 每轮找「只剩一个未知量」的方程，解一个是一个，直到没有进展。
 * 方程数固定、未知量每次少一个，线性推进，不爆炸。
 *
 * unitHint：出口的单位。只在「公式里带量纲字面量」时需要 ——
 *   `E_n = -13.6/n^2` 里的 13.6 是 eV 制的，裸结果要按 eV 转 SI；
 *   `dE = E_m - E_n` 公式里没有字面量，变量本来就在 SI 里，直接算就对。
 * 这个字段是通用的（任何域都可能有「公式自带单位制」的情况），所以留在建模层。
 */
export function derive(w) {
  const env = {}, dims = {}, from = {};
  for (const [k, q] of Object.entries(w.given)) { env[k] = q.si; dims[k] = q.dim; from[k] = 'given'; }
  for (const [k, q] of Object.entries(w.const)) { env[k] = q.si; dims[k] = q.dim; from[k] = 'const'; }

  const steps = [];
  let progress = true, round = 0;
  while (progress && round < 300) {
    progress = false; round++;
    for (const eq of w.eqs) {
      const unknown = eq.vars.filter(v => !(v in env));
      if (unknown.length !== 1) continue;      // 还剩不止一个未知量，这条方程解不动
      const u = unknown[0];
      const r = solveEq(eq, u);
      if (!r.ok) continue;
      let raw;
      try { raw = evalAst(r.ast, env); } catch { continue; }
      if (!Number.isFinite(raw)) continue;
      // 出口单位：公式里带量纲常数时，裸值要按该单位转 SI
      const hint = w.unitHint && w.unitHint[u];
      env[u] = hint ? raw * unitScale(hint) : raw;
      dims[u] = dims[u] || '?';
      from[u] = eq.raw || eq.text;
      steps.push({ solved: u, raw, si: env[u], unit: hint || null, via: r.text, eq: eq.text });
      progress = true;
    }
  }

  const missing = [...new Set(w.eqs.flatMap(e => e.vars))].filter(v => !(v in env));
  return { ok: missing.length === 0, env, dims, from, steps, rounds: round, missing };
}

/* ══════════════════════════════════════════════════════════
 * 八、验证 —— 能自动的自动，不能自动的留接口
 * ══════════════════════════════════════════════════════════ */

/**
 * 验证这件事有两半：**判定的机制**和**判定要用的知识**。
 *
 * 「这个值在合理范围内吗」—— 机制能自动化，但「合理范围是多少」是知识，
 * 得有人填。硬猜一个范围比不判更坏：猜错了会把对的判错，而且没人再怀疑。
 *
 * 所以这一层的做法是：**机制全自动，知识留成声明式接口**。
 *   能算的（自由度、方程够不够）—— 直接算
 *   要人填的（合理范围、退化特例、简化假设）—— 填一行，自动验
 *   没填的 —— 明确列进 uncovered，不当成「验过了」
 *
 * 最后这条是重点：**没验的地方必须说出来。** 静默放过等于假装验过，
 * 和 R-M32「说不出话就闭嘴」是同一条规矩的两面 ——
 * 那边是「不知道就别编」，这边是「没验就别当验过」。
 */

/** 自由度：方程够不够解出所有未知量。这是必要条件，不是充分条件。 */
export function freedom(w) {
  const vars = new Set();
  for (const eq of w.eqs) for (const v of eq.vars) vars.add(v);
  const known = new Set([...Object.keys(w.given || {}), ...Object.keys(w.const || {})]);
  const unknown = [...vars].filter(v => !known.has(v));
  return {
    equations: w.eqs.length,
    unknown,
    enough: w.eqs.length >= unknown.length,
    short: Math.max(0, unknown.length - w.eqs.length),   // 还差几个方程
    surplus: Math.max(0, w.eqs.length - unknown.length),
    // 说清楚：enough 只保证「数够了」，不保证「能解」——
    // 方程线性相关时数够也解不出，那要靠 derive 实际跑一遍才知道。
    note: '数量够是必要条件，实际能不能解要看 derive',
  };
}

/** 声明一个量的合理范围。min/max 可以是数字，也可以是 qty（按 SI 比）。 */
export function addRange(w, sym, { min = null, max = null, why = '', src = null } = {}) {
  w.checks = w.checks || [];
  // src 记录「这个范围是从哪来的」—— 人临时填的，还是从库里查的。
  // 没有它，验证报告没法区分「我随手写的 15」和「文献里的 6~9」。
  w.checks.push({ kind: 'range', sym, min, max, why, src });
  return w.checks[w.checks.length - 1];
}

/**
 * 声明一条退化特例：通式在 when 条件下应该退化成 expect。
 * 例：general='v0*t + a*t*t/2', when={a:0}, expect='v0*t'
 * 判法：数值采样比对，不做符号化简 —— 采样能抓住绝大多数错误，
 * 而且不需要实现一套化简器。
 */
export function addLimit(w, { general, when = {}, expect, why = '', samples = 6 } = {}) {
  w.checks = w.checks || [];
  w.checks.push({ kind: 'limit', general, when, expect, why, samples });
  return w.checks[w.checks.length - 1];
}

/** 声明一条简化假设：表达式 > 0 视为成立。 */
export function addAssume(w, expr, why = '') {
  w.checks = w.checks || [];
  w.checks.push({ kind: 'assume', expr, why });
  return w.checks[w.checks.length - 1];
}

const SAMPLE_POOL = [0.5, 1, 1.5, 2, 3, 5, 7, 10, 0.1, 0.25];

function siOf(x) {
  if (x == null) return null;
  return typeof x === 'object' && 'si' in x ? x.si : Number(x);
}

function checkRange(c, res) {
  const name = `${c.sym} ∈ [${c.min ?? '−∞'}, ${c.max ?? '+∞'}]`;
  const v = res.env[c.sym];
  if (v == null) {
    return { kind: 'range', name, pass: null, why: c.why, src: c.src || null, detail: '这个量没解出来，判不了' };
  }
  const lo = siOf(c.min), hi = siOf(c.max);
  const pass = (lo == null || v >= lo) && (hi == null || v <= hi);
  return { kind: 'range', name, pass, value: v, why: c.why, src: c.src || null };
}

function checkLimit(c) {
  const name = `${c.general} 在 ${JSON.stringify(c.when)} 时退化为 ${c.expect}`;
  let g, e;
  try { g = parseExpr(c.general); e = parseExpr(c.expect); }
  catch (err) { return { kind: 'limit', name, pass: null, why: c.why, detail: `解析失败：${err.message}` }; }

  const fixed = new Set(Object.keys(c.when || {}));
  const syms = [...new Set([...symbolsOf(g), ...symbolsOf(e)])].filter(s => !fixed.has(s));
  let tested = 0;

  for (let i = 0; i < (c.samples || 6); i++) {
    const env = {};
    // 用固定池而不是随机 —— 可复现，出问题能重跑
    for (const s of syms) env[s] = SAMPLE_POOL[(i * 3 + syms.indexOf(s)) % SAMPLE_POOL.length];
    for (const [k, v] of Object.entries(c.when || {})) env[k] = siOf(v);

    let a, b;
    try { a = evalAst(g, env); b = evalAst(e, env); } catch { continue; }
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;   // 采样点落在定义域外，跳过
    tested++;
    if (Math.abs(a - b) > 1e-9 * Math.max(1, Math.abs(b))) {
      return { kind: 'limit', name, pass: false, why: c.why,
        detail: `${JSON.stringify(env)}：${a} ≠ ${b}` };
    }
  }
  if (tested === 0) {
    return { kind: 'limit', name, pass: null, why: c.why, detail: '采样点全落在定义域外，判不了' };
  }
  return { kind: 'limit', name, pass: true, why: c.why, detail: `${tested} 组采样一致` };
}

/**
 * 假设写成 `L > d` 最自然，但 parseExpr 只认 + - * / ^，
 * 遇到 > 直接抛错 —— 结果是每条假设都「判不了」，等于白填。
 * 所以在这里把比较式拆开，转成「左边减右边判正负」再交给 parseExpr。
 * **不能改 parseExpr 支持比较符** —— 它被量纲层和物理层共用，
 * 加比较符会让所有表达式解析都多一层歧义。
 */
function splitCompare(expr) {
  const m = String(expr).match(/^(.+?)\s*(>=|<=|==|!=|>|<)\s*(.+)$/);
  if (!m) return { test: expr, strict: true, op: null };
  const [, a, op, b] = m;
  const swap = op === '<' || op === '<=';
  const test = swap ? `(${b}) - (${a})` : `(${a}) - (${b})`;
  return { test, strict: op !== '>=' && op !== '<=', op };
}

function checkAssume(c, res) {
  let ast;
  const cmp = splitCompare(c.expr);
  try { ast = parseExpr(cmp.test); }
  catch (err) { return { kind: 'assume', name: c.expr, pass: null, why: c.why, detail: `解析失败：${err.message}` }; }

  const missing = [...symbolsOf(ast)].filter(s => !(s in res.env));
  if (missing.length) {
    return { kind: 'assume', name: c.expr, pass: null, why: c.why,
      detail: `缺 ${missing.join('、')}，判不了` };
  }
  const v = evalAst(ast, res.env);
  const pass = cmp.strict ? v > 0 : v >= 0;
  return { kind: 'assume', name: c.expr, pass, value: v, why: c.why };
}

/**
 * 跑一遍所有检查。
 * 三态：pass=true 通过 / pass=false 不通过 / pass=null 判不了。
 * **判不了不算通过** —— 它单独计数，因为「没验」和「验过了没问题」不是一回事。
 */
export function verify(w, r = null) {
  const res = r || derive(w);
  const checks = (w.checks || []).map(c => {
    if (c.kind === 'range') return checkRange(c, res);
    if (c.kind === 'limit') return checkLimit(c);
    if (c.kind === 'assume') return checkAssume(c, res);
    return { kind: c.kind, name: String(c.kind), pass: null, why: '不认识的检查类型' };
  });

  const passed = checks.filter(c => c.pass === true).length;
  const failed = checks.filter(c => c.pass === false).length;
  const unknown = checks.filter(c => c.pass === null).length;

  // 没验的：解出来的量里，既没有范围约束、也没出现在假设里的
  const ranged = new Set((w.checks || []).filter(c => c.kind === 'range').map(c => c.sym));
  const assumed = new Set();
  for (const c of (w.checks || []).filter(x => x.kind === 'assume')) {
    try { for (const s of symbolsOf(parseExpr(c.expr))) assumed.add(s); } catch {}
  }
  const uncovered = Object.keys(res.env).filter(s =>
    res.from[s] !== 'given' && res.from[s] !== 'const' && !ranged.has(s) && !assumed.has(s)
  );

  return {
    ok: failed === 0,
    passed, failed, unknown,
    checks, uncovered,
    // 一句话总结：能自动的自动了，没验的列出来了
    summary: failed > 0
      ? `${failed} 项不通过`
      : unknown > 0
        ? `${passed} 项通过，${unknown} 项判不了`
        : `${passed} 项全过`,
  };
}
