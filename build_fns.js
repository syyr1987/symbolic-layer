/** 构造函数的公共层 —— 义原的 `def.build` 和法则的 `law.build` 都从这里拿。
 *
 *  ── 为什么要有这个文件 ──
 *
 *  以前构造函数散在两个地方：`plane_prove.js` 的 `PLANE_BUILD_FNS`、
 *  `solid_prove.js` 的 `BUILD_FNS`。`prove.js` 自己一份都没有，只有四个
 *  `ratio_*` 数值函数。
 *
 *  后果是：`prove()` 不传 `opts.buildFns` 时，带 build 的法则**悄悄退化成
 *  普通合一** —— 结论里的 `?v` 直接从目标绑过去，构造那一步一步都没跑。
 *  表现出来就是「勾股定理在 sq 没给值的时候也成立」、「√2 的平方等于 2」。
 *  不是算出来的，是假设出来的。
 *
 *  2026-11-16 把 `prove.js:800` 改成无条件走构造，退化没了；缺的函数从
 *  这里补。`opts.buildFns` 仍然优先 —— 领域层有点序差异（立体的 A1/B1），
 *  传了自己的就用它，没传用这里的。
 *
 *  ── 关于「平方」和「无理数」 ──
 *
 *  这里 `square` 走**根式域**（`school_trig.js` 的 `parseR`/`rMul`），
 *  `square('sqrt(2)')` 精确返回 `'2'`，一分不差。这不是近似。
 *
 *  「别用平方」说的不是「平方算错了」，是**别拿平方当记忆格式**：
 *  事实层该记 `len(A,B,sqrt(2))`（我知道的是「这条边 √2」），
 *  `sq(A,B,2)` 是算出来的（平方是勾股定理的内部形态）。
 *  反过来把 `sq` 当记忆格式，就是用计算能力去规定记忆的写法 ——
 *  算不了的就不许记，记忆层给计算层让路。量纲上也站不住：`len` 是 m，
 *  `sq` 是 m²，物理里这是两个东西。
 *
 *  立体几何层（`solid_prove.js`）早就按这个分工做了：`lenStrOf` 把距离平方
 *  开成 `sqrt(2)` 写进事实，`square` 在计算时再乘回去。平面层这一轮接上。
 */

/* 只从 school_trig.js 拿函数声明形式的东西。
 *   为什么不用 `rSub` / `rNeg`：它们在 school_trig.js 里是 `export const`（箭头函数），
 *   和本文件构成循环 import 时不提升。直接 import 会撞
 *   `Cannot access 'rSub' before initialization` —— 从 `_t_move9.mjs` 直接进
 *   build_fns.js 不报（入口先初始化 build_fns），从 `_reg_school.js` 进就报
 *   （入口先初始化 school_trig）。这种「换个入口就炸」的 bug 最难查，
 *   干脆不用它们，`negR` 在下面自己写三行。 */
import { parseR, rStr, rMul, rAdd, rDiv, rat, rToNum, trigExact, sqrtRat, parseRat } from './school_trig.js';

/** 取负。和 school_trig.js 的 rNeg 同一个意思，不 import 的原因见上。 */
const negR = (A) => ({ terms: A.terms.map((t) => ({ coef: -t.coef, k: t.k })), den: A.den });
const subR = (A, B) => rAdd(A, negR(B));

const LETTER_ORDER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const POINT_RE = /[A-Z][0-9]*/g;

/** 点的排序键。只认首字母 —— A 和 A1 同序，够用。
 *
 *  立体几何的点序是 A,B,C,D,A1,B1,C1,D1（底面四点 + 上底面四点），
 *  和首字母序不同：`line_of(A1, B)` 在这里是 `A1B`，在立体是 `BA1`。
 *  所以立体传自己的 `BUILD_FNS`，覆盖这里的 `line_of`。
 *  平面只有单字母点，两者一致。
 */
