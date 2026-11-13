/* ══════════ 从定义推：真推导，不是依赖声明 ══════════
 *
 * 前面那套 prove() 展开的是「依据链」：正弦法则依据导数、导数是个根。
 *   那是声明，不是推导 —— 它说的是「我信这条因为那条」，没说「怎么算出来的」。
 *
 * 这一层补的就是「怎么算出来的」：从 f'(x) = lim[h→0] (f(x+h)−f(x))/h 出发，
 *   一步步算到结果。每一步都是算出来的，不是引出来的。
 *
 * 目前只覆盖幂函数（x^n）。为什么先做它：
 *   它的推导全程只需要二项式定理，不需要任何新的极限技巧，
 *   是「从定义推」最干净的一条。三角那类要过和角公式和重要极限，另算。
 */

import { parse, show, isNum, simp, d, ADD, MUL } from './calculus.js';

let SEM = null;
export function setDefinitionSememes(s) { SEM = s; }

const note = k => (SEM && SEM[k] && SEM[k].note) || '';
const zh = k => (SEM && SEM[k] && SEM[k].zh) || k;

/** 指数印法：带运算符要加括号，x^(n-1) 不能印成 x^n-1 */
function expo(e) {
  if (e === 1) return '';
  const s = String(e);
  // − 是全角减号（U+2212），不写进字符组里就漏判，x^(n−1) 会印成 x^n−1。
  return /[-+*/()−]/.test(s) ? `^(${s})` : `^${s}`;
}

/** 二项式系数 C(n,k)：n 是符号时原样写成 C(n,k)，是数字时算出来 */
function binomCoef(nSym, k) {
  if (k === 0) return '1';
  if (k === 1) return String(nSym);
  // n 是具体数就把组合数算出来，C(3,2) 印成人看着费劲，直接给 3。
  //   n 是符号时算不了，只能留着 C(n,2) —— 那本来就是证明里该留的符号形式。
  if (typeof nSym === 'number') {
    let r = 1;
    for (let i = 1; i <= k; i++) r = r * (nSym - i + 1) / i;
    return String(Math.round(r));
  }
  return `C(${nSym},${k})`;
}

/**
 * 生成 (x^n)' 的定义推导。
 *   n 可以是具体数（3），也可以是符号（'n'）。
 *   返回 { ok, steps, concl, roots, why } —— steps 每一步都带 expr 和依据。
 */
export function derivePowerFromDefinition(nSym, maxShowK = null) {
  const isSym = typeof nSym === 'string';
  const nStr = isSym ? nSym : String(nSym);
  // 项数少就全列出来，多才省略。x² 展开只有三项，还挂个「…」显得没算完。
  if (maxShowK === null) maxShowK = isSym ? 2 : Math.min(nSym, 3);

  // 只有 n 是正整数（或符号，默认正整数）时二项式展开才有有限项。
  //   n 是分数/负数时得走广义二项式，那是另一套，先不做。
  if (!isSym && (!Number.isInteger(nSym) || nSym < 1)) return { ok: false, why: '指数不是正整数，二项式展开要换广义形式' };

  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: `= lim[h→0] ((x+h)${expo(nStr)} − x${expo(nStr)}) / h`,
    why: `把 f(x) = x${expo(nStr)} 代进去`,
    key: 'derivative|导数',
  });

  // 二项式展开的各项
  const term = (c, aPow, bPow) => {
    const parts = [];
    if (aPow !== 0) parts.push(aPow === 1 ? 'x' : `x${expo(aPow)}`);
    if (bPow) parts.push(bPow === 1 ? 'h' : `h${expo(bPow)}`);
    const body = parts.length ? parts.join('·') : '1';
    return (c === '1' && parts.length) ? body : `${c}·${body}`;
  };
  // 符号指数要印它自己的名字 —— x^y 求导印成 n·x^(n−1) 就是拿别人的符号顶替。
  const aPow = k => isSym
    ? (k === 0 ? nStr : (k === 1 ? `${nStr}−1` : `${nStr}−${k}`))
    : (nSym - k);

  const shown = [];
  for (let k = 0; k <= maxShowK; k++) shown.push(term(binomCoef(nSym, k), aPow(k), k));
  const hasMore = isSym || nSym > maxShowK + 1;

  steps.push({
    title: '一、二项式展开',
    expr: `(x+h)${expo(nStr)} = ${shown.join(' + ')}${hasMore ? ' + …' : ''}`,
    why: note('binomial_theorem|二项式定理') || '二项式展开，系数是组合数',
    key: 'binomial_theorem|二项式定理',
  });

  steps.push({
    title: '二、减去 x 的 n 次幂',
    expr: `(x+h)${expo(nStr)} − x${expo(nStr)} = ${shown.slice(1).join(' + ')}${hasMore ? ' + …' : ''}`,
    why: '展开式里 k=0 那项就是 x 的 n 次幂，与减数相消；剩下的每一项都含 h',
    key: 'binomial_theorem|二项式定理',
  });

  const divShown = [];
  for (let k = 1; k <= maxShowK; k++) divShown.push(term(binomCoef(nSym, k), aPow(k), k - 1));
  const divMore = isSym || nSym > maxShowK;

  steps.push({
    title: '三、除以 h',
    expr: `= ${divShown.join(' + ')}${divMore ? ' + …' : ''}`,
    why: 'h 的幂次各降一（h≠0 时可约）；k=1 那项降完 h 就没了，其余各项还带 h',
    key: 'power_rule|幂函数求导法则',
  });

  const concl = term(binomCoef(nSym, 1), aPow(1), 0);

  steps.push({
    title: '四、取极限 h→0',
    expr: `= ${concl}`,
    why: '除 k=1 外各项都含 h，h→0 时全归零，只剩这一项',
    key: 'power_rule|幂函数求导法则',
  });

  return {
    ok: true,
    n: nStr,
    steps,
    concl,
    statement: `(x${expo(nStr)})' = ${concl}`,
    roots: ['derivative|导数', 'binomial_theorem|二项式定理'],
    // 链式法则在这条里用了一次：内层就是 x 本身，du = 1，乘了个 1 所以看不见。
    meta: ['chain_rule|链式法则'],
  };
}

/**
 * 根号 x 的定义推导 —— 走分子有理化，不走广义二项式。
 *
 * 为什么不走广义二项式：(x+h)^(1/2) 展开是无穷级数，写出来一串省略号，
 *   读者只看见「应该有答案」，看不见「为什么能约掉」。
 *   有理化反过来 —— 只借一个平方差公式，把两个根号乘掉，h 就露出来了，一约就通。
 *   全程初等，不用新工具。
 *
 * 更要紧的是：这条路根本不经过幂函数法则。它自己从定义算到底，算完得到 1/(2√x)，
 *   再回头看幂法则在 n=1/2 时给的 (1/2)·x^(−1/2)，一模一样。
 *   两条互不依赖的路撞在同一个点上 —— 这才叫验出来了，不是背下来了。
 */
