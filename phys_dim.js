/**
 * 量纲推理 —— 从公式结构推「哪些符号是同一类量」
 *
 * 为什么需要这一层
 * ────────────────
 * 世界层（world_phys.js）解决了「E3 和 E2 能不能共存」，但没解决
 * 「这次谁当 E_m、谁当 E_n」。跃迁法则是 `dE = E_m − E_n`，要两个**不同名字**
 * 的符号位，而 E1/E2/E3 的 out 都是 `E_n` —— 一个符号位装不下两个角色。
 *
 * 上一版让人写 `roles: { E_m: 'E_n' }`。这是把引擎该干的活推给人：
 * 每换一条法则就要人配一次，配错了搜索出来的链条看着完全合理，
 * 只是把 E3 减了它自己（ΔE = 0）。**角色分配必须自己算。**
 *
 * 怎么算：公式结构本身就带着同类关系
 * ──────────────────────────────────
 *   E_m − E_n          能相减 ⇒ 同量纲 ⇒ 同类
 *   hp · freq          相乘 ⇒ 不同类（除了乘的是无量纲系数）
 *   N0 · 0.5^(t/T_half)  指数必须无量纲 ⇒ t/T_half 无量纲 ⇒ t 与 T_half 同类
 *   ln(N0/N)           对数参数必须无量纲 ⇒ N0 与 N 同类
 *
 * 所以不需要人给每个符号标量纲。**加减和「必须无量纲的位置」这两条，
 * 已经能把教材里绝大多数同族关系推出来**：
 *   能级族 E_m = E_n = dE、核数族 N = N0、时间族 t = T_half。
 *
 * 推不出来的是什么
 * ────────────────
 * 绝对量纲。`E_ph = hp·freq` 只说明 E_ph 与 hp、freq 都不同类，
 * 推不出「E_ph 是能量」—— 那需要给每个符号标出量纲（J、m/s、kg…），
 * 是另一件事，工作量在给 123 条法则的符号逐个标注上。
 *
 * 这一层只做「同族」（能不能互换），不做「绝对量纲」（是什么量）。
 * 判据就一条：两个符号能不能出现在同一个加减号两边。
 */

/* ══════════ 一、极简表达式解析 ══════════
 * 只认 + - * / ^、括号、数字、标识符、一元负号、函数调用。
 * 不为这个引第三方 parser —— 公式都是单行，语法比正则复杂不到哪去。
 */
export function parseExpr(s) {
  const t = [];
  // 标识符允许带点（block.p）—— 实体属性名要用。
  // 注意：遇到不认识的字符必须抛错，不能 i++ 跳过 ——
  //   跳过会让「block.p」被静默截成「block」，后半截凭空消失，返回一个错值还不报错。
  //   这类静默截断比报错难查得多。
  const re = /\s*(\d+\.?\d*(?:[eE][+-]?\d+)?|[A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)*|[-+*/^(),])/y;
  let i = 0;
  while (i < s.length) {
    re.lastIndex = i;
    const m = re.exec(s);
    if (!m) throw new Error(`表达式里有个不认识的字符「${s.slice(i, i + 1)}」（位置 ${i}）：${s}`);
    t.push(m[1]); i = re.lastIndex;
  }
  let p = 0;
  const peek = () => t[p];
  const eat = (x) => (t[p] === x ? (p++, true) : false);
  function expr() {
    let n = term();
    while (peek() === '+' || peek() === '-') { const op = t[p++]; n = { k: op, a: n, b: term() }; }
    return n;
  }
  function term() {
    let n = unary();
    while (peek() === '*' || peek() === '/') { const op = t[p++]; n = { k: op, a: n, b: unary() }; }
    return n;
  }
  function unary() {
    if (eat('-')) return { k: 'neg', a: unary() };
    return power();
  }
  function power() {
    const n = atom();
    if (eat('^')) return { k: '^', a: n, b: unary() };
    return n;
  }
  function atom() {
    const x = t[p++];
    if (x === '(') { const n = expr(); eat(')'); return n; }
    if (x === undefined) return { k: 'num', v: '0' };
    if (/^\d/.test(x)) return { k: 'num', v: x };
    if (/^[A-Za-z_]/.test(x)) {
      if (peek() === '(') {
        p++;
        const args = [];
        if (peek() !== ')') { args.push(expr()); while (eat(',')) args.push(expr()); }
        eat(')');
        return { k: 'fn', name: x, args };
      }
      return { k: 'sym', v: x };
    }
    return { k: 'num', v: '0' };
  }
  return expr();
}

/* ══════════ 二、并查集 ══════════ */
function makeUF() {
  const P = new Map();
  const find = (x) => {
    if (!P.has(x)) P.set(x, x);
    let r = x;
    while (P.get(r) !== r) r = P.get(r);
    while (P.get(x) !== r) { const n = P.get(x); P.set(x, r); x = n; }
    return r;
  };
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) P.set(ra, rb); };
  return { find, union, all: () => [...P.keys()] };
}

/* ══════════ 三、无量纲判定 ══════════
 * 返回 true / false / undefined（不确定）。
 * 「不确定」必须存在：符号的量纲未知时硬判 true 会把不该同类的量并到一起，
 * 硬判 false 又会漏掉该并的。留 undefined，让调用方决定。
 */
