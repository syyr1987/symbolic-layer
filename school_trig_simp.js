/**
 * 三角恒等变形 —— 分式型的化简
 *
 * 为什么单独一个文件：school_trig.js 里已经有求值、解三角形、图象性质，
 *   它们共享一张特殊角表。化简不共享那张表 —— 它一个特殊角都不需要，
 *   它要的是「把 sin2α 拆成 2sinαcosα，再看能不能约掉」。
 *   硬塞进去会让那个文件既管数值又管符号，两套东西谁也说不清哪行归谁。
 *
 * 这一块和 school_deriv 面对的是同一个形状缺口：**答案是式子，不是数**。
 *   义原的 calc 只能返回数值。这里的做法不是「让 calc 返回式子」，
 *   而是把式子摊成一个 sinα、cosα 的多项式（次数对 → 系数）：
 *     约分  →  次数相减
 *     合并  →  系数相加
 *   全是数的运算，calc 就装得下了。这条和求导那边是同一个思路：
 *   算不了式子，就算「式子在某个表示下的坐标」。
 *
 * 倍角展开有多个等价形式（cos2α 可以写成 c²-s²、2c²-1、1-2s²）。
 *   选哪个不是随便挑的，要挑能让结果最简的那个：
 *     「1+cos2α」用 2c²-1 展开，常数项正好抵消，剩 2c²；
 *     用 c²-s² 展开就剩 c²-s²+1，三项，约不掉。
 *   这条规则不是为某道题写死的 —— 凡是「常数 ± cos2α」都靠它。
 *   所以这里的做法是：三种形式全试，取最简。试错比猜对稳。
 */

import { makeLawSet } from './sememe_law.js';
// 系数印分数：0.5tanα 是代码的样子，卷面上写的是 (1/2)tanα。
//   numStr 在 school_deriv 里已经写好了（连分数展开），不另抄一份。
import { numStr } from './school_deriv.js';

/* 这个模块**一条 calc 都不调**，只读 form。
 *
 *   不是漏了 —— 化简的产出是式子（tanα），calc 只能返回数，装不下。
 *   而义原的 calc 并没有白写：同一批法则在数值场景照常走 calc，
 *   「已知 cosα=1/2 求 cos2α」那条路（school_trig.js）就是调 calc 算的。
 *   两条路分工清楚：
 *     给数值 → calc；给式子 → form。
 *   所以这里 import 不到 calcLaw 是正常的，别为了「统一」硬加一个。 */

const LAW = makeLawSet(['trig_']);

export function setSememes(s) { _LAWS = null; LAW.setSememes(s); }
export function getSememes() { return LAW.getSememes(); }

/* ══════════ 多项式：sinα 的次数 × cosα 的次数 ══════════
 *
 *  key 写成 "s|c"（如 "1|1" 就是 sinα·cosα）。
 *  值是该单项的系数。常数项是 "0|0"。
 *  用次数对而不是字符串，是为了让乘法和约分都变成整数加减。
 */

const K = (s, c) => `${s}|${c}`;
const unK = (k) => k.split('|').map(Number);

function padd(A, B, sign = 1) {
  const R = new Map(A);
  for (const [k, v] of B) {
    const nv = (R.get(k) || 0) + sign * v;
    if (Math.abs(nv) < 1e-12) R.delete(k);
    else R.set(k, nv);
  }
  return R;
}

function pmul(A, B) {
  const R = new Map();
  for (const [ka, va] of A) {
    const [sa, ca] = unK(ka);
    for (const [kb, vb] of B) {
      const [sb, cb] = unK(kb);
      const k = K(sa + sb, ca + cb);
      R.set(k, (R.get(k) || 0) + va * vb);
    }
  }
  for (const [k, v] of [...R]) if (Math.abs(v) < 1e-12) R.delete(k);
  return R;
}

function pscale(A, k) {
  const R = new Map();
  for (const [kk, v] of A) {
    const nv = v * k;
    if (Math.abs(nv) > 1e-12) R.set(kk, nv);
  }
  return R;
}

