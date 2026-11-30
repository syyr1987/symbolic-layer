/**
 * 热学第一批：分子动理论 + 气体实验定律 + 热力学第一定律。
 *
 * ── 符号：这是全库撞号最狠的一块，八个课本符号全被占 ──
 *   课本 p（压强）→ 动量 p（phys_momentum、德布罗意）
 *   课本 V（体积）→ 电压/电势差 U 的另一写法、浮力 V
 *   课本 T（温度）→ 周期 T（圆周/简谐/单摆/洛伦兹，4 处）
 *   课本 n（物质的量）→ 匝数、元件个数、数列下标（19 处，最严重）
 *   课本 R（普适常量）→ 电阻 R（9 处：欧姆、电阻定律、串并联、焦耳）
 *   课本 Q（热量）→ 电荷量 Q（库仑、电容、焦耳热，4 处）
 *   课本 W（功）→ 力学功 W（6 处）
 *   课本 U（内能）→ 电势差/电压 U（8 处）
 *   课本 N（分子数）→ 支持力 N（3 处）
 *   课本 k（玻尔兹曼常量）→ 劲度系数 k（11 处）
 *
 * 统一加 _gas / _mol 后缀，一眼看出是热学量，且不碰任何已有符号。
 * 这不是洁癖 —— R-P42 那次 e 撞自然对数底，算出 -10.6（应 -3.4）而 ok:true。
 * 热学的 p/V/T/n/R/Q/W/U/N/k 全是「和力学电磁同题共存」的量（气缸题里
 * 既有压强又有支持力、既有热量又有电荷），不换名就是等着静默串号。
 *
 * ── 三条气体定律和状态方程的关系 ──
 * 玻意耳、查理、盖-吕萨克都是 pV=nRT 在某个量不变时的推论，不是独立知识。
 * 但课本题直接给 p1V1=p2V2、不给 n 和 R，所以三条要单独建 ——
 * 建的时候 note 里写明「它是状态方程在 T 不变时的特例」，
 * 让读的人知道根在哪，不把它们当成三条要分别背的公式（R-P55④）。
 */
import fs from 'fs';
import { calcPhys, setSememes } from './school_phys.js';

const P = './core/sememes.json';
const raw = JSON.parse(fs.readFileSync(P, 'utf8'));
const ENT = raw.entries;
const put = (key, obj) => { ENT[key] = obj; };
const before = Object.keys(ENT).length;

const W = 'science:physics:thermodynamics';

// ═══════ 概念义原：分子动理论 ═══════
put('molecular_motion|分子热运动', {
  up: ['motion|运动'],
  kind: '概念',
  world: W,
  note: '一切物质的分子都在永不停息地做无规则运动，温度越高越剧烈。\n「无规则」是关键：单个分子的轨迹没法预测，能说的只有统计规律（平均速率、方均根速率）。\n这不是「分子被加热才会动」—— 0°C 的冰里分子也在动，只是慢。',
  def: null,
});

put('brownian_motion|布朗运动', {
  up: ['molecular_motion|分子热运动'],
  kind: '概念',
  world: W,
  note: '悬浮在液体（或气体）中的**微粒**做的无规则运动。\n最容易错的一点：布朗运动是微粒（几千个分子聚成的小颗粒）的运动，\n**不是分子本身的运动** —— 显微镜看不见分子，看见的是微粒。\n它的价值是间接证明分子在动：微粒被四面八方的分子撞击，撞得不均匀才乱跑。\n微粒越小、温度越高，布朗运动越明显。',
  def: null,
});

put('molecular_force|分子间作用力', {
  up: ['molecular_motion|分子热运动'],
  kind: '概念',
  world: W,
  note: '引力和斥力**同时存在**，都随距离增大而减小，但斥力减得更快。\n距离 = r0（约 1e-10 m）时两者平衡，合力为零 —— 这是分子稳定排列的距离。\n小于 r0 斥力占优，大于 r0 引力占优，超过约 10r0 就微弱到可忽略。\n所以「分子间有引力」和「分子间有斥力」两句都不完整，必须说同时存在。',
  def: null,
});

put('avogadro_constant|阿伏伽德罗常数', {
  up: ['Measurement|量度'],
  kind: '概念',
  world: W,
  note: '1 mol 任何物质所含的分子数（或原子数、离子数），NA ≈ 6.02e23 /mol。\n它是宏观量和微观量之间的桥：摩尔质量 ÷ NA = 单个分子质量，\n物质的量 × NA = 分子总数。\n「1 mol 任何物质」都成立，与种类无关 —— 这是它叫「常数」的原因。',
  def: null,
});

