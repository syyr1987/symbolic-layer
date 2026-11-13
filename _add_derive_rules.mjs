// 运算规则进义原库 —— 求导这一支
//
// 为什么要这么做：calculus.js 里的 diff() 把 10 条求导规则写成了 if-else。
//   能算，但规则是代码不是知识 —— 问「为什么 x³ 求导是 3x²」答不出，
//   积分规则跟求导规则互逆也没法对账（两套代码各写一遍，对不上没人知道）。
//   这就是计算器。
//
// 搬进义原库之后，规则变成节点：能查、能挂依据、能被别的规则引用、能校验。
//   推导时先看这个函数义原有没有 derive_rule，有就走法则，没有才回落到原 if-else。
//   双轨是为了零回归 —— 迁移一条验一条，不一次性换掉。
import fs from 'fs';

const P = '/Coze/Drive/岚客/所有对话/主对话/semantic-layer/core/sememes.json';
const doc = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = doc.entries;

// ── 一、法则的父节点 ──
const RULES = {
  'derivation_rule|求导法则': {
    en: 'derivation rule',
    up: ['method|方法'],
    note: '从函数类型直接得出导数的规则。它不是新的定理，是把「导数的定义」对某一类函数算一遍之后得到的结果 —— 所以每条法则都该挂得回定义。',
  },

  // ── 二、九条法则 ──
  'power_rule|幂函数求导法则': {
    en: 'power rule',
    up: ['derivation_rule|求导法则'],
    form: 'n*u^(n-1)*du',
    from: ['derivative|导数', 'binomial_theorem|二项式定理'],
    note: '指数降一作新指数，原指数乘到系数上。依据是二项式定理：把 (u+h)^n 展开，只有一次项留下来。',
  },
  'sine_rule|正弦求导法则': {
    en: 'derivative of sine',
    up: ['derivation_rule|求导法则'],
    form: 'cos(u)*du',
    from: ['derivative|导数'],
    note: '正弦的导数是余弦，再乘内层函数的导数 —— 链式法则在正弦上的样子。',
  },
  'cosine_rule|余弦求导法则': {
    en: 'derivative of cosine',
    up: ['derivation_rule|求导法则'],
    form: '(-1)*sin(u)*du',
    from: ['derivative|导数'],
    note: '余弦的导数是负的正弦。那个负号来自余弦在 0 附近是减函数。',
  },
  'tangent_rule|正切求导法则': {
    en: 'derivative of tangent',
    up: ['derivation_rule|求导法则'],
    form: 'du/cos(u)^2',
    from: ['sine_rule|正弦求导法则', 'cosine_rule|余弦求导法则'],
    note: '正切写成正弦除余弦，用商法则算出来，结果是余弦平方分之一。',
  },
  'ln_rule|自然对数求导法则': {
    en: 'derivative of natural log',
    up: ['derivation_rule|求导法则'],
    form: 'du/u',
    from: ['derivative|导数'],
    note: '自然对数的导数是自变量的倒数 —— 这是自然对数被称为「自然」的原因之一。',
  },
  'sqrt_rule|平方根求导法则': {
    en: 'derivative of square root',
    up: ['derivation_rule|求导法则'],
    form: 'du/(2*sqrt(u))',
    from: ['power_rule|幂函数求导法则'],
    note: '平方根就是二分之一次幂，套幂函数法则就得到这个式子。',
  },
  'exp_rule|指数函数求导法则': {
    en: 'derivative of exponential',
    up: ['derivation_rule|求导法则'],
    form: 'exp(u)*du',
    from: ['derivative|导数'],
    note: '以 e 为底的指数函数求导还是它自己 —— 这是 e 的定义性特征，不是巧合。',
  },
  'sum_rule|和差求导法则': {
    en: 'sum rule',
    up: ['derivation_rule|求导法则'],
    form: 'du+dv',
    from: ['derivative|导数'],
    note: '和差的导数等于导数的和差。因为极限可以逐项取。',
  },
  'product_rule|乘积求导法则': {
    en: 'product rule',
    up: ['derivation_rule|求导法则'],
    form: 'du*v+u*dv',
    from: ['derivative|导数'],
    note: '前导后不导，加上前不导后导。两项都来自差商展开后的一次项。',
  },
  'chain_rule|链式法则': {
    en: 'chain rule',
    up: ['derivation_rule|求导法则'],
    form: 'df(u)*du',
    from: ['derivative|导数'],
    note: '复合函数求导，外层对内层求导再乘内层对自变量求导。它是所有「函数套函数」法则的总闸。',
  },
};

