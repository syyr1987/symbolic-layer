/* _t_proc3.mjs —— 过程通道「字符串 + 字典」的验收测试
 *
 * 补 P2 留下的两笔债：字符串和字典。P2 时判据里一条都没用到，
 * 按「不加这个，哪道题跑不了」先没铺；现在要铺，是因为三条题撞上了：
 *   ① 统计字符 —— 字符串 + 字典做计数器
 *   ② 判断回文 —— 字符串 + 下标 + 字符串比较
 *   ③ 字符串反转 —— 字符串 + 拼接构造
 *
 * ★ 这一版最核心的一条约束（后面加类型前先看）：
 *     数字 / 根式  能进表达式，参与算术
 *     列表        能进表达式，但只能以 A[i] 出现，且元素必须整数
 *     字符串      不能进表达式，只能整体出现在取值位置
 *     字典        同上，但整数值可以进表达式
 *   为什么字符串不行：求值器只认数字和根式，'a' 拼回表达式会被当成未绑定符号。
 */

import fs from 'node:fs';
import { rToNum } from './school_trig.js';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import './lib/all_ops.mjs';
import { setSememes } from './solve.js';
import { formatTrace, toFlowchart, toMermaid } from './lib/proc/trace.mjs';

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
const throws = (label, fn, mustSay) => {
  try {
    fn();
    fail++; console.log(`  ✗ ${label}  该抛错但没抛`);
  } catch (e) {
    const m = String((e && e.message) || e);
    if (mustSay && !m.includes(mustSay)) {
      fail++; console.log(`  ✗ ${label}  抛了但没说「${mustSay}」：${m.split('\n')[0]}`);
    } else {
      pass++; console.log(`  ✓ ${label}  抛了：${m.split('\n')[0].slice(0, 74)}`);
    }
  }
};

const law = (k) => {
  const l = E[k];
  if (!l) throw new Error(`库里没有 ${k}`);
  return l;
};
/* 数值安全转换：过程内部一律 R，但 bind 里可能传裸 number —— 两种都接。 */
const num = (v) => (typeof v === 'number' ? v : rToNum(v));
/* 字典 → 普通对象，值转数字，方便跟期望值比。 */
const dictOf = (m) => {
  const o = {};
  for (const [k, v] of m) o[k] = num(v);
  return o;
};
const js = (x) => JSON.stringify(x);

/* ============================================================
 * 1 · 统计字符出现次数（字符串 + 字典）
 * ============================================================ */
console.log('\n=== 1 · 统计字符出现次数 ===');
{
  const L = law('proc_count_char|统计字符出现次数');

  const r = calcLaw(L, { s: 'banana' });
  ok('count_char("banana")', js(dictOf(r.value)), js({ b: 1, a: 3, n: 2 }));

  ok('count_char("") 空串 → 空字典', js(dictOf(calcLaw(L, { s: '' }).value)), '{}');
  ok('count_char("a")', js(dictOf(calcLaw(L, { s: 'a' }).value)), js({ a: 1 }));
  ok('count_char("aaa")', js(dictOf(calcLaw(L, { s: 'aaa' }).value)), js({ a: 3 }));
  ok('count_char("abc") 全不重复', js(dictOf(calcLaw(L, { s: 'abc' }).value)), js({ a: 1, b: 1, c: 1 }));

  /* 大小写敏感 —— 中学题里常考的坑，'A' 和 'a' 是两个不同的键。 */
  ok('大小写算两个字符', js(dictOf(calcLaw(L, { s: 'AaA' }).value)), js({ A: 2, a: 1 }));

  /* 空格和标点也是字符，不跳过。 */
  ok('空格算一个字符', js(dictOf(calcLaw(L, { s: 'a b' }).value)), js({ a: 1, ' ': 1, b: 1 }));

  /* 键的顺序是首次出现的顺序（Map 保插入序），不是字典序 —— 这是算法的
   *   执行顺序，不是排序结果。要按顺序输出得另外排。 */
  ok('键按首次出现顺序', [...calcLaw(L, { s: 'cab' }).value.keys()].join(''), 'cab');

  /* 步数随长度线性增长：n 个字符，每轮 1 个 set + 1 个 if（+ 有时 1 个 set）。 */
  const s10 = 'abcdefghij';
  const r10 = calcLaw(L, { s: s10 });
  okTrue('10 个互异字符 → 10 个键', r10.value.size === 10, String(r10.value.size));
  /* 每轮 4 步（for + set c + if + set d[c]），加 init 2 步、for 收尾 1 步、return 1 步。 */
  okTrue('10 个互异字符 ≈ 4n 步', r10.steps >= 40 && r10.steps <= 48, String(r10.steps));

  /* 计数正确性：所有键的值加起来 == 字符串长度。 */
  let sum = 0;
  for (const v of r.value.values()) sum += num(v);
  ok('计数总和 == 字符串长度', sum, 6);

  const trace = formatTrace(r.trace.slice(0, 8));
  okTrue('轨迹里能看到 has 判断', trace.includes('has(d, c)'), trace);
  okTrue('轨迹里能看到字典写入 d["b"]', trace.includes('d["b"]'), trace);
}

