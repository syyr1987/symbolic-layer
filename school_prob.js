/**
 * 概率统计 —— 计数、期望、方差
 *
 * 这一块和别的板块不同：它的「难」不在算，在读懂题意。
 *   「袋中有 3 红 2 白，任取 2 个，求都是红球的概率」——
 *   算式只有一行 C(3,2)/C(5,2)，难的是从中文里认出「分母是 C(5,2)、分子是 C(3,2)」。
 *
 * 所以引擎的重心放在「题意 → 计数式」这一步，算的部分只是阶乘。
 *
 * 三条地基：
 *   排列 A(n,k) = n!/(n-k)!   取出来还要排队，顺序算不同
 *   组合 C(n,k) = n!/(k!(n-k)!)  取出来就完了，顺序不算
 *   期望 E(X) = Σ x·p，方差 D(X) = E(X²) - E(X)²
 *
 * 方差那条恒等式不是技巧，是定义展开：
 *   Σ(x-E)²p = Σx²p - 2E·Σxp + E²·Σp = E(X²) - E(X)²
 *   最后一步用到 Σp = 1。展开比硬算 (x-E)² 稳，也不会因为 E 是循环小数而积误差。
 */

import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';

/* ══════════ 零、义原法则 ══════════ */

// 和三角、数列共用同一套查询器，差别只有前缀：这里是 prob_。
const LAW = makeLawSet(['prob_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

/** 查义原并算。查不到就抛 —— 不许兜底。 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 一、计数 ══════════ */

const fact = n => {
  if (n < 0) throw new Error('阶乘只对非负整数有定义');
  if (!Number.isInteger(n)) throw new Error('阶乘只对整数有定义');
  let r = 1n;
  for (let i = 2n; i <= BigInt(n); i++) r *= i;
  return r;
};

/** 排列数 A(n,k)。连乘比「先算两个阶乘再除」稳 —— 大数除法会先溢出。 */
function perm(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k)) throw new Error('n 和 k 要是整数');
  if (k < 0 || n < 0 || k > n) throw new Error(`A(${n},${k}) 没有意义：k 不能大于 n，也不能是负数`);
  let r = 1n;
  for (let i = 0; i < k; i++) r *= BigInt(n - i);
  return r;
}

/** 组合数 C(n,k)。同样连乘，k 取小的一侧 —— C(100,98) 用 k=2 算。 */
function comb(n, k) {
  if (!Number.isInteger(n) || !Number.isInteger(k)) throw new Error('n 和 k 要是整数');
  if (k < 0 || n < 0 || k > n) throw new Error(`C(${n},${k}) 没有意义：k 不能大于 n，也不能是负数`);
  const kk = Math.min(k, n - k);
  let r = 1n;
  for (let i = 0; i < kk; i++) r = r * BigInt(n - i) / BigInt(i + 1);
  return r;
}

/* ══════════ 二、中文数字 ══════════ */

