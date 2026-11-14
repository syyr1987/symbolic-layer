/**
 * 立体几何证明 —— 把题面翻成「事实 + 目标」，交给 prove.js 去连。
 *
 * 这里不写任何推理。只做两件翻译：
 *   1. 题面里的图形（正方体 / 长方体）→ 一组已知事实
 *   2. 题面里的「求证 XXX」→ 一个目标谓词
 *
 * 连不连得出来是 prove.js 和义原库的事。连不出来说明知识网络缺东西，
 * 该补的是数据，不是这里。
 *
 * ── 一个限制，先认下来 ──
 * 图形事实用的是标准命名：正方体 ABCD-A1B1C1D1。
 * 题面换成 EFGH-E1F1G1H1 就认不出了 —— 那需要先做字母重命名，
 * 属于「把题面读成结构」这一层，还没做。
 */

import { readFileSync, existsSync } from 'fs';
import { prove, renderProof, lawsFrom } from './prove.js';
import { refute } from './refute.js';
import { vsub, vdot, vcross, vlenSq, isZeroVec, isZeroN, sameDir, perp, toFloat, isF, isPF, strN } from './solid_exact.js';
import * as PF from './poly_field.js';
import { reg, addSym, get as getSym } from './sym_registry.js';
import { parseR, rStr, rMul, rat, parseRat, sqrtRat } from './school_trig.js';

/* ── 派生结论库 ──
 *
 * 结构事实（谁在哪个面里、谁和谁相交）是题面给的，派生结论是「证出来的」。
 * 两者必须分开存：前者是定义，后者是可以被推翻的。
 *
 * 为什么要有这个库：
 *   `AC1 ⊥ 平面 BDA1` 直接证要烧 7 秒还失败，因为 `perp_ll(AC1, BD)` 里的
 *   `?alpha` 有 6 个候选面，只有 ACC1A1 成立，另外 5 个每个都要在 depth 5 上穷举一遍才死。
 *   但把 `perp_ll(AC1, BD)` 单独证出来当事实喂进去，同一个目标 6 步 1ms。
 *
 *   不沉淀时 maxNodes 20000 也证不出；沉淀之后 1ms。差 7000 倍。
 *   这不是搜索变聪明了，是搜索空间被删掉了。
 *
 * 库由 _build_derived.mjs 离线生成（证伪先筛 → 证明 → 沉淀 → 迭代加深），
 * 运行时只读不写。不自动写回是有意的 —— 错误的结论一旦进库会污染后面所有题，
 * 而离线批量生成可以一次核对。
 */
let _derived = null;
function loadDerived(kind) {
  if (_derived === null) {
    const p = new URL('./core/derived.json', import.meta.url);
    try { _derived = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {}; }
    catch { _derived = {}; }
  }
  return _derived[kind] || [];
}

const POINT_RE = /[A-Z][0-9]*/g;

/** 从面名拆出顶点：BB1D1D → [B, B1, D1, D] */
function facePoints(face) {
  return String(face).match(POINT_RE) || [];
}

/** 一个面里所有的线：任意两点连线都在面内。 */
function faceLines(face) {
  const ps = facePoints(face);
  const out = [];
  for (let i = 0; i < ps.length; i++) {
    // 必须走 normLine —— 不归一化的话，同一个面会同时出现 DA 和 AD 两种写法。
    //   rectFacts 走 normLine 生成「AD ⊥ AB」，faceLines 却生成「DA」，
    //   推理层眼里这是两条不同的线：面内的 DA 永远匹配不上垂直关系里的 AD。
    //   实测 AB ⊥ 平面 DAA1D1 因此绕了 17 步 —— 它找不到 AD，只能绕到 A1D1 再绕回来。
    for (let j = i + 1; j < ps.length; j++) out.push(normLine(ps[i], ps[j]));
  }
  return out;
}

/** 两条线共享端点就相交。 */
function meetsOf(lines) {
  const out = [];
  const ends = new Map();
  for (const l of lines) {
    const ps = l.match(POINT_RE) || [];
    if (ps.length !== 2) continue;
    for (const p of ps) {
      if (!ends.has(p)) ends.set(p, []);
      ends.get(p).push(l);
    }
  }
  const seen = new Set();
  for (const [, ls] of ends) {
    for (let i = 0; i < ls.length; i++) {
      for (let j = i + 1; j < ls.length; j++) {
        const k = [ls[i], ls[j]].sort().join('|');
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(`meet(${ls[i]}, ${ls[j]})`);
      }
    }
  }
  return out;
}

/** 当前图形的顶点顺序 —— 由 solidFacts 入口按 SHAPES[kind].order 设置。
 *
 *  为什么是模块级可变状态而不是逐层传参：normLine 被十几处调用，
 *  全改成传参等于把整个文件翻一遍，而它语义上本来就该跟着「当前在算哪个图形」走。
 *  单线程同步执行，不存在并发污染。
 *
 *  为什么不能改成「按字母序通用比较」：那会改变线名。
 *  现在 A1 排在 B 之后（order 是 A,B,C,D,A1,B1,C1,D1），
 *  所以 normLine('A1','B') 得到 'BA1'；按字母序会得到 'A1B'。
 *  线名一变，闭包里所有含 A1B 的事实全部失配，闭包直接崩。
 */
let POINT_ORDER = ['A', 'B', 'C', 'D', 'A1', 'B1', 'C1', 'D1'];

/** 读回当前点序 —— 平面名规范化要用它，两边顺序必须一致。 */
export function getOrder() { return POINT_ORDER; }

/** 切换当前图形的顶点顺序。solidFacts 入口调用。 */
export function setOrder(order) {
  POINT_ORDER = order;
}

const normLine = (a, b) =>
  // a === b 时返回 null，不是 'AA'。
  //   线要有两个不同的端点才叫线。build 里 ?p/?q 都是自由变量时，枚举会撞上
  //   p === q，生成 AA / CC / PP 这种退化的「点」，然后它们作为线去参与
  //   perp_ll / para_ll，把搜索预算全烧在明显不成立的组合上 ——
  //   四棱锥那道 BD ⊥ 平面 PAC 就是被这些空线拖垮的。
  //   evalBuild 见到 null 会跳过这个绑定，等于把退化组合挡在门外。
  a === b ? null :
  (POINT_ORDER.indexOf(a) <= POINT_ORDER.indexOf(b) ? a + b : b + a);

/** 两条共顶点的线段，除了公共顶点之外，另外两端连成的那条线。
 *
 *  AB、AC → BC。中位线定理的结论 `EF ∥ BC` 里那个 BC 就是这么来的。
 *  义原 thm_midline 的 build 声明会调它，推理层不关心怎么算，只负责把值填回去。
 */
const otherEnds = (ab, ac) => {
  const a = String(ab || ''), b = String(ac || '');
  if (a.length !== 2 || b.length !== 2) return null;
  const common = [...a].find(x => b.includes(x));
  if (!common) return null;
  const x = [...a].find(y => y !== common);
  const y = [...b].find(z => z !== common);
  if (!x || !y) return null;
  return normLine(x, y);
};

/**
 * 构造函数的登记表 —— 义原的 build 声明里写什么名字，这里就得有什么。
 *
 * 之前只有 prove() 和 refute() 透传，闭包这条链路漏了：
 * 前向链跑到带 build 的法则时，law._buildFns 是空的，直接跳过，
 * 于是「平行四边形对边平行」写进义原也不生效，缺口照旧。
 * 抽成一个导出常量，闭包、反向链、反证三条路共用同一份，不会再各挂各的。
 */
