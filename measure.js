// 度量层 —— 把闭包里的 sq 事实翻译成边长、角度、三角比。
//
// 分三层，每层的数域不同：
//   ① 有理数域（推理层）：sq(P,Q) 是距离的平方，可以是整数也可以是分数
//      （棱长 1/2 时体对角线平方就是 3/4）。闭包是字符串集合、unify 是
//      精确匹配，所以这里绝不能出现浮点 —— 但「不能有浮点」不等于
//      「只能是整数」，分数照样是精确的。
//   ② 根式域（本文件主体）：边长 √2、√3，三角比 √2/2、√6/4。
//      这些是符号不是数值 —— √2 乘 √2 就是 2，不需要先变成 1.4142135623730951。
//   ③ 数值域（只在必须时）：反三角算度数。arccos 没有根式表示，这一步躲不掉，
//      但只在「人问多少度」的时候算一次，算完就扔，不回流到推理层。
//
// 为什么根式必须是一等公民，不能走「浮点 + 查表恢复」：
//   Math.sqrt(2) 是 1.4142135623730951，再靠 exactStr 查表恢复成 sqrt(2) ——
//   这是先破坏再重建。查表只认那几张特殊值表，碰不上就退化成小数，
//   而且两次运算各算一遍浮点，最后一位可能不同，字符串一比就是「不相等」。
//   考试卷面上写的是 √2，不是 1.414 —— 运算过程里根本没有小数这回事。
//
// 余弦定理在根式域上是纯整数运算：
//   cos∠Q = (QP² + QR² - PR²) / (2·QP·QR) = (a + b - c) / (2√(ab))
//   sin∠Q = √(4ab - (a+b-c)²) / (2√(ab))        分子 4ab-(a+b-c)² 是整数
//   tan∠Q = √(4ab - (a+b-c)²) / (a+b-c)         2√(ab) 约掉了
//   a、b、c 都是 sq 给的整数，乘加之后才开方，开完就进根式结构。

import {
  R, rAdd, rSub, rMul, rDiv, rNeg, rStr, simpK, parseR, lawOf, setSememes,
  rat, ratAdd, ratSub, ratMul, ratEq, ratToNum, ratStr, parseRat, sqrtRat, rToNum,
} from './school_trig.js';
import { calcLaw } from './sememe_calc.js';

export { rat, ratAdd, ratSub, ratMul, ratEq, ratToNum, ratStr, parseRat, sqrtRat, rToNum };

/**
 * 义原注入。三角比现在从 law_of_cosines / trig_same_angle 的 calc 读公式，
 *   没注入就等于公式表是空的 —— 所以这里必须转发出去，让调用方一条命令搞定。
 *
 * 为什么 measure.js 要暴露这个而不是让调用方自己去 school_trig 拿：
 *   调用方只 import 了 measure.js，它不该知道公式放在哪个文件里。
 *   注入点越少，漏注入的机会越少。
 */
export { setSememes };

// ───────────────────────────── 有理数 ─────────────────────────────
//
// 为什么需要这一层：sq 是「距离的平方」，它不一定是整数。
//   正方体棱长 1 时体对角线平方是 3，整数；棱长 1/2 时就是 3/4，分数。
//   原来 measureIndex 用 Number(g[3]) 硬转 —— Number("3/4") 是 NaN，
//   整条链当场坏掉，而它坏得很安静：查不到就当「缺数据」，没人会想到
//   是解析失败。
//
// 定义已经搬去 school_trig.js —— 根式对象的系数和分母都是有理数，
//   √(a/b) 要算，它属于根式域而不是几何。度量层只是第一个用户，
//   不该独占它。这里转发，调用方不用改。

// ───────────────────────────── 根式基础 ─────────────────────────────

/** √k 的根式对象（已化简）。k 必须是非负整数。 */
export function sqrtR(k) {
  const n = Math.round(k);
  if (n < 0) return null;
  if (n === 0) return R([{ coef: 0, k: 1 }]);
  const s = simpK(n);
  return R([{ coef: s.out, k: s.k }]);
}