put('temperature|温度', {
  up: ['Measurement|量度'],
  kind: '概念',
  world: W,
  note: '宏观上表示冷热程度，微观上是**分子平均动能的标志**。\n温度相同 ⇔ 分子平均动能相同（不是每个分子动能都相同，分布有宽窄）。\n热力学温度 T = t + 273.15 K，气体定律里必须用热力学温度 ——\n用摄氏温度代入 pV=nRT 会算出负数或荒谬值，且不报错。',
  def: null,
});

put('internal_energy|内能', {
  up: ['energy|能量'],
  kind: '概念',
  world: W,
  note: '物体内所有分子的**动能与势能之和**，是状态量。\n理想气体分子间无相互作用，势能恒为零，所以内能只由温度和物质的量决定。\n一切物体都有内能 —— 0°C 的冰有，-10°C 的冰也有，内能不可能为零。',
  def: null,
});

put('heat|热量', {
  up: ['energy|能量'],
  kind: '概念',
  world: W,
  note: '热传递过程中**转移的内能**，是**过程量**。\n最容易错的一点：不能说「物体含有多少热量」，只能说「吸收/放出多少热量」。\n内能是状态量（现在有多少），热量是过程量（转移了多少）—— 这是两个不同的量。\n同样不能说「热量从内能大的物体传向内能小的」，传递方向由温度定，不由内能定。',
  def: null,
});

put('ideal_gas|理想气体', {
  up: ['molecular_motion|分子热运动'],
  kind: '概念',
  world: W,
  note: '分子视为质点（不计体积）、除碰撞外分子间无相互作用（不计势能）的气体模型。\n真实气体在压强不太大、温度不太低时近似符合 —— 这两个条件是模型的适用边界，\n超出时 pV=nRT 仍然算得出数，只是偏了，不会报错。',
  def: null,
});

put('thermal_equilibrium|热平衡', {
  up: ['temperature|温度'],
  kind: '概念',
  world: W,
  note: '两个系统接触后，各自状态不再变化，此时温度相同。\n「温度相同」是热平衡的**标志**，也是它的**定义** —— 温度就是用来判这件事的。\n热平衡定律（热力学第零定律）：A 与 B 平衡、B 与 C 平衡，则 A 与 C 平衡。\n这条保证了「温度」这个概念本身有意义。',
  def: null,
});

// ═══════ 法则义原 ═══════
put('phys_ideal_gas_law|理想气体状态方程', {
  up: ['ideal_gas|理想气体', 'thermal_equilibrium|热平衡'],
  kind: '法则',
  symbols: { p_gas: 'p_gas', V_gas: 'V_gas', n_mol: 'n_mol',
             R_gas: 'R_gas', T_gas: 'T_gas' },
  calc: {
    p_gas: 'n_mol*R_gas*T_gas/V_gas',
    V_gas: 'n_mol*R_gas*T_gas/p_gas',
    T_gas: 'p_gas*V_gas/(n_mol*R_gas)',
    n_mol: 'p_gas*V_gas/(R_gas*T_gas)',
  },
  form: 'p*V = n*R*T',
  math_form: 'direct_proportion|正比',
  world: W,
  note: 'T 必须是热力学温度（K），不是摄氏温度 —— 用摄氏度代入会算出负数。\nR = 8.31 J/(mol·K)。\np 用 Pa、V 用 m³，单位不统一时先换算（1 L = 1e-3 m³，1 atm = 1.013e5 Pa）。\n玻意耳、查理、盖-吕萨克三条都是它在某个量不变时的特例，不是另外三条独立知识。',
  def: null,
});

put('phys_boyle|玻意耳定律', {
  up: ['ideal_gas|理想气体'],
  kind: '法则',
  symbols: { p1_gas: 'p1_gas', V1_gas: 'V1_gas', p2_gas: 'p2_gas', V2_gas: 'V2_gas' },
  calc: {
    p2_gas: 'p1_gas*V1_gas/V2_gas',
    V2_gas: 'p1_gas*V1_gas/p2_gas',
    p1_gas: 'p2_gas*V2_gas/V1_gas',
    V1_gas: 'p2_gas*V2_gas/p1_gas',
  },
  form: 'p1*V1 = p2*V2   （T 不变）',
  math_form: 'inverse_proportion|反比',
  world: W,
  note: '等温过程：一定质量的气体，温度不变时压强与体积成反比。\n它是 pV = nRT 在 T 不变时的特例（nRT 是常数）。\n「一定质量」不能少 —— 漏气或充气时这条不成立。',
  def: null,
});

