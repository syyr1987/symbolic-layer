/**
 * 物质名 → 化学式 —— 化学的「读名字」。
 *
 * ══ 为什么不需要查表 ══
 *
 * 第一版试图从课本里抽「中文名(化学式)」的括号标注来建映射表，
 * 结果抽出来 `氧气=H2O`、`钾=KMnO4` 这种 —— pdftotext 把相邻两行的名字和式子错位了。
 * 靠正则清洗不干净，因为错位发生在字符层面，没有任何结构线索能还原。
 *
 * 然后发现根本不必查表：**中文名本身就把结构写出来了**。
 *
 *     二氧化硫   = 二 氧 化 硫   → O2 + S1  → SO2
 *     五氧化二磷 = 五 氧 化 二 磷 → O5 + P2  → P2O5
 *     四氧化三铁 = 四 氧 化 三 铁 → O4 + Fe3 → Fe3O4
 *
 * 这是汉语化学命名的系统性设计：**名字就是分子式读出来的**。
 * 英文 `sulfur dioxide` 也一样（di-oxide = 2 个氧），只是中文更规整。
 *
 * 所以化学的「读名字」不是查表，是**解析**。
 * 这跟物理完全不同 —— 物理的名字（「加速度」）不编码任何公式，必须查。
 *
 * ══ 这条规则覆盖到哪、到哪为止 ══
 *
 * 能解析（名字里全信息）：
 *   单质      铁、碳、硫、磷        → Fe, C, S, P
 *   单质气体  氧气、氢气、氮气      → O2, H2, N2（双原子）
 *   氧化物    二氧化硫、氧化镁      → SO2, MgO
 *   卤化物    氯化钠、氯化钾        → NaCl, KCl
 *   硫化物    硫化氢、硫化钠        → H2S, Na2S
 *
 * 不能解析（名字里有「根」，需要原子团表）：
 *   硫酸铜 CuSO4、氢氧化钠 NaOH、高锰酸钾 KMnO4、氯酸钾 KClO3、碳酸钙 CaCO3
 *   —— 这些含 SO4/OH/MnO4/ClO3/CO3 这类**原子团**，中文名里没有原子的个数信息。
 *      根表在课本第四单元的化合价表里，得单独学。**如实返回 null，不猜**。
 *
 * 特别标注的一类（同名不同价，必须靠化合价定）：
 *   氧化铁 —— 是 Fe2O3 还是 FeO？按「X化Y」规则会算成 FeO，但实际是 Fe2O3。
 *   氧化亚铁才是 FeO。「亚」字表示低价。这条规则单列，别混进通用解析。
 */

/* ── 中文数字 ─────────────────────────────── */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* 元素符号全集（118 个），用来给抽取结果做**合法性校验**。
 *
 *   表4-2 这张表在 flow 原文里是「中文名 + 符号 + 价」三列，
 *   抽得到 19 个元素，C/N/S/H/P 这些关键的全在（clean 文本里只有 14 个且全缺）。
 *   但 flow 没有中文名当护栏之后，正则会把化学式当成元素符号：
 *     九下抽出 `Fe2O3`、`NH`，必修2 抽出 `CnH2n`，选必3 抽出 `CH3OH[-97]`。
 *   这些进了化合价表就是脏数据 —— 下游按符号查价，查不到是「缺」，
 *   查到一个假的价就会算出错的结论，还看不出来。
 *   所以过一道周期表：符号必须在 118 个里，不在的直接丢，记账。
 */
let _elemSyms = null;
function elemSyms() {
  if (_elemSyms) return _elemSyms;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(HERE, 'data/periodic_z.json'), 'utf8'));
    _elemSyms = new Set(Object.keys(j.z || {}));
  } catch {
    _elemSyms = new Set();
  }
  return _elemSyms;
}

const CN_NUM = { 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };

function cnNum(s) {
  if (!s) return 1;
  if (/^\d+$/.test(s)) return Number(s);
  if (s.length === 1) return CN_NUM[s] ?? 1;
  // 十一、十二 …… 初中化学用不到，但别静默返回 1
  if (s[0] === '十') return 10 + (CN_NUM[s[1]] ?? 0);
  return NaN;
}

/* ── 双原子气体 ───────────────────────────── */
// 这些元素单质是双原子分子：H2 N2 O2 F2 Cl2 Br2 I2
//   稀有气体（He Ne Ar）是单原子，不能套这条。
const DIATOMIC = new Set(['H', 'N', 'O', 'F', 'Cl', 'Br', 'I']);

/* ── 原子团（根）─────────────────────────── */
//
// 这些是「名字里不含个数信息」的部分。表从课本化合价表来，
//   但没有表也能靠命名规则认出一部分 —— 认不出的如实返回 null。
const RADICALS = {
  '硫酸根': { formula: 'SO4', charge: -2 },
  '碳酸根': { formula: 'CO3', charge: -2 },
  '硝酸根': { formula: 'NO3', charge: -1 },
  '氢氧根': { formula: 'OH', charge: -1 },
  '锰酸根': { formula: 'MnO4', charge: -2 },
  '高锰酸根': { formula: 'MnO4', charge: -1 },
  '氯酸根': { formula: 'ClO3', charge: -1 },
  '铵根': { formula: 'NH4', charge: +1 },

  /* 同族的「亚 / 次 / 高」兄弟（19:27 补）。
   *   课本表4-2 只印了上面 5 个，但「亚硫酸钠」「高氯酸钾」这些名字在课本正文和
   *   习题里都出现过 —— 根不在表里，说明的是**课本没列表**，不是「这个根不存在」。
   *   补进来之后，硫/氯/氮/磷的价态解释链才真的摸得到（不然 why 建了也没人指得着）。
   *
   * 电荷都按「氧 -2、氢 +1、剩下的给中心原子凑到它的价」核对过：
   *   SO3(-2) → S 是 +4；ClO(-1) → Cl 是 +1；ClO4(-1) → Cl 是 +7；
   *   NO2(-1) → N 是 +3；PO4(-3) → P 是 +5。 */
  '亚硫酸根': { formula: 'SO3', charge: -2 },
  '亚硝酸根': { formula: 'NO2', charge: -1 },
  '次氯酸根': { formula: 'ClO', charge: -1 },
  '高氯酸根': { formula: 'ClO4', charge: -1 },
  '磷酸根':   { formula: 'PO4', charge: -3 },
};

