/* lib/proc/interp.mjs —— 过程通道解释器
 *
 * P1（2026-11-26）：set / if / while / return 四个算子。义原层第一次能「做」事。
 * P2（2026-11-26）：加 for / foreach / break / continue / call / 列表。
 * P3（2026-11-26）：加字符串、字典。补 concat / push 两个构造算子。
 *
 * 三条设计原则，改代码前先看：
 *   ① 过程是数据，不是代码字符串。这里解释的是 JSON，不是 eval ——
 *      过程必须是数据，才能被检查、比较、验证、优化。这四件事正是闭环要的。
 *   ② 执行必须产出轨迹。轨迹是验证的唯一手段，也是防作弊的线 ——
 *      义原里写了几步就得跑几步，偷偷调 JS 循环会让步数塌下来。
 *   ③ 不做图灵完备。每加一个构造都要问：不加这个，哪道题跑不了。
 *
 * 和现有层的关系：表达式求值不自己实现，靠 opts.evalExpr 注入（一般是
 *   sememe_calc 的 evalExprExact）。让这个文件反过来 import sememe_calc
 *   会形成循环依赖 —— sememe_calc 被 18 个文件依赖，不能有反向边。
 *
 * 求值器不认的构造在这里补：mod、六种比较、列表下标、len、floor、has。
 *   补法是「预处理成数字字面量再交给求值器」，不是重写一个求值器。
 *
 * ★ 值域的四分法（P3 的核心约束，加新类型前先想清楚这条）：
 *     数字 / 根式（R）  —— 能进表达式，参与算术
 *     列表             —— 能进表达式，但只能以 A[i] 的形式，且元素必须是整数
 *     字符串           —— 不能进表达式，只能在「值位置」整体取
 *     字典             —— 同上
 *   为什么字符串不能进表达式：求值器只认数字和根式，字符串拼回表达式
 *   没有合法形式（'a' 会被当成未绑定符号）。所以 s[i] 只能整体出现在
 *   evalVal 位置，不能写 s[i] + 1。
 *   列表之所以能进，是因为元素限定整数，拼成 (3) 精度无损。
 */

import { R, rToNum, rStr } from '../../school_trig.js';

/** 印一个值。字符串带单引号、字典带花括号 —— 让人一眼看出类型。 */
function show(v) {
  if (typeof v === 'string') return "'" + v + "'";
  if (Array.isArray(v)) return '[' + v.map(show).join(', ') + ']';
  if (v instanceof Map) {
    const parts = [];
    for (const [k, x] of v) parts.push(`${k}: ${show(x)}`);
    return '{' + parts.join(', ') + '}';
  }
  if (v && Array.isArray(v.terms)) return rStr(v);
  if (v && v.t === 'inert') return '(符号值)';
  if (typeof v === 'number') return String(v);
  return String(v);
}

const isStr = (v) => typeof v === 'string';
const isDict = (v) => v instanceof Map;

/** 字典的键统一成字符串。d[1] 和 d['1'] 是同一个键 —— 不做多态键，那是另一套语义。 */
function dictKey(v, where) {
  if (typeof v === 'string') return v;
  if (Array.isArray(v) || v instanceof Map) {
    throw new Error(`${where}：字典键不能是${Array.isArray(v) ? '列表' : '字典'} —— 键只能是字符串或整数`);
  }
  const n = numOf(v, where);
  if (!Number.isInteger(n)) {
    throw new Error(`${where}：字典键 ${show(v)} 不是整数 —— 键只能是字符串或整数`);
  }
  return String(n);
}

/** 转成数值。列表、字符串、字典都算「不是数值」。 */
function numOf(v, where) {
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) throw new Error(`${where}：值 ${v} 不是有限数，没法比较`);
    return v;
  }
  if (typeof v === 'string') {
    throw new Error(`${where}：'${v}' 是字符串，不能当数值用 —— ` +
      `取单个字符用 s[i]，取长度用 len(s)，拼接用 concat 算子`);
  }
  if (Array.isArray(v)) {
    throw new Error(`${where}：${show(v)} 是列表，不能当数值用 —— ` +
      `取元素用 A[i]，取长度用 len(A)`);
  }
  if (v instanceof Map) {
    throw new Error(`${where}：${show(v)} 是字典，不能当数值用 —— ` +
      `取值用 d[键]，取键数用 len(d)，判存在用 has(d, 键)`);
  }
  const n = rToNum(v);
  if (n === null || !Number.isFinite(n)) {
    throw new Error(`${where}：${show(v)} 不是一个数值，不能比较、取模或当下标 —— ` +
      `它可能是符号值（asin(1/3) 这类），或者某个变量没绑定`);
  }
  return n;
}

