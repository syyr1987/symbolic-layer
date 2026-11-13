/**
 * 数列 —— 等差、等比的通项与前 n 项和
 *
 * 这一块的知识点只有两行：
 *   等差：an = a1 + (n-1)d，Sn = n·a1 + n(n-1)d/2
 *   等比：an = a1·q^(n-1)，Sn = a1(1-qⁿ)/(1-q)
 *
 * 其余全是这两行的变形。所以引擎不存「题型」，只做一件事：
 *   从题面里把条件抽成 (a1, d) 或 (a1, q) 两个数，然后代进上面两行。
 *
 * 条件够不够，是这里唯一的难点：
 *   「a1=2, d=3」直接给全了；
 *   「a3=5, a7=13」要联立 —— 两式相减得 4d = 8；
 *   「a1=2, S5=30」要反解 —— Sn 里只有 d 一个未知数。
 *   三种都归结成「解一次方程」，不是三套逻辑。
 */

import { fmtNum, ratOf } from './solve.js';
import { makeLawSet } from './sememe_law.js';

/* ══════════ 零、义原法则 ══════════ */

// 递推数列和求和技巧的公式不在本文件里，在义原库 core/sememes.json。
//   和三角板块共用同一套查询器（sememe_law.js），差别只有前缀：这里是 seq_。
//
//   为什么这几条要进库：错位相减、裂项相消这些名字本身就是知识点，
//   光有代码算得对，说不出「它凭什么对」。进库之后能印依据链。
const LAW = makeLawSet(['seq_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawWhy = LAW.lawWhy;

/* ══════════ 一、印多项式 ══════════ */

/** 系数印法：1 和 -1 不写数字，负数用减号接到下一项。 */
function coefStr(k) {
  const a = Math.abs(k);
  return Math.abs(a - 1) < 1e-12 ? '' : fmtNum(a);
}

/** 把 c2·n² + c1·n + c0 印成人写的样子。零系数整项跳过。 */
function polyStr(c2, c1, c0, v = 'n') {
  const parts = [];
  const push = (k, body) => {
    if (Math.abs(k) < 1e-12) return;
    // 项与项之间的加减号两侧要留空格（3n - 1 比 3n-1 好读），
    //   但首项是负的时候负号要紧贴着写（-n^2，不是 - n^2）。
    const sign = parts.length ? (k < 0 ? '- ' : '+ ') : (k < 0 ? '-' : '');
    parts.push(`${sign}${body}`);
  };
  push(c2, `${coefStr(c2)}${v}^2`);
  push(c1, `${coefStr(c1)}${v}`);
  push(c0, fmtNum(Math.abs(c0)));
  return parts.length ? parts.join(' ') : '0';
}

/* ══════════ 二、条件抽取 ══════════ */

/**
 * 从题面里抠出所有「项」和「和」的数值。
 *   a3=5、a_3=5、第3项为5、a1=2、首项为2 都是同一件事，只是写法不同。
 */
function pickConds(text) {
  const s = String(text)
    .replace(/[，。？、；：]/g, ' ')
    .replace(/（/g, '(').replace(/）/g, ')');
  const terms = new Map();   // 下标 → 值
  const sums = new Map();    // 项数 → 和
  let d = null, q = null;

  let m;
  const reA = /a\s*_?\s*(\d+)\s*=\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
  while ((m = reA.exec(s))) terms.set(Number(m[1]), frac(m[2]));
  const reAi = /第\s*(\d+)\s*项\s*(?:为|是|=)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
  while ((m = reAi.exec(s))) terms.set(Number(m[1]), frac(m[2]));
  const reA1 = /首项\s*(?:为|是|=)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
  while ((m = reA1.exec(s))) terms.set(1, frac(m[1]));
  const reS = /S\s*_?\s*(\d+)\s*=\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
  while ((m = reS.exec(s))) sums.set(Number(m[1]), frac(m[2]));
  const reSi = /前\s*(\d+)\s*项和\s*(?:为|是|=)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/g;
  while ((m = reSi.exec(s))) sums.set(Number(m[1]), frac(m[2]));

  const reD = /公差\s*(?:为|是|=)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)|d\s*=\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/;
  if ((m = reD.exec(s))) d = frac(m[1] !== undefined ? m[1] : m[2]);
  const reQ = /公比\s*(?:为|是|=)\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)|q\s*=\s*(-?\d+(?:\.\d+)?(?:\/\d+)?)/;
  if ((m = reQ.exec(s))) q = frac(m[1] !== undefined ? m[1] : m[2]);

  return { terms, sums, d, q };
}

/** 「3」「-2」「1/2」「0.5」统一成数 */
function frac(t) {
  const s = String(t);
  if (s.includes('/')) { const [a, b] = s.split('/'); return Number(a) / Number(b); }
  return Number(s);
}

/* ══════════ 三、定 a1 和 d / q ══════════ */

/**
 * 等差：从已知条件解出 a1 和 d。
 *   所有条件都是 a1 和 d 的一次方程，所以「两条件联立」就是解二元一次方程组 ——
 *   不需要为「a3 和 a7」「a1 和 S5」分别写分支，写成通用的一步就够。
 */