/* ── 修饰语字符集 ─────────────────────────── */
//
// 只收「颜色 / 形态 / 浓稀」这类不影响成分的字。
//   红磷 白磷 铁丝 细铁丝 硫粉 镁条 铜片 锌粒 铁屑 浓硫酸 稀盐酸
// 不收任何可能是物质名本身的字 —— 宁可认不出，也不能认错。
const MODIFIER_CHARS = '红白黄黑紫蓝绿灰褐细粗粉末条块片丝粒屑晶浓稀纯';

/* ── 俗名 ─────────────────────────────────── */
//
// 这些名字不编码结构，只能查表 —— 而且必须查，推不出来。
//   「水」不是「氢二氧」，「氨」不是「氮三氢」。
// 表很小，且都是课本明确给出的，不算「把知识藏进代码」。
const COMMON_NAMES = {
  '水': 'H2O',
  '氨': 'NH3',
  '氨气': 'NH3',
  '甲烷': 'CH4',
  '乙醇': 'C2H5OH',
  '酒精': 'C2H5OH',
  '双氧水': 'H2O2',
  '过氧化氢': 'H2O2',
  '臭氧': 'O3',
  '木炭': 'C',
  '活性炭': 'C',
  '焦炭': 'C',
  '金刚石': 'C',
  '石墨': 'C',
  '生石灰': 'CaO',
  '熟石灰': 'Ca(OH)2',
  '石灰石': 'CaCO3',
};

/* ══════════════════════════════════════════════
 * 主入口
 * ══════════════════════════════════════════════ */

/**
 * 由中文名推出化学式。
 *
 * @param {string} zh
 * @param {{byZh: Record<string,{sym:string, ar:number|null}>}} elemTable  元素表（从课本抽）
 * @returns {{ok:true, formula:string, by:string} | {ok:false, reason:string, need?:string}}
 */
