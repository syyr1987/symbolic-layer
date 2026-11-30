/**
 * 解析几何 —— 直线与圆的方程
 *
 * 这一块只有两个对象，各自只需要两样东西：
 *   直线   一个点 + 一个斜率（或者两个点，或者一般式 A、B、C）
 *   圆     圆心 (a,b) + 半径 r
 *
 * 其余全是推论，不存：
 *   斜率不存在 ⇔ x1 = x2 ⇔ 写不成 y = kx + b ⇔ 只能用 x = x0 或一般式
 *   平行 ⇔ k1 = k2（且截距不同）；垂直 ⇔ k1·k2 = -1（都要求斜率存在）
 *   点到直线距离 ⇔ 一般式 + 绝对值 + sqrt(A²+B²)
 *   直线与圆的位置关系 ⇔ 圆心距 d 与 r 比 ⇔ 联立后 Δ 的符号（同一件事）
 *   弦长 ⇔ 2·sqrt(r² - d²)
 *
 * 所以引擎不存「直线有几种写法」，只存点和斜率，问什么算什么。
 * 和圆锥曲线那边是同一个思路：a、b 之外的一切（c、e、准线、渐近线）都是算出来的，
 * 这里点和斜率之外的一切（方程、截距、距离、位置关系）也都是算出来的。
 *
 * 为什么单独一块而不是塞进 school_conic.js：
 *   圆锥曲线是「二次曲线」，直线和圆是「一次 + 二次的特例」，
 *   但它们出现的场景完全不同 —— 圆锥曲线题必给标准方程，直线圆的题
 *   多半给两个点或者一句「过点且斜率」。入口不同，硬塞会把 parseConic 撑成一团。
 */

import { fmtNum } from './solve.js';
import { makeLawSet } from './sememe_law.js';
import { calcLaw } from './sememe_calc.js';
import { piCoefStr } from './exact_num.js';

/* ══════════ 零、义原法则 ══════════ */

// 前缀 line_ 和 circle_ 分开收，因为直线和圆是两类对象。
//   不收 conic_ —— 圆锥曲线那套是「给标准方程求性质」，
//   这边是「给点和斜率求方程」，共用的只有点到直线距离这一条，
//   而那条在 line_point_distance 下面，圆锥曲线那边要用自己 import。
const LAW = makeLawSet(['line_', 'circle_']);
export const setSememes = LAW.setSememes;
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawText = LAW.lawText;
export const lawWhy = LAW.lawWhy;

/** 查义原并算。查不到就抛 —— 不许兜底。
 *
 *  兜底最贵的代价是让「义原没接上」和「接上了但算错」变成同一件事。
 */
function calc(id, bind) {
  const L = LAW.lawOf(id);
  if (!L) throw new Error(`义原库里缺 ${id}`);
  return calcLaw(L, bind);
}

/* ══════════ 一、题面归一与解析 ══════════ */

/** 归一：全角转半角、上标写成 ^2、空白去掉。
 *
 *  题面里的空格没有信息量，而正则里到处要处理空格会让每条都长一倍。
 *  先压掉，后面所有匹配都按「紧凑形式」写。
 */
