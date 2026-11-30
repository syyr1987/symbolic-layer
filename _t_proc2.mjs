/* _t_proc2.mjs —— 过程通道 P2 的验收测试
 *
 * P2 加了五个构造（for / foreach / break / continue / call）和列表。
 * 判据来自 PLAN：
 *   ① 冒泡排序：[5,3,8,1] → [1,3,5,8]
 *   ② 二分查找：存在的返回下标，不存在的返回 -1
 *   ③ fib(10) = 55，且轨迹里能看到递归展开
 *   ④ 嵌套调用：一个过程调另一个，轨迹缩进正确
 *
 * 另外验 P2 新引入的出错面：下标越界、无限递归、非整数元素、把列表当标量算。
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
/** 列表值 → 普通数组，方便跟期望值比。 */
const arr = (v) => (Array.isArray(v) ? v.map((x) => rToNum(x)) : v);
const num = (v) => rToNum(v);

console.log('\n=== 1 · 冒泡排序 ===');

{
  /* 判据里的 [5,3,8,1] 直接传数字 —— env 里既能放数字也能放 R，两种都要能跑。 */
  const r = calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [5, 3, 8, 1] });
  ok('sort([5,3,8,1])', arr(r.value).join(','), '1,3,5,8');

  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  ok('sort([3,1,2])', arr(calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [3, 1, 2].map(n) }).value).join(','), '1,2,3');
  ok('sort([1,2,3])（已有序）',
    arr(calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [1, 2, 3].map(n) }).value).join(','), '1,2,3');
  ok('sort([9,8,7,6,5])（逆序）',
    arr(calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [9, 8, 7, 6, 5].map(n) }).value).join(','), '5,6,7,8,9');
  ok('sort([4])（单元素）',
    arr(calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [n(4)] }).value).join(','), '4');
  ok('sort([2,2,1])（有重复）',
    arr(calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [2, 2, 1].map(n) }).value).join(','), '1,2,2');

  /* 原地排序：传进去的数组被改了 —— 这是「原地」的意思，要明确测出来 */
  const src = [4, 2, 6].map(n);
  calcLaw(law('proc_bubble_sort|冒泡排序'), { A: src });
  ok('原地排序（参数数组本身被改）', arr(src).join(','), '2,4,6');

  /* 真在跑循环：n=4 要 3 轮外层、共 6 次比较，步数远超 6 */
  const r4 = calcLaw(law('proc_bubble_sort|冒泡排序'), { A: [5, 3, 8, 1].map(n) });
  okTrue('sort 轨迹步数 > 30（真跑了嵌套循环）', r4.steps > 30, String(r4.steps));
  /* [5,3,8,1] 要交换 4 次（i=0 两次、i=1 一次、i=2 一次）。
   *   每次交换 3 个 set，但只有 2 个写的是 A[...]（第三个写 t）—— 所以是 8。 */
  ok('写 A[...] 的 set 有 8 次（4 次交换 × 2）',
    r4.trace.filter((t) => t.op === 'set' && t.note.includes('A[')).length, 8);
}

console.log('\n=== 2 · 二分查找 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const A = [1, 3, 5, 7, 9, 11].map(n);
  const bs = (t) => num(calcLaw(law('proc_binary_search|二分查找'), { A, target: n(t) }).value);

  ok('找 7（中间）', bs(7), 3);
  ok('找 1（首）', bs(1), 0);
  ok('找 11（尾）', bs(11), 5);
  ok('找 4（不存在）', bs(4), -1);
  ok('找 0（小于全部）', bs(0), -1);
  ok('找 99（大于全部）', bs(99), -1);

  /* 空表：hi = -1，while 直接不成立，返回 -1 */
  ok('空表', num(calcLaw(law('proc_binary_search|二分查找'), { A: [], target: n(1) }).value), -1);
  ok('单元素表找自己', num(calcLaw(law('proc_binary_search|二分查找'), { A: [n(5)], target: n(5) }).value), 0);

  /* 对数复杂度：6 个元素最多 3 轮，12 个元素最多 4 轮 —— 不能是线性扫描 */
  const stepsOf = (len) => {
    const B = Array.from({ length: len }, (_, i) => n(i * 2 + 1));
    return calcLaw(law('proc_binary_search|二分查找'), { A: B, target: n(999) }).steps;
  };
  const s6 = stepsOf(6), s12 = stepsOf(12), s24 = stepsOf(24);
  okTrue('元素翻倍步数只多几轮（对数级，不是线性）',
    s12 - s6 <= 8 && s24 - s12 <= 8, `6→${s6}, 12→${s12}, 24→${s24}`);

  /* 中点必须是整数下标 —— floor 就是为这个加的 */
  const r = calcLaw(law('proc_binary_search|二分查找'), { A, target: n(7) });
  okTrue('mid 是整数（floor 生效）',
    r.trace.filter((t) => t.op === 'set' && t.note.startsWith('mid ='))
      .every((t) => /^-?\d+$/.test(t.note.split('= ')[1])), '');
}

