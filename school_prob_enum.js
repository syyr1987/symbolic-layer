/**
 * 古典概型里的「样本空间能数出来」那一类 —— 掷骰子、抛硬币
 *
 * 为什么单独一个文件，不并进 school_prob.js：
 *   那个文件管的是「袋中摸球、排列组合、分布列」——它的难处是读懂题意后
 *   拼出一个计数式 C(3,2)/C(5,2)，重心在「题意 → 算式」。
 *   这里管的是另一件事：结果集本来就摆在那儿（骰子六面、硬币两面），
 *   一个数一个数地筛。前者是建模，后者是枚举，两套解析挤在一个函数里
 *   谁也说不清哪行归谁。
 *
 * 只做一件事：样本空间可以逐个数出来的题。
 *   这类题不需要概率论，需要的只是「把总数数全、把条件筛对」。
 *
 * 为什么不碰别的概率题：
 *   「明天会不会下雨」「这批零件有几个次品」也能套 P = fav/total 这个公式，
 *   但前提「每个基本事件等可能」不成立，硬套就是错的。
 *   古典概型的公式只有一行，难的是判断能不能用 —— 所以这里只在
 *   样本空间明确可枚举（骰子、硬币）时才接，别的题老实交给 school_prob.js。
 *
 * 义原给的是那条公式（prob_classical_enum，calc = fav/total），
 *   这里负责的是「fav 和 total 各自等于几」—— 数数不是计算，
 *   所以它写在代码里，不写成公式。
 */

import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
import { numStr } from './school_deriv.js';

const LAW = makeLawSet(['prob_']);

export function setSememes(s) { LAW.setSememes(s); }
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawWhy = LAW.lawWhy;

function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 样本空间 ══════════
 *  只收结果集明确、等可能的。骰子的六面、硬币的两面，都是标准物。
 *  别的（扑克牌、转盘、摸球）结果集依赖题面，不在这一版里 —— 硬编成表
 *  就等于把「这道题」写进代码，换一道就趴窝。
 */
function findSpace(s) {
  if (/骰子|骰/.test(s)) return { name: '骰子', faces: [1, 2, 3, 4, 5, 6], unit: '点' };
  if (/硬币|抛币/.test(s)) return { name: '硬币', faces: ['正', '反'], unit: '' };
  return null;
}

/* ══════════ 条件 → 判定函数 ══════════
 *  条件是「出现偶数点」里的「偶数点」这一截。
 *  用判定函数而不是写死结果集：判定函数能对任意样本空间用，
 *  写死 {2,4,6} 就只能答六面骰子的题，换成别的立刻错。
 */
function atomPred(t) {
  if (/偶数/.test(t)) return x => typeof x === 'number' && x % 2 === 0;
  if (/奇数/.test(t)) return x => typeof x === 'number' && x % 2 === 1;
  if (/质数/.test(t)) return x => typeof x === 'number' && [2, 3, 5, 7, 11, 13].includes(x);
  // 硬币的两面是字，不是数 —— 单独判，别让下面的数字规则去猜。
  if (/正面/.test(t)) return x => x === '正';
  if (/反面/.test(t)) return x => x === '反';
  let m;
  /* 每个分支都要把「不超过 / 不大于 / 至多」整组包进 (?:) 再挂 \s*(\d+)。
   *   写成 /不超过|不大于|至多\s*(\d+)/ 时，量词只作用于最后一个分支 ——
   *   「不大于4」命中的是「不大于」这三个字，捕获组是 undefined，
   *   Number(undefined) = NaN，x <= NaN 恒为 false，于是「不大于4」数出 0 个结果。
   *   形状对、数不对，最难查：它不报错，只是默默给出「没有哪个满足」。
   */
  // 带「不」的排在裸比较词前面 —— 「不大于」里含「大于」，
  //   顺序反了会被「大于 4」先吃掉，答案正好反过来。
  if ((m = /(?:不超过|不大于|至多)\s*(\d+)/.exec(t))) { const k = Number(m[1]); return x => x <= k; }
  if ((m = /(?:不小于|不少于|至少)\s*(\d+)/.exec(t))) { const k = Number(m[1]); return x => x >= k; }
  if ((m = /(?:大于)\s*(\d+)/.exec(t))) { const k = Number(m[1]); return x => x > k; }
  if ((m = /(?:小于)\s*(\d+)/.exec(t))) { const k = Number(m[1]); return x => x < k; }
  // 「是」可选 —— 条件提取已经把「出现」剥掉了，「2的倍数」和「是2的倍数」
  //   到这里长得一样。要求字面必须有「是」，就只有「恰好等于 2」那一支能命中。
  if ((m = /(?:是\s*)?(\d+)\s*的倍数/.exec(t))) { const k = Number(m[1]); return x => x % k === 0; }
  if ((m = /(\d+)\s*点/.exec(t))) { const k = Number(m[1]); return x => x === k; }
  if ((m = /(\d+)/.exec(t))) { const k = Number(m[1]); return x => x === k; }
  return null;
}

