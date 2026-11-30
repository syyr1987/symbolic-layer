/** 第八批：事实层记长度（len），平方是算出来的。
 *
 *  主人 2026-11-16 09:35 的指令：
 *    「不要用平方，无理数别算出来就够了，现在只是数值看不出来，
 *      到了物理平方的意义就不一样了，规则拿到义原里，没有义原就建」
 *
 *  ── 这条指令否定了什么 ──
 *
 *  `sq|边长平方` 的 note 原来写着：「用平方而不是长度，是因为平方在有理数域里
 *  封闭 —— 边长 √2 会让精确计算掉进无理数，平方不会。这是整个平面几何计算层
 *  的度量基元。」
 *
 *  三处都错：
 *    ① 「√2 会让精确计算掉进无理数」—— 根式域（school_trig.js 的 parseR/rMul）
 *       能把 sqrt(2) 精确平方回 2，一分不差；calc_eval 遇到算不出的量会符号化
 *       并标 known:true。无理数从来不是真问题。
 *    ② 「用平方是为了规避无理数」—— 把「用平方」和「不要无理数」绑在一起，
 *       遇到必须开方的地方就只能把数学表达扭过来。
 *    ③ 「平方是度量基元」—— 平方不是基元，长度才是。几何里只比相等/比例，
 *       所以看不出区别；物理里 len 是 m、sq 是 m²，这是两个量纲。
 *
 *  ── 改了什么 ──
 *
 *  ① 建 `len|长度（谓词）`（layer:base, arity:3, symmetric）——
 *     事实层记的东西。卷面写「AB = √2」就记 len(A,B,√2)。
 *  ② `prove.js` 的带 build 法则不再退化：原来 `if (law.build && opts.buildFns)`
 *     在没传 buildFns 时掉进普通合一，结论里的 ?v 直接从目标绑过去 ——
 *     平方那一步根本没跑。表现出来就是 len(A,B,√2) 也能「推出」sq(A,B,3)。
 *  ③ 构造函数统一到 `build_fns.js` 的 COMMON_BUILD_FNS：
 *     square / add / sub / mul / div 走根式域，line_of / other_ends /
 *     other_end / shared_point 是几何构造。prove() 不传 buildFns 也有全套。
 *  ④ `parse` 允许嵌套括号：原来是 `[^()]*`，`sqrt(2)` 一律解析失败。
 *     当时的选择是「绕」（角拍平成六点），现在按括号深度切参数，直接修。
 *  ⑤ `norm` / `normKey` 加数值归一：`sqrt(2)` 和 `√2` 是同一个事实。
 *
 *  ── 这个测试要守住什么 ──
 *
 *  正读必须通（len → sq 是 square 真算出来的），
 *  假绑必须断（不许「假设结论去验前提」），
 *  写法必须归一（两种根号写法不许变成两个值）。
 */

import { prove, lawsFrom, parse } from './prove.js';
import { createSemanticLayer } from './loader.js';

const S = createSemanticLayer().sememes;
const laws = lawsFrom(S, ['plane_', 'solid_', 'thm_', 'prop_', 'rule_']).filter((l) => !l.applies_to);

// 不传 buildFns —— 公共层（build_fns.js）应该兜住。
//   如果哪条正读依赖了某个只在 PLANE_BUILD_FNS 里的函数，这里就会挂，正好当护栏。
const run = (g, f) =>
  prove(g, f, laws, { maxDepth: 6, maxNodes: 80000, sememes: S });

