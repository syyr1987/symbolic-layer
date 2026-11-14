/**
 * 组合测试：一道题要两条法则，串起来算不算得对。
 *
 * 前四条法则（距离、韦达、递推、弦长）单独都能算。但一道真题往往要用两条 ——
 * 「直线与椭圆交于 A、B，弦长多少」这条，人算的时候是：
 *
 *   联立得 a、b、c  →  韦达给 |x1-x2|  →  乘 sqrt(1+k²)  →  弦长
 *
 * 中间那一步是韦达的结论，最后那一步是弦长公式的结论。也就是说弦长公式
 * 这个法则，在逻辑上是站在韦达上面的。
 *
 * 这一轮验的是「两条路径算出同一个数」：
 *
 *   路径 A：韦达给差，人写一步乘法
 *   路径 B：弦长公式自己从 a、b、c 直接算
 *
 * 两条路径完全独立（A 用 vieta 的 diff，B 用 chord 的 sqrt(Δ)/|a|），
 * 结果一致才说明两条法则对同一个量说的是同一件事。
 *
 * 但要说清楚一件事：**这个「串」是人在代码里串的，不是机器串的。**
 * 机制上现在没有「谁先跑、谁把输出交给谁」这套东西 —— 谓词层能查闭合
 * （见 _reg_closure_pred.mjs），但闭合只是必要条件，不是调度。
 */
import fs from 'fs';
import { calcLaw } from './sememe_calc.js';

const j = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const vieta = j.entries['vieta|韦达定理'];
const chord = j.entries['chord_length|弦长公式'];

let ok = 0, bad = 0;
const chk = (name, got, want, tol = 1e-9) => {
  const scale = Math.max(1, Math.abs(want));
  const pass = Math.abs(got - want) <= tol * scale;
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}　得 ${got}　应为 ${want}`);
};
const chkTrue = (name, cond, extra = '') => {
  cond ? ok++ : bad++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? `　${extra}` : ''}`);
};

console.log('=== 两道法则对同一个量说的是不是同一件事 ===');
{
  const cases = [
    ['椭圆 x²/4 + y² = 1，直线 y = x + 1', { a: 5, b: 8, c: 0 }, 1],
    ['圆 x² + y² = 5，直线 y = 2x', { a: 5, b: 0, c: -5 }, 2],
    ['同根但 a 为负（-5x²-8x+2=0），k = -1', { a: -5, b: -8, c: 2 }, -1],
  ];
  for (const [name, quad, k] of cases) {
    const v = calcLaw(vieta, { eq: quad });
    // 路径 A：韦达给「差」，人写一步乘法
    const pathA = v.diff * Math.sqrt(1 + k * k);
    // 路径 B：弦长公式自己从 a、b、c 直接算
    const pathB = calcLaw(chord, { quad, line: { k } });
    chk(`${name}　路径 A（韦达的差 × 斜率因子）`, pathA, pathB);
  }
}

console.log('\n=== 差这一截，两条法则必须给出同一个数 ===');
{
  // 弦长公式的 calc 里把 sqrt(Δ)/|a| 内联了；韦达的 calc 里 diff 是
  //   sqrt(Δ)/|a|。两处写的是同一个式子，但写了两遍 —— 这就是
  //   「compress 把上游结论内联」的代价：算法上自包含，依赖上却断开了。
  const quad = { a: 5, b: 8, c: 0 };
  const v = calcLaw(vieta, { eq: quad });
  const byHand = Math.sqrt(quad.b ** 2 - 4 * quad.a * quad.c) / Math.abs(quad.a);
  chk('韦达的 diff = sqrt(Δ)/|a|', v.diff, byHand);
  // 弦长公式算出的弦长，除以斜率因子，应该回到同一个差
  const chordLen = calcLaw(chord, { quad, line: { k: 1 } });
  chk('弦长 ÷ sqrt(1+k²) 回到韦达的 diff', chordLen / Math.SQRT2, v.diff);
}

console.log('\n=== 链在谓词层是闭合的（这一步是机器查的，不是人看的）===');
{
  const parsePred = s => {
    const m = String(s).match(/^([A-Za-z_][A-Za-z0-9_]*)\s*\((.*)\)\s*$/);
    return m ? { name: m[1], arity: m[2].split(',').filter(x => x.trim()).length } : { name: String(s), arity: null };
  };
  const producers = new Map();
  for (const [k, e] of Object.entries(j.entries)) {
    if (e.concludes) {
      const p = parsePred(e.concludes);
      if (!producers.has(p.name)) producers.set(p.name, []);
      producers.get(p.name).push({ key: k, arity: p.arity });
    }
  }
  const need = (key, pred) => {
    const p = parsePred(pred);
    return (producers.get(p.name) || []).filter(x => x.arity === p.arity).map(x => x.key);
  };
  chkTrue('「联立」产出 quadratic_equation，被「韦达」用上',
    need('vieta', 'quadratic_equation(?eq, ?a, ?b, ?c)').includes('line_conic_intersect|直线与圆锥曲线联立'));
  chkTrue('「韦达」产出 vieta(?a,?b,?c,?sum,?product,?diff)，被「弦长」用上',
    need('chord', 'vieta(?a, ?b, ?c, ?sum, ?product, ?diff)').includes('vieta|韦达定理'));
}

console.log('\n=== 但这一轮没做到的（说清楚，不含糊）===');
{
  console.log('  1. 「联立」没有 calc —— 它算不出 a、b、c。上面每一组 a、b、c 都是手填的。');
  console.log('     为什么难：它的 calc 是「一组量」，三个系数是同一步的产物，');
  console.log('     而 calc.from 现在是「一个表达式对一步的 lhs」，单个系数没法和整式比。');
  console.log('  2. 变量绑定没有 —— 联立的 ?a 和韦达的 ?a 是不是同一个数，机器不知道。');
  console.log('  3. 没有调度 —— 谁先跑、输出怎么交给下一条，全靠调用方写代码。');
  console.log('  所以现在的「串」是：人按谓词链写调用，机器能查这条链闭不闭合。');
  console.log('  这是必要条件，不是自动求解。');
}

console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
process.exit(bad === 0 ? 0 : 1);
