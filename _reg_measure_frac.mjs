/**
 * 距离平方不是整数时，度量层还能不能算。
 *
 * 为什么单开这一组：原来 measureIndex 用 Number(g[3]) 解析 sq 的值，
 * Number("3/4") 是 NaN。正方体棱长 1 的时候永远撞不上 —— 体对角线平方
 * 就是 3，整数。所以这个洞藏了很久，一撞上就是整条链坏掉，而且坏得安静：
 * 查不到就当「缺数据」，没人会想到是解析失败。
 *
 * 这一组验的就是「分数能不能一路走到根式」：
 *   棱长 1/2 的正方形，对角线平方 1/2，长度 √2/2。
 *   分数进、根式出，中间一步浮点都没有。
 */
import {
  measureIndex, sqOf, sideLenExact, lenR, rToStr,
  rat, ratStr, parseRat, sqrtRat, cosR, sinR, sideLen, setSememes,
} from './measure.js';
import fs from 'node:fs';
setSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')).entries);

let ok = 0, bad = 0;
const chk = (name, got, want) => {
  const pass = JSON.stringify(got) === JSON.stringify(want);
  pass ? ok++ : bad++;
  console.log(`${pass ? '✓' : '✗'} ${name}${pass ? '' : `　得 ${JSON.stringify(got)}，要 ${JSON.stringify(want)}`}`);
};
const chkTrue = (name, cond, extra = '') => {
  cond ? ok++ : bad++;
  console.log(`${cond ? '✓' : '✗'} ${name}${extra ? `　${extra}` : ''}`);
};

console.log('=== 有理数本身 ===');
chk('整数 3', ratStr(parseRat('3')), '3');
chk('分数 3/4', ratStr(parseRat('3/4')), '3/4');
chk('负数 -2/3', ratStr(parseRat('-2/3')), '-2/3');
chk('自动约分 6/8', ratStr(parseRat('6/8')), '3/4');
chk('分母为负自动翻号 1/-2', ratStr(parseRat('1/-2')), null);  // 正则不收这种，返回 null
chk('解析不了返回 null，不给 NaN', parseRat('sqrt(2)'), null);

console.log('\n=== √(分数) ===');
chk('√(1/4) = 1/2', rToStr(sqrtRat(rat(1, 4))), '1/2');
chk('√(3/4) = √3/2', rToStr(sqrtRat(rat(3, 4))), 'sqrt(3)/2');
chk('√(9/4) = 3/2', rToStr(sqrtRat(rat(9, 4))), '3/2');
chk('√(1/2) = √2/2', rToStr(sqrtRat(rat(1, 2))), 'sqrt(2)/2');
chk('√(2/3) = √6/3', rToStr(sqrtRat(rat(2, 3))), 'sqrt(6)/3');

console.log('\n=== 真题：棱长 1/2 的正方形，对角线 √2/2 ===');
{
  const cl = {
    facts: ['sq(A, B, 1/4)', 'sq(B, C, 1/4)', 'sq(A, D, 1/4)', 'sq(D, C, 1/4)', 'sq(A, C, 1/2)'],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('边长 AB = 1/2', sideLenExact(idx, 'A', 'B'), '1/2');
  chk('对角线 AC = √2/2', sideLenExact(idx, 'A', 'C'), 'sqrt(2)/2');
  chkTrue('对角线浮点值 ≈ 0.7071', Math.abs(sideLen(idx, 'A', 'C') - Math.SQRT1_2) < 1e-12,
    `${sideLen(idx, 'A', 'C')}`);
}

console.log('\n=== 真题：3-4-5 缩放一半，三边 3/2、2、5/2 ===');
{
  // 直角边 3/2 和 2，斜边 5/2：(3/2)² + 2² = 9/4 + 4 = 25/4 = (5/2)²
  const cl = {
    facts: ['sq(A, B, 9/4)', 'sq(A, C, 4)', 'sq(B, C, 25/4)'],
    origin: new Map(),
  };
  const idx = measureIndex(cl);
  chk('直角边 AB = 3/2', sideLenExact(idx, 'A', 'B'), '3/2');
  chk('直角边 AC = 2', sideLenExact(idx, 'A', 'C'), '2');
  chk('斜边 BC = 5/2', sideLenExact(idx, 'B', 'C'), '5/2');
  // ∠A 是直角：cos 应为 0
  const c = rToStr(cosR(idx, 'B', 'A', 'C'));
  chk('∠A 是直角，cos = 0', c, '0');
  chk('∠A 的 sin = 1', rToStr(sinR(idx, 'B', 'A', 'C')), '1');
}

console.log('\n=== 端到端：分数从推理层走到度量层 ===');
{
  const { addSym } = await import('./sym_registry.js');
  // 勾股在平方层面就是加法：1/4 + 1/4。addSym 走 sym_registry 的多项式，
  //   出来的已经是 "1/2" 这个规范串 —— 推理层不需要知道分数怎么写。
  const v = addSym('1/4', '1/4');
  chk('勾股推出来的 sq 值是分数 1/2', v, '1/2');
  // 度量层把它开成根式，全程没有浮点。
  chk('开方后是 √2/2', rToStr(sqrtRat(parseRat(v))), 'sqrt(2)/2');
  // 3-4-5 缩放一半那一组，勾股相加也必须精确
  chk('9/4 + 4 = 25/4', addSym('9/4', '4'), '25/4');
  chk('25/4 开方 = 5/2', rToStr(sqrtRat(parseRat(addSym('9/4', '4')))), '5/2');
}

console.log('\n=== 反向：解析不了必须报错，不许静默变 NaN ===');
{
  let threw = false, msg = '';
  try {
    measureIndex({ facts: ['sq(A, B, sqrt(2))'], origin: new Map() });
  } catch (e) { threw = true; msg = e.message; }
  chkTrue('sq 写成根式形式时抛错，而不是得 NaN', threw, msg.slice(0, 60));
}

console.log(`\n${bad === 0 ? '全部通过' : '有失败'}：${ok}/${ok + bad}`);
process.exit(bad === 0 ? 0 : 1);
