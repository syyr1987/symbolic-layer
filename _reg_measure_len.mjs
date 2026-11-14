/**
 * 长度用根式写，不用平方写。
 *
 * 为什么单开这一组：sq 这个谓词存的是「距离的平方」—— 边长 √2 要写成
 * sq(A, B, 2)。这等于把「避开根式」当成了存储格式。方向错了：卷面上
 * 写的是 √2，事实里就该写 √2；平方只是勾股定理内部的事（a²+b²=c² 只在
 * 平方层面是加法），不该外泄到事实层。
 *
 * 所以加 len(P, Q, v)，v 是长度本身，可以是根式。度量层负责把它平方回
 * 有理数再算 —— 事实层保持原样，计算层保持精确，两边各说各的话。
 *
 * 这一组验三件事：
 *   1. 根式串能解析回 R 对象（rStr 的反函数，往返一致）
 *   2. len 和 sq 说的是同一件事，索引结果相同
 *   3. len 的值平方后不是有理数时报错，不静默降级
 */

import {
  rat, ratStr, parseRat, sqrtRat, squareR, measureIndex, sqOf,
  sideLenExact, lenR, cosR, sinR, rToStr, ratToNum, setSememes,
} from './measure.js';
import { R, rStr, parseR, rAdd, rSub, rMul, rDiv } from './school_trig.js';
import fs from 'node:fs';

// 三角比现在从义原库的 calc 读公式（余弦定理、平方和恒等式），
//   不注入就是空表 —— 这一行是必须的，不是仪式。
setSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries);

let pass = 0, fail = 0;
function chk(name, got, want) {
  const g = got === null || got === undefined ? String(got) : String(got);
  const w = String(want);
  if (g === w) { pass++; console.log(`✓ ${name}`); }
  else { fail++; console.log(`✗ ${name}\n    得到「${g}」\n    期望「${w}」`); }
}
function chkTrue(name, cond, note = '') {
  if (cond) { pass++; console.log(`✓ ${name}${note ? '　' + note : ''}`); }
  else { fail++; console.log(`✗ ${name}${note ? '　' + note : ''}`); }
}
function chkThrows(name, fn, hint = '') {
  let threw = false, msg = '';
  try { fn(); } catch (e) { threw = true; msg = e.message; }
  if (threw) { pass++; console.log(`✓ ${name}${hint ? '　' + hint : ''}`); }
  else { fail++; console.log(`✗ ${name} —— 该报错却没报`); }
}

console.log('═════ parseR：根式串 → R 对象，往返一致 ═════');
{
  // rStr 自己写得出什么，parseR 就得读得回什么。这批是 rStr 的几种形状。
  const shapes = [
    ['3',        R([{ coef: 3, k: 1 }])],
    ['1/2',      R([{ coef: 1, k: 1 }], 2)],
    ['sqrt(2)',  R([{ coef: 1, k: 2 }])],
    ['sqrt(3)/2',R([{ coef: 1, k: 3 }], 2)],
    ['2sqrt(2)/3', R([{ coef: 2, k: 2 }], 3)],
    ['-sqrt(2)', R([{ coef: -1, k: 2 }])],
    ['(1+sqrt(3))', R([{ coef: 1, k: 1 }, { coef: 1, k: 3 }])],
    ['(1-sqrt(3))/2', R([{ coef: 1, k: 1 }, { coef: -1, k: 3 }], 2)],
  ];
  for (const [s, want] of shapes) {
    chk(`parseR("${s}")`, rStr(parseR(s)), s);
  }
  const w2 = R([{ coef: 2, k: 2 }], 3);
  chk('往返：解析再打印还是原串', rStr(parseR(rStr(w2))), '2sqrt(2)/3');
  chkTrue('parseR 认不出的返回 null，不猜', parseR('abc') === null && parseR('sqrt(2)+') === null);
}

