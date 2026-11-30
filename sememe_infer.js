/**
 * 义原推理桥 —— 让「义原里的 calc」变成「推理机里的一条法则」
 *
 * 为什么需要这一层：
 *   prove.js / closure.js / refute.js 那套推理机本来只认几何构造 ——
 *   前提是 perp_ll(A1B1, AD) 这种关系，结论要靠 build 里的 line_of / other_end
 *   从点名构造出新名字。数值计算进不去，因为没有「算出一个数」的构造函数。
 *
 *   但这两件事在引擎眼里是一回事：前提绑好变量 → 算出一个值 → 绑到结论变量上。
 *   几何是「从两个点算出一条线」，三角是「从两条边和一个角算出第三边平方」，
 *   引擎不需要知道区别，它只需要一个能调的函数。
 *
 * 所以这里只做一件事：注册一个通用的 calc 构造函数。
 *
 *   义原里写：build: { "?v4": "calc(trig_law_cosines_side, ?v1, ?v2, ?v3)" }
 *   引擎绑完 ?v1/?v2/?v3 之后调 calc('trig_law_cosines_side', 2, 3, 60)
 *   这里查义原、按 symbols 键序绑参数、调 calcLaw。
 *
 * 关键：义原 id 是当字面量传进来的。
 *   refute.js 的 build 参数解析是「有变量就查绑定表，没变量就原样传字符串」，
 *   所以 calc 的第一个参数不需要是变量 —— 这就够了，不用为每条义原注册一个函数。
 *   一个函数管全部，加义原时这里一行都不用改。
 */

import { calcLaw } from './sememe_calc.js';
import { attachBuildFns, mergeFns, extraFns } from './build_check.js';
import { COMMON_BUILD_FNS } from './build_fns.js';
import { numOf } from './guard.js';

let SEM = null;

/** 注入义原表。和 makeLawSet 一样，两种形状都收。 */
export function setSememes(s) {
  SEM = (s && s.entries && typeof s.entries === 'object') ? s.entries : s;
}

export function getSememes() { return SEM; }

/** 按 for_calc 反查义原。表是 3834 条，建一次索引，别每条法则都线性扫。 */
let IDX = null;
function index() {
  if (IDX) return IDX;
  IDX = new Map();
  if (SEM) for (const [k, v] of Object.entries(SEM)) {
    if (v && v.for_calc) IDX.set(v.for_calc, { key: k, ...v });
  }
  return IDX;
}

export function lawOfCalc(id) { return index().get(id) || null; }

/**
 * 浮点表示误差吸附。
 *
 * 为什么必须有：cos(rad(60)) 算出来是 0.5000000000000001，不是 0.5。
 *   于是 2²+3²-2·2·3·cos60° 得到 6.999999999999998 而不是 7。
 *   这个数在推理链里往下走，会污染整条链；到印法层要印成 √7 时，
 *   exactStr 查表也查不到 —— 表里是 7，手里是 6.999999999999998。
 *
 * 判据是相对误差：离最近整数不到 1e-10 就拉回整数。
 *   0.3333… 不会被吸附，它离任何整数都远 —— 这不是四舍五入，是去表示误差。
 *   只对有限数做，NaN/Infinity 原样传出去，让下游自己报错。
 */
export function clean(v) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return v;
  const r = Math.round(v);
  return Math.abs(v - r) < 1e-10 * Math.max(1, Math.abs(v)) ? r : v;
}

/**
 * 通用 calc 构造函数。
 *
 * 参数按义原 symbols 的键序对位 —— 所以义原里 symbols 写 {"a":..., "b":..., "C":...}，
 *   build 里就写 calc(id, ?a, ?b, ?C)，顺序必须一致。
 *   这个约定不难守，而且写错了会立刻错得明显（数值不对），不会静默通过。
 *
 * 查不到义原就抛，不兜底 —— 和 school_* 里那六个 calc 辅助函数同一个约定。
 *   refute.js 只在抛异常时跳过这条法则，返回 null 会被当成算出来的值继续用。
 */
