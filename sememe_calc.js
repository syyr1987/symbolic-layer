/**
 * 义原法则的算法执行器 —— 义原即计算层。
 *
 * 为什么要有这个文件：义原条目原来只有 form（人写的样子）、concludes（谓词）、
 * premises（前提），没有一处能放「怎么算」。所以想算出数，只能在板块入口里写
 * if-else —— 而一旦要判断「该用哪条公式」，那个判断逻辑就跑到外面去了，
 * 那层必然膨胀成第二个知识库。这就是「一到计算就搞出计算层」的机制。
 *
 * 计算层不是偷懒偷出来的，是义原结构不完整逼出来的：义原少了「算法」这一格，
 * 那一格就一定长到外面，而且长在外面必然替义原做义原该做的判断。
 *
 * 现在法则自己带算法。条目里多三格：
 *
 *   derive    慢速路：人怎么一步步想出来的，每步带 why
 *   calc      快速路：压缩后的直接算法，可读表达式
 *   symbols   calc 里每个符号从哪来
 *   compress  两者关系：derive 的代数结果就是 calc，所以 calc 不是背的
 *
 * 执行器只做求值，不做判断。判断「该不该用这条法则」是 premises 的事，归义原管。
 * 所以这层不是计算层，是算子表 —— 区别就在有没有判断权：
 *
 *   计算层 = 它判断该用哪条公式，然后算。
 *   执行器 = 它只算被指定的那条公式，不判断。
 *
 * 两者代码量可能差不多，但责任完全不同：前者会越界去认识题型，后者永远不会。
 */

/**
 * 表达式求值。只认算术，不认函数调用以外的任何东西。
 *
 * 不用 eval / new Function：表达式虽然来自我们自己的库，但一旦哪天有人
 * 把用户输入拼进来，那就是一条任意代码执行的洞。这个风险不值得省那几十行。
 *
 * 支持：数字、变量、+ - * / ^、括号、abs()、sqrt()、min()、max()、pi，
 *   以及三角函数 sin()、cos()、tan()、asin()、acos()、atan()、atan2()，
 *   外加角度换算 deg()（弧度→度）、rad()（度→弧度）。
 *
 * 为什么要有三角函数：三角板块 31 条义原的公式全都含 sin/cos ——
 *   面积 ½ab·sinC、正弦定理 a·sinB/sinA、半角 √((1-cosα)/2)、辅助角 √(a²+b²)。
 *   不认三角函数，这 31 条就只能把公式留在 form 字段里当文本，机器算不了。
 *   这不是给求值器加复杂度，是它本来就该有的能力。
 */

import { R, rAdd, rSub, rMul, rDiv, rNeg, rStr, parseR } from './school_trig.js';
import { rat, parseRat, sqrtRat, rToNum, trigExact } from './school_trig.js';
/* 精确值的统一域：R（根式）| Inert（惰性符号）。
 * 主人 11-25：「解题都不需要算尽的而是取表示精确」—— 算不出的不是错，
 *   是保留形式。这一层就是那个「保留」的容器。详见 exact_value.js。 */
import { vAdd, vSub, vMul, vDiv, vMod, vNeg, vPow, vCall, vConst, isInert, isR } from './exact_value.js';
/* 负数开方要给 2i，不是给 sqrt(-4) 这个符号 ——
 *   主人 11-25：「负底数开方，平方等于负数那不是虚数吗」。
 *   复数域在 complex.js 里，这里只借它一个入口。 */
import { cSqrtNegative } from './complex.js';
import * as POLY from './poly.js';
import { ONE as FONE, isZero as fIsZero } from './field.js';
import { integrateChecked } from './integrate.js';
import { parse as cParse, evalAt as cEvalAt } from './calculus.js';
/* 过程通道：义原层第一次能「做」事，不只是「算」值。
 *   def.kind='procedure' 的执行器在 lib/proc/interp.mjs，这里只拿一个入口。
 *   求值器由这里注入（见 calcLaw）—— 让 interp 反过来 import 这个文件会形成循环依赖。 */
import { runProcedure } from './lib/proc/interp.mjs';

/* 过程注册表 —— call 算子要按义原 key 找到另一条 procedure 法则。
 *
 *   为什么不在这个文件里 import sememes.json：sememe_calc 被 18 个文件依赖，
 *   是计算层的地基。让它自己去读数据文件，等于把「数据从哪来」焊死在地基上，
 *   测试想换一份义原就没法换。
 *   由调用方（测试 / loader / math_zh）调 setProcLaws(E) 填。
 *
 *   不填也能跑 —— 只是遇到 call 会报「注册表里没有这条」。P1 的过程不用 call。
 */
const PROC_LAWS = new Map();

/** 从义原表里筛出全部 procedure 法则，建注册表。返回条数。 */
export function setProcLaws(entries) {
  PROC_LAWS.clear();
  for (const [k, v] of Object.entries(entries || {})) {
    if (v && v.def && v.def.kind === 'procedure') {
      /* 把义原 key 挂到对象上 —— 轨迹里要标「这一步属于哪条过程」，
       *   只有中文名不够（同名不同 key 会混）。义原表里 key 是字典的键、
       *   不在 value 里，所以这里补一份。 */
      v.key = k;
      PROC_LAWS.set(k, v);
    }
  }
  return PROC_LAWS.size;
}

/** 按义原 key 查一条过程法则。查不到返回 null —— 调用方自己报错，不兜底。 */
export function procLaw(key) {
  return PROC_LAWS.get(key) || null;
}

export function evalExpr(expr, env) {
  const s = String(expr).replace(/\s+/g, '');
  let i = 0;

  const peek = () => s[i];
  // 吃一个记号。支持多字符（>=、<=、==、!=）—— 原来只比单字符，
  //   于是 s[i] === '!=' 永远为假，a!=0 在 != 处卡住报「表达式没读完」。
  const eat = (ch) => {
    if (s.startsWith(ch, i)) { i += ch.length; return true; }
    return false;
  };

  function parseAdd() {
    let v = parseTerm();
    for (;;) {
      if (eat('+')) v += parseTerm();
      else if (eat('-')) v -= parseTerm();
      else return v;
    }
  }
  // 比较运算符只给 assume 用（「这个前提成不成立」），但放在求值器里比单开一套
  //   解析器省事，也保证 assume 里的表达式和公式里的表达式是同一套语法。
  // 返回 1/0 而不是布尔，这样 assume 可以写成一个「值」被统一处理。
  //   注意 >= 必须先于 > 判断：eat 是逐字符吃，先吃 '>' 会把 '=' 留在流里报错。
  function parseCompare() {
    let v = parseAdd();
    for (;;) {
      if (eat('>=')) v = v >= parseAdd() ? 1 : 0;
      else if (eat('<=')) v = v <= parseAdd() ? 1 : 0;
      else if (eat('==')) { const r = parseAdd(); v = Math.abs(v - r) < 1e-9 ? 1 : 0; }
      else if (eat('!=')) { const r = parseAdd(); v = Math.abs(v - r) < 1e-9 ? 0 : 1; }
      else if (eat('>')) v = v > parseAdd() ? 1 : 0;
      else if (eat('<')) v = v < parseAdd() ? 1 : 0;
      else return v;
    }
  }
  function parseTerm() {
    let v = parseUnary();
    for (;;) {
      if (eat('*')) v *= parseUnary();
      else if (eat('/')) {
        const d = parseUnary();
        // 除零必须报错，不能返回 Infinity。Infinity 会一路传到结果里，
        //   看起来「算出来了」，其实是个错值 —— R-P14：算不出来就说停在哪。
        //   实测踩过：弹性碰撞反解碰前速度，m1=m2 时分母为 0，静默返回 NaN。
        if (d === 0) throw new Error(`除以 0（表达式：${s}）—— 分母为 0 说明这个量本来不该是 0，或者前面某一步符号用错了`);
        v /= d;
      }
      else return v;
    }
  }
  // 幂的优先级高于一元负号：-2^2 是 -(2^2) = -4，不是 (-2)^2 = 4。
  //   所以负号在 parseUnary 里处理，parseFactor 只管「原子 ^ 指数」。
  //   第一版把负号放在 parseFactor 里面当底数，于是 -2^2 算出 4 ——
  //   这个错在距离公式里不会暴露（分子有绝对值），但一旦有人写 -x^2 就错得无声无息。
  // 右结合：a^b^c = a^(b^c)，指数递归调 parseUnary 顺便支持 2^-3。
  function parseUnary() {
    if (eat('-')) return -parseUnary();
    if (eat('+')) return parseUnary();
    return parseFactor();
  }
  function parseFactor() {
    const base = parseAtom();
    if (eat('^')) return Math.pow(base, parseUnary());
    return base;
  }
  function parseAtom() {
    if (eat('(')) { const v = parseCompare(); if (!eat(')')) throw new Error('缺右括号: ' + s); return v; }
    const num = s.slice(i).match(/^\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
    if (num) { i += num[0].length; return Number(num[0]); }
    const id = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (id) {
      i += id[0].length;
      const name = id[0];
      if (eat('(')) {
        const args = [];
        if (!eat(')')) {
          do { args.push(parseCompare()); } while (eat(','));
          if (!eat(')')) throw new Error('缺右括号: ' + s);
        }
        return callFn(name, args, s);
      }
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;
      if (!(name in env)) throw new Error(`表达式里的符号 ${name} 没有绑定值（表达式：${s}）`);
      return env[name];
    }
    throw new Error('看不懂的表达式片段: ' + s.slice(i) + '（完整：' + s + '）');
  }

  const v = parseCompare();
  if (i < s.length) throw new Error('表达式没读完: ' + s.slice(i) + '（完整：' + s + '）');
  // 最后一道闸：溢出成 Infinity 或算出 NaN 都不许当结果交出去。
  //   宁可报错，也不让「看起来有值」的错值流到下游。
  if (!Number.isFinite(v)) throw new Error(`算出来不是有限数（${v}）（表达式：${s}）—— 多半是中间某个量取了不该取的值`);
  return v;
}

/* ══════════ 精确求值 ══════════
 *
 * 为什么要有第二个求值器：evalExpr 是纯 JS 浮点。1/3 + 1/3 + 1/3 算出来
 * 是 0.9999…，而推理层靠字符串精确匹配 —— 差最后一位就是「推不出」。
 * 度量层早就在根式域上算了（measure.js），但那条路是手写公式，不是表达式；
 * 法则里的 calc 还是走浮点。这一版把「表达式」和「精确」接起来。
 *
 * 支持：整数、分数（3/4 这种字面量）、根式（sqrt(2)、sqrt(3)/2）、
 *       + - * /、整数次幂、sqrt()、abs()、括号。
 * 不支持：比较运算、pi、e、非整数次幂 —— 这些在根式域里不闭合，
 *       遇到就抛错，不悄悄降级成浮点。降级一次，整条链的结果就是错的，
 *       而且不报错。
 *
 * 和 evalExpr 的关系：同一套语法骨架，只换操作数的域。所以法则里写
 *   "(b + c - a) / (2 * sqrt(b) * sqrt(c))"
 * 两种求值器都能跑，一个出浮点，一个出 sqrt(2)/2。
 */

const ONE = () => R([{ coef: 1, k: 1 }]);

/** 值 → 根式对象。数字、分数串、根式串都收；收不了就抛，不猜。 */
/** 有限小数转根式对象：9.8 → 49/5、-13.6 → -68/5。转不了返回 null。
 *
 *  ── 为什么必须收 ──
 *  物理常数全是小数（g = 9.8、氢原子能级 -13.6、0.25）。env 里的值走 asR 进来，
 *  只认整数就等于把所有带小数的物理量一律判成「表示不了」，
 *  单摆 2π√(L/g) 这种最常规的式子直接崩在半路。
 *  有限小数本来就有理数，转成分数一步浮点都不经过，精确性没丢。
 *
 *  ── 为什么卡 12 位 ──
 *  0.1 + 0.2 = 0.30000000000000004，真把它转成 30000000000000004/10^17 是精确的，
 *  但那说明上游漏了浮点误差，不是我们要的东西。与其安静地存一个丑分数，不如报出来。
 *  超过 12 位就抛，让调用方去看上游为什么算出这种值。 */
function decToR(v, whole) {
  const str = String(v);
  const m = str.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) return null;                       // 科学计数法 1e-7 之类，交给上层报错
  const [, sg, ip, fp] = m;
  if (fp && fp.length > 12) {
    throw new Error(`小数 ${v} 有 ${fp.length} 位小数（${whole}）—— 超过 12 位转成分数就没意义了，多半是上游漏了浮点误差`);
  }
  const scale = fp ? Math.pow(10, fp.length) : 1;
  const num = Number(ip + (fp || '')) * (sg === '-' ? -1 : 1);
  return R([{ coef: num, k: 1 }], scale);
}

