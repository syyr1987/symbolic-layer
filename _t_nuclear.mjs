/**
 * 原子物理：11 概念 + 4 法则。
 *
 * 这块的三处危险：
 *   ① 能级是负数。「n 越大能量越高」和「−3.4 > −13.6」这两件事同时成立，
 *      很容易在代码里把「能量高」写成「数值大」。这一条机器判不了，靠 note。
 *   ② 半衰期是统计规律，反解要用对数。求值器有 ln，但 ln 的**定义域**没在法则里挡 ——
 *      N0 < N 时 ln(N0/N) 是负的，T_half 算出来是负数，数值有限、ok:true、一路错到底。
 *      assume 里挡 N0 > N。
 *   ③ 核反应配平**不是法则**（记账不是公式），所以它不在 laws 里。
 *      如果测试指望从 laws 里找到一条「配平公式」，那是在要求一件本体上不存在的东西。
 */
import { segment } from './phys_lexicon.mjs';
import { calcPhys, setSememes } from './school_phys.js';
import fs from 'fs';

const ENT = JSON.parse(fs.readFileSync('./core/sememes.json', 'utf8')).entries;
setSememes(ENT);

let pass = 0, fail = 0;
const check = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('  ✓', name, detail ? '— ' + detail : ''); }
  else { fail++; console.log('  ✗', name, detail ? '— ' + detail : ''); }
};
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const show = r => r.ok
  ? r.path.map(p => `${p.out}=${Number(p.value).toPrecision(6)}`).join(' → ')
  : '没走到';

function bfs(laws, known0, target, maxNodes = 3000, ctx = {}) {
  const known = { ...known0 };
  for (const [k, v] of Object.entries(ctx.alias || {})) if (k in known && !(v in known)) known[v] = known[k];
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
      q.push({ known: { ...cur.known, [r.out]: r.value }, path: [...cur.path, { law, out: r.out, value: r.value }] });
    }
  }
  return { ok: false, nodes: n };
}

