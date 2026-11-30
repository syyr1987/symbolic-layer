/**
 * 化学 RSI：让体系自己找出「学不会的地方」
 *
 * ══ 和几何 RSI 的区别 ══
 *
 *   rsi.js 的缺口是「证明走不通」—— 需要一份证明的中间态才能诊断。
 *   化学的缺口是「算不出来」—— 只要有一个化学式，跑一遍全链路就知道缺什么。
 *
 * ══ 缺口不用人列清单 ══
 *
 *   课本正文里出现的每一个化学式，都是「这个体系应该能算的东西」。
 *   算不了的，就是缺口。所以探测集从课本自己身上抽，不是我编的。
 *
 *   这一点很重要：如果我手写一张「待补清单」，那清单之外的东西永远学不到。
 *   从课本抽，课本变厚，探测集自动变厚。
 *
 * ══ 闭环 ══
 *
 *   抽探测集 → 跑全链路 → 缺口分桶 → 每桶给出「回课本找什么」→ 补完重跑
 *
 *   最后一步（补）现在只做了能自动化的部分：
 *     · 从附录Ⅱ 自动补相对原子质量
 *     · 从图3-12 自动补电子层分布
 *     · 从表4-2 自动补化合价（作为交叉验证）
 *   补不了的（周期表没读到的元素），如实列成待人工项，不假装学会了。
 */

import { parseFormula } from './equation.mjs';
import { learnAtom, octetBoundFromShell, lanthanideValence } from './atom.mjs';
import { learnMatter, classifyMatter, moleculeAtoms } from './matter.mjs';
import { harvestValence } from './naming.mjs';
import { loadPeriodicZ } from './atom.mjs';

/* ══════════════════════════════════════════════════════════
 * 一、抽探测集
 *
 *   从课本正文抽所有像化学式的字符串。要排除两处污染：
 *     ① 附录Ⅱ 相对原子质量表 —— 那里列了 104 个元素符号，
 *        会被当成「课本用到的化学式」，把探测集灌满噪声
 *     ② 大写误判 —— CU / ZN / AG 这种是排版残留的全大写，
 *        拆成 C+U / Z+N / A+g 后 A 不是元素，会被下面过滤掉
 * ══════════════════════════════════════════════════════════ */

