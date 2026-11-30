/* 化学键 —— 人教版化学必修1 第四章 第三节
 *
 *   课本给了三个定义，是三个同心圆：
 *
 *   ① 化学键（第 8956-8959 行，最大的圈）：
 *      「相邻的原子之间强烈的相互作用叫做化学键。」
 *      —— 三个限定词都得满足：**相邻**、**原子之间**、**强烈**。
 *      所以分子间作用力（范德华力、氢键）不是化学键（第 9001-9035 行），
 *      因为它们是**分子之间**的作用，不是相邻原子之间的。
 *
 *   ② 离子键（第 8785-8788 行）：
 *      「带相反电荷离子之间的相互作用叫做离子键。」
 *      —— 注意主语是「离子」，不是「原子」。所以离子键是化学键的一种，
 *      但它连接的两端是**离子**。
 *
 *   ③ 共价键（第 8853-8854 行）：
 *      「原子间通过共用电子对所形成的相互作用叫做共价键。」
 *      —— 主语是「原子」，媒介是「共用电子对」。
 *
 *   极性/非极性（第 8944-8955 行）：
 *      「由同种原子形成共价键，两个原子吸引电子的能力相同，
 *        共用电子对不偏向任何一个原子……叫做非极性共价键。」
 *      「不同种原子形成共价键时，因为原子吸引电子的能力不同，
 *        共用电子对偏向吸引电子能力强的一方……叫做极性共价键。」
 *      —— 判据只有一条：**两端是不是同种原子**。
 *
 *   ── 一个必须说清的地方 ──
 *
 *   课本第 8797-8799 行：「KCl、MgCl₂、CaCl₂、ZnSO₄、NaOH 等都是离子化合物。」
 *   这五个里 **ZnSO₄ 和 NaOH 都不是「金属 + 非金属」那么简单** ——
 *   NaOH 里的 O—H 是极性共价键，ZnSO₄ 里的 SO₄²⁻ 内部是共价键。
 *   所以「离子化合物」和「只含离子键」是两件事：
 *   离子化合物里**可以同时有共价键**。
 *   练习第 2 题 A 项「NaOH 只含有非极性共价键」正是拿这个设的坑。
 */
import { parseFormula } from './equation.mjs';
import { positionOf, MAIN_GROUP } from './periodic.mjs';
import { chemCtx } from './registry.mjs';

export const BOND = {
  IONIC: '离子键',
  POLAR: '极性共价键',
  NONPOLAR: '非极性共价键',
};

/* 多原子离子（内部靠共价键连）—— 阴离子和铵根。
 *   判据不是清单，是「这个离子由不止一种元素的原子组成，所以内部必须有共价键」。
 *   清单只用来识别**哪几个符号是离子团**，不承担化学判断。 */
export const POLYATOMIC_IONS = {
  /* 阴离子 */
  OH: { charge: -1, name: '氢氧根' },
  NO3: { charge: -1, name: '硝酸根' },
  NO2: { charge: -1, name: '亚硝酸根' },
  HCO3: { charge: -1, name: '碳酸氢根' },
  HSO4: { charge: -1, name: '硫酸氢根' },
  HSO3: { charge: -1, name: '亚硫酸氢根' },
  ClO: { charge: -1, name: '次氯酸根' },
  ClO3: { charge: -1, name: '氯酸根' },
  ClO4: { charge: -1, name: '高氯酸根' },
  MnO4: { charge: -1, name: '高锰酸根' },
  CH3COO: { charge: -1, name: '醋酸根' },
  SO4: { charge: -2, name: '硫酸根' },
  SO3: { charge: -2, name: '亚硫酸根' },
  CO3: { charge: -2, name: '碳酸根' },
  SiO3: { charge: -2, name: '硅酸根' },
  CrO4: { charge: -2, name: '铬酸根' },
  Cr2O7: { charge: -2, name: '重铬酸根' },
  PO4: { charge: -3, name: '磷酸根' },
  /* 阳离子 */
  NH4: { charge: 1, name: '铵根' },
};