let ok = 0, tot = 0;
const chk = (name, cond, extra = '') => {
  tot++;
  if (cond) ok++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? '  ' + extra : ''}`);
};

/* ══ 一、len 义原的形态 ══ */
const L = S['len|长度（谓词）'];
chk('len 义原存在', !!L);
chk('len.layer = base（不是 derived，它不是算出来的）', L?.layer === 'base', `layer=${L?.layer}`);
chk('len.arity = 3', L?.arity === 3, `arity=${L?.arity}`);
chk('len.pred = len', L?.pred === 'len', `pred=${L?.pred}`);
chk('len.symmetric（len(A,B,v) 与 len(B,A,v) 同义）', L?.symmetric === true, `symmetric=${L?.symmetric}`);
chk('len.up 指向 Length|长度', (L?.up || []).includes('Length|长度'), `up=${JSON.stringify(L?.up)}`);

/* ══ 二、正读：len → sq，square 真算 ══ */
const YES = [
  ['len(A,B,3) → sq(A,B,9)', 'sq(A,B,9)', ['len(A,B,3)']],
  ['len(A,B,1/3) → sq(A,B,1/9)（分数精确）', 'sq(A,B,1/9)', ['len(A,B,1/3)']],
  ['len(A,B,√2) → sq(A,B,2)（根式精确）', 'sq(A,B,2)', ['len(A,B,√2)']],
  ['len(A,B,sqrt(2)) → sq(A,B,2)（sqrt 写法也认）', 'sq(A,B,2)', ['len(A,B,sqrt(2))']],
  ['len(A,B,√3) → sq(A,B,3)', 'sq(A,B,3)', ['len(A,B,√3)']],
  ['len(A,B,2/3) → sq(A,B,4/9)', 'sq(A,B,4/9)', ['len(A,B,2/3)']],
];
for (const [name, g, f] of YES) {
  const r = run(g, f);
  chk(name, r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 三、假绑必须断 ══
 *
 * 这一组是这次修的核心。修之前 `prove.js:800` 是 `if (law.build && opts.buildFns)`，
 * 不传 buildFns 就掉进普通合一 —— 结论里的 ?v2 直接从目标绑过去，square 一步没跑。
 * 于是 len(A,B,√2) 想推 sq(A,B,几) 都「成立」，因为 ?v2 被目标直接指定了。
 * 那不是推理，是假设。
 */
const NO = [
  ['len(A,B,√2) → sq(A,B,3) 不该成立', 'sq(A,B,3)', ['len(A,B,√2)']],
  ['len(A,B,√2) → sq(A,B,4) 不该成立', 'sq(A,B,4)', ['len(A,B,√2)']],
  ['len(A,B,3) → sq(A,B,8) 不该成立', 'sq(A,B,8)', ['len(A,B,3)']],
  ['len(A,B,1/3) → sq(A,B,1/4) 不该成立', 'sq(A,B,1/4)', ['len(A,B,1/3)']],
  ['两条 len 加起来推 sq（没有这条法则）', 'sq(A,C,9)', ['len(A,B,3)', 'len(B,C,3)']],
];
for (const [name, g, f] of NO) {
  const r = run(g, f);
  chk(name, r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 四、不许串值 ══ */
{
  // √2 和 √3 是不同的长度，平方后 2 和 3 也不同。
  const r = run('sq(A,B,2)', ['len(A,B,√3)']);
  chk('√3 不能推出 sq = 2（不同的根号不混）', r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}
{
  // 两条不同的边，各自的值不许串。
  const r = run('sq(A,B,2)', ['len(A,B,√3)', 'len(B,C,√2)']);
  chk('另一条边的 √2 不许串到 AB 上', r.ok !== true, `ok=${r.ok} nodes=${r.nodes}`);
}

/* ══ 五、写法归一：sqrt(2) 和 √2 是同一个事实 ══ */
{
  const a = run('sq(A,B,2)', ['len(A,B,√2)']);
  const b = run('sq(A,B,2)', ['len(A,B,sqrt(2))']);
  chk('√2 与 sqrt(2) 两种写法结论一致', a.ok === b.ok && a.ok === true, `√2=${a.ok} sqrt=${b.ok}`);
}
{
  // 一条事实写 √2，另一条前提要 sqrt(2) —— 必须能对上。
  const r = run('sq(A,B,2)', ['len(A,B,sqrt(2))', 'len(A,B,√2)']);
  chk('同一事实的两种写法能互相匹配', r.ok === true, `ok=${r.ok}`);
}
{
  const p = parse('len(A, B, sqrt(2))');
  chk('parse 认得嵌套括号（sqrt(2) 算一个参数）',
    !!p && p.pred === 'len' && p.args.length === 3 && p.args[2] === 'sqrt(2)',
    p ? `args=${JSON.stringify(p.args)}` : 'parse=null');
}
{
  const p = parse('len(A, B, √(1+√3))');
  chk('parse 认得 √(1+√3)（括号里有运算符）',
    !!p && p.args.length === 3 && p.args[2] === '√(1+√3)',
    p ? `args=${JSON.stringify(p.args)}` : 'parse=null');
}

/* ══ 六、量纲：len 和 sq 是两个谓词，不是同一个东西的两个写法 ══ */
chk('len 和 sq 的 pred 不同', L?.pred === 'len' && S['sq|边长平方']?.pred === 'sq');
chk('sq 是 base，len 也是 base（两个基元，不是一个从另一个派生）',
  S['sq|边长平方']?.layer === 'base' && L?.layer === 'base',
  `sq=${S['sq|边长平方']?.layer} len=${L?.layer}`);
{
  // 2026-11-16 第十一批：`sq_len` 建起来之后这条**通了**。
  //   原来这里写的是「反读还不通 —— 乘法关系不是相等，出口①套不上」，
  //   那是把它当反读问题看了。真正的缺口不在反读：`sq → len` 是一条正向法则
  //   （前提 sq、结论 len、build 用 sqrt），不需要反读出口。
  //   开不出的留符号：sqrt(2) 就是 sqrt(2)，不转成 1.414。
  const r = run('len(A,B,√2)', ['sq(A,B,2)']);
  chk('sq → len 通了（sq_len 的 sqrt 出口，无理数留符号）', r.ok === true, `ok=${r.ok} nodes=${r.nodes}`);
}

console.log(`\n${ok}/${tot}`);
process.exit(ok === tot ? 0 : 1);
