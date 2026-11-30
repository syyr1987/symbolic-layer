/**
 * 「从定义推」回归。
 *
 * 判据不是「看着像不像」，是三件事都能自动判：
 *   一、结构：每一步都得有 title / expr / why / key，缺一样就是半成品
 *   二、结论：concl 得是预期的那个式子
 *   三、数值：把 concl 翻译成数，和中心差分比 —— 推导出来的导数必须真的是导数
 *
 * 第三条最要紧。前两条只能证明「格式对」，第三条才证明「算对了」。
 *   推导链再漂亮，只要最后一步的数和实际变化率对不上，就是编的。
 */

import { deriveFromDefinition, hasSememe, setDefinitionSememes } from './definition.js';
import { getSememes } from './calculus.js';
import './math_zh.js';
// definition.js 自己持有一份义原表，得显式喂。
//   原来靠 math_zh.js 顶层顺手注入 —— 隐式依赖，一改就断（删 prove 那次就断了）。
setDefinitionSememes(getSememes());

const ok = s => `\x1b[32m✓\x1b[0m ${s}`;
const no = s => `\x1b[31m✗\x1b[0m ${s}`;

let pass = 0, total = 0;
function check(name, cond, detail) {
  total++;
  if (cond) { pass++; console.log('  ' + ok(name)); }
  else console.log('  ' + no(name + (detail ? '   → ' + detail : '')));
}

/** 中心差分：不靠解析导数，纯看函数值怎么变 */
const numDiff = (f, x, h = 1e-6) => (f(x + h) - f(x - h)) / (2 * h);

/* ══════════ 一、能推的 ══════════ */
console.log('\n能推的（结构 + 结论 + 数值三重验）');

