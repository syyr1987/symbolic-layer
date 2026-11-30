/* ══════════════════════════════════════════════════════════
 * 物质结构与性质 —— 杂化、VSEPR、晶体、晶胞、配合物
 * ══════════════════════════════════════════════════════════
 *
 *   课本来源：选必2 全书（第一章 原子结构、第二章 分子结构、
 *            第三章 晶体结构与性质）
 *
 *   ── 这一层跟前面几层的关系 ──
 *
 *   atom.mjs 已经解决了「电子怎么排」（aufbauConfig / aufbauShells）。
 *   这一层解决「排完之后**分子长什么样、晶体长什么样**」。
 *
 *   电子排布 → 杂化 → 空间构型 → 分子间作用力 → 晶体类型 → 晶胞
 *   这是一条因果链，不是并列关系。
 *
 *   ── 能硬算的 ──
 *
 *   ① 孤对电子数    (a − x·b)/2 —— 纯代数
 *   ② 杂化类型      价层电子对数 2/3/4 → sp/sp2/sp3
 *   ③ 空间构型      电子对数 + 孤对数 → 直线/V形/三角锥/正四面体
 *   ④ 晶胞原子数    顶点 1/8、棱 1/4、面心 1/2、体内 1
 *   ⑤ 晶体密度      ρ = n·M / (N_A · a³)
 *   ⑥ 配位数        由堆积方式定（sc 6 / bcc 8 / fcc 12）
 *
 *   ── 不能硬算的 ──
 *
 *   具体物质**实际**是哪种晶体 —— 要看实验（X 射线衍射）。
 *   这里给的是**判据**（按构成微粒和作​用力类型分类），不是查表。
 *   例外很多：石墨是混合型晶体（层内共价、层间范德华），
 *   这个不能硬塞进四分类。
 */

/* ══════════════════════════════════════════════
 * 一、VSEPR 与杂化
 * ══════════════════════════════════════════════ */

/** 能级容纳电子数（课本第 128 行：奇数序列 1,3,5,7… 的 2 倍） */
export const SUBSHELL_CAPACITY = { s: 2, p: 6, d: 10, f: 14 };

/** 第 n 能层最多容纳 2n² 个电子 */
export function shellCapacity(n) {
  const k = Number(n);
  if (!Number.isInteger(k) || k < 1 || k > 7) {
    return { ok: false, reason: `能层序数必须是 1~7 的整数（收到 ${n}）` };
  }
  return {
    ok: true, n: k, capacity: 2 * k * k,
    subshells: ['s', 'p', 'd', 'f'].slice(0, k),
    reason: `第 ${k} 能层最多容纳 2×${k}² = ${2 * k * k} 个电子（${['s', 'p', 'd', 'f'].slice(0, k).join('/')} 共 ${['s', 'p', 'd', 'f'].slice(0, k).length} 个能级）`,
  };
}

/** 配位原子提供的电子数（中学公式里的 b） */
export const LIGAND_ELECTRONS = {
  H: 1, F: 1, Cl: 1, Br: 1, I: 1,
  O: 2, S: 2,
  N: 3,
};

/** 中心原子价电子数（主族） */
const VALENCE_ELECTRONS = {
  H: 1, Be: 2, B: 3, C: 4, N: 5, O: 6, F: 7,
  Si: 4, P: 5, S: 6, Cl: 7, Br: 7, I: 7, Al: 3,
};

/**
 * 孤对电子数 = (a − x·b) / 2
 *
 *   a = 中心原子价电子数（**阴离子加电荷数、阳离子减电荷数**）
 *   x = 配位原子个数
 *   b = 每个配位原子提供的电子数（H/卤素 1，O/S 2，N 3）
 *
 *   ── 验算 ──
 *   CH₄ : (4 − 4×1)/2 = 0
 *   NH₃ : (5 − 3×1)/2 = 1
 *   H₂O : (6 − 2×1)/2 = 2
 *   CO₂ : (4 − 2×2)/2 = 0
 *   SO₂ : (6 − 2×2)/2 = 1
 *   NH₄⁺: (5−1 − 4×1)/2 = 0
 *   H₃O⁺: (6−1 − 3×1)/2 = 1
 */