/** 根式对象 → 精确串。 */
export function rToStr(A) {
  if (!A) return null;
  return rStr(A);
}

// rToNum 也搬去 school_trig.js —— 「根式 → 浮点」属于根式域的能力，
//   不是几何的东西。这里转发。

/** 根式对象平方回有理数。平方后不是有理数（比如 1+√2）返回 null。 */
export function squareR(A) {
  if (!A) return null;
  const S = rMul(A, A);
  if (!S || S.terms.length !== 1) return null;
  const t = S.terms[0];
  if (t.k !== 1) return null;   // 平方后还带根号，不是有理数
  return rat(t.coef, S.den);
}

// ───────────────────────────── sq 索引 ─────────────────────────────

/**
 * 从闭包建 sq 索引。键是「点-点」，值是距离的平方（有理数 { num, den }）。
 *
 * 两种写法都收，因为它们说的是同一件事的两个面：
 *   sq(P, Q, 2)        —— 距离的平方是 2，内部计算用这个（勾股定理是平方关系）
 *   len(P, Q, sqrt(2)) —— 距离是 √2，卷面上就是这么写的
 *
 * 为什么两种都要：把「√2」写成「平方是 2」是为了避开根式，而根式本来就该
 *   保留 —— 但勾股定理 a²+b²=c² 确实只在平方层面是加法。所以分工是：
 *   事实层写长度（根式原样），计算层用平方。这里负责把前者转成后者。
 *
 * 同一个点对两种写法同时出现且值不一致时报错 —— 那是数据错了，不是取一个就行。
 */
export function measureIndex(cl) {
  const m = new Map();
  const put = (P, Q, v, f) => {
    const key = `${P}-${Q}`;
    const old = m.get(key);
    if (old && !ratEq(old, v)) {
      throw new Error(`「${P}-${Q}」的距离平方有两个不同的值：${ratStr(old)} 和 ${ratStr(v)}（${f}）`);
    }
    m.set(key, v);
  };
  for (const f of cl.facts) {
    if (f.startsWith('len(')) {
      // 以 len( 开头却匹配不上，说明写法不在支持的形状里 —— 静默跳过比报错危险。
      const g = /^len\(\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*(.+?)\s*\)$/.exec(f);
      if (!g) throw new Error(`len 事实格式不认识：「${f}」—— 形如 len(A, B, sqrt(2))`);
      const A = parseR(g[3]);
      if (!A) throw new Error(`len 的值解析不了：「${g[3]}」（${f}）—— 只认整数、分数和根式`);
      const sqv = squareR(A);
      if (!sqv) throw new Error(`len 的值平方后不是有理数：「${g[3]}」（${f}）—— 内部计算需要平方是有理数`);
      put(g[1], g[2], sqv, f);
      continue;
    }
    if (!f.startsWith('sq(')) continue;
    // 以 sq( 开头却匹配不上，说明这一条的写法不在支持的形状里 ——
    //   静默跳过比报错危险：它看起来像 sq 事实，其实被无声丢了。
    //   典型例子 sq(A, B, sqrt(2))：值里带括号，正则的 [^)]+ 吃不下。
    const g = /^sq\(\s*([^,]+?)\s*,\s*([^,]+?)\s*,\s*([^)]+?)\s*\)$/.exec(f);
    if (!g) throw new Error(`sq 事实格式不认识：「${f}」—— 形如 sq(A, B, 3) 或 sq(A, B, 3/4)`);
    const v = parseRat(g[3]);
    // 解析不了就跳过，但不再静默 —— 原来 Number("3/4") 得 NaN 会一路
    //   传下去，最后表现成「这个三角形的数据缺了」，很难倒推回来。
    if (!v) throw new Error(`sq 的值解析不了：「${g[3]}」（${f}）—— 只认整数和 a/b 形式`);
    put(g[1], g[2], v, f);
  }
  return m;
}

/** 两点距离的平方。查不到返回 null。 */
export function sqOf(idx, P, Q) {
  const v = idx.get(`${P}-${Q}`);
  return v === undefined ? null : v;
}

// ───────────────────────────── 边长 ─────────────────────────────