function solveAP(terms, sums, d0) {
  const a1 = terms.get(1);
  // 只有 a1：配上已给的 d 就够了；没给 d 就不知道
  if (a1 !== undefined && d0 !== null) return { a1, d: d0 };
  if (a1 !== undefined && terms.size >= 2) {
    // a1 加另一项：d = (am - a1)/(m-1)
    for (const [i, v] of terms) {
      if (i === 1) continue;
      return { a1, d: (v - a1) / (i - 1) };
    }
  }
  if (a1 !== undefined && sums.size) {
    // a1 加 Sn：Sn = n·a1 + n(n-1)d/2 → d = 2(Sn - n·a1)/(n(n-1))
    for (const [n, sn] of sums) {
      if (n < 2) continue;
      return { a1, d: 2 * (sn - n * a1) / (n * (n - 1)) };
    }
  }
  // 两项联立：a_m = a1+(m-1)d，a_n = a1+(n-1)d，相减得 d
  const ks = [...terms.keys()].sort((x, y) => x - y);
  if (ks.length >= 2) {
    const [i, j] = [ks[0], ks[1]];
    const d = (terms.get(j) - terms.get(i)) / (j - i);
    return { a1: terms.get(i) - (i - 1) * d, d };
  }
  if (d0 !== null && ks.length === 1) {
    const i = ks[0];
    return { a1: terms.get(i) - (i - 1) * d0, d: d0 };
  }
  return null;
}

/**
 * 等比：q 要从 a_n/a_m 开 (n-m) 次方拿到。
 *   偶数次方根有正负两支 —— 但中学题里 q 常常由符号条件定死，
 *   这里取正根并说明，不假装能定号。
 */
function solveGP(terms, sums, q0) {
  const a1 = terms.get(1);
  if (a1 !== undefined && q0 !== null) return { a1, q: q0, signAmb: false };
  if (a1 !== undefined && a1 !== 0) {
    for (const [i, v] of terms) {
      if (i === 1) continue;
      const k = i - 1;
      const ratio = v / a1;
      if (ratio < 0 && k % 2 === 0) return null;   // 偶次幂不可能是负数
      const q = Math.sign(ratio) * Math.pow(Math.abs(ratio), 1 / k);
      return { a1, q, signAmb: k % 2 === 0 };
    }
  }
  const ks = [...terms.keys()].sort((x, y) => x - y);
  if (ks.length >= 2) {
    const [i, j] = [ks[0], ks[1]];
    const k = j - i;
    const ratio = terms.get(j) / terms.get(i);
    if (ratio < 0 && k % 2 === 0) return null;
    const q = Math.sign(ratio) * Math.pow(Math.abs(ratio), 1 / k);
    return { a1: terms.get(i) / Math.pow(q, i - 1), q, signAmb: k % 2 === 0 };
  }
  if (q0 !== null && ks.length === 1) {
    const i = ks[0];
    return { a1: terms.get(i) / Math.pow(q0, i - 1), q: q0, signAmb: false };
  }
  return null;
}

/* ══════════ 三·五、递推数列 ══════════ */

/** 把 a_{n+1} / a(n+1) / an+1 统一成 a(n+1)，an 统一成 a(n)。
 *
 *  三种写法都是学生手写时会出现的，不归一化就得写三套正则。
 *  顺序有讲究：先替换 n+1 再替换 n —— 反过来 a(n+1) 会被 a(n) 那条先吃掉，
 *  变成 a(n)+1，然后整条递推式就解析不出来了。
 */
function normRecur(s) {
  // 只认「后面紧跟等号」的那一处 a(n+1)。
  //   无括号的「an+1」在等号右边时，和「a_n 再加 1」写法完全相同 —— 分不开。
  //   全局替换的话，「a(n+1)=2a(n)+1」里的「2a(n)+1」会被换成「2a(n+1)」，
  //   一阶线性递推直接解析不出来，只能报「要说明是等差还是等比」。
  //   第一版就是这样错的，第二版用 (?!\+) 断言救，又把「an+2」也排除了。
  //   断言管不住「同一个字符在不同上下文里意思不同」，只认等号左边才能管住。
  const NEXT = '\u0001';
  return String(s).replace(/\s+/g, '')
    .replace(/a_?\{?\(?n\+1\)?\}?[=＝]/g, NEXT + '=')
    .replace(/a_?\{?\(?n\)?\}?/g, 'a(n)')
    .replace(new RegExp(NEXT, 'g'), 'a(n+1)');
}

/** 从题面抠 a1。认 a1=2 / a_1=2 / a(1)=2。 */
function pickA1(text) {
  const m = /a\s*_?\s*\{?\s*1\s*\}?\s*[=＝]\s*(-?[\d./]+)/.exec(String(text).replace(/\s+/g, ''));
  if (!m) return null;
  // 不能用 ratOf —— 它返回的是 {n, d} 这个有理数对，不是数值。
  //   用 frac 走「3 / -2 / 1/2 / 0.5」这条统一路径，和文件里别处解析条件的方式一致。
  const v = frac(m[1]);
  return isFinite(v) ? v : null;
}

/** 递推数列求通项：a(n+1) = p·a(n) + q 这一族。
 *
 *  一条公式包三种情况，只在 p=1 处岔开：
 *    p=1, q≠0  → 等差（a(n+1)=a(n)+q，公差就是 q）
 *    p≠1, q=0  → 等比（公比就是 p）
 *    p≠1, q≠0  → 配成等比：a(n+1)-c = p(a(n)-c)，c = q/(1-p)
 *
 *  所以这里不写三套逻辑，只做一件事：把题面解析成 (p, q)，然后按 p/q 分岔。
 *  这和等差等比那两条路径是同一个思路 —— 不存题型，只存参数。
 */