export function lonePairCount({ center, ligands = [], charge = 0 } = {}) {
  if (!center) return { ok: false, reason: '要给中心原子符号' };
  const a0 = VALENCE_ELECTRONS[center];
  if (a0 === undefined) {
    return {
      ok: false,
      reason: `中心原子「${center}」不在中学范围（只支持 ${Object.keys(VALENCE_ELECTRONS).join('/')}）`,
    };
  }
  const a = a0 - Number(charge);
  let bSum = 0;
  for (const l of ligands) {
    const b = LIGAND_ELECTRONS[l];
    if (b === undefined) {
      return { ok: false, reason: `配位原子「${l}」不在表里（只支持 ${Object.keys(LIGAND_ELECTRONS).join('/')}）` };
    }
    bSum += b;
  }
  const raw = a - bSum;
  if (raw < 0) {
    return {
      ok: false,
      reason: `a − x·b = ${a} − ${bSum} = ${raw} < 0 —— 配位原子太多或电荷给反了`,
    };
  }
  if (raw % 2 !== 0) {
    return { ok: false, reason: `a − x·b = ${raw} 是奇数，除不尽 —— 检查一下电荷符号` };
  }
  return {
    ok: true,
    lonePairs: raw / 2,
    a, x: ligands.length, bSum,
    reason: `孤对数 = (${a} − ${ligands.length} 个配位原子共 ${bSum}) / 2 = ${raw / 2}`,
  };
}

/** VSEPR 电子对数 → 电子对空间构型 + 杂化 */
const VSEPR_BY_PAIRS = {
  2: { shape: '直线形', angle: '180°', hybrid: 'sp' },
  3: { shape: '平面三角形', angle: '120°', hybrid: 'sp2' },
  4: { shape: '正四面体', angle: '109°28′', hybrid: 'sp3' },
};

/**
 * 电子对数 + 孤对数 → 分子实际空间构型 + **实际键角**。
 *
 *   ⚠ 键角不是 VSEPR 的理想角 —— 孤对电子只被一个原子核吸引，
 *   「胖」一些，排斥力比成键电子对大，会把键角压小：
 *
 *     CH₄  (4-0)  109°28′   理想值，无孤对
 *     NH₃  (4-1)  107°      1 对孤对压小约 2.5°
 *     H₂O  (4-2)  104.5°    2 对孤对压小约 5°
 *     SO₂  (3-1)  约 119°   1 对孤对压小约 1°（sp2 的孤对在平面内，压缩小）
 *
 *   写「109°28′」当 H₂O 的键角是错的 —— 那是电子对的角，不是原子的角。
 */
const MOLECULE_SHAPE = {
  '2-0': { shape: '直线形', angle: '180°' },
  '3-0': { shape: '平面三角形', angle: '120°' },
  '3-1': { shape: 'V 形（折线形）', angle: '约 119°（孤对压缩约 1°）' },
  '4-0': { shape: '正四面体', angle: '109°28′' },
  '4-1': { shape: '三角锥', angle: '107°（孤对压缩约 2.5°）' },
  '4-2': { shape: 'V 形（折线形）', angle: '104.5°（孤对压缩约 5°）' },
};

/**
 * 杂化类型 + 空间构型。
 *
 *   先算孤对数 → 加 σ 键数 = 价层电子对数 → 查表得杂化。
 *
 *   ⚠ **VSEPR 电子对构型 ≠ 分子空间构型**。
 *   H₂O 的电子对构型是正四面体（4 对），但分子构型是 V 形（2 个孤对看不见）。
 *   这是最常混的地方。
 */