/** 两点距离，根式对象。距离平方是分数时也能开：√(3/4) = √3/2。 */
export function lenR(idx, P, Q) {
  const v = sqOf(idx, P, Q);
  return v === null ? null : sqrtRat(v);
}

/** 两点距离，精确串（√2、√3、1）。 */
export function sideLenExact(idx, P, Q) {
  return rToStr(lenR(idx, P, Q));
}

/** 两点距离，浮点。只在需要排序或比较时用。 */
export function sideLen(idx, P, Q) {
  const v = sqOf(idx, P, Q);
  return v === null ? null : Math.sqrt(ratToNum(v));
}

// ───────────────────────────── 三角比（根式域） ─────────────────────────────

// 三个函数共用的前置：取 a=QP²、b=QR²、c=PR²，以及三角形判据 h=4ab-(a+b-c)²。
//   h 就是三角形不等式 —— h>0 正常、h=0 三点共线退化、h<0 不可能（若 a/b/c 来自真实点）。
//   h 是整数，判据是精确的，不需要容差。
function sidesOf(idx, P, Q, Rr) {
  const a = sqOf(idx, Q, P);
  const b = sqOf(idx, Q, Rr);
  const c = sqOf(idx, P, Rr);
  if (a === null || b === null || c === null) return null;
  if (a.num === 0 || b.num === 0) return null;   // Q 和 P 或 Q 和 R 重合，不成角
  // h 和 k 都在有理数上算 —— 判据仍然是精确的，只是不再假设 a/b/c 是整数。
  //   h > 0 正常、h = 0 三点共线退化、h < 0 不可能。分母约掉不影响符号。
  const ab = ratMul(a, b);
  const k = ratSub(ratAdd(a, b), c);
  const h = ratSub(ratMul(rat(4), ab), ratMul(k, k));
  return { a, b, c, h, k };
}

/**
 * cos∠PQR（Q 是顶点），根式对象。
 *
 * 公式从义原库的 law_of_cosines 读，不在这里手写 —— 余弦定理是「已知三边求角」
 *   的唯一公式，它属于义原层。写在这里就等于开了第二个计算层：公式改了要改两处，
 *   义原库说一套、代码做一套，而且没人会发现。
 *
 * 传进去的 sq_a/sq_b 是夹角的两个邻边平方，sq_c 是对边平方。这里只负责把
 *   索引里的数取出来、摆到法则的符号位置上，不负责算。
 */
export function cosR(idx, P, Q, Rr) {
  const s = sidesOf(idx, P, Q, Rr);
  if (!s) return null;
  const law = lawOf('trig_law_cosines');
  if (!law || !law.calc) {
    throw new Error('义原库没有 law_of_cosines 的 calc —— 余弦定理没接上计算层，'
      + '调用方要先 setSememes（见 school.js 的 setSchoolSememes）');
  }
  return calcLaw(law, { sq_a: ratStr(s.a), sq_b: ratStr(s.b), sq_c: ratStr(s.c) }, { exact: true });
}

/**
 * sin∠PQR，根式对象。
 *
 * 走的是恒等式 sin²+cos²=1（义原 trig_same_angle），不是另写一遍海伦公式。
 *   原来这里用 √(4ab-(a+b-c)²)/(2√(ab)) —— 数值上等价，但那是余弦定理的变形，
 *   义原库里没有这一条，等于公式在代码里又存了一份。
 *
 * 为什么不直接用 h 判共线：h=0 时 cos=±1，1-cos²=0，开方就是 0，同一条路能走通。
 *   少一个分支，少一处可能对不上的地方。
 */
export function sinR(idx, P, Q, Rr) {
  const c = cosR(idx, P, Q, Rr);
  if (!c) return null;
  const law = lawOf('trig_same_angle');
  if (!law || !law.calc) {
    throw new Error('义原库没有 trig_pythagorean 的 calc —— sin²+cos²=1 没接上计算层');
  }
  const cos2 = rMul(c, c);
  const out = calcLaw(law, { cos2: rStr(cos2) }, { exact: true });
  return out.sin;
}

