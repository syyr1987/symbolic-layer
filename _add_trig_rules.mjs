import fs from 'fs';
const P = 'core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = j.entries;

const rules = {
  'trig_sum_to_product_sin_m|正弦差化积': {
    zh: '正弦差化积', en: 'sine difference to product',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '两个正弦相减能变成一个乘积，这才是它值钱的地方：乘积等于零可以拆成两支分别解，和式等于零拆不动。所以解 sinA=sinB 的关键不是记住公式，是看出「它能变成能拆的形状」。',
    form: 'sin(u) - sin(v) = 0 => 2*cos((u+v)/2)*sin((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'sine|正弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_sin_m', guard: 'none',
  },
  'trig_sum_to_product_sin_p|正弦和化积': {
    zh: '正弦和化积', en: 'sine sum to product',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '正弦相加化积，和相减只差一个符号的位置：相加出 sin·cos，相减出 cos·sin。',
    form: 'sin(u) + sin(v) = 0 => 2*sin((u+v)/2)*cos((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'sine|正弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_sin_p', guard: 'none',
  },
  'trig_sum_to_product_cos_m|余弦差化积': {
    zh: '余弦差化积', en: 'cosine difference to product',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '余弦相减化积出两个正弦的乘积，而且带负号 —— 负号不影响零积（-2AB=0 和 AB=0 同解），但写的时候不能丢。',
    form: 'cos(u) - cos(v) = 0 => (-2)*sin((u+v)/2)*sin((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'cosine|余弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_cos_m', guard: 'none',
  },
  'trig_sum_to_product_cos_p|余弦和化积': {
    zh: '余弦和化积', en: 'cosine sum to product',
    up: ['trigonometric_identity|三角恒等式'], world: 'science:math', src: 'manual',
    note: '余弦相加化积出两个余弦的乘积，没有负号。这一支在解 cosA=cosB 时用得上。',
    form: 'cos(u) + cos(v) = 0 => 2*cos((u+v)/2)*cos((u-v)/2) = 0',
    from: ['trigonometric_identity|三角恒等式', 'cosine|余弦', 'eq_zero_product|零积原理'],
    for_calc: 'eq_trig_sum_to_product_cos_p', guard: 'none',
  },
  'eq_tangent|正切方程': {
    zh: '正切方程', en: 'tangent equation',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '正切在一个周期内是单调的，所以只给一支解，不像正弦余弦要补第二支。代价是定义域：tan 在 pi/2+k*pi 处没有值，解出来要避开这些点。',
    form: 'tan(u) = c => u = atan(c)',
    from: ['equation_rule|方程变形法则', 'tangent_function|正切'],
    for_calc: 'eq_tangent', guard: 'u_has_var',
  },
};

let added = 0;
for (const [k, v] of Object.entries(rules)) {
  if (E[k]) { console.log('已存在，跳过:', k); continue; }
  E[k] = v; added++;
}
j.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2));
console.log(`新增 ${added} 条，总数 ${j.count}`);
