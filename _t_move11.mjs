/** 第十一批：平方能开回去了 —— 建 `sq_len`（边长平方求长度）。
 *
 *  主人 2026-11-16 09:35：「不要用平方，无理数别算出来就够了，现在只是数值看不出来，
 *  到了物理平方的意义就不一样了，规则拿到义原里，没有义原就建」
 *
 *  ── 第八批做了什么、漏了什么 ──
 *
 *  第八批把 `len` 立成事实层的基元，`sq` 变成算出来的（`rule_len_sq`：len → sq，
 *  build 用 `square`）。**只修了正方向。**
 *
 *  于是「知道平方、要长度」这一步没有桥：
 *    勾股定理算出 `sq(B,C,25)`，问「BC 多长」—— 答不出。
 *    余弦定理（求边）算出 `sq(P,Q,25)`，名字叫「求边」，交出去的是平方。
 *  两处都是同一个缺口：**平方开不回去。**
 *
 *  ── 这一批做了三件事 ──
 *
 *  ① 建 `sq_len|边长平方求长度`：前提 `sq(?p,?q,?v1)`，结论 `len(?p,?q,?v2)`，
 *     build 写 `sqrt(?v1)`。是 `rule_len_sq` 的反向，两条合起来 len ⇄ sq 闭环。
 *     为什么是一条桥而不是让每条法则自己开方：勾股、余弦、切线长这些法则天然算出来
 *     就是平方（a²+b²、a²+b²-2ab·cosC），停在平方上是精确的；要长度的地方不能逼
 *     每条法则各写一次开方 —— 那是把同一件事抄 N 遍。
 *  ② `build_fns.js` 的 `COMMON_BUILD_FNS` 补 `sqrt`。`sqrtR` 一直只注册在
 *     `FORMULA_FNS`（`calc` 公式那套），`evalBuild` 查的是
 *     `COMMON_BUILD_FNS || MATH_FNS` —— 两级都没有，所以 `build: {"?v1":"sqrt(?v2)"}`
 *     会静默返回 null。义原写对了，引擎还是不认。
 *  ③ `saturateBuild` 从**单轮**改成**多轮**（上限 3 轮，无新事实就停）。
 *     单轮时 `localByPred` 从初始 facts 建，同一条链上前一条法则产出的结论
 *     后一条法则看不见：
 *        len(A,B,3) --rule_len_sq--> sq(A,B,9) --勾股--> sq(B,C,25) --sq_len--> len(B,C,5)
 *     一轮断在第二步。目标直接是 `sq` 时还能靠后面的搜索绕过去（搜索看的是
 *     饱和后的 factSet），目标要是 `len` 连搜索都绕不过 —— `sq_len` 的前提
 *     `sq(B,C,?)` 根本不在事实集里。
 *
 *  ── 这个测试要守住什么 ──
 *
 *  开不出的**留符号**，不许转小数（sqrt(2) 就是 sqrt(2)，不是 1.414）；
 *  负平方不许开（sqrt(-4) 是 null，不是 2i 也不是 0）；
 *  链要闭合（长度 → 平方 → 勾股 → 平方 → 长度，四步走通）。
 */

import { prove, lawsFrom, parse } from './prove.js';
import { createSemanticLayer } from './loader.js';
import { COMMON_BUILD_FNS as F } from './build_fns.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_', 'rule_']).filter((l) => !l.applies_to);