/* 「活泼金属 + 活泼非金属 → 离子化合物」的反例。
 *   课本第 8801 行说的是「通常」，没给反例 —— 但化学上这几个确实是共价化合物：
 *   AlCl₃ 熔点 192 ℃、178 ℃ 升华；BeCl₂ 是链状分子；SnCl₄ 常温是液体。
 *   它们都由金属 + 非金属组成，按粗判会判成离子化合物，**判错**。
 *   所以这里显式列出来，判到时**报缺并说明原因**，不硬判。 */
export const METAL_COVALENT_EXCEPTIONS = {
  AlCl3: 'AlCl₃ 熔点 192 ℃、178 ℃ 升华，是共价化合物（Al—Cl 键共价性很强）',
  BeCl2: 'BeCl₂ 是链状分子，共价化合物',
  SnCl4: 'SnCl₄ 常温为液体，共价化合物',
  TiCl4: 'TiCl₄ 常温为液体，共价化合物',
  FeCl3: 'FeCl₃ 熔点 306 ℃、沸点 315 ℃，接近分子晶体，共价性明显',
  AlBr3: 'AlBr₃ 是共价化合物',
  AlI3: 'AlI₃ 是共价化合物',
  HgCl2: 'HgCl₂ 熔点 276 ℃、沸点 304 ℃，是共价化合物',
  BeCl2x: '',
};

/* ══════════ 基础判据 ══════════ */

/** 是不是金属元素。判据：在周期表里，但不在主族非金属区，也不在 0 族。
 *   更稳的判据是「元素符号首字母大写的元素，除 H/B/C/N/O/F/Ne/… 外」——
 *   但那样就成了清单。这里用「主族 + 位置」推：
 *   主族的 ⅠA(H 除外)~ⅢA 都是金属，ⅣA~ⅦA 是准金属/非金属。
 *   副族全是金属。0 族是稀有气体。 */
export function isMetal(sym) {
  const s = String(sym).trim();
  if (s === 'H') return false;
  const p = positionOf(s);
  if (!p.ok) return false;
  if (p.group === '0') return false;                 // 稀有气体
  if (!p.isMainGroup) return true;                   // 副族全是金属
  const g = MAIN_GROUP[s];
  if (g === 'ⅠA' || g === 'ⅡA') return true;        // H 已排除
  /* ⅢA 里 B 是准金属，中学按**非金属**处理 —— BCl₃、B₂O₃ 都是共价化合物。
   *   上一版注释写「按非金属处理」、代码却 return true，结果 BCl₃ 被判成离子化合物。
   *   这类错跟 ionic.mjs 那个氧化物正则一样 —— 不报错，只是答案悄悄错了。 */
  if (g === 'ⅢA') return s !== 'B';
  /* ⅣA~ⅦA 里**也有金属** —— 以前一刀切成「非金属」，Sn、Pb 就被判错了：
   *   SnCl₄ 本该走 METAL_COVALENT_EXCEPTIONS 报缺，结果被判成普通共价化合物。
   *   这类错跟 isMetal('B') 那次一样，不报错、答案悄悄歪。
   *
   *   中学范围的金属（准金属按非金属处理）：
   *     ⅣA  Sn、Pb                （C/Si/Ge 非金属或准金属）
   *     ⅤA  Sb、Bi                （N/P/As 非金属）
   *     ⅥA  Po                    （O/S/Se/Te 非金属）
   *     ⅦA  无（At 准金属，按非金属） */
  const P_BLOCK_METALS = { Sn: true, Pb: true, Sb: true, Bi: true, Po: true };
  if (P_BLOCK_METALS[s]) return true;
  return false;                                       // 其余 ⅣA~ⅦA 非金属
}

/** 是不是非金属（含稀有气体）。 */
export function isNonmetal(sym) {
  const s = String(sym).trim();
  const p = positionOf(s);
  if (!p.ok) return false;
  return !isMetal(s);
}

