/* _t_p4.mjs —— P4「自举第一步」的验收测试
 *
 * PLAN 原本给 P4 三条判据：
 *   ① sum(k^7, k=1..n) 出结果，和 JS 算的一致
 *   ② 改写的那条 _build 脚本，输出和原版 diff 为空
 *   ③ 至少一条 _build_*.mjs 从根目录消失
 *
 * 实际达成的是 ① 和 ②（②落在 _build_periodic_full.mjs 上）。
 *   ③ 做不到，原因写在 PLAN 的 P4 节里 —— 不是没试，是算子集刻意做小，
 *   而 _build 脚本干的是「字符串解析 + JSON 序列化 + 嵌套对象构造」，
 *   正好全在算子集外。把判据改成「一段真活被过程取代」才是诚实的。
 *
 * 这个文件测三件事：
 *   一、幂和回落（calcSum 的兜底路径）
 *   二、周期长度/周期号（_build_periodic_full.mjs 的核心计算）
 *   三、回落该拒绝的时候真的拒绝（不偷偷给近似值）
 */

import fs from 'node:fs';
import { rToNum, rStr } from './school_trig.js';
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
const SUM = 'sum_power|幂和公式';
const sumOf = (b) => calcLaw(E[SUM], b);

/* ══════════ 一、幂和回落 ══════════ */
console.log('\n一、幂和回落（闭式查不到时走过程通道）');

/* 闭式还在的时候必须先走闭式 —— 回落是兜底，不是替代。
 *   判据：d = 0..3 返回的是**表达式串**，不是算好的数。 */
{
  const tpl = [0, 1, 2, 3].map((d) => sumOf({ d, m: 10 }));
  okTrue('d=0..3 仍走闭式（返回表达式，不是数值）',
    tpl.every((s) => /[?a-z()*+]/.test(s) && !/^\d+$/.test(s)),
    tpl.join(' | '));
}

/* d = 4..7 库里没有闭式 —— 回落。和 BigInt 循环逐项对。 */
{
  const want = (n, d) => { let t = 0n; for (let k = 1n; k <= BigInt(n); k++) t += k ** BigInt(d); return String(t); };
  let bad = [];
  for (const d of [4, 5, 6, 7]) {
    for (const n of [1, 2, 5, 10, 50, 100]) {
      const got = sumOf({ d, m: n });
      if (got !== want(n, d)) bad.push(`d=${d},n=${n}: ${got} ≠ ${want(n, d)}`);
    }
  }
  okTrue('d=4..7 × n=1..100 共 24 组和 BigInt 循环一致', bad.length === 0, bad.slice(0, 3).join('；'));
}

/* PLAN 判据里点名的那道：sum(k^7, k=1..n)。 */
{
  ok('sum(k^7, k=1..10)', sumOf({ d: 7, m: 10 }), '18080425');
  ok('sum(k^7, k=1..100)', sumOf({ d: 7, m: 100 }), '1300583304167500');
}

/* n = 1000 时 sum(k^7) ≈ 1.25e23，早过了 2^53 —— 必须靠 BigInt 才不错。
 *   这条是计算层精度的回归（P3 修的那条同源）。 */
{
  const want = (() => { let t = 0n; for (let k = 1n; k <= 1000n; k++) t += k ** 7n; return String(t); })();
  const got = sumOf({ d: 7, m: 1000 });
  ok('sum(k^7, k=1..1000) 超 2^53 仍精确', got, want);
  okTrue('…且确实是 24 位大整数（不是被截断的）', got.length === 24, `${got.length} 位`);
}

/* 多项式回落：每项各自累加，再按系数加权。 */
{
  const want = (() => {
    let t = 0n;
    for (let k = 1n; k <= 20n; k++) t += 2n * k ** 2n + 3n * k ** 7n;
    return String(t);
  })();
  ok('多项式 2k^2 + 3k^7, k=1..20', sumOf({ m: 20, terms: [{ d: 2, c: 2 }, { d: 7, c: 3 }] }), want);
}

/* 闭式部分和回落部分混在一个多项式里：k^2 有闭式，k^7 没有 —— 整条走回落。
 *   为什么不半闭式半回落：闭式给的是表达式串，回落给的是数值，
 *   拼起来会得到 "100*101*201/6 + 1300583304167500" 这种半截式子，
 *   对调用方没用。整条走回落，输出至少是一个干净的数。 */
{
  const got = sumOf({ m: 100, terms: [{ d: 2, c: 1 }, { d: 7, c: 1 }] });
  okTrue('闭式+回落混在一起时整条走回落（给干净数值）', /^\d+$/.test(got), got);
}

/* ══════════ 二、回落该拒绝的时候真的拒绝 ══════════ */
console.log('\n二、回落拒绝的边界（不偷偷给近似值）');

const rejects = (label, bind, kw) => {
  try { sumOf(bind); fail++; console.log(`  ✗ ${label}  没报错`); }
  catch (e) {
    const good = !kw || e.message.includes(kw);
    if (good) { pass++; console.log(`  ✓ ${label}（报错：${e.message.slice(0, 46)}…）`); }
    else { fail++; console.log(`  ✗ ${label}  报错内容不对：${e.message}`); }
  }
};