/** 转成整数。下标、循环端点、floor 的结果都要过这一关。 */
function asInt(v, where) {
  const n = numOf(v, where);
  if (!Number.isInteger(n)) {
    throw new Error(`${where}：${show(v)} 不是整数，不能当下标或循环端点 —— ` +
      `要在下标位置除得尽，用 floor(...) 包一层`);
  }
  return n;
}

/** 把一个值拼回表达式字符串时用。只收整数：非整数拼回去会丢精度。 */
function lit(v, where) {
  const n = numOf(v, where);
  if (!Number.isInteger(n)) {
    throw new Error(`${where}：元素 ${show(v)} 不是整数 —— ` +
      `列表元素限定整数，因为下标取值要拼回表达式字符串，非整数会丢精度。` +
      `要拿非整数，先 set x = A[i]（值位置不受这条限制）`);
  }
  /* 加括号：元素可能是负数，拼成 2*-3 求值器不认。 */
  return '(' + n + ')';
}

/** 按顶层分隔符拆字符串，跟踪 () [] {} 三种深度。 */
function splitTop(s, sep = ',') {
  const out = [];
  let d = 0, cur = '';
  for (const c of String(s)) {
    if (c === '(' || c === '[' || c === '{') d++;
    else if (c === ')' || c === ']' || c === '}') d--;
    if (c === sep && d === 0) { out.push(cur); cur = ''; continue; }
    cur += c;
  }
  out.push(cur);
  return out.map((x) => x.trim()).filter((x) => x !== '');
}


/** 配平扫描：从 open 位置往后找到配对的闭括号，返回闭括号下标；配不平返回 -1。 */
function matchBracket(s, start, open, close) {
  let d = 1;
  for (let j = start; j < s.length; j++) {
    if (s[j] === open) d++;
    else if (s[j] === close) { d--; if (d === 0) return j; }
  }
  return -1;
}

/** 整个表达式就是一个取值表达式 name[...] 时返回 {name, inner}，否则 null。
 *
 *  evalVal 靠它把字符串 / 字典 / 列表的取值从算术里剥出来：
 *    s[0] == 'a'  —— s[0] 是整体，走这里
 *    A[0] + 1     —— A[0] 是子表达式，走 preIndex 拼数字
 */
function parseIndexExpr(s) {
  const m = String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\[/);
  if (!m) return null;
  const start = m[0].length;
  const j = matchBracket(s, start, '[', ']');
  if (j < 0) return null;
  if (j !== s.length - 1) return null;
  return { name: m[1], inner: s.slice(start, j) };
}

/** 按名字取一个元素。列表按整数下标、字符串按字符下标、字典按键。 */
function indexGet(name, idxExpr, env, where, EV) {
  if (!(name in env)) {
    throw new Error(`${where}：${name} 没有绑定 —— 检查拼写，或者它还没被赋值`);
  }
  const box = env[name];

  if (Array.isArray(box)) {
    const iv = asInt(evalNum(idxExpr, env, where, EV), where);
    if (iv < 0 || iv >= box.length) {
      throw new Error(`${where}：${name}[${iv}] 越界 —— 列表长度 ${box.length}（下标从 0 开始）`);
    }
    return box[iv];
  }

  if (isStr(box)) {
    const iv = asInt(evalNum(idxExpr, env, where, EV), where);
    if (iv < 0 || iv >= box.length) {
      throw new Error(`${where}：${name}[${iv}] 越界 —— 字符串长度 ${box.length}（下标从 0 开始）`);
    }
    return box[iv];
  }

  if (isDict(box)) {
    const k = dictKey(evalVal(idxExpr, env, where, EV), where);
    if (!box.has(k)) {
      throw new Error(`${where}：字典 ${name} 里没有键 ${JSON.stringify(k)} —— ` +
        `取之前先用 has(${name}, ${JSON.stringify(k)}) 判一下，或者检查键拼写`);
    }
    return box.get(k);
  }

  throw new Error(`${where}：${name} 不是列表、字符串或字典 —— 当前是 ${show(box)}`);
}

/** 把求值器不认的构造预处理成数字字面量：A[i]、len(x)、floor(...)、has(d, k)。
 *
 *  为什么不改造 evalExprExact：它已经被 18 个文件依赖，加列表下标进去等于让
 *  每个调用方都背上列表语义。过程通道需要的东西在过程通道里补。
 *  替换成整数字面量是安全的 —— 整数精度无损。
 *
 *  ★ 只有列表能走这条路。字符串和字典的取值结果不是整数，拼回表达式没有
 *    合法形式，所以它们只能整体出现在 evalVal 位置（parseIndexExpr 拦在前面）。
 */