put('phys_charles|查理定律', {
  up: ['ideal_gas|理想气体'],
  kind: '法则',
  symbols: { p1_gas: 'p1_gas', T1_gas: 'T1_gas', p2_gas: 'p2_gas', T2_gas: 'T2_gas' },
  calc: {
    p2_gas: 'p1_gas*T2_gas/T1_gas',
    T2_gas: 'p2_gas*T1_gas/p1_gas',
    p1_gas: 'p2_gas*T1_gas/T2_gas',
    T1_gas: 'p1_gas*T2_gas/p2_gas',
  },
  form: 'p1/T1 = p2/T2   （V 不变）',
  math_form: 'direct_proportion|正比',
  world: W,
  note: '等容过程：一定质量的气体，体积不变时压强与热力学温度成正比。\nT 必须是热力学温度。用摄氏度算会得出完全错误的结果 ——\n比如「从 27°C 升到 127°C，压强变几倍」，答案不是 127/27 而是 400/300。',
  def: null,
});

put('phys_gay_lussac|盖-吕萨克定律', {
  up: ['ideal_gas|理想气体'],
  kind: '法则',
  symbols: { V1_gas: 'V1_gas', T1_gas: 'T1_gas', V2_gas: 'V2_gas', T2_gas: 'T2_gas' },
  calc: {
    V2_gas: 'V1_gas*T2_gas/T1_gas',
    T2_gas: 'V2_gas*T1_gas/V1_gas',
    V1_gas: 'V2_gas*T1_gas/T2_gas',
    T1_gas: 'V1_gas*T2_gas/V2_gas',
  },
  form: 'V1/T1 = V2/T2   （p 不变）',
  math_form: 'direct_proportion|正比',
  world: W,
  note: '等压过程：一定质量的气体，压强不变时体积与热力学温度成正比。\n典型情境：带活塞的气缸，活塞自由移动且外界压强不变。\n同样必须用热力学温度。',
  def: null,
});

put('phys_first_law|热力学第一定律', {
  up: ['internal_energy|内能', 'heat|热量'],
  kind: '法则',
  symbols: { dU_int: 'dU_int', Q_heat: 'Q_heat', W_gas: 'W_gas' },
  calc: {
    dU_int: 'Q_heat + W_gas',
    Q_heat: 'dU_int - W_gas',
    W_gas: 'dU_int - Q_heat',
  },
  form: 'ΔU = Q + W',
  math_form: 'linear_function|一次函数',
  world: W,
  note: '符号约定是这一条最容易错的地方，必须先定死：\n  Q > 0 表示**吸热**，Q < 0 表示放热；\n  W > 0 表示**外界对气体做功**（压缩），W < 0 表示气体对外做功（膨胀）。\n所以「气体等压膨胀、吸热」时：Q > 0、W < 0，ΔU 可能正也可能负，看哪个大。\n符号反了结果会错得很隐蔽 —— 数值有限、ok:true，只是答案符号错。\n另：ΔU 只由初末温度定（理想气体），与路径无关；Q 和 W 都与路径有关。',
  def: null,
});

put('phys_gas_work|气体等压做功', {
  up: ['phys_first_law|热力学第一定律'],
  kind: '法则',
  symbols: { W_gas: 'W_gas', p_gas: 'p_gas', dV_gas: 'dV_gas' },
  calc: {
    W_gas: '-p_gas*dV_gas',
    p_gas: '-W_gas/dV_gas',
    dV_gas: '-W_gas/p_gas',
  },
  form: 'W = -p*ΔV   （外界对气体做功）',
  math_form: 'direct_proportion|正比',
  world: W,
  note: '等压过程气体对外做功 pΔV，所以外界对气体做功 W = -pΔV。\n负号不能省：膨胀时 ΔV > 0，外界做的是负功（气体对外做功）。\n这和热一律里的 W 是同一个 W，符号约定必须一致。\n非等压过程不能直接用 pΔV —— 那时要用 p-V 图线下面积。',
  def: null,
});

put('phys_molecular_count|分子数与物质的量', {
  up: ['avogadro_constant|阿伏伽德罗常数'],
  kind: '法则',
  symbols: { N_mol: 'N_mol', n_mol: 'n_mol', NA: 'NA' },
  calc: {
    N_mol: 'n_mol*NA',
    n_mol: 'N_mol/NA',
  },
  form: 'N = n*NA',
  math_form: 'direct_proportion|正比',
  world: W,
  note: 'NA = 6.02e23 /mol。\n这是宏观（物质的量）到微观（分子个数）的唯一桥。\nn 也可以由质量求：n = m/M（M 是摩尔质量），那一步不在这里，走摩尔质量的定义。',
  def: null,
});