console.log('\n═════ 随机组合往返：加减乘除都不掉精度 ═════');
{
  const pool = [
    R([{ coef: 1, k: 1 }]), R([{ coef: 2, k: 1 }]), R([{ coef: 3, k: 1 }]),
    R([{ coef: 1, k: 1 }], 2), R([{ coef: 1, k: 2 }]), R([{ coef: 1, k: 3 }]),
    R([{ coef: 1, k: 2 }], 2), R([{ coef: 1, k: 3 }], 2), R([{ coef: 1, k: 6 }], 4),
    R([{ coef: 2, k: 2 }], 3), R([{ coef: -1, k: 2 }]),
  ];
  let ok = 0, tot = 0, bad = [];
  for (const A of pool) for (const B of pool) {
    for (const C of [rAdd(A, B), rSub(A, B), rMul(A, B), rDiv(A, B)]) {
      if (!C) continue;
      tot++;
      const s = rStr(C);
      const back = parseR(s);
      if (back && rStr(back) === s) ok++;
      else bad.push(`${s} → ${back ? rStr(back) : 'null'}`);
    }
  }
  chkTrue(`加减乘除 ${tot} 组，往返 ${ok} 组`, ok === tot, bad.length ? `失败：${bad.slice(0, 3).join(' / ')}` : '');
}

console.log('\n═════ squareR：根式平方回有理数 ═════');
{
  chk('(√2)² = 2', ratStr(squareR(R([{ coef: 1, k: 2 }]))), '2');
  chk('(√3/2)² = 3/4', ratStr(squareR(R([{ coef: 1, k: 3 }], 2))), '3/4');
  chk('(2√2/3)² = 8/9', ratStr(squareR(R([{ coef: 2, k: 2 }], 3))), '8/9');
  chk('(1/2)² = 1/4', ratStr(squareR(R([{ coef: 1, k: 1 }], 2))), '1/4');
  chk('3² = 9', ratStr(squareR(R([{ coef: 3, k: 1 }]))), '9');
  // 1+√2 平方是 3+2√2，不是有理数 —— 内部算不了，必须老实返回 null
  chkTrue('(1+√2) 平方不是有理数 → null', squareR(R([{ coef: 1, k: 1 }, { coef: 1, k: 2 }])) === null);
}

console.log('\n═════ len 和 sq 说的是同一件事 ═════');
{
  const a = measureIndex({ facts: ['sq(A, B, 2)'], origin: new Map() });
  const b = measureIndex({ facts: ['len(A, B, sqrt(2))'], origin: new Map() });
  chk('sq 写法：AB 距离平方是 2', ratStr(sqOf(a, 'A', 'B')), '2');
  chk('len 写法：AB 距离平方也是 2', ratStr(sqOf(b, 'A', 'B')), '2');
  chk('两种写法边长都是 √2', rToStr(lenR(b, 'A', 'B')), 'sqrt(2)');
}

