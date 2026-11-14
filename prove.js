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

/** 解析一个原子：`perp_ll(AC, BD)` → { pred:'perp_ll', args:['AC','BD'] } */
export function parse(s) {
  const t = String(s).trim();
  const m = /^([a-z_][a-z0-9_]*)\(([^()]*)\)$/i.exec(t);
  if (!m) return null;
  const args = m[2].split(',').map(x => x.trim()).filter(Boolean);
  return { pred: m[1].toLowerCase(), args, text: t };
}

const isVar = s => /^\?/.test(String(s));

/** 模式对目标做合一。成功返回绑定表，失败返回 null。 */
export function unify(pat, goal) {
  const p = typeof pat === 'string' ? parse(pat) : pat;
  const g = typeof goal === 'string' ? parse(goal) : goal;
  if (!p || !g || p.pred !== g.pred || p.args.length !== g.args.length) return null;
  const bind = {};
  for (let i = 0; i < p.args.length; i++) {
    const pa = p.args[i], ga = g.args[i];
    if (isVar(pa)) {
      if (bind[pa] !== undefined && bind[pa] !== ga) return null;
      bind[pa] = ga;
    } else if (pa !== ga) {
      return null;
    }
  }
  return bind;
}

/** 把前提里的变量换成实际对象。
 *
 *  按变量名长度从长到短替换 —— 否则 `?a` 会先把 `?alpha` 里的 `?a` 换掉，
 *  剩下一个「lpha」，子目标就成了 perp_lp(AC, BB1lpha)。
 */
