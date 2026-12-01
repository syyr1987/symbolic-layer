/**
 * 左脑：义原的连续坐标。
 *
 * 定位（先说清，免得越界）：
 *   符号为主，向量为辅。
 *   这一层不判断，只召回和联想 —— 判断永远在右脑（reason.js / infer.js）。
 *   召回错了右脑能拦住；判断交给这里，就再也说不出为什么了。
 *
 * 为什么能手搓、不用训练：
 *   训练出来的 8 维向量，没人知道第 3 维是什么。
 *   手搓的每一维都有名字 —— 「动态性」是正的，可以说出来。
 *   右脑要接的就是这种能说出来的东西。
 *
 * 为什么只覆盖数学层：
 *   库里 3230 个义原，数学相关的只有 100 个左右（数学对象 26 + 运算 16 + 数 57）。
 *   政经那 2000 多个不需要向量 —— 它们的召回用共现和字面就够，
 *   硬给它们算坐标，只会让 100 个数学义原淹在 3230 个里。
 *   覆盖 100 个 × 9 维 = 900 个数，这是这一层的真实规模。
 *
 * 手搓的不是数字，是规则：
 *   50 个锚点（400 个数）+ 30 个字的偏移（240 个数）。
 *   其余义原按父链继承锚点，再按字面吃偏移。
 *   改一条规则，改的是「为什么」，不是「第几维第几个数」。
 */

// ─────────────────────────── 九个轴 ───────────────────────────

/**
 * 轴怎么定的：
 *   前 8 个从 HowNet 自己的分类来（万物/事情/属性/属性值/部分/整体/时间/空间），
 *   不是我另发明的 —— 库里本来就是按这套分的，坐标跟着它走才对得上。
 *
 * 第 9 个「离散性」是后补的：
 *   只标前 8 个的时候，「整数」和「分数」坐标完全重合 ——
 *   都是 abs=1, qty=1, dyn=0。可它们是对立的两种数。
 *   补一维离散/连续才分得开。这说明轴不能拍脑袋定，得拿真实义原试。
 */
export const AXES = [
  { key: 'abs', zh: '抽象度', neg: '可触可看', pos: '纯符号' },
  { key: 'dyn', zh: '动态性', neg: '静态的东西', pos: '一个动作' },
  { key: 'qty', zh: '数量性', neg: '不涉及多少', pos: '涉及多少' },
  { key: 'spa', zh: '空间性', neg: '不在空间里', pos: '有位置有形状' },
  { key: 'tmp', zh: '时间性', neg: '不在时间里', pos: '有时间性' },
  { key: 'ent', zh: '实体性', neg: '是关系或属性', pos: '是独立的东西' },
  { key: 'dis', zh: '离散性', neg: '连续可细分', pos: '一个一个数得清' },
  { key: 'cmp', zh: '复合性', neg: '基本单元', pos: '由别的拼起来' },
  { key: 'hum', zh: '人文性', neg: '自然界的', pos: '人做出来的' },
];

export const DIM = AXES.length;

// ─────────────────────── 可微内核接入（2026-12-01）───────────────────────
//
// 这一段把 diff/sememe_vector_hw.mjs 的坐标表接进生产路径。
//
// 为什么要接：classify 原来每条词都做一次 `Object.keys(S).find(...)`，
//   而 recall 对池子里每个词都调一次 classify —— 这是 O(n²)，
//   4361 条的库上单次 recall 要扫几百万次。
//   建表版一次算完全部 4361 条坐标（17.3 ms），之后每次查都是 O(1)。
//
// 为什么用 WeakMap 而不是按内容 hash 缓存：
//   库对象在运行期是只读的（JSON 加载完就不再改），引用不变就等于内容不变。
//   按引用判断既准确又不用每次算 hash —— 算 hash 本身要遍历 4361 条，
//   那就把省下的时间又花回去了。
//   调用方如果每次传新对象（{...S}），缓存会失效 —— 那种情况本来就该重建，
//   因为新对象可能改了内容，按引用判断是保守正确的。
import * as hw from './diff/sememe_vector_hw.mjs';

/** 轴 key → 在 Float64Array 里的下标（顺序同 AXES） */
const AXIS_POS = {};
for (let i = 0; i < AXES.length; i++) AXIS_POS[AXES[i].key] = i;

/** 轴 key → 大类中文名。和原 classify 里的 CLASS_OF 逐字一致。 */
const CLASS_ZH = {
  spa: '空间类', dyn: '动作类', qty: '数量类', ent: '实体类',
  dis: '离散类', cmp: '复合类', tmp: '时间类', hum: '人文类', abs: '抽象类',
};

/** 库对象 → 坐标表。同一份库只建一次。 */
const _tblCache = new WeakMap();

function tableOf(S) {
  let t = _tblCache.get(S);
  if (t) return t;
  t = hw.buildVecTable(S);
  // zh → key 反查。原版是 Object.keys(S).find(k => S[k].zh === word)，
  //   语义是「第一个匹配」。这里保持同样的先到先得 —— 重名时后来的不覆盖。
  t.zhIdx = new Map();
  for (const k of Object.keys(S)) {
    const node = S[k];
    if (!node || !node.zh) continue;
    if (!t.zhIdx.has(node.zh)) t.zhIdx.set(node.zh, k);
  }
  _tblCache.set(S, t);
  return t;
}

/** 建表统计，给 bench / 诊断用 */
export function hwStats(S) {
  const t = tableOf(S);
  return { n: t.n, dim: t.dim };
}

/** 对象形式坐标 → Float64Array（顺序同 AXES）。给 hw 内核用。 */
function toArr(v) {
  const out = new Float64Array(DIM);
  for (let j = 0; j < DIM; j++) out[j] = v[AXES[j].key] || 0;
  return out;
}

/** 每个轴的值域都是 -1 ~ +1，0 表示说不清 */
const V = (abs, dyn, qty, spa, tmp, ent, dis, cmp, hum) => ({ abs, dyn, qty, spa, tmp, ent, dis, cmp, hum });

// ─────────────────────────── 锚点 ───────────────────────────

/**
 * 锚点：手工标的、坐标确定的义原。
 *
 * 标的原则 —— 只标「有区分意义」的，不追求标满：
 *   同一个父类下坐标一样的兄弟，标一个就够（一、二、三、十、百 都标成一样，纯属浪费）。
 *   真正要分开的才分别标（整数 vs 分数 —— 只差在离散性上）。
 *
 * 每条后面那句注释是「为什么这么标」，不是「它是什么」。
 *   右脑要追的时候，追的是这句话，不是那串数字。
 */