function asR(v, whole) {
  if (v && typeof v === 'object' && Array.isArray(v.terms)) return v;
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`值 ${v} 不是有限数（${whole}）`);
    const r = decToR(v, whole);
    if (r) return r;
    throw new Error(`小数 ${v} 在根式域里表示不了 —— 传分数（"3/4"）或根式（"sqrt(2)"）（${whole}）`);
  }
  const p = parseRat(String(v));
  if (p) return p;   // parseRat 现在直接给根式对象（2026-11-16 类型统一）
  const q = parseR(String(v));
  if (q) return q;
  // "9.8" 这种小数串 parseRat 和 parseR 都不认，最后再试一次小数
  const d = decToR(v, whole);
  if (d) return d;
  throw new Error(`值「${v}」在根式域里表示不了（${whole}）`);
}

/** 根式对象开方。只有「单项且不带根号」时能开成根式，其余返回 null。
 *
 *  ── 返回 null 是什么意思 ──
 *  「根式域里开不出来」，**不是**「算不出来」。
 *  √(2+√3) 是精确的，它的精确形式就是 √(2+√3) 本身 ——
 *  返回 null 让调用方保留这个形式，比抛错更接近真相。
 *  主人 11-25 纠正过一次：解题不需要算尽，只要表示精确。
 *  所以这里原来的四个 throw 全改成 return null，一个信息都不丢。 */
function sqrtRObj(A, whole) {
  if (!A || A.terms.length !== 1) return null;
  const t = A.terms[0];
  if (t.coef < 0) {
    /* 报疑，不判错（R-C28：报疑 > 否决 > 判错）。
     *
     * 原来的话是「说明前面某一步符号错了」—— 那是判错，而且经常判错得离谱：
     *   √(−4) 不是错误，是 2i。高中必修第二册第七章整整一章讲这个，
     *   复数的四则运算、模、共轭都要掌握。把「算出复数」一口咬定成「符号搞反了」，
     *   等于把学生正确的答案判成错的。
     *
     * 三种情况都得留给调用方分：
     *   ① 真的符号反了 —— 距离、长度、时间这类量不该是负的；
     *   ② 判别式 b²−4ac < 0 —— 方程确实没有实根，不是算错；
     *   ③ 本来就该是复数解 —— 要转复数域，不是退回检查。
     * 这里只知道「实数域里开不出来」，不知道是哪一种，所以只说这一句。 */
    /* 负数：实数域开不出，但答案不丢 —— 返回 null 让调用方保留 √(−4) 这个形式。
     *   要真正的 2i 走 complex.js 的 cSqrtNegative / solveQuadratic，
     *   那两个是复数域的事，不在这里硬转（evalExprExact 的返回类型只有 R 和惰性节点）。 */
    return null;
  }
  if (t.k !== 1) return null;   // √√2 不是根式，但它是精确形式
  // √π 是超越数，不在根式域里。这一条不写的话 sqrt(pi) 会掉进
  //   rat(t.coef, A.den) 把 p 丢掉，静默返回 1 —— 差得离谱还不报错。
  if (t.p) return null;   // √π 是超越数，但 √π 本身就是精确形式
  return sqrtRat(rat(t.coef, A.den));
}

/** 一个根式对象的 π 指数是否一致。一致返回那个指数，混杂返回 null。
 *  和 school_trig 里 rDiv 的 commonP 是同一个判断 —— 三角函数要问的是
 *  「这个角是几个 π」，混杂的角（2+3π）提不出单一的 π 倍数。 */
function piExpOf(A) {
  const ps = new Set(A.terms.filter(t => t.coef).map(t => t.p || 0));
  if (ps.size === 0) return 0;
  return ps.size === 1 ? [...ps][0] : null;
}

/** 剥掉 π 指数，只留纯根式部分。π/6 → 1/6，2π/3 → 2/3。 */
function stripPi(A) {
  return { terms: A.terms.map(t => ({ coef: t.coef, k: t.k, p: 0 })), den: A.den };
}

/** 弧度 → 整度数。只有「π 的有理倍数」转得成：
 *  π/6 是 30°、2π/3 是 120°。sin(1) 那种不是 π 的倍数，转不出整度数 ——
 *  这条线不是画窄了，是数学本身就这么窄：sin(1) 没有初等精确形式。 */
function radToDegExact(A) {
  const p = piExpOf(A);
  if (p !== 1) return null;                    // 不是 π 的倍数，转不出整度数
  const deg = rToNum(stripPi(A)) * 180;
  const r = Math.round(deg);
  if (Math.abs(deg - r) > 1e-9) return null;   // 是 π 的倍数但不是整度数（π/7 这类）
  return r;
}

/** 精确三角函数。弧度进、根式出：sin(π/6) → 1/2、cos(π/4) → √2/2、tan(π/3) → √3。
 *
 *  为什么值得接：三角板块 31 条义原的公式全含 sin/cos（面积 ½ab·sinC、
 *  正弦定理 a·sinB/sinA、半角 √((1-cosα)/2)）。不认三角函数，这些公式
 *  就只能留在 form 字段当文本，机器算不了 —— 精确域接不接得上三角，
 *  决定了三角这一整块能不能进计算链路。
 *
 *  走 school_trig 的 trigExact：那张表只列 0/30/45/60/90 五个基准角，
 *  其余象限靠符号推。表越小越不容易写错。 */
function trigRObj(fn, A, whole) {
  const deg = radToDegExact(A);
  if (deg === null) return null;   // 角不是 π 的倍数 —— sin(1) 保留成 sin(1)，它就是精确形式
  const s = trigExact(fn, deg);
  if (s === null) return null;     // 是整度数但不是特殊角 —— sin(37°) 保留成 sin(37°)
  if (s === '不存在') {
    throw new Error(`${fn}(${deg}°) 不存在（${whole}）—— tan 在 90°、270° 没有定义`);
  }
  const v = parseRat(s) || parseR(s);
  if (!v) throw new Error(`特殊角表给出「${s}」但解析不回来（${fn}(${deg}°)，${whole}）`);
  return v;
}

/** 反正弦的特殊值表。值是弧度，而且刻意写成 π 的分数 ——
 *  这样 asin(1/2)*180/pi 这种写法能整体约掉 π 直接得 30，中途一步小数都不经过。
 *  表外的一律报错：asin(0.3) 是 17.4576°，本来就没有初等精确形式。 */
const ASIN_TABLE = [
  [0, R([{ coef: 0, k: 1 }])],
  [0.5, R([{ coef: 1, k: 1, p: 1 }], 6)],
  [Math.SQRT1_2, R([{ coef: 1, k: 1, p: 1 }], 4)],
  [Math.sqrt(3) / 2, R([{ coef: 1, k: 1, p: 1 }], 3)],
  [1, R([{ coef: 1, k: 1, p: 1 }], 2)],
];

function asinRObj(A, whole) {
  const x = rToNum(A);
  for (const [v, r] of ASIN_TABLE) {
    if (Math.abs(x - v) < 1e-12) return r;
    if (Math.abs(x + v) < 1e-12) return rNeg(r);
  }
  return null;   // asin(0.3) 保留成 asin(0.3) —— 它没有初等精确值，但它本身就是精确形式
}

/** 反余弦用 acos(x) = π/2 − asin(x) 推，不再列一张表 —— 两张表会不一致，
 *  而这两条恒等式是死的，让一条去推另一条，错不了。 */
function acosRObj(A, whole) {
  const a = asinRObj(A, whole);
  if (a === null) return null;
  return rSub(R([{ coef: 1, k: 1, p: 1 }], 2), a);
}

/** 反正切的特殊值表。
 *
 *  ── 为什么单独列，不跟 asin 共用一张 ──
 *   asin 和 atan 的特殊值不是同一批角：asin 有 1/2、√2/2、√3/2、1，atan 有 √3/3、1、√3。
 *   共用的部分只有 0 和 1 —— 合表省不了几行，反而要看半天才知道哪个是哪个。
 *
 *  ── 补这张表的由来 ──
 *   11-25 做三角方程通解时发现：atan(1) 算出来是 atan(1)，不是 pi/4。
 *   原因在 callFnExact 的 case 列表里 —— atan 跟 ln/exp 一起归进了「保留形式」，
 *   一次表都没查过。ln(2) 确实没有初等精确值，保留是对的；但 atan(1) = π/4 是有的。
 *   这不是「算不出」，是「没去查」。
 *
 *   atan 是奇函数，负值取负 —— 跟 asin 一样靠表里的 ± 判断兜住。
 *   表外保留成 atan(2)：atan(2) 没有初等精确值，但它本身就是精确形式。 */
const ATAN_TABLE = [
  [0, R([{ coef: 0, k: 1 }])],
  [Math.sqrt(3) / 3, R([{ coef: 1, k: 1, p: 1 }], 6)],
  [1, R([{ coef: 1, k: 1, p: 1 }], 4)],
  [Math.sqrt(3), R([{ coef: 1, k: 1, p: 1 }], 3)],
];

function atanRObj(A) {
  const x = rToNum(A);
  for (const [v, r] of ATAN_TABLE) {
    if (Math.abs(x - v) < 1e-12) return r;
    if (Math.abs(x + v) < 1e-12) return rNeg(r);
  }
  return null;   // atan(2) 保留成 atan(2) —— 没有初等精确值，但它本身就是精确形式
}