const ord = (p) => {
  const i = LETTER_ORDER.indexOf(String(p)[0]);
  return i < 0 ? 999 : i;
};

/** 最大公约数。只给 decToFrac 约分用。 */
function gcdOf(a, b) { while (b) { [a, b] = [b, a % b]; } return a; }

/** 小数 → 分数串。根式域只认整数和分数，`parseR('0.5')` 返回 null。
 *
 *  为什么必须转，而不是「让坐标只写整数」：
 *    坐标里有小数太常见 —— `A(1.5, 2)`、中点 `(0.5, 1)`、斜率 `1/3` 的截距。
 *    一遇到小数整条坐标化就失效，而且是**静默失效**：
 *    build 返回 null → forwardOnce 判 ok=false → 跳过 → 不报错。
 *    `square('0.5')` 现在就返回 null，实测确认。
 *
 *  0.5 → 1/2 是精确的，不是近似。这也是不能改成浮点的理由：
 *    浮点会让 `sq(A,B,0.25)` 和 `sq(A,B,1/4)` 变成两个串，事实层出现两份。
 */
function decToFrac(s) {
  const t = String(s).trim();
  if (!/^-?\d*\.\d+$/.test(t)) return t;          // 整数、分数、根式原样交给 parseR
  const neg = t.startsWith('-');
  const body = neg ? t.slice(1) : t;
  const [ip, fp] = body.split('.');
  const den = Math.pow(10, fp.length);
  const num = Number(ip || '0') * den + Number(fp);
  const g = gcdOf(num, den) || 1;
  return `${neg ? '-' : ''}${num / g}/${den / g}`;
}

/** 两个端点规范成同一个线段名。
 *
 *  同一点必须抛，不能返回 'AA'。
 *    前向链枚举前提组合时会把两个不同的变量绑到同一个点（义原里没有
 *    「P ≠ Q」这种前提可写），于是 `line_of(A, A)` 算出 'AA'，一条根本不
 *    存在的线被当成真直线塞进 `in()`/`perp_ll()`/`para_ll()`，往下污染。
 *    返回 null 也不够 —— `prove.js` 拦 null，但 `refute.js` 只在抛异常时
 *    才跳过，会把 null 当算出来的值继续用。抛异常是两条路都能拦住的写法。
 */
function lineOf(a, b) {
  if (a === b) throw new Error(`line_of 需要两个不同的点，给的是同一个点 ${a}`);
  /* 返回项 line(A,B)，不再拼字符串 'AB'。
   *   为什么不用 ord 排序：line(A,B) 和 line(B,A) 是同一条线，
   *   合一里认得出（prove.js 的 SYMMETRIC 登记了 line）。
   *   以前要排序是因为字符串 'AB' ≠ 'BA'，不排就对不上。
   */
  return `line(${a},${b})`;
}

/** 从线段名拆端点。必须用 `POINT_RE`，不能用 `[...line]` ——
 *  顶点名有 A1/B1 这种两个字符的，按字符拆会把 'AA1' 拆成 ['A','A','1']。 */
const endsOf = (seg) => {
  const t = String(seg == null ? '' : seg).trim();
  const m = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(t);
  if (m) return [m[1], m[2]];
  const pts = t.match(POINT_RE) || [];
  if (pts.length !== 2) throw new Error(`要一条两点线段名，给的是 ${seg}`);
  return ord(pts[0]) <= ord(pts[1]) ? pts : [pts[1], pts[0]];
};

/** 两条共顶点的线段，除了公共顶点之外另外两端连成的那条线。AB、AC → BC。 */
const otherEnds = (ab, ac) => {
  let pa, pb;
  try { pa = endsOf(ab); pb = endsOf(ac); } catch { return null; }
  const common = pa.filter((x) => pb.includes(x));
  if (common.length !== 1) return null;
  const x = pa.find((y) => y !== common[0]);
  const y = pb.find((z) => z !== common[0]);
  if (!x || !y || x === y) return null;
  return lineOf(x, y);
};

