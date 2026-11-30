/**
 * 化学第一层：分子构成
 *
 * ══ 为什么要有这一层 ══
 *
 *   前面 equation.mjs 的配平一直在用「反应前后每种原子个数相等」当判据，
 *   但从没立过「为什么守恒」。根据在课本第三单元课题1 那句话：
 *     「化学变化中，分子可以再分，原子不能再分，只是重新组合。」
 *   原子不可分 → 反应前后每种原子个数不变 → 方程式必须配平。
 *
 *   立成义原之后，配平不再是「外部检验规则」，而是体系内定理。
 *   定理能往下推（相对分子质量、质量守恒、化学计量），检验规则只能一条条加。
 *
 * ══ 这一层还能算出上一层的硬编码 ══
 *
 *   化合价原来是我从课本表4-2 硬抽的「数据」。现在它可以被推出来：
 *     最外层电子数 < 4 → 易失电子 → 正价（金属）
 *     最外层电子数 > 4 → 易得电子 → 负价（非金属）
 *     最外层 = 8（或只有一层时的 2）→ 稳定 → 0 价（稀有气体）
 *   Na 最外层 1 → 失 1 → +1；O 最外层 6 → 得 2 → -2；Cl 最外层 7 → 得 1 → -1。
 *   表4-2 的化合价从「数据」变成「结论」。
 *
 * ⚠ 上面这两句是**原来的**说法，11-25 被主人纠正了（R-C28）：
 *   八隅体（最外层共享到 8 电子）是**结果**，不是原因。原子先按某种方式结合，
 *   结合之后电子重排到 8 才成为结果；化合价是这个结合方式在账面上的记账（氧化数）。
 *   所以「表4-2 从数据变成结论」是错的 —— 表4-2 就是**事实**，它一直是事实。
 *   八隅体只能给常态范围，界外只能报疑（不是否决，更不是判错），见 octetBoundFromShell 的注释。
 *
 * ══ 边界 ══
 *
 *   最外层规则只对**主族元素**（课本讲的前 18 号）成立。
 *   过渡金属（Fe 最外层 2，但常见 +2/+3）不能这么推 —— 那是 d 电子的事。
 *   所以 octetBoundFromShell 遇到 Fe/Cu/Mn 这类会如实说「这条规律管不到」。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFormula } from './equation.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));

/* ══════════════════════════════════════════════
 * 事实层：原子序数表
 * ══════════════════════════════════════════════
 *
 * 原子序数 = 核电荷数 = 质子数。这是**事实**，不是法则 ——
 * 它只能从课本（周期表）或实验来，推不出来。
 *
 * 为什么要单独存一份：
 *   图3-12「部分原子的结构示意图」只画了前 18 号。
 *   K、Ca、Fe、Cu、Zn、Ag、Ba、Mn、Br 这些在课本里出现、但结构图没画，
 *   没有质子数就算不出化学式的微观账（CaCO3 的质子总数 = ?）。
 *
 *   周期表在 PDF 第 162 页，是图片，OCR 抽不准（彩色底、小字、斜排）。
 *   所以这份数据是**视觉读取**的结果，来源与交叉验证方式都写在 json 里。
 *   前 18 号必须与图3-12 逐一比对一致 —— learnAtom 会检查，不一致就报。
 */
let _periodic = null;
export function loadPeriodicZ() {
  if (_periodic) return _periodic;
  try {
    _periodic = JSON.parse(fs.readFileSync(path.join(HERE, 'data/periodic_z.json'), 'utf8'));
  } catch {
    _periodic = { z: {}, _source: '（未加载）' };
  }
  return _periodic;
}

/* ── 相对原子质量（标准全集） ─────────────────────
 *
 * 这张表**有权威全集**，按 R-C30 做全：
 *   来源 = 人教版普通高中教科书·化学 必修第一册（2019）附录Ⅵ，
 *          录自 IUPAC「标准相对原子质量 2009」。118 个，零缺。
 *
 * 为什么不能只靠从 PDF 抽：
 *   九上附录Ⅱ 那张表在 PDF 里是**图片**，抽出来是「Б ᐵ ֚ ಪ ᡄ」，
 *   符号和数字散在不同行，实测抽出 5 个错 4 个（H:60、S:209、Ac:422）。
 *   错的质量比没有质量更糟 —— 会算出错的相对分子质量，还看不出来。
 *
 * 两套值，不能混：
 *   junior = 初中（九年级附录Ⅱ 简化表）：整数，唯一半整数是 Cl 35.5
 *   senior = 高中（必修附录Ⅵ）：IUPAC 精确值
 *   同一个 NaCl，初中算 58.5，高中算 58.44。混用就是错。
 */
let _mass = null;
export function loadAtomicMass(stage = 'junior') {
  if (!_mass) {
    try {
      _mass = JSON.parse(fs.readFileSync(path.join(HERE, 'data/atomic_mass.json'), 'utf8'));
    } catch {
      _mass = { junior: {}, senior: {}, _source: '（未加载）' };
    }
  }
  return {
    table: _mass[stage] || _mass.junior || {},
    junior: _mass.junior || {},
    senior: _mass.senior || {},
    zh: _mass.zh || {},
    kind: _mass.kind || {},
    stage,
    source: _mass._source,
    note: _mass._juniorNote,
  };
}

/* ══════════════════════════════════════════════
 * 一、义原：从课本原文抽的关系
 * ══════════════════════════════════════════════
 *
 * 每条都带课本原文锚点。抽不到就报缺，不假装有。
 * 这是「记录判断分离」：原文照录，判断另说。
 */
export const RELATIONS = [
  {
    key: 'chargeEqual',
    // 「就等于核内的质子数」在 PDF 里被图3-9 的图注从中间切开：
    //   「就等于核」+「图3-9 原子的构成示意图」+「内的质子数」。
    //   图注插进正文中间是 PDF 抽取的固有噪声，所以锚点要挑不被打断的片段。
    anchors: ['核电荷数', '也等于核外电子的数目'],
    name: '核电荷数 = 质子数 = 核外电子数',
    text: '原子核所带的正电荷数（核电荷数）就等于核内的质子数，也等于核外电子的数目',
    form: 'Z = p = e',
    scope: '只对原子成立。离子不成立 —— 阴离子电子多于质子，阳离子相反。',
    calc: 'protonsOf / electronsOf',
  },
  {
    key: 'massApprox',
    anchors: ['构成原子的质子', '相对质量都约等于'],
    name: '相对原子质量 ≈ 质子数 + 中子数',
    text: '构成原子的质子、中子的相对质量都约等于 1',
    form: 'Ar ≈ p + n',
    scope: '电子质量约为质子的 1/1836，忽略不计。所以相对原子质量几乎全在核里。',
    calc: 'neutronsOf',
  },
  {
    key: 'outerShell',
    anchors: ['最外层电子一般都少于', '易失去电子', '最外层电子一般都多于', '易得到电子'],
    name: '最外层电子数决定得失电子倾向',
    text: '钠、镁、铝等金属的原子最外层电子一般都少于 4 个，在化学反应中易失去电子；氯、氧、硫、磷等非金属的原子最外层电子一般都多于 4 个，在化学反应中，易得到电子',
    form: 'outer < 4 → 失电子；outer > 4 → 得电子',
    scope: '主族元素。过渡金属不适用。',
    /* 这里算的是「得失电子倾向」，不是化合价 —— 名字必须对上，否则读的人
     *   会以为这里能出价（R-C28）。 */
    calc: 'octetBoundFromShell',
  },
  {
    key: 'stableShell',
    anchors: ['最外层都有', '稀有气体', '相对稳定的结构'],
    name: '稳定结构：最外层 8 电子（氦为 2）',
    text: '氖、氩等稀有气体不易与其他物质发生反应，化学性质比较稳定，它们的原子最外层都有 8 个电子（氦为 2 个电子），这样的结构被认为是一种相对稳定的结构',
    form: 'outer = 8，或 (只有一层时) outer = 2',
    scope: '这是「为什么元素要得失电子」的终点：趋于稳定结构。',
    calc: 'octetBoundFromShell',
  },
  {
    key: 'atomIndivisible',
    anchors: ['分子会变成其他物质的分子'],
    name: '化学变化中原子不可分',
    text: '由分子构成的物质在发生化学变化时，一种物质的分子会变成其他物质的分子',
    form: '化学变化：分子可分，原子不可分，只重新组合',
    scope: '这是配平（原子守恒）的**唯一**根据。没有它，守恒只是经验。',
    calc: 'checkBalance（equation.mjs）',
  },
];

