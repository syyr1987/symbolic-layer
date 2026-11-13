/**
 * L3 验证：义原能不能决定「该用哪条求导规则」
 *
 * 做法：AST → 义原 → 规则表 → 规则
 *   这一步能通，说明「规则挂在义原上、按义原选规则」是可行的。
 *   但规则本身还是要人手写 —— 义原只负责「选哪条」，不负责「规则内容是什么」。
 */
import { parse, simp, show, d, isNum, V } from './calculus.js';
import { createSemanticLayer } from './loader.js';

const sl = createSemanticLayer();

/* AST → 义原。这一步是新增的胶水层，也是 L3 的全部工作量所在 */
/** 内层是不是还含变量 —— 含就是复合，要用链式法则 */
const hasV = n => {
  if (!n) return false;
  if (n.t === 'v') return true;
  if (n.t === 'n') return false;
  if (n.t === 'f') return hasV(n.a);
  if (n.t === '^') return hasV(n.a) || hasV(n.b);
  if (n.t === '+' || n.t === '*') return hasV(n.a) || hasV(n.b);
  return false;
};

/**
 * AST → 义原。返回 { outer, inner }：
 *   outer 决定用哪条求导规则，inner 非空就说明要套链式法则。
 *   单层返回 { outer, inner: null }。
 */
function classify(n) {
  if (n.t === '^') {
    const isE = n.a.t === 'v' && n.a.n === 'e';
    if (isE) return { outer: 'exponential_function|指数函数', inner: (hasV(n.b) && n.b.t !== 'v') ? n.b : null };
    if (n.b.t === 'n') return { outer: 'power_function|幂函数', inner: (hasV(n.a) && n.a.t !== 'v') ? n.a : null };
    if (n.a.t === 'n') return { outer: 'exponential_function|指数函数', inner: (hasV(n.b) && n.b.t !== 'v') ? n.b : null };
    return { outer: 'power_function|幂函数', inner: n.a };
  }
  if (n.t === 'f') {
    const inner = (hasV(n.a) && n.a.t !== 'v') ? n.a : null;   // 内层是纯变量时不算复合（d(x)=1，乘了等于没乘）
    if (['sin', 'cos', 'tan'].includes(n.n)) return { outer: 'trigonometric_function|三角函数', inner };
    if (['asin', 'acos', 'atan'].includes(n.n)) return { outer: 'inverse_trig|反三角函数', inner };
    if (n.n === 'ln' || n.n === 'log') return { outer: 'logarithmic_function|对数函数', inner };
    if (n.n === 'exp') return { outer: 'exponential_function|指数函数', inner };
    if (n.n === 'sqrt') return { outer: 'power_function|幂函数', inner };
    return { outer: 'elementary_function|初等函数', inner };
  }
  if (n.t === 'v') return { outer: 'power_function|幂函数', inner: null };   // x 就是 x^1
  if (n.t === 'n') return null;                                              // 常数不用选规则
  if (n.t === '+' || n.t === '*') return { outer: 'composite_function|复合函数', inner: null };
  return null;
}

/* 规则表：key 是义原，不是函数名。新增数学对象时挂义原 + 挂规则 */
const RULES = {
  'power_function|幂函数': 'd(x^a) = a·x^(a-1)',
  'exponential_function|指数函数': 'd(a^x) = a^x·ln a',
  'logarithmic_function|对数函数': 'd(ln x) = 1/x',
  'trigonometric_function|三角函数': 'd(sin x) = cos x，d(cos x) = -sin x，d(tan x) = 1/cos²x',
  'inverse_trig|反三角函数': 'd(atan x) = 1/(1+x²)，d(asin x) = 1/√(1-x²)',
  'composite_function|复合函数': '链式法则：d(f(g)) = f\'(g)·g\'',
  'elementary_function|初等函数': '查基本表',
};

const CASES = ['x^2', '2^x', 'sin(x)', 'ln(x)', 'atan(x)', 'x^2+1', 'e^x', 'sqrt(x)', 'x', 'sin(x^2)', '5'];

console.log('表达式'.padEnd(12), '义原'.padEnd(30), '选中的规则');
console.log('─'.repeat(100));
let hit = 0, total = 0;
for (const s of CASES) {
  const ast = simp(parse(s));
  const c = classify(ast);
  if (!c) { console.log(s.padEnd(12), '(常数，不用选规则)'); continue; }
  total++;
  const rule = RULES[c.outer];
  const known = !!sl.sememes[c.outer];
  if (rule && known) hit++;
  const innerNote = c.inner ? ` ⚠内层是 ${show(c.inner)}，要套链式` : '';
  console.log(s.padEnd(12), (c.outer + (known ? '' : ' ⚠义原不存在')).padEnd(30), (rule || '⚠ 没挂规则') + innerNote);
}
console.log('');
console.log(`义原能选出规则：${hit}/${total}`);

/* 对照：如果不走义原，直接按 AST 形状硬编码，也能做 —— 但那是 switch，不是义原 */
console.log('');
console.log('对照：这套分类现在跟硬编码 switch 等价，');
console.log('  义原带来的唯一增量是「新增数学对象时挂义原 + 挂规则，不用改分类函数」。');
console.log('  规则内容本身（d(x^a)=a·x^(a-1)）义原给不出来 —— 那是数学，不是分类。');
