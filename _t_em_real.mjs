/**
 * 电磁学真题实测
 *
 * 真题的价值不是证明「我建得对」，是暴露语义层的缺口。
 * 所以这个文件记两种东西：命中了什么，和漏了什么。
 *
 * 三道题都是真实高考题（来源见每题注释），只做两件事：
 *   ① 认类型：题面 → 术语 → 法则组（纯机械，应该全自动）
 *   ② 连链条：给定数值后 BFS 能不能从已知量走到目标量
 *
 * 字母题（高考大题普遍用 B/L/m/R/v0 而不给数值）抽不出参数，
 * 所以第②步用「代入一组数值验算」代替「解字母表达式」——
 * 验的是链条通不通，不是能不能出字母解。这个差别必须说清楚。
 */
import { segment } from './phys_lexicon.mjs';
import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

let pass = 0, fail = 0, gap = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('  ✓', name, detail ? '— ' + detail : ''); }
  else { fail++; console.log('  ✗', name, detail ? '— ' + detail : ''); }
};
const note = (name, detail) => { gap++; console.log('  ⚑ 缺口', name, detail ? '— ' + detail : ''); };
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

/* 量身份：题面的量和法则里的量什么时候是同一个。
   这一步是人给的声明（R-P47 的边界：语义对齐归人，机械推导归引擎）。 */
const IDENT = {
  E: 'U',     // 不计内阻时，电动势就是路端电压
  dEk: 'Q',   // 安培力做负功，动能减少量全部变成焦耳热（前提是末速为 0）
  Rtot: 'R',  // 串联/并联法则算出的回路总电阻，就是欧姆定律里的 R
};

/* 注意这里没有 v0 → v，也没有 Ek → Q。
   那两条原来写在全局表里，是错的：
     · v0 → v 只在「初始时刻」成立。题一(3) 问「从 v0 减为 0 的过程中」，
       末速 0 才是要用的 v；全局归一会把末速也当成初速，
       v = v0 + a*t 解出 t = 0 —— 数学合法、物理荒谬。
       现在由语义层给：segment 认出「初始时刻」才返回 alias {v0:'v'}。
     · Ek → Q 假设「动能全变热」，只有末动能为 0 时才成立。
       单点动能不是热量，动能**减少量**才是 —— 所以是 dEk → Q。
   量身份不是全局常量，它由语境决定。 */

function withIdent(p, extra = {}) {
  const out = { ...p };
  for (const [k, v] of Object.entries({ ...IDENT, ...extra })) if (k in p && !(v in out)) out[v] = p[k];
  return out;
}

/* 语义层声明「题面这个量指的是单个元件」时，把它改名，而不是补一个别名。
   补别名的话 R 和 Rtot 会同时存在，欧姆定律会拿到单杆那个值，静默算错。 */
function applyRename(p, rename = {}) {
  const out = { ...p };
  for (const [k, v] of Object.entries(rename)) if (k in out) { out[v] = out[k]; delete out[k]; }
  return out;
}

function bfs(laws, known0, target, maxNodes = 4000, ctx = {}) {
  const known = withIdent(applyRename(known0, ctx.rename), ctx.alias);
  const q = [{ known: { ...known }, path: [] }];
  const seen = new Set();
  let n = 0;
  while (q.length && n++ < maxNodes) {
    const cur = q.shift();
    if (cur.known[target] !== undefined) return { ok: true, ...cur, nodes: n };
    const key = Object.keys(cur.known).sort().map(k => k + '=' + Number(cur.known[k]).toPrecision(10)).join('|');
    if (seen.has(key)) continue;
    seen.add(key);
    for (const law of laws) {
      const r = calcPhys(law, cur.known, { skip: new Set(Object.keys(cur.known)) });
      if (!r.ok || r.out == null) continue;
      if (cur.known[r.out] !== undefined) continue;
      const nk = withIdent({ ...cur.known, [r.out]: r.value }, ctx.alias);
      q.push({ known: nk, path: [...cur.path, { law, out: r.out, value: r.value }] });
    }
  }
  return { ok: false, nodes: n };
}

const show = (r) => r.ok ? r.path.map(p => `${p.out}=${Number(p.value).toPrecision(6)}`).join(' → ') : '没走到';