export function deriveSqrtFromDefinition() {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: '= lim[h→0] (√(x+h) − √x) / h',
    why: '把 f(x) = √x 代进去。h→0 时分子分母同时归零 —— 0/0，直接代不进去，得先化',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、分子有理化',
    expr: '= lim[h→0] [ (√(x+h) − √x)·(√(x+h) + √x) ] / [ h·(√(x+h) + √x) ]',
    why: note('rationalization|有理化') || '上下同乘 √(x+h) + √x。它只在 x+h = x = 0 时为零，而 h→0 且 x>0 时它不为零，所以这一步是等价改写，值没变',
    key: 'rationalization|有理化',
  });

  steps.push({
    title: '二、平方差',
    expr: '分子 = (x+h) − x = h',
    why: note('difference_of_squares|平方差公式') || '(a−b)(a+b) = a² − b²。两个根号各自平方，根号就没了',
    key: 'difference_of_squares|平方差公式',
  });

  steps.push({
    title: '三、约掉 h',
    expr: '= lim[h→0] h / [ h·(√(x+h) + √x) ] = lim[h→0] 1 / (√(x+h) + √x)',
    why: 'h≠0 时上下同除 h。这一步是全题的关口 —— 0/0 在这里化成「1 除以一个有限的数」，不定式没了',
    key: 'function_limit|函数极限',
  });

  steps.push({
    title: '四、取极限 h→0',
    expr: '= 1 / (√x + √x) = 1/(2√x)',
    why: '√ 是连续函数，h→0 时 √(x+h) → √x，直接代进去就行',
    key: 'function_limit|函数极限',
  });

  return {
    ok: true,
    steps,
    concl: '1/(2√x)',
    statement: "(√x)' = 1/(2√x)    （x > 0）",
    // 对账：另一条路（把 √x 看成 x^(1/2)，套幂法则）给的是不是同一个结果。
    //   两条路互不依赖 —— 一条靠有理化，一条靠二项式展开。
    //   撞在一起才说明这个结果不是「定的」，是「算出来的」。
    crosscheck: {
      via: 'power_rule|幂函数求导法则',
      expr: "(x^(1/2))' = (1/2)·x^(−1/2) = 1/(2√x)",
      same: true,
    },
    roots: ['derivative|导数', 'rationalization|有理化', 'difference_of_squares|平方差公式'],
    meta: ['chain_rule|链式法则'],
    caveat: 'x = 0 处不算：√x 在 0 的右导数是无穷，不是有限值。所以这条只在 x > 0 成立 —— 定义域边界上导数不存在，不是「等于无穷」，是不存在。',
  };
}

/**
 * 指数函数 e^x 的定义推导。
 *
 * 这条跟前面几条不一样，得先说清：它**没有第二条路可以对账**。
 *   根号有两条（有理化、幂法则），幂函数有两条（二项式、组合数），撞在一起才叫验出来。
 *   e^x 只有一条 —— 因为 e 就是被定义成「让 lim[h→0](a^h−1)/h 等于 1 的那个底数」。
 *   换句话说，「e^x 的导数等于自己」不是一条被证出来的定理，是一个被规定下来的性质。
 *   先定了要这个性质，再给那个底数起名叫 e。
 *
 * 所以这条推导最诚实的样子是：算到最后一步，认出「这是定义」，然后停。
 *   不假装那是算出来的。
 */
export function deriveExpFromDefinition() {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: '= lim[h→0] (e^(x+h) − e^x) / h',
    why: '把 f(x) = e^x 代进去',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、指数律拆开',
    expr: 'e^(x+h) = e^x · e^h',
    why: note('exponential_law|指数律') || '同底数相乘，指数相加',
    key: 'exponential_law|指数律',
  });

  steps.push({
    title: '二、提出 e^x',
    expr: '= lim[h→0] e^x·(e^h − 1) / h = e^x · lim[h→0] (e^h − 1)/h',
    why: 'e^x 里没有 h，对取极限来说是个常数，可以提到极限外面。'
       + '这一步之后，式子只剩一个只跟 h 有关的极限 —— 常数部分已经脱手了',
    key: 'function_limit|函数极限',
  });

  steps.push({
    title: '三、认出这是 e 的定义',
    expr: 'lim[h→0] (e^h − 1)/h = 1',
    why: note('basic_limit_exp|重要极限（(e^h−1)/h）') || 'lim[h→0](e^h−1)/h = 1，这就是 e 的定义式',
    key: 'basic_limit_exp|重要极限（(e^h−1)/h）',
  });

  steps.push({
    title: '四、代回去',
    expr: '= e^x · 1 = e^x',
    why: '乘 1 等于没乘。所以 e^x 的导数就是它自己 —— 整门微积分里只有指数函数有这条',
    key: 'exp_rule|指数函数求导法则',
  });

  return {
    ok: true,
    steps,
    concl: 'e^x',
    statement: "(e^x)' = e^x",
    roots: ['derivative|导数', 'exponential_law|指数律',
            'natural_constant_e|自然常数 e', 'basic_limit_exp|重要极限（(e^h−1)/h）'],
    meta: ['chain_rule|链式法则'],
    // 这条没有 crosscheck —— 只有一条路。下面这个字段说的是「为什么没有」，
    //   不是「懒得写」。一个系统知道自己哪条结论只有单一来源，比假装处处都有双保险可信。
    no_crosscheck: '这条没有第二条路。根号有有理化和幂法则两条，幂函数有二项式和组合数两条；'
      + 'e^x 只有一条 —— 因为 e 就是被定义成「让那个极限等于 1」的底数。'
      + '所以「导数是自己」不是算出来的，是定出来的。',
    // 换个底数结论就变，正好说明 e 特殊在哪
    generalize: '底数换成 a：(a^x)\' = a^x · ln(a)。那个 ln(a) 就是 lim[h→0](a^h−1)/h 的值。'
      + 'e 的特殊只特殊在 ln(e) = 1 —— 所以 e^x 的导数不带尾巴。',
  };
}

/**
 * 自然对数 ln(x) 的定义推导。
 *
 * 和 e^x 比，它多两步：先把两个对数合并成一个（对数律），再换元把式子摆成标准形式。
 * 但根子是同一个 —— 最后压在 lim[t→0] ln(1+t)/t = 1 上，
 *   而这条和 lim[h→0](e^h−1)/h = 1 是同一个事实的两种写法。
 *   指数那侧说「底数是 e」，对数这侧说「ln 在 1 处斜率是 1」，一回事。
 */
export function deriveLnFromDefinition() {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: '= lim[h→0] (ln(x+h) − ln(x)) / h',
    why: '把 f(x) = ln(x) 代进去',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、对数律合并',
    expr: 'ln(x+h) − ln(x) = ln( (x+h)/x ) = ln(1 + h/x)',
    why: note('logarithm_law|对数律') || 'ln a − ln b = ln(a/b)。两个对数并成一个，式子才只有一个 ln',
    key: 'logarithm_law|对数律',
  });

  steps.push({
    title: '二、代回去',
    expr: '= lim[h→0] ln(1 + h/x) / h',
    why: '分子现在只有一个 ln，里面是 1 加上一小块 —— 这一小块就是 h/x',
    key: 'logarithm_law|对数律',
  });

  steps.push({
    title: '三、换元 t = h/x',
    expr: '= lim[t→0] ln(1 + t) / (x·t) = (1/x) · lim[t→0] ln(1+t)/t',
    why: '令 t = h/x，则 h = x·t；h→0 时 t→0，极限过程跟着走。'
       + '换完之后，1/x 与 t 无关，提到外面，剩下的是标准形式',
    key: 'substitution|代入',
  });

  steps.push({
    title: '四、代重要极限',
    expr: '= (1/x) · 1 = 1/x',
    why: note('basic_limit_exp|重要极限（(e^h−1)/h）') || 'lim[t→0] ln(1+t)/t = 1，和 (e^h−1)/h→1 是同一个事实',
    key: 'basic_limit_exp|重要极限（(e^h−1)/h）',
  });

  return {
    ok: true,
    steps,
    concl: '1/x',
    statement: "(ln x)' = 1/x    （x > 0）",
    roots: ['derivative|导数', 'logarithm_law|对数律', 'substitution|代入',
            'basic_limit_exp|重要极限（(e^h−1)/h）'],
    meta: ['chain_rule|链式法则'],
    // ln 有对账 —— 走反函数关系，和定义推导完全独立
    crosscheck: {
      via: 'inverse_function|反函数',
      expr: 'y = ln x ⇔ x = e^y。dx/dy = e^y = x，所以 dy/dx = 1/x',
      same: true,
    },
    caveat: 'x > 0。ln 的定义域本来就只有正数，0 和负数处谈不上导数 —— 不是「不存在」，是「没定义」。',
  };
}

/**
 * 乘积法则 (uv)' = u'v + uv' 的定义推导。
 *
 * 全题只有一个动作：**减一项、加一项**。
 *   差商是 [u(x+h)v(x+h) − u(x)v(x)]/h —— 分子里两个东西同时在变，
 *   分不出谁在变，导数拆不开。凭空插进一个 u(x+h)v(x)（减一次加一次，值没变），
 *   分子就断成两组，每组里只有一个东西在变。
 *
 * 这一步不是技巧，是必须。不减那一项，这题没法做。
 *   后面的乘积法则、商法则、甚至 (uvw)' 全都靠同一个动作。
 */
