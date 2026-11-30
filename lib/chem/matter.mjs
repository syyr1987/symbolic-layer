/**
 * 化学第零层：物质由什么构成
 *
 * ══ 为什么这一层在最下面 ══
 *
 *   原子层（atom.mjs）讲的是「一个原子长什么样」。但课本是从更前面开始的：
 *     「物质是由分子、原子等微观粒子构成的」
 *     「由一百多种元素组成的上亿种物质都是由原子、分子或离子构成的」
 *
 *   不立这一层，atom.mjs 里的质子数、电子层都是悬空的 —— 它们属于谁？
 *   属于「构成物质的粒子」。这一层就是回答「谁在构成物质」。
 *
 * ══ 这一层能算出上一层的什么 ══
 *
 *   给定一个化学式，能判断这个物质由什么粒子构成：
 *     单个元素符号（Fe、C、He） → 由原子构成
 *     含金属元素（NaCl、CuO）   → 由离子构成
 *     其余（H2O、CO2、O2）      → 由分子构成
 *
 *   判据不是硬编码名单，来自课本第四单元课题4 的「单质化学式书写」表：
 *     稀有气体        用元素符号表示（He、Ne）
 *     金属和固态非金属  习惯上用元素符号表示（Fe、C）
 *     气态非金属       在右下角写原子数（O2）
 *   反过来读：写成单个元素符号的单质，只有前面两类，两类都由原子构成。
 *
 * ══ 边界 ══
 *
 *   金属名单是**事实层数据**，不是推出来的。课本只说「金属的最外层电子
 *   一般少于 4 个」，逆命题不成立 —— 硼最外层 3 个，是 nonmetal。
 */

import { parseFormula } from './equation.mjs';

/* ══════════════════════════════════════════════════════════
 * 义原：物质构成层的法则
 * ══════════════════════════════════════════════════════════ */

export const RELATIONS = [
  {
    key: 'threeParticles',
    name: '物质由分子、原子或离子构成',
    anchors: ['上亿种物质都是由原子', '或离子构成的'],
    text: '由一百多种元素组成的上亿种物质都是由原子、分子或离子构成的',
    form: '物质 = 分子 | 原子 | 离子',
    scope: '这是「物质」这个概念的定义性表述。三选一，不是并列叠加。',
    calc: 'classifyMatter',
  },
  {
    key: 'microMacro',
    name: '微观看构成粒子，宏观看元素',
    anchors: ['构成粒子', '化学组成'],
    text: '单元小结：物质 —— 构成粒子（微观）：分子/原子/离子；化学组成（宏观）：元素',
    form: '同一物质两种视角：粒子（微观）↔ 元素（宏观）',
    scope: '元素是宏观概念，只讲种类不讲个数；粒子是微观概念，讲个数。',
    calc: 'classifyMatter / formulaMicro',
  },
  {
    key: 'moleculeSmallest',
    name: '分子是保持物质化学性质的最小粒子',
    anchors: ['构成物质的分子是保持该物质化学性质的最小粒子'],
    text: '构成物质的分子是保持该物质化学性质的最小粒子',
    form: '分子 → 保持化学性质的最小单位',
    scope: '只对「由分子构成的物质」成立。铁由原子构成，没有分子。',
    calc: null,
  },
  {
    key: 'atomSmallest',
    name: '原子是化学变化中的最小粒子',
    anchors: ['原子不能再分', '化学变化中的最小粒子'],
    text: '在化学变化中，原子不能再分，它是化学变化中的最小粒子',
    form: '化学变化中：分子可分，原子不可分',
    scope: '「不可分」限定在**化学变化**中。核反应里原子会分，那不是化学。',
    calc: 'checkBalance（equation.mjs 的配平根据）',
  },
  {
    key: 'moleculeFromAtoms',
    name: '分子由原子构成',
    anchors: ['分子是由原子构成的', '由同种原子构成'],
    text: '分子是由原子构成的。有些分子由同种原子构成，如 1 个氧分子是由 2 个氧原子构成的',
    form: '分子 = 若干原子的组合',
    scope: '同种原子构成的是单质分子（O2），不同种的是化合物分子（CO2）。',
    calc: 'moleculeAtoms',
  },
  {
    key: 'particlesMove',
    name: '微观粒子不断运动、之间有间隔',
    anchors: ['微观粒子', '总是在不断运动着', '分子之间有间隔'],
    text: '微观粒子（如分子）总是在不断运动着...气体可压缩储存于钢瓶中，这是因为分子之间有间隔',
    form: '运动 + 间隔 → 扩散、压缩、热胀冷缩',
    scope: '解释物理变化，不解释化学变化。',
    calc: null,
  },
  {
    key: 'symbolMeans',
    name: '元素符号的双重含义',
    anchors: ['元素符号表示一种', '还表示这种元素'],
    text: '元素符号表示一种元素，还表示这种元素的一个原子',
    form: 'O = 氧元素（宏观）+ 1 个氧原子（微观）',
    scope: '符号前加数字后只剩微观含义：2O 只表示 2 个氧原子，不能说 2 个氧元素。',
    calc: 'symbolMeaning',
  },
  {
    key: 'formulaMeans',
    name: '化学式表示物质、元素组成、原子个数比',
    anchors: ['化学式表示一种物质', '以及组成元素的原'],
    text: '化学式表示一种物质、表示物质的元素组成，以及组成元素的原子个数比',
    form: 'H2O = 水 + 氢氧两种元素 + 氢氧原子个数比 2:1',
    scope: '由离子构成的物质不存在分子，化学式只表示原子数的最简比。',
    calc: 'moleculeAtoms',
  },
  {
    key: 'valenceToFormula',
    name: '化合价推化学式的根据',
    anchors: ['应用化合价推求物质化学式的根据', '正、负化合价的代数和为'],
    text: '应用化合价推求物质化学式的根据是：（1）这种化合物确实存在；（2）化合物各元素正、负化合价的代数和为 0',
    form: 'Σ(化合价 × 原子数) = 0',
    scope: '两个条件缺一不可 —— 代数和为 0 只保证「配得平」，不保证「存在」。',
    calc: 'formulaFromValence',
  },
];