export function hybridizationOf({ center, ligands = [], charge = 0 } = {}) {
  const lp = lonePairCount({ center, ligands, charge });
  if (!lp.ok) return lp;

  const bondPairs = ligands.length;
  const pairs = bondPairs + lp.lonePairs;
  const v = VSEPR_BY_PAIRS[pairs];
  if (!v) {
    return {
      ok: false,
      reason: `价层电子对 ${pairs} 对，超出 sp/sp2/sp3 范围（只支持 2~4 对）`,
    };
  }

  const key = `${pairs}-${lp.lonePairs}`;
  const mol = MOLECULE_SHAPE[key];
  if (!mol) {
    return {
      ok: false,
      reason: `${pairs} 对电子含 ${lp.lonePairs} 对孤对 —— 这个组合在中学范围没有标准构型`,
    };
  }

  return {
    ok: true,
    center, ligands, charge,
    bondPairs, lonePairs: lp.lonePairs,
    electronPairs: pairs,
    vseprShape: v.shape,
    idealAngle: v.angle,
    bondAngle: mol.angle,
    hybridization: v.hybrid,
    moleculeShape: mol.shape,
    caveat: 'VSEPR 电子对构型 ≠ 分子空间构型，键角也不是理想角 —— 孤对排斥大，会把键角压小（H₂O 104.5° 不是 109°28′）',
    reason: `${center} 有 ${bondPairs} 个 σ 键 + ${lp.lonePairs} 对孤对 = ${pairs} 对价层电子 → ${v.hybrid} 杂化，电子对构型 ${v.shape}，分子构型 ${mol.shape}（键角 ${mol.angle}）`,
  };
}

/* ══════════════════════════════════════════════
 * 二、晶体类型
 * ══════════════════════════════════════════════ */

/**
 * 四类晶体对比（课本第 2103 行：分子/共价/金属/离子）。
 *
 *   判据不是「由什么元素组成」，是「**微粒之间靠什么力**」。
 */
export const CRYSTAL_TYPE = {
  '分子晶体': {
    particles: '分子',
    force: '分子间作用力（范德华力 / 氢键）',
    properties: '熔点低、硬度小、易挥发、固态不导电',
    examples: ['干冰 CO2', '碘 I2', '冰 H2O', '多数有机物'],
    note: '分子**内**是共价键，分子**间**是范德华力 —— 熔化时只破分子间力，不破共价键',
  },
  '共价晶体': {
    particles: '原子',
    force: '共价键（空间网状）',
    properties: '熔点极高、硬度极大、不导电（除硅外）',
    examples: ['金刚石', '晶体硅', 'SiO2（石英）', 'SiC（金刚砂）'],
    note: '整个晶体是一个「巨分子」，没有独立分子 —— 熔化要断共价键，所以熔点极高',
  },
  '金属晶体': {
    particles: '金属阳离子 + 自由电子',
    force: '金属键',
    properties: '导电导热、有延展性、熔点跨度大（Hg −39℃ 到 W 3410℃）',
    examples: ['所有金属单质', '合金'],
    note: '自由电子是「电子气」，这是金属导电和延展性的根源',
  },
  '离子晶体': {
    particles: '阳离子 + 阴离子',
    force: '离子键',
    properties: '熔点较高、硬而脆、固态不导电熔融导电',
    examples: ['NaCl', 'CaO', 'NaOH', 'Na2SO4'],
    note: '固态不导电是因为离子被固定住；熔融或溶于水后离子自由移动才导电',
  },
};

/**
 * 按「构成微粒 + 作用力」判晶体类型。
 *
 *   ⚠ 这是**判据不是查表**。例外很多：
 *     石墨 = 混合型（层内共价 + 层间范德华），塞不进四分类；
 *     SiO₂ 是共价晶体但含两种元素；
 *     金属氧化物（Na₂O）是离子晶体不是金属晶体。
 */