const CASES = [
  {
    q: 'x^2', concl: '2·x',
    f: x => x * x, dn: x => 2 * x,
  },
  {
    q: 'x^3', concl: '3·x^2',
    f: x => x ** 3, dn: x => 3 * x * x,
  },
  {
    q: 'x^n', concl: 'n·x^(n−1)',
    // n 是符号，取不到数，跳过数值那一关
    sym: true,
  },
  {
    q: 'sqrt(x)', concl: '1/(2√x)',
    f: x => Math.sqrt(x), dn: x => 1 / (2 * Math.sqrt(x)),
    crosscheck: true,
  },
  {
    q: 'x^0.5', concl: '1/(2√x)',
    f: x => Math.sqrt(x), dn: x => 1 / (2 * Math.sqrt(x)),
    crosscheck: true,
  },
  {
    q: 'sin(x)', concl: 'cos(x)',
    f: x => Math.sin(x), dn: x => Math.cos(x),
  },
  {
    q: 'cos(x)', concl: '−sin(x)',
    f: x => Math.cos(x), dn: x => -Math.sin(x),
  },
  {
    q: 'e^x', concl: 'e^x',
    f: x => Math.exp(x), dn: x => Math.exp(x),
    // 这条没有 crosscheck —— 只有一条路。下面单独查它有没有把这件事说清楚。
    noCrosscheck: true,
  },
  {
    q: 'exp(x)', concl: 'e^x',
    f: x => Math.exp(x), dn: x => Math.exp(x),
    noCrosscheck: true,
  },
  {
    q: 'ln(x)', concl: '1/x',
    f: x => Math.log(x), dn: x => 1 / x,
    crosscheck: true,
  },
  // 组合型：不再是单个初等函数，而是「两个函数搭起来」。
  //   前六条验的是「一个东西怎么算」，这三条验的是「搭起来还算不算得对」。
  {
    q: 'tan(x)', concl: '1/cos²(x)',
    f: x => Math.tan(x), dn: x => 1 / (Math.cos(x) ** 2),
    noCrosscheck: true,
  },
  {
    q: 'x^2*sin(x)', concl: "u'v + uv'",
    f: x => x * x * Math.sin(x),
    dn: x => 2 * x * Math.sin(x) + x * x * Math.cos(x),
    noCrosscheck: true,
  },
  {
    // 解析器把除法改写成 u·v^(−1)，所以这条验的是「乘积分支能不能认出分母」
    q: 'sin(x)/cos(x)', concl: "(u'v − uv')/v²",
    f: x => Math.tan(x), dn: x => 1 / (Math.cos(x) ** 2),
    noCrosscheck: true,
  },
  // 常用对数。它反而有对账 —— 一条从差商硬算，一条走换底公式，
  //   两条路的起点完全不同（一个从 lim[...]/h，一个从「log 和 ln 差个常数倍」）。
  {
    q: 'log(x)', concl: '1/(x·ln10)',
    f: x => Math.log10(x), dn: x => 1 / (x * Math.LN10),
    crosscheck: true,
  },
  {
    q: 'lg(x)', concl: '1/(x·ln10)',
    f: x => Math.log10(x), dn: x => 1 / (x * Math.LN10),
    crosscheck: true,
  },
  // 结构型：加法一步就拆开，乘法得靠「减一项加一项」硬造
  {
    q: 'x^3+1', concl: "u' ± v'",
    f: x => x ** 3 + 1, dn: x => 3 * x * x,
    noCrosscheck: true,
  },
  {
    q: 'x^2+sin(x)', concl: "u' ± v'",
    f: x => x * x + Math.sin(x), dn: x => 2 * x + Math.cos(x),
    noCrosscheck: true,
  },
  {
    // 数乘必须在乘积之前判断 —— 走乘积法则会得到 c'u + cu'，而 c'=0，白算一遍
    q: '2*x', concl: "c·u'",
    f: x => 2 * x, dn: () => 2,
    noCrosscheck: true,
  },
  // 复合：链式法则。它不是「某类函数的法则」，是「怎么把两条法则接起来」。
  {
    q: 'sin(x^2)', concl: "f'(g(x))·g'(x)",
    f: x => Math.sin(x * x), dn: x => 2 * x * Math.cos(x * x),
    noCrosscheck: true,
  },
  {
    q: 'ln(sin(x))', concl: "f'(g(x))·g'(x)",
    f: x => Math.log(Math.sin(x)), dn: x => Math.cos(x) / Math.sin(x),
    noCrosscheck: true,
  },
  {
    q: 'e^(x^2)', concl: "f'(g(x))·g'(x)",
    f: x => Math.exp(x * x), dn: x => 2 * x * Math.exp(x * x),
    noCrosscheck: true,
  },
  // 一般幂：底和指数一起变，幂法则和指数法则都用不上，只能先变回 e^(v·ln u)
  {
    q: 'x^x', concl: "u^v·(v'·ln u + v·u'/u)",
    f: x => Math.pow(x, x), dn: x => Math.pow(x, x) * (Math.log(x) + 1),
    noCrosscheck: true,
  },
  // 反三角：推导起点是「反函数关系」，不是差商
  {
    q: 'asin(x)', concl: '1/√(1−x²)',
    f: x => Math.asin(x), dn: x => 1 / Math.sqrt(1 - x * x),
    // 定义域是 (−1,1) —— 不能跟别的函数共用默认测试点，
    //   默认的 1.3/2.3/3.1 全在定义域外，Math.asin 直接给 NaN。
    xs: [0.2, 0.45, 0.7, 0.9],
    noCrosscheck: true,
  },
  {
    q: 'acos(x)', concl: '−1/√(1−x²)',
    f: x => Math.acos(x), dn: x => -1 / Math.sqrt(1 - x * x),
    xs: [0.2, 0.45, 0.7, 0.9],
    noCrosscheck: true,
  },
  {
    q: 'atan(x)', concl: '1/(1+x²)',
    f: x => Math.atan(x), dn: x => 1 / (1 + x * x),
    // arctan 对全体实数有定义，默认那批点照样能用 —— 但这里特意加了大数，
    //   验证 1/(1+x²) 在 x 很大时确实趋近 0，而不是数值上出问题
    xs: [0.7, 2.3, 3.1, 12],
    noCrosscheck: true,
  },
];

