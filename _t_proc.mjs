/* _t_proc.mjs —— 过程通道（def.kind='procedure'）的验收测试
 *
 * 这是义原层第一次能「做」事。判据不是「算对了没有」——算对了可能是偷偷调 JS；
 * 判据是「过程真在义原数据里跑」：轨迹步数必须对得上义原里写了几步，
 * 而且每一步都得印得出来。
 *
 * 验八件事：
 *   1 两条教科书 gcd 的答案
 *   2 轨迹步数对得上义原里的步骤数（防作弊）
 *   3 轨迹内容本身（能印成人看得懂的执行过程）
 *   4 累加求和的循环（不是闭式查表）
 *   5 判互质的 if 分支
 *   6 取模的负数惯例（-12 mod 18 = 6，不是 -12）
 *   7 四种错误都得抛：死循环 / 缺参数 / 没 return / 未知算子 / 变量没绑定 / 条件没比较
 *   8 全库 procedure 法则的静态检查
 */

import fs from 'node:fs';
import { rStr, rToNum } from './school_trig.js';
import { calcLaw, setProcLaws } from './sememe_calc.js';
import './lib/all_ops.mjs';
import { setSememes } from './solve.js';
import { formatTrace } from './lib/proc/interp.mjs';

const raw = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8'));
const E = raw.entries;
setSememes(E);
setProcLaws(E);   // call 算子要按 key 查另一条过程

let pass = 0, fail = 0;
const ok = (label, got, want) => {
  if (String(got) === String(want)) { pass++; console.log(`  ✓ ${label} = ${got}`); }
  else { fail++; console.log(`  ✗ ${label}  期望 ${want}，实际 ${got}`); }
};
const okTrue = (label, cond, detail = '') => {
  if (cond) { pass++; console.log(`  ✓ ${label}`); }
  else { fail++; console.log(`  ✗ ${label}  ${detail}`); }
};
/** 断言抛错，且错误信息里含某个关键词 —— 只抛不管内容等于没测。 */
const throws = (label, fn, mustSay) => {
  try {
    fn();
    fail++; console.log(`  ✗ ${label}  该抛错但没抛`);
  } catch (e) {
    const m = String(e && e.message || e);
    if (mustSay && !m.includes(mustSay)) {
      fail++; console.log(`  ✗ ${label}  抛了但没说「${mustSay}」：${m}`);
    } else {
      pass++; console.log(`  ✓ ${label}  抛了：${m.split('\n')[0].slice(0, 78)}`);
    }
  }
};

const num = (v) => rToNum(v);
const law = (k) => {
  const l = E[k];
  if (!l) throw new Error(`库里没有 ${k}`);
  return l;
};

console.log('\n=== 1 · 辗转相除：两条教科书答案 ===');

{
  const r = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12, b: 18 });
  ok('gcd(12, 18)', num(r.value), 6);
  okTrue('返回的是精确值不是 float', r.value && Array.isArray(r.value.terms), String(r.value));

  const r2 = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 1071, b: 462 });
  ok('gcd(1071, 462)', num(r2.value), 21);

  const r3 = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 17, b: 5 });
  ok('gcd(17, 5)（互质）', num(r3.value), 1);

  const r4 = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 100, b: 100 });
  ok('gcd(100, 100)', num(r4.value), 100);
}

console.log('\n=== 2 · 轨迹步数对得上义原里写的步数（防作弊）===');

{
  /* gcd(12,18) 的义原步骤：
   *   init x、init y              2
   *   3 轮 × (while 判 + 3 个 set) 12
   *   while 退出                   1
   *   return                       1
   *   合计                         16
   * 如果哪个环节偷偷用了 JS 循环，步数会少 —— 这就是这个断言的意义。 */
  const r = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12, b: 18 });
  ok('gcd(12,18) 轨迹步数', r.steps, 16);
  okTrue('轨迹步数 ≥ 15（判据线）', r.steps >= 15, `实际 ${r.steps}`);
  ok('轨迹条数 == steps', r.trace.length, r.steps);
  ok('轮数 3 轮（while 进入 3 次）',
    r.trace.filter((t) => t.op === 'while' && t.note.includes('进入')).length, 3);
  ok('set 次数 3 轮 × 3 步', r.trace.filter((t) => t.op === 'set').length, 9);
  ok('最后一步是 return', r.trace[r.trace.length - 1].op, 'return');
  ok('return 记下了值', r.trace[r.trace.length - 1].note.includes('6'), true);

  /* 1071 和 462 也只跑 3 轮 —— 欧几里得的轮数不是按数值大小线性涨的。 */
  const r2 = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 1071, b: 462 });
  ok('gcd(1071,462) 轨迹步数', r2.steps, 16);
}

