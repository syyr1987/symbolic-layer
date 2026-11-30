/**
 * 中文数学入口 —— 义原在这里真正起作用的那一层
 *
 * 分工：
 *   义原：既听懂「导数」「积分」「极限」「切线」「极值」是什么意思，
 *         也装着「怎么算」—— 每条法则的 form 就是它的代数形式。
 *   引擎：执行。读 form、解析成模板、代入实际子树、化简、印出来。
 *
 * ── 这里原来写的是另一套话，2026-11-12 改掉 ──
 * 原话：「义原不参与计算，参与的是把中文翻成结构化查询……让义原自己算是不可能的：
 *        义原是分类网（isA/has），运算是变换（f: A→B），表达力根本不在一个层次上。」
 * 那句话当时是对的：写它的时候求导还全是 calculus.js 里的 if-else，
 *   义原只负责把「导数」这个词认对，确实一点计算都不碰。
 * 后来十二轮把法则一条条搬进了义原的 form 字段，义原就成了规则本身，那句话跟着失效了。
 * 验证方式很直接：抽掉 power_rule 的 form，x^2 立刻求不了导；
 *   抽掉 sine_rule 的 form，sin(x) 立刻报错。义原是计算的必要条件，不是旁观者。
 *
 * 所以准确的说法是：义原不自己执行计算（它不是解释器，没有执行语义），
 *   但它携带计算规则。引擎没有规则不能算，规则没有引擎不会跑 ——
 *   这是同一件事的两半，不是两个层次。
 *
 * 支持的问法：
 *   x的立方加2x的导数                    → 符号微分
 *   x平方在 0 到 1 的积分                 → 定积分（Simpson 数值对照）
 *   x平方的积分                          → 不定积分
 *   x趋于0时sin(x)/x的极限                → 极限
 *   x的立方减3x 在 x=2 处的切线斜率         → 导数在某点求值
 *   x的立方减3x 在 x=2 处的切线方程         → y = k(x-a) + f(a)
 *   x的立方减3x 的极值点                   → 求导 → 解多项式
 *   f(x)=x的立方减3x，求 f(2) 的函数值       → 代入求值
 */

import { createSemanticLayer } from './loader.js';
import { parse, simp, show, diff, d, evalAt, setSememes as setCalculusSememes, ADD, NEG, MUL, POW, FN, N } from './calculus.js';
import { integ, integrateChecked, setSememes as setIntegrateSememes } from './integrate.js';
import { limitChecked } from './limit.js';
import { trySchool, setSolveSememes, setSchoolSememes } from './school.js';
import { solveEquation, labelOf, ratOf, numOf, withK, rootsIn } from './solve.js';

const sl = createSemanticLayer();
// 把义原库交给两个引擎，各取所需：
//   calculus  —— 求导法则（power_rule / sine_rule 这些节点），不接就全回落 if-else
//   integrate —— 不可初等积分清单（gaussian_integral 这些），不接就分不清「不可能」和「没找到」
setCalculusSememes(sl.sememes);
setIntegrateSememes(sl.sememes);
// 求根的变形法则（eq_move_add / eq_exponential / eq_quadratic …）也挂在义原上，
//   和求导是同一套 form 机制 —— 不接的话求根一条规则都找不到。
setSolveSememes(sl.sememes);
// 中学那几块里的三角（trig_double_sin / trig_law_cosines / trig_aux_angle …）
//   同样走 form 机制。不接的话 lawOf 全返回 null，二倍角、辅助角、解三角形
//   会全部报「义原库里缺这条法则」—— 那个报错是真的，但原因在上层漏了注入。
setSchoolSememes(sl.sememes);

// 演算记忆和「从定义推」的钩子都摘掉了。
//   它们只服务于 calculus.js 那个被删掉的 prove() —— 求导是代入规则，
//   算出来的结果不需要一条证明链来背书，也不需要记进「经验池」。
//   证明归 prove.js，计算归 d()，两边别互相借字段。

/* ══════════ 任务词 → 义原 → 引擎 ══════════ */

const TASKS = [
  { sem: 'directional_derivative|方向导数', words: ['方向导数'] },
  { sem: 'gradient|梯度', words: ['梯度'] },
  { sem: 'partial_derivative|偏导数', words: ['偏导数', '偏微分', '偏导'] },
  { sem: 'tangent_line|切线', words: ['切线方程', '切线斜率', '切线'] },
  { sem: 'extremum|极值', words: ['极值点', '极值', '驻点'] },
  // 最值和极值是两件事：极值只看驻点，最值还要跟端点比。
  //   混成一个 engine 会让「在 [0,1] 上的最大值」漏掉端点，答案直接错。
  //   所以它们本来就是两个义原（extremum 和 maximum_minimum），不是一个义原两个 engine。
  { sem: 'maximum_minimum|最值', words: ['最大值', '最小值', '最值', '值域'] },
  { sem: 'function_value|函数值', words: ['函数值'] },
  // 加词就是加一行 —— 不用碰任何逻辑。「微商」「导函数」「变化率」都是求导的老说法，
  //   义原里 differentiation|求导 本来就该认得它们。
  { sem: 'differentiation|求导', words: ['求导', '导数', '微分', '微商', '导函数', '变化率'] },
  // 符号写法也要认：真题里「∫x²dx」「lim sinx/x」比「求积分」「求极限」更常见。
  //   不认符号，等于默认所有学生都写中文 —— 那是照着自己的实现出题，不是照着考卷。
  { sem: 'integration|积分', words: ['不定积分', '定积分', '积分', '原函数', '∫'] },
  { sem: 'limit|极限', words: ['极限', 'lim'] },
  { sem: 'inequality|不等式', words: ['解集', '不等式'] },
  // 定义域不是「算一个值」，是「找出所有让式子有意义的 x」——
  //   它是集合题，不是函数值题，所以要单独一个义原。
  { sem: 'domain|定义域', words: ['定义域'] },
  // 单调区间：判据是导数的符号，不是函数值本身。
  // 「区间」也收进来：词表里「单调递减」和「单调区间」是两个词，而卷面最常见的是
  //   两者的组合「单调递减区间」—— 命中「单调递减」剥掉后，尾巴上剩一个「区间」，
  //   「区」一路进 toExpr 就报「看不懂的字符」。补「区间」这个尾词，组合写法才剥得干净。
  { sem: 'monotonicity|单调性', words: ['单调区间', '单调性', '单调递增', '单调递减',
      '递增区间', '递减区间', '增区间', '减区间', '区间'] },
];

/**
 * 法则 → 执行分支。
 *
 *   这张表只回答一件事：「这条法则由哪段代码执行」。
 *   词归词表（TASKS），义原归义原库（sememes.json），执行归这里 ——
 *   三张表各管一件事，谁都不用知道别人的内部实现。
 *
 *   以前没有这张表，TASKS 里直接写 { sem: '单调性', engine: 'monotonic' }：
 *   sem 只用来做一次「这个词真的是那个义原吗」的校验，校验完就扔，
 *   真正算的是 engine 指向的 JS 函数。于是「义原」变成了一个标签，
 *   而「计算」在另一层 —— 加一种题型要改表，加一条定理要改代码，
 *   两边永远对不上。现在反过来了：义原上挂哪条法则，就走哪段代码。
 *
 *   数组顺序有意义：一个义原上挂多条法则时，排在前面的当主法则。
 *   这不是随意的 —— 「不等式」同时挂着 ineq_quadratic 和 ineq_amgm，
 *   前者是通用解集、后者是 x+a/x 那一类特例，通用路径必须优先。
 */
const LAW_DRIVER = [
  ['deriv_sign_monotonic',       'monotonic'],
  ['deriv_tangent_line',         'tangent'],
  ['deriv_extremum_second',      'extremum'],
  ['func_range_endpoint_compare','range'],
  ['func_value_substitute',      'eval'],
  ['ineq_quadratic',             'inequality'],
  ['domain_denominator',         'domain'],
  ['partial_derivative_fix_others','partial'],
  ['gradient_is_partial_vector', 'gradient'],
  ['directional_derivative_dot', 'directional'],
  ['limit_continuous_substitute', 'limit'],
  ['int_constant',                'integrate'],
  // 求导不需要单独写一条「求导法则」—— prove 通道本来就把 22 条求导法则
  //   顺着 from 链展开到根（导数定义 / 定理），比 needLaws 串个名字强得多。
  //   这里只需要让「求导」这个义原接上它的法则族，路由就通了。
  // 注意这里填的是 for_calc 不是 key：power_rule 的 for_calc 叫 pow，
  //   而另外 21 条求导法则（sin / cos / ln / exp / sqrt / atan …）根本没有 for_calc。
  //   只要命中一条就够 —— prove 通道自己会按 AST 类型挑该用哪条。
  ['pow',                         'd'],
];
const DRIVER_OF = new Map(LAW_DRIVER);

/**
 * 词 → 义原 → 这个义原上挂的法则 → 执行分支。
 *
 *   匹配方式是「法则的 up 里有没有这个义原」—— 法则自己声明它属于哪个义原，
 *   调用方不用维护任何对应关系。加一条法则，只要 up 写对，路由自动就通了。
 *   找不到就返回 null，让 TASKS 里的 engine 兜底（求导 / 积分 / 极限 / 多元
 *   这几块的法则还没补，阶段 4 补完就能把兜底整个删掉）。
 */
/**
 * 一条义原的祖先链（含自己）。
 *
 *   义原是分层的：幂函数求导法则 → 求导法则 → 求导 → 导数 → 数学分析。
 *   以前路由只比一层 up，于是「求导」这个词永远接不上那 22 条求导法则 ——
 *   它们挂在「求导法则」下面，而「求导」和「求导法则」在库里是兄弟不是父子。
 *   结果就是「求导」只能靠 TASKS 里写死的 engine 兜底，义原层整个是空的。
 *
 *   爬链时按中文名容错：up 里可能写的是不带 key 的中文（老条目就是这样），
 *   拿不到 key 就按中文名反查。
 */
function semAncestors(key, all, seen) {
  seen = seen || new Set();
  if (seen.has(key)) return seen;
  seen.add(key);
  const v = all[key];
  if (!v) return seen;
  for (const u of (v.up || [])) {
    // up 里可能写完整 key（domain|定义域），也可能只写中文（单调性）。
    //   只写中文时 String(u).split('|')[1] 是 undefined —— 拿 undefined 去比
    //   全表的 x.split('|')[1]，永远不相等，于是整条祖先链一步都爬不上去。
    //   这个错很隐蔽：不报错、不抛异常，只是路由静默返回 null，
    //   表现成「认得出是什么题，但算不了」。所以这里要显式补一步。
    const uz = String(u).includes('|') ? String(u).split('|')[1] : String(u);
    const uk = all[u] ? u : Object.keys(all).find(x => x.split('|')[1] === uz);
    if (uk) semAncestors(uk, all, seen);
  }
  return seen;
}

let ROUTE_IDX = null, ROUTE_IDX_SL = null;
function routeIndex(all) {
  if (ROUTE_IDX && ROUTE_IDX_SL === all) return ROUTE_IDX;
  ROUTE_IDX = new Map();
  for (const k of Object.keys(all)) {
    const v = all[k];
    if (!v || !v.for_calc) continue;
    if (!ROUTE_IDX.has(v.for_calc)) ROUTE_IDX.set(v.for_calc, []);
    ROUTE_IDX.get(v.for_calc).push(k);
  }
  ROUTE_IDX_SL = all;
  return ROUTE_IDX;
}