/* ══════════════════════════════════════════════════════════
 * 事实层：九上涉及的金属元素
 *
 *   来源：表4-2「一些常见元素和根的化合价」中的正价元素
 *        （K Na Ag Ca Mg Ba Cu Fe Al Mn Zn）
 *        + 表3-4 中额外出现的（Pt Au Hg）
 *   注意：这不是「最外层 < 4」推出来的 —— 硼最外层 3 个，是非金属。
 *        课本原文只说「金属的原子最外层电子一般都少于 4 个」，
 *        逆命题不成立。所以只能当事实层数据用。
 * ══════════════════════════════════════════════════════════ */

/* 双原子气态非金属：它们的单质化学式是 X2，不是单个符号。
 *   传单个符号进来时，调用者给的是「元素符号」而不是「化学式」，
 *   必须提醒 —— 否则 H 会被误判成由原子构成。 */
export const DIATOMIC_GAS = new Set(['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']);

export const METALS = new Set([
  'K', 'Na', 'Ag', 'Ca', 'Mg', 'Ba', 'Cu', 'Fe', 'Al', 'Mn', 'Zn',
  'Pt', 'Au', 'Hg', 'Sn', 'Pb',
]);

/* ══════════════════════════════════════════════════════════
 * 算：给定化学式，判断由什么粒子构成
 * ══════════════════════════════════════════════════════════ */

