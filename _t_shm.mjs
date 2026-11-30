/**
 * 机械振动第二批：受迫振动与共振 + 简谐运动的速度。
 *
 * 这块的危险不在符号（振动是自己的域，T/A/ω 本来就该共用），
 * 而在**一条本来对的公式被搬到不对的语境里**：
 *   受迫振动稳定后的周期是驱动力周期，不是 2π√(m/k)。
 *   把 phys_shm_period 带进受迫题，算得出、数值有限、ok:true —— 但那是错的。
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

console.log('\n═══ 题一：弹簧振子求最大速度（振幅 + 周期，没有 m/k）═══');
{
  /* 手算：ω = 2π/T = 2π/0.4 = 15.708，v_max = Aω = 0.05 × 15.708 = 0.7854 m/s */
  const STEM = '一弹簧振子的振幅为5cm，周期为0.4s，求振子的最大速度。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出简谐运动', s.terms.some(t => t.term === 'simple_harmonic_motion'));
  check('「振幅为 5cm」抽成 A=0.05（cm→m）', near(s.params.A, 0.05, 1e-9), String(s.params.A));
  check('「周期为 0.4s」抽成 T=0.4', near(s.params.T, 0.4, 1e-9), String(s.params.T));
  check('简谐题挂上了 phys_shm_v_t', s.laws.includes('phys_shm_v_t'), s.laws.join(','));
  /* 关键：v_max = Aω 里的 ω 没有自己的法则，得靠通解 T=2π/ω 过来 */
  check('简谐题挂上了 phys_circ_period（ω 的来路）', s.laws.includes('phys_circ_period'));

  const r = bfs(s.laws, { ...s.params }, 'v_max', 3000, { alias: s.alias });
  console.log('     求 v_max:', show(r));
  const want = 0.05 * 2 * Math.PI / 0.4;
  check('v_max = A·2π/T = 0.7854 m/s', r.ok && near(r.known.v_max, want, 1e-9),
    r.ok ? `${r.known.v_max} m/s` : '没走到');
}

console.log('\n═══ 题二：弹簧振子给 m/k 求最大速度（走 ω=√(k/m)）═══');
{
  /* 手算：ω = √(k/m) = √(10/0.1) = 10，v_max = Aω = 0.02 × 10 = 0.2 m/s */
  const STEM = '一水平弹簧振子，振子质量0.1kg，弹簧劲度系数10N/m，振幅2cm，求振子的最大速度。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('「振幅 2cm」→ A=0.02', near(s.params.A, 0.02, 1e-9), String(s.params.A));
  const r = bfs(s.laws, { ...s.params }, 'v_max', 3000, { alias: s.alias });
  console.log('     求 v_max:', show(r));
  check('v_max = A√(k/m) = 0.2 m/s', r.ok && near(r.known.v_max, 0.2, 1e-9),
    r.ok ? `${r.known.v_max} m/s` : '没走到');
}

console.log('\n═══ 题三：受迫振动 —— 稳定后频率是驱动力频率，不是固有频率 ═══');
{
  /* 手算：f_稳 = f_驱 = 5 Hz。固有频率 3 Hz 是干扰项。 */
  const STEM = '一个弹簧振子做受迫振动，驱动力频率为5Hz，系统的固有频率为3Hz，求振动稳定后的频率。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));
  console.log('  laws:', s.laws.join(','));

  check('认出受迫振动', s.terms.some(t => t.term === 'forced_vibration'));
  check('「驱动力频率 5Hz」→ f_drive=5', near(s.params.f_drive, 5, 1e-9), String(s.params.f_drive));
  check('「固有频率 3Hz」→ f_nat=3', near(s.params.f_nat, 3, 1e-9), String(s.params.f_nat));
  /* 关键断言：受迫振动题绝不能挂 phys_shm_period ——
     稳定后的周期是 1/5=0.2s，而 2π√(m/k) 在受迫语境里不成立。 */
  check('受迫振动题没挂 phys_shm_period（notWith 生效）',
    !s.laws.includes('phys_shm_period'), s.laws.join(','));
  check('受迫振动题没挂 phys_shm_x_t（振幅不是简谐振幅）',
    !s.laws.includes('phys_shm_x_t'), s.laws.join(','));

  const r = bfs(s.laws, { ...s.params }, 'f_steady', 3000, { alias: s.alias });
  console.log('     求 f_steady:', show(r));
  check('f_稳 = f_驱 = 5 Hz（不是固有频率 3）',
    r.ok && near(r.known.f_steady, 5, 1e-9),
    r.ok ? `${r.known.f_steady} Hz` : '没走到');
  /* 反证：如果误用固有频率，会得到 3 */
  check('结果确实不是 f_nat（3 Hz）', r.ok && !near(r.known.f_steady, 3, 1e-6),
    r.ok ? String(r.known.f_steady) : '没走到');
}