console.log('\n=== 3 · 斐波那契递归 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const fib = (k) => num(calcLaw(law('proc_fib|斐波那契数列'), { n: n(k) }).value);

  ok('fib(0)', fib(0), 0);
  ok('fib(1)', fib(1), 1);
  ok('fib(2)', fib(2), 1);
  ok('fib(5)', fib(5), 5);
  ok('fib(10)', fib(10), 55);
  ok('fib(12)', fib(12), 144);

  const r = calcLaw(law('proc_fib|斐波那契数列'), { n: n(10) });
  /* 树形递归：fib(10) 要算 177 次，每次至少 4 步 —— 步数必须上千。
   * 要是哪个环节把递归压平了，步数会掉到几十。 */
  okTrue('fib(10) 步数 > 500（真在递归展开）', r.steps > 500, String(r.steps));
  /* 递归树有 2·fib(11)−1 = 177 个节点，但顶层 fib(10) 本身是入口不是 call，
   *   所以 call 算子是 176 次。 */
  ok('fib(10) 的 call 次数（177 个节点 − 顶层入口）',
    r.trace.filter((t) => t.op === 'call' && t.note.startsWith('→')).length, 176);

  /* 递归展开能在轨迹里看到：depth 一路加深 */
  const maxDepth = Math.max(...r.trace.map((t) => t.depth));
  okTrue('轨迹里能看到递归展开（最大深度 > 5）', maxDepth > 5, String(maxDepth));
  okTrue('轨迹里印出了嵌套调用箭头',
    r.trace.some((t) => t.note.startsWith('→ proc_fib')) && r.trace.some((t) => t.note.startsWith('← proc_fib')),
    '');
  /* 全局步数连续，不是每层各数各的 */
  okTrue('轨迹序号连续（跨递归累计）', r.trace.every((t, i) => t.n === i + 1), '');
}

console.log('\n=== 4 · 嵌套调用：轨迹缩进 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const r = calcLaw(law('proc_coprime|判断两数互质'), { a: n(9), b: n(28) });
  ok('coprime(9,28)', num(r.value), 1);

  /* P2 把 coprime 改成调用 gcd 了 —— 轨迹里应该先有 call、再有 gcd 内部的步骤、
   *   然后回到 coprime 的 if。三层深度：0 是 coprime 自己的，1 是 call 行，
   *   1 以上是 gcd 内部的（gcd 的 init 在 coprime 的 call 行下面一层）。 */
  const callIdx = r.trace.findIndex((t) => t.op === 'call' && t.note.startsWith('→'));
  okTrue('有 call 行', callIdx >= 0, '');
  okTrue('call 之后是 gcd 的 init',
    r.trace[callIdx + 1] && r.trace[callIdx + 1].op === 'init' && r.trace[callIdx + 1].proc.includes('proc_gcd'),
    JSON.stringify(r.trace[callIdx + 1]));
  okTrue('gcd 内部的步骤比 call 行更深',
    r.trace[callIdx + 1].depth > r.trace[callIdx].depth,
    `call depth=${r.trace[callIdx].depth}, init depth=${r.trace[callIdx + 1].depth}`);
  okTrue('回到 coprime 时有 ← 行', r.trace.some((t) => t.note.startsWith('← proc_gcd')), '');

  /* 同一段算法只留一份 —— coprime 里不该再出现 while */
  ok('coprime 自己没有 while（辗转相除只留在 gcd 里）',
    r.trace.filter((t) => t.proc.includes('proc_coprime') && t.op === 'while').length, 0);

  console.log('  —— coprime(9,28) 的轨迹 ——');
  console.log(formatTrace(r.trace).split('\n').map((l) => '    ' + l).join('\n'));
}