function norm(text) {
  return String(text)
    /* 根号必须先归一，而且必须在这里归一 —— 不是算错，是没读到。
       grabEquations 的 isBody 只认 [0-9a-zA-Z+\-*\/^().]，√ 不在其中，
       于是「=」向左右扩边界时扫到 √ 就断：√3x-y+2=0 被截成 3x-y+2=0，
       2√3x 截成 3x（系数 2 一起丢）。截出来的还是条合法直线，所以不报错、
       直接给出错答案 —— 这种错最难发现。
       统一成 sqrt(...)：isBody 认字母和括号，linCoef 也认得。 */
    .replace(/√\s*\(([^()]*)\)/g, 'sqrt($1)')
    .replace(/√\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/√\s*([a-zA-Z])/g, 'sqrt($1)')
    .replace(/sqrt\s+(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/²/g, '^2')
    .replace(/（/g, '(').replace(/）/g, ')')
    .replace(/[，、]/g, ',')
    .replace(/[。？；：]/g, ' ')
    .replace(/\s+/g, '');
}

const NUMRE = '-?\\d+(?:\\.\\d+)?';

/**
 * 抽题面里所有坐标点。
 *
 * 只认括号里是「两个纯数字」的，这一条把点和别的东西分开了：
 *   (1,2) 是点；(x-1) 不是；(x-1)^2+(y-2)^2=4 里那两个括号也不是。
 * 不这么限的话，圆的标准方程会被读成一堆莫名其妙的点。
 */
function parsePoints(s) {
  const out = [];
  const re = new RegExp(`\\(\\s*(${NUMRE})\\s*,\\s*(${NUMRE})\\s*\\)`, 'g');
  let m;
  while ((m = re.exec(s))) out.push({ x: Number(m[1]), y: Number(m[2]) });
  return out;
}

/**
 * 展开「数字 × 括号」这一种括号：2(x-1) → 2x-2。
 *
 * 直线的式子里只可能出现这种括号（点斜式的 k(x-x0)）。
 * 不处理的话，点斜式 y-1=2(x-1) 会被当成「含 x 又含括号」的怪式子直接放弃，
 * 而点斜式恰恰是「过点且斜率」这类题的标准输出，等于整类题进不来。
 */
function expandNumParen(s) {
  return String(s).replace(/(-?\d*\.?\d*)\s*\(\s*([^()]+)\s*\)/g, (all, k, inner) => {
    /* 裸括号不展开。这条不是保守，是必须 ——
       `(-?\d*\.?\d*)` 能匹配空串，于是 sqrt(3)x 里的 (3) 会被当成
       「1 × (3)」展开，sqrt(3)x 变成 sqrt3x，整条直线当场解析不了。
       同理会伤到 f(x)、sin(x) 这类函数调用。只有真的带了系数才展开。 */
    if (k === '' || k === '+') return all;
    const kk = k === '-' ? -1 : Number(k);
    if (!isFinite(kk)) return all;
    const parts = inner.replace(/\s/g, '').replace(/-/g, '+-').split('+').filter(Boolean);
    const out = [];
    for (const p of parts) {
      const mm = p.match(/^(-?\d*\.?\d*)([a-z]*)$/);
      if (!mm) return all;                       // 括号里有不认识的，原样留着
      const co = mm[1] === '' || mm[1] === '+' ? 1 : mm[1] === '-' ? -1 : Number(mm[1]);
      if (!isFinite(co)) return all;
      out.push(`${kk * co}${mm[2]}`);
    }
    return out.join('+');
  });
}

/**
 * 把一个一次式拆成 x 系数、y 系数、常数。
 *
 * 前提是已经展开过括号、已经去掉等号（全部移到左边）。
 * 出现 xy 项就返回 null —— 那不是直线。
 */
function linCoef(str) {
  const s = String(str).replace(/\s/g, '').replace(/-/g, '+-');
  const c = { x: 0, y: 0, c: 0 };
  for (const p of s.split('+')) {
    if (!p) continue;
    if (/x/.test(p) && /y/.test(p)) return null;
    /* 系数可以是 sqrt(n) 也可以是 k·sqrt(n)：norm 把 √ 归一成 sqrt(...) 之后，
       这一层必须认得，否则根号系数整条直线还是解析不了。
       数值域本来就是浮点（Math.sqrt），这里直接求值不引入新的精度问题。 */
    const mm = p.match(/^(-?\d*\.?\d*)(?:sqrt\(([^()]*)\))?([a-z]*)$/);
    if (!mm) return null;
    const base = mm[1] === '' || mm[1] === '+' ? 1 : mm[1] === '-' ? -1 : Number(mm[1]);
    if (!isFinite(base)) return null;
    /* 根号系数这里**故意拒绝**，不是没做完，是不敢在这里做。
       试过求值：√3 → 1.732…，simpGeneral 为了清小数把它放大成 433/250，
       最后输出「433x - 250y + 500 = 0」—— 一条和原题毫无关系的直线，
       而且不报错。这比不认识更坏：不认识还能补，错答案会被当成结果。
       真要支持，得让这一层从浮点域换成符号域（系数带 sqrt 因子不落地），
       那是结构性改动，等定了再做。现在明确拒绝，比给个荒谬答案诚实。 */
    if (mm[2] !== undefined) return null;
    const co = base;
    if (mm[3] === 'x') c.x += co;
    else if (mm[3] === 'y') c.y += co;
    else if (mm[3] === '') c.c += co;
    else return null;                            // x^2 之类，不是一次式
  }
  return c;
}

/** 一般式化简：清掉小数、约掉公因数、首项取正。 */
function simpGeneral(A, B, C) {
  let mul = 1;
  for (let i = 0; i < 3; i++) {
    if ([A, B, C].every(v => Math.abs(v * mul - Math.round(v * mul)) < 1e-9)) break;
    mul *= 10;
  }
  let a = Math.round(A * mul), b = Math.round(B * mul), c = Math.round(C * mul);
  const g = (x, y) => (y ? g(y, x % y) : Math.abs(x));
  const gg = g(g(a, b), c) || 1;
  a /= gg; b /= gg; c /= gg;
  // 同一条直线可以写成 2x-y-1=0 也可以写成 -2x+y+1=0，印出来得统一一个。
  //   不统一的话，同一个式子两次跑出两个答案，看着像 bug。
  if (a < 0 || (a === 0 && b < 0)) { a = -a; b = -b; c = -c; }
  return { A: a, B: b, C: c };
}

/** 印一般式：系数 1 不写、0 的项不印、首项负号不跟空格。 */
function generalStr(L) {
  const t = [];
  const push = (co, v) => {
    if (co === 0) return;
    const abs = Math.abs(co);
    const body = `${abs === 1 && v ? '' : abs}${v}`;
    if (t.length === 0) t.push(co < 0 ? `-${body}` : body);
    else t.push(`${co < 0 ? '-' : '+'} ${body}`);
  };
  push(L.A, 'x');
  push(L.B, 'y');
  push(L.C, '');
  return `${t.join(' ')} = 0`;
}

/**
 * 从题面里认出直线方程，归一到一般式。
 *
 * 四种写法都要认，题目给哪一种完全看命题人：
 *   y = 2x + 3        斜截式 —— 最常见
 *   y - 1 = 2(x - 1)  点斜式 —— 「过点且斜率」题的标准输出
 *   x = 3             竖直线 —— 斜率不存在，只能这么写
 *   2x + 3y - 6 = 0   一般式 —— 距离公式要用它
 *
 * 返回 null 表示「题面里没有能认成直线的式子」。
 */
function parseLineEq(s) {
  const m = String(s).match(/^(.*?)=(.*)$/);
  if (!m) return null;
  // 两边都要当一次式解析，不能只当左边是式子、右边是常数。
  //   第一版就是那么写的，于是 y = 2x + 3 直接判「右边不是常数，不敢猜」——
  //   而斜截式是中学里出现频率最高的一种写法，等于整类题进不来。
  //   而且报的错是「题面里没有能算的东西」，明明式子就在眼前，最难查。
  const L = linCoef(expandNumParen(m[1]));
  const R = linCoef(expandNumParen(m[2]));
  if (!L || !R) return null;
  // 全部移到左边：A·x + B·y + C = 0
  const A = L.x - R.x, B = L.y - R.y, C = L.c - R.c;
  if (A === 0 && B === 0) return null;           // 没有 x 也没有 y，不是直线
  return simpGeneral(A, B, C);
}

/**
 * 从一般式读斜率。
 *
 * B=0 时是竖直线，斜率不存在 —— 返回 null，不是 Infinity。
 * 拿 Infinity 往下算，后面所有公式都会得到 NaN 而不是报错，最难查。
 */
function slopeOfLine(L) {
  // B = 0 是竖直线，斜率不存在 —— calc 是表达式，返回不了「不存在」，
  //   所以这个判断必须在外面。它不是公式的一部分，是公式的适用条件。
  if (L.B === 0) return null;
  return calc('line_slope', { A: L.A, B: L.B });
}

/** 两点求斜率。x1=x2 时不存在（竖直线），返回 null。 */
function slopeOfTwoPoints(p, q) {
  if (Math.abs(p.x - q.x) < 1e-12) return null;
  return (q.y - p.y) / (q.x - p.x);
}

/**
 * 展开圆的平方项：(x-a)^2 → x^2 - 2a·x + a^2。
 *
 * 有了这一步，标准式和一般式就变成同一件事 —— 都先化成
 * x² + y² + Dx + Ey + F = 0，再配方。不用写两套解析。
 */
function expandCircleSquare(s) {
  const rep = (v) => (all, d) => {
    const c = -Number(d);                        // (x-1) 里的 1 就是圆心横坐标
    return `${v}^2+${-2 * c}${v}+${c * c}`;
  };
  return String(s)
    .replace(/\(x([+-]\d+(?:\.\d+)?)\)\^2/g, rep('x'))
    .replace(/\(y([+-]\d+(?:\.\d+)?)\)\^2/g, rep('y'))
    .replace(/\(x\)\^2/g, 'x^2')
    .replace(/\(y\)\^2/g, 'y^2');
}

/**
 * 认圆的方程，化成 x² + y² + Dx + Ey + F = 0。
 *
 * 两个前提必须查，不查就会把椭圆当成圆：
 *   x² 和 y² 的系数都得是 1（不是 1 说明长短轴不等，那是椭圆）
 *   不能有 xy 项（有的话是旋转过的圆锥曲线）
 */
function parseCircleEq(s) {
  const t = expandCircleSquare(s);
  if (!/x\^2/.test(t) || !/y\^2/.test(t)) return null;
  const m = t.match(/^(.*?)=(.*)$/);
  if (!m) return null;
  const rn = Number(m[2]);
  if (!isFinite(rn)) return null;

  const left = m[1].replace(/\s/g, '').replace(/-/g, '+-');
  let D = 0, E = 0, F = -rn;
  for (const p of left.split('+')) {
    if (!p) continue;
    if (/x\^2$/.test(p)) {
      const co = p.replace('x^2', '');
      if (co !== '' && Number(co) !== 1) return null;   // 系数不是 1，是椭圆
      continue;
    }
    if (/y\^2$/.test(p)) {
      const co = p.replace('y^2', '');
      if (co !== '' && Number(co) !== 1) return null;
      continue;
    }
    if (/x$/.test(p)) { D += Number(p.replace('x', '') || 1); continue; }
    if (/y$/.test(p)) { E += Number(p.replace('y', '') || 1); continue; }
    if (new RegExp(`^${NUMRE}$`).test(p)) { F += Number(p); continue; }
    return null;                                  // xy 项或不认识的东西
  }

  // 配方：x²+Dx = (x+D/2)² - D²/4，同理 y。
  //   三个系数在义原里，这里只取出圆心和 r²。
  //   r² 必须为正，否则不是圆 —— 那个判断留给调用方，公式不管「是不是圆」。
  const { a, b, r2 } = calc('circle_general', { D, E, F });
  return { a, b, r2, D, E, F };
}

/** 点到直线的距离。直线必须是一般式 —— 这是公式的前提，不是风格选择。
 *
 *  2026-11-14：改成调义原法则，不再自己写公式。
 *  原来这行 Math.abs(...)/Math.sqrt(...) 是本文件自己的一份实现，
 *  school_conic.js 里另有一份、school_plane.js 里还有一份 —— 三份一样的式子，
 *  改一处漏两处。这就是「一到计算就搞出计算层」的最小样本：公式不长，
 *  但它是知识，知识写在了三个地方，就不再有唯一真相。
 *
 *  现在算式只在义原条目里存一份（calc），三个板块都来调。
 *  查不到就抛错，不兜底 —— 兜底会让「义原没接上」和「接上了但算错」
 *  变成同一件事，那种错最难查。
 */
function distPointLine(p, L) {
  const law = LAW.lawOf('line_point_distance');
  if (!law) {
    throw new Error('义原库里没有「点到直线的距离」这条法则，或它的 for_calc 不是 line_point_distance');
  }
  return calcLaw(law, { point: p, line: L });
}

/**
 * 最简根式：sqrt(12) → 2sqrt(3)，sqrt(4) → 2。
 *
 * 不化简的话弦长会印成 sqrt(12)，数学上没错，但卷面上不这么写 ——
 * 而引擎的输出是给人看的，不是给机器看的。这一条是照标准答案的写法来的。
 */
function sqrtStr(v) {
  if (Math.abs(v) < 1e-12) return '0';
  const r = Math.sqrt(v);
  if (Math.abs(r - Math.round(r)) < 1e-9) return String(Math.round(r));
  let a = 1, b = v;
  for (let i = 2; i * i <= b + 1e-9; i++) {
    while (Math.abs(b / (i * i) - Math.round(b / (i * i))) < 1e-9) { a *= i; b /= i * i; }
  }
  if (Math.abs(b - Math.round(b)) > 1e-9) return fmtNum(r);   // 不是整数，退回小数
  b = Math.round(b);
  return b === 1 ? String(a) : (a === 1 ? `sqrt(${b})` : `${a}sqrt(${b})`);
}

/**
 * 分数印法。
 *
 * fmtNum 只认分母 2/3/4/5/6/8/10/12，遇到 4/9 就退化成 0.44444444 ——
 * 斜率乘积恰好经常是 4/9、9/16 这类，小数一出来就看不出「它等于 -1 吗」。
 * 所以这里自己约分，能写成整数就写整数。
 */
function fracStr(n, d) {
  if (!isFinite(n) || !isFinite(d) || d === 0) return fmtNum(n / d);
  if (Math.abs(n - Math.round(n)) < 1e-12 && Math.abs(d - Math.round(d)) < 1e-12) {
    let a = Math.round(n), b = Math.round(d);
    const g = (x, y) => (y ? g(y, x % y) : Math.abs(x));
    const gg = g(a, b) || 1;
    a /= gg; b /= gg;
    if (b < 0) { a = -a; b = -b; }
    return b === 1 ? String(a) : `${a}/${b}`;
  }
  return fmtNum(n / d);
}

/**
 * 数值印成好看的样子：整数、分数、或者 a·sqrt(b)。
 *
 * 为什么要单独一个：切线的系数经常是 sqrt(3)、sqrt(5) 这种。
 * 走 fmtNum 会印成 1.7320508，走 simpGeneral 会变成 577/1000 ——
 * 两种都让读者没法把它和标准答案对上。
 * 判据是「平方是不是有理数」：是，就说明原数是根式，能还原。
 */
function numStr(x) {
  if (Math.abs(x) < 1e-12) return '0';
  const f = fracStr(x, 1);
  if (!f.includes('.')) return f;                 // 整数或分数，直接出
  const x2 = x * x;
  const f2 = fracStr(x2, 1);
  if (/^\d+$/.test(f2)) {                         // x² 是整数 → x 是根式
    const r = sqrtStr(Number(f2));
    return x < 0 ? `-${r}` : r;
  }
  return fmtNum(x);
}

/* ══════════ 二、直线 ══════════ */

/**
 * 点斜式印成人写的样子：过 (0,0)、k=0 时印 y = 0，不印 y - 0 = 0(x - 0)。
 *   坐标是 0 的时候那个「- 0」纯属噪音，而原点是最常出现的点。
 */
function ptSlopeForm(p, k) {
  const dy = Math.abs(p.y) < 1e-12 ? 'y' : (p.y > 0 ? `y - ${fmtNum(p.y)}` : `y + ${fmtNum(-p.y)}`);
  const dx = Math.abs(p.x) < 1e-12 ? 'x' : (p.x > 0 ? `(x - ${fmtNum(p.x)})` : `(x + ${fmtNum(-p.x)})`);
  // k = 0 时右边是 0·x = 0，不是「0x」—— 那是代码的样子。
  if (Math.abs(k) < 1e-12) return `${dy} = 0`;
  const kt = Math.abs(k - 1) < 1e-12 ? '' : Math.abs(k + 1) < 1e-12 ? '-' : `${numStr(k)}·`;
  return `${dy} = ${kt}${dx}`;
}

/** 过一点、斜率 k 的直线，化成一般式。k 为 null 表示竖直线 x = x0。 */
function lineThrough(p, k) {
  if (k === null) return simpGeneral(1, 0, -p.x);        // x = x0
  // y - y0 = k(x - x0) 展开后的三个系数在义原里（A=k、B=-1、C=y0-kx0）。
  //   这里只负责取出来再化简 —— 化简是印法，不是公式。
  const g = calc('line_point_slope', { k, y0: p.y, x0: p.x });
  return simpGeneral(g.A, g.B, g.C);
}

/** 斜截式 y = kx + b → 一般式 kx - y + b = 0。 */
function lineSlopeIntercept(k, b) {
  return simpGeneral(k, -1, b);
}

/* ══════════ 三、圆 ══════════ */

function circleFromGeneral(g) {
  return { a: g.a, b: g.b, r: Math.sqrt(g.r2), r2: g.r2 };
}

/** 印圆的标准方程：(x-1)² + (y+2)² = 9。 */
function circleStdStr(c) {
  // 圆心在坐标轴上时不写 (x - 0) —— 「(x - 0)²」是代码的样子，不是卷面的样子。
  //   上标写 ² 不写 ^2，理由同上：输出是给人读的。
  const part = (v, name) => (Math.abs(v) < 1e-12 ? `${name}²`
    : `(${name} ${v > 0 ? '-' : '+'} ${fmtNum(Math.abs(v))})²`);
  return `${part(c.a, 'x')} + ${part(c.b, 'y')} = ${fmtNum(c.r * c.r)}`;
}

/* ══════════ 四、入口 ══════════ */

/**
 * 从题面里抓出所有方程片段。
 *
 * 不能整句当方程解析 —— 「求圆x^2+y^2-2x-4y+1=0的圆心和半径」这句里，
 * 等号右边紧跟的是「0的圆心和半径」，Number() 拿到 NaN，整句直接废掉，
 * 表现成「认出是直线与圆的题，但题面里没有能算的东西」—— 明明式子就在眼前。
 *
 * 所以以等号为中心，往两边扫到「不是式子字符」为止，切出真正的方程：
 *   左扫遇到「圆」停，右扫遇到「的」停，正好得到 x^2+y^2-2x-4y+1=0。
 * 一句里有几个等号就切出几段 —— 「直线 3x+4y-5=0 与圆 x^2+y^2=4」自然得到两段。
 */
function grabEquations(s) {
  const isBody = ch => /[0-9a-zA-Z+\-*/^().]/.test(ch);
  const out = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== '=') continue;
    let l = i;
    while (l > 0 && isBody(s[l - 1])) l--;
    let r = i + 1;
    while (r < s.length && isBody(s[r])) r++;
    const seg = s.slice(l, r);
    if (seg.length > 2 && !out.includes(seg)) out.push(seg);
  }
  return out;
}