/**
 * 距离平方 → 长度的字符串写法。
 *
 * 事实层记的是长度，不是平方。卷面写「AB = √2」，记忆里就写 len(A, B, sqrt(2))。
 *   平方是计算层的事：勾股定理 a²+b²=c² 需要平方，算的时候自己平方。
 *
 *   曾经反着来 —— 记忆里存 sq(A, B, 2)，理由是「平方一定表示得出、开方不一定」。
 *   那是拿计算能力去规定记忆格式：算不了的就不许记，等于让记忆层给计算层让路。
 *   记忆层的职责是忠实记录「我知道什么」，不是「我能算什么」。算不了的时候
 *   计算层该明确报错，而不是让记忆先改成好算的形状。
 *
 * 开不出来就保留 sqrt(...) 原样 —— 那仍然是忠实的写法，
 *   只是计算层拿它没法继续而已，那是计算层的事。
 */
function lenStrOf(d) {
  if (isPF(d)) {
    const s = reg(d);                       // "a^2" / "sqrt(3)" / "1+sqrt(3)"
    const m = /^([A-Za-z][A-Za-z0-9_]*)\^2$/.exec(s);
    if (m) return m[1];                     // a^2 → a：单项平方开得干净
    return `sqrt(${s})`;                    // 多项式开方开不成根式，原样保留
  }
  const s = isF(d) ? strN(d) : String(d);   // "3/2" 或 "3"
  const p = parseRat(s);
  const r = p ? sqrtRat(p) : null;
  return r ? rStr(r) : `sqrt(${s})`;
}

export const BUILD_FNS = {
  // 同一点算不出直线 —— 必须抛，不能返回 'AA' 这种退化名字。
  //   前向链枚举前提组合时，会把「点 P 在 α 内」「点 Q 在 α 内」这两条前提
  //   绑到同一个点上（P = Q = A），因为义原里没有「P ≠ Q」这种前提可写。
  //   于是 line_of(A, A) 算出 'AA'，一条根本不存在的线，被当成真直线
  //   塞进 in()、perp_ll()、para_ll()，再往下污染成百上千条错结论。
  //   返回 null 也不够 —— prove.js 拦 null，但 refute.js 只在抛异常时才跳过，
  //   会把 null 当成算出来的值继续用。抛异常是两条路都能拦住的唯一写法。
  line_of: (a, b) => {
    if (a === b) throw new Error(`line_of 需要两个不同的点，给的是同一个点 ${a}`);
    return normLine(a, b);
  },
  // 同理：两条线是同一条，或没有公共端点，就算不出第三个点。
  other_ends: (ab, ac) => {
    const r = otherEnds(ab, ac);
    if (r == null) throw new Error(`other_ends 算不出端点（${ab} / ${ac}）`);
    return r;
  },

  // ── 角相关的构造 ──
  // 角用三个点表示 ang_right(P, Q, R)，Q 是顶点。
  //   为什么不写成 ang_eq(ang(P,Q,R), ang(A,B,C)) 这种嵌套：parse 的正则
  //   是 /^([a-z_]+)\(([^)]*)\)$/，遇到内层右括号就断，嵌套表达式一律解析失败。
  //   所以角必须拍平成「顶点 + 两边」的一串点，不能把角当参数塞进另一个角里。
  //
  //   一条线加公共点，反推另一端：other_end(AB, A) = B
  //   两条线求公共点：shared_point(AB, AC) = A
  //   这两个是「从线关系回到角」的桥 —— 垂直说的是两条线，
  //   直角说的是一个角，中间要有人把线的端点翻译成角的三点。
  other_end: (line, p) => {
    // 必须用 POINT_RE 拆，不能用 [...line]。
    //   顶点名有 A1、B1、C1、D1 这种两个字符的，按字符拆会把 'AA1' 拆成
    //   ['A','A','1']，于是 other_end(AA1, A) 返回 'A' —— 一个点，不是一条线的端点，
    //   角就退化成 ang_right(B, A, A) 这种不存在的角，或者干脆算不出来被丢掉。
    //   实测：不修这个，72 对「垂直且相交」的线只推出 4 条角。
    const ps = String(line || '').match(POINT_RE) || [];
    if (ps.length !== 2) throw new Error(`other_end 需要一条两点线，给的是 ${line}`);
    const q = String(p || '');
    if (!ps.includes(q)) throw new Error(`${q} 不是 ${line} 的端点`);
    return ps.find(x => x !== q);
  },
  shared_point: (l1, l2) => {
    const a = String(l1 || '').match(POINT_RE) || [];
    const b = String(l2 || '').match(POINT_RE) || [];
    if (a.length !== 2 || b.length !== 2) throw new Error(`shared_point 需要两条两点线（${l1} / ${l2}）`);
    const common = a.filter(x => b.includes(x));
    if (common.length !== 1) throw new Error(`${l1} 和 ${l2} 没有唯一公共点`);
    return common[0];
  },

  // ── 度量：长度的平方 ──
  //   谓词写成 sq(P, Q, v) 表示「PQ 两点间距离的平方 = v」。
  //
  //   为什么用平方：因为几何本来就这么写。勾股定理是 a²+b²=c²，不是
  //   √a+√b=√c —— 平方形式是这条定理的原样，不是为迁就实现改的形状。
  //
  //   这里不再拿「避开无理数」当理由。曾经是这么想的：正方体里 sq 只有
  //   1/2/3 三个整数，看起来平方能保证全程整数，于是把平方当成了躲避
  //   浮点的工具。方向错了 —— 棱长一变成 1/2，sq 就是 1/4，照样是分数；
  //   而一旦把「用平方」和「不要无理数」绑在一起，遇到必须开方的地方
  //   就只能把数学表达扭过来。
  //
  //   正确的分工：推理层保持精确（整数、分数、根式都精确），数值化只在
  //   人问「多长」的时候做一次，算完就扔。这件事归度量层管（见 measure.js
  //   开头的三层数域），不该由谓词的形状来承担。
  add: (a, b) => {
    const x = Number(a), y = Number(b);
    if (Number.isFinite(x) && Number.isFinite(y)) return String(x + y);
    // 不是数字就是符号表达式（"a^2"、"1/2*a*√3"）。
    //   走注册表拿回多项式再相加，结果是新的规范字符串。
    //   查不到会抛 —— 不猜 "a^2" 是什么意思。
    return addSym(a, b);
  },

  // 长度的平方 —— 派生法则 rule_len_sq 用它把 len 变成 sq。
  //   事实层只记长度，勾股定理要平方，这一步就是那座桥。
  //   数值走根式域（"sqrt(2)" 平方回 "2"，一分不差），符号走多项式。
  square: (a) => {
    const x = Number(a);
    if (Number.isFinite(x)) return String(x * x);
    const A = parseR(String(a));
    if (A) {
      const S = rMul(A, A);
      return S ? rStr(S) : `(${a})^2`;
    }
    const v = getSym(String(a));
    return reg(PF.mul(v, v));
  },
};

/** 矩形面能直接给出什么 —— 只给「这个四边形是矩形」这一条概念事实。
 *
 *  以前这里直接吐出四条邻边垂直 + 两条对边平行，等于把「矩形」这个概念本身
 *  绕过去了：系统算得出「AB ⊥ BC」，却不知道自己算的是「矩形的邻边垂直」。
 *  课本上「矩形」是有定义的（有一个角是直角的平行四边形），
 *  义原库里现在有了 para_quad / rect_quad / square_quad 三层概念，
 *  该由法则去推，事实层只负责说「这四点按环序构成矩形」。
 *
 *  为什么给四个轮换：一条法则只出一个角，四个角要四组绑定。
 *  只给一个轮换的话，只能推出 AB ⊥ BC，BC ⊥ CD 就断了。
 */
function rectFacts(face) {
  const ps = facePoints(face);
  if (ps.length !== 4) return [];
  const out = [];
  for (let i = 0; i < 4; i++) {
    out.push(`rect_quad(${[0,1,2,3].map(k => ps[(i + k) % 4]).join(', ')})`);
  }
  return out;
}