/** 根号写法归一。卷面写 `√2`，`parseR` 只认 `sqrt(2)`。
 *
 *  不做这层，`square('√2')` 会返回 null —— 不是「算不出」，是「没认出来」，
 *  两回事。认不出来算能力缺陷，算不出是数学事实。 */
const normRad = (s) =>
  String(s)
    .replace(/√\s*\(([^)]+)\)/g, 'sqrt($1)')
    .replace(/√\s*(\d+(?:\s*\/\s*\d+)?)/g, 'sqrt($1)')
    .replace(/\s+/g, '');

/** 数值构造：全走根式域，算不出来返回 null，不猜。
 *
 *  为什么返回 null 而不是抛：这些函数被 `evalBuild` 用 try/catch 包着，
 *  抛和返回 null 效果一样。但 null 更明确 —— 「这个值不存在」，
 *  而不是「出了个意外」。`evalBuild` 见 null 跳过这个绑定，整条法则产不出
 *  结论，是诚实的失败。
 */
const numBin = (fn) => (a, b) => {
  const A = parseR(normRad(a));
  const B = parseR(normRad(b));
  if (!A || !B) return null;
  const S = fn(A, B);
  return S ? rStr(S) : null;
};

export const COMMON_BUILD_FNS = {
  // ── 几何构造 ──
  line_of: lineOf,
  first_end: (seg) => endsOf(seg)[0],
  second_end: (seg) => endsOf(seg)[1],
  other_ends: (ab, ac) => {
    const r = otherEnds(ab, ac);
    if (r == null) throw new Error(`other_ends 算不出端点（${ab} / ${ac}）`);
    return r;
  },
  /** 一条线加公共点，反推另一端：`other_end(AB, A) = B`。 */
  other_end: (line, p) => {
    const ps = endsOf(line);
    const q = String(p || '');
    if (!ps.includes(q)) throw new Error(`${q} 不是 ${line} 的端点`);
    return ps.find((x) => x !== q);
  },
  /** 两条线求公共点：`shared_point(AB, AC) = A`。
   *
   *  这是「从线关系回到角」的桥：垂直说的是两条线，直角说的是一个角，
   *  中间要有人把线的端点翻译成角的三点。 */
  shared_point: (l1, l2) => {
    const a = endsOf(l1);
    const b = endsOf(l2);
    const common = a.filter((x) => b.includes(x));
    if (common.length !== 1) throw new Error(`${l1} 和 ${l2} 没有唯一公共点`);
    return common[0];
  },

  // ── 数值构造（根式域，精确）──
  add: numBin(rAdd),
  /** 减法。`rSub(A, B) = rAdd(A, rNeg(B))`。
   *
   *  这里原来写的是 `rAdd(A, rMul(rat(-1), B))` —— 当时是错的：`rat(-1)` 返回的是
   *  有理数对象 `{num, den}`，`rMul` 要的是根式对象 `{terms, den}`，
   *  一进去 `A.terms` 就是 undefined，抛 TypeError 被 evalBuild 的 catch 吃掉，
   *  于是 sub 永远返回 null。第八批加进来时没测过这条，2026-11-16 做 calc 时撞上。
   *
   *  **第十二批之后这种写法本身对了**（`rat()` 也返回根式对象）。注释留着：
   *  它记的是「两个长得像的类型混用会静默失败」，比这一行代码值钱。 */
  sub: numBin(subR),
  mul: numBin(rMul),
  div: numBin(rDiv),
  /** 长度的平方。`square('sqrt(2)')` → `'2'`，精确。
   *
   *  这是 `rule_len_sq`（长度的平方）那座桥：事实层记 `len`，勾股定理要 `sq`，
   *  平方在这一步真算出来。以前 `MATH_FNS` 里没有这个函数，带 build 的法则
   *  退化成普通合一，`sq(A,B,2)` 直接从目标绑成 2 —— 平方一步没跑，
   *  所以 `len(A,B,sqrt(2))` 也能「推出」`sq(A,B,3)`。 */
  square: (x) => {
    const A = parseR(normRad(x));
    if (!A) return null;
    const S = rMul(A, A);
    return S ? rStr(S) : null;
  },
  /** 开方。`sqrt('25')` → `'5'`，`sqrt('2')` → `'sqrt(2)'`。
   *
   *  这是 `rule_len_sq` 那座桥的**另一半**：`sq_len` 法则（已知边长平方求长度）
   *  的 build 写 `sqrt(?v1)`，从 sq 事实回到 len 事实。
   *
   *  为什么 `build` 里以前没有 sqrt：`sqrtR` 一直只在 `FORMULA_FNS`（`calc` 公式
   *  用的那套）里注册，`evalBuild` 查的是 `COMMON_BUILD_FNS || MATH_FNS`，
   *  两级都没有。所以 `build: {"?v1":"sqrt(?v2)"}` 会静默返回 null ——
   *  义原写对了、引擎还是不认。2026-11-16 第十一批补上这一行。
   *
   *  开不出的怎么办：返回根式串，不算小数。`sqrt(2)` 就记成 `sqrt(2)` ——
   *  这正是「无理数别算出来，留符号」那条要求，也是根式域存在的理由。
   */
  sqrt: sqrtR,

  // ── 坐标 → 几何 ──
  /** 两点距离的平方 —— 坐标层到几何层的桥。
   *
   *  谓词层说「P、Q 相距多少」是 `sq(?p,?q,?v)` / `len(?p,?q,?v)`；
   *  坐标层说「P 在 (x1,y1)」是 `coord(?p,?x1,?y1)`。
   *  这两句话在库里是两套事实，谁也推不出谁 —— 缺的正是这座桥。
   *
   *  走根式域，不走浮点：坐标可以是 `sqrt(2)`，`(√2-0)²` 精确等于 `2`，
   *  不是 `1.9999999996`。出来的是规范串（`5` / `2` / `1/4`），
   *  和事实层 `len(A,B,sqrt(2))` 的写法一致 ——
   *  证明层是字符串精确匹配，规范写法比算法本身更要紧。
   */
  coord_dist_sq: (x1, y1, x2, y2) => {
    const dx = subR(parseR(decToFrac(x2)), parseR(decToFrac(x1)));
    const dy = subR(parseR(decToFrac(y2)), parseR(decToFrac(y1)));
    if (!dx || !dy) return null;
    const S = rAdd(rMul(dx, dx), rMul(dy, dy));
    return S ? rStr(S) : null;
  },

  /** 两点连线的斜率 —— 坐标层到「线关系」的桥。
   *
   *  竖直线没有斜率。**抛异常，不返回 null**：
   *    refute.js 只在抛异常时跳过，返回 null 会被当成「算出来的空值」继续用，
   *    于是「斜率不存在」和「斜率是 0」混成一件事。line_of 那条注释记过同一个坑。
   */
  /** 三点坐标求三角形面积 —— 鞋带公式的绝对值除以 2。
   *
   *  为什么用鞋带不用「底乘高」：高要从第三条边算，还得判垂足落在哪；
   *  鞋带公式一个行列式覆盖全部情形，没有分支，也没有「高在哪」的问题。
   *  这和 coord_collinear 用行列式判共线是同一件事 ——
   *  面积为零就是共线，两条法则共用同一个行列式，只是取不取绝对值。
   *
   *  绝对值：行列式的符号取决于三点的绕向（顺/逆时针），而面积恒正。
   *  根式域没有 abs，用 rToNum 判符号再取负 ——
   *  这不是「转浮点算」，只判一个符号，值本身仍然是精确的根式。
   *
   *  退化（三点共线）由法则的 when 挡住，这里不判 ——
   *  build 的活是算，判是 when 的活。
   */
  coord_area_tri: (x1, y1, x2, y2, x3, y3) => {
    const R = x => parseR(decToFrac(x));
    const a1 = R(x1), b1 = R(y1), a2 = R(x2), b2 = R(y2), a3 = R(x3), b3 = R(y3);
    if (!a1 || !b1 || !a2 || !b2 || !a3 || !b3) return null;
    const det = subR(rMul(subR(a2, a1), subR(b3, b1)),
                     rMul(subR(a3, a1), subR(b2, b1)));
    if (!det) return null;
    const pos = rToNum(det) < 0 ? negR(det) : det;
    return rStr(rDiv(pos, rat(2)));
  },

  coord_slope: (x1, y1, x2, y2) => {
    const dx = subR(parseR(decToFrac(x2)), parseR(decToFrac(x1)));
    const dy = subR(parseR(decToFrac(y2)), parseR(decToFrac(y1)));
    if (!dx || !dy) return null;
    if (rStr(dx) === '0') throw new Error('竖直线没有斜率');
    return rStr(rDiv(dy, dx));
  },
};