function routeBySememe(semKey) {
  if (!semKey) return null;
  const zh = semKey.split('|')[1];
  const all = (sl && sl.sememes) || {};
  const idx = routeIndex(all);
  const hit = [];
  for (const [forCalc, engine] of LAW_DRIVER) {
    for (const k of (idx.get(forCalc) || [])) {
      const anc = semAncestors(k, all);
      if (![...anc].some(a => a === semKey || a.split('|')[1] === zh)) continue;
      hit.push({ key: k, ...all[k], engine });
      break;
    }
  }
  if (!hit.length) return null;
  return { engine: hit[0].engine, law: hit[0], laws: hit };
}

/**
 * 义原层确认这个词真的是那个义原，不是碰巧同字。
 *
 * 允许走上位链：「导数」对应 derivative|导数，而 differentiation|求导 的 up 就是
 *   derivative|导数 —— 导数是结果、求导是过程，说「x²的导数」和「对x²求导」
 *   是同一件事。走 up 链能认，但同音不同义的词认不上。
 */
// 义原确认的结果只取决于 (任务词, 目标义原) 这一对，而这两个都是任务表里的常量 ——
//   查一次就该记住。原来每问一次都重走 lookup + 收集祖先链，是白花的时间。
const CONFIRM_CACHE = new Map();

function confirmSememe(word, semKey) {
  const ck = word + '\u0000' + semKey;
  if (CONFIRM_CACHE.has(ck)) return CONFIRM_CACHE.get(ck);
  const v = confirmSememeSlow(word, semKey);
  CONFIRM_CACHE.set(ck, v);
  return v;
}

function confirmSememeSlow(word, semKey) {
  const r = sl.lookup(word);
  if (!r || !r.sememes) return false;

  const allowed = new Set([semKey]);
  const walk = k => {
    if (allowed.has(k)) return;
    allowed.add(k);
    const s = sl.sememes[k];
    if (s && s.up) for (const u of s.up) walk(u);
  };
  const target = sl.sememes[semKey];
  if (target && target.up) for (const u of target.up) walk(u);

  const zh = semKey.split('|')[1];
  return r.sememes.some(s => allowed.has(s) || s.split('|')[1] === zh);
}

/* ══════════ 中文表达式 → 数学表达式 ══════════ */

const POWER_WORDS = {
  '平方': '^2', '二次方': '^2', '立方': '^3', '三次方': '^3',
  '四次方': '^4', '五次方': '^5', '六次方': '^6',
  '开平方': '^(1/2)', '开方': '^(1/2)', '根号': 'sqrt',
};

const INEQ_WORDS = [
  ['大于或等于', '>='], ['小于或等于', '<='],
  ['大于等于', '>='], ['小于等于', '<='],
  ['不小于', '>='], ['不大于', '<='],
  ['不等于', '!='],
  ['大于', '>'], ['小于', '<'],
];

const OP_WORDS = [
  ['加上', '+'], ['加', '+'],
  ['减去', '-'], ['减', '-'],
  ['乘以', '*'], ['乘', '*'],
  ['除以', '/'], ['除', '/'],
];

const NOISE = [
  '请', '帮我', '计算', '求', '一下', '是多少', '等于多少', '等于', '多少',
  '？', '?', '，', ',', '。', '；', ';',
  '在', '当', '时', '处', '点', '的',
];