export const ANCHORS = {
  // ── 根与基础层（给数学层做参照系，不然数学义的坐标没有基准） ──
  'entity|实体': V(0, 0, 0, 1, 0, 1, 0, 0.5, 0),      // 能指认的东西，在空间里，独立存在
  'concept|概念': V(1, 0, 0, 0, 0, 0.5, 0, 0, 0),     // 抽象到底，不占空间不占时间
  'thing|万物': V(0, 0, 0, 0.5, 0, 1, 0, 0.3, 0),
  'event|事情': V(0.5, 1, 0, 0.3, 0.5, 0.7, 0, 0.3, 0),  // 事情是发生的，动态性拉满
  'attribute|属性': V(0.7, 0, 0, 0, 0, 0.2, 0, 0, 0),     // 属性不是独立的东西，是附着在别的东西上的
  'attribute_value|属性值': V(0.7, 0, 0.5, 0, 0, 0.3, 0, 0, 0),
  'space|空间': V(0.5, 0, 0, 1, 0, 0.8, 0, 0.3, 0),
  'time|时间': V(0.6, 0, 0, 0.3, 1, 0.8, 0, 0.3, 0),
  'matter|物质': V(0.1, 0, 0, 1, 0, 1, 0, 0.5, 0),
  'spirit|精神': V(1, 0, 0, 0, 0, 0.6, 0, 0, 0),
  'humanity|人文': V(0.8, 0, 0, 0, 0.3, 0.6, 0, 0.3, 1),  // 人文性只有这一支是正的
  'number|数': V(1, 0, 1, 0, 0, 0.8, 0.5, 0.3, 0),        // 纯符号、涉量、半离散
  'operation|运算': V(1, 1, 0.8, 0, 0, 0.3, 0, 0.3, 0),   // 运算不是东西，是干的事

  // ── 数学对象 ──
  'math_object|数学对象': V(0.9, 0, 0, 0, 0, 0.5, 0, 0.5, 0),
  // 「几何」是学科名，比任何一个具体图形都抽象 —— 给 0.5 会让「坐标」贴着它
  'geometry|几何': V(0.9, 0, 0, 0.7, 0, 0.6, 0, 0.5, 0),
  'location|位置': V(0.6, 0, 0.3, 1, 0, 0.9, 0.6, 0.2, 0),
  'direction|方向': V(0.7, 0, 0.2, 0.9, 0, 0.6, 0, 0.2, 0),    // 几何是能画出来的，抽象度比代数低
  'algebra|代数': V(0.9, 0, 0.5, 0, 0, 0.5, 0, 0.5, 0),

  // 几何里四个新词 —— 交点重心是空间里能指认的点，叉积点积是算出来的量
  'intersection_point|交点': V(0.3, 0, 0, 1, 0, 1, 1, 0.3, 0),
  'centroid|重心': V(0.3, 0, 0, 1, 0, 1, 1, 0.4, 0),
  'cross_product|叉积': V(0.6, 0.6, 0.8, 0.8, 0, 0.3, 0, 0.3, 0),
  'dot_product|点积': V(0.6, 0.6, 0.8, 0.8, 0, 0.3, 0, 0.3, 0),

  // 代数：式子是纯符号，方程比式子多一层「要求解」
  'expression|式子': V(1, 0, 0.5, 0, 0, 0.6, 0, 0.5, 0),
  'algebraic_expression|代数式': V(1, 0, 0.5, 0, 0, 0.6, 0, 0.5, 0),
  'integral_expression|整式': V(1, 0, 0.5, 0, 0, 0.6, 0, 0.5, 0),
  'monomial|单项式': V(1, 0, 0.5, 0, 0, 0.6, 0, 0.3, 0),   // 单项式是整式里最简的
  'polynomial|多项式': V(1, 0, 0.5, 0, 0, 0.6, 0, 0.7, 0),
  'inequality|不等式': V(1, 0, 0.5, 0, 0, 0.4, 0, 0.5, 0), // 不等式是关系，实体性低
  'equality|等式': V(1, 0, 0.5, 0, 0, 0.4, 0, 0.5, 0),
  'equation|方程': V(1, 0, 0.6, 0, 0, 0.5, 0, 0.5, 0),
  'integral_equation|整式方程': V(1, 0, 0.6, 0, 0, 0.5, 0, 0.5, 0),
  'linear_equation_one_variable|一元一次方程': V(1, 0, 0.7, 0, 0, 0.5, 0, 0.5, 0),
  'quadratic_equation_one_variable|一元二次方程': V(1, 0, 0.7, 0, 0, 0.5, 0, 0.6, 0),
  'discriminant|判别式': V(0.5, 0, 0.9, 0, 0, 0.4, 0, 0.4, 0),  // 是个算出来的量，不是关系
  'function|函数': V(1, 0.3, 0.5, 0, 0, 0.3, 0, 0.5, 0),         // 函数是一种对应关系
  'linear_function|一次函数': V(1, 0.3, 0.6, 0, 0, 0.3, 0, 0.5, 0),
  'quadratic_function|二次函数': V(1, 0.3, 0.6, 0, 0, 0.3, 0, 0.6, 0),
  'equation_system|方程组': V(1, 0, 0.7, 0, 0, 0.5, 0, 0.8, 0),  // 方程组是几个方程拼的
  'linear_system_two_variables|二元一次方程组': V(1, 0, 0.7, 0, 0, 0.5, 0, 0.8, 0),
  'coefficient|系数': V(0.8, 0, 1, 0, 0, 0.5, 0, 0.3, 0),        // 系数是数，附在项上
  'perfect_square|完全平方': V(0.9, 0, 0.7, 0, 0, 0.5, 0, 0.4, 0),

  // ── 运算 ──
  'increment|加一': V(1, 1, 1, 0, 0, 0.3, 1, 0.3, 0),
  'carry|进位': V(0.8, 1, 1, 0, 0, 0.4, 1, 0.3, 0),
  'exponentiation|乘方': V(1, 1, 1, 0, 0, 0.3, 0, 0.3, 0),
  'square|平方': V(1, 1, 1, 0, 0, 0.3, 0, 0.3, 0),
  'square_root|开方': V(1, 1, 1, 0, 0, 0.3, 0, 0.3, 0),
  'root_value|方根': V(0.9, 0, 1, 0, 0, 0.6, 0, 0.3, 0),   // 方根是开方的结果，不是动作
  'subtraction|减法': V(1, 1, 0.9, 0, 0, 0.3, 0, 0.3, 0),
  'division|除法': V(1, 1, 0.9, 0, 0, 0.3, 0, 0.3, 0),

  // 代数方法：给式子改写，不是给数算数 —— 数量性比算术运算低一档
  'algebraic_method|代数方法': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.3, 0),
  'transposition|移项': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.3, 0),
  'combining_like_terms|合并同类项': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.4, 0),
  'completing_the_square|配方': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.4, 0),
  'elimination|消元': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.4, 0),
  'substitution|代入': V(1, 1, 0.5, 0, 0, 0.2, 0, 0.3, 0),
  'rationalization|有理化': V(1, 1, 0.6, 0, 0, 0.2, 0, 0.4, 0),

  // ── 数（只标要分开的，一二十百千这些标一个代表就够） ──
  'quantity|数量': V(0.7, 0, 1, 0.2, 0, 0.7, 0, 0.3, 0),
  'quantity_relation|数量关系': V(1, 0, 1, 0, 0, 0.3, 0, 0.3, 0),
  'complex_number|复数': V(1, 0, 1, 0, 0, 0.8, 0.5, 0.3, 0),
  'real_number|实数': V(1, 0, 1, 0, 0, 0.8, 0.5, 0.3, 0),
  'rational_number|有理数': V(1, 0, 1, 0, 0, 0.8, 0.5, 0.3, 0),
  'integer|整数': V(1, 0, 1, 0, 0, 0.8, 1, 0.3, 0),        // 离散性拉满 —— 一个一个数得清
  'natural_number|自然数': V(1, 0, 1, 0, 0, 0.8, 1, 0.3, 0),
  'fraction|分数': V(1, 0, 1, 0, 0, 0.8, 0, 0.3, 0),       // 连续可细分，离散性为 0
  'decimal|小数': V(1, 0, 1, 0, 0, 0.8, 0, 0.3, 0),
  'irrational_number|无理数': V(1, 0, 1, 0, 0, 0.8, 0, 0.3, 0),
  'number_system|进制': V(1, 0, 1, 0, 0, 0.5, 1, 0.4, 0),
  'opposite_number|相反数': V(1, 0, 1, 0, 0, 0.5, 0, 0.3, 0),
  'number_field|数域': V(1, 0, 1, 0, 0, 0.6, 0, 0.6, 0),
  'radical_sign|根号': V(0.8, 0, 1, 0, 0, 0.7, 0, 0.3, 0),  // 根号是个符号，能指认
};