export function classifyMatter(formula) {
  const f = parseFormula(formula);
  if (!f.ok) return { ok: false, reason: `化学式解析失败：${f.reason}` };

  const syms = Object.keys(f.counts);
  const single = syms.length === 1 && f.counts[syms[0]] === 1;

  /* ① 单个元素符号 → 由原子构成
   *   课本单质书写表：用元素符号表示的只有「稀有气体」和「金属和固态非金属」。
   *   这两类都不形成分子，直接由原子堆积成物质。 */
  if (single) {
    const sym = syms[0];

    /* 但气态非金属的单质不写成单个符号 —— 传单个符号进来，说明
     *   调用者给的是元素符号，不是这个物质的化学式。 */
    if (DIATOMIC_GAS.has(sym)) {
      return {
        ok: false, formula, type: null, sym,
        reason: `「${sym}」是元素符号，不是单质的化学式 —— 气态非金属的单质写成 ${sym}2`,
        hint: `「${sym}」表示 ${sym} 元素或 1 个 ${sym} 原子；` +
          `${sym} 单质由分子构成，化学式是 ${sym}2（1 个 ${sym}2 分子由 2 个 ${sym} 原子构成）`,
        suggestion: `${sym}2`,
      };
    }

    return {
      ok: true, formula, type: 'atomic', sym,
      particles: '原子',
      reason: `化学式就是元素符号「${sym}」本身 —— 按单质书写规则，` +
        `用元素符号表示的是稀有气体、金属和固态非金属，这三类都由原子直接构成`,
      examples: '铁 Fe、铜 Cu、金刚石 C、氦 He',
    };
  }

  /* ② 含金属元素 → 由离子构成
   *   金属原子易失电子、非金属易得电子，两者之间是电子转移而非共用。 */
  const metal = syms.find(s => METALS.has(s));
  if (metal) {
    return {
      ok: true, formula, type: 'ionic', metal,
      particles: '离子',
      reason: `含金属元素「${metal}」—— 金属失电子成阳离子、非金属得电子成阴离子，` +
        `两者靠静电作用结合，不存在独立的分子`,
      note: '课本：由离子构成的物质中不存在一个个的分子，化学式只表示各元素原子数的最简比',
      examples: '氯化钠 NaCl、硫酸铜 CuSO4、氧化铜 CuO',
    };
  }

  /* ②b 含铵根 NH4 → 由离子构成
   *   铵盐全是离子化合物，但没有金属。铵根 NH4+ 是阳离子，
   *   和酸根阴离子靠静电结合 —— 判据同 ②，只是阳离子不是金属。 */
  if (formula.includes('NH4')) {
    return {
      ok: true, formula, type: 'ionic', metal: null, cation: 'NH4+',
      particles: '离子',
      reason: '含铵根 NH4+ —— 铵根是阳离子，与酸根阴离子靠静电结合，不存在独立的分子',
      note: '课本：由离子构成的物质中不存在一个个的分子，化学式只表示各元素原子数的最简比',
      examples: '硝酸铵 NH4NO3、氯化铵 NH4Cl、硫酸铵 (NH4)2SO4',
    };
  }

  /* ③ 其余（非金属之间）→ 由分子构成 */
  return {
    ok: true, formula, type: 'molecular',
    particles: '分子',
    reason: `全部由非金属元素组成 —— 非金属原子之间靠共用电子对结合成分子`,
    examples: '水 H2O、二氧化碳 CO2、氧气 O2',
  };
}

/* ══════════════════════════════════════════════════════════
 * 算：一个分子由几个原子构成
 * ══════════════════════════════════════════════════════════ */

