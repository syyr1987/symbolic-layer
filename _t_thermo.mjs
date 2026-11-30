/**
 * 热学第一批：气体实验定律 + 状态方程 + 热一律 + 分子动理论。
 *
 * 这块的危险全在「单位」和「符号」两处：
 *   单位：℃ 是偏移不是比例，L 是 1e-3 m³，atm 是 1.013e5 Pa —— 错一个就是量级错
 *   符号：p/V/T/n/R/Q/W/U/N 八个课本符号全被别的域占了，只能靠 alias 语境给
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

console.log('\n═══ 题一：等温压缩（玻意耳） ═══');
{
  /* 手算：p2 = p1V1/V2 = 1e5 × 2e-3 / 1e-3 = 2e5 Pa */
  const STEM = '一定质量的理想气体，温度不变，p1=1×10⁵Pa，V1=2L，压缩到V2=1L。求末态压强p2。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));
  console.log('  alias:', JSON.stringify(s.alias));

  check('认出气体题', s.terms.some(t => t.term === 'ideal_gas'));
  check('认出等温（玻意耳）', s.terms.some(t => t.term === 'boyle'));
  check('p1=1×10⁵Pa 抽成 1e5', near(s.params.p1, 1e5, 1e-9), String(s.params.p1));
  check('V1=2L 换算成 2e-3 m³（升 → 立方米）', near(s.params.V1, 2e-3, 1e-9), String(s.params.V1));
  check('V2=1L 换算成 1e-3 m³', near(s.params.V2, 1e-3, 1e-9), String(s.params.V2));

  const r = bfs(s.laws, { ...s.params }, 'p2_gas', 3000, { alias: s.alias });
  console.log('     求 p2_gas:', show(r));
  check('p2 = p1V1/V2 = 2e5 Pa', r.ok && near(r.known.p2_gas, 2e5, 1e-9),
    r.ok ? `${r.known.p2_gas} Pa` : '没走到');
}

console.log('\n═══ 题二：等容升温（查理）—— 摄氏度必须转热力学温度 ═══');
{
  /* 手算：p2 = p1*T2/T1 = 1e5 × 400.15 / 300.15 = 1.33317e5 */
  const STEM = '一定质量的气体体积不变，温度从27℃升高到127℃，初态压强p1=1×10⁵Pa。求末态压强。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出等容（查理）', s.terms.some(t => t.term === 'charles'));
  check('双态温度：「从 27℃ 到 127℃」抽成 T1/T2', 'T1_gas' in s.params && 'T2_gas' in s.params,
    JSON.stringify({ T1: s.params.T1_gas, T2: s.params.T2_gas }));
  check('27℃ → 300.15 K（不是 27）', near(s.params.T1_gas, 300.15, 1e-12), String(s.params.T1_gas));
  check('127℃ → 400.15 K', near(s.params.T2_gas, 400.15, 1e-12), String(s.params.T2_gas));
  check('双态题不塞单值 T_gas（否则初态被当全程温度）', !('T_gas' in s.params),
    JSON.stringify(s.params));

  const r = bfs(s.laws, { ...s.params }, 'p2_gas', 3000, { alias: s.alias });
  console.log('     求 p2_gas:', show(r));
  const want = 1e5 * 400.15 / 300.15;
  check('p2 = p1·T2/T1 = 1.333e5 Pa', r.ok && near(r.known.p2_gas, want, 1e-9),
    r.ok ? `${r.known.p2_gas} Pa` : '没走到');

  /* 对照：如果用摄氏温度直接代（27 和 127），会算出 4.7 倍 —— 数值有限、ok:true。
     这就是偏移单位最阴的地方：错得像个正常答案。 */
  const wrong = calcPhys('phys_charles', { p1_gas: 1e5, T1_gas: 27, T2_gas: 127 });
  console.log('     对照（用摄氏直接代）:', wrong.ok ? `${wrong.value} Pa` : wrong.reason);
  check('用摄氏直接代会得到 4.7e5（错的，但不报错）',
    wrong.ok && near(wrong.value, 1e5 * 127 / 27, 1e-9),
    wrong.ok ? `${wrong.value}` : '没走到');
}

