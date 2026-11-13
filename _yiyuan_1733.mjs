import fs from 'fs';

/* 补「函数族」义原 —— 目的是让义原层能区分「该用哪条求导规则」。
   现在指数函数/三角函数/对数函数/反三角函数全部落到同一组泛标签，完全分不开。
   这不是运算能力问题，是义原层缺分类。 */

const P = 'core/sememes_ext.json';
const ext = JSON.parse(fs.readFileSync(P, 'utf8'));
const FN = 'function|函数';

const add = {
  'power_function|幂函数': {
    zh: '幂函数', en: 'power function', up: [FN], src: 'manual', world: 'science:math',
    note: '形如 x^a 的函数（a 是常数，自变量在底数）。⚠ 跟指数函数正好相反：幂函数是「底变指不变」，指数函数是「指变底不变」。这两个混了，求导规则就全错 —— 幂函数用 x^(a-1)，指数函数用 a^x·ln a。',
  },
  'exponential_function|指数函数': {
    zh: '指数函数', en: 'exponential function', up: [FN], src: 'manual', world: 'science:math',
    note: '形如 a^x 的函数（a>0 且 a≠1，自变量在指数）。它的导数跟自己是同类的：d(a^x)=a^x·ln a。这条性质在整门微积分里只有指数函数有，是它最特别的地方。',
  },
  'logarithmic_function|对数函数': {
    zh: '对数函数', en: 'logarithmic function', up: [FN], src: 'manual', world: 'science:math',
    note: '形如 log_a(x) 的函数，是指数函数的反函数。它的导数是 1/(x·ln a) —— 分母上出现 x，这是它跟幂函数最明显的区别。',
  },
  'trigonometric_function|三角函数': {
    zh: '三角函数', en: 'trigonometric function', up: [FN], src: 'manual', world: 'science:math',
    note: 'sin/cos/tan 这一类。它们的导数在自身族内循环：sin→cos→-sin→-cos。这个「转一圈回到自己」的性质，让三角函数的高阶导数有周期性。',
  },
  'inverse_trig|反三角函数': {
    zh: '反三角函数', en: 'inverse trigonometric function', up: ['trigonometric_function|三角函数'], src: 'manual', world: 'science:math',
    note: 'asin/acos/atan 这一类，是三角函数的反函数。它们的导数不带三角函数，而是带根式或分式：d(asin x)=1/√(1-x²)，d(atan x)=1/(1+x²)。⚠ 反三角的导数是代数的，这是它跟三角函数最大的不同。',
  },
  'composite_function|复合函数': {
    zh: '复合函数', en: 'composite function', up: [FN], src: 'manual', world: 'science:math',
    note: '一个函数套在另一个函数里，比如 sin(x²)。它的求导必须用链式法则 —— 这是整门微积分最容易出错的地方，漏乘内层导数是最典型的错误。',
  },
  'elementary_function|初等函数': {
    zh: '初等函数', en: 'elementary function', up: [FN], src: 'manual', world: 'science:math',
    note: '幂函数、指数函数、对数函数、三角函数、反三角函数，加上它们的四则运算和复合。这是微积分能「照着规则算」的全部范围 —— 出了这个圈（比如 e^(-x²) 的原函数），就没有初等表达式了。',
  },
};

let n = 0;
for (const [k, v] of Object.entries(add)) {
  if (!ext.entries[k]) { ext.entries[k] = v; n++; }
}
fs.writeFileSync(P, JSON.stringify(ext, null, 1));
console.log('新增函数族义原', n, '条；entries 总数', Object.keys(ext.entries).length);

/* 词表：让中文能查到 */
const LP = 'core/lexicon_fix.json';
const lex = JSON.parse(fs.readFileSync(LP, 'utf8'));
const words = {
  '幂函数': ['power_function|幂函数', 'function|函数', 'math|数学'],
  '指数函数': ['exponential_function|指数函数', 'function|函数', 'math|数学'],
  '对数函数': ['logarithmic_function|对数函数', 'function|函数', 'math|数学'],
  '三角函数': ['trigonometric_function|三角函数', 'function|函数', 'math|数学'],
  '反三角函数': ['inverse_trig|反三角函数', 'trigonometric_function|三角函数', 'math|数学'],
  '复合函数': ['composite_function|复合函数', 'function|函数', 'math|数学'],
  '初等函数': ['elementary_function|初等函数', 'function|函数', 'math|数学'],
  // 运算侧：原来「幂」「指数」「立方」全是泛标签或错的
  '幂': ['exponentiation|乘方', 'power_function|幂函数', 'math|数学'],
  '乘幂': ['exponentiation|乘方', 'math|数学'],
  '立方': ['cube_solid|正方体', 'exponentiation|乘方', 'cubic|体'],
  '三次方': ['exponentiation|乘方', 'math|数学'],
  '指数': ['exponentiation|乘方', 'exponential_function|指数函数', 'Quantity|数量'],
};
let m = 0;
for (const [w, v] of Object.entries(words)) {
  if (!lex.entries[w]) { lex.entries[w] = v; m++; }
}
fs.writeFileSync(LP, JSON.stringify(lex, null, 2));
console.log('词表新增', m, '条；总数', Object.keys(lex.entries).length);
