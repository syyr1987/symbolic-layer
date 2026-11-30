/**
 * 数学形式 —— 物理的关系式落在哪一类数学结构上
 *
 * 测的核心是一句话：物理不是一堆概念，是几个属性之间的数学关系。
 *   加速度、速度、时间、位移这四个量本身不含数学，
 *   含数学的是 v=v0+at 这个式子 —— 它对 t 是一次式。
 *   所以桥不在「简谐运动」这个名词上，在「x=A·cos(ωt)」这个关系上。
 *
 * 六段：
 *   ① 单条法则 → 直接报结构名（能拿去算的那一层）
 *   ② 物理概念 → 聚合名下所有法则，各落一个结构
 *   ③ 数学结构 → 反查哪些法则用它（余弦 ← 简谐位移、斜面支持力）
 *   ④ 量对过滤 → 「位移和时间」只留含 x 和 t 的那条，不许答 v=v0+at
 *   ⑤ 力学总账 → 全部法则按数学结构归类，正比最多，前三类占六成
 *   ⑥ 不越界 → 归属问句、日常句不被截走
 */
import { createInferencer } from './infer.js';
import fs from 'fs';
const INF = createInferencer();

/* 数字不硬编码 —— 从库里现算。加法则不用改测试，只有「实际统计」变了才报。 */
const SEM = JSON.parse(fs.readFileSync(new URL('./core/sememes.json', import.meta.url), 'utf8'));
const LAWS = Object.values(SEM.entries).filter(v => v.kind === '法则' && String(v.for_calc || '').startsWith('phys_'));
const withForm = LAWS.filter(v => v.math_form);
const under = c => Object.values(SEM.entries).filter(v => v.kind === '法则' && (v.up || []).includes(c) && v.math_form).length;
const byForm = f => LAWS.filter(v => String(v.math_form || '').split('|')[1] === f).length;
const forms = new Set(LAWS.map(v => v.math_form).filter(Boolean));

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  ✓ ' + name); }
  else { fail++; console.log('  ✗ ' + name + (extra ? '  → ' + extra : '')); }
}
function sec(t) { console.log('\n── ' + t + ' ──'); }
const ask = q => { try { return INF.judgeWithChain(q); } catch (e) { return { err: e.message, say: '' }; } };
const say = q => { const r = ask(q); return (r && r.say) || ''; };

/* ── 零、格式体检 ── */
sec('零、math_form 格式体检');
{
  /* 新建法则最容易漏的是英文前缀：写「正比」而不是「direct_proportion|正比」。
     漏了不会报错，只会静默归到「未标」，让统计悄悄失真 —— 所以在这里拦一道。 */
  const bad = LAWS.filter(v => v.math_form && !String(v.math_form).includes('|'));
  ok('所有法则的 math_form 都带英文前缀（xxx|中文）', bad.length === 0,
    bad.length ? bad.map(v => `${v.zh}→${v.math_form}`).join(' ') : `${LAWS.length} 条全部合规`);
}

/* ── 一、单条法则：直接报结构 ── */
sec('一、单条法则 → 结构名');
{
  const s = say('重力沿斜面的分量属于哪一类数学函数');
  ok('分量 → 正弦', s.includes('正弦'), s);
  ok('报出关系式', s.includes('Gx') || s.includes('sin'), s);
  ok('主语没被切成斜面', !/^斜面的关系式/.test(s), s);

  const s2 = say('斜面上的支持力是什么函数');
  ok('支持力 → 余弦', s2.includes('余弦'), s2);
}

/* ── 二、物理概念：聚合名下法则 ── */
sec('二、物理概念 → 多条法则各落一个结构');
{
  const s = say('简谐运动的数学形式是什么');
  ok(`简谐运动报出 ${under('simple_harmonic_motion|简谐运动')} 条`, s.includes(`${under('simple_harmonic_motion|简谐运动')} 条`), s);
  ok('含余弦', s.includes('余弦'), s);
  ok('含微分方程', s.includes('微分方程'), s);
  ok('含开方（周期）', s.includes('开方'), s);
  ok('报出关系式本身', s.includes('x = A*cos'), s);

  const s2 = say('匀速圆周运动是哪种函数');
  ok(`圆周运动报出 ${under('uniform_circular_motion|匀速圆周运动')} 条`, s2.includes(`${under('uniform_circular_motion|匀速圆周运动')} 条`), s2);
  ok('含反比例（T=2π/ω）', s2.includes('反比例'), s2);
  ok('含正比（v=ωr）', s2.includes('正比'), s2);

  const s3 = say('动能是什么函数');
  ok('动能 → 二次函数', s3.includes('二次函数'), s3);
  ok('动能和动能定理合并成一类', s3.includes('1 类'), s3);
}