export function harvestProbeSet(fullText, { validElements, shells = {} }) {
  const cut = fullText.lastIndexOf('相对原子质量表');
  const body = cut > 0 ? fullText.slice(0, cut) : fullText;

  /* 课本明确说「写错的元素符号」的地方是**改错题**，那里的大小写是故意错的：
   *   「将下列写错的元素符号加以改正：铜 CU，锌 ZN，银 AG，氯 cl，钙 cA」
   * 不能当数据源 —— CU 拆成 C+U 两个都是合法元素符号，
   * 放进来会凭空造出一个「铀」的缺口。
   *
   * 判据只能用上下文，不能用大小写：KI（碘化钾）也是纯大写两字母，
   * 但它是合法化学式，杀掉就漏了碘化钾。 */
  let scan = body;
  const badIdx = scan.indexOf('写错的元素符号');
  if (badIdx > 0) {
    scan = scan.slice(0, badIdx) + ' '.repeat(160) + scan.slice(badIdx + 160);
  }

  /* 第二种假化学式：**选项/图示标记行**。
   *   课本里有一行是「A    A    A    A    B   B   B     BC   C   C   C D   D   D   D」，
   *   那是插图里的选项标记。抽词时 `BC` 会被当成化学式（B 和 C 都是合法元素符号），
   *   而它根本不是物质。
   *
   *   判据：同一行里同一个大写单字母连着出现 ≥3 次（`B B B`），这行是标记行。
   *   真实化学式文本里不会出现这种重复 —— 化学式里同一个元素要么带下标数字，
   *   要么不重复。 */
  scan = scan
    .split('\n')
    .filter((line) => !/(?:^|\s)([A-Z])(?:\s+\1){2,}(?=\s|$)/.test(line))
    .join('\n');

  const cands = new Set();
  const RE = /([A-Z][a-z]?\d*)+/g;
  let m;
  while ((m = RE.exec(scan)) !== null) cands.add(m[0]);

  /* 第三种假化学式：**周期表图里的符号密排**。
   *
   *   选必2 第一章讲元素周期律，插了三张历史周期表（门捷列夫、维尔纳、玻尔）。
   *   pdftotext 把图里的符号按视觉位置抽成散行：
   *
   *     21 Sc
   *     22 Ti
   *     23 V
   *
   *   正则 `([A-Z][a-z]?\d*)+` 从 `Sc` 起匹配，`\d*` 顺手吃掉下一行的 `22`，
   *   于是凭空造出一个「化学式 Sc22」；`Ge Zr` 同行的两个符号粘成 `GeZr`。
   *   实测选必2 探测集里混进 Sc22 / Ga32 / Rb38 / Pb26 / Os190 / GeZr / HgRa /
   *   XeOs / LuTh / NbSbTa —— 全是图里的符号，一个都不是物质。
   *   它们下游必然报 NO_VALENCE（Zr、Os、Th 这些本来就没有初中化合价），
   *   于是 47 个假缺口把真缺口淹了。
   *
   *   两道判据（都是通用规则，不是给这几个式子打的补丁）：
   *
   *   ① **单元素 + 数字 >= 13 且不是 60/70** → 那是原子序数/质量数，不是下标。
   *      下标在高中化学里最大是 C60、C70（富勒烯）；而周期表序号从 13 起。
   *      `O2`(2)、`P4`(4)、`S8`(8)、`C60`(60)、`C70`(70) 全部保留。
   *
   *   ② **两个以上元素符号，且全是金属或稀有气体** → 不是化合物。
   *      金属之间不成二元化合物（金属互化物不属于中学化学）；
   *      稀有气体更不成化合物。`NaCl`(金属+非金属)、`CuSO4`、`Fe3O4` 不受影响。
   *      非金属白名单是稳定知识，稀有气体另列。 */

  // 非金属 + 稀有气体 —— 其余视为金属
  const NONMETAL = new Set(['H','B','C','N','O','F','Si','P','S','Cl','As','Se','Br','Te','I','At']);
  const NOBLE = new Set(['He','Ne','Ar','Kr','Xe','Rn','Og']);
  const isMetal = (sym) => !NONMETAL.has(sym) && !NOBLE.has(sym);
  const zTab = loadPeriodicZ().z || {};

  const formulas = [];
  const rejected = [];
  for (const s of cands) {
    if (!/^([A-Z][a-z]?\d*)+$/.test(s)) { rejected.push({ s, why: '格式不符' }); continue; }
    const seg = [...s.matchAll(/([A-Z][a-z]?)(\d*)/g)];
    const parts = seg.map(x => x[1]);
    if (parts.length === 0 || parts.length > 8) { rejected.push({ s, why: '原子数异常' }); continue; }
    const bad = parts.filter(p => !validElements.has(p));
    if (bad.length) { rejected.push({ s, why: `含非法元素符号 ${bad.join(',')}` }); continue; }

    // ① 单元素 + 大数字 = 原子序数/质量数（C60、C70 是富勒烯，例外）
    if (seg.length === 1 && seg[0][2]) {
      const n = Number(seg[0][2]);
      if (n >= 13 && n !== 60 && n !== 70) { rejected.push({ s, why: `单元素带大数字 ${n}，是原子序数/质量数` }); continue; }
      if (n === 1) { rejected.push({ s, why: '单元素带下标 1，单质不写 1' }); continue; }
    }

    // ② 多元素且全是金属/稀有气体 = 周期表符号粘连
    if (parts.length >= 2 && parts.every(p => isMetal(p) || NOBLE.has(p))) {
      rejected.push({ s, why: `元素全是金属/稀有气体（${parts.join('+')}），不是化合物` });
      continue;
    }

    /* ③ 下标 0 —— 化学式里不存在。
     *   `Rb0`、`Cs0` 来自周期表图的「元素符号 + 0 价族标」，不是物质。 */
    if (seg.some(x => x[2] === '0')) { rejected.push({ s, why: '含下标 0' }); continue; }

    /* ④ 四个以上元素且全无下标 = 元素符号罗列，不是化学式。
     *   `YIWU` 是 `Y I W U` 四个符号挨在一起（周期表图里的符号行）。
     *   门槛定在 4 而不是 3：**HClO（次氯酸）是三个元素全无下标的真式子**，
     *   一刀切到 3 会把它连同 HBrO 一起杀掉，九下直接掉 5 个式子。 */
    if (seg.length >= 4 && seg.every(x => !x[2])) {
      rejected.push({ s, why: `${seg.length} 个元素全无下标，是符号罗列` });
      continue;
    }

    /* ⑤ 每个下标都等于该元素原子序数 + 1 = 周期表行错位。
     *   `Be5B6C7N8O9F10` 来自图里 `4 Be  5 B  6 C  7 N  8 O  9 F  10` 那一行：
     *   正则从 Be 起匹配，把后面每个元素**前一位的序号**当成它的下标。
     *   逐项核对原子序数能精确识别，不会误伤真式子
     *   （真式子里不可能每个元素的下标都恰好是「它的原子序数+1」）。 */
    if (seg.length >= 2 && seg.every(x => x[2] && zTab[x[1]] && Number(x[2]) === zTab[x[1]] + 1)) {
      rejected.push({ s, why: '下标逐项等于原子序数+1，是周期表行' });
      continue;
    }

    /* ⑥ 两个元素、同主族、上一周期在前、都无下标 → 图里的同族竖列。
     *
     *   图 4-13「元素金属性和非金属性的递变」把元素竖排成四组：
     *     B/Al、Si/Ge、As/Sb、Te/Po
     *   pdftotext 按阅读顺序（从上到下）抽，相邻两行粘成 BAl、SiGe、AsSb、TePo。
     *   它们下游必然报「As 表4-2 没有它的化合价」—— 假理由：
     *   根本不是化合物，去补 As 的价也白补（R-C27）。
     *
     *   三条同时满足才判：两个元素 / 最外层电子数相同（同主族）/
     *   **上一周期在前、下一周期在后** / 都没有下标。
     *
     *   为什么方向这条不能省：只按「同族 + 无下标」判，一次误杀 38 个式子 ——
     *   SiC（碳化硅）里 Si 第 3 周期在前、C 第 2 周期在后，方向反；
     *   ClF、BrCl 同理，都是真化合物。
     *   竖列的方向是固定的（图上从上往下读），所以方向能把它们分开。
     *
     *   为什么「无下标」不能省：SO2 里 S 和 O 也同族（最外层都 6），
     *   但带下标，不触发。 */
    if (seg.length === 2 && seg.every(x => !x[2])) {
      const [a, b] = seg.map(x => x[1]);
      const oa = shells[a]?.outer, ob = shells[b]?.outer;
      const per = (Z) => (Z <= 2 ? 1 : Z <= 10 ? 2 : Z <= 18 ? 3 : Z <= 36 ? 4 : Z <= 54 ? 5 : Z <= 86 ? 6 : 7);
      const pa = shells[a]?.Z ? per(shells[a].Z) : null;
      const pb = shells[b]?.Z ? per(shells[b].Z) : null;
      if (oa != null && oa === ob && pa != null && pb === pa + 1) {
        rejected.push({ s, why: `两元素同主族且上一周期在前（${a}第${pa}周期、${b}第${pb}周期）且无下标，是图里的同族竖列` });
        continue;
      }
    }

    formulas.push(s);
  }

  const usedElements = new Set();
  for (const f of formulas) for (const x of f.matchAll(/([A-Z][a-z]?)(\d*)/g)) usedElements.add(x[1]);

  return {
    ok: formulas.length > 0,
    formulas,
    count: formulas.length,
    usedElements: [...usedElements].sort(),
    rejectedCount: rejected.length,
    source: '课本正文（已排除附录Ⅱ 相对原子质量表）',
  };
}

