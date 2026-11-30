/**
 * 波动光学第一批：双缝干涉 + 薄膜干涉。
 *
 * 这批和几何光学最大的不同：**每条核心公式都靠近似撑着**。
 *   Δy = Lλ/d  用 d ≪ L 和 θ 很小
 *   光程差 = d·sinθ ≈ d·y/L  用 tanθ ≈ sinθ
 * 近似不满足时不是算不出，是算得出但偏了 —— 和角度单位、单位换算是同一类危险。
 * assume 只能判不等式（d < L），真正的近似范围写进 note。
 *
 * 符号撞号三处（见 R-P55①）：d（力臂）、L（摆长/导线）、k（劲度系数 6 处）。
 * 全部靠语境 alias 给，不改全局。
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

console.log('\n═══ 题一：双缝干涉条纹间距 ═══');
{
  /* 手算：Δy = Lλ/d = 1 × 5e-7 / 5e-4 = 1e-3 m = 1mm */
  const STEM = '用波长λ=500nm的单色光做双缝干涉实验，双缝间距为0.5mm，双缝到屏的距离为1m。求相邻亮条纹间距。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));
  console.log('  alias:', JSON.stringify(s.alias));

  check('认出双缝干涉', s.terms.some(t => t.term === 'double_slit_interference'));
  check('λ=500nm 换算成 5e-7 m', near(s.params.lambda, 5e-7, 1e-9), String(s.params.lambda));
  check('「双缝间距为0.5mm」抽成 d_slit', near(s.params.d_slit, 5e-4, 1e-9), String(s.params.d_slit));
  check('「双缝到屏的距离为1m」抽成 L_screen', near(s.params.L_screen, 1, 1e-9), String(s.params.L_screen));
  check('干涉题没带进机械波波速（notWith 生效）', !s.laws.includes('phys_wave_speed'));

  const r = bfs(s.laws, { ...s.params }, 'dy_fringe', 3000, { alias: s.alias });
  console.log('     求 dy_fringe:', show(r));
  check('Δy = Lλ/d = 1mm', r.ok && near(r.known.dy_fringe, 1e-3, 1e-9),
    r.ok ? `${r.known.dy_fringe} m` : '没走到');
}

console.log('\n═══ 题二：反求波长 ═══');
{
  /* 手算：λ = Δy·d/L = 1e-3 × 5e-4 / 1 = 5e-7 */
  const STEM = '双缝干涉实验中，双缝间距为0.5mm，双缝到屏的距离为1m，测得相邻亮条纹间距为1mm。求该单色光的波长。';
  const s = segment(STEM);
  console.log('  params:', JSON.stringify(s.params));
  const r = bfs(s.laws, { ...s.params }, 'lambda', 3000, { alias: s.alias });
  console.log('     求 lambda:', show(r));
  check('λ = Δy·d/L = 5e-7 m', r.ok && near(r.known.lambda, 5e-7, 1e-9),
    r.ok ? `${r.known.lambda} m` : '没走到');
}

console.log('\n═══ 题三：光程差判明暗 ═══');
{
  /* 手算：Δr/λ = 1e-6 / 5e-7 = 2 → 整数倍 → 明纹 */
  const STEM = '双缝干涉实验中，两缝到屏上某点的光程差为1×10⁻⁶m，所用光的波长为500nm。判断该点是明纹还是暗纹。';
  const s = segment(STEM);
  console.log('  params:', JSON.stringify(s.params));
  check('光程差抽成 dr_path', near(s.params.dr_path, 1e-6, 1e-9), String(s.params.dr_path));

  const r = bfs(s.laws, { ...s.params }, 'k_order', 3000, { alias: s.alias });
  console.log('     求 k_order:', show(r));
  check('k = Δr/λ = 2（整数 → 明纹）', r.ok && near(r.known.k_order, 2, 1e-9),
    r.ok ? `k=${r.known.k_order}` : '没走到');
}

console.log('\n═══ 题四：增透膜最小厚度 ═══');
{
  /* 手算：d = λ/(4n) = 5e-7 / 6 = 8.333e-8 */
  const STEM = '在折射率为1.5的玻璃表面镀一层增透膜，用波长λ=500nm的光垂直照射。求膜的最小厚度。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));
  console.log('  alias:', JSON.stringify(s.alias));

  check('认出增透膜', s.terms.some(t => t.term === 'ar_coating'));

  const r = bfs(s.laws, { ...s.params }, 'd_film', 3000, { alias: s.alias });
  console.log('     求 d_film:', show(r));
  check('d = λ/(4n) = 8.333e-8 m', r.ok && near(r.known.d_film, 5e-7 / 6, 1e-9),
    r.ok ? `${r.known.d_film} m` : '没走到');
}

console.log('\n═══ 题五：近似前提失效 —— d > L ═══');
{
  /* 缝间距比屏距还大，Δy = Lλ/d 的推导前提彻底崩了（连几何图都画不出来）。
     assume 在入口挡住，不给一个「算得出但没意义」的数。 */
  const direct = calcPhys('phys_fringe_spacing',
    { L_screen: 1e-4, lambda: 5e-7, d_slit: 1e-3 });
  check('d > L 时被前提挡住', !direct.ok && /前提不成立/.test(String(direct.reason)),
    direct.ok ? `仍算出 ${direct.value}` : direct.reason);

  /* 反过来：求 L_screen 时前提里含 L_screen（待求量），必须跳过，
     否则一条完全能算的路被堵死。 */
  const rev = calcPhys('phys_fringe_spacing',
    { dy_fringe: 1e-3, lambda: 5e-7, d_slit: 5e-4 });
  check('求 L 时不被「含待求量」的前提误伤', rev.ok && near(rev.value, 1, 1e-9),
    rev.ok ? `${rev.value} m` : rev.reason);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
