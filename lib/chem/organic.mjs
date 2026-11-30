/* ══════════════════════════════════════════════════════════
 * 有机化合物 —— 官能团、同分异构、反应类型
 * ══════════════════════════════════════════════════════════
 *
 *   课本来源：必修2 第七章（表 7-2「常见的有机化合物类别、官能团和代表物」）
 *            选必3 第一章（同分异构现象）、第二章（烃）、第三章（烃的衍生物）
 *
 *   ── 这一块跟无机不一样在哪 ──
 *
 *   无机是「一个分子式对应一个物质」（NaCl 就是 NaCl）。
 *   有机是「**一个分子式对应多个物质**」——
 *   C₅H₁₂ 有三个（正戊烷、异戊烷、新戊烷），C₈H₁₈ 有十八个。
 *   所以有机层的核心不是「算出这个物质是什么」，是「算出这个分子式能是什么」。
 *
 *   ── 义原层要能算 ──
 *
 *   这里能算的有三样，都不靠查表：
 *     ① 不饱和度  DoU = (2C + 2 + N − H − X) / 2
 *        —— 纯代数，从分子式就能算出「有几个双键/环」
 *     ② 官能团   从结构简式的片段反推（—OH、—CHO、—COOH、—COO—）
 *     ③ 反应类型 从「反应物有什么键、生成物少了什么键」判
 *
 *   不能算的：同分异构体的**结构**。碳链异构的数目是组合数学问题，
 *   中学只要求到 C₅（三个）、C₆（五个），再往后靠程序枚举也不是义原的事。
 *   所以这里只存课本给到的数目，超出就报缺 —— 不硬算。
 */

/* ══════════════════════════════════════════════
 * 一、官能团表（必修2 表 7-2）
 * ══════════════════════════════════════════════
 *
 *   课本原文（第 1971 行起，PDF 抽取时列错位，下面按语义还原）：
 *
 *     有机化合物类别 | 官能团              | 代表物
 *     烷烃           | —（无官能团）        | CH₄
 *     烯烃           | 碳碳双键 —C=C—      | CH₂=CH₂
 *     炔烃           | 碳碳三键 —C≡C—      | CH≡CH
 *     卤代烃         | 碳卤键 —X           | CH₃CH₂Br
 *     醇             | 羟基 —OH            | CH₃CH₂OH
 *     醛             | 醛基 —CHO           | CH₃CHO
 *     羧酸           | 羧基 —COOH          | CH₃COOH
 *     酯             | 酯基 —COO—          | CH₃COOC₂H₅
 *
 *   「官能团决定特性」是这张表的全部意义：
 *   含有相同官能团的有机物在性质上相似 —— 所以判类别 = 判官能团。
 */