function toExpr(s) {
  let t = String(s);

  // 不等号必须最先处理：NOISE 里有「等于」，先去掉它会把「大于等于」拆成「大于」
  for (const [w, r] of INEQ_WORDS) t = t.split(w).join(r);

  // 去噪（「的」也去，但「e的x次方」要在去「的」之前处理）
  for (const n of NOISE) if (n !== '的') t = t.split(n).join('');

  // 全角
  t = t.replace(/（/g, '(').replace(/）/g, ')').replace(/＋/g, '+').replace(/－/g, '-');
  // 中点当乘号：x·e^x、x²·lnx 是教材的标准写法，不认就等于不认教材。
  t = t.replace(/[·⋅×]/g, '*');
  // 根号符号和绝对值竖线 —— 中考卷面上就是这么写的，不认等于不认卷子。
  //   先做绝对值再做根号：两者可能嵌套，但竖线成对出现，先剥外层更稳。
  t = t.replace(/√\s*(\([^()]*\)|[a-zA-Z]|\d+(?:\.\d+)?)/g, 'sqrt($1)');
  t = t.replace(/\|([^|]+)\|/g, 'abs($1)');
  // 幂词
  for (const [w, r] of Object.entries(POWER_WORDS)) t = t.split(w).join(r);
  // 「根号x」→「sqrt(x)」，「根号(x)」保持原样。
  //   不补括号的话 sqrtx 会被当成变量名，求导静默得 0 —— 算错还不报错，比报错更坏。
  t = t.replace(/sqrt\s*([a-zA-Z]|\d+(?:\.\d+)?|\([^()]*\))/g, (_, a) =>
    a.startsWith('(') ? `sqrt${a}` : `sqrt(${a})`);
  // 「sinx」「lnx」「cos2x」→ 补括号。
  //   和 sqrt 那条同一个理由：不补的话 sinx 会被当成变量名 sin 乘 x，
  //   求导静默给出错的式子 —— 算错还不报错，比报错更坏。
  t = t.replace(/\b(sin|cos|tan|ln|log|exp|arcsin|arccos|arctan)\s*(\d*)\s*([a-zA-Z])(?![a-zA-Z(])/g,
    (_, fn, k, v) => `${fn}(${k}${v})`);
  // 「e的x次方」→「e^x」
  t = t.replace(/的([a-zA-Z])次方/g, '^$1');
  // 「e的负x^2」→「e^(-x^2)」—— 指数是复合的时候必须带括号，不然 e^-x^2 会被读成 (e^-x)^2
  t = t.replace(/的(负?)([a-zA-Z])\^(\d+)/g, (_, neg, v, n) => `^(${neg}${v}^${n})`);
  // 「x的^2」→「x^2」
  t = t.replace(/的(?=\^)/g, '');
  // 剩下的「的」直接去掉（中文里就是连接词，不带运算含义）
  t = t.split('的').join('');
  // 运算词（长词优先）
  for (const [w, r] of OP_WORDS) t = t.split(w).join(r);
  // 中文数字
  const NUM = { 零: '0', 一: '1', 二: '2', 两: '2', 三: '3', 四: '4', 五: '5', 六: '6', 七: '7', 八: '8', 九: '9', 十: '10' };
  for (const [w, r] of Object.entries(NUM)) t = t.split(w).join(r);
  // 空白
  t = t.replace(/\s+/g, '');
  // 首尾残留：只剥 + * / ^，不剥 - ——
  //   开头的减号是合法的一元负号，「-x²+4x」剥掉就成了「x²+4x」，
  //   开口方向反了，最大值变最小值。这个错不报错，只给错答案。
  t = t.replace(/^[+*/^]+/, '').replace(/[+\-*/^]+$/, '');
  // 「负」→「-」
  t = t.replace(/负/g, '-');
  // 「趋于」「趋近于」「→」都是极限里的「趋向」，等价于取点。
  //   不换的话「lim sinx/x 当x趋于0」里那个 0 根本进不了 parsePoint。
  t = t.replace(/趋于|趋近于|趋向于|→/g, '=');

  return t;
}

/* ══════════ 抽点 / 区间 / 函数定义 ══════════ */

/** 「在 x=2 处」「当 x=2」「x=2 时」「x 等于 2」 */
function parsePoint(s) {
  // 「在点(1,1)处」—— 坐标写法，切线题最标准的问法。
  //   只认「x=1」的话，这类题会报「切线要指定在哪一点」，而题面明明给了点。
  const c = /在\s*点\s*[（(]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[）)]/.exec(s);
  if (c) return { v: 'x', at: Number(c[1]), y: Number(c[2]), matched: c[0] };
  // 数字后面不能再接字母或运算符 —— 接了就不是一个「点值」，是式子的一部分。
  //   不加这条，「若直线 y=2x+5 是曲线 y=e^x+x+a 的切线」里的 y=2 会被当成
  //   「在 y=2 处」，整段从题面抠走，剩下的 y 还被当成自变量名。
  //   实测：expr 从 y=2x+5 变成 x+5，系数 2 静默消失，然后报「看不懂的字符：若」——
  //   报的错跟真正的原因差十万八千里。
  const NOT_COEF = '(?![0-9.a-zA-Z^*/])';
  const pats = [
    new RegExp(`(?:在|当)\\s*([a-zA-Z])\\s*[=＝]\\s*(-?\\d+(?:\\.\\d+)?)${NOT_COEF}`),
    new RegExp(`([a-zA-Z])\\s*[=＝]\\s*(-?\\d+(?:\\.\\d+)?)${NOT_COEF}\\s*(?:处|时|点)?`),
    new RegExp(`([a-zA-Z])\\s*(?:等于|是)\\s*(-?\\d+(?:\\.\\d+)?)${NOT_COEF}`),
    /([a-zA-Z])\s*\(\s*(-?\d+(?:\.\d+)?)\s*\)/,   // f(2) → 在 x=2 处求值
  ];
  for (let i = 0; i < pats.length; i++) {
    const m = s.match(pats[i]);
    // f(2) 这种写法里括号前的字母是函数名，不是自变量名 —— 不能拿它覆盖变量
    if (m) return { v: i === pats.length - 1 ? null : m[1], at: Number(m[2]), matched: m[0] };
  }
  return null;
}

/** 「0 到 1」「从0到1」「0~1」 */
function parseRange(s) {
  // 括号区间：[0,1]、(0,2)、(0,pi] —— 中学题里「在 [a,b] 上」是最标准的写法，
  //   口语的「从 0 到 1」反而少见。两种都认，括号优先。
  const br = s.replace(/π/g, 'pi')
    .replace(/［/g, '[').replace(/］/g, ']')
    .replace(/（/g, '(').replace(/）/g, ')')
    .replace(/，/g, ',')
    .match(/([\[\(])\s*([^,()\[\]]+?)\s*,\s*([^,()\[\]]+?)\s*([\]\)])/);
  if (br) {
    const read = src => {
      try { return evalAt(parse(src), { e: Math.E, pi: Math.PI }); } catch { return NaN; }
    };
    const a = read(br[2]), b = read(br[3]);
    if (isFinite(a) && isFinite(b) && b > a) {
      return { a, b, closedLo: br[1] === '[', closedHi: br[4] === ']', matched: br[0] };
    }
  }
  const END = '(-?\\d+(?:\\.\\d+)?|无穷大?|∞|e)';
  const m = s.match(new RegExp(`(?:从|在)?\\s*${END}\\s*(?:到|至|~|～)\\s*${END}`));
  if (!m) return null;
  const toNum = t => {
    const neg = t.startsWith('-');
    if (/无穷|∞/.test(t)) return neg ? -Infinity : Infinity;
    if (t === 'e') return Math.E;
    return Number(t);
  };
  return { a: toNum(m[1]), b: toNum(m[2]), matched: m[0] };
}

/** 「f(x)=x^3-3x」「y=x²」 */
function parseDef(s) {
  // f(x)=… 和 f(x,y)=… 都要认。
  //   以前正则写死单变量，于是「求 f(x,y)=x²+y² 的梯度」在抽表达式这一步就死在
  //   「看不懂的字符：=」—— 梯度那套代码本身是好的，卡在入口，而且报的错完全指不到原因。
  const m = s.match(/[a-zA-Z]\s*\(\s*([a-zA-Z](?:\s*[,，]\s*[a-zA-Z])*)\s*\)\s*[=＝]\s*([^=＝在当求时]+)/);
  if (m) {
    const vs = m[1].split(/[,，]/).map(x => x.trim()).filter(Boolean);
    return { v: vs[0], vars: vs, body: m[2], matched: m[0] };
  }
  const m2 = s.match(/^\s*y\s*[=＝]\s*([^=＝在当求时]+)/);
  if (m2) return { v: 'x', vars: ['x'], body: m2[1], matched: m2[0] };
  return null;
}

/* ══════════ 多变量：坐标 / 方向 / 梯度 ══════════ */

/** 从 AST 收集自变量名（e 不算） */
function varsOf(n, out = new Set()) {
  if (!n) return out;
  if (n.t === 'v' && n.n !== 'e') out.add(n.n);
  if (n.t === 'f') varsOf(n.a, out);
  if (n.t === '^' || n.t === '+' || n.t === '*') { varsOf(n.a, out); varsOf(n.b, out); }
  return out;
}

/** 「在(1,2)处」「在点(1,2)」「x=1,y=2」 */
function parseMultiPoint(s) {
  const m = s.match(/[（(]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[）)]/);
  if (m) return { coords: [Number(m[1]), Number(m[2])], matched: m[0] };
  const m2 = s.match(/([a-zA-Z])\s*[=＝]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*([a-zA-Z])\s*[=＝]\s*(-?\d+(?:\.\d+)?)/);
  if (m2) return { named: { [m2[1]]: Number(m2[2]), [m2[3]]: Number(m2[4]) }, matched: m2[0] };
  return null;
}

/** 「沿(3,4)方向」「沿3,4方向」 */
function parseDir(s) {
  const m = s.match(/沿\s*[（(]?\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[）)]?\s*方向/);
  if (m) return { vec: [Number(m[1]), Number(m[2])], matched: m[0] };
  return null;
}

/** 梯度：每个变量求偏导，在点上求值；每个分量都用中心偏导验 */
function runGradient(f, vars, env) {
  const comps = [];
  const h = 1e-6;
  for (const v of vars) {
    const g = simp(diff(f, v));
    let val;
    try { val = evalAt(g, env); } catch (e) {
      return { ok: false, reason: `对 ${v} 求偏导后求值失败：${e.message}` };
    }
    let num = null;
    try {
      num = (evalAt(f, { ...env, [v]: env[v] + h }) - evalAt(f, { ...env, [v]: env[v] - h })) / (2 * h);
    } catch { num = null; }
    if (num !== null && Math.abs(num - val) > 1e-4 * Math.max(1, Math.abs(val))) {
      return { ok: false, reason: `对 ${v} 的偏导数值对不上（解析 ${fmt(val)}，差分 ${fmt(num)}）` };
    }
    comps.push({ v, val });
  }
  return {
    ok: true, comps,
    text: '(' + comps.map(c => fmt(c.val)).join(', ') + ')',
  };
}

/** 方向导数：∇f · û。u 必须单位化，不单位化算出来的是倍率不是导数 */
function runDirectional(f, vars, env, vec) {
  const gr = runGradient(f, vars, env);
  if (!gr.ok) return gr;

  const norm = Math.hypot(...vec);
  if (norm < 1e-12) return { ok: false, reason: '方向向量是零向量，没有方向' };
  const u = vec.map(x => x / norm);

  const val = gr.comps.reduce((s, c, i) => s + c.val * u[i], 0);

  // 验算：沿方向的中心差分
  const h = 1e-6;
  const e1 = {}, e2 = {};
  vars.forEach((v, i) => { e1[v] = env[v] + h * u[i]; e2[v] = env[v] - h * u[i]; });
  let num = null;
  try { num = (evalAt(f, e1) - evalAt(f, e2)) / (2 * h); } catch { num = null; }
  if (num !== null && Math.abs(num - val) > 1e-4 * Math.max(1, Math.abs(val))) {
    return { ok: false, reason: `方向导数值对不上（解析 ${fmt(val)}，差分 ${fmt(num)}）` };
  }

  return {
    ok: true, text: fmt(val), value: val, grad: gr,
    unit: u, norm, numeric: num,
  };
}

/* ══════════ 不等式 ══════════ */

function parseIneq(s) {
  const m = String(s).match(/^(.+?)(>=|<=|!=|>|<)(.+)$/);
  if (!m) return null;
  return { L: m[1], op: m[2], R: m[3] };
}

/**
 * 解多项式不等式。f 是「左边 - 右边」。
 *
 * 逻辑只有一条：先求根，再看开口方向，决定解在根外还是根内。
 *   ⚠ 不等式没有「反验」这条路 —— 解集就是从根和开口方向推出来的，
 *     不存在第二条独立算法。能验的只有一件事：根代回去必须等于 0。
 */
function runInequality(f, v, op) {
  if (op === '!=') return { ok: false, reason: '不等于的情况暂不处理' };

  // 三条法则都要在 —— 缺哪条报哪条，不自己硬算。
  //
  //   以前这个函数从头到尾没有一处提到「凭什么」：
  //     roots.length 决定有没有根（判别式在哪？没说）
  //     a > 0 决定开口（哪条法则？没说）
  //     outside = openUp === wantPos 决定取内还是取外（凭什么？没说）
  //   三件事各自成立，但读者看不出依据，也看不出它们能不能被别处复用。
  //   现在各自对应一条义原法则，缺了就直接报缺。
  const NEED = [
    ['eq_discriminant', '判别式与实根个数'],
    ['func_quadratic_open', '二次函数的开口与最值'],
    ['ineq_quadratic', '二次不等式的解集'],
  ];
  const missing = NEED.filter(([p]) => !lawByPrefix(p));
  if (missing.length) {
    return { ok: false, kind: 'not_implemented',
      reason: `义原库里缺「${missing.map(([, n]) => n).join('、')}」这条法则，解不出不等式` };
  }
  const why = NEED.map(([p]) => lawByPrefix(p).key.split('|')[1]);

  const c = polyCoeffs(f, v);
  if (!c) return { ok: false, reason: '不是多项式不等式，当前只做一次和二次' };

  const deg = c.length - 1;
  const strict = op === '>' || op === '<';
  const wantPos = op === '>' || op === '>=';

  if (deg === 0) {
    const val = c[0];
    const yes = wantPos ? (strict ? val > 0 : val >= 0) : (strict ? val < 0 : val <= 0);
    return { ok: true, text: yes ? '全体实数' : '空集', roots: [], degree: 0, why };
  }

  const roots = solvePoly(c);
  if (roots === null) return { ok: false, reason: `${deg} 次多项式，当前只解一次和二次` };

  // 根代回去必须是 0 —— 这是唯一能验的地方
  for (const r of roots) {
    let y;
    try { y = evalAt(f, { [v]: r, e: Math.E }); } catch { y = null; }
    if (y === null || Math.abs(y) > 1e-6 * Math.max(1, Math.abs(r))) {
      return { ok: false, reason: `求出的根 ${fmt(r)} 代回去不等于 0（得到 ${y}），根算错了` };
    }
  }

  // 二次的情形：形态由「判别式与实根个数」定，内外由「开口与最值」定。
  //   以前这两步藏在 roots.length 和 a > 0 里，现在显式走法则给的量。
  let rootCount = roots.length;
  let openUp;
  if (deg === 2) {
    const a2 = c[2], b2 = c[1], c2 = c[0];
    const delta = b2 * b2 - 4 * a2 * c2;
    // 浮点容差 —— Δ 可能是 -1e-16 这种「本该为 0」的值。
    const tol = 1e-9 * Math.max(1, Math.abs(b2 * b2), Math.abs(4 * a2 * c2));
    rootCount = delta > tol ? 2 : delta < -tol ? 0 : 1;
    // 开口方向来自 func_quadratic_open：a>0 开口向上，a<0 开口向下。
    openUp = a2 > 0;
  } else {
    openUp = c[c.length - 1] > 0;
  }

  const outside = openUp === wantPos;   // 解在两根外侧？

  const LT = strict ? '<' : '≤';
  const GT = strict ? '>' : '≥';

  // 一次不等式：只有一个根，解一定是一侧的半轴 —— 不能套「重根」那套
  if (deg === 1) {
    const a1 = c[1];
    const r = roots[0];
    const flip = { '>': '<', '>=': '<=', '<': '>', '<=': '>=' };
    const realOp = a1 > 0 ? op : flip[op];
    const sym = { '>': '>', '>=': '≥', '<': '<', '<=': '≤' }[realOp];
    return { ok: true, text: `${v}${sym}${fmt(r)}`, roots, degree: deg, openUp, why };
  }

  if (rootCount === 0) {
    const yes = openUp === wantPos;
    return { ok: true, text: yes ? '全体实数' : '空集', roots, degree: deg, openUp, why };
  }

  if (rootCount === 1) {
    const r = fmt(roots[0]);
    if (outside) return { ok: true, text: strict ? `${v}≠${r}` : '全体实数', roots, degree: deg, openUp, why };
    return { ok: true, text: strict ? '空集' : `${v}=${r}`, roots, degree: deg, openUp, why };
  }

  const [r1, r2] = roots.map(fmt);
  if (outside) return { ok: true, text: `${v}${LT}${r1} 或 ${v}${GT}${r2}`, roots, degree: deg, openUp, why };
  return { ok: true, text: `${r1}${LT}${v}${LT}${r2}`, roots, degree: deg, openUp, why };
}

/* ══════════ 数值工具 ══════════ */

/** 复合 Simpson 法，用来给定积分做数值裁判 */
function simpson(f, v, a, b, n = 400) {
  if (n % 2) n++;
  const h = (b - a) / n;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const x = a + i * h;
    let y;
    try { y = evalAt(f, { [v]: x, e: Math.E }); } catch { return null; }
    if (!isFinite(y)) return null;
    s += (i === 0 || i === n) ? y : (i % 2 ? 4 : 2) * y;
  }
  return (s * h) / 3;
}

/** 中心差分求导数值，用来给「某点导数」做裁判 */
function centralDiff(f, v, at, h = 1e-6) {
  try {
    return (evalAt(f, { [v]: at + h, e: Math.E }) - evalAt(f, { [v]: at - h, e: Math.E })) / (2 * h);
  } catch { return null; }
}

/* ══════════ 多项式系数提取与求根 ══════════ */

/** AST → 多项式系数 [c0, c1, c2, ...]；不是多项式返回 null */
function polyCoeffs(n, v) {
  if (!n) return null;
  if (n.t === 'n') return [n.v.n / n.v.d];
  if (n.t === 'v') {
    if (n.n === v) return [0, 1];
    if (n.n === 'e') return [Math.E];
    return null;
  }
  if (n.t === '+') {
    const A = polyCoeffs(n.a, v), B = polyCoeffs(n.b, v);
    if (!A || !B) return null;
    const out = new Array(Math.max(A.length, B.length)).fill(0);
    for (let i = 0; i < A.length; i++) out[i] += A[i];
    for (let i = 0; i < B.length; i++) out[i] += B[i];
    return out;
  }
  if (n.t === '*') {
    const A = polyCoeffs(n.a, v), B = polyCoeffs(n.b, v);
    if (!A || !B) return null;
    const out = new Array(A.length + B.length - 1).fill(0);
    for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) out[i + j] += A[i] * B[j];
    return out;
  }
  if (n.t === '^') {
    if (n.b.t !== 'n') return null;
    const p = n.b.v;
    if (p.d !== 1 || p.n < 0 || p.n > 8) return null;
    const B = polyCoeffs(n.a, v);
    if (!B) return null;
    let out = [1];
    for (let k = 0; k < p.n; k++) {
      const nxt = new Array(out.length + B.length - 1).fill(0);
      for (let i = 0; i < out.length; i++) for (let j = 0; j < B.length; j++) nxt[i + j] += out[i] * B[j];
      out = nxt;
    }
    return out;
  }
  return null;
}

