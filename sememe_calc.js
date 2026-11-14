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
 * 支持：数字、变量、+ - * / ^、括号、abs()、sqrt()、min()、max()、pi
 */

import { R, rAdd, rSub, rMul, rDiv, rNeg, rStr, parseR } from './school_trig.js';
import { rat, parseRat, sqrtRat, rToNum } from './school_trig.js';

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
      else if (eat('/')) v /= parseUnary();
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
function asR(v, whole) {
  if (v && typeof v === 'object' && Array.isArray(v.terms)) return v;
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`值 ${v} 不是有限数（${whole}）`);
    if (Number.isInteger(v)) return R([{ coef: v, k: 1 }]);
    throw new Error(`小数 ${v} 在根式域里表示不了 —— 传分数（"3/4"）或根式（"sqrt(2)"）（${whole}）`);
  }
  const p = parseRat(String(v));
  if (p) return R([{ coef: p.num, k: 1 }], p.den);
  const q = parseR(String(v));
  if (q) return q;
  throw new Error(`值「${v}」在根式域里表示不了（${whole}）`);
}

/** 根式对象开方。只有「单项且不带根号」时能开成根式，其余抛错。 */
function sqrtRObj(A, whole) {
  if (!A || A.terms.length !== 1) {
    throw new Error(`sqrt() 的参数是多项式 ${rStr(A)}（${whole}）—— 多项式的开方不是根式`);
  }
  const t = A.terms[0];
  if (t.coef < 0) {
    throw new Error(`sqrt() 的参数是负数 ${rStr(A)}（${whole}）—— 距离、长度这类量出现负数，说明前面某一步符号错了`);
  }
  if (t.k !== 1) {
    throw new Error(`sqrt() 的参数带根号：${rStr(A)}（${whole}）—— 根式的开方不是根式，根式域表示不了`);
  }
  return sqrtRat(rat(t.coef, A.den));
}

function callFnExact(name, args, whole) {
  const need = (n) => {
    if (args.length !== n) throw new Error(`${name}() 要 ${n} 个参数，给了 ${args.length} 个（${whole}）`);
  };
  switch (name) {
    case 'abs': need(1); return rToNum(args[0]) < 0 ? rNeg(args[0]) : args[0];
    case 'sqrt': need(1); return sqrtRObj(args[0], whole);
    default:
      throw new Error(`根式域里没有函数 ${name}()（${whole}）—— 只支持 abs、sqrt`);
  }
}

/**
 * 精确求值。返回根式对象 R，不是数字。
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

  function parseAdd() {
    let v = parseTerm();
    for (;;) {
      if (eat('+')) v = rAdd(v, parseTerm());
      else if (eat('-')) v = rSub(v, parseTerm());
      else return v;
    }
  }
  function parseTerm() {
    let v = parseUnary();
    for (;;) {
      if (eat('*')) v = rMul(v, parseUnary());
      else if (eat('/')) {
        const d = parseUnary();
        const q = rDiv(v, d);
        if (!q) throw new Error(`除法在根式域里不闭合：${rStr(v)} / ${rStr(d)}（${s}）`);
        v = q;
      } else return v;
    }
  }
  function parseUnary() {
    if (eat('-')) return rNeg(parseUnary());
    if (eat('+')) return parseUnary();
    return parseFactor();
  }
  function parseFactor() {
    const base = parseAtom();
    if (!eat('^')) return base;
    const e = parseUnary();
    const ev = rToNum(e);
    if (!Number.isInteger(ev)) throw new Error(`指数必须是整数，得到 ${rStr(e)}（${s}）—— 根式域里没有非整数次幂`);
    let out = ONE();
    for (let k = 0; k < Math.abs(ev); k++) out = rMul(out, base);
    if (ev >= 0) return out;
    const q = rDiv(ONE(), out);
    if (!q) throw new Error(`负次幂不闭合：${rStr(base)}^${ev}（${s}）`);
    return q;
  }
  function parseAtom() {
    if (eat('(')) { const v = parseAdd(); if (!eat(')')) throw new Error('缺右括号: ' + s); return v; }
    const num = s.slice(i).match(/^\d+/);
    if (num) {
      i += num[0].length;
      const n = Number(num[0]);
      // 紧跟着 /数字 就是分数字面量。6/3*2 按左结合是 (6/3)*2，和普通除法一致。
      if (eat('/')) {
        const d = s.slice(i).match(/^\d+/);
        if (!d) throw new Error(`/ 后面不是数字（${s}）`);
        i += d[0].length;
        const den = Number(d[0]);
        if (!den) throw new Error(`分数分母不能是 0（${s}）`);
        return R([{ coef: n, k: 1 }], den);
      }
      return R([{ coef: n, k: 1 }]);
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
      if (args[0] < 0) throw new Error(`sqrt() 的参数是负数 ${args[0]}（${whole}）—— 距离、长度这类量出现负数，说明前面某一步符号错了`);
      return Math.sqrt(args[0]);
    case 'min': return Math.min(...args);
    case 'max': return Math.max(...args);
    default: throw new Error(`表达式里用了没定义的函数 ${name}()（${whole}）`);
  }
}

/** 按 symbols 声明把实参摊平成 calc 需要的符号表。
 *
 *  symbols: { A: 'line.A', x0: 'point.x' }
 *  bind:    { line: {A:3,B:4,C:-5}, point: {x:1,y:2} }
 *  →        { A:3, B:4, C:-5, x0:1, y0:2 }
 */
export function bindSymbols(symbols, bind) {
  const env = {};
  for (const [name, path] of Object.entries(symbols || {})) {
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
export function calcLaw(law, bind, opts = {}) {
  if (!law) throw new Error('calcLaw 收到空法则');
  if (!law.calc) throw new Error(`法则「${law.zh}」没有 calc —— 它只声明了公式，没有可执行的算法`);
  // exact：走根式域求值，返回 R 对象而不是数字。
  //   几何要的是「√2/2」不是「0.7071…」—— 那个值后面还要和别的精确值比，
  //   一旦化成小数，字符串就对不上，整条链断在这里。
  //   前提判断（assume）仍然走浮点：它只问「成不成立」，不问「是多少」。
  const EV = opts.exact ? evalExprExact : evalExpr;
  const env = bindSymbols(law.symbols, bind);

  // 前提先过一遍。这一步必须做，不能靠「算到一半 sqrt 抛错」兜底：
  //   韦达定理在 Δ<0 时，和与积的公式代数上照样能算出来，只是算的是复数。
  //   靠 sqrt 兜底只挡得住「差」这一个量（它含根号），挡不住和与积 ——
  //   调用方会拿到两个看着正常的实数，而那两个数在实数范围内没有意义。
  //   前提不成立就该在入口挡住，而不是让一部分量漏过去。
  if (law.assume && law.assume.length) {
    const failed = [];
    for (const a of law.assume) {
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
  for (const [k, v] of Object.entries(c)) out[k] = EV(typeof v === 'string' ? v : v.expr, env);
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

export const CALC_FNS = ['abs', 'sqrt', 'min', 'max'];