function dimless(n, uf) {
  if (!n) return undefined;
  const both = (a, b, fn) => {
    const x = dimless(a, uf), y = dimless(b, uf);
    return fn(x, y);
  };
  if (n.k === 'num') return true;
  if (n.k === 'neg') return dimless(n.a, uf);
  if (n.k === '+' || n.k === '-') return both(n.a, n.b, (x, y) => (x === true && y === true) ? true : ((x === false || y === false) ? false : undefined));
  if (n.k === '*') return both(n.a, n.b, (x, y) => (x === true && y === true) ? true : ((x === false || y === false) ? false : undefined));
  if (n.k === '/') {
    // 同类相除必然无量纲 —— 这是把并查集的结果反过来用
    if (n.a.k === 'sym' && n.b.k === 'sym' && uf.find(n.a.v) === uf.find(n.b.v)) return true;
    return both(n.a, n.b, (x, y) => (x === true && y === true) ? true : ((x === false || y === false) ? false : undefined));
  }
  if (n.k === '^') {
    // 底无量纲 ⇒ 结果无量纲（指数本身也应当无量纲，由约束规则去推）
    return dimless(n.a, uf) === true ? true : undefined;
  }
  if (n.k === 'fn') {
    // ln / log / exp / sin / cos / tan 的参数必须无量纲；sqrt 不要求
    const needDimless = ['ln', 'log', 'lg', 'exp', 'sin', 'cos', 'tan'];
    if (needDimless.includes(n.name)) return n.args.every(a => dimless(a, uf) === true) ? true : undefined;
    if (n.name === 'sqrt') return dimless(n.args[0], uf);
    return n.args.every(a => dimless(a, uf) === true) ? true : undefined;
  }
  return undefined;
}

/* ══════════ 四、收集同类约束 ══════════ */
function collect(n, out, uf) {
  if (!n) return;
  if (n.k === '+' || n.k === '-') {
    // 加减两端同量纲 —— 这是最硬的一条
    if (n.a.k === 'sym' && n.b.k === 'sym') uf.union(n.a.v, n.b.v);
    if (out && n.a.k === 'sym') uf.union(out, n.a.v);
    if (out && n.b.k === 'sym') uf.union(out, n.b.v);
    collect(n.a, null, uf); collect(n.b, null, uf);
    return;
  }
  if (n.k === '*') {
    // 乘无量纲系数不改变量纲 ⇒ 另一个因子与结果同类
    if (out) {
      if (dimless(n.b, uf) === true && n.a.k === 'sym') uf.union(out, n.a.v);
      if (dimless(n.a, uf) === true && n.b.k === 'sym') uf.union(out, n.b.v);
    }
    collect(n.a, null, uf); collect(n.b, null, uf);
    return;
  }
  if (n.k === '/') {
    if (out && dimless(n.b, uf) === true && n.a.k === 'sym') uf.union(out, n.a.v);
    collect(n.a, null, uf); collect(n.b, null, uf);
    return;
  }
  if (n.k === '^') {
    // 指数必须无量纲 —— 若指数写成 x/y，则 x 与 y 同类
    //   0.5^(t/T_half)：这条规则把 t 和 T_half 连起来，靠别的推不出来
    if (n.b.k === '/' && n.b.a.k === 'sym' && n.b.b.k === 'sym') uf.union(n.b.a.v, n.b.b.v);
    collect(n.a, null, uf); collect(n.b, null, uf);
    return;
  }
  if (n.k === 'fn') {
    // 对数/三角的参数必须无量纲 —— ln(N0/N) 把 N0 和 N 连起来
    const needDimless = ['ln', 'log', 'lg', 'exp', 'sin', 'cos', 'tan'];
    if (needDimless.includes(n.name)) {
      for (const a of n.args) {
        if (a.k === '/' && a.a.k === 'sym' && a.b.k === 'sym') uf.union(a.a.v, a.b.v);
      }
    }
    n.args.forEach(a => collect(a, null, uf));
    return;
  }
  if (n.k === 'neg') { collect(n.a, out, uf); return; }
}

/* ══════════ 五、入口 ══════════ */

/**
 * 从整个义原库推同类关系。
 *
 * 必须全局跑，不能一条法则一条法则跑：
 * `E_n` 在 phys_hydrogen_level 里是输出、在 phys_energy_level_transition 里
 * 和 `E_m` 同类 —— 同名符号天然是同一个节点，跨法则才连得上。
 * 单条法则跑的话，E3（out=E_n）永远填不进 E_m 那个位。
 *
 * 迭代到不动点：先扫一遍建约束，union 会改变「无量纲」的判定结果，
 * 所以要重扫，直到不再产生新的 union。
 */
export function inferFamilies(ENT) {
  const uf = makeUF();
  const items = [];
  for (const k of Object.keys(ENT)) {
    const L = ENT[k];
    if (!L || !String(L.for_calc || '').startsWith('phys_') || !L.calc) continue;
    const c = L.calc;
    const list = typeof c === 'string'
      ? [[L.def && L.def.result, c]]
      : Object.entries(c).flatMap(([kk, v]) =>
          (Array.isArray(v) ? v : [v]).map(x => [kk, typeof x === 'string' ? x : (x && x.expr)]));
    for (const [out, ex] of list) if (typeof ex === 'string') items.push([out, ex]);
  }

  let before = -1, round = 0;
  while (before !== uf.all().length && round < 8) {
    before = uf.all().length;
    for (const [out, ex] of items) {
      let ast;
      try { ast = parseExpr(ex); } catch { continue; }
      collect(ast, out, uf);
    }
    round++;
  }

  const groups = {};
  for (const s of uf.all()) { const r = uf.find(s); (groups[r] = groups[r] || []).push(s); }

  return {
    /** 两个符号是不是同一类量（能互换角色） */
    same: (a, b) => uf.find(a) === uf.find(b),
    /** 某个符号的同族列表（含自己） */
    matesOf: (s) => {
      const r = uf.find(s);
      return (groups[r] || [s]).slice().sort();
    },
    /** 所有多成员同类组 */
    groups: () => Object.values(groups).filter(g => g.length > 1).map(g => g.slice().sort()),
    rounds: round,
  };
}
