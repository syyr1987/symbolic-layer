/**
 * 中学数学模块 —— 微积分之外的那几块
 *
 * 为什么单独一个文件，不塞进 calculus.js：
 *   calculus 的 AST 是为「求导」设计的，节点只有 + * ^ f v n。
 *   复数不是这个形状 —— 它是一对数 (re, im)，四则运算就是二维实代数。
 *   硬塞进 AST 要么改 AST，要么到处 if 判断，两头不讨好。
 *   集合更远：它的元素不是数，是离散对象，运算也不是算术。
 *
 *   所以各板块用自己的表示，只在 ask() 那一层汇合。
 *   这也正是「入口先接起来」的意思：入口是统一的，底下可以各是各的。
 */

import { readFileSync } from 'fs';
import { solveEquation, setSememes as setSolveSememes, pickEquation, rootsIn, pickInterval, solveSystem } from './solve.js';
// 后补的五块。各写一个文件而不是堆在这里：
//   五块之间没有共享的状态，也没有共享的算法 —— 数列只认 a1/d/q，概率只认计数，
//   解析几何只认 a/b/c，向量只认坐标，立体只认半径和高。
//   硬塞进一个文件只会让「这块怎么算的」埋在一千行里翻不出来。
import { askSequence, setSememes as setSeqSememes } from './school_seq.js';
// 统一执行层（v0.1）。只做兜底，不抢板块的活 —— 见 trySchool 里那段注释。
//   import 不成环：execute.js 只依赖 sememe_law / sememe_calc / exact_num，
//   不回头 import school.js。
import { execute as executeBySememe, setSememes as setExecuteSememes, isUglyFloat } from './execute.js';
import { tryCoord } from './school_coord.js';
import { askProb, setSememes as setProbSememes } from './school_prob.js';
import { askConic, setSememes as setConicSememes } from './school_conic.js';
import { askSolid, setSememes as setSolidSememes } from './school_solid.js';
import { askPlane, setSememes as setPlaneSememes } from './school_plane.js';
import { askVector, setSememes as setVecSememes } from './school_vec.js';
import { askLine, setSememes as setLineSememes } from './school_line.js';
// 初等运算（幂、对数、阶乘、排列组合、子集个数、平均数、二项式系数）。
//   它和别的板块不同：判据是**形状**不是词表，所以不走 routeSector，
//   在 trySchoolOne 开头直接试 —— 见那里的注释。
import { askAlg, setSememes as setAlgSememes } from './school_alg.js';
// 导数与积分（求导、不定积分、极值、切线斜率）。
//   它输出的是**式子**不是数 —— 引擎在 calculus.js / integrate.js，
//   这里只负责把题面切成「式子 + 问什么」。所以它也不走 routeSector。
import { askDeriv, setSememes as setDerivSememes } from './school_deriv.js';
// 不等式（二次不等式的解集）。答案**是集合不是数**，所以它也不走 routeSector：
//   判据是「式子里有没有不等号」，不是「有没有『不等式』三个字」。
import { askIneq, setSememes as setIneqSememes } from './school_ineq.js';
// 古典概型（样本空间可逐个数出来的：骰子、硬币）。
//   它要的是「数」不是「算」，所以也不走 routeSector。
import { askProbEnum, setSememes as setProbEnumSememes } from './school_prob_enum.js';
import { askTrig, setSememes as setTrigSememes, getSememes as getTrigSememes } from './school_trig.js';
// 三角化简。和 school_trig 分开的理由写在那个文件头上：那边要特殊角表，这边一个特殊角都不要。
import { askTrigSimp, setSememes as setTrigSimpSememes } from './school_trig_simp.js';
export { setSolveSememes };

/** 把义原库转发给中学这几块。
 *
 *  为什么要有这一层转发，而不是让 math_zh.js 直接调 school_trig.setSememes：
 *    math_zh.js 只认 school.js 一个入口。让它去 import 每个板块的内部函数，
 *    等于把「中学数学由哪几块组成」这件事写进上层 —— 以后加一块就要改两处。
 *    转发一下，上层只看见 setSchoolSememes 一个名字。
 *
 *  当前接了义原的是三角（school_trig.js）、数列（school_seq.js）、
 *  概率（school_prob.js）、圆锥曲线（school_conic.js）、
 *  直线与圆（school_line.js）、平面几何（school_plane.js）、向量（school_vec.js）。
 *  立体几何（school_solid.js）的义原只接了空间角三条法则，
 *  体积表面积那些公式还是文件里的函数 —— 那些是背下来的公式，不是推导规则。
 *
 *  2026-11-14：向量从「零义原」改成「五条义原」（数量积、模、夹角、平行、垂直）。
 *  它原来没接注入链，因为不需要；现在需要了，漏接就会在第一次调 askVector 时
 *  抛「义原库里缺 vec_norm」—— 那种错看着像库缺条目，其实是没注入。
 */
export function setSchoolSememes(s) {
  setTrigSememes(s);
  setTrigSimpSememes(s);
  setSeqSememes(s);
  setProbSememes(s);
  setConicSememes(s);
  setSolidSememes(s);
  setPlaneSememes(s);
  setLineSememes(s);
  setVecSememes(s);
  setAlgSememes(s);
  setDerivSememes(s);
  setIneqSememes(s);
  setProbEnumSememes(s);
  // 执行层也拿一份。它是独立的入口，不共享下面各模块的 lawOf ——
  //   它要全库法则（makeLawSet('')），各模块只要自己前缀那一撮。
  setExecuteSememes(s);
}
export function getSchoolSememes() {
  return getTrigSememes();
}

let SEM_READY = false;

/** 惰性加载义原表。
 *
 *  不这么做的话，任何调用方只要忘了先 setSchoolSememes，整个中学数学层就哑了 ——
 *  报出来的还是「义原库里缺 vec_dot」「义原库里缺 solid_cube_circumsphere」
 *  这种看着像库缺条目的错，查半天才发现是没注入。
 *  库自己知道自己的数据在哪，就不该把这个负担交给调用方。
 *
 *  调用方已经注入过（测试、上层统一加载）就不覆盖：那可能是定制过的表。
 */
function ensureSememes() {
  if (SEM_READY) return;
  SEM_READY = true;
  if (getTrigSememes()) return;
  try {
    const p = new URL('./core/sememes.json', import.meta.url);
    setSchoolSememes(JSON.parse(readFileSync(p, 'utf8')));
  } catch { /* 读不到就让下游按「缺条目」报 —— 至少不会静默答错 */ }
}

/* ══════════ 一、复数 ══════════ */

const C = (re, im = 0) => ({ re, im });
const cAdd = (a, b) => C(a.re + b.re, a.im + b.im);
const cSub = (a, b) => C(a.re - b.re, a.im - b.im);
const cMul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cDiv = (a, b) => {
  const d = b.re * b.re + b.im * b.im;
  if (Math.abs(d) < 1e-15) throw new Error('除数是 0，复数除法没有定义');
  return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
};
const cAbs = a => Math.sqrt(a.re * a.re + a.im * a.im);
const cConj = a => C(a.re, -a.im);

/** 复数表达式求值。支持 + - * / ^(整数) 和括号，i 是虚数单位。
 *
 *  为什么不复用 calculus 的 parse：它不认 i，而且它的值域是实数 AST。
 *  复数在这里只需要「算出一个 (re, im)」，不需要保留结构 —— 没有化简需求。
 */
export function cEval(src) {
  const s = String(src).replace(/\s+/g, '').replace(/×/g, '*').replace(/÷/g, '/')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/（/g, '(').replace(/）/g, ')');
  let i = 0;
  const peek = () => s[i];
  const eat = c => { if (s[i] === c) { i++; return true; } return false; };

  const cipow = (b, n) => {
    let r = C(1);
    for (let k = 0; k < n; k++) r = cMul(r, b);
    return r;
  };

  function atom() {
    if (eat('(')) { const v = expr(); if (!eat(')')) throw new Error('括号没配上'); return v; }
    if (eat('-')) return cSub(C(0), atom());
    if (eat('+')) return atom();
    if (peek() === 'i') { i++; return C(0, 1); }
    const m = /^\d+(?:\.\d+)?/.exec(s.slice(i));
    if (!m) throw new Error(`看不懂的字符：${peek() || '（结尾）'}`);
    i += m[0].length;
    return C(parseFloat(m[0]), 0);
  }

  function factor() {
    const base = atom();
    if (!eat('^')) return base;
    const neg = eat('-');
    const e = atom();
    if (Math.abs(e.im) > 1e-12 || !Number.isInteger(e.re)) throw new Error('复数的指数只能是整数');
    const n = neg ? -e.re : e.re;
    return n < 0 ? cDiv(C(1), cipow(base, -n)) : cipow(base, n);
  }

  function term() {
    let v = factor();
    for (;;) {
      if (eat('*')) v = cMul(v, factor());
      else if (eat('/')) v = cDiv(v, factor());
      // 隐式乘法：(1+5i)i、2i、3(1+i)。只在下一个字符能开头时才乘，
      //   否则 "1+5i" 里的 5 会被拿去跟后面的东西相乘。
      else if (/[0-9i(]/.test(peek() || '')) v = cMul(v, factor());
      else return v;
    }
  }

  function expr() {
    let v = term();
    for (;;) {
      if (eat('+')) v = cAdd(v, term());
      else if (eat('-')) v = cSub(v, term());
      else return v;
    }
  }

  const v = expr();
  if (i < s.length) throw new Error(`多出来的字符：${s.slice(i)}`);
  return v;
}