// ─────────────────────────── 字面偏移 ───────────────────────────

/**
 * 字的语义偏移。
 *
 * 为什么要有这个：
 *   库里没有的词（「分母」「坐标」「借位」）算不出坐标 —— 它们没有父链可以继承。
 *   只能从字面上读：「分」暗示涉量，「母」暗示是个东西。
 *
 * 这张表是这一层唯一「不精确」的地方，得说清：
 *   它不是词典，是倾向。命中一个字加一点偏移，不命中就不加。
 *   所以召回来的东西是「候选」，不是「答案」—— 候选要交右脑判。
 */
export const CHAR_HINTS = {
  // 涉及数量
  分: { qty: 0.5, cmp: 0.2 },
  数: { qty: 0.5 },
  量: { qty: 0.4 },
  值: { qty: 0.4 },
  比: { qty: 0.3 },
  率: { qty: 0.3 },
  度: { qty: 0.3 },
  积: { qty: 0.3, dyn: 0.3 },
  和: { qty: 0.3 },
  差: { qty: 0.3 },
  // 是一个独立的东西
  母: { ent: 0.1 },
  子: { ent: 0.1 },
  点: { spa: 0.5, ent: 0.3 },
  线: { spa: 0.6, ent: 0.4 },
  面: { spa: 0.6, ent: 0.4 },
  形: { spa: 0.6, ent: 0.4 },
  体: { spa: 0.5, ent: 0.5 },
  角: { spa: 0.5, ent: 0.4 },
  心: { spa: 0.4, ent: 0.4 },
  // 是一个动作
  法: { dyn: 0.5 },
  化: { dyn: 0.5 },
  算: { dyn: 0.5, qty: 0.3 },
  解: { dyn: 0.4 },
  求: { dyn: 0.4 },
  移: { dyn: 0.5 },
  合: { dyn: 0.4, cmp: 0.3 },
  消: { dyn: 0.5 },
  代: { dyn: 0.4 },
  配: { dyn: 0.4 },
  // 纯符号
  式: { abs: 0.5 },
  符: { abs: 0.5 },
  号: { abs: 0.4 },
  则: { abs: 0.5 },
  理: { abs: 0.5 },
  // 离散 / 复合
  位: { dis: 0.3, spa: 0.4 },
  个: { dis: 0.4 },
  组: { cmp: 0.5 },
  系: { cmp: 0.4 },
  方: { cmp: 0.3 },
  // 空间 —— 「坐标」的「坐」「标」都不在库里任何一个义原名里，
  //   不加这两个字，「坐标」的坐标就只剩底子，召回必然跑到「数学对象」上去。
  坐: { spa: 0.7, ent: 0.1 },
  标: { spa: 0.3, ent: 0.1 },
  向: { spa: 0.4 },
  方_向: { spa: 0.4 },
  // 算术动作 —— 「借位」是「进位」的对偶，
  //   不给「借」加动态性和数量性，它就跟「进位」差了一个轴的距离。
  借: { dyn: 0.5, qty: 0.5 },
  进: { dyn: 0.5, qty: 0.5 },
  退: { dyn: 0.5, qty: 0.5 },
};

// ─────────────────────────── 算坐标 ───────────────────────────

const ZERO = () => V(0, 0, 0, 0, 0, 0, 0, 0, 0);

function addInto(target, delta, w = 1) {
  for (const a of AXES) target[a.key] += (delta[a.key] || 0) * w;
  return target;
}

function clamp(v) {
  return V(...AXES.map(a => {
    const x = v[a.key];
    if (x > 1) return 1;
    if (x < -1) return -1;
    return x;
  }));
}

/**
 * 一个义原的坐标。
 *
 * 三件事叠起来：
 *   ① 自己是锚点 → 直接用
 *   ② 不是锚点 → 从最近的锚点祖先继承，每往下走一层，抽象度 +0.05、复合性 +0.1
 *      理由：子类总比父类更具体、更复合 —— 这是分类学的方向，不是猜的。
 *   ③ 不管哪种，都再吃一遍字面偏移（锚点也吃，但权重低）
 *
 * 传 cache 避免重复算父链。
 */
export function vecOf(key, S, cache = new Map()) {
  if (cache.has(key)) return cache.get(key);

  const node = S[key];
  if (!node) { cache.set(key, ZERO()); return ZERO(); }

  let v;
  if (ANCHORS[key]) {
    v = { ...ANCHORS[key] };
    // 锚点也吃一点字面偏移，权重 0.3 —— 锚点是手标的，字面只做微调
    v = addInto(v, charDelta(node.zh || key.split('|')[1] || ''), 0.3);
  } else {
    // 找最近的锚点祖先
    const up = node.up || [];
    let base = null;
    for (const u of up) {
      const bv = vecOf(u, S, cache);
      if (!base) base = bv;
    }
    v = base ? { ...base } : ZERO();
    // 每往下走一层：更具体、更复合
    if (base) { v.abs -= 0.05; v.cmp += 0.1; }
    v = addInto(v, charDelta(node.zh || key.split('|')[1] || ''), 1);
  }

  v = clamp(v);
  cache.set(key, v);
  return v;
}

function charDelta(word) {
  const d = ZERO();
  for (const ch of String(word)) {
    const h = CHAR_HINTS[ch];
    if (h) addInto(d, h, 1);
  }
  return d;
}

/**
 * 库里没有的词，从字面凑一个坐标。
 *   「分母」= 「分」的偏移 + 「母」的偏移 + 一个抽象名词的底子
 *   底子取「概念」—— 因为不知道它是什么的时候，最保守的假设是「一个概念」。
 */
export function vecOfWord(word, S) {
  // 底子不能取「概念」。
  //   「概念」是 abs=1 的纯抽象，拿它当底子，任何新词一上来就贴在
  //   「单项式」「式子」「整式」那一堆纯符号义原上 —— 因为数学层里
  //   一半义原都是 abs=1。
  //   底子取中性：半抽象、半实体，九个轴都在 0 附近，让字面偏移说了算。
  const v = V(0.5, 0, 0, 0, 0, 0.3, 0, 0, 0);
  addInto(v, charDelta(word), 1);
  return clamp(v);
}

// ─────────────────────────── 召回 ───────────────────────────

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const ax of AXES) {
    const x = a[ax.key], y = b[ax.key];
    dot += x * y; na += x * x; nb += y * y;
  }
  if (na === 0 || nb === 0) return 0;
  return dot / Math.sqrt(na * nb);
}

