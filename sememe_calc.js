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
export function evalExpr(expr, env) {
  const s = String(expr).replace(/\s+/g, '');
  let i = 0;

  const peek = () => s[i];
  const eat = (ch) => { if (s[i] === ch) { i++; return true; } return false; };

  function parseExpr() {
    let v = parseTerm();
    for (;;) {
      if (eat('+')) v += parseTerm();
      else if (eat('-')) v -= parseTerm();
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
    if (eat('(')) { const v = parseExpr(); if (!eat(')')) throw new Error('缺右括号: ' + s); return v; }
    const num = s.slice(i).match(/^\d+(?:\.\d+)?(?:e[+-]?\d+)?/i);
    if (num) { i += num[0].length; return Number(num[0]); }
    const id = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (id) {
      i += id[0].length;
      const name = id[0];
      if (eat('(')) {
        const args = [];
        if (!eat(')')) {
          do { args.push(parseExpr()); } while (eat(','));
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

  const v = parseExpr();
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
export function calcLaw(law, bind) {
  if (!law) throw new Error('calcLaw 收到空法则');
  if (!law.calc) throw new Error(`法则「${law.zh}」没有 calc —— 它只声明了公式，没有可执行的算法`);
  const env = bindSymbols(law.symbols, bind);
  return evalExpr(law.calc, env);
}

/* ══════════ derive 的可执行验证 ══════════
 *
 * derive 原来是纯文本，写在库里但没人读、没人验。现在分成两种步：
 *
 *   construct  构造步 —— 「过 P 作垂线」这种动作，产出新对象。
 *              不可数值验证，但产出什么要写清楚。
 *   identity   等式步 —— 给 lhs 和 rhs，两者对所有取值都相等。
 *              这是可验证的：随机取若干组值，两边算出来必须一样。
 *
 * 为什么随机取值就够：两个不同的多项式在随机点的取值相等的概率极低
 * （Schwartz–Zippel）。取 8 组还全部撞上的，实际上只能是同一个式子。
 * 这不是「证明」，是「极强的反例搜索」—— 写错了几乎一定被抓到，
 * 写对了不会被误判。对推导链来说这个强度够用：它挡的是笔误和符号错，
 * 不是要证明代数基本定理。
 *
 * 随机数用固定种子，所以每次跑结果一样，出问题能复现。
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

  for (const st of law.derive) {
    if (st.kind !== 'identity') {
      out.push({ step: st.step, kind: st.kind || 'construct', verified: null,
        note: '构造步，不做数值验证' });
      continue;
    }
    if (!st.lhs || !st.rhs) {
      throw new Error(`法则「${law.zh}」的等式步「${st.step}」缺 lhs 或 rhs`);
    }
    const names = [...new Set([...baseNames, ...(st.free || [])])];
    let counter = null;
    for (let i = 0; i < trials && !counter; i++) {
      const env = {};
      for (const n of names) env[n] = (rand() * 2 - 1) * 4;
      // A 和 B 同时为 0 就不是直线了，这种取值要避开 —— 它验的不是公式错，
      //   是前提不成立，混在一起会让人以为公式坏了。
      if ('A' in env && 'B' in env) {
        let guard = 0;
        while (Math.abs(env.A) < 1e-6 && Math.abs(env.B) < 1e-6 && guard++ < 10) {
          env.A = (rand() * 2 - 1) * 4;
        }
      }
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
    out.push({ step: st.step, kind: 'identity', verified: !counter,
      ...(counter ? { counterexample: counter } : {}) });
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
      + `${JSON.stringify(b.counterexample)}`);
  }
  const ids = law.derive.filter(s => s.kind === 'identity');
  const last = ids[ids.length - 1];
  if (!last) throw new Error(`法则「${law.zh}」的 derive 里没有可验证的等式步`);

  const env = bindSymbols(law.symbols, bind);
  const fast = evalExpr(law.calc, env);
  // 最后一步的 lhs 是「推导算出来的式子」，rhs 是化简后的公式。
  //   拿 calc 和 lhs 比，比的是「压缩后的式子」和「推导出的式子」是不是一回事。
  const slow = evalExpr(last.lhs, env);
  const ok = Math.abs(fast - slow) <= tol * Math.max(1, Math.abs(fast), Math.abs(slow));
  return { fast, slow, ok, steps };
}

export const CALC_FNS = ['abs', 'sqrt', 'min', 'max'];