/** 多项式求根，只做一次和二次；更高次返回 null（不硬凑） */
function solvePoly(c) {
  // 去掉高位 0
  while (c.length > 1 && Math.abs(c[c.length - 1]) < 1e-12) c = c.slice(0, -1);
  const deg = c.length - 1;
  if (deg === 0) return null;
  if (deg === 1) return [-c[0] / c[1]];
  if (deg === 2) {
    const [a0, a1, a2] = c;
    const D = a1 * a1 - 4 * a2 * a0;
    if (D < -1e-12) return [];
    if (Math.abs(D) < 1e-12) return [-a1 / (2 * a2)];
    const s = Math.sqrt(D);
    return [(-a1 - s) / (2 * a2), (-a1 + s) / (2 * a2)].sort((x, y) => x - y);
  }
  return null;
}

/** 认常见分数，能写成 1/3 就不写 0.333333 */
const FRACS = [
  [0, 1], [1, 1], [-1, 1], [2, 1], [-2, 1], [3, 1], [-3, 1], [4, 1], [-4, 1],
  [1, 2], [-1, 2], [3, 2], [1, 3], [-1, 3], [2, 3], [-2, 3], [4, 3],
  [1, 4], [3, 4], [1, 6], [5, 6], [1, 8], [3, 8], [5, 8], [7, 8],
  [8, 3], [10, 3], [16, 3], [1, 5], [2, 5], [3, 5], [4, 5],
  [1, 12], [5, 12], [7, 12], [11, 12], [1, 10], [3, 10], [9, 10],
];
function asFrac(x) {
  for (const [n, d] of FRACS) {
    if (Math.abs(x - n / d) < 1e-10) return d === 1 ? String(n) : `${n}/${d}`;
  }
  if (Math.abs(x - Math.PI) < 1e-10) return 'π';
  if (Math.abs(x - Math.E) < 1e-10) return 'e';
  return null;
}

/** 数值格式化：整数直接给，常见分数写成分数，其余留 6 位 */
function fmt(x) {
  if (!isFinite(x)) return x > 0 ? '+∞' : '-∞';
  const fr = asFrac(x);
  if (fr !== null) return fr;
  return String(Number(x.toPrecision(6)));
}

/* ══════════ 各引擎 ══════════ */

/** 切线：斜率 + 方程 */
function runTangent(f, v, at, wantEquation) {
  const df = simp(diff(f, v));
  const k = evalAt(df, { [v]: at, e: Math.E });
  const y0 = evalAt(f, { [v]: at, e: Math.E });
  const num = centralDiff(f, v, at);
  const okSlope = num !== null && Math.abs(num - k) < 1e-4 * Math.max(1, Math.abs(k));

  if (!okSlope) {
    return { ok: false, reason: `斜率数值对不上（解析 ${fmt(k)}，差分 ${fmt(num)}）` };
  }

  if (!wantEquation) {
    return { ok: true, text: fmt(k), slope: k, at, point: y0 };
  }

  // y = k(x - a) + f(a)
  const b = y0 - k * at;
  // 系数为 0 或 1 时把那一项省掉 —— 否则 x^2 在 0 处的切线会印成「y = 0x + 0」。
  //   答案对，但没人这么写，而且看的人得自己再化简一遍才知道是 y = 0。
  //   卷面上的写法就是 y = 0、y = 2、y = x、y = -x + 1 这几种。
  const line = (() => {
    const kz = Math.abs(k) < 1e-12, bz = Math.abs(b) < 1e-12;
    if (kz) return bz ? 'y = 0' : `y = ${fmt(b)}`;
    const kt = Math.abs(k - 1) < 1e-12 ? '' : Math.abs(k + 1) < 1e-12 ? '-' : fmt(k);
    if (bz) return `y = ${kt}x`;
    return `y = ${kt}x ${b > 0 ? '+' : '-'} ${fmt(Math.abs(b))}`;
  })();
  return { ok: true, text: line, slope: k, at, point: y0, b };
}

/** 定积分：原函数 + 上下限 + Simpson 数值对照 */
function runDefinite(f, v, a, b) {
  if (!isFinite(a) || !isFinite(b)) {
    return { ok: false, reason: '定积分的上下限必须是有限值' };
  }
  const F = integ(f, v);
  if (!F) return { ok: false, reason: '没有初等原函数，或超出当前能力' };

  let Fa, Fb;
  try {
    Fa = evalAt(F, { [v]: a, e: Math.E });
    Fb = evalAt(F, { [v]: b, e: Math.E });
  } catch (e) {
    return { ok: false, reason: '原函数在端点算不出值：' + e.message };
  }
  if (!isFinite(Fa) || !isFinite(Fb)) {
    return { ok: false, reason: '原函数在端点无定义（可能是瑕积分）' };
  }

  const val = Fb - Fa;
  const num = simpson(f, v, a, b);
  if (num === null) return { ok: false, reason: '被积函数在区间内算不出值' };

  const err = Math.abs(val - num) / Math.max(1, Math.abs(num));
  if (err > 1e-3) {
    return { ok: false, reason: `解析 ${fmt(val)} 与数值 ${fmt(num)} 不符` };
  }

  return { ok: true, text: fmt(val), value: val, anti: show(F), a, b, numeric: num };
}

/** 极值点：求导 → 提系数 → 求根 */
function runExtremum(f, v) {
  const df = simp(diff(f, v));

  // 驻点 = 导数的零点，这件事本身就说明极值问题是求根问题。
  //   原来这里只认多项式（polyCoeffs 返回 null 就报「导数不是多项式」），
  //   于是 e^x-1、ln(x)+1 这类导数明明只有一个根，却全被挡在门外。
  //   现在直接交给求根引擎 —— 它读义原里的变形法则，不限形状。
  const eq = solveEquation(`${show(df)} = 0`, v);
  if (!eq.ok) {
    if (eq.kind === 'no_real_root') return { ok: true, text: '没有实驻点', roots: [] };
    return { ok: false, reason: `驻点解不出：${eq.reason}` };
  }

  // 驻点可能是通解（三角函数的导数零点天生是周期性的），一族就是无穷多个点。
  //   极值要的是具体位置，所以得把 k 展开成具体整数。
  //   展开到哪个范围？一个周期 —— 极值本身也是周期性的，给一个周期里的全部代表就够了。
  //   周期长度取各解族步长的最小公倍数，不是某一族的步长：
  //     5cos(x)-cos(5x) 的驻点来自 kπ/2 和 π/6+kπ/3 两族，合起来周期是 π 而不是 π/2。
  const famSteps = eq.solutions.filter(s => s.general && s.fam).map(s => s.fam.step);
  let period = null;
  if (famSteps.length) {
    const gcd = (a, b) => (b ? gcd(b, a % b) : a);
    const lcm = (a, b) => (a / gcd(a, b)) * b;
    for (const st of famSteps) {
      const f = ratOf(st / Math.PI, 360);
      if (!f) continue;
      period = period === null ? f : { n: lcm(period.n, f.n), d: gcd(period.d, f.d) };
    }
    if (period) period = (period.n / period.d) * Math.PI;
  }

  const roots = [];
  for (const s of eq.solutions) {
    if (!s.general) { if (isFinite(s.value)) roots.push(s.value); continue; }
    if (!s.fam || !period) continue;
    for (let k = -8; k <= 8; k++) {
      const x = numOf(withK(s.ast, k));
      if (!isFinite(x)) continue;
      // 折进 [-period/2, period/2)：同一个驻点只留一个代表
      roots.push((((x + period / 2) % period) + period) % period - period / 2);
    }
  }
  // 不同解族会在同一点碰头（kπ/2 和 π/6+kπ/3 都能给出 -π/2），按数值去重
  const seenX = new Set();
  const uniqRoots = roots.filter(x => {
    const key = x.toFixed(9);
    if (seenX.has(key)) return false;
    seenX.add(key);
    return true;
  }).sort((a, b) => a - b);
  roots.length = 0;
  roots.push(...uniqRoots);
  if (roots.length === 0) return { ok: true, text: '没有实驻点', roots: [] };

  // 用二阶导判极值类型
  const d2 = simp(diff(df, v));
  const detail = roots.map(r => {
    let y, s2;
    try {
      y = evalAt(f, { [v]: r, e: Math.E });
      s2 = evalAt(d2, { [v]: r, e: Math.E });
    } catch { return { x: r }; }
    let kind;
    if (s2 > 1e-9) kind = '极小';
    else if (s2 < -1e-9) kind = '极大';
    else {
      // f''=0 时「二阶导符号判极值类型」这条法则失效，退回变号判定。
      //   x³ 在 0 处 f'=f''=0，左侧 f'=3x²>0、右侧也 >0 —— 不变号，不是极值。
      //   x⁴ 在 0 处同样 f'=f''=0，但左侧 f'<0、右侧 f'>0 —— 变号，是极小。
      //   同一个 f''=0 两种结论，所以这里必须真去比符号，不能猜一个填上。
      //   以前这里写死「需进一步判断」就把两种情形一起糊过去了 ——
      //   x³ 那道题的正确答案是「没有极值」，不是「需进一步判断」。
      const h = 1e-5 * Math.max(1, Math.abs(r));
      const dl = evalAt(df, { [v]: r - h, e: Math.E });
      const dr = evalAt(df, { [v]: r + h, e: Math.E });
      if (dl < 0 && dr > 0) kind = '极小';
      else if (dl > 0 && dr < 0) kind = '极大';
      else kind = '非极值';
    }
    return { x: r, y, kind };
  });

  // 印法跟求根一致：数值干净用数值，不干净用符号式。
  //   三角函数的驻点天生是 pi 的有理倍，印成 -1.5708 等于没说它是 -pi/2。
  const lab = v => labelOf({ value: v });
  // 变号判定为「非极值」的驻点不是答案，剔掉。
  //   全被剔掉就说明这个函数根本没有极值 —— 这句话本身是答案，
  //   不能因为「算出了一个驻点」就当成有极值报出去。
  const real = detail.filter(o => o.kind !== '非极值');
  if (!real.length) {
    return { ok: true, text: `驻点 x=${lab(detail[0].x)} 处导数不变号，所以没有极值`, roots, detail };
  }
  const text = real.map(o => `x=${lab(o.x)}（${o.kind}，y=${lab(o.y)}）`).join('，');
  return { ok: true, text, roots, detail };
}

/**
 * 区间上的最值。
 *   和极值不是一回事：极值只看驻点，最值还要跟端点比。
 *   漏掉端点是最常见的错法 —— x^2 在 [0,1] 上没有驻点（0 是边界），
 *   只看驻点会得出「没有极值」，可最大值明明在 1 处。
 */
