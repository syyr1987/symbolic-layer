/**
 * 证明 —— 从目标往回找，看知识网络能不能连出一条链。
 *
 * 这个文件不写任何解题逻辑。它只做三件事：
 *   1. 目标已经在已知里 → 成立，链子到这里为止
 *   2. 知识库里找一条 concludes 能匹配目标的定理 → 前提变成子目标
 *   3. 子目标递归，能全连上就是一条证明
 *
 * 所以「会不会做这道题」不取决于这里写了多少行，
 * 取决于知识库里有没有那条定理。连不出来，说明网络缺东西 —— 该补的是数据，不是这里。
 *
 * 这也是跟「写 if-else 解题」的根本区别：if-else 里每加一道题就多一段代码，
 * 这里每加一条定理就多一种题。代码不变，知识在长。
 *
 * ── 谓词带类型，别让「垂直」混在一起 ──
 *   perp_ll 线线垂直    perp_lp 线面垂直    perp_pp 面面垂直
 *   para_ll 线线平行    para_lp 线面平行    para_pp 面面平行
 *   in(线, 面)          meet(线, 线)        point_in(点, 面)
 *
 * 一开始全写成 perp(?l, ?a)，结果「线面垂直推线线垂直」的规则
 * 会去匹配「面面垂直」的目标 —— 谓词相同，类型不同，推出来的东西是错的。
 * 名字里带类型不是为了好看，是为了让错配根本匹配不上。
 */

import * as R from './ratio.js';
import { COMMON_BUILD_FNS, evalLawCalc } from './build_fns.js';
import { evalCalc } from './calc_eval.js';

/** pred -> 义原 的索引缓存。WeakMap 键是义原库对象，库换了自动失效。 */
const SEM_IDX = new WeakMap();

/**
 * 谓词的性质集合 —— 从义原读，不在代码里另存一份词表。
 *
 * 为什么非要这么做：`SYM = ['perp_ll','para_ll','meet','sq']` 这种写法，
 *   表面上只是四个字符串，实质是把「哪些关系是对称的」这条知识存进了代码。
 *   义原是唯一的说法来源，代码只能当执行器 —— 不然改义原不生效，改代码义原不同步，
 *   两边迟早对不上，而且对不上时没有任何报错。
 *
 * 没有 sememes 时返回空集，不退回硬编码：
 *   宁可少认几种等价写法（行为退化、能看出来），
 *   也不在代码里留一份「看起来像默认值」的知识副本（看不出来）。
 */
const SYM_CACHE = new WeakMap();
const STRUCT_CACHE = new WeakMap();
const LINE_CACHE = new WeakMap();

/** 义原里 argLine:true 的谓词 —— 参数是线名，线名内部两个点无序。
 *
 *  为什么单独标：`para_ll(BC, DA)` 和 `para_ll(BC, AD)` 说的是同一件事，
 *  但字符串不同。`symmetric` 管的是「两个参数交换」，管不了「参数内部两个点交换」。
 *  两者都是几何对象的固有等价关系，都该从义原读，不在代码里另存词表。
 */
function linePredsOf(sememes) {
  if (!sememes) return new Set();
  let out = LINE_CACHE.get(sememes);
  if (!out) {
    out = new Set();
    const E = sememes.entries || sememes;
    for (const k of Object.keys(E)) {
      const v = E[k];
      if (v && v.pred && v.argLine === true) out.add(v.pred);
    }
    LINE_CACHE.set(sememes, out);
  }
  return out;
}

/** 义原里 symmetric:true 的谓词 —— 交换前两参还是同一件事。 */
function symPredsOf(sememes) {
  if (!sememes) return new Set();
  let out = SYM_CACHE.get(sememes);
  if (!out) {
    out = new Set();
    const E = sememes.entries || sememes;
    for (const k of Object.keys(E)) {
      const v = E[k];
      if (v && v.pred && v.symmetric === true) out.add(v.pred);
    }
    SYM_CACHE.set(sememes, out);
  }
  return out;
}

/** 义原里 layer:'derived' 的谓词 —— 带六个点参数的结构谓词，不许盲枚举。 */
function structPredsOf(sememes) {
  if (!sememes) return new Set();
  let out = STRUCT_CACHE.get(sememes);
  if (!out) {
    out = new Set();
    const E = sememes.entries || sememes;
    for (const k of Object.keys(E)) {
      const v = E[k];
      if (v && v.pred && v.layer === 'derived') out.add(v.pred);
    }
    STRUCT_CACHE.set(sememes, out);
  }
  return out;
}

/* ── 平面名规范化 ──
 *
 * 同一个平面有不止一种写法。题面写「平面 ABCD」，事实库里可能是「DABC」——
 * 因为事实是按环序拼的，起点不同名字就不同。字符串精确匹配认不出它们是同一个面，
 * 于是「BB1 ⊥ 平面 ABCD」明明在手边，证「BB1 ⊥ 平面 DABC」却要重走一遍，还证不出。
 *
 * 规范化的依据很朴素：一个平面由它的顶点集合决定，跟谁先谁后无关。
 * 所以把顶点拆出来、按统一点序排一遍，同一个面永远同一个名字。
 * 顺序必须和 normLine 用的那份一致 —— 线名和面名混用两套顺序，
 * 「面 ABA1B1 里的线」和「线 ABA1B1」就对不上了。
 *
 * 哪些参数位置是平面，按谓词定。这张表漏一个，那个谓词的平面名就不归一。
 */
const DEFAULT_ORDER = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'];

const PLANE_ARGS = {
  in: [1], not_in: [1], point_in: [1],
  perp_lp: [1], para_lp: [1],
  perp_pp: [0, 1], para_pp: [0, 1],
  meet_planes: [0, 1],
};

/**
 * 哪些参数位置是线段，按谓词定。
 *
 * 和 PLANE_ARGS 是同一个毛病的两半：平面名不归一让「面 ABA1B1」和「面 ABB1A1」
 *   成了两个面；线名不归一让「PA ⊥ 平面 ABCD」推不出「BD ⊥ PA」——
 *   题面写 PA，事实库里 normLine 排出来是 AP，字符串精确匹配认不出同一条线。
 *   四棱锥那道 BD ⊥ 平面 PAC 卡的就是这里：判定定理要 perp_ll(BD, PA)，
 *   事实里只有 perp_ll(BD, AP)。
 */
const LINE_ARGS = {
  in: [0], not_in: [0], point_in: [],
  perp_lp: [0], para_lp: [0],
  perp_ll: [0, 1], para_ll: [0, 1],
  meet: [0, 1], meet_planes: [2],
  intersect: [1, 2],
  tangent_at: [0],
};

const orderIdx = (order, x) => { const i = order.indexOf(x); return i === -1 ? 1e6 : i; };

/** 平面名 → 顶点排序后的规范名。不足三个点的不是平面，原样返回。 */
function canonPlane(name, order) {
  const pts = String(name).match(/[A-Z][0-9]*/g);
  if (!pts || pts.length < 3) return name;
  const sorted = pts.slice().sort((a, b) => orderIdx(order, a) - orderIdx(order, b) || String(a).localeCompare(String(b)));
  return sorted.join('');
}

/** 线名 → 两个端点按点序排好的规范名。不是恰好两点的，原样返回。 */
function canonLine(name, order) {
  const pts = String(name).match(/[A-Z][0-9]*/g);
  if (!pts || pts.length !== 2) return name;
  return orderIdx(order, pts[0]) <= orderIdx(order, pts[1]) ? pts[0] + pts[1] : pts[1] + pts[0];
}

/** 把一条事实里平面位和线段位上的名字都规范化。 */
function canonFact(s, order) {
  const p = parse(s);
  if (!p) return s;
  const pl = PLANE_ARGS[p.pred] || [];
  const ln = LINE_ARGS[p.pred] || [];
  if (!pl.length && !ln.length) return s;
  const args = p.args.slice();
  for (const i of pl) if (args[i] !== undefined) args[i] = canonPlane(args[i], order);
  for (const i of ln) if (args[i] !== undefined) args[i] = canonLine(args[i], order);
  return `${p.pred}(${args.join(', ')})`;
}

/**
 * 数值位的内置构造：把两条边的平方折成一个比值。
 *
 * 为什么走 ratio.js 而不是自己算：分数这一层早就有了 ——
 *   fraction|分数 是义原，ratio.js 是它的实现（parse/addR/mulR/divR/eqR，eqR 用交叉相乘）。
 * 证明层要做的只是把两条边的平方喂进去、拿回一个规范写法，
 * 不需要另立一套数值谓词，更不该动 unify —— unify 是所有证明都要过的地方。
 *
 * 规范写法很重要：证明层是字符串精确匹配，0.75 和 3/4 必须只出现一种。
 * 这里统一用 R.str 的输出，同一个值永远同一个串。
 */
const MATH_FNS = {
  ratio: (a, b) => {
    const x = R.parse(String(a)), y = R.parse(String(b));
    if (R.eqR(y, R.parse('0'))) return null;
    return R.str(R.divR(x, y));
  },
  ratio_add: (a, b) => R.str(R.addR(R.parse(String(a)), R.parse(String(b)))),
  ratio_sub: (a, b) => R.str(R.subR(R.parse(String(a)), R.parse(String(b)))),
  ratio_mul: (a, b) => R.str(R.mulR(R.parse(String(a)), R.parse(String(b)))),
};
/* 数值/几何构造的其余函数在 `build_fns.js` 的 COMMON_BUILD_FNS 里 ——
 *   square / add / sub / mul / div 走根式域（能精确处理 sqrt(2)），
 *   line_of / other_ends / other_end / shared_point 是几何构造。
 *   这里只留 ratio_* 这四个：它们跑在 ratio.js 的纯有理数域上，
 *   和根式域是两套数域，混进来会让 0.75 和 3/4 变成两个串。
 *   2026-11-16 之前 prove.js 一份构造都没有，带 build 的法则全走退化 —— 那个缺口由 build_fns.js 补上。 */

/** 解析一个原子：`perp_ll(AC, BD)` → { pred:'perp_ll', args:['AC','BD'] }
 *
 *  ── 2026-11-16：参数允许嵌套括号 ──
 *
 *  原来是 `/^([a-z_][a-z0-9_]*)\(([^()]*)\)$/` —— 参数里不许出现括号。
 *  于是 `len(A, B, sqrt(2))` 一律解析失败，`len` 的值只能是整数或分数。
 *
 *  当时的选择是「绕」：角不能写成 `ang_eq(ang(P,Q,R), ang(A,B,C))`，
 *  必须拍平成 `ang_eq(P,Q,R, A,B,C)` 六个点。理由写在 CYCLIC 上面那段注释里 ——
 *  「嵌套表达式一律解析失败，所以角必须拍平」。
 *
 *  但拍平是有代价的：谓词的 arity 被形状绑死，`ang` 有两种 arity（3 和 6）
 *  至今没统一，就卡在这。而且「√2 记不进事实层」这个假问题也是它造成的 ——
 *  事实层不是不能记无理数，是解析器不认 `sqrt(2)` 里的括号。
 *
 *  现在按括号深度切参数：深度 0 的逗号才是分隔符。
 *  这一改 `sqrt(2)` / `√(1+√3)` / `(1+√3)/2` 都能进事实层，
 *  无理数不用再为了「能解析」被改写成别的形状。
 */