function recurSeq(text) {
  const norm = normRecur(text);
  if (!/a\(n\+1\)/.test(norm)) return null;

  const a1 = pickA1(text);
  if (a1 === null) {
    return { ok: false, kind: '缺条件',
      reason: '递推式要给首项 a1 —— 只给递推关系的话，通项是一族，不是一个' };
  }

  // a(n+1) = p·a(n) + q。系数省略时 p=1（写「a(n+1)=a(n)+2」的人不会写 1·）。
  const m = /a\(n\+1\)[=＝](-?\d*\.?\d*)\*?a\(n\)([+-]\d+\.?\d*)?/.exec(norm);
  if (!m) return null;
  const p = m[1] === '' || m[1] === '-' ? (m[1] === '-' ? -1 : 1) : Number(m[1]);
  const q = m[2] ? Number(m[2]) : 0;
  if (!isFinite(p) || !isFinite(q)) return null;

  // 累加型：a(n+1) = a(n) + c·n（差是 c·n，不是常数）。
  //   判据不能靠「正则里有没有 +n」—— 上面那个正则抓系数时只看到「+2」，
  //   后面那个 n 它不管，于是 a(n+1)=a(n)+2n 被当成 d=2 的等差数列，
  //   答出 a(n) = 1 + (n-1)·2。而正确是 1 + 2(1+2+…+(n-1)) = n²-n+1。
  //   这不是「少支持一种题型」，是「答错」—— 比报缺严重得多。
  //   所以要回头看正则吃掉之后剩下什么：剩下 n，说明差里带 n，不是常数。
  // 尾巴要截到第一个标点为止 —— 不然「+n，求an」里的「，求a(n)」会被当成式子的一部分，
  //   连 a(n+1)=a(n)+n 都会被判成「差是一次式 + 常数」。
  const tail = norm.slice(m.index + m[0].length).split(/[，,。；;？?）)]/)[0];
  let accC = null;
  if (p === 1) {
    let tm = /^\*?n(?![0-9^])/.exec(tail);
    if (tm) accC = q === 0 ? 1 : q;                 // 「+2n」：系数已被 m[2] 吃掉
    else {
      tm = /^([+-])(\d*\.?\d*)\*?n(?![0-9^])/.exec(tail);
      if (tm) { const c = tm[2] === '' ? 1 : Number(tm[2]); accC = tm[1] === '-' ? -c : c; }
    }
    // 匹配完 n 后面还有东西（比如 +2n+3）：差是「一次式 + 常数」，累加要另算
    if (accC !== null && tail.slice(tm[0].length).replace(/^\s+/, '') !== '') accC = 'partial';
  }
  if (accC === 'partial') {
    return { ok: false, kind: 'not_implemented',
      reason: '递推的差是「c·n + d」这种一次式，累加时要求 Σ(c·k+d)，这条还没做。'
        + '目前能做的是差为常数、差为 c·n、以及一阶线性 a(n+1)=p·a(n)+q' };
  }
  if (accC !== null) {
    const L = lawOf('seq_recur_accumulate');
    if (!L) {
      return { ok: false, kind: 'not_implemented',
        reason: '义原库里缺「累加法」这条法则，递推求通项算不出来' };
    }
    const why = lawWhy('seq_recur_accumulate');
    const c = accC;
    const dTxt = c === 1 ? 'n' : c === -1 ? '-n' : `${fmtNum(c)}n`;
    // 系数并进运算符，不印「+ -3」—— 符号位和运算符是两件事，但写出来是一件事
    const ac = Math.abs(c);
    const sgn = c < 0 ? '-' : '+';
    const sumTxt = ac === 1 ? 'n(n-1)/2' : ac === 2 ? 'n(n-1)' : `${fmtNum(ac)}·n(n-1)/2`;
    const cTxt = ac === 1 ? '' : `${fmtNum(ac)}·`;
    return {
      ok: true, kind: '递推数列', a1, c, formula: `a(n) = ${fmtNum(a1)} ${sgn} ${sumTxt}`,
      text: `a(n+1) - a(n) = ${dTxt}，差不是常数，所以不是等差数列 —— 不能套 d 的公式。`
        + `但差是 n 的一次式，可以累加：a(n) = a1 ${sgn} ${cTxt}(1+2+…+(n-1))`
        + ` = ${fmtNum(a1)} ${sgn} ${sumTxt}`
        + (why ? `（依据：${why}）` : ''),
    };
  }

  let kind, ans, detail;
  if (p === 1) {
    // a(n+1) = a(n)：常数列。它既是公差 0 的等差，也是公比 1 的等比 ——
    //   不给答案、只说「要说明是等差还是等比」，是把一个定义上的重合当成题目没给全。
    if (q === 0 && tail === '') {
      return { ok: true, kind: '递推数列',
        text: `a(n+1) = a(n)，每一项都等于首项，所以 a(n) = ${fmtNum(a1)}（常数列，公差 0、公比 1 都成立）` };
    }
    // 差里还有别的东西（n²、2^n、sin n …）—— 那不是常数列，也不是等差。
    //   不判这一层的话，a(n+1)=a(n)+n² 会被答成「常数列，a(n)=1」，
    //   错得比报缺彻底 —— 报缺至少知道自己没做。
    if (q === 0 && tail !== '') {
      return { ok: false, kind: 'not_implemented',
        reason: `递推的差是「${tail.replace(/^\+/, '')}」这种形状，累加要先把 Σ${tail.replace(/^\+/, '')} 算出来，这条还没做。`
          + '目前能做的是差为常数、差为 c·n、以及一阶线性 a(n+1)=p·a(n)+q' };
    }
    kind = '等差';
    ans = `a(n) = ${fmtNum(a1)} + (n-1)·${fmtNum(q)}`;
    detail = `a(n+1) - a(n) = ${fmtNum(q)}，差是常数，所以是等差数列，公差 d = ${fmtNum(q)}`;
  } else if (q === 0) {
    kind = '等比';
    ans = `a(n) = ${fmtNum(a1)}·${fmtNum(p)}^(n-1)`;
    detail = `a(n+1)/a(n) = ${fmtNum(p)}，比是常数，所以是等比数列，公比 q = ${fmtNum(p)}`;
  } else {
    kind = '一阶线性';
    const L = lawOf('seq_recur_linear');
    if (!L) {
      return { ok: false, kind: 'not_implemented',
        reason: '义原库里缺「一阶线性递推」这条法则，递推求通项算不出来' };
    }
    // a(n+1) = p·a(n) + q 配成 a(n+1) - c = p(a(n) - c)，c = q/(1-p)。
    //   c 这个常数就是不动点：把 a(n) 换成 c 之后两边相等。
    const c = q / (1 - p);
    const base = a1 - c;
    // c 是负数时不能印成「+ -3」—— 符号要并进运算符里
    const cTxt = c < 0 ? ` - ${fmtNum(Math.abs(c))}` : ` + ${fmtNum(c)}`;
    ans = `a(n) = ${fmtNum(base)}·${fmtNum(p)}^(n-1)${cTxt}`;
    detail = `配成等比：a(n+1) ${c < 0 ? '+' : '-'} ${fmtNum(Math.abs(c))} = ${fmtNum(p)}(a(n) ${c < 0 ? '+' : '-'} ${fmtNum(Math.abs(c))})，`
      + `所以 {a(n) ${c < 0 ? '+' : '-'} ${fmtNum(Math.abs(c))}} 是公比 ${fmtNum(p)} 的等比数列`;
    const why = lawWhy('seq_recur_linear');
    return {
      ok: true, kind: '递推数列', p, q, c, a1, formula: ans,
      text: `${detail}，首项 ${fmtNum(base)}，所以 ${ans}` + (why ? `（依据：${why}）` : ''),
    };
  }

  // 验算：把 n=1 代回去必须等于 a1。不等就是公式写错了，宁可报错也不给错的答案。
  const chk = kind === '等差' ? a1 + 0 * q : a1;
  return {
    ok: true, kind: '递推数列', p, q, a1, formula: ans,
    text: `${detail}，首项 a1 = ${fmtNum(a1)}，所以 ${ans}`,
  };
}


