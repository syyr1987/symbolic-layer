/**
 * 导数与积分 —— 求导、求不定积分、极值、切线斜率
 *
 * 这一块和 school_alg 不同：那边是「一条式子算出个数」，这边**输出的是式子**。
 *   求 y=x³ 的导数，答案是 3x²，不是一个数；求 ∫x²dx，答案是 x³/3 + C。
 *   义原的 calc 只能返回数值，装不下这个 —— 这是义原层当前最大的一个形状缺口。
 *
 * 怎么绕过去：calc 装不下式子，但**装得下式子在一点的值**。
 *   power_rule 的 calc 写成 n*u^(n-1)*du —— u 是底数的值、du 是内层导数的值，
 *   全是数，算得出来。式子的组装交给 calculus.js 的 AST 引擎，
 *   而那个引擎每一步都回来查义原的 form 当规则。分工是：
 *     义原说「这一项该按什么法则变成什么」，引擎负责把它拼成整条式子。
 *   所以这里的 calc 一条都没白写：切线斜率、极值点的函数值，都是直接调它们算的。
 *
 * 为什么直接用 calculus.js / integrate.js 而不另写：
 *   那两个文件已经能把式子摊成 AST、逐条走义原法则、还带依据链和数值验算
 *   （integrateChecked 会把结果求导回去，误差超限就报错）。
 *   另写一份等于把「幂函数法则」在三个地方各写一遍 —— 补记二十三说的四处重复。
 *   这里只做一件它们不做的事：把题面切成「式子 + 问什么」，再选对入口。
 */

import { makeLawSet } from './sememe_law.js';
import { tidyFormula } from './sememe_law.js';
import { d as diff, evalAt, parse, setSememes as setCalcSememes } from './calculus.js';
import { integrateChecked, setSememes as setIntSememes } from './integrate.js';

/* 白名单按 for_calc 写，不按义原 id 写 ——
 *   makeLawSet 是按 for_calc 建索引的，power_rule 这条义原的 for_calc 是 "pow"，
 *   写 'power_rule' 进去一条也匹配不上，报出来却是「义原库里缺 power_rule」，
 *   看着像库缺条目。这个错已经踩过一次（quad_ 前缀那次），记在这。 */
const LAW = makeLawSet(['pow', 'add', 'cst', 'mul', 'int_power', 'int_constant', 'deriv_', 'extreme']);

export function setSememes(s) {
  LAW.setSememes(s);
  setCalcSememes(s);
  // integrate 的 setSememes 内部会再转给 calculus —— 回代验算要能求导。
  setIntSememes(s);
}
export const getSememes = LAW.getSememes;
export const lawOf = LAW.lawOf;
export const lawWhy = LAW.lawWhy;

/* ══════════ 题面切分 ══════════ */

const PRE = /^((已知|求|计算|化简|试求|则|得|可得|请|设)\s*)+/;
const TRAIL = /[。？?！，,、\s]*$/;

function clean(raw) {
  return String(raw).replace(PRE, '').replace(TRAIL, '').trim();
}

/** 从题面里抠出要处理的函数式子。
 *
 *  三种写法都要认：
 *    y = x^3 - 3x        （最常见）
 *    f(x) = x^3 - 3x     （函数记法）
 *    x^3 - 3x            （直接给式子）
 *  式子后面常跟「的导数」「在点(1,1)处」「的极值」，所以右边界不能只靠标点，
 *  得用「的 / 在 / 处 / 于」这几个字截断 —— 不然 y=x^3-3x的极值 会把「的极值」吞进去。
 */
function extractExpr(s) {
  // 右边界要排除「在」—— 「y=x^2在点(1,1)处的切线斜率」里，
  //   不排除的话整串「x^2在点(1,1)处」会被当成表达式，求值器读到「在」直接报错。
  //   排除的这几个字是句子结构词，不是式子字符，它们出现就说明式子已经完了。
  let m = /(?:y|f\s*\(\s*x\s*\))\s*=\s*([^，,。；;的在]+)/.exec(s);
  if (m) return m[1].replace(/\s+/g, '').trim();

  // 没有等号：从「∫」到「dx」，或者整条式子
  m = /∫\s*([^d]+?)\s*d\s*x/.exec(s);
  if (m) return m[1].replace(/\s+/g, '').trim();

  m = /([0-9a-zA-Z+\-*/^().]+)\s*(?:的导数|求导|的不定积分|的积分)/.exec(s);
  if (m) return m[1].trim();

  return null;
}