for (const c of CASES) {
  const r = deriveFromDefinition(c.q, 'x');
  const tag = c.q.padEnd(10);

  if (!r.ok) { check(`${tag} 推得出来`, false, r.why); continue; }
  check(`${tag} 推得出来`, true);

  // 一、结构：每步都得是完整的
  const broken = r.steps.filter(s => !s.title || !s.expr || !s.why || !s.key);
  check(`${tag} ${r.steps.length} 步都带 expr/why/key`, broken.length === 0,
        broken.length ? `${broken.length} 步缺字段` : '');

  // 二、结论
  check(`${tag} 结论 = ${c.concl}`, r.concl === c.concl, `实得 ${r.concl}`);

  // 三、数值：推导出来的导数，是不是真的是导数
  if (!c.sym) {
    // 测试点默认一批，但定义域受限的函数要自己给 —— 见 CASES 里的 xs 注释
    const xs = c.xs || [0.7, 1.3, 2.3, 3.1];
    const worst = Math.max(...xs.map(x => {
      const real = numDiff(c.f, x);
      const claim = c.dn(x);
      return Math.abs(real - claim) / Math.max(1, Math.abs(claim));
    }));
    check(`${tag} 数值对得上（最大相对误差 ${worst.toExponential(1)}）`, worst < 1e-5);
  }

  // 四、对账：另一条路给的是不是同一个数
  //   标签要带上「跟谁对账」—— 根号对的是幂法则 n=1/2，ln 对的是反函数关系。
  //   写死成一条会把 ln 的对账也印成「与幂法则 n=1/2」，那就成了假记录。
  if (c.crosscheck) {
    const via = (r.crosscheck && r.crosscheck.via) || '未知';
    check(`${tag} 与「${via}」对账一致`, r.crosscheck && r.crosscheck.same === true);
  }
}

/* ══════════ 二、推不了的必须说推不了 ══════════ */
console.log('\n推不了的（不许硬凑）');

// 现在是空的 —— 初等函数求导这个圈闭环了。
//   但机制留着：清空不等于「以后不会再有推不了的」。
//   上一轮 x^x 就是从这张表里抓出来的（它本该推不了，却推出了个错的），
//   说明这张表的价值不在「列出来的」，在「跑一遍确认真的推不了」。
const CANNOT = [];

for (const [q, why] of CANNOT) {
  const r = deriveFromDefinition(q, 'x');
  check(`${q.padEnd(10)} 老实说推不了`, !r.ok && !!r.why, r.ok ? '居然推出来了' : '');
  if (!r.ok) console.log(`             理由：${r.why}`);
}

/* ══════════ 二·五、只有单一来源的，必须自己说出来 ══════════ */
console.log('\n单一来源的结论');

const exp = deriveFromDefinition('e^x', 'x');
check('e^x 老实承认没有第二条路', exp.ok && !!exp.no_crosscheck);
check('e^x 不假装有对账（crosscheck 必须不存在）', exp.ok && !exp.crosscheck);
check('e^x 说清「是定出来的不是算出来的」',
      exp.ok && /定义|定出来|规定/.test(exp.no_crosscheck));
check('e^x 给出换底数后的推广形式', exp.ok && !!exp.generalize && /ln/.test(exp.generalize));

/* ══════════ 二·六、组合型：抽象法则必须能落到具体式子 ══════════ */
console.log('\n组合型');

// 乘积法则本身是抽象的 (uv)' = u'v + uv'。抽象法则只证明「推导链对」，
//   不能证明「用在这个式子上对」。必须真把 u、v 代进去，才算落地。
const pd = deriveFromDefinition('x^2*sin(x)', 'x');
check('乘积推导带具体代入（u、v 都认出来了）', pd.ok && !!pd.instance
      && pd.instance.u === 'x^2' && pd.instance.v === 'sin(x)');
check('乘积代入的 u\' 是 2x', pd.ok && !!pd.instance && /2\*?x/.test(pd.instance.du));
check('乘积代入的 v\' 是 cos(x)', pd.ok && !!pd.instance && /cos/.test(pd.instance.dv));

// 商法则得从乘积分支里认出来 —— 解析器把除法写成了 u·v^(−1)，
//   如果认不出负幂，sin/cos 会被当成普通乘积，推导就错了（结论会变成乘积法则的）。
const qd = deriveFromDefinition('sin(x)/cos(x)', 'x');
check('sin/cos 走的是商法则，不是乘积法则', qd.ok && /u'v − uv'/.test(qd.concl));
check('商法则认出分母是 cos(x)', qd.ok && !!qd.instance && qd.instance.v === 'cos(x)');

// tan 不是从定义式算的，是从「tan = sin/cos」拼的 —— 这条链的性质要写在推导里
const tn = deriveFromDefinition('tan(x)', 'x');
check('tan 的第一步说明它是比值定义，不是差商',
      tn.ok && /sin/.test(tn.steps[0].expr) && /cos/.test(tn.steps[0].expr));
check('tan 的收尾压在平方和公式上',
      tn.ok && tn.roots.includes('pythagorean_identity|平方和公式'));

/* ══════════ 二·六五、幂法则的适用边界 ══════════ */
console.log('\n幂法则的边界');