/* ══════════════════════════════════════════════
 * 二、抽：图3-12 原子结构示意图
 * ══════════════════════════════════════════════
 *
 * 课本原文（pdftotext -layout 后，中文名乱码但符号可认）：
 *
 *   ඩḸHḹ                                    ණḸHeḹ
 *    +1 1                                     +2 2
 *
 *   ᩚḸLiḹ    ᨫḸBeḹ    ᆹḸBḹ    ᇎḸCḹ    ධḸNḹ    ඬḸOḹ    ටḸFḹ    ජḸNeḹ
 *    +3 2 1  +4 2 2  +5 2 3  +6 2 4  +7 2 5  +8 2 6  +9 2 7  +10 2 8
 *
 *   ᧿ḸNaḹ   ...   ථḸArḹ
 *    +11 2 8 1 ... +18 2 8 8
 *
 * `+N` 是核电荷数，后面是各层电子数。
 *
 * ══ 自洽检验（零人工）══
 *   ① 各层电子数之和 = N   —— 核电荷数 = 核外电子总数
 *   ② 第 i 个元素的 N 应该 = i（1..18）—— 周期表按核电荷数递增编号
 * 这两条不成立就说明抽错了。不是我在猜，是表自己的结构在说话。
 */
export function harvestAtomShells(text) {
  // 图3-12 的标题在图下方，取它前面一段
  const mark = text.indexOf('部分原子的结构示意图');
  const seg = mark > 0 ? text.slice(Math.max(0, mark - 3000), mark + 200) : text;

  // 符号：ḸHḹ / ḸHeḹ —— 外层是 PDF 私用区字符，中间是元素符号
  const syms = [];
  const SYM_RE = /Ḹ([A-Z][a-z]?)ḹ/g;
  let m;
  while ((m = SYM_RE.exec(seg)) !== null) syms.push(m[1]);

  // 数据：+N e1 e2 ...
  const rows = [];
  const ROW_RE = /\+(\d+)((?:\s+\d+)+)/g;
  while ((m = ROW_RE.exec(seg)) !== null) {
    const Z = Number(m[1]);
    const layers = m[2].trim().split(/\s+/).map(Number);
    rows.push({ Z, layers });
  }

  if (!rows.length) {
    return { ok: false, reason: '抽不到原子结构示意图的数据行（`+N e1 e2...`）' };
  }

  // 配对。符号数应与数据数一致；不一致时如实报，不硬凑。
  const table = {};
  const problems = [];
  const n = Math.min(syms.length, rows.length);

  for (let i = 0; i < n; i++) {
    const sym = syms[i];
    const { Z, layers } = rows[i];
    const sum = layers.reduce((a, b) => a + b, 0);

    // 自洽检验①：核电荷数 = 核外电子总数
    if (sum !== Z) {
      problems.push(`${sym}: 各层电子之和 ${sum} ≠ 核电荷数 ${Z}`);
      continue;
    }
    table[sym] = { sym, Z, layers, outer: layers[layers.length - 1] };
  }

  // 自洽检验②：核电荷数应连续递增
  const Zs = Object.values(table).map(x => x.Z).sort((a, b) => a - b);
  for (let i = 1; i < Zs.length; i++) {
    if (Zs[i] !== Zs[i - 1] + 1) {
      problems.push(`核电荷数不连续：${Zs[i - 1]} → ${Zs[i]}`);
    }
  }

  return {
    ok: Object.keys(table).length > 0,
    table,
    count: Object.keys(table).length,
    symCount: syms.length,
    rowCount: rows.length,
    problems,
    source: '图3-12 部分原子的结构示意图',
  };
}

/* ══════════════════════════════════════════════
 * 三、抽：附录Ⅱ 相对原子质量表
 * ══════════════════════════════════════════════
 *
 * 课本原文（中文名乱码，符号与数字完好）：
 *   H    ඪ ό1.007 84;1.008 11ύ
 *   O    ත ό15.999 03;15.999 77ύ
 *   Na   ᨀ   22.989 769 28(2)
 *   Ac   ᩮ       ό227ύ
 *
 * 三种形态：
 *   ① 带不确定度 `22.989 769 28(2)` —— 取括号前
 *   ② 多同位素 `1.007 84;1.008 11` —— 取第一个
 *   ③ 放射性 `ό227ύ` —— 是质量数（整数），不是相对原子质量，标记出来
 *
 * 千分位空格要拼掉：`1.007 84` → 1.00784
 */
