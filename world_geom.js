/**
 * 几何世界层 —— 在具体坐标上做测量。
 *
 * 这一层是什么
 * ────────────
 * 系统原来分三段：
 *   义原层   谓词、法则、闭包 —— 说「AB ⊥ AD」，不说「AB 多长」
 *   坐标层   建系 —— 把「正方形 ABCD 边长 2」翻成坐标
 *   题面层   认题、印答案
 *
 * 三段都在符号内部。判对错靠内部一致，同源失效。
 *
 * 这一段补的是**具体**：符号说「求二面角 A1-BD-C」，这一层把它变成一个
 * 真实的坐标计算 —— 算出 125.26°，然后这个数字要能被 OBJ、被 viewer、
 * 被一只眼睛重新量一遍。不是「再推一遍」，是「换一个东西量」。
 *
 * 为什么单独一个文件
 * ──────────────────
 * school_solid.js 开头写着「不算二面角、线面角那些要建系求法向量的题 ——
 * 那是空间向量的活，另一层」。这里就是那一层。
 *
 * 它只做一件事：**给定图形和查询，返回测量值。**
 *   不带题面解析（那是 school_* 的活）
 *   不带渲染（那是 export3d / viewer 的活）
 *   不带推理（那是 closure / prove 的活）
 *
 * 层与层的接口
 * ────────────
 *   build(kind, extra)      符号描述 → 具体实例（顶点坐标）
 *   measure(inst, query)    在实例上测量（长度、角度）
 *   （渲染在 export3d.js，实测对账在 verify 一节）
 *
 * 将来物理运动也装这一层：build 造初始状态，measure 算位移速度，
 *   接口形状不变 —— 变的只是「实例」里装什么。所以这里刻意不把
 *   「几何」写进接口名，只写在实现里。
 *
 * 数值边界
 * ────────
 * 坐标和点积走 solid_exact 的精确域（整数 / a+b√n），
 * 开方和反三角必然落到浮点 —— 反三角没有精确表示，这是数学事实，不是妥协。
 * 所以输出两个字段：
 *   exact  点积、长度平方的精确形式（"√3"、"3/2"），用来核对
 *   deg    角度（浮点），用来给人看
 * 谁要判定相等，用 exact；谁要比大小、看角度，用 deg。
 */

import { SHAPES, shapeWithPoints } from './solid_prove.js';
import { makeLawSet } from './sememe_law.js';
import { evalExprExact, fieldToR } from './sememe_calc.js';
import { rToNum } from './school_trig.js';
import { readFileSync } from 'fs';

/* ── 义原表 ──
 * 角度怎么算，定义在义原的 calc 里，不定义在这个文件。
 *
 * 为什么不从 school_solid 借它的 lawOf：那边 import 了本文件（measurePoints），
 * 反过来 import 会成环。两边各自惰性加载同一份 JSON —— 各持一份，
 * 内容一样，没有共享状态要同步。
 */