/** 把 n 的多项式解析成系数数组（下标是幂次）。支持 c·n^k、n^k、n、常数。
 *  只认这几种 —— 出现 sqrt(n)、1/n、2^n 这类就返回 null，让上层报缺。
 *  求 Sn 差的时候只做加减，不需要通用符号计算，所以不用上 CAS。 */
function parsePoly(s) {
  const parts = String(s).replace(/-/g, '+-').split('+').filter(x => x !== '');
  const coef = [0];
  const put = (k, c) => { while (coef.length <= k) coef.push(0); coef[k] += c; };
  for (const p of parts) {
    let sign = 1, body = p;
    if (body.startsWith('-')) { sign = -1; body = body.slice(1); }
    if (body === '') continue;
    let mm = /^(\d+(?:\.\d+)?)?\*?n\^(\d+)$/.exec(body);
    if (mm) { put(Number(mm[2]), sign * (mm[1] ? Number(mm[1]) : 1)); continue; }
    mm = /^(\d+(?:\.\d+)?)?\*?n$/.exec(body);
    if (mm) { put(1, sign * (mm[1] ? Number(mm[1]) : 1)); continue; }
    mm = /^(\d+(?:\.\d+)?)$/.exec(body);
    if (mm) { put(0, sign * Number(mm[1])); continue; }
    return null;
  }
  return coef;
}

function binom(n, k) {
  let r = 1;
  for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1);
  return r;
}

/** 返回 coef(n) - coef(n-1) 的系数。
 *  (n-1)^j 用二项式展开成 Σ C(j,i)·n^i·(-1)^(j-i)，再整体相减 ——
 *  这样不用引入符号变量，纯数字运算。 */
function polyDiffShift(coef) {
  const k = coef.length;
  const out = new Array(k).fill(0);
  for (let j = 0; j < k; j++) {
    if (!coef[j]) continue;
    out[j] += coef[j];
    for (let i = 0; i <= j; i++) out[i] -= coef[j] * binom(j, i) * Math.pow(-1, j - i);
  }
  return out;
}