const CN = { 零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

/** 「三」「十二」「20」都读成数。只处理到 99，够用了 —— 概率题的 n 不会上百。 */
function cnNum(t) {
  const s = String(t).trim();
  if (/^\d+$/.test(s)) return Number(s);
  if (s === '十') return 10;
  let m = s.match(/^([一二两三四五六七八九])?十([一二三四五六七八九])?$/);
  if (m) return (m[1] ? CN[m[1]] : 1) * 10 + (m[2] ? CN[m[2]] : 0);
  if (s.length === 1 && s in CN) return CN[s];
  return NaN;
}

// 必须是非捕获组：这个片段会被拼进别的正则里，
//   带捕获组会把外层的组号整体挤歪（m[2] 变成数字而不是颜色），
//   这种错不报错，只是安静地取错字段。
const NUM = '(?:\\d+|[一二两三四五六七八九十]{1,2})';
// 量词：球说「个」，卡片说「张」，人也可能说「名」「人」。
const QTY = '(?:个|张|件|名|人|种|枚|颗)';

/* ══════════ 三、古典概型 ══════════ */

/**
 * 「袋中有 a 个红球、b 个白球，任取 k 个，求…的概率」
 *   分母永远是 C(a+b, k)。分子看问什么：
 *     「都是红球」   → C(a, k)
 *     「恰有 m 个红」→ C(a,m)·C(b,k-m)
 *     「至少一个红」 → 反面：1 - C(b,k)/C(a+b,k)
 */
/** 独立事件：「甲乙独立解题，概率分别为 0.6 和 0.5，求至少一人解出」。
 *
 *  这一类没有颜色球、没有取几个，全靠「独立」两个字把两个概率连起来。
 *  最容易错的是「至少一个」—— 正面要分三种情况，反面只有一种。
 */
function independentEvent(text) {
  const t = String(text);
  if (!/独立/.test(t)) return null;
  const m = /概率(?:分别)?为\s*(-?[\d.]+)\s*和\s*(-?[\d.]+)/.exec(t)
    || /概率(?:分别)?是\s*(-?[\d.]+)\s*和\s*(-?[\d.]+)/.exec(t);
  if (!m) return null;
  const p1 = Number(m[1]), p2 = Number(m[2]);
  if (!(p1 >= 0 && p1 <= 1 && p2 >= 0 && p2 <= 1)) return null;

  const L = lawOf('prob_independent');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「独立事件的乘法」这条法则，算不出来' };
  }
  const why = lawWhy('prob_independent');
  const r6 = x => Math.round(x * 1e6) / 1e6;
  // 四种组合的公式全在义原里，一次算出来按问法取。
  //   为什么一次全算：它们同源（乘法 + 对立事件），分开算就会各自演化 ——
  //   比如哪天「至少一个」改成先算三项再加，其余三条不会跟着变。
  const Q = calc('prob_independent', { p1, p2 });

  if (/至少[一有]?[人个]|至少有一/.test(t)) {
    const v = Q.atLeastOne;
    return { ok: true, kind: '独立事件', value: v,
      text: `P(至少一人成功) = 1 - P(都失败) = 1 - (1-${p1})(1-${p2}) = ${r6(v)}`
        + `（正面算要加「甲成乙败 + 甲败乙成 + 都成」三项，反面只有一项）`
        + (why ? `（依据：${why}）` : '') };
  }
  if (/都(?:能|解出|成功|发生|命中)|同时(?:解出|成功|发生)/.test(t)) {
    const v = Q.both;
    return { ok: true, kind: '独立事件', value: v,
      text: `P(都发生) = ${p1} × ${p2} = ${r6(v)}` + (why ? `（依据：${why}）` : '') };
  }
  if (/都没|都不能|都(?:未|没有)|都不/.test(t)) {
    const v = Q.none;
    return { ok: true, kind: '独立事件', value: v,
      text: `P(都没发生) = (1-${p1})(1-${p2}) = ${r6(v)}` + (why ? `（依据：${why}）` : '') };
  }
  if (/恰有[一1]/.test(t)) {
    const v = Q.exactlyOne;
    return { ok: true, kind: '独立事件', value: v,
      text: `P(恰有一人成功) = ${p1}×(1-${p2}) + (1-${p1})×${p2} = ${r6(v)}`
        + `（两种情况互斥，各自是「甲成乙败」和「甲败乙成」）`
        + (why ? `（依据：${why}）` : '') };
  }
  return null;
}

/** 有放回抽样：「袋中 2 红 3 白，有放回取 2 次，求两次都是红球」。
 *
 *  和不放回的分界只有一个字：放回。放回了池子不变，所以是幂不是组合数。
 *  这两套算法算出来的数不一样，而且都很像「对」—— 混用是这块最常见的错。
 */