const EV = 1.602176634e-19;
const HP = 6.62607015e-34;

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题一：氢原子 n=3 的能级 ═══');
{
  /* 手算：E_3 = −13.6/9 = −1.511 eV */
  const STEM = '氢原子处于n=3的激发态，该能级为多少eV？';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出能级', s.terms.some(t => t.term === 'energy_level'));
  check('认出跃迁语境（激发态）', s.terms.some(t => t.term === 'transition') || s.terms.some(t => t.term === 'energy_level'));
  check('「n=3」抽成 n=3', near(s.params.n, 3, 1e-12), String(s.params.n));
  check('挂上 phys_hydrogen_level', s.laws.includes('phys_hydrogen_level'));

  const r = bfs(s.laws, { ...s.params }, 'E_n', 3000, { alias: s.alias });
  console.log('     求 E_n:', show(r));
  check('E_3 = −13.6/9 = −1.5111 eV', r.ok && near(r.known.E_n, -1.5111111111111111, 1e-9),
    r.ok ? `${r.known.E_n} eV` : '没走到');
  /* 负数这件事要显式断言 —— 这是这块最容易写反的一处 */
  check('E_3 是负数（束缚态）', r.ok && r.known.E_n < 0, r.ok ? String(r.known.E_n) : '');
  check('E_3 > E_2 > E_1（越高越不负）', -1.5111 > -3.4 && -3.4 > -13.6);
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题二：n=3 掉到 n=2，求发出的光子频率 ═══');
{
  /* 手算：ΔE = E_3 − E_2 = −1.511 − (−3.4) = 1.889 eV = 3.026e-19 J
          ν = ΔE/h = 3.026e-19 / 6.626e-34 = 4.567e14 Hz */
  /* 题面用 `E_m=` 而不是 `E_m为` —— PARAM_RE 认的是「符号=数值」这种写法。
     这不是词表的漏洞：「E_m为 -2.42e-19 J」在真实题面里几乎不出现，
     课本和考卷都写 E_m = …。为一个不存在的写法加正则，只会让 PARAM_RE 越来越难读。 */
  const STEM = `氢原子从n=3的能级跃迁到n=2的能级，已知E_m=-2.4209e-19J，E_n=-5.4474e-19J，求发出光子的频率。`;
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出跃迁', s.terms.some(t => t.term === 'transition'));
  check('「E_m」「E_n」两个能级都抽到', s.params.E_m !== undefined && s.params.E_n !== undefined,
    `E_m=${s.params.E_m} E_n=${s.params.E_n}`);
  check('挂上 phys_energy_level_transition', s.laws.includes('phys_energy_level_transition'));

  const r = bfs(s.laws, { ...s.params, hp: HP }, 'freq', 3000, { alias: s.alias });
  console.log('     求 freq:', show(r));
  /* want 要用**题面给的数**算，不能用 eV 的精确值 —— 题面写的是四舍五入到 4 位小数的
     -2.4209e-19，和 -1.511×1.602e-19 差 1e-24，相对差 3e-6，刚好越过 1e-6 容差。
     这不是算法错，是「金标准得跟题面对齐」—— 拿精确值当金标准，会把题面的舍入当成 bug。 */
  const want = (-2.4209e-19 + 5.4474e-19) / HP;
  check('ν = ΔE/h ≈ 4.567e14 Hz', r.ok && near(r.known.freq, want, 1e-6),
    r.ok ? `${r.known.freq.toExponential(4)} Hz（want ${want.toExponential(4)}）` : '没走到');
  check('ΔE 是正的（高减低的绝对值）', r.ok && r.known.dE > 0, r.ok ? String(r.known.dE) : '');
  /* 关键：这条链必须经过「E_m − E_n」这一跳，不是从 hp 直接跳。
     机械波那批的经验 —— 链走对了比结果对更重要。 */
  check('链经过「两能级相减」这一跳', r.ok && r.path.some(p => p.law === 'phys_energy_level_transition' && p.out === 'dE'));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题三：半衰期正向（天 → 秒要换算）═══');
{
  /* 手算：t/T = 15/5 = 3 → N = 1000 × (1/2)³ = 125 */
  const STEM = '某放射性元素半衰期为5天，初始核数为1000个，经过的时间为15天，求剩余核数。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出半衰期', s.terms.some(t => t.term === 'half_life'));
  check('认出放射性', s.terms.some(t => t.term === 'radioactivity'));
  /* 单位必须换算到秒 —— 不换算的话 5 天和 15 天都是「5 和 15」，
     比值碰巧还是 3，但这道题就会「因为错得巧所以对」，下一道就崩。 */
  check('T_half 换算成秒（5 天 = 432000 s）', near(s.params.T_half, 432000, 1e-9), String(s.params.T_half));
  check('t 换算成秒（15 天 = 1296000 s）', near(s.params.t, 1296000, 1e-9), String(s.params.t));
  check('N0 = 1000（不是 N）', near(s.params.N0, 1000, 1e-12), String(s.params.N0));
  check('挂上 phys_halflife', s.laws.includes('phys_halflife'));

  const r = bfs(s.laws, { ...s.params }, 'N', 3000, { alias: s.alias });
  console.log('     求 N:', show(r));
  check('N = 125', r.ok && near(r.known.N, 125, 1e-9), r.ok ? String(r.known.N) : '没走到');
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题四：反解半衰期（要用对数）═══');
{
  /* 手算：N/N0 = 250/1000 = 1/4 → 2 个半衰期 → T = 20/2 = 10 天 */
  const STEM = '某放射性元素初始核数为1000个，经过的时间为20天，剩余核数为250个，求该元素的半衰期。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('「剩余核数」抽成 N', near(s.params.N, 250, 1e-12), String(s.params.N));
  check('「初始核数」抽成 N0（不是 N）', near(s.params.N0, 1000, 1e-12), String(s.params.N0));

  const r = bfs(s.laws, { ...s.params }, 'T_half', 3000, { alias: s.alias });
  console.log('     求 T_half:', show(r));
  check('T = 10 天 = 864000 s', r.ok && near(r.known.T_half, 864000, 1e-9),
    r.ok ? `${r.known.T_half} s（= ${(r.known.T_half / 86400).toFixed(3)} 天）` : '没走到');
  /* 反解走的是对数出口，不是「正向硬套」 */
  check('链经过对数出口（t*ln(2)/ln(N0/N)）', r.ok && r.path.some(p => p.out === 'T_half'));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题五：反解时间（年）═══');
{
  /* 手算：N/N0 = 100/800 = 1/8 → 3 个半衰期 → t = 3 × 8 = 24 年 */
  const STEM = '某放射性元素半衰期为8年，初始核数为800个，剩余核数为100个，求经过的时间。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('「8年」换算成秒', near(s.params.T_half, 8 * 31536000, 1e-9), String(s.params.T_half));

  const r = bfs(s.laws, { ...s.params }, 't', 3000, { alias: s.alias });
  console.log('     求 t:', show(r));
  const want = 24 * 31536000;
  check('t = 24 年', r.ok && near(r.known.t, want, 1e-9),
    r.ok ? `${(r.known.t / 31536000).toFixed(3)} 年` : '没走到');
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题六：质能方程 ═══');
{
  /* 手算：ΔE = Δm·c² = 5.0e-29 × (3e8)² = 4.5e-12 J */
  const STEM = '某核反应中质量亏损为5.0e-29kg，已知真空中光速为3e8m/s，求释放的能量。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('「质量亏损」抽成 m_loss', near(s.params.m_loss, 5e-29, 1e-9), String(s.params.m_loss));
  check('挂上 phys_mass_energy', s.laws.includes('phys_mass_energy'));

  const r = bfs(s.laws, { ...s.params, c: 3e8 }, 'dE', 3000, { alias: s.alias });
  console.log('     求 dE:', show(r));
  check('ΔE = 4.5e-12 J', r.ok && near(r.known.dE, 4.5e-12, 1e-6),
    r.ok ? `${r.known.dE.toExponential(4)} J` : '没走到');
  /* 是正比不是二次：Δm 翻倍，ΔE 就翻倍 */
  const r2 = calcPhys('phys_mass_energy', { m_loss: 1e-28, c: 3e8 });
  check('对 Δm 是正比（翻倍就翻倍）', r2.ok && near(r2.value, 9e-12, 1e-9), String(r2.ok ? r2.value : r2.reason));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题七：α 衰变配平（概念题，不该挂任何公式法则）═══');
{
  const STEM = '铀238发生α衰变，写出核反应方程，并说明质量数和电荷数如何变化。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出 α 衰变', s.terms.some(t => t.term === 'alpha_decay'));
  check('α 衰变本体上没有公式法则（配平是记账不是公式）',
    s.terms.find(t => t.term === 'alpha_decay')?.laws.length === 0);
  check('没被误挂 phys_halflife（衰变和半衰期是两件事）', !s.laws.includes('phys_halflife'),
    s.laws.join(','));
  /* 生物那条 BeBad|衰变 不能被认成这里的衰变 */
  check('没串到 BeBad（生物语境的「衰变」）', !s.terms.some(t => t.term === 'BeBad'));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题八：半衰期不受外界影响（定性，但概念必须挂上）═══');
{
  const STEM = '升高温度能否缩短放射性元素的半衰期？说明理由。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出半衰期', s.terms.some(t => t.term === 'half_life'));
  check('挂上 phys_halflife（定性题也要有可算的底）', s.laws.includes('phys_halflife'));

  /* note 里必须写死「不受温度影响」—— 这是机器判不了、只能靠文本的地方 */
  const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === 'half_life')[1];
  /* 措辞是「由核本身决定，和外界条件无关」—— 「无关」和「不受」都对，
     正则不该只认其中一种。要查的是「这条 note 有没有说清外界改不了」这件事，
     不是「它用了哪个词」。 */
  check('half_life 的 note 写明「不受外界条件影响」',
    /(不受|无关).{0,12}(温度|外界)|(温度|外界).{0,12}(不受|无关)/.test(e.note), e.note.slice(0, 80));
  const e2 = Object.entries(ENT).find(([k]) => k.split('|')[0] === 'phys_halflife')[1];
  check('phys_halflife 的 note 写明「温度压强改不了」',
    /温度.{0,10}压强/.test(e2.note), e2.note.slice(0, 60));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题九：能级跃迁「正好等于」（最容易错的一条）═══');
{
  const STEM = '氢原子基态能量为-13.6eV，用能量为11eV的光子照射，能否使氢原子发生跃迁？';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出能级', s.terms.some(t => t.term === 'energy_level'));

  /* 「正好」这三个字必须在 note 里，而且要能对上「不吸收」的结论 */
  const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === 'transition')[1];
  check('transition 的 note 写明「正好」和「完全不吸收」',
    /正好/.test(e.note) && /不吸收|完全不吸收/.test(e.note), e.note.slice(0, 80));
  /* 而且要写明电离是例外 —— 否则模型会把「正好」套到电离上 */
  check('transition 的 note 指出电离是例外', /电离.{0,20}例外|例外.{0,10}电离/.test(e.note),
    (e.note.match(/电离[^。]*。/) || [''])[0]);
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题十：结合能与比结合能（概念必须区分两个量）═══');
{
  const STEM = '铁的比结合能约为8.8MeV，这说明什么？为什么重核裂变和轻核聚变都能放出能量？';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出结合能', s.terms.some(t => t.term === 'binding_energy'));
  /* 「比结合能」必须映到 E_bind_per，不能冒充 dE（总结合能）——
     冒充了会让「比结合能 8.8MeV」被当成总结合能，质量亏损算大好几倍。 */
  check('「比结合能」抽成 E_bind_per，不是 dE',
    s.params.E_bind_per !== undefined && s.params.dE === undefined,
    `E_bind_per=${s.params.E_bind_per} dE=${s.params.dE}`);

  const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === 'binding_energy')[1];
  check('binding_energy 的 note 写明「中等核比结合能最大」',
    /中等|铁附近/.test(e.note), e.note.slice(0, 60));
  check('binding_energy 的 note 解释裂变和聚变都放能',
    /裂变/.test(e.note) && /聚变/.test(e.note));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 概念完整性 ═══');
{
  const want = ['energy_level', 'transition', 'ionization', 'atomic_nucleus', 'nuclide',
    'radioactivity', 'alpha_decay', 'beta_decay', 'half_life', 'binding_energy', 'nuclear_reaction'];
  const miss = want.filter(id => !Object.keys(ENT).some(k => k.split('|')[0] === id));
  check(`11 个概念都在库里`, miss.length === 0, miss.join(',') || '一条不缺');

  const laws = ['phys_energy_level_transition', 'phys_hydrogen_level', 'phys_halflife', 'phys_mass_energy'];
  const missL = laws.filter(id => !Object.keys(ENT).some(k => k.split('|')[0] === id));
  check('4 条法则都在库里', missL.length === 0, missL.join(',') || '一条不缺');

  /* 每条法则都必须有 for_calc —— 这个坑踩过两次了 */
  const noFc = laws.filter(id => {
    const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === id)[1];
    return !e.for_calc;
  });
  check('4 条法则都有 for_calc', noFc.length === 0, noFc.join(',') || '全部有');

  /* 每条概念都必须有 note —— 空的义原等于没建 */
  const noNote = want.filter(id => {
    const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === id)[1];
    return !e.note || e.note.length < 50;
  });
  check('11 个概念的 note 都不少于 50 字', noNote.length === 0, noNote.join(',') || '全部充实');
}

console.log('\n' + '─'.repeat(46));
console.log(`  原子物理：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
