/**
 * 化学第九下模块三：复分解反应发生的条件
 *
 * ══ 定义与条件，课本原文 ══
 *
 *   定义：「两种化合物互相交换成分，生成另外两种化合物的反应，
 *          叫做复分解反应。」
 *   条件：「酸、碱、盐之间并不是都能发生复分解反应。只有当两种化合物
 *          互相交换成分，**有沉淀或有气体或有水生成**时，
 *          才是发生了复分解反应。」
 *
 *   出处：人教版化学九下 第十一单元 课题1 生活中常见的盐
 *
 * ══ 为什么这里要拆离子，不能查「能不能反应」的表 ══
 *
 *   如果做成查表，就得把「Na2CO3+Ca(OH)2 能反应、NaCl+KNO3 不能反应……」
 *   全枚举一遍，那是无穷多条。课本给的是**一条判据**：
 *   交换成分之后，看产物有没有沉淀/气体/水。
 *
 *   所以这里做的是：化学式 → 离子 → 交换 → 查溶解性表。
 *   溶解性表是 70 格有限数据（模块二），交换是组合，判据是三条。
 *   三条判据 + 一张 70 格表 = 覆盖所有酸碱盐组合，
 *   不需要为任何一个具体反应写一行代码。
 *
 * ══ 阳离子电荷是算出来的，不是查的 ══
 *
 *   FeSO4 里的铁是 +2，Fe2(SO4)3 里的铁是 +3 —— 同一个 Fe，两种价。
 *   靠查表就得写「FeSO4→Fe2、Fe2(SO4)3→Fe3」这种逐条映射。
 *   实际上电荷由**电中性**唯一确定：
 *     阳离子总电荷 = |阴离子电荷| × 阴离子个数
 *     每个阳离子电荷 = 上式 / 阳离子个数
 *   FeSO4：|−2|×1 / 1 = +2；Fe2(SO4)3：|−2|×3 / 2 = +3。
 *   一条除法覆盖全部，不用枚举。这就是「义原层要能算」。
 */

import { solubility, isPrecipitate, isWater, isVolatile } from './solubility.mjs';

/** 阴离子电荷 —— 这一层是定义，不是数据 */
export const ANION_CHARGE = { OH: -1, NO3: -1, Cl: -1, SO4: -2, CO3: -2 };

/* 阴离子识别：先匹配带括号的（Ca(OH)2、Fe2(SO4)3），再匹配裸的。
 *   顺序不能反 —— `(OH)2` 如果先让裸 `OH` 去匹配，会匹配到括号里面。 */
const ANION_PATTERNS = [
  { re: /\(OH\)(\d*)$/, sym: 'OH' },
  { re: /\(NO3\)(\d*)$/, sym: 'NO3' },
  { re: /\(SO4\)(\d*)$/, sym: 'SO4' },
  { re: /\(CO3\)(\d*)$/, sym: 'CO3' },
  { re: /OH(\d*)$/, sym: 'OH' },
  { re: /NO3(\d*)$/, sym: 'NO3' },
  { re: /SO4(\d*)$/, sym: 'SO4' },
  { re: /CO3(\d*)$/, sym: 'CO3' },
  { re: /Cl(\d*)$/, sym: 'Cl' },
];

/**
 * 把化学式拆成「一个阳离子 + 一个阴离子」。
 *   只处理「一种阳离子 + 一种阴离子」的酸碱盐，
 *   复杂盐（Ca(HCO3)2、KAl(SO4)2）不在此列 —— 报 unsupported，不猜。
 *
 * @returns {{ok:boolean, cation?:{sym,n,charge}, anion?:{sym,n}, reason:string}}
 */
export function splitIonic(formula) {
  if (!formula || typeof formula !== 'string') {
    return { ok: false, reason: '化学式为空' };
  }
  const f = formula.trim();

  for (const p of ANION_PATTERNS) {
    const m = f.match(p.re);
    if (!m) continue;
    const rest = f.slice(0, m.index);
    if (!rest) continue;                       // 纯阴离子（比如只写了 OH-），不是盐
    const nAnion = m[1] === '' ? 1 : Number(m[1]);
    if (!nAnion) continue;

    // 阳离子：可能带括号（(NH4)2SO4）
    let cSym = null;
    let nCation = 1;
    /* 括号里的阳离子内层要用 [A-Za-z0-9]*，不能写 [a-z0-9]*。
     *   元素符号是「一大一小」（Na、Ca、Al），但**根不是**：
     *   NH4 的 H 是大写，SO4 的 O 也是大写。
     *   只写 [a-z] 的话 `(NH4)2` 会退化成只匹配 `N`，整段配不上，
     *   (NH4)2SO4 直接拆不开。 */
    let mm = rest.match(/^\(([A-Z][A-Za-z0-9]*)\)(\d*)$/);
    if (mm) {
      cSym = mm[1];
      nCation = mm[2] === '' ? 1 : Number(mm[2]);
    } else {
      mm = rest.match(/^(NH4)(\d*)$/);
      if (mm) {
        cSym = 'NH4';
        nCation = mm[2] === '' ? 1 : Number(mm[2]);
      } else {
        mm = rest.match(/^([A-Z][a-z]?)(\d*)$/);
        if (!mm) continue;
        cSym = mm[1];
        nCation = mm[2] === '' ? 1 : Number(mm[2]);
      }
    }
    if (!cSym || !nCation) continue;

    // 电荷由电中性算出来
    const q = Math.abs(ANION_CHARGE[p.sym]) * nAnion / nCation;
    if (!Number.isInteger(q)) {
      return { ok: false, reason: `${f} 的电荷除不尽（阴离子 ${p.sym}×${nAnion}，阳离子 ${cSym}×${nCation}），不是简单酸碱盐` };
    }

    return {
      ok: true,
      cation: { sym: cSym, n: nCation, charge: q },
      anion: { sym: p.sym, n: nAnion, charge: ANION_CHARGE[p.sym] },
      reason: `${f} = ${cSym}${q > 1 ? q : ''}⁺ ×${nCation} + ${p.sym}${Math.abs(ANION_CHARGE[p.sym]) > 1 ? Math.abs(ANION_CHARGE[p.sym]) : ''}⁻ ×${nAnion}`,
    };
  }
  return { ok: false, reason: `${f} 拆不出「一种阳离子 + 一种阴离子」的结构（可能不是酸碱盐，或含未收录的酸根）` };
}

