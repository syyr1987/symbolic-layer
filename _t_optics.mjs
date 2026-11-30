/**
 * 光学实测（第一批：几何光学）
 *
 * 光学是从零开始建的 —— 之前 4137 条义原里，光学相关的 17 条全是通用概念
 * （光、波长、频率、反射、光谱），物理法则是 0 条。
 *
 * 这个文件验三件事：
 *   ① 题面能不能认出光学类型（term → 法则组）
 *   ② 给定数值能不能从已知量走到目标量（BFS）
 *   ③ 适用域能不能挡住不该算的（光从疏到密时不存在全反射）
 *
 * 第③条比前两条重要。几何光学的三条法则都是纯代数，算得出数是常态；
 * 真正的风险是「数学上算得出、物理上不存在」——
 * 比如拿 sinC = 1/n 去算「光从空气射入水中」的临界角，
 * 得到 41.8°，看起来完全正常，但那束光根本不会发生全反射。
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

/* 光学不需要量身份表 —— 折射率、角度、光速都是单义的。
   唯一需要的别名是 n → nref，那个由语义层给（「折射率」语境），不写死在这里。
   这正是 R-P54 的结论：量身份不是全局常量，是语境给的。 */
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

console.log('\n═══ 题一：折射定律 + 临界角 ═══');
{
  /* 标准题型：给入射角折射角求折射率，再求临界角。
     手算：n = sin45°/sin30° = 0.7071/0.5 = √2 ≈ 1.41421
           sinC = 1/√2 = 0.7071 → C = 45° */
  const STEM = '一束单色光从空气射入某种介质，入射角为45°，折射角为30°。求该介质的折射率和光从该介质射向空气时的临界角。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));
  console.log('  params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));

  check('认出折射（光从空气射入 + 入射角/折射角）', s.terms.some(t => t.term === 'refraction'));
  check('认出折射率', s.terms.some(t => t.term === 'refractive_index'));
  check('认出全反射（临界角）', s.terms.some(t => t.term === 'total_reflection'));
  check('入射角 45° 抽进 params', s.params.i_ang === 45);
  check('折射角 30° 抽进 params', s.params.r_ang === 30);
  check('折射定律进法则组', s.laws.includes('phys_refraction_law'));
  check('全反射临界角法则进法则组', s.laws.includes('phys_total_reflection'));

  const r1 = bfs(s.laws, { i_ang: 45, r_ang: 30 }, 'nref', 3000, { alias: s.alias });
  console.log('     求 nref:', show(r1));
  check('n = sin45/sin30 = √2', r1.ok && near(r1.known.nref, Math.SQRT2, 1e-9),
    r1.ok ? r1.known.nref : '没走到');

  const r2 = bfs(s.laws, { nref: Math.SQRT2 }, 'C_ang');
  console.log('     求 C_ang:', show(r2));
  check('C = 45°', r2.ok && near(r2.known.C_ang, 45, 1e-9), r2.ok ? r2.known.C_ang : '没走到');
}

console.log('\n═══ 题二：折射率与光速 ═══');
{
  /* 手算：v = c/n = 3e8 / (4/3) = 2.25e8 */
  const STEM = '光在真空中的传播速度c=3×10⁸m/s，水的折射率n=4/3。求光在水中的传播速度。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));

  check('科学计数法 3×10⁸ 抽成 3e8', s.params.c === 3e8, String(s.params.c));
  check('分数 4/3 抽成 1.3333', near(s.params.n, 4 / 3, 1e-12), String(s.params.n));
  check('「折射率」语境给出 alias n → nref', s.alias.n === 'nref', JSON.stringify(s.alias));

  const r = bfs(s.laws, { ...s.params }, 'v', 3000, { alias: s.alias });
  console.log('     求 v:', show(r));
  check('v = c/n = 2.25×10⁸ m/s', r.ok && near(r.known.v, 2.25e8, 1e-9),
    r.ok ? r.known.v : '没走到');
}

console.log('\n═══ 题三：光从疏到密，不存在全反射 ═══');
{
  /* 这一条是**前提约束**检验。
     题面：「光从空气射入水中，水的折射率 n=4/3，求临界角」。
     数学上 sinC = n_out/n_in = 1.33/1 > 1，无解 —— 但学生容易直接代
     sinC = 1/n = 0.75 得 48.59°，把一个不存在的角算成一个漂亮的数。

     nref 的语义是「入射侧相对出射侧」的折射率比。空气射向水是
     nref = 1/1.33 = 0.752 < 1，assume `nref > 1` 在入口挡住。

     注意这一层能判的和不能判的：
       能判 —— 给了 nref 之后，前提成不成立（数值层面）
       判不了 —— 题面「从空气射入水中」该翻成 nref = 1/1.33 还是 1.33。
                 那一步是读题层的活（R-P54「量身份由语境给」的同一类：
                 方向也是语境给的）。这里显式给出正确的 nref。 */
  const STEM = '一束光从空气射入水中，水的折射率为4/3。求光发生全反射的临界角。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  // 读题层：疏→密，入射侧 n=1、出射侧 n=4/3
  const rBad = bfs(s.laws, { nref: 1 / (4 / 3) }, 'C_ang');
  check('疏→密（nref = 1/1.33 = 0.752）走不到临界角',
    !rBad.ok, show(rBad));

  const direct = calcPhys('phys_total_reflection', { nref: 1 / (4 / 3) });
  check('挡它的是前提（nref > 1），不是缺符号',
    !direct.ok && /前提不成立/.test(String(direct.reason)),
    direct.ok ? `仍算出 ${direct.value}°` : direct.reason);

  /* 对照：同样从水射向空气（nref = 4/3 > 1），48.59° 是真实存在的角 */
  const rOk = bfs(s.laws, { nref: 4 / 3 }, 'C_ang');
  check('对照：密→疏（nref = 4/3）算出 48.59°，这个角是真的',
    rOk.ok && near(rOk.known.C_ang, 48.59037789072914, 1e-9),
    rOk.ok ? `${rOk.known.C_ang}°` : '没走到');
}

console.log('\n═══ 题四：光纤（全反射的典型应用）═══');
{
  /* 手算：C = asin(1/1.5) = 41.81° */
  const STEM = '光导纤维由内芯和外套组成，内芯折射率n=1.5。求光在内芯中传播时发生全反射的临界角。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params), '| alias:', JSON.stringify(s.alias));
  const r = bfs(s.laws, { ...s.params }, 'C_ang', 3000, { alias: s.alias });
  console.log('     求 C_ang:', show(r));
  check('光纤临界角 C = 41.81°', r.ok && near(r.known.C_ang, 41.810314895778596, 1e-9),
    r.ok ? r.known.C_ang : '没走到');
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