console.log('\n═══ 题三：状态方程求体积 ═══');
{
  /* 手算：V = nRT/p = 1 × 8.31 × 300 / 1e5 = 0.02493 m³ */
  const STEM = 'n=1mol的理想气体，温度T=300K，压强p=1×10⁵Pa。求气体的体积。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  const r = bfs(s.laws, { ...s.params, R_gas: 8.31 }, 'V_gas', 3000, { alias: s.alias });
  console.log('     求 V_gas:', show(r));
  check('V = nRT/p = 0.02493 m³', r.ok && near(r.known.V_gas, 8.31 * 300 / 1e5, 1e-9),
    r.ok ? `${r.known.V_gas} m³` : '没走到');
}

console.log('\n═══ 题四：热力学第一定律 ═══');
{
  /* 手算：ΔU = Q + W = 500 + 200 = 700 J */
  const STEM = '一定质量的理想气体，从外界吸收Q=500J的热量，同时外界对气体做功W=200J。求气体内能的变化量。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出热一律', s.terms.some(t => t.term === 'first_law'));
  check('Q=500J 抽成 500', near(s.params.Q, 500, 1e-9), String(s.params.Q));

  const r = bfs(s.laws, { ...s.params }, 'dU_int', 3000, { alias: s.alias });
  console.log('     求 dU_int:', show(r));
  check('ΔU = Q + W = 700 J', r.ok && near(r.known.dU_int, 700, 1e-9),
    r.ok ? `${r.known.dU_int} J` : '没走到');
}

console.log('\n═══ 题五：气体做功的负号 ═══');
{
  /* 等压膨胀：ΔV > 0 → 外界对气体做负功 W = -pΔV */
  const exp = calcPhys('phys_gas_work', { p_gas: 1e5, dV_gas: 1e-3 });
  check('等压膨胀 ΔV=1L → W = -100 J（外界做负功）',
    exp.ok && near(exp.value, -100, 1e-9), exp.ok ? `${exp.value} J` : exp.reason);

  const comp = calcPhys('phys_gas_work', { p_gas: 1e5, dV_gas: -1e-3 });
  check('等压压缩 ΔV=-1L → W = +100 J（外界做正功）',
    comp.ok && near(comp.value, 100, 1e-9), comp.ok ? `${comp.value} J` : comp.reason);

  /* 串起来：吸热 500 J + 等压膨胀 1 L @1e5Pa → ΔU = 500 - 100 = 400 */
  const dU = calcPhys('phys_first_law', { Q_heat: 500, W_gas: -100 });
  check('吸热 500 + 膨胀做功 100 → ΔU = 400 J',
    dU.ok && near(dU.value, 400, 1e-9), dU.ok ? `${dU.value} J` : dU.reason);
}

console.log('\n═══ 题六：分子动理论 ═══');
{
  /* 水的摩尔质量 18 g/mol = 18e-3 kg/mol → 单个水分子 2.99e-26 kg */
  const m = calcPhys('phys_molecular_mass', { M_mol: 18e-3, NA: 6.02e23 });
  check('m = M/NA = 2.99e-26 kg', m.ok && near(m.value, 18e-3 / 6.02e23, 1e-9),
    m.ok ? `${m.value} kg` : m.reason);

  const N = calcPhys('phys_molecular_count', { n_mol: 2, NA: 6.02e23 });
  check('N = n·NA = 1.204e24', N.ok && near(N.value, 1.204e24, 1e-9),
    N.ok ? `${N.value}` : N.reason);

  /* 两条路求同一个分子质量：M/NA 和 ρV/N，结果必须一致 ——
     公式抄错时两条路会分叉，这比「算得对」有用（R-P51②）。 */
  const rho = 1e3, V = 18e-6, nMol = 1;
  const N2 = calcPhys('phys_molecular_count', { n_mol: nMol, NA: 6.02e23 });
  const viaDensity = (rho * V) / N2.value;
  check('ρV/N 与 M/NA 一致（2.99e-26 kg）', near(viaDensity, 18e-3 / 6.02e23, 1e-6),
    `${viaDensity}`);
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
