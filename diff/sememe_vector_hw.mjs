/**
 * sememe_vector.js 的可微内核
 *
 * 边界（阶段 1 实测得出的，不是拍脑袋）：
 *   可微化的是「数值内核」约 250 行 —— charDelta / vecOf / cosine / euclid / literalScore / classify 的取最大。
 *   不可微化的是剩下的 780 行 —— mathPool 的图遍历、shareChars 的字符串匹配、
 *   parseDef 的正则、viewOf/possibilities 的文案组装。那些本来就该在图外。
 *
 * 核心手法：**把离散逻辑在图外固化成常量表，图内只剩查表 + 乘加。**
 *   这不是偷懒 —— Handwired 自己也是预建表。可微编程的「无分支」指的是图内，
 *   不是要求建表那一步也连续。
 *
 * 四条规则的落地：
 *   规则1 if → mask 乘法：step() 生成 0/1，再 m*a + (1-m)*b
 *   规则2 提前退出 → 全量算：charDelta 不再 if(h)，全部查表累加
 *   规则3 除法 → 倒数：cosine 的除数是标量，保留（图上一个 op，梯度存在）；
 *                      分母为 0 的分支改成 mask
 *   规则4 字符串 → 图外：码点编码在 encodeWord 里做完，图内只认整数偏移
 */

import { AXES, DIM, CHAR_HINTS, vecOf } from '../sememe_vector.js';

// ─────────────────────────── 图外：建表 ───────────────────────────

const CP_MIN = 0x4e00;
const CP_MAX = 0x9fff;
const CP_N = CP_MAX - CP_MIN + 1;

/**
 * 字符偏移表：码点 → 9 维偏移。末尾留一块全零区，给非法码点落脚。
 *
 * ⚠ 惰性建，不在模块顶层执行。
 *   原因：sememe_vector.js 要 import 本模块（把建表接进 classify），
 *   本模块又 import sememe_vector.js 拿 AXES/DIM/CHAR_HINTS/vecOf —— 循环依赖。
 *   ESM 处理循环依赖的方式是「先让 A 的依赖求值完，再执行 A 的模块体」，
 *   所以本模块顶层执行时，sememe_vector.js 的 const 全在 TDZ。
 *   原来这里是个立即执行的 IIFE，一碰 DIM 就报
 *   「Cannot access 'DIM' before initialization」。
 *   改成惰性之后，顶层只声明函数，一个 sememe_vector 的导出都不碰；
 *   live binding 保证第一次真正调用时读到的是已初始化的值。
 *
 *   第一次调用慢（建 20992 行表），之后 O(1)。这是建表成本，属于图外的一次性开销。
 */
let _CH_TABLE = null;
function chTable() {
  if (_CH_TABLE) return _CH_TABLE;
  const T = new Float64Array((CP_N + 1) * DIM); // +1 块零区
  for (const [ch, h] of Object.entries(CHAR_HINTS)) {
    // CHAR_HINTS 里混了多字键（如 `方_向`），原版逐字查 CHAR_HINTS[ch] 永远查不到它们，
    // 是死数据。建表必须同样忽略 —— 否则 codePointAt(0) 会把「方_向」写进「方」的位置，
    // 静默覆盖「方」的真值（这个坑实打实让 spa 多算了 0.4）。
    if ([...ch].length !== 1) continue;
    const cp = ch.codePointAt(0);
    if (cp < CP_MIN || cp > CP_MAX) continue;
    const base = (cp - CP_MIN) * DIM;
    for (let j = 0; j < DIM; j++) T[base + j] = h[AXES[j].key] || 0;
  }
  _CH_TABLE = T;
  return T;
}

// 零区起点 = CP_N * DIM。不写成顶层常量 —— 顶层执行时 DIM 还在 TDZ（循环依赖，见 chTable）。
//   也不写死 188928，那是把 AXES 长度抄成字面量，加一根轴就错。
//   直接在 encodeWord 里算：那是函数体，调用时 DIM 已经初始化好了。

/**
 * 图外：词 → 定长偏移数组。
 * 每个元素已经是表内合法下标（非法码点落到零区），图内不需要任何边界判断。
 */
export function encodeWord(word) {
  // 长度按实际字数定，不截断 —— 截断会静默丢字。
  // 图内循环次数是 offs.length，单次调用内是常量，符合「边界不依赖数据」。
  const chars = [...String(word)];
  const out = new Int32Array(chars.length);
  for (let i = 0; i < chars.length; i++) {
    const cp = chars[i].codePointAt(0);
    out[i] = (cp >= CP_MIN && cp <= CP_MAX) ? (cp - CP_MIN) * DIM : CP_N * DIM;
  }
  return out;
}

// ─────────────────────────── 图内：连续算子 ───────────────────────────

/** 阶跃：x > 0 → 1，x <= 0 → 0。大斜率连续近似，避免 if。 */
export function step(x) {
  return Math.min(1, Math.max(0, x * 1e12));
}

/**
 * 规则1 的标准形态：m*a + (1-m)*b。
 * 所有 if 最终都落到这里。
 */
export function select(m, a, b) {
  return m * a + (1 - m) * b;
}

/**
 * charDelta 可微版：零分支。
 *
 * 原版：for (ch of word) { const h = CHAR_HINTS[ch]; if (h) addInto(d, h, 1); }
 * 可微版：offs 已全是合法下标，越界由零区兜住，循环次数固定 K。
 */