const run = (g, f) => prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, cond, extra = '') => {
  tot++;
  if (cond) ok++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ══ 一、`sq_len` 义原的形态 ══ */
const SL = S['sq_len|边长平方求长度'];
const RL = S['rule_len_sq|长度的平方'];
chk('sq_len 义原存在', !!SL);
chk('sq_len.premises = sq(?p, ?q, ?v1)',
  JSON.stringify(SL?.premises) === JSON.stringify(['sq(?p, ?q, ?v1)']),
  JSON.stringify(SL?.premises));
chk('sq_len.concludes = len(?p, ?q, ?v2)', SL?.concludes === 'len(?p, ?q, ?v2)', SL?.concludes);
chk('sq_len.build 用 sqrt', SL?.build?.['?v2'] === 'sqrt(?v1)', JSON.stringify(SL?.build));
chk('sq_len.about 指向 len（base 谓词，几何层都拉得到）', SL?.about === 'len|长度（谓词）', SL?.about);
chk('sq_len 挂进了 len.prop', (S['len|长度（谓词）']?.prop || []).includes('sq_len|边长平方求长度'),
  JSON.stringify(S['len|长度（谓词）']?.prop));
chk('rule_len_sq 和 sq_len 方向相反（len→sq 与 sq→len）',
  RL?.concludes?.startsWith('sq(') && SL?.concludes?.startsWith('len('),
  `rule_len_sq: ${RL?.concludes} / sq_len: ${SL?.concludes}`);

/* ══ 二、`sqrt` 这个构造函数的语义 ══ */
const SQRT = [
  ['sqrt(25) = 5（完全平方给整数）',        '25',           '5'],
  ['sqrt(4/9) = 2/3（分数开得出）',          '4/9',          '2/3'],
  ['sqrt(1/4) = 1/2',                       '1/4',          '1/2'],
  ['sqrt(0) = 0',                           '0',            '0'],
  ['sqrt(2) = sqrt(2)（开不出，留符号）',    '2',            'sqrt(2)'],
  ['sqrt(3) = sqrt(3)（留符号）',            '3',            'sqrt(3)'],
  ['sqrt(1/3) = sqrt(3)/3（分母有理化）',    '1/3',          'sqrt(3)/3'],
  ['sqrt(12) = 2sqrt(3)（化简）',            '12',           '2sqrt(3)'],
  ['sqrt(-4) = null（负平方不开）',          '-4',           null],
];
for (const [name, input, want] of SQRT) {
  const got = F.sqrt(input);
  chk(name, got === want, `got=${JSON.stringify(got)}`);
}
chk('sqrt 不返回小数（sqrt(2) 里没有小数点）', !String(F.sqrt('2')).includes('.'));
chk('sqrt 在 COMMON_BUILD_FNS 里（evalBuild 查得到）', typeof F.sqrt === 'function');

/* ══ 三、sq → len 正读 ══ */
const YES = [
  ['sq(A,B,25) → len(A,B,5)',              'len(A,B,5)',        ['sq(A,B,25)']],
  ['sq(A,B,2) → len(A,B,√2)（无理数留符号）', 'len(A,B,√2)',      ['sq(A,B,2)']],
  ['sq(A,B,1/4) → len(A,B,1/2)',           'len(A,B,1/2)',      ['sq(A,B,1/4)']],
  ['sq(A,B,1/3) → len(A,B,sqrt(3)/3)',     'len(A,B,sqrt(3)/3)', ['sq(A,B,1/3)']],
  ['sq(A,B,12) → len(A,B,2sqrt(3))',       'len(A,B,2sqrt(3))', ['sq(A,B,12)']],
];
for (const [name, g, f] of YES) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 四、链要闭合（多轮饱和） ══ */
const CHAIN = [
  ['勾股：len(A,B,3) len(A,C,4) 直角A → len(B,C,5)',
    'len(B,C,5)', ['len(A,B,3)', 'len(A,C,4)', 'ang_right(B,A,C)']],
  ['勾股：给平方 → len(B,C,5)',
    'len(B,C,5)', ['sq(A,B,9)', 'sq(A,C,16)', 'ang_right(B,A,C)']],
  ['余弦定理 3,4,90° → len(P,Q,5)（名字叫求边，交出去终于是边）',
    'len(P,Q,5)', ['tri(P,Q,R)', 'len(Q,R,4)', 'len(P,R,3)', 'ang(P,R,Q,90)']],
  ['勾股 1,1 → len(B,C,√2)（等腰直角三角形，斜边留符号）',
    'len(B,C,√2)', ['len(A,B,1)', 'len(A,C,1)', 'ang_right(B,A,C)']],
];
for (const [name, g, f] of CHAIN) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 五、不许退化 ══ */
const NO = [
  ['负平方开不出（sq 值不会是负的，但构造上不许崩）', 'len(A,B,2)', ['sq(A,B,-4)']],
  ['sq(A,B,2) 推不出 len(A,B,1.414)（不许小数近似）', 'len(A,B,1.414)', ['sq(A,B,2)']],
  ['sq(A,B,2) 推不出 len(A,B,2)', 'len(A,B,2)', ['sq(A,B,2)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 六、已知限制：无 build 的 sq 结论不进饱和 ══
 *
 *  `plane_rect_diag_eq`（矩形对角线相等）这类法则的结论是 `sq`，但**没有 build** ——
 *  它的 `?v` 直接复用前提里的 `?v`（同一个值传递过去，不需要算）。
 *  `saturateBuild` 只跑带 build 的法则，所以这类结论进不了饱和事实集，
 *  `sq_len` 枚举前提时看不见它。
 *
 *  于是：`sq(A,C,25)` 这个**目标**能证（走搜索，nodes=5），
 *  但 `len(A,C,5)` 这个目标证不出 —— 断在「平方没进事实集」。
 *
 *  这不是 `sq_len` 的缺陷，是「饱和只覆盖带 build 的法则」这个更早的边界。
 *  库里 `sq` 作结论的 9 条里，4 条带 build（勾股、角平分线、切线长、余弦定理），
 *  4 条不带（等角对等边、平行四边形对边、矩形对角线、等弧对等弦）。
 *
 *  断言写成 `ok !== true`：哪天饱和把 prop 类也覆盖了，这条会变 ✗ 提醒改断言，
 *  不会假装一直是坏的。
 */
{
  const r = run('len(A,C,5)', ['rect_quad(A,B,C,D)', 'sq(B,D,25)']);
  chk('已知限制：无 build 的 sq 结论不进饱和（矩形对角线 len 仍断）',
    r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
  const r2 = run('sq(A,C,25)', ['rect_quad(A,B,C,D)', 'sq(B,D,25)']);
  chk('同一组条件 sq 目标能证（说明断的是饱和覆盖，不是定理本身）',
    r2.ok === true, `ok=${r2.ok} nodes=${r2.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