function withReplacement(text) {
  const t = String(text);
  if (!/有放回|放回后|放回去|独立重复/.test(t)) return null;
  const bags = [];
  const seen = new Set();
  for (const m of t.matchAll(new RegExp(`(${NUM})\\s*${QTY}?\\s*([红白黑黄蓝绿])`, 'g'))) {
    const c = m[2];
    if (seen.has(c)) continue;
    seen.add(c);
    bags.push({ n: cnNum(m[1]), color: c });
  }
  if (bags.length < 2) return null;
  const km = new RegExp(`取\\s*(${NUM})\\s*次|抽取?\\s*(${NUM})\\s*次|摸\\s*(${NUM})\\s*次`).exec(t);
  const k = km ? cnNum(km[1] ?? km[2] ?? km[3]) : 2;
  if (!Number.isInteger(k) || k < 1) return null;

  const total = bags.reduce((s, b) => s + b.n, 0);
  let target = bags[0];
  const asked = /(?:都是|全是|均为|每次都(?:是|取到)|两次都是)[^，,。]*?([红白黑黄蓝绿])/.exec(t);
  if (asked) {
    const f = bags.find(b => b.color === asked[1]);
    if (f) target = f;
  }

  const L = lawOf('prob_with_replacement');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「有放回抽样」这条法则，算不出来' };
  }
  const why = lawWhy('prob_with_replacement');
  const p = target.n / total;
  const v = Math.pow(p, k);
  return {
    ok: true, kind: '有放回抽样', value: v,
    text: `每次取到${target.color}球的概率都是 ${target.n}/${total}，有放回所以各次独立：`
      + `P = (${target.n}/${total})^${k} = ${cleanRatio(Math.round(v * 1e6), 1e6)}`
      + `（有放回用幂，不是 C(${target.n},${k})/C(${total},${k}) —— 那是不放回的算法）`
      + (why ? `（依据：${why}）` : ''),
  };
}

/** 抛硬币：「同时抛两枚硬币，求恰有一枚正面」。
 *  分母是 2^n 而不是 n+1 —— 0 枚正面和 1 枚正面的出现次数不一样，不是等可能的。
 */
function coinToss(text) {
  const t = String(text);
  if (!/硬币|铜钱|掷币/.test(t)) return null;
  const nm = /抛\s*([\d一二两三四五六七八九十]{1,2})\s*枚|掷\s*([\d一二两三四五六七八九十]{1,2})\s*枚/.exec(t);
  if (!nm) return null;
  const n = cnNum(nm[1] ?? nm[2]);
  if (!Number.isInteger(n) || n < 1 || n > 20) return null;

  const L = lawOf('prob_coin');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「抛硬币的等可能样本空间」这条法则，算不出来' };
  }
  const why = lawWhy('prob_coin');
  const den = 2 ** n;

  const exact = /恰有\s*([\d一二两三四五六七八九十]{1,2})\s*枚\s*(?:正|反)面/.exec(t);
  const atLeast = /至少\s*([\d一二两三四五六七八九十]{1,2})\s*枚\s*(?:正|反)面/.exec(t);
  const wantHead = !/反面/.test(t);

  if (exact) {
    const k = cnNum(exact[1]);
    const num = Number(comb(n, k));
    return { ok: true, kind: '抛硬币', value: num / den,
      text: `样本空间共 2^${n} = ${den} 种等可能结果；恰有 ${k} 枚${wantHead ? '正' : '反'}面有 C(${n},${k}) = ${num} 种。`
        + `P = ${num}/${den} = ${cleanRatio(num, den)}` + (why ? `（依据：${why}）` : '') };
  }
  if (atLeast) {
    const k = cnNum(atLeast[1]);
    let num = 0;
    for (let i = k; i <= n; i++) num += Number(comb(n, i));
    return { ok: true, kind: '抛硬币', value: num / den,
      text: `样本空间共 2^${n} = ${den} 种；至少 ${k} 枚${wantHead ? '正' : '反'}面 = Σ_{i=${k}}^{${n}} C(${n},i) = ${num} 种。`
        + `P = ${num}/${den} = ${cleanRatio(num, den)}` + (why ? `（依据：${why}）` : '') };
  }
  return null;
}