export function crystalTypeOf(formula, { isMetal = false, isNetworkSolid = false } = {}) {
  const s = String(formula || '').trim();
  if (!s) return { ok: false, reason: '要给化学式' };

  if (isMetal) {
    const t = CRYSTAL_TYPE['金属晶体'];
    return {
      ok: true, formula: s, type: '金属晶体',
      particles: t.particles, force: t.force, properties: t.properties,
      reason: `${s} 是金属单质 → 金属晶体（金属阳离子 + 自由电子，金属键）`,
    };
  }
  if (isNetworkSolid) {
    const t = CRYSTAL_TYPE['共价晶体'];
    return {
      ok: true, formula: s, type: '共价晶体',
      particles: t.particles, force: t.force, properties: t.properties,
      reason: `${s} 是空间网状结构 → 共价晶体（原子间全靠共价键）`,
    };
  }
  if (/^[A-Z][a-z]?\d*$/.test(s) && s.length <= 3) {
    const t = CRYSTAL_TYPE['共价晶体'];
    return {
      ok: true, formula: s, type: '共价晶体（待确认）',
      particles: t.particles, force: t.force,
      doubt: [`${s} 看着像单质，但单质也可能是分子晶体（如 I₂）或金属晶体 —— 光凭化学式判不了，要看结构`],
      reason: `${s} 单质，默认按共价晶体（金刚石型）处理，但 I₂/S₈ 这类是分子晶体 —— 必须补结构信息`,
    };
  }
  if (/(OH|NO3|SO4|CO3|NH4|PO4|HCO3|HSO4|MnO4|Cr2O7)/.test(s)) {
    const t = CRYSTAL_TYPE['离子晶体'];
    return {
      ok: true, formula: s, type: '离子晶体',
      particles: t.particles, force: t.force, properties: t.properties,
      reason: `${s} 含多原子离子团 → 离子晶体（阳离子 + 阴离子，离子键）`,
    };
  }

  /* ── 金属 + 非金属的二元化合物 → 离子晶体 ──
   *
   *   NaCl、CaO、MgS 都是离子晶体。判据是「活泼金属 + 活泼非金属」。
   *
   *   ⚠ 例外：AlCl₃、BeCl₂ 是**共价**化合物（Al³⁺ 极化能力强，把 Cl⁻ 的
   *   电子云拉过来，键变成共价）。所以判成离子晶体时要提示这个例外。 */
  const elems = s.match(/[A-Z][a-z]?/g) || [];
  const uniq = [...new Set(elems)];
  const hasMetal = uniq.some(e => isMetalSymbol(e));
  const hasNonmetal = uniq.some(e => !isMetalSymbol(e) && e !== 'H');
  if (hasMetal && hasNonmetal) {
    const t = CRYSTAL_TYPE['离子晶体'];
    return {
      ok: true, formula: s, type: '离子晶体',
      particles: t.particles, force: t.force, properties: t.properties,
      doubt: /^(Al|Be)/.test(s)
        ? [`${s} 按组成判是离子晶体，但 AlCl₃/BeCl₂ 实际是**共价**化合物（阳离子极化能力强，把阴离子电子云拉成共价键）—— 这个必须查实验，判据在这里失效`]
        : undefined,
      reason: `${s} 是金属 + 非金属的二元化合物 → 离子晶体（金属阳离子 + 非金属阴离子，离子键）`,
    };
  }

  const t = CRYSTAL_TYPE['分子晶体'];
  return {
    ok: true, formula: s, type: '分子晶体',
    particles: t.particles, force: t.force, properties: t.properties,
    doubt: [`${s} 由非金属元素组成 → 分子晶体。但 SiO₂、SiC 是共价晶体（空间网状），光凭化学式判不了，要看结构`],
    reason: `${s} 全由非金属元素组成 → 分子晶体（分子间范德华力）`,
  };
}

/* 金属元素判断（跟 bond.mjs 的 isMetal 保持同一份名单，避免两套标准） */
const METAL_SET = new Set(('Li Be Na Mg Al K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn '
  + 'Ga Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu '
  + 'Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr '
  + 'Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv').split(/\s+/));
function isMetalSymbol(sym) { return METAL_SET.has(sym); }

/* ══════════════════════════════════════════════
 * 三、氢键
 * ══════════════════════════════════════════════ */

/**
 * 氢键：X—H···Y，X 和 Y 是**电负性很大的原子**。
 *
 *   课本原话（第 1794 行）：
 *   「X—H…Y—（X、Y 为 N、O、F）」
 *
 *   ── 为什么只有 N/O/F ──
 *
 *   电负性要大到把 H 的电子云拉走，H 才带部分正电荷，
 *   才能跟另一个高电负性原子的孤对被吸引。
 *   Cl 电负性 3.16 也不小，但原子半径大、电子云分散，氢键很弱（一般不算）。
 *
 *   ── 氢键的三个后果（都是「反常」）──
 *
 *   ① 沸点反常：H₂O(100℃) > H₂S(−60℃)、HF(20℃) > HCl(−85℃)、NH₃(−33℃) > PH₃(−88℃)
 *   ② 冰的密度比水小：氢键有方向性，结冰时形成空旷的四面体网络
 *   ③ 水的比热容大：氢键要断要吸能
 */
