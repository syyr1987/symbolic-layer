/**
 * 化学式与化学方程式 —— 解析、配平、守恒检验。
 *
 * 为什么化学从这儿起步，而不是像物理那样从「公式 + 解方程」起步：
 *
 *   物理的可算部分是「给定几条关系，解出未知量」。它的验证要靠人填三样东西：
 *   范围（R-M53）、极限（R-M51）、假设（R-M60）—— 三个接口，三个都得人喂常识。
 *   所以物理的 RSI 回路闭不严：验证器自己不知道 198 m/s 是荒谬的。
 *
 *   化学的可算部分不是解方程，是**守恒**：
 *   反应前后，每种元素的原子数目必须相等。
 *   守恒不是知识，是判据本身。所以配平检验**零人工** ——
 *   不需要谁告诉它「2 个氢原子该配几个水分子」，算就是了。
 *
 *   这正是化学能把 RSI 真正闭合成环的原因：验证器不依赖人喂常识。
 *   错就是错，对就是对，没有「判不了」这一档（除了化学式本身写错）。
 *
 * 因此本文件的第一职责不是「解出未知量」，是**判对错**。
 */

/* ══════════════════════════════════════════════
 * 一、有理数 —— 配平必须精确，不能有浮点误差
 * ══════════════════════════════════════════════
 *
 * 配平的系数是整数比，求解过程是解线性方程组。
 * 用浮点算，2H2 + O2 = 2H2O 这种简单式子没问题，
 * 但 Fe3O4 + CO = Fe + CO2 这种会算出 0.9999999 和 1.0000001，
 * 然后判「不守恒」—— 明明是对的式子被判错，比不判更坏。
 */

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a;
}

/** 有理数：num/den，den > 0，始终约分。 */
export class Rat {
  constructor(num, den = 1) {
    if (den === 0) throw new Error('有理数分母不能为 0');
    if (den < 0) { num = -num; den = -den; }
    const g = gcd(num, den) || 1;
    this.num = num / g;
    this.den = den / g;
  }
  add(o) { return new Rat(this.num * o.den + o.num * this.den, this.den * o.den); }
  sub(o) { return new Rat(this.num * o.den - o.num * this.den, this.den * o.den); }
  mul(o) { return new Rat(this.num * o.num, this.den * o.den); }
  div(o) { return new Rat(this.num * o.den, this.den * o.num); }
  neg() { return new Rat(-this.num, this.den); }
  isZero() { return this.num === 0; }
  eq(o) { return this.num === o.num && this.den === o.den; }
  valueOf() { return this.num / this.den; }
  toString() { return this.den === 1 ? String(this.num) : `${this.num}/${this.den}`; }
  static of(n) { return new Rat(n, 1); }
  static ZERO() { return new Rat(0, 1); }
  static ONE() { return new Rat(1, 1); }
}

/* ══════════════════════════════════════════════
 * 二、化学式解析
 * ══════════════════════════════════════════════
 *
 * 要处理四种写法：
 *   H2O            —— 基本
 *   Ca(OH)2        —— 括号，括号后可能有下标
 *   Fe2(SO4)3      —— 嵌套括号（初中只到一层，但写解析器时顺手做对）
 *   CuSO4·5H2O     —— 结晶水，点号后面带系数
 *   CuSO4.5H2O     —— 同上，教材里有时用英文句点
 *
 * 不处理（初中不要求，硬做反而容易误判）：
 *   离子电荷 Fe3+ / SO4^2-  —— 电荷守恒是另一套判据，混进来会把配平搞乱
 *   同位素 ²³⁵U            —— 课本没有
 */

// 元素符号：首字母大写，第二个字母小写（Cl、Br、Mn）。必须按这个顺序匹配，
//   否则 CO 会被读成 C + O 之外的什么东西，或者 Ca 被读成 C + a。
const ELEM_RE = /^[A-Z][a-z]?/;

/**
 * 解析化学式 → 元素原子数。
 * @returns {{ok: true, counts: Record<string, number>, order: string[]} | {ok: false, reason: string}}
 */
export function parseFormula(str) {
  const s = String(str || '').trim();
  if (!s) return { ok: false, reason: '空化学式' };

  // 结晶水：CuSO4·5H2O —— 拆成两半分别算，再合并。
  //   注意点号两边都是完整化学式，5 是 H2O 的系数，不是 H 的下标。
  const parts = s.split(/[·•.]/).filter(Boolean);
  const total = {};
  const order = [];

  for (const part of parts) {
    const m = part.match(/^(\d+)(.+)$/);   // 结晶水前的系数
    const coef = m ? Number(m[1]) : 1;
    const body = m ? m[2] : part;

    const r = parseBody(body);
    if (!r.ok) return r;
    for (const [el, n] of Object.entries(r.counts)) {
      if (!(el in total)) { total[el] = 0; order.push(el); }
      total[el] += n * coef;
    }
  }

  if (!order.length) return { ok: false, reason: `化学式里没有元素：${s}` };
  return { ok: true, counts: total, order };
}

