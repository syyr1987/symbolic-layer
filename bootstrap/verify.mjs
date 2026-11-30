/* verify.mjs —— P5 闭环第三步：验证
 *
 * 验证不是「跑一遍不报错」，是「和另一条已知正确的路径对撞」。
 *   自己跑通只说明没崩，说明不了算得对 —— P3 的快速幂就是这么错的：
 *   一路跑完、一路不报错、结果错得离谱。
 *
 * 对撞对象选兄弟算法（同 about 的另一条 procedure）：
 *   排序的结果唯一，归并和冒泡跑同一组输入必须出同一个序列。
 *   这个判据不依赖我写的期望值 —— 期望值是我写的就可能跟着我一起错。
 *
 * 对撞有边界：输出不唯一的算法（查找返回下标、斐波那契返回列表 vs 返回第 n 项）
 *   不能直接比。这里不猜，只认「结果整体可比较」的形态，比不了就报出来。
 */

import { calcLaw, setProcLaws } from '../sememe_calc.js';
import { rToNum, rStr } from '../school_trig.js';
import '../lib/all_ops.mjs';

/** 把过程返回的任意值压成可比较的形态。
 *  列表元素是根式对象（R），要转数字；单个值同理。 */
export function norm(v) {
  if (Array.isArray(v)) return v.map(norm);
  if (v && typeof v === 'object' && Array.isArray(v.terms)) return rToNum(v);
  return v;
}

/** 深比较（数字容差 1e-9）。 */
export function same(a, b) {
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!same(a[i], b[i])) return false;
    return true;
  }
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) < 1e-9;
  return a === b;
}

/** 深拷贝 bind 里的列表 —— 求值器的 wrap 会**原地**把元素换成 R 对象。
 *
 *  这不是洁癖：对撞要跑两次（候选一次、兄弟一次），用的是同一份输入。
 *  第一次跑完输入已经被改过，第二次拿到的就不是原始数组了 ——
 *  兄弟算法会拿到一堆 R 对象，比出来的结果没有意义。
 *  P3 踩过一次（brute 在 run 之后跑，结果全 -Infinity），这次必须从源头堵住。 */
function cloneBind(v) {
  if (Array.isArray(v)) return v.map(cloneBind);
  if (v && typeof v === 'object' && !Array.isArray(v.terms) && !Array.isArray(v)) {
    const o = {};
    for (const [k, x] of Object.entries(v)) o[k] = cloneBind(x);
    return o;
  }
  return v;
}

/** 跑一条过程。bind 里的列表元素会被求值器包成 R，输出时再压回来。 */
export function runProc(E, key, bind) {
  const law = E[key];
  if (!law) throw new Error(`过程表里没有 ${key}`);
  setProcLaws(E);
  const r = calcLaw(law, cloneBind(bind));
  return { value: norm(r.value), steps: r.steps, trace: r.trace };
}

/** 和兄弟算法对撞。
 *
 *  @param candidate  候选义原（还没落库）
 *  @param candidateKey  候选的 key（要临时注册进 E，因为递归要 call 到自己）
 *  @param siblingKey  对撞对象
 *  @param cases  输入组，每组是一个 bind 对象，比如 [{ A: [5,2,9,1] }]
 */
export function verifyBySibling({ E, candidate, candidateKey, siblingKey, cases }) {
  const pool = { ...E, [candidateKey]: candidate };
  const results = [];
  let pass = 0;

  for (const bind of cases) {
    const label = JSON.stringify(bind);
    let got, want, err = null;
    try {
      got = runProc(pool, candidateKey, bind).value;
    } catch (e) {
      err = '候选跑挂：' + e.message;
    }
    try {
      want = runProc(pool, siblingKey, bind).value;
    } catch (e) {
      err = (err ? err + ' / ' : '') + '兄弟跑挂：' + e.message;
    }
    const ok = !err && same(got, want);
    if (ok) pass++;
    results.push({ input: label, got, want, ok, err });
  }

  return { ok: pass === results.length && results.length > 0, pass, total: results.length, results };
}

/** 候选跑一组输入，只验不崩（对撞不了时的最低标准）。 */
export function smokeTest({ E, candidate, candidateKey, cases }) {
  const pool = { ...E, [candidateKey]: candidate };
  const results = [];
  for (const bind of cases) {
    try {
      const r = runProc(pool, candidateKey, bind);
      results.push({ input: JSON.stringify(bind), ok: true, got: r.value, steps: r.steps });
    } catch (e) {
      results.push({ input: JSON.stringify(bind), ok: false, err: e.message });
    }
  }
  return { ok: results.every(r => r.ok), pass: results.filter(r => r.ok).length, total: results.length, results };
}

/** 复杂度实测：给两组规模，看步数涨幅对不对得上声明的复杂度。
 *
 *  P3 建的办法 —— 过程通道每一轮迭代都留一条轨迹，偷偷用原生循环会把步数塌下来。
 *  这里只做粗判（不追求精确比值），作用是抓「声明 O(n log n) 实际 O(n^2)」这种。
 */
export function checkGrowth({ E, candidate, candidateKey, gen, n1, n2, expect }) {
  const pool = { ...E, [candidateKey]: candidate };
  let s1, s2;
  try {
    s1 = runProc(pool, candidateKey, gen(n1)).steps;
    s2 = runProc(pool, candidateKey, gen(n2)).steps;
  } catch (e) {
    return { ok: false, why: '跑挂：' + e.message };
  }
  const ratio = s2 / s1;
  const table = {
    'O(n)': [1.7, 2.4], 'O(n log n)': [2.0, 3.0], 'O(n^2)': [3.2, 4.8],
    'O(log n)': [1.0, 1.6], 'O(1)': [1.0, 1.3],
  };
  const band = table[expect];
  if (!band) return { ok: false, why: `没有 ${expect} 的判据带` };
  const ok = ratio >= band[0] && ratio <= band[1];
  return { ok, why: `n ${n1}→${n2}，步数 ${s1}→${s2}，涨 ${ratio.toFixed(2)} 倍（${expect} 判据带 ${band[0]}~${band[1]}）`, ratio, s1, s2 };
}