function callFnExact(name, args, whole) {
  const need = (n) => {
    if (args.length !== n) throw new Error(`${name}() 要 ${n} 个参数，给了 ${args.length} 个（${whole}）`);
  };
  /* 参数里有惰性节点，整个调用就保留。
   *   abs(sin(37°)) 没法算，但 abs(sin(37°)) 本身就是精确形式 —— 留着。
   *   放在 switch 前面统一拦，省得每个 case 各写一遍。 */
  /* 参数里有惰性节点或复数，整个调用就保留。
   *   abs(sin(37°)) 没法算，但 abs(sin(37°)) 本身就是精确形式 —— 留着。
   *   sqrt(2i) 同理。放在 switch 前面统一拦，省得每个 case 各写一遍。
   *   判据写成 !isR 而不是 isInert：下面所有 case 都只吃根式对象，
   *   复数进去会被当成 R 硬算，那才是真出错。 */
  if (args.some((v) => !isR(v))) return vCall(name, args);
  switch (name) {
    case 'abs': need(1); return rToNum(args[0]) < 0 ? rNeg(args[0]) : args[0];
    /* sqrt 返回 null = 根式域开不出来。这时候分三种：
     *   负数         → 复数域给 2i（√(−4) = 2i，这是答案不是错）
     *   开得出根式   → 已经算出来了
     *   其余（√(2+√3)、√π） → 保留成 sqrt(...)，它本身就是精确形式 */
    case 'sqrt': {
      need(1);
      const r = sqrtRObj(args[0], whole);
      if (r !== null) return r;
      const z = cSqrtNegative(args[0]);
      if (z) return z;
      return vCall('sqrt', args);
    }
    case 'rad': need(1);
      // 度 → 弧度，精确：30° = π/6。乘 π/180，全程根式。
      return rMul(args[0], R([{ coef: 1, k: 1, p: 1 }], 180));
    case 'deg': {
      need(1);
      // 弧度 → 度，要除以 π。只有角本身带 π 才闭合（π/6 → 30°）；
      //   纯数字弧度 1.5 除以 π 得到 1/π，不在域里 —— 老实报错，不偷偷给 85.94。
      const p = piExpOf(args[0]);
      // 不是 π 的倍数，度数就是 180/π 倍，除不尽 —— 保留 deg(1.5) 这个形式，不偷偷给 85.94
      if (p !== 1) return vCall('deg', args);
      return rMul(stripPi(args[0]), R([{ coef: 180, k: 1 }]));
    }
    /* 三角和反三角：特殊角/特殊值给根式，其余保留 ——
     *   sin(37°) 没有初等精确形式，但 sin(37°) 本身就是精确的，
     *   转成 0.6018 才是不精确。tan(90°) 除外，那个是真不存在。 */
    case 'sin': case 'cos': case 'tan': {
      need(1); const r = trigRObj(name, args[0], whole);
      return r === null ? vCall(name, args) : r;
    }
    case 'asin': { need(1); const r = asinRObj(args[0], whole); return r === null ? vCall('asin', args) : r; }
    case 'acos': { need(1); const r = acosRObj(args[0], whole); return r === null ? vCall('acos', args) : r; }
    // ── 阶乘 / 组合 / 排列 ──
    //  这三个全是整数运算，精确域里天然闭合 —— 结果本身就是整数，
    //  不存在「精确值退化成小数」的风险。fact(5)=120、C(5,2)=10、P(5,2)=20，
    //  卷面要的就是这个整数，不是 119.99999999999999。
    //  C 用连乘连除而不是 fact/fact/fact：阶乘相除会溢出到 Inf/Inf = NaN，
    //    200 选 3 明明是个小数字却算不出来。
    case 'fact': {
      need(1);
      const x = rToNum(args[0]);
      const n = Math.round(x);
      if (n < 0 || Math.abs(x - n) > 1e-9) throw new Error(`fact() 只收非负整数，给了 ${rStr(args[0])}（${whole}）`);
      if (n > 170) throw new Error(`fact(${n}) 超出范围（170! 已是上限）（${whole}）`);
      let r = 1;
      for (let j = 2; j <= n; j++) r *= j;
      return R([{ coef: r, k: 1 }]);
    }
    case 'C': {
      need(2);
      const xn = rToNum(args[0]), xk = rToNum(args[1]);
      const n = Math.round(xn), k = Math.round(xk);
      if (n < 0 || k < 0 || k > n || Math.abs(xn - n) > 1e-9 || Math.abs(xk - k) > 1e-9) {
        throw new Error(`C(n,k) 要求 0≤k≤n 且都是整数，给了 (${rStr(args[0])}, ${rStr(args[1])})（${whole}）`);
      }
      let r = 1;
      for (let j = 0; j < k; j++) r = r * (n - j) / (j + 1);
      return R([{ coef: Math.round(r), k: 1 }]);
    }
    case 'P': {
      need(2);
      const xn = rToNum(args[0]), xk = rToNum(args[1]);
      const n = Math.round(xn), k = Math.round(xk);
      if (n < 0 || k < 0 || k > n || Math.abs(xn - n) > 1e-9 || Math.abs(xk - k) > 1e-9) {
        throw new Error(`P(n,k) 要求 0≤k≤n 且都是整数，给了 (${rStr(args[0])}, ${rStr(args[1])})（${whole}）`);
      }
      let r = 1;
      for (let j = 0; j < k; j++) r *= (n - j);
      return R([{ coef: r, k: 1 }]);
    }
    case 'min': {
      // 比较大小只看数值，返回值还是原来的根式对象 —— 比较不损失精确性。
      //   max(-1,min(1,x)) 这种夹逼写法在 coord_ang 里就有，不认就整条算不出。
      if (!args.length) throw new Error(`min() 至少要一个参数（${whole}）`);
      return args.reduce((a, b) => (rToNum(b) < rToNum(a) ? b : a));
    }
    case 'max': {
      if (!args.length) throw new Error(`max() 至少要一个参数（${whole}）`);
      return args.reduce((a, b) => (rToNum(b) > rToNum(a) ? b : a));
    }
    /* ── 认识的函数但根式域算不出 → 保留形式 ──
     *
     * ln(2)、log2(3)、atan(1/2)、exp(1) 这些都没有初等精确值，
     *   但 ln(2) 本身就是精确的 —— 保留它，别转成 0.6931。
     *   主人 11-25：「解题都不需要算尽的而是取表示精确」。
     *
     * ── 为什么不干脆「全都不认识的都保留」 ──
     *   那样 sin 拼成 sinn 也会被静默保留成 sinn(37°)，错到看不出来。
     *   所以留一张白名单：名字在表里才保留，不在表里还是抛错（多半是拼错或义原写坏）。
     *   白名单直接抄浮点求值器 callFn 的 case 列表 —— 两边认同一批函数名，
     *   不会出现「浮点能算、精确域说不认识」的错位。 */
    case 'ln': case 'log': case 'lg': case 'exp':
      return vCall(name, args);
    /* atan 要查表 —— 它跟 ln/exp 不是一类。
     *   atan(1) = π/4、atan(√3) = π/3 都是有的，一律保留符号等于把它们当成了算不出的。
     *   atan2 仍然保留：四象限版的特殊值组合太多（(√3,1)、(1,√3)…各不同），
     *   而且高中不考 atan2 的精确值，只用来判象限。 */
    case 'atan': {
      need(1);
      const r = atanRObj(args[0]);
      return r === null ? vCall(name, args) : r;
    }
    case 'atan2':
      return vCall(name, args);

    default:
      throw new Error(`根式域里没有函数 ${name}()（${whole}）—— 只支持 abs、sqrt、min、max、rad、deg、sin、cos、tan、asin、acos、fact、C、P、ln、log、lg、exp、atan、atan2`);
  }
}

/**
 * 精确求值。返回精确值，不是数字 —— 两种形态：
 *
 *   R      根式对象（有理数 / 根式 / π 的幂），能算出具体形式就走到这里
 *   Inert  惰性符号节点，算不出具体形式但形式本身精确（sin(37°)、ln(2)、1/π²）
 *
 * ── 为什么返回值不再是纯 R ──
 * 原来这里「算不出就抛错」，把「我的容器装不下」当成了「数学没有精确形式」。
 *   主人 11-25 纠正：「解题都不需要算尽的而是取表示精确，小数反而是不够精确，
 *   落地的时候才算的」。
 *   所以现在的规则是：能化简就化简，化简不了保留形式，只有语法错、符号没绑定、
 *   除以 0 这三种才报错。印出来用 vStr（exact_value.js），不是 rStr。
 *
 * 用法和 evalExpr 一样：evalExprExact("(b+c-a)/(2*sqrt(b)*sqrt(c))", {a, b, c})，
 * 只是 a、b、c 可以是 "2"、"1/4"、"sqrt(2)" 这种精确串。
 */
export function evalExprExact(expr, env) {
  const s = String(expr).replace(/\s+/g, '');
  let i = 0;
  const eat = (ch) => {
    if (s.startsWith(ch, i)) { i += ch.length; return true; }
    return false;
  };

  /* ── 四则全走 v* 而不是 r* ──
   * vAdd/vMul 里「全是 R」时直接转给 rAdd/rMul，一分钱没多花；
   *   有惰性节点才构造新节点。所以下面这几行对纯 R 表达式的行为跟以前一模一样，
   *   只是不再在算不出的时候抛错。 */
  function parseAdd() {
    let v = parseTerm();
    for (;;) {
      if (eat('+')) v = vAdd(v, parseTerm());
      else if (eat('-')) v = vSub(v, parseTerm());
      else return v;
    }
  }
  function parseTerm() {
    let v = parseUnary();
    for (;;) {
      if (eat('*')) v = vMul(v, parseUnary());
      else if (eat('/')) {
        // vDiv 不闭合时保留成分式（1/π² 这种），不再抛错 ——
        //   分式本身就是精确形式，没必要算成小数，也不该判成错。
        v = vDiv(v, parseUnary());
      }
      /* 取模，和 * / 同级左结合。
       *   放在这里而不是在过程层自己拆，是因为优先级：
       *     a + b % c 该是 a + (b%c)，过程层按顶层 % 拆会算成 (a+b)%c，
       *     不报错、值错，最难查。交给递归下降解析器，优先级天然是对的。
       *   过程层只负责把 `mod` 关键字换成 `%`（见 lib/proc/interp.mjs）。 */
      else if (eat('%')) v = vMod(v, parseUnary());
      else return v;
    }
  }
  /* ── noFrac 这个参数是干什么的 ──
   *
   * 分数字面量（parseAtom 里把 1/2 当场合成一个有理数）只能出现在
   *   「一个操作数的开头」。出现在指数位置就会把式子读成另一个东西：
   *
   *     a^3/12     本意是 (a^3)/12
   *                 可 3 后面跟着 /12，被当成分数字面量 3/12 = 1/4
   *                 于是整个式子读成 a^(1/4) —— 不报错，值差得离谱
   *
   *   a^3 / 12 是真算错了：正四面体体积 √2·a³/12，a=3 该给 9√2/4，
   *     实际给 √2·3^(1/4)。这个 bug 是 11-25 量化覆盖率时才发现的，
   *     因为以前没人拿 a^3/12 这种写法测过。
   *
   *   所以指数位置传 noFrac=true，3 就只是 3，/12 留给外层 parseTerm 走 vDiv。
   *   括号里的指数不受影响：a^(3/12) 走 parseAtom 的括号分支，
   *     那里面重新调 parseAdd，noFrac 不往下传。 */
  function parseUnary(noFrac) {
    if (eat('-')) return vNeg(parseUnary(noFrac));
    if (eat('+')) return parseUnary(noFrac);
    return parseFactor(noFrac);
  }
  function parseFactor(noFrac) {
    const base = parseAtom(noFrac);
    if (!eat('^')) return base;
    // vPow：整数指数且有 R 底数就精确算，其余保留成幂节点（2^√2、sin37°^2）
    return vPow(base, parseUnary(true));
  }
  function parseAtom(noFrac) {
    // 括号里重新起算，noFrac 不往下传 —— a^(3/12) 里的 3/12 该合成分数
    if (eat('(')) { const v = parseAdd(); if (!eat(')')) throw new Error('缺右括号: ' + s); return v; }
    /* 数字字面量：整数、小数、分数字面量。
     *
     * ── 小数为什么要收 ──
     * 13.6 是有限小数，等于 136/10，在根式域里是**有理数**，能精确表示。
     *   不收小数的话，物理常数 -13.6（氢原子能级）直接崩在词法上，
     *   报「表达式没读完: .6/n^2」—— 看着像义原写错了，其实是解析器只认整数。
     *   收进来转成分数，一步浮点都不经过，精确性没丢。
     *
     * ── 这里的 / 为什么要先看一眼 ──
     * 原来写的是「吃了 / 再看后面是不是数字，不是就报错」，于是
     *   1/sqrt(2)、180/n、1/T、1/sin(rad(C)) 这些最常见的写法全崩，
     *   报「/ 后面不是数字」。
     *   问题在于把「分数字面量」和「真除法」混成一个吃法：
     *   `1/2` 该当场合成一个有理数（这样 6/3*2 = (6/3)*2 的左结合才对），
     *   但 `1/sqrt(2)` 必须留给 parseTerm 走 rDiv —— 分母有理化后是 √2/2。
     *   所以先 peek：后面确实是数字才当字面量吃掉，否则把 / 完整让给 parseTerm。
     *   全库 6 条 calc 出口卡在这一个吃法上，其中 1/√2 是高中天天写的。
     */
    const num = s.slice(i).match(/^(?:\d+\.\d+|\.\d+|\d+)/);
    if (num) {
      const lit = num[0];
      i += lit.length;
      let n, scale = 1;
      if (lit.includes('.')) {
        const [ip, fp] = lit.split('.');
        scale = Math.pow(10, fp.length);
        n = Number((ip || '0') + fp);
      } else {
        n = Number(lit);
      }
      // 指数位置不吃分数字面量：a^3/12 的 3/12 不是分数，是 (a^3)÷12
      if (s[i] === '/' && !noFrac) {
        const d = s.slice(i + 1).match(/^\d+/);
        if (d) {
          i += 1 + d[0].length;
          const den = Number(d[0]) * scale;
          if (!den) throw new Error(`分数分母不能是 0（${s}）`);
          return R([{ coef: n, k: 1 }], den);
        }
      }
      return R([{ coef: n, k: 1 }], scale);
    }
    const id = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (id) {
      i += id[0].length;
      const name = id[0];
      if (eat('(')) {
        const args = [];
        if (!eat(')')) {
          do { args.push(parseAdd()); } while (eat(','));
          if (!eat(')')) throw new Error('缺右括号: ' + s);
        }
        return callFnExact(name, args, s);
      }
      /* π 是根式域里唯一能精确表示的超越常数 —— 就因为它是个符号，不是个数。
       *   π 参与加减乘除都闭合（2π+3π=5π、πr²、2πr、π/6），只有 1/π 和 √π 出界。
       *   全库 78 处 calc 表达式写着 pi（圆柱体积 πr²h、球表面积 4πR²、单摆 2π√(L/g)），
       *   不认它就整批退回浮点，答案从 π/6 变成 0.5236。
       *   env 里显式绑了 pi 就用 env 的（调用方可能想给个近似值），没绑才走符号 π。 */
      if (name === 'pi' && !(name in env)) return R([{ coef: 1, k: 1, p: 1 }]);
      /* e 是第二个能精确表示的超越常数，但它不能像 π 那样进 R。
       *   π 只以「整数次幂」出现（2πr、πr²、π/6），e 一出现就是 e^x，
       *   x 不是整数（e^u、e^(-Ea/RT)）—— 那是「e 的某次幂」不是「若干个 e 相乘」。
       *   所以 e 是符号常量，e^u 保留成幂节点，落地时用 Math.E 求值。
       *   不认 e 的话 exponential_function 那条 calc（e^u）直接崩在「符号 e 没有绑定值」。 */
      if (name === 'e' && !(name in env)) return vConst('e');
      if (!(name in env)) throw new Error(`表达式里的符号 ${name} 没有绑定值（表达式：${s}）`);
      return asR(env[name], s);
    }
    throw new Error('看不懂的表达式片段: ' + s.slice(i) + '（完整：' + s + '）');
  }

  const v = parseAdd();
  if (i < s.length) throw new Error('表达式没读完: ' + s.slice(i) + '（完整：' + s + '）');
  return v;
}

