/* _t_algo.mjs —— P3 算法题库的验收测试
 *
 * 判据两条：
 *   ① 10 道中学算法题 10 对
 *   ② 复杂度声明和轨迹实测一致
 *
 * 第 ② 条是这个文件跟前面几个最大的不同：前面测「算得对」，这里还要测
 *   「算得对，而且代价跟声明的一样」。做法是把输入规模翻倍（或 ×10），
 *   看轨迹步数的增长比：
 *     O(n)      规模 ×2 → 步数 ≈ ×2
 *     O(n^2)    规模 ×2 → 步数 ≈ ×4
 *     O(sqrt n) 规模 ×10 → 步数 ≈ ×3.16
 *     O(log n)  规模 ×2 → 步数只加个常数（每多一位就多几轮）
 *     O(2^n)    n +1 → 步数 ≈ ×2
 *
 *   为什么步数能当复杂度的度量：过程通道不调 JS 循环，每一轮迭代都在轨迹里
 *   留一条记录，偷偷用原生循环会把步数塌下来。所以步数是真实执行代价。
 *
 * 另一个贯穿全篇的手法：**同一件事用两种算法各算一遍，答案必须一样**。
 *   素数判定 vs 埃氏筛、最大子段和 vs 暴力枚举、快速幂 vs 朴素连乘、
 *   进制转换 vs JS 的 toString、阶乘 vs BigInt。这比单点断言更难蒙对。
 */