export function formulaFromName(zh, elemTable, opts = {}) {
  const name = String(zh || '').trim();
  if (!name) return { ok: false, reason: '空名字' };

  const byZh = elemTable?.byZh || {};

  /* 0. 俗名 */
  if (COMMON_NAMES[name]) {
    return { ok: true, formula: COMMON_NAMES[name], by: '俗名（名字不编码结构，查表）' };
  }

  /* 1. 单质：名字就是元素名 */
  if (byZh[name]) {
    return { ok: true, formula: byZh[name].sym, by: '单质（元素名）' };
  }

  /* 2. 单质气体：X气 → X2（双原子）或 X（单原子） */
  const gasM = name.match(/^([\u4e00-\u9fa5]{1,2})气$/);
  if (gasM && byZh[gasM[1]]) {
    const sym = byZh[gasM[1]].sym;
    return {
      ok: true,
      formula: DIATOMIC.has(sym) ? `${sym}2` : sym,
      by: DIATOMIC.has(sym) ? '单质气体（双原子）' : '单质气体（单原子，稀有气体）',
    };
  }

  /* 2.5 含原子团 —— 必须先于「X化Y」检查
   *
   *   「氢氧化钠」字面上也符合「X化Y」：氢氧 + 化 + 钠。
   *   但「氢氧」不是元素，是原子团 OH。按 X化Y 解会去找元素「氢氧」，然后报
   *   「元素不在表里」—— 错得看不出来是缺根表。
   *   所以根的检查要抢在前面，并且明确说「缺的是根表」，不是「缺元素」。
   */
  for (const rad of Object.keys(RADICALS).sort((a, b) => b.length - a.length)) {
    if (name.includes(rad.replace('根', ''))) {
      // 手上有根表就当场算；没有就如实报「缺根表」。
      //   这一步是整个化学学习闭环的转折点：抽课本 → 发现缺根表 → 回课本抽根表 → 重跑。
      if (opts.radicalTable) {
        const r = formulaFromRadicalName(name, elemTable, opts.radicalTable, opts.valenceTable);
        if (r.ok) return r;
        return { ok: false, reason: r.reason, need: r.need };
      }
      return {
        ok: false,
        reason: `「${name}」含原子团 ${rad}，名字里没有原子个数信息`,
        need: rad,
      };
    }
  }

  /* 3. 「X化Y」型：X 是阴（写在后面），Y 是阳（写在前面）
   *
   *   二氧化硫  → 阴 O2，阳 S1  → S O2
   *   氯化钠    → 阴 Cl1，阳 Na1 → Na Cl
   *   五氧化二磷→ 阴 O5，阳 P2  → P2 O5
   */
  const oxM = name.match(/^([一二三四五六七八九十两\d]*)([\u4e00-\u9fa5]{1,2})化([一二三四五六七八九十两\d]*)([\u4e00-\u9fa5]{1,2})$/);
  if (oxM) {
    const [, nA, aName, nB, bName] = oxM;

    /* 「亚铁」= 亚（价态标记）+ 铁（元素）。先剥前缀再查元素，
     *   「高」同理（高锰酸根那条路在 2.5 就走掉了，这里兜「氧化高X」这类）。
     *   前缀只认这两个字 —— 它们是化学命名的价态标记，不是修饰语。 */
    const splitName = (nm) => {
      if (nm.length > 1 && /^[亚高]/.test(nm) && byZh[nm.slice(1)]) {
        return { el: byZh[nm.slice(1)], name: nm.slice(1), prefix: nm[0] };
      }
      return { el: byZh[nm], name: nm, prefix: null };
    };
    const A0 = splitName(aName), B0 = splitName(bName);
    const a = A0.el, b = B0.el;
    if (!a || !b) {
      // 这里**不能**带 need。need 只有一个含义：「缺根表」。
      //   混用之后，`五氧化二磷集` 这种长串会因为结尾「磷集」不在元素表而标成 need，
      //   而切分器把 need 当「认得出这是个物质」，于是抢在 `五氧化二磷` 之前命中，
      //   整条反应变成「缺根表」—— 缺口报得又长又假。
      //   元素缺失是「这个名字整体不成立」，不是「缺一类知识」。
      return { ok: false, reason: `「${name}」里的元素「${!a ? aName : bName}」不在元素表里` };
    }
    /* 名字里带不带个数，是两种完全不同的解析路径 ——
     *
     *   带个数（二氧化硫、四氧化三铁、五氧化二磷）：个数就是答案，直接写。
     *   不带个数（氯化钠、氯化铁、氧化铜、氧化亚铁）：名字里没有原子数，
     *     只能靠化合价交叉配平。**这类才是「亚/高」两个字存在的理由** ——
     *     铁有 +2/+3，光说「氯化铁」定不了，所以低价那个叫「氯化亚铁」。
     *
     * 原来这里一律用 cnNum 把空串当 1，于是「氯化铁」算成 FeCl（实际 FeCl3），
     * 只能靠两条 if (name === '氧化铁') 的硬编码兜着 —— 那就是特例，
     * 换个元素（氯化亚铁、氧化铜）立刻趴窝。
     */
    const hasCount = nA !== '' || nB !== '';
    if (!hasCount) {
      const A = A0, B = B0;

      /* X 是阴、Y 是阳。阴离子只取负价，阳离子走 pickValence（亚/高/常见价态）。 */
      const valsByName = opts.valenceTable?.byZh || {};
      const vA = valsOf(A.name, A.el, valsByName), vB = valsOf(B.name, B.el, valsByName);
      if (!vA?.vals?.length) {
        return { ok: false, reason: `「${name}」：元素「${A.name}」的化合价不在表里（表4-2 和常见价态表都没有）`, need: '化合价表' };
      }
      if (!vB?.vals?.length) {
        return { ok: false, reason: `「${name}」：元素「${B.name}」的化合价不在表里（表4-2 和常见价态表都没有）`, need: '化合价表' };
      }

      /* 阴离子只可能取负价 —— 氯有 -1/+1/+5/+7，但在「氯化铁」里只能是 Cl⁻。 */
      const negs = vA.vals.filter(x => x < 0);
      if (negs.length !== 1) {
        return { ok: false, reason: `「${name}」：${A.name} 有 ${negs.length} 个负价，定不了取哪个`, need: '常见价态' };
      }
      const qa = { charge: negs[0] };

      /* 同理传 bName（元素那一段），别拿整名字去判价态前缀。 */
      const qb = pickValence(B.el.sym, bName, vB.vals);
      if (!qb.ok) {
        return {
          ok: false,
          reason: `「${name}」：${B.name} 有多个化合价（${vB.vals.join('/')}），名字定不了取哪个`,
          need: qb.need || '常见价态',
        };
      }
      if (Math.sign(qa.charge) === Math.sign(qb.valence)) {
        return { ok: false, reason: `「${name}」阴阳同号（${qa.charge}/${qb.valence}），不成化合物` };
      }

      const av = Math.abs(qa.charge), bv = Math.abs(qb.valence);
      const g = gcd(av, bv);
      const nA2 = bv / g, nB2 = av / g;
      const f = `${B.el.sym}${nB2 === 1 ? '' : nB2}${A.el.sym}${nA2 === 1 ? '' : nA2}`;
      const notes = [qb.note].filter(Boolean);
      return {
        ok: true, formula: f,
        by: `「${aName}(${qa.charge})」+「${bName}(${qb.valence})」交叉配平`,
        valenceVia: qb.via,
        whyRef: qb.whyRef,
        note: notes.join('；') || undefined,
      };
    }

    const na = cnNum(nA), nb = cnNum(nB);
    if (!Number.isFinite(na) || !Number.isFinite(nb)) {
      return { ok: false, reason: `「${name}」里的数字认不出` };
    }

    // 阳在前、阴在后
    const f = `${b.sym}${nb === 1 ? '' : nb}${a.sym}${na === 1 ? '' : na}`;
    return { ok: true, formula: f, by: '「X化Y」型：阳在前阴在后' };
  }

  /* 3.5 剥掉修饰语再试
   *
   *   「红磷」「白磷」「铁丝」「细铁丝」「硫粉」——
   *   这些名字 = 修饰语 + 物质名。修饰语不影响成分，但精确匹配会全认不出。
   *
   *   ══ 这里踩过一个坑，值得写下来 ══
   *
   *   第一版是「从短到长试后缀，第一个能解析的就用」。听起来没问题，
   *   实际把 `二氧化硫讨论木炭和硫` 判成了「硫」—— 因为一路剥到只剩一个元素名，
   *   永远能成功。于是切分器认为这**整段**都是物质名，右段就再也不用剥了。
   *   症状是配平全失败，但失败得毫无线索（每个式子看起来都"有物质"）。
   *
   *   第二版加了「最多剥 3 字」，还是不行：`二氧化硫讨论木炭和硫` 剥 3 字
   *   正好能到「木炭和硫」→「和硫」→「硫」。
   *
   *   根本问题不是长度，是**剥掉的到底是什么**。
   *   修饰语是个封闭字符集（颜色、形态、浓稀），不是任意汉字。
   *   所以改成：只剥这些特定字，剥完必须精确命中。
   *   `二氧化硫讨论…` 开头是「二」不是修饰字，一步都剥不动，如实失败。
   */
  const MOD = MODIFIER_CHARS;
  let lo = 0;
  while (lo < name.length && MOD.includes(name[lo])) lo++;
  let hi = name.length;
  while (hi > lo && MOD.includes(name[hi - 1])) hi--;
  const core = name.slice(lo, hi);

  if (core !== name && core) {
    if (byZh[core]) {
      return { ok: true, formula: byZh[core].sym, by: `剥掉修饰语（${name.slice(0, lo) || '—'} / ${name.slice(hi) || '—'}）` };
    }
    const g = core.match(/^([\u4e00-\u9fa5]{1,2})气$/);
    if (g && byZh[g[1]]) {
      const sym = byZh[g[1]].sym;
      return { ok: true, formula: DIATOMIC.has(sym) ? `${sym}2` : sym, by: '剥掉修饰语后是单质气体' };
    }
  }

  /* 4. 酸：X酸 → 需要酸根
   *
   *   这里也**不带 need**：`酸钾` 是「高锰酸钾」的后缀，不是物质，
   *   但它同样以「酸」结尾。若酸分支带 need，切分器会把 `酸钾` 当成一个物质认下来，
   *   于是「高锰酸钾」被读成「酸钾」—— 错得看不出错。
   *   need 只表示「这是物质，只是缺根表」，必须能确定它真是物质才敢标。
   */
  if (/酸$/.test(name) && name.length >= 2) {
    return { ok: false, reason: `「${name}」是酸，需要酸根表` };
  }

  return { ok: false, reason: `「${name}」不是可解析的命名形态` };
}