/** 溶解性表里的阳离子键名：Fe 要按电荷分成 Fe2 / Fe3 */
function cationKey(c) {
  if (c.sym === 'Fe') return c.charge === 3 ? 'Fe3' : c.charge === 2 ? 'Fe2' : 'Fe';
  return c.sym;
}

/**
 * 判断交换后的一种产物是否满足「沉淀 / 气体 / 水」三条件之一。
 * @returns {{hit:boolean, kind:string|null, detail:string}}
 */
export function productCondition(cation, anion) {
  const ck = cationKey(cation);
  const s = solubility(ck, anion.sym);

  if (s.value === null) {
    return { hit: false, kind: null, detail: s.reason };
  }
  if (s.value === '水') {
    return { hit: true, kind: '水', detail: `${ck}⁺ + ${anion.sym}⁻ → H₂O` };
  }
  if (s.value === '不') {
    return { hit: true, kind: '沉淀', detail: `${ck}${anion.sym} 不溶于水（课本原文）` };
  }
  /* 气体：H⁺ 与 CO₃²⁻ 生成 H₂CO₃，H₂CO₃ 不稳定分解成 CO₂↑ 和 H₂O。
   *   溶解性表里 H/CO3 那格写的就是「溶、挥」——「挥」就是 CO₂ 跑掉了。
   *   NH₄⁺ 与 OH⁻ 生成 NH₃·H₂O，常温下要加热才放 NH₃，不按常温气体算，
   *   所以单独排除。 */
  if (s.value.includes('挥') && ck === 'H' && anion.sym === 'CO3') {
    return { hit: true, kind: '气体', detail: 'H₂CO₃ 不稳定，分解成 CO₂↑ + H₂O' };
  }
  if (s.value.includes('挥') && ck === 'NH4' && anion.sym === 'OH') {
    return { hit: false, kind: null, detail: 'NH₃·H₂O 常温不分解，要加热才放出 NH₃（不算常温复分解条件）' };
  }
  return { hit: false, kind: null, detail: `${ck}${anion.sym} = ${s.value}，不满足沉淀/气体/水` };
}

/**
 * 判断两种化合物能否发生复分解反应。
 *
 *   AB + CD → AD + CB
 *   只要 AD 或 CB 有一个满足「沉淀 / 气体 / 水」，反应就能发生。
 *
 * @param {string} ab 第一种化合物，如 'Na2CO3'
 * @param {string} cd 第二种化合物，如 'Ca(OH)2'
 * @returns {{ok:boolean|null, products?:string[], reason:string, hits?:object[]}}
 */
export function canMetathesis(ab, cd) {
  const A = splitIonic(ab);
  if (!A.ok) return { ok: null, reason: `拆不开 ${ab}：${A.reason}` };
  const C = splitIonic(cd);
  if (!C.ok) return { ok: null, reason: `拆不开 ${cd}：${C.reason}` };

  /* 交换成分：A 的阳离子配 C 的阴离子（AD），C 的阳离子配 A 的阴离子（CB）。
   *   同种离子相撞（比如都是 Na⁺）说明两个反应物里有相同成分，交换等于没换。 */
  const pairs = [
    { cation: A.cation, anion: C.anion, name: `${A.cation.sym}${C.anion.sym}` },
    { cation: C.cation, anion: A.anion, name: `${C.cation.sym}${A.anion.sym}` },
  ];

  const hits = [];
  for (const p of pairs) {
    const r = productCondition(p.cation, p.anion);
    if (r.hit) hits.push({ ...p, kind: r.kind, detail: r.detail });
  }

  if (!hits.length) {
    return {
      ok: false,
      products: pairs.map((p) => p.name),
      hits: [],
      reason: `交换成分后生成的 ${pairs.map((p) => p.name).join('、')} 都可溶，没有沉淀、气体或水生成 —— 不发生复分解反应`,
    };
  }

  return {
    ok: true,
    products: pairs.map((p) => p.name),
    hits,
    reason: `生成${hits.map((h) => h.kind).join('、')}：${hits.map((h) => h.detail).join('；')}`,
  };
}

/**
 * 判断一种物质是不是复分解反应的反应物（酸 / 碱 / 盐）。
 *   课本条件写的是「酸碱盐之间」，金属氧化物与酸反应不算复分解（属另一类）。
 */
export function isAcidBaseSalt(formula) {
  const s = splitIonic(formula);
  if (!s.ok) return { ok: false, reason: s.reason };
  const isAcid = s.cation.sym === 'H';
  const isBase = s.anion.sym === 'OH';
  const isSalt = !isAcid && !isBase;
  return {
    ok: true,
    kind: isAcid ? '酸' : isBase ? '碱' : '盐',
    detail: isAcid ? '阳离子是 H⁺' : isBase ? '阴离子是 OH⁻' : '金属/铵根离子 + 酸根离子',
  };
}