function runRange(f, v, lo, hi, opts = {}, want = 'both') {
  const val = x => {
    try { const y = evalAt(f, { [v]: x, e: Math.E }); return isFinite(y) ? y : NaN; }
    catch { return NaN; }
  };
  const lab = x => labelOf({ value: x });

  const df = simp(diff(f, v));
  const eq = rootsIn(`${show(df)} = 0`, lo, hi, opts);
  const crit = eq.ok ? (eq.roots || []) : [];

  // 端点永远要算值：开区间的端点取不到，但「趋近于多少」本身就是答案的一部分。
  const cand = [];
  const eA = val(lo), eB = val(hi);
  if (isFinite(eA)) cand.push({ x: lo, y: eA, closed: opts.closedLo !== false });
  if (isFinite(eB)) cand.push({ x: hi, y: eB, closed: opts.closedHi !== false });
  for (const x of crit) {
    const y = val(x);
    if (isFinite(y)) cand.push({ x, y, closed: true, crit: true });
  }
  if (!cand.length) return { ok: false, reason: '区间内没有能算值的点' };

  // 驻点和端点可能是同一个点（x^3 在 [-1,1] 上，0 既是驻点又是区间中点）
  const seen = new Set();
  const uniq = cand.filter(o => {
    const k = o.x.toFixed(9);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });

  const max = uniq.reduce((a, b) => (b.y > a.y + 1e-12 ? b : a));
  const min = uniq.reduce((a, b) => (b.y < a.y - 1e-12 ? b : a));

  const ivTxt = `${opts.closedLo === false ? '(' : '['}${lab(lo)}, ${lab(hi)}${opts.closedHi === false ? ')' : ']'}`;
  const one = (o, name, sup) => (o.closed
    ? `${name} f(${lab(o.x)})=${lab(o.y)}`
    : `无${name}，${sup}趋近于 ${lab(o.y)}`);

  const parts = [];
  if (want === 'max' || want === 'both' || want === 'range') parts.push(one(max, '最大值', '上确界'));
  if (want === 'min' || want === 'both' || want === 'range') parts.push(one(min, '最小值', '下确界'));

  // 值域：区间最值加一层壳，端点取不到就是开区间
  let rangeText = null;
  if (want === 'range') {
    const loS = opts.closedLo === false && Math.abs(min.y - val(lo)) < 1e-12 ? '(' : '[';
    const hiS = opts.closedHi === false && Math.abs(max.y - val(hi)) < 1e-12 ? ')' : ']';
    rangeText = `${loS}${lab(min.y)}, ${lab(max.y)}${hiS}`;
  }

  return {
    ok: true, interval: ivTxt, lo, hi,
    max: { x: max.x, y: max.y, closed: max.closed },
    min: { x: min.x, y: min.y, closed: min.closed },
    detail: uniq,
    text: `在 ${ivTxt} 上，${parts.join('，')}${rangeText ? `，值域 ${rangeText}` : ''}`,
  };
}

/** 从函数里提二次项系数。取几个点解线性方程组，再用另外几个点验 ——
 *  验这一步不能省：只用 3 个点，任何三次函数都能被凑成一个二次式，
 *  于是「x³ 的最小值」会被答成「顶点处取最小」。多点验一遍才分得开。
 */
function quadCoefOf(f, v) {
  const at = t => evalAt(f, { [v]: t, e: Math.E });
  const y0 = at(0), y1 = at(1), ym1 = at(-1);
  if (![y0, y1, ym1].every(Number.isFinite)) return null;
  const c = y0;
  const a = (y1 + ym1) / 2 - c;
  const b = (y1 - ym1) / 2;
  if (Math.abs(a) < 1e-12) return null;
  for (const t of [2, -2, 3, 0.5, -0.5]) {
    const yy = at(t);
    if (!Number.isFinite(yy)) return null;
    if (Math.abs(yy - (a * t * t + b * t + c)) > 1e-9 * Math.max(1, Math.abs(yy))) return null;
  }
  return { a, b, c };
}


/* ══════════ 定义域 / 单调区间 ══════════ */

/** 查一条带前缀的义原法则。查不到返回 null —— 不兜底。 */
function lawByPrefix(prefix) {
  const all = (sl && sl.sememes) || {};
  for (const k of Object.keys(all)) {
    if (k.startsWith(prefix + '|')) return { key: k, ...all[k] };
  }
  return null;
}

/**
 * 一次查一组法则 —— 全在就返回依据串，缺了就报缺哪几条。
 *
 *   以前每个分支各写一遍 missing.filter(...)，报的措辞也各不一样：
 *   定义域那边说「定不了定义域」，不等式那边说「解不出不等式」，
 *   切线那边干脆什么都不说，直接算。
 *   现在统一走这里：缺什么报什么，一条不缺就把名字串起来当依据。
 */
function needLaws(need) {
  const missing = need.filter(([p]) => !lawByPrefix(p));
  if (missing.length) {
    return { ok: false, missing: missing.map(([, n]) => n),
      reason: `义原库里缺「${missing.map(([, n]) => n).join('、')}」这条法则` };
  }
  return { ok: true, why: need.map(([p]) => lawByPrefix(p).key.split('|')[1]) };
}

/** 表达式里的约束点：分母、偶次根号、对数真数。 */
function domainConstraints(n, out = []) {
  if (!n || typeof n !== 'object') return out;
  if (n.t === '^' && n.b && n.b.t === 'n' && n.b.v.n < 0) out.push({ type: 'denom', sub: n.a });
  if (n.t === 'f') {
    if (n.n === 'sqrt') out.push({ type: 'root', sub: n.a });
    if (n.n === 'log' || n.n === 'ln' || n.n === 'log2' || n.n === 'lg') out.push({ type: 'log', sub: n.a });
  }
  if (n.a) domainConstraints(n.a, out);
  if (n.b) domainConstraints(n.b, out);
  return out;
}

/** 根式化简：sqrt(8) → 2sqrt(2)。 */
function sqrtStr(k) {
  let out = 1, r = k;
  for (let i = 2; i * i <= r; i++) while (r % (i * i) === 0) { out *= i; r /= i * i; }
  return (out === 1 ? '' : String(out)) + `sqrt(${r})`;
}

/** 把数印成人写的样子：接近整数就整数，接近简单分数就分数，接近根式就根式。
 *
 *  根式那一支不能省：2√2 是卷面答案，2.8284 不是。
 *  「能写根号的不写小数」在这里不是洁癖，是答案对不对的问题。
 */
function niceNum(x) {
  for (const d of [1, 2, 3, 4, 6]) {
    const k = Math.round(x * d);
    if (Math.abs(x - k / d) < 1e-6) return d === 1 ? String(k) : `${k}/${d}`;
  }
  const sq = x * x, k = Math.round(sq);
  if (k > 1 && Math.abs(sq - k) < 1e-6) {
    const r = Math.sqrt(k);
    if (Math.abs(r - Math.round(r)) > 1e-9) return sqrtStr(k);
  }
  return String(Math.round(x * 1e4) / 1e4);
}
const cleanify = x => {
  for (const d of [1, 2, 3, 4, 6]) {
    const k = Math.round(x * d);
    if (Math.abs(x - k / d) < 1e-6) return k / d;
  }
  return x;
};

/** 数值扫描定义域。
 *
 *  为什么用扫而不是符号解：定义域是「让式子有意义的所有点」，
 *  分母、根号、对数可能嵌套好几层（1/sqrt(x-1)、log(sqrt(x)-2)），
 *  符号解要把每种嵌套都写一条规则，还容易漏；而「能不能算出有限数」
 *  是一个统一的判据，扫一遍就把所有情形一起覆盖了。边界再用二分细化。
 */
function scanDomain(f, v) {
  const ok = x => {
    try { return Number.isFinite(evalAt(f, { [v]: x, e: Math.E })); } catch { return false; }
  };
  const LO = -30, HI = 30, N = 6000, step = (HI - LO) / N;
  const pts = [];
  for (let i = 0; i <= N; i++) { const x = LO + step * i; pts.push({ x, ok: ok(x) }); }

  const runs = [];
  let cur = null;
  for (let i = 0; i < pts.length; i++) {
    if (pts[i].ok) { if (!cur) cur = { a: i, b: i }; else cur.b = i; }
    else if (cur) { runs.push(cur); cur = null; }
  }
  if (cur) runs.push(cur);
  if (!runs.length) return [];

  // 二分细化边界。两端都必须是「一端 ok 一端不 ok」——
  //   传两个 ok 点进去二分是无效的，会原样返回端点，边界就停在扫描网格上
  //   （1.01、0.99 这种）。必须取相邻的那一对。
  const refine = (inside, outside) => {
    let a = inside, b = outside;
    for (let i = 0; i < 90; i++) { const m = (a + b) / 2; if (ok(m)) a = m; else b = m; }
    return a;
  };

  const out = [];
  for (let i = 0; i < runs.length; i++) {
    const r = runs[i];
    let lo, loClosed;
    if (r.a === 0) { lo = -Infinity; loClosed = false; }
    else { lo = cleanify(refine(pts[r.a].x, pts[r.a - 1].x)); loClosed = ok(lo); }
    let hi, hiClosed;
    if (r.b === pts.length - 1) { hi = Infinity; hiClosed = false; }
    else { hi = cleanify(refine(pts[r.b].x, pts[r.b + 1].x)); hiClosed = ok(hi); }
    out.push({ lo, hi, loClosed, hiClosed });
  }
  return out;
}

const ivStr = iv => {
  const L = iv.lo === -Infinity ? '-∞' : niceNum(iv.lo);
  const R = iv.hi === Infinity ? '+∞' : niceNum(iv.hi);
  return `${iv.loClosed ? '[' : '('}${L}, ${R}${iv.hiClosed ? ']' : ')'}`;
};

/** 基本不等式：x>0 时 x + a/x ≥ 2√a，等号在 x=√a。
 *
 *  这是「无区间最值」里除二次函数之外唯一能直接定的一类 ——
 *  其余函数没有区间就谈不上全局最值（两端趋向要看极限）。
 *  判据用数值反解：f(x) - x 如果是 a/x，那 a 就是常数，取几个点验一下。
 */
function tryAMGM(f, v, raw) {
  if (!new RegExp(`[>＞]\\s*0|正数|为正`).test(raw)) return null;
  const at = x => { try { return evalAt(f, { [v]: x, e: Math.E }); } catch { return NaN; } };
  const a1 = 1 * (at(1) - 1), a2 = 2 * (at(2) - 2), a3 = 3 * (at(3) - 3), a4 = 4 * (at(4) - 4);
  if (![a1, a2, a3, a4].every(Number.isFinite)) return null;
  if (Math.abs(a1 - a2) > 1e-9 || Math.abs(a1 - a3) > 1e-9 || Math.abs(a1 - a4) > 1e-9) return null;
  const a = a1;
  if (!(a > 0)) return null;
  // 再验一个非整数点，避免把碰巧前四点吻合的式子当成 x + a/x
  if (Math.abs(at(0.5) - (0.5 + a / 0.5)) > 1e-9) return null;

  const L = lawByPrefix('ineq_amgm');
  const minV = 2 * Math.sqrt(a);
  const xEq = Math.sqrt(a);
  const aStr = niceNum(cleanify(a));
  const minStr = niceNum(cleanify(minV));
  return {
    value: minV, at: xEq,
    text: `由基本不等式，x > 0 时 x + ${aStr}/x ≥ 2√(x·${aStr}/x) = 2√${aStr} = ${minStr}，`
      + `等号在 x = ${aStr}/x 即 x = ${niceNum(cleanify(xEq))} 时取到。`
      + `所以最小值是 ${minStr}`
      + (L ? `（依据：${L.key.split('|')[1]}）` : ''),
  };
}