/* ═══════════════════════════════════════════════════════
   题一：2026·北京卷 第18题
   匀强磁场 B 竖直向下，宽 d 的 U 型导轨水平放置，左端接电阻 R。
   质量 m 的导体棒以 v0 运动，不计棒与导轨电阻及摩擦。
   (1) 初始时刻通过导体棒的电流大小和方向
   (2) 初始时刻导体棒加速度的大小
   (3) 速度从 v0 减为 0 的过程中电阻产生的热量
   ═══════════════════════════════════════════════════════ */
console.log('═══ 题一：2026·北京卷 18（导体棒 + 磁场 + 电阻）═══');
/* 三个小问的语境不一样，必须分开切：
     (1)(2) 问「初始时刻」→ 声明起点，此时当前速度就是 v0
     (3)   问「从 v0 减为 0 的过程中」→ 声明终点，此时末速是 0
   整段一起跑的话两个语境会互相污染 —— 这正是 t=0 假解的来源。 */
const STEM1 = '匀强磁场的磁感应强度大小为B、方向竖直向下，宽为d的U型长直金属导轨水平放置，导轨左端接阻值为R的电阻。质量为m的导体棒在导轨上以初速度v0开始运动。运动过程中导体棒与导轨垂直且接触良好，不计导体棒和导轨的电阻及它们间的摩擦。';
const Q1_1 = STEM1 + '求初始时刻通过导体棒的电流大小和方向。';
const Q1_2 = STEM1 + '求初始时刻导体棒加速度的大小。';
const Q1_3 = STEM1 + '求导体棒速度从v0减为0的过程中电阻产生的热量。';
{
  const s = segment(STEM1);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条');

  check('认出「磁感应强度」', s.terms.some(t => t.term === 'magnetic_induction'));
  check('认出「导体棒」（= 切割磁感线，题面没写「切割」二字）',
    s.terms.some(t => t.term === 'conducting_rod'), '靠「导体棒/导轨」这个词命中');
  check('动生电动势在法则组里', s.laws.includes('phys_motional_emf'));
  check('法拉第定律在法则组里', s.laws.includes('phys_faraday_law'));

  // 代入验算（原题给字母，这里取 B=1T d=1m m=0.1kg R=0.1Ω v0=10m/s）
  const B = 1, L = 1, m = 0.1, R = 0.1, v0 = 10;
  const base = { B, L, m, R, v0, theta: 90, g: 10 };

  /* ── (1)(2) 「初始时刻」：起点声明 ── */
  const s1 = segment(Q1_1);
  console.log('  ── (1)(2) 语境：初始时刻 ──');
  console.log('     alias:', JSON.stringify(s1.alias), '| changes:', JSON.stringify(s1.changes));
  check('「初始时刻」声明起点，v0 可以当 v 用', s1.alias.v0 === 'v');
  check('「初始时刻」不产生末态', s1.changes.length === 0);

  console.log('  ── (1) 求电流 I ──');
  const r1 = bfs(s1.laws, base, 'I', 4000, { alias: s1.alias });
  console.log('     ', show(r1));
  // 手算：E = BLv0 = 10 V，I = E/R = 100 A
  check('(1) I = 100 A', r1.ok && near(r1.known.I, 100, 1e-9), r1.ok ? r1.known.I : '没走到');

  const s2 = segment(Q1_2);
  check('「加速度」→ 牛顿第二定律', s2.terms.some(t => t.term === 'newton_law'));
  console.log('  ── (2) 求加速度 a ──');
  const r2 = bfs(s2.laws, base, 'a', 4000, { alias: s2.alias });
  console.log('     ', show(r2));
  // 手算：F = BIL = 1*100*1 = 100 N，a = F/m = 1000 m/s²
  check('(2) a = 1000 m/s²', r2.ok && near(r2.known.a, 1000, 1e-9), r2.ok ? r2.known.a : '没走到');

  /* ── (3) 「从 v0 减为 0」：终点声明 ──
     这一问原来算不出来，我归因成「BFS 找到任一解就停」。
     真正的原因是语义层压根没把「减为 0」读进去 —— 引擎只看到 v0 这个符号，
     末态 0 完全没进来，于是 v 被当成初速，v = v0 + a*t 解出 t = 0。 */
  const s3 = segment(Q1_3);
  console.log('  ── (3) 语境：从 v0 减为 0 ──');
  console.log('     changes:', JSON.stringify(s3.changes), '| params.v:', s3.params.v);
  check('「速度从 v0 减为 0」读成过程（起点 v0、终点 0）',
    s3.changes.length === 1 && s3.changes[0].sym === 'v' && s3.changes[0].from === 'v0' && s3.changes[0].to === 0);
  check('末速 0 进 params', s3.params.v === 0);
  check('「减为 0」不声明起点，v0 不当 v 用（和 (1) 相反）', !s3.alias.v0);
  check('动能变化量法则进法则组', s3.laws.includes('phys_kinetic_energy_change'));

  console.log('  ── (3) 求电阻产生的热量 Q ──');
  const known3 = { ...base, v: s3.params.v };   // 末速 0 从语义层来
  const r3 = bfs(s3.laws, known3, 'Q', 4000, { alias: s3.alias });
  console.log('     ', show(r3));
  // 手算：ΔEk = ½m(v0² - 0²) = 5 J，全部转热 → Q = 5 J
  check('(3) Q = 5 J（ΔEk = ½m(v0²-v²) 走通）', r3.ok && near(r3.known.Q, 5, 1e-9),
    r3.ok ? r3.known.Q : '没走到');
}