/** 枚举型古典概型：「从 1,2,3,4,5 中任取 2 个数，求两数之和为偶数的概率」。
 *
 *  条件是「和 / 积 / 差」的奇偶或大小，能逐项验 —— 直接枚举比推公式稳。
 *  推公式容易漏：「和为偶数」是「两个都奇」或「两个都偶」，不是「两个都是偶数」。
 */
function enumClassical(text) {
  const t = String(text);
  const pool = /从\s*\{?([\d\s,，、]+)\}?\s*中\s*(?:任取|随机取|取出|选出|抽出|取|选)\s*([\d一二两三四五六七八九十]{1,2})\s*个/.exec(t);
  if (!pool) return null;
  const nums = pool[1].split(/[,，、\s]+/).filter(x => x !== '').map(Number);
  if (nums.length < 2 || nums.some(x => !Number.isFinite(x))) return null;
  const k = cnNum(pool[2]);
  if (!Number.isInteger(k) || k < 1 || k > nums.length) return null;

  const L = lawOf('prob_classical_enum');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「古典概型的枚举计数」这条法则，算不出来' };
  }
  const why = lawWhy('prob_classical_enum');

  // 条件：和为偶/奇、积为偶/奇、和为某值
  let pred = null, desc = '';
  let cm = /(?:两数|两个数|它们)之?和\s*为?\s*(偶数|奇数|(\d+))/.exec(t);
  if (cm) {
    if (cm[1] === '偶数') { pred = a => a.reduce((x, y) => x + y, 0) % 2 === 0; desc = '和为偶数'; }
    else if (cm[1] === '奇数') { pred = a => Math.abs(a.reduce((x, y) => x + y, 0) % 2) === 1; desc = '和为奇数'; }
    else { const tgt = Number(cm[2]); pred = a => a.reduce((x, y) => x + y, 0) === tgt; desc = `和为 ${tgt}`; }
  }
  if (!pred) {
    cm = /(?:两数|两个数|它们)之?积\s*为?\s*(偶数|奇数|(\d+))/.exec(t);
    if (cm) {
      if (cm[1] === '偶数') { pred = a => a.reduce((x, y) => x * y, 1) % 2 === 0; desc = '积为偶数'; }
      else if (cm[1] === '奇数') { pred = a => Math.abs(a.reduce((x, y) => x * y, 1) % 2) === 1; desc = '积为奇数'; }
      else { const tgt = Number(cm[2]); pred = a => a.reduce((x, y) => x * y, 1) === tgt; desc = `积为 ${tgt}`; }
    }
  }
  if (!pred) return null;

  // 组合枚举（任取不看顺序）
  const all = [];
  const walk = (start, cur) => {
    if (cur.length === k) { all.push([...cur]); return; }
    for (let i = start; i < nums.length; i++) { cur.push(nums[i]); walk(i + 1, cur); cur.pop(); }
  };
  walk(0, []);
  const good = all.filter(pred);
  return {
    ok: true, kind: '古典概型', value: good.length / all.length,
    text: `从 {${nums.join(',')}} 中任取 ${k} 个，共 C(${nums.length},${k}) = ${all.length} 种等可能取法；`
      + `其中${desc}的有 ${good.length} 种${good.length <= 12 ? `（${good.map(a => `{${a.join(',')}}`).join('、')}）` : ''}。`
      + `P = ${good.length}/${all.length} = ${cleanRatio(good.length, all.length)}`
      + (why ? `（依据：${why}）` : ''),
  };
}