/* ══════════ 公式求值：`calc(...)` ══════════
 *
 * ── 为什么要这一层 ──
 *
 *  义原里早就记了「这条法则怎么算」：
 *      triangle_area_sas.calc = "a*b*sin(rad(C))/2"
 *      trig_area_sss.calc    = "sqrt((a+b+c)/2*...)"
 *      build = { "?v4": "calc(trig_area_sas, ?v1, ?v2, ?v3)" }
 *
 *  但 `calc` 这个函数从来没实现过 —— `MATH_FNS` 里没有，`COMMON_BUILD_FNS`
 *  里也没有。所以这两条法则的 build 每次都返回 null，整条推不出。
 *  义原建好了、法则挂上了、`len`/`area` 都补了，**引擎还是不会算**。
 *
 *  这是「规则拿到义原里」之后必须补的那一环：义原里记公式，引擎照公式算。
 *  不是给每条法则写一个 JS 函数 —— 那样公式就散在代码里，义原层记的成了摆设。
 *
 * ── 值的表示 ──
 *
 *  两种：
 *    · 数值 —— 根式域串（"2"、"1/2"、"sqrt(3)/2"），和事实层同一个写法
 *    · 度数 —— `{__deg: 30}`，只为了让 sin/cos/tan 知道「这个数是度」
 *
 *  为什么度数要单独标：`sin(rad(C))` 里的 `rad` 不是数学运算，是**单位声明**。
 *  根式域里没有弧度这个概念，`sin` 也不该猜参数是度还是弧度 ——
 *  猜错就是 30° 和 30rad 混为一谈。所以 `rad(x)` 把 x 包成度数，
 *  `sin` 只接度数，接到裸数字就返回 null。宁可算不出，不许算错。
 *
 * ── 算不出怎么办 ──
 *
 *  返回 null。`evalBuild` 见 null 跳过这个绑定，整条法则产不出结论。
 *  海伦公式就是这种情况：`p(p-a)(p-b)(p-c)` 一般是多项式，开方开不出
 *  根式域能表示的值。**这是数学事实，不是缺陷** —— 三边 2/3/4 的三角形
 *  面积是 √(9·7·6·5)/4 这种数，写不成 `a+b√c` 的形状。
 *  真要求数值得走 measure 层做小数近似，那是另一条路，不在这里硬凑。
 */