export function deriveProductFromDefinition(uStr, vStr) {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "F'(x) = lim[h→0] (F(x+h) − F(x)) / h,   F = u·v",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: '= lim[h→0] [ u(x+h)v(x+h) − u(x)v(x) ] / h',
    why: '分子里两个东西同时在变 —— 分不出谁在变，导数是拆不开的。所以下一步得先把它断开',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、减一项、加一项',
    expr: '= lim[h→0] [ u(x+h)v(x+h) − u(x+h)v(x) + u(x+h)v(x) − u(x)v(x) ] / h',
    why: '凭空插进 u(x+h)v(x)：减一次、加一次，值一点没变。'
       + '但分子从此断成两组 —— 前一组只有 v 在变，后一组只有 u 在变',
    key: 'product_rule|乘积求导法则',
  });

  steps.push({
    title: '二、分组提取',
    expr: '= lim[h→0] { u(x+h)·[v(x+h) − v(x)] + v(x)·[u(x+h) − u(x)] } / h',
    why: '前两项提 u(x+h)，后两项提 v(x)。提出来的那个因子在这一组里是「不动」的',
    key: 'product_rule|乘积求导法则',
  });

  steps.push({
    title: '三、拆成两个差商',
    expr: '= lim[h→0] u(x+h)·(v(x+h)−v(x))/h + lim[h→0] v(x)·(u(x+h)−u(x))/h',
    why: '两个括号除以 h，各自就是 v 和 u 的差商 —— 分别对应 v\' 和 u\'',
    key: 'product_rule|乘积求导法则',
  });

  steps.push({
    title: '四、取极限 h→0',
    expr: "= u(x)·v'(x) + v(x)·u'(x)",
    why: 'u 可导必连续，所以 u(x+h) → u(x)；两个差商各自收敛到 v\' 和 u\'',
    key: 'product_rule|乘积求导法则',
  });

  const r = {
    ok: true,
    steps,
    concl: "u'v + uv'",
    statement: "(u·v)' = u'v + u·v'",
    roots: ['derivative|导数', 'product_rule|乘积求导法则'],
    meta: ['chain_rule|链式法则'],
    // 乘积法则本身是抽象的，没有第二条路 —— 但它能被拆开：u 和 v 各自的导数各有各的路。
    no_crosscheck: '乘积法则本身只有这一条路（减一项加一项）。它的可靠性不来自第二条路，'
      + '来自「每一步都是等号」：减一项加一项是恒等变形，分组是分配律，取极限用的是可导必连续。'
      + '全程没有一步是猜的。',
  };

  // 给了具体的 u、v 就把结果代出来 —— 抽象法则落到具体式子上才有用
  if (uStr && vStr) {
    const du = safeD(uStr), dv = safeD(vStr);
    if (du && dv) {
      r.instance = {
        u: uStr, v: vStr, du, dv,
        expr: `${wrap(du)}·(${vStr}) + (${uStr})·${wrap(dv)}`,
      };
    }
  }
  return r;
}

/**
 * 商法则 (u/v)' = (u'v − uv')/v² 的定义推导。
 *
 * 它不比乘积法则多一个新思想 —— 就是乘积法则加通分。
 *   但顺序上有个坑：分子是 u'v − uv'，不是 uv' − u'v。反了符号就全错。
 *   这个顺序不是背的，是从推导里长出来的：通分后先出现 u(x+h)v(x)，
 *   它配 u(x+h)−u(x) 那一组，所以 u' 乘的是 v。
 */
export function deriveQuotientFromDefinition(uStr, vStr) {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "F'(x) = lim[h→0] (F(x+h) − F(x)) / h,   F = u/v",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入并通分',
    expr: '= lim[h→0] [ u(x+h)v(x) − u(x)v(x+h) ] / [ h·v(x+h)v(x) ]',
    why: '两个分数相减先通分，分母变成 v(x+h)v(x)。这一步之后分子是两项相减，可以开始断',
    key: 'quotient_rule|商法则',
  });

  steps.push({
    title: '一、减一项、加一项',
    expr: '= lim[h→0] { v(x)[u(x+h)−u(x)] − u(x)[v(x+h)−v(x)] } / [ h·v(x+h)v(x) ]',
    why: '和乘积法则同一个动作：分子里插进 u(x)v(x)。'
       + '前一组只有 u 在变，后一组只有 v 在变',
    key: 'quotient_rule|商法则',
  });

  steps.push({
    title: '二、拆成两个差商',
    expr: "= lim[h→0] { v(x)·(u(x+h)−u(x))/h − u(x)·(v(x+h)−v(x))/h } / [ v(x+h)v(x) ]",
    why: '两个括号除以 h，各自是 u 和 v 的差商。注意谁配谁：v 乘的是 u 的差商',
    key: 'quotient_rule|商法则',
  });

  steps.push({
    title: '三、取极限 h→0',
    expr: "= [ v(x)·u'(x) − u(x)·v'(x) ] / v(x)²",
    why: 'u 可导必连续，两个差商各自收敛；分母 v(x+h)v(x) → v(x)²。'
       + '分子的顺序就是这么来的 —— u\' 乘 v 在前，u 乘 v\' 在后，不是背下来的',
    key: 'quotient_rule|商法则',
  });

  const r = {
    ok: true,
    steps,
    concl: "(u'v − uv')/v²",
    statement: "(u/v)' = (u'v − u·v') / v²",
    roots: ['derivative|导数', 'quotient_rule|商法则', 'product_rule|乘积求导法则'],
    meta: ['chain_rule|链式法则'],
    no_crosscheck: '商法则只有这一条路，但它不是新的 —— 是乘积法则加通分。'
      + '换句话说它的可靠性继承自乘积法则，而乘积法则那一步的每一步都是等号。',
  };

  if (uStr && vStr) {
    const du = safeD(uStr), dv = safeD(vStr);
    if (du && dv) {
      r.instance = {
        u: uStr, v: vStr, du, dv,
        expr: `(${wrap(du)}·(${vStr}) − (${uStr})·${wrap(dv)}) / (${vStr})²`,
      };
    }
  }
  return r;
}

/** 是不是 w^(−1)？是的话这个节点在式子里就是个分母 */
function isInvPower(n) {
  if (!n || n.t !== '^') return false;
  const e = simp(n.b);
  if (!isNum(e)) return false;
  return e.v.d === 1 && e.v.n === -1;
}

/**
 * 给因子加括号。
 *   dv 可能是「-1/(x^2)」这种以减号开头的式子，直接拼成 `(x^2)·-1/(x^2)` 会被读成减号。
 *   显示层不解决歧义，数学就白算了。
 */
function wrap(s) {
  return /[+\-−]/.test(s) ? `(${s})` : s;
}

/** 子表达式求导。求不出来就返回 null —— 调用方据此决定要不要给具体结果 */
function safeD(src) {
  try {
    const r = d(src, 'x', { remember: false });
    return r.text;
  } catch { return null; }
}

/**
 * 正切 tan(x) 的定义推导 —— 它没有自己的定义式，全靠「tan = sin/cos」加商法则。
 *
 * 所以这条推导的性质和前面几条都不同：
 *   幂函数、根号、sin、e^x 都是从 f'(x)=lim[...]/h 开始算的；
 *   tan 是从「tan 的定义（比值）」出发，再套已经证过的商法则。
 *   它不是在证一个新东西，是在把已知的两块拼起来。
 */