/* ══════════════════════════════════════════════
 * 元素表：从课本正文抽
 * ══════════════════════════════════════════════
 *
 * 课本第三单元课题3 有一张「一些常见元素的名称、符号和相对原子质量」表，
 * pdftotext 后是一长串 `氢H铝Al铁Fe氦He硅Si铜Cu63.5…`。
 * 结构规律：中文名(1~2字) + 元素符号(1~2字母) + 可选相对原子质量。
 *
 * 为什么一定要从课本抽、不内置：
 *   相对原子质量有版本差异（Cl 是 35.45 还是 35.5，Cu 是 63.5 还是 63.55），
 *   化学计量算出来的数会跟着变。内置一份「我记得的」，等于把常识藏在代码里 ——
 *   物理那边 R-M65 的教训。
 */

export function harvestElementTable(text) {
  /* 两个锚点都认。表3-4 的标题是「一些常见元素的名称、符号和相对原子质量」，
   *   表头是「元素名称 / 元素符号 / 相对原子质量」。pdf 抽取时表头可能被拆开
   *   也可能整块丢失，所以标题和表头各留一个锚点。
   *   原来只认表头那个 —— layout 模式下表头被拆成三列，整串匹配不到，
   *   于是元素表永远抽不出来，formulaFromName 全线报「元素不在表里」。 */
  /* 顺序有讲究：「表3-4」是最后兜底 —— 正文里「（如表 3-4）」这种引用会先命中，
   *   从那儿切 600 字得到的是正文不是表。 */
  const ANCHORS = [
    '一些常见元素的名称、符号和相对原子质量',
    '元素名称元素符号相对原子质量',
    '表3-4',
  ];
  let anchor = -1;
  for (const a of ANCHORS) { const i = text.indexOf(a); if (i >= 0) { anchor = i; break; } }
  if (anchor < 0) {
    return { ok: false, reason: `找不到元素表（试过锚点：${ANCHORS.join(' / ')}）` };
  }

  /* 表头之后的一段就是表体，到「资料卡片」为止。
   *   窗口 600 不够：表3-4 是 9 行 × 3 列共 27 个元素，layout 模式每行约 60 字符，
   *   加表头超过 700 —— 600 会把后 7 个元素（钠镁钙锰金汞碘）切掉，
   *   而抽出 20 个也过了「≥10」的校验，于是静默少了一半。 */
  let seg = text.slice(anchor, anchor + 1500);
  const end = seg.indexOf('资料卡片');
  if (end > 0) seg = seg.slice(0, end);

  const body = seg.replace(/元素名称|元素符号|相对原子质量/g, '');

  const byZh = {}, bySym = {};
  /* 中文名和元素符号之间要允许空白：layout 模式下表是按视觉位置排的，
   *   「氢    H       1」中间全是空格。原来没有 \s*，整张表一个都抽不出来。
   *   表头词（名称/符号/质量/元素/子质）会被当成「中文名」误配，用黑名单挡掉。 */
  const STOP = new Set(['名称', '符号', '质量', '元素', '子质', '相对', '原']);
  const RE = /([\u4e00-\u9fa5]{1,2})\s*([A-Z][a-z]?)\s*(\d+(?:\.\d+)?)?/g;
  let m;
  while ((m = RE.exec(body)) !== null) {
    const [, zh, sym, ar] = m;
    if (!/^[A-Z][a-z]?$/.test(sym)) continue;
    if (STOP.has(zh)) continue;
    const rec = { zh, sym, ar: ar != null ? Number(ar) : null };
    byZh[zh] = rec;
    bySym[sym] = rec;
  }

  const n = Object.keys(byZh).length;
  if (n < 10) return { ok: false, reason: `只抽到 ${n} 个元素，表没对上` };

  return { ok: true, byZh, bySym, count: n };
}

/** 元素表 → 相对原子质量字典（给 molarMass 用）。缺值的元素不补默认值。 */
export function atomMassTable(elemTable) {
  const t = {};
  for (const [sym, rec] of Object.entries(elemTable.bySym || {})) {
    if (rec.ar != null) t[sym] = rec.ar;
  }
  return t;
}


/* ══════════════════════════════════════════════
 * 根表：从课本表4-2 抽
 * ══════════════════════════════════════════════
 *
 * 课本原文（pdftotext 后双栏错乱）：
 *   氢氧根OH-  硝酸根NO3-  硫酸根SO42-  碳酸根CO32-  铵根NH4+
 *
 * 难点在 `SO42-` 这种：`SO4` 是原子团，`2` 是电荷，`-` 是电性。
 * 而 `NO3-` 里那个 `3` 是原子数，电荷是 1。
 * 两者都以「数字 + 负号」结尾，光看形态分不出。
 *
 * 化学的书写惯例给了答案：**电荷数最多一位，且写在最后**。
 *   两位数字结尾 → 前一位是原子数，后一位是电荷（SO4²⁻）
 *   一位数字结尾 → 那位是原子数，电荷为 1（NO3⁻）
 * 这条规则不是猜的，是 IUPAC 的书写顺序（先原子数，后电荷）。
 */
