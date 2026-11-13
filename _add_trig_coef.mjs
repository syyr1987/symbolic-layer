import fs from 'fs';
const P = 'core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = j.entries;

// 带系数的和差化积。为什么要单独一组：
//   5sin(5x)-5sin(x) 和无系数的 sin(5x)-sin(x) 是同一件事，但 AST 形状不同，
//   模式匹配只认形状。系数相同才能提出来，所以两个位置用同一个通配符 a 绑死 ——
//   这比写「先提取公因数」更直接：提取公因数是步骤，系数相等才是条件。
const rules = {
  'trig_sum_to_product_sin_m_a|正弦差化积（带系数）': {
    zh: '正弦差化积（带系数）', en: 'sine difference to product, with coefficient',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '两项系数相同才能把系数提到括号外再化积。两个位置用同一个 a，匹配时就要求了它们相等 —— 系数不等的情形（比如 2sinA-3sinB）提不出来，也确实没有简单的积形式。',
    form: 'a*sin(u) - a*sin(v) = 0 => 2*a*cos((u+v)/2)*sin((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'sine|正弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_sin_m_a', guard: 'none',
  },
  'trig_sum_to_product_sin_p_a|正弦和化积（带系数）': {
    zh: '正弦和化积（带系数）', en: 'sine sum to product, with coefficient',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '同正弦差化积，只是相加时两个半角的三角函数对调：相加出 sin·cos，相减出 cos·sin。',
    form: 'a*sin(u) + a*sin(v) = 0 => 2*a*sin((u+v)/2)*cos((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'sine|正弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_sin_p_a', guard: 'none',
  },
  'trig_sum_to_product_cos_m_a|余弦差化积（带系数）': {
    zh: '余弦差化积（带系数）', en: 'cosine difference to product, with coefficient',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '余弦相减化积带负号，系数一并带出来。负号不影响零积，但写全才知道式子原本长什么样。',
    form: 'a*cos(u) - a*cos(v) = 0 => (-2*a)*sin((u+v)/2)*sin((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'cosine|余弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_cos_m_a', guard: 'none',
  },
  'trig_sum_to_product_cos_p_a|余弦和化积（带系数）': {
    zh: '余弦和化积（带系数）', en: 'cosine sum to product, with coefficient',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '余弦相加化积出两个余弦的乘积。求 f(x)=5cos(x)-cos(5x) 这类函数的驻点时，先用它把导数的和式拆成积，再用零积原理分成两支。',
    form: 'a*cos(u) + a*cos(v) = 0 => 2*a*cos((u+v)/2)*cos((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'cosine|余弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_cos_p_a', guard: 'none',
  },
};

let added = 0;
for (const [k, v] of Object.entries(rules)) {
  if (E[k]) { console.log('已存在:', k); continue; }
  E[k] = v; added++;
}
j.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`新增 ${added} 条，总数 ${j.count}`);