export function instantiate(goals, bind) {
  const keys = Object.keys(bind).sort((x, y) => y.length - x.length);
  return goals.map(s => {
    let t = s;
    for (const k of keys) {
      // 用词边界，不能用 split —— `?a` 是 `?alpha` 的前缀，
      //   split('?a') 会把 `?alpha` 切成 `?` + `lpha`，推出 perp_lp(AC, BB1lpha) 这种鬼东西。
      t = t.replace(new RegExp(k.replace('?', '\\?') + '(?![a-z0-9_])', 'gi'), bind[k]);
    }
    return t;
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
      case 'sin2': case 'cos2': case 'tan2':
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

  // 先把带构造的定理正向跑一轮，结论并进事实集。
  //   必须在建索引之前 —— factSet、paraOf、inFace 都是照着 facts 建的，
  //   晚一步，新推出来的平行关系就进不了索引。
  const sat = saturateBuild(facts, laws);
  facts = sat.facts;
  const derivedFrom = sat.from;

  // 证明缓存 —— 同一个目标在整批任务里只证一次。
  //   跑定理发现时最典型：枚举 1722 个目标，其中「BB1 ⊥ 平面 ABCD」这种
  //   被反复当成中间结论，每次都从头证一遍，光它就要重走 6 步。
  //   只缓存成功，失败不缓存 —— 失败依赖当前路径和剩余预算，换个上下文可能就成立。
  const cache = opts.cache || null;

  // 对称谓词要连反序一起存。
  //   「AB ⊥ BB1」和「BB1 ⊥ AB」是同一件事，但字符串不相等 ——
  //   不补反序的话，推理层明明手里握着这条事实，却因为参数顺序对不上认不出来，
  //   于是绕一大圈用「一垂则全垂」从别的线换回来。
  const SYM = new Set(['perp_ll', 'para_ll', 'meet', 'sq']);

  // 事实的规范形式：谓词(参数,参数,...) —— 参数之间不加空格。
  //   为什么需要：factSet 是字符串精确匹配，而定理模板里的空格写法千差万别。
  //   `congruent_tri(?p,?q,?r, ?s,?t,?u)` 绑出来是 `congruent_tri(A,B,C, D,E,F)`，
  //   事实集里存的却是 `congruent_tri(A, B, C, D, E, F)` —— 差几个空格，
  //   明明在手边的事实认不出来，于是又去证一遍，白烧一轮深度。
  //   所以进出 factSet 的字符串统一过 norm，把空格彻底抹平。
  const norm = s0 => { const p = parse(s0); return p ? `${p.pred}(${p.args.join(',')})` : String(s0).trim(); };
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
  function evalBuild(expr, b) {
    const m = /^([a-z_][a-z0-9_]*)\(([^()]*)\)$/i.exec(String(expr).trim());
    if (!m) return null;
    const fn = (opts.buildFns || {})[m[1]] || MATH_FNS[m[1]];
    if (!fn) return null;
    const args = m[2].split(',').map(x => x.trim()).filter(Boolean)
      .map(x => (isVar(x) ? b[x] : x));
    if (args.some(x => x === undefined || x === null || x === '')) return null;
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
        const val = evalBuild(expr, full);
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
    if (law.build && opts.buildFns) {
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
  function saturateBuild(facts, laws) {
    // set 用规范形式存，比较才可靠；added 保留原串，因为要并进 facts 供后续索引使用
    const set = new Set(facts.map(f => { const p = parse(f); return p ? `${p.pred}(${p.args.join(',')})` : String(f).trim(); }));
    // 这一层自己的按谓词分桶 —— 外层那份 factsOf 要等这里跑完才建得出来，
    //   而这里恰恰是最需要索引的地方：前提里有几个自由变量，每个都扫全表就是平方级。
    const localByPred = new Map();
    for (const f of facts) {
      const fp = parse(f);
      if (fp) { if (!localByPred.has(fp.pred)) localByPred.set(fp.pred, []); localByPred.get(fp.pred).push(f); }
    }
    const added = [];
    // 记下每条推出来的事实出自哪条定理 —— 否则证明里它只会印「已知」，
    //   看起来像题面给的，其实是定理算出来的。教学场景这个区别很要命。
    const derivedFrom = new Map();
    for (const law of laws) {
      if (!law.build) continue;
      let binds = [{}];
      for (const p of law.premises) {
        const next = [];
        for (const b of binds) {
          const inst = instantiate([p], b)[0];
          if (!varsOf(inst).length) { const np = parse(inst); const nk = np ? `${np.pred}(${np.args.join(',')})` : String(inst).trim(); if (set.has(nk)) next.push(b); continue; }
          const ip = parse(inst);
          for (const f of (ip ? (localByPred.get(ip.pred) || []) : facts)) {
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
          const val = evalBuild(expr, full);
          if (val == null) { ok = false; break; }
          full[v] = val;
        }
        if (!ok) continue;
        const concl = instantiate([law.concludes], full)[0];
        const cp = parse(concl);
        const ck = cp ? `${cp.pred}(${cp.args.join(',')})` : String(concl).trim();
        if (!varsOf(concl).length && !set.has(ck)) {
          set.add(ck);
          added.push(concl);
          derivedFrom.set(ck, { by: law.zh || law.key, form: law.form || null });
        }
      }
    }
    return { facts: added.length ? [...facts, ...added] : facts,
             from: derivedFrom };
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
      if (!varsOf(x).length && factSet.has(norm(x))) {
        const src = derivedFrom.get(norm(x));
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
        const b = unify(g, f);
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

      // 结构谓词不许盲枚举。
      //   congruent_tri / similar_tri / ang_eq 每个带六个点参数，两个以上未知就是
      //   |points|^4 到 |points|^6 种组合 —— 一个目标就能烧掉全部节点预算。
      //   而且语义上也说不通：这类关系的正确用法是「已知两个三角形全等，推出对应边角」，
      //   不是「枚举所有可能全等的三角形」。所以只允许两条路：
      //   ① 和已有事实 unify（上面那一步）；② 走判定定理，前提全具体。
      //   前提里还带变量，就说明这条路本来就走不通，直接放弃。
      const gpv = parse(g);
      const STRUCT = new Set(['congruent_tri', 'similar_tri', 'ang_eq']);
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
    if (!varsOf(g).length && factSet.has(norm(g))) {
      const r = solve(rest, depth);
      return r ? [...known, { goal: g, by: 'fact' }, ...r] : null;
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
    const fc = String(v.for_calc || '');
    if (prefixes.length && !prefixes.some(p => fc.startsWith(p))) continue;
    out.push({ key: k, zh: v.zh || k.split('|')[1] || k, form: v.form || null,
               concludes: v.concludes, premises: v.premises,
               // 结论变量的构造方式 —— 只有涉及点/线段拼接的定理才有
               build: v.build || null,
               only_concrete: !!v.only_concrete,
               strict_premises: v.strict_premises || null,
               // applies_to 说的是「这条只在某种图形里成立」。
               //   正方形对角线垂直搬到长方体上就是错的 —— 必须让调用方按图形筛掉。
               applies_to: v.applies_to || null });
  }
  return out;
}
