/**
 * 机械波：9 概念 + 1 法则。
 *
 * ── 已有的（复用，不重建）──
 *   概念：wave_motion|波动、wave_speed|波速、wavelength|波长、period、frequency、amplitude、phase|相位
 *   法则：phys_wave_speed（v = λf）
 *         phys_constructive（Δr = kλ，明纹/加强）
 *         phys_destructive（Δr = (2k+1)λ/2，暗纹/减弱）
 *         phys_avg_v_def（v = x/t，波传播距离）
 *         phys_circ_period（T / ω / f 三口径互通）
 *
 * ── 为什么干涉不新建法则 ──
 *   机械波干涉的加强条件 Δr = nλ 和光学双缝的明纹条件是**同一个式子**，
 *   只是 Δr 从「光程差」改叫「波程差」。用户 11-23 的规则：
 *   同一个公式的变体就合一起。所以不建 phys_wave_constructive，
 *   把 phys_constructive / phys_destructive 挂到 wave_interference 上，
 *   再加中文量名「波程差 → dr_path」的映射就够。
 *   代价是这两条的 world 仍记在 optics 下（统计上机械波干涉算进光学），
 *   但 world 是「最初在哪建」，不是「只能在哪用」—— 拆开建的代价更大（R-P57①）。
 *
 * ── 为什么 v 不改名 ──
 *   phys_wave_speed 用裸 v，phys_shm_v_t（质点速度）也用裸 v，看着撞号。
 *   但机械波题里质点振动速度几乎从不给数值（只判方向），
 *   真正给数值的是「最大速度 v_max」，那是 phys_shm_v_t 的 v_max 出口，不撞 v。
 *   而 phys_avg_v_def 的 v 就是波速（x = v·t 算波传播距离），
 *   改名反而会把这条路打断。所以靠 laws 隔离（wave_speed 词条不挂 phys_shm_v_t），
 *   不靠改名。**判据：撞号要不要改，看「同一道题里两个量是否都要给数值」。**
 *
 * ── 为什么多普勒不建法则 ──
 *   课本（人教版选必一第三章第5节）只要求定性判断「靠近变高、远离变低」，
 *   完整公式 f' = f·v/(v∓v_s) 依赖介质是否运动、谁在动，题面从给不全。
 *   这和共振同一个判断：有精确的现象，没有可算的量 → 只建概念，不给假公式。
 *
 * ── 为什么衍射不给阈值 ──
 *   「明显衍射」课本原话是「尺寸与波长相差不多或更小」，没有公式。
 *   写成 assume: 'a <= lambda' 就把「差不多」变成硬线（R-P58②）。
 *   定性判据留在 note 里，不建成机器可判的形式。
 */
import fs from 'fs';
import { calcPhys, setSememes } from './school_phys.js';

const P = './core/sememes.json';
const raw = JSON.parse(fs.readFileSync(P, 'utf8'));
const ENT = raw.entries;
const put = (key, obj) => { ENT[key] = obj; };
const before = Object.keys(ENT).length;

const W = 'science:physics:classical';

// ═══════ 概念：机械波的分类与本体 ═══════
put('mechanical_wave|机械波', {
  up: ['wave_motion|波动'],
  kind: '概念', world: W,
  note: '振动在介质中的传播。\n**两个必要条件：波源 + 介质** —— 没有介质就没有机械波，真空不传声。这是机械波和电磁波的分界线。\n传的是振动形式和能量，**介质质点只在平衡位置附近振动，不随波迁移** —— 最反直觉的一条：水面波看着往前跑，水只是上下起伏。\n波速由介质决定（同一介质里同一类波速相同），频率由波源决定（换介质频率不变）—— 这两句话是所有波题的出发点。',
  def: null,
});