function callFn(name, args, whole) {
  const need = (n) => {
    if (args.length !== n) throw new Error(`${name}() 要 ${n} 个参数，给了 ${args.length} 个（${whole}）`);
  };
  switch (name) {
    case 'abs': need(1); return Math.abs(args[0]);
    case 'sqrt': need(1);
      // 和 sqrtRObj 同一条：报疑不判错。负数开方可能是符号反了，
      //   也可能是判别式小于 0 没有实根，还可能是复数解 —— 这里分不出来。
      if (args[0] < 0) throw new Error(`sqrt() 的参数是负数 ${args[0]}（${whole}）—— 实数范围内没有实值。` +
        `可能是前面某一步符号反了，也可能是复数解（√(−4) = 2i）或判别式小于 0 没有实根。先分清是哪种`);
      return Math.sqrt(args[0]);
    case 'min': return Math.min(...args);
    case 'max': return Math.max(...args);
    // 三角函数：参数是弧度。只加在浮点求值器里 —— 根式域里 sin 不闭合，
    //   硬加会把 sqrt(2)/2 变成 0.7071，精确形式就丢了。
    case 'sin': need(1); return Math.sin(args[0]);
    case 'cos': need(1); return Math.cos(args[0]);
    case 'tan': need(1); return Math.tan(args[0]);
    case 'asin': need(1); return Math.asin(args[0]);
    case 'acos': need(1); return Math.acos(args[0]);
    case 'atan': need(1); return Math.atan(args[0]);
    // atan2(y, x) 而不是 atan(y/x)：atan 丢象限，辅助角算出来的 φ 会错一半。
    case 'atan2': need(2); return Math.atan2(args[0], args[1]);
    // 解三角形给的角是度数，公式里要弧度 —— 换算本身也是公式的一部分，写进 calc 里。
    case 'deg': need(1); return args[0] * 180 / Math.PI;
    case 'rad': need(1); return args[0] * Math.PI / 180;
    // ── 对数 ──
    //   log(x) 常用对数，log(b, x) 以 b 为底。两参时底数在前，
    //   跟题面 log2(8) 的读法一致；反过来写就得多解释一遍，容易错。
    //   定义域直接在求值器里挡：负数取对数得到 NaN，NaN 会一路静默传下去，
    //   最后印出一个 "NaN" 比报错更难查。
    case 'lg': need(1);
      if (!(args[0] > 0)) throw new Error(`lg() 的真数必须为正，给了 ${args[0]}（${whole}）`);
      return Math.log10(args[0]);
    case 'ln': need(1);
      if (!(args[0] > 0)) throw new Error(`ln() 的真数必须为正，给了 ${args[0]}（${whole}）`);
      return Math.log(args[0]);
    case 'log': {
      if (args.length === 1) {
        if (!(args[0] > 0)) throw new Error(`log() 的真数必须为正，给了 ${args[0]}（${whole}）`);
        return Math.log10(args[0]);
      }
      if (args.length !== 2) throw new Error(`log() 要 1 个或 2 个参数，给了 ${args.length} 个（${whole}）`);
      const [b, x] = args;
      if (!(b > 0) || Math.abs(b - 1) < 1e-12) {
        throw new Error(`log() 的底数必须为正且不等于 1，给了 ${b}（${whole}）`);
      }
      if (!(x > 0)) throw new Error(`log() 的真数必须为正，给了 ${x}（${whole}）`);
      return Math.log(x) / Math.log(b);
    }
    // ── 阶乘 / 组合 / 排列 ──
    //   只收非负整数。170! 已经是 double 的上限，再大返回 Infinity ——
    //   与其印一个 Inf 出去，不如直接报错，让调用方知道这个数表达不了。
    //   C 用连乘连除而不是 fact/fact/fact：阶乘相除会溢出到 Inf/Inf = NaN，
    //   200 选 3 明明是个小数字却算不出来。
    case 'fact': {
      need(1);
      const n = Math.round(args[0]);
      if (n < 0 || Math.abs(args[0] - n) > 1e-9) {
        throw new Error(`fact() 只收非负整数，给了 ${args[0]}（${whole}）`);
      }
      if (n > 170) throw new Error(`fact(${n}) 超出 double 范围（170! 已是上限）`);
      let r = 1;
      for (let k = 2; k <= n; k++) r *= k;
      return r;
    }
    case 'C': {
      need(2);
      const n = Math.round(args[0]), k = Math.round(args[1]);
      if (n < 0 || k < 0 || k > n || Math.abs(args[0] - n) > 1e-9 || Math.abs(args[1] - k) > 1e-9) {
        throw new Error(`C(n,k) 要求 0≤k≤n 且都是整数，给了 (${args[0]}, ${args[1]})（${whole}）`);
      }
      let r = 1;
      for (let j = 0; j < k; j++) r = r * (n - j) / (j + 1);
      return Math.round(r);
    }
    case 'P': {
      need(2);
      const n = Math.round(args[0]), k = Math.round(args[1]);
      if (n < 0 || k < 0 || k > n || Math.abs(args[0] - n) > 1e-9 || Math.abs(args[1] - k) > 1e-9) {
        throw new Error(`P(n,k) 要求 0≤k≤n 且都是整数，给了 (${args[0]}, ${args[1]})（${whole}）`);
      }
      let r = 1;
      for (let j = 0; j < k; j++) r *= (n - j);
      return r;
    }
    default: throw new Error(`表达式里用了没定义的函数 ${name}()（${whole}）`);
  }
}

/* ══════════ 多项式求值 ══════════
 *
 * 第三个求值器。前两个（evalExpr / evalExprExact）都是「代入数值得一个数」，
 *   这个不一样：它**保留符号**，算完返回一个多项式。
 *
 * 为什么必须有它 —— 这是「义原计算」和「代码计算」的分界：
 *
 *   义原的 calc 是唯一的计算定义。正向代入数值就是 evalExpr；
 *   反向把结论当已知、反求某个坐标时，未知量必须保持符号，
 *   整个表达式算下来是一个多项式，再解方程。
 *
 *   少了这一步，正向和反向就得各写一遍代码 —— 同一个公式两处实现，
 *   改一处漏一处，而且没人能保证两边算的是同一个东西。
 *   二面角就是这么坏掉的：义原里 calc 是 null，正向在 measurePoints 里算，
 *   反向在 condPolyOf 里手工展开点积，两套代码谁也不认谁。
 *
 * 操作数：{ '': 数, 'a': 数, 'a^2': 数, 'a*b': 数 } —— poly.js 的多项式。
 *   常数是 {'': 数}，参数 a 是 {'a': 数}。
 *
 * 支持：+ - * ^（非负整数次幂）、括号、符号
 *
 * **不支持的一律抛错，不降级：**
 *   sqrt()  —— 多项式的开方不是多项式。要解带根号的方程，先平方化掉
 *              （cos² = c² 这种），写成平方形式再算。悄悄退回浮点是最坏的做法：
 *              结果是错的，但看着像个数。
 *   /       —— 除数必须是常数。除以含参数的式子，方程从多项式变成分式，
 *              通分之后次数翻倍，不该在这一层管。
 *   三角/deg/rad —— 在多项式域里不闭合。
 */

/* ── 两套精确数系统的桥 ──
 *
 * field.js：{ a: F, b: F, n }，表示 a + b√n，a、b 是分数对（分子/分母）。
 *   measure 层用它，因为坐标常是 1/2 这种分数。
 *
 * school_trig.js 的 R：{ terms: [{coef, k}], den }，表示 Σ coef·√k / den，
 *   coef 是整数。evalExprExact 用它。
 *
 * 同一件事，两种表示。互转不丢精度 —— 通分到 den 就行：
 *   a + b√n = (p·s + r·q·√n) / (q·s)   （a = p/q，b = r/s）
 *
 * 为什么需要这个：几何测量算出来的是 field 对象，义原的 calc 由
 *   evalExprExact 求值、要 R 对象。没有这座桥，「义原在算」就接不上生产链路。
 */
export function fieldToR(x) {
  // solid_exact 的整数坐标走原生 number（快，精确），带根号的才走 a+b√n。
  //   两条都得接住 —— 否则正方体（全整数）第一个坐标就转不出来。
  if (typeof x === 'number') {
    if (!Number.isInteger(x)) return null;   // 小数进不来，精确域不收近似值
    return R([{ coef: x, k: 1 }], 1);
  }
  if (!x || typeof x !== 'object' || typeof x.n !== 'number') return null;
  const { a, b, n } = x;
  const q = a.d, s = b.d;
  const den = q * s;
  const terms = [{ coef: a.n * s, k: 1 }];
  if (b.n !== 0) terms.push({ coef: b.n * q, k: n });
  return R(terms, den);
}