/**
 * 召回：给一个坐标，返回最像的几个义原。
 *
 * 只在数学层里找 —— 3230 个义原全找的话，100 个数学义原会被 2000 多个
 * 政经概念淹掉，因为政经概念坐标都挤在「纯抽象」那一块。
 */
export function nearest(vec, S, opts = {}) {
  const n = opts.n || 5;
  const minScore = opts.minScore == null ? 0.9 : opts.minScore;
  const pool = opts.pool || mathPool(S);
  // 2026-12-01：走预建表。
  //   原来是 `vecOf(k, S, cache)` —— cache 由调用方传，不传就是新建的 Map，
  //   于是池子里 705 个词的坐标链每轮都要重算一遍。
  //   表里已经是算好的坐标，这里只做数组读 + 点积。
  const t = tableOf(S);
  const q = toArr(vec);
  const buf = new Float64Array(DIM);

  const scored = [];
  for (const k of pool) {
    const i = t.idx.get(k);
    if (i === undefined) continue;
    const s = hw.cosineHW(q, hw.vecAt(t, i, buf));
    if (s >= minScore) scored.push({ key: k, zh: (S[k] && S[k].zh) || k, score: s });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, n);
}

/**
 * 数学层：数学对象子树 + 运算子树 + 数子树（去重）
 *
 * 2026-12-01：加 WeakMap 缓存。
 *   原来每次调用都做一遍全库遍历 + 四棵子树 walk —— 4361 条上量出来 1.94 ms，
 *   而 recall 每次都调它一次。池子只跟库内容有关，跟查询词无关，缓存是白拿的。
 *   和 tableOf 一样按对象引用判断：库是只读的，引用不变就等于内容不变。
 */
const _poolCache = new WeakMap();

export function mathPool(S) {
  const hit = _poolCache.get(S);
  if (hit) return hit;
  const kids = {};
  for (const [k, v] of Object.entries(S)) {
    if (!v || !v.up) continue;
    for (const u of v.up) (kids[u] = kids[u] || []).push(k);
  }
  const seen = new Set();
  const walk = k => {
    if (seen.has(k)) return;
    seen.add(k);
    for (const c of kids[k] || []) walk(c);
  };
  // 空间子树也要收 —— 「坐标」该召回的是「位置」「方向」，
  //   这两个挂在 space|空间 下，不收进来就永远找不到它们。
  //
  //   但方位词不收：前、下、中位、东、外、内、周围、西 这八个也是空间的子类，
  //   收进来之后「坐标」的同类变成了「中位、前、下、外、内」——
  //   它们是方位，不是数学对象。谁离谁近由坐标算，可「该不该在池子里」
  //   是范围问题，得人来定。范围定错了，算得再准也是错的。
  const SPACE_SKIP = new Set(['前', '下', '中位', '东', '外', '内', '周围', '西']);
  for (const r of ['math_object|数学对象', 'operation|运算', 'number|数', 'space|空间']) {
    if (S[r]) walk(r);
  }
  const out = [...seen].filter(k => !SPACE_SKIP.has((S[k] && S[k].zh) || ''));
  _poolCache.set(S, out);
  return out;
}

/**
 * 对偶表。
 *
 * 为什么必须单列一张表：
 *   「分母」和「分子」在向量空间里几乎重合 —— 都是「分」字头加一个名词尾。
 *   但它们的真实关系是对偶，不是相似。向量只能说「它俩像」，
 *   说不出「它俩是一对，方向相反」。对偶是符号关系，只能靠规则。
 */
const DUAL_OF = {
  母: '子', 子: '母',
  进: '借', 借: '进',
  加: '减', 减: '加',
  乘: '除', 除: '乘',
  正: '负', 负: '正',
  上: '下', 下: '上',
  内: '外', 外: '内',
  左: '右', 右: '左',
  大: '小', 小: '大',
};

const lastChar = w => String(w).slice(-1);
const shareChar = (a, b) => [...new Set(String(a))].some(ch => String(b).includes(ch));

/** 两个词的字面接近度：共字占比高的、长度接近的，排在前面。
 *
 *  只看「有没有共字」不够 —— 「分母」和「分数」「分数幂方程」都共一个「分」，
 *  但不排的话谁先进池子谁第一，问「分母是什么」会先召回「分数幂方程」。
 *  长度差也是判据：「分数」跟「分母」一样长，「分数幂方程」多四个字，
 *  前者明显更像。两条都朝同一个方向，直接相加。
 */
function literalScore(a, b) {
  const A = [...String(a)], B = [...String(b)];
  const setB = new Set(B);
  let common = 0, samePos = 0;
  for (let i = 0; i < A.length; i++) {
    if (setB.has(A[i])) common++;
    if (B[i] === A[i]) samePos++;
  }
  if (!common) return -Infinity;
  const ratio = common / Math.max(A.length, B.length);
  // 同位置的字算得更重：「分母」和「分数」都在开头共一个「分」，
  //   而「微分」的「分」在结尾 —— 前者才像同一个词族，后者只是碰巧含这个字。
  return ratio * 10 + samePos * 2 - Math.abs(A.length - B.length);
}

/** 欧氏距离。稀疏坐标下比余弦靠谱 —— 余弦对一堆共享的 0 也会给高分。 */
export function euclid(a, b) {
  let s = 0;
  for (const ax of AXES) {
    const d = (a[ax.key] || 0) - (b[ax.key] || 0);
    s += d * d;
  }
  return Math.sqrt(s);
}

/**
 * 左脑的对外接口：给一个词，召回库里最像的几个义原。
 *
 * 三层，按顺序，前一层有结果就不看后一层：
 *   ① 字面 —— 同类里共字的。「分母」在数量类里找含「分」的 → 分数、分子。
 *      纯符号，0 次浮点运算，命中率最高。这才是主力。
 *   ② 对偶 —— 尾字对偶的。母↔子、进↔借。向量表达不了，只能靠表。
 *   ③ 向量 —— 前两层都没结果时，在类内按坐标找最近的。兜底。
 *
 * 必须先分类再找。
 *   不分类直接在 83 个义原里按坐标找，就是最早那三次全错的原因：
 *   「分母」召回到「单项式」、「借位」召回到「数学对象」——
 *   因为它们全是 abs=1 的纯符号，坐标几乎一样，谁都能贴上去。
 *   先划到「数量类」「动作类」里，池子从 83 缩到十几个，才有意义。
 *
 * 注意返回里的 why ——
 *   每条候选都记着它是怎么来的（字面 / 对偶 / 向量）。
 *   向量召回的那条最不可靠，右脑看到 why='向量' 就该多留个心眼。
 */