/** 解析不带结晶水系数的一段。递归处理括号。 */
function parseBody(body) {
  const counts = {};
  let i = 0;

  while (i < body.length) {
    const ch = body[i];

    if (ch === '(') {
      // 找配对括号
      let depth = 1, j = i + 1;
      while (j < body.length && depth > 0) {
        if (body[j] === '(') depth++;
        else if (body[j] === ')') depth--;
        j++;
      }
      if (depth !== 0) return { ok: false, reason: `括号不配对：${body}` };
      const inner = body.slice(i + 1, j - 1);
      const r = parseBody(inner);
      if (!r.ok) return r;
      // 括号后的下标
      const numM = body.slice(j).match(/^(\d+)/);
      const mult = numM ? Number(numM[1]) : 1;
      for (const [el, n] of Object.entries(r.counts)) {
        counts[el] = (counts[el] || 0) + n * mult;
      }
      i = j + (numM ? numM[0].length : 0);
      continue;
    }

    const em = body.slice(i).match(ELEM_RE);
    if (!em) return { ok: false, reason: `认不出的字符「${ch}」在 ${body}` };
    const el = em[0];
    i += el.length;

    const numM = body.slice(i).match(/^(\d+)/);
    const n = numM ? Number(numM[1]) : 1;
    i += numM ? numM[0].length : 0;

    counts[el] = (counts[el] || 0) + n;
  }

  return { ok: true, counts };
}

/* ══════════════════════════════════════════════
 * 三、方程式解析
 * ══════════════════════════════════════════════
 *
 * 教材里方程式有三种写法，都得认：
 *
 *   Fe + CuSO4 = Cu + FeSO4              标准式，等号
 *   CaCO3 --高温--> CaO + CO2↑           箭头 + 条件
 *   2KMnO4 → K2MnO4 + MnO2 + O2↑         箭头（pdftotext 常把箭头吃掉）
 *
 * 还有 pdftotext 特有的残缺形态 —— 条件词插在式子中间：
 *   CaCO3高温CaO + CO2 ↑
 *   2KMnO4K2MnO4 + MnO2 + O2 ↑
 *
 * 这种残缺式**不能硬解析**。条件词「高温」「加热」「点燃」本身是中文，
 * 混在化学式里会让解析器把「高温」当成元素符号「高」+ 未知。
 * 正确做法是先把条件词挖掉、留痕，再解析。
 */

// 反应条件词 —— 教材里会写在箭头上下方，pdftotext 后跑到式子中间。
const CONDITIONS = ['点燃', '加热', '高温', '通电', '催化剂', '光照', '煅烧'];

// 气体/沉淀符号
const STATE_MARKS = /[↑↓]/g;

/**
 * 解析一条方程式。
 * @param {string} str
 * @returns {{ok:true, left:Array, right:Array, cond:string|null, raw:string}
 *          | {ok:false, reason:string, raw:string}}
 */
export function parseEquation(str) {
  const raw = String(str || '').trim();
  if (!raw) return { ok: false, reason: '空式子', raw };

  // 1. 挖条件词，留痕
  //
  //   关键：条件词在书上就印在箭头的正上方/正下方。pdftotext 把箭头吃掉后，
  //   它就顶在箭头的坑里 —— `CaCO3高温CaO + CO2`。
  //   所以挖掉它时要**补一个等号**，不是补空格；补空格等于把唯一的分离线索也扔了。
  //   但如果原式本来就有箭头（`--点燃-->`），箭头还在，就只挖不补。
  const hadSep = /=|→|->|=>|—+>/.test(raw);
  let s = raw;
  let cond = null;
  for (const c of CONDITIONS) {
    if (s.includes(c)) {
      cond = cond ? `${cond}+${c}` : c;
      s = s.split(c).join(hadSep ? ' ' : ' = ');
    }
  }

  // 2. 去状态符号
  s = s.replace(STATE_MARKS, '');

  // 3. 找分隔符：等号 或 箭头（→ -> ==> 等）
  //    pdftotext 有时把箭头吃掉，剩两个化学式直接相连 —— 这种由调用方判断，这里只认明确分隔。
  const sep = s.match(/=|→|->|=>|—+>/);
  if (!sep) return { ok: false, reason: '找不到等号或箭头', raw, cond };

  const li = s.indexOf(sep[0]);
  const leftStr = s.slice(0, li);
  const rightStr = s.slice(li + sep[0].length);

  const left = parseSide(leftStr);
  const right = parseSide(rightStr);

  if (!left.ok) return { ok: false, reason: `左边：${left.reason}`, raw, cond };
  if (!right.ok) return { ok: false, reason: `右边：${right.reason}`, raw, cond };
  if (!left.terms.length) return { ok: false, reason: '左边没有物质', raw, cond };
  if (!right.terms.length) return { ok: false, reason: '右边没有物质', raw, cond };

  return { ok: true, left: left.terms, right: right.terms, cond, raw };
}

