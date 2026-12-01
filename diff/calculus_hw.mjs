/**
 * calculus.js 的数值出口可微化
 *
 * 为什么只做 evalAt，不做 parse / simp / diff：
 *   后面三个的输入输出都是 AST（符号表达式），图里放不下符号；
 *   而且它们用精确分数，本来就没有「梯度」这个概念。
 *   整条 calculus 链路里只有一个真正的数值出口：给定 AST + env，返回一个数。
 *
 * 做法是「解释器可微化」的标准形态：
 *   图外把 AST 编译成扁平节点表（后序，子节点下标 < 父节点下标），
 *   图内按数组顺序单遍 DP，每个节点算全部 6 种可能再按 one-hot mask 选。
 *
 * 为什么值得做：现在的 evalAt 是递归，算一个点走一遍树。
 *   求根要扫 4000 段、拟合要算上千个点，每次都重走一遍。
 *   扁平化之后，一次遍历算完整个表达式，而且能批量喂 env 矩阵。
 */

import { parse } from '../calculus.js';

// ─────────────────────────── 图外：编译 ───────────────────────────

/** 节点类型编码。顺序固定，mask 表按这个顺序铺。 */
const T_N = 0, T_V = 1, T_ADD = 2, T_MUL = 3, T_POW = 4, T_FN = 5, T_F2 = 6;
const N_TYPE = 7;

/** 函数表：下标 → 实现。图内靠函数指针数组调用，不做名字查找。 */
const FNS = [
  Math.sin, Math.cos, Math.tan,
  Math.log, Math.log10, Math.log2, Math.log10, // ln / log / log2 / lg
  Math.sqrt, Math.exp,
  Math.asin, Math.acos, Math.atan, Math.abs,
  x => x * Math.PI / 180,   // rad
  x => x * 180 / Math.PI,   // deg
  () => 0,                  // fact：占位，真值由 factHW 单独算后按 mask 选
];
const FN_NAME = {
  sin: 0, cos: 1, tan: 2,
  ln: 3, log: 4, log2: 5, lg: 6,
  sqrt: 7, exp: 8,
  asin: 9, acos: 10, atan: 11, abs: 12,
  rad: 13, deg: 14,
  fact: 15,
};

/* 二元函数表。min/max 用 (a+b∓|a-b|)/2 —— 这条恒等式没有比较，两边同一条公式，
 *   正是图内要的形状。Math.min 也能算对，但它内部就是一条分支；
 *   在这个文件里「能不能算对」不是唯一标准，「跑的时间一不一样」也是。 */
const FNS2 = [
  (a, b) => (a + b - Math.abs(a - b)) / 2,   // min
  (a, b) => (a + b + Math.abs(a - b)) / 2,   // max
  (a, b) => Math.log(b) / Math.log(a),       // logb(底, 真数)
  (a, b) => Math.atan2(a, b),                // atan2(y, x)：两参都要，化简成 atan(y/x) 会丢象限
];
const F2_NAME = { min: 0, max: 1, logb: 2, atan2: 3 };

/**
 * AST → 扁平节点表。
 *
 * 后序遍历，保证每个节点的子节点下标都小于自己 —— 图内单遍 DP 才成立。
 * 这是整个方案的关键约束：**图内不能回头，所以顺序必须由图外排好。**
 */