function classical(text) {
  const t = String(text);
  // 颜色球：抓「N个X球」的每一段
  // 每种颜色只认第一次出现的数量。
  //   题面里「至少有 1 个红球」也含「1 个红球」，不去重会把总数从 5 算成 6 ——
  //   分母一错，概率整个错，而且错得不显眼。
  const bags = [];
  const seenColor = new Set();
  for (const m of t.matchAll(new RegExp(`(${NUM})\\s*${QTY}\\s*([红白黑黄蓝绿])`, 'g'))) {
    const color = m[2];
    if (seenColor.has(color)) continue;
    seenColor.add(color);
    bags.push({ n: cnNum(m[1]), color });
  }
  if (bags.length < 2) return null;

  const takeM = new RegExp(`(?:任取|取出|抽取|摸出|随机取|随机抽出)\\s*(${NUM})\\s*${QTY}`).exec(t);
  if (!takeM) return null;
  const k = cnNum(takeM[1]);
  if (!Number.isInteger(k)) return null;

  const total = bags.reduce((s, b) => s + b.n, 0);
  const den = comb(total, k);
  // 被问的颜色要从问句里抠，不能拿第一个。
  //   「袋中有 5 红 3 白，求恰有 1 个白球的概率」——第一个是红，但问的是白。
  //   拿第一个当目标会算成「恰有 1 个红」，分母对、分子错，答案看着还挺像。
  let target = bags[0];
  const asked = /(?:恰有|都是|全是|均为|至少)[^，,。]*?([红白黑黄蓝绿])/.exec(t);
  if (asked) {
    const f = bags.find(b => b.color === asked[1]);
    if (f) target = f;
  }

  let num, desc, formula;
  if (/都是|全是|均为/.test(t)) {
    num = comb(target.n, k);
    desc = `全是${target.color}球`;
    formula = `C(${target.n},${k})/C(${total},${k})`;
  } else if (/至少/.test(t)) {
    // 至少一个：正面要分类讨论，反面一步到位
    num = den - comb(total - target.n, k);
    desc = `至少有 1 个${target.color}球`;
    formula = `1 - C(${total - target.n},${k})/C(${total},${k})`;
  } else {
    const exact = new RegExp(`恰有\\s*(${NUM})\\s*${QTY}\\s*${target.color}`).exec(t);
    if (!exact) return null;
    const m = cnNum(exact[1]);
    if (m > target.n || k - m > total - target.n) return null;
    num = comb(target.n, m) * comb(total - target.n, k - m);
    desc = `恰有 ${m} 个${target.color}球`;
    formula = `C(${target.n},${m})*C(${total - target.n},${k - m})/C(${total},${k})`;
  }

  const val = Number(num) / Number(den);
  return {
    ok: true,
    text: `P(${desc}) = ${formula} = ${cleanRatio(num, den)}`,
    kind: '古典概型', value: val, numerator: String(num), denominator: String(den),
    formula,
  };
}

/** 分数能约就约，约完再给小数。约不掉时不要把同一个分数写两遍。 */
function cleanRatio(num, den) {
  const g = (a, b) => (b ? g(b, a % b) : a);
  const gg = g(num, den);
  const n = num / gg, d = den / gg;
  if (d === 1n) return `${n}`;
  // 四位小数够用。六位会把 15/28 印成 0.535714 —— 分母含 7 的时候小数永远除不尽，
  //   印得越长越像精确值，反而误导。精确答案已经由前面的分数承担了。
  const dec = Number((Number(n) / Number(d)).toFixed(4));
  return `${n}/${d} ≈ ${dec}`;
}

/* ══════════ 四、分布列与期望方差 ══════════ */

/**
 * 「X 的分布列为 P(X=0)=0.2，P(X=1)=0.3，P(X=2)=0.5」
 *   抽成 [[x, p], ...]，然后 E 和 D 各一条公式。
 */