/** 正方形比矩形多一条：对角线互相垂直。同样只给概念，性质由法则推。 */
function squareFacts(face) {
  const ps = facePoints(face);
  if (ps.length !== 4) return [];
  const out = [];
  for (let i = 0; i < 4; i++) {
    out.push(`square_quad(${[0,1,2,3].map(k => ps[(i + k) % 4]).join(', ')})`);
  }
  return out;
}

/**
 * 立体图形的已知条件 —— 只给两样东西：
 *   1. 结构：哪条线在哪个面里、哪两条线相交、哪条线不在哪个面里
 *   2. 面是什么形状（正方形 / 矩形）
 *
 * 侧棱垂直底面、相邻面垂直、上下底对应边平行，课本上都是判定定理推出来的，
 * 这里一条都不给。给了就等于把答案抄进题面 —— 推理层照着抄一遍，
 * 看起来「证出来了」，其实一步没走。
 *
 * 这样做的代价是搜索空间变大，但换来的是：证不出来时，缺的是真定理。
 */
/** 图形定义表 —— 加一个新图形只需要在这里加一条数据，不改任何代码。
 *
 *  四个字段：
 *    order  顶点顺序。决定线名规范化（normLine），必须稳定，不能随手改。
 *    points 顶点坐标。只用来判共面、算距离平方，单位无所谓，比例对就行。
 *    edges  棱。只有棱才直接给 sq 事实，对角线交给勾股定理推 ——
 *           全给了勾股就成摆设，结论早躺在事实里，proofMap 里永远看不到它怎么算出来的。
 *    faces  已知面。正方形还是矩形不写在这里，由 isSquareFace 量边长判断 ——
 *           长方体 2×1×1 有两个面恰好是正方形，按标签一刀切会把它们的对角线垂直漏掉。
 *
 *  对角截面（BB1D1D、ACC1A1）也算 faces：它们同样是「已知的平面」，
 *  只是不是图形的表面。以前单独列 SECTION 走另一条路，结果是 A1C1 ∥ AC 这条
 *  根本不存在，连带 A1C1 ⊥ 平面BB1D1D 证不出。合并后统一走 rectFacts，问题消失。
 */
export const SHAPES = {
  cube: {
    cn: '立方体',
    points: { A: [0,0,0], B: [1,0,0], C: [1,1,0], D: [0,1,0],
              A1: [0,0,1], B1: [1,0,1], C1: [1,1,1], D1: [0,1,1] },
    edges: [['A','B'], ['B','C'], ['C','D'], ['D','A'],
            ['A1','B1'], ['B1','C1'], ['C1','D1'], ['D1','A1'],
            ['A','A1'], ['B','B1'], ['C','C1'], ['D','D1']],
  },
  cuboid: {
    cn: '长方体',
    points: { A: [0,0,0], B: [2,0,0], C: [2,1,0], D: [0,1,0],
              A1: [0,0,1], B1: [2,0,1], C1: [2,1,1], D1: [0,1,1] },
    edges: [['A','B'], ['B','C'], ['C','D'], ['D','A'],
            ['A1','B1'], ['B1','C1'], ['C1','D1'], ['D1','A1'],
            ['A','A1'], ['B','B1'], ['C','C1'], ['D','D1']],
  },

  // 正四棱锥 —— 底面正方形，顶点 P 在底面中心正上方，高 2。
  //   底边 2，侧棱 √6（1²+1²+2²），侧棱 ≠ 底边，不是正四面体。
  //   加它不是凑数：它跟正方体有两个本质差异，以前两处都会静默出错 ——
  //     ① 顶点名不是 A/B/C/D/A1…，硬编码的顶点正则会漏掉 P（已修）
  //     ② 侧面是三角形（PAB 只有 3 点），面级函数必须能挡住非四边形（已有保护）
  //   能在这里加一条数据就跑通，才说明「图形外部化」真的外部化了。
  pyramid: {
    cn: '正四棱锥',
    points: { A: [0,0,0], B: [2,0,0], C: [2,2,0], D: [0,2,0], P: [1,1,2] },
    edges: [['A','B'], ['B','C'], ['C','D'], ['D','A'],
            ['P','A'], ['P','B'], ['P','C'], ['P','D']],
  },
};

/** 顶点坐标的旧入口 —— measure.js / oracle.js / selfcheck.mjs 都在用，保留。
 *
 *  用 Proxy 而不是 Object.fromEntries：后者在模块加载那一刻就把 SHAPES 拍平成
 *  一个静态对象，之后再加图形就看不见了。表现出来是 oracle 报「没有 xxx 的坐标表」——
 *  明明 SHAPES 里写了 points，校验器却说没有，最容易被误诊成「图形定义写错了」。
 *  Proxy 每次读都现查 SHAPES，加图形不用管这里。
 */
export const COORDS = new Proxy({}, {
  get: (_, k) => (typeof k === 'string' ? SHAPES[k]?.points : undefined),
  has: (_, k) => typeof k === 'string' && !!SHAPES[k],
  ownKeys: () => Object.keys(SHAPES),
  getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }),
});

/** 三个顶点确定的平面，扫一遍所有顶点看谁落在上面。
 *
 *  正方体只生成了 6 个面和 2 个对角截面，斜截面全缺 ——
 *  AB1C1D、A1BD、A1BC1 这些都不在库里。
 *  于是「AC1 ⊥ 平面 A1BD」这种课本经典题永远证不出：
 *  不是定理不够，是「AC1 在平面 AB1C1D 里」这条事实根本不存在。
 *
 *  做法：8 个顶点选 3 个，求法向，再扫所有顶点判共面。
 *  三点共线就跳过 —— 那确定不了平面。
 *  平面名优先沿用已有的面名（ABCD、ACC1A1 这些），
 *  对不上的斜截面按顶点顺序拼一个新名字。
 */
function sectionPlanes(C, faces) {
  if (!C) return [];
  const names = Object.keys(C).sort((a, b) => POINT_ORDER.indexOf(a) - POINT_ORDER.indexOf(b));

  // 已有面的顶点集合 → 原名。斜截面如果正好是某个已知面，就用原名，
  //   否则会出现 ABCD 和按顶点排序拼出来的 ABCD 两个名字指同一个面。
  const known = new Map();
  for (const f of faces) known.set([...facePoints(f)].sort().join('|'), f);

  // 向量运算统一走 solid_exact —— 整数和 a+b√n 两个数域跑同一套逻辑。
  //   以前每个函数各写一份浮点版，判零只能靠容差；现在坐标带根号也能精确判。

  const out = new Map();
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      for (let k = j + 1; k < names.length; k++) {
        const p = C[names[i]], q = C[names[j]], r = C[names[k]];
        const n = vcross(vsub(q, p), vsub(r, p));
        // 判零用整数，不用容差。
        //   原来是先求模长、再除以模长得到单位法向量 nn，然后比
        //   |dot(nn, C[x]) - d| < 1e-9 —— 那一步除法把整数变成了无理数，
        //   容差就是被这步除法逼出来的。
        //   「点在平面上」等价于 dot(n, C[x] - p) === 0，n 是叉积（整数），
        //   全程不做除法。三点共线同理：叉积为零向量就是共线。
        if (isZeroVec(n)) continue;   // 三点共线
        const on = names.filter(x => isZeroN(vdot(n, vsub(C[x], p))));
        if (on.length < 3) continue;
        // 名字必须按环序拼，不能按字母序。
        //   「矩形 A-B1-C1-D」按字母序会写成 ADB1C1，邻边变成 AD 和 DB1 ——
        //   那是对角线不是边。拿这个顺序去套 rectFacts，出来的「邻边垂直」是假的。
        //   环序靠极角排，起点取 on[0]，保证同一批点每次拼出同一个名字。
        const nm = known.get([...on].sort().join('|')) || ringOrder(on, C).join('');
        if (!out.has(nm)) out.set(nm, { name: nm, pts: on });
      }
    }
  }
  return [...out.values()];
}