export function compile(ast) {
  const nodes = [];
  const varNames = [];
  const varMap = new Map();

  function walk(n) {
    let L = -1, R = -1;
    if (n.a) L = walk(n.a);
    if (n.b) R = walk(n.b);

    let type, num = 0, vi = -1, fi = -1;
    switch (n.t) {
      case 'n': type = T_N; num = n.v.n / n.v.d; break;
      case 'v': {
        type = T_V;
        if (n.n === 'e') { type = T_N; num = Math.E; }
        else if (n.n === 'pi') { type = T_N; num = Math.PI; }
        else {
          if (!varMap.has(n.n)) { varMap.set(n.n, varNames.length); varNames.push(n.n); }
          vi = varMap.get(n.n);
        }
        break;
      }
      case '+': type = T_ADD; break;
      case '*': type = T_MUL; break;
      case '^': type = T_POW; break;
      case 'f': {
        type = T_FN;
        if (!(n.n in FN_NAME)) throw new Error(`编译：不认识的函数 ${n.n}`);
        fi = FN_NAME[n.n];
        break;
      }
      case 'f2': {
        type = T_F2;
        if (!(n.n in F2_NAME)) throw new Error(`编译：不认识的二元函数 ${n.n}`);
        fi = F2_NAME[n.n];
        break;
      }
      default: throw new Error(`编译：看不懂的节点 ${n.t}`);
    }

    const i = nodes.length;
    nodes.push({ type, L, R, num, vi, fi });
    return i;
  }

  walk(ast);
  const N = nodes.length;

  // 铺平成 TypedArray —— 图内不能碰对象属性，那会变成哈希查找
  const mask = new Float64Array(N * N_TYPE);
  const left = new Int32Array(N).fill(-1);
  const right = new Int32Array(N).fill(-1);
  const num = new Float64Array(N);
  const varIdx = new Int32Array(N).fill(0);   // 无效时指向 0，env 尾部有哨兵
  const fnIdx = new Int32Array(N).fill(0);    // 无效时指向 0，乘 mask 后无害
  const f2Idx = new Int32Array(N).fill(0);    // 同上
  const isFact = new Float64Array(N);

  for (let i = 0; i < N; i++) {
    const d = nodes[i];
    mask[i * N_TYPE + d.type] = 1;
    left[i] = d.L < 0 ? N : d.L;   // 叶子指向哨兵 N，图内不用判越界
    right[i] = d.R < 0 ? N : d.R;
    num[i] = d.num;
    if (d.vi >= 0) varIdx[i] = d.vi;
    if (d.fi >= 0 && d.type === T_FN) { fnIdx[i] = d.fi; if (d.fi === 15) isFact[i] = 1; }
    if (d.fi >= 0 && d.type === T_F2) f2Idx[i] = d.fi;
  }

  return { n: N, mask, left, right, num, varIdx, fnIdx, f2Idx, isFact, varNames };
}

// ─────────────────────────── 图内：连续算子 ───────────────────────────

/** 阶跃：x > 0 → 1。 */
export function step(x) {
  return Math.min(1, Math.max(0, x * 1e12));
}

/** m*a + (1-m)*b。 */
export function select(m, a, b) {
  return m * a + (1 - m) * b;
}

/** 是否整数（连续版）：|x - round(x)| < 1e-12 → 1。 */
function isIntHW(x) {
  return step(1e-12 - Math.abs(x - Math.round(x)));
}

/**
 * 幂，零分支。
 *
 * 原版有个分支：负数开奇次方，Math.pow 给 NaN，要补成 -pow(-b, e)。
 * 可微版把两条都算出来，用 mask 选：
 *   m = step(-b) · (1 - isInt(e)) · oddMask
 */
function powHW(b, e) {
  // e 可能是 0（任何非 ^ 节点都会带着 a=0,b=0 进来），1/0 给 Infinity，
  //   Infinity % 2 是 NaN，NaN 会一路污染到 val[i]（0·NaN 还是 NaN）。
  //   加一个极小量把 Infinity 挡在门外，对 e≠0 的影响在 1e-300 量级，不影响 round。
  const inv = 1 / (e + 1e-300);
  const k = Math.round(inv);
  const oddMask = step(Math.abs(k % 2));          // 1/e 是奇数整数 → 1（原版补丁用这个）
  const eOddMask = step(Math.abs(Math.round(e) % 2)); // e 本身是奇数整数 → 1（符号用这个）
  const invIsInt = isIntHW(inv);
  const isIntE = isIntHW(e);
  const negB = step(-b);                          // b < 0 → 1

  // 底数先取绝对值，保证 Math.pow 不返回 NaN —— 符号靠 mask 补回去。
  //   直接算 Math.pow(b,e) 在 b<0 且 e 非整数时给 NaN，而 0·NaN 还是 NaN，
  //   mask 洗不掉，会污染整条链。
  const pos = Math.pow(Math.abs(b), e);

  // 负底数、整数指数：符号看 e 的奇偶（-2^3 = -8，-2^2 = 4）。
  //   这里不能用 oddMask —— 那个看的是 1/e，e=3 时 1/e 不是整数，会判成偶数。
  //
  //   ⚠ 这里不能用 select()：pos 可能是 Infinity（0 的负次方），而
  //   select(0, -Inf, Inf) = 0·(-Inf) + 1·Inf = NaN。Infinity 只能走「乘 ±1」，
  //   不能走「加权混合」—— 加权混合在两端不同号且含 Infinity 时必然出 NaN。
  const flipSign = 1 - 2 * (negB * isIntE * eOddMask);   // 1 → 不变号；-1 → 变号
  const signed = pos * flipSign;

  // 负底数、非整数指数、且 1/e 是奇数整数：原版补成 -pow(-b,e)
  const mNeg = negB * (1 - isIntE) * invIsInt * oddMask;

  // 剩下的「负底数 + 非整数指数 + 1/e 非奇数」原版返回 NaN（数学上无实数值）。
  //   NaN 也要保住，否则「x^0.5 在 x<0 无解」这条会静默变成有解。
  const nanMask = negB * (1 - isIntE) * (1 - invIsInt * oddMask);
  const inf = 1 / (1 - nanMask);                  // nanMask=1 → Infinity，=0 → 1
  const out = signed * (1 - 2 * mNeg);
  return out * inf / inf;                          // Inf/Inf = NaN，1/1 = 原值
}