export function recall(word, S, opts = {}) {
  const n = opts.n || 6;
  const pool = opts.pool || mathPool(S);
  const zhOf = k => (S[k] && S[k].zh) || k;
  const inLibKey = pool.find(k => zhOf(k) === word);
  const c = classify(word, S);

  // 类内池 —— 只在同一个大类里找，这是关键的一步收窄
  const clsCache = opts.clsCache || new Map();
  const clsOf = w => {
    if (!clsCache.has(w)) clsCache.set(w, classify(w, S).cls);
    return clsCache.get(w);
  };
  const same = pool.filter(k => zhOf(k) !== word && clsOf(zhOf(k)) === c.cls);

  const out = [];
  const push = (k, why, score) => {
    if (out.some(x => x.key === k)) return;
    out.push({ key: k, zh: zhOf(k), why, score });
  };

  // ① 字面 —— 同类里共字的，按接近度排序后再进候选。
  //   候选把查询词整个包住时（「去分母」⊃「分母」），它是查询词的复合词，
  //   不是查询词本身。问「分母是什么」答「去分母」，字面上最像，语义上答偏了 ——
  //   直接排除，不降权：留着它当候选，读者还是会被带跑。
  const lit = same
    .filter(k => shareChar(word, zhOf(k)))
    .filter(k => {
      const z = zhOf(k);
      return !(z.length > word.length && z.includes(word));
    })
    .map(k => ({ k, s: literalScore(word, zhOf(k)) }))
    .sort((a, b) => b.s - a.s);
  for (const { k } of lit) push(k, '字面', 3);

  // ② 对偶
  const dual = DUAL_OF[lastChar(word)];
  if (dual) for (const k of same) if (lastChar(zhOf(k)) === dual) push(k, '对偶', 2);

  // ③ 向量兜底
  //   2026-12-01：改走预建表。
  //   `same` 通常上百条，原来每条都 vecOf 递归建链（cache 是新建的 Map，
  //   等于每条词都把它的祖先链重算一遍）。表里现成的，只做数组读。
  const t = tableOf(S);
  const vArr = (inLibKey && t.idx.has(inLibKey))
    ? hw.vecAt(t, t.idx.get(inLibKey))
    : toArr(vecOfWord(word, S));
  const buf = new Float64Array(DIM);
  const rest = same
    .filter(k => !out.some(x => x.key === k))
    .map(k => {
      const i = t.idx.get(k);
      return i === undefined ? { k, d: Infinity } : { k, d: hw.euclidHW(vArr, hw.vecAt(t, i, buf)) };
    })
    .sort((a, b) => a.d - b.d)
    .slice(0, Math.max(0, n - out.length));
  for (const r of rest) push(r.k, '向量', 1);

  // vec 保持对象形式：它是公开返回字段，调用方可能按 key 取轴。
  const vecObj = {};
  for (let j = 0; j < DIM; j++) vecObj[AXES[j].key] = vArr[j];
  return { word, cls: c.cls, inLib: !!inLibKey, vec: vecObj, hits: out.slice(0, n) };
}

/** 把一个坐标翻译成人话 —— 右脑追问「为什么是它」的时候用 */
export function explainVec(v) {
  return AXES
    .filter(a => Math.abs(v[a.key]) >= 0.3)
    .map(a => `${a.zh}${v[a.key] > 0 ? '+' : '-'}${Math.abs(v[a.key]).toFixed(1)}（${v[a.key] > 0 ? a.pos : a.neg}）`)
    .join('，') || '九个轴上都接近 0，说不清';
}

// ─────────────────────────── 粗分类 ───────────────────────────

/**
 * 左脑只该干这一件事：给一个词，说出它大致是哪一类。
 *
 * 为什么只到「类」不到「具体义原」：
 *   试过让它直接吐候选，三个验收词只对一个 ——
 *     「坐标」→ 几何/交点 ✅ 方向对
 *     「借位」→ 叉积/点积 ❌ 该是「进位」
 *     「分母」→ 单项式   ❌ 该是「分数」「分子」
 *   失败不是参数没调好，是方法的上限：
 *     「位」在「坐标」里是空间位置，在「进位」里是数位 ——
 *     同一个字在不同词里意思不同，字表分不出来，再怎么调都分不出来。
 *
 *   所以退一步：向量只定大类，具体是哪个义原交给符号层
 *   （字面 + 对偶 + 共现），那才是符号该干的活。
 *   这就是「符号为主、向量为辅」的具体形态 —— 向量划范围，符号在范围里挑。
 */
export function classify(word, S) {
  // 库里有就走锚点/父链，没有才按字面凑 ——
  //   一开始这里一律用 vecOfWord，结果「配方」在库里明明有锚点，
  //   却被当成生词按字面算，判成了实体类。库里有的词必须走 vecOf。
  //
  //   2026-12-01：库里有的词改走预建表。
  //   原来是 Object.keys(S).find(...) 线性扫 + vecOf 递归建链，
  //   recall 对池子里每个词都调一次 classify，整体是 O(n²)。
  //   建表版一次算完 4361 条，这里退化成两次 Map 查 + 一次 9 轴扫描。
  //
  //   判定顺序必须和原版逐位一致，否则同一个词两版给出不同大类 ——
  //   collide_vec 的 120 词逐词对撞就是钉这个的。
  const t = tableOf(S);
  const key = t.zhIdx.get(word);
  if (key !== undefined) {
    const v = hw.vecAt(t, t.idx.get(key));
    const axis = hw.argmaxClass(hw.classifyScoresHW(v));
    // 转回对象形式。调用方（recall / viewOf）现在不用 vec，
    //   但它是公开返回字段，删掉会静默改变别人的行为 —— 保留，代价是 9 次赋值。
    const vecObj = {};
    for (let j = 0; j < DIM; j++) vecObj[AXES[j].key] = v[j];
    return {
      word,
      cls: axis ? CLASS_ZH[axis] : '说不清',
      axis: axis || null,
      value: axis ? v[AXIS_POS[axis]] : 0,
      vec: vecObj,
    };
  }

  // 生词：库里没有，只能按字面凑。这条路不建表 —— 生词不在表里，
  //   而按字面凑的坐标不影响任何已有词的分类结果。
  const v = vecOfWord(word, S);
  // 最显著的轴决定大类。
  //   「实体性」排最后 —— 它几乎没有区分度：只要是名词，实体性都是正的，
  //   拿它当大类，什么词都会判成「实体类」。它是兜底，不是首选。
  const order = ['spa', 'dyn', 'qty', 'dis', 'cmp', 'tmp', 'hum', 'abs', 'ent'];
  let best = null;
  for (const key of order) {
    const val = v[key];
    if (Math.abs(val) < 0.3) continue;
    if (!best || Math.abs(val) > Math.abs(best.value)) best = { axis: key, value: val };
  }
  return {
    word,
    cls: best ? CLASS_ZH[best.axis] : '说不清',
    axis: best ? best.axis : null,
    value: best ? best.value : 0,
    vec: v,
  };
}

// ─────────────────────────── 可能性 ───────────────────────────

/**
 * 左脑的本职：给可能性，不给答案。
 *
 * 定位（这一句要记牢）：
 *   右脑管确定性 —— 能判的，给「是」「不是」「归在哪」「凭什么」。
 *   左脑管可能性 —— 判不了的，给「它可能是哪一类东西、可能像谁」。
 *   两条路是并列的，不是主次。右脑判不了就退到一边，由左脑接管整个回答，
 *   而不是右脑说完「不知道」、左脑在后面补一句。
 *
 * 为什么可能性要摆成一张单子，不能压成一句话：
 *   压成「它跟分数共用同一个字」，「可能性」就退化成了「一条提示」——
 *   读者拿到的还是一个点，不是一个空间。
 *   摆成单子，读者能自己看：大类是什么、同类有谁、哪条是词表给的、哪条是字面凑的。
 *
 * 左脑不知道的事，一个字都不说：
 *   「分母」和「分数」共用「分」字，这是事实。
 *   「分母是分数的一部分」，这是关系，左脑不知道 —— 它没有「部分」这个轴。
 *   所以只说前者。把后者说出来，就是拿可能性冒充确定性。
 */