console.log('\n=== 5 · for / foreach / break / continue 单元 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const mk = (def) => ({ zh: '临时：' + (def.tag || '用例'), def: { kind: 'procedure', ...def } });

  /* for 含端点，跑 to-from+1 轮 */
  const r1 = calcLaw(mk({
    tag: 'for', params: ['k'], init: { s: '0' },
    steps: [
      { op: 'for', var: 'i', from: '1', to: 'k', body: [{ op: 'set', var: 's', expr: 's + i' }] },
      { op: 'return', expr: 's' },
    ],
  }), { k: n(5) });
  ok('for 1..5 累加（含端点）', num(r1.value), 15);

  /* 空区间：from > to 不跑 */
  const r2 = calcLaw(mk({
    tag: 'for 空区间', params: ['k'], init: { s: '0' },
    steps: [
      { op: 'for', var: 'i', from: '3', to: '1', body: [{ op: 'set', var: 's', expr: 's + 1' }] },
      { op: 'return', expr: 's' },
    ],
  }), { k: n(1) });
  ok('for 3..1 空区间', num(r2.value), 0);

  /* foreach 遍历 */
  const r3 = calcLaw(mk({
    tag: 'foreach', params: ['A'], init: { s: '0' },
    steps: [
      { op: 'foreach', var: 'x', in: 'A', body: [{ op: 'set', var: 's', expr: 's + x' }] },
      { op: 'return', expr: 's' },
    ],
  }), { A: [1, 2, 3, 4].map(n) });
  ok('foreach 求和', num(r3.value), 10);

  /* break：找第一个大于 2 的数 */
  const r4 = calcLaw(mk({
    tag: 'break', params: ['A'], init: { hit: '-1' },
    steps: [
      { op: 'for', var: 'i', from: '0', to: 'len(A) - 1', body: [
        { op: 'if', cond: 'A[i] > 2', then: [
          { op: 'set', var: 'hit', expr: 'i' },
          { op: 'break' },
        ]},
      ]},
      { op: 'return', expr: 'hit' },
    ],
  }), { A: [1, 2, 3, 4].map(n) });
  ok('break 提前跳出', num(r4.value), 2);
  okTrue('break 之后不再往后走', r4.trace.filter((t) => t.op === 'break').length === 1, '');

  /* continue：跳过偶数，只累加奇数 */
  const r5 = calcLaw(mk({
    tag: 'continue', params: ['k'], init: { s: '0' },
    steps: [
      { op: 'for', var: 'i', from: '1', to: 'k', body: [
        { op: 'if', cond: 'i mod 2 == 0', then: [{ op: 'continue' }] },
        { op: 'set', var: 's', expr: 's + i' },
      ]},
      { op: 'return', expr: 's' },
    ],
  }), { k: n(9) });
  ok('continue 跳过偶数（1+3+5+7+9）', num(r5.value), 25);

  /* 嵌套循环 + break 只跳最内层 */
  const r6 = calcLaw(mk({
    tag: '嵌套 break', params: ['k'], init: { c: '0' },
    steps: [
      { op: 'for', var: 'i', from: '1', to: '2', body: [
        { op: 'for', var: 'j', from: '1', to: '5', body: [
          { op: 'set', var: 'c', expr: 'c + 1' },
          { op: 'if', cond: 'j == 2', then: [{ op: 'break' }] },
        ]},
      ]},
      { op: 'return', expr: 'c' },
    ],
  }), { k: n(1) });
  ok('break 只跳最内层（外层 2 轮 × 内层 2 次）', num(r6.value), 4);
}