/**
 * 阶乘，零分支。
 *
 * 原版：for (let i = 2; i <= x; i++) r *= i —— 边界依赖 x。
 * 可微版：上界固定 170（171! 已是 Infinity），用 mask 决定乘不乘。
 */
// 阶乘表：0!..170!，171 槽放 Infinity 接住 >=171 的溢出。
//   原版是 `for (i=2; i<=x; i++) r*=i`：x<2 给 1，非整数按 floor 走，
//   >=171 直接溢出成 Infinity。这里用钳位 + 查表复现同一语义，
//   把每个节点 170 轮连乘压成 4 次 Math + 1 次数组读。
//   Math.floor / max / min / round 都是无分支实现，钳位不需要 if。
const FACT = (() => {
  const T = new Float64Array(172);
  T[0] = 1;
  for (let i = 1; i <= 170; i++) T[i] = T[i - 1] * i;
  T[171] = Infinity;
  return T;
})();

function factHW(x) {
  // x 是 NaN 时整条链给 NaN（Math.round(NaN)=NaN，FACT[NaN]=undefined，乘出 NaN）
  return FACT[Math.round(Math.min(171, Math.max(0, Math.floor(x))))];
}

/**
 * 图内单遍求值。零 if / break / continue。
 *
 * 每个节点把 6 种可能全算一遍，再按 one-hot mask 加起来。
 * 看起来浪费，但它是**固定开销**：不论表达式长什么样，每个节点都是同样的 6 项加。
 * 这就是可微编程要的东西 —— 运行时间不随数据变。
 */
/** 变量绑定。图外，允许分支。
 *
 *   缺变量必须抛错，不能当 0。原版 evalAt 就是抛的（`变量 a 没给值`），
 *   可微版早期写成 `typeof x === 'number' ? x : 0` —— 表达式照算，缺的量被
 *   静默当成 0 代进去，算出一个看着正常的错数。这类不一致最坏：
 *   对撞只比对数值，两边都「有值」，分不出哪边是错的。
 *
 *   单独成函数不只是为了 lint 好过：它标出的是「图内 / 图外」的真正边界 ——
 *   绑定是离散的（有没有这个键），求值是连续的。混在一个函数里，
 *   看代码的人分不清哪一行在图上。
 *
 *   循环次数只跟变量个数有关，跟数值无关 —— 所以它即使被划进图内，
 *   也不违反「运行时间不随数据变」。划到图外是因为它是离散判断，不是连续运算。 */
export function bindEnv(c, env) {
  const envArr = new Float64Array(c.varNames.length + 1);
  for (let i = 0; i < c.varNames.length; i++) {
    const name = c.varNames[i];
    const x = env[name];
    if (typeof x !== 'number') throw new Error(`变量 ${name} 没给值`);
    envArr[i] = x;
  }
  return envArr;
}