export function moleculeAtoms(formula) {
  const f = parseFormula(formula);
  if (!f.ok) return { ok: false, reason: f.reason };

  const byElement = Object.entries(f.counts).map(([sym, n]) => ({ sym, n }));
  const total = byElement.reduce((a, b) => a + b.n, 0);
  const cls = classifyMatter(formula);

  return {
    ok: true, formula, byElement, total,
    matterType: cls.type,
    /* 由离子构成的物质不存在分子，说「1 个 NaCl 分子」是错的 */
    hasMolecule: cls.type === 'molecular',
    reading: cls.type === 'molecular'
      ? `1 个 ${formula} 分子由 ${byElement.map(x => `${x.n} 个 ${x.sym} 原子`).join(' + ')} 构成，共 ${total} 个原子`
      : cls.type === 'atomic'
        ? `${formula} 由原子直接构成，不存在 ${formula} 分子`
        : `${formula} 由离子构成，不存在 ${formula} 分子；化学式只表示原子数最简比 ${byElement.map(x => `${x.sym}:${x.n}`).join(' ')}`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 算：元素符号的双重含义
 * ══════════════════════════════════════════════════════════ */

export function symbolMeaning(sym, { shells = {} } = {}) {
  const rec = shells[sym];
  const macro = `表示 ${sym} 这种元素（宏观，只讲种类）`;
  const micro = `表示 1 个 ${sym} 原子（微观，讲个数）`;
  const extra = rec
    ? `；该原子核电荷数 ${rec.Z}` +
      (rec.layers ? `，核外电子分层排布 ${rec.layers.join(',')}，最外层 ${rec.outer} 个` : '')
    : '';
  return {
    ok: true, sym, macro, micro,
    withNumber: `前面加数字后只剩微观含义：2${sym} = 2 个 ${sym} 原子，不能说「2 个 ${sym} 元素」`,
    atomInfo: rec || null,
    summary: `${sym}：${macro}；也${micro}${extra}`,
  };
}

/* ══════════════════════════════════════════════════════════
 * 算：由化合价推化学式（课本例题的算法）
 *
 *   课本原题：已知磷的某种氧化物中磷为 +5 价，氧为 -2 价，写出化学式。
 *     （1）正价写左边，负价写右边
 *     （2）求正负化合价绝对值的最小公倍数
 *     （3）各元素原子数 = 最小公倍数 / 价数绝对值
 *     （4）写到右下角
 *     （5）检查：正价总数 + 负价总数 = 0
 *
 *   这条链条正好说明「最小公倍数」不是背来的技巧 —— 它就是
 *   「代数和为 0」这个约束的最小整数解。
 * ══════════════════════════════════════════════════════════ */

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

export function formulaFromValence(positive, negative) {
  /* positive / negative 形如 { sym, valence } */
  if (!positive?.sym || !negative?.sym) {
    return { ok: false, reason: '需要给出正价元素和负价元素' };
  }
  const pv = Math.abs(positive.valence);
  const nv = Math.abs(negative.valence);
  if (!pv || !nv) return { ok: false, reason: '化合价不能为 0' };

  const lcm = (pv * nv) / gcd(pv, nv);
  const nPos = lcm / pv;
  const nNeg = lcm / nv;

  const formula = `${positive.sym}${nPos === 1 ? '' : nPos}${negative.sym}${nNeg === 1 ? '' : nNeg}`;
  const check = positive.valence * nPos + negative.valence * nNeg;

  return {
    ok: true, formula,
    steps: [
      `① 正价写左、负价写右：${positive.sym} ${negative.sym}`,
      `② 求 |${positive.valence}| 和 |${negative.valence}| 的最小公倍数：${lcm}`,
      `③ 原子数 = 最小公倍数 / 价数：${positive.sym} = ${lcm}/${pv} = ${nPos}，${negative.sym} = ${lcm}/${nv} = ${nNeg}`,
      `④ 写到右下角：${formula}`,
      `⑤ 检查代数和：( ${positive.valence} ) × ${nPos} + ( ${negative.valence} ) × ${nNeg} = ${check}`,
    ],
    check,
    balanced: check === 0,
    /* 课本说的第二个条件 —— 代数和为 0 只保证配得平，不保证这个物质真的存在 */
    caveat: '代数和为 0 只保证「配得平」；课本还要求「这种化合物确实存在」，后者是实验事实，算不出来',
  };
}

/* ══════════════════════════════════════════════════════════
 * 学：从课本抽这一层
 * ══════════════════════════════════════════════════════════ */

export function learnMatter(layoutText, { shells = {}, base = null } = {}) {
  const flat = layoutText.replace(/\s+/g, '');
  /* 跨册累积：义原关系是**库级**的，不是册级的。
   *   九上建立了「物质由微粒构成」，九下不会因为没再讲一遍就失效。
   *   本册核不到的，沿用 base 里已经核到的 found 状态；
   *   foundHere 单独记录「本册原文里有没有」，两者分开，不混。
   *   否则七册每册都要从零重建一遍全套义原，第二册起必然 0/9。 */
  const prev = new Map((base?.relations || []).map(r => [r.id || r.name, r]));
  const relations = RELATIONS.map(r => {
    const hits = (r.anchors || []).map(a => flat.includes(a.replace(/\s+/g, '')));
    const foundHere = hits.length > 0 && hits.every(Boolean);
    const p = prev.get(r.id || r.name);
    return { ...r, found: foundHere || !!p?.found, foundHere, anchorsHit: hits };
  });

  return {
    ok: relations.every(r => r.found),
    relations,
    metals: [...METALS],
    stats: {
      relationsFound: relations.filter(r => r.found).length,
      relationsTotal: relations.length,
      metals: METALS.size,
    },
    caveats: [
      '金属名单是事实层数据 —— 课本只说「金属最外层一般少于 4 个」，逆命题不成立（硼最外层 3 个却是非金属）',
      'SiO2 二氧化硅实际是原子晶体（由原子构成），但按课本单质/化合物书写规则会被判成分子；初中不区分，此处如实标为已知边界',
      '由离子构成的物质，「化学式」只表示原子数最简比，不是分子式',
    ],
    problems: relations.filter(r => !r.found).map(r => `义原原文没找到：${r.name}`),
  };
}
