/**
 * 三角化简 —— 规则是不是真的长在义原的 form 上
 *
 * 这一组不测「答案对不对」，测的是**改义原，行为跟不跟**。
 * 做法：把库读进内存，改某条 form，重新 setSememes，看输出变不变。
 *   form 改了输出不变 → 说明代码里另有一份写死的规则，义原只是摆设。
 *
 * 为什么值得单开一个文件：答案对不等于规则对。
 *   「化简 2sinαcosα = sin2α」这句可以靠 if 分支拼出来，也可以靠读 form 拼出来，
 *   从结果上分不出。只有改 form 才分得出。
 */
import { askTrigSimp, setSememes } from './school_trig_simp.js';
import fs from 'fs';

let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('✓', name, extra ? ' ' + extra : ''); }
  else { fail++; console.log('✗', name, extra ? ' ' + extra : ''); }
};
const load = () => JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const byForCalc = (raw, fc) => Object.keys(raw.entries).find(k => raw.entries[k].for_calc === fc);

console.log('═══ 一、改倍角系数，输出跟着变 ═══');
{
  const raw = load();
  const k = byForCalc(raw, 'trig_double_sin');
  const before = raw.entries[k].form;
  raw.entries[k].form = 'sin(2u) = 5*sin(u)*cos(u)';
  setSememes(raw);
  const r = askTrigSimp('化简 2sinαcosα');
  // 系数从 2 改成 5，答案的系数就得从 1 变成 2/5
  ok('sin2α 的定义改成 5sc，答案跟着变', r && r.ok && /2\/5/.test(r.text), r && r.text);
  raw.entries[k].form = before;
  setSememes(raw);
}

console.log('\n═══ 二、改平方关系的右边，输出跟着变 ═══');
{
  const raw = load();
  const k = 'pythagorean_identity|平方关系';
  const before = raw.entries[k].form;
  raw.entries[k].form = 'sin(u)^2 + cos(u)^2 = 2';
  setSememes(raw);
  const r = askTrigSimp('化简 cos²α + sin²α');
  ok('平方关系改成 =2，答案就是 2', r && r.ok && /=\s*2/.test(r.text), r && r.text);
  raw.entries[k].form = before;
  setSememes(raw);
}

console.log('\n═══ 三、把法则拿掉，能力就没了 ═══');
{
  // 删掉所有余弦二倍角，cos2α 应该展不开了 —— 能力是义原给的，不是代码自带的
  const raw = load();
  for (const k of Object.keys(raw.entries)) {
    if (String(raw.entries[k].for_calc || '').startsWith('trig_double_cos')) delete raw.entries[k];
  }
  setSememes(raw);
  const r = askTrigSimp('化简 cos2α');
  ok('余弦二倍角全删后展不开', !(r && r.ok), r && (r.text || r.reason));
  setSememes(load());
}

console.log('\n═══ 四、等价写法也写在 form 里 ═══');
{
  /* 半角有两种写法：sin/(1+cos) 和 (1-cos)/sin。
   *   要是代码里只认第一种、第二种靠 if 补，那换一道题就得改代码。
   *   写进 form 之后，删掉第二种写法它就认不出 —— 这才是「知识在义原上」。 */
  const raw = load();
  const k = byForCalc(raw, 'trig_half_tan_ratio');
  const before = raw.entries[k].form;
  raw.entries[k].form = 'tan(u/2) = sin(u)/(1 + cos(u))';
  setSememes(raw);
  const r1 = askTrigSimp('化简 (1-cosα)/sinα');
  ok('删掉第二种写法就认不出', !(r1 && r1.ok && /tan\(α\/2\)/.test(r1.text)), r1 && (r1.text || r1.reason));
  raw.entries[k].form = before;
  setSememes(raw);
  const r2 = askTrigSimp('化简 (1-cosα)/sinα');
  ok('复原后又认得', r2 && r2.ok && /tan\(α\/2\)/.test(r2.text), r2 && r2.text);
}

console.log('\n═══ 五、复原后仍然正常 ═══');
{
  setSememes(load());
  const r = askTrigSimp('化简 sin2α/(1+cos2α)');
  ok('复原后 tanα 照常', r && r.ok && /tanα/.test(r.text), r && r.text);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