export function evalHW(c, env = {}, out) {
  const N = c.n;
  const val = out || new Float64Array(N + 1);   // +1 是哨兵格，val[N] 恒 0
  val[N] = 0;

  // env 转数组，尾部补哨兵 0（varIdx 无效时指向它）
  /* 变量绑定在**图外**做，所以这里允许有分支 —— 图内的禁令是「运行时间不随数据变」，
   *   而这段的循环次数只跟变量个数有关，跟数值无关。
   *
   *   缺变量必须抛错，不能当 0。原版 evalAt 就是抛的（`变量 a 没给值`），
   *   可微版早期写成 `typeof x === 'number' ? x : 0` —— 表达式照算，缺的量被
   *   静默当成 0 代进去，算出一个看着正常的错数。这类不一致最坏：
   *   对撞只比对数值，两边都「有值」，分不出哪边是错的。 */
  const envArr = bindEnv(c, env);

  for (let i = 0; i < N; i++) {
    const base = i * N_TYPE;
    const mn = c.mask[base + T_N];
    const mv = c.mask[base + T_V];
    const ma = c.mask[base + T_ADD];
    const mm = c.mask[base + T_MUL];
    const mp = c.mask[base + T_POW];
    const mf = c.mask[base + T_FN];
    const m2 = c.mask[base + T_F2];

    // 子节点下标在 compile 期就定死了，且一定小于自己（后序）。
    //   叶子指向哨兵 N，读到 0。没有比较，没有三元。
    const a = val[c.left[i]];
    const b = val[c.right[i]];

    // 不能写成 `FNS[fnI] ? FNS[fnI](a) : factHW(a)` —— 三元是分支，运行时间会随节点类型变。
    //   统一走表，fact 位置放占位函数，两条路都算完再按 mask 选。
    //
    //   ⚠ mask 必须作用在**输入**上，不能用 `m * a`：a 可能是 Infinity 或 NaN
    //   （子节点算出来就是），而 0·Inf 与 0·NaN 都是 NaN，mask 洗不掉。
    //   用 Math.pow(a, m) 做门：m=0 时 a^0 恒等于 1（连 Inf^0、NaN^0 都是 1），
    //   m=1 时原样放行。这是唯一能挡住 Inf/NaN 又不产生分支的写法。
    const fnI = c.fnIdx[i];
    const mf_ = c.isFact[i];
    const fnVal = FNS[fnI](Math.pow(a, 1 - mf_));   // 非 fn 节点 → a^0=1，sin(1) 等恒有限
    const fv = factHW(Math.pow(a, mf_));             // 非 fact 节点 → a^0=1，1!=1 恒有限
    const factVal = mf_ * fv + (1 - mf_) * fnVal;

    // 幂的 mask 必须作用在**输入**上，不能作用在输出上。
    //   非幂节点会带着 a=子节点值、b=0 进来；若 a 是负数，powHW 会走
    //   「负数开非整数次」那条路返回 NaN，而 0·NaN 还是 NaN —— 结果把整条链毒死。
    //   把底数在非幂节点上强行设成 1（1^0 恒有限），NaN 就不会出生。
    //   反过来真幂节点 mp=1，aSafe/bSafe 原样，语义不变。
    // 同上：不能用 `mp * a + (1-mp)`，a=Inf 时 0·Inf=NaN。
    //   Math.pow(a, mp)：mp=0 → a^0=1，mp=1 → a。
    const aSafe = Math.pow(a, mp);
    const bSafe = Math.pow(b, mp);   // b=Inf 时 b*mp 会给 NaN，必须同样用 pow 门
    // 二元函数的两个参数同样要门。min/max 对 ±Infinity 不产生 NaN，但 0*(-Inf) 是 NaN，
    //   所以 Inf 也挡不住 —— 只有 Math.pow 门能。logb 更直接：b<=0 就给 NaN。
    //
    // ⚠ 底数必须用原始的 a、b，不能用 aSafe / bSafe。
    //   aSafe 已经被幂的 mask 改过了（mp=0 时它恒等于 1），拿它当二元函数的参数，
    //   m2=1 时送进去的也是 1 —— min(x,2) 会算成 min(1,2)=1，x 被悄悄换掉。
    //   这个错不报错、只算错，而且只在「同一个节点既是 f2 又不是幂」时出现。
    const aF2 = Math.pow(a, m2);
    const bF2 = Math.pow(b, m2);
    val[i] =
      mn * c.num[i]
      + mv * envArr[c.varIdx[i]]
      + ma * (a + b)
      + mm * (a * b)
      + mp * powHW(aSafe, bSafe)
      + mf * factVal
      + m2 * FNS2[c.f2Idx[i]](aF2, bF2);
  }

  return val[N - 1];
}

