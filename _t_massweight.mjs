/**
 * 质量和重量 —— 一个中文名两种东西，符号必须分开
 *
 * 主人 11-22 指出的问题：质量是描述物体本身的，重量是地球上的测量值，
 * 测量位置不同也会有区别，符号系统里必须分清楚。
 *
 * 测四件事：
 *   ① 符号冲突真的修了 —— 重力写 Fg，引力常量才写 G。
 *      改之前 G 一个字母在 phys_gravity 里是重力、在 phys_gravitation 里是引力常量，
 *      两条法则同时进场，绑定时必撞。
 *   ② 区别能答出来 —— 走义原的 vs 字段，不是临时编。
 *   ③ 分岔点说得准 —— 质量不变 / 重量随 g 变，单位千克 vs 牛顿。
 *   ④ 同名多义原不混 —— 物理质量（mass）和品质（Quality）同名不同义。
 *
 * 为什么要单独立这一项：
 *   这类错最难发现。质量和重量混了，算式每一步都对，结论全错 ——
 *   因为 m 和 Fg 差一个 g 倍，g 一变（月球、高空），同一个物体重量就变、质量不变。
 */
import { createInferencer } from './infer.js';
import { createSemanticLayer } from './loader.js';

const INF = createInferencer();
const SL = createSemanticLayer();

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}
function sec(t) { console.log('\n── ' + t + ' ──'); }
const say = q => { try { const r = INF.judgeWithChain(q); return (r && r.say) || ''; } catch (e) { return ''; } };
const pred = q => { try { const r = INF.judgeWithChain(q); return r && r.pred; } catch (e) { return null; } };

/* ── 一、符号冲突：重力 Fg，引力常量 G ── */
sec('一、符号系统：一个字母不许两个意思');
{
  const S = SL.sememes;
  const g = S['phys_gravity|重力'];
  ok('重力符号是 Fg', g && g.form === 'Fg = m*g', g && g.form);
  ok('重力 symbols 里没有 G', g && !('G' in g.symbols), JSON.stringify(g && g.symbols));
  ok('重力 calc 出口是 Fg', g && !!g.calc.Fg, JSON.stringify(g && Object.keys(g.calc)));

  const gv = S['phys_gravitation|万有引力定律'];
  ok('万有引力仍用 G（引力常量）', gv && 'G' in gv.symbols, JSON.stringify(gv && gv.symbols));

  const gs = S['phys_g_surface|地表重力加速度'];
  ok('地表 g 公式仍用 G（引力常量）', gs && 'G' in gs.symbols, JSON.stringify(gs && gs.symbols));

  const ic = S['phys_incline_component|重力沿斜面的分量'];
  ok('重力分量跟着改成 Fgx', ic && ic.form === 'Fgx = m*g*sin(θ)', ic && ic.form);
  ok('分量 symbols 里没有 Gx', ic && !('Gx' in ic.symbols), JSON.stringify(ic && ic.symbols));

  // 真冲突的判据：同一批符号不能指向两个不同的量。
  const mass = S['mass|质量'];
  ok('质量符号 m 独立存在', mass && mass.zh === '质量');

  // 全库扫一遍 —— 概念义原的 note 里也会写公式，漏一处就还会答出 G=mg。
  const leaks = [];
  for (const k in S) {
    const t = JSON.stringify(S[k]);
    if (/(^|[^A-Za-z])G\s*=\s*m\s*\*?\s*g/.test(t) || /G=mg/.test(t) || /大小 G/.test(t)) leaks.push(k);
  }
  ok('全库没有把重力写成 G=mg 的残留', leaks.length === 0, leaks.join(','));

  // 反向：引力常量 G 该出现的地方还得在。
  ok('重力概念 note 也改成了 Fg', /Fg/.test((S['gravity|重力'] || {}).note || ''));
}

/* ── 二、区别能答出来 ── */
sec('二、区别走义原 vs 字段，不是临时编');
{
  const s1 = say('质量和重量有什么区别');
  ok('质量在前能答', s1.includes('质量') && s1.includes('重量') && s1.includes('区别'), s1);
  ok('说清单位不同（千克 vs 牛顿）', s1.includes('千克') && s1.includes('牛顿'), s1);
  ok('说清随位置变不变', /不变/.test(s1) && /月球|位置|g/.test(s1), s1);
  ok('说清符号要分（m / Fg / g）', s1.includes('Fg'), s1);

  const s2 = say('重量和质量的区别');
  ok('重量在前也能答（反向）', s2.includes('区别') && s2.includes('千克'), s2);
  ok('反向答出「口语混用」这层', /公斤|口语/.test(s2), s2);

  const s3 = say('质量和重量怎么区分');
  ok('「怎么区分」这个问法也认', s3.includes('区别'), s3);
}

/* ── 三、义原挂对了父 ── */
sec('三、重量是力，不是量度');
{
  const S = SL.sememes;
  const w = S['Weight|重量'];
  ok('重量 up 到重力', w && (w.up || []).includes('gravity|重力'), JSON.stringify(w && w.up));
  ok('重量不再 up 到量度', w && !(w.up || []).includes('Measurement|量度'), JSON.stringify(w && w.up));
  ok('重量标了物理世界', w && w.world === 'science:physics:classical', w && w.world);

  const m = S['mass|质量'];
  ok('质量标了物理世界', m && m.world === 'science:physics:classical', m && m.world);
  ok('质量 vs 的 key 指向真实义原 Weight|重量', m && m.vs && !!m.vs['Weight|重量'], m && Object.keys(m.vs || {}));
}

/* ── 四、同名多义原不混 ── */
sec('四、两个「质量」不是一回事');
{
  const S = SL.sememes;
  const q = S['Quality|质量'];
  ok('品质义原存在且父是特性', q && (q.up || []).includes('Property|特性'), JSON.stringify(q && q.up));
  ok('品质 note 指向物理质量', q && /mass\|质量/.test(q.note || ''), q && (q.note || '').slice(0, 40));
  ok('品质没被当成物理质量（没有 world=physics）', q && q.world !== 'science:physics:classical', q && q.world);
}

/* ── 五、不越界 ── */
sec('五、不越界');
{
  ok('「正弦和余弦有什么区别」走 contrast', pred('正弦和余弦有什么区别') === 'contrast', pred('正弦和余弦有什么区别'));
  ok('「财产属于国家」不被区别段截走', pred('财产属于国家') !== 'contrast', pred('财产属于国家'));
  ok('「简谐运动的数学形式是什么」仍走 mathform', pred('简谐运动的数学形式是什么') === 'mathform', pred('简谐运动的数学形式是什么'));
}

console.log('\n' + '─'.repeat(46));
console.log(`  质量与重量：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