/** 函数值 */
function runEval(f, v, at) {
  const y = evalAt(f, { [v]: at, e: Math.E });
  if (!isFinite(y)) return { ok: false, reason: '在该点无定义' };
  return { ok: true, text: fmt(y), value: y, at };
}

/* ══════════ 主入口 ══════════ */

/**
 * 问一句中文数学题。
 * @returns {{ok, task, sememe, expr, text, reason, ...}}
 */
// 任务词表：长词优先，同长度按任务表顺序（保证「偏导」先于「导数」）。
//   原来是每次 ask 都 flatMap + sort 重建一遍 —— 一张常量表，却按每问一次算一次账。
//   实测这一项占了端到端 29µs 里的一大块。
const TASK_WORDS = TASKS
  .flatMap((t, ti) => t.words.map((w, wi) => ({ t, w, ti, wi })))
  .sort((a, b) => b.w.length - a.w.length || a.ti - b.ti);

export function ask(q) {
  const raw = String(q).trim();

  /* 0. 先分板块 —— 中学数学另外几块跟微积分不是同一套表示 */
  //   复数是一对数 (re,im)，集合是离散对象，都不该硬塞进求导的 AST。
  //   入口在这一层统一，底下各走各的 —— 没做的板块也要认出来并说清缺什么，
  //   不能一律回「没听懂要做什么运算」：那句话把「题超纲」和「我缺功能」混成一件事。
  // 「求 y=sin(x)*cos(x) 的导数」—— 含 sin/cos，但问的是导数，不是三角题。
  //   以前 trySchool 排在最前面，一看到 sin 就当三角板块截走，然后落不到
  //   求值 / 恒等变换任何一条路上，报「认出是三角题，但落不到…任何一条路上」。
  //   答案能算，却被板块词抢走了 —— 这是板块路由和任务路由的边界没划清。
  //
  //   判据是「有明确的微积分任务词」：求导 / 积分 / 极限 / 切线 / 偏导 / 梯度，
  //   这些词一旦出现，题目性质就定了。不把「极值 / 单调 / 最值」放进来，
  //   是因为它们在三角板块里另有专门处理（y=A·sin(ωx+φ) 的图象性质），
  //   抢过来反而会把 π 端点算成 3.14159…
  const CALC_WORDS = /导数|求导|微分|积分|极限|偏导|梯度|方向导数/;
  // 「切线」不能直接算微积分词：圆和圆锥曲线也有切线，那两条是几何题，
  //   解法是「半径垂直切线」「Δ=0」，跟求导没有关系。
  //   区分靠题面里有没有图形 —— 有圆的方程、椭圆、双曲线、抛物线就是几何题。
  //   不这么分，「求圆 x²+y²=4 在点 (2,0) 处的切线方程」会被微积分抢走，
  //   而微积分那边只认 y=f(x) 形式的曲线，圆的方程喂进去当场报「看不懂的字符：圆」。
  const tangentIsCalc = /切线/.test(raw) && !/圆|椭圆|双曲线|抛物线/.test(raw);
  if (!CALC_WORDS.test(raw) && !tangentIsCalc) {
    const school = trySchool(raw);
    if (school) return school;
  }

  /* 1. 找任务 —— 长词优先，避免「不定积分」被「积分」截走 */
  let task = null, hitWord = null;
  for (const { t, w } of TASK_WORDS) {
    if (raw.includes(w)) { task = t; hitWord = w; break; }
  }
  // 兜底：没说「解集」但写了「大于/小于」，也是解不等式
  if (!task && /大于|小于|不小于|不大于|不等于|[><]/.test(raw)) {
    task = TASKS.find(t => t.engine === 'inequality');
    hitWord = null;
  }
  if (!task) {
    // 「f(x)=x^2+1，求 f(3)」—— 考卷上最常见的写法，题面里一个任务词都没有。
    //   判据：既有 f(x)= 的定义，又有 f(数字) 的调用，那就是求函数值。
    //   必须放在方程兜底前面：题面含 =，否则会被当成「解方程」抢走，
    //   而这里要解的恰恰不是 x，是算 f(3) 等于几。
    //   只认 f 不认任意字母 —— 放宽到 [a-z] 会把 g(2)、v(3) 这种向量记号也吸进来。
    if (/f\s*\(\s*[a-zA-Z]\s*\)\s*[=＝]/.test(raw) && /f\s*\(\s*-?[\d.]+\s*\)/.test(raw)) {
      task = TASKS.find(t => t.sem === 'function_value|函数值');
      hitWord = null;
    }
    // 兜底：任务词一个都没命中，但题面本身就是一条含未知数的等式 —— 那就是方程。
    //   放在这里而不是板块词里，是因为「方程」「的解」这类词太宽：
    //   「切线方程」「不等式的解集」「x平方在x=3的函数值」都含这几个字，
    //   塞进词表会当场抢走 13 条回归。先让任务词认领，认领不了才按形状判。
    if (!task && !/[<>≤≥]/.test(raw) && /[=＝]/.test(raw)) {
      const r = solveEquation(raw);
      if (r.ok) return r;
    }
    // 纯数值算式：没有任务词、没有未知数 —— 「计算 √(9²-6²)」「计算 (-2)³+|-3|」就是这种。
    //   中考必考，而题面里一个任务词都没有。判据是「在空环境下能算出数」：
    //   算得出来说明式子里没有自由变量，那就是一道算术题。
    const body0 = raw.replace(/^[\s，,]*(?:计算|求值|求|化简)[\s]*/, '');
    if (body0 && body0 !== raw) {
      try {
        const e0 = toExpr(body0);
        const f0 = parse(e0);
        if (!varsOf(f0).size) {
          const y = evalAt(f0, { e: Math.E, pi: Math.PI });
          if (Number.isFinite(y)) {
            return { ok: true, task: '数值计算', expr: e0, value: y,
              text: `${e0} = ${fmt(y)}` };
          }
        }
      } catch { /* 不是纯算式，按原来的「没听懂」处理 */ }
    }
    // 必须带 !task —— 前面几条兜底可能已经把 task 认领了（f(x)= 那条就是），
    //   无条件 return 会把刚认出来的任务又扔回「没听懂」。
    if (!task) return { ok: false, why: '没听懂要做什么运算（求导 / 积分 / 极限 / 切线 / 极值 / 函数值 / 不等式）', input: raw };
  }

  /* 2. 义原确认 */
  const confirmed = hitWord ? confirmSememe(hitWord, task.sem) : false;

  /* 2.5 义原路由 —— 分支由义原上挂的法则决定，不是由表里写死的 engine 决定 */
  //   命中的词先落成义原（task.sem），再看这个义原上挂着哪条法则，
  //   法则指向哪段代码就走哪段。表里的 engine 降级成兜底：
  //   求导 / 积分 / 极限 / 多元这几块的法则还没补，先用它顶着。
  //   路由必须命中：义原上挂的法则决定走哪段代码，挂不上就说明这个义原
  //   还没接执行分支 —— 这时要明确报出来，不能靠表里写死的 engine 兜底。
  //   以前 TASKS 里每条都带一个 engine，于是「义原接上了没有」永远看不出来：
  //   接不上也照样能算，因为走的还是那个写死的字段。兜底一删，缺口立刻暴露。
  const routed = routeBySememe(task.sem);
  if (!routed) {
    return { ok: false, kind: 'not_implemented', input: raw,
      reason: `「${String(task.sem).split('|')[1]}」这个义原上还没挂执行分支，`
        + `LAW_DRIVER 里没有它下面的法则 —— 认得出是什么题，但算不了` };
  }
  task = { ...task, engine: routed.engine, law: routed.law, laws: routed.laws };

  /* 3. 剥掉任务词 */
  let body = hitWord ? raw.split(hitWord).join('') : raw;
  // 同一个任务的其它写法也一起剥掉。
  //   hitWord 只取第一个命中的词，于是「求 lim sin(x)/x 当 x 趋于 0 的极限」里
  //   只剥了 lim，尾巴上还剩「的极限」—— 两个中文字一路进 toExpr 就报
  //   「看不懂的字符：极」。而口语和卷面上「说了两遍任务词」几乎是常态
  //   （求极限…的极限 / 求定积分…的积分 / 求导数…的导数）。
  //   剥的顺序按 words 里的长短排，长词先剥不会被短词吃掉。
  if (task) for (const w of task.words) body = body.split(w).join('');
  // 「解不等式 2x+1>5」剥掉「不等式」后剩「解 2x+1>5」——
  //   「解」是动词不是式子的一部分，不去掉 toExpr 会报「看不懂的字符：解」。
  body = body.replace(/^[\s，,]*(?:解|求|计算|化简|判断)[\s]*/, '');
  // 「求函数 y=x²-2x+3 的最小值」：剥掉任务词后还剩「函数」两个字，
  //   它是名词不是式子的一部分。留着 toExpr 会报「看不懂的字符：函」。
  body = body.replace(/^函数\s*/, '');
  // 「求 f(x)=x³-3x 的导数」：f(x)= 是函数的写法，不是要解的方程。
  //   不剥掉的话 `=` 会一路进 toExpr，报「看不懂的字符」——
  //   而导数题十有八九就是这么写的。只在求导 / 积分时剥：
  //   别的任务里 `x=3` 是「在这一点」，剥掉就把点也剥没了。
  // 「已知 x>0，求 x+1/x 的最小值」：条件句在式子前面，逗号隔开。
  //   不剥掉的话「已」会一路进 toExpr 报错 —— 而条件句在中学题里几乎必出现。
  //   只剥「带不等号的条件」，不剥「已知 sinα=3/5，」这种等式条件：
  //   后者是题目给的已知量本身，剥掉就等于把条件扔了。
  body = body.replace(/^已知[^，,。；]*[<>＞＜≥≤][^，,。；]*[，,。；]\s*/, '');
  // 「求曲线 y=x³ 在点(1,1)处的切线方程」：剥掉「曲线」和 y= 前缀。
  //   切线题十有八九是这么写的，留着「曲」字 toExpr 当场报「看不懂的字符」。
  if (task && task.engine === 'tangent') {
    body = body.replace(/^曲线\s*/, '');
  }
  if (task && (task.engine === 'd' || task.engine === 'integrate' || task.engine === 'tangent')) {
    body = body.replace(/^[a-zA-Z]\s*\(\s*[a-zA-Z]\s*\)\s*[=＝]/, '');
    body = body.replace(/^y\s*[=＝]/, '');
  }
  // 「∫x²dx」里的 dx 是微分记号，不是变量乘积 —— 留着会被读成 d 乘 x。
  body = body.replace(/d\s*([a-zA-Z])\s*$/g, '').replace(/d\s*([a-zA-Z])(?=[+\-]|$)/g, '');

  /* 3.5 π 换成数值（区间端点要用） */
  body = body.replace(/pi|π/gi, '3.141592653589793');

  /* 4. 抽 f(x)= 定义（要在抽点之前，不然 x= 会被当成点） */
  let expr = null, varName = 'x';
  const def = parseDef(body);
  if (def) {
    varName = def.v;
    expr = toExpr(def.body);
    body = body.replace(def.matched, '');
  }

  /* 4.5 多点坐标 / 方向向量 —— 必须在 toExpr 之前，逗号会被当噪声删掉 */
  let multiPoint = null, dirVec = null;
  if (task.engine === 'gradient' || task.engine === 'directional') {
    const mp = parseMultiPoint(body);
    if (mp) { multiPoint = mp; body = body.replace(mp.matched, ''); }
    const dv = parseDir(body);
    if (dv) { dirVec = dv; body = body.replace(dv.matched, ''); }
  }

  /* 5. 抽点 / 区间 */
  let point = null, range = null;
  if (task.engine === 'limit') {
    const m = body.match(/(?:趋于|趋向|趋近于|→|->)\s*(-?\d+(?:\.\d+)?|无穷大?|∞)/);
    if (m) {
      point = { v: 'x', at: /无穷|∞/.test(m[1]) ? (m[1].startsWith('-') ? -Infinity : Infinity) : Number(m[1]), matched: m[0] };
      body = body.replace(/[a-zA-Z]?\s*(?:趋于|趋向|趋近于|→|->)\s*(-?\d+(?:\.\d+)?|无穷大?|∞)\s*时?/g, '');
    }
    body = body.replace(/当|时/g, '');
  } else {
    const r = parseRange(body);
    if (r && (task.engine === 'integrate' || task.engine === 'range')) {
      range = r;
      body = body.replace(r.matched, '');
      // 抽掉区间后还剩「在…上」「在…中」这类方位词，它们不是式子的一部分。
      //   不去掉 toExpr 会报「看不懂的字符：上」—— 而「在 [a,b] 上」恰恰是
      //   定积分和最值题最标准的写法，几乎每道题都这么写，等于这类题全进不来。
      body = body.replace(/在\s*/g, '').replace(/\s*[上中内]\s*/g, '');
    }
    const p = parsePoint(body);
    if (p) {
      point = p;
      body = body.replace(p.matched, '');
      if (p.v && p.v !== 'x' && p.v !== varName) varName = p.v;   // f(2) 形式 p.v 是 null，不能拿来覆盖
    }
  }

  /* 5.5 偏导数：抽「对 x / 关于 x」 */
  let partialW = null;
  if (task.engine === 'partial') {
    const m = body.match(/(?:对|关于)\s*([a-zA-Z])/);
    if (m) { partialW = m[1]; body = body.replace(m[0], ''); }
  }

  /* 6. 表达式：优先用 f(x)= 里的，其次用剩下的正文 */
  if (!expr) expr = toExpr(body);
  if (!expr) {
    return { ok: false, why: '听懂了要做什么，但没抽出表达式', input: raw, task: task.sem };
  }

  /* 6.5 不等式：parse 不认不等号，要先拆 */
  if (task.engine === 'inequality') {
    const base = { input: raw, task: task.sem, sememeConfirmed: confirmed, expr, var: varName };
    const p = parseIneq(expr);
    if (!p) return { ...base, ok: false, reason: '没找到不等号（大于 / 小于 / 大于等于 / 小于等于）' };
    let L, R;
    try { L = simp(parse(p.L)); R = simp(parse(p.R)); } catch (e) {
      return { ...base, ok: false, reason: '不等式两边看不懂：' + e.message };
    }
    const g = simp(ADD(L, NEG(R)));
    const r = runInequality(g, varName, p.op);
    return { ...base, ...r, ok: r.ok, op: p.op };
  }

  const v = varName;
  let f;
  try { f = simp(parse(expr)); } catch (e) {
    return { ok: false, why: '表达式看不懂：' + e.message, input: raw, expr, task: task.sem };
  }

  /* 7. 分派 */
  const base = { input: raw, task: task.sem, sememeConfirmed: confirmed, expr, var: v };

  try {
    if (task.engine === 'd') {
      // 求导就是求导。之前这里调 prove()，把每一步的依据顺 from 链展开到根，
      //   再挂上 proof / roots / mem / definition —— 那是在给「算」披「证」的外衣。
      //   求导算出结果不需要证明链：它是按规则代入，不是从公理推结论。
      //   证明是 prove.js 的事，计算层别越界。
      const r = d(expr, v);
      const whyNames = (r.why || []).map(x =>
        (x && typeof x === 'object') ? (x.zh || String(x.ruleKey || '').split('|')[1]) : x);
      return { ...base, ok: true, text: r.text, why: whyNames };
    }

    if (task.engine === 'integrate') {
      // 积分的法则和导数不一样：它们不是「缺一条就算不了」，而是「一条条路」。
      //   ∫f 积不出来可能是缺幂公式，也可能是缺分部积分 —— 缺哪条决定下一步补什么。
      //   所以这里不阻断，只把「手上有哪几条、缺哪几条」查清楚：
      //   算出来了就把用到的法则串成依据；算不出来就把缺的法则报出来，
      //   这样 missing_rule 才不是一句空话 —— 它得说得出我缺的是哪条。
      const intNeed = [
        ['int_constant', '常数的积分'],
        ['int_power', '幂函数的原函数'],
        ['int_sum', '和差的积分'],
        ['int_const_mult', '常数因子提出积分号'],
        ['int_linear_substitution', '线性换元'],
        ['int_by_parts', '分部积分'],
      ];
      if (range) intNeed.push(['int_newton_leibniz', '牛顿-莱布尼茨公式']);
      const intHave = intNeed.filter(([p]) => lawByPrefix(p));
      const intMiss = intNeed.filter(([p]) => !lawByPrefix(p));
      const intWhy = intHave.map(([p]) => lawByPrefix(p).key.split('|')[1]);
      const missTxt = intMiss.length ? `（义原库里还缺「${intMiss.map(([, n]) => n).join('、')}」）` : '';

      if (range) {
        const r = runDefinite(f, v, range.a, range.b);
        return { ...base, ...r, ok: r.ok, definite: true, a: range.a, b: range.b, why: intWhy };
      }
      const r = integrateChecked(expr, v);
      // kind 是「积不出来」的两种：nonelementary（证明了不可能）/ missing_rule（我缺规则）。
      //   混成一句就是在自欺 —— 前者是数学的边界，后者是我的缺口。
      //   缺口那一支现在能指名道姓：手上有哪些法则、缺哪些，一眼看出该补哪条。
      if (!r.ok && r.kind === 'missing_rule') {
        return { ...base, ok: false, kind: r.kind,
          reason: r.reason + missTxt,
          have: intWhy, missing: intMiss.map(([, n]) => n) };
      }
      return { ...base, ok: r.ok, text: r.anti, reason: r.reason, kind: r.kind, sem: r.sem, by: r.by, why: intWhy };
    }

    if (task.engine === 'limit') {
      // 极限三条路，各自是一条法则：连续点直接代入、未定式用洛必达、结构匹配基本极限表。
      //   引擎里按这个顺序试，试到哪条就报哪条 —— 报不出方法的极限不能算答案。
      const needL = needLaws([
        ['limit_continuous_substitute', '连续点极限等于函数值'],
        ['limit_lhopital', '洛必达法则'],
        ['limit_basic_table', '基本极限表'],
      ]);
      if (!needL.ok) return { ...base, ok: false, kind: 'not_implemented', reason: needL.reason + '，极限算不出' };
      const to = point ? point.at : 0;
      const r = limitChecked(expr, v, to);
      return { ...base, ok: r.ok, text: r.text, reason: r.reason, to, why: needL.why };
    }

    if (task.engine === 'tangent') {
      if (!point) return { ...base, ok: false, reason: '切线要指定在哪一点（比如「在 x=2 处」）' };
      // 切线 = 导数的几何意义（斜率等于 f'(x₀)）+ 代入求值（点和纵坐标）。
      //   以前这两件事都藏在 runTangent 里，一句依据都没有 ——
      //   读者看不出「为什么斜率是导数」，也看不出这一步能不能被别处复用。
      const need = needLaws([
        ['deriv_tangent_line', '切线方程与导数的几何意义'],
        ['func_value_substitute', '代入求函数值'],
      ]);
      if (!need.ok) return { ...base, ok: false, kind: 'not_implemented', reason: need.reason + '，切线算不出' };
      const wantEq = hitWord.includes('方程');
      const r = runTangent(f, v, point.at, wantEq);
      return { ...base, ...r, ok: r.ok, kind: wantEq ? '切线方程' : '切线斜率', why: need.why };
    }

    if (task.engine === 'extremum') {
      // 极值三步：驻点（f'=0）→ 判类型（二阶导符号）→ 算纵坐标（代入）。
      //   这三步是三条独立的法则，不是一件事。
      //   尤其第一步和第二步必须分开：驻点只是候选，x³ 在 0 处 f'=0 却不是极值，
      //   混成一句「导数为零就是极值点」是错的。
      const need = needLaws([
        ['deriv_stationary', '驻点即导数为零的点'],
        ['deriv_extremum_second', '二阶导符号判极值类型'],
        ['func_value_substitute', '代入求函数值'],
      ]);
      if (!need.ok) return { ...base, ok: false, kind: 'not_implemented', reason: need.reason + '，极值判不出' };
      const r = runExtremum(f, v);
      return { ...base, ...r, ok: r.ok, why: need.why };
    }

    if (task.engine === 'domain') {
      const f = parse(expr);
      const vars = [...varsOf(f)];
      if (vars.length !== 1) return { ...base, ok: false, reason: '定义域要一个自变量，式子里的变量不是恰好一个' };
      const v = vars[0];
      const cons = domainConstraints(f);
      if (!cons.length) {
        return { ...base, ok: true, text: `${show(f)} 里没有分母、偶次根号、对数，所有实数代进去都算得出有限值，定义域是 R` };
      }
      const lawMap = { denom: 'domain_denominator', root: 'domain_even_root', log: 'domain_log' };
      const need = [...new Set(cons.map(c => lawMap[c.type]))];
      const missingLaw = need.filter(k => !lawByPrefix(k));
      if (missingLaw.length) {
        return { ...base, ok: false, kind: 'not_implemented',
          reason: `义原库里缺「${missingLaw.map(k => k.split('|')[1]).join('、')}」这条法则，定不了定义域` };
      }
      const ivs = scanDomain(f, v);
      if (!ivs.length) return { ...base, ok: false, reason: `${show(f)} 在实数范围内处处算不出有限值，定义域是空集` };
      const why = need.map(k => lawByPrefix(k)).filter(Boolean).map(L => `${L.key.split('|')[1]}`).join('、');
      const lines = cons.map(c => {
        const sub = show(c.sub);
        if (c.type === 'denom') return `分母 ${sub} ≠ 0 —— 分母为零时式子没有意义（不是无穷大，是根本没有这个数）`;
        if (c.type === 'root') return `偶次根号下 ${sub} ≥ 0 —— 实数里负数开偶次方没有定义，等号能取到`;
        return `对数的真数 ${sub} > 0 —— 真数不能是 0 也不能是负的，注意这里没有等号`;
      });
      return { ...base, ok: true, value: ivs.map(iv => ivStr(iv)),
        text: `${lines.join('；')}。所以定义域是 ${ivs.map(iv => `x ∈ ${ivStr(iv)}`).join(' ∪ ')}`
          + (why ? `（依据：${why}）` : '') };
    }

    if (task.engine === 'monotonic') {
      // 单调区间就是「导数符号定单调」这条法则在具体函数上的展开：
      //   端点来自驻点（f'=0）和定义域断点，每一段里符号不变，一段一个单调区间。
      //   两条法则缺一条都不行 —— 缺前者不知道为什么端点在这，
      //   缺后者不知道一段里为什么符号不变。
      const needMono = needLaws([
        ['deriv_sign_monotonic', '导数符号定单调'],
        ['deriv_stationary', '驻点即导数为零的点'],
      ]);
      if (!needMono.ok) {
        return { ...base, ok: false, kind: 'not_implemented', reason: needMono.reason + '，单调区间定不了' };
      }
      const f = parse(expr);
      const vars = [...varsOf(f)];
      if (vars.length !== 1) return { ...base, ok: false, reason: '单调区间要一个自变量' };
      const v = vars[0];
      const g = simp(diff(f, v));
      // 单调区间的端点就是导数的零点，再按导数符号分段。
      //   和定义域一样用扫描：导数可能是有理式或含根号，符号解要分类讨论，
      //   扫一遍符号就出来了，端点用二分细化。
      const gv = x => { try { return evalAt(g, { [v]: x, e: Math.E }); } catch { return NaN; } };
      const dom = scanDomain(f, v);
      if (!dom.length) return { ...base, ok: false, reason: `${show(f)} 在实数范围内没有定义` };

      // 找 f' 的变号点，按它把每一段定义域切开，逐段判符号。
      //
      //   扫描范围必须跟着定义域走，不能写死 [-30, 30]。
      //   以前是写死的，于是 ln(x)+x 报出增区间 (-∞, -1) —— 那一段 ln(x) 根本没定义，
      //   答案直接错，而且错得看不出来（形式上很像个正常答案）。
      //   现在按 scanDomain 给出的每一段分别扫，段外的东西进不来。
      //
      //   端点仍然要二分：直接取扫描网格点会得到 -0.99、1.01 这种「差一点」的边界，
      //   而卷面答案是 -1 和 1。
      const segs = [];
      for (const d of dom) {
        const A = d.lo === -Infinity ? -30 : d.lo;
        const B = d.hi === Infinity ? 30 : d.hi;
        if (!(B > A)) continue;
        const N = 4000, step = (B - A) / N;
        const rs = [];
        let prevX = null, prevS = 0;
        for (let i = 0; i <= N; i++) {
          const x = A + step * i;
          const s0 = Math.sign(gv(x)) || 0;
          if (s0 === 0) continue;
          if (prevS !== 0 && s0 !== prevS) {
            let a = prevX, b = x;
            for (let k = 0; k < 90; k++) {
              const m = (a + b) / 2;
              const sm = Math.sign(gv(m)) || 0;
              if (sm === prevS) a = m; else b = m;
            }
            rs.push(cleanify((a + b) / 2));
          }
          prevS = s0; prevX = x;
        }
        const cuts = [A, ...rs.filter(x => x > A && x < B).sort((p, q) => p - q), B];
        for (let i = 0; i + 1 < cuts.length; i++) {
          const lo = cuts[i], hi = cuts[i + 1];
          if (!(hi > lo)) continue;
          const mid = (lo + hi) / 2;
          const s0 = Math.sign(gv(mid)) || 0;
          if (s0 === 0) continue;
          // 段的两端：碰到定义域端点就沿用它的开闭（ln 的 0 是开，闭区间的端点是闭），
          //   碰到驻点一律开（驻点处导数为 0，既不算增也不算减）。
          // 用下标判，不用数值比 —— 无穷那一端 B 是 30（扫描截断值），
          //   拿 hi === d.hi 去比永远不成立，会把 +∞ 印成 30。
          const atLo = i === 0, atHi = i + 2 === cuts.length;
          const loTxt = atLo ? (d.lo === -Infinity ? '-∞' : niceNum(d.lo)) : niceNum(lo);
          const hiTxt = atHi ? (d.hi === Infinity ? '+∞' : niceNum(d.hi)) : niceNum(hi);
          const loB = atLo && d.loClosed ? '[' : '(';
          const hiB = atHi && d.hiClosed ? ']' : ')';
          segs.push({ s: s0, txt: `${loB}${loTxt}, ${hiTxt}${hiB}` });
        }
      }
      if (!segs.length) {
        return { ...base, ok: false, reason: `导数 ${show(g)} 在定义域内恒为 0 或算不出符号，单调区间定不了` };
      }

      const inc = segs.filter(x => x.s > 0), dec = segs.filter(x => x.s < 0);
      const segStr = arr => arr.map(x => x.txt).join('、');
      return { ...base, ok: true, derivative: show(g), why: needMono.why,
        text: `f'(x) = ${show(g)}。令 f'(x) > 0 得增区间：${inc.length ? segStr(inc) : '无'}；`
          + `f'(x) < 0 得减区间：${dec.length ? segStr(dec) : '无'}` };
    }

    if (task.engine === 'range') {
      // 最值和极值不是一回事：极值只看驻点，最值还要跟端点比。
      //   缺「驻点」就不知道候选点在哪，缺「比端点」就会漏掉端点，
      //   缺「代入求值」就报不出具体数值。三条都要。
      const needRange = needLaws([
        ['func_range_endpoint_compare', '区间最值要在驻点和端点里比'],
        ['deriv_stationary', '驻点即导数为零的点'],
        ['func_value_substitute', '代入求函数值'],
      ]);
      if (!needRange.ok) {
        return { ...base, ok: false, kind: 'not_implemented', reason: needRange.reason + '，最值算不出' };
      }
      // 没给区间就不是最值题 —— 全局最值要看两端趋向，那是极限的活，别硬算。
      //   只有一个例外：二次函数。抛物线的顶点唯一确定极值，而且它是全局的，
      //   不需要区间也成立。三次以上不行（两端趋向无穷，根本没有全局最值），
      //   所以只对二次放行，其余照旧报缺。
      if (!range) {
        const qd = quadCoefOf(f, v);
        if (qd) {
          const { a, b } = qd;
          const xv = -b / (2 * a);
          const yv = a * xv * xv + b * xv + qd.c;
          const up = a > 0;
          const wantMin = /最小值/.test(raw), wantMax = /最大值/.test(raw);
          // 只说「最值」时两个都没命中 —— 这时按开口方向说：
          //   开口向上就是最小值。不加这一层会印出「最大值是 0」，
          //   而 x² 的最大值是无穷，这句话直接错。
          const label = up ? '最小' : '最大';
          if ((wantMin && !up) || (wantMax && up)) {
            return { ...base, ok: true, text:
              `y = ${show(f)} 是二次函数，开口${up ? '向上' : '向下'}，顶点是${up ? '最小' : '最大'}值 —— `
              + `所以它没有${wantMin ? '最小' : '最大'}值（x 越大，y 越趋于 ${up ? '+∞' : '-∞'}）。`
              + `题目问的这个极值不存在` };
          }
          return { ...base, ok: true, value: yv, at: xv,
            text: `y = ${show(f)} 是二次函数，开口${up ? '向上' : '向下'}，顶点是${up ? '最小' : '最大'}值。`
              + `x = -b/(2a) = ${fmt(xv)}，此时 y = ${fmt(yv)}。`
              + `所以${wantMin ? '最小' : wantMax ? '最大' : label}值是 ${fmt(yv)}（在 x = ${fmt(xv)} 处取到）` };
        }
        // 除二次函数之外，无区间还能直接定最值的只有基本不等式那一类。
        const amgm = tryAMGM(f, v, raw);
        if (amgm) return { ...base, ok: true, ...amgm };
        return { ...base, ok: false, reason: '最值要指定区间（比如「在 [0,1] 上的最大值」）—— 无区间时只有二次函数（靠顶点）和 x+a/x（靠基本不等式）能直接定' };
      }
      const want = hitWord === '最大值' ? 'max'
        : hitWord === '最小值' ? 'min'
        : hitWord === '值域' ? 'range' : 'both';
      const r = runRange(f, v, range.a, range.b, range, want);
      return { ...base, ...r, ok: r.ok, closedLo: range.closedLo, closedHi: range.closedHi, why: needRange.why };
    }

    if (task.engine === 'gradient' || task.engine === 'directional') {
      // 梯度就是偏导数的打包，方向导数就是梯度跟单位方向向量的内积 ——
      //   三条法则串成一条链，缺哪条都断。
      //   方向导数那条特别要强调「单位化」：不单位化算出来的是倍率不是导数，
      //   给方向 (3,4) 直接点乘会得到真值的 5 倍。
      const needMD = needLaws(task.engine === 'gradient'
        ? [['gradient_is_partial_vector', '梯度是偏导数组成的向量'],
           ['partial_derivative_fix_others', '偏导数就是把其余变量当常数求导']]
        : [['directional_derivative_dot', '方向导数是梯度与单位方向向量的内积'],
           ['gradient_is_partial_vector', '梯度是偏导数组成的向量'],
           ['partial_derivative_fix_others', '偏导数就是把其余变量当常数求导']]);
      if (!needMD.ok) {
        return { ...base, ok: false, kind: 'not_implemented', reason: needMD.reason + '，算不出' };
      }
      const vars = [...varsOf(f)].sort();
      if (vars.length === 0) return { ...base, ok: false, reason: '表达式里没有自变量，谈不上梯度' };
      if (!multiPoint) return { ...base, ok: false, reason: '要指定在哪一点，比如「在(1,2)处」' };

      let env = {};
      if (multiPoint.coords) {
        if (multiPoint.coords.length !== vars.length) {
          return { ...base, ok: false, reason: `表达式有 ${vars.length} 个变量（${vars.join('、')}），但给了 ${multiPoint.coords.length} 个坐标` };
        }
        vars.forEach((v, i) => { env[v] = multiPoint.coords[i]; });
      } else {
        env = { ...multiPoint.named };
        for (const v of vars) {
          if (!(v in env)) return { ...base, ok: false, reason: `变量 ${v} 没给值` };
        }
      }

      if (task.engine === 'gradient') {
        const r = runGradient(f, vars, env);
        return { ...base, ...r, ok: r.ok, vars, env, why: needMD.why };
      }

      if (!dirVec) return { ...base, ok: false, reason: '方向导数要指定方向，比如「沿(3,4)方向」' };
      const r = runDirectional(f, vars, env, dirVec.vec);
      return { ...base, ...r, ok: r.ok, vars, env, dir: dirVec.vec, why: needMD.why };
    }

    if (task.engine === 'partial') {
      // 偏导数不引入新算法 —— 就是把其余变量当常数，对指定变量用一元求导那一套。
      //   所以这条法则的 note 里说「y 就是那个 3」：d/dx(x²·3) 和 ∂/∂x(x²y) 是同一件事。
      const needP = needLaws([['partial_derivative_fix_others', '偏导数就是把其余变量当常数求导']]);
      if (!needP.ok) {
        return { ...base, ok: false, kind: 'not_implemented', reason: needP.reason + '，偏导算不出' };
      }
      const w = partialW || v;
      const df = simp(diff(f, w));
      return { ...base, ok: true, text: show(df), w, assumed: !partialW, why: needP.why };
    }

    if (task.engine === 'eval') {
      if (!point) return { ...base, ok: false, reason: '求函数值要指定代入哪个点' };
      // 求函数值就是「代入」这一条法则。
      //   看着最基础，但切线斜率、极值纵坐标、最值、值域的数值答案全都要它 ——
      //   它是所有数值答案的最后一步，单独成条之后每个数都能追到凭什么来。
      const needEval = needLaws([['func_value_substitute', '代入求函数值']]);
      if (!needEval.ok) return { ...base, ok: false, kind: 'not_implemented', reason: needEval.reason + '，求不出函数值' };
      const r = runEval(f, v, point.at);
      return { ...base, ...r, ok: r.ok, why: needEval.why };
    }
  } catch (e) {
    return { ...base, ok: false, reason: '算的时候出错：' + e.message };
  }

  return { ...base, ok: false, reason: '引擎没接上' };
}

export { toExpr, parsePoint, parseRange, parseDef, parseIneq, parseMultiPoint, parseDir, varsOf, confirmSememe, polyCoeffs, solvePoly, runInequality, runGradient, runDirectional, simpson, sl };