export function deriveTanFromDefinition() {
  const steps = [];

  steps.push({
    title: '出发：tan 是比值',
    expr: 'tan(x) = sin(x) / cos(x)',
    why: 'tan 没有独立的定义式，它的定义就是正弦除余弦。所以求它的导数，等于求一个商的导数',
    key: 'tangent_function|正切',
  });

  steps.push({
    title: '一、套商法则',
    expr: "= [ cos(x)·(sin x)' − sin(x)·(cos x)' ] / cos²(x)",
    why: note('quotient_rule|商法则') || "(u/v)' = (u'v − uv')/v²",
    key: 'quotient_rule|商法则',
  });

  steps.push({
    title: '二、代入 sin、cos 的导数',
    expr: '= [ cos(x)·cos(x) − sin(x)·(−sin(x)) ] / cos²(x)',
    why: "sin' = cos，cos' = −sin（这两条各自有从定义出发的推导）。"
       + '注意第二个负号：商法则第二项本来就是减，cos 的导数又带一个负，两个负号抵成加',
    key: 'tangent_rule|正切求导法则',
  });

  steps.push({
    title: '三、整理分子',
    expr: '= ( cos²x + sin²x ) / cos²(x)',
    why: '两个负号相抵，−sin·(−sin) = +sin²',
    key: 'tangent_rule|正切求导法则',
  });

  steps.push({
    title: '四、用平方和公式收尾',
    expr: '= 1 / cos²(x)',
    why: note('pythagorean_identity|平方和公式') || 'sin²x + cos²x = 1',
    key: 'pythagorean_identity|平方和公式',
  });

  return {
    ok: true,
    steps,
    concl: '1/cos²(x)',
    statement: "(tan x)' = 1/cos²x = sec²x",
    roots: ['tangent_function|正切', 'quotient_rule|商法则',
            'sine_rule|正弦求导法则', 'cosine_rule|余弦求导法则',
            'pythagorean_identity|平方和公式'],
    meta: ['chain_rule|链式法则'],
    no_crosscheck: 'tan 只有这一条路 —— 从「tan = sin/cos」加商法则拼出来。'
      + '另一条路（用 tan 的和角公式从定义直接算）要 tan 的和角公式，库里还没有。'
      + '但这条链上每一块都有独立来源：商法则自己推过，sin 和 cos 各自从定义推过，平方和是恒等式。',
  };
}

/**
 * 常用对数 log(x) 的定义推导。
 *
 * 这条有个意外的好消息：它**有对账**，而且是两条真正独立的路。
 *   路一（本函数走的）：从差商硬算，用对数律合并 + 换元 + 重要极限。
 *   路二（crosscheck 里写的）：换底公式 log x = ln x / ln10，再套 ln 的导数。
 *   两条路的起点完全不同 —— 一条从 f'(x)=lim[...]/h，一条从「log 和 ln 是同一个函数差个常数倍」。
 *   撞在同一个 1/(x·ln10) 上，才算验出来。
 *
 * 顺带说一句：这条路顺便解释了 ln10 是从哪来的。
 *   它不是凭空冒出来的常数，是 lim[t→0] log(1+t)/t 这个极限的值 —— 而这个值
 *   等于 ln10，正是因为 log 和 ln 差一个 ln10 倍。
 */
export function deriveLogFromDefinition() {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入',
    expr: '= lim[h→0] [ log(x+h) − log(x) ] / h',
    why: '把 f(x) = log x 代进去。h→0 时分子分母同时归零，还是 0/0',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、对数律合并',
    expr: '= lim[h→0] log( (x+h)/x ) / h = lim[h→0] log(1 + h/x) / h',
    why: note('logarithm_law|对数律') || '两个对数相减等于相除的对数',
    key: 'logarithm_law|对数律',
  });

  steps.push({
    title: '二、换元 t = h/x',
    expr: '= lim[t→0] log(1+t) / (t·x) = (1/x) · lim[t→0] log(1+t)/t',
    why: note('substitution|代入') || 'h→0 时 t→0，1/x 是常数可以提出极限。'
       + '换元的意义在于把「跟着 x 走的 h」变成「独立的新变量 t」—— 剩下的极限就跟 x 无关了',
    key: 'substitution|代入',
  });

  steps.push({
    title: '三、log 换成 ln',
    expr: '= (1/x) · (1/ln10) · lim[t→0] ln(1+t)/t',
    why: note('change_of_base|换底公式') || 'log(1+t) = ln(1+t)/ln10。'
       + '这一步只是把底数 10 换成 e，值没变 —— 因为两边都除以同一个 ln10',
    key: 'change_of_base|换底公式',
  });

  steps.push({
    title: '四、代重要极限',
    expr: '= (1/x)·(1/ln10)·1 = 1/(x·ln10)',
    why: note('basic_limit_exp|重要极限（(e^h−1)/h）') || 'lim[t→0] ln(1+t)/t = 1',
    key: 'basic_limit_exp|重要极限（(e^h−1)/h）',
  });

  return {
    ok: true,
    steps,
    concl: '1/(x·ln10)',
    statement: "(log x)' = 1/(x·ln10)    （x > 0）",
    crosscheck: { via: 'change_of_base|换底公式',
      expr: "log x = ln x / ln10 ⇒ (log x)' = (1/x)/ln10 = 1/(x·ln10)", same: true },
    roots: ['derivative|导数', 'logarithm_law|对数律', 'substitution|代入',
            'change_of_base|换底公式', 'basic_limit_exp|重要极限（(e^h−1)/h）'],
    meta: ['chain_rule|链式法则'],
    caveat: 'x > 0。log 的定义域只有正数，0 和负数处谈不上导数 —— 不是「不存在」，是「没定义」。',
    generalize: "底数换成 a：(log_a x)' = 1/(x·ln a)。ln a 就是 lim[t→0] log_a(1+t)/t 的值。"
      + '底数换多少都不改变形状，只改变高低 —— 这就是为什么自然对数「自然」：ln e = 1，那个尾巴没了。',
  };
}

/**
 * 和差法则 (u ± v)' = u' ± v' 的定义推导。
 *
 * 这条跟前一条（乘积法则）放在一起看，能看出一个很硬的事实：
 *   **加法一步就拆开，乘法得靠「减一项加一项」硬造。**
 *
 * 原因只有一个：差商是「先相减、再除以 h」。
 *   而「相减」对加法是分配的 —— (a+b) − (c+d) = (a−c) + (b−d)，一步到位；
 *   对乘法不分配 —— (a+b)(c+d) 展开成四项，混在一起，分不出谁在变。
 *
 * 所以「为什么加法好算、乘法难算」不是运气，是分配律管到哪、管不到哪。
 */
export function deriveSumFromDefinition(uStr, vStr) {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "F'(x) = lim[h→0] (F(x+h) − F(x)) / h,   F = u ± v",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '代入并重排',
    expr: '= lim[h→0] { [u(x+h)−u(x)] ± [v(x+h)−v(x)] } / h',
    why: '这一步没有任何技巧 —— 减法对加法是分配的：(a+b)−(c+d) = (a−c)+(b−d)。'
       + '差商天然就断成两组，不需要像乘积法则那样先插一项',
    key: 'sum_rule|和差求导法则',
  });

  steps.push({
    title: '一、拆成两个差商',
    expr: '= lim[h→0] (u(x+h)−u(x))/h ± lim[h→0] (v(x+h)−v(x))/h',
    why: '两个极限都存在，所以极限可以逐项取。两个括号各自就是 u 和 v 的差商',
    key: 'sum_rule|和差求导法则',
  });

  steps.push({
    title: '二、取极限 h→0',
    expr: "= u'(x) ± v'(x)",
    why: '两个差商各自收敛到 u\' 和 v\'',
    key: 'sum_rule|和差求导法则',
  });

  const r = {
    ok: true,
    steps,
    concl: "u' ± v'",
    statement: "(u ± v)' = u' ± v'",
    roots: ['derivative|导数', 'sum_rule|和差求导法则'],
    meta: ['chain_rule|链式法则'],
    no_crosscheck: '和差法则只有这一条路，但它根本不需要第二条 —— 它没有「证得对不对」的余地：'
      + '减法对加法分配是算术恒等式，逐项取极限用的是极限的四则运算。'
      + '全程没有一步是选的，都是必须的。',
  };

  if (uStr && vStr) {
    const du = safeD(uStr), dv = safeD(vStr);
    if (du && dv) {
      // 代入结果要真算，不能拼字符串。
      //   拼出来的 `3x^2 + 0` 数学上没错，但那个 0 会让读者以为漏了什么 ——
      //   实际上它是有意义的：它正是「常数项导数为 0，这一项消失了」的证据。
      //   所以化简掉，另用 note 说明它去哪了。
      const joined = show(simp(ADD(parse(du), parse(dv))));
      r.instance = {
        u: uStr, v: vStr, du, dv, expr: joined,
        vanished: [du, dv].map((x, i) => (x === '0' ? (i === 0 ? uStr : vStr) : null)).filter(Boolean),
      };
    }
  }
  return r;
}