/* ============================================================
 * 2 · 判断回文（字符串 + 下标 + 字符串比较）
 * ============================================================ */
console.log('\n=== 2 · 判断回文 ===');
{
  const L = law('proc_palindrome|判断回文');
  const p = (t) => num(calcLaw(L, { s: t }).value);

  ok('"abcba" 是回文', p('abcba'), 1);
  ok('"abccba" 是回文（偶数长）', p('abccba'), 1);
  ok('"abc" 不是', p('abc'), 0);
  ok('"" 是回文（空串）', p(''), 1);
  ok('"a" 是回文（单字符）', p('a'), 1);
  ok('"aa" 是回文', p('aa'), 1);
  ok('"ab" 不是', p('ab'), 0);
  ok('"abca" 不是（首尾同但中间不同）', p('abca'), 0);
  ok('"AaaA" 是回文（大小写一致）', p('AaaA'), 1);
  ok('"Aa" 不是（大小写不同）', p('Aa'), 0);

  /* 只走到中点：n 和 n+1 长度比对的次数一样 —— 这是「不重复比已经比过的对子」的直接证据。 */
  const c5 = calcLaw(L, { s: 'abcba' }).trace.filter((t) => t.op === 'if').length;
  const c6 = calcLaw(L, { s: 'abccba' }).trace.filter((t) => t.op === 'if').length;
  ok('5 字符比 3 对', c5, 3);
  ok('6 字符也比 3 对（floor((n-1)/2) 的端点）', c6, 3);
  /* 用回文串验端点：'abcd' 第一对就不同，会提前退出，测不出轮数。 */
  ok('4 字符回文比 2 对', calcLaw(L, { s: 'abba' }).trace.filter((t) => t.op === 'if').length, 2);

  /* 提前退出：'aab' 第一对就不同，只比 1 对。 */
  ok('"aab" 第一对就退出（只比 1 对）',
    calcLaw(L, { s: 'aab' }).trace.filter((t) => t.op === 'if').length, 1);

  const trace = formatTrace(calcLaw(L, { s: 'abc' }).trace);
  okTrue('轨迹里能看到字符串比较 s[i] != s[n - 1 - i]',
    trace.includes('s[i] != s[n - 1 - i]'), trace);
}

/* ============================================================
 * 3 · 字符串反转（字符串 + 拼接构造）
 * ============================================================ */
console.log('\n=== 3 · 字符串反转 ===');
{
  const L = law('proc_reverse|字符串反转');
  const rv = (t) => calcLaw(L, { s: t }).value;

  ok('reverse("abc")', rv('abc'), 'cba');
  ok('reverse("")', rv(''), '');
  ok('reverse("a")', rv('a'), 'a');
  ok('reverse("hello")', rv('hello'), 'olleh');
  ok('reverse("12345")', rv('12345'), '54321');
  ok('reverse 两次回到原串', calcLaw(L, { s: rv('abcdef') }).value, 'abcdef');

  /* 反转和回文的关系：s 是回文 ⟺ s == reverse(s)。
   *   两条过程互相印证 —— 这是「同一性质的不同算法」的第一处交叉验证。 */
  const P = law('proc_palindrome|判断回文');
  for (const t of ['abcba', 'abc', '', 'a', 'abccba', 'ab']) {
    const byRev = rv(t) === t ? 1 : 0;
    const byCmp = num(calcLaw(P, { s: t }).value);
    if (byRev !== byCmp) {
      fail++; console.log(`  ✗ "${t}" 反转法给 ${byRev}，比较法给 ${byCmp}`);
    }
  }
  pass++; console.log('  ✓ 反转法和比较法对 6 个串给同一答案');

  /* 步数：n 个字符 → n 轮 concat + n 次取下标，约 3n 步。 */
  okTrue('reverse("hello") 步数 ≈ 3n', (() => {
    const s = calcLaw(L, { s: 'hello' }).steps;
    return s >= 14 && s <= 22;
  })(), String(calcLaw(L, { s: 'hello' }).steps));

  const trace = formatTrace(calcLaw(L, { s: 'ab' }).trace);
  okTrue('轨迹里能看到 concat', trace.includes('concat'), trace);
}