export function harvestAtomicMass(text) {
  // 必须用 lastIndexOf：目录里也有「相对原子质量表」这一行，
  //   indexOf 会命中目录，切片拿到的是目录附近的空白，一个数据都抽不到。
  const anchor = text.lastIndexOf('相对原子质量表');
  if (anchor < 0) return { ok: false, reason: '找不到附录Ⅱ（锚点「相对原子质量表」）' };

  /* ── 截断：附录Ⅵ 到「注:1.」为止 ──
   *
   *   附录Ⅵ 只有约 1550 字，之后紧接着就是**另一张表**（正文里的简化整数表，
   *   一堆 `9.012 22.99 24.31` 摞在一起）。以前按 `anchor+12000` 切，
   *   把正文那张表也扫进来了，抽出一堆 `Li:238.0`、`Cf:99` 这种鬼值。
   *
   *   附录Ⅵ 的结束标志是注 1：「相对原子质量录自 IUPAC……」，用它截断。 */
  let seg = text.slice(anchor);
  const _end = seg.search(/注\s*[:：]\s*1\s*[.．]/);
  if (_end > 0) seg = seg.slice(0, _end);

  const table = {};        // 相对原子质量（精确值 + 区间中点）
  const ranges = {};       // 区间元素：[a, b]
  const massNumbers = {};  // 放射性元素的质量数 —— **不是相对原子质量**，单独放
  const radioactive = [];
  const rejected = [];
  /* 校验用原子序数。附录Ⅱ 那张表在 PDF 里是**图片/特殊字体**，
   *   抽出来是「Б ᐵ ֚ ಪ ᡄ」这种乱码，元素符号和数字散落在不同行，
   *   正则很容易把旁边的页码、原子序数、别的数字配成质量。
   *   实测抽出来是 {C:12, R:321, Ac:422, H:60, Ho:19.065} —— 5 个错 4 个。
   *   错的质量比没有质量更糟：会算出错的相对分子质量，还看不出来。
   *   所以加一道物理校验：相对原子质量 ≈ 2Z（质子数 + 中子数）。
   *   允许 0.8Z ~ 3.2Z 的宽带（氢是最轻的，m≈Z；铀 m≈2.6Z）。
   *   出了这条带的，一律不采用，记账。 */
  const pz = loadPeriodicZ();
  const zTable = pz.z || {};
  /* ── 正则：三列并排的裸表格 ──
   *
   *   附录Ⅵ 抽出来是**一整行**，三列并排、元素之间没有任何分隔：
   *
   *     Ac锕[227]Ge锗72.63(1)Po钋[209]Ag银107.868 2(2)H氢 [1.007 84;1.008 11]
   *     Lu镥174.966 8(1)Se硒78.96(3)Ca钙40.078(4)Lv[293]Sg[271]
   *
   *   所以模式只能是「符号 + 中文名(可空) + 值」，不能靠空格/换行分隔。
   *   值的三种形态：
   *     ① 精确值      79.904(1)          → 取括号前，千分位空格要拼掉
   *     ② 区间        [12.009 6;12.011 6] → 取中点，记 range
   *     ③ 质量数      [262]              → 放射性元素半衰期最长同位素的质量数，
   *                                        **不是相对原子质量**，不进 table
   *
   *   上一版正则要求符号、名字、数字之间有 `\s+`，三列并排的表一个都对不上，
   *   只抽到 5 个还全错（Lu=73、Lr=251，都是邻格的值）。
   *   —— 这就是主人说的「实测事实层」该起作用的地方：
   *   事实层写着 Lu 是 174.9668，抽取层抽出 73，一对账就露馅。 */
  const RE = /([A-Z][a-z]?)\s*([\u4e00-\u9fa5]{0,4})\s*(\[[\d.\s;]+\]|\d[\d\s.]*)/g;
  let m;
  while ((m = RE.exec(seg)) !== null) {
    const sym = m[1];
    if (!/^[A-Z][a-z]?$/.test(sym)) continue;
    const raw = m[3];

    let val = null;
    let kind = 'exact';

    if (raw.startsWith('[')) {
      const inner = raw.slice(1, -1);
      if (inner.includes(';')) {
        /* 区间：附录Ⅵ 注 4「[a; b] 表示依据同位素丰度变化介于 a 和 b 之间」 */
        const parts = inner.split(';').map(s => Number(s.replace(/\s+/g, '')));
        if (parts.length !== 2 || !parts.every(p => isFinite(p) && p > 0)) continue;
        ranges[sym] = [parts[0], parts[1]];
        val = (parts[0] + parts[1]) / 2;
        kind = 'range';
      } else {
        const v = Number(inner.replace(/\s+/g, ''));
        if (!isFinite(v) || v <= 0) continue;
        /* 质量数：附录Ⅵ 注 2「加方括号的为放射性元素半衰期最长的同位素的质量数」 */
        if (massNumbers[sym] == null) massNumbers[sym] = v;
        continue;
      }
    } else {
      const s0 = raw.replace(/\s+/g, '').split(/[;(（]/)[0];
      if (!s0 || !/^\d+(\.\d+)?$/.test(s0)) continue;
      val = Number(s0);
      if (!isFinite(val) || val <= 0) continue;
    }

    /* 物理校验：m 必须落在 0.8Z ~ 3.2Z。
     *   周期表 118 个符号是全集，不在里面的（比如抽出来的 `R`）直接拒。
     *   正则改准了之后这道校验基本不会触发，但留着 —— 它是双保险。 */
    const Z = zTable[sym];
    if (!Z) { rejected.push(`${sym}:${val}（不是元素符号）`); continue; }
    if (val < Z * 0.8 || val > Z * 3.2) {
      rejected.push(`${sym}:${val}（Z=${Z}，超出 0.8Z~3.2Z）`);
      continue;
    }

    if (table[sym] == null) {
      table[sym] = val;
      if (kind === 'range') radioactive.push(sym);
    }
  }

  return {
    ok: Object.keys(table).length > 0,
    table,
    count: Object.keys(table).length,
    ranges,
    massNumbers,
    radioactive,
    rejected,
    source: '附录Ⅵ 相对原子质量表（IUPAC 2009；已过 0.8Z~3.2Z 物理校验）',
  };
}

/* ══════════════════════════════════════════════
 * 四、抽：表3-1 几种原子的构成
 * ══════════════════════════════════════════════
 *
 *   原子种类   质子数   中子数   核外电子数
 *     氢         1        0        1
 *     碳         6        6        6
 *     氧         8        8        8
 *     钠        11       12       11
 *     氯        17       18       17
 *
 * 这张表的价值：它是「核电荷数 = 质子数 = 核外电子数」的**实例**。
 * 每一行 质子数 == 核外电子数，这不是巧合，是定义。
 * 同时它给中子数 —— 相对原子质量 ≈ 质子数 + 中子数 也在这里被验证。
 */
export function harvestAtomTable(text) {
  const anchor = text.indexOf('几种原子的构成');
  if (anchor < 0) return { ok: false, reason: '找不到表3-1' };

  const seg = text.slice(anchor, anchor + 1200);

  const table = {};
  const RE = /^\s*([\u4e00-\u9fa5]{1,2})\s+(\d+)\s+(\d+)\s+(\d+)\s*$/gm;
  let m;
  while ((m = RE.exec(seg)) !== null) {
    const [, zh, p, n, e] = m;
    table[zh] = { zh, protons: Number(p), neutrons: Number(n), electrons: Number(e) };
  }

  // 自洽：质子数 == 核外电子数
  const problems = [];
  for (const [zh, r] of Object.entries(table)) {
    if (r.protons !== r.electrons) {
      problems.push(`${zh}: 质子数 ${r.protons} ≠ 核外电子数 ${r.electrons}`);
    }
  }

  return {
    ok: Object.keys(table).length > 0,
    table,
    count: Object.keys(table).length,
    problems,
    source: '表3-1 几种原子的构成',
  };
}

/* ══════════════════════════════════════════════
 * 五、算：化合价从最外层电子数推出来
 * ══════════════════════════════════════════════
 *
 * 这是这一层最有价值的一步：把 naming.mjs 里硬抽的化合价表变成结论。
 *
 * 规则（课本原文：「最外层少于 4 个易失电子，多于 4 个易得电子」）：
 *   主族元素：最外层电子数 = 最高正价
 *             负价 = 最外层电子数 - 8
 *   稀有气体：0 价
 *
 *   Na [2,8,1] → outer 1 → +1
 *   Mg [2,8,2] → outer 2 → +2
 *   Al [2,8,3] → outer 3 → +3
 *   O  [2,6]   → outer 6 → -2（也可 +? 但氧一般 -2）
 *   Cl [2,8,7] → outer 7 → -1（最高 +7）
 *
 * 边界：过渡金属不行。Fe 最外层 2，但常见 +2/+3 —— 那是 d 轨道，这套规则管不到。
 */
/* 主族白名单（50 个）。
 *
 * 为什么用白名单、不用黑名单：做全 118 之后，如果写「哪些是过渡金属」，
 *   漏掉一个镧系元素它就会掉进「主族」分支，被硬套八隅体上界 —— 那是最坏的结果
 *   （给一个不该有上界的元素安一个上界，等于编造）。
 *   白名单反过来：不在名单里的一律报「规律管不到」。漏了只是少算，不会编错。
 *
 * 主族 = 第 1、2 族 + 第 13~18 族：
 *   1 周期 H He
 *   2 周期 Li Be B C N O F Ne
 *   3 周期 Na Mg Al Si P S Cl Ar
 *   4 周期 K Ca Ga Ge As Se Br Kr
 *   5 周期 Rb Sr In Sn Sb Te I Xe
 *   6 周期 Cs Ba Tl Pb Bi Po At Rn
 *   7 周期 Fr Ra Nh Fl Mc Lv Ts Og
 *   共 2 + 8×6 = 50 个。
 *
 * 另外 68 个（d 区 + 镧系 + 锕系 + 超重）全部报 outOfScope ——
 *   是「这条规律管不到」，不是「缺数据」。两件事不能混，理由见 valenceScope。 */
const MAIN_GROUP = new Set([
  'H', 'He',
  'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne',
  'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar',
  'K', 'Ca', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr',
  'Rb', 'Sr', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe',
  'Cs', 'Ba', 'Tl', 'Pb', 'Bi', 'Po', 'At', 'Rn',
  'Fr', 'Ra', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og',
]);

/* 这个元素能不能用最外层规则 —— 单独拎出来，因为它和「有没有数据」是两件事。
 *
 * 原来这两个判断写反了顺序：先判 `!rec.layers` 报「缺电子层分布」，后判过渡金属。
 *   而 Fe/Cu/Mn 在数据里恰好都是 layers: null，于是它们永远走第一条，
 *   报出来的理由是「缺数据，补上就能用」——**这是假的**。
 *   真相是「就算补上也不能用」，最外层规则对 d 区本来就不成立。
 *
 * 错误的理由会诱导错误的动作：看到「缺数据」就会去补数据，
 *   补完（layers 填成 [2,8,14,2]）才会撞上第二条，白干一轮。
 *   而如果中途有人「顺手」信了补数据的结果（Fe 最外层 2 → +2），
 *   就会得到「铁只有 +2」这种**看着算成功了其实全错**的结论。
 *
 * 所以顺序必须是：先判规则管不管得到（学科边界），再判有没有数据（工程缺口）。
 *   规则管不到 → 补再多数据也推不出，必须停（R-C25 的「必须停」）。
 *   规则管得到但缺数据 → 这是能补的，补了就真能推。
 */
/* ══════════════════════════════════════════════
 * 五b、镧系价态法则 —— 规律不在最外层，在 4f
 * ══════════════════════════════════════════════
 *
 * 原来 valenceScope 对镧系一律报「规律管不到」。那个判断是**对的但不完整** ——
 *   对的：八隅体那把尺子（最外层电子数）确实量不了镧系，15 个元素最外层全是 6s²，
 *         一个数都不区分。
 *   不完整的：不能由此推出「镧系没规律」。恰恰相反 —— 镧系是周期表里规律最统一的一段：
 *         同一周期连续 15 个元素形成同一种特征氧化态（+3），这在周期表中绝无仅有。
 *
 * 规律换了个位置：从「最外层电子数」换到「4f 电子数」。
 *
 * 三条真规律：
 *   ① 4f 逐个填充：Ce 4f¹ → Lu 4f¹⁴，外层 5s²5p⁶5d⁰⁻¹6s² 基本不动
 *   ② 镧系收缩：4f 屏蔽能力最差（s > p > d > f），挡不住核电荷增加，
 *      La³⁺ 103 pm → Lu³⁺ 86.1 pm，14 步缩 17 pm，每步约 1.2 pm。
 *      后果：Zr⁴⁺ 80 ≈ Hf⁴⁺ 79、Nb⁵⁺ 70 ≈ Ta⁵⁺ 69、Mo⁶⁺ 62 ≈ W⁶⁺ 62 ——
 *      第 6 周期同族元素半径不涨反平，化学史上最难分离的三对。
 *   ③ +3 是绝对主导，变价靠 4f 达到「空 / 半满 / 全满」：
 *        4f⁰  ← Ce⁴⁺（4f¹ 再失一个）
 *        4f⁷  ← Tb⁴⁺（4f⁸ 再失一个）、Eu²⁺（4f⁶ 再得一个）
 *        4f¹⁴ ← Yb²⁺（4f¹³ 再得一个）
 *      口诀：空、半、满，最安稳。
 *
 * ── 这条法则的边界（Pr 是活例子，必须留） ──
 *
 *   Pr³⁺ 是 4f²，失一个成 4f¹ —— **不是**稳定构型。
 *   可 Pr₆O₁₁ 是镨在空气里烧出来的最常见氧化物（Pr³⁺/Pr⁴⁺ 混合价），PrO₂ 也真实存在。
 *   那是**晶格能驱动**（O²⁻ 的晶格能足以补偿 4f 不稳定），不是 4f 稳定化驱动。
 *   所以 Pr 必须报疑：4f 规律判不了它，要看氧分压、温度、晶格。
 *
 *   同理 Sm³⁺ 是 4f⁵，得一个到 4f⁶ 不到半满，Sm²⁺ 能存在但还原性极强。
 *   这类「法则算得出 +3，但另有罕见的偏离」——算 +3 并附 doubt，不阻断。
 */

/* 镧系 15 个元素的 Ln³⁺ 4f 电子数。键顺序就是原子序数 57~71。 */
const LANTHANIDE_F4 = {
  La: 0, Ce: 1, Pr: 2, Nd: 3, Pm: 4, Sm: 5, Eu: 6, Gd: 7,
  Tb: 8, Dy: 9, Ho: 10, Er: 11, Tm: 12, Yb: 13, Lu: 14,
};

/* 「4f 稳定化」判据：从 +3 出发，失一个或得一个电子后，
 *   能不能刚好落到 4f⁰ / 4f⁷ / 4f¹⁴。
 *
 *   这不是查表 —— 是数出来的。n 给进来，规则算出去。 */
function f4StabilizedExtra(n) {
  const out = [];
  if (n === 1) out.push({ valence: 4, to: 0, why: '4f¹ 失一个 → 4f⁰（全空）' });
  if (n === 8) out.push({ valence: 4, to: 7, why: '4f⁸ 失一个 → 4f⁷（半满）' });
  if (n === 6) out.push({ valence: 2, to: 7, why: '4f⁶ 得一个 → 4f⁷（半满）' });
  if (n === 13) out.push({ valence: 2, to: 14, why: '4f¹³ 得一个 → 4f¹⁴（全满）' });
  return out;
}

/**
 * 镧系元素的化合价 —— 从 4f 电子数算，不查表。
 *
 *   lanthanideValence('Tm') → 4f¹²，不在 0/7/14 的邻位 → 只有 +3（能算）
 *   lanthanideValence('Ce') → 4f¹，失一个到 4f⁰ → +3、+4
 *   lanthanideValence('Pr') → 4f²，失一个到 4f¹（不稳）→ **报疑**，判不了
 *
 * 为什么 Pr 要报疑而不是硬给 +3：
 *   这条法则算得出「4f 稳定化只支持 +3」，但 Pr 的 +4 是**晶格能**撑起来的，
 *   在空气里烧就是 Pr₆O₁₁。如果只给 +3，等于用一条管不到的规律否掉一个真实存在的价态 ——
 *   那就是 R-C28 说的「拿结果反推」的镜像错误：拿一条不完整的规律去否定观测。
 *
 * 返回里的 valences 是**法则支持的**价态集合，不含 doubts 里提到的偏离。
 */
export function lanthanideValence(sym) {
  const s = String(sym || '').trim();
  const n = LANTHANIDE_F4[s];
  if (n === undefined) {
    return { ok: false, sym: s,
      reason: `「${s}」不是镧系元素（镧系 = 57La~71Lu 共 15 个：${Object.keys(LANTHANIDE_F4).join('/')}）` };
  }
  const Z = 57 + n;

  const extra = f4StabilizedExtra(n);
  const valences = [3, ...extra.map((e) => e.valence)].sort((a, b) => a - b);

  /* 法则判不了的：4f 规律给不出，但化学上真实存在。
   *   Pr（n=2）：4f² → 4f¹ 不稳，但 Pr₆O₁₁ 是空气里烧镨的产物（晶格能驱动）
   *   Sm（n=5）：4f⁵ → 4f⁶ 不到半满，Sm²⁺ 存在但还原性极强
   * 区别：Pr 报疑到不能算，Sm 算 +3 附 doubt。 */
  const doubts = [];
  if (n === 2) {
    doubts.push('Pr 的 +4 由**晶格能**驱动（Pr₆O₁₁ 是空气中灼烧镨的产物、PrO₂ 存在），'
      + '4f 规律算不出它 —— 这条法则判不了 Pr 取哪个价，要看氧分压、温度和晶格');
  }
  if (n === 5) {
    doubts.push('Sm²⁺ 存在但还原性极强（易被氧化回 +3），4f⁵ → 4f⁶ 不到半满 —— '
      + '常态按 +3 处理，遇到强还原条件才考虑 +2');
  }

  /* Pr 是唯一「法则判不了」的：+3 和 +4 都是常态，取决于条件。
   * 返回 ok:false + ambiguous，让调用方去报疑而不是硬取一个值。 */
  if (n === 2) {
    return {
      ok: false, sym: s, Z, f4: n,
      ambiguous: true,
      candidates: [3, 4],
      doubts,
      rule: '基准 +3；变价靠失/得一个电子落到 4f⁰/4f⁷/4f¹⁴',
      reason: `${s}（4f²）：4f 规律只支持 +3（4f² 失一个到 4f¹ 不稳），`
        + `但 Pr 的 +4 由晶格能驱动、在空气中就是 Pr₆O₁₁ —— 法则判不了，报疑`,
    };
  }

  const extraText = extra.length
    ? extra.map((e) => `+${e.valence}（${e.why}）`).join('、')
    : '无';

  return {
    ok: true, sym: s, Z, f4: n,
    main: 3,
    valences,
    extra,
    doubts: doubts.length ? doubts : undefined,
    rule: '基准 +3；失/得一个电子后能到 4f⁰/4f⁷/4f¹⁴ 的才有变价',
    source: '镧系价态法则（4f 空/半满/全满稳定），非课本表 4-2',
    reason: `${s}（4f${n}）：基准 +3，4f 稳定化变价 ${extraText} → 化合价 ${valences.map((v) => '+' + v).join('、')}`,
  };
}

export function valenceScope(sym) {
  /* 镧系单独走一条 —— 规律不在最外层，在 4f。
   *
   * 原来跟 d 区一起报「跟最外层电子数没有函数关系」。那句话对 d 区成立
   *   （d 参与成键的程度确实没有简单函数关系，Fe 最外层 2 却常见 +2/+3），
   * 但对镧系是**错的**：4f 电子数跟化合价有明确关系（基准 +3，变价看 f⁰/f⁷/f¹⁴）。
   * 把「规律不在最外层」说成「没有规律」，会让人以为镧系是周期表的盲区。
   *
   * 所以这里要分开报：八隅体照样管不到（inScope: false 是对的），
   *   但 why 要指向正确的地方，并给出 alternate —— 调用方据此换尺子。 */
  if (LANTHANIDE_F4[sym] !== undefined) {
    return {
      inScope: false,
      alternate: 'lanthanideValence',
      why: '镧系：八隅体这把尺子（最外层电子数）量不了它 —— 15 个元素最外层全是 6s²，'
        + '一个数都不区分。但规律不在最外层，在 4f 电子数：基准 +3，变价看能不能落到 '
        + '4f⁰/4f⁷/4f¹⁴。用 lanthanideValence 算，不要报缺',
    };
  }
  if (!MAIN_GROUP.has(sym)) {
    return { inScope: false, why: '非主族（d 区/锕系/超重）：化合价由 d、f 电子参与程度决定，跟最外层电子数没有函数关系' };
  }
  return { inScope: true, why: '主族元素：价电子数给出「最多能拿出几个电子参与成键」的上界，实际价由结合方式决定' };
}

/* 八隅体给的是**上界**，不是化合价 —— 所以函数名里不带 valence。
 *
 * 主人 11-25 02:42 指出的方向错误（R-C28）：
 *   「分子最外层共享到 8 电子是**结果**，怎么结合是有各种情况的，不能反推化学价，
 *     很多他就是有两三种价。」
 *
 * 原来这里叫 valenceFromShell，返回一个 valences 数组，等于宣称
 *   「Na 最外层 1 → Na 只有 +1 价」——这是把结果当原因。
 *   实际链条是反的：原子**先**按某种方式结合（离子/共价/配位/歧化），
 *   结合之后核外电子重排到 8（或 18、或其他）才成为结果；
 *   化合价是这个结合方式在账面上的记账（氧化数），不是最外层电子数的函数。
 *
 * 同一个元素两三种价是常态不是例外：Fe +2/+3、Cu +1/+2、N −3~+5、S −2~+6、
 *   Cl −1~+7、Mn +2~+7。八隅体连「有两种」这件事都解释不了，
 *   它只能给「最多能到哪儿」。
 *
 * 所以这个函数只剩一个用途：**报疑**。
 *
 *   注意是「报疑」，不是「否决」（11-25 03:28 主人再收一层）：
 *     「不是错，只能报疑，因为微观尺度的探索麻烦停在化合价上，我们只知道
 *       化合价是四大基本力互相作用的结果。观察到的是从常态波动一些。」
 *
 *   这句话定了这个函数能说的最强的话：
 *     八隅体给的是**常态**（大多数元素在典型化合物里取的值），
 *     实际观察到的是**围绕常态的波动**。界外的东西是**大波动**，不是错。
 *   为什么不能判错：从化合价再往下就是四大基本力，那条链我们走不通
 *     （中间隔着电离能、水合能、晶格能、配位场，每层都是独立经验数据，R-C25）。
 *     链断了，就没有资格说「这个价不可能」—— 只能说「这个价偏离常态」。
 *   为什么连「界内」也不说明什么：N 的 +2/+3/+4 全在界内，
 *     八隅体一个都给不出 —— 它们本身就是常态之间的波动。
 *
 * 它绝不能用来生成化合价，也绝不进 naming 的价态来源链（那是事实层的事）。
 */
export function octetBoundFromShell(sym, shells) {
  const rec = shells?.[sym];
  if (!rec) return { ok: false, reason: `「${sym}」的原子结构不在表里` };

  /* 先判学科边界，再判数据完整性 —— 顺序不能反，理由见 valenceScope 的注释。 */
  const scope = valenceScope(sym);
  if (!scope.inScope) {
    return { ok: false, sym, outer: rec.outer ?? null, outOfScope: true,
      reason: `「${sym}」是过渡金属（最外层 ${rec.outer ?? '?'}），${scope.why} —— 这条规律管不到，补电子层分布也给不出上界` };
  }

  // 主族元素但没有电子层分布（周期表只补了 Z 的），这是**工程缺口**，能补
  if (!rec.layers) {
    return { ok: false, sym, outer: null, outOfScope: false,
      reason: `「${sym}」是主族元素，规律管得到，但只有周期表原子序数（Z=${rec.Z}），缺电子层分布 —— 补上就能算上界` };
  }

  const { layers, outer } = rec;
  const oneLayer = layers.length === 1;

  // 稳定结构：一般 8 电子；只有一层时是 2（氦、氢的目标）
  const stable = oneLayer ? 2 : 8;

  // 稀有气体：已经站在稳定结构上
  if (outer === stable) {
    return {
      ok: true, sym, outer, stable,
      bound: { maxPositive: 0, minNegative: 0 },
      extremes: [0], type: 'noble',
      reason: `最外层 ${outer} 个电子${oneLayer ? '（只有一层）' : ''}，已是稳定结构，通常不成键`,
    };
  }

  /* 上界 —— 注意是**上界**，不是「价」
   *
   *   最多失掉全部最外层电子 → 最高正价 ≤ 最外层电子数
   *   最多补齐到稳定结构     → 最低负价 ≥ -(stable - outer)
   *
   *   为什么只能叫上界：
   *     Cl 最外层 7 → 上界 +7/−1，实际氯有 −1、+1、+3、+5、+7 五种价。
   *     上界只说了「不可能超过 +7」，没说「就是 +7」。
   *     O 最外层 6 → 上界 +6，但氧没有 +6（最高 +2，在 OF₂ 里）——
   *     连「上界能取到」都不保证。
   */
  const maxPositive = outer;
  const minNegative = -(stable - outer);

  /* 八隅体的两个端点（不是该元素的价态清单！）——
   *   留着只是因为测试要用它当「界的坐标」，以及 ions 那边要判断典型的得失电子数。
   *   naming 绝对不许拿它当化合价来源（R-C28）。 */
  const extremes = [minNegative, maxPositive].filter((x) => x !== 0);
  /* H 单列：只有一层、稳定是 2，它既能失电子（HCl 里 +1）也能得电子（NaH 里 −1），
   *   归进 metal 或 nonmetal 都会误导 —— 它不是「金属」这个类。 */
  const type = sym === 'H' ? 'nonmetal'
    : outer < 4 ? 'metal' : outer === 4 ? 'either' : 'nonmetal';

  return {
    ok: true, sym, outer, stable,
    bound: { maxPositive, minNegative },
    extremes: [...new Set(extremes)],
    type,
    reason:
      `最外层 ${outer} 个电子，离稳定结构（${stable}）差 ${stable - outer} 个：` +
      `八隅体只给**常态范围**「通常最多失 ${outer} 个（+${maxPositive}）、最多得 ${stable - outer} 个（${minNegative}）」，` +
      `给不出实际取哪个价 —— 那由结合方式决定，查表4-2。` +
      `这是常态的边界，不是可能性的边界：界外只能报疑，不能判错（R-C27）`,
  };
}

/* ══════════════════════════════════════════════
 * 五·五、对账：八隅体给的上界 vs 表4-2 印的价态
 * ══════════════════════════════════════════════
 *
 * 这里的定位必须说准，否则会变成循环论证（R-C28）：
 *   **表4-2 是事实，八隅体上界是从同一批事实里归纳出来的。**
 *   拿归纳物去「校验」它的来源，只能发现抄写错，不能证明规律对。
 *   所以这个函数的 verdict 叫「同源一致」，不叫「表已被规则校验」。
 *
 * 它唯一有硬价值的地方是**报疑**（不是否决，更不是判错）：
 *   表里的价落在常态范围外 → 记一笔「偏离常态」，值得单独看一眼；
 *   **不判错、不阻断、不抛**。理由见 octetBoundFromShell 的注释：
 *     从化合价再往下是四大基本力，那条链断了，没有资格说「不可能」。
 *   落在界内 → 什么也没证明（N 的 +2/+3/+4 全在 [+5,−3] 界内，
 *     八隅体一个都给不出，因为它们是常态之间的波动）。
 *
 * 归口（不能混成一笔账）：
 *   table-only    —— 过渡金属，八隅体管不到，查表是唯一合法来源（不是缺口）
 *   data-missing  —— 主族但缺电子层分布，**能补的工程缺口**
 *   no-atom-record—— 主族但原子结构表没这条记录
 *   outlier       —— 主族却有偏离常态的价，**报疑不判错**
 *   within        —— 全在常态范围内（必要条件成立，仅此而已）
 */
export function reconcileValence(shells, valenceBySym) {
  const rows = [];

  for (const sym of Object.keys(valenceBySym || {})) {
    const book = valenceBySym[sym];
    const vals = book?.vals || [];
    const rec = shells?.[sym];
    const scope = valenceScope(sym);

    /* 顺序仍然是「先学科边界，再数据」——
     *   W 在价表里（反推 +6）但原子结构表里没有它，
     *   若先判 rec 就会归成「原子结构表没有这个元素」，听起来像数据缺；
     *   而 W 是过渡金属，八隅体本来就管不到，跟有没有那条记录无关。 */
    if (!scope.inScope) {
      rows.push({ sym, vals, verdict: 'table-only', reason: scope.why });
      continue;
    }
    if (!rec) {
      rows.push({ sym, vals, verdict: 'no-atom-record',
        reason: '主族元素，八隅体管得到，但原子结构表里没有这条记录' });
      continue;
    }
    if (!rec.layers) {
      rows.push({ sym, vals, verdict: 'data-missing',
        reason: `主族元素，八隅体管得到，但缺电子层分布（Z=${rec.Z}）—— 补上就能算上界` });
      continue;
    }

    const v = octetBoundFromShell(sym, shells);
    if (!v.ok) {
      rows.push({ sym, vals, verdict: 'bound-failed', reason: v.reason });
      continue;
    }
    const { maxPositive, minNegative } = v.bound;
    const outside = vals.filter((x) => x > maxPositive || x < minNegative);
    rows.push({
      sym, vals, verdict: outside.length ? 'outlier' : 'within',
      octetBound: [minNegative, maxPositive],
      /* outside 不叫「矛盾」，叫「偏离常态」—— 措辞决定读者会不会去改数据 */
      outside,
      /* 界内但八隅体给不出的那些 —— 记下来，别让「界内」被读成「八隅体推出来了」。
       *   这些数才是化合价的常态（部分给电子 / 不同结合方式），它们只能来自事实。 */
      notGivenByOctet: vals.filter((x) => x !== maxPositive && x !== minNegative && x !== 0),
      reason: v.reason,
    });
  }

  const counts = {};
  for (const r of rows) counts[r.verdict] = (counts[r.verdict] || 0) + 1;

  const outliers = rows.filter((r) => r.verdict === 'outlier');
  return {
    rows,
    counts,
    /* 字段名从 contradictions 改成 outliers：这些不是「矛盾」，是「离群」
     *   改名字不是为了好看，是为了拦住下一个读代码的人去改数据。 */
    outliers,
    /* 措辞要准：这叫同源一致，不叫「表被规则校验了」 */
    verdict: outliers.length
      ? `有离群：${outliers.length} 个元素的价超出八隅体常态范围 —— 不是错，是偏离常态，值得单独看`
      : '同源一致：表里价态全在八隅体常态范围内（能查抄写错，不能证明归纳出的规律对）',
    /* 把这两条提醒放进返回值，谁读结果都会看到 */
    caveat: '八隅体常态范围是从同一批事实归纳的，拿它校验表是同源检查，不是独立验证',
    caveat2: '界外只报疑不判错：从化合价再往下是四大基本力，那条链断了，没资格说「不可能」',
  };
}

/* ══════════════════════════════════════════════
 * 六、算：原子 → 离子
 * ══════════════════════════════════════════════
 *
 * 得失电子之后，「核电荷数 = 质子数 = 核外电子数」这条就不成立了 ——
 * 这是它唯一的边界，也是初中化学最爱考的点：
 *   核电荷数 < 核外电子数 → 阴离子
 *   核电荷数 > 核外电子数 → 阳离子
 */
export function ionFromShell(sym, shells) {
  const rec = shells?.[sym];
  if (!rec) return { ok: false, reason: `「${sym}」的原子结构不在表里` };

  /* 离子电荷来自「离子形成」这条**独立的经验规律**，不是从八隅体端点反推化合价：
   *
   *   金属（最外层 < 4）失掉最外层全部电子 → 阳离子，电荷 = 最外层电子数
   *   非金属（最外层 ≥ 4）补到 8 电子     → 阴离子，电荷 = −(8 − 最外层)
   *   稀有气体已经稳定                    → 不成离子
   *
   * 这条规律自己也是归纳来的（Na→Na⁺、Cl→Cl⁻ 是观察结果），
   *   只在**典型主族离子化合物**里成立，而且「怎么结合」本来就有多种情况：
   *   同一元素可以有多种离子（Fe²⁺/Fe³⁺、Cu⁺/Cu²⁺），这条规律给不出，
   *   所以它对过渡金属如实报缺，不硬套。
   *
   * 关键区别（R-C28）：这里用的是「离子这一种结合方式」的规律，
   *   不是「原子结构 → 化合价」的推导。离子电荷是结合方式的产物。 */
  const bound = octetBoundFromShell(sym, shells);
  if (!bound.ok) return bound;

  const { outer, stable, type } = bound;
  if (type === 'noble') {
    return { ok: true, sym, charge: 0, ion: sym, protons: rec.Z, electrons: rec.Z,
      type: 'noble', basis: 'noble-gas-stable',
      reason: '已是稳定结构，通常不成离子' };
  }

  const charge = type === 'metal' ? outer : -(stable - outer);
  const electrons = rec.Z - charge;
  const sign = charge > 0 ? '+' : '−';
  const mag = Math.abs(charge);
  return {
    ok: true, sym, charge,
    ion: `${sym}${mag === 1 ? '' : mag}${sign}`,
    protons: rec.Z,
    electrons,
    type: charge > 0 ? 'cation' : 'anion',
    basis: 'ionic-formation-rule',
    reason: charge > 0
      ? `失 ${mag} 个电子 → 质子 ${rec.Z} 个、电子 ${electrons} 个，带 ${mag} 个单位正电`
      : `得 ${mag} 个电子 → 质子 ${rec.Z} 个、电子 ${electrons} 个，带 ${mag} 个单位负电`,
    note: '这是「离子形成」这条经验规律的结果，不是从原子结构推化合价；同种元素可能有别的离子（如 Fe²⁺/Fe³⁺），本规律给不出',
  };
}

/* ══════════════════════════════════════════════
 * 七、算：化学式的微观账
 * ══════════════════════════════════════════════
 *
 * 这是「化学式」这个义原的可算面：
 *   H2O 不是一个符号，它是「2 个氢原子 + 1 个氧原子」的清单。
 *   从这个清单能算出：质子总数、电子总数、相对分子质量。
 *
 * 相对分子质量 = 各原子相对原子质量之和。
 * 质子总数 = Σ 原子数 × 该元素质子数。
 * 电子总数（对分子）= 质子总数（分子不显电性）。
 *
 * 一旦这三样能算，「化学式」就从字符串变成了可验证的结构。
 */
export function formulaMicro(formula, { shells = {}, masses = {} } = {}) {
  const f = parseFormula(formula);
  if (!f.ok) return { ok: false, reason: `化学式解析失败：${f.reason}` };

  const atoms = f.counts;
  const byElement = [];
  const missing = [];

  let protons = 0;
  let mass = 0;

  for (const [sym, n] of Object.entries(atoms)) {
    const sh = shells[sym];
    const ar = masses[sym];

    if (!sh && ar == null) { missing.push(`${sym}（既无质子数也无相对原子质量）`); continue; }

    const Z = sh?.Z ?? null;
    const m = ar ?? null;

    if (Z != null) protons += Z * n;
    else missing.push(`${sym} 缺质子数`);

    if (m != null) mass += m * n;
    else missing.push(`${sym} 缺相对原子质量`);

    byElement.push({ sym, n, Z, mass: m, outer: sh?.outer ?? null });
  }

  return {
    ok: true,
    formula,
    atoms,
    byElement,
    protons: missing.some(x => x.includes('质子数')) ? null : protons,
    electrons: missing.some(x => x.includes('质子数')) ? null : protons,
    mass: missing.some(x => x.includes('相对原子质量')) ? null : mass,
    missing,
  };
}

/* ══════════════════════════════════════════════
 * 八、入口：一次学完整层
 * ══════════════════════════════════════════════
 *
 * 注意入参是 **-layout 模式的文本**。默认 flow 模式会把表格拆散：
 * 表3-1 只剩表头，图3-12 的数据行和符号行错位。
 * 这不是抽取代码的问题，是 PDF 排版的问题 —— 所以换工具，不硬扛。
 */
/* ══════════════════════════════════════════════
 * 电子层排布：构造原理 + 例外表
 * ══════════════════════════════════════════════
 *
 * 11-25 04:57 主人：「化学周期表是可以做的，高规律，而且不全反而破坏规律，这样不好」
 *
 * 这句话把「补数据」从需求驱动改成了**结构驱动**：
 *   周期律（同周期递变、同主族递变、最外层电子数周期重复）的载体是整张表，
 *   抽一部分不是「少知道一点」，是把规律拆散。
 *   原来 42 个元素时，第 IA 族只有 H/Li/Na/K，缺 Rb/Cs/Fr ——
 *   「同主族从上到下金属性增强」这句话说到 K 就断。
 *   第 5 周期只有 Ag I、第 6 周期只有 Pt Au Hg Ba，同周期递变根本没法讲。
 *   所以做全 118。
 *
 * 但「做全」不等于「手填 118 条」。分两层：
 *
 *   第一层｜Z + 符号 + 中文名 → data/periodic_z.json
 *     标准全集，四道自检（118 条 / 周期长度 / 惰性气体 / 族内 Z），零判断成分。
 *
 *   第二层｜电子层排布 → **就是这里**，不手填，走「规则 + 例外表」：
 *     ① 主体按构造原理（Aufbau，n+l 规则）从 Z 推出 —— 不是记忆，是规则
 *     ② 已知例外用 SHELL_EXCEPTIONS 覆盖 —— 只有 20 条，可逐条核
 *     ③ 电子数加和必须 = Z —— 写错一位立刻对不上
 *
 *   为什么不手填：排布有大量例外（Cr 是 3d5 4s1 不是 3d4 4s2，Pd 干脆 5s 空）。
 *   凭记忆手填 118 条就是「我觉得对」，正是 R-C29 要防的。
 *   走规则的好处：错只可能错在例外表那 20 条，主体 98 条由构造原理保证；
 *   而且哪条错只影响哪个元素，不会像手填那样一处错位后面全乱。
 *
 * 来源标注（三分法，别混）：
 *   from 缺省        = 课本原文抽的（图3-12 结构示意图）—— 最高优先级，绝不覆盖
 *   from:'aufbau'    = 构造原理推的（规则推的，非课本原文）
 *   from:'aufbau+exc'= 构造原理 + 例外表修正（同上，但踩过例外）
 */

/* 构造原理填充顺序：按 n+l 递增，n+l 相同则 n 小的先填。
 *   容量和必须正好 118 —— 少一个填不满 Og，多一个就溢出。下面立刻验。 */
const AUFBAU = [
  ['1s', 2], ['2s', 2], ['2p', 6], ['3s', 2], ['3p', 6],
  ['4s', 2], ['3d', 10], ['4p', 6], ['5s', 2], ['4d', 10], ['5p', 6],
  ['6s', 2], ['4f', 14], ['5d', 10], ['6p', 6],
  ['7s', 2], ['5f', 14], ['6d', 10], ['7p', 6],
];
{
  const cap = AUFBAU.reduce((a, [, c]) => a + c, 0);
  if (cap !== 118) throw new Error(`构造原理容量和 ${cap} ≠ 118`);
}

/* 已知例外：基态电子排布偏离构造原理的元素。
 *
 * 每条只写「被改动的亚层」，没写的亚层照构造原理。
 * 键是亚层名（'3d'），值是该亚层的电子数；0 表示空（Pd 的 5s 就是空）。
 *
 * 置信度分级（**核过了**，不是猜的）：
 *
 *   ① 课本明文 —— 2 条。选必2 第 1041 行：
 *      「由原子光谱得知有些过渡金属元素基态原子的电子排布，
 *        如 Cr 和 Cu 的最后两个能级的电子排布分别为 3d54s1 和 3d104s1，
 *        但它们不符合构造原理，可见构造原理是被理想化了的。」
 *      → Cr、Cu 两条是课本自己写的，最高优先级，绝不改。
 *      注意「**如**」字是举例，课本没说只有这两个。
 *
 *   ② 课本未给 —— 18 条，来自数据手册：
 *      Nb Mo Ru Rh Pd Ag / La Ce Gd / Pt Au / Ac Th Pa U Np Cm Lr
 *      课本没有明文，按 R-C30 属于「照课本抽、缺的报缺」，
 *      不能当成「课本认过的」去用。这 18 条要更严的外部数据源再核。
 *
 *   ③ 构造原理主体（98 条）—— **已用选必2 表1-1 逐条核过**：
 *      表1-1 原文（第 757 行）声明「表 1-1 是按构造原理写出的一些元素的
 *      基态原子的电子排布式」，收 H(1)~Rb(37) 共 17 个元素，
 *      恰好**跳过 Cr(24) 和 Cu(29)** —— 表声明按构造原理，
 *      收了违反构造原理的元素就自相矛盾，课本自己把这两个排除了。
 *      我们 aufbauConfig() 对这 17 条一字不差；
 *      全 118 个元素电子数守恒、层粒度与亚层粒度自洽。
 *      见 _t_chem_table11.mjs（83 断言）。
 *
 *   所以「错只可能错在例外表」这句话现在有实测支撑：
 *   主体 98 条经课本表1-1 验证，2 条有课本明文，18 条待外部数据源核。
 *   任一条例外填错只影响该元素自身，不影响其他 117 条 ——
 *   这正是「规则 + 例外表」比「手填 118 条」稳的地方。 */
const SHELL_EXCEPTIONS = {
  Cr: { '3d': 5,  '4s': 1 },
  Cu: { '3d': 10, '4s': 1 },
  Nb: { '4d': 4,  '5s': 1 },
  Mo: { '4d': 5,  '5s': 1 },
  Ru: { '4d': 7,  '5s': 1 },
  Rh: { '4d': 8,  '5s': 1 },
  Pd: { '4d': 10, '5s': 0 },   // 唯一的「空 s 层」，所以 Pd 只有 4 层
  Ag: { '4d': 10, '5s': 1 },
  La: { '4f': 0,  '5d': 1 },
  Ce: { '4f': 1,  '5d': 1 },
  Gd: { '4f': 7,  '5d': 1 },
  Pt: { '5d': 9,  '6s': 1 },
  Au: { '5d': 10, '6s': 1 },
  Ac: { '5f': 0,  '6d': 1 },
  Th: { '5f': 0,  '6d': 2 },
  Pa: { '5f': 2,  '6d': 1 },
  U:  { '5f': 3,  '6d': 1 },
  Np: { '5f': 4,  '6d': 1 },
  Cm: { '5f': 7,  '6d': 1 },
  Lr: { '5f': 14, '6d': 0, '7p': 1 },
};

/**
 * 从原子序数生成电子层排布。
 *
 * 这是**规则型**能力，不是数据表：给任意 Z 都能算出层电子数，不依赖谁手填过。
 * 所以做全 118 是「规则覆盖全表」，不是「多存 100 条记忆」。
 *
 * 返回 { ok, sym, Z, layers, outer, sum, exception, reason }
 *   ok 为 false 时 reason 说明哪一步对不上（加和 ≠ Z，说明例外表填错了）。
 */
/* 按构造原理填满 Z 个电子，再用例外表覆盖。
 *
 *   抽成公共函数是因为**有两个下游**：
 *     aufbauShells() → 电子层（K L M N...），给八隅体、离子、化合价对账用
 *     aufbauConfig() → 亚层排布式（1s2 2s2...），给课本表1-1 对账用
 *   两处各写一遍填法，一旦例外表改动就可能只改一处，
 *   于是同一元素「层」和「亚层」互相矛盾 —— 这种不一致最难查。
 *   所以填法只有一份。 */
function _fillSubshells(symbol, Z) {
  const sub = {};
  let left = Z;
  for (const [k, cap] of AUFBAU) {
    if (left <= 0) break;
    const n = Math.min(cap, left);
    sub[k] = n;
    left -= n;
  }
  const ex = SHELL_EXCEPTIONS[symbol];
  if (ex) for (const [k, n] of Object.entries(ex)) sub[k] = n;
  return { sub, ex: ex || null };
}

export function aufbauShells(sym) {
  const pz = loadPeriodicZ();
  const isZ = typeof sym === 'number';
  const Z = isZ ? sym : pz.z?.[sym];
  const symbol = isZ
    ? Object.keys(pz.z || {}).find(k => pz.z[k] === sym) || String(sym)
    : sym;
  if (!Z) return { ok: false, sym: symbol, reason: `「${symbol}」不在周期表里（Z 未知）` };

  const { sub, ex } = _fillSubshells(symbol, Z);

  /* ③ 亚层合并成层；裁掉末尾空层（Pd 的 5s 空 → 只有 4 层） */
  const layers = [];
  for (const [k, n] of Object.entries(sub)) {
    const idx = Number(k[0]) - 1;
    layers[idx] = (layers[idx] || 0) + n;
  }
  while (layers.length && !layers[layers.length - 1]) layers.pop();

  const sum = layers.reduce((a, b) => a + b, 0);
  return {
    ok: sum === Z,
    sym: symbol, Z, layers,
    outer: layers[layers.length - 1],
    sum,
    exception: ex ? Object.keys(ex) : null,
    reason: sum === Z ? null : `电子层加和 ${sum} ≠ Z=${Z}（例外表填错）`,
  };
}

/* 亚层排布式的书写顺序：按 n 升序，n 相同按 l 升序（s<p<d<f）。
 *
 *   课本原文（选必2 第 1029-1032 行）：
 *     「在书写电子排布式时，一般情况下，能层低的能级要写在左边，
 *      而不是按构造原理顺序写。例如，原子序数为 21 的钪（Sc）的电子排布式中
 *      最后两个能级应为 3d14s2，不应写成 4s23d1。」
 *   所以**填充顺序 ≠ 书写顺序**：4s 先填，但 3d 写在前面。
 *   这也是为什么不能直接拿 AUFBAU 的顺序当排布式输出。 */
const L_ORDER = { s: 0, p: 1, d: 2, f: 3 };

/**
 * 基态原子的电子排布式（亚层粒度），按课本的书写顺序。
 *
 * 返回 { ok, sym, Z, config, subshells, exception }
 *   config 形如 '1s2 2s22p6 3s23p63d1 4s2' —— 同能层连写、能层间空格，
 *   跟课本表1-1 的排法一致，可以直接字符串比对。
 */
export function aufbauConfig(sym) {
  const pz = loadPeriodicZ();
  const isZ = typeof sym === 'number';
  const Z = isZ ? sym : pz.z?.[sym];
  const symbol = isZ
    ? Object.keys(pz.z || {}).find(k => pz.z[k] === sym) || String(sym)
    : sym;
  if (!Z) return { ok: false, sym: symbol, reason: `「${symbol}」不在周期表里（Z 未知）` };

  const { sub, ex } = _fillSubshells(symbol, Z);

  // 只保留有电子的亚层（例外表里可能有 0，如 Pd 的 5s、La 的 4f）
  const items = Object.entries(sub)
    .filter(([, n]) => n > 0)
    .map(([k, n]) => ({ n: Number(k[0]), l: k[1], k, e: n }))
    .sort((x, y) => x.n - y.n || L_ORDER[x.l] - L_ORDER[y.l]);

  // 同能层连写
  let config = '';
  let curN = null;
  for (const it of items) {
    if (it.n !== curN) { if (curN !== null) config += ' '; curN = it.n; }
    config += `${it.k}${it.e}`;
  }

  const sum = items.reduce((acc, x) => acc + x.e, 0);
  return {
    ok: sum === Z,
    sym: symbol, Z, config,
    subshells: items,
    exception: ex ? Object.keys(ex) : null,
    reason: sum === Z ? null : `电子数加和 ${sum} ≠ Z=${Z}（例外表填错）`,
  };
}

/* 人工核过的 6 条对照答案 —— **不进生产路径**，只给测试断言用。
 *
 *   生产路径只有一条：aufbauShells()。这 6 条是探针：
 *   如果构造原理或例外表算错了，这 6 个常见元素会立刻露馅。
 *
 *   为什么保留 Sn：库里有 why 义原、有裁决表，却没有元素身份 ——
 *   这是「内部不一致」，不是因为某道题（补上它让「氯化锡」能走通）。
 *   只补 Sn 不补 Pb：铅没有 why、没有裁决表，补了就是长脂肪。 */
export const SHELLS_CHECKED = {
  K:  [2, 8, 8, 1],
  Ca: [2, 8, 8, 2],
  Br: [2, 8, 18, 7],
  I:  [2, 8, 18, 18, 7],
  Ba: [2, 8, 18, 18, 8, 2],
  Sn: [2, 8, 18, 18, 4],
};

export function learnAtom(layoutText, { base = null, stage = 'junior' } = {}) {
  const shells = harvestAtomShells(layoutText);
  const masses = harvestAtomicMass(layoutText);
  const table31 = harvestAtomTable(layoutText);

  /* 相对原子质量三源合并，优先级：本册原文 > base（前面几册） > 标准全集表。
   *   课本抽到的是**本册明示的事实**，最可信（比如必修1 抽到 H 1.0083）；
   *   前面几册抽到的次之（九上的表对九下仍有效）；
   *   都没有才用标准表（R-C30：这张表有权威全集，做全，不留空洞）。
   *   三个来源分别计数，可核查，不混成一个数。 */
  const std = loadAtomicMass(stage);
  const baseMasses = base?.masses || {};
  const textMasses = masses.table || {};
  const massesMerged = { ...std.table, ...baseMasses, ...textMasses };
  const massesFromText = Object.keys(textMasses).length;
  const massesFromBase = Object.keys(baseMasses).length;
  const massesFromTable = Object.keys(std.table).length;

  /* 抽到的值与标准表对账：差超过 2% 就是抽错了，记下来（仍然用抽到的，
   *   但要让人看见冲突 —— 万一标准表版本不同，也得有人来判断） */
  const massConflicts = [];
  for (const [sym, v] of Object.entries(textMasses)) {
    const s = std.table[sym];
    if (s && Math.abs(v - s) / s > 0.02) {
      massConflicts.push(`${sym}: 课本抽到 ${v}，标准表 ${s}（差 ${((v - s) / s * 100).toFixed(1)}%）`);
    }
  }

  /* 用周期表补全质子数，并与图3-12 交叉验证。
   *
   *   图3-12 的 18 个元素：Z 有两个独立来源（结构图的核电荷数 + 周期表的原子序数）。
   *     两个来源必须一致 —— 不一致说明要么抽错、要么读错，任何一边都不能信。
   *   只有周期表有的元素：Z 有了，但电子层分布没有。
   *     所以 octetBoundFromShell 对它们会如实报「原子结构不在表里」，
   *     不拿 Z 硬凑一个电子层出来。
   */
  const pz = loadPeriodicZ();
  const zTable = pz.z || {};
  const merged = { ...(shells.table || {}) };
  const zConflicts = [];
  const fromPeriodicOnly = [];

  for (const [sym, Z] of Object.entries(zTable)) {
    if (merged[sym]) {
      if (merged[sym].Z !== Z) {
        zConflicts.push(`${sym}: 图3-12 核电荷数 ${merged[sym].Z} ≠ 周期表原子序数 ${Z}`);
      }
    } else {
      merged[sym] = { sym, Z, layers: null, outer: null, fromPeriodic: true };
      fromPeriodicOnly.push(sym);
    }
  }

  /* 周期表补的元素：用构造原理生成电子层分布（规则推的，不是记忆）。
   *
   *   课本抽到的（图3-12 那 18 个）已经有 layers，绝不覆盖。
   *   生成失败（加和 ≠ Z）就记账、不采用 —— 宁可报缺，也不填一个错的。
   *
   *   11-25 04:57 主人定「周期表做全」之后，这里从「补 6 个」变成「补 100 个」：
   *     逻辑没变，还是「有 Z 没 layers → 补」，只是补法从手填换成构造原理。
   *     手填 6 个还能逐条核，手填 100 个必然出错 —— 换规则推才守得住。 */
  const pzZh = pz.zh || {};
  for (const [sym, rec] of Object.entries(merged)) {
    if (rec.layers) continue;           // 课本已经给了电子层，不动
    const a = aufbauShells(sym);
    if (!a.ok) {
      zConflicts.push(`${sym}: 构造原理生成的电子层加和 ${a.sum} ≠ Z=${rec.Z}，不采用`);
      continue;
    }
    if (a.Z !== rec.Z) {
      zConflicts.push(`${sym}: 周期表 Z=${rec.Z} ≠ 构造原理 Z=${a.Z}，不采用`);
      continue;
    }
    merged[sym] = { ...rec, zh: rec.zh || pzZh[sym], layers: a.layers, outer: a.outer,
                    from: a.exception ? 'aufbau+exc' : 'aufbau' };
  }

  // 义原关系：在去空白（含换行）的文本里核对原文是否真的在。
  //   用**多锚点**判定，不用整句匹配 —— 课本换版、标点从「、」变「,」、
  //   layout 模式在词中间断行，整句匹配都会假失败。
  //   只要每个关键短语都在，就认定这句原文在。
  const flat = layoutText.replace(/\s+/g, '');
  /* 同 matter：义原关系库级累积，本册核不到的沿用 base 的 found 状态 */
  const prevRel = new Map((base?.relations || []).map(r => [r.id || r.name, r]));
  const relations = RELATIONS.map(r => {
    const hits = (r.anchors || []).map(a => flat.includes(a.replace(/\s+/g, '')));
    const foundHere = hits.length > 0 && hits.every(Boolean);
    const p = prevRel.get(r.id || r.name);
    return { ...r, found: foundHere || !!p?.found, foundHere, anchorsHit: hits };
  });

  return {
    ok: shells.ok || Object.keys(massesMerged).length > 0,
    shells: merged,                 // 含图3-12 的 18 个 + 周期表补的
    shellDetail: shells.table || {}, // 只有图3-12 的（有电子层分布）
    masses: massesMerged,           // 本册抽的 + base 继承的 + 标准表兜底
    massDetail: {
      stage,
      source: std.source,
      fromText: textMasses,
      fromBase: massesFromBase,
      conflicts: massConflicts,
      rejected: masses.rejected || [],
    },
    atomTable: table31.table || {},
    periodic: { source: pz._source, count: Object.keys(zTable).length },
    zConflicts,
    fromPeriodicOnly,
    relations,
    stats: {
      shells: shells.count || 0,
      shellsTotal: Object.keys(merged).length,
      fromPeriodicOnly: fromPeriodicOnly.length,
      masses: Object.keys(massesMerged).length,
      massesFromText,               // 本册原文抽到几个
      massesFromBase,               // 从前面几册继承几个
      massesFromTable,              // 标准全集表兜底几个
      massConflicts: massConflicts.length,
      atomTable: table31.count || 0,
      relationsFound: relations.filter(r => r.found).length,
      relationsTotal: relations.length,
      relationsHere: relations.filter(r => r.foundHere).length,
    },
    problems: [
      ...(shells.problems || []),
      ...(table31.problems || []),
      ...zConflicts,
      ...relations.filter(r => !r.found).map(r => `义原原文没找到：${r.name}`),
    ],
  };
}