export function parse(s) {
  const t = String(s).trim();
  const m = /^([a-z_][a-z0-9_]*)\(([\s\S]*)\)$/i.exec(t);
  if (!m) return null;
  // 按顶层逗号切参数：括号深度为 0 的逗号才是分隔符。
  //   深度为负说明括号不配对，直接判解析失败，不猜。
  const inner = m[2];
  const args = [];
  let depth = 0, cur = '';
  for (const ch of inner) {
    if (ch === '(') depth++;
    else if (ch === ')') { depth--; if (depth < 0) return null; }
    if (ch === ',' && depth === 0) { args.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  if (depth !== 0) return null;
  if (cur.trim() || inner.trim()) args.push(cur.trim());
  const kept = args.filter(Boolean);
  return { pred: m[1].toLowerCase(), args: kept, text: t };
}

/** 数值写法的归一：`sqrt(2)` 和 `√2` 是同一个东西，事实集里只许有一种写法。
 *
 *  为什么必须有这一层：卷面写 `√2`，`solid_prove.js` 的 `lenStrOf` 输出 `sqrt(2)`。
 *  两个串在字符串精确匹配里是两个不同的值，于是「手里有 √2」和「要用 sqrt(2)」
 *  互相认不出来，勾股定理在带根号的边上永远断。
 *
 *  统一成 `√` 写法 —— 它是卷面的原样，短，而且 `parse` 现在按括号深度切参数，
 *  `√(1+√3)` 这种带括号的也解析得开。
 *    纯整数       sqrt(2)   → √2
 *    分数/多项式  sqrt(3/2) → √(3/2)
 *                 sqrt(1+√3) → √(1+√3)
 *  加括号是为了不留歧义：`√3/2` 读不出是 √3÷2 还是 √(3/2)。
 */
const normVal = (v) => {
  const t = String(v).trim();
  // line(A,B) → AB：构造出来的线和卷面写的线段名是同一个东西。
  //   2026-11-16 把 line_of 改成返回项 line(A,B)（为了让 line(A,B)/line(B,A)
  //   在合一里靠 SYMMETRIC 认出来），但事实层一直写卷面名 OP —— 两套写法
  //   在 normKey 这一步没打通，于是「义原构造出一条线」和「前提里写着这条线」
  //   永远匹配不上。这里补上归一：项形式压回两字母串，端点按字典序。
  const ml = /^line\(\s*([^,\s]+)\s*,\s*([^)\s]+)\s*\)$/.exec(t);
  if (ml) {
    const [a, b] = [ml[1], ml[2]];
    return a <= b ? `${a}${b}` : `${b}${a}`;
  }
  const m = /^sqrt\(([\s\S]+)\)$/.exec(t);
  if (!m) return t;
  const inner = normVal(m[1]);
  return /^[0-9]+$/.test(inner) ? `√${inner}` : `√(${inner})`;
};

const isVar = s => /^\?/.test(String(s));

/**
 * 环状谓词：参数围成一个圈，从哪个顶点开始数都算同一个东西。
 *
 * 四边形就是这样 —— ABCD、BCDA、CDAB、DABC 描述的是同一个四边形。
 * 存进事实集时只存一种写法（题面怎么写的就怎么存），
 * 但匹配时四种都要试，否则「手里有这个四边形」和「用得着这个四边形」会因为
 * 起点不同而互相认不出来。
 *
 * 不放进 index 而放在匹配时展开，是因为展开后的事实不是新事实，
 * 只是同一个事实换个说法 —— 塞进 factSet 会让去重和计数失真。
 */
const CYCLIC = new Set(['para_quad', 'rect_quad', 'rhombus_quad', 'square_quad']);

/** 四元环状谓词的全部环旋转。非环状谓词原样返回。 */
export function rotations(f) {
  const p = parse(f);
  if (!p) return [f];

  // 角的两端可以互换 —— ∠ABC 和 ∠CBA 是同一个角。
  //   这不是「旋转变形」，是角这个对象的表示法：顶点固定，两条边谁先谁后无所谓。
  //   不认这条，「等角对等边」用 ASA 时前提要 ang_eq(?q,?r,?p, ?t,?u,?s)，
  //   题面给的是 ang_eq(A,B,C, A,C,B)，绑出来变成「∠BCA = ∠CBA」——
  //   跟手里的「∠ABC = ∠ACB」说的是同一件事，字符串却对不上，
  //   于是整条链在最后一环断掉，只能再单写一条逆定理绕过去。
  //   实测：补上之后「等边对等角」不再需要独立定理，走全等桥就能出来。
  if (p.pred === 'ang_eq' && p.args.length === 6) {
    const a = p.args;
    // 八种写法，说的是同一件事：
    //   每个角两端可换（∠ABC ≡ ∠CBA）—— 2×2；
    //   两个角可换（∠1 = ∠2 就是 ∠2 = ∠1）—— ×2。
    //   只补前一半不够：ASA 的前提要 ang_eq(?q,?r,?p, ?t,?u,?s)，
    //   绑出来是「∠BCA = ∠CBA」，而题面给的是「∠ABC = ∠ACB」——
    //   翻转之后是「∠CBA = ∠BCA」，还是对不上，因为两边位置反了。
    const A1 = [a[2], a[1], a[0]], A2 = [a[5], a[4], a[3]];
    const L1 = [a[0], a[1], a[2]], L2 = [a[3], a[4], a[5]];
    const out = new Set();
    for (const x of [L1, A1]) for (const y of [L2, A2]) {
      out.add(`ang_eq(${x.join(',')}, ${y.join(',')})`);
      out.add(`ang_eq(${y.join(',')}, ${x.join(',')})`);
    }
    return [...out];
  }
  // 互补的两个角，各自也能换端点；两个角互换位置也是同一件事。
  if (p.pred === 'ang_supp2' && p.args.length === 6) {
    const a = p.args;
    return [f,
      `ang_supp2(${a[2]},${a[1]},${a[0]}, ${a[5]},${a[4]},${a[3]})`,
      `ang_supp2(${a[3]},${a[4]},${a[5]}, ${a[0]},${a[1]},${a[2]})`];
  }

  // 共线说的是「三个点在同一条直线上」，与谁先谁后无关 ——
  //   六种排列说的是同一件事，全认。
  //   为什么必须补：反读 midpoint(A,M,B) 读出来的 part 是按模板变量顺序实例化的，
  //   出来是 collinear(M,A,B)；而题面和目标写的是 collinear(A,M,B)。
  //   只认循环移位（三个）不够，反向排列（A,M,B ↔ B,A,M）也得认，
  //   因为「共线」连方向都没有，比循环更强。
  if (p.pred === 'collinear' && p.args.length === 3) {
    const [x, y, z] = p.args;
    return [
      `collinear(${x},${y},${z})`, `collinear(${x},${z},${y})`,
      `collinear(${y},${x},${z})`, `collinear(${y},${z},${x})`,
      `collinear(${z},${x},${y})`, `collinear(${z},${y},${x})`,
    ];
  }

  if (!CYCLIC.has(p.pred) || p.args.length !== 4) return [f];
  const out = [];
  for (let i = 0; i < 4; i++) {
    const a = [0, 1, 2, 3].map(k => p.args[(i + k) % 4]);
    out.push(`${p.pred}(${a.join(', ')})`);
  }
  return out;
}

/**
 * 对称项：参数交换之后还是同一个东西。
 *
 *   `line(A,B)` 和 `line(B,A)` 是同一条直线 —— 直线没有方向，
 *   过 A、B 两点的直线就是过 B、A 两点的直线。
 *
 *   为什么必须登记在合一里，不能靠 rotations：
 *     rotations 处理的是**顶层事实**的换写法（`ang_eq` 八种、`collinear` 六种），
 *     展开后仍然是字符串，靠字符串相等匹配。
 *     但 `line(A,B)` 是**参数位置上的项** —— 外层是 `perp_ll(line(A,B), line(B,C))`，
 *     内层才是两个点。字符串比较只能比整个 `'line(A,B)'` 和 `'line(B,A)'`，
 *     不等。所以要在参数这一层递归下去，两个顺序都试。
 *
 *   为什么只给 line 开这个口子：
 *     交换律不是所有项都有。`segment(A,B)` 也是交换的，将来要用就登记进来。
 *     但 `angle(A,B,C)` 只有 A、C 能换，B 是顶点不能动 —— 那种不叫「对称」，
 *     不能塞进这张表，否则会把 ∠ABC 和 ∠CBA 当同一个角、却把 ∠BAC 也混进来。
 *
 *   这张表只写「两元全对称」的项名。以后要加，加在这里，别散在代码里。
 */
const SYMMETRIC = new Set([
  'line', 'segment',       // 直线、线段没有方向：line(A,B) 就是 line(B,A)
  'perp_ll', 'para_ll',    // 「两条线垂直/平行」交换两条线还是同一句话
  'perp_pp',               // 两个平面垂直，同理
]);

/** 逐参数合一。失败返回 false，此时 bind 可能已被部分污染 —— 调用方负责丢弃。 */
function unifyArgs(pa, ga, bind) {
  for (let i = 0; i < pa.length; i++) {
    if (!unifyOne(pa[i], ga[i], bind)) return false;
  }
  return true;
}

/** 两个值是不是同一个东西 —— 考虑对称写法，但不产生新绑定。
 *
 *   为什么不能直接比字符串：`?a` 已经绑成 `line(A,B)` 之后，
 *   事实里写的是 `line(B,A)`，字符串不等，但它们是同一条直线。
 *   老写法里这种「已绑之后还要认对称」的情况不存在（线名没有方向问题，
 *   靠 normLine 提前统一了），所以只要在项形式上才需要。
 */
function equiv(x, y) {
  if (x === y) return true;
  const X = parse(x), Y = parse(y);
  if (!X || !Y || X.pred !== Y.pred || X.args.length !== Y.args.length) return false;
  if (SYMMETRIC.has(X.pred) && X.args.length === 2) {
    return (equiv(X.args[0], Y.args[0]) && equiv(X.args[1], Y.args[1]))
        || (equiv(X.args[0], Y.args[1]) && equiv(X.args[1], Y.args[0]));
  }
  return X.args.every((a, i) => equiv(a, Y.args[i]));
}

/** 单个参数合一。字符串相等 → 变量绑定 → 否则当嵌套项递归。 */
function unifyOne(a, b, bind) {
  if (isVar(a)) {
    if (bind[a] !== undefined) return equiv(bind[a], b);
    bind[a] = b;
    return true;
  }
  if (a === b) return true;
  const A = parse(a), B = parse(b);
  if (!A || !B || A.pred !== B.pred || A.args.length !== B.args.length) return false;
  if (SYMMETRIC.has(A.pred) && A.args.length === 2) {
    // 两个顺序都试。先正后反 —— 绝大多数时候正序就成，反序只在
    //   「事实写的是 line(B,A)、模式要的是 line(A,B)」时用上。
    for (const rev of [false, true]) {
      const nb = { ...bind };
      if (unifyArgs(A.args, rev ? [...B.args].reverse() : B.args, nb)) {
        for (const k of Object.keys(nb)) bind[k] = nb[k];
        return true;
      }
    }
    return false;
  }
  return unifyArgs(A.args, B.args, bind);
}

/** 模式对目标做合一。成功返回绑定表，失败返回 null。 */
export function unify(pat, goal) {
  const p = typeof pat === 'string' ? parse(pat) : pat;
  const g = typeof goal === 'string' ? parse(goal) : goal;
  if (!p || !g || p.pred !== g.pred || p.args.length !== g.args.length) return null;
  const bind = {};
  return unifyArgs(p.args, g.args, bind) ? bind : null;
}

/** 把前提里的变量换成实际对象。
 *
 *  两个坑，都得防：
 *
 *  坑一：`?a` 是 `?alpha` 的前缀。
 *    用词边界（`(?![a-z0-9_])`），不能用 split —— split('?a') 会把 `?alpha`
 *    切成 `?` + `lpha`，推出 perp_lp(AC, BB1lpha) 这种鬼东西。
 *
 *  坑二：替换出来的值会破坏后面变量的词边界。
 *    `para_ll(?q?r, ?s?p)` 里先替换 `?p`→`A`，得到 `?sA`，这时 `?s` 后面紧跟
 *    字母 `A`，词边界断言判定「?s 是 ?sA 的前缀」，于是拒绝替换，结果剩下
 *    一个没展开的 `?sA`。变量拼接（?p?q 表示边 AB）正好踩这个坑。
 *    解法：替换结果先包进占位符，全部换完再统一还原 —— 占位符不是字母数字，
 *    不会污染下一个变量的边界判断。
 */
export function instantiate(goals, bind) {
  const keys = Object.keys(bind).sort((x, y) => y.length - x.length);
  return goals.map(s => {
    let t = s;
    for (const k of keys) {
      t = t.replace(
        new RegExp(k.replace('?', '\\?') + '(?![a-z0-9_])', 'gi'),
        '\x00' + bind[k] + '\x01'
      );
    }
    return t.replace(/\x00([^\x01]*)\x01/g, '$1');
  });
}

export function varsOf(s) {
  return [...String(s).matchAll(/\?[a-z0-9_]+/gi)].map(m => m[0]);
}

/** 事实里出现过的所有对象名 —— 变量枚举的候选集。 */
function collectNames(facts) {
  const out = new Set();
  for (const f of facts) {
    const p = parse(f);
    if (!p) continue;
    for (const a of p.args) if (!isVar(a)) out.add(a);
  }
  return [...out];
}

/**
 * 从事实里反推每个名字是线、面还是点。
 *
 *   不推类型的话，`?alpha` 会枚举到 BB1（一条直线），于是「AC ⊥ BB1」
 *   被当成线面垂直，整条链从根上就是错的。谓词名已经说明了位置的含义：
 *   `in(线, 面)` 的第一位是线、第二位是面，`perp_pp(面, 面)` 两位都是面。
 */
function buildTypes(facts) {
  const t = new Map();
  const set = (n, ty) => {
    if (!t.has(n)) t.set(n, new Set());
    t.get(n).add(ty);
  };
  for (const f of facts) {
    const p = parse(f);
    if (!p) continue;
    const a = p.args;
    switch (p.pred) {
      case 'in': case 'not_in': set(a[0], 'line'); set(a[1], 'plane'); break;
      case 'point_in': set(a[0], 'point'); set(a[1], 'plane'); break;
      case 'perp_lp': case 'para_lp': set(a[0], 'line'); set(a[1], 'plane'); break;
      case 'perp_ll': case 'para_ll': case 'meet':
        set(a[0], 'line'); set(a[1], 'line'); break;
      case 'perp_pp': case 'para_pp':
        set(a[0], 'plane'); set(a[1], 'plane'); break;
      case 'meet_planes':
        set(a[0], 'plane'); set(a[1], 'plane'); set(a[2], 'line'); break;

      // ── 平面几何族 ──
      //   这几条以前是盲区：不认识谓词 → 参数拿不到类型 → 变量枚举时
      //   候选池退化成「全部名字」，一个六点谓词就是 |names|^6 种组合。
      //   登记类型之后，每个变量只在自己的类型里挑，组合数掉几个数量级。
      case 'congruent_tri': case 'similar_tri': case 'ang_eq':
        for (let i = 0; i < 6; i++) set(a[i], 'point'); break;
      case 'tri': case 'isosceles_tri': case 'midpoint':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'eq_len':
        for (let i = 0; i < 4; i++) set(a[i], 'point'); break;

      // 平行线那一章的三件套：
      //   collinear 是三点共线（用点表达「两条直线」时必须有它），
      //   ang_supp2 是两角互补（六参，跟 ang_comp2 的三参互余不是一回事 ——
      //   ang_comp2 说的是「直角三角形的两个锐角互余」，是打包关系，不是两角相等关系）。
      case 'collinear':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'ang_supp2':
        for (let i = 0; i < 6; i++) set(a[i], 'point'); break;
      case 'ang_comp2':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'ang_right':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;

      // 三角形与轴对称那一族：
      //   ang_add 是三个角打包（外角 = 两内角之和），九个点；
      //   perp_bisector(P, AB) 是「点在垂直平分线上」，一个点一条线；
      //   ang_bisector(P, A, O, B) 是「点在 ∠AOB 的平分线上」，四个点。
      case 'ang_add':
        for (let i = 0; i < 9; i++) set(a[i], 'point'); break;
      case 'perp_bisector':
        set(a[0], 'point'); set(a[1], 'line'); break;
      case 'ang_bisector':
        for (let i = 0; i < 4; i++) set(a[i], 'point'); break;

      // 圆那一族。圆心 O 也是点 —— 不单独造「圆心」类型，
      //   因为圆心在几何上就是一个点，只是它在 on_circle 里从不出现。
      case 'on_circle':
        set(a[0], 'point'); set(a[1], 'point'); break;
      case 'diameter':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'inscribed_ang':
        for (let i = 0; i < 4; i++) set(a[i], 'point'); break;
      case 'central_ang':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'tangent_at':
        set(a[0], 'line'); set(a[1], 'point'); set(a[2], 'point'); break;
      case 'ang_double':
        for (let i = 0; i < 6; i++) set(a[i], 'point'); break;

      // 交点谓词。meet(L1,L2) 只说相交、不说交在哪，垂径定理就写不出来 ——
      //   它要说「弦 CD 与直径 AB 交于 M」，结论 midpoint(M,C,D) 里的 M 必须绑得上。
      case 'intersect':
        set(a[0], 'point'); set(a[1], 'line'); set(a[2], 'line'); break;
      // 相交弦定理的 PA·PB = PC·PD。平方域里没法直接算乘积，
      //   就把「两个平方的积等于另两个平方的积」整个当成一个关系谓词。
      case 'sq_mul':
        for (let i = 0; i < 8; i++) set(a[i], 'point'); break;
      case 'concyclic':
        for (let i = 0; i < 4; i++) set(a[i], 'point'); break;
      // 弧相等。圆心 O 也写进参数，是为了区分「同圆」和「等圆」——
      //   两段弧是不是同一个圆的，看 O 是不是同一个就够，不用另立 same_circle。
      case 'arc_eq':
        for (let i = 0; i < 5; i++) set(a[i], 'point'); break;

      // 三角函数的平方值。三个点定一个角，第四位是比值 —— 数是 num，
      //   不登记的话候选池会拿点名去填这个位置。
      case 'sin_sq': case 'cos_sq': case 'tan_sq':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); set(a[3], 'num'); break;

      // 度量的第三个参数是数值，不是点名。
      //   不登记的话 `sq(A,B,?v)` 会拿 A、B、C 去当面积/长度，
      //   推出 sq(A,B,A) 这种没有意义的东西，还把真正的 4、9、16 排在后面。
      case 'sq':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'num'); break;
      case 'ang':
        set(a[0], 'point'); set(a[1], 'point'); set(a[2], 'point'); set(a[3], 'num'); break;

      default: break;
    }
  }
  return t;
}