/** 只有一项时能除 —— 分母是多项式时约分要因式分解，那是另一件事，不在这里硬做。 */
function pdiv(A, B) {
  if (B.size !== 1) return null;
  const [[kb, vb]] = [...B];
  if (Math.abs(vb) < 1e-12) return null;
  const [sb, cb] = unK(kb);
  const R = new Map();
  for (const [ka, va] of A) {
    const [sa, ca] = unK(ka);
    R.set(K(sa - sb, ca - cb), va / vb);
  }
  return R;
}

/** 单项式的整数次幂。只支持非负整数 —— 分数次幂是根式，不在化简范围。 */
function pPow(M, n) {
  if (n === 0) return new Map([[K(0, 0), 1]]);
  let R = M;
  for (let i = 1; i < n; i++) R = pmul(R, M);
  return R;
}

const P_ONE = new Map([[K(0, 0), 1]]);

/* ══════════ 词法 ══════════ */

const FNS = ['sin', 'cos', 'tan'];

/* 卷面上写 cos²α，代码里要的是 cos(α)^2。
 *   不先规整，tokenize 会卡在「²」这个字符上直接返回 null ——
 *   于是「化简 cos²α - sin²α」被当成「不是三角题」整题丢掉，一声不响。
 *   输出侧印上标、输入侧认上标，两件事都得做，否则自己印的自己读不回来。 */
const SUP_IN = { '²': 2, '³': 3, '⁴': 4 };
function normSup(src) {
  return String(src).replace(/(sin|cos|tan)\s*([²³⁴])\s*([a-zA-Zαβθ])/g,
    (m, fn, sup, ang) => `${fn}(${ang})^${SUP_IN[sup]}`);
}

function tokenize(src) {
  const s = normSup(src).replace(/\s+/g, '');
  const out = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    const fn = FNS.find(f => rest.startsWith(f));
    if (fn) { out.push({ t: 'fn', v: fn }); i += fn.length; continue; }
    if (/[0-9.]/.test(s[i])) {
      let j = i;
      while (j < s.length && /[0-9.]/.test(s[j])) j++;
      const v = Number(s.slice(i, j));
      if (!Number.isFinite(v)) return null;
      out.push({ t: 'num', v });
      i = j;
      continue;
    }
    // 角变量：希腊字母或单个小写字母。只认一个字母 —— 「sin2ab」这种
    //   两个字母连着写的，多半是两个角的乘积，不是这里的题型。
    if (/[αβθγ]/.test(s[i]) || /[a-z]/.test(s[i])) { out.push({ t: 'ang', v: s[i] }); i++; continue; }
    if ('+-*/()^'.includes(s[i])) { out.push({ t: 'op', v: s[i] }); i++; continue; }
    return null;
  }
  return out;
}

/* ══════════ 倍角展开 ══════════
 *
 * 每条返回候选数组。cos2α 给三种 —— 它们都是同一条义原
 * （余弦二倍角）的不同写法，只是用不同的平方关系换出来的。
 */

/* ── 展开规则从义原的 form 读，不在代码里写死 ──
 *
 * 这一版之前是硬编码的：sin2α → 2sc 直接写在 if 分支里。
 *   那样能跑，但法则就不在义原库里了 —— 义原只贡献一个名字当依据，
 *   真正的知识还在代码里。用户点过这个：「这和作弊区别大吗」。
 *
 *   form 里本来就写着 `sin(2u) = 2*sin(u)*cos(u)`，
 *   和代码里写的那句是同一件事，只是它长在义原身上。
 *   所以改成：按 form 的左边找义原，把右边解析成多项式。
 *   义原改了公式这里跟着变，义原没写这里就展不开 —— 这才叫「法则挂义原」。
 */

const LHS_2X = {
  sin: /^sin\(2[a-zA-Zαβθ]\)=/,
  cos: /^cos\(2[a-zA-Zαβθ]\)=/,
};

// 解析 form 的右边时不能再展开 —— 否则某条 form 里若出现自己的左边就无限递归。
let IN_FORM = false;

/* 每次化简都要把 trig_* 法则扫一遍，扫完还要逐条解析 form。
 *   3946 条里挑出几十条，单次不慢；但「三种倍角形式全试」会把它调几十遍，
 *   扫库就变成了主要开销。缓存一份，库换了就清。 */