export function harvestRadicals(text) {
  const anchor = text.indexOf('一些常见元素和根的化合价');
  const seg = anchor >= 0 ? text.slice(anchor, anchor + 1400) : text;

  const out = {};
  /* 名字和符号之间要允许空白：表4-2 是 layout 模式抽出来的，按视觉位置排列，
   *   「氢氧根       OH-           -1」中间全是空格。原来没有 \s*，
   *   整张原子团表一个都抽不出来 —— 于是氯酸钾/高锰酸钾/氢氧化钠/硫酸铜/碳酸钙
   *   这些含原子团的全部做不了，而它们正是初中化学的重点。
   *   和 harvestElementTable 是同一个坑（见 R-C20）。 */
  const RE = /([\u4e00-\u9fa5]{1,4}根)\s*([A-Za-z0-9]+)\s*([+-])/g;
  let m;
  while ((m = RE.exec(seg)) !== null) {
    const [, name, tail, sign] = m;

    let sym = tail, mag = 1;
    const two = tail.match(/^(.*?)(\d)(\d)$/);
    if (two) { sym = two[1] + two[2]; mag = Number(two[3]); }

    const charge = (sign === '-' ? -1 : 1) * mag;
    // 只收真认得出来的：符号里必须至少有一个大写字母
    if (!/[A-Z]/.test(sym)) continue;
    out[name] = { sym, charge };
  }
  return { ok: Object.keys(out).length > 0, roots: out, count: Object.keys(out).length };
}

/* ══════════════════════════════════════════════
 * 元素化合价：从课本表4-2 抽
 * ══════════════════════════════════════════════ */

export function harvestValence(text) {
  // 用 lastIndexOf：目录里也有「化合价」字样，但表4-2 的锚点是这一整句，
  //   出现两次（正文一次、习题引用一次），取最后那次更稳。
  const anchor = text.indexOf('一些常见元素和根的化合价');
  const seg = anchor >= 0 ? text.slice(anchor, anchor + 2400) : text;

  const out = {};
  const roots = {};
  const rejected = [];   // 被周期表校验拦下的（不是元素符号）

  /* 两种排版都要吃得下 ——
   *   flow 模式（双栏挤成一行）：`氯Cl-1、+1、+5、+7`、`氢氧根OH--1`
   *   layout 模式（保留位置）：  `氯         Cl      -1、+1、+5、+7`
   *                              `氢氧根       OH-           -1`
   * 所以字段之间用 `\s*` 而不是 `\s+`。
   *
   * 符号那一组 `[A-Z][A-Za-z0-9]{0,6}[+-]?` 要能吃掉根的尾巴：
   *   OH- / NO3- / SO42- / NH4+ / CO32-
   * 但元素的 `Cu`、`Mn` 后面不能误吃 —— 它们后面紧跟的是空格，`[+-]?` 不会动。
   */
  const RE = /([\u4e00-\u9fa5]{1,3}根?)\s*([A-Z][A-Za-z0-9]{0,6}[+-]?)\s*((?:[+-]\d+[、,，\s]*)+)/g;
  let m;
  while ((m = RE.exec(seg)) !== null) {
    const [, zh, rawSym, list] = m;
    const vs = [...list.matchAll(/([+-])(\d+)/g)].map(x => (x[1] === '-' ? -1 : 1) * Number(x[2]));
    if (!vs.length) continue;

    const isRoot = zh.endsWith('根');
    // 根的符号要剥掉电性尾巴：OH- → OH，SO42- → SO4，NH4+ → NH4
    let sym = rawSym;
    if (isRoot) {
      const sign = sym.slice(-1);
      if (sign === '+' || sign === '-') sym = sym.slice(0, -1);
    }

    if (isRoot) {
      // 根的电荷 = 化合价（同号同值），只取第一个（根只有一种电荷）
      roots[zh] = { sym, charge: vs[0] };
    } else {
      if (!elemSyms().has(sym)) { rejected.push(`${zh}:${sym}`); continue; }  // 不是元素符号，丢
      out[zh] = { sym, vals: [...new Set(vs)] };
    }
  }

  /* 第三种排版：**clean 文本把表格的中文名整列丢了**。
   *
   *   pdftotext -layout 抽出来的表4-2 是三列并排，
   *   clean 按阅读顺序重排之后只剩「符号一行、价一行」交替：
   *
   *     +1
   *     Cl
   *     -1、+1、+5、+7
   *     Na
   *     +1
   *     ...
   *     Al
   *     +3
   *
   *   上面那条正则要求「中文名 + 符号 + 价」三者相邻，在这里一条都匹配不上 ——
   *   实测九上化合价表抽到 0 个元素，于是九下 290 个式子全卡在
   *   「Al 没有化合价」，而 Al +3 明明就印在表4-2 里。
   *
   *   配对规则：符号独占一行，下一行的价就是它自己的。
   *   代价：没有中文名（记 null）；个别符号的价被挤到别处会配不上（报缺，不猜）。
   *   根的价基本都会丢（OH-、NO3- 后面紧跟的是下一个符号），
   *   但根的电荷可以从符号尾巴读（OH- → -1），下游另有路径。 */
  const RE2 = /(?:^|\n)[ \t]*([A-Z][a-z]?)[ \t]*\n[ \t]*((?:[+-]\d+[、,， \t]*)+)/g;
  let m2;
  while ((m2 = RE2.exec(seg)) !== null) {
    const [, sym, list] = m2;
    const vs = [...list.matchAll(/([+-])(\d+)/g)].map(x => (x[1] === '-' ? -1 : 1) * Number(x[2]));
    if (!vs.length) continue;
    if (!elemSyms().has(sym)) continue;   // 同上，非元素符号不收
    // 已经有同名条目（来自上面那条带中文名的正则）就不覆盖
    if (Object.values(out).some(r => r.sym === sym)) continue;
    out[sym] = { sym, vals: [...new Set(vs)], zh: null, via: 'table-noname' };
  }

  return {
    ok: Object.keys(out).length > 0,
    rejected,
    byZh: out,
    roots,
    count: Object.keys(out).length,
    rootCount: Object.keys(roots).length,
  };
}