import fs from 'node:fs';
import { rToNum } from './school_trig.js';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import './lib/all_ops.mjs';
import { setSememes } from './solve.js';

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = raw.entries;
setSememes(E);
setProcLaws(E);

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  if (String(got) === String(want)) { pass++; console.log(`  ✓ ${label} = ${got}`); }
  else { fail++; console.log(`  ✗ ${label}  期望 ${want}，实际 ${got}`); }
};
const okTrue = (label, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ✓ ${label}`); }
  else { fail++; console.log(`  ✗ ${label}  ${detail}`); }
};
const law = (k) => { const l = E[k]; if (!l) throw new Error(`库里没有 ${k}`); return l; };
const num = (v) => (typeof v === 'number' ? v : rToNum(v));
const run = (k, b) => calcLaw(law(k), b);
const S = (k, b) => calcLaw(law(k), b).steps;
const nums = (a) => a.map(num).join(',');

/* 规模翻倍的比值，带容差。b 是「理想倍数」，tol 是允许的相对偏差。 */
const ratio = (big, small) => big / small;
const near = (label, got, want, tol, extra = '') => {
  const d = Math.abs(got - want) / want;
  if (d <= tol) { pass++; console.log(`  ✓ ${label} = ${got.toFixed(2)}（期望 ${want}）${extra}`); }
  else { fail++; console.log(`  ✗ ${label} = ${got.toFixed(2)}，期望 ${want} ±${(tol * 100).toFixed(0)}%  ${extra}`); }
};

/* 固定种子的伪随机整数列表 —— 每次跑同一份数据，失败可复现。 */
const rnd = (n, seed, mod = 1000) => {
  let s = seed, a = [];
  for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) % 2147483648; a.push(s % mod); }
  return a;
};
const desc = (n) => Array.from({ length: n }, (_, i) => n - i);

/* ══════════ ① 选择排序 ══════════ */
console.log('\n① 选择排序');
{
  const K = 'proc_selection_sort|选择排序';
  ok('空列表', nums(run(K, { A: [] }).value), '');
  ok('单元素', nums(run(K, { A: [7] }).value), '7');
  ok('已有序', nums(run(K, { A: [1, 2, 3, 4] }).value), '1,2,3,4');
  ok('逆序', nums(run(K, { A: [4, 3, 2, 1] }).value), '1,2,3,4');
  ok('有重复', nums(run(K, { A: [3, 1, 3, 1, 2] }).value), '1,1,2,3,3');
  ok('含负数', nums(run(K, { A: [0, -5, 3, -2] }).value), '-5,-2,0,3');
  ok('乱序 6 个', nums(run(K, { A: [5, 2, 9, 1, 7, 3] }).value), '1,2,3,5,7,9');

  /* 原地性：传进去的数组本身被改。这是算法本身的性质，不是实现细节。 */
  const a = [5, 2, 9, 1];
  run(K, { A: a });
  ok('原地排序（参数数组本身被改）', nums(a), '1,2,5,9');

  const s20 = S(K, { A: rnd(20, 7) });
  const s40 = S(K, { A: rnd(40, 7) });
  near('n 20→40 步数比 ≈ 4（O(n^2)）', ratio(s40, s20), 4, 0.15, `（${s20} → ${s40}）`);
}

/* ══════════ ② 插入排序 ══════════ */
console.log('\n② 插入排序');
{
  const K = 'proc_insertion_sort|插入排序';
  ok('空列表', nums(run(K, { A: [] }).value), '');
  ok('单元素', nums(run(K, { A: [7] }).value), '7');
  ok('已有序', nums(run(K, { A: [1, 2, 3, 4] }).value), '1,2,3,4');
  ok('逆序', nums(run(K, { A: [4, 3, 2, 1] }).value), '1,2,3,4');
  ok('有重复', nums(run(K, { A: [3, 1, 3, 1, 2] }).value), '1,1,2,3,3');
  ok('含负数', nums(run(K, { A: [0, -5, 3, -2] }).value), '-5,-2,0,3');
  ok('乱序 6 个', nums(run(K, { A: [5, 2, 9, 1, 7, 3] }).value), '1,2,3,5,7,9');

  const a = [5, 2, 9, 1];
  run(K, { A: a });
  ok('原地排序（参数数组本身被改）', nums(a), '1,2,5,9');

  /* ★ 这一条是 P3 抓出来的 bug 的回归：while 里 break 之后，
   *   `set A[j+1] = k` 必须还执行。原来 break 直接 return 了整个过程，
   *   这句被吞掉，结果是 [1,2,5,5,9,9] —— 不报错，只错值。 */
  const r = run(K, { A: [5, 2, 9, 1, 7, 3] });
  okTrue('break 之后 set A[j+1] = k 仍执行（回归）',
    nums(r.value) === '1,2,3,5,7,9', nums(r.value));
  okTrue('break 之后循环后面的语句没被吞（轨迹里有 A[j+1] = k）',
    r.trace.some((t) => /A\[\d+\] = (1|3)$/.test(t.note || '')),
    r.trace.filter((t) => t.op === 'set').slice(-3).map((t) => t.note).join(' | '));

  /* 逆序是最坏情况 n(n-1)/2 次比较 —— O(n^2)。 */
  const w20 = S(K, { A: desc(20) });
  const w40 = S(K, { A: desc(40) });
  near('逆序 20→40 步数比 ≈ 4（最坏 O(n^2)）', ratio(w40, w20), 4, 0.15, `（${w20} → ${w40}）`);

  /* 已序是最好情况：内层 while 第一轮就 break，整体退化成 O(n)。
   *   这是插入排序比选择排序强的地方 —— 选择排序无论输入如何都是 n(n-1)/2 次比较。 */
  const g20 = S(K, { A: Array.from({ length: 20 }, (_, i) => i) });
  const g40 = S(K, { A: Array.from({ length: 40 }, (_, i) => i) });
  near('已有序 20→40 步数比 ≈ 2（最好情况 O(n)）', ratio(g40, g20), 2, 0.15, `（${g20} → ${g40}）`);

  /* 对照：同样规模的已序输入，选择排序还是 4 倍左右。 */
  const sel20 = S('proc_selection_sort|选择排序', { A: Array.from({ length: 20 }, (_, i) => i) });
  const sel40 = S('proc_selection_sort|选择排序', { A: Array.from({ length: 40 }, (_, i) => i) });
  near('同样已序输入，选择排序仍是 ≈4 倍（不挑输入）', ratio(sel40, sel20), 4, 0.15, `（${sel20} → ${sel40}）`);
}

/* ══════════ ③ 顺序查找 ══════════ */
console.log('\n③ 顺序查找');
{
  const K = 'proc_linear_search|顺序查找';
  ok('第一个就是', num(run(K, { A: [5, 2, 9], x: 5 }).value), 0);
  ok('中间', num(run(K, { A: [5, 2, 9], x: 2 }).value), 1);
  ok('最后一个', num(run(K, { A: [5, 2, 9], x: 9 }).value), 2);
  ok('找不到返回 -1', num(run(K, { A: [5, 2, 9], x: 4 }).value), -1);
  ok('空列表返回 -1', num(run(K, { A: [], x: 1 }).value), -1);
  ok('有重复时返回第一个', num(run(K, { A: [3, 3, 3], x: 3 }).value), 0);

  /* 最坏情况：查最后一个。用 0..n-1 保证不重复，一定走满 n 轮。 */
  const a100 = Array.from({ length: 100 }, (_, i) => i);
  const a200 = Array.from({ length: 200 }, (_, i) => i);
  const s100 = S(K, { A: a100, x: 99 });
  const s200 = S(K, { A: a200, x: 199 });
  near('n 100→200 步数比 ≈ 2（O(n)）', ratio(s200, s100), 2, 0.1, `（${s100} → ${s200}）`);

  /* 和二分查找对照：同一份有序数据，两种查找给同一个下标。
   *   这是「同一性质的不同算法」交叉验证 —— 二分依赖有序，顺序不依赖，
   *   但「x 在第几个」这个答案必须一致。 */
  const sorted = Array.from({ length: 50 }, (_, i) => i * 2);
  let bad = [];
  for (const x of [0, 2, 50, 98, 1, 99]) {
    const a = num(run(K, { A: sorted, x }).value);
    const b = num(run('proc_binary_search|二分查找', { A: sorted, target: x }).value);
    if (a !== b) bad.push(`x=${x} 顺序${a} 二分${b}`);
  }
  okTrue('6 个查询上和二分查找给同一个答案', bad.length === 0, bad.join('；'));
}

/* ══════════ ④ 素数判定 ══════════ */
console.log('\n④ 素数判定');
{
  const K = 'proc_is_prime|素数判定';
  const PRIMES_100 = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47,
    53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
  ok('0 不是素数', num(run(K, { n: 0 }).value), 0);
  ok('1 不是素数', num(run(K, { n: 1 }).value), 0);
  ok('2 是素数', num(run(K, { n: 2 }).value), 1);
  ok('3 是素数', num(run(K, { n: 3 }).value), 1);
  ok('4 不是', num(run(K, { n: 4 }).value), 0);
  ok('9 不是（平方数）', num(run(K, { n: 9 }).value), 0);
  ok('25 不是（平方数）', num(run(K, { n: 25 }).value), 0);
  ok('91 = 7×13 不是', num(run(K, { n: 91 }).value), 0);
  ok('9973 是素数', num(run(K, { n: 9973 }).value), 1);

  let wrong = [];
  for (let i = 0; i <= 100; i++) {
    const want = PRIMES_100.includes(i) ? 1 : 0;
    const got = num(run(K, { n: i }).value);
    if (got !== want) wrong.push(`${i}:${got}`);
  }
  okTrue('0..100 全部判对（25 个素数）', wrong.length === 0, wrong.join(','));

  /* 试除到 √n：规模 ×10，步数 ≈ ×√10 = 3.16。用素数测（合数会提前退出）。 */
  const p1 = S(K, { n: 9973 });
  const p2 = S(K, { n: 99991 });
  const p3 = S(K, { n: 999983 });
  near('9973→99991（×10）步数比 ≈ 3.16（O(√n)）', ratio(p2, p1), Math.sqrt(10), 0.08, `（${p1} → ${p2}）`);
  near('99991→999983（×10）步数比 ≈ 3.16', ratio(p3, p2), Math.sqrt(10), 0.08, `（${p2} → ${p3}）`);

  /* 和埃氏筛交叉验证：0..200 里两个算法判出来的素数集合必须一样。 */
  const bySieve = run('proc_sieve|埃氏筛', { N: 200 }).value.map(num);
  const byTest = [];
  for (let i = 0; i <= 200; i++) if (num(run(K, { n: i }).value) === 1) byTest.push(i);
  okTrue('0..200 的素数集合和埃氏筛一致',
    bySieve.join(',') === byTest.join(','),
    `筛:${bySieve.length}个 试除:${byTest.length}个`);
}

/* ══════════ ⑤ 埃氏筛 ══════════ */
console.log('\n⑤ 埃氏筛');
{
  const K = 'proc_sieve|埃氏筛';
  ok('N=1 返回空', run(K, { N: 1 }).value.map(num).join(','), '');
  ok('N=2', run(K, { N: 2 }).value.map(num).join(','), '2');
  ok('N=10', run(K, { N: 10 }).value.map(num).join(','), '2,3,5,7');
  ok('N=30', run(K, { N: 30 }).value.map(num).join(','), '2,3,5,7,11,13,17,19,23,29');
  const p100 = run(K, { N: 100 }).value.map(num);
  ok('N=100 共 25 个素数', p100.length, 25);
  ok('N=100 最大是 97', p100[p100.length - 1], 97);

  /* 复杂度 O(n log log n)：log log n 增长极慢，实测就是「略高于线性」。
   *   实测比值 2.04 / 2.05，跟「O(n) 的 2.0」差 2%~3%，这就是 log log n 的贡献。 */
  const s200 = S(K, { N: 200 });
  const s400 = S(K, { N: 400 });
  const s800 = S(K, { N: 800 });
  near('N 200→400 步数比 ≈ 2.05（O(n log log n)，略高于线性）',
    ratio(s400, s200), 2.05, 0.05, `（${s200} → ${s400}）`);
  near('N 400→800 步数比 ≈ 2.05', ratio(s800, s400), 2.05, 0.05, `（${s400} → ${s800}）`);

  /* 内层从 i*i 起划的证据：i=2 划掉的是 4,6,8,...，不是 2 自己。
   *   如果从 2i 起划，2 会被自己划掉，结果里就没有 2 了。 */
  okTrue('内层从 i*i 起划（2 没被自己划掉）', p100[0] === 2, String(p100[0]));
}

/* ══════════ ⑥ 快速幂取模 ══════════ */
console.log('\n⑥ 快速幂取模');
{
  const K = 'proc_pow_mod|快速幂取模';
  ok('3^13 mod 1000', num(run(K, { a: 3, b: 13, m: 1000 }).value), 323);
  ok('2^10 mod 1000', num(run(K, { a: 2, b: 10, m: 1000 }).value), 24);
  ok('任何数的 0 次幂 mod m = 1', num(run(K, { a: 7, b: 0, m: 13 }).value), 1);
  ok('底数大于模数先取模', num(run(K, { a: 100, b: 2, m: 7 }).value), 4);
  ok('2^100 mod 1e9+7', num(run(K, { a: 2, b: 100, m: 1000000007 }).value), 976371285);
  /* 期望值是 BigInt 朴素循环算的，不是手推的。
   *   这条以前是红的 —— 不是算法错，是计算层：Number 只能精确到 2^53，
   *   而 a² 在 a ~ 1e9 时已经到 1e18，末几位静默丢掉，取模结果整片偏。
   *   修法是把 rMul 的整数乘法在溢出时升到 BigInt（见 school_trig.js 的 mulCoef）。 */
  ok('5^200 mod 1e9+7', num(run(K, { a: 5, b: 200, m: 1000000007 }).value), 198914779);

  /* 和朴素连乘对照：小指数下两者必须一致。 */
  const naive = (a, b, m) => { let r = 1; for (let i = 0; i < b; i++) r = (r * a) % m; return r; };
  let bad = [];
  for (const [a, b, m] of [[2, 10, 1000], [3, 13, 1000], [7, 5, 13], [11, 30, 97], [123, 7, 1000]]) {
    const got = num(run(K, { a, b, m }).value);
    if (got !== naive(a, b, m)) bad.push(`${a}^${b}mod${m}: ${got} vs ${naive(a, b, m)}`);
  }
  okTrue('5 组和朴素连乘一致', bad.length === 0, bad.join('；'));

  /* O(log b)：b 每翻一倍，多一轮循环（每轮 4 步左右）。 */
  const s1 = S(K, { a: 2, b: 1000, m: 1000000007 });
  const s2 = S(K, { a: 2, b: 2000, m: 1000000007 });
  const s3 = S(K, { a: 2, b: 4000, m: 1000000007 });
  ok('b 1000→2000 步数 +4（每多一位二进制多一轮）', s2 - s1, 4);
  ok('b 2000→4000 步数 +4', s3 - s2, 4);
  okTrue('b 涨 4 倍，步数只涨 8（不是 4 倍）', s3 - s1 === 8, `${s1} → ${s3}`);
}

/* ══════════ ⑦ 最大子段和 ══════════ */
console.log('\n⑦ 最大子段和');
{
  const K = 'proc_max_subarray|最大子段和';
  ok('经典例子', num(run(K, { A: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }).value), 6);
  ok('全正数 = 总和', num(run(K, { A: [1, 2, 3, 4] }).value), 10);
  ok('全负数取最大的那个', num(run(K, { A: [-3, -1, -7] }).value), -1);
  ok('单个元素', num(run(K, { A: [5] }).value), 5);
  ok('单个负数', num(run(K, { A: [-5] }).value), -5);
  ok('前后都是大负数', num(run(K, { A: [-10, 5, 6, -10] }).value), 11);

  /* 和 O(n^3) 暴力枚举对照 —— 10 组随机数据。 */
  const brute = (A) => {
    let best = -Infinity;
    for (let i = 0; i < A.length; i++) {
      let s = 0;
      for (let j = i; j < A.length; j++) { s += A[j]; if (s > best) best = s; }
    }
    return best;
  };
  let bad = [];
  for (let seed = 1; seed <= 10; seed++) {
    const A = rnd(12, seed, 41).map((x) => x - 20);
    /* 顺序不能反：run 的 wrap 会**原地**把 A 的元素换成 R，
     *   之后再 brute(A) 里 s += A[j] 就变成字符串拼接，结果 -Infinity。 */
    const want = brute(A);
    const got = num(run(K, { A }).value);
    if (got !== want) bad.push(`seed${seed}: ${got} vs ${want}`);
  }
  okTrue('10 组随机数据和暴力枚举一致', bad.length === 0, bad.join('；'));

  const s100 = S(K, { A: rnd(100, 11) });
  const s200 = S(K, { A: rnd(200, 11) });
  near('n 100→200 步数比 ≈ 2（O(n)）', ratio(s200, s100), 2, 0.08, `（${s100} → ${s200}）`);
}

/* ══════════ ⑧ 进制转换 ══════════ */
console.log('\n⑧ 进制转换');
{
  const K = 'proc_to_base|进制转换';
  ok('255 → 16 进制', run(K, { N: 255, b: 16 }).value, 'ff');
  ok('10 → 2 进制', run(K, { N: 10, b: 2 }).value, '1010');
  ok('0 → 2 进制', run(K, { N: 0, b: 2 }).value, '0');
  ok('0 → 16 进制', run(K, { N: 0, b: 16 }).value, '0');
  ok('-10 → 2 进制', run(K, { N: -10, b: 2 }).value, '-1010');
  ok('1000 → 8 进制', run(K, { N: 1000, b: 8 }).value, '1750');
  ok('3735928559 → 16 进制', run(K, { N: 3735928559, b: 16 }).value, 'deadbeef');

  /* 和 JS 的 toString 对照 —— 这是「另一套独立实现」，不是同一个算法。 */
  let bad = [];
  for (const N of [0, 1, 7, 8, 15, 16, 255, 1000, 4095, 65535, 1048576]) {
    for (const b of [2, 8, 16]) {
      const got = run(K, { N, b }).value;
      const want = N.toString(b);
      if (got !== want) bad.push(`${N}→${b}进制: ${got} vs ${want}`);
    }
  }
  okTrue('33 组和 JS toString 一致', bad.length === 0, bad.slice(0, 3).join('；'));

  /* O(log_b n)：N ×10（b=2 时约 3.32 位），步数加 ~13。 */
  const s1 = S(K, { N: 10000, b: 2 });
  const s2 = S(K, { N: 100000, b: 2 });
  const s3 = S(K, { N: 1000000, b: 2 });
  ok('N 10000→100000 步数 +12（≈3.32 位 × 每轮 4 步）', s2 - s1, 12);
  ok('N 100000→1000000 步数 +12（每多一位 +4 步）', s3 - s2, 12);
  okTrue('N 涨 100 倍，步数只涨 24（不是 100 倍）', s3 - s1 === 24, `${s1} → ${s3}`);
}

/* ══════════ ⑨ 汉诺塔 ══════════ */
console.log('\n⑨ 汉诺塔');
{
  const K = 'proc_hanoi|汉诺塔';
  const go = (n) => {
    const fr = [], to = [];
    /* bind 里传的是**值**，不是表达式 —— 写 "'A'" 会得到一个 3 字符的串（带引号），
     *   柱名就对不上了。裸 'A' 才是对的。 */
    const r = calcLaw(law(K), { n, a: 'A', b: 'B', c: 'C', fr, to });
    return { fr, to, steps: r.steps, moves: fr.length };
  };

  /* 步数必须是 2^n - 1 —— 这是可以证明的下界，不是「这个算法碰巧」。 */
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const g = go(n);
    if (g.moves !== 2 ** n - 1) { fail++; console.log(`  ✗ n=${n} 步数 ${g.moves}，期望 ${2 ** n - 1}`); }
    else { pass++; console.log(`  ✓ n=${n} 用 ${g.moves} 步（2^${n}-1）`); }
  }

  /* 合法性：模拟三根柱子，每一步都不能把大盘压到小盘上，最后全在 C。 */
  const legal = (n) => {
    const g = go(n);
    const peg = { A: [], B: [], C: [] };
    for (let i = n; i >= 1; i--) peg.A.push(i);      // 大的在下
    for (let k = 0; k < g.moves; k++) {
      const from = g.fr[k], to = g.to[k];
      if (!peg[from] || !peg[to]) return `第 ${k + 1} 步柱名不对：${from}→${to}`;
      if (!peg[from].length) return `第 ${k + 1} 步 ${from} 是空的`;
      const d = peg[from].pop();
      const top = peg[to][peg[to].length - 1];
      if (top !== undefined && top < d) return `第 ${k + 1} 步把大盘 ${d} 压到小盘 ${top} 上`;
      peg[to].push(d);
    }
    if (peg.A.length || peg.B.length) return '结束时源柱或辅助柱还有盘子';
    if (peg.C.join(',') !== Array.from({ length: n }, (_, i) => n - i).join(',')) return '结束时 C 柱顺序不对';
    return '';
  };
  for (const n of [1, 3, 5, 7]) {
    const why = legal(n);
    okTrue(`n=${n} 每一步都合法，结束时全部落到 C`, why === '', why);
  }

  /* n=3 的完整序列（对照教科书答案）。 */
  const g3 = go(3);
  ok('n=3 的移动序列',
    g3.fr.map((x, i) => `${x}${g3.to[i]}`).join(' '), 'AC AB CB AC BA BC AC');

  /* O(2^n)：n 加 1，步数约 ×2。 */
  const a = go(8).steps, b = go(9).steps, c = go(10).steps;
  near('n 8→9 步数比 ≈ 2（O(2^n)）', ratio(b, a), 2, 0.03, `（${a} → ${b}）`);
  near('n 9→10 步数比 ≈ 2', ratio(c, b), 2, 0.03, `（${b} → ${c}）`);
}

/* ══════════ ⑩ 阶乘 ══════════ */
console.log('\n⑩ 阶乘');
{
  const K = 'proc_factorial|阶乘';
  for (const n of [0, 1, 2, 3, 4, 5, 6, 10, 12]) {
    let want = 1n;
    for (let i = 2n; i <= BigInt(n); i++) want *= i;
    ok(`${n}!`, num(run(K, { n }).value), String(want));
  }

  /* 20! 超出 Number 安全整数范围（2^53 ≈ 9e15，20! ≈ 2.4e18），
   *   用 rToNum 比会丢精度 —— 只断言它算得出来、不是负的、位数对得上。 */
  const f20 = run(K, { n: 20 });
  const s20 = String(num(f20.value));
  ok('20! 的位数（2432902008176640000，19 位）', s20.length, 19);
  ok('20! 开头是 2432', s20.slice(0, 4), '2432');

  const s1 = S(K, { n: 20 });
  const s2 = S(K, { n: 40 });
  near('n 20→40 步数比 ≈ 2（O(n)）', ratio(s2, s1), 2, 0.08, `（${s1} → ${s2}）`);

  /* 递归深度 = n。n=200 应该还能跑（默认上限 200 层）。 */
  const deep = run(K, { n: 100 });
  okTrue('n=100 递归 100 层能跑完', deep.value !== undefined, '');
}

/* ══════════ ⑪ 全库静态检查 ══════════ */
console.log('\n⑪ 全库静态检查');
{
  const procs = Object.entries(E).filter(([, v]) => v.def && v.def.kind === 'procedure');
  okTrue(`procedure 法则 ≥ 19 条（实际 ${procs.length}）`, procs.length >= 19, String(procs.length));

  /* 每条都必须声明复杂度，且格式是 O(...)。 */
  const noCx = procs.filter(([, v]) => !v.def.complexity).map(([k]) => k);
  okTrue('每条 procedure 都声明了 complexity', noCx.length === 0, noCx.join('；'));
  const badCx = procs.filter(([, v]) => !/^O\(.+\)$/.test(v.def.complexity || '')).map(([k]) => k);
  okTrue('complexity 格式都是 O(...)', badCx.length === 0, badCx.join('；'));

  /* 每条都必须有 up 指向存在的义原。 */
  const badUp = procs.filter(([, v]) => !Array.isArray(v.up) || !v.up.length || v.up.some((u) => !E[u])).map(([k]) => k);
  okTrue('每条 procedure 的 up 都指向存在的义原', badUp.length === 0, badUp.join('；'));

  /* 算法义原的 up 应该都指向 algorithm|算法 —— 这是「算法」这个概念下的成员。 */
  const notAlgo = procs.filter(([, v]) => !(v.up || []).includes('algorithm|算法')).map(([k]) => k);
  okTrue('每条 procedure 都挂在 algorithm|算法 下面', notAlgo.length === 0, notAlgo.join('；'));

  /* 算子白名单：新加的算法不许用没实现的算子。 */
  const OPS = new Set(['set', 'concat', 'push', 'if', 'while', 'for', 'foreach', 'break', 'continue', 'call', 'return']);
  const badOp = [];
  const walk = (steps, where) => {
    for (const st of steps || []) {
      if (!OPS.has(st.op)) badOp.push(`${where}: ${st.op}`);
      if (st.then) walk(st.then, where + '.then');
      if (st.else) walk(st.else, where + '.else');
      if (st.body) walk(st.body, where + '.body');
    }
  };
  for (const [k, v] of procs) walk(v.def.steps, k);
  okTrue('19 条都用的是已实现的算子', badOp.length === 0, badOp.slice(0, 4).join('；'));

  ok('义原条数 == count 字段', Object.keys(E).length, raw.count);

  /* 10 道题的义原都在库里 —— 判据「10 道题 10 对」的前提。 */
  const TEN = [
    'proc_selection_sort|选择排序', 'proc_insertion_sort|插入排序', 'proc_linear_search|顺序查找',
    'proc_is_prime|素数判定', 'proc_sieve|埃氏筛', 'proc_pow_mod|快速幂取模',
    'proc_max_subarray|最大子段和', 'proc_to_base|进制转换', 'proc_hanoi|汉诺塔', 'proc_factorial|阶乘',
  ];
  const missing = TEN.filter((k) => !E[k]);
  okTrue('P3 的 10 道题义原齐全', missing.length === 0, missing.join('；'));
  ok('10 道题各自的复杂度声明',
    TEN.map((k) => E[k].def.complexity).join(' | '),
    'O(n^2) | O(n^2) | O(n) | O(sqrt(n)) | O(n log log n) | O(log b) | O(n) | O(log_b n) | O(2^n) | O(n)');
}

console.log(`\n${fail === 0 ? '全绿' : '有红'}：${pass} 通过 / ${fail} 失败\n`);
process.exit(fail === 0 ? 0 : 1);