export function charDeltaHW(offs, out = new Float64Array(DIM)) {
  for (let j = 0; j < DIM; j++) out[j] = 0;
  const K = offs.length;
  const T = chTable();   // 第一次调用建表，之后 O(1) 直接返回
  for (let i = 0; i < K; i++) {
    const off = offs[i];
    for (let j = 0; j < DIM; j++) out[j] += T[off + j];
  }
  return out;
}

/** clamp 可微版：夹到 [-1,1]。min/max 是连续函数的边界次梯度，不引入分支。 */
export function clampHW(v, out = new Float64Array(DIM)) {
  for (let j = 0; j < DIM; j++) out[j] = Math.max(-1, Math.min(1, v[j]));
  return out;
}

/**
 * vecOf 可微版。
 *
 * 原版是递归 + 锚点/父链分支，图内不可能这么写。
 * 做法：图外跑一遍原版 vecOf 建表，图内 indexRead。
 * 对撞必然逐位相等 —— 因为建表用的就是原算法，只是把结果搬进常量。
 */
export function buildVecTable(S) {
  const keys = Object.keys(S);
  const idx = new Map();
  for (let i = 0; i < keys.length; i++) idx.set(keys[i], i);
  const T = new Float64Array(keys.length * DIM);
  const cache = new Map();
  for (let i = 0; i < keys.length; i++) {
    const v = vecOf(keys[i], S, cache);
    const base = i * DIM;
    for (let j = 0; j < DIM; j++) T[base + j] = v[AXES[j].key];
  }
  return { T, idx, n: keys.length, dim: DIM };
}

/** 图内：按下标读坐标，零分支。 */
export function vecAt(tbl, i, out = new Float64Array(DIM)) {
  const base = i * DIM;
  for (let j = 0; j < DIM; j++) out[j] = tbl.T[base + j];
  return out;
}

/**
 * cosine 可微版。
 *
 * 原版：if (na===0 || nb===0) return 0; return dot / Math.sqrt(na*nb);
 * 可微版：m = step(na)*step(nb)，分母补 (1-m) 防止 0 除。
 *   分母为 0 时 m=0，结果 0；分母非 0 时 m=1，补的 1 被消掉。
 */
export function cosineHW(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let j = 0; j < DIM; j++) {
    dot += a[j] * b[j];
    na += a[j] * a[j];
    nb += b[j] * b[j];
  }
  const m = step(na) * step(nb);
  return m * dot / Math.sqrt(na * nb + (1 - m));
}

/** euclid 可微版：原版本来就是纯循环，直接搬。 */
export function euclidHW(a, b) {
  let s = 0;
  for (let j = 0; j < DIM; j++) {
    const d = a[j] - b[j];
    s += d * d;
  }
  return Math.sqrt(s);
}

/**
 * literalScore 可微版。
 *
 * 原版：if (!common) return -Infinity; return ratio*10 + samePos*2 - |lenA-lenB|;
 * 可微版：common/samePos/lenDiff 全在图外算好，图内只有 mask 乘法。
 *   -Infinity 不能参与乘法（0 * -Inf = NaN），换成 -1e9 作哨兵。
 */
export function literalScoreHW(common, samePos, lenA, lenB) {
  const m = step(common);
  const ratio = common / Math.max(lenA, lenB);
  const score = ratio * 10 + samePos * 2 - Math.abs(lenA - lenB);
  return m * score + (1 - m) * -1e9;
}

/** classify 的取最大轴顺序，原版硬编码，这里照搬。 */
export const CLASS_ORDER = ['spa', 'dyn', 'qty', 'dis', 'cmp', 'tmp', 'hum', 'abs', 'ent'];

export const CLASS_OF = {
  spa: '空间类', dyn: '动作类', qty: '数量类', ent: '实体类',
  dis: '离散类', cmp: '复合类', tmp: '时间类', hum: '人文类', abs: '抽象类',
};

/**
 * classify 的图内部分：算出 9 个轴的掩码分数，零分支。
 *
 * 原版：for (key of order) { if (|val| < 0.3) continue; if (!best || |val| > |best|) best = ... }
 * 可微版：每个轴算 step(|val|-0.3)*|val|，argmax 留给图外。
 *   阈值比较加了 1e-9 偏置，让 |val| 恰好 0.3 时与原版一致（原版是 >=0.3 才要）。
 */
export function classifyScoresHW(v, out = new Float64Array(DIM)) {
  const axisOf = {};
  for (let j = 0; j < DIM; j++) axisOf[AXES[j].key] = j;
  for (let i = 0; i < CLASS_ORDER.length; i++) {
    const j = axisOf[CLASS_ORDER[i]];
    const av = Math.abs(v[j]);
    out[i] = step(av - 0.3 + 1e-9) * av;
  }
  return out;
}

/**
 * 图外的 argmax —— 输出层允许离散，梯度只需要传回分数。
 * 平局时取 order 里靠前的，与原版 `>` 语义一致（原版用严格大于，先到者留）。
 */
export function argmaxClass(scores) {
  let best = -1, bestVal = -1;
  for (let i = 0; i < scores.length; i++) {
    if (scores[i] > bestVal) { bestVal = scores[i]; best = i; }
  }
  return bestVal > 0 ? CLASS_ORDER[best] : null;
}
