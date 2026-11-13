import fs from 'fs';

/* 补「解集 / 偏导数 / 多元函数」——这轮要支持不等式和多变量求导。
   现在「解集」查不到，「偏导数」查不到，「多元函数」查不到。 */

const P = 'core/sememes_ext.json';
const ext = JSON.parse(fs.readFileSync(P, 'utf8'));

const add = {
  'solution_set|解集': {
    zh: '解集', en: 'solution set', up: ['inequality|不等式'], src: 'manual', world: 'science:math',
    note: '满足不等式（或方程）的全部值组成的集合。⚠ 不等式的解集通常是一个区间或几个区间的并，不是几个孤立的数 —— 这是它跟方程解最本质的区别。方程的解是点，不等式的解是段。',
  },
  'partial_derivative|偏导数': {
    zh: '偏导数', en: 'partial derivative', up: ['derivative|导数'], src: 'manual', world: 'science:math',
    note: '多元函数对其中一个变量求导，其他变量当常数看。⚠ 跟全导数的区别：全导数要算所有变量的变化，偏导数只管一个。符号是 ∂ 不是 d，就是为了提醒「只对这一个变量求」。',
  },
  'multivariate_function|多元函数': {
    zh: '多元函数', en: 'multivariate function', up: ['function|函数'], src: 'manual', world: 'science:math',
    note: '自变量不止一个的函数，比如 f(x,y)=x²+y²。它的图像是曲面不是曲线，所以「切线」变成「切平面」，导数变成「梯度」。',
  },
  'gradient|梯度': {
    zh: '梯度', en: 'gradient', up: ['partial_derivative|偏导数'], src: 'manual', world: 'science:math',
    note: '把所有偏导数排成一个向量。它指向函数增长最快的方向，长度是那个方向的变化率 —— 这是多元微积分里最有用的一个概念，机器学习里所有的梯度下降都建立在它上面。',
  },
};

let n = 0;
for (const [k, v] of Object.entries(add)) if (!ext.entries[k]) { ext.entries[k] = v; n++; }
fs.writeFileSync(P, JSON.stringify(ext, null, 1));
console.log('新增义原', n, '条；entries', Object.keys(ext.entries).length);

const LP = 'core/lexicon_fix.json';
const lex = JSON.parse(fs.readFileSync(LP, 'utf8'));
const words = {
  '解集': ['solution_set|解集', 'inequality|不等式'],
  '偏导数': ['partial_derivative|偏导数', 'derivative|导数'],
  '偏导': ['partial_derivative|偏导数'],
  '偏微分': ['partial_derivative|偏导数'],
  '多元函数': ['multivariate_function|多元函数', 'function|函数'],
  '梯度': ['gradient|梯度', 'partial_derivative|偏导数'],
  '大于': ['inequality|不等式'],
  '小于': ['inequality|不等式'],
  '大于等于': ['inequality|不等式'],
  '小于等于': ['inequality|不等式'],
};
let m = 0;
for (const [w, v] of Object.entries(words)) if (!lex.entries[w]) { lex.entries[w] = v; m++; }
fs.writeFileSync(LP, JSON.stringify(lex, null, 2));
console.log('词表新增', m, '条；总数', Object.keys(lex.entries).length);