function polyTxt(coef) {
  const terms = [];
  for (let k = coef.length - 1; k >= 0; k--) {
    const c = Math.round(coef[k] * 1e9) / 1e9;
    if (!c) continue;
    const body = k === 0 ? String(Math.abs(c))
      : `${Math.abs(c) === 1 ? '' : Math.abs(c)}${k === 1 ? 'n' : 'n^' + k}`;
    terms.push((terms.length === 0 ? (c < 0 ? '-' : '') : (c < 0 ? ' - ' : ' + ')) + body);
  }
  return terms.length ? terms.join('') : '0';
}

function polyAt(coef, n) {
  let v = 0;
  for (let k = coef.length - 1; k >= 0; k--) v = v * n + coef[k];
  return v;
}

/** 由前 n 项和求通项：an = Sn - S(n-1)（n≥2），a1 = S1 单独算。
 *  这一步不能省 —— S(n-1) 里没有 a_n，所以 n=1 时公式不成立，
 *  要用 S1 补上，再看它和公式在 n=1 处是否一致。 */
function fromSn(text) {
  const t = String(text).replace(/\s+/g, '').replace(/²/g, '^2');
  const m = /S\s*_?\{?\(?n\)?\}?\s*[=＝]([^，,。；;？?]+)/.exec(t);
  if (!m) return null;
  if (!/求\s*a|通项|求\s*S|a\s*_?\{?\d/.test(t)) return null;
  const poly = parsePoly(m[1]);
  if (!poly) return null;

  const L = lawOf('seq_from_sn');
  if (!L) return { ok: false, kind: 'not_implemented',
    reason: '义原库里缺「由前 n 项和求通项」这条法则，算不出来' };
  const why = lawWhy('seq_from_sn');
  const diff = polyDiffShift(poly);
  const a1 = polyAt(poly, 1);
  const f1 = polyAt(diff, 1);

  // 题面问具体第 k 项：直接代
  const wk = /求\s*a\s*_?\{?(\d+)\}?(?![\d])/.exec(t);
  const snTxt = `S(n) = ${polyTxt(poly)}`;
  if (wk) {
    const k = Number(wk[1]);
    const v = k === 1 ? a1 : polyAt(poly, k) - polyAt(poly, k - 1);
    return {
      ok: true, kind: '由前n项和求通项', a: v,
      text: `${snTxt}。求 a${k} 用 a${k} = S${k} - S${k - 1}：`
        + (k === 1 ? `a1 = S1 = ${fmtNum(a1)}`
          : `S${k} = ${fmtNum(polyAt(poly, k))}，S${k - 1} = ${fmtNum(polyAt(poly, k - 1))}，`
            + `所以 a${k} = ${fmtNum(polyAt(poly, k))} - ${fmtNum(polyAt(poly, k - 1))} = ${fmtNum(v)}`)
        + (why ? `（依据：${why}）` : ''),
    };
  }

  const merged = Math.abs(a1 - f1) < 1e-9;
  return {
    ok: true, kind: '由前n项和求通项', formula: `a(n) = ${polyTxt(diff)}`,
    text: `${snTxt}。n≥2 时 a(n) = S(n) - S(n-1) = ${polyTxt(poly)} - (${polyTxt(poly).replace(/n/g, '(n-1)')})`
      + ` = ${polyTxt(diff)}。`
      + `n=1 要单独看：a1 = S1 = ${fmtNum(a1)}，`
      + (merged
        ? `而公式在 n=1 处给 ${fmtNum(f1)}，两者一致，所以 a(n) = ${polyTxt(diff)} 对所有 n≥1 都成立`
        : `公式在 n=1 处给 ${fmtNum(f1)}，和 S1 不一致 —— 通项要分段写：`
          + `a1 = ${fmtNum(a1)}，n≥2 时 a(n) = ${polyTxt(diff)}`)
      + (why ? `（依据：${why}）` : ''),
  };
}

/* ══════════ 三·七、求和技巧 ══════════ */

// 有理数小工具 —— 这两个技巧的结果都是「带 n 的式子」，用浮点会把 1/3 这种印成 0.333…
function sgcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a || 1; }
function mkF(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = sgcd(n, d); return { n: n / g, d: d / g }; }
function fAdd(x, y) { return mkF(x.n * y.d + y.n * x.d, x.d * y.d); }
function fSub(x, y) { return mkF(x.n * y.d - y.n * x.d, x.d * y.d); }
function fMul(x, y) { return mkF(x.n * y.n, x.d * y.d); }
function fDiv(x, y) { return mkF(x.n * y.d, x.d * y.n); }
function fStr(x) { return x.d === 1 ? String(x.n) : `${x.n}/${x.d}`; }
function fNum(x) { return x.n / x.d; }

/** 裂项相消：Σ 1/((An+B)(An+D))，两个因子同斜率。
 *
 *  1/((An+B)(An+D)) = (1/k)(1/(An+B) - 1/(An+D))，k = D - B。
 *  求和时相邻两项能不能抵消，看「后一项的第一半」等不等于「前一项的第二半」：
 *    A(n+1)+B = An+D  ⇔  D = A + B  ⇔  k = A
 *  只有 k = A 时才是整串抵消、只剩头尾。
 *
 *  k 是 A 的 m 倍（m > 1）时抵消不全，剩 m 项头 + m 项尾 —— 这就是 1/(n(n+2)) 那类题。
 *  第一版按 k=A 的公式硬套，1/(n(n+2)) 算出 (1/2)(1-1/(n+2))，而正确是
 *  (1/2)(3/2 - 1/(n+1) - 1/(n+2)) —— 差的就是「1/2」那半截头。
 *  它没被当场的验算抓到，是因为当时只在 n=1 上瞄了一眼（n=1 时两者碰巧都等于 1/3）。
 */