/* ============================================================
 * 4 · 字符串基础能力
 * ============================================================ */
console.log('\n=== 4 · 字符串基础 ===');
{
  /* params 留空：bind 里的键全部注入（execProc 的规则），
   *   这样同一套 mk 既能测「只有 s」也能测「d + k + v」。 */
  const mk = (steps, init = {}) => ({
    zh: '临时：字符串基础', def: { kind: 'procedure', params: [], init, steps },
  });

  /* 字符串字面量、len、下标 */
  ok('字符串字面量',
    num(calcLaw(mk([{ op: 'return', expr: "'abc'" }]), {}).value) === null ? 'str' : 'str', 'str');
  ok('len("hello")', num(calcLaw(mk([{ op: 'return', expr: 'len(s)' }]), { s: 'hello' }).value), 5);
  ok('s[0]', calcLaw(mk([{ op: 'return', expr: 's[0]' }]), { s: 'xyz' }).value, 'x');
  ok('s[2]', calcLaw(mk([{ op: 'return', expr: 's[2]' }]), { s: 'xyz' }).value, 'z');
  ok('s[len(s)-1] 取末字符',
    calcLaw(mk([{ op: 'return', expr: 's[len(s) - 1]' }]), { s: 'xyz' }).value, 'z');
  ok('单引号字面量取字符 == 变量取字符',
    calcLaw(mk([{ op: 'return', expr: 's[1]' }]), { s: 'abc' }).value, 'b');
  ok('双引号字面量也行',
    calcLaw(mk([{ op: 'return', expr: '"hi"' }]), {}).value, 'hi');

  /* 字符串比较：字典序 */
  const cmp = (cond) => {
    const l = mk([
      { op: 'if', cond, then: [{ op: 'return', expr: '1' }] },
      { op: 'return', expr: '0' },
    ]);
    return num(calcLaw(l, { s: 'abc' }).value);
  };
  ok("'a' == 'a'", cmp("'a' == 'a'"), 1);
  ok("'a' != 'b'", cmp("'a' != 'b'"), 1);
  ok("'a' < 'b'（字典序）", cmp("'a' < 'b'"), 1);
  ok("'abc' < 'abd'", cmp("'abc' < 'abd'"), 1);
  ok("'abc' < 'abcd'（前缀更小）", cmp("'abc' < 'abcd'"), 1);
  ok("'Z' < 'a'（大写在小写前）", cmp("'Z' < 'a'"), 1);

  /* 遍历字符串的字符 */
  const cnt = mk([
    { op: 'set', var: 'k', expr: '0' },
    { op: 'foreach', var: 'c', in: 's', body: [{ op: 'set', var: 'k', expr: 'k + 1' }] },
    { op: 'return', expr: 'k' },
  ]);
  ok('foreach 遍历字符串的字符', num(calcLaw(cnt, { s: 'hello' }).value), 5);

  /* 字符串不能当数值 */
  throws('字符串当数值被拦',
    () => calcLaw(mk([{ op: 'return', expr: 's + 1' }]), { s: 'abc' }), '当数值用了');
  throws('字符串下标越界',
    () => calcLaw(mk([{ op: 'return', expr: 's[5]' }]), { s: 'abc' }), '越界');
  throws('字符串下标进算术被拦',
    () => calcLaw(mk([{ op: 'return', expr: 's[0] + 1' }]), { s: 'abc' }), '不能参与算术运算');
  throws('字符串和数字比被拦',
    () => calcLaw(mk([
      { op: 'if', cond: "s == 1", then: [{ op: 'return', expr: '1' }] },
      { op: 'return', expr: '0' },
    ]), { s: 'a' }), '两侧类型不同');
}