export const FUNCTIONAL_GROUP = {
  '烷烃':   { group: null,      name: '无',          pattern: null,           example: 'CH4',        suffix: '烷' },
  '烯烃':   { group: 'C=C',     name: '碳碳双键',     pattern: /C=C/,          example: 'CH2=CH2',    suffix: '烯' },
  '炔烃':   { group: 'C#C',     name: '碳碳三键',     pattern: /C#C/,          example: 'CH#CH',      suffix: '炔' },
  '卤代烃': { group: '-X',      name: '碳卤键',       pattern: /(F|Cl|Br|I)/,  example: 'CH3CH2Br',   suffix: '卤' },
  '醇':     { group: '-OH',     name: '羟基',         pattern: /OH/,           example: 'CH3CH2OH',   suffix: '醇' },
  '醛':     { group: '-CHO',    name: '醛基',         pattern: /CHO/,          example: 'CH3CHO',     suffix: '醛' },
  '羧酸':   { group: '-COOH',   name: '羧基',         pattern: /COOH/,         example: 'CH3COOH',    suffix: '酸' },
  '酯':     { group: '-COO-',   name: '酯基',         pattern: /COO/,          example: 'CH3COOC2H5', suffix: '酯' },
};

/* ══════════════════════════════════════════════
 * 二、不饱和度 —— 这一层唯一能硬算的东西
 * ══════════════════════════════════════════════
 *
 *   DoU = (2C + 2 + N − H − X) / 2
 *
 *   推导：饱和链烷烃 CₙH₂ₙ₊₂ 的氢数当基准。
 *     每多一个双键 / 每多一个环   → H 少 2 → DoU +1
 *     每多一个三键               → H 少 4 → DoU +2
 *     每个 N                    → 相当于多一个 H 的位置 → 分子式里 +1
 *     每个卤素 X                → 占一个 H 的位置 → −1
 *     氧不参与（O 是二价的，插在链中间不改变 H 数）
 *
 *   验算：
 *     C₂H₆   (2×2+2−6)/2 = 0    乙烷，饱和 ✓
 *     C₂H₄   (2×2+2−4)/2 = 1    乙烯，一个双键 ✓
 *     C₂H₂   (2×2+2−2)/2 = 2    乙炔，一个三键 ✓
 *     C₆H₆   (2×6+2−6)/2 = 4    苯，三个双键 + 一个环 ✓
 *     C₆H₁₂  (2×6+2−12)/2 = 1   环己烷，一个环 ✓
 *     C₂H₅Br (2×2+2−5−1)/2 = 0  溴乙烷，饱和 ✓
 *     C₂H₅NO₂ 卤素换 N 同理
 *
 *   ⚠ DoU 只告诉你「有几个不饱和单元」，**不告诉你是双键还是环**。
 *     苯的 DoU=4 可能是「三个双键 + 一个环」，也可能是「四个双键的链」。
 *     这是有机的不确定性来源之一，报结论时要带上这句。
 */
export function degreeOfUnsaturation(formula) {
  const p = parseOrganicFormula(formula);
  if (!p.ok) return p;

  const { C, H, N, X } = p.counts;
  if (C === 0) {
    return { ok: false, reason: `${formula} 里没有碳，不是有机化合物` };
  }
  const raw = 2 * C + 2 + N - H - X;
  if (raw < 0) {
    return {
      ok: false,
      reason: `${formula} 算出 DoU = ${raw / 2} < 0 —— 氢太多，这个分子式不存在（碳最多连 4 个键，H 不可能这么多）`,
    };
  }
  if (raw % 2 !== 0) {
    return {
      ok: false,
      reason: `${formula} 算出 DoU = ${raw / 2} 不是整数 —— 分子式本身不合法（H + X 与 N 的奇偶对不上）`,
    };
  }

  const dou = raw / 2;
  return {
    ok: true,
    formula,
    dou,
    counts: { C, H, N, X },
    breakdown: dou === 0
      ? '饱和（无环无多重键）'
      : `有 ${dou} 个不饱和单元（每个双键或环各占 1，每个三键占 2）`,
    caveat: dou > 0
      ? `DoU=${dou} 只说明「有几个不饱和单元」，不区分双键和环 —— 具体是哪种要看结构，光凭分子式定不了`
      : undefined,
    reason: `${formula}：DoU = (2×${C} + 2 + ${N} − ${H} − ${X}) / 2 = ${dou}`,
  };
}

/* 有机分子式解析。
 *   支持 C2H6 / C2H5Br / C2H5NO2 / CH3COOH（结构简式也能算，只要元素和个数齐）。
 *   元素只认 C/H/O/N/F/Cl/Br/I/S/P —— 中学有机范围。
 *   ⚠ 结构简式里括号和重复单元（如 (C6H10O5)n）解析不了，直接报缺，不猜。 */
const ORGANIC_ELEMS = ['C', 'H', 'O', 'N', 'F', 'Cl', 'Br', 'I', 'S', 'P'];

export function parseOrganicFormula(formula) {
  const s = String(formula).trim();
  if (!s) return { ok: false, reason: '空分子式' };
  if (/[()（）]/.test(s) && /[)）]\s*(?:[a-z]|\d)/i.test(s)) {
    return {
      ok: false,
      reason: `${s} 含重复单元括号（如 (C₆H₁₀O₅)ₙ），高中不要求算它的不饱和度，报缺`,
    };
  }

  const counts = { C: 0, H: 0, O: 0, N: 0, X: 0 };
  const detail = {};
  let i = 0;
  let matched = 0;
  while (i < s.length) {
    const ch = s[i];
    if (!/[A-Z]/.test(ch)) { i++; continue; }
    let sym = ch;
    let j = i + 1;
    while (j < s.length && /[a-z]/.test(s[j])) { sym += s[j]; j++; }
    if (!ORGANIC_ELEMS.includes(sym)) {
      return { ok: false, reason: `${s} 含非中学有机元素「${sym}」` };
    }
    let numStr = '';
    while (j < s.length && /[0-9]/.test(s[j])) { numStr += s[j]; j++; }
    const n = numStr ? Number(numStr) : 1;
    if (sym === 'C') counts.C += n;
    else if (sym === 'H') counts.H += n;
    else if (sym === 'O') counts.O += n;
    else if (sym === 'N') counts.N += n;
    else if (['F', 'Cl', 'Br', 'I'].includes(sym)) counts.X += n;
    else detail[sym] = (detail[sym] || 0) + n;
    matched++;
    i = j;
  }

  if (matched === 0) return { ok: false, reason: `${s} 里解析不出元素` };
  return { ok: true, formula: s, counts, extra: detail };
}

