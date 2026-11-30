/* 挪法则第七批（除法 = 乘法逆，三角函数平方做成义原）验证。
 *
 * 起因：主人问「求值器没除法是不是个结构问题」。
 *
 * 查完之后这个问题的形态变了三次：
 *   1. 一开始以为是「求值器缺 `/` 运算符」—— 不是。ratio.js 的 divR 早就有，
 *      除不尽给的是 `1/3` 这种精确分数，不是 0.3333。除法在有理数域内闭合。
 *   2. 然后想用 def.build 算 `ratio(?n1,?n2)` —— 不行。build 在 parts **之前**跑，
 *      而 ?n1/?n2 是 sq part 的值变量，跑 build 的时候还没取到，evalBuild 返回 null。
 *      这是第六批 build 机制的真实边界：它只能算「全由模板变量拼出来的东西」。
 *   3. 最后落在 calc 上：`?s * 分母² == 分子²`。一条除法都不用，
 *      求值器零改动 —— 因为 `*` 和多项式判等早就有了。
 *
 * 所以这一批真正做的不是「加除法」，是**把三条平级法则拆成义原**。
 * 拆完以后「除法」这个结构问题降级成「三条法则没做成义原」。
 *
 * 要验六件事：
 *   1. 三条义原立起来了，parts / calc 写对
 *   2. 三条原法则已删（不留两套）
 *   3. 正读，含**除不尽**的 1/3 —— 这是主人最在意的那个点
 *   4. sin / cos / tan 的分子分母不许串（三种比值别混）
 *   5. 直角顶点、ang_right 缺一不可
 *   6. 反读已知断 —— 记录限制，不是回归失败
 */
import { prove, lawsFrom } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_']).filter(l => !l.applies_to);

// 这一批**不传 buildFns** —— calc 方案一个 build 函数都不需要。
// 反过来说：如果哪条正读偷偷依赖了 build，这里就会挂，正好当护栏。
const run = (g, f, extra = {}) => prove(g, f, laws, {
  maxDepth: 6, maxNodes: 80000, sememes: S, ...extra,
});