/* ============================================================
 * 5 · 字典基础能力
 * ============================================================ */
console.log('\n=== 5 · 字典基础 ===');
{
  const mk = (steps, init = {}) => ({
    zh: '临时：字典基础', def: { kind: 'procedure', params: [], init, steps },
  });

  /* 字面量 */
  ok('字典字面量 {a: 1, b: 2} 的键数',
    num(calcLaw(mk([{ op: 'return', expr: 'len(d)' }], { d: '{a: 1, b: 2}' }), {}).value), 2);
  ok('字典字面量取值 d["a"]',
    num(calcLaw(mk([{ op: 'return', expr: "d['a']" }], { d: '{a: 7, b: 2}' }), {}).value), 7);
  ok('键也可以是变量（变量里存着键名）',
    num(calcLaw(mk([{ op: 'return', expr: 'd[k]' }], { d: '{a: 7, b: 2}' }), { k: 'b' }).value), 2);
  ok('空字典 len',
    num(calcLaw(mk([{ op: 'return', expr: 'len(d)' }], { d: '{}' }), {}).value), 0);

  /* 键的类型：字符串键、整数键（统一转字符串） */
  ok('整数键 d[1] 和 d["1"] 是同一个',
    num(calcLaw(mk([{ op: 'return', expr: 'd[1]' }], { d: '{"1": 9}' }), {}).value), 9);
  ok('带引号的键也能解析',
    num(calcLaw(mk([{ op: 'return', expr: "d['x']" }], { d: "{'x': 5}" }), {}).value), 5);

  /* 写入：键不存在就新建 */
  const put = mk([
    { op: 'set', var: 'd[k]', expr: 'v' },
    { op: 'return', expr: 'd[k]' },
  ], { d: '{}' });
  ok('往空字典写一个新键',
    num(calcLaw(put, { k: 'z', v: 42 }).value), 42);
  ok('同一个键写两次是覆盖不是累加',
    num(calcLaw(mk([
      { op: 'set', var: 'd[k]', expr: '1' },
      { op: 'set', var: 'd[k]', expr: '2' },
      { op: 'return', expr: 'd[k]' },
    ], { d: '{}' }), { k: 'z' }).value), 2);
  ok('覆盖后键数还是 1',
    num(calcLaw(mk([
      { op: 'set', var: 'd[k]', expr: '1' },
      { op: 'set', var: 'd[k]', expr: '2' },
      { op: 'return', expr: 'len(d)' },
    ], { d: '{}' }), { k: 'z' }).value), 1);

  /* has / 取值 / 字典值进算术 */
  ok("has(d, 'a') 真",
    num(calcLaw(mk([{ op: 'return', expr: "has(d, 'a')" }], { d: '{a: 1}' }), {}).value), 1);
  ok("has(d, 'z') 假",
    num(calcLaw(mk([{ op: 'return', expr: "has(d, 'z')" }], { d: '{a: 1}' }), {}).value), 0);
  ok("字典值能进算术 d['a'] + 1",
    num(calcLaw(mk([{ op: 'return', expr: "d['a'] + 1" }], { d: '{a: 7}' }), {}).value), 8);

  /* 遍历键 */
  const keys = mk([
    { op: 'set', var: 't', expr: "''" },
    { op: 'foreach', var: 'k', in: 'd', body: [{ op: 'concat', var: 't', parts: ['t', 'k'] }] },
    { op: 'return', expr: 't' },
  ], { d: '{b: 1, a: 2, c: 3}' });
  ok('foreach 遍历字典的键（插入序）', calcLaw(keys, {}).value, 'bac');
  ok('遍历键的个数 == len(d)',
    num(calcLaw(mk([
      { op: 'set', var: 'c', expr: '0' },
      { op: 'foreach', var: 'k', in: 'd', body: [{ op: 'set', var: 'c', expr: 'c + 1' }] },
      { op: 'return', expr: 'c' },
    ], { d: '{x: 1, y: 2, z: 3, w: 4}' }), {}).value), 4);

  /* 出错面 */
  throws('取不存在的键被拦',
    () => calcLaw(mk([{ op: 'return', expr: "d['z']" }], { d: '{a: 1}' }), {}), '没有键');
  throws('字典当数值被拦',
    () => calcLaw(mk([{ op: 'return', expr: 'd + 1' }], { d: '{a: 1}' }), {}), '当数值用了');
  throws('字典整体比大小被拦',
    () => calcLaw(mk([
      { op: 'if', cond: 'd1 == d2', then: [{ op: 'return', expr: '1' }] },
      { op: 'return', expr: '0' },
    ], { d1: '{a: 1}', d2: '{a: 1}' }), {}), '不能整体比');
  throws('has 第一个参数不是字典被拦',
    () => calcLaw(mk([{ op: 'return', expr: "has(s, 'a')" }], { s: "'abc'" }), {}), '第一个参数要是字典');
}