const isFieldNum = (v) =>
  v && typeof v === 'object' && typeof v.n === 'number' && v.a && v.b;

/** 值 → 多项式。数域对象包成常数项，多项式原样返回。 */
function asPoly(v, whole) {
  if (isFieldNum(v)) return POLY.polyConst(v);
  if (v && typeof v === 'object') {
    // 一次式 {coefs, c} 必须先转多项式。
    //   两种结构混用**不会报类型错** —— polyMulPoly 会把 coefs 当成一个单项式去乘，
    //   算出来是个看着像数的垃圾。这个坑在 _t_poly 里踩过一次了，这里堵在入口。
    if ('coefs' in v && 'c' in v) return POLY.linToPoly(v);
    return v;
  }
  if (typeof v === 'number') {
    throw new Error(`多项式求值器收到裸数字 ${v}（${whole}）—— 传精确数（field 对象）或多项式`);
  }
  throw new Error(`多项式求值器收到「${v}」（${whole}）`);
}

/** 是否常数多项式（只有 '' 项）。 */
const isConstPoly = (p) => Object.keys(p).every((k) => k === '');

/** 取常数多项式的值。 */
const constOf = (p) => p[''] || POLY.ZERO_FIELD();

/** p 的 n 次幂，n 是非负整数。 */
function powPoly(p, n) {
  let r = POLY.polyConst(FONE);
  for (let k = 0; k < n; k++) r = POLY.polyMulPoly(r, p);
  return r;
}

export function evalExprPoly(expr, env) {
  const s = String(expr).replace(/\s+/g, '');
  const whole = s;
  let i = 0;

  const eat = (ch) => {
    if (s.startsWith(ch, i)) { i += ch.length; return true; }
    return false;
  };

  function parseAdd() {
    let v = parseTerm();
    for (;;) {
      if (eat('+')) v = POLY.polyAdd(v, parseTerm(), 1);
      else if (eat('-')) v = POLY.polyAdd(v, parseTerm(), -1);
      else return v;
    }
  }
  function parseTerm() {
    let v = parseUnary();
    for (;;) {
      if (eat('*')) v = POLY.polyMulPoly(v, parseUnary());
      else if (eat('/')) {
        const q = parseUnary();
        if (!isConstPoly(q)) {
          throw new Error(`多项式求值器不支持除以含参数的式子（${whole}）—— `
            + '分式方程要先通分，次数会翻倍，不在这一层处理');
        }
        v = POLY.polyScale(v, POLY.ONE_OVER(constOf(q)));
      } else return v;
    }
  }
  function parseUnary() {
    if (eat('-')) return POLY.polyScale(parseUnary(), POLY.NEG_ONE());
    if (eat('+')) return parseUnary();
    return parseFactor();
  }
  function parseFactor() {
    const base = parseAtom();
    if (eat('^')) {
      const e = parseUnary();
      if (!isConstPoly(e)) throw new Error(`多项式的指数不能含参数（${whole}）`);
      const n = POLY.constToInt(constOf(e));
      if (n == null || n < 0) {
        throw new Error(`多项式的指数必须是自然数，收到 ${POLY.polyStr(e)}（${whole}）`);
      }
      return powPoly(base, n);
    }
    return base;
  }
  function parseAtom() {
    if (eat('(')) {
      const v = parseAdd();
      if (!eat(')')) throw new Error('缺右括号: ' + s);
      return v;
    }
    const num = s.slice(i).match(/^\d+(?:\.\d+)?/);
    if (num) {
      i += num[0].length;
      // 字面量必须是整数 —— 小数在精确域里表示不了（0.5 要写成 1/2）。
      if (num[0].includes('.')) {
        throw new Error(`多项式求值器不接受小数字面量 ${num[0]}（${whole}）—— 写成分数`);
      }
      return POLY.polyConst(POLY.intToField(Number(num[0])));
    }
    const id = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (id) {
      i += id[0].length;
      const name = id[0];
      if (eat('(')) {
        throw new Error(`多项式求值器里不能调用函数 ${name}()（${whole}）—— `
          + (name === 'sqrt'
            ? '多项式的开方不是多项式。要解带根号的方程，先平方化掉（cos² = c²），写成平方形式'
            : '三角、开方这类在多项式域里不闭合')
          );
      }
      if (!(name in env)) {
        throw new Error(`表达式里的符号 ${name} 没有绑定值（表达式：${s}）`);
      }
      return asPoly(env[name], s);
    }
    throw new Error('看不懂的表达式片段: ' + s.slice(i) + '（完整：' + s + '）');
  }

  const v = parseAdd();
  if (i < s.length) throw new Error('表达式没读完: ' + s.slice(i) + '（完整：' + s + '）');
  return v;
}

/** 按 symbols 声明把实参摊平成 calc 需要的符号表。
 *
 *  symbols: { A: 'line.A', x0: 'point.x' }
 *  bind:    { line: {A:3,B:4,C:-5}, point: {x:1,y:2} }
 *  →        { A:3, B:4, C:-5, x0:1, y0:2 }
 */
export function bindSymbols(symbols, bind) {
  const env = {};
  const entries = Object.entries(symbols || {});
  const bKeys = Object.keys(bind || {});
  // 单符号 + 单绑定 → 名字无关，直接绑。
  //   「正方体的体积」要的是「那个长度」，不是「那个叫 a 的变量」。
  //   调用方传 {a:3}、{s:3}、{棱长:3} 说的是同一件事，不该因为命名不同就绑不上。
  //   多符号时名字仍然必要：{a,b,c} 谁是长谁是宽，只能靠名字对齐。
  if (entries.length === 1 && bKeys.length === 1) {
    env[entries[0][0]] = bind[bKeys[0]];
    return env;
  }
  for (const [name, path] of entries) {
    let v = bind;
    for (const seg of String(path).split('.')) {
      if (v == null || !(seg in v)) {
        throw new Error(`绑定 ${name} 失败：找不到 ${path}（在 ${JSON.stringify(Object.keys(bind || {}))} 里断在 "${seg}"）`);
      }
      v = v[seg];
    }
    env[name] = v;
  }
  return env;
}

/**
 * 执行一条义原法则的 calc。
 *
 * 查不到 calc 就明确报错，不兜底 —— 兜底的代价是让「义原没接上算法」和
 * 「接上了但算错」变成同一件事，那种错最难查。
 */
/**
 * 执行法则的 calc。
 *
 * calc 有三种形态，因为「一条法则给出一个量」不是普遍情况：
 *
 *   "…"                      一个表达式，返回一个数
 *   {expr, from}             一个表达式，但声明它对应 derive 的第 from 步
 *   {键: {expr, from}, …}    一组量，每个键对应 derive 的一步
 *
 * 第三种是韦达定理逼出来的：它天然给两个量（两根之和、两根之积），
 * 硬塞进一个表达式就只能拆成两条法则，而拆开之后「同一个推导」这件事就丢了。
 * 现在一条法则给一组量，每个量指回推导链里的一步 —— 公式和推导的对应关系
 * 从「和最后一步比」变成「各自指自己的那一步」，更准。
 *
 * define 出来的中间量在这里也要先算出来：calc 里可能直接引用它们。
 */
/* ══════════ solve 形态 ══════════
 *
 * calc 只能「数 → 数」。方程、对称中心、单调区间这类知识，结果是**一族**，
 * 不是一个数 —— 所以它们当初进不了 calc，只能把算法留在板块脚本里手写。
 * 这就是「计算层长在外面」的那条缝：不是没人写，是形态装不下。
 *
 * solve 装得下：solution 写成 `?x == 表达式`，free 列出自由变量（如 ?k）。
 *   单值（free 空）直接求值，跟 calc 一样返回一个数，调用方不用改。
 *   多值返回 [{k, v:[各支]}] —— 多支是因为 `sin(u)=c` 有两个解族（∨）。
 *
 * 不声明 symbols：solve 的变量名是义原自己定的（?w / ?p），
 *   不像 calc 要跟外部对象路径（line.A）对齐。bind 的键直接对变量名。
 */
function calcSolve(law, bind, opts = {}) {
  const def = law.def;
  const EV = opts.exact ? evalExprExact : evalExpr;
  const env = {};
  for (const [k, v] of Object.entries(bind || {})) env[String(k).replace(/^\?/, '')] = v;

  const sols = Array.isArray(def.solution) ? def.solution : [def.solution];
  const rhss = sols.map(s => {
    const p = String(s).split('==');
    return (p.length > 1 ? p[1] : p[0]).trim();
  });
  // ?w → w：等号左边是未知量，右边不会出现它；右边出现的是参数
  const conv = e => String(e).replace(/\?([A-Za-z_][A-Za-z0-9_]*)/g, '$1');

  const free = def.free || [];
  if (!free.length) return EV(conv(rhss[0]), env);

  // 区间形态：solution 是 [下界, 上界] 两个表达式，返回 [{k, lo, hi}]。
  //   ω<0 时横轴翻转，上下界会互换 —— 这里取 min/max 兜住，
  //   不在义原里写 guard「ω>0」，因为那不是这条知识的条件，是题型假设。
  const isInterval = def.shape === 'interval';
  if (isInterval && rhss.length < 2) {
    throw new Error(`法则「${law.zh}」声明了 shape=interval，但 solution 不是 [下界, 上界] 两项`);
  }

  // 枚举范围取 ±12：高中题里 k 不会超出这个数。
  //   超出说明题面或公式有问题 —— 让它空着，比给一个假答案好。
  const kName = String(free[0]).replace(/^\?/, '');
  const out = [];
  for (let k = -12; k <= 12; k++) {
    const e2 = { ...env, [kName]: k };
    if (isInterval) {
      let a, b;
      try { a = EV(conv(rhss[0]), e2); b = EV(conv(rhss[1]), e2); } catch { continue; }
      out.push({ k, lo: Math.min(a, b), hi: Math.max(a, b) });
      continue;
    }
    const branch = rhss.map(rhs => {
      try { return EV(conv(rhs), e2); } catch { return null; }
    });
    out.push({ k, v: branch });
  }
  return out;
}

/* ══════════ sum 形态 ══════════
 *
 * calc 是「数 → 数」，solve 是「数 → 一族数」。符号求和是第三种：
 *   「项型 → 关于 m 的表达式」。
 *
 * 它装不进前两种，不是因为公式难，是类型不对 —— Σ_{k=1}^{m} k² 的答案
 * 是一个关于 m 的表达式，既不是数，也不是数集。
 *
 * 所以 sum 形态的 rules 是「次数 → 闭式模板」，?m 是求和上界，可以是符号
 * （累加法里 m = n-1，就是个式子）。求值只做两件事：查表、把 ?m 换成调用方给的式子。
 *
 * 展开和化简不在这里做。这不是偷懒 —— 模板是数学（Σk = m(m+1)/2），
 * 印成「n(n-1)/2」还是「(n²-n)/2」是排版，两者不能混进同一层。
 * 混进去的后果很具体：下次要换印法，得连公式一起改。
 */
/** 幂和闭式查不到时的兜底 —— 走过程通道真循环累加。
 *
 *  为什么要有这条：`sum_power|幂和公式` 的 rules 里只写了 0~3 次，
 *  缺 4 次以上就报错。但「k^7 的和」不是错题，是我没写闭式 ——
 *  把「我没写」说成「算不了」，等于把缺口当成了边界。
 *  回落慢（O(n) 轮），但算得对，这正是过程通道该干的活。
 *
 *  返回数值字符串（闭式返回的是表达式串，回落只能给值 —— 这是合理降级）。
 *  回落不了返回 null，由调用方照旧报错，而且要说清是哪一种：
 *    · 上界不是具体非负整数（符号、负数、没给）→ 循环定不了长
 *    · 次数不是非负整数 → 幂和本身只对非负整数次数成立
 */