/**
 * 判断节点的左脑视图。
 *
 * 定位（2026-11-10 06:43 主人定，跟之前两版都不一样）：
 *   不是「右脑判不了才让左脑进场」，也不是按产出类型分工（右脑管确定性、左脑管可能性）。
 *   是 —— 在每一个判断节点上，两方一起看，对答案。
 *   右脑做判断时，左脑同时给出「这一带还有谁」，
 *   让右脑看到除了它选的那个之外，还有别的可能。
 *
 * 为什么必须在判断的时候看，而不是判完之后看：
 *   判完之后再看，右脑已经定了。左脑这时候说话只能当附注 ——
 *   「你选的是 X，顺便一提它旁边还有 Y」，改变不了任何东西。
 *   在判断的时候看，右脑手里还握着候选，左脑给的视野能真的改变它的决定。
 *
 * 左脑不替右脑决定。
 *   它给的只是「这一带」，不是「应该是这个」——
 *   向量召回说不出为什么，替右脑决定就是把猜测升格成判断。
 *   所以 viewOf 只返回视野，返回里没有「建议选谁」这种字段。
 *
 * 跟 possibilities 的差别：
 *   possibilities 是给读者看的（要组文案、要分有据/没据）；
 *   viewOf 是给判断节点看的（只要数据，不组句子）。
 */
export function viewOf(word, S, opts = {}) {
  // 两条路，按覆盖范围分，不按词分。
  //
  //   数学层（有数学字的）：9 轴 + 50 锚点 + 字表。锚点够、字表准，坐标可信。
  //   全库层（其余所有词）：9 轴不能用 ——
  //     「比」被判数量轴，可库里带「比」的词一半是国名；
  //     「值」被判数量轴，可带「值」的多是「XX值」属性构造；
  //     3180 个非数学义原没有锚点，坐标全塌在原点。
  //   全库层改用两样不依赖锚点的东西：上位链（结构）+ 词形（整词共 > 核字共）。
  //
  //   不在数学层硬改 9 轴，是因为那会毁掉数学层现有的准确度；
  //   也不假装全库层有「大类」—— 全库的类是错的，硬给就是撒谎。
  // 范围判据：两条并集。
  //   ① 字表命中 —— 数学层的字面习惯（「通分」「约分」的「分」）
  //   ② 桥接义原落在数学义原池里 —— 语义层面的确认（「分数」→ 分数|分数）
  // 只用①会把「房子」「法律」「金子」误判进来（「子」「法」在字表里）；
  // 只用②会漏「坐标」（HowNet 把它桥到「图像」去了）。两条并用。
  let inScope = [...String(word)].some(ch => CHAR_HINTS[ch]);
  // 桥能说话时以桥为准 —— 字表只是字面猜测，sensesOf 的 root 是词义确认。
  //   有 root 落在数学义原池里 → 在范围（「分数」→ 分数|分数）
  //   有 root 但一个都不在池里  → 不在范围（「房子」→ 房屋|房屋）
  //   没有 root（词没登录）      → 保留字表判断
  if (opts.sl && typeof opts.sl.sensesOf === 'function') {
    try {
      const arr = opts.sl.sensesOf(word) || [];
      const roots = [...new Set(arr.map(x => x.root).filter(Boolean))];
      if (roots.length) {
        const mk = new Set(mathPool(S));
        inScope = roots.some(rt => mk.has(rt));
      }
    } catch (e) { /* 桥不通就用字表判断 */ }
  }
  if (!inScope) {
    const f = fullView(word, S, { n: opts.n || 5, bridge: opts.bridge, sl: opts.sl, depth: opts.depth });
    return {
      inScope: false,
      mode: 'full',
      // 9 轴那几个字段保持 null：全库层没有可信坐标，不给假数据
      cls: null,
      axis: null,
      value: null,
      zone: f.zone,
      // 义原区：落在哪些义原上 + 各自上位链
      senses: f.senses,
      // 词本身是义原时的上位链
      up: f.up,
      // 语言区：字面线索（桥通了就是空的）
      near: f.near,
      hasSay: f.hasSay,
    };
  }
  const c = classify(word, S);
  const r = recall(word, S, { n: opts.n || 5 });
  // 数学词也跑两区 —— 分区不是「数学词只走 9 轴」。
  //   9 轴说它在坐标系里的位置，语言区说它有哪些义项。
  //   两样一起给，判断节点才有得对答案。
  let f = { senses: [], up: [], lex: { senses: [], compose: [], share: [] } };
  try { f = fullView(word, S, { n: opts.n || 5, sl: opts.sl, depth: opts.depth }); } catch (e) { /* 拿不到就不给 */ }
  return {
    inScope: true,
    mode: 'axis',
    zone: f.zone || null,
    cls: c.cls,
    axis: c.axis,
    value: c.value,
    // 语言区 + 义原区
    senses: f.senses || [],
    up: f.up || [],
    lex: f.lex || null,
    // 9 轴的「这一带」
    near: r.hits.map(h => ({ zh: h.zh, why: h.why })),
  };
}

