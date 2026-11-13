// 补两条：系数化一、二次方程求根
import fs from 'fs';
const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));

const ADD = {
  'eq_div_coef|系数化一': {
    zh: '系数化一', en: 'divide out the coefficient',
    up: ['equation_rule|方程变形法则'], world: 'science:math', src: 'manual',
    note: '未知数前面挂着数字系数，两边同除这个系数就剩光杆未知数。和移项（乘除）是一回事，只是方向反过来 —— 除的是系数，不是未知数。',
    form: 'a * u = c => u = c / a',
    from: ['equation_rule|方程变形法则', 'equality|等式'],
    for_calc: 'eq_div_coef', guard: 'u_has_var',
  },
  'eq_quadratic|二次方程求根公式': {
    zh: '二次方程求根公式', en: 'quadratic formula',
    up: ['quadratic_equation|一元二次方程'], world: 'science:math', src: 'manual',
    note: '配方法的结果，不是天上掉下来的：把 ax²+bx+c=0 配方成 (x+b/2a)²=(b²−4ac)/4a²，两边开方即得。判别式 b²−4ac 决定实根有几个 —— 负的没有实根，零的只有一个（重根）。',
    form: 'a * u^2 + b * u + c = 0 => u = (-b + sqrt(b^2 - 4*a*c))/(2*a) ∨ u = (-b - sqrt(b^2 - 4*a*c))/(2*a)',
    from: ['quadratic_equation|一元二次方程', 'eq_power_even|偶次幂方程', 'square_root|开方'],
    for_calc: 'eq_quadratic', guard: 'none', solver: 'quadratic',
  },
};

let n = 0;
for (const [k, v] of Object.entries(ADD)) {
  if (j.entries[k]) { console.log('已有:', k); continue; }
  j.entries[k] = v; n++;
}
j.count = Object.keys(j.entries).length;
fs.writeFileSync(P, JSON.stringify(j, null, 2), 'utf8');
console.log(`新增 ${n} 条，现共 ${j.count} 条`);
