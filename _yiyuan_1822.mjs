import fs from 'fs';

/* 补「切线 / 极值 / 驻点 / 函数值」四个义原 —— 这轮中文入口要能听懂这些词。
   现在「切线」被认成 linear|线（几何的线），「极值」被认成 Amount|多少，
   都是泛标签，落不到具体运算上。 */

const P = 'core/sememes_ext.json';
const ext = JSON.parse(fs.readFileSync(P, 'utf8'));

const add = {
  'tangent_line|切线': {
    zh: '切线', en: 'tangent line', up: ['linear|线'], src: 'manual', world: 'science:math',
    note: '跟曲线只在一个点接触、且方向跟曲线在该点导数一致的直线。⚠ 跟割线的区别：割线过两点，切线只过一点。切线斜率就是导数在该点的值 —— 这是导数的几何意义，也是「导数」这个概念最早被发明出来的原因（求曲线切线）。',
  },
  'extremum|极值': {
    zh: '极值', en: 'extremum', up: ['math_analysis|数学分析'], src: 'manual', world: 'science:math',
    note: '函数在某点附近的局部最大或最小值。⚠ 「局部」是关键：极值是邻域内的最大最小，最值是整个定义域上的。求极值先找驻点（导数为 0），再看二阶导符号或导数是否变号。',
  },
  'stationary_point|驻点': {
    zh: '驻点', en: 'stationary point', up: ['extremum|极值'], src: 'manual', world: 'science:math',
    note: '导数为 0 的点。⚠ 驻点不一定是极值点（x³ 在 0 处导数为 0 但不是极值），但极值点一定落在驻点或不可导点上。这个「不一定」是学生最容易搞混的地方。',
  },
  'function_value|函数值': {
    zh: '函数值', en: 'function value', up: ['function|函数'], src: 'manual', world: 'science:math',
    note: '把自变量代入函数算出的那个数。它跟「函数表达式」是两回事：表达式是规则，函数值是规则作用在一个点上的结果。',
  },
};

let n = 0;
for (const [k, v] of Object.entries(add)) if (!ext.entries[k]) { ext.entries[k] = v; n++; }
fs.writeFileSync(P, JSON.stringify(ext, null, 1));
console.log('新增义原', n, '条；entries', Object.keys(ext.entries).length);

const LP = 'core/lexicon_fix.json';
const lex = JSON.parse(fs.readFileSync(LP, 'utf8'));
const words = {
  '切线': ['tangent_line|切线', 'linear|线'],
  '切线斜率': ['tangent_line|切线', 'derivative|导数'],
  '切线方程': ['tangent_line|切线'],
  '极值': ['extremum|极值'],
  '极值点': ['extremum|极值', 'stationary_point|驻点'],
  '驻点': ['stationary_point|驻点'],
  '函数值': ['function_value|函数值'],
  '定积分': ['definite_integral|定积分', 'integral|积分'],
};
let m = 0;
for (const [w, v] of Object.entries(words)) if (!lex.entries[w]) { lex.entries[w] = v; m++; }
fs.writeFileSync(LP, JSON.stringify(lex, null, 2));
console.log('词表新增', m, '条；总数', Object.keys(lex.entries).length);