/** 度数包装。`rad(30)` → `{__deg: 30}`。 */
const DEG = (v) => ({ __deg: v });
const isDeg = (v) => v != null && typeof v === 'object' && v.__deg !== undefined;

/** 转根式对象。度数值转不了 —— 对度数做四则运算是错的，直接 null。 */
const toR = (v) => {
  if (isDeg(v)) return null;
  return parseR(normRad(String(v)));
};

/** 词法：数字 / 标识符 / 四则 / 括号。 */
function tokenize(src) {
  const s = String(src).replace(/\s+/g, '');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/[0-9.]/.test(c)) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      out.push({ t: 'num', v: s.slice(i, j) });
      i = j;
      continue;
    }
    if (/[a-zA-Z_]/.test(c)) {
      let j = i;
      while (j < s.length && /[a-zA-Z0-9_]/.test(s[j])) j++;
      out.push({ t: 'id', v: s.slice(i, j) });
      i = j;
      continue;
    }
    // `,` 是函数实参分隔（`min(a,b,c)`），`^` 是幂（`r^2`、`a^3`）。
    //   2026-11-16 第九批补：义原里 61 条法则级 calc 有 11 条带 `^`、1 条带 `min`，
    //   这两样不放行，那 12 条公式连解析都过不去 —— 不是算不出，是压根读不懂。
    if ('+-*/()^,'.includes(c)) { out.push({ t: c }); i++; continue; }
    throw new Error(`公式里有不认识的字符「${c}」`);
  }
  return out;
}