export function askLine(raw) {
  const text = String(raw).trim();
  const s = norm(text);

  const pts = parsePoints(s);
  const eqs = grabEquations(s);
  const circle = eqs.map(e => parseCircleEq(e)).find(Boolean) || null;
  const lineEqs = eqs.map(e => parseLineEq(e)).filter(Boolean);

  /* ── 题面直接给「圆心(a,b) + 半径 r」，没有方程 ──
     这类题一个等号都没有，grabEquations 抓空，落到后面就是
     「认出是圆的题，但题面里没有能算的东西」—— 明明条件齐全。
     圆的标准方程反过来用：知道圆心和半径就该写得出来，
     所以这一支不该依赖「先有方程再配方」。 */
  let direct = null;
  if (!circle) {
    const mc = /圆心\s*(?:为|是|在|的坐标\s*(?:为|是)?)?\s*[（(]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[)）]/.exec(s);
    const mr = /半径\s*(?:为|是|=|r\s*=)?\s*(-?\d+(?:\.\d+)?)/.exec(s);
    if (mc && mr) {
      const a = Number(mc[1]), b = Number(mc[2]), r = Number(mr[1]);
      // 半径必须为正：0 是一个点，负数是题面写错了，两种都不该硬算。
      if (r > 0) direct = { a, b, r, r2: r * r };
    }
  }

  /* ── 圆优先 ──
     圆的方程里含 x² y²，如果先当直线解析，会被 linCoef 拒掉；
     但反过来，直线的一般式不含平方项，不会被认成圆。所以先试圆是安全的。 */
  if (circle || direct) {
    if (circle && circle.r2 <= 1e-12) {
      return { ok: false, kind: '不是圆',
        reason: `配方后 r² = ${fmtNum(circle.r2)}，`
          + (Math.abs(circle.r2) < 1e-12
            ? '等于 0，方程只表示一个点（圆心自己），不是圆'
            : '是负数，方程没有实点（叫虚圆），不是圆') };
    }
    const c = direct || circleFromGeneral(circle);

    /* 直线与圆的位置关系 / 弦长 / 切线 */
    const lineEq = lineEqs[0] || null;

    // 圆的切线：过圆上一点作切线，靠的是「半径与切线垂直」。
    //   圆心到该点的向量 (u,v) 是半径方向，切线方向与它垂直，
    //   所以切线方程就是 u(x-a) + v(y-b) = r² —— 这是把垂直条件写成点法式。
    //   点在圆上时这个式子直接给出一条线；点在圆外时 u、v 不是半径，得另算。
    if (/切线/.test(s) && pts.length === 1) {
      const p = pts[0];
      const u = p.x - c.a, v = p.y - c.b;
      const d2 = u * u + v * v;
      // 切线的依据是「半径垂直切线」，不是「直线与圆的位置关系」——
      //   后者是判「已知一条直线和圆，它们是什么关系」，前者是「怎么作出这条直线」。
      //   两条法则方向相反：一条是判定，一条是构造。混着报会让人以为切线是靠判别式算的。
      const whyT = lawWhy('circle_tangent');

      if (Math.abs(d2 - c.r2) < 1e-9) {
        const L = simpGeneral(u, v, -(u * c.a + v * c.b + c.r2));
        // 圆心在坐标轴上时写 x 而不是 (x - 0)；系数是 0 的项整项不印。
        //   两个都是同一个理由：输出是给人读的，「0·(y + 0)」这种项只增加噪音。
        const par = (name, v) => (Math.abs(v) < 1e-12 ? name
          : `(${name} ${v > 0 ? '-' : '+'} ${fmtNum(Math.abs(v))})`);
        const term = (co, name, at) => {
          if (Math.abs(co) < 1e-12) return null;
          const body = `${fmtNum(Math.abs(co))}·${par(name, at)}`;
          return `${co > 0 ? '+' : '-'} ${body}`;
        };
        const lhs = [term(u, 'x', c.a), term(v, 'y', c.b)].filter(Boolean)
          .join(' ').replace(/^\+ /, '');
        return { ok: true, kind: '圆的切线', line: L,
          text: `点 (${fmtNum(p.x)}, ${fmtNum(p.y)}) 在圆上，半径方向是 (${fmtNum(u)}, ${fmtNum(v)})，`
            + `切线与半径垂直，用点法式写成 ${lhs} = ${fmtNum(c.r2)}，`
            + `即 ${generalStr(L)}` + (whyT ? `（依据：${whyT}）` : '') };
      }
      if (d2 < c.r2) {
        return { ok: false, kind: '缺条件',
          reason: `点 (${fmtNum(p.x)}, ${fmtNum(p.y)}) 在圆内，过圆内一点的直线一定与圆相交于两点，`
            + `不存在切线 —— 切线要求直线与圆只有一个公共点` };
      }
      // 圆外一点有两条切线。求法有两条路：
      //   一路设切线 y-y0=k(x-x0)，让圆心到它的距离等于 r，解 k 的二次方程；
      //   一路先求切点，再套圆上的切线公式。
      //
      // 走第二条。第一条会解出 k = ±sqrt(3) 这种无理数，再塞进一般式化简，
      //   simpGeneral 为了把系数变整数会乘 1000，最后印出
      //   「577x - 1000y - 2309 = 0」—— 数值上确实切，但没人认得这是 x + sqrt(3)y = 4。
      //   精度垃圾不是「不够美观」，是答案读不出来。
      //
      // 切点怎么求：切点 T 满足 OT ⊥ PT，即 (T-O)·(P-O) = r²。
      //   把 T 写成 (a + r·cosθ, b + r·sinθ)，条件变成 u·cosθ + v·sinθ = r
      //   （u、v 是 OP 相对圆心的分量）。左边是 d·cos(θ-φ)，d = |OP|，φ 是 OP 的方向角，
      //   所以 θ = φ ± arccos(r/d) —— 两个解正好对应两条切线。
      const dOP = Math.sqrt(u * u + v * v);
      const phi = Math.atan2(v, u);
      const ac = Math.acos(Math.min(1, c.r / dOP));
      const thetas = [phi + ac, phi - ac];

      // 系数含根号时不走 simpGeneral —— 那是给有理系数准备的。
      const ptTxt = (co, name, at) => {
        if (Math.abs(co) < 1e-12) return null;
        const par = Math.abs(at) < 1e-12 ? name
          : `(${name} ${at > 0 ? '-' : '+'} ${numStr(Math.abs(at))})`;
        const kk = Math.abs(Math.abs(co) - 1) < 1e-9 ? '' : `${numStr(Math.abs(co))}·`;
        return `${co > 0 ? '+' : '-'} ${kk}${par}`;
      };

      const texts = thetas.map(th => {
        const uu = c.r * Math.cos(th), vv = c.r * Math.sin(th);   // 切点相对圆心的分量
        const lhs = [ptTxt(uu, 'x', c.a), ptTxt(vv, 'y', c.b)].filter(Boolean)
          .join(' ').replace(/^\+ /, '');
        return `${lhs} = ${numStr(c.r2)}`;
      });

      return { ok: true, kind: '圆的切线', lines: texts,
        text: `点 (${fmtNum(p.x)}, ${fmtNum(p.y)}) 在圆外，有两条切线：`
          + texts.join(' 和 ')
          + `（求法：切点 T 满足 OT ⊥ PT，即 (T-O)·(P-O) = r²，两个解对应两条切线）`
          + (whyT ? `（依据：${whyT}）` : '') };
    }

    if (lineEq) {
      const d = distPointLine({ x: c.a, y: c.b }, lineEq);
      // 余量 d-r：正=相离、零=相切、负=相交。公式只给余量，容差在这一层。
      const margin = calc('line_circle_position', { d, r: c.r });
      const rel = Math.abs(margin) < 1e-9 ? '相切' : margin < 0 ? '相交于两点' : '相离';
      const whyPos = lawWhy('line_circle_position');
      const whyDist = lawWhy('line_point_distance');
      const head = `圆心 (${fmtNum(c.a)}, ${fmtNum(c.b)}) 到直线 ${generalStr(lineEq)} 的距离 `
        + `d = ${fmtNum(d)}，半径 r = ${fmtNum(c.r)}`;
      const tail = `，d ${Math.abs(d - c.r) < 1e-9 ? '=' : d < c.r ? '<' : '>'} r，所以${rel}`
        + (whyPos ? `（依据：${whyPos}${whyDist ? '；' + whyDist : ''}）` : '');

      if (/弦长|弦\b/.test(s)) {
        if (rel === '相离') {
          return { ok: false, kind: '缺条件',
            reason: `${head}。相离的直线和圆没有交点，就没有弦，弦长无从算起` };
        }
        // 弦长用勾股：半弦、圆心距、半径构成直角三角形。
        //   「d>r 时没有弦」这个前提在义原的 assume 里 —— 上面虽然已经先判了相离，
        //   但两处各判一遍会各自演化，所以这里接住义原抛的错，不自己再判一次。
        let chord;
        try { chord = calc('circle_chord_len', { r: c.r, d }); }
        catch { return { ok: false, kind: '缺条件',
          reason: `${head}。相离的直线和圆没有交点，就没有弦，弦长无从算起` }; }
        return { ok: true, kind: '直线与圆', position: rel, distance: d, chord,
          text: `${head}。半弦长 sqrt(r² - d²) = sqrt(${fmtNum(c.r * c.r)} - ${fmtNum(d * d)}) `
            + `= ${sqrtStr(c.r * c.r - d * d)}，所以弦长 = ${sqrtStr(chord * chord)}`
            + (whyPos ? `（依据：${whyPos}；勾股定理）` : '') };
      }

      return { ok: true, kind: '直线与圆', position: rel, distance: d, radius: c.r,
        text: head + tail };
    }

    /* 点与圆的位置关系 —— 题面里只有一个点和圆的方程 */
    if (pts.length === 1 && /位置关系|在圆|圆上|圆内|圆外/.test(s)) {
      const p = pts[0];
      const d2 = (p.x - c.a) ** 2 + (p.y - c.b) ** 2;
      const rel = Math.abs(d2 - c.r2) < 1e-9 ? '在圆上' : d2 < c.r2 ? '在圆内' : '在圆外';
      return { ok: true, kind: '点与圆', position: rel,
        text: `点 (${fmtNum(p.x)}, ${fmtNum(p.y)}) 到圆心的距离平方 = ${fmtNum(d2)}，`
          + `r² = ${fmtNum(c.r2)}，所以该点${rel}` };
    }

    /* 问面积 / 周长 —— 半径已经从方程里解出来了，面积就是 πr²、周长 2πr。
     *   原来没有这一支：题面问面积，兜底把圆心和半径印一遍就 ok:true，
     *   看着像答了，其实一个字没回答面积。这类「答非所问但报成功」比报缺坏得多。
     *   公式不在这儿另写一份 —— 用平面几何那两条 plane_circle_*，
     *   同一个 πr² 有两份实现，迟早对不上。
     *   查表走原始 sememes 而不是本模块的 lawOf：本模块前缀是 line_/circle_，
     *   按前缀建的索引里没有 plane_ 的条目。 */
    if (/面积|周长/.test(s)) {
      const sem = LAW.getSememes();
      const pickLaw = (id) => {
        const k = sem && Object.keys(sem).find(x => x.split('|')[0] === id);
        return k ? sem[k] : null;
      };
      const lines = [], miss = [], whys = [];
      let area = null, peri = null;

      if (/面积/.test(s)) {
        const A = pickLaw('plane_circle_area');
        if (!A) miss.push('圆的面积');
        else {
          area = calcLaw(A, { r: c.r });
          lines.push(`面积 S = πr² = π×${fmtNum(c.r)}² = ${piCoefStr(area)}`);
          if (A.zh) whys.push(A.zh);
        }
      }
      if (/周长/.test(s)) {
        const C = pickLaw('plane_circle_circumference');
        if (!C) miss.push('圆的周长');
        else {
          peri = calcLaw(C, { r: c.r });
          lines.push(`周长 C = 2πr = 2π×${fmtNum(c.r)} = ${piCoefStr(peri)}`);
          if (C.zh) whys.push(C.zh);
        }
      }

      if (!lines.length) {
        return { ok: false, kind: 'not_implemented',
          reason: `义原库里缺「${miss.join('」「')}」这条法则，算不出来` };
      }
      return { ok: true,
        kind: area != null && peri != null ? '圆的面积与周长'
          : area != null ? '圆的面积' : '圆的周长',
        ...(area != null ? { area } : {}),
        ...(peri != null ? { circumference: peri } : {}),
        value: area != null && peri != null ? { area, circumference: peri }
          : area != null ? area : peri,
        text: `半径 r = ${fmtNum(c.r)}，` + lines.join('，')
          + (whys.length ? `（依据：${whys.join('；')}）` : '')
          + (miss.length ? `。另外「${miss.join('」「')}」这条义原还没建` : '') };
    }

    /* 问圆心、半径、方程 */
    const whyStd = lawWhy('circle_standard');
    const whyGen = lawWhy('circle_general');
    const whyTxt = [whyStd, whyGen].filter(Boolean).join('；');
    const base = `圆心 (${fmtNum(c.a)}, ${fmtNum(c.b)})，半径 r = ${fmtNum(c.r)}`;
    if (/半径/.test(s) && !/圆心/.test(s)) {
      return { ok: true, kind: '圆', center: [c.a, c.b], radius: c.r,
        text: `r = ${fmtNum(c.r)}` + (whyGen ? `（依据：${whyGen}）` : '') };
    }
    if (/圆心/.test(s) && !/半径/.test(s)) {
      return { ok: true, kind: '圆', center: [c.a, c.b], radius: c.r,
        text: `圆心 (${fmtNum(c.a)}, ${fmtNum(c.b)})` + (whyGen ? `（依据：${whyGen}）` : '') };
    }
    if (/标准方程/.test(s)) {
      return { ok: true, kind: '圆', center: [c.a, c.b], radius: c.r,
        text: `${circleStdStr(c)}` + (whyStd ? `（依据：${whyStd}）` : '') };
    }
    return { ok: true, kind: '圆', center: [c.a, c.b], radius: c.r,
      text: `${base}，标准方程 ${circleStdStr(c)}` + (whyTxt ? `（依据：${whyTxt}）` : '') };
  }

  /* ── 直线 ── */

  const lines = lineEqs;

  /* 两条直线：平行 / 垂直判断 */
  if (lines.length >= 2 && /平行|垂直|位置关系|关系/.test(s)) {
    const [L1, L2] = lines;
    const k1 = slopeOfLine(L1), k2 = slopeOfLine(L2);
    const why = lawWhy('line_parallel_perp');
    const l1 = generalStr(L1), l2 = generalStr(L2);
    const tail = why ? `（依据：${why}）` : '';

    // 斜率都不存在时两条都是竖直线 —— 只能平行或重合，不可能垂直。
    //   平行和重合要分开判：化简后的系数完全相同才是同一条直线。
    //   只说「平行或重合」等于没判，而题目问的恰恰是这两者的区别。
    if (k1 === null && k2 === null) {
      const sameV = L1.A === L2.A && L1.B === L2.B && L1.C === L2.C;
      return { ok: true, kind: '两直线位置关系', relation: sameV ? '重合' : '平行',
        text: `${l1} 和 ${l2} 都是竖直线（斜率都不存在），`
          + (sameV ? '而且化简后的系数完全相同，所以是同一条直线（重合）'
                   : '两条不同的竖直线，所以平行 —— 竖直线不可能垂直') + tail };
    }
    if (k1 === null || k2 === null) {
      // 一条竖直一条有斜率：竖直的斜率不存在，k1k2=-1 用不上。
      //   垂直的判据要退回方向向量：竖直方向 (0,1)，另一条方向 (1,k)，点积是 k。
      const k = k1 === null ? k2 : k1;
      const rel = Math.abs(k) < 1e-12 ? '垂直' : '既不平行也不垂直';
      return { ok: true, kind: '两直线位置关系', relation: rel,
        text: `其中一条是竖直线，斜率不存在，所以不能用 k1·k2 = -1 判垂直。`
          + `改看方向向量：竖直方向 (0,1) 与另一条的方向 (1, ${fmtNum(k)}) 点积是 ${fmtNum(k)}，`
          + `${Math.abs(k) < 1e-12 ? '为 0，所以垂直' : '不为 0，所以不垂直'}` + tail };
    }

    // 斜率相等时要再分一层：截距也相等就是同一条直线（重合），
    //   否则才是平行。混成一句「平行或重合」等于没判 —— 题目问的就是这两者的区别。
    //   化简后的系数已经首项为正、互质，所以同一条直线必然三个系数完全相同。
    const sameLine = L1.A === L2.A && L1.B === L2.B && L1.C === L2.C;
    // 两个余量都在义原里：平行看 k1-k2、垂直看 k1·k2+1。
    //   容差留在这层 —— 它取决于数的量级，不是知识。
    const { par, perp } = calc('line_parallel_perp', { k1, k2 });
    const rel = Math.abs(par) < 1e-9 ? (sameLine ? '重合' : '平行')
      : Math.abs(perp) < 1e-9 ? '垂直' : '既不平行也不垂直';
    // k1·k2 用分数写：(A1/B1)·(A2/B2) = (A1·A2)/(B1·B2)，约分后是 4/9 还是 -1 一眼看得出。
    //   走小数会印成 0.44444444，读者没法判断它离 -1 有多远。
    const prod = fracStr(L1.A * L2.A, L1.B * L2.B);
    return { ok: true, kind: '两直线位置关系', relation: rel, k1, k2,
      text: `k1 = ${fracStr(-L1.A, L1.B)}，k2 = ${fracStr(-L2.A, L2.B)}；`
        + `k1·k2 = ${prod}，${sameLine ? '且两式的系数完全相同（是同一条直线）' : ''}`
        + `所以${rel}`
        + (rel === '既不平行也不垂直' ? '' : '（平行要求斜率相等且截距不同；垂直要求 k1·k2 = -1）')
        + tail };
  }

  /* 过一点且与已知直线平行 / 垂直，求方程 */
  if (pts.length >= 1 && lines.length >= 1 && /方程/.test(s) && /平行|垂直/.test(s)) {
    const p = pts[0], L0 = lines[0];
    const k0 = slopeOfLine(L0);
    const wantParallel = /平行/.test(s);
    const why = lawWhy('line_parallel_perp');
    const whyPS = lawWhy('line_point_slope');

    let k;
    if (wantParallel) {
      k = k0;                        // k0 = null 时 k 也是 null，正好是竖直线
    } else if (k0 === null) {
      k = 0;                         // 已知是竖直线，与它垂直就是水平线
    } else if (Math.abs(k0) < 1e-12) {
      k = null;                      // 已知是水平线，与它垂直就是竖直线
    } else {
      k = -1 / k0;
    }

    const L = lineThrough(p, k);
    const relTxt = wantParallel ? '平行' : '垂直';
    // 斜率是根号时不能印一般式 —— 那是给有理系数准备的，会变成精度垃圾。
    const kTxt = k === null ? '不存在（竖直线）' : numStr(k);
    return { ok: true, kind: '直线方程', line: L, slope: k,
      text: `已知直线 ${generalStr(L0)} 的斜率是 ${k0 === null ? '不存在' : numStr(k0)}，`
        + `${relTxt}要求斜率${wantParallel ? '相同' : (k === null ? '变成竖直线' : k === 0 ? '变成 0（水平线）' : '互为负倒数')}，`
        + `所以所求直线斜率 k = ${kTxt}，过点 (${fmtNum(p.x)}, ${fmtNum(p.y)})，`
        + (k === null ? `写成 x = ${fmtNum(p.x)}`
                      : `由点斜式得 ${generalStr(L)}`)
        + (why ? `（依据：${why}${whyPS ? '；' + whyPS : ''}）` : '') };
  }

  /* 点到直线的距离 */
  if (lines.length >= 1 && pts.length >= 1 && /距离/.test(s)) {
    const L = lines[0], p = pts[0];
    const d = distPointLine(p, L);
    const why = lawWhy('line_point_distance');
    // 系数直接拼会印成「+ 4×2 + -5」—— 两个符号挨在一起，读起来是错的。
    const sg = (v, first) => (v >= 0 ? `${first ? '' : '+ '}${fmtNum(v)}` : `- ${fmtNum(Math.abs(v))}`);
    // 系数是负数时要套括号：「-1²」会被读成 -(1²) = -1，而实际是 (-1)² = 1。
    const sq = v => (v < 0 ? `(${v})²` : `${v}²`);
    // 结果有理化：3/sqrt(5) 印成 3sqrt(5)/5，和标准答案对得上。
    //   直接印小数 1.34164079 也对，但读者没法一眼认出它等于 3/sqrt(5)。
    const dn = Math.abs(L.A * p.x + L.B * p.y + L.C);
    const dd2 = L.A * L.A + L.B * L.B;
    const dr = Math.sqrt(dd2);
    let dTxt;
    if (Math.abs(dr - Math.round(dr)) < 1e-9) {
      dTxt = fracStr(dn, Math.round(dr));
    } else {
      const g2 = (x, y) => (y ? g2(y, x % y) : Math.abs(x));
      const nn = Math.round(dn), mm = Math.round(dd2);
      const gg = g2(nn, mm) || 1;
      dTxt = `${nn / gg === 1 ? '' : nn / gg}${sqrtStr(mm / gg)}/${mm / gg}`;
    }
    return { ok: true, kind: '点到直线的距离', distance: d,
      text: `点 (${fmtNum(p.x)}, ${fmtNum(p.y)}) 到 ${generalStr(L)} 的距离 `
        + `d = |${sg(L.A, true)}×${fmtNum(p.x)} ${sg(L.B, false)}×${fmtNum(p.y)} ${sg(L.C, false)}| `
        + `/ sqrt(${sq(L.A)} + ${sq(L.B)}) = ${dTxt}` + (why ? `（依据：${why}）` : '') };
  }

  /* 两点求斜率 */
  if (pts.length >= 2 && /斜率/.test(s)) {
    const k = slopeOfTwoPoints(pts[0], pts[1]);
    const why = lawWhy('line_slope');
    if (k === null) {
      return { ok: true, kind: '斜率', slope: null,
        text: `两点横坐标都是 ${fmtNum(pts[0].x)}，连线是竖直线，斜率不存在`
          + `（不是无穷大 —— 无穷大还能参与运算，不存在就是写不出来）` + (why ? `（依据：${why}）` : '') };
    }
    return { ok: true, kind: '斜率', slope: k,
      text: `k = (${fmtNum(pts[1].y)} - ${fmtNum(pts[0].y)}) / (${fmtNum(pts[1].x)} - ${fmtNum(pts[0].x)}) = ${fmtNum(k)}`
        + (why ? `（依据：${why}）` : '') };
  }

  /* 两点求方程 */
  if (pts.length >= 2 && /方程|直线/.test(s)) {
    const k = slopeOfTwoPoints(pts[0], pts[1]);
    const why = k === null ? lawWhy('line_general') : lawWhy('line_two_point');
    if (k === null) {
      return { ok: true, kind: '直线方程', line: simpGeneral(1, 0, -pts[0].x),
        text: `两点横坐标相同，是竖直线 x = ${fmtNum(pts[0].x)}`
          + `（两点式在这里失效 —— 分母 x2-x1 = 0）` + (why ? `（依据：${why}）` : '') };
    }
    const L = lineThrough(pts[0], k);
    return { ok: true, kind: '直线方程', line: L, slope: k,
      text: `斜率 k = ${numStr(k)}，代入点斜式 ${ptSlopeForm(pts[0], k)}，`
        + `化成一般式 ${generalStr(L)}` + (why ? `（依据：${why}）` : '') };
  }

  /* 过点 + 斜率求方程 */
  const km = s.match(new RegExp(`斜率(?:为|是)?(${NUMRE})`));
  if (pts.length >= 1 && km && /方程|直线/.test(s)) {
    const k = Number(km[1]);
    const L = lineThrough(pts[0], k);
    const why = lawWhy('line_point_slope');
    return { ok: true, kind: '直线方程', line: L, slope: k,
      text: `${ptSlopeForm(pts[0], k)}，化成一般式 ${generalStr(L)}`
        + (why ? `（依据：${why}）` : '') };
  }

  /* 斜率和截距都给：直接写斜截式 */
  const kk = s.match(new RegExp(`斜率(?:为|是)?(${NUMRE})`));
  const bb = s.match(new RegExp(`(?:纵)?截距(?:为|是)?(${NUMRE})`));
  if (kk && bb) {
    const L = lineSlopeIntercept(Number(kk[1]), Number(bb[1]));
    const why = lawWhy('line_general');
    return { ok: true, kind: '直线方程', line: L,
      text: `y = ${fmtNum(Number(kk[1]))}x ${Number(bb[1]) >= 0 ? '+' : '-'} ${fmtNum(Math.abs(Number(bb[1])))}，`
        + `化成一般式 ${generalStr(L)}` + (why ? `（依据：${why}）` : '') };
  }

  /* 单条直线读斜率 —— 放在最后，因为「过点且斜率」那类题里也有「斜率」两个字，
     得先让更具体的分支走掉，这里才不会把它们抢过来。 */
  if (lines.length === 1 && pts.length === 0 && /斜率/.test(s)) {
    const L = lines[0];
    const k = slopeOfLine(L);
    const why = lawWhy('line_slope');
    if (k === null) {
      return { ok: true, kind: '斜率', slope: null,
        text: `${generalStr(L)} 里 B = 0，这是竖直线，斜率不存在`
          + `（不是无穷大 —— 无穷大还能参与运算，不存在就是写不出来）`
          + (why ? `（依据：${why}）` : '') };
    }
    return { ok: true, kind: '斜率', slope: k,
      text: `由 ${generalStr(L)} 得 k = -A/B = -(${L.A})/(${L.B}) = ${fracStr(-L.A, L.B)}`
        + (why ? `（依据：${why}）` : '') };
  }

  return { ok: false, kind: 'not_implemented',
    reason: '认出是直线与圆的题，但题面里没有能算的东西。'
      + '要给两个点（求斜率或方程）、一个点加斜率（求方程）、'
      + '一个点加一条直线（求距离）、或者一个圆的方程（求圆心半径、位置关系）' };
}

export const CONCEPTS = ['直线', '圆', '斜率', '圆心', '半径', '点到直线的距离'];