let ok = 0, tot = 0;
const chk = (name, pass, extra = '') => {
  tot++; if (pass) ok++;
  console.log(`${pass ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ── 一、三条义原立起来了 ──
 *
 * 参数约定：三个点定一个角，**顶点在中间**（和 `ang(p,q,r)` 一致），
 * 第四位是比值。arity 4 → 模板是 ?p,?q,?r,?s（NAMES 取前 4 个），
 * 所以值变量必须叫 ?s —— 叫别的绑不上，而且不报错。
 */
const T = {
  sin_sq: S['sin_sq|正弦平方（谓词）'],
  cos_sq: S['cos_sq|余弦平方（谓词）'],
  tan_sq: S['tan_sq|正切平方（谓词）'],
};
for (const [p, v] of Object.entries(T)) {
  chk(`${p} 是 derived，arity 4`,
    !!v && v.layer === 'derived' && v.pred === p && v.arity === 4,
    v ? `layer=${v.layer} arity=${v.arity}` : '缺失');
}

chk('sin_sq 的 parts = 直角在 R + 对边 PR² + 斜边 PQ²',
  !!T.sin_sq && T.sin_sq.def && JSON.stringify(T.sin_sq.def.parts)
    === JSON.stringify(['ang_right(?p,?r,?q)', 'sq(?p,?r,?n1)', 'sq(?p,?q,?n2)']),
  T.sin_sq && T.sin_sq.def ? JSON.stringify(T.sin_sq.def.parts) : '无 def');

chk('cos_sq 的 parts = 直角在 R + 邻边 QR² + 斜边 PQ²',
  !!T.cos_sq && T.cos_sq.def && JSON.stringify(T.cos_sq.def.parts)
    === JSON.stringify(['ang_right(?p,?r,?q)', 'sq(?q,?r,?n1)', 'sq(?p,?q,?n2)']),
  T.cos_sq && T.cos_sq.def ? JSON.stringify(T.cos_sq.def.parts) : '无 def');

// tan 的分母是邻边不是斜边 —— 两条 sq 都不该是 PQ。
chk('tan_sq 的 parts = 直角在 R + 对边 PR² + 邻边 QR²（分母不是斜边）',
  !!T.tan_sq && T.tan_sq.def && JSON.stringify(T.tan_sq.def.parts)
    === JSON.stringify(['ang_right(?p,?r,?q)', 'sq(?p,?r,?n1)', 'sq(?q,?r,?n2)']),
  T.tan_sq && T.tan_sq.def ? JSON.stringify(T.tan_sq.def.parts) : '无 def');

// 三条共用同一个 calc 写法。改一个字都该在这里被挡住。
for (const [p, v] of Object.entries(T)) {
  chk(`${p} 的 calc = ?s * ?n2 == ?n1（除法写成乘法逆）`,
    !!v && v.def && v.def.calc === '?s * ?n2 == ?n1',
    v && v.def ? String(v.def.calc) : '无 def');
}

chk('三条定义法则已删（不留两套）',
  !S['plane_trig_sin2_def|正弦平方的定义']
  && !S['plane_trig_cos2_def|余弦平方的定义']
  && !S['plane_trig_tan2_def|正切平方的定义']);

/* ── 二、正读 ──
 *
 * 每对：除得尽 + 除不尽。**除不尽那条是重点** ——
 * 写成 `1/3` 的比值，乘回去正好 1，全程精确有理数，没有 0.3333 这种近似。
 * 这也是为什么不用给求值器加除法：加了除法就得处理「除不尽」，反而更麻烦。
 */
const YES = [
  ['正读 sin²=1/4（除得尽）', 'sin_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(P,Q,4)']],
  ['正读 sin²=1/3（除不尽，分数精确）', 'sin_sq(P,Q,R, 1/3)',
    ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(P,Q,3)']],
  ['正读 cos²=1/4（除得尽）', 'cos_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(Q,R,1)', 'sq(P,Q,4)']],
  ['正读 cos²=1/3（除不尽，分数精确）', 'cos_sq(P,Q,R, 1/3)',
    ['ang_right(P,R,Q)', 'sq(Q,R,1)', 'sq(P,Q,3)']],
  ['正读 tan²=1/4（除得尽）', 'tan_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(Q,R,4)']],
  // tan 可以大于 1 —— 顺手验一下「值 > 1」这条不被什么隐含约束挡住。
  ['正读 tan²=4（比值 > 1）', 'tan_sq(P,Q,R, 4)',
    ['ang_right(P,R,Q)', 'sq(P,R,4)', 'sq(Q,R,1)']],
];
for (const [name, g, f] of YES) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 三、三种比值不许串 ──
 *
 * sin / cos / tan 的 parts 只差「哪两条边」，共用 ?n1/?n2 的名字。
 * 名字一样不意味着能互换 —— 这里故意拿邻边去喂 sin 的分子，必须判 false。
 */
const NO = [
  ['sin² 的分子换成邻边（sin/cos 别混）', 'sin_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(Q,R,1)', 'sq(P,Q,4)']],
  ['tan² 的分母换成斜边（tan/cos 别混）', 'tan_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(P,Q,4)']],
  ['斜边² 换成 9，比值还是 1/4 不该成立', 'sin_sq(P,Q,R, 1/4)',
    ['ang_right(P,R,Q)', 'sq(P,R,1)', 'sq(P,Q,9)']],
  // 直角顶点错位：sin² 要求 ∠R = 90°，给成 ∠Q = 90° 就是另一张图。
  ['直角顶点错位（∠Q=90° 不是 ∠R=90°）', 'sin_sq(P,Q,R, 1/4)',
    ['ang_right(P,Q,R)', 'sq(P,R,1)', 'sq(P,Q,4)']],
  ['缺 ang_right，两条 sq 不够', 'sin_sq(P,Q,R, 1/4)',
    ['sq(P,R,1)', 'sq(P,Q,4)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ── 四、反读：已知断，记录限制 ──
 *
 * 反读出口①处理的是「同组 sq 值**相等**」——
 * 而这里 ?n1 和 ?n2 是**乘法**关系（?s * ?n2 == ?n1），不是相等，出口①不适用。
 * 要从 sin² 反推边长，得给反读加一个「已知积和一边求另一边」的出口。
 *
 * 这条**不是回归失败**，是给下一轮留的记号。断言的写法是 `ok !== true`：
 * 哪天有人把反读出口补上，这条会变成 ✗ 提醒「该改断言了」，
 * 不会假装一直是坏的。
 */
const rev = run('sq(P,R,1)', ['sin_sq(P,Q,R, 1/4)', 'ang_right(P,R,Q)', 'sq(P,Q,4)']);
chk('反读 sin² → 对边² 仍断（等下一轮补乘法出口）',
  rev.ok !== true, `ok=${rev.ok} nodes=${rev.nodes}`);

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