/**
 * 数乘 (c·u)' = c·u' 的定义推导。
 *
 * 它其实是和差法则的特例（把 c 看成 c 次相加），但单独说更清楚：
 *   常数在差商里可以直接提出来 —— (cu(x+h) − cu(x))/h = c·(u(x+h)−u(x))/h。
 *   提取是因为乘法对减法分配，跟和差法则里「减法对加法分配」是同一个分配律，只是换了一边。
 */
export function deriveConstMulFromDefinition(cStr, uStr) {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "F'(x) = lim[h→0] (F(x+h) − F(x)) / h,   F = c·u",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });

  steps.push({
    title: '一、提出常数',
    expr: '= lim[h→0] c·(u(x+h)−u(x))/h',
    why: 'c 是常数，跟 h 无关，可以从分子里提出来。'
       + '这一步能成，是因为乘法对减法分配 —— 跟和差法则用的是同一个分配律',
    key: 'constant|常数',
  });

  steps.push({
    title: '二、取极限 h→0',
    expr: "= c·u'(x)",
    why: '常数可以提到极限外面；剩下的括号就是 u 的差商',
    key: 'constant|常数',
  });

  const r = {
    ok: true,
    steps,
    concl: "c·u'",
    statement: "(c·u)' = c·u'",
    roots: ['derivative|导数', 'constant|常数'],
    meta: ['chain_rule|链式法则'],
    no_crosscheck: '数乘只有这一条路。它和和差法则共用同一个理由 —— 分配律，只是分配在乘法的不同一边。',
  };

  if (cStr && uStr) {
    const du = safeD(uStr);
    if (du) r.instance = { c: cStr, u: uStr, du,
      expr: show(simp(MUL(parse(cStr), parse(du)))) };
  }
  return r;
}

/**
 * 链式法则 (f(g(x)))' = f'(g(x))·g'(x) 的定义推导。
 *
 * 这条跟前九条都不是一个级别的东西：前面那些都是「某类函数的求导法则」，
 *   这一条是「怎么把两条法则接起来」。所以它的证明方式也不同 ——
 *   它不展开任何一个具体函数，而是证明「复合」这个动作本身可以拆。
 *
 * 核心是一个换元：令 k = g(x+h) − g(x)，也就是内层的增量。
 *   外层的变化量正好是 f 在 g(x) 到 g(x)+k 之间的差，所以差商能断成两段：
 *   前一段是 f 在 g(x) 处的差商，后一段是 g 在 x 处的差商。
 *
 * **但这条路有个漏洞，多数教材直接跳过：k 可能等于 0，那就不能拿它做分母。**
 *   补救分两种情形：
 *     - 若 g 在 x 附近恒为常数，则 g'(x) = 0，F 也是常数，F' = 0，两边都是 0，成立；
 *     - 若 g 不恒为常数，则 h 足够小时 k ≠ 0，除法合法。
 *   漏洞能补，但必须说出来。不说，就等于假装证明是完整的。
 */
export function deriveChainFromDefinition(fStr, gStr) {
  const steps = [];

  steps.push({
    title: '定义',
    expr: "F(x) = f(g(x)),   F'(x) = lim[h→0] [f(g(x+h)) − f(g(x))] / h",
    why: note('composite_function|复合函数') || '复合函数：一个函数套在另一个函数里',
    key: 'composite_function|复合函数',
  });

  steps.push({
    title: '一、换元 k = g(x+h) − g(x)',
    expr: '= lim[h→0] [ f(g(x)+k) − f(g(x)) ] / h',
    why: 'k 就是内层的增量。外层的变化量正好是 f 在 g(x) 到 g(x)+k 之间的差 —— '
       + '这个换元把「复合函数的变化」翻译成「外层的差 + 内层的差」',
    key: 'chain_rule|链式法则',
  });

  steps.push({
    title: '二、拆成两段',
    expr: '= lim[h→0] { [f(g(x)+k) − f(g(x))]/k · [g(x+h) − g(x)]/h }',
    why: '分子分母同乘同除 k（k≠0 时合法，k=0 的情形见下方边界）。'
       + '前一段是 f 在 g(x) 处的差商，后一段是 g 在 x 处的差商 —— '
       + '两条法则在这里接上了',
    key: 'chain_rule|链式法则',
  });

  steps.push({
    title: '三、前一段 → f\'(g(x))',
    expr: 'lim[k→0] [f(g(x)+k) − f(g(x))]/k = f\'(g(x))',
    why: '这就是「f 在 g(x) 处的导数」的定义，只是把自变量写成了 g(x)+k',
    key: 'chain_rule|链式法则',
  });

  steps.push({
    title: '四、k→0 这一步靠「可微必连续」',
    expr: 'h→0 ⇒ g(x+h) → g(x) ⇒ k → 0',
    why: note('differentiable|可微') || 'g 可微 ⇒ g 连续 ⇒ g(x+h) → g(x)',
    key: 'differentiable|可微',
  });

  steps.push({
    title: '五、后一段 → g\'(x)',
    expr: "lim[h→0] [g(x+h) − g(x)]/h = g'(x)",
    why: '这就是 g 的导数的定义，原样',
    key: 'chain_rule|链式法则',
  });

  steps.push({
    title: '六、合起来',
    expr: "F'(x) = f'(g(x)) · g'(x)",
    why: '两个极限各自存在，乘积的极限等于极限的乘积',
    key: 'chain_rule|链式法则',
  });

  const r = {
    ok: true,
    steps,
    concl: "f'(g(x))·g'(x)",
    statement: "(f(g(x)))' = f'(g(x))·g'(x)",
    roots: ['composite_function|复合函数', 'chain_rule|链式法则',
            'differentiable|可微', 'continuous|连续'],
    caveat: '这条路有个漏洞，多数教材跳过：k 可能等于 0，那就不能拿它做分母。'
      + '补救分两种情形 —— 若 g 在 x 附近恒为常数，则 g\'(x)=0，F 也是常数，F\'=0，两边都是 0，成立；'
      + '若 g 不恒为常数，则 h 足够小时 k≠0，除法合法。漏洞能补，但不说出来就等于假装证明完整。',
    no_crosscheck: '链式法则只有这一条路 —— 它是元法则，证明的是「复合这个动作可以拆」，'
      + '不是某个具体函数的求导。另一条路（Carathéodory 形式：可微 ⇔ f(x)−f(a)=φ(x)(x−a) 且 φ 连续）'
      + '能绕开 k=0 的漏洞，但它要先证那个等价刻画，库里没有。',
  };

  // 落到具体式子：外层导数用 d() 在占位变量上算出来，再把占位变量替换成内层
  if (fStr && gStr) {
    const outerD = safeDOn(`${fStr}(t)`, 't');
    const innerD = safeD(gStr);
    if (outerD && innerD) {
      // 代入结果交给引擎真算，不拼字符串。
      //   拼出来的 1/sin(x)·cos(x) 读成 1/(sin·cos) 还是 (1/sin)·cos？两回事。
      //   拼出来的 e^x^2 更糟，直接是 (e^x)^2 的意思。
      //   这类歧义在数学上全对、在阅读上全错 —— 上一轮已经栽过一次，不再拼。
      const whole = fStr === 'exp' ? `e^(${gStr})` : `${fStr}(${gStr})`;
      const full = safeD(whole);
      r.instance = {
        f: fStr, g: gStr,
        outerD, innerD,
        expr: full || `${wrap(outerD.replace(/\bt\b/g, `(${gStr})`))}·${wrap(innerD)}`,
      };
    }
  }
  return r;
}

/** 在指定变量上求导。用来算「外层函数的导数长什么样」 */
function safeDOn(src, v) {
  try { return d(src, v, { remember: false }).text; } catch { return null; }
}

