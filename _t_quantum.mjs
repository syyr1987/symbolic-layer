/**
 * 光量子实测（选必三 第四章）
 *
 * 这一批的重点不是「公式能不能算」—— 光量子的公式比几何光学还简单，
 * 全是单项代数。重点是三件语义层才管得住的事：
 *
 *   ① 符号换名对不对：h→hp、e→qe、Ek→Ekmax、ν→freq
 *      课本符号和引擎符号撞了五个，任何一个漏换都是静默串号（R-P42/R-P55）
 *
 *   ② 语境映射对不对：题面写 h，法则要 hp —— 但这个映射只能由「普朗克常量」
 *      或「光电效应」这类语境给，不能全局（h 在力学里是高度）
 *
 *   ③ 词表粒度对不对：「最大初动能」里的「动能」不是动能定理那个动能，
 *      「光的波长」不是机械波波长。这两条原来都会把无关法则带进候选。
 *
 * 已知缺口记在题五：hν < W0 时式子照样算出负动能，物理上不发生光电效应。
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
const show = (r) => r.ok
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

const h = 6.63e-34, c = 3e8, qe = 1.6e-19;

console.log('\n═══ 题一：光电效应方程 + 截止频率 ═══');
{
  /* 手算：Ekmax = hν − W0 = 6.63e-34×5e14 − 2e-19 = 3.315e-19 − 2e-19 = 1.315e-19 J
           νc = W0/h = 2e-19/6.63e-34 = 3.0166e14 Hz */
  const STEM = '用频率为ν=5×10¹⁴Hz的光照射某金属，该金属的逸出功W0=2×10⁻¹⁹J，普朗克常量h=6.63×10⁻³⁴J·s。求光电子的最大初动能和该金属的截止频率。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));
  console.log('  params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));

  check('认出光电效应', s.terms.some(t => t.term === 'photoelectric_effect'));
  check('认出普朗克常量（语境声明类）', s.terms.some(t => t.term === 'planck_constant'));
  check('「普朗克常量」给出 alias h → hp', s.alias.h === 'hp', JSON.stringify(s.alias));
  check('「频率ν」给出 alias nu → freq', s.alias.nu === 'freq');
  check('ν 抽成 nu=5e14', s.params.nu === 5e14, String(s.params.nu));
  check('h 抽成 6.63e-34', near(s.params.h, h, 1e-12));
  check('W0 抽成 2e-19', near(s.params.W0, 2e-19, 1e-12));
  check('「最大初动能」没把动能定理带进来（phys_kinetic_energy 不在）',
    !s.laws.includes('phys_kinetic_energy'), s.laws.filter(l => /kinetic/.test(l)).join(',') || '干净');
  check('「频率」没把机械波波速带进来（phys_wave_speed 不在）',
    !s.laws.includes('phys_wave_speed'));

  const r1 = bfs(s.laws, { ...s.params }, 'Ekmax', 3000, { alias: s.alias });
  console.log('     求 Ekmax:', show(r1));
  check('Ekmax = 1.315e-19 J', r1.ok && near(r1.known.Ekmax, 1.315e-19, 1e-9),
    r1.ok ? r1.known.Ekmax : '没走到');

  const r2 = bfs(s.laws, { ...s.params }, 'nu_c', 3000, { alias: s.alias });
  console.log('     求 νc:', show(r2));
  check('νc = 3.0166e14 Hz', r2.ok && near(r2.known.nu_c, 2e-19 / 6.63e-34, 1e-9),
    r2.ok ? r2.known.nu_c : '没走到');
}

console.log('\n═══ 题二：遏止电压 ═══');
{
  /* 接题一：Uc = Ekmax/qe = 1.315e-19/1.6e-19 = 0.821875 V
     链条要跨三步：hν → Ekmax → Uc */
  const STEM = '用频率ν=5×10¹⁴Hz的光照射逸出功W0=2×10⁻¹⁹J的金属，普朗克常量h=6.63×10⁻³⁴J·s，电子电荷量e=1.6×10⁻¹⁹C。求遏止电压。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));

  check('电子电荷 e 抽成 1.6e-19（不换算，原样进）', near(s.params.e, 1.6e-19, 1e-12), String(s.params.e));
  check('遏止电压法则在候选里', s.laws.includes('phys_stopping_voltage'));

  /* qe 要显式给：题面写的是 e，而 e 是自然对数底（R-P42），
     不能靠 alias 把 e 映射成 qe —— 那会让所有含 e 的式子都串。
     这一步是人给的声明，写在测试里而不是写进词表。 */
  const r = bfs(s.laws, { ...s.params, qe }, 'Uc', 3000, { alias: s.alias });
  console.log('     求 Uc:', show(r));
  check('Uc = 0.8219 V', r.ok && near(r.known.Uc, 1.315e-19 / 1.6e-19, 1e-9),
    r.ok ? r.known.Uc : '没走到');
}

