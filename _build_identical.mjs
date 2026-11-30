/**
 * 把「N 个元件…均为 X」这个句式落到义原上
 *
 * 不是外挂一个正则抽取器 —— 这个句式本身就是一个语义单元：
 *   「两杆的电阻均为 R」= 两个元件 + 同一个值 + 在同一个回路里
 * 它该在义原层有个落点，计算靠义原自己的法则，和别的法则一样走 BFS。
 *
 * 建三个：
 *   概念  identical_elements|相同元件        —— 「多个元件规格相同」这个关系本身
 *   法则  phys_series_identical             —— n 个相同电阻串联，Rtot = n*R1
 *   法则  phys_parallel_identical           —— n 个相同电阻并联，Rtot = R1/n
 *
 * 为什么符号用 R1 不用 R：题面「电阻均为 R」里的 R 是单个元件，
 * 而欧姆定律里的 R 是回路总量 —— 同一个字母指两个东西。
 * 法则里把单个叫 R1、总量叫 Rtot，映射由语义层的量身份声明负责。
 */
import fs from 'fs';

const PATH = './core/sememes.json';
const J = JSON.parse(fs.readFileSync(PATH, 'utf8'));
const E = J.entries;

const W = 'science:physics:electromagnetism';

const add = {};

/* ── 概念：相同元件 ── */
add['identical_elements|相同元件'] = {
  zh: '相同元件', en: 'identical elements',
  up: ['Attribute|属性'],
  world: W,
  layer: 'entity',
  src: 'manual',
  note: '多个元件的某个物理量规格相同，每个都是同一个值 —— 题面写成「N 根/只/个…均为 X」或「N 个相同 X」。它不是一种元件，是元件之间的一种关系，所以归属性不归实体。它本身不给数，作用是让「N 个相同值」这件事在义原层有个落点：串联时总量是单个的 N 倍，并联时是 1/N。没有这个落点，题面这句话就只能靠外面的正则去猜，那是把语义层拆了。',
  context: { cue: ['均为', '相同', '每个都', '各为', '规格相同'], note: '物理关系。' },
};

/* ── 法则：n 个相同电阻串联 ── */
add['phys_series_identical|n个相同电阻串联'] = {
  zh: 'n个相同电阻串联', en: 'n identical resistors in series',
  up: ['series_circuit|串联电路', 'identical_elements|相同元件'],
  world: W,
  src: 'manual', kind: '法则', for_calc: 'phys_series_identical',
  symbols: { Rtot: 'Rtot', n: 'n', R1: 'R1' },
  calc: { Rtot: 'n*R1', n: 'Rtot/R1', R1: 'Rtot/n' },
  form: 'Rtot = n*R1',
  math_form: 'direct_proportion|正比',
  domain: { world: W, invalid_when: ['各元件阻值不同（要用 R=R1+R2+…）', '非线性元件'] },
  note: 'n 个阻值都是 R1 的电阻串联，总电阻是单个的 n 倍。它是 phys_series_resistance（R=R1+R2）在所有元件相同时的闭合形式 —— 不是特例，是把「逐项相加」压成一个乘法。符号用 R1 不用 R：题面的 R 指单个元件，欧姆定律的 R 指回路总量，同一个字母两个意思，法则里必须分开。',
  context: { cue: ['均为', '相同', '串联'], note: '物理法则。' },
};

/* ── 法则：n 个相同电阻并联 ── */
add['phys_parallel_identical|n个相同电阻并联'] = {
  zh: 'n个相同电阻并联', en: 'n identical resistors in parallel',
  up: ['parallel_circuit|并联电路', 'identical_elements|相同元件'],
  world: W,
  src: 'manual', kind: '法则', for_calc: 'phys_parallel_identical',
  symbols: { Rtot: 'Rtot', n: 'n', R1: 'R1' },
  calc: { Rtot: 'R1/n', n: 'R1/Rtot', R1: 'Rtot*n' },
  form: 'Rtot = R1/n',
  math_form: 'inverse_proportion|反比',
  domain: { world: W, invalid_when: ['各支路阻值不同（要用 1/R=1/R1+1/R2+…）', '非线性元件'] },
  note: 'n 个阻值都是 R1 的电阻并联，总电阻是单个的 1/n —— 比任何一个都小，这一点常被直觉搞反。n 个相同电阻并联也等价于「一根电阻为 R1 的导线切成 n 段并起来」。',
  context: { cue: ['均为', '相同', '并联'], note: '物理法则。' },
};

let added = 0;
for (const [k, v] of Object.entries(add)) {
  if (E[k]) { console.log('已存在，跳过:', k); continue; }
  E[k] = v; added++;
}
J.count = Object.keys(E).length;
fs.writeFileSync(PATH, JSON.stringify(J, null, 1));
console.log('新增', added, '条；总数', J.count);