/** 从字符串直接求值（图外 parse + 图外 compile + 图内 eval）。 */
export function evalStrHW(src, env = {}) {
  return evalHW(compile(parse(src)), env);
}

/** 批量：同一表达式，多个 env。图内一遍扫完，这是扁平化最大的收益。 */
export function evalBatchHW(c, envs) {
  const out = new Float64Array(envs.length);
  const buf = new Float64Array(c.n + 1);   // +1 是哨兵格
  for (let i = 0; i < envs.length; i++) out[i] = evalHW(c, envs[i], buf);
  return out;
}

// ─────────────────────────── 反向模式：梯度 ───────────────────────────

/* 单参数函数的导数表。下标与 FNS 一一对应 —— 两张表分开写而不是塞进一个对象，
 *   是为了让「哪个函数没写导数」在表长度上就对不上，而不是运行时静默给 undefined。
 *
 *   fact 的导数是 0：阶乘是离散的，定义域上根本没有导数。
 *     给 0 不是「当作常数」，是「这个方向没有定义」—— 但梯度必须是个数，
 *     0 表示「改一点点这个输入，输出不变」，在阶乘这种阶梯函数上正是事实。 */
const FNS_D = [
  Math.cos,                                          // sin
  x => -Math.sin(x),                                 // cos
  x => 1 / (Math.cos(x) * Math.cos(x)),              // tan
  x => 1 / x,                                        // ln
  x => 1 / (x * Math.LN10),                          // log
  x => 1 / (x * Math.LN2),                           // log2
  x => 1 / (x * Math.LN10),                          // lg
  x => 1 / (2 * Math.sqrt(x)),                       // sqrt
  Math.exp,                                          // exp
  x => 1 / Math.sqrt(1 - x * x),                     // asin
  x => -1 / Math.sqrt(1 - x * x),                    // acos
  x => 1 / (1 + x * x),                              // atan
  x => Math.sign(x),                                 // abs（0 处给 0，是合法次梯度）
  () => Math.PI / 180,                               // rad
  () => 180 / Math.PI,                               // deg
  () => 0,                                           // fact
];

/* 二元函数的偏导。min/max 用 step 判大小 —— 它在 a=b 处返回 0，
 *   于是 min 把梯度全给 a、max 全给 b。次梯度本来就取区间里任一点，
 *   取端点合法；而且这样做没有分支，和 FNS2 的写法一致。
 *
 *   logb(底, 真数) = ln(b)/ln(a)：
 *     ∂/∂a = -ln(b) / (a·ln²a)
 *     ∂/∂b = 1 / (b·ln a) */
const F2_DL = [
  (a, b) => 1 - step(a - b),                                          // min
  (a, b) => step(a - b),                                              // max
  (a, b) => -Math.log(b) / (a * Math.log(a) * Math.log(a)),           // logb
  (a, b) => b / (a * a + b * b),                                      // atan2：∂/∂y = x/(x²+y²)
];
const F2_DR = [
  (a, b) => step(a - b),                                              // min
  (a, b) => 1 - step(a - b),                                          // max
  (a, b) => 1 / (b * Math.log(a)),                                    // logb
  (a, b) => -a / (a * a + b * b),                                     // atan2：∂/∂x = −y/(x²+y²)
];

/**
 * 前向算值 + 反向算梯度。
 *
 * 为什么必须反向而不是前向：前向要对每个变量各跑一遍图（n 个变量 n 遍），
 *   反向一遍就把全部偏导算齐。物理公式常有 3~5 个符号，差 3~5 倍。
 *
 * 为什么倒序遍历就够：compile 是后序遍历，子节点下标恒小于父节点。
 *   从 N-1 往下走，处理某个节点时它的全部「上游」都已经把伴随贡献加进来了。
 *   这和前向「子先父后」正好相反，但同一个顺序数组两用。
 *
 * ⚠ 伴随累加必须用 +=，不能是 =。共享子表达式（x*x 里的两个 x）会从两条路
 *   各收到一份贡献，写成 = 就只剩后到的那一份 —— 结果是 x 的梯度少一半，
 *   而且不报错。
 */
