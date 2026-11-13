import fs from 'fs';
const P = 'core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = j.entries;

// 带系数的那四条改成「加法形式 + 系数关系 guard」。
//   原来的写法 `a*sin(u) - a*sin(v)` 有个结构问题：
//   减号被解析成 `(-1)*(a*sin(v))`，多出一层乘法；
//   而实际式子 `-5*sin(x)` 是 `(-5)*sin(x)`，只有一层。同一个意思两种结构，永远对不上。
//   换成 `a*sin(u) + b*sin(v)` 加 guard b_eq_neg_a，结构就一致了，
//   而且顺带能表达「系数不等就不该化积」这个数学事实。
const fix = {
  'trig_sum_to_product_sin_m_a|正弦差化积（带系数）': {
    form: 'a*sin(u) + b*sin(v) = 0 => 2*a*cos((u+v)/2)*sin((u-v)/2) = 0',
    guard: 'b_eq_neg_a',
    note: '两项系数互为相反数才能把系数提出来再化积。两个位置用不同通配符 a、b，靠 guard 绑死 b=-a —— 写成同一个通配符反而对不上结构（减号会多出一层乘法）。系数不等的情形（2sinA-3sinB）提不出来，也确实没有简单的积形式。',
  },
  'trig_sum_to_product_sin_p_a|正弦和化积（带系数）': {
    form: 'a*sin(u) + b*sin(v) = 0 => 2*a*sin((u+v)/2)*cos((u-v)/2) = 0',
    guard: 'b_eq_a',
    note: '两项系数相同才能把系数提到括号外再化积。相加时两个半角的三角函数对调：相加出 sin·cos，相减出 cos·sin。',
  },
  'trig_sum_to_product_cos_m_a|余弦差化积（带系数）': {
    form: 'a*cos(u) + b*cos(v) = 0 => (-2*a)*sin((u+v)/2)*sin((u-v)/2) = 0',
    guard: 'b_eq_neg_a',
    note: '余弦相减化积出两个正弦的乘积，而且带负号。负号不影响零积（-2AB=0 和 AB=0 同解），但写全才知道式子原本长什么样。',
  },
  'trig_sum_to_product_cos_p_a|余弦和化积（带系数）': {
    form: 'a*cos(u) + b*cos(v) = 0 => 2*a*cos((u+v)/2)*cos((u-v)/2) = 0',
    guard: 'b_eq_a',
    note: '余弦相加化积出两个余弦的乘积。求 f(x)=5cos(x)-cos(5x) 这类函数的驻点时，先用它把导数的和式拆成积，再用零积原理分成两支。',
  },
};

for (const [k, v] of Object.entries(fix)) {
  if (!E[k]) { console.log('缺失:', k); continue; }
  Object.assign(E[k], v);
}
fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log('改完 4 条，总数', Object.keys(E).length);
