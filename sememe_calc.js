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
        // 前面 define 出来的中间量要带进来 —— 后面的步按名字用它们。
        //   不填就会报「符号没有绑定值」，而那其实是验证器自己的疏漏，
        //   不是推导的错，报出来的信息会误导人。
        let l, r;
        try {
          for (const prev of law.derive) {
            if (prev.kind === 'define' && prev.name) env[prev.name] = evalExpr(prev.expr, env);
          }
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
        const env = {};
        for (const n of names) env[n] = (rand() * 2 - 1) * 4;
        if ('A' in env && 'B' in env) {
          let guard = 0;
          while (Math.abs(env.A) < 1e-6 && Math.abs(env.B) < 1e-6 && guard++ < 10) {
            env.A = (rand() * 2 - 1) * 4;
          }
        }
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
  const ids = law.derive.filter(s => s.kind === 'identity');
  const last = ids[ids.length - 1];
  if (!last) throw new Error(`法则「${law.zh}」的 derive 里没有可验证的等式步`);

  // 走一遍 define，把中间量填进 env —— 最后一步用到了它们。
  const env = bindSymbols(law.symbols, bind);
  for (const st of law.derive) {
    if (st.kind === 'define') env[st.name] = evalExpr(st.expr, env);
  }
  const fast = evalExpr(law.calc, env);
  const slow = evalExpr(last.lhs, env);
  const ok = Math.abs(fast - slow) <= tol * Math.max(1, Math.abs(fast), Math.abs(slow));
  return { fast, slow, ok, steps };
}

export const CALC_FNS = ['abs', 'sqrt', 'min', 'max'];