function distribution(text) {
  const t = String(text);
  const pairs = [...t.matchAll(/P\s*\(\s*X\s*=\s*(-?\d+(?:\.\d+)?)\s*\)\s*=\s*(-?\d+(?:\.\d+)?)/g)]
    .map(m => [Number(m[1]), Number(m[2])]);
  if (pairs.length < 2) return null;

  const sumP = pairs.reduce((s, [, p]) => s + p, 0);
  if (Math.abs(sumP - 1) > 1e-9) {
    return { ok: false, reason: `分布列的概率和是 ${sumP}，不等于 1 —— 这条题面本身有问题` };
  }
  const E = pairs.reduce((s, [x, p]) => s + x * p, 0);
  const E2 = pairs.reduce((s, [x, p]) => s + x * x * p, 0);
  const D = E2 - E * E;

  const want = /方差|D\s*\(/.test(t) && !/期望|E\s*\(/.test(t) ? 'D'
    : /期望|E\s*\(/.test(t) && !/方差|D\s*\(/.test(t) ? 'E' : 'both';
  const parts = [];
  if (want !== 'D') parts.push(`E(X) = ${fmtP(E)}`);
  if (want !== 'E') parts.push(`D(X) = ${fmtP(D)}`);

  return { ok: true, text: parts.join('，'), kind: '分布列', E, D, pairs };
}

/** 概率值印法：1.2 不该印成 1.2000000000000002 */
const fmtP = x => String(Number(x.toFixed(10)));

/* ══════════ 五、二项分布 ══════════ */

function binomial(text) {
  const t = String(text);
  const m = /B\s*\(\s*(\d+)\s*,\s*(\d+(?:\.\d+)?)\s*\)/.exec(t);
  if (!m) return null;
  const n = Number(m[1]), p = Number(m[2]);
  const { E, D } = calc('prob_binomial_mv', { n, p });
  const want = /方差|D\s*\(/.test(t) && !/期望|E\s*\(/.test(t) ? 'D'
    : /期望|E\s*\(/.test(t) && !/方差|D\s*\(/.test(t) ? 'E' : 'both';
  const parts = [];
  if (want !== 'D') parts.push(`E(X) = ${fmtP(E)}`);
  if (want !== 'E') parts.push(`D(X) = ${fmtP(D)}`);
  return { ok: true, text: parts.join('，'), kind: '二项分布', E, D, n, p,
           note: `E = np = ${n}×${p}，D = np(1-p) = ${n}×${p}×${fmtP(1 - p)}` };
}

/* ══════════ 五·五、独立性检验 ══════════ */

/** 卡方分布（自由度 1）的临界值。
 *
 *  这是查表，不是算出来的 —— 表里的数是卡方分布的尾概率反解，2×2 列联表自由度恒为 1。
 *  自由度不是 1 时这张表整张作废，所以只在 2×2 时用它。
 */
const CHI2_CRIT = [
  [0.10, 2.706], [0.05, 3.841], [0.025, 5.024],
  [0.01, 6.635], [0.005, 7.879], [0.001, 10.828],
];

/** 独立性检验：给 2×2 列联表的四个频数 a b c d，算 K² 并和临界值比。
 *
 *  题面里的 a b c d 是列联表四格，n 是总数。四格缺一个就算不出来 ——
 *  不能默认 0，那样 K² 会算出一个看着很合理的错数。
 */
function chi2Test(text) {
  const t = String(text).replace(/\s+/g, '');
  if (!/独立性检验|卡方|K\^?2|列联表|χ2|chi/i.test(t)) return null;

  const pick = k => {
    // 只认「字母 + 等号 + 数」，避免把题目里的其他数字当成格值
    const m = new RegExp(`(?<![a-zA-Z])${k}\\s*[=＝]\\s*(\\d+(?:\\.\\d+)?)`).exec(t);
    return m ? Number(m[1]) : null;
  };
  const a = pick('a'), b = pick('b'), c = pick('c'), d = pick('d');
  const missing = [['a', a], ['b', b], ['c', c], ['d', d]].filter(([, v]) => v === null).map(([k]) => k);
  if (missing.length) {
    return { ok: false, kind: '缺条件',
      reason: `列联表四格要全给 —— 缺 ${missing.join('、')} 就算不出来。`
        + `四个频数缺一个都不能默认成 0：那样 K² 会算出一个看着很合理的错数` };
  }

  const L = lawOf('prob_chi2');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「独立性检验（卡方）」这条法则，K² 算不出来' };
  }

  const n = a + b + c + d;
  const r1 = a + b, r2 = c + d, c1 = a + c, c2 = b + d;
  const den = r1 * r2 * c1 * c2;
  if (den === 0) {
    return { ok: false, kind: '缺条件',
      reason: '列联表有一行或一列全为 0，K² 的分母是 0 —— 这种情况下检验做不了，要先合并类别' };
  }
  // K² 的公式在义原里。上面的 den 和 diff 不是重复 —— 它们是印给人看的中间量
  //   （「分母 = 30×70×40×60 = 5040000」这句要它），公式本身不在这里。
  const diff = a * d - b * c;
  const k2 = calc('prob_chi2', { a, b, c, d });

  const why = lawWhy('prob_chi2');

  const cmp = CHI2_CRIT.filter(([al]) => al === 0.05 || al === 0.01)
    .map(([al, v]) => `α=${al} 时临界值 ${v}，${k2 > v ? 'K² 更大 → 可以在这一档认为两者有关' : 'K² 不够大 → 不能认为两者有关'}`)
    .join('；');

  // 把握 = 1 - α。K² 越大，能通过越严的档，把握越高。
  //   第一版取的是「通过的所有档里 α 最大的那个」（Math.max），算出来 90% ——
  //   方向反了：通过的档越多说明 K² 越大，把握应该取最严那一档，也就是 α 最小的。
  const concl =
    k2 > 10.828 ? '有 99.9% 的把握认为两者有关'
    : k2 > 7.879 ? '有 99.5% 的把握认为两者有关'
    : k2 > 6.635 ? '有 99% 的把握认为两者有关'
    : k2 > 5.024 ? '有 97.5% 的把握认为两者有关'
    : k2 > 3.841 ? '有 95% 的把握认为两者有关，但没有 99% 的把握'
    : k2 > 2.706 ? '有 90% 的把握认为两者有关，但没有 95% 的把握'
    : '在 0.10 这一档也拒绝不了「两者无关」，没有理由认为它们有关';

  // 题目问的是哪一档，就明确答哪一档 —— 学生要交的是「在 0.05 前提下能否认为有关」这句判断，
  //   只给「97.5% 的把握」等于让他自己再换算一次，容易换错方向。
  const mAl = /0\.(?:0\d+|1(?!\d))/.exec(t);
  let askedTxt = '';
  if (mAl) {
    const al = Number(mAl[0]);
    const crit = CHI2_CRIT.find(([x]) => x === al);
    if (crit) {
      askedTxt = `题目问的是 α=${al}（临界值 ${crit[1]}）：K² ${k2 > crit[1] ? '>' : '<'} ${crit[1]}，`
        + `所以${k2 > crit[1] ? '可以' : '不能'}在犯错误概率不超过 ${al} 的前提下认为两者有关。`;
    }
  }

  const proto = lawText('prob_chi2') || 'K² = n(ad-bc)²/((a+b)(c+d)(a+c)(b+d))';
  return {
    ok: true, kind: '独立性检验', k2, a, b, c, d, n,
    text: `${proto}。n = ${n}，ad-bc = ${a}×${d} - ${b}×${c} = ${diff}，`
      + `分母 = ${r1}×${r2}×${c1}×${c2} = ${den}，`
      + `所以 K² = ${n}×${Math.abs(diff)}²/${den} = ${Math.round(k2 * 1000) / 1000}。`
      + `${cmp}。结论：${concl}` + (askedTxt ? ` ${askedTxt}` : '')
      + (why ? `（依据：${why}）` : ''),
  };
}

/* ══════════ 六、入口 ══════════ */

export function askProb(raw) {
  const text = String(raw).trim();

  // 独立性检验放在最前面 —— 它的题面里常出现「概率」两个字（「犯错误的概率不超过 0.05」），
  //   落到下面任何一条古典概型分支上都会答非所问。
  const chi = chi2Test(text);
  if (chi) return chi;

  // 二项分布和分布列都要先试 —— 它们带 B(...) / P(X=...) 这种硬标记，不会误判
  const bin = binomial(text);
  if (bin) return bin;
  const dist = distribution(text);
  if (dist) return dist;

  // 独立事件 / 有放回 / 抛硬币 / 枚举，都要在 classical 之前 ——
  //   classical 只认颜色球，这几类题面里一个颜色都没有，它接不住。
  //   但顺序上它们各自有硬标记（「独立」「有放回」「硬币」「从{…}中任取」），
  //   不会互相误判。
  const ind = independentEvent(text);
  if (ind) return ind;
  const wr = withReplacement(text);
  if (wr) return wr;
  const coin = coinToss(text);
  if (coin) return coin;
  const en = enumClassical(text);
  if (en) return en;

  // 古典概型
  const cls = classical(text);
  if (cls) return cls;

  // 裸的 C(n,k) / A(n,k)：直接算
  let m;
  if ((m = /C\s*_?\s*(\d+)\s*\^?\s*_?\s*(\d+)|C\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/.exec(text))) {
    const n = Number(m[1] ?? m[3]), k = Number(m[2] ?? m[4]);
    try { return { ok: true, text: `C(${n},${k}) = ${comb(n, k)}`, kind: '组合数', value: String(comb(n, k)) }; }
    catch (e) { return { ok: false, reason: e.message }; }
  }
  if ((m = /A\s*_?\s*(\d+)\s*\^?\s*_?\s*(\d+)|A\s*\(\s*(\d+)\s*,\s*(\d+)\s*\)/.exec(text))) {
    const n = Number(m[1] ?? m[3]), k = Number(m[2] ?? m[4]);
    try { return { ok: true, text: `A(${n},${k}) = ${perm(n, k)}`, kind: '排列数', value: String(perm(n, k)) }; }
    catch (e) { return { ok: false, reason: e.message }; }
  }

  // 「从 n 个不同元素中取出 k 个」：有没有「排成一排/顺序」决定是 A 还是 C
  const pick = new RegExp(`从\\s*(${NUM})\\s*${QTY}[^，,。]*?中\\s*(?:任取|随机取|取出|选出|抽出|取|选)\\s*(${NUM})\\s*${QTY}`).exec(text);
  if (pick) {
    // 「从 4 名男生 3 名女生中取 2 人」：分类列举时总数是各类之和，不是第一类的数量。
    //   取「中」之前的片段来数，不能把「取 2 人」那个 2 也算进去 —— 那是取出的个数，不是池子的容量。
    const mid = text.indexOf('中', pick.index);
    const seg = mid > 0 ? text.slice(pick.index, mid) : pick[0];
    const parts = [...seg.matchAll(new RegExp(`(${NUM})\\s*${QTY}`, 'g'))]
      .map(m => cnNum(m[1])).filter(Number.isInteger);
    const n = parts.length >= 2 ? parts.reduce((a, b) => a + b, 0) : cnNum(pick[1]);
    const k = cnNum(pick[2]);
    if (Number.isInteger(n) && Number.isInteger(k)) {
      const ordered = /排成一排|排列|顺序|排队|依次/.test(text);
      try {
        const v = ordered ? perm(n, k) : comb(n, k);
        return { ok: true, text: `${ordered ? 'A' : 'C'}(${n},${k}) = ${v}`,
                 kind: ordered ? '排列数' : '组合数', value: String(v) };
      } catch (e) { return { ok: false, reason: e.message }; }
    }
  }

  return { ok: false, reason: '认不出是哪类概率题（古典概型 / 分布列 / 二项分布 / 排列组合）' };
}

export const CONCEPTS = ['排列', '组合', '概率', '数学期望', '方差', '二项分布'];