/* ══════════════════════════════════════════════════════════
 * 一b、抽课本明示的原子序数
 *
 *   课本有些地方直接把原子序数写出来，比如习题里的
 *     「WO3（W 的原子序数为 74，其名称可从元素周期表中查知）」
 *   这是课本给的事实，不用去读周期表图片。凡是这样明示的，
 *   优先级高于我视觉读周期表得到的值。
 * ══════════════════════════════════════════════════════════ */

export function harvestExplicitZ(fullText) {
  const flat = fullText.replace(/\s+/g, '');
  const table = {};
  const RE = /([A-Z][a-z]?)的原子序数为(\d+)/g;
  let m;
  while ((m = RE.exec(flat)) !== null) {
    const [, sym, z] = m;
    const Z = Number(z);
    if (!table[sym]) table[sym] = Z;
  }
  return { ok: Object.keys(table).length > 0, table, count: Object.keys(table).length,
    source: '课本正文明示「X 的原子序数为 N」' };
}

/* ══════════════════════════════════════════════════════════
 * 二、跑全链路，收集缺口
 * ══════════════════════════════════════════════════════════ */

export function probeFormula(formula, ctx) {
  const steps = [];
  const gaps = [];
  const notes = [];   // 课本边界，不算缺口

  /* ⓪ 单个元素符号不是化学式 —— 课本正文里大量出现「氧元素符号为 O」
   *   这类句子，那是符号引用，不是「一种物质的化学式」。
   *   当成化学式去探测会把「氢气写成 H2」这种正确知识误报成缺口。 */
  if (/^[A-Z][a-z]?$/.test(formula)) {
    return { formula, steps, gaps, ok: true, kind: 'elementSymbol',
      note: '单个元素符号，是符号引用而非化学式' };
  }

  /* ① 解析 */
  const p = parseFormula(formula);
  steps.push({ step: 'parseFormula', ok: p.ok, reason: p.reason });
  if (!p.ok) {
    gaps.push({ type: 'PARSE_FAIL', formula, detail: p.reason });
    return { formula, steps, gaps, ok: false };
  }

  /* ② 构成粒子 */
  const cls = classifyMatter(formula);
  steps.push({ step: 'classifyMatter', ok: cls.ok, reason: cls.reason });
  if (!cls.ok) gaps.push({ type: 'CLASSIFY_FAIL', formula, detail: cls.reason, hint: cls.hint });

  /* ③ 分子原子数 */
  const mol = moleculeAtoms(formula);
  steps.push({ step: 'moleculeAtoms', ok: mol.ok, reason: mol.reason });

  /* ④ 每个元素：质子数、相对原子质量、电子层、化合价 */
  for (const sym of Object.keys(p.counts)) {
    const sh = ctx.shells[sym];
    const ar = ctx.masses[sym];

    if (!sh) {
      gaps.push({ type: 'NO_Z', formula, element: sym,
        detail: `「${sym}」没有质子数`,
        seek: `周期表上 ${sym} 的原子序数（课本 p162）` });
    } else if (sh.layers == null) {
      /* 不是缺口，是课本边界：图3-12 只画了前 18 号（H~Ar），
       *   19 号以后课本根本没给电子层分布。如实记成 notes，不算 failed。 */
      notes.push({ type: 'NO_SHELL', formula, element: sym,
        detail: `「${sym}」有质子数 Z=${sh.Z}，课本未给电子层分布（图3-12 只到 Ar）` });
    }

    if (ar == null) {
      gaps.push({ type: 'NO_MASS', formula, element: sym,
        detail: `「${sym}」没有相对原子质量`,
        seek: `附录Ⅱ 相对原子质量表中 ${sym} 的数值` });
    }

    /* ⑤ 化合价：**事实优先**（R-C28，11-25 主人纠正）
     *
     *   原来写的是「有电子层 → 用最外层推，推不出才查表」——
     *   把归纳出来的规律当首选、把课本印的事实当备胎，方向反了。
     *   八隅体是结合之后的**结果**，同一个元素两三种价是常态，
     *   它连「有两种价」都解释不了，不能拿来生成化合价。
     *
     *   现在的顺序：
     *     ① 表4-2（含「代数和为 0」反推出来的，那是定义层面的记账规则）→ 用
     *     ② 没有 → 报缺，不编
     *   八隅体常态范围不进这条链，只在①之后做一次越界**报疑**（不判错、不阻断）。 */
    const book = ctx.valenceBySym?.[sym];
    if (book?.vals?.length) {
      steps.push({
        step: `valence(${sym})`, ok: true,
        via: book.inferred ? 'inferred' : 'table',
        reason: book.inferred
          ? `表4-2 没列 ${sym}，由「化合物化合价代数和为 0」反推：${book.vals.join('、')}`
          : `查表4-2：${book.vals.join('、')}`,
      });
      const ob = octetBoundFromShell(sym, ctx.shells);
      if (ob.ok) {
        const { maxPositive, minNegative } = ob.bound;
        const outside = book.vals.filter((x) => x > maxPositive || x < minNegative);
        if (outside.length) {
          /* 报疑，不判错、不当缺口 —— 界外只是偏离常态（R-C27，11-25 03:28） */
          notes.push({ type: 'BOUND_OUTLIER', formula, element: sym,
            detail: `表里的 ${outside.join('、')} 超出八隅体常态范围 [${minNegative}, ${maxPositive}] —— 报疑不判错` });
        }
      }
    } else {
      /* 表4-2 没有 → 先问**法则**，再报缺。
       *
       * 原来这里直接报缺。对 Pr、Tm 这种报缺是**不准确的**：
       *   不是「没有数据」，也不是「规律管不到」，是「用错了尺子」——
       *   镧系最外层全是 6s²，八隅体一个数都区分不了；
       *   但 4f 电子数是能算的（基准 +3，变价看 4f⁰/4f⁷/4f¹⁴）。
       *
       * 所以顺序改成：课本表 → 镧系法则 → 报缺。
       * 法则给的价态 via 标 'law:lanthanide'，跟 'table' / 'inferred' / 'common' 分开记 ——
       *   来源必须能追溯，「课本印的」和「法则算的」不能混成一笔账。 */
      const ln = lanthanideValence(sym);
      if (ln.ok) {
        steps.push({
          step: `valence(${sym})`, ok: true,
          via: 'law:lanthanide',
          reason: ln.reason,
          doubt: ln.doubts,
        });
        const ob2 = octetBoundFromShell(sym, ctx.shells);
        if (!ob2.ok) {
          notes.push({ type: 'LAW_NOT_OCTET', formula, element: sym,
            detail: `${sym} 的化合价由镧系法则（4f）给出，不是八隅体 —— ${ln.rule}` });
        }
      } else if (ln.ambiguous) {
        /* Pr 这一类：+3/+4 都是常态，取决于氧分压、温度、晶格。
         *   硬给一个价就是编造，所以仍然报缺，但理由要写清楚是「法则判不了」不是「没数据」。 */
        gaps.push({ type: 'NO_VALENCE', formula, element: sym,
          detail: `「${sym}」${ln.reason}`,
          seek: `${sym} 在具体条件下的化合价（氧分压 / 温度 / 晶格能）` });
      } else {
        const ob = octetBoundFromShell(sym, ctx.shells);
        gaps.push({ type: 'NO_VALENCE', formula, element: sym,
          detail: `「${sym}」表4-2 没有它的化合价` +
            (ob.ok ? `，八隅体常态范围 [${ob.bound.minNegative}, ${ob.bound.maxPositive}] 给不出具体取哪个价`
                   : `（${ob.reason}）`),
          seek: `${sym} 的化合价（表4-2 或含它的化合物）` });
      }
    }
  }

  return { formula, steps, gaps, notes, ok: gaps.length === 0 };
}