const cNum = x => {
  if (Math.abs(x - Math.round(x)) < 1e-10) return String(Math.round(x));
  return String(Number(x.toFixed(10)));
};

/** 印成 a + bi。系数 1 和 -1 不写出来 —— 「i」比「1i」像人写的。 */
export function cStr(a) {
  if (Math.abs(a.im) < 1e-12) return cNum(a.re);
  const imPart = n => {
    const v = Math.abs(n);
    if (Math.abs(v - 1) < 1e-12) return 'i';
    return cNum(v) + 'i';
  };
  if (Math.abs(a.re) < 1e-12) return (a.im < 0 ? '-' : '') + imPart(a.im);
  return `${cNum(a.re)} ${a.im < 0 ? '-' : '+'} ${imPart(a.im)}`;
}

/* ══════════ 二、集合 ══════════ */

/** 元素规范化：数字统一成字符串，去掉空格。集合比较靠字符串相等。 */
const normEl = e => {
  const t = String(e).trim().replace(/\s+/g, '');
  const n = Number(t);
  return Number.isFinite(n) && t !== '' ? String(n) : t;
};

/** 解析 {1,2,3} 或 {x|x是小于9的正整数}。只支持有限集。 */
function parseSetBody(body) {
  const b = body.trim();
  if (!b) return null;
  // 描述法：{x | x是小于9的正整数}。只认几种常见模式 —— 不是通用谓词求解器，
  //   认不出来就返回 null 让上层说「看不懂」，不许猜一个集合出来。
  if (b.includes('|')) {
    const [, pred = ''] = b.split('|');
    const p = pred.replace(/\s+/g, '');
    let m;
    if ((m = /(?:小于|小于等于|不超过|不大于)(\d+)的正整数/.exec(p))) {
      const n = Number(m[1]);
      const strict = /小于(?!等于)/.test(m[0]);
      const top = strict ? n - 1 : n;
      return Array.from({ length: Math.max(0, top) }, (_, k) => String(k + 1));
    }
    if ((m = /(?:小于|小于等于|不超过|不大于)(\d+)的自然数/.exec(p))) {
      const n = Number(m[1]);
      const strict = /小于(?!等于)/.test(m[0]);
      const top = strict ? n - 1 : n;
      return Array.from({ length: top + 1 }, (_, k) => String(k));
    }
    return null;
  }
  return b.split(',').map(normEl).filter(x => x !== '');
}

/** 抽「名字={...}」定义。返回 Map 和剥掉定义后的剩余正文。 */
function parseSetDefs(text) {
  const defs = new Map();
  let rest = text;
  // 名字可以是一个大写字母（U / A / B），也可以是 ∁ 后面那种
  const re = /([A-Za-z])\s*=\s*\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(text))) {
    const els = parseSetBody(m[2]);
    if (els) defs.set(m[1], els);
    rest = rest.replace(m[0], ' ');
  }
  return { defs, rest };
}

const setStr = els => `{${els.join(', ')}}`;
const sameSet = (a, b) => a.length === b.length && a.every(x => b.includes(x));
const uniq = els => [...new Set(els)];
const inter = (a, b) => uniq(a.filter(x => b.includes(x)));
const union = (a, b) => uniq([...a, ...b]);
const diff = (a, b) => a.filter(x => !b.includes(x));

/* ══════════ 三、入口 ══════════ */

/** 板块登记表。impl=false 的已经接上入口，但引擎还没写 —— 会明确说缺什么。
 *
 *  为什么要这张表：高考卷 19 题里 17 题连入口都没有，问进去得到的是
 *  「没听懂要做什么运算」。那句话是错的 —— 我听懂了，只是还没做。
 *  两者混在一起，就分不清「题超纲」和「我缺功能」。
 */
export const SECTORS = [
  { key: 'complex', name: '复数', impl: true,
    // 「复数」两个字本身要收 —— 它是这类题最直接的说法（「求复数 (1+i)/(1-i)」），
    //   以前只收「虚部 / 共轭 / 的模」这些问法，等于假设所有复数题都会问这几样。
    //   长词优先，「共轭复数」不会被「复数」截走。
    words: ['复数', '虚部', '实部', '共轭复数', '共轭', '复数的模', '的模', '模长', '虚数单位'],
    need: '复数四则、实部虚部、共轭、模' },
  { key: 'set', name: '集合', impl: true,
    words: ['补集', '交集', '并集', '子集', '元素个数', '集合', '∩', '∪', '⊆', '⊂', '∁'],
    need: '有限集的交并补、子集判定、基数' },
  { key: 'solve', name: '方程求根', impl: true,
    words: ['解方程', '求根', '零点', '方程的解', '的根', '等于零', '同时满足', '有几个解', '解的个数'],
    need: '非多项式求根（指数 / 对数 / 三角 / 高次）' },
  { key: 'sequence', name: '数列', impl: true,
    words: ['等差数列', '等比数列', '前n项和', '通项公式', '公比', '公差'],
    need: '等差等比通项与前 n 项和、递推、求和' },
  { key: 'prob', name: '概率统计', impl: true,
    // 「E(X)」「D(X)」不是中文词，但题面常直接这么写。
    //   词表只收中文的话，「X~B(10,0.3)，求E(X)」会整条落到「没听懂」。
    words: ['数学期望', '期望', '方差', '独立性检验', '列联表', '卡方', '概率',
            '分布列', '二项分布', '排列组合', '组合数', '排列数'],
    need: '分布列与期望方差、独立性检验、古典概型' },
  { key: 'triangle', name: '三角', impl: true,
    // 词表只收「三角专属」的词。
    //   「周期」「单调区间」「最值」这些是通用的 —— 数列有周期、导数题也问单调区间，
    //   放进来会让「求 f(x)=x^3-3x 的单调区间」被三角抢走，然后报「认不出这个角」。
    //   所以收「最小正周期」「振幅」「初相」这种一说就是三角的说法。
    // sin / cos / tan 这三个词一个都不收 —— 它们出现在「sin(x)/x 的极限」
    //   「f(x)=5cos(x)-cos(5x) 的极值」「sin x 在 [0,pi/2] 上的最大值」里，
    //   而那三道题问的是极限、极值、最值，跟三角板块一点关系没有。
    //   把它们收进词表，等于让三角把整个微积分里的三角题全抢过来，然后答「落不到任何一条路」。
    //   三角函数相关的题一律靠下面的形状判断认，形状比词硬。
    words: ['解三角形', '正弦定理', '余弦定理', '最小正周期', '振幅', '初相', '相位',
            '二倍角', '辅助角', '三角函数', '正弦', '余弦', '正切'],
    need: '三角恒等变换、解三角形、图象性质' },
  { key: 'conic', name: '解析几何', impl: true,
    words: ['离心率', '椭圆', '双曲线', '抛物线', '准线', '焦点', '渐近线'],
    need: '圆锥曲线方程与性质、直线与曲线位置关系' },
  { key: 'solid', name: '立体几何', impl: true,
    // 「棱长」「半径」这些不是任务词，是这类题绕不开的对象词 ——
    //   少了它们，「棱长为 2 的正方体的外接球半径」一个词都命不中，入口就断在第一步。
    words: ['棱柱', '棱锥', '正方体', '长方体', '正四面体', '圆柱', '圆锥', '球',
            '二面角', '线面角', '异面直线', '体积', '表面积', '棱长', '外接球', '内切球'],
    need: '空间位置关系、空间向量、体积表面积' },
  { key: 'plane', name: '平面几何', impl: true,
    // 只收对象词，不收「周长」「内角」这类问法词 ——
    //   「周长」在立体几何里也常见（「正方体底面的周长」），收了会把立体题抢过来。
    words: ['等腰三角形', '等边三角形', '正三角形', '多边形', '边形', '三边关系'],
    need: '三角形三边关系、多边形内角' },
  { key: 'vector', name: '向量', impl: true,
    words: ['数量积', '向量的模', '共线', '向量'],
    need: '向量加减数乘、数量积、坐标运算' },
  // 直线与圆放最后 —— 它的词表里有「圆」这个单字，而「椭圆」「圆锥」「圆柱」
  //   都含「圆」。routeSector 是长词优先，只要别的位置有更长的词命中，这里就赢不了；
  //   但同长度时比的是遍历顺序，所以它必须排在圆锥曲线和立体几何后面，
  //   否则「求圆锥的体积」会被「圆」抢走。
  { key: 'line', name: '直线与圆', impl: true,
    words: ['直线方程', '圆的方程', '圆的标准方程', '圆的一般方程',
            '圆心', '半径', '斜率', '点到直线', '直线', '圆'],
    need: '直线方程、圆的方程、位置关系、点到直线的距离' },
];

