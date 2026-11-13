// 给求根法则补 guard —— 适用条件也是规则的知识，不该写进引擎。
//   u_has_var  被解的那边必须含未知数（默认）
//   none       无方向约束（零积原理：两边都可能含未知数）
//   n_odd      幂次是奇数
//   n_even     幂次是偶数
//   c_pos      另一边为正（指数函数、偶次幂的值域限制）
import fs from 'fs';
const P = './core/sememes.json';
const j = JSON.parse(fs.readFileSync(P, 'utf8'));

const GUARD = {
  'eq_move_add|移项（加减）': 'u_has_var',
  'eq_move_mul|移项（乘除）': 'u_has_var',
  'eq_zero_product|零积原理': 'none',
  'eq_power_odd|奇次幂方程': 'n_odd',
  'eq_power_even|偶次幂方程': 'n_even+c_pos',
  'eq_exponential|指数方程还原': 'c_pos',
  'eq_ln|自然对数方程还原': 'u_has_var',
  'eq_log10|常用对数方程还原': 'u_has_var',
  'eq_sine|正弦方程': 'u_has_var',
  'eq_cosine|余弦方程': 'u_has_var',
};

let n = 0;
for (const [k, g] of Object.entries(GUARD)) {
  if (!j.entries[k]) { console.log('缺:', k); continue; }
  j.entries[k].guard = g;
  n++;
}
fs.writeFileSync(P, JSON.stringify(j, null, 2), 'utf8');
console.log(`补 guard ${n} 条`);