/**
 * tan∠PQR，根式对象。就是 sin/cos，不需要义原 —— 它是定义，不是定理。
 *   cos = 0 就是 90°，tan 不存在，rDiv 会返回 null。
 */
export function tanR(idx, P, Q, Rr) {
  const c = cosR(idx, P, Q, Rr);
  if (!c) return null;
  const s = sinR(idx, P, Q, Rr);
  if (!s) return null;
  return rDiv(s, c);
}

/** 三角比的精确串。fn 是 'sin' | 'cos' | 'tan'。 */
export function trigExactOf(idx, P, Q, Rr, fn = 'sin') {
  const A = fn === 'sin' ? sinR(idx, P, Q, Rr)
          : fn === 'cos' ? cosR(idx, P, Q, Rr)
          : fn === 'tan' ? tanR(idx, P, Q, Rr)
          : null;
  if (A) return rStr(A);
  // 走到这里只有三种情况，必须分开说 —— 混成一个 null 会让人以为「没数据」。
  if (sidesOf(idx, P, Q, Rr) === null) return null;   // 缺 sq
  if (fn === 'tan') return '不存在';                   // 90°
  return null;                                          // fn 拼错
}

/** 三角比的浮点值。 */
export function trigOf(idx, P, Q, Rr, fn = 'sin') {
  const A = fn === 'sin' ? sinR(idx, P, Q, Rr)
          : fn === 'cos' ? cosR(idx, P, Q, Rr)
          : fn === 'tan' ? tanR(idx, P, Q, Rr)
          : null;
  return A ? rToNum(A) : null;
}

// ───────────────────────────── 角度 ─────────────────────────────

// 特殊角的 cos 精确串。用字符串比对识别角度，零容差 ——
//   这是根式域直接带来的好处：不需要 EPS，不会因为 1e-15 的误差把 45° 判成非特殊角。
const SPECIAL_COS = [
  ['1', 0], ['sqrt(3)/2', 30], ['sqrt(2)/2', 45], ['1/2', 60], ['0', 90],
  ['-1/2', 120], ['-sqrt(2)/2', 135], ['-sqrt(3)/2', 150], ['-1', 180],
];

/**
 * ∠PQR 的度数。Q 是顶点。
 *   这是唯一必须进浮点的地方 —— arccos 没有根式表示。
 *   查不到 sq 返回 null（不是 0，也不是 NaN）：「不知道」和「是 0 度」是两回事。
 */
export function angleDeg(idx, P, Q, Rr) {
  const A = cosR(idx, P, Q, Rr);
  if (!A) return null;
  const v = rToNum(A);
  if (v === null) return null;
  const clamped = Math.max(-1, Math.min(1, v));
  return Math.acos(clamped) * 180 / Math.PI;
}

/**
 * ∠PQR 的度数，精确串。
 *   特殊角靠 cos 的根式串直接认（零容差），其余才落浮点并标「近似」。
 */
export function angleExact(idx, P, Q, Rr) {
  const A = cosR(idx, P, Q, Rr);
  if (!A) return null;
  const s = rStr(A);
  for (const [cs, deg] of SPECIAL_COS) {
    if (cs === s) return `${deg}°`;
  }
  const d = angleDeg(idx, P, Q, Rr);
  return d === null ? null : `${d.toFixed(2)}°（近似）`;
}

/**
 * 两个角相等吗 —— 精确判断，零容差。
 *   cos 相等就是角相等（0°~180° 上 cos 单调）。
 *   这是根式域最直接的收益：∠BAC 和 ∠B1A1C1 都是 sqrt(2)/2，字符串一比就是真，
 *   不需要「差小于 1e-9」这种考试里根本不存在的说法。
 */
export function angEq(idx, P, Q, Rr, X, Y, Z) {
  const A = cosR(idx, P, Q, Rr);
  const B = cosR(idx, X, Y, Z);
  if (!A || !B) return null;
  return rStr(A) === rStr(B);
}

/**
 * 两个角互补吗（和为 180°）—— 精确判断。
 *   cos∠A = -cos∠B 就是互补，同样零容差。
 */