/**
 * 一般幂 u^v 的定义推导（底和指数都在变，比如 x^x）。
 *
 * 它不能套幂法则（那只管常数指数），也不能套指数法则（那只管常数底）。
 *   出路是先把它变回指数：u^v = e^(v·ln u)。变完之后外层是干净的指数函数，
 *   里面是一个乘积 —— 链式法则加乘积法则就能拆开。
 *
 * 所以这条推导不是新东西，是「指数恒等式 + 链式 + 乘积」三个已知部件的组装。
 */
export function deriveGeneralPowerFromDefinition(uStr, vStr) {
  const steps = [];

  steps.push({
    title: '一、幂变指数',
    expr: `${uStr}^${vStr} = e^(${vStr}·ln(${uStr}))`,
    why: note('exponential_identity|指数恒等式') || 'a^b = e^(b·ln a)',
    key: 'exponential_identity|指数恒等式',
  });

  steps.push({
    title: '二、套链式法则',
    expr: `= e^(${vStr}·ln(${uStr})) · (${vStr}·ln(${uStr}))'`,
    why: '外层是指数函数，它的导数还是自己；乘上内层的导数',
    key: 'chain_rule|链式法则',
  });

  steps.push({
    title: '三、内层用乘积法则',
    expr: `(${vStr}·ln(${uStr}))' = ${vStr}'·ln(${uStr}) + ${vStr}·(${uStr}'/${uStr})`,
    why: note('product_rule|乘积求导法则') || "(uv)' = u'v + uv'",
    key: 'product_rule|乘积求导法则',
  });

  steps.push({
    title: '四、代回去',
    expr: `= ${uStr}^${vStr} · (${vStr}'·ln(${uStr}) + ${vStr}·${uStr}'/${uStr})`,
    why: 'e^(v·ln u) 换回 u^v，省得留着',
    key: 'exponential_identity|指数恒等式',
  });

  const r = {
    ok: true,
    steps,
    concl: "u^v·(v'·ln u + v·u'/u)",
    statement: "(u^v)' = u^v · (v'·ln u + v·u'/u)",
    roots: ['exponential_identity|指数恒等式', 'chain_rule|链式法则',
            'product_rule|乘积求导法则', 'derivative|导数'],
    no_crosscheck: '一般幂只有这一条路 —— 幂法则要求指数是常数，指数法则要求底是常数，'
      + '两边都在变时两条都用不上，只能先变回指数。'
      + '它的可靠性来自三个已知部件的可靠性，不是来自第二条路。',
  };

  if (uStr && vStr) {
    const du = safeD(uStr), dv = safeD(vStr);
    if (du && dv) {
      // 拼字符串会留下 1·ln(x) 这种没化简的东西，读者得自己算一遍才知道等于 ln(x)。
      //   代入结果交给引擎化简 —— 显示层只负责印，不负责算。
      const built = `(${uStr})^(${vStr}) * ((${dv})*ln(${uStr}) + (${vStr})*(${du})/(${uStr}))`;
      let expr = built;
      try { expr = show(simp(parse(built))); } catch { /* 化简失败就留原样，不静默吞掉 */ }
      r.instance = { u: uStr, v: vStr, du, dv, expr };
    }
  }
  return r;
}

/**
 * 反三角：arcsin / arccos / arctan。
 *
 * 这三条跟前面所有法则都不一样 —— 它们的推导起点不是差商，也不是某条已知法则的拼接，
 * 而是「反函数」这个关系本身。
 *
 *   y = arcsin x   ⇔   x = sin y
 *
 * 换一个看的方向，把「y 关于 x」换成「x 关于 y」，问题就变成求 sin 的导数 —— 那是已经推过的。
 * 代价是要把 dx/dy 翻回 dy/x，而这个「翻」本身要证，靠的是链式法则。
 *
 * 所以这条链的完整依赖是：反三角 ← 反函数求导 ← 链式法则 ← 可微必连续。
 * 四个环节缺一个，arcsin 的导数就断在那里。
 */