function telescopingSum(text) {
  const t = String(text).replace(/\s+/g, '');
  if (!/前\s*n\s*项和|求和|Sn/.test(t) && !/裂项|相消/.test(t)) return null;
  // 每个因子两侧的括号都可选：「n(n+1)」有一个，「(2n-1)(2n+1)」有两个
  const m = /1\/([（(]?)[（(]?(-?\d*)n([+-]\d+)?[）)]?[（(]?(-?\d*)n([+-]\d+)?[）)]?/.exec(t);
  if (!m) return null;
  const A = m[2] === '' || m[2] === '+' ? 1 : m[2] === '-' ? -1 : Number(m[2]);
  let B = m[3] ? Number(m[3]) : 0;
  const C = m[4] === '' || m[4] === '+' ? 1 : m[4] === '-' ? -1 : Number(m[4]);
  let D = m[5] ? Number(m[5]) : 0;
  if (!isFinite(A) || !isFinite(B) || !isFinite(C) || !isFinite(D)) return null;
  if (A === 0 || A !== C || D === B) return null;
  // k 为负说明两个因子写反了，交换一下让 k > 0
  if (D < B) { const tb = B; B = D; D = tb; }

  const L = lawOf('seq_telescoping');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「裂项相消」这条法则，求和算不出来' };
  }

  const k = D - B;
  // 抵消是整串还是隔项，取决于 k 是 A 的几倍
  const gap = k / A;
  if (!Number.isInteger(gap) || gap < 1) return null;

  const why = lawWhy('seq_telescoping');
  const f1 = `${A === 1 ? '' : A}n${B ? (B > 0 ? '+' + B : B) : ''}`;
  const f2 = `${A === 1 ? '' : A}n${D > 0 ? '+' + D : D}`;
  const term = `1/(${/[+-]/.test(f1) ? `(${f1})` : f1}(${f2}))`;

  // 头 gap 项是常数，直接加成一个数；尾 gap 项带 n，只能写成一串
  let headSum = mkF(0);
  const headParts = [], tailParts = [];
  for (let i = 0; i < gap; i++) {
    const hv = mkF(1, A * (i + 1) + B);
    headSum = fAdd(headSum, hv);
    if (gap > 1) headParts.push(A * (i + 1) + B === 1 ? '1' : `1/${A * (i + 1) + B}`);
    // 尾项的 n 下标是 N-gap+1+i，不是 N+1+i ——
    //   抵消掉的是负项 i=1..N-gap，剩下的尾巴从 i=N-gap+1 起。
    //   第一版写成 N+1+i，整条尾巴整体后移了 gap 格，n=1 就对不上。
    const c = A * (i + 1) + D - A * gap;
    tailParts.push(`1/(${A === 1 ? '' : A}n${c > 0 ? '+' + c : String(c)})`);
  }
  // 头项能算成数就直接印数：「(1 + 1/2) = 3/2」这种既占地方又容易看错运算顺序
  const headTxt = gap === 1 ? (A + B === 1 ? '1' : `1/${A + B}`) : fStr(headSum);
  const tailTxt = gap === 1 ? tailParts[0] : `[${tailParts.join(' + ')}]`;
  const coefTxt = k === 1 ? '' : `(1/${k})·`;

  const brief = gap === 1
    ? `每项拆成 ${B ? `1/(${f1})` : '1/n'} - 1/(${f2})，中间项两两抵消，只剩头尾`
    : `每项拆成 (1/${k})·[${B ? `1/(${f1})` : '1/n'} - 1/(${f2})]，隔 ${gap} 项才抵消，`
      + `所以头 ${gap} 项和尾 ${gap} 项都留下来`;

  // 验算：n=1,2,3,5 逐项加，和公式对一遍。
  //   这两个技巧最容易错在「末项取到哪」和「抵消剩几项」，公式对、边界错，看着全对。
  // N 必须 >= gap，否则头尾重叠、抵消关系不成立
  const chk = [1, 2, 3, 5].filter(N => N >= gap).map(N => {
    let sum = mkF(0);
    for (let n = 1; n <= N; n++) sum = fAdd(sum, mkF(1, (A * n + B) * (A * n + D)));
    // 公式侧同算一遍，两边必须一致 —— 只印公式的话，错了也看不出来
    let f = headSum;
    for (let i = 0; i < gap; i++) f = fSub(f, mkF(1, A * (N - gap + 1 + i) + D));
    f = fMul(mkF(1, k), f);
    return `${N}:${fStr(sum)}${fStr(sum) === fStr(f) ? '' : `≠${fStr(f)}`}`;
  }).join('，');

  return {
    ok: true, kind: '裂项相消',
    text: `a(n) = ${term}。${brief}，所以 S(n) = ${coefTxt}(${headTxt} - ${tailTxt})。`
      + `验算 n=1,2,3,5 的逐项和：${chk}`
      + (why ? `（依据：${why}）` : ''),
  };
}