/** 认板块。返回命中的板块，认不出返回 null。
 *  长词优先 —— 「共轭复数」不能被「复数」先截走。
 */
export function routeSector(text) {
  const t = String(text);

  // 硬结构优先：E(X)、D(X)、X~B(n,p) 一出现就是求期望方差，一定是概率题。
  //   光靠词表，「一个箱子里有 5 个相同的球…记至少取出一次的球的个数为 X，
  //   则 E(X)=」整题只有「球」能命中，被立体几何抢走，然后报「参数没给全
  //   （半径 / 高 / 棱长）」—— 它没说错，只是这题跟立体几何没关系。
  //   判据是结构不是关键词，所以对任何带 E(X)/D(X) 的题都成立，不是给某道题开后门。
  if (/\b[ED]\s*\(\s*[A-Z]\s*\)/.test(t) || /\b[A-Z]\s*[~～]\s*B\s*\(/.test(t)) {
    const p = SECTORS.find(s => s.key === 'prob');
    if (p) return p;
  }

  let best = null;
  for (const s of SECTORS) {
    for (const w of s.words) {
      if (!t.includes(w)) continue;
      if (!best || w.length > best.w.length) best = { sector: s, w };
    }
  }
  return best ? best.sector : null;
}

/* ══════════ 四、复数入口 ══════════ */

function askComplex(q) {
  const raw = String(q).trim();
  let rest = raw;
  let op = null;
  for (const [w, k] of [['的虚部', 'im'], ['的实部', 're'], ['的共轭复数', 'conj'],
                        ['的共轭', 'conj'], ['复数的模', 'abs'], ['的模', 'abs']]) {
    if (rest.includes(w)) { op = k; rest = rest.split(w).join(''); break; }
  }
  rest = rest.replace(/^[\s，,]*求|^[\s，,]*已知|^[\s，,]*计算|^[\s，,]*化简/g, '').trim();
  // 「复数z=3+4i」里 复数、z、= 是三层前缀，一次剥干净。
  //   只剥「复数=」会漏掉「复数z=」，剩下的 z 被当成未知数，parse 当场撞上「复」。
  // 裸的「复数」是名词，不是式子的一部分 —— 「求复数 (1+i)/(1-i)」里它挡在表达式前面，
  //   不剥掉 cEval 会当场撞上「复」字。这个写法在真题里极常见。
  rest = rest.replace(/^复数/, '').trim();
  rest = rest.replace(/^(?:复数)?\s*[a-zA-Z]?\s*=\s*/, '').replace(/为$/, '').trim();
  if (!rest) return { ok: false, reason: '没找到复数表达式' };

  let v;
  try { v = cEval(rest); } catch (e) { return { ok: false, reason: '复数表达式看不懂：' + e.message }; }

  if (op === 'im') return { ok: true, text: cNum(v.im), value: v.im, kind: '虚部' };
  if (op === 're') return { ok: true, text: cNum(v.re), value: v.re, kind: '实部' };
  if (op === 'conj') return { ok: true, text: cStr(cConj(v)), kind: '共轭' };
  if (op === 'abs') return { ok: true, text: cNum(cAbs(v)), kind: '模' };
  return { ok: true, text: cStr(v), kind: '化简' };
}

/* ══════════ 五、集合入口 ══════════ */

function askSet(q) {
  const raw = String(q).trim();
  const { defs, rest } = parseSetDefs(raw);
  if (!defs.size) return { ok: false, reason: '没找到「集合名={元素}」这样的定义' };

  const get = n => {
    if (!defs.has(n)) throw new Error(`集合 ${n} 没有定义`);
    return defs.get(n);
  };
  // 补集：∁UA / ∁_U A / C_UA。全集默认 U。
  const comp = m => {
    const u = m[1] ? get(m[1]) : get('U');
    return diff(u, get(m[2]));
  };
  const body = rest.replace(/\s+/g, '');

  try {
    // 补集优先 —— 它带全集下标，正则比别的运算复杂，先匹配掉
    let target = null, exprText = null;
    let m;
    if ((m = /∁_?([A-Z])?([A-Z])/.exec(body))) {
      target = comp(m); exprText = `∁${m[1] || 'U'}${m[2]}`;
    } else if ((m = /([A-Z])(?:∩|∪|\\cap|\\cup)([A-Z])/.exec(body))) {
      const op = /∩|\\cap/.test(m[0]) ? inter : union;
      target = op(get(m[1]), get(m[2]));
      exprText = m[0];
    } else if (/交集|并集|差集/.test(body)) {
      // 题面常用中文写运算：「A 与 B 的交集」。符号写法 ∩ ∪ 只是其中一种，
      //   只认符号的话，真题里最常见的这种写法一条都过不去。
      const ns = [...defs.keys()].filter(k => k !== 'U');
      const all = [...defs.keys()];
      const pair = ns.length >= 2 ? ns : all;
      if (pair.length < 2) return { ok: false, reason: '交集 / 并集要两个集合，题面只给了一个' };
      const op = /交集/.test(body) ? inter : /差集/.test(body) ? diff : union;
      const sym = /交集/.test(body) ? '∩' : /差集/.test(body) ? '−' : '∪';
      target = op(get(pair[0]), get(pair[1]));
      exprText = `${pair[0]}${sym}${pair[1]}`;
    } else if (/子集/.test(body)) {
      // 定义已经被剥走了（A={1,2} 那段），body 里剩「求子集个数」——
      //   所以集合名得从 defs 里取，不能从 body 里找。
      const nm = /([A-Z])的?(?:真)?子集/.exec(body);
      const key = nm ? nm[1] : [...defs.keys()][0];
      const n = get(key).length;
      if (/真子集/.test(body)) return { ok: true, text: String(2 ** n - 1), kind: '真子集个数', count: 2 ** n - 1 };
      return { ok: true, text: String(2 ** n), kind: '子集个数', count: 2 ** n, set: key };
    } else if ((m = /([A-Z])(?:⊆|⊂)([A-Z])/.exec(body))) {
      const sub = get(m[1]).every(x => get(m[2]).includes(x));
      return { ok: true, text: sub ? '是' : '否', kind: '子集判定', isSubset: sub };
    } else {
      // 只有一个集合名 → 直接报它的元素
      const only = /([A-Z])(?!\w)/.exec(body.replace(/集合|中|的|元素|个数|为|则|已知|求|是/g, ' '));
      if (only) return { ok: true, text: setStr(get(only[1])), kind: '集合', set: get(only[1]) };
      return { ok: false, reason: '认不出要做什么集合运算（补集 / 交集 / 并集 / 子集）' };
    }

    if (!target) return { ok: false, reason: '集合运算没算出结果' };
    target = uniq(target).sort((a, b) => (Number(a) - Number(b)) || String(a).localeCompare(String(b)));

    const wantCount = /元素个数|基数|中元素|有多少个/.test(body);
    if (wantCount) return { ok: true, text: String(target.length), kind: '元素个数', count: target.length, set: target, exprText };
    return { ok: true, text: setStr(target), kind: '集合运算', set: target, exprText };
  } catch (e) {
    return { ok: false, reason: e.message };
  }
}

/* ══════════ 五、方程求根 ══════════ */

/**
 * 求根入口。真正解方程的逻辑在 solve.js —— 这里只做一件事：
 *   把中文问法剥成一条等式。
 *
 * 两处要剥：
 *   「f(x)=…」左边的 f(x) 不是未知数，留着会让解析器把 f 当函数名去啃
 *   「零点」「的根」隐含 =0，题面不写等号也得补上 —— 否则那只是一条表达式
 */
function askSolve(raw) {
  // 先和 pickInterval 用同一套归一：π→pi、全角括号→半角、中文逗号→半角。
  //   两边归一不一致，匹配出来的位置就对不上，切区间会切错地方。
  let s = String(raw)
    // 希腊字母当未知数：α β θ 在中学题里就是 x。不归一的话 parse 当场认不出，
    //   而「已知 sinα=3/5，α∈(0,π)」这类题全靠它。
    .replace(/[αΑθΘ]/g, 'x').replace(/[βΒ]/g, 'y').replace(/[γΓ]/g, 'z')
    .replace(/π/g, 'pi')
    // sinα 换成 sinx 之后没有括号了，parse 会把 sin 当成变量名的一部分。
    //   补回括号：sinx → sin(x)。已经带括号的（sin(x)）不受影响，因为下一个字符是 (。
    .replace(/(sin|cos|tan|ln|lg|log|sqrt)([a-zA-Z])/g, '$1($2)')
    .replace(/［/g, '[').replace(/］/g, ']')
    .replace(/（/g, '(').replace(/）/g, ')')
    .replace(/，/g, ',')
    .replace(/f\s*\(\s*[a-zA-Z]\s*\)\s*=/g, '');
  if (!/[=＝]/.test(s) && /零点|的根|等于零|求根|的解/.test(raw)) s += '=0';

  // 「已知 …，求 x」：已知是引导词、求 x 是问句尾巴，都不是式子的一部分。
  //   留着它们会被 pickEquation 当成式子的一部分，右边变成「3/5x」。
  s = s.replace(/^[\s，,]*已知/g, '').replace(/[，,]?\s*求\s*[a-zA-Z]\s*$/g, '');

  // 「同时满足 A 且 B」是两个解集求交，不是解一个方程。
  //   先拆再交 —— 交给 solveSystem，它拿两边的解族算公共格点。
  if (/且|并且|同时满足/.test(s)) {
    const parts = s.split(/同时满足|并且|且/).filter(x => /[=＝]/.test(x));
    if (parts.length >= 2) {
      const r = solveSystem(parts[0], parts[1]);
      if (r.ok) return r;
    }
  }

  // 带区间的问法先抠区间：「在[0,2pi)内有几个解」问的不是「解长什么样」，
  //   而是「这一族里有几个落进来」—— 区间藏在括号里，不抠出来就答成通解，
  //   等于没回答「几个」。
  const iv = pickInterval(s);
  if (iv) {
    // 区间段必须从式子里切走：留着它等式右边就变成「1/2[0,2pi)」，parse 当场报错。
    //   切剩的中文（在 / 内 / 有几个解）不用管，pickEquation 统一清。
    // 区间切走之后还会剩「,x∈」这种碎片（逗号是原题面的分隔符，∈ 是集合符号），
    //   它们都不是式子的一部分，留着 parse 会撞上「看不懂的字符」。
    const bare = (s.slice(0, iv.index) + ' ' + s.slice(iv.index + iv.length))
      .replace(/[,，]/g, ' ').replace(/[∈∉]/g, ' ');
    const r = rootsIn(bare, iv.lo, iv.hi, iv);
    if (r.ok) return r;
  }
  return solveEquation(s);
}

/* ══════════ 六、统一入口 ══════════ */

/** 中学数学总入口。认不出这块返回 null，让 math_zh 继续走微积分那条路。 */
/* ══════════ 概念入口 ══════════ */

/** 「什么是无理数」「无理数是什么」—— 概念题不是运算题。
 *
 *  这类题在卷面上一定出现（中考第一题常是「下列各数中无理数有几个」），
 *  而所有运算引擎都接不住它：没有表达式、没有任务词，
 *  一路落到「没听懂要做什么运算」，答得像听不懂人话。
 *  概念题的答案在义原库里 —— note 就是定义，up 是上位，form 是式子。
 */
function askConcept(q) {
  const t = String(q).trim();
  const m = /^(?:请问|问一下|请问一下)?\s*(?:什么是|何为|啥是|什么叫)\s*([^？?。，,、\s]{1,14})\s*[？?。]?$/.exec(t)
    || /^([^？?。，,、\s]{1,14})\s*(?:是什么|是什么意思|的定义是什么|的定义|指什么)\s*[？?。]?$/.exec(t);
  if (!m) return null;
  const name = m[1].replace(/[？?。]$/, '').trim();
  if (!name) return null;

  const SEM = getSchoolSememes();
  if (!SEM) return null;

  const zhOf = (k, v) => (k.split('|')[1] || (v && v.zh) || '').trim();
  let hit = null;
  for (const [k, v] of Object.entries(SEM)) {
    if (!v) continue;
    if (zhOf(k, v) === name) { hit = { k, v }; break; }
  }
  // 精确没命中时放宽一点：「无理数」对「无理数的定义」这种多两三个字的说法。
  //   但不能放太宽 —— 差太多就是另一个概念了，宁可认不出。
  if (!hit) {
    for (const [k, v] of Object.entries(SEM)) {
      if (!v) continue;
      const zh = zhOf(k, v);
      if (zh && Math.abs(zh.length - name.length) <= 2 && (zh.includes(name) || name.includes(zh))) {
        hit = { k, v }; break;
      }
    }
  }
  if (!hit) return null;

  const { k, v } = hit;
  const zh = zhOf(k, v) || name;
  const parts = [];
  // note 里可能有「⚠ …」这种写给维护者看的批注（「en 原为…，改成…」），
  //   那不是定义，念给人听像在自言自语。去掉。
  if (v.note) parts.push(String(v.note).replace(/⚠[^。]*。/g, '').trim());
  if (v.form) parts.push(`式子：${v.form}`);
  if (v.up && v.up.length) parts.push(`属于：${v.up.map(u => u.split('|')[1] || u).join('、')}`);
  // how.what 记的是「这条义原被哪个模块用到」，是维护信息不是定义，不印。
  if (!parts.length) return null;
  return { input: t, task: '概念', sector: 'concept', ok: true,
    text: `${zh}：${parts.join('；')}` };
}

/* ══════════ 问句核对 ══════════ */

/**
 * handler 答完，回头看一眼题面问的是不是它答的。
 *
 * 为什么不在 handler 内部判：
 *   handler 的「问哪个答哪个」都写在**算完之后** —— 算不出来的那个问句
 *   在它们眼里等于「没问」，于是走默认分支把能算的全塞出来，还报 ok。
 *   「在△ABC 中 a=3,b=4,C=60°，求外接圆半径」答了面积、c、cosB、B、cosC，
 *   唯独没有外接圆半径，ok:true。
 *   这比答错难发现：答错至少数不对，答非所问连错都看不出来。
 *
 * 为什么不看整条题面、只看「求 …」后面的宾语：
 *   「外接圆半径为 R，求 c」里「外接」是**给定条件**，不是问的。
 *   看整条会把这类题误判成「问了外接圆半径没答」。
 *
 * 为什么用「答案里该出现什么」而不是「问句宾语白名单」：
 *   题面的问法太多（求外接圆半径 / 外接圆半径是多少 / R 等于几），
 *   而答案的印法是我们自己定的，可控。
 *
 * 只核对**明确问到的量**。这一层只管「问了没答」，不管「答多了」——
 *   答多了是噪音，不影响对不对；问了没答是错，而且是静默的错。
 */
const ASK_AUDIT = {
  prob: [
    [/期望|E\s*\(/, /E\s*\(\s*X\s*\)|期望/, '期望 E(X)'],
    [/方差|D\s*\(/, /D\s*\(\s*X\s*\)|方差/, '方差 D(X)'],
  ],
  triangle: [
    [/外接/, /外接/, '外接圆半径'],
    [/内切/, /内切/, '内切圆半径'],
  ],
  sequence: [
    // 「S5」「S10」和「前 n 项和」「Sn」是同一个问题，只是项数给了具体值。
    //   原来只认后者，于是「求S5」答了通项、没有 S5 =，auditAsk 也不判，
    //   一路 ok:true 出去 —— 又一个「答非所问但报成功」。
    [/前\s*n?\s*项和|求和|S\s*\(?\s*(?:n|\d+)\s*\)?/, /S\s*\(?\s*(?:n|\d+)\s*\)?\s*=/, '前 n 项和 S(n)'],
    // 数列板块里问三角函数值 —— 要把通项代进 sin/cos 再算，这条链没接。
    //   「求 a10，并求 sin(a10)」原来第 2 问答的是通项 a(n) = 2n-1，还报 ok。
    [/sin|cos|tan/, /sin|cos|tan/, '三角函数值'],
  ],
  conic: [
    [/内接|外接/, /内接|外接/, '内接/外接图形'],
    [/焦点/, /焦点/, '焦点坐标'],
    [/准线/, /准线/, '准线'],
    [/离心率/, /e\s*=/, '离心率'],
  ],
};

/** 抽题面里所有「求 …」的宾语（到第一个标点为止）。 */
function askObjects(text) {
  return [...String(text).matchAll(/求\s*([^，,。；;？?、]{1,15})/g)].map(m => m[1]);
}

function auditAsk(text, r, sectorKey) {
  if (!r || !r.ok) return r;
  const table = ASK_AUDIT[sectorKey];
  if (!table) return r;
  const asks = askObjects(text);
  if (!asks.length) return r;
  const body = String(r.text || '');
  const miss = [];
  for (const [ask, mark, name] of table) {
    if (!asks.some(a => ask.test(a))) continue;   // 题面没问这个
    if (mark.test(body)) continue;                // 答案里有
    miss.push(name);
  }
  if (!miss.length) return r;
  return {
    ...r, ok: false, kind: 'not_implemented',
    reason: `题面问的是${miss.join('和')}，这一块（${r.kind || '当前路径'}）算不出它`,
  };
}

function trySchoolOne(q) {
  const raw = String(q).trim();
  // 概念题最先判 —— 「什么是等差数列」问的是定义，不是求通项，
  //   让它落到数列板块会报「条件不够，定不下等差数列」，答非所问。
  const concept = askConcept(raw);
  if (concept) return concept;

  // 坐标题最先判，理由和概念题一样：它的判据是**语法标记**（`A(0,0)`），
  //   不是词表。题面里出现两个以上带坐标的点，那就是坐标题，
  //   哪怕同时还有「三角形」「半径」这些别的板块的词 ——
  //   那些词描述的是图形，坐标才是这道题给的输入。
  //   排在词表路由之前，就不必去跟「三角形」「面积」这些长词抢。
  //   认不出目标（只有坐标、没说求什么）时返回 ok:false 带说明，
  //   不往下走 —— 往下走也会被别的板块按图形词截胡，报一句
  //   「题面里没有能算的东西」，比「认出坐标但没认出要求什么」更让人摸不着头脑。
  const coord = tryCoord(raw);
  if (coord) return coord;

  // ── 初等运算：形状判据，排在词表之前 ──
  //  `log2(8)`、`2^10`、`A(5,2)`、`5!` 一个板块词都不带，词表认不出来，
  //  落到最后就是「没听懂」。而它们的形状是唯一的：剥掉「求/计算」之后
  //  整条能被某个模式吃干净，就是这道题。
  //
  //  为什么排在词表之前而不是之后：词表里有「概率」「组合数」这些词，
  //  「计算 A(5,2)」不带词，「求 C(5,3)」也不带 —— 但「排列组合」带。
  //  如果放后面，带词的排列组合题会先被概率板块接走，走概率那套解析，
  //  而这里已经能直接算，没必要绕一圈。
  //
  //  返回 null 表示形状对不上，继续往下走 —— 它不会误吞长题：
  //  「求 y=x^3 的导数」清理后是「y=x^3 的导数」，吃不下，原样放行。
  const alg = askAlg(raw);
  if (alg) return { input: raw, task: '初等运算', sector: 'alg', ...alg };

  // ── 导数与积分 ──
  //  放在这里而不是词表之后：题面里的「导数」「极值」「切线斜率」都是**问法**，
  //  不是对象词 —— 对象是那条式子。词表按对象词分流，接不住「求 x^3-3x 的极值」
  //  （它一个几何词都没有），会落到「没听懂」。
  //  而「切线斜率」这四个字里带「切线」，词表会把它当解析几何的切线题接走，
  //  走圆的切线那一套 —— 那里要的是圆上一点，这里要的是导数。所以必须抢在前面。
  const dv = askDeriv(raw);
  if (dv) return { input: raw, task: '导数与积分', sector: 'deriv', ...dv };

  // ── 不等式 ──
  //  排在导数之后：带不等号的题里，「求 x>0 时的最小值」那种问的是最值，
  //  归导数和二次函数管；askIneq 自己会把这些词让出去，这里顺序只是多一层保险。
  const iq = askIneq(raw);
  if (iq) return { input: raw, task: '不等式', sector: 'ineq', ...iq };

  // ── 三角恒等变形 ──
  //  抢在词表之前：词表看到「三角」就分给 triangle 板块，那边走的是求值和解三角形，
  //  接不住「化简 sin2α/(1+cos2α)」—— 它一个具体角都没有，求值无从下手。
  //  化简的判据是「有化简两个字 + 有三角函数 + 式子能被 sinα/cosα 多项式吃干净」，
  //  这三条同时成立才是这道题，比词表准。
  const ts = askTrigSimp(raw);
  if (ts) return { input: raw, task: '三角恒等变形', sector: 'triangle', ...ts };

  // ── 古典概型 ──
  //  排在词表之前：词表里有「概率」这个词，会把它分给概率板块，
  //  而概率板块走的是分布列、条件概率那一套，接不住「数骰子点数」这种题。
  //  能枚举的样本空间一共就这几种，形状判据比词表准。
  const pb = askProbEnum(raw);
  if (pb) return { input: raw, task: '古典概型', sector: 'prob', ...pb };

  let s = routeSector(raw);

  // ── 语法记号优先于词表 ──
  // 下面这两条**不带 `!s`**：题面出现三角形记号，就该是三角板块，
  //   哪怕别的板块的词更长。词表里「半径」「直线」这些是**对象词**，
  //   而「△ABC」是**语法标记** —— 对象词出现在哪个板块都可能，语法标记不会。
  //
  // 为什么必须覆盖词表：
  //   「在△ABC中，a=3，b=4，C=60°，求外接圆半径」里「半径」是直线与圆的词，
  //   长词优先把题判给 line，line 报「题面里没有能算的东西」。
  //   它没说错 —— 题面里确实没有直线也没有圆方程，只是这题压根不是圆的题。
  //   报 ok:false 还算好的，如果 line 里有哪条路碰巧能算，就会静默给出错答案。
  //
  // 「三角形 + 三边」为什么不直接收裸的「三角形」：
  //   「等腰三角形两边长为 3 和 7，求周长」是平面几何（三边关系），
  //   「已知三角形三边长分别为 3,4,5，求面积」是解三角形。
  //   区别在**给的是什么**：给三边（能定形）是解三角形，给「等腰」这种性质是平面几何。
  //   所以判据是「三角形 + 三边/边长」且**不带**等腰/等边/正 —— 带了的留给平面几何。
  if (/△\s*[A-Z]|三角形\s*[A-Z]{2,3}/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }
  if (/三角形/.test(raw) && /三边|边长分别|三边长/.test(raw)
      && !/等腰|等边|正三角形/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 中点弦 / 点差法：题面里「直线方程」是 4 字词，比「椭圆」长，
  //   长词优先会把这类题截给「直线与圆」—— 而它要的是曲线方程加中点坐标，
  //   走的是点差法，是解析几何的做法。形状判据比词硬，所以在这里覆盖。
  if (/中点弦|点差法|中点的弦|为中点/.test(raw) && /椭圆|双曲线|抛物线|[xy]\s*\^?\s*2/.test(raw)) {
    s = SECTORS.find(x => x.key === 'conic');
  }

  // 圆的面积/周长：题面有「圆」+「半径」+ 面积或周长，但没有直线、没有圆方程 ——
  //   这是平面图形的度量，不是解析几何。
  //   和上面外接圆半径那条是同一个病：「半径」是「直线与圆」的词表词，长词优先
  //   把这类题判给 line，line 回一句「认出是直线与圆的题，但题面里没有能算的东西」。
  //   它没说错 —— 题面里确实没有直线也没有圆方程，只是这题压根不是圆的解析几何题。
  //   排除项是解析几何和立体几何的专属词：有圆心、弦、切线、方程、x²+y²，
  //   或者扇形/圆锥/球这些另有义原的图形，都不该走这条。
  if (/圆/.test(raw) && (/半径/.test(raw) || /直径/.test(raw)) && /面积|周长/.test(raw)
      && !/直线|方程|圆心|弦|切线|相交|相切|椭圆|双曲线|抛物线|[xy]\s*\^?\s*2/.test(raw)
      && !/扇形|弓形|圆锥|圆柱|圆台|球/.test(raw)) {
    s = SECTORS.find(x => x.key === 'plane');
  }

  // 复数没有稳定的中文任务词 —— 「(3+4i)(3-4i) 化简」里一个都没有。
  //   所以退一步用形状认：含 i、且整条式子能被复数解析器吃下去，那就是复数题。
  //   先试解析再认板块，比给 i 硬编一堆词可靠 —— 认错会立刻报错，不会静默算错。
  // 集合也可能一个任务词都不带：「U={x|x是小于9的正整数}，求U」。
  //   形状是「大写字母 = { ... }」，那就先按集合认。
  if (!s && /[A-Z]\s*=\s*\{/.test(raw)) s = SECTORS.find(x => x.key === 'set');

  // 三角词表里有 sin/cos/tan —— 这三个词太泛，会把方程题也吸过来。
  //   「sin(x)=1/2」是解方程不是求值，判据是：三角函数里包着未知数、整句有等号、
  //   而且没有 y=（有 y= 是图象性质题）。
  //   例外是二倍角：「已知 sinα=3/5，求 sin2α」也带等号，但问的是 sin2α，
  //   那是恒等变换，不能退回求根 —— 退回求根会把 sinα=3/5 当方程解，答出一个角。
  if (s && s.key === 'triangle'
      && /(sin|cos|tan)\s*[（(]?\s*[a-zA-Zαβθ]\s*[）)]?\s*[=＝]/.test(raw)
      && !/y\s*[=＝]/.test(raw)
      && !/(sin|cos|tan)\s*2\s*[a-zA-Zαβθ]/.test(raw)
      // 半角同理：「已知 cosα=3/5，求 sin(α/2)」也带等号，但 α/2 是要求的东西，
      //   不是要解的方程。退回求根会把 cosα=3/5 当方程解，答出一个角。
      && !/(sin|cos|tan)\s*[（(]?\s*[a-zA-Zαβθ]\s*\/\s*2/.test(raw)
      // 降幂：「已知 cosα=1/2，求 sin²α」—— sin²α 是要求的值，不是方程。
      && !/(sin|cos|tan)\s*(?:²|\^2)/.test(raw)
      && !/解三角形|正弦定理|余弦定理|三角函数/.test(raw)) {
    s = SECTORS.find(x => x.key === 'solve');
  }

  // 恒等变换形状：已知一个三角函数值，求另一个三角函数式。
  //   「已知 sinα=3/5，求 sin2α」「已知 cosα=3/5，求 sin(α/2)」「已知 cosα=1/2，求 sin²α」
  //   三条都是这个形状。上面那条「改判 solve」只处理「s 已经是 triangle 却被误判」，
  //   而这批题一个三角词都没有（题面里只有 sin/cos 符号），s 从没被设成 triangle。
  //   判据是「已知三角函数值 + 求三角函数」，两边都得是三角函数才算 ——
  //   只满足一半的话，可能是「已知 sinα=3/5，求 α」（那是求角，归 solve）。
  if (!s
      && /(?:sin|cos|tan)\s*[a-zA-Zαβθ]\s*[=＝]/.test(raw)
      && /求\s*(?:sin|cos|tan)/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 三角求值形状：三角函数后面跟的是**具体角度**（π/6、60°、30度），不是未知数。
  //   「sin(x)=1/2」跟的是 x，不能抢；「sin(π/6)」跟的是 π，就该抢。
  //   判据是「这个参数是不是一个能算出度数的常量」—— 数学表示法比中文问法稳。
  if ((!s || s.key === 'solve')
      && /(?:sin|cos|tan)\s*[（(]?\s*-?\d*(?:\.\d+)?\s*(?:π|pi|°|度|\d+\s*°)/.test(raw)
      && !/[=＝]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 图象性质形状：y = A·sin(ωx+φ)。有 y= 就是函数图象题，不是解方程。
  //   原来要求 sin 后面紧跟「(」—— 但高中题面里最常见的写法根本没有括号：
  //   「y=sin²x」「y=|sinx|」「y=sinx·cosx」「y=2sinxcosx+1」全都因此漏掉，
  //   然后掉进求导分支，被当成多项式算出 f'(x)=2 这种答案。
  //   判据放宽成「y= 开头 + 三角函数符号出现」，括号、平方、绝对值、直接跟变量都收。
  //   前面的 y= 是硬约束：没有它，「sin(x)/x 的极限」这类微积分题会被抢过来。
  if (!s && /y\s*[=＝]\s*-?[\d.]*\s*\|?\s*(?:sin|cos|tan)\s*(?:²|\^\s*2)?\s*[（(a-zA-Z|]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 辅助角形状：一个 sin 一个 cos，中间加减 —— 两个不同三角函数并排出现，
  //   除了「合并成一个」没有别的意思。
  if (!s && /sin\s*[a-zA-Z]\s*[+-][^，,。；]*cos\s*[a-zA-Z]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }
  if (!s && /cos\s*[a-zA-Z]\s*[+-][^，,。；]*sin\s*[a-zA-Z]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 二倍角形状：sin2α / cos2α / tan2α —— 「2 紧贴着角名」是三角恒等变换的专属写法。
  if (!s && /(?:sin|cos|tan)\s*2\s*[a-zA-Zαβθ]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 递推数列形状：首项 a1= 加一条递推关系 a(n+1)=…
  //   题面里一个板块词都没有 —— 「求 an」「求通项」都不在任何词表里，
  //   而「数列」两个字常常被省略（「a1=1，an+1=2an，求an」就是完整的一道题）。
  //   判据要两边都看：只有 a1= 可能是别的题，只有 a(n+1)= 可能是在讲函数。
  // 通项是 n 的显式式子的求和题：题面给「an = …」，问「前 n 项和」或「Sn」。
  //   「求Sn」这两个字不在任何词表里 —— 但它是求和题最标准的问法，
  //   不认的话「an=n·2^n，求Sn」会一路落到「没听懂要做什么运算」。
  if (!s
      && /\ba\s*_?\{?\(?n\)?\}?\s*[=＝]/.test(raw)
      && /S\s*_?\{?\(?n\)?\}?|前\s*n\s*项和|求和/.test(raw)) {
    s = SECTORS.find(x => x.key === 'sequence');
  }

  // 给的是 Sn 的表达式、问 an：题面里既没有「a(n+1)」也没有「等差/等比」，
  //   词表一条都不命中，会一路落到「没听懂要做什么运算」。
  //   但「Sn = …」加「求 an」这两个信号合起来已经够确定 —— 这是标准题。
  if (!s
      && /S\s*_?\{?\(?n\)?\}?\s*[=＝]/.test(raw)
      && /求\s*a|通项/.test(raw)) {
    s = SECTORS.find(x => x.key === 'sequence');
  }

  // 只要求递推关系，不强求 a1 —— 缺首项的题也该进这块，
  //   由 recurSeq 报「要给首项 a1」。判据卡在 a1 上的话，这种题会被别的板块接走，
  //   用户看到的是「没听懂要做什么运算」，而不是「缺首项」这个真原因。
  //   判据原来要求 a(n+1) 后面紧跟等号，但标准写法是「a(n+1) - a(n) = f(n)」——
  //   a(n+1) 后面跟的是减号，整条题会掉进「没听懂要做什么运算」。
  //   差写在左边是数列最常用的写法之一（累加法几乎都这么写），必须认。
  if (!s
      && (/a\s*(?:_?\{|\()?\s*n\s*\+\s*1\s*[})]?\s*[=＝]/.test(raw)
          || /a\s*(?:_?\{|\()?\s*n\s*\+\s*1\s*[})]?\s*-\s*a\s*[_(]/.test(raw))) {
    s = SECTORS.find(x => x.key === 'sequence');
  }

  // 解三角形形状：小写边 + 大写角同时出现，且边是数字（不是坐标）。
  //   「a=2，b=3，C=60°，求c」里一个任务词都没有 —— 「求c」也不在词表里。
  //   (?![(（]) 是排除向量题：向量写 a=(1,2)，边写 a=2。
  if (!s
      && /\b[a-c]\s*[=＝]\s*-?[\d.]+(?!\s*[(（])/.test(raw)
      && (/\b[A-C]\s*[=＝]\s*-?[\d.]+/.test(raw)
          || (raw.match(/\b[a-c]\s*[=＝]\s*-?[\d.]+/g) || []).length >= 3)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }

  // 带区间的等式：形状是「…=…」加一对括号区间，题面里再带「解 / 根 / 零点」其中一个。
  //   这类题的任务词极不固定（「有几个解」「解的个数」「求在…内的解」），
  //   按词表收永远漏；而「等式 + 区间 + 问解」这个形状本身就已经说明是求根题。
  //   加「解/根/零点」这一条是防止把「求f(x)=x^2在[0,1]上的最值」这类形状相同的题抢过来。
  if (!s && /[=＝]/.test(raw) && /解|根|零点/.test(raw)
      && /[\[\(]\s*[^,()\[\]]+\s*,\s*[^,()\[\]]+\s*[\]\)]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'solve');
  }

  // 「… 且 …」两个等式：形状是解集求交，任务词同样不固定（「同时满足」常被写成「且」）。
  //   数等号比找词可靠 —— 两个等式并排出现，除了解集求交没有别的意思。
  if (!s && /且|并且/.test(raw) && (raw.match(/[=＝]/g) || []).length >= 2) {
    s = SECTORS.find(x => x.key === 'solve');
  }

  // 「α∈(0,π)」这种：∈ 几乎只出现在集合题和区间题里，配上一个等式就是「在这个区间里找解」。
  //   已知三角函数值求角全靠它 —— 题面里一个求根任务词都没有。
  if (!s && /∈/.test(raw) && /[=＝]/.test(raw)) {
    s = SECTORS.find(x => x.key === 'solve');
  }

  // 向量坐标形状：a=(1,2)、向量AB=(3,4)。「单字母 = 一对数」这个形状别的板块都不长这样。
  //   必须放在词表之后做修正，因为「的模」既是复数词表里的词、也是向量题最常问的东西 ——
  //   按长词优先谁也不会赢，最后是表里靠前的复数把向量题抢走，报「看不懂的字符：向」。
  //   形状比词表硬：它不依赖用户怎么写问句。
  if ((!s || s.key === 'complex')
      && /[a-zA-Z]{1,2}\s*=\s*\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\)/.test(raw)) {
    s = SECTORS.find(x => x.key === 'vector');
  }

  // 数列的求和方法名：错位相减 / 裂项 / 分组 —— 这些是方法名不是对象名，
  //   词表里只放了「等差数列」「等比数列」这种对象词，方法名一个都命不中。
  if (!s && /错位相减|裂项相消|裂项|分组求和|倒序相加|递推数列|递推公式/.test(raw)) {
    s = SECTORS.find(x => x.key === 'sequence');
  }

  // 概率的形状：B(n,p) 是二项分布，P(X=…) 是分布列，E(X)/D(X) 是问期望方差。
  //   这三样都是硬标记，不会跟别的板块撞 —— 数学生表示法比中文词稳定得多。
  //   「C(5,2)」「A(5,3)」这种纯符号问法，以及「有多少种取法」这种纯问句，
  //   词表里一个词都没有 —— 靠符号和问句形状收。
  if (!s && (/B\s*\(\s*\d+\s*,\s*[\d.]+\s*\)/.test(raw)
             || /P\s*\(\s*X\s*=/.test(raw)
             || /[ED]\s*\(\s*X\s*\)/.test(raw)
             || /^\s*[CA]\s*[_(]/.test(raw)
             || /有多少种(?:取法|排法|方法|选法|情况|不同的)/.test(raw))) {
    s = SECTORS.find(x => x.key === 'prob');
  }

  // 圆锥曲线标准方程形状：x^2/A ± y^2/B = 1、y^2 = 2px。
  //   同样靠形状 —— 「焦点」这个词抛物线和椭圆共用，光看词分不清是哪一种曲线。
  if (!s && /[xy]\s*\^?\s*2\s*\/\s*[\d.]+\s*[+-]\s*[xy]\s*\^?\s*2\s*\/\s*[\d.]+\s*=\s*1/.test(raw)) {
    s = SECTORS.find(x => x.key === 'conic');
  }
  if (!s && /[xy]\s*\^?\s*2\s*=\s*-?[\d.]*\s*[xy]\s*(?:$|[，,。？的准焦])/.test(raw)) {
    s = SECTORS.find(x => x.key === 'conic');
  }

  if (!s && /i/.test(raw)) {
    const stripped = raw.replace(/^[\s，,]*(?:求|计算|化简|已知)?/, '').replace(/^复数/, '')
      .replace(/[的]?(?:值|结果|为多少|是多少)?[？?。\s]*$/, '')
      .replace(/[，,。？?]/g, '');
    try { cEval(stripped); s = SECTORS.find(x => x.key === 'complex'); } catch { /* 不是复数，继续 */ }
  }
  // 判断三角形形状：题面里只有「三角形ABC」和一条边角恒等式，
  //   一个三角词都不在词表里 —— 「三角形形状」不是「解三角形」。
  //   形状判据比词硬，它不依赖用户怎么写问句。
  if (!s && /三角形/.test(raw) && /形状|是什么三角形|什么三角形/.test(raw)) {
    s = SECTORS.find(x => x.key === 'triangle');
  }
  if (!s) return null;

  const head = { input: raw, task: s.name, sector: s.key };

  if (!s.impl) {
    return { ...head, ok: false, kind: 'not_implemented',
      reason: `认得出这是「${s.name}」的题，但这一块还没做。缺：${s.need}` };
  }
  // 所有 dispatch 都过这一道核对 —— 板块认得对、handler 也算得动，
  //   但答的可能不是题面问的那个量。核对在收口处做一次，比改十几个 handler 稳。
  const pick = x => auditAsk(raw, x, s.key);
  if (s.key === 'complex') return pick({ ...head, ...askComplex(raw) });
  if (s.key === 'set') return pick({ ...head, ...askSet(raw) });
  if (s.key === 'solve') return pick({ ...head, ...askSolve(raw) });
  if (s.key === 'sequence') return pick({ ...head, ...askSequence(raw) });
  if (s.key === 'prob') return pick({ ...head, ...askProb(raw) });
  if (s.key === 'conic') return pick({ ...head, ...askConic(raw) });
  if (s.key === 'solid') return pick({ ...head, ...askSolid(raw) });
  if (s.key === 'vector') return pick({ ...head, ...askVector(raw) });
  if (s.key === 'line') return pick({ ...head, ...askLine(raw) });
  if (s.key === 'plane') {
    // 模块返回 null 时必须兜底 —— 同三角那块的理由：展开 null 不报错，
    //   但会得到一条「既没成功也没失败」的记录，比报错还难查。
    return pick({ ...head, ...(askPlane(raw) || {
      ok: false, kind: 'not_implemented',
      reason: '认出是平面几何题，但这一块只做了三角形三边关系、多边形内角、圆的面积和周长',
    }) });
  }
  if (s.key === 'triangle') {
    // 模块返回 null 时必须兜底 —— 直接展开 null 不报错，但结果里没有 ok 字段，
    //   调用方拿到的是一条「既没说成功也没说失败」的记录，比报错还难查。
    return pick({ ...head, ...(askTrig(raw) || {
      ok: false, kind: 'not_implemented',
      reason: '认出是三角题，但题面里没有能算的东西。求值要给具体角度，解三角形要给三条已知边角，图象性质要给 y=A·sin(ωx+φ) 的形式',
    }) });
  }
  return null;
}

/* ══════════ 多问分解 ══════════ */

/**
 * 高考大题几乎都是两问三问，而调度是「一道题 → 一个板块 → 一条路」，
 * 第二个问句被静默丢掉，还报 ok:true。
 *
 * 这比答错更难发现：答错至少答案不对，只答一半连错都看不出来。
 *   「已知等差数列{a_n}中 a1=1，d=2，求 a10，并求 S10」
 *   → 只答 a10 = 19，S10 一个字没提，ok:true。
 *
 * 切分只用**高置信度分隔符**。「，求」故意不收 ——
 *   「已知 a=1，求 a+1」是单问；
 *   「已知椭圆 x²/4+y²/3=1 的离心率，求焦点坐标」也是单问（「的离心率」是定语，
 *   或者说是病句，真题会写「其离心率为 1/2」）。
 *   收进来会把单问题切碎，而切碎的后果比不切更糟：本来能答的题被拆成两半，两半都答不出。
 *
 * 为什么用「；」和「，并求/再求/又求」：
 *   这四个东西在中文数学题里只有一种用法 —— 连接两个并列的问。
 *   它们不是「可能有歧义」，是「出现就一定是两问」。
 */
const MULTI_SEP = /[；;]|，\s*(?:并|再|又|且)\s*(?:求|证明|判断)/g;
const ASK_VERB = /求|证明|求证|判断|计算|化简/;

/** 把多问题切成若干独立子问，每问都带上题干条件。单问返回 null。
 *
 *  为什么要拼题干：第二问几乎都写「该椭圆」「其」「求 Sn」——
 *  对象和条件都在第一段里，不拼就认不出问的是什么。
 *  「在△ABC中，a=3，b=4，C=60°，求 c；求三角形面积」的第二问，
 *  不拼题干是「求三角形面积」，一个条件都没有；拼上是完整的一道题。
 */
export function splitQuestions(raw) {
  const cuts = [];
  MULTI_SEP.lastIndex = 0;
  let m;
  while ((m = MULTI_SEP.exec(raw))) cuts.push({ at: m.index, len: m[0].length });
  if (!cuts.length) return null;

  const segs = [];
  let prev = 0;
  for (const c of cuts) { segs.push(raw.slice(prev, c.at).trim()); prev = c.at + c.len; }
  segs.push(raw.slice(prev).trim());

  // segs[0] 里可能是「题干 + 问1」，也可能只有题干
  const head = segs[0];
  const ai = head.search(ASK_VERB);
  // 题干末尾的标点要清干净 —— 题面常用「…=1。求…」，句号留着会拼出「。，求」这种怪文本
  const stem = (ai > 0 ? head.slice(0, ai) : (ai === 0 ? '' : head))
    .replace(/[\s，,。．.；;、：:]+$/, '');
  const qs = [];
  if (ai > 0) qs.push(head.slice(ai));
  else if (ai === 0) qs.push(head);
  // 分隔符会把「求」吃掉（「，并求期望」切完只剩「期望」），段首没动词就补回来 ——
  //   不补的话这一问在问句核对里抽不出宾语，「求期望」变成裸的「期望」，
  //   auditAsk 认不出题面问了什么，于是漏过。
  for (const s of segs.slice(1)) if (s) qs.push(ASK_VERB.test(s) ? s : '求' + s);

  // 只有一问就不算多问 —— 说明那个分隔符切在了别的地方，不冒险
  if (qs.length < 2) return null;
  // 两个版本都留着：
  //   bare   —— 这一问原样跑。第二问常常自带全部条件（「求半径为1的球的表面积」），
  //             拼上题干反而会被第一问的板块词污染。
  //   joined —— 拼上题干跑。第二问写「该椭圆」「其」「求 Sn」时，条件全在第一段里，
  //             不拼就认不出对象。
  // 优先用 bare，bare 答不出才用 joined。理由见 trySchool 里的注释。
  return qs.map(q => ({ bare: q, joined: stem ? stem + '，' + q : q }));
}

/**
 * 中学数学总入口。
 *
 * 外面套一层执行层兜底，里面是原来那条路（`trySchoolCore`，一个字没动）。
 *
 * 兜底规则只有一条：**板块没答成、执行层答成了，才换**。
 *   - 板块答了就不动 —— 零退化。
 *   - 板块报缺不替换 —— 板块的报缺是有信息的（「这块只做了三角形三边关系、
 *     多边形内角、圆的面积和周长」），换成执行层的「缺 r」不一定更好。
 *   - 为什么放在最外层而不是 `splitQuestions` 之后：拆分分支也会走到
 *     `return whole`，放里面只管住「拆不开」那一半。
 */
export function trySchool(q) {
  ensureSememes();
  const raw = String(q).trim();
  // 执行层先上场，板块只做回退。
  //
  //   原来反过来 —— 板块先答，执行层只在板块答不出时兜底。那样执行层
  //   **永远上不了场**：板块能答的题它不参与，它只在板块够不着的地方跑，
  //   观测不到它在主流题上的表现，也就永远长不大，白占一个位置。
  //
  //   代价：执行层可能给出不如板块的印法（三角形面积给 5.196 而不是
  //   3sqrt(3)）。这类退化用回归量化，不靠预先设计规避 —— 事先造一套
  //   「谁更好」的判据，那套判据自己就要维护，比退化本身更贵。
  //
  //   前提是执行层不会瞎答：它先过 findGoals 的名字匹配，再过 askedFor
  //   的「题面到底问没问这个」核对，两道关都过了才动手。
  // 执行层现在只有浮点印法：3√3 会印成 5.196152422706632，板块能印 3sqrt(3)。
  //   这种交回板块 —— 是能力边界（没接根式域），不是「谁更好」的取舍。
  //   注意 π 系数不受影响：4π 的 value 是整数 4，不触发。
  // 三个条件，缺一不可：
  //   ok        —— 真算出来了
  //   complete  —— 题面问的几个都答了。少答就交回板块，别把多问分解吃掉
  //   !isUglyFloat —— 不是无理小数（没接根式域之前，3√3 印不出来）
  // 两层 catch，理由不同：
  //   执行层炸了 → 不该拖垮板块，板块还有机会答。
  //   板块炸了   → 不该让调用方拿到异常，题面千奇百怪，
  //                某个模块认错题（「B(3,4)」被当成二项分布 B(n,p)，
  //                于是 p=4 撞上 p<=1 的前提校验）不该让整道题崩掉。
  //   异常信息不吞：挂进 reason，测试和用户都看得见「这是内部异常」，
  //   和「这一块算不出它」区分开 —— 前者是 bug，后者是能力边界。
  try {
    const ex = executeBySememe(raw);
    if (ex && ex.ok && ex.complete && !isUglyFloat(ex.value)) return ex;
  } catch { /* 执行层内部异常，继续往下走 */ }
  try {
    return trySchoolCore(raw);
  } catch (e) {
    return {
      ok: false,
      sector: 'school',
      reason: `这一块算不出它（内部异常）：${e.message}`,
    };
  }
}

/**
 * 原来那条路。
 *
 * 先按整条跑（原路径，一个字没动），再看能不能切得更细。
 * **分解是加法，不是替换**：只有分解后答出的问数严格多于整条，
 * 才采用分解结果；否则原样返回整条。
 *
 * 这条规则保证零退化 —— 任何原来能答的题，现在至少一样能答。
 */
function trySchoolCore(q) {
  const raw = String(q).trim();
  const whole = trySchoolOne(raw);

  const parts = splitQuestions(raw);
  if (!parts) {
    // 板块一个都没认出来，也拆不开 —— 这时才让执行层试一次。
    //   放在这里而不是 trySchoolOne 里，是为了不干扰下面「拆 vs 不拆」的判定：
    //   板块能答的题，执行层一律不插手，所以这条兜底改不了任何已有结果。
    //
    //   为什么值得留：执行层是按义原的中文名找目标，不按板块找。
    //   「求半径为2的球的表面积」板块能答，走不到这儿；
    //   但「已知a10=19，求以a10为半径的圆的面积」这种跨板块的，板块会各报各的缺，
    //   执行层能一句话串起来。
    return whole;
  }

  const sub = parts.map(p => {
    // 裸跑优先 —— 题干里的板块词会把第二问拉回第一问的板块。
    //   「棱长为 2 的正方体，求其体积；求半径为 1 的球的表面积」：
    //   第二问裸跑 → solid/球 → S = 4π（对）
    //   第二问拼题干 → solid/正方体 → S = 24（那是正方体的表面积，错）
    //   「在△ABC 中，a=3,b=4,C=60°，求 c；求三角形面积」：
    //   第二问裸跑 → null（一个条件都没有）→ 才轮到拼题干 → S = 3sqrt(3)（对）
    const bare = trySchoolOne(p.bare);
    if (bare && bare.ok) return bare;
    return trySchoolOne(p.joined);
  });
  const okN = sub.filter(r => r && r.ok).length;
  const wholeN = whole && whole.ok ? 1 : 0;

  // 整条答得一样多或更多，就不拆
  if (okN <= wholeN) return whole;

  const lines = sub.map((r, i) =>
    `${i + 1}. ${r && r.ok ? r.text : '答不出：' + String((r && r.reason) || '认不出这一问')}`);

  return {
    input: raw, task: '多问', sector: 'multi',
    ok: okN === parts.length, kind: '多问',
    parts: sub.map((r, i) => ({
      q: parts[i].joined, bare: parts[i].bare, ok: !!(r && r.ok), sector: r && r.sector,
      text: r && r.text, reason: r && r.reason,
    })),
    text: lines.join('\n'),
    ...(okN < parts.length ? { reason: `${parts.length} 问里答出 ${okN} 问` } : {}),
  };
}