console.log('\n═══ 题四：单摆求周期 ═══');
{
  /* 手算：T = 2π√(L/g) = 2π√(1/9.8) = 2.0071 s */
  const STEM = '一单摆的摆长为1m，取g=9.8m/s²，求单摆的周期。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出单摆', s.terms.some(t => t.term === 'simple_harmonic_motion'));
  check('单摆挂上 phys_pendulum_period', s.laws.includes('phys_pendulum_period'));
  const r = bfs(s.laws, { ...s.params }, 'T', 3000, { alias: s.alias });
  console.log('     求 T:', show(r));
  check('T = 2π√(L/g) = 2.0071 s', r.ok && near(r.known.T, 2 * Math.PI * Math.sqrt(1 / 9.8), 1e-9),
    r.ok ? `${r.known.T} s` : '没走到');
}

console.log('\n═══ 题五：只给频率求周期（freq → T 的口必须通）═══');
{
  const STEM = '某振动系统的频率为5Hz，求它的周期。';
  const s = segment(STEM);
  console.log('  params:', JSON.stringify(s.params));

  check('「频率 5Hz」→ freq=5（不是裸 f，裸 f 是摩擦力）', near(s.params.freq, 5, 1e-9),
    JSON.stringify(s.params));
  check('没有误抽成 f（摩擦力符号）', !('f' in s.params), JSON.stringify(s.params));

  const r = calcPhys('phys_circ_period', { freq: 5 });
  console.log('     phys_circ_period 给 freq=5 →', r.ok ? r.value : r.reason);
  check('T = 1/f = 0.2 s', r.ok && near(r.value, 0.2, 1e-9), r.ok ? String(r.value) : '');
  /* 三个口互通：freq → omega → 也能回去 */
  /* 反方向：给 T=0.2 出 omega —— ω=2π/T=31.416 */
  const r2 = calcPhys('phys_circ_period', { T: 0.2 });
  check('omega = 2π/T = 31.416', r2.ok && Math.abs(r2.value - 2*Math.PI/0.2) < 1e-9,
    r2.ok ? String(r2.value) : r2.reason);
}

console.log('\n═══ 题六：共振 —— 定性，算不出振幅也不该硬算 ═══');
{
  const STEM = '当驱动力的频率等于系统的固有频率时，受迫振动的振幅达到最大，这种现象叫做共振。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出共振（归到受迫振动）', s.terms.some(t => t.term === 'forced_vibration'));
  /* 共振没有振幅公式 —— 振幅由阻尼定，而题面从给不出阻尼数值。
     所以共振题只该拿到 phys_forced_steady，不该有能算振幅的法则。 */
  const ampLaws = s.laws.filter(l => {
    const e = ENT[l + '|' + (ENT[l] ? '' : '')] || Object.entries(ENT).find(([k]) => k.split('|')[0] === l)?.[1];
    return e && e.calc && ('A' in (e.symbols || {}) || 'amplitude' in (e.symbols || {}));
  });
  check('共振题没有能算振幅的法则（振幅由阻尼定，无公式）',
    ampLaws.length === 0, ampLaws.join(','));
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