/**
 * 这个面是不是正方形 —— 量四条边，不看 kind。
 *
 * 长方体 2×1×1 里有两个面恰好是正方形（BCC1B1、ADD1A1），
 * 它们的对角线互相垂直，这是真命题，不该因为「这是个长方体」就丢掉。
 */
function isSquareFace(face, C) {
  if (!C) return false;
  const ps = facePoints(face);
  if (ps.length !== 4 || !ps.every(p => C[p])) return false;
  // 比长度平方，不比长度 —— 长度要开方，平方不用，整数域里就能判。
  const lenSq = (a, b) => {
    const dx = C[a][0]-C[b][0], dy = C[a][1]-C[b][1], dz = C[a][2]-C[b][2];
    return dx*dx + dy*dy + dz*dz;
  };
  const e = [lenSq(ps[0],ps[1]), lenSq(ps[1],ps[2]), lenSq(ps[2],ps[3]), lenSq(ps[3],ps[0])];
  return e.every(x => x === e[0]);
}

/**
 * 把共面的点按环序排好 —— 不是按字母序。
 *
 * 为什么非做不可：sectionPlanes 拼名字时用的是字母序，于是矩形 A-B1-C1-D
 * 被写成「ADB1C1」，邻边变成 AD 和 DB1 —— 那根本不是边，是对角线。
 * 拿这个顺序去套 rectFacts，得到的「邻边垂直」是错的。
 *
 * 环序靠极角：以质心为原点，在平面内取一组正交基，按 atan2 排序。
 */
function ringOrder(pts, C) {
  if (pts.length < 4) return pts;
  // 排序用近似，不是判定 —— atan2 只要顺序对，不需要精确。
  //   所以这里先把坐标转成浮点，后面还是原来那套浮点运算。
  const pf = p => C[p].map(toFloat);
  const sub = (p, q) => [p[0]-q[0], p[1]-q[1], p[2]-q[2]];
  const cross = (u, v) => [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]];
  const dot = (u, v) => u[0]*v[0] + u[1]*v[1] + u[2]*v[2];
  const unit = v => { const l = Math.hypot(...v); return l ? v.map(x => x / l) : null; };

  const c = pts.reduce((a, p) => { const q = pf(p); return [a[0]+q[0], a[1]+q[1], a[2]+q[2]]; }, [0,0,0])
               .map(x => x / pts.length);
  const n = unit(cross(sub(pf(pts[1]), pf(pts[0])), sub(pf(pts[2]), pf(pts[0]))));
  if (!n) return pts;
  const u = unit(sub(pf(pts[0]), c));
  if (!u) return pts;
  const v = cross(n, u);

  const ang = p => { const q = pf(p); return Math.atan2(dot(sub(q, c), v), dot(sub(q, c), u)); };
  return [...pts].sort((a, b) => ang(a) - ang(b));
}

/**
 * 四点共面的四边形，如果是平行四边形，给两条对边平行。
 *
 * 长方体里 AB1 ∥ DC1 就是靠这个：矩形 AB1C1D 的对边。
 * 正方体里这条走不到也不要紧 —— 它走的是「正方形对角线垂直」那条路，
 * 而那条路长方体没有，所以缺口只在长方体露出来（实测 cuboid 缺 6 条）。
 */
function quadParas(pts, C) {
  if (pts.length !== 4) return [];
  // 判据全部不归一化 —— 归一化要除法，除法出根号，根号才需要容差。
  //   平行 = 叉积为零向量；垂直 = 点积为零；等长 = 长度平方相等。
  //   三个判据都是齐次的，除不除模长不影响判零。
  //   向量运算走 solid_exact：整数和 a+b√n 两个数域跑同一套逻辑。

  const r = ringOrder(pts, C);
  if (r.length !== 4) return [];
  const e = [vsub(C[r[1]], C[r[0]]), vsub(C[r[2]], C[r[1]]), vsub(C[r[3]], C[r[2]]), vsub(C[r[0]], C[r[3]])];
  if (!sameDir(e[0], e[2]) || !sameDir(e[1], e[3])) return [];

  // 这里只判「是不是平行四边形」，矩形、菱形、正方形全交给义原。
  //
  //   以前这里往下判了两层：isRect = perp(e[0], e[1])，isSquare = isRect 且四边等长。
  //   问题不是写得对不对，是「判定」被劈成了两半：一半在 JS 里硬编码，
  //   一半在义原库里。加一种四边形（筝形、等腰梯形）得同时改两处，
  //   而且 JS 那半边在知识库里查不到 —— 看不出它凭什么成立。
  //
  //   现在事实层只给最低保证：para_quad —— 四点共面 + 两组对边平行。
  //   共面这件事必须由事实层给：谓词表里没有共面谓词，它只能从「对边平行」
  //   这条几何事实推出来，所以 para_quad 就是事实层的职责边界。
  //   从它往上全是义原：
  //     para_quad + 直角        → rect_quad    solid_rect_judge_para_right_ang
  //     para_quad + 对角线相等  → rect_quad    solid_rect_judge_para_diag_eq
  //     para_quad + 邻边相等    → rhombus_quad solid_rhombus_judge_para_sides_eq
  //     rect_quad + 邻边相等    → square_quad  solid_square_judge_rect_adjacent_sides_eq
  //
  //   实测：三个图形全部走推理后 oracle 错 0、缺口回到基线，闭包条数不变
  //   （cube 1694、cuboid 1518、pyramid 200）—— 判定链补全之后，
  //   事实层那两层判定是纯冗余。
  const pred = 'para_quad';

  // 邻边垂直 —— 这是几何量，不是判定。
  //
  //   和上面 para_ll 同一条原则：事实层只给「量出来的东西」，不给「所以它是矩形」。
  //   以前这里直接判 isRect 给 rect_quad，等于把「矩形」这个结论写在事实里，
  //   义原库那边就永远没有机会参与 —— 加一种四边形要改两处代码。
  //
  //   给 perp_ll 之后链条是这样的：
  //     perp_ll(AB, BC) + meet(AB, BC) → ang_right(A, B, C)   垂直即直角
  //     para_quad + ang_right           → rect_quad           有一个角是直角的平行四边形
  //     rect_quad + 邻边相等            → square_quad         有一组邻边相等的矩形
  //   三步全在义原库里，每一步都能查到凭什么成立。
  // 只存一条 —— 环序不再由这里枚举。
  //
  // 以前是 rots = isRect ? 4 : 2，理由是「矩形要四个轮换才能出四个角，
  // 平行四边形两组对边就够」。但那是上游替下游猜需求：加一种四边形
  // （菱形、筝形、等腰梯形）就要回来改一次，猜少了还是静默少推。
  // 现在环序由 refute.js 的 rotations 在匹配时展开，谁要几个入口自己转。
  const out = [`${pred}(${r.join(', ')})`];

  if (perp(e[0], e[1])) {
    out.push(`perp_ll(${normLine(r[0], r[1])}, ${normLine(r[1], r[2])})`);
  }

  // 对边平行 —— 直接给事实，不走 para_quad 推。
  //
  // 为什么：零前提法则只能写一条结论。cube_edges_parallel 的 form 写着
  //   「AB ∥ DC ∥ A1B1 ∥ D1C1；AD ∥ BC ∥ ……」共 12 对，concludes 却只能是
  //   para_ll(AB, DC)。于是「AA1 ∥ BB1」这条正方体最基础的性质，得绕
  //   正方形 → 矩形 → 平行四边形 → 对边平行 四步才拿得到 —— 而它本来是
  //   四边形定义里就有的东西，根本不该「证」。
  //
  // 这里和 sq 的处理是同一个原则：事实层只给「定义本身」，斜边、对角线
  //   这些要算的才留给推理。对边平行属于定义，所以给。
  //
  // 上面已经验过 sameDir(e[0], e[2]) 和 sameDir(e[1], e[3])，这两对必然平行，
  //   不需要再判一次。
  out.push(`para_ll(${normLine(r[0], r[1])}, ${normLine(r[2], r[3])})`);
  out.push(`para_ll(${normLine(r[1], r[2])}, ${normLine(r[3], r[0])})`);
  return out;
}