export function angComp(idx, P, Q, Rr, X, Y, Z) {
  const A = cosR(idx, P, Q, Rr);
  const B = cosR(idx, X, Y, Z);
  if (!A || !B) return null;
  return rStr(rNeg(A)) === rStr(B);
}

/**
 * 两个角互余吗（和为 90°）—— 精确判断。
 *   sin∠A = cos∠B 就是互余。
 */
export function angComp2(idx, P, Q, Rr, X, Y, Z) {
  const s = sinR(idx, P, Q, Rr);
  const c = cosR(idx, X, Y, Z);
  if (!s || !c) return null;
  return rStr(s) === rStr(c);
}

// ───────────────────────────── 追溯与报告 ─────────────────────────────

/**
 * 为什么 PQ 的长度平方是这个值 —— 追溯闭包里的来源。
 *   回答「凭什么」：是事实层给的（棱），还是勾股推的（对角线）。
 */
export function explainSq(cl, P, Q) {
  // 必须用完整锚定的正则，不能用 /, ([^)]+)\)$/ 这种半截的。
  //   sq(A, B, 1) 里第一个逗号在 A 和 B 之间，半截正则会抓出 'B, 1'，
  //   Number('B, 1') 是 NaN —— 值全变 NaN 但 by 字段还正常，最难查的那种错。
  const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`^sq\\(${esc(P)}, ${esc(Q)}, ([^)]+)\\)$`);
  for (const s of cl.facts) {
    const m = re.exec(s);
    if (m) {
      return {
        fact: s,
        value: ratStr(parseRat(m[1])),   // 原来 Number("3/4") 得 NaN，还带着正常的 by 字段
        by: cl.origin.get(s) || '结构事实（棱长，直接给的）',
      };
    }
  }
  return null;
}

/** 整个图形量一遍 —— 所有点对的边长，根式精确串 + 来源。 */
export function measureReport(cl) {
  const idx = measureIndex(cl);
  const rows = [];
  for (const [k, v] of idx) {
    const [P, Q] = k.split('-');
    const vs = ratStr(v);
    const src = cl.origin.get(`sq(${P}, ${Q}, ${vs})`) || '结构事实（棱长，直接给的）';
    rows.push({ P, Q, sq: vs, lenExact: rStr(sqrtRat(v)), len: Math.sqrt(ratToNum(v)), by: src });
  }
  return rows;
}

/** 一个三角形量一遍 —— 三边、三个角、内角和核对。全程根式，只在核角和时落一次浮点。 */
export function measureTriangle(cl, P, Q, Rr) {
  const idx = measureIndex(cl);
  const sides = [
    { name: `${P}${Q}`, len: sideLenExact(idx, P, Q) },
    { name: `${Q}${Rr}`, len: sideLenExact(idx, Q, Rr) },
    { name: `${Rr}${P}`, len: sideLenExact(idx, Rr, P) },
  ];
  // 三个角各自的顶点：∠P 顶点 P、∠Q 顶点 Q、∠R 顶点 R。
  const verts = [
    { name: `∠${P}`, tri: [Q, P, Rr] },
    { name: `∠${Q}`, tri: [P, Q, Rr] },
    { name: `∠${Rr}`, tri: [P, Rr, Q] },
  ];
  const angles = verts.map(v => ({
    name: v.name,
    deg: angleExact(idx, ...v.tri),
    sin: trigExactOf(idx, ...v.tri, 'sin'),
    cos: trigExactOf(idx, ...v.tri, 'cos'),
    tan: trigExactOf(idx, ...v.tri, 'tan'),
  }));
  const raw = verts.map(v => angleDeg(idx, ...v.tri));
  const sum = raw.some(x => x === null) ? null : raw.reduce((s, x) => s + x, 0);
  return {
    sides,
    angles,
    sum: sum === null ? '缺数据，核不了'
       : Math.abs(sum - 180) < 1e-6 ? '180°（核对通过）'
       : `${sum.toFixed(4)}°（异常，差 ${(sum - 180).toFixed(4)}°）`,
  };
}