/** 变量名自己就写着它该是什么：?alpha / ?beta 是面，?l / ?a / ?b 是线，?p 是点。 */
const VAR_TYPE = {
  alpha: 'plane', beta: 'plane', gamma: 'plane', plane: 'plane',
  l: 'line', a: 'line', b: 'line', c: 'line', d: 'line', line: 'line',
  p: 'point', q: 'point', r: 'point', s: 'point', point: 'point',
  // 中位线定理的变量：?e/?f 是点，?ab/?ac/?bc/?ef 是线段。
  //   这几个不是「随便起的名」，是义原 thm_midline 的形参 —— 名字对不上，
  //   变量枚举时就没法按类型收窄，会拿点名去匹配线段名。
  // 平行四边形对边平行同理：?p/?q/?r/?s 是四个顶点，?ab/?cd 是两条对边。
  e: 'point', f: 'point', g: 'point',
  ab: 'line', ac: 'line', bc: 'line', ef: 'line', cd: 'line',
  // 四边形概念族（矩形/正方形/菱形/平行四边形）的边与对角线变量。
  //   多数是 build 算出来的，不走枚举；但三线合一的 ?qr 出现在前提 midpoint 里，
  //   必须在这里登记成 line，否则变量枚举会拿点名去匹配线段名。
  pq: 'line', qr: 'line', pr: 'line', qs: 'line', ps: 'line',

  // 平面几何族。
  //   ?t/?u 是全等判定里第二个三角形的后两个顶点（?p?q?r 对 ?s?t?u）。
  //   ?m 是「两平面交线」那条线 —— rule_para_lp_two_planes 用的。
  t: 'point', u: 'point', m: 'line',

  // 数值位。?v/?v1..?v3 装的是长度平方、面积这类数，不是对象名。
  //   登记成 num 之后，枚举只会从「在 sq/ang 里当过数值位」的候选里挑，
  //   不会再拿点名去填 —— 那既错又慢。
  v: 'num', v1: 'num', v2: 'num', v3: 'num', value: 'num',

  // 切线长定理里的两条切线名。必须登记成 line，
  //   否则候选池会掺进点名 —— tangent_at 第一个位置是线，拿点去填必然失败。
  pa: 'line', pb: 'line',

  // 三角函数的比值位。?r/?r1/?r2 是 sin²/cos²/tan² 的值，
  //   ?n1/?n2 是参与相除的两个平方。都是数，不是对象名。
  //   注意 ?s 已经被占用（点是 point），所以平方和的中间量用 ?s1。
  r: 'num', r1: 'num', r2: 'num', n1: 'num', n2: 'num', s1: 'num',

  // 平行线那章的中间点：?g/?h/?i 是「同一个角」的三个顶点占位。
  h: 'point', i: 'point',
};

function candidatesFor(v, names, types) {
  const want = VAR_TYPE[String(v).replace('?', '').toLowerCase()];
  if (!want) return names;
  return names.filter(n => (types.get(n) || new Set()).has(want));
}


/**
 * 证一个目标。
 *
 * @param goal   要证的东西，如 'perp_lp(AC, BB1D1D)'
 * @param facts  已知事实，如 ['perp_lp(BB1, ABCD)', 'in(AC, ABCD)', ...]
 * @param laws   知识节点，每个要有 { key, zh, form, concludes, premises }
 * @param opts   { maxDepth, maxNodes }
 * @returns { ok, steps, reason }
 *          steps 每项 { goal, by, form?, key? }，by='fact' 表示已知，否则是定理名
 */