put('transverse_wave|横波', {
  up: ['mechanical_wave|机械波'],
  kind: '概念', world: W,
  note: '振动方向与传播方向垂直的波。有波峰和波谷。\n绳波是标准横波；水面波严格说是椭圆运动，高中按横波处理。\n**只有横波能发生偏振** —— 这是横波独有的性质，也是判断「某波是不是横波」的判据：能偏振就是横波，不能就是纵波。光能偏振，所以光是横波。',
  def: null,
});

put('longitudinal_wave|纵波', {
  up: ['mechanical_wave|机械波'],
  kind: '概念', world: W,
  note: '振动方向与传播方向平行的波。有密部和疏部，没有波峰波谷。\n**声波是纵波** —— 所以声波不能偏振。这一点常被弄错：很多人以为「波都能偏振」。\n纵波和横波都能反射、折射、衍射、干涉，区别只在振动方向和能否偏振。',
  def: null,
});

put('wave_image|波的图像', {
  up: ['image|图像'],
  kind: '概念', world: W,
  note: '**横轴是空间位置 x，不是时间 t** —— 这是和振动图像最容易混的一点，也是这块最高频的错解。\n振动图像画的是「一个质点」在各个时刻的位移；波的图像画的是「各个质点」在同一时刻的位移。\n读法完全不同：波的图像上相邻两个波峰的距离是波长 λ（不是周期）；图像上某点切线的斜率**不代表质点速度**（质点速度要看振动方向，用上下坡法或同侧法判）。\n两种图像长得几乎一样，只能靠横轴标签区分 —— 所以读图第一步永远是看横轴是什么。',
  def: null,
});

// ═══════ 概念：叠加、干涉、衍射 ═══════
put('wave_superposition|波的叠加', {
  up: ['wave_motion|波动'],
  kind: '概念', world: W,
  note: '几列波相遇时，**每列波保持原有特性继续传播**（频率、波长、传播方向都不变），\n相遇区域质点的位移等于各列波单独引起位移的矢量和。\n「保持原有特性」是前提 —— 相遇之后各走各的，像没碰过一样。这一点让波的叠加和粒子碰撞完全不同。\n**叠加是干涉和衍射的共同基础**：干涉是两列同频波叠加后形成稳定图样，衍射是波绕过障碍物后自身各部分的叠加。',
  def: null,
});

put('wave_interference|波的干涉', {
  up: ['wave_superposition|波的叠加'],
  kind: '概念', world: W,
  note: '频率相同、相位差恒定的两列波叠加，形成稳定的加强区和减弱区。\n**「稳定」是关键词** —— 频率不同的两列波也会叠加，但加强减弱的位置随时在变，看不到稳定图样，那就不叫干涉。所以干涉条件是「频率相同」，不是「振幅相同」。\n加强：波程差 Δr = nλ（n = 0,1,2…）；减弱：Δr = (2n+1)λ/2。\n**加强点不是「位移始终最大」** —— 加强点也在振动，只是振幅等于两列波振幅之和；减弱点也不是「始终静止」，除非两列波振幅相等才完全抵消。',
  def: null,
});

put('wave_diffraction|波的衍射', {
  up: ['wave_motion|波动'],
  kind: '概念', world: W,
  note: '波绕过障碍物或穿过孔继续传播的现象。\n**明显衍射的条件：障碍物或孔的尺寸与波长相差不多，或者比波长更小** —— 这是定性判据，没有公式，也不给阈值。\n**任何尺寸都有衍射，只是明显不明显** —— 「没有发生衍射」这种说法本身就是错的。\n「闻其声不见其人」：声波波长米级，绕过人的衍射明显；光波波长几百纳米，绕过人的衍射几乎为零。',
  def: null,
});

put('wave_refraction|波的折射', {
  up: ['mechanical_wave|机械波'],
  kind: '概念', world: W,
  note: '波从一种介质进入另一种介质，传播方向改变。\n**频率不变、波速改变、波长跟着变** —— 三句话的顺序不能乱：频率由波源定，进哪都一样；波速由介质定，换了介质就变；波长 = 波速/频率，所以跟着变。\n方向改变的原因和光一样：波速变了，波前在界面上推进不同步，方向就偏了（sin i / sin r = v1/v2）。\n**「频率不变」是这块最常考也最容易错的一条** —— 很多人以为折射后频率也变。',
  def: null,
});