function sumByLoop(d, m) {
  const dd = Number(d);
  if (!Number.isInteger(dd) || dd < 0) return null;
  if (m === null || m === undefined) return null;
  if (!/^\d+$/.test(String(m).trim())) return null;
  const nn = Number(m);
  if (!Number.isInteger(nn) || nn < 0) return null;
  const P = procLaw('proc_power_sum|幂和累加');
  if (!P) return null;
  const r = runProcedure(P, { n: nn, d: dd }, { evalExpr: evalExprExact, lookupProc: procLaw });
  return rStr(r.value);
}

/** 多项式版回落：每项各自循环累加，再按系数加权。
 *  系数只支持整数 —— 分数系数的加权要用有理数，那是另一层的事，
 *  这里宁可回落不了（返回 null，照旧报错），也不偷偷化成小数。 */
function sumPolyByLoop(terms, m) {
  let total = 0n;
  for (const t of terms) {
    const c = t.c === undefined ? 1 : t.c;
    if (c === 0) continue;
    if (!Number.isInteger(c)) return null;
    const part = sumByLoop(t.d, m);
    if (part === null) return null;
    total += BigInt(part) * BigInt(c);
  }
  return String(total);
}

function calcSum(law, bind, opts = {}) {
  const rules = (law.def && law.def.rules) || {};
  // m 不给就留着 ?m，让调用方自己决定怎么印
  // 代入时必须包括号：m = n-1 时，?m*(?m+1) 直接换会变成 n-1*(n-1+1)，
  //   运算符优先级一变，整个式子就错了（乘只吃掉了 1）。这不是排版问题，是算错。
  const m = bind.m === undefined ? null : String(bind.m);
  const sub = tpl => String(tpl).replace(/\?m/g, m === null ? '?m' : `(${m})`);
  const have = () => Object.keys(rules).sort().join('、');

  // 单项：{ d, m }。幂和公式本来的样子，累加法用的就是这条。
  if (bind.terms === undefined) {
    const d = String(bind.d);
    const tpl = rules[d];
    if (!tpl) {
      const fb = sumByLoop(d, m);
      if (fb !== null) return fb;
      throw new Error(`「${law.zh}」里没有次数 ${d} 的闭式，过程通道也回落不了` +
        `（上界 m 得是具体非负整数，次数得是非负整数）—— 库里有的次数是 ${have()} 次`);
    }
    return sub(tpl);
  }

  // 多项式：terms = [{d, c}]，按线性性加权相加 —— 这就是分组求和。
  //
  //   线性性不是可选的优化，它是「能把多项式拆开逐项查表」的唯一依据。
  //   没有它，规则表只能对单项用，多项式就得另写一套展开逻辑，
  //   而另写的那套一定会在某个系数上和规则表对不上。
  const terms = bind.terms || [];
  if (terms.length === 0) {
    throw new Error(`「${law.zh}」的 terms 是空的 —— 没有可求和的项`);
  }
  const parts = [];
  for (const t of terms) {
    const d = String(t.d);
    const c = t.c === undefined ? 1 : Number(t.c);
    if (c === 0) continue;
    const tpl = rules[d];
    if (!tpl) {
      /* 多项式回落：一项查不到，整条式子就没法写成闭式串，
       *   只能整条走循环（每项各自累加再加权）。 */
      const fb = sumPolyByLoop(terms, m);
      if (fb !== null) return fb;
      throw new Error(`「${law.zh}」里没有次数 ${d} 的闭式，过程通道也回落不了` +
        `（上界 m 得是具体非负整数，次数和系数得是整数）—— 库里有的次数是 ${have()} 次`);
    }
    const body = sub(tpl);
    // 系数 1 不印：印了会得到「1*(n)」，读的人得自己在脑子里删一次。
    parts.push(c === 1 ? body : c === -1 ? `-${body}` : `${c}*${body}`);
  }
  if (parts.length === 0) return '0';
  return parts.join(' + ').replace(/\+ -/g, '- ');
}

/** 定积分类法则：W = ∫_{x1}^{x2} F(x) dx 这种「没有闭式出口、只有积分本身」的法则。
 *
 *  为什么单独一类：其它法则的 calc 是「符号表达式 + 数值绑定」，一步代完就出数。
 *  变力做功做不到 —— 被积函数得先积出来，才知道原函数长什么样。
 *  这不是「再多写一条公式」能解决的：任意变力都写不成闭式，闭式只对特定几种力存在。
 *  硬写成闭式，就是只对弹簧成立的凑数式（R-P14 明禁）。
 *
 *  设计上的三个决定：
 *   ① 被积函数传**字符串表达式**，不传数值。因为它是「关于积分变量的函数」，不是某一时刻的值。
 *      其它已知量（k、m 之类）从 bind 里来，按词边界代进去。
 *   ② 上下限必须给数值。给不出来就该报错，不许猜一个「从 0 开始」的默认值（R-P39）。
 *   ③ 积不出来就报错，分两种说法：数学上不可能（刘维尔定理证过的清单），
 *      和我缺这条规则 —— 前者是数学的边界，后者是我的缺口，混着说就是自欺。
 */
function calcIntegral(law, bind, opts = {}) {
  const D = law.def || {};
  const varSym = D.var || 'x';
  const ofSym = D.of || 'F';
  const fromSym = D.from || 'x1';
  const toSym = D.to || 'x2';

  const fExpr = bind[ofSym];
  if (typeof fExpr !== 'string') {
    throw new Error(`「${law.zh}」要的是被积函数，得传字符串表达式（例如 "${varSym}^2" 或 "k*${varSym}"），收到的是 ${typeof fExpr}。变力没有固定公式，只能给函数。`);
  }
  // 上下限可以是常量（下限从 0 起）也可以是符号（从 x1 到 x2）。
  //   常量写在 def.from / def.to 里，符号就去 bind 拿。
  const pick = v => (typeof v === 'number' ? v : Number(bind[v]));
  const a = pick(D.from !== undefined ? D.from : fromSym);
  const b = pick(D.to !== undefined ? D.to : toSym);
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new Error(`「${law.zh}」的积分上下限必须是数值（收到下限 ${a}，上限 ${b}）—— 上下限不给，积出来的就不是这段区间上的量`);
  }

  // 把被积函数之外的数值符号代进去。k*x 里的 k 是已知系数，不代进去就积不出来。
  //   用词边界替换，不然 k 会把 x^2 里的某个字符、或 kk 里的 k 一起换掉。
  let expr = String(fExpr);
  for (const [k, v] of Object.entries(bind)) {
    if (k === ofSym || k === fromSym || k === toSym || k === varSym) continue;
    if (typeof v !== 'number' || !Number.isFinite(v)) continue;
    const esc = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp('\\b' + esc + '\\b', 'g');
    if (re.test(expr)) expr = expr.replace(re, '(' + v + ')');
  }

  // 第三种「算不出来」：不是积分的问题，是参数没给值。
  //   混进「积不出来」里最坑 —— 用户会以为积分引擎缺规则，其实只是漏传了一个 k。
  {
    const FN = new Set(['sin','cos','tan','ln','log','sqrt','exp','asin','acos','atan','abs','log2','lg','pi','e']);
    const ids = String(expr).match(/[A-Za-z_][A-Za-z0-9_]*/g) || [];
    const miss = [];
    for (const id of ids) {
      if (id === varSym || FN.has(id) || miss.includes(id)) continue;
      const v = bind[id];
      if (typeof v !== 'number' || !Number.isFinite(v)) miss.push(id);
    }
    if (miss.length) {
      throw new Error(`「${law.zh}」还差 ${miss.join('、')} 的值 —— 被积函数里有这些符号没给数，积出来也只是带符号的式子。传 ${miss.map(m => m + ': 数值').join('、')}。`);
    }
  }

  const r = integrateChecked(expr, varSym);
  if (!r.ok) {
    throw new Error(`「${law.zh}」积不出来：${r.reason || '（没有给出原因）'}（被积函数 ${expr}，积分变量 ${varSym}）`);
  }

  const ast = cParse(r.anti);
  const Fb = cEvalAt(ast, { [varSym]: b });
  const Fa = cEvalAt(ast, { [varSym]: a });
  let val = Fb - Fa;
  // 可加常数项：速度 v = v0 + ∫a dt 里的 v0 不在积分里，但要加上去。
  //   没给就按 0 —— 定积分的常数项本来就是「从哪算起」，note 里必须写明。
  if (D.plus) {
    const p0 = bind[D.plus] === undefined ? 0 : Number(bind[D.plus]);
    if (!Number.isFinite(p0)) throw new Error(`「${law.zh}」的 ${D.plus} 必须是数值（收到 ${bind[D.plus]}）`);
    val += p0;
  }
  if (!Number.isFinite(val)) {
    throw new Error(`「${law.zh}」代上下限后不是有限数（原函数 ${r.anti}，上限值 ${Fb}，下限值 ${Fa}）—— R-P41`);
  }
  return val;
}

/* ══════════ struct：结构运算 ══════════
 *
 * 为什么需要第四种 def.kind。
 *
 * evalExpr 只认算术：数字、变量、+ - * / ^、括号、几个函数。这覆盖了数学和物理
 * ——它们的量都是数，公式写出来就是算式。
 *
 * 化学不是。化学的「算」不是算数，是**算结构**：
 *   classifyMatter('NaCl')  → 这堆符号代表的东西由离子构成
 *   parseFormula('CaCO3')   → 拆成 {Ca:1, C:1, O:3}
 *   solveBalance('Fe+O2→Fe3O4') → 配平系数 3,2,1
 *   formulaFromValence('+5','-2') → 'P2O5'
 *
 * 这些没有一个是算式。硬塞进 evalExpr 只有两条路：把化学式当变量名（那它就是
 * 一个字符串，算不了），或者在 evalExpr 里长出 if (isChemical) 的分支
 * —— 后者等于在算子表里塞领域判断，正是这个文件开头反对的「计算层」。
 *
 * 所以走第四条路：义原只声明「这一步用哪个函数、吃什么、吐什么」，
 * 函数本身由领域注册进来。义原仍然是唯一的知识来源，算子表仍然不做判断。
 *
 *   def: { kind: 'struct', fn: 'classifyMatter', args: ['formula'] }
 *
 * 缺参数一律抛，不兜底 —— 同 R-P39：退化出口会抢出口，静默算错。
 */

const STRUCT_FNS = new Map();

/** 领域注册一个结构算子。重名直接抛 —— 同名两份实现，改一处漏一处。 */
export function registerStructFn(name, fn) {
  if (typeof fn !== 'function') throw new Error(`注册 ${name} 失败：不是函数`);
  if (STRUCT_FNS.has(name)) throw new Error(`结构算子 ${name} 已注册过，不能覆盖`);
  STRUCT_FNS.set(name, fn);
}

export function structFnNames() { return [...STRUCT_FNS.keys()]; }

export function calcStruct(law, bind = {}) {
  const de = law.def || {};
  const name = de.fn;
  if (!name) throw new Error(`法则「${law.zh}」的 def.kind=struct 但没写 fn`);
  const f = STRUCT_FNS.get(name);
  if (!f) {
    throw new Error(`法则「${law.zh}」要调结构算子 ${name}，但没有领域注册它` +
      `（已注册：${STRUCT_FNS.size ? [...STRUCT_FNS.keys()].join('、') : '一个都没有'}）`);
  }
  const need = de.args || [];
  const miss = need.filter(a => bind[a] === undefined || bind[a] === null);
  if (miss.length) {
    throw new Error(`法则「${law.zh}」缺参数：${miss.join('、')} —— 结构算子 ${name} 需要 ${need.join('、')}`);
  }
  return f(...need.map(a => bind[a]));
}