/* ══════════ AST → 一元多项式系数 ══════════
 *
 * 解 f'(x)=0 需要把导数摊成 a·x² + b·x + c。
 *   calculus 的 AST 是通用的（支持 sin、ln、复合），但中学极值题的导数
 *   一定是多项式 —— 摊得开就用求根公式，摊不开（出现 sin 之类）就老实说不会。
 *   不写通用数值求根：那会把「这道题我不会」伪装成「算出来一个数」。
 */
export function astCoefs(n, v = 'x') {
  if (n.t === 'n') return new Map([[0, n.v.n / n.v.d]]);
  if (n.t === 'v') return n.n === v ? new Map([[1, 1]]) : null;
  if (n.t === '+') {
    const a = astCoefs(n.a, v), b = astCoefs(n.b, v);
    if (!a || !b) return null;
    const out = new Map(a);
    for (const [k, c] of b) out.set(k, (out.get(k) || 0) + c);
    return out;
  }
  if (n.t === '*') {
    const a = astCoefs(n.a, v), b = astCoefs(n.b, v);
    if (!a || !b) return null;
    const out = new Map();
    for (const [k1, c1] of a) {
      for (const [k2, c2] of b) out.set(k1 + k2, (out.get(k1 + k2) || 0) + c1 * c2);
    }
    return out;
  }
  if (n.t === '^') {
    const a = astCoefs(n.a, v), b = astCoefs(n.b, v);
    if (!a || !b || b.size !== 1 || !b.has(0)) return null;
    const e = b.get(0);
    if (!Number.isInteger(e) || e < 0) return null;
    // x^n
    if (a.size === 1 && a.has(1) && Math.abs(a.get(1) - 1) < 1e-12) return new Map([[e, 1]]);
    // 常数^n
    if (a.size === 1 && a.has(0)) return new Map([[0, Math.pow(a.get(0), e)]]);
    return null;
  }
  return null;
}

/** 系数 Map → 打印用的字符串，x² - 4x + 3 这种卷面样子 */
function coefsStr(m, v = 'x') {
  const ks = [...m.keys()].sort((a, b) => b - a);
  const parts = [];
  for (const k of ks) {
    let c = m.get(k);
    if (Math.abs(c) < 1e-12) continue;
    const neg = c < 0;
    c = Math.abs(c);
    const cs = numStr(c);
    let body;
    if (k === 0) body = cs;
    else {
      const xs = k === 1 ? v : `${v}^${k}`;
      body = Math.abs(c - 1) < 1e-12 ? xs : `${cs}${xs}`;
    }
    parts.push((parts.length ? (neg ? ' - ' : ' + ') : (neg ? '-' : '')) + body);
  }
  // 拼出来的是给人看的式子，^2 该写成 ² —— 和别处输出保持一个样子。
  return tidyFormula(parts.length ? parts.join('') : '0');
}

/** 浮点转分数：极值题答案基本是有理数，印 1/3 比印 0.3333333333333333 有用。
 *   连分数展开，分母超过 1000 就放弃、原样印小数 —— 那种多半本来就不是有理数。 */
export function numStr(x) {
  if (!Number.isFinite(x)) return String(x);
  if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
  let h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
  for (let i = 0; i < 20; i++) {
    const a = Math.floor(b);
    const h2 = a * h1 + h0, k2 = a * k1 + k0;
    if (k2 > 1000) break;
    h0 = h1; h1 = h2; k0 = k1; k1 = k2;
    if (Math.abs(x - h1 / k1) < 1e-10) return `${h1}/${k1}`;
    const r = b - a;
    if (r < 1e-12) break;
    b = 1 / r;
  }
  return String(Math.round(x * 1e6) / 1e6);
}

/* ══════════ 四种题型 ══════════ */