export function deriveInverseTrigFromDefinition(which) {
  const CFG = {
    asin: {
      orig: 'sin', dxdy: 'cos(y)',
      range: '[−π/2, π/2]', rangeWhy: '正弦是周期的 —— 一个函数值对应无穷多个角，'
        + '不划一段范围，arcsin 就不是函数。选 [−π/2, π/2] 是因为这段包含 0、连续、且覆盖正弦的全部取值',
      step5: '= 1 / cos y',
      signTitle: '四、换成 x，取正根', signExpr: '= 1/√(1−x²)',
      conv: 'cos y = √(1 − sin²y) = √(1 − x²)',
      convWhy: '平方和公式 sin²y + cos²y = 1 解出 cos y。但开方要定正负 —— '
        + '这正是主值范围起作用的地方：在 [−π/2, π/2] 上 cos y ≥ 0，所以取正根。'
        + '不限定范围，根号前就得挂 ±，导数就成了两个值，那就不是函数了',
      signStep: null,
      concl: '1/√(1−x²)',
      domain: 'x ∈ (−1, 1)',
      domainWhy: '两个端点处 cos y = 0，分母为零，导数发散 —— 不是「不存在」，是「无穷大」。'
        + '这和反函数求导法则的前提正好对上：f\'(y) 不能为零，而 sin 在 ±π/2 处的导数恰好是零',
      caveat: 'x ∈ (−1, 1)，开区间。±1 处 cos y = 0，分母为零，导数发散到无穷 —— '
        + '不是「没有定义」而是「无穷大」，两种说法不能混。这也和反函数求导的前提对上：'
        + 'f\'(y) 不能为零，而 sin 在 ±π/2 处导数恰好为零。',
      key: 'asin_rule|反正弦求导法则',
      fnKey: 'arcsine|反正弦',
      roots: ['inverse_function_rule|反函数求导法则', 'chain_rule|链式法则',
              'sine_rule|正弦求导法则', 'pythagorean_identity|平方和公式',
              'principal_value|主值范围', 'inverse_trig|反三角函数'],
    },
    acos: {
      orig: 'cos', dxdy: '−sin(y)',
      range: '[0, π]', rangeWhy: '余弦也是周期的。选 [0, π] 而不是 [−π/2, π/2]，'
        + '是因为余弦在 [0, π] 上从 1 单调降到 −1，正好扫过全部取值',
      step5: '= −1 / sin y',
      signTitle: '四、换成 x，负号留下', signExpr: '= −1/√(1−x²)',
      conv: 'sin y = √(1 − cos²y) = √(1 − x²)',
      convWhy: '平方和公式解出 sin y，同样要定正负。在 [0, π] 上 sin y ≥ 0，取正根。'
        + '注意分母本身已经带一个负号了 —— 那是余弦的导数',
      signStep: '别漏掉那个负号：dx/dy = −sin y，负号在分子上，'
        + '所以整个结果比 arcsin 多一个负号。这也是 arccos 单调递减、arcsin 单调递增的原因',
      concl: '−1/√(1−x²)',
      domain: 'x ∈ (−1, 1)',
      domainWhy: '同 arcsin：端点处 sin y = 0，分母为零，导数发散',
      caveat: 'x ∈ (−1, 1)，开区间。±1 处 sin y = 0，分母为零，导数发散 —— 同 arcsin。'
        + '注意整个结果是负的：arccos 单调递减，而 arcsin 单调递增，两条曲线的斜率互为相反数。',
      key: 'acos_rule|反余弦求导法则',
      fnKey: 'arccosine|反余弦',
      roots: ['inverse_function_rule|反函数求导法则', 'chain_rule|链式法则',
              'cosine_rule|余弦求导法则', 'pythagorean_identity|平方和公式',
              'principal_value|主值范围', 'inverse_trig|反三角函数'],
    },
    atan: {
      orig: 'tan', dxdy: '1/cos²(y)',
      range: '(−π/2, π/2)', rangeWhy: '正切在每个长度为 π 的区间上都单调，取开区间 (−π/2, π/2) '
        + '正好扫过全体实数。端点是开区间 —— 那里正切本身就没定义',
      step5: '= cos²y',
      simplifyNote: '。1/(1/cos²y) 就是 cos²y —— 分母的分母翻上来',
      signTitle: '四、换成 x，根号没出现', signExpr: '= 1/(1+x²)',
      conv: '1/cos²y = 1 + tan²y = 1 + x²',
      convWhy: '平方和公式两边除以 cos²y：tan²y + 1 = 1/cos²y。'
        + '这一步不需要开方，所以没有正负号问题 —— 这也解释了为什么 arctan 的导数里没有根号',
      signStep: '1 + tan²y 恒为正，分母永远不为零 —— '
        + '这就是 arctan 对全体实数都可导的原因',
      concl: '1/(1+x²)',
      domain: 'x ∈ ℝ',
      domainWhy: '分母 1+x² 恒大于零，处处不为零，所以全体实数上都有导数。'
        + '这也是它跟 arcsin/arccos 最明显的区别',
      caveat: 'x ∈ ℝ，全体实数都有导数。分母 1 + x² 恒大于零，永远不会是零 —— '
        + '这是它跟 arcsin/arccos 最根本的区别。另外它没有根号：因为换算时用的是 '
        + '1/cos²y = 1 + tan²y 这条不含开方的恒等式。',
      key: 'atan_rule|反正切求导法则',
      fnKey: 'arctangent|反正切',
      roots: ['inverse_function_rule|反函数求导法则', 'chain_rule|链式法则',
              'tangent_rule|正切求导法则', 'pythagorean_identity|平方和公式',
              'inverse_trig|反三角函数'],
    },
  };
  const c = CFG[which];
  if (!c) return { ok: false, why: `反三角只有 asin / acos / atan，没有 ${which}` };

  const steps = [];
  steps.push({ title: '出发：换一个看的方向',
    expr: `y = ${which}(x)   ⇔   x = ${c.orig}(y),   y ∈ ${c.range}`,
    why: `${which} 是 ${c.orig} 的反函数 —— 把输入输出对调。`
       + `所以「求 ${which} 的导数」可以改写成「已知 x = ${c.orig}(y)，求 dy/dx」。`
       + `为什么非得这样？因为 ${c.orig} 的导数我们已经推过了，而 ${which} 没有差商可算 —— `
       + `它的定义就是「反过来的 ${c.orig}」。`,
    key: c.fnKey });
  steps.push({ title: '主值范围不是可选项',
    expr: `y ∈ ${c.range}`,
    why: c.rangeWhy + '。不定范围，开方时根号前就得挂 ±，导数就成了两个值 —— 那就不是函数了。'
       + '所以主值范围不是技术细节，它决定了最后一步取正根还是负根',
    key: 'principal_value|主值范围' });

  steps.push({ title: '一、反函数求导法则',
    expr: 'x = f(y)  ⇒  dy/dx = 1 / (dx/dy)',
    why: '这条不是定义、也不是新公理，三行就能推出来：'
       + '① 两边对 x 求导，左边 dx/dx = 1；'
       + '② 右边按链式法则得 f\'(y)·dy/dx；'
       + '③ 所以 1 = f\'(y)·dy/dx，即 dy/dx = 1/f\'(y)。'
       + '注意它用的就是链式法则 —— 反函数求导不是独立的一条路，是链式法则的推论',
    key: 'inverse_function_rule|反函数求导法则' });

  steps.push({ title: '二、算 dx/dy',
    expr: `dx/dy = ${c.dxdy}`,
    why: `${c.orig} 的导数已经单独推过（从差商出发），这里直接用。`
       + `所以 dy/dx = 1 / (${c.dxdy})`,
    key: 'inverse_function_rule|反函数求导法则' });

  steps.push({ title: '三、先写成倒数',
    expr: c.step5,
    why: `反函数求导法则给的是 dy/dx = 1/(dx/dy)，而 dx/dy = ${c.dxdy}，`
       + `所以 dy/dx = 1 / (${c.dxdy})${c.simplifyNote || ''}。但分母里还是 y —— `
       + `答案不能停在 y 上，得换成 x 的表达式`,
    key: 'inverse_function_rule|反函数求导法则' });

  steps.push({ title: c.signTitle, expr: c.signExpr,
    why: c.convWhy + (c.signStep ? '。' + c.signStep : ''), key: c.key });

  steps.push({ title: '五、结论与定义域',
    expr: `(${which} x)' = ${c.concl},   ${c.domain}`,
    why: c.domainWhy,
    key: c.key });

  const r = {
    ok: true, steps,
    concl: c.concl,
    statement: `(${which} x)' = ${c.concl}    （${c.domain}）`,
    roots: c.roots,
    caveat: c.caveat,
    no_crosscheck: `这条只有一条路：反函数关系。`
      + `另一条可能的通路是用 ${c.orig} 的和角公式从差商硬算 —— 但那要先有 ${c.orig} 的和角公式，库里还没有。`
      + `可靠性不来自第二条路，来自链条上每一块都独立验过：`
      + `链式法则（自己推过）、${c.orig} 的导数（从差商推过）、平方和公式（恒等式）、主值范围（定号依据）。`,
  };
  return r;
}

/** 式子里含不含变量 v */
function hasVar(n, v) {
  if (!n) return false;
  if (n.t === 'v') return n.n === v;
  if (n.t === 'n') return false;
  return hasVar(n.a, v) || hasVar(n.b, v);
}

/** 从 AST 认出 x^n 这种形式，返回 n；认不出返回 null */
export function asPowerOfX(ast, v = 'x') {
  if (!ast) return null;
  if (ast.t === 'v' && ast.n === v) return 1;              // x 本身 = x^1
  if (ast.t === '^' && ast.a && ast.a.t === 'v' && ast.a.n === v) {
    if (isNum(ast.b)) return ast.b.v.d === 1 ? ast.b.v.n : null;   // 只认整数指数
    if (ast.b.t === 'v') {
      // x^n 里的 n 是参数 —— 对 x 求导时它当常数，幂法则成立。
      // x^x 里的 x 是变量本身 —— 底和指数一起变，幂法则根本不适用，
      //   硬套会得到 x·x^(x−1)，而正确的是 x^x·(ln x + 1)。差得很远。
      return ast.b.n === v ? null : ast.b.n;
    }
  }
  return null;
}

/** 义原库里有没有这一条？回归用它查「对账标签指向的东西是否真的存在」 */
export function hasSememe(k) { return !!note(k); }