/* ═══════════════════════════════════════════════════════
   题二：2025·黑吉辽蒙卷
   第一、四象限有垂直纸面向里的匀强磁场 B，带正电粒子从点射入，
   速度与 y 轴正方向夹角，从点射出。电荷量 q、质量 m，忽略重力和边缘效应。
   (1) 求粒子射入磁场的速度大小和在磁场中运动的时间
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题二：2025·黑吉辽蒙卷（带电粒子在磁场中圆周运动）═══');
const Q2 = '在平面第一、四象限内存在垂直平面向里的匀强磁场，磁感应强度大小为B，一带正电的粒子从点射入磁场，速度方向与y轴正方向夹角，从点射出磁场。已知粒子的电荷量为q，质量为m，忽略粒子重力及磁场边缘效应。求粒子射入磁场的速度大小和在磁场中运动的时间。';
{
  const s = segment(Q2);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条', s.laws.join(' '));

  check('认出「在磁场中运动」→ 洛伦兹圆周那组',
    s.terms.some(t => t.term === 'magnetic_circular_motion'));
  check('半径和周期都在法则组里',
    s.laws.includes('phys_lorentz_radius') && s.laws.includes('phys_lorentz_period'));

  /* ── 否定语境：negation 义原 ──
     「忽略粒子重力」里的「重力」仍然被词表认出来 —— 它确实出现在题面里。
     但否定把它移出了激活集：gravity 留在 terms 里（题面写了），
     phys_gravity 从 laws 里撤掉（题面说它不存在）。 */
  console.log('  ── 否定语境 ──');
  console.log('     negated:', JSON.stringify(s.negated));
  check('「重力」仍被认出（题面确实写了这两个字）', s.terms.some(t => t.term === 'gravity'));
  check('但 phys_gravity 被否定撤掉了', !s.laws.includes('phys_gravity'));
  check('否定记进了 negated，不是静默丢弃',
    s.negated.some(x => x.term === 'gravity' && x.laws.includes('phys_gravity')),
    JSON.stringify(s.negated.map(x => x.term)));
  check('否定只作用于「忽略」之后 —— 洛伦兹那组不受影响',
    s.laws.includes('phys_lorentz_force') && s.laws.includes('phys_lorentz_radius'));

  /* 反例：不能拿字符距离当作用域。
     题一「不计导体棒和导轨的电阻及它们间的摩擦」里「导体棒」离「不计」只有 3 字，
     按窗口过滤会被误杀 —— 导体棒要留着切割磁感线。 */
  const sQ1neg = segment('导体棒在导轨上运动，不计导体棒和导轨的电阻及它们间的摩擦。');
  check('「不计…电阻及摩擦」：导体棒没被误杀（实体不被否定）',
    sQ1neg.terms.some(t => t.term === 'conducting_rod'));
  check('「不计…摩擦」：摩擦法则被撤掉', !sQ1neg.laws.includes('phys_friction'),
    sQ1neg.laws.filter(l => /friction/.test(l)).join(',') || '已撤');
  check('「不计…的电阻」：欧姆定律没被误杀（否的是量值不是法则）',
    sQ1neg.laws.includes('phys_ohm_law'));

  // 代入验算：质子 q=1.6e-19 m=1.67e-27，B=0.5T，r=0.1m
  const q = 1.6e-19, m = 1.67e-27, B = 0.5;
  // 由 r=mv/(qB) 反解 v：v = rqB/m = 0.1*1.6e-19*0.5/1.67e-27
  const v = 0.1 * q * B / m;
  const r1 = bfs(s.laws, { m, q, B, r: 0.1 }, 'v');
  console.log('  ── 求速度 v（由半径反解）──');
  console.log('     ', show(r1));
  check('由 r 反解出 v', r1.ok && near(r1.known.v, v, 1e-9), r1.ok ? r1.known.v.toExponential(6) : '没走到');

  const r2 = bfs(s.laws, { m, q, B, v }, 'T');
  console.log('  ── 求周期 T ──');
  console.log('     ', show(r2));
  check('T = 2πm/(qB)', r2.ok && near(r2.known.T, 2 * Math.PI * m / (q * B), 1e-9),
    r2.ok ? r2.known.T.toExponential(6) : '没走到');

  // 最反直觉的性质在真题语境下也成立
  const r3 = bfs(s.laws, { m, q, B, v: v * 2 }, 'T');
  check('速度翻倍，周期不变（真题语境下也成立）',
    r2.ok && r3.ok && near(r3.known.T, r2.known.T, 1e-9),
    r2.ok && r3.ok ? `${r2.known.T.toExponential(6)} vs ${r3.known.T.toExponential(6)}` : '');
}