export function prove(goal, facts, laws, opts = {}) {
  const maxDepth = opts.maxDepth ?? 5;
  const maxNodes = opts.maxNodes ?? 50000;

  // 平面名先归一，之后整条链都只见规范名 —— 事实、目标、法则结论全过一遍。
  //   放在 saturateBuild 之前：正向推那一轮也会产出带平面名的结论，
  //   晚一步就会有一半规范、一半不规范，反而更乱。
  const order = opts.pointOrder || DEFAULT_ORDER;
  facts = facts.map(f => canonFact(f, order));
  goal = canonFact(String(goal).trim(), order);

  // 法则的结论和前提也要归一。
  //   上面那句注释一直写着「事实、目标、法则结论全过一遍」，实际只做了前两样 ——
  //   2026-11-17 补上。不补的后果实测过：cube_faces_perp 的结论写 perp_pp(ABB1A1, ABCD)，
  //   目标被 canonPlane 排成 perp_pp(ABA1B1, ABCD)，字符串对不上，
  //   这条法则等于不存在 —— 不报错，只是证不出来，跟「本来就没这条知识」一个样。
  //
  //   变量名不会被误伤：canonPlane / canonLine 只认大写字母开头的点，
  //   ?alpha 里的 a 是小写，原样返回。
  if (Array.isArray(laws) && laws.length) {
    laws = laws.map(l => {
      if (!l || !l.concludes) return l;
      return { ...l,
        concludes: canonFact(l.concludes, order),
        premises: Array.isArray(l.premises) ? l.premises.map(x => canonFact(x, order)) : l.premises };
    });
  }

  // 对称谓词：交换前两个参数还是同一件事。
  //   提前到这里是因为 saturateBuild / saturateCriterion 都要用它补反序 ——
  //   它们跑在 factSet 之前，SYM 定义在它们后面就成了 TDZ 引用。
  //   词表从义原读（symmetric:true），代码里不留副本。
  const SYM = symPredsOf(opts.sememes);

  // 结构谓词：带多个点参数、不许盲枚举的那批。同样从义原读（layer:'derived'）。
  const STRUCT = structPredsOf(opts.sememes);

  // 线名谓词：参数是「两个端点连写的线段名」，线名内部无序。
  const LINE_PREDS = linePredsOf(opts.sememes);

  // 先把带构造的定理正向跑一轮，结论并进事实集。
  //   必须在建索引之前 —— factSet、paraOf、inFace 都是照着 facts 建的，
  //   晚一步，新推出来的平行关系就进不了索引。
  const sat = saturateBuild(facts, laws);
  facts = sat.facts;
  // 判定定理正向饱和。必须在 factSet 建索引之前 ——
  //   推出来的全等要能进 sq 桶，否则后面 prop_side 找「另一条边的平方」时看不见它。
  const satC = saturateCriterion(facts, laws);
  facts = satC.facts;
  if (opts.debug) console.log('[satC] 推出', satC.added.length, '条:', satC.added);

  // 定义反读：判定饱和推出来的全等/等腰，按 parts 的共享值变量和 calc 的等式，
  //   把「另一条边的平方」读出来。必须在 factSet 建索引之前 ——
  //   读出来的 sq 要能进 sq 桶，否则后面找它的时候看不见。
  const satR = saturateDefReverse(facts, opts.sememes);
  facts = satR.facts;
  if (opts.debug) console.log('[satR] 反读出', satR.added.length, '条:', satR.added);
  const derivedFrom = new Map([...sat.from, ...satC.from]);

  // 目标本身就是「两个角相等」，而且事实里没有 —— 代入算，别搜索。
  //   走搜索的话会被 STRUCT 剪枝直接挡掉（六参数谓词不许盲枚举），
  //   而这类题的正确解法本来就是「把三条边代进 cos² 比一比」，不需要找定理。
  //   事实里已经有这条（含角的等价写法）时不走这里 —— 那是已知，交给 solve 第一步。
  const goalInFacts = facts.some(f => f === goal || rotations(f).includes(goal));
  if (!goalInFacts && opts.sememes) {
    const dv = tryDerivedByDef(goal, facts, opts.sememes);
    if (dv === true) {
      const sem = semOfPred(opts.sememes, parse(goal)?.pred);
      return { ok: true, goal, nodes: 0,
               steps: [{ goal, by: `${sem?.zh || '推理义原'} —— 按义原 def.calc 展开成方程` }] };
    }
    // 算出来确定不成立，直接否定 —— 后面 STRUCT 剪枝也会挡住枚举，走一趟纯属浪费。
    // 返回 null 表示「缺数据算不了」，那种情况才交给搜索。
    if (dv === false) {
      return { ok: false, goal, nodes: 0,
               reason: '义原 def.calc 算出不成立（不是缺定理，是条件对不上）' };
    }
  }

  // 证明缓存 —— 同一个目标在整批任务里只证一次。
  //   跑定理发现时最典型：枚举 1722 个目标，其中「BB1 ⊥ 平面 ABCD」这种
  //   被反复当成中间结论，每次都从头证一遍，光它就要重走 6 步。
  //   只缓存成功，失败不缓存 —— 失败依赖当前路径和剩余预算，换个上下文可能就成立。
  const cache = opts.cache || null;

  // 事实的规范形式：谓词(参数,参数,...) —— 参数之间不加空格。
  //   为什么需要：factSet 是字符串精确匹配，而定理模板里的空格写法千差万别。
  //   `congruent_tri(?p,?q,?r, ?s,?t,?u)` 绑出来是 `congruent_tri(A,B,C, D,E,F)`，
  //   事实集里存的却是 `congruent_tri(A, B, C, D, E, F)` —— 差几个空格，
  //   明明在手边的事实认不出来，于是又去证一遍，白烧一轮深度。
  //   所以进出 factSet 的字符串统一过 norm，把空格彻底抹平。
  const norm = s0 => { const p = parse(s0); return p ? `${p.pred}(${p.args.map(normVal).join(',')})` : String(s0).trim(); };
  const factSet = new Set();
  /**
   * 按谓词分桶的事实索引。
   *
   * 为什么必须有：正方体的结构事实有 736 条，而证明一个「线面垂直」要枚举
   *   两条垂线、一个交点、两个所属平面 —— 每个自由变量都去扫 736 条，
   *   两三个变量就是 736² 次字符串 unify，实测一个目标烧 24 秒还证不出。
   * 而谓词一旦确定，候选立刻掉到几十条：枚举 perp_ll 的 ?a，只需要在
   *   perp_ll 那一桶里找，根本没有理由去碰 sq、square_quad、in 这些。
   * 这不是启发式，是纯等价变换 —— 谓词不同的原子本来就 unify 不上。
   */
  const factsByPred = new Map();
  const factsOf = pred => (pred ? (factsByPred.get(pred) || []) : facts);
  for (const f0 of facts) {
    const f = String(f0).trim();
    factSet.add(norm(f));
    const fp0 = parse(f);
    if (fp0) { if (!factsByPred.has(fp0.pred)) factsByPred.set(fp0.pred, []); factsByPred.get(fp0.pred).push(f); }
    const fp = parse(f);
    // 反转前两个参数 —— sq 是三参数，距离相等没有方向，sq(A,C,1) ≡ sq(C,A,1)。
    //   以前写死 length === 2，sq 落不进来：SSS 判定要 sq(?r,?p, ?v3)，
    //   事实里是 sq(A,C,1)，对不上，报「缺事实」。
    if (fp && SYM.has(fp.pred) && fp.args.length >= 2) {
      const a = fp.args.slice();
      [a[0], a[1]] = [a[1], a[0]];
      factSet.add(norm(`${fp.pred}(${a.join(',')})`));
    }
    // 两个平面的交线，谁写在前面都一样
    if (fp && fp.pred === 'meet_planes' && fp.args.length === 3) {
      factSet.add(norm(`meet_planes(${fp.args[1]}, ${fp.args[0]}, ${fp.args[2]})`));
    }
    // 表示法等价：角的两端互换、互补角互换 —— 说的还是同一个事实，只是写法不同。
    //   只进 factSet，不进 factsByPred —— 精确匹配宽松一点没代价，
    //   但变量枚举的候选一多，搜索就爆（实测 nodes 撞 5 万上限）。
    for (const r of rotations(f)) factSet.add(norm(r));
  }
  const names = collectNames(facts);
  const types = buildTypes(facts);

  // 从事实里建两张约束表：哪个面里有哪些线、哪条线和哪些线相交。
  //   变量枚举时拿它们收窄候选 —— 不然 `?a` 要在几十条线里挨个试，
  //   每条都触发一轮定理展开，节点预算撑不住。
  const inFace = new Map();   // 面 → 面内的线
  const faceOf = new Map();   // 线 → 含这条线的面
  const meets = new Map();
  const paraOf = new Map();   // 线 → 与它平行的线
  const perpOf = new Map();   // 线 → 与它垂直的线
  const push = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
  for (const f of facts) {
    const p = parse(f);
    if (!p) continue;
    if (p.pred === 'in' && p.args.length === 2) {
      push(inFace, p.args[1], p.args[0]);
      push(faceOf, p.args[0], p.args[1]);
    }
    if (p.pred === 'meet' && p.args.length === 2) {
      push(meets, p.args[0], p.args[1]);
      push(meets, p.args[1], p.args[0]);
    }
    if (p.pred === 'para_ll' && p.args.length === 2) {
      push(paraOf, p.args[0], p.args[1]);
      push(paraOf, p.args[1], p.args[0]);
    }
    if (p.pred === 'perp_ll' && p.args.length === 2) {
      push(perpOf, p.args[0], p.args[1]);
      push(perpOf, p.args[1], p.args[0]);
    }
  }
  // 前提少的先试 —— 简单的路走通了就不用去翻「线面平行性质」那种三条前提的定理。
  //   不排的话，深度优先会一头扎进复杂定理的子目标树里，把节点预算烧光，
  //   后面那条两条前提的「平行传递」根本没机会被试到。
  // 判定定理先试，等价变换最后试。
  //   判定定理是「把目标拆成更小的子目标」，方向朝下，越走越近。
  //   等价变换（一垂则全垂、平行传递）是「换个说法」，它不缩小问题 ——
  //   先试它就会绕圈：证 BB1 ⊥ 底面，它先拿 CC1 换、再拿 DD1 换，绕一大圈
  //   才回到判定定理，中间白烧几万节点。
  const prio = l => {
    const k = String(l.key || '');
    // 判定定理排第一：它把「大目标」直接拆成几个具体条件，方向朝下，越走越近。
    //   但「性质」（criterion_lpar_prop 这种，前提里先要求线面平行）不算 ——
    //   它得先造出一个中间结论，比直接传递绕。
    if (k.startsWith('criterion_') && !k.includes('_prop')) return 0;
    // 跨谓词的转换排最后：一垂则全垂、平行线一垂则面垂，它们把目标换成另一种说法，
    //   容易在「垂直」和「平行」两种说法之间来回横跳，转一圈才回来。
    // 面面垂直性质也归到「跨谓词转换」—— 它的前提 perp_pp 在正方体里
  //   全是推出来的，反向用时要把整个面面垂直链重证一遍，极贵。
  //   排在判定定理后面，只在别的路都走不通时才试。
  if (/para_perp|ppp_lp/.test(k)) return 2;
    return 1;
  };
  const usable = laws
    .filter(l => l && l.concludes && Array.isArray(l.premises))
    .sort((a, b) => prio(a) - prio(b) || a.premises.length - b.premises.length);

  let nodes = 0;
  const onPath = new Set();

  /**
   * 对称谓词：线线垂直、线线平行交换两个参数还是同一件事。
   *   不展开的话，`perp_ll(?l, ?a)` 只会绑成 l=AC,a=BB1 这一个方向，
   *   而事实里写的是「BB1 ⊥ 平面，AC 在平面内」，方向正好相反，一条也连不上。
   *
   *   两种绑定要排个序：算一下哪种绑定下前提更容易命中事实。
   *   不排的话，「AC ⊥ BB1」会先试 l=AC（AC 谁也不垂直），一路展开到预算耗尽，
   *   而真正能成的 l=BB1（BB1 ⊥ 底面）还没轮到。
   */
  /** 前提枚举上限 —— 带构造的法则要先枚举完前提变量才能算结论，
   *  比直接合一贵一个量级，必须压住。 */
  const BUILD_CAP = 48;

  /** 执行一条构造表达式：`line_of(?e, ?f)` → 调 opts.buildFns.line_of(E, F)。
   *
   *  为什么构造要放在外面：prove.js 是通用推理层，它不知道「线段名怎么拼」。
   *  正方体的点顺序、其他图形的点顺序，只有领域层知道。
   *  这里只负责按名字找到函数、把变量换成值、把结果写回绑定表。
   */
  /** 按括号深度切实参 —— `calc(f, ?a, sqrt(2))` 里的逗号不能乱切。
   *
   *  以前用 `split(',')`，参数里一出现括号就散架：`sqrt(2)` 会被切成两半。
   *  那个限制反过来逼着事实层不许写 `sqrt(2)`，于是才有了「√2 记不进去」这个
   *  假问题。2026-11-16 一起修掉。 */
  function splitBuildArgs(inner) {
    const out = [];
    let depth = 0, cur = '';
    for (const ch of String(inner)) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; continue; }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out.filter(Boolean);
  }

  function evalBuild(expr, b, law) {
    const m = /^([a-z_][a-z0-9_]*)\(([\s\S]*)\)$/i.exec(String(expr).trim());
    if (!m) return null;
    const args = splitBuildArgs(m[2]).map(x => (isVar(x) ? b[x] : x));
    if (args.some(x => x === undefined || x === null || x === '')) return null;

    // calc(标签, 实参...) —— 标签只是给人看的名字（`trig_area_sas`），
    //   真正要算的是义原里记的 `law.calc`（`"a*b*sin(rad(C))/2"`）。
    //   为什么不在 COMMON_BUILD_FNS 里挂一个 calc：那需要拿到 law，
    //   而函数表是全局的、没有 law 这一维。公式是义原层的数据，不是引擎的函数。
    if (m[1].toLowerCase() === 'calc') {
      try { return evalLawCalc(law, args.slice(1)); } catch { return null; }
    }

    // 三级查找：调用方传的 > 公共构造 > 数值函数。
  //   领域层传自己的 buildFns 时优先 —— 立体的点序（A,B,C,D,A1,B1,C1,D1）
  //   和公共层的首字母序不同，line_of(A1,B) 一个给 BA1 一个给 A1B。
  //   没传就用公共层，平面几何只有单字母点，两者一致。
  const fn = (opts.buildFns || {})[m[1]] || COMMON_BUILD_FNS[m[1]] || MATH_FNS[m[1]];
    if (!fn) return null;
    try { return fn(...args); } catch { return null; }
  }

  /** 带构造的法则怎么绑定。
   *
   *  普通法则的结论只引用前提里出现过的变量，所以「结论合一目标」就能定下全部绑定。
   *  中位线定理不是这样：结论里的 ?ef 是 E、F 拼出来的线段名，前提里根本没有这个变量。
   *  所以顺序反过来 —— 先把前提枚举完，再用 build 把结论变量算出来，最后核对是不是目标。
   *
   *  代价是贵：前提有几个变量就要枚举几轮事实。BUILD_CAP 就是为此设的。
   */
  function* allBindsBuild(law, goal) {
    const cp = parse(law.concludes);
    const gp = parse(goal);
    if (!cp || !gp || cp.pred !== gp.pred || cp.args.length !== gp.args.length) return;

    // 结论里不归 build 管的参数，直接和目标对齐；常量必须相等
    const seed = {};
    for (let i = 0; i < cp.args.length; i++) {
      const a = cp.args[i];
      if (law.build[a]) continue;
      if (isVar(a)) {
        if (seed[a] !== undefined && seed[a] !== gp.args[i]) return;
        seed[a] = gp.args[i];
      } else if (a !== gp.args[i]) return;
    }

    let binds = [seed];
    for (const p of law.premises) {
      const next = [];
      for (const b of binds) {
        const inst = instantiate([p], b)[0];
        if (!varsOf(inst).length) {
          if (factSet.has(norm(inst))) next.push(b);
          continue;
        }
        for (const f of factsOf(parse(inst) && parse(inst).pred)) {
          const nb = unify(inst, f);
          if (nb) next.push({ ...b, ...nb });
        }
      }
      binds = next.slice(0, BUILD_CAP);
      if (!binds.length) return;
    }

    for (const b of binds) {
      const full = { ...b };
      let ok = true;
      for (const [v, expr] of Object.entries(law.build)) {
        const val = evalBuild(expr, full, law);
        if (val == null) { ok = false; break; }
        full[v] = val;
      }
      if (!ok) continue;
      const concl = instantiate([law.concludes], full)[0];
      // 目标不一定全是常量 —— 证「EF ∥ 平面 PBC」时，判定定理要先找一个
      //   「和 EF 平行的 ?b」，这时目标是 para_ll(EF, ?b)，?b 还是变量。
      //   算出来的 concl 是 para_ll(EF, BC)，比字符串永远不等。
      //   所以拿目标当模式去合一，顺手把 ?b = BC 也绑上。
      const ub = unify(goal, concl);
      if (!ub) continue;
      yield { ...full, ...ub };
    }
  }

  function* allBinds(law, goal) {
    // only_concrete：只在目标全是常量时使用。
    //   面面垂直性质这种定理，反向用到「找一条垂直于某个面的线」的子目标上时，
    //   会把 ?alpha 枚举一圈、每个都去证面面垂直 —— 而正方体的面面垂直全是推出来的，
    //   等于每次都要重走一遍完整链条。实测加进来之后，原来 17 步能证的
    //   AB ⊥ 平面 DAA1D1 直接证不出了，节点全耗在这条路上。
    //   限定只在具体目标上用它，语义没丢，代价可控。
    if (law.only_concrete) {
      const gp0 = parse(goal);
      if (!gp0 || gp0.args.some(isVar)) return;
    }
    // 有构造的法则走另一条路 —— 它的结论变量在前提里绑不到
    // 有构造的法则**只走构造这条路**，不退化。
    //   原来的写法是 `if (law.build && opts.buildFns)` —— 没传 buildFns 就掉到下面的
    //   普通合一，等于「结论里的 ?v 直接从目标绑过去」，语义是反的：
    //   不是「前提成立所以结论成立」，是「假设结论去验前提」。
    //   表现出来就是勾股定理在 sq 没给值的时候也「成立」、√2 的平方等于 2。
    //
    //   现在无条件走构造。函数找不到（evalBuild 返回 null）就产不出绑定，
    //   整条法则推不出 —— 这是诚实的失败，比假通过好。
    if (law.build) {
      yield* allBindsBuild(law, goal);
      return;
    }
    const cands = [];
    const b = unify(law.concludes, goal);
    if (b) cands.push(b);
    const p = parse(law.concludes);
    if (p && /^(perp_ll|para_ll)$/.test(p.pred) && p.args.length === 2) {
      const b2 = unify(`${p.pred}(${p.args[1]}, ${p.args[0]})`, goal);
      if (b2) cands.push(b2);
    }
    if (cands.length > 1) {
      // 绑定方案怎么排序。
      //   两个维度：命中的前提越多越好，待枚举的候选越少越好。
      //
      //   只数「命中几个前提」不够。`rule_perp_lp_ll` 的两个方向：
      //     a) ?a=AC1, ?b=BD  → 要证 perp_lp(AC1, ?alpha)，?alpha 从 in(BD, ?alpha) 枚举 28 个面
      //     b) ?a=BD,  ?b=AC1 → 要证 perp_lp(BD,  ?alpha)，?alpha 从 in(AC1, ?alpha) 枚举 3 个面
      //   两个方向都「命中 1 个前提」，原来的打分一样，于是按原序先试 a) ——
      //   28 个面每个都要证一次「AC1 ⊥ 某个面」，全部不成立，烧掉 6 秒才轮到 b)。
      //   加上候选数维度之后，b) 因为候选只有 3 个而排在前面，实测从 6662ms 降到 40ms 量级。
      const bindScore = bind => {
        let hits = 0, cost = 0;
        for (const sub of instantiate(law.premises, bind)) {
          if (!varsOf(sub).length) {
            if (factSet.has(norm(sub))) hits++; else cost += 100;
            continue;
          }
          const sp = parse(sub);
          if (!sp) continue;
          let cnt = 0;
          for (const f of factsOf(sp.pred)) {
            const fp = parse(f);
            if (!fp || fp.pred !== sp.pred || fp.args.length !== sp.args.length) continue;
            if (sp.args.every((a, i) => isVar(a) || a === fp.args[i])) cnt++;
          }
          if (cnt === 0) cost += 100; else { hits++; cost += cnt; }
        }
        return hits * 1000 - cost;
      };
      cands.sort((x, y) => bindScore(y) - bindScore(x));
    }
    for (const c of cands) yield c;
  }

  /**
   * 这个目标能不能靠「一步定理 + 已有事实」直接成立。
   *   用来给变量候选排序：能一步成的排前面，免得先去试那些注定要展开一大片的。
   */
  function quickSat(goals) {
    let binds = [{}];
    for (const g0 of goals) {
      const next = [];
      for (const b of binds) {
        const g = instantiate([g0], b)[0];
        if (!varsOf(g).length) {
          if (factSet.has(norm(g))) next.push(b);
          continue;
        }
        for (const f of factsOf(parse(g) && parse(g).pred)) {
          const nb = unify(g, f);
          if (nb) next.push({ ...b, ...nb });
        }
      }
      if (!next.length) return false;
      binds = next.slice(0, 16);
    }
    return true;
  }

  /** 带构造的定理没法反向绑定 —— 它的结论变量在前提里绑不到，
   *  所以只能在推理开始前正向跑一轮，把能算出来的结论并进事实集。
   *
   *  这一步是 paraOf 索引完整性的来源。不做的话，「EF ∥ BC」不在事实里，
   *  平行索引就查不到 EF 的平行线，反向搜索会把 EF 当成「没有平行线」错杀掉。
   *
   *  只跑带 build 的法则，普通的定理不参与 —— 它们能反向绑定，不需要预计算。
   */
  function saturateBuild(facts, laws, maxRounds = 3) {
    // set 用规范形式存，比较才可靠；added 保留原串，因为要并进 facts 供后续索引使用
    const set = new Set(facts.map(f => { const p = parse(f); return p ? `${p.pred}(${p.args.join(',')})` : String(f).trim(); }));
    const added = [];
    // 记下每条推出来的事实出自哪条定理 —— 否则证明里它只会印「已知」，
    //   看起来像题面给的，其实是定理算出来的。教学场景这个区别很要命。
    const derivedFrom = new Map();
    let cur = facts;

    // ── 为什么要多轮（2026-11-16 第十一批） ──
    //
    //  原来只跑一轮，`localByPred` 从**初始** facts 建。于是同一条链上
    //  前一条法则产出的结论，后一条法则看不见：
    //      len(A,B,3) --rule_len_sq--> sq(A,B,9) --thm_pythagoras--> sq(B,C,25) --sq_len--> len(B,C,5)
    //  一轮里 rule_len_sq 算出了 sq(A,B,9) 并进 added，但 thm_pythagoras 枚举前提时
    //  扫的还是 localByPred —— 不含 added，于是链断在第二步。
    //  目标直接是 sq 时还能靠后面的搜索绕过去（搜索看的是饱和后的 factSet），
    //  目标要是 len，连搜索都绕不过：sq_len 的前提 sq(B,C,?) 根本不在事实集里。
    //
    //  多轮才闭合。上限 3 轮：现在最长的链就是「长度 → 平方 → 勾股 → 平方 → 长度」四步，
    //  两轮足够，留一轮余量。每轮没新事实就停，不会空转。
    for (let round = 0; round < maxRounds; round++) {
      // 这一轮自己的按谓词分桶 —— 必须每轮重建，否则新事实进不了桶。
      //   外层那份 factsOf 要等这里跑完才建得出来，而这里恰恰是最需要索引的地方：
      //   前提里有几个自由变量，每个都扫全表就是平方级。
      const localByPred = new Map();
      for (const f of cur) {
        const fp = parse(f);
        if (fp) { if (!localByPred.has(fp.pred)) localByPred.set(fp.pred, []); localByPred.get(fp.pred).push(f); }
      }
      const roundAdded = [];
      for (const law of laws) {
        if (!law.build) continue;
        let binds = [{}];
        for (const p of law.premises) {
          const next = [];
          for (const b of binds) {
            const inst = instantiate([p], b)[0];
            if (!varsOf(inst).length) { const np = parse(inst); const nk = np ? `${np.pred}(${np.args.join(',')})` : String(inst).trim(); if (set.has(nk)) next.push(b); continue; }
            const ip = parse(inst);
            for (const f of (ip ? (localByPred.get(ip.pred) || []) : cur)) {
              const nb = unify(inst, f);
              if (nb) next.push({ ...b, ...nb });
            }
          }
          binds = next.slice(0, 64);
          if (!binds.length) break;
        }
        for (const b of binds) {
          const full = { ...b };
          let ok = true;
          for (const [v, expr] of Object.entries(law.build)) {
            const val = evalBuild(expr, full, law);
            if (val == null) { ok = false; break; }
            full[v] = val;
          }
          if (!ok) continue;
          const concl = instantiate([law.concludes], full)[0];
          const cp = parse(concl);
          const ck = cp ? `${cp.pred}(${cp.args.join(',')})` : String(concl).trim();
          if (!varsOf(concl).length && !set.has(ck)) {
            set.add(ck);
            roundAdded.push(concl);
            derivedFrom.set(ck, { by: law.zh || law.key, form: law.form || null });
          }
        }
      }
      if (!roundAdded.length) break;
      added.push(...roundAdded);
      cur = cur.concat(roundAdded);
    }
    return { facts: cur, from: derivedFrom };
  }

  /**
   * 判定定理正向饱和。
   *
   *  为什么需要：`prop_side`（全等三角形对应边相等）的前提是
   *    `congruent_tri(A,B,?r, ?s,?t,?u)` —— 4 个自由变量。从目标反推绑不出它们，
   *    于是撞上 STRUCT 剪枝，链就断在这。
   *  但 `congruent_tri(A,B,C, A,C,B)` 其实一步就能证（ASA 的前提全是事实），
   *    只是证出来之后没人把它并进事实集，后面那条 `prop_side` 看不见它。
   *
   *  这里在推理开始前跑一轮：判定定理的前提全被事实满足，结论就并进事实。
   *    只跑 criterion 类，不跑全部法则 —— 162 条全跑正向会炸；
   *    而判定定理的前提都是具体谓词，候选按谓词分桶后成本可控。
   *
   *  两轮就够：第一轮推出全等，第二轮用全等推边角。再多轮没有新东西。
   */
  function saturateCriterion(facts, laws) {
    // applies_to 有值的不当通用判定跑 —— 这类是「某个图形的固有事实」，
    //   不是判定定理。cube_edges_parallel 的结论是 para_ll(AB, CD) 这种具体字母、
    //   零前提，一旦被当成通用判定，任何一道题都会被塞进「正方体对棱平行」：
    //   实测 prove('para_ll(AB, CD)', ['para_lp(AB, ALPHA)']) 一步就「证出来了」，
    //   而这两个命题毫无关系。筛选是调用方的事（lawApplies），不是饱和的默认行为。
    const crit = laws.filter(l => l && l.role === 'criterion' && l.concludes
      && Array.isArray(l.premises) && !l.applies_to);
    if (!crit.length) return { facts, added: [], from: new Map() };
    const keyOf = s0 => { const p = parse(s0); return p ? `${p.pred}(${p.args.join(',')})` : String(s0).trim(); };
    // set 和 byPred 都必须是「含等价写法」的闭包。
    //   只把原串放进 set 会漏：事实写的是 sq(B,C,1)，而 ASA 第三条前提实例化出来是
    //   sq(C,B,1) —— 字符串不等，set 里查不到，链断在最后一环。
    //   等价写法有两种：对称谓词交换前两参、ang_eq 的八种写法。
    const set = new Set();
    const byPred = new Map();
    const pushF = (pred, str) => { if (!byPred.has(pred)) byPred.set(pred, []); byPred.get(pred).push(str); };
    const addAll = f => {
      set.add(keyOf(f));
      const fp = parse(f);
      if (!fp) return;
      pushF(fp.pred, f);
      if (SYM.has(fp.pred) && fp.args.length >= 2) {
        const a = fp.args.slice();
        [a[0], a[1]] = [a[1], a[0]];
        const rev = `${fp.pred}(${a.join(',')})`;
        set.add(keyOf(rev)); pushF(fp.pred, rev);
      }
      for (const r of rotations(f)) {
        if (r === f) continue;
        set.add(keyOf(r));
        const rp = parse(r);
        if (rp) pushF(rp.pred, r);
      }
    };
    for (const f of facts) addAll(f);
    const added = [];
    const from = new Map();
    for (let round = 0; round < 2; round++) {
      let changed = false;
      for (const law of crit) {
        let binds = [{}];
        for (const p of law.premises) {
          const next = [];
          for (const b of binds) {
            const inst = instantiate([p], b)[0];
            if (!varsOf(inst).length) {
              if (set.has(keyOf(inst))) next.push(b);
              continue;
            }
            const ip = parse(inst);
            const pool = ip ? (byPred.get(ip.pred) || []) : facts;
            for (const f of pool) { const nb = unify(inst, f); if (nb) next.push({ ...b, ...nb }); }
          }
          binds = next.slice(0, 64);
          if (!binds.length) break;
        }
        for (const b of binds) {
          const concl = instantiate([law.concludes], b)[0];
          if (varsOf(concl).length) continue;
          const ck = keyOf(concl);
          if (set.has(ck)) continue;
          addAll(concl);
          added.push(concl); changed = true;
          from.set(ck, { by: law.zh || law.key, form: law.form || null });
        }
      }
      if (!changed) break;
    }
    return { facts: added.length ? [...facts, ...added] : facts, added, from };
  }

  /**
   * 目标就是「两个角相等」时，直接算 —— 角不是基础义原。
   *
   *   ∠PQR 完全由三条边的平方决定（余弦定理移项再平方）：
   *     cos²∠PQR = (sq(P,R) − sq(P,Q) − sq(Q,R))² / (4·sq(P,Q)·sq(Q,R))
   *
   *   所以「∠PQR = ∠STU」⟺ 两边的 cos² 相等。算出来相等就是成立，
   *   算出来不等就是不成立，六个 sq 缺一个就返回 null 交给通用搜索。
   *
   * 为什么必须在这里做：ang_eq 是六参数谓词，反推枚举是 |点|^6 种组合，
   *   所以它被 STRUCT 剪枝挡住。挡住的代价是「等边对等角」这种本该一步算出来的题
   *   反而证不出 —— 它的正确路径不是搜索，是代入。
   */
  /**
   * 义原的 def.calc —— 推理义原怎么从基础义原算出来。
   *
   * 为什么不能像以前那样把公式写在这里：义原上已经挂着 def.parts 和 def.calc，
   *   代码里再写一份，就是两套知识 —— 改义原不生效，改代码义原不同步。
   *   这里只做三件事：把 def.parts 代入目标、去事实里查值、把 def.calc 交给求值器。
   *   公式本身在哪？在义原里。换一个推理义原，这段代码不用改。
   *
   * 以 ang_eq 为例：
   *   parts = [sq(?p,?q,?ab), sq(?q,?r,?bc), sq(?r,?p,?ac),
   *            sq(?s,?t,?de), sq(?t,?u,?ef), sq(?u,?s,?df)]
   *   calc  = cos_sq(?ab,?bc,?ac) == cos_sq(?de,?ef,?df)
   *
   * 返回 true（成立）/ false（不成立）/ null（算不了，交给搜索）。
   */
  /** 事实集的等价写法闭包。
   *
   *  为什么 parts 比对不能直接用字符串相等：
   *  义原里写 `para_ll(AB, CD)`，事实里可能写 `para_ll(AB,CD)` —— 只差一个空格；
   *  也可能写 `para_ll(CD, AB)` —— 平行是对称的，两句话说的是同一件事。
   *  `para_quad(A,B,C,D)` 和 `para_quad(B,C,D,A)` 也是同一个平行四边形，只是起点不同。
   *  闭包里放原串 + 规范化串 + 对称反序 + 循环移位，跟 saturateCriterion 用的是同一套等价关系。
   */
  // 用函数声明而不是 const —— tryDerivedByDef 在函数体靠前的位置就被调用（第 508 行），
  //   那时这里还没执行到，const 会落进 TDZ 直接报「Cannot access before initialization」。
  //   函数声明有提升，位置不受影响。SYM 当初也是因为这个原因提到前面的。
  function normKey(s0) {
    const p = parse(s0);
    if (!p) return String(s0).replace(/\s+/g, '');
    // 线名谓词的参数做端点规范化：DA 和 AD 是同一条线。
    //   只处理两个字母的写法（AB）；A1B1 这种带下标的原样保留 ——
    //   下标已经带方向信息，乱排会把 AB1 和 B1A 搞混。
    // 数值先归一（sqrt(2) → √2），再做线名端点规范化。
    //   两步都要有：只做端点规范化的话，同一段根号在两条路上是两个串。
    const normed = p.args.map(normVal);
    const args = LINE_PREDS.has(p.pred)
      ? normed.map(a => (/^[A-Z][A-Z]$/.test(a) ? a.split('').sort().join('') : a))
      : normed;
    return `${p.pred}(${args.join(',')})`;
  }

  function factClosure(facts) {
    const set = new Set();
    const add = s => {
      set.add(normKey(s));
      const p = parse(s);
      if (!p) return;
      if (SYM.has(p.pred) && p.args.length >= 2) {
        const a = p.args.slice();
        [a[0], a[1]] = [a[1], a[0]];
        set.add(normKey(`${p.pred}(${a.join(',')})`));
      }
      for (const r of rotations(s)) set.add(normKey(r));
    };
    for (const f of facts) add(f);
    return set;
  }

  /* ── 定义反读：从「推理义原实例成立」读出别的事实（2026-11-15 加，同日扩到非 sq part） ──
   *
   * 为什么需要：定义一直只能验，不能反读。
   *   tryDerivedByDef 只在「目标是这个 derived 谓词」时展开定义；可「全等 ⟹ 对应边相等」
   *   的目标是 sq(A,B,2) —— 一个 base 谓词，定义层根本不往这个方向走。
   *   所以 plane_congruent_prop_side 一直删不掉：它不是重复知识，是反读方向。
   *
   * 依据：定义是 parts 的合取，所以「实例成立 ⟹ 每个 part 成立」是无条件的。
   *   于是反读有两个出口：
   *
   *   ① sq 的等值（值变量写在 parts 里、或写在 calc 里，两处都认）
   *     parts 里同名的值变量已经表达了相等：
   *       sq(?p,?q, ?v1), sq(?s,?t, ?v1)  →  sq(p,q) == sq(s,t)
   *     calc 里的 `?vi == ?vj` 说的是同一件事，只是写在算式里：
   *       isosceles_triangle 的 calc 是 `?v1 == ?v2`，parts 的值变量互不相同。
   *     两种写法都认 —— 它们不一致本身就是隐患（congruent 放 parts，isosceles 放 calc）。
   *     出口是「另一条边的平方」，形如 sq(A,B,2)。
   *
   *   ② 非 sq 的 part 直接成立（`def.also` 里的等价面也走这个出口）
   *     rect_quad(A,B,C,D)  ⟹ para_quad(A,B,C,D) 且 ang_right(A,B,C)
   *     para_quad(A,B,C,D)  ⟹ para_ll(AB,CD) 且 para_ll(BC,DA)
   *     square_quad ⟹ rect_quad ⟹ para_quad ⟹ para_ll 是三层链，所以要跑多轮。
   *     出口是「原样实例化的 part」，要求整条实例化完没有残留 ?变量。
   *
   *   为什么 ② 不算重复知识：para_quad 的 parts 本来就是 para_ll ——
   *     「平行四边形的对边平行」不是另一条定理，是这个名字的定义。
   *     以前删不掉「平行四边形定义」这类法则，就是因为缺这个方向。
   */
  function saturateDefReverse(facts, sememes, maxRounds = 5) {
    if (!sememes) return { facts, added: [] };
    let cur = facts;
    const allAdded = [];
    for (let round = 0; round < maxRounds; round++) {
      const one = reverseOnce(cur, sememes);
      if (!one.added.length) break;
      allAdded.push(...one.added);
      cur = cur.concat(one.added);
    }
    return { facts: cur, added: allAdded };
  }

  /** 反读一轮。多轮由 saturateDefReverse 驱动 ——
   *  每轮只读「这轮开头已经有的事实」，新读出来的下一轮再读，直到不动。 */
  function reverseOnce(facts, sememes) {
    // sq 值表：两个方向都收，sq(B,C,1) 和 sq(C,B,1) 是同一件事。
    const val = new Map();
    for (const f of facts) {
      const fp = parse(f);
      if (!fp || fp.pred !== 'sq' || fp.args.length !== 3) continue;
      const [x, y, v] = fp.args;
      if (!val.has(`${x}|${y}`)) val.set(`${x}|${y}`, v);
      if (!val.has(`${y}|${x}`)) val.set(`${y}|${x}`, v);
    }

    const set = new Set(facts.map(f => normKey(f)));
    const added = [];
    const NAMES = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w'];

    const emit = (pred, args) => {
      const fact = `${pred}(${args.join(',')})`;
      const k = normKey(fact);
      if (set.has(k)) return false;
      set.add(k);
      added.push(fact);
      return true;
    };

    for (const f of facts) {
      const fp = parse(f);
      if (!fp) continue;
      const sem = semOfPred(sememes, fp.pred);
      if (!sem || !sem.def || !Array.isArray(sem.def.parts)) continue;

      // 1) 事实代入 pred 模板，绑出点变量。
      const n = sem.arity || fp.args.length;
      if (fp.args.length !== n) continue;
      const tmpl = `${fp.pred}(${NAMES.slice(0, n).map(x => '?' + x).join(', ')})`;
      const b0 = unify(tmpl, f);
      if (!b0) continue;

      // 1.5) def.build —— 和 tryDerivedByDef 里那段是同一件事，必须两边都有。
      //
      //   反读时模板变量也全绑定（输入是 def 谓词的实例），所以 build 照正向算，
      //   不需要反解。少了这段，parts 里那些「模板算不出来的东西」全是残留变量：
      //     tangent_at 的 perp_ll(L,?s)  → 不进 grounds，出口 ② 直接丢掉
      //     perp_bisector 的 sq(P,?a,?v1) → 点对里带变量，出口 ① 拼不出合法事实
      //   也就是说定义写得再对，反读一个字都读不出来 —— 而且不报错。
      if (sem.def.build && typeof sem.def.build === 'object') {
        let bad = false;
        for (const [v, expr] of Object.entries(sem.def.build)) {
          const val = evalBuild(expr, b0);
          if (val == null) { bad = true; break; }
          b0[v] = val;
        }
        if (bad) continue;
      }

      // 2) parts 全部实例化一遍，按「还有没有残留变量」分流。
      const groups = new Map();          // vName -> [[a,b], ...]
      const pushG = (v, a, b) => {
        if (!groups.has(v)) groups.set(v, []);
        groups.get(v).push([a, b]);
      };
      const grounds = [];                // 出口 ② 的候选
      for (const part of [...sem.def.parts, ...(sem.def.also || [])]) {
        const inst = instantiate([part], b0)[0];
        const ip = parse(inst);
        if (!ip) continue;
        const last = ip.args[ip.args.length - 1];
        if (ip.pred === 'sq' && ip.args.length >= 3 && String(last).startsWith('?')) {
          // 出口 ①：sq 带值变量，记「值变量 → 点对」
          pushG(last, ip.args[0], ip.args[1]);
        } else if (!inst.includes('?')) {
          // 出口 ②：全 ground 的 part 直接成立（包括不带变量的 sq）
          grounds.push(ip);
        }
      }

      // 3) 出口 ①：calc 里的 `?vi == ?vj` 把两组并起来（并查集）。
      if (groups.size) {
        const parent = new Map([...groups.keys()].map(v => [v, v]));
        const find = v => { while (parent.get(v) !== v) v = parent.get(v); return v; };
        const union = (x, y) => {
          if (!parent.has(x) || !parent.has(y)) return;
          const rx = find(x), ry = find(y);
          if (rx !== ry) parent.set(rx, ry);
        };
        for (const c of String(sem.def.calc || '').split('&&')) {
          const m = c.trim().match(/^(\?[A-Za-z0-9_]+)\s*==\s*(\?[A-Za-z0-9_]+)$/);
          if (m) union(m[1], m[2]);
        }

        // 4) 并完的每一组：组里任一条值已知，其余全等于它。
        const merged = new Map();
        for (const v of groups.keys()) {
          const r = find(v);
          if (!merged.has(r)) merged.set(r, []);
          for (const pr of groups.get(v)) merged.get(r).push(pr);
        }
        for (const [, pairs] of merged) {
          if (pairs.length < 2) continue;
          let known = null;
          for (const [a, b] of pairs) {
            const got = val.get(`${a}|${b}`);
            if (got !== undefined) { known = got; break; }
          }
          if (known === null) continue;
          for (const [a, b] of pairs) {
            // sq 对称，只按一个方向出，别把 sq(A,B,2) 和 sq(B,A,2) 都写进去。
            if (val.has(`${a}|${b}`) || val.has(`${b}|${a}`)) continue;
            if (!emit('sq', [a, b, known])) continue;
            val.set(`${a}|${b}`, known);
            val.set(`${b}|${a}`, known);
          }
        }
      }

      // 5) 出口 ②：ground 的 part 直接进事实集。
      for (const ip of grounds) {
        if (ip.pred === 'sq' && ip.args.length === 3) {
          const [x, y, v] = ip.args;
          if (!val.has(`${x}|${y}`)) val.set(`${x}|${y}`, v);
          if (!val.has(`${y}|${x}`)) val.set(`${y}|${x}`, v);
        }
        emit(ip.pred, ip.args);
      }
    }

    return { facts: added.length ? facts.concat(added) : facts, added };
  }

  function tryDerivedByDef(goal, facts, sememes, depth = 0) {
    // 递归上限 3 层。现在最深的链是 rect_quad → para_quad → para_ll，
    //   两层就到底。留一层余量给以后更深的定义，也防住循环定义把栈打穿。
    if (depth > 3) return null;
    const gp = parse(goal);
    if (!gp) return null;
    const sem = semOfPred(sememes, gp.pred);
    if (!sem || !sem.def || !Array.isArray(sem.def.parts)) return null;

    // 1) 目标代入 pred 模板，绑出点变量。变量名必须跟 def.parts 用的一致。
    const NAMES = ['p', 'q', 'r', 's', 't', 'u', 'v', 'w'];
    const n = sem.arity || gp.args.length;
    const tmpl = `${gp.pred}(${NAMES.slice(0, n).map(x => '?' + x).join(', ')})`;
    const b0 = unify(tmpl, goal);
    if (!b0) return null;

    // 1.5) def.build —— 定义里自己算出来的变量。
    //
    //   build 原来是法则的字段（`thm_midline` 的 ?ef = line_of(?e,?f)），
    //   义原的 def 一直没有。卡住的是「parts 里要出现一个模板变量算不出来的东西」：
    //   perp_bisector(P, AB) 的 parts 要说「P 到 A、B 等距」，可模板只有 ?p、?q(线段名)，
    //   ?a/?b 得从 ?q 拆出来。tangent_at(l, o, p) 的 parts 要 perp_ll(l, OP)，
    //   ?op 得从 ?o、?p 拼出来。
    //
    //   单向就够用：正读时模板变量全绑定，反读时也一样（反读的输入是 def 谓词的实例，
    //   不是零散事实）。所以 build 永远是正向算，不需要反解。
    //
    //   算不出来（buildFns 没注册那个函数、或者函数抛错）就返回 null ——
    //   和「part 查不到」一样，是数据不够，不是定义不成立。
    if (sem.def.build && typeof sem.def.build === 'object') {
      for (const [v, expr] of Object.entries(sem.def.build)) {
        const val = evalBuild(expr, b0);
        if (val == null) return null;
        b0[v] = val;
      }
    }

    // 2) 没有 calc 的定义 —— 「所有 parts 同时成立」就是它本身。
    //
    //    这不是把知识搬回代码：复合义原等于各部分合取，是通用语义。
    //    congruent_tri 用 calc 表达同一个意思（三组边分别相等），是因为它需要
    //    说明「哪两个值要相同」；para_quad 的 parts 本身就是谓词，没有值要配对，
    //    连 calc 都不必写。两者是同一条规则的两个特例，不是两套逻辑。
    //
    //    查不到某个 part 时返回 null 而不是 false：缺一条平行，只说明数据不够，
    //    不说明「不是平行四边形」。判 false 会把「还没算出来」误报成「算出来不成立」。
    if (!sem.def.calc) {
      const insts = instantiate(sem.def.parts, b0);
      const fc = factClosure(facts);
      for (const inst of insts) {
        if (fc.has(normKey(inst))) continue;
        // part 不在事实里，它自己可能也是推理义原（rect_quad 的 para_quad），
        //   递归展开去查更基础的一层。
        //   三种结果要分开：true 继续看下一个 part；false 是「这个 part 明确不成立」，
        //   整体就不成立，不能糊成 null —— 否则「不是矩形」会被报成「数据不够」，
        //   搜索再白跑一趟。null 才是真的算不了。
        const sub = tryDerivedByDef(inst, facts, sememes, depth + 1);
        if (sub === false) return false;
        if (sub !== true) return null;
      }
      return true;
    }

    // 3) 算式型 calc。
    //    只认两种写法：`==`（相等）和 `opp`（互补）。
    //    opp 不含 `==`，光查 `==` 会把它挡在门外 —— ang_supp2 的整条定义就这么被跳过了。
    const calcSrc = String(sem.def.calc);
    // 定义式条目（impl + ?s := ...）不是谓词，不在这里证 —— 它是被别的 calc 引用的公式。
    if (sem.impl) return null;
    if (!calcSrc.includes('==')) return null;

    // 4) sq 的值表。两个方向都收 —— sq(B,C,1) 和 sq(C,B,1) 说的是同一件事。
    const val = new Map();
    for (const f of facts) {
      const fp = parse(f);
      if (!fp || fp.pred !== 'sq' || fp.args.length !== 3) continue;
      const [x, y, v] = fp.args;
      if (!val.has(`${x}|${y}`)) val.set(`${x}|${y}`, v);
      if (!val.has(`${y}|${x}`)) val.set(`${y}|${x}`, v);
    }

    // 5) parts 逐个代入，第三个参数是值变量。
    //   查得到值就绑值，查不到就绑「点对名」当符号 —— 不能绑变量名：
    //   同一个 sq(B,C) 在两个角里可能是 ?bc 和 ?ef，绑变量名会把同一个量
    //   当成两个未知量，明明相等却判不等。
    //
    //   ── 这里两种 part 的语义完全不同，写定义时必须分清 ──
    //   sq part      : 只负责给 calc 绑变量。值查不到就「不绑」，不报错不中断。
    //                  所以它【不是】前置条件 —— 多加一条 sq part，行为一点不变。
    //                  条件必须全部写进 calc。
    //   非 sq part   : 走下面那条分支，真去查事实闭包 / 递归推。它【是】前置条件。
    //   证据：_verify_tri.mjs 实验 5（加 sq part 无变化）对 实验 6（换 perp_ll 立刻生效）。
    //    binds 先带上点名绑定（?p → A）：calc 里的 sq(?p,?q) 要的是「哪两个点」，
    //    不是点的值 —— 值由它自己去 val 表里查。
    const binds = { ...b0 }, syms = {};
    // 事实闭包惰性建 —— 只有真的碰到非 sq 的 part 才需要。
    let fc = null;
    for (const part of sem.def.parts) {
      const inst = instantiate([part], b0)[0];
      const ip = parse(inst);
      if (!ip) continue;

      // 不是 sq 形状的 part —— 它自己可能也是推理义原。
      //   菱形 = 平行四边形 + 一组邻边相等，第一个 part 就是 para_quad。
      //   原来这里只认 sq，非 sq 的 part 被 `args.length < 3` 或 `vName 不以 ? 开头`
      //   悄悄跳过，等于根本没要求 —— 定义写着「是平行四边形」，实际一条都没查。
      if (ip.pred !== 'sq') {
        fc || (fc = factClosure(facts));
        if (!fc.has(normKey(inst))) {
          const sub = tryDerivedByDef(inst, facts, sememes, depth + 1);
          if (sub === false) return false;
          if (sub !== true) return null;
        }
        continue;
      }

      if (ip.args.length < 3) continue;
      const vName = ip.args[ip.args.length - 1];
      if (!String(vName).startsWith('?')) continue;
      const a = ip.args[0], b = ip.args[1];
      const got = val.get(`${a}|${b}`);
      if (got !== undefined) binds[vName] = got;
      syms[vName] = [a, b].sort().join('_');
    }

    // 6) 交给求值器。公式来自义原，不来自这里。
    //    val 一起传进去：sq(P,Q) 这种写法要现场查边长，不像 ?ab 已经绑好了值。
    // sememes 一起传：calc 里的函数名（cos_sq 之类）对应的公式在义原里，
    //   不在求值器里。求值器只留求值原语（sq 要查边长表，搬不走）。
    return evalCalc(sem.def.calc, binds, syms, val, sememes);
  }

  /** pred -> 义原。按义原库缓存，3835 条不能每次遍历。 */
  function semOfPred(sememes, pred) {
    if (!sememes) return null;
    let idx = SEM_IDX.get(sememes);
    if (!idx) {
      idx = new Map();
      const E = sememes.entries || sememes;
      for (const k of Object.keys(E)) {
        const v = E[k];
        if (v && v.pred && !idx.has(v.pred)) idx.set(v.pred, v);
      }
      SEM_IDX.set(sememes, idx);
    }
    return idx.get(pred) || null;
  }

  const DBG = !!opts.debug;
  const log = (...a) => { if (DBG) console.log(...a); };

  // 证不出来的时候，得说清楚「卡在哪」。
  //   只回一句「知识网络连不出这条链」等于没说 —— 用户没法判断是缺定理、缺事实，
  //   还是题面没读对。这里把每个「所有法则都试过、全失败」的目标记下来，
  //   附带试过哪些法则，失败报告才有诊断价值。
  const failLog = [];

  /** 解一组目标，返回步骤数组或 null。 */
  function solve(goals, depth) {
    if (++nodes > maxNodes) return null;

    // 单目标才查缓存。多目标的结果取决于兄弟目标，缓存了会串。
    const ck = (cache && goals.length === 1) ? goals[0] : null;
    if (ck !== null && cache.has(ck)) return cache.get(ck);

    // 先把已经是事实的目标摘掉。
    //   不摘的话，`criterion_lpp` 五个前提里那三条 `in/meet` 会跟着每个变量枚举
    //   被复制一遍，3000 个节点全花在重复匹配已知事实上 —— 实测正好卡死。
    const known = [];
    const pending = [];
    for (const x of goals) {
      // 环状谓词的精确匹配也要转一圈：事实里存的可能是 para_quad(B,C,D,A)，
      // 而目标写的是 para_quad(A,B,C,D) —— 同一个四边形，起点不同。
      let hit = null;
      if (!varsOf(x).length) {
        if (factSet.has(norm(x))) hit = norm(x);
        else {
          for (const r of rotations(x)) {
            if (r === x) continue;
            if (factSet.has(norm(r))) { hit = norm(r); break; }
          }
        }
      }
      if (hit !== null) {
        const src = derivedFrom.get(hit);
        known.push(src ? { goal: x, by: src.by, form: src.form, derived: true }
                       : { goal: x, by: 'fact' });
      }
      else pending.push(x);
    }
    if (!pending.length) {
      if (ck !== null) cache.set(ck, known);
      return known;
    }

    const [g, ...rest] = pending;
    log('  '.repeat(Math.max(0, 6 - depth)), 'solve', g, '| rest', rest.length, '| d', depth);

    // 目标里还有变量 —— 从候选集里挑一个代进去，能成就走。
    //   替换要覆盖整组目标，不能只换当前这条：`criterion_lpp` 的五个前提里
    //   ?a 出现三次（垂直、相交、在面内），只换第一条的话后两条还留着 ?a，
    //   各自独立枚举，绑出来的东西互相矛盾 —— 假链就是这么来的。
    const vs = varsOf(g);
    if (vs.length) {
      // 带变量的子目标先试「直接和已有事实 unify」。
      //   为什么必须有这一步：`sq(?s,?t, 4)` 这种目标，靠逐个枚举 ?s、?t 的候选
      //   要试 |names|² 次；而事实里可能正好躺着 `sq(D, E, 4)`，一次 unify 就绑上了。
      //   全等推对应边就是典型：证 `sq(A,B,4)` 要先证 `congruent_tri(A,B,?r,?s,?t,?u)`，
      //   这条已经是已知事实，但枚举式求解会拿 ?r 去挨个试点名，永远撞不上。
      //   放在枚举之前，是因为它几乎零成本，且命中率远高于盲枚举。
      const gpred0 = parse(g) && parse(g).pred;
      for (const f of factsOf(gpred0)) {
        // 环状谓词要四个旋转都试一遍。
        //   四边形的顶点从哪个点开始数都可以：para_quad(A,B,C,D) 和
        //   para_quad(C,D,A,B) 说的是同一个平行四边形。
        //   不转的话，证「CD 等于 AB」时前提 para_quad(?p,?q,?r,?s) 只能绑成
        //   para_quad(C,D,?r,?s)，而事实里存的是 para_quad(A,B,C,D)，
        //   C≠A 当场失败 —— 明明手里握着这个平行四边形，却因为起点不同认不出来。
        //   实测：平行四边形对边相等、矩形对角线相等、菱形四边相等三条全卡在这里。
        for (const ff of rotations(f)) {
          const b = unify(g, ff);
          if (!b) continue;
          const keys = Object.keys(b).sort((x, y) => y.length - x.length);
          const sub = x => {
            let t = x;
            for (const k of keys) t = t.replace(new RegExp(k.replace('?', '\\?') + '(?![a-z0-9_])', 'gi'), b[k]);
            return t;
          };
          const r = solve([sub(g), ...rest.map(sub)], depth);
          if (r) { if (ck !== null) cache.set(ck, r); return [...known, ...r]; }
        }
      }

      // 结构谓词不许盲枚举。
      //   congruent_tri / similar_tri / ang_eq 每个带六个点参数，两个以上未知就是
      //   |points|^4 到 |points|^6 种组合 —— 一个目标就能烧掉全部节点预算。
      //   而且语义上也说不通：这类关系的正确用法是「已知两个三角形全等，推出对应边角」，
      //   不是「枚举所有可能全等的三角形」。所以只允许两条路：
      //   ① 和已有事实 unify（上面那一步）；② 走判定定理，前提全具体。
      //   前提里还带变量，就说明这条路本来就走不通，直接放弃。
      //
      //   ang_eq 其实有第三条路：按义原 def.calc 把两边展开成方程比较（tryDerivedByDef）。
      //   那条路在进搜索之前就跑完了 —— 能算的早就返回，走不到这里；
      //   走到这里说明是「缺边的平方、且不是恒等式」，这时候枚举纯属浪费，挡掉是对的。
      //   STRUCT 的内容从义原 layer:'derived' 读，不在代码里列举。
      const gpv = parse(g);
      if (gpv && STRUCT.has(gpv.pred) && vs.length >= 2) return null;

      const v = vs[0];
      const rx = new RegExp(v.replace('?', '\\?') + '(?![a-z0-9_])', 'gi');
      // 同组其他目标里如果有 `in(?v, 面)` 或 `meet(?v, 线)`，候选就缩到那张表里
      // 收集所有能收窄这个变量的约束，取交集。
      //   只取第一条命中的不够：证 AC ⊥ 平面 BB1D1D 时，?b 同时受
      //   `meet(BD, ?b)` 和 `in(?b, BB1D1D)` 两条约束，只用一条会放过大量假候选。
      //
      //   注意 perp_ll 不在这里做硬约束 —— 它可能是推出来的，不在事实索引里。
      //   拿索引当硬约束会把 BB1 这种「AC 其实垂直于它、但它是推出来的」线筛掉，
      //   于是明明有解也连不出来。它只在排序里加权。
      let pool = null;
      for (const x of [g, ...rest]) {
        const p = parse(x);
        if (!p) continue;
        const i = p.args.indexOf(v);
        if (i < 0) continue;
        let cand = null;
        if (p.pred === 'in' && i === 0 && inFace.has(p.args[1])) cand = inFace.get(p.args[1]);
        else if (p.pred === 'in' && i === 1 && faceOf.has(p.args[0])) cand = faceOf.get(p.args[0]);
        else if (p.pred === 'meet' && meets.has(p.args[1 - i])) cand = meets.get(p.args[1 - i]);
        // 平行是等价类，索引必须是完整的 —— 不完整就会错杀。
        //   完整性由 saturateBuild 保证：带构造的定理（中位线这类）没法反向绑定，
        //   所以在推理开始前先正向跑一轮，把它们的结论并进事实集。
        //   有了这一步，paraOf 里就真的有「EF ∥ BC」了，硬约束才不会误伤。
        else if (p.pred === 'para_ll' && !isVar(p.args[1 - i])) cand = paraOf.get(p.args[1 - i]) || [];
        if (cand === null) continue;
        pool = pool === null ? new Set(cand) : new Set([...pool].filter(y => cand.includes(y)));
        if (!pool.size) break;
      }
      pool = pool ? [...pool] : null;
      // 候选排个序：能让当前目标立刻命中事实的排前面。
      //   不排的话，`perp_ll(AC, ?a)` 会先拿 AB 去试，然后一路展开定理树烧掉几万节点，
      //   而真正能成的 BD 排在后面 —— 预算耗尽，明明有解也连不出来。
      const base = pool || candidatesFor(v, names, types);
      log('    enum', v, 'pool=', pool ? pool.length + ':' + pool.slice(0,4).join(',') : 'ALL');
      const sub0 = x => x.replace(rx, '__C__');

      // 已知「垂直于某条线」的那些候选排前面 —— 它们最可能一步命中事实。
      const perpHint = new Set();
      {
        const gp = parse(g);
        if (gp && gp.pred === 'perp_ll') {
          const other = gp.args[0] === v ? gp.args[1] : gp.args[0];
          if (other && !isVar(other)) for (const y of (perpOf.get(other) || [])) perpHint.add(y);
        }
      }

      const rank = c => {
        const s = sub0(g).replace('__C__', c);
        if (factSet.has(norm(s))) return 0;
        if (perpHint.has(c)) return 0;
        const p = parse(s);
        if (p) {
          for (const law of usable) {
            for (const bind of allBinds(law, s)) {
              if (quickSat(instantiate(law.premises, bind))) return 1;
            }
          }
        }
        return 2;
      };
      const scored = base.map(c => ({ c, hit: rank(c) }));
      scored.sort((x, y) => x.hit - y.hit);

      for (const { c } of scored) {
        const sub = x => x.replace(rx, c);
        const r = solve([sub(g), ...rest.map(sub)], depth);
        if (r) return [...known, ...r];
      }
      return null;
    }

    // 走到这里 g 一定带变量或不在事实里；事实已在函数开头摘走。
    //   万一漏网（变量替换后正好等于某条事实），就地判定。
    //   环状谓词同样要转一圈 —— 漏网的很可能只是起点写法不同。
    if (!varsOf(g).length) {
      const loose = factSet.has(norm(g)) || rotations(g).some(r => factSet.has(norm(r)));
      if (loose) {
        const r = solve(rest, depth);
        return r ? [...known, { goal: g, by: 'fact' }, ...r] : null;
      }
    }

    if (depth <= 0) return null;

    // 自己跟自己（perp_ll(X,X) / para_ll(X,X) / meet(X,X)）不是要证的东西。
    //   不剪的话，变量枚举到「同一个名字」时会一路展开到 maxDepth，
    //   把预算烧光 —— 实测 `AA1 ∥ CC1` 就卡在 `para_ll(AA1, AA1)` 上。
    const gp = parse(g);
    if (gp && gp.args.length === 2 && gp.args[0] === gp.args[1]) return null;

    // 调用方可以塞一个「这条明显不成立」的判断进来（几何合理性之类）。
    //   放在这里是因为它比任何定理都便宜 —— 剪在展开之前，一次字符串比较的事。
    if (opts.invalid && opts.invalid(g)) return null;

    // 同一个目标在一条路径上不重复展开 —— 否则「a∥b, b∥a」会来回绕。
    //   这里不按 depth 区分：带了 depth 等于允许「深一层再来一遍」，
    //   实测会证出 6 步里 2 步是同一件事绕回来的假链。
    if (onPath.has(g)) return null;
    onPath.add(g);

    // 一条直线只可能垂直于一个平面（过同一点的话），
    //   所以「perp_lp(AC, ?)」在一条路径上展开过一次就够了。
    //   不剪的话，证 AC ⊥ 平面 BB1D1D 时会先去证 perp_lp(AC, ABCD)，
    //   而它又要 perp_ll(AC, X)，X 又要 perp_lp(AC, 别的面) —— 六面套六线，预算全烧在这。
    const lineOf = gp && gp.pred === 'perp_lp' && !isVar(gp.args[0]) ? `L:${gp.args[0]}` : null;
    if (lineOf && onPath.has(lineOf)) { onPath.delete(g); return null; }
    if (lineOf) onPath.add(lineOf);


    const tried = [];
    for (const law of usable) {
      for (const bind of allBinds(law, g)) {
        tried.push(law.key);
        const subs = instantiate(law.premises, bind);

        // strict_premises：这些前提必须已经是事实，不接受现推。
        //   面面垂直性质就是典型 —— 它的前提 perp_pp 在正方体里全是推出来的，
        //   允许现推的话，每次用这条定理都要把整条面面垂直链重走一遍，
        //   节点烧光，反而让原来 17 步能证的结论证不出来了。
        //   限定它只在「题面给了面面垂直」的场景生效，才是它真正有用的时候。
        if (law.strict_premises && law.strict_premises.length) {
          let bad = false;
          for (const sp of law.strict_premises) {
            const inst = instantiate([sp], bind)[0];
            if (!factSet.has(norm(inst))) { bad = true; break; }
          }
          if (bad) continue;
        }
        const r = solve([...subs, ...rest], depth - 1);
        if (r) {
          onPath.delete(g);
          if (lineOf) onPath.delete(lineOf);
          const chain = [...known, { goal: g, by: law.zh || law.key, form: law.form || null, key: law.key }, ...r];
          if (ck !== null) cache.set(ck, chain);
          return chain;
        }
      }
    }
    onPath.delete(g);
    if (lineOf) onPath.delete(lineOf);

    // 这个目标一条路都走不通 —— 记下来，它是缺口的第一现场。
    //   带上 tried：如果 tried 是空的，说明连「能推这个谓词的法则」都没有，
    //   那是真缺定理；如果 tried 有一堆，说明法则在，是前提凑不齐。
    // 只记最浅的两层。
    //   深处的失败基本都是搜索撞出来的死胡同 —— 证 AC1 ⊥ 平面 A1BD 时，
    //   判定定理会把面内每条线都拿来试一遍，于是 perp_ll(AC1, AB) 这种
    //   明显不成立的目标也进了失败日志。它们不是缺口，是噪音。
    //   真正该问的是：主目标往下拆一层，哪条路走不通。
    if (failLog.length < 400 && depth >= maxDepth - 1) {
      failLog.push({ goal: g, tried: [...new Set(tried)], depth });
    }
    return null;
  }

  // 迭代加深 —— 从浅到深逐层试，第一次成功就返回。
  //
  // 为什么不能直接拿 maxDepth 跑一次：depth 是「剩余深度」，给 5 就是允许五层推导，
  //   搜索空间随层数指数膨胀。实测「A1C1 ⊥ 平面 BB1D1D」在 depth 4 只要 2539 个节点、
  //   696ms 就证出来；给到 5 反而 50046 个节点、11 秒后撑爆 maxNodes 失败 ——
  //   浅层早就解出来了，深层只是在替别的死路做无谓展开。
  //   逐层加一，成功的层数就是最短证明链，顺带还是最省事的。
  //
  // 每层要清 nodes 和 cache：nodes 是这一层的预算，cache 里存的是上一层按不同
  //   深度得出的「证不出」，跨层复用会把上一层的失败当成这一层的结论。
  let steps = null;
  for (let d = 1; d <= maxDepth && !steps; d++) {
    nodes = 0;
    if (cache) cache.clear();
    steps = solve([String(goal).trim()], d);
  }
  if (!steps) {
    // depth 越大越靠近顶层 —— 顶层先失败，说明缺口就在主目标上；
    //   顶层能分解、深处才失败，说明缺的是一条更基础的定理。
    failLog.sort((a, b) => b.depth - a.depth);
    const seen = new Set();
    const gaps = failLog.filter(x => {
      const k = x.goal + '|' + x.tried.length;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).slice(0, 12);
    return { ok: false, goal, nodes,
             reason: '知识网络连不出这条链 —— 缺的不是代码，是某个判定或事实',
             gaps };
  }
  return { ok: true, goal, steps, nodes };
}