let _LAWS = null;
function trigLaws() {
  if (_LAWS) return _LAWS;
  const SEM = LAW.getSememes() || {};
  const out = [];
  for (const v of Object.values(SEM)) {
    if (!v || !v.form || !v.for_calc) continue;
    if (!String(v.for_calc).startsWith('trig_')) continue;
    out.push(v);
  }
  _LAWS = out;
  return out;
}

function parseFormPoly(src) {
  const t = tokenize(src);
  if (!t) return null;
  const prev = IN_FORM;
  IN_FORM = true;
  let r;
  try { r = parseSum(t, 0, []); } finally { IN_FORM = prev; }
  if (!r || r.i !== t.length || r.cands.length !== 1) return null;
  return r.cands[0].poly;
}

/** 把一条法则的右边解析成多项式。带除号的先拆分子分母（tan=s/c 那种）。 */
/* 一条 form 可以带多个等号，写同一件事的几种等价形式。
 *   `tan(u/2) = sin(u)/(1+cos(u)) = (1-cos(u))/sin(u)`
 *   这两种写法在卷面上长得完全不一样，但分子分母同乘一个因子就换过去了。
 *   只认第一种的话，换一道题就趴窝 —— 而它明明是同一个概念。
 */
function formRhsList(form) {
  return String(form).split('=').slice(1).map(x => x.trim()).filter(Boolean);
}

function parseFormRhs(rhs) {
  const fr = splitFrac(rhs);
  if (fr) {
    const a = parseFormPoly(fr[0]);
    const b = parseFormPoly(fr[1]);
    if (!a || !b) return null;
    return pdiv(a, b);
  }
  return parseFormPoly(rhs);
}

/** 取出「左边是 fn(2x)」的全部法则，把右边解析成候选多项式。 */
function expandByLaw(fn, n, notes) {
  if (n === 1) {
    /* 只有 sinα、cosα 是多项式里的原子 —— 它们不带分母，一次就是一次。
     *   tanα / cotα 必须在这里挡掉，不能落到下面那行：
     *   那行按 `fn === 'sin' ? 1 : 0` 算次数，tan 会落进 0，被当成常数 1。
     *   于是 `cos(2u) = (1 - tan(u)^2)/(1 + tan(u)^2)` 解析成 (1-1)/(1+1) = 0，
     *   「化简 1+cos2α」就静悄悄给出 1 —— 形状对、数全错，最难查的一类。
     *   挡掉之后这条 form 解析失败、被跳过，cos2α 少一个候选，但其余三个是对的。 */
    if (fn !== 'sin' && fn !== 'cos') return null;
    return [{ poly: new Map([[K(fn === 'sin' ? 1 : 0, fn === 'cos' ? 1 : 0), 1]]), notes }];
  }
  if (IN_FORM) return null;          // 解析 form 期间不再展开，防自指
  const re = LHS_2X[fn];
  if (!re) return null;              // tan 不进多项式：带分母，摊平会破坏整式前提
  const out = [];
  for (const law of trigLaws()) {
    const f = String(law.form).replace(/\s+/g, '');
    if (!re.test(f)) continue;
    for (const rhs of formRhsList(law.form)) {
      const p = parseFormRhs(rhs);
      if (!p) continue;
      out.push({ poly: p, notes: [...notes, String(law.for_calc)] });
    }
  }
  return out.length ? out : null;
}

/* ══════════ 语法 ══════════ */

const MAX_CAND = 48;

/** 解析一串 token 成候选多项式列表。返回 null 表示看不懂。 */
function parseSum(toks, pos, notes) {
  let r = parseProduct(toks, pos, notes);
  if (!r) return null;
  let { cands, i } = r;
  while (i < toks.length && toks[i].t === 'op' && (toks[i].v === '+' || toks[i].v === '-')) {
    const sign = toks[i].v === '+' ? 1 : -1;
    const nx = parseProduct(toks, i + 1, notes);
    if (!nx) return null;
    const merged = [];
    for (const a of cands) {
      for (const b of nx.cands) {
        if (merged.length >= MAX_CAND) break;
        merged.push({ poly: padd(a.poly, b.poly, sign), notes: a.notes.length >= b.notes.length ? a.notes : b.notes });
      }
    }
    cands = merged;
    i = nx.i;
  }
  return { cands, i };
}

