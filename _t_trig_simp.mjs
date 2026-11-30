/**
 * 三角化简 —— 分式型恒等变形
 *
 * 这一块测的不是「答对了没有」，而是**换一道题还成不成立**。
 *   用户点过：「特例不该留，现在的题跑得通换一道就趴窝很危险」。
 *   所以这里的题面全是同一个形状族的不同成员：
 *     sin2α/(1+cos2α)、(1-cos2α)/sin2α、sin2α/(1-cos2α)…
 *   四条里能过三条，说明规则是「常数 ± cos2α 挑最简展开」，
 *   只过一条说明是硬编码了那一条。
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

console.log('═══ 一、四个方向都要通 ═══');
const cases = [
  ['化简sin2α/(1+cos2α)', 'tanα'],
  ['化简sin2α/(1-cos2α)', 'cotα'],
  ['化简(1-cos2α)/sin2α', 'tanα'],
  ['化简(1+cos2α)/sin2α', 'cotα'],
];
for (const [q, want] of cases) {
  const r = ask(q);
  ok(q, r && r.ok && String(r.text).includes(want), r && r.ok ? r.text : (r && r.reason));
}

console.log('\n═══ 二、纯倍角展开（没有分式）═══');
{
  const r = ask('化简sin2α');
  ok('sin2α → 2sinαcosα', r && r.ok && /2\s*sinα/.test(r.text), r && r.text);
}
{
  const r = ask('化简cos2α');
  // 三种写法都对，但必须是「cos²α - sin²α」这种形态，不能是 c²-s² 的原始代码样
  ok('cos2α 三种等价形式之一', r && r.ok && /cos²α/.test(r.text), r && r.text);
}

console.log('\n═══ 三、结果要印成人读的样子 ═══');
{
  const r = ask('化简sinαcosα/(1+cos2α)');
  // 1/2tanα 而不是 0.5tanα —— 卷面不写小数系数
  ok('分数系数印成分数', r && r.ok && !/0\.5/.test(r.text), r && r.text);
}
{
  const r = ask('化简cos2α');
  ok('上标挂在函数名上（sin²α 不是 sinα²）', r && r.ok && !/α²/.test(r.text), r && r.text);
}

console.log('\n═══ 四、不该抢别人的题 ═══');
{
  // 求值题有具体角度，不归化简管
  const r = ask('sin15°的值');
  ok('求值题没被化简吃掉', !(r && r.ok && r.sector === 'triangle' && /恒等变形/.test(r.task || '')), r && (r.task || r.reason));
}
{
  const r = ask('在△ABC中，a=3，b=4，C=60°，求c');
  ok('解三角形没被化简吃掉', !(r && r.ok && /恒等变形/.test(r.task || '')), r && (r.task || r.reason));
}
{
  // 半角型以前老实让出（库里只有带根号的平方形式，没有有理形式）。
  //   补了 trig_half_tan_ratio 之后才通 —— 这条测试记的就是那次「缺义原」。
  const r = ask('化简sinα/(1+cosα)');
  ok('半角型能解 tan(α/2)', r && r.ok && /tan\(α\/2\)/.test(r.text), r && r.text);
}

{
  /* 两个角：多项式表示里压根没有 β 的位置，β 会被当成 α，合并成 2sinα。
   *   形状对、数全错，还不报错 —— 所以必须整题让出，宁可说不会。
   *   两个角该走和差化积，那是另一套表示。 */
  const r = ask('化简 sinα+sinβ');
  ok('两个角老实让出（不许把 β 当 α）', !(r && r.ok), r && (r.text || r.reason));
}
{
  // 辅助角：a、b 是系数不是角，这里认不了，也不能瞎给
  const r = ask('化简 asinα+bcosα');
  ok('辅助角老实让出', !(r && r.ok), r && (r.text || r.reason));
}

console.log('\n═══ 五、反向用法则（从右往左读 form）═══');
/* 同一条 form 两个方向：正着用是「sin2α 该摊成什么」，反着用是「这坨其实是谁」。
 *   只做单向的话，摊开能行、合不回去 —— 那还是半条腿。
 *   反向必须门控：题面本来带 2α 的是要展开，不许再合回去，否则等于没做。
 */
{
  const r = ask('化简 cos²α - sin²α');
  ok('平方差合回 cos2α', r && r.ok && /cos2α/.test(r.text), r && r.text);
}
{
  const r = ask('化简 2sinαcosα');
  ok('乘积合回 sin2α', r && r.ok && /sin2α/.test(r.text) && !/2sinα/.test(r.text.split('=')[1] || ''), r && r.text);
}
{
  const r = ask('化简 1 - 2sin²α');
  ok('1-2sin²α 合回 cos2α', r && r.ok && /cos2α/.test(r.text), r && r.text);
}
{
  const r = ask('化简 2cos²α - 1');
  ok('2cos²α-1 合回 cos2α', r && r.ok && /cos2α/.test(r.text), r && r.text);
}
{
  const r = ask('化简 cos²α + sin²α');
  ok('平方和塌成 1', r && r.ok && /=\s*1/.test(r.text), r && r.text);
}
{
  const r = ask('化简 sinαcosα');
  ok('sinαcosα 合回 (1/2)sin2α', r && r.ok && /sin2α/.test(r.text) && /1\/2/.test(r.text), r && r.text);
}
{
  // 门控：题面带 2α 就是要展开，不许合回去
  const r = ask('化简 sin2α');
  ok('sin2α 仍然展开、不自己合回', r && r.ok && /2sinα/.test(r.text), r && r.text);
}
{
  const r = ask('化简 1+cos2α');
  ok('1+cos2α 展开成 2cos²α', r && r.ok && /2cos²α/.test(r.text), r && r.text);
}
{
  // 输入侧上标：自己印的得自己能读回来
  const r = ask('化简 cos²α - sin²α');
  ok('上标输入能解析', r && r.ok, r && (r.text || r.reason));
}

console.log('\n═══ 六、答案要有义原依据 ═══');
{
  const r = ask('化简sin2α/(1+cos2α)');
  ok('带依据链', r && r.ok && /依据/.test(r.text), r && r.text);
}

console.log('\n═══ 七、半角四个方向 ═══');
/* 半角的四个写法两两等价：分子分母同乘一个因子就换过去。
 *   只认一个方向的话，换一道题就趴窝 —— 而它明明是同一个概念。
 *   所以 form 里写了两种，认名字时两个都试。 */
{
  const r = ask('化简 sinα/(1+cosα)');
  ok('sin/(1+cos) → tan(α/2)', r && r.ok && /tan\(α\/2\)/.test(r.text), r && r.text);
}
{
  const r = ask('化简 (1-cosα)/sinα');
  ok('(1-cos)/sin → tan(α/2)', r && r.ok && /tan\(α\/2\)/.test(r.text), r && r.text);
}
{
  const r = ask('化简 sinα/(1-cosα)');
  ok('sin/(1-cos) → cot(α/2)', r && r.ok && /cot\(α\/2\)/.test(r.text), r && r.text);
}
{
  const r = ask('化简 (1+cosα)/sinα');
  ok('(1+cos)/sin → cot(α/2)', r && r.ok && /cot\(α\/2\)/.test(r.text), r && r.text);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
