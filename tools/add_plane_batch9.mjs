/**
 * 第九批 —— 锐角三角函数（九下 28 章）。
 *
 * 这一批和前面八批不一样：它不造新谓词表达「关系」，而是真的算一个数 —— 比值。
 *
 * 但计算不在证明层做。分数这一层早就有：
 *   义原 fraction|分数 定的是「把 1 分成若干份取几份」，
 *   ratio.js 是它的实现（parse / addR / mulR / divR / eqR，eqR 用交叉相乘判等）。
 * 证明层只负责把两条边的平方喂进去、拿回一个规范写法。
 *
 * ── 为什么全是平方形式 ──
 * sin A = 对边/斜边，可对边和斜边都只有平方（sq 存的是长度平方，不开方）。
 * 所以这里算的是 sin²A，不是 sin A。好处是 sin² 全是分数，写得出来；
 * 要是写 sin A，sin30°=1/2 没问题，sin45°=√2/2 就写不出来了。
 * 代价是角度值本身没有 —— 特殊角那三条（sin²30=1/4 等）只能靠外部给定角度才用得上，
 * 而我们现在没有「角等于多少度」的谓词，所以这一批只做「边 → 比值」和「比值之间」的关系。
 *
 * ── 为什么数值位必须统一写法 ──
 * 证明层是字符串精确匹配。0.75 和 3/4 是同一个值，字符串却不相等。
 * 所以 build 一律走 R.str()，同一个值永远同一个串。
 */
import fs from 'fs';
import path from 'path';
const P = path.join(import.meta.dirname, '..', 'core', 'sememes.json');
const J = JSON.parse(fs.readFileSync(P, 'utf8'));
const E = J.entries;

const W = (zh, extra) => ({ zh, world: 'science:math', src: 'manual', guard: 'none', ...extra });

const NEW = {
  'plane_trig_sin2_def|正弦平方的定义': W('正弦平方的定义', {
    en: 'sine_squared_definition',
    up: ['sine|正弦'],
    note: '直角三角形中，锐角的正弦等于它的对边比斜边。这里记的是平方 —— sin²∠ABC = AC²/AB²，因为边长只有平方没有开方。平方形式和原式等价：两边都是正数，平方是一一对应的。',
    form: '∠ACB = 90°  =>  sin²∠ABC = AC² / AB²',
    concludes: 'sin2(?a,?b,?c, ?r)',
    premises: ['ang_right(?a,?c,?b)', 'sq(?a,?c, ?n1)', 'sq(?a,?b, ?n2)'],
    build: { '?r': 'ratio(?n1,?n2)' },
    for_calc: 'plane_trig_sin2_def',
  }),

  'plane_trig_cos2_def|余弦平方的定义': W('余弦平方的定义', {
    en: 'cosine_squared_definition',
    up: ['cosine|余弦'],
    note: '直角三角形中，锐角的余弦等于它的邻边比斜边。sin 和 cos 的分母都是斜边，只有分子换了一条边 —— 这就是为什么同一个锐角的 sin² + cos² 恒等于 1。',
    form: '∠ACB = 90°  =>  cos²∠ABC = BC² / AB²',
    concludes: 'cos2(?a,?b,?c, ?r)',
    premises: ['ang_right(?a,?c,?b)', 'sq(?b,?c, ?n1)', 'sq(?a,?b, ?n2)'],
    build: { '?r': 'ratio(?n1,?n2)' },
    for_calc: 'plane_trig_cos2_def',
  }),

  'plane_trig_tan2_def|正切平方的定义': W('正切平方的定义', {
    en: 'tangent_squared_definition',
    up: ['tangent|正切'],
    note: '直角三角形中，锐角的正切等于它的对边比邻边。tan 和 sin、cos 的区别是不含斜边 —— 所以 tan 只跟两条直角边有关，斜边怎么变都不影响它。',
    form: '∠ACB = 90°  =>  tan²∠ABC = AC² / BC²',
    concludes: 'tan2(?a,?b,?c, ?r)',
    premises: ['ang_right(?a,?c,?b)', 'sq(?a,?c, ?n1)', 'sq(?b,?c, ?n2)'],
    build: { '?r': 'ratio(?n1,?n2)' },
    for_calc: 'plane_trig_tan2_def',
  }),

  'plane_trig_comp|互余两角的正余弦关系': W('互余两角的正余弦关系', {
    en: 'complementary_angles_sin_cos',
    up: ['sine|正弦', 'cosine|余弦'],
    note: '直角三角形两个锐角互余，其中一个角的正弦等于另一个角的余弦。这条不用算 —— 直接看出 sin²∠ABC 和 cos²∠BAC 是同一个比值 AC²/AB²，所以共享 ?r。',
    form: '∠ACB = 90°  =>  sin²∠ABC = cos²∠BAC',
    concludes: 'sin2(?a,?b,?c, ?r)',
    premises: ['ang_right(?a,?c,?b)', 'cos2(?b,?a,?c, ?r)'],
    for_calc: 'plane_trig_comp',
  }),

  'plane_trig_pythagorean|同角正余弦平方和为一': W('同角正余弦平方和为一', {
    en: 'sin_squared_plus_cos_squared',
    up: ['trigonometric_identity|三角恒等式'],
    note: '同一个锐角的正弦平方与余弦平方之和等于 1。写成「已知 sin² 求 cos²」的形式 —— 恒等式本身没法当结论证，但「由 sin² 算出 cos²」是实打实能用的。这也是勾股定理换了个说法：AC²/AB² + BC²/AB² = (AC²+BC²)/AB² = 1。',
    form: 'sin²∠ABC 已知  =>  cos²∠ABC = 1 − sin²∠ABC',
    concludes: 'cos2(?a,?b,?c, ?r)',
    premises: ['sin2(?a,?b,?c, ?s1)'],
    build: { '?r': 'ratio_sub(1, ?s1)' },
    for_calc: 'plane_trig_pythagorean',
  }),
};

let added = 0, skipped = 0;
for (const [k, v] of Object.entries(NEW)) {
  if (E[k]) { skipped++; continue; }
  E[k] = v; added++;
}
J.count = Object.keys(E).length;
fs.writeFileSync(P, JSON.stringify(J, null, 2));
console.log(`新增 ${added} 条，跳过 ${skipped} 条，总计 ${J.count} 条`);