/**
 * 从坐标生成结构事实 —— 跟「这是哪个图形」无关的那一层。
 *
 * 抽出来是因为正方体、长方体、棱锥要的是同一批东西（平面、线面关系、交线、
 * 四边形性质），差别只有两点：给不给棱长、坐标从哪来。
 * 以前 solidFacts 和 pyramidFacts 各写一遍，自动发现平面之后两套必然分叉 ——
 * 改了一套忘了另一套，闭包里就有一批面只有名字、没有内容。
 *
 * @param C          顶点坐标表 { 点名: [x,y,z] }，键顺序决定线名规范化
 * @param opts.edges 棱 —— 只用来生成 sq
 * @param opts.withLen 是否生成长度事实。棱锥默认关掉：
 *   三棱锥底面是「任意三角形」，棱长是题目给的条件、不是图形定义给的，
 *   凭空填一组坐标再生成 sq，等于替题目宣布「这个三棱锥棱长是这些」。
 * @param opts.knownFaces 已知面的名字。自动枚举出来的名字按 POINT_ORDER 拼，
 *   侧面会变成 BCP —— 课本写的是「平面 PBC」，题目给的中点连线也在 PBC 上，
 *   名字对不上，闭包里就是两条不相干的事实。传进来让它沿用原名。
 */
function structureFacts(C, opts = {}) {
  const { edges = [], withLen = false, knownFaces = [] } = opts;
  // order 可以省 —— 不给就用 points 的键顺序（JS 对象键按插入顺序，天然稳定）。
  //   它决定线名规范化，不能随手改：A1 排在 B 之后，normLine('A1','B') 才是 'BA1'。
  setOrder(Object.keys(C));

  // ── 平面全部自动发现，数据里不写 faces ──
  //   枚举所有三点定平面、收集该平面上全部点。正方体跑出 20 个：
  //   6 个表面 + 6 个四点对角截面 + 8 个三角形斜截面（如 ACB1）。
  //   以前 faces 手写 8 个、剩下 12 个靠 sectionPlanes 补，两套来源混着 ——
  //   补出来的名字按字母序拼成 ABA1B1，手写的按环序是 ABB1A1，
  //   同一个面两个名字，闭包里对不上。现在只有一套，名字统一按环序。
  const sections = sectionPlanes(C, knownFaces);
  const FACES = sections.map(s => s.name);
  const planePts = new Map(sections.map(s => [s.name, new Set(s.pts)]));
  const facts = [];

  // 面级概念事实：四边形判正方形/矩形/平行四边形，三角形什么都不给。
  //   判形状按实际边长量，不看 kind 标签 —— 长方体 2×1×1 有两个面恰好是正方形，
  //   一刀切按 kind 走会漏掉它们的对角线垂直。实测按 kind 切，cuboid 闭包漏 33 条。
  for (const s of sections) facts.push(...quadParas(s.pts, C));

  const allLines = new Set();
  for (const s of sections) {
    const ps = s.pts;
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const l = normLine(ps[i], ps[j]);
        facts.push(`in(${l}, ${s.name})`);
        allLines.add(l);
      }
    }
    // 点在哪面内 —— 「线在面内」法则的前提。
    //   课本基本事实2：一条直线上的两个点在一个平面内 ⇒ 这条直线在此平面内。
    //   这里只给到「点」这一层，线在不在面内交给法则推。
    for (const p of ps) facts.push(`point_in(${p}, ${s.name})`);
  }

  // not_in —— 线面平行判定要用。两个端点都不在面里，才算这条线不在这个面内。
  //   这是充分条件（线整条在外面），且不用引入点坐标。
  //   以前这个循环写了两遍：一遍对斜截面、一遍对已知面，生成的都是同一批事实，
  //   靠最后的 new Set 去重。现在平面只有一个来源，一个循环就够。
  for (const s of sections) {
    const fp = planePts.get(s.name);
    for (const l of allLines) {
      const ps = l.match(POINT_RE) || [];
      if (ps.length === 2 && ps.every(x => !fp.has(x))) {
        facts.push(`not_in(${l}, ${s.name})`);
      }
    }
  }

  facts.push(...meetsOf([...allLines]));

  // 两个面的交线 —— 面面平行性质定理要用。
  //   两个平面只要共享两个点，交线就是这两点的连线（空间里两面相交必是一条直线）。
  for (let i = 0; i < FACES.length; i++) {
    for (let j = i + 1; j < FACES.length; j++) {
      const common = [...planePts.get(FACES[i])].filter(x => planePts.get(FACES[j]).has(x));
      if (common.length === 2) {
        facts.push(`meet_planes(${FACES[i]}, ${FACES[j]}, ${normLine(common[0], common[1])})`);
      }
    }
  }

  // 棱垂直平面 —— 正方体侧棱垂直底面这种，是图形定义给的，不是要证的定理。
  //
  //   为什么必须在这里给：零前提法则 cube_edge_perp_base 只能写一条结论
  //   （perp_lp(AA1, ABCD)），BB1 / CC1 / DD1 全得靠「一垂则全垂」绕，
  //   而它的前提是 para_ll(AA1, BB1) —— 链一长就断。
  //   和 para_ll、sq 同一个原则：定义给事实，要算的才留给推理。
  //
  //   判据是坐标，不是名字：棱方向若与平面内两条不共线方向都垂直，
  //   这条棱就垂直于这个面。正方体里竖直的四条棱对上下两个面各成立一次，
  //   所以每个面都能拿到自己的垂棱。
  if (edges.length) {
    const dirv = (u, v) => vsub(C[v], C[u]);
    for (const s of sections) {
      const ps = s.pts;
      if (ps.length < 3) continue;
      // 不归一化：垂直就是点积为零，除模长是多余的，除完反而要容差。
      const d1 = dirv(ps[0], ps[1]);
      if (isZeroVec(d1)) continue;
      // 再找一条与 d1 垂直的方向 —— 平面内的第二条基
      let d2 = null;
      for (let i = 2; i < ps.length; i++) {
        const t = dirv(ps[0], ps[i]);
        if (!isZeroVec(t) && isZeroN(vdot(d1, t))) { d2 = t; break; }
      }
      if (!d2) continue;
      for (const [u, v] of edges) {
        const e = dirv(u, v);
        if (!isZeroVec(e) && isZeroN(vdot(e, d1)) && isZeroN(vdot(e, d2))) {
          facts.push(`perp_lp(${normLine(u, v)}, ${s.name})`);
        }
      }
    }
  }

  // 棱长的平方 —— 只给 12 条棱，其余（面对角线、体对角线）交给勾股定理推。
  //   为什么不 28 个点对全给：全给了勾股定理就成了摆设，结论早就躺在事实里，
  //   闭包不会记第二次，proofMap 里永远看不到「它是怎么算出来的」——
  //   和 quadParas 当年那个毛病一模一样。
  //   只给棱 = 只给「定义本身」，斜边是推出来的。
  //
  //   双向都给（sq(A,B,1) 和 sq(B,A,1)）：勾股法则的前提里，端点顺序由
  //   ang_right 决定（ang_right(A,B,C) 的顶点是 B，要的是 sq(B,A,1) 和 sq(B,C,1)），
  //   不受控。也可以靠一条对称法则推，但那要多跑一轮闭包，不如事实层直接给。
  //   两条路都对，这里选便宜的。
  if (withLen) {
    for (const [u, v] of edges) {
      // 棱长走精确层，不走 Math.hypot ——
      //   后者对整数没问题，对带根号的坐标会算出小数（√3 → 1.732…），
      //   小数一进事实层，后面所有精确比对全部失效。
      const d = vlenSq(vsub(C[u], C[v]));
      // 事实层记长度，不记平方。开方在这里做一次，之后记忆里就是 √2 本身。
      //   为什么不在事实层存平方：平方是勾股定理的内部形态，不是「我知道的东西」。
      //   我知道的是「这条棱长 √2」，不是「这条棱长的平方是 2」—— 后者要算一次才知道。
      const t = lenStrOf(d);
      facts.push(`len(${u}, ${v}, ${t})`);
      facts.push(`len(${v}, ${u}, ${t})`);
    }
  }

  // 三角形 —— 三个顶点不共线。
  //   正方体/长方体只有 8 个顶点，任取 3 个都不共线：任意两点的中点坐标都是
  //   (0.5,0,0) 这种半格点，永远落不到第三个顶点上。所以 C(8,3) = 56 条全部成立。
  //
  //   为什么不从「三条线两两相交于三点」推：allBindsBuild 逐前提扫全部事实，
  //   第一轮就按 BUILD_CAP=48 截断，而 meet 有 168 条 —— 三个 meet 前提必然
  //   漏掉 120 条组合。事实层直接给 56 条，一次到位，不丢解，也不贵。
  //
  //   这条事实的意义：它是「角」的载体。没有三角形，「内角和 180°」无从谈起，
  //   ∠P、∠Q、∠R 也只是三条散落的线，说不出它们属于同一个图形。
  for (let i = 0; i < POINT_ORDER.length; i++) {
    for (let j = i + 1; j < POINT_ORDER.length; j++) {
      for (let k = j + 1; k < POINT_ORDER.length; k++) {
        facts.push(`tri(${POINT_ORDER[i]}, ${POINT_ORDER[j]}, ${POINT_ORDER[k]})`);
      }
    }
  }

  return [...new Set(facts)];
}