/** 解析一边：`2H2 + O2` → [{coef:2, formula:'H2'}, {coef:1, formula:'O2'}] */
function parseSide(str) {
  const terms = [];
  for (const piece of str.split('+')) {
    const p = piece.trim();
    if (!p) continue;

    // 系数：开头的整数（注意 H2 里的 2 不是系数，所以只认「式子最开头且后面还跟着字母」）
    const m = p.match(/^(\d+)\s*([A-Z(].*)$/);
    const coef = m ? Number(m[1]) : 1;
    const formula = m ? m[2].replace(/\s+/g, '') : p.replace(/\s+/g, '');

    const f = parseFormula(formula);
    if (!f.ok) return { ok: false, reason: `「${p}」${f.reason}` };
    terms.push({ coef, formula, counts: f.counts });
  }
  return { ok: true, terms };
}

/* ══════════════════════════════════════════════
 * 四、守恒检验 —— 这是化学的「验证器」
 * ══════════════════════════════════════════════
 *
 * 三态，跟 world_model 的 verify 对齐：
 *   pass: true   两边每种元素原子数都相等
 *   pass: false  有元素不相等，并指出是哪几种、差多少
 *   pass: null   化学式本身解析不了 —— 这不是「不守恒」，是「判不了」
 *
 * 最后这一档特别重要。把「化学式写错」和「系数配错」混成一个 false，
 * 就会重演物理那边的 R-M64：pass=false 有两种含义，分不出是算错还是模型不够。
 */

export function checkBalance(eq) {
  if (!eq || !eq.ok) {
    return { pass: null, detail: `式子解析不了：${eq?.reason || '未知'}` };
  }

  // 两边各自算总数，都取正值，比较时才做减法。
  //   第一版图省事让右边带负号进累加器，结果比较时又减了一次 ——
  //   正确的式子被判成「左边多一倍」，而错的式子碰巧还是错，测不出来。
  const tally = (terms) => {
    const acc = {};
    for (const t of terms) {
      for (const [el, n] of Object.entries(t.counts)) {
        acc[el] = (acc[el] || 0) + t.coef * n;
      }
    }
    return acc;
  };

  const l = tally(eq.left);
  const r = tally(eq.right);
  const els = new Set([...Object.keys(l), ...Object.keys(r)]);

  const diff = {};
  for (const el of els) {
    const d = (l[el] || 0) - (r[el] || 0);
    if (d !== 0) diff[el] = d;
  }

  if (Object.keys(diff).length === 0) {
    return { pass: true, elements: [...els].sort(), diff: {} };
  }

  // 指出差在哪，人一眼能看出是少配了还是写错了
  const detail = Object.entries(diff)
    .map(([el, d]) => `${el} ${d > 0 ? '左边多' : '右边多'} ${Math.abs(d)}`)
    .join('，');
  return { pass: false, elements: [...els].sort(), diff, detail };
}

/* ══════════════════════════════════════════════
 * 五、配平求解 —— 给定反应物和生成物，求系数
 * ══════════════════════════════════════════════
 *
 * 本质：解线性方程组 A·x = 0，x 是各物质系数。
 *   每种元素一个方程，每个物质一个未知数。
 *   求零空间，取最小正整数解。
 *
 * 例：Fe + O2 → Fe3O4
 *   Fe: 1·a + 0·b - 3·c = 0
 *   O : 0·a + 2·b - 4·c = 0
 *   零空间 (3, 2, 1) —— 3Fe + 2O2 = Fe3O4
 *
 * 为什么值得写求解器而不只是检验：
 *   检验只能判「对不对」，求解能生成「这道题该怎么答」。
 *   而生成答案是出题的前提 —— 没有答案就没法验证学生（或自己）答得对不对。
 *   RSI 回路要闭合，必须能自己出题、自己给答案。
 */

/** 求配平系数（最小正整数解）。 */
export function solveBalance(reagents, products) {
  const left = reagents.map(s => {
    const f = typeof s === 'string' ? parseFormula(s) : { ok: true, counts: s.counts };
    return f;
  });
  const right = products.map(s => {
    const f = typeof s === 'string' ? parseFormula(s) : { ok: true, counts: s.counts };
    return f;
  });

  for (const [i, f] of [...left, ...right].entries()) {
    if (!f.ok) return { ok: false, reason: `第 ${i + 1} 个物质：${f.reason}` };
  }

  const all = [...left, ...right];
  const elements = [...new Set(all.flatMap(f => Object.keys(f.counts)))].sort();
  const n = all.length;

  // 构造矩阵：每行一个元素，每列一个物质（生成物取负）
  const A = elements.map(el =>
    all.map((f, j) => Rat.of((j < left.length ? 1 : -1) * (f.counts[el] || 0)))
  );

  const ns = nullspace(A, n);
  if (!ns.ok) return ns;

  // 零空间通常 1 维。取第一个基向量，化成正整数。
  const v = ns.basis[0];
  if (!v) return { ok: false, reason: '没有非零解 —— 这些物质之间配不平（元素对不上）' };

  // 化整：所有分量乘上分母的最小公倍数
  let lcm = 1;
  for (const r of v) lcm = lcm / gcd(lcm, r.den) * r.den;
  const ints = v.map(r => r.mul(Rat.of(lcm)).num);

  // 再除以最大公约数，得到最小整数比
  const g = ints.reduce((a, b) => gcd(a, b), 0) || 1;
  const coefs = ints.map(x => x / g);

  // 方向：如果全负，翻过来
  if (coefs.every(c => c <= 0)) for (let i = 0; i < coefs.length; i++) coefs[i] = -coefs[i];

  if (coefs.some(c => c <= 0)) {
    return { ok: false, reason: `解出来有非正系数 ${coefs.join(',')} —— 这个反应式本身不成立` };
  }

  return {
    ok: true,
    elements,
    coefs,
    left: left.map((f, i) => ({ coef: coefs[i], formula: reagents[i].formula || reagents[i], counts: f.counts })),
    right: right.map((f, i) => ({ coef: coefs[left.length + i], formula: products[i].formula || products[i], counts: f.counts })),
    text: formatEquation(coefs, all, left.length, reagents, products),
  };
}

/** 把配平结果印成教材写法。 */
function formatEquation(coefs, all, nLeft, reagents, products) {
  const side = (arr, off) => arr.map((f, i) => {
    const c = coefs[off + i];
    const fm = typeof f === 'string' ? f : (f.formula || '');
    return (c === 1 ? '' : c) + fm;
  }).join(' + ');
  return `${side(reagents, 0)} = ${side(products, nLeft)}`;
}

/**
 * 求矩阵零空间（有理数高斯消元）。
 * @returns {{ok:true, basis: Rat[][]} | {ok:false, reason:string}}
 */
function nullspace(A, n) {
  const m = A.length;
  const M = A.map(row => row.slice());

  const pivotCols = [];
  let row = 0;
  for (let col = 0; col < n && row < m; col++) {
    // 找主元
    let p = -1;
    for (let i = row; i < m; i++) if (!M[i][col].isZero()) { p = i; break; }
    if (p < 0) continue;

    [M[row], M[p]] = [M[p], M[row]];

    // 归一
    const pv = M[row][col];
    for (let j = 0; j < n; j++) M[row][j] = M[row][j].div(pv);

    // 消去其他行
    for (let i = 0; i < m; i++) {
      if (i === row || M[i][col].isZero()) continue;
      const f = M[i][col];
      for (let j = 0; j < n; j++) M[i][j] = M[i][j].sub(f.mul(M[row][j]));
    }

    pivotCols.push(col);
    row++;
  }

  const freeCols = [];
  for (let c = 0; c < n; c++) if (!pivotCols.includes(c)) freeCols.push(c);
  if (!freeCols.length) return { ok: true, basis: [] };

  const basis = freeCols.map(fc => {
    const v = Array.from({ length: n }, () => Rat.ZERO());
    v[fc] = Rat.ONE();
    pivotCols.forEach((pc, i) => { v[pc] = M[i][fc].neg(); });
    return v;
  });

  return { ok: true, basis };
}

/* ══════════════════════════════════════════════
 * 六、相对分子质量
 * ══════════════════════════════════════════════
 *
 * 化学计量的入口。给定化学式和相对原子质量表，算相对分子质量。
 *
 * 表从课本附录Ⅱ来 —— 不给表就不算，绝不内置一份「我记得的」原子量。
 *   理由跟物理那边 R-M65 一样：常识必须在库里，不能在代码里。
 *   而且原子量有版本差异（Cl 是 35.45 还是 35.5），必须能追溯出处。
 */

export function molarMass(formula, atomTable) {
  // 三种入参都得认：化学式字符串、parseFormula 的结果、裸的 counts 对象。
  //   配平结果里存的是 counts（{K:1,Mn:1,O:4}），没有 formula 字符串可回退 ——
  //   第一版只认字符串，传 counts 进去 f.ok 是 undefined，报「反应物：undefined」，
  //   错得莫名其妙。
  let counts;
  if (typeof formula === 'string') {
    const p = parseFormula(formula);
    if (!p.ok) return { ok: false, reason: p.reason };
    counts = p.counts;
  } else if (formula && typeof formula === 'object' && formula.counts) {
    counts = formula.counts;
  } else if (formula && typeof formula === 'object') {
    counts = formula;
  } else {
    return { ok: false, reason: '既不是化学式也不是元素计数' };
  }

  const missing = [];
  let sum = 0;
  const parts = {};
  for (const [el, n] of Object.entries(counts)) {
    const ar = atomTable[el];
    if (ar == null) { missing.push(el); continue; }
    parts[el] = { n, ar, sub: n * ar };
    sum += n * ar;
  }

  if (missing.length) {
    return { ok: false, reason: `相对原子质量表里没有 ${missing.join('、')}`, missing };
  }
  return { ok: true, value: sum, parts, formula: typeof formula === 'string' ? formula : null };
}

/* ══════════════════════════════════════════════
 * 七、化学计量 —— 比例约束
 * ══════════════════════════════════════════════
 *
 * 初中化学计算的全部内容就一句话：
 *   方程式中各物质的系数比 = 物质的量比。
 * 由此派生质量、气体体积、溶液浓度的换算。
 *
 * 这不是新知识，是**系数比的推论**。所以它不该是一条独立法则，
 * 应该由配平结果自动生成 —— 配平一改，计量关系跟着改，不可能不一致。
 */

/**
 * 已知某物质的质量，求另一物质的质量。
 * @param {object} bal   solveBalance 的结果
 * @param {object} opts  { from: 物质下标, mass: 克, to: 物质下标, atomTable }
 */
export function stoichiometry(bal, { from, mass, to, atomTable }) {
  if (!bal.ok) return { ok: false, reason: '方程式没配平' };

  const all = [...bal.left, ...bal.right];

  // from/to 既接受下标也接受化学式。
  //   只用下标太容易错 —— 出题时脑子里想的是「CaO 的质量」，写代码时数成下标 0，
  //   算出来的是 CaCO3，数对不上还查不出原因（这个坑自己先踩了一次）。
  const resolve = (spec) => {
    if (typeof spec === 'number') return all[spec] || null;
    return all.find(x => x.formula === spec) || null;
  };

  const a = resolve(from), b = resolve(to);
  if (!a) return { ok: false, reason: `找不到物质「${from}」` };
  if (!b) return { ok: false, reason: `找不到物质「${to}」` };

  const Ma = molarMass(a.counts, atomTable);
  const Mb = molarMass(b.counts, atomTable);
  if (!Ma.ok) return { ok: false, reason: `反应物：${Ma.reason}` };
  if (!Mb.ok) return { ok: false, reason: `生成物：${Mb.reason}` };

  // n = m / M；n_b = n_a × (coef_b / coef_a)；m_b = n_b × M_b
  const nA = mass / Ma.value;
  const nB = nA * (b.coef / a.coef);
  const mB = nB * Mb.value;

  return {
    ok: true,
    from: { formula: a.formula, coef: a.coef, M: Ma.value, n: nA, m: mass },
    to: { formula: b.formula, coef: b.coef, M: Mb.value, n: nB, m: mB },
    ratio: `${a.coef} : ${b.coef}`,
    // 中间量全部给出 —— 物理那边 R-M63 的教训：只验结论会漏掉中间量算错。
    //   这里把 n 也吐出来，验证时能查「摩尔比对不对」，而不是只看最终质量。
    steps: [
      `n(${a.formula}) = ${mass} g ÷ ${Ma.value} g/mol = ${nA.toFixed(4)} mol`,
      `n(${b.formula}) = ${nA.toFixed(4)} mol × (${b.coef}/${a.coef}) = ${nB.toFixed(4)} mol`,
      `m(${b.formula}) = ${nB.toFixed(4)} mol × ${Mb.value} g/mol = ${mB.toFixed(4)} g`,
    ],
  };
}