function predOf(t) {
  const raw = String(t).replace(/\s+/g, '');
  const parts = raw.split(/或者|或|并且|且/);
  const ops = raw.match(/或者|或|并且|且/g) || [];
  if (parts.length > 1) {
    const preds = parts.map(atomPred);
    if (preds.some(p => !p)) return null;
    // 混着「或」和「且」的题面（「偶数点或大于4且小于6」）有优先级问题，
    //   不猜 —— 猜错了答案错得理直气壮，比不答更糟。
    const isOr = ops.every(o => /或/.test(o));
    const isAnd = ops.every(o => /且/.test(o));
    if (!isOr && !isAnd) return null;
    return isOr ? (x => preds.some(p => p(x))) : (x => preds.every(p => p(x)));
  }
  return atomPred(raw);
}

/* ══════════ 入口 ══════════ */

export function askProbEnum(raw) {
  const q = String(raw || '').trim();
  if (!q) return null;
  if (!/概率/.test(q)) return null;

  const space = findSpace(q);
  if (!space) return null;

  // 条件在「出现 / 得到」之后、「的」之前。
  //   「掷一枚骰子，求出现偶数点的概率」→ 抓「偶数点」。
  //   抓不到就把「求…的概率」整段让出去，不硬猜。
  /* 条件本体的右边界是「的」，但「的倍数」里的「的」属于条件自己。
   *   只靠字符类排「的」做不到这件事（「3的倍数」会在 3 后面就断），
   *   只靠负向断言也做不到（字符类已经先把它挡在外面了）。
   *   所以分两步：先按「…的倍数」整串吃，吃不到再退回按「的」截断。
   *   顺序不能反 —— 反了「3 的倍数」永远走不到第一步。 */
  let mc = /(?:出现|得到|掷出|是|为)\s*([^，,。；;]+?的倍数)/.exec(q);
  if (!mc) mc = /(?:出现|得到|掷出|是|为)\s*([^，,。；;的]+?)(?:的|，|,|。|；|;|$)/.exec(q);
  if (!mc) return null;
  const cond = mc[1].trim();
  if (!cond) return null;

  const pred = predOf(cond);
  if (!pred) return null;

  const total = space.faces.length;
  const favFaces = space.faces.filter(f => pred(f));
  const fav = favFaces.length;

  const why = lawWhy('prob_classical_enum');
  const tail = why ? `（依据：${why}）` : '';
  const fmtFace = (f) => (typeof f === 'number' ? `${f}${space.unit}` : f);

  if (fav === 0) {
    return { ok: true, kind: '古典概型', value: 0,
      text: `掷一枚${space.name}共 ${total} 个等可能结果，没有哪个满足「${cond}」，`
        + `P = 0/${total} = 0${tail}` };
  }
  if (fav === total) {
    return { ok: true, kind: '古典概型', value: 1,
      text: `掷一枚${space.name}共 ${total} 个等可能结果，「${cond}」每个都满足，`
        + `P = ${total}/${total} = 1${tail}` };
  }

  const v = calc('prob_classical_enum', { fav, total });
  return { ok: true, kind: '古典概型', value: v,
    favourable: favFaces, total,
    text: `掷一枚${space.name}共 ${total} 个等可能结果，其中「${cond}」的有 ${fav} 个`
      + `（${favFaces.map(fmtFace).join('、')}），`
      + `P = ${fav}/${total} = ${numStr(v)}${tail}` };
}
