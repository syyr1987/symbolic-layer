/**
 * 三角化简的边界 —— 什么该接、什么不该接
 *
 * 这一组测的不是「算得对不对」，是「该不该伸手」。
 *   化简这块最容易出的错不是算错，是抢了别人的题还算错 ——
 *   求值题有具体角度，它接不住；两个角的题它压根没有那个维度。
 *   接不住还硬接，就会给出一个形状像、数全错的答案。
 */
import { trySchool, setSchoolSememes } from './school.js';
import fs from 'fs';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('✓', name, extra ? ' ' + extra : ''); }
  else { fail++; console.log('✗', name, extra ? ' ' + extra : ''); }
};

setSchoolSememes(JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8')));
const ask = q => trySchool(q);
const isSimp = r => !!(r && r.ok && /恒等变形/.test(r.task || ''));

console.log('═══ 一、求值题不归化简管 ═══');
{
  // 带具体角度，该走特殊角求值 —— 化简一个特殊角都不要
  const r = ask('化简 sin15°');
  ok('化简 sin15° 走求值、不走恒等变形', r && r.ok && !isSimp(r), r && r.task);
}
{
  const r = ask('sin15°的值');
  ok('求 sin15° 的值走求值', r && r.ok && !isSimp(r), r && r.task);
}

console.log('\n═══ 二、解三角形不归化简管 ═══');
{
  const r = ask('在△ABC中，a=3，b=4，C=60°，求c');
  ok('余弦定理题没被化简吃掉', r && r.ok && !isSimp(r), r && r.task);
}

console.log('\n═══ 三、已经最简的不接 ═══');
{
  // tanα 不在多项式表示里（带分母），但「化简 tanα」本来也没什么可化
  const r = ask('化简 tanα');
  ok('tanα 不接（已最简）', !isSimp(r), r && (r.task || r.reason));
}
{
  const r = ask('化简 1');
  ok('常数不接', !isSimp(r), r && (r.task || r.reason));
}
{
  // 化简完和原式一样，就不算做了 —— 不能拿原式冒充答案
  const r = ask('化简 cos²α');
  ok('没变化的不冒充答案', !isSimp(r), r && (r.text || r.task || r.reason));
}

console.log('\n═══ 四、维度不够的老实让出 ═══');
{
  // 多项式表示只认一个角，两个角会被合并成一个 —— 那是最危险的静默错误
  const r = ask('化简 sinα+sinβ');
  ok('两个角让出', !isSimp(r), r && (r.text || r.task || r.reason));
}
{
  // 辅助角要 sqrt(a²+b²) 和 φ，这套表示装不下
  const r = ask('化简 asinα+bcosα');
  ok('辅助角让出', !isSimp(r), r && (r.text || r.task || r.reason));
}

console.log('\n═══ 五、该接的还得接住 ═══');
{
  const r = ask('化简 sin2α/(1+cos2α)');
  ok('分式倍角照接', isSimp(r) && /tanα/.test(r.text || ''), r && r.text);
}
{
  const r = ask('化简 sinα/(1+cosα)');
  ok('半角照接', isSimp(r) && /tan\(α\/2\)/.test(r.text || ''), r && r.text);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
