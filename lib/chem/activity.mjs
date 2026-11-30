/**
 * 化学第九下模块一：金属活动性顺序
 *
 * ══ 为什么它是义原，不是一张查表 ══
 *
 *   课本给的是一个序列：
 *     K Ca Na Mg Al Zn Fe Sn Pb (H) Cu Hg Ag Pt Au
 *     金属活动性由强逐渐减弱
 *   加三条判断依据：
 *     1. 位置越靠前，活动性越强
 *     2. 位于氢前面的金属能置换出盐酸、稀硫酸中的氢
 *     3. 位于前面的金属能把位于后面的金属从它们化合物的溶液里置换出来
 *
 *   关键：**这三条不是三条独立规则，是同一条序关系的三个推论**。
 *   所以这里不写三张表，只写一个序列 + 一个比较函数，
 *   三条判断依据全部从序列推出来 —— 加一条新判断依据不用加代码。
 *
 *   这跟「查表」的区别在于：查表是「K 能和酸反应、Ca 能和酸反应……」
 *   十五条并列；序关系是「排在 H 前面」，一条覆盖全部，
 *   换成没见过的金属（比如 Cs）也能算。
 *
 *   出处：人教版 义务教育教科书·化学 九年级下册
 *         第八单元 课题2 金属的化学性质
 */

/** 活动性序列。H 是参照点，不是金属，但它占了一个位置。 */
export const ACTIVITY_ORDER = [
  'K', 'Ca', 'Na', 'Mg', 'Al', 'Zn', 'Fe', 'Sn', 'Pb',
  'H',
  'Cu', 'Hg', 'Ag', 'Pt', 'Au',
];

export const ACTIVITY_SOURCE = '人教版化学九下 第八单元 课题2 金属活动性顺序';

const IDX = new Map(ACTIVITY_ORDER.map((s, i) => [s, i]));

/**
 * 与冷水剧烈反应、不能用于置换盐溶液中金属的三个金属。
 *
 *   课本在「金属活动性顺序」这条规则里没有单独点名它们，
 *   但同一单元讲金属与水的反应时明确：钾、钙、钠能与水发生剧烈反应。
 *   推论是它们放进盐溶液里先跟水反应，轮不到置换金属 ——
 *   所以活动性顺序第 3 条对它们不适用。
 *
 *   标注：这条是**教材隐含的推论**，不是表4-2 那样的明文事实。
 *   要严格照原文（只看序关系），把 withWaterGuard 传 false 即可。
 */
export const WATER_REACTIVE = new Set(['K', 'Ca', 'Na']);

/** 活动性序号（越小越活泼）。不在序列里 → null，报缺不猜。 */
export function activityIndex(metal) {
  const v = IDX.get(metal);
  return v === undefined ? null : v;
}

/**
 * 比较两种金属的活动性。
 * @returns 1 = a 更活泼；-1 = b 更活泼；0 = 相同；null = 有元素不在序列里
 */
export function activityCompare(a, b) {
  const ia = activityIndex(a);
  const ib = activityIndex(b);
  if (ia === null || ib === null) return null;
  return ia < ib ? 1 : ia > ib ? -1 : 0;
}

/**
 * 依据 2：位于氢前面的金属能置换出盐酸、稀硫酸中的氢。
 *
 *   注意「盐酸、稀硫酸」是**限定语**，不是举例：
 *   硝酸、浓硫酸有强氧化性，跟金属反应不放氢气（这是必修内容），
 *   所以这里只回答「能否置换出酸中的氢」，不回答「能否与酸反应」。
 */
export function canDisplaceHydrogen(metal) {
  const i = activityIndex(metal);
  if (i === null) return null;
  return i < IDX.get('H');
}

/**
 * 依据 3：位于前面的金属能把位于后面的金属从它们化合物的溶液里置换出来。
 *
 *   @param {string} from  要投入的金属
 *   @param {string} to    要被置换出来的金属（在盐溶液里）
 *   @param {{withWaterGuard?: boolean}} opts  withWaterGuard 默认 true
 *   @returns {{ok:boolean|null, reason:string}}
 *
 *   三个前提，缺一条结论就不成立：
 *     a. 两者都在序列里（不在就报缺，不猜）
 *     b. from 排在 to 前面
 *     c. to 的化合物必须**可溶** —— 这句原文写的是「它们化合物的溶液里」，
 *        「溶液」两个字就是前提。不溶的盐（BaSO4、AgCl）没有溶液，置换不了。
 *     d. （可选）from 不是 K/Ca/Na
 */
export function canDisplaceMetal(from, to, { withWaterGuard = true } = {}) {
  const ia = activityIndex(from);
  const ib = activityIndex(to);
  if (ia === null || ib === null) {
    return { ok: null, reason: `「${ia === null ? from : to}」不在金属活动性顺序里，报缺不猜` };
  }
  if (from === to) return { ok: false, reason: '同种金属，不构成置换' };
  if (withWaterGuard && WATER_REACTIVE.has(from)) {
    return { ok: false, reason: `${from} 与冷水剧烈反应，放入盐溶液先与水反应，不能置换 ${to}` };
  }
  if (ia > ib) {
    return { ok: false, reason: `${from} 排在 ${to} 后面，活动性更弱，不能置换` };
  }
  return { ok: true, reason: `${from} 排在 ${to} 前面，可以把它从盐溶液中置换出来` };
}

/**
 * 判断一种金属能否与某酸溶液反应放出氢气。
 *   酸限定为「盐酸 / 稀硫酸」—— 这是课本依据 2 的原文范围。
 */
export function canReactWithDiluteAcid(metal, acid = 'HCl') {
  const okAcid = ['HCl', 'H2SO4'].includes(acid);
  if (!okAcid) {
    return { ok: null, reason: `依据 2 只覆盖盐酸和稀硫酸；${acid} 有强氧化性，反应不放氢气，属必修内容` };
  }
  const h = canDisplaceHydrogen(metal);
  if (h === null) return { ok: null, reason: `「${metal}」不在活动性顺序里` };
  return { ok: h, reason: h ? `${metal} 在氢前面，能置换出${acid === 'HCl' ? '盐酸' : '稀硫酸'}中的氢` : `${metal} 在氢后面，不能置换出酸中的氢` };
}

/** 活动性分级 —— 只为叙述方便，判据仍是序列位置。 */
export function activityLevel(metal) {
  const i = activityIndex(metal);
  if (i === null) return null;
  if (i <= IDX.get('Na')) return '很活泼（与水剧烈反应）';
  if (i < IDX.get('H')) return '较活泼（能置换酸中的氢）';
  if (i <= IDX.get('Ag')) return '不活泼（不能置换酸中的氢，能被前面金属置换）';
  return '很不活泼（王水以外不反应）';
}

/** 一次导出整条序列，给上层做展示或探测用。 */
export function activitySeries() {
  return ACTIVITY_ORDER.map((sym, i) => ({
    sym,
    index: i,
    beforeH: i < IDX.get('H'),
    level: activityLevel(sym),
  }));
}