export function solidFacts(kind) {
  const SH = SHAPES[kind];
  if (!SH) throw new Error(`没有 ${kind} 的图形定义，SHAPES 里只有 ${Object.keys(SHAPES).join('、')}`);
  return structureFacts(SH.points, { edges: SH.edges, withLen: true });
}

export const CUBE = solidFacts('cube');

/**
 * 从自定义坐标生成事实 —— 给带根号的图形用。
 *
 * 为什么要有这个入口：SHAPES 里写死的是整数坐标（正方体 1×1×1、长方体 2×1×1）。
 *   题目给「底面是菱形，∠BAD = 60°」这种，坐标里带 √3，得由调用方传进来。
 *   坐标分量可以是整数，也可以是字符串（"√3"、"1/2√3"、"3/2"）——
 *   字符串走 field 的 a+b√n，判定精确，不需要容差。
 *   浮点会直接抛错：1.732 到底是不是 √3，只有调用方知道，这里不猜。
 */
export function factsFromCoords(C, opts = {}) {
  return structureFacts(C, opts);
}

/**
 * 符号坐标 —— 边长是符号，不是具体数。
 *
 * 和 SHAPES 的关系：同一批顶点、同一批棱，只是坐标从整数换成多项式。
 *   正方体 1×1×1 → a×a×a；长方体 2×1×1 → a×b×c。
 *   不合并成一份数据，因为数值版有它的用处（oracle 要用具体坐标算夹角），
 *   符号版是另一条通道，两边都保留。
 *
 * 为什么长方体用 a、b、c 而不是 a、b、h：课本写「长方体 ABCD-A1B1C1D1，
 *   AB = a，AD = b，AA1 = c」，三个符号。用 h 会和棱锥的高混。
 */
const symVars = kind => (kind === 'cube' ? ['a'] : ['a', 'b', 'c']);

function symShape(kind) {
  const SH = SHAPES[kind];
  if (!SH) throw new Error(`没有 ${kind} 的符号坐标定义，只支持 ${Object.keys(SHAPES).join('、')}`);
  const vars = symVars(kind);
  const V = name => PF.varPF(name, vars);
  const Z = () => PF.zero(vars);

  // 正方体：三个方向都是 a，只有 a 一个变量 —— 这时候不能去建 b、c，
  //   varPF 会抛「变量 b 不在 a 里」。长方体才需要 b、c。
  const ux = V('a');
  const uy = kind === 'cube' ? ux : V('b');
  const uz = kind === 'cube' ? ux : V('c');

  const points = {
    A: [Z(), Z(), Z()],
    B: [ux, Z(), Z()],
    C: [ux, uy, Z()],
    D: [Z(), uy, Z()],
    A1: [Z(), Z(), uz],
    B1: [ux, Z(), uz],
    C1: [ux, uy, uz],
    D1: [Z(), uy, uz],
  };
  // 长方体 2×1×1 的顶点顺序和正方体一致，但坐标里的 b 只出现在 y 向。
  return { points, edges: SH.edges, vars };
}

/**
 * 从符号坐标生成事实 —— 通解那一层。
 *
 * 和 solidFacts 的区别只有坐标：sq 的第三参从 1 变成 a^2，
 *   其余（平面发现、线面关系、四边形判定）走同一套 structureFacts。
 *   这正是「两个数域跑同一套逻辑」，不是另写一遍。
 */
export function symbolicFacts(kind) {
  const { points, edges } = symShape(kind);
  return structureFacts(points, { edges, withLen: true });
}

/** 长方体：六个面都是矩形，底面不是正方形，所以没有「对角线垂直」。 */
export const CUBOID = solidFacts('cuboid');

export function factsFromShape(shape) {
  if (shape === 'cube') return CUBE;
  if (shape === 'cuboid') return CUBOID;
  return [];
}

/**
 * 棱锥的已知条件 —— 只有结构，没有任何形状性质。
 *
 * 三棱锥底面是「任意三角形」，课本不会默认它正；四棱锥底面才通常是正方形 / 矩形，
 * 这时按正方形 / 矩形给。棱锥的侧棱垂直底面、侧面垂直底面，全部是题目给的条件，
 * 不是图形定义 —— 所以这里一条都不生成，等 parseGiven 从题面里抽。
 */
/** 棱锥有哪些面 —— 底面、侧面、以及对角截面。 */
export function pyramidFaces(sp) {
  const { apex, base } = sp;
  const n = base.length;
  const faces = [base.join('')];
  for (let i = 0; i < n; i++) faces.push(apex + base[i] + base[(i + 1) % n]);
  // 对角截面 —— 过底面一条对角线、过顶点。
  //   四棱锥的题极爱用「BD ⊥ 平面 PAC」这种，平面 PAC 不是侧面，
  //   不把它当平面列出来，`in(AC, PAC)` 就没有，线面垂直判定直接卡住。
  if (n === 4) faces.push(apex + base[0] + base[2], apex + base[1] + base[3]);
  return faces;
}

/**
 * 棱锥的坐标 —— 只为「判共面、判形状」服务，不是题目给的数据。
 *
 * 四棱锥底面按正方形给（课本里四棱锥题基本都写「底面 ABCD 是正方形」），
 * 三棱锥底面是任意三角形，给一组一般位置的点，不引入任何特殊性质。
 * 顶点取底面中心正上方，高度随意 —— 只要不特殊就行。
 */
function pyramidCoords(sp) {
  const { apex, base } = sp;
  const C = {};
  if (base.length === 4) {
    C[base[0]] = [0, 0, 0]; C[base[1]] = [2, 0, 0];
    C[base[2]] = [2, 2, 0]; C[base[3]] = [0, 2, 0];
    C[apex] = [1, 1, 2];
  } else {
    C[base[0]] = [0, 0, 0]; C[base[1]] = [3, 0, 0]; C[base[2]] = [0, 4, 0];
    C[apex] = [1, 1, 2];
  }
  return C;
}