/** 两个原子之间成键的极性。
 *   判据只有一条（第 8944-8955 行）：两端是不是同种原子。 */
export function bondPolarity(a, b) {
  const x = String(a).trim(), y = String(b).trim();
  if (!MAIN_GROUP[x] && !chemCtx().shells?.[x]) return { ok: false, reason: `认不出元素「${x}」` };
  if (!MAIN_GROUP[y] && !chemCtx().shells?.[y]) return { ok: false, reason: `认不出元素「${y}」` };
  if (x === y) {
    return {
      ok: true, type: BOND.NONPOLAR, polar: false,
      reason: `${x}—${y} 是同种原子，吸引电子能力相同，共用电子对不偏向任何一方 → 非极性共价键`,
    };
  }
  return {
    ok: true, type: BOND.POLAR, polar: true,
    reason: `${x}—${y} 是不同种原子，吸引电子能力不同，共用电子对偏向强的一方 → 极性共价键`,
  };
}

/* ══════════ 一个物质里有哪些键 ══════════ */

/**
 * 分析一个物质里的化学键。
 *
 *   返回 { ok, bonds: [{ type, between, count, reason }], isIonic, isCovalent, formula }
 *
 *   判定顺序（不是清单，是三条定义依次套）：
 *   ① 单质 → 只有共价键，同种原子 → 非极性（稀有气体单原子，无化学键）
 *   ② 含金属（或 NH₄⁺）+ 含非金属 → 离子化合物：
 *        阳离子 ↔ 阴离子 之间是离子键；
 *        阴/阳离子内部如果由多原子组成，内部是共价键（极性还是非极性看两端）
 *   ③ 全非金属 → 共价化合物，键是极性（除同种原子相连的，如 H₂O₂ 的 O—O）
 */
export function bondTypeIn(formula) {
  const f = String(formula).trim().replace(/\s/g, '');
  const pf = parseFormula(f);
  if (!pf.ok) return { ok: false, reason: pf.reason || `解析不了「${f}」` };

  const elems = Object.keys(pf.counts);

  /* ① 单质 */
  if (elems.length === 1) {
    const e = elems[0];
    if (pf.counts[e] === 1) {
      const p = positionOf(e);
      if (p.ok && p.group === '0') {
        return {
          ok: true, formula: f, bonds: [], isIonic: false, isCovalent: false,
          reason: `${e} 是稀有气体，单原子分子，最外层已达稳定结构，不成化学键（第 9092 行练习题的答案就在这里）`,
        };
      }
      return {
        ok: true, formula: f, bonds: [], isIonic: false, isCovalent: false,
        reason: `${e} 是单原子，没有化学键`,
      };
    }
    return {
      ok: true, formula: f,
      bonds: [{ type: BOND.NONPOLAR, between: `${e}—${e}`, count: 1, reason: '同种原子，共用电子对不偏移' }],
      isIonic: false, isCovalent: true,
      reason: `${f} 是单质，同种原子成键 → 非极性共价键`,
    };
  }

  /* ② 含金属 或 含 NH₄⁺ */
  const hasMetal = elems.some(isMetal);
  const hasNH4 = /NH4/.test(f);

  if (hasMetal || hasNH4) {
    const ex = METAL_COVALENT_EXCEPTIONS[f];
    if (ex) {
      return {
        ok: false,
        reason: `${f} 由金属和非金属组成，按「活泼金属 + 活泼非金属」会判成离子化合物，但 ${ex} —— 课本没覆盖这个反例，报缺不硬判`,
      };
    }
    return _ionicCompound(f, pf, elems);
  }

  /* ③ 全非金属 */
  return _covalentCompound(f, pf, elems);
}