/* ══════════════════════════════════════════════
 * 三、官能团识别
 * ══════════════════════════════════════════════
 *
 *   从结构简式判类别。**顺序有讲究**：羧基含羟基片段（—COOH 里有 OH），
 *   酯基含羰基片段，醛基含 CHO —— 先判大的、特征强的，否则 COOH 会被判成醇。
 *
 *   判序：羧酸 → 酯 → 醛 → 醇 → 炔 → 烯 → 卤代烃 → 烷烃
 *
 *   ⚠ 这个判据是**字符串匹配**，不是结构解析。它能判中学的简单分子，
 *     判不了多官能团（如水杨酸同时有 —OH 和 —COOH）——
 *     遇到多官能团时报「检出多个」，不硬选一个。
 */
export function classifyOrganic(structural) {
  const s = String(structural).replace(/\s/g, '').replace(/[（]/g, '(').replace(/[）]/g, ')');
  if (!s) return { ok: false, reason: '空结构简式' };

  const hits = [];
  /* 判序：先长后短，长官能团优先 —— 否则 COOH 里的 OH 会先命中 */
  /* 羧基三种写法都要认：—COOH、—CO₂H、HOOC—（草酸型写在前面的） */
  if (/COOH|CO2H|HOOC/.test(s)) hits.push('羧酸');
  if (/COO(?![H])/.test(s) && !/COOH|CO2H|HOOC/.test(s)) hits.push('酯');
  if (/CHO/.test(s)) hits.push('醛');
  /* 羟基：把羧基整段挖掉再找 OH。
   *   直接 `!/COOH/.test(s)` 太粗 —— HOC6H4COOH（水杨酸型）同时有酚羟基和羧基，
   *   一刀切会把酚羟基也抹掉，判成「只有羧基」。 */
  /* 羟基两种写法：—OH（后缀，如 CH3CH2OH）和 HO—（前缀，如 HOC6H4COOH）。
   *   前缀形式要卡边界，否则 HO 会误匹配到别的地方（HO 后必须紧跟碳）。 */
  const _noCarboxyl = s.replace(/COOH|CO2H|HOOC/g, '');
  if (/OH/.test(_noCarboxyl) || /(?:^|[^A-Za-z])HO(?=[A-Z])/.test(_noCarboxyl)) hits.push('醇');
  /* 结构简式写的是 CH2=CH2、CH3CH=CH2 —— 等号两边夹着 H 和数字，
   *   不是连续的 `C=C` 三个字符。所以判据要允许 `C`/`CH`/`CH2` 这种形态。
   *   用 `(?:C|CH\d*)` 覆盖：C=C、CH2=CH2、CH3CH=CH2、CH2=C(CH3)2 都命中。 */
  if (/(?:C|CH\d*)\s*(?:#|≡)\s*(?:C|CH\d*)/.test(s)) hits.push('炔烃');
  if (/(?:C|CH\d*)\s*=\s*(?:C|CH\d*)/.test(s)) hits.push('烯烃');
  if (/(?:^|[^A-Za-z])(?:F|Cl|Br|I)(?![a-z])/.test(_noCarboxyl)) hits.push('卤代烃');

  if (hits.length === 0) {
    if (/^C\d*H\d*$/.test(s) || /^CH\d*$/.test(s)) hits.push('烷烃');
    else if (/^C/.test(s)) hits.push('烷烃');
    else return { ok: false, reason: `${structural} 判不出官能团（可能是不在中学范围的有机物）` };
  }

  if (hits.length > 1) {
    return {
      ok: true,
      structural,
      classes: hits,
      multi: true,
      groups: hits.map(c => FUNCTIONAL_GROUP[c]?.name).filter(Boolean),
      reason: `${structural} 检出多个官能团：${hits.join(' / ')} —— 多官能团物质的性质由它们共同决定，不归为单一类别`,
    };
  }

  const cls = hits[0];
  const fg = FUNCTIONAL_GROUP[cls];
  return {
    ok: true,
    structural,
    class: cls,
    classes: [cls],
    multi: false,
    group: fg.group,
    groupName: fg.name,
    example: fg.example,
    reason: `${structural} 属${cls}，官能团是${fg.name}${fg.group ? `（${fg.group}）` : '（烷烃没有官能团，性质由碳骨架决定）'}`,
  };
}

/* ══════════════════════════════════════════════
 * 四、同分异构体数目（只存课本给到的，不硬算）
 * ══════════════════════════════════════════════
 *
 *   烷烃 CₙH₂ₙ₊₂ 的同分异构体数目（碳链异构，不含立体异构）：
 *     C1 1   C2 1   C3 1   C4 2   C5 3   C6 5   C7 9   C8 18   C9 35   C10 75
 *
 *   课本明确给了 C₅H₁₂ 的三种（选必3 第 215 行「戊烷的三种同分异构体」）。
 *   C₆ 以上是通行值，课本没列 —— 用的时候要标出来源。
 *
 *   ⚠ 为什么不现算：碳链异构计数是**组合数学**（Pólya 计数），
 *     不属于化学义原。硬算等于把化学问题变成图论问题，
 *     而且算出来的数跟「课本要求」不是一回事。所以存表 + 报缺。
 */
export const ALKANE_ISOMER_COUNT = {
  1: 1, 2: 1, 3: 1, 4: 2, 5: 3, 6: 5, 7: 9, 8: 18, 9: 35, 10: 75,
};

export function alkaneIsomers(n) {
  const k = Number(n);
  if (!Number.isInteger(k) || k < 1) {
    return { ok: false, reason: `碳数必须是正整数，收到 ${n}` };
  }
  const c = ALKANE_ISOMER_COUNT[k];
  if (c === undefined) {
    return {
      ok: false,
      reason: `C${k} 烷烃的同分异构体数目不在表里（表只到 C10）—— 不硬算，碳链异构计数是组合数学问题，不是化学义原`,
    };
  }
  return {
    ok: true,
    carbons: k,
    count: c,
    formula: k === 1 ? 'CH4' : `C${k}H${2 * k + 2}`,
    source: k <= 5 ? '课本（选必3 第 215 行给了戊烷的三种）' : '通行值，课本未列',
    caveat: '只算碳链异构（构造异构里的碳骨架异构），不含位置异构、官能团异构、立体异构',
    reason: `C${k}H${2 * k + 2} 有 ${c} 种碳链异构体`,
  };
}

/* ══════════════════════════════════════════════
 * 五、反应类型判定
 * ══════════════════════════════════════════════
 *
 *   判据不是「这个反应叫什么」，是「**键怎么变的**」：
 *
 *     加成  双键/三键断开，两端各接上新原子 —— 不饱和度下降，产物只有一种
 *     取代  一个原子/原子团被换掉 —— 不饱和度不变，产物有两种（换下来的 + 换上去的）
 *     消去  相邻两个碳上各掉一个原子/团，中间生成双键 —— 不饱和度上升
 *     加聚  双键断开，分子间连成长链 —— 不饱和度下降，产物只有一种但分子量很大
 *     氧化  有机物得氧或失氢（有机里的「氧化」跟无机不是一个判据）
 *
 *   所以判定要三个输入：反应物 DoU、产物 DoU、产物种类数。
 *   光看方程式配平判不出来 —— 这也是有机比无机难的地方。
 */
export const REACTION_TYPE = {
  '加成': { douDelta: -1, productKinds: 1, note: '双键/三键断开，两端接上新原子' },
  '取代': { douDelta: 0, productKinds: 2, note: '一个原子或原子团被换掉' },
  '消去': { douDelta: +1, productKinds: 2, note: '相邻碳各掉一个基团，中间成双键' },
  '加聚': { douDelta: -1, productKinds: 1, note: '双键断开，分子间连成长链' },
};

export function organicReactionType({ reactant, product, productKinds = 1 } = {}) {
  const r = degreeOfUnsaturation(reactant);
  const p = degreeOfUnsaturation(product);
  if (!r.ok) return r;
  if (!p.ok) return p;

  const d = p.dou - r.dou;

  /* 加聚的特征：产物分子量是反应物的整数倍，且不饱和度降为 0（聚乙烯）
   *   中学判据：反应物有 C=C，产物写成 [CH2-CH2]n 形式 */
  if (/\[.*\]n/i.test(String(product)) || /n$/.test(String(product).trim())) {
    return {
      ok: true,
      type: '加聚',
      douDelta: d,
      reason: `${reactant} → ${product}：双键断开连成长链，是加聚反应`,
    };
  }

  if (d < 0) {
    return { ok: true, type: '加成', douDelta: d, reason: `${reactant}→${product}：DoU ${r.dou}→${p.dou}，不饱和度下降 ${-d}，是加成反应` };
  }
  if (d > 0) {
    return { ok: true, type: '消去', douDelta: d, reason: `${reactant}→${product}：DoU ${r.dou}→${p.dou}，不饱和度上升 ${d}，是消去反应` };
  }
  if (productKinds >= 2) {
    return { ok: true, type: '取代', douDelta: 0, reason: `${reactant}→${product}：DoU 不变（${r.dou}），且生成两种产物，是取代反应` };
  }
  return {
    ok: false,
    reason: `${reactant}→${product}：DoU 不变（${r.dou}）且只生成一种产物 —— 光凭分子式判不出类型，可能是重排或异构化，中学不要求`,
  };
}

/* ══════════════════════════════════════════════
 * 六、碳骨架：饱和碳的四价约束
 * ══════════════════════════════════════════════
 *
 *   有机的「八隅体」就是碳的四价：每个碳连 4 个键。
 *   这条约束能验分子式合不合法 ——
 *
 *     C₃H₈  丙烷：中间碳连 2 个 C + 2 个 H = 4 ✓
 *     C₃H₉  不存在：怎么排都有一个碳要连 5 个键 ✗
 *     C₄H₁₀ 丁烷：✓（直链或支链都行）
 *
 *   判据：饱和烷烃必须满足 H = 2C + 2（无环无支链时）；
 *   更一般的判据是 DoU ≥ 0 且为整数，这个 degreeOfUnsaturation 已经做了。
 *
 *   这里加一条更严的：**每个碳的键数不能超 4**。
 *   对纯烃，DoU 检查就够了；对含氧含卤的，要单独看。
 */
export function carbonValenceCheck(formula) {
  const p = parseOrganicFormula(formula);
  if (!p.ok) return p;
  const { C, H, N, X } = p.counts;

  if (C === 0) return { ok: false, reason: `${formula} 没有碳` };

  /* 总键数守恒：碳的 4 价总量 = 4C
   *   分给 H（每个 1）、X（每个 1）、N（每个 3，但 N 也可能连碳）
   *   中学只做粗判：4C 必须 ≥ H + X，否则氢太多挂不下 */
  const capacity = 4 * C;
  const usedByHX = H + X;
  const spare = capacity - usedByHX;

  if (spare < 0) {
    return {
      ok: false,
      reason: `${formula} 不合法：碳的 4 价总量 ${capacity} 装不下 ${usedByHX} 个 H/X`,
    };
  }
  /* spare 必须是偶数（剩下的键要成对连接碳原子或成环） */
  if (spare % 2 !== 0) {
    return {
      ok: false,
      reason: `${formula} 不合法：碳剩余键数 ${spare} 是奇数，凑不成完整的键`,
    };
  }

  return {
    ok: true,
    formula,
    capacity,
    usedByHX,
    carbonBonds: spare / 2,
    reason: `${formula}：碳的 4 价总量 ${capacity}，H/X 占 ${usedByHX}，剩 ${spare} 个键用于碳碳连接`,
  };
}