/* ── 三、数学结构：反查谁在用 ── */
sec('三、数学结构 → 反查物理');
{
  const s = say('余弦是哪条法则的关系式');
  ok('余弦 → 报出物理侧', s.includes('在物理里的关系式'), s);
  ok('含简谐运动位移', s.includes('简谐运动的位移'), s);
  ok('含斜面支持力', s.includes('斜面上的支持力'), s);
  /* 余弦现在有三条：斜面支持力、简谐位移、马吕斯定律。
     马吕斯（I = I0·cos²θ）之前不在这里 —— 因为波动光学那批只写了 calc 没写 for_calc，
     mathFormOf 靠 for_calc 认法则，整条被漏掉了。补 for_calc 之后才出现。 */
  ok('余弦在物理里有 3 条', s.includes('3 条'), s);
  ok('含马吕斯定律（波动光学补 for_calc 后才进来）', s.includes('马吕斯定律'), s);

  const s2 = say('正弦是哪条法则的关系式');
  ok('正弦 → 重力沿斜面的分量', s2.includes('重力沿斜面的分量'), s2);
}

/* ── 四、量对过滤：问的是「哪两个量之间的关系」 ── */
sec('四、量对过滤');
{
  const s = say('匀变速直线运动的位移和时间是什么关系式');
  ok('位移+时间 → 二次函数', s.includes('二次函数'), s);
  ok('报出 x = v0*t + a*t²/2', s.includes('v0*t'), s);
  ok('没答成 v=v0+at（那条不含位移）', !s.includes('v = v0 + a*t'), s);
  ok('只留 1 条', s.includes('1 条'), s);

  const s2 = say('匀变速直线运动的速度和时间是什么关系式');
  ok('速度+时间 → 一次函数', s2.includes('一次函数'), s2);
  ok('报出 v = v0 + a*t', s2.includes('v = v0 + a*t'), s2);
  ok('没答成位移那条', !s2.includes('a*t²/2'), s2);
}

/* ── 五、力学总账 ── */
sec(`五、力学总账：${LAWS.length} 条 ${forms.size} 类`);
{
  const s = say('力学用到哪些数学结构');
  ok(`总数 ${LAWS.length}`, s.includes(`${LAWS.length} 条`), s);
  ok(`种类 ${forms.size}`, s.includes(`${forms.size} 类`), s);
  ok(`正比 ${byForm('正比')} 条`, s.includes(`正比：${byForm('正比')} 条`), s);
  ok(`二次函数 ${byForm('二次函数')} 条`, s.includes(`二次函数：${byForm('二次函数')} 条`), s);
  ok(`一次函数 ${byForm('一次函数')} 条`, s.includes(`一次函数：${byForm('一次函数')} 条`), s);
  /* 判据是「集中但不失衡」：过半说明物理确实落在少数几类数学结构上，
     不过七成说明不是只剩一种结构。不写死具体百分比 —— 加法则就会漂。 */
  const p = Number((s.match(/前三类占 (\d+)%/) || [])[1]);
  ok('前三类占比过半且不过七成', p >= 50 && p <= 70, s);
  ok('说清「换的是名字不是形状」', s.includes('名字') && s.includes('形状'), s);
}

/* ── 六、不越界 ── */
sec('六、不越界');
{
  const r = ask('财产属于国家');
  ok('归属句没被截走', !(r && r.pred === 'mathform'), r && r.pred);
  const r2 = ask('三角形属于几何');
  ok('数学归属句没被截走', !(r2 && r2.pred === 'mathform'), r2 && r2.pred);
}

console.log('\n' + '─'.repeat(46));
console.log(`  数学形式：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