/** 棱锥的棱 —— 底面各边 + 顶点到各底面顶点。 */
function pyramidEdges(sp) {
  const { apex, base } = sp;
  const n = base.length;
  const out = [];
  for (let i = 0; i < n; i++) out.push([base[i], base[(i + 1) % n]]);
  for (const b of base) out.push([apex, b]);
  return out;
}

/**
 * 棱锥的结构事实 —— 走跟正方体同一条路。
 *
 * 以前这里手写了一遍「按 pyramidFaces 列的面生成 in / not_in / meet」。
 * 面列表是人写的，四棱锥的对角截面 PAC、PBD 是特意补上去的 ——
 * 而自动发现本来就能枚举出它们，还多出侧面之间的三角形斜截面。
 * 两套并存时，手写那套的覆盖面永远比自动的小一截，闭包就少一批可推的结论。
 *
 * 底面「是正方形」也不再硬判（以前直接 squareFacts(base.join(''))），
 * 交给 quadParas 按坐标量 —— 跟长方体那两个恰好是正方形的面走同一条判据。
 */
/** 棱锥的结构事实。export 出来是给测试和 debug 用的 —— 出题时得能看见到底有哪些事实。 */
export function pyramidFacts(sp) {
  return structureFacts(pyramidCoords(sp), {
    edges: pyramidEdges(sp),
    withLen: false,
    // 底面、侧面、对角截面沿用 pyramidFaces 起的名字 ——
    //   「平面 PBC」是题目里的写法，自动枚举会拼成 BCP，闭包里对不上。
    knownFaces: pyramidFaces(sp),
  });
}

/**
 * 从题面抽「已知」—— 求证之前那半句话里的所有关系。
 *
 * 只认四种写法：X ⊥ 平面 Y、X ∥ 平面 Y、X ⊥ Y、X ∥ Y。
 * 这一层现在很薄：中点、比例、等长这些还读不出来。
 * 但棱锥的题基本都是「PA ⊥ 底面 + 底面某两条线垂直」这种，够用了。
 */
/**
 * 题面里的中点 —— `E、F 分别是 AB、AC 的中点` 或 `E 是 AB 的中点`。
 * 返回 [[点, 线段], ...]。
 */
export function parseMidpoints(text) {
  const raw = String(text);
  const cut = raw.search(/求证|证明|试证/);
  const t = (cut > 0 ? raw.slice(0, cut) : '').replace(/\s+/g, '');
  const out = [];
  let m;
  const re2 = /([A-Z])、([A-Z])分别是([A-Z]{2})、([A-Z]{2})的中点/g;
  while ((m = re2.exec(t))) {
    out.push([m[1], m[3]], [m[2], m[4]]);
  }
  const re1 = /([A-Z])是([A-Z]{2})的中点/g;
  while ((m = re1.exec(t))) out.push([m[1], m[2]]);
  const seen = new Set();
  return out.filter(([p, seg]) => {
    const k = p + '|' + seg;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * 中位线 —— 三角形两边中点连线平行于第三边。
 *
 * 这条定理在课本上是「三角形中位线定理」，初中就学过。放不进义原的原因很实际：
 * 义原的 concludes 只能引用变量，没法把「点 E」和「点 F」拼成线段名 EF。
 * 所以这里替它做拼接，把 `para_ll(EF, BC)` 直接生成出来。
 *
 * 顺带算出 EF 在哪些面里、不在哪些面里 —— 线面平行判定要 `not_in`，
 * 没有它，`EF ∥ 平面 PBC` 永远差一个前提。
 */
export function midlineFacts(mids, faces) {
  const facts = [];
  // 哪些事实是「代码里的定理」推出来的，而不是题面给的。
  //   这一层是 RSI 的入口：证成功之后，回头把这些捞出来问用户
  //   「这条定理要不要正式写进义原库」。不标记的话，中位线定理
  //   永远躺在 solid_prove.js 里，义原库永远不知道有这么一条。
  const derived = [];
  for (let i = 0; i < mids.length; i++) {
    for (let j = i + 1; j < mids.length; j++) {
      const [e, ab] = mids[i];
      const [f, ac] = mids[j];
      const pe = ab.match(POINT_RE) || [];
      const pf = ac.match(POINT_RE) || [];
      if (pe.length !== 2 || pf.length !== 2) continue;
      const common = pe.find(x => pf.includes(x));
      if (!common) continue;                      // 两条边不共顶点，不是同一个三角形
      const b = pe.find(x => x !== common);
      const c = pf.find(x => x !== common);
      const ef = normLine(e, f);

      // 只给「E 是 AB 的中点」和「AB、AC 共顶点」这两件结构事实。
      //   EF ∥ BC 不在这里生成 —— 那是三角形中位线定理的结论，
      //   该由义原 thm_midline 自己推。代码里生成等于替它把答案写了，
      //   下次换一道中位线的题，它还是不会。
      facts.push(`midpoint(${e}, ${ab})`, `midpoint(${f}, ${ac})`);
      facts.push(`share_vertex(${ab}, ${ac})`);
      derived.push({
        fact: `midpoint(${e}, ${ab})`, by: '题面中点',
        note: `${e} 是 ${ab} 的中点`, silent: true,
      });
      for (const fc of faces) {
        const fl = faceLines(fc);
        const eIn = fl.includes(normLine(pe[0], pe[1]));
        const fIn = fl.includes(normLine(pf[0], pf[1]));
        // 只给端点在哪面内 —— EF 在不在这个面内，由「线在面内」法则从两个端点推。
        //   两端都在 → 法则推出 in(EF, fc)
        //   两端都不在 → 给 not_in（否定事实推不出来，只能给）
        //   一在一不在 → 什么都不给，EF 只和这个面交于一点
        if (eIn) facts.push(`point_in(${e}, ${fc})`);
        if (fIn) facts.push(`point_in(${f}, ${fc})`);
        if (!eIn && !fIn) {
          facts.push(`not_in(${ef}, ${fc})`);
          derived.push({ fact: `not_in(${ef}, ${fc})`, by: '中位线所在平面', silent: true });
        }
      }
    }
  }
  return { facts, derived };
}

export function parseGiven(text) {
  const raw = String(text);
  const cut = raw.search(/求证|证明|试证/);
  const t = (cut > 0 ? raw.slice(0, cut) : '').replace(/\s+/g, '');
  if (!t) return [];

  const out = [];
  const re = /([A-Z][A-Z0-9]*)(⊥|∥)(平面)?([A-Z][A-Z0-9]*)/g;
  let m;
  while ((m = re.exec(t))) {
    const [, a, op, plane, b] = m;
    if (a === b) continue;
    const pred = op === '⊥' ? (plane ? 'perp_lp' : 'perp_ll')
                             : (plane ? 'para_lp' : 'para_ll');
    out.push(`${pred}(${a}, ${b})`);
  }
  return [...new Set(out)];
}

/**
 * 从题面认目标。
 *
 * 顺序要紧：先认「平面」，再认「线」—— 「平面 ABB1A1 ⊥ 平面 ABCD」
 * 如果先去匹配「X ⊥ Y」，X 会抓成「平面」两个字。
 */
export function parseGoal(text) {
  // 只取「求证」之后的那句。
  //   不能只把「求证」两个字删掉就从头找 —— 棱锥的题前半句全是已知条件，
  //   形如「PA ⊥ 平面 ABC，求证 BC ⊥ 平面 PAB」，删掉「求证」后第一个撞上的
  //   是 PA ⊥ 平面 ABC，目标就认成了已知条件本身。
  let t = String(text).replace(/\s+/g, '');
  const cut = t.match(/(?:求证|证明|试证|证出)[:：]?(.*)$/);
  if (cut) t = cut[1];
  const P = '([A-Z][A-Z0-9]*)';

  const tries = [
    [new RegExp(`平面${P}⊥平面${P}`), m => `perp_pp(${m[1]}, ${m[2]})`],
    [new RegExp(`平面${P}∥平面${P}`), m => `para_pp(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}⊥平面${P}`), m => `perp_lp(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}∥平面${P}`), m => `para_lp(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}⊥${P}`), m => `perp_ll(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}∥${P}`), m => `para_ll(${m[1]}, ${m[2]})`],
    // 文字写法：「AC 垂直于平面 BB1D1D」
    [new RegExp(`${P}垂直于平面${P}`), m => `perp_lp(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}平行于平面${P}`), m => `para_lp(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}垂直于${P}`), m => `perp_ll(${m[1]}, ${m[2]})`],
    [new RegExp(`${P}平行于${P}`), m => `para_ll(${m[1]}, ${m[2]})`],
  ];
  for (const [rx, build] of tries) {
    const m = rx.exec(t);
    if (m) return build(m);
  }
  return null;
}