/* ══════════════════════════════════════════════════════════
 * 二b、用体系内法则自己补缺口：从化学式反推化合价
 *
 *   缺口长这样：KI 里的 I 没有化合价数据（表4-2 没列碘）。
 *   但体系里有一条法则：「化合物各元素正、负化合价的代数和为 0」。
 *   已知 K 是 +1，那 I 只能是 -1 —— 这不是猜，是解方程。
 *
 *   同一个元素从不同化学式推出来可能不同（I 在 KI 里 -1、在 KIO3 里 +5）。
 *   那不是矛盾 —— 一个元素本来就有多个价态。如实记成「在某个化合物中的价态」。
 * ══════════════════════════════════════════════════════════ */

export function inferValenceFromFormulas(formulas, knownBySym, shells = {}) {
  const inferred = {};   // sym → { formula → valence }
  const unsolvable = [];

  for (const f of formulas) {
    const p = parseFormula(f);
    if (!p.ok) continue;
    const syms = Object.keys(p.counts);
    if (syms.length < 2) continue;   // 单质推不出（代数和为 0 恒成立）

    const unknown = syms.filter(s => !knownBySym[s] || !knownBySym[s].vals.length);
    if (unknown.length !== 1) {
      if (unknown.length > 1) unsolvable.push({ formula: f, unknown, why: '多个未知，方程不唯一' });
      continue;
    }

    const target = unknown[0];
    const others = syms.filter(s => s !== target);

    /* ── 符号约束：解方程前先把不可能的分支筛掉 ──
     *
     *   这不是新规律，是**氧化数这个概念的定义**：化合物里电负性小的显正、
     *   大的显负。落在中学能判的范围里就是——金属只显正价、非金属只显负价。
     *
     *   为什么必须有这一步：BeCl2 里 Be 未知、Cl 已知，看着能解，
     *   可 Cl 表4-2 列了 −1/+1/+5/+7 四种价，方程有四个根，只能报「解不了」。
     *   但 Be 是金属、Cl 是非金属 —— Cl 在这个式子里只可能是 −1，
     *   于是 Be = +2 唯一。CsCl 同理（Cs = +1）。
     *
     *   边界必须说清：它只筛「在这个化合物里的符号」，
     *   **不给元素定唯一价态**。筛完还剩多个，就是真解不了，如实报 unsolvable。 */
    const picked = {};
    const stillMulti = [];
    for (const s of others) {
      const vals = knownBySym[s].vals;
      const b = octetBoundFromShell(s, shells);
      const t = b.ok ? b.type : 'either';
      const filtered = t === 'metal' ? vals.filter(v => v > 0)
        : t === 'nonmetal' ? vals.filter(v => v < 0)
        : vals;
      /* 筛空了就回退到原候选（比如非金属在式子里显正价的少见情形），
       *   回退后如果还是多个，照样报解不了，不硬选。 */
      const use = filtered.length ? filtered : vals;
      if (use.length === 1) picked[s] = use[0];
      else stillMulti.push(`${s}(${use.map(v => v > 0 ? '+' + v : v).join('/')})`);
    }
    if (stillMulti.length) {
      unsolvable.push({ formula: f, unknown,
        why: `${stillMulti.join('、')} 按符号约束筛完仍有多个价态，无法唯一确定` });
      continue;
    }

    let sum = 0;
    for (const s of others) sum += picked[s] * p.counts[s];
    const n = p.counts[target];
    const v = -sum / n;

    if (!Number.isInteger(v)) {
      unsolvable.push({ formula: f, unknown, why: `解出 ${v} 不是整数` });
      continue;
    }

    /* ── 量纲守卫：化合价绝对值超过 8，一律判定为「式子抽取错误」──
     *
     *   实测踩到过：必修1 原文「重铬酸根离子（Cr2O7²⁻）」，PDF 转文本把上标
     *   2− 跟 7 粘成了 `Cr2O27`。这不是化学式，是转录产物。
     *   但方程照解不误：O 是 −2、27 个 O 共 −54，除以 2 个 Cr → Cr = +27。
     *   一旦写进 valenceBySym，Cr 就带上了 +27，接着 CrAs 又解出 As = −27 ——
     *   **一个假式子污染两个元素，还会被当成「学到的知识」传给下一册**。
     *
     *   所以这里必须有量纲守卫，不能只靠「解出整数」。
     *   阈值 8：中学范围最高 +7（Cl、Mn 的高价）、最低 −4（CH₄ 的 C），
     *   留一格余量。超了不是化学问题，是数据问题。
     *
     *   注意：报的是 unsolvable（解不了），不是缺口 ——
     *   式子是错的，不该记成「课本没给这个元素的价」。 */
    if (Math.abs(v) > 8) {
      unsolvable.push({ formula: f, unknown,
        why: `解出 ${v}，绝对值超过 8 —— 中学化学没有这种化合价，判定为式子转录错误（如 Cr2O7²⁻ → Cr2O27），不写入` });
      continue;
    }

    if (!inferred[target]) inferred[target] = {};
    inferred[target][f] = v;
  }

  /* 汇总：同一元素在不同化合物里的价态 */
  const summary = {};
  for (const [sym, m] of Object.entries(inferred)) {
    const vals = [...new Set(Object.values(m))].sort((a, b) => a - b);
    summary[sym] = { byFormula: m, valences: vals, count: Object.keys(m).length };
  }

  return { ok: Object.keys(summary).length > 0, inferred: summary, unsolvable };
}