const LAW = makeLawSet(['solid_']);
let _semTried = false;
function ensureSem() {
  if (_semTried) return;
  _semTried = true;
  try {
    LAW.setSememes(JSON.parse(readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')));
  } catch { /* 读不到就留空，下面查不到会如实报缺 */ }
}
const lawOf = (id) => { ensureSem(); return LAW.lawOf(id); };
import {
  vsub, vdot, vcross, vlenSq, isZeroVec,
  subN, mulN, toFloat, strN, isZeroN,
} from './solid_exact.js';

/* ══════════ 一、名字 → 点 ══════════ */

/** 顶点名：单个大写字母，可带一位数字下标（A、B1、A1）。 */
const VERT_RE = /[A-Z][0-9]?/g;

/** "A1B" → ['A1','B']；"AC1" → ['A','C1']。线段名按单点粒度切。 */
export function parseVerts(s) {
  return String(s).match(VERT_RE) || [];
}

/* ══════════ 二、build：符号 → 实例 ══════════ */

/**
 * 浮点坐标 → 精确写法。
 *
 * 中点算出来是 0.5、0.25 这类二进制精确的小数，但 solid_exact 拒收浮点 ——
 * 它不替调用方猜「1.732 是不是 √3」。这里只做一件事：把**确定的**分数还原成
 * "1/2" 这种写法，不猜任何根号。0.1 这种二进制不精确的会一直乘到整数为止，
 * 真要出现那是调用方给了近似值，不是几何该有的输入。
 */
export function numToExact(x) {
  if (typeof x !== 'number' || Number.isInteger(x)) return x;
  // NaN / Infinity 是「上游某步算错了」的信号，必须当场报出来。
  //   静默转成 "NaN/1073741824" 的话，错误会拖到 field.parse 才炸，
  //   那时堆栈只剩一句「解析不了」，看不出是谁把坐标算成了 NaN。
  if (!Number.isFinite(x)) {
    throw new Error(`坐标 ${x} 不是有限数 —— 上游某步算错了（精确串坐标被当浮点做过加减乘除？）`);
  }
  let d = 1;
  while (d < 1e9 && !Number.isInteger(x * d)) d *= 2;
  return `${Math.round(x * d)}/${d}`;
}

/** 构造点可能带小数（中点），统一过一遍精确写法。 */
function normalizePoints(points) {
  const out = {};
  for (const [k, v] of Object.entries(points)) {
    out[k] = Array.isArray(v) ? v.map(numToExact) : v;
  }
  return out;
}

/**
 * 造一个具体实例。
 *
 * kind   SHAPES 里的键（cube / cuboid / pyramid …）
 * extra  构造点：{ E: 'BB1' } 表示 E 是 BB1 的中点，{ F: [x,y,z] } 直接给坐标。
 *
 * 返回的是**拷贝**：构造点属于这一道题，不该污染标准库。
 */
export function build(kind, extra = {}) {
  const sh = shapeWithPoints(kind, extra);
  if (!sh) throw new Error(`没有 ${kind} 这个图形`);
  return { kind, cn: sh.cn, points: normalizePoints(sh.points), edges: sh.edges };
}

/* ══════════ 三、平面法向量 ══════════ */

/**
 * 从一组点里取一个法向量。
 *
 * 按顺序找第一组不共线的三点 —— 不共线判定用叉积是否为零向量（精确判定，
 * 不是「接近零」）。正方体里 A1、B、D 三点张出的平面法向就是 (1,-1,1) 那一类。
 *
 * 用精确零判定而不是容差，是因为容差在这里最危险：面 A1BD 和对角面 ACC1A1
 * 在某些顶点顺序下叉积会算出极小的非零向量，容差会把它当零，静默选错平面。
 */
function planeNormal(P, verts) {
  if (!verts || verts.length < 3) return null;
  const p0 = P[verts[0]];
  if (!p0) return null;
  for (let i = 1; i < verts.length - 1; i++) {
    for (let j = i + 1; j < verts.length; j++) {
      const pi = P[verts[i]], pj = P[verts[j]];
      if (!pi || !pj) continue;
      const n = vcross(vsub(pi, p0), vsub(pj, p0));
      if (!isZeroVec(n)) return n;
    }
  }
  return null;
}

/* ══════════ 四、比值 → 角度 ══════════ */

/**
 * 把「点积 / (长度·长度)」收成一个角度。
 *
 * mode   'cos' 用 arccos（线线角、二面角、两平面角）
 *        'sin' 用 arcsin（线面角 —— 线与法向的余角才是线面角本身）
 * signed 是否保留符号。二面角保留（能出钝角），其余一律取绝对值
 *        （线线角、线面角、两平面角按教材约定都取锐角）。
 *
 * 输出里的 exact 是给人核对的：dot / nu / nv 各自是精确形式，
 * 拿笔算一遍能对上。deg 才是答案。
 */
/**
 * 约分：dot、nu、nv 同乘一个正数，比值不变。
 *
 * 为什么需要：二面角的投影两边都乘了 |e|²，边长 2 时分子分母一起放大 64 倍，
 *   算出来是 −128 / (√384·√128) —— 数值没错，但没人愿意拿笔核对这个。
 *   同除公因子后是 −1 / (√3·1)，一眼能看出是 −1/√3。
 *
 * 只在三者都是整数时动手：带根号的数求不了公因子，硬约会算错，
 *   不如老实显示原样 —— 显示得丑一点，好过显示得不对。
 */
function reduceExact(dot, nu, nv) {
  const iv = x => {
    const s = strN(x);
    return /^-?\d+$/.test(s) ? Number(s) : null;
  };
  const g = (a, b) => (b ? g(b, a % b) : a);
  // n = A²·M，M 平方自由。√n = A√M —— 拆开才知道两个根号能不能约。
  const sqf = n => {
    let A = 1, M = n;
    for (let i = 2; i * i <= M; i++) while (M % (i * i) === 0) { A *= i; M /= i * i; }
    return { A, M };
  };
  let dd = iv(dot), uu = iv(nu), vv = iv(nv);

  /* ── 根号约分 ──
   *
   * 6√3 / (√13·2√3) 和 3/√13 是同一个数，但前者要读者自己在脑子里约一遍。
   *   系统既然算得出 6√3 里有个 √3、分母里也有个 √3，就该约掉。
   *
   * 只在 dot 恰好是 k√d 时动手，而且要求 nu 或 nv 的平方自由部分**完全等于** d。
   *   两个根号相加的 dot（比如 1+√3）不碰 —— 那要解域扩张，容易算错；
   *   约不动就原样显示，丑一点好过错一点。 */
  if (dd === null && uu !== null && vv !== null) {
    const m = /^(-?\d+)√(\d+)$/.exec(strN(dot));
    if (m) {
      const k = Number(m[1]), d = Number(m[2]);
      const U = sqf(uu), V = sqf(vv);
      // 两边都是同一个 √d 时只能约一次 —— 约完 dot 已经是 k 了，再约就是除以 d。
      if (U.M === d) { dd = k; uu = U.A * U.A; }
      else if (V.M === d) { dd = k; vv = V.A * V.A; }
    }
  }
  if (dd === null || uu === null || vv === null) return { dot, nu, nv };

  const k = g(g(Math.abs(dd), Math.abs(uu)), Math.abs(vv));
  if (k > 1) { dd /= k; uu /= k; vv /= k; }
  // 平方长度里能开出来的整数，提到分母外面和分子约。
  //   |u|²=4 就是 |u|=2，写成 √4 等于把活留给读者。
  const sq = x => { const r = Math.round(Math.sqrt(x)); return r * r === x ? r : 1; };
  let a = sq(uu), b = sq(vv);
  // 开出来的整数分别和分子约 —— 4 / (7·2) 读起来费劲，2 / 7 一眼就是答案。
  if (dd !== 0 && (a > 1 || b > 1)) {
    const ga = g(Math.abs(dd), a); dd /= ga; a /= ga;
    const gb = g(Math.abs(dd), b); dd /= gb; b /= gb;
    // 约掉的是开出来的那个整数，nu 里开不出来的部分得留着 ——
    //   直接写 uu = a*a 会把 nu 从 3 抹成 1，1/√3 就印成了 1。
    uu = uu / (ga * ga); vv = vv / (gb * gb);
  }
  // √13·√13 就是 13 —— 两个一样的根号并排摆着，读者还得自己乘一遍。
  //   并成 nu·nv 一个完全平方，root 会直接开出整数。
  if (uu === vv && uu > 1) { vv = uu * uu; uu = 1; }
  return { dot: dd, nu: uu, nv: vv };
}

function ratio(dot, nu, nv, mode, signed, vecs) {
  const un = toFloat(nu), vn = toFloat(nv);
  if (!(un > 0 && vn > 0)) return null;

  /* 计算归义原。
   *
   * 这一段原来自己除：r = dot / sqrt(nu·nv)。dot、nu、nv 是从坐标手算出来的，
   *   公式写在代码里，义原表里那三条角度义原的 calc 却是空的 ——
   *   这就是「不是义原在算，是代码在算」。
   *
   * 现在：义原的 calc 是唯一的计算定义，这里只把两个向量喂进去。
   *   三条义原的分母都是 |u||v|，差别只在分子（sin 的绝对值、有向的不取绝对值），
   *   所以 mode + signed 就能定位到是哪一条 —— 不用再判一次几何。
   *
   * dot/nu/nv 保留下来只做两件事：判退化（模长为零）、填 exact 字段给人看分解。
   *   它们不再参与算 cos —— 一旦参与，就又变成两套。
   */
  const lawId = mode === 'sin' ? 'solid_line_plane'
              : signed ? 'solid_dihedral'
              : 'solid_skew';
  const L = lawOf(lawId);
  if (!L) {
    throw new Error(`义原库里缺 ${lawId} —— 角度算不出来。这不是几何退化，是定义缺失`);
  }
  if (!L.calc) {
    throw new Error(`义原 ${lawId} 没有 calc —— 它现在只是个名字，算不了`);
  }
  if (!vecs || !vecs.u || !vecs.v) {
    throw new Error(`${lawId} 的 calc 要向量分量，调用方没给`);
  }
  // env 的键按义原自己声明的 symbols 来 —— 三条义原的符号名不一样
  //   （二面角/异面角是 u1..u3、v1..v3，线面角是 l1..l3、n1..n3）。
  //   键序就是语义：前三个是第一个向量，后三个是第二个。写死 u/v 会静默错位。
  const keys = Object.keys(L.symbols || {});
  if (keys.length !== 6) {
    throw new Error(`义原 ${lawId} 的 symbols 应该是 6 个分量，实际 ${keys.length} 个`);
  }
  const env = {};
  for (let i = 0; i < 3; i++) {
    env[keys[i]] = fieldToR(vecs.u[i]);
    env[keys[i + 3]] = fieldToR(vecs.v[i]);
  }
  // 精确域上算。带根号的向量（√2 之类）也能一路精确。
  const rExact = rToNum(evalExprExact(L.calc, env));
  if (rExact == null) return null;

  const r = Math.max(-1, Math.min(1, rExact));
  const rad = mode === 'sin' ? Math.asin(Math.abs(r)) : Math.acos(r);
  return {
    cos: mode === 'cos' ? r : Math.sqrt(Math.max(0, 1 - r * r)),
    sin: mode === 'sin' ? Math.abs(r) : Math.sqrt(Math.max(0, 1 - r * r)),
    deg: rad * 180 / Math.PI,
    ratioName: mode,
    signed: !!signed,
    // 序列化必须走 strN，不能 String() —— 带根号的 dot（比如 4√3）约不了，
    //   reduceExact 会原样退回来，这时 String() 只会印出 [object Object]。
    //   正方体的点积全是整数，所以这个问题一直到三棱柱才露出来。
    exact: (() => { const r = reduceExact(dot, nu, nv); return { dot: strN(r.dot), nu: strN(r.nu), nv: strN(r.nv) }; })(),
  };
}

/* ══════════ 五、measure：在实例上测量 ══════════ */

/**
 * query 的几种形状：
 *   { kind:'dist',     points:['A','C1'] }
 *   { kind:'angle_ll', l1:'A1B', l2:'AB' }                 线线角
 *   { kind:'angle_lp', line:'AC1', plane:'ABCD' }          线面角（用 sin）
 *   { kind:'angle_pp', p1:'A1BD', p2:'ABCD' }              两平面所成角（取锐角）
 *   { kind:'angle_di', P:'A1', edge:['B','D'], Q:'C' }     二面角（有向，能出钝角）
 *
 * 返回 null 表示这个查询在几何上退化（点在棱上、平面三点共线等），
 *   不是「不会算」—— 调用方要能区分这两件事。
 */
/**
 * 直接在任意坐标表上测量 —— 不经过 SHAPES。
 *
 * 为什么要有这个入口：题面层（school_solid）自己解析边长、自己建系，
 *   它手里是一份现成的坐标表，不该为了量一个角再把图形名传回来。
 *   有这个名字，「层」的边界才立得住：调用方只递坐标和查询，不问形状叫什么。
 *
 * 浮点坐标在这里统一过一遍精确写法（整数原样，0.5 → "1/2"），
 *   之后全走 solid_exact —— 层内部不接受「接近零」，只接受零。
 */
export function measurePoints(points, q) {
  return measureOn(normalizePoints(points), q);
}

export function measure(inst, q) {
  return measureOn(inst.points, q);
}

function measureOn(P, q) {
  const k = q.kind;

  if (k === 'dist') {
    const [a, b] = q.points;
    if (!P[a] || !P[b]) return null;
    const d2 = vlenSq(vsub(P[b], P[a]));
    return {
      kind: k,
      len2: d2,
      len2S: strN(d2),
      len: Math.sqrt(Math.max(0, toFloat(d2))),
    };
  }

  if (k === 'angle_ll') {
    const [a1, a2] = parseVerts(q.l1);
    const [b1, b2] = parseVerts(q.l2);
    if (!P[a1] || !P[a2] || !P[b1] || !P[b2]) return null;
    const u = vsub(P[a2], P[a1]), v = vsub(P[b2], P[b1]);
    return { kind: k, ...ratio(vdot(u, v), vlenSq(u), vlenSq(v), 'cos', false, { u, v }) };
  }

  if (k === 'angle_lp') {
    const [a1, a2] = parseVerts(q.line);
    if (!P[a1] || !P[a2]) return null;
    const n = planeNormal(P, parseVerts(q.plane));
    if (!n) return null;
    const u = vsub(P[a2], P[a1]);
    // 线与平面法向夹角的余角，才是线面角 —— 所以 sin = |u·n| / (|u||n|)
    return { kind: k, ...ratio(vdot(u, n), vlenSq(u), vlenSq(n), 'sin', false, { u, v: n }) };
  }

  if (k === 'angle_pp') {
    const n1 = planeNormal(P, parseVerts(q.p1));
    const n2 = planeNormal(P, parseVerts(q.p2));
    if (!n1 || !n2) return null;
    // 两平面所成角按教材约定取锐角 —— 法向量夹角可能是钝的，套绝对值。
    return { kind: k, ...ratio(vdot(n1, n2), vlenSq(n1), vlenSq(n2), 'cos', false, { u: n1, v: n2 }) };
  }

  if (k === 'angle_di') {
    const [L1, L2] = q.edge || [];
    const p1 = P[L1], p2 = P[L2], pP = P[q.P], pQ = P[q.Q];
    if (!p1 || !p2 || !pP || !pQ) return null;
    const e = vsub(p2, p1);
    const ee = vlenSq(e);
    if (!(toFloat(ee) > 0)) return null;
    // 投影到「过 L1 且垂直于棱」的平面。公式 w − (w·e/|e|²)e 有除法，
    //   两边同乘 |e|² 把分母消掉 —— 最后算比值时分子分母各带一个 |e|²，约得干净。
    const proj = X => {
      const w = vsub(X, p1);
      const we = vdot(w, e);
      return [0, 1, 2].map(i => subN(mulN(ee, w[i]), mulN(we, e[i])));
    };
    const u = proj(pP), v = proj(pQ);
    if (isZeroVec(u) || isZeroVec(v)) return null;
    // 二面角有方向 —— 不取绝对值，钝角就报钝角。
    return { kind: k, ...ratio(vdot(u, v), vlenSq(u), vlenSq(v), 'cos', true, { u, v }) };
  }

  return null;
}

/* ══════════ 六、verify：实测 → 符号事实 ══════════ */

/**
 * 把测出来的角度翻回谓词。
 *
 * 这是闭环往回走的那一段：符号层说「A1B ⊥ AB」，这里量出来 90.00°，
 * 两个数字并排，对不上就是有一边错了 —— 而且知道错在哪一边。
 *
 * 判据用「精确相等」而不是容差：垂直就是点积精确为零。
 *   量出来的 deg 只用来印，不用来判。
 */
export function verify(inst) {
  const P = inst.points;
  const names = Object.keys(P);
  const facts = [];
  const seen = new Set();

  const add = (pred, a, b) => {
    const key = pred + '|' + [a, b].sort().join(',');
    if (seen.has(key)) return;
    seen.add(key);
    facts.push({ pred, a, b });
  };

  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const u = vsub(P[names[j]], P[names[i]]);
      if (isZeroVec(u)) continue;
      // 两个点连成的线段，和每一条其它线段比一次
      for (let p = 0; p < names.length; p++) {
        for (let q = p + 1; q < names.length; q++) {
          if (p === i && q === j) continue;
          const v = vsub(P[names[q]], P[names[p]]);
          if (isZeroVec(v)) continue;
          if (isZeroVec(vcross(u, v))) {
            // 平行：同向或反向，都算平行
            add('para_ll', names[i] + names[j], names[p] + names[q]);
          } else if (isZeroN(vdot(u, v))) {
            add('perp_ll', names[i] + names[j], names[p] + names[q]);
          }
        }
      }
    }
  }
  return facts;
}

/* ══════════ 七、便捷入口：从图形名直接量 ══════════ */

/**
 * 一步到位：给图形名和查询，直接出数。
 * 写测试、接 viewer、跑对账都用这个，省得每次 build 一次。
 */
export function measureShape(kind, q, extra = {}) {
  const inst = build(kind, extra);
  const r = measure(inst, q);
  return r ? { ...r, shape: kind } : null;
}

export const CAPABILITY = {
  build: '符号描述 → 顶点坐标（复用 SHAPES + shapeWithPoints）',
  measure: ['dist', 'angle_ll', 'angle_lp', 'angle_pp', 'angle_di'],
  verify: '实测垂直/平行 → 谓词事实',
};
