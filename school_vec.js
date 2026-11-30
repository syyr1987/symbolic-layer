/**
 * 向量 —— 平面向量的坐标运算
 *
 * 为什么向量要单独一块：它和求根、最值不是同一个形状。
 *   求根问「哪个数满足」，最值问「最大是多少」，都是关于一个数的。
 *   向量问的是「两个分量一起怎么动」—— 对象本身是二维的。
 *
 * 但它的运算又极简：只有加、减、数乘、数量积四个真操作，
 *   模、夹角、平行、垂直全是这四个的推论：
 *     |a| = √(a·a)
 *     cos θ = (a·b)/(|a||b|)
 *     平行 ⇔ a×b = 0（叉积，二维就是行列式）
 *     垂直 ⇔ a·b = 0
 *
 * 这条「四个真操作 + 其余是推论」的分层，和 geometry_ops.js 里写的是同一件事。
 *   那边用叉积判平行，这边也一样 —— 平行不是查表查出来的，是算出来等于零。
 */

import { fmtNum, ratOf } from './solve.js';
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';

// 向量这块原来一条义原都没接 —— 五个基本运算全写在这个文件里。
//   现在数量积、模、夹角、平行、垂直五条都是义原，这里只做分派和组装。
//   留下的 vAdd / vSub / vScale 不是法则，是线性组合这个运算的定义：
//   「加」没有公式可写，它就是逐分量加。算子表不是计算层。
const LAW = makeLawSet(['vec_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;

/** 查义原并算。查不到就抛 —— 不许兜底。
 *
 *  兜底最贵的代价是让「义原没接上」和「接上了但算错」变成同一件事。
 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 一、向量解析 ══════════ */

/** 从「a=(1,2)」「向量AB=(3,4)」这类写法里抠出所有向量定义。 */
function parseVecDefs(text) {
  const out = new Map();
  // 名字允许是单个字母或两个大写字母（AB 表示从 A 到 B 的向量）
  const re = /([a-zA-Z]{1,2})\s*=\s*\(\s*(-?[^,()]+?)\s*,\s*(-?[^,()]+?)\s*\)/g;
  let m;
  while ((m = re.exec(text))) {
    const x = evalScalar(m[2]), y = evalScalar(m[3]);
    if (isFinite(x) && isFinite(y)) out.set(m[1], [x, y]);
  }
  return out;
}

/** 标量求值：只认数字、四则、括号、sqrt、π。够用了 —— 向量题里分量极少是复杂表达式。 */
function evalScalar(src) {
  let s = String(src).trim()
    .replace(/π/g, 'pi').replace(/√/g, 'sqrt')
    .replace(/（/g, '(').replace(/）/g, ')').replace(/×/g, '*').replace(/÷/g, '/');
  // sqrt3 → sqrt(3)
  s = s.replace(/sqrt(\d+(?:\.\d+)?)/g, 'sqrt($1)');
  if (!/^[-+*/^().\d\s a-z]*$/i.test(s)) return NaN;
  try {
    const f = new Function('sqrt', 'pi', 'e',
      `"use strict"; return (${s.replace(/\^/g, '**')});`);
    const v = f(Math.sqrt, Math.PI, Math.E);
    return typeof v === 'number' && isFinite(v) ? v : NaN;
  } catch { return NaN; }
}

/* ══════════ 二、四个真操作 ══════════ */

// 加、减、数乘：线性组合的定义，不是公式。留着。
const vAdd = (u, v) => [u[0] + v[0], u[1] + v[1]];
const vSub = (u, v) => [u[0] - v[0], u[1] - v[1]];
const vScale = (k, u) => [k * u[0], k * u[1]];

// 下面四个原来都是硬编码算式，现在走义原。
//   注意 vCross 和 vec_parallel 用的是同一个量（二维叉积）——
//   这不是重复，是同一个量在两种语境下的名字：算它叫叉积，判它叫平行条件。
const vDot = (u, v) => calc('vec_dot', { a1: u[0], a2: u[1], b1: v[0], b2: v[1] });
const vCross = (u, v) => calc('vec_parallel', { a1: u[0], a2: u[1], b1: v[0], b2: v[1] });
const vNorm = u => calc('vec_norm', { a1: u[0], a2: u[1] });

const vStr = u => `(${fmtNum(u[0])}, ${fmtNum(u[1])})`;

/* ══════════ 三、角度印法 ══════════ */

/**
 * 夹角印成人话。
 *   特殊角给度数（60° 比 arccos(1/2) 好读），非特殊角给 arccos 的精确形式。
 *   这条和 solve.js 里「特殊角才折」是同一条判据 —— 能精确表示就精确表示，
 *   不能就保留原式，绝不折成 0.7854 这种近似值。
 */
function angleStr(cos) {
  const c = Math.max(-1, Math.min(1, cos));
  const table = [
    [1, '0°'], [0.5, '60°'], [-0.5, '120°'], [0, '90°'],
    [Math.SQRT2 / 2, '45°'], [-Math.SQRT2 / 2, '135°'],
    [Math.sqrt(3) / 2, '30°'], [-Math.sqrt(3) / 2, '150°'],
    [-1, '180°'],
  ];
  for (const [v, s] of table) if (Math.abs(c - v) < 1e-9) return s;
  const r = ratOf(c, 12);
  return r ? `arccos(${r.n === r.d ? 1 : r.n + '/' + r.d})` : `arccos(${fmtNum(c)})`;
}

/* ══════════ 四、入口 ══════════ */

export function askVector(raw) {
  const text = String(raw).trim();
  const defs = parseVecDefs(text);
  if (!defs.size) return { ok: false, reason: '没找到「a=(x,y)」这样的向量坐标' };

  // 剥掉向量定义，剩下的是问句
  const askPart = text.replace(/([a-zA-Z]{1,2})\s*=\s*\(\s*(-?[^,()]+?)\s*,\s*(-?[^,()]+?)\s*\)/g, ' ');
  const names = [...defs.keys()];
  const get = n => defs.get(n);

  // 只给了一个向量：模、方向、单位向量
  if (names.length === 1) {
    const a = get(names[0]);
    if (/单位向量/.test(askPart)) {
      const n = vNorm(a);
      if (n < 1e-12) return { ok: false, reason: '零向量没有单位向量' };
      const u = vScale(1 / n, a);
      return { ok: true, text: vStr(u), kind: '单位向量', value: u };
    }
    // 「求|a|」是最常见的问模写法，但它不含「模」「长度」「大小」任何一个词。
    //   只认中文词的话，问「|a|」会掉到默认分支，答出一个坐标 —— 答非所问还不报错。
    if (/模|长度|大小|\|[a-zA-Z]{1,2}\|/.test(askPart)) {
      return { ok: true, text: fmtNum(vNorm(a)), kind: '模', value: vNorm(a) };
    }
    if (/方向|角/.test(askPart)) {
      const t = Math.atan2(a[1], a[0]) * 180 / Math.PI;
      return { ok: true, text: `${fmtNum(t)}°`, kind: '方向角', value: t };
    }
    // 单向量的线性组合：「求 2a」「求 -a」「求 3a」。
    //   原来这里直接返回坐标，于是「求 2a」答成 (1, 2) —— 用户问的是 2a，
    //   答的是 a，看着像算对了，其实问题根本没被处理。
    const exprOne = askPart
      .replace(/向量/g, '')
      .replace(/[，,。？?\s]/g, '')
      .replace(/^((已知|求|计算|则|得|可得)\s*)+/g, '')
      .replace(/的模|模长|模/g, '');
    const one = evalVecExpr(exprOne, defs);
    if (one) return { ok: true, text: vStr(one), kind: '向量运算', value: one };
    return { ok: true, text: vStr(a), kind: '坐标', value: a };
  }

  // 两个向量：数量积、模、夹角、平行垂直
  const [n1, n2] = names;
  const a = get(n1), b = get(n2);

  if (/平行|共线/.test(askPart)) {
    // 平行条件本身就在义原里：叉积为零。
    //   这里只判「是不是零」，不判「怎么算这个叉积」。
    const c = vCross(a, b);
    const par = Math.abs(c) < 1e-9;
    return { ok: true, text: par ? '平行' : '不平行', kind: '平行判定',
             parallel: par, cross: c };
  }
  if (/垂直/.test(askPart)) {
    const d = calc('vec_perpendicular', { a1: a[0], a2: a[1], b1: b[0], b2: b[1] });
    const perp = Math.abs(d) < 1e-9;
    return { ok: true, text: perp ? '垂直' : '不垂直', kind: '垂直判定',
             perpendicular: perp, dot: d };
  }
  if (/夹角|角度/.test(askPart)) {
    // 零向量的判断在义原的 assume 里，这里接住它抛的错转成人话 ——
    //   两处都判一遍是重复，而且两处判据会各自演化。
    let cos;
    try {
      cos = calc('vec_angle_cos', { a1: a[0], a2: a[1], b1: b[0], b2: b[1] });
    } catch (e) {
      if (/前提不成立/.test(e.message)) return { ok: false, reason: '零向量没有夹角' };
      throw e;
    }
    return { ok: true, text: angleStr(cos), kind: '夹角', cos, value: cos };
  }
  // 「|a+b|」「a-b」「2a+b」这类：式子本身就是要算的东西
  // 剥的顺序有讲究：先剥对象名和标点，再剥问句词。
  //   反过来剥不动 —— 「向量 ，求2a-b」开头是「向量」，^求 永远匹配不上，
  //   剩下的整串进不了 evalVecExpr，静默掉到默认分支（给数量积）：
  //   用户问 a-b，答 a·b，两个都不报错。
  const expr = askPart
    .replace(/向量/g, '')
    .replace(/[，,。？?\s]/g, '')
    .replace(/^((已知|求|计算|则|得|可得)\s*)+/g, '')
    .replace(/的模|模长|模/g, '');
  const comp = evalVecExpr(expr, defs);
  if (comp) {
    if (/模|长度/.test(askPart)) return { ok: true, text: fmtNum(vNorm(comp)), kind: '模', value: vNorm(comp) };
    return { ok: true, text: vStr(comp), kind: '向量运算', value: comp };
  }

  // 默认给数量积 —— 「a·b」是最常见的那一问
  return { ok: true, text: fmtNum(vDot(a, b)), kind: '数量积', value: vDot(a, b) };
}

/**
 * 算向量线性组合：a+b、2a-b、a·b。
 *   不写完整表达式解析器 —— 向量题的式子简单到「系数 + 名字 + 加减」就穷尽了，
 *   上解析器是杀鸡用牛刀，而且错起来更难查。
 */
function evalVecExpr(expr, defs) {
  let s = String(expr).replace(/\s+/g, '').replace(/·/g, '*').replace(/[×⋅]/g, '*');
  if (!s) return null;

  // 数量积：a*b 或 a·b —— 结果是标量，不进向量组合
  const dotM = s.match(/^([a-zA-Z]{1,2})\*([a-zA-Z]{1,2})$/);
  if (dotM && defs.has(dotM[1]) && defs.has(dotM[2])) {
    return null; // 交给外层默认分支
  }

  // 拆成带符号的项：+2a、-b、+3AB
  const terms = s.match(/[+-]?[^+-]+/g);
  if (!terms) return null;
  let acc = [0, 0], hit = false;
  for (const t of terms) {
    const m = t.match(/^([+-]?)(\d+(?:\.\d+)?)?([a-zA-Z]{1,2})$/);
    if (!m) return null;
    const sign = m[1] === '-' ? -1 : 1;
    const k = m[2] === undefined ? 1 : Number(m[2]);
    if (!defs.has(m[3])) return null;
    acc = vAdd(acc, vScale(sign * k, defs.get(m[3])));
    hit = true;
  }
  return hit ? acc : null;
}

export const CONCEPTS = ['向量', '数量积', '模', '夹角', '平行', '垂直'];
