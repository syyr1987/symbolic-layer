/**
 * 机械波：9 概念 + 1 法则（phys_phase_diff），其余全是复用。
 *
 * 这块的危险有两处，都不是「算不出来」：
 *   ① 干涉加强/减弱用的是光学的 phys_constructive / phys_destructive，
 *      机械波题一旦被误判成「光的干涉」，就会带进 phys_fringe_spacing（Δy = Lλ/d）——
 *      双缝条纹间距对机械波干涉毫无意义，算得出一个漂亮的错数（R-P58⑤ 同类）。
 *   ② 波的图像 vs 振动图像，横轴一个是 x 一个是 t，图上完全看不出来。
 *      这一条机器判不了，只能在概念 note 里写死「读图第一步看横轴」。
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

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题一：声波给波速和频率求波长 ═══');
{
  /* 手算：λ = v/f = 340/170 = 2 m */
  const STEM = '某声波在空气中的波速为340m/s，频率为170Hz，求该声波的波长。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出机械波', s.terms.some(t => t.term === 'mechanical_wave'));
  check('「波速为 340m/s」抽成 v=340', near(s.params.v, 340, 1e-9), String(s.params.v));
  check('「频率为 170Hz」抽成 freq=170', near(s.params.freq, 170, 1e-9), String(s.params.freq));
  check('挂上 phys_wave_speed', s.laws.includes('phys_wave_speed'));

  const r = bfs(s.laws, { ...s.params }, 'lambda', 3000, { alias: s.alias });
  console.log('     求 lambda:', show(r));
  check('λ = v/f = 2 m', r.ok && near(r.known.lambda, 2, 1e-9),
    r.ok ? `${r.known.lambda} m` : '没走到');
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题二：给波长和周期求波速（T 要经 phys_circ_period 转成 freq）═══');
{
  /* 手算：f = 1/T = 1/0.02 = 50 Hz；v = λf = 0.4 × 50 = 20 m/s */
  const STEM = '一列机械波在介质中传播，波长为0.4m，周期为0.02s，求波速。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('「波长为 0.4m」抽成 lambda=0.4', near(s.params.lambda, 0.4, 1e-9), String(s.params.lambda));
  check('「周期为 0.02s」抽成 T=0.02', near(s.params.T, 0.02, 1e-9), String(s.params.T));
  /* 关键：phys_wave_speed 只有 v/λ/f 三个口，没有 T。
     T 必须经 phys_circ_period（T = 1/f）转一跳才接得上 —— 这是「通解要挂上去」。 */
  check('挂上 phys_circ_period（T→f 的来路）', s.laws.includes('phys_circ_period'),
    s.laws.join(','));

  const r = bfs(s.laws, { ...s.params }, 'v', 3000, { alias: s.alias });
  console.log('     求 v:', show(r));
  check('v = λ/T = 20 m/s', r.ok && near(r.known.v, 20, 1e-9),
    r.ok ? `${r.known.v} m/s` : '没走到');
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题三：干涉加强点（波程差 = 波长整数倍）═══');
{
  /* 手算：k = Δr/λ = 1.2/0.4 = 3（整数 → 加强）；
     相位差 Δφ = 2π·1.2/0.4 = 6π = 18.8496 rad */
  const STEM = '两列频率相同的机械波在空间某点相遇，该点到两个波源的距离之差（波程差）为1.2m，波长为0.4m，判断该点是加强点还是减弱点。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| params:', JSON.stringify(s.params));

  check('认出波的干涉', s.terms.some(t => t.term === 'wave_interference'));
  check('「波程差为 1.2m」抽成 dr_path=1.2', near(s.params.dr_path, 1.2, 1e-9), String(s.params.dr_path));
  check('挂上 phys_constructive（复用光学的加强条件）', s.laws.includes('phys_constructive'),
    s.laws.join(','));
  check('挂上 phys_phase_diff', s.laws.includes('phys_phase_diff'));
  /* 关键断言：机械波干涉绝不能带进双缝条纹间距 —— 那是光学的，Δy = Lλ/d
     在机械波干涉里毫无意义，带进来就算出一个漂亮的错数（R-P58⑤）。 */
  check('没带进 phys_fringe_spacing（双缝条纹间距是光学的）',
    !s.laws.includes('phys_fringe_spacing'), s.laws.join(','));

  const rk = bfs(s.laws, { ...s.params }, 'k_order', 3000, { alias: s.alias });
  console.log('     求 k_order:', show(rk));
  check('k = Δr/λ = 3（整数 → 加强）', rk.ok && near(rk.known.k_order, 3, 1e-9),
    rk.ok ? String(rk.known.k_order) : '没走到');

  const rp = bfs(s.laws, { ...s.params }, 'dphi', 3000, { alias: s.alias });
  console.log('     求 dphi:', show(rp));
  check('Δφ = 2π·Δr/λ = 6π', rp.ok && near(rp.known.dphi, 6 * Math.PI, 1e-9),
    rp.ok ? `${rp.known.dphi} rad` : '没走到');
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题四：干涉减弱点（波程差 = 半波长奇数倍）═══');
{
  /* 手算：Δr = 0.6，λ = 0.4 → 0.6/0.4 = 1.5 = (2k+1)/2 → k = 1 → 减弱 */
  const STEM = '两列频率相同的机械波发生干涉，某点到两波源的波程差为0.6m，波长为0.4m，该点是加强点还是减弱点。';
  const s = segment(STEM);
  console.log('  params:', JSON.stringify(s.params));
  check('挂上 phys_destructive（复用光学的减弱条件）', s.laws.includes('phys_destructive'));

  const r = bfs(s.laws, { ...s.params }, 'k_order', 3000, { alias: s.alias });
  console.log('     求 k_order（走 phys_destructive 的口）:', show(r));
  /* 两条法则都能出 k_order：phys_constructive 给 1.5（非整数→不加强），
     phys_destructive 给 1（整数→减弱）。BFS 先到哪条取决于 laws 顺序，
     所以这里只断言「减弱那条走得通」。 */
  const rd = calcPhys('phys_destructive', { dr_path: 0.6, lambda: 0.4 });
  check('phys_destructive 直接算 k = 1（整数 → 减弱）',
    rd.ok && near(rd.value, 1, 1e-9), rd.ok ? String(rd.value) : rd.reason);
  const rc = calcPhys('phys_constructive', { dr_path: 0.6, lambda: 0.4 });
  check('phys_constructive 给 1.5（非整数 → 不是加强点）',
    rc.ok && near(rc.value, 1.5, 1e-9), rc.ok ? String(rc.value) : rc.reason);
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题五：波的图像 vs 振动图像（概念题，没有可算的量）═══');
{
  const STEM = '图甲是某时刻一列横波的波形图，图乙是介质中某质点的振动图像，下列说法正确的是。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','));

  check('认出波的图像', s.terms.some(t => t.term === 'wave_image'));
  check('认出横波', s.terms.some(t => t.term === 'transverse_wave'));
  const e = ENT['wave_image|波的图像'];
  check('概念 note 写明了「横轴是 x 不是 t」',
    e && e.note.includes('横轴是空间位置') && e.note.includes('不是时间'));
  check('概念 note 写明了「切线斜率不代表质点速度」',
    e && e.note.includes('斜率') && e.note.includes('不代表质点速度'));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题六：多普勒效应（定性，不该有法则）═══');
{
  /* 真实考卷的题干或选项里一定出现「多普勒效应」这个词 —— 只描述现象
     （「鸣笛的车驶来，听到的声音变尖」）而不点名的题，词表认不出来。
     这是读题层的已知边界，不是词表漏词：判据是语义（「靠近」+「频率变化」），
     词表只能匹配字面。这里用带名字的真实写法。 */
  const STEM = '关于多普勒效应，下列说法正确的是：一辆鸣笛的汽车向观察者驶来，观察者听到的笛声频率如何变化。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','), '| laws:', s.laws.join(','));

  check('认出多普勒效应', s.terms.some(t => t.term === 'doppler_effect'));
  /* 课本只要求定性。建了公式就等于承诺能算，而完整公式依赖介质是否运动、谁在动，
     题面从给不全 —— 和共振同一个判断。 */
  check('多普勒效应没带进任何 doppler 公式（本来就没有）',
    !s.laws.some(l => l.includes('doppler')), s.laws.join(','));
  const e = ENT['doppler_effect|多普勒效应'];
  check('概念 note 写明「波源频率不变，变的是接收频率」',
    e && e.note.includes('波源发出的频率根本没变'));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题七：衍射（明显条件不给阈值）═══');
{
  const STEM = '水波通过一个小孔后继续传播，在孔后出现明显的衍射现象，这说明孔的尺寸与波长有什么关系。';
  const s = segment(STEM);
  console.log('  terms:', s.terms.map(t => t.term).join(','));

  check('认出波的衍射', s.terms.some(t => t.term === 'wave_diffraction'));
  const e = ENT['wave_diffraction|波的衍射'];
  /* 关键：明显衍射条件是定性的，不能建成 assume 硬线（R-P58②）。
     「差不多」不能给阈值 —— 给了之后没人再怀疑它。 */
  check('概念 note 写明「没有公式、不给阈值」',
    e && e.note.includes('没有公式') && e.note.includes('不给阈值'));
  check('概念 note 写明「任何尺寸都有衍射」',
    e && e.note.includes('任何尺寸都有衍射'));
  /* 真检查：衍射题的 laws 里有没有哪条带着「尺寸 ≤ 波长」这类硬阈值。
     R-P58② 的教训 —— 把「差不多」写成 assume 硬线，比不写更坏，
     因为给了之后没人再怀疑它。这里逐条查 assume 字段。 */
  const withAssume = s.laws.filter(l => {
    const e = Object.entries(ENT).find(([k]) => k.split('|')[0] === l);
    return e && e[1].assume && String(JSON.stringify(e[1].assume)).includes('a_slit');
  });
  check('衍射题没挂「缝宽 ≤ 波长」这类硬阈值法则', withAssume.length === 0,
    withAssume.join(','));
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 题八：相位差反解波长 ═══');
{
  /* 手算：λ = 2πΔr/Δφ = 2π×0.5/π = 1 m */
  /* 题面里的 π 是符号常量，量名抽取器只认数字，抽不到 —— 这是读题层的已知限制
     （数学域同样如此）。这里直接给数值验证法则本身。 */
  console.log('  直接验法则：dr_path=0.5, dphi=π');
  const r = calcPhys('phys_phase_diff', { dr_path: 0.5, dphi: Math.PI });
  console.log('     phys_phase_diff 反解 lambda:', r.ok ? r.value : r.reason);
  check('λ = 2πΔr/Δφ = 1 m', r.ok && near(r.value, 1, 1e-9), r.ok ? `${r.value} m` : r.reason);
}

// ═══════════════════════════════════════════════════════════
console.log('\n═══ 概念义原完整性 ═══');
{
  const need = ['mechanical_wave|机械波', 'transverse_wave|横波', 'longitudinal_wave|纵波',
    'wave_image|波的图像', 'wave_superposition|波的叠加', 'wave_interference|波的干涉',
    'wave_diffraction|波的衍射', 'wave_refraction|波的折射', 'doppler_effect|多普勒效应'];
  for (const k of need) {
    const e = ENT[k];
    check(k + ' 存在且 note 不少于 80 字', !!e && e.note && e.note.length >= 80,
      e ? e.note.length + ' 字' : '缺');
  }
  /* up 链要能走回 wave_motion —— 断了就是孤立概念 */
  const upOf = k => (ENT[k] && ENT[k].up) || [];
  check('横波 up 到机械波', upOf('transverse_wave|横波').includes('mechanical_wave|机械波'));
  check('纵波 up 到机械波', upOf('longitudinal_wave|纵波').includes('mechanical_wave|机械波'));
  check('机械波 up 到波动', upOf('mechanical_wave|机械波').includes('wave_motion|波动'));
  check('干涉 up 到叠加', upOf('wave_interference|波的干涉').includes('wave_superposition|波的叠加'));
  check('叠加 up 到波动', upOf('wave_superposition|波的叠加').includes('wave_motion|波动'));
  check('衍射 up 到波动', upOf('wave_diffraction|波的衍射').includes('wave_motion|波动'));
  check('多普勒 up 到波动', upOf('doppler_effect|多普勒效应').includes('wave_motion|波动'));
}

console.log(`\n═══ 通过 ${pass} / 失败 ${fail} ═══`);
process.exit(fail ? 1 : 0);