/* ══════════ 求值：数学引擎优先，物理求值器兜底 ══════════
 *
 * 2026-11-25 切过来。主人定的是「数学是纯理论直接计算，其他科目接到数学建模
 * 这里，设实例和立式」—— 那 calc 的求值就该走数学引擎，不该物理自己再写一套。
 *
 * ── 切之前先量过，不是拍脑袋切 ──
 * 全库 581 条 calc 出口 × 5 组取值（确定性伪随机，0.6~3.0 避开 0 和 1）：
 *   两边同值        566
 *   两边不一致        0     ← 没有一条语义分歧，这才是敢切的前提
 *   只有物理能算      6     ← 全是多参函数 max/min/atan2/log(b,x)/P(n,k)/C(n,k)
 *   只有数学能算      9
 *   两边都算不出      0
 *
 * ── 兜底不是例外，是「数学引擎不覆盖的分支」──
 * 那 6 条多参函数走 evalExpr。FN 是单参结构 {t:'f', n, a}，全库 30+ 处假设这一点，
 * 为 6 条表达式改结构不划算；而 max/min/atan2 带分支和象限，本来就不是纯代数。
 *
 * ── 补上物理那边更严的一条 ──
 * 「只有数学能算」的 9 条里，sqrt(-a/x)、sqrt(-13.6/E_n) 这种负底数开方，
 * 数学引擎返回 NaN 不报错，物理求值器抛「sqrt() 的参数是负数，说明前面某一步
 * 符号错了」。物理那条是对的：算不出来会报错，算错了静默传下去。
 * 所以这里统一检查有限性，不把严格性丢掉。
 */
let _MATH_HITS = 0;
/** 数学引擎被调用的次数 —— 测试用它证明「物理真的走数学引擎了」，
 *  而不是两边碰巧都算对。算对了不等于走了那条路。 */
export const mathEvalHits = () => _MATH_HITS;
export const resetMathEvalHits = () => { _MATH_HITS = 0; };