/** 语法：递归下降。导出是给检查用的 —— `_t_move10.mjs` 拿它把库里所有法则级
 *  `calc` 逐条解析一遍，语法写错的当场报出来（不然只有跑到那条法则才静默返回 null）。
 *
 *  优先级 `+ -` < `* /` < 一元负号 < `^` < 原子。
 *
 *  `^` 的两个约定，都和数学写法一致：
 *    · 比一元负号紧 —— `-a^2` 是 `-(a^2)`，不是 `(-a)^2`。
 *      所以 `unary` 剥完负号要往下一层 `power` 走，不能直接回 `primary`。
 *    · 右结合 —— `2^3^2` 是 `2^(3^2)`。指数位调 `unary`（允许 `a^-1`）。
 */
export function parseFormula(src) {
  const tk = tokenize(src);
  let p = 0;
  const eat = (t) => { if (tk[p] && tk[p].t === t) { p++; return true; } return false; };

  function expr() {
    let node = term();
    for (;;) {
      if (eat('+')) node = { op: '+', l: node, r: term() };
      else if (eat('-')) node = { op: '-', l: node, r: term() };
      else return node;
    }
  }
  function term() {
    let node = unary();
    for (;;) {
      if (eat('*')) node = { op: '*', l: node, r: unary() };
      else if (eat('/')) node = { op: '/', l: node, r: unary() };
      else return node;
    }
  }
  function unary() {
    if (eat('-')) return { op: 'neg', x: unary() };
    return power();
  }
  function power() {
    const base = primary();
    if (eat('^')) return { op: '^', l: base, r: unary() };
    return base;
  }
  function primary() {
    const t = tk[p];
    if (!t) throw new Error('公式提前结束');
    if (t.t === 'num') { p++; return { num: t.v }; }
    if (t.t === '(') {
      p++;
      const e = expr();
      if (!eat(')')) throw new Error('公式里括号没闭合');
      return e;
    }
    if (t.t === 'id') {
      p++;
      const name = t.v;
      if (eat('(')) {
        const args = [];
        if (!eat(')')) {
          args.push(expr());
          while (eat(',')) args.push(expr());
          if (!eat(')')) throw new Error(`公式里 ${name} 的括号没闭合`);
        }
        return { call: name, args };
      }
      return { id: name };
    }
    throw new Error(`公式里多余的东西「${t.t}」`);
  }

  const root = expr();
  if (p !== tk.length) throw new Error('公式有多余内容');
  return root;
}

/** 根式对象开方。只处理「开得出」的情况。
 *
 *  根式域能表示 Σ coef·√k 除以 den 的形状。对这个形状开方，一般开不回去 ——
 *  只有单项、且系数和分母都是完全平方、且根号部分是 √1 时才落在域内。
 *  开不出就 null，不退回小数：义原层要的是精确值，小数是 measure 层的事。
 */