/* ══════════════════════════════════════════════
 * 含根的物质名：「根 + 元素」
 * ══════════════════════════════════════════════
 *
 *   硫酸铜   = 硫酸根 + 铜   → CuSO4
 *   氢氧化钠 = 氢氧根 + 钠   → NaOH
 *   碳酸钙   = 碳酸根 + 钙   → CaCO3
 *
 * 做法：遍历根表，找名字以「根名去掉『根』字」开头的，剩下的是元素名。
 * 然后靠电荷平衡定系数：|q_根| × n_根 = |q_元素| × n_元素。
 *
 * **只在元素只有一个化合价时才敢算。**
 *   铜有 +1/+2，`氯化铜` 到底是 CuCl 还是 CuCl2？光靠名字和电荷平衡都定不了 ——
 *   电荷平衡两个都能配平（1:1 和 1:2 都成立），区别在于「铜取哪个价」，
 *   那是化学常识，不是名字里带的。这种情况如实报歧义，不猜。
 */
export function formulaFromRadicalName(zh, elemTable, radicalTable, valenceTable) {
  const name = String(zh || '').trim();
  const vals = valenceTable?.byZh || {};
  const byZh = elemTable?.byZh || {};

  /* 根表两个来源合并：
   *   ① 课本表4-2 抽出来的 —— 氢氧根/硝酸根/硫酸根/碳酸根/铵根（课本印了 5 个）
   *   ② RADICALS 手写表 —— 锰酸根/高锰酸根/氯酸根，表4-2 没印，
   *      但课本正文有 KMnO4、KClO3，说明这些根在课本知识范围内，只是没进那张表。
   * 每条带 via，输出时能说清这个根是从课本查的还是常识补的。 */
  const roots = {};
  for (const [k, v] of Object.entries(RADICALS)) {
    roots[k] = { sym: v.formula, charge: v.charge, via: 'manual' };
  }
  for (const [k, v] of Object.entries(radicalTable?.roots || {})) {
    roots[k] = { sym: v.sym || v.formula, charge: v.charge, via: 'book' };
  }

  /* ── 形态 B：铵盐 ──────────────────────────
   * 氯化铵 NH4Cl、硝酸铵 NH4NO3、硫酸铵 (NH4)2SO4、碳酸铵 (NH4)2CO3
   * 和形态 A 顺序相反：阴离子在前、阳根「铵」在后，所以单独一条分支。 */
  const amm = formulaFromAmmonium(name, { roots, byZh, vals });
  if (amm) return amm;

  /* ── 形态 A：根 + [化] + 元素 ──────────────
   * 氢氧化钠、碳酸钙、硝酸银、高锰酸钾、氯酸钾 */
  const sorted = Object.keys(roots).sort((a, b) => b.length - a.length);
  for (const rootName of sorted) {
    const base = rootName.replace('根', '');
    if (!name.startsWith(base) || name.length <= base.length) continue;

    let rest = name.slice(base.length);
    if (rest.startsWith('化')) rest = rest.slice(1);

    /* 「硫酸亚铁」= 硫酸根 + 亚铁。rest 是「亚铁」，直接查元素表查不到 ——
     *   剥掉价态前缀「亚/高」再查，pickValence 拿原名字去判（它认「亚」）。 */
    let elName = rest;
    if (rest.length > 1 && /^[亚高]/.test(rest) && byZh[rest.slice(1)]) {
      elName = rest.slice(1);
    }
    const el = byZh[elName];
    if (!el) continue;

    const qr = roots[rootName].charge;
    const v = valsOf(elName, el, vals);
    if (!v) {
      return { ok: false, reason: `「${name}」：元素「${rest}」的化合价不在表里（表4-2 和常见价态表都没有）`, need: '化合价表' };
    }

    /* 多价元素：名字能定的（亚/高）用名字定，定不了的查常见价态，都定不了如实报歧义。 */
    /* 这里传 **rest（元素那一段）**，不能传整个 name ——
     *   加了「亚硫酸根」之后，「亚硫酸铁」里的「亚」会被 pickValence 的 /亚/ 命中，
     *   把「亚」当成**铁**的价态标记，算出 FeSO3。但那个「亚」修饰的是硫酸根，
     *   跟铁没关系（铁要写 +2 得叫「亚硫酸亚铁」）。
     *   根名里的价态字不能污染元素的价态判断 —— 判据就是「只看元素那一段」。 */
    const picked = pickValence(el.sym, rest, v.vals);
    if (!picked.ok) {
      return {
        ok: false,
        reason: `「${name}」：${rest} 有多个化合价（${v.vals.join('/')}），名字定不了取哪个`,
        need: picked.need || '常见价态（化学常识，不是名字能给的）',
      };
    }
    const qe = picked.valence;

    if (qe === 0 || qr === 0) return { ok: false, reason: `「${name}」电荷为 0，不合理` };
    if (Math.sign(qe) === Math.sign(qr)) {
      return { ok: false, reason: `「${name}」根与元素同号（${qr}/${qe}），不成化合物` };
    }

    const a = Math.abs(qr), b = Math.abs(qe);
    const g = gcd(a, b);
    const nEl = a / g, nRoot = b / g;

    const rootPart = nRoot === 1 ? roots[rootName].sym : `(${roots[rootName].sym})${nRoot}`;
    const f = `${el.sym}${nEl === 1 ? '' : nEl}${rootPart}`;
    const notes = [picked.note];
    if (roots[rootName].via === 'manual') notes.push(`「${rootName}」不在课本表4-2，用的是命名常识表`);
    return {
      ok: true, formula: f,
      by: `「${rootName}(${qr})」+「${rest}(${qe})」交叉配平`,
      rootVia: roots[rootName].via,
      valenceVia: picked.via,
      /* 为什么取这个价 —— 只是义原指针，计算没用它（R-C25）。
       *   先看元素本身（硫酸亚铁里的铁），元素单价再看根名（高锰酸钾里的锰）。 */
      whyRef: picked.whyRef || whyRefFromRadical(rootName, byZh),
      note: notes.filter(Boolean).join('；') || undefined,
    };
  }

  return { ok: false, reason: `「${name}」不是「根+元素」或「阴离子+铵」的形态` };
}