console.log('\n=== 3 · 轨迹能印成人看得懂的执行过程 ===');

{
  const r = calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12, b: 18 });
  const txt = formatTrace(r.trace);
  console.log(txt.split('\n').map((l) => '    ' + l).join('\n'));

  okTrue('轨迹里有 12 mod 18', txt.includes('12 mod 18') || txt.includes('r = 12'), '');
  okTrue('轨迹里印出了 while 退出', txt.includes('退出'), '');
  okTrue('轨迹里印出了 x 的最终值 6', txt.includes('x = 6'), '');
  okTrue('轨迹有缩进（body 比 while 深一层）',
    r.trace.some((t) => t.depth === 0) && r.trace.some((t) => t.depth === 1), '');
}

console.log('\n=== 4 · 累加求和：真循环，不是闭式查表 ===');

{
  const r = calcLaw(law('proc_sum|累加求和'), { n: 10 });
  ok('sum(10)', num(r.value), 55);
  /* init 2 + 10 轮 ×(while 判 + 2 个 set)=30 + 退出 1 + return 1 = 34 */
  ok('sum(10) 轨迹步数', r.steps, 34);
  okTrue('步数跟 n 成正比（说明真在循环）', r.steps > 30, String(r.steps));

  ok('sum(1)', num(calcLaw(law('proc_sum|累加求和'), { n: 1 }).value), 1);
  ok('sum(100)', num(calcLaw(law('proc_sum|累加求和'), { n: 100 }).value), 5050);
  /* 跟 def.kind='sum' 的闭式对照 —— 两条路要给出同一个答案 */
  ok('sum(100) 与高斯公式一致', num(calcLaw(law('proc_sum|累加求和'), { n: 100 }).value),
    (100 * 101) / 2);
}

console.log('\n=== 5 · 判互质：if 分支 ===');

{
  ok('coprime(9, 28)', num(calcLaw(law('proc_coprime|判断两数互质'), { a: 9, b: 28 }).value), 1);
  ok('coprime(12, 18)', num(calcLaw(law('proc_coprime|判断两数互质'), { a: 12, b: 18 }).value), 0);
  ok('coprime(7, 7)', num(calcLaw(law('proc_coprime|判断两数互质'), { a: 7, b: 7 }).value), 0);
  ok('coprime(1, 1)', num(calcLaw(law('proc_coprime|判断两数互质'), { a: 1, b: 1 }).value), 1);

  const r = calcLaw(law('proc_coprime|判断两数互质'), { a: 9, b: 28 });
  okTrue('轨迹里印出了 if 走的是哪一支',
    r.trace.some((t) => t.op === 'if' && t.note.includes('then')), '');
}

console.log('\n=== 6 · 取模的负数惯例 ===');

{
  /* 数学惯例：-12 mod 18 = 6（结果取非负），不是 JS 的 -12 % 18 = -12。
   * 这条要是错了，辗转相除遇到负数就会出负余数、然后死循环。 */
  const mk = (a, b) => ({
    zh: '临时：取模', def: {
      kind: 'procedure', params: ['a', 'b'],
      init: { r: '?a mod ?b' },
      steps: [{ op: 'return', expr: 'r' }],
    },
  });
  ok('(-12) mod 18', num(calcLaw(mk(-12, 18), { a: -12, b: 18 }).value), 6);
  ok('12 mod 18', num(calcLaw(mk(12, 18), { a: 12, b: 18 }).value), 12);
  ok('18 mod 12', num(calcLaw(mk(18, 12), { a: 18, b: 12 }).value), 6);
  ok('0 mod 5', num(calcLaw(mk(0, 5), { a: 0, b: 5 }).value), 0);
}

console.log('\n=== 7 · 四种错误都得抛，而且要说清卡在哪 ===');