function _ionicCompound(f, pf, elems) {
  const bonds = [];
  const nonmetals = elems.filter(e => !isMetal(e) && e !== 'H');
  const hasH = elems.includes('H');

  /* 阳离子 ↔ 阴离子：离子键。这是离子化合物的骨架。 */
  bonds.push({
    type: BOND.IONIC,
    between: '阳离子—阴离子',
    count: 1,
    reason: '带相反电荷的离子之间通过静电作用结合（第 8785-8788 行）',
  });

  /* 阴/阳离子内部：找多原子离子团。
   *   判据：这个离子团由不止一种元素组成 → 内部必有共价键。
   *   极性看两端是否同种原子。 */
  const inner = [];

  if (/NH4/.test(f)) {
    inner.push({ from: 'N', to: 'H', count: 4, note: 'NH₄⁺ 内部 4 个 N—H' });
  }
  if (/OH/.test(f)) {
    inner.push({ from: 'O', to: 'H', count: 1, note: 'OH⁻ 内部 1 个 O—H' });
  }
  /* ── 过氧根 O₂²⁻ ──
   *
   *   判据**不是**「式子里有 O2」，是 **O 的平均氧化态是 −1**。
   *
   *     Na₂O₂：Na +1，Na₂ 共 +2，O₂ 共 −2，每个 O = −1  → 过氧根 ✓
   *     CaO₂ ：Ca +2，O₂ 共 −2，每个 O = −1            → 过氧根 ✓
   *     SnO₂ ：Sn +4，O₂ 共 −4，每个 O = −2            → 普通氧化物 ✗
   *     PbO₂ ：Pb +4，O₂ 共 −4，每个 O = −2            → 普通氧化物 ✗
   *     MnO₂ ：Mn +4，O₂ 共 −4，每个 O = −2            → 普通氧化物 ✗
   *
   *   所以只看「有没有 O2」不够，还得看配它的那个金属是几价。
   *   中学范围：只有 ⅠA/ⅡA 金属的过氧化物（Na₂O₂、K₂O₂、CaO₂、BaO₂）+ H₂O₂ 是过氧根。
   *
   *   上一版用 `/O2(?![0-9])/` 匹配，SnO₂、PbO₂、MnO₂ 全被误判成含 O—O 非极性键 ——
   *   又是那种「不报错、答案悄悄歪」的错。 */
  const _oCount = pf.counts.O || 0;
  if (_oCount === 2) {
    const _others = elems.filter(e => e !== 'O');
    let _isPeroxide = false;
    if (f === 'H2O2') {
      _isPeroxide = true;
    } else if (_others.length === 1) {
      const _m = _others[0];
      const _mp = positionOf(_m);
      if (_mp.ok && _mp.isMainGroup && (_mp.group === 'ⅠA' || _mp.group === 'ⅡA')) {
        /* ⅠA 要 2 个金属才配平（Na₂O₂），ⅡA 要 1 个（CaO₂） */
        _isPeroxide = _mp.group === 'ⅠA'
          ? (pf.counts[_m] || 0) === 2
          : (pf.counts[_m] || 0) === 1;
      }
    }
    if (_isPeroxide) {
      inner.push({
        from: 'O', to: 'O', count: 1, nonpolar: true,
        note: 'O₂²⁻ 内部 1 个 O—O（过氧根，O 平均氧化态 −1）',
      });
    }
  }
  /* 含氧酸根（SO₄²⁻、NO₃⁻、CO₃²⁻ 等）：中心原子 ↔ O */
  for (const [key, info] of Object.entries(POLYATOMIC_IONS)) {
    if (info.charge >= 0) continue;
    if (!f.includes(key)) continue;
    if (key === 'OH') continue;
    const center = key.match(/^[A-Z][a-z]?/)?.[0];
    if (!center) continue;
    const oxy = (key.match(/O/g) || []).length;
    if (oxy === 0) continue;
    inner.push({ from: center, to: 'O', count: oxy, note: `${info.name} 内部 ${oxy} 个 ${center}—O` });
  }

  for (const it of inner) {
    if (it.nonpolar) {
      bonds.push({ type: BOND.NONPOLAR, between: `${it.from}—${it.to}`, count: it.count, reason: `${it.note}，同种原子 → 非极性` });
    } else {
      bonds.push({ type: BOND.POLAR, between: `${it.from}—${it.to}`, count: it.count, reason: `${it.note}，不同种原子 → 极性` });
    }
  }

  return {
    ok: true, formula: f, bonds, isIonic: true, isCovalent: false,
    reason: `${f} 是离子化合物：${bonds.map(b => b.type).join(' + ')}`
      + (inner.length ? `（注意：离子化合物里**可以同时有共价键**，第 8797-8799 行的 NaOH、ZnSO₄ 就是这样）` : ''),
  };
}