export function detectShape(text) {
  const sp = parseShape(text);
  return sp ? sp.kind : null;
}

/**
 * 从题面读出图形结构 —— 是什么体、顶点怎么命名。
 *
 * 这一步必须做，因为课本上的题不只用 ABCD-A1B1C1D1 一种叫法：
 * 三棱锥常写 P-ABC，四棱锥常写 P-ABCD，顶点字母也常换。
 * 认不出结构，后面生成的「哪条线在哪个面里」全是错的。
 */
export function parseShape(text) {
  const t = String(text).replace(/\s+/g, '');
  let m = t.match(/(正方体|长方体)([A-Z][A-Z0-9]*)-([A-Z][A-Z0-9]*)/);
  if (m) {
    return { kind: m[1] === '正方体' ? 'cube' : 'cuboid',
             lower: m[2], upper: m[3] };
  }
  m = t.match(/(三棱锥|四面体)([A-Z])-([A-Z])([A-Z])([A-Z])/);
  if (m) return { kind: 'pyramid3', apex: m[2], base: [m[3], m[4], m[5]] };
  m = t.match(/(四棱锥)([A-Z])-([A-Z])([A-Z])([A-Z])([A-Z])/);
  if (m) return { kind: 'pyramid4', apex: m[2], base: [m[3], m[4], m[5], m[6]] };
  return null;
}

/**
 * 证一道立体几何题。
 *
 * @returns { ok, goal, steps, text } 或 { ok:false, reason }
 */
/**
 * 几何合理性判断：一条线整个躺在一个平面里，就不可能垂直于这个平面。
 *
 *   这条比任何定理都便宜，但能砍掉绝大部分无效展开 ——
 *   证 AC ⊥ 平面 BB1D1D 时，推理层会先去试 AC ⊥ 底面 ABCD，
 *   而 AC 本来就在底面里。没有这条，六面套六线的组合能把节点预算烧光。
 */
export function makeInvalid(facts) {
  const ptsIn = new Map();
  for (const f of facts) {
    const m = /^in\(([^,]+), ([^)]+)\)$/.exec(f);
    if (!m) continue;
    const [, l, face] = m;
    if (!ptsIn.has(face)) ptsIn.set(face, new Set());
    for (const pt of l.match(POINT_RE) || []) ptsIn.get(face).add(pt);
  }
  return goal => {
    const m = /^perp_lp\(([^,]+), ([^)]+)\)$/.exec(String(goal));
    if (!m) return false;
    const [, l, face] = m;
    const pts = l.match(POINT_RE) || [];
    const fp = ptsIn.get(face);
    if (!fp || pts.length !== 2) return false;
    return pts.every(x => fp.has(x));
  };
}

export function proveSolid(text, sememes, opts = {}) {
  const sp = parseShape(text);
  const shape = sp ? sp.kind : null;
  const goal = parseGoal(text);

  if (!goal) {
    return { ok: false, kind: 'no_goal',
             reason: '没认出要证什么 —— 需要「证 XX ⊥ 平面 YY」这种写法' };
  }
  if (!shape) {
    return { ok: false, kind: 'no_shape',
             reason: `目标是 ${goal}，但题面里没认出立体图形（正方体 / 长方体 / 三棱锥 / 四棱锥），没有已知事实可用` };
  }

  // 结构事实（哪条线在哪个面里、哪两条线相交）+ 题面给的已知条件
  const structural = (shape === 'pyramid3' || shape === 'pyramid4')
    ? pyramidFacts(sp)
    : factsFromShape(shape);
  const given = parseGiven(text);
  const mids = parseMidpoints(text);
  const faces = (shape === 'pyramid3' || shape === 'pyramid4') ? pyramidFaces(sp) : null;
  const mid = faces ? midlineFacts(mids, faces) : { facts: [], derived: [] };
  const derived = loadDerived(shape);
  const facts = [...new Set([...structural, ...given, ...mid.facts, ...derived])];
  // 只留这条图形里成立的规则 —— 「正方形对角线垂直」在长方体里是错的
  // plane_ 前缀是平面几何法则（全等/相似/角关系），反向链要用，正向闭包不用 ——
  //   反向链按目标绑定变量，不会爆炸；正向枚举 6 个自由点就是组合爆炸。
  //   所以只加进 laws（prove 用），不加进 refLaws（refute 正向推）。
  const laws = lawsFrom(sememes || {}, ['solid_', 'plane_'])
    .filter(l => !l.applies_to || l.applies_to === shape)
    // 零前提的法则 = 直接给结论。正方体那几条「侧棱垂直底面」「对边平行」「相邻面垂直」
    //   就是这么来的 —— 留着它们，推理层第一步就「证完了」，永远走不到判定定理。
    .filter(l => l.premises.length > 0)
    // 「点 A、B 都在 α 内 ⇒ AB ⊂ α」这条以前排除在这里 ——
    //   原因是前提写成 point_in(?a, ?alpha)、结论写成 in(?ab, ?alpha)，
    //   ?a 在前提里是点、结论里 ?ab 又是线，变量名打架，
    //   展开时拿线名当点名枚举全场，必然失败还极贵。
    //   现在前提用 ?p/?q（点）、结论用 ?ab（线），并靠 build 的 line_of 定线：
    //   名字不再打架，结论变量也有了来源，可以放回来了。
    ;
  const res = prove(goal, facts, laws, {
    invalid: makeInvalid(facts),
    buildFns: { line_of: normLine, other_ends: otherEnds },
    // 平面名规范化要用同一份点序，否则 prove 里排出来的面名
    //   和这里 normLine 排出来的线名各走各的。
    pointOrder: getOrder(),
    ...opts,
  });

  if (res.ok) {
    return { ...res, shape, goal, facts: facts.length,
             derived: mid.derived,
             text: renderProof(res) };
  }

  // 证不出，再试证伪 —— 反证用全部法则，包括上面被滤掉的零前提公理。
  //   「证不出」和「不成立」对用户是两件事：前者说明知识库有洞，后者说明题错了
  //   或者假设本身立不住。混成一句「证不出」等于把诊断信息扔了。
  const refLaws = lawsFrom(sememes || {}, ['solid_'])
    .filter(l => !l.applies_to || l.applies_to === shape)
    .filter(l => l.key !== 'rule_line_in_face|线在面内');
  const rf = refute(goal, facts, refLaws, {
    rounds: 3,
    buildFns: { line_of: normLine, other_ends: otherEnds },
  });

  if (rf.refuted) {
    return { ok: false, refuted: true, why: rf.why, round: rf.rounds,
             shape, goal, facts: facts.length, derived: mid.derived, steps: [],
             text: `${goal} 不成立。\n假设它成立，${rf.rounds === 0 ? '直接就和已知事实冲突' : `往前推 ${rf.rounds} 轮后撞上矛盾`}：${rf.why}。` };
  }

  return { ...res, shape, goal, facts: facts.length,
           derived: mid.derived,
           text: renderProof(res) };
}
