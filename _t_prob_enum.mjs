/**
 * 古典概型（能枚举的样本空间）—— 骰子、硬币
 *
 * 这一块最容易错的地方不是公式，是**条件判断**：
 *   「不大于4」被当成「大于4」、「3的倍数」被当成「恰好3」——
 *   形状对、数不对，不报错，只是默默给出反的答案。
 * 所以测试的重点放在这些边界词上，而不是「偶数点」这种最顺的题。
 */
import { trySchool } from './school.js';

let pass = 0, fail = 0;
const ok = (label, cond, extra) => {
  cond ? pass++ : fail++;
  console.log(`${cond ? '✓' : '✗'} ${label}${extra !== undefined ? `  ${extra}` : ''}`);
};

function ask(q) {
  try { return trySchool(q); } catch (e) { return { ok: false, reason: '异常 ' + e.message }; }
}

/** 从答案里抠出「有利结果 N 个」那个 N。 */
function favOf(r) {
  const m = /有\s*(\d+)\s*个/.exec(String(r && r.text || ''));
  return m ? Number(m[1]) : null;
}

console.log('═══ 一、骰子的基本条件 ═══');
const dice = [
  ['掷一枚骰子，求出现偶数点的概率', 3],
  ['掷一枚骰子，求出现奇数点的概率', 3],
  ['掷一枚骰子，求出现质数点的概率', 3],   // 2、3、5
  ['掷一枚骰子，求出现大于4的点的概率', 2], // 5、6
  ['掷一枚骰子，求出现不小于5的点的概率', 2], // 5、6
  ['掷一枚骰子，求出现3的倍数的概率', 2],  // 3、6
  ['掷一枚骰子，求出现2的倍数的概率', 3],  // 2、4、6
];
for (const [q, want] of dice) {
  const r = ask(q);
  ok(q, r && r.ok && favOf(r) === want, r && r.ok ? `fav=${favOf(r)}（应 ${want}）` : (r && r.reason));
}

console.log('\n═══ 二、「不」字开头的条件 ═══');
{
  // 「不大于4」里含「大于」，顺序反了会被当成「大于4」，答案正好反过来（4 vs 2）
  const r = ask('掷一枚骰子，求出现不大于4的点的概率');
  ok('不大于4 → 4 个', r && r.ok && favOf(r) === 4, r && r.ok ? `fav=${favOf(r)}` : (r && r.reason));
}
{
  const r = ask('掷一枚骰子，求出现不超过3的点的概率');
  ok('不超过3 → 3 个', r && r.ok && favOf(r) === 3, r && r.ok ? `fav=${favOf(r)}` : (r && r.reason));
}
{
  const r = ask('掷一枚骰子，求出现至少5的点的概率');
  ok('至少5 → 2 个', r && r.ok && favOf(r) === 2, r && r.ok ? `fav=${favOf(r)}` : (r && r.reason));
}

console.log('\n═══ 三、硬币（面是字不是数）═══');
{
  const r = ask('抛一枚硬币，求出现正面的概率');
  ok('正面 → 1/2', r && r.ok && /1\/2/.test(r.text), r && (r.text || r.reason));
}
{
  const r = ask('抛一枚硬币，求出现反面的概率');
  ok('反面 → 1/2', r && r.ok && /1\/2/.test(r.text), r && (r.text || r.reason));
}

console.log('\n═══ 四、「或」条件 ═══');
{
  // 偶数 或 大于4 = {2,4} ∪ {5,6} = 4 个（不重复计 4）
  const r = ask('掷一枚骰子，求出现偶数点或大于4的点的概率');
  ok('偶数 或 大于4 → 4 个', r && r.ok && favOf(r) === 4, r && r.ok ? `fav=${favOf(r)}` : (r && r.reason));
}

console.log('\n═══ 五、结果要有义原依据 ═══');
{
  const r = ask('掷一枚骰子，求出现偶数点的概率');
  ok('带依据链', r && r.ok && /依据/.test(r.text), r && r.text);
}

console.log('\n═══ 六、不该抢别人的题 ═══');
{
  // 袋中摸球是「建模成 C(3,2)/C(5,2)」，不是枚举，归 school_prob.js
  const r = ask('袋中有3个红球2个白球，任取2个，求都是红球的概率');
  ok('摸球题没被枚举吃掉', !(r && r.ok && /等可能结果/.test(String(r.text))), r && (r.text || r.reason));
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