/** 极值：f'(x)=0 的驻点，再看二阶导定极大极小。
 *
 *  必须先判「驻点是不是极值点」—— f(x)=x³ 的导数是 3x²，x=0 处导数为 0，
 *  但那里是拐点不是极值。只看 f'=0 就报极值，是这类题最典型的错。
 *  判据用二阶导：f''>0 极小、f''<0 极大、f''=0 判不了（这时候老实说判不了）。
 */
function tryExtreme(s) {
  if (!/极值|极大值|极小值/.test(s)) return null;
  const expr = extractExpr(s);
  if (!expr) return null;

  let D;
  try { D = diff(expr); } catch (e) { return { ok: false, kind: '极值', reason: e.message }; }

  const co = astCoefs(D.ast);
  if (!co) {
    return { ok: false, kind: '极值',
      reason: `导数 ${tidyFormula(D.text)} 不是多项式，这类极值题还没有对应的解法` };
  }
  const deg = Math.max(...co.keys());
  if (deg > 2) {
    return { ok: false, kind: '极值',
      reason: `导数是 ${deg} 次，求根要解高次方程，还没接上` };
  }

  const a = co.get(2) || 0, b = co.get(1) || 0, c = co.get(0) || 0;
  let roots = [];
  if (Math.abs(a) < 1e-12) {
    if (Math.abs(b) < 1e-12) {
      return { ok: true, kind: '极值',
        text: `f'(x) = ${coefsStr(co)} 恒不为 0，函数没有驻点，也就没有极值`,
        value: null };
    }
    roots = [-c / b];
  } else {
    const disc = b * b - 4 * a * c;
    if (disc < -1e-12) {
      return { ok: true, kind: '极值',
        text: `f'(x) = ${coefsStr(co)}，判别式 Δ = ${numStr(disc)} < 0，导数恒不变号，函数没有极值`,
        value: null };
    }
    const sq = Math.sqrt(Math.max(disc, 0));
    roots = [(-b - sq) / (2 * a), (-b + sq) / (2 * a)];
  }

  // 二阶导：对导数的 AST 再求一次
  let D2;
  try { D2 = diff(D.text); } catch { D2 = null; }

  const pts = [];
  for (const r of [...new Set(roots.map(x => Math.round(x * 1e9) / 1e9))]) {
    let fv;
    try { fv = evalAt(parse(expr), { x: r }); } catch { fv = null; }
    let kind = null;
    if (D2) {
      try {
        const s2 = evalAt(D2.ast, { x: r });
        if (s2 > 1e-9) kind = '极小值';
        else if (s2 < -1e-9) kind = '极大值';
      } catch { kind = null; }
    }
    pts.push({ x: r, y: fv, kind });
  }

  const real = pts.filter(p => p.kind);
  if (!real.length) {
    return { ok: true, kind: '极值',
      text: `f'(x) = ${coefsStr(co)}，驻点 x = ${pts.map(p => numStr(p.x)).join('、')}，`
        + '但二阶导在这些点都为 0，判断不了是不是极值点',
      value: null };
  }

  const lines = real.map(p => `x = ${numStr(p.x)} 时取${p.kind} ${p.y == null ? '?' : numStr(p.y)}`);
  return { ok: true, kind: '极值',
    points: real,
    value: real.length === 1 ? real[0].y : real.map(p => p.y),
    text: `f'(x) = ${coefsStr(co)}，令 f'(x)=0 得 x = ${pts.map(p => numStr(p.x)).join('、')}；`
      + lines.join('，')
      + (lawWhy('deriv_stationary') ? `（依据：${lawWhy('deriv_stationary')}）` : '') };
}

/** 切线斜率：曲线 y=f(x) 在点 (x₀, y₀) 处的切线斜率 = f'(x₀)。
 *
 *  这是「导数的几何意义」，不是「求切线方程」——
 *  题面问斜率就只给斜率，顺带把切线方程也印出来属于答非所问。
 */