put('phys_molecular_mass|分子质量', {
  up: ['avogadro_constant|阿伏伽德罗常数'],
  kind: '法则',
  symbols: { m_mol: 'm_mol', M_mol: 'M_mol', NA: 'NA' },
  calc: {
    m_mol: 'M_mol/NA',
    M_mol: 'm_mol*NA',
  },
  form: 'm = M / NA',
  math_form: 'inverse_proportion|反比',
  world: W,
  note: '摩尔质量（g/mol 或 kg/mol）除以 NA 就是一个分子的质量。\nM 用 kg/mol 时 m 得 kg —— 单位要跟着走，别把 g/mol 当 kg/mol 用。\n另一个常见求法是从密度和体积算：m = ρV/N，两条路结果应该一致。',
  def: null,
});

raw.entries = ENT;
fs.writeFileSync(P, JSON.stringify(raw, null, 2));
console.log('义原', before, '→', Object.keys(ENT).length);

setSememes(ENT);
let p = 0, f = 0;
const t = (law, bind, want, tol = 1e-9) => {
  const r = calcPhys(law, bind);
  const ok = r.ok && Math.abs(r.value - want) <= tol * Math.max(1, Math.abs(want));
  console.log(ok ? '  ✓' : '  ✗', law, JSON.stringify(bind), '→',
    r.ok ? Number(r.value).toPrecision(8) : r.reason);
  ok ? p++ : f++;
  return r;
};

// 状态方程：1 mol, 300 K, 8.31 → V = 8.31*300/1e5 = 0.02493 m³
t('phys_ideal_gas_law', { n_mol: 1, R_gas: 8.31, T_gas: 300, p_gas: 1e5 }, 8.31 * 300 / 1e5);
// 求 T：p=1e5, V=0.02493, n=1 → 300
t('phys_ideal_gas_law', { p_gas: 1e5, V_gas: 0.02493, n_mol: 1, R_gas: 8.31 }, 300);
// 求 n：p=1e5, V=0.02493, T=300 → 1
t('phys_ideal_gas_law', { p_gas: 1e5, V_gas: 0.02493, R_gas: 8.31, T_gas: 300 }, 1);

// 玻意耳：p1=1e5, V1=2e-3, V2=1e-3 → p2=2e5
t('phys_boyle', { p1_gas: 1e5, V1_gas: 2e-3, V2_gas: 1e-3 }, 2e5);
t('phys_boyle', { p1_gas: 1e5, V1_gas: 2e-3, p2_gas: 2e5 }, 1e-3);
// 查理：27°C=300K → 127°C=400K，p1=1e5 → p2=1.3333e5
t('phys_charles', { p1_gas: 1e5, T1_gas: 300, T2_gas: 400 }, 1e5 * 400 / 300);
// 盖-吕萨克：V1=1e-3, T1=300, T2=600 → V2=2e-3
t('phys_gay_lussac', { V1_gas: 1e-3, T1_gas: 300, T2_gas: 600 }, 2e-3);

// 热一律：吸热 500 J、外界做功 200 J → ΔU=700
t('phys_first_law', { Q_heat: 500, W_gas: 200 }, 700);
// 吸热 500 J、气体膨胀对外做功 200 J（W=-200）→ ΔU=300
t('phys_first_law', { Q_heat: 500, W_gas: -200 }, 300);
// 绝热压缩：Q=0, W=200 → ΔU=200
t('phys_first_law', { Q_heat: 0, W_gas: 200 }, 200);
// 气体做功：p=1e5, ΔV=1e-3（膨胀）→ W=-100 J
t('phys_gas_work', { p_gas: 1e5, dV_gas: 1e-3 }, -100);
// 压缩 ΔV=-1e-3 → W=+100
t('phys_gas_work', { p_gas: 1e5, dV_gas: -1e-3 }, 100);

// 分子数：n=2, NA=6.02e23 → 1.204e24
t('phys_molecular_count', { n_mol: 2, NA: 6.02e23 }, 1.204e24);
// 分子质量：M=18e-3 kg/mol（水）→ 2.99e-26 kg
t('phys_molecular_mass', { M_mol: 18e-3, NA: 6.02e23 }, 18e-3 / 6.02e23);

console.log(`\n═══ 通过 ${p} / 失败 ${f} ═══`);
process.exit(f ? 1 : 0);