export function calcById(id, ...vals) {
  const L = lawOfCalc(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  const keys = Object.keys(L.symbols || {});
  if (keys.length !== vals.length) {
    throw new Error(`义原「${L.zh || id}」要 ${keys.length} 个符号（${keys.join(',')}），给了 ${vals.length} 个`);
  }
  const bind = {};
  keys.forEach((k, i) => { bind[k] = toNum(vals[i]); });
  return clean(calcLaw(L, bind));
}

/**
 * 绑定值转数字。
 *
 * 必须做这一步：推理机的事实是字符串，unify 绑出来的 ?v1 也是字符串 ——
 *   parse('sq(B,C,49)') 给的参数是 '49' 不是 49。
 *   不转的话，calc 里的 (sq_a + sq_b - sq_c) 会变成字符串拼接：
 *   '64' + '81' = '6481'，减 49 得 6432，再除以 144 得 44.6667 ——
 *   一个看着像答案的数，而且不报错。实测 a=7,b=8,c=9 求 A 就这么错了。
 *
 * 转不了的原样留着（几何的 build 参数是点名，不能动）。
 */
function toNum(x) {
  if (typeof x === 'number') return x;
  if (typeof x !== 'string') return x;
  const s = x.trim();
  return (s !== '' && Number.isFinite(Number(s))) ? Number(s) : x;
}

/**
 * 取多字段 calc 的某一路。
 *
 *   trig_aux_angle 的 calc 是 { R: "...", phi: "..." } —— 一次算两个量。
 *   build 只能绑一个变量，所以要么拆成两条义原，要么取字段。
 *   取字段更贴近知识本身：合成振幅和相位本来就是同一个公式的两面。
 *
 *   义原里写：build: { "?v1": "calc_field(trig_aux_angle, R, ?a, ?b)" }
 */
export function calcFieldById(id, field, ...vals) {
  const L = lawOfCalc(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  if (!L.calc || typeof L.calc !== 'object') throw new Error(`义原「${L.zh || id}」的 calc 不是多字段的`);
  const keys = Object.keys(L.symbols || {});
  const bind = {};
  keys.forEach((k, i) => { bind[k] = toNum(vals[i]); });
  const r = calcLaw(L, bind);
  if (!(field in r)) throw new Error(`义原「${L.zh || id}」的 calc 没有字段 ${field}`);
  return clean(r[field]);
}

/* ══════════ 不依赖义原的纯算术构造 ══════════
 *
 * 这几个不是知识点，是「算」本身 —— 三角形内角和 180° 是定义不是定理，
 * 三个角加起来等于 180 这件事没有公式可写，就是减。
 * 放进义原反而要把「减法」当成一条知识记，那是把运算当知识，层次就乱了。
 */

/** 三角形第三角：180 - 另两角。 */
export function angThird(a, b) { return clean(180 - a - b); }

/** 开方。义原返回平方不返回根 —— 平方精确、开方丢精度，这一步留在外面。 */
export function sqrtOf(v) {
  // 分数串先转小数。coord_dist_sq 走根式域，两点距离平方出来的是 `1/4`
  //   这种规范分数串，直接 `Number('1/4')` 是 NaN，`NaN >= 0` 为假，
  //   于是「开方要求非负」这条会被一个正数触发 —— 报的还是错的方向。
  const t = String(v).trim();
  const m = /^(-?\d+)\/(\d+)$/.exec(t);
  const n = m ? Number(m[1]) / Number(m[2]) : Number(t);
  if (!(n >= 0)) throw new Error(`开方要求非负，给的是 ${v}`);
  return Math.sqrt(n);
}

/**
 * 反余弦求角（度数）。
 *
 * 余弦定理的义原给的是 cos 值不是角度 —— 它只管公式本体，
 *   「cosA = 1/2 所以 A = 60°」是解，不是公式。这一步留在外面。
 */
export function acosDeg(v) {
  const c = Math.max(-1, Math.min(1, v));
  return clean(Math.acos(c) * 180 / Math.PI);
}

/** 反正弦求角（度数）。同上，只给主值，钝角那个解由调用方判。 */
export function asinDeg(v) {
  const s = Math.max(-1, Math.min(1, v));
  return clean(Math.asin(s) * 180 / Math.PI);
}

/**
 * 推理机用的构造函数表。
 *
 * 挂到法则上（law._buildFns）之后，refute.js 的 forwardOnce 就能调它们。
 * 键名必须和义原 build 里写的函数名一致。
 */
/**
 * 三点坐标求角 —— ∠PQR，Q 是顶点。
 *
 * 走向量点积：cos∠PQR = (QP·QR)/(|QP||QR|)。比余弦定理省一步 ——
 *   余弦定理要先算出三条边的平方，这里直接拿两条边的向量，
 *   不用先有 sq 事实。坐标化之后，「边」不再是必须的中转。
 *
 * 零向量抛异常，不返回 null：P 和 Q 重合时这个角根本不存在，
 *   返回 null 会被 refute.js 当成「算出来的空值」继续用，
 *   于是 ang(A,A,B,NaN) 这种事实进了闭包。
 *
 * 输出是度数（和 ang 谓词的约定一致），过 clean 归整 ——
 *   60° 的 acos 结果是 59.99999999999999，不归整的话
 *   ang(A,B,C,60) 和 ang(A,B,C,59.99999999999999) 是两个串，
 *   字符串精确匹配的事实层会把同一个角存两份。
 */
export function coordAng(x1, y1, x2, y2, x3, y3) {
  const ax = numOf(x1) - numOf(x2), ay = numOf(y1) - numOf(y2);
  const bx = numOf(x3) - numOf(x2), by = numOf(y3) - numOf(y2);
  const na = Math.hypot(ax, ay), nb = Math.hypot(bx, by);
  if (!(na > 0) || !(nb > 0)) throw new Error('角的两边不能是零向量（两个点重合了）');
  const c = Math.max(-1, Math.min(1, (ax * bx + ay * by) / (na * nb)));
  return clean(Math.acos(c) * 180 / Math.PI);
}

export const INFER_FNS = {
  calc: calcById,
  calc_field: calcFieldById,
  ang_third: angThird,
  sqrt_of: sqrtOf,
  acos_deg: acosDeg,
  asin_deg: asinDeg,
  coord_ang: coordAng,
};

/**
 * 把 INFER_FNS 挂到一组法则上 —— 调用方拿到 laws 之后过一遍这个。
 *
 * 第二参数是函数表，不传时用「INFER_FNS + 别处注册进来的表」。
 *   为什么要合并：一个域加载的法则不是纯的。
 *   lawsFrom(sem, ['trig_']) 会把 about 指 base 层的几何法则也带进来
 *   （「线在面内」的 ?ab = line_of(?p,?q) 那批），它们要的是 solid_prove 的
 *   BUILD_FNS。那批表由 solid_prove.js 在顶层注册过来，见 build_check.js。
 *   不合并的话，这些法则要么在校验时被误报成「函数不存在」，
 *   要么运行时静默跳过 —— 两边对不上，最难查。
 *
 * 校验规则、以及为什么必须校验（写错函数名是静默失败），见 build_check.js 开头。
 */
export function withBuildFns(laws, fns) {
  // 合并顺序有讲究，后传的覆盖先传的：
  //   COMMON_BUILD_FNS  公共层（add/sub/mul/div/sqrt/square/coord_*）
  //   INFER_FNS         推理层（sqrt_of/acos_deg/ang_third/calc）
  //   extraFns()        各域自己注册的（solid_prove 的 line_of 用立体点序 A1B，
  //                     必须盖掉公共层按首字母排的那份，否则 A1B 变成 BA1）
  // 以前只合并后两张，COMMON_BUILD_FNS 根本没进来 —— 于是 coord_dist_sq
  // 这种只写在公共层的函数，校验时直接报「函数表里没有」，整条链加载即失败。
  // 报错是对的：不报的话运行时静默跳过，更查不出来。
  return attachBuildFns(laws, fns || mergeFns(COMMON_BUILD_FNS, INFER_FNS, extraFns()), 'sememe_infer');
}