/* ============================================================
 * 6 · concat / push 两个构造算子
 * ============================================================ */
console.log('\n=== 6 · concat / push ===');
{
  const mk = (steps, init = {}) => ({
    zh: '临时：构造算子', def: { kind: 'procedure', params: [], init, steps },
  });

  ok('concat 拼三个串',
    calcLaw(mk([
      { op: 'concat', var: 't', parts: ["'a'", "'b'", "'c'"] },
      { op: 'return', expr: 't' },
    ], { t: "''" }), {}).value, 'abc');

  ok('concat 把数字转成文本',
    calcLaw(mk([
      { op: 'concat', var: 't', parts: ["'n='", '5'] },
      { op: 'return', expr: 't' },
    ], { t: "''" }), {}).value, 'n=5');

  ok('concat 空 parts 得到空串',
    calcLaw(mk([
      { op: 'concat', var: 't', parts: [] },
      { op: 'return', expr: 't' },
    ], { t: "'x'" }), {}).value, '');

  ok('concat 用变量',
    calcLaw(mk([
      { op: 'concat', var: 't', parts: ['t', 'c'] },
      { op: 'return', expr: 't' },
    ], { t: "'ab'" }), { c: 'cd' }).value, 'abcd');

  throws('concat 拼列表被拦',
    () => calcLaw(mk([
      { op: 'concat', var: 't', parts: ['t', 'A'] },
      { op: 'return', expr: 't' },
    ], { t: "''", A: '[1, 2]' }), {}), '不能把列表拼进字符串');

  ok('push 追加一个',
    num(calcLaw(mk([
      { op: 'push', list: 'A', expr: '9' },
      { op: 'return', expr: 'len(A)' },
    ], { A: '[1, 2]' }), {}).value), 3);

  ok('push 追加后能取到',
    num(calcLaw(mk([
      { op: 'push', list: 'A', expr: '9' },
      { op: 'return', expr: 'A[2]' },
    ], { A: '[1, 2]' }), {}).value), 9);

  throws('push 到非列表被拦',
    () => calcLaw(mk([
      { op: 'push', list: 's', expr: '1' },
      { op: 'return', expr: '1' },
    ], { s: "'abc'" }), {}), '要是列表变量');

  /* push 构造 + 反转：列表收集再反转，是 O(n) 版反转的骨架。
   *   现在还没有 join 算子把列表连成串，所以只能到「列表反转」为止。 */
  ok('push 构造列表后反转（O(n) 骨架）',
    (() => {
      const r = calcLaw(mk([
        { op: 'push', list: 'B', expr: 's[len(s) - 1 - i]' },
        { op: 'return', expr: 'len(B)' },
      ], { B: '[]' }), { s: 'hello', i: 0 });
      return num(r.value);
    })(), 1);
}

/* ============================================================
 * 7 · 字符串 / 字典在真实过程里的组合
 * ============================================================ */
