/**
 * 初等运算 —— 幂、对数、阶乘、排列、组合、子集个数、平均数、二项式系数
 *
 * 这一块原来一条路都没有：`log2(8)`、`2^10`、`A(5,2)`、`5!` 全部答不出，
 *   而它们的公式在义原库里本来就有位置，只是没写 calc。
 *   现在公式落在义原里（pow_value / log_value / fact_value / perm_count /
 *   comb_count / subset_count / mean_value），这里只负责把题面转成义原调用。
 *
 * 为什么单独一个文件：
 *   这些题的输入形状是**符号表达式**（log2(8)、C(5,3)），不是别的板块那种
 *   「中文描述 + 若干数字」。塞进概率板块会让「排列数」和「分布列」两套解析
 *   挤在一个函数里，谁也说不清哪行归谁。
 *
 * 判据一律用形状，不用词表：
 *   题面剥掉「求 / 计算 / 化简」之后，如果整条能被这里的某个模式**吃干净**，
 *   那就是这道题。吃不下就是吃不下 —— 形状判据不会把
 *   「求 y=x^3 的导数」误认成幂运算，因为那条式子后面还跟着「的导数」。
 *   词表做不到这一点：`计算 A(5,2)` 和 `求 2^10` 一个板块词都不带。
 */

import { makeLawSet } from './sememe_law.js';
import { calcLaw, evalExpr } from './sememe_calc.js';

/* ══════════ 零、义原法则 ══════════ */