function tryTangentSlope(s) {
  if (!/切线/.test(s) || !/斜率/.test(s)) return null;
  const expr = extractExpr(s);
  if (!expr) return null;
  const mp = /[（(]\s*(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)\s*[)）]/.exec(s);
  if (!mp) return null;
  const x0 = Number(mp[1]);

  let D;
  try { D = diff(expr); } catch (e) { return { ok: false, kind: '切线斜率', reason: e.message }; }
  let k;
  try { k = evalAt(D.ast, { x: x0 }); } catch (e) {
    return { ok: false, kind: '切线斜率', reason: `代入 x=${x0} 失败：${e.message}` };
  }
  return { ok: true, kind: '切线斜率', value: k,
    text: `f(x) = ${tidyFormula(expr)}，f'(x) = ${tidyFormula(D.text)}，`
      + `在 x = ${numStr(x0)} 处斜率 k = f'(${numStr(x0)}) = ${numStr(k)}`
      + (lawWhy('deriv_tangent_line') ? `（依据：${lawWhy('deriv_tangent_line')}）` : '') };
}

/** 不定积分：∫f(x)dx。
 *
 *  积分结果由 integrateChecked 自验 —— 它会把自己求导回去和原式比数值，
 *  误差超限就报 ok:false。这一条比什么都重要：积分最容易出现「看着像对的」，
 *  而回代求导是唯一不需要人肉核对的判据。
 */
function tryIntegral(s) {
  if (!/∫|不定积分|求积分/.test(s)) return null;
  let expr = extractExpr(s);
  if (!expr) {
    // 「求x^2的不定积分」这种写法：extractExpr 的第二条规则能接住
    const m = /([0-9a-zA-Z+\-*/^().]+)\s*(?:的不定积分|的积分)/.exec(s);
    if (m) expr = m[1];
  }
  if (!expr) return null;

  const r = integrateChecked(expr);
  if (!r.ok) {
    return { ok: false, kind: '不定积分',
      reason: r.kind === 'nonelementary'
        ? `∫${tidyFormula(expr)}dx 积不出来，而且是被证明了的：${r.reason}`
        : `∫${tidyFormula(expr)}dx 积不出来（${r.reason || '没有匹配的积分规则'}）` };
  }
  return { ok: true, kind: '不定积分', value: r.anti,
    text: `∫${tidyFormula(expr)}dx = ${tidyFormula(r.anti)} + C`
      + `（回代验算得 ${tidyFormula(r.back)}，误差 ${r.maxErr.toExponential(1)}）`
      + (lawWhy('int_power') ? `（依据：${lawWhy('int_power')}）` : '') };
}

/** 求导：y=f(x) 的导数。
 *
 *  放在最后 —— 前面三种题面里也常带「求」字，
 *  而「求极值」「求切线斜率」都不含「导数」两个字，所以先试它们不会误吞。
 *  反过来「求 y=x^3 的导数」不含极值/切线/积分，走到这里正好。
 */
function tryDeriv(s) {
  if (!/导数|求导|导函数/.test(s)) return null;
  const expr = extractExpr(s);
  if (!expr) return null;
  let D;
  try { D = diff(expr); } catch (e) { return { ok: false, kind: '导数', reason: e.message }; }
  const whys = [...new Set(D.why.map(w => w.zh).filter(Boolean))];
  return { ok: true, kind: '导数', value: D.text,
    text: `f(x) = ${tidyFormula(expr)}，f'(x) = ${tidyFormula(D.text)}`
      + (whys.length ? `（依据：${whys.join('；')}）` : '') };
}

/* ══════════ 入口 ══════════ */

export function askDeriv(raw) {
  const q = String(raw || '').trim();
  if (!q) return null;
  const s = clean(q);

  // 顺序：最具体的先试。
  //   极值 / 切线斜率 / 积分 的题面都不含「导数」二字，
  //   但反过来「求导」的题面偶尔会带「极值点」三个字（求极值点处的导数），
  //   那种题该走极值还是导数？走导数 —— 问的是导数，极值点只是代入的位置。
  //   所以把 tryDeriv 放在最后，前面三个各自的特征词更硬。
  for (const fn of [tryExtreme, tryTangentSlope, tryIntegral, tryDeriv]) {
    let r = null;
    try { r = fn(s); } catch (e) { return { ok: false, kind: '导数与积分', reason: e.message }; }
    if (r) return r;
  }
  return null;
}