function sqrtR(v) {
  if (isDeg(v)) return null;
  // 小数先化分数再开方。
  //   坐标事实里存的是 0.5 / 0.25 —— 那是为了让 calc 能 Number() 直接算，
  //   分数串进去会变 NaN（见 school_coord.js 的 normNum 注释）。
  //   但开方这一步要的是精确值：sqrt(0.25) 不转的话走 toR → parseR('0.25') → null，
  //   「边长平方求长度」这条桥在小数坐标上整条断掉，症状是 len(A,B,null)。
  //   转成 1/4 之后 sqrtRat 给 1/2，正好对上「算用小数、印用分数」的口径。
  const raw = decToFrac(normRad(String(v)));

  // 参数是纯数字（整数或分数）→ 这是**根式字面量**，不是「对某个算出来的值开方」。
  //   `sqrt(3)` 在公式里写的是「根号三」这个数，两者算出来一样，但走字面量这条路
  //   才能化简：sqrt(4) 要印成 2，sqrt(1/4) 要印成 1/2。
  //   不加这一支，`sqrt(3)` 会被「开不出精确值」拦住返回 null ——
  //   而 √3 本来就是根式域里的一个合法值，不是开不出的东西。
  if (/^[0-9]+(\/[0-9]+)?$/.test(raw)) {
    const q = parseRat(raw);
    if (!q) return null;
    const A0 = sqrtRat(q);
    return A0 ? rStr(A0) : null;
  }

  const A = toR(raw);
  if (!A || A.terms.length !== 1) return null;
  const { coef, k } = A.terms[0];
  if (coef < 0) return null;
  if (k !== 1) return null;
  const d = Math.round(Math.sqrt(A.den));
  if (d * d !== A.den) return null;
  const c = Math.round(Math.sqrt(coef));
  if (c * c !== coef) return null;
  return rStr(rDiv(rat(c), rat(d)));
}

/** 公式里认识的函数。不认识的直接抛 —— 认不出比算错好。 */
const FORMULA_FNS = {
  rad: (v) => {
    const A = toR(v);
    if (!A) return null;
    const n = rToNum(A);
    return isFinite(n) ? DEG(n) : null;
  },
  sin: (v) => trigOf('sin', v),
  cos: (v) => trigOf('cos', v),
  tan: (v) => trigOf('tan', v),
  sqrt: sqrtR,
  abs: absR,
  min: (...xs) => {
    // `min(a+b-c, a+c-b, b+c-a)` —— 只用来挑「哪一个最小」，输出的是挑中的那个原值，
    //   不输出小数。比大小要数值，所以这里允许一次 rToNum（只用于比较，不用于结果）。
    if (!xs.length) return null;
    const nums = xs.map((x) => { const A = toR(x); return A ? rToNum(A) : NaN; });
    if (nums.some((n) => !isFinite(n))) return null;
    let best = 0;
    for (let i = 1; i < nums.length; i++) if (nums[i] < nums[best]) best = i;
    return xs[best];
  },
  pow: powR,
};

/** 绝对值。单一项（`-3`、`2sqrt(3)/5`）取系数绝对值；多项（`a+b√c`）算不出 —— 返回 null。
 *
 *  为什么多项不硬算：`|3 - 2√2|` 的真值是 `3-2√2`（正），`|2√2 - 3|` 也是它，
 *  但光看系数符号判不出来，得比较 `3` 和 `2√2` 的大小。硬判会算错，
 *  算错比算不出糟。义原里现在用 `abs` 的四条（周期、振幅、点到直线距离）都是单一项。
 */
function absR(v) {
  if (isDeg(v)) return null;
  const A = toR(v);
  if (!A || A.terms.length !== 1) return null;
  const t = A.terms[0];
  return rStr({ terms: [{ coef: Math.abs(t.coef), k: t.k }], den: A.den });
}

/** 整数幂。`r^3` 就是三个 r 连乘 —— 根式域对整数幂封闭，所以能算。
 *
 *  非整数指数（`r^(1/2)`）落在域外，返回 null：那要么是开方（该写 `sqrt`），
 *  要么是超越运算，根式域都表示不了。
 */