{
  /* ① 死循环 —— 最容易犯的错是把 x 写成常量，条件永远成立 */
  const dead = {
    zh: '临时：死循环', def: {
      kind: 'procedure', params: ['n'],
      init: { x: '1' },
      steps: [
        { op: 'while', cond: 'x != 0', body: [{ op: 'set', var: 'x', expr: 'x' }] },
        { op: 'return', expr: 'x' },
      ],
    },
  };
  throws('死循环保护', () => calcLaw(dead, { n: 1 }), '死循环');

  /* 死循环报错要带上「当前变量」和「最后执行到哪」—— 不然用户没法定位 */
  try {
    calcLaw(dead, { n: 1 });
  } catch (e) {
    const m = e.message;
    okTrue('死循环报错说清了最后执行到哪', m.includes('最后执行到'), m);
    okTrue('死循环报错带上了当前变量', m.includes('当前变量') && m.includes('x=1'), m);
    okTrue('死循环报错提示查循环条件', m.includes('循环条件'), m);
  }

  /* ② 缺参数 —— 不能静默当 0 或 undefined */
  throws('缺参数', () => calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12 }), '缺参数');
  throws('缺参数说清缺哪个', () => calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12 }), 'b');
  throws('参数给 null 也算缺', () => calcLaw(law('proc_gcd|辗转相除求最大公约数'), { a: 12, b: null }), '缺参数');

  /* ③ 没 return —— 过程得给结果 */
  const noRet = {
    zh: '临时：不返回', def: {
      kind: 'procedure', params: ['n'],
      init: { x: '?n' },
      steps: [{ op: 'set', var: 'x', expr: 'x + 1' }],
    },
  };
  throws('没 return', () => calcLaw(noRet, { n: 1 }), '没有 return');

  /* ④ 还没有的算子 —— 明确报出来，不静默跳过。
   *   原来这里用 for 当反例，P2 把 for 做出来了，换成 try（异常是 P2 明确不做的）。 */
  const noOp = {
    zh: '临时：没有的算子', def: {
      kind: 'procedure', params: ['n'],
      init: { x: '0' },
      steps: [{ op: 'try', body: [] }],
    },
  };
  throws('未知算子 try', () => calcLaw(noOp, { n: 3 }), '还不支持的算子');
  throws('未知算子报出算子名', () => calcLaw(noOp, { n: 3 }), 'try');

  /* ⑤ 变量没绑定 —— 不能静默当 0 */
  const undef = {
    zh: '临时：用了没定义的变量', def: {
      kind: 'procedure', params: ['n'],
      init: { x: 'z + 1' },
      steps: [{ op: 'return', expr: 'x' }],
    },
  };
  throws('变量未定义', () => calcLaw(undef, { n: 1 }), 'z');
  throws('变量未定义说清是没绑定', () => calcLaw(undef, { n: 1 }), '没有绑定');

  /* ⑥ 条件不写比较运算：当数值求真，非零为真（跟 C 一致）。
   *   原来要求必须写比较，但 has(d,c) 这类返回 1/0 的函数调用直接当条件
   *   更自然，就放开了。and / or 仍然拦。 */
  const noCmp = {
    zh: '临时：条件没比较', def: {
      kind: 'procedure', params: ['n'],
      init: { x: '1' },
      steps: [
        { op: 'while', cond: 'x', body: [{ op: 'set', var: 'x', expr: 'x - 1' }] },
        { op: 'return', expr: 'x' },
      ],
    },
  };
  ok('while x 当数值求真（x=1 进 1 轮，归零退出）', num(calcLaw(noCmp, { n: 1 }).value), 0);

  const andCmp = {
    zh: '临时：条件用 and', def: {
      kind: 'procedure', params: ['n'],
      steps: [
        { op: 'if', cond: 'n > 0 and n < 10', then: [{ op: 'return', expr: '1' }] },
        { op: 'return', expr: '0' },
      ],
    },
  };
  throws('条件里用 and 被拦', () => calcLaw(andCmp, { n: 1 }), 'and / or / not');

  /* ⑦ mod 除数为 0 */
  const modZero = {
    zh: '临时：mod 除零', def: {
      kind: 'procedure', params: ['n'],
      init: { x: '5 mod 0' },
      steps: [{ op: 'return', expr: 'x' }],
    },
  };
  throws('mod 除数为 0', () => calcLaw(modZero, { n: 1 }), '除数');

  /* ⑧ steps 不是数组 —— 义原写坏了 */
  const badSteps = { zh: '临时：steps 不是数组', def: { kind: 'procedure', params: ['n'], steps: 'abc' } };
  throws('steps 写坏', () => calcLaw(badSteps, { n: 1 }), '不是一个步骤数组');
}

console.log('\n=== 8 · 全库 procedure 法则的静态检查 ===');