console.log('\n═══ 题三：德布罗意波长（m、v → p → λ）═══');
{
  /* 手算：p = mv = 9.11e-31×1e7 = 9.11e-24
           λ = h/p = 6.63e-34/9.11e-24 = 7.2777e-11 m */
  const STEM = '电子质量m=9.11×10⁻³¹kg，以速度v=1×10⁷m/s运动，普朗克常量h=6.63×10⁻³⁴J·s。求电子的德布罗意波长。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出物质波', s.terms.some(t => t.term === 'matter_wave'));
  check('动量法则挂在物质波下（m、v → p 的中转）', s.laws.includes('phys_momentum'));

  const r = bfs(s.laws, { ...s.params }, 'lambda', 3000, { alias: s.alias });
  console.log('     求 λ:', show(r));
  check('λ = 7.2777e-11 m', r.ok && near(r.known.lambda, 6.63e-34 / (9.11e-31 * 1e7), 1e-9),
    r.ok ? r.known.lambda : '没走到');
}

console.log('\n═══ 题四：光子能量（波长式）═══');
{
  /* 手算：E = hc/λ = 6.63e-34×3e8/4e-7 = 4.9725e-19 J
     注意 λ=400nm 要换算成 4e-7 m，不换算会小 10⁹ 倍 */
  const STEM = '波长λ=400nm的光子，普朗克常量h=6.63×10⁻³⁴J·s，真空中光速c=3×10⁸m/s。求该光子的能量。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('400nm 换算成 4e-7 m', near(s.params.lambda, 4e-7, 1e-9), String(s.params.lambda));
  check('光子题没带进机械波波速（notWith 生效）', !s.laws.includes('phys_wave_speed'));

  const r = bfs(s.laws, { ...s.params }, 'E_ph', 3000, { alias: s.alias });
  console.log('     求 E_ph:', show(r));
  check('E = 4.9725e-19 J', r.ok && near(r.known.E_ph, 4.9725e-19, 1e-9),
    r.ok ? r.known.E_ph : '没走到');
}

console.log('\n═══ 题五：hν < W0 —— 已知缺口 ═══');
{
  /* 题面：用 1e14 Hz 的光照逸出功 2e-19 J 的金属，问能否发生光电效应。
     物理上不能（ν < νc = 3.02e14）。但 phys_photoelectric 会算出
     Ekmax = 6.63e-34×1e14 − 2e-19 = −1.337e-19，ok:true、无警告。

     这和 R-P55⑥ 全反射的「密→疏」是同一类：**前提写在义原 note 里，
     机器判不了**。公式只给数值关系，前提要另建。

     这一条记的是当前事实，不是期望行为。等「能否发生」建成机器可判的形式后，
     要改成「ν < νc 时 Ekmax 不应给出」。 */
  const STEM = '用频率ν=1×10¹⁴Hz的光照射逸出功W0=2×10⁻¹⁹J的金属，普朗克常量h=6.63×10⁻³⁴J·s。能否发生光电效应？';
  const s = segment(STEM);
  const r = bfs(s.laws, { ...s.params }, 'Ekmax', 3000, { alias: s.alias });
  console.log('     求 Ekmax:', show(r));

  check('hν < W0 时 BFS 走不到 Ekmax（前提在入口挡住）', !r.ok, show(r));

  /* 直接调，看挡住它的是哪一条 —— 「走不到」可能因为缺符号，也可能因为前提不成立，
     这两件事必须分清：前者是没建成，后者是建成了在拦。 */
  const direct = calcPhys('phys_photoelectric', { hp: 6.63e-34, freq: 1e14, W0: 2e-19 });
  check('挡它的是前提（hν ≥ W0），不是缺符号',
    !direct.ok && /前提不成立/.test(String(direct.reason)),
    direct.ok ? `仍算出 ${direct.value}` : direct.reason);

  /* 反过来验：前提不该误伤「求 W0」—— W0 是待求量，前提里含它，判不了，
     物理上也不需要判（给了 ν 和 Ekmax 就够）。 */
  const rw = calcPhys('phys_photoelectric',
    { hp: 6.63e-34, freq: 5e14, Ekmax: 6.63e-34 * 5e14 - 2e-19 });
  check('求 W0 不被阈值前提误伤', rw.ok && near(rw.value, 2e-19, 1e-9),
    rw.ok ? `${rw.value} J` : rw.reason);

  /* 引擎能算的只有截止频率本身 —— 判据是「人拿 ν 和 νc 比」，不是引擎自动判 */
  const rc = bfs(s.laws, { ...s.params }, 'nu_c', 3000, { alias: s.alias });
  check('但截止频率算得出来，判据可用（ν=1e14 < νc=3.02e14）',
    rc.ok && rc.known.nu_c > 1e14,
    rc.ok ? `νc=${rc.known.nu_c.toPrecision(6)} Hz` : '没走到');
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
