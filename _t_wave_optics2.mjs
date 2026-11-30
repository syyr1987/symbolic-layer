/**
 * 波动光学第二批：单缝衍射 + 光的偏振。
 *
 * 单缝和双缝最容易混的地方：**条纹间距是否相等**。
 * 双缝等间距（Δy = Lλ/d 与 k 无关）；单缝中央最宽、两侧渐窄。
 * 所以单缝题绝不能带进 phys_fringe_spacing —— 那是给一个不成立的公式开了一条路。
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

console.log('\n═══ 题一：单缝中央明纹宽度 ═══');
{
  /* 手算：w = 2Lλ/a = 2 × 1 × 5e-7 / 1e-4 = 1e-2 m */
  const STEM = '用波长λ=500nm的平行光垂直照射单缝，单缝宽度为0.1mm，单缝到屏的距离为1m。求中央明纹宽度。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));
  console.log('  laws:', s.laws.join(','));

  check('认出单缝衍射', s.terms.some(t => t.term === 'single_slit_diffraction'));
  check('「单缝宽度为0.1mm」抽成 a_slit', near(s.params.a_slit, 1e-4, 1e-9), String(s.params.a_slit));
  check('「单缝到屏的距离为1m」抽成 L_screen', near(s.params.L_screen, 1, 1e-9), String(s.params.L_screen));
  /* 关键断言：单缝题不能带进双缝条纹间距公式 —— 单缝条纹不等间距，那个公式不成立。 */
  check('没带进 phys_fringe_spacing（单缝条纹不等间距）',
    !s.laws.includes('phys_fringe_spacing'), s.laws.join(','));
  check('没带进机械波波速', !s.laws.includes('phys_wave_speed'));

  const r = bfs(s.laws, { ...s.params }, 'w_central', 3000, { alias: s.alias });
  console.log('     求 w_central:', show(r));
  check('w = 2Lλ/a = 1cm', r.ok && near(r.known.w_central, 0.01, 1e-9),
    r.ok ? `${r.known.w_central} m` : '没走到');
}

console.log('\n═══ 题二：单缝第 2 级暗纹衍射角 ═══');
{
  /* 手算：sinθ = 2λ/a = 2×5e-7/1e-4 = 0.01 → θ = asin(0.01) */
  const STEM = '单缝宽a=0.1mm，用波长500nm的单色光垂直照射。求第2级暗纹的衍射角。';
  const s = segment(STEM);
  console.log('  params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));
  check('「波长500nm」抽成 lambda（无「为」也认）', near(s.params.lambda, 5e-7, 1e-9), String(s.params.lambda));

  const r = bfs(s.laws, { ...s.params, k_order: 2 }, 'theta_diff', 3000, { alias: s.alias });
  console.log('     求 theta_diff:', show(r));
  const want = Math.asin(0.01) * 180 / Math.PI;
  check('sinθ = 2λ/a = 0.01，θ = asin(0.01)', r.ok && near(r.known.theta_diff, want, 1e-9),
    r.ok ? `${r.known.theta_diff}°` : '没走到');
}

console.log('\n═══ 题三：马吕斯定律 ═══');
{
  /* 手算：I = I0 cos²60° = 1 × 0.25 = 0.25 */
  const STEM = '自然光通过两个偏振片，两偏振片的偏振化方向之间的夹角为60°。求通过第二个偏振片后的光强与通过第一个后的光强之比。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出偏振', s.terms.some(t => t.term === 'polarization'));
  check('「夹角为60°」抽成 theta_pol', near(s.params.theta_pol, 60, 1e-9), String(s.params.theta_pol));

  const r = bfs(s.laws, { ...s.params, I0_int: 1 }, 'I_int', 3000, { alias: s.alias });
  console.log('     求 I_int:', show(r));
  check('I = I0cos²60° = 0.25', r.ok && near(r.known.I_int, 0.25, 1e-9),
    r.ok ? `${r.known.I_int}` : '没走到');
}

console.log('\n═══ 题四：偏振的两个端点（对照，不是特例） ═══');
{
  /* θ=0 全透、θ=90 全消 —— 这是 cos² 的自然端点，不是两条额外法则。 */
  const r0 = calcPhys('phys_malus', { I0_int: 1, theta_pol: 0 });
  const r90 = calcPhys('phys_malus', { I0_int: 1, theta_pol: 90 });
  check('θ=0 全透（I=I0）', r0.ok && near(r0.value, 1, 1e-12), r0.ok ? String(r0.value) : r0.reason);
  check('θ=90 全消（I=0）', r90.ok && Math.abs(r90.value) < 1e-12, r90.ok ? String(r90.value) : r90.reason);
}

console.log('\n═══ 题五：单缝 k=0 不是暗纹 ═══');
{
  /* k=0 是中央明纹中心（亮的）。前提 k_order > 0.5 在求角时挡住它。
     但求 k 时 k 是待求量、前提含它 → 跳过（不该被误伤）。 */
  const bad = calcPhys('phys_single_slit_dark', { a_slit: 1e-4, lambda: 5e-7, k_order: 0 });
  check('k=0 求衍射角被前提挡住（中央明纹中心不是暗纹）',
    !bad.ok && /前提不成立/.test(String(bad.reason)),
    bad.ok ? `仍算出 ${bad.value}°` : bad.reason);

  const rev = calcPhys('phys_single_slit_dark', { a_slit: 1e-4, theta_diff: 0, lambda: 5e-7 });
  check('求 k 时不被前提误伤（算出 k=0，那就是中央明纹）',
    rev.ok && near(rev.value, 0, 1e-9), rev.ok ? `k=${rev.value}` : rev.reason);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