/* ══════════════════════════════════════════════════════════
 * 三、缺口分桶 + 给出「回课本找什么」
 * ══════════════════════════════════════════════════════════ */

const GAP_SPEC = {
  PARSE_FAIL:     { label: '化学式解析不了', autoFixable: false, source: '化学式书写规则' },
  CLASSIFY_FAIL:  { label: '构成粒子判不出', autoFixable: false, source: '单质/化合物书写规则' },
  NO_Z:           { label: '缺质子数', autoFixable: false, source: '周期表（p162 图片）' },
  NO_MASS:        { label: '缺相对原子质量', autoFixable: true, source: '附录Ⅱ 相对原子质量表' },
  NO_VALENCE:     { label: '化合价两条路都走不通', autoFixable: false, source: '表4-2 或原子结构示意图' },
  LAW_NOT_OCTET:  { label: '化合价由法则给出（非八隅体）', autoFixable: false, source: '镧系价态法则（4f 空/半满/全满）' },
  SUSPECT_FORMULA:{ label: '式子疑似转录错误（不是缺数据）', autoFixable: false, source: '回原书核对化学式（多为上下标粘连）' },
};

export function diagnoseGaps(probes) {
  const buckets = {};
  for (const p of probes) {
    for (const g of p.gaps) {
      const key = g.type;
      if (!buckets[key]) buckets[key] = { type: key, ...GAP_SPEC[key], items: [], elements: new Set() };
      buckets[key].items.push(g);
      if (g.element) buckets[key].elements.add(g.element);
    }
  }

  const out = Object.values(buckets).map(b => ({
    ...b,
    count: b.items.length,
    elements: [...b.elements].sort(),
    /* 每个桶给一句「回课本找什么」—— 这是 RSI 的下一步输入 */
    nextAction: b.autoFixable
      ? `能从「${b.source}」自动补，重跑验证`
      : `需要人工读「${b.source}」，补进事实层数据`,
  }));

  /* 排序：能自动补的排前面（马上能闭环的优先） */
  out.sort((a, b) => (b.autoFixable ? 1 : 0) - (a.autoFixable ? 1 : 0) || b.count - a.count);
  return out;
}