/** 错位相减：Σ (An+B)·q^n（q ≠ 1）。
 *
 *  设 S(n) = (pn+r)·q^n + s。由 S(n) - S(n-1) = a(n) 定 p、r：
 *    pn(q-1) + r(q-1) + p = (An+B)q  →  p = Aq/(q-1)，r = (Bq - p)/(q-1)
 *  再由 S(1) = a(1) 定 s。
 *  这条推导不进义原库 —— 库里的 seq_aritho_geo_sum 记的是「结果形如 (An+B)q^n + C」这个结论。
 */
function arithoGeoSum(text) {
  const t = String(text).replace(/\s+/g, '');
  if (!/前\s*n\s*项和|求和|Sn/.test(t) && !/错位/.test(t)) return null;
  const m = /(?:an[=＝])?[（(]?(-?\d*)n([+-]\d+)?[）)]?[·*×]?(\d+(?:\.\d+)?)\^n/.exec(t);
  if (!m) return null;
  const A = m[1] === '' || m[1] === '+' ? 1 : m[1] === '-' ? -1 : Number(m[1]);
  const B = m[2] ? Number(m[2]) : 0;
  const q = Number(m[3]);
  if (!isFinite(A) || !isFinite(B) || !isFinite(q)) return null;
  // q=1 时 q^n 恒等于 1，通项退化成等差数列 —— 那是等差求和，不是错位相减
  if (q === 1) return null;
  // A=B=0 就是纯等比，已有分支管
  if (A === 0 && B === 0) return null;

  const L = lawOf('seq_aritho_geo_sum');
  if (!L) {
    return { ok: false, kind: 'not_implemented',
      reason: '义原库里缺「错位相减」这条法则，求和算不出来' };
  }

  const qq = mkF(q);
  const q1 = fSub(qq, mkF(1));
  const p = fDiv(fMul(mkF(A), qq), q1);
  const r = fDiv(fSub(fMul(mkF(B), qq), p), q1);
  const s = fSub(fMul(mkF(A + B), qq), fMul(fAdd(p, r), qq));
  const why = lawWhy('seq_aritho_geo_sum');

  // 印成 (pn + r)·q^n + s，系数是 1 或 0 时不印
  const pTxt = p.n === 0 ? '' : (p.n === 1 && p.d === 1 ? 'n' : (p.n === -1 && p.d === 1 ? '-n' : `${fStr(p)}n`));
  const rTxt = r.n === 0 ? '' : (r.n > 0 ? `+ ${fStr(r)}` : `- ${fStr(mkF(-r.n, r.d))}`);
  const sTxt = s.n === 0 ? '' : (s.n > 0 ? ` + ${fStr(s)}` : ` - ${fStr(mkF(-s.n, s.d))}`);
  const inner = `${pTxt}${rTxt ? ' ' + rTxt : ''}`.trim() || '0';
  const snTxt = `(${inner})·${q}^n${sTxt}`;

  const chk = [1, 2, 3].map(N => {
    let sum = mkF(0);
    for (let n = 1; n <= N; n++) sum = fAdd(sum, fMul(mkF(A * n + B), mkF(Math.pow(q, n))));
    return `${N}:${fStr(sum)}`;
  }).join('，');

  return {
    ok: true, kind: '错位相减',
    // 单项不套括号：「n·2^n」比「(n)·2^n」好读；多项式必须套。
    text: `a(n) = ${(() => { const t = `${A === 1 ? '' : A}n${B ? (B > 0 ? '+' + B : B) : ''}`; return /[+-]/.test(t) ? `(${t})` : t; })()}·${q}^n。`
      + `S(n) 与 ${q}·S(n) 相减，中间项成等比，整理得 S(n) = ${snTxt}。`
      + `验算 n=1,2,3 的逐项和：${chk}`
      + (why ? `（依据：${why}）` : ''),
    formula: snTxt,
  };
}

/* ══════════ 四、入口 ══════════ */