put('doppler_effect|多普勒效应', {
  up: ['wave_motion|波动'],
  kind: '概念', world: W,
  note: '波源和观察者相对运动时，观察者接收到的频率发生变化。\n**靠近时接收频率变高，远离时变低** —— 但**波源发出的频率根本没变**，变的只是「单位时间接收到多少个完整波」。\n这个区分是全部：不是波源变快了，是波被「压缩」或「拉长」了。\n应用：测速雷达（反射波频率变化算车速）、天文红移（星系远离，谱线向红端移）、B 超血流测量。\n**不给公式** —— 课本只要求定性判断，且完整公式依赖介质是否运动、谁在动，题面从给不全。',
  def: null,
});

// ═══════ 法则：相位差与波程差 ═══════
put('phys_phase_diff|相位差与波程差', {
  up: ['phase|相位', 'applicability_domain|适用域'],
  kind: '法则',
  /* for_calc 是物理层「这条是不是法则」的身份证（R-P60①）。
     上一批 phys_shm_v_t 就漏了它，导致 mathFormOf 看不见 —— 这次不能再漏。 */
  for_calc: 'phys_phase_diff',
  symbols: { dphi: 'dphi', dr_path: 'dr_path', lambda: 'lambda' },
  calc: {
    /* 波程差每差一个波长，相位差就是 2π。这是「空间差」和「相位差」的换算桥。 */
    dphi: '2*pi*dr_path/lambda',
    dr_path: 'dphi*lambda/(2*pi)',
    /* 反解 λ 要 dphi ≠ 0：dphi = 0 时两质点同相，波程差必是波长整数倍，
       但具体几个波长定不下来 —— 信息不够，不是公式错。 */
    lambda: '2*pi*dr_path/dphi',
  },
  form: 'Δφ = 2π·Δr/λ',
  math_form: 'direct_proportion|正比', world: W,
  note: '波程差每差一个波长，相位差就是 2π。\n于是「Δr = nλ」等价于「Δφ = 2nπ」（同相 → 加强），「Δr = (2n+1)λ/2」等价于「Δφ = (2n+1)π」（反相 → 减弱）——\n**加强/减弱的两种说法是同一件事的两种语言**，用哪个方便用哪个。\nΔφ 超过 2π 时通常取模，但物理上「差 2π 的整数倍」就是同相，不用真去减。\n这条和 phys_constructive / phys_destructive 是同一组：那两条给「波程差是波长的几倍」，这条给「对应多少相位」。',
  def: null,
});

// ═══════ 落盘 + 自检 ═══════
const after = Object.keys(ENT).length;
raw.count = after;
fs.writeFileSync(P, JSON.stringify(raw, null, 2));

setSememes(ENT);
console.log('义原', before, '→', after, '（+' + (after - before) + '）');

// 自检：每条法则都能算
const checks = [
  ['phys_phase_diff', { dr_path: 0.5, lambda: 2 }, 'dphi', Math.PI / 2],
  ['phys_phase_diff', { dr_path: 2, lambda: 2 }, 'dphi', 2 * Math.PI],
  ['phys_phase_diff', { dphi: Math.PI, lambda: 2 }, 'dr_path', 1],
  ['phys_phase_diff', { dr_path: 1, dphi: Math.PI }, 'lambda', 2],
];
let ok = 0, bad = 0;
for (const [name, bind, out, want] of checks) {
  const r = calcPhys(name, bind);
  const got = r && r.value;
  const good = typeof got === 'number' && Math.abs(got - want) < 1e-9;
  if (good) { ok++; console.log('✓', name, out, '=', got); }
  else { bad++; console.log('✗', name, out, 'want', want, 'got', got, r && r.reason); }
}
console.log(ok + ' / ' + bad);