// ── 三、函数义原：跟 AST 的函数名对齐，并指向自己的求导法则 ──
const FUNCS = {
  'sine|正弦': {
    en: 'sine',
    up: ['trigonometric_function|三角函数'],
    calc_name: 'sin',
    derive_rule: 'sine_rule|正弦求导法则',
    note: '直角三角形里对边比斜边；推广到单位圆上，就是角的终边与单位圆交点的纵坐标。',
  },
  'cosine|余弦': {
    en: 'cosine',
    up: ['trigonometric_function|三角函数'],
    calc_name: 'cos',
    derive_rule: 'cosine_rule|余弦求导法则',
    note: '直角三角形里邻边比斜边；单位圆上就是交点的横坐标。跟正弦差一个四分之一周期。',
  },
  'tangent_function|正切': {
    en: 'tangent',
    up: ['trigonometric_function|三角函数'],
    calc_name: 'tan',
    derive_rule: 'tangent_rule|正切求导法则',
    note: '正弦除余弦。它在余弦为零的地方没有定义，所以图象是断开的。',
  },
  'natural_log|自然对数': {
    en: 'natural logarithm',
    up: ['logarithmic_function|对数函数'],
    calc_name: 'ln',
    derive_rule: 'ln_rule|自然对数求导法则',
    note: '以 e 为底的对数。它的导数是自变量的倒数，这个性质让它在微积分里比别的底数好用。',
  },
  'square_root|平方根': {
    en: 'square root',
    up: ['function|函数'],
    calc_name: 'sqrt',
    derive_rule: 'sqrt_rule|平方根求导法则',
    note: '求一个数，使它自乘等于给定的数。作为函数看，它是二分之一次幂 —— 所以求导能套幂函数法则。',
  },
};

let added = 0; const skipped = [];
for (const [k, v] of Object.entries({ ...RULES, ...FUNCS })) {
  if (E[k]) { skipped.push(k); continue; }
  const node = {
    zh: k.split('|')[1],
    en: v.en,
    up: v.up,
    world: 'science:math',
    note: v.note,
    src: 'manual',
  };
  if (v.form) node.form = v.form;
  if (v.from) node.from = v.from;
  if (v.calc_name) node.calc_name = v.calc_name;
  if (v.derive_rule) node.derive_rule = v.derive_rule;
  E[k] = node;
  added++;
}

// 校验：up / from / derive_rule 指向的节点必须真实存在
const dangling = [];
const all = { ...RULES, ...FUNCS };
for (const [k, v] of Object.entries(all)) {
  for (const u of (v.up || [])) if (!E[u]) dangling.push(`${k} up→ ${u}`);
  for (const f of (v.from || [])) if (!E[f]) dangling.push(`${k} from→ ${f}`);
  if (v.derive_rule && !E[v.derive_rule]) dangling.push(`${k} rule→ ${v.derive_rule}`);
}
// 反向：每个函数义原的 derive_rule 必须指到一条真有 form 的法则
for (const [k, v] of Object.entries(FUNCS)) {
  const r = E[v.derive_rule];
  if (r && !r.form) dangling.push(`${v.derive_rule} 没有 form 字段`);
}

doc.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(doc, null, 1) + '\n');

console.log('新增', added, '个节点（法则', Object.keys(RULES).length, '个 + 函数', Object.keys(FUNCS).length, '个）');
if (skipped.length) console.log('已存在跳过:', skipped.join(', '));
if (dangling.length) { console.log('!! 悬空引用:'); dangling.forEach(d => console.log('  ', d)); }
else console.log('引用全部落地，无悬空');
console.log('总数', doc.count);