export const HYDROGEN_BOND = {
  atoms: ['N', 'O', 'F'],
  notation: 'X—H···Y（X、Y 为 N、O、F）',
  strength: '比范德华力强、比共价键弱（约 20 kJ/mol vs 共价键 400 kJ/mol）',
  source: '选必2 第 1794 行',
  consequences: [
    '沸点反常：H₂O > H₂S、HF > HCl、NH₃ > PH₃（同族从上到下本该降）',
    '冰的密度比水小：氢键有方向性，结冰形成空旷四面体网络',
    '水的比热容大：破坏氢键要吸收能量',
  ],
  caveat: 'Cl 电负性也不小（3.16）但原子半径大、电子云分散，氢键太弱，中学不算',
};

/**
 * 判结构简式能不能形成分子间氢键。
 *
 *   条件：有 X—H 键，且 X ∈ {N, O, F}。
 *
 *   ⚠ **分子内氢键 vs 分子间氢键要区分**：
 *     邻硝基苯酚形成**分子内**氢键 → 沸点比间/对位低
 *     对硝基苯酚形成**分子间**氢键 → 沸点高
 *     这里只判「能不能形成」，不判「形成在分子内还是分子间」——
 *     那要看几何位置，字符串判不了。
 */
export function canFormHydrogenBond(structural) {
  const s = String(structural || '').replace(/\s/g, '');
  if (!s) return { ok: false, reason: '要给结构简式' };

  const hits = [];
  /* N—H / O—H / F—H 有**三种写法**，都要认：
   *
   *   ① 后缀  —OH       CH3CH2OH、CH3COOH
   *   ② 前缀  HO—       HOC6H4COOH（水杨酸）
   *   ③ 分子式 H2O       H 在数字前，O 在后（不是键的方向，是分子式的写法）
   *
   *   ③ 要卡边界：`CH3OH` 里的 `H3O` 不是 O—H（H3 属于 C），
   *   所以 H 前面不能紧跟字母。 */
  if (/NH/.test(s)) hits.push('N—H');
  if (/OH/.test(s) || /HO(?=[A-Z])/.test(s) || /(?:^|[^A-Za-z])H\d*[ONF]/.test(s)) hits.push('O—H');
  if (/FH/.test(s) || /HF/.test(s) || /(?:^|[^A-Za-z])H\d*F/.test(s)) hits.push('F—H');

  if (hits.length === 0) {
    return {
      ok: true, structural: s, can: false,
      reason: `${s} 里没有 N—H / O—H / F—H，不能形成氢键`,
    };
  }
  return {
    ok: true, structural: s, can: true, bonds: hits,
    caveat: '只判「能不能」，不判「分子内还是分子间」—— 邻硝基苯酚是分子内氢键（沸点低），对位是分子间（沸点高），这要看几何位置',
    reason: `${s} 有 ${hits.join('、')}，能形成氢键`,
  };
}

/* ══════════════════════════════════════════════
 * 四、晶胞
 * ══════════════════════════════════════════════ */

/**
 * 立方晶胞三种堆积方式。
 *
 *   ── 原子数怎么数 ──
 *
 *   顶点原子被 8 个晶胞共用 → 每个算 1/8
 *   棱上原子被 4 个晶胞共用 → 每个算 1/4
 *   面心原子被 2 个晶胞共用 → 每个算 1/2
 *   体内原子不共用 → 算 1
 *
 *   简单立方：8 顶点 → 8×1/8 = 1
 *   体心立方：8 顶点 + 1 体心 → 1 + 1 = 2
 *   面心立方：8 顶点 + 6 面心 → 1 + 3 = 4
 */
export const UNIT_CELL = {
  '简单立方': {
    atoms: 1,
    coordination: 6,
    packing: '52%',
    calc: '8 顶点 × 1/8 = 1',
    examples: ['Po（钋）'],
  },
  '体心立方': {
    atoms: 2,
    coordination: 8,
    packing: '68%',
    calc: '8 顶点 × 1/8 + 1 体心 = 2',
    examples: ['Na', 'K', 'Fe（α）', 'W'],
  },
  '面心立方': {
    atoms: 4,
    coordination: 12,
    packing: '74%',
    calc: '8 顶点 × 1/8 + 6 面心 × 1/2 = 1 + 3 = 4',
    examples: ['Cu', 'Ag', 'Au', 'Al', 'Ni'],
  },
};

/**
 * 晶胞含原子数（按顶点/棱/面/体内分别计数）。
 */