/* ── 铵盐：阴离子 + 铵根 ─────────────────────
 * 「氯化铵」不是「根+元素」，是「元素/阴根 + [化] + 铵」—— 顺序反的。
 *   氯化铵 = 氯(Cl,-1) + 铵(NH4,+1)      → NH4Cl
 *   硫酸铵 = 硫酸根(SO4,-2) + 铵          → (NH4)2SO4
 * 靠电荷平衡定个数：|q_阴| × n_铵 = |q_铵| × n_阴。
 * 返回 null 表示「不是这个形态」，让调用方继续试下一条分支。 */
function formulaFromAmmonium(name, { roots, byZh, vals }) {
  if (!name.endsWith('铵') || name.length < 2) return null;
  const ammRoot = roots['铵根'];
  if (!ammRoot) return null;

  const head = name.slice(0, -1);   // 氯化 / 硝酸 / 硫酸 / 碳酸
  let anion = null;

  if (head.endsWith('化')) {
    const elName = head.slice(0, -1);
    const el = byZh[elName];
    if (!el) return null;
    const v = valsOf(elName, el, vals);
    if (!v?.vals?.length) {
      return { ok: false, reason: `「${name}」：元素「${elName}」的化合价不在表里（表4-2 和常见价态表都没有）`, need: '化合价表' };
    }
    /* 作为阴离子只可能取负价 —— 氯有 -1/+1/+5/+7 四个价，但在「氯化铵」里
     * 它只能是 Cl⁻。这里不查正价，避免把「氯多个价」误报成歧义。 */
    const negs = v.vals.filter(x => x < 0);
    if (negs.length !== 1) {
      return {
        ok: false,
        reason: `「${name}」：${elName} 有 ${negs.length} 个负价（${v.vals.join('/')}），定不了取哪个`,
        need: '常见价态',
      };
    }
    anion = { name: elName, sym: el.sym, charge: negs[0], via: 'table', why: whyFor(el.sym) };
  } else if (head.endsWith('酸')) {
    /* 硝酸铵 → head=「硝酸」→ 根名「硝酸根」；硫酸铵 →「硫酸根」；碳酸铵 →「碳酸根」 */
    const r = roots[head + '根'];
    if (r) anion = { name: head + '根', sym: r.sym, charge: r.charge, via: r.via,
                    /* 「硝酸铵」的 why 在氮上，「硫酸铵」在硫上 —— 从根名认，不从这个根的符号认。 */
                    why: whyRefFromRadical(head + '根', byZh) };
  }

  if (!anion) return null;

  const qa = Math.abs(anion.charge), qc = Math.abs(ammRoot.charge);
  const g = gcd(qa, qc);
  const nNH4 = qa / g, nAn = qc / g;
  const ammPart = nNH4 === 1 ? 'NH4' : `(NH4)${nNH4}`;
  const anPart = nAn === 1 ? anion.sym : `(${anion.sym})${nAn}`;
  return {
    ok: true, formula: `${ammPart}${anPart}`,
    by: `「${anion.name}(${anion.charge})」+「铵根(${ammRoot.charge})」交叉配平`,
    rootVia: anion.via,
    whyRef: anion.why,
  };
}

/* ── 多价元素：名字能定到哪、定不了怎么办 ─────
 *
 * 「硫酸铜」是 CuSO4 还是 Cu2SO4？三个字里没有答案。
 * 数学上两个都满足「代数和为 0」—— 这是真歧义，不是算不出来。
 *
 * 裁决只能靠「这种化合物确实存在」（课本推化学式的第二个条件）。
 * 而「存在」是事实层：课本九上没印盐类的名称-化学式对照，只有单质和氧化物的
 * （harvestMappings 抽出来 23 条，全是 O2/CO2/Fe3O4 这类）。
 * 所以这张表只能是化学常识，不是从课本推出来的 —— 每次命中都带 via 和 note。
 *
 * 规则（化学命名通例，课本未讲）：
 *   名字带「亚」→ low     氧化亚铁 FeO、硫酸亚铁 FeSO4、氧化亚铜 Cu2O
 *   名字带「高」→ high    高锰酸钾 KMnO4
 *   不带前缀   → default  氧化铁 Fe2O3、硫酸铜 CuSO4、氯化铁 FeCl3
 *
 * default 不等于 high：「锰酸钾」是 +6（K2MnO4），不是 +7 —— 锰有「高锰酸」这个
 * 专门说法，所以不带「高」的锰酸钾不能取最高价。这类地方单列 default 才不会错。
 */
const COMMON_VALENCE = {
  /* why 指向义原库里那条「为什么」。**只是指针，不是内容** ——
   *   计算路径永远不读它（R-C25：解释不进 def）。
   *   想知道为什么，拿这个 id 去 core/sememes.json 查 explain 字段。 */
  Cu: { low: 1, default: 2, high: 2, why: 'chem_why_cu_valence|铜为什么有正一和正二价',
        note: '硫酸铜/氯化铜/氧化铜都取 +2；+1 的叫「亚铜」（氧化亚铜 Cu2O）' },
  Fe: { low: 2, default: 3, high: 3, why: 'chem_why_fe_valence|铁为什么有正二和正三价',
        note: '氧化铁 Fe2O3 取 +3；+2 的叫「亚铁」（硫酸亚铁 FeSO4）' },
  Mn: { low: 2, default: 6, high: 7, why: 'chem_why_mn_valence|锰为什么有正六和正七价',
        note: '锰酸钾 K2MnO4 是 +6，高锰酸钾 KMnO4 才是 +7' },
  Sn: { low: 2, default: 4, high: 4, why: 'chem_why_sn_valence|锡为什么有正二和正四价',
        note: '氯化亚锡 SnCl2 是 +2，氯化锡 SnCl4 是 +4' },
};

