// 度量层 —— 把闭包里的 sq 事实翻译成边长、角度、三角比。
//
// 分三层，每层的数域不同：
//   ① 整数域（推理层）：sq(P,Q) 是距离的平方，正方体只有 1/2/3，长方体 1/2/4/5/6。
//      闭包是字符串集合、unify 是精确匹配，所以这里绝不能出现浮点。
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

import { R, rAdd, rSub, rMul, rDiv, rNeg, rStr, simpK } from './school_trig.js';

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

/** 根式对象 → 浮点（只在必须求度数、比大小时用）。 */
export function rToNum(A) {
  if (!A) return null;
  if (!A.den) return null;
  let s = 0;
  for (const t of A.terms) s += t.coef * Math.sqrt(t.k);
  return s / A.den;
}

// ───────────────────────────── sq 索引 ─────────────────────────────

/** 从闭包建 sq 索引。键是「点-点」，值是长度的平方（整数）。 */
export function measureIndex(cl) {
  const m = new Map();
  for (const f of cl.facts) {
    const g = /^sq\(([^,]+), ([^,]+), ([^)]+)\)$/.exec(f);
    if (g) m.set(`${g[1]}-${g[2]}`, Number(g[3]));
  }
  return m;
}

/** 两点距离的平方。查不到返回 null。 */
export function sqOf(idx, P, Q) {
  const v = idx.get(`${P}-${Q}`);
  return v === undefined ? null : v;
}

// ───────────────────────────── 边长 ─────────────────────────────

/** 两点距离，根式对象。 */
export function lenR(idx, P, Q) {
  const v = sqOf(idx, P, Q);
  return v === null ? null : sqrtR(v);
}

/** 两点距离，精确串（√2、√3、1）。 */
export function sideLenExact(idx, P, Q) {
  return rToStr(lenR(idx, P, Q));
}

/** 两点距离，浮点。只在需要排序或比较时用。 */
export function sideLen(idx, P, Q) {
  const v = sqOf(idx, P, Q);
  return v === null ? null : Math.sqrt(v);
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
  if (a === 0 || b === 0) return null;   // Q 和 P 或 Q 和 R 重合，不成角
  const h = 4 * a * b - (a + b - c) ** 2;
  return { a, b, c, h, k: a + b - c };
}

/**
 * cos∠PQR（Q 是顶点），根式对象。
 *   (a + b - c) / (2√(ab))，分子整数、分母单项根式，rDiv 会顺手有理化。
 */
export function cosR(idx, P, Q, Rr) {
  const s = sidesOf(idx, P, Q, Rr);
  if (!s) return null;
  const num = R([{ coef: s.k, k: 1 }]);
  const q = simpK(s.a * s.b);
  const den = R([{ coef: 2 * q.out, k: q.k }]);
  return rDiv(num, den);
}

/**
 * sin∠PQR，根式对象。
 *   √(4ab-(a+b-c)²) / (2√(ab))。
 *   h = 0 表示三点共线，sin 就是 0（此时 2√(ab) 仍非零，直接给 0 而不是 sqrt(0)）。
 */
export function sinR(idx, P, Q, Rr) {
  const s = sidesOf(idx, P, Q, Rr);
  if (!s) return null;
  if (s.h === 0) return R([{ coef: 0, k: 1 }]);
  const p = simpK(s.h);
  const q = simpK(s.a * s.b);
  return rDiv(R([{ coef: p.out, k: p.k }]), R([{ coef: 2 * q.out, k: q.k }]));
}

/**
 * tan∠PQR，根式对象。
 *   √(4ab-(a+b-c)²) / (a+b-c)，两边的 2√(ab) 约掉了。
 *   a+b-c = 0 就是 cos = 0，即 90°，tan 不存在 —— 返回 null。
 */
export function tanR(idx, P, Q, Rr) {
  const s = sidesOf(idx, P, Q, Rr);
  if (!s) return null;
  if (s.k === 0) return null;             // 90°：tan 不存在
  if (s.h === 0) return R([{ coef: 0, k: 1 }]);
  const p = simpK(s.h);
  return rDiv(R([{ coef: p.out, k: p.k }]), R([{ coef: s.k, k: 1 }]));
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
        value: Number(m[1]),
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
    const src = cl.origin.get(`sq(${P}, ${Q}, ${v})`) || '结构事实（棱长，直接给的）';
    rows.push({ P, Q, sq: v, lenExact: rStr(sqrtR(v)), len: Math.sqrt(v), by: src });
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