export function atomsPerCell({ corners = 0, edges = 0, faces = 0, inside = 0 } = {}) {
  const n = corners / 8 + edges / 4 + faces / 2 + inside;
  const detail = [];
  if (corners) detail.push(`${corners} 顶点 × 1/8 = ${corners / 8}`);
  if (edges) detail.push(`${edges} 棱 × 1/4 = ${edges / 4}`);
  if (faces) detail.push(`${faces} 面心 × 1/2 = ${faces / 2}`);
  if (inside) detail.push(`${inside} 体内 × 1 = ${inside}`);
  return {
    ok: true,
    atoms: n,
    detail,
    reason: `${detail.join('  +  ')} = ${n} 个原子`,
  };
}

/**
 * 晶胞密度 ρ = n·M / (N_A · a³)
 *
 *   n = 晶胞含的原子（或化学式单元）数
 *   M = 摩尔质量 g/mol
 *   a = 晶胞边长 **cm**（不是 pm！1 pm = 1e-10 cm）
 *   N_A = 6.02e23
 *
 *   ⚠ 单位是最容易错的地方。课本给 a 一般用 pm，代进去之前必须 ×1e-10。
 */
export function crystalDensity({ n, M, a_pm } = {}) {
  const nn = Number(n), mm = Number(M), a = Number(a_pm);
  if (!isFinite(nn) || nn <= 0) return { ok: false, reason: `晶胞原子数必须为正（收到 ${n}）` };
  if (!isFinite(mm) || mm <= 0) return { ok: false, reason: `摩尔质量必须为正（收到 ${M}）` };
  if (!isFinite(a) || a <= 0) return { ok: false, reason: `晶胞边长必须为正（收到 ${a_pm} pm）` };

  const a_cm = a * 1e-10;
  const V = Math.pow(a_cm, 3);
  const NA = 6.02e23;
  const rho = (nn * mm) / (NA * V);

  return {
    ok: true,
    n: nn, M: mm, a_pm: a, a_cm,
    volume: V,
    density: rho,
    unit: 'g/cm³',
    caveat: 'a 必须是 pm（1 pm = 1e-10 cm）；直接把 pm 当代进去会差 10³⁰ 倍。另外 M 用取整值（Cu 64 而非 63.55）会让结果偏 1% 左右',
    reason: `ρ = ${nn} × ${mm} / (6.02e23 × (${a}×10⁻¹⁰)³) = ${rho.toFixed(3)} g/cm³`,
  };
}

/* ══════════════════════════════════════════════
 * 五、配合物
 * ══════════════════════════════════════════════ */

/**
 * 配离子解析：[Cu(NH3)4]2+
 *
 *   中心离子  Cu2+
 *   配体      NH3
 *   配位数    4（配体的个数，不是配位原子的个数）
 *   配位原子  N（配体里直接跟中心离子成键的原子）
 *
 *   ⚠ **配位数 ≠ 配体数**。像 [Cu(EDTA)]²⁻ 里 EDTA 是一个配体但有 6 个配位原子，
 *   配位数是 6 不是 1。中学范围的配体都是单齿（一个配体一个配位原子），所以相等。
 */