/* 上界是符号时循环定不了长 —— 回落必须放弃，不能猜一个 n。 */
rejects('上界是符号 n-1，回落拒绝', { d: 7, m: 'n-1' }, '回落不了');
rejects('上界是分数 10.5，回落拒绝', { d: 7, m: '10.5' }, '回落不了');
rejects('上界是负数 -3，回落拒绝', { d: 7, m: '-3' }, '回落不了');
/* 次数是分数/负数时，幂和公式本身不成立。 */
rejects('次数是 -1，回落拒绝', { d: -1, m: 10 }, '回落不了');
rejects('次数是 2.5，回落拒绝', { d: 2.5, m: 10 }, '回落不了');
/* 系数是分数时，加权要用有理数 —— 那是另一层，这里宁可拒绝。 */
rejects('系数是 1/3，多项式回落拒绝', { m: 10, terms: [{ d: 7, c: 1 / 3 }] }, '回落不了');

/* ══════════ 三、周期长度 / 周期号 ══════════ */
console.log('\n三、周期长度与周期号（_build_periodic_full.mjs 的核心计算）');

const PE = 'proc_period_end|第n周期末尾原子序数';
const PO = 'proc_period_of|原子序数转周期';
const num = (v) => rToNum(v);

/* 各周期元素数 2/8/8/18/18/32/32 —— 公式 2·(⌊n/2⌋+1)² 推出来的。
 *   对照是硬编码表，不是从公式再推一遍（那样等于自证）。 */
{
  const HARD = [2, 8, 8, 18, 18, 32, 32];
  const END = []; let acc = 0;
  for (const n of HARD) { acc += n; END.push(acc); }
  const got = [1, 2, 3, 4, 5, 6, 7].map((n) => num(calcLaw(E[PE], { n }).value));
  ok('7 个周期末尾 = 2/10/18/36/54/86/118', got.join('/'), END.join('/'));
  ok('第 7 周期末尾正好 118', got[6], 118);
}

/* 周期长度本身（后一末尾减前一末尾）。 */
{
  const LEN = [2, 8, 8, 18, 18, 32, 32];
  const got = [];
  let prev = 0;
  for (let n = 1; n <= 7; n++) { const e = num(calcLaw(E[PE], { n }).value); got.push(e - prev); prev = e; }
  ok('周期长度 2/8/8/18/18/32/32', got.join('/'), LEN.join('/'));
}

/* 118 个 Z 全扫。 */
{
  const END = [2, 10, 18, 36, 54, 86, 118];
  const want = (Z) => { for (let i = 0; i < END.length; i++) if (Z <= END[i]) return i + 1; return 0; };
  let bad = [];
  for (let Z = 1; Z <= 118; Z++) {
    const got = num(calcLaw(E[PO], { Z }).value);
    if (got !== want(Z)) bad.push(`Z=${Z}: ${got} ≠ ${want(Z)}`);
  }
  okTrue('118 个 Z 的周期号全对', bad.length === 0, bad.slice(0, 3).join('；'));
  ok('Z=119 越界返回 0（不抛错，0 当哨兵）', num(calcLaw(E[PO], { Z: 119 }).value), 0);
}

/* 惰性气体必须落在各周期末尾 —— 这是周期表最容易错的点。 */
{
  const NOBLE_Z = [2, 10, 18, 36, 54, 86, 118];
  const at = NOBLE_Z.map((Z) => num(calcLaw(E[PO], { Z }).value));
  ok('7 个惰性气体的周期号 = 1..7', at.join('/'), '1/2/3/4/5/6/7');
}

/* ══════════ 四、产物一致性 ══════════ */
console.log('\n四、periodic_z.json 的 periodEnd 与过程算的一致');

{
  const pz = JSON.parse(fs.readFileSync('./lib/chem/data/periodic_z.json', 'utf8'));
  const fromProc = [1, 2, 3, 4, 5, 6, 7].map((n) => num(calcLaw(E[PE], { n }).value));
  ok('文件里的 periodEnd', (pz.periodEnd || []).join('/'), fromProc.join('/'));
  ok('文件里有 118 个元素', Object.keys(pz.z || {}).length, 118);
}

/* ══════════ 五、静态检查 ══════════ */
console.log('\n五、静态检查');

{
  const OPS = new Set(['set', 'concat', 'push', 'if', 'while', 'for', 'foreach', 'break', 'continue', 'call', 'return']);
  const NEW = ['proc_power_sum|幂和累加', PE, PO];
  const bad = [];
  const walk = (steps, where) => {
    for (const st of steps || []) {
      if (!OPS.has(st.op)) bad.push(`${where}: ${st.op}`);
      for (const k of ['then', 'else', 'body']) if (st[k]) walk(st[k], where + '.' + k);
    }
  };
  for (const k of NEW) {
    okTrue(`${k} 存在`, !!E[k]);
    if (E[k]) {
      walk(E[k].def.steps, k);
      okTrue(`${k} 声明了 complexity`, !!E[k].def.complexity, E[k].def?.complexity);
    }
  }
  okTrue('三条新义原只用已实现的算子', bad.length === 0, bad.join('；'));
  ok('义原总数 == count', Object.keys(E).length, raw.count);
}

console.log(fail === 0 ? `\n全绿：${pass} 通过 / ${fail} 失败` : `\n有红：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
