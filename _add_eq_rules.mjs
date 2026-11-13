// 往义原库加「方程变形法则」—— 求根的规则，和求导的 form 是同一套机制。
// form 语法：左式 = 右式 => 新左式 = 新右式
//   `∨` 分隔多解（一个方程变两个）
//   单字母变量名（u/v/c/n/a）是通配符，匹配时绑定实际子树
import fs from 'fs';

const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));

const ADD = {
  'equation_rule|方程变形法则': {
    zh: '方程变形法则', en: 'equation transformation rule',
    up: ['equation|方程'], world: 'science:math', src: 'manual',
    note: '解方程不套现成公式，靠变形：每一步把一个等式换成与它等价的另一个等式，直到左边只剩未知数。等价性由「两边同做一件事」保证。',
  },

  'eq_move_add|移项（加减）': {
    zh: '移项（加减）', en: 'transposition by addition',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '两边同减同一个式子，等式仍成立。把不含未知数的项挪到另一边，离「左边只剩未知数」近一步。',
    form: 'u + v = c => u = c - v',
    from: ['equation_rule|方程变形法则', 'equality|等式'],
    for_calc: 'eq_move_add',
  },
  'eq_move_mul|移项（乘除）': {
    zh: '移项（乘除）', en: 'transposition by division',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '两边同除一个不为零的式子，等式仍成立。除之前必须确认它不为零，否则会凭空丢解或多解。',
    form: 'u * v = c => u = c / v',
    from: ['equation_rule|方程变形法则', 'equality|等式'],
    for_calc: 'eq_move_mul',
  },

  'eq_zero_product|零积原理': {
    zh: '零积原理', en: 'zero product property',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '两个东西乘起来是零，至少有一个是零。把一个方程拆成两个 —— 这是因式分解能解方程的全部理由。',
    form: 'u * v = 0 => u = 0 ∨ v = 0',
    from: ['equation_rule|方程变形法则'],
    for_calc: 'eq_zero_product',
  },

  'eq_power_odd|奇次幂方程': {
    zh: '奇次幂方程', en: 'odd power equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '奇数次幂在实数上是一一映射，两边开同样的奇次方即可，只有一支解，不需要正负号。',
    form: 'u^n = c => u = c^(1/n)',
    from: ['equation_rule|方程变形法则', 'root_value|方根', 'inverse_function|反函数'],
    for_calc: 'eq_power_odd',
  },
  'eq_power_even|偶次幂方程': {
    zh: '偶次幂方程', en: 'even power equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '偶数次幂不是一一映射，开方必须补负号那一支。漏掉负根是解方程最常见的丢解。',
    form: 'u^n = c => u = c^(1/n) ∨ u = -(c^(1/n))',
    from: ['equation_rule|方程变形法则', 'root_value|方根', 'square_root|开方'],
    for_calc: 'eq_power_even',
  },

  'eq_exponential|指数方程还原': {
    zh: '指数方程还原', en: 'exponential equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '未知数在指数上，两边取对数把它请下来。取之前要求右边为正 —— 指数函数的值域是正数，右边非正就是无解。',
    form: 'a^u = c => u = ln(c)/ln(a)',
    from: ['equation_rule|方程变形法则', 'exponential_law|指数律', 'logarithm|对数', 'inverse_function|反函数'],
    for_calc: 'eq_exponential',
  },
  'eq_ln|自然对数方程还原': {
    zh: '自然对数方程还原', en: 'natural log equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '对数在左边，两边取指数把它请下来。取完必须回代验定义域 —— 对数的真数必须为正，这一步最容易被忘。',
    form: 'ln(u) = c => u = e^c',
    from: ['equation_rule|方程变形法则', 'natural_log|自然对数', 'inverse_function|反函数'],
    for_calc: 'eq_ln',
  },
  'eq_log10|常用对数方程还原': {
    zh: '常用对数方程还原', en: 'common log equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '同自然对数，只是底是 10。两边取 10 的幂。',
    form: 'log(u) = c => u = 10^c',
    from: ['equation_rule|方程变形法则', 'logarithm|对数', 'logarithm_law|对数律'],
    for_calc: 'eq_log10',
  },

  'eq_sine|正弦方程': {
    zh: '正弦方程', en: 'sine equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: 'sin 在一个周期里取到同一个值两次：一次在上升段，一次在下降段，两支相差 π。解必须写全两支，只写 asin 那一支会丢一半解。',
    form: 'sin(u) = c => u = asin(c) ∨ u = pi - asin(c)',
    from: ['equation_rule|方程变形法则', 'sine_rule|正弦求导法则'],
    for_calc: 'eq_sine',
  },
  'eq_cosine|余弦方程': {
    zh: '余弦方程', en: 'cosine equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: 'cos 是偶函数，正负两个角取到同一个值，两支互为相反数。',
    form: 'cos(u) = c => u = acos(c) ∨ u = -acos(c)',
    from: ['equation_rule|方程变形法则', 'cosine_rule|余弦求导法则'],
    for_calc: 'eq_cosine',
  },
};

let added = 0, skipped = 0;
for (const [k, v] of Object.entries(ADD)) {
  if (j.entries[k]) { skipped++; continue; }
  j.entries[k] = v; added++;
}
j.count = Object.keys(j.entries).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2), 'utf8');
console.log(`新增 ${added} 条，跳过 ${skipped} 条，现共 ${j.count} 条`);