/** 把一条证明印成人话。每步一行，带依据。 */
export function renderProof(res) {
  if (!res.ok) return `${res.goal}：证不出来 —— ${res.reason}`;
  const lines = res.steps.map((s, i) => {
    const head = `${i + 1}. 要证 ${s.goal}`;
    if (s.by === 'fact') return `${head} —— 已知，不用证`;
    if (s.derived) {
      const f = s.form ? `（${s.form}）` : '';
      return `${head} —— 由「${s.by}」直接得出${f}`;
    }
    const f = s.form ? `（${s.form}）` : '';
    return `${head} —— 用「${s.by}」${f}`;
  });
  return lines.join('\n');
}

/** 从义原库挑出能当定理用的节点。 */
export function lawsFrom(sememes, prefixes = ['solid_']) {
  const out = [];
  for (const [k, v] of Object.entries(sememes || {})) {
    if (!v || !v.concludes || !Array.isArray(v.premises)) continue;
    // for_calc 可以写多个（逗号分隔）—— 同一条知识归两个板块。
    //   单值时写 solid_ 就只有立体拉得到，平面几何那边手里明明有这条却看不见。
    //   bridge_ 治的是「单向转换」（有度数→承认是角），治不了「两边共用」：
    //   共用没有方向，两边都是主人，所以直接把归属列出来更直白。
    const fcList = String(v.for_calc || '').split(',').map(x => x.trim()).filter(Boolean);
    // 归属有两条路：
    //   ① `for_calc` 的前缀（solid_ / plane_ / thm_ …）—— 老办法，按板块名归。
    //   ② `about` 指向一个 **base 谓词** —— 新办法，按义原归。
    //
    //   为什么要有 ②：`triangle_area_sas` 的 for_calc 是 `trig_area_sas`，
    //   一个板块名都不沾，于是平面几何、立体几何两层都拉不到它 ——
    //   手里有这条知识却看不见。而它挂在 `area|面积（谓词）` 底下，
    //   `area` 是 base 谓词（几何层的基础量），那就该所有几何层都能用。
    //
    //   不能靠改 for_calc 解决：`trig_area_sas` 这个名字还被
    //   school_trig.js 的 lawWhy 查着（第 1534 行），改了那边就查不到依据。
    //   一个字段两个用途，只能在这里兼容，不能去改数据。
    const aboutSem = v.about ? sememes[v.about] : null;
    const own = !prefixes.length
      || fcList.some(fc => prefixes.some(p => fc.startsWith(p)))
      || (!!aboutSem && aboutSem.layer === 'base');
    if (!own && !fcList.some(fc => fc.startsWith('bridge_'))) continue;
    out.push({ key: k, zh: v.zh || k.split('|')[1] || k, form: v.form || null,
               concludes: v.concludes, premises: v.premises,
               // 结论变量的构造方式 —— 只有涉及点/线段拼接的定理才有
               build: v.build || null,
               // 守卫：结论成不成立的数值条件（`?k1 * ?k2 == -1`）。
               //   以前这里没往外传，于是 forwardOnce 里 `law.when` 永远是 undefined ——
               //   坐标义原的守卫在 closure / refute 这两条路上**完全不生效**，
               //   而且不报错：evalGuard 压根没被调到，看着像「条件都满足」。
               //   实测：coord_perp 在斜率 1 和 1 上照样推出 perp_ll。
               //   字段名是 when 不是 guard —— guard 是 solve.js 那套变形条件的枚举标签。
               when: v.when || null,
               // 公式和符号表 —— `calc(...)` 要用。
               //   以前这两样没传出来，所以 `calc` 就算实现了也拿不到公式：
               //   义原里记着 `a*b*sin(rad(C))/2`，法则对象手里空着。
               //   2026-11-16 补上。
               calc: v.calc || null,
               symbols: v.symbols || null,
               only_concrete: !!v.only_concrete,
               strict_premises: v.strict_premises || null,
               // applies_to 说的是「这条只在某种图形里成立」。
               //   正方形对角线垂直搬到长方体上就是错的 —— 必须让调用方按图形筛掉。
               applies_to: v.applies_to || null,
               // 这里曾经有过 dim 字段（标「这条定理在几维成立」），
               //   用来把平面定理挡在立体层外面。已经删掉 ——
               //   那种门槛应该写在法则自己的 premises 里，
               //   「三条线共面」就是 in(?ab,?f) + in(?cd,?f) + in(?ef,?f)，
               //   用库里现成的 in 谓词，不新造标记。
               // 法则挂在哪个义原下、扮演什么角色（definition / criterion / prop）。
               //   saturateCriterion 只跑 criterion —— 判定定理的前提都是具体谓词，
               //   正向跑一轮成本可控；把 prop 也跑进去会推出大量重复结论。
               about: v.about || null,
               role: v.role || null });
  }
  return out;
}
