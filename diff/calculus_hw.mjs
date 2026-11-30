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
const T_N = 0, T_V = 1, T_ADD = 2, T_MUL = 3, T_POW = 4, T_FN = 5;
const N_TYPE = 6;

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
  const isFact = new Float64Array(N);

  for (let i = 0; i < N; i++) {
    const d = nodes[i];
    mask[i * N_TYPE + d.type] = 1;
    left[i] = d.L;
    right[i] = d.R;
    num[i] = d.num;
    if (d.vi >= 0) varIdx[i] = d.vi;
    if (d.fi >= 0) { fnIdx[i] = d.fi; if (d.fi === 15) isFact[i] = 1; }
  }

  return { n: N, mask, left, right, num, varIdx, fnIdx, isFact, varNames };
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
export function evalHW(c, env = {}, out) {
  const N = c.n;
  const val = out || new Float64Array(N);

  // env 转数组，尾部补哨兵 0（varIdx 无效时指向它）
  const envArr = new Float64Array(c.varNames.length + 1);
  for (let i = 0; i < c.varNames.length; i++) {
    const x = env[c.varNames[i]];
    envArr[i] = typeof x === 'number' ? x : 0;
  }

  for (let i = 0; i < N; i++) {
    const base = i * N_TYPE;
    const mn = c.mask[base + T_N];
    const mv = c.mask[base + T_V];
    const ma = c.mask[base + T_ADD];
    const mm = c.mask[base + T_MUL];
    const mp = c.mask[base + T_POW];
    const mf = c.mask[base + T_FN];

    const L = c.left[i], R = c.right[i];
    // 子节点读值。越界返回 0（图外已保证不越界，这里是兜底，不是逻辑）
    const a = (L >= 0 && L < i) ? val[L] : 0;
    const b = (R >= 0 && R < i) ? val[R] : 0;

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
    val[i] =
      mn * c.num[i]
      + mv * envArr[c.varIdx[i]]
      + ma * (a + b)
      + mm * (a * b)
      + mp * powHW(aSafe, bSafe)
      + mf * factVal;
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
  const buf = new Float64Array(c.n);
  for (let i = 0; i < envs.length; i++) out[i] = evalHW(c, envs[i], buf);
  return out;
}