const LAW = makeLawSet(['pow_', 'log_', 'fact_', 'perm_', 'comb_', 'subset_', 'mean_',
  'quad_', 'func_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawWhy = LAW.lawWhy;

/** 查义原并算。查不到就抛 —— 不许兜底。 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 一、题面清理 ══════════ */

// 前缀动词可以连着出现（「已知求a+b」这种病句真实存在），所以用 + 循环剥。
const PRE = /^((已知|求|计算|化简|试求|则|得|可得|请)\s*)+/;
// 句末标点要剥，但**半角 ! 不剥** —— 它是阶乘符号。
//   剥了之后「计算5!」变成「5」，阶乘题整条消失。
//   全角 ！当标点剥（中文语境里没人用它写阶乘）。
const TRAIL = /[。？?！，,、\s]*$/;

/** 剥掉问句外壳，留下要算的那条式子。 */
function clean(raw) {
  return String(raw)
    .replace(PRE, '')
    .replace(/^(下列|下面)?(式子|表达式|的值)?\s*/, '')
    .replace(TRAIL, '')
    .replace(/[×⋅·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[（]/g, '(').replace(/[）]/g, ')')
    .trim();
}

/** 数字印法：整数不拖小数点。 */
function num(x) {
  if (!Number.isFinite(x)) return String(x);
  if (Math.abs(x - Math.round(x)) < 1e-10) return String(Math.round(x));
  return String(Number(x.toFixed(10)));
}

/* ══════════ 二、各类形状 ══════════ */

/** 对数：log2(8)、log_2(8)、log(8)、ln(e)、lg(100)。
 *
 *  底数省略时按常用对数（lg）算 —— 这是中学教材的约定。
 *  参数可以是表达式（log2(4^2)），所以过一遍 evalExpr 而不是 Number()。 */
function tryLog(s) {
  const m = /^(log|ln|lg)_?(\d+(?:\.\d+)?)?\s*\((.+)\)$/.exec(s);
  if (!m) return null;
  const [, kind, baseStr, argStr] = m;
  let arg;
  try { arg = evalExpr(argStr, {}); } catch { return null; }
  if (!Number.isFinite(arg)) return null;

  let b, label;
  if (kind === 'ln') { b = Math.E; label = `ln(${num(arg)})`; }
  else if (kind === 'lg') { b = 10; label = `lg(${num(arg)})`; }
  else if (baseStr) { b = Number(baseStr); label = `log${num(b)}(${num(arg)})`; }
  else { b = 10; label = `log(${num(arg)})`; }

  const v = calc('log_value', { b, x: arg });
  return {
    ok: true, kind: '对数', text: `${label} = ${num(v)}`, value: v, lawId: 'log_value',
  };
}

/** 幂：2^10、2**10、(-2)^3。
 *
 *  底数允许负号，指数只收整数 —— 分数的幂（4^(1/2)）在实数里可能没定义，
 *  而且它和「开方」是同一件事，该走根式那条路，不该在这里静默变成浮点。 */
function tryPow(s) {
  const m = /^(-?\d+(?:\.\d+)?)\s*(?:\^|\*\*)\s*(-?\d+)$/.exec(s);
  if (!m) return null;
  const b = Number(m[1]), n = Number(m[2]);
  const v = calc('pow_value', { b, n });
  return {
    ok: true, kind: '幂', text: `${num(b)}^${num(n)} = ${num(v)}`, value: v, lawId: 'pow_value',
  };
}

/** 阶乘：5!、0!。
 *
 *  只认纯数字。`(n+1)!` 这种带符号的要先有符号求值，不在这一块 ——
 *  认不出来就返回 null，交给后面的板块，不猜。 */
function tryFact(s) {
  const m = /^(\d+)!$/.exec(s);
  if (!m) return null;
  const n = Number(m[1]);
  const v = calc('fact_value', { n });
  return {
    ok: true, kind: '阶乘', text: `${n}! = ${num(v)}`, value: v, lawId: 'fact_value',
  };
}

/** 排列 / 组合：A(5,2)、C(5,3)、P(5,2)。
 *
 *  三种记号都收 —— A 和 P 都是排列（人教版用 A，有的教材用 P），
 *  学生写哪个都可能。收两种写法比要求用户按教材写更实际。 */
function tryAP(s) {
  const m = /^([ACP])\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)$/.exec(s);
  if (!m) return null;
  const [, kind, nStr, kStr] = m;
  const n = Number(nStr), k = Number(kStr);
  if (kind === 'C') {
    const v = calc('comb_count', { n, k });
    return { ok: true, kind: '组合数', text: `C(${n},${k}) = ${num(v)}`, value: v, lawId: 'comb_count' };
  }
  const v = calc('perm_count', { n, k });
  return { ok: true, kind: '排列数', text: `${kind}(${n},${k}) = ${num(v)}`, value: v, lawId: 'perm_count' };
}

/** 子集个数：集合{1,2,3}的子集个数、{a,b,c}有多少个子集。
 *
 *  元素个数从花括号里数，不从题面文字里猜 ——
 *  「集合{1,2,3}」和「集合 A={1,2,3}」是同一件事，花括号才是元素清单。 */
function trySubset(raw) {
  if (!/子集/.test(raw) || !/个数|多少/.test(raw)) return null;
  const m = /\{([^{}]*)\}/.exec(raw);
  if (!m) return null;
  const body = m[1].trim();
  const n = body === '' ? 0 : body.split(/[,，、]/).filter(x => x.trim() !== '').length;
  const v = calc('subset_count', { n });
  const parts = [`${n} 个元素，每个元素选或不选，共 2^${n} = ${num(v)} 个子集`];
  if (/真子集/.test(raw)) parts.push(`真子集要扣掉自身，2^${n}-1 = ${num(v - 1)} 个`);
  if (/非空/.test(raw)) parts.push(`非空子集要扣掉空集，2^${n}-1 = ${num(v - 1)} 个`);
  return {
    ok: true, kind: '子集个数', text: parts.join('；'), value: v, lawId: 'subset_count',
  };
}

/** 平均数：求1,2,3,4,5的平均数。
 *
 *  数列从题面里抠：连续的「数字 + 分隔符」串。
 *  至少两个数才算数列 —— 一个数的「平均数」是它自己，那种题不存在，
 *  认出来只会抢走「求平均数公式」这类概念题。 */
function tryMean(raw) {
  if (!/平均数|均值|平均分/.test(raw)) return null;
  const m = /(-?\d+(?:\.\d+)?(?:\s*[,，、]\s*-?\d+(?:\.\d+)?)+)/.exec(raw);
  if (!m) return null;
  const xs = m[1].split(/[,，、]/).map(Number).filter(x => Number.isFinite(x));
  if (xs.length < 2) return null;
  const sum = xs.reduce((a, b) => a + b, 0);
  const n = xs.length;
  const v = calc('mean_value', { sum, n });
  return {
    ok: true, kind: '平均数',
    text: `(${xs.join('+')})/${n} = ${num(sum)}/${n} = ${num(v)}`,
    value: v, lawId: 'mean_value',
  };
}

/** 二项式系数：(1+x)^5 展开式中 x^2 的系数、(a+b)^n 中 a^k b^(n-k) 的系数。
 *
 *  只做 (a+bx)^n 这一种形状 —— 更一般的多项式展开是另一套东西，
 *  硬套二项式定理会算错，宁可认不出。
 *
 *  (a + b·x)^n 里 x^k 的系数 = C(n,k)·a^(n-k)·b^k。 */
function tryBinom(raw) {
  const m = /\(\s*([^()]+?)\s*\)\s*\^\s*(\d+)/.exec(raw);
  if (!m) return null;
  if (!/系数/.test(raw)) return null;
  const n = Number(m[2]);
  const inner = m[1].replace(/\s+/g, '');

  // 把括号里拆成两项，每项是「系数 × 一个字母」或者「纯常数」。
  //   字母不限于 x：(a+b)^4 的两项都是字母，x^2 的系数那套写法套不上。
  const plus = inner.match(/^(.+?)\+(.+)$/);
  const minus = inner.match(/^(.+?)-(.+)$/);
  let left = inner, right = '';
  if (plus) { left = plus[1]; right = plus[2]; }
  else if (minus) { left = minus[1]; right = '-' + minus[2]; }

  const parseSide = (t) => {
    if (t === '') return { c: 1, v: null };
    const mm = /^([+-]?\d*(?:\.\d+)?)\s*\*?\s*([a-zA-Z])?$/.exec(t);
    if (!mm) return null;
    let c;
    const cs = mm[1];
    if (cs === undefined || cs === '' || cs === '+') c = 1;
    else if (cs === '-') c = -1;
    else c = Number(cs);
    return { c, v: mm[2] || null };
  };
  const L = parseSide(left), R = parseSide(right);
  if (!L || !R) return null;

  // 括号后面那段才是「要问的项」——
  //   在整条题面里找的话，(1+x)^5 里第一个 x 后面跟着右括号，
  //   会被当成 x^1，于是「x^2 的系数」算成 x^1 的系数。
  const tail = raw.slice(m.index + m[0].length);

  // ── 情形一：只有一个字母（(1+x)^n、(2+3x)^n）──
  //   x^k 的系数 = C(n,k)·常数^(n-k)·系数^k
  if (L.v && !R.v || !L.v && R.v) {
    const varName = L.v || R.v;
    const a = L.v ? L.c : R.c;   // 不带字母那项的系数（常数）
    const b = L.v ? R.c : L.c;   // 带字母那项的系数
    const re = new RegExp(varName + '\\s*\\^\\s*(\\d+)|' + varName + '(?![\\^0-9a-zA-Z])');
    const km = re.exec(tail);
    if (!km) return null;
    const k = km[1] !== undefined ? Number(km[1]) : 1;
    if (k > n) return null;
    const coef = calc('comb_count', { n, k });
    const v = coef * Math.pow(a, n - k) * Math.pow(b, k);
    return {
      ok: true, kind: '二项式系数',
      text: `(${m[1]})^${n} 中 ${varName}^${k} 的系数 = C(${n},${k})·${num(a)}^${n - k}·${num(b)}^${k} = ${num(v)}`,
      value: v, lawId: 'comb_count',
    };
  }

  // ── 情形二：两个字母（(a+b)^n）──
  //   a^i·b^j 的系数 = C(n,i)·coefA^i·coefB^j，且 i+j 必须等于 n。
  //   i+j≠n 时这一项根本不存在，系数是 0 —— 不返回 null，那会被当成「认不出」，
  //   而这里其实认出来了，只是答案确实是 0。
  if (L.v && R.v) {
    const v1 = L.v, v2 = R.v;
    // 分两步找，不写成一个正则 —— 「a^2b^2」用带 | 的单个正则时，
    //   前半段 a^2 匹配成功就短路了，b^2 那段根本不会被尝试，
    //   于是 a^2b^2 被读成「a^2 配 b^0」。分开找就不存在短路。
    const re1 = new RegExp(v1 + '\\s*\\^\\s*(\\d+)|' + v1 + '(?![\\^0-9a-zA-Z])');
    const m1 = re1.exec(tail);
    if (!m1) return null;
    const i = m1[1] !== undefined ? Number(m1[1]) : 1;
    const rest = tail.slice(m1.index + m1[0].length);
    const re2 = new RegExp(v2 + '\\s*\\^\\s*(\\d+)|' + v2 + '(?![\\^0-9a-zA-Z])');
    const m2 = re2.exec(rest);
    const j = m2 ? (m2[1] !== undefined ? Number(m2[1]) : 1) : 0;
    if (i + j !== n) {
      return {
        ok: true, kind: '二项式系数',
        text: `(${m[1]})^${n} 展开式中 ${v1}^${i}${v2}^${j} 的次数是 ${i + j}，不等于 ${n}，这一项不存在，系数为 0`,
        value: 0, lawId: 'comb_count',
      };
    }
    // 义原 comb_count 的符号是 {n, k} —— 这里的 i 是「v1 的次数」，
    //   语义上就是组合数的 k，绑定时要改名。直接传 {n, i} 会报「绑定 k 失败」。
    const coef = calc('comb_count', { n, k: i });
    const v = coef * Math.pow(L.c, i) * Math.pow(R.c, j);
    return {
      ok: true, kind: '二项式系数',
      text: `(${m[1]})^${n} 中 ${v1}^${i}${v2}^${j} 的系数 = C(${n},${i})·${num(L.c)}^${i}·${num(R.c)}^${j} = ${num(v)}`,
      value: v, lawId: 'comb_count',
    };
  }

  return null;
}

/** 从 ax²+bx+c 这样的式子里抠出 a、b、c。
 *
 *  为什么要手写而不复用 poly.js：poly.js 的输入是「已经确认是多项式」的串，
 *  它按项展开；这里要做的是从一整句话里先**切出**那条式子，
 *  再确认它确实是二次的。两件事分开，出错时才知道是切错了还是解析错了。
 */
function quadCoef(expr) {
  const s = String(expr).replace(/\s+/g, '').replace(/\*\*/g, '^');
  const coefOf = (t) => {
    if (t === undefined) return 0;
    if (t === '' || t === '+') return 1;
    if (t === '-') return -1;
    return Number(t);
  };
  const m2 = /([+-]?\d*\.?\d*)\*?x\^2/.exec(s);
  const a = coefOf(m2 && m2[1]);
  if (!m2 || a === 0) return null;   // 不是二次的，交给别人

  const rest = s.replace(/[+-]?\d*\.?\d*\*?x\^2/, '');
  const m1 = /([+-]?\d*\.?\d*)\*?x(?!\^)/.exec(rest);
  const b = coefOf(m1 && m1[1]);

  const rest2 = rest.replace(/[+-]?\d*\.?\d*\*?x(?!\^)/, '');
  const mc = /([+-]?\d+\.?\d*)/.exec(rest2);
  const c = mc ? Number(mc[1]) : 0;

  return { a, b, c };
}

/** 二次函数最值 / 顶点：求 y=x^2-4x+3 的最小值。
 *
 *  只认标准形式 ax²+bx+c。y=(x-1)²+2 这种顶点式要先展开，那是另一条路，
 *  认不出就返回 null —— 硬套会让「(x-1)^2 的最小值」被读成 a=0，算出除零。
 *
 *  最值是 max 还是 min 由 a 的符号定，不用另外判：
 *   a>0 开口向上取最小值，a<0 开口向下取最大值。这个判断放进文字里说清楚，
 *   因为「最小值」三个字是题面问的，而答案是顶点纵坐标这件事才是知识点。
 */
/** 印 ax²+bx+c。系数 1 和 -1 不写出来 —— 「1x²」是代码的样子，不是卷面的样子。
 *  b、c 为 0 时整项不印：x² + 0x + 0 那种式子只会让人以为题面写了 0。 */
function quadStr(a, b, c) {
  const co = (v) => (Math.abs(Math.abs(v) - 1) < 1e-12 ? '' : num(Math.abs(v)));
  const parts = [`${a < 0 ? '-' : ''}${co(a)}x²`];
  if (Math.abs(b) > 1e-12) parts.push(`${b > 0 ? '+' : '-'} ${co(b)}x`);
  if (Math.abs(c) > 1e-12) parts.push(`${c > 0 ? '+' : '-'} ${num(Math.abs(c))}`);
  return parts.join(' ');
}

function tryQuad(raw) {
  if (!/最小值|最大值|最值|顶点/.test(raw)) return null;
  const m = /(?:y\s*=\s*)?([^，,。；;]*x\s*(?:\^|\*\*)\s*2[^，,。；;]*)/.exec(raw);
  if (!m) return null;
  const co = quadCoef(m[1]);
  if (!co) return null;
  const { a, b, c } = co;

  const v = calc('quad_vertex', { a, b, c });
  const isMin = a > 0;
  const asked = /最小值/.test(raw) ? 'min' : /最大值/.test(raw) ? 'max' : null;

  // 题面问的方向和开口方向相反时，答案不存在 —— 这是最容易被忽略的一类错：
  //   「求 y=x²-4x+3 的最大值」，开口向上，没有最大值。
  //   算得出顶点纵坐标 -1，但它不是最大值，直接报 -1 就是答错。
  if (asked && ((asked === 'min') !== isMin)) {
    return {
      ok: true, kind: '二次函数最值',
      text: `y = ${quadStr(a, b, c)} 开口向${isMin ? '上' : '下'}，`
        + `没有${asked === 'min' ? '最小' : '最大'}值（顶点纵坐标 ${num(v.y)} 是${isMin ? '最小' : '最大'}值）`,
      value: null, lawId: 'quad_vertex',
    };
  }

  const which = asked || (isMin ? 'min' : 'max');
  return {
    ok: true, kind: '二次函数最值',
    text: `y = ${quadStr(a, b, c)}，`
      + `顶点 x = -b/(2a) = ${num(v.x)}，${which === 'min' ? '最小' : '最大'}值 = ${num(v.y)}`,
    value: v.y, lawId: 'quad_vertex',
  };
}

/** 函数求值：已知 f(x)=x²+1，求 f(3)。
 *
 *  两段：先找定义 f(x)=<表达式>，再找调用 f(<具体值>)。
 *  只认 f 这个字母 —— 换个名字（g(x)）说明题面用了别的记号，
 *  这时候硬认反而容易把「已知 g(x) 是奇函数」这类题误读成求值。
 *
 *  代入走 evalExpr，不另写一套求值 —— 义原层的 calc 也用同一个求值器，
 *  两边算出来必须一样，用两套迟早会分叉。
 */
function tryFuncEval(raw) {
  const def = /f\s*\(\s*x\s*\)\s*=\s*([^，,。；;]+)/.exec(raw);
  if (!def) return null;
  const call = /f\s*\(\s*(-?\d+(?:\.\d+)?)\s*\)/.exec(raw);
  if (!call) return null;
  const expr = def[1].trim();
  // 隐式乘法要先摊开：求值器只认显式 * ，`2x` 这种中学最常写的形状它读不了。
  //   在这里补 * 而不是改求值器 —— 求值器是义原 calc 共用的，
  //   给它加隐式乘法会波及所有公式，风险比在入口处预处理大得多。
  const expr2 = expr.replace(/(\d)\s*([a-zA-Z])/g, '$1*$2');
  const x0 = Number(call[1]);
  let v;
  try { v = evalExpr(expr2, { x: x0 }); } catch { return null; }
  return {
    ok: true, kind: '函数求值',
    text: `f(x) = ${expr}，f(${num(x0)}) = ${num(v)}`,
    value: v, lawId: 'func_poly_eval',
  };
}

/* ══════════ 三、入口 ══════════ */

/** 认得出就返回结果，认不出返回 null。
 *
 *  顺序有讲究：先试「整条式子」的模式（对数、幂、阶乘、排列组合），
 *  它们要求**吃干净**，所以不会误吞长题；再试中文描述的（子集、平均数、二项式）。
 *  反过来的话，「求 log2(8) 的平均数」这种病句会被平均数抢走。
 */
export function askAlg(raw) {
  const q = String(raw || '').trim();
  if (!q) return null;
  const s = clean(q);

  // 整条式子的模式，要求吃干净
  for (const fn of [tryLog, tryPow, tryFact, tryAP]) {
    let r = null;
    try { r = fn(s); } catch (e) { return { ok: false, kind: '初等运算', reason: e.message }; }
    if (r) return r;
  }

  // 中文描述的模式，从原题里找
  for (const fn of [trySubset, tryMean, tryBinom, tryQuad, tryFuncEval]) {
    let r = null;
    try { r = fn(q); } catch (e) { return { ok: false, kind: '初等运算', reason: e.message }; }
    if (r) return r;
  }

  return null;
}