export function parseComplex(formula) {
  const s = String(formula || '').replace(/\s/g, '');
  if (!s) return { ok: false, reason: '要给配合物化学式' };

  const m = s.match(/\[([A-Z][a-z]?)((?:\([^)]+\)\d*)+)\](\d*[+-])?/);
  if (!m) {
    return {
      ok: false,
      reason: `${s} 里没找到 [中心离子(配体)n] 的结构 —— 不是配离子形式`,
    };
  }

  const centerSym = m[1];
  const ligandPart = m[2];
  const chargeStr = m[3] || '';

  const ligs = [];
  const re = /\(([^)]+)\)(\d*)/g;
  let lm;
  while ((lm = re.exec(ligandPart)) !== null) {
    ligs.push({ name: lm[1], count: lm[2] ? Number(lm[2]) : 1 });
  }
  if (ligs.length === 0) {
    return { ok: false, reason: `${s} 里没解析出配体` };
  }

  const totalLigands = ligs.reduce((a, b) => a + b.count, 0);

  /* 配位原子：配体里**直接跟中心离子成键**的那个原子。
   *
   *   ⚠ 不能按元素顺序猜 —— CN⁻ 是**碳**配位（C 端有孤对，N 端没有），
   *   虽然 N 电负性更大。这是最经典的坑：K₃[Fe(CN)₆] 里配位原子是 C，
   *   写成 N 就错了。
   *
   *   中学常见配体的配位原子：
   *     NH₃ → N    H₂O → O    CN⁻ → C    CO → C    SCN⁻ → S（或 N，两种配位都有）
   *     Cl⁻/Br⁻/I⁻ → 卤素本身
   */
  const DONOR_OVERRIDE = { 'CN': 'C', 'CO': 'C', 'SCN': 'S', 'NO2': 'N' };
  const donorOf = (lig) => {
    if (DONOR_OVERRIDE[lig]) return DONOR_OVERRIDE[lig];
    /* 单原子配体（Cl⁻、Br⁻）直接就是配位原子 */
    if (LIGAND_ELECTRONS[lig]) return lig;
    /* 其余按 N → O → S → 卤素 → C 找 */
    for (const el of ['N', 'O', 'S', 'F', 'Cl', 'Br', 'I', 'C']) {
      if (lig.includes(el)) return el;
    }
    return null;
  };
  const donors = ligs.map(l => ({ ligand: l.name, count: l.count, donor: donorOf(l.name) }));

  let charge = 0;
  if (chargeStr) {
    const sign = chargeStr.endsWith('-') ? -1 : 1;
    const num = chargeStr.replace(/[+-]/g, '');
    charge = sign * (num ? Number(num) : 1);
  }

  return {
    ok: true,
    formula: s,
    center: centerSym,
    ligands: donors,
    coordinationNumber: totalLigands,
    charge,
    caveat: '配位数 ≠ 配体数 —— 中学配体都是单齿所以相等；EDTA 这类多齿配体一个配体占多个配位数',
    reason: `${s}：中心离子 ${centerSym}，配体 ${donors.map(d => `${d.ligand}×${d.count}`).join('、')}，配位数 ${totalLigands}，配位原子 ${donors.map(d => d.donor).filter(Boolean).join('/')}`,
  };
}

/* ══════════════════════════════════════════════
 * 六、汇总
 * ══════════════════════════════════════════════ */

export const STRUCTURE_SOURCE = {
  shell: '选必2 第一章第一节（能层与能级，第 109-129 行）',
  aufbau: '选必2 第一章第三节（构造原理与电子排布式）—— 实现在 atom.mjs',
  vsepr: '选必2 第二章（VSEPR + 杂化轨道理论，第 1429-1500 行）',
  hydrogenBond: '选必2 第二章第三节（氢键，第 1789-1795 行）',
  crystal: '选必2 第三章（晶体类型，第 2103 行）',
  unitCell: '选必2 第三章第一节（晶胞，第 2225-2233 行）',
  complex: '选必2 第三章第四节（配合物）',
};

export const STRUCTURE_CAPABILITIES = [
  'SUBSHELL_CAPACITY / shellCapacity(n) → 能级容纳电子数（s2 p6 d10 f14）、第 n 层 2n²',
  'lonePairCount({center,ligands,charge}) → 孤对电子数 (a−x·b)/2（阴离子加电荷、阳离子减电荷）',
  'hybridizationOf({center,ligands,charge}) → 杂化类型 + VSEPR 构型 + 分子实际构型（两个要分清）',
  'CRYSTAL_TYPE → 四类晶体对比（构成微粒 / 作用力 / 性质 / 例子）',
  'crystalTypeOf(化学式) → 按微粒+作用力判晶体类型（判据不是查表，带例外提示）',
  'HYDROGEN_BOND → 氢键 X—H···Y（X/Y 限 N/O/F）+ 三个反常后果',
  'canFormHydrogenBond(结构简式) → 判能不能形成氢键（不判分子内/分子间）',
  'UNIT_CELL → 简单/体心/面心立方的原子数、配位数、空间利用率',
  'atomsPerCell({corners,edges,faces,inside}) → 顶点1/8 棱1/4 面心1/2 体内1',
  'crystalDensity({n,M,a_pm}) → ρ = n·M/(N_A·a³)（a 必须 pm，差 10³⁰ 倍的坑）',
  'parseComplex(配合物化学式) → 中心离子/配体/配位数/配位原子（配位数≠配体数）',
];