/* ═══════════════════════════════════════════════════════
   题三：2022·辽宁卷 15(1)
   两平行光滑导轨间距 L，abcd 区域有竖直向上匀强磁场 B。
   磁场外细金属杆 M 以 v0 向右运动，磁场内 N 静止。
   两杆质量均 m，导轨间电阻均 R。求 M 刚进入磁场时受到的安培力 F。
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 题三：2022·辽宁卷 15(1)（安培力）═══');
const Q3 = '两平行光滑长直金属导轨水平放置，间距为L。abcd区域有匀强磁场，磁感应强度大小为B，方向竖直向上。初始时刻，磁场外的细金属杆M以初速度v0向右运动，磁场内的细金属杆N处于静止状态。两金属杆与导轨接触良好且运动过程中始终与导轨垂直。两杆的质量均为m，在导轨间的电阻均为R。求M刚进入磁场时受到的安培力F的大小和方向。';
{
  const s = segment(Q3);
  console.log('  术语：', s.terms.map(t => t.word + '→' + t.term).join(' | '));
  console.log('  法则组：', s.laws.length, '条');

  check('认出「安培力」', s.terms.some(t => t.term === 'ampere_force'));
  check('认出「金属杆」（切割磁感线的另一种说法）',
    s.terms.some(t => t.term === 'conducting_rod'));

  // 代入：B=1 L=1 m=0.1 R=1 v0=10
  const B = 1, L = 1, m = 0.1, R = 1, v0 = 10;

  /* ── 句式义原：identical_elements ──
     「两杆的电阻均为R」不是参数抽取问题，是一个语义单元：几个元件 + 同一个值 + 同一个回路。
     它在义原层有落点（identical_elements 概念 + phys_series_identical 法则），
     segment 只负责「题面哪种写法会激活它」，产出和其他术语一样进 terms、带同样的 laws。
     没有第二条通路 —— 这就是为什么不再写外面的 extractTopology。 */
  const idt = s.terms.find(t => t.identical);
  console.log('  ── 句式义原 ──');
  console.log('     ', idt ? idt.word + '：' + JSON.stringify(idt.identical) : '（未激活）');
  console.log('     改名声明：', JSON.stringify(s.rename));
  check('激活「相同元件」（两杆…均为…）', !!idt && idt.term === 'identical_elements');
  check('元件个数 n = 2', s.params.n === 2, String(s.params.n));
  check('优先取电路量 R，不取质量 m', idt && idt.identical.qty === 'R',
    idt ? '取到 ' + idt.identical.qty + '（候选 ' + idt.identical.all.join(',') + '）' : '');
  check('「在导轨间的电阻」认出串联', s.terms.some(t => t.term === 'series_circuit'));
  check('串联法则进法则组', s.laws.includes('phys_series_identical'));
  check('题面的 R 被声明为单个元件 R1（回路总量留给法则算）',
    s.rename.R === 'R1', JSON.stringify(s.rename));

  /* 不合并会怎样：只给 R，法则组里两条 identical 法则都缺 n*R1 的另一半，
     BFS 拿单个 R 当回路总电阻往下算，静默得 10N（应为 5N）。 */
  const bad = bfs(s.laws, { B, L, m, R, v0, theta: 90 }, 'F', 4000, { alias: s.alias });
  console.log('  ── 直接拿单个 R 当回路总量 ──');
  console.log('     ', show(bad));
  /* 这一条是**对照**不是缺口：证明不合并确实会算错。
     引擎拿到单个 R 当回路总量，得 10 N（正确 5 N），全程无异常。
     它存在的意义是说明下一步必须做 —— 而不是「这里有个已知问题」。 */
  check('对照：不合并就会静默算出 10 N（应为 5 N）',
    bad.ok && near(bad.known.F, 10, 1e-9),
    bad.ok ? `${bad.known.F} N，无任何报错` : '没走到');

  /* 走义原自己的路：rename 把 R 变成 R1 → phys_series_identical 算 Rtot = n*R1
     → IDENT 把 Rtot 递给欧姆定律的 R → E=BLv → I=E/R → F=BIL */
  const r = bfs(s.laws, { n: s.params.n, B, L, m, R, v0, theta: 90 }, 'F', 4000, { rename: s.rename, alias: s.alias });
  console.log('  ── 走义原：Rtot = n*R1 由法则算 ──');
  console.log('     ', show(r));
  check('F = 5 N（BIL，I 用 Rtot=2Ω）', r.ok && near(r.known.F, 5, 1e-9),
    r.ok ? r.known.F : '没走到');
  check('中间量 Rtot = 2Ω', r.ok && near(r.known.Rtot, 2, 1e-9), r.ok ? r.known.Rtot : '没走到');

  /* ── 句式义原的边界：不激活 / 并联 / 没有结构词 ── */
  const sQ1 = segment('匀强磁场的磁感应强度大小为B、方向竖直向下，宽为d的U型长直金属导轨水平放置，导轨左端接阻值为R的电阻。质量为m的导体棒在导轨上以初速度v0开始运动。');
  check('题一（单根棒接电阻）不激活相同元件 —— 没有「N个…均为」',
    !sQ1.terms.some(t => t.identical) && !Object.keys(sQ1.rename).length);

  const sPar = segment('两个相同电阻R并联接入电路，求总电阻。');
  check('并联：激活相同元件，n = 2',
    sPar.params.n === 2 && sPar.terms.some(t => t.identical));
  check('并联：走 phys_parallel_identical 不走串联那条',
    sPar.laws.includes('phys_parallel_identical') && !sPar.laws.includes('phys_series_identical'));
  {
    const rp = bfs(sPar.laws, { n: sPar.params.n, R: 4 }, 'Rtot', 4000, { rename: sPar.rename });
    check('并联：Rtot = R/2 = 2Ω', rp.ok && near(rp.known.Rtot, 2, 1e-9), rp.ok ? rp.known.Rtot : '没走到');
  }

  const sSer = segment('三只阻值均为R的电阻串联，求总电阻。');
  {
    const rs = bfs(sSer.laws, { n: sSer.params.n, R: 3 }, 'Rtot', 4000, { rename: sSer.rename });
    check('三只串联：Rtot = 3R = 9Ω', rs.ok && near(rs.known.Rtot, 9, 1e-9), rs.ok ? rs.known.Rtot : '没走到');
  }

  /* 没有结构词就必须算不出来。两条 identical 法则都挂在 identical_elements 上的话，
     这里 BFS 会随便挑一条算出 2R 或 R/2 —— 正是 R-P52⑤ 那种静默出错数。 */
  const sUnk = segment('两根电阻均为R的导线，求总电阻。');
  check('没有串/并联结构词：相同元件激活但拓扑缺失', sUnk.terms.some(t => t.identical)
    && !sUnk.terms.some(t => t.term === 'series_circuit' || t.term === 'parallel_circuit'));
  check('没有结构词时两条合并法则都不进法则组 —— 算不出来而不是猜',
    !sUnk.laws.includes('phys_series_identical') && !sUnk.laws.includes('phys_parallel_identical'),
    sUnk.laws.filter(l => /identical/.test(l)).join(',') || '（无）');
  {
    const ru = bfs(sUnk.laws, { R: 4 }, 'Rtot', 2000, { rename: sUnk.rename });
    check('没有结构词：BFS 求不出 Rtot', !ru.ok);
  }
}

/* ═══════════════════════════════════════════════════════
   汇总
   ═══════════════════════════════════════════════════════ */
console.log('\n═══ 电磁真题：通过 ' + pass + ' / 失败 ' + fail + ' / 缺口 ' + gap + ' ═══');
if (gap) console.log('缺口是这轮实测的目的 —— 它们比通过项有用。');
process.exit(fail ? 1 : 0);