function _covalentCompound(f, pf, elems) {
  const bonds = [];
  const counts = pf.counts;

  /* 找「同种原子相连」的情况：O₂²⁻、N₂H₄ 的 N—N、H₂O₂ 的 O—O。
   *   单质已在上游处理，这里只剩化合物。
   *   H₂O₂：H—O—O—H，有一个 O—O 非极性键 + 两个 O—H 极性键。 */
  if (elems.includes('O') && counts.O >= 2 && elems.length > 1 && elems.includes('H')) {
    /* H₂O₂ 特判：两个 O 相邻 */
    if (f === 'H2O2') {
      bonds.push({ type: BOND.NONPOLAR, between: 'O—O', count: 1, reason: 'H₂O₂ 里两个 O 相连，同种原子 → 非极性' });
      bonds.push({ type: BOND.POLAR, between: 'O—H', count: 2, reason: 'H₂O₂ 里 O—H 不同种原子 → 极性' });
      return { ok: true, formula: f, bonds, isIonic: false, isCovalent: true, reason: `${f} 同时含非极性键和极性键` };
    }
  }

  /* 一般情况：键在「电负性最强的那个」和其余元素之间。
   *   课本没给电负性表，所以这里按「非金属性强弱」排：
   *   F > O > N ≈ Cl > Br > S > I > C > H —— 这是化学共识，
   *   但课本没给完整顺序，所以只用来判「谁跟谁连」，不判具体价。 */
  const order = ['F', 'O', 'N', 'Cl', 'Br', 'S', 'I', 'C', 'P', 'H'];
  const ranked = [...elems].sort((a, b) => {
    const ia = order.indexOf(a), ib = order.indexOf(b);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });
  const center = ranked[0];
  const others = ranked.slice(1);

  if (others.length === 0) {
    return { ok: false, reason: `「${f}」判不出成键方式` };
  }

  for (const o of others) {
    const cnt = Math.min(counts[center], counts[o]);
    const pol = bondPolarity(center, o);
    bonds.push({
      type: pol.type, between: `${center}—${o}`, count: cnt,
      reason: pol.reason,
    });
  }

  return {
    ok: true, formula: f, bonds, isIonic: false, isCovalent: true,
    reason: `${f} 是共价化合物，${bonds.map(b => `${b.type}（${b.between}）`).join(' + ')}`,
  };
}

/* ══════════ 化合物类型 ══════════ */

/** 是不是离子化合物。 */
export function isIonicCompound(formula) {
  const r = bondTypeIn(formula);
  if (!r.ok) return r;
  return { ok: true, value: r.isIonic, reason: r.reason };
}

/** 是不是共价化合物。 */
export function isCovalentCompound(formula) {
  const r = bondTypeIn(formula);
  if (!r.ok) return r;
  return { ok: true, value: r.isCovalent, reason: r.reason };
}

/** 化学键的定义三要素（第 8956-8959 行）—— 用来判某个作用力算不算化学键。 */
export const CHEMICAL_BOND_CRITERIA = {
  adjacent: '相邻（不相邻的原子之间不算）',
  betweenAtoms: '原子之间（分子之间不算）',
  strong: '强烈（范德华力、氢键比化学键弱得多，不算）',
  source: '人教版化学必修1 第 8956-8959 行 + 第 9001-9035 行',
};