function preIndex(s, env, where, EV) {
  let out = String(s);
  for (let guard = 0; guard < 500; guard++) {
    let hit = false;

    /* ① len(名字) —— 列表、字符串、字典都能量 */
    const lm = out.match(/\blen\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/);
    if (lm) {
      const box = env[lm[1]];
      let n = null;
      if (Array.isArray(box)) n = box.length;
      else if (isStr(box)) n = box.length;
      else if (isDict(box)) n = box.size;
      if (n === null) {
        throw new Error(`${where}：len(${lm[1]}) 里的 ${lm[1]} 不是列表、字符串或字典 —— ` +
          `当前是 ${show(box)}`);
      }
      out = out.slice(0, lm.index) + '(' + n + ')' + out.slice(lm.index + lm[0].length);
      hit = true;
    }

    /* ② has(字典, 键) —— 键存在给 1，不存在给 0。
     *   不返回布尔：过程通道只有数字，条件靠比较算，跟 coprime 返回 1/0 一致。 */
    if (!hit) {
      const hm = out.match(/\bhas\s*\(/);
      if (hm) {
        const start = hm.index + hm[0].length;
        const j = matchBracket(out, start, '(', ')');
        if (j < 0) throw new Error(`${where}：表达式「${s}」里 has( 的括号没配平`);
        const args = splitTop(out.slice(start, j));
        if (args.length !== 2) {
          throw new Error(`${where}：has 要两个参数 has(字典, 键)，这里是 ${args.length} 个`);
        }
        const box = env[String(args[0]).trim()];
        if (!isDict(box)) {
          throw new Error(`${where}：has 的第一个参数要是字典变量，` +
            `${args[0]} 当前是 ${show(box)}`);
        }
        const k = dictKey(evalVal(args[1], env, where, EV), where);
        out = out.slice(0, hm.index) + '(' + (box.has(k) ? 1 : 0) + ')' + out.slice(j + 1);
        hit = true;
      }
    }

    /* ③ floor(表达式) —— 二分查找要 mid = floor((lo+hi)/2) */
    if (!hit) {
      const fm = out.match(/\bfloor\s*\(/);
      if (fm) {
        const start = fm.index + fm[0].length;
        const j = matchBracket(out, start, '(', ')');
        if (j < 0) throw new Error(`${where}：表达式「${s}」里 floor( 的括号没配平`);
        const inner = out.slice(start, j);
        const v = Math.floor(numOf(evalNum(inner, env, where, EV), where));
        out = out.slice(0, fm.index) + '(' + v + ')' + out.slice(j + 1);
        hit = true;
      }
    }

    /* ④ 名字[表达式] —— 列表和字典能在这里展开成数字（值必须是整数），
     *   字符串不行：字符拼回表达式没有合法形式。 */
    if (!hit) {
      const im = out.match(/([A-Za-z_][A-Za-z0-9_]*)\s*\[/);
      if (im) {
        const start = im.index + im[0].length;
        const j = matchBracket(out, start, '[', ']');
        if (j < 0) throw new Error(`${where}：表达式「${s}」里的方括号没配平`);
        const inner = out.slice(start, j);
        const box = env[im[1]];

        if (Array.isArray(box)) {
          const iv = asInt(evalNum(inner, env, where, EV), where);
          if (iv < 0 || iv >= box.length) {
            throw new Error(`${where}：${im[1]}[${iv}] 越界 —— 列表长度 ${box.length}（下标从 0 开始）`);
          }
          out = out.slice(0, im.index) + lit(box[iv], `${where}：${im[1]}[${iv}]`) + out.slice(j + 1);
          hit = true;
        } else if (isDict(box)) {
          /* 字典值能进算术，前提是整数 —— 跟列表同一条理由：拼回去不能丢精度。 */
          const k = dictKey(evalVal(inner, env, where, EV), where);
          if (!box.has(k)) {
            throw new Error(`${where}：字典 ${im[1]} 里没有键 ${JSON.stringify(k)} —— ` +
              `取之前先用 has(${im[1]}, ${JSON.stringify(k)}) 判一下`);
          }
          out = out.slice(0, im.index) +
            lit(box.get(k), `${where}：${im[1]}[${JSON.stringify(k)}]`) + out.slice(j + 1);
          hit = true;
        } else {
          const kind = isStr(box) ? '字符串' : `（${show(box)}）`;
          throw new Error(`${where}：${im[1]}[...] 里的 ${im[1]} 是${kind}，` +
            `取出来的值不能参与算术运算 —— 要单独取：set x = ${im[1]}[...]`);
        }
      }
    }

    if (!hit) return out;
  }
  throw new Error(`${where}：表达式「${s}」的下标/长度嵌套太深，可能是自己套自己`);
}

/** 表达式里有没有把列表 / 字符串 / 字典当数值用。
 *
 *  只在求值器已经失败之后才调 —— 拿它当预检会误报：
 *  变量叫 x 的时候，exp(x) 里的 x 会被当成裸用。
 *  求值成功就说明没裸用，求值失败再查，查出来才是真裸用。
 */
function checkBareContainer(s, env, where) {
  for (const [k, v] of Object.entries(env)) {
    const kind = Array.isArray(v) ? '列表' : isStr(v) ? '字符串' : isDict(v) ? '字典' : null;
    if (!kind) continue;
    const re = new RegExp(`(^|[^A-Za-z0-9_])${k}([^A-Za-z0-9_]|$)`);
    if (!re.test(s)) continue;
    const hint = kind === '列表'
      ? `列表要用 ${k}[i] 取元素，或者用 len(${k}) 取长度`
      : kind === '字符串'
        ? `字符串要用 ${k}[i] 取字符，len(${k}) 取长度，拼接用 concat 算子`
        : `字典要用 ${k}[键] 取值，len(${k}) 取键数，判存在用 has(${k}, 键)`;
    throw new Error(`${where}：表达式「${s}」里把${kind} ${k} 当数值用了 —— ${hint}`);
  }
}

/** 求一个数值。 */
function evalNum(expr, env, where, EV) {
  /* `mod` 关键字换成 `%`，交给求值器算。
   *
   * 为什么不再自己拆顶层 mod：优先级会拆错。
   *   a + b mod c 该是 a + (b mod c)，按「顶层 mod」拆成 (a+b) mod c ——
   *   不报错、值错，是那种最难查的 bug。求值器的 parseTerm 里 % 和 * / 同级，
   *   优先级天然对，没必要在外面重造一遍。
   *
   * 边界检查照旧：`model`、`amodb` 里的 mod 不是取模，前后必须是分隔符。 */
  const s = preIndex(String(expr), env, where, EV)
    .replace(/(^|[^A-Za-z0-9_])mod(?![A-Za-z0-9_])/g, '$1%');

  try {
    return EV(s, env);
  } catch (e) {
    checkBareContainer(s, env, where);
    throw new Error(`${where}：${e.message}`);
  }
}

/** 求一个值：数字、根式、列表、字符串、字典都可能。 */
function evalVal(expr, env, where, EV) {
  const s = String(expr).trim();
  if (s === '') throw new Error(`${where}：表达式是空的`);

  /* 列表字面量 [1, 2, 3] */
  if (s.startsWith('[')) {
    if (!s.endsWith(']')) throw new Error(`${where}：列表字面量「${s}」没有闭合`);
    return splitTop(s.slice(1, -1)).map((p, i) => evalVal(p, env, `${where}[${i}]`, EV));
  }

  /* 字典字面量 {a: 1, b: 2} —— 键不写引号，值可以是任何值 */
  if (s.startsWith('{')) {
    if (!s.endsWith('}')) throw new Error(`${where}：字典字面量「${s}」没有闭合`);
    const m = new Map();
    for (const seg of splitTop(s.slice(1, -1))) {
      const ci = seg.indexOf(':');
      if (ci < 0) {
        throw new Error(`${where}：字典字面量里的「${seg}」没有冒号 —— 要写成 键: 值`);
      }
      let k = seg.slice(0, ci).trim();
      if ((k.startsWith("'") && k.endsWith("'")) || (k.startsWith('"') && k.endsWith('"'))) {
        k = k.slice(1, -1);
      }
      m.set(k, evalVal(seg.slice(ci + 1), env, `${where}.${k}`, EV));
    }
    return m;
  }

  /* 字符串字面量 'abc' / "abc" */
  if (s.length >= 2 &&
      ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"')))) {
    return s.slice(1, -1);
  }

  /* 纯变量名：是什么就返回什么，不转数值 */
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(s) && s in env) return env[s];

  /* 整体就是一个取值表达式：s[0] / d[键] / A[i] —— 直接返回原生值，不拼表达式 */
  const ix = parseIndexExpr(s);
  if (ix) return indexGet(ix.name, ix.inner, env, where, EV);

  return evalNum(s, env, where, EV);
}

const CMP = /^(.+?)\s*(==|!=|<=|>=|<|>)\s*(.+)$/;

/** 求一个条件。不支持 and / or —— 真需要的时候用嵌套 if。 */
function evalCond(cond, env, where, EV) {
  const s = String(cond).trim();

  /* 逻辑连接词先拦 —— 放在比较拆解之前，否则 `n > 0 and n < 10` 会被拆成
   *   左 n、右 `0 and n < 10`，错误信息变成「表达式没读完」，指不到真问题。 */
  if (/\b(and|or|not)\b/.test(s)) {
    throw new Error(`${where}：条件「${s}」里用了 and / or / not —— ` +
      `暂不支持逻辑连接词（需要就用嵌套 if）`);
  }

  const m = s.match(CMP);
  if (!m) {
    /* 没有比较运算：把整个表达式当数值求，非零为真。
     *   has(d, c) 这种预处理函数返回 1/0，可以直接当条件写 —— 否则每条都得
     *   写成 has(d, c) == 1，噪音。 */
    const v = numOf(evalNum(s, env, where, EV), where);
    return Math.abs(v) > 1e-12;
  }

  const l = evalVal(m[1], env, where, EV);  const r = evalVal(m[3], env, where, EV);

  /* 字符串比较：字典序。两侧都得是字符串 —— 拿字符串和数字比是写错了，不猜意图。 */
  const ls = isStr(l), rs = isStr(r);
  if (ls || rs) {
    if (!ls || !rs) {
      throw new Error(`${where}：条件「${s}」两侧类型不同 —— ` +
        `左边是${ls ? '字符串' : '数值'}，右边是${rs ? '字符串' : '数值'}，不能比较`);
    }
    switch (m[2]) {
      case '==': return l === r;
      case '!=': return l !== r;
      case '<': return l < r;
      case '<=': return l <= r;
      case '>': return l > r;
      case '>=': return l >= r;
      default: throw new Error(`${where}：没见过的比较运算 ${m[2]}`);
    }
  }

  if (Array.isArray(l) || Array.isArray(r)) {
    throw new Error(`${where}：条件「${s}」里拿列表整体比大小 —— ` +
      `列表只能取元素（A[i]）或取长度（len(A)），不能整体比`);
  }
  if (isDict(l) || isDict(r)) {
    throw new Error(`${where}：条件「${s}」里拿字典比大小 —— ` +
      `字典只能取值（d[键]）、取键数（len(d)）、判存在（has(d, 键)），不能整体比`);
  }

  const ln = numOf(l, where);
  const rn = numOf(r, where);
  switch (m[2]) {
    case '==': return Math.abs(ln - rn) < 1e-12;
    case '!=': return Math.abs(ln - rn) >= 1e-12;
    case '<': return ln < rn - 1e-12;
    case '<=': return ln <= rn + 1e-12;
    case '>': return ln > rn + 1e-12;
    case '>=': return ln >= rn - 1e-12;
    default: throw new Error(`${where}：没见过的比较运算 ${m[2]}`);
  }
}

/** 一条过程的执行体。call 算子递归调它，共用同一个 ctx ——
 *  trace 和 steps 要跨层累计，不然递归的步数统计不出来。 */
function execProc(law, bind, ctx) {
  const EV = ctx.evalExpr;
  const D = (law && law.def) || {};
  const name = (law && law.zh) || '(无名过程)';
  const key = (law && law.key) || name;

  if (ctx.depth >= ctx.maxDepth) {
    throw new Error(`法则「${name}」调用层数超过 ${ctx.maxDepth} —— 疑似无限递归。\n` +
      `  检查递归的终止条件：是不是某个分支没走到 return，或者参数没有向终止条件靠近。`);
  }
  ctx.depth++;
  /* 每层调用占 2 格缩进：外层从 0 起，第一层 call 进子过程从 2 起。 */
  const base = (ctx.depth - 1) * 2;

  const conv = (e) => String(e).replace(/\?([A-Za-z_][A-Za-z0-9_]*)/g, '$1');

  /* 数值统一成根式（R）。外部传进来的可能是裸 number —— 过程通道里的数值
   *   一律是 R，不然 evalVal 的「变量名直接返回」会把裸 number 透出去，
   *   调用方拿到 rToNum(number) = null，看起来像过程返回了空值。
   *   列表和字典递归处理，元素 / 值也统一。字符串原样。 */
  const wrap = (v) => {
    if (typeof v === 'number') return R([{ coef: v, k: 1 }]);
    if (Array.isArray(v)) {
      /* 原地包装，不 map 出新数组 —— 过程对列表是原地改的（冒泡排序的
       *   「原地性」是算法本身的性质），拷贝一份等于把这条性质悄悄抹掉。 */
      for (let i = 0; i < v.length; i++) v[i] = wrap(v[i]);
      return v;
    }
    if (v instanceof Map) {
      const m = new Map();
      for (const [k, x] of v) m.set(k, wrap(x));
      return m;
    }
    return v;
  };

  const params = D.params || [];
  const env = {};
  const miss = [];
  for (const p of params) {
    if (bind[p] === undefined || bind[p] === null) miss.push(p);
  }
  if (miss.length) {
    throw new Error(`法则「${name}」缺参数：${miss.join('、')} —— ` +
      `这条过程需要 ${params.join('、')}`);
  }
  /* bind 里除 params 之外的键也注入。params 声明的是「必须给的」，
   *   不是「只能给这些」—— 中学过程常有可选输入（比如给一个已知的长度，
   *   省掉重复算）。拼错参数名时真正的参数仍然缺，照样报错，所以不会掩盖错误。 */
  for (const [k, v] of Object.entries(bind || {})) {
    if (v === undefined || v === null) continue;
    env[k] = wrap(v);
  }

  let ret = undefined;
  let hasRet = false;

  const envStr = () => Object.entries(env)
    .map(([k, v]) => `${k}=${show(v)}`).join('  ') || '(空)';

  function tick(op, depth, note) {
    ctx.steps++;
    if (ctx.steps > ctx.maxSteps) {
      throw new Error(
        `法则「${name}」跑了 ${ctx.maxSteps} 步还没停 —— 疑似死循环。\n` +
        `  最后执行到：${note}\n` +
        `  当前变量：${envStr()}\n` +
        `  检查循环条件里的变量有没有在循环体里被改。`);
    }
    ctx.trace.push({ n: ctx.steps, proc: key, depth, op, note });
  }

  /* init：按顺序求值，后面的能用前面刚设的。数字、列表、字符串、字典都行。 */
  for (const [k, e] of Object.entries(D.init || {})) {
    env[k] = evalVal(conv(e), env, `init.${k}`, EV);
    tick('init', base, `${k} = ${show(env[k])}`);
  }

  /* run 返回信号：'' 正常往下走 / 'break' / 'continue' / 'return'。 */
  function run(list, depth, path) {
    if (!Array.isArray(list)) {
      throw new Error(`法则「${name}」的 ${path} 不是一个步骤数组 —— 检查义原的 def.steps`);
    }
    for (let idx = 0; idx < list.length; idx++) {
      if (hasRet) return 'return';
      const st = list[idx] || {};
      const at = `${path}[${idx}]`;
      switch (st.op) {

        /* 赋值。三种形态：
         *   x = expr        普通变量
         *   A[i] = expr     列表下标（越界报错，不自动扩容）
         *   d[键] = expr    字典写入（键不存在就新建）
         * 字符串不可变，s[i] = ... 直接报错。 */
        case 'set': {
          if (!st.var) throw new Error(`法则「${name}」的 ${at} 是 set 但没写 var`);
          const m = String(st.var).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\[(.+)\]$/);
          if (m) {
            if (!(m[1] in env)) {
              throw new Error(`${at}：${m[1]} 没有绑定 —— 先给它赋一个空列表 [] 或空字典 {}`);
            }
            const box = env[m[1]];
            const v = evalVal(conv(st.expr), env, at, EV);

            if (Array.isArray(box)) {
              const iv = asInt(evalNum(conv(m[2]), env, at, EV), at);
              if (iv < 0 || iv >= box.length) {
                throw new Error(`${at}：${m[1]}[${iv}] 越界 —— 列表长度 ${box.length}（下标从 0 开始）。` +
                  `要往后加元素用 push 算子`);
              }
              if (Array.isArray(v)) throw new Error(`${at}：不能把整个列表塞进 ${st.var}`);
              box[iv] = v;
              tick('set', depth, `${m[1]}[${iv}] = ${show(v)}`);
              break;
            }

            if (isDict(box)) {
              const k = dictKey(evalVal(conv(m[2]), env, at, EV), at);
              box.set(k, v);
              tick('set', depth, `${m[1]}[${JSON.stringify(k)}] = ${show(v)}`);
              break;
            }

            if (isStr(box)) {
              throw new Error(`${at}：${m[1]} 是字符串，不能改单个字符 —— ` +
                `字符串是不可变的，要改就拼一个新的（用 concat 算子）`);
            }

            throw new Error(`${at}：${m[1]}[...] 里的 ${m[1]} 不是列表或字典 —— 当前是 ${show(box)}`);
          }
          const v = evalVal(conv(st.expr), env, at, EV);
          env[st.var] = v;
          tick('set', depth, `${st.var} = ${show(v)}`);
          break;
        }

        /* 字符串拼接：var = parts 依次连起来。数字和根式自动印成文本。
         *   为什么单开一个算子而不让 + 兼做拼接：+ 在求值器里是数值加法，
         *   让它按类型分派等于把「类型」这个决定塞进表达式语法里，
         *   而过程是数据，类型决定应该写在算子里。 */
        case 'concat': {
          if (!st.var) throw new Error(`法则「${name}」的 ${at} 是 concat 但没写 var`);
          if (!Array.isArray(st.parts)) {
            throw new Error(`法则「${name}」的 ${at} 的 concat 要写 parts 数组，比如 ["s", "x"]`);
          }
          const segs = st.parts.map((p, i) => {
            const v = evalVal(conv(p), env, `${at}.parts[${i}]`, EV);
            if (isStr(v)) return v;
            if (Array.isArray(v) || isDict(v)) {
              throw new Error(`${at}.parts[${i}]：不能把${Array.isArray(v) ? '列表' : '字典'}拼进字符串 —— ` +
                `用 ${st.parts[i]}[i] 取元素再拼`);
            }
            return show(v);
          });
          env[st.var] = segs.join('');
          tick('concat', depth, `${st.var} = ${show(env[st.var])}`);
          break;
        }

        /* 列表追加。用 push 而不是 set A[len(A)] = x —— 后者要人自己算下标，
         *   而且看着像 C 的数组扩容，会让人以为列表能随机位置扩容。 */
        case 'push': {
          if (!st.list) throw new Error(`法则「${name}」的 ${at} 是 push 但没写 list`);
          const arr = env[st.list];
          if (!Array.isArray(arr)) {
            throw new Error(`${at}：push 的 list 要是列表变量，${st.list} 当前是 ${show(arr)}`);
          }
          const v = evalVal(conv(st.expr), env, at, EV);
          arr.push(v);
          tick('push', depth, `${st.list} 追加 ${show(v)}（现在 ${arr.length} 个）`);
          break;
        }

        case 'if': {
          const ok = evalCond(conv(st.cond), env, at, EV);
          const branch = ok ? (st.then || []) : (st.else || []);
          tick('if', depth, `${st.cond} ${ok ? '成立' : '不成立'} → ${ok ? 'then' : 'else'}`);
          const sig = run(branch, depth + 1, at + (ok ? '.then' : '.else'));
          if (sig) return sig;
          break;
        }

        case 'while': {
          let rounds = 0;
          let broke = false;
          while (evalCond(conv(st.cond), env, at, EV)) {
            rounds++;
            tick('while', depth, `第 ${rounds} 轮，${st.cond} 成立 → 进入`);
            const sig = run(st.body || [], depth + 1, at + '.body');
            if (sig === 'return') return 'return';
            /* break 只跳出**本层**循环，然后继续执行 while 之后的语句。
             *
             *   原来这里写的是 return ''，等于把整个过程的语句序列截断了 ——
             *   插入排序「while 往前找位置」后面紧跟 `set A[j+1] = k`，
             *   一 break 就把这句吞掉，k 永远放不回去，数组变成一堆重复值。
             *   这类 bug 不报错、只错值，是最难查的那种。 */
            if (sig === 'break') {
              tick('while', depth, `break → 提前退出（共 ${rounds} 轮）`);
              broke = true;
              break;
            }
          }
          if (!broke) tick('while', depth, `${st.cond} 不成立 → 退出（共 ${rounds} 轮）`);
          break;
        }

        /* 计数循环。端点在进入时算一次 —— 这是「重复 n 次」的语义，
         *   不是 C 的 for（C 的每次迭代都重算条件）。改端点要看循环变量的话，
         *   用 while 自己写。 */
        case 'for': {
          if (!st.var) throw new Error(`法则「${name}」的 ${at} 是 for 但没写 var`);
          if (st.from === undefined || st.to === undefined) {
            throw new Error(`法则「${name}」的 ${at} 的 for 要同时写 from 和 to`);
          }
          const from = asInt(evalNum(conv(st.from), env, at + '.from', EV), at + '.from');
          const to = asInt(evalNum(conv(st.to), env, at + '.to', EV), at + '.to');
          if (to < from) { tick('for', depth, `${from}..${to} 是空区间 → 跳过`); break; }
          let rounds = 0;
          let broke = false;
          for (let i = from; i <= to; i++) {
            rounds++;
            env[st.var] = R([{ coef: i, k: 1 }]);
            tick('for', depth, `${st.var} = ${i}（第 ${rounds}/${to - from + 1} 轮）`);
            const sig = run(st.body || [], depth + 1, at + '.body');
            if (sig === 'return') return 'return';
            if (sig === 'break') {
              tick('for', depth, `break → 提前退出（共 ${rounds} 轮）`);
              broke = true;
              break;
            }
          }
          if (!broke) tick('for', depth, `${from}..${to} 跑完（共 ${rounds} 轮）`);
          break;
        }

        /* 遍历。长度 / 键集在进入时定死 —— body 里改容器不会让循环跑不完。
         *   列表遍历元素、字符串遍历字符、字典遍历键（按插入顺序）。 */
        case 'foreach': {
          if (!st.var) throw new Error(`法则「${name}」的 ${at} 是 foreach 但没写 var`);
          if (!st.in) throw new Error(`法则「${name}」的 ${at} 是 foreach 但没写 in`);
          const box = env[st.in];
          let seq;
          if (Array.isArray(box)) seq = box.slice();
          else if (isStr(box)) seq = [...box];
          else if (isDict(box)) seq = [...box.keys()];
          else {
            throw new Error(`${at}：foreach 的 in 要是列表、字符串或字典变量，` +
              `${st.in} 当前是 ${show(box)}`);
          }
          const n0 = seq.length;
          const what = isDict(box) ? '个键' : isStr(box) ? '个字符' : '个元素';
          let rounds = 0;
          let broke = false;
          for (let i = 0; i < n0; i++) {
            rounds++;
            env[st.var] = seq[i];
            tick('foreach', depth, `${st.var} = ${show(seq[i])}（第 ${rounds}/${n0} ${what}）`);
            const sig = run(st.body || [], depth + 1, at + '.body');
            if (sig === 'return') return 'return';
            if (sig === 'break') {
              tick('foreach', depth, `break → 提前退出（共 ${rounds} 个）`);
              broke = true;
              break;
            }
          }
          if (!broke) tick('foreach', depth, `${st.in} 遍历完（共 ${rounds} ${what}）`);
          break;
        }

        case 'break':
          tick('break', depth, '跳出最内层循环');
          return 'break';

        case 'continue':
          tick('continue', depth, '进入下一轮');
          return 'continue';

        /* 调用另一条过程。义原 key 就是函数名。 */
        case 'call': {
          if (!st.var) throw new Error(`法则「${name}」的 ${at} 是 call 但没写 var`);
          if (!st.proc) throw new Error(`法则「${name}」的 ${at} 是 call 但没写 proc`);
          const target = ctx.lookupProc(st.proc);
          if (!target) {
            throw new Error(`法则「${name}」的 ${at} 要调用「${st.proc}」，` +
              `但过程注册表里没有这条 —— 检查 key 拼写，或者调用方有没有 setProcLaws()`);
          }
          const sub = {};
          for (const [k, e] of Object.entries(st.args || {})) {
            sub[k] = evalVal(conv(e), env, `${at}.args.${k}`, EV);
          }
          const argStr = Object.entries(sub).map(([k, v]) => `${k}=${show(v)}`).join(', ');
          tick('call', depth, `→ ${st.proc}(${argStr})`);
          const v = execProc(target, sub, ctx);
          env[st.var] = v;
          tick('call', depth, `← ${st.proc} = ${show(v)}`);
          break;
        }

        case 'return': {
          const v = evalVal(conv(st.expr), env, at, EV);
          tick('return', depth, `${st.expr} = ${show(v)}`);
          ret = v;
          hasRet = true;
          return 'return';
        }

        default:
          throw new Error(`法则「${name}」的 ${at} 用了还不支持的算子「${st.op}」—— ` +
            `现在有 set / concat / push / if / while / for / foreach / break / continue / call / return`);
      }
    }
    return '';
  }

  try {
    const sig = run(D.steps || [], base, 'steps');
    if (sig === 'break' || sig === 'continue') {
      throw new Error(`法则「${name}」的最外层出现了 ${sig} —— ` +
        `break / continue 只能写在循环体里`);
    }
    if (!hasRet) {
      throw new Error(`法则「${name}」跑完了但没有 return —— ` +
        `过程要给出结果，最后一步应该是 { op:'return', expr:... }`);
    }
    return ret;
  } finally {
    ctx.depth--;
  }
}

/** 跑一条过程法则。返回 { value, trace, steps }。
 *
 *  opts.evalExpr   必填，表达式求值器（一般是 evalExprExact）
 *  opts.lookupProc 可选，按义原 key 查另一条过程法则（call 算子用）
 *  opts.maxDepth   可选，调用层数上限，默认 200（防无限递归）
 */
export function runProcedure(law, bind = {}, opts = {}) {
  const EV = opts.evalExpr;
  if (typeof EV !== 'function') {
    throw new Error(`法则「${law && law.zh}」走 procedure 通道，但没有求值器 —— ` +
      `calcLaw 要传 opts.evalExpr（一般是 evalExprExact）`);
  }

  const D = (law && law.def) || {};
  const ctx = {
    trace: [],
    steps: 0,
    maxSteps: D.maxSteps || 10000,
    evalExpr: EV,
    lookupProc: opts.lookupProc || (() => null),
    maxDepth: opts.maxDepth || 200,
    depth: 0,
  };

  const value = execProc(law, bind, ctx);
  return { value, trace: ctx.trace, steps: ctx.steps };
}

export { formatTrace, toMermaid } from './trace.mjs';