function powR(v, e) {
  if (isDeg(v) || isDeg(e)) return null;
  const A = toR(v);
  const E = toR(e);
  if (!A || !E || E.terms.length !== 1) return null;
  const n = rToNum(E);
  if (!Number.isInteger(n) || Math.abs(n) > 64) return null;
  // 累乘子。第十二批之前这里踩过坑：`rat(1)` 当时给的是 `{num, den}`，
  //   `rMul` 只认根式对象，一进去 `A.terms` 是 undefined 抛 TypeError ——
  //   和第九批 `sub` 里 `rMul(rat(-1), B)` 同一个形状，第二次出现。
  //   2026-11-16 `rat()` 类型统一之后 `rat(1)` 也是根式对象，这个坑从源头没了。
  let acc = toR('1');
  const base = n < 0 ? rDiv(toR('1'), A) : A;
  if (!acc || !base) return null;
  for (let i = 0; i < Math.abs(n); i++) {
    acc = rMul(acc, base);
    if (!acc) return null;
  }
  return rStr(acc);
}

/** 三角函数只接度数，精确值走 `trigExact`（和角公式拆非特殊角，不给小数）。 */
function trigOf(fn, v) {
  if (!isDeg(v)) return null;
  const s = trigExact(fn, v.__deg);
  return s == null || s === '不存在' ? null : s;
}

function evalNode(n, env) {
  if (n.num !== undefined) return n.num;
  if (n.id !== undefined) {
    if (!(n.id in env)) throw new Error(`公式里的符号「${n.id}」没有值`);
    return env[n.id];
  }
  if (n.op === 'neg') {
    const A = toR(evalNode(n.x, env));
    return A ? rStr(negR(A)) : null;
  }
  if (n.op) {
    const A = toR(evalNode(n.l, env));
    const B = toR(evalNode(n.r, env));
    if (!A || !B) return null;
    let S;
    if (n.op === '+') S = rAdd(A, B);
    else if (n.op === '-') S = subR(A, B);
    else if (n.op === '*') S = rMul(A, B);
    else if (n.op === '^') return powR(evalNode(n.l, env), evalNode(n.r, env));
    else S = rDiv(A, B);
    return S ? rStr(S) : null;
  }
  if (n.call) {
    const args = n.args.map((x) => evalNode(x, env));
    if (args.some((x) => x == null)) return null;
    const f = FORMULA_FNS[n.call];
    if (!f) throw new Error(`公式里的函数「${n.call}」不认识`);
    return f(...args);
  }
  throw new Error('公式节点不认识');
}

/** 把公式串在一个符号环境里算出来。算不出返回 null。 */
export function evalFormula(src, env) {
  try {
    const v = evalNode(parseFormula(src), env);
    if (v == null || isDeg(v)) return null;
    return String(v);
  } catch {
    return null;
  }
}

/** 法则的 `calc(...)`：拿 `law.calc` 的公式，按 `law.symbols` 的键序对实参。
 *
 *  为什么按位置对：`symbols` 现在写成 `{"a":"a","b":"b","C":"C"}` —— 键是公式里的
 *  符号，值是它指代的东西，两边同名。`calc(标签, ?v1, ?v2, ?v3)` 的实参顺序就是
 *  premises 里数值变量出现的顺序，也就是符号表的书写顺序。
 *  以后要是真需要显式映射（`{"a":"?v1"}`），在这里加一支就行 —— 别在公式里塞位置。
 */
export function evalLawCalc(law, args) {
  if (!law || !law.calc) return null;
  const syms = Object.keys(law.symbols || {});
  if (!syms.length || syms.length !== args.length) return null;
  const env = {};
  syms.forEach((s, i) => { env[s] = args[i]; });
  return evalFormula(law.calc, env);
}

export { normRad, lineOf as _lineOf };