function parseProduct(toks, pos, notes) {
  let r = parseFactor(toks, pos, notes);
  if (!r) return null;
  let { cands, i } = r;
  /* 隐式乘法：2sinαcosα 里三个因子是紧挨着写的，一个 * 都没有。
   *   中学卷面上不会有人把乘号全写出来，所以「下一个 token 能开始一个因子」
   *   本身就意味着相乘。只认显式 * 的话，这类题一条也进不来。
   */
  const startsFactor = (t) => t && (t.t === 'num' || t.t === 'fn' || (t.t === 'op' && t.v === '('));
  while (i < toks.length && ((toks[i].t === 'op' && toks[i].v === '*') || startsFactor(toks[i]))) {
    const next = (toks[i].t === 'op' && toks[i].v === '*') ? i + 1 : i;
    const nx = parseFactor(toks, next, notes);
    if (!nx) return null;
    const merged = [];
    for (const a of cands) {
      for (const b of nx.cands) {
        if (merged.length >= MAX_CAND) break;
        merged.push({ poly: pmul(a.poly, b.poly), notes: [...new Set([...a.notes, ...b.notes])] });
      }
    }
    cands = merged;
    i = nx.i;
  }
  return { cands, i };
}

function parseAtom(toks, pos, notes) {
  if (pos >= toks.length) return null;
  const t = toks[pos];

  if (t.t === 'num') return { cands: [{ poly: new Map([[K(0, 0), t.v]]), notes }], i: pos + 1 };

  if (t.t === 'op' && t.v === '(') {
    const inner = parseSum(toks, pos + 1, notes);
    if (!inner) return null;
    if (!(inner.i < toks.length && toks[inner.i].t === 'op' && toks[inner.i].v === ')')) return null;
    return { cands: inner.cands, i: inner.i + 1 };
  }

  if (t.t === 'fn') {
    // 吃参数：到顶层的 + - * / ) 为止
    let j = pos + 1, depth = 0;
    while (j < toks.length) {
      const u = toks[j];
      if (u.t === 'op' && u.v === '(') depth++;
      else if (u.t === 'op' && u.v === ')') { if (depth === 0) break; depth--; }
      // 遇到下一个函数名也要停：sinαcosα 里 sin 的参数只到第一个 α，
      //   不停的话会把 cosα 一起当参数吃掉，于是 angleCoef 看不懂、整题判空。
      //   括号里的不算 —— sin(2α) 的括号会让 depth 上去，走不到这一支。
      // ^ 也要停：form 里写的是 cos(u)^2，幂号是挂在函数外面的，
      //   吃进参数里会让 angleCoef 看不懂（它只认「系数 × 角」）。
      else if (depth === 0 && (u.t === 'fn' || (u.t === 'op' && '+-*/^'.includes(u.v)))) break;
      j++;
    }
    const argToks = toks.slice(pos + 1, j);
    const n = angleCoef(argToks);
    if (n === null) return null;
    const c = expandByLaw(t.v, n, notes);
    if (!c) return null;
    return { cands: c, i: j };
  }

  // 裸角变量：α 单独出现既不是 sinα 也不是 cosα，这里不接
  return null;
}

/** 幂运算，优先级最高。只认非负整数指数 —— `cos(u)^2` 这种 form 写法靠它。 */
function parseFactor(toks, pos, notes) {
  const base = parseAtom(toks, pos, notes);
  if (!base) return null;
  let { cands, i } = base;
  while (i < toks.length && toks[i].t === 'op' && toks[i].v === '^') {
    if (i + 1 >= toks.length || toks[i + 1].t !== 'num') return null;
    const e = toks[i + 1].v;
    if (!Number.isInteger(e) || e < 0 || e > 8) return null;
    cands = cands.map(c => ({ poly: pPow(c.poly, e), notes: c.notes }));
    i += 2;
  }
  return { cands, i };
}