console.log('\n=== 6 · P2 新引入的出错面 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const mk = (def) => ({ zh: '临时：' + (def.tag || '用例'), def: { kind: 'procedure', ...def } });

  /* 下标越界 */
  throws('下标越界（读）', () => calcLaw(mk({
    tag: '越界读', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'x', expr: 'A[9]' }, { op: 'return', expr: 'x' }],
  }), { A: [n(1), n(2)] }), '越界');

  throws('下标越界（写）', () => calcLaw(mk({
    tag: '越界写', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'A[9]', expr: '1' }, { op: 'return', expr: 'x' }],
  }), { A: [n(1), n(2)] }), '越界');

  /* 下标不是整数 */
  throws('下标不是整数', () => calcLaw(mk({
    tag: '非整数下标', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'x', expr: 'A[1 / 2]' }, { op: 'return', expr: 'x' }],
  }), { A: [n(1), n(2)] }), '不是整数');

  /* 列表元素非整数：拼回表达式会丢精度，直接拦住 */
  throws('列表元素不是整数', () => calcLaw(mk({
    tag: '非整数元素', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'x', expr: 'A[0] + 1' }, { op: 'return', expr: 'x' }],
  }), { A: [{ terms: [{ coef: 1, k: 2 }], den: 2 }] }), '不是整数');

  /* 把列表当标量算 */
  throws('列表当标量算', () => calcLaw(mk({
    tag: '列表当标量', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'x', expr: 'A + 1' }, { op: 'return', expr: 'x' }],
  }), { A: [n(1)] }), '把列表 A 当数值用了');

  /* 拿标量当下标用 */
  throws('拿标量当下标', () => calcLaw(mk({
    tag: '标量下标', params: ['A'], init: { x: '0' },
    steps: [{ op: 'set', var: 'x', expr: 'A[0]' }, { op: 'return', expr: 'x' }],
  }), { A: n(1) }), '不是列表');

  /* 无限递归：必须构造一条真的停不下来的过程。
   *   原来拿 fib(-1) 当反例是错的 —— n<=1 成立，直接返回 -1，一步就停了。 */
  const infLaw = {
    zh: '临时：无限递归', def: {
      kind: 'procedure', params: ['k'],
      steps: [
        { op: 'call', var: 'x', proc: 'tmp_inf', args: { k: 'k' } },
        { op: 'return', expr: 'x' },
      ],
    },
  };
  setProcLaws({ ...E, tmp_inf: infLaw });
  throws('无限递归被拦住', () => calcLaw(infLaw, { k: n(1) }, { maxDepth: 30 }), '无限递归');
  setProcLaws(E);

  /* call 到不存在的 key */
  throws('call 到不存在的 key', () => calcLaw(mk({
    tag: '坏 call', params: ['k'], init: { x: '0' },
    steps: [{ op: 'call', var: 'x', proc: '不存在的过程', args: {} }, { op: 'return', expr: 'x' }],
  }), { k: n(1) }), '注册表里没有');

  /* break 写在循环外面 */
  throws('break 写在最外层', () => calcLaw(mk({
    tag: '裸 break', params: ['k'], init: { x: '0' },
    steps: [{ op: 'break' }, { op: 'return', expr: 'x' }],
  }), { k: n(1) }), '只能写在循环体里');

  /* foreach 的 in 不是列表 */
  throws('foreach 的 in 不是列表', () => calcLaw(mk({
    tag: '坏 foreach', params: ['k'], init: { x: '0' },
    steps: [{ op: 'foreach', var: 'v', in: 'k', body: [] }, { op: 'return', expr: 'x' }],
  }), { k: n(1) }), '要是列表、字符串或字典变量');

  /* for 缺 to */
  throws('for 缺 to', () => calcLaw(mk({
    tag: '坏 for', params: ['k'], init: { x: '0' },
    steps: [{ op: 'for', var: 'i', from: '1', body: [] }, { op: 'return', expr: 'x' }],
  }), { k: n(1) }), '同时写 from 和 to');
}

console.log('\n=== 7 · trace.mjs：文本 / 结构流程图 / 执行路径 ===');

{
  const n = (x) => ({ terms: [{ coef: x, k: 1 }], den: 1 });
  const bs = law('proc_binary_search|二分查找');
  const r = calcLaw(bs, { A: [1, 3, 5, 7].map(n), target: n(5) });

  const txt = formatTrace(r.trace);
  okTrue('文本轨迹非空且有缩进', txt.length > 50 && txt.includes('  '), '');
  okTrue('文本轨迹每行都带步号', txt.split('\n').every((l) => /\[\s*\d+\]/.test(l)), '');

  const fc = toFlowchart(bs);
  okTrue('结构图是 mermaid flowchart', fc.startsWith('flowchart TD'), fc.slice(0, 40));
  okTrue('结构图有菱形（判断 / 循环）', fc.includes('{"'), '');
  okTrue('结构图有 return 节点', fc.includes('return -1'), '');
  okTrue('结构图连了边', (fc.match(/-->/g) || []).length >= 6, String((fc.match(/-->/g) || []).length));

  const tm = toMermaid(r.trace);
  okTrue('执行路径是 mermaid flowchart', tm.startsWith('flowchart TD'), tm.slice(0, 40));
  ok('执行路径节点数 == 轨迹步数', (tm.match(/^  s\d+(?=[\[{])/gm) || []).length, r.steps);

  /* 结构图对每条 procedure 都能画出来，不能有画崩的 */
  const procs = Object.entries(E).filter(([, v]) => v && v.def && v.def.kind === 'procedure');
  const bad = [];
  for (const [k, v] of procs) {
    try {
      const s = toFlowchart(v);
      if (!s.startsWith('flowchart TD') || s.length < 40) bad.push(k);
      if (/undefined|null/.test(s)) bad.push(k + '(有 undefined)');
    } catch (e) {
      bad.push(k + ':' + e.message);
    }
  }
  okTrue(`全部 ${procs.length} 条 procedure 都能画结构图`, bad.length === 0, bad.join('；'));
}

console.log(`\n${fail === 0 ? '全绿' : '有红'}：${pass} 通过 / ${fail} 失败\n`);
process.exit(fail === 0 ? 0 : 1);