/* ══════════════════════════════════════════════════════════
 * 四、闭环：抽 → 探 → 诊
 * ══════════════════════════════════════════════════════════ */

export function rsiCycle(fullText, { base = null, stage = 'junior', rawText = null } = {}) {
  /* 跨册上下文：base 是前面几册已经建好的库（learnAll 的返回）。
   *   九下没有相对原子质量表，但九下每个化学式都要用它；
   *   九下也不再讲「物质由微粒构成」，但那条义原已经成立。
   *   不传 base = 单册模式（单册自洽检查用）；传了 = 累积模式。 */
  const A = learnAtom(fullText, { base: base?.atom, stage });
  const M = learnMatter(fullText, { shells: A.shells, base: base?.matter });

  /* 课本明示的原子序数优先于周期表视觉读取 —— 原文比读图可靠 */
  const ez = harvestExplicitZ(fullText);
  const zFromText = [];
  for (const [sym, Z] of Object.entries(ez.table)) {
    if (!A.shells[sym]) {
      A.shells[sym] = { sym, Z, layers: null, outer: null, fromText: true };
      zFromText.push(sym);
    } else if (A.shells[sym].Z !== Z) {
      A.problems.push(`原文明示 ${sym}=${Z} 与已有 ${A.shells[sym].Z} 冲突`);
    }
  }

  /* 合法元素符号表：用 shells 的 118 个（周期表全集）。
   *
   *   原来用附录Ⅱ 的 104 个（相对原子质量表），因为那时周期表节选只有 42 个，
   *   masses 反而更全。现在周期表做全了（R-C30），118 才是元素全集。
   *   判据：判断「这个符号是不是元素」只需要「是不是元素」，
   *   不需要「知不知道它的相对原子质量」—— 两件事不该混，混了就会
   *   因为「没有 ar 数据」把一个真实存在的元素判成不存在。 */
  const validElements = new Set(Object.keys(A.shells));
  const probes0 = harvestProbeSet(fullText, { validElements, shells: A.shells });

  /* 表4-2 的化合价，按元素符号索引 —— 这是「事实层」的另一条来源，
   *   和「最外层推」并列。两条路都走不通才算缺口。
   *
   *   跨册累积：表4-2 只在九上有一张（Al +3、Fe +2/+3、Zn +2 都在里面），
   *   九下、必修、选必的每个式子都要用它。每册从零抽，第二册起必然全缺 ——
   *   实测九下 290 个式子卡在「Al 没有化合价」，而 Al +3 就写在九上表4-2 里。
   *   先铺 base 的表，再用本册原文覆盖（本册明示的优先）。 */
  const V = harvestValence(rawText || fullText);
  const valenceBySym = {};
  for (const [sym, r] of Object.entries(base?.rsi?.valenceBySym || {})) {
    /* 继承时**必须把来源一起继承**，否则跨册之后就分不清
     *   「课本印的」和「反推出来的」—— 那正是这一层要守的东西。
     *   实测：Cr 是必修2 从 K2Cr2O7 反推出 +6 的，传到选必2 只剩 vals，
     *   再问「这个 +6 哪来的」就答不上，来源断在册与册之间。 */
    valenceBySym[sym] = { vals: [...r.vals], fromBase: true };
    if (r.inferredFrom) valenceBySym[sym].inferredFrom = { ...r.inferredFrom };
    if (r.fromText) valenceBySym[sym].fromText = true;
  }
  for (const r of Object.values(V.byZh)) {
    if (!valenceBySym[r.sym]) valenceBySym[r.sym] = { vals: [] };
    valenceBySym[r.sym].vals.push(...r.vals);
    valenceBySym[r.sym].fromText = true;
  }
  for (const k of Object.keys(valenceBySym)) valenceBySym[k].vals = [...new Set(valenceBySym[k].vals)];

  const ctx = { shells: A.shells, masses: A.masses, valenceBySym };
  const probes1 = probes0.formulas.map(f => probeFormula(f, ctx));

  /* 用体系内法则补缺口：从化学式反推未知元素的化合价 */
  const inf = inferValenceFromFormulas(probes0.formulas, valenceBySym, A.shells);
  for (const [sym, r] of Object.entries(inf.inferred)) {
    valenceBySym[sym] = { vals: r.valences, inferredFrom: r.byFormula };
  }

  /* 补完重跑 —— 这才是闭环，不是补完就宣称学会了 */
  const probes = probes0.formulas.map(f => probeFormula(f, ctx));

  /* ── 缺口归口修正：把「式子错了」从「缺化合价」里摘出来 ──
   *
   *   反推时判过「解出超量化合价」的式子，说明式子本身是转录产物
   *   （Cr2O7²⁻ → Cr2O27 这一类）。可它在 probeFormula 里只会报
   *   「Cr 表4-2 没有它的化合价」—— 这是**假理由**：
   *   照着补 Cr 的化合价数据，补完照样不通，白干一轮（R-C27 的假理由）。
   *
   *   所以这里改归口：类型换成 SUSPECT_FORMULA，
   *   seek 指向「回原书核对化学式」，而不是「去补这个元素的价」。 */
  const suspect = new Set(
    (inf.unsolvable || []).filter(u => /转录错误/.test(u.why || '')).map(u => u.formula)
  );
  if (suspect.size) {
    for (const p of probes) {
      if (!suspect.has(p.formula)) continue;
      for (const g of p.gaps) {
        if (g.type !== 'NO_VALENCE') continue;
        g.type = 'SUSPECT_FORMULA';
        g.detail = `「${p.formula}」反推解出超量化合价，判定为式子转录错误（不是缺 ${g.element} 的化合价）`;
        g.seek = '回原书核对该化学式（多为上下标粘连，如 Cr2O7²⁻ 被转成 Cr2O27）';
      }
    }
  }

  const gaps = diagnoseGaps(probes);

  const solved = probes.filter(p => p.ok).length;
  const partial = 0;

  return {
    ok: true,
    atom: A,
    matter: M,
    inferredValence: inf,
    explicitZ: ez,
    zFromText,
    valenceBySym,          // 累积后的化合价表（下一册当 base 用）
    probeSet: probes0,
    probes,
    gaps,
    stats: {
      formulas: probes0.count,
      elements: probes0.usedElements.length,
      solved,
      partial,
      failed: probes.length - solved - partial,
      gapKinds: gaps.length,
      valenceByTable: probes.filter(p => p.steps.some(x => x.via === 'table')).length,
      valenceInferred: Object.keys(inf.inferred).length,
      beforeFix: probes1.filter(p => !p.ok).length,
      afterFix: probes.filter(p => !p.ok).length,
      notes: probes.reduce((a, p) => a + (p.notes?.length || 0), 0),
      zFromText: zFromText.length,
      autoFixable: gaps.filter(g => g.autoFixable).reduce((a, b) => a + b.count, 0),
      needHuman: gaps.filter(g => !g.autoFixable).reduce((a, b) => a + b.count, 0),
    },
  };
}

/* ══════════════════════════════════════════════════════════
 * 五、报告
 * ══════════════════════════════════════════════════════════ */

export function formatGapReport(R) {
  const L = [];
  const s = R.stats;
  L.push(`探测集：${s.formulas} 个化学式，涉及 ${s.elements} 个元素`);
  L.push(`  全链路算通：${s.solved}`);
  L.push(`  只缺电子层/化合价：${s.partial}（不影响化学式、相对分子质量的计算）`);
  L.push(`  真算不出：${s.failed}`);
  L.push('');
  if (!R.gaps.length) { L.push('  没有缺口。'); return L.join('\n'); }

  L.push(`缺口 ${s.gapKinds} 类，共 ${s.autoFixable + s.needHuman} 处：`);
  for (const g of R.gaps) {
    L.push('');
    L.push(`  【${g.label}】${g.count} 处 ${g.autoFixable ? '· 可自动补' : '· 需人工'}`);
    if (g.elements.length) L.push(`    涉及元素：${g.elements.join(' ')}`);
    L.push(`    回课本找：${g.source || '（无）'}`);
    L.push(`    下一步：${g.nextAction}`);
  }
  return L.join('\n');
}