function mathEval(expr, env) {
  _MATH_HITS++;
  let v;
  try {
    v = cEvalAt(cParse(expr), env);
  } catch (e) {
    /* 兜底只接一类：P(n,k) / C(n,k)。
     *
     *   为什么是这两条而不是别的：它们的参数个数由 k 决定，k 是变量就展不成
     *   定长二元树 —— 数学引擎的图内求值不能按参数个数做变长循环，那等于
     *   「运行时间随数据变」。全库 4361 条里只剩这两条卡在这，而且它们算的是
     *   排列/组合数，导数是离散的、没有意义，可微化对它们零价值。
     *
     *   为什么不是干脆删掉整个兜底：evalExpr 不是兜底。它是 calcLaw 非 exact
     *   模式的默认求值器，school_alg.js / bio_calc.mjs 直接 import 它，
     *   全库 572 条 calc 出口里 566 条两边同值的那次对撞也是拿它当基准。
     *   删了整条链断掉。这里收窄的是「mathEval 读不懂时退给谁」，
     *   不是删 evalExpr 本身。
     *
     *   为什么要收窄：原来 catch 吞掉一切 —— 数学引擎读不懂任何表达式，
     *   都悄悄转给物理求值器。那等于两套求值器永远一起活着，谁也不知道
     *   某条 calc 到底走的哪条路，数学引擎读不懂什么也永远不会暴露。
     *   收窄之后，除了 P/C，其余读不懂的直接抛数学引擎的错。
     *
     *   判定用正则而不是「先试一遍再比」：P/C 的语法就是函数名 + 左括号，
     *   出现在表达式最前面（这两条 calc 就是字面的 `P(n,k)`）。
     *   写成「最前面」而不是「出现过」—— 免得 C 作变量名时被误接。 */
    if (/^\s*[PC]\s*\(/.test(String(expr))) return evalExpr(expr, env);
    throw e;
  }
  if (!Number.isFinite(v)) {
    throw new Error(`算出来不是有限数（${v}）（表达式：${expr}）—— 多半是中间某个量取了不该取的值`);
  }
  return v;
}

export function calcLaw(law, bind, opts = {}) {
  if (!law) throw new Error('calcLaw 收到空法则');
  if (law.def && law.def.kind === 'struct') return calcStruct(law, bind, opts);
  if (law.def && law.def.kind === 'solve') return calcSolve(law, bind, opts);
  if (law.def && law.def.kind === 'sum') return calcSum(law, bind, opts);
  if (law.def && law.def.kind === 'integral') return calcIntegral(law, bind, opts);
  /* 过程通道 —— 唯一「带状态」的一类。
   *   前八种都是「给参数算出一个值」，这一种是「按步骤做一串事」。
   *   判据：给参数能不能直接算出值？能就是求值型，不能就是过程型。
   *   辗转相除算 gcd 看着像求值，但它定义就是「重复做到余数为零」——
   *   没有闭式，所以是过程型。
   *
   *   求值器固定走精确值（evalExprExact），不跟 opts.exact 走：
   *   过程里的变量要能存 R（根式），存成 float 之后再比较就丢了精确性。
   *   P1 不做 float 模式，需要时再加。 */
  if (law.def && law.def.kind === 'procedure') {
    return runProcedure(law, bind, {
      evalExpr: evalExprExact,
      lookupProc: procLaw,
      /* 递归深度上限由调用方可以覆盖 —— 测试要验证「无限递归会被拦住」，
       *   真跑 200 层会慢，压到 20 层验证逻辑就够。 */
      maxDepth: opts.maxDepth,
    });
  }
  if (!law.calc) throw new Error(`法则「${law.zh}」没有 calc —— 它只声明了公式，没有可执行的算法`);
  // exact：走根式域求值，返回 R 对象而不是数字。
  //   几何要的是「√2/2」不是「0.7071…」—— 那个值后面还要和别的精确值比，
  //   一旦化成小数，字符串就对不上，整条链断在这里。
  //   前提判断（assume）仍然走浮点：它只问「成不成立」，不问「是多少」。
  //
  //   非 exact 一律走数学引擎（mathEval），物理求值器退成兜底。
  //   这是主人定的方向：数学是纯理论直接计算，物理只管产出表达式。
  //   切换依据是全量对撞 —— 581 条出口 × 5 组取值，566 条同值、0 条不一致。
  const EV = opts.exact ? evalExprExact : mathEval;
  const env = bindSymbols(law.symbols, bind);

  // 根式串归一。
  //   事实层存的是精确值 —— sq(B,C,2) 的平方是 2，但 len 那边存的是 `sqrt(2)`、
  //   `2sqrt(3)`、`sqrt(3)/3` 这种串。直接喂进 evalExpr，`'sqrt(2)' ^ 2` 得 NaN：
  //   不报错、不抛异常，返回一个 NaN 往下走，看着像算完了，其实什么都没算。
  //   parseR 认这种写法，转成数字再算。认不出（点名、未知符号）原样留着 ——
  //   几何的 build 参数就是点名，不能动。
  for (const k of Object.keys(env)) {
    if (typeof env[k] !== 'string') continue;
    const r0 = parseR(env[k]);
    if (r0) env[k] = rToNum(r0);
  }

  // 前提先过一遍。这一步必须做，不能靠「算到一半 sqrt 抛错」兜底：
  //   韦达定理在 Δ<0 时，和与积的公式代数上照样能算出来，只是算的是复数。
  //   靠 sqrt 兜底只挡得住「差」这一个量（它含根号），挡不住和与积 ——
  //   调用方会拿到两个看着正常的实数，而那两个数在实数范围内没有意义。
  //   前提不成立就该在入口挡住，而不是让一部分量漏过去。
  if (law.assume && law.assume.length) {
    const failed = [];
    for (const a0 of law.assume) {
      /* assume 可以是字符串，也可以是 { expr, for }（按出口生效）。
         calcPhys 已经把 for 裁过、归成字符串了，走到这里一般拿到的就是串；
         但直接调 calcLaw 的调用方（几何、verifyDerive）会原样传，所以这里也认。 */
      const a = typeof a0 === 'string' ? a0 : (a0 && a0.expr);
      if (!a) continue;
      let v, why = '';
      try { v = evalExpr(a, env); } catch (e) { why = e.message; }
      if (why) { failed.push(`${a}（判断不了：${why}）`); continue; }
      if (!(v > 0.5)) {
        // 把这条前提用到的符号的当前值一起报出来 —— 只说「前提不成立」，
        //   调用方还得自己回去找是哪个数不对。
        const names = [...identsOf(a)].filter(n => n in env);
        const vals = names.map(n => `${n} = ${env[n]}`).join('，');
        failed.push(`${a}${vals ? `（代入 ${vals}）` : ''}`);
      }
    }
    if (failed.length) {
      throw new Error(`法则「${law.zh}」的前提不成立：${failed.join('；')}`);
    }
  }

  for (const st of (law.derive || [])) {
    if (st.kind === 'define') env[st.name] = EV(st.expr, env);
  }
  const c = law.calc;
  if (typeof c === 'string') return EV(c, env);
  if (c.expr) return EV(c.expr, env);
  // 多字段形态里每个值可以是纯字符串，也可以是 { expr, from }。
  //   两种都要认 —— 韦达那种带 from 的写法是给 verifyDerive 对步用的，
  //   这里只管求值，from 与求值无关。
  const out = {};
  for (const [k, v] of Object.entries(c)) {
    /* 同一个量多个等价写法：E = hν / E = hc/λ。挑第一个能求值的。
       全都不行才抛 —— 抛最后一个错，那个错才说明真正缺了什么。 */
    const cands = Array.isArray(v) ? v : [v];
    let ok = false, lastErr = null;
    for (const cand of cands) {
      /* 不是表达式就跳过：calc 对象里除了表达式还混着元信息，
         比如 recur_linear 的 from: 3 是「对应 derive 第 3 步」的步号。
         原来这里只认字符串和 {expr}，数字 3 取 cand.expr 得 undefined，
         报「符号 undefined 没有绑定值」—— 看着像义原写坏了，其实是求值器读错了字段。 */
      const expr = typeof cand === 'string' ? cand
        : (cand && typeof cand === 'object' && typeof cand.expr === 'string' ? cand.expr : null);
      if (!expr) continue;
      try { out[k] = EV(expr, env); ok = true; break; } catch (e) { lastErr = e; }
    }
    // 有写法但全算不出 → 抛最后一个错（那才说明真正缺了什么）。
    //   完全没写法 → 这一格本来就不是要算的量，跳过。
    if (!ok && lastErr) throw lastErr;
  }
  // 一格都没算出来 → 这条法则的 calc 其实是空的，别静默返回 {}。
  if (!Object.keys(out).length) throw new Error(`「${law.zh}」的 calc 里没有一个能求值的字段`);
  return out;
}

/* ══════════ derive 的可执行验证 ══════════
 *
 * derive 原来是纯文本，写在库里但没人读、没人验。现在分三种步：
 *
 *   construct  构造步 —— 「过 P 作垂线」这种动作，产出新对象。
 *              不可数值验证，但产出什么要写清楚。
 *   identity   等式步 —— 给 lhs 和 rhs，两者对所有取值都相等。
 *   define     命名步 —— 解出一个中间量，给它起名字，后面按名字用。
 *              可以带 check（一个待验的等式），验的是「这个名字真的是解」。
 *
 * 三种步合起来，链的连贯性有了一个能机器查的定义：
 *
 *   每一步用到的符号，必须在 symbols 里，或者在前面的 define 步里定义过。
 *
 * 这比「上一步的 rhs 等于这一步的 lhs」实用 —— 真实推导不是一条直线。
 * 点到直线的距离里，第 4 步验的是「t 这个解代回去归零」，第 5 步用的是
 * 「t 的解」而不是第 4 步那个 0。硬要连成一条线，只能造假式子。
 * 而「符号必须先定义」这条约束，抓的正好是真正的断点：某一步凭空用了一个
 * 前面没算出来的量。人在推导里断链，断的就是这个。
 *
 * 为什么随机取值够：两个不同的多项式在随机点取到相同值的概率极低
 * （Schwartz–Zippel）。8 组全撞上，实际上只能是同一个式子。这不是证明，
 * 是极强的反例搜索 —— 写错了几乎一定被抓，写对了不会被误判。
 * 随机数用固定种子，每次结果一样，出问题能原样复现。
 */

/** 确定性伪随机：同一种子出同一串数，出问题能原样复现。 */
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 从表达式里抽出用到的标识符，用来查「有没有用没定义的符号」。 */
function identsOf(expr) {
  const out = new Set();
  const s = String(expr);
  const re = /[A-Za-z_][A-Za-z0-9_]*/g;
  let m;
  while ((m = re.exec(s))) {
    // 函数名和常量不算符号
    if (CALC_FNS.includes(m[0]) || m[0] === 'pi' || m[0] === 'e') continue;
    // 紧跟在字母数字后面的（不会出现），以及作为函数名出现的，都排除
    if (s[re.lastIndex] === '(') continue;
    out.add(m[0]);
  }
  return out;
}

/**
 * 逐步验证 derive。返回每一步的结果。
 *
 *  @param opts.trials 每组等式试几组随机值（默认 8）
 *  @param opts.seed   随机种子（默认固定，保证可复现）
 */
export function verifyDeriveSteps(law, opts = {}) {
  if (!law || !law.derive || !law.derive.length) {
    throw new Error(`法则「${law && law.zh}」没有 derive，谈不上验证`);
  }
  const trials = opts.trials || 8;
  const rand = mulberry32(opts.seed || 20261114);
  const baseNames = Object.keys(law.symbols || {});
  const out = [];

  // 归纳命题的完备性：基例和归纳步必须都在。
  //   这两步各自都是成立的等式，所以「删掉基例」不会让任何一步失败 ——
  //   剩下的归纳步照样对，验证器照样说全绿。但少了基例，通项就可能整体
  //   差一个常数倍：递推照样满足，通项却全错。
  //   这不是「某一步写错了」，是「这条推导少了一条腿」，得单独查。
  const roles = law.derive.map(s => s.role).filter(Boolean);
  if (roles.length) {
    const nBase = roles.filter(r => r === 'base').length;
    const nStep = roles.filter(r => r === 'step').length;
    if (nBase !== 1 || nStep !== 1) {
      throw new Error(`法则「${law.zh}」声明了归纳（步骤带 role 标记），`
        + `但基例 ${nBase} 个、归纳步 ${nStep} 个 —— 归纳必须两条腿都在，少一条就不成立`);
    }
  }

  /**
   * 取一组满足前提的随机值。
   *
   * assume 是法则自己声明的前提，比如韦达定理要求 a≠0 且 Δ≥0。
   * 前提不成立的取值不是在验公式错，是在验一个根本没定义的量 ——
   *   混在一起会让人以为公式坏了。所以取不到合规值就直接报，不静默跳过。
   *
   * 顺带：原来「A 和 B 不能同时为 0」是硬编码在验证器里的特判，
   *   那是「点到直线距离」这一条法则的前提，不该住在通用验证器里。
   *   现在写成该法则的 assume（A^2 + B^2 > 0），验证器不认识任何具体法则。
   */
  const pickEnv = (names, intNames) => {
    for (let tries = 0; tries < 500; tries++) {
      const env = {};
      // int 声明哪些变量必须取整数。数列的下标、幂次都要求整数 ——
      //   取成 2.37 的话 p^(n-1) 在 p<0 时直接变 NaN，验出来的不是公式错，
      //   是「这个值本来就没有定义」。不加这个字段，所有带下标的法则都没法验。
      for (const n of names) {
        let v = (rand() * 2 - 1) * 4;
        // int 变量取下标的常用范围 1..10，不是把 [-4,4] 四舍五入。
        //   后者只覆盖 -4..4，而数列的下标从 1 起、错误往往到 n≥5 才显形
        //   （比如一个「前五项都对」的假通项）—— 范围不够就等于没验。
        if (intNames && intNames.includes(n)) v = 1 + Math.floor(rand() * 10);
        env[n] = v;
      }
      // 先查 assume 再跑 define。顺序反了等于没拦 —— define 里 sqrt 会先抛，
      //   于是「前提不成立」和「前提没写对」变成同一件事，都是 continue。
      //   先查 assume，不合前提的值在跑 define 之前就被筛掉，报错才有意义。
      let ok = true;
      for (const a of (law.assume || [])) {
        let v;
        try { v = evalExpr(a, env); } catch (e) { ok = false; break; }
        if (!(v > 0.5)) { ok = false; break; }
      }
      if (!ok) continue;
      try {
        for (const prev of law.derive) {
          if (prev.kind === 'define' && prev.name) env[prev.name] = evalExpr(prev.expr, env);
        }
      } catch (e) { continue; }
      return env;
    }
    return null;
  };

  for (const st of law.derive) {
    const kind = st.kind || 'construct';

    if (kind === 'construct') {
      out.push({ step: st.step, kind, verified: null, note: '构造步，不做数值验证' });
      continue;
    }

    if (kind === 'identity') {
      if (!st.lhs || !st.rhs) {
        throw new Error(`法则「${law.zh}」的等式步「${st.step}」缺 lhs 或 rhs`);
      }
      // 先查符号：用到的每个符号，要么来自 symbols，要么在前面 define 过。
      //   这一步在随机取值之前做 —— 缺符号不是「某个取值下不对」，是「永远算不了」。
      const declared = new Set([...baseNames, ...(st.free || [])]);
      for (const prev of law.derive) {
        if (prev.kind === 'define' && prev.name) declared.add(prev.name);
      }
      const missing = [...identsOf(st.lhs), ...identsOf(st.rhs)]
        .filter(n => !declared.has(n));
      if (missing.length) {
        out.push({ step: st.step, kind, verified: false,
          missingSymbols: [...new Set(missing)],
          note: `用了没有定义的符号：${[...new Set(missing)].join('、')} —— 这一步凭空冒出来一个量` });
        continue;
      }
      const names = [...new Set([...baseNames, ...(st.free || [])])];
      let counter = null;
      for (let i = 0; i < trials && !counter; i++) {
        // 前面 define 出来的中间量由 pickEnv 带进来 —— 后面的步按名字用它们。
        //   不填会报「符号没有绑定值」，那其实是验证器的疏漏，不是推导的错。
        const env = pickEnv(names, st.int);
        if (!env) { counter = { error: '取不到满足 assume 的随机值，前提可能写错了' }; break; }
        let l, r;
        try {
          l = evalExpr(st.lhs, env);
          r = evalExpr(st.rhs, env);
        } catch (e) {
          counter = { error: e.message, env };
          break;
        }
        const scale = Math.max(1, Math.abs(l), Math.abs(r));
        if (Math.abs(l - r) > 1e-8 * scale) counter = { env, lhs: l, rhs: r };
      }
      out.push({ step: st.step, kind, verified: !counter,
        ...(counter ? { counterexample: counter } : {}) });
      continue;
    }

    if (kind === 'define') {
      if (!st.name || !st.expr) {
        throw new Error(`法则「${law.zh}」的命名步「${st.step}」缺 name 或 expr`);
      }
      const names = [...new Set([...baseNames, ...(st.free || [])])];
      // 命名步的 check 要验：这个名字真的是解。做法是把 expr 算出来，
      //   代进 check.lhs，看是否等于 check.rhs。
      let counter = null;
      for (let i = 0; i < trials && !counter; i++) {
        const env = pickEnv(names, st.int);
        if (!env) { counter = { error: '取不到满足 assume 的随机值，前提可能写错了' }; break; }
        try {
          env[st.name] = evalExpr(st.expr, env);
          if (st.check) {
            const l = evalExpr(st.check.lhs, env);
            const r = evalExpr(st.check.rhs, env);
            const scale = Math.max(1, Math.abs(l), Math.abs(r));
            if (Math.abs(l - r) > 1e-8 * scale) counter = { env, lhs: l, rhs: r };
          }
        } catch (e) {
          counter = { error: e.message, env };
        }
      }
      out.push({ step: st.step, kind, name: st.name, verified: !counter,
        ...(counter ? { counterexample: counter } : {}) });
      continue;
    }

    throw new Error(`法则「${law.zh}」的 derive 里有不认识的步类型「${kind}」`);
  }
  return out;
}

/**
 * 用 derive 走一遍，检查整条链的最后一步和 calc 是不是同一个式子。
 *
 * 这是「两层都存」的意义：derive 不是文档，是 calc 的可验证来源。
 * 两者对不上，说明要么推导链断了，要么公式记错了 —— 哪一种都必须报出来，
 * 不能取一个信一个。
 */
export function verifyDerive(law, bind, tol = 1e-9) {
  const steps = verifyDeriveSteps(law);
  const bad = steps.filter(s => s.verified === false);
  if (bad.length) {
    const b = bad[0];
    throw new Error(`法则「${law.zh}」的推导第「${b.step}」步不成立：`
      + `${b.note || JSON.stringify(b.counterexample)}`);
  }

  const env = bindSymbols(law.symbols, bind);
  for (const st of law.derive) {
    if (st.kind === 'define') env[st.name] = evalExpr(st.expr, env);
  }

  /** 拿 calc 的某个表达式，和 derive 里它该对应的那一步的 lhs 比。
   *
   *  有 from 就比那一步，没有就比最后一个等式步（老法则没写 from，保持兼容）。
   *  「比哪一步」这件事能声明，是这一轮的重要区别：原来一律和最后一步比，
   *  而韦达定理的推导最后一步是「两根之差」，和、积分别在更前面。
   */
  const cmp = (exprStr, fromIdx) => {
    let slowExpr, label;
    if (fromIdx != null) {
      const st = law.derive[fromIdx];
      if (!st) throw new Error(`法则「${law.zh}」的 calc 声明 from=${fromIdx}，但 derive 只有 ${law.derive.length} 步`);
      if (st.kind !== 'identity') throw new Error(`法则「${law.zh}」的 calc 指向第 ${fromIdx + 1} 步，但那步是 ${st.kind}，没有 lhs 可比`);
      slowExpr = st.lhs; label = `第 ${fromIdx + 1} 步`;
    } else {
      const ids = law.derive.filter(s => s.kind === 'identity');
      if (!ids.length) throw new Error(`法则「${law.zh}」的 derive 里没有可验证的等式步`);
      slowExpr = ids[ids.length - 1].lhs; label = '最后一步';
    }
    const fast = evalExpr(exprStr, env);
    const slow = evalExpr(slowExpr, env);
    const ok = Math.abs(fast - slow) <= tol * Math.max(1, Math.abs(fast), Math.abs(slow));
    return { label, fast, slow, ok };
  };

  const c = law.calc;
  if (typeof c === 'string') return { ...cmp(c), steps };
  if (c.expr) return { ...cmp(c.expr, c.from), steps };
  const parts = {};
  for (const [k, v] of Object.entries(c)) parts[k] = cmp(v.expr, v.from);
  return { parts, ok: Object.values(parts).every(x => x.ok), steps };
}

export const CALC_FNS = ['abs', 'sqrt', 'min', 'max',
  'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'deg', 'rad',
  'lg', 'ln', 'log', 'fact', 'C', 'P'];