/** 参数里只认「系数 × 角」：α、2α、(2α)、(α)、2a。 */
function angleCoef(toks) {
  let ts = toks.slice();
  while (ts.length >= 2 && ts[0].t === 'op' && ts[0].v === '(' && ts[ts.length - 1].t === 'op' && ts[ts.length - 1].v === ')') {
    ts = ts.slice(1, -1);
  }
  if (ts.length === 1 && ts[0].t === 'ang') return 1;
  if (ts.length === 2 && ts[0].t === 'num' && ts[1].t === 'ang') return ts[0].v;
  if (ts.length === 3 && ts[0].t === 'num' && ts[1].t === 'op' && ts[1].v === '*' && ts[2].t === 'ang') return ts[0].v;
  return null;
}

/* ══════════ 顶层拆分式 ══════════ */

function splitFrac(src) {
  let d = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '(') d++;
    else if (c === ')') d--;
    else if (c === '/' && d === 0) return [src.slice(0, i), src.slice(i + 1)];
  }
  return null;
}

/* ══════════ 打印 ══════════ */

const SUP = { 2: '²', 3: '³', 4: '⁴' };

/** 把单项次数印成人读的样子：s=1,c=-1 → sinα/cosα */
function monoStr(s, c) {
  // 上标要挂在函数名上：sin²α，不是 sinα²。后者读起来像「sin(α²)」，
  //   这是三角里最容易写错也最容易看错的一处。
  const pos = (ch, n) => (n === 1 ? ch : `${ch.slice(0, -1)}${SUP[n] || '^' + n}α`);
  const num = [], den = [];
  if (s > 0) num.push(pos('sinα', s));
  if (c > 0) num.push(pos('cosα', c));
  if (s < 0) den.push(pos('sinα', -s));
  if (c < 0) den.push(pos('cosα', -c));
  const N = num.length ? num.join('·') : '1';
  const D = den.length ? den.join('·') : '1';
  return den.length ? `${N}/${D}` : N;
}

function polyStr(M) {
  const items = [...M].map(([k, v]) => { const [s, c] = unK(k); return { s, c, v }; })
    // 同总次数时 cos 在前：cos²α - sin²α 是标准写法，
    //   按 s 降序会印成 -sinα² + cosα²，负号跑到第一项，读着别扭。
    .sort((a, b) => (b.s + b.c) - (a.s + a.c) || b.c - a.c);
  const parts = [];
  for (const it of items) {
    const co = Math.abs(it.v);
    const body = (it.s === 0 && it.c === 0) ? '' : monoStr(it.s, it.c);
    const coStr = (body && Math.abs(co - 1) < 1e-12) ? '' : numStr(co);
    parts.push({ sign: it.v < 0 ? '-' : '+', s: coStr + body });
  }
  let out = '';
  parts.forEach((p, i) => {
    if (i === 0) out += (p.sign === '-' ? '-' : '') + p.s;
    else out += ` ${p.sign} ${p.s}`;
  });
  return out || '0';
}

/** 认名字：单项式能叫出 tanα / cotα 这种，就别印成 sinα/cosα。
 *
 *  名字也从 form 来：`tan(a) = sin(a)/cos(a)` 说的是「这种形状叫 tan」。
 *  把右边解析成多项式，看结果是不是它的整数次幂。
 *  义原里没有这条，这里就叫不出名字 —— 退化成印 sinα/cosα，不会瞎猜。
 */
const LHS_NAME = {
  tan: /^tan(?:\([a-zA-Zαβθ]\)|[a-zA-Zαβθ])=/,
  cot: /^cot(?:\([a-zA-Zαβθ]\)|[a-zA-Zαβθ])=/,
};