export function possibilities(word, S, opts = {}) {
  // 先看这个词归不归左脑管。
  //   左脑只覆盖数学层（100 个义原），别的领域它一个字都不知道。
  //   「螺丝刀」拿进来，它会在数学池里找到「数学对象」「单项式」——
  //   全是胡扯，而且看起来煞有介事。
  //   判据：词里有没有一个数学字（CHAR_HINTS 里的）。一个都没有，就不作声。
  //   这不是保守，是范围 —— 超出覆盖范围还硬给可能性，比不给坏得多。
  // 范围判据：两条并集。
  //   ① 字表命中 —— 数学层的字面习惯（「通分」「约分」的「分」）
  //   ② 桥接义原落在数学义原池里 —— 语义层面的确认（「分数」→ 分数|分数）
  // 只用①会把「房子」「法律」「金子」误判进来（「子」「法」在字表里）；
  // 只用②会漏「坐标」（HowNet 把它桥到「图像」去了）。两条并用。
  let inScope = [...String(word)].some(ch => CHAR_HINTS[ch]);
  // 桥能说话时以桥为准 —— 字表只是字面猜测，sensesOf 的 root 是词义确认。
  //   有 root 落在数学义原池里 → 在范围（「分数」→ 分数|分数）
  //   有 root 但一个都不在池里  → 不在范围（「房子」→ 房屋|房屋）
  //   没有 root（词没登录）      → 保留字表判断
  if (opts.sl && typeof opts.sl.sensesOf === 'function') {
    try {
      const arr = opts.sl.sensesOf(word) || [];
      const roots = [...new Set(arr.map(x => x.root).filter(Boolean))];
      if (roots.length) {
        const mk = new Set(mathPool(S));
        inScope = roots.some(rt => mk.has(rt));
      }
    } catch (e) { /* 桥不通就用字表判断 */ }
  }
  if (!inScope) {
    return { word, inScope: false, cls: null, axisZh: null, value: 0, cands: [], mates: [] };
  }

  const c = classify(word, S);
  const r = recall(word, S, { n: opts.n || 5 });
  const ax = AXES.find(a => a.key === c.axis);
  // 同类里有谁 —— 「坐标」在空间类里，同类是交点、重心、位置、方向。
  //   这一条比单个候选更有用：它说的是「这个词该往哪个区域找」。
  const zhOf = k => (S[k] && S[k].zh) || k;
  const pool = opts.pool || mathPool(S);
  const v = S[Object.keys(S).find(k => S[k] && S[k].zh === word)]
    ? vecOf(Object.keys(S).find(k => S[k] && S[k].zh === word), S)
    : vecOfWord(word, S);
  const cache = opts.cache || new Map();
  const candSet = new Set(r.hits.map(h => h.zh));
  // 同类按距离排，不按池子顺序。
  //   池子顺序是「数→数量→动量→…」这种遍历序，跟相关性没关系。
  //   按距离排，「借位」的同类第一个就是「进位」，「分母」的第一个是「分数」——
  //   这才是「该往哪个区域找」。
  //   候选里已经有的不再列一遍：同一件事说两遍，读者会以为信息量更大。
  const mates = pool
    .filter(k => zhOf(k) !== word && classify(zhOf(k), S).cls === c.cls && !candSet.has(zhOf(k)))
    .map(k => ({ zh: zhOf(k), d: euclid(v, vecOf(k, S, cache)) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 6)
    .map(x => x.zh);

  // 合并成一栏「这一带最近的是谁」。
  //   分两栏（候选 / 同类）读者要自己拼，而且两栏的边界是我定的，不是他关心的。
  //   他关心的是「该往哪儿找」—— 一个列表就够，有据的排前面。
  // 有据 = 字面或对偶 —— 这两条能指给人看（共用字、尾字成对）。
  //   向量召回说不出为什么，所以不算有据。
  //   注意 recall 的 hits 里没有 solid 字段，只有 why，得现算。
  const isSolid = h => h.why === '字面' || h.why === '对偶';
  const solidList = r.hits.filter(isSolid).map(h => ({ zh: h.zh, solid: true }));
  const softList = r.hits.filter(h => !isSolid(h)).map(h => ({ zh: h.zh, solid: false }));
  const seenZh = new Set([...solidList, ...softList].map(x => x.zh));
  const near = [...solidList, ...softList, ...mates.filter(z => !seenZh.has(z)).map(z => ({ zh: z, solid: false }))]
    .slice(0, 5);

  return {
    word,
    inScope: true,
    near,
    cls: c.cls,
    axisZh: ax ? ax.zh : null,
    axisPos: ax ? ax.pos : null,
    value: c.value,
    // 候选按来路排：字面 > 对偶 > 向量。
    //   来路就是把握度 —— 共用字是能指给人看的依据，向量说不出为什么。
    cands: r.hits.map(h => ({
      zh: h.zh,
      why: h.why,
      // 字面：共用字，能指出来；对偶：尾字成对，也能指出来；向量：说不出为什么
      solid: h.why === '字面' || h.why === '对偶',
    })),
    mates,
  };
}

// ─────────────────────────────────────────────
// 全库视野：数学层之外的词，左脑靠什么说话
//
// 9 轴靠「字表 + 50 个锚点」，这两样都是照数学层裁的。
// 扩到 3230 个义原后两样全废：
//   「比」被判数量轴，可库里 19 个带「比」的词有 6 个是国名
//   「值」被判数量轴，可 93 个带「值」的词多是「XX值」属性构造
//   3180 个非数学义原没有锚点，坐标全塌在原点（abs 0.5）
//
// 全库不能靠坐标。不依赖锚点的只剩两样：
//   ① 上位链 —— HowNet 的 up 就是现成的「这一带」
//   ② 词形   —— 整词共 > 核字共；通用字共等于没共
//
// 共字的把握度不靠手写前后缀表，靠 IDF：
//   「子」全库几百个词（idf 低）→ 共它没意义
//   「果」全库十来个词（idf 高）→ 共它就是线索
// 这样「师」不会被误当后缀杀掉（老师/教师/厨师 确实是一带）。
// ─────────────────────────────────────────────

const _idx = new WeakMap();
/** 词表字频缓存（key 是词表数组本身，按池隔离） */
const _zhIdx = new WeakMap();

/** 全库字频表（按 S 缓存，只算一次） */
function charIndex(S) {
  let e = _idx.get(S);
  if (e) return e;
  const zhAll = [];
  for (const k of Object.keys(S)) {
    const z = S[k] && S[k].zh;
    if (z) zhAll.push(z);
  }
  const df = new Map();
  for (const z of zhAll) for (const ch of new Set(z)) df.set(ch, (df.get(ch) || 0) + 1);
  const N = zhAll.length;
  e = { zhAll, df, N };
  _idx.set(S, e);
  return e;
}

/**
 * 沿 up 链往上，取有中文名的祖先 —— HowNet 现成的「这一带」
 * 传 key（形如 human|人）直接走，传中文名则先查。
 */
export function upChain(word, S, depth = 3) {
  const key = S[word] ? word : Object.keys(S).find(k => S[k] && S[k].zh === word);
  if (!key) return { inLib: false, chain: [] };
  const chain = [];
  let cur = key;
  for (let i = 0; i < depth; i++) {
    const ups = (S[cur] && S[cur].up) || [];
    if (!ups.length) break;
    cur = ups[0];
    const z = S[cur] && S[cur].zh;
    if (z) chain.push(z);
  }
  return { inLib: true, chain };
}

/**
 * 语言区共字召回 —— 在词表上跑，不在义原库上跑。
 *
 * 义原库 3230 个义原名里没有「师」「桌」「刀」。拿词面去共它，
 * 「老师」就只能共到「老挝」—— 那不是语言区，那是串区。
 * 词表 13.3 万词条里「小学老师」「中学老师」「大学老师」都在，
 * 整词共一次就够，「老挝」根本不进来。
 *
 * 三档，按把握度降：
 *   整词共（连续 ≥2 字）—— 「小学老师」含「老师」，这是结构证据
 *   core 共（构词中心语素）—— 整词共不够时救场：「金子」整词共为 0，
 *                              靠 core「金」共到纯金/筹集资金，不让「子」带偏
 *   单字共 —— 最后兜底，IDF 压住「子」「老」这类高频缀
 */
export function shareChars(word, S, opts = {}) {
  const n = opts.n || 6;
  const minWhole = opts.minWhole ?? 3;
  const sl = opts.sl;
  const pool = (sl && typeof sl.zhWords === 'function') ? sl.zhWords() : null;
  if (!pool || !pool.length) return _shareCharsOnSememes(word, S, opts);

  let idx = _zhIdx.get(pool);
  if (!idx) {
    const df = new Map();
    for (const z of pool) for (const ch of new Set(z)) df.set(ch, (df.get(ch) || 0) + 1);
    idx = { df, N: pool.length };
    _zhIdx.set(pool, idx);
  }
  const idf = ch => Math.log(idx.N / ((idx.df.get(ch) || 1) + 1));

  const whole = [];
  const single = new Map();
  for (const z of pool) {
    if (z === word) continue;
    let isWhole = false;
    for (let i = 0; i + 1 < word.length; i++) {
      if (z.includes(word.slice(i, i + 2))) { isWhole = true; break; }
    }
    if (isWhole) { whole.push(z); continue; }
    let s = 0;
    for (const ch of new Set(word)) if (z.includes(ch)) s += idf(ch);
    if (s > 0) single.set(z, s);
  }

  // 整词共够用就只用它 —— 结构证据优先，字面联想不掺进来
  if (whole.length >= minWhole) {
    return { strong: whole.slice(0, n).map(zh => ({ zh, why: '整词共' })), weak: [], core: null, via: 'whole' };
  }

  // 整词共不够，请构词出手：用中心语素共字，别让缀字（子/老）污染
  const m = (typeof sl.wordMorph === 'function') ? sl.wordMorph(word) : null;
  const core = m && m.core && m.core !== word ? m.core : null;
  if (core) {
    const cs = [];
    for (const z of pool) {
      if (z === word || z === core) continue;
      if (z.includes(core)) cs.push({ z, w: idf(core) });
    }
    cs.sort((a, b) => b.w - a.w);
    if (cs.length) {
      const merged = [
        ...whole.slice(0, n).map(zh => ({ zh, why: '整词共' })),
        ...cs.slice(0, n).map(x => ({ zh: x.z, why: `共中心语素「${core}」` })),
      ];
      return { strong: merged.slice(0, n), weak: [], core, via: 'core' };
    }
  }

  // 构词也给不出东西，退回单字共（IDF 压高频字）
  const sorted = [...single.entries()].sort((a, b) => b[1] - a[1]);
  return {
    strong: whole.slice(0, n).map(zh => ({ zh, why: '整词共' })),
    weak: sorted.slice(0, opts.weakN ?? 2).map(x => ({ zh: x[0], why: '单字共' })),
    core,
    via: 'single',
  };
}

/** 降级：没有词表时在义原库上共字（旧行为，质量差，仅兜底） */
function _shareCharsOnSememes(word, S, opts = {}) {
  const n = opts.n || 6;
  const minIdf = opts.minIdf ?? 4.0;
  const { zhAll, df, N } = charIndex(S);
  const idf = ch => Math.log(N / ((df.get(ch) || 1) + 1));
  const chars = [...new Set(word)].filter(ch => idf(ch) >= minIdf);
  const strong = [], weak = [];
  for (const z of zhAll) {
    if (z === word) continue;
    let whole = false;
    for (let i = 0; i + 1 < word.length; i++) {
      if (z.includes(word.slice(i, i + 2))) { whole = true; break; }
    }
    if (whole) { strong.push({ zh: z, why: '整词共' }); continue; }
    for (const ch of chars) {
      if (z.includes(ch)) { weak.push({ zh: z, why: `共「${ch}」` }); break; }
    }
  }
  return { strong: strong.slice(0, n), weak: weak.slice(0, opts.weakN ?? 2), core: null, via: 'sememe_fallback' };
}

/**
 * 解析 HowNet 的 DEF 串，取出主义原和角色关系。
 *   {human|人:HostOf={Occupation|职位},domain={education|教育},{teach|教:agent={~}}}
 *   → root = human|人
 *   → roles = [{r:'HostOf', c:'Occupation|职位'}, {r:'domain', c:'education|教育'},
 *              {r:'agent', c:'~'}]
 * 主义原说「它是什么」，角色说「它跟谁有关」—— 后者是 up 链给不了的。
 */
export function parseDef(def) {
  if (!def || typeof def !== 'string') return { root: null, roles: [] };
  const m0 = def.match(/^\{([^:}]+)/);
  const root = m0 ? m0[1].trim() : null;
  const roles = [];
  const re = /([A-Za-z]+)=\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(def))) roles.push({ r: m[1], c: m[2] });
  return { root, roles };
}