{
  const procs = Object.entries(E).filter(([, v]) => v && v.def && v.def.kind === 'procedure');
  okTrue('库里 procedure 法则数量 ≥ 9', procs.length >= 9, String(procs.length));

  const OPS = new Set(['set', 'concat', 'push', 'if', 'while', 'for', 'foreach', 'break', 'continue', 'call', 'return']);
  const bad = [];
  const walk = (list, key, where) => {
    if (!Array.isArray(list)) { bad.push(`${key} ${where} 不是数组`); return; }
    for (const st of list) {
      if (!OPS.has(st.op)) bad.push(`${key} ${where} 有未知算子 ${st.op}`);
      if (st.op === 'set' && !st.var) bad.push(`${key} ${where} set 没写 var`);
      if (st.op === 'set' && st.expr === undefined) bad.push(`${key} ${where} set 没写 expr`);
      if (st.op === 'if') {
        if (!st.cond) bad.push(`${key} ${where} if 没写 cond`);
        walk(st.then || [], key, where + '.then');
        walk(st.else || [], key, where + '.else');
      }
      if (st.op === 'while') {
        if (!st.cond) bad.push(`${key} ${where} while 没写 cond`);
        walk(st.body || [], key, where + '.body');
      }
      if (st.op === 'return' && st.expr === undefined) bad.push(`${key} ${where} return 没写 expr`);
      if (st.op === 'for') {
        if (!st.var) bad.push(`${key} ${where} for 没写 var`);
        if (st.from === undefined || st.to === undefined) bad.push(`${key} ${where} for 缺 from / to`);
        walk(st.body || [], key, where + '.body');
      }
      if (st.op === 'foreach') {
        if (!st.var) bad.push(`${key} ${where} foreach 没写 var`);
        if (!st.in) bad.push(`${key} ${where} foreach 没写 in`);
        walk(st.body || [], key, where + '.body');
      }
      if (st.op === 'call') {
        if (!st.var) bad.push(`${key} ${where} call 没写 var`);
        if (!st.proc) bad.push(`${key} ${where} call 没写 proc`);
      }
    }
  };
  for (const [k, v] of procs) {
    if (!v.def.params || !v.def.params.length) bad.push(`${k} 没写 params`);
    walk(v.def.steps, k, 'steps');
    const hasRet = JSON.stringify(v.def.steps || []).includes('"return"');
    if (!hasRet) bad.push(`${k} 没有 return`);
  }
  okTrue('全部 procedure 结构合法', bad.length === 0, bad.join('；'));

  /* 每条 procedure 都要挂在概念网上，不能是孤岛 */
  const orphan = procs.filter(([, v]) => !v.up || !v.up.length).map(([k]) => k);
  okTrue('procedure 法则都有 up', orphan.length === 0, orphan.join('、'));
  const badUp = procs.filter(([, v]) => (v.up || []).some((u) => !E[u])).map(([k]) => k);
  okTrue('procedure 的 up 都指向真实义原', badUp.length === 0, badUp.join('、'));

  /* 有 text 才好被检索 —— text 是给人和检索看的「一句话说清怎么算」 */
  const noText = procs.filter(([, v]) => !v.text).map(([k]) => k);
  okTrue('procedure 法则都有 text', noText.length === 0, noText.join('、'));

  /* 反过来的检查：procedure 不许写 form。
   *   form 在数学法则里是「可被 calculus / solve 消费的代数形式」，
   *   _t_math_usable 靠 `form + for_calc` 统计数学法则可执行率。
   *   把自然语言描述塞进 form，会让那套统计把「没有代数形式」的条目算进分母 —— 尺子被搞脏。 */
  const hasForm = procs.filter(([, v]) => v.form).map(([k]) => k);
  okTrue('procedure 法则不写 form（form 是数学法则的代数形式专有字段）',
    hasForm.length === 0, hasForm.join('、'));

  /* premises / concludes 是证明层的字段（predicate(?args) 形式，prove.js 读）。
   *   过程通道不参与证明，写一个格式不对的 premises 只会误导后来人 —— 前提写进 scope。 */
  const hasProofField = procs.filter(([, v]) => v.premises || v.concludes).map(([k]) => k);
  okTrue('procedure 法则不写 premises / concludes（那是证明层的字段）',
    hasProofField.length === 0, hasProofField.join('、'));

  /* 义原条数跟 count 字段一致 */
  ok('义原条数 == count 字段', Object.keys(E).length, raw.count);
}

console.log(`\n${fail === 0 ? '全绿' : '有红'}：${pass} 通过 / ${fail} 失败\n`);
process.exit(fail === 0 ? 0 : 1);