/** 系数印在人读的位置：1 省掉，(1/2) 带括号 —— 1/2tanα 会被读成 1/(2tanα)。 */
function coName(co, body, law) {
  let coStr;
  if (Math.abs(Math.abs(co) - 1) < 1e-12) coStr = co < 0 ? '-' : '';
  else coStr = numStr(co);
  if (/\//.test(coStr)) coStr = `(${coStr})`;
  const text = `${coStr}${body}`;
  return law ? { text, law } : text;
}

function nameByLaw(M) {
  if (M.size !== 1) return null;
  const [[k, co]] = [...M];
  const [s, c] = unK(k);

  if (s === 1 && c === 0) return coName(co, 'sinα');
  if (s === 0 && c === 1) return coName(co, 'cosα');
  if (s === 0 && c === 0) return coName(co, '');

  for (const [fnName, re] of Object.entries(LHS_NAME)) {
    for (const law of trigLaws()) {
      const f = String(law.form).replace(/\s+/g, '');
      if (!re.test(f)) continue;
      const rhs = String(law.form).split('=').slice(1).join('=').trim();
      const p = parseFormRhs(rhs);
      if (!p || p.size !== 1) continue;
      const [[k2, v2]] = [...p];
      const [s2, c2] = unK(k2);
      if (s2 === 0 || c2 === 0) continue;
      // 次数对必须成比例（且同号）—— 否则形状对不上，不能套这个名字
      if (s * c2 !== c * s2) continue;
      const pw = s / s2;
      if (Math.abs(pw - Math.round(pw)) > 1e-9) continue;
      const power = Math.round(pw);
      if (power < 1) continue;
      const body = power === 1 ? `${fnName}α` : `${fnName}${SUP[power] || '^' + power}α`;
      return coName(co / v2, body, law);
    }
  }
  return null;
}

/** 反向用法则：把 form 的右边当形状，回头认「这一坨到底是谁」。
 *
 *  正着用是「sin2α 该摊成什么」，反着用是「cos²α-sin²α 其实是谁」。
 *  同一条 form，两个方向读 —— 义原不用写两遍。
 *
 *  只认左边是 sin(2u)/cos(2u) 的法则。tan/cot 的右边带分母，
 *  反着套会把整式写成 tanα，凭空冒出分母，那不是化简是变复杂。
 */
function nameByReverse(M) {
  // 单项的 sinα / cosα / 常数已经最简，反向认不出更简的，别白扫一遍。
  //   但 sinα·cosα 是单项、却该叫 (1/2)sin2α —— 所以门槛看的是次数和，不是项数。
  if (!M.size) return null;
  if (M.size === 1) {
    const [[k]] = [...M];
    const [s0, c0] = unK(k);
    if (s0 + c0 <= 1) return null;
  }

  let best = null;
  for (const law of trigLaws()) {
    const f = String(law.form).replace(/\s+/g, '');
    if (!/^(?:sin|cos)\(2[a-zA-Zαβθ]\)=/.test(f)) continue;
    const lhs = f.slice(0, f.indexOf('='));
    const body = lhs.replace(/\(\s*2\s*[a-zA-Zαβθ]\s*\)/, '2α');
    for (const rhs of formRhsList(law.form)) {
      const p = parseFormRhs(rhs);
      if (!p || p.size !== M.size) continue;
      const ratio = ratioOf(M, p);
      if (ratio === null) continue;
      const cand = coName(ratio, body, law);
      const len = (typeof cand === 'object' ? cand.text : cand).length;
      if (!best || len < best.len) best = { len, cand };
    }
  }
  return best ? best.cand : null;
}

/** M 是不是 P 的整系数倍？是就返回那个系数，否则 null。
 *   「项集合完全一样、每项的比例还都一样」—— 差一项就是另一个式子了。 */
function ratioOf(M, P) {
  if (!P.size || P.size !== M.size) return null;
  let k = null;
  for (const [key, v] of P) {
    if (!M.has(key)) return null;
    const r = M.get(key) / v;
    if (k === null) k = r;
    else if (Math.abs(r - k) > 1e-9) return null;
  }
  return k;
}

/** 分式形状的命名：半角。
 *
 *  前面那些认名字的办法都要求结果是多项式，可 `sinα/(1+cosα)` 的分母不是单项，
 *  约不掉，摊不平 —— 它压根不是多项式，是分式。
 *  但它的**形状**正好是某条法则的右边，那就别化简了，直接认：
 *   分子分母一起和 form 右边比，比例一致就用左边命名。
 *  这就是「算不了那个对象，就算它的坐标」的又一处 —— 这里坐标是「分子/分母」这一对。
 */
const LHS_HALF = /^(tan|cot)\([a-zA-Zαβθ]\/2\)=/;

function nameByHalfAngle(numM, denM) {
  if (!numM || !denM || !numM.size || !denM.size) return null;
  for (const law of trigLaws()) {
    const f = String(law.form).replace(/\s+/g, '');
    const m = LHS_HALF.exec(f);
    if (!m) continue;
    const body = `${m[1]}(α/2)`;
    for (const rhs of formRhsList(law.form)) {
      const fr = splitFrac(rhs);
      if (!fr) continue;
      const a = parseFormPoly(fr[0]);
      const b = parseFormPoly(fr[1]);
      if (!a || !b) continue;
      const k1 = ratioOf(numM, a);
      if (k1 === null) continue;
      const k2 = ratioOf(denM, b);
      if (k2 === null) continue;
      // 分子分母必须被同一个系数放大 —— 只放大一边就不是原来那个式子了
      if (Math.abs(k1 - k2) > 1e-9) continue;
      return coName(k1, body, law);
    }
  }
  return null;
}

/** 恒等式的另一个方向：form 的**左边**是多项式、右边更简，就用右边命名。
 *
 *  平方关系 `sin(a)^2+cos(a)^2 = 1` 就是这种 —— 左边一坨，右边一个 1。
 *  和倍角反向的区别：倍角那条左边是单个 sin(2u)，认的是「这是谁」；
 *  这条左边本来就是多项式，认的是「这坨能塌成什么」。
 *  只收项数严格变少的，项数不减就不算化简。
 */
function nameByIdentity(M) {
  if (M.size < 2) return null;
  for (const law of trigLaws()) {
    const f = String(law.form);
    const eq = f.indexOf('=');
    if (eq < 0) continue;
    const L = f.slice(0, eq).trim(), R = f.slice(eq + 1).trim();
    // 左边带 2α 的归 nameByReverse 管，这边不抢
    if (/\(\s*2\s*[a-zA-Zαβθ]\s*\)/.test(L)) continue;

    const lp = parseFormRhs(L);
    if (!lp || lp.size !== M.size) continue;

    let ratio = null, ok = true;
    for (const [k, v] of lp) {
      if (!M.has(k)) { ok = false; break; }
      const r = M.get(k) / v;
      if (ratio === null) ratio = r;
      else if (Math.abs(r - ratio) > 1e-9) { ok = false; break; }
    }
    if (!ok || ratio === null) continue;

    const rp = parseFormRhs(R);
    if (!rp || !rp.size || rp.size >= M.size) continue;

    const scaled = new Map([...rp].map(([k, v]) => [k, v * ratio]));
    const text = scaled.size === 1 ? polyStr(scaled) : polyStr(scaled);
    return { text, law };
  }
  return null;
}

/** 认名字的总入口。正向（tan/cot）优先，认不出再反向（倍角合成）。
 *
 *  反向要门控：题目里原本就带 2α 的，是要「展开」，不能再合回去 ——
 *  否则「化简 sin2α」摊成 2sinα·cosα 又被认回 sin2α，等于没做。
 */
function nameExpr(M, allowReverse) {
  const f = nameByLaw(M);
  if (f) return f;
  if (!allowReverse) return null;
  return nameByReverse(M) || nameByIdentity(M);
}

/* ══════════ 入口 ══════════ */

const PRE = /^((已知|化简|计算|求|试求|则|得|请|设)\s*)+/;

/** 从题面剥出要化简的式子。 */
function extractExpr(s) {
  let t = s.trim().replace(/[。？?！\s]+$/, '');
  // 「化简 f(x)=…」里的 f(x)= 不是式子的一部分
  t = t.replace(/^.*?[=＝]/, '');
  t = t.replace(PRE, '');
  return t.replace(/\s+/g, '');
}

/* 式子里只许出现一种角。
 *
 *   多项式表示只认 sinα / cosα 这一个角 —— 里面压根没有「β」的位置。
 *   `sinα+sinβ` 喂进来，β 会被当成 α，合并成 `2sinα`：形状对、数全错，
 *   而且一声不响。这比答不出危险得多 —— 答不出至少知道自己不会。
 *   两个角该走和差化积，那是另一套表示，这里不接。
 */
function oneAngle(toks) {
  const set = new Set();
  for (const t of toks) if (t.t === 'ang') set.add(t.v);
  return set.size <= 1;
}

export function askTrigSimp(raw) {
  const q = String(raw || '');
  if (!/化简|简化|化为最简|恒等变形/.test(q)) return null;
  if (!/sin|cos|tan/.test(q)) return null;

  const expr = extractExpr(q);
  if (!expr) return null;

  const fr = splitFrac(expr);
  // 没有分式就只走倍角展开（如「化简 sin2α」→ 2sinαcosα），
  //   那种题也是「答案不是数」，归这里管。
  const numSrc = fr ? fr[0] : expr;
  const denSrc = fr ? fr[1] : null;

  const nt = tokenize(numSrc);
  if (!nt) return null;
  if (!oneAngle(nt)) return null;
  const nr = parseSum(nt, 0, []);
  if (!nr || nr.i !== nt.length) return null;

  let dcands = [{ poly: P_ONE, notes: [] }];
  if (denSrc !== null) {
    const dt = tokenize(denSrc);
    if (!dt) return null;
    if (!oneAngle(dt)) return null;
    const dr = parseSum(dt, 0, []);
    if (!dr || dr.i !== dt.length) return null;
    dcands = dr.cands;
  }

  // 每个分子候选配每个分母候选，取最简 —— 项数少优先，其次总次数低
  let best = null, half = null;
  for (const a of nr.cands) {
    for (const b of dcands) {
      /* 半角不管分母是不是单项都先认一认。
       *   只放在「约不掉」的分支里试是不够的：`(1-cosα)/sinα` 的分母是单项，
       *   pdiv 能约，约出来是 `1/sinα - cosα/sinα` —— 形式上算完了，
       *   可它比 `cot(α/2)` 长得多。化简的标准是「短」，不是「哪条路走得通」。 */
      if (denSrc !== null && !half) half = nameByHalfAngle(a.poly, b.poly);
      const quo = denSrc === null ? a.poly : pdiv(a.poly, b.poly);
      if (!quo || quo.size === 0) continue;
      const deg = [...quo.keys()].reduce((m, k) => { const [s, c] = unK(k); return Math.max(m, Math.abs(s) + Math.abs(c)); }, 0);
      const score = quo.size * 100 + deg;
      if (!best || score < best.score) best = { score, quo, notes: [...new Set([...a.notes, ...b.notes])] };
    }
  }
  if (!best && !half) return null;

  // 题面里本来就有 2α 的，是要展开，不许再合回去
  const hasDouble = /(?:sin|cos|tan)\s*\(?\s*2\s*[a-zA-Zαβθ]/.test(expr);
  const polyNamed = best ? nameExpr(best.quo, !hasDouble) : null;
  const polyText = best
    ? ((polyNamed && typeof polyNamed === 'object') ? polyNamed.text : (polyNamed || polyStr(best.quo)))
    : null;
  const halfText = half ? (typeof half === 'object' ? half.text : String(half)) : null;
  const useHalf = !!halfText && (!polyText || halfText.length < polyText.length);
  const named = useHalf ? half : polyNamed;
  const text = useHalf ? halfText : polyText;

  // 没有实质变化就不算「化简」—— 「化简 sinα」不该被当成做完了
  if (text === expr) return null;

  const allNotes = best ? [...best.notes] : [];
  if (named && typeof named === 'object' && named.law) allNotes.push(String(named.law.for_calc));
  const laws = [...new Set(allNotes)].map(n => LAW.lawOf(n)).filter(Boolean);
  const why = laws.length ? `（依据：${laws.map(l => String(l.key || '').split('|')[1] || l.for_calc).join('、')}）` : '';

  return {
    ok: true,
    kind: '三角恒等变形',
    value: { result: text },
    text: `${expr} = ${text}${why}`,
    notes: best ? best.notes : [],
  };
}