/**
 * 全库视野 —— 两区并行，互不兜底。
 *
 * 语言区（lex）：这个词在语言里是什么。
 *   sensesOf   —— 全部义项，一个都不选（选是右脑的活）
 *   charCompose—— 字构成
 *   共字        —— 词形邻居，IDF 筛核字
 *   语言区只描述「词」，不下语义结论。它永远跑，不是兜底。
 *
 * 义原区（sememe）：这些义项落在世界的哪里。
 *   root → up 链        —— 它是什么的一种
 *   DEF  → 角色关系      —— 它跟谁有关（老师 HostOf 职位、domain 教育）
 *
 * 接口只有一个：sensesOf 的 root。语言区给 root，义原区展开 root。
 *
 * 为什么不许互相兜底：
 *   「老师」和「老挝」共「老」，可老挝是义原名不是词 ——
 *   一旦让共字去兜语义的底，就串区了。上一版就崩在这里。
 */
export function fullView(word, S, opts = {}) {
  const sl = opts.sl;
  const depth = opts.depth ?? 3;

  // ── 语言区：只描述词 ──
  const lex = { senses: [], compose: [], share: [], morph: null };
  if (sl) {
    try {
      if (typeof sl.sensesOf === 'function') lex.senses = sl.sensesOf(word) || [];
    } catch (e) { /* 没登录的词就是没义项，不是错误 */ }
    try {
      if (typeof sl.charCompose === 'function') {
        const cc = sl.charCompose(word);
        lex.compose = (cc && cc.core) || [];
      }
    } catch (e) { /* 字没收录就不给构成 */ }
    // 构词：这个词怎么造出来的，中心语素是哪个。
    //   「老师」不是「老 + 师」两个平等语素，是前缀「老」+ 语素「师」——
    //   说清这一点，才不会拿「老」去共「老挝」。
    try {
      if (typeof sl.wordMorph === 'function') lex.morph = sl.wordMorph(word) || null;
    } catch (e) { /* 构词判不了就不给 */ }
  }
  // 共字永远跑。语言区不是兜底，是它自己该干的活。
  const sh = shareChars(word, S, opts);
  lex.share = [
    ...sh.strong.map(x => ({ zh: x.zh, why: x.why, solid: true })),
    ...sh.weak.map(x => ({ zh: x.zh, why: x.why, solid: false })),
  ];
  lex.shareVia = sh.via || null;
  lex.coreChar = sh.core || (lex.morph && lex.morph.core) || null;

  // ── 义原区：展开语言区给出的 root ──
  const senses = lex.senses.map(x => {
    const p = parseDef(x.def);
    const root = x.root || p.root;
    const chain = root ? upChain(root, S, depth).chain : [];
    return {
      no: x.no,
      pos: x.pos || null,
      en: x.en || null,
      root,
      rootZh: root ? ((S[root] && S[root].zh) || root) : null,
      chain,
      roles: p.roles,
      solid: chain.length > 0,
    };
  });
  // 排序：先让「root 就是这个词」的义项站前面（「树」的义项里 root=树 才对），
  // 再按链深排 —— 说得清位置的优先。
  senses.sort((a, b) => {
    const aSelf = a.rootZh === word ? 1 : 0;
    const bSelf = b.rootZh === word ? 1 : 0;
    if (aSelf !== bSelf) return bSelf - aSelf;
    return b.chain.length - a.chain.length;
  });

  const selfUp = upChain(word, S, depth);
  const anyChain = senses.some(x => x.chain.length) || selfUp.chain.length > 0;

  return {
    word,
    inLib: selfUp.inLib,
    zone: selfUp.inLib ? 'sememe' : (senses.length ? 'sense' : (lex.share.length ? 'lexical' : 'none')),
    // 语言区：词的形态与义项
    lex,
    // 义原区：义项的位置与关系
    senses,
    // 词本身是义原时的上位链
    up: selfUp.chain,
    // 兼容旧字段：near 即语言区共字
    near: lex.share,
    hasSay: anyChain || lex.share.length > 0 || senses.length > 0,
  };
}