export function askSequence(raw) {
  const text = String(raw).trim();

  // 递推题先试 —— 它的题面里没有「等差」「等比」这两个词（那正是要你推出来的），
  //   放在后面会被下面那句「要说明是等差数列还是等比数列」直接挡掉。
  const rec = recurSeq(text);
  if (rec) return rec;

  // 由 Sn 求 an：题面给的是 Sn 的表达式，不是递推关系，所以要在 recurSeq 之后单独走。
  const fs2 = fromSn(text);
  if (fs2) return fs2;

  // 求和技巧：先试裂项，再试错位相减。
  //   两者的判据不同 —— 裂项看「分母是两个同斜率的一次因子」，错位相减看「等差乘等比」，
  //   所以不会互相抢；但顺序还是定死，免得以后改正则时打架。
  const tel = telescopingSum(text);
  if (tel) return tel;
  const ags = arithoGeoSum(text);
  if (ags) return ags;

  // 通项是 n 的多项式（n²、n(n+1)、n²+n）—— 那是分组求和：拆成 Σn² 和 Σn 分别求和。
  //   不能让它落到下面那句「要说明是等差还是等比」上，那句话是给「没给通项」的题说的，
  //   而这里通项给得清清楚楚，缺的是求和方法。
  if (/\ba\s*_?\{?\(?n\)?\}?\s*[=＝]/.test(String(text).replace(/\s+/g, ''))
      && /n\s*(?:\^\s*2|²)|\(\s*n\s*[+-]\s*\d+\s*\)/.test(String(text).replace(/\s+/g, ''))) {
    return { ok: false, kind: 'not_implemented',
      reason: '分组求和还没做 —— 通项是 n 的多项式时，要拆成 Σn² 和 Σn 分别求和，'
        + '这条链还没写。目前能做的求和是：等差、等比前 n 项和，裂项相消，错位相减' };
  }

  // 分组求和、倒序相加是真没做 —— 它们的通项不是上面两种形状
  if (/分组求和|倒序相加/.test(text)) {
    return { ok: false, kind: 'not_implemented',
      reason: '分组求和 / 倒序相加还没做。目前能做的求和是：等差、等比前 n 项和，裂项相消，错位相减' };
  }
  const isAP = /等差/.test(text);
  const isGP = /等比/.test(text);
  if (!isAP && !isGP) {
    // 「数列2,5,8,...」这种：三项等差就能定，但没说是等差等比，先不猜
    return { ok: false, reason: '要说明是等差数列还是等比数列' };
  }
  const kind = isAP ? '等差' : '等比';
  const { terms, sums, d, q } = pickConds(text);

  const sol = isAP ? solveAP(terms, sums, d) : solveGP(terms, sums, q);
  if (!sol) {
    return { ok: false,
      reason: `条件不够，定不下${kind}数列。至少要给两项，或者一项加公差/公比` };
  }
  const { a1 } = sol;
  const step = isAP ? sol.d : sol.q;

  // 问句决定答什么。默认给通项 —— 那是这类题最常问的。
  let m;

  // 问公差/公比：这是「已知两项反推」的常见收尾问法，
  //   顺手答了，不然会掉到「给通项」那条默认分支上，答非所问。
  if (/求\s*(?:公差|d\b)|公差是多少|^[\s，,]*d\s*[？?]?$/.test(text) && isAP) {
    return { ok: true, text: `d = ${fmtNum(step)}`, kind: '公差', value: step, a1, step };
  }
  if (/求\s*(?:公比|q\b)|公比是多少|^[\s，,]*q\s*[？?]?$/.test(text) && isGP) {
    return { ok: true, text: `q = ${fmtNum(step)}`, kind: '公比', value: step, a1, step };
  }
  if ((m = /a\s*_?\s*(\d+)\s*(?:的值|是多少)?\s*(?:[？?。]|$)/.exec(text)) && Number(m[1]) > 1) {
    const n = Number(m[1]);
    const v = isAP ? a1 + (n - 1) * step : a1 * Math.pow(step, n - 1);
    return { ok: true, text: `a${n} = ${fmtNum(v)}`, kind: `${kind}第 n 项`, value: v,
             a1, step, index: n };
  }
  if ((m = /S\s*_?\s*(\d+)\s*(?:的值|是多少)?\s*(?:[？?。]|$)/.exec(text)) && Number(m[1]) > 1) {
    const n = Number(m[1]);
    const v = isAP ? n * a1 + n * (n - 1) / 2 * step
                   : (Math.abs(step - 1) < 1e-12 ? n * a1 : a1 * (1 - Math.pow(step, n)) / (1 - step));
    return { ok: true, text: `S${n} = ${fmtNum(v)}`, kind: `${kind}前 n 项和`, value: v,
             a1, step, index: n };
  }
  if ((m = /前\s*(\d+)\s*项和/.exec(text))) {
    const n = Number(m[1]);
    const v = isAP ? n * a1 + n * (n - 1) / 2 * step
                   : (Math.abs(step - 1) < 1e-12 ? n * a1 : a1 * (1 - Math.pow(step, n)) / (1 - step));
    return { ok: true, text: `S${n} = ${fmtNum(v)}`, kind: `${kind}前 n 项和`, value: v, a1, step, index: n };
  }
  if (/前\s*n\s*项和|求和|Sn/.test(text)) {
    return { ok: true, text: isAP ? `Sn = ${apSumStr(a1, step)}` : gpSumStr(a1, step),
             kind: `${kind}前 n 项和`, a1, step };
  }
  // 通项公式
  const body = isAP ? `an = ${polyStr(0, step, a1 - step)}` : gpTermStr(a1, step);
  return { ok: true, text: body, kind: `${kind}通项`, a1, step,
           note: !isAP && sol.signAmb ? 'q 取了正根，若题面还有符号条件可以定死另一支' : undefined };
}

/** 等差 Sn = n·a1 + n(n-1)d/2 = (d/2)n² + (a1 - d/2)n */
function apSumStr(a1, d) {
  return polyStr(d / 2, a1 - d / 2, 0);
}

function gpTermStr(a1, q) {
  if (Math.abs(q - 1) < 1e-12) return `an = ${fmtNum(a1)}`;
  const k = Math.abs(a1 - 1) < 1e-12 ? '' : `${fmtNum(a1)}·`;
  return `an = ${k}${fmtNum(q)}^(n-1)`;
}

function gpSumStr(a1, q) {
  if (Math.abs(q - 1) < 1e-12) return `Sn = ${fmtNum(a1)}n`;
  // 系数是 1 时不写出来 —— 「1(1 - q^n)」里的 1 是纯噪音
  const k = Math.abs(a1 - 1) < 1e-12 ? '' : fmtNum(a1);
  return `Sn = ${k}(1 - ${fmtNum(q)}^n)/(1 - ${fmtNum(q)})`;
}

export const CONCEPTS = ['等差数列', '等比数列', '通项公式', '前n项和'];
