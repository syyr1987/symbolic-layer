/* 三角函数的证明能不能推到定义 —— 拿 (sin x)' = cos x 试 */
import { createSemanticLayer } from './loader.js';
const L = createSemanticLayer();
const S = L.sememes;

const need = [
  ['和角公式', 'sin(x+h) = sin x·cos h + cos x·sin h', ['angle_sum_formula', '和角公式', 'addition_formula', '三角恒等变换']],
  ['基本极限 sin(h)/h → 1', 'lim[h→0] sin(h)/h = 1', ['basic_limit', '重要极限', 'sinh_over_h', '夹逼定理', 'squeeze']],
];

console.log('═══════ 命题：(sin x)\' = cos x ═══════\n');
console.log('  【定义】f\'(x) = lim[h→0] (f(x+h) - f(x)) / h');
console.log('  【代入】= lim[h→0] (sin(x+h) - sin x) / h');
console.log('\n  下一步要用和角公式展开 sin(x+h) —— 查一下库里有没有：\n');

for (const [name, formula, keys] of need) {
  const found = keys.filter(k => Object.keys(S).some(kk => kk.includes(k) || (S[kk] && S[kk].zh === k)));
  const ok = found.length > 0;
  console.log(`  ${ok ? '✓' : '✗'} ${name}`);
  console.log(`      ${formula}`);
  if (ok) console.log(`      命中：${found.join('、')}`);
  else console.log(`      库里没有 —— 搜过 ${keys.join(' / ')}，一条都没命中`);
  console.log();
}

console.log('═══════ 结论 ═══════\n');
console.log('  (x^n)\' 能一路推到定义，因为二项式定理在库里（binomial_theorem|二项式定理）。');
console.log('  (sin x)\' 推不下去 —— 不是引擎不会，是数据缺两块：');
console.log('    1. 和角公式（把 sin(x+h) 拆开）');
console.log('    2. 基本极限 sin(h)/h → 1（最后取极限要它）');
console.log('\n  现在正弦法则的证明链只到「依据导数」这一句声明，到不了定义。');
console.log('  补上这两条数据，链才真能落到定义上 —— 不用改一行代码。');