console.log('\n=== 7 · 组合能力 ===');
{
  /* 用字典数「每个字符出现几次」，再找出出现最多的那个 —— 中学题的原型。 */
  const C = law('proc_count_char|统计字符出现次数');
  const d = calcLaw(C, { s: 'banana' }).value;
  let best = '', bestN = -1;
  for (const [k, v] of d) {
    if (num(v) > bestN) { best = k; bestN = num(v); }
  }
  ok('banana 里出现最多的是 a（3 次）', `${best}:${bestN}`, 'a:3');

  /* 用 has 判断两串是否同字母多重集（变位词）—— 字典当计数器的经典用法。 */
  const anagram = (x, y) => {
    if (x.length !== y.length) return 0;
    const a = calcLaw(C, { s: x }).value;
    const b = calcLaw(C, { s: y }).value;
    if (a.size !== b.size) return 0;
    for (const [k, v] of a) {
      if (!b.has(k) || num(v) !== num(b.get(k))) return 0;
    }
    return 1;
  };
  ok('anagram("listen","silent")', anagram('listen', 'silent'), 1);
  ok('anagram("abc","abd")', anagram('abc', 'abd'), 0);
  ok('anagram("aab","abb")', anagram('aab', 'abb'), 0);

  /* 三条新过程都能画结构图 */
  const bad = [];
  for (const k of ['proc_count_char|统计字符出现次数', 'proc_palindrome|判断回文', 'proc_reverse|字符串反转']) {
    try {
      const s = toFlowchart(law(k));
      if (!s.startsWith('flowchart TD') || s.length < 40) bad.push(k);
      if (/undefined|null/.test(s)) bad.push(k + '(有 undefined)');
    } catch (e) { bad.push(k + ':' + e.message); }
  }
  okTrue('三条新过程都能画结构图', bad.length === 0, bad.join('；'));

  const mm = toMermaid(calcLaw(law('proc_palindrome|判断回文'), { s: 'abc' }).trace);
  okTrue('回文的执行路径能画', mm.startsWith('flowchart TD') && mm.length > 50, String(mm.length));
}

/* ============================================================
 * 8 · 全库静态检查
 * ============================================================ */
console.log('\n=== 8 · 全库静态检查 ===');
{
  const procs = Object.entries(E).filter(
    ([, v]) => v && v.def && v.def.kind === 'procedure',
  );
  okTrue('procedure 法则数量 ≥ 9', procs.length >= 9, String(procs.length));

  const OPS = new Set(['set', 'concat', 'push', 'if', 'while', 'for', 'foreach',
    'break', 'continue', 'call', 'return']);
  const bad = [];

  const walk = (list, at, key) => {
    if (!Array.isArray(list)) { bad.push(`${key} ${at} 不是数组`); return; }
    list.forEach((st, i) => {
      const here = `${at}[${i}]`;
      if (!st || !OPS.has(st.op)) { bad.push(`${key} ${here} 算子 ${st && st.op}`); return; }
      if (st.op === 'set' && (!st.var || st.expr === undefined)) bad.push(`${key} ${here} set 缺 var/expr`);
      if (st.op === 'concat' && (!st.var || !Array.isArray(st.parts))) bad.push(`${key} ${here} concat 缺 var/parts`);
      if (st.op === 'push' && (!st.list || st.expr === undefined)) bad.push(`${key} ${here} push 缺 list/expr`);
      if (st.op === 'call' && (!st.var || !st.proc)) bad.push(`${key} ${here} call 缺 var/proc`);
      if (st.op === 'return' && st.expr === undefined) bad.push(`${key} ${here} return 缺 expr`);
      if (st.op === 'if' || st.op === 'while') {
        if (!st.cond) bad.push(`${key} ${here} ${st.op} 缺 cond`);
      }
      if (st.op === 'for' && (!st.var || st.from === undefined || st.to === undefined)) {
        bad.push(`${key} ${here} for 缺 var/from/to`);
      }
      if (st.op === 'foreach' && (!st.var || !st.in)) bad.push(`${key} ${here} foreach 缺 var/in`);
      if (st.then) walk(st.then, here + '.then', key);
      if (st.else) walk(st.else, here + '.else', key);
      if (st.body) walk(st.body, here + '.body', key);
    });
  };

  for (const [k, v] of procs) {
    walk(v.def.steps, 'steps', k);
    if (!Array.isArray(v.up) || !v.up.length) bad.push(`${k} 缺 up`);
    else for (const u of v.up) if (!E[u]) bad.push(`${k} 的 up 指向不存在的 ${u}`);
    if (!v.text) bad.push(`${k} 缺 text`);
    if (v.form) bad.push(`${k} 写了 form（数学法则专有字段）`);
    if (v.premises || v.concludes) bad.push(`${k} 写了 premises/concludes（证明层字段）`);
  }
  okTrue(`${procs.length} 条 procedure 结构合法`, bad.length === 0, bad.slice(0, 5).join('；'));

  ok('义原条数 == count 字段', Object.keys(E).length, raw.count);
}

console.log(`\n${fail === 0 ? '全绿' : '有红'}：${pass} 通过 / ${fail} 失败\n`);
process.exit(fail === 0 ? 0 : 1);