/* 只有「为什么」、没有「取哪个」的元素。
 *
 * 为什么分开成两张表：COMMON_VALENCE 是**裁决表**（名字定不了取哪个价时用它），
 *   这里是**解释表**（只给 why 指针，不参与任何裁决）。
 *   混在一起会出事：加一条 why 顺手带进一个 default，以前老实报「定不了」的名字
 *   突然能算了 —— 那就成了「加解释悄悄改了算法」，没人知道是为什么变的。
 *   分开之后，解释表怎么加都不动计算。 */
const VALENCE_WHY = {
  C: 'chem_why_c_valence|碳为什么有正二和正四价',
  N: 'chem_why_n_valence|氮为什么有从负三到正五这么多个价',
  P: 'chem_why_p_valence|磷为什么有负三、正三和正五价',
  S: 'chem_why_s_valence|硫为什么有负二、正四和正六价',
  Cl: 'chem_why_cl_valence|氯为什么有负一到正七这么多个价',
};

/* 两张表合成一个入口。调用方不用知道这个元素的 why 是从裁决表来的还是解释表来的。 */
function whyFor(sym) {
  return COMMON_VALENCE[sym]?.why || VALENCE_WHY[sym];
}

/* 「硝酸根」剥出来是「硝」，不是元素名 —— 硝就是氮（硝石是硝酸钾）。
 *   硫酸根→硫、碳酸根→碳、磷酸根→磷 剥出来正好是元素名，只有硝不是。
 *   加这一条映射，比给「硝酸根」单独写 if 干净，也不会漏掉「亚硝酸根」。 */
const RADICAL_ALIAS = { 硝: 'N', 次氯: 'Cl' };
/* 「次氯」为什么要单列：正则剥出来是「次氯」两字（次不是「亚/高」，不在前缀集里），
 *   而「次」和「亚」一样是价态档位标记 —— 次氯酸 +1，比氯酸 +5 低一档。
 *   与其把「次」塞进 [亚高] 前缀集（那会让 pickValence 把「次」也当低价处理，
 *   而 naming 里根本没有「次X」的化合物名），不如在别名表里点名。 */

/* 价态信息有时不在元素上，在**根名**上。
 *   「高锰酸钾」和「锰酸钾」差的是**锰**的价（+7 vs +6），钾只有 +1、没得解释。
 *   所以 whyRef 要能从根名里认出来：「高锰酸根」剥成 高 + 锰 + 酸根，取锰的 why。
 *   认不出（硫酸根、碳酸根、铵根）就返回 undefined —— 不硬凑。 */
function whyRefFromRadical(rootName, byZh) {
  const m = String(rootName || '').match(/^([亚高]?)(.+?)(?:酸)?根$/);
  if (!m) return undefined;
  const core = m[2];
  const el = byZh[core];
  if (el) return whyFor(el.sym);
  if (RADICAL_ALIAS[core]) return whyFor(RADICAL_ALIAS[core]);
  return undefined;
}

/* 元素的价态从哪来 —— 三处入口共用一个解析，别各写一遍。
 *
 *   主来源：表4-2 抽出来的 byZh（课本印的）。
 *   补充源：COMMON_VALENCE（常见价态表，化学常识）。**只在表里没有这个元素时才用**。
 *
 * 为什么必须有这个补充源：锡在表4-2 里没有（课本九上只讲常见金属），
 *   但库里已经有 COMMON_VALENCE.Sn 和 chem_why_sn_valence ——
 *   有裁决表、有解释链、却没有元素身份，于是「氯化锡」第一步就断在「不在表里」，
 *   why 永远摸不到。这不是「为某道题补数据」，是把已经建好的东西接上线。
 *
 * 为什么不是把 COMMON_VALENCE 并进 valenceBySym：那样 via 会变成 'table'，
 *   把「化学常识」伪装成「课本印的」。补充源命中时必须能标出来（via:'common'）。
 *
 * 只做补充、不做覆盖：表里有的元素一律用表，COMMON_VALENCE 只在缺口处补位。
 */
function valsOf(elName, el, vals) {
  const v = vals?.[elName];
  if (v?.vals?.length) return { ...v, source: 'table' };
  const c = el?.sym ? COMMON_VALENCE[el.sym] : null;
  if (!c) return null;
  const list = [...new Set([c.low, c.high].filter(x => typeof x === 'number'))].sort((a, b) => a - b);
  if (!list.length) return null;
  return { vals: list, zh: elName, source: 'common',
           note: `表4-2 没列 ${elName}，用常见价态表补位（${list.join('/')}）` };
}

function pickValence(sym, nameText, valList) {
  const list = (valList || []).filter(v => v !== 0);
  if (!list.length) return { ok: false, need: '化合价表' };
  if (list.length === 1) return { ok: true, valence: list[0], via: 'table' };

  const pos = list.filter(v => v > 0).sort((a, b) => a - b);
  if (!pos.length) return { ok: false, need: '常见价态' };

  if (/亚/.test(nameText)) {
    return { ok: true, valence: pos[0], via: 'name-prefix', note: `名字带「亚」，取低价 +${pos[0]}`,
             whyRef: whyFor(sym) };
  }
  if (/高/.test(nameText)) {
    const hi = pos[pos.length - 1];
    return { ok: true, valence: hi, via: 'name-prefix', note: `名字带「高」，取最高价 +${hi}`,
             whyRef: whyFor(sym) };
  }

  const c = COMMON_VALENCE[sym];
  if (c && pos.includes(c.default)) {
    return { ok: true, valence: c.default, via: 'common', note: c.note, whyRef: whyFor(sym) };
  }

  return {
    ok: false,
    need: `常见价态表里没有可用的 ${sym}（它有 ${list.join('/')} 多个价）—— 名字定不了取哪个`,
  };
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