console.log('\n═════ 真题：棱长 √2 的正方形，对角线 2 ═════');
{
  // (√2)² + (√2)² = 2 + 2 = 4，所以对角线 = 2
  const cl = {
    facts: [
      'len(A, B, sqrt(2))', 'len(B, C, sqrt(2))',
      'len(A, D, sqrt(2))', 'len(D, C, sqrt(2))',
      'len(A, C, 2)', 'len(B, D, 2)',
    ],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('边长 AB = √2', sideLenExact(idx, 'A', 'B'), 'sqrt(2)');
  chk('对角线 AC = 2', sideLenExact(idx, 'A', 'C'), '2');
  // ∠BAD 的两边是 AB 和 AD，对边 BD —— 三个都在正方形边上，不碰对角线。
  chk('∠BAD 是直角，cos = 0', rToStr(cosR(idx, 'B', 'A', 'D')), '0');
  chk('∠BAD 的 sin = 1', rToStr(sinR(idx, 'B', 'A', 'D')), '1');
  // 对角线与边的夹角是 45°，cos = √2/2 —— 顺手验一下非直角的情形。
  chk('∠BAC = 45°，cos = √2/2', rToStr(cosR(idx, 'B', 'A', 'C')), 'sqrt(2)/2');
  chk('对角线长度平方 = 4', ratStr(sqOf(idx, 'A', 'C')), '4');
}

console.log('\n═════ 真题：直角边 √3 和 1，斜边 2 ═════');
{
  // (√3)² + 1² = 3 + 1 = 4 = 2²
  const cl = {
    facts: ['len(A, B, sqrt(3))', 'len(A, C, 1)', 'len(B, C, 2)'],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('直角边 AB = √3', sideLenExact(idx, 'A', 'B'), 'sqrt(3)');
  chk('直角边 AC = 1', sideLenExact(idx, 'A', 'C'), '1');
  chk('斜边 BC = 2', sideLenExact(idx, 'B', 'C'), '2');
  chk('∠A 是直角，cos = 0', rToStr(cosR(idx, 'B', 'A', 'C')), '0');
}

console.log('\n═════ 真题：等边三角形边长 √3，cos 60° = 1/2 ═════');
{
  const cl = {
    facts: ['len(A, B, sqrt(3))', 'len(B, C, sqrt(3))', 'len(A, C, sqrt(3))'],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('∠A 的 cos = 1/2', rToStr(cosR(idx, 'B', 'A', 'C')), '1/2');
  chk('∠A 的 sin = √3/2', rToStr(sinR(idx, 'B', 'A', 'C')), 'sqrt(3)/2');
}

console.log('\n═════ 混写：sq 和 len 同时出现，值一致时能共存 ═════');
{
  const cl = {
    facts: ['sq(A, B, 2)', 'len(A, B, sqrt(2))', 'sq(B, C, 1)'],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('AB 平方是 2（两种写法一致，不报错）', ratStr(sqOf(idx, 'A', 'B')), '2');
  chk('BC 平方是 1', ratStr(sqOf(idx, 'B', 'C')), '1');
}

console.log('\n═════ 冲突：同一个点对两个不同的值，必须报错 ═════');
{
  chkThrows('sq(A,B,2) 和 len(A,B,sqrt(3)) 打架', () => {
    measureIndex({ facts: ['sq(A, B, 2)', 'len(A, B, sqrt(3))'], origin: new Map() });
  }, '平方是 2 vs 平方是 3');
}

console.log('\n═════ 不支持：len 的值平方后不是有理数 ═════');
{
  // 1+√2 这种长度，平方是 3+2√2，内部算不了。报错，不静默降级。
  chkThrows('len(A, B, (1+sqrt(2))) 平方不是有理数', () => {
    measureIndex({ facts: ['len(A, B, (1+sqrt(2)))'], origin: new Map() });
  });
  chkThrows('len 的值完全解析不了', () => {
    measureIndex({ facts: ['len(A, B, 未知)'], origin: new Map() });
  });
}

console.log('\n═════ 端到端：分数和根式一起走 ═════');
{
  // 棱长 1/2 的正方形，对角线 √2/2。sq 写法是 1/4 和 1/2；
  // len 写法直接是 1/2 和 sqrt(2)/2。两条路必须给出同一个答案。
  const viaSq = measureIndex({
    facts: ['sq(A, B, 1/4)', 'sq(B, C, 1/4)', 'sq(A, C, 1/2)'],
    origin: new Map(),
  });
  const viaLen = measureIndex({
    facts: ['len(A, B, 1/2)', 'len(B, C, 1/2)', 'len(A, C, sqrt(2)/2)'],
    origin: new Map(),
  });
  chk('sq 写法：边长 1/2', sideLenExact(viaSq, 'A', 'B'), '1/2');
  chk('len 写法：边长 1/2', sideLenExact(viaLen, 'A', 'B'), '1/2');
  chk('sq 写法：对角线 √2/2', sideLenExact(viaSq, 'A', 'C'), 'sqrt(2)/2');
  chk('len 写法：对角线 √2/2', sideLenExact(viaLen, 'A', 'C'), 'sqrt(2)/2');
  chk('两边 cos 一致', rToStr(cosR(viaSq, 'B', 'A', 'C')), rToStr(cosR(viaLen, 'B', 'A', 'C')));
}

console.log('\n═════ 负分母的坑：rDiv 会产出 -4/-6 这种 ═════');
{
  // rStr 原来从 den 起算 gcd，den 是负数时 g 也是负数，g > 1 判不成立，
  //   于是 -4/-6 印成 -4/6 不约分。数值等价，但字符串不等 —— 闭包是字符串
  //   集合、unify 是精确匹配，对不上就是推不出。
  const A = R([{ coef: 2, k: 2 }], 3), B = R([{ coef: -1, k: 2 }]);
  const C = rDiv(A, B);
  chk('负分母的结果会约分', rStr(C), '-2/3');
  chkTrue('并且能往返', rStr(parseR(rStr(C))) === rStr(C));
}

console.log(`\n${'═'.repeat(50)}\n${pass}/${pass + fail} 通过${fail ? `，${fail} 条失败` : ''}`);
process.exit(fail ? 1 : 0);