/** 对外：给一个式子，能推就推，推不了就说为什么 */
export function deriveFromDefinition(src, v = 'x') {
  let ast;
  try { ast = parse(src); } catch (e) { return { ok: false, why: `看不懂：${e.message}` }; }

  // ── 复合：这几条必须放在单函数分支之前 ──
  //   单函数分支（sin/ln/sqrt…）认的是「内层就是 x」，内层一旦不是 x，就得先过链式。

  // f(g(x))，内层不是 x
  if (ast.t === 'f' && !(ast.a.t === 'v' && ast.a.n === v)) {
    const r = deriveChainFromDefinition(ast.n, show(ast.a));
    if (r.ok) r.source = src;
    return r;
  }

  // e^(h(x))，指数不是 x —— 外层是指数函数
  if (ast.t === '^' && ast.a.t === 'v' && ast.a.n === 'e'
      && !(ast.b.t === 'v' && ast.b.n === v)) {
    const r = deriveChainFromDefinition('exp', show(ast.b));
    if (r.ok) r.source = src;
    return r;
  }

  // u^v，底和指数都在变（x^x）。幂法则管不了（指数不是常数），
  //   指数法则也管不了（底不是常数），只能先变回 e^(v·ln u)。
  //   注意判据是「两边都含 v」—— x^3 只有底含，sin(x)^2 只有底含，都不该进来。
  if (ast.t === '^' && hasVar(ast.a, v) && hasVar(ast.b, v)) {
    const r = deriveGeneralPowerFromDefinition(show(ast.a), show(ast.b));
    if (r.ok) r.source = src;
    return r;
  }

  // 常用对数：log 和 lg 是同一个东西（都指底 10）
  if (ast.t === 'f' && (ast.n === 'log' || ast.n === 'lg')
      && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveLogFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }

  // 反三角：arcsin / arccos / arctan。内层就是 x 的情况。
  //   内层不是 x（比如 asin(x^2)）会被上面的复合分支截走 —— 那里外层求导会
  //   走义原库的 form 模板，内层再递归，两条路都对。
  if (ast.t === 'f' && ['asin', 'acos', 'atan'].includes(ast.n)
      && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveInverseTrigFromDefinition(ast.n);
    if (r.ok) r.source = src;
    return r;
  }

  // 和差：F = u ± v。加法一步就拆开，不需要任何技巧
  if (ast.t === '+' || ast.t === '-') {
    const r = deriveSumFromDefinition(show(ast.a), show(ast.b));
    if (r.ok) r.source = src;
    return r;
  }

  // 数乘：一边是常数。放在乘积之前 —— c·u 不该套乘积法则，
  //   套了会得到 c'·u + c·u'，而 c'=0，白算一遍还多印一项
  if (ast.t === '*' && (ast.a.t === 'n' || ast.b.t === 'n')) {
    const c = ast.a.t === 'n' ? ast.a : ast.b;
    const u = ast.a.t === 'n' ? ast.b : ast.a;
    const r = deriveConstMulFromDefinition(show(c), show(u));
    if (r.ok) r.source = src;
    return r;
  }

  // 正切：tan 没有自己的定义式，走「sin/cos + 商法则」
  if (ast.t === 'f' && ast.n === 'tan' && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveTanFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }

  // 乘积和除法。
  //   注意：解析器把除法全部改写成 u·v^(−1)，AST 里根本没有 '/' 节点
  //   （x^2/sin(x) 是 x^2 * sin(x)^(−1)）。所以商法则得从乘积分支里认 ——
  //   看见一个负一次方的因子，那个因子就是分母。
  if (ast.t === '*') {
    const inv = isInvPower(ast.b) ? ast.b : (isInvPower(ast.a) ? ast.a : null);
    if (inv && ast.a !== inv) {
      const u = show(inv === ast.b ? ast.a : ast.b);
      const w = show(inv.a);
      const r = deriveQuotientFromDefinition(u, w);
      if (r.ok) r.source = src;
      return r;
    }
    if (ast.a.t !== 'n' && ast.b.t !== 'n') {
      const r = deriveProductFromDefinition(show(ast.a), show(ast.b));
      if (r.ok) r.source = src;
      return r;
    }
  }

  // 指数函数：e^x 和 exp(x) 是同一个东西，走同一条推导
  if (ast.t === '^' && ast.a && ast.a.t === 'v' && ast.a.n === 'e'
      && ast.b.t === 'v' && ast.b.n === v) {
    const r = deriveExpFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }
  if (ast.t === 'f' && ast.n === 'exp' && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveExpFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }
  // 自然对数：只认 ln，不认 log —— log 默认底数 10，推法多一个 ln 10 的因子，另算
  if (ast.t === 'f' && ast.n === 'ln' && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveLnFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }

  // 根号：√x 走有理化那条路，不经过幂法则
  if (ast.t === 'f' && ast.n === 'sqrt' && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveSqrtFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }
  // x^0.5 就是 √x，同一条路。指数写成 1/2 也不该换一套说法。
  if (ast.t === '^' && ast.a && ast.a.t === 'v' && ast.a.n === v && isNum(ast.b)
      && ast.b.v.d === 2 && ast.b.v.n === 1) {
    const r = deriveSqrtFromDefinition();
    if (r.ok) r.source = src;
    return r;
  }

  // 三角函数：sin(x) / cos(x)
  if (ast.t === 'f' && (ast.n === 'sin' || ast.n === 'cos') && ast.a.t === 'v' && ast.a.n === v) {
    const r = deriveTrigFromDefinition(ast.n);
    if (r.ok) r.source = src;
    return r;
  }

  const n = asPowerOfX(ast, v);
  if (n === null) return { ok: false, why: '这条式子的定义推导还没做 —— 目前覆盖 x 的整数次幂、√x、sin/cos/tan、e^x、ln x、log x、乘积、商、和差、数乘、复合、一般幂' };
  const r = derivePowerFromDefinition(n);
  if (r.ok) r.source = src;
  return r;
}

/**
 * 三角函数的定义推导。
 *   和幂函数比，多两步：先用和角公式把 f(x+h) 拆成「含 x 的」和「含 h 的」，
 *   最后取极限时要两个基本极限 —— sin(h)/h→1 和 (cos h−1)/h→0。
 *   这两条原来库里没有，是这一轮补的，不然正弦法则的证明只能停在「依据导数」这句声明上。
 */
export function deriveTrigFromDefinition(fn) {
  if (fn !== 'sin' && fn !== 'cos') return { ok: false, why: `只做 sin / cos，不做 ${fn}` };
  const isSin = fn === 'sin';
  const other = isSin ? 'cos' : 'sin';
  const steps = [];

  steps.push({
    title: '定义',
    expr: "f'(x) = lim[h→0] (f(x+h) − f(x)) / h",
    why: note('derivative|导数') || '导数是差商的极限',
    key: 'derivative|导数',
  });
  steps.push({
    title: '代入',
    expr: `= lim[h→0] (${fn}(x+h) − ${fn}(x)) / h`,
    why: `把 f(x) = ${fn}(x) 代进去`,
    key: 'derivative|导数',
  });

  const sumForm = isSin
    ? 'sin(x+h) = sin(x)·cos(h) + cos(x)·sin(h)'
    : 'cos(x+h) = cos(x)·cos(h) − sin(x)·sin(h)';
  steps.push({
    title: '一、和角公式拆开',
    expr: sumForm,
    why: note('angle_sum_formula|和角公式') || '和角公式',
    key: 'angle_sum_formula|和角公式',
  });

  const expanded = isSin
    ? '= lim[h→0] (sin(x)·cos(h) + cos(x)·sin(h) − sin(x)) / h'
    : '= lim[h→0] (cos(x)·cos(h) − sin(x)·sin(h) − cos(x)) / h';
  steps.push({
    title: '二、代回去',
    expr: expanded,
    why: '分子里含 x 的部分提取出来，含 h 的部分留下',
    key: 'angle_sum_formula|和角公式',
  });

  const grouped = isSin
    ? '= lim[h→0] [ sin(x)·(cos(h) − 1) + cos(x)·sin(h) ] / h'
    : '= lim[h→0] [ cos(x)·(cos(h) − 1) − sin(x)·sin(h) ] / h';
  steps.push({
    title: '三、整理成两个差商',
    expr: grouped,
    why: '关键一步：把 cos(h) − 1 和 sin(h) 各自凑成一个「除以 h 后能取极限」的整块',
    key: 'angle_sum_formula|和角公式',
  });

  const split = isSin
    ? '= sin(x)·lim[h→0](cos(h) − 1)/h + cos(x)·lim[h→0] sin(h)/h'
    : '= cos(x)·lim[h→0](cos(h) − 1)/h − sin(x)·lim[h→0] sin(h)/h';
  steps.push({
    title: '四、拆成两个极限',
    expr: split,
    why: '极限可以逐项取、常数可以提到极限外面 —— 和差求导法则靠的是同一条性质',
    key: 'function_limit|函数极限',
  });

  steps.push({
    title: '五、代基本极限',
    expr: isSin
      ? '= sin(x)·0 + cos(x)·1 = cos(x)'
      : '= cos(x)·0 − sin(x)·1 = −sin(x)',
    why: note('basic_limit_sine|重要极限（sin h / h）') || 'lim sin(h)/h = 1，(cos h − 1)/h → 0',
    key: 'basic_limit_sine|重要极限（sin h / h）',
  });

  return {
    ok: true,
    steps,
    concl: isSin ? 'cos(x)' : '−sin(x)',
    statement: `(${fn}(x))' = ${isSin ? 'cos' : '−sin'}(x)`,
    roots: ['derivative|导数', 'angle_sum_formula|和角公式', 'basic_limit_sine|重要极限（sin h / h）'],
    meta: ['chain_rule|链式法则'],
  };
}