// x^n 里的 n 是参数（对 x 求导时当常数），幂法则成立。
//   x^x 里的 x 是变量本身，底和指数一起变 —— 幂法则不适用。
//   这两者 AST 长得几乎一样（都是 ^ + 变量指数），只差「那个变量是不是求导变量」。
//   判错的后果不是报错，是给出一个看着很像、数却不对的答案。
const xx = deriveFromDefinition('x^x', 'x');
check('x^x 走一般幂，不走幂法则', xx.ok && /u\^v/.test(xx.concl),
      xx.ok ? xx.concl : '推不出来');
check('x^x 的代入结果是 x^x·(ln x + 1)，不是 x·x^(x−1)',
      xx.ok && !!xx.instance && /ln/.test(xx.instance.expr),
      xx.ok && xx.instance ? xx.instance.expr : '');

const xy = deriveFromDefinition('x^y', 'x');
check('x^y 推得出来（y 是参数，不是求导变量）', xy.ok);
check('x^y 印的是 y 自己的符号，不是拿 n 顶替',
      xy.ok && /y·x\^?\(?y/.test(xy.statement.replace(/\s/g, '')),
      xy.ok ? xy.statement : '');

/* ══════════ 二·七、结构型：加法为什么比乘法容易 ══════════ */
console.log('\n结构型（和差 / 数乘）');

const sm = deriveFromDefinition('x^3+1', 'x');
check('和差推导点明「减法对加法分配」，不是含糊说「极限可以逐项取」',
      sm.ok && sm.steps.some(s => /分配/.test(s.why)));
check('和差推导明说这一步没有任何技巧',
      sm.ok && sm.steps.some(s => /没有.*技巧|不需要.*技巧/.test(s.why)));
check('和差代入时常数项的 0 真的消失了（不留 + 0）',
      sm.ok && !!sm.instance && !/\+\s*0\s*$/.test(sm.instance.expr),
      sm.ok && sm.instance ? sm.instance.expr : '');

// 数乘的判断顺序：先数乘、后乘积。
//   顺序错了也能算对（c'=0，第二项照样对），但会多印一项、多记一条依据。
const cm = deriveFromDefinition('2*x', 'x');
check('2*x 走数乘，不走乘积法则', cm.ok && /c·u'/.test(cm.concl));
check('数乘的代入结果是 2，不是 2·1', cm.ok && !!cm.instance && cm.instance.expr === '2',
      cm.ok && cm.instance ? cm.instance.expr : '');

// 和差法则和乘积法则摆在一起看，才看得出「分配律管到哪」这个原因
const pd2 = deriveFromDefinition('x^2*sin(x)', 'x');
check('乘积推导必须出现「减一项、加一项」（加法推导则不需要）',
      pd2.ok && pd2.steps.some(s => /减一项|插进/.test(s.title + s.why)));
check('和差推导里没有「减一项加一项」——它天然就拆开了',
      sm.ok && !sm.steps.some(s => /减一项|插进/.test(s.title + s.why)));

/* ══════════ 二·八、链式法则：元法则的两个软肋 ══════════ */
console.log('\n链式法则');

const ch = deriveFromDefinition('sin(x^2)', 'x');
check('链式推导说清「k 就是内层的增量」', ch.ok && ch.steps.some(s => /增量/.test(s.why)));
check('链式推导必须承认 k=0 的漏洞（不能假装证明完整）',
      ch.ok && !!ch.caveat && /k\s*=\s*0|等于 0/.test(ch.caveat));
check('漏洞给出修补（g 恒为常数 / h 足够小）',
      ch.ok && !!ch.caveat && /恒为常数|足够小/.test(ch.caveat));
check('链式推导点明「可微必连续」是必需的一步',
      ch.ok && ch.steps.some(s => /可微.*连续|连续.*可微/.test(s.why)));
check('链式法则的 instance 印出来没有歧义（不含 e^x^2 这种）',
      ch.ok && !!ch.instance && !/e\^x\^/.test(ch.instance.expr),
      ch.ok && ch.instance ? ch.instance.expr : '');

/* ══════════ 二·八·五、反三角 ══════════ */
console.log('\n反三角');

// 前六条法则全从 f'(x)=lim[...]/h 出发。tan 开始变成拼接。
//   反三角又换了一次起点：它不是差商，也不是拼接，是「换个方向看」——
//   把 y = arcsin x 翻成 x = sin y，把「y 关于 x」换成「x 关于 y」。
//   这个起点如果不说明，读者会以为又是从差商硬算的。
for (const [w, cn] of [['asin', 'arcsin'], ['acos', 'arccos'], ['atan', 'arctan']]) {
  const r = deriveFromDefinition(`${w}(x)`, 'x');
  check(`${cn} 说清起点是反函数关系（不是差商）`,
        r.ok && r.steps[0].expr.includes('⇔') && /反函数/.test(r.steps[0].why));
  check(`${cn} 点明反函数求导法则靠链式法则推出来`,
        r.ok && r.steps.some(st => /链式法则/.test(st.why) && /推论|不是独立/.test(st.why)));
  check(`${cn} 的义原引用全部真实存在`,
        r.ok && r.roots.every(k => hasSememe(k)),
        r.ok ? r.roots.filter(k => !hasSememe(k)).join(',') : '');
  check(`${cn} 每步的 key 都指向真实义原`,
        r.ok && r.steps.every(st => hasSememe(st.key)));
}

// 主值范围是这三条真正的关口 —— 开方取正根全靠它。
//   不写这一段，1/√(1−x²) 就成了凭空冒出来的公式。
const as = deriveFromDefinition('asin(x)', 'x');
check('arcsin 点明「主值范围决定取正根」',
      as.ok && as.steps.some(st => /主值范围/.test(st.title + st.why))
      && as.steps.some(st => /正根/.test(st.why)));
check('arcsin 说明端点处导数发散（不是「没有」）',
      as.ok && /发散/.test(as.caveat || ''));

// acos 的负号来自 dx/dy = −sin y，不是凭空加的
const ac = deriveFromDefinition('acos(x)', 'x');
check('arccos 把负号的来源说清（余弦的导数带负）',
      ac.ok && ac.steps.some(st => /负号/.test(st.why)));

// atan 没有根号，因为用的是 1/cos²y = 1 + tan²y，不含开方
const at = deriveFromDefinition('atan(x)', 'x');
check('arctan 解释为什么结果里没有根号',
      at.ok && /没有根号|不含开方/.test((at.caveat || '') + at.steps.map(st => st.why).join('')));
check('arctan 说明分母恒正 ⇒ 全体实数可导',
      at.ok && /恒大于零|恒为正/.test(at.caveat || ''));

// 覆盖完整性：初等函数这一圈真的闭环了吗
//   不是「CANNOT 是空的」就算 —— 空的表也可能是忘了往里填。
//   所以正面验：每一类都得真能推出来。
const COVER = ['x^2', 'sqrt(x)', 'sin(x)', 'cos(x)', 'tan(x)', 'e^x', 'ln(x)', 'log(x)',
               'asin(x)', 'acos(x)', 'atan(x)'];
const uncovered = COVER.filter(q => !deriveFromDefinition(q, 'x').ok);
check(`初等函数 11 类全部可推（${COVER.length - uncovered.length}/${COVER.length}）`,
      uncovered.length === 0, uncovered.join(' '));

/* ══════════ 二·九、对账标签必须指向真实存在的义原 ══════════ */
console.log('\n对账标签的真实性');

// 回归原来只查 crosscheck.same === true，不查 via 指向的东西存不存在。
//   于是「与 inverse_function|反函数 对账一致」这句话印出来了，而那条义原压根不在库里。
//   对账的价值全在「跟谁对账」上，标签指向虚空，这条对账就是假的。
for (const q of ['sqrt(x)', 'ln(x)', 'log(x)']) {
  const r = deriveFromDefinition(q, 'x');
  const via = r.ok && r.crosscheck && r.crosscheck.via;
  check(`${q.padEnd(9)} 的对账标签「${via || '无'}」在义原库里存在`,
        !!via && hasSememe(via));
}

/* ══════════ 三、边界不能糊过去 ══════════ */
console.log('\n边界声明');
const sq = deriveFromDefinition('sqrt(x)', 'x');
check('根号推导带 x>0 的边界声明', sq.ok && !!sq.caveat);
check('边界声明点明 x=0 处不存在（不是「等于无穷」）',
      sq.ok && /x\s*=\s*0/.test(sq.caveat) && /不存在/.test(sq.caveat));

const lg = deriveFromDefinition('ln(x)', 'x');
check('ln 推导带 x>0 的边界声明', lg.ok && !!lg.caveat);
check('ln 边界点明 0 和负数处是「没定义」不是「不存在」',
      lg.ok && /没定义/.test(lg.caveat));

console.log(`\n定义推导回归：${pass}/${total}`);
process.exit(pass === total ? 0 : 1);