export function gradHW(c, env) {
  const N = c.n;
  const val = new Float64Array(N + 1);
  val[N] = 0;
  const envArr = bindEnv(c, env);

  // ── 前向：和 evalHW 逐字一致 ──
  for (let i = 0; i < N; i++) {
    const base = i * N_TYPE;
    const mn = c.mask[base + T_N];
    const mv = c.mask[base + T_V];
    const ma = c.mask[base + T_ADD];
    const mm = c.mask[base + T_MUL];
    const mp = c.mask[base + T_POW];
    const mf = c.mask[base + T_FN];
    const m2 = c.mask[base + T_F2];
    const a = val[c.left[i]];
    const b = val[c.right[i]];

    const fnI = c.fnIdx[i];
    const mf_ = c.isFact[i];
    const fnVal = FNS[fnI](Math.pow(a, 1 - mf_));
    const fv = factHW(Math.pow(a, mf_));
    const factVal = mf_ * fv + (1 - mf_) * fnVal;

    const aSafe = Math.pow(a, mp);
    const bSafe = Math.pow(b, mp);
    const aF2 = Math.pow(a, m2);
    const bF2 = Math.pow(b, m2);
    val[i] =
      mn * c.num[i]
      + mv * envArr[c.varIdx[i]]
      + ma * (a + b)
      + mm * (a * b)
      + mp * powHW(aSafe, bSafe)
      + mf * factVal
      + m2 * FNS2[c.f2Idx[i]](aF2, bF2);
  }

  // ── 反向 ──
  const g = new Float64Array(N + 1);
  g[N - 1] = 1;   // 输出对自身导数为 1

  for (let i = N - 1; i >= 0; i--) {
    const base = i * N_TYPE;
    const ma = c.mask[base + T_ADD];
    const mm = c.mask[base + T_MUL];
    const mp = c.mask[base + T_POW];
    const mf = c.mask[base + T_FN];
    const m2 = c.mask[base + T_F2];
    const gi = g[i];
    const a = val[c.left[i]];
    const b = val[c.right[i]];

    // 加法和乘法：偏导就是 1 / 对方的值
    let dL = ma + mm * b;
    let dR = ma + mm * a;

    // 幂：∂(a^b)/∂a = b·a^(b-1)，∂(a^b)/∂b = a^b·ln a
    //   两个式子都要门：mp=0 时 aP=bP=1，分别给出 1 和 0，乘 mp 后归零。
    //   ∂/∂b 用 val[i] 而不是重算 powHW —— 但 val[i] 可能是 Inf，
    //   直接乘 ln 会给 NaN，所以同样要 Math.pow 门。
    const aP = Math.pow(a, mp), bP = Math.pow(b, mp);
    const zP = Math.pow(val[i], mp);
    dL += mp * (bP * Math.pow(aP, bP - 1));
    dR += mp * (zP * Math.log(aP));

    // 单参函数：参数也要门，否则 sin(1) 之外的函数会把 Inf/NaN 拉进梯度
    const fnI = c.fnIdx[i];
    const mf_ = c.isFact[i];
    const aFn = Math.pow(a, mf_);   // fact 节点用原值，其余用 1
    const aFs = Math.pow(a, 1 - mf_);   // 普通函数节点用原值，fact 用 1
    dL += mf * (mf_ * 0 + (1 - mf_) * FNS_D[fnI](aFs));

    // 二元函数
    const aF2 = Math.pow(a, m2), bF2 = Math.pow(b, m2);
    dL += m2 * F2_DL[c.f2Idx[i]](aF2, bF2);
    dR += m2 * F2_DR[c.f2Idx[i]](aF2, bF2);

    // 累加到子节点（哨兵格吸收一切，写进去也没人读）
    g[c.left[i]] += gi * dL;
    g[c.right[i]] += gi * dR;
  }

  // 变量节点的伴随汇总。同一个变量在表达式里出现多次时，每个出现处都是一份贡献。
  const grad = {};
  const envGrad = new Float64Array(c.varNames.length + 1);
  for (let i = 0; i < N; i++) envGrad[c.varIdx[i]] += g[i] * c.mask[i * N_TYPE + T_V];
  for (let i = 0; i < c.varNames.length; i++) grad[c.varNames[i]] = envGrad[i];

  return { value: val[N - 1], grad };
}
